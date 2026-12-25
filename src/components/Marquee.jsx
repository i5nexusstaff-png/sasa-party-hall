import { useRef } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

const names = ['Weddings', 'Receptions', 'Birthdays', 'Engagements', 'Baby Showers', 'Anniversaries'];

function Row({ direction, speed }) {
  const box = useRef(null);
  const inView = useInView(box);
  const calm = useReducedMotion();
  const at = useMotionValue(0);
  const x = useTransform(at, (v) => `${v}%`);
  const { scrollY } = useScroll();
  const rush = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skewX = useTransform(rush, [-2500, 2500], [7, -7], { clamp: true });

  useAnimationFrame((_, ms) => {
    if (!inView || calm) return;
    const step = (speed + Math.min(14, Math.abs(rush.get()) / 160)) * (Math.min(ms, 50) / 1000);
    // Two equal halves: after half the width it looks the same again
    at.set(direction > 0 ? -((-at.get() + step) % 50) : ((at.get() + 50 + step) % 50) - 50);
  });

  return (
    <div ref={box} className="overflow-hidden">
      <motion.div style={{ x, skewX }} className="flex w-max will-change-transform">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {names.map((name, i) => (
              <span key={name} className="flex items-center font-heading text-5xl font-semibold leading-[1.25] sm:text-7xl lg:text-8xl">
                <span className={(i + (direction > 0 ? 0 : 1)) % 2 ? 'text-outline' : 'text-maroon dark:text-gold'}>{name}</span>
                <span className="mx-6 text-3xl text-gold sm:mx-10 sm:text-5xl">✦</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** The celebrations in large letters, gliding both ways; scrolling speeds them up. */
export default function Marquee() {
  return (
    <div aria-hidden="true" className="relative select-none space-y-1 overflow-hidden bg-cream py-10 dark:bg-dark sm:py-14">
      <Row direction={1} speed={2} />
      <Row direction={-1} speed={2} />
    </div>
  );
}
