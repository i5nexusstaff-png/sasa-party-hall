// `npm run build:test`: both websites in one folder, to try them on the live domain
// next to the current website:
//   dist-test/test   -> https://sasapartyhall.com/test/
//   dist-test/admin  -> https://sasapartyhall.com/admin/
// How to put it online: deploy/TEST-ON-LIVE-DOMAIN.md
import { build } from 'vite';

process.env.SITE_BASE = '/test/';
process.env.SITE_OUT = 'dist-test/test';
await build({ logLevel: 'warn' });
await import('./prerender.mjs');

process.env.SITE_BASE = '/admin/';
process.env.SITE_OUT = 'dist-test/admin';
await build({ configFile: 'admin/vite.config.js', logLevel: 'error' });
console.log('✓ Ready in dist-test: upload its two folders, "test" and "admin"');
