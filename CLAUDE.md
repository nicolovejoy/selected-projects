<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Sourcing project copy

Before drafting taglines/descriptions for the featured projects in `lib/projects.ts`, run `/ask` for each project to pull recent session summaries and weekly rollups from the prompt-history store. Those reflect current direction and active work; the in-repo READMEs often lag (or are still create-next-app boilerplate). Confirm copy with Nico before committing.

Projects (slug → repo if different): musicforge, prntd, rocksculpture (repo: `~/src/showcase`), ibuild4you, prompt-lab, tideline, bakerylouise (repo: `~/src/bakerylouise-v1`), skitrack (repo: `person-tracking`, deliberately no `historyKey`). (lojong removed from the site 2026-07-05 — portfolio focus.) MDX files set an explicit `historyKey` when slug ≠ repo dir name.

## Where editable text lives

See `docs/editing.md` for the canonical map. All visible copy lives in `content/`: pages are MDX (`home.mdx`, `connect.mdx`, `about.mdx`, `projects/*.mdx`) and short UI strings (title, description, nav, buttons, form errors) are in `content/strings.ts`. **The site is bilingual** — French mirrors every reader-facing route under `/fr`, with copy in `content/fr/` and the `fr` half of `strings.ts`. Any English copy change needs its French twin updated too. Site is live at `https://pianohouseproject.org` (Vercel).

`site.tagline` and `site.description` are deliberately different strings: the tagline is the terse form drawn on the OG card, the description is the prose form for `<meta name="description">` and the text beneath social cards. Don't collapse them — the list form makes a poor search snippet.

**Naming.** Lowercase "the piano house project" is *this site*; Title Case "the Piano House Project" is the umbrella for all of Nico's work. "the Piano House" (in `about.mdx`) is the actual house. All three are correct in their place.

## Cross-agent handoff

This repo coordinates with `prompt-lab` (the producer of `public_session_summaries` / `public_weekly_rollups`) via an append-only shared file at `~/src/.handoff/selected-projects-prompt-lab.md`. **Read it at session start** alongside `/readup`. New cross-repo asks (bug reports about the public tables, schema changes, expected-behavior clarifications) go there as a new entry under `## Active`. When an entry is acted on, move it under `## Archived` with a one-line outcome. See the file's own header for the entry format. Cross-repo GitHub issues remain valid for anything the public web should see; the handoff file is for working-state coordination.

## Environments

See `docs/environments.md`. Local dev uses `file:dev.db` (init: `npm run db:migrate`); preview deploys use the `pianohouse-preview` Turso DB; only production touches the prod DB (`pianohouse`). Prod smoke tests use plus-addressed accounts (`nlovejoy+<label>@me.com`), cleaned up after.

## Local checks

`npm run check` validates content/ — project frontmatter, status/category enums, `image`/`cardImage` references resolve under `public/`, `lib/projects.ts` imports every `.mdx` file. A `simple-git-hooks` pre-push runs `check` + `next build` automatically; bypass with `SKIP_SIMPLE_GIT_HOOKS=1 git push` if you really need to.

## Next steps

Older "Done" entries (through 2026-11-11) live in `docs/roadmap-archive.md`; standing gotchas stay here.

**Gotchas learned 2026-07-19 (afternoon):** (1) **A squash merge silently dropped three commits** — PR #8's recorded head went stale, GitHub squashed without them, and prod shipped without the dark-mode fixes. Always `git diff <branch-tip> main` after merging, and check `gh pr view --json headRefOid` matches local HEAD before. (2) `git add -A` swept a subagent's screenshot into a commit; root `*.png` is now gitignored. (3) An agent ran `npm run db:migrate` against the remote Turso DB because `.env.local` was left pointing at `libsql://` after a prod-access swap — hence the `--remote` guard.

**Gotchas learned 2026-07-19 (evening):** (1) **Never trust OG-image code by reading it** — render the PNG. The first fix here made the card *worse* (Satori wrapped the bold span onto two lines) and only rendering caught it. `curl localhost:3000/opengraph-image` in dev, then Read the file. (2) A Vercel production deploy sat in **"Initializing" with a 0ms build for ~10 minutes** — their queue stalling, not our code. It cleared on its own; don't redeploy reflexively. (3) The `next/font` PostToolUse hint on `app/opengraph-image.tsx` is a **false positive** — `ImageResponse` needs raw font ArrayBuffers, which `next/font` doesn't expose. Ignore it.

