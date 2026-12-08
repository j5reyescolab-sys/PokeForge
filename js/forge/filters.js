// Filtros de búsqueda de la forja (sin DOM). Un perfil pide solo cuatro cosas, porque el farmeo se
// hace en la ruta que te interesa (así ya sabes qué especies salen): IV mínimo en % (80-100, el
// mismo % que enseña el juego), una o varias naturalezas, una o varias rarezas y si ha de ser shiny.
// checkMon(m, p) dice criterio a criterio si una criatura lo cumple (null = no se pide). Lo usan la
// forja (forge/search.js), el almacén (ui/holdui.js) y el editor (ui/forgefilter.js)
const FG_MAX_PROF = 10;
const FG_PCT_MIN = 80; // el IV mínimo se elige entre 80 y 100 %

const newProfile = (n = 'Búsqueda') => ({ n, pct: 0, nat: [], rar: [], sh: 0 });

// Perfil válido a partir de cualquier cosa (al cargar la partida o importarla)
function cleanProf(x) {
  const p = newProfile(String(x.n || 'Búsqueda').replace(/[<>&"'`\\]/g, '').slice(0, 20) || 'Búsqueda');
  p.pct = +x.pct >= FG_PCT_MIN ? intN(x.pct, FG_PCT_MIN, 100, 0) : 0;
  p.nat = [...new Set((Array.isArray(x.nat) ? x.nat : []).map(Number))]
    .filter(n => Number.isInteger(n) && n >= 0 && n <= 24);
  p.rar = [...new Set((Array.isArray(x.rar) ? x.rar : []).map(Number))]
    .filter(n => Number.isInteger(n) && n >= 1 && n <= 3); // sin legendarios: ya no hay filtro (siguen en el juego)
  p.sh = x.sh ? 1 : 0;
  return p;
}

// Criterio a criterio: true / false / null (no se pide)
function checkMon(m, p) {
  const req = (on, v) => (on ? v : null);
  const c = {
    pct: req(p.pct > 0, ivPct(m) >= p.pct),
    nat: req(p.nat.length, p.nat.includes(m.nat)),
    rar: req(p.rar.length, p.rar.includes(SPECIES[m.s].r)),
    sh: req(p.sh, !!m.sh),
  };
  const all = [c.pct, c.nat, c.rar, c.sh].filter(x => x !== null);
  return { c, req: all.length, met: all.filter(Boolean).length, ok: all.length > 0 && all.every(Boolean) };
}
const matchMon = (m, p) => !!p && checkMon(m, p).ok;
const profEmpty = p => !(p.pct > 0 || p.nat.length || p.rar.length || p.sh);
// Todas las criaturas del jugador (equipo, PC y almacén) que cumplen un perfil
const allMons = () => [...S.team, ...S.pc, ...(S.hold || [])];
const matches = p => (p && !profEmpty(p) ? allMons().filter(m => matchMon(m, p)) : []);

// Rol: % de IV de los stats que ese rol necesita (PS siempre cuenta). No es el IV total
function roleIvPct(m) {
  const g = roleGood(m.s), idx = g.length ? [0, ...g] : [0, 1, 2, 3, 4, 5];
  return Math.round(sum(idx.map(i => m.iv[i])) / (idx.length * IV_MAX) * 100);
}

// Aptitud para un papel con los stats reales (nivel, IV, EV y naturaleza): pesos por stat
const FIT = {
  fis: { n: 'Atacante físico', ico: '🗡', w: [0.3, 1, 0, 0, 0, 0.6] },
  esp: { n: 'Atacante especial', ico: '🔮', w: [0.3, 0, 0, 1, 0, 0.6] },
  tank: { n: 'Tanque', ico: '🛡', w: [1, 0, 0.8, 0, 0.8, 0] },
};
const fitScore = (m, k) => Math.round(sum(calcStats(m).map((v, i) => v * FIT[k].w[i])));
