const colorVariables = {
  primaryColor: "--color-surface-container",
  primaryTextColor: "--color-on-surface",
  primaryBorderColor: "--color-outline",
  lineColor: "--color-outline",
  secondaryColor: "--color-surface-container-high",
  tertiaryColor: "--color-surface-container-low",
  background: "--color-surface",
  fontFamily: "--font-sans",
} as const;

export type MermaidThemeVariables = Record<keyof typeof colorVariables, string>;

/** Maps the token variables to Mermaid's `themeVariables`; `read` returns the value of a CSS variable. */
export function mermaidThemeVariables(
  read: (variable: string) => string,
): MermaidThemeVariables {
  const entries = Object.entries(colorVariables).map(([key, variable]) => {
    const value = read(variable).trim();
    if (value === "") {
      throw new Error(`The CSS variable ${variable} is empty or missing.`);
    }
    return [key, value];
  });
  return Object.fromEntries(entries) as MermaidThemeVariables;
}
