import { z } from "astro/zod";

// Tags are written as one space-separated string in the frontmatter.
const tags = z
  .string()
  .transform((value) => value.split(/\s+/).filter((tag) => tag !== ""))
  .pipe(z.array(z.string()).min(1));

// YAML dates arrive as Date when unquoted and as strings when quoted.
const dates = z
  .object({ posted: z.coerce.date(), validation: z.coerce.date() })
  .refine(({ posted, validation }) => validation >= posted, {
    error: "dates.validation must not be before dates.posted",
    path: ["validation"],
  });

export const docsExtension = z.object({
  description: z.string().min(1),
  tags,
  dates,
});
