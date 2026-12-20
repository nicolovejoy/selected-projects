/**
 * Locale plumbing, and the single source for which languages the site has.
 * The default locale lives at the unprefixed URLs it always has; every other
 * locale mirrors each reader-facing route under its own prefix (/fr, …). Each
 * language is a separate root layout (app/(en), app/(fr), …), so there is no
 * [lang] param and no change to how the default routes prerender.
 *
 * Chrome strings live in content/strings.ts; long-form copy in content/ for the
 * default locale and content/<locale>/ for the others.
 *
 * Adding a language: docs/adding-a-locale.md. Every per-locale map below is a
 * Record<Locale, …>, so a new entry in `locales` fails tsc until each is filled.
 * lib/locales.mjs (for the plain-Node scripts) reads `locales`, `defaultLocale` and `pathPrefix`
 * from this file as text, so keep those three as plain literals.
 */

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];

/** The language at the unprefixed URLs. Other locales overlay its content. */
export const defaultLocale = "en" satisfies Locale;
/** Every locale that is a translation of the default one. */
export type TranslatedLocale = Exclude<Locale, typeof defaultLocale>;
export const translatedLocales = locales.filter(
  (l): l is TranslatedLocale => l !== defaultLocale,
);

/** URL prefix per locale; "" for the default. Matches the folder inside the
 *  locale's route group: app/(fr)/fr. */
export const pathPrefix: Record<Locale, string> = { en: "", fr: "/fr", es: "/es" };

/** BCP-47 tag for Intl date/number formatting. */
export const intlTag: Record<Locale, string> = { en: "en-US", fr: "fr-FR", es: "es-ES" };

/** Open Graph `og:locale` value. */
export const ogLocale: Record<Locale, string> = { en: "en_US", fr: "fr_FR", es: "es_ES" };

/** Whether clock times print as 12-hour (am/pm) or 24-hour. */
export const hour12: Record<Locale, boolean> = { en: true, fr: false, es: false };

export function isLocale(value: unknown): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}

/** Read a locale from untrusted input (a form field); anything else is the default. */
export function parseLocale(value: unknown): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/** Prefix a site-internal path for the given locale: ("fr", "/about") → "/fr/about". */
export function localePath(locale: Locale, path: string): string {
  const prefix = pathPrefix[locale];
  if (!prefix) return path;
  return path === "/" ? prefix : `${prefix}${path}`;
}

/** Split a pathname as the browser sees it into its locale and the unprefixed path. */
export function splitLocalePath(pathname: string): { locale: Locale; path: string } {
  for (const locale of locales) {
    const prefix = pathPrefix[locale];
    if (prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return { locale, path: pathname.slice(prefix.length) || "/" };
    }
  }
  return { locale: defaultLocale, path: pathname };
}

/** The same page in every other language, in `locales` order. */
export function alternatePaths(pathname: string): { locale: Locale; path: string }[] {
  const current = splitLocalePath(pathname);
  return locales
    .filter((locale) => locale !== current.locale)
    .map((locale) => ({ locale, path: localePath(locale, current.path) }));
}

/** Canonical origin for absolute URLs in metadata. The apex 307s to www. */
export const siteOrigin = "https://www.pianohouseproject.org";

/**
 * hreflang alternates for one page, as absolute URLs: every locale, plus
 * `x-default` pointing at the default locale's URL. Takes the pathname in any
 * language ("/about" or "/fr/about" give the same answer).
 */
export function hreflangAlternates(pathname: string): Record<Locale | "x-default", string> {
  const { path } = splitLocalePath(pathname);
  const url = (locale: Locale) => `${siteOrigin}${localePath(locale, path)}`;
  return {
    ...(Object.fromEntries(locales.map((l) => [l, url(l)])) as Record<Locale, string>),
    "x-default": url(defaultLocale),
  };
}

/**
 * The `alternates` block of a page's metadata: a self-referencing canonical and
 * the hreflang set. `path` is the unprefixed (default-locale) path.
 */
export function pageAlternates(
  locale: Locale,
  path: string,
): { canonical: string; languages: Record<string, string> } {
  const languages = hreflangAlternates(path);
  return { canonical: languages[locale], languages };
}

/**
 * Format a date-ish string ("YYYY-MM-DD HH:MM:SS" UTC from SQLite, or ISO).
 * The zone is always explicit, so output never depends on where this runs: a
 * bare "YYYY-MM-DD" is already a calendar day and prints as is, and a timestamp
 * prints as the Pacific day it fell on.
 */
export function formatDate(
  iso: string,
  locale: Locale,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" },
): string {
  const normalized = /^\d{4}-\d{2}-\d{2} \d/.test(iso) ? iso.replace(" ", "T") + "Z" : iso;
  const timeZone = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? "UTC" : "America/Los_Angeles";
  return new Date(normalized).toLocaleDateString(intlTag[locale], { timeZone, ...opts });
}

/** "1 session" / "3 sessions". French treats 0 and 1 as singular (CLDR "one"). */
export function plural(n: number, one: string, other: string, locale: Locale): string {
  const form = new Intl.PluralRules(intlTag[locale]).select(n);
  // Locale digit grouping: 2,073 commits / 2 073 commits.
  return `${new Intl.NumberFormat(intlTag[locale]).format(n)} ${form === "one" ? one : other}`;
}
