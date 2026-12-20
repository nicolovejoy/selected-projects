#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  MANIFEST_PATH,
  TRANSLATED_FIELDS,
  frTwinOf,
  listTwinnedSources,
  parseMdx,
  readManifest,
  sourceHash,
} from "../lib/fr-source-hash.mjs";

const ALLOWED_STATUS = new Set(["live", "beta", "alpha", "demo", "concept"]);
const ALLOWED_CATEGORY = new Set(["music", "art", "products", "tools"]);
const rankOwner = new Map();
const errors = [];
const expect = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// The locale list lives in lib/i18n.ts (TypeScript); read the three literals
// this script needs as text, the same way lib/project-slugs.ts is read below.
const i18nSource = readFileSync("lib/i18n.ts", "utf8");
const i18nLiteral = (name) => {
  const m = i18nSource.match(new RegExp(`export const ${name}\\b[^=]*= ([^;]+);`));
  if (!m) throw new Error(`lib/i18n.ts: could not read \`${name}\``);
  return (0, eval)(`(${m[1].replace(/\s+(as const|satisfies \w+)\s*$/, "")})`);
};
const locales = i18nLiteral("locales");
const defaultLocale = i18nLiteral("defaultLocale");
const pathPrefix = i18nLiteral("pathPrefix");
const translatedLocales = locales.filter((l) => l !== defaultLocale);
/** Where a locale's routes live: app/(en), app/(fr)/fr. */
const routeRoot = (locale) => `app/(${locale})${pathPrefix[locale]}`;

const projectsDir = "content/projects";
const projectFiles = readdirSync(projectsDir).filter((f) => f.endsWith(".mdx"));

