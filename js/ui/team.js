// Equipo: barra inferior y modal de detalle de una criatura

// Barra superior: 1 clic = ficha; 2 clics rápidos = pelea este (ver bindTeam)
function renderTeam() {
  const sl = [];
  for (let i = 0; i < TEAM_MAX; i++) {
    const m = S.team[i], f = B && B.al[i];
    if (!m) { // hueco libre: se puede pulsar para añadir un bicho del PC (late si hay alguno)
      sl.push(`<div class="slot empty add ${S.pc.length ? 'can' : ''}">+</div>`);
      continue;
    }
    const cls = !f ? '' : f.off ? 'off' : i === B.ai ? 'act' : f.hp <= 0 ? 'ko' : '';
    const hp = f ? f.hp / f.st[0] * 100 : 100;
    sl.push(`<div class="slot r${SPECIES[m.s].r} ${m.sh ? 'sh' : ''} ${cls}" data-u="${m.u}" data-i="${i}">
      <b class="xs ${m.xs ? 'on' : ''}"></b>
      <div class="hp"><i style="width:${hp}%"></i></div>${xpBar(m)}${img(m)}
      <span>${typeIcons(m.s)}${m.lv}</span></div>`);
  }
  $('#team').innerHTML = sl.join('');
}

// Delegación: la barra se repinta cada tick, así que no se atan eventos a cada casilla
const teamList = () => S.team.map(m => m.u); // flechas / deslizar entre los del equipo
const DBL_MS = 350; // máx. entre dos clics para contar como doble (el clic simple espera esto)
function bindTeam() {
  const t = $('#team'); let timer = 0, long = false, lastU = '', dblTimer = 0;
  t.onpointerdown = e => {
    const s = e.target.closest('.slot[data-u]'); if (!s) return;
    long = false;
    if (e.target.closest('.xs')) return;
    timer = setTimeout(() => { long = true; showMon(+s.dataset.u, teamList()); }, 500);
  };
  t.onpointerup = t.onpointerleave = () => clearTimeout(timer);
  t.onclick = e => {
    if (e.target.closest('.slot.add')) return showAddToTeam();
    const s = e.target.closest('.slot[data-u]');
    if (s && e.target.closest('.xs')) return toggleShare(+s.dataset.i);
    if (!s || long) return;
    // dos clics rápidos (mismo bicho): pelea ese; un clic: abre su ficha (tras esperar si viene otro)
    const u = s.dataset.u;
    if (dblTimer && lastU === u) { // segundo clic
      clearTimeout(dblTimer); dblTimer = 0; lastU = '';
      return switchTo(+s.dataset.i);
    }
    clearTimeout(dblTimer); lastU = u;
    dblTimer = setTimeout(() => { dblTimer = 0; lastU = ''; showMon(+u, teamList()); }, DBL_MS);
  };
}

// Bolita roja: repartir EXP a esta criatura aunque no esté peleando. Solo una a la vez:
// al activarla en una, se quita de la que la tenía
function toggleShare(i) {
  const m = S.team[i]; if (!m) return;
  const on = !m.xs;
  S.team.forEach(f => { f.xs = false; });
  m.xs = on;
  save(); renderTeam();
}

// Ficha abierta: UN estado (de quién es y por qué lista navegan las flechas). Abrir desde una
// cuadrícula (showMon) fija la lista; todo lo demás (flechas, pestañas, objetos, evolucionar,
// naturaleza, EV, movimientos, bloquear) repinta EN SITIO con refreshFicha, sin cerrar el modal:
// antes se cerraba y se reabría, y al cerrar volvía el panel de forja guardado y la reapertura se
// cancelaba («no pisar otro panel»), perdiendo ficha y flechas. Ver docs/mecanicas.md
const FICHA = { u: 0, list: null };
const fichaList = () => FICHA.list && FICHA.list.filter(x => owned().some(o => o.u === x));

