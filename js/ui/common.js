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
  `<div class="slot r${SPECIES[m.s].r}" data-u="${m.u}">${img(m)}<span>${top}</span><em>${sub}</em></div>`;

function bindSlots(root) {
  $$(root + ' .slot[data-u]').forEach(e => {
    e.onclick = () => showMon(+e.dataset.u);
  });
}

function renderTop() {
  $('#gold').textContent = S.gold;
  $('#cry').textContent = S.cry;
  $('#flv').textContent = S.forgeLv;
  $('#fcost').textContent = forgeCost();
  const caught = Object.values(S.dex).filter(v => v === 2).length;
  $('#dexc').textContent = caught + '/' + (SPECIES.length - 1);
}

// top = panel en la mitad superior: el combate sigue visible y pulsable debajo
let stash = null; // panel de forja pendiente mientras se ve un detalle desde otra pantalla

function modal(html, top = false) {
  const md = $('#modal');
  if (!top && !stash && !md.hidden && md.classList.contains('top')) {
    stash = md.firstElementChild; // se conserva con sus eventos
  }
  md.classList.toggle('top', top);
  $('#modal').style.paddingBottom = '';
  $('#modal').innerHTML = `<div class="box">${html}</div>`;
  $('#modal').hidden = false;
  if (top) dockModal();
}

// El panel "top" se apoya justo encima de la barra de forja (sin taparla). El combate NO se
// mueve ni se encoge: el panel solo cubre la parte baja del campo, donde no hay bichos
function dockModal() {
  const md = $('#modal');
  md.style.paddingBottom = innerHeight - $('#bottom').getBoundingClientRect().top + 4 + 'px';
}

function closeModal() {
  const md = $('#modal');
  if (stash) { // vuelve el panel de forja que estaba pendiente
    md.classList.add('top');
    md.replaceChildren(stash);
    stash = null;
    dockModal();
    return;
  }
  md.hidden = true;
  const cur = $('nav .on');
  // PC y Granja se repintan al cerrar un panel (equipo/guardadas/objetos cambian)
  if (cur && ['pc', 'farm'].includes(cur.dataset.s)) screen(cur.dataset.s);
}

function statRow(m, st, i) {
  const w = m.iv[i] / 31 * 100;
  return `<tr><td class="${natCls(m, i)}">${STAT_NAMES[i]}${natMark(m, i)}</td><td>${st[i]}</td>
    <td><div class="ivb"><i style="width:${w}%"></i></div></td>
    <td>${m.iv[i]}</td><td class="ev">+${m.ev[i]}</td></tr>`;
}

function monCard(m) {
  const st = stats(m);
  const rows = STAT_NAMES.map((_, i) => statRow(m, st, i)).join('');
  return `<div class="card">${img(m, 'big')}<div>
    <b>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</b> Nv.${m.lv} ${rarTag(m.s)} ${typeTags(m.s)}
    <div class="small">Naturaleza ${natLabel(m)} · IV ${ivPct(m)}%
      · Poder ${power(m)}</div>
    <table>${rows}</table></div></div>`;
}
