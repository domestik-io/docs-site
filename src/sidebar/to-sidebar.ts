import type { StarlightUserConfig } from "@astrojs/starlight/types";
import type { Menu } from "./menu-schema";
import type { DomainMenu } from "./menus";

type SidebarItem = NonNullable<StarlightUserConfig["sidebar"]>[number];

// Starlight prefixes the slugs of a sidebar with the locale itself, and drops a trailing
// `index`: `fr/ci/index.mdx` is the slug `ci` of the locale `fr`.
function toItem(prefix: string, { label, slug, items }: Menu): SidebarItem {
  const path = `${prefix}/${slug}`;
  return items
    ? { label, items: items.map((item) => toItem(path, item)) }
    : { label, slug: slug === "index" ? prefix : path };
}

/** One sidebar group per domain, ending with a link to its changelog. */
export function toSidebar(
  locale: "fr",
  menus: readonly DomainMenu[],
): SidebarItem[] {
  return menus.map(({ domain, menu }) => ({
    label: menu.label,
    items: [
      ...(menu.items ?? []).map((item) => toItem(domain, item)),
      { label: "Nouveautés", link: `/${locale}/${domain}/changelog/` },
    ],
  }));
}
