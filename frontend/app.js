"use strict";

/* ---------- Configuration des profils ---------- */
const PROFILS = [
  { id: "etudiant", nom: "Étudiant", but: "Réviser vite", k: 5, forme: "points clés",
    icone: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6" },
  { id: "chercheur", nom: "Chercheur", but: "Comparer les sources", k: 8, forme: "groupées par document",
    icone: "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.5 14.5L21 21" },
  { id: "enseignant", nom: "Enseignant", but: "Préparer un cours", k: 6, forme: "en plan numéroté",
    icone: "M3 4h18v12H3zM12 16v5M8 21h8M7 8h10M7 12h6" },
  { id: "professionnel", nom: "Professionnel", but: "Décider vite", k: 3, forme: "en synthèse courte",
    icone: "M3 8h18v12H3zM9 8V4h6v4M3 13h18" },
];

const $ = (selecteur) => document.querySelector(selecteur);
let compteur = 0;      // sert à créer des identifiants doc1, doc2…
let resultat = null;   // dernier résumé : { profil, docs, phrases }

/* Crée un élément ; le texte passe toujours par textContent. */
function creer(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte !== undefined) el.textContent = texte;
  return el;
}

/* ---------- Profils ---------- */
function creerIcone(trace) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const chemin = document.createElementNS(ns, "path");
  const attributs = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    "stroke-width": "1.6", "stroke-linejoin": "round", "aria-hidden": "true" };
  Object.entries(attributs).forEach(([nom, valeur]) => svg.setAttribute(nom, valeur));
  chemin.setAttribute("d", trace);
  svg.append(chemin);
  return svg;
}

function afficherProfils() {
  PROFILS.forEach((profil, i) => {
    const carte = creer("label", "profil");
    const radio = creer("input");
    Object.assign(radio, { type: "radio", name: "profil", value: profil.id, checked: i === 0 });
    const contenu = creer("span");
    contenu.append(creerIcone(profil.icone), creer("strong", "", profil.nom),
      creer("span", "", profil.but), creer("small", "", `${profil.k} phrases, ${profil.forme}`));
    carte.append(radio, contenu);
    $("#profils").append(carte);
  });
}

const profilChoisi = () => PROFILS.find((p) => p.id === $('input[name="profil"]:checked').value);

/* ---------- Documents ---------- */
function creerChamp(libelle, champ, classe) {
  const label = creer("label", "", libelle);
  champ.classList.add(classe);
  label.append(champ);
  return label;
}

function ajouterDocument(nom = "", texte = "") {
  compteur += 1;
  const bloc = creer("div", "document");
  bloc.dataset.id = `doc${compteur}`;

  const champNom = creer("input");
  champNom.type = "text";
  champNom.value = nom || `Document ${compteur}`;
  const langue = creer("select");
  langue.append(new Option("Français", "fr"), new Option("Anglais", "en"));
  const zone = creer("textarea");
  zone.value = texte;

  const retirer = creer("button", "bouton secondaire", "Retirer");
  retirer.type = "button";
  retirer.addEventListener("click", () => {
    bloc.remove();
    $("#ajouter").focus();
  });

  const reglages = creer("div", "reglages");
  reglages.append(creerChamp("Nom", champNom, "nom"), creerChamp("Langue", langue, "langue"), retirer);
  bloc.append(reglages, creerChamp("Texte", zone, "texte"));
  $("#documents").append(bloc);
}

/* Lit un fichier en UTF-8, ou en Windows-1252 (anciens fichiers accentués). */
async function lireTexte(fichier) {
  const octets = await fichier.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder("windows-1252").decode(octets);
  }
}

/* ---------- Lecture des PDF (PDF.js, chargé au premier besoin) ---------- */
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";

/* Recompose les paragraphes : un PDF coupe les phrases à chaque ligne visuelle. */
function assemblerPage(elements) {
  let texte = "", y = null, taille = 0;
  for (const { str, transform, height } of elements) {
    if (!str?.trim()) {
      if (str && texte && !texte.endsWith(" ")) texte += " ";
      continue;
    }
    const nouvelleLigne = y !== null && Math.abs(transform[5] - y) > height * 0.5;
    if (nouvelleLigne) {
      const paragraphe = Math.abs(transform[5] - y) > height * 1.8 || Math.abs(height - taille) > 1;
      texte = texte.trimEnd();
      if (paragraphe) texte += "\n";
      else if (!texte.endsWith("-")) texte += " ";
    }
    texte += str;
    y = transform[5];
    taille = height;
  }
  return texte.trim();
}

/* Les pages sont séparées par un saut de page (\f) pour retrouver leur numéro. */
async function lirePdf(fichier) {
  const pdfjs = await import(PDFJS + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: await fichier.arrayBuffer() }).promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n += 1) {
    const page = await pdf.getPage(n);
    pages.push(assemblerPage((await page.getTextContent()).items));
  }
  await pdf.destroy();
  return pages.join("\n\f\n");
}

