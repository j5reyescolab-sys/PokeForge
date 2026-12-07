// Pantallas del entrenador: tarjeta (cabecera, PC, forja, VS), perfil con avatar y cosméticos,
// esfera roja para elegir compañero y celebraciones. Lógica en trainer/trainer.js
const palTxt = m => {
  const k = palKind(m);
  return k ? `${PAL_BONUS[k].ico} ${PAL_BONUS[k].n}: +${palPct(m).toFixed(1)} % ${PAL_BONUS[k].d}` : '';
};
// Esfera roja (acceso rápido al compañero): diseño propio, dibujada con CSS
const palBallHtml = (id = '') => `<button class="palball" ${id ? `id="${id}"` : ''}
  title="Elegir compañero"><i></i></button>`;

// ¿Se puede abrir un panel central? (sin otro abierto; el de forja pendiente se guarda: ver modal)
const canOpenPanel = () => $('#modal').hidden || ($('#modal').classList.contains('top') && !stash);

// Solo los dos dibujos (en línea, para títulos de paneles)
const trDuoHtml = (anim = 'idle') => `<span class="trduo in">${avatarImg(anim)}${palImg(anim)}</span>`;

// Tarjeta: avatar + compañero + nombre, nivel y rango. anim: animación del avatar
function trCardHtml(anim = 'idle', small = false) {
  const lv = trLv(), [, rk, ri] = trRank(lv), m = pal();
  return `<div class="trcard ${small ? 'sm' : ''}"><div class="trduo">${avatarImg(anim)}${palImg(anim)}</div>
    <div class="trtxt"><b>${S.name || 'Entrenador'}</b>
    <span class="small">Nv.${lv} · ${ri} ${rk}</span>
    ${m && !small ? `<span class="small">${SPECIES[m.s].n} Nv.${m.lv} · ${palTxt(m)}</span>` : ''}
    </div></div>`;
}

function showProfile() {
  const t = trState(), lv = trLv(), [, rk, ri] = trRank(lv);
  const nx = lv < TR_LV_MAX ? trXpAt(lv + 1) : t.xp, pc = Math.min(100, (t.xp - trXpAt(lv)) * 100 / Math.max(1, nx - trXpAt(lv)));
  const next = RANKS.find(r => r[0] > lv);
  const rows = Object.keys(LOOK).map(k => {
    const i = t.look[k] | 0, o = LOOK[k].o[i];
    return `<div class="lkrow"><span>${LOOK[k].n}</span><button class="sec lk" data-k="${k}" data-d="-1">◀</button>
      <b>${o[0]}${lookOk(k, i) ? '' : ` 🔒 Nv.${o[2]}`}</b><button class="sec lk" data-k="${k}" data-d="1">▶</button></div>`;
  }).join('');
  modal(`<h3>🧢 Perfil</h3>${trCardHtml('pop')}
    <div class="xp trxp"><i style="width:${pc}%"></i></div>
    <div class="small">EXP ${Math.floor(t.xp)} / ${nx} · ${ri} ${rk}${next ? ` → ${next[2]} ${next[1]} en Nv.${next[0]}` : ''}
      · 🏅 ${medals()} rutas</div>
    ${S.name ? '' : '<div class="row"><button id="prName">✏ Poner nombre</button></div>'}
    <h4>Aspecto</h4><div class="lkgrid">${rows}</div>
    <div class="small">Las piezas 🔒 se desbloquean al subir de nivel de entrenador (KO, jefes y rutas).</div>
    <h4>Compañero ${palBallHtml('prPal')}</h4>
    <div class="small">Elige cualquier bicho tuyo. Su tipo principal da un bono pequeño (3-10 % según su nivel):
      ${Object.values(PAL_BONUS).map(b => `${b.ico} ${b.d} (${b.t.map(x => TYPE_ICON[x]).join('')})`).join(' · ')}</div>
    <div class="row"><button class="sec" id="prX">Cerrar</button></div>`);
  $('#prX').onclick = closeModal;
  if ($('#prName')) $('#prName').onclick = () => { closeModal(); askName(); };
  $('#prPal').onclick = () => showPalPicker(true);
  $$('.lk').forEach(b => b.onclick = () => {
    const k = b.dataset.k, n = LOOK[k].o.length;
    let i = t.look[k] | 0;
    do i = (i + +b.dataset.d + n) % n; while (!lookOk(k, i) && i !== 0);
    t.look[k] = i; save(); renderWho(); showProfile();
  });
}

// Selector de compañero: equipo primero, luego el PC por nivel. back = volver al perfil
function showPalPicker(back = false) {
  const cur = pal(), list = [...S.team, ...[...S.pc].sort((a, b) => b.lv - a.lv)];
  const cells = list.map(m => `<div class="slot r${SPECIES[m.s].r} ${m === cur ? 'palon' : ''}"
    data-u="${m.u}">${img(m)}<span>${typeIcons(m.s)}${m.lv}</span>
    <em>${PAL_BONUS[palKind(m)].ico}</em></div>`).join('');
  modal(`<h3>🔴 Elige compañero</h3>
    <div class="small">Ahora: ${cur ? `${SPECIES[cur.s].n} · ${palTxt(cur)}` : '—'}</div>
    <div class="grid palgrid">${cells}</div>
    <div class="row"><button class="sec" id="ppX">${back ? 'Volver' : 'Cerrar'}</button></div>`);
  $('#ppX').onclick = () => (back ? showProfile() : closeModal());
  $$('.palgrid .slot').forEach(s => s.onclick = () => {
    if (!setPal(+s.dataset.u)) return;
    const m = pal();
    save(); renderWho();
    toast(`${SPECIES[m.s].n} es tu compañero · ${palTxt(m)}`); // Fuerza: desde la próxima oleada
    back ? showProfile() : closeModal();
    trAnim('jump');
  });
}

// Animación puntual de la tarjeta de la cabecera: 'jump' (selección) | 'cheer' (celebración)
function trAnim(cls) {
  $$('#who .trav, #who .palav').forEach(e => {
    e.classList.remove('idle', 'jump', 'cheer'); void e.offsetWidth; e.classList.add(cls);
    setTimeout(() => { e.classList.remove(cls); e.classList.add('idle'); }, 1600);
  });
}
function trLevelUp() {
  const lv = trLv(), r = trRank(lv);
  toast(`🧢 ¡Entrenador Nv.${lv}!${r[0] === lv ? ` Nuevo rango: ${r[2]} ${r[1]}` : ''}`);
  renderWho(); trAnim('cheer');
}
