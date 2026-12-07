// Pantalla Aventura: lista de zonas. Cada zona desbloqueada muestra sus botones ▶ Entrar y
// 🔁 Repetir (visibles, sin pulsar antes); pulsar un bicho de la zona abre su ficha sin entrar
// Tipo principal del jefe (el más repetido en su equipo; empate = el primero) y sus debilidades
function bossInfo(z) {
  const all = z.boss.team.flatMap(([id]) => SPECIES[id].t);
  const cnt = t => all.filter(x => x === t).length;
  const main = all.reduce((m, t) => (cnt(t) > cnt(m) ? t : m), all[0]);
  const weak = Object.keys(TYPES).filter(a => eff(a, [main]) >= 2);
  const ic = t => `<span title="${t}">${TYPE_ICON[t]}</span>`;
  return `<div class="small">Jefe: ${ic(main)} · Débil a: ${weak.map(ic).join(' ')}</div>`;
}

// Bichos que salen en la zona: los que ya tienes en color, los que no, en gris
function zoneMons(z) {
  const all = [...new Set([...z.pool, ...(z.rare || [])])];
  return all.map(s => `<img class="mini ${S.dex[s] === 2 ? '' : 'no'}" data-s="${s}"
    title="${SPECIES[s].n}" src="${sprite(s)}">`).join('');
}

function zoneHtml(z, i) {
  const lock = i > modeMax();
  const cls = (lock ? 'lock ' : '') + (i === S.zone ? 'cur' : '');
  const mons = zoneMons(z);
  const here = i === S.zone, on = v => (here && S.repeat === v ? ' on' : ''); // modo activo
  const btns = lock ? '' : `<div class="row zbtn">
    <button class="${on(false)}" data-z="${i}" data-r="0">▶ Entrar</button>
    <button class="rep${on(true)}" data-z="${i}" data-r="1">🔁 Repetir</button></div>`;
  return `<div class="zone ${cls}" data-z="${i}" style="border-color:${z.bg}">
    <b>${lock ? '🔒 ' : ''}${z.n}</b>
    <span class="small">Nv. ${z.lv[0]}-${z.lv[1]} · ${z.boss.n}</span>
    ${bossInfo(z)}
    <div>${mons}</div>${btns}</div>`;
}

// repeat = true: te quedas en la zona repitiéndola (no avanza al vencer al jefe)
function goZone(i, repeat) {
  S.zone = i; S.wave = 1; S.repeat = repeat;
  save(); startWave(true); renderTop(); // cambiar de ruta revive al equipo; NO cambia de pantalla
  toast('Ruta: ' + ZONES[i].n);
  screen('map'); // solo repinta el mapa para marcar la ruta activa
}

// Pestañas de modo: Normal / Difícil / Experto (cada uno con su avance; se abren en orden)
function modeTabs() {
  return '<div class="row dexTabs">' + MODES.map((m, k) => `<button data-k="${k}"
    class="${k === S.mode ? '' : 'sec'}">${modeUnlocked(k) ? '' : '🔒 '}${m.n}</button>`).join('')
    + `</div><p class="small"><b>${MODES[S.mode].n}</b>: ${MODES[S.mode].d}. Las demás no pelean.
    ${S.mode < MODES.length - 1 && !modeUnlocked(S.mode + 1)
      ? `Para abrir el siguiente: vence al jefe final ${S.done[S.mode] ? '✔' : '✘'} y captura
        todos los legendarios (faltan ${legendsLeft()}).` : ''}</p>`;
}

const bindMinis = () =>
  $$('#panel .mini[data-s]').forEach(m => m.onclick = () => showSpecies(+m.dataset.s));

// Botones ▶ Entrar / 🔁 Repetir (de la lista y de la tarjeta del mapa)
function bindZoneButtons() {
  $$('#panel .zbtn button').forEach(b => b.onclick = () => {
    const i = +b.dataset.z;
    if (i <= modeMax()) goZone(i, b.dataset.r === '1');
  });
}

const viewTabs = () => `<div class="row dexTabs">
  <button data-v="map" class="${MAPVIEW === 'map' ? '' : 'sec'}">🗺 Mapa</button>
  <button data-v="list" class="${MAPVIEW === 'list' ? '' : 'sec'}">📋 Lista</button></div>`;

SCREENS.map = {
  html: () => `<h3>Aventura</h3>${modeTabs()}${viewTabs()}`
    + (MAPVIEW === 'map' ? mapViewHtml() : `<p class="small"><b>▶ Entrar</b>: al vencer al jefe
      pasas a la zona siguiente. <b>🔁 Repetir</b>: te quedas en la zona repitiéndola sin parar.</p>`
      + ZONES.map(zoneHtml).join('')),
  bind() {
    $$('#panel .dexTabs button[data-k]').forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if (!modeUnlocked(k)) return toast(`Vence al jefe final y captura todos los legendarios (faltan ${legendsLeft()})`);
      setMode(k); screen('map');
    });
    $$('#panel .dexTabs button[data-v]').forEach(b => b.onclick = () => {
      MAPVIEW = b.dataset.v; screen('map');
    });
    bindZoneButtons();
    if (MAPVIEW === 'map') mapViewBind();
    bindMinis();
  },
};
