import { describe, expect, it } from "vitest";
import { pageIndex } from "../src/content/page-index";
import { checkCoverage } from "../src/sidebar/check-coverage";
import { domainMenus } from "../src/sidebar/menus";

const menus = [
  {
    domain: "ci",
    menu: {
      label: "CI",
      slug: "ci",
      items: [
        { label: "Intro", slug: "index" },
        { label: "Ref", slug: "ref", items: [{ label: "A", slug: "a" }] },
      ],
    },
  },
];
const pages = new Set(["fr/ci/index.mdx", "fr/ci/ref/a.mdx"]);

describe("checkCoverage", () => {
  it("passes for the CI guide", () => {
    expect(() => {
      checkCoverage(pageIndex("./docs-content"), domainMenus);
    }).not.toThrow();
  });

  it("reports an orphan page", () => {
    expect(() => {
      checkCoverage(new Set([...pages, "fr/ci/orphan.mdx"]), menus);
    }).toThrow("fr/ci/orphan.mdx");
  });

  it("reports a slug without a page", () => {
    expect(() => {
      checkCoverage(new Set(["fr/ci/index.mdx"]), menus);
    }).toThrow("fr/ci/ref/a.mdx");
  });

  it("ignores the home and changelog entries", () => {
    const withExempt = new Set([
      ...pages,
      "fr/index.mdx",
      "fr/ci/changelog/x.mdx",
    ]);
    expect(() => {
      checkCoverage(withExempt, menus);
    }).not.toThrow();
  });
});
