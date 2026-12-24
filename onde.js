/* Expériences de la page d'accueil : corde vibrante et pendule simple (français et anglais). */
(() => {
const en = document.documentElement.lang === 'en';
const tr = (fr, e) => en ? e : fr;
const nombre = (x, d) => en ? x.toFixed(d) : x.toFixed(d).replace('.', ',');
const by = id => document.getElementById(id);
const calme = matchMedia('(prefers-reduced-motion: reduce)');

/* Bouton Pause + boucle d'animation. Rien ne tourne quand la figure est hors de l'écran. */
function animer(figure, bouton, image) {
  let actif = !calme.matches, visible = true, avant = 0, boucle = 0;
  function tour(t) {
    image(avant ? Math.min(t - avant, 50) / 1000 : 0);
    avant = t;
    boucle = requestAnimationFrame(tour);
  }
  function regler() {
    bouton.textContent = actif ? 'Pause' : tr('Animer', 'Play');
    cancelAnimationFrame(boucle);
    avant = 0;
    if (actif && visible) boucle = requestAnimationFrame(tour);
  }
  bouton.onclick = () => { actif = !actif; regler(); };
  calme.addEventListener('change', () => { if (calme.matches) { actif = false; regler(); } });
  if ('IntersectionObserver' in window)
    new IntersectionObserver(v => { visible = v[v.length - 1].isIntersecting; regler(); }).observe(figure);
  regler();
}

/* Partie colorée du curseur, et valeur lue par les lecteurs d'écran. */
function curseur(champ, texte) {
  champ.style.setProperty('--r', (champ.value - champ.min) / (champ.max - champ.min));
  champ.setAttribute('aria-valuetext', texte);
}

/* Boutons « Réinitialiser » et « Copier le lien ». Les réglages passent par l'adresse de la page, rien n'est enregistré. */
function reglages(ancre, champs, afficher) {
  const adresse = new URLSearchParams(location.search);
  const depart = champs.map(c => c.value);
  for (const c of champs) {
    const v = adresse.get(c.id);
    if (v === null || v === '') continue;
    const permis = c.options ? [...c.options].some(o => o.value === v) : +v >= +c.min && +v <= +c.max;
    if (permis) c.value = v;
  }
  afficher();
  const boite = document.createElement('div');
  boite.className = 'actions';
  boite.innerHTML = '<button type="button">' + tr('Réinitialiser', 'Reset') + '</button>'
    + '<button type="button" aria-live="polite">' + tr('Copier le lien', 'Copy link') + '</button>';
  champs[0].closest('figure').append(boite);
  const [raz, lien] = boite.children;
  raz.onclick = () => { champs.forEach((c, i) => c.value = depart[i]); afficher(); };
  lien.onclick = async () => {
    const u = new URL(location.pathname, location.origin);
    u.hash = ancre;
    for (const c of champs) u.searchParams.set(c.id, c.value);
    try {
      await navigator.clipboard.writeText(u.href);
      lien.textContent = tr('Lien copié', 'Link copied');
      setTimeout(() => lien.textContent = tr('Copier le lien', 'Copy link'), 1800);
    } catch {
      prompt(tr('Copie ce lien pour retrouver tes réglages', 'Copy this link to get your settings back'), u.href);
    }
  };
}

/* ---- Exp. 01 : corde vibrante ---- */
const toile = document.querySelector('#experience canvas');
if (toile) {
  const ctx = toile.getContext('2d'), mode = by('mode');
  let t = 0;
  const dessiner = () => {
    const w = toile.clientWidth, h = toile.clientHeight, d = Math.min(devicePixelRatio || 1, 2), n = +mode.value;
    if (toile.width !== Math.round(w * d) || toile.height !== Math.round(h * d)) {
      toile.width = Math.round(w * d); toile.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const x = u => 10 + u * (w - 20), y = (u, a) => h / 2 - a * .36 * h * Math.sin(Math.PI * n * u);
    ctx.lineWidth = 1; ctx.strokeStyle = '#253e56'; ctx.beginPath();
    for (let i = 0; i <= 24; i++) { ctx.moveTo(x(i / 24), h * .08); ctx.lineTo(x(i / 24), h * .92); }
    for (let j = 0; j <= 8; j++) { ctx.moveTo(10, h * (.08 + j * .105)); ctx.lineTo(w - 10, h * (.08 + j * .105)); }
    ctx.stroke();
    const trace = a => { ctx.beginPath(); for (let i = 0; i <= 420; i++) ctx.lineTo(x(i / 420), y(i / 420, a)); ctx.stroke(); };
    ctx.strokeStyle = '#739ad05e';
    for (let i = -9; i <= 9; i++) trace(i / 9);
    ctx.lineWidth = 3; ctx.strokeStyle = '#f8f4eb'; trace(Math.cos(t * n));
    ctx.fillStyle = '#9fc6ff';
    for (let k = 0; k <= n; k++) { ctx.beginPath(); ctx.arc(x(k / n), h / 2, 5, 0, 2 * Math.PI); ctx.fill(); }
  };
  const changer = () => {
    const n = +mode.value;
    by('value').textContent = 'n = ' + n;
    by('desc').textContent = (n + 1) + tr(' nœuds fixes, extrémités comprises. Les traits bleus montrent les positions possibles de la corde.',
      ' fixed nodes, ends included. The blue lines show the possible positions of the string.');
    curseur(mode, 'n = ' + n + ', ' + (n + 1) + tr(' nœuds', ' nodes'));
    dessiner();
  };
  mode.oninput = changer;
  addEventListener('resize', dessiner);
  reglages('experience', [mode], () => { t = 0; changer(); });
  animer(toile, by('pause'), dt => { t += dt * 1.5; dessiner(); });
}

/* ---- Exp. 02 : pendule simple ---- */
if (by('pendule')) {
  const astre = by('planet'), longueur = by('length');
  let phase = 0, periode = 2;
  const placer = () => by('rod').setAttribute('transform', 'rotate(' + 10 * Math.cos(phase) + ' 200 25)');
  const tableau = document.createElement('div');
  document.querySelector('#pendule > div').append(tableau);
  const afficher = () => {
    const L = +longueur.value, T = g => 2 * Math.PI * Math.sqrt(L / g), metres = nombre(L, 2) + ' m';
    periode = T(+astre.value);
    by('thread').setAttribute('y2', 25 + 94 * L);
    by('mass').setAttribute('cy', 25 + 94 * L);
    by('meters').textContent = metres;
    by('period').textContent = nombre(periode, 2) + ' s';
    curseur(longueur, metres);
    tableau.innerHTML = '<p class="sous-titre">' + tr('Période pour ', 'Period for ') + metres + '</p>';
    for (const o of astre.options) {
      const ligne = document.createElement('div');
      ligne.className = 'compare';
      ligne.innerHTML = '<span>' + o.text + '</span><i></i><strong>' + nombre(T(+o.value), 2) + ' s</strong>';
      ligne.children[1].style.width = T(+o.value) / 7.2 * 100 + '%';
      if (o.selected) ligne.children[1].className = 'actif';
      tableau.append(ligne);
    }
    placer();
  };
  astre.onchange = longueur.oninput = afficher;
  reglages('pendule', [astre, longueur], afficher);
  animer(by('rod').closest('svg'), by('swing'), dt => { phase += dt * 2 * Math.PI / periode; placer(); });
}
})();
