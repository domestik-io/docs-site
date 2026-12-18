import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { remarkCallouts } from "../src/remark/callouts";

async function render(markdown: string): Promise<string> {
  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    // The deprecated option is the only one createMarkdownProcessor types; the site config uses unified().
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    remarkPlugins: [remarkCallouts],
  });
  return (await processor.render(markdown)).code;
}

describe("remarkCallouts", () => {
  it("turns a Note blockquote into a note callout with its icon", async () => {
    const html = await render("> **Note** Le choix est automatique.\n");
    expect(html).toContain(
      '<blockquote class="callout callout--note" role="note">',
    );
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('class="callout__icon"');
    expect(html).toContain('fill="currentColor"');
    expect(html).toContain("<strong>Note</strong> Le choix est automatique.");
  });

  it("turns an Attention blockquote into a caution callout", async () => {
    const html = await render("> **Attention** Ne le faites pas.\n");
    expect(html).toContain(
      '<blockquote class="callout callout--caution" role="note">',
    );
    expect(html).toContain("<strong>Attention</strong> Ne le faites pas.");
  });

  it("keeps an ordinary blockquote as a quote", async () => {
    const html = await render("> Une citation.\n");
    expect(html).toContain("<blockquote>");
    expect(html).not.toContain("callout");
  });

  it("ignores the keyword when it is not at the start", async () => {
    const html = await render("> Voir la **Note** suivante.\n");
    expect(html).not.toContain("callout");
    const other = await render("> **Notes** diverses.\n");
    expect(other).not.toContain("callout");
  });

  it("does not match a keyword that is an inherited object key", async () => {
    for (const word of ["constructor", "toString", "__proto__"]) {
      const html = await render(`> **${word}** Du texte.\n`);
      expect(html).not.toContain("callout");
    }
  });

  it("keeps every paragraph of a multi-paragraph callout, icon first", async () => {
    const html = await render(
      "> **Attention** Premier.\n>\n> Deuxième.\n>\n> Troisième.\n",
    );
    expect(html.match(/callout--caution/g)).toHaveLength(1);
    expect(html.match(/<svg/g)).toHaveLength(1);
    expect(html.indexOf("<svg")).toBeLessThan(html.indexOf("Premier"));
    expect(html.match(/<p>/g)).toHaveLength(3);
  });

  it("does not turn a quote inside a callout into another callout", async () => {
    const html = await render(
      "> **Note** Dehors.\n>\n> > **Attention** Dedans.\n",
    );
    expect(html.match(/<blockquote/g)).toHaveLength(2);
    expect(html.match(/callout--/g)).toHaveLength(1);
    expect(html).toContain("callout--note");
  });
});
