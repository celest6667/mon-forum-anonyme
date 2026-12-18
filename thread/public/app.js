const zoneMessages = document.getElementById("messages");
const bandeau = document.getElementById("bandeau");

document.getElementById("lien-ecrire").href = `${location.protocol}//${location.hostname}:8080/`;

function formaterDate(dateIso) {
  const date = new Date(dateIso);
  const jour = date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  const heure = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${jour} à ${heure}`;
}

function creerMessage(message) {
  const carte = document.createElement("article");
  carte.className = "message";

  const entete = document.createElement("div");
  entete.className = "message-entete";

  const pseudo = document.createElement("span");
  pseudo.className = "message-pseudo";
  pseudo.textContent = message.pseudo;

  const date = document.createElement("time");
  date.className = "message-date";
  date.dateTime = message.cree_le;
  date.textContent = formaterDate(message.cree_le);

  const texte = document.createElement("p");
  texte.className = "message-texte";
  texte.textContent = message.texte;

  entete.append(pseudo, date);
  carte.append(entete, texte);
  return carte;
}

function creerInvitation() {
  const vide = document.createElement("div");
  vide.className = "carte vide";

  const lien = document.createElement("a");
  lien.href = document.getElementById("lien-ecrire").href;
  lien.textContent = "Sois le premier à écrire !";

  vide.append("Aucun message pour l'instant. ", lien);
  return vide;
}

let derniereListe = null;

async function chargerMessages() {
  let donnees;
  try {
    const reponse = await fetch("/api/messages");
    donnees = await reponse.json();
    if (!reponse.ok) throw new Error(donnees.erreur);
  } catch (erreur) {
    bandeau.textContent = "Le forum ne répond pas, nouvelle tentative dans quelques secondes...";
    bandeau.classList.remove("cache");
    return;
  }
  bandeau.classList.add("cache");

  const liste = JSON.stringify(donnees.messages);
  if (liste === derniereListe) return;
  derniereListe = liste;

  if (donnees.messages.length === 0) {
    zoneMessages.replaceChildren(creerInvitation());
  } else {
    zoneMessages.replaceChildren(...donnees.messages.map(creerMessage));
  }
}

chargerMessages();
setInterval(chargerMessages, 5000);
