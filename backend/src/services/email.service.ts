import nodemailer from 'nodemailer';
import type Mail from 'nodemailer/lib/mailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import sgMail from '@sendgrid/mail';
import { config } from '../config';
import logger from '../utils/logger';
import validator from 'validator';
import {
  getOtpTemplate,
  getResetPasswordTemplate,
  getAdminNotificationTemplate,
} from './template.service';
import {
  renderOwnerAlert,
  renderVisitorReceipt,
  type Brand,
  type ContactEmailData,
  type RenderedEmail,
} from './contactEmail.templates';

/** ──────────────────────── Initialization ──────────────────────── */

if (config.email.sendgridApiKey) {
  sgMail.setApiKey(config.email.sendgridApiKey);
  logger.info('🚀 SendGrid Engine Initialized');
} else {
  logger.warn('⚠️ SendGrid API Key missing — using SMTP Primary');
}

/** ──────────────────────── Nodemailer Transport ──────────────────────── */

function createTransport(): Mail {
  const { host, port, secure, auth } = config.email.smtp;
  const isGmail = host.toLowerCase().includes('gmail') || host.toLowerCase().includes('google');

  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user: auth.user, pass: auth.pass },
    } as SMTPTransport.Options);
  }

  return nodemailer.createTransport({
    host, port, secure, auth,
    pool: true, maxConnections: 5,
    tls: { rejectUnauthorized: config.env === 'production' }
  } as SMTPTransport.Options);
}

const transport = createTransport();

/** ──────────────────────── Core Delivery Logic ──────────────────────── */

export const sendEmail = async (
  to: string,
  subject: string,
  text: string,
  html?: string,
  replyTo?: string
): Promise<void> => {
  const isDev = config.env !== 'production';
  if (!config.email.enableNotifications && !isDev) {
    logger.warn(`🚫 Email Delivery Suppressed for ${to}`);
    return;
  }

  if (!config.email.sendgridApiKey && !config.email.smtp.auth.user) {
    logger.warn(`Email not configured (set HodalTechGridAPIKey or EMAIL_USER/EMAIL_PASS); skipped mail to ${to}`);
    return;
  }

  const from = config.email.from || "Hodaltech Security <hodalmuheto1@gmail.com>";

  // Priority 1: SendGrid
  if (config.email.sendgridApiKey) {
    try {
      await sgMail.send({ to, from, subject, text, html: html || text, ...(replyTo ? { replyTo } : {}) });
      logger.info(`📧 SendGrid: Transmitted to ${to}`);
      return;
    } catch (err: any) {
      const details = err.response?.body ? JSON.stringify(err.response.body) : 'No extra details';
      logger.error(`❌ SendGrid Failed for ${to}: ${err.message} | Payload: ${details}`);
      logger.info('🔄 Switching to SMTP Failover...');
    }
  }

  // Priority 2: SMTP / Nodemailer
  try {
    await sendWithRetry({ from, to, subject, text, html, ...(replyTo ? { replyTo } : {}) });
  } catch (err: any) {
    logger.error(`🚨 FATAL: All delivery systems exhausted for ${to}. Error: ${err.message}`);
    throw err;
  }
};

const sendWithRetry = async (options: Mail.Options, maxAttempts = 3): Promise<void> => {
  let lastError: Error | undefined;
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      await transport.sendMail(options);
      logger.info(`📧 SMTP: Success on attempt ${i} for ${options.to}`);
      return;
    } catch (err: any) {
      lastError = err;
      logger.error(`⚠️ SMTP Attempt ${i} Failed: ${err.message}`);
      if (i < maxAttempts) await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i - 1)));
    }
  }
  throw lastError;
};

export const sendEmailAsync = (to: string, subject: string, text: string, html?: string): void => {
  sendEmail(to, subject, text, html).catch(err => logger.error(`Async Email Failed: ${err.message}`));
};

/**
 * Send an OTP for email verification using SendGrid Dynamic Templates (Priority)
 */
export const sendOtpEmail = async (to: string, name: string, otp: string) => {
  const subject = `🔐 Verification Code: ${otp}`;
  
  // ── Priority 1: SendGrid Dynamic Template ──
  if (config.email.sendgridApiKey && config.email.dynamicTemplateId) {
    try {
      await sgMail.send({
        to,
        from: config.email.from || "Hodaltech Security <hodalmuheto1@gmail.com>",
        templateId: config.email.dynamicTemplateId,
        dynamicTemplateData: {
          user_name: name,
          otp_code: otp,
          app_name: "HodalTech Systems",
          expiry_minutes: 10,
        },
      });
      logger.info(`📧 SendGrid Template Transmitted → ${to}`);
      return;
    } catch (err: any) {
      logger.error(`❌ SendGrid Template Delivery Failed: ${err.message}`);
      // Fallback to manual template and SMTP
    }
  }

  // ── Priority 2: Standard Fallback (Templates) ──
  const html = getOtpTemplate(otp, name);
  return sendEmail(to, subject, `Your OTP is ${otp}`, html);
};

/**
 * Send an OTP for password reset using dynamic templates
 */
