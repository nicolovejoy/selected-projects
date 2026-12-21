# Editing the site

All visible copy lives in `content/`. Pages and layout chrome import from there — you should not need to touch TSX files for word changes.

The site is in three languages: English at the usual URLs, French mirrored under `/fr` and Spanish under `/es` (`/fr`, `/es/about`, `/fr/projects/<slug>`, …). Every English file below has a French and a Spanish twin, so **an English copy edit means a matching edit in each translation** — `npm run check` fails if a twin is missing, and if an English file changed since a twin was last stamped (see "Keeping the translations current" below). `content/strings.ts` is not covered by the stale check. The list of languages lives in `lib/i18n.ts`; to add one, see `docs/adding-a-locale.md`.

## Short UI strings (every language)

`content/strings.ts` — every short string in the chrome and forms (nav, footer, buttons, labels, form errors, status names, category names), as one object per language: `en`, `fr` and `es`. `fr` and `es` are typed as `typeof en`, so adding a key to one and not the others fails `tsc`. `content/site.ts` is now just `strings.en.site`, kept for the OG card.

The `site` block holds:

- `title` — site name (browser tab, header link).
- `tagline` — terse form, drawn as type on the OG card. Not a meta description; the list form makes a poor search snippet.
- `description` — prose form, for `<meta name="description">` and the text beneath social cards. Deliberately a different string from `tagline`.
- `footerTagline` — full footer line ("the piano house project — music, art, products, and tools.").
- `navLabels` — header nav labels (`about`, `lessons`, `connect`, `signIn`).
- `translationNote` — footer line shown only on translated pages ("Traduit de l’anglais par Claude.", "Traducido del inglés por Claude."), per tenet 1. Clear a language's note once a person has reviewed that translation.

## Standalone pages

Translations live at the same name under `content/fr/` and `content/es/` (e.g. `content/fr/about.mdx`). Internal links inside translated MDX point at `/fr/...` or `/es/...`; `<MachineNote>` there takes `label="par claude"` (French) or `label="de claude"` (Spanish). Spanish term choices are in `docs/es-glossary.md`.

`content/home.mdx` — the intro paragraph under the heading. Only the body is used; `metadata.title` is exported but unread (the H1 comes from `strings.home.heading`). The paragraph is hidden on phones — it's the one element that pushes the four category tiles into scrolling.

`content/connect.mdx` — `/connect` page. `metadata.title` is the H1; the body is the line above the connect form.

`content/about.mdx` — `/about` page body. `metadata.title` is the H1.

## Project content

`content/projects/<slug>.mdx` — one file per project, with its twins at `content/fr/projects/<slug>.mdx` and `content/es/projects/<slug>.mdx` (`ls content/projects` for the current list; `npm run check` fails if one isn't registered in `lib/projects.ts`). Each has:

- **Frontmatter** (`export const metadata = { ... }`) — the project's `name`, `tagline`, `status`, `category`, `url`, and `github` repo slug. Status must be one of `live`, `beta`, `alpha`, `demo`, `concept`; category one of `music`, `art`, `products`, `tools`. Category decides which category page lists the project. `rank` is required and unique: it sets the order of the cards on the home page. Optional `cardImage` sets a curated card image (`/cards/<slug>.jpg`, see `assets/README.md`) that overrides the live `og:image` scrape. Optional `embed: true` opens the split-pane live preview of `url` by default on desktop (below 1024px it is an external link); the home tile gets a "live preview" button too. `embedUrl` overrides what the preview loads (a deep link to a starting state). Optional `ibuild4you: true` lists the project in the "built with iBuild4You" grid on the ibuild4you page and adds a header label linking there; never set on ibuild4you itself.
- **Body** — the prose description shown on `/projects/<slug>`. Plain markdown. Paragraph breaks are blank lines.

Translations: `content/fr/projects/<slug>.mdx` and `content/es/projects/<slug>.mdx` export only `metadata = { tagline }` (plus `hard` and `facts` where the English has them) and the translated body. Name, status, url, etc. always come from the English file, so they can't drift.

To add a new project: drop a new `.mdx` file here and its twins in `content/fr/projects/` and `content/es/projects/`, then add the import lines to `lib/projects.ts` (`entries`, `overlays.fr` and `overlays.es`).

## Keeping the translations current

Each translation has a manifest, `content/fr/source-hashes.json` and `content/es/source-hashes.json`. It records, for each English `.mdx` file with a twin, a hash of the part a translator works from: the body, plus the frontmatter fields the translated files carry their own copy of (`title`, `tagline`, `hard`, `facts`). Other fields (`name`, `status`, `url`, `rank`, `cardImage`, …) are not hashed, so changing them never flags a translation.

When you edit English copy, `npm run check` (and so the pre-push hook and CI) fails and names the file once per language. To clear it, for each language:

1. Update the twin (`content/fr/<same path>`, `content/es/<same path>`).
2. Stamp the English file for that language, which records its new hash.

French:

```
npm run stamp -- fr content/projects/prntd.mdx
```

Spanish:

```
npm run stamp -- es content/projects/prntd.mdx
```

3. Commit the English file, the translated files and both manifests together.

`npm run stamp -- <locale>` with no path stamps every file. A stamp is a claim that the translation matches the English, and nothing verifies the claim, so stamp only what you have actually looked at. If the English edit needs no change in a translation (a typo fix, say), stamping alone is correct.

`npm run fr:stamp` is shorthand for `npm run stamp -- fr`; every translated language has its own manifest (`content/<locale>/source-hashes.json`) and is stamped separately, because a stamp is a claim about one translation.

The list of translated fields is `TRANSLATED_FIELDS` in `lib/source-hash.mjs`. `check` fails if a translated file uses a frontmatter field that is not on it. The manifest is not page content; nothing on the site reads it.

## What you generally don't edit

- `lib/projects.ts` — TypeScript that imports the project MDX files. Edit only when adding/removing a project (one new import line per language per addition).
- `components/pages/*.tsx` — the page bodies, shared by every language. Edit if you want to change page *structure*, not its words.
- `app/(en)/**`, `app/(fr)/fr/**` and `app/(es)/es/**` — one-line route wrappers that pick a locale. Three root layouts (one per language) so each sets its own `<html lang>`; `app/global-not-found.tsx` covers unmatched URLs.
- `components/nav.tsx`, `components/root-shell.tsx`, `app/opengraph-image.tsx` — read from `content/strings.ts`. Edit that instead.

## What stays in English on translated pages

- Weekly rollups and session summaries in the « évolution » / «evolución» block and the feed — written by Claude upstream in prompt-lab, in English (marked `lang="en"`).
- Notes posted by readers, and OG preview titles scraped from project sites.
- The sign-in email and the post-sign-in redirect (`/api/auth/verify` lands on `/`).
- The OG share card, and the 404 page for completely unmatched URLs.

## How to preview an edit

```
npm run dev
```

Open http://localhost:3000. Most content edits hot-reload without a restart.

## How to deploy an edit

Commit and push to `main`. Vercel auto-deploys to https://pianohouseproject.org, usually within ~2 minutes — though a deploy has sat in "Initializing" for 10+ before clearing on its own.

Stage explicit paths, not `-A` — `git add -A` once swept a stray agent screenshot into a commit.

```
git add content/ && git commit -m "Update <whatever>" && git push
```
