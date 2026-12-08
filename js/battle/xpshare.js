// Reparto de EXP del equipo por cada rival derrotado (sin DOM). Reglas:
//  · TODOS los del equipo suben (también los caídos), poco a poco: BENCH_XP de la EXP del KO
//    (SAME_XP si es de la misma familia que el rival, lo que sea mayor)
//  · el que da el golpe final gana más: KILL_XP (100 %)
//  · la bolita roja 🔴 NO da EXP por cada KO: se acumula una reserva y cada XS_EVERY oleadas ganadas
//    el que la lleva recibe un extra = XS_BONUS de lo que dieron los KO de ese tramo
// Constantes en data/config.js. Lo usan rewardKo y endWave (battle.js)

// Multiplicador de la EXP de un KO para un miembro del equipo
const xpMul = (isKiller, sameLine) =>
  (isKiller ? KILL_XP : Math.max(BENCH_XP, sameLine ? SAME_XP : 0));

// Cada KO engorda la reserva de la bolita roja (S.xsPool) con la EXP base de ese KO
const xsAdd = xp => { S.xsPool = (S.xsPool || 0) + xp; };

// Al ganar una oleada: cuenta y, si toca, paga el extra al que lleve la bolita.
// Devuelve {m, xp} si pagó, o null (no tocaba, nadie la lleva o la reserva estaba vacía)
function xsTick() {
  S.xsN = (S.xsN || 0) + 1;
  if (S.xsN < XS_EVERY) return null;
  const pool = S.xsPool || 0, m = S.team.find(x => x.xs);
  S.xsN = 0; S.xsPool = 0;
  if (!m || pool <= 0) return null;
  const xp = pool * XS_BONUS;
  gainXp(m, xp);
  return { m, xp };
}
