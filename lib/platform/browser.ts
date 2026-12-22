import type { Context2D, LoadedImage, Platform } from "../engine/platform";
import { FONT_STYLES, FONT_WEIGHTS, fontFamily, SIGNATURE_FONTS } from "./fonts";

const TIMEOUT_MS = 15_000;

let fontReady: Promise<unknown> | undefined;

/** Works on the page and inside a worker, which keep their fonts in different places. */
export function loadSignatureFont(): Promise<unknown> {
  fontReady ??= (async () => {
    const scope = globalThis as unknown as { fonts?: FontFaceSet; document?: Document };
    const faces = FONT_STYLES.flatMap((style) =>
      FONT_WEIGHTS.map((weight) => new FontFace(fontFamily(style, weight), `url(/fonts/plex-${style}-${weight}.woff2)`)),
    );
    const loaded = await Promise.all(faces.map((face) => face.load()));
    loaded.forEach((face) => (scope.fonts ?? scope.document?.fonts)?.add(face));
  })();
  return fontReady;
}

async function download(source: string): Promise<Blob> {
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) return await response.blob();
  } catch {
    // Falls through: a blocked, private or missing image needs the same advice.
  }
  throw new Error('the link did not open. Share the file as "Anyone with the link", or upload it instead');
}

async function loadImage(source: string): Promise<LoadedImage> {
  const blob = await download(source);
  const bitmap = await createImageBitmap(blob).catch(() => {
    throw new Error("it is not an image this browser can read");
  });
  return {
    width: bitmap.width,
    height: bitmap.height,
    draw: (ctx, ...box) => (ctx as unknown as CanvasRenderingContext2D).drawImage(bitmap, ...box),
  };
}

export const browserPlatform: Platform = {
  fonts: SIGNATURE_FONTS,
  createCanvas: (width, height) => ({
    getContext: () =>
      new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true }) as unknown as Context2D | null,
  }),
  loadImage,
};
