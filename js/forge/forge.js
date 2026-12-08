// Forja: crear criaturas con 💎, mejorar la forja, guardar o liberar

const forgeCost = () => Math.ceil(FORGE_COST[S.forgeLv - 1] / FORGE_PARTS); // una aportación
// Zona necesaria para mejorar desde el nivel actual; nivel más alto permitido según tu progreso
const forgeReq = (lv = S.forgeLv) => FORGE_REQ[lv - 1];
const forgeAllowed = () => 1 + FORGE_REQ.filter(z => S.maxZone >= z).length;
const forgeMaxed = () => S.forgeLv >= FORGE_MAX;

// Especies que puede dar la forja según el progreso
// Raras de zona (`rare` en zones.js): salen con FORGE_RARE en cada forja, solo de zonas desbloqueadas
function forgeRares() {
  return [...new Set(ZONES.slice(0, S.maxZone + 1).flatMap(z => z.rare || []))];
}
function forgePick() {
  const r = forgeRares(), fs = forgeStats(S.forgeLv);
  return r.length && Math.random() < FORGE_RARE ? r[rnd(0, r.length - 1)] : pickSpecies(forgePool(), fs.rarExp, s => (S.dex[s] === 2 ? 1 : fs.newBoost));
}

function forgePool() {
  const zones = ZONES.slice(0, S.maxZone + 1);
  const pool = [...new Set(zones.flatMap(z => z.pool))];
  if (S.forgeLv >= FORGE_STARTERS) pool.push(...STARTERS); // forja alta: iniciales
  return pool;
}

// Nace cerca del nivel de tu equipo (no del de la zona), así subir de nivel cuesta tiempo
function forgeLevel() {
  const avg = S.team.length ? sum(S.team.map(m => m.lv)) / S.team.length : 5;
  const f = FORGE_LV[0] + Math.random() * (FORGE_LV[1] - FORGE_LV[0]);
  return Math.max(2, Math.round(avg * f));
}

function forge() {
  if (!$('#modal').hidden) return; // hay una criatura pendiente de decidir
  if (FARMRUN) return; // modo granja: la forja (también la automática) está en OFF
  if (forgeBlocked()) return; // 10 pendientes de decidir (forge/hold.js)
  if (S.cry < 1) {
    if (!S.auto) logLine('Sin cristales 💎: gana combates para conseguir más', 'no');
    return;
  }
  S.cry--;
  const lv = forgeLevel();
  const s = forgePick();
  const minIv = forgeStats(S.forgeLv).minIv;
  const shiny = forgeStats(S.forgeLv).shiny / 100;
  const m = makeMon(s, lv, { minIv, shiny, smart: true });
  boostIv(m, minIv);
  markDex(m);
  renderTop();
  if (searchRoute(m)) { save(); return; } // búsqueda activa (forge/search.js)
  const v = smartCheck(m); // forja inteligente (forge/smart.js): ¿mejora a tu mejor según su rol?
  if (!v.cand) { releaseOrHold(m, 'no mejora tus IV de rol'); save(); return; } // sin captura; la forja sigue
  if (S.auto) autoDecide(m);
  else if (countSp(m.s) < maxSp(m.s)) autoCapture(m); // con hueco en la línea: se captura sola
  else showForge(m); // línea llena: hay que decidir
  save();
}

// Equilibrio: con la línea YA llena, una forjada con menos IV que tu peor no sirve para nada. En ese
// caso se tiran sus IV hasta FORGE_TRIES veces (se para en cuanto supera a tu peor y, si ninguna
// lo logra, se queda la mejor tirada). No toca shiny, especie ni naturaleza, ni el mínimo de la forja
function boostIv(m, minIv) {
  if (m.sh || countSp(m.s) < maxSp(m.s)) return;
  const w = worstOf(sameLine(m.s));
  if (!w) return;
  for (let i = 1; i < FORGE_TRIES && ivScore(m) <= ivScore(w); i++) {
    const iv = m.iv.map(() => rnd(minIv, IV_MAX));
    if (sum(iv) > ivScore(m)) m.iv = iv;
  }
}

