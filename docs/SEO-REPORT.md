# SASA Party Hall: SEO, GEO and AEO report

17 December 2026. All changes are in the project folder. The live website shows them only after you deploy.

## Do these first

1. **Deploy the new build together with the server settings** in [deploy/nginx.conf](../deploy/nginx.conf). Without the settings, search engines keep seeing the home page at every address.
2. **Replace the event photos that carry other companies' marks** (see "Needed from you").
3. **Add the site to Google Search Console** and submit `https://sasapartyhall.com/sitemap.xml`.

## 1. Audit: what was wrong

Checked on the live site on 17 December 2026 and in the code.

| Problem | Where | Effect | Now |
| --- | --- | --- | --- |
| Every address answers with the home page, including `robots.txt`, `sitemap.xml` and pages that do not exist | Live server | Google cannot read the sitemap, and missing pages look real | Fixed in `deploy/nginx.conf`, needs deploying |
| `www` and non-`www` both open the site | Live server | Counted as two copies | Redirect in `deploy/nginx.conf`, plus canonical tags |
| Pages were empty until JavaScript ran | Whole site | Many AI crawlers and link previews saw nothing | Fixed |
| One title and description for the whole site in the HTML | `index.html` | Pages compete with each other | Fixed |
| Link preview used a stock photo from Unsplash | Live site | Wrong picture on WhatsApp and Facebook | Fixed |
| Main heading did not say what the business is or where | Home | Weak match for "party hall in Valasaravakkam" | Fixed |
| Same venue paragraph on Home and About | Content | Duplicate text | Fixed |
| No FAQ, no sitemap, no robots file, little structured data | Whole site | Missed answers and local signals | Fixed |
| 128 KB logo shown 40 px high, gallery photos without descriptions | Images | Slower, invisible to image search | Fixed |
| Heading levels skipped (h2 to h4) | Footer, Contact, About | Unclear structure | Fixed |

## 2. SEO improvements

- A unique title, description and canonical address for each page (`src/seo/pages.js`).
- One main heading per page, with headings in order.
- Open Graph and Twitter previews with your new red sign.
- Breadcrumbs on every inner page, visible and in the structured data.
- More links between pages. Footer service links now go to the matching text, such as `/services#birthdays`.
- Descriptive text for gallery, event and venue photos.

## 3. GEO: being understood by AI search

- Every page is finished HTML, readable without JavaScript.
- Plain facts (address, sizes, capacity, opening month, hours) worded the same everywhere, from one file.
- A description of each space and of six kinds of event.
- `llms.txt`, a plain summary for AI tools that look for one. Google does not use it.

Nobody can promise rankings or AI citations. This makes the facts easy to find and quote.

## 4. AEO: direct answers

- New page `/faq` with 19 questions. Each answer is complete in its first sentence.
- The six most common questions are also on the Home page.
- "How to Book" in four steps on the booking page.
- FAQ structured data on `/faq` only. Google now shows FAQ results for very few websites, so treat it as help for understanding, not as a guaranteed display.

## 5. Technical improvements

- `npm run build` writes each page as HTML, and creates the sitemap with its images.
- A real "page not found" answer, one address per page, long caching and compression (in `deploy/nginx.conf`).
- Photos in WebP, a smaller hero photo for phones, and fonts that no longer hold up the page.
- Dark mode no longer flashes white when a page loads.

## 6. Structured data

| Type | Where | Contains |
| --- | --- | --- |
| EventVenue + LocalBusiness | Every page | Name, address, map position, phone, hours, capacity, facilities, the three spaces, social profiles |
| WebSite, WebPage (or AboutPage, ContactPage, CollectionPage, FAQPage) | Every page | What the page is, linked to the venue |
| BreadcrumbList | Inner pages | Home > page |

The map position comes from your own Google Maps link. Ratings and prices are left out on purpose: Google does not allow ratings a business adds about itself, and your prices change by date.

## 7. Keywords

| Page | Main search | Also |
| --- | --- | --- |
| Home | party hall in Valasaravakkam | party hall in Chennai, AC party hall near me |
| About | banquet hall in Valasaravakkam | party hall Alapakkam, 3,800 sq ft venue |
| Services | birthday party hall, reception hall Chennai | engagement hall, baby shower hall, corporate event hall |
| Gallery | party hall photos | stage decoration, dining hall |
| Booking | book party hall Chennai | party hall price, available dates |
| Contact | party hall near Arcot Road | near Porur, Ramapuram, Virugambakkam |
| FAQ | party hall capacity, party hall price | how to book, decorator rules |

