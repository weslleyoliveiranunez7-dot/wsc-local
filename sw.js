// rede primeiro (pega atualizações); sem internet, usa a cópia salva
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && u.hostname !== 'www.gstatic.com')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open('futsal').then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
