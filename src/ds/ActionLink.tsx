import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';

const sizes = {
  sm: 'font-mono text-label uppercase tracking-label',
  md: 'font-mono text-label-lg uppercase tracking-label-wide',
  lg: 'text-lg sm:text-xl',
} as const;

const arrowSizes = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
} as const;

const hoverTones = {
  primary: 'hover:text-text-primary focus-visible:text-text-primary',
  accent: 'hover:text-accent focus-visible:text-accent',
} as const;

interface CommonProps {
  size?: keyof typeof sizes;
  tone?: Tone;
  hover?: keyof typeof hoverTones;
  arrow?: 'up-right' | 'down' | 'none';
  underline?: boolean;
  children?: ReactNode;
  className?: string;
}

type ActionLinkProps = CommonProps &
  (
    | ({ to: string; href?: never; onClick?: never } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'className'>)
    | ({ href: string; to?: never; external?: boolean } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className'>)
    | ({ to?: never; href?: never } & Omit<ComponentPropsWithoutRef<'button'>, 'className'>)
  );

export default function ActionLink({
  size = 'md',
  tone = 'secondary',
  hover = 'primary',
  arrow = 'up-right',
  underline = false,
  className,
  children,
  ...rest
}: ActionLinkProps) {
  const shell = cn(
    'group inline-flex min-h-11 items-center gap-2 transition-[color,transform] duration-fast ease-snap active:scale-[0.985]',
    sizes[size],
    toneMap[tone],
    hoverTones[hover],
    underline && 'border-b border-accent pb-2',
    className,
  );

  const glyph = arrow === 'none' ? null : arrow === 'down' ? (
    <ArrowDown className={cn(arrowSizes[size], 'transition-transform duration-fast ease-snap group-hover:translate-y-1 group-focus-visible:translate-y-1')} />
  ) : (
    <ArrowUpRight
      className={cn(
        arrowSizes[size],
        'transition-transform duration-fast ease-snap group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5',
      )}
    />
  );

  const body = (
    <>
      {children}
      {glyph}
    </>
  );

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkProps } = rest as { to: string };
    return (
      <Link to={to} className={shell} {...linkProps}>
        {body}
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
        {body}
      </a>
    );
  }

  return (
    <button type="button" className={shell} {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {body}
    </button>
  );
}
