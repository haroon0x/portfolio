import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import DitherField, { type DitherPalette, type DitherScene } from './DitherField';
import { MonoLabel, Section } from '../ds';

interface DitherBandProps {
  scene?: DitherScene;
  palette?: DitherPalette;
  label?: string;
  caption?: string;
  height?: string;
  pixelSize?: number;
  speed?: number;
  interactive?: boolean;
  fps?: number;
  levels?: number;
  parallax?: number;
}

export default function DitherBand({
  scene = 'plasma',
  palette = 'accent',
  label,
  caption,
  height = 'h-[clamp(11rem,26vw,22rem)]',
  pixelSize = 4,
  speed = 0.9,
  interactive = false,
  fps = 60,
  levels,
  parallax = 0.18,
}: DitherBandProps) {
  const shouldReduceMotion = useReducedMotion();
  const [interacted, setInteracted] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(pointer: coarse)');
    const update = () => setCoarsePointer(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const captionText = coarsePointer && caption === 'Move the pointer' ? 'Touch and drag' : caption;
  const showCaption = Boolean(caption) && !shouldReduceMotion;

  return (
    <Section as="div" bleed className="relative max-w-none overflow-hidden border-y border-border">
      <div className={height}>
        <DitherField
          scene={scene}
          palette={palette}
          pixelSize={pixelSize}
          speed={speed}
          interactive={interactive}
          fps={fps}
          levels={levels}
          parallax={parallax}
          onFirstPointer={() => setInteracted(true)}
        />
      </div>
      {(label || showCaption) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-4 sm:p-6">
          {label && (
            <MonoLabel as="p" size="sm" tracking="widest" tone="primary" className="bg-background/75 px-2 py-1">
              {label}
            </MonoLabel>
          )}
          {showCaption && (
            <MonoLabel
              as="p"
              size="sm"
              tracking="wide"
              tone="muted"
              className={`hidden bg-background/75 px-2 py-1 text-right transition-opacity duration-700 sm:block ${
                interacted ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {captionText}
            </MonoLabel>
          )}
        </div>
      )}
    </Section>
  );
}
