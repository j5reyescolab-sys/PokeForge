// Granja: 5 jefes de farmeo (uno por tipo), cada uno con 3 oleadas. Se combate con el equipo
// elegido (1-5, los 6 seguidos, la vida se arrastra entre oleadas). Cada jefe da FARM_TICKETS
// tickets al día; cada victoria sube su nivel (tier) y con él los rivales y la recompensa.
// S.farm = {inv:{candy,mint}, tier:{jefe: n}, used:{jefe: tickets gastados hoy}, day:'AAAA-MM-DD'}
const FARM_TICKETS = 2;
// waves = nº de rivales de cada una de las 3 oleadas; lvMul = fuerza; strong = elige a los más fuertes
// El ORDEN de las claves es el orden en pantalla: oro, caramelos, diamantes, menta
const FARM = {
  gold:  { ico: '⛰️', n: 'Jefe oro',         type: 'tierra',    unit: 'Oro',           base: 500,
           waves: [2, 2, 2], lvMul: 1.1 },
  candy: { ico: '🍬', n: 'Jefe caramelo',    type: 'normal',    unit: 'Caramelo raro', base: 2,
           waves: [1, 1, 1], lvMul: 1.3, strong: true },
  gems:  { ico: '🔮', n: 'Jefe cristal',     type: 'psiquico',  unit: 'Diamantes',     base: 8,
           waves: [5, 5, 5], lvMul: 0.9 },
  mint:  { ico: '🪽', n: 'Jefe naturalezas', type: 'volador',   unit: 'Menta',         base: 1,
           waves: [3, 4, 5], lvMul: 0.95 },
};
const FARM_KEYS = Object.keys(FARM);
const FARM_WAVES = 3;
let FARMRUN = null; // combate en curso: {k, waves:[[[especie, nivel]…]…], wave, iv, hp}

// Datos de granja con valores por defecto y reinicio diario de tickets
function FD() {
  const f = S.farm;
  f.inv = f.inv || { candy: 0, mint: 0 };
  f.tier = f.tier || {}; f.used = f.used || {};
  const today = new Date().toLocaleDateString('sv');
  if (f.day !== today) { f.day = today; f.used = {}; }
  return f;
}
const farmTier = k => FD().tier[k] || 1;
const farmTickets = k => Math.max(0, FARM_TICKETS - (FD().used[k] || 0));

// Recompensa de una victoria al nivel de jefe actual (crece un 50 % del base por nivel)
const farmReward = k => Math.ceil(FARM[k].base * (1 + (farmTier(k) - 1) * 0.5));

// Rivales del jefe: especies del tipo (formas base, evolucionadas por nivel); las 3 oleadas
// van un poco más fuertes cada una (x0.95, x1, x1.05)
// Especies base (cabeza de línea) del tipo del jefe; las 3 más fuertes si el jefe es "strong"
function farmPool(type) {
  const pool = SPECIES.map((_, i) => i)
    .filter(i => i && SPECIES[i].t.includes(type) && lineRoot(i) === i);
  return pool.length ? pool : [1];
}
const farmTop = pool => pool.slice().sort((a, b) => sum(SPECIES[b].b) - sum(SPECIES[a].b)).slice(0, 3);

function farmSpec(k) {
  const p = FARM[k], t = farmTier(k);
  const avg = sum(S.team.map(m => m.lv)) / Math.max(1, S.team.length);
  const lv = Math.max(5, Math.round(avg * (0.85 + 0.08 * t) * p.lvMul));
  const pool = farmPool(p.type), top = farmTop(pool);
  const waves = p.waves.map((n, w) => {
    const l = Math.max(5, Math.round(lv * [0.95, 1, 1.05][w]));
    return Array.from({ length: n }, () => [p.strong ? top[rnd(0, top.length - 1)] : pickSpecies(pool), l]);
  });
  return { waves, lv, iv: Math.min(25, 8 + t) };
}

// Barra del modo granja (abajo) con la oleada actual
function farmBar() {
  const k = FARMRUN.k;
  $('#farmbar').innerHTML = `🌾 <b>MODO GRANJA</b> · ${FARM[k].n} · Oleada ${FARMRUN.wave + 1}/${FARM_WAVES}
    <button class="sec" id="fexit">Abandonar</button>`;
  $('#fexit').onclick = () => { farmEnd(); toast('Abandonaste el combate. Ticket perdido.'); };
}

// Gasta 1 ticket y lanza el combate de granja con el equipo activo
function farmFight(k) {
  if (!S.team.length) return;
  if (!$('#modal').hidden) return toast('Termina primero lo que tienes pendiente');
  if (FARMRUN) return toast('Ya estás en un combate de granja');
  if (farmTickets(k) < 1) return toast('Sin tickets hoy. Vuelve mañana');
  FD().used[k] = (FD().used[k] || 0) + 1;
  FARMRUN = Object.assign({ k, wave: 0, hp: null }, farmSpec(k));
  save();
  // Modo granja: el combate normal queda en OFF (hasta que vuelvas a Combate), se ve el
  // combate del jefe con su barra de modo y la pestaña Granja sigue marcada
  screen('game');
  document.body.classList.add('farmmode');
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.s === 'farm'));
  farmBar();
  startWave();
}

// Rival(es) de la oleada actual
const farmFoes = () =>
  FARMRUN.waves[FARMRUN.wave].map(([s, l]) => makeMon(s, l, { minIv: FARMRUN.iv, shiny: 0 }));

// Oleada ganada: pasa a la siguiente arrastrando la vida del equipo. true si era la última
function farmNextWave() {
  if (FARMRUN.wave >= FARM_WAVES - 1) return true;
  FARMRUN.hp = B.al.map(f => f.hp);
  FARMRUN.wave++;
  farmBar();
  startWave();
  return false;
}

// Fin del combate de granja: vuelve a la pantalla Granja con el combate normal en OFF
function farmEnd() {
  FARMRUN = null; B = null;
  document.body.classList.remove('farmmode');
  save(); renderTop(); renderTeam();
  screen('farm');
}

function farmWin(k) {
  const n = farmReward(k), p = FARM[k];
  if (k === 'gold') S.gold += n; else if (k === 'gems') S.cry += n; else FD().inv[k] += n;
  FD().tier[k] = farmTier(k) + 1;
  toast(`¡${p.n} vencido! +${n} ${p.unit} ${p.ico}`);
}

// --- Objetos ---
function useCandy(m) {
  if (FD().inv.candy < 1) return toast('No te quedan caramelos');
  if (m.lv >= 100) return toast('Ya está al nivel máximo');
  FD().inv.candy--;
  gainXp(m, (m.lv + 1) ** 3 - m.xp); // justo para subir 1 nivel
  save(); return true;
}

function useMint(m, nat) {
  if (FD().inv.mint < 1) return toast('No te quedan mentas');
  if (m.nat === nat) return toast('Ya tiene esa naturaleza');
  FD().inv.mint--; m.nat = nat; save(); return true;
}

