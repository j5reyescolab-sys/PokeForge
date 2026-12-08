// Arranque: carga partida, eventos, bucles y recompensas offline
const OFFLINE_MAX_MIN = 480; // 8 h

function chooseStarter() {
  const opts = STARTERS.map(s => `<div class="slot st" data-s="${s}">
    <img class="spr big" src="${sprite(s)}"><span>${SPECIES[s].n}</span>
    ${typeTags(s)}</div>`).join('');
  modal(`<h3>Elige tu compañero</h3><div class="row">${opts}</div>`);
  $$('.st').forEach(e => e.onclick = () => {
    const m = makeMon(+e.dataset.s, 5, { minIv: 10, smart: true });
    S.team.push(m);
    markDex(m);
    save(); closeModal(); renderTeam(); renderTop(); startWave();
  });
}

// Recompensas por tiempo fuera
function offlineRewards() {
  if (!S.last || !S.team.length) return;
  const away = Math.floor((Date.now() - S.last) / 60000);
  const min = Math.min(OFFLINE_MAX_MIN, away);
  if (min < 2) return;
  const g = min * (2 + S.maxZone * 3), c = Math.floor(min / 5);
  S.gold += g; S.cry += c;
  modal(`<h3>¡Bienvenido!</h3>
    <p>Tu equipo siguió entrenando ${min} min.</p>
    <p>+${g} 💰 · +${c} 💎</p>
    <div class="row"><button id="mx">Genial</button></div>`);
  $('#mx').onclick = closeModal;
}

function bindEvents() {
  $('#forge').onclick = forge;
  $('#up').onclick = showUpgrade;
  $('#auto').onclick = toggleAuto;
  $$('#spd button').forEach(b => b.onclick = () => setSpeed(+b.dataset.v));
  $$('nav button').forEach(b => b.onclick = () => screen(b.dataset.s));
  $('#modal').onclick = e => {
    if (e.target.id === 'modal' && S.team.length) closeModal();
  };
}

function startLoops() {
  const loop = () => { try { tick(); } finally { setTimeout(loop, TICK / gameSpeed()); } };
  loop();
  setInterval(() => { if (S.auto && $('#modal').hidden) forge(); }, 1200);
  setInterval(save, 5000);
  setInterval(forgeTick, 1000);
  setInterval(tutAutoTick, 2000);
}

// Alto real de la ventana (en el móvil, al abrir la app a veces 100dvh sale mal y las barras de
// abajo quedan fuera de pantalla hasta cerrar y reabrir): se recalcula al abrir y al cambiar
function fitHeight() {
  document.documentElement.style.setProperty('--vh', (window.visualViewport?.height || innerHeight) + 'px');
  if (typeof fitPanel === 'function') fitPanel();
}

// Si algo falla al arrancar, pantalla de recuperación (core/backup.js) en vez de pantalla rota
function init() {
  regSw(); // también si falla: así llegan las versiones que lo arreglen
  try { boot(); } catch (e) { console.error(e); return showRecovery(e); }
  backupSave(); askPersist();
  setInterval(backupSave, 3600000); // copia de seguridad cada hora
  if (LOADED === 'bak') toast('⚠ La partida estaba dañada: se cargó la copia de seguridad');
}

function boot() {
  fitHeight();
  ['resize', 'orientationchange', 'pageshow'].forEach(ev => window.addEventListener(ev, fitHeight));
  window.visualViewport?.addEventListener('resize', fitHeight);
  [300, 1000, 2500].forEach(t => setTimeout(fitHeight, t)); // por si el sistema ajusta tras abrir
  S = load() || newState();
  syncDexShiny(); fixShinyIv(); fixLineCap(); tutInit();
  bindEvents();
  renderAuto(); renderSpeed();
  modeInit(); forgeTick();
  offlineRewards();
  renderTop(); $('#who').onclick = () => canOpenPanel() && showProfile(); startOnline(); renderTeam(); bindTeam();
  if (!S.team.length) chooseStarter(); else startWave();
  startLoops();
}

function regSw() {
  const sw = 'serviceWorker' in navigator && location.protocol.startsWith('http');
  if (sw) {
    // Si ya había una versión instalada, al llegar una nueva se recarga sola (sin panel abierto)
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (had && $('#modal').hidden) location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update());
  }
}

window.addEventListener('load', init);
