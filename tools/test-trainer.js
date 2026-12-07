// Pruebas del entrenador y del compañero. node tools/test-trainer.js
const { loadGame, eq, done } = require('./load');
const G = loadGame();
const run = code => require('vm').runInContext(code, G);

// Nivel y rango
eq('nivel 1 con 0 EXP', G.trLvOf(0), 1);
eq('EXP exacta de cada nivel', [2, 10, 50].map(l => G.trLvOf(G.trXpAt(l))), [2, 10, 50]);
eq('un punto menos: nivel anterior', G.trLvOf(G.trXpAt(10) - 1), 9);
eq('nivel máximo', G.trLvOf(1e9), G.TR_LV_MAX);
eq('rango por nivel', [1, 12, 90].map(l => G.trRank(l)[1]), ['Novato', 'Explorador', 'Leyenda']);

// Bonos: los 18 tipos dan exactamente un bono; todos los bonos los dan 3 tipos
const types = Object.keys(G.TYPES), kinds = types.map(t => Object.keys(G.PAL_BONUS)
  .filter(k => G.PAL_BONUS[k].t.includes(t)));
eq('cada tipo da un único bono', kinds.every(k => k.length === 1), true);
eq('cada bono, 3 tipos', Object.values(G.PAL_BONUS).every(b => b.t.length === 3), true);
eq('bono 3 % a Nv.0 y 10 % a Nv.100', [G.palPct({ lv: 0 }), G.palPct({ lv: 100 })], [3, 10]);

// Compañero: guardado en S.pal; si ya no es tuyo, el líder
const sOf = t => G.SPECIES.findIndex(s => s && s.t[0] === t);
run(`S = { team: [], pc: [], uid: 1, tr: { xp: 0, look: {} }, pal: 0 }`);
const a = G.makeMon(sOf('fuego'), 50, {}), b = G.makeMon(sOf('agua'), 100, {});
G.S.team.push(a); G.S.pc.push(b);
eq('sin elegir: el líder', G.pal() === a, true);
eq('elegir uno tuyo', [G.setPal(b.u), G.S.pal === b.u, G.pal() === b], [true, true, true]);
eq('no se puede elegir uno ajeno', G.setPal(99999), false);
eq('agua → Sanador 10 %', [G.palKind(b), G.palMul('heal'), G.palMul('gold')], ['heal', 1.1, 1]);
G.setPal(a.u);
const f = { st: [100, 100, 100, 100, 100, 100] };
G.palBoost([f]);
eq('Fuerza: solo Atq y AtE', f.st, [100, 107, 100, 107, 100, 100]);
G.S.pc = []; G.S.team = [b];
eq('compañero liberado → el líder', G.pal() === b, true);

// EXP de entrenador
eq('KO suma 1 EXP', (G.gainTrXp('ko'), G.S.tr.xp), 1);
eq('subir de nivel avisa', G.gainTrXp('route', 1), true);
// Avatar: piezas bloqueadas por nivel
run('S.tr.xp = 0');
eq('corona bloqueada a Nv.1', G.lookOk('hat', 3), false);
run('S.tr.xp = trXpAt(70)');
eq('corona desbloqueada a Nv.70', G.lookOk('hat', 3), true);
done('Entrenador y compañero');
