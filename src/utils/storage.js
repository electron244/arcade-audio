// localStorage that never throws (private mode, blocked storage, corrupted JSON).
const PREFIX = "arcade-audio:";

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked; the app still works, it just won't remember this.
  }
}
