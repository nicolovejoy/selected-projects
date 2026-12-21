import type { MDXContent } from "mdx/types";
import musicforge, { metadata as musicforgeMeta } from "@/content/projects/musicforge.mdx";
import ibuild4you, { metadata as ibuild4youMeta } from "@/content/projects/ibuild4you.mdx";
import prntd, { metadata as prntdMeta } from "@/content/projects/prntd.mdx";
import promptLab, { metadata as promptLabMeta } from "@/content/projects/prompt-lab.mdx";
import raconte, { metadata as raconteMeta } from "@/content/projects/raconte.mdx";
import splitRecording, { metadata as splitRecordingMeta } from "@/content/projects/split-recording.mdx";
import rocksculpture, { metadata as rocksculptureMeta } from "@/content/projects/rocksculpture.mdx";
import anomatom, { metadata as anomatomMeta } from "@/content/projects/anomatom.mdx";
import tideline, { metadata as tidelineMeta } from "@/content/projects/tideline.mdx";
import l6Music, { metadata as l6MusicMeta } from "@/content/projects/l6-music.mdx";
import bakerylouise, { metadata as bakerylouiseMeta } from "@/content/projects/bakerylouise.mdx";
import selectedProjects, { metadata as selectedProjectsMeta } from "@/content/projects/selected-projects.mdx";
import skitrack, { metadata as skitrackMeta } from "@/content/projects/skitrack.mdx";
import musicforgeFr, { metadata as musicforgeFrMeta } from "@/content/fr/projects/musicforge.mdx";
import ibuild4youFr, { metadata as ibuild4youFrMeta } from "@/content/fr/projects/ibuild4you.mdx";
import prntdFr, { metadata as prntdFrMeta } from "@/content/fr/projects/prntd.mdx";
import promptLabFr, { metadata as promptLabFrMeta } from "@/content/fr/projects/prompt-lab.mdx";
import raconteFr, { metadata as raconteFrMeta } from "@/content/fr/projects/raconte.mdx";
import splitRecordingFr, { metadata as splitRecordingFrMeta } from "@/content/fr/projects/split-recording.mdx";
import rocksculptureFr, { metadata as rocksculptureFrMeta } from "@/content/fr/projects/rocksculpture.mdx";
import anomatomFr, { metadata as anomatomFrMeta } from "@/content/fr/projects/anomatom.mdx";
import tidelineFr, { metadata as tidelineFrMeta } from "@/content/fr/projects/tideline.mdx";
import l6MusicFr, { metadata as l6MusicFrMeta } from "@/content/fr/projects/l6-music.mdx";
import bakerylouiseFr, { metadata as bakerylouiseFrMeta } from "@/content/fr/projects/bakerylouise.mdx";
import selectedProjectsFr, { metadata as selectedProjectsFrMeta } from "@/content/fr/projects/selected-projects.mdx";
import skitrackFr, { metadata as skitrackFrMeta } from "@/content/fr/projects/skitrack.mdx";
import musicforgeEs, { metadata as musicforgeEsMeta } from "@/content/es/projects/musicforge.mdx";
import ibuild4youEs, { metadata as ibuild4youEsMeta } from "@/content/es/projects/ibuild4you.mdx";
import prntdEs, { metadata as prntdEsMeta } from "@/content/es/projects/prntd.mdx";
import promptLabEs, { metadata as promptLabEsMeta } from "@/content/es/projects/prompt-lab.mdx";
import raconteEs, { metadata as raconteEsMeta } from "@/content/es/projects/raconte.mdx";
import splitRecordingEs, { metadata as splitRecordingEsMeta } from "@/content/es/projects/split-recording.mdx";
import rocksculptureEs, { metadata as rocksculptureEsMeta } from "@/content/es/projects/rocksculpture.mdx";
import anomatomEs, { metadata as anomatomEsMeta } from "@/content/es/projects/anomatom.mdx";
import tidelineEs, { metadata as tidelineEsMeta } from "@/content/es/projects/tideline.mdx";
import l6MusicEs, { metadata as l6MusicEsMeta } from "@/content/es/projects/l6-music.mdx";
import bakerylouiseEs, { metadata as bakerylouiseEsMeta } from "@/content/es/projects/bakerylouise.mdx";
import selectedProjectsEs, { metadata as selectedProjectsEsMeta } from "@/content/es/projects/selected-projects.mdx";
import skitrackEs, { metadata as skitrackEsMeta } from "@/content/es/projects/skitrack.mdx";
import { strings } from "@/content/strings";
import { defaultLocale, type Locale, type TranslatedLocale } from "@/lib/i18n";

