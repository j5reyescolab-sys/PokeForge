// Modal tras forjar con la línea llena: solo se enseña si la nueva MEJORA a alguien

// Segundos -> "1h 5m" / "5m 30s" / "30s"
function fmtT(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return h ? `${h}h${m ? ' ' + m + 'm' : ''}` : m ? `${m}m${s ? ' ' + s + 's' : ''}` : `${s}s`;
}

// Una fila por nivel de forja: lo que da y lo que tarda en mejorarse al siguiente
function forgeRow(n) {
  const f = forgeStats(n), cur = n === S.forgeLv;
  const sh = n === FORGE_MAX ? ` · ✨x${SHINY_FORGE_MAX}` : '', ini = n === FORGE_STARTERS ? ' · 🌟 iniciales' : '';
  const t = n > 1 ? `<br><span class="small">&nbsp; 🗺 ${ZONES[FORGE_REQ[n - 2]].n} · 💰${FORGE_COST[n - 2]} (${FORGE_PARTS}×${Math.ceil(FORGE_COST[n - 2] / FORGE_PARTS)}) · ⏱ ${fmtT(FORGE_TIME[n - 2])}</span>` : '';
  return `<div class="${cur ? 'on' : ''}" style="${cur ? 'color:#ffd84a;font-weight:700' : n > S.forgeLv ? 'opacity:.7' : ''}">
    ${cur ? '▶' : '·'} Nv.${n}: IV ≥${f.ivPct}%${sh}${ini}${t}</div>`;
}

// Panel de la forja: info de todos los niveles + mejorar (cuesta oro y TIEMPO)
function showUpgrade() {
  const md = $('#modal');
  // Con una criatura pendiente de decidir (panel de forja abierto) también se puede abrir «Forja Nv.»:
  // el pendiente se guarda y vuelve al cerrar
  const pend = !md.hidden && md.classList.contains('top') && !stash && !$('#ftable');
  if (!md.hidden && !pend) return;
  const lv = S.forgeLv, c = forgeCost();
  const rows = Array.from({ length: FORGE_MAX }, (_, i) => forgeRow(i + 1)).join('');
  const act = forgeMaxed() ? '<div class="small">Forja al máximo</div>'
    : S.forgeUp ? `<div>⏳ Mejorando a Nv.${lv + 1}: <b id="ftimer">${fmtT((S.forgeUp.end - Date.now()) / 1000)}</b></div>`
    : S.maxZone < forgeReq() ? `<div class="small">🔒 Para Nv.${lv + 1}: llega a ${ZONES[forgeReq()].n}</div>`
    : `<div class="small">Nv.${lv + 1}: aportado <b>${S.forgePaid}/${FORGE_PARTS}</b> · al completar, ⏱ ${fmtT(FORGE_TIME[lv - 1])}</div>
      <button id="uy">Aportar ${c} 💰</button>`;
  // La tabla con todos los niveles solo se enseña al pulsar «ℹ Información»
  modal(`<h3>${trDuoHtml('idle')} ⚒ Forja Nv.${lv}</h3>
    <div class="small">Ahora: IV mínimo ≥${forgeStats(lv).ivPct}%</div>
    ${forgeUpHtml()}
    <div id="ftable" class="cmp up" style="text-align:left;font-weight:500;font-size:13px" hidden>${rows}</div>
    <div class="row">${act}<button class="sec" id="ui">ℹ Información</button>
      <button class="sec" id="uf">🔎 Búsqueda${activeProf() ? ' 🎯' : ''}</button>
      <button class="sec" id="uh">📦 ${S.hold.length}/${holdCap()}</button>
      <button class="sec" id="ux">Cerrar</button></div>`, true, pend);
  $('#ux').onclick = closeModal;
  if ($('#hup')) $('#hup').onclick = () => {
    if (holdUpgrade()) { toast(`📦 Almacén ampliado a ${holdCap()}`); renderTop(); closeModal(); showUpgrade(); }
  };
  $('#uf').onclick = () => openFilters();
  $('#uh').onclick = () => showHold();
  $('#ui').onclick = () => { $('#ftable').hidden = !$('#ftable').hidden; dockModal(); };
  if ($('#uy')) $('#uy').onclick = () => {
    if (S.gold < c) return toast(`Necesitas ${c} oro`);
    upgradeForge(); closeModal(); showUpgrade();
  };
}

// Primera criatura de una especie: ficha con sus stats y la etiqueta «NUEVO» (una sola)
function showNew(m, where) {
  modal(`<h3>🆕 ¡NUEVO!</h3>${monCard(m)}
    <div class="small">Va al ${where === 'team' ? 'Equipo' : 'PC'}</div>
    <div class="row"><button id="nw">Vale</button></div>`, true);
  $('#nw').onclick = closeModal;
}

