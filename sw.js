// Önce internetten dener (her zaman en güncel sürüm), internet yoksa kayıtlı kopyayı açar.
const CACHE = 'uygulamam-v26';
const CORE = ['./', 'index.html', 'hedefler.html', 'odak.html', 'hafiza.html', 'projeler.html','kasaba.html','haftalik.html','kitaplar.html','notlar.html','alisveris.html', 'stil.css', 'tema.css', 'tema.js', 'hedef-mantik.js', 'proje-mantik.js','oyun-mantik.js','kasaba.js','odalar.js','piksel.js','bugun.js','haftalik-mantik.js','kitap-mantik.js','notlar-mantik.js','alisveris-mantik.js','sekmeler.js','masa.html','masa-mantik.js','izle.html','izle-mantik.js','cumle.html','cumle-mantik.js','zar.html','zar-mantik.js','kapsul.html','kapsul-mantik.js', 'manifest.json', 'ikon-180.png', 'ikon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
