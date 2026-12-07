// Movimientos en la ficha (pestaña 🧬 Info) y selector de los 4 equipados (m.mv; sin m.mv =
// automático: autoMoves en creatures/learn.js). Datos en data/moves.js
const CAT_TXT = { f: '💥 Físico', e: '🌀 Especial', s: '✨ Estado' };

// Texto del efecto de un movimiento
function effText(e) {
  if (!e) return '';
  const st = ([i, n], who) => `${n > 0 ? '▲' : '▼'}${who}${STAT_NAMES[i]} ${n > 0 ? '+' : ''}${n}`;
  const p = [];
  if (e.self) p.push(st(e.self, ''));
  if (e.self2) p.push(st(e.self2, ''));
  if (e.foe) p.push(st(e.foe, 'rival '));
  if (e.heal) p.push(`recupera ${e.heal * 100}% del daño`);
  if (e.recoil) p.push(`se hace ${e.recoil * 100}% del daño`);
  if (e.crit) p.push('crítico fácil');
  return p.join(' · ') + (e.ch ? ` (${e.ch}%)` : '');
}

function moveRow(id, extra = '') {
  const v = MOVES[id];
  const pw = v.c === 's' ? '' : ` · Pot. ${v.p} · Prec. ${v.a}%`;
  const tag = `<span class="type" style="background:${TYPES[v.t]}">${TYPE_ICON[v.t]}</span>`;
  return `<div class="mv">${tag}
    <b>${v.n}</b> <span class="small">${CAT_TXT[v.c]}${pw}</span>${extra}
    ${v.e ? `<div class="small mvfx">${effText(v.e)}</div>` : ''}</div>`;
}

// Sección de la ficha: los 4 equipados y el botón para cambiarlos
function movesHtml(m) {
  const auto = !Array.isArray(m.mv);
  return `<h4>Movimientos ${auto ? '<span class="small">(automáticos)</span>' : ''}</h4>
    ${movesOf(m).map(id => moveRow(id)).join('')}
    <div class="small">En cada turno usa el que más daño hace al rival (y los de mejora
      cuando compensa).</div>
    <div class="row"><button class="sec" id="mvpk">✏ Elegir movimientos</button></div>`;
}

// Selector: todos los de su línea de aprendizaje; los no aprendidos salen bloqueados con su nivel
function showMovePicker(m, sel = movesOf(m)) {
  const ok = learned(m), seen = new Set();
  const rows = learnset(m.s).filter(([, id]) => !seen.has(id) && seen.add(id)).map(([lv, id]) => {
    const can = ok.includes(id), on = sel.includes(id);
    return `<div class="mvp ${on ? 'on' : ''} ${can ? '' : 'lock'}" data-id="${id}">
      ${moveRow(id, can ? '' : ` <span class="small">🔒 Nv.${lv}</span>`)}</div>`;
  }).join('');
  modal(`<h3>✏ Movimientos · ${SPECIES[m.s].n}</h3>
    <div class="small">Elige hasta ${MOVE_SLOTS} (${sel.length}/${MOVE_SLOTS}). La IA usa el
      mejor en cada turno.</div>
    <div class="mvlist">${rows}</div>
    <div class="row"><button id="mvok" ${sel.length ? '' : 'disabled'}>Guardar</button>
      <button class="sec" id="mvau">Automáticos</button>
      <button class="sec" id="fx">Volver</button></div>`);
  $('#modal .box').classList.add('ficha');
  $$('.mvp:not(.lock)').forEach(d => {
    d.onclick = () => {
      const id = +d.dataset.id;
      if (sel.includes(id)) return showMovePicker(m, sel.filter(x => x !== id));
      if (sel.length >= MOVE_SLOTS) return toast(`Máximo ${MOVE_SLOTS}: quita uno antes`);
      showMovePicker(m, [...sel, id]);
    };
  });
  $('#mvok').onclick = () => { m.mv = sel; toast('Movimientos guardados'); backToMon(m); };
  $('#mvau').onclick = () => { delete m.mv; toast('Movimientos automáticos'); backToMon(m); };
  $('#fx').onclick = () => backToMon(m);
}
