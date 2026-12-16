/* Vedda OS service worker (Cam 12/16): notifications only. No fetch handler and no cache, so the app loads exactly as
   it did before. The server pushes only when the app isn't open (an open app gets the same thing as a banner); every push shows a notification. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Vedda OS', body: e.data ? e.data.text() : '' }; }
  /* Cam 12/16 (no banner on his iPad though Apple took the push): ALWAYS show it. iOS counts a push that shows nothing
     as silent and revokes the subscription after a few, and a backgrounded Home Screen app can still report itself
     'visible', so the old "app is on screen, skip it" branch swallowed real notifications. The server already holds
     back pushes while the app is open (it takes them as in-app banners), so this doesn't double up. */
  e.waitUntil(self.registration.showNotification(d.title || 'Vedda OS', {
    body: d.body || '', tag: d.tag || undefined, icon: 'apple-touch-icon.png', data: { url: d.url || './' },
  }));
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
