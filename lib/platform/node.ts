import { createCanvas, GlobalFonts, loadImage, type Canvas } from "@napi-rs/canvas";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Context2D, LoadedImage, Platform } from "../engine/platform";
import { FONT_STYLES, FONT_WEIGHTS, fontFamily, SIGNATURE_FONTS } from "./fonts";

const TIMEOUT_MS = 15_000;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const TOO_LARGE = "the image is larger than 10 MB";
const NOT_SHARED = 'the link does not open as an image. In Google Drive, share the file as "Anyone with the link"';

/** Stops reading at the limit, because the size a server declares can be missing or wrong. */
async function readLimited(response: Response): Promise<Buffer> {
  if (!response.body) return Buffer.alloc(0);
  const body = response.body as unknown as AsyncIterable<Uint8Array>;
  const chunks: Uint8Array[] = [];
  let total = 0;
  for await (const chunk of body) {
    total += chunk.length;
    if (total > MAX_IMAGE_BYTES) throw new Error(TOO_LARGE);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Downloads a public image, explaining the likely sharing mistake when it is not one. */
export async function fetchImage(url: string, requiredType = "image/"): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) {
    await response.body?.cancel();
    throw new Error(NOT_SHARED);
  }
  if (!type.startsWith(requiredType)) {
    await response.body?.cancel();
    throw new Error(`the link opens a different kind of image (${type}). Link to the GIF itself`);
  }
  if (Number(response.headers.get("content-length")) > MAX_IMAGE_BYTES) {
    await response.body?.cancel();
    throw new Error(TOO_LARGE);
  }
  return readLimited(response);
}

async function load(source: string): Promise<LoadedImage> {
  const bytes = source.startsWith("data:")
    ? Buffer.from(source.slice(source.indexOf(",") + 1), "base64")
    : await fetchImage(source);
  const image = await loadImage(bytes);
  return {
    width: image.width,
    height: image.height,
    draw: (ctx, ...box) => (ctx as unknown as ReturnType<Canvas["getContext"]>).drawImage(image, ...box),
  };
}

export type NodePlatform = Omit<Platform, "createCanvas"> & {
  createCanvas(width: number, height: number): Omit<Canvas, "getContext"> & { getContext(type: "2d"): Context2D };
};

/** The packaged skill carries its own fonts; in this repository they come from the installed packages. */
function fontFile(style: string, weight: number): string {
  const packaged = fileURLToPath(new URL(`../fonts/plex-${style}-${weight}.woff2`, import.meta.url));
  if (existsSync(packaged)) return packaged;
  const installed = `@fontsource/ibm-plex-${style}/files/ibm-plex-${style}-latin-${weight}-normal.woff2`;
  return fileURLToPath(import.meta.resolve(installed));
}

export function nodePlatform(): NodePlatform {
  for (const style of FONT_STYLES) {
    for (const weight of FONT_WEIGHTS) {
      if (GlobalFonts.has(fontFamily(style, weight))) continue;
      const registered = GlobalFonts.registerFromPath(fontFile(style, weight), fontFamily(style, weight));
      if (!registered) throw new Error("A bundled font could not be loaded. Run bun install again.");
    }
  }
  return {
    fonts: SIGNATURE_FONTS,
    createCanvas: (width, height) => createCanvas(width, height) as ReturnType<NodePlatform["createCanvas"]>,
    loadImage: load,
  };
}
