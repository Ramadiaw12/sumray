"use strict";

const nav = document.querySelector(".nav");
const menu = document.querySelector(".menu");
const liens = document.getElementById("liens");

/* Le menu n’est replié sur mobile que si JavaScript fonctionne. */
document.documentElement.classList.add("js");

function basculerMenu(ouvrir) {
  liens.classList.toggle("ouvert", ouvrir);
  menu.setAttribute("aria-expanded", String(ouvrir));
}

menu.addEventListener("click", () => basculerMenu(!liens.classList.contains("ouvert")));
liens.addEventListener("click", (e) => { if (e.target.closest("a")) basculerMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && liens.classList.contains("ouvert")) {
    basculerMenu(false);
    menu.focus();
  }
});

/* Ombre de la barre au défilement. */
window.addEventListener("scroll", () => nav.classList.toggle("defile", scrollY > 10), { passive: true });

/* Démonstration : relie une phrase du résumé à sa source. */
const exemples = document.querySelectorAll(".ex");

function montrerSource(bouton) {
  exemples.forEach((autre) => {
    const actif = autre === bouton;
    autre.setAttribute("aria-pressed", String(actif));
    document.getElementById(autre.dataset.cible).classList.toggle("actif", actif);
  });
}

exemples.forEach((bouton) => bouton.addEventListener("click", () => montrerSource(bouton)));
montrerSource(exemples[0]);