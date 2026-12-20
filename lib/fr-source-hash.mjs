// Staleness check for the French mirror. For each English file under content/
// that has a twin under content/fr/, we hash the part a translator works from
// (the MDX body plus the frontmatter fields the French files translate) and
// record it in content/fr/source-hashes.json. `npm run check` compares; `npm
// run fr:stamp` records. See docs/editing.md.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export const MANIFEST_PATH = "content/fr/source-hashes.json";

/** Frontmatter fields the French files carry their own copy of. Everything
 * else (name, status, url, rank, cardImage, …) is read from the English file
 * on both sites, so editing it cannot make the French stale. `npm run check`
 * fails if a French file uses a field that is not listed here. */
export const TRANSLATED_FIELDS = ["title", "tagline", "hard", "facts"];

const METADATA_RE = /export const metadata = (\{[\s\S]*?\n\});\n?/;

/** Split an MDX file into its `metadata` object and the body around it. */
export function parseMdx(text) {
  const match = text.match(METADATA_RE);
  if (!match) return { meta: {}, body: text };
  const meta = (0, eval)(`(${match[1]})`);
  return { meta, body: text.replace(match[0], "") };
}

/** SHA-256 of the translatable part of an English MDX file: the body and the
 * translated frontmatter fields it sets. Line endings and leading/trailing
 * blank space are normalized so they don't count as edits. */
export function sourceHash(text, fields = TRANSLATED_FIELDS) {
  const { meta, body } = parseMdx(text);
  const translated = {};
  for (const field of [...fields].sort()) {
    if (meta[field] !== undefined) translated[field] = meta[field];
  }
  const payload = JSON.stringify({
    fields: translated,
    body: body.replace(/\r\n/g, "\n").trim(),
  });
  return createHash("sha256").update(payload).digest("hex");
}

/** English MDX paths (posix, relative to the repo root) that have a French twin. */
export function listTwinnedSources(root = ".") {
  const out = [];
  for (const dir of ["content", "content/projects"]) {
    for (const file of readdirSync(path.join(root, dir)).sort()) {
      if (!file.endsWith(".mdx")) continue;
      const en = `${dir}/${file}`;
      if (existsSync(path.join(root, frTwinOf(en)))) out.push(en);
    }
  }
  return out;
}

export function frTwinOf(enPath) {
  return enPath.replace(/^content\//, "content/fr/");
}

export function readManifest(root = ".") {
  const file = path.join(root, MANIFEST_PATH);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}
