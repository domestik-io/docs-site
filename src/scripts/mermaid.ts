import { mermaidThemeVariables } from "./mermaid-theme";

const diagramSelector = "pre.mermaid";
// Mermaid replaces the content of the element and marks it: both are undone before a new render.
const processedAttribute = "data-processed";

function diagrams(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(diagramSelector)];
}

function themeVariables() {
  const style = getComputedStyle(document.documentElement);
  return mermaidThemeVariables((variable) => style.getPropertyValue(variable));
}

async function draw(nodes: HTMLElement[]): Promise<void> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: themeVariables(),
    securityLevel: "strict",
    // Natural size: a wide diagram scrolls inside its block instead of shrinking to an unreadable text.
    flowchart: { useMaxWidth: false },
  });
  for (const node of nodes) {
    node.textContent = decodeURIComponent(node.dataset.source ?? "");
    node.removeAttribute(processedAttribute);
  }
  await mermaid.run({ nodes });
}

/**
 * Draws every `pre.mermaid` of the page with the colors of the tokens, and draws them again
 * when `data-theme` changes on `<html>`. Mermaid is loaded only if the page holds a diagram.
 */
export async function renderMermaid(): Promise<void> {
  if (diagrams().length === 0) {
    return;
  }
  // One drawing at a time: a quick double toggle must not interleave two renders.
  let queue = draw(diagrams());
  new MutationObserver(() => {
    queue = queue.then(() => draw(diagrams()));
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  await queue;
}
