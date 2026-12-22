import { extrasIn } from "./extras";
import type { Context2D, FontPair } from "./platform";
import type { Signature } from "./schema";
import type { TemplateId } from "./templates";
import { readableColors, type Colors } from "./templates/parts";

export type TextItem = {
  kind: "text";
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  size: number;
  color: string;
  bold: boolean;
};
export type FillItem = {
  kind: "fill";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  grow: "right" | "down";
};
export type PictureItem = { kind: "picture"; x: number; y: number; size: number };
export type LayoutItem = TextItem | FillItem | PictureItem;
/** Items are listed in the order they open. Sizes are in email pixels. */
export type Layout = { width: number; height: number; items: LayoutItem[] };

type Line = { text: string; size: number; color: string; bold?: boolean; top?: number };
type Block = { width: number; height: number; at: (x: number, y: number, centered?: boolean) => TextItem[] };
type Content = { colors: Colors; name: string; role: string[]; contacts: string[]; block: (lines: Line[]) => Block };

const MAX_TEXT_WIDTH = 320;
const LINE_HEIGHT = 1.45;
const PAD = 12;
const IMAGE = 96;
const SMALL_IMAGE = 60;
const LARGE_IMAGE = 112;

export function textFont(fonts: FontPair, size: number, bold: boolean): string {
  return `${size}px ${bold ? fonts.bold : fonts.regular}`;
}

/** Breaks at spaces. A single word that is still too wide is made smaller instead of cut. */
function wrap(ctx: Context2D, fonts: FontPair, line: Line): Line[] {
  ctx.font = textFont(fonts, line.size, line.bold ?? false);
  const width = (text: string) => ctx.measureText(text).width;
  const rows: string[] = [];
  for (const word of line.text.split(/\s+/)) {
    const joined = rows.length > 0 ? `${rows[rows.length - 1]} ${word}` : word;
    if (rows.length > 0 && width(joined) <= MAX_TEXT_WIDTH) rows[rows.length - 1] = joined;
    else rows.push(word);
  }
  return rows.map((text, i) => ({
    ...line,
    text,
    size: line.size * Math.min(1, MAX_TEXT_WIDTH / width(text)),
    top: i === 0 ? line.top : 0,
  }));
}

function makeBlock(ctx: Context2D, fonts: FontPair, lines: Line[]): Block {
  let height = 0;
  const placed = lines
    .flatMap((line) => wrap(ctx, fonts, line))
    .map((line) => {
      const bold = line.bold ?? false;
      ctx.font = textFont(fonts, line.size, bold);
      const lineHeight = Math.round(line.size * LINE_HEIGHT);
      const y = height + (line.top ?? 0);
      height = y + lineHeight;
      return { ...line, bold, y, height: lineHeight, width: Math.ceil(ctx.measureText(line.text).width) + 2 };
    });
  const width = Math.max(0, ...placed.map((line) => line.width));
  return {
    width,
    height,
    at: (x, y, centered = false) =>
      placed.map((line) => ({
        kind: "text",
        text: line.text,
        size: line.size,
        color: line.color,
        bold: line.bold,
        width: line.width,
        height: line.height,
        x: centered ? x + (width - line.width) / 2 : x,
        y: y + line.y,
      })),
  };
}

const headingLines = ({ name, role, colors }: Content): Line[] => [
  { text: name, size: 18, color: colors.text, bold: true },
  ...role.map((text) => ({ text, size: 13, color: colors.muted })),
];
const contactLines = ({ contacts, colors }: Content): Line[] =>
  contacts.map((text, i) => ({ text, size: 13, color: colors.text, top: i === 0 ? 6 : 0 }));

function beside(content: Content, bar: boolean): Layout {
  const text = content.block([...headingLines(content), ...contactLines(content)]);
  const height = Math.max(IMAGE, text.height);
  const textX = PAD + IMAGE + (bar ? 39 : 16);
  const divider: FillItem = {
    kind: "fill",
    x: PAD + IMAGE + 18,
    y: PAD,
    width: 3,
    height,
    color: content.colors.fill,
    grow: "down",
  };
  return {
    width: textX + text.width + PAD,
    height: height + PAD * 2,
    items: [
      { kind: "picture", x: PAD, y: PAD + (height - IMAGE) / 2, size: IMAGE },
      ...(bar ? [divider] : []),
      ...text.at(textX, PAD + (height - text.height) / 2),
    ],
  };
}

