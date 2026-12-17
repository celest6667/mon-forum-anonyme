// Page d'écriture : compteur de caractères et envoi des messages

const LIMITE = 500;

const champTexte = document.getElementById("texte");
const compteur = document.getElementById("compteur");

// Le lien "Lire le forum" pointe vers le port 80 de la même machine
document.getElementById("lien-lire").href = `${location.protocol}//${location.hostname}/`;

// Compteur "120 / 500", en rouge au-delà de la limite
function mettreAJourCompteur() {
  const longueur = champTexte.value.length;
  compteur.textContent = `${longueur} / ${LIMITE}`;
  compteur.classList.toggle("trop", longueur > LIMITE);
}

champTexte.addEventListener("input", mettreAJourCompteur);
mettreAJourCompteur();

const formulaire = document.getElementById("formulaire");
const champPseudo = document.getElementById("pseudo");
const bouton = document.getElementById("envoyer");
const bandeau = document.getElementById("bandeau");

// Le navigateur garde ses pseudos réservés et leur clé secrète
// (ex. { "léo": "a3f9..." }), ainsi que le dernier pseudo utilisé.
function lireCles() {
  try {
    return JSON.parse(localStorage.getItem("forum-cles")) || {};
  } catch {
    return {};
  }
}

function enregistrerCle(pseudo, cle) {
  const cles = lireCles();
  cles[pseudo.toLowerCase()] = cle;
  localStorage.setItem("forum-cles", JSON.stringify(cles));
}

// On préremplit le pseudo utilisé la dernière fois
champPseudo.value = localStorage.getItem("forum-pseudo") || "";

// Affiche un bandeau vert (succès) ou rouge (erreur)
function afficherBandeau(type, contenu) {
  bandeau.className = `bandeau ${type}`;
  bandeau.replaceChildren(...contenu);
}

function cacherBandeau() {
  bandeau.className = "bandeau cache";
}

formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();
  cacherBandeau();

  // Vérifications rapides avant l'envoi (l'API les refait de son côté)
  const pseudo = champPseudo.value.trim();
  const texte = champTexte.value.trim();
  if (pseudo.length < 3 || pseudo.length > 20) {
    afficherBandeau("erreur", ["Ton pseudo doit faire entre 3 et 20 caractères"]);
    return;
  }
  if (texte.length === 0) {
    afficherBandeau("erreur", ["Écris quelque chose avant d'envoyer"]);
    return;
  }
  if (texte.length > LIMITE) {
    afficherBandeau("erreur", [`Ton message dépasse ${LIMITE} caractères`]);
    return;
  }

  bouton.disabled = true;

  try {
    const reponse = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pseudo: champPseudo.value,
        texte: champTexte.value,
        cle: lireCles()[champPseudo.value.trim().toLowerCase()],
      }),
    });
    const donnees = await reponse.json();

    if (!reponse.ok) {
      afficherBandeau("erreur", [donnees.erreur]);
      return;
    }

    // Première utilisation du pseudo : on garde la clé qui le réserve
    if (donnees.cle) {
      enregistrerCle(donnees.message.pseudo, donnees.cle);
    }
    localStorage.setItem("forum-pseudo", donnees.message.pseudo);

    // Succès : bandeau vert, lien vers le forum, et on vide le message
    const lien = document.createElement("a");
    lien.href = document.getElementById("lien-lire").href;
    lien.textContent = "Voir le forum";
    afficherBandeau("succes", ["Message publié ! ", lien]);
    champTexte.value = "";
    mettreAJourCompteur();
  } catch (erreur) {
    afficherBandeau("erreur", ["Le forum ne répond pas, réessaie dans un instant"]);
  } finally {
    bouton.disabled = false;
  }
});
