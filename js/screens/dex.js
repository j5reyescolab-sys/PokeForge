// Pantalla Dex: 1 = visto (silueta), 2 = capturado
function dexCell(sp, id) {
  const v = S.dex[id];
  if (!v) return `<div class="slot empty">?<span>N.º ${id} ???</span></div>`;
  const cls = v === 1 ? 'seen' : '';
  return `<div class="slot r${sp.r}"><img class="spr ${cls}" src="${sprite(id)}">
    <span>N.º ${id} ${sp.n}</span>${v === 2 ? rarTag(id) : ''}</div>`;
}

SCREENS.dex = {
  html() {
    const cells = SPECIES.slice(1).map((sp, i) => dexCell(sp, i + 1)).join('');
    return `<h3>Dex</h3><div class="grid">${cells}</div>`;
  },
};
