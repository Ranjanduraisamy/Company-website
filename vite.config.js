import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';

// Photos present at build time are served from the site; any missing one loads from its Pexels URL.
const photos = JSON.parse(readFileSync(new URL('./src/data/photos.json', import.meta.url)));
const local = photos.filter((p) => existsSync(new URL(`./public/images/${p.file}`, import.meta.url))).map((p) => p.file);

export default defineConfig({ plugins: [react()], define: { __LOCAL_PHOTOS__: JSON.stringify(local) } });
