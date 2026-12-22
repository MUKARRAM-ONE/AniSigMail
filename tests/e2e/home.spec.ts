import { expect, test, type Page } from "@playwright/test";

async function open(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  await page.goto("/");
  return problems;
}

test("a typed name appears in a real signature and is carried into the editor", async ({ page }) => {
  const problems = await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Email signatures that move.");
  await page.getByLabel("Your name").fill("Ana Ruiz");
  const drawn = page.getByRole("img", { name: "Signature for Ana Ruiz" });
  await expect(drawn).toHaveAttribute("src", /^data:image\/gif/, { timeout: 15_000 });
  await page.getByLabel("Your name").press("Enter");
  await expect(page).toHaveURL(/\/create$/);
  await expect(page.getByLabel("Full name")).toHaveValue("Ana Ruiz");
  expect(problems).toEqual([]);
});

test("the editor opens without a name, and its logo leads home", async ({ page }) => {
  await open(page);
  await page.getByRole("link", { name: "Open the editor" }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Maya Okafor");
  await page.getByRole("link", { name: "anisigmail" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Email signatures that move.");
});

test("animations can be chosen and paused", async ({ page }) => {
  await open(page);
  await page.getByText("Typing", { exact: true }).click();
  const signature = page.getByRole("img", { name: "Typing animation" });
  await expect(signature).toHaveAttribute("src", /open-type\.gif/);
  await page.getByRole("button", { name: "Pause animations" }).first().click();
  await expect(signature).toHaveAttribute("src", /open-type\.webp/);
  await expect(page.locator('img[src$=".gif"]')).toHaveCount(0);
});

test("animations stay still for people who asked their device for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(page.locator('img[src$=".gif"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Play animations" }).first().click();
  await expect(page.locator('img[src$=".gif"]').first()).toBeVisible();
});

test("the before and after slider works from the keyboard", async ({ page }) => {
  await open(page);
  const slider = page.getByRole("slider", { name: /flower photo/ });
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", "0% before, 100% after");
});

test("the agent prompt can be copied", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Copy for my agent" }).click();
  await expect(page.getByText("Paste it into your agent's chat.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature");
});

for (const width of [360, 768, 1024, 1440]) {
  test(`every picture loads and nothing overflows at ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const image of await page.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const link of await page.locator('nav a[href^="#"]').all()) await expect(page.locator((await link.getAttribute("href"))!)).toHaveCount(1);
  });
}
