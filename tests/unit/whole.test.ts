import { describe, expect, test } from "bun:test";
import { renderFrames, renderGif } from "../../lib/engine/gif";
import { buildSignatureHtml } from "../../lib/engine/html";
import { textFont } from "../../lib/engine/layout";
import { ENTRANCE_IDS, TEMPLATE_IDS } from "../../lib/engine/schema";
import { nodePlatform } from "../../lib/platform/node";
import { signature } from "../helpers";

const platform = nodePlatform();
const MAX_WIDTH = 520;
const same = (a: Uint8ClampedArray, b: Uint8ClampedArray) => Buffer.from(a).equals(Buffer.from(b));

/** Share of pixels that are clearly not the white background. */
function ink(pixels: Uint8ClampedArray): number {
  let count = 0;
  for (let i = 0; i < pixels.length; i += 4) if (pixels[i] + pixels[i + 1] + pixels[i + 2] < 700) count++;
  return count / (pixels.length / 4);
}

test("the whole signature moves unless the person chooses the picture only", () => {
  expect(signature().design.motion).toBe("signature");
});

describe.each([...TEMPLATE_IDS])("whole %s", (template) => {
  test.each([...ENTRANCE_IDS])("closes, opens line by line with %s, and rests complete", async (entrance) => {
    const frames = await renderFrames(signature({ design: { template, entrance, animation: "none" } }), platform);
    const levels = frames.map((frame) => ink(frame.pixels));
    const emptiest = levels.indexOf(Math.min(...levels));
    expect(same(frames[0].pixels, frames[frames.length - 1].pixels)).toBe(true);
    expect(levels[emptiest]).toBe(0);
    expect(emptiest).toBeGreaterThan(3);
    const opening = levels.slice(emptiest).map((level) => level.toFixed(4));
    expect(new Set(opening).size).toBeGreaterThan(8);
    expect(frames[frames.length - 1].delay).toBeGreaterThanOrEqual(3000);
  });
  test("is under 1 MB and keeps real links with the right picture size", async () => {
    const value = signature({ design: { template } });
    const gif = await renderGif(value, platform);
    const { html } = buildSignatureHtml(value, { gifSrc: "a.gif", gifSize: gif });
    expect(gif.bytes.length).toBeLessThan(1_000_000);
    expect(gif.width).toBeLessThanOrEqual(MAX_WIDTH);
    expect(html).toContain(`width="${gif.width}" height="${gif.height}"`);
    expect(html).toContain('alt="Maya Okafor, Product Designer, Northwind Studio, maya@example.com, +1 (555) 010-0199"');
    for (const [href, label] of [
      ["mailto:maya@example.com", "Email"],
      ["tel:+15550100199", "Call"],
      ["https://example.com/", "🌐 Website"],
      ["https://github.com/example", "GitHub"],
      ["https://example.com/book", "Book a call"],
    ]) {
      const start = html.indexOf(`href="${href}"`);
      expect(start).toBeGreaterThan(-1);
      expect(html.slice(start, html.indexOf("</a>", start))).toEndWith(`>${label}`);
    }
    expect(html.match(/<table/g)?.length).toBe(html.match(/<\/table>/g)?.length);
  });
});

test("the picture animation still plays after the lines open", async () => {
  const still = await renderFrames(signature({ design: { animation: "none" } }), platform);
  const moving = await renderFrames(signature({ design: { animation: "ring" } }), platform);
  expect(moving.length).toBeGreaterThan(still.length + 25);
});

test("long details wrap instead of making the picture too wide", async () => {
  const long = signature({
    identity: {
      name: "Alexandria Montgomery-Featherstonehaugh of Northumberland",
      title: "Senior Vice President of International Partnerships and Growth",
      email: "alexandria.montgomery.featherstonehaugh.partnerships@example-company.com",
    },
  });
  for (const template of TEMPLATE_IDS) {
    const [frame] = await renderFrames({ ...long, design: { ...long.design, template, animation: "none" } }, platform);
    expect(frame.width).toBeLessThanOrEqual(MAX_WIDTH * 2);
  }
});

test("works with only a name and a website", async () => {
  const small = signature({
    identity: { title: "", company: "", email: "", phone: "" },
    cta: undefined,
    socials: [],
  });
  for (const template of TEMPLATE_IDS) {
    const value = { ...small, design: { ...small.design, template } };
    const gif = await renderGif(value, platform);
    const { html } = buildSignatureHtml(value, { gifSrc: "a.gif", gifSize: gif });
    expect(html).toContain("🌐 Website</a>");
    expect(html).not.toMatch(/undefined|&middot;|>Email<|<td[^>]*>\s*<\/td>/);
  }
});

test("offers seven ways to open, and each one looks different", async () => {
  const middles = await Promise.all(
    ENTRANCE_IDS.map(async (entrance) => {
      const frames = await renderFrames(signature({ design: { entrance, animation: "none" } }), platform);
      return Buffer.from(frames[frames.length - 8].pixels).toString("base64");
    }),
  );
  expect(ENTRANCE_IDS).toHaveLength(7);
  expect(new Set(middles).size).toBe(7);
});

test("regular and bold text use different letter shapes in every font", () => {
  const ctx = platform.createCanvas(10, 10).getContext("2d");
  for (const fonts of [platform.fonts.sans, platform.fonts.serif]) {
    const [regular, bold] = [false, true].map((heavy) => {
      ctx.font = textFont(fonts, 40, heavy);
      return ctx.measureText("maya@example.com").width;
    });
    expect(bold).toBeGreaterThan(regular);
  }
});