// list = ids (u) de la cuadrícula de origen (para las flechas)
function showMon(u, list = null) {
  const md = $('#modal'); // no pisar otro panel; el de forja pendiente se guarda (ver modal)
  const topAway = md.classList.contains('top') && document.body.classList.contains('away');
  if (!md.hidden && !topAway) return;
  FICHA.list = list;
  refreshFicha(u);
}

// Repinta la ficha abierta (u = la misma u otra de su lista) conservando la lista
function refreshFicha(u = FICHA.u) {
  const m = owned().find(x => x.u === u);
  if (!m) return closeModal();
  FICHA.u = u;
  const list = fichaList();
  const inTeam = S.team.includes(m);
  const btns = inTeam
    ? `<button id="mlead">Líder</button><button id="mswap">Intercambiar</button>
       <button id="mmove">Mover al PC</button>`
    : '';
  const evo = !canEvolve(m) ? ''
    : evoTaken(m) ? `<button id="mevo" class="sec" disabled>Ya tienes un ${SPECIES[m.s + 1].n}</button>`
    : `<button id="mevo">Evolucionar → ${SPECIES[m.s + 1].n}</button>`;
  modal(`${fichaHtml(m)}${inTeam ? '' : pickerHtml()}<div class="row">${evo}${btns}
    <button id="mlock">${m.lk ? '🔓 Desbloquear' : '🔒 Bloquear'}</button>
    <button class="red" id="mrel">${m.lk ? '🔒 Liberar' : 'Liberar'}</button>
    <button id="mx">Cerrar</button></div>${navHtml(list, u)}`);
  $('#modal .box').classList.add('ficha'); // misma medida para todas las fichas
  $('#mx').onclick = closeModal;
  bindNav(list, u, nu => refreshFicha(nu));
  if (canEvolveNow(m)) $('#mevo').onclick = () => { evolveMon(m); backToMon(m); };
  bindFicha(m);
  if (inTeam) $('#mlead').onclick = () => { makeLeader(m); afterTeamChange(m, true); };
  if (inTeam) $('#mswap').onclick = () => showSwapPicker(m);
  if (inTeam) $('#mmove').onclick = () => { if (moveMon(m, true)) afterTeamChange(m, true); };
  else bindPicker(m);
  $('#mlock').onclick = () => {
    m.lk = !m.lk; toast(m.lk ? 'Bloqueada: no se liberará ni sustituirá' : 'Desbloqueada');
    backToMon(m);
  };
  $('#mrel').onclick = () => releaseAsk(m, inTeam);
}

function makeLeader(m) { S.team = [m, ...S.team.filter(x => x !== m)]; }

// Mueve entre equipo y PC. Devuelve false si no se puede
function moveMon(m, inTeam) {
  if (inTeam) {
    if (S.team.length <= 1) return toast('Necesitas al menos 1 en el equipo'), false;
    S.team = S.team.filter(x => x !== m);
    S.pc.push(m);
  } else {
    if (S.team.length >= TEAM_MAX) return toast('Equipo lleno'), false;
    S.pc = S.pc.filter(x => x !== m);
    S.team.push(m);
  }
  return true;
}

function releaseAsk(m, inTeam) {
  if (m.lk) return toast('Está bloqueada 🔒: desbloquéala primero');
  if (inTeam && S.team.length <= 1) return toast('No puedes liberar tu último miembro');
  const info = `${m.sh ? '✨ ' : ''}<b>${SPECIES[m.s].n}</b> Nv.${m.lv} · IV ${ivPct(m)}%`;
  confirmSteps([
    { t: '¿Seguro que quieres liberarlo?', d: info, ok: 'Sí, liberar' },
    { t: 'Última confirmación', ok: 'Liberar definitivamente',
      d: `${info}<br>No se puede deshacer. Recibirás +${sellPrice(m)} 💰.` },
  ], () => {
    release(m);
    closeModal();
    if (inTeam) startWave();
  });
}

function afterTeamChange(m, wasInTeam) {
  save(); renderTeam(); closeModal();
  if (!$('#panel').hidden && $('#panel .teamBox')) screen('pc'); // repinta la pantalla PC
  if (wasInTeam || S.team.includes(m)) startWave();
}
