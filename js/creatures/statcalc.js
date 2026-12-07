// ÚNICO cálculo de estadísticas del juego: combate, ficha, comparaciones, previsualizaciones y
// pruebas (tools/test-stats.js) usan estas funciones. Sin DOM. Fórmulas en docs/mecanicas.md
// Stats (índice): 0 PS · 1 Atq · 2 Def · 3 AtE · 4 DfE · 5 Vel
const NAT_UP = 1.1, NAT_DN = 0.9, SHINY_MUL = 1.1;
const IV_MAX = 31, EV_MAX_STAT = 252, EV_MAX_TOTAL = 510;

// Naturaleza n (0-24): sube natUp(n) y baja natDn(n) (1-5). Si coinciden, es neutra
const natUp = n => 1 + Math.floor(n / 5);
const natDn = n => 1 + n % 5;
const natNeutral = n => natUp(n) === natDn(n);
const natMulOf = (n, i) => (i === 0 || natNeutral(n) ? 1
  : i === natUp(n) ? NAT_UP : i === natDn(n) ? NAT_DN : 1);

// Un stat: base, IV (0-31), EV (0-252; cuenta cada 4), nivel, multiplicador de naturaleza, shiny
function calcStat(i, base, iv, ev, lv, natMul, sh) {
  const core = Math.floor((2 * base + iv + Math.floor(ev / 4)) * lv / 100);
  const v = i === 0 ? core + lv + 10 : Math.floor((core + 5) * natMul);
  return Math.floor(v * (sh ? SHINY_MUL : 1));
}

// Los 6 stats de una criatura. o = cambios para previsualizar sin tocarla: {nat, ev, iv, lv, sh}
function calcStats(m, o = {}) {
  const p = Object.assign({}, m, o);
  return SPECIES[p.s].b.map((b, i) =>
    calcStat(i, b, p.iv[i], p.ev[i], p.lv, natMulOf(p.nat, i), p.sh));
}

// De dónde sale cada stat final (mismo cálculo, quitando piezas): base (con nivel), +IV, +EV,
// ±naturaleza y +shiny. Las 5 partes suman el stat final
const ZERO6 = [0, 0, 0, 0, 0, 0];
function statParts(m) {
  const s0 = calcStats(m, { iv: ZERO6, ev: ZERO6, nat: 0, sh: false });
  const s1 = calcStats(m, { ev: ZERO6, nat: 0, sh: false });
  const s2 = calcStats(m, { nat: 0, sh: false });
  const s3 = calcStats(m, { sh: false });
  const fin = calcStats(m);
  return fin.map((f, i) => ({ base: s0[i], iv: s1[i] - s0[i], ev: s2[i] - s1[i],
    nat: s3[i] - s2[i], sh: f - s3[i], total: f }));
}

// Etapas de combate (−6…+6) que dan los movimientos: ×(2+e)/2 si sube, ×2/(2−e) si baja.
// Solo duran mientras ese bicho sigue en la oleada (no se guardan)
const STAGE_MAX = 6;
const stageMul = e => (e >= 0 ? (2 + e) / 2 : 2 / (2 - e));
const battleStat = (f, i) => Math.max(1, Math.floor(f.st[i] * stageMul(f.stg ? f.stg[i] : 0)));

// IV: total (0-186), % de perfección y cuántos están perfectos (31)
const ivTotal = m => m.iv.reduce((a, b) => a + b, 0);
const ivPerfect = m => m.iv.filter(x => x === IV_MAX).length;

// EV: cuántos caben aún en el stat i (respeta 252 por stat y 510 en total)
const evTotal = m => m.ev.reduce((a, b) => a + b, 0);
const evRoom = (m, i) => Math.max(0, Math.min(EV_MAX_STAT - m.ev[i], EV_MAX_TOTAL - evTotal(m)));
// Suma hasta n EV al stat i; devuelve cuántos entraron
function addEv(m, i, n) {
  const k = Math.min(n, evRoom(m, i));
  if (k > 0) m.ev[i] += k;
  return Math.max(0, k);
}