async function importerFichiers(evenement) {
  effacerErreur();
  const champ = evenement.target;
  for (const fichier of champ.files) {
    const nom = fichier.name.toLowerCase();
    const estPdf = nom.endsWith(".pdf");
    if (!estPdf && !nom.endsWith(".txt")) {
      afficherErreur(`« ${fichier.name} » n’est ni un fichier .txt ni un fichier .pdf.`);
      continue;
    }
    try {
      $("#resumer").disabled = true;
      $("#etat").textContent = `Lecture de « ${fichier.name} »…`;
      const texte = estPdf ? await lirePdf(fichier) : await lireTexte(fichier);
      if (!texte.trim()) {
        afficherErreur(`Aucun texte trouvé dans « ${fichier.name} » (un PDF scanné n’est pas lisible).`);
        continue;
      }
      retirerDocumentsVides();
      ajouterDocument(fichier.name.replace(/\.(txt|pdf)$/i, ""), texte);
    } catch {
      afficherErreur(`Impossible de lire « ${fichier.name} ».`);
    }
  }
  $("#resumer").disabled = false;
  $("#etat").textContent = "";
  champ.value = ""; // permet de réimporter le même fichier
}

function retirerDocumentsVides() {
  document.querySelectorAll(".document").forEach((bloc) => {
    if (!bloc.querySelector(".texte").value.trim()) bloc.remove();
  });
}

/* Copie l’état des champs, en ignorant les documents vides. */
function lireDocuments() {
  return [...document.querySelectorAll(".document")]
    .map((bloc) => ({
      id: bloc.dataset.id,
      nom: bloc.querySelector(".nom").value.trim() || bloc.dataset.id,
      lang: bloc.querySelector(".langue").value,
      texte: bloc.querySelector(".texte").value,
    }))
    .filter((doc) => doc.texte.trim());
}

/* ---------- Découpage en phrases ---------- */
/* Chaque ligne est découpée séparément pour ne pas coller un titre à la suite.
   « debut » et « fin » servent au surlignage et ne sont pas envoyés à l’API. */
function decouper(doc) {
  const segmenteur = new Intl.Segmenter(doc.lang, { granularity: "sentence" });
  const phrases = [];
  for (const ligne of doc.texte.matchAll(/[^\r\n]+/g)) {
    for (const { segment, index } of segmenteur.segment(ligne[0])) {
      const text = segment.trim();
      if (!text) continue;
      const debut = ligne.index + index + segment.indexOf(text);
      const page = doc.texte.slice(0, debut).split("\f").length;
      phrases.push({ text, page, debut, fin: debut + text.length, position: phrases.length });
    }
  }
  doc.phrases = phrases;
  return phrases.map(({ text, page, position }) =>
    ({ text, doc_id: doc.id, page, position, lang: doc.lang, score: 0.5 }));
}

/* ---------- Appel à l’API ---------- */
async function demanderResume(k, sentences) {
  let reponse;
  try {
    reponse = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ k, sentences }),
    });
  } catch {
    throw new Error("Serveur injoignable. Vérifiez qu’il est démarré, puis réessayez.");
  }
  if (!reponse.ok) {
    const cause = reponse.status === 422 ? "Les données envoyées ont été refusées"
      : "Le serveur n’a pas pu produire le résumé";
    throw new Error(`${cause} (erreur ${reponse.status}).`);
  }
  const donnees = await reponse.json().catch(() => null);
  if (!Array.isArray(donnees)) throw new Error("La réponse du serveur est illisible.");
  return donnees;
}

async function resumer() {
  effacerErreur();
  const docs = lireDocuments();
  if (!docs.length) return afficherErreur("Ajoutez au moins un document contenant du texte.");
  if (!window.Intl?.Segmenter) {
    return afficherErreur("Ce navigateur ne sait pas découper les phrases. Mettez-le à jour.");
  }
  const profil = profilChoisi();
  chargement(true);
  try {
    const sentences = docs.flatMap(decouper);
    const phrases = await demanderResume(profil.k, sentences);
    // Ne garde que les phrases dont la source existe réellement.
    const valides = phrases.filter((p) => trouverSource(docs, p));
    if (!valides.length) throw new Error("Le serveur n’a renvoyé aucune phrase exploitable.");
    resultat = { profil, docs, phrases: valides };
    afficherResultat();
  } catch (erreur) {
    afficherErreur(erreur.message);
  } finally {
    chargement(false);
  }
}

/* ---------- Messages ---------- */
function chargement(actif) {
  const bouton = $("#resumer");
  bouton.disabled = actif;
  bouton.classList.toggle("charge", actif);
  bouton.textContent = actif ? "Résumé en cours" : "Résumer";
  $("#etat").textContent = actif ? "Analyse de vos documents…" : "";
}

function afficherErreur(message) {
  const zone = $("#erreur");
  zone.textContent = message;
  zone.hidden = false;
}

