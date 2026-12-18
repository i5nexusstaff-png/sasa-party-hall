import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import SpacesShowcase from './SpacesShowcase';
import { walk } from '../data/gallery';
import { useMediaQuery } from '../hooks/useMediaQuery';

const COUNT = walk.length;
const PART = 1 / COUNT; // share of the scroll each room gets
// Within its share, a room goes: doorway opens, title arrives, stands still, title leaves.
// Only then does the next doorway open, so two rooms never show their titles together.
const OPENED = 0.56;
const TITLE_IN = [0.52, 0.66];
const TITLE_OUT = [0.86, 0.98];

const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (t) => t * t * (3 - 2 * t);

/**
 * The doorway as a clip-path, `k` from 0 (closed) to 1 (walked through). It stays an arch all
 * the way and ends outside the screen: 12vw past each side, and 27vw above the top, where the
 * curve clears the corners. The browser keeps the 62vw corners down to half the width.
 * `frame` makes it smaller by the thickness of the gold frame.
 */
const door = (k, top, side, frame = '0px') => {
  const x = `calc(${side * (1 - k) - 12 * k}vw + ${frame})`;
  return `inset(calc(${top} * ${1 - k} - ${27 * k}vw + ${frame}) ${x} 0px ${x} round 62vw 62vw 0px 0px)`;
};

/** One room behind its arched doorway, which widens until the visitor has walked through. */
function Room({ room, i, progress, side, top, near }) {
  const img = useRef(null);
  const from = i * PART;
  const opening = useTransform(progress, (p) => smooth(clamp((p - from) / (PART * OPENED))));
  const frame = useTransform(opening, (k) => door(k, top, side));
  // The frame starts as a line of light and soon has its full thickness
  const clip = useTransform(opening, (k) => door(k, top, side, `${(i ? clamp(k * 12) : 0.4 + 0.6 * clamp(k * 12)).toFixed(3)} * (0.5vw + 4px)`));
  const scale = useTransform(progress, [from, from + PART * OPENED, from + PART * (1 + OPENED)], [1.4, 1.04, 1.3]);
  // Not drawn before its doorway opens, nor once the next room has taken over
  const visibility = useTransform(progress, (p) => ((i && p <= from) || p > from + PART * (1 + OPENED) + 0.005 ? 'hidden' : 'visible'));

  // Unpacked ahead of time: otherwise the doorway could open onto an empty room for a moment
  useEffect(() => {
    if (near) img.current?.decode?.().catch(() => {});
  }, [near]);

  return (
    <motion.div style={{ visibility }} className="absolute inset-0">
      <motion.div aria-hidden="true" style={{ clipPath: frame }} className="absolute inset-0 bg-gradient-to-b from-gold-light to-gold" />
      <motion.div style={{ clipPath: clip }} className="absolute inset-0 overflow-hidden bg-dark">
        <motion.img ref={img} src={room.image.src} alt={`${room.title} at SASA Party Hall`} loading={near ? 'eager' : 'lazy'} decoding="sync" style={{ scale }} className="h-full w-full object-cover will-change-transform" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark/75 via-dark/5 to-dark/30" />
      </motion.div>
    </motion.div>
  );
}

function Label({ room, i, progress }) {
  const last = i === COUNT - 1;
  const steps = [...TITLE_IN, ...(last ? [] : TITLE_OUT)].map((t) => (i + t) * PART);
  const opacity = useTransform(progress, steps, last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, steps, last ? [50, 0] : [50, 0, 0, -30]);
  return (
    // The fade is on the glass itself: on a box around it, the frosting would vanish at once
    <motion.div
      style={{ opacity, y }}
      className={`glass-dark absolute bottom-[calc(var(--bar)+1.5rem)] left-[clamp(1.25rem,5vw,9rem)] max-w-[min(34rem,calc(100vw-5rem))]
                  rounded-3xl px-6 py-6 sm:px-9 sm:py-8 lg:bottom-14 ${last ? '' : 'pointer-events-none'}`}
    >
      <p aria-hidden="true" className="text-sm font-medium tracking-[0.25em] text-gold-light">0{i + 1} / 0{COUNT}</p>
      <h3 className="mt-2 text-4xl font-bold leading-none text-white sm:text-6xl lg:text-7xl">{room.title}</h3>
      <p className="mt-3 text-cream/90 sm:text-lg">{room.text}</p>
      {last && <Link to="/gallery" className="btn-primary mt-5">See the Full Gallery <FaArrowRight size={13} /></Link>}
    </motion.div>
  );
}

function Mark({ i, progress }) {
  const scaleY = useTransform(progress, [i * PART, (i + 1) * PART], [0, 1]);
  return (
    <span className="block h-10 w-0.5 overflow-hidden rounded-full bg-white/30">
      <motion.span style={{ scaleY }} className="block h-full origin-top bg-gold-light" />
    </span>
  );
}

function Walk() {
  const section = useRef(null);
  const title = useRef(null);
  // A photo behind a closed doorway counts as out of sight, so "lazy" alone would load it too late
  const near = useInView(section, { once: true, margin: '150% 0px' });
  const phone = !useMediaQuery('(min-width: 768px)');
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.0004 });
  const titleY = useTransform(progress, [0, PART * 0.3], ['0%', '-40%']);
  const titleFade = useTransform(progress, [PART * 0.02, PART * 0.18], [1, 0]);

  // The first doorway stands just below the words, whatever the size of the screen
  const [below, setBelow] = useState('42svh');
  useEffect(() => {
    const el = title.current;
    const measure = () => setBelow(`${el.offsetTop + el.offsetHeight + 28}px`);
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      sized.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section ref={section} aria-label="Walk through SASA Party Hall" className="relative bg-maroon-deep" style={{ height: `${COUNT * 100 + 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_at_50%_70%,#8d121f_0%,#4a0710_55%,#26080d_100%)]">
        <motion.div ref={title} style={{ y: titleY, opacity: titleFade }} className="absolute inset-x-0 top-[max(5.5rem,13svh)] px-5 text-center">
          <h2 className="text-5xl font-bold leading-none text-white sm:text-7xl lg:text-[clamp(4rem,min(8vw,15svh),10rem)]">Step Inside <span className="text-gradient">SASA</span></h2>
          <p className="mt-3 text-sm uppercase tracking-[0.25em] text-cream/80 sm:mt-5">Keep scrolling to walk in</p>
        </motion.div>
        {walk.map((room, i) => (
          <Room key={room.title} room={room} i={i} progress={progress} near={near} side={i ? 50 : phone ? 20 : 36} top={i ? '22svh' : below} />
        ))}
        {walk.map((room, i) => <Label key={room.title} room={room} i={i} progress={progress} />)}
        <div aria-hidden="true" className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col gap-2 lg:right-10">
          {walk.map((room, i) => <Mark key={room.title} i={i} progress={progress} />)}
        </div>
      </div>
    </section>
  );
}

/** The hall, room by room: scrolling walks the visitor through one arched doorway after another. */
export default function HallWalk() {
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  return calm ? <SpacesShowcase /> : <Walk />;
}
