import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { pageIndex } from "./src/content/page-index";
import { remarkResolveMdxLinks } from "./src/remark/resolve-mdx-links";

const contentRoot = "./docs-content";

export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: [
        [remarkResolveMdxLinks, { contentRoot, pages: pageIndex(contentRoot) }],
      ],
    }),
  },
  vite: { plugins: [tailwindcss()] },
  redirects: { "/": "/fr/" },
  integrations: [
    starlight({
      title: "Domestik",
      customCss: ["./src/styles/theme.css"],
      defaultLocale: "fr",
      locales: { fr: { label: "Français", lang: "fr" } },
    }),
  ],
});
