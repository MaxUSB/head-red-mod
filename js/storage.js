import { STORAGE_KEY, DEFAULT_RULES } from "./constants.js";

export function loadRules() {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (data) => {
      resolve({ ...DEFAULT_RULES, ...(data[STORAGE_KEY] || {}) });
    });
  });
}

export function saveRules(rules) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: rules }, resolve);
  });
}
