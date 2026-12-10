export const ease = {
  out: [0.175, 0.885, 0.32, 1.06],
  snap: [0.23, 1, 0.32, 1],
} as const;

export const duration = {
  fast: 0.15,
  base: 0.25,
  slow: 0.5,
  reveal: 0.7,
} as const;

export const tone = {
  primary: 'text-text-primary',
  secondary: 'text-text-secondary',
  muted: 'text-text-muted',
  accent: 'text-accent',
  merged: 'text-status-merged',
  open: 'text-status-open',
  closed: 'text-status-closed',
} as const;

export const statusTone = {
  Merged: 'text-status-merged',
  Open: 'text-status-open',
  Closed: 'text-status-closed',
} as const;

export const press = 'transition-[border-color,background-color,color,transform] duration-fast ease-snap active:scale-[0.97]';

export const springPop = { stiffness: 260, damping: 18 } as const;

export const control = 'min-h-11 rounded-control border px-4 font-mono text-label uppercase tracking-label';

export type Tone = keyof typeof tone;
export type Status = keyof typeof statusTone;

export function statusClass(status: Status) {
  return statusTone[status];
}
