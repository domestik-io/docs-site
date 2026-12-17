import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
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
