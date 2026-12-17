import { motion } from 'framer-motion';
import TiltCard from './TiltCard';
import { fadeUp } from '../utils/motion';

/**
 * Feature card with an icon, title and description.
 */
export default function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <motion.div
      variants={fadeUp}
      className="group"
    >
      <TiltCard className="max-sm:flex max-sm:items-center max-sm:gap-5 p-4 sm:rounded-2xl sm:border sm:border-gold/40 sm:bg-cream sm:dark:bg-white/5 sm:p-7 lg:p-9 sm:text-center sm:hover:shadow-gold">
        <div className="relative m-1.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-xl
                        text-dark sm:mx-auto sm:mb-6 sm:mt-0 sm:h-16 sm:w-16 sm:text-2xl sm:shadow-gold">
          <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-dashed border-gold
                           transition-transform duration-1000 group-hover:rotate-180" />
          <Icon />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-dark dark:text-cream sm:text-xl">{title}</h3>
          <p className="mt-0.5 text-sm text-dark/75 dark:text-cream/75 leading-relaxed sm:mt-2">{desc}</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}
