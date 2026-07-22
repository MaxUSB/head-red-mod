import { MESSAGE_TYPES } from "./constants.js";
import { loadRules, saveRules } from "./storage.js";

const SAVE_DEBOUNCE_MS = 250;

let saveTimer = null;

function flashStatus(which) {
  const el = document.querySelector(`.status[data-status="${which}"]`);
  if (!el) return;
  el.style.opacity = "1";
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.style.opacity = "0"), 1000);
}

function scheduleSave(which) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const rules = readAll();
    await saveRules(rules);
    chrome.runtime.sendMessage({ type: MESSAGE_TYPES.APPLY_RULES, rules });
    flashStatus(which);
  }, SAVE_DEBOUNCE_MS);
}

function textInput(value, placeholder, which) {
  const inp = document.createElement("input");
  inp.type = "text";
  inp.value = value || "";
  inp.placeholder = placeholder || "";
  inp.oninput = () => scheduleSave(which);
  return inp;
}

function checkbox(checked, which) {
  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.checked = checked !== false;
  cb.onchange = () => scheduleSave(which);
  return cb;
}

function deleteBtn(which) {
  const btn = document.createElement("button");
  btn.className = "del";
  btn.textContent = "✕";
  btn.title = "Remove";
  btn.onclick = () => {
    btn.closest(".row.item").remove();
    toggleEmpty();
    scheduleSave(which);
  };
  return btn;
}

function makeHeaderRow(h) {
  const row = document.createElement("div");
  row.className = "row item";
  row.append(
    checkbox(h.enabled, "headers"),
    textInput(h.domain, "*.api.com", "headers"),
    textInput(h.name, "X-Api-Key", "headers"),
    textInput(h.value, "123", "headers"),
    deleteBtn("headers")
  );
  return row;
}

function makeRedirectRow(r) {
  const row = document.createElement("div");
  row.className = "row item redirect";
  row.append(
    checkbox(r.enabled, "redirects"),
    textInput(r.from, "^https://old\\.com/.*", "redirects"),
    textInput(r.to, "https://new.com/\\1", "redirects"),
    deleteBtn("redirects")
  );
  return row;
}

function emptyRow(container) {
  const el = document.createElement("div");
  el.className = "row empty";
  el.textContent = "No rules yet";
  container.appendChild(el);
}

function toggleEmpty() {
  ["headers", "redirects"].forEach((id) => {
    const container = document.getElementById(id);
    const items = container.querySelectorAll(".row.item");
    const existing = container.querySelector(".row.empty");
    if (items.length === 0 && !existing) emptyRow(container);
    if (items.length > 0 && existing) existing.remove();
  });
}

function readRows(selector, fields) {
  return Array.from(document.querySelectorAll(`${selector} .row.item`))
    .map((row) => {
      const inputs = row.querySelectorAll("input");
      const obj = { enabled: inputs[0].checked };
      fields.forEach((f, i) => (obj[f] = inputs[i + 1].value.trim()));
      return obj;
    })
    .filter((o) => fields.some((f) => o[f].length));
}

function readAll() {
  return {
    headers: readRows("#headers", ["domain", "name", "value"]),
    redirects: readRows("#redirects", ["from", "to"]),
  };
}

async function init() {
  const hContainer = document.getElementById("headers");
  const rContainer = document.getElementById("redirects");

  const rules = await loadRules();
  rules.headers.forEach((h) => hContainer.appendChild(makeHeaderRow(h)));
  rules.redirects.forEach((r) => rContainer.appendChild(makeRedirectRow(r)));
  toggleEmpty();

  document.querySelector('[data-add="headers"]').onclick = () => {
    hContainer.appendChild(makeHeaderRow({ enabled: true }));
    toggleEmpty();
    scheduleSave("headers");
  };
  document.querySelector('[data-add="redirects"]').onclick = () => {
    rContainer.appendChild(makeRedirectRow({ enabled: true }));
    toggleEmpty();
    scheduleSave("redirects");
  };
}

init();
