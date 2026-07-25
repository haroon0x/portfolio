import DitherField, { type DitherPalette, type DitherScene } from './DitherField';
import { MonoLabel } from '../ds';

interface DitherPlateProps {
  scene?: DitherScene;
  palette?: DitherPalette;
  caption: string;
  index?: string;
  height?: string;
  pixelSize?: number;
  speed?: number;
  fps?: number;
  className?: string;
}

export default function DitherPlate({
  scene = 'terrain',
  palette = 'mono',
  caption,
  index,
  height = 'h-[clamp(14rem,34vw,30rem)]',
  pixelSize = 3,
  speed = 1,
  fps = 60,
  className,
}: DitherPlateProps) {
  return (
    <figure className={className}>
      <div className={`${height} border border-border bg-background`}>
        <DitherField scene={scene} palette={palette} pixelSize={pixelSize} speed={speed} fps={fps} parallax={0.1} />
      </div>
      <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
        {index && (
          <MonoLabel size="sm" tracking="widest" tone="muted" numeric>
            {index}
          </MonoLabel>
        )}
        <MonoLabel size="sm" tracking="wide" tone="secondary" className="normal-case">
          {caption}
        </MonoLabel>
      </figcaption>
    </figure>
  );
}
