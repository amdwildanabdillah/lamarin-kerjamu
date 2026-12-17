// Simpan hanya berkas statis di folder Lite. Data lamaran tidak masuk cache.
const prefix = 'lamarin-lite:' + self.registration.scope + ':'
const versi = prefix + '1'
const aset = ['./', './index.html', './lite.css', './lite.js', './app.webmanifest', './icon-192.png', './icon-512.png']
const urls = aset.map(path => new URL(path, self.registration.scope).href)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(versi).then(cache => cache.addAll(urls)))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(prefix) && k !== versi).map(k => caches.delete(k)))))
})
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  url.search = ''
  if (e.request.method !== 'GET' || !urls.includes(url.href)) return
  e.respondWith(caches.open(versi).then(async cache => (await cache.match(url.href)) || fetch(e.request)))
})
