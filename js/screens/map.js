// Pantalla Aventura: lista de zonas. Cada zona desbloqueada muestra sus botones ▶ Entrar y
// 🔁 Repetir (visibles, sin pulsar antes); pulsar un bicho de la zona abre su ficha sin entrar
// Tipos del equipo del jefe y tipos que más les pegan (x2+; "x2" = a cuántos del equipo)
function bossInfo(z) {
  const team = z.boss.team.map(([id]) => SPECIES[id].t);
  const types = [...new Set(team.flat())];
  const weak = Object.keys(TYPES).map(a => [a, team.filter(t => eff(a, t) >= 2).length])
    .filter(w => w[1]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const ic = t => `<span title="${t}">${TYPE_ICON[t]}</span>`;
  const wk = weak.map(([a, n]) => ic(a) + (team.length > 1 ? `<sup>${n}</sup>` : '')).join(' ');
  return `<div class="small">Jefe: ${types.map(ic).join('')} · Débil a: ${wk}</div>`;
}

function zoneHtml(z, i) {
  const lock = i > S.maxZone;
  const cls = (lock ? 'lock ' : '') + (i === S.zone ? 'cur' : '');
  const mons = z.pool.map(s => S.dex[s]
    ? `<img class="mini" data-s="${s}" src="${sprite(s)}">`
    : '<span class="mini q">?</span>').join('');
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
  save(); startWave(true); screen('game'); // cambiar de ruta revive al equipo
}

SCREENS.map = {
  html: () => `<h3>Aventura</h3>
    <p class="small"><b>▶ Entrar</b>: al vencer al jefe pasas a la zona siguiente.
      <b>🔁 Repetir</b>: te quedas en la zona repitiéndola sin parar.</p>`
    + ZONES.map(zoneHtml).join(''),
  bind() {
    $$('#panel .zbtn button').forEach(b => b.onclick = () => {
      const i = +b.dataset.z;
      if (i <= S.maxZone) goZone(i, b.dataset.r === '1');
    });
    $$('#panel .mini[data-s]').forEach(m => m.onclick = () => showSpecies(+m.dataset.s));
  },
};
