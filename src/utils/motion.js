// Shared Framer Motion variants. One long, soft easing everywhere is what makes
// the site feel unhurried.
export const luxe = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: luxe } },
};

export const fadeLeft = {
  hidden: { opacity: 0, x: -48 },
  show: { opacity: 1, x: 0, transition: { duration: 1.1, ease: luxe } },
};

export const fadeRight = {
  hidden: { opacity: 0, x: 48 },
  show: { opacity: 1, x: 0, transition: { duration: 1.1, ease: luxe } },
};

export const zoomIn = {
  hidden: { opacity: 0, y: 36, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1, ease: luxe } },
};

// Stagger container: children animate in sequence.
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

// Images are uncovered from the bottom edge upwards while they settle into place.
export const curtainReveal = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: luxe } },
};
export const settle = {
  hidden: { scale: 1.2 },
  show: { scale: 1, transition: { duration: 1.7, ease: luxe } },
};

// A thin line that draws itself.
export const drawLine = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 1.1, ease: luxe } },
};
