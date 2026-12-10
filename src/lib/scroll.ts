import { animate } from 'framer-motion';

let programmaticScrollUntil = 0;

export function isProgrammaticScrollActive() {
  return Date.now() < programmaticScrollUntil;
}

export function scrollToY(targetY: number, reduced: boolean) {
  const clamped = Math.max(0, targetY);
  if (reduced) {
    window.scrollTo(0, clamped);
    return;
  }
  const start = window.scrollY;
  const distance = Math.abs(clamped - start);
  if (distance < 4) return;
  const duration = Math.min(1.2, Math.max(0.6, distance / 1500));
  programmaticScrollUntil = Date.now() + duration * 1000 + 250;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchmove', cancel);
  };
  const cancel = () => {
    controls.stop();
    cleanup();
  };
  const controls = animate(start, clamped, {
    duration,
    ease: [0.16, 1, 0.3, 1],
    onUpdate: (value) => window.scrollTo(0, value),
    onComplete: cleanup,
  });
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchmove', cancel, { passive: true });
}

export function scrollToElement(element: Element, reduced: boolean, offset = 96) {
  scrollToY(element.getBoundingClientRect().top + window.scrollY - offset, reduced);
}
