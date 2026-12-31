const en = document.documentElement.lang === 'en';
const folder = new URL('.', document.currentScript.src); // la page française est dans un sous-dossier
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement.style;

// Film d'ouverture ; à l'arrêt si le visiteur a demandé moins d'animations.
const film = $('film'), filmButton = $('film-pause');
const playFilm = on => {
  if (on) film.play().catch(() => playFilm(false)); else film.pause();
  filmButton.textContent = on ? '❚❚' : '▶';
  filmButton.setAttribute('aria-pressed', !on);
};
filmButton.onclick = () => playFilm(film.paused);
playFilm(!calm);

// Ouverture : la tête s'assemble, suit la souris, puis s'ouvre et on plonge dans ses yeux en descendant.
const pin = $('pin'), stage = $('stage'), flux = $('flux');
const set = (name, value) => pin.style.setProperty(name, value);
const clamp = v => Math.max(0, Math.min(1, v));
let t = 0;
if (!calm) {
  let born = 0; // la tête s'assemble quand elle arrive à l'écran
  const aim = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  let onScreen = true, running = false;
  addEventListener('pointermove', e => {
    aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });

  // Le code des agents : cyan à gauche (orchestrateur), rouge à droite (développeur), aspiré vers les yeux.
  const g = flux.getContext('2d');
  const words = ['const', 'return', '=>', '{ }', '</>', 'test', '++', 'async', '[ ]', 'plan', '✓', 'git', '&&', 'class', '0x4F', 'await'];
  const bits = Array.from({ length: innerWidth < 820 ? 46 : 110 }, () => ({
    at: Math.random(), speed: 0.00005 + Math.random() * 0.00009, side: Math.random() < 0.5 ? -1 : 1,
    high: Math.random() * 2 - 1, bend: Math.random() * 2 - 1, word: words[Math.floor(Math.random() * words.length)], size: 11 + Math.random() * 7,
  }));
  let w = 0, h = 0, eyes = 0;
  const measure = () => {
    const scale = Math.min(2, devicePixelRatio);
    w = flux.clientWidth; h = flux.clientHeight;
    flux.width = w * scale; flux.height = h * scale;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    const box = stage.querySelector('.head');
    eyes = stage.offsetTop + (stage.clientHeight - parseFloat(getComputedStyle(box).marginBottom)) / 2;
  };
  new ResizeObserver(measure).observe(pin);

  let last = 0;
  const frame = now => {
    if (!onScreen || document.hidden) { running = false; return; }
    const hero = pin.parentElement, room = hero.offsetHeight - innerHeight;
    if (!born && scrollY > hero.offsetTop - innerHeight * 0.6) born = now;
    t = clamp(room > 40 ? (scrollY - hero.offsetTop) / room : 0);
    const arrival = born ? 1 - clamp((now - born) / 1500) : 1;
    look.x += (aim.x - look.x) * 0.07; look.y += (aim.y - look.y) * 0.07;
    set('--t', t.toFixed(4));
    set('--x', (look.x * (1 - t)).toFixed(3)); set('--y', (look.y * (1 - t)).toFixed(3));
    set('--open', Math.max(arrival ** 3 * 3, t * 1.5).toFixed(3));
    set('--zoom', (1 + 9 * t ** 2.6).toFixed(3));
    set('--seen', (1 - clamp((t - 0.6) / 0.2)).toFixed(3));
    set('--flash', (clamp((t - 0.38) / 0.24) * (1 - clamp((t - 0.64) / 0.2))).toFixed(3));
    g.clearRect(0, 0, w, h);
    if (t < 0.6) {
      const step = Math.min(50, now - last) * (1 + t * 9);
      for (const b of bits) {
        b.at = (b.at + b.speed * step) % 1;
        const p = b.at ** 1.8, far = 1 - p;
        g.globalAlpha = Math.min(1, b.at * 5) * clamp(far * 3) * 0.62;
        g.fillStyle = b.side < 0 ? '#6fe9ff' : '#ff625c';
        g.font = `500 ${(b.size * (0.45 + far * 0.75)).toFixed(1)}px JB, monospace`;
        g.fillText(b.word, w / 2 + b.side * far * w * 0.56, eyes + b.high * far * h * 0.52 + Math.sin(p * 4) * b.bend * 60 * far);
      }
      g.globalAlpha = 1;
    }
    last = now;
    requestAnimationFrame(frame);
  };
  const wake = () => { if (!running && onScreen && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); }).observe(pin.parentElement);
  document.addEventListener('visibilitychange', wake);
  wake();
} else {
  flux.hidden = true;
}

