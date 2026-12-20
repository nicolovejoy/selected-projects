#!/usr/bin/env node
// Records the current English source hashes in content/fr/source-hashes.json,
// asserting that the French twins are up to date with them.
//   npm run fr:stamp                               every file
//   npm run fr:stamp -- content/projects/prntd.mdx just the ones named
import { readFileSync, writeFileSync } from "node:fs";
import {
  MANIFEST_PATH,
  listTwinnedSources,
  readManifest,
  sourceHash,
} from "../lib/fr-source-hash.mjs";

const sources = listTwinnedSources();
const requested = process.argv.slice(2).map((p) => p.replace(/^\.\//, ""));
const unknown = requested.filter((p) => !sources.includes(p));
if (unknown.length) {
  console.error(`✗ Not an English content file with a French twin: ${unknown.join(", ")}`);
  console.error(`  Pass English paths, e.g. content/projects/prntd.mdx.`);
  process.exit(1);
}

const previous = readManifest();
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
writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `✓ ${MANIFEST_PATH}: ${stamped} hash${stamped === 1 ? "" : "es"} updated, ${Object.keys(manifest).length} recorded.`,
);
