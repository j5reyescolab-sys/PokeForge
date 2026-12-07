// Elección inteligente de luchador: ante cada rival nuevo sale quien mejor le encaja por tipos
// (ataca con ventaja y/o aguanta sus ataques). Si solo queda uno vivo, pelea ese.

// Puntuación de f contra el rival e: ventaja ofensiva, resistencia y algo de fuerza bruta
// Tipos de los movimientos de daño que lleva equipados (creatures/learn.js)
const atkTypes = m => {
  const t = movesOf(m).filter(id => MOVES[id].c !== 's').map(id => MOVES[id].t);
  return t.length ? t : SPECIES[m.s].t;
};
function allyScore(f, e) {
  const aT = SPECIES[f.m.s].t, eT = SPECIES[e.m.s].t;
  const off = Math.max(...atkTypes(f.m).map(t => eff(t, eT)));  // 0 · 0.25 · 0.5 · 1 · 2 · 4
  const def = Math.max(...atkTypes(e.m).map(t => eff(t, aT)));  // lo que nos hace el rival
  const pw = sum(f.st), ew = sum(e.st);
  return off - def * 0.5 + 0.6 * pw / (pw + ew) + 0.2 * f.hp / f.st[0];
}

// Índice del mejor aliado vivo contra e (o -1 si no queda ninguno)
function bestAlly(e) {
  let best = -1, bs = -Infinity;
  B.al.forEach((f, i) => {
    if (f.hp <= 0) return;
    const s = allyScore(f, e);
    if (s > bs + 1e-9) { bs = s; best = i; }
  });
  return best;
}
