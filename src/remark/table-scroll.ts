import type { Root, Table } from "mdast";
import { SKIP, visit } from "unist-util-visit";

/**
 * Wraps every table in `div.table-scroll`: a table wider than the column scrolls in its own box
 * (which keeps the border and the rounded corners) instead of widening the page. The box takes the
 * keyboard focus so that its content can be scrolled without a mouse.
 */
export function remarkTableScroll() {
  return (tree: Root): void => {
    visit(tree, "table", (node: Table, index, parent) => {
      if (!parent || index === undefined) {
        return;
      }
      // A custom node: mdast-util-to-hast turns it into the element named by `hName`.
      const wrapper = {
        type: "tableScroll",
        children: [node],
        data: {
          hName: "div",
          hProperties: { className: ["table-scroll"], tabIndex: 0 },
        },
      };
      parent.children.splice(index, 1, wrapper as never);
      return [SKIP, index + 1];
    });
  };
}
