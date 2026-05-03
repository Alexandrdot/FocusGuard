import { getAll, setAll, resetAll, normalizeHost } from "../src/storage.js";
import { validateLicenseKeyOffline } from "../src/licensing.js";

const el = (id) => document.getElementById(id);

const focusMinutes = el("focusMinutes");
const saveTimer = el("saveTimer");

const newHost = el("newHost");
const addHost = el("addHost");
const hostsList = el("hostsList");
const resetDefaults = el("resetDefaults");

const licenseKey = el("licenseKey");
const activate = el("activate");
const deactivate = el("deactivate");
const openUpgrade = el("openUpgrade");
const premiumStatus = el("premiumStatus");

const wipeAll = el("wipeAll");

saveTimer.addEventListener("click", async () => {
  const m = clampInt(focusMinutes.value, 1, 240);
  await setAll({ focusMinutes: m });
  await flash(premiumStatus, "Сохранено.");
});

addHost.addEventListener("click", async () => {
  const host = normalizeHost(newHost.value);
  if (!host) return;
  const data = await getAll();
  const set = new Set((data.blockedHosts || []).map(normalizeHost).filter(Boolean));
  set.add(host);
  await setAll({ blockedHosts: Array.from(set).sort() });
  newHost.value = "";
  await render();
});

resetDefaults.addEventListener("click", async () => {
  await resetAll();
  await render();
});

activate.addEventListener("click", async () => {
  const r = validateLicenseKeyOffline(licenseKey.value);
  if (!r.ok) {
    await flash(premiumStatus, "Неверный формат ключа. Пример: FG-AB12-CD34-EF56");
    return;
  }
  await setAll({
    premium: {
      isPremium: true,
      licenseKey: r.normalized
    }
  });
  await render();
});

deactivate.addEventListener("click", async () => {
  await setAll({
    premium: {
      isPremium: false,
      licenseKey: ""
    }
  });
  await render();
});

openUpgrade.addEventListener("click", async () => {
  await chrome.tabs.create({ url: "https://example.com/upgrade" });
});

wipeAll.addEventListener("click", async () => {
  await chrome.storage.sync.clear();
  await chrome.storage.local.clear();
  await render();
});

async function render() {
  const data = await getAll();
  focusMinutes.value = String(data.focusMinutes || 25);

  // Block list
  hostsList.innerHTML = "";
  const hosts = (data.blockedHosts || []).map(normalizeHost).filter(Boolean);
  for (const host of hosts) {
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML = `<div class="host">${escapeHtml(host)}</div>`;
    const btn = document.createElement("button");
    btn.className = "btn danger";
    btn.textContent = "Удалить";
    btn.addEventListener("click", async () => {
      const next = hosts.filter((h) => h !== host);
      await setAll({ blockedHosts: next });
      await render();
    });
    row.appendChild(btn);
    hostsList.appendChild(row);
  }

  // Premium
  const isPremium = Boolean(data?.premium?.isPremium);
  const key = String(data?.premium?.licenseKey || "");
  licenseKey.value = key;
  premiumStatus.textContent = isPremium
    ? `Премиум активен. Ключ: ${key || "—"}`
    : "Премиум не активирован.";
}

function clampInt(v, min, max) {
  const n = Number.parseInt(String(v ?? ""), 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

async function flash(node, text) {
  const prev = node.textContent;
  node.textContent = text;
  setTimeout(() => {
    node.textContent = prev;
  }, 1600);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#039;";
      default:
        return c;
    }
  });
}

render();