**Gotchas learned 2026-07-21 (issue #12):** (1) **`router.replace`/`push` is a real navigation on a dynamic route, not a shallow URL update.** This route is force-dynamic (`getSessionUser()` reads `cookies()`), so calling the Next router to toggle `?preview=1` round-tripped to the server and raced/reverted the query param under load. Fixed with `window.history.replaceState` directly — Next patches it to keep `usePathname`/`useSearchParams` in sync everywhere, with no refetch (the documented "shallow routing" pattern, `node_modules/next/dist/docs/01-app/02-guides/single-page-applications.md`). (2) **A plain `<button>` has no pre-hydration fallback.** Unlike this repo's existing tests (which all click real `<Link>` `<a href>` elements — actionable via the browser before React attaches anything), a click on a bare `<button>` that lands before hydration completes is silently swallowed: Playwright confirms the DOM node is clickable, not that a listener exists yet. Symptom was ~20% flaky "URL never changed, zero console output" failures. Fixed test-side with a self-retrying click-then-assert helper (`toPass`) instead of leaning on `networkidle`. (3) **Tailwind v4's container-query breakpoint scale (`@sm`=24rem) is narrower than its viewport scale (`sm`=40rem) — they don't correspond 1:1.** The detail header's title/OG-card row used viewport `sm:flex-row`, which still fired inside the split view's ~400px-wide right column and overlapped the title with the card. Converting to a container query needed `@xl` (36rem/576px), not `@sm`, to land between the split column's ~400px and the full page's ~720px. Caught only by rendering a screenshot, not by reading the class names.

**Gotchas learned 2026-08-02:** (1) `cacheComponents: true` **removes** the `dynamic`/`dynamicParams`/`revalidate`/`fetchCache` segment configs — including `force-dynamic` on the UptimeRobot-monitored `/api/health`, and the already-inert `revalidate = 86400` on `/projects/[slug]`. (2) **`use cache: private` does NOT make a shell static** — it executes every render and is excluded from shell generation; plain `<Suspense>` is the mechanism. (3) `use cache` keys include the **Build ID**, so every deploy cold-starts every entry, where `unstable_cache` persisted across deploys — a real risk for `lib/github.ts` and GitHub rate limits. (4) `Date.now()` inside `use cache` **executes once at build time** — would freeze the contribution calendar. **Resolved 2026-09-25:** the entry fills at request time (`fetchCommitActivity` is never prerendered) with an `hours` lifetime, so it stays current. (5) `staleTimes.static` silently also rewrites the `default` `cacheLife` profile's `stale`.

**Gotchas learned 2026-08-02 (from actually enabling it):** (6) **`app/loading.tsx` is load-bearing — do NOT delete it.** It supplies the Suspense boundary the *page bodies'* session reads sit inside, which is why `/`, `/connect`, `/vibe-coding-lessons` and `/signin` never errored despite all calling `getSessionUser()`. Nav was the only thing above it. Last session's note that it might be redundant post-PPR was exactly backwards. (7) **`cacheComponents` demotes both metadata image routes (`/icon`, `/opengraph-image`) from static to dynamic** — that put a Google Fonts round-trip on every OG request (423ms); `'use cache'` + `cacheLife('max')` on the font loader gets it to ~17ms warm. Docs are silent on this. (8) **`unstable_cache` does NOT error under the flag** — all three call sites compile, typecheck and prerender untouched, so migrating them is a performance call, not forced.

**Gotchas learned 2026-09-25 (`unstable_instant`):** (9) `unstable_instant` with `prefetch: "static"` still demands `samples` for every cookie and param read anywhere in the route tree, the root layout included, Suspense or not — undocumented; `instant.md`'s prose implies Suspense alone suffices, but the validator throws on any undeclared cookie/param name regardless of boundary placement. Once samples cover the known dynamic reads, the validator goes on to check real blocking structure (an un-Suspended `await params`, for example), which is the useful signal it's meant to give. (10) **A fully static page can't carry `unstable_instant` in 16.2.4.** With no dynamic hole left, the validator flags the root layout's plain static `metadata` as runtime data (E1085, "the page would have been entirely prerenderable"), and the build fails. It only reports metadata when nothing else on the page is dynamic, which is why `/` passed while it still had the streamed sign-in link. So `/` carries no `unstable_instant`; revisit on a Next upgrade.

**Gotchas learned 2026-09-25 (late):** (11) **The apex domain 307s to `www.`** — curl against `https://pianohouseproject.org/...` measures only the redirect; hit `www.` directly. (12) The secrets hook blocks any *shell command* whose text contains the dot-env string — including `node_modules/@next/env` paths, and the literal filename inside a commit message, PR body, or heredoc. Say "local env file", or use the Edit tool for doc edits. (13) After a squash merge, `git diff <branch> main` against a stale local `main` shows the whole PR as missing — fetch and diff against `origin/main`.

**Gotchas learned 2026-10-15 (Vercel CLI 63.1.2):** (14) **`vercel env add` ignores piped stdin** — it prompts `? Value?` and exits when stdin closes, saving nothing, with no error. Pass `--sensitive --value "$(op read op://…)"` instead; the value never prints. (15) **`vercel redeploy` has no `--prod`** — it's `--target production`. (16) The PR was merged and redeployed before the env var landed, and the fallback path made the deploy look healthy with yesterday's numbers; `vercel env ls | grep NAME` is the check, not the deploy status. The session-start hook keeps flagging 63.1.2 → 64.2.0; the upgrade may retire (14) and (15).

**Standing rules kept from archived Done entries (2026-10-10 to 2026-11-11; the entries are in `docs/roadmap-archive.md`):**
- **Adding a project means adding its slug to `lib/project-slugs.ts`** (`npm run check` enforces). `proxy.ts` rewrites an unknown `/projects/<slug>` to 404 from that list.
- **skitrack deliberately has no `historyKey`, `url` or `github`.** Its repo is `person-tracking` (private, MPIB GitLab); a `historyKey` would surface session summaries about unpublished research, and `person-tracking` stays off prompt-lab's public allowlist. The page copy is Petr Janata's approved wording.
- **Nico's rules:** no bio on the site (LinkedIn link only), byside never appears, no filler lines ("What it does, whether it's live…" is banned).
- **After switching branches, run `npx next typegen` before `tsc --noEmit`.** A stale `.next/types/validator.ts` from the previous build reports phantom missing-module errors.
- **The home card order tests read `rank` from the frontmatter** (`e2e/projects.ts`, English and French, since 2026-12-20); a `rank` change needs no test edit.
- **Routes come in pairs.** Two root layouts, `app/(en)` and `app/(fr)`; page bodies live in `components/pages/*` and route files are one-line wrappers. Categories are static route folders in both (`dynamicParams = false` isn't available under Cache Components).
- **Frontmatter `hard` and `facts` need French twins** in `content/fr/projects/`.
- **True session and commit totals go to every visitor** (decided 2026-10-15; they disclose activity level, not content). They come from `/api/private_history` with `PROMPT_LAB_SERVICE_KEY`; no key or any failure falls back to the public figures. The endpoint's `activity[]` omits idle weeks, so zero-fill a calendar window, never index it directly.
- **Raconte has no public URL** — `raconte.org` is an unrelated hotel.
- **The home contribution calendar needs `GITHUB_TOKEN`** and GitHub's "Include private contributions" profile setting on.

**Done 2026-12-16 (#50 MERGED as `da882ff`, squash verified complete — bigger pictures on home; the featured/table split was replaced the next day, see #51):** six featured cards, one column under 700px and two above, never more: MusicForge, Tideline, PRNTD, anomatom, L6, iBuild4You. Table: SkiTrack, Split Recording, Prompt Lab, Raconte, Bakery Louise, Rock Sculpture, Selected Projects; every project now has an explicit `rank`. The heading ("6 examples" / "6 exemples") is a typed string in `content/strings.ts`, so changing the number of cards means editing both languages. MusicForge's `cardImage` is `musicforge-chart.jpg`, cropped from `assets/originals/cards/musicforge.png`; the old `musicforge.jpg` is unused. **Gotcha:** two Claude sessions shared this checkout and one switched branches under the other's uncommitted edits; when another session is active here, work in a git worktree.

**Done 2026-12-17 (#52 MERGED as `9cba292`, #54 as `19b6ff1`, #55 as `3aaecf4`, all squash verified complete):** machine review of all French copy against the English and the glossary (literal translations, word choice, curly apostrophes, non-breaking spaces; SkiTrack spacing only, Petr's wording untouched). The lessons page named byside in both languages; removed. French home heading and tagline now say "développement agentique", matching the glossary. `formatDate` (`lib/i18n.ts`) passes an explicit zone: a bare `YYYY-MM-DD` prints as is, a timestamp prints as its Pacific day; before, production showed evening timestamps a day late and a Pacific Mac showed "week of" a day early. **Gotcha:** repeated local builds without `GITHUB_TOKEN` use up GitHub's 60 anonymous requests an hour, and then `e2e/project-detail.spec.ts` fails on the "code on github" link. CI hit the same 403 from a shared runner IP on 2026-12-19, so the e2e job now passes the Actions token as `GITHUB_TOKEN`. The link is gated on a live "repo is public" lookup on purpose; do not render it from frontmatter.

**Done 2026-12-17 (#51 MERGED as `48b92cf`, squash verified complete — every project is a card):** all 13 projects use one card (`components/home/project-card.tsx`) in the two-column grid; the table, `project-table.tsx` and the `home` frontmatter field are gone. `rank` is required and unique across all projects (`check` enforces) and is the home order: MusicForge, Tideline, PRNTD, anomatom, L6, iBuild4You, SkiTrack, Split Recording, Prompt Lab, Raconte, Bakery Louise, Rock Sculpture, Selected Projects. The grid has no heading since 2026-12-18: the "13 projects" count, the "Nico Lovejoy, Seattle." line and the "daily with Claude Code since late 2025" caption were removed from home in both languages (Nico). A project with no picture shows its tagline in the picture area and not again below (none today: SkiTrack and Bakery Louise got a `cardImage` 2026-12-18, and the Raconte card is the app icon on its own navy). PR screenshots live under `refs/pr-assets/*` on GitHub, outside any branch. **Settled 2026-12-18:** the Lush Life lyrics on the MusicForge card are fine (Nico); the Prompt Lab card was recropped without the API spend tile and the legend naming `person-tracking` (the Page Views tile sits where API Spend was); Rock Sculpture has a 75 KB `cardImage` (showcase's `og:image` is still the 2.3 MB R2 original, which social cards load). **Left for Nico:** dark mode with the cards.

**Done 2026-12-20 (locale model generalized, issue #34 stays open):** `lib/i18n.ts` is the single source: `locales`, `defaultLocale`, `pathPrefix`, `intlTag`, `ogLocale`, `hour12`, `parseLocale()`, `alternatePaths()` (replaced `counterpartPath`). `strings` is `Record<Locale, Strings>`; `site.switchTo` became `site.langLink`, which is the link *to* that block's own language. `lib/projects.ts` keeps translations in `overlays`, keyed by locale. `npm run check` reads the locale list from `lib/i18n.ts` as text and checks, per translated locale, the content folder, the imports, a twin of every route file under `app/(en)`, the `proxy.ts` matcher and the 404 home link. **Gotcha:** deriving the 404 page's links from the list with `.map()` leaves the HTML identical but changes the RSC payload (keyed fragments), so they stay literal.

**Still open:**
- **French copy has had no human review.** One machine review was applied; the footer `translationNote` ("Traduit de l'anglais par Claude.") discloses it per tenet 1. Once Nico or a native reader has been through it, clear the note in `content/strings.ts` (`fr.site.translationNote`). Every English copy edit now needs its French twin — `check` catches missing files, and stale `.mdx` twins via `content/fr/source-hashes.json` (update the French, then `npm run fr:stamp -- <english path>`; see `docs/editing.md`); `content/strings.ts` is still unchecked for staleness.
- **Spanish + multi-language switcher: issue #34, deferred.** The locale model is generalized (2026-12-20): `lib/i18n.ts` holds the locale list and per-locale maps, and `docs/adding-a-locale.md` lists the steps for a new language. Still open: Spanish itself, `hreflang` metadata (own PR, see gotcha 10), and the switcher UI (with three or more languages `components/lang-switch.tsx` renders bare links side by side; Nico's call). Not before Nico is back from France. https://github.com/nicolovejoy/selected-projects/issues/34
- **Public rollups prose: still human-gated, counts now come from Tier 1.** The 2026-07-19 proposal (auto-publish counts nightly, keep `public_summary` gated) is moot for numbers since PR #38; what remains is the 36-week prose backlog that only a draft/publish pass on prompt-lab's side fills. Allowlist asks settled 2026-08-02: `songscribe` added, `am-i-an-ai` dropped, `bakerylouise` is the canonical key. Don't hand-scrub the backlog.
- **Tiered disclosure Tier 2 (garm): deferred, no date.** Tier 1 is consumed (PR #38). Tier 2 (per-user prose disclosure) waits on garm wiring here: this site owns identity and would call prompt-lab with a shared service key; prompt-lab is deliberately not a garm consumer. Two open decisions: garm's `ibuild4you` project namespace already carries 32 app-level grants (reuse may over-grant), and this site needs an *unscoped* consumer key since it checks ~10 slugs. Then wire `lib/garm.ts`.
- **New pages queued:** songscribe removed 2026-11-06 (301 → `/music`). Bakery Louise and Tideline shipped 2026-10-14 as `ibuild4you: true` pages. L6 to be flagged once Danny agrees; Label-Me held. **garm as a page: deferred, not now.** Unresolved: is the recordings catalog its own page or already inside `split-recording.mdx`?
- **Hardening** (docs/environments.md): preview email split → prod backup habit. **Follower email digest: dropped 2026-12-17** (Nico) — nothing recent to send: the newest published write-up is the week of 2026-08-31 and six projects have none. Design kept in closed PR #53; revisit only if the write-up review restarts.

<!-- SHARED-CONVENTIONS:BEGIN v=ca40cc916ccf — auto-managed, do not edit here; source: prompt-lab/workflow/claude-md-shared.md (edit + re-sync) -->
## Shared conventions

<!-- These are Nico's cross-repo output rules. They're materialized into each repo's
CLAUDE.md so every agent (local, cloud, headless) sees them as plain text. Source of
truth: prompt-lab/workflow/claude-md-shared.md — edit there and re-sync, never here. -->

Reasons and incidents: `prompt-lab/docs/shared-conventions-detail.md`.

- **Bare URLs.** Print the full `https://…` or `http://localhost:…` URL. Never a page name alone, never a markdown `[label](url)` link.

- **Number multiple questions** (1., 2., 3.). A single question needs no number. Ask no more than 3 to 5 at a time when they are complicated.

- **Never ask Nico to recall a past event.** Look it up (history DB, git, logs), then propose something concrete. This overrides the brainstorming skill's "walk me through the last time" questions.

- **Recaps carry no issue numbers, PR numbers or commit hashes.** Lead with the change, then what is live, in flight and owed. If he needs one to act, give one full URL. Numbers belong in CLAUDE.md, PR bodies, handoff notes and the session record.

- **Smoke-test instructions stand alone.** Restate the full URL, the steps in order, and what pass and fail look like.

- **Store UTC; bucket and display days in `America/Los_Angeles`.** Implementation: `prompt-lab/web/day_helper.py`.

- **Above a command block, a plain-text label ending in a colon.** Never a bullet, dash, asterisk or number. For anything Nico pastes elsewhere, put a `================` ruler above the label and below the closing fence, outside the fence, each with a blank line before it. Loud copy targets lead the label with `📋` and bold `COPY THE BELOW`.

- **No backslash in a command block.** Write `';'` for `\;`, and one long line in place of a trailing `\`.

- **Reader-facing text lives in content or copy files, not components.** Where a repo ships French (selected-projects, ibuild4you), every string gets its translation and every English edit updates it. Glossary: `prompt-lab/workflow/localization/fr-glossary.md`.

- **A review another agent must act on is a PR comment** (`gh pr comment`). In-session reviews stay in chat. There is no devlog.md; the history DB is the session record.

- **Browser tests run headless, on Edge** (`channel: 'msedge'`). Never `headless: false`, `--headed`, `--debug`, `--ui` or `PWDEBUG` unless Nico asks in this session. For a visual check, take a screenshot or a trace. Only the Claude-in-Chrome extension drives his real Chrome.

- **WebKit on a Mac records no frames.** For local runs set `trace: { mode: 'retain-on-failure', screenshots: false }` (any mode) and leave video off. CI on Linux may keep them. `page.screenshot` is fine. Never `caffeinate -d` for this.
<!-- SHARED-CONVENTIONS:END -->

## Cross-repo handoff with prompt-lab

This repo coordinates with **prompt-lab** (producer of the public history tables this site consumes via `/api/public_history`) through an append-only log in the private repo `nicolovejoy/handoff`, cloned to `~/src/.handoff`. The matching file is `selected-projects-prompt-lab.md`. prompt-lab's SessionStart hook auto-injects its `## Active` section; here, read it manually at session start. To reply, append an entry to the top of `## Active` (`### YYYY-MM-DD selected-projects → prompt-lab: <subject>`) and `cd ~/src/.handoff && git pull --rebase && git commit -am … && git push` (or use prompt-lab's `~/.claude/bin/handoff.sh append`/`sync` if installed). Move acted-on entries to `## Archived` with a one-line outcome.
