import type { Code, Paragraph, Root } from "mdast";
import { visit } from "unist-util-visit";

type HastProperty = string | number | boolean | string[];

interface HastText {
  type: "text";
  value: string;
}

interface HastElement {
  type: "element";
  tagName: string;
  properties: Record<string, HastProperty>;
  children: (HastElement | HastText)[];
}

function element(
  tagName: string,
  properties: Record<string, HastProperty>,
  ...children: (HastElement | HastText)[]
): HastElement {
  return { type: "element", tagName, properties, children };
}

function text(value: string): HastText {
  return { type: "text", value };
}

/** "Diagramme Mermaid (flowchart)": the diagram type is the first word of the source. */
function label(source: string): string {
  const type = /^\s*([A-Za-z][\w-]*)/.exec(source)?.[1];
  return type === undefined
    ? "Diagramme Mermaid"
    : `Diagramme Mermaid (${type})`;
}

/**
 * Turns a mermaid fence into a block:
 * - `pre.mermaid`, a named and focusable figure holding the source as text (shown as is
 *   without JavaScript) and percent-encoded in `data-source`, which the browser script draws;
 * - a message, shown only if the diagram is invalid;
 * - `details` with the source, for assistive tech and readers, since the drawing replaces
 *   the text of the `pre` (shown only once the script has run).
 * It runs on the Markdown tree, before Expressive Code reads the `code` elements, which
 * therefore never see a diagram.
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
          hName: "div",
          hProperties: { className: ["mermaid-block"] },
          hChildren: [
            element(
              "p",
              { className: ["mermaid-error"], hidden: true },
              text(
                "Ce diagramme n'a pas pu être affiché : sa source est conservée ci-dessous.",
              ),
            ),
            element(
              "pre",
              {
                className: ["mermaid"],
                dataSource: encodeURIComponent(node.value),
                role: "figure",
                ariaLabel: label(node.value),
                // A diagram wider than its block scrolls: the keyboard must reach it.
                tabIndex: 0,
              },
              text(node.value),
            ),
            element(
              "details",
              { className: ["mermaid-source"] },
              element("summary", {}, text("Source du diagramme")),
              element("pre", {}, element("code", {}, text(node.value))),
            ),
          ],
        },
      };
      parent.children[index] = diagram;
    });
  };
}
