import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// The home page orders its cards by the `rank` in each project's frontmatter.
// The specs read the same files, so a rank change cannot leave a hard-coded
// list behind. This parses the MDX the way scripts/check-content.mjs does and
// deliberately does not import lib/projects.ts: the expected order must not
// come from the code under test.
const PROJECTS_DIR = path.join(process.cwd(), "content/projects");

/** Card names in home-page order (`rank` ascending), one per project file. */
export function projectNamesByRank(): string[] {
  const files = readdirSync(PROJECTS_DIR).filter((f) => f.endsWith(".mdx"));
  const projects = files.map((file) => {
    const text = readFileSync(path.join(PROJECTS_DIR, file), "utf8");
    const match = text.match(/export const metadata = (\{[\s\S]*?\n\});/);
    if (!match) throw new Error(`${file}: no metadata export found`);
    const meta = new Function(`return (${match[1]});`)() as { name?: unknown; rank?: unknown };
    if (typeof meta.name !== "string" || !meta.name) throw new Error(`${file}: missing metadata.name`);
    if (typeof meta.rank !== "number") throw new Error(`${file}: missing metadata.rank`);
    return { name: meta.name, rank: meta.rank };
  });
  if (projects.length === 0) throw new Error(`no project files in ${PROJECTS_DIR}`);
  return projects.sort((a, b) => a.rank - b.rank).map((p) => p.name);
}
