importScripts("shared.js");

function hostOf(url) {
  try {
    const u = new URL(url);
    return /^https?:|^file:/.test(u.protocol) ? u.hostname : null;
  } catch { return null; }
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function setSite(host, value) {
  const s = await getSettings();
  const sites = { ...s.sites };
  // Si el valor coincide con el global, borramos la excepción para mantener la lista limpia
  if (value === s.enabled) delete sites[host];
  else sites[host] = value;
  await chrome.storage.sync.set({ sites });
}

async function updateBadge(tab) {
  if (!tab) return;
  const host = hostOf(tab.url || "");
  const s = await getSettings();
  const on = host ? isActiveFor(s, host) : false;
  chrome.action.setBadgeText({ tabId: tab.id, text: on ? "" : "OFF" });
  chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#555" });
}

chrome.commands.onCommand.addListener(async (command) => {
  const tab = await activeTab();
  const host = hostOf(tab?.url || "");
  const s = await getSettings();

  if (command === "toggle-global") {
    await chrome.storage.sync.set({ enabled: !s.enabled });
  } else if (host) {
    if (command === "toggle-site") await setSite(host, !isActiveFor(s, host));
    if (command === "site-on") await setSite(host, true);
    if (command === "site-off") await setSite(host, false);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.type === "setSite") {
    setSite(msg.host, msg.value).then(() => reply(true));
    return true;
  }
});

chrome.storage.onChanged.addListener(async () => {
  const tabs = await chrome.tabs.query({});
  tabs.forEach(updateBadge);
});
chrome.tabs.onActivated.addListener(async ({ tabId }) => updateBadge(await chrome.tabs.get(tabId)));
chrome.tabs.onUpdated.addListener((_id, info, tab) => { if (info.url || info.status === "complete") updateBadge(tab); });
