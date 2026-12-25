import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Link previews need full addresses. Vercel gives the site's own; elsewhere the planned one is used.
const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'termflow-ops.vercel.app'}`;
const address = { name: 'site-address', transformIndexHtml: html => html.replaceAll('%SITE%', site) };

// `npm run preview` sends the same security headers as the live site, so that problems show up here first.
const { headers } = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url)));
const everywhere = Object.fromEntries(headers.find(h => h.source === '/(.*)').headers.map(h => [h.key, h.value]));

export default defineConfig({
  plugins: [react(), address],
  // three.js is about 940 kB on its own. It loads after the text, in a separate file.
  build: { chunkSizeWarningLimit: 1000 },
  server: { host: '127.0.0.1', port: 5711, strictPort: true },
  preview: { host: '127.0.0.1', port: 5712, strictPort: true, headers: everywhere },
});
