type Theme = "auto" | "light" | "dark";

const order: readonly Theme[] = ["auto", "light", "dark"];

/**
 * The stored theme, read the way Starlight's own selector stores it: nothing for Auto, and the
 * name for Light and Dark (key `starlight-theme`). Self-contained on purpose: `earlyScript` inlines
 * its source in the head, where nothing else of this file exists.
 */
function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem("starlight-theme");
    return stored === "light" || stored === "dark" ? stored : "auto";
  } catch {
    return "auto";
  }
}

/**
 * Inline script for the head: the mode goes on <html> before the first paint, so the toggle shows
 * the right icon on the first frame. `data-theme` itself comes from Starlight's own head script.
 */
export function earlyScript(): string {
  return `document.documentElement.dataset.themeMode = (${loadTheme.toString()})();`;
}

function nextTheme(theme: Theme): Theme {
  return order[(order.indexOf(theme) + 1) % order.length] ?? "auto";
}

function resolvedTheme(theme: Theme): "light" | "dark" {
  if (theme !== "auto") {
    return theme;
  }
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem("starlight-theme", theme === "auto" ? "" : theme);
  } catch {
    // Storage can be blocked (private mode): the theme still applies to this page.
  }
}

/** Names each toggle after the current mode (its accessible name is the only announcement). */
function nameToggles(doc: Document, theme: Theme): void {
  for (const toggle of doc.querySelectorAll<HTMLElement>("theme-toggle")) {
    const names = JSON.parse(
      toggle.getAttribute("data-names") ?? "{}",
    ) as Record<Theme, string>;
    toggle.querySelector("button")?.setAttribute("aria-label", names[theme]);
  }
}

/** Applies a theme: `data-theme` and `data-theme-mode` on <html>, the stored choice, the names. */
function applyTheme(doc: Document, theme: Theme): void {
  doc.documentElement.dataset.theme = resolvedTheme(theme);
  doc.documentElement.dataset.themeMode = theme;
  storeTheme(theme);
  nameToggles(doc, theme);
}

/** Moves to the next theme of the cycle Auto, Light, Dark. */
export function cycleTheme(doc: Document): void {
  applyTheme(doc, nextTheme(loadTheme()));
}

/** Names the toggles after the stored theme, and follows the system color scheme in Auto. */
export function initThemeToggle(doc: Document): void {
  nameToggles(doc, loadTheme());
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (loadTheme() === "auto") {
      applyTheme(doc, "auto");
    }
  });
}
