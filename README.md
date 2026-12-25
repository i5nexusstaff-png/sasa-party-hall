# SASA Party Hall 🎉

A modern, responsive, premium website for the luxury event venue **SASA Party Hall** —
_"Creating Memories for Every Celebration"_.

Built with **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **React Router**, **React Icons**
and **Supabase**.

## ✨ Features

- Premium gold + dark + glassmorphism design
- Fully responsive (320px → 1920px)
- Light / Dark mode toggle
- Pages: Home, About, Services, Gallery, Booking, Contact, FAQ, Privacy, Terms, Cancellation, 404
- Framer Motion page & scroll animations, parallax CTA, animated counters
- Filterable gallery with lightbox
- Booking calendar with morning, night and full-day slots, live availability and prices
- Enquiry pop-up after 25 seconds; its leads are listed in the admin and download as Excel
- Separate admin website (`admin/`) for bookings, leads, date rates, ads and gallery photos
- Full-screen opening slideshow of photos and videos, managed in the admin and stored in Cloudinary
- Sticky navbar, scroll progress bar, back-to-top, floating WhatsApp & Call buttons
- Every page is built as finished HTML with its own title, description and structured data,
  plus sitemap.xml, robots.txt and llms.txt

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

The admin website runs separately: `npm run dev:admin` (http://localhost:5180).

**Connecting the database and putting both sites online:** see [supabase/README.md](supabase/README.md).
Until it is connected, the booking page sends requests to WhatsApp.

### Search engines (SEO)

- **Title and description of each page:** `src/seo/pages.js`. Change `updated` there when a page's content changes.
- **Structured data:** `src/seo/schema.js`, filled from `src/data/siteData.js` and `src/data/faqs.js`.
- **Questions and answers:** `src/data/faqs.js`.
- `npm run build` writes each page as HTML into `dist` (`scripts/prerender.mjs`), with the sitemap.
- **The server must use [deploy/nginx.conf](deploy/nginx.conf)**, or search engines see the home page at every address.

### Build for production

```bash
npm run build          # main website  -> dist
npm run build:admin    # admin website -> dist-admin
npm run build:test     # both, for /test and /admin on the live domain -> dist-test (deploy/TEST-ON-LIVE-DOMAIN.md)
npm run preview
```

## ⚙️ Configuration

- **Brand / contact / WhatsApp number:** `src/data/siteData.js` — the `phone`, `phoneRaw`,
  `whatsapp` and `address` fields drive the call button, floating buttons and booking messages.
- **Logo:** `public/logo-mark.webp` on the pages, `public/og.jpg` in link previews, `public/logo.png` for search engines.
- **Google Map:** replace `mapEmbed` in `src/data/siteData.js` with your venue's embed URL.
- **Content:** all data lives under `src/data/` (features, events, services, gallery,
  testimonials, faqs, stats).

## 📁 Project Structure

```
src/
  components/   reusable UI (Navbar, Footer, Hero, cards, forms, ...)
  pages/        route pages
  data/         placeholder content & config
  hooks/        custom hooks (scroll, count-up)
  context/      theme provider
  lib/          database access and booking dates
  utils/        Framer Motion variants
  App.jsx       routes + layout
  main.jsx      entry
admin/          admin website
supabase/       database setup
```

> Some photos in `public/events/` come from other sources. Replace them with your own.
