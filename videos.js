// Les vidéos ne se chargent depuis YouTube qu'au clic.
// Sans JavaScript, chaque affiche reste un simple lien vers YouTube.

let enCours = null; // { lecteur, affiche } de la vidéo en train de jouer

for (const affiche of document.querySelectorAll('a.video[data-video]')) {
  affiche.addEventListener('click', evenement => {
    const id = affiche.dataset.video;
    if (!/^[\w-]{11}$/.test(id)) return;
    evenement.preventDefault();

    // Une seule vidéo à la fois : la précédente redevient une affiche.
    if (enCours) enCours.lecteur.replaceWith(enCours.affiche);

    const lecteur = document.createElement('iframe');
    lecteur.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    lecteur.title = affiche.querySelector('.video-title')?.textContent ?? 'Vidéo';
    lecteur.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    lecteur.allowFullscreen = true;
    // YouTube refuse de lire une vidéo intégrée sans connaître le site : seule l'adresse du site est transmise.
    lecteur.referrerPolicy = 'strict-origin';
    affiche.replaceWith(lecteur);
    lecteur.focus();
    enCours = { lecteur, affiche };
  });
}
