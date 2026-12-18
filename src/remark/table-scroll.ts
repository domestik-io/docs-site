import type { Parent, Root, Table } from "mdast";
import { SKIP, visit } from "unist-util-visit";

/** The box around a table: mdast-util-to-hast turns it into the element named by `hName`. */
interface TableScroll extends Parent {
  type: "tableScroll";
  children: [Table];
}

declare module "mdast" {
  interface RootContentMap {
    tableScroll: TableScroll;
  }
  interface BlockContentMap {
    tableScroll: TableScroll;
  }
}

/**
 * Wraps every table in `div.table-scroll`: a table wider than the column scrolls in its own box
 * (which keeps the border and the rounded corners) instead of widening the page. The page script
 * makes the box focusable when it really overflows.
 */
export function remarkTableScroll() {
  return (tree: Root): void => {
    visit(tree, "table", (node, index, parent) => {
      if (!parent || index === undefined) {
        return;
      }
      const wrapper: TableScroll = {
        type: "tableScroll",
        children: [node],
        data: { hName: "div", hProperties: { className: ["table-scroll"] } },
      };
      parent.children.splice(index, 1, wrapper);
      return [SKIP, index + 1];
    });
  };
}
