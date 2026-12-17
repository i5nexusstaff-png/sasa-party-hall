// Shared Framer Motion variants. One long, soft easing everywhere is what makes
// the site feel unhurried.
export const luxe = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 48 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: luxe } },
};

export const fadeLeft = {
  hidden: { opacity: 0, x: -56 },
  show: { opacity: 1, x: 0, transition: { duration: 1.2, ease: luxe } },
};

export const fadeRight = {
  hidden: { opacity: 0, x: 56 },
  show: { opacity: 1, x: 0, transition: { duration: 1.2, ease: luxe } },
};

export const zoomIn = {
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1.1, ease: luxe } },
};

// Stagger container: children animate in sequence.
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

// Stage-curtain reveal for images: opens from the centre outwards.
export const curtainReveal = {
  hidden: { clipPath: 'inset(0% 50% 0% 50%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: luxe } },
};
export const settle = {
  hidden: { scale: 1.3 },
  show: { scale: 1, transition: { duration: 1.8, ease: luxe } },
};
