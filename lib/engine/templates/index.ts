import { cell, table, type Align, type Parts } from "./parts";

export const TEMPLATE_IDS = ["card", "divider", "mirror", "stacked", "banner", "compact"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];
type Template = { label: string; build: (parts: Parts) => string };

const IMAGE = 96;
const SMALL_IMAGE = 60;
const LARGE_IMAGE = 112;

const page = ({ colors }: Parts, rows: string) =>
  table(rows, ` bgcolor="${colors.background}" style="border-collapse:collapse;"`);

function heading(parts: Parts, align: Align = "left"): string {
  const { line, name, role, underRole, colors } = parts;
  const under = [role, ...underRole].filter(Boolean).map((text) => line(text, { align }));
  return line(name, { size: 18, color: colors.text, bold: true, align }) + under.join("");
}

export const ending = ({ line, ending: texts }: Parts, align: Align = "left") =>
  texts.map((text, i) => line(text, { size: 12, top: i === 0 ? 8 : 0, align })).join("");

/** A button sits in its own table, which needs its own alignment to center in Outlook. */
function actions(parts: Parts, align: Align = "left"): string {
  const { line, socials, button } = parts;
  const centered = align === "center" ? button.replace("<table", '<table align="center"') : button;
  return (socials ? line(socials, { top: 6, align }) : "") + (button ? line(centered, { top: 10, align }) : "") + ending(parts, align);
}

function contacts({ line, contacts: items }: Parts, align: Align = "left"): string {
  return items.map((item, i) => line(item, { top: i === 0 ? 6 : 0, align })).join("");
}

const details = (parts: Parts) => table(heading(parts) + contacts(parts) + actions(parts));

function card(parts: Parts): string {
  const image = cell(parts.image(IMAGE), "padding:12px 16px 12px 12px;");
  return page(parts, `<tr>${image}${cell(details(parts), "padding:12px 12px 12px 0;")}</tr>`);
}

function divider(parts: Parts): string {
  const image = cell(parts.image(IMAGE), "padding:12px 18px 12px 12px;");
  const text = cell(details(parts), `padding:12px 12px 12px 18px;border-left:3px solid ${parts.colors.fill};`);
  return page(parts, `<tr>${image}${text}</tr>`);
}

function mirror(parts: Parts): string {
  const text = cell(details(parts), "padding:12px 20px 12px 12px;");
  return page(parts, `<tr>${text}${cell(parts.image(IMAGE), "padding:12px 12px 12px 0;")}</tr>`);
}

function stacked(parts: Parts): string {
  const image = parts.image(LARGE_IMAGE).replace("display:block;", "display:block;margin:0 auto;");
  const text = table(heading(parts, "center") + contacts(parts, "center") + actions(parts, "center"), ' align="center"');
  return page(
    parts,
    `<tr>${cell(image, "padding:12px 12px 8px;", ' align="center"')}</tr><tr>${cell(text, "padding:0 12px 12px;", ' align="center"')}</tr>`,
  );
}

function banner(parts: Parts): string {
  const { line, name, role, underRole, colors } = parts;
  const under = [role, ...underRole].filter(Boolean).map((text) => line(text, { color: colors.onFill }));
  const title = table(line(name, { size: 20, color: colors.onFill, bold: true }) + under.join(""));
  const image = cell(parts.image(IMAGE), "padding:12px 16px 12px 14px;");
  const text = cell(table(contacts(parts) + actions(parts)), "padding:8px 14px 12px 0;");
  return page(
    parts,
    `<tr>${cell(title, "padding:12px 14px;", ` colspan="2" bgcolor="${colors.fill}"`)}</tr><tr>${image}${text}</tr>`,
  );
}

function compact(parts: Parts): string {
  const { line, name, role, colors, socials, button } = parts;
  const title = `<b style="color:${colors.text};">${name}</b>${role ? `, ${role}` : ""}`;
  const text = table(
    line(title, { size: 14 }) +
      parts.underRole.map((text) => line(text, { size: 12 })).join("") +
      (parts.contacts.length > 0 ? line(parts.contacts.join(" &middot; "), { size: 12, top: 2 }) : "") +
      (socials ? line(socials, { size: 12, top: 2 }) : "") +
      (button ? line(button, { top: 8 }) : "") +
      ending(parts),
  );
  return page(
    parts,
    `<tr>${cell(parts.image(SMALL_IMAGE), "padding:8px 12px 8px 8px;")}${cell(text, "padding:8px 8px 8px 0;")}</tr>`,
  );
}

export const TEMPLATES: Record<TemplateId, Template> = {
  card: { label: "Card", build: card },
  divider: { label: "Divider", build: divider },
  mirror: { label: "Mirror", build: mirror },
  stacked: { label: "Stacked", build: stacked },
  banner: { label: "Banner", build: banner },
  compact: { label: "Compact", build: compact },
};
