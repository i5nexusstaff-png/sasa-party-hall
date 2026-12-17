import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { stagger } from '../utils/motion';

/**
 * Cards that lie side by side on phones, to swipe through like an album, with a
 * gold line showing how far along you are. From 640px up, `className` lays them out.
 */
export default function SwipeRow({ className = '', children }) {
  const row = useRef(null);
  const mark = useRef(null);

  const measure = () => {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    const share = clientWidth / scrollWidth;
    mark.current.parentElement.style.visibility = share > 0.99 ? 'hidden' : '';
    mark.current.style.width = `${share * 100}%`;
    mark.current.style.transform = `translateX(${(scrollLeft / clientWidth) * 100}%)`;
  };
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });

  return (
    <>
      <motion.ul
        ref={row}
        onScroll={measure}
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        className={`swipe-row no-scrollbar ${className}`}
      >
        {children}
      </motion.ul>
      <div aria-hidden="true" className="mx-auto mt-5 h-0.5 w-28 overflow-hidden rounded-full bg-gold/30 sm:hidden">
        <span ref={mark} className="block h-full rounded-full bg-maroon dark:bg-gold" />
      </div>
    </>
  );
}
