// يحفظ ملفات التطبيق والنصوص بعد أول فتح، فيعمل النص من غير إنترنت
const CACHE = 'qiraat-v13';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'i18n.js', 'qiraat.js', 'platform-web.js', 'lib/fflate.js', 'manifest.json',
  'data/surahs.json', 'data/allr.json', 'data/groups.json', 'data/reccheck.json', 'fonts/hafs.woff2', 'fonts/shouba.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // الصوت والواجهات الخارجية من الشبكة مباشرة
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }))
  );
});
