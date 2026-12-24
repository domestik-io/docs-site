import type { Page } from "@playwright/test";

export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];

/** Chooses the theme before the page loads, the way Starlight's selector stores it. */
export async function setTheme(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem("starlight-theme", value);
  }, theme);
}

/** Waits until every Mermaid diagram of the page is drawn (pages without one pass at once). */
export async function waitForDiagrams(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const nodes = [...document.querySelectorAll("pre.mermaid")];
    return nodes.every((node) => node.querySelector("svg") !== null);
  });
}

/** Waits until Expressive Code's script has made every scrollable code block focusable. */
export async function waitForCodeBlocks(page: Page): Promise<void> {
  // The web fonts change the width of the lines: measure the overflow after they load.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => {
    const blocks = [...document.querySelectorAll(".expressive-code pre")];
    return blocks.every(
      (block) =>
        block.scrollWidth <= block.clientWidth ||
        block.hasAttribute("tabindex"),
    );
  });
}
