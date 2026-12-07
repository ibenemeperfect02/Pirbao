// ==================== PIRBAO - sw.js ====================
// Service worker : réseau d'abord, cache en secours (hors ligne). L'API n'est jamais mise en cache.
var NOM_CACHE = "pirbao-v1";

self.addEventListener("install", function(evenement) {
  self.skipWaiting();
});

self.addEventListener("activate", function(evenement) {
  evenement.waitUntil(
    caches.keys().then(function(noms) {
      return Promise.all(noms.filter(function(n) { return n !== NOM_CACHE; }).map(function(n) { return caches.delete(n); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(evenement) {
  var requete = evenement.request;
  if (requete.method !== "GET") return;
  var url = new URL(requete.url);
  if (url.origin !== self.location.origin) return;

  evenement.respondWith(
    fetch(requete).then(function(reponse) {
      if (reponse && reponse.status === 200) {
        var copie = reponse.clone();
        caches.open(NOM_CACHE).then(function(cache) { cache.put(requete, copie); });
      }
      return reponse;
    }).catch(function() {
      return caches.match(requete);
    })
  );
});
