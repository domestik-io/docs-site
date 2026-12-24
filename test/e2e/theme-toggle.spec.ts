import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitForCodeBlocks, waitForDiagrams } from "./themes";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const toggle = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: /^Thème :/ });
const stored = (page: import("@playwright/test").Page) =>
  page.evaluate(() => localStorage.getItem("starlight-theme"));

test("the toggle cycles Auto, Light, Dark and renames itself each time", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/fr/ci/");
  const html = page.locator("html");
  await expect(toggle(page)).toHaveAccessibleName("Thème : Auto");
  await expect(html).toHaveAttribute("data-theme", "light");

  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName("Thème : Clair");
  await expect(html).toHaveAttribute("data-theme", "light");
  expect(await stored(page)).toBe("light");

  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName("Thème : Sombre");
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await stored(page)).toBe("dark");

  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName("Thème : Auto");
  await expect(html).toHaveAttribute("data-theme", "light");
  expect(await stored(page)).toBe("");
});

test("Auto follows the system color scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/fr/ci/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the chosen theme survives a reload, with the right button state", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/fr/ci/");
  await toggle(page).click();
  await toggle(page).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(toggle(page)).toHaveAccessibleName("Thème : Sombre");
});

test("the toggle is a 44px square button with only an icon", async ({
  page,
}) => {
  await page.goto("/fr/ci/");
  const box = await toggle(page).boundingBox();
  expect(box?.width).toBe(44);
  expect(box?.height).toBe(44);
  await expect(toggle(page).locator("svg:visible")).toHaveCount(1);
});

for (const scheme of ["light", "dark"] as const) {
  test(`axe finds no violation in Auto mode with a ${scheme} system`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/fr/ci/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
    await waitForCodeBlocks(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(tags)
      .analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
}

test("the icon is centered in the toggle in every mode", async ({ page }) => {
  await page.goto("/fr/ci/");
  for (let step = 0; step < 3; step += 1) {
    const offsets = await toggle(page).evaluate((button) => {
      const box = button.getBoundingClientRect();
      const icon = [...button.querySelectorAll("svg")].find(
        (svg) => svg.getBoundingClientRect().width > 0,
      );
      if (!icon) return null;
      const rect = icon.getBoundingClientRect();
      return {
        horizontal: rect.left - box.left - (box.right - rect.right),
        vertical: rect.top - box.top - (box.bottom - rect.bottom),
      };
    });
    expect(offsets).not.toBeNull();
    expect(Math.abs(offsets?.horizontal ?? 99)).toBeLessThanOrEqual(1);
    expect(Math.abs(offsets?.vertical ?? 99)).toBeLessThanOrEqual(1);
    await toggle(page).click();
  }
});

test("a reload in light mode keeps light, whatever the system says", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/fr/ci/");
  await toggle(page).click();
  await expect(toggle(page)).toHaveAccessibleName("Thème : Clair");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(toggle(page)).toHaveAccessibleName("Thème : Clair");
});

test("Enter and Space both move to the next theme", async ({ page }) => {
  await page.goto("/fr/ci/");
  await toggle(page).focus();
  await page.keyboard.press("Enter");
  await expect(toggle(page)).toHaveAccessibleName("Thème : Clair");
  await page.keyboard.press("Space");
  await expect(toggle(page)).toHaveAccessibleName("Thème : Sombre");
});

test("the diagrams are drawn again in the new theme after a click", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/fr/ci/");
  await waitForDiagrams(page);
  const diagram = page.locator("pre.mermaid svg").first();
  const before = await diagram.getAttribute("style");
  await toggle(page).click();
  await toggle(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => page.locator("pre.mermaid svg").first().getAttribute("style"))
    .not.toBe(before);
});

test("no flash: with dark stored, every frame drawn with the toggle is dark with the dark icon", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    localStorage.setItem("starlight-theme", "dark");
    const frames: unknown[] = [];
    Object.assign(window, { frames });
    // Every frame until the page has loaded: a fix applied late by a module would show up here.
    const record = () => {
      const icon = (name: string) =>
        document.querySelector(`theme-toggle [data-icon="${name}"]`);
      if (icon("dark")) {
        frames.push({
          theme: document.documentElement.dataset.theme,
          mode: document.documentElement.dataset.themeMode,
          darkIcon: icon("dark")?.checkVisibility(),
          autoIcon: icon("auto")?.checkVisibility(),
        });
      }
      if (document.readyState !== "complete") {
        requestAnimationFrame(record);
      }
    };
    requestAnimationFrame(record);
  });
  await page.goto("/fr/ci/");
  const frames = await page.evaluate(
    () => (window as unknown as { frames: unknown[] }).frames,
  );
  expect(frames.length).toBeGreaterThan(0);
  for (const frame of frames) {
    expect(frame).toEqual({
      theme: "dark",
      mode: "dark",
      darkIcon: true,
      autoIcon: false,
    });
  }
});
