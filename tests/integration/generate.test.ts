import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { input } from "../helpers";

const PIXEL =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const dir = mkdtempSync(join(tmpdir(), "signature-test-"));
const script = join(import.meta.dir, "../../scripts/generate.ts");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function run(name: string, content: string, extra: string[] = []) {
  const file = join(dir, `${name}.json`);
  const out = join(dir, name);
  writeFileSync(file, content);
  const child = Bun.spawn([process.execPath, script, file, "--out", out, ...extra], { stdout: "pipe", stderr: "pipe" });
  const [stdout, code] = await Promise.all([new Response(child.stdout).text(), child.exited]);
  return { code, file, out, result: JSON.parse(stdout) };
}

describe("generate command", () => {
  test("writes installable files", async () => {
    const { code, out, result } = await run("good", JSON.stringify(input()), ["--client", "gmail"]);
    expect(code).toBe(0);
    expect(result.success).toBe(true);
    expect(result.data.files).toHaveLength(4);
    expect(readFileSync(join(out, "signature.gif")).toString("latin1", 0, 6)).toBe("GIF89a");
    expect(readFileSync(join(out, "signature.html"), "utf8")).toContain("Maya Okafor");
    expect(readFileSync(join(out, "copy.html"), "utf8")).toContain("data:image/gif;base64,");
    expect(result.warnings.join()).toContain("public link");
  });
  test("names the bad field and writes nothing", async () => {
    const { code, out, result } = await run("bad", JSON.stringify(input({ identity: { name: "" } })));
    expect(code).toBe(1);
    expect(result.error.fields[0].field).toBe("identity.name");
    expect(existsSync(out)).toBe(false);
  });
  test("accepts a file saved with a byte order mark, and a local photo", async () => {
    writeFileSync(join(dir, "me.png"), Buffer.from(PIXEL, "base64"));
    const { code, result } = await run("bom", `\uFEFF${JSON.stringify(input({ images: { photo: "me.png" } }))}`);
    expect(result.error).toBeNull();
    expect(code).toBe(0);
  });
  test("treats an address without a scheme as a link, not a file", async () => {
    const { result } = await run("schemeless", JSON.stringify(input({ images: { photo: " 127.0.0.1:1/me.png" } })));
    expect(result.error.message).toContain("could not be loaded");
  });
  test("never overwrites the file it was given", async () => {
    const folder = join(dir, "same");
    mkdirSync(folder);
    const file = join(folder, "signature.json");
    const content = JSON.stringify(input());
    writeFileSync(file, content);
    const { code, result } = await run("same/signature", content, ["--out", folder]);
    expect(code).toBe(0);
    expect(readFileSync(file, "utf8")).toBe(content);
    expect(result.data.files).toHaveLength(3);
  });
  test("leaves nothing behind when a file cannot be written", async () => {
    mkdirSync(join(dir, "blocked", "signature.gif"), { recursive: true });
    const { code, out } = await run("blocked", JSON.stringify(input()));
    expect(code).toBe(1);
    expect(readdirSync(out)).toEqual(["signature.gif"]);
  });
  test("refuses a hosted link that is private or not a GIF", async () => {
    const server = Bun.serve({
      port: 0,
      hostname: "127.0.0.1",
      fetch: (request) =>
        new URL(request.url).pathname === "/a.png"
          ? new Response("x", { headers: { "content-type": "image/png" } })
          : new Response("no", { status: 403 }),
    });
    const at = (path: string) => JSON.stringify(input({ hostedGifUrl: `http://127.0.0.1:${server.port}/${path}` }));
    const failures = await Promise.all([run("hosted-png", at("a.png")), run("hosted-private", at("b.gif"))]);
    await server.stop(true);
    expect(failures[0].result.error.message).toContain("GIF");
    expect(failures[1].result.error.message).toContain("Anyone with the link");
    for (const failure of failures) {
      expect(failure.result.error.fields[0].field).toBe("hostedGifUrl");
      expect(existsSync(failure.out)).toBe(false);
    }
  });
  test("explains broken JSON, a missing photo and an unknown client", async () => {
    const [broken, photo, client] = await Promise.all([
      run("broken", "{ nope"),
      run("photo", JSON.stringify(input({ images: { photo: "./missing.png" } }))),
      run("client", JSON.stringify(input()), ["--client", "pine"]),
    ]);
    expect(broken.result.error.message).toContain("JSON");
    expect(photo.result.error.message).toContain("images.photo");
    expect(client.result.error.message).toContain("pine");
    expect(photo.result.error.fields[0].field).toBe("images.photo");
    for (const failure of [broken, photo, client]) {
      expect(failure.code).toBe(1);
      expect(failure.result.data).toBeNull();
      expect(existsSync(failure.out)).toBe(false);
    }
  });
});
