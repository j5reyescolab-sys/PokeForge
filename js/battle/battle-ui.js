// Dibujo del combate en la arena

function sideHtml(f, list, cls) {
  if (!f) return '';
  const dots = list.map(x => `<b class="${x.hp > 0 ? '' : 'off'}"></b>`).join('');
  const xp = cls === 'flip' ? xpBar(f.m) : ''; // EXP solo de los aliados, bajo la vida
  return `<div class="hp"><i style="width:${f.hp / f.st[0] * 100}%"></i></div>${xp}
    <div class="nm">${typeIcons(f.m.s)} ${SPECIES[f.m.s].n} Nv.${f.m.lv}</div>
    ${img(f.m, cls)}<div class="dots">${dots}</div>`;
}

function renderBattle() {
  if (!B) return;
  if (FARMRUN) return renderFarmBattle();
  ['al', 'en'].forEach(id => $('#' + id)?.getAnimations().forEach(x => x.id === 'fade' && x.cancel())); // quita el fundido
  const z = ZONES[S.zone];
  const left = 10 - S.wave;
  const label = S.wave === 10 ? '⚔ JEFE: ' + z.boss.n
    : `Oleada ${S.wave}/10 · jefe en ${left} oleada${left > 1 ? 's' : ''}`;
  $('#stage').innerHTML = `${z.n}${S.repeat ? ' 🔁' : ''} <small>${label}</small>`;
  renderPips();
  renderTeam();
  $('#al').innerHTML = sideHtml(B.al[B.ai], B.al, 'flip');
  $('#en').innerHTML = sideHtml(B.en[B.ei], B.en, '');
  centerCombat();
}

// Barra de vida de un lado, al momento (sin repintar todo el combate)
function setHp(side, f) {
  const i = $('#' + side + ' .hp i');
  if (i) i.style.width = f.hp / f.st[0] * 100 + '%';
}

// Entrada caminando: el equipo desde la izquierda, el rival desde la derecha
const WALK_MS = 1800;

// Velocidad x1 / x3 (S.speed; gameSpeed() en util.js la lee en todo el combate)
function renderSpeed() {
  $$('#spd button').forEach(b => b.classList.toggle('on', +b.dataset.v === gameSpeed()));
}

function setSpeed(v) {
  if (gameSpeed() === v) return;
  S.speed = v;
  save(); renderSpeed();
}

function walkIn(side) {
  const el = $('#' + side);
  if (!el) return;
  const dx = (side === 'al' ? -1 : 1) * $('#arena').clientWidth * 0.6;
  el.animate([{ translate: dx + 'px 0' }, { translate: '0 0' }],
    { duration: pace(WALK_MS), easing: 'ease-out' });
  if (B) B.t0 = Date.now() + pace(WALK_MS);
  const sc = $('#scene');
  sc.style.animationDuration = pace(2000) + 'ms'; sc.classList.add('walk'); // el camino se desplaza mientras se camina
  clearTimeout(walkIn.t);
  walkIn.t = setTimeout(() => sc.classList.remove('walk'), pace(WALK_MS));
}

// Al cambiar de zona: nuevo decorado y el equipo vuelve al inicio del camino
let sceneZone = -1;

function enterZone() {
  if (sceneZone === S.zone) return;
  sceneZone = S.zone;
  renderScene();
  walkIn('al');
}

// Cartel al cambiar de oleada o de ruta
let lastKey = '';

function banner() {
  const key = FARMRUN ? 'farm-' + FARMRUN.k + '-' + FARMRUN.wave : S.zone + '-' + S.wave;
  if (key === lastKey) return;
  const newZone = !FARMRUN && (!lastKey || lastKey.split('-')[0] !== '' + S.zone);
  lastKey = key;
  const z = ZONES[S.zone];
  const d = document.createElement('div');
  d.className = 'banner' + (newZone ? ' zone' : '');
  d.innerHTML = FARMRUN ? `${FARM[FARMRUN.k].ico} ${FARM[FARMRUN.k].n}<br>Oleada ${FARMRUN.wave + 1}/${FARM_WAVES}`
    : newZone ? `🗺 Nueva ruta<br>${z.n}` : `Oleada ${S.wave}/10`;
  $('#arena .field').append(d); // entre el equipo y el combate: sobre el mapa, sin tapar a nadie
  setTimeout(() => d.remove(), 1800);
}

