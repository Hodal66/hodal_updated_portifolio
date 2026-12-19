import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Check, Loader2, Mail, MessageCircle, RotateCcw, X } from 'lucide-react';
import { config } from '../../data/config';
import { submitContactForm } from '../../services/api';
import { useKigaliTime } from '../../hooks/useKigaliTime';
import { LinkedinIcon, useCopy } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OPEN_EVENT = 'talk:open';
const TOPICS = ['project', 'hire', 'collab', 'hello'];
const WHATSAPP = `https://wa.me/${config.phone.replace(/\D/g, '')}`;

/** Opens the "Talk with me" panel from anywhere (nav, command palette, buttons). */
export const openTalk = (topic) => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { topic } }));

const hidden = (reduce) => ({
  opacity: 0, x: reduce ? 0 : 24, scale: reduce ? 1 : 0.98, transitionEnd: { visibility: 'hidden' },
});

/** Steps of the conversation, in order. */
const STEPS = ['topic', 'message', 'name', 'email', 'done'];

function Avatar({ size = 'size-9', live }) {
  return (
    <span className={`relative grid ${size} shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 font-mono text-[12px] font-medium text-accent-strong`}>
      H/
      <span className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface ${live ? 'bg-accent' : 'bg-subtle'}`} />
    </span>
  );
}

function Bubble({ from, children, reduce }) {
  const me = from === 'me';
  return (
    <motion.div
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className={`flex ${me ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          me ? 'rounded-br-md bg-accent text-accent-ink' : 'rounded-bl-md border border-line bg-raised text-fg'
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
}

function Typing({ label }) {
  return (
    <div className="flex justify-start" role="status" aria-label={label}>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-raised px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-muted"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

function Panel({ open, onClose, initialTopic }) {
  const c = useCopy().talk;
  const reduce = useReducedMotion();
  const { time, working, replyKey } = useKigaliTime();
  const replyNote = useCopy().contact.reply[replyKey];
  const [log, setLog] = useState([]); // { from: 'bot' | 'me', text }
  const [step, setStep] = useState('topic');
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sendState, setSendState] = useState('idle'); // idle | sending | sent | failed
  const data = useRef({ topic: '', message: '', name: '', email: '' });
  const scroller = useRef(null);
  const inputRef = useRef(null);
  const timers = useRef([]);

  const later = (fn, ms) => {
    const t = setTimeout(fn, reduce ? 0 : ms);
    timers.current.push(t);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Hodal "types", then the lines appear one by one. */
  const say = useCallback(
    (lines, then) => {
      const list = Array.isArray(lines) ? lines : [lines];
      setTyping(true);
      let wait = 0;
      list.forEach((text, i) => {
        wait += 550 + Math.min(700, text.length * 12);
        later(() => {
          setLog((l) => [...l, { from: 'bot', text }]);
          if (i === list.length - 1) {
            setTyping(false);
            then?.();
          }
        }, wait);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduce]
  );

  // Greeting, once.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (initialTopic && TOPICS.includes(initialTopic)) {
      say(c.greeting, () => pickTopic(initialTopic));
    } else {
      say([c.greeting, c.askTopic]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest line in view.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [log, typing, step, sendState, reduce]);

  // Focus the input whenever a typed answer is expected.
  useEffect(() => {
    if (open && !typing && ['message', 'name', 'email'].includes(step)) inputRef.current?.focus();
  }, [open, typing, step]);

  const pickTopic = (topic) => {
    data.current.topic = topic;
    setLog((l) => [...l, { from: 'me', text: c.topics[topic] }]);
    setStep('message');
    say(c.askMessage[topic]);
  };

  const send = async () => {
    setSendState('sending');
    const d = data.current;
    try {
      await submitContactForm({
        name: d.name,
        email: d.email,
        subject: `Talk with me: ${siteTopicLabel(d.topic)}`,
        message: d.message,
      });
      setSendState('sent');
      setStep('done');
      say([c.sent.replace('{name}', d.name.split(' ')[0]), replyNote]);
    } catch (err) {
      console.error('Talk with me failed:', err);
      setSendState('failed');
    }
  };

  const submit = (e) => {
    e?.preventDefault();
    if (typing) return;
    const value = draft.trim();
    if (step === 'message') {
      if (value.length < 10) return setError(c.errors.short);
      data.current.message = value;
    } else if (step === 'name') {
      if (value.length < 2) return setError(c.errors.name);
      data.current.name = value;
    } else if (step === 'email') {
      if (!EMAIL_RE.test(value)) return setError(c.errors.email);
      data.current.email = value.toLowerCase();
    } else return undefined;

    setError('');
    setDraft('');
    setLog((l) => [...l, { from: 'me', text: value }]);

    if (step === 'message') {
      setStep('name');
      say([c.ack[data.current.topic], c.askName]);
    } else if (step === 'name') {
      setStep('email');
      say(c.askEmail.replace('{name}', value.split(' ')[0]));
    } else {
      setStep('sending');
      say(c.sending, send);
    }
    return undefined;
  };

  const restart = () => {
    timers.current.forEach(clearTimeout);
    data.current = { topic: '', message: '', name: '', email: '' };
    setLog([]);
    setDraft('');
    setError('');
    setSendState('idle');
    setStep('topic');
    say([c.greetingAgain, c.askTopic]);
  };

  const inputStep = ['message', 'name', 'email'].includes(step);
  const placeholder = c.placeholders[step] || '';
  const progress = Math.max(0, STEPS.indexOf(step === 'sending' ? 'email' : step));

  const mailBody = () => {
    const d = data.current;
    return `mailto:${config.email}?subject=${encodeURIComponent(`Talk with me: ${siteTopicLabel(d.topic)}`)}&body=${encodeURIComponent(
      `${d.message}\n\n${d.name}`
    )}`;
  };

  return (
    <motion.aside
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      aria-hidden={!open}
      initial={hidden(reduce)}
      animate={open ? { opacity: 1, x: 0, scale: 1, visibility: 'visible' } : hidden(reduce)}
      transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
      className={`${open ? '' : 'pointer-events-none'} fixed inset-0 z-[120] flex flex-col overflow-hidden bg-surface sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100vh-2.5rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:border-line-strong sm:shadow-2xl sm:shadow-black/40`}
    >
      {/* Header */}
      <header className="relative flex items-center gap-3 border-b border-line px-4 py-3.5">
        <Avatar live={working} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold tracking-tight text-fg">{config.name}</p>
          <p className="flex items-center gap-1.5 truncate font-mono text-[11px] text-subtle">
            <span className={`size-1.5 rounded-full ${working ? 'bg-accent' : 'bg-subtle'}`} />
            <span className="tabular-nums">{time}</span> · {working ? c.online : c.away}
          </p>
        </div>
        <button type="button" onClick={restart} aria-label={c.restart} title={c.restart} className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg">
          <RotateCcw className="size-4" />
        </button>
        <button type="button" onClick={onClose} aria-label={c.close} className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg">
          <X className="size-4" />
        </button>
        <div aria-hidden className="absolute inset-x-0 bottom-[-1px] h-px bg-line">
          <motion.div className="h-px origin-left bg-accent" animate={{ scaleX: progress / (STEPS.length - 1) }} transition={{ duration: 0.4 }} />
        </div>
      </header>

      {/* Conversation */}
      <div ref={scroller} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-5" aria-live="polite">
        <p className="pb-2 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">{c.title}</p>
        {log.map((m, i) => (
          <Bubble key={i} from={m.from} reduce={reduce}>{m.text}</Bubble>
        ))}
        {typing && <Typing label={c.typing} />}

        {step === 'topic' && !typing && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap justify-end gap-2 pt-1"
          >
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pickTopic(t)}
                className="rounded-full border border-accent/40 bg-accent/[0.07] px-3.5 py-2 text-sm font-medium text-accent-strong transition-colors duration-150 hover:border-accent hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                {c.topics[t]}
              </button>
            ))}
          </motion.div>
        )}

        {sendState === 'failed' && (
          <div role="alert" className="space-y-3 rounded-xl border border-red-400/30 bg-red-400/5 p-4 text-sm text-red-400">
            <p>{c.failed}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={send} className="rounded-md border border-red-400/40 px-3 py-1.5 font-medium hover:bg-red-400/10">{c.retry}</button>
              <a href={`mailto:${config.email}`} onClick={(e) => { e.currentTarget.href = mailBody(); }} className="rounded-md border border-line-strong px-3 py-1.5 font-medium text-fg hover:bg-raised">{c.viaEmail}</a>
            </div>
          </div>
        )}

        {sendState === 'sent' && !typing && (
          <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3 pt-4 text-center">
            <span className="grid size-10 place-items-center rounded-full border border-accent/40 text-accent"><Check className="size-5" /></span>
            <button type="button" onClick={restart} className="text-sm font-medium text-accent-strong hover:underline">{c.another}</button>
          </motion.div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-ink/40 px-3 pb-3 pt-3">
        {inputStep ? (
          <form onSubmit={submit} className="space-y-1.5">
            <div className={`flex items-end gap-2 rounded-xl border bg-ink px-3 py-2 transition-colors focus-within:ring-2 focus-within:ring-accent/15 ${error ? 'border-red-400/60' : 'border-line-strong focus-within:border-accent/60'}`}>
              {step === 'message' ? (
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); setError(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e); }}
                  placeholder={placeholder}
                  aria-label={placeholder}
                  aria-invalid={!!error}
                  disabled={typing}
                  maxLength={4000}
                  className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent py-1 text-[15px] text-fg placeholder:text-subtle focus:outline-none"
                />
              ) : (
                <input
                  ref={inputRef}
                  type={step === 'email' ? 'email' : 'text'}
                  autoComplete={step === 'email' ? 'email' : 'name'}
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); setError(''); }}
                  placeholder={placeholder}
                  aria-label={placeholder}
                  aria-invalid={!!error}
                  disabled={typing}
                  maxLength={200}
                  className="h-9 flex-1 bg-transparent text-[15px] text-fg placeholder:text-subtle focus:outline-none"
                />
              )}
              <button
                type="submit"
                disabled={typing || !draft.trim()}
                aria-label={c.send}
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-ink transition-colors hover:bg-accent-strong disabled:opacity-40"
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
            {error ? (
              <p role="alert" className="px-1 text-[12px] text-red-400">{error}</p>
            ) : (
              step === 'message' && <p className="px-1 text-[11px] text-subtle">{c.enterHint}</p>
            )}
          </form>
        ) : step === 'sending' && sendState === 'sending' ? (
          <p className="flex items-center justify-center gap-2 py-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> {c.sendingShort}</p>
        ) : (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[12px] text-subtle">{c.elsewhere}</span>
            <div className="flex gap-1.5">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp" className="grid size-8 place-items-center rounded-md border border-line-strong text-muted transition-colors hover:border-accent/50 hover:text-accent-strong">
                <MessageCircle className="size-4" />
              </a>
              <a href={`mailto:${config.email}`} aria-label={c.viaEmail} title={config.email} className="grid size-8 place-items-center rounded-md border border-line-strong text-muted transition-colors hover:border-accent/50 hover:text-accent-strong">
                <Mail className="size-4" />
              </a>
              <a href={`https://${config.linkedin}`} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="grid size-8 place-items-center rounded-md border border-line-strong text-muted transition-colors hover:border-accent/50 hover:text-accent-strong">
                <LinkedinIcon className="size-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

// Subjects stay in English so the inbox reads the same whatever language the visitor used.
const siteTopicLabel = (t) => ({ project: 'New project', hire: 'Hiring', collab: 'Collaboration', hello: 'Saying hi' }[t] || 'Hello');

/** Nav button + floating launcher + chat panel. Mount once per page. */
export function TalkWithMe() {
  const c = useCopy().talk;
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [topic, setTopic] = useState();
  const [session, setSession] = useState(0);
  const [showLauncher, setShowLauncher] = useState(false);
  const returnFocus = useRef(null);

  useEffect(() => {
    const onOpen = (e) => {
      returnFocus.current = document.activeElement;
      const t = e.detail?.topic;
      if (t) {
        setTopic(t);
        setSession((s) => s + 1); // a new topic starts a fresh conversation
      }
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) setStarted(true);
    else returnFocus.current?.focus?.();
  }, [open]);

  // Floating launcher appears once the visitor scrolls past the hero.
  useEffect(() => {
    const onScroll = () => setShowLauncher(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <AnimatePresence>
        {showLauncher && !open && (
          <motion.button
            type="button"
            onClick={(e) => { returnFocus.current = e.currentTarget; setOpen(true); }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="group fixed bottom-5 right-5 z-[110] inline-flex items-center gap-2.5 rounded-full border border-accent/40 bg-surface/90 py-2 pl-2 pr-4 text-sm font-semibold text-fg shadow-xl shadow-black/30 backdrop-blur-xl transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <span className="relative grid size-8 place-items-center rounded-full bg-accent text-accent-ink">
              <MessageCircle className="size-4" />
              {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 [animation-duration:2.4s]" />}
            </span>
            {c.button}
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            aria-hidden
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-black/30 backdrop-blur-[2px] sm:bg-black/20"
          />
        )}
      </AnimatePresence>
      {/* Stays mounted after the first open, so closing keeps the conversation. */}
      {started && <Panel key={session} open={open} initialTopic={topic} onClose={() => setOpen(false)} />}
    </>,
    document.body
  );
}

export default TalkWithMe;
