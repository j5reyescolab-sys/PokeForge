// Pruebas de movimientos y daño. Ejecutar: node tools/test-moves.js
const { loadGame, eq, done } = require('./load');
const G = loadGame();
const N = G.SPECIES.length - 1;
const mon = (s, lv, o = {}) => Object.assign({ s, lv, iv: [31, 31, 31, 31, 31, 31],
  ev: [0, 0, 0, 0, 0, 0], nat: 0, sh: false }, o);
const fighter = m => { const st = G.calcStats(m); return { m, st, hp: st[0], stg: [0, 0, 0, 0, 0, 0] }; };
const fixed = v => () => v; // «azar» fijo

// 1. Datos: 18 tipos × 5 + 4 de mejora; todos con tipo, categoría y precisión válidos
eq('nº de movimientos', G.MOVES.length, 18 * 5 + 4);
eq('movimientos válidos', G.MOVES.every(v => G.TYPES[v.t] && 'fes'.includes(v.c)
  && v.a > 0 && v.a <= 100 && (v.c === 's') === (v.p === 0)), true);
eq('nombres únicos', new Set(G.MOVES.map(v => v.n)).size, G.MOVES.length);

// 2. Aprendizaje: toda especie sabe ≥2 a Nv.1, ids válidos, 4 equipados al Nv.60
let okL = true, ok4 = true, okStab = true;
for (let s = 1; s <= N; s++) {
  const L = G.learnset(s);
  if (L.filter(([l]) => l === 1).length < 2 || L.some(([, id]) => !G.MOVES[id])) okL = false;
  if (G.movesOf(mon(s, 60)).length !== 4) ok4 = false;
  if (!G.learnset(s).some(([l, id]) => l === 1 && G.SPECIES[s].t.includes(G.MOVES[id].t))) okStab = false;
}
eq('aprende ≥2 a Nv.1', okL, true);
eq('lleva 4 a Nv.60', ok4, true);
eq('a Nv.1 ya tiene uno de su tipo', okStab, true);
eq('Nv.1 lleva sus 2 movimientos', G.movesOf(mon(1, 1)).length, 2);
const chosen = mon(1, 60, { mv: [G.learnset(1)[0][1]] });
eq('elegidos a mano se respetan', G.movesOf(chosen), [G.learnset(1)[0][1]]);
eq('elegido no aprendido → automático', G.movesOf(mon(1, 5, { mv: [G.MOVE_ID.normal[4]] })).length >= 2, true);

// 3. Daño: fórmula a mano (Nv.50, potencia 40 físico, STAB, neutro, sin azar, sin crítico)
const a = fighter(mon(4, 50)), d = fighter(mon(1, 50)); // fuego contra planta
const A = a.st[1], D = d.st[2], id = G.MOVE_ID.fuego[0];
const base = ((2 * 50 / 5 + 2) * 40 * A / D) / 50 + 2;
eq('daño esperado (×1.5 STAB ×2 tipo ×0.925)', G.moveDamage(a, d, id, null).dmg,
  Math.max(1, Math.floor(base * 1.5 * 2 * 0.925)));
G.SPECIES.push({ n: 'Test', t: ['fantasma'], b: [50, 50, 50, 50, 50, 50], r: 1, ev: [0, 1] });
const ghost = fighter(mon(G.SPECIES.length - 1, 50));
eq('normal contra fantasma = 0', G.moveDamage(a, ghost, G.MOVE_ID.normal[0], null).dmg, 0);
eq('etapas: +2 = ×2, −2 = ×0.5', [G.stageMul(2), G.stageMul(-2), G.stageMul(0)], [2, 0.5, 1]);
a.stg[1] = 2;
eq('etapa +2 de Atq dobla el stat en combate', G.battleStat(a, 1), Math.floor(A * 2));
a.stg[1] = 0;

// 4. useMove: precisión, vida, efectos y topes de etapas
const x = fighter(mon(4, 50)), y = fighter(mon(7, 50));
const r = G.useMove(x, y, fixed(0.99)); // 0.99·100 ≥ precisión <100 → falla si a < 100
eq('falla solo si la precisión < 100', !!r.miss, G.MOVES[r.id].a < 100);
const hp0 = y.hp, r2 = G.useMove(x, y, fixed(0));
eq('golpe resta su daño', y.hp, Math.max(0, hp0 - r2.dmg));
const s = fighter(mon(1, 50));
for (let k = 0; k < 10; k++) G.moveFx(s, y, { self: [1, 2] }, { dmg: 1, e: 1, fx: [] }, fixed(0));
eq('etapas con tope +6', s.stg[1], 6);
const h = fighter(mon(1, 50)); h.hp = 10;
G.moveFx(h, y, { heal: 0.5 }, { dmg: 40, e: 1, fx: [] }, fixed(0));
eq('curar la mitad del daño', h.hp, 30);
G.moveFx(h, y, { recoil: 0.25 }, { dmg: 40, e: 1, fx: [] }, fixed(0));
eq('retroceso 25 %', h.hp, 20);

// 5. IA: elige el de más daño esperado contra ese rival
const f = fighter(mon(4, 60)), plant = fighter(mon(1, 60));
const best = G.movesOf(f.m).filter(i => G.MOVES[i].c !== 's')
  .sort((p, q) => G.moveDamage(f, plant, q, null).dmg * G.MOVES[q].a - G.moveDamage(f, plant, p, null).dmg * G.MOVES[p].a)[0];
plant.hp = 1; // sin margen para mejorar stats
eq('IA usa el de más daño', G.pickMove(f, plant), best);

done('Movimientos');
