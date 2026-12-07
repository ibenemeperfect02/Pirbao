// ==================== PIRBAO - api.js ====================
// Remplace google.script.run par des appels fetch vers l'API Apps Script

var PIRBAO_API_URL = "https://script.google.com/macros/s/AKfycbwOu5rEkeJvDh6Q2Dt2TKapwpwzDcrvgtOGMd1wkdyQ2thrA5if3_7c2HJdfqsMjxla3g/exec";

function pirbaoAppelerApi(nomFonction, args, surSucces, surEchec) {
  fetch(PIRBAO_API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ fn: nomFonction, args: args }),
    redirect: "follow"
  })
    .then(function(reponse) { return reponse.json(); })
    .then(function(json) {
      if (json.ok) {
        if (surSucces) surSucces(json.data);
      } else {
        if (surEchec) surEchec({ message: json.erreur || "Erreur inconnue" });
      }
    })
    .catch(function(erreur) {
      if (surEchec) surEchec({ message: erreur.message || "Erreur réseau" });
    });
}

function pirbaoCreerRunner(surSucces, surEchec) {
  return new Proxy({}, {
    get: function(cible, nom) {
      if (typeof nom !== "string") return undefined;
      if (nom === "withSuccessHandler") {
        return function(fn) { return pirbaoCreerRunner(fn, surEchec); };
      }
      if (nom === "withFailureHandler") {
        return function(fn) { return pirbaoCreerRunner(surSucces, fn); };
      }
      return function() {
        var args = Array.prototype.slice.call(arguments);
        pirbaoAppelerApi(nom, args, surSucces, surEchec);
      };
    }
  });
}

window.google = { script: { run: pirbaoCreerRunner(null, null) } };
