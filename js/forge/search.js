// Búsqueda automática de la forja: cada criatura recién forjada se comprueba contra el perfil
// activo (S.fg.act). Si cumple: aviso destacado, bloqueo automático (opción), parada de la forja
// auto (opción) y se guarda SIN perderla: en su línea, si no en el almacén, si no decides tú.
// No toca IV ni naturaleza: solo lee lo que ya generó makeMon (forge.js)
const activeProf = () => (S.fg.prof[S.fg.act] || null);

// Devuelve true si la criatura era una coincidencia y ya está atendida (forge() no hace más)
function searchRoute(m) {
  const p = activeProf();
  if (!p || !matchMon(m, p)) return false;
  if (S.fg.lock) m.lk = true; // bloqueo automático: nunca se libera ni sustituye por error
  hitAlert(m, p);
  if (S.fg.stop && S.auto) { S.auto = false; renderAuto(); }
  if (countSp(m.s) < maxSp(m.s)) { autoCapture(m); return true; } // hay hueco en su línea
  if (holdAdd(m)) { // línea llena: al almacén (no se pisa nada)
    logAuto(m, `🎯 acumulada (${S.hold.length}/${holdCap()})`, 'hit');
    return true;
  }
  showHitFull(m); // línea y almacén llenos: decides tú; la forja espera
  return true;
}

function hitAlert(m, p) {
  const sp = SPECIES[m.s].n;
  toast(`🎯 ¡Coincide con «${p.n}»! ${m.sh ? '✨ ' : ''}${sp} Nv.${m.lv} · IV ${ivScore(m)}/186`);
  logLine(`🎯 ${m.sh ? '✨' : ''}${sp} Nv.${m.lv} · ${NATURES[m.nat]} · IV ${m.iv.join('/')}`, 'hit');
}

// Coincidencia con línea y almacén llenos: nada se sobrescribe sin que lo decidas
function showHitFull(m) {
  const worst = worstOf(sameLine(m.s)), same = sameLine(m.s);
  modal(`<h3>🎯 ¡Coincidencia!</h3>${monCard(m)}
    <div class="small">Tienes ${same.length}/${maxSp(m.s)} de su línea y el almacén está lleno
      (${holdCap()}/${holdCap()}). Está 🔒 protegida: elige qué hacer.</div>
    <div class="row">
      <button id="hs" ${worst ? '' : 'disabled'}>Sustituir al peor<br>
        <small>${worst ? `IV ${ivPct(worst)}% → sale (+${sellPrice(worst)}💰)` : 'no hay ninguno libre'}</small></button>
      <button class="sec" id="hh">📦 Gestionar acumuladas</button>
      <button class="red" id="hr">Soltarla</button></div>`, true);
  $('#hs').onclick = () => { replaceMon(worst, m); save(); renderTop(); closeModal(); };
  $('#hh').onclick = () => { closeModal(); showHold(); };
  $('#hr').onclick = () => confirmSteps([{ t: '¿Soltar la coincidencia?', ok: 'Sí, soltarla',
    d: `${SPECIES[m.s].n} Nv.${m.lv} · IV ${ivPct(m)}%. No se puede deshacer.` }], () => {
    S.gold += sellPrice(m); releaseXp(m); save(); renderTop(); renderTeam(); closeModal();
  });
}
