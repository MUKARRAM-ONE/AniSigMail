/** Draws every signature on the home page with the real engine: a moving GIF and a still picture of each. */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import example from "../examples/signature.json";
import { ANIMATION_IDS } from "../lib/engine/animations";
import { ENTRANCE_IDS } from "../lib/engine/entrance";
import { renderGif } from "../lib/engine/gif";
import { parseSignature } from "../lib/engine/schema";
import { nodePlatform } from "../lib/platform/node";

const out = join(import.meta.dir, "../public/site");
const photo = `data:image/webp;base64,${Buffer.from(await Bun.file(join(out, "photo-after.webp")).arrayBuffer()).toString("base64")}`;
const florist = {
  identity: { name: "Iris Moreno", title: "Florist", company: "Moreno Flowers", email: "iris@example.com", phone: "+1 (555) 010-0142" },
  extras: [{ text: "Open Tuesday to Sunday", place: "contact" }],
  images: { photo },
};
const person = (name: string, title: string, company: string, phone: string) => ({
  identity: { name, title, company, email: `${name.split(" ")[0].toLowerCase()}@example.com`, phone },
});

const pictures: Record<string, object> = {
  hero: example,
  ...Object.fromEntries(ENTRANCE_IDS.map((entrance) => [`open-${entrance}`, { ...florist, design: { template: "divider", entrance, accent: "#b3261e" } }])),
  ...Object.fromEntries(
    ANIMATION_IDS.filter((id) => id !== "none").map((animation) => [
      `picture-${animation}`,
      { ...florist, design: { motion: "picture", animation, accent: "#2b3fd0" } },
    ]),
  ),
  "layout-card": { ...person("Tomas Lind", "Architect", "Lind & Partners", "+1 (555) 010-0118"), design: { template: "card", accent: "#1f4e79" } },
  "layout-divider": { ...florist, design: { template: "divider", accent: "#b3261e" } },
  "layout-mirror": { ...person("Aisha Khan", "Product Lead", "Fieldnote", "+1 (555) 010-0127"), design: { template: "mirror", accent: "#6a2c91" } },
  "layout-stacked": { ...person("Noah Adeyemi", "Photographer", "Studio Adeyemi", "+1 (555) 010-0133"), design: { template: "stacked", font: "serif", accent: "#141b34" } },
  "layout-banner": { ...person("Mei Tanaka", "Tour Guide", "Harbor Walks", "+1 (555) 010-0156"), design: { template: "banner", accent: "#0f766e" } },
  "layout-compact": { ...person("Leo Martins", "Developer", "Smallbatch", "+1 (555) 010-0164"), design: { template: "compact", font: "mono", accent: "#a3470b" } },
};

await mkdir(out, { recursive: true });
const platform = nodePlatform();
const sizes: Record<string, { width: number; height: number }> = {};
for (const [name, value] of Object.entries(pictures)) {
  const parsed = parseSignature({ version: 1, ...value });
  if (!parsed.success) throw new Error(`${name}: ${JSON.stringify(parsed.fields)}`);
  const { bytes, width, height } = await renderGif(parsed.data, platform);
  // The first frame of every GIF is the finished signature.
  const still = await loadImage(Buffer.from(bytes));
  const canvas = createCanvas(still.width, still.height);
  canvas.getContext("2d").drawImage(still, 0, 0);
  if (!name.startsWith("layout-")) await Bun.write(join(out, `${name}.gif`), bytes);
  await Bun.write(join(out, `${name}.webp`), await canvas.encode("webp", 90));
  sizes[name] = { width, height };
}
await Bun.write(join(import.meta.dir, "../lib/web/site-media.json"), `${JSON.stringify(sizes, null, 2)}\n`);
console.log(`Drew ${Object.keys(sizes).length} signatures for the home page`);
