// Combate automático por oleadas (10 por zona, la 10ª es jefe)
let B = null;

// Efectividad, daño y movimientos: battle/attack.js. stg = etapas de stats (solo en esta oleada)
function fighter(m) {
  const st = stats(m);
  return { m, st, hp: st[0], stg: [0, 0, 0, 0, 0, 0] };
}

function waveFoes() {
  if (FARMRUN) return farmFoes(); // jefe de la granja
  const z = ZONES[S.zone], md = MODES[S.mode];
  const up = l => Math.min(100, Math.round(l * md.lv)); // modos difíciles: rivales de más nivel
  if (S.wave === 10) {
    return z.boss.team.map(([s, l]) => makeMon(s, up(l), { minIv: Math.max(BOSS_MIN_IV, md.iv), shiny: 0 }));
  }
  const n = S.wave > 6 && !z.solo ? 2 : 1, foes = [];
  for (let i = 0; i < n; i++) {
    const t = (S.wave - 1) / 8;
    const lv = Math.round(z.lv[0] + (z.lv[1] - z.lv[0]) * t) + rnd(-1, 0);
    const L = up(Math.max(2, lv));
    const s = encPick(S.zone, S.wave); // data/encounters.js
    foes.push(makeMon(s, L, { minIv: md.iv, shiny: 0 }));
  }
  return foes;
}

// Vida entre oleadas: nadie se revive hasta vencer a la 10 (jefe), caer todo el equipo o
// cambiar de ruta. S.hp = {uid: vida}; sin entrada = vida completa (recién llegado al equipo)
function keepHp() {
  if (!B || FARMRUN) return;
  S.hp = S.hp || {};
  B.al.forEach(f => { S.hp[f.m.u] = f.hp; });
}

// fresh = true: revive a todos (empieza de cero)
function startWave(fresh) {
  if (S.wave === 10 && isAfk()) S.wave = 1; // AFK nunca empieza el combate de jefe
  if (!FARMRUN && S.mode && !S.team.some(modeOk)) { // el equipo ya no vale para este modo
    S.mode = 0; toast('Ninguna criatura del equipo vale para ese modo: vuelves al Normal');
  }
  if (!FARMRUN) { if (fresh) S.hp = {}; else keepHp(); }
  const foes = waveFoes();
  S.uid -= foes.length; // los rivales no consumen ids
  foes.forEach(f => { if (!S.dex[f.s]) S.dex[f.s] = 1; });
  B = { al: S.team.map(fighter), en: foes.map(fighter), ai: 0, ei: 0, t0: 0 };
  palBoost(B.al); // bono «Fuerza» del compañero (trainer/trainer.js)
  if (!FARMRUN && S.hp) {
    B.al.forEach(f => { const h = S.hp[f.m.u]; if (h !== undefined) f.hp = Math.min(h, f.st[0]); });
    save();
  }
  B.al.forEach(f => { f.off = !modeOk(f.m); if (f.off) f.hp = 0; }); // no válidas en este modo: fuera
  if (FARMRUN && FARMRUN.hp) { // granja: la vida se arrastra de una oleada a la siguiente
    B.al.forEach((f, i) => { f.hp = FARMRUN.hp[i] ?? f.hp; });
    B.ai = Math.max(0, B.al.findIndex(f => f.hp > 0));
    FARMRUN.hp = null;
  } else if (!FARMRUN) B.ai = Math.max(0, bestAlly(B.en[0])); // al empezar: el mejor contra el 1.º rival
  const boss = !FARMRUN && S.wave === 10;
  if (boss) bossSetup(B.en, S.zone, S.mode); // battle/bosses.js
  renderBattle();
  enterZone(); walkIn('en'); banner();
  if (boss) showVs(); // battle/vs.js: pausa las oleadas hasta acabar la presentación
}

// Ritmo del combate (ver gameSpeed en util.js): cada turno pega uno, luego el otro; tras caer un
// rival hay una pausa antes de que entre el siguiente, y otra al cambiar de oleada
let tickBusy = false;
const pace = ms => ms / gameSpeed();

