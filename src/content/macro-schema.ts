import { z } from "astro/zod";

export const macroSchema = z.object({
  macro: z.string().min(1),
  description: z.string().min(1),
});
