import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Expressive Code accepts var(--token) in styleOverrides, but a theme needs real colors: it
// derives its UI colors from them. The two colors come from the tokens package, not from this
// file, and they are the same in light and dark (the blocks stay navy in both themes).
const tokensCss = readFileSync(
  fileURLToPath(import.meta.resolve("@domestik-io/tokens/theme.css")),
  "utf8",
);

function tokenColor(name: string): string {
  const declaration = new RegExp(`--color-${name}:\\s*([^;]+);`);
  const value = declaration.exec(tokensCss)?.[1];
  if (value === undefined) {
    throw new Error(
      `The token --color-${name} is missing from @domestik-io/tokens.`,
    );
  }
  return value;
}

// Monochrome code blocks, as in the Figma mockup: the theme has no syntax colors, so each
// token takes the block's text color.
const text = "var(--color-sidebar-on-surface)";
const navy = "var(--color-brand-navy)";

export const expressiveCode = {
  themes: [
    {
      name: "domestik-monochrome",
      type: "dark",
      colors: {
        "editor.foreground": tokenColor("sidebar-on-surface"),
        "editor.background": tokenColor("brand-navy"),
      },
      tokenColors: [],
    },
  ],
  useStarlightDarkModeSwitch: false,
  useStarlightUiThemeColors: false,
  styleOverrides: {
    borderColor: "var(--color-outline-variant)",
    borderRadius: "var(--radius-md)",
    codeBackground: navy,
    codeForeground: text,
    codeFontFamily: "var(--font-mono)",
    codeFontSize: "var(--text-mono-md)",
    codeLineHeight: "var(--text-mono-md--line-height)",
    uiFontFamily: "var(--font-mono)",
    uiFontSize: "var(--text-mono-sm)",
    frames: {
      frameBoxShadowCssValue: "none",
      editorTabBarBackground: "var(--color-surface-container)",
      editorActiveTabBackground: "var(--color-surface-container)",
      editorActiveTabForeground: "var(--color-on-surface)",
      editorActiveTabBorderColor: "var(--color-outline-variant)",
      editorActiveTabIndicatorTopColor: "var(--color-outline-variant)",
      editorActiveTabIndicatorBottomColor: "var(--color-outline-variant)",
      editorTabBarBorderBottomColor: "var(--color-outline-variant)",
      terminalTitlebarBackground: "var(--color-surface-container)",
      terminalTitlebarForeground: "var(--color-on-surface)",
      terminalTitlebarBorderBottomColor: "var(--color-outline-variant)",
      terminalBackground: navy,
      inlineButtonForeground: text,
      inlineButtonBackground: text,
      inlineButtonBackgroundIdleOpacity: "0",
      inlineButtonBackgroundHoverOrFocusOpacity: "0.2",
      inlineButtonBackgroundActiveOpacity: "0.3",
      inlineButtonBorder: "var(--color-sidebar-border)",
    },
  },
};
