import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { expressiveCode } from "./src/expressive-code";
import { pageIndex } from "./src/content/page-index";
import { remarkInjectMacroImport } from "./src/remark/inject-macro-import";
import { remarkMermaidBlocks } from "./src/remark/mermaid-blocks";
import { remarkResolveMdxLinks } from "./src/remark/resolve-mdx-links";
import { checkCoverage } from "./src/sidebar/check-coverage";
import { domainMenus } from "./src/sidebar/menus";
import { toSidebar } from "./src/sidebar/to-sidebar";

const contentRoot = "./docs-content";
const pages = pageIndex(contentRoot);

checkCoverage(pages, domainMenus);

export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkMermaidBlocks,
        [remarkResolveMdxLinks, { contentRoot, pages }],
        remarkInjectMacroImport,
      ],
    }),
  },
  vite: { plugins: [tailwindcss()] },
  redirects: { "/": "/fr/" },
  integrations: [
    starlight({
      title: "Domestik",
      sidebar: toSidebar("fr", domainMenus),
      customCss: ["./src/styles/theme.css"],
      components: {
        Header: "./src/components/Header.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
        PageTitle: "./src/components/PageTitle.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
      },
      expressiveCode,
      defaultLocale: "fr",
      locales: { fr: { label: "Français", lang: "fr" } },
    }),
  ],
});
