// ==================== PIRBAO - loader.js ====================
var VERSION_APP = "2";

var FICHIERS_HTML = [
  "aac_style.html",
  "aad_style_publication.html",
  "aae_style_profil.html",
  "aaf_style_messages_carte.html",
  "aai_style_parrainage.html",
  "aac_ecrans_recherche.html",
  "aad_ecrans_publication.html",
  "aae_ecrans_profil.html",
  "aaf_ecrans_messages_carte.html",
  "aai_ecrans_parrainage.html",
  "aad_modales.html",
  "aah_traduction.html"
];

var FICHIERS_SCRIPTS = [
  "aag_script.html",
  "aad_script_publication.html",
  "aae_script_profil.html",
  "aaf_script_messages_carte.html",
  "aai_script_parrainage.html"
];

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() {
    navigator.serviceWorker.register("sw.js").catch(function() {});
  });
}

function chargerScriptExterne(src) {
  return new Promise(function(resolve, reject) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = function() { reject(new Error("Impossible de charger " + src)); };
    document.body.appendChild(s);
  });
}

function recupererTexte(nomFichier) {
  return fetch(nomFichier + "?v=" + VERSION_APP).then(function(reponse) {
    if (!reponse.ok) throw new Error(nomFichier + " introuvable (" + reponse.status + ")");
    return reponse.text();
  });
}

function copieScript(ancien) {
  var s = document.createElement("script");
  s.textContent = ancien.textContent;
  return s;
}

function injecter(texte) {
  // Dans l'app, la connexion, la langue et les badges restent mémorisés même après fermeture
  texte = texte.replace(/sessionStorage/g, "localStorage");
  var conteneur = document.createElement("div");
  conteneur.innerHTML = texte;
  var noeuds = Array.prototype.slice.call(conteneur.childNodes);
  noeuds.forEach(function(n) {
    if (n.nodeName === "SCRIPT") {
      document.body.appendChild(copieScript(n));
    } else {
      document.body.appendChild(n);
      if (n.querySelectorAll) {
        n.querySelectorAll("script").forEach(function(s) {
          s.parentNode.replaceChild(copieScript(s), s);
        });
      }
    }
  });
}

function demarrerPirbao() {
  var tous = FICHIERS_HTML.concat(FICHIERS_SCRIPTS);

  chargerScriptExterne("api.js?v=" + VERSION_APP)
    .then(function() { return chargerScriptExterne("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"); })
    .then(function() { return Promise.all(tous.map(recupererTexte)); })
    .then(function(textes) {
      textes.forEach(function(texte) { injecter(texte); });
      document.getElementById("bottom-nav").style.display = "flex";
      var splash = document.getElementById("ecran-demarrage");
      if (splash) splash.parentNode.removeChild(splash);
    })
    .catch(function(erreur) {
      document.getElementById("spinner-demarrage").style.display = "none";
      document.getElementById("message-demarrage").innerText = "Erreur de chargement : " + erreur.message;
    });
}

demarrerPirbao();
