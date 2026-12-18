import { readFileSync } from "node:fs";
import { compile } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import { contentRemarkPlugins } from "../src/remark/chain";

const contentRoot = "/site/docs-content";
const pages = new Set(["fr/ci/index.mdx", "fr/ci/gitflow.mdx"]);

async function compilePage(source: string): Promise<string> {
  const file = await compile(
    { value: source, path: `${contentRoot}/fr/ci/index.mdx` },
    { remarkPlugins: contentRemarkPlugins(contentRoot, pages) },
  );
  return String(file);
}

describe("a page with a macro, through the real remark chain", () => {
  it("imports Macro and renders it with its id, with no import in the source", async () => {
    const code = await compilePage(
      'Avant, voir [le flow](gitflow.mdx).\n\n<Macro id="attention-secrets" />\n',
    );
    expect(code).toMatch(
      /import Macro from "\/.*\/src\/components\/Macro\.astro"/,
    );
    expect(code).toMatch(/_jsx\(Macro, \{\s*id: "attention-secrets"\s*\}\)/);
    expect(code).toContain('href: "/fr/ci/gitflow/"');
  });

  it("does not import Macro in a page that does not call it", async () => {
    const code = await compilePage("Du texte.\n");
    expect(code).not.toContain("Macro");
  });

  it("renders the attention-secrets macro as a caution callout", async () => {
    const macro = readFileSync(
      "docs-content/macros/attention-secrets.mdx",
      "utf8",
    );
    const code = await compilePage(macro);
    expect(code).toContain("callout callout--caution");
    expect(code).toContain('role: "note"');
    expect(code).toContain("Attention");
  });
});
