import { i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { docsExtension } from "./content/schema";
import { macroSchema } from "./content/macro-schema";

export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: "fr/**/*.mdx", base: "./docs-content" }),
    schema: docsSchema({ extend: docsExtension }),
  }),
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema({
      extend: z.object({
        "domestik.siteTitle.section": z.string(),
        "domestik.breadcrumb.label": z.string(),
        "domestik.page.lastUpdated": z.string(),
        "domestik.theme.label": z.string(),
        "domestik.table.label": z.string(),
      }),
    }),
  }),
  macros: defineCollection({
    loader: glob({ pattern: "*.mdx", base: "./docs-content/macros" }),
    schema: macroSchema,
  }),
};
