import { Link, useLocation } from 'react-router-dom';
import { FaCalendarAlt, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';
import { site } from '../data/siteData';

const whatsapp = `https://wa.me/${site.whatsapp}?text=Hi%20SASA%20Party%20Hall,%20I'd%20like%20to%20enquire%20about%20a%20booking.`;
const phone = `tel:${site.phoneRaw}`;

const round = 'grid h-12 w-12 place-items-center rounded-full';
const cell =
  'tap flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-cream active:text-gold-light ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-light';

/**
 * Ways to reach the hall, always at hand: round buttons in the corner on
 * computers; on phones and tablets a bar along the bottom, which covers no text.
 * Its height is --bar in index.css.
 */
export default function FloatingButtons() {
  const booking = useLocation().pathname === '/booking';
  return (
    <>
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col gap-3 lg:flex">
        <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className={`${round} animate-float bg-green-500 text-white shadow-lg`}>
          <FaWhatsapp size={22} />
        </a>
        <a href={phone} aria-label="Call us" className={`${round} bg-gold-gradient text-dark shadow-gold`}>
          <FaPhoneAlt size={18} className="icon-ring" />
        </a>
      </div>

      <nav
        aria-label="Contact and booking"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[var(--bar)] items-stretch border-t border-gold/70 bg-maroon-deep
                   pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-8px_rgba(38,8,13,0.5)] lg:hidden"
      >
        <a href={phone} className={cell}><FaPhoneAlt size={17} className="icon-ring text-gold" /> Call</a>
        <a href={whatsapp} target="_blank" rel="noreferrer" className={cell}><FaWhatsapp size={20} className="icon-pop text-gold" /> WhatsApp</a>
        {!booking && (
          <Link to="/booking" className="btn-primary m-2 flex-[1.5] !px-3 !py-0 !shadow-none"><FaCalendarAlt size={14} /> Book Now</Link>
        )}
      </nav>
    </>
  );
}
