// Supabase-Daten aus Project Settings -> API.
// Der anon/publishable Key darf in der Website verwendet werden.
// NIEMALS den service_role Key hier eintragen!
window.TRACKING_CONFIG = {
  SUPABASE_URL: "https://fghydrwosrhdxpuujxtx.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_xlFAPYocdRv7Ba8vdlWy1w_z9LQXyOK",

  // Ersetze diese Beispielgrenzen mit den X/Z-Grenzen deiner Roblox-Strecke.
  WORLD_BOUNDS: {
    minX: -500,
    maxX: 500,
    minZ: -500,
    maxZ: 500
  },

  // Streckenlinien: Jede Koordinate ist [Roblox-X, Roblox-Z].
  // Du kannst mehrere Strecken als mehrere Arrays eintragen.
  TRACKS: [
    [[-400, 250], [-200, 250], [-50, 80], [150, 80], [350, -180]],
    [[-50, 80], [-50, -250], [180, -250]]
  ],

  // Bahnhöfe: Position [X, Z] muss zu deiner Welt passen.
  STATIONS: [
    { name: "West", x: -400, z: 250 },
    { name: "Central", x: -50, z: 80 },
    { name: "East", x: 350, z: -180 },
    { name: "North", x: 180, z: -250 }
  ],

  POLL_INTERVAL_MS: 2000,
  OFFLINE_AFTER_MS: 10000
};
