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


// Cada criterio por separado (IV en %, el mismo que enseña el juego: ivPct)
const pctMon = pc => mk({ iv: Array(6).fill(Math.ceil(pc * 31 / 100)) });
eq('IV 80-100 %', [80, 90, 100].map(v => [ok(pctMon(v), P({ pct: v })), ok(pctMon(v - 5), P({ pct: v }))]),
  [[true, false], [true, false], [true, false]]);
eq('IV: justo en el límite', [G.ivPct(mk({ iv: [25, 25, 25, 25, 25, 25] })), ok(mk({ iv: [25, 25, 25, 25, 25, 25] }), P({ pct: 81 })),
  ok(mk({ iv: [25, 25, 25, 25, 25, 25] }), P({ pct: 82 }))], [81, true, false]);
eq('naturaleza (una o varias)', [ok(mk({ nat: 3 }), P({ nat: [3] })), ok(mk({ nat: 3 }), P({ nat: [1, 3, 9] })),
  ok(mk({ nat: 4 }), P({ nat: [1, 3] }))], [true, true, false]);
const r0 = G.SPECIES[FIS].r;
eq('rareza (una o varias)', [ok(mk(), P({ rar: [r0] })), ok(mk(), P({ rar: [r0 % 4 + 1] })),
  ok(mk(), P({ rar: [r0 % 4 + 1, r0] }))], [true, false, true]);
eq('shiny: solo shiny', [ok(mk({ sh: true }), P({ sh: 1 })), ok(mk(), P({ sh: 1 })), ok(mk({ sh: true }), P({ sh: 0, pct: 99 }))], [true, false, false]);
eq('shiny cuenta como filtro (perfil no vacío)', [G.profEmpty(P({ sh: 1 })), G.cleanProf({ sh: 5 }).sh], [false, 1]);
eq('perfil vacío no coincide con nada', [ok(mk(), P({})), G.profEmpty(P({}))], [false, true]);

// Combinados
const ex = P({ pct: 85, nat: [21], rar: [r0] });
const good = { iv: [28, 28, 28, 28, 28, 28], nat: 21 };
eq('combinado: cumple todo', ok(mk(good), ex), true);
eq('combinado: falla el IV', ok(mk({ ...good, iv: [20, 20, 20, 20, 20, 20] }), ex), false);
eq('combinado: falla la naturaleza', ok(mk({ ...good, nat: 2 }), ex), false);
eq('combinado: falla la rareza', ok(mk(good), P({ pct: 85, nat: [21], rar: [r0 % 4 + 1] })), false);
const ch = G.checkMon(mk({ ...good, nat: 2 }), ex);
eq('checkMon: qué cumple y qué no', [ch.c.pct, ch.c.nat, ch.c.rar, ch.req, ch.met], [true, false, true, 3, 2]);
eq('checkMon: lo que no se pide es null', G.checkMon(mk(), P({ nat: [0] })).c.pct, null);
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
sv.fg.prof = [P({ n: 'A', pct: 90, nat: [21, 22], rar: [2, 3] }), P({ n: 'B', pct: 80 })];
sv.fg.act = 1; sv.fg.stop = true;
const back = G.migrate(JSON.parse(JSON.stringify(sv)));
eq('perfiles guardados persisten', [back.fg.prof, back.fg.act, back.fg.stop, back.fg.lock, back.fg.queue],
  [sv.fg.prof, 1, true, true, true]);
const bad = G.migrate({ team: [], pc: [], fg: { prof: [{ n: '<b>x', pct: 55, nat: [3, 3, 99, 'a'], rar: [0, 2, 9, 2] },
  { pct: 150 }, { sp: 5, iv: [31], tot: 50, ty: 'fuego' }, ...Array(12).fill({})], act: 99, queue: false } });
eq('perfil roto: se sanea', [bad.fg.prof[0].pct, bad.fg.prof[0].nat, bad.fg.prof[0].rar, bad.fg.prof[0].n],
  [0, [3], [2], 'bx']);
