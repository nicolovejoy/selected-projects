import { test, expect } from "@playwright/test";
import { projectNamesByRank } from "./projects";

test("home renders the claim and every project as a card, in order", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);

  await expect(
    page.getByRole("heading", { level: 1, name: "Nico’s agentic coding projects" }),
  ).toBeVisible();

  // One card per project file, in rank order, straight from the frontmatter.
  const expected = projectNamesByRank();
  const cards = page.locator("main a.group [data-name]");
  await expect(cards).toHaveCount(expected.length);
  await expect(cards).toHaveText(expected);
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
