export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export const SPRING_INTERACTIVE = {
  type: 'spring',
  stiffness: 120,
  damping: 14,
};

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 320,
  damping: 26,
};

export const VIEWPORT_CONFIG = {
  once: true,
  margin: '-80px',
};

export const fadeUp = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: EASE_OUT_EXPO,
    },
  }),
};

export const stagger = {
  hidden: {},
  visible: (staggerChildren = 0.08, delayChildren = 0.05) => ({
    transition: {
      staggerChildren,
      delayChildren,
    },
  }),
};