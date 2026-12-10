import { motion, useScroll } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-[60] h-[2px] lg:top-20" aria-hidden="true">
      <motion.div className="h-full origin-left bg-accent" style={{ scaleX: scrollYProgress }} />
    </div>
  );
}
