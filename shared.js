// Configuración por defecto y lógica compartida entre background, popup y content script.
const DEFAULTS = {
  enabled: true,      // interruptor global
  sites: {},          // { "hostname": true | false } — sobreescribe el global
  brightness: 100,    // %
  contrast: 100,      // %
  skipDark: true      // no tocar sitios que ya son oscuros
};

function isActiveFor(settings, host) {
  if (host && Object.prototype.hasOwnProperty.call(settings.sites, host)) {
    return settings.sites[host];
  }
  return settings.enabled;
}

async function getSettings() {
  const s = await chrome.storage.sync.get(DEFAULTS);
  return { ...DEFAULTS, ...s, sites: s.sites || {} };
}
