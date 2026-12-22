import { describe, expect, test } from "bun:test";
import { ANIMATIONS } from "../../lib/engine/animations";
import { initials } from "../../lib/engine/draw";
import { GIF_PIXELS, renderFrames, renderGif as render } from "../../lib/engine/gif";
import { nodePlatform } from "../../lib/platform/node";
import { signature as baseSignature } from "../helpers";

/** These tests cover the picture on its own; whole.test.ts covers the full signature. */
const signature: typeof baseSignature = (overrides = {}) =>
  baseSignature({ ...overrides, design: { motion: "picture", ...overrides.design } });
const renderGif = async (...input: Parameters<typeof render>) => (await render(...input)).bytes;


const platform = nodePlatform();

function gifInfo(bytes: Uint8Array) {
  const b = Buffer.from(bytes);
  const delays: number[] = [];
  for (let i = 0; i < b.length - 7; i++) {
    if (b[i] === 0x21 && b[i + 1] === 0xf9 && b[i + 2] === 4 && b[i + 7] === 0) {
      delays.push(b.readUInt16LE(i + 4) * 10);
    }
  }
  return {
    header: b.toString("latin1", 0, 6),
    width: b.readUInt16LE(6),
    delays,
    loops: b.includes("NETSCAPE2.0"),
  };
}

function luminance(pixels: Uint8ClampedArray): number {
  let sum = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    sum += 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
  }
  return sum / (pixels.length / 4) / 255;
}

describe("renderGif", () => {
  test("makes a small, looping, multi-frame GIF that holds the first frame", async () => {
    const bytes = await renderGif(signature(), platform);
    const info = gifInfo(bytes);
    expect(info.header).toBe("GIF89a");
    expect(info.width).toBe(GIF_PIXELS);
    expect(info.delays.length).toBeGreaterThan(10);
    expect(info.delays[0]).toBeGreaterThanOrEqual(1500);
    expect(info.loops).toBe(true);
    expect(bytes.length).toBeLessThan(1_000_000);
  });
  test("plays once when looping is off, and speed changes frame timing", async () => {
    const once = gifInfo(await renderGif(signature({ design: { loop: false } }), platform));
    const slow = gifInfo(await renderGif(signature({ design: { speed: "slow" } }), platform));
    const fast = gifInfo(await renderGif(signature({ design: { speed: "fast" } }), platform));
    expect(once.loops).toBe(false);
    expect(slow.delays[1]).toBeGreaterThan(fast.delays[1]);
    expect(fast.delays[1]).toBeGreaterThanOrEqual(20);
  });
  test("is deterministic", async () => {
    const [a, b] = await Promise.all([renderGif(signature(), platform), renderGif(signature(), platform)]);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });
  test("starts and ends on the finished look, moves in between, and never flashes", async () => {
    const frames = await renderFrames(signature(), platform);
    const first = Buffer.from(frames[0].pixels);
    expect(first.equals(Buffer.from(frames[frames.length - 1].pixels))).toBe(true);
    expect(frames.some((f) => !first.equals(Buffer.from(f.pixels)))).toBe(true);
    const levels = frames.map((f) => luminance(f.pixels));
    expect(Math.max(...levels) - Math.min(...levels)).toBeLessThan(0.1);
  });
  test("draws a supplied photo and reports an unreadable one", async () => {
    const canvas = platform.createCanvas(4, 4);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(0, 0, 4, 4);
    const photo = `data:image/png;base64,${Buffer.from(await canvas.encode("png")).toString("base64")}`;
    const frames = await renderFrames(signature({ images: { photo } }), platform);
    const middle = (GIF_PIXELS * (GIF_PIXELS / 2) + GIF_PIXELS / 2) * 4;
    expect(Array.from(frames[0].pixels.slice(middle, middle + 3))).toEqual([255, 0, 0]);
    const broken = signature({ images: { photo: "data:image/png;base64,AAAA" } });
    await expect(renderFrames(broken, platform)).rejects.toThrow("images.photo");
  });
});

describe("logo and background", () => {
  test("fits a whole wide logo inside the ring", async () => {
    const canvas = platform.createCanvas(400, 100);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0000ff";
    ctx.fillRect(0, 0, 400, 100);
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(0, 0, 40, 100);
    ctx.fillRect(360, 0, 40, 100);
    const logo = `data:image/png;base64,${Buffer.from(await canvas.encode("png")).toString("base64")}`;
    const [{ pixels }] = await renderFrames(signature({ images: { logo } }), platform);
    const row = (GIF_PIXELS * GIF_PIXELS) / 2;
    const reds = Array.from({ length: GIF_PIXELS }, (_, x) => x).filter((x) => {
      const i = (row + x) * 4;
      return pixels[i] > 240 && pixels[i + 1] < 15 && pixels[i + 2] < 15;
    });
    expect(reds[0]).toBeLessThan(GIF_PIXELS / 4);
    expect(reds[reds.length - 1]).toBeGreaterThan((GIF_PIXELS * 3) / 4);
  });
  test("keeps the exact background color in the encoded GIF", async () => {
    const bytes = await renderGif(signature({ design: { background: "#fdf6e3" } }), platform);
    const decoded = await platform.loadImage(`data:image/gif;base64,${Buffer.from(bytes).toString("base64")}`);
    const ctx = platform.createCanvas(GIF_PIXELS, GIF_PIXELS).getContext("2d");
    decoded.draw(ctx, 0, 0, GIF_PIXELS, GIF_PIXELS);
    expect(Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3))).toEqual([0xfd, 0xf6, 0xe3]);
  });
});

describe("animations and initials", () => {
  test("every animation is finished at both ends", () => {
    for (const animation of Object.values(ANIMATIONS)) {
      expect(animation.state(0)).toEqual(animation.state(1));
    }
  });
  test.each([
    ["Maya Okafor", "MO"],
    ["Plato", "P"],
    ["Ana María de la Cruz", "AC"],
    ["李小龙", "李"],
    ["👩‍🚀 Sam", "👩‍🚀S"],
  ])("initials of %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
