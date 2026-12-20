import { test, expect } from "@playwright/test";
import { defaultLocale, locales, pathPrefix } from "../lib/i18n";

// Every reader-facing page names itself as canonical and lists the same page in
// every language, plus x-default (the default locale's URL). The specs loop over
// the locale list, so a new language is covered with no edit here. Expected URLs
// are built from the prefixes alone, not with the helper under test.
const ORIGIN = "https://www.pianohouseproject.org";

/** One page of each kind, as its default-locale path. */
const pages = [
  { kind: "home", path: "/" },
  { kind: "about", path: "/about" },
  { kind: "connect", path: "/connect" },
  { kind: "lessons", path: "/vibe-coding-lessons" },
  { kind: "signin", path: "/signin" },
  { kind: "category", path: "/music" },
  { kind: "project", path: "/projects/musicforge" },
];

const sitePath = (locale: (typeof locales)[number], path: string) =>
  path === "/" ? pathPrefix[locale] || "/" : `${pathPrefix[locale]}${path}`;
// Next prints a bare origin without the trailing slash.
const absolute = (locale: (typeof locales)[number], path: string) =>
  `${ORIGIN}${sitePath(locale, path)}`.replace(/\/$/, "");

for (const locale of locales) {
  for (const { kind, path } of pages) {
    test(`${locale} ${kind} page has canonical and the full hreflang set`, async ({ page }) => {
      const res = await page.goto(sitePath(locale, path));
      expect(res?.status()).toBe(200);

      const canonical = page.locator('head link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      await expect(canonical).toHaveAttribute("href", absolute(locale, path));

      const expected = Object.fromEntries([
        ...locales.map((l) => [l, absolute(l, path)]),
        ["x-default", absolute(defaultLocale, path)],
      ]);
      const alternates = page.locator('head link[rel="alternate"][hreflang]');
      await expect(alternates).toHaveCount(locales.length + 1);
      const actual = Object.fromEntries(
        await alternates.evaluateAll((els) =>
          els.map((el) => [el.getAttribute("hreflang"), el.getAttribute("href")]),
        ),
      );
      expect(actual).toEqual(expected);
    });
  }
}
