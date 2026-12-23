import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/animations", "/layouts", "/hd", "/agents", "/help"];

async function open(page: Page, path = "/") {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  await page.goto(path);
  return problems;
}

test("a typed name appears in a real signature and is carried into the editor", async ({ page }) => {
  const problems = await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Email signatures that move.");
  await page.getByLabel("Your name").fill("Ana Ruiz");
  const drawn = page.getByRole("img", { name: "Signature for Ana Ruiz" });
  await expect(drawn).toHaveAttribute("src", /^data:image\/gif/, { timeout: 15_000 });
  await page.getByLabel("Your name").press("Enter");
  await expect(page).toHaveURL(/\/create\/?$/);
  await expect(page.getByLabel("Full name")).toHaveValue("Ana Ruiz");
  expect(problems).toEqual([]);
});

test("the editor opens without a name, and its logo leads home", async ({ page }) => {
  await open(page);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Open the editor" }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Maya Okafor");
  await page.getByRole("link", { name: "anisigmail" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Email signatures that move.");
});

test("animations can be chosen and paused", async ({ page }) => {
  await open(page, "/animations");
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
  await open(page, "/hd");
  const slider = page.getByRole("slider", { name: /flower photo/ });
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", "0% before, 100% after");
});

test("the agent prompt can be copied", async ({ page }) => {
  await open(page, "/agents");
  await page.getByRole("button", { name: "Copy for my agent" }).click();
  await expect(page.getByText("Paste it into your agent's chat.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature");
});

test("the header leads to every page and marks the current one", async ({ page }) => {
  const problems = await open(page);
  const menu = page.getByRole("navigation", { name: "Main" });
  const titles = new Set([await page.title()]);
  for (const [name, path] of [["Animations", "/animations"], ["Layouts", "/layouts"], ["Make it HD", "/hd"], ["AI agents", "/agents"], ["Help", "/help"]]) {
    await menu.getByRole("link", { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}/?$`));
    await expect(menu.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(PAGES.length);
  expect(problems).toEqual([]);
});

test("the phone menu opens, leads to a page and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page);
  const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Layouts" });
  await expect(link).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await link.click();
  await expect(page).toHaveURL(/\/layouts\/?$/);
  await expect(link).toBeHidden();
});

test("a layout or animation can be opened in the editor without losing details", async ({ page }) => {
  await open(page, "/create");
  await page.getByLabel("Full name").fill("Ana Ruiz");
  await page.goto("/layouts");
  await page.getByRole("button", { name: "Use Banner" }).click();
  await expect(page.getByRole("radio", { name: "Banner" })).toBeChecked();
  await expect(page.getByLabel("Full name")).toHaveValue("Ana Ruiz");
  await page.goto("/animations");
  await page.getByText("Zoom", { exact: true }).click();
  await page.getByRole("button", { name: "Use this animation" }).click();
  await expect(page.getByRole("radio", { name: "Zoom" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Banner" })).toBeChecked();
});

test("each agent has its own install command", async ({ page }) => {
  await open(page, "/agents");
  await page.getByText("Cursor", { exact: true }).click();
  await page.getByRole("button", { name: "Copy command" }).click();
  await expect(page.getByText("Paste it into a terminal.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -a cursor");
});

for (const path of PAGES) {
  test(`every picture on ${path} loads and nothing overflows at any width`, async ({ page }) => {
    await open(page, path);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    for (const image of await page.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    }
  });
}
