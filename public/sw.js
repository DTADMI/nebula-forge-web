/*
 * Service worker du site : installabilite et lecture hors ligne du squelette.
 *
 * Regles tenues ici, et pourquoi :
 * - une navigation est servie PAR LE RESEAU d'abord, puis par le cache : un site
 *   qui sert une page figee en premier montre du contenu perime, ce qui est pire
 *   que pas de hors-ligne du tout ;
 * - seules les ressources de meme origine sont mises en cache : une requete
 *   tierce (analytique, police distante) ne doit pas se retrouver sur le disque
 *   ni etre servie depuis un cache qu'on ne controle pas ;
 * - la version du cache est nommee : une mise a jour remplace l'ancienne au lieu
 *   de laisser deux coquilles coexister.
 */
const CACHE = "nf-shell-v1";
const PRECACHE = ["/", "/manifest.webmanifest", "/favicon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE);
          cache.put(request, response.clone());
          return response;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match("/");
          if (shell) return shell;
          return new Response("Hors ligne", {
            status: 503,
            headers: { "content-type": "text/plain; charset=utf-8" },
          });
        }
      })(),
    );
    return;
  }

  const cacheable =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/audio");

  if (!cacheable) return;

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        cache.put(request, response.clone());
      }
      return response;
    })(),
  );
});
