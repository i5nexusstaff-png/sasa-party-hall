import { site } from '../data/siteData';
import { address, pageFor } from './pages';
import { schemaFor } from './schema';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (key, name, content) => `<meta data-seo ${key}="${name}" content="${esc(content)}" />`;

/** Every tag in <head> that differs from page to page, as HTML. Built into each page (scripts/prerender.mjs). */
export function headFor(pathname) {
  const page = pageFor(pathname);
  const title = `<title data-seo>${esc(page.title)}</title>`;
  const description = meta('name', 'description', page.description);
  if (page.hidden) return [title, description, meta('name', 'robots', 'noindex, follow')].join('\n    ');

  const url = address(page.path);
  return [
    title,
    description,
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
    `<link data-seo rel="canonical" href="${url}" />`,
    // Link previews on WhatsApp, Facebook, X …
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', site.name),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:image', address('/og.jpg')),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'SASA Party Hall: birthday parties, weddings and receptions, corporate events, baby showers and social gatherings'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', address('/og.jpg')),
    `<script data-seo type="application/ld+json">${JSON.stringify(schemaFor(page)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

/** Brings <head> up to date after moving to another page without a reload. */
export function updateHead(pathname) {
  if (document.title === pageFor(pathname).title) return; // already built into the page
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  document.head.insertAdjacentHTML('beforeend', headFor(pathname));
}
