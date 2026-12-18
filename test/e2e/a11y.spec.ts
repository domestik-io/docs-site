import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setTheme, themes, waitForDiagrams } from "./themes";

type Violations = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"];

/** Keeps the rule, the impact and the failing nodes: a readable failure message. */
function summarize(violations: Violations) {
  return violations.map(({ id, impact, nodes }) => ({
    id,
    impact,
    targets: nodes.map((node) => node.target.join(" ")),
  }));
}

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const paths = [
  "/fr/",
  "/fr/ci/",
  "/fr/ci/reference/build/",
  "/fr/ci/changelog/",
];

for (const theme of themes) {
  for (const path of paths) {
    test(`axe finds no violation on ${path} in the ${theme} theme`, async ({
      page,
    }) => {
      await setTheme(page, theme);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await waitForDiagrams(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(tags)
        .analyze();
      expect(summarize(violations)).toEqual([]);
    });
  }

  test(`axe finds no violation in the open search box in the ${theme} theme`, async ({
    page,
  }) => {
    await setTheme(page, theme);
    await page.goto("/fr/");
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(tags)
      .analyze();
    expect(summarize(violations)).toEqual([]);
  });
}

test("no yellow text on light surfaces", async ({ page }) => {
  await setTheme(page, "light");
  for (const path of paths) {
    await page.goto(path);
    await waitForDiagrams(page);
    const offenders = await page.evaluate(() => {
      const root = document.documentElement;
      // The probe turns the token into a computed color, whatever its notation.
      const probe = document.createElement("span");
      probe.style.color = "var(--color-brand-yellow)";
      root.append(probe);
      const yellow = getComputedStyle(probe).color;
      probe.remove();
      return [...document.body.querySelectorAll("*")]
        .filter(
          (element) =>
            element.checkVisibility() &&
            [...element.childNodes].some(
              (node) =>
                node.nodeType === Node.TEXT_NODE &&
                (node.textContent ?? "").trim() !== "",
            ) &&
            getComputedStyle(element).color === yellow,
        )
        .map((element) => element.outerHTML.slice(0, 120));
    });
    expect(offenders, path).toEqual([]);
  }
});
