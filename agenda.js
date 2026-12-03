// L'agenda des concerts : un calendrier mois par mois, rempli avec dates.json.
// Pour ajouter un concert, il suffit d'ajouter une ligne dans dates.json :
//   { "date": "2027-01-15", "heure": "21 h", "groupe": "Dexter Gordon Legacy", "lieu": "Le Dolce, Monségur" }

const boite = document.getElementById('agenda');
const prochain = document.getElementById('prochain');

const nomMois = new Intl.DateTimeFormat('fr-FR', { month: 'long' });
const moisCourt = new Intl.DateTimeFormat('fr-FR', { month: 'short' });
const jourLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const JOURS = [['L', 'lundi'], ['M', 'mardi'], ['M', 'mercredi'], ['J', 'jeudi'], ['V', 'vendredi'], ['S', 'samedi'], ['D', 'dimanche']];

// Un petit souvenir caché quelque part dans le calendrier
const SOUVENIR = { annee: 2008, mois: 10, jour: 2 };

const aujourdhui = new Date();
aujourdhui.setHours(0, 0, 0, 0);
let vue = { annee: aujourdhui.getFullYear(), mois: aujourdhui.getMonth() };
let concerts = [];

function el(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

function lireDate(texte) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texte || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

function memeJour(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function majuscule(texte) {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

function details(c) {
  return [majuscule(jourLong.format(c.jour)) + (c.heure ? ` à ${c.heure}` : ''), c.lieu].filter(Boolean).join(', ');
}

// La ligne « Prochain concert », au-dessus du calendrier
function afficherProchain() {
  const suivant = concerts.find(c => c.jour >= aujourdhui);
  if (!suivant) return;
  prochain.className = 'agenda-prochain';
  prochain.replaceChildren(
    el('span', '', 'Prochain concert'),
    el('strong', '', suivant.groupe || 'Concert'),
    el('span', '', details(suivant))
  );
}

function entete() {
  const tete = el('div', 'agenda-tete');

  const avant = el('button', 'agenda-fleche', '‹');
  avant.type = 'button';
  avant.setAttribute('aria-label', 'Mois précédent');
  avant.addEventListener('click', () => changer(-1));

  const titre = el('p', 'agenda-mois', majuscule(nomMois.format(new Date(vue.annee, vue.mois, 1))));
  titre.setAttribute('aria-live', 'polite');

  const annees = el('select', 'agenda-annee');
  annees.setAttribute('aria-label', 'Année');
  const derniere = Math.max(aujourdhui.getFullYear() + 2, ...concerts.map(c => c.jour.getFullYear()));
  for (let a = derniere; a >= 2000; a--) {
    const option = el('option', '', String(a));
    option.value = a;
    option.selected = a === vue.annee;
    annees.append(option);
  }
  annees.addEventListener('change', () => { vue.annee = +annees.value; afficher('.agenda-annee'); });

  const apres = el('button', 'agenda-fleche', '›');
  apres.type = 'button';
  apres.setAttribute('aria-label', 'Mois suivant');
  apres.addEventListener('click', () => changer(1));

  tete.append(avant, titre, annees, apres);
  return tete;
}

function grille(duMois) {
  const g = el('div', 'agenda-grille');
  for (const [lettre, nom] of JOURS) {
    const a = el('abbr', 'agenda-jsem', lettre);
    a.title = nom;
    g.append(a);
  }

  const premier = new Date(vue.annee, vue.mois, 1);
  for (let i = (premier.getDay() + 6) % 7; i > 0; i--) g.append(el('span'));

  const nbJours = new Date(vue.annee, vue.mois + 1, 0).getDate();
  for (let d = 1; d <= nbJours; d++) {
    const jour = new Date(vue.annee, vue.mois, d);
    const secret = vue.annee === SOUVENIR.annee && vue.mois === SOUVENIR.mois && d === SOUVENIR.jour;
    const cas = el(secret ? 'button' : 'span', 'jour', String(d));
    if (secret) {
      cas.type = 'button';
      cas.classList.add('jour-secret');
      cas.addEventListener('click', () => souvenir(cas));
    }
    if (duMois.some(c => memeJour(c.jour, jour))) {
      cas.classList.add('jour-concert');
      cas.append(el('span', 'vh', ', concert'));
    }
    if (memeJour(jour, aujourdhui)) {
      cas.classList.add('jour-ajd');
      cas.setAttribute('aria-current', 'date');
    }
    g.append(cas);
  }
  return g;
}

function liste(duMois) {
  if (!duMois.length) {
    return el('p', 'agenda-rien', `Aucun concert en ${nomMois.format(new Date(vue.annee, vue.mois, 1))} ${vue.annee}.`);
  }
  const ol = el('ol', 'dates');
  for (const c of duMois) {
    const li = el('li');
    const quand = el('time', '', String(c.jour.getDate()));
    quand.dateTime = c.date;
    quand.append(el('span', '', moisCourt.format(c.jour)));
    const quoi = el('div');
    const groupe = el('p', 'date-band', c.groupe || 'Concert');
    if (/^https?:\/\//.test(c.lien || '')) {
      const a = el('a', '', groupe.textContent);
      a.href = c.lien;
      groupe.replaceChildren(a);
    }
    quoi.append(groupe, el('p', '', details(c)));
    li.append(quand, quoi);
    ol.append(li);
  }
  return ol;
}

// La photo n'est chargée qu'au moment où l'on trouve la bonne case
function souvenir(cas) {
  const deja = boite.querySelector('.souvenir');
  if (deja) { deja.remove(); return; }

  const figure = el('figure', 'souvenir');
  const photo = el('img');
  photo.src = 'photos/2008-11-02.webp';
  photo.width = 394;
  photo.height = 296;
  photo.alt = 'François déguisé en moine, une bière à la main, dans un bar';
  const legende = el('figcaption');
  const fermer = el('button', 'souvenir-fermer', 'Fermer');
  fermer.type = 'button';
  fermer.addEventListener('click', () => { figure.remove(); cas.focus(); });
  legende.append(el('span', '', '2 novembre 2008'), fermer);
  figure.append(photo, legende);
  boite.querySelector('.agenda-grille').after(figure);
  figure.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function changer(pas) {
  const d = new Date(vue.annee, vue.mois + pas, 1);
  if (d.getFullYear() < 2000) return;
  vue = { annee: d.getFullYear(), mois: d.getMonth() };
  afficher(pas < 0 ? '.agenda-fleche' : '.agenda-fleche:last-child');
}

// cle : le contrôle qui garde le focus après le changement de mois
function afficher(cle) {
  const duMois = concerts.filter(c => c.jour.getFullYear() === vue.annee && c.jour.getMonth() === vue.mois);
  boite.replaceChildren(entete(), grille(duMois), liste(duMois));
  if (cle) boite.querySelector(cle).focus();
}

async function demarrer() {
  try {
    const reponse = await fetch('dates.json', { cache: 'no-cache' });
    const donnees = await reponse.json();
    concerts = (donnees.concerts || [])
      .map(c => ({ ...c, jour: lireDate(c.date) }))
      .filter(c => c.jour)
      .sort((a, b) => a.jour - b.jour);
  } catch {
    concerts = [];
  }
  afficherProchain();
  boite.hidden = false;
  afficher();
}

if (boite && prochain) demarrer();
