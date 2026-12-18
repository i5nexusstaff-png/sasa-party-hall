import { motion } from 'framer-motion';
import { luxe } from '../utils/motion';

const line = {
  hidden: { opacity: 0, y: 12 },
  show: (delay) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: luxe, delay } }),
};

/** Heading text that fades in as one line. Parent drives hidden/show. */
export default function RevealText({ text, delay = 0 }) {
  // The trailing space keeps words apart for screen readers when headings are split in two
  return <><motion.span variants={line} custom={delay} className="inline-block">{text}</motion.span>{' '}</>;
}
