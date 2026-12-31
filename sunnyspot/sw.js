// The first Sunny Spot saved a copy of itself for offline use. This clears that copy and steps aside,
// so anyone who opened the old app gets sent to the new one. Things they wrote aren't touched.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('sunny')) await caches.delete(key);
    await self.registration.unregister();
  })());
});
