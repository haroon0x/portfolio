import type { ReactNode } from 'react';
import { cn } from './cn';
import MonoLabel from './MonoLabel';

interface DetailItemProps {
  term: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export default function DetailItem({ term, children, className, bodyClassName }: DetailItemProps) {
  return (
    <div className={className}>
      <MonoLabel as="dt" tracking="wide">
        {term}
      </MonoLabel>
      <dd className={cn('mt-3 leading-7 text-text-secondary', bodyClassName)}>{children}</dd>
    </div>
  );
}

export function DetailList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('mt-3 space-y-2', className)}>
      {items.map((item) => (
        <li key={item} className="font-mono text-label uppercase leading-5 tracking-label-tight text-text-secondary">
          {item}
        </li>
      ))}
    </ul>
  );
}
