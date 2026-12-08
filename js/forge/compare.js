// Comparación lado a lado de lo forjado con tu mejor ejemplar de la línea.
// Manda el IV (lo único que no se puede cambiar): el veredicto y las flechas por stat
// comparan IVs; el valor del stat (con nivel y naturaleza) sale a título informativo.
// Verde ▲ = mejor IV en ese stat que el otro; rojo ▼ = peor

function cmpCard(m, other, label, verdict) {
  const st = stats(m);
  const rows = STAT_NAMES.map((n, i) => {
    const d = Math.sign(m.iv[i] - other.iv[i]);
    const mark = d > 0 ? '▲' : d < 0 ? '▼' : '=';
    return `<tr class="${d > 0 ? 'hi' : d < 0 ? 'lo' : ''}">
      <td class="${natCls(m, i)}">${n}${natMark(m, i)}</td><td class="sv">${st[i]}</td>
      <td>IV ${m.iv[i]}</td><td>${mark}</td></tr>`;
  }).join('');
  const tag = verdict > 0 ? '✅ MEJOR' : verdict < 0 ? '❌ PEOR' : '＝ IGUAL';
  return `<div class="cc r${SPECIES[m.s].r} ${verdict > 0 ? 'good' : verdict < 0 ? 'bad' : ''}">
    <div class="tag">${label}<br>${tag}</div>${img(m)}
    <b>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</b>
    <div class="small"><b>IV ${ivPct(m)}% (${ivScore(m)}/186)</b><br>Nv.${m.lv} · Poder ${power(m)}
      <br>${natLabel(m)}</div>
    <table>${rows}</table></div>`;
}

// Izquierda: el que ya tienes · Derecha: el recién forjado
function cmpPair(old, m, oldLabel = 'Tu mejor') {
  const v = Math.sign(ivScore(m) - ivScore(old));
  return `<div class="cmpPair">${cmpCard(old, m, oldLabel, -v)}${cmpCard(m, old, 'Nueva', v)}</div>`;
}
