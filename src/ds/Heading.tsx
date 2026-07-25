import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';

const sizes = {
  mega: 'text-mega',
  hero: 'text-hero',
  display: 'text-display',
  title: 'text-title',
  subtitle: 'text-subtitle',
  heading: 'text-heading',
  section: 'text-section',
  subsection: 'text-subsection',
} as const;

interface HeadingProps extends Omit<ComponentPropsWithoutRef<'h2'>, 'color'> {
  level?: 1 | 2 | 3 | 4;
  size?: keyof typeof sizes;
  tone?: Tone;
  uppercase?: boolean;
  children?: ReactNode;
}

export default function Heading({
  level = 2,
  size = 'section',
  tone = 'primary',
  uppercase = false,
  className,
  children,
  ...rest
}: HeadingProps) {
  const Component = `h${level}` as const;

  return (
    <Component
      className={cn(
        'font-medium text-balance',
        sizes[size],
        toneMap[tone],
        uppercase && 'uppercase',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
