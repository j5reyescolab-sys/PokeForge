// Comprobar y migrar una partida (al cargar y al importar). Nunca confía en lo que llega:
// lo que no tiene forma válida se corrige o se descarta. S.v = versión del formato (SAVE_VER)
const SAVE_VER = 2;

const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const clampN = (x, lo, hi, def) => (Number.isFinite(+x) ? Math.min(hi, Math.max(lo, +x)) : def);
const intN = (x, lo, hi, def) => Math.round(clampN(x, lo, hi, def));
const nums = (a, n, lo, hi) => Array.from({ length: n }, (_, i) => intN(a?.[i], lo, hi, 0));

// Una criatura válida o null
function cleanMon(m) {
  if (!isObj(m) || !SPECIES[+m.s] || !(+m.s > 0)) return null;
  const lv = intN(m.lv, 1, 100, 5);
  const c = { u: intN(m.u, 1, 1e12, 0), s: +m.s, lv, xp: clampN(m.xp, 0, 1e7, lv ** 3),
    iv: nums(m.iv, 6, 0, 31), ev: nums(m.ev, 6, 0, 252), nat: intN(m.nat, 0, 24, 0), sh: !!m.sh };
  if (m.lk) c.lk = true;
  if (m.xs) c.xs = true;
  if (Array.isArray(m.mv)) { // movimientos elegidos (ids válidos, máx. 4)
    const mv = m.mv.filter(id => Number.isInteger(id) && MOVES[id]).slice(0, 4);
    if (mv.length) c.mv = mv;
  }
  if (m.evT === 'rol' || [0, 1, 2, 3, 4, 5].includes(m.evT)) c.evT = m.evT; // entrenamiento EV
  return c;
}

// JSON (texto) -> partida lista para usar. Lanza un Error si no es una partida de PokeForge
function parseSave(json) {
  const d = JSON.parse(json);
  const ok = isObj(d) && Array.isArray(d.team) && Array.isArray(d.pc);
  if (!ok) throw new Error('No es una partida');
  return migrate(d);
}

function migrate(d) {
  const def = newState(), s = Object.assign(def, d);
  s.farm = Object.assign(newState().farm, isObj(d.farm) ? d.farm : {});
  s.farm.inv = Object.assign(newState().farm.inv, isObj(s.farm.inv) ? s.farm.inv : {});
  ['tier', 'used'].forEach(k => { if (!isObj(s.farm[k])) s.farm[k] = {}; });
  ['dex', 'dexS', 'hp', 'teams', 'won', 'perf'].forEach(k => { if (!isObj(s[k])) s[k] = {}; });
  if (!isObj(s.tut)) s.tut = null;
  const tr = isObj(d.tr) ? d.tr : {}, lk = isObj(tr.look) ? tr.look : {};
  s.tr = { xp: clampN(tr.xp, 0, 1e9, 0), look: {} };
  Object.keys(lk).forEach(k => { s.tr.look[k] = intN(lk[k], 0, 9, 0); });
  s.pal = intN(d.pal, 0, 1e9, 0);
  s.xsN = intN(d.xsN, 0, 1000, 0); s.xsPool = clampN(d.xsPool, 0, 1e12, 0);
  const fg = isObj(d.fg) ? d.fg : {};
  const prof = (Array.isArray(fg.prof) ? fg.prof : []).filter(isObj).slice(0, FG_MAX_PROF).map(cleanProf);
  s.fg = { prof, act: intN(fg.act, -1, prof.length - 1, -1), lock: fg.lock !== false,
    stop: !!fg.stop, queue: fg.queue !== false };
  s.mz = nums(s.mz, 3, 0, ZONES.length - 1);
  s.done = [0, 1, 2].map(i => !!(Array.isArray(d.done) && d.done[i]));
  Object.assign(s, {
    gold: clampN(s.gold, 0, 1e15, 0), cry: intN(s.cry, 0, 1e12, 0),
    forgeLv: intN(s.forgeLv, 1, FORGE_MAX, 1), forgePaid: intN(s.forgePaid, 0, FORGE_PARTS, 0),
    zone: intN(s.zone, 0, ZONES.length - 1, 0), maxZone: intN(s.maxZone, 0, ZONES.length - 1, 0),
    wave: intN(s.wave, 1, 10, 1), mode: intN(s.mode, 0, 2, 0), teamNo: intN(s.teamNo, 1, 5, 1),
    autoMin: intN(s.autoMin, 0, 100, 60), speed: s.speed === 3 ? 3 : 1,
    last: clampN(s.last, 0, 1e15, 0), dayWin: String(s.dayWin || '').slice(0, 10),
    name: String(s.name || '').replace(/[<>&"']/g, '').slice(0, 14), auto: !!s.auto,
  });
  if (!isObj(s.forgeUp) || !Number.isFinite(+s.forgeUp.end)) s.forgeUp = null;
  cleanMons(s);
  s.v = SAVE_VER;
  return s;
}

// Equipo y PC: sin criaturas rotas ni ids repetidos; uid siempre por encima del mayor id
function cleanMons(s) {
  const seen = new Set();
  let top = 0;
  const fix = list => (Array.isArray(list) ? list : []).map(cleanMon).filter(m => {
    if (!m) return false;
    if (!m.u || seen.has(m.u)) m.u = 0; // se le da id nuevo abajo
    else { seen.add(m.u); top = Math.max(top, m.u); }
    return true;
  });
  s.team = fix(s.team); s.pc = fix(s.pc);
  s.hcap = intN(s.hcap, 0, HOLD_CAPS.length - 1, 0);
  s.hold = fix(s.hold).slice(0, HOLD_CAPS[HOLD_CAPS.length - 1]); // criaturas acumuladas (forge/hold.js)
  s.uid = Math.max(intN(s.uid, 1, 1e12, 1), top + 1);
  s.team.concat(s.pc, s.hold).forEach(m => { if (!m.u) m.u = s.uid++; });
  if (s.team.length > TEAM_MAX) s.pc.push(...s.team.splice(TEAM_MAX));
  if (!s.team.length && s.pc.length) s.team.push(s.pc.shift());
}
