import { fileURLToPath } from "node:url";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";

const component = fileURLToPath(
  new URL("../components/Macro.astro", import.meta.url),
);

interface MdxNode {
  type: string;
  name?: string | null;
  value?: string;
}

function importStatement(): string {
  return `import Macro from ${JSON.stringify(component)};`;
}

/** The MDX compiler reads `data.estree`, not `value`, so both describe the same import. */
function importNode(): object {
  return {
    type: "mdxjsEsm",
    value: importStatement(),
    data: {
      estree: {
        type: "Program",
        sourceType: "module",
        body: [
          {
            type: "ImportDeclaration",
            attributes: [],
            specifiers: [
              {
                type: "ImportDefaultSpecifier",
                local: { type: "Identifier", name: "Macro" },
              },
            ],
            source: {
              type: "Literal",
              value: component,
              raw: JSON.stringify(component),
            },
          },
        ],
      },
    },
  };
}

/** Imports the `Macro` component in every page that calls `<Macro id="…" />`. */
export function remarkInjectMacroImport() {
  return (tree: Root): void => {
    const seen = { used: false, imported: false };
    visit(tree, (node) => {
      const { type, name, value } = node as MdxNode;
      if (
        (type === "mdxJsxFlowElement" || type === "mdxJsxTextElement") &&
        name === "Macro"
      ) {
        seen.used = true;
      }
      if (type === "mdxjsEsm" && value?.includes(importStatement()) === true) {
        seen.imported = true;
      }
    });
    if (seen.used && !seen.imported) {
      tree.children.unshift(importNode() as Root["children"][number]);
    }
  };
}
