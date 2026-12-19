// Vercel Function: the public GitHub contribution calendar as JSON.
// GitHub has no unauthenticated API for this, so we read the same public
// calendar fragment that github.com renders on a profile page.
const ALLOWED = (process.env.GITHUB_USERS || 'Hodal66')
  .split(',')
  .map((u) => u.trim().toLowerCase())
  .filter(Boolean);

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
};

export function parseCalendar(html) {
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = m[2].match(/^\s*([\d,]+)\s+contribution/);
    counts.set(m[1], n ? Number(n[1].replace(/,/g, '')) : 0);
  }
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const tag = m[0];
    const date = attr(tag, 'data-date');
    if (!date) continue;
    const level = Number(attr(tag, 'data-level') || 0);
    const id = attr(tag, 'id');
    days.push({ date, level, count: counts.has(id) ? counts.get(id) : level > 0 ? 1 : 0 });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}

// GitHub occasionally drops a connection; one quick retry hides most of those blips.
async function fetchCalendar(user, attempts = 2) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetch(`https://github.com/users/${user}/contributions`, {
        headers: { 'User-Agent': 'portfolio-contributions', Accept: 'text/html' },
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
      return await r.text();
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) await new Promise((done) => setTimeout(done, 400));
    }
  }
  throw lastError;
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const user = (url.searchParams.get('user') || ALLOWED[0] || '').trim();
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user) || !ALLOWED.includes(user.toLowerCase())) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Unknown user' }));
  }
  try {
    const days = parseCalendar(await fetchCalendar(user));
    if (!days.length) throw new Error('No calendar found');
    const total = days.reduce((s, d) => s + d.count, 0);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    // Cache at the edge for an hour, serve stale for a day while refreshing.
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.end(JSON.stringify({ user, total, days }));
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(JSON.stringify({ error: err.message }));
  }
}
