// Filtros de búsqueda de la forja (sin DOM). Un perfil pide: IV total y por stat (0-31), una o
// varias naturalezas, especie, tipo, rareza, shiny, rol y nivel. checkMon(m, p) dice, criterio a
// criterio, si una criatura lo cumple (null = no se pide). Los usa la forja (forge/search.js), el
// almacén (ui/holdui.js) y el editor (ui/forgefilter.js). No generan ni modifican criaturas.
const FG_MAX_PROF = 10;

const newProfile = (n = 'Búsqueda') =>
  ({ n, tot: 0, iv: [0, 0, 0, 0, 0, 0], nat: [], sp: 0, ty: '', rar: 0, sh: 0, role: '', lv: 0 });

// Perfil válido a partir de cualquier cosa (al cargar la partida o importarla)
function cleanProf(x) {
  const p = newProfile(String(x.n || 'Búsqueda').replace(/[<>&"'`\\]/g, '').slice(0, 20) || 'Búsqueda');
  p.tot = intN(x.tot, 0, 186, 0);
  p.iv = nums(x.iv, 6, 0, 31);
  p.nat = [...new Set((Array.isArray(x.nat) ? x.nat : []).map(Number))]
    .filter(n => Number.isInteger(n) && n >= 0 && n <= 24);
  p.sp = SPECIES[+x.sp] && +x.sp > 0 ? +x.sp : 0;
  p.ty = TYPES[x.ty] ? x.ty : '';
  p.rar = intN(x.rar, 0, 4, 0);
  p.sh = x.sh ? 1 : 0;
  p.role = ROLES[x.role] ? x.role : '';
  p.lv = intN(x.lv, 0, 100, 0);
  return p;
}

// Criterio a criterio: true / false / null (no se pide)
function checkMon(m, p) {
  const sp = SPECIES[m.s], req = (on, v) => (on ? v : null);
  const c = {
    tot: req(p.tot > 0, ivScore(m) >= p.tot),
    iv: p.iv.map((v, i) => req(v > 0, m.iv[i] >= v)),
    nat: req(p.nat.length, p.nat.includes(m.nat)),
    sp: req(p.sp, m.s === p.sp), ty: req(p.ty, sp.t.includes(p.ty)),
    rar: req(p.rar, sp.r === p.rar), sh: req(p.sh, !!m.sh),
    role: req(p.role, roleOf(m.s) === p.role), lv: req(p.lv > 0, m.lv >= p.lv),
  };
  const all = [c.tot, ...c.iv, c.nat, c.sp, c.ty, c.rar, c.sh, c.role, c.lv].filter(x => x !== null);
  return { c, req: all.length, met: all.filter(Boolean).length, ok: all.length > 0 && all.every(Boolean) };
}
const matchMon = (m, p) => !!p && checkMon(m, p).ok;
const profEmpty = p => checkMon({ s: 1, iv: [0, 0, 0, 0, 0, 0], lv: 1, nat: 0 }, p).req === 0;

// Todas las criaturas del jugador (equipo, PC y almacén) que cumplen un perfil
const allMons = () => [...S.team, ...S.pc, ...(S.hold || [])];
const matches = p => (p && !profEmpty(p) ? allMons().filter(m => matchMon(m, p)) : []);

// Rol: % de IV de los stats que ese rol necesita (PS siempre cuenta). No es el IV total
function roleIvPct(m) {
  const g = ROLES[roleOf(m.s)].good, idx = g.length ? [0, ...g] : [0, 1, 2, 3, 4, 5];
  return Math.round(sum(idx.map(i => m.iv[i])) / (idx.length * IV_MAX) * 100);
}

// Aptitud para un papel con los stats reales (nivel, IV, EV y naturaleza): pesos por stat
const FIT = {
  fis: { n: 'Atacante físico', ico: '🗡', w: [0.3, 1, 0, 0, 0, 0.6] },
  esp: { n: 'Atacante especial', ico: '🔮', w: [0.3, 0, 0, 1, 0, 0.6] },
  tank: { n: 'Tanque', ico: '🛡', w: [1, 0, 0.8, 0, 0.8, 0] },
};
const fitScore = (m, k) => Math.round(sum(calcStats(m).map((v, i) => v * FIT[k].w[i])));
