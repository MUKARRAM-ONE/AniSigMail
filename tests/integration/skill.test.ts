import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ANIMATION_IDS } from "../../lib/engine/animations";
import { renderGif } from "../../lib/engine/gif";
import { ENTRANCE_IDS, TEMPLATE_IDS } from "../../lib/engine/schema";
import { nodePlatform } from "../../lib/platform/node";
import { input, signature } from "../helpers";

const dir = mkdtempSync(join(tmpdir(), "signature-skill-"));
const skill = join(import.meta.dir, "../../skills/animated-signature");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function run(...args: string[]) {
  const child = Bun.spawn(["node", join(skill, "scripts/generate.mjs"), ...args], { stdout: "pipe", stderr: "pipe" });
  const [stdout, code] = await Promise.all([new Response(child.stdout).text(), child.exited]);
  return { code, result: JSON.parse(stdout) };
}

function save(name: string, value: unknown): string {
  const file = join(dir, name);
  writeFileSync(file, JSON.stringify(value));
  return file;
}

describe("packaged skill", () => {
  test("makes the same GIF as the app's engine, using only Node", async () => {
    const out = join(dir, "same");
    const { code } = await run(save("same.json", input()), "--out", out);
    const expected = await renderGif(signature(), nodePlatform());
    expect(code).toBe(0);
    expect(readFileSync(join(out, "signature.gif")).equals(Buffer.from(expected.bytes))).toBe(true);
  });
  test("lists the real choices, so an agent does not have to remember them", async () => {
    const { code, result } = await run("--options");
    expect(code).toBe(0);
    expect(result.data.design.template).toEqual([...TEMPLATE_IDS]);
    expect(result.data.design.entrance).toEqual([...ENTRANCE_IDS]);
    expect(result.data.design.animation).toEqual([...ANIMATION_IDS]);
  });
  test("reports exactly what was used and what was left out", async () => {
    const value = { version: 1, identity: { name: "Ana Ruiz", email: "ana@ruiz.dev" } };
    const { result } = await run(save("few.json", value), "--out", join(dir, "few"));
    expect(result.data.used).toEqual({ "identity.name": "Ana Ruiz", "identity.email": "ana@ruiz.dev" });
    expect(result.data.leftOut).toEqual(
      expect.arrayContaining(["identity.title", "identity.company", "identity.phone", "identity.website", "images.photo", "cta", "socials"]),
    );
    expect(result.warnings).toEqual([]);
  });
  test("warns about details that look like placeholders", async () => {
    const value = {
      version: 1,
      identity: { name: "Your Name", email: "me@example.com", phone: "+1 555 010 0199" },
      socials: [{ network: "LinkedIn", url: "https://linkedin.com/in/username" }],
    };
    const { result } = await run(save("fake.json", value), "--out", join(dir, "fake"));
    for (const field of ["identity.name", "identity.email", "identity.phone", "socials.0.url"]) {
      expect(result.warnings.join("\n")).toContain(field);
    }
  });
  test("says what is needed when the one-time setup cannot run", async () => {
    const copy = join(dir, "fresh");
    cpSync(skill, copy, { recursive: true, filter: (path) => !path.includes("node_modules") });
    const child = Bun.spawn(["node", join(copy, "scripts/generate.mjs"), "--options"], {
      stdout: "pipe",
      stderr: "ignore",
      env: { ...process.env, npm_config_offline: "true", npm_config_cache: join(dir, "empty-cache") },
    });
    const result = JSON.parse(await new Response(child.stdout).text());
    expect(await child.exited).toBe(1);
    expect(result.success).toBe(false);
    expect(result.error.message).toContain("internet access");
  }, 30_000);
  test("rejects fields that do not exist", async () => {
    const { code, result } = await run(save("extra.json", input({ identity: { fax: "1" } as never })), "--out", join(dir, "extra"));
    expect(code).toBe(1);
    expect(result.error.fields[0].message).toContain("fax");
  });
  test("the instructions name only choices that exist", () => {
    const text = readFileSync(join(skill, "SKILL.md"), "utf8");
    expect(text).toMatch(/^---\nname: animated-signature\ndescription: .{40,1000}\n/);
    for (const id of [...TEMPLATE_IDS, ...ENTRANCE_IDS, ...ANIMATION_IDS]) expect(text).toContain(`\`${id}\``);
  });
});
