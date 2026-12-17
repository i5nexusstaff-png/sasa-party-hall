import { readdirSync } from 'node:fs';

/**
 * For a site that does not sit at the top of its domain, such as sasapartyhall.com/test/.
 * Vite moves its own files there; this does the same for photos named in the code
 * ("/venue/hall.webp" becomes "/test/venue/hall.webp"). Page addresses are not touched.
 */
export function subpath(base, publicDir) {
  if (base === '/') return null;
  const names = readdirSync(publicDir, { withFileTypes: true }).map((f) => (f.isDirectory() ? `${f.name}/` : f.name));
  const start = new RegExp(`(["'\`(\\s])/(?=(?:${names.map((n) => n.replace(/[.]/g, '\\.')).join('|')}))`, 'g');
  return {
    name: 'sasa-subpath',
    enforce: 'pre',
    transform: (code, id) => (/\.jsx?$/.test(id) && !id.includes('node_modules') ? { code: code.replace(start, `$1${base}`), map: null } : null),
  };
}
