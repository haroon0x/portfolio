import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { cn } from '../ds';

export type DitherScene = 'plasma' | 'stars' | 'bloom';
export type DitherPalette = 'accent' | 'spectrum' | 'mono';

interface DitherFieldProps {
  scene?: DitherScene;
  palette?: DitherPalette;
  pixelSize?: number;
  speed?: number;
  levels?: number;
  interactive?: boolean;
  parallax?: number;
  className?: string;
}

const bayer8 = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map((value) => (value + 0.5) / 64);

const paletteVariables: Record<DitherPalette, string[]> = {
  accent: ['--color-accent-muted', '--color-accent', '--color-accent-hover'],
  spectrum: ['--color-status-merged', '--color-accent', '--color-accent-hover'],
  mono: ['--color-border-strong', '--color-text-muted', '--color-text-primary'],
};

const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value));

const readChannels = (variable: string) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  const parts = raw.split(/[\s,]+/).map(Number);
  return parts.length === 3 && parts.every((part) => Number.isFinite(part)) ? parts : [128, 128, 128];
};

const buildRamp = (palette: DitherPalette, levels: number) => {
  const stops = paletteVariables[palette].map(readChannels);
  const ramp: number[][] = [[0, 0, 0]];

  for (let level = 1; level < levels; level += 1) {
    const position = ((level - 1) / Math.max(1, levels - 2)) * (stops.length - 1);
    const lower = stops[Math.floor(position)];
    const upper = stops[Math.min(stops.length - 1, Math.ceil(position))];
    const mix = position - Math.floor(position);
    ramp.push([
      lower[0] + (upper[0] - lower[0]) * mix,
      lower[1] + (upper[1] - lower[1]) * mix,
      lower[2] + (upper[2] - lower[2]) * mix,
    ]);
  }

  return ramp;
};

const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const ribbon = (x: number, y: number, time: number) => {
  const first = Math.sin(x * 4.3 + time) + Math.sin(y * 5.7 - time * 0.8);
  const second = Math.sin((x + y * 1.6) * 3.1 + time * 0.6);
  const third = Math.sin((x * 0.7 - y * 2.2) * 6.4 - time * 0.45);
  return (first + second + third * 0.6) * 0.24;
};

const plasmaAt = (x: number, y: number, time: number) => {
  const warp = ribbon(x, y, time);
  const warpedX = x + warp * 0.55;
  const warpedY = y + warp * 0.4;
  const swirl = Math.sin(Math.sqrt(warpedX * warpedX + warpedY * warpedY * 3.2) * 7.5 - time * 1.4);
  const field = ribbon(warpedX, warpedY, time * 0.7) * 1.2 + swirl * 0.55;
  const shaped = clamp(field * 0.5 + 0.5, 0, 1);
  return shaped * shaped * shaped * (1.5 - 0.5 * shaped);
};

const bloomAt = (x: number, y: number, time: number) => {
  const drift = x + time * 0.35;
  const cellX = Math.floor(drift * 3);
  const cellY = Math.floor(y * 3);
  let density = 0;

  for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
    for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
      const seedX = cellX + offsetX;
      const seedY = cellY + offsetY;
      const centreX = (seedX + hash(seedX, seedY)) / 3;
      const centreY = (seedY + hash(seedY, seedX * 1.7)) / 3;
      const distanceX = drift - centreX;
      const distanceY = y - centreY;
      const petals = 0.055 + 0.05 * hash(seedX * 3.1, seedY * 5.3);
      const angle = Math.atan2(distanceY, distanceX);
      const radius = Math.sqrt(distanceX * distanceX + distanceY * distanceY) * (1 - 0.28 * Math.sin(angle * 6));
      density += Math.max(0, 1 - radius / petals);
    }
  }

  const band = Math.exp(-((y - 0.5) * (y - 0.5)) * 14);
  return clamp(density * 0.9 * band + band * 0.16, 0, 1);
};