// Scène du duo : [qui, style, texte] ; '>' et '<' font passer le signal, un nombre change l'étape.
const french = [
  ['o', '', '❯ Ajoute un export CSV des commandes'], ['o', 'dim', 'Je découpe le travail en trois étapes.'], [0],
  ['o', 'say', '→ Écris exporter() dans src/commandes/export.ts'], ['>'],
  ['d', 'dim', 'Edit src/commandes/export.ts'], ['d', 'del', '- return JSON.stringify(liste);'],
  ['d', 'add', '+ const ENTETE = ["numero", "client", "total"];'], ['d', 'add', '+ const lignes = liste.map(ligne);'],
  ['d', 'add', '+ return [ENTETE, ...lignes].join("\\n");'], ['d', '', "L'export est écrit."], ['<'],
  ['o', 'dim', 'Je relis le fichier.'], ['o', 'no', '✗ Un point-virgule dans un nom casse la ligne'],
  ['o', 'say', '→ Protège les points-virgules et les guillemets'], ['>'],
  ['d', 'add', '+ function proteger(valeur: unknown) {'], ['d', 'add', '+   return `"${texte.replaceAll(\'"\', \'""\')}"`;'], ['d', '', 'Corrigé.'], ['<'],
  ['o', 'ok', '✓ Export accepté'], [1], ['o', 'say', '→ Écris les tests, liste vide comprise'], ['>'],
  ['d', 'dim', 'Write test/export.test.ts'], ['d', 'dim', '$ npm test'], ['d', 'ok', '✓ 18 tests réussis'], ['<'],
  [2], ['o', 'dim', '$ npm test'], ['o', 'ok', '✓ 18 tests réussis'], ['o', 'ok', '✓ La demande est respectée'], [3],
];
const english = {
  '❯ Ajoute un export CSV des commandes': '❯ Add a CSV export for orders',
  'Je découpe le travail en trois étapes.': 'I split the work into three steps.',
  '→ Écris exporter() dans src/commandes/export.ts': '→ Write exportOrders() in src/orders/export.ts',
  'Edit src/commandes/export.ts': 'Edit src/orders/export.ts',
  '- return JSON.stringify(liste);': '- return JSON.stringify(orders);',
  '+ const ENTETE = ["numero", "client", "total"];': '+ const HEADER = ["number", "customer", "total"];',
  '+ const lignes = liste.map(ligne);': '+ const rows = orders.map(toRow);',
  '+ return [ENTETE, ...lignes].join("\\n");': '+ return [HEADER, ...rows].join("\\n");',
  "L'export est écrit.": 'The export is written.',
  'Je relis le fichier.': 'I am reviewing the file.',
  '✗ Un point-virgule dans un nom casse la ligne': '✗ A semicolon in a name breaks the row',
  '→ Protège les points-virgules et les guillemets': '→ Escape semicolons and quotes',
  '+ function proteger(valeur: unknown) {': '+ function escape(value: unknown) {',
  '+   return `"${texte.replaceAll(\'"\', \'""\')}"`;': '+   return `"${text.replaceAll(\'"\', \'""\')}"`;',
  'Corrigé.': 'Fixed.',
  '✓ Export accepté': '✓ Export accepted',
  '→ Écris les tests, liste vide comprise': '→ Write the tests, including an empty list',
  '✓ 18 tests réussis': '✓ 18 tests passed',
  '✓ La demande est respectée': '✓ The request is met',
};
const scene = en ? french.map(line => line.length < 3 ? line : [line[0], line[1], english[line[2]] ?? line[2]]) : french;
const logs = { o: $('logo'), d: $('logd') }, steps = [...$('steps').children], bus = $('bus');
let at = 0, paused = false, visible = false, timer = 0;
function play(now) {
  const [who, style, text] = now;
  if (typeof who === 'number') {
    steps.forEach((s, i) => { s.className = i < who ? 'ok' : i === who ? 'now' : ''; });
  } else if (who === '>' || who === '<') {
    bus.className = 'bus'; void bus.offsetWidth;
    bus.className = 'bus ' + (who === '>' ? 'go' : 'back');
  } else {
    const line = document.createElement('p');
    line.className = style; line.textContent = text;
    logs[who].append(line);
  }
}
function next() {
  timer = 0;
  if (paused || !visible) return;
  if (at === scene.length) {
    at = 0;
    Object.values(logs).forEach(l => l.replaceChildren());
    steps.forEach(s => { s.className = ''; });
  }
  play(scene[at++]);
  timer = setTimeout(next, at === scene.length ? 5000 : 850);
}
const resume = () => { if (!timer) next(); };
if (calm) {
  scene.forEach(play);
  $('pause').hidden = true;
} else {
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) resume(); }, { threshold: 0.15 }).observe($('bench'));
  $('pause').onclick = e => {
    paused = !paused;
    e.target.textContent = paused ? (en ? 'Resume' : 'Reprendre') : 'Pause';
    e.target.setAttribute('aria-pressed', paused);
    if (!paused) resume();
  };
}

