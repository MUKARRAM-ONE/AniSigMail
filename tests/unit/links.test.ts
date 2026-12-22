import { describe, expect, test } from "bun:test";
import { normalizeWebUrl, resolveImageLink } from "../../lib/engine/links";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz012345";
const DIRECT = `https://lh3.googleusercontent.com/d/${ID}`;

describe("normalizeWebUrl", () => {
  test("adds https when the scheme is missing", () => {
    expect(normalizeWebUrl("example.com/me")).toBe("https://example.com/me");
    expect(normalizeWebUrl("example.com:8080")).toBe("https://example.com:8080/");
  });
  test.each([
    "javascript:alert(1)",
    " JaVaScRiPt:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,hi",
    "file:///etc/passwd",
    "https://user:pass@example.com",
    "not a url",
    "localhost",
    "",
  ])("rejects %p", (value) => {
    expect(normalizeWebUrl(value)).toBeNull();
  });
});

describe("resolveImageLink", () => {
  test.each([
    `https://drive.google.com/file/d/${ID}/view?usp=sharing`,
    `https://drive.google.com/file/u/0/d/${ID}/view`,
    `https://drive.google.com/open?id=${ID}`,
    `https://drive.google.com/uc?export=view&id=${ID}`,
    `drive.google.com/file/d/${ID}/view`,
  ])("converts the Drive link %p", (value) => {
    expect(resolveImageLink(value)).toEqual({ url: DIRECT, source: "drive" });
  });
  test("keeps other public image links", () => {
    expect(resolveImageLink("https://cdn.example.com/a.gif")).toEqual({
      url: "https://cdn.example.com/a.gif",
      source: "web",
    });
  });
  test("rejects Drive folders and lookalike hosts are not treated as Drive", () => {
    expect(resolveImageLink(`https://drive.google.com/drive/folders/${ID}`)).toBeNull();
    expect(resolveImageLink(`https://drive.google.com.evil.test/file/d/${ID}/view`)?.source).toBe("web");
  });
});
