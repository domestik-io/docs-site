import { describe, expect, it } from "vitest";
import { domainMenus } from "../src/sidebar/menus";
import { toSidebar } from "../src/sidebar/to-sidebar";

describe("toSidebar", () => {
  const [group] = toSidebar("fr", domainMenus);
  const items: unknown[] =
    typeof group === "object" && "items" in group ? group.items : [];

  it("makes one group per domain, labelled like the menu", () => {
    expect(group).toMatchObject({ label: "CI" });
  });

  it("links the pages by their locale-relative slug, index being the folder", () => {
    expect(items[0]).toEqual({ label: "Comprendre sa CI", slug: "ci" });
    expect(items[1]).toEqual({ label: "Flow Gitflow", slug: "ci/gitflow" });
  });

  it("nests the reference group", () => {
    expect(items).toContainEqual(
      expect.objectContaining({
        label: "Référence",
        items: expect.arrayContaining([
          { label: "Présentation", slug: "ci/reference" },
          { label: "build", slug: "ci/reference/build" },
        ]) as unknown,
      }),
    );
  });

  it("ends with the changelog link", () => {
    expect(items.at(-1)).toEqual({
      label: "Nouveautés",
      link: "/fr/ci/changelog/",
    });
  });
});
