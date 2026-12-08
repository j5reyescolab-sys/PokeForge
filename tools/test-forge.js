// Pruebas de la forja avanzada: filtros, naturalezas, perfiles, almacén de 10, bloqueo y guardado.
// node tools/test-forge.js
const { loadGame, eq, done } = require('./load');
const G = loadGame();
const run = code => require('vm').runInContext(code, G);
run('var levelCap = () => 100;');

const sp = r => G.SPECIES.findIndex(s => s && G.roleOf(G.SPECIES.indexOf(s)) === r);
const FIS = sp('fis'), TNK = sp('tfis');
let uid = 1;
const mk = (o = {}) => Object.assign({ u: uid++, s: FIS, lv: 30, xp: 27000, iv: [10, 10, 10, 10, 10, 10],
  ev: [0, 0, 0, 0, 0, 0], nat: 0, sh: false }, o);
const P = o => Object.assign(G.newProfile('t'), o);
const ok = (m, p) => G.matchMon(m, p);

// Cada criterio por separado
eq('IV total', [ok(mk({ iv: [20, 20, 20, 20, 20, 20] }), P({ tot: 120 })), ok(mk(), P({ tot: 120 }))], [true, false]);
for (let i = 0; i < 6; i++) {
  const iv = [0, 0, 0, 0, 0, 0]; iv[i] = 25;
  const need = [0, 0, 0, 0, 0, 0]; need[i] = 25;
  eq('IV mínimo del stat ' + i, [ok(mk({ iv }), P({ iv: need })), ok(mk(), P({ iv: need }))], [true, false]);
}
eq('IV 0 = no se pide', ok(mk({ iv: [0, 0, 0, 0, 0, 0] }), P({ tot: 0 })), false); // perfil vacío no coincide
eq('naturaleza (una o varias)', [ok(mk({ nat: 3 }), P({ nat: [3] })), ok(mk({ nat: 3 }), P({ nat: [1, 3, 9] })),
  ok(mk({ nat: 4 }), P({ nat: [1, 3] }))], [true, true, false]);
eq('especie', [ok(mk(), P({ sp: FIS })), ok(mk(), P({ sp: TNK }))], [true, false]);
const ty = G.SPECIES[FIS].t[0];
eq('tipo', [ok(mk(), P({ ty })), ok(mk(), P({ ty: Object.keys(G.TYPES).find(t => !G.SPECIES[FIS].t.includes(t)) }))], [true, false]);
eq('rareza', [ok(mk(), P({ rar: G.SPECIES[FIS].r })), ok(mk(), P({ rar: G.SPECIES[FIS].r % 4 + 1 }))], [true, false]);
eq('shiny', [ok(mk({ sh: true }), P({ sh: 1 })), ok(mk(), P({ sh: 1 }))], [true, false]);
eq('rol', [ok(mk(), P({ role: 'fis' })), ok(mk(), P({ role: 'tfis' }))], [true, false]);
eq('nivel mínimo', [ok(mk({ lv: 40 }), P({ lv: 40 })), ok(mk({ lv: 39 }), P({ lv: 40 }))], [true, false]);

// Combinados (el ejemplo del encargo: Atq ≥25, Vel ≥25, AtE 0, total ≥120)
const ex = P({ iv: [0, 25, 0, 0, 0, 25], tot: 120 });
eq('combinado: cumple todo', ok(mk({ iv: [20, 28, 20, 5, 20, 27] }), ex), true);
eq('combinado: falla un stat', ok(mk({ iv: [31, 28, 31, 31, 31, 24] }), ex), false);
eq('combinado: falla el total', ok(mk({ iv: [0, 25, 0, 0, 0, 25] }), ex), false);
eq('combinado + naturaleza + shiny', [
  ok(mk({ iv: [20, 28, 20, 5, 20, 27], nat: 21, sh: true }), Object.assign(P({ ...ex }), { nat: [21], sh: 1 })),
  ok(mk({ iv: [20, 28, 20, 5, 20, 27], nat: 21 }), Object.assign(P({ ...ex }), { nat: [21], sh: 1 })),
], [true, false]);
const ch = G.checkMon(mk({ iv: [20, 28, 20, 5, 20, 23] }), ex);
eq('checkMon: qué cumple y qué no', [ch.c.iv[1], ch.c.iv[5], ch.c.iv[3], ch.req, ch.met], [true, false, null, 3, 1]);

