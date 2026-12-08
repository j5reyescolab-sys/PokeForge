// Piezas de interfaz reutilizables: cabecera, modal, tarjeta de criatura

const typeTags = s => SPECIES[s].t
  .map(t => `<span class="type" style="background:${TYPES[t]}">${TYPE_ICON[t]} ${t}</span>`)
  .join('');
const typeIcons = s => SPECIES[s].t.map(t => TYPE_ICON[t]).join('');

// Etiqueta de rareza de una especie (color propio; el legendario brilla)
const rarTag = s => `<span class="rar r${SPECIES[s].r}">${RARITY[SPECIES[s].r].n}</span>`;

const img = (m, cls = '') =>
  `<img class="spr ${cls}" src="${sprite(m.s, m.sh)}">`;

// Casilla clicable de criatura (equipo, PC)
const slotHtml = (m, top, sub) =>
  `<div class="slot r${SPECIES[m.s].r} ${m.sh ? 'sh' : ''}" data-u="${m.u}">${m.lk ? '<i class="lk">🔒</i>' : ''}${img(m)}<span>${top}</span><em>${sub}</em></div>`;

// Al pulsar una casilla se abre su ficha, con flechas para pasar por las de su misma cuadrícula
function bindSlots(root) {
  $$(root + ' .slot[data-u]').forEach(e => {
    e.onclick = () => {
      const grid = e.closest('.grid');
      const list = grid ? [...grid.querySelectorAll('.slot[data-u]')].map(x => +x.dataset.u) : null;
      showMon(+e.dataset.u, list);
    };
  });
}

// Fila de flechas ◀ n/total ▶ para ir a la criatura anterior/siguiente de una lista (da la vuelta)
function navHtml(list, cur) {
  if (!list || list.length < 2) return '';
  const pos = `${list.indexOf(cur) + 1} / ${list.length}`;
  return `<div class="row navr"><button id="nvp">◀</button>
    <span class="small">${pos}</span><button id="nvn">▶</button></div>`;
}

function bindNav(list, cur, go) {
  if (!list || list.length < 2) return;
  const i = list.indexOf(cur), n = list.length;
  const prev = () => go(list[(i + n - 1) % n]), next = () => go(list[(i + 1) % n]);
  $('#nvp').onclick = prev;
  $('#nvn').onclick = next;
  // También se pasa de uno a otro deslizando a los lados (dedo o ratón) sobre la ficha
  const box = $('#modal .box'); let x0 = 0, y0 = 0, on = false;
  box.onpointerdown = e => { if (e.target.closest('button,select,input')) return; x0 = e.clientX; y0 = e.clientY; on = true; };
  box.onpointerup = e => {
    if (!on) return; on = false;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  };
  box.onpointercancel = () => { on = false; };
}

