import { renderFrame, slotsFor, type FieldFrame, type FieldSettings } from './ditherScenes';

interface WorkerField {
  context: OffscreenCanvasRenderingContext2D;
  canvas: OffscreenCanvas;
  settings: FieldSettings;
  frame: FieldFrame;
  columnData: Float64Array;
  image?: ImageData;
  interval: number;
  speed: number;
  visible: boolean;
  lastDraw: number;
  fieldTime: number;
  lastPaintAt: number;
  lastPointerAt: number;
}

type InboundMessage =
  | { type: 'init'; id: number; canvas: OffscreenCanvas; settings: FieldSettings; interval: number; speed: number; columns: number; rows: number }
  | { type: 'settings'; id: number; settings: FieldSettings; interval: number; speed: number }
  | { type: 'size'; id: number; columns: number; rows: number }
  | { type: 'shift'; id: number; shift: number }
  | { type: 'pointer'; id: number; x: number; y: number; strength: number }
  | { type: 'visible'; id: number; visible: boolean }
  | { type: 'release'; id: number };

const fields = new Map<number, WorkerField>();
let ticking = false;

const resize = (field: WorkerField, columns: number, rows: number) => {
  if (field.frame.columns === columns && field.frame.rows === rows && field.image) return;
  field.frame.columns = columns;
  field.frame.rows = rows;
  field.canvas.width = columns;
  field.canvas.height = rows;
  field.image = new ImageData(columns, rows);
};

const paint = (field: WorkerField, now: number) => {
  if (!field.image) return;
  field.lastDraw = now;
  const delta = field.lastPaintAt > 0 ? (now - field.lastPaintAt) / 1000 : 0;
  field.lastPaintAt = now;
  const idleFactor = now - field.lastPointerAt < 1000 ? 1 : 0.35;
  field.fieldTime += delta * field.speed * idleFactor;
  renderFrame(field.image.data, field.settings, field.frame, field.columnData, field.fieldTime);
  field.context.putImageData(field.image, 0, 0);
};

const tick = () => {
  if (fields.size === 0) {
    ticking = false;
    return;
  }
  const now = performance.now();
  let active = false;

  fields.forEach((field) => {
    if (!field.visible) return;
    active = true;
    if (now - field.lastDraw < field.interval) return;
    field.frame.pointerStrength *= 0.9;
    if (field.frame.pointerStrength < 0.01) field.frame.pointerStrength = 0;
    paint(field, now);
  });

  if (!active) {
    ticking = false;
    return;
  }
  setTimeout(tick, 8);
};

self.onmessage = ({ data }: MessageEvent<InboundMessage>) => {
  if (data.type === 'init') {
    const context = data.canvas.getContext('2d', { alpha: true });
    if (!context) return;

    const field: WorkerField = {
      canvas: data.canvas,
      context,
      settings: data.settings,
      frame: { columns: 0, rows: 0, shift: 0, pointerX: 0.5, pointerY: 0.5, pointerStrength: 0 },
      columnData: new Float64Array(slotsFor(data.settings.scene)),
      interval: data.interval,
      speed: data.speed,
      visible: false,
      lastDraw: 0,
      fieldTime: 0,
      lastPaintAt: 0,
      lastPointerAt: 0,
    };

    fields.set(data.id, field);
    resize(field, data.columns, data.rows);
    return;
  }

  const field = fields.get(data.id);
  if (!field) return;

  switch (data.type) {
    case 'settings':
      field.settings = data.settings;
      field.interval = data.interval;
      field.speed = data.speed;
      field.columnData = new Float64Array(slotsFor(data.settings.scene));
      if (field.visible) paint(field, performance.now());
      break;
    case 'size':
      resize(field, data.columns, data.rows);
      if (field.visible) paint(field, performance.now());
      break;
    case 'shift':
      field.frame.shift = data.shift;
      break;
    case 'pointer':
      field.frame.pointerX = data.x;
      field.frame.pointerY = data.y;
      field.frame.pointerStrength = data.strength;
      field.lastPointerAt = performance.now();
      break;
    case 'visible':
      field.visible = data.visible;
      if (data.visible && !ticking) {
        ticking = true;
        tick();
      }
      break;
    case 'release':
      fields.delete(data.id);
      break;
  }
};
