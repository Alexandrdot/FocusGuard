import { getAll, setAll, normalizeHost } from "../src/storage.js";

const els = {
  openOptions: document.getElementById("openOptions"),
  pill: document.getElementById("pill"),
  timeLeft: document.getElementById("timeLeft"),
  statusText: document.getElementById("statusText"),
  minutes: document.getElementById("minutes"),
  start: document.getElementById("start"),
  pause: document.getElementById("pause"),
  resume: document.getElementById("resume"),
  stop: document.getElementById("stop"),
  blockThis: document.getElementById("blockThis"),
  upgrade: document.getElementById("upgrade"),
  enterKey: document.getElementById("enterKey"),
  upgradeBox: document.getElementById("upgradeBox")
};

els.openOptions.addEventListener("click", async (e) => {
  e.preventDefault();
  await chrome.runtime.openOptionsPage();
  window.close();
});

els.start.addEventListener("click", async () => {
  const minutes = Number.parseInt(els.minutes.value || "25", 10);
  await chrome.runtime.sendMessage({ type: "FOCUS_START", minutes });
  await refresh();
});

els.pause.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "FOCUS_PAUSE" });
  await refresh();
});

els.resume.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "FOCUS_RESUME" });
  await refresh();
});

els.stop.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "FOCUS_STOP" });
  await refresh();
});

els.blockThis.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const host = normalizeHost(tab?.url || "");
  if (!host) return;
  const data = await getAll();
  const set = new Set((data.blockedHosts || []).map(normalizeHost).filter(Boolean));
  set.add(host);
  await setAll({ blockedHosts: Array.from(set).sort() });
  await flashStatus(`Добавлено: ${host}`);
});

els.upgrade.addEventListener("click", async () => {
  // Replace with your checkout URL (Stripe/Gumroad/etc.)
  await chrome.tabs.create({ url: "https://example.com/upgrade" });
});

els.enterKey.addEventListener("click", async () => {
  await chrome.runtime.openOptionsPage();
  window.close();
});

async function refresh() {
  const data = await getAll();
  els.minutes.value = String(data.focusMinutes || 25);

  const r = await chrome.runtime.sendMessage({ type: "FOCUS_STATUS" });
  const s = r?.status || { isFocusActive: false, remainingMs: 0, endsAt: 0 };

  const isPaused = s.isFocusActive && !s.endsAt && (data.pausedRemainingMs || 0) > 0;
  const isOn = s.isFocusActive && !isPaused;

  els.pill.textContent = isPaused ? "PAUSE" : isOn ? "ON" : "OFF";
  els.pill.classList.toggle("on", isOn);
  els.pill.classList.toggle("pause", isPaused);

  const ms = Math.max(0, s.remainingMs || 0);
  els.timeLeft.textContent = ms > 0 ? fmt(ms) : "—";
  els.statusText.textContent = isPaused
    ? "Фокус на паузе"
    : isOn
      ? "Фокус активен: сайты из списка блокируются"
      : "Фокус-сессия не запущена";

  const isPremium = Boolean(data?.premium?.isPremium);
  els.upgradeBox.style.display = isPremium ? "none" : "block";
}

function fmt(ms) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function flashStatus(text) {
  const prev = els.statusText.textContent;
  els.statusText.textContent = text;
  setTimeout(() => {
    els.statusText.textContent = prev;
  }, 1600);
}

refresh();
setInterval(refresh, 1000);

