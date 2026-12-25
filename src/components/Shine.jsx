import { useRef } from 'react';
import { useInView } from 'framer-motion';

/** Gold words with a light passing over them, while they are on the screen. */
export default function Shine({ children }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  return <span ref={ref} className={`text-shine ${seen ? 'on' : ''}`}>{children}</span>;
}
