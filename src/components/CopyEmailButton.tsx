import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../ds';

export const CONTACT_EMAIL = 'haroonbmc0@gmail.com';

type CopyState = 'idle' | 'copied' | 'failed';

const sizeClasses = {
  sm: 'min-h-11 px-4 font-mono text-label uppercase tracking-label',
  md: 'min-h-12 w-full px-5 font-mono text-label-lg uppercase tracking-label-wide',
} as const;

const CLIPBOARD_TIMEOUT_MS = 700;

async function copyWithClipboard() {
  if (!navigator.clipboard?.writeText) return false;
  let timeoutId: number | undefined;
  try {
    return await Promise.race([
      navigator.clipboard.writeText(CONTACT_EMAIL).then(
        () => true,
        () => false,
      ),
      new Promise<boolean>((resolve) => {
        timeoutId = window.setTimeout(() => resolve(false), CLIPBOARD_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }
}

function legacyCopy() {
  const field = document.createElement('textarea');
  field.value = CONTACT_EMAIL;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.top = '-9999px';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

export default function CopyEmailButton({
  size = 'sm',
  className,
}: {
  size?: keyof typeof sizeClasses;
  className?: string;
}) {
  const [state, setState] = useState<CopyState>('idle');
  const resetRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetRef.current !== null) window.clearTimeout(resetRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    if (resetRef.current !== null) window.clearTimeout(resetRef.current);

    const copied = (await copyWithClipboard()) || legacyCopy();

    setState(copied ? 'copied' : 'failed');
    resetRef.current = window.setTimeout(() => setState('idle'), copied ? 2000 : 2500);
  };

  const tone =
    state === 'copied'
      ? 'border-accent bg-accent-muted text-accent'
      : 'border-border-strong text-text-primary hover:border-accent hover:text-accent focus-visible:border-accent';

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        data-copy-email=""
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-control border transition-[border-color,background-color,color,transform] duration-fast ease-snap active:scale-[0.97]',
          sizeClasses[size],
          tone,
          className,
        )}
      >
        {state === 'copied' ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy email'}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === 'copied'
          ? 'Email address copied to clipboard'
          : state === 'failed'
            ? 'Could not copy the email address'
            : ''}
      </span>
    </>
  );
}