export type ProjectStatus = "live" | "beta" | "alpha" | "demo" | "concept";

export type ProjectCategory = "music" | "art" | "products" | "tools";

/** Display order of the category sections. Tools last — it's the layer underneath.
 *  Labels come from content/strings.ts via categoryLabel(key, locale). */
export const categories: { key: ProjectCategory }[] = [
  { key: "music" },
  { key: "art" },
  { key: "products" },
  { key: "tools" },
];

export type ProjectMeta = {
  name: string;
  tagline: string;
  status: ProjectStatus;
  category: ProjectCategory;
  url?: string;
  github?: string;
  image?: string;
  cardImage?: string;
  historyKey?: string;
  /** Opt-in to the split-pane live preview action on the detail page (#12).
   * Requires `url` — validated in check-content.mjs. */
  embed?: boolean;
  /** What the preview loads, when it should differ from `url` (a deep link to a
   *  starting state, e.g. a pattern). Used by the split pane and the phone
   *  link; "Visit site" still goes to `url`. */
  embedUrl?: string;
  /** Made through iBuild4You. Listed in the grid on the ibuild4you page and
   *  labelled in the detail header. Absent = false. */
  ibuild4you?: boolean;
  /** Position on the home page, ascending. Unique, checked in check-content.mjs. */
  rank: number;
  /** One sentence: the part that took real work. */
  hard?: string;
  /** Short facts, shown as a mono row. */
  facts?: string[];
  /** Looping card video under public/ (.mp4 or .webm). */
  cardVideo?: string;
};

export function projectHistoryKey(p: { slug: string; historyKey?: string }): string {
  return p.historyKey ?? p.slug;
}

export type Project = ProjectMeta & { slug: string };

type Entry = { meta: ProjectMeta; Body: MDXContent };

const entries: Record<string, Entry> = {
  musicforge: { meta: musicforgeMeta as ProjectMeta, Body: musicforge },
  prntd: { meta: prntdMeta as ProjectMeta, Body: prntd },
  rocksculpture: { meta: rocksculptureMeta as ProjectMeta, Body: rocksculpture },
  anomatom: { meta: anomatomMeta as ProjectMeta, Body: anomatom },
  ibuild4you: { meta: ibuild4youMeta as ProjectMeta, Body: ibuild4you },
  "prompt-lab": { meta: promptLabMeta as ProjectMeta, Body: promptLab },
  raconte: { meta: raconteMeta as ProjectMeta, Body: raconte },
  "l6-music": { meta: l6MusicMeta as ProjectMeta, Body: l6Music },
  "split-recording": { meta: splitRecordingMeta as ProjectMeta, Body: splitRecording },
  tideline: { meta: tidelineMeta as ProjectMeta, Body: tideline },
  bakerylouise: { meta: bakerylouiseMeta as ProjectMeta, Body: bakerylouise },
  "selected-projects": { meta: selectedProjectsMeta as ProjectMeta, Body: selectedProjects },
  skitrack: { meta: skitrackMeta as ProjectMeta, Body: skitrack },
};

/** Translation overlay, one per project per translated locale: the translated
 *  tagline, optional hard/facts, and body. Everything else (name, status, url,
 *  …) comes from the default-locale file, so it can't drift. */
type OverlayMeta = { tagline: string; hard?: string; facts?: string[] };
type Overlay = { meta: OverlayMeta; Body: MDXContent };

/** Keyed by locale, so a language added to lib/i18n.ts fails tsc until it has
 *  a block here. `npm run check` verifies every project is imported per locale. */
