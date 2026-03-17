/**
 * Purpose: Safe JSON read/write helpers for browser storage.
 * Used by: Chat, Training, Model, and DataList views.
 * Created for: Avoid duplicated try/catch JSON parsing logic in views.
 */
const readStorageJson = (storage, key, fallback = null) => {
  try {
    const raw = storage.getItem(String(key ?? ""));
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const writeStorageJson = (storage, key, value) => {
  try {
    storage.setItem(String(key ?? ""), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const readLocalStorageJson = (key, fallback = null) =>
  readStorageJson(localStorage, key, fallback);

export const writeLocalStorageJson = (key, value) =>
  writeStorageJson(localStorage, key, value);

export const readSessionStorageJson = (key, fallback = null) =>
  readStorageJson(sessionStorage, key, fallback);

export const writeSessionStorageJson = (key, value) =>
  writeStorageJson(sessionStorage, key, value);
