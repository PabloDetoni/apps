// Guarda o app no celular para abrir sem internet.
const CACHE = 'ficha-e0a613853a3f';
const ARQUIVOS = ["./","app.js","banco.js","empresa.js","estilo.css","fonte-400.js","fonte-600.js","fonte-700.js","fonte-titulo.js","icone-180.png","icone-192.png","icone-512.png","lib/jspdf.js","lib/pdf.js","lib/pdf.worker.js","manifest.webmanifest","modelo.js","pdf.js","textos.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('ficha-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const alvo = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(alvo, { ignoreSearch: true })).then((r) => r || fetch(e.request)),
  );
});
