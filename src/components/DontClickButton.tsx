import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

declare global {
  interface Window {
    SwarmCursors?: { start: () => void; isRunning: () => boolean };
  }
}

export default function DontClickButton() {
  const shouldReduceMotion = useReducedMotion();
  const dontClickRef = useRef<HTMLButtonElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const savedScrollRef = useRef(0);
  const swarmLoadingRef = useRef(false);
  const [swarmRunning, setSwarmRunning] = useState(false);
  const [confirmingSwarm, setConfirmingSwarm] = useState(false);
  const [swarmUnavailable, setSwarmUnavailable] = useState(false);

  useEffect(() => {
    if (confirmingSwarm) noButtonRef.current?.focus({ preventScroll: true });
  }, [confirmingSwarm]);

  useEffect(() => {
    const onStart = () => {
      savedScrollRef.current = window.scrollY;
      setSwarmRunning(true);
    };
    const onExit = () => {
      setSwarmRunning(false);
      window.scrollTo(0, savedScrollRef.current);
      dontClickRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener('swarm:start', onStart);
    window.addEventListener('swarm:exit', onExit);
    return () => {
      window.removeEventListener('swarm:start', onStart);
      window.removeEventListener('swarm:exit', onExit);
    };
  }, []);

  const startSwarm = () => {
    if (window.SwarmCursors) {
      setSwarmUnavailable(false);
      window.SwarmCursors.start();
      return;
    }
    if (swarmLoadingRef.current) return;
    swarmLoadingRef.current = true;
    setSwarmUnavailable(false);
    const script = document.createElement('script');
    script.src = '/swarm-cursors.js';
    script.async = true;
    script.dataset.trigger = 'none';
    script.dataset.hotkey = '';
    script.onload = () => {
      swarmLoadingRef.current = false;
      if (window.SwarmCursors) window.SwarmCursors.start();
      else setSwarmUnavailable(true);
    };
    script.onerror = () => {
      swarmLoadingRef.current = false;
      setSwarmUnavailable(true);
    };
    document.body.appendChild(script);
  };

  const handleDontClick = () => {
    if (shouldReduceMotion) {
      setConfirmingSwarm(true);
      return;
    }
    startSwarm();
  };

  return (
    <span className="inline-flex flex-col items-start font-mono text-label text-text-secondary">
      {confirmingSwarm ? (
        <span className="flex flex-wrap items-center gap-3">
          <span>Fast cursors will rebuild this page. Run it?</span>
          <button
            type="button"
            onClick={() => {
              setConfirmingSwarm(false);
              startSwarm();
            }}
            className="min-h-11 border border-border-strong px-3 text-text-primary transition-colors duration-fast ease-snap hover:border-accent hover:text-accent"
          >
            Run
          </button>
          <button
            ref={noButtonRef}
            type="button"
            onClick={() => {
              setConfirmingSwarm(false);
              dontClickRef.current?.focus({ preventScroll: true });
            }}
            className="min-h-11 border border-border-strong px-3 transition-colors duration-fast ease-snap hover:border-accent hover:text-accent"
          >
            No
          </button>
        </span>
      ) : (
        <button
          ref={dontClickRef}
          type="button"
          data-swarm-ignore=""
          aria-expanded={swarmRunning}
          aria-label="Don't click: rebuild this page with animated cursors"
          title="Rebuild this page with animated cursors"
          onClick={handleDontClick}
          className="-mx-3 min-h-11 -rotate-3 px-3 underline decoration-border-strong decoration-1 underline-offset-4 transition-[color,transform] duration-150 hover:rotate-0 hover:text-accent focus-visible:rotate-0 focus-visible:text-accent active:scale-[0.97]"
        >
          don&apos;t click.
        </button>
      )}
      {swarmUnavailable && !confirmingSwarm && (
        <span role="status" className="mt-1">
          Cursors unavailable right now.
        </span>
      )}
    </span>
  );
}
