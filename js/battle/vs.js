// Pantalla VS antes del jefe (oleada 10): detiene las oleadas (B.t0), barrido de entrada, tu
// equipo frente al del jefe (nombre, nivel, tipos, rasgos) y el combate sigue solo al acabar.
// Tocar la pantalla la salta. Datos del jefe: battle/bosses.js. También la barra de oleadas
// (renderPips) y los avisos de los rasgos del jefe (bossShout)
const VS_MS = 3200;

function vsMon(m, lv) {
  return `<div class="vsm">${img(m, '')}<span>${typeIcons(m.s)} Nv.${lv ?? m.lv}</span></div>`;
}

function showVs() {
  if (!B || document.hidden || document.body.classList.contains('away')) return; // en segundo plano no se enseña (sigue el combate)
  const p = bossProfile(S.zone, S.mode), bb = B;
  const ms = pace(VS_MS);
  B.t0 = Date.now() + ms + 600; // pausa: tick() no actúa hasta entonces
  const tr = p.traits.map(k => `${BOSS_TRAITS[k].ico} ${BOSS_TRAITS[k].n}`).join(' · ');
  const d = document.createElement('div');
  d.id = 'vs';
  d.innerHTML = `<div class="vsside al">${trDuoHtml('pop')} <b>${S.name || 'Tú'}</b>
      <div class="vst">${S.team.map(m => vsMon(m)).join('')}</div></div>
    <div class="vsx">VS</div>
    <div class="vsside en"><b>${p.n}</b>
      <div class="small">${'★'.repeat(p.stars)}${'☆'.repeat(5 - p.stars)} · ${tr}</div>
      <div class="vst">${B.en.map(f => vsMon(f.m)).join('')}</div>
      <div class="small">Débil a ${p.weak.map(t => TYPE_ICON[t]).join('')}</div></div>`;
  d.style.setProperty('--vs', ms + 'ms');
  $('#arena').append(d);
  const end = () => {
    if (!d.isConnected) return;
    d.classList.add('out');
    setTimeout(() => d.remove(), 400);
    if (B === bb) B.t0 = Math.min(B.t0, Date.now() + 400);
  };
  d.onclick = end;
  setTimeout(end, ms);
}

// Barra de oleadas: 9 tramos + 👑 del jefe; debajo, los tipos de los rivales de esta oleada
function renderPips() {
  $('.prog').style.display = 'none';
  const w = S.wave, ic = t => TYPE_ICON[t];
  $('#pips').innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<i class="${i + 1 < w ? 'ok' : i + 1 === w ? 'cur' : ''}"></i>`).join('')
    + `<b class="${w === 10 ? 'cur' : ''}" title="Jefe">👑</b>`;
  const types = [...new Set(B.en.flatMap(f => SPECIES[f.m.s].t))];
  const p = w === 10 ? bossProfile(S.zone, S.mode) : null;
  $('#foeT').innerHTML = `Rivales: ${types.map(ic).join('')}`
    + (p ? ` · débil a ${p.weak.map(ic).join('')}` : '');
}

// Un rasgo del jefe salta en combate: cartel sobre él
function bossShout(side, f, k) {
  const t = BOSS_TRAITS[k];
  floatAt(side, `${t.ico} ${t.n}!`, 'stg boss', 0.1);
  setHp(side, f);
  logLine(`${t.ico} ${SPECIES[f.m.s].n}: ${t.n} — ${t.d}`, 'up');
}
