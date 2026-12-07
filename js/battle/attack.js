// Ataques en combate (sin DOM): efectividad de tipos, daño de un movimiento, qué movimiento usa
// la IA y aplicar sus efectos. Lo usan el combate normal, la granja y las pruebas.
// Luchador f = {m, st (stats de calcStats), hp, stg[6] (etapas, ver battleStat en statcalc.js)}
const has = (table, a, d) => (table[a] || '').split(' ').includes(d);

// Multiplicador de un tipo atacante contra los tipos defensores
function eff(atk, defTypes) {
  let x = 1;
  for (const d of defTypes) {
    if (has(IMMUNE, atk, d)) return 0;
    if (has(STRONG, atk, d)) x *= 2;
    if (has(WEAK, atk, d)) x *= 0.5;
  }
  return x;
}

// Daño del movimiento id de a contra d. rnd = Math.random (o una fija en pruebas);
// rnd = null → daño esperado, sin azar ni crítico (para que la IA elija)
function moveDamage(a, d, id, rnd = Math.random) {
  const v = MOVES[id], e = eff(v.t, SPECIES[d.m.s].t), phys = v.c === 'f';
  const A = battleStat(a, phys ? 1 : 3), D = battleStat(d, phys ? 2 : 4);
  const base = ((2 * a.m.lv / 5 + 2) * v.p * A / D) / 50 + 2;
  const stab = SPECIES[a.m.s].t.includes(v.t) ? STAB : 1;
  // Diferencia de nivel: un bicho mucho más bajo hace poco daño aunque tenga ventaja de tipo
  const lvMul = Math.min(LV_MUL[1], Math.max(LV_MUL[0], (a.m.lv / d.m.lv) ** LV_POW));
  const crit = !!rnd && rnd() < CRIT[v.e && v.e.crit ? 1 : 0];
  const roll = rnd ? 0.85 + rnd() * 0.15 : 0.925;
  const dmg = e ? Math.max(1, Math.floor(base * stab * e * roll * lvMul * (crit ? 1.5 : 1))) : 0;
  return { dmg, e, crit };
}

// IA: el de más daño esperado (× precisión); uno de mejora solo si compensa: vida ≥70 %, esa
// etapa < +2 y al rival le quedan ≥3 golpes
function pickMove(a, d) {
  const ids = movesOf(a.m);
  let best = ids[0], bs = -1;
  for (const id of ids) {
    if (MOVES[id].c === 's') continue;
    const x = moveDamage(a, d, id, null).dmg * MOVES[id].a / 100;
    if (x > bs) { bs = x; best = id; }
  }
  const setup = ids.find(id => {
    const v = MOVES[id];
    return v.c === 's' && stg(a)[v.e.self[0]] < 2 && a.hp >= 0.7 * a.st[0]
      && bs > 0 && d.hp / bs >= 3;
  });
  return setup ?? best;
}
const stg = f => f.stg || (f.stg = [0, 0, 0, 0, 0, 0]);

// a usa su movimiento contra d: precisión, daño, vida y efectos. Devuelve lo ocurrido para la
// pantalla: {id, mv, t, dmg, e, crit, miss, fx: [{who: 'a'|'d', i, n}], heal, recoil}
function useMove(a, d, rnd = Math.random) {
  const id = pickMove(a, d), v = MOVES[id], r = { id, mv: v, t: v.t, dmg: 0, e: 1, fx: [] };
  if (v.c !== 's') {
    if (rnd() * 100 >= v.a) return Object.assign(r, { miss: true });
    Object.assign(r, moveDamage(a, d, id, rnd));
    d.hp = Math.max(0, d.hp - r.dmg);
  }
  moveFx(a, d, v.e, r, rnd);
  return r;
}

function moveFx(a, d, e, r, rnd) {
  if (!e || r.e === 0 || (e.ch ?? 100) <= rnd() * 100) return;
  [['self', a, 'a'], ['self2', a, 'a'], ['foe', d, 'd']].forEach(([k, f, who]) => {
    if (!e[k] || (who === 'd' && f.hp <= 0)) return;
    const [i, n] = e[k], s = stg(f), nv = Math.max(-STAGE_MAX, Math.min(STAGE_MAX, s[i] + n));
    if (nv !== s[i]) { r.fx.push({ who, i, n: nv - s[i] }); s[i] = nv; }
  });
  if (e.heal && r.dmg) {
    r.heal = Math.floor(r.dmg * e.heal);
    a.hp = Math.min(a.st[0], a.hp + r.heal);
  }
  if (e.recoil && r.dmg) {
    r.recoil = Math.max(1, Math.floor(r.dmg * e.recoil));
    a.hp = Math.max(0, a.hp - r.recoil);
  }
}
