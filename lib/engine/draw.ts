import type { AnimationState } from "./animations";
import { mix, readableOn } from "./color";
import { outline, type ShapeId } from "./outline";
import type { Context2D, LoadedImage } from "./platform";
import type { Signature } from "./schema";

const RING_WIDTH = 0.035;
const RING_GAP = 0.03;
const TRACK_TINT = 0.8;
const SPARK_SCALE = 1.1;
const LOGO_FILL = 0.92;
const BADGE_RADIUS = 0.17;
const BLINDS = 6;
const SHINE_ANGLE = 0.4;
const SHINE_BANDS = [0.5, 0.32, 0.16];
const SHINE_OPACITY = 0.22;
const FULL_TURN = Math.PI * 2;

export type Pictures = { photo: LoadedImage | null; logo: LoadedImage | null };
type Scene = { ctx: Context2D; center: number; signature: Signature; pictures: Pictures; fontFamily: string };

/** First letters of the first and last names, keeping emoji and accented letters whole. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const chosen = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return chosen
    .map((word) => segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? "")
    .join("")
    .toUpperCase();
}

function drawCentered(ctx: Context2D, image: LoadedImage, x: number, y: number, scale: number): void {
  const [width, height] = [image.width * scale, image.height * scale];
  image.draw(ctx, x - width / 2, y - height / 2, width, height);
}

/** Fits the whole logo, corners included, inside a circle. */
function drawLogo(ctx: Context2D, logo: LoadedImage, x: number, y: number, radius: number): void {
  drawCentered(ctx, logo, x, y, (radius * 2 * LOGO_FILL) / Math.hypot(logo.width, logo.height));
}

function drawInitials({ ctx, center, signature, fontFamily }: Scene, radius: number): void {
  const { accent } = signature.design;
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, center * 2, center * 2);
  ctx.fillStyle = readableOn(accent);
  ctx.font = `${Math.round(radius * 0.8)}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials(signature.identity.name), center, center + radius * 0.04);
}

function clipBlinds(ctx: Context2D, center: number, radius: number, revealed: number): void {
  const width = (radius * 2) / BLINDS;
  ctx.beginPath();
  for (let i = 0; i < BLINDS; i++) {
    ctx.rect(center - radius + i * width, center - radius, width * revealed, radius * 2);
  }
  ctx.clip();
}

function drawShine({ ctx, center }: Scene, radius: number, progress: number): void {
  ctx.save();
  ctx.translate(center - radius * 2 + progress * radius * 4, center);
  ctx.rotate(SHINE_ANGLE);
  ctx.globalAlpha = SHINE_OPACITY;
  ctx.fillStyle = "#ffffff";
  for (const band of SHINE_BANDS) ctx.fillRect((-band * radius) / 2, -radius * 2, band * radius, radius * 4);
  ctx.restore();
}

function drawPicture(scene: Scene, radius: number, state: AnimationState): void {
  const { ctx, center, signature, pictures } = scene;
  if (state.revealed === 0 || state.pictureWidth === 0) return;
  ctx.save();
  ctx.translate(center, center);
  ctx.scale(state.pictureScale * state.pictureWidth, state.pictureScale);
  ctx.translate(-center, -center);
  outline(signature.design.shape, center, radius).trace(ctx);
  ctx.clip();
  if (state.revealed < 1) clipBlinds(ctx, center, radius, state.revealed);

  if (pictures.photo) {
    const smallestSide = Math.min(pictures.photo.width, pictures.photo.height);
    drawCentered(ctx, pictures.photo, center, center, (radius * 2) / smallestSide);
  } else if (pictures.logo) {
    drawLogo(ctx, pictures.logo, center, center, radius);
  } else {
    drawInitials(scene, radius);
  }
  if (state.shine > 0) drawShine(scene, radius, state.shine);
  ctx.restore();
}

function drawRing({ ctx, center, signature }: Scene, radius: number, width: number, state: AnimationState): void {
  const { accent, background, shape } = signature.design;
  const path = outline(shape, center, radius);
  ctx.save();
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.strokeStyle = mix(accent, background, TRACK_TINT);
  path.trace(ctx);
  ctx.stroke();

  const drawn = state.ringEnd - state.ringStart;
  if (drawn > 0) {
    if (drawn < 1) {
      ctx.setLineDash([drawn * path.length, path.length]);
      ctx.lineDashOffset = -state.ringStart * path.length;
    }
    ctx.strokeStyle = accent;
    path.trace(ctx);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpark({ ctx, center, signature }: Scene, radius: number, width: number, state: AnimationState): void {
  const { accent, background, shape } = signature.design;
  const { x, y } = outline(shape, center, radius).at(state.sparkAt);
  ctx.save();
  ctx.globalAlpha = state.spark;
  for (const [color, size] of [[accent, SPARK_SCALE], [background, SPARK_SCALE / 2]] as const) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, width * size, 0, FULL_TURN);
    ctx.fill();
  }
  ctx.restore();
}

function drawRipple({ ctx, center, signature }: Scene, from: number, to: number, progress: number, shape: ShapeId): void {
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  ctx.lineWidth = center * RING_WIDTH;
  ctx.strokeStyle = signature.design.accent;
  outline(shape, center, from + (to - from) * progress).trace(ctx);
  ctx.stroke();
  ctx.restore();
}

/** A small logo in the corner when the photo takes the main place. */
function drawBadge({ ctx, center, signature }: Scene, logo: LoadedImage): void {
  const radius = center * 2 * BADGE_RADIUS;
  const position = center * 2 - radius;
  ctx.save();
  ctx.fillStyle = signature.design.background;
  ctx.beginPath();
  ctx.arc(position, position, radius, 0, FULL_TURN);
  ctx.fill();
  drawLogo(ctx, logo, position, position, radius);
  ctx.restore();
}

export function drawFrame(
  ctx: Context2D,
  size: number,
  signature: Signature,
  pictures: Pictures,
  fontFamily: string,
  state: AnimationState,
): void {
  const center = size / 2;
  const scene: Scene = { ctx, center, signature, pictures, fontFamily };
  const width = size * RING_WIDTH;
  const ringRadius = center - width * SPARK_SCALE;
  const pictureRadius = ringRadius - width / 2 - size * RING_GAP;

  ctx.fillStyle = signature.design.background;
  ctx.fillRect(0, 0, size, size);
  if (state.ripple > 0) {
    drawRipple(scene, pictureRadius * state.pictureScale, ringRadius, state.ripple, signature.design.shape);
  }
  drawPicture(scene, pictureRadius, state);
  drawRing(scene, ringRadius, width, state);
  if (state.spark > 0) drawSpark(scene, ringRadius, width, state);
  if (pictures.photo && pictures.logo) drawBadge(scene, pictures.logo);
}
