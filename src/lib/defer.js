/**
 * Runs `fn` once, at the visitor's first interaction (pointer, touch, key or
 * scroll) or, failing that, `fallbackMs` after the page has loaded and gone
 * idle. Decorative extras (the archer, the particle field) start this way so
 * they never compete with the first paint or the page becoming usable.
 * Pass Infinity to wait for an interaction only. Returns a cancel function.
 */
const EVENTS = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll', 'wheel'];

export function onFirstInteraction(fn, fallbackMs = 6000) {
  if (typeof window === 'undefined') return () => {};
  let done = false;
  let timer = 0;
  let idleId = 0;
  const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 1));
  const cancelIdle = window.cancelIdleCallback || window.clearTimeout;

  const cleanup = () => {
    EVENTS.forEach((e) => window.removeEventListener(e, run, true));
    window.removeEventListener('load', arm);
    window.clearTimeout(timer);
    if (idleId) cancelIdle(idleId);
  };
  function run() {
    if (done) return;
    done = true;
    cleanup();
    fn();
  }
  function arm() {
    if (!Number.isFinite(fallbackMs)) return; // wait for an interaction only
    timer = window.setTimeout(() => {
      idleId = idle(run, { timeout: 2000 });
    }, fallbackMs);
  }

  EVENTS.forEach((e) => window.addEventListener(e, run, { capture: true, passive: true, once: true }));
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });

  return () => {
    done = true;
    cleanup();
  };
}
