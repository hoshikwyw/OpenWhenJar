// ============================================================
// Offline support
// ------------------------------------------------------------
// Keeps a copy of the app on the device, so the home-screen app
// opens with no signal. Registered in production only (see
// src/lib/offline.js); the dev server is never cached.
//
// Every path is relative to where the site is served from (its scope),
// so it works at a domain's root or in a folder like /repo-name/.
//
//   The page          Fresh from the network when there is one, so a
//                     new version shows up on the next open. With no
//                     signal, or none within a few seconds, the copy.
//   assets/*          Scripts, styles, fonts. Vite names them by their
//                     content, so a copy can never be out of date:
//                     served from the copy whenever there is one.
//   Everything else   Photos, voice notes, icons: from the copy when
//                     there is one, refreshed in the background.
// ============================================================

const SCOPE = self.registration.scope; // e.g. "https://host/repo-name/"
const SCOPE_PATH = new URL(SCOPE).pathname;
const ASSETS_PATH = `${SCOPE_PATH}assets/`;
// Named per scope, so two copies of the app on one host keep separate copies.
const CACHE_PREFIX = "openjar-";
const CACHE = `${CACHE_PREFIX}v1:${SCOPE_PATH}`;
const PAGE = SCOPE;
const NETWORK_TIMEOUT_MS = 3000;

// Hosts often send `Vary: Origin`, and the page asks for its scripts with an
// Origin header that the copies saved here were fetched without, so a strict
// match never found them. These are all this site's own files.
const MATCH = { ignoreVary: true };

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([PAGE, ...["manifest.webmanifest", "favicon.svg", "icon-192.png"].map((file) => SCOPE + file)]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            // Older versions of this copy only; never another app's caches.
            .filter((name) => name.startsWith(CACHE_PREFIX) && name.endsWith(`:${SCOPE_PATH}`) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// The page lists what it loaded before this worker was running (on the very
// first visit), so that first visit is enough to work offline.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache-urls") return;
  const urls = event.data.urls.filter(isCacheable);
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        urls.map(async (url) => {
          if (await cache.match(url, MATCH)) return;
          const response = await fetch(url).catch(() => null);
          if (response?.ok) await cache.put(url, response);
        }),
      ),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Only this site: the Discord webhook and anything else go straight out.
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(pageFromNetworkFirst(request));
  } else if (request.headers.has("range")) {
    event.respondWith(rangeFromCopy(request));
  } else if (url.pathname.startsWith(ASSETS_PATH)) {
    event.respondWith(copyFirst(request));
  } else {
    event.respondWith(copyThenRefresh(request, event));
  }
});

function isCacheable(url) {
  try {
    const { origin, pathname } = new URL(url, self.location.origin);
    return origin === self.location.origin && !pathname.startsWith("/@") && !pathname.includes("/src/");
  } catch {
    return false;
  }
}

/** The page: network if it answers in time, otherwise the saved copy. */
async function pageFromNetworkFirst(request) {
  const cache = await caches.open(CACHE);
  const network = fetch(request).then(async (response) => {
    if (response.ok) {
      await cache.put(PAGE, response.clone());
      pruneOldBuilds(cache, response.clone());
    }
    return response;
  });

  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS));
  const first = await Promise.race([network.catch(() => null), timeout]);
  if (first) return first;

  // Slow or no connection: the copy if there is one, else keep waiting.
  return (await cache.match(PAGE, MATCH)) ?? network;
}

/**
 * After a new version of the page arrives, drops scripts and styles from
 * older builds that it no longer uses, so copies do not pile up with each
 * update. Fonts are kept: they are shared between builds.
 */
async function pruneOldBuilds(cache, response) {
  const html = await response.text();
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    // The page links them relatively ("./assets/index-….js"), so look for
    // the part after the scope.
    const linked = html.includes(pathname.slice(SCOPE_PATH.length));
    if (pathname.startsWith(ASSETS_PATH) && /\.(js|css)$/.test(pathname) && !linked) cache.delete(request);
  }
}

async function copyFirst(request) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(request, MATCH);
  if (copy) return copy;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function copyThenRefresh(request, event) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(request, MATCH);
  const refresh = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  if (copy) {
    event.waitUntil(refresh.catch(() => {}));
    return copy;
  }
  return refresh;
}

/**
 * Audio and video ask for byte ranges (Safari insists on it), and a partial
 * answer cannot be saved. So: answer from the saved whole file when there is
 * one, cut to the range asked for; otherwise pass the request on and save the
 * whole file alongside, for next time.
 */
async function rangeFromCopy(request) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(request.url, MATCH);

  if (!copy) {
    fetch(request.url)
      .then((response) => response.ok && cache.put(request.url, response))
      .catch(() => {});
    return fetch(request);
  }

  const blob = await copy.blob();
  const match = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") ?? "");
  const start = match?.[1] ? Number(match[1]) : 0;
  const end = match?.[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  if (start >= blob.size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });

  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": copy.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${blob.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
