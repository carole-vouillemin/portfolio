function creerCarteProjet(projet) {
  const carte = document.createElement('article');
  carte.className = 'project-slider-box';
  carte.innerHTML = `
    <div class="project-img">
      <img decoding="async" alt="">
      <span class="badge-year"><span class="badge-inner"><span></span><span aria-hidden="true"></span></span></span>
    </div>
    <div class="project-content"><h3></h3><p></p></div>`;
  carte.querySelector('img').src = projet.image;
  carte.querySelector('h3').textContent = projet.titre;
  carte.querySelector('p').textContent = projet.categorie;
  for (const annee of carte.querySelectorAll('.badge-inner span')) {
    annee.textContent = projet.annee;
  }
  if (projet.lien) {
    const lien = document.createElement('a');
    lien.href = projet.lien;
    lien.className = 'overlay-link';
    lien.setAttribute('aria-label', projet.titre);
    carte.prepend(lien);
    const indicateur = document.createElement('span');
    indicateur.className = 'theme-btn common-box';
    indicateur.setAttribute('aria-hidden', 'true');
    indicateur.innerHTML = '<span><span class="normal">›</span><span class="hover">›</span></span>';
    carte.querySelector('.project-content').append(indicateur);
  }
  return carte;
}

const listeProjets = document.querySelector('[data-projets]');
if (listeProjets) {
  const filtre = document.querySelector('.filtre-projets');
  const cleCategorie = nom => nom.trim().toLocaleLowerCase('fr');
  const categories = new Map();
  for (const projet of projets) {
    const cle = cleCategorie(projet.categorie);
    if (cle && !categories.has(cle)) categories.set(cle, projet.categorie.trim());
  }
  for (const [cle, nom] of [...categories].sort((a, b) => a[1].localeCompare(b[1], 'fr'))) {
    filtre.add(new Option(nom, cle));
  }

  function afficherProjets() {
    const selection = filtre.value
      ? projets.filter(projet => cleCategorie(projet.categorie) === filtre.value)
      : projets;
    listeProjets.replaceChildren();
    if (listeProjets.closest('.project-slider')) {
      for (let i = 0; i < selection.length; i += 2) {
        const diapositive = document.createElement('div');
        diapositive.className = 'swiper-slide';
        const colonne = document.createElement('div');
        colonne.className = 'project-slide-col-2';
        colonne.append(...selection.slice(i, i + 2).map(creerCarteProjet));
        diapositive.append(colonne);
        listeProjets.append(diapositive);
      }
      listeProjets.closest('section').querySelector('.project-slider-action-btn').hidden = selection.length <= 2;
      listeProjets.scrollLeft = 0;
    } else {
      listeProjets.append(...selection.map(creerCarteProjet));
    }
  }
  filtre.addEventListener('change', afficherProjets);
  afficherProjets();
}

for (const section of document.querySelectorAll('section')) {
  const track = section.querySelector('.swiper-wrapper');
  if (!track) continue;
  for (const button of section.querySelectorAll('button')) {
    const forward = button.className.endsWith('next');
    button.addEventListener('click', () => {
      const slides = Array.from(track.children);
      if (slides.length < 2) return;
      const index = slides.reduce((best, slide, i) => {
        const left = track.getBoundingClientRect().left;
        return Math.abs(slide.getBoundingClientRect().left - left) <
          Math.abs(slides[best].getBoundingClientRect().left - left) ? i : best;
      }, 0);
      const next = (index + (forward ? 1 : -1) + slides.length) % slides.length;
      const left = slides[next].getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollBy({ left, behavior: 'instant' });
    });
  }
}
