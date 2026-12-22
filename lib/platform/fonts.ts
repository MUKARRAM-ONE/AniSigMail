import type { Platform } from "../engine/platform";

export const FONT_STYLES = ["sans", "serif", "mono"] as const;
export const FONT_WEIGHTS = [400, 600] as const;

/** Each weight is its own family, because the command-line canvas ignores weights within one family. */
export const fontFamily = (style: (typeof FONT_STYLES)[number], weight: (typeof FONT_WEIGHTS)[number]) =>
  `Signature ${style} ${weight}`;

const both = (style: (typeof FONT_STYLES)[number], fallback: string) => ({
  regular: `"${fontFamily(style, 400)}", ${fallback}`,
  bold: `"${fontFamily(style, 600)}", ${fallback}`,
});

export const SIGNATURE_FONTS: Platform["fonts"] = {
  sans: both("sans", "sans-serif"),
  serif: both("serif", "serif"),
  mono: both("mono", "monospace"),
};
