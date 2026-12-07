// Pantalla PC: arriba el equipo (azul), abajo la Pokédex de criaturas guardadas con filtros
const PCF = { type: '', sort: 'dex', rar: '' }; // filtro por tipo y orden (se recuerdan al reabrir)

// Cada orden: [etiqueta, función de comparación]
const PC_SORTS = {
  dex:    ['N.º de Pokédex',   (a, b) => a.s - b.s || ivPct(b) - ivPct(a)],
  iv:     ['IV (mejor primero)', (a, b) => ivScore(b) - ivScore(a) || a.s - b.s],
  recent: ['Recientes',       (a, b) => b.u - a.u],
  name:   ['Nombre',           (a, b) => SPECIES[a.s].n.localeCompare(SPECIES[b.s].n)],
  rarity: ['Rareza',           (a, b) => SPECIES[b.s].r - SPECIES[a.s].r || a.s - b.s],
  level:  ['Nivel',            (a, b) => b.lv - a.lv || a.s - b.s],
  stats:  ['Estadísticas',     (a, b) => sum(stats(b)) - sum(stats(a))],
};

function pcSlot(m) {
  return slotHtml(m, `<small>N.º ${m.s}</small> ${SPECIES[m.s].n}`, `Nv.${m.lv} · ${ivPct(m)}%`);
}

function pcList() {
  return S.pc
    .filter(m => !PCF.type || SPECIES[m.s].t.includes(PCF.type))
    .filter(m => !PCF.rar || SPECIES[m.s].r === +PCF.rar)
    .sort(PC_SORTS[PCF.sort][1]);
}

function pcGrid() {
  const cells = pcList().map(pcSlot).join('');
  const empty = '<p class="small">Nada que mostrar con este filtro.</p>';
  return cells || empty;
}

function pcFilters() {
  const ty = Object.keys(TYPES)
    .map(t => `<option value="${t}" ${PCF.type === t ? 'selected' : ''}>${TYPE_ICON[t]} ${t}</option>`)
    .join('');
  const so = Object.entries(PC_SORTS)
    .map(([k, v]) => `<option value="${k}" ${PCF.sort === k ? 'selected' : ''}>${v[0]}</option>`)
    .join('');
  const ra = [1, 2, 3, 4]
    .map(r => `<option value="${r}" ${+PCF.rar === r ? 'selected' : ''}>${RARITY[r].n}</option>`).join('');
  return `<div class="pcf">
    <select id="pcType"><option value="">Todos los tipos</option>${ty}</select>
    <select id="pcRar"><option value="">Toda rareza</option>${ra}</select>
    <select id="pcSort">${so}</select></div>`;
}

SCREENS.pc = {
  html() {
    const team = S.team.map(pcSlot).join('');
    return `<section class="teamBox"><h3>Equipo <span class="tabs">${teamTabsHtml()}</span>
        <small>(${S.team.length}/${TEAM_MAX})</small></h3>
        <div class="grid">${team}</div></section>
      <section class="dexBox"><h3>Pokédex · guardadas (${S.pc.length})</h3>${pcFilters()}
        <div class="grid" id="pcGrid">${pcGrid()}</div></section>`;
  },
  bind() {
    bindSlots('#panel');
    bindTeamTabs('pc');
    const redraw = () => { $('#pcGrid').innerHTML = pcGrid(); bindSlots('#pcGrid'); };
    $('#pcType').onchange = e => { PCF.type = e.target.value; redraw(); };
    $('#pcRar').onchange = e => { PCF.rar = e.target.value; redraw(); };
    $('#pcSort').onchange = e => { PCF.sort = e.target.value; redraw(); };
  },
};
