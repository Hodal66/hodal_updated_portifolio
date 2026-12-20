import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Loader2, Mail, MessageCircle, Phone } from 'lucide-react';
import { config } from '../../data/config';
import { submitContactForm } from '../../services/api';
import { useKigaliTime } from '../../hooks/useKigaliTime';
import { openTalk } from './TalkWithMe';
import { GithubIcon, Label, LinkedinIcon, Reveal, useCopy } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm text-muted">{label} <span className="text-accent">*</span></span>
      {children}
      {error && <span role="alert" className="mt-1.5 block text-[13px] text-red-400">{error}</span>}
    </label>
  );
}

const inputCls = (err) =>
  `mt-2 w-full rounded-md border bg-ink px-3.5 py-2.5 text-[15px] text-fg placeholder:text-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-accent/15 ${
    err ? 'border-red-400/60 focus:border-red-400' : 'border-line-strong focus:border-accent/60'
  }`;

function ContactForm({ c }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | error

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = c.form.required;
    if (!form.email.trim()) e.email = c.form.required;
    else if (!EMAIL_RE.test(form.email.trim())) e.email = c.form.invalidEmail;
    if (!form.message.trim()) e.message = c.form.required;
    else if (form.message.trim().length < 10) e.message = c.form.tooShort;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (state === 'sending' || !validate()) return;
    setState('sending');
    try {
      await submitContactForm({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() });
      setState('sent');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('Contact form failed:', err);
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div className="flex min-h-[340px] flex-col items-start justify-center" role="status">
        <span className="grid size-10 place-items-center rounded-full border border-accent/40 text-accent"><Check className="size-5" /></span>
        <h3 className="mt-6 text-2xl font-semibold tracking-tight text-fg">{c.form.sentTitle}</h3>
        <p className="mt-2 max-w-sm text-[15px] text-muted">{c.form.sentBody}</p>
        <button type="button" onClick={() => setState('idle')} className="mt-6 text-sm font-medium text-accent-strong hover:underline">
          {c.form.another}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label={c.form.send}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={c.form.name} error={errors.name}>
          <input name="name" autoComplete="name" value={form.name} onChange={onChange} placeholder={c.form.namePh} className={inputCls(errors.name)} aria-invalid={!!errors.name} />
        </Field>
        <Field label={c.form.email} error={errors.email}>
          <input name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} placeholder={c.form.emailPh} className={inputCls(errors.email)} aria-invalid={!!errors.email} />
        </Field>
      </div>
      <Field label={c.form.message} error={errors.message}>
        <textarea name="message" rows={5} value={form.message} onChange={onChange} placeholder={c.form.messagePh} className={`${inputCls(errors.message)} resize-none py-3`} aria-invalid={!!errors.message} />
      </Field>
      <button
        type="submit"
        disabled={state === 'sending'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-strong disabled:opacity-70"
      >
        {state === 'sending' ? (<><Loader2 className="size-4 animate-spin" /> {c.form.sending}</>) : c.form.send}
      </button>
      {state === 'error' && (
        <p role="alert" className="rounded-md border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-400">
          {c.form.error} <a className="underline" href={`mailto:${config.email}`}>{config.email}</a>
        </p>
      )}
    </form>
  );
}

const Contact = () => {
  const copy = useCopy();
  const c = copy.contact;
  const { time, working, replyKey } = useKigaliTime();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(config.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked */ }
  };

  const channels = [
    { icon: Mail, label: c.channels.email, value: config.email, href: `mailto:${config.email}`, copy: true },
    { icon: Phone, label: c.channels.phone, value: config.phone, href: `tel:${config.phone.replace(/\s/g, '')}` },
    { icon: GithubIcon, label: c.channels.github, value: config.github, href: `https://${config.github}` },
    { icon: LinkedinIcon, label: c.channels.linkedin, value: 'in/muheto-hodal', href: `https://${config.linkedin}` },
  ];

  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden border-b border-line">
      <div aria-hidden className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
      <div className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 md:py-32">
        <Label label={c.label} meta={c.meta} />
        <Reveal>
          <h2 className="mt-8 max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-fg">
            {c.title} <span className="font-serif font-normal italic tracking-normal text-accent-strong">{c.accent}</span>
          </h2>
        </Reveal>

        <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-muted">
          <span className="inline-flex items-center gap-2 font-mono text-[13px]">
            <span className={`size-2 rounded-full ${working ? 'bg-accent' : 'bg-subtle'}`} />
            <span className="tabular-nums text-fg/85">{time}</span> {c.inKigali}
          </span>
          <span className="hidden h-4 w-px bg-line-strong sm:block" />
          <span>{c.reply[replyKey]}</span>
          <span className="hidden h-4 w-px bg-line-strong sm:block" />
          <button
            type="button"
            onClick={() => openTalk()}
            className="inline-flex items-center gap-1.5 font-medium text-accent-strong underline-offset-4 hover:underline"
          >
            <MessageCircle className="size-4" /> {copy.talk.button}
          </button>
        </p>

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <ul className="grid content-start gap-3 sm:grid-cols-2">
            {channels.map(({ icon: Icon, label, value, href, copy: canCopy }) => (
              <li key={label}>
                <div className="group relative flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-colors duration-150 hover:border-line-strong hover:bg-raised">
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={`${label}: ${value}`}
                    className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  />
                  <div className="flex items-center justify-between">
                    <Icon className="size-4 text-accent" />
                    {canCopy ? (
                      <button
                        type="button"
                        onClick={copyEmail}
                        className="relative z-10 inline-flex items-center gap-1 rounded border border-line-strong min-h-6 px-1.5 py-0.5 font-mono text-[11px] text-subtle transition-colors hover:text-fg"
                      >
                        {copied ? <Check className="size-3 text-accent" /> : <Copy className="size-3" />}
                        {copied ? c.copied : c.copy}
                      </button>
                    ) : (
                      <ArrowUpRight className="size-4 text-subtle transition-colors duration-150 group-hover:text-fg" />
                    )}
                  </div>
                  <p className="mt-8 text-sm text-subtle">{label}</p>
                  <p className="mt-1 truncate text-[15px] text-fg">{value}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
            <ContactForm c={c} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
