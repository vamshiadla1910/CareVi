/**
 * DEMO ONLY (no backend): keeps form submissions in this browser's localStorage,
 * so a request sent from the public website shows up in the admin dashboard —
 * after a refresh, after signing in as admin, and in other open tabs.
 * A real backend must store these server-side instead.
 */

/** Saved list for `key`, or a copy of `fallback` the first time. */
export function loadList(key, fallback = []) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(saved)) return saved;
  } catch {
    // storage blocked or corrupted — start from the demo data
  }
  return fallback.map((item) => ({ ...item }));
}

export function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // storage full or blocked — the data still works until the page reloads
  }
}

/** Run `callback` when another tab changes `key`. */
export function onOtherTabChange(key, callback) {
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (e) => {
    if (e.key === key) callback();
  });
}

/** Next free number for ids like "APP-504": never reuses an existing one. */
export function nextIdNumber(list, min) {
  const nums = list.map((item) => parseInt(String(item.id || '').replace(/\D/g, ''), 10)).filter(Number.isFinite);
  return Math.max(min, ...nums.map((n) => n + 1));
}
