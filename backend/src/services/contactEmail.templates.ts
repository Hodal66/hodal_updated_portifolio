/**
 * Emails sent when someone uses the contact form or the "Talk with me" chat.
 *
 * Two emails per message:
 *  - the owner alert: everything needed to answer, with Reply going straight to the visitor;
 *  - the visitor receipt: a branded confirmation with a copy of what they sent.
 *
 * Layout is table-based with inline styles so it renders the same in Gmail, Outlook and
 * Apple Mail. Every value that comes from the visitor is HTML-escaped.
 */

export interface ContactEmailData {
  name: string;
  email: string;
  subject?: string;
  message: string;
  receivedAt?: Date;
}

export interface Brand {
  ownerName: string;
  ownerRole: string;
  location: string;
  siteUrl: string;
  dashboardUrl: string;
  links: { label: string; url: string }[];
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const COLORS = {
  page: '#F3F5F8',
  card: '#FFFFFF',
  ink: '#07111F',
  body: '#334155',
  muted: '#64748B',
  line: '#E2E8F0',
  accent: '#2563EB',
  accentSoft: '#EFF4FF',
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Escaped text with line breaks kept. */
const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

/** Header-safe one-line text (no CR/LF), trimmed to a sensible length. */
export const oneLine = (value: unknown, max = 120): string =>
  String(value ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);

export const firstName = (name: string) => oneLine(name, 60).split(' ')[0] || 'there';

const kigaliTime = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Kigali',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date) + ' (Kigali time)';

/** Topic shown to the visitor and in the alert; the chat sends "Talk with me: <topic>". */
export const topicOf = (subject?: string) => {
  const s = oneLine(subject || '', 120);
  const chat = /^talk with me:\s*/i;
  if (chat.test(s)) return `${s.replace(chat, '') || 'Hello'} (via chat)`;
  return s || 'Website enquiry';
};

const button = (href: string, label: string, primary = true) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0;">
    <tr>
      <td style="border-radius:8px;background:${primary ? COLORS.accent : COLORS.card};${primary ? '' : `border:1px solid ${COLORS.line};`}">
        <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 20px;font-family:${FONT};font-size:14px;font-weight:600;line-height:1;color:${primary ? '#FFFFFF' : COLORS.ink};text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;

const layout = (opts: { preheader: string; eyebrow: string; title: string; body: string; footer: string; brand: Brand }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.page};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${COLORS.page};font-size:1px;line-height:1px;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.page};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
          <tr>
            <td style="padding:0 4px 16px;font-family:${FONT};">
              <a href="${escapeHtml(opts.brand.siteUrl)}" style="text-decoration:none;color:${COLORS.ink};font-size:15px;font-weight:700;letter-spacing:-0.01em;">
                <span style="display:inline-block;width:28px;height:28px;line-height:28px;text-align:center;border-radius:7px;background:${COLORS.ink};color:#FFFFFF;font-size:12px;font-weight:700;margin-right:8px;">H/</span>${escapeHtml(opts.brand.ownerName)}
              </a>
            </td>
          </tr>
          <tr>
            <td style="background:${COLORS.card};border:1px solid ${COLORS.line};border-radius:14px;overflow:hidden;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr><td style="height:4px;background:${COLORS.accent};font-size:0;line-height:0;">&nbsp;</td></tr>
                <tr>
                  <td style="padding:32px 32px 8px;font-family:${FONT};">
                    <p style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.accent};">${escapeHtml(opts.eyebrow)}</p>
                    <h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:700;color:${COLORS.ink};letter-spacing:-0.02em;">${escapeHtml(opts.title)}</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 32px 32px;font-family:${FONT};font-size:15px;line-height:1.65;color:${COLORS.body};">
                    ${opts.body}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 8px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${COLORS.muted};text-align:center;">
              ${opts.footer}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const messageBlock = (message: string) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 24px;">
    <tr>
      <td style="background:${COLORS.accentSoft};border-left:3px solid ${COLORS.accent};border-radius:6px;padding:16px 18px;font-family:${FONT};font-size:15px;line-height:1.65;color:${COLORS.ink};">
        ${multiline(message)}
      </td>
    </tr>
  </table>`;

const detailRow = (label: string, valueHtml: string) => `
  <tr>
    <td style="padding:8px 0;border-bottom:1px solid ${COLORS.line};font-family:${FONT};font-size:13px;color:${COLORS.muted};width:110px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:8px 0;border-bottom:1px solid ${COLORS.line};font-family:${FONT};font-size:14px;color:${COLORS.ink};vertical-align:top;">${valueHtml}</td>
  </tr>`;

/** Alert to Hodal (and any other admin). Reply-To is set to the visitor by the sender. */
export const renderOwnerAlert = (data: ContactEmailData, brand: Brand): RenderedEmail => {
  const name = oneLine(data.name, 100);
  const topic = topicOf(data.subject);
  const received = kigaliTime(data.receivedAt ?? new Date());
  const replyHref = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(`Re: ${topic}`)}`;

  const body = `
    <p style="margin:0 0 4px;"><strong style="color:${COLORS.ink};">${escapeHtml(name)}</strong> wrote to you from your website.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 0;">
      ${detailRow('From', `${escapeHtml(name)} &lt;<a href="mailto:${escapeHtml(data.email)}" style="color:${COLORS.accent};text-decoration:none;">${escapeHtml(data.email)}</a>&gt;`)}
      ${detailRow('Topic', escapeHtml(topic))}
      ${detailRow('Received', escapeHtml(received))}
    </table>
    ${messageBlock(data.message)}
    <div>
      ${button(replyHref, `Reply to ${firstName(name)}`)}
      ${button(brand.dashboardUrl, 'Open dashboard', false)}
    </div>
    <p style="margin:16px 0 0;font-size:13px;color:${COLORS.muted};">Tip: pressing Reply in your mail app also answers ${escapeHtml(firstName(name))} directly. ${escapeHtml(firstName(name))} has already received a confirmation email.</p>`;

  const footer = `This alert was sent by the contact system on <a href="${escapeHtml(brand.siteUrl)}" style="color:${COLORS.muted};">${escapeHtml(brand.siteUrl.replace(/^https?:\/\//, ''))}</a>. The message is also saved in your dashboard.`;

  return {
    subject: `New message from ${name}: ${topic}`,
    html: layout({
      preheader: `${name}: ${oneLine(data.message, 110)}`,
      eyebrow: 'New website message',
      title: topic,
      body,
      footer,
      brand,
    }),
    text: [
      `New message from your website`,
      ``,
      `From: ${name} <${data.email}>`,
      `Topic: ${topic}`,
      `Received: ${received}`,
      ``,
      data.message,
      ``,
      `Reply to this email to answer ${firstName(name)} directly.`,
      `Dashboard: ${brand.dashboardUrl}`,
    ].join('\n'),
  };
};

