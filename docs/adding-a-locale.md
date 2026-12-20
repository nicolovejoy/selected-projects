# Adding a language

The locale list is `locales` in `lib/i18n.ts`. English (`defaultLocale`) lives at the unprefixed URLs; every other locale mirrors each route under its prefix and overlays the English content. The examples below are from Spanish (`es` under `/es`), added 2026-12-20 as the third language by following these steps.

Four things make a language: one entry in the locale list, one strings block, one content folder, one route group. Steps 5 and 6 are the imports and literals that cannot be derived. After step 1, `npx tsc --noEmit` and `npm run check` list everything still missing, so the order below is only a suggestion.

## 1. The locale list: `lib/i18n.ts`

Add the code to `locales`, then fill each per-locale map (tsc fails until all are filled):

- `pathPrefix`: `es: "/es"`. Must be `"/" + ` a folder name; it is also the folder inside the route group.
- `intlTag`: `es: "es-ES"`, for dates, numbers and plural rules.
- `ogLocale`: `es: "es_ES"`, for `og:locale`.
- `hour12`: whether the footer build time prints as am/pm.

Keep `locales`, `defaultLocale` and `pathPrefix` as plain literals: `scripts/check-content.mjs` reads them from the file as text.

## 2. The strings block: `content/strings.ts`

Copy the `fr` block to `const es: Strings = { … }`, translate it, and add `es` to the exported `strings` record. A missing key fails tsc.

- `site.langLink` is the switcher's link *to* this language, written in this language (`{ label: "ES", aria: "Leer en español" }`).
- `site.translationNote` discloses a machine translation in the footer; leave it set until a person has reviewed the copy.
- Plural nouns go through `plural()` in `lib/i18n.ts`, which treats the CLDR "one" form as singular and everything else as plural. A language with more plural forms needs that function extended first.

## 3. The content folder: `content/es/`

Copy `content/fr/` and translate:

- `home.mdx`, `about.mdx`, `connect.mdx`, `vibe-coding-lessons.mdx`.
- `projects/<slug>.mdx` for every file in `content/projects/`. Each exports only `metadata = { tagline }` (plus optional `hard`, `facts`) and the translated body; name, status, url and the rest come from the English file.
- Links inside the MDX point at `/es/...`.
- Once the translations are in, record that they match the English: `npm run stamp -- es` writes `content/es/source-hashes.json`. `npm run check` fails until every file is stamped, and again whenever an English file changes after its stamp (see "Keeping the translations current" in `docs/editing.md`).
- Write the term choices down as you go, one glossary per language: `docs/es-glossary.md` is the model (English, translation, one-line reason).

## 4. The route group: `app/(es)/`

Copy `app/(fr)` to `app/(es)`, rename the inner `fr` folder to `es`, and replace `"fr"` with `"es"` in every file (each is a one-line wrapper that passes a locale; `projects/page.tsx` redirects to `/es`, `loading.tsx` reads `strings["es"]`). `npm run check` fails if a route file under `app/(en)` has no twin.

## 5. Imports, by hand

MDX files are static imports, so each new file is one import line plus one entry:

- `lib/projects.ts`: import every `content/es/projects/*.mdx` and add an `es: { … }` block to `overlays`.
- `components/pages/simple.tsx`: `about` and `vibe-coding-lessons`, an `es` entry in each of `docs.about` and `docs.lessons`.
- `components/pages/forms.tsx`: `connect`, an `es` entry in `connectDocs`.

tsc fails on a missing block; `npm run check` fails on a missing project import.

## 6. Literals, by hand

- `proxy.ts`: add `"/es/projects/:slug"` to `config.matcher`. Next reads the matcher statically, so it cannot come from the list. Without it an unknown `/es/projects/<slug>` answers 200.
- `app/global-not-found.tsx`: add a home link to `/es`.

`npm run check` fails if either is missing.

## Derived from the list, nothing to do

- The language switcher (`components/lang-switch.tsx`) renders one link per other locale as inline codes on one row, a middle dot between them ("FR · ES"), in the desktop nav and the phone menu. Each added language widens the desktop nav by one code: check that it still fits on one line at 640px wide, where the desktop nav starts.
- Redirects for retired paths in `next.config.ts`.
- `og:locale`, `<html lang>`, date and number formatting.
- Server actions read the form's `locale` field through `parseLocale()`.
- `hreflang` links and the canonical URL: `pageAlternates()` in `lib/i18n.ts` builds them from the list (every locale plus `x-default`, which is the English URL), and each page's `generateMetadata` emits them. `e2e/hreflang.spec.ts` loops over the list too.

## Not handled yet

- `e2e/` has one spec per translated language (`french.spec.ts`, `spanish.spec.ts`), plus `hreflang.spec.ts`; copy one for the new language.
- There is no sitemap. If one is added, give each entry `hreflangAlternates(path)` as its `alternates.languages`.
- `og:url` and `metadataBase` (`components/root-shell.tsx`) still use the apex domain, which redirects to `www`; canonical and `hreflang` links use `www`.
- Emails, the post-sign-in redirect, the OG card and the 404 page for unmatched URLs stay in English (see `docs/editing.md`).
- The French glossary lives in prompt-lab (`prompt-lab/workflow/localization/fr-glossary.md`); the Spanish one is here (`docs/es-glossary.md`).

## Verify

Regenerate route types:

```
npx next typegen
```

Typecheck:

```
npx tsc --noEmit
```

Check content and mirrors:

```
npm run check
```

Build:

```
npm run build
```

Then open `/es`, `/es/about`, a project page, a category page and `/es/projects/nope` (must be a 404), and use the switcher from each.
