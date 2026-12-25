import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowUp } from 'react-icons/fa';
import { useScrolled } from '../hooks/useScrolled';

/**
 * Floating button that scrolls back to the top — appears after scrolling down.
 */
export default function BackToTop() {
  const visible = useScrolled(500);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 left-6 z-40 hidden h-12 w-12 place-items-center rounded-full lg:grid
                     border border-gold/60 bg-maroon-deep/85 text-gold-light shadow-soft transition-colors hover:bg-gold hover:text-dark"
        >
          <FaArrowUp />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
