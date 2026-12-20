import { test } from "node:test";
import assert from "node:assert/strict";
import { parseMdx, sourceHash } from "../lib/fr-source-hash.mjs";

const mdx = ({
  tagline = "A store for merch.",
  rank = 3,
  hard,
  body = "First paragraph.\n\nSecond paragraph.",
} = {}) =>
  `export const metadata = {
  name: "PRNTD",
  tagline: ${JSON.stringify(tagline)},
  status: "live",
  url: "https://example.org",
  cardImage: "/cards/prntd.jpg",
  rank: ${rank},${hard ? `\n  hard: ${JSON.stringify(hard)},` : ""}
  facts: ["440 tests"],
};

${body}
`;

test("the same file hashes the same", () => {
  assert.equal(sourceHash(mdx()), sourceHash(mdx()));
  assert.match(sourceHash(mdx()), /^[0-9a-f]{64}$/);
});

test("a body edit changes the hash", () => {
  assert.notEqual(sourceHash(mdx()), sourceHash(mdx({ body: "First paragraph, edited." })));
});

test("a rank edit does not change the hash", () => {
  assert.equal(sourceHash(mdx({ rank: 3 })), sourceHash(mdx({ rank: 9 })));
});

test("other untranslated fields do not change the hash", () => {
  const edited = mdx()
    .replace('status: "live"', 'status: "beta"')
    .replace("https://example.org", "https://example.com")
    .replace("/cards/prntd.jpg", "/cards/other.jpg")
    .replace('name: "PRNTD"', 'name: "Prntd"');
  assert.equal(sourceHash(mdx()), sourceHash(edited));
});

test("a translated-field edit changes the hash", () => {
  assert.notEqual(sourceHash(mdx()), sourceHash(mdx({ tagline: "A shop for merch." })));
  assert.notEqual(sourceHash(mdx()), sourceHash(mdx().replace("440 tests", "441 tests")));
});

test("adding a translated field changes the hash", () => {
  assert.notEqual(sourceHash(mdx()), sourceHash(mdx({ hard: "Every revision has to print." })));
});

test("which fields count is a parameter", () => {
  assert.equal(
    sourceHash(mdx(), ["facts"]),
    sourceHash(mdx({ tagline: "A shop for merch." }), ["facts"]),
  );
});

test("line endings and outer blank lines are not edits", () => {
  assert.equal(sourceHash(mdx()), sourceHash(mdx().replace(/\n/g, "\r\n") + "\r\n\r\n"));
});

test("a page with only a title: title counts, body counts", () => {
  const page = (title, body) => `export const metadata = {\n  title: "${title}",\n};\n\n${body}\n`;
  assert.notEqual(sourceHash(page("about", "Hello.")), sourceHash(page("à propos", "Hello.")));
  assert.notEqual(sourceHash(page("about", "Hello.")), sourceHash(page("about", "Hello!")));
});

test("parseMdx separates metadata from body", () => {
  const { meta, body } = parseMdx(mdx());
  assert.equal(meta.rank, 3);
  assert.ok(!body.includes("export const metadata"));
  assert.ok(body.includes("Second paragraph."));
});
