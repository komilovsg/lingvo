// Версия кэша: при изменении файлов приложения увеличьте номер — старые кэши удалятся
const VERSION = 'v4';
const CACHE = `lingvo-${VERSION}`;
const RUNTIME_CACHE = `lingvo-runtime-${VERSION}`;

const PRECACHE = [
    './index.html',
    './manifest.webmanifest',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/icon-maskable-512.png',
    './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== RUNTIME_CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Страницы: сначала сеть (чтобы получать обновления), без сети — копия из кэша
async function networkFirst(request) {
    const cache = await caches.open(CACHE);
    try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
    } catch (err) {
        return (await cache.match(request, { ignoreSearch: true })) || (await cache.match('./index.html'));
    }
}

// Свои файлы: сначала кэш, при промахе — сеть с сохранением
async function cacheFirst(request) {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
}

// Шрифты: отдаём кэш сразу и обновляем его в фоне
async function staleWhileRevalidate(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    const update = fetch(request)
        .then(response => {
            // Стили шрифтов приходят как opaque-ответ (status 0) — его тоже можно кэшировать
            if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
            return response;
        })
        .catch(() => null);
    return cached || (await update) || Response.error();
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);

    if (request.mode === 'navigate') {
        event.respondWith(networkFirst(request));
    } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
        event.respondWith(staleWhileRevalidate(request));
    } else if (url.origin === self.location.origin) {
        event.respondWith(cacheFirst(request));
    }
});
