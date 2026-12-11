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

export const scaleIn = {
  hidden: {
    opacity: 0,
    scale: 0.94,
  },
  visible: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      delay,
      ease: EASE_OUT_EXPO,
    },
  }),
};

export const floatLoop = (duration = 6, yOffset = 10, rotateOffset = 1.5) => ({
  animate: {
    y: [-yOffset / 2, yOffset / 2, -yOffset / 2],
    rotate: [-rotateOffset, rotateOffset, -rotateOffset],
    transition: {
      duration,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
});

export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: EASE_OUT_EXPO },
  },
};