These come from what customers are likely to type. I had no search-volume data, so check them in Search Console after a month.

## 8. Google Business Profile and Maps

Your listing shows the name "SASA party hall". For local searches this profile matters as much as the website.

- Use the same name, address and phone as the website: **SASA Party Hall**, +91 91769 67778.
- Main category: *Banquet hall* or *Event venue*. Add the other, plus *Wedding venue* if it fits.
- Website link: `https://sasapartyhall.com/`. Booking link: `https://sasapartyhall.com/booking`.
- Add 20 or more of your own photos, and a few each month.
- Ask every customer for a review, and reply to each one. Never buy or write reviews.
- Post offers and events, and fill in the questions from the FAQ page.

## 9. Needed from you

**Please fix**

- **Event photos.** The birthday photo carries a "Birthday Planner" mark, the naming ceremony shows "The Birthday Tales", the baby shower has a studio mark, and the wedding photo has a faint stock-photo watermark. Replace them with your own in `public/events/`.
- **Full Day bookings.** The conditions limit every booking to 6 hours, but a Full Day slot is on sale. The FAQ asks customers to confirm timings until you decide.
- **"SASA Turns One"** on the About photos, while the text says you opened in April 2026.
- **Refunds.** The cancellation page is gone, as you asked. The terms still say the 30% advance is non-refundable, and nothing explains refunds of other payments. Customers may ask.

**Please confirm** (already stated on the website): security staff, in-house décor team, catering and photography partners, and 9 AM to 9 PM hours.

**Please tell me, and I can add it:** parking, lift or wheelchair access (the hall is on the first floor), power backup, outside catering rules, slot timings, payment methods, and a starting price.

## 10. Test results

| Check | Result |
| --- | --- |
| Pages answer correctly, missing pages give a real 404 | Pass, on a local server with the same rules as `deploy/nginx.conf` |
| Titles, descriptions, headings, canonicals, structured data links | Pass on all 9 pages |
| Broken links or missing files | None (15 links, 114 files) |
| Start-up errors on phone, desktop, dark mode and reduced motion | None |
| Booking calendar, invoice and form | Work. No real request was sent |
| Lighthouse SEO, accessibility, best practices | 100, 100, 100 on the 7 main pages |
| Lighthouse speed (slow phone) | 55 to 81 |

**About speed.** Text on the Home page waits for the stage curtain, so Google measures its main content at about 4.5 seconds, above the 2.5 seconds it recommends. The curtain is part of your design, so I kept it. Showing it faster, or only on the first visit, would improve this.

**Not tested:** the nginx file on your real server (run `sudo nginx -t` first), and Google's Rich Results Test, which needs the live site.

## 11. Main files

| File | Purpose |
| --- | --- |
| `src/seo/pages.js`, `head.js`, `schema.js` | Titles, descriptions, previews, structured data |
| `src/data/siteData.js`, `faqs.js`, `celebrations.js` | Business facts, questions, event texts |
| `scripts/prerender.mjs`, `src/entry-server.jsx`, `src/main.jsx`, `vite.config.js` | Build each page as HTML |
| `src/pages/Faq.jsx`, `src/components/FaqList.jsx`, `Breadcrumb.jsx` | New page and parts |
| `src/pages/*.jsx`, `src/components/Hero.jsx`, `Footer.jsx`, `PageBanner.jsx`, `RevealImage.jsx`, `src/components/gallery/*` | Content, headings, links, photos |
| `src/data/events.js`, `features.js`, `services.js`, `terms.js` | Rewritten texts |
| `src/context/ThemeContext.jsx`, `src/hooks/useMediaQuery.js`, `src/lib/sound.js`, `src/components/decor/Curtain.jsx` | Adjusted to work with pre-built pages |
| `public/robots.txt`, `public/og.jpg`, WebP photos | New files; the heavier originals were removed and remain in git |
| `deploy/nginx.conf` | Server settings |
| Removed: `src/pages/Cancellation.jsx` | Its address now leads to the terms page |
