import { motion } from 'framer-motion';
import { fadeUp } from '../utils/motion';

/**
 * Feature card with an icon, title and description.
 */
export default function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <motion.div
      variants={fadeUp}
      className="group lift-stage"
    >
      <div className="card-lift h-full max-sm:flex max-sm:items-center max-sm:gap-5 p-4 sm:glass-light sm:rounded-2xl sm:p-7 sm:text-left lg:p-9">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/60 text-xl text-maroon transition-colors duration-500
                        group-hover:border-maroon group-hover:bg-maroon group-hover:text-gold-light dark:text-gold sm:mb-6 sm:h-14 sm:w-14">
          <Icon />
        </div>
        <div className="min-w-0">
          <h3 className="text-xl font-semibold text-dark dark:text-cream sm:text-2xl">{title}</h3>
          <p className="mt-0.5 text-sm text-dark/75 dark:text-cream/75 leading-relaxed sm:mt-2">{desc}</p>
        </div>
      </div>
    </motion.div>
  );
}
