// Pantalla PC: arriba el equipo (azul), abajo la colección de criaturas guardadas (con la tarjeta del entrenador) con filtros
const PCF = { type: '', sort: 'dex', rar: '', q: '' }; // filtro por tipo y orden (se recuerdan al reabrir)

// Cada orden: [etiqueta, función de comparación]
const PC_SORTS = {
  dex:    ['N.º de Dex',   (a, b) => a.s - b.s || ivPct(b) - ivPct(a)],
  iv:     ['IV (mejor primero)', (a, b) => ivScore(b) - ivScore(a) || a.s - b.s],
  recent: ['Recientes',       (a, b) => b.u - a.u],
  name:   ['Nombre',           (a, b) => SPECIES[a.s].n.localeCompare(SPECIES[b.s].n)],
  rarity: ['Rareza',           (a, b) => SPECIES[b.s].r - SPECIES[a.s].r || a.s - b.s],
  level:  ['Nivel',            (a, b) => b.lv - a.lv || a.s - b.s],
  stats:  ['Estadísticas',     (a, b) => sum(stats(b)) - sum(stats(a))],
};

function pcSlot(m) {
  return slotHtml(m, `${SPECIES[m.s].n} <small>Nv.${m.lv}</small>`,
    `IV ${ivPct(m)}%<br>Poder ${power(m)}`);
}

function pcList() {
  return S.pc
    .filter(m => filterOk(PCF, m.s))
    .sort(PC_SORTS[PCF.sort][1]);
}

function pcGrid() {
  const cells = pcList().map(pcSlot).join('');
  const empty = '<p class="small">Nada que mostrar con este filtro.</p>';
  return cells || empty;
}

function pcFilters() {
  const so = Object.entries(PC_SORTS)
    .map(([k, v]) => `<option value="${k}" ${PCF.sort === k ? 'selected' : ''}>${v[0]}</option>`)
    .join('');
  return `<div class="pcf">${filterBox(PCF, 'pc')}<select id="pcSort">${so}</select></div>`;
}

SCREENS.pc = {
  html() {
    // Huecos libres: «+» que late (si hay bichos en el PC) para tocar y elegir quién entra
    const free = Array.from({ length: Math.max(0, TEAM_MAX - S.team.length) },
      () => `<div class="slot empty add ${S.pc.length ? 'can' : ''}">+</div>`).join('');
    const team = S.team.map(pcSlot).join('') + free;
    return `${trCardHtml('pop')}<section class="teamBox"><h3>Equipo <span class="tabs">${teamTabsHtml()}</span>
        <small>(${S.team.length}/${TEAM_MAX})</small></h3>
        <div class="grid">${team}</div></section>
      <section class="dexBox"><h3>Colección · guardadas (${S.pc.length})</h3>${pcFilters()}
        <div class="grid" id="pcGrid">${pcGrid()}</div></section>`;
  },
  bind() {
    bindSlots('#panel');
    bindPcDrag();
    $$('#panel .teamBox .slot.add').forEach(e => e.onclick = showAddToTeam);
    bindTeamTabs('pc');
    const redraw = () => { $('#pcGrid').innerHTML = pcGrid(); bindSlots('#pcGrid'); };
    bindFilterBox(PCF, 'pc', redraw);
    $('#pcSort').onchange = e => { PCF.sort = e.target.value; redraw(); };
  },
};
