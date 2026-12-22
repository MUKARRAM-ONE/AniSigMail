import { expect, test, type Page } from "@playwright/test";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
const copyButton = (page: Page) => page.getByRole("button", { name: "Copy signature" });
const preview = (page: Page) => page.frameLocator('iframe[title="Signature preview"]');

/** In the whole-signature design a name is drawn in the moving picture and described by its text. */
const pictured = (page: Page, text: string) => preview(page).locator(`img[alt*="${text}"]`);

async function open(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  await page.goto("/create");
  await expect(copyButton(page)).toBeEnabled();
  return problems;
}

test("edits appear in the preview and survive a reload", async ({ page }) => {
  const problems = await open(page);
  await page.getByLabel("Full name").fill("Ana Ruiz");
  await page.getByText("Banner", { exact: true }).click();
  await page.getByText("Coin flip", { exact: true }).click();
  await expect(pictured(page, "Ana Ruiz")).toBeVisible();
  await page.reload();
  await expect(pictured(page, "Ana Ruiz")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Banner" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Coin flip" })).toBeChecked();
  expect(problems).toEqual([]);
});

test("the logo and browser icons load", async ({ page, request }) => {
  await open(page);
  const logo = page.getByRole("img", { name: "anisigmail" });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((links) =>
    links.map((link) => (link as HTMLLinkElement).href),
  );
  expect(icons).toHaveLength(3);
  for (const icon of icons) expect((await request.get(icon)).ok()).toBe(true);
});

