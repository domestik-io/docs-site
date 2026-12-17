import { docsSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { docsExtension } from "./content/schema";

export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: "fr/**/*.mdx", base: "./docs-content" }),
    schema: docsSchema({ extend: docsExtension }),
  }),
};
