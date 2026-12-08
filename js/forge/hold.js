// Criaturas acumuladas (sin DOM): almacén de HOLD_MAX en S.hold, parte de la forja. Nunca
// sustituye ni borra nada solo: si está lleno no entra nadie más. Lo que sale va a la colección
// (respetando el máximo por línea), se bloquea o se descarta a propósito (las bloqueadas, nunca).
const HOLD_MAX = 10;
const holdFull = () => S.hold.length >= HOLD_MAX;
let holdWarned = false; // un solo aviso de «lleno» mientras siga lleno

// Entra al almacén. false = lleno o ya estaba (no se duplica)
function holdAdd(m) {
  if (holdFull() || S.hold.some(x => x.u === m.u)) return false;
  S.hold.push(m);
  return true;
}

// Pasa a la colección (PC). false = no cabe en su línea (maxSp): se queda donde está
function holdTake(m) {
  if (!S.hold.includes(m) || countSp(m.s) >= maxSp(m.s)) return false;
  S.hold = S.hold.filter(x => x !== m);
  S.pc.push(m);
  return true;
}

// Descarte voluntario: da oro y EXP como liberar. Una bloqueada nunca se descarta
function holdDiscard(m) {
  if (!S.hold.includes(m) || m.lk) return false;
  S.hold = S.hold.filter(x => x !== m);
  S.gold += sellPrice(m);
  return releaseXp(m);
}

// Cola de decisiones: con «Acumular» activo (por defecto), una forjada con la línea llena que
// mejora a alguien NO abre el cuadro: se apila aquí (hasta HOLD_MAX) y la decides después con
// «Quedarme el antiguo» / «Capturar al mejor» (holdKeepOld / holdSwap). Con 10 pendientes la
// forja se detiene (forgeBlocked) hasta que decidas alguna
const forgeBlocked = () => {
  if (!S.fg.queue || !holdFull()) { holdWarned = false; return false; }
  if (!holdWarned) { holdWarned = true; toast(`📦 ${HOLD_MAX} pendientes: decide alguna para seguir forjando`); }
  return true;
};

// A quién sustituiría m (la peor de su línea, no bloqueada ni shiny), o null si no mejora a nadie
function holdWorst(m) {
  if (countSp(m.s) < maxSp(m.s)) return null;
  const w = worstOf(sameLine(m.s));
  return w && (m.sh || ivScore(m) > ivScore(w)) ? w : null;
}

// «Capturar al mejor»: entra m y sale la peor de su línea (replaceMon da oro y EXP)
function holdSwap(m) {
  const w = holdWorst(m);
  if (!w || !S.hold.includes(m)) return false;
  S.hold = S.hold.filter(x => x !== m);
  replaceMon(w, m);
  return true;
}

// «Quedarme el antiguo»: la nueva se libera (oro + EXP). Una bloqueada no
const holdKeepOld = m => holdDiscard(m);

// Lo que la forja iba a liberar (no mejora a nadie): se libera como siempre. why = motivo
function releaseOrHold(m, why = '') {
  S.gold += sellPrice(m);
  const xp = releaseXp(m);
  logAuto(m, why ? `liberada: ${why} (${relText(m, xp)})` : `liberada ${relText(m, xp)}`, 'no');
  renderTop(); renderTeam();
  return false;
}