export const sendPasswordResetOtpEmail = async (to: string, otp: string) => {
  const subject = `🔑 Password Overwrite Protocol: ${otp}`;
  
  if (config.email.sendgridApiKey && config.email.dynamicTemplateId) {
    try {
      await sgMail.send({
        to,
        from: config.email.from || "Hodaltech Security <hodalmuheto1@gmail.com>",
        templateId: config.email.dynamicTemplateId,
        dynamicTemplateData: {
          user_name: "Client",
          otp_code: otp,
          app_name: "HodalTech Recovery",
          expiry_minutes: 10,
        },
      });
      return;
    } catch (err: any) {}
  }

  const html = getResetPasswordTemplate(otp, 'Account Recovery');
  return sendEmail(to, subject, `Your Reset Code is ${otp}`, html);
};

export const sendAdminNotification = async (userEmail: string, userName: string) => {
  const subject = '🚀 INTEL: New User Registration';
  const details = `<strong>Entity Name:</strong> ${userName}<br><strong>Entity Email:</strong> ${userEmail}`;
  const html = getAdminNotificationTemplate(subject, details);
  const adminList = config.email.adminEmails.split(',').map((e: string) => e.trim()).filter(Boolean);
  
  if (adminList.length > 0) {
    return Promise.all(adminList.map((email: string) => sendEmail(email, subject, `User Registered: ${userName}`, html)));
  }
};

/** True when at least one delivery channel (SendGrid or SMTP) is configured and enabled. */
export const isEmailConfigured = (): boolean =>
  (config.email.enableNotifications || config.env !== 'production') &&
  Boolean(config.email.sendgridApiKey || config.email.smtp.auth.user);

const splitEmails = (value?: string) =>
  (value || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => validator.isEmail(e));

/** Who receives new-message alerts: ADMIN_EMAILS plus every admin account, without duplicates. */
export const contactRecipients = (adminAccountEmails: string[] = []): string[] =>
  Array.from(new Set([...splitEmails(config.email.adminEmails), ...splitEmails(adminAccountEmails.join(','))]));

const brand = (): Brand => ({
  ownerName: config.contact.ownerName,
  ownerRole: config.contact.ownerRole,
  location: config.contact.location,
  siteUrl: config.frontendUrl,
  dashboardUrl: `${config.frontendUrl}/dashboard/contact-messages`,
  links: [
    { label: 'Portfolio', url: config.frontendUrl },
    { label: 'GitHub', url: config.contact.githubUrl },
    { label: 'LinkedIn', url: config.contact.linkedinUrl },
  ],
});

export interface ContactEmailResult {
  configured: boolean;
  owner: { to: string; ok: boolean; error?: string }[];
  visitor: { to: string; ok: boolean; error?: string } | null;
}

/**
 * Sends the owner alert(s) and the visitor receipt for one contact message, in parallel,
 * and resolves only when every send has finished, so it is safe to hand to waitUntil().
 * Never throws: each result says whether that email went out.
 */
export const sendContactEmails = async (
  data: ContactEmailData,
  adminAccountEmails: string[] = []
): Promise<ContactEmailResult> => {
  const recipients = contactRecipients(adminAccountEmails);
  const configured = isEmailConfigured();
  if (!configured) {
    logger.warn(
      'Contact emails skipped: set HodalTechGridAPIKey (SendGrid) or EMAIL_USER/EMAIL_PASS (SMTP), and ENABLE_EMAIL_NOTIFICATIONS=true'
    );
    return { configured, owner: [], visitor: null };
  }

  const b = brand();
  const alert = renderOwnerAlert(data, b);
  const receipt = renderVisitorReceipt(data, b);
  const replyToOwner = config.contact.replyTo || recipients[0];

  const attempt = async (to: string, mail: RenderedEmail, replyTo?: string) => {
    try {
      await sendEmail(to, mail.subject, mail.text, mail.html, replyTo);
      return { to, ok: true };
    } catch (err: any) {
      logger.error(`Contact email to ${to} failed: ${err?.message}`);
      return { to, ok: false, error: String(err?.message || err) };
    }
  };

  if (recipients.length === 0) {
    logger.warn('No contact alert recipient: set ADMIN_EMAILS or create an admin account with an email');
  }

  const [visitor, ...owner] = await Promise.all([
    attempt(data.email, receipt, replyToOwner),
    ...recipients.map((to) => attempt(to, alert, data.email)),
  ]);

  return { configured, owner, visitor };
};

export const logOtpForDev = (to: string, otp: string, purpose: string): void => {
  if (config.env !== 'production') {
    logger.info(`\n[DEV OTP] To: ${to} | Code: ${otp} | Purpose: ${purpose}`);
  }
};

// Legacy stubs for compatibility
export const sendRegistrationEmail = (to: string, name: string) => sendEmailAsync(to, 'Welcome to HodalTech', `Hi ${name}!`, getOtpTemplate('WELCOME', name));
export const sendMessageNotificationEmail = (to: string, senderName: string, preview: string, url: string) => sendEmailAsync(to, `New Message from ${senderName}`, preview);
export const sendMeetingReminderEmail = (to: string, title: string, time: string, url: string) => sendEmailAsync(to, `Meeting Reminder: ${title}`, `At ${time}`);
export const sendResetPasswordEmail = (to: string, token: string) => sendEmailAsync(to, 'Reset Your Password', `Use token: ${token}`);
