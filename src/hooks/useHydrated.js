import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/**
 * false during pre-rendering and the hydration pass, true afterwards.
 * Use it for anything that depends on the browser (time, saved theme,
 * localStorage) so the first client render matches the static HTML.
 */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
