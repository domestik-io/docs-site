import type { Root } from "mdast";
import { describe, expect, it } from "vitest";
import { remarkInjectMacroImport } from "../src/remark/inject-macro-import";

function jsx(name: string) {
  return {
    type: "mdxJsxFlowElement",
    name,
    attributes: [],
    children: [],
  };
}

function page(...children: object[]): Root {
  return { type: "root", children } as unknown as Root;
}

function transform(tree: Root): void {
  remarkInjectMacroImport()(tree);
}

function imports(tree: Root): string[] {
  return (tree.children as unknown as { type: string; value?: string }[])
    .filter((node) => node.type === "mdxjsEsm")
    .map((node) => node.value ?? "");
}

describe("remarkInjectMacroImport", () => {
  it("adds the import when the page uses Macro", () => {
    const tree = page({ type: "paragraph", children: [] }, jsx("Macro"));
    transform(tree);
    const [first] = imports(tree);
    expect(first).toMatch(
      /^import Macro from "\/.*\/src\/components\/Macro\.astro";$/,
    );
    expect(tree.children[0]).toMatchObject({ type: "mdxjsEsm" });
  });

  it("leaves pages without Macro untouched", () => {
    const tree = page({ type: "paragraph", children: [] }, jsx("Other"));
    transform(tree);
    expect(imports(tree)).toEqual([]);
    expect(tree.children).toHaveLength(2);
  });

  it("adds the import only once", () => {
    const tree = page(jsx("Macro"), jsx("Macro"));
    transform(tree);
    transform(tree);
    expect(imports(tree)).toHaveLength(1);
  });
});
