// Cuadrícula 5x5 de naturalezas (filas = stat que sube +10 %, columnas = el que baja −10 %;
// la diagonal es neutra). Marca la actual, la elegida y cómo encaja con el rol (natFit).
// Al elegir una se ve la previsualización de stats (calcStats con esa naturaleza) antes de gastar
// la menta. Se abre desde la ficha → Entrenar → 🪽 Naturaleza
const FIT_MARK = { 2: '★', 1: '✓', 0: '', '-1': '✗' };

function natCell(m, n, sel) {
  const neu = natNeutral(n), f = natFit(m.s, n);
  const cls = ['ng', neu ? 'neu' : 'f' + f, n === m.nat ? 'cur' : '', n === sel ? 'sel' : ''];
  return `<td class="${cls.join(' ')}" data-n="${n}"><b>${NATURES[n]}</b>
    <i>${neu ? 'neutra' : '+10% −10%'}</i><u>${FIT_MARK[f]}</u></td>`;
}

function natGridHtml(m, sel) {
  const st = [1, 2, 3, 4, 5];
  const head = st.map(i => `<th class="nd">▼${STAT_NAMES[i]}</th>`).join('');
  const rows = st.map(up => `<tr><th class="nu">▲${STAT_NAMES[up]}</th>${
    st.map(dn => natCell(m, (up - 1) * 5 + dn - 1, sel)).join('')}</tr>`).join('');
  return `<table class="ngrid"><tr><th></th>${head}</tr>${rows}</table>`;
}

// Stats ahora → con la naturaleza n (mismo cálculo que el combate)
function natPreviewHtml(m, n) {
  const a = stats(m), b = calcStats(m, { nat: n });
  const rows = STAT_NAMES.map((s, i) => {
    const d = b[i] - a[i], c = d > 0 ? 'nu' : d < 0 ? 'nd' : '';
    return `<tr><td>${s}</td><td>${a[i]}</td><td>→</td><td class="${c}">${b[i]}</td>
      <td class="${c}">${d ? (d > 0 ? '+' : '') + d : ''}</td></tr>`;
  }).join('');
  return `<table class="npv">${rows}</table>`;
}

function pickNature(m, sel = m.nat) {
  const same = sel === m.nat, ok = !same && invN('mint') > 0;
  const txt = same ? 'Es la actual' : `Cambiar a ${NATURES[sel]} (1 🪽 · tienes ${invN('mint')})`;
  modal(`<h3>🪽 Naturaleza · ${SPECIES[m.s].n}</h3>
    <div class="small">Rol ${roleTag(m.s)} · ★ ideal · ✓ buena · ✗ baja un stat que su rol usa ·
      <span class="ngk cur">actual</span> <span class="ngk sel">elegida</span></div>
    ${natGridHtml(m, sel)}
    <div class="small">${natLabel(m)} → ${natLabel({ nat: sel })}</div>${natPreviewHtml(m, sel)}
    <div class="row"><button id="fok" ${ok ? '' : 'disabled'}>${txt}</button>
      <button class="sec" id="fx">Volver</button></div>`);
  $('#modal .box').classList.add('ficha');
  $$('.ngrid td.ng').forEach(td => { td.onclick = () => pickNature(m, +td.dataset.n); });
  $('#fx').onclick = () => backToMon(m);
  $('#fok').onclick = () => {
    if (useMint(m, sel)) { toast(`Naturaleza: ${NATURES[sel]}`); backToMon(m); }
  };
}
