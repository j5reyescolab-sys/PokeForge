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

// Intercambia t (del equipo) con p (del PC): cada uno ocupa el sitio del otro
function swapMon(t, p) {
  const i = S.team.indexOf(t), j = S.pc.indexOf(p);
  if (i < 0 || j < 0) return;
  S.team[i] = p; S.pc[j] = t;
  afterTeamChange(p, true);
}

// Desde la ficha de un bicho del equipo: elegir con cuál del PC se intercambia
function showSwapPicker(t) {
  if (!S.pc.length) return toast('No hay bichos en el PC');
  const list = S.pc.slice().sort((a, b) => power(b) - power(a));
  const cells = list.map(m => slotHtml(m, SPECIES[m.s].n, `Nv.${m.lv} · ${ivPct(m)}%`)).join('');
  closeModal();
  modal(`<h3>Intercambiar a ${SPECIES[t.s].n} Nv.${t.lv}</h3>
    <div class="small">Toca el bicho del PC que entra al equipo en su lugar.</div>
    <div class="grid">${cells}</div>
    <div class="row"><button id="sx">Cerrar</button></div>`);
  $('#sx').onclick = closeModal;
  $$('#modal .slot[data-u]').forEach(e => e.onclick = () => {
    const p = S.pc.find(x => x.u === +e.dataset.u);
    if (p) swapMon(t, p);
  });
}

function bindPicker(m) {
  $$('#modal .slot[data-pi]').forEach(e => {
    e.onclick = () => placeInSlot(m, +e.dataset.pi);
  });
}
