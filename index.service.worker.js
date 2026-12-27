// A Pages project shares its origin with other apps. Stay inside this game's scope.
const ROOT = new URL(self.registration.scope)
const PREFIX = 'GyroidJoe:' + ROOT.pathname + ':'
const CACHE = PREFIX + '812ea33725f84b123e42'
const FILES = ["BarlowCondensed-BlackItalic.ttf","BarlowSemiCondensed-Bold.ttf","Notices/BarlowCondensed-OFL.txt","Notices/BarlowSemiCondensed-OFL.txt","Notices/Godot.txt","index.144x144.png","index.180x180.png","index.192x192.png","index.512x512.png","index.apple-touch-icon.png","index.audio.position.worklet.js","index.audio.worklet.js","index.html","index.icon.png","index.js","index.manifest.json","index.maskable.png","index.offline.html","index.pck","index.png","index.wasm"]
const scoped = path => new URL(path, ROOT).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    // Install the complete build or let the last working version take over.
    const mode = self.registration.active ? 'no-cache' : 'default'
    await cache.addAll(FILES.map(file => new Request(scoped(file), {cache: mode})))
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return
  const file = url.pathname.slice(ROOT.pathname.length) || 'index.html'
  if (!FILES.includes(file)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const key = scoped(file)
    const saved = await cache.match(key)
    if (saved) return saved
    try {
      const response = await fetch(key)
      if (response.ok) await cache.put(key, response.clone()).catch(() => {})
      return response
    } catch (error) {
      if (req.mode === 'navigate') {
        const fallback = await cache.match(scoped('index.offline.html'))
        if (fallback) return fallback
      }
      throw error
    }
  })())
})
