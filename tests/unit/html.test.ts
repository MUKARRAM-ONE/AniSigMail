import { describe, expect, test } from "bun:test";
import { checkClient, CLIENTS } from "../../lib/engine/clients";
import { buildSignatureHtml } from "../../lib/engine/html";
import { signature as baseSignature } from "../helpers";

/** These tests cover the picture on its own; whole.test.ts covers the full signature. */
const signature: typeof baseSignature = (overrides = {}) =>
  baseSignature({ ...overrides, design: { motion: "picture", ...overrides.design } });


const build = (overrides = {}) => buildSignatureHtml(signature(overrides), { gifSrc: "signature.gif" });

describe("buildSignatureHtml", () => {
  test("keeps details as text with separate links and alt text", () => {
    const { html } = build();
    for (const text of ["Maya Okafor", "Product Designer", "Northwind Studio", "maya@example.com"]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('href="mailto:maya@example.com"');
    expect(html).toContain('href="tel:+15550100199"');
    expect(html).toContain('href="https://example.com/book"');
    expect(html).toContain('alt="Maya Okafor"');
  });
  test("contains nothing email clients strip or that tracks", () => {
    expect(build().html).not.toMatch(/<(script|style|link|svg|form|iframe)|position:|display:\s*(flex|grid)|url\(/i);
  });
  test("escapes markup typed into fields", () => {
    const { html } = build({ identity: { name: `<img src=x onerror="a()">`, title: "R&D 'lead'" } });
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
    expect(html).toContain("R&amp;D &#39;lead&#39;");
  });
  test("cannot be broken out of an attribute", () => {
    const attack = `"onerror="a()`;
    const { html } = build({
      identity: { name: attack },
      cta: { label: attack, url: "https://example.com" },
      socials: [{ network: attack, url: "https://example.com" }],
    });
    expect(html).not.toContain(attack);
    expect(html).toContain('alt="&quot;onerror=&quot;a()"');
  });
  test.each([
    ["+44 (0)20 7946 0000", "tel:+442079460000"],
    ["+1 (555) 010-0199", "tel:+15550100199"],
    ["(020) 7946 0000", "tel:02079460000"],
  ])("dials %s as %s", (phone, href) => {
    expect(build({ identity: { phone } }).html).toContain(`href="${href}"`);
  });
  test("shows the website as a short icon link that reveals its address on hover", () => {
    const { html } = build({ identity: { website: "https://münchen.de/José" } });
    expect(html).toMatch(/href="https:\/\/xn--mnchen-3ya\.de\/Jos%C3%A9" title="münchen\.de\/José"[^>]*>🌐 Website<\/a>/);
    expect(html.indexOf("Website</a>")).toBeLessThan(html.indexOf("LinkedIn</a>"));
  });
  test("leaves out empty fields completely", () => {
    const { html } = build({
      identity: { title: undefined, company: undefined, phone: undefined, website: undefined },
      cta: undefined,
      socials: [],
    });
    expect(html).not.toMatch(/undefined|tel:|href=""|<td[^>]*>\s*<\/td>|&middot;/);
  });
  test("uses the hosted GIF when there is one", () => {
    expect(build({ hostedGifUrl: "https://cdn.example.com/a.gif" }).html).toContain('src="https://cdn.example.com/a.gif"');
  });
  test("warns when it adjusts an unreadable color", () => {
    const result = build({ design: { accent: "#ffee00" } });
    expect(result.warnings.join()).toContain("accent");
    expect(build().warnings).toEqual([]);
  });
});

describe("checkClient", () => {
  test("warns past the Gmail limit and about local images", () => {
    expect(checkClient("gmail", "x".repeat(10_001), true).join()).toContain("10,000");
    expect(checkClient("gmail", "x", false).join()).toContain("public link");
    expect(checkClient("gmail", "x", true)).toEqual([]);
  });
  test("does not claim verified animation support before a real send", () => {
    expect(Object.values(CLIENTS).every((c) => c.verified === false)).toBe(true);
  });
  test("a full signature fits Gmail", () => {
    expect(build().html.length).toBeLessThan(10_000);
  });
});
