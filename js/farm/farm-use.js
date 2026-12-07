// Objetos de la granja, usados desde el detalle de una criatura (PC o equipo):
// 🍬 Subir nivel (caramelo) · 🪽 Cambiar naturaleza (menta)

// Filas de botones para el detalle de m; los que no tienen objetos salen apagados
function useButtonsHtml(m) {
  const b = (id, ico, txt, k) =>
    `<button class="sec ${id === 'uc' && atCap(m) ? 'maxed' : ''}" id="${id}"
      ${invN(k) < 1 ? 'disabled' : ''}>${ico} ${txt} <b>×${invN(k)}</b></button>`;
  return `<div class="row useRow">${b('uc', '🍬', 'Subir nivel', 'candy')}
    ${b('un', '🪽', 'Cambiar naturaleza', 'mint')}</div>${candyBtnsHtml(m)}`;
}

// Vuelve al detalle de la criatura (ya con los cambios) y repinta el equipo
function backToMon(m) {
  save(); renderTeam(); closeModal(); showMon(m.u);
}

function bindUse(m) {
  $('#uc').onclick = () => { if (useCandy(m)) { toast(`${SPECIES[m.s].n} sube a Nv.${m.lv}`); backToMon(m); } };
  $('#un').onclick = () => pickNature(m);
  bindCandies(m);
}

const natPlain = n => {
  const up = 1 + Math.floor(n / 5), dn = 1 + n % 5;
  return up === dn ? `${NATURES[n]} (neutra)` : `${NATURES[n]} ▲${STAT_NAMES[up]} ▼${STAT_NAMES[dn]}`;
};

function pickNature(m) {
  const opts = NATURES.map((_, n) =>
    `<option value="${n}" ${m.nat === n ? 'selected' : ''}>${natPlain(n)}</option>`).join('');
  modal(`<h3>🪽 ${SPECIES[m.s].n}</h3><div class="small">Ahora: ${natLabel(m)}</div>
    <select id="fnat">${opts}</select>
    <div class="row"><button id="fok">Cambiar (1 🪽)</button><button class="sec" id="fx">Volver</button></div>`);
  $('#fx').onclick = () => backToMon(m);
  $('#fok').onclick = () => {
    if (useMint(m, +$('#fnat').value)) { toast('Naturaleza cambiada'); backToMon(m); }
  };
}
