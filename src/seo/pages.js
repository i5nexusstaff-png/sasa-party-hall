// What search engines and link previews are told about each page.
// `crumb` is its name in the breadcrumb, `updated` goes into the sitemap:
// change it when the page's content really changes.
// Title: up to ~60 characters. Description: ~120–160, different on every page.
import { site } from '../data/siteData';

export const pages = [
  {
    path: '/',
    crumb: 'Home',
    title: `Party Hall in ${site.area}, ${site.city} | ${site.name}`,
    description: 'SASA Party Hall: a new air-conditioned venue in Valasaravakkam, Chennai for birthdays, receptions and family functions. 3,800 sq. ft. See free dates and prices.',
    updated: '2026-12-17',
    images: ['/home.webp', '/sign.webp'],
  },
  {
    path: '/about',
    type: 'AboutPage',
    crumb: 'About Us',
    title: 'About SASA Party Hall | 3,800 Sq. Ft. Venue in Chennai',
    description: 'Inaugurated in April 2026, SASA has a 2,000 sq. ft. banquet hall, an 800 sq. ft. open balcony and a 1,000 sq. ft. dining hall in Alapakkam, Valasaravakkam.',
    updated: '2026-12-17',
    images: ['/venue/hall.webp', '/venue/stage.webp', '/venue/seating.webp'],
  },
  {
    path: '/services',
    crumb: 'Our Services',
    title: 'Birthday, Reception & Event Hall Services | SASA Chennai',
    description: 'Host a birthday, wedding reception, engagement, baby shower or corporate meeting in Valasaravakkam, with help for décor, catering, photography and sound.',
    updated: '2026-12-17',
  },
  {
    path: '/gallery',
    type: 'CollectionPage',
    crumb: 'Gallery',
    title: 'Party Hall Photos: Stage, Hall & Dining | SASA Party Hall',
    description: 'Real photos of SASA Party Hall in Chennai: the stage, banquet hall, dining hall, entrance and couple’s room, with moments from events held here.',
    updated: '2026-12-17',
    gallery: true,
  },
  {
    path: '/booking',
    crumb: 'Booking',
    title: 'Book a Party Hall in Valasaravakkam, Chennai | SASA',
    description: 'Check which dates are free at SASA Party Hall, compare morning, night and full-day prices, and send a booking request. No payment is taken online.',
    updated: '2026-12-17',
  },
  {
    path: '/contact',
    type: 'ContactPage',
    crumb: 'Contact Us',
    title: 'Contact & Location | SASA Party Hall, Valasaravakkam',
    description: 'Call or WhatsApp +91 91769 67778, or visit SASA Party Hall on Ekambaram Industrial Estate Road, Alapakkam, near Arcot Road. Open daily, 9 AM to 9 PM.',
    updated: '2026-12-17',
  },
  {
    path: '/faq',
    type: 'FAQPage',
    crumb: 'FAQ',
    title: 'Party Hall FAQ: Capacity, Price & Booking | SASA Chennai',
    description: 'How many guests fit, what it costs, how to book, and which decorators are allowed: clear answers to common questions about SASA Party Hall, Chennai.',
    updated: '2026-12-17',
  },
  {
    path: '/privacy-policy',
    crumb: 'Privacy Policy',
    title: 'Privacy Policy | SASA Party Hall',
    description: 'How SASA Party Hall in Chennai collects, uses and protects the details you share when you send an enquiry or a booking request.',
    updated: '2026-01-31',
  },
  {
    path: '/terms',
    crumb: 'Terms & Conditions',
    title: 'Terms & Conditions | SASA Party Hall',
    description: 'Booking conditions at SASA Party Hall, Chennai: guest capacity, the 6-hour booking duration, advance payment, vendors, decoration and care of the hall.',
    updated: '2026-12-17',
  },
  {
    path: '/cancellation-policy',
    crumb: 'Cancellation Policy',
    title: 'Cancellation Policy | SASA Party Hall',
    description: 'Cancelling or moving an event at SASA Party Hall, Chennai: the advance, the refund schedule, the free date change and how to reach us.',
    updated: '2026-12-17',
  },
];

export const notFound = {
  path: '404',
  title: 'Page Not Found | SASA Party Hall',
  description: 'This page does not exist. Visit the SASA Party Hall home page, see the gallery, or check available dates.',
  hidden: true, // kept out of search results
};

/** '/about/' and '/about' are the same page. */
export const cleanPath = (pathname) => pathname.replace(/\/+$/, '') || '/';
export const pageFor = (pathname) => pages.find((p) => p.path === cleanPath(pathname)) ?? notFound;
export const address = (path) => `${site.url}${path}`;
