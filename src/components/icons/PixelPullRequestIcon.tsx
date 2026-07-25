import { motion, useReducedMotion } from 'framer-motion';

const solidPixels = [
  [1, 0], [2, 0], [1, 1], [2, 1],
  [2, 2], [2, 3], [2, 4], [2, 5], [2, 6],
  [1, 7], [2, 7], [1, 8], [2, 8],
  [6, 0], [7, 0], [6, 1], [7, 1],
  [6, 2], [6, 3], [6, 4],
];

const arrowPixels = [[5, 4], [4, 4], [3, 4], [3, 3], [3, 5]];

export function PixelPullRequestIcon({ className }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 9 9"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={className}
      fill="currentColor"
    >
      {solidPixels.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
      {arrowPixels.map(([x, y], index) => (
        <motion.rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          initial={{ opacity: shouldReduceMotion ? 1 : 0.2 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: [0.2, 1, 1, 0.2] }}
          transition={shouldReduceMotion ? undefined : {
            duration: 2.2,
            times: [0, 0.2, 0.6, 0.85],
            delay: index * 0.11,
            repeat: Infinity,
            repeatDelay: 0.5,
          }}
        />
      ))}
    </svg>
  );
}
