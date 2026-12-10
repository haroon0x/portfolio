import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ease, duration as durationTokens } from './tokens';

type RevealElement = 'div' | 'article' | 'section';

interface RevealProps {
  as?: RevealElement;
  trigger?: 'mount' | 'view';
  y?: number;
  delay?: number;
  duration?: number;
  amount?: number;
  className?: string;
  children?: ReactNode;
}

export default function Reveal({
  as = 'div',
  trigger = 'view',
  y = 12,
  delay = 0,
  duration = durationTokens.reveal,
  amount = 0.15,
  className,
  children,
}: RevealProps) {
  const Component = motion[as];
  const transition = { duration, delay, ease: ease.snap };
  const from = y ? { opacity: 0, y } : { opacity: 0 };
  const to = y ? { opacity: 1, y: 0 } : { opacity: 1 };

  if (trigger === 'mount') {
    return (
      <Component initial={from} animate={to} transition={transition} className={className}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      initial={from}
      whileInView={to}
      viewport={{ once: true, amount, margin: '0px 0px -12% 0px' }}
      transition={transition}
      className={className}
    >
      {children}
    </Component>
  );
}
