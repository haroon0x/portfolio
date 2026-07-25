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
}: DitherBandProps) {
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
          parallax={0.18}
        />
      </div>
      {(label || caption) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-4 sm:p-6">
          {label && (
            <MonoLabel as="p" size="sm" tracking="widest" tone="primary" className="bg-background px-2 py-1">
              {label}
            </MonoLabel>
          )}
          {caption && (
            <MonoLabel as="p" size="sm" tracking="wide" tone="muted" className="bg-background px-2 py-1 text-right">
              {caption}
            </MonoLabel>
          )}
        </div>
      )}
    </Section>
  );
}
