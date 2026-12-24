import type { Link, Root } from "mdast";
import { describe, expect, it } from "vitest";
import { remarkResolveMdxLinks } from "../src/remark/resolve-mdx-links";

const contentRoot = "/site/docs-content";
const pages = new Set([
  "fr/index.mdx",
  "fr/ci/index.mdx",
  "fr/ci/gitflow.mdx",
  "fr/ci/simple.mdx",
  "fr/ci/reference/index.mdx",
  "fr/ci/reference/build.mdx",
]);

function resolve(source: string, url: string): string {
  const link: Link = { type: "link", url, children: [] };
  const tree: Root = {
    type: "root",
    children: [{ type: "paragraph", children: [link] }],
  };
  const transform = remarkResolveMdxLinks({ contentRoot, pages });
  transform(tree, { path: `${contentRoot}/${source}` });
  return link.url;
}

describe("remarkResolveMdxLinks", () => {
  const gitflow = "fr/ci/gitflow.mdx";

  it("keeps an accented anchor", () => {
    expect(resolve(gitflow, "gitflow.mdx#créer-une-release")).toBe(
      "/fr/ci/gitflow/#créer-une-release",
    );
  });

  it("keeps an anchor with an apostrophe", () => {
    expect(resolve(gitflow, "simple.mdx#qu'est-ce-que")).toBe(
      "/fr/ci/simple/#qu'est-ce-que",
    );
  });

  it("resolves a nested page", () => {
    expect(resolve(gitflow, "reference/build.mdx")).toBe(
      "/fr/ci/reference/build/",
    );
  });

  it("resolves a nested index to its folder", () => {
    expect(resolve(gitflow, "reference/index.mdx")).toBe("/fr/ci/reference/");
  });

  it("resolves a parent index to its folder", () => {
    expect(resolve("fr/ci/reference/build.mdx", "../index.mdx")).toBe(
      "/fr/ci/",
    );
  });

  it("resolves a ./ link", () => {
    expect(resolve(gitflow, "./simple.mdx")).toBe("/fr/ci/simple/");
  });

  it("leaves external links and bare anchors alone", () => {
    expect(resolve(gitflow, "https://example.com/a.mdx")).toBe(
      "https://example.com/a.mdx",
    );
    expect(resolve(gitflow, "#ancre")).toBe("#ancre");
  });

  it("names the source page and the target of a broken link", () => {
    expect(() => resolve(gitflow, "missing.mdx")).toThrow(
      /fr\/ci\/gitflow\.mdx.*fr\/ci\/missing\.mdx/,
    );
  });
});
