import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  redirects: { "/": "/fr/" },
  integrations: [
    starlight({
      title: "Domestik",
      defaultLocale: "fr",
      locales: { fr: { label: "Français", lang: "fr" } },
    }),
  ],
});
