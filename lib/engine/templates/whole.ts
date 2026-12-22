import { ending } from ".";
import { extrasIn } from "../extras";
import type { Signature } from "../schema";
import { buildParts, cell, escapeHtml, table, type Colors } from "./parts";

export type GifSize = { width: number; height: number };

/** The moving picture of the signature, with real links underneath because a GIF cannot hold any. */
export function buildWhole(signature: Signature, colors: Colors, gifSrc: string, size?: GifSize): string {
  const { name, title, company, email, phone, address } = signature.identity;
  const { template, background } = signature.design;
  const parts = buildParts(signature, colors, gifSrc);
  const { line, quickLinks, button } = parts;
  const centered = template === "stacked";
  const align = centered ? "center" : "left";
  const alignment = centered ? ' align="center"' : "";
  const alt = [name, title, company, ...extrasIn(signature, "role"), email, phone, address, ...extrasIn(signature, "contact")].filter(Boolean).join(", ");
  const dimensions = size ? ` width="${size.width}" height="${size.height}"` : "";
  const style = `display:block;max-width:100%;height:auto;${centered ? "margin:0 auto;" : ""}`;
  const image = `<img src="${escapeHtml(gifSrc)}"${dimensions} alt="${escapeHtml(alt)}" border="0" style="${style}">`;
  const links = table(
    (quickLinks ? line(quickLinks, { align }) : "") +
      (button ? line(button.replace("<table", `<table${alignment}`), { top: 8, align }) : "") +
      ending(parts, align),
    alignment,
  );
  return table(
    `<tr>${cell(image, "padding:0;", alignment)}</tr><tr>${cell(links, "padding:0 12px 12px;", alignment)}</tr>`,
    ` bgcolor="${background}" style="border-collapse:collapse;"`,
  );
}
