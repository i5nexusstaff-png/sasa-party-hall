import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import SpacesShowcase from './SpacesShowcase';
import { walk } from '../data/gallery';
import { useMediaQuery } from '../hooks/useMediaQuery';

const COUNT = walk.length;
const PART = 1 / COUNT; // share of the scroll each room gets
const OPENED = 0.6; // share of that in which its doorway opens; then the room stands still

const door = (top, side, edge = 0) =>
  `inset(${Math.max(0, top - edge)}% ${Math.max(0, side - edge)}% 0% ${Math.max(0, side - edge)}% round 50vw 50vw 0vw 0vw)`;
const OPEN = 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)';

/** One room behind its arched doorway, which widens until the visitor stands inside. */
function Room({ room, i, progress, phone, near }) {
  const from = i * PART;
  const inside = from + PART * OPENED;
  // The first doorway can be seen from the start; the others open from a line of light
  const top = i ? 20 : 36;
  const side = i ? 50 : phone ? 20 : 37;
  const rim = useTransform(progress, [from, inside], [door(top, side, i ? 0 : 0.5), OPEN]);
  const clip = useTransform(progress, [from, inside - PART * 0.04], [door(top, side), OPEN]);
  const clipLate = useTransform(progress, [from + PART * 0.015, inside], [door(top, side), OPEN]);
  const scale = useTransform(progress, [from, inside, inside + PART], [1.4, 1.04, 1.3]);
  return (
    <>
      <motion.div aria-hidden="true" style={{ clipPath: i ? clip : rim }} className="absolute inset-0 bg-gradient-to-b from-gold-light to-gold" />
      <motion.div style={{ clipPath: i ? clipLate : clip }} className="absolute inset-0 overflow-hidden bg-dark">
        <motion.img src={room.image.src} alt={`${room.title} at SASA Party Hall`} loading={near ? 'eager' : 'lazy'} decoding="async" style={{ scale }} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark/75 via-dark/5 to-dark/30" />
      </motion.div>
    </>
  );
}

function Label({ room, i, progress }) {
  const from = i * PART;
  const last = i === COUNT - 1;
  const steps = [from + PART * 0.38, from + PART * OPENED, ...(last ? [] : [from + PART * 0.98, from + PART * 1.14])];
  const opacity = useTransform(progress, steps, last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, steps, last ? [50, 0] : [50, 0, 0, -40]);
  return (
    <motion.div
      style={{ opacity, y }}
      className={`absolute bottom-[calc(var(--bar)+1.5rem)] left-[clamp(1.25rem,5vw,9rem)] max-w-[min(34rem,calc(100vw-5rem))] lg:bottom-14 ${last ? '' : 'pointer-events-none'}`}
    >
      <div className="glass-dark rounded-3xl px-6 py-6 sm:px-9 sm:py-8">
        <p aria-hidden="true" className="text-sm font-medium tracking-[0.25em] text-gold-light">0{i + 1} / 0{COUNT}</p>
        <h3 className="mt-2 text-4xl font-bold leading-none text-white sm:text-6xl lg:text-7xl">{room.title}</h3>
        <p className="mt-3 text-cream/90 sm:text-lg">{room.text}</p>
        {last && <Link to="/gallery" className="btn-primary mt-5">See the Full Gallery <FaArrowRight size={13} /></Link>}
      </div>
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
  // A photo behind a closed doorway counts as out of sight, so "lazy" alone would load it too late
  const near = useInView(section, { once: true, margin: '150% 0px' });
  const phone = !useMediaQuery('(min-width: 768px)');
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.0004 });
  const titleY = useTransform(progress, [0, PART * 0.5], ['0%', '-60%']);
  const titleFade = useTransform(progress, [0, PART * 0.3], [1, 0]);

  return (
    <section ref={section} aria-label="Walk through SASA Party Hall" className="relative bg-maroon-deep" style={{ height: `${COUNT * 90 + 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_at_50%_70%,#8d121f_0%,#4a0710_55%,#26080d_100%)]">
        <motion.div style={{ y: titleY, opacity: titleFade }} className="absolute inset-x-0 top-[14%] px-5 text-center">
          <h2 className="text-5xl font-bold leading-none text-white sm:text-7xl lg:text-[clamp(5rem,8vw,10rem)]">Step Inside <span className="text-gradient">SASA</span></h2>
          <p className="mt-3 text-sm uppercase tracking-[0.25em] text-cream/80 sm:mt-5">Keep scrolling to walk in</p>
        </motion.div>
        {walk.map((room, i) => <Room key={room.title} room={room} i={i} progress={progress} phone={phone} near={near} />)}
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
