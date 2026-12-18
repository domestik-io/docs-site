import { mermaidThemeVariables } from "./mermaid-theme";

const diagramSelector = "pre.mermaid";
const blockSelector = ".mermaid-block";
const errorSelector = ".mermaid-error";
// Set on a drawn diagram: the styles tell a drawing from a source left as text.
const drawnAttribute = "data-processed";

function diagrams(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(diagramSelector)];
}

function themeVariables() {
  const style = getComputedStyle(document.documentElement);
  return mermaidThemeVariables((variable) => style.getPropertyValue(variable));
}

type Mermaid = (typeof import("mermaid"))["default"];

/** Draws one diagram; if it is invalid, the source stays visible with a message and the others go on. */
async function drawOne(
  mermaid: Mermaid,
  node: HTMLElement,
  id: string,
): Promise<void> {
  const source = decodeURIComponent(node.dataset.source ?? "");
  const block = node.closest<HTMLElement>(blockSelector);
  const message = block?.querySelector<HTMLElement>(errorSelector);
  try {
    const { svg } = await mermaid.render(id, source);
    node.innerHTML = svg;
    // The figure (`pre`) carries the name and the source is in the `details`: the drawing adds nothing.
    node.querySelector("svg")?.setAttribute("aria-hidden", "true");
    node.setAttribute(drawnAttribute, "true");
    if (message) {
      message.hidden = true;
    }
  } catch (error) {
    console.error(`Mermaid diagram ${id} is invalid.`, error);
    node.textContent = source;
    node.removeAttribute(drawnAttribute);
    if (message) {
      message.hidden = false;
    }
    // Mermaid can leave its scratch element in the page when it fails.
    document.getElementById(`d${id}`)?.remove();
  }
  if (block) {
    block.dataset.rendered = "true";
  }
}

let generation = 0;

async function draw(nodes: HTMLElement[]): Promise<void> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: themeVariables(),
    securityLevel: "strict",
    suppressErrorRendering: true,
    // Natural size: a wide diagram scrolls inside its block instead of shrinking to an unreadable text.
    flowchart: { useMaxWidth: false },
  });
  generation += 1;
  for (const [index, node] of nodes.entries()) {
    await drawOne(
      mermaid,
      node,
      `mermaid-${String(generation)}-${String(index)}`,
    );
  }
}

/**
 * Draws every `pre.mermaid` of the page with the colors of the tokens, and draws them again
 * when `data-theme` changes on `<html>`. Mermaid is loaded only if the page holds a diagram.
 * It never rejects: a failure is logged and the next theme change draws again.
 */
export async function renderMermaid(): Promise<void> {
  if (diagrams().length === 0) {
    return;
  }
  let queue: Promise<void> = Promise.resolve();
  let scheduled = false;
  // One drawing at a time, and quick toggles share the drawing that has not started yet.
  const schedule = (): void => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    queue = queue
      .catch(() => undefined)
      .then(() => {
        scheduled = false;
        return draw(diagrams());
      })
      .catch((error: unknown) => {
        console.error("Mermaid could not draw the diagrams.", error);
      });
  };
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  schedule();
  await queue;
}