// Las 25 naturalezas: nombres únicos y cada pareja (sube, baja) exactamente una vez
eq('25 naturalezas con nombre', [G.NATURES.length, new Set(G.NATURES).size], [25, 25]);
const pairs = new Set(G.NATURES.map((_, n) => 1 + Math.floor(n / 5) + ',' + (1 + n % 5)));
eq('25 parejas sube/baja distintas', pairs.size, 25);
eq('5 neutras en la diagonal', G.NATURES.filter((_, n) => G.natNeutral(n)).length, 5);

// Rol y comparación: no manda el IV total
const stats = (iv, nat = 0) => mk({ iv, nat });
const alto = stats([31, 5, 31, 31, 31, 5]), util = stats([20, 31, 10, 10, 10, 31]);
eq('más IV total pero peor para un atacante físico', [G.ivScore(alto) > G.ivScore(util),
  G.fitScore(util, 'fis') > G.fitScore(alto, 'fis')], [true, true]);
eq('IV de su rol: el útil gana', G.roleIvPct(util) > G.roleIvPct(alto), true);
const tank = mk({ iv: [31, 5, 31, 5, 31, 5] }), glass = mk({ iv: [5, 31, 5, 31, 5, 31] });
eq('misma especie: los IV de tanque ganan de tanque y los de ataque de atacante', [G.fitScore(tank, 'tank') > G.fitScore(glass, 'tank'),
  G.fitScore(glass, 'fis') > G.fitScore(tank, 'fis')], [true, true]);

// Perfiles y guardado: se mantienen y se sanean al cargar
const sv = G.newState();
sv.fg.prof = [P({ n: 'A', iv: [0, 28, 0, 0, 0, 28], nat: [21, 22], sh: 1 }), P({ n: 'B', tot: 150 })];
sv.fg.act = 1; sv.fg.stop = true;
const back = G.migrate(JSON.parse(JSON.stringify(sv)));
eq('perfiles guardados persisten', [back.fg.prof, back.fg.act, back.fg.stop, back.fg.lock],
  [sv.fg.prof, 1, true, true]);
const bad = G.migrate({ team: [], pc: [], fg: { prof: [{ n: '<b>x', iv: [99, -4], nat: [3, 3, 99, 'a'], tot: 999, ty: 'zz' },
  ...Array(15).fill({})], act: 99 } });
eq('perfil roto: se sanea', [bad.fg.prof[0].iv[0], bad.fg.prof[0].iv[1], bad.fg.prof[0].nat, bad.fg.prof[0].tot,
  bad.fg.prof[0].ty, bad.fg.prof[0].n], [31, 0, [3], 186, '', 'bx']);
eq('máx. 10 perfiles y act válido', [bad.fg.prof.length, bad.fg.act], [10, 9]);
eq('partida antigua sin fg/hold', [G.migrate({ team: [], pc: [] }).fg.act, G.migrate({ team: [], pc: [] }).hold], [-1, []]);

// Almacén: nunca más de 10, sin duplicar ni sustituir; el bloqueo persiste
run('S = newState(); S.uid = 1000;');
const S = G.S;
const made = Array.from({ length: 14 }, () => mk({ s: 1 + (uid % 100) }));
made.forEach(m => G.holdAdd(m));
eq('almacén: tope 10', S.hold.length, 10);
eq('almacén: no entra ninguno más ni se sustituye', [G.holdAdd(made[12]), S.hold[0] === made[0], S.hold[9] === made[9]],
  [false, true, true]);
eq('almacén: no duplica', [G.holdAdd(made[0]), S.hold.filter(m => m === made[0]).length], [false, 1]);
made[0].lk = true;
eq('descartar bloqueada: imposible', [G.holdDiscard(made[0]), S.hold.includes(made[0])], [false, true]);
eq('descartar libre: sale y da oro', [typeof G.holdDiscard(made[1]), S.hold.length, S.gold > 0], ['number', 9, true]);
const keepBack = G.migrate(JSON.parse(JSON.stringify(S)));
eq('bloqueo persiste tras guardar/cargar', keepBack.hold.find(m => m.u === made[0].u).lk, true);
eq('almacén guardado: mismos datos', keepBack.hold.map(m => [m.s, m.iv, m.nat, m.sh]),
  S.hold.map(m => [m.s, m.iv, m.nat, m.sh]));
