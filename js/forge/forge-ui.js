// Modal tras forjar con la línea llena: solo se enseña si la nueva MEJORA a alguien

// Panel de la forja: lo que da ahora y lo que dará al subir de nivel
function showUpgrade() {
  if (!$('#modal').hidden) return;
  if (forgeMaxed()) return modal(`<h3>⚒ Forja Nv.${S.forgeLv} (máx.)</h3>
    <div class="cmp up" style="text-align:left;font-weight:500">Forja al máximo: sale lo más raro y las
      especies que no tienes, y el shiny es x${SHINY_FORGE_MAX} más probable.</div>
    <div class="row"><button class="sec" id="ux">Cerrar</button></div>`, true)
    || ($('#ux').onclick = closeModal);
  const lv = S.forgeLv, a = forgeStats(lv), b = forgeStats(lv + 1), c = forgeCost();
  const iv = b.minIv > a.minIv ? `${a.minIv}% → <b>${b.minIv}%</b>` : `${a.minIv}% (máx.)`;
  const st = lv + 1 === 3 ? '<br>🌟 Los iniciales empiezan a salir de la forja' : '';
  modal(`<h3>⚒ Forja Nv.${lv} → Nv.${lv + 1}</h3>
    <div class="cmp up" style="text-align:left;font-weight:500">
      IV mínimo de lo forjado: ${iv}<br>
      Más raras y especies nuevas: x${a.newBoost.toFixed(1)} → <b>x${b.newBoost.toFixed(1)}</b>
      ${lv + 1 >= FORGE_MAX ? `<br>✨ Nv.${FORGE_MAX}: shiny x${SHINY_FORGE_MAX}` : ''}${st}</div>
    <div class="row"><button id="uy">Mejorar (${c} 💰)</button>
      <button class="sec" id="ux">Cerrar</button></div>`, true);
  $('#ux').onclick = closeModal;
  $('#uy').onclick = () => {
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

// ¡¡SHINY!!: celebración a pantalla completa (siempre sale, sea cual sea la forja)
function showShiny(m, where) {
  modal(`<h3 class="shinyT">✨ ¡¡SHINY!! ✨</h3>${monCard(m)}
    <div class="small">${SPECIES[m.s].n} brillante: ¡muy rara! Va al ${where === 'team' ? 'Equipo' : 'PC'}</div>
    <div class="row"><button id="sy">¡Increíble!</button></div>`, true);
  $('#modal .box').classList.add('shinyBox');
  $('#sy').onclick = closeModal;
}

// Auto: la nueva supera en IV a tu mejor ejemplar (ya guardada): comparación informativa
function showBetter(best, m) {
  if (ivPct(m) < NOTIFY_IV) return;
  modal(`<h3>⭐ ¡Mejor que tu mejor!</h3>${cmpPair(best, m, 'Tu mejor')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row"><button id="bt">Vale</button></div>`, true);
  $('#bt').onclick = closeModal;
}

// Con el máximo de la línea: el peor ejemplar si la nueva lo supera (si no, null)
function worstToReplace(m) {
  if (countSp(m.s) < maxSp(m.s)) return null;
  const worst = worstOf(sameLine(m.s));
  return worst && (m.sh || ivScore(m) > ivScore(worst)) ? worst : null;
}

// Con hueco en la línea: se captura sola (autoCapture). Con la línea llena (maxSp = etapas):
//  - si la nueva NO mejora a nadie (IV): no se enseña, se libera sola (+oro) con un aviso;
//  - si mejora a la peor: se enseña "Tu peor" frente a "Nueva" (siempre ✅ MEJOR la nueva),
//    con "Capturar al mejor" (entra la nueva, sale la peor) o "Liberar la nueva".
function showForge(m) {
  if (countSp(m.s) < maxSp(m.s)) return autoCapture(m);
  const worst = worstToReplace(m);
  if (!worst) {
    S.gold += sellPrice(m); releaseXp(m);
    save(); renderTop(); renderTeam();
    logAuto(m, `liberada: no mejora a ninguno (+${sellPrice(m)}💰)`, 'no');
    return;
  }
  if (!m.sh && ivPct(m) < NOTIFY_IV) { // sin ficha: entra la nueva y sale la peor
    replaceMon(worst, m); save(); renderTop(); return;
  }
  modal(`<h3 class="${m.sh ? 'shinyT' : ''}">${m.sh ? '✨ ¡¡SHINY!! ✨' : '⚒ Forjado'}</h3>
    ${cmpPair(worst, m, 'Tu peor')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row"><button id="kw">Capturar al mejor</button>
      <button class="red" id="kr">Liberar la nueva (+${sellPrice(m)})</button>
    </div>`, true);
  if (m.sh) $('#modal .box').classList.add('shinyBox');
  $('#kw').onclick = () => { replaceMon(worst, m); save(); renderTop(); closeModal(); };
  $('#kr').onclick = () => {
    S.gold += sellPrice(m); releaseXp(m);
    save(); renderTop(); renderTeam(); closeModal();
  };
}
