import { describe, expect, test } from "bun:test";
import { buildSignatureHtml } from "../../lib/engine/html";
import { layoutSignature, type TextItem } from "../../lib/engine/layout";
import { parseSignature, TEMPLATE_IDS } from "../../lib/engine/schema";
import { plainText } from "../../lib/web/copy";
import { nodePlatform } from "../../lib/platform/node";
import { input, signature } from "../helpers";

const platform = nodePlatform();
const extras = [
  { text: "She/her", place: "role" },
  { text: "Office hours 9 to 5", place: "contact" },
  { text: "Please think before printing <this>", place: "end" },
];
const ctx = platform.createCanvas(1, 1).getContext("2d");

describe.each([...TEMPLATE_IDS])("extra text in %s", (template) => {
  test("moves with the section it was placed in", () => {
    const value = signature({ extras, design: { template } });
    const lines = layoutSignature(ctx, value, platform.fonts.sans).items.filter((item): item is TextItem => item.kind === "text");
    const position = (text: string) => lines.findIndex((line) => line.text.includes(text));
    expect(position("She/her")).toBeGreaterThan(position("Product Designer"));
    expect(position("She/her")).toBeLessThan(position("maya@example.com"));
    expect(position("Office hours")).toBeGreaterThanOrEqual(position("010-0199"));
    expect(position("printing")).toBe(-1);
  });
  test.each(["signature", "picture"])("appears once and in order when the %s moves", (motion) => {
    const { html } = buildSignatureHtml(signature({ extras, design: { template, motion } }), { gifSrc: "a.gif" });
    const found = ["Product Designer", "She/her", "maya@example.com", "Office hours", "Book a call", "printing &lt;this&gt;"].map((text) => html.indexOf(text));
    expect(found.every((at) => at > -1)).toBe(true);
    expect(html.split("printing").length).toBe(2);
    expect(found[1]).toBeGreaterThan(found[0]);
    expect(found[3]).toBeGreaterThan(found[1]);
    expect(found[5]).toBeGreaterThan(found[4]);
  });
});

test("extra text is optional, limited and checked", () => {
  const fields = (value: unknown) => {
    const result = parseSignature(input({ extras: value }));
    return result.success ? [] : result.fields.map(({ field }) => field);
  };
  expect(signature().extras).toEqual([]);
  expect(fields([{ text: "Hi", place: "middle" }])).toEqual(["extras.0.place"]);
  expect(fields([{ text: "", place: "end" }])).toEqual(["extras.0.text"]);
  expect(fields(Array(7).fill(extras[0]))).toEqual(["extras"]);
});

test("extra text is part of the plain text copy", () => {
  const text = plainText(signature({ extras }));
  for (const extra of extras) expect(text).toContain(extra.text);
});
