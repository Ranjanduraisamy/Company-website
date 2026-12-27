import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';

// Photos present at build time are served from the site; any missing one loads from its Pexels URL.
const photos = JSON.parse(readFileSync(new URL('./src/data/photos.json', import.meta.url)));
const local = photos.filter((p) => existsSync(new URL(`./public/images/${p.file}`, import.meta.url))).map((p) => p.file);

// Same path as the rewrite in vercel.json, so sign-in also works with `npm run dev`.
const proxy = { '/neon-auth': { target: 'https://ep-damp-recipe-bsbwgvrg.neonauth.c-7.ap-southeast-1.aws.neon.tech', changeOrigin: true, rewrite: (p) => p.replace(/^\/neon-auth/, '/neondb/auth') } };

export default defineConfig({ server: { proxy }, preview: { proxy }, plugins: [react()], define: { __LOCAL_PHOTOS__: JSON.stringify(local) } });
