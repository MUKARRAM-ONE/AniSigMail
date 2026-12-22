import type { Signature } from "../schema";
import { buildParts, cell, escapeHtml, table, type Colors } from "./parts";

export type GifSize = { width: number; height: number };

/** The moving picture of the signature, with real links underneath because a GIF cannot hold any. */
export function buildWhole(signature: Signature, colors: Colors, gifSrc: string, size?: GifSize): string {
  const { name, title, company, email, phone, address } = signature.identity;
  const { template, background } = signature.design;
  const { line, quickLinks, button } = buildParts(signature, colors, gifSrc);
  const centered = template === "stacked";
  const align = centered ? "center" : "left";
  const alignment = centered ? ' align="center"' : "";
  const alt = [name, title, company, email, phone, address].filter(Boolean).join(", ");
  const dimensions = size ? ` width="${size.width}" height="${size.height}"` : "";
  const style = `display:block;max-width:100%;height:auto;${centered ? "margin:0 auto;" : ""}`;
  const image = `<img src="${escapeHtml(gifSrc)}"${dimensions} alt="${escapeHtml(alt)}" border="0" style="${style}">`;
  const links = table(
    (quickLinks ? line(quickLinks, { align }) : "") +
      (button ? line(button.replace("<table", `<table${alignment}`), { top: 8, align }) : ""),
    alignment,
  );
  return table(
    `<tr>${cell(image, "padding:0;", alignment)}</tr><tr>${cell(links, "padding:0 12px 12px;", alignment)}</tr>`,
    ` bgcolor="${background}" style="border-collapse:collapse;"`,
  );
}
