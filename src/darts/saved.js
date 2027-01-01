// The game under way, kept in this browser so that a reload of the dashboard does not lose it.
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
}
