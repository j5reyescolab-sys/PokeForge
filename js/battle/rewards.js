// Recompensas de la aventura (además de las de cada KO en rewardKo, battle.js):
// oleada superada, jefe vencido, ruta completada (1.ª vez por modo), primera victoria del día y
// desafío «Ruta perfecta» (vencer al jefe sin que nadie del equipo haya caído). Sin DOM.
const RW = {
  wave: 1.5,      // oro por oleada = 1,5 × nivel medio de la zona (×(1 + 0,5·modo))
  bossGold: 10,   // oro del jefe = 10 × nivel de su as
  bossCry: 5,     // 💎 por vencer al jefe
  routeCry: 15,   // 1.ª vez por modo: 💎 15 × (1 + modo) + 1 menta 🪽 + medalla
  dayCry: 10,     // primera victoria contra un jefe cada día
  perfCry: 10, perfPesa: 2, // Ruta perfecta (1.ª vez por modo y ruta): 💎 y pesas 🏋
};
const rwKey = (zi = S.zone, mode = S.mode) => mode + ':' + zi;

// Lo que da una ruta (para enseñarlo en su ficha antes de entrar)
function routeRewards(zi, mode = S.mode) {
  const z = ZONES[zi], k = rwKey(zi, mode);
  return {
    wave: Math.round(RW.wave * (z.lv[0] + z.lv[1]) / 2 * (1 + 0.5 * mode)),
    boss: [RW.bossGold * bossProfile(zi, mode).lv, RW.bossCry],
    route: RW.routeCry * (1 + mode), routeDone: !!S.won[k], perfDone: !!S.perf[k],
  };
}

function waveReward() {
  const g = Math.round(routeRewards(S.zone).wave * palMul('gold')); // bono del compañero
  S.gold += g;
  return g;
}

// Jefe vencido: devuelve las líneas de lo ganado (para el registro y el aviso)
function bossReward(perfect) {
  const r = routeRewards(S.zone), k = rwKey(), out = [], ok = (t) => out.push(t);
  S.gold += r.boss[0]; S.cry += r.boss[1]; gainTrXp('boss');
  ok(`⚔ Jefe: 💰${r.boss[0]} · 💎${r.boss[1]}`);
  if (!S.won[k]) {
    S.won[k] = 1; S.cry += r.route; FD().inv.mint = invN('mint') + 1; gainTrXp('route');
    ok(`🏅 ¡Ruta completada! 💎${r.route} · 🪽1`);
  }
  const day = new Date().toLocaleDateString('sv');
  if (S.dayWin !== day) { S.dayWin = day; S.cry += RW.dayCry; ok(`☀ 1.ª victoria del día: 💎${RW.dayCry}`); }
  if (perfect && !S.perf[k]) {
    S.perf[k] = 1; S.cry += RW.perfCry; FD().inv.pesa = invN('pesa') + RW.perfPesa;
    ok(`✨ ¡Ruta perfecta! 💎${RW.perfCry} · 🏋${RW.perfPesa}`);
  }
  return out;
}

// Medallas conseguidas en un modo (rutas completadas)
const medals = (mode = S.mode) => ZONES.filter((z, i) => S.won[rwKey(i, mode)]).length;
