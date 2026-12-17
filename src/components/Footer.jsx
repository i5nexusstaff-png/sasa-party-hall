import { Link } from 'react-router-dom';
import {
  FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaWhatsapp,
} from 'react-icons/fa';
import SocialLinks from './SocialLinks';
import { site } from '../data/siteData';

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Booking', path: '/booking' },
  { name: 'FAQ', path: '/faq' },
  { name: 'Contact', path: '/contact' },
];

const serviceLinks = [
  { name: 'Weddings & Receptions', id: 'weddings' },
  { name: 'Engagements', id: 'engagements' },
  { name: 'Birthday Parties', id: 'birthdays' },
  { name: 'Baby Showers', id: 'baby-showers' },
  { name: 'Family Functions', id: 'family-functions' },
  { name: 'Corporate Events', id: 'corporate' },
];

export default function Footer() {
  return (
    <footer className="border-t-2 border-gold/70 bg-maroon-deep pb-[var(--bar)] text-cream">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-9 py-12 lg:grid-cols-4 lg:gap-10 lg:py-16">
        {/* Brand */}
        <div className="max-lg:order-first max-lg:col-span-2">
          <Link to="/" className="inline-block">
            <img
              src="/logo-mark.webp"
              width="400"
              height="109"
              loading="lazy"
              alt="SASA Party Hall"
              className="h-11 w-auto max-w-[240px] sm:h-14"
            />
          </Link>
          <p className="mt-3 text-xs font-medium text-gold-light">{site.subTagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-cream/80">
            {site.tagline}: a premium party hall in {site.area}, {site.city}, opened in 2026.
          </p>
          <div className="mt-6 flex gap-3">
            <SocialLinks
              linkClass="grid h-11 w-11 place-items-center rounded-full border border-gold/30 text-gold
                         transition-all hover:bg-gold-gradient hover:text-dark"
            />
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h2 className="font-heading text-lg font-semibold text-gold">Quick Links</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {quickLinks.map((l) => (
              <li key={l.path}>
                <Link to={l.path} className="text-cream/80 transition-colors hover:text-gold">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h2 className="font-heading text-lg font-semibold text-gold">Services</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {serviceLinks.map((s) => (
              <li key={s.id}>
                <Link to={`/services#${s.id}`} className="text-cream/80 transition-colors hover:text-gold">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact: straight after the brand on phones */}
        <div className="max-lg:order-first max-lg:col-span-2">
          <h2 className="font-heading text-lg font-semibold text-gold">Get in Touch</h2>
          <ul className="mt-5 space-y-4 text-sm text-cream/80">
            <li className="flex gap-3">
              <FaMapMarkerAlt className="mt-1 shrink-0 text-gold" /> {site.address}
            </li>
            <li className="flex gap-3">
              <FaPhoneAlt className="mt-1 shrink-0 text-gold" />
              <a href={`tel:${site.phoneRaw}`} className="hover:text-gold">{site.phone}</a>
            </li>
            <li className="flex gap-3">
              <FaWhatsapp className="mt-1 shrink-0 text-gold" />
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold">
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <FaEnvelope className="mt-1 shrink-0 text-gold" />
              <a href={`mailto:${site.email}`} className="hover:text-gold break-all">{site.email}</a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-sm text-cream/75 sm:flex-row">
          <p suppressHydrationWarning>© {new Date().getFullYear()} SASA Party Hall. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 max-sm:gap-x-3 max-sm:text-[0.8rem]">
            <Link to="/privacy-policy" className="hover:text-gold">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gold">Terms &amp; Conditions</Link>
            <Link to="/cancellation-policy" className="hover:text-gold">Cancellation Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
