// Pantalla PC: arrastrar un bicho (ratón, o dedo con pulsación corta) entre Equipo y guardadas.
// Suelta sobre el cuadro «Equipo» para añadirlo, o sobre «Colección · guardadas» para mandarlo al PC.
const DRAG_HOLD = 250; // ms de pulsación con el dedo antes de empezar a arrastrar (si no, es scroll)
const DRAG_MOVE = 8;   // px de movimiento que cuentan como intención (ratón) o scroll (dedo)
let DRG = null;        // { s, x, y, touch, on, ghost, timer }
let dragBlockClick = false;

function dragStart() {
  DRG.on = true;
  const r = DRG.s.getBoundingClientRect();
  DRG.ghost = DRG.s.cloneNode(true);
  Object.assign(DRG.ghost.style, { position: 'fixed', width: r.width + 'px', height: r.height + 'px',
    left: r.left + 'px', top: r.top + 'px', opacity: '.85', pointerEvents: 'none', zIndex: 99,
    transform: 'scale(1.08)' });
  document.body.appendChild(DRG.ghost);
  DRG.s.classList.add('dragging');
}

function dragTarget(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  return el && (el.closest('.teamBox') ? 'team' : el.closest('.dexBox') ? 'pc' : '');
}

function dragMove(e) {
  if (!DRG) return;
  const dx = e.clientX - DRG.x, dy = e.clientY - DRG.y;
  if (!DRG.on) {
    if (Math.hypot(dx, dy) < DRAG_MOVE) return;
    if (DRG.touch) return dragEnd(true); // se movió antes de tiempo: es scroll
    dragStart();
  }
  const g = DRG.ghost;
  g.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`;
  const t = dragTarget(e);
  // Bicho del lado contrario bajo el puntero: borde amarillo = soltar aquí intercambia
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.slot[data-u]');
  const inTeam = S.team.some(x => x.u === +DRG.s.dataset.u);
  $$('#panel .swapOver').forEach(x => x.classList.remove('swapOver'));
  const ok = over && over !== DRG.s && S.team.some(x => x.u === +over.dataset.u) !== inTeam;
  if (ok) over.classList.add('swapOver');
  $$('#panel .teamBox, #panel .dexBox').forEach(b =>
    b.classList.toggle('dropOk', (t === 'team' && b.classList.contains('teamBox')) ||
      (t === 'pc' && b.classList.contains('dexBox'))));
}

function dragEnd(cancel, e) {
  if (!DRG) return;
  clearTimeout(DRG.timer);
  const d = DRG; DRG = null;
  $$('#panel .dropOk').forEach(b => b.classList.remove('dropOk'));
  $$('#panel .swapOver').forEach(x => x.classList.remove('swapOver'));
  if (!d.on) return;
  d.ghost.remove(); d.s.classList.remove('dragging');
  dragBlockClick = true; setTimeout(() => { dragBlockClick = false; }, 50);
  if (cancel || !e) return;
  const t = dragTarget(e), m = owned().find(x => x.u === +d.s.dataset.u);
  if (!m) return;
  const inTeam = S.team.includes(m);
  // Soltado encima de otro bicho del lado contrario: se intercambian
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const over = el && el.closest('.slot[data-u]');
  const o = over && owned().find(x => x.u === +over.dataset.u);
  if (o && o !== m && S.team.includes(o) !== inTeam) {
    return inTeam ? swapMon(m, o) : swapMon(o, m);
  }
  if (t === 'pc' && inTeam && moveMon(m, true)) afterTeamChange(m, true);
  else if (t === 'team' && !inTeam && moveMon(m, false)) afterTeamChange(m, false);
}

function bindPcDrag() {
  const root = $('#panel');
  root.onpointerdown = e => {
    const s = e.target.closest('.slot[data-u]');
    if (!s || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const touch = e.pointerType !== 'mouse';
    DRG = { s, x: e.clientX, y: e.clientY, touch, on: false, ghost: null, timer: 0 };
    if (touch) DRG.timer = setTimeout(() => DRG && !DRG.on && dragStart(), DRAG_HOLD);
  };
  root.oncontextmenu = e => { if (e.target.closest('.slot[data-u]')) e.preventDefault(); };
  if (root.dataset.pd) return; // el filtro de clics se pone una sola vez
  root.dataset.pd = 1;
  root.addEventListener('click', e => {
    if (dragBlockClick) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}

// Una sola vez: los movimientos y el soltar se escuchan en todo el documento
document.addEventListener('pointermove', dragMove);
document.addEventListener('pointerup', e => dragEnd(false, e));
document.addEventListener('pointercancel', () => dragEnd(true));
// Con el dedo ya arrastrando, que la pantalla no haga scroll
document.addEventListener('touchmove', e => { if (DRG && DRG.on) e.preventDefault(); },
  { passive: false });
