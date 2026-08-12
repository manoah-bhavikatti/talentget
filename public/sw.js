// TalentGate Service Worker - PWA Push Notifications

const CACHE_NAME = 'talentgate-v1';

// Install event - cache static assets
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
    event.waitUntil(clients.claim());
});

// Push event - handle incoming push notifications
self.addEventListener('push', (event) => {
    if (!event.data) return;

    let data;
    try {
        data = event.data.json();
    } catch (e) {
        data = {
            title: 'TalentGate',
            body: event.data.text(),
            url: '/notifications',
            icon: '/logo.png',
            badge: '/logo.png',
        };
    }

    const options = {
        body: data.body || 'You have a new notification',
        icon: data.icon || '/logo.png',
        badge: data.badge || '/logo.png',
        tag: data.tag || 'talentgate-notification',
        data: { url: data.url || '/notifications' },
        requireInteraction: false,
        actions: [
            { action: 'view', title: 'View' },
            { action: 'dismiss', title: 'Dismiss' },
        ],
    };

    event.waitUntil(
        self.registration.showNotification(data.title || 'TalentGate', options)
    );
});

// Notification click event - open app when notification is clicked
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'dismiss') return;

    const url = event.notification.data?.url || '/notifications';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            // Focus existing tab if open
            for (const client of clientList) {
                if (client.url.includes(self.location.origin) && 'focus' in client) {
                    client.focus();
                    client.navigate(url);
                    return;
                }
            }
            // Otherwise open new tab
            if (clients.openWindow) {
                return clients.openWindow(url);
            }
        })
    );
});

// Background sync (optional future use)
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync:', event.tag);
});
