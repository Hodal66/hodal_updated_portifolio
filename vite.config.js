import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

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

export default defineConfig(async ({ command }) => {
  const repos = command === 'build' ? await githubPublicRepos() : null;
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
