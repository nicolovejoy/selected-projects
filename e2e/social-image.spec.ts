import { test, expect } from "@playwright/test";

// The route groups' root layouts set their own `openGraph`, which replaces the
// block app/opengraph-image.tsx would fill in. Without an explicit image there,
// shared links show no picture, though /opengraph-image itself still works.
for (const path of ["/", "/about", "/projects/musicforge", "/fr", "/fr/projects/musicforge"]) {
  test(`${path} names a social image that loads`, async ({ page, request }) => {
    await page.goto(path);
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      const tag = page.locator(selector);
      await expect(tag).toHaveCount(1);
      const url = new URL((await tag.getAttribute("content"))!);
      expect(url.origin).toBe("https://www.pianohouseproject.org");
      const res = await request.get(url.pathname + url.search);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
    }
  });
}