function tick() {
  if (!B || !S.team.length || Date.now() < B.t0 || tickBusy) return; // aún caminando o resolviendo
  if (FARMRUN) return farmTick(); // granja: todo el equipo pelea a la vez
  const bb = B, a = B.al[B.ai], e = B.en[B.ei];
  const aFirst = battleStat(a, 5) >= battleStat(e, 5); // con las etapas de Vel
  const order = aFirst ? [[a, e, 'en'], [e, a, 'al']] : [[e, a, 'al'], [a, e, 'en']];
  tickBusy = true;
  const hit = ([x, y, target]) => {
    if (B !== bb || x.hp <= 0 || y.hp <= 0) return;
    const from = target === 'en' ? 'al' : 'en';
    if (target === 'en') y.lastBy = x; // quién golpeó último al rival (EXP del que mata)
    showMove(from, target, x, y, useMove(x, y)); // battle-ui.js
    bossReact(y).forEach(k => bossShout(target, y, k)); // rasgos del jefe (bosses.js / vs.js)
  };
  hit(order[0]);
  setTimeout(() => hit(order[1]), pace(TICK * 0.45));
  setTimeout(() => resolveTurn(bb, a, e), pace(TICK * 0.45 + 450));
}

// Tras los dos golpes: ¿cayó alguien? Pausa breve y siguiente rival / siguiente aliado / fin de oleada
function resolveTurn(bb, a, e) {
  if (B !== bb) { tickBusy = false; return; }
  const last = e.hp <= 0 && B.ei + 1 >= B.en.length, wiped = a.hp <= 0 && bestAlly(B.en[B.ei]) < 0;
  const fadeEn = e.hp <= 0 ? $('#en') : null;
  const fade = el => el && (el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: pace(350), fill: 'forwards' }).id = 'fade');
  fade(fadeEn);
  if (a.hp <= 0) fade($('#al')); // nuestro bicho caído se desvanece
  const go = () => {
    tickBusy = false;
    if (B !== bb) return;
    let next = false;
    if (e.hp <= 0) {
      rewardKo(e);
      if (++B.ei >= B.en.length) return endWave(true);
      next = true;
      if (a.hp > 0) B.ai = bestAlly(B.en[B.ei]); // rival nuevo: sale quien mejor le encaja
    }
    if (a.hp <= 0) {
      B.ai = bestAlly(B.en[B.ei]); // cae uno: entra el más adecuado contra el rival actual
      if (B.ai < 0) return endWave(false);
    }
    renderBattle();
    if (next) walkIn('en'); // el siguiente rival entra caminando
    if (a.hp <= 0) $('#al')?.animate([{ opacity: 0 }, { opacity: 1 }], pace(350)); // entra el relevo
  };
  const wait = last || wiped ? 900 : e.hp <= 0 || a.hp <= 0 ? 450 : 0;
  if (wait) { tickBusy = true; setTimeout(go, pace(wait)); } else go();
}

// El jugador elige quién pelea (toque en la barra superior); solo si sigue vivo
function switchTo(i) {
  if (!B || FARMRUN || !B.al[i] || B.al[i].hp <= 0 || i === B.ai) return;
  B.ai = i;
  renderBattle();
}

// Rival derrotado: EXP al equipo (también a los caídos) y al PC si son de su familia; EVs solo
// a los vivos; oro al jugador
function rewardKo(e) {
  const sp = SPECIES[e.m.s];
  const xp = sum(sp.b) * e.m.lv / 28 * XP_RATE * palMul('xp'); // bonos del compañero: trainer.js
  const root = lineRoot(e.m.s);
  // quién dio el golpe final (e.lastBy, ver tick); si no consta, el que está peleando
  const kill = B.al.indexOf(e.lastBy) >= 0 ? B.al.indexOf(e.lastBy) : B.ai;
  B.al.forEach((f, i) => { // reparto: battle/xpshare.js (todos suben; el que mata, más)
    if (f.off) return;
    const k = xpMul(i === kill, lineRoot(f.m.s) === root);
    gainXp(f.m, xp * k);
    if (i === kill) floatXp(xp * k);
    if (f.hp > 0) gainEv(f.m, sp.ev);
  });
  if (!FARMRUN) xsAdd(xp); // reserva de la bolita roja
  // los guardados en el PC de la misma familia también suben
  S.pc.forEach(m => { if (lineRoot(m.s) === root) gainXp(m, xp * SAME_XP); });
  S.gold += Math.round((2 + e.m.lv) * palMul('gold'));
  S.cry += 1 + (Math.random() < palMul('gem') - 1); // cada bicho derrotado da 1 💎 para forjar
  if (gainTrXp('ko')) trLevelUp(); // EXP de entrenador (trainer-ui.js celebra la subida)
  if (!FARMRUN) { dropCandy(e); dropEvItem(); }
}

