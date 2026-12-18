import type { Menu } from "./menu-schema";
import type { DomainMenu } from "./menus";

// The home page and the changelog entries are not in any menu.
const exempt = /^fr\/index\.mdx$|^fr\/[^/]+\/changelog\//;

function menuPages(prefix: string, items: readonly Menu[]): string[] {
  return items.flatMap(({ slug, items: children }) =>
    children
      ? menuPages(`${prefix}/${slug}`, children)
      : [`${prefix}/${slug}.mdx`],
  );
}

/** Throws when a page is in no menu, in several, or when a menu entry has no page. */
export function checkCoverage(
  pages: ReadonlySet<string>,
  menus: readonly DomainMenu[],
): void {
  const counts = new Map<string, number>();
  for (const { domain, menu } of menus) {
    for (const page of menuPages(`fr/${domain}`, menu.items ?? [])) {
      counts.set(page, (counts.get(page) ?? 0) + 1);
    }
  }
  const problems = [
    ...[...pages]
      .filter((page) => !exempt.test(page) && !counts.has(page))
      .map((page) => `${page}: the page is in no menu`),
    ...[...counts]
      .filter(([page]) => !pages.has(page))
      .map(
        ([page]) =>
          `${page}: a menu entry points to a page that does not exist`,
      ),
    ...[...counts]
      .filter(([, count]) => count > 1)
      .map(
        ([page]) => `${page}: the page is listed more than once in the menus`,
      ),
  ];
  if (problems.length > 0) {
    throw new Error(`Menu coverage failed:\n${problems.join("\n")}`);
  }
}