/** Confirmation to the visitor. Reply-To is set to Hodal's public address by the sender. */
export const renderVisitorReceipt = (data: ContactEmailData, brand: Brand): RenderedEmail => {
  const first = firstName(data.name);
  const topic = topicOf(data.subject);
  const links = brand.links
    .map((l) => `<a href="${escapeHtml(l.url)}" style="color:${COLORS.accent};text-decoration:none;font-weight:600;">${escapeHtml(l.label)}</a>`)
    .join(' &nbsp;·&nbsp; ');

  const body = `
    <p style="margin:0 0 16px;">Hi ${escapeHtml(first)},</p>
    <p style="margin:0 0 16px;">Thank you for getting in touch. Your message reached me safely, and I read every message personally. I usually reply within one working day (Monday to Friday, Kigali time). If it's urgent, just reply to this email.</p>
    <p style="margin:24px 0 0;font-size:13px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${COLORS.muted};">Your message · ${escapeHtml(topic)}</p>
    ${messageBlock(data.message)}
    <p style="margin:0 0 16px;">While you wait, you can look through my recent work and case studies.</p>
    <div>${button(brand.siteUrl, 'View my work')}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;border-top:1px solid ${COLORS.line};">
      <tr>
        <td style="padding-top:20px;font-family:${FONT};">
          <p style="margin:0;font-size:15px;font-weight:700;color:${COLORS.ink};">${escapeHtml(brand.ownerName)}</p>
          <p style="margin:2px 0 8px;font-size:13px;color:${COLORS.muted};">${escapeHtml(brand.ownerRole)} · ${escapeHtml(brand.location)}</p>
          <p style="margin:0;font-size:13px;">${links}</p>
        </td>
      </tr>
    </table>`;

  const footer = `You're receiving this one-time confirmation because this address was entered on <a href="${escapeHtml(brand.siteUrl)}" style="color:${COLORS.muted};">${escapeHtml(brand.siteUrl.replace(/^https?:\/\//, ''))}</a>. If that wasn't you, you can ignore this email; you won't hear from me again.`;

  return {
    subject: `Thanks, ${first}. I've received your message`,
    html: layout({
      preheader: `I usually reply within one working day. Here's a copy of what you sent.`,
      eyebrow: 'Message received',
      title: `Thanks for reaching out, ${first}.`,
      body,
      footer,
      brand,
    }),
    text: [
      `Hi ${first},`,
      ``,
      `Thank you for getting in touch. Your message reached me safely, and I usually reply within one working day (Monday to Friday, Kigali time). If it's urgent, just reply to this email.`,
      ``,
      `Your message (${topic}):`,
      data.message,
      ``,
      `${brand.ownerName}`,
      `${brand.ownerRole} · ${brand.location}`,
      brand.siteUrl,
      ...brand.links.map((l) => `${l.label}: ${l.url}`),
    ].join('\n'),
  };
};