eq('IV fuera de rango: tope 100; los filtros viejos desaparecen', [bad.fg.prof[1].pct,
  Object.keys(bad.fg.prof[2]).sort()], [100, ['n', 'nat', 'pct', 'rar', 'sh']]);
eq('máx. 10 perfiles, act válido, queue respeta lo guardado', [bad.fg.prof.length, bad.fg.act, bad.fg.queue], [10, 9, false]);
eq('partida antigua sin fg/hold', [G.migrate({ team: [], pc: [] }).fg.act, G.migrate({ team: [], pc: [] }).hold], [-1, []]);
// Almacén: nunca más de 10, sin duplicar ni sustituir; el bloqueo persiste
run('S = newState(); S.uid = 1000; S.hcap = 3;'); // capacidad 10 (mejora 3)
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
eq('cargar: recorta al tope (20) y sin ids repetidos', [big.hold.length, new Set(big.hold.map(m => m.u)).size], [20, 20]);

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
// Reparto de EV con borrador: nada se gasta hasta aceptar; topes 252/stat y 510 total
run('S = newState(); S.farm.inv.pesa = 100;');
const e1 = mk({ s: FIS });
const du0 = [0, 0, 0, 0, 0, 0];
eq('borrador vacío: no entra nada ni gasta', [G.sum(G.evPlan(e1, du0)), G.evCanInc(e1, du0, 1)], [0, true]);
eq('el borrador no toca al bicho ni a las pesas', [G.evPlan(e1, [3, 0, 0, 0, 0, 0]), e1.ev, G.S.farm.inv.pesa],
  [[30, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], 100]);
let du = [0, 0, 0, 0, 0, 0];
while (G.evCanInc(e1, du, 1)) du[1]++;
eq('máx en un stat: tope 252 (26 pesas, la última parcial)', [du[1], G.evPlan(e1, du)[1]], [26, 252]);
while (G.evCanInc(e1, du, 5)) du[5]++;
while (G.evCanInc(e1, du, 3)) du[3]++;
eq('con tres stats: tope total 510', [G.sum(G.evPlan(e1, du)), G.sum(du) <= 100], [510, true]);
eq('quitar del borrador libera sitio (cambiarlo como se quiera)', (() => { du[1] = 10; return G.evCanInc(e1, du, 3); })(), true);
const e2 = mk({ s: FIS }), du2 = [2, 0, 0, 0, 5, 0], pesas = G.S.farm.inv.pesa;
const got = G.evAccept(e2, du2);
eq('aceptar: aplica lo planeado y gasta las pesas', [got, e2.ev, G.S.farm.inv.pesa], [70, [20, 0, 0, 0, 50, 0], pesas - 7]);
G.S.farm.inv.pesa = 3;
eq('sin pesas suficientes no se puede subir más', [G.evCanInc(e2, [3, 0, 0, 0, 0, 0], 4), G.evCanInc(e2, [1, 0, 0, 0, 0, 0], 4)], [false, true]);
// Capturar a todos: entra donde hay hueco, sustituye a la peor si mejora, deja las que no mejoran
run('S = newState(); S.uid = 9000; S.hcap = 3;');
const FIS2 = G.SPECIES.findIndex((x, i) => x && i !== FIS && G.maxSp(i) === 2 && G.roleOf(i) === 'fis') || FIS;
const A = G.maxSp(FIS), B2 = 40;
G.S.pc = [mk({ s: FIS, iv: [3, 3, 3, 3, 3, 3] }), ...Array.from({ length: A - 1 }, () => mk({ s: FIS, iv: [20, 20, 20, 20, 20, 20] }))];
G.S.team = []; G.S.hold = [];
const nw = mk({ s: FIS, iv: [30, 30, 30, 30, 30, 30] }), meh = mk({ s: FIS, iv: [1, 1, 1, 1, 1, 1] });
const free = mk({ s: B2, iv: [9, 9, 9, 9, 9, 9] });
[meh, nw, free].forEach(m => G.holdAdd(m));
const r = G.holdCaptureAll();
eq('capturar a todos: 1 entra, 1 sustituye, 1 se queda', [r.took, r.swapped, r.left], [1, 1, 1]);
eq('la sustituida sale y la nueva entra una sola vez', [G.S.pc.includes(nw), G.S.pc.filter(m => m === nw).length, G.S.pc.length],
  [true, 1, A + 1]);
