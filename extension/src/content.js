// Content scripts in MV3 are not ES modules, so keep this file standalone.

const DEFAULTS = {
  blockedHosts: [],
  isFocusActive: false,
  focusEndsAt: 0,
  pausedRemainingMs: 0
};

async function getAll() {
  return await chrome.storage.sync.get(DEFAULTS);
}

function normalizeHost(input) {
  const s = String(input || "").trim().toLowerCase();
  if (!s) return "";
  try {
    const url = new URL(s.includes("://") ? s : `https://${s}`);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return s.replace(/^www\./, "");
  }
}

function currentHost() {
  try {
    return normalizeHost(location.hostname);
  } catch {
    return "";
  }
}

function matchesBlocked(host, blocked) {
  if (!host) return false;
  for (const raw of blocked || []) {
    const b = normalizeHost(raw);
    if (!b) continue;
    if (host === b) return true;
    if (host.endsWith(`.${b}`)) return true;
  }
  return false;
}

async function shouldBlockNow() {
  const data = await getAll();
  if (!data.isFocusActive) return false;
  const host = currentHost();
  return matchesBlocked(host, data.blockedHosts);
}

function renderBlockedPage() {
  const html = `
  <style>
    :root { color-scheme: light dark; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; }
    .wrap { min-height: 100vh; display:flex; align-items:center; justify-content:center; padding: 24px; background: radial-gradient(1000px 700px at 10% 10%, rgba(79,70,229,0.18), transparent 60%), radial-gradient(900px 700px at 90% 20%, rgba(6,182,212,0.18), transparent 55%); }
    .card { width: min(720px, 100%); border: 1px solid rgba(120,120,120,0.25); border-radius: 18px; padding: 22px; background: rgba(20,20,20,0.06); backdrop-filter: blur(8px); }
    h1 { margin: 0 0 6px; font-size: 22px; }
    p { margin: 0 0 16px; opacity: 0.9; line-height: 1.35; }
    .row { display:flex; gap: 10px; flex-wrap: wrap; align-items:center; }
    button { appearance:none; border: 0; border-radius: 12px; padding: 10px 12px; font-weight: 600; cursor:pointer; }
    .primary { background: #4f46e5; color: white; }
    .ghost { background: rgba(120,120,120,0.15); color: inherit; }
    .small { font-size: 12px; opacity: 0.75; margin-top: 14px; }
  </style>
  <div class="wrap">
    <div class="card">
      <h1>Сайт заблокирован во время фокуса</h1>
      <p>Ты включил фокус‑сессию в FocusGuard. Этот домен в списке блокировки.</p>
      <div class="row">
        <button class="primary" id="openPopup">Открыть FocusGuard</button>
        <button class="ghost" id="closeTab">Закрыть вкладку</button>
      </div>
      <div class="small">Подсказка: список сайтов и таймер настраиваются в Options.</div>
    </div>
  </div>`;

  document.documentElement.innerHTML = html;

  document.getElementById("closeTab")?.addEventListener("click", () => {
    window.close();
  });

  document.getElementById("openPopup")?.addEventListener("click", async () => {
    // Can’t reliably open popup from content script; open options instead.
    chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" });
  });
}

(async () => {
  try {
    const block = await shouldBlockNow();
    if (!block) return;

    // Stop page early.
    document.documentElement.innerHTML = "";
    renderBlockedPage();
  } catch {
    // ignore
  }
})();

