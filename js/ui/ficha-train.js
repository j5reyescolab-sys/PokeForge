// Pestaña 🏋 Entrenar de la ficha: EV (reparto manual con pesas, entrenamiento automático,
// reinicio con esponja) + caramelos y naturaleza (farm-use.js, natgrid.js)
const EVT_OPTS = () => [['', 'De la especie'], ['rol', 'Según su rol'],
  ...STAT_NAMES.map((n, i) => [String(i), n])];

function evLine(m, i) {
  const room = evRoom(m, i), dis = invN('pesa') < 1 || room < 1 ? 'disabled' : '';
  return `<tr><td>${STAT_NAMES[i]}</td>
    <td class="sbw"><div class="sb">
      <i class="pe" style="width:${m.ev[i] / EV_MAX_STAT * 100}%"></i></div></td>
    <td class="ev">${m.ev[i]}</td>
    <td><button class="sec evb" data-i="${i}" data-n="1" ${dis}>+${PESA_EV}</button>
      <button class="sec evb" data-i="${i}" data-n="max" ${dis}>Máx</button></td></tr>`;
}

function trainHtml(m) {
  const sp = SPECIES[m.s].ev, cur = m.evT === undefined ? '' : String(m.evT);
  const opts = EVT_OPTS().map(([v, t]) =>
    `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('');
  const t = evTarget(m);
  return `<div class="small">EV <b>${evTotal(m)}/${EV_MAX_TOTAL}</b> (máx. ${EV_MAX_STAT} por stat;
    cada 4 EV = +1 al stat a Nv.100) · 🏋 Pesas ×${invN('pesa')}</div>
    <table class="fev">${STAT_NAMES.map((_, i) => evLine(m, i)).join('')}</table>
    <div class="small">🎯 Entrenamiento automático (EV de cada combate):
      <select id="evt">${opts}</select><br>Ahora van a: <b>${
  STAT_NAMES[t >= 0 ? t : sp[0]]}</b>${t < 0 ? ` (la especie da +${sp[1]})` : ''}</div>
    <div class="row"><button class="sec" id="evr" ${invN('evr') < 1 || !evTotal(m) ? 'disabled' : ''}>
      🧽 Reiniciar EV <b>×${invN('evr')}</b></button></div>
    ${useButtonsHtml(m)}`;
}

function bindTrain(m) {
  $$('.evb').forEach(b => {
    b.onclick = () => {
      const got = usePesas(m, +b.dataset.i, b.dataset.n === 'max' ? Infinity : 1);
      if (got) toast(`+${got} EV en ${STAT_NAMES[+b.dataset.i]}`);
      backToMon(m);
    };
  });
  $('#evt').onchange = e => {
    const v = e.target.value;
    if (v === '') delete m.evT; else m.evT = v === 'rol' ? 'rol' : +v;
    backToMon(m);
  };
  $('#evr').onclick = () => confirmSteps([{ t: '¿Reiniciar sus EV?', ok: 'Sí, a 0',
    d: `${SPECIES[m.s].n}: los ${evTotal(m)} EV vuelven a 0. Gasta 1 🧽.` }],
  () => { if (resetEv(m)) toast('EV reiniciados'); backToMon(m); });
  bindUse(m);
}
