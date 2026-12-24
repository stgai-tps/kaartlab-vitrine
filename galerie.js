/* Page AnimaGen : agrandit une capture dans la page. Sans JavaScript, sur téléphone ou avec Ctrl, le lien ouvre l'image seule. */
(() => {
if (!('HTMLDialogElement' in window)) return;
const en = document.documentElement.lang === 'en';
let boite;
document.addEventListener('click', e => {
  const lien = e.target.closest('a.ecran');
  if (!lien || innerWidth < 900 || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (!boite) {
    boite = document.createElement('dialog');
    boite.innerHTML = '<img><div class="row"><span></span><button type="button">' + (en ? 'Close' : 'Fermer') + '</button></div>';
    boite.querySelector('button').onclick = () => boite.close();
    boite.onclick = ev => { if (ev.target === boite) boite.close(); };
    document.body.append(boite);
  }
  const petite = lien.querySelector('img'), grande = boite.querySelector('img');
  const titre = lien.closest('figure').querySelector('strong');
  grande.width = petite.getAttribute('width');
  grande.height = petite.getAttribute('height');
  grande.src = lien.href;
  grande.alt = petite.alt;
  boite.querySelector('span').textContent = titre ? titre.textContent : '';
  boite.setAttribute('aria-label', titre ? titre.textContent : petite.alt);
  boite.showModal();
});
})();
