import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import { XIcon } from './icons/XIcon';
import DitherField from './DitherField';
import VisitorCounter from './VisitorCounter';
import { IconButton, MonoLabel, Section } from '../ds';
import { scrollToY } from '../lib/scroll';

declare global {
  interface Window {
    SwarmCursors?: { start: () => void; isRunning: () => boolean };
  }
}

const socialLinks = [
  { name: 'GitHub', icon: Github, url: 'https://github.com/haroon0x' },
  { name: 'LinkedIn', icon: Linkedin, url: 'https://linkedin.com/in/muhammed-haroon-0399962b8' },
  { name: 'X', icon: XIcon, url: 'https://x.com/skywalkerr0x' },
];

export default function Footer() {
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
    <footer id="contact" className="dither-ground relative border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="div" className="relative py-10 sm:py-14 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-70 [mask-image:linear-gradient(180deg,black_0%,transparent_100%)]"
          >
            <DitherField scene="stars" palette="mono" pixelSize={3} speed={1.2} levels={3} fps={30} />
          </div>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <MonoLabel as="p" tracking="wide">
                Contact
              </MonoLabel>
              <a
                href="mailto:haroonbmc0@gmail.com"
                className="mt-4 block w-fit max-w-full break-words font-heading text-[clamp(1.75rem,5.5vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.045em] text-text-primary underline decoration-border-strong decoration-2 underline-offset-[0.18em] transition-[color,text-decoration-color,transform] duration-200 hover:-translate-y-0.5 hover:text-accent hover:decoration-accent hover:underline-offset-[0.1em] focus-visible:text-accent focus-visible:decoration-accent"
              >
                haroonbmc0@gmail.com
              </a>
              <p className="mt-4 max-w-sm text-sm leading-6 text-text-secondary">
                Open to remote work now. In person soon.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <IconButton
                  key={social.name}
                  href={social.url}
                  rel="me noopener noreferrer"
                  aria-label={social.name}
                  lift
                >
                  <social.icon className="h-4 w-4" />
                </IconButton>
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-label uppercase tracking-label-wide text-text-muted sm:mt-16 sm:grid sm:grid-cols-[1fr_auto_1fr]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>© {new Date().getFullYear()} Muhammed Haroon</span>
              <VisitorCounter />
            </div>

            <div className="flex flex-col items-center justify-self-center">
              {confirmingSwarm ? (
                <span className="flex flex-wrap items-center justify-center gap-3">
                  <span className="normal-case tracking-normal">Fast cursors will rebuild this page. Run it?</span>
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
                  className="-mx-3 min-h-11 -rotate-3 self-start px-3 normal-case tracking-normal text-text-secondary underline decoration-border-strong decoration-1 underline-offset-4 transition-[color,transform] duration-150 hover:rotate-0 hover:text-accent focus-visible:rotate-0 focus-visible:text-accent active:scale-[0.97] sm:justify-self-center"
                >
                  don&apos;t click.
                </button>
              )}
              {swarmUnavailable && !confirmingSwarm && (
                <span role="status" className="mt-1 normal-case tracking-normal">
                  Cursors unavailable right now.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToY(0, Boolean(shouldReduceMotion))}
              className="min-h-11 justify-self-end px-2 transition-[color,transform] duration-fast ease-snap hover:text-text-primary active:scale-[0.97]"
            >
              Back to top ↑
            </button>
          </div>
        </Section>
      </div>
    </footer>
  );
}
