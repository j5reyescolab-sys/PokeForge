// «Mejoras de forja»: capacidad del almacén de pendientes (1 → 3 → 5 → 10 → 20) con sus requisitos.
// Lógica y reglas en forge/hold.js (holdReq / holdUpgrade); aquí solo se pinta
function forgeUpHtml() {
  const lv = S.hcap || 0, cap = holdCap(), n = S.hold.length, req = holdReq();
  const steps = HOLD_CAPS.map((c, i) => `<span class="${i <= lv ? 'ok' : ''}">${c}</span>`).join(' → ');
  let next = '<div class="small">✅ Capacidad máxima alcanzada.</div>';
  if (req) {
    const u = HOLD_UP[lv], done = [S.forgeLv >= u.forge, holdMedals() >= u.medals, S.gold >= u.gold];
    const pct = Math.round(done.filter(Boolean).length / done.length * 100);
    const row = (ok, t) => `<div class="small">${ok ? '✅' : '🔒'} ${t}</div>`;
    next = `<div class="small"><b>Siguiente mejora:</b> capacidad ${HOLD_CAPS[lv + 1]} criaturas ·
      ${req.length ? 'bloqueada' : 'lista'}</div>
      ${row(done[0], `Forja Nv.${u.forge} (${S.forgeLv})`)}${row(done[1], `${u.medals} medallas (${holdMedals()})`)}
      ${row(done[2], `${u.gold} 💰 (${S.gold})`)}
      <div class="prog"><i style="width:${pct}%"></i></div>
      <div class="row"><button id="hup" ${req.length ? 'disabled' : ''}>Mejorar · ${u.gold} 💰</button></div>`;
  }
  return `<div class="cmp up" style="text-align:left"><b>⬆ Mejoras de forja</b>
    <div class="small">Almacenamiento de criaturas: <b>${n}/${cap}</b> · ${steps}</div>
    <div class="small">Sirve para guardar lo que hay que decidir sin perderlo; nada se borra solo.</div>${next}</div>`;
}
