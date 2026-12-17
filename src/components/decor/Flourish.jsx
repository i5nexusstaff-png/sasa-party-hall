import { motion } from 'framer-motion';

const draw = (delay, duration = 0.8) => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay, duration, ease: 'easeOut' }, opacity: { delay, duration: 0.05 } },
  },
});

/** Lotus divider under section titles; draws itself outwards from the centre. */
export function LotusDivider({ className = '' }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 240 36"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={`h-9 w-60 ${className}`}
    >
      <g className="stroke-maroon dark:stroke-gold">
        <motion.path d="M120 30C110 22 110 12 120 3C130 12 130 22 120 30Z" variants={draw(0.1)} />
        <motion.path d="M120 30C106 29 99 21 99 10C106 12 111 16 113 20" variants={draw(0.3)} />
        <motion.path d="M120 30C134 29 141 21 141 10C134 12 129 16 127 20" variants={draw(0.3)} />
        <motion.path d="M120 30C104 34 92 29 86 20C92 19 98 20 102 22" variants={draw(0.5)} />
        <motion.path d="M120 30C136 34 148 29 154 20C148 19 142 20 138 22" variants={draw(0.5)} />
      </g>
      <g className="stroke-gold">
        <motion.path d="M80 27C60 27 56 20 46 20C38 20 38 30 46 30C54 30 50 25 4 25" variants={draw(0.6, 1)} />
        <motion.path d="M160 27C180 27 184 20 194 20C202 20 202 30 194 30C186 30 190 25 236 25" variants={draw(0.6, 1)} />
      </g>
    </motion.svg>
  );
}

/** The pink-and-blue ribbon from the SASA logo, used as a headline underline. */
export function LogoRibbon({ className = '', delay = 0 }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 400 34"
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className={`pointer-events-none ${className}`}
    >
      <motion.path d="M4 25C70 2 140 4 210 17S340 32 396 9" stroke="#F07BE6" strokeWidth="6" variants={draw(delay, 1.1)} />
      <motion.path d="M22 24C84 8 146 11 212 22S330 32 378 18" stroke="#8FB4FF" strokeWidth="3.5" variants={draw(delay + 0.15, 1.1)} />
    </motion.svg>
  );
}
