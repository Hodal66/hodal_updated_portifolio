import httpStatus from 'http-status';
import validator from 'validator';
import { desc, eq, sql } from 'drizzle-orm';
import ApiError from '../utils/ApiError';
import { db, contactMessages } from '../db';
import { toDoc, toDocs } from '../db/serialize';
import { getAdmins } from './user.service';
import { createNotification } from './notification.service';

type ContactInput = { name?: string; email?: string; subject?: string; message?: string };

const STATUSES = ['unread', 'read', 'replied', 'archived'];

export const CONTACT_LIMITS = { name: 100, subject: 200, message: 4000 };

/**
 * Submit a new contact message from the website form or the "Talk with me" chat.
 * Saves it, creates an in-app notification for every admin, and returns the saved
 * message plus the admin addresses the email step should alert.
 */
export const submitContactMessage = async (data: ContactInput) => {
  const name = String(data?.name ?? '').trim();
  const email = String(data?.email ?? '').trim().toLowerCase();
  const subject = data?.subject ? String(data.subject).trim() : undefined;
  const text = String(data?.message ?? '').trim();

  if (!name || !email || !text || !validator.isEmail(email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Name, a valid email and a message are required');
  }
  if (
    name.length > CONTACT_LIMITS.name ||
    (subject?.length ?? 0) > CONTACT_LIMITS.subject ||
    text.length > CONTACT_LIMITS.message
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Message is too long');
  }

  const [message] = await db
    .insert(contactMessages)
    .values({ name, email, subject, message: text })
    .returning();

  const admins = await getAdmins();
  await Promise.all(
    admins.map((admin) =>
      createNotification(
        admin.id,
        'New Contact Inquiry',
        `You received a new message from ${name} (${email}).`,
        'system',
        { contactMessageId: message.id }
      )
    )
  );

  return {
    message: toDoc(message),
    adminEmails: admins.map((a) => a.email).filter(Boolean) as string[],
    emailData: { name, email, subject, message: text, receivedAt: message.createdAt ?? new Date() },
  };
};

/**
 * Get all contact messages (with pagination)
 */
export const getContactMessages = async (limit = 20, skip = 0, status?: string) => {
  const where = status ? eq(contactMessages.status, status) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db.select().from(contactMessages).where(where).orderBy(desc(contactMessages.createdAt)).offset(skip).limit(limit),
    db.select({ total: sql<number>`count(*)::int` }).from(contactMessages).where(where),
  ]);

  return { messages: toDocs(rows), total, limit, skip };
};

/**
 * Update message status (e.g., mark as read)
 */
export const updateContactMessageStatus = async (id: string, status: string) => {
  if (!STATUSES.includes(status)) return null;
  const [row] = await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id)).returning();
  return toDoc(row);
};
