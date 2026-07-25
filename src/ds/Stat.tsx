import type { ReactNode } from 'react';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';
import MonoLabel from './MonoLabel';

const valueSizes = {
  md: 'text-3xl',
  lg: 'text-3xl sm:text-4xl',
} as const;

export function StatValue({
  children,
  tone = 'primary',
  size = 'md',
  loading,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: keyof typeof valueSizes;
  loading?: boolean;
  className?: string;
}) {
  return (
    <p
      aria-busy={loading}
      className={cn('font-medium tabular-nums tracking-[-0.04em]', valueSizes[size], toneMap[tone], className)}
    >
      {children}
    </p>
  );
}

interface StatProps {
  value: ReactNode;
  label: ReactNode;
  tone?: Tone;
  size?: keyof typeof valueSizes;
  loading?: boolean;
  className?: string;
}

export default function Stat({ value, label, tone = 'primary', size = 'md', loading = false, className }: StatProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <StatValue tone={tone} size={size} loading={loading}>
        {value}
      </StatValue>
      <MonoLabel as="p" tracking="tight" className="mt-3">
        {label}
      </MonoLabel>
    </div>
  );
}

export function StatDefinition({
  value,
  label,
  tone = 'primary',
  size = 'lg',
  className,
}: Omit<StatProps, 'loading'>) {
  return (
    <div className={cn('flex flex-col', className)}>
      <MonoLabel as="dt" className="order-2 mt-2">
        {label}
      </MonoLabel>
      <dd className={cn('order-1 font-medium tabular-nums tracking-[-0.04em]', valueSizes[size], toneMap[tone])}>
        {value}
      </dd>
    </div>
  );
}
