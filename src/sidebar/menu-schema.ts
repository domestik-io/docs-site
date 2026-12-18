import { z } from "astro/zod";

/** A menu entry: a page when it has no `items`, a group of entries otherwise. */
export interface Menu {
  label: string;
  slug: string;
  items?: Menu[] | undefined;
}

export const menuSchema: z.ZodType<Menu> = z.lazy(() =>
  z.object({
    label: z.string().min(1),
    slug: z.string().min(1),
    items: z.array(menuSchema).optional(),
  }),
);
