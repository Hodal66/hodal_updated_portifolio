import { useSyncExternalStore } from 'react';

/** Tiny shared flag: is the full-screen cinematic intro playing right now? */
let open = false;
const listeners = new Set();

export function setIntroOpen(next) {
  if (open === !!next) return;
  open = !!next;
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useIntroOpen = () => useSyncExternalStore(subscribe, () => open, () => false);
