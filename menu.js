const navigationPrincipale = document.querySelector('[data-menu-principal]');
navigationPrincipale.innerHTML = `
  <ul>
    <li><a href="index.html"><span class="title">Accueil</span></a></li>
    <li><a href="projets.html"><span class="title">Projets</span></a></li>
    <li><a href="a-propos.html"><span class="title">Parcours</span></a></li>
    <li><a href="sebastien.html"><span class="title">Sébastien</span></a></li>
  </ul>
  <p class="titre-liens-externes" id="liens-externes">Liens externes</p>
  <ul aria-labelledby="liens-externes">
    <li><a href="https://github.com/carole-vouillemin"><span class="title">GitHub</span></a></li>
    <li><a href="https://www.linkedin.com/in/carole-vouillemin/"><span class="title">LinkedIn</span></a></li>
  </ul>
`;

const pageActuelle = location.pathname.split('/').pop() || 'index.html';
for (const lien of navigationPrincipale.querySelectorAll('a')) {
  if (lien.getAttribute('href') === pageActuelle) {
    lien.setAttribute('aria-current', 'page');
  }
}