for (const file of projectFiles) {
  const fullPath = path.join(projectsDir, file);
  const slug = path.parse(file).name;
  const text = readFileSync(fullPath, "utf8");
  const match = text.match(/export const metadata = (\{[\s\S]*?\n\});/);
  if (!match) {
    errors.push(`${fullPath}: no metadata export found`);
    continue;
  }
  let meta;
  try {
    meta = (0, eval)(`(${match[1]})`);
  } catch (err) {
    errors.push(`${fullPath}: failed to parse metadata (${err.message})`);
    continue;
  }
  expect(typeof meta.name === "string" && meta.name, `${fullPath}: missing metadata.name`);
  expect(typeof meta.tagline === "string" && meta.tagline, `${fullPath}: missing metadata.tagline`);
  expect(typeof meta.status === "string" && meta.status, `${fullPath}: missing metadata.status`);
  if (meta.status) {
    expect(
      ALLOWED_STATUS.has(meta.status),
      `${fullPath}: status "${meta.status}" not in {${[...ALLOWED_STATUS].join(", ")}}`,
    );
  }
  expect(
    typeof meta.category === "string" && meta.category,
    `${fullPath}: missing metadata.category`,
  );
  if (meta.category) {
    expect(
      ALLOWED_CATEGORY.has(meta.category),
      `${fullPath}: category "${meta.category}" not in {${[...ALLOWED_CATEGORY].join(", ")}}`,
    );
  }
  for (const field of ["image", "cardImage"]) {
    const value = meta[field];
    if (value === undefined) continue;
    expect(
      typeof value === "string" && value.startsWith("/"),
      `${fullPath}: ${field} "${value}" must start with "/"`,
    );
    if (typeof value === "string") {
      const imagePath = path.join("public", value.replace(/^\//, ""));
      expect(existsSync(imagePath), `${fullPath}: ${field} "${value}" not found at ${imagePath}`);
    }
  }
  if (meta.url !== undefined) {
    expect(
      typeof meta.url === "string" && /^https?:\/\//.test(meta.url),
      `${fullPath}: url "${meta.url}" must start with http(s)://`,
    );
  }
  if (meta.historyKey !== undefined) {
    expect(
      typeof meta.historyKey === "string" && /^[\w-]+$/.test(meta.historyKey),
      `${fullPath}: historyKey "${meta.historyKey}" must be a slug-like string`,
    );
  }
  if (meta.embed !== undefined) {
    expect(typeof meta.embed === "boolean", `${fullPath}: embed must be a boolean`);
    if (meta.embed) {
      expect(!!meta.url, `${fullPath}: embed: true requires url`);
    }
  }
  expect(
    Number.isInteger(meta.rank) && meta.rank > 0,
    `${fullPath}: rank "${meta.rank}" must be a positive integer`,
  );
  expect(
    !rankOwner.has(meta.rank),
    `${fullPath}: rank ${meta.rank} is already used by ${rankOwner.get(meta.rank)}`,
  );
  rankOwner.set(meta.rank, slug);
  if (meta.hard !== undefined) {
    expect(typeof meta.hard === "string" && meta.hard.trim(), `${fullPath}: hard must be a non-empty string`);
  }
  if (meta.facts !== undefined) {
    expect(
      Array.isArray(meta.facts) && meta.facts.every((f) => typeof f === "string" && f.trim()),
      `${fullPath}: facts must be an array of non-empty strings`,
    );
  }
  if (meta.cardVideo !== undefined) {
    const v = meta.cardVideo;
    expect(
      typeof v === "string" && v.startsWith("/"),
      `${fullPath}: cardVideo "${v}" must start with "/"`,
    );
    if (typeof v === "string") {
      expect(/\.(mp4|webm)$/.test(v), `${fullPath}: cardVideo "${v}" must end in .mp4 or .webm`);
      const videoPath = path.join("public", v.replace(/^\//, ""));
      expect(existsSync(videoPath), `${fullPath}: cardVideo "${v}" not found at ${videoPath}`);
    }
  }
  if (meta.ibuild4you !== undefined) {
    expect(typeof meta.ibuild4you === "boolean", `${fullPath}: ibuild4you must be a boolean`);
    expect(
      !(meta.ibuild4you && slug === "ibuild4you"),
      `${fullPath}: the ibuild4you project can't flag itself`,
    );
  }
}

const projectsRegistry = readFileSync("lib/projects.ts", "utf8");
for (const file of projectFiles) {
  const slug = path.parse(file).name;
  expect(
    projectsRegistry.includes(`@/content/projects/${slug}.mdx`),
    `lib/projects.ts: missing import for "${slug}.mdx"`,
  );
}

// proxy.ts 404s any /projects/<slug> not in lib/project-slugs.ts (#36), so the
// list must match content/projects/ exactly — a missing slug would 404 a real page.
const slugList = [
  ...readFileSync("lib/project-slugs.ts", "utf8").matchAll(/^\s*"([^"]+)",?\s*$/gm),
].map((m) => m[1]);
const slugFiles = projectFiles.map((f) => path.parse(f).name);
for (const slug of slugFiles) {
  expect(slugList.includes(slug), `lib/project-slugs.ts: missing "${slug}"`);
}
for (const slug of slugList) {
  expect(slugFiles.includes(slug), `lib/project-slugs.ts: "${slug}" has no content/projects/${slug}.mdx`);
}

// Categories are static route folders, not a [category] segment (#36).
for (const category of ALLOWED_CATEGORY) {
  for (const locale of locales) {
    const dir = `${routeRoot(locale)}/${category}`;
    expect(existsSync(`${dir}/page.tsx`), `${dir}/page.tsx: missing category route`);
  }
}

// Route files under a directory, relative to it: "about/page.tsx", "loading.tsx".
const routeFiles = (dir, skip) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath ?? e.path, e.name)))
    .filter((f) => f !== skip)
    .sort();

const proxySource = readFileSync("proxy.ts", "utf8");
const stringsSource = readFileSync("content/strings.ts", "utf8");
const notFoundSource = readFileSync("app/global-not-found.tsx", "utf8");

