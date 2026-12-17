// Runs after `vite build`. Writes every page into dist as finished HTML, so search
// engines, AI assistants and link previews can read it without running JavaScript,
// and visitors see it sooner. Also writes sitemap.xml and llms.txt.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const base = process.env.SITE_BASE || '/';
const trial = base !== '/'; // a copy for trying out: kept out of search results
const dist = path.join(root, process.env.SITE_OUT || 'dist');
const ssr = path.join(root, 'dist-ssr');

await build({ root, logLevel: 'warn', build: { ssr: 'src/entry-server.jsx', outDir: ssr, emptyOutDir: true, copyPublicDir: false } });
const site = await import(pathToFileURL(path.join(ssr, 'entry-server.js')));
const { address, pages } = site;

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
for (const mark of ['<!--seo-->', '<!--/seo-->', '<div id="root"></div>']) {
  if (!template.includes(mark)) throw new Error(`index.html has no ${mark}`);
}

// A server that answers every address with index.html would briefly show the home page
// on the others: hide it there until React has put the right page in place.
const guard = `<script>if (!/^${base.replace(/\//g, '\\/')}?(index\\.html)?$/.test(location.pathname)) document.head.insertAdjacentHTML('beforeend', '<style id="other-page">#root{visibility:hidden}</style>')</script>`;

// The first picture of the home page, requested before the styles and scripts
const heroPreload = [
  `<link rel="preload" as="image" type="image/webp" href="${base}home-phone.webp" media="(max-aspect-ratio: 3/4)" fetchpriority="high" />`,
  `<link rel="preload" as="image" type="image/webp" href="${base}home.webp" media="(min-aspect-ratio: 3/4)" fetchpriority="high" />`,
].join('\n    ');

for (const page of [...pages, site.notFound]) {
  const home = page.path === '/';
  const head = trial ? site.headFor(page.path).replace(/content="index, follow[^"]*"/, 'content="noindex, nofollow"').replace(/ *<link data-seo rel="canonical"[^>]*>\n/, '') : site.headFor(page.path);
  const html = template
    .replace(/<!--seo-->[\s\S]*<!--\/seo-->/, () => `${head}${home ? `\n    ${heroPreload}` : ''}`)
    .replace('<div id="root"></div>', () => `${home ? guard : ''}<div id="root" data-page="${page.path}">${site.render(home ? '/' : `/${page.path.replace(/^\//, '')}`)}</div>`);
  await writeFile(path.join(dist, home ? 'index.html' : `${page.path.replace(/^\//, '')}.html`), html);
}

if (!trial) await writeMaps();

await rm(ssr, { recursive: true, force: true });
console.log(`✓ ${pages.length + 1} pages written as HTML${trial ? ` for ${base}` : ', with sitemap.xml and llms.txt'}`);

async function writeMaps() {
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const entry = (page) => {
  const images = page.gallery ? site.galleryImages.map((p) => p.src) : page.images ?? [];
  return [
    '  <url>',
    `    <loc>${xml(address(page.path))}</loc>`,
    `    <lastmod>${page.updated}</lastmod>`,
    ...images.map((src) => `    <image:image><image:loc>${xml(address(src))}</image:loc></image:image>`),
    '  </url>',
  ].join('\n');
};
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(entry).join('\n')}
</urlset>
`
);

// A plain summary for AI assistants that look for one (llmstxt.org)
const s = site.site;
await writeFile(
  path.join(dist, 'llms.txt'),
  `# ${s.name}

> ${site.venueDescription}

- Address: ${s.address.replace(/\u00a0/g, ' ')}
- Phone and WhatsApp: ${s.phone}
- Email: ${s.email}
- Open: ${s.hours}
- Capacity: ${site.capacity.seated} guests seated, ${site.capacity.floating} floating, subject to approved occupancy limits
${site.venueSpaces.map((v) => `- ${v.name}: ${v.area.toLocaleString('en-IN')} sq. ft.`).join('\n')}
- Map: ${s.mapLink}

## Pages

${pages.map((p) => `- [${p.title}](${address(p.path)}): ${p.description}`).join('\n')}

${site.faqGroups.map((g) => `## ${g.title}\n\n${g.items.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}`).join('\n\n')}
`
);

}
