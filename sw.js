
/* SRK Payroll PWA service worker. */
'use strict';

const CACHE_PREFIX = 'srk-payroll-pwa-';
const CACHE_VERSION = 'v3';
const APP_CACHE = CACHE_PREFIX + CACHE_VERSION;
const STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/srk-192.png',
  './icons/srk-512.png'
];

const STATIC_HOSTS = new Set(['cdn.jsdelivr.net']);

const appURL = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);

    await Promise.all(APP_SHELL.map(path =>
      cache.add(new Request(appURL(path), { cache: 'reload' }))
    ));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith(CACHE_PREFIX) &&
          ![APP_CACHE, STATIC_CACHE].includes(key)
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;

  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never cache Supabase or API data.
  if (
    /\.supabase\.co$/i.test(url.hostname) ||
    /\/rest\/v1\/|\/auth\/v1\/|\/functions\/v1\/|\/storage\/v1\//i.test(url.pathname)
  ) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);

      try {
        const fresh = await fetch(req);

        if (fresh && fresh.ok) {
          cache.put(appURL('./index.html'), fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (_) {}

      return (
        await cache.match(req) ||
        await cache.match(appURL('./index.html')) ||
        await cache.match(appURL('./')) ||
        Response.error()
      );
    })());

    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match(req);

      if (cached) return cached;

      try {
        const response = await fetch(req);

        if (
          response && response.ok &&
          ['style', 'script', 'image', 'font'].includes(req.destination)
        ) {
          cache.put(req, response.clone()).catch(() => {});
        }

        return response;
      } catch (_) {
        return cached || Response.error();
      }
    })());

    return;
  }

  if (
    STATIC_HOSTS.has(url.hostname) &&
    ['script', 'style', 'font'].includes(req.destination)
  ) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(req);

      if (cached) return cached;

      try {
        const response = await fetch(req);

        if (response && response.ok) {
          cache.put(req, response.clone()).catch(() => {});
        }

        return response;
      } catch (_) {
        return cached || Response.error();
      }
    })());
  }
});
