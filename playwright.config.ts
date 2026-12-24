import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:4321";

// The tests run on the built site (Pagefind exists only there): `pnpm build` comes first.
export default defineConfig({
  testDir: "test/e2e",
  reporter: "list",
  use: { baseURL: url },
  webServer: {
    // The server lives only as long as this run: --ignore-lock keeps it out of .astro/preview.json,
    // which a killed server leaves behind and which would block the next run.
    command:
      "pnpm exec astro preview --ignore-lock --host 127.0.0.1 --port 4321",
    url,
    reuseExistingServer: false,
  },
});
