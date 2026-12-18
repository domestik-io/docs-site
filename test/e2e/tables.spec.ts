import { expect, test, type Page } from "@playwright/test";

const widths = [1440, 390];

async function guidePaths(page: Page): Promise<string[]> {
  await page.goto("/fr/ci/");
  return page
    .locator('a[href^="/fr/ci/"]')
    .evaluateAll((links) => [
      ...new Set(
        links.map(
          (link) => (link.getAttribute("href") ?? "").split("#")[0] ?? "",
        ),
      ),
    ]);
}

for (const width of widths) {
  test.describe(`tables at ${String(width)}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("no code and no word is cut, and the page does not scroll sideways", async ({
      page,
    }) => {
      const paths = await guidePaths(page);
      expect(paths.length).toBeGreaterThan(10);
      for (const path of paths) {
        await page.goto(path);
        const result = await page.evaluate(() => {
          const cut: string[] = [];
          // The number of distinct lines the text of a node is drawn on.
          const lines = (node: Node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return new Set(
              [...range.getClientRects()]
                .filter((rect) => rect.width > 0)
                .map((rect) => Math.round(rect.top)),
            ).size;
          };
          for (const cell of document.querySelectorAll(
            ".sl-markdown-content :is(th, td)",
          )) {
            // An inline code stays on one line (a header may wrap between its words, and its
            // words are checked below like the other text).
            const whole = [...cell.querySelectorAll("code")];
            for (const element of whole) {
              if (lines(element) > 1) {
                cut.push(element.textContent);
              }
            }
            // Outside code, a word is cut only where the browser may break it (space, hyphen, slash).
            const walker = document.createTreeWalker(
              cell,
              NodeFilter.SHOW_TEXT,
            );
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              if (node.parentElement?.closest("code")) {
                continue;
              }
              const text = node.textContent ?? "";
              for (const match of text.matchAll(/[^\s\-/]+/g)) {
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                if (range.getClientRects().length > 1) {
                  cut.push(match[0]);
                }
              }
            }
          }
          const root = document.documentElement;
          return { cut, sideways: root.scrollWidth > root.clientWidth };
        });
        expect(result, path).toEqual({ cut: [], sideways: false });
      }
    });
  });
}

test.describe("a table wider than the column", () => {
  test.use({ viewport: { width: 390, height: 900 } });

  test("scrolls in its own box, which keeps its border and radius and is focusable", async ({
    page,
  }) => {
    await page.goto("/fr/ci/reference/flow-gitflow/");
    const box = page.locator(".table-scroll").first();
    await expect(box).toHaveAttribute("tabindex", "0");
    await expect(box).toHaveAttribute("role", "region");
    await expect(box).toHaveAttribute("aria-label", "Tableau défilant");
    const state = await box.evaluate((element) => {
      element.scrollLeft = 40;
      const style = getComputedStyle(element);
      return {
        overflows: element.scrollWidth > element.clientWidth,
        scrolled: element.scrollLeft > 0,
        border: style.borderTopWidth,
        radius: style.borderTopLeftRadius,
      };
    });
    expect(state.overflows).toBe(true);
    expect(state.scrolled).toBe(true);
    expect(state.border).toBe("1px");
    expect(state.radius).not.toBe("0px");
  });

  test("only the boxes that overflow are focusable", async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/fr/ci/reference/flow-gitflow/");
      await expect
        .poll(() =>
          page
            .locator(".table-scroll")
            .evaluateAll((boxes) =>
              boxes.every(
                (box) =>
                  box.hasAttribute("tabindex") ===
                  box.scrollWidth > box.clientWidth,
              ),
            ),
        )
        .toBe(true);
    }
  });

  test("a box that fits has no tabindex at 1440px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr/ci/reference/flow-gitflow/");
    // On the box itself, not on its descendants.
    await expect
      .poll(() =>
        page.locator(".table-scroll").evaluateAll((boxes) => {
          const fitting = boxes.filter(
            (box) => box.scrollWidth <= box.clientWidth,
          );
          return {
            some: fitting.length > 0,
            noneFocusable: fitting.every(
              (box) => !box.hasAttribute("tabindex"),
            ),
          };
        }),
      )
      .toEqual({ some: true, noneFocusable: true });
  });
});
