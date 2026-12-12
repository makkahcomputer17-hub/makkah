self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const copy = res.clone(); if (res.ok) caches.open('makka').then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
