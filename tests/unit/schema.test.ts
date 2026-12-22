import { describe, expect, test } from "bun:test";
import { parseSignature } from "../../lib/engine/schema";
import { input } from "../helpers";

function failedFields(value: unknown): string[] {
  const result = parseSignature(value);
  return result.success ? [] : result.fields.map((f) => f.field);
}

describe("parseSignature", () => {
  test("accepts the example and fills design defaults", () => {
    const result = parseSignature(input());
    expect(result.success && result.data.design.background).toBe("#ffffff");
    expect(result.success && result.data.identity.website).toBe("example.com");
  });
  test("names the missing field", () => {
    expect(failedFields(input({ identity: { name: "  " } }))).toEqual(["identity.name"]);
  });
  test("requires one contact method", () => {
    const none = { email: undefined, phone: undefined, website: undefined };
    expect(failedFields(input({ identity: none }))).toEqual(["identity"]);
    expect(failedFields(input({ identity: { ...none, phone: "+44 20 7946 0000" } }))).toEqual([]);
  });
  test("treats blank optional fields as absent", () => {
    const result = parseSignature(input({ identity: { title: "  ", company: "" } }));
    expect(result.success && result.data.identity.title).toBeUndefined();
  });
  test("rejects unsafe links, bad colors, bad phones and unknown fields", () => {
    expect(failedFields(input({ cta: { label: "x", url: "javascript:alert(1)" } }))).toEqual(["cta.url"]);
    expect(failedFields(input({ design: { accent: "red" } }))).toEqual(["design.accent"]);
    expect(failedFields(input({ identity: { phone: "call me" } }))).toEqual(["identity.phone"]);
    expect(failedFields(input({ identity: { phone: "555 0100 / 555 0199" } }))).toEqual(["identity.phone"]);
    expect(failedFields(input({ identity: { website: "javascript:alert(1)" } }))).toEqual(["identity.website"]);
    expect(failedFields(input({ surprise: true }))).toHaveLength(1);
  });
  test("converts a hosted Drive link", () => {
    const id = "1AbCdEfGhIjKlMnOpQrStUvWxYz012345";
    const result = parseSignature(input({ hostedGifUrl: `https://drive.google.com/file/d/${id}/view` }));
    expect(result.success && result.data.hostedGifUrl).toBe(`https://lh3.googleusercontent.com/d/${id}`);
  });
  test("handles input that is not an object", () => {
    expect(parseSignature("nope").success).toBe(false);
    expect(parseSignature(null).success).toBe(false);
  });
});
