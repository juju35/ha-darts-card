// The game under way, kept in this browser so that a reload of the dashboard does not lose it. The cards of a page, and
// the tabs, that play the same game follow one another.
const PLAYED = "darts-card-played";

export function loadSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (_err) {
    return null;
  }
}

export function keepSaved(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // No storage: the game lives as long as the page.
  }
  window.dispatchEvent(new CustomEvent(PLAYED, { detail: { key, value } }));
}

// `changed` gets the game as another card, or another tab, has left it. Returns what stops it.
export function followSaved(key, changed) {
  const inPage = (ev) => ev.detail.key === key && changed(ev.detail.value);
  const inTab = (ev) => ev.key === key && changed(loadSaved(key));
  window.addEventListener(PLAYED, inPage);
  window.addEventListener("storage", inTab);
  return () => {
    window.removeEventListener(PLAYED, inPage);
    window.removeEventListener("storage", inTab);
  };
}
