import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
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
  onFirstPointer?: () => void;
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
  onFirstPointer,
}: DitherFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workerRef = useRef<{ worker: Worker; id: number }>();
  const pointerRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const pointerTargetRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const lastPointerAtRef = useRef(0);
  const lastMoveAtRef = useRef(0);
  const interactedRef = useRef(false);
  const visibleRef = useRef(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const settings: FieldSettings = {
      scene,
      levels,
      scale,
      gain: 1,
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

      const syncVisible = () => {
        worker.postMessage({ type: 'visible', id, visible: visibleRef.current && !document.hidden });
      };
      const observer = new IntersectionObserver(([entry]) => {
        visibleRef.current = entry.isIntersecting;
        syncVisible();
      }, { threshold: 0 });
      observer.observe(canvas);
      document.addEventListener('visibilitychange', syncVisible);

      const resizeObserver = new ResizeObserver(() => worker.postMessage({ type: 'size', id, ...measure() }));
      resizeObserver.observe(canvas);

      let shiftFrame: number | undefined;
      if (parallax !== 0) {
        const trackShift = () => {
          shiftFrame = window.requestAnimationFrame(trackShift);
          if (visibleRef.current) {
            worker.postMessage({ type: 'shift', id, shift: measureShift() });
          }
        };
        shiftFrame = window.requestAnimationFrame(trackShift);
      }

      return () => {
        observer.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener('visibilitychange', syncVisible);
        if (shiftFrame !== undefined) window.cancelAnimationFrame(shiftFrame);
        worker.postMessage({ type: 'release', id });
        if (workerRef.current?.id === id) workerRef.current = undefined;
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
    let fieldTime = 0;
    let lastPaint = performance.now();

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
      const delta = (now - lastPaint) / 1000;
      lastPaint = now;
      const idleFactor = now - lastPointerAtRef.current < 1000 ? 1 : 0.35;
      fieldTime += delta * speed * idleFactor;
      pointerRef.current.strength *= 0.9;
      if (pointerRef.current.strength < 0.01) pointerRef.current.strength = 0;
      draw(fieldTime);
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
  }, [fps, levels, palette, parallax, pixelSize, scale, scene, shouldReduceMotion, speed]);

  const trackPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || shouldReduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const now = performance.now();
    const previous = pointerTargetRef.current;
    const deltaSeconds = Math.max(1, now - lastMoveAtRef.current) / 1000;
    const velocity = Math.sqrt((x - previous.x) ** 2 + (y - previous.y) ** 2) / deltaSeconds;
    const targetStrength = Math.min(0.8, Math.max(0.2, 0.2 + velocity * 0.25));
    pointerTargetRef.current = { x, y, strength: targetStrength };
    lastMoveAtRef.current = now;
    lastPointerAtRef.current = now;
    if (!interactedRef.current) {
      interactedRef.current = true;
      onFirstPointer?.();
    }
    const current = pointerRef.current;
    current.x += (x - current.x) * 0.35;
    current.y += (y - current.y) * 0.35;
    current.strength += (targetStrength - current.strength) * 0.5;
    if (workerRef.current) {
      workerRef.current.worker.postMessage({
        type: 'pointer',
        id: workerRef.current.id,
        x: current.x,
        y: current.y,
        strength: current.strength,
      });
    }
  };

  const clearPointer = () => {
    pointerRef.current.strength = 0;
    pointerTargetRef.current = { ...pointerTargetRef.current, strength: 0 };
    lastPointerAtRef.current = 0;
    if (workerRef.current) {
      workerRef.current.worker.postMessage({
        type: 'pointer',
        id: workerRef.current.id,
        x: pointerRef.current.x,
        y: pointerRef.current.y,
        strength: 0,
      });
    }
  };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerMove={trackPointer}
      onPointerLeave={clearPointer}
      onPointerCancel={clearPointer}
      className={cn(
        'h-full w-full [image-rendering:pixelated]',
        interactive && 'cursor-crosshair [touch-action:pan-y]',
        className,
      )}
    />
  );
}
