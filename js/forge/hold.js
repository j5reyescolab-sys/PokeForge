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
  if (!holdWarned) { holdWarned = true; toast(`📦 ${HOLD_MAX} pendientes: decide alguna para seguir forjando`, true); }
  return true;
};

// A quién sustituiría m (la peor de su línea, no bloqueada ni shiny), o null si no mejora a nadie
function holdWorst(m) {
  if (countSp(m.s) < maxSp(m.s)) return null;
  const w = worstOf(sameLine(m.s));
  return w && (m.sh || ivScore(m) > ivScore(w)) ? w : null;
}

// Con qué comparar m: su peor sustituible (línea llena) o, con hueco, su mejor. Aunque m no mejore
// a nadie. null si no tienes de su línea
function holdRef(m) {
  const line = sameLine(m.s);
  if (!line.length) return null;
  if (countSp(m.s) < maxSp(m.s)) return [...line].sort((a, b) => ivScore(b) - ivScore(a))[0];
  return worstOf(line) || [...line].sort((a, b) => ivScore(a) - ivScore(b))[0]; // todo 🔒/shiny: la más floja
}

// «Capturar al mejor»: entra m y sale la peor de su línea (replaceMon da oro y EXP).
// force = aunque no la mejore (por su naturaleza, etc.): «Sustituir igualmente»
function holdSwap(m, force = false) {
  const w = force && countSp(m.s) >= maxSp(m.s) ? worstOf(sameLine(m.s)) : holdWorst(m);
  if (!w || !S.hold.includes(m)) return false;
  S.hold = S.hold.filter(x => x !== m);
  replaceMon(w, m);
  return true;
}

// «Capturar a todos»: de la mejor IV a la peor, cada pendiente entra a la colección si hay hueco en
// su línea o sustituye a la peor no bloqueada (holdSwap = «Capturar al mejor»). Las que no mejoran a
// nadie se quedan pendientes (decides tú). Devuelve {took, swapped, left}
function holdCaptureAll() {
  const r = { took: 0, swapped: 0, left: 0 };
  [...S.hold].sort((a, b) => ivScore(b) - ivScore(a)).forEach(m => {
    if (holdTake(m)) r.took++;
    else if (holdSwap(m)) r.swapped++;
    else r.left++;
  });
  return r;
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
