import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay } from 'react-icons/fa';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { luxe } from '../../utils/motion';

const control =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/60 text-gold transition-colors duration-500 ' +
  'hover:bg-gold hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light';

/**
 * Photos arranged around a curved stage in 3D, reflected in the floor.
 * Turns by itself; swipe, use the arrows, or click a side photo to bring it
 * forward. Clicking the centre photo opens it.
 */
export default function StageCarousel({ photos, onOpen, paused }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const n = photos.length;
  const go = (step) => setActive((a) => (a + step + n) % n);

  useEffect(() => {
    if (!playing || hovering || paused || reduced) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), 4200);
    return () => clearTimeout(t);
  }, [active, playing, hovering, paused, reduced, n]);

  // Shortest way round the circle: -2, -1, 0, 1, 2
  const offsetOf = (i) => {
    const d = (i - active + n) % n;
    return d > n / 2 ? d - n : d;
  };

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Highlights of SASA Party Hall">
      <motion.div
        className="relative mx-auto h-[min(50svh,52vw)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: '90rem' }}
        onPanEnd={(_, info) => Math.abs(info.offset.x) > 45 && go(info.offset.x < 0 ? 1 : -1)}
        onHoverStart={() => setHovering(true)}
        onHoverEnd={() => setHovering(false)}
      >
        {photos.map((p, i) => {
          const d = offsetOf(i);
          const far = Math.abs(d);
          return (
            <motion.button
              key={p.id}
              type="button"
              tabIndex={d === 0 ? 0 : -1}
              aria-hidden={d !== 0}
              aria-label={`Open photo: ${p.alt}`}
              onTap={() => {
                if (d === 0) onOpen(p);
                else setActive(i);
              }}
              initial={false}
              animate={{
                x: `${-50 + d * 62}%`,
                z: far * -260,
                rotateY: Math.max(-2, Math.min(2, d)) * -34,
                opacity: far > 2 ? 0 : 1,
              }}
              transition={{ duration: 1.3, ease: luxe }}
              style={{ zIndex: 10 - far, pointerEvents: far > 2 ? 'none' : 'auto' }}
              className="floor-reflection absolute left-1/2 top-0 aspect-[16/10] h-full rounded-2xl focus:outline-none
                         focus-visible:ring-4 focus-visible:ring-gold-light"
            >
              <img
                src={p.thumb}
                srcSet={`${p.thumb} 900w, ${p.src} 1600w`}
                sizes="(min-width: 1024px) 80svh, 84vw"
                loading={far > 1 ? 'lazy' : undefined}
                alt={p.alt}
                draggable="false"
                className="h-full w-full rounded-2xl border-2 border-gold/80 object-cover"
              />
              <motion.span
                initial={false}
                animate={{ opacity: Math.min(far, 2) * 0.34 }}
                transition={{ duration: 1.3, ease: luxe }}
                className="absolute inset-0 rounded-2xl bg-dark"
              />
            </motion.button>
          );
        })}
      </motion.div>

      <div className="relative z-20 mt-8 flex items-center justify-center gap-4 px-4">
        <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={control}>
          <FaChevronLeft size={14} />
        </button>
        <div className="grid h-12 w-[min(56vw,24rem)] place-items-center overflow-hidden text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={active}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -26, opacity: 0 }}
              transition={{ duration: 0.4, ease: luxe }}
              className="font-heading text-base leading-tight text-cream sm:text-lg"
            >
              {photos[active].alt}
            </motion.p>
          </AnimatePresence>
        </div>
        <button type="button" aria-label="Next photo" onClick={() => go(1)} className={control}>
          <FaChevronRight size={14} />
        </button>
        {!reduced && (
          <button
            type="button"
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setPlaying((v) => !v)}
            className={`${control} max-sm:hidden`}
          >
            {playing ? <FaPause size={12} /> : <FaPlay size={12} className="ml-0.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
