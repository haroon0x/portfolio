import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from './cn';

const idleHovers = {
  strong: 'border-border-strong text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:border-accent focus-visible:text-text-primary',
  accent: 'border-border-strong text-text-secondary hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent',
  primary: 'border-border-strong text-text-primary hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent',
} as const;

interface CommonProps {
  pressed?: boolean;
  variant?: 'outline' | 'solid';
  hover?: keyof typeof idleHovers;
  children?: ReactNode;
  className?: string;
}

type ControlChipProps = CommonProps &
  (
    | ({ to: string; href?: never } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'className'>)
    | ({ href: string; to?: never; external?: boolean } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className'>)
    | ({ to?: never; href?: never } & Omit<ComponentPropsWithoutRef<'button'>, 'className'>)
  );

export default function ControlChip({
  pressed = false,
  variant = 'outline',
  hover = 'strong',
  className,
  children,
  ...rest
}: ControlChipProps) {
  const shell = cn(
    'inline-flex min-h-11 items-center gap-3 rounded-control border px-4 font-mono text-label uppercase tracking-label',
    'transition-[border-color,background-color,color,transform] duration-fast ease-snap active:scale-[0.97]',
    variant === 'solid'
      ? 'border-accent bg-accent text-accent-foreground'
      : pressed
        ? 'border-accent bg-accent-muted text-accent'
        : idleHovers[hover],
    className,
  );

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkProps } = rest as { to: string };
    return (
      <Link to={to} className={shell} {...linkProps}>
        {children}
      </Link>
    );
  }

  if ('href' in rest && rest.href !== undefined) {
    const { href, external = false, ...anchorProps } = rest as { href: string; external?: boolean };
    return (
      <a
        href={href}
        className={shell}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={shell} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {children}
    </button>
  );
}
