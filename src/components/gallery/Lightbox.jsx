import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';
import { luxe } from '../../utils/motion';

const btn =
  'h-12 w-12 place-items-center rounded-full border border-gold/50 bg-dark/60 text-gold transition-colors ' +
  'duration-300 hover:bg-gold hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light';

/**
 * Full-screen photo viewer. Arrow keys, swipe or the filmstrip to move;
 * Escape or the backdrop to close.
 */
export default function Lightbox({ photos, index, onChange, onClose }) {
  const box = useRef(null);
  const strip = useRef(null);
  const n = photos.length;
  const photo = photos[index];
  const go = (step) => onChange((index + step + n) % n);

  // Latest handlers for the one-time key listener
  const keys = useRef({});
  keys.current = { ArrowLeft: () => go(-1), ArrowRight: () => go(1), Escape: onClose };

  useEffect(() => {
    const before = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Tab') {
        // Keep keyboard focus inside the viewer
        const items = [...box.current.querySelectorAll('button:not([tabindex="-1"])')].filter((b) => b.offsetParent);
        const at = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
      } else if (keys.current[e.key]) {
        e.preventDefault();
        keys.current[e.key]();
      }
    };
    window.addEventListener('keydown', onKey);
    document.documentElement.style.overflowY = 'hidden';
    box.current.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflowY = '';
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  // Keep the current thumbnail centred in the filmstrip
  useEffect(() => {
    const s = strip.current;
    const t = s.children[index];
    s.scrollTo({ left: t.offsetLeft - s.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
  }, [index]);

  return createPortal(
    <motion.div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[90] flex flex-col overflow-hidden bg-dark outline-none"
    >
      {/* The photo's own colours, blurred, light the room */}
      <AnimatePresence initial={false}>
        <motion.img
          key={photo.id}
          src={photo.thumb}
          alt=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 h-full w-full object-cover blur-3xl"
        />
      </AnimatePresence>

      <div className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 text-cream sm:px-8">
        <p className="min-w-0" aria-live="polite">
          <span className="block font-heading text-base leading-snug sm:text-xl">{photo.alt}</span>
          <span className="text-sm text-cream/80">
            {photo.category}, {index + 1} of {n}
          </span>
        </p>
        <button type="button" onClick={onClose} aria-label="Close" className={`${btn} grid shrink-0`}>
          <FaTimes size={18} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1" onClick={onClose}>
        <AnimatePresence initial={false}>
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.7, ease: luxe }}
            className="pointer-events-none absolute inset-y-0 left-3 right-3 flex items-center justify-center sm:left-24 sm:right-24"
          >
            <motion.img
              src={photo.src}
              alt={photo.alt}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && go(info.offset.x < 0 ? 1 : -1)}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto max-h-full max-w-full cursor-grab touch-pan-y rounded-xl object-contain
                         shadow-2xl active:cursor-grabbing"
            />
          </motion.div>
        </AnimatePresence>
        <button
          type="button"
          aria-label="Previous photo"
          onClick={(e) => { e.stopPropagation(); go(-1); }}
          className={`${btn} absolute left-6 top-1/2 hidden -translate-y-1/2 sm:grid`}
        >
          <FaChevronLeft />
        </button>
        <button
          type="button"
          aria-label="Next photo"
          onClick={(e) => { e.stopPropagation(); go(1); }}
          className={`${btn} absolute right-6 top-1/2 hidden -translate-y-1/2 sm:grid`}
        >
          <FaChevronRight />
        </button>
      </div>

      <div ref={strip} className="no-scrollbar relative z-10 flex gap-2 overflow-x-auto px-5 py-4 sm:px-8">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            tabIndex={-1}
            aria-label={p.alt}
            aria-current={i === index}
            onClick={() => onChange(i)}
            className={`h-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-500 sm:h-16
              ${i === index ? 'w-28 border-gold' : 'w-14 border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>,
    document.body
  );
}
