(() => {
  const cfg = window.TRACKING_CONFIG;
  const $ = (id) => document.getElementById(id);
  const svgNS = "http://www.w3.org/2000/svg";
  const bounds = cfg.WORLD_BOUNDS;
  const W = 1000, H = 650, PAD = 55;

  function project(x, z) {
    const spanX = Math.max(1, bounds.maxX - bounds.minX);
    const spanZ = Math.max(1, bounds.maxZ - bounds.minZ);
    return {
      x: PAD + ((x - bounds.minX) / spanX) * (W - PAD * 2),
      y: PAD + ((z - bounds.minZ) / spanZ) * (H - PAD * 2)
    };
  }
  function el(name, attrs = {}) {
    const node = document.createElementNS(svgNS, name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  }
  function drawStaticMap() {
    const trackLayer = $("tracks"), stationLayer = $("stations");
    trackLayer.replaceChildren(); stationLayer.replaceChildren();

    for (const route of (cfg.TRACKS || [])) {
      if (!Array.isArray(route) || route.length < 2) continue;
      const points = route.map(([x,z]) => project(x,z));
      const d = points.map((p,i) => `${i ? "L":"M"} ${p.x} ${p.y}`).join(" ");
      trackLayer.append(el("path", {d, class:"track-base"}));
      trackLayer.append(el("path", {d, class:"track-center"}));
    }

    for (const station of (cfg.STATIONS || [])) {
      const p = project(station.x, station.z);
      stationLayer.append(el("circle", {cx:p.x, cy:p.y, r:8, class:"station-dot"}));
      const label = el("text", {x:p.x+12, y:p.y-13, class:"station-label"});
      label.textContent = station.name;
      stationLayer.append(label);
    }
  }

  function setStatus(ok, message) {
    $("connection").textContent = ok ? "LIVE VERBUNDEN" : "VERBINDUNG FEHLER";
    $("db-status").textContent = message;
    $("db-status").style.color = ok ? "var(--green)" : "#ff8b8b";
  }

  function render(trains) {
    const now = Date.now();
    const layer = $("trains");
    layer.replaceChildren();
    const online = trains.filter(t => now - new Date(t.updated_at).getTime() <= cfg.OFFLINE_AFTER_MS);
    $("total-count").textContent = trains.length;
    $("online-count").textContent = online.length;
    $("list-count").textContent = trains.length;

    const list = $("train-list");
    list.replaceChildren();
    if (!trains.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Noch keine Züge empfangen.";
      list.append(empty);
    }

    trains.sort((a,b) => a.name.localeCompare(b.name, "de"));
    for (const train of trains) {
      const isOnline = now - new Date(train.updated_at).getTime() <= cfg.OFFLINE_AFTER_MS;
      const p = project(Number(train.x), Number(train.z));
      const marker = el("g", {class:`train-marker${isOnline ? "" : " offline"}`, transform:`translate(${p.x} ${p.y})`});
      marker.append(el("rect", {x:-17,y:-13,width:34,height:26,rx:7,filter:"url(#glow)"}));
      const text = el("text", {x:0,y:1});
      text.textContent = train.name.slice(0,2).toUpperCase();
      marker.append(text);
      const title = el("title");
      title.textContent = `${train.name} · ${isOnline ? "Online" : "Offline"}`;
      marker.append(title);
      layer.append(marker);

      const item = document.createElement("div");
      item.className = `train-item${isOnline ? "" : " offline"}`;
      const light = document.createElement("i"); light.className = "train-light";
      const details = document.createElement("div");
      const name = document.createElement("div"); name.className = "train-name"; name.textContent = train.name;
      const meta = document.createElement("div"); meta.className = "train-meta";
      meta.textContent = isOnline ? `X ${Number(train.x).toFixed(1)} · Z ${Number(train.z).toFixed(1)}` : "Letztes Signal · offline";
      details.append(name, meta);
      const speed = document.createElement("div"); speed.className = "train-speed";
      speed.textContent = isOnline ? `${(Number(train.speed) * 0.28).toFixed(1)} km/h*` : "—";
      item.append(light, details, speed);
      item.title = "Zugposition auf der Karte";
      item.addEventListener("click", () => {
        layer.querySelectorAll(".train-marker").forEach(m => m.style.opacity = ".35");
        marker.style.opacity = "1";
      });
      list.append(item);
    }
    $("last-update").textContent = `Aktualisiert: ${new Date().toLocaleTimeString("de-DE")}`;
  }

  async function poll() {
    if (!cfg.SUPABASE_URL.startsWith("https://") || cfg.SUPABASE_ANON_KEY.startsWith("DEIN_")) {
      setStatus(false, "Konfiguration fehlt");
      return;
    }
    try {
      const url = `${cfg.SUPABASE_URL}/rest/v1/trains?select=*&order=name.asc`;
      const response = await fetch(url, {
        headers: {
          apikey: cfg.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`
        },
        cache: "no-store"
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = await response.json();
      render(rows);
      setStatus(true, "Verbunden");
    } catch (err) {
      setStatus(false, err.message || "Fehler");
    }
  }

  drawStaticMap();
  poll();
  setInterval(poll, Math.max(1000, cfg.POLL_INTERVAL_MS || 2000));
})();
