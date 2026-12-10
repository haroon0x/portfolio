import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from './cn';

const sizes = {
  sm: 'h-11 w-11',
  md: 'h-11 w-11',
} as const;

interface CommonProps {
  size?: keyof typeof sizes;
  lift?: boolean;
  children?: ReactNode;
  className?: string;
}

type IconButtonProps = CommonProps &
  (
    | ({ to: string; href?: never } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'className'>)
    | ({ href: string; to?: never; external?: boolean } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className'>)
    | ({ to?: never; href?: never } & Omit<ComponentPropsWithoutRef<'button'>, 'className'>)
  );

export default function IconButton({ size = 'md', lift = false, className, children, ...rest }: IconButtonProps) {
  const shell = cn(
    'flex items-center justify-center rounded-control border border-border-strong text-text-primary',
    'transition-[border-color,color,transform] duration-fast ease-snap hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent active:scale-[0.94]',
    sizes[size],
    lift && 'hover:-translate-y-0.5',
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
    const { href, external = true, ...anchorProps } = rest as { href: string; external?: boolean };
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
