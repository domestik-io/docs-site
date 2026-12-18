const tailwindAtRules = [
  "theme",
  "custom-variant",
  "variant",
  "utility",
  "source",
  "plugin",
  "reference",
  "import",
  "tailwind",
];

export default {
  extends: ["stylelint-config-standard"],
  rules: {
    "declaration-no-important": true,
    "at-rule-disallowed-list": ["apply", "config"],
    "color-no-hex": true,
    // Kebab-case, plus the `--<name>--<property>` form of the tokens' text styles (`--text-title-md--font-weight`).
    "custom-property-pattern": [
      "^[a-z][a-z0-9]*(-[a-z0-9]+)*(--[a-z0-9]+(-[a-z0-9]+)*)?$",
      { message: "Expected a kebab-case custom property name" },
    ],
    "color-named": "never",
    "function-disallowed-list": [
      "rgb",
      "rgba",
      "hsl",
      "hsla",
      "hwb",
      "lab",
      "lch",
      "oklab",
      "oklch",
      "color",
    ],
    "at-rule-no-unknown": [true, { ignoreAtRules: tailwindAtRules }],
    "at-rule-no-deprecated": [true, { ignoreAtRules: tailwindAtRules }],
  },
  overrides: [
    {
      // Tailwind's documented entry syntax is `@import "tailwindcss"`: url() would not resolve packages.
      files: ["src/styles/theme.css"],
      rules: { "import-notation": "string" },
    },
  ],
  ignoreFiles: [
    "**/node_modules/**",
    "**/dist/**",
    "docs-content/**",
    ".astro/**",
  ],
};