// Modo AFK = forja Auto en ON, otra pestaña o juego en segundo plano. Solo farmea (EXP, 💎, oro,
// criaturas): nunca llega al jefe, así que no da medallas ni avanza zona. El jefe es manual
const isAfk = () => !FARMRUN && (S.auto || document.hidden || document.body.classList.contains('away'));

function endWave(win) {
  if (FARMRUN) { // fin del combate de granja: recompensa y vuelta a las oleadas normales
    const k = FARMRUN.k;
    if (win && !farmNextWave()) return; // pasa a la siguiente oleada
    if (win) farmWin(k); else toast('El jefe de la granja te ha vencido. El ticket se pierde.');
    return farmEnd();
  }
  const boss = S.wave === 10;
  if (boss && isAfk()) { // AFK no combate al jefe: vuelta a la oleada 1 sin recompensas de progresión
    S.wave = 1; save(); renderTop(); renderTeam();
    return startWave(true);
  }
  if (win) {
    const xs = xsTick(); // la bolita roja cobra su extra cada XS_EVERY oleadas
    if (xs) logLine(`🔴 ${SPECIES[xs.m.s].n} (bolita roja): +${Math.round(xs.xp)} EXP extra`, 'up');
    if (boss) { // recompensas en battle/rewards.js; perfecta = nadie del equipo ha caído
      const perf = B.al.every(f => f.off || f.hp > 0);
      bossReward(perf).forEach(t => logLine(t, 'ok'));
      renderWho(); trAnim('cheer'); // el entrenador lo celebra (trainer-ui.js)
      bossBeaten(); S.wave = 1;
    } else {
      healTeam(WAVE_HEAL * palMul('heal')); waveReward(); S.wave++;
      if (S.wave === 10 && isAfk()) { // en AFK se repiten las oleadas 1-9 (farmeo, sin jefe)
        S.wave = 1;
        logLine('🌾 AFK: farmeando oleadas (el jefe y las medallas son manuales)', 'up');
      }
    }
  } else {
    if (boss && !document.body.classList.contains('away')) toast('El jefe te ha vencido. ¡Mejora tu equipo!');
    S.wave = 1;
  }
  save(); renderTop(); renderTeam();
  startWave(boss || !win); // solo se revive al vencer al jefe o al caer todo el equipo
}

// Tras vencer una oleada los vivos recuperan una parte de su vida (los caídos siguen caídos)
function healTeam(p) {
  B.al.forEach(f => { if (f.hp > 0) f.hp = Math.min(f.st[0], f.hp + Math.ceil(f.st[0] * p)); });
}

function bossBeaten() {
  if (!document.body.classList.contains('away')) toast(`¡Has vencido a ${ZONES[S.zone].boss.n}!`);
  const last = ZONES.length - 1;
  if (S.zone === last && !S.done[S.mode]) {
    S.done[S.mode] = true;
    if (S.mode < MODES.length - 1 && !legendsLeft()) toast(`¡Modo ${MODES[S.mode + 1].n} desbloqueado!`);
  }
  if (S.repeat) return; // modo Repetir: te quedas en esta zona
  if (S.zone === modeMax() && modeMax() < last) {
    S.mz[S.mode]++; S.zone++; S.maxZone = Math.max(S.maxZone, S.mz[S.mode]);
    toast(`Nueva zona: ${ZONES[S.zone].n}`);
    if ($('nav .on')?.dataset.s === 'map') screen('map'); // repinta sin sacarte de la pantalla
  }
}
