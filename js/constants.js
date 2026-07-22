export const STORAGE_KEY = "hr_rules";
export const MESSAGE_TYPES = { APPLY_RULES: "applyRules" };
export const RULE_ID_BASE = 100000;
export const RULE_ID_SPACE = 100000; // reserved dynamic-rule ID space

export const RESOURCE_TYPES = [
  "main_frame", "sub_frame", "xmlhttprequest", "script", "stylesheet",
  "image", "font", "object", "other",
];

export const ICON_SET = {
  none: {
    16: chrome.runtime.getURL("/icons/icon_none_16.png"),
    32: chrome.runtime.getURL("/icons/icon_none_32.png"),
    48: chrome.runtime.getURL("/icons/icon_none_48.png"),
    128: chrome.runtime.getURL("/icons/icon_none_128.png"),
  },
  headers: {
    16: chrome.runtime.getURL("/icons/icon_headers_16.png"),
    32: chrome.runtime.getURL("/icons/icon_headers_32.png"),
    48: chrome.runtime.getURL("/icons/icon_headers_48.png"),
    128: chrome.runtime.getURL("/icons/icon_headers_128.png"),
  },
};

export const STATE_LABEL = {
  none: "HeadRedMod — нет заголовков для этого сайта",
  headers: "HeadRedMod — заголовки активны для этого сайта",
};

export const DEFAULT_RULES = { headers: [], redirects: [] };
