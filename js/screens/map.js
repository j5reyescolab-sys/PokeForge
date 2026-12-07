// Pantalla Aventura: lista de zonas. Pulsar una zona pregunta Entrar o Repetir (no entra
// directo); pulsar un bicho de la zona abre su ficha sin entrar
function zoneHtml(z, i) {
  const lock = i > S.maxZone;
  const cls = (lock ? 'lock ' : '') + (i === S.zone ? 'cur' : '');
  const mons = z.pool.map(s => S.dex[s]
    ? `<img class="mini" data-s="${s}" src="${sprite(s)}">`
    : '<span class="mini q">?</span>').join('');
  const rep = i === S.zone && S.repeat ? ' <span class="small">🔁 repitiendo</span>' : '';
  return `<div class="zone ${cls}" data-z="${i}" style="border-color:${z.bg}">
    <b>${lock ? '🔒 ' : ''}${z.n}${rep}</b>
    <span class="small">Nv. ${z.lv[0]}-${z.lv[1]} · ${z.boss.n}</span>
    <div>${mons}</div></div>`;
}

// repeat = true: te quedas en la zona repitiéndola (no avanza al vencer al jefe)
function goZone(i, repeat) {
  S.zone = i; S.wave = 1; S.repeat = repeat;
  save(); startWave(true); screen('game'); // cambiar de ruta revive al equipo
}

function askZone(i) {
  const z = ZONES[i];
  modal(`<h3>${z.n}</h3>
    <div class="small">Nv. ${z.lv[0]}-${z.lv[1]} · Jefe: ${z.boss.n}</div>
    <div class="row"><button id="zin">▶ Entrar</button><button id="zrep">🔁 Repetir</button></div>
    <div class="small"><b>Entrar</b>: avanzas a la zona siguiente al vencer al jefe.<br>
      <b>Repetir</b>: te quedas en esta zona y la repites sin parar.</div>
    <div class="row"><button class="sec" id="zx">Cancelar</button></div>`);
  $('#zin').onclick = () => { closeModal(); goZone(i, false); };
  $('#zrep').onclick = () => { closeModal(); goZone(i, true); };
  $('#zx').onclick = closeModal;
}

SCREENS.map = {
  html: () => `<h3>Aventura</h3>` + ZONES.map(zoneHtml).join(''),
  bind() {
    $$('#panel .zone').forEach(e => e.onclick = () => {
      const i = +e.dataset.z;
      if (i <= S.maxZone) askZone(i);
    });
    $$('#panel .mini[data-s]').forEach(m => m.onclick = ev => {
      ev.stopPropagation(); // no entra en la zona
      showSpecies(+m.dataset.s);
    });
  },
};
