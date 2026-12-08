// Estado de la partida (S) y guardado en localStorage
let S;

function newState() {
  return {
    v: SAVE_VER, expAt: 0, // versión del formato (core/migrate.js); última vez que se exportó
    mode: 0, mz: [0, 0, 0], done: [false, false, false], // modos de aventura (battle/modes.js)
    gold: 0, cry: 0, forgeLv: 1, forgeUp: null, forgePaid: 0, // forgePaid = aportaciones pagadas de la mejora actual
     // forgeUp {end: ms} = mejora en curso
     zone: 0, maxZone: 0, wave: 1,
    team: [], pc: [], dex: {}, dexS: {}, uid: 1, teamNo: 1, teams: {},
    farm: { inv: { candy: 0, mint: 0 }, tier: {}, used: {}, day: '' },
    auto: false, autoMin: 60, last: 0,
    name: '', // nombre del entrenador (se elige una sola vez)
    tut: null, // avisos del tutorial ya vistos {id: true}; all = saltado (ver screens/tutorial-auto.js)
    tipTeam: false, // ya se avisó de cómo añadir bichos al equipo
    repeat: false, // modo Repetir de la zona actual (no avanza al vencer al jefe)
    hp: {}, // vida arrastrada entre oleadas {uid: vida} (ver keepHp en battle.js)
    // recompensas únicas (battle/rewards.js): {'modo:zona': 1} ruta completada / ruta perfecta;
    // dayWin = día de la última «primera victoria del día»
    won: {}, perf: {}, dayWin: '',
    xsN: 0, xsPool: 0, // bolita roja: oleadas desde su último extra y reserva de EXP (battle/xpshare.js)
    tr: { xp: 0, look: {} }, pal: 0, // entrenador (EXP, avatar) y uid del compañero (trainer/)
    // forja avanzada: perfiles de búsqueda (forge/filters.js), el activo, opciones y el almacén
    // de criaturas acumuladas (forge/hold.js, capacidad progresiva S.hcap, forge/hold.js)
    fg: { prof: [], act: -1, lock: true, stop: false, queue: true }, hold: [], hcap: 0,
  };
}

// BROKEN: el arranque falló; no se guarda nada para no pisar la partida (core/backup.js)
let BROKEN = false;
let saveErr = false;
function save() {
  if (BROKEN || !S) return;
  S.last = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); saveErr = false; } catch (e) {
    if (!saveErr) toast('⚠ No se pudo guardar (almacenamiento lleno o bloqueado)');
    saveErr = true;
  }
}

// Carga la partida (comprobada y migrada, core/migrate.js). Si está rota, usa la copia de
// seguridad. LOADED = 'main' | 'bak' | 'new'
let LOADED = 'new';
function load() {
  const main = localStorage.getItem(SAVE_KEY), bak = localStorage.getItem(BAK_KEY);
  if (!main) return null; // sin partida (o borrada a propósito): nueva
  try { const s = parseSave(main); LOADED = 'main'; return s; } catch (e) { console.error(e); }
  localStorage.setItem(SAVE_KEY + '_rota', main); // la dañada no se pierde
  if (bak) {
    try { const s = parseSave(bak); LOADED = 'bak'; return s; } catch (e) { console.error(e); }
  }
  throw new Error('La partida guardada está dañada'); // → pantalla de recuperación
}

// Código base64 para pasar la partida entre dispositivos
function exportCode() {
  S.expAt = Date.now(); save();
  return btoa(unescape(encodeURIComponent(JSON.stringify(S))));
}

// Lanza un Error si el código no es una partida válida (y entonces no cambia nada)
function importCode(code) {
  const json = decodeURIComponent(escape(atob(code.trim())));
  const s = parseSave(json);
  save(); // la actual se guarda aparte («Volver a la partida anterior» en Ajustes)
  localStorage.setItem(PREV_KEY, localStorage.getItem(SAVE_KEY) || '');
  S = s;
  save();
}

function wipeSave() {
  localStorage.removeItem(SAVE_KEY);
}
