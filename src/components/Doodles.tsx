import { motion, useReducedMotion } from 'framer-motion';
import { ease } from '../ds/tokens';

/**
 * Amo-flavoured hand-drawn SVG doodles: springy overshoot pop-ins,
 * path draw-ons, and gentle ambient floats. All disabled loops under
 * reduced-motion preferences (static, fully drawn).
 */

const springPop = { type: 'spring', stiffness: 260, damping: 18 } as const;

export function StarDoodle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      initial={{ scale: 0, rotate: -40, opacity: 0 }}
      whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={springPop}
    >
      <motion.path
        d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z"
        fill="rgb(var(--color-accent))"
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={reduce ? undefined : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}

export function SquiggleDoodle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 120 12" aria-hidden="true" className={className} fill="none">
      <motion.path
        d="M2 7 C 12 2, 22 12, 32 7 S 52 2, 62 7 S 82 12, 92 7 S 108 2, 118 7"
        stroke="rgb(var(--color-accent))"
        strokeWidth="3"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1.1, ease: ease.out }}
      />
    </svg>
  );
}

export function ArcArrowDoodle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 60 48" aria-hidden="true" className={className} fill="none">
      <motion.path
        d="M6 6 C 30 2, 50 10, 50 30 M50 30 L42 22 M50 30 L56 22"
        stroke="rgb(var(--color-accent))"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, ease: ease.out }}
      />
    </svg>
  );
}

export function DotDoodle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const dots = [
    { cx: 4, cy: 4, r: 3, delay: 0 },
    { cx: 16, cy: 8, r: 2, delay: 0.12 },
    { cx: 26, cy: 3, r: 2.4, delay: 0.24 },
    { cx: 10, cy: 16, r: 2, delay: 0.36 },
    { cx: 24, cy: 16, r: 3, delay: 0.48 },
    { cx: 18, cy: 24, r: 2, delay: 0.6 },
  ];
  return (
    <svg viewBox="0 0 32 28" aria-hidden="true" className={className} fill="none">
      {dots.map((d) => (
        <motion.circle
          key={`${d.cx}-${d.cy}`}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill="rgb(var(--color-accent))"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ ...springPop, delay: reduce ? 0 : d.delay }}
        />
      ))}
    </svg>
  );
}
