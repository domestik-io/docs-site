type Theme = "auto" | "light" | "dark";

/** The same key Starlight's own theme selector writes. */
const storageKey = "starlight-theme";
const order: readonly Theme[] = ["auto", "light", "dark"];

function parseTheme(value: unknown): Theme {
  return value === "light" || value === "dark" ? value : "auto";
}

function nextTheme(theme: Theme): Theme {
  return order[(order.indexOf(theme) + 1) % order.length] ?? "auto";
}

/** Starlight stores nothing for Auto, and the theme name for Light and Dark. */
function loadTheme(): Theme {
  return parseTheme(
    typeof localStorage === "undefined"
      ? null
      : localStorage.getItem(storageKey),
  );
}

function resolvedTheme(theme: Theme): "light" | "dark" {
  if (theme !== "auto") {
    return theme;
  }
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/** Applies a theme: `data-theme` on <html>, the stored choice, and every toggle of the page. */
function applyTheme(doc: Document, theme: Theme): void {
  doc.documentElement.dataset.theme = resolvedTheme(theme);
  localStorage.setItem(storageKey, theme === "auto" ? "" : theme);
  for (const toggle of doc.querySelectorAll<HTMLElement>("theme-toggle")) {
    const names = JSON.parse(
      toggle.getAttribute("data-names") ?? "{}",
    ) as Record<Theme, string>;
    toggle.setAttribute("data-mode", theme);
    toggle.querySelector("button")?.setAttribute("aria-label", names[theme]);
    const status = toggle.querySelector("[role=status]");
    if (status) {
      status.textContent = names[theme];
    }
  }
}

/** Moves to the next theme of the cycle Auto, Light, Dark. */
export function cycleTheme(doc: Document): void {
  applyTheme(doc, nextTheme(loadTheme()));
}

/** In Auto, follows the system color scheme. */
export function followSystemTheme(doc: Document): void {
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (loadTheme() === "auto") {
      applyTheme(doc, "auto");
    }
  });
}
