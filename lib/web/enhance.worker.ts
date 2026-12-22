import { env, InferenceSession, Tensor } from "onnxruntime-web/wasm";
import { alphaAsGray, fromPlanes, hasTransparency, modelSize, shiftColors, toPlanes, withAlpha, type Pixels } from "./enhance-pixels";

export type EnhanceRequest = { id: number; source: string; maxSide: number };
export type EnhanceResponse = { id: number; picture: Blob } | { id: number; error: string };

const MODEL = "/models/real-esrgan-general-x4v3.onnx";
/** The model drifts dark colors toward black. Matching averages over areas this wide keeps brand colors true. */
const COLOR_AREA = 4;
const QUALITY = 0.92;
const FAILED = "The picture could not be improved. Check your connection and try again.";

class PictureError extends Error {}

// More threads need page settings that would block pictures added by link.
env.wasm.numThreads = 1;

let session: Promise<InferenceSession> | undefined;
function loadModel(): Promise<InferenceSession> {
  session ??= InferenceSession.create(MODEL, { executionProviders: ["wasm"] }).catch((cause: unknown) => {
    session = undefined;
    throw cause;
  });
  return session;
}

type Source = OffscreenCanvas | ImageBitmap;
function resize(source: Source, width: number, height: number): OffscreenCanvas {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = context(canvas);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}

function context(canvas: OffscreenCanvas): OffscreenCanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new PictureError("This browser cannot improve pictures.");
  return ctx;
}

const read = (canvas: OffscreenCanvas): Pixels => context(canvas).getImageData(0, 0, canvas.width, canvas.height);
function paint({ data, width, height }: Pixels): OffscreenCanvas {
  const canvas = new OffscreenCanvas(width, height);
  context(canvas).putImageData(new ImageData(data, width, height), 0, 0);
  return canvas;
}

/** Spreads the colors at the edge of a cut-out into its empty parts, so no dark outline appears. */
function fillEmptyParts(picture: OffscreenCanvas): OffscreenCanvas {
  const { width, height } = picture;
  const filled = resize(picture, width, height);
  const ctx = context(filled);
  ctx.globalCompositeOperation = "destination-over";
  for (let size = 2; size < Math.max(width, height) * 2; size *= 2) {
    const small = resize(picture, Math.max(1, Math.round(width / size)), Math.max(1, Math.round(height / size)));
    ctx.drawImage(small, 0, 0, width, height);
  }
  return filled;
}

async function sharpen(pixels: Pixels): Promise<Pixels> {
  const model = await loadModel();
  const input = new Tensor("float32", toPlanes(pixels), [1, 3, pixels.height, pixels.width]);
  const output = (await model.run({ [model.inputNames[0]]: input }))[model.outputNames[0]];
  return fromPlanes(output.data as Float32Array, output.dims[3], output.dims[2]);
}

function keepColors(sharp: Pixels, original: OffscreenCanvas): Pixels {
  const width = Math.max(1, Math.round(original.width / COLOR_AREA));
  const height = Math.max(1, Math.round(original.height / COLOR_AREA));
  const average = (canvas: OffscreenCanvas) => read(resize(resize(canvas, width, height), sharp.width, sharp.height));
  return shiftColors(sharp, average(original), average(paint(sharp)));
}

async function open(source: string): Promise<ImageBitmap> {
  try {
    const response = await fetch(source);
    if (response.ok) return await createImageBitmap(await response.blob());
  } catch {
    // Falls through: a blocked, private or missing picture needs the same advice.
  }
  throw new PictureError("That picture could not be opened. Upload it from your device instead.");
}

async function enhance({ source, maxSide }: EnhanceRequest): Promise<Blob> {
  const bitmap = await open(source);
  const size = modelSize(bitmap.width, bitmap.height);
  const picture = resize(bitmap, size.width, size.height);
  bitmap.close();
  const pixels = read(picture);
  const cutOut = hasTransparency(pixels);
  const solid = cutOut ? fillEmptyParts(picture) : picture;
  const colors = keepColors(await sharpen(read(solid)), solid);
  const sharp = paint(cutOut ? withAlpha(colors, await sharpen(alphaAsGray(pixels))) : colors);
  const scale = Math.min(1, maxSide / Math.min(sharp.width, sharp.height));
  const result = resize(sharp, Math.round(sharp.width * scale), Math.round(sharp.height * scale));
  return result.convertToBlob({ type: "image/webp", quality: QUALITY });
}

// One at a time: a photo and a logo together would only slow each other down.
let queue: Promise<void> = Promise.resolve();
self.addEventListener("message", ({ data }: MessageEvent<EnhanceRequest>) => {
  const reply = (response: EnhanceResponse) => self.postMessage(response);
  queue = queue.then(async () => {
    try {
      reply({ id: data.id, picture: await enhance(data) });
    } catch (cause) {
      if (!(cause instanceof PictureError)) console.warn("Picture enhancer:", cause);
      reply({ id: data.id, error: cause instanceof PictureError ? cause.message : FAILED });
    }
  });
});
