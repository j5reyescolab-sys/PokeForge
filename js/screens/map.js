// Pantalla Aventura: lista de zonas, cambiar de zona
function zoneHtml(z, i) {
  const lock = i > S.maxZone;
  const cls = (lock ? 'lock ' : '') + (i === S.zone ? 'cur' : '');
  const mons = z.pool.map(s => S.dex[s]
    ? `<img class="mini" src="${sprite(s)}">`
    : '<span class="mini q">?</span>').join('');
  return `<div class="zone ${cls}" data-z="${i}" style="border-color:${z.bg}">
    <b>${lock ? '🔒 ' : ''}${z.n}</b>
    <span class="small">Nv. ${z.lv[0]}-${z.lv[1]} · ${z.boss.n}</span>
    <div>${mons}</div></div>`;
}

SCREENS.map = {
  html: () => `<h3>Aventura</h3>` + ZONES.map(zoneHtml).join(''),
  bind() {
    $$('#panel .zone').forEach(e => e.onclick = () => {
      const i = +e.dataset.z;
      if (i > S.maxZone) return;
      S.zone = i; S.wave = 1;
      save(); startWave(true); screen('game'); // cambiar de ruta revive al equipo
    });
  },
};
