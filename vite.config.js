import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { subpath } from './scripts/subpath.js';
import { headFor } from './src/seo/head';

const base = process.env.SITE_BASE || '/'; // '/test/' in scripts/build-test.mjs

// While developing, each page gets its own <head> here; for the live site see scripts/prerender.mjs
const seo = {
  name: 'sasa-seo',
  transformIndexHtml: (html, { originalUrl = '/' }) =>
    html.replace('<!--seo-->', () => `<!--seo-->\n    ${headFor(new URL(originalUrl, 'http://localhost').pathname)}\n    `),
};

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base,
  plugins: [subpath(base, 'public'), react(), seo],
  server: {
    port: Number(process.env.PORT) || 5173,
    open: false,
  },
  build: {
    outDir: process.env.SITE_OUT || 'dist',
    // Split vendor chunks for better caching / smaller initial load
    rollupOptions: isSsrBuild ? {} : {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  ssr: { noExternal: true },
}));
