// Selector visual de hueco: al abrir una criatura del PC se elige a quién sustituir

function pickerHtml(msg = 'Toca un hueco del equipo:') {
  const cells = [];
  for (let i = 0; i < TEAM_MAX; i++) {
    const t = S.team[i];
    cells.push(t
      ? `<div class="slot" data-pi="${i}">${img(t)}<span>${typeIcons(t.s)}${t.lv}</span></div>`
      : `<div class="slot empty" data-pi="${i}">+</div>`);
  }
  return `<div class="small">${msg}</div>
    <div class="picker">${cells.join('')}</div>`;
}

// Mete m (del PC) en el hueco i; si estaba ocupado, esa criatura va al PC
function placeInSlot(m, i) {
  S.pc = S.pc.filter(x => x !== m);
  const old = S.team[i];
  if (old) { S.team[i] = m; S.pc.push(old); }
  else S.team.push(m);
  afterTeamChange(m, true);
}

function bindPicker(m) {
  $$('#modal .slot[data-pi]').forEach(e => {
    e.onclick = () => placeInSlot(m, +e.dataset.pi);
  });
}
