// Forja automática: guarda especies nuevas y shinies,
// captura la nueva y libera al peor si la nueva es mejor y libera el resto

const AUTO_LOG = []; // últimas decisiones (solo en pantalla, no se guarda)

function logAuto(m, txt, cls) {
  const star = m.sh ? '✨' : '';
  AUTO_LOG.unshift({ cls, html: `${star}${SPECIES[m.s].n} Nv.${m.lv} · IV ${ivPct(m)}% — ${txt}` });
  AUTO_LOG.length = Math.min(AUTO_LOG.length, 4);
  renderAutoLog();
}

function renderAutoLog() {
  $('#autolog').innerHTML = S.auto
    ? AUTO_LOG.map(l => `<div class="${l.cls}">${l.html}</div>`).join('') : '';
}

function autoDecide(m) {
  const same = sameLine(m.s), p = ivPct(m);
  const star = m.sh ? '✨ ' : '';
  const isNew = !same.length;
  const best = [...same].sort((a, b) => ivScore(b) - ivScore(a))[0];
  const better = best && ivScore(m) > ivScore(best); // supera a tu mejor: se guarda siempre
  const canKeep = same.length < MAX_SPECIES;
  if (canKeep && (isNew || m.sh || better || p >= S.autoMin)) {
    keep(m, isNew ? 'team' : 'pc');
    logAuto(m, isNew ? 'nueva, al equipo' : 'guardada en el PC', 'ok');
    if (isNew || m.sh) toast(`${star}${SPECIES[m.s].n} guardado`);
    return;
  }
  const worst = same.filter(x => !x.sh).sort((a, b) => ivScore(a) - ivScore(b))[0];
  if (worst && (m.sh || ivScore(m) > ivScore(worst))) return replaceMon(worst, m);
  S.gold += sellPrice(m); releaseXp(m);
  logAuto(m, `liberada +${sellPrice(m)}💰`, 'no');
  renderTop();
}

function replaceMon(old, m) {
  const ti = S.team.indexOf(old);
  if (ti >= 0) S.team[ti] = m;
  else S.pc[S.pc.indexOf(old)] = m;
  S.gold += sellPrice(old); releaseXp(old);
  const star = m.sh ? '✨ ' : '';
  logAuto(m, `captura y libera al peor IV ${ivPct(old)}% (+${sellPrice(old)}💰)`, 'up');
  toast(`${star}${SPECIES[m.s].n} capturado: IV ${ivPct(m)}% (liberado el de ${ivPct(old)}%)`);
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
