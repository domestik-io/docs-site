import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { expressiveCode } from "./src/expressive-code";
import { pageIndex } from "./src/content/page-index";
import { contentRemarkPlugins } from "./src/remark/chain";
import { checkCoverage } from "./src/sidebar/check-coverage";
import { domainMenus } from "./src/sidebar/menus";
import { earlyScript } from "./src/scripts/theme-toggle";
import { toSidebar } from "./src/sidebar/to-sidebar";

const contentRoot = "./docs-content";
const pages = pageIndex(contentRoot);

checkCoverage(pages, domainMenus);

export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: contentRemarkPlugins(contentRoot, pages),
    }),
  },
  vite: { plugins: [tailwindcss()] },
  redirects: { "/": "/fr/" },
  integrations: [
    starlight({
      title: "Domestik",
      sidebar: toSidebar(domainMenus),
      customCss: ["./src/styles/theme.css"],
      head: [{ tag: "script", content: earlyScript() }],
      components: {
        Header: "./src/components/Header.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
        PageTitle: "./src/components/PageTitle.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        ThemeSelect: "./src/components/ThemeToggle.astro",
      },
      expressiveCode,
      defaultLocale: "fr",
      locales: { fr: { label: "Français", lang: "fr" } },
    }),
  ],
});
