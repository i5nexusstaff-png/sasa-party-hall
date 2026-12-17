import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { FramedAdMedia } from './AdMedia';
import { curtainReveal, fadeUp, luxe, stagger } from '../utils/motion';

export function AdButton({ ad, onClick }) {
  if (!ad.button_text || !ad.button_link) return null;
  // Site pages use the router; web and phone links are normal links
  return ad.button_link.startsWith('/') ? (
    <Link to={ad.button_link} onClick={onClick} className="btn-primary mt-6">{ad.button_text}</Link>
  ) : (
    <a
      href={ad.button_link}
      target={ad.button_link.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
      onClick={onClick}
      className="btn-primary mt-6"
    >
      {ad.button_text}
    </a>
  );
}

/** Ads placed on the Home page, managed in the admin website. */
export function HomeAds({ ads }) {
  if (!ads.length) return null;
  return (
    <section aria-label="Offers and announcements" className="bg-cream py-12 dark:bg-dark lg:py-16">
      <div className="container-x space-y-8">
        {ads.map((ad) => (
          <motion.article
            key={ad.id}
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className={`grid overflow-hidden rounded-3xl border-2 border-gold bg-maroon-gradient shadow-soft ${ad.media_url ? 'lg:grid-cols-2' : ''}`}
          >
            {ad.media_url && (
              <motion.div variants={curtainReveal}>
                <FramedAdMedia ad={ad} className="h-[22rem] w-full sm:h-[30rem]" />
              </motion.div>
            )}
            <motion.div variants={fadeUp} className={`self-center p-7 sm:p-10 ${ad.media_url ? '' : 'text-center'}`}>
              <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">{ad.title}</h2>
              {ad.body && <p className="mt-4 whitespace-pre-line leading-relaxed text-cream/90">{ad.body}</p>}
              <AdButton ad={ad} />
            </motion.div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

/** Newest pop-up ad, shown once per visit after the curtain has opened. */
export function PopupAd({ ad }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const id = ad?.id;

  useEffect(() => {
    if (!id || sessionStorage.getItem('sasa-popup') === id) return undefined;
    const t = setTimeout(() => {
      sessionStorage.setItem('sasa-popup', id);
      setOpen(true);
    }, 5000);
    return () => clearTimeout(t);
  }, [id]);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    box.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key !== 'Tab') return;
      const items = [...box.current.querySelectorAll('a, button')];
      const at = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && ad && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-dark/80 p-4"
        >
          <motion.div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-label={ad.title}
            tabIndex={-1}
            initial={{ y: 60, scale: 0.94 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 40, scale: 0.96 }}
            transition={{ duration: 0.7, ease: luxe }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border-2 border-gold bg-maroon-gradient text-center shadow-2xl outline-none"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-dark/75 text-gold hover:bg-gold hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <FaTimes />
            </button>
            {ad.media_url && <FramedAdMedia ad={ad} rank={2} className="h-[46svh] w-full" />}
            <div className="p-8">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">{ad.title}</h2>
              {ad.body && <p className="mt-3 whitespace-pre-line text-cream/90">{ad.body}</p>}
              <AdButton ad={ad} onClick={() => setOpen(false)} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
