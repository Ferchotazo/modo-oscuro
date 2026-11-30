const $ = (id) => document.getElementById(id);

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = null;
  try {
    const u = new URL(tab.url);
    if (/^https?:|^file:/.test(u.protocol)) host = u.hostname;
  } catch {}

  async function render() {
    const s = await getSettings();
    $("host").textContent = host || "No disponible en esta página";
    $("site").disabled = !host;
    $("site").checked = host ? isActiveFor(s, host) : false;
    $("global").checked = s.enabled;
    $("brightness").value = s.brightness;
    $("contrast").value = s.contrast;
    $("bVal").textContent = s.brightness + "%";
    $("cVal").textContent = s.contrast + "%";
    $("skipDark").checked = s.skipDark;

    const note = $("note");
    note.hidden = true;
    if (host && isActiveFor(s, host)) {
      try {
        const st = await chrome.tabs.sendMessage(tab.id, { type: "status" });
        if (st && st.pageIsDark && !st.darkened) {
          note.textContent = "Este sitio ya es oscuro, así que no se invirtió. Desactivá “Respetar sitios ya oscuros” o volvé a encender el interruptor del sitio para forzarlo.";
          note.hidden = false;
        }
      } catch {
        note.textContent = "Recargá la pestaña para aplicar el modo oscuro.";
        note.hidden = false;
      }
    }
  }

  $("site").addEventListener("change", async (e) => {
    const s = await getSettings();
    const sites = { ...s.sites };
    // Encender explícitamente fuerza el oscurecido aunque el sitio ya sea oscuro
    if (e.target.checked) sites[host] = true;
    else if (s.enabled) sites[host] = false;
    else delete sites[host];
    await chrome.storage.sync.set({ sites });
    render();
  });

  $("global").addEventListener("change", async (e) => {
    await chrome.storage.sync.set({ enabled: e.target.checked });
    render();
  });

  for (const key of ["brightness", "contrast"]) {
    $(key).addEventListener("input", (e) => {
      const v = Number(e.target.value);
      $(key === "brightness" ? "bVal" : "cVal").textContent = v + "%";
      chrome.storage.sync.set({ [key]: v });
    });
  }

  $("skipDark").addEventListener("change", async (e) => {
    await chrome.storage.sync.set({ skipDark: e.target.checked });
    render();
  });

  $("shortcuts").addEventListener("click", () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" }));

  $("reset").addEventListener("click", async () => {
    await chrome.storage.sync.set({ ...DEFAULTS, sites: {} });
    render();
  });

  render();
})();
