/* Hierapolis Reborn media cache (production only; registered from src/main.tsx).
 * The build replaces the manifest below with { "/terrain/sat.jpg": "<content hash>", ... } for every media
 * file under public/. Matching same-origin GETs are served cache-first, keyed by URL + hash, so repeat visits
 * load terrain, models, textures and audio from Cache Storage and a deploy re-downloads only changed files.
 * Cross-origin requests (Google 3D Tiles, fonts) are never touched: Google's Map Tiles policies forbid
 * storing tile content outside the browser's normal HTTP cache. */
const MANIFEST = self.__MEDIA_MANIFEST__ || {}
const CACHE = 'ancient-cities-media-v1'

const keyFor = (path) => (MANIFEST[path] ? `${path}?v=${MANIFEST[path]}` : null)

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // drop other cache generations and entries whose file changed or disappeared
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name)
    const cache = await caches.open(CACHE)
    const wanted = new Set(Object.keys(MANIFEST).map(keyFor))
    for (const req of await cache.keys()) {
      const u = new URL(req.url)
      if (!wanted.has(u.pathname + u.search)) await cache.delete(req)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  const key = keyFor(url.pathname)
  if (!key) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const hit = await cache.match(key)
    if (hit) return hit
    const res = await fetch(req)
    if (res.ok && res.status === 200 && res.type === 'basic') {
      try { await cache.put(key, res.clone()) } catch { /* quota exceeded: serve uncached */ }
    }
    return res
  })())
})

self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'PRECACHE_CITY') return
  const cityId = typeof data.cityId === 'string' ? data.cityId : ''
  if (!/^[a-z0-9-]+$/.test(cityId)) return
  const client = event.source
  const post = (msg) => { if (client && 'postMessage' in client) client.postMessage(msg) }
  event.waitUntil((async () => {
    const prefix = `/cities/${cityId}/`
    // Same-origin manifest entries only (city assets + shared textures); never cross-origin Google 3D Tiles.
    const paths = Object.keys(MANIFEST).filter((p) => p.startsWith(prefix) || p.startsWith('/tex/'))
    const total = paths.length
    if (total === 0) {
      post({ type: 'PRECACHE_PROGRESS', cityId, done: 0, total: 0, cached: 0, failed: 0, finished: true })
      return
    }
    const cache = await caches.open(CACHE)
    let done = 0, cached = 0, failed = 0, quotaError = false
    for (const path of paths) {
      const key = keyFor(path)
      if (!key) { done++; continue }
      try {
        const hit = await cache.match(key)
        if (hit) {
          cached++
        } else {
          const res = await fetch(path, { credentials: 'same-origin' })
          if (res.ok && res.status === 200 && res.type === 'basic') {
            await cache.put(key, res.clone())
            cached++
          } else {
            failed++
          }
        }
      } catch (err) {
        failed++
        if (err && err.name === 'QuotaExceededError') {
          quotaError = true
          post({ type: 'PRECACHE_PROGRESS', cityId, done, total, cached, failed, quotaError: true, finished: true })
          return
        }
      }
      done++
      if (done === total || done % 4 === 0) {
        post({ type: 'PRECACHE_PROGRESS', cityId, done, total, cached, failed, finished: done === total })
      }
    }
    if (!quotaError) {
      post({ type: 'PRECACHE_PROGRESS', cityId, done, total, cached, failed, finished: true })
    }
  })())
})
