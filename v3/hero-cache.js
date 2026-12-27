// Only the two fingerprinted background cuts are eligible. Leave the full
// practice film, other pages and all other versions to the browser.
const folder = new URL('media/hero/', self.registration.scope).href
const bucket = 'asandramd-hero:' + self.registration.scope
const writes = new Map()
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

async function save(cache, url, response, cut) {
  await cache.put(url, response)
  for (const key of await cache.keys()) {
    if (key.url !== url && key.url.startsWith(folder + cut + '.')) await cache.delete(key)
  }
}

// Media players request byte ranges, while Cache Storage accepts complete
// responses only. Return partial bytes with the correct offsets on replay.
function partial(body, start, end, size) {
  return new Response(body, {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Type': 'video/mp4',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Content-Length': String(end - start + 1),
    },
  })
}

async function serve(request, cut) {
  const { url } = request
  const header = request.headers.get('range')
  const range = header?.match(/^bytes=(\d+)-(\d*)$/i)
  if (header && !range) return { response: await fetch(request) }
  const cache = await caches.open(bucket)
  // A rotation can request a late frame before the first stream has finished.
  // Use that same download for the seek, including its response headers.
  if (writes.has(url)) await writes.get(url)
  const hit = await cache.match(url)
  if (hit) {
    if (!range) return { response: hit }
    const blob = await hit.blob()
    const start = Number(range[1])
    const end = Math.min(blob.size - 1, range[2] ? Number(range[2]) : Infinity)
    if (start > end)
      return {
        response: new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } }),
      }
    return { response: partial(blob.slice(start, end + 1), start, end, blob.size) }
  }
  // Tiny device probes and seeks use normal HTTP range semantics. A request
  // for the whole cut streams immediately to the decoder and cache together.
  if (range && (range[1] !== '0' || range[2])) return { response: await fetch(request) }
  const movie = await fetch(url)
  const size = Number(movie.headers.get('content-length'))
  if (
    movie.status !== 200 ||
    !movie.headers.get('Content-Type')?.startsWith('video/mp4') ||
    !size ||
    movie.headers.has('Content-Encoding')
  ) {
    return { response: range ? await fetch(request) : movie }
  }
  const write = save(cache, url, movie.clone(), cut)
    .catch(() => {})
    .finally(() => writes.delete(url))
  writes.set(url, write)
  return { response: range ? partial(movie.body, 0, size - 1, size) : movie, write }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(folder)) return
  const match = /^(landscape|portrait)\.[a-f0-9]{16}\.mp4$/.exec(req.url.slice(folder.length))
  if (!match) return
  const task = serve(req, match[1]).catch(async () => ({ response: await fetch(req) }))
  event.respondWith(task.then((result) => result.response))
  event.waitUntil(task.then((result) => result.write))
})
