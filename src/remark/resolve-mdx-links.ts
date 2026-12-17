import { posix, relative, resolve as resolvePath } from "node:path";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";

interface Options {
  contentRoot: string;
  pages: Set<string>;
}

const external = /^([a-z][a-z0-9+.-]*:|\/\/|#)/i;

/** `fr/ci/reference/index.mdx` becomes `/fr/ci/reference/`, like the Starlight slug. */
function toUrl(page: string): string {
  const slug = page
    .replace(/\.mdx$/, "")
    .replace(/(^|\/)index$/, "")
    .toLowerCase();
  return slug === "" ? "/" : `/${slug}/`;
}

/** Rewrites relative `.mdx` links to the URL of the page they target. */
export function remarkResolveMdxLinks({ contentRoot, pages }: Options) {
  const root = resolvePath(contentRoot);
  return (tree: Root, file: { path: string }): void => {
    const source = relative(root, file.path).replaceAll("\\", "/");
    visit(tree, "link", (node) => {
      if (external.test(node.url)) return;
      const hash = node.url.indexOf("#");
      const path = hash === -1 ? node.url : node.url.slice(0, hash);
      const anchor = hash === -1 ? "" : node.url.slice(hash);
      if (!path.endsWith(".mdx")) return;
      const target = posix.join(posix.dirname(source), decodeURI(path));
      if (!pages.has(target)) {
        throw new Error(
          `${source}: the link to "${path}" targets ${target}, which is not a page of the content.`,
        );
      }
      node.url = toUrl(target) + anchor;
    });
  };
}
