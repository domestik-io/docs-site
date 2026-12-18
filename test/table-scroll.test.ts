import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { remarkTableScroll } from "../src/remark/table-scroll";

async function render(markdown: string): Promise<string> {
  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    // The deprecated option is the only one createMarkdownProcessor types; the site config uses unified().
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    remarkPlugins: [remarkTableScroll],
  });
  return (await processor.render(markdown)).code;
}

describe("remarkTableScroll", () => {
  it("wraps a table in a scroll box", async () => {
    const html = await render("| A | B |\n|---|---|\n| 1 | 2 |\n");
    expect(html).toMatch(
      /<div class="table-scroll">\s*<table>[\s\S]*<\/table>\s*<\/div>/,
    );
  });

  it("leaves the focus to the page script: no tabindex in the markup", async () => {
    const html = await render("| A |\n|---|\n| 1 |\n");
    expect(html).not.toContain("tabindex");
  });

  it("wraps each table once and leaves the other content alone", async () => {
    const html = await render(
      "Avant.\n\n| A |\n|---|\n| 1 |\n\nMilieu.\n\n| B |\n|---|\n| 2 |\n",
    );
    expect(html.match(/class="table-scroll"/g)).toHaveLength(2);
    expect(html.match(/<table>/g)).toHaveLength(2);
    expect(html).toContain("<p>Avant.</p>");
    expect(html).toContain("<p>Milieu.</p>");
  });
});
