import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { initialize, render } = vi.hoisted(() => ({
  initialize: vi.fn(),
  render: vi.fn((_id: string, source: string) =>
    source.includes("INVALID")
      ? Promise.reject(new Error("Parse error"))
      : Promise.resolve({ svg: `<svg>${source}</svg>` }),
  ),
}));
vi.mock("mermaid", () => ({ default: { initialize, render } }));

interface FakeDiagram {
  dataset: Record<string, string>;
  innerHTML: string;
  textContent: string;
  attributes: Map<string, string>;
  svgAttributes: Map<string, string>;
  message: { hidden: boolean };
  block: { dataset: { rendered?: string } };
}

function diagram(source: string): FakeDiagram {
  const message = { hidden: true };
  const block = { dataset: {} };
  return {
    dataset: { source: encodeURIComponent(source) },
    innerHTML: "",
    textContent: source,
    attributes: new Map(),
    svgAttributes: new Map(),
    message,
    block,
  };
}

function asNode(fake: FakeDiagram) {
  return {
    dataset: fake.dataset,
    get innerHTML() {
      return fake.innerHTML;
    },
    set innerHTML(value: string) {
      fake.innerHTML = value;
    },
    get textContent() {
      return fake.textContent;
    },
    set textContent(value: string) {
      fake.textContent = value;
      fake.innerHTML = "";
    },
    setAttribute: (name: string, value: string) => {
      fake.attributes.set(name, value);
    },
    removeAttribute: (name: string) => {
      fake.attributes.delete(name);
    },
    querySelector: (selector: string) =>
      selector === "svg" && fake.innerHTML.startsWith("<svg")
        ? {
            setAttribute: (name: string, value: string) => {
              fake.svgAttributes.set(name, value);
            },
          }
        : null,
    closest: () => ({
      dataset: fake.block.dataset,
      querySelector: () => fake.message,
    }),
  };
}

let observed: (() => void) | undefined;

function setUpPage(...fakes: FakeDiagram[]): void {
  observed = undefined;
  vi.stubGlobal("document", {
    documentElement: {},
    querySelectorAll: () => fakes.map(asNode),
    getElementById: () => null,
  });
  vi.stubGlobal("getComputedStyle", () => ({
    getPropertyValue: (name: string) => `value-of(${name})`,
  }));
  vi.stubGlobal(
    "MutationObserver",
    class {
      constructor(callback: () => void) {
        observed = callback;
      }
      observe(): void {
        // The test triggers the callback itself.
      }
    },
  );
}

async function load() {
  vi.resetModules();
  return import("../src/scripts/mermaid");
}

beforeEach(() => {
  render.mockClear();
  initialize.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("renderMermaid", () => {
  it("draws the valid diagram and keeps the source of the invalid one", async () => {
    const bad = diagram("flowchart LR\n  INVALID");
    const good = diagram("flowchart LR\n  A --> B");
    setUpPage(bad, good);
    const { renderMermaid } = await load();

    await expect(renderMermaid()).resolves.toBeUndefined();

    expect(good.innerHTML).toBe("<svg>flowchart LR\n  A --> B</svg>");
    expect(good.attributes.get("data-processed")).toBe("true");
    expect(good.svgAttributes.get("aria-hidden")).toBe("true");
    expect(good.message.hidden).toBe(true);
    expect(bad.textContent).toBe("flowchart LR\n  INVALID");
    expect(bad.attributes.get("data-processed")).toBeUndefined();
    expect(bad.message.hidden).toBe(false);
    expect(bad.block.dataset.rendered).toBe("true");
  });

  it("draws again after a failure, when the theme changes", async () => {
    const bad = diagram("INVALID");
    const good = diagram("flowchart LR\n  A --> B");
    setUpPage(bad, good);
    const { renderMermaid } = await load();
    await renderMermaid();
    good.innerHTML = "";

    observed?.();
    await vi.waitFor(() => {
      expect(good.innerHTML).toBe("<svg>flowchart LR\n  A --> B</svg>");
    });
    expect(initialize).toHaveBeenCalledTimes(2);
  });

  it("does not load Mermaid on a page without diagram", async () => {
    setUpPage();
    const { renderMermaid } = await load();
    await renderMermaid();
    expect(initialize).not.toHaveBeenCalled();
  });
});