function mirror(content: Content): Layout {
  const text = content.block([...headingLines(content), ...contactLines(content)]);
  const height = Math.max(IMAGE, text.height);
  const imageX = PAD + text.width + 20;
  return {
    width: imageX + IMAGE + PAD,
    height: height + PAD * 2,
    items: [
      { kind: "picture", x: imageX, y: PAD + (height - IMAGE) / 2, size: IMAGE },
      ...text.at(PAD, PAD + (height - text.height) / 2),
    ],
  };
}

function stacked(content: Content): Layout {
  const text = content.block([...headingLines(content), ...contactLines(content)]);
  const inner = Math.max(LARGE_IMAGE, text.width);
  const textY = PAD + LARGE_IMAGE + 8;
  return {
    width: inner + PAD * 2,
    height: textY + text.height + PAD,
    items: [
      { kind: "picture", x: PAD + (inner - LARGE_IMAGE) / 2, y: PAD, size: LARGE_IMAGE },
      ...text.at(PAD + (inner - text.width) / 2, textY, true),
    ],
  };
}

function banner(content: Content): Layout {
  const { colors, name, role } = content;
  const title = content.block([
    { text: name, size: 20, color: colors.onFill, bold: true },
    ...role.map((text) => ({ text, size: 13, color: colors.onFill })),
  ]);
  const text = content.block(contactLines(content));
  const bandHeight = title.height + PAD * 2;
  const textX = 14 + IMAGE + 16;
  const width = Math.max(title.width + 28, textX + text.width + 14);
  const rowHeight = Math.max(IMAGE, text.height);
  return {
    width,
    height: bandHeight + rowHeight + PAD * 2,
    items: [
      { kind: "fill", x: 0, y: 0, width, height: bandHeight, color: colors.fill, grow: "right" },
      ...title.at(14, PAD),
      { kind: "picture", x: 14, y: bandHeight + PAD + (rowHeight - IMAGE) / 2, size: IMAGE },
      ...text.at(textX, bandHeight + PAD + (rowHeight - text.height) / 2),
    ],
  };
}

function compact(content: Content): Layout {
  const { colors, name, role, contacts } = content;
  const text = content.block([
    { text: name, size: 15, color: colors.text, bold: true },
    ...role.map((text) => ({ text, size: 12, color: colors.muted })),
    ...(contacts.length > 0 ? [{ text: contacts.join(" · "), size: 12, color: colors.text, top: 2 }] : []),
  ]);
  const height = Math.max(SMALL_IMAGE, text.height);
  const textX = 8 + SMALL_IMAGE + 12;
  return {
    width: textX + text.width + 8,
    height: height + 16,
    items: [
      { kind: "picture", x: 8, y: 8 + (height - SMALL_IMAGE) / 2, size: SMALL_IMAGE },
      ...text.at(textX, 8 + (height - text.height) / 2),
    ],
  };
}

const LAYOUTS: Record<TemplateId, (content: Content) => Layout> = {
  card: (content) => beside(content, false),
  divider: (content) => beside(content, true),
  mirror,
  stacked,
  banner,
  compact,
};

export function layoutSignature(ctx: Context2D, signature: Signature, fonts: FontPair): Layout {
  const { name, title, company, email, phone, address } = signature.identity;
  const layout = LAYOUTS[signature.design.template]({
    colors: readableColors(signature).colors,
    name,
    role: [[title, company].filter(Boolean).join(", "), ...extrasIn(signature, "role")].filter(Boolean),
    contacts: [email, phone, address, ...extrasIn(signature, "contact")].filter((value) => value !== undefined),
    block: (lines) => makeBlock(ctx, fonts, lines),
  });
  return { ...layout, width: Math.ceil(layout.width), height: Math.ceil(layout.height) };
}
