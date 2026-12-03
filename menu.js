// Le menu du haut indique la section où l'on se trouve.

const liens = new Map(
  [...document.querySelectorAll('.top a[href^="#"]')].map(a => [a.getAttribute('href').slice(1), a])
);

function marquer(id) {
  for (const [cle, lien] of liens) {
    if (cle === id) lien.setAttribute('aria-current', 'true');
    else lien.removeAttribute('aria-current');
  }
}

// Une ligne fine au milieu de l'écran : la section qui la traverse est celle que l'on lit.
const observateur = new IntersectionObserver(entrees => {
  for (const entree of entrees) if (entree.isIntersecting) marquer(entree.target.id);
}, { rootMargin: '-45% 0px -55% 0px' });

for (const id of liens.keys()) {
  const section = document.getElementById(id);
  if (section) observateur.observe(section);
}
