/* Gym Buddy — local motion pilot (hip-thrust, dead-bug, goblet-squat).
   Pure helpers + a small DOM controller. Loaded before app.js; exposes window.GBMotion.
   Also usable from Node (module.exports) so motion-test.js can exercise the pure parts. */
(function (root) {
'use strict';

var PILOT = ['band-lateral-walk', 'band-pull-apart', 'banded-bicep-curl', 'banded-external-rotation', 'banded-face-pull', 'banded-glute-bridge', 'banded-overhead-press', 'banded-single-leg-bridge', 'banded-squat', 'banded-y-raise', 'bench-press', 'bird-dog', 'bridge-march', 'bulgarian-split-squat', 'cat-cow', 'chair-dip', 'clamshell', 'dead-bug', 'donkey-kick', 'face-pull', 'fire-hydrant', 'glute-bridge', 'goblet-squat', 'half-kneeling-press', 'hip-thrust', 'incline-mountain-climber', 'incline-push-up', 'low-impact-skater', 'march-high-knees', 'monster-walk', 'nerve-glide', 'one-arm-row', 'pallof-press', 'plank-shoulder-tap', 'rdl', 'side-lying-leg-raise', 'single-leg-bridge', 'squat-to-reach', 'step-up', 'suitcase-carry', 'fast-feet', 'reverse-lunge-knee-drive', 'speed-skater', 'floor-mountain-climber', 'squat-calf-raise', 'shadow-box-squat'];
var PAUSE_LABEL = 'Pause animation', PLAY_LABEL = 'Play animation';

function hasVideo(id) { return PILOT.indexOf(id) >= 0; }
function videoSrc(id) { return 'media-demos/' + id + '.mp4'; }
function posterSrc(id) { return 'images/' + id + '.png'; }
function escA(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

function reducedMotion() {
  try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}

/* <video> markup. When reduced is true the movie is NOT referenced by src (so nothing is fetched or played):
   the poster still shows and the toggle can opt in later (data-src is promoted to src on first user play). */
function videoHTML(id, alt, cls, reduced) {
  var attrs = reduced
    ? 'data-src="' + videoSrc(id) + '" preload="none" muted loop playsinline'
    : 'src="' + videoSrc(id) + '" autoplay muted loop playsinline preload="metadata"';
  return '<video class="' + escA(cls || '') + '" ' + attrs + ' poster="' + posterSrc(id) + '" data-mv="' + escA(id) + '"' +
    ' data-alt="' + escA(alt) + '" aria-label="' + escA(alt) + '" disablepictureinpicture></video>';
}
function toggleHTML(name, reduced) {
  return '<button type="button" class="mv-toggle" data-mv-toggle aria-pressed="' + (reduced ? 'false' : 'true') + '" aria-label="' +
    (reduced ? PLAY_LABEL : PAUSE_LABEL) + ' for ' + escA(name) + '" data-name="' + escA(name) + '">' + (reduced ? '▶' : '❚❚') + '</button>';
}
/* Card thumbnail: the zoom button stays a plain button; the toggle is its sibling (no nested buttons). */
function thumbHTML(id, name, reduced) {
  return '<span class="mvwrap"><button class="thumb" data-zoom="' + escA(id) + '" aria-label="Enlarge picture of ' + escA(name) + '">' +
    videoHTML(id, name + ' form', '', reduced) + '</button>' + toggleHTML(name, reduced) + '</span>';
}
function libHTML(id, name, reduced) {
  return '<span class="mvwrap lib">' + videoHTML(id, name + ' form', 'lib-img', reduced).replace('<video ', '<video data-zoom="' + escA(id) + '" ') + toggleHTML(name, reduced) + '</span>';
}
function zoomHTML(id, name, reduced) {
  return '<span class="mvwrap zoomv">' + videoHTML(id, name, '', reduced) + toggleHTML(name, reduced) + '</span>';
}

/* ---- DOM controller (browser only) ---- */
var doc = root.document, io = null, askedCache = {}, mql = null;

function wrapOf(v) { return v.parentNode && v.parentNode.classList && v.parentNode.classList.contains('mvwrap') ? v.parentNode : (v.closest ? v.closest('.mvwrap') : null); }
function toggleOf(v) { var w = wrapOf(v); return w ? w.querySelector('[data-mv-toggle]') : null; }

function syncToggle(v) {
  var b = toggleOf(v); if (!b) return;
  var playing = !v.paused && !v.ended;
  b.textContent = playing ? '❚❚' : '▶';
  b.setAttribute('aria-pressed', playing ? 'true' : 'false');
  b.setAttribute('aria-label', (playing ? PAUSE_LABEL : PLAY_LABEL) + ' for ' + (b.getAttribute('data-name') || ''));
}

/* Replace a broken <video> with its still image and drop the toggle. */
function fallbackToStill(v) {
  if (!v.parentNode) return;
  var img = doc.createElement('img');
  img.src = v.getAttribute('poster') || posterSrc(v.getAttribute('data-mv'));
  img.alt = v.getAttribute('data-alt') || '';
  img.className = v.className;
  var z = v.getAttribute('data-zoom'); if (z) img.setAttribute('data-zoom', z);
  var b = toggleOf(v);
  if (io) io.unobserve(v);
  v.parentNode.replaceChild(img, v);
  if (b && b.parentNode) b.parentNode.removeChild(b);
}

function ensureSrc(v) {
  if (!v.getAttribute('src') && v.getAttribute('data-src')) { v.setAttribute('src', v.getAttribute('data-src')); v.preload = 'metadata'; try { v.load(); } catch (e) {} }
}

/* Should this video be running right now? */
function wanted(v) {
  return !!v.getAttribute('src') && v.getAttribute('data-userpaused') !== '1' && !v.__gbFar && !reducedMotion() && !(doc && doc.hidden);
}
/* Idempotent nudge: safe to call from any event that might let a stalled or refused autoplay start. */
function kick(v) { if (v.isConnected !== false && v.paused && wanted(v)) tryPlay(v); }
function kickAll() { Array.prototype.forEach.call(doc.querySelectorAll('video[data-mv]'), kick); }

/* Autoplay refused (data saver, battery saver, browser setting): big tap target over the picture. */
function showTap(v) {
  var w = wrapOf(v); if (!w || w.querySelector('[data-mv-tap]')) return;
  var b = doc.createElement('button');
  b.type = 'button'; b.className = 'mv-tap'; b.setAttribute('data-mv-tap', ''); b.setAttribute('aria-label', 'Tap to play animation');
  b.innerHTML = '<span>▶ Tap to play</span>';
  w.appendChild(b);
}
function hideTap(v) { var w = wrapOf(v), b = w && w.querySelector('[data-mv-tap]'); if (b) w.removeChild(b); }

/* A media error can be transient (the service worker switching a clip from network to cache mid-stream):
   reload once before giving up and showing the still. */
function recover(v) {
  if (v.__gbRetried || !v.getAttribute('src')) { fallbackToStill(v); return; }
  v.__gbRetried = true;
  try { v.load(); } catch (e) {}
  kick(v);
}

/* play() that tolerates rejected autoplay (offer tap-to-play) and real failures (fall back to still). */
function tryPlay(v) {
  var p;
  v.muted = true; // autoplay policy looks at the property, not just the attribute
  try { p = v.play(); } catch (e) { p = null; }
  if (p && p.catch) p.catch(function (err) {
    if (err && err.name === 'NotAllowedError') { syncToggle(v); showTap(v); return; }
    if (err && err.name === 'AbortError') { syncToggle(v); return; } // interrupted by a pause/seek/reload; not a failure
    if (v.error || v.__gbRetried) return; // the 'error' listener handles it (and may already be reloading)
    fallbackToStill(v);
  });
}

function bind(v) {
  if (v.__gbBound) return; v.__gbBound = true;
  v.muted = true; v.defaultMuted = true; v.playsInline = true; // set as properties: innerHTML attributes are not always enough
  v.addEventListener('error', function () { recover(v); });
  v.addEventListener('loadeddata', function () { kick(v); });
  v.addEventListener('canplay', function () { kick(v); });
  v.addEventListener('play', function () { syncToggle(v); });
  v.addEventListener('pause', function () { syncToggle(v); });
  v.addEventListener('playing', function () { v.__gbRetried = false; hideTap(v); syncToggle(v); cacheOnce(v.getAttribute('data-mv')); });
  syncToggle(v);
}

/* First successful play: ask the service worker to store the FULL file so Range requests work offline. */
function cacheOnce(id) {
  if (!id || askedCache[id]) return;
  try {
    var c = root.navigator && root.navigator.connection; if (c && c.saveData) return;
    if (!(root.navigator && root.navigator.serviceWorker)) return;
    askedCache[id] = true;
    root.navigator.serviceWorker.ready.then(function (reg) {
      var sw = reg.active || (root.navigator.serviceWorker.controller); if (sw) sw.postMessage({ type: 'cache-media', url: videoSrc(id) });
    }).catch(function () { askedCache[id] = false; });
  } catch (e) { askedCache[id] = false; }
}

/* Offscreen pausing only matters when there are many videos (Library). With a handful, keep them all
   running: pausing offscreen ones raced with autoplay and left a clip stuck at 0s. */
var MANY = 24; // a workout day has fewer than this (Travel · Upper has 15)
function onIntersect(entries) {
  var many = doc.querySelectorAll('video[data-mv]').length > MANY;
  entries.forEach(function (en) {
    var v = en.target; if (!v.isConnected) return;
    v.__gbFar = many && !en.isIntersecting;
    if (v.__gbFar) { if (!v.paused) v.pause(); } else kick(v);
  });
}

/* Call after any render that may contain demo videos. */
function scan(scope) {
  scope = scope || doc; if (!scope.querySelectorAll) return;
  var vids = Array.prototype.slice.call(scope.querySelectorAll('video[data-mv]'));
  var red = reducedMotion();
  vids.forEach(function (v) {
    bind(v);
    if (red && v.getAttribute('src') && !v.paused) { v.setAttribute('data-userpaused', '1'); v.pause(); }
    else kick(v);
  });
  if (io) { // re-observe only what is in the document so replaced (detached) videos are not retained
    io.disconnect();
    Array.prototype.forEach.call(doc.querySelectorAll('video[data-mv]'), function (v) { io.observe(v); });
  }
}

function onToggle(b) {
  var w = b.closest('.mvwrap'), v = w && w.querySelector('video[data-mv]'); if (!v) return;
  if (!v.paused && !v.ended) { v.setAttribute('data-userpaused', '1'); v.pause(); }
  else { v.removeAttribute('data-userpaused'); v.__gbFar = false; ensureSrc(v); tryPlay(v); }
}

function onMotionPref() {
  var vids = doc.querySelectorAll('video[data-mv]');
  Array.prototype.forEach.call(vids, function (v) {
    if (reducedMotion()) { v.setAttribute('data-userpaused', '1'); v.pause(); }
    else if (v.getAttribute('data-userpaused') === '1' && v.getAttribute('src')) { /* stay paused until the user opts in */ }
  });
}

function init() {
  if (!doc || !doc.addEventListener) return;
  if ('IntersectionObserver' in root) io = new root.IntersectionObserver(onIntersect, { rootMargin: '200px 0px', threshold: 0 });
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mv-toggle],[data-mv-tap]');
    if (b) { e.preventDefault(); onToggle(b); } else kickAll(); // any tap is a user gesture: retry refused autoplay
  });
  doc.addEventListener('touchend', function (e) { if (!(e.target.closest && e.target.closest('.mvwrap'))) kickAll(); }, { passive: true });
  if (root.addEventListener) { root.addEventListener('pageshow', kickAll); root.addEventListener('focus', kickAll); }
  try { mql = root.matchMedia('(prefers-reduced-motion: reduce)'); (mql.addEventListener ? mql.addEventListener('change', onMotionPref) : mql.addListener && mql.addListener(onMotionPref)); } catch (e) {}
  // tab hidden → pause everything; visible again → resume
  doc.addEventListener('visibilitychange', function () {
    if (!doc.hidden) { kickAll(); return; }
    Array.prototype.forEach.call(doc.querySelectorAll('video[data-mv]'), function (v) { if (!v.paused) v.pause(); });
  });
}

var api = { PILOT: PILOT, hasVideo: hasVideo, videoSrc: videoSrc, posterSrc: posterSrc, reducedMotion: reducedMotion,
  videoHTML: videoHTML, toggleHTML: toggleHTML, thumbHTML: thumbHTML, libHTML: libHTML, zoomHTML: zoomHTML,
  scan: scan, init: init, _syncToggle: syncToggle, _fallbackToStill: fallbackToStill };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
root.GBMotion = api;
if (doc && doc.readyState) init();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
