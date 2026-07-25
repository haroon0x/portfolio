import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import {
  renderFrame,
  slotsFor,
  type DitherPalette,
  type DitherScene,
  type FieldFrame,
  type FieldSettings,
} from '../lib/ditherScenes';
import { cn } from '../ds';

export type { DitherScene, DitherPalette };

interface DitherFieldProps {
  scene?: DitherScene;
  palette?: DitherPalette;
  pixelSize?: number;
  speed?: number;
  levels?: number;
  interactive?: boolean;
  parallax?: number;
  fps?: number;
  scale?: number;
  className?: string;
}

const paletteVariables: Record<DitherPalette, string[]> = {
  accent: ['--color-accent-muted', '--color-accent', '--color-accent-hover'],
  spectrum: ['--color-status-merged', '--color-accent', '--color-accent-hover'],
  mono: ['--color-border-strong', '--color-text-muted', '--color-text-primary'],
};

const readChannels = (variable: string) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  const parts = raw.split(/[\s,]+/).map(Number);
  return parts.length === 3 && parts.every((part) => Number.isFinite(part)) ? parts : [128, 128, 128];
};

const buildRamp = (palette: DitherPalette, levels: number) => {
  const stops = paletteVariables[palette].map(readChannels);
  const ramp = new Uint8ClampedArray(levels * 4);

  for (let level = 1; level < levels; level += 1) {
    const position = levels === 2 ? 1 : ((level - 1) / Math.max(1, levels - 2)) * (stops.length - 1);
    const lower = stops[Math.floor(position)];
    const upper = stops[Math.min(stops.length - 1, Math.ceil(position))];
    const mix = position - Math.floor(position);
    ramp[level * 4] = lower[0] + (upper[0] - lower[0]) * mix;
    ramp[level * 4 + 1] = lower[1] + (upper[1] - lower[1]) * mix;
    ramp[level * 4 + 2] = lower[2] + (upper[2] - lower[2]) * mix;
    ramp[level * 4 + 3] = 255;
  }

  return ramp;
};

let sharedWorker: Worker | undefined;
let nextFieldId = 0;

const getWorker = () => {
  if (typeof Worker === 'undefined') return undefined;
  sharedWorker ??= new Worker(new URL('../lib/ditherWorker.ts', import.meta.url), { type: 'module' });
  return sharedWorker;
};

export default function DitherField({
  scene = 'plasma',
  palette = 'accent',
  pixelSize = 4,
  speed = 1,
  levels = 4,
  interactive = false,
  parallax = 0,
  fps = 60,
  scale = 1,
  className,
}: DitherFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workerRef = useRef<{ worker: Worker; id: number }>();
  const pointerRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const settings: FieldSettings = {
      scene,
      levels,
      scale,
      gain: theme === 'light' ? 0.55 : 1,
      ramp: buildRamp(palette, levels),
    };

    const measureShift = () => {
      if (parallax === 0) return 0;
      const bounds = canvas.getBoundingClientRect();
      const centre = (bounds.top + bounds.height / 2) / window.innerHeight - 0.5;
      return Math.max(-1, Math.min(1, centre)) * parallax;
    };

    const measure = () => {
      const bounds = canvas.getBoundingClientRect();
      return {
        columns: Math.max(8, Math.round(bounds.width / pixelSize)),
        rows: Math.max(4, Math.round(bounds.height / pixelSize)),
      };
    };

    const worker = shouldReduceMotion || !canvas.transferControlToOffscreen ? undefined : getWorker();

    if (worker) {
      const size = measure();

      if (!workerRef.current) {
        const id = nextFieldId;
        nextFieldId += 1;
        const offscreen = canvas.transferControlToOffscreen();
        workerRef.current = { worker, id };
        worker.postMessage(
          { type: 'init', id, canvas: offscreen, settings, interval: 1000 / fps - 1, speed, ...size },
          [offscreen],
        );
      } else {
        worker.postMessage({ type: 'settings', id: workerRef.current.id, settings, interval: 1000 / fps - 1, speed });
        worker.postMessage({ type: 'size', id: workerRef.current.id, ...size });
      }

      const { id } = workerRef.current;

      const observer = new IntersectionObserver(([entry]) => {
        worker.postMessage({ type: 'visible', id, visible: entry.isIntersecting });
      }, { threshold: 0 });
      observer.observe(canvas);

      const resizeObserver = new ResizeObserver(() => worker.postMessage({ type: 'size', id, ...measure() }));
      resizeObserver.observe(canvas);

      let shiftFrame: number | undefined;
      if (parallax !== 0) {
        const trackShift = () => {
          shiftFrame = window.requestAnimationFrame(trackShift);
          worker.postMessage({ type: 'shift', id, shift: measureShift() });
        };
        shiftFrame = window.requestAnimationFrame(trackShift);
      }

      return () => {
        observer.disconnect();
        resizeObserver.disconnect();
        if (shiftFrame !== undefined) window.cancelAnimationFrame(shiftFrame);
      };
    }

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const columnData = new Float64Array(slotsFor(scene));
    const frame: FieldFrame = { columns: 0, rows: 0, shift: 0, pointerX: 0.5, pointerY: 0.5, pointerStrength: 0 };
    let image: ImageData | undefined;
    let animationFrame: number | undefined;
    let visible = true;
    let lastDraw = 0;

    const resize = () => {
      const size = measure();
      if (size.columns === frame.columns && size.rows === frame.rows && image) return;
      frame.columns = size.columns;
      frame.rows = size.rows;
      canvas.width = size.columns;
      canvas.height = size.rows;
      image = context.createImageData(size.columns, size.rows);
    };

    const draw = (time: number) => {
      if (!image) return;
      frame.shift = measureShift();
      frame.pointerX = pointerRef.current.x;
      frame.pointerY = pointerRef.current.y;
      frame.pointerStrength = pointerRef.current.strength;
      renderFrame(image.data, settings, frame, columnData, time);
      context.putImageData(image, 0, 0);
    };

    const loop = (now: number) => {
      animationFrame = window.requestAnimationFrame(loop);
      if (!visible || now - lastDraw < 1000 / fps - 1) return;
      lastDraw = now;
      pointerRef.current.strength *= 0.9;
      draw((now / 1000) * speed);
    };

    resize();

    if (shouldReduceMotion) {
      draw(0);
    } else {
      animationFrame = window.requestAnimationFrame(loop);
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
      if (animationFrame !== undefined) window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [fps, levels, palette, parallax, pixelSize, scale, scene, shouldReduceMotion, speed, theme]);

  const trackPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || shouldReduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    pointerRef.current = { x, y, strength: 0.55 };
    workerRef.current?.worker.postMessage({ type: 'pointer', id: workerRef.current.id, x, y, strength: 0.55 });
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
