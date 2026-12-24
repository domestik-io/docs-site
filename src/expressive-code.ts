import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readTokenColor } from "./token-color";

// Expressive Code accepts var(--token) in styleOverrides, but a theme needs real colors: it
// derives its UI colors from them. The two colors come from the tokens package, not from this
// file, and they are the same in light and dark (the blocks stay navy in both themes).
const tokensCss = readFileSync(
  fileURLToPath(import.meta.resolve("@domestik-io/tokens/theme.css")),
  "utf8",
);

// Monochrome code blocks, as in the Figma mockup: the theme has no syntax colors, so each
// token takes the block's text color.
const textToken = "sidebar-on-surface";
const navyToken = "brand-navy";
const text = `var(--color-${textToken})`;
const navy = `var(--color-${navyToken})`;

export const expressiveCode = {
  themes: [
    {
      name: "domestik-monochrome",
      type: "dark",
      colors: {
        "editor.foreground": readTokenColor(tokensCss, textToken),
        "editor.background": readTokenColor(tokensCss, navyToken),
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
    codeFontSize: "var(--text-mono-sm)",
    codeLineHeight: "var(--text-mono-sm--line-height)",
    codePaddingBlock: "var(--spacing-lg)",
    codePaddingInline: "var(--spacing-lg)",
    uiFontFamily: "var(--font-mono)",
    uiFontSize: "var(--text-mono-sm)",
    uiLineHeight: "var(--text-mono-sm--line-height)",
    uiPaddingBlock: "var(--spacing-sm)",
    uiPaddingInline: "var(--spacing-lg)",
    frames: {
      frameBoxShadowCssValue: "none",
      editorTabBarBackground: "var(--color-surface-container)",
      editorActiveTabBackground: "var(--color-surface-container)",
      editorActiveTabForeground: "var(--color-on-surface-variant)",
      editorActiveTabBorderColor: "var(--color-outline-variant)",
      editorActiveTabIndicatorTopColor: "var(--color-outline-variant)",
      editorActiveTabIndicatorBottomColor: "var(--color-outline-variant)",
      editorTabBarBorderBottomColor: "var(--color-outline-variant)",
      terminalTitlebarBackground: "var(--color-surface-container)",
      terminalTitlebarForeground: "var(--color-on-surface-variant)",
      terminalTitlebarBorderBottomColor: "var(--color-outline-variant)",
      terminalBackground: navy,
      inlineButtonForeground: text,
      inlineButtonBackground: text,
      inlineButtonBackgroundIdleOpacity: "0",
      inlineButtonBackgroundHoverOrFocusOpacity: "0.2",
      inlineButtonBackgroundActiveOpacity: "0.3",
      inlineButtonBorder: "var(--color-outline)",
      inlineButtonBorderOpacity: "1",
    },
  },
};