// Mirror checks, once per translated locale. A missing piece would silently
// fall back to the default language (or 404) under the locale's prefix, which
// is easy to miss.
const defaultRoutes = routeFiles(routeRoot(defaultLocale), "layout.tsx");
for (const locale of locales) {
  expect(
    typeof pathPrefix[locale] === "string" &&
      (locale === defaultLocale ? pathPrefix[locale] === "" : pathPrefix[locale].startsWith("/")),
    `lib/i18n.ts: pathPrefix.${locale} must be ${locale === defaultLocale ? '""' : 'a path like "/' + locale + '"'}`,
  );
  // proxy.ts's matcher has to be a literal (Next reads it statically), so it
  // can't be derived from the locale list; check it instead.
  expect(
    proxySource.includes(`"${pathPrefix[locale]}/projects/:slug"`),
    `proxy.ts: matcher is missing "${pathPrefix[locale]}/projects/:slug"`,
  );
}
for (const locale of translatedLocales) {
  // Content folder: every project needs a translated file (tagline + body
  // only), registered in lib/projects.ts, and the standalone pages need theirs.
  for (const file of projectFiles) {
    const slug = path.parse(file).name;
    const translated = path.join("content", locale, "projects", file);
    expect(existsSync(translated), `${translated}: missing ${locale} translation of ${file}`);
    expect(
      projectsRegistry.includes(`@/content/${locale}/projects/${slug}.mdx`),
      `lib/projects.ts: missing import for "${locale}/projects/${slug}.mdx"`,
    );
    if (existsSync(translated)) {
      expect(
        /export const metadata = \{[^}]*tagline:/s.test(readFileSync(translated, "utf8")),
        `${translated}: must export metadata with a translated tagline`,
      );
    }
  }
  for (const page of ["home", "about", "connect", "vibe-coding-lessons"]) {
    const file = `content/${locale}/${page}.mdx`;
    expect(existsSync(file), `${file}: missing ${locale} page`);
  }

  // Route group: its own root layout, and a twin of every default-locale route.
  expect(existsSync(`app/(${locale})/layout.tsx`), `app/(${locale})/layout.tsx: missing root layout`);
  const root = routeRoot(locale);
  const routes = existsSync(root) ? routeFiles(root) : [];
  for (const file of defaultRoutes) {
    expect(routes.includes(file), `${root}/${file}: missing twin of ${routeRoot(defaultLocale)}/${file}`);
  }
  for (const file of routes) {
    expect(defaultRoutes.includes(file), `${root}/${file}: no ${routeRoot(defaultLocale)}/${file} to mirror`);
  }

  // The 404 page for unmatched URLs links to every language's home by hand.
  expect(
    notFoundSource.includes(`href="${pathPrefix[locale]}"`),
    `app/global-not-found.tsx: missing a home link to "${pathPrefix[locale]}"`,
  );

  // Strings block (tsc checks its keys; this catches the block missing outright).
  expect(
    new RegExp(`^const ${locale}: Strings = \\{`, "m").test(stringsSource),
    `content/strings.ts: missing \`const ${locale}: Strings\` block`,
  );
}

// French staleness: the manifest records a hash of the translatable part of
// each English file as of the last time its French twin was brought up to
// date. A different hash now means the English moved and the French did not.
const stamped = readManifest();
const twinned = listTwinnedSources();
for (const file of twinned) {
  const fr = frTwinOf(file);
  let frMeta = {};
  try {
    frMeta = parseMdx(readFileSync(fr, "utf8")).meta;
  } catch (err) {
    errors.push(`${fr}: failed to parse metadata (${err.message})`);
  }
  for (const key of Object.keys(frMeta)) {
    expect(
      TRANSLATED_FIELDS.includes(key),
      `${fr}: frontmatter field "${key}" is not in TRANSLATED_FIELDS (lib/fr-source-hash.mjs); add it there so English edits to it are tracked, then run \`npm run fr:stamp\``,
    );
  }
  let current;
  try {
    current = sourceHash(readFileSync(file, "utf8"));
  } catch {
    continue; // unparseable English metadata is already reported above
  }
  if (stamped[file] === undefined) {
    errors.push(
      `${file}: no hash in ${MANIFEST_PATH}. Check that ${fr} matches the English, then run \`npm run fr:stamp -- ${file}\``,
    );
  } else if (stamped[file] !== current) {
    errors.push(
      `${file}: English changed since the French was last stamped. Update ${fr}, then run \`npm run fr:stamp -- ${file}\``,
    );
  }
}
for (const file of Object.keys(stamped)) {
  expect(
    twinned.includes(file),
    `${MANIFEST_PATH}: entry "${file}" has no English file with a French twin; run \`npm run fr:stamp\` to drop it`,
  );
}

if (errors.length) {
  console.error(`✗ Content check failed (${errors.length} error${errors.length === 1 ? "" : "s"}):`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(
  `✓ Content check passed — ${projectFiles.length} project${projectFiles.length === 1 ? "" : "s"}.`,
);
