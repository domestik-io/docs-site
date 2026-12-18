import { expect, test } from "@playwright/test";

test('finds the build reference for "kaniko"', async ({ page }) => {
  await page.goto("/fr/");
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("searchbox")
    .or(dialog.locator("input"))
    .first()
    .fill("kaniko");
  await expect(
    dialog.locator('a[href="/fr/ci/reference/build/"]').first(),
  ).toBeVisible();
});

test("pagefind index exists", async ({ request }) => {
  const response = await request.get("/pagefind/pagefind.js");
  expect(response.status()).toBe(200);
});
