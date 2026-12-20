// The locale list for plain-Node scripts. It lives in lib/i18n.ts
// (TypeScript), so the three literals the scripts need are read from that file
// as text; lib/i18n.ts keeps them plain literals for this reason.
import { readFileSync } from "node:fs";
import path from "node:path";

export function readLocales(root = ".") {
  const source = readFileSync(path.join(root, "lib/i18n.ts"), "utf8");
  const literal = (name) => {
    const m = source.match(new RegExp(`export const ${name}\\b[^=]*= ([^;]+);`));
    if (!m) throw new Error(`lib/i18n.ts: could not read \`${name}\``);
    return (0, eval)(`(${m[1].replace(/\s+(as const|satisfies \w+)\s*$/, "")})`);
  };
  const locales = literal("locales");
  const defaultLocale = literal("defaultLocale");
  return {
    locales,
    defaultLocale,
    pathPrefix: literal("pathPrefix"),
    translatedLocales: locales.filter((l) => l !== defaultLocale),
  };
}
