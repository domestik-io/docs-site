import { describe, expect, it } from "vitest";
import { mermaidThemeVariables } from "../src/scripts/mermaid-theme";

describe("mermaidThemeVariables", () => {
  it("maps the token variables to the Mermaid theme variables", () => {
    const read = (name: string) => `value-of(${name})`;
    expect(mermaidThemeVariables(read)).toEqual({
      primaryColor: "value-of(--color-surface-container)",
      primaryTextColor: "value-of(--color-on-surface)",
      primaryBorderColor: "value-of(--color-outline)",
      lineColor: "value-of(--color-outline)",
      secondaryColor: "value-of(--color-surface-container-high)",
      tertiaryColor: "value-of(--color-surface-container-low)",
      background: "value-of(--color-surface)",
      fontFamily: "value-of(--font-sans)",
    });
  });

  it("reads each variable again on every call", () => {
    let theme = "light";
    const read = (name: string) => `${theme}:${name}`;
    const light = mermaidThemeVariables(read);
    theme = "dark";
    const dark = mermaidThemeVariables(read);
    expect(light.background).toBe("light:--color-surface");
    expect(dark.background).toBe("dark:--color-surface");
  });

  it("fails when a variable is missing", () => {
    expect(() => mermaidThemeVariables(() => "")).toThrow(
      "--color-surface-container",
    );
  });
});
