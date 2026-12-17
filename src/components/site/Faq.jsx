import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Accent, Section, useCopy } from './ui';

const Faq = () => {
  const c = useCopy();
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq" label={c.faq.label} meta={c.faq.meta} title={<>{c.faq.title} <Accent>{c.faq.accent}</Accent></>}>
      <ul className="border-t border-line">
        {c.faq.items.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={i} className="border-b border-line">
              <button
                type="button"
                id={`faq-q-${i}`}
                aria-controls={`faq-a-${i}`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left"
              >
                <span className="text-lg font-medium text-fg">{f.q}</span>
                <Plus className={`size-5 shrink-0 text-subtle transition-transform duration-200 ${isOpen ? 'rotate-45 text-accent' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-a-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-muted">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default Faq;