// Pages de l'application
const legends = {
  sessions: $('legend').textContent,
  jobs: en ? 'A job runs sessions you prepared in advance, one after another or all at once, right away or at the time you choose.'
    : "Un job enchaîne des sessions préparées d'avance, l'une après l'autre ou toutes ensemble, tout de suite ou à l'heure choisie.",
  statistiques: en ? 'Tokens for each model, provider or project, over a day, a month or all time.'
    : 'Les tokens de chaque modèle, fournisseur ou projet, sur un jour, un mois ou tout l\'historique.',
};
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(tab) {
  tabs.forEach(t => { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; });
  const { img, alt, w, h } = tab.dataset, shot = $('shot');
  Object.assign(shot, { src: new URL(`img/${img}.webp`, folder).href, alt, width: w, height: h });
  $('legend').textContent = legends[img];
  $('view').setAttribute('aria-labelledby', tab.id);
}
tabs.forEach((tab, i) => {
  tab.onclick = () => select(tab);
  tab.onkeydown = e => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (way) { const t = tabs[(i + way + tabs.length) % tabs.length]; t.focus(); select(t); }
  };
});

// Quelle IA pour cette tâche ? L'IA locale d'abord.
const choices = [...document.querySelectorAll('.choices button')];
const advice = en ? {
  small: ['opencode', 'Local AI, on its own', 'A small model is enough for a short change. No need to wake up a giant.', '#1b8a4b'],
  tests: ['opencode', 'Local AI, on its own', 'Repetitive work with clear rules is a good fit for a local model. Prepare it in a job and let it run in turn.', '#1b8a4b'],
  feature: ['Local duo', 'Two local models', 'One plans and checks, the other writes. The result is reviewed without calling on a distant AI.', '#8fdc5c'],
  hard: ['Duo', 'Claude leads, local AI writes', 'Claude plans and reviews, the local AI writes the code. Keep Claude Code alone for the cases where that is not enough.', '#ff9f1c'],
  private: ['opencode', 'Local AI only', 'Choose a model on your own server: neither your code nor your requests leave it. For longer work, take the local duo.', '#1b8a4b'],
} : {
  small: ['opencode', 'IA locale, seule', 'Un petit modèle suffit pour une modification courte. Inutile de réveiller un géant.', '#1b8a4b'],
  tests: ['opencode', 'IA locale, seule', 'Un travail répétitif, avec des règles claires, convient bien à un modèle local. Préparez-le dans un job et laissez-le passer à son tour.', '#1b8a4b'],
  feature: ['Duo local', 'Deux modèles locaux', "L'un planifie et contrôle, l'autre écrit. Le résultat est relu sans faire appel à une IA lointaine.", '#8fdc5c'],
  hard: ['Duo', "Claude dirige, l'IA locale écrit", "Claude planifie et relit, l'IA locale écrit le code. Gardez Claude Code seul pour les cas où cela ne suffit pas.", '#ff9f1c'],
  private: ['opencode', 'IA locale uniquement', 'Choisissez un modèle de votre serveur : ni votre code ni vos demandes n\'en sortent. Pour un travail plus long, prenez le duo local.', '#1b8a4b'],
};
choices.forEach(button => button.onclick = () => {
  choices.forEach(b => b.setAttribute('aria-pressed', b === button));
  const [mode, who, why, color] = advice[button.dataset.task];
  $('a-mode').textContent = mode; $('a-who').textContent = who; $('a-why').textContent = why;
  $('advice').style.setProperty('--c', color);
});

