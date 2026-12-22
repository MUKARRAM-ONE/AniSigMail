import { ensureContrast, mix, readableOn } from "../color";
import { normalizeWebUrl } from "../links";
import { extrasIn } from "../extras";
import type { Signature } from "../schema";

const FONT_STACKS = {
  sans: "Arial,Helvetica,sans-serif",
  serif: "Georgia,'Times New Roman',serif",
  mono: "'Courier New',Courier,monospace",
} as const;
const SEPARATOR = " &middot; ";
/** A text symbol, so email apps that block pictures still show it. */
const GLOBE = "🌐";
const MUTED_AMOUNT = 0.25;
const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export type Colors = { accent: string; text: string; muted: string; fill: string; onFill: string; background: string };
export type Align = "left" | "center";

/** Everything a template arranges. Empty strings mean the person left that detail out. */
export type Parts = {
  colors: Colors;
  name: string;
  role: string;
  /** Extra text shown under the job title. */
  underRole: string[];
  /** Extra text shown after everything else. */
  ending: string[];
  contacts: string[];
  /** Website and social links, each shown as a short name with its address on hover. */
  socials: string;
  /** The same with email and phone, for when those are inside the picture. */
  quickLinks: string;
  button: string;
  image: (size: number) => string;
  /** One line of a text block. */
  line: (content: string, options?: LineOptions) => string;
};
export type LineOptions = { size?: number; color?: string; bold?: boolean; top?: number; align?: Align };

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ESCAPES[character]);
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const link = (href: string, label: string, color: string, hover = "") =>
  `<a href="${escapeHtml(href)}"${hover ? ` title="${escapeHtml(hover)}"` : ""} style="color:${color};text-decoration:none;">${escapeHtml(label)}</a>`;

/** The "(0)" in "+44 (0)20" is only dialled inside the country, so it is left out. */
function phoneHref(phone: string): string {
  const international = phone.startsWith("+");
  const dialled = international ? phone.replace(/\(0\)/g, "") : phone;
  return `tel:${international ? "+" : ""}${dialled.replace(/\D/g, "")}`;
}

export function table(content: string, attributes = ""): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${attributes}>${content}</table>`;
}

export const cell = (content: string, style: string, attributes = "") =>
  `<td valign="top"${attributes} style="${style}">${content}</td>`;

export function readableColors({ design }: Signature): { colors: Colors; warnings: string[] } {
  const accent = ensureContrast(design.accent, design.background);
  const text = ensureContrast(design.text, design.background);
  const muted = ensureContrast(mix(text.color, design.background, MUTED_AMOUNT), design.background);
  return {
    colors: {
      accent: accent.color,
      text: text.color,
      muted: muted.color,
      fill: design.accent,
      onFill: readableOn(design.accent),
      background: design.background,
    },
    warnings: [
      accent.adjusted && `The accent color ${design.accent} is hard to read as text, so links use ${accent.color}.`,
      text.adjusted && `The text color ${design.text} is hard to read, so text uses ${text.color}.`,
    ].filter((warning) => warning !== false),
  };
}

export function buildParts(signature: Signature, colors: Colors, gifSrc: string): Parts {
  const { identity, cta, socials, design } = signature;
  const { name, title, company, email, phone, website, address } = identity;
  const font = `font-family:${FONT_STACKS[design.font]};`;
  const line: Parts["line"] = (content, { size = 13, color = colors.muted, bold, top = 0, align = "left" } = {}) =>
    `<tr><td dir="auto"${align === "center" ? ' align="center"' : ""} style="${font}font-size:${size}px;line-height:${Math.round(size * 1.45)}px;${bold ? "font-weight:bold;" : ""}color:${color};${top ? `padding-top:${top}px;` : ""}word-break:break-word;">${content}</td></tr>`;
  const names = [
    ...(website ? [link(normalizeWebUrl(website) ?? "", `${GLOBE} Website`, colors.accent, displayUrl(website))] : []),
    ...socials.map(({ url, network }) => link(url, network, colors.accent, displayUrl(url))),
  ];
  const reach = [
    ...(email ? [link(`mailto:${email}`, "Email", colors.accent, email)] : []),
    ...(phone ? [link(phoneHref(phone), "Call", colors.accent, phone)] : []),
  ];
  const buttonCell = cta && cell(link(cta.url, cta.label, colors.onFill, displayUrl(cta.url)), `${font}font-size:13px;line-height:18px;font-weight:bold;padding:7px 14px;`, ` bgcolor="${colors.fill}"`);
  return {
    colors,
    line,
    name: escapeHtml(name),
    role: [title, company].filter((part) => part !== undefined).map(escapeHtml).join(", "),
    contacts: [
      email && link(`mailto:${email}`, email, colors.accent),
      phone && link(phoneHref(phone), phone, colors.text),
      address && escapeHtml(address),
      ...extrasIn(signature, "contact").map(escapeHtml),
    ].filter((contact): contact is string => Boolean(contact)),
    underRole: extrasIn(signature, "role").map(escapeHtml),
    ending: extrasIn(signature, "end").map(escapeHtml),
    socials: names.join(SEPARATOR),
    quickLinks: [...reach, ...names].join(SEPARATOR),
    button: buttonCell ? table(`<tr>${buttonCell}</tr>`) : "",
    image: (size) =>
      `<img src="${escapeHtml(gifSrc)}" width="${size}" height="${size}" alt="${escapeHtml(name)}" border="0" style="display:block;">`,
  };
}
