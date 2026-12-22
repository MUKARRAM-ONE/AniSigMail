import { afterAll, describe, expect, test } from "bun:test";
import { fetchImage, MAX_IMAGE_BYTES } from "../../lib/platform/node";

const CHUNK = new Uint8Array(1024 * 1024);
const ENDLESS_LIMIT = 60;
let sentChunks = 0;

const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  fetch(request) {
    const headers = { "content-type": "image/gif" };
    const { pathname } = new URL(request.url);
    if (pathname === "/ok") return new Response("GIF89a", { headers });
    if (pathname === "/page") return new Response("<html>", { headers: { "content-type": "text/html" } });
    if (pathname === "/large") return new Response(new Uint8Array(MAX_IMAGE_BYTES + 1), { headers });
    if (pathname !== "/endless") return new Response("no", { status: 404 });
    const body = new ReadableStream({
      async pull(controller) {
        await Bun.sleep(1);
        if (sentChunks++ >= ENDLESS_LIMIT) return controller.close();
        controller.enqueue(CHUNK);
      },
    });
    return new Response(body, { headers });
  },
});
const at = (path: string) => `http://127.0.0.1:${server.port}/${path}`;
afterAll(() => server.stop(true));

describe("fetchImage", () => {
  test("returns image bytes", async () => {
    expect((await fetchImage(at("ok"))).toString()).toBe("GIF89a");
  });
  test("explains sharing when the link is missing or is a web page", async () => {
    await expect(fetchImage(at("missing"))).rejects.toThrow("Anyone with the link");
    await expect(fetchImage(at("page"))).rejects.toThrow("Anyone with the link");
  });
  test("rejects large images, and stops reading one that hides its size", async () => {
    await expect(fetchImage(at("large"))).rejects.toThrow("10 MB");
    await expect(fetchImage(at("endless"))).rejects.toThrow("10 MB");
    expect(sentChunks).toBeLessThan(ENDLESS_LIMIT);
  });
});
