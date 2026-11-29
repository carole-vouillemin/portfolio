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

  const taillePage = 6;
  function projetsFiltres() {
    return filtre.value
      ? projets.filter(projet => cleCategorie(projet.categorie) === filtre.value)
      : projets;
  }

  if (listeProjets.dataset.projets === 'continu') {
    let selection = [];
    let affiches = 0;
    const observateur = 'IntersectionObserver' in window
      ? new IntersectionObserver(entrees => {
          if (entrees.some(e => e.isIntersecting && e.target === listeProjets.lastElementChild)) {
            ajouterProjets();
          }
        }, { rootMargin: '0px 0px 160px 0px' })
      : null;

    function ajouterProjets() {
      observateur?.disconnect();
      const fin = observateur ? affiches + taillePage : selection.length;
      const lot = selection.slice(affiches, fin);
      listeProjets.append(...lot.map(creerCarteProjet));
      affiches += lot.length;
      if (affiches < selection.length) observateur.observe(listeProjets.lastElementChild);
    }

    function actualiserCatalogue() {
      selection = projetsFiltres();
      affiches = 0;
      listeProjets.replaceChildren();
      ajouterProjets();
    }

    filtre.addEventListener('change', actualiserCatalogue);
    actualiserCatalogue();
  } else {
    const pagination = document.querySelector('.project-slider-action-btn');
    const precedent = pagination.querySelector('.project-button-prev');
    const suivant = pagination.querySelector('.project-button-next');
    let page = 0;

    const fenetre = listeProjets.parentElement;
    const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

    function afficherProjets(direction = 0) {
      const hauteurInitiale = fenetre.getBoundingClientRect().height;
      for (const animation of [...fenetre.getAnimations(), ...listeProjets.getAnimations()]) {
        animation.cancel();
      }
      const selection = projetsFiltres();
      const debut = page * taillePage;
      const nombrePages = Math.ceil(selection.length / taillePage);
      listeProjets.replaceChildren(...selection.slice(debut, debut + taillePage).map(creerCarteProjet));
      pagination.hidden = nombrePages <= 1;
      precedent.disabled = page === 0;
      suivant.disabled = page + 1 >= nombrePages;
      pagination.querySelector('.page-projets').textContent = `Page ${page + 1} sur ${nombrePages}`;

      if (direction && !mouvementReduit.matches) {
        const hauteurFinale = listeProjets.getBoundingClientRect().height;
        const transition = { duration: 2400, easing: 'cubic-bezier(.22,.75,.25,1)' };
        fenetre.animate([
          { height: hauteurInitiale + 'px' },
          { height: hauteurFinale + 'px' }
        ], transition);
        listeProjets.animate([
          { opacity: 0, transform: `translateX(${direction * 24}px)` },
          { opacity: 1, transform: 'translateX(0)' }
        ], transition);
      }
    }
    precedent.addEventListener('click', () => {
      page--;
      afficherProjets(-1);
    });
    suivant.addEventListener('click', () => {
      page++;
      afficherProjets(1);
    });
    filtre.addEventListener('change', () => {
      page = 0;
      afficherProjets();
    });
    afficherProjets();
  }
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
