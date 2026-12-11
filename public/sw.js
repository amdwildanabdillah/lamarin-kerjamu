// Service worker Lamarin: bisa dipasang (PWA), halaman yang pernah dibuka bisa dibaca offline, dan notifikasi push.
const CACHE = "lamarin-v1";
const OFFLINE_HTML =
  '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lamarin</title>' +
  '<body style="font-family:-apple-system,system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f2f2f7;color:#000;text-align:center">' +
  '<div><h1 style="font-size:28px;margin:0 0 8px">Sedang offline</h1><p style="color:#3c3c4399">Sambungkan internet lalu buka lagi.</p></div></body>';

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/icons/icon-192.png"])));
  // Tidak skipWaiting otomatis: versi baru menunggu sampai pengguna menekan "Perbarui" (lihat SwRegister).
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== PAGES).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

// Halaman yang sudah pernah dibuka disimpan di perangkat ini supaya bisa dibaca saat offline.
// Dibersihkan otomatis saat keluar (lihat SwRegister). Data tidak pernah dikirim ke pihak lain.
const PAGES = "lamarin-pages-v1";
const SKIP = ["/api/", "/auth/", "/login", "/sw.js"];

async function networkFirst(req, timeoutMs) {
  const cache = await caches.open(PAGES);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), timeoutMs)),
    ]);
    // Simpan hanya jawaban sukses tanpa pengalihan (login yang dialihkan tidak ikut tersimpan).
    if (res.ok && !res.redirected && res.type === "basic") cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Aset statis: cache dulu, aman karena nama berkas berubah tiap versi.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
    return;
  }

  if (SKIP.some((p) => url.pathname.startsWith(p))) return;

  // Halaman dan data RSC (perpindahan antar halaman): jaringan dulu, cadangan dari cache, lalu halaman offline.
  if (req.mode === "navigate") {
    event.respondWith(
      networkFirst(req, 4000).catch(
        () => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
      ),
    );
  } else if (req.headers.get("RSC") || url.searchParams.has("_rsc")) {
    event.respondWith(networkFirst(req, 4000));
  }
});

self.addEventListener("message", (event) => {
  const d = event.data;
  if (d === "skip-waiting") self.skipWaiting();
  if (d === "clear-pages") event.waitUntil(caches.delete(PAGES));
  // Hangatkan cache: ambil halaman utama sebagai dokumen HTML supaya tab yang belum dibuka pun tersedia offline.
  if (d && d.type === "warm") {
    event.waitUntil(
      caches.open(PAGES).then((cache) =>
        Promise.all(
          d.urls.map((u) =>
            fetch(u, { credentials: "same-origin", headers: { Accept: "text/html,application/xhtml+xml" } })
              .then((res) => (res.ok && !res.redirected ? cache.put(new Request(u), res) : null))
              .catch(() => null),
          ),
        ),
      ),
    );
  }
});

// Notifikasi pengingat (Web Push). Payload: { title, body, url, tag }.
self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { title: "Lamarin", body: event.data ? event.data.text() : "" }; }
  event.waitUntil(
    self.registration.showNotification(d.title || "Lamarin", {
      body: d.body || "",
      tag: d.tag,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: d.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
      return self.clients.openWindow(url);
    }),
  );
});
