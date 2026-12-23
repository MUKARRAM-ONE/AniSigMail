import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { flattenPreloads } from "../../scripts/finish-export";

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "export-"));
});
afterEach(() => rmSync(root, { recursive: true }));

test("preload files in folders get the flat names that pages ask for", () => {
  mkdirSync(join(root, "help/__next.site/help"), { recursive: true });
  writeFileSync(join(root, "help/__next.site/help/__PAGE__.txt"), "page");
  writeFileSync(join(root, "help/index.html"), "html");
  expect(flattenPreloads(root)).toBe(1);
  expect(readdirSync(join(root, "help")).sort()).toEqual(["__next.site.help.__PAGE__.txt", "index.html"]);
  expect(readFileSync(join(root, "help/__next.site.help.__PAGE__.txt"), "utf8")).toBe("page");
});

test("a correct export is left alone", () => {
  writeFileSync(join(root, "__next.site.__PAGE__.txt"), "page");
  expect(flattenPreloads(root)).toBe(0);
  expect(readdirSync(root)).toEqual(["__next.site.__PAGE__.txt"]);
});
