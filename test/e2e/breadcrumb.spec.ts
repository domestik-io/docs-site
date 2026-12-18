import { expect, test } from "@playwright/test";

const path = "/fr/ci/reference/guide-surcharge/";

for (const width of [1440, 390]) {
  test(`the breadcrumb has equal gaps and no line starts with a separator at ${String(width)}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const list = page
      .getByRole("navigation", { name: "Fil d'Ariane" })
      .locator("ol");
    await expect(list.locator("li")).toHaveCount(4);
    await expect(list.locator('[aria-current="page"]')).toHaveCount(1);
    const result = await list.evaluate((ol) => {
      const rect = (element: Element) => element.getBoundingClientRect();
      const gaps: number[] = [];
      const lineStarts: string[] = [];
      let previous: DOMRect | undefined;
      const parts = [...ol.querySelectorAll("li")].flatMap((li) => [
        ...li.querySelectorAll(":scope > a, :scope > span"),
      ]);
      for (const part of parts) {
        const box = rect(part);
        if (previous && Math.abs(box.top - previous.top) < box.height) {
          gaps.push(Math.round(box.left - previous.right));
        } else if (part.getAttribute("aria-hidden") === "true") {
          lineStarts.push("/");
        }
        previous = box;
      }
      return { gaps, lineStarts };
    });
    expect(result.gaps.length).toBeGreaterThan(3);
    expect(new Set(result.gaps).size).toBe(1);
    expect(result.lineStarts).toEqual([]);
  });
}
