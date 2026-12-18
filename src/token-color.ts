const hexColor = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Reads the value of `--color-<name>` from the tokens stylesheet: the first declaration is the light one. */
export function readTokenColor(css: string, name: string): string {
  const declaration = new RegExp(`--color-${name}:\\s*([^;]+);`);
  const value = declaration.exec(css)?.[1]?.trim();
  if (value === undefined) {
    throw new Error(
      `The token --color-${name} is missing from @domestik-io/tokens.`,
    );
  }
  if (!hexColor.test(value)) {
    throw new Error(
      `The token --color-${name} is "${value}", expected a hex color.`,
    );
  }
  return value;
}
