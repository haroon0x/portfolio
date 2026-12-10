import { useEffect, useState, type ReactNode } from 'react';
import { cn } from './cn';
import { tone as toneMap, type Tone } from './tokens';
import MonoLabel from './MonoLabel';

const valueSizes = {
  md: 'text-2xl sm:text-3xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl',
} as const;

const countFormat = new Intl.NumberFormat('en-US');

export function StatValue({
  children,
  tone = 'primary',
  size = 'md',
  loading,
  className,
  animate = true,
  delay = 0,
  duration = 1200,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: keyof typeof valueSizes;
  loading?: boolean;
  className?: string;
  animate?: boolean;
  delay?: number;
  duration?: number;
}) {
  const numeric = typeof children === 'number' ? children : null;
  const [display, setDisplay] = useState<number | null>(numeric);
  const [ref, setRef] = useState<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (numeric == null || !animate || loading || !ref) {
      setDisplay(numeric);
      return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(numeric);
      return;
    }
    let raf = 0;
    let startedAt = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        startedAt = performance.now() + delay;
        const tick = (now: number) => {
          const k = Math.min(1, Math.max(0, (now - startedAt) / duration));
          const eased = k === 1 ? 1 : 1 - Math.pow(1 - k, 4);
          setDisplay(Math.round(eased * numeric));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(ref);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [numeric, animate, loading, ref, delay, duration]);

  const text = loading
    ? '—'
    : numeric != null
      ? countFormat.format(display ?? numeric)
      : children;

  return (
    <p
      ref={setRef}
      aria-busy={loading}
      aria-label={numeric != null ? countFormat.format(numeric) : undefined}
      className={cn('font-medium tabular-nums tracking-[-0.04em]', valueSizes[size], toneMap[tone], className)}
    >
      {text}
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
  delay?: number;
  duration?: number;
}

export default function Stat({ value, label, tone = 'primary', size = 'md', loading = false, className, delay, duration }: StatProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <StatValue tone={tone} size={size} loading={loading} delay={delay} duration={duration}>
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
  delay,
  duration,
}: Omit<StatProps, 'loading'>) {
  return (
    <div className={cn('flex flex-col', className)}>
      <MonoLabel as="dt" className="order-2 mt-2">
        {label}
      </MonoLabel>
      <dd className="order-1">
        <StatValue tone={tone} size={size} delay={delay} duration={duration}>
          {value}
        </StatValue>
      </dd>
    </div>
  );
}
