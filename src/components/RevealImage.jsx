import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { curtainReveal, settle } from '../utils/motion';

/**
 * Image unveiled like a parting curtain, then drifting slightly against the
 * scroll for depth. `className` sizes the frame. Pass `still` for images that
 * must not be cropped, such as signs with lettering.
 */
export default function RevealImage({ src, alt, className = '', still = false, srcSet, sizes }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      className={`relative ${className}`}
    >
      <motion.div variants={curtainReveal} className="h-full w-full overflow-hidden rounded-3xl shadow-soft">
        <motion.div variants={settle} className="h-full w-full">
          <motion.img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            loading="lazy"
            style={still ? undefined : { y, scale: 1.14 }}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
