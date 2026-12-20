import { test, expect } from "@playwright/test";
import { projectNamesByRank } from "./projects";

// Spanish mirror under /es: its own root layout (lang="es"), Spanish chrome and
// copy, links stay inside /es, and the switcher offers both other languages.

test("Spanish home renders in Spanish with Spanish nav links", async ({ page }) => {
  const res = await page.goto("/es");
  expect(res?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Los proyectos de desarrollo agéntico de Nico",
  );

  const nav = page.locator("header");
  await expect(nav.getByRole("link", { name: "acerca de" })).toHaveAttribute("href", "/es/about");
  await expect(page.getByText("Traducido del inglés por Claude.")).toBeVisible();
});

test("Spanish home renders every project as a card, in rank order", async ({ page }) => {
  await page.goto("/es");
  // Names are not translated: the Spanish files carry only tagline and body.
  const expected = projectNamesByRank();
  const cards = page.locator("main a.group [data-name]");
  await expect(cards).toHaveCount(expected.length);
  await expect(cards).toHaveText(expected);
});

test("Spanish project page shows the translated body and localized chrome", async ({ page }) => {
  await page.goto("/es/projects/musicforge");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { name: "MusicForge", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "← Todos los proyectos" })).toHaveAttribute("href", "/es");
  await expect(page.getByText("acerca de", { exact: true }).first()).toBeVisible();
  await expect(page.locator("article")).toContainText("partituras");
});

test("Spanish category page links into Spanish project pages", async ({ page }) => {
  await page.goto("/es/music");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Música");
  const row = page.getByRole("link", { name: "MusicForge: página del proyecto" });
  await expect(row).toHaveAttribute("href", "/es/projects/musicforge");
});

test("Spanish connect form labels are Spanish", async ({ page }) => {
  await page.goto("/es/connect");
  await expect(page.getByLabel("Nombre")).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar" })).toBeVisible();
});

for (const path of ["/es/projects/nope", "/es/nope"]) {
  test(`${path} returns 404`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(404);
  });
}

test("the switcher offers both other languages, each with hreflang and a label", async ({ page }) => {
  await page.goto("/es/about");
  const nav = page.locator("header");
  const en = nav.getByRole("link", { name: "Read in English" });
  const fr = nav.getByRole("link", { name: "Lire en français" });
  await expect(en).toHaveAttribute("href", "/about");
  await expect(en).toHaveAttribute("hreflang", "en");
  await expect(en).toHaveText("EN");
  await expect(fr).toHaveAttribute("href", "/fr/about");
  await expect(fr).toHaveAttribute("hreflang", "fr");
  await expect(fr).toHaveText("FR");
  await expect(nav.getByRole("link", { name: "Leer en español" })).toHaveCount(0);
});

test("the switcher goes en → es → fr → en from a project page", async ({ page }) => {
  await page.goto("/projects/musicforge");
  const nav = page.locator("header");

  await nav.getByRole("link", { name: "Leer en español" }).click();
  await expect(page).toHaveURL(/\/es\/projects\/musicforge$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await nav.getByRole("link", { name: "Lire en français" }).click();
  await expect(page).toHaveURL(/\/fr\/projects\/musicforge$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");

  await nav.getByRole("link", { name: "Read in English" }).click();
  await expect(page).toHaveURL(/\/projects\/musicforge$/);
  await expect(page).not.toHaveURL(/\/(fr|es)\//);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the switcher fits a 320px phone menu on one row", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/es/projects/musicforge");
  const menu = page.getByRole("button", { name: "Menú" });
  const en = page.locator("header").getByRole("link", { name: "Read in English" });
  // A bare <button> has no pre-hydration fallback: retry the click until it lands.
  await expect(async () => {
    if (!(await en.isVisible())) await menu.click();
    await expect(en).toBeVisible({ timeout: 1000 });
  }).toPass();
  const fr = page.locator("header").getByRole("link", { name: "Lire en français" });
  const a = (await en.boundingBox())!;
  const b = (await fr.boundingBox())!;
  expect(Math.abs(a.y - b.y)).toBeLessThan(1);
  expect(b.x).toBeGreaterThan(a.x + a.width);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