const big = G.migrate({ team: [], pc: [], hold: Array.from({ length: 30 }, (_, i) => ({ u: 5, s: 1, lv: 5, iv: [i % 32, 0, 0, 0, 0, 0] })) });
eq('cargar: recorta a 10 y sin ids repetidos', [big.hold.length, new Set(big.hold.map(m => m.u)).size], [10, 10]);

// A la colección: respeta el máximo de su línea y no duplica
const a = S.hold[1], line = G.maxSp(a.s);
S.pc = Array.from({ length: line }, () => mk({ s: a.s }));
eq('a la colección con la línea llena: se queda', [G.holdTake(a), S.hold.includes(a)], [false, true]);
S.pc = [];
eq('a la colección con hueco: sale una sola vez', [G.holdTake(a), S.hold.includes(a), S.pc.filter(m => m === a).length], [true, false, 1]);
eq('ninguna criatura duplicada (ids únicos)', (() => { const u = [...S.team, ...S.pc, ...S.hold].map(m => m.u);
  return u.length === new Set(u).size; })(), true);


// Cola de decisiones: con la línea llena, lo que mejora a alguien se apila y se decide después
S.fg.queue = true; S.hold = []; S.team = []; S.gold = 0;
const base = mk({ s: FIS, iv: [5, 5, 5, 5, 5, 5], lv: 10 });
S.pc = Array.from({ length: G.maxSp(FIS) - 1 }, () => mk({ s: FIS, iv: [20, 20, 20, 20, 20, 20] })).concat(base);
const better = mk({ s: FIS, iv: [25, 25, 25, 25, 25, 25] }), worse = mk({ s: FIS, iv: [1, 1, 1, 1, 1, 1] });
eq('línea llena: la mejor sustituiría a la peor', [G.holdWorst(better) === base, G.holdWorst(worse)], [true, null]);
eq('no bloqueado: la peor no se sustituye si está 🔒', (() => { base.lk = true; const w = G.holdWorst(better);
  base.lk = false; return w !== base; })(), true);
G.holdAdd(better);
eq('capturar al mejor: entra una vez, sale la peor, no queda pendiente', [G.holdSwap(better), S.pc.includes(better),
  S.pc.includes(base), S.hold.includes(better), S.pc.length], [true, true, false, false, G.maxSp(FIS)]);
const again = mk({ s: FIS, iv: [31, 31, 31, 31, 31, 31] }); G.holdAdd(again);
eq('quedarme el antiguo: la nueva se libera y la colección no cambia', [typeof G.holdKeepOld(again),
  S.hold.includes(again), S.pc.includes(again), S.gold > 0], ['number', false, false, true]);
const lockd = mk({ s: FIS, iv: [31, 31, 31, 31, 31, 31], lk: true }); G.holdAdd(lockd);
eq('una bloqueada no se libera al «quedarme el antiguo»', [G.holdKeepOld(lockd), S.hold.includes(lockd)], [false, true]);
eq('sin hueco ni mejora: no hay swap', G.holdSwap(mk({ s: FIS })), false);
// Forja bloqueada con 10 pendientes (no gasta 💎 ni sustituye nada)
S.hold = made.slice(2, 12);
eq('10 pendientes: la forja se detiene', G.forgeBlocked(), true);
S.hold = made.slice(2, 8); eq('con hueco sigue', G.forgeBlocked(), false);
S.fg.queue = false; S.hold = made.slice(2, 12);
eq('apilar apagado: nunca bloquea', G.forgeBlocked(), false);
const g2 = S.gold;
eq('lo que no mejora a nadie se libera siempre', [G.releaseOrHold(mk({ s: 41 })), S.hold.length, S.gold > g2], [false, 10, true]);
done('Forja avanzada');
