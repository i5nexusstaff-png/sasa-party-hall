import { motion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { curtainReveal, settle } from '../../utils/motion';

// Photos per row and how wide each starts, repeated down the page.
const PATTERNS = {
  phone: [[1], [1.25, 1], [1, 1.25]],
  tablet: [[1.6, 1], [1, 1, 1], [1, 1.6]],
  laptop: [[1.7, 1, 1], [1, 1, 1, 1], [1, 1, 1.7], [1, 1.7, 1]],
  wide: [[1.7, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1.7, 1]],
};

function toRows(photos, size) {
  const pattern = PATTERNS[size];
  const rows = [];
  let i = 0;
  while (i < photos.length) {
    let widths = pattern[rows.length % pattern.length];
    // An upright photo cannot fill a row of its own
    if (widths.length === 1 && photos[i].portrait && photos[i + 1]) widths = [1, 1];
    rows.push(
      photos.slice(i, i + widths.length).map((p, k) => ({ p, grow: p.portrait ? 0.7 : widths[k] }))
    );
    i += widths.length;
  }
  // Don't leave a single photo stretched across a wide screen
  if (size !== 'phone' && rows.length > 1 && rows.at(-1).length === 1) {
    const [last] = rows.pop();
    rows.at(-1).push({ ...last, grow: 1 });
  }
  return rows;
}

/** Edge-to-edge rows of photos. Hovering one opens it up and dims its neighbours. */
export default function LivingRows({ photos, onOpen }) {
  const tablet = useMediaQuery('(min-width: 640px)');
  const laptop = useMediaQuery('(min-width: 1024px)');
  const wide = useMediaQuery('(min-width: 1800px)');
  const size = (wide && 'wide') || (laptop && 'laptop') || (tablet && 'tablet') || 'phone';

  return (
    <div className="space-y-2 px-2 sm:space-y-3 sm:px-3">
      {toRows(photos, size).map((row) => (
        <motion.div
          // All its photos: one that joins a row already revealed would stay hidden
          key={`${size}-${row.map(({ p }) => p.id).join('-')}`}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14 } } }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          className="living-row"
        >
          {row.map(({ p, grow }) => (
            <motion.button
              key={p.id}
              type="button"
              variants={curtainReveal}
              onClick={() => onOpen(p)}
              aria-label={`Open photo: ${p.alt}`}
              style={{ '--grow': grow }}
              className="group relative overflow-hidden rounded-xl focus:outline-none focus-visible:ring-4
                         focus-visible:ring-gold"
            >
              <motion.img
                variants={settle}
                src={p.thumb}
                srcSet={`${p.thumb} 900w, ${p.src} 1600w`}
                sizes="(min-width: 1024px) 36vw, (min-width: 640px) 50vw, 100vw"
                alt={p.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full whitespace-nowrap
                           bg-gradient-to-t from-dark/95 to-transparent px-5 pb-4 pt-14 text-left
                           transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
                           group-hover:translate-y-0 group-focus-visible:translate-y-0"
              >
                <span className="block text-xs text-gold-light">{p.category}</span>
                <span className="block truncate font-heading text-lg text-white">{p.alt}</span>
              </span>
              <span
                className="pointer-events-none absolute inset-2 scale-105 rounded-lg border border-gold-light opacity-0
                           transition-all duration-700 group-hover:scale-100 group-hover:opacity-80"
              />
            </motion.button>
          ))}
        </motion.div>
      ))}
    </div>
  );
}
