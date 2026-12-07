// Modos de aventura (dificultad): 0 normal (todas las etapas), 1 difícil (hasta 2.ª etapa),
// 2 experto (solo 1.ª etapa). Cada modo tiene su propio avance (S.mz); S.maxZone = el mejor de todos
// lv/iv = escalado de los rivales (más nivel y IV mínimo) en ese modo. (lo usan la forja, el Dex y las recompensas offline). Un modo se abre al terminar el anterior.
const MODES = [
  { n: 'Normal', d: 'Todas las criaturas', st: 3, lv: 1, iv: 0 },
  { n: 'Difícil', d: 'Hasta la 2.ª etapa; rivales +20 % nivel e IV ≥10', st: 2, lv: 1.2, iv: 10 },
  { n: 'Experto', d: 'Solo 1.ª etapa; rivales +40 % nivel e IV ≥20', st: 1, lv: 1.4, iv: 20 },
];

const modeOk = m => FARMRUN || stageOf(m.s) + 1 <= MODES[S.mode].st; // ¿puede pelear en este modo?
// Legendarios (rareza 4) que aún no has capturado
const legendsLeft = () => SPECIES.filter((s, i) => s && s.r === 4 && S.dex[i] !== 2).length;
// Un modo se abre al vencer al jefe final del anterior Y tener capturados todos los legendarios
const modeUnlocked = k => k === 0 || (S.done[k - 1] && !legendsLeft());
const modeMax = () => S.mz[S.mode]; // zona más lejana de ESTE modo

// Partidas anteriores: su avance era el del modo normal
function modeInit() {
  if (S.mz[0] < S.maxZone && !S.mz[1] && !S.mz[2]) S.mz[0] = S.maxZone;
}

function setMode(k) {
  if (k === S.mode || !modeUnlocked(k)) return;
  if (FARMRUN) return toast('Termina primero la granja');
  const old = S.mode;
  S.mode = k;
  if (!S.team.some(modeOk)) { S.mode = old; return toast('Ninguna criatura de tu equipo vale para este modo'); }
  S.zone = Math.min(S.zone, S.mz[k]); S.wave = 1; S.repeat = false;
  save(); startWave(true); renderTop();
  toast(`Modo ${MODES[k].n}`);
}
