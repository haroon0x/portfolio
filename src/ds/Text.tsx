import type { ElementType, ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';

const sizes = {
  lead: 'text-lg leading-8 sm:text-xl sm:leading-9',
  base: 'leading-7',
  sm: 'text-sm leading-6',
} as const;

type TextProps<E extends ElementType> = {
  as?: E;
  size?: keyof typeof sizes;
  tone?: Tone;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<E>, 'as' | 'color'>;

export default function Text<E extends ElementType = 'p'>({
  as,
  size = 'base',
  tone = 'secondary',
  className,
  children,
  ...rest
}: TextProps<E>) {
  const Component = (as ?? 'p') as ElementType;

  return (
    <Component className={cn(sizes[size], toneMap[tone], className)} {...rest}>
      {children}
    </Component>
  );
}
