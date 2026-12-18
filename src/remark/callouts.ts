import type { Blockquote, Root } from "mdast";
import { SKIP, visit } from "unist-util-visit";

type Kind = "note" | "caution";

// The bold keyword of the author guide, and the icon of its Figma alert.
const kinds = new Map<string, Kind>([
  ["Note", "note"],
  ["Attention", "caution"],
]);

// Material Icons "info_outline" (note) and "warning_amber" (caution), 24 by 24, Apache-2.0:
// https://github.com/google/material-design-icons (https://fonts.google.com/icons). The size
// comes from the CSS tokens, not from the drawing.
const iconPaths: Record<Kind, string> = {
  note: "M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8Z",
  caution:
    "M12 5.99 19.53 19H4.47L12 5.99ZM12 2 1 21h22L12 2Zm1 14h-2v2h2v-2Zm0-6h-2v4h2v-4Z",
};

function keyword(node: Blockquote): Kind | undefined {
  const [paragraph] = node.children;
  if (paragraph?.type !== "paragraph") {
    return undefined;
  }
  const [strong] = paragraph.children;
  if (strong?.type !== "strong") {
    return undefined;
  }
  const [text] = strong.children;
  return strong.children.length === 1 && text?.type === "text"
    ? kinds.get(text.value)
    : undefined;
}

/** The icon, as a node that mdast-util-to-hast turns into an `svg` (it works in MDX too). */
function iconNode(kind: Kind): Blockquote["children"][number] {
  return {
    type: "paragraph",
    children: [],
    data: {
      hName: "svg",
      hProperties: {
        ariaHidden: "true",
        className: ["callout__icon"],
        fill: "currentColor",
        viewBox: "0 0 24 24",
      },
      hChildren: [
        {
          type: "element",
          tagName: "path",
          properties: { d: iconPaths[kind] },
          children: [],
        },
      ],
    },
  };
}

/**
 * Turns the blockquotes that start with **Note** or **Attention** into alerts
 * (`callout callout--note|caution`, `role="note"`, icon first). Other blockquotes stay quotes.
 */
export function remarkCallouts() {
  return (tree: Root): void => {
    visit(tree, "blockquote", (node) => {
      const kind = keyword(node);
      if (!kind) {
        return;
      }
      node.data = {
        ...node.data,
        hProperties: {
          className: ["callout", `callout--${kind}`],
          role: "note",
        },
      };
      node.children.unshift(iconNode(kind));
      // A quote inside a callout stays a quote.
      return SKIP;
    });
  };
}
