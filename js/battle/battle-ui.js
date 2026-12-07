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
  const z = ZONES[S.zone];
  const label = S.wave === 10 ? '⚔ JEFE: ' + z.boss.n : `Oleada ${S.wave}/10`;
  $('#stage').innerHTML = `${z.n}${S.repeat ? ' 🔁' : ''} <small>${label}</small>`;
  $('#bar').style.width = (S.wave - 1) * 100 / 9 + '%';
  renderTeam();
  $('#al').innerHTML = sideHtml(B.al[B.ai], B.al, 'flip');
  $('#en').innerHTML = sideHtml(B.en[B.ei], B.en, '');
  centerCombat();
}

// Proyectil por tipo (fuego 🔥 bola, planta 🍃 hoja, agua 🫧 burbuja; resto: orbe del color del tipo)
const SHOT = { fuego: '🔥', planta: '🍃', agua: '🫧' };

function fireShot(from, to, type) {
  const arena = $('#arena'), a = $('#' + from + ' .spr'), b = $('#' + to + ' .spr');
  if (!a || !b) return;
  const r = arena.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const p = document.createElement('div');
  p.className = 'shot' + (SHOT[type] ? '' : ' orb');
  p.textContent = SHOT[type] || '';
  if (!SHOT[type]) p.style.background = TYPES[type];
  const x0 = ra.left + ra.width / 2 - r.left, y0 = ra.top + ra.height / 2 - r.top;
  const x1 = rb.left + rb.width / 2 - r.left, y1 = rb.top + rb.height / 2 - r.top;
  p.style.left = x0 + 'px'; p.style.top = y0 + 'px';
  arena.append(p);
  const spin = type === 'planta' ? 360 : 0;
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.5) rotate(0)', opacity: 1 },
    { transform: `translate(calc(-50% + ${x1 - x0}px),calc(-50% + ${y1 - y0}px)) scale(1) rotate(${spin}deg)`, opacity: 1 }
  ], { duration: 280, easing: 'ease-in' }).onfinish = () => p.remove();
  a.animate([{ translate: '0 0' }, { translate: `${x1 > x0 ? 28 : -28}px 0` }, { translate: '0 0' }], 200);
}

// Entrada caminando: el equipo desde la izquierda, el rival desde la derecha
const WALK_MS = 1300;

function walkIn(side) {
  const el = $('#' + side);
  if (!el) return;
  const dx = (side === 'al' ? -1 : 1) * $('#arena').clientWidth * 0.6;
  el.animate([{ translate: dx + 'px 0' }, { translate: '0 0' }],
    { duration: WALK_MS, easing: 'ease-out' });
  if (B) B.t0 = Date.now() + WALK_MS;
  const sc = $('#scene');
  sc.classList.add('walk'); // el camino se desplaza mientras se camina
  clearTimeout(walkIn.t);
  walkIn.t = setTimeout(() => sc.classList.remove('walk'), WALK_MS);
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
  const cl = document.body.classList;
  const open = cl.contains('panelopen') && !cl.contains('away');
  const bottom = ar.bottom - 8 - (open ? 0 : Math.min(PANEL_H, ar.height * 0.5));
  const low = ar.top + ar.height * 0.35 + 24; // por debajo del cartel de oleada
  const top = Math.max($('#team').getBoundingClientRect().bottom + 4,
    open ? Math.min(low, bottom - h) : low);
  const dy = Math.round((top + bottom) / 2 - (base + h / 2));
  for (const id of ['al', 'en']) {
    const el = $('#' + id);
    el.dataset.dy = dy;
    el.style.transform = `translateY(${dy}px)`;
  }
}
addEventListener('resize', centerCombat);

// Número de daño flotante (sup = eficaz, low = poco eficaz)
function floatDmg(side, n, e) {
  floatAt(side, n + (e > 1 ? '!' : ''), 'dmg' + (e > 1 ? ' sup' : e < 1 ? ' low' : ''), 0.3);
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
