# Follower email digest: design

Status: **draft for Nico, not approved.** Written by Claude, 2026-12-17. No code exists.

## Recommendation

Don't build it yet. A digest sends what the site has published since the last one, and almost nothing has been published lately. Clear the write-up backlog first, then build the small version below.

## What there is to send

Newest published write-up per project, read from prompt-lab's public endpoint on 2026-12-17:

- Week of 2026-08-31: MusicForge, PRNTD, iBuild4You, Prompt Lab
- Week of 2026-07-20: Selected Projects
- Week of 2026-05-18: Rock Sculpture
- None at all: Tideline, L6, anomatom, Raconte, Split Recording, Bakery Louise
- SkiTrack has no history on purpose and must never appear in a digest

Session and commit counts are current, but a mail that only says "12 sessions this week" isn't worth opening.

## Smallest useful version

- **Monthly**, one email per person, covering only the projects they follow.
- Contents: project name, its newest published write-up(s) since that person's last digest, and a link to the page. Plain text, like the existing mails in `lib/email.ts`.
- **Nothing new means no email.** Never pad with counts.
- **Opt-in.** Existing followers were told "We only store your email" and never agreed to receive mail. Following a project shows an "email me updates" control, off by default. That sentence on the sign-in page changes in both languages.
- **Unsubscribe** by link in every mail, without signing in, plus the `List-Unsubscribe` headers.
- Interface text in the reader's language; write-ups stay in English, as on the site.

## How it would work

- New columns on `users`: `digest_opt_in` (default 0), `digest_locale`, `digest_last_sent_at`, `digest_token` (random, for unsubscribing).
- A scheduled job calls one route, protected by a shared secret. For each opted-in user it reads `follows`, maps slug to `historyKey` through `lib/projects.ts`, and reads `getProjectHistory`. Projects without a `historyKey` are skipped.
- `digest_last_sent_at` is written only after Resend accepts the mail, and each send carries an idempotency key of user + period, so a retry can't send twice.
- The unsubscribe link opens a page with a button, so mail scanners that follow links don't unsubscribe people. The one-click header uses a POST.
- **Production only.** Preview uses the real Resend key, so the job refuses to run unless the environment is production. A dry run prints who would get what and sends nothing.
- A write-up published late belongs to an old week. "New since last digest" therefore needs a publish date, which the public endpoint doesn't appear to return. That is a request to prompt-lab, or this site stores the weeks already sent.

## Order of work

1. Publish current write-ups (prompt-lab side, needs Nico's review).
2. Separate preview email from production email (already on the hardening list).
3. Schema, opt-in control, unsubscribe page.
4. Digest builder with a dry run; Nico reads the output.
5. First real send to Nico alone, then switch on the schedule.

Back up the production database before step 3's migration.

## Questions for Nico

1. Is it worth clearing the write-up backlog for this, or should the digest come off the list?
2. Is monthly right? Weekly would usually be empty.
3. Is opt-in right, with existing followers starting as off?