const starsAt = (x: number, y: number, time: number) => {
  const grid = 14;
  const drift = x - time * 0.02;
  const cellX = Math.floor(drift * grid);
  const cellY = Math.floor(y * grid);
  let light = 0;

  for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
    for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
      const seedX = cellX + offsetX;
      const seedY = cellY + offsetY;
      const seed = hash(seedX, seedY);
      if (seed < 0.72) continue;

      const centreX = (seedX + hash(seedX * 1.3, seedY)) / grid;
      const centreY = (seedY + hash(seedY * 2.7, seedX * 1.1)) / grid;
      const radius = (0.08 + 0.55 * (seed - 0.72) / 0.28) / grid;
      const twinkle = 0.6 + 0.4 * Math.sin(time * 1.6 + seed * 60);
      const distance = Math.hypot(drift - centreX, y - centreY);
      light = Math.max(light, (1 - distance / radius) * twinkle);
    }
  }

  return clamp(light, 0, 1);
};

const sceneValue = {
  plasma: plasmaAt,
  bloom: bloomAt,
  stars: starsAt,
};

export default function DitherField({
  scene = 'plasma',
  palette = 'accent',
  pixelSize = 4,
  speed = 1,
  levels = 4,
  interactive = false,
  parallax = 0,
  className,
}: DitherFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return;

    const ramp = buildRamp(palette, levels);
    let columns = 0;
    let rows = 0;
    let image: ImageData | undefined;
    let frame: number | undefined;
    let visible = true;
    let lastDraw = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const nextColumns = Math.max(8, Math.round(bounds.width / pixelSize));
      const nextRows = Math.max(4, Math.round(bounds.height / pixelSize));
      if (nextColumns === columns && nextRows === rows) return;
      columns = nextColumns;
      rows = nextRows;
      canvas.width = columns;
      canvas.height = rows;
      image = context.createImageData(columns, rows);
    };

    const draw = (time: number) => {
      if (!image) return;
      const compute = sceneValue[scene];
      const pointer = pointerRef.current;
      const shift = parallax === 0 ? 0 : (canvas.getBoundingClientRect().top / window.innerHeight) * parallax;
      const pixels = image.data;
      const aspect = columns / Math.max(1, rows);
      const gain = theme === 'light' ? 0.55 : 1;

      for (let row = 0; row < rows; row += 1) {
        const y = row / rows;
        for (let column = 0; column < columns; column += 1) {
          const x = (column / columns) * aspect;
          let value = compute(x, y + shift, time);

          if (pointer.strength > 0) {
            const distance = Math.hypot(x - pointer.x * aspect, y - pointer.y);
            value += pointer.strength * Math.max(0, 1 - distance * 3.4) * Math.cos(distance * 22 - time * 4);
          }

          const quantised = clamp(value * gain, 0, 1) * (levels - 1);
          const base = Math.floor(quantised);
          const threshold = bayer8[(row % 8) * 8 + (column % 8)];
          const index = clamp(base + (quantised - base > threshold ? 1 : 0), 0, levels - 1);
          const colour = ramp[index];
          const offset = (row * columns + column) * 4;

          pixels[offset] = colour[0];
          pixels[offset + 1] = colour[1];
          pixels[offset + 2] = colour[2];
          pixels[offset + 3] = index === 0 ? 0 : 255;
        }
      }

      context.putImageData(image, 0, 0);
    };

    const loop = (now: number) => {
      frame = window.requestAnimationFrame(loop);
      if (!visible || now - lastDraw < 33) return;
      lastDraw = now;
      pointerRef.current.strength *= 0.94;
      draw((now / 1000) * speed);
    };

    resize();

    if (shouldReduceMotion) {
      draw(0);
    } else {
      frame = window.requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0 });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (shouldReduceMotion) draw(0);
    });
    resizeObserver.observe(canvas);

    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [levels, palette, parallax, pixelSize, scene, shouldReduceMotion, speed, theme]);

  const trackPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || shouldReduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (event.clientX - bounds.left) / bounds.width,
      y: (event.clientY - bounds.top) / bounds.height,
      strength: 0.55,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerMove={trackPointer}
      className={cn('h-full w-full [image-rendering:pixelated]', className)}
    />
  );
}