// Démos en construction : avancement réel et fin estimée, d'après les étapes publiées sur GitHub.
// Sans réponse de GitHub, la page garde les chiffres écrits dans le HTML.
const HOUR = 3600e3;
const when = (t, parts) => new Date(t).toLocaleString(en ? 'en-GB' : 'fr-FR', { timeZone: 'Europe/Paris', ...parts });
const day = t => when(t, { day: 'numeric', month: 'long', year: 'numeric' }), hour = t => when(t, { hour: '2-digit', minute: '2-digit' });
// id : préfixe des éléments ; known : étapes déjà écrites dans la page ; enough : étapes nécessaires pour estimer la fin.
// marks : envois sans numéro qui terminent une étape.
// recut : plan redécoupé à cette date ; ses étapes, renumérotées, sont décalées de `shift` pour garder un compte continu.
function follow({ repo, id, steps, start, known, enough, recut, shift = 0, marks = {}, due }) {
  const el = name => $(`${id}-${name}`), begin = Date.parse(start);
  fetch(`https://api.github.com/repos/nfouka/${repo}/commits?per_page=100`).then(r => r.ok ? r.json() : []).then(list => {
    const ends = [begin]; // fin de chaque étape
    for (const { commit } of list) {
      const time = Date.parse(commit.committer.date);
      let step = +(/^Étape (\d+) :/.exec(commit.message) || [])[1] || marks[commit.message.split('\n')[0]];
      if (recut && time > Date.parse(recut) && step <= steps - shift) step += shift;
      if (step <= steps) ends[step] = Math.max(ends[step] || 0, time);
    }
    const done = ends.length - 1, last = ends[done], left = steps - done;
    if (done < known) return;
    el('bar').max = steps;
    el('bar').value = done;
    el('steps').textContent = en ? `${done} of ${steps} steps done` : `${done} étape${done > 1 ? 's' : ''} sur ${steps} terminée${done > 1 ? 's' : ''}`;
    if (!left) {
      const minutes = Math.round((last - begin) / 60e3);
      el('total').textContent = `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
      el('label').textContent = en ? 'Finished' : 'Fin';
      el('end').textContent = `${day(last)} ${en ? 'at' : 'à'} ${hour(last)}`;
      el('bar').closest('.demo').querySelector('.state').remove();
      return;
    }
    if (due && Date.now() < Date.parse(due)) return; // livraison annoncée : le texte de la page reste affiché
    if (done < enough) return;
    // Deux rythmes : depuis le début, et sur les cinq dernières étapes.
    const back = Math.min(5, done), before = ends[done - back] || begin;
    const guess = [(last - begin) / done, (last - before) / back].map(pace => Math.max(last + left * pace, Date.now() + (left - 1) * pace)).sort((a, b) => a - b);
    const [low, high] = guess.map(t => Math.round((t - begin) / HOUR));
    el('total').textContent = low === high ? `≈ ${low} h` : `≈ ${low} ${en ? 'to' : 'à'} ${high} h`;
    const [a, b] = guess;
    el('end').textContent = b - a < 60e3 ? `${day(a)}, ${en ? 'around' : 'vers'} ${hour(a)}` : day(a) === day(b) ? (en ? `${day(a)}, between ${hour(a)} and ${hour(b)}` : `${day(a)}, entre ${hour(a)} et ${hour(b)}`)
      : en ? `between ${day(a)} at ${hour(a)} and ${day(b)} at ${hour(b)}` : `entre le ${day(a)} à ${hour(a)} et le ${day(b)} à ${hour(b)}`;
  }).catch(() => {});
}
follow({ repo: 'benchmark', id: 'd', steps: 37, start: '2026-12-29T23:24:07+01:00', known: 23, enough: 23, recut: '2026-12-31T07:25:00+01:00', shift: 14 });
follow({ repo: 'tour-eiffel', id: 'e', steps: 15, start: '2026-12-31T00:15:23+01:00', known: 5, enough: 3, marks: { 'Ajoute la tour Eiffel complète au coucher du soleil': 5 }, due: '2026-12-31T10:00:00+01:00' });

// Pied de page : le nom géant monte à l'arrivée ; la lumière suit la souris, ou passe toute seule.
const foot = document.querySelector('footer'), giant = document.querySelector('.giant');
if (!calm) {
  let seen = false, aimed = 0, x = 0.5, y = 0.5, toX = 0.5, toY = 0.5;
  foot.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const box = giant.getBoundingClientRect();
    toX = (e.clientX - box.left) / box.width; toY = (e.clientY - box.top) / box.height; aimed = performance.now();
  });
  const light = now => {
    if (!seen) return;
    if (!aimed || now - aimed > 2500) { toX = 0.5 + 0.48 * Math.sin(now / 1500); toY = 0.5; }
    x += (toX - x) * 0.08; y += (toY - y) * 0.08;
    const top = giant.offsetTop - foot.offsetTop + foot.getBoundingClientRect().top;
    foot.style.setProperty('--rise', Math.min(1, Math.max(0, (innerHeight - top) / (giant.offsetHeight * 1.1))).toFixed(3));
    foot.style.setProperty('--px', (x * 100).toFixed(1) + '%'); foot.style.setProperty('--py', (y * 100).toFixed(1) + '%');
    requestAnimationFrame(light);
  };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(light); }).observe(foot);
}

// Sessions en ligne : chaque page visible se signale une fois par tranche de deux minutes sur un compteur public.
// Rien d'autre n'est envoyé, sans cookie. Sans réponse, le nombre reste caché.
const COUNTER = 'https://abacus.jasoncameron.dev/', SPACE = 's85c5de88b4dc981c', SLOT = 120e3;
const ask = (verb, slot) => fetch(`${COUNTER}${verb}/${SPACE}/t${slot}`, { referrerPolicy: 'no-referrer' })
  .then(r => r.ok ? r.json() : r.status === 404 ? { value: 0 } : Promise.reject()).then(r => r.value);
const showLive = n => {
  $('live-n').textContent = n.toLocaleString(en ? 'en-GB' : 'fr-FR');
  $('live-label').textContent = en ? (n > 1 ? 'sessions online' : 'session online') : n > 1 ? 'sessions en ligne' : 'session en ligne';
  $('live').hidden = false;
};
// Les essais de la page (copie locale, navigateur piloté) ne sont pas des visiteurs.
const test = navigator.webdriver || !location.hostname.endsWith('github.io');
const signal = async first => {
  if (document.hidden) return;
  const slot = Math.floor(Date.now() / SLOT);
  try {
    const known = sessionStorage.getItem('slot') === String(slot); // page rechargée : déjà comptée
    if (known && !first) return;
    sessionStorage.setItem('slot', slot);
    const now = await ask(known || test ? 'get' : 'hit', slot);
    // En début de tranche, tout le monde ne s'est pas encore signalé : on garde le plus grand des deux.
    showLive(Math.max(1, now, Date.now() % SLOT < 60e3 ? await ask('get', slot - 1) : 0));
  } catch { if (first) $('live').hidden = true; }
};
signal(true);
setInterval(signal, 15e3);
document.addEventListener('visibilitychange', () => signal());

// Menu du téléphone.
const burger = document.querySelector('.burger'), menu = $('menu');
const toggleMenu = open => {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', en ? (open ? 'Close the menu' : 'Open the menu') : open ? 'Fermer le menu' : 'Ouvrir le menu');
  menu.classList.toggle('open', open);
  document.documentElement.classList.toggle('menu', open);
};
burger.onclick = () => toggleMenu(burger.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { toggleMenu(false); burger.focus(); }
});
matchMedia('(max-width:820px)').addEventListener('change', () => toggleMenu(false));
