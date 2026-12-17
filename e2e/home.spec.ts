import { test, expect } from "@playwright/test";

test("home renders the claim and every project as a card, in order", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);

  await expect(
    page.getByRole("heading", { level: 1, name: "Nico’s agentic coding projects" }),
  ).toBeVisible();

  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["13 projects"]);
  await expect(page.locator("main a.group [data-name]")).toHaveText([
    "MusicForge",
    "Tideline",
    "PRNTD",
    "anomatom",
    "L6",
    "iBuild4You",
    "SkiTrack",
    "Split Recording",
    "Prompt Lab",
    "Raconte",
    "Bakery Louise",
    "Rock Sculpture",
    "Selected Projects",
  ]);
});

test("a project card links to its detail page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Prompt Lab/ }).click();
  await expect(page).toHaveURL(/\/projects\/prompt-lab$/);
  await expect(page.getByRole("heading", { level: 1, name: /prompt lab/i })).toBeVisible();
});

test("the claim and Get in touch sit above the fold on an iPhone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const loc of [
    page.getByRole("heading", { level: 1 }),
    page.getByRole("link", { name: "Get in touch" }),
  ]) {
    const box = await loc.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  }
});

test("the contribution calendar shows when a GitHub token is configured", async ({ page }) => {
  test.skip(!process.env.GITHUB_TOKEN, "GITHUB_TOKEN unset: calendar is omitted by design");
  await page.goto("/");
  await expect(page.locator('main figure [role="img"]')).toBeVisible();
});