const overlays: Record<TranslatedLocale, Record<string, Overlay>> = {
  fr: {
    "musicforge": { meta: musicforgeFrMeta as OverlayMeta, Body: musicforgeFr },
    "anomatom": { meta: anomatomFrMeta as OverlayMeta, Body: anomatomFr },
    "ibuild4you": { meta: ibuild4youFrMeta as OverlayMeta, Body: ibuild4youFr },
    "prntd": { meta: prntdFrMeta as OverlayMeta, Body: prntdFr },
    "prompt-lab": { meta: promptLabFrMeta as OverlayMeta, Body: promptLabFr },
    "raconte": { meta: raconteFrMeta as OverlayMeta, Body: raconteFr },
    "l6-music": { meta: l6MusicFrMeta as OverlayMeta, Body: l6MusicFr },
    "split-recording": { meta: splitRecordingFrMeta as OverlayMeta, Body: splitRecordingFr },
    "rocksculpture": { meta: rocksculptureFrMeta as OverlayMeta, Body: rocksculptureFr },
    "tideline": { meta: tidelineFrMeta as OverlayMeta, Body: tidelineFr },
    "bakerylouise": { meta: bakerylouiseFrMeta as OverlayMeta, Body: bakerylouiseFr },
    "selected-projects": { meta: selectedProjectsFrMeta as OverlayMeta, Body: selectedProjectsFr },
    "skitrack": { meta: skitrackFrMeta as OverlayMeta, Body: skitrackFr },
  },
  es: {
    "musicforge": { meta: musicforgeEsMeta as OverlayMeta, Body: musicforgeEs },
    "anomatom": { meta: anomatomEsMeta as OverlayMeta, Body: anomatomEs },
    "ibuild4you": { meta: ibuild4youEsMeta as OverlayMeta, Body: ibuild4youEs },
    "prntd": { meta: prntdEsMeta as OverlayMeta, Body: prntdEs },
    "prompt-lab": { meta: promptLabEsMeta as OverlayMeta, Body: promptLabEs },
    "raconte": { meta: raconteEsMeta as OverlayMeta, Body: raconteEs },
    "l6-music": { meta: l6MusicEsMeta as OverlayMeta, Body: l6MusicEs },
    "split-recording": { meta: splitRecordingEsMeta as OverlayMeta, Body: splitRecordingEs },
    "rocksculpture": { meta: rocksculptureEsMeta as OverlayMeta, Body: rocksculptureEs },
    "tideline": { meta: tidelineEsMeta as OverlayMeta, Body: tidelineEs },
    "bakerylouise": { meta: bakerylouiseEsMeta as OverlayMeta, Body: bakerylouiseEs },
    "selected-projects": { meta: selectedProjectsEsMeta as OverlayMeta, Body: selectedProjectsEs },
    "skitrack": { meta: skitrackEsMeta as OverlayMeta, Body: skitrackEs },
  },
};

/** The translation of one project, if this locale is a translation and has one. */
function overlay(slug: string, locale: Locale): Overlay | undefined {
  return locale === defaultLocale ? undefined : overlays[locale][slug];
}

export const projects: Project[] = Object.entries(entries).map(([slug, e]) => ({
  slug,
  ...e.meta,
}));

export function isCategory(value: string): value is ProjectCategory {
  return categories.some((c) => c.key === value);
}

export function categoryLabel(key: ProjectCategory, locale: Locale = defaultLocale): string {
  return strings[locale].categories[key];
}

export function projectsInCategory(key: ProjectCategory): Project[] {
  return projects.filter((p) => p.category === key);
}

export function getProject(slug: string, locale: Locale = defaultLocale): Project | undefined {
  const p = projects.find((p) => p.slug === slug);
  const t = overlay(slug, locale)?.meta;
  if (!p || !t) return p;
  return {
    ...p,
    tagline: t.tagline ?? p.tagline,
    hard: t.hard ?? p.hard,
    facts: t.facts ?? p.facts,
  };
}

/** Localized project list, same order as `projects`. */
export function localizedProjects(locale: Locale): Project[] {
  return projects.map((p) => getProject(p.slug, locale)!);
}

/** Every project, in home-page order: `rank` ascending. */
export function homeProjects(locale: Locale = defaultLocale): Project[] {
  return localizedProjects(locale).sort((a, b) => a.rank - b.rank);
}

/** Projects built through iBuild4You, localized, in `projects` order. */
export function builtWithIbuild4you(locale: Locale = defaultLocale): Project[] {
  return localizedProjects(locale).filter((p) => p.ibuild4you && p.slug !== "ibuild4you");
}

export function getProjectBody(slug: string, locale: Locale = defaultLocale): MDXContent | undefined {
  return overlay(slug, locale)?.Body ?? entries[slug]?.Body;
}
