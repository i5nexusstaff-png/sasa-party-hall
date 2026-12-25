import { motion, useScroll } from 'framer-motion';

/** Thin gold progress line, fixed to the top of the viewport. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gold" />
  );
}
