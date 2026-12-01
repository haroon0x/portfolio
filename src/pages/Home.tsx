import { useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import DitherBand from '../components/DitherBand';
import DitherPlate from '../components/DitherPlate';
import Hero from '../components/Hero';
import OpenSourceProof from '../components/OpenSourceProof';
import Work from '../components/Work';
import { Section } from '../ds';
import type { PRData } from '../data/prData';

const sectionHashes = new Set(['#hero', '#work', '#about']);

export default function Home({ initialData }: { initialData?: PRData }) {
  const { hash } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!sectionHashes.has(hash)) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hash, shouldReduceMotion]);

  return (
    <main id="main-content">
      <Hero />
      <DitherBand
        scene="terrain"
        palette="accent"
        height="h-[clamp(9rem,19vw,16rem)]"
        pixelSize={3}
        speed={1.1}
      />
      <div className="mx-auto w-full max-w-[72rem]">
        <OpenSourceProof initialData={initialData} />
      </div>
      <DitherBand
        scene="plasma"
        palette="accent"
        label="Signal / field"
        caption="Move the pointer"
        interactive
        fps={30}
      />
      <div className="mx-auto w-full max-w-[72rem]">
        <Work />
      </div>
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="div" className="pb-24 pt-4 sm:pb-32">
          <DitherPlate
            scene="terrain"
            palette="mono"
            index="Fig. 01"
            caption="Terrain, drawn one pixel at a time in your browser."
            pixelSize={2}
            speed={0.7}
          />
        </Section>
      </div>
    </main>
  );
}
