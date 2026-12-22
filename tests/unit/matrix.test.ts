import { describe, expect, test } from "bun:test";
import { ANIMATION_IDS, ANIMATIONS } from "../../lib/engine/animations";
import { renderFrames, renderGif as render } from "../../lib/engine/gif";
import { buildSignatureHtml } from "../../lib/engine/html";
import { SHAPE_IDS, TEMPLATE_IDS } from "../../lib/engine/schema";
import { nodePlatform } from "../../lib/platform/node";
import { signature as baseSignature } from "../helpers";

/** These tests cover the picture on its own; whole.test.ts covers the full signature. */
const signature: typeof baseSignature = (overrides = {}) =>
  baseSignature({ ...overrides, design: { motion: "picture", ...overrides.design } });
const renderGif = async (...input: Parameters<typeof render>) => (await render(...input)).bytes;


const platform = nodePlatform();
const FLASH_CHANGE = 0.1;

function brightness(pixels: Uint8ClampedArray): number {
  let sum = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    sum += 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
  }
  return sum / (pixels.length / 4) / 255;
}

/** Counts large swings between lighter and darker. Two swings make one flash. */
function swings(levels: number[]): number {
  let [count, extreme, direction] = [0, levels[0], 0];
  for (const level of levels) {
    const change = level - extreme;
    if (Math.abs(change) >= FLASH_CHANGE && Math.sign(change) !== direction) {
      [count, direction, extreme] = [count + 1, Math.sign(change), level];
    } else if (Math.sign(change) === direction) {
      extreme = level;
    }
  }
  return count;
}

test("offers at least 6 templates and 6 animations plus none", () => {
  expect(TEMPLATE_IDS.length).toBeGreaterThanOrEqual(6);
  expect(ANIMATION_IDS.filter((id) => id !== "none").length).toBeGreaterThanOrEqual(6);
  expect(ANIMATION_IDS).toContain("none");
});

describe.each([...ANIMATION_IDS])("animation %s", (animation) => {
  test.each([...SHAPE_IDS])("is complete at both ends, moves, and does not flash as %s", async (shape) => {
    const still = await renderFrames(signature({ design: { animation: "none", shape } }), platform);
    const frames = await renderFrames(signature({ design: { animation, shape, speed: "fast" } }), platform);
    const finished = Buffer.from(still[0].pixels);
    expect(still).toHaveLength(1);
    expect(finished.equals(Buffer.from(frames[0].pixels))).toBe(true);
    expect(finished.equals(Buffer.from(frames[frames.length - 1].pixels))).toBe(true);
    expect(frames.some((f) => !finished.equals(Buffer.from(f.pixels)))).toBe(animation !== "none");
    expect(swings(frames.map((f) => brightness(f.pixels)))).toBeLessThanOrEqual(2);
  });
  test("stays under 1 MB", async () => {
    expect((await renderGif(signature({ design: { animation } }), platform)).length).toBeLessThan(1_000_000);
    expect(ANIMATIONS[animation].label).not.toBe("");
  });
});

describe.each([...TEMPLATE_IDS])("template %s", (template) => {
  test("shows every detail as text", () => {
    const { html } = buildSignatureHtml(signature({ identity: { address: "1 Main St" }, design: { template } }), { gifSrc: "a.gif" });
    for (const text of ["Maya Okafor", "Product Designer", "Northwind Studio", "maya@example.com", "+1 (555) 010-0199", "Website</a>", "1 Main St", "LinkedIn", "GitHub", "Book a call"]) {
      expect(html).toContain(text);
    }
    expect(html.match(/<img /g)).toHaveLength(1);
    expect(html).not.toMatch(/<(script|style|svg)|position:|flex|grid/);
    expect(html.length).toBeLessThan(10_000);
  });
  test("leaves no gaps with only a name and email", () => {
    const { html } = buildSignatureHtml(
      signature({
        identity: { title: "", company: "", phone: "", website: "" },
        cta: undefined,
        socials: [],
        design: { template },
      }),
      { gifSrc: "a.gif" },
    );
    expect(html).not.toMatch(/undefined|<td[^>]*>\s*<\/td>|<table[^>]*><\/table>|&middot;/);
    expect(html.match(/<table/g)?.length).toBe(html.match(/<\/table>/g)?.length);
  });
});

test("templates differ from one another", () => {
  const all = TEMPLATE_IDS.map((template) => buildSignatureHtml(signature({ design: { template } }), { gifSrc: "a" }).html);
  expect(new Set(all).size).toBe(TEMPLATE_IDS.length);
});

test("photo and logo appear together", async () => {
  const paint = async (color: string) => {
    const canvas = platform.createCanvas(40, 40);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 40, 40);
    return `data:image/png;base64,${Buffer.from(await canvas.encode("png")).toString("base64")}`;
  };
  const images = { photo: await paint("#ff0000"), logo: await paint("#0000ff") };
  const [{ pixels }] = await renderFrames(signature({ images }), platform);
  const has = (channel: number) => {
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + channel] > 250 && pixels[i + 1] < 5 && pixels[i + (2 - channel)] < 5) return true;
    }
    return false;
  };
  expect([has(0), has(2)]).toEqual([true, true]);
});
