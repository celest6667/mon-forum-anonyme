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
