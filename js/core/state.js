// Estado de la partida (S) y guardado en localStorage
let S;

function newState() {
  return {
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
  };
}

function save() {
  S.last = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}

function load() {
  try {
    const d = localStorage.getItem(SAVE_KEY);
    if (d) return Object.assign(newState(), JSON.parse(d));
  } catch (e) {}
  return null;
}

// Código base64 para pasar la partida entre dispositivos
function exportCode() {
  return btoa(unescape(encodeURIComponent(JSON.stringify(S))));
}

function importCode(code) {
  const json = decodeURIComponent(escape(atob(code.trim())));
  S = Object.assign(newState(), JSON.parse(json));
  save();
}

function wipeSave() {
  localStorage.removeItem(SAVE_KEY);
}
