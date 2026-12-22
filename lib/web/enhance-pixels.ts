/** Pixel math for the picture enhancer. Pictures are RGBA bytes, and the model wants one plane per color from 0 to 1. */
export type Pixels = { data: Uint8ClampedArray<ArrayBuffer>; width: number; height: number };

/** Time grows with the area. This keeps an ordinary computer to a few seconds, at the size a signature shows. */
const MAX_AREA = 224 * 224;
const CHANNELS = 3;

export function modelSize(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, Math.sqrt(MAX_AREA / (width * height)));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function hasTransparency({ data }: Pixels): boolean {
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

export function toPlanes({ data, width, height }: Pixels): Float32Array {
  const area = width * height;
  const planes = new Float32Array(area * CHANNELS);
  for (let i = 0; i < area; i++) {
    for (let channel = 0; channel < CHANNELS; channel++) planes[channel * area + i] = data[i * 4 + channel] / 255;
  }
  return planes;
}

export function fromPlanes(planes: Float32Array, width: number, height: number): Pixels {
  const area = width * height;
  const data = new Uint8ClampedArray(area * 4).fill(255);
  for (let i = 0; i < area; i++) {
    for (let channel = 0; channel < CHANNELS; channel++) data[i * 4 + channel] = planes[channel * area + i] * 255;
  }
  return { data, width, height };
}

/** Shows how solid each pixel is as a gray picture, so the model can sharpen the outline of a cut-out logo. */
export function alphaAsGray({ data, width, height }: Pixels): Pixels {
  const gray = new Uint8ClampedArray(data.length).fill(255);
  for (let i = 0; i < data.length; i += 4) gray.fill(data[i + 3], i, i + 3);
  return { data: gray, width, height };
}

export function withAlpha({ data, width, height }: Pixels, gray: Pixels): Pixels {
  const merged = new Uint8ClampedArray(data);
  for (let i = 0; i < merged.length; i += 4) merged[i + 3] = gray.data[i];
  return { data: merged, width, height };
}

/** Adds back the difference between two small versions of a picture, both already stretched to its size. */
export function shiftColors({ data, width, height }: Pixels, wanted: Pixels, actual: Pixels): Pixels {
  const shifted = new Uint8ClampedArray(data);
  for (let i = 0; i < shifted.length; i++) {
    if (i % 4 < CHANNELS) shifted[i] = data[i] + wanted.data[i] - actual.data[i];
  }
  return { data: shifted, width, height };
}
