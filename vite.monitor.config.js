import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The private monitor: its own build, with the keys that the public site must never have.
// They come from monitor/.env.local here, and from the hosting project's settings online.
const folder = fileURLToPath(new URL('./monitor', import.meta.url));
const { headers } = JSON.parse(readFileSync(new URL('./monitor/vercel.json', import.meta.url)));
const everywhere = Object.fromEntries(headers.find(h => h.source === '/(.*)').headers.map(h => [h.key, h.value]));

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, folder);
  const missing = ['VITE_CLERK_PUBLISHABLE_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter(name => !env[name]);
  if (command === 'build' && missing.length) throw new Error(`The monitor needs ${missing.join(', ')}. See README.md.`);

  // The page may talk to TermFlow's sign-in service and database, and to nothing else.
  const rules = () => {
    const signIn = `https://${atob(env.VITE_CLERK_PUBLISHABLE_KEY.split('_')[2]).replace(/\$$/, '')}`;
    return [
      "default-src 'none'",
      `script-src 'self' ${signIn} https://*.protect.clerk.com`,
      `connect-src 'self' ${signIn} https://*.protect.clerk.com:* ${new URL(env.VITE_SUPABASE_URL).origin}`,
      "style-src 'self'", "font-src 'self' data:", "img-src 'self' data: blob:", "worker-src 'self' blob:",
      "base-uri 'none'", "form-action 'none'",
    ].join('; ');
  };
  const page = {
    name: 'monitor-page',
    enforce: 'post',
    transformIndexHtml: () => command === 'build'
      ? [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: rules() }, injectTo: 'head-prepend' }]
      : [],
    // The monitor is the front page of its own address, here and online.
    generateBundle(_, bundle) { bundle['monitor.html'].fileName = 'index.html'; },
    configureServer(server) {
      server.middlewares.use((request, _, next) => {
        request.url = request.url.replace(/^\/(?=\?|$)/, '/monitor.html');
        next();
      });
    },
  };
  return {
    plugins: [react(), page],
    envDir: folder,
    cacheDir: 'node_modules/.vite-monitor',
    build: { outDir: 'monitor/dist', emptyOutDir: true, chunkSizeWarningLimit: 1200, rolldownOptions: { input: 'monitor.html' } },
    // "localhost", not 127.0.0.1: sign-in on this computer is kept per name.
    server: { host: 'localhost', port: 5713, strictPort: true },
    preview: { host: 'localhost', port: 5714, strictPort: true, headers: isPreview ? everywhere : undefined },
  };
});
