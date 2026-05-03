const DEFAULTS = {
  blockedHosts: ["twitter.com", "youtube.com", "tiktok.com", "instagram.com"],
  focusMinutes: 25,
  isFocusActive: false,
  focusEndsAt: 0,
  pausedRemainingMs: 0,
  premium: {
    isPremium: false,
    licenseKey: ""
  }
};

export async function getAll() {
  const data = await chrome.storage.sync.get(DEFAULTS);
  // Ensure nested defaults exist.
  if (!data.premium) data.premium = { ...DEFAULTS.premium };
  return data;
}

export async function setAll(patch) {
  await chrome.storage.sync.set(patch);
}

export async function resetAll() {
  await chrome.storage.sync.clear();
  await chrome.storage.sync.set(DEFAULTS);
}

export function normalizeHost(input) {
  const s = String(input || "").trim().toLowerCase();
  if (!s) return "";
  // Accept full URLs or bare hosts.
  try {
    const url = new URL(s.includes("://") ? s : `https://${s}`);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return s.replace(/^www\./, "");
  }
}

