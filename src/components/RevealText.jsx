import { motion } from 'framer-motion';
import { luxe } from '../utils/motion';

const word = {
  // Invisible as well as moved down: tall letters would otherwise peek over the edge
  hidden: { y: '130%', opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 1.1, ease: luxe, opacity: { duration: 0.15 } } },
};

/** Words rise one after another from behind a hidden edge. Parent drives hidden/show. */
export default function RevealText({ text, delay = 0 }) {
  return (
    <motion.span variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
            <motion.span variants={word} className="inline-block">{w}</motion.span>
          </span>{' '}
        </span>
      ))}
    </motion.span>
  );
}