eq('la que no mejora sigue pendiente', [G.S.hold.length, G.S.hold[0] === meh], [1, true]);
eq('sin duplicados tras capturar', (() => { const u = [...G.S.pc, ...G.S.hold].map(m => m.u); return u.length === new Set(u).size; })(), true);
const locked = G.S.pc.filter(m => G.SPECIES[m.s] && m.s === FIS).map(m => { m.lk = true; return m; });
G.holdAdd(mk({ s: FIS, iv: [31, 31, 31, 31, 31, 31] }));
const before = G.S.pc.length, r2 = G.holdCaptureAll();
eq('con todas las de la línea 🔒: no sustituye a ninguna', [r2.swapped, r2.took, G.S.pc.length, locked.every(m => G.S.pc.includes(m))],
  [0, 0, before, true]);

// Pendiente que no mejora: siempre hay con qué compararla y se puede sustituir igualmente
run('S = newState(); S.uid = 9500;');
const L = G.maxSp(FIS);
G.S.pc = Array.from({ length: L }, (_, i) => mk({ s: FIS, iv: Array(6).fill(20 + i) })); G.S.team = []; G.S.hold = [];
const low = mk({ s: FIS, iv: [2, 2, 2, 2, 2, 2] }); G.holdAdd(low);
const worstNow = G.worstOf(G.sameLine(FIS));
eq('no mejora: se compara con tu peor (no hay hueco vacío)', [G.holdRef(low) === worstNow, G.holdWorst(low)], [true, null]);
eq('no mejora: «capturar al mejor» no sustituye', [G.holdSwap(low), G.S.hold.includes(low)], [false, true]);
eq('«sustituir igualmente» sí, una sola vez', [G.holdSwap(low, true), G.S.pc.includes(low), G.S.pc.includes(worstNow), G.S.hold.length],
  [true, true, false, 0]);
const l2 = mk({ s: FIS, iv: [2, 2, 2, 2, 2, 2] }); G.holdAdd(l2); G.S.pc.forEach(m => { m.lk = true; });
eq('toda la línea 🔒: se compara con la más floja pero no se sustituye', [G.holdRef(l2) !== null, G.holdSwap(l2, true)], [true, false]);
G.S.pc = G.S.pc.slice(0, L - 1);
eq('con hueco se compara con tu mejor', [G.holdRef(l2).iv[0] === Math.max(...G.S.pc.map(m => m.iv[0]))], [true]);
G.S.pc = [];
eq('sin ninguno de su línea: no hay referencia', G.holdRef(l2), null);

// Equilibrio de la forja: con la línea llena los IV no bajan de la tirada y suelen superar a tu peor
run('S = newState(); S.uid = 9800;');
const LN = G.maxSp(FIS);
G.S.pc = Array.from({ length: LN }, () => mk({ s: FIS, iv: Array(6).fill(18) })); G.S.team = [];
const worst0 = G.ivScore(G.S.pc[0]);
let plain = 0, boosted = 0, mono = true;
for (let i = 0; i < 4000; i++) {
  const a = mk({ s: FIS, iv: Array.from({ length: 6 }, () => G.rnd(0, 31)) });
  const b = { ...a, iv: [...a.iv] };
  G.boostIv(b, 0);
  if (G.ivScore(b) < G.ivScore(a)) mono = false;
  plain += G.ivScore(a) > worst0; boosted += G.ivScore(b) > worst0;
}
eq('boostIv nunca empeora la tirada', mono, true);
eq('con la línea llena sale más a menudo uno que supera a tu peor', boosted > plain * 1.15, true);
eq('equilibrado: no la garantiza (sigue habiendo malas)', boosted < 4000 * 0.95, true);
const sh = mk({ s: FIS, sh: true, iv: [0, 0, 0, 0, 0, 0] }); G.boostIv(sh, 0);
eq('un shiny no se toca', G.ivScore(sh), 0);
G.S.pc.pop();
const hueco = mk({ s: FIS, iv: [0, 0, 0, 0, 0, 0] }); G.boostIv(hueco, 0);
eq('con hueco en la línea no se toca', G.ivScore(hueco), 0);
const mn = mk({ s: FIS, iv: [0, 0, 0, 0, 0, 0] }); G.S.pc.push(mk({ s: FIS, iv: Array(6).fill(30) }));
G.boostIv(mn, 25);
eq('respeta el mínimo de la forja', G.S.pc.length === LN && mn.iv.every(v => v === 0 || v >= 25), true);

