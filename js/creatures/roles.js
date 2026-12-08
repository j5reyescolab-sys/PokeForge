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

// Stats que el rol necesita de verdad: un atacante LENTO (Vel base muy por debajo de su media) no
// necesita Velocidad, así que no la prioriza (y bajarla con la naturaleza es lo ideal)
function roleGood(s) {
  const k = roleOf(s), g = ROLES[k].good;
  return (k === 'fis' || k === 'esp' || k === 'mix') && roleRel(s).v < 0.85 ? g.filter(i => i !== 5) : g;
}
// Stat de ataque que la especie casi no usa (el más flojo de Atq/AtE): el ideal para bajar
const dumpStat = s => (SPECIES[s].b[1] >= SPECIES[s].b[3] ? 3 : 1);
// Stats que el rol necesita (no conviene bajarlos)
function roleKey(s) {
  const k = roleOf(s), g = roleGood(s).filter(i => i > 0);
  if (k === 'equ' || k === 'vel' || k === 'tfis' || k === 'tesp' || k === 'dmix') {
    g.push(dumpStat(s) === 3 ? 1 : 3); // su ataque bueno
  }
  return [...new Set(k === 'equ' ? [...g, 5] : g)];
}
// Lo que sube el rol: si no tiene preferencia (Equilibrado), su ataque bueno y la velocidad
const roleUp = s => (roleGood(s).length ? roleGood(s) : roleKey(s))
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

// ── Generación competitiva (forja): naturaleza e IV según el rol de la especie ──
const natOf = (up, dn) => (up - 1) * 5 + dn - 1; // 5×5 canónicas: sube up, baja dn (1-5; igual = neutra)
const pickOne = a => a[rnd(0, a.length - 1)];

// Naturaleza: casi siempre sube un stat del rol y baja uno que el rol NO necesita (al azar). Mixto:
// sube Atq o AtE (nunca baja ninguno de los dos). Una parte sale libre pero siempre válida
// (natFit ≥ 0: jamás baja lo que el rol necesita). Un rol defensivo no recibe subida ofensiva
function rollNature(s) {
  const key = roleKey(s), ups = roleOf(s) === 'mix' ? [1, 3] : roleUp(s);
  const ok = [...Array(25).keys()].filter(n => natFit(s, n) >= 0);
  if (Math.random() < 0.15) { // variedad: cualquiera válida (el mixto siempre sube Atq o AtE)
    const pool = roleOf(s) === 'mix' ? ok.filter(n => [1, 3].includes(natUp(n)) && !natNeutral(n)) : ok;
    return pickOne(pool.length ? pool : ok);
  }
  const up = ups.length > 1 && Math.random() < 0.7 && roleOf(s) !== 'mix' ? ups[0] : pickOne(ups.length ? ups : [1, 2, 3, 4, 5]);
  const dns = [1, 2, 3, 4, 5].filter(i => i !== up && !key.includes(i));
  return dns.length ? natOf(up, pickOne(dns)) : pickOne(ok);
}

// IV: 0-31 por stat (mínimo de la forja). Los stats del rol tiran 2 veces y cuentan la mejor
// (suben de media pero el 31 en todos es rarísimo); el resto, una sola tirada
function rollIv(s, nat, minIv = 0) {
  const k = roleOf(s);
  let pri = k === 'mix' ? [natUp(nat) === 3 ? 3 : 1, 5] : [...new Set([...roleGood(s), ...roleKey(s)])];
  if (k === 'mix' && natUp(nat) !== 1 && natUp(nat) !== 3) pri = [1, 3, 5];
  return [0, 1, 2, 3, 4, 5].map(i => {
    const a = rnd(minIv, 31);
    return pri.includes(i) ? Math.max(a, rnd(minIv, 31)) : a;
  });
}