// Texto pequeño del botón de forja: coste, cuenta atrás de la mejora o máximo
// Búsqueda por nombre (sin tildes ni mayúsculas) o por número de Dex
const normTxt = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const nameMatch = (id, q) => !q || normTxt(SPECIES[id].n).includes(normTxt(q.trim())) || String(id) === q.trim();
// Filtros tipo/rareza/nombre: f = {type, rar, q}; HTML con select de tipo, select de rareza y buscador
function filterBox(f, pre) {
  const ty = Object.keys(TYPES)
    .map(t => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${TYPE_ICON[t]} ${t}</option>`).join('');
  const ra = [1, 2, 3, 4]
    .map(r => `<option value="${r}" ${+f.rar === r ? 'selected' : ''}>${RARITY[r].n}</option>`).join('');
  return `<select id="${pre}Type"><option value="">Todos los tipos</option>${ty}</select>
    <select id="${pre}Rar"><option value="">Toda rareza</option>${ra}</select>
    <input id="${pre}Q" class="srch" type="search" placeholder="🔍 Buscar por nombre o n.º" value="${f.q}">`;
}
// Engancha los filtros de filterBox; cb se llama al cambiar cualquiera
function bindFilterBox(f, pre, cb) {
  $('#' + pre + 'Type').onchange = e => { f.type = e.target.value; cb(); };
  $('#' + pre + 'Rar').onchange = e => { f.rar = e.target.value; cb(); };
  $('#' + pre + 'Q').oninput = e => { f.q = e.target.value; cb(); };
}
// ¿Cumple la especie id los filtros?
const filterOk = (f, id) => (!f.type || SPECIES[id].t.includes(f.type))
  && (!f.rar || SPECIES[id].r === +f.rar) && nameMatch(id, f.q);

function renderForgeBtn() {
  $('#flv').textContent = S.forgeLv;
  const pd = $('#pend'), n = S.hold.length; // chip «📦 n/10 por decidir» (forge/hold.js)
  pd.hidden = !n;
  pd.textContent = `📦 ${n}/${holdCap()} por decidir`;
  pd.classList.toggle('full', n >= holdCap());
  pd.onclick = () => { if (canOpenPanel()) showHold(); };
  $('#fsub').textContent = forgeMaxed() ? 'Nivel máx.' : S.forgeUp
    ? '⏳ ' + fmtT((S.forgeUp.end - Date.now()) / 1000) : S.maxZone < forgeReq() ? '🔒 ' + ZONES[forgeReq()].n : `Aportar ${forgeCost()}💰 ${S.forgePaid}/${FORGE_PARTS}`;
}

function renderTop() {
  $('#gold').textContent = S.gold;
  $('#cry').textContent = S.cry;
  renderForgeBtn();
  const caught = Object.values(S.dex).filter(v => v === 2).length;
  $('#dexc').textContent = caught + '/' + (SPECIES.length - 1);
  if (typeof renderWho === 'function') renderWho();
}

// top = panel en la mitad superior: el combate sigue visible y pulsable debajo
let stash = null; // panel de forja pendiente mientras se ve un detalle desde otra pantalla

// keep = también guarda el panel de forja pendiente cuando el nuevo es otro panel «top»
function modal(html, top = false, keep = false) {
  const md = $('#modal');
  if ((!top || keep) && !stash && !md.hidden && md.classList.contains('top')) {
    stash = md.firstElementChild; // se conserva con sus eventos
  }
  md.classList.toggle('top', top);
  document.body.classList.toggle('panelopen', top);
  $('#modal').style.paddingBottom = '';
  $('#modal').innerHTML = `<div class="box">${html}</div>`;
  $('#modal').hidden = false;
  if (top) dockModal();
  else centerCombat();
}

// El panel "top" se apoya justo encima de la barra de forja (sin taparla) y el combate se
// acorta lo que mide el panel (--panel-h, ver body.panelopen en el CSS): queda debajo del combate
function dockModal() {
  const md = $('#modal');
  md.style.paddingBottom = innerHeight - $('#bottom').getBoundingClientRect().top + 4 + 'px';
  const h = md.querySelector('.box').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--panel-h', Math.round(h + 8) + 'px');
  centerCombat();
}

// Si cambia el tamaño (girar el móvil...) con un panel de forja abierto, se vuelve a acoplar
addEventListener('resize', () => {
  if (document.body.classList.contains('panelopen') && !$('#modal').hidden) dockModal();
});

function closeModal() {
  const md = $('#modal');
  if (stash) { // vuelve el panel de forja que estaba pendiente
    md.classList.add('top');
    document.body.classList.add('panelopen');
    md.replaceChildren(stash);
    stash = null;
    dockModal();
    return;
  }
  md.hidden = true;
  document.body.classList.remove('panelopen');
  centerCombat();
  repaintScreen();
}

// PC y Granja se repintan al cerrar o cambiar un panel (equipo/guardadas/objetos cambian)
function repaintScreen() {
  const cur = $('nav .on');
  if (cur && ['pc', 'farm'].includes(cur.dataset.s)) screen(cur.dataset.s);
}

function statRow(m, st, i) {
  const w = m.iv[i] / 31 * 100;
  return `<tr><td class="${natCls(m, i)}">${STAT_NAMES[i]}${natMark(m, i)}</td><td class="pw">${st[i]}</td>
    <td><div class="ivb"><i style="width:${w}%"></i></div></td>
    <td class="ivn">${m.iv[i]}</td><td class="ev">+${m.ev[i]}</td></tr>`;
}

// Barra azul de EXP hacia el siguiente nivel (va bajo la de vida)
const xpBar = m => `<div class="xp"><i style="width:${xpFrac(m) * 100}%"></i></div>`;

function xpText(m) {
  if (m.lv >= 100) return 'Nivel máximo';
  if (m.lv >= levelCap()) return `Tope de la zona (Nv.${levelCap()}): sube de zona para seguir`;
  return `Faltan ${xpNeed(m)} EXP para Nv.${m.lv + 1}`;
}

function monCard(m) {
  const st = stats(m);
  const rows = STAT_NAMES.map((_, i) => statRow(m, st, i)).join('');
  return `<div class="card r${SPECIES[m.s].r}">${img(m, 'big')}<div>
    <span class="mhead"><b>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</b> Nv.${m.lv}</span>
    <span class="mtypes">${typeTags(m.s)}</span>
    ${xpBar(m)}<div class="small xpt">${xpText(m)}</div>
    <div class="small">Naturaleza ${natLabel(m)}</div>
    <table><tr class="ivh"><td colspan="2" class="pw">Poder ${power(m)}</td><td colspan="2"
      class="ivn">IV ${ivPct(m)}%</td><td></td></tr>${rows}</table></div></div>`;
}
