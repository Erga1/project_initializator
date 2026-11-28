export function readJson(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode or exceeded quota); ignore it.
    return;
  }
}

export function remove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    return;
  }
}
