import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from './cn';

type SectionElement = 'section' | 'main' | 'footer' | 'nav' | 'div';

interface SectionProps extends Omit<ComponentPropsWithoutRef<'section'>, 'color'> {
  as?: SectionElement;
  bleed?: boolean;
  children?: ReactNode;
}

export const shellPadding = 'safe-x sm:px-8 lg:px-12';
export const shellWidth = 'mx-auto max-w-[96rem]';

export default function Section({ as = 'section', bleed = false, className, children, ...rest }: SectionProps) {
  const Component = as;

  return (
    <Component className={cn(!bleed && shellPadding, shellWidth, className)} {...rest}>
      {children}
    </Component>
  );
}
