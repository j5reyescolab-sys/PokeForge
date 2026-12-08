// «📦 Criaturas acumuladas»: cuadrícula del almacén (forge/hold.js) con el resumen de cada una,
// resaltado de las que cumplen la búsqueda activa, selección para comparar y detalle con las
// acciones (a la colección, bloquear, descartar). Comparación en ui/holdcmp.js
let HV = { sel: [], only: false };

// Resumen: imagen, nombre, naturaleza, rol, rareza, IV total y los 6 IV (en verde los que cumplen)
function resultCardHtml(m, p) {
  const ch = p && !profEmpty(p) ? checkMon(m, p) : null, g = v => (v === true ? 'ok' : '');
  const ivs = STAT_NAMES.map((n, i) => `<i><small>${n}</small>${m.iv[i]}</i>`).join('');
  return `<div class="rc r${SPECIES[m.s].r} ${ch && g(ch.c.rar) ? 'rok' : ''} ${ch && ch.ok ? 'hit' : ''} ${HV.sel.includes(m.u) ? 'sel' : ''}" data-u="${m.u}">
    <button class="rcsel" data-u="${m.u}" title="Comparar">${HV.sel.includes(m.u) ? '☑' : '☐'}</button>
    <div class="rch">${img(m)}<div class="rcn"><b>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</b>
      ${m.lk ? '🔒' : ''}<br><span class="${ch ? g(ch.c.nat) : ''} rcnat">${natLabel(m)}</span></div></div>
    <div class="rcr">${ROLES[roleOf(m.s)].ico} ${ROLES[roleOf(m.s)].n}</div>
    <div class="rct ${ch ? g(ch.c.pct) : ''}">IV <b>${ivPct(m)} %</b> (${ivScore(m)}/186) · Nv.${m.lv}</div>
    <div class="rciv">${ivs}</div></div>`;
}

function showHold() {
  const p = activeProf(), n = S.hold.length;
  const hits = p ? S.hold.filter(m => matchMon(m, p)).length : 0;
  const list = HV.only && p ? S.hold.filter(m => matchMon(m, p)) : S.hold;
  HV.sel = HV.sel.filter(u => S.hold.some(m => m.u === u));
  modal(`<h3>📦 Criaturas acumuladas</h3>
    <div class="holdcnt ${n >= holdCap() ? 'full' : ''}"><b>${n}/${holdCap()}</b> almacenadas
      ${n >= holdCap() ? '· <span>¡Almacén completo!</span>' : ''}</div>
    <div class="small">${p ? `🎯 Búsqueda: «${p.n}» · ${hits} cumplen` : 'Sin búsqueda activa.'}
      ${S.fg.queue ? 'Toca una para decidir: quedarte el antiguo o capturar al mejor.'
    : 'Apilar está apagado (🔎 Búsqueda).'}</div>
    <div class="row"><button class="sec" id="hvf">🔎 Búsqueda</button>
      <button class="sec" id="hvo" ${p ? '' : 'disabled'}>${HV.only ? 'Ver todas' : 'Solo coincidencias'}</button>
      <button id="hvc" ${HV.sel.length >= 2 ? '' : 'disabled'}>⚖ Comparar (${HV.sel.length})</button></div>
    <div class="row"><button class="grn" id="hva" ${n ? '' : 'disabled'}>⬇ Capturar a todos (${n})</button></div>
    <div class="rcgrid">${list.map(m => resultCardHtml(m, p)).join('')
    || '<div class="small">Vacío. Al forjar con la línea llena, las que mejoran a alguna tuya se apilan aquí (hasta 10) para decidir.</div>'}</div>
    <div class="row"><button class="sec" id="hvx">Cerrar</button></div>`);
  $('#modal .box').classList.add('ficha', 'ffbox');
  $('#hvx').onclick = closeModal;
  $('#hvf').onclick = () => openFilters();
  $('#hvo').onclick = () => { HV.only = !HV.only; showHold(); };
  $('#hvc').onclick = () => showHoldCompare(S.hold.filter(m => HV.sel.includes(m.u)));
  $('#hva').onclick = () => confirmSteps([{ t: '¿Capturar a todos?', ok: `Sí, capturar ${n}`,
    d: `Cada una entra a tu colección si hay hueco en su línea, o sustituye a la peor de su línea
      («Capturar al mejor»: la sustituida se libera y da oro y EXP). Tus 🔒 bloqueadas no se tocan.
      Las que no mejoran a nadie se quedan pendientes.` }], () => {
    const r = holdCaptureAll();
    save(); renderTop(); renderTeam();
    toast(`⬇ ${r.took + r.swapped} capturadas (${r.swapped} sustituyen) · ${r.left} siguen pendientes`);
    showHold();
  });
  $$('.rcsel').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const u = +b.dataset.u;
    if (HV.sel.includes(u)) HV.sel = HV.sel.filter(x => x !== u);
    else if (HV.sel.length >= 4) return toast('Máximo 4 para comparar');
    else HV.sel.push(u);
    showHold();
  });
  $$('.rc').forEach(c => c.onclick = () => showHoldMon(S.hold.find(m => m.u === +c.dataset.u)));
}

