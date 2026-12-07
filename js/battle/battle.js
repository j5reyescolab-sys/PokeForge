// Combate automático por oleadas (10 por zona, la 10ª es jefe)
let B = null;

const has = (table, a, d) => (table[a] || '').split(' ').includes(d);

// Multiplicador de un tipo atacante contra los tipos defensores
function eff(atk, defTypes) {
  let x = 1;
  for (const d of defTypes) {
    if (has(IMMUNE, atk, d)) return 0;
    if (has(STRONG, atk, d)) x *= 2;
    if (has(WEAK, atk, d)) x *= 0.5;
  }
  return x;
}

function fighter(m) {
  const st = stats(m);
  return { m, st, hp: st[0] };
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
    const s = pickSpecies(z.pool);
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
  if (!FARMRUN && S.mode && !S.team.some(modeOk)) { // el equipo ya no vale para este modo
    S.mode = 0; toast('Ninguna criatura del equipo vale para ese modo: vuelves al Normal');
  }
  if (!FARMRUN) { if (fresh) S.hp = {}; else keepHp(); }
  const foes = waveFoes();
  S.uid -= foes.length; // los rivales no consumen ids
  foes.forEach(f => { if (!S.dex[f.s]) S.dex[f.s] = 1; });
  B = { al: S.team.map(fighter), en: foes.map(fighter), ai: 0, ei: 0, t0: 0 };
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
  renderBattle();
  enterZone(); walkIn('en'); banner();
}

function damage(a, d) {
  const defT = SPECIES[d.m.s].t;
  let best = SPECIES[a.m.s].t[0], be = 0;
  for (const t of SPECIES[a.m.s].t) {
    const e = eff(t, defT);
    if (e > be) { be = e; best = t; }
  }
  const phys = a.st[1] >= a.st[3];
  const A = phys ? a.st[1] : a.st[3], D = phys ? d.st[2] : d.st[4];
  const base = ((2 * a.m.lv / 5 + 2) * 60 * A / D) / 50 + 2;
  const roll = 0.85 + Math.random() * 0.15;
  // Diferencia de nivel: un bicho mucho más bajo hace poco daño aunque tenga ventaja de tipo
  const lvMul = Math.min(LV_MUL[1], Math.max(LV_MUL[0], (a.m.lv / d.m.lv) ** LV_POW));
  const dmg = Math.max(1, Math.floor(base * 1.5 * be * roll * lvMul));
  return { dmg, e: be, t: best };
}

// Ritmo del combate (ver gameSpeed en util.js): cada turno pega uno, luego el otro; tras caer un
// rival hay una pausa antes de que entre el siguiente, y otra al cambiar de oleada
let tickBusy = false;
const pace = ms => ms / gameSpeed();

function tick() {
  if (!B || !S.team.length || Date.now() < B.t0 || tickBusy) return; // aún caminando o resolviendo
  if (FARMRUN) return farmTick(); // granja: todo el equipo pelea a la vez
  const bb = B, a = B.al[B.ai], e = B.en[B.ei];
  const aFirst = a.st[5] >= e.st[5];
  const order = aFirst ? [[a, e, 'en'], [e, a, 'al']] : [[e, a, 'al'], [a, e, 'en']];
  tickBusy = true;
  const hit = ([x, y, target]) => {
    if (B !== bb || x.hp <= 0 || y.hp <= 0) return;
    const r = damage(x, y);
    y.hp = Math.max(0, y.hp - r.dmg);
    fireShot(target === 'en' ? 'al' : 'en', target, r.t, r.e);
    floatDmg(target, r.dmg, r.e);
    setHp(target, y);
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
  const xp = sum(sp.b) * e.m.lv / 28 * XP_RATE;
  const root = lineRoot(e.m.s);
  B.al.forEach((f, i) => {
    // todo el equipo gana: luchador y portador de la bolita roja 100 %; el resto BENCH_XP
    // (o SAME_XP si es de la misma familia que el rival caído, lo que sea mayor)
    const same = lineRoot(f.m.s) === root;
    const k = i === B.ai || f.m.xs ? 1 : Math.max(BENCH_XP, same ? SAME_XP : 0);
    if (f.off) return;
    gainXp(f.m, xp * k);
    if (i === B.ai) floatXp(xp * k);
    if (f.hp > 0) gainEv(f.m, sp.ev);
  });
  // los guardados en el PC de la misma familia también suben
  S.pc.forEach(m => { if (lineRoot(m.s) === root) gainXp(m, xp * SAME_XP); });
  S.gold += 2 + e.m.lv;
  S.cry += 1; // cada bicho derrotado da 1 💎 para forjar
  if (!FARMRUN) { dropCandy(e); dropEvItem(); }
}

function endWave(win) {
  if (FARMRUN) { // fin del combate de granja: recompensa y vuelta a las oleadas normales
    const k = FARMRUN.k;
    if (win && !farmNextWave()) return; // pasa a la siguiente oleada
    if (win) farmWin(k); else toast('El jefe de la granja te ha vencido. El ticket se pierde.');
    return farmEnd();
  }
  const boss = S.wave === 10;
  if (win) {
    if (boss) S.cry += 5;
    else healTeam(WAVE_HEAL);
    if (boss) { bossBeaten(); S.wave = 1; } else S.wave++;
  } else {
    if (boss) toast('El jefe te ha vencido. ¡Mejora tu equipo!');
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
  toast(`¡Has vencido a ${ZONES[S.zone].boss.n}!`);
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
