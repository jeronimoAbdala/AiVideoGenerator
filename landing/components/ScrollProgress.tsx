'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Thin purple progress bar at the top of the viewport that fills
 * as the user scrolls through the page.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-600 via-purple-400 to-pink-500 origin-left z-[100] pointer-events-none"
      style={{ scaleX }}
    />
  );
}