// Detalle de una acumulada y sus acciones. Nunca pisa nada: «a la colección» respeta el máximo
// por línea y descartar no vale con una bloqueada
function showHoldMon(m) {
  if (!m) return showHold();
  const full = countSp(m.s) >= maxSp(m.s), w = holdWorst(m), ref = holdRef(m);
  // Siempre se compara con lo que tienes de su línea (aunque no la mejore): con la línea llena van las
  // dos salidas de siempre; si no mejora, además «Sustituir igualmente» (por naturaleza, etc.)
  const lab = w ? 'Tu antiguo' : full ? 'Tu peor' : 'Tu mejor', rep = w || (full && !ref.lk && !ref.sh ? ref : null);
  const cmp = ref ? `${cmpPair(ref, m, lab)}${w || !full ? '' : '<div class="small">⚠ No mejora el IV de tu peor.</div>'}` : '';
  const dec = full && ref ? `<div class="row">
      <button class="red" id="hko" ${m.lk ? 'disabled' : ''}>Quedarme el antiguo<br>
        <small>(libera la nueva: +${sellPrice(m)}💰 +${releaseXpAmt(m)} EXP)</small></button>
      <button class="${w ? 'grn' : 'sec'}" id="hsw" ${rep ? '' : 'disabled'}>${w ? 'Capturar al mejor' : 'Sustituir igualmente'}<br>
        <small>${rep ? `(libera el antiguo: +${sellPrice(rep)}💰 +${releaseXpAmt(rep)} EXP)` : '(los de tu línea están 🔒 o son ✨)'}</small></button></div>` : '';
  modal(`<h3>📦 ${m.sh ? '✨ ' : ''}${SPECIES[m.s].n}</h3>${ref ? cmp : monCard(m)}${dec}
    <div class="small">${ROLES[roleOf(m.s)].ico} ${ROLES[roleOf(m.s)].n} · IV de su rol
      ${roleIvPct(m)} % · en tu colección tienes ${countSp(m.s)}/${maxSp(m.s)} de su línea</div>
    <div class="row"><button id="hmt" ${full ? 'disabled' : ''}>⬇ A la colección</button>
      <button class="sec" id="hml">${m.lk ? '🔓 Desbloquear' : '🔒 Bloquear'}</button>
      <button class="red" id="hmd">${m.lk ? '🔒 Descartar' : 'Descartar'}</button>
      <button class="sec" id="hmx">Volver</button></div>
    ${full ? '<div class="small">Su línea está llena: libera uno antes de pasarla a la colección.</div>' : ''}`);  $('#modal .box').classList.add('ficha');
  $('#hmx').onclick = showHold;
  if (full && ref) {
    $('#hsw').onclick = () => { // entra la nueva, sale la peor (oro y EXP)
      if (holdSwap(m, !w)) { save(); renderTop(); renderTeam(); toast(`${SPECIES[m.s].n} capturada`); }
      showHold();
    };
    $('#hko').onclick = () => {
      const xp = holdKeepOld(m);
      if (xp !== false) { save(); renderTop(); toast(`Te quedas el antiguo: +${sellPrice(m)}💰 +${xp} EXP`); }
      showHold();
    };
  }
  $('#hml').onclick = () => { m.lk = !m.lk; save(); showHoldMon(m); };
  $('#hmt').onclick = () => {
    if (holdTake(m)) { save(); renderTeam(); toast(`${SPECIES[m.s].n} pasa a tu colección`); }
    showHold();
  };
  $('#hmd').onclick = () => {
    if (m.lk) return toast('Está bloqueada 🔒: desbloquéala primero');
    confirmSteps([{ t: '¿Descartar esta criatura?', ok: 'Sí, descartar',
      d: `${SPECIES[m.s].n} Nv.${m.lv} · IV ${ivPct(m)}%. Recibirás +${sellPrice(m)} 💰. No se deshace.` }], () => {
      const xp = holdDiscard(m);
      if (xp !== false) { save(); renderTop(); toast(`Descartada: +${sellPrice(m)}💰 +${xp} EXP`); }
      showHold();
    });
  };
}
