import { RESOURCE_TYPES, RULE_ID_BASE } from "./constants.js";
import { domainPatternToUrlRegex, isAscii, isValidHeader, isValidRedirect } from "./rules.js";

// Convert the user-facing rule model into declarativeNetRequest rules.
// Each rule is returned individually so the caller can apply them one by one
// and skip invalid ones without aborting the whole batch.
export function buildDnrRules(rules) {
  const out = [];
  let id = RULE_ID_BASE;

  for (const r of rules.redirects || []) {
    if (!isValidRedirect(r)) continue;
    if (!isAscii(r.from)) {
      console.warn("[HeadRedMod] skip redirect, non-ASCII regexFilter:", r.from);
      continue;
    }
    out.push({
      id: id++, priority: 10,
      action: { type: "redirect", redirect: { regexSubstitution: r.to } },
      condition: { regexFilter: r.from, resourceTypes: RESOURCE_TYPES },
    });
  }

  for (const h of rules.headers || []) {
    if (!isValidHeader(h)) continue;
    const regex = domainPatternToUrlRegex(h.domain);
    if (!isAscii(regex)) {
      console.warn("[HeadRedMod] skip header, non-ASCII regexFilter:", h.domain);
      continue;
    }
    out.push({
      id: id++, priority: 20,
      action: {
        type: "modifyHeaders",
        requestHeaders: [{ header: h.name, operation: "set", value: h.value || "" }],
      },
      condition: { regexFilter: regex, resourceTypes: RESOURCE_TYPES },
    });
  }

  return out;
}