// Forja normal con hueco en la línea: ficha con las estadísticas de lo capturado (siempre sale)
function showCaught(m, where, cmp) {
  modal(`<h3>⚒ Forjado</h3>${monCard(m)}
    <div class="small">${cmp} · Va al ${where === 'team' ? 'Equipo' : 'PC'}</div>
    <div class="row"><button id="cg">Vale</button></div>`, true);
  $('#cg').onclick = closeModal;
}

// ¡¡SHINY!!: celebración a pantalla completa (siempre sale, sea cual sea la forja)
function showShiny(m, where) {
  modal(`<h3 class="shinyT">✨ ¡¡SHINY!! ✨</h3>${monCard(m)}
    <div class="small">${SPECIES[m.s].n} brillante: ¡muy rara! Va al ${where === 'team' ? 'Equipo' : 'PC'}</div>
    <div class="row"><button id="sy">¡Increíble!</button></div>`, true);
  $('#modal .box').classList.add('shinyBox');
  $('#sy').onclick = closeModal;
}

// Auto: la nueva entra y sustituye a tu peor (IV): comparación con todas las estadísticas
function showReplaced(worst, m) {
  modal(`<h3>⬆ Sustituye a tu peor</h3>${cmpPair(worst, m, 'Tu peor')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row"><button id="bt">Vale</button></div>`, true);
  $('#bt').onclick = closeModal;
}

// Auto: la nueva supera en IV a tu mejor ejemplar (ya guardada): comparación informativa
function showBetter(best, m) {
  modal(`<h3>⭐ ¡Mejor que tu mejor!</h3>${cmpPair(best, m, 'Tu mejor')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row"><button id="bt">Vale</button></div>`, true);
  $('#bt').onclick = closeModal;
}

// Con el máximo de la línea: el peor ejemplar si la nueva lo supera (si no, null)
function worstToReplace(m) {
  if (countSp(m.s) < maxSp(m.s)) return null;
  const worst = worstOf(sameLine(m.s));
  return worst && (m.sh || ivScore(m) > ivScore(worst) || smartCheck(m).cand) ? worst : null;
}

// Con hueco en la línea: se captura sola (autoCapture). Con la línea llena (maxSp = etapas):
//  - si la nueva NO mejora a nadie (IV): no se enseña, se libera sola (+oro) con un aviso;
//  - si mejora a la peor: SIEMPRE se enseña (aunque sea por poco): puede interesarte la actual por su
//    naturaleza o un IV concreto, así que puedes comparar. Se enseña "Tu peor" frente a "Nueva" (siempre ✅ MEJOR la nueva),
//    con "Quedarme el antiguo" (sale la nueva) / "Capturar al mejor" (entra la nueva, sale la peor).
//    Lo liberado da oro + EXP.
function showForge(m) {
  if (countSp(m.s) < maxSp(m.s)) return autoCapture(m);
  const worst = worstToReplace(m);
  if (!worst) {
    releaseOrHold(m, 'no mejora a ninguno'); // forge/hold.js
    save();
    return;
  }
  if (S.fg.queue && holdAdd(m)) { // a la cola de decisiones (forge/hold.js): sin interrumpirte
    logAuto(m, `📦 pendiente de decidir (${S.hold.length}/${holdCap()})`, m.sh ? 'hit' : 'up');
    if (m.sh) toast('✨ ¡Shiny! Está en tus pendientes');
    return;
  }
  modal(`<h3 class="${m.sh ? 'shinyT' : ''}">${trDuoHtml(m.sh ? 'cheer' : 'pop')}
    ${m.sh ? '✨ ¡¡SHINY!! ✨' : '⚒ Forjado'}</h3>
    ${cmpPair(worst, m, 'Tu antiguo')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row">
      <button class="red" id="kr">Quedarme el antiguo<br>
        <small>(libera la nueva: +${sellPrice(m)}💰 +${releaseXpAmt(m)} EXP)</small></button>
      <button class="grn" id="kw">Capturar al mejor<br>
        <small>(libera el antiguo: +${sellPrice(worst)}💰 +${releaseXpAmt(worst)} EXP)</small></button>
      ${holdFull() ? '' : `<button class="sec" id="ka">📦 Acumular<br>
        <small>(la guardas en el almacén ${S.hold.length}/${holdCap()})</small></button>`}
    </div>`, true);
  if ($('#ka')) $('#ka').onclick = () => { // a Criaturas acumuladas, sin liberar nada
    if (holdAdd(m)) logAuto(m, `acumulada (${S.hold.length}/${holdCap()})`, 'up');
    save(); closeModal();
  };
  if (m.sh) $('#modal .box').classList.add('shinyBox');
  $('#kw').onclick = () => { replaceMon(worst, m); save(); renderTop(); closeModal(); };
  $('#kr').onclick = () => { // se queda el antiguo: la nueva se libera (oro + EXP)
    S.gold += sellPrice(m); const xp = releaseXp(m);
    logAuto(m, `liberada: te quedas el antiguo (${relText(m, xp)})`, 'no');
    save(); renderTop(); renderTeam(); closeModal();
  };
}