// Hueco que se deja abajo con el panel de forja CERRADO (≈ lo que mide el panel): así el combate
// queda en la parte media-alta y apenas se mueve al abrirlo
const PANEL_H = 320;

// Combate centrado entre la barra del equipo y ese hueco. Con un panel de forja ABIERTO la arena
// se acorta lo que mide el panel (body.panelopen), así que el panel queda DEBAJO del combate sin
// tapar nada. La posición base se lee con offsetTop (no depende de la transformación)
function centerCombat() {
  const al = $('#al'), fld = $('.field');
  if (!al || !fld || !$('#team').offsetHeight) return;
  const ar = $('#arena').getBoundingClientRect();
  const h = al.offsetHeight, base = fld.getBoundingClientRect().top + al.offsetTop;
  // Siempre la misma posición, con o sin panel: el combate no se mueve al abrir un panel
  const bottom = ar.bottom - 8 - Math.min(PANEL_H, ar.height * 0.5);
  const low = ar.top + ar.height * 0.35 + 24; // por debajo del cartel de oleada
  const top = Math.max($('#team').getBoundingClientRect().bottom + 4, low);
  const dy = Math.round((top + bottom) / 2 - (base + h / 2));
  for (const id of ['al', 'en']) {
    const el = $('#' + id);
    el.dataset.dy = dy;
    el.style.transform = `translateY(${dy}px)`;
  }
}
addEventListener('resize', centerCombat);
// Si el diseño cambia después de pintar (fuentes, barras del móvil, imágenes), se recoloca al instante:
// así los bichos nunca aparecen en un sitio y luego «suben» a su posición
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => requestAnimationFrame(centerCombat));
  ['#arena', '#team', '#bottom'].forEach(s => $(s) && ro.observe($(s)));
}
if (document.fonts) document.fonts.ready.then(centerCombat);
addEventListener('load', centerCombat);

// Número de daño flotante (sup = eficaz, low = poco eficaz; ✦ = crítico)
function floatDmg(side, n, e, crit) {
  const txt = e === 0 ? 'No le afecta' : n + (e > 1 ? '!' : '') + (crit ? ' ✦' : '');
  floatAt(side, txt, 'dmg' + (e > 1 ? ' sup' : e < 1 ? ' low' : ''), 0.3);
}

// Lo que pasa al usar un movimiento (r de useMove, attack.js): su nombre sobre el atacante,
// el disparo, el daño o «Falla», las etapas que suben/bajan y las barras de vida
function showMove(from, to, x, y, r) {
  floatAt(from, r.mv.n, 'mvn', -0.05);
  if (r.miss) floatAt(to, 'Falla', 'dmg low', 0.3);
  else if (r.mv.c !== 's') { fireShot(from, to, r.t, r.e); floatDmg(to, r.dmg, r.e, r.crit); }
  r.fx.forEach(f => floatAt(f.who === 'a' ? from : to,
    `${f.n > 0 ? '▲' : '▼'}${STAT_NAMES[f.i]}`, `stg ${f.n > 0 ? 'up' : 'dn'}`, 0.6));
  setHp(to, y); setHp(from, x);
}

// EXP ganada por el luchador al derrotar a un rival (azul, sube sobre el aliado)
// Un único cartel fijo en la esquina del campo: cada EXP nueva SUSTITUYE al anterior (no se apilan)
function floatXp(xp) {
  const field = $('#al').parentElement;
  let d = $('#xpTag');
  if (!d) { d = document.createElement('div'); d.id = 'xpTag'; field.append(d); }
  d.textContent = `+${Math.max(1, Math.round(xp))} EXP`;
  d.classList.remove('show'); void d.offsetWidth; d.classList.add('show'); // reinicia el fundido
}

// El texto flota sobre `#al`/`#en` pero cuelga del campo: renderBattle repinta esos bloques
// cada tick y se llevaría el número por delante
function floatAt(side, txt, cls, topFrac) {
  const host = $('#' + side), field = host.parentElement;
  const d = document.createElement('div');
  d.className = cls; d.textContent = txt;
  d.style.left = host.offsetLeft + host.offsetWidth / 2 + 'px';
  d.style.top = host.offsetTop + host.offsetHeight * topFrac + 'px';
  field.append(d);
  setTimeout(() => d.remove(), 900);
}
