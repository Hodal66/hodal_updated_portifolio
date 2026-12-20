process.env.HodalTechGridAPIKey = 'SG.test-key';
process.env.ADMIN_EMAILS = 'owner@example.com, Owner@Example.com';
process.env.CONTACT_REPLY_TO = 'hello@example.com';
process.env.EMAIL_FROM = 'Hodal Muheto <no-reply@example.com>';

const send = jest.fn();
jest.mock('@sendgrid/mail', () => ({ __esModule: true, default: { setApiKey: jest.fn(), send } }));

import {
  escapeHtml,
  renderOwnerAlert,
  renderVisitorReceipt,
  type Brand,
} from '../../services/contactEmail.templates';
import { contactRecipients, sendContactEmails } from '../../services/email.service';

const brand: Brand = {
  ownerName: 'Hodal Muheto',
  ownerRole: 'Full-Stack Software Engineer & UI/UX Designer',
  location: 'Kigali, Rwanda',
  siteUrl: 'https://hodalmuheto.zebracode.app',
  dashboardUrl: 'https://hodalmuheto.zebracode.app/dashboard/contact-messages',
  links: [{ label: 'GitHub', url: 'https://github.com/Hodal66' }],
};

const visitor = {
  name: 'Jane <b>Uwase</b>',
  email: 'jane@company.com',
  subject: 'Talk with me: Start a project\r\nBcc: evil@example.com',
  message: 'Hello!\nWe need a site <script>alert(1)</script>',
  receivedAt: new Date('2026-12-20T18:00:00Z'),
};

describe('contact email templates', () => {
  it('escapes HTML', () => {
    expect(escapeHtml('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  });

  it('never puts raw visitor HTML in either email', () => {
    for (const mail of [renderOwnerAlert(visitor, brand), renderVisitorReceipt(visitor, brand)]) {
      expect(mail.html).not.toContain('<script>');
      expect(mail.html).not.toContain('<b>Uwase</b>');
      expect(mail.html).toContain('&lt;script&gt;');
    }
  });

  it('keeps subjects on one line (no header injection)', () => {
    const alert = renderOwnerAlert(visitor, brand);
    expect(alert.subject).not.toMatch(/[\r\n]/);
    expect(alert.subject).toContain('Start a project');
  });

  it('owner alert has the visitor details, Kigali time and a reply link', () => {
    const alert = renderOwnerAlert(visitor, brand);
    expect(alert.html).toContain('jane@company.com');
    expect(alert.html).toContain('Kigali time');
    expect(alert.html).toContain('mailto:jane%40company.com');
    expect(alert.text).toContain('We need a site');
  });

  it('visitor receipt greets by first name and includes a copy of the message', () => {
    const receipt = renderVisitorReceipt(visitor, brand);
    expect(receipt.subject).toBe("Thanks, Jane. I've received your message");
    expect(receipt.html).toContain('Hello!<br>We need a site');
    expect(receipt.text).toContain('Hodal Muheto');
  });
});

describe('sendContactEmails', () => {
  beforeEach(() => send.mockReset().mockResolvedValue([{ statusCode: 202 }]));

  it('merges ADMIN_EMAILS with admin accounts, without duplicates', () => {
    expect(contactRecipients(['OWNER@example.com', 'second@example.com', 'not-an-email'])).toEqual([
      'owner@example.com',
      'second@example.com',
    ]);
  });

  it('sends one receipt to the visitor and one alert per recipient, with the right Reply-To', async () => {
    const result = await sendContactEmails(visitor, ['second@example.com']);

    expect(result.configured).toBe(true);
    expect(result.visitor).toEqual({ to: 'jane@company.com', ok: true });
    expect(result.owner.map((o) => o.to)).toEqual(['owner@example.com', 'second@example.com']);
    expect(send).toHaveBeenCalledTimes(3);

    const toVisitor = send.mock.calls.find(([m]) => m.to === 'jane@company.com')[0];
    expect(toVisitor.replyTo).toBe('hello@example.com');
    const toOwner = send.mock.calls.find(([m]) => m.to === 'owner@example.com')[0];
    expect(toOwner.replyTo).toBe('jane@company.com');
    expect(toOwner.from).toBe('Hodal Muheto <no-reply@example.com>');
  });

  it('reports a failed send instead of throwing', async () => {
    send.mockRejectedValue(new Error('SendGrid down'));
    const result = await sendContactEmails(visitor, []);
    // SendGrid failed, then SMTP (not configured in tests) also fails
    expect(result.visitor?.ok).toBe(false);
    expect(result.owner[0].ok).toBe(false);
  }, 20000);
});
