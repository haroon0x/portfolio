export type DitherScene = 'plasma' | 'stars' | 'bloom' | 'terrain';
export type DitherPalette = 'accent' | 'spectrum' | 'mono';

export interface FieldSettings {
  scene: DitherScene;
  levels: number;
  scale: number;
  gain: number;
  ramp: Uint8ClampedArray;
}

export interface FieldFrame {
  columns: number;
  rows: number;
  shift: number;
  pointerX: number;
  pointerY: number;
  pointerStrength: number;
}

const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value));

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

const hash = (x: number, y: number) => {
  let mixed = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
};

const ribbon = (x: number, y: number, time: number) => {
  const first = Math.sin(x * 4.3 + time) + Math.sin(y * 5.7 - time * 0.8);
  const second = Math.sin((x + y * 1.6) * 3.1 + time * 0.6);
  const third = Math.sin((x * 0.7 - y * 2.2) * 6.4 - time * 0.45);
  return (first + second + third * 0.6) * 0.24;
};

const plasmaAt = (input: number, y: number, time: number) => {
  const x = input + time * 0.42;
  const warp = ribbon(x, y, time);
  const warpedX = x + warp * 0.55;
  const warpedY = y + warp * 0.4;
  const swirl = Math.sin(Math.sqrt(warpedX * warpedX + warpedY * warpedY * 3.2) * 7.5 - time * 1.4);
  const field = ribbon(warpedX, warpedY, time * 0.7) * 1.2 + swirl * 0.55;
  const shaped = clamp(field * 0.5 + 0.5, 0, 1);
  return shaped * shaped * shaped * (1.5 - 0.5 * shaped);
};

const bloomAt = (x: number, y: number, time: number) => {
  const drift = x + time * 0.7;
  const scanX = drift * 3;
  const scanY = y * 3;
  const cellX = Math.floor(scanX);
  const cellY = Math.floor(scanY);
  const stepX = scanX - cellX > 0.5 ? 1 : -1;
  const stepY = scanY - cellY > 0.5 ? 1 : -1;
  let density = 0;

  for (let spanX = 0; spanX < 2; spanX += 1) {
    for (let spanY = 0; spanY < 2; spanY += 1) {
      const seedX = cellX + (spanX === 0 ? 0 : stepX);
      const seedY = cellY + (spanY === 0 ? 0 : stepY);
      const centreX = (seedX + hash(seedX, seedY)) / 3;
      const centreY = (seedY + hash(seedY + 7, seedX + 3)) / 3;
      const distanceX = drift - centreX;
      const distanceY = y - centreY;
      const spread = distanceX * distanceX + distanceY * distanceY;
      const petals = 0.055 + 0.05 * hash(seedX + 11, seedY + 23);
      if (spread > petals * petals * 2.2) continue;

      const ratio = distanceX * distanceX / (spread + 1e-6);
      const lobes = 1 - 0.28 * (2 * ratio - 1) * (4 * ratio - 3);
      const radius = Math.sqrt(spread) * lobes;
      if (radius < petals) density += 1 - radius / petals;
    }
  }

  const fromBand = (y - 0.5) * (y - 0.5) * 14;
  const band = 1 / (1 + fromBand + fromBand * fromBand * 0.5);
  return clamp(density * 0.9 * band + band * 0.16, 0, 1);
};

const starsAt = (x: number, y: number, time: number) => {
  const grid = 14;
  const drift = x - time * 0.16;
  const scanX = drift * grid;
  const scanY = y * grid;
  const cellX = Math.floor(scanX);
  const cellY = Math.floor(scanY);
  const stepX = scanX - cellX > 0.5 ? 1 : -1;
  const stepY = scanY - cellY > 0.5 ? 1 : -1;
  let light = 0;

  for (let spanX = 0; spanX < 2; spanX += 1) {
    for (let spanY = 0; spanY < 2; spanY += 1) {
      const seedX = cellX + (spanX === 0 ? 0 : stepX);
      const seedY = cellY + (spanY === 0 ? 0 : stepY);
      const seed = hash(seedX, seedY);
      if (seed < 0.72) continue;

      const centreX = (seedX + hash(seedX + 5, seedY)) / grid;
      const centreY = (seedY + hash(seedY + 19, seedX + 2)) / grid;
      const radius = (0.08 + 0.55 * (seed - 0.72) / 0.28) / grid;
      const offsetX = drift - centreX;
      const offsetY = y - centreY;
      const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
      if (distance > radius) continue;

      const twinkle = 0.6 + 0.4 * Math.sin(time * 1.6 + seed * 60);
      const spark = (1 - distance / radius) * twinkle;
      if (spark > light) light = spark;
    }
  }

  return light > 1 ? 1 : light;
};

const noise1 = (x: number, seed: number) => {
  const cell = Math.floor(x);
  const fraction = x - cell;
  const smooth = fraction * fraction * (3 - 2 * fraction);
  return hash(cell, seed) + (hash(cell + 1, seed) - hash(cell, seed)) * smooth;
};

const ridged = (x: number, seed: number) => {
  let sum = 0;
  let amplitude = 0.55;
  let frequency = 1;

  for (let octave = 0; octave < 4; octave += 1) {
    sum += amplitude * (1 - Math.abs(noise1(x * frequency, seed + octave) * 2 - 1));
    frequency *= 2.1;
    amplitude *= 0.5;
  }

  return sum;
};

const latticeBits = 7;
const latticeSize = 1 << latticeBits;
const latticeMask = latticeSize - 1;
const lattice = new Float32Array(latticeSize * latticeSize);

