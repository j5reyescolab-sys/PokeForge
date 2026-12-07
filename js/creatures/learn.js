// Qué movimientos aprende cada especie y cuáles lleva equipados (máx. MOVE_SLOTS). Sin DOM.
// Se generan por reglas (no a mano): sus tipos, su categoría preferida (Atq vs AtE base), un tipo
// de cobertura y un movimiento de mejora según su rol. m.mv = ids elegidos; sin m.mv = automático
const MOVE_SLOTS = 4;

// Categoría que prefiere la especie: 'f', 'e' o 'm' (mixta: ataques a ±10 %)
function moveCat(s) {
  const b = SPECIES[s].b;
  return Math.abs(b[1] - b[3]) <= 0.1 * Math.max(b[1], b[3]) ? 'm' : b[1] > b[3] ? 'f' : 'e';
}

// Tipo de cobertura: el que más tipos golpea x2 donde sus tipos propios no llegan a x2
function coverType(s) {
  const own = SPECIES[s].t, all = Object.keys(TYPES);
  const gain = c => all.filter(d => eff(c, [d]) >= 2 && own.every(t => eff(t, [d]) < 2)).length;
  return all.filter(c => !own.includes(c) && c !== 'normal')
    .sort((a, b) => gain(b) - gain(a) || a.localeCompare(b))[0];
}

// [[nivel, id], …] ordenado por nivel (se calcula una vez por especie)
const LEARN_CACHE = {};
const learnset = s => LEARN_CACHE[s] || (LEARN_CACHE[s] = makeLearnset(s));
function makeLearnset(s) {
  const [t1, t2] = SPECIES[s].t, c = moveCat(s), L = [];
  const pick = (t, k) => { // k: 'weak' | 'mid' (según su categoría) | 'strong'
    if (k === 'strong') return MOVE_ID[t][4];
    const i = k === 'weak' ? 0 : 2;
    return MOVE_ID[t][c === 'e' ? i + 1 : i];
  };
  const role = roleOf(s);
  const setup = role === 'vel' ? 'vel' : ['tfis', 'tesp', 'dmix'].includes(role) ? 'def'
    : c === 'e' ? 'esp' : 'fis';
  L.push([1, pick('normal', 'weak')], [1, pick(t1, 'weak')]);
  L.push([10, t2 ? pick(t2, 'weak') : pick('normal', 'mid')]);
  L.push([18, pick(t1, 'mid')], [22, SETUP_ID[setup]]);
  if (c === 'm') L.push([24, MOVE_ID[t1][3]]); // mixto: también el medio especial
  L.push([28, pick(coverType(s), 'mid')]);
  if (t2) L.push([32, pick(t2, 'mid')]);
  L.push([40, pick(t1, 'strong')]);
  if (t2) L.push([50, pick(t2, 'strong')]);
  L.push([58, pick('normal', 'strong')]);
  return L;
}

// Movimientos ya aprendidos (por nivel) y el nivel al que se aprende cada uno
const learned = m => [...new Set(learnset(m.s).filter(([l]) => l <= m.lv).map(([, id]) => id))];

// Valor de un movimiento de daño para esta criatura (sin rival concreto): potencia × precisión ×
// STAB × su stat de ataque de esa categoría
function moveValue(m, id, st = calcStats(m)) {
  const v = MOVES[id];
  if (v.c === 's') return 0;
  const stab = SPECIES[m.s].t.includes(v.t) ? STAB : 1;
  return v.p * v.a / 100 * stab * (v.c === 'f' ? st[1] : st[3]);
}

// Automático: los 3 mejores de daño (prefiriendo tipos distintos) + el de mejora si lo tiene
function autoMoves(m) {
  const st = calcStats(m), ids = learned(m);
  const dmg = ids.filter(id => MOVES[id].c !== 's')
    .sort((a, b) => moveValue(m, b, st) - moveValue(m, a, st));
  const out = [], newType = id => !out.some(o => MOVES[o].t === MOVES[id].t);
  for (const id of dmg) if (out.length < 3 && newType(id)) out.push(id);
  for (const id of dmg) if (out.length < 3 && !out.includes(id)) out.push(id);
  const s = ids.find(id => MOVES[id].c === 's');
  if (s !== undefined) out.push(s);
  for (const id of dmg) if (out.length < MOVE_SLOTS && !out.includes(id)) out.push(id);
  return out;
}

// Equipados: los elegidos (si siguen siendo válidos) o los automáticos
function movesOf(m) {
  if (!Array.isArray(m.mv)) return autoMoves(m);
  const ok = learned(m), mv = m.mv.filter(id => ok.includes(id)).slice(0, MOVE_SLOTS);
  return mv.length ? mv : autoMoves(m);
}
