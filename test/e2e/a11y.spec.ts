import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { setTheme, themes, waitForCodeBlocks, waitForDiagrams } from "./themes";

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
  "/fr/ci/surcharger/",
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
      await waitForCodeBlocks(page);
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

// Light: yellow text is unreadable. Dark: the charter allows the yellow once per page, and the logo uses it.
// In dark, on-primary-container is a pale yellow; in light it is the navy of body text.
const yellowTokens = {
  light: ["--color-brand-yellow"],
  dark: ["--color-brand-yellow", "--color-on-primary-container"],
};

for (const theme of ["light", "dark"] as const) {
  test(`no yellow text in ${theme} theme`, async ({ page }) => {
    await setTheme(page, theme);
    for (const path of paths) {
      await page.goto(path);
      await waitForDiagrams(page);
      const offenders = await page.evaluate((tokens) => {
        const root = document.documentElement;
        // The probe turns the token into a computed color, whatever its notation.
        const probe = document.createElement("span");
        root.append(probe);
        const yellows = tokens.map((token) => {
          probe.style.color = `var(${token})`;
          return getComputedStyle(probe).color;
        });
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
              yellows.includes(getComputedStyle(element).color),
          )
          .map((element) => element.outerHTML.slice(0, 120));
      }, yellowTokens[theme]);
      expect(offenders, path).toEqual([]);
    }
  });
}
