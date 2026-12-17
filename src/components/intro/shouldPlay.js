export const SEEN_KEY = 'hodal-intro-seen';

/**
 * Decides whether the intro plays on this visit.
 * It plays once per browser session on the homepage, never when the visitor
 * arrives on a deep link (#contact etc.), and can be forced with ?intro=1
 * or turned off with ?intro=0.
 */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('intro') === '1') return true;
  if (params.get('intro') === '0') return false;
  if (window.location.hash) return false;
  if (/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent) && params.get('intro') !== '1') return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

