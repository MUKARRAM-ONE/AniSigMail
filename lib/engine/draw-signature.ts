import type { AnimationState } from "./animations";
import { drawFrame, type Pictures } from "./draw";
import type { EntranceId } from "./entrance";
import { textFont, type FillItem, type Layout, type PictureItem, type TextItem } from "./layout";
import type { Context2D, Platform } from "./platform";
import type { Signature } from "./schema";

const CARET_WIDTH = 2;

type Mover = (ctx: Context2D, item: TextItem, open: number) => void;

/** How the text of a line is placed inside its own box while it opens. */
const MOVERS: Record<Exclude<EntranceId, "type">, Mover> = {
  slide: (ctx, item, open) => ctx.translate(-(1 - open) * item.width, 0),
  right: (ctx, item, open) => ctx.translate((1 - open) * item.width, 0),
  rise: (ctx, item, open) => ctx.translate(0, (1 - open) * item.height),
  drop: (ctx, item, open) => ctx.translate(0, -(1 - open) * item.height),
  wipe: () => {},
  zoom: (ctx, item, open) => {
    ctx.translate((item.x + item.width / 2) * (1 - open), (item.y + item.height / 2) * (1 - open));
    ctx.scale(open, open);
  },
};

type Scene = { ctx: Context2D; signature: Signature; pictures: Pictures; fonts: Platform["fonts"] };

function writeText({ ctx, signature, fonts }: Scene, item: TextItem, text: string): number {
  ctx.font = textFont(fonts[signature.design.font], item.size, item.bold);
  ctx.fillStyle = item.color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, item.x, item.y + item.height / 2);
  return ctx.measureText(text).width;
}

function typeText(scene: Scene, item: TextItem, open: number): void {
  const segments = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(item.text);
  const letters = Array.from(segments, ({ segment }) => segment);
  const written = writeText(scene, item, letters.slice(0, Math.ceil(letters.length * open)).join(""));
  scene.ctx.fillRect(item.x + written + 1, item.y + 2, CARET_WIDTH, item.height - 4);
}

/** Text moves out from behind an invisible edge, which stays sharp in a GIF where fading would not. */
function drawText(scene: Scene, item: TextItem, open: number, entrance: EntranceId): void {
  if (open === 1) {
    writeText(scene, item, item.text);
    return;
  }
  if (entrance === "type") {
    typeText(scene, item, open);
    return;
  }
  const { ctx } = scene;
  ctx.save();
  ctx.beginPath();
  ctx.rect(item.x, item.y, entrance === "wipe" ? item.width * open : item.width, item.height);
  ctx.clip();
  MOVERS[entrance](ctx, item, open);
  writeText(scene, item, item.text);
  ctx.restore();
}

function drawFill({ ctx }: Scene, item: FillItem, open: number): void {
  const right = item.grow === "right";
  ctx.fillStyle = item.color;
  ctx.fillRect(item.x, item.y, right ? item.width * open : item.width, right ? item.height : item.height * open);
}

function drawPicture({ ctx, signature, pictures, fonts }: Scene, item: PictureItem, open: number, state: AnimationState): void {
  const inset = (item.size * (1 - open)) / 2;
  ctx.save();
  ctx.translate(item.x + inset, item.y + inset);
  if (open < 1) ctx.scale(open, open);
  drawFrame(ctx, item.size, signature, pictures, fonts.sans.bold, state);
  ctx.restore();
}

/** Draws one moment. `open` says how far each layout item has opened, from 0 to 1. */
export function drawSignature(scene: Scene, layout: Layout, open: number[], state: AnimationState): void {
  const { background, entrance } = scene.signature.design;
  scene.ctx.fillStyle = background;
  scene.ctx.fillRect(0, 0, layout.width, layout.height);
  layout.items.forEach((item, i) => {
    if (open[i] === 0) return;
    if (item.kind === "text") drawText(scene, item, open[i], entrance);
    else if (item.kind === "fill") drawFill(scene, item, open[i]);
    else drawPicture(scene, item, open[i], state);
  });
}
