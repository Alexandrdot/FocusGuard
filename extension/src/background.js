import { getAll, setAll } from "./storage.js";

const ALARM_TICK = "focusguard_tick";

chrome.runtime.onInstalled.addListener(async () => {
  const data = await getAll();
  await setAll(data); // ensure defaults exist
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    if (msg?.type === "OPEN_OPTIONS") {
      await chrome.runtime.openOptionsPage();
      sendResponse({ ok: true });
      return;
    }
    if (msg?.type === "FOCUS_START") {
      await startFocus(msg.minutes);
      sendResponse({ ok: true });
      return;
    }
    if (msg?.type === "FOCUS_STOP") {
      await stopFocus();
      sendResponse({ ok: true });
      return;
    }
    if (msg?.type === "FOCUS_PAUSE") {
      await pauseFocus();
      sendResponse({ ok: true });
      return;
    }
    if (msg?.type === "FOCUS_RESUME") {
      await resumeFocus();
      sendResponse({ ok: true });
      return;
    }
    if (msg?.type === "FOCUS_STATUS") {
      const status = await getFocusStatus();
      sendResponse({ ok: true, status });
      return;
    }
    sendResponse({ ok: false, error: "Unknown message" });
  })();
  return true; // async
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_TICK) return;
  const s = await getFocusStatus();
  if (s.isFocusActive && s.remainingMs <= 0) {
    await stopFocus({ notify: true });
  }
});

async function startFocus(minutes) {
  const m = clampInt(minutes, 1, 240);
  const endsAt = Date.now() + m * 60_000;
  await setAll({
    isFocusActive: true,
    focusEndsAt: endsAt,
    pausedRemainingMs: 0
  });
  // Chrome alarms have a minimum granularity; 1 minute is a safe cross-platform value.
  await chrome.alarms.create(ALARM_TICK, { periodInMinutes: 1 });
  await chrome.action.setBadgeText({ text: "ON" });
}

async function stopFocus({ notify } = { notify: false }) {
  await setAll({
    isFocusActive: false,
    focusEndsAt: 0,
    pausedRemainingMs: 0
  });
  await chrome.alarms.clear(ALARM_TICK);
  await chrome.action.setBadgeText({ text: "" });
  if (notify) {
    await chrome.notifications.create({
      type: "basic",
      iconUrl: "assets/icon.svg",
      title: "FocusGuard",
      message: "Фокус-сессия завершена."
    });
  }
}

async function pauseFocus() {
  const s = await getFocusStatus();
  if (!s.isFocusActive) return;
  const remainingMs = Math.max(0, s.remainingMs);
  await setAll({
    isFocusActive: true,
    focusEndsAt: 0,
    pausedRemainingMs: remainingMs
  });
  await chrome.action.setBadgeText({ text: "PAUSE" });
}

async function resumeFocus() {
  const data = await getAll();
  if (!data.pausedRemainingMs || data.pausedRemainingMs <= 0) return;
  const endsAt = Date.now() + data.pausedRemainingMs;
  await setAll({
    isFocusActive: true,
    focusEndsAt: endsAt,
    pausedRemainingMs: 0
  });
  await chrome.action.setBadgeText({ text: "ON" });
}

async function getFocusStatus() {
  const data = await getAll();
  const now = Date.now();
  const remainingMs = data.focusEndsAt ? data.focusEndsAt - now : data.pausedRemainingMs || 0;
  return {
    isFocusActive: Boolean(data.isFocusActive),
    endsAt: data.focusEndsAt || 0,
    remainingMs
  };
}

function clampInt(v, min, max) {
  const n = Number.parseInt(String(v ?? ""), 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

