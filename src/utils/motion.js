// Shared Framer Motion variants. One long, soft easing everywhere is what makes
// the site feel unhurried.
export const luxe = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: luxe } },
};

export const fadeLeft = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: luxe } },
};

export const fadeRight = {
  hidden: { opacity: 0, x: 16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: luxe } },
};

export const zoomIn = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: luxe } },
};

// Stagger container: children animate in sequence.
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

// Images simply fade in.
export const curtainReveal = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.9, ease: luxe } },
};
export const settle = {
  hidden: { scale: 1.04 },
  show: { scale: 1, transition: { duration: 1.2, ease: luxe } },
};
