import { remarkCallouts } from "./callouts";
import { remarkInjectMacroImport } from "./inject-macro-import";
import { remarkMermaidBlocks } from "./mermaid-blocks";
import { remarkResolveMdxLinks } from "./resolve-mdx-links";
import { remarkTableScroll } from "./table-scroll";

/** The remark plugins of every page, in order. Shared by the Astro config and the tests. */
export function contentRemarkPlugins(contentRoot: string, pages: Set<string>) {
  const resolveLinks: [
    typeof remarkResolveMdxLinks,
    { contentRoot: string; pages: Set<string> },
  ] = [remarkResolveMdxLinks, { contentRoot, pages }];
  return [
    remarkMermaidBlocks,
    remarkCallouts,
    remarkTableScroll,
    resolveLinks,
    remarkInjectMacroImport,
  ];
}
