/** The part of a Starlight sidebar entry the breadcrumb needs: a link has no entries, a group has. */
export interface SidebarNode {
  label: string;
  isCurrent?: boolean;
  entries?: readonly SidebarNode[];
}

/** Labels of the groups that contain the current page, outermost first. Undefined if no page is current. */
export function breadcrumbGroups(
  entries: readonly SidebarNode[],
): string[] | undefined {
  for (const entry of entries) {
    if (entry.entries === undefined) {
      if (entry.isCurrent === true) return [];
      continue;
    }
    const inner = breadcrumbGroups(entry.entries);
    if (inner !== undefined) return [entry.label, ...inner];
  }
  return undefined;
}
