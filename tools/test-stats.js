// Pruebas unitarias del sistema de estadísticas. Ejecutar: node tools/test-stats.js
// Carga los archivos REALES del juego (sin navegador) y comprueba fórmulas, límites y roles.
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math };
vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')
  .replace(/^(const|let) /gm, 'var '), ctx, { filename: f });
['data/config', 'data/species', 'creatures/sprites', 'creatures/statcalc', 'creatures/roles',
  'creatures/creature'].forEach(load);
ctx.S = { team: [], pc: [], uid: 1 };
vm.runInContext('var sum = a => a.reduce((x, y) => x + y, 0); var rnd = (a, b) => a + '
  + 'Math.floor(Math.random() * (b - a + 1));', ctx);
const G = ctx;

let ok = 0, bad = 0;
function eq(name, got, want) {
  const same = JSON.stringify(got) === JSON.stringify(want);
  same ? ok++ : bad++;
  if (!same) console.log(`✗ ${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
}
const mon = o => Object.assign({ s: 1, lv: 50, iv: [0, 0, 0, 0, 0, 0], ev: [0, 0, 0, 0, 0, 0],
  nat: 0, sh: false }, o);

// 1. Fórmula de un stat (valores calculados a mano)
eq('PS Nv100 base100 IV31 EV252', G.calcStat(0, 100, 31, 252, 100, 1, false), 404);
eq('Atq Nv100 base100 IV31 EV252 nat+', G.calcStat(1, 100, 31, 252, 100, 1.1, false), 328);
eq('Atq Nv100 base100 IV31 EV252 nat−', G.calcStat(1, 100, 31, 252, 100, 0.9, false), 269);
eq('Def Nv50 base80 sin IV/EV', G.calcStat(2, 80, 0, 0, 50, 1, false), 85);
eq('EV cuentan de 4 en 4 (3 EV = 0)', G.calcStat(1, 80, 0, 3, 100, 1, false), 165);
eq('EV 4 = +1 a Nv100', G.calcStat(1, 80, 0, 4, 100, 1, false), 166);
eq('Shiny ×1.1', G.calcStat(1, 100, 31, 252, 100, 1.1, true), Math.floor(328 * 1.1));

// 2. Naturalezas: 25, 5 neutras (diagonal), nunca tocan PS
const neutral = [...Array(25).keys()].filter(G.natNeutral);
eq('neutras', neutral, [0, 6, 12, 18, 24]);
eq('PS sin naturaleza', [...Array(25).keys()].every(n => G.natMulOf(n, 0) === 1), true);
eq('Afable (11) sube AtE baja Def', [G.natMulOf(11, 3), G.natMulOf(11, 2)], [1.1, 0.9]);
eq('nombres', G.NATURES.length, 25);

// 3. Un único cálculo: stats() = calcStats(); las partes suman el final; previsualizar no muta
for (let k = 0; k < 2000; k++) {
  const m = mon({ s: 1 + (k % 151), lv: 1 + (k % 100), nat: k % 25, sh: k % 7 === 0,
    iv: [0, 1, 2, 3, 4, 5].map(i => (k * 7 + i * 5) % 32),
    ev: [0, 1, 2, 3, 4, 5].map(i => (k * 13 + i * 41) % 85) });
  const P = G.statParts(m), st = G.stats(m), copy = JSON.stringify(m);
  if (JSON.stringify(st) !== JSON.stringify(G.calcStats(m))) { bad++; console.log('✗ stats≠calcStats'); break; }
  if (P.some((p, i) => p.base + p.iv + p.ev + p.nat + p.sh !== st[i])) { bad++; console.log('✗ partes', k); break; }
  G.calcStats(m, { nat: (k + 3) % 25, ev: [252, 252, 6, 0, 0, 0] });
  if (JSON.stringify(m) !== copy) { bad++; console.log('✗ previsualizar muta'); break; }
}
ok++;

// 4. EV: 252 por stat, 510 en total, nunca negativos
const e = mon({});
eq('addEv tope stat', [G.addEv(e, 1, 300), e.ev[1]], [252, 252]);
eq('addEv tope total', [G.addEv(e, 2, 252), G.addEv(e, 3, 252), G.evTotal(e)], [252, 6, 510]);
eq('addEv lleno', G.addEv(e, 4, 10), 0);
const t = mon({ evT: 5 });
G.gainEv(t, [1, 3]);
eq('entrenamiento manda al stat elegido', t.ev, [0, 0, 0, 0, 0, 3]);
t.ev = [0, 0, 0, 0, 0, 252]; G.gainEv(t, [1, 3]);
eq('stat lleno → el de la especie', t.ev[1], 3);

// 5. IV
const p = mon({ iv: [31, 31, 30, 31, 0, 31] });
eq('IV total / perfectas / %', [G.ivTotal(p), G.ivPerfect(p), G.ivPct(p)], [154, 4, 83]);

// 6. Roles (especies de prueba) y encaje de naturaleza
const fake = b => { G.SPECIES.push({ n: 'Test', t: ['normal'], b, r: 1, ev: [0, 1] }); return G.SPECIES.length - 1; };
const R = {
  fis: [100, 150, 50, 50, 50, 100], esp: [100, 50, 50, 150, 50, 100], tfis: [100, 50, 150, 50, 50, 50],
  tesp: [100, 50, 50, 50, 150, 50], dmix: [100, 50, 130, 50, 130, 40], vel: [60, 60, 60, 60, 60, 150],
  equ: [80, 80, 80, 80, 80, 80], mix: [70, 120, 60, 120, 60, 70],
};
for (const k in R) eq('rol ' + k, G.roleOf(fake(R[k])), k);
const fis = fake(R.fis);
eq('Firme (+Atq −AtE) ideal para físico', G.natFit(fis, 2), 2);
eq('Modesta (+AtE −Atq) mala para físico', G.natFit(fis, 10), -1);
eq('neutra = 0', G.natFit(fis, 12), 0);
eq('todas las especies tienen rol', [...Array(151).keys()].every(i => G.ROLES[G.roleOf(i + 1)]), true);

// 7. Nadie más calcula stats: la fórmula solo está en statcalc.js
const files = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f =>
  f.isDirectory() ? walk(path.join(d, f.name)) : f.name.endsWith('.js') && files.push(path.join(d, f.name)));
walk(path.join(root, 'js'));
const dup = files.filter(f => !f.endsWith('statcalc.js')
  && /2\s*\*\s*\w+\s*\+\s*[\w.]*iv/.test(fs.readFileSync(f, 'utf8'))); // «2·base + IV»
eq('fórmula de stats solo en statcalc.js', dup.map(f => path.basename(f)), []);

console.log(`${bad ? '✗' : '✓'} ${ok} correctas, ${bad} fallos`);
process.exit(bad ? 1 : 0);
