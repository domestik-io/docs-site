import { expect, test } from "@playwright/test";

const guide = "/fr/ci/";
const widths = [1440, 390];

for (const width of widths) {
  test.describe(`tables at ${String(width)}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("no cell is narrower than its longest word, and the page does not scroll sideways", async ({
      page,
    }) => {
      await page.goto(guide);
      const paths = await page
        .locator('a[href^="/fr/ci/"]')
        .evaluateAll((links) => [
          ...new Set(
            links.map(
              (link) => (link.getAttribute("href") ?? "").split("#")[0] ?? "",
            ),
          ),
        ]);
      expect(paths.length).toBeGreaterThan(10);
      for (const path of paths) {
        await page.goto(path);
        const result = await page.evaluate(() => {
          // A word that wraps in the middle gives several rectangles: the cell is too narrow.
          // Words are cut where the browser may break them (spaces, hyphens, slashes, dots, angle brackets).
          const broken: string[] = [];
          for (const cell of document.querySelectorAll(
            ".sl-markdown-content :is(th, td)",
          )) {
            const walker = document.createTreeWalker(
              cell,
              NodeFilter.SHOW_TEXT,
            );
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              const text = node.textContent ?? "";
              for (const match of text.matchAll(/[^\s\-/.<>]+/g)) {
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                if (range.getClientRects().length > 1) {
                  broken.push(match[0]);
                }
              }
            }
          }
          const root = document.documentElement;
          return {
            broken,
            sideways: root.scrollWidth > root.clientWidth,
          };
        });
        expect(result, path).toEqual({ broken: [], sideways: false });
      }
    });
  });
}
