import { cn } from './cn';
import { statusTone, type Status } from './tokens';

interface StatusTextProps {
  status: Status;
  className?: string;
}

export default function StatusText({ status, className }: StatusTextProps) {
  return (
    <span className={cn('block font-mono text-label uppercase tracking-label', statusTone[status], className)}>
      {status}
    </span>
  );
}