test("choices work from the keyboard without moving the page", async ({ page }) => {
  await open(page);
  await page.getByRole("radio", { name: "Card" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Divider" })).toBeChecked();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("a copied signature pastes with its animation and links", async ({ page }) => {
  await open(page);
  await copyButton(page).click();
  await expect(page.getByRole("status")).toContainText("Copied");
  await page.evaluate(() => {
    const box = Object.assign(document.createElement("div"), { id: "inbox", contentEditable: "true" });
    document.body.replaceChildren(box);
    box.focus();
  });
  await page.keyboard.press("ControlOrMeta+V");
  const image = page.locator("#inbox img");
  await expect(image).toHaveCount(1);
  const pasted = await image.evaluate(async (node: HTMLImageElement) => {
    const bytes = new Uint8Array(await (await fetch(node.src)).arrayBuffer());
    const frames = bytes.filter((byte, i) => byte === 0x21 && bytes[i + 1] === 0xf9 && bytes[i + 2] === 4).length;
    return { type: String.fromCharCode(...bytes.slice(0, 6)), frames, width: node.width };
  });
  expect(pasted.type).toBe("GIF89a");
  expect(pasted.frames).toBeGreaterThan(30);
  expect(pasted.width).toBeGreaterThan(250);
  await expect(page.locator('#inbox a[href="mailto:maya@example.com"]')).toHaveText("Email");
  const website = page.locator('#inbox a[href="https://example.com/"]');
  await expect(website).toHaveText("🌐 Website");
  await expect(website).toHaveAttribute("title", "example.com");
  await expect(page.locator('#inbox a[href="https://example.com/book"]')).toHaveText("Book a call");
});

test("the website link shows its address on hover and opens the website", async ({ page, context }) => {
  await context.route("https://example.com/", (route) => route.fulfill({ body: "Website opened" }));
  await open(page);
  const website = preview(page).getByRole("link", { name: "Website" });
  await website.hover();
  await expect(website).toHaveAttribute("title", "example.com");
  const opening = context.waitForEvent("page");
  await website.click();
  await expect(await opening).toHaveURL("https://example.com/");
});

test("people choose what moves and how the lines open", async ({ page }) => {
  await open(page);
  const image = preview(page).locator("img");
  const before = await image.getAttribute("src");
  await page.getByText("Drop down", { exact: true }).click();
  await expect.poll(() => image.getAttribute("src")).not.toBe(before);
  await page.getByText("Picture only", { exact: true }).click();
  await expect(preview(page).getByText("maya@example.com")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Drop down" })).toHaveCount(0);
});

test("problems are shown on the field and block copying", async ({ page }) => {
  await open(page);
  await page.getByLabel("Full name").fill("");
  await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
  await expect(copyButton(page)).toBeDisabled();
  await expect(pictured(page, "Maya Okafor")).toBeVisible();
});

test("an uploaded photo changes the picture, and a bad file is explained", async ({ page }) => {
  await open(page);
  const image = preview(page).locator("img");
  const before = await image.getAttribute("src");
  await page.getByLabel("Upload photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByText("Remove photo")).toBeVisible();
  await expect.poll(() => image.getAttribute("src")).not.toBe(before);
  await page.getByLabel("Upload logo").setInputFiles({ name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await expect(page.getByText("Choose a PNG, JPEG, GIF or WebP image.")).toBeVisible();
});

test("chosen pictures are shown in the form, can be dropped in, and can be removed", async ({ page }) => {
  await open(page);
  await page.getByLabel("Upload photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  const photo = page.getByRole("img", { name: "Your photo" });
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  const files = await page.evaluateHandle((base64) => {
    const bytes = Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
    const transfer = new DataTransfer();
    transfer.items.add(new File([bytes], "logo.png", { type: "image/png" }));
    return transfer;
  }, PNG.toString("base64"));
  await page.getByText("Upload logo").dispatchEvent("drop", { dataTransfer: files });
  await expect(page.getByRole("img", { name: "Your logo" })).toBeVisible();

  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(photo).toHaveCount(0);
  await expect(page.getByLabel("Upload photo")).toBeAttached();
  await expect(page.getByRole("img", { name: "Your logo" })).toBeVisible();
});

test("a small, blurry picture can be made HD and put back", async ({ page }) => {
  test.setTimeout(60_000);
  const problems = await open(page);
  // A soft blue disc on a transparent background, 48 pixels wide.
  const small = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 48, height: 48 });
    const ctx = canvas.getContext("2d")!;
    ctx.filter = "blur(1.5px)";
    ctx.fillStyle = "#1a2360";
    ctx.arc(24, 24, 16, 0, 7);
    ctx.fill();
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Upload logo").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from(small, "base64") });
  const logo = page.getByRole("img", { name: "Your logo" });
  const measure = () =>
    logo.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      const { naturalWidth: width } = image;
      const canvas = Object.assign(document.createElement("canvas"), { width, height: width });
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      const row = [...ctx.getImageData(0, width / 2, width, 1).data];
      const alpha = row.filter((_, i) => i % 4 === 3);
      return { width, center: row.slice(width * 2, width * 2 + 4), corner: alpha[0], soft: alpha.filter((a) => a > 25 && a < 230).length / width };
    });
  const before = await measure();
  await page.getByRole("button", { name: "Make logo HD" }).click();
  await expect(page.getByText("Your logo is now HD.")).toBeVisible({ timeout: 45_000 });
  const after = await measure();
  expect(before.width).toBe(48);
  expect(after.width).toBe(192);
  expect(after.soft).toBeLessThan(before.soft * 0.7);
  expect(after.corner).toBeLessThan(5);
  [26, 35, 96, 255].forEach((value, i) => expect(Math.abs(after.center[i] - value)).toBeLessThan(12));
  await page.getByRole("button", { name: "Use the original logo" }).click();
  await expect.poll(async () => (await measure()).width).toBe(48);
  expect(problems).toEqual([]);
});

test("a picture link shows the picture, or says that it does not open", async ({ page, context }) => {
  await context.route("https://pictures.test/**", (route) =>
    route.request().url().endsWith("/me.png")
      ? route.fulfill({ body: PNG, contentType: "image/png", headers: { "access-control-allow-origin": "*" } })
      : route.fulfill({ status: 404 }),
  );
  await page.goto("/create");
  await expect(copyButton(page)).toBeEnabled();
  const link = page.getByLabel("Or paste a photo link");
  await link.fill("https://pictures.test/missing.png");
  await expect(page.getByText("No picture opens at this link.")).toBeVisible();
  await link.fill("https://pictures.test/me.png");
  await expect(page.getByRole("img", { name: "Your photo" })).toBeVisible();
});

test("optional text goes in the section the person chooses", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Add text" }).click();
  const before = await preview(page).locator("img").getAttribute("src");
  await page.getByLabel("Your text").fill("Office hours 9 to 5");
  await expect.poll(() => preview(page).locator("img").getAttribute("src")).not.toBe(before);
  await expect(pictured(page, "0199, Office hours 9 to 5")).toBeVisible();
  await page.getByLabel("Where it goes").selectOption("Under job title");
  await expect(pictured(page, "Studio, Office hours 9 to 5, maya")).toBeVisible();
  await page.getByLabel("Where it goes").selectOption("At the bottom");
  await expect(preview(page).getByText("Office hours 9 to 5")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Your text")).toHaveValue("Office hours 9 to 5");
  await page.getByRole("button", { name: "Remove text 1" }).click();
  await expect(preview(page).getByText("Office hours 9 to 5")).toHaveCount(0);
});

test("the button can be turned off and on again without losing its text", async ({ page }) => {
  await open(page);
  const show = page.getByLabel("Show a button");
  const button = preview(page).getByRole("link", { name: "Book a call" });
  await expect(show).toBeChecked();
  await expect(button).toBeVisible();
  await show.uncheck();
  await expect(button).toHaveCount(0);
  await expect(page.getByLabel("Button text")).toHaveCount(0);
  await expect(copyButton(page)).toBeEnabled();
  await page.reload();
  await expect(show).not.toBeChecked();
  await expect(preview(page).locator("img")).toBeVisible();
  await expect(button).toHaveCount(0);
  await show.check();
  await expect(page.getByLabel("Button text")).toHaveValue("Book a call");
  await expect(button).toBeVisible();
});

test("saved settings can be opened again", async ({ page }) => {
  await open(page);
  await page.getByLabel("Full name").fill("Saved Person");
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save settings" }).click();
  const file = await (await waiting).path();
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Yes, start over" }).click();
  await expect(pictured(page, "Maya Okafor")).toBeVisible();
  await page.getByLabel("Open settings").setInputFiles(file);
  await expect(pictured(page, "Saved Person")).toBeVisible();
});

test("the desktop page scrolls only inside its two panels", async ({ page }) => {
  await open(page);
  const [content, view] = await page.evaluate(() => [document.documentElement.scrollHeight, window.innerHeight]);
  expect(content).toBeLessThanOrEqual(view);
});

test("fits a phone screen without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
