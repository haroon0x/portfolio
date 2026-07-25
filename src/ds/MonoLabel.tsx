import type { ElementType, ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';

const sizes = {
  xs: 'text-label-xs',
  sm: 'text-label',
  md: 'text-label-lg',
} as const;

const trackings = {
  tight: 'tracking-label-tight',
  base: 'tracking-label',
  wide: 'tracking-label-wide',
  widest: 'tracking-label-widest',
} as const;

type MonoLabelProps<E extends ElementType> = {
  as?: E;
  size?: keyof typeof sizes;
  tracking?: keyof typeof trackings;
  tone?: Tone;
  numeric?: boolean;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<E>, 'as' | 'color'>;

export default function MonoLabel<E extends ElementType = 'span'>({
  as,
  size = 'sm',
  tracking = 'wide',
  tone = 'muted',
  numeric = false,
  className,
  children,
  ...rest
}: MonoLabelProps<E>) {
  const Component = (as ?? 'span') as ElementType;

  return (
    <Component
      className={cn(
        'font-mono uppercase',
        sizes[size],
        trackings[tracking],
        toneMap[tone],
        numeric && 'tabular-nums',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
