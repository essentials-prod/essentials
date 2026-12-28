'use strict';
// Only this application's directory is in scope. No requests for manuals or customer data.
const root = new URL(self.registration.scope);
const meta = 'essentials-assessment:' + root.pathname;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || !url.href.startsWith(root.href) || request.cache === 'reload') return;
    const file = url.pathname.slice(root.pathname.length) || 'index.html';
    if (!/^(index\.html|clipboard\.svg|photos\/[a-f0-9]+\.webp)$/.test(file)) return;
    event.respondWith((async () => {
        const pointer = await (await caches.open(meta)).match(new URL('offline-catalog',root));
        const cache = pointer && await caches.open((await pointer.json()).cache);
        const saved = cache && await cache.match(new URL(file,root));
        if (saved && file.startsWith('photos/')) return saved;
        try {
            const response = await fetch(request);
            if (response.ok || !saved) return response;
        } catch (error) { if (!saved) throw error; }
        return saved;
    })());
});
