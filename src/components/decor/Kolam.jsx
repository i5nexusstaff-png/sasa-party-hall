import { motion } from 'framer-motion';

const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i));

/**
 * Kolam drawn line by line when it scrolls into view, then turning very slowly.
 * Colour comes from `currentColor`.
 */
export default function Kolam({ className = '' }) {
  const draw = (delay, duration = 1.4) => ({
    variants: {
      hidden: { pathLength: 0, opacity: 0 },
      show: {
        pathLength: 1,
        opacity: 1,
        transition: { pathLength: { delay, duration, ease: 'easeInOut' }, opacity: { delay, duration: 0.1 } },
      },
    },
  });

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="-200 -200 400 400"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className={`pointer-events-none ${className}`}
    >
      <g className="kolam-turn">
        {ring(8, (a) => (
          <g key={a} transform={`rotate(${a})`}>
            {/* inner lotus, interlaced loops, outer lotus */}
            <motion.path d="M0 -14C16 -34 14 -54 0 -70C-14 -54 -16 -34 0 -14Z" {...draw(0.1)} />
            <motion.path d="M0 -58C46 -70 46 -118 0 -130C-46 -118 -46 -70 0 -58Z" {...draw(0.5)} />
            <motion.path d="M-40 -97C-30 -140 -14 -160 0 -184C14 -160 30 -140 40 -97" {...draw(1)} />
            <motion.path d="M0 -134C7 -146 7 -156 0 -168C-7 -156 -7 -146 0 -134Z" {...draw(1.4, 0.8)} />
          </g>
        ))}
        <motion.circle r="14" {...draw(0)} />
        <motion.circle r="97" strokeDasharray="1 9" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1.6, duration: 0.8 } } }} />
        {ring(16, (a, i) => (
          <motion.circle
            key={a}
            r="2.6"
            fill="currentColor"
            stroke="none"
            cx={Math.sin((a * Math.PI) / 180) * (i % 2 ? 172 : 194)}
            cy={-Math.cos((a * Math.PI) / 180) * (i % 2 ? 172 : 194)}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1.8 + i * 0.05 } } }}
          />
        ))}
      </g>
    </motion.svg>
  );
}
