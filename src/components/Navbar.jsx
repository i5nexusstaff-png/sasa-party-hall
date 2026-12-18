import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaBars, FaTimes, FaMoon, FaSun, FaCalendarAlt } from 'react-icons/fa';
import SocialLinks from './SocialLinks';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useTheme } from '../context/ThemeContext';
import { site } from '../data/siteData';

const links = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Booking', path: '/booking' },
  { name: 'Contact', path: '/contact' },
];

/**
 * Sticky navbar — maroon glass with a thin gold edge, denser once scrolled so the
 * links stay readable over light sections. Slimmer once scrolled.
 * Includes logo, desktop links, theme toggle, Book-Now CTA and mobile menu.
 */
export default function Navbar() {
  const { y } = useScrollPosition();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const scrolled = y > 40;

  const linkClass = ({ isActive }) =>
    `relative font-medium transition-colors duration-300 hover:text-gold
     ${isActive ? 'text-gold' : 'text-cream'}
     after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:bg-gold after:transition-all
     ${isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300
        border-b border-gold/40 ${scrolled ? 'py-2.5 shadow-lg' : 'py-[1.1875rem]'}`}
    >
      {/* The glass is its own layer: on the header itself it would trap the fixed phone menu inside */}
      <div aria-hidden="true" className={`absolute inset-0 -z-10 backdrop-blur-lg backdrop-saturate-150 transition-colors duration-500 ${scrolled ? 'bg-maroon-deep/85' : 'bg-maroon-deep/50'}`} />
      <nav className="container-x flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/logo-mark.webp"
            width="400"
            height="109"
            alt="SASA Party Hall logo"
            className="h-9 w-auto sm:h-10 drop-shadow"
          />
          <span className="hidden sm:block lg:hidden xl:block text-[10px] font-body font-medium tracking-[0.3em] text-gold">
            PARTY&nbsp;HALL
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.path}>
              <NavLink to={l.path} className={linkClass}>{l.name}</NavLink>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Little room on phones and small laptops: there, the others are in the menu and footer */}
          <SocialLinks
            linkClass={(name) =>
              `h-10 w-10 place-items-center rounded-full transition-colors text-cream hover:bg-white/10
               ${name === 'Instagram' ? 'grid' : 'hidden md:grid lg:hidden xl:grid'}`}
          />

          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="grid h-10 w-10 place-items-center rounded-full transition-colors text-cream hover:bg-white/10"
          >
            {theme === 'light' ? <FaMoon /> : <FaSun />}
          </button>

          <Link to="/booking" className="btn-primary hidden whitespace-nowrap sm:inline-flex px-5 py-2.5 text-sm">
            <FaCalendarAlt size={13} /> Book Now
          </Link>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="grid h-10 w-10 place-items-center rounded-full lg:hidden text-cream"
          >
            <FaBars size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 z-50 h-[100dvh] w-[min(19rem,82vw)] overflow-y-auto border-l border-gold/40 bg-maroon-deep/80 backdrop-blur-xl backdrop-saturate-150 p-7 text-cream shadow-2xl lg:hidden"
            >
              <div className="mb-6 flex items-center justify-between">
                <img src="/logo-mark.webp" width="400" height="109" alt="SASA Party Hall" className="h-9 w-auto" />
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="-mr-2 grid h-11 w-11 place-items-center text-gold">
                  <FaTimes size={22} />
                </button>
              </div>
              <ul className="divide-y divide-gold/25">
                {links.map((l) => (
                  <li key={l.path}>
                    <NavLink
                      to={l.path}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `block py-3.5 font-heading text-xl ${isActive ? 'text-gold-light' : 'text-cream'}`}
                    >
                      {l.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <Link to="/booking" onClick={() => setOpen(false)} className="btn-primary mt-7 w-full">
                Book Now
              </Link>
              <div className="mt-8 flex gap-3">
                <SocialLinks
                  linkClass="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold
                             hover:bg-gold hover:text-dark"
                />
              </div>
              <p className="mt-6 text-sm text-cream/80">{site.phone}</p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
