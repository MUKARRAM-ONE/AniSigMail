import { GIFEncoder, nearestColorIndex, quantize, type Palette } from "gifenc";
import { ANIMATIONS, type AnimationState } from "./animations";
import { drawFrame, type Pictures } from "./draw";
import { drawSignature } from "./draw-signature";
import { closingSteps, openingSteps } from "./entrance";
import { fieldProblem } from "./errors";
import { layoutSignature } from "./layout";
import type { Context2D, LoadedImage, Platform } from "./platform";
import type { Signature } from "./schema";

/** Drawn at twice the shown size, so it stays sharp on high-density screens. */
const SCALE = 2;
const PICTURE_SIZE = 96;
export const GIF_PIXELS = PICTURE_SIZE * SCALE;

const MOVING_STEPS = 32;
const PICTURE_HOLD_MS = 2500;
const FIRST_HOLD_MS = 500;
const CLOSED_HOLD_MS = 150;
const FINISHED_HOLD_MS = 4000;
const FRAME_MS = { slow: 80, normal: 50, fast: 30 } as const;
/** One of the 256 GIF colors is kept for "same as the frame before". */
const MAX_COLORS = 255;
const PALETTE_SAMPLES = 4;
const LOOP_FOREVER = 0;
const PLAY_ONCE = -1;
const KEEP_PREVIOUS = 1;

export type Frame = { pixels: Uint8ClampedArray; delay: number; width: number; height: number };
/** Width and height are the size to show it at in an email. */
export type RenderedGif = { bytes: Uint8Array<ArrayBuffer>; width: number; height: number };

async function loadPicture(signature: Signature, field: "photo" | "logo", platform: Platform): Promise<LoadedImage | null> {
  const source = signature.images[field];
  if (!source) return null;
  try {
    return await platform.loadImage(source);
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : "it is not a readable image";
    throw fieldProblem(`images.${field}`, `could not be loaded: ${reason}`, cause);
  }
}

export async function loadPictures(signature: Signature, platform: Platform): Promise<Pictures> {
  const [photo, logo] = await Promise.all([
    loadPicture(signature, "photo", platform),
    loadPicture(signature, "logo", platform),
  ]);
  return { photo, logo };
}

function openCanvas(platform: Platform, width: number, height: number): Context2D {
  const ctx = platform.createCanvas(width, height).getContext("2d");
  if (!ctx) throw new Error("This device cannot draw images");
  return ctx;
}

/** Every moment of the picture animation, starting and ending on the finished look. */
function pictureStates({ design }: Signature): AnimationState[] {
  const steps = design.animation === "none" ? 0 : MOVING_STEPS;
  return Array.from({ length: steps + 1 }, (_, step) => ANIMATIONS[design.animation].state(steps ? step / steps : 0));
}

function pictureFrames(signature: Signature, pictures: Pictures, platform: Platform): Frame[] {
  const ctx = openCanvas(platform, GIF_PIXELS, GIF_PIXELS);
  return pictureStates(signature).map((state, step) => {
    drawFrame(ctx, GIF_PIXELS, signature, pictures, platform.fonts.sans.bold, state);
    return {
      pixels: ctx.getImageData(0, 0, GIF_PIXELS, GIF_PIXELS).data,
      delay: step === 0 ? PICTURE_HOLD_MS : FRAME_MS[signature.design.speed],
      width: GIF_PIXELS,
      height: GIF_PIXELS,
    };
  });
}

