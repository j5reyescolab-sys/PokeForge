// Comparar 2-4 criaturas acumuladas: IV, naturaleza, stats reales, rol, % de perfección y
// aptitud para atacante físico / especial / tanque. NO decide por el IV total: puntúa los stats
// que cada papel necesita con los valores reales (nivel, IV y naturaleza). forge/filters.js
const maxIdx = vals => vals.reduce((b, v, i) => (v > vals[b] ? i : b), 0);

// Celda de una fila: la mejor (y no empatada) en verde
function cmpRow(label, vals, fmt = v => v) {
  const top = Math.max(...vals), many = vals.filter(v => v === top).length < vals.length;
  return `<tr><th>${label}</th>${vals.map(v =>
    `<td class="${many && v === top ? 'best' : ''}">${fmt(v)}</td>`).join('')}</tr>`;
}

function showHoldCompare(list) {
  if (list.length < 2) return showHold();
  const st = list.map(m => calcStats(m));
  const head = list.map(m => `<th>${img(m)}<br><small>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</small></th>`).join('');
  const stat = STAT_NAMES.map((n, i) =>
    cmpRow(`${n} IV`, list.map(m => m.iv[i])) + cmpRow(`${n} stat`, st.map(s => s[i]))).join('');
  const fits = Object.keys(FIT).map(k => {
    const v = list.map(m => fitScore(m, k)), b = maxIdx(v);
    return `<tr><th>${FIT[k].ico} ${FIT[k].n}</th>${v.map((x, i) =>
      `<td class="${i === b ? 'best' : ''}">${x}${i === b ? ' ★' : ''}</td>`).join('')}</tr>`;
  }).join('');
  modal(`<h3>⚖ Comparar acumuladas</h3><div class="cmpwrap"><table class="cmpn">
    <tr><th></th>${head}</tr>
    <tr><th>Naturaleza</th>${list.map(m => `<td>${natLabel(m)}</td>`).join('')}</tr>
    <tr><th>Rol</th>${list.map(m => `<td>${ROLES[roleOf(m.s)].ico} ${ROLES[roleOf(m.s)].n}</td>`).join('')}</tr>
    ${cmpRow('Perfección', list.map(ivPct), v => v + ' %')}
    ${cmpRow('IV total', list.map(ivScore), v => v + '/186')}
    ${cmpRow('IV de su rol', list.map(roleIvPct), v => v + ' %')}
    ${stat}${fits}</table></div>
    <div class="small">★ = mejor para ese papel según los stats reales (no solo el IV total).
      Verde = mejor valor de la fila.</div>
    <div class="row"><button id="hcx">Volver</button></div>`);
  $('#modal .box').classList.add('ficha', 'ffbox');
  $('#hcx').onclick = showHold;
}