// Línea con hueco: una especie NUEVA entra sola al equipo si hay hueco (así el jugador nuevo ve
// crecer su equipo); si no, va al PC hasta llegar al máximo (maxSp). Solo avisa
function autoCapture(m) {
  const best = sameLine(m.s).sort((a, b) => ivScore(b) - ivScore(a))[0];
  const v = smartCheck(m);
  const cmp = !best ? '¡especie nueva!' : v.cand ? `${smartTxt(v)} vs tu mejor (${ivPct(best)}%)`
    : `▼ no mejora a tu mejor (${ivPct(best)}%)`;
  const where = !best && S.team.length < TEAM_MAX ? 'team' : 'pc';
  keep(m, where);
  if (S.auto) { if (m.sh) toast(`✨ ¡¡SHINY!! ${SPECIES[m.s].n}`); } // Auto: sin cuadros, la forja sigue
  else if (m.sh) showShiny(m, where);
  else if (!best) showNew(m, where);
  // con hueco en la línea: directo al PC, sin cuadro (solo queda la línea del registro)
  const n = `${countSp(m.s)}/${maxSp(m.s)}`;
  logAuto(m, `capturado (${n}) → ${where === 'team' ? 'Equipo' : 'PC'} · ${cmp}`, 'ok');
  if (where === 'pc') teamTip();
}

// Qué da la forja en un nivel: IV mínimo, peso de la rareza (más nivel = salen más raras), bonus a
// especies que aún no tienes y shiny (%; solo mejora al nivel máximo)
function forgeStats(lv) {
  lv = Math.min(lv, FORGE_MAX);
  return { ivPct: FORGE_IV[lv - 1], minIv: Math.ceil(FORGE_IV[lv - 1] * 31 / 100), rarExp: 1.6 - 0.12 * (lv - 1),
    newBoost: 1 + 0.3 * (lv - 1), shiny: SHINY_BASE * (lv >= FORGE_MAX ? SHINY_FORGE_MAX : 1) * 100 };
}

function upgradeForge() {
  if (forgeMaxed() || S.maxZone < forgeReq()) return;
  const c = forgeCost();
  if (S.gold < c) return toast(`Necesitas ${c} oro`);
  if (S.forgeUp) return;
  S.gold -= c; S.forgePaid++;
  if (S.forgePaid >= FORGE_PARTS) {
    S.forgeUp = { end: Date.now() + FORGE_TIME[S.forgeLv - 1] * 1000 };
    toast(`Mejorando la forja… ${fmtT(FORGE_TIME[S.forgeLv - 1])}`);
  }
  save(); renderTop();
}

// Cada segundo (y al cargar, también tras estar offline): acaba la mejora si ya pasó el tiempo
function forgeTick() {
  if (S.forgeLv > forgeAllowed()) S.forgeLv = forgeAllowed(); // la forja sigue tu progreso
  if (S.forgeUp && Date.now() >= S.forgeUp.end) {
    S.forgeUp = null; S.forgeLv++; S.forgePaid = 0;
    save(); toast(`¡Forja nivel ${S.forgeLv}!`);
    if ($('#ftable')) { closeModal(); showUpgrade(); }
  }
  renderForgeBtn();
  if ($('#ftimer') && S.forgeUp) $('#ftimer').textContent = fmtT((S.forgeUp.end - Date.now()) / 1000);
}

function keep(m, where) {
  if (countSp(m.s) >= maxSp(m.s)) {
    logLine(`Máximo ${maxSp(m.s)} de esta línea: libera uno antes`, 'no');
    return false;
  }
  if (where === 'team' && S.team.length < TEAM_MAX) S.team.push(m);
  else S.pc.push(m);
  save(); renderTeam();
  return true;
}

// Liberar da EXP (RELEASE_XP KOs de un rival de su nivel): al mejor (IV) de su MISMA línea que
// conserves, entera; y al equipo: el que pelea, entera, y el de la bolita roja
const releaseXpAmt = m => Math.round(sum(SPECIES[m.s].b) * m.lv / 28 * XP_RATE * RELEASE_XP);
function releaseXp(m) {
  const xp = sum(SPECIES[m.s].b) * m.lv / 28 * XP_RATE * RELEASE_XP;
  const kin = sameLine(m.s).filter(f => f.u !== m.u).sort((a, b) => ivScore(b) - ivScore(a))[0];
  if (kin) gainXp(kin, xp);
  S.team.forEach((f, i) => {
    const own = !B || i === B.ai;
    if (f.u !== m.u && f !== kin && (own || f.xs)) gainXp(f, xp * (own ? 1 : BENCH_XP));
  });
  return Math.round(xp);
}

// Texto de lo que da liberar: oro + EXP
const relText = (m, xp) => `+${sellPrice(m)}💰 +${xp} EXP`;

function release(m) {
  const xp = releaseXp(m);
  toast(`Liberada: ${relText(m, xp)}`);
  S.team = S.team.filter(x => x.u !== m.u);
  S.pc = S.pc.filter(x => x.u !== m.u);
  S.gold += sellPrice(m);
  save(); renderTop(); renderTeam();
}
