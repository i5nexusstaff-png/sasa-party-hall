import { motion } from 'framer-motion';
import { fadeUp } from '../utils/motion';
import RevealText from './RevealText';

/**
 * Centered section heading with an eyebrow label and a thin gold rule.
 */
export default function SectionTitle({ eyebrow, title, subtitle, center = true }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`${center ? 'text-center mx-auto' : ''} max-w-3xl mb-8 sm:mb-12`}
    >
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="mt-3 text-[1.65rem]/[2.1rem] sm:text-4xl lg:text-5xl font-bold text-dark dark:text-cream">
        <RevealText text={title} />
      </h2>
      <span aria-hidden="true" className={`mt-5 block h-px w-16 bg-gold sm:mt-6 ${center ? 'mx-auto' : ''}`} />
      {subtitle && (
        <p className="mt-3 text-[0.95rem] sm:mt-4 sm:text-lg text-dark/75 dark:text-cream/75">{subtitle}</p>
      )}
    </motion.div>
  );
}
