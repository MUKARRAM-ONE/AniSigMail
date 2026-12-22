import type { Signature } from "./schema";
import { TEMPLATES } from "./templates";
import { buildParts, readableColors } from "./templates/parts";
import { buildWhole, type GifSize } from "./templates/whole";

type HtmlOptions = { gifSrc: string; gifSize?: GifSize };

/** Builds table-based HTML with inline styles, the subset email clients agree on. */
export function buildSignatureHtml(signature: Signature, { gifSrc, gifSize }: HtmlOptions): { html: string; warnings: string[] } {
  const { colors, warnings } = readableColors(signature);
  const src = signature.hostedGifUrl ?? gifSrc;
  const { motion, template } = signature.design;
  if (motion === "signature") return { html: buildWhole(signature, colors, src, gifSize), warnings };
  return { html: TEMPLATES[template].build(buildParts(signature, colors, src)), warnings };
}