// Reparto de EXP: todos suben, el que mata más, la bolita roja cobra cada XS_EVERY oleadas
run('S = newState(); S.uid = 5000;');
const T = [mk({ s: FIS, lv: 20, xp: 8000 }), mk({ s: FIS, lv: 20, xp: 8000, xs: true }), mk({ s: TNK, lv: 20, xp: 8000 })];
G.S.team = T;
eq('el que mata gana más que el resto', [G.xpMul(true, false), G.xpMul(false, false)], [G.KILL_XP, G.BENCH_XP]);
eq('todos suben (nunca 0) y la misma familia no baja de BENCH', [G.xpMul(false, false) > 0, G.xpMul(false, true) >= G.BENCH_XP], [true, true]);
eq('el que mata > el resto', G.KILL_XP > G.BENCH_XP, true);
let paid = null;
for (let w = 1; w <= G.XS_EVERY; w++) { G.xsAdd(100); paid = G.xsTick(); if (w < G.XS_EVERY) eq('bolita: aún no toca (oleada ' + w + ')', paid, null); }
eq('bolita: paga a los XS_EVERY al que la lleva', [paid && paid.m === T[1], paid && paid.xp], [true, 100 * G.XS_EVERY * G.XS_BONUS]);
eq('bolita: reserva y contador a cero tras pagar', [G.S.xsN, G.S.xsPool], [0, 0]);
eq('el extra sube su EXP (no la de los demás)', [T[1].xp > 8000, T[0].xp, T[2].xp], [true, 8000, 8000]);
T[1].xs = false; for (let w = 1; w <= G.XS_EVERY; w++) { G.xsAdd(50); paid = G.xsTick(); }
eq('sin portador: no paga y la reserva se descarta', [paid, G.S.xsPool, G.S.xsN], [null, 0, 0]);
eq('partida antigua: xsN/xsPool a 0', [G.migrate({ team: [], pc: [] }).xsN, G.migrate({ team: [], pc: [], xsPool: -5, xsN: 'x' }).xsPool], [0, 0]);

// ── Forja inteligente, naturalezas/IV por rol, capacidad progresiva, AFK ──
const byRole = r => G.SPECIES.map((x, i) => i).filter(i => i > 0 && G.SPECIES[i] && G.roleOf(i) === r);
const N = 400, gen = s => G.makeMon(s, 20, { smart: true, shiny: 0 });
const sampleOf = r => byRole(r).slice(0, 12);
const never = (r, pred) => sampleOf(r).every(s => Array.from({ length: N }, () => gen(s)).every(pred));
eq('físico: nunca baja Ataque; casi siempre lo sube', [never('fis', m => G.natDn(m.nat) !== 1 || G.natNeutral(m.nat)),
  sampleOf('fis').every(s => Array.from({ length: N }, () => gen(s)).filter(m => G.natUp(m.nat) === 1 && !G.natNeutral(m.nat)).length > N * 0.4)], [true, true]);
eq('especial: nunca baja AtE', never('esp', m => G.natDn(m.nat) !== 3 || G.natNeutral(m.nat)), true);
eq('mixto: nunca baja un ataque ni los dos; sube Atq o AtE casi siempre', [never('mix', m => ![1, 3].includes(G.natDn(m.nat)) || G.natNeutral(m.nat)),
  sampleOf('mix').every(s => Array.from({ length: N }, () => gen(s)).filter(m => [1, 3].includes(G.natUp(m.nat))).length > N * 0.6)], [true, true]);
