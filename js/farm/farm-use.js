// Objetos de la granja, usados desde el detalle de una criatura (PC o equipo):
// 🍬 Subir nivel (caramelo) · 🪽 Cambiar naturaleza (menta)

// Filas de botones para el detalle de m; los que no tienen objetos salen apagados
function useButtonsHtml(m) {
  const b = (id, ico, txt, k) =>
    `<button class="sec" id="${id}"
      ${invN(k) < 1 || (id === 'uc' && atCap(m)) ? 'disabled' : ''}>${ico} ${txt} <b>×${invN(k)}</b></button>`;
  return `<div class="row useRow">${b('uc', '🍬', 'Subir nivel', 'candy')}
    ${b('un', '🪽', 'Naturaleza', 'mint').replace('disabled', '')}</div>${candyBtnsHtml(m)}`;
  // (la cuadrícula de naturalezas se abre siempre, para consultar, aunque no haya mentas)
}

// Vuelve a la ficha de la criatura (ya con los cambios), sin cerrar el modal (conserva las
// flechas: ver refreshFicha en ui/team.js), y repinta el equipo y la pantalla de detrás
function backToMon(m) {
  save(); renderTeam(); repaintScreen();
  refreshFicha(m.u);
}

function bindUse(m) {
  $('#uc').onclick = () => { if (useCandy(m)) { toast(`${SPECIES[m.s].n} sube a Nv.${m.lv}`); backToMon(m); } };
  $('#un').onclick = () => pickNature(m);
  bindCandies(m);
}

// La naturaleza se cambia en la cuadrícula 5x5 (pickNature, ui/natgrid.js)