for (let row = 0; row < latticeSize; row += 1) {
  for (let column = 0; column < latticeSize; column += 1) {
    lattice[(row << latticeBits) + column] = hash(column, row);
  }
}

const latticeNoise = (x: number, y: number) => {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  const fractionX = x - cellX;
  const fractionY = y - cellY;
  const smoothX = fractionX * fractionX * (3 - 2 * fractionX);
  const smoothY = fractionY * fractionY * (3 - 2 * fractionY);
  const leftColumn = cellX & latticeMask;
  const rightColumn = (cellX + 1) & latticeMask;
  const topRow = (cellY & latticeMask) << latticeBits;
  const bottomRow = ((cellY + 1) & latticeMask) << latticeBits;
  const topLeft = lattice[topRow + leftColumn];
  const topRight = lattice[topRow + rightColumn];
  const bottomLeft = lattice[bottomRow + leftColumn];
  const bottomRight = lattice[bottomRow + rightColumn];
  const top = topLeft + (topRight - topLeft) * smoothX;
  const bottom = bottomLeft + (bottomRight - bottomLeft) * smoothX;
  return top + (bottom - top) * smoothY;
};

const rockGrain = (x: number, y: number, seed: number) => {
  const shiftX = x + seed * 37;
  const shiftY = y + seed * 17;
  return (latticeNoise(shiftX, shiftY) * 0.5 + latticeNoise(shiftX * 2.3, shiftY * 2.3) * 0.25) / 0.75;
};

const horizonLine = 0.38;
const terrainLayers = 4;

const terrainColumn = (x: number, time: number, out: Float64Array) => {
  for (let layer = 0; layer < terrainLayers; layer += 1) {
    const depth = layer / 3;
    const scan = x * (2.4 + depth * 3.6) + time * (0.07 + depth * 0.245) + layer * 31;
    out[layer] = horizonLine + depth * 0.26 - (0.07 + depth * 0.19) * ridged(scan, layer * 7);
    out[terrainLayers + layer] = ridged(scan + 0.05, layer * 7) - ridged(scan - 0.05, layer * 7);
  }
};

const terrainAt = (x: number, y: number, time: number, column: Float64Array) => {
  for (let layer = terrainLayers - 1; layer >= 0; layer -= 1) {
    const crest = column[layer];
    if (y < crest) continue;

    const depth = layer / 3;
    const into = (y - crest) / Math.max(0.02, 1 - crest);
    const rock = rockGrain(x * 26 + layer * 13, y * 26, layer + 2) - 0.5;
    const lit = clamp(0.34 + column[terrainLayers + layer] * 2.4 + rock * 1.1, 0, 1);
    const fall = 1 / (1 + into * 1.9);
    return clamp((1 - depth * 0.72) * (lit * 0.5 + fall * 0.5 + 0.2), 0, 1);
  }

  const sky = starsAt(x, y, time * 0.1) * 0.85;
  if (sky >= 0.3) return sky;

  const gap = (horizonLine - y) * 13;
  return Math.max(sky, 0.3 / (1 + gap + gap * gap * 0.5));
};

interface Scene {
  value: (x: number, y: number, time: number, column: Float64Array) => number;
  prepare?: (x: number, time: number, out: Float64Array) => void;
  slots?: number;
}

export const scenes: Record<DitherScene, Scene> = {
  plasma: { value: plasmaAt },
  bloom: { value: bloomAt },
  stars: { value: starsAt },
  terrain: { value: terrainAt, prepare: terrainColumn, slots: terrainLayers * 2 },
};

export function renderFrame(
  pixels: Uint8ClampedArray,
  settings: FieldSettings,
  frame: FieldFrame,
  columnData: Float64Array,
  time: number,
) {
  const { value: compute, prepare } = scenes[settings.scene];
  const { columns, rows, shift } = frame;
  const { levels, scale, gain, ramp } = settings;
  const aspect = columns / Math.max(1, rows);
  const top = levels - 1;
  const rowStride = columns * 4;
  const ripple = frame.pointerStrength > 0;
  const pointerX = frame.pointerX * aspect;

  for (let column = 0; column < columns; column += 1) {
    const x = (column / columns) * aspect * scale;
    const bayerColumn = column & 7;
    prepare?.(x, time, columnData);
    let offset = column * 4;

    for (let row = 0; row < rows; row += 1, offset += rowStride) {
      const y = (row / rows) * scale;
      let value = compute(x, y + shift, time, columnData);

      if (ripple) {
        const spanX = x - pointerX;
        const spanY = y - frame.pointerY;
        const distance = Math.sqrt(spanX * spanX + spanY * spanY);
        if (distance < 0.22) {
          const falloff = 1 - distance / 0.22;
          value += frame.pointerStrength * falloff * falloff * Math.cos(distance * 34 - time * 6) * 0.5;
        }
      }

      const scaled = value * gain;
      const quantised = (scaled > 1 ? 1 : scaled < 0 ? 0 : scaled) * top;
      const base = quantised | 0;
      const index = quantised - base > bayer8[(row & 7) * 8 + bayerColumn] && base < top ? base + 1 : base;
      const entry = index * 4;

      pixels[offset] = ramp[entry];
      pixels[offset + 1] = ramp[entry + 1];
      pixels[offset + 2] = ramp[entry + 2];
      pixels[offset + 3] = ramp[entry + 3];
    }
  }
}

export const slotsFor = (scene: DitherScene) => scenes[scene].slots ?? 1;
