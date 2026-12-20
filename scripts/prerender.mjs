// Pre-renders the public pages to static HTML after `vite build`.
// Crawlers and link previews get the full content, and visitors see the page
// before any JavaScript runs; React then hydrates it.
//
//   dist/index.html            home
//   dist/project/<slug>.html   case studies (served at /project/<slug>, cleanUrls)
//   dist/404.html              real 404 for unknown addresses
//   dist/app.html              empty shell for the dashboard and sign-in screens
//   dist/sitemap.xml
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render, prerenderRoutes } = await import(pathToFileURL(ssrEntry).href);
const { SITE_URL } = await import(pathToFileURL(path.join(root, 'src', 'data', 'routes.js')).href).catch(() => ({
  SITE_URL: 'https://hodalmuheto.zebracode.app',
}));

// Keep the untouched client template so the script can be re-run.
const templateCopy = path.join(root, 'dist-ssr', 'template.html');
const built = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (built.includes('<!--app-head-->')) fs.writeFileSync(templateCopy, built);
const template = fs.readFileSync(templateCopy, 'utf8');
if (!template.includes('<div id="root"></div>') || !template.includes('<!--app-head-->')) {
  throw new Error('index.html needs <!--app-head--> and an empty <div id="root"></div>');
}

const headFrom = (helmet) =>
  helmet
    ? ['title', 'priority', 'meta', 'link', 'script'].map((k) => helmet[k]?.toString() || '').filter(Boolean).join('\n    ')
    : '';

const page = (html, head) =>
  template.replace('<!--app-head-->', head).replace('<div id="root"></div>', `<div id="root">${html}</div>`);

const write = (rel, content) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

const routes = prerenderRoutes();
for (const url of routes) {
  const { html, helmet } = await render(url);
  if (!html.includes('<h1')) throw new Error(`Pre-render of ${url} has no <h1>`);
  const out = url === '/' ? 'index.html' : `${url.slice(1)}.html`;
  write(out, page(html, headFrom(helmet)));
  console.log(`prerendered ${url} -> dist/${out}`);
}

// Unknown address: served by Vercel with a real 404 status.
{
  const { html, helmet } = await render('/__not-found__');
  // Marked so the browser renders afresh for whatever address was requested.
  write('404.html', page(html, headFrom(helmet)).replace('<div id="root">', '<div id="root" data-not-found="">'));
  console.log('prerendered 404 -> dist/404.html');
}

// Shell for client-only screens (no content, not for search engines).
write(
  'app.html',
  template
    .replace('<!--app-head-->', '<title>Hodal Muheto</title>\n    <meta name="robots" content="noindex" />')
);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE_URL}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
write('sitemap.xml', sitemap);
console.log(`sitemap.xml with ${routes.length} URLs`);
