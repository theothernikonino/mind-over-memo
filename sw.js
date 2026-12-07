// Mind Over Memo moved to https://mindovermemo.github.io/. This worker replaces the old one: it removes the old offline copy
// (only Mind Over Memo's own mom- caches, never another site's) and then unregisters itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('mom-')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then(cs => cs.forEach(c => c.navigate(c.url).catch(() => {}))));
});