eq('tanque físico: no sube el ataque como prioridad; no baja Def', never('tfis', m => G.natDn(m.nat) !== 2 || G.natNeutral(m.nat)), true);
eq('naturaleza siempre canónica (0-24) y IV 0-31', never('fis', m => m.nat >= 0 && m.nat <= 24 && m.iv.every(v => v >= 0 && v <= 31)), true);
const avg = (s, i) => sum6(Array.from({ length: 600 }, () => gen(s).iv[i]));
const sum6 = a => a.reduce((x, y) => x + y, 0) / a.length;
const sF = byRole('fis')[0];
eq('IV físico: Ataque medio > Ataque Especial medio', avg(sF, 1) > avg(sF, 3) + 2, true);
eq('IV: no todos perfectos', Array.from({ length: 300 }, () => gen(sF)).filter(m => m.iv.every(v => v === 31)).length < 3, true);
// Comparación por rol, no por IV total
run('S = newState(); S.uid = 5000;'); const S2 = G.S;
const att = byRole('fis')[0], key = G.roleGood(att);
S2.pc = [mk({ s: att, iv: [0, 20, 0, 0, 0, 20] })]; // poco total, bueno en rol
const tot = mk({ s: att, iv: [31, 10, 31, 31, 31, 10] }); // más IV total, peor en rol
const rol = mk({ s: att, iv: [0, 20, 0, 0, 0, 20], nat: 0 });
const vTot = G.smartCheck(tot), vRol = G.smartCheck(mk({ s: att, iv: [31, 31, 31, 31, 31, 31] }));
eq('más IV total pero peor en rol: no es candidata', [G.ivScore(tot) > G.ivScore(S2.pc[0]), vTot.cand], [true, false]);
eq('mejora en rol: candidata y dice qué stats', [vRol.cand, vRol.gains.length > 0 || key.length === 0], [true, true]);
eq('igual en rol y peor naturaleza: no candidata', G.smartCheck(rol).cand, false);
eq('especie nueva sin perfil: candidata', G.smartCheck(mk({ s: byRole('esp')[0] })).cand, true);
// Mixto: vale por cualquiera de sus dos roles
const mx = byRole('mix')[0];
S2.pc = [mk({ s: mx, iv: [31, 31, 31, 0, 31, 31] })];
eq('mixto: mejor en el rol especial aunque no en el físico', G.smartCheck(mk({ s: mx, iv: [10, 10, 10, 31, 10, 31] })).cand, true);
// Capacidad progresiva
run('S = newState();'); const S3 = G.S;
eq('capacidades 1,3,5,10,20', [0, 1, 2, 3, 4].map(k => { S3.hcap = k; return G.holdCap(); }), [1, 3, 5, 10, 20]);
S3.hcap = 0; S3.gold = 1e9; S3.forgeLv = 1;
eq('sin requisitos no se puede mejorar', [G.holdUpgrade(), S3.hcap], [false, 0]);
S3.forgeLv = 10; S3.gold = 1e9;
eq('sin medallas no se puede mejorar', [G.holdUpgrade(), S3.hcap], [false, 0]);
S3.won = { '0:0': 1 }; run("S.won[rwKey(0, 0)] = 1;");
eq('con requisitos: mejora y cobra oro', [G.holdUpgrade(), S3.hcap, S3.gold < 1e9], [true, 1, true]);
S3.hcap = 4; eq('máximo 20: no hay más mejoras', [G.holdReq(), G.holdUpgrade(), G.holdCap()], [null, false, 20]);
S3.hcap = 0; S3.hold = [mk(), mk()];
eq('al ampliar se conservan las guardadas y lleno bloquea', [G.holdFull(), S3.hold.length], [true, 2]);
eq('hcap se sanea al cargar', [G.migrate({ team: [], pc: [], hcap: 99 }).hcap, G.migrate({ team: [], pc: [], hcap: 'x' }).hcap], [4, 0]);
// Legendarios: ya no hay filtro, pero siguen en el juego
eq('perfil: rareza 4 se descarta; legendarios existen', [G.cleanProf({ rar: [3, 4] }).rar, G.SPECIES.some(x => x && x.r === 4)], [[3], true]);
done('Forja avanzada');
