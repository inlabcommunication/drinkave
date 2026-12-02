/* Drinkave service worker: riceve le notifiche push (Firebase Cloud Messaging)
   e rende l'app installabile. Nessuna cache offline per evitare contenuti vecchi. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { data: { body: event.data ? event.data.text() : '' } };
  }
  const data = payload.data || {};
  const notification = payload.notification || {};
  const title = data.title || notification.title || 'Drinkave';
  const body = data.body || notification.body || '';
  const link = data.link || '/';
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body,
        icon: '/icona-v2-192.png',
        badge: '/icona-v2-192.png',
        data: { link },
      }),
      // l'app eventualmente aperta aggiorna subito i dati (es. nuova prenotazione in elenco)
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) =>
        list.forEach((c) => c.postMessage({ tipo: 'aggiorna' }))
      ),
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '/';
  const target = new URL(link, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          // stessa app già aperta: porta in primo piano, vai alla pagina e ricarica i dati
          client.postMessage({ tipo: 'aggiorna' });
          return client.focus().then((c) => (c || client).navigate(target)).catch(() => client.navigate(target));
        }
      }
      return self.clients.openWindow(target);
    })
  );
});

// Serve per i criteri di installabilità: passa tutto alla rete.
self.addEventListener('fetch', () => {});
