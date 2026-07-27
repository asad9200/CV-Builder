import { motion } from 'framer-motion';
import type { PropsWithChildren } from 'react';

const pageVariants = {
  initial: {
    opacity: 0,
    translateY: 20,
  },
  animate: {
    opacity: 1,
    translateY: 0,
  },
  exit: {
    opacity: 0,
    translateY: -10,
    scale: 0.98,
  },
};

const pageTransition = {
  duration: 0.26,
  ease: 'easeOut' as const,
};

export default function PageTransition({ children }: PropsWithChildren) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
}
