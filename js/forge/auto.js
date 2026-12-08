// Forja automática: guarda especies nuevas y shinies,
// captura la nueva y libera al peor si la nueva es mejor y libera el resto

const AUTO_LOG = []; // últimos avisos de la forja (solo en pantalla, no se guarda)
const LOG_MS = 8000; // en forja manual cada aviso se borra solo a los 8 s

// Línea del registro de abajo del combate (forja manual y automática; sin mensajes flotantes)
function logLine(html, cls) {
  AUTO_LOG.unshift({ cls, html, t: Date.now() });
  AUTO_LOG.length = Math.min(AUTO_LOG.length, 4);
  renderAutoLog();
  setTimeout(renderAutoLog, LOG_MS + 100);
}

function logAuto(m, txt, cls) {
  const star = m.sh ? '✨' : '';
  logLine(`${star}${SPECIES[m.s].n} Nv.${m.lv} · IV ${ivPct(m)}% — ${txt}`, cls);
}

function renderAutoLog() {
  const list = S.auto ? AUTO_LOG : AUTO_LOG.filter(l => Date.now() - l.t < LOG_MS);
  $('#autolog').innerHTML = list.map(l => `<div class="${l.cls}">${l.html}</div>`).join('');
}

function autoDecide(m) {
  const same = sameLine(m.s), p = ivPct(m);
  const isNew = !same.length, note = smartTxt(smartCheck(m)); // antes de guardar (compara con lo que ya hay)
  const best = [...same].sort((a, b) => ivScore(b) - ivScore(a))[0];
  const better = best && ivScore(m) > ivScore(best); // supera a tu mejor: se guarda siempre
  const canKeep = same.length < maxSp(m.s);
  if (canKeep && (isNew || m.sh || better || p >= S.autoMin)) {
    keep(m, isNew ? 'team' : 'pc');
    logAuto(m, isNew ? 'nueva, al equipo' : `guardada en el PC ${note}`, 'ok');
    const where = S.team.includes(m) ? 'team' : 'pc';
    if (m.sh) toast(`✨ ¡¡SHINY!! ${SPECIES[m.s].n}`); // Auto: avisos sin cuadro, la forja sigue sola
    return; // con hueco: directo al PC, sin cuadro
  }
  const worst = worstOf(same);
  if (worst && (m.sh || ivScore(m) > ivScore(worst) || smartCheck(m).cand)) {
    if (!canKeep) return showForge(m); // línea llena: a pendientes (si caben) o eliges tú
    replaceMon(worst, m);
    if (m.sh) toast(`✨ ¡¡SHINY!! ${SPECIES[m.s].n}`);
    return;
  }
  releaseOrHold(m); // con «Acumular» y hueco, al almacén (forge/hold.js); si no, se libera
}

function replaceMon(old, m) {
  const ti = S.team.indexOf(old);
  if (ti >= 0) S.team[ti] = m;
  else S.pc[S.pc.indexOf(old)] = m;
  S.gold += sellPrice(old); const xp = releaseXp(old);
  logAuto(m, `captura y libera al peor IV ${ivPct(old)}% (${relText(old, xp)})`, 'up');
  renderTeam();
  if (ti >= 0) startWave();
}

function renderAuto() {
  $('#autoS').textContent = S.auto ? 'ON' : 'OFF';
  $('#auto').classList.toggle('on', S.auto);
  renderAutoLog();
}

function toggleAuto() {
  S.auto = !S.auto;
  renderAuto();
  save();
}
