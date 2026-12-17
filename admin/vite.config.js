import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { subpath } from '../scripts/subpath.js';

const base = process.env.SITE_BASE || '/'; // '/admin/' in scripts/build-test.mjs
const here = (p) => fileURLToPath(new URL(p, import.meta.url));

// The admin is its own website. It shares the .env file, packages and calendar
// with the main site, and builds into /dist-admin.
export default defineConfig({
  root: here('.'),
  envDir: here('..'),
  cacheDir: here('../node_modules/.vite-admin'), // sharing one with the main site leaves it blank when both run
  base,
  plugins: [subpath(base, here('./public')), react()],
  css: { postcss: { plugins: [tailwindcss({ config: here('./tailwind.config.js') }), autoprefixer()] } },
  server: { port: 5180, fs: { allow: [here('..')] } },
  preview: { port: 5181 },
  build: { outDir: here(`../${process.env.SITE_OUT || 'dist-admin'}`), emptyOutDir: true },
});
