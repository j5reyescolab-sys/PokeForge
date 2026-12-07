// Pantalla Dex: dos pestañas, Normal (S.dex: 1 = visto/silueta, 2 = capturado) y
// Shiny (S.dexS: 2 = capturado alguna vez; los rivales nunca son shiny, así que no hay "visto")
let DEXV = 'n'; // pestaña activa: 'n' normal, 's' shiny
const DEXF = { type: '', rar: '', q: '' }; // filtros (se recuerdan)

const dexCount = d => Object.values(d).filter(v => v === 2).length;

function dexCell(sp, id) {
  const shiny = DEXV === 's', v = (shiny ? S.dexS : S.dex)[id];
  if (!v) return `<div class="slot empty" data-id="${id}">?<span>N.º ${id} ???</span></div>`;
  const cls = v === 1 ? 'seen' : '';
  return `<div class="slot r${sp.r}" data-id="${id}">
    <img class="spr ${cls}" src="${sprite(id, shiny)}">
    <span>N.º ${id} ${shiny ? '✨' : ''}${sp.n}</span>${v === 2 ? rarTag(id) : ''}</div>`;
}

function dexTabs() {
  const n = SPECIES.length - 1;
  const tab = (v, txt, c) => `<button class="${DEXV === v ? '' : 'sec'}" data-v="${v}">${txt} ${c}/${n}</button>`;
  return `<div class="row dexTabs">${tab('n', 'Normal', dexCount(S.dex))}
    ${tab('s', '✨ Shiny', dexCount(S.dexS))}</div>`;
}

// Con filtro activo solo salen las especies ya vistas (las ocultas no se pueden filtrar: spoiler)
function dexGrid() {
  const on = DEXF.type || DEXF.rar || DEXF.q.trim(), d = DEXV === 's' ? S.dexS : S.dex;
  const cells = SPECIES.slice(1).map((sp, i) => [sp, i + 1])
    .filter(([, id]) => !on || (d[id] && filterOk(DEXF, id)))
    .map(([sp, id]) => dexCell(sp, id)).join('');
  return cells || '<p class="small">Nada que mostrar con este filtro.</p>';
}

// Pulsar una casilla: ficha de la especie (las no vistas siguen ocultas)
function bindDexCells() {
  $$('#dexGrid .slot[data-id]').forEach(e => e.onclick = () => {
    const id = +e.dataset.id, shiny = DEXV === 's';
    if ((shiny ? S.dexS : S.dex)[id]) showSpecies(id, shiny);
    else toast(shiny ? 'Aún no tienes este shiny' : 'Aún no has visto a esta criatura');
  });
}

SCREENS.dex = {
  html: () => `<h3>Dex</h3>${dexTabs()}<div class="pcf">${filterBox(DEXF, 'dx')}</div>
    <div class="grid" id="dexGrid">${dexGrid()}</div>`,
  bind() {
    $$('#panel .dexTabs button').forEach(b => b.onclick = () => { DEXV = b.dataset.v; screen('dex'); });
    bindFilterBox(DEXF, 'dx', () => { $('#dexGrid').innerHTML = dexGrid(); bindDexCells(); });
    bindDexCells();
  },
};
