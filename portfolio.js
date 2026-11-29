function creerCarteProjet(projet) {
  const carte = document.createElement('article');
  carte.className = 'project-slider-box';
  if (projet.id) carte.id = projet.id;
  carte.innerHTML = `
    <div class="project-img">
      <img decoding="async" alt="">
      <span class="badge-year"><span class="badge-inner"><span></span><span aria-hidden="true"></span></span></span>
    </div>
    <div class="project-content"><h3></h3><p></p></div>`;
  const image = carte.querySelector('img');
  if (projet.image) {
    image.src = projet.image;
  } else {
    const couverture = document.createElement('span');
    couverture.className = 'couverture-texte';
    couverture.textContent = projet.couvertureTexte;
    image.replaceWith(couverture);
  }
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

    function rejoindreProjet() {
      const id = location.hash.slice(1);
      if (!id || !projets.some(projet => projet.id === id)) return;
      if (filtre.value) {
        filtre.value = '';
        actualiserCatalogue();
      }
      while (!document.getElementById(id) && affiches < selection.length) ajouterProjets();
      document.getElementById(id)?.scrollIntoView({ block: 'center' });
    }
    window.addEventListener('hashchange', rejoindreProjet);
    rejoindreProjet();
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
      afficherProjets(1);
    });
    afficherProjets();
  }
}

const navigationExperiences = document.querySelector('.experience-pages');
if (navigationExperiences) {
  const liste = navigationExperiences.closest('.exp-wrap').querySelector('.edc-and-exp-lists');
  const experiences = Array.from(liste.children);
  const parPage = 4;
  const total = Math.ceil(experiences.length / parPage);
  const [precedent, suivant] = navigationExperiences.querySelectorAll('button');
  let page = 0;

  function afficherExperiences(direction = 0) {
    page += direction;
    const debut = page * parPage;
    experiences.forEach((experience, index) => {
      experience.hidden = index < debut || index >= debut + parPage;
    });
    navigationExperiences.hidden = total <= 1;
    precedent.disabled = page === 0;
    suivant.disabled = page >= total - 1;
    navigationExperiences.querySelector('span').textContent = `Page ${page + 1} sur ${total}`;
    if (direction && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      liste.animate([{ opacity: 0, transform: `translateX(${direction * 12}px)` },
        { opacity: 1, transform: 'translateX(0)' }], { duration: 220, easing: 'ease-out' });
    }
  }
  precedent.addEventListener('click', () => afficherExperiences(-1));
  suivant.addEventListener('click', () => afficherExperiences(1));
  afficherExperiences();
}

const temoignages = document.querySelector('.testimonial-slider .swiper-wrapper');
if (temoignages) {
  const section = temoignages.closest('section');
  const filtre = section.querySelector('.filtre-avis');
  const cartes = Array.from(temoignages.children);
  const commandes = section.querySelector('.testimonial-slider-action-btn');
  let debut = 0;

  function afficherAvis(direction = 0) {
    const selection = cartes.filter(carte => !filtre.value || carte.dataset.relation === filtre.value);
    const colonnes = Number(getComputedStyle(temoignages).getPropertyValue('--colonnes')) || 1;
    const pages = Math.max(1, Math.ceil(selection.length / colonnes));
    const page = (Math.floor(debut / colonnes) + direction + pages) % pages;
    debut = page * colonnes;
    const visibles = selection.slice(debut, debut + colonnes);
    for (const carte of cartes) carte.hidden = !visibles.includes(carte);
    for (const bouton of commandes.querySelectorAll('button')) bouton.disabled = pages === 1;
  }

  section.querySelector('.testimonial-button-next').addEventListener('click', () => afficherAvis(1));
  section.querySelector('.testimonial-button-prev').addEventListener('click', () => afficherAvis(-1));
  filtre.addEventListener('change', () => {
    debut = 0;
    afficherAvis();
  });
  let depart;
  temoignages.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') depart = event.clientX;
  });
  temoignages.addEventListener('pointercancel', () => { depart = undefined; });
  temoignages.addEventListener('pointerup', event => {
    const distance = event.clientX - depart;
    depart = undefined;
    if (Math.abs(distance) > 50) afficherAvis(distance < 0 ? 1 : -1);
  });
  new ResizeObserver(() => afficherAvis()).observe(temoignages);
  afficherAvis();
}
