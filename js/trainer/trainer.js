// Entrenador y compañero (sin DOM). S.tr = {xp, look: {piezas del avatar}}; S.pal = uid del
// compañero (0 = el líder del equipo). Dibujo en trainer/avatar.js; pantalla en trainer-ui.js
const TR_LV_MAX = 100;
const TR_XP = { ko: 1, boss: 25, route: 60 }; // EXP de entrenador: por KO, jefe y ruta nueva
// Nivel n necesita 12·(n−1)^2 EXP en total (Nv.10 ≈ 1 000 KO; Nv.50 ≈ 29 000)
const trLvOf = xp => Math.min(TR_LV_MAX, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 12)));
const trXpAt = lv => 12 * (lv - 1) ** 2;
const RANKS = [ // [nivel mínimo, nombre, icono]
  [1, 'Novato', '🌱'], [5, 'Aprendiz', '📘'], [12, 'Explorador', '🧭'], [22, 'Domador', '🎯'],
  [35, 'Veterano', '🛡'], [50, 'Experto', '⭐'], [70, 'Maestro', '👑'], [90, 'Leyenda', '🌟'],
];
const trRank = lv => RANKS.filter(r => lv >= r[0]).pop();

// Piezas del avatar: cada opción [nombre, color/forma, nivel de entrenador para desbloquearla]
const LOOK = {
  skin: { n: 'Piel', o: [['Clara', '#f6d2b0', 1], ['Media', '#d9a57a', 1], ['Morena', '#a8714a', 1],
    ['Oscura', '#6e4429', 1]] },
  hair: { n: 'Pelo', o: [['Corto', 0, 1], ['Largo', 1, 1], ['Erizo', 2, 1], ['Coleta', 3, 8]] },
  hcol: { n: 'Color de pelo', o: [['Castaño', '#5a3a22', 1], ['Negro', '#222', 1],
    ['Rubio', '#e8c25a', 1], ['Pelirrojo', '#c0532a', 1], ['Azul', '#3a6ad0', 15],
    ['Plata', '#d8dde8', 30]] },
  top: { n: 'Ropa', o: [['Roja', '#d03a3a', 1], ['Azul', '#2f62c8', 1], ['Verde', '#2f9a4a', 1],
    ['Negra', '#2a2a33', 5], ['Morada', '#7a3ac0', 10], ['Dorada', '#d8a822', 50]] },
  hat: { n: 'Gorro', o: [['Sin gorro', 0, 1], ['Gorra', 1, 1], ['Gorro de lana', 2, 12],
    ['Corona', 3, 70]] },
  acc: { n: 'Accesorio', o: [['Nada', 0, 1], ['Mochila', 1, 3], ['Bufanda', 2, 20],
    ['Capa', 3, 35]] },
};
const lookOk = (k, i) => LOOK[k].o[i] && trLv() >= LOOK[k].o[i][2];

function trState() {
  if (!S.tr || typeof S.tr !== 'object') S.tr = { xp: 0, look: {} };
  S.tr.look = S.tr.look || {};
  return S.tr;
}
const trLv = () => trLvOf(trState().xp);

// EXP de entrenador. Devuelve true si sube de nivel (para celebrarlo)
function gainTrXp(k, n = 1) {
  const t = trState(), lv = trLvOf(t.xp);
  t.xp += (TR_XP[k] || 0) * n;
  return trLvOf(t.xp) > lv;
}

// Compañero: el elegido si sigue siendo tuyo; si no, el líder del equipo
const pal = () => owned().find(m => m.u === S.pal) || S.team[0] || null;
function setPal(u) {
  if (!owned().some(m => m.u === u)) return false;
  S.pal = u;
  return true;
}

// Bonificación pasiva según el TIPO principal del compañero (no la especie: cualquier bicho de
// ese tipo vale) y su nivel: 3 % + 7 % × nivel/100 (máx. 10 %). Ninguna afecta a la dificultad
// de los jefes salvo «Fuerza» (+daño), igual de pequeña.
const PAL_BONUS = {
  xp: { n: 'Mentor', ico: '📘', d: 'EXP del equipo', t: ['psiquico', 'hada', 'normal'] },
  gold: { n: 'Tesorero', ico: '💰', d: 'oro', t: ['acero', 'roca', 'tierra'] },
  heal: { n: 'Sanador', ico: '💚', d: 'curación entre oleadas', t: ['agua', 'planta', 'hielo'] },
  drop: { n: 'Rastreador', ico: '🍬', d: 'prob. de objetos', t: ['bicho', 'veneno', 'siniestro'] },
  atk: { n: 'Fuerza', ico: '💥', d: 'Atq y AtE del equipo', t: ['fuego', 'lucha', 'dragon'] },
  gem: { n: 'Buscagemas', ico: '💎', d: 'prob. de 💎 extra por KO', t: ['electrico', 'volador', 'fantasma'] },
};
const palKind = m => m && Object.keys(PAL_BONUS).find(k => PAL_BONUS[k].t.includes(SPECIES[m.s].t[0]));
const palPct = m => (m ? 3 + 7 * m.lv / 100 : 0);
// Multiplicador (1 + %) si el compañero da ese bono; 1 si no
function palMul(k) {
  const m = pal();
  return palKind(m) === k ? 1 + palPct(m) / 100 : 1;
}

// «Fuerza»: sube Atq y AtE de los luchadores aliados (copia de sus stats, solo en combate)
function palBoost(fighters) {
  const k = palMul('atk');
  if (k > 1) fighters.forEach(f => { f.st = f.st.map((v, i) => (i === 1 || i === 3 ? Math.round(v * k) : v)); });
}
