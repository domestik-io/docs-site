import { readdirSync } from "node:fs";
import { join, relative } from "node:path";

/** Paths such as `fr/ci/gitflow.mdx`, relative to the content root, of every page. */
export function pageIndex(contentRoot: string): Set<string> {
  const pages = new Set<string>();
  for (const entry of readdirSync(join(contentRoot, "fr"), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (entry.isFile() && entry.name.endsWith(".mdx")) {
      const absolute = join(entry.parentPath, entry.name);
      pages.add(relative(contentRoot, absolute).replaceAll("\\", "/"));
    }
  }
  return pages;
}
