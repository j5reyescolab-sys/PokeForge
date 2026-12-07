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

// Lo que la forja iba a liberar: con «Acumular» activo y hueco, va al almacén; si no, se libera
// como siempre (nunca una bloqueada). why = motivo para el registro
function releaseOrHold(m, why = '') {
  if (S.fg.hold && !m.lk) {
    if (holdAdd(m)) {
      holdWarned = false;
      logAuto(m, `acumulada (${S.hold.length}/${HOLD_MAX})`, 'up');
      return true;
    }
    if (!holdWarned) { holdWarned = true; toast(`📦 Almacén completo (${HOLD_MAX}/${HOLD_MAX})`); }
  }
  S.gold += sellPrice(m);
  const xp = releaseXp(m);
  logAuto(m, why ? `liberada: ${why} (${relText(m, xp)})` : `liberada ${relText(m, xp)}`, 'no');
  renderTop(); renderTeam();
  return false;
}
