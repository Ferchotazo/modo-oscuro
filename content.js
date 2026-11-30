(() => {
  const STYLE_ID = "__modo-oscuro-style__";
  const DEFAULTS = { enabled: true, sites: {}, brightness: 100, contrast: 100, skipDark: true };
  const host = location.hostname;

  let settings = null;
  let pageIsDark = false;

  function css(s) {
    const extra = `brightness(${s.brightness / 100}) contrast(${s.contrast / 100})`;
    return `
      html {
        filter: invert(1) hue-rotate(180deg) ${extra} !important;
        background-color: #fff;
      }
      /* Re-invertir contenido multimedia para que conserve sus colores reales */
      img, video, canvas, iframe, embed, object,
      svg image, [style*="background-image"],
      :fullscreen {
        filter: invert(1) hue-rotate(180deg) !important;
      }
      /* Evitar doble inversión de imágenes anidadas */
      [style*="background-image"] img,
      [style*="background-image"] video,
      [style*="background-image"] [style*="background-image"] {
        filter: none !important;
      }
    `;
  }

  function apply() {
    if (!settings) return;
    const active = (Object.prototype.hasOwnProperty.call(settings.sites, host)
      ? settings.sites[host]
      : settings.enabled);
    // Si el usuario forzó el sitio explícitamente, ignoramos la detección de "ya oscuro"
    const forced = settings.sites[host] === true;
    const shouldDarken = active && !(settings.skipDark && pageIsDark && !forced);

    let style = document.getElementById(STYLE_ID);
    if (shouldDarken) {
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(style);
      }
      style.textContent = css(settings);
    } else if (style) {
      style.remove();
    }
  }

  // Luminancia de un color "rgb(a)"
  function luminance(color) {
    const m = color.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(",").map(parseFloat);
    if (a === 0) return null;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function detectDarkPage() {
    const style = document.getElementById(STYLE_ID);
    if (style) style.disabled = true; // medir sin nuestro filtro
    const els = [document.body, document.documentElement].filter(Boolean);
    let lum = null;
    for (const el of els) {
      lum = luminance(getComputedStyle(el).backgroundColor);
      if (lum !== null) break;
    }
    if (style) style.disabled = false;
    pageIsDark = lum !== null && lum < 0.35;
    apply();
  }

  chrome.storage.sync.get(DEFAULTS, (s) => {
    settings = { ...DEFAULTS, ...s };
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !settings) return;
    for (const [k, { newValue }] of Object.entries(changes)) settings[k] = newValue ?? DEFAULTS[k];
    apply();
  });

  // Si <head> se crea después, mover el estilo para que no lo pisen
  const keepAlive = new MutationObserver(() => {
    if (settings && !document.getElementById(STYLE_ID)) apply();
  });
  keepAlive.observe(document.documentElement, { childList: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", detectDarkPage, { once: true });
  } else {
    detectDarkPage();
  }

  // Responder al popup sobre el estado real de la página
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg?.type === "status") reply({ pageIsDark, darkened: !!document.getElementById(STYLE_ID) });
  });
})();
