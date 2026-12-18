/**
 * A table box that overflows gets the keyboard focus (so that it scrolls without a mouse), a role
 * and a name; one that fits stays out of the tab order. Checked on load and whenever a size changes.
 */
export function focusOverflowingTables(doc: Document, label: string): void {
  const update = (box: HTMLElement) => {
    if (box.scrollWidth > box.clientWidth) {
      box.setAttribute("tabindex", "0");
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", label);
    } else {
      box.removeAttribute("tabindex");
      box.removeAttribute("role");
      box.removeAttribute("aria-label");
    }
  };
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const box = target.closest<HTMLElement>(".table-scroll");
      if (box) {
        update(box);
      }
    }
  });
  for (const box of doc.querySelectorAll<HTMLElement>(".table-scroll")) {
    observer.observe(box);
    for (const table of box.querySelectorAll("table")) {
      observer.observe(table);
    }
  }
}
