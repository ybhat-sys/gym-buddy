/* Gym Buddy service worker — precaches everything so the app works offline.
   Bump VERSION whenever any app file or image changes.
   Motion pilot videos (media-demos/*.mp4) are NOT precached: on first play the page posts
   {type:'cache-media', url} and the full file is stored in MEDIA_CACHE. Cached videos are served
   with proper 206 Range responses so they play offline. MEDIA_CACHE survives version cleanup. */
const VERSION = 'gym-buddy-v33';
const MEDIA_CACHE = 'gym-buddy-media-v5';
const MEDIA_RE = /\/media-demos\/[a-z0-9-]+\.mp4$/;
const FILES = ['./', 'index.html', 'motion.js', 'meals-data.js', 'meals.js', 'app.js', 'social.js', 'firebase-config.js', 'styles.css', 'manifest.json', 'fonts/oswald.woff2',
  'vendor/firebase-app.js', 'vendor/firebase-auth.js', 'vendor/firebase-firestore.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
'images/air-bike.png',
  'images/band-lateral-walk.png',
  'images/bench-press.png',
  'images/bird-dog.png',
  'images/bridge-march.png',
  'images/bulgarian-split-squat.png',
  'images/cat-cow.png',
  'images/childs-pose.png',
  'images/clamshell.png',
  'images/curved-treadmill.png',
  'images/dead-bug.png',
  'images/easy-walk.png',
  'images/face-pull.png',
  'images/figure-4-stretch.png',
  'images/glute-bridge.png',
  'images/goblet-squat.png',
  'images/goatfish-logo.png',
  'images/half-kneeling-press.png',
  'images/hip-flexor-overhead.png',
  'images/hip-flexor-stretch.png',
  'images/hip-thrust.png',
  'images/nerve-glide.png',
  'images/one-arm-row.png',
  'images/pallof-press.png',
  'images/plank.png',
  'images/quad-stretch.png',
  'images/rdl.png',
  'images/rower.png',
  'images/side-plank.png',
  'images/single-leg-bridge.png',
  'images/step-up.png',
  'images/band-pull-apart.png',
  'images/banded-glute-bridge.png',
  'images/banded-single-leg-bridge.png',
  'images/banded-squat.png',
  'images/donkey-kick.png',
  'images/fire-hydrant.png',
  'images/monster-walk.png',
  'images/side-lying-leg-raise.png',
  'images/suitcase-carry.png',
  'images/incline-push-up.png',
  'images/banded-face-pull.png',
  'images/banded-overhead-press.png',
  'images/banded-external-rotation.png',
  'images/chair-dip.png',
  'images/banded-bicep-curl.png',
  'images/banded-y-raise.png',
  'images/plank-shoulder-tap.png',
  'images/march-high-knees.png',
  'images/low-impact-skater.png',
  'images/incline-mountain-climber.png',
  'images/squat-to-reach.png',
  'images/fast-feet.png',
  'images/reverse-lunge-knee-drive.png',
  'images/speed-skater.png',
  'images/floor-mountain-climber.png',
  'images/squat-calf-raise.png',
  'images/shadow-box-squat.png'];

/* Parse a single-range "Range" header against a known size. Returns {start,end} (inclusive),
   null when there is no usable range header (serve whole file) or 'invalid' for 416. */
function parseRange(h, size) {
  if (!h) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h).trim());
  if (!m) return null; // absent, multi-range or non-bytes unit: ignore the header and serve the whole file (allowed by RFC 9110)
  if (m[1] === '' && m[2] === '') return 'invalid';
  let start, end;
  if (m[1] === '') { const n = parseInt(m[2], 10); if (!(n > 0)) return 'invalid'; start = Math.max(0, size - n); end = size - 1; }
  else { start = parseInt(m[1], 10); end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1); }
  if (!(start < size) || start > end) return 'invalid';
  return { start, end };
}

/* Build the response for a cached full-file video response + the request's Range header. */
async function mediaResponse(cached, rangeHeader) {
  const blob = await cached.blob(); const size = blob.size;
  const type = cached.headers.get('Content-Type') || 'video/mp4';
  const r = parseRange(rangeHeader, size);
  if (r === 'invalid') return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  if (!r) return new Response(blob, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
  return new Response(blob.slice(r.start, r.end + 1), { status: 206, headers: {
    'Content-Type': type, 'Content-Length': String(r.end - r.start + 1), 'Content-Range': 'bytes ' + r.start + '-' + r.end + '/' + size, 'Accept-Ranges': 'bytes' } });
}

/* Download the WHOLE video (no Range header) and store it; only a full 200 is cached. */
async function cacheMedia(url) {
  const u = new URL(url, self.location.href);
  if (u.origin !== self.location.origin || !MEDIA_RE.test(u.pathname)) return false;
  const c = await caches.open(MEDIA_CACHE);
  if (await c.match(u.pathname)) return true;
  const r = await fetch(u.href, { cache: 'no-store' });
  if (!r || r.status !== 200) return false;
  await c.put(u.pathname, r);
  return true;
}

async function handleMedia(req) {
  const c = await caches.open(MEDIA_CACHE);
  const hit = await c.match(new URL(req.url).pathname);
  if (hit) return mediaResponse(hit, req.headers.get('range'));
  return fetch(req); // not cached yet: plain network (206s are passed through, never cached)
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== MEDIA_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  const d = e.data;
  if (d && d.type === 'cache-media' && typeof d.url === 'string') e.waitUntil(cacheMedia(d.url).catch(() => false));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Firebase / Google traffic goes straight to the network
  if (MEDIA_RE.test(url.pathname)) { e.respondWith(handleMedia(e.request).catch(() => Response.error())); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r && r.status === 200) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : undefined)));
});
if (typeof module !== 'undefined' && module.exports) module.exports = { parseRange, mediaResponse, cacheMedia, handleMedia, VERSION, MEDIA_CACHE, FILES };
