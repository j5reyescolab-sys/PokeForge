// Pruebas de rutas: tablas de encuentros, jefes y recompensas. node tools/test-routes.js
const { loadGame, eq, done } = require('./load');
const G = loadGame();
const run = code => require('vm').runInContext(code, G);
const Z = G.ZONES.length;

// Encuentros: cada ruta tiene tabla, solo especies de su pool, probabilidades que suman 1
let okPool = true, okSum = true, okRare = true;
for (let zi = 0; zi < Z; zi++) {
  const z = G.ZONES[zi], odds = G.encOdds(zi);
  if (!odds.every(r => z.pool.includes(r.s))) okPool = false;
  if (Math.abs(odds.reduce((a, r) => a + r.p, 0) - 1) > 1e-9) okSum = false;
  if ((z.rare || []).some(s => !z.pool.includes(s) && odds.some(r => r.s === s))) okRare = false;
}
eq('encuentros: solo especies de la ruta', okPool, true);
eq('encuentros: probabilidades suman 1', okSum, true);
eq('encuentros: las raras de forja no salen en oleadas', okRare, true);
// Rutas distintas = tablas distintas
const sig = zi => G.encOdds(zi).map(r => r.s).sort().join();
eq('encuentros: Ruta 1 ≠ Bosque', sig(0) !== sig(1), true);
// Progresión: lo raro sale más al final (oleada 9 vs 1)
const zr = G.ZONES.findIndex(z => new Set(z.pool.map(s => G.SPECIES[s].r)).size > 1);
const pr = w => {
  const t = G.encTable(zr, w), tot = t.reduce((a, r) => a + r.w, 0), mx = Math.max(...t.map(r => G.SPECIES[r.s].r));
  return t.filter(r => G.SPECIES[r.s].r === mx).reduce((a, r) => a + r.w, 0) / tot;
};
eq('encuentros: más raras en la oleada 9 que en la 1', pr(9) > pr(1), true);
// Personalizable: ENC_TABLE manda
G.ENC_TABLE[0] = [{ s: G.ZONES[0].pool[0], w: 1, from: 5 }];
eq('encuentros: tabla propia (desde la oleada 5)', G.encTable(0, 3).length, 0);
eq('encuentros: tabla propia elige su especie', G.encPick(0, 6), G.ZONES[0].pool[0]);
delete G.ENC_TABLE[0];
eq('encuentros: encPick con azar fijo', G.encPick(0, 1, () => 0), G.encTable(0, 1)[0].s);
// Biomas: todas las zonas tienen uno con nombre
eq('biomas: todas las zonas', G.ZONES.every((z, i) => G.biomeOf(i)[0] !== '—'), true);

// Jefes
const p0 = G.bossProfile(0, 0), p2 = G.bossProfile(Z - 1, 2);
eq('jefe: as = último del equipo', p0.ace, G.ZONES[0].boss.team.at(-1)[0]);
eq('jefe: debilidades x2', p0.weak.every(t => G.eff(t, p0.aceTypes) >= 2), true);
eq('jefe: resistencias <1', p0.resist.every(t => G.eff(t, p0.aceTypes) < 1), true);
eq('jefe: 1 rasgo en Normal, 2 en Experto', [G.bossTraits(0, 0).length, G.bossTraits(0, 2).length], [1, 2]);
eq('jefe: estrellas 1 al inicio y 5 al final', [p0.stars, p2.stars], [1, 5]);
eq('jefe: todos los rasgos existen', G.ZONES.every((z, i) =>
  G.bossTraits(i, 2).every(k => G.BOSS_TRAITS[k])), true);
// En combate: más vida y rasgo
const mk = (s, lv) => { const m = G.makeMon(s, lv, { minIv: 10, shiny: 0 }), st = G.calcStats(m);
  return { m, st, hp: st[0], stg: [0, 0, 0, 0, 0, 0] }; };
G.ZONES[0].boss.tr = 'furia';
const en = G.ZONES[0].boss.team.map(([s, l]) => mk(s, l)), base = en.at(-1).st[0];
const f = G.bossSetup(en, 0, 0);
eq('jefe: vida ×1,3', f.st[0], Math.round(base * 1.3));
eq('furia: no salta con vida alta', G.bossReact(f), []);
f.hp = Math.floor(f.st[0] * 0.4);
eq('furia: salta bajo el 50 %', G.bossReact(f), ['furia']);
eq('furia: Atq y AtE +2', [f.stg[1], f.stg[3]], [2, 2]);
eq('furia: solo una vez', G.bossReact(f), []);
G.ZONES[0].boss.tr = 'cura';
const g = G.bossSetup(G.ZONES[0].boss.team.map(([s, l]) => mk(s, l)), 0, 0);
g.hp = 1; G.bossReact(g);
eq('cura: recupera el 35 %', g.hp, 1 + Math.round(g.st[0] * 0.35));
G.ZONES[0].boss.tr = 'coraza';
const h = G.bossSetup(G.ZONES[0].boss.team.map(([s, l]) => mk(s, l)), 0, 0);
eq('coraza: Def y DfE +1 al empezar', [h.stg[2], h.stg[4]], [1, 1]);
delete G.ZONES[0].boss.tr;

// Recompensas
run(`S = { team: [], pc: [], zone: 0, mode: 0, gold: 0, cry: 0, won: {}, perf: {}, dayWin: '',
  farm: { inv: { mint: 0, pesa: 0 } } }; var FD = () => S.farm;
  var invN = k => FD().inv[k] || 0;`);
const w = G.waveReward();
eq('oleada: da oro', G.S.gold === w && w > 0, true);
const L1 = G.bossReward(true);
eq('jefe 1.ª vez: jefe + ruta + día + perfecta', L1.length, 4);
eq('ruta completada: menta y pesas', [G.S.farm.inv.mint, G.S.farm.inv.pesa], [1, G.RW.perfPesa]);
const cry = G.S.cry, L2 = G.bossReward(true);
eq('jefe 2.ª vez el mismo día: solo el jefe', [L2.length, G.S.cry - cry], [1, G.RW.bossCry]);
eq('medallas', G.medals(0), 1);
run('S.mode = 1');
eq('otro modo: ruta completada de nuevo', G.bossReward(false).length, 2);
done('Rutas, jefes y recompensas');
