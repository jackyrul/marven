'use strict';

// scripts/build-web.mjs fills these in for every build.
const CACHE = 'marven-%BUILD%';
const BASE = '%BASE%/';
const PRECACHE = ['%PRECACHE%'];
// Filled by the player itself; survives updates because the recordings never change.
const AUDIO_CACHE = 'marven-audio';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // The github.io origin is shared with other apps: touch only our own caches.
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('marven-') && key !== CACHE && key !== AUDIO_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Online always shows the latest version; offline or on a dead connection opens the saved one.
async function openApp(request) {
  const saved = () => caches.match(BASE);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('slow network')), 4000)),
    ]);
    // GitHub Pages answers 404 for in-app addresses; the app itself knows how to open them.
    return response.ok ? response : (await saved()) || response;
  } catch (error) {
    const page = await saved();
    if (page) return page;
    throw error;
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('.wav')) return;
  if (request.mode === 'navigate') event.respondWith(openApp(request));
  // Built files carry a hash in their name, so a saved copy is never out of date.
  else if (/\/(_expo|assets|icons)\//.test(url.pathname)) event.respondWith(cacheFirst(request));
});
