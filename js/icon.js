import { ICON_SET, STATE_LABEL } from "./constants.js";
import { patternToRegExp } from "./rules.js";

// Whether any enabled header rule matches the given URL's hostname.
export function getStateForUrl(rules, url) {
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch (e) {
    return "none";
  }
  const active = (rules.headers || []).some(
    (h) =>
      h.enabled !== false &&
      h.domain &&
      new RegExp(patternToRegExp(h.domain)).test(hostname)
  );
  return active ? "headers" : "none";
}

export async function setIconForTab(tabId, url, state) {
  try {
    if (tabId != null) {
      await chrome.action.setIcon({ tabId, path: ICON_SET[state] });
      await chrome.action.setTitle({ tabId, title: STATE_LABEL[state] });
    } else {
      await chrome.action.setIcon({ path: ICON_SET[state] });
    }
  } catch (e) {
    console.error("[HeadRedMod] setIcon failed", e);
  }
}

export async function refreshActiveTabIcons(rules) {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    for (const t of tabs) {
      await setIconForTab(t.id, t.url, getStateForUrl(rules, t.url));
    }
  } catch (e) {
    /* no active tab */
  }
}
