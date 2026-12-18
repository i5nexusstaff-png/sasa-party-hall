import { motion } from 'framer-motion';
import { zoomIn } from '../utils/motion';

/** Service card: the icon badge fills with maroon on hover. */
export default function ServiceCard({ icon: Icon, title, desc }) {
  return (
    <motion.div variants={zoomIn} className="group">
      <div className="h-full max-sm:flex max-sm:items-center max-sm:gap-4 p-4 transition-colors duration-300 sm:rounded-lg sm:border sm:border-dark/10 sm:bg-white sm:p-7 sm:hover:border-gold/70 sm:dark:border-white/10 sm:dark:bg-dark-soft lg:p-8">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-maroon/10 text-xl sm:mb-5 sm:h-14 sm:w-14 sm:text-2xl text-maroon
                     transition-colors duration-500 group-hover:bg-maroon group-hover:text-gold-light
                     dark:bg-gold/10 dark:text-gold dark:group-hover:bg-maroon dark:group-hover:text-gold-light"
        >
          <Icon />
        </div>
        <div className="min-w-0">
          <h3 className="text-xl font-semibold text-dark dark:text-cream sm:text-2xl">{title}</h3>
          <p className="mt-0.5 text-sm leading-relaxed text-dark/75 dark:text-cream/75 sm:mt-2">{desc}</p>
        </div>
      </div>
    </motion.div>
  );
}
