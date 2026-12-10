import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import DitherBand from '../components/DitherBand';
import Hero from '../components/Hero';
import OpenSourceProof from '../components/OpenSourceProof';
import Work from '../components/Work';
import { isProgrammaticScrollActive } from '../lib/scroll';
import type { PRData } from '../data/prData';

const sectionHashes = new Set(['#hero', '#work', '#about']);

export default function Home({ initialData }: { initialData?: PRData }) {
  const { hash, pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const handledRef = useRef<{ hash: string; at: number } | null>(null);

  useEffect(() => {
    if (!sectionHashes.has(hash)) return;
    const now = Date.now();
    const handled = handledRef.current;
    if (handled && handled.hash === hash && now - handled.at < 1200) return;
    if (isProgrammaticScrollActive()) {
      handledRef.current = { hash, at: now };
      return;
    }
    handledRef.current = { hash, at: now };
    const targetId = hash.slice(1);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (!target) return;
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96);
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    }, shouldReduceMotion ? 0 : 260);
    return () => window.clearTimeout(timer);
  }, [hash, pathname, shouldReduceMotion]);

  return (
    <main id="main-content">
      <Hero />
      <div className="mx-auto w-full max-w-[72rem]">
        <OpenSourceProof initialData={initialData} />
      </div>
      <DitherBand
        scene="terrain"
        palette="mono"
        height="h-[7.5rem] sm:h-[10rem] lg:h-[clamp(8rem,16vw,13rem)]"
        pixelSize={3}
        speed={0.6}
        fps={30}
        levels={6}
        parallax={0.08}
      />
      <div className="mx-auto w-full max-w-[72rem]">
        <Work />
      </div>
      <DitherBand
        scene="plasma"
        palette="accent"
        label="Signal / field"
        caption="Move the pointer"
        interactive
        height="h-[7.5rem] sm:h-[11rem] lg:h-[clamp(6rem,14vw,11rem)]"
        fps={30}
      />
    </main>
  );
}
