import { expect, test } from "@playwright/test";

const guide = "/fr/ci/";

test("every internal link and anchor of the CI guide resolves", async ({
  page,
  request,
}) => {
  // Pages of the guide: the crawl follows internal links under /fr/ci/.
  const pages = new Set<string>([guide]);
  const queue = [guide];
  const links: { from: string; href: string }[] = [];
  while (queue.length > 0) {
    const path = queue.shift() ?? "";
    await page.goto(path);
    const hrefs = await page
      // The sidebar and the header too: a broken sidebar URL fails here, not only in a manual look.
      .locator("main a[href], .sidebar-content a[href], header a[href]")
      .evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href") ?? ""),
      );
    for (const href of hrefs) {
      const url = new URL(href, page.url());
      if (url.origin !== new URL(page.url()).origin) continue;
      links.push({ from: path, href: url.pathname + url.hash });
      if (url.pathname.startsWith(guide) && !pages.has(url.pathname)) {
        pages.add(url.pathname);
        queue.push(url.pathname);
      }
    }
  }
  expect(pages.size).toBeGreaterThan(10);

  const problems: string[] = [];
  const bodies = new Map<string, string>();
  for (const { from, href } of links) {
    const [path = "", fragment = ""] = href.split("#");
    let body = bodies.get(path);
    if (body === undefined) {
      const response = await request.get(path);
      if (response.status() !== 200) {
        problems.push(
          `${from} -> ${href}: status ${String(response.status())}`,
        );
        continue;
      }
      body = await response.text();
      bodies.set(path, body);
    }
    if (fragment === "") continue;
    const id = decodeURIComponent(fragment);
    const hasId = [...body.matchAll(/\sid="([^"]*)"/g)].some(
      (match) => match[1] === id,
    );
    if (!hasId) problems.push(`${from} -> ${href}: no id "${id}"`);
  }
  expect(problems).toEqual([]);
  console.log(
    `${String(pages.size)} pages, ${String(links.length)} links checked`,
  );
});
