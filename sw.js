/* Vedda OS service worker (Cam 12/16): notifications only. No fetch handler and no cache, so the app loads exactly as
   it did before. The server pushes only when the app isn't open (an open app gets the same thing as a banner). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Vedda OS', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = wins.find((w) => w.visibilityState === 'visible');
    if (open) { open.postMessage({ type: 'vedda-notif', title: d.title, body: d.body }); return; }  // on screen: its own banner, no double ping
    await self.registration.showNotification(d.title || 'Vedda OS', {
      body: d.body || '', tag: d.tag || undefined, icon: 'apple-touch-icon.png', data: { url: d.url || './' },
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) if ('focus' in w) return w.focus();
    return self.clients.openWindow(url);
  })());
});