/** Finished look, close, open line by line, picture animation, then rest. */
function signatureFrames(signature: Signature, pictures: Pictures, platform: Platform): Frame[] {
  const { fonts } = platform;
  const layout = layoutSignature(openCanvas(platform, 1, 1), signature, fonts[signature.design.font]);
  const [width, height] = [layout.width * SCALE, layout.height * SCALE];
  const ctx = openCanvas(platform, width, height);
  ctx.scale(SCALE, SCALE);

  const count = layout.items.length;
  const complete = Array<number>(count).fill(1);
  const [finished, ...moving] = pictureStates(signature);
  const closing = closingSteps(count);
  const step = FRAME_MS[signature.design.speed];
  const moments = [
    { open: complete, state: finished, delay: FIRST_HOLD_MS },
    ...closing.map((open, i) => ({ open, state: finished, delay: i === closing.length - 1 ? CLOSED_HOLD_MS : step })),
    ...openingSteps(count).map((open) => ({ open, state: finished, delay: step })),
    ...moving.map((state) => ({ open: complete, state, delay: step })),
  ];
  return moments.map(({ open, state, delay }, i) => {
    drawSignature({ ctx, signature, pictures, fonts }, layout, open, state);
    return {
      pixels: ctx.getImageData(0, 0, width, height).data,
      delay: i === moments.length - 1 ? FINISHED_HOLD_MS : delay,
      width,
      height,
    };
  });
}

export async function renderFrames(signature: Signature, platform: Platform): Promise<Frame[]> {
  const pictures = await loadPictures(signature, platform);
  const render = signature.design.motion === "picture" ? pictureFrames : signatureFrames;
  return render(signature, pictures, platform);
}

/** One palette for every frame prevents colors from flickering. */
function sharedPalette(frames: Frame[]) {
  const every = Math.max(1, Math.floor(frames.length / PALETTE_SAMPLES));
  const samples = frames.filter((_, i) => i % every === 0);
  const length = samples[0].pixels.length;
  const combined = new Uint8Array(length * samples.length);
  samples.forEach((frame, i) => combined.set(frame.pixels, i * length));
  return quantize(combined, MAX_COLORS);
}

type Colored = { pixels: Uint32Array; colors: Uint8Array };

/**
 * Finds the palette color of every pixel. Most pixels match the frame before, so only changed ones
 * are looked up, and each color is looked up once for the whole GIF.
 */
function colorPicker(palette: Palette) {
  const known = new Int16Array(65536).fill(-1);
  return (pixels: Uint32Array, before: Colored | null): Uint8Array => {
    const colors = new Uint8Array(pixels.length);
    for (let i = 0; i < pixels.length; i++) {
      const pixel = pixels[i];
      if (before && pixel === before.pixels[i]) {
        colors[i] = before.colors[i];
        continue;
      }
      const key = ((pixel & 0xf8) << 8) | ((pixel & 0xfc00) >> 5) | ((pixel & 0xf80000) >> 19);
      if (known[key] < 0) {
        known[key] = nearestColorIndex(palette, [pixel & 255, (pixel >> 8) & 255, (pixel >> 16) & 255]);
      }
      colors[i] = known[key];
    }
    return colors;
  };
}

export async function renderGif(signature: Signature, platform: Platform): Promise<RenderedGif> {
  const frames = await renderFrames(signature, platform);
  const [{ width, height }] = frames;
  const palette = sharedPalette(frames);
  const unchanged = palette.length;
  const encoder = GIFEncoder();
  const repeat = signature.design.loop ? LOOP_FOREVER : PLAY_ONCE;
  const pickColors = colorPicker(palette);
  let previous: Colored | null = null;
  for (const frame of frames) {
    const { delay } = frame;
    const pixels = new Uint32Array(frame.pixels.buffer, frame.pixels.byteOffset, width * height);
    const before: Colored | null = previous;
    const colors = pickColors(pixels, before);
    const index = before ? colors.map((color, i) => (color === before.colors[i] ? unchanged : color)) : colors;
    encoder.writeFrame(index, width, height, {
      delay,
      dispose: KEEP_PREVIOUS,
      ...(before
        ? { transparent: true, transparentIndex: unchanged }
        : { palette: [...palette, [0, 0, 0]], repeat }),
    });
    previous = { pixels, colors };
  }
  encoder.finish();
  return { bytes: encoder.bytes(), width: width / SCALE, height: height / SCALE };
}
