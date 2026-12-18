import { motion } from 'framer-motion';
import { drawLine, fadeUp, stagger } from '../utils/motion';
import RevealText from './RevealText';

/**
 * Centered section heading: the label, the words, the gold rule and the subtitle
 * arrive one after another.
 */
export default function SectionTitle({ eyebrow, title, subtitle, center = true }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`${center ? 'text-center mx-auto' : ''} max-w-3xl mb-8 sm:mb-12`}
    >
      {eyebrow && <motion.span variants={fadeUp} className="eyebrow block">{eyebrow}</motion.span>}
      <h2 className="mt-3 text-[1.65rem]/[2.1rem] sm:text-4xl lg:text-5xl font-bold text-dark dark:text-cream">
        <RevealText text={title} />
      </h2>
      <motion.span variants={drawLine} aria-hidden="true" className={`mt-5 block h-px w-16 bg-gold sm:mt-6 ${center ? 'mx-auto' : 'origin-left'}`} />
      {subtitle && (
        <motion.p variants={fadeUp} className="mt-3 text-[0.95rem] sm:mt-4 sm:text-lg text-dark/75 dark:text-cream/75">{subtitle}</motion.p>
      )}
    </motion.div>
  );
}
