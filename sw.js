/* SRK Payroll PWA service worker. Caches app shell and static libraries only.
   Supabase/API/auth responses and payroll records are deliberately NOT cached here. */
'use strict';
const CACHE_PREFIX = 'srk-payroll-pwa-';
const CACHE_VERSION = 'v2';
const APP_CACHE = CACHE_PREFIX + CACHE_VERSION;
const STATIC_CACHE = CACHE_PREFIX + 'static-' + CACHE_VERSION;
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icons/srk-192.png', './icons/srk-512.png'];
const STATIC_HOSTS = new Set(['cdn.jsdelivr.net']);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await Promise.all(APP_SHELL.map(async path => {
      try { await cache.add(new Request(path, {cache:'reload'})); }
      catch (err) { console.warn('SRK PWA precache skipped:', path, err); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && ![APP_CACHE, STATIC_CACHE].includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache Supabase REST, Auth, Functions, Storage, Realtime, or other API data.
  if (/\.supabase\.co$/i.test(url.hostname) || /\/rest\/v1\/|\/auth\/v1\/|\/functions\/v1\/|\/storage\/v1\//i.test(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone()).catch(()=>{});
          return fresh;
        }
      } catch (_) {}
      return (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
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
        if (response && response.ok && (req.destination === 'style' || req.destination === 'script' || req.destination === 'image' || req.destination === 'font')) cache.put(req, response.clone()).catch(()=>{});
        return response;
      } catch (_) { return cached || Response.error(); }
    })());
    return;
  }

  if (STATIC_HOSTS.has(url.hostname) && ['script','style','font'].includes(req.destination)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const response = await fetch(req);
        if (response && response.ok) cache.put(req, response.clone()).catch(()=>{});
        return response;
      } catch (_) { return cached || Response.error(); }
    })());
  }
});
