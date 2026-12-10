import { Fragment } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from './cn';
import { ease } from './tokens';

interface KineticTextProps {
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
}

export default function KineticText({ text, delay = 0, stagger = 0.045, className }: KineticTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn('inline', className)}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden pb-[0.18em] -mb-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: '115%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.65, delay: delay + index * stagger, ease: ease.snap }}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}
