import {
  MESSAGE_TYPES, DEFAULT_RULES, STORAGE_KEY, RULE_ID_BASE, RULE_ID_SPACE,
} from "./constants.js";
import { loadRules } from "./storage.js";
import { buildDnrRules } from "./dnr.js";
import { refreshActiveTabIcons, setIconForTab, getStateForUrl } from "./icon.js";

// In-memory cache of the current rule set. Rebuilt on every applyRules call
// and on service worker startup so tab-icon evaluation always has data.
let currentRules = { ...DEFAULT_RULES };

/* ---------- DNR sync (safe, one rule at a time) ---------- */

async function syncDynamicRules(rules) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existing
    .map((r) => r.id)
    .filter((id) => id >= RULE_ID_BASE && id < RULE_ID_BASE + RULE_ID_SPACE);

  // Remove our previous rules once, then add each new rule independently so a
  // single invalid rule cannot abort the batch.
  let removed = false;
  for (const dnr of buildDnrRules(rules)) {
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: removed ? [] : removeIds,
        addRules: [dnr],
      });
      removed = true;
    } catch (e) {
      console.warn("[HeadRedMod] skipped rule", dnr.id, "-", e && e.message);
    }
  }

  // If there were no rules to add, still clear the old ones.
  if (!removed && removeIds.length) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds });
  }
}

/* ---------- core flow (serialized to avoid DNR ID races) ---------- */

let applyChain = Promise.resolve();

function applyRules(rules) {
  applyChain = applyChain.then(async () => {
    currentRules = { ...DEFAULT_RULES, ...rules };
    await refreshActiveTabIcons(currentRules); // icon works regardless of DNR
    await syncDynamicRules(currentRules);
  });
  return applyChain;
}

/* ---------- event wiring ---------- */

chrome.runtime.onInstalled.addListener(() => {
  loadRules().then(applyRules);
});

// Service workers are frequently terminated; rehydrate state on each startup.
loadRules().then(applyRules);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === MESSAGE_TYPES.APPLY_RULES) applyRules(msg.rules);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) {
    applyRules(changes[STORAGE_KEY].newValue || { ...DEFAULT_RULES });
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" || changeInfo.status === "loading" || changeInfo.url) {
    setIconForTab(tabId, tab.url, getStateForUrl(currentRules, tab.url));
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    setIconForTab(tabId, tab.url, getStateForUrl(currentRules, tab.url));
  } catch (e) {
    /* tab gone */
  }
});
