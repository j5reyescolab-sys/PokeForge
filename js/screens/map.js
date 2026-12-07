// Pantalla Aventura: lista de zonas. Cada zona desbloqueada muestra sus botones ▶ Entrar y
// 🔁 Repetir (visibles, sin pulsar antes); pulsar un bicho de la zona abre su ficha sin entrar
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
