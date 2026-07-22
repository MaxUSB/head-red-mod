export function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Domain pattern with '*' wildcard -> anchored regex source for a hostname.
export function patternToRegExp(pattern) {
  return "^" + escapeRegExp(pattern).replace(/\\\*/g, ".*") + "$";
}

// DNR requires a regexFilter over the full URL; build one that matches the
// hostname (from the domain pattern) followed by any port and path.
export function domainPatternToUrlRegex(domain) {
  return "^https?://" + patternToRegExp(domain).slice(1, -1) + "(?::\\d+)?/";
}

export function isValidHeader(h) {
  return h.enabled !== false && !!h.domain && !!h.name;
}

export function isValidRedirect(r) {
  return r.enabled !== false && !!r.from && !!r.to;
}

// DNR rejects regexFilter containing non-ASCII characters.
export function isAscii(str) {
  return /^[\x00-\x7F]*$/.test(str);
}