function effacerErreur() {
  $("#erreur").hidden = true;
}

/* ---------- Affichage du résultat ---------- */
const trouverDoc = (docs, p) => docs.find((d) => d.id === p?.doc_id);
const trouverSource = (docs, p) => trouverDoc(docs, p)?.phrases[p.position];
function citation(p) {
  const doc = trouverDoc(resultat.docs, p);
  const { page } = trouverSource(resultat.docs, p);
  const repere = doc.texte.includes("\f") ? `, page ${page}` : "";
  return `${doc.nom}${repere}, phrase ${p.position + 1}`;
}

function creerPhrase(p) {
  const bouton = creer("button", "phrase", p.text);
  bouton.type = "button";
  bouton.append(creer("span", "source", citation(p)));
  bouton.addEventListener("click", () => surligner(p));
  return bouton;
}

function creerListe(balise, phrases) {
  const liste = creer(balise);
  phrases.forEach((p) => {
    const item = creer("li");
    item.append(creerPhrase(p));
    liste.append(item);
  });
  return liste;
}

/* Phrases regroupées par document, dans l’ordre du texte. */
function grouper() {
  return resultat.docs
    .map((doc) => ({ doc, phrases: resultat.phrases
      .filter((p) => p.doc_id === doc.id)
      .sort((a, b) => a.position - b.position) }))
    .filter((groupe) => groupe.phrases.length);
}

function afficherResume() {
  const zone = creer("div");
  const { profil, phrases } = resultat;
  if (profil.id === "etudiant") zone.append(creerListe("ul", phrases));
  if (profil.id === "enseignant") zone.append(creerListe("ol", phrases));
  if (profil.id === "chercheur") {
    grouper().forEach((g) => zone.append(creer("h3", "", g.doc.nom), creerListe("ul", g.phrases)));
  }
  if (profil.id === "professionnel") {
    phrases.forEach((p) => {
      const paragraphe = creer("p");
      paragraphe.append(creerPhrase(p));
      zone.append(paragraphe);
    });
  }
  $("#resume").replaceChildren(zone);
}

/* Reconstitue chaque texte, avec un repère autour de chaque phrase. */
function afficherOriginaux() {
  const cartes = resultat.docs.map((doc) => {
    const carte = creer("article", "original");
    const texte = creer("p");
    texte.lang = doc.lang;
    let curseur = 0;
    doc.phrases.forEach((phrase) => {
      const repere = creer("span", "", phrase.text);
      repere.id = `${doc.id}-${phrase.position}`;
      repere.tabIndex = -1;
      texte.append(doc.texte.slice(curseur, phrase.debut), repere);
      curseur = phrase.fin;
    });
    texte.append(doc.texte.slice(curseur));
    carte.append(creer("h4", "", doc.nom), texte);
    return carte;
  });
  $("#originaux").replaceChildren(...cartes);
}

function afficherResultat() {
  afficherResume();
  afficherOriginaux();
  $("#retour").textContent = "";
  $("#resultat").hidden = false;
  $("#titre-resultat").focus();
}

function surligner(p) {
  document.querySelector(".surligne")?.classList.remove("surligne");
  const repere = document.getElementById(`${p.doc_id}-${p.position}`);
  repere.classList.add("surligne");
  repere.focus({ preventScroll: true });
  repere.scrollIntoView({ block: "center" });
}

/* ---------- Copie et téléchargement ---------- */
/* Version texte, présentée comme à l’écran. */
function enTexte() {
  const { profil, phrases } = resultat;
  const ligne = (p, prefixe = "") => `${prefixe}${p.text} [${citation(p)}]`;
  if (profil.id === "chercheur") {
    return grouper().map((g) =>
      [g.doc.nom, ...g.phrases.map((p) => ligne(p, "- "))].join("\n")).join("\n\n");
  }
  const prefixes = { etudiant: () => "- ", enseignant: (i) => `${i + 1}. `, professionnel: () => "" };
  return phrases.map((p, i) => ligne(p, prefixes[profil.id](i))).join("\n");
}

async function copier() {
  try {
    await navigator.clipboard.writeText(enTexte());
    $("#retour").textContent = "Résumé copié.";
  } catch {
    $("#retour").textContent = "Copie impossible dans ce navigateur. Utilisez le téléchargement.";
  }
}

function telecharger() {
  const url = URL.createObjectURL(new Blob([enTexte()], { type: "text/plain;charset=utf-8" }));
  const lien = creer("a");
  lien.href = url;
  lien.download = "resume-sumray.txt";
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Démarrage ---------- */
afficherProfils();
ajouterDocument();
$("#ajouter").addEventListener("click", () => ajouterDocument());
$("#fichiers").addEventListener("change", importerFichiers);
$("#resumer").addEventListener("click", resumer);
$("#copier").addEventListener("click", copier);
$("#telecharger").addEventListener("click", telecharger);