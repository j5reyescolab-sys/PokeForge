// Modal tras forjar con la línea llena: solo se enseña si la nueva MEJORA a alguien

// Panel de la forja: lo que da ahora y lo que dará al subir de nivel
function showUpgrade() {
  if (!$('#modal').hidden) return;
  const lv = S.forgeLv, a = forgeStats(lv), b = forgeStats(lv + 1), c = forgeCost();
  const iv = b.minIv > a.minIv ? `${a.minIv}% → <b>${b.minIv}%</b>` : `${a.minIv}% (máx.)`;
  const st = lv + 1 === 3 ? '<br>🌟 Los iniciales empiezan a salir de la forja' : '';
  modal(`<h3>⚒ Forja Nv.${lv} → Nv.${lv + 1}</h3>
    <div class="cmp up" style="text-align:left;font-weight:500">
      IV mínimo de lo forjado: ${iv}<br>
      Probabilidad de shiny: ${a.shiny.toFixed(2)}% → <b>${b.shiny.toFixed(2)}%</b>${st}</div>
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
  const worst = sameLine(m.s).filter(x => !x.sh).sort((a, b) => ivScore(a) - ivScore(b))[0];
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
  modal(`<h3>⚒ Forjado</h3>${cmpPair(worst, m, 'Tu peor')}
    <div class="small">Tienes ${countSp(m.s)}/${maxSp(m.s)} de esta línea</div>
    <div class="row"><button id="kw">Capturar al mejor</button>
      <button class="red" id="kr">Liberar la nueva (+${sellPrice(m)})</button>
    </div>`, true);
  $('#kw').onclick = () => { replaceMon(worst, m); save(); renderTop(); closeModal(); };
  $('#kr').onclick = () => {
    S.gold += sellPrice(m); releaseXp(m);
    save(); renderTop(); renderTeam(); closeModal();
  };
}
