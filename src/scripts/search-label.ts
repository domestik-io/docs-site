const buttonSelector = "button[data-open-modal]";
// Starlight shows the word "Rechercher" and the shortcut from this width.
const wideScreen = "(min-width: 50rem)";

/**
 * Starlight names the search button with an `aria-label` while the button also shows the word
 * and the shortcut keys: WCAG 2.5.3 wants the name to contain the visible text. Where the text
 * shows, the name comes from it ("Rechercher Ctrl K"); where only the icon shows, the label stays.
 */
export function syncSearchLabel(): void {
  const button = document.querySelector<HTMLElement>(buttonSelector);
  const word = button?.querySelector<HTMLElement>("span");
  const label = button?.getAttribute("aria-label");
  if (!button || !word || !label) {
    return;
  }
  const sync = () => {
    if (word.checkVisibility()) {
      word.removeAttribute("aria-hidden");
      button.removeAttribute("aria-label");
    } else {
      word.setAttribute("aria-hidden", "true");
      button.setAttribute("aria-label", label);
    }
  };
  matchMedia(wideScreen).addEventListener("change", sync);
  sync();
}
