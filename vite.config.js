import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';

// The client and SSR builds run as separate processes. They must agree on the
// repo count or the pre-rendered HTML won't hydrate, so the client build saves
// the value it got and the SSR build reuses it.
const STATS_CACHE = 'node_modules/.cache/portfolio-build-stats.json';

// Public repo count for the hero stats, read once per build so the number is
// in the static HTML (never a "0+" placeholder). Falls back to hiding the stat.
async function githubPublicRepos(user = 'Hodal66') {
  try {
    const res = await fetch(`https://api.github.com/users/${user}`, {
      headers: { 'user-agent': 'portfolio-build', accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Number.isInteger(data.public_repos) ? data.public_repos : null;
  } catch {
    return null;
  }
}

export default defineConfig(async ({ command, isSsrBuild }) => {
  let repos = null;
  if (command === 'build') {
    if (isSsrBuild && fs.existsSync(STATS_CACHE)) {
      repos = JSON.parse(fs.readFileSync(STATS_CACHE, 'utf8')).repos ?? null;
    } else {
      repos = await githubPublicRepos();
      fs.mkdirSync('node_modules/.cache', { recursive: true });
      fs.writeFileSync(STATS_CACHE, JSON.stringify({ repos }));
    }
  }
  return {
    plugins: [react()],
    define: {
      __GITHUB_PUBLIC_REPOS__: JSON.stringify(repos),
      __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
    server: {
      port: 3000,
      open: true,
    },
  };
});
