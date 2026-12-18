import type { Code, Paragraph, Root } from "mdast";
import { visit } from "unist-util-visit";

/**
 * Turns a mermaid fence into `<pre class="mermaid" data-source="…">source</pre>`, `data-source` holding
 * the percent-encoded source.
 * It runs on the Markdown tree, before Expressive Code reads the `code` elements, which
 * therefore never see a diagram. The source stays in the page as text (no script, no
 * diagram) and in `data-source`, which the browser script renders again on a theme change.
 */
export function remarkMermaidBlocks() {
  return (tree: Root): void => {
    visit(tree, "code", (node: Code, index, parent) => {
      if (
        node.lang !== "mermaid" ||
        parent === undefined ||
        index === undefined
      ) {
        return;
      }
      const diagram: Paragraph = {
        type: "paragraph",
        children: [],
        data: {
          hName: "pre",
          hProperties: {
            className: ["mermaid"],
            dataSource: encodeURIComponent(node.value),
            // A diagram wider than its block scrolls: the keyboard must reach it.
            tabIndex: 0,
          },
          hChildren: [{ type: "text", value: node.value }],
        },
      };
      parent.children[index] = diagram;
    });
  };
}
