#!/usr/bin/env node
// Records the current English source hashes in content/<locale>/source-hashes.json,
// asserting that this locale's twins are up to date with them. One locale per
// run: a stamp is a claim about one translation.
//   npm run stamp -- fr                              every file
//   npm run stamp -- fr content/projects/prntd.mdx   just the ones named
//   npm run fr:stamp -- content/projects/prntd.mdx   same, French shorthand
import { readFileSync, writeFileSync } from "node:fs";
import { readLocales } from "../lib/locales.mjs";
import { listTwinnedSources, manifestPath, readManifest, sourceHash } from "../lib/source-hash.mjs";

const { translatedLocales } = readLocales();
const [locale, ...paths] = process.argv.slice(2);
if (!translatedLocales.includes(locale)) {
  console.error(`✗ First argument must be a translated locale (${translatedLocales.join(", ")}).`);
  console.error(`  e.g. npm run stamp -- ${translatedLocales[0]} content/projects/prntd.mdx`);
  process.exit(1);
}

const sources = listTwinnedSources(locale);
const requested = paths.map((p) => p.replace(/^\.\//, ""));
const unknown = requested.filter((p) => !sources.includes(p));
if (unknown.length) {
  console.error(`✗ Not an English content file with a twin in content/${locale}/: ${unknown.join(", ")}`);
  console.error(`  Pass English paths, e.g. content/projects/prntd.mdx.`);
  process.exit(1);
}

const previous = readManifest(locale);
const manifest = {};
let stamped = 0;
for (const file of sources) {
  if (requested.length === 0 || requested.includes(file)) {
    manifest[file] = sourceHash(readFileSync(file, "utf8"));
    if (manifest[file] !== previous[file]) stamped++;
  } else if (previous[file]) {
    manifest[file] = previous[file];
  }
}
writeFileSync(manifestPath(locale), JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `✓ ${manifestPath(locale)}: ${stamped} hash${stamped === 1 ? "" : "es"} updated, ${Object.keys(manifest).length} recorded.`,
);
