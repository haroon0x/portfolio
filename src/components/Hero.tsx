import { useReducedMotion } from 'framer-motion';
import { ActionLink, MonoLabel } from '../ds';

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToWork = () => {
    document.getElementById('work')?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section id="hero" className="relative overflow-hidden">
      <img
        src="/hand-left.png"
        alt=""
        aria-hidden="true"
        className="hand-layer hand-left pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-bottom lg:object-cover lg:object-center"
        loading="eager"
        decoding="async"
      />
      <img
        src="/hand-right.png"
        alt=""
        aria-hidden="true"
        className="hand-layer hand-right pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-bottom lg:object-cover lg:object-center"
        decoding="async"
      />

      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.86)_36%,rgb(var(--color-bg)/0.18)_72%,transparent_100%)] lg:bg-[linear-gradient(90deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.94)_22%,rgb(var(--color-bg)/0.52)_52%,transparent_80%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 bg-[linear-gradient(180deg,rgb(var(--color-bg))_0%,transparent_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-1/2 bg-[linear-gradient(0deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.7)_22%,transparent_64%)] lg:block" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(270deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.68)_10%,rgb(var(--color-bg)/0.24)_30%,transparent_60%)]" />

      <div className="safe-x relative z-10 mx-auto flex min-h-[88svh] w-full max-w-[72rem] flex-col justify-start pb-10 pt-28 sm:pt-32 lg:min-h-[80svh] lg:justify-end lg:pb-16">
        <h1 className="sr-only">
          Muhammed Haroon is an AI engineer in India building on-device memory, retrieval, and agent
          infrastructure.
        </h1>
        <div className="max-w-[28rem]">
          <MonoLabel size="sm" tracking="wide">
            AI engineer / India
          </MonoLabel>
          <p className="mt-5 flex items-center gap-3 font-mono text-label uppercase tracking-label-wide text-text-secondary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            Open to remote work now. In person soon.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <ActionLink onClick={scrollToWork} tone="accent" arrow="down" underline className="gap-3">
              Projects
            </ActionLink>
            <ActionLink href="https://github.com/haroon0x" hover="accent">
              GitHub
            </ActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
