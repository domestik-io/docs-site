import { describe, expect, it } from "vitest";
import { readTokenColor } from "../src/token-color";

const css = `--color-surface: #f8f9fb;
  --color-brand-navy:   #0b1020 ;
  --color-broken: var(--other);
[data-theme="dark"] { --color-surface: #0f1424; }`;

describe("readTokenColor", () => {
  it("returns the first, light value, trimmed", () => {
    expect(readTokenColor(css, "surface")).toBe("#f8f9fb");
    expect(readTokenColor(css, "brand-navy")).toBe("#0b1020");
  });

  it("throws when the token is missing", () => {
    expect(() => readTokenColor(css, "nope")).toThrow(
      "--color-nope is missing",
    );
  });

  it("throws when the value is not a hex color", () => {
    expect(() => readTokenColor(css, "broken")).toThrow("expected a hex color");
  });
});
