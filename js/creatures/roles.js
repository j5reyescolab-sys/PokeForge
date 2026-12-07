// Roles automáticos (sin DOM). Se deciden con las stats base COMBINADAS (ataque frente a aguante,
// velocidad, equilibrio entre físico y especial), no solo con la más alta, y con el ataque que
// usa la especie (sus tipos; categoría física o especial según Atq/AtE). Ver docs/mecanicas.md
// good = stats que conviene subir con la naturaleza (en orden de prioridad, también para los EV)
const ROLES = {
  fis: { n: 'Atacante físico', ico: '🗡', good: [1, 5] },
  esp: { n: 'Atacante especial', ico: '🔮', good: [3, 5] },
  mix: { n: 'Atacante mixto', ico: '⚔', good: [5, 1, 3] },
  tfis: { n: 'Tanque físico', ico: '🛡', good: [2, 0] },
  tesp: { n: 'Tanque especial', ico: '🔰', good: [4, 0] },
  dmix: { n: 'Defensor mixto', ico: '🏰', good: [2, 4, 0] },
  vel: { n: 'Velocista', ico: '💨', good: [5] },
  equ: { n: 'Equilibrado', ico: '⚖', good: [] },
};

// Valores de la especie relativos a su media (1 = en la media de sus 6 stats)
function roleRel(s) {
  const b = SPECIES[s].b, avg = b.reduce((x, y) => x + y, 0) / 6;
  const [h, a, d, sa, sd, v] = b.map(x => x / avg);
  return { h, a, d, sa, sd, v, off: Math.max(a, sa), bulkP: (h + d) / 2, bulkS: (h + sd) / 2 };
}

function roleOf(s) {
  const r = roleRel(s), bulk = Math.max(r.bulkP, r.bulkS);
  const atk = () => (Math.min(r.a, r.sa) >= 0.9 * r.off ? 'mix' : r.a > r.sa ? 'fis' : 'esp');
  if (r.v >= 1.25 && r.v >= r.off && r.v >= bulk) return 'vel';
  if (r.off >= 1.1 && r.off >= bulk) return atk();
  if (bulk >= 1.03) {
    if (Math.abs(r.d - r.sd) <= 0.15) return 'dmix';
    return r.d > r.sd ? 'tfis' : 'tesp';
  }
  if (r.off >= 1.1) return atk();
  return 'equ';
}

// Stat de ataque que la especie casi no usa (el más flojo de Atq/AtE): el ideal para bajar
const dumpStat = s => (SPECIES[s].b[1] >= SPECIES[s].b[3] ? 3 : 1);
// Stats que el rol necesita (no conviene bajarlos)
function roleKey(s) {
  const k = roleOf(s), g = ROLES[k].good.filter(i => i > 0);
  if (k === 'equ' || k === 'vel' || k === 'tfis' || k === 'tesp' || k === 'dmix') {
    g.push(dumpStat(s) === 3 ? 1 : 3); // su ataque bueno
  }
  return [...new Set(k === 'equ' ? [...g, 5] : g)];
}
// Lo que sube el rol: si no tiene preferencia (Equilibrado), su ataque bueno y la velocidad
const roleUp = s => (ROLES[roleOf(s)].good.length ? ROLES[roleOf(s)].good : roleKey(s))
  .filter(i => i > 0);

// ¿Encaja la naturaleza n con el rol de la especie s? 2 ideal ★ · 1 buena ✓ · 0 neutra/indiferente
// · -1 mala ✗ (baja un stat que el rol necesita)
function natFit(s, n) {
  if (natNeutral(n)) return 0;
  const up = natUp(n), dn = natDn(n);
  if (roleKey(s).includes(dn)) return -1;
  if (roleUp(s).includes(up)) return dn === dumpStat(s) || mixDump(s, dn) ? 2 : 1;
  return 0;
}
// Atacante mixto: lo ideal es bajar la defensa más floja (usa los dos ataques)
const mixDump = (s, dn) => roleOf(s) === 'mix'
  && dn === (SPECIES[s].b[2] <= SPECIES[s].b[4] ? 2 : 4);

// Plan de EV del rol (entrenamiento «Según rol»): llena good en orden y el resto a PS
const roleEvPlan = s => [...new Set([...roleUp(s), 0, 2, 4, 5, 1, 3])];
