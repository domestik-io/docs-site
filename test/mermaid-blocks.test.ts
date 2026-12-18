import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { remarkMermaidBlocks } from "../src/remark/mermaid-blocks";

async function render(markdown: string): Promise<string> {
  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    // The deprecated option is the only one createMarkdownProcessor types; the site config uses unified().
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    remarkPlugins: [remarkMermaidBlocks],
  });
  return (await processor.render(markdown)).code;
}

describe("remarkMermaidBlocks", () => {
  it("turns mermaid fences into pre.mermaid", async () => {
    const html = await render("```mermaid\nflowchart LR\n  A --> B\n```\n");
    expect(html).toContain('<pre class="mermaid"');
    expect(html).toContain(
      `data-source="${encodeURIComponent("flowchart LR\n  A --> B")}"`,
    );
    expect(html).toContain(">flowchart LR\n  A --> B</pre>");
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('role="figure"');
    expect(html).toContain('aria-label="Diagramme Mermaid (flowchart)"');
    expect(html).toContain("<summary>Source du diagramme</summary>");
  });

  it("keeps other code fences for Expressive Code", async () => {
    const html = await render("```sh\necho hi\n```\n");
    expect(html).toContain("<code");
    expect(html).toContain('class="language-sh"');
    expect(html).not.toContain("mermaid");
  });

  it("escapes the source", async () => {
    const html = await render(
      '```mermaid\nA["<script>alert(1)</script>"] --> B\n```\n',
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&#x3C;script>alert(1)&#x3C;/script>");
    expect(html).toContain(
      `data-source="${encodeURIComponent('A["<script>alert(1)</script>"] --> B')}"`,
    );
  });
});
