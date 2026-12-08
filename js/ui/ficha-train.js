// Pestaña 🏋 Entrenar de la ficha: EV (reparto manual con pesas, entrenamiento automático,
// reinicio con esponja) + caramelos y naturaleza (farm-use.js, natgrid.js)
const EVT_OPTS = () => [['', 'De la especie'], ['rol', 'Según su rol'],
  ...STAT_NAMES.map((n, i) => [String(i), n])];

// Borrador del reparto de EV (evPlan en farm/evitems.js): se edita libremente y solo se gasta al aceptar
let EVD = { u: 0, du: [0, 0, 0, 0, 0, 0] };
const evDu = m => (EVD.u === m.u ? EVD : (EVD = { u: m.u, du: [0, 0, 0, 0, 0, 0] })).du;

function evLine(m, i, du, plan, st, st2) {
  const g = plan[i], d = st2[i] - st[i];
  return `<tr><td>${STAT_NAMES[i]}</td>
    <td class="sbw"><div class="sb"><i class="pe" style="width:${m.ev[i] / EV_MAX_STAT * 100}%"></i>
      <i class="pe evd" style="width:${g / EV_MAX_STAT * 100}%"></i></div></td>
    <td class="ev">${m.ev[i]}${g ? `<b class="evg"> +${g}</b>` : ''}</td>
    <td class="evs">${st[i]}${d ? ` → <b>${st2[i]}</b>` : ''}</td>
    <td><button class="sec evb" data-i="${i}" data-a="-" ${du[i] ? '' : 'disabled'}>−</button>
      <button class="sec evb" data-i="${i}" data-a="+" ${evCanInc(m, du, i) ? '' : 'disabled'}>+${PESA_EV}</button>
      <button class="sec evb" data-i="${i}" data-a="max" ${evCanInc(m, du, i) ? '' : 'disabled'}>Máx</button></td></tr>`;
}
function trainHtml(m) {
  const sp = SPECIES[m.s].ev, cur = m.evT === undefined ? '' : String(m.evT);
  const opts = EVT_OPTS().map(([v, t]) =>
    `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('');
  const t = evTarget(m), du = evDu(m), plan = evPlan(m, du), st = calcStats(m);
  const st2 = calcStats(m, { ev: m.ev.map((e, i) => e + plan[i]) });
  return `<div class="small">EV <b>${evTotal(m)}/${EV_MAX_TOTAL}</b> (máx. ${EV_MAX_STAT} por stat;
    cada 4 EV = +1 al stat a Nv.100) · 🏋 Pesas ×${invN('pesa')}</div>
    <table class="fev">${STAT_NAMES.map((_, i) => evLine(m, i, du, plan, st, st2)).join('')}</table>
    <div class="small"><b>Reparto sin aceptar:</b> +${sum(plan)} EV · gasta <b>${sum(du)}</b> 🏋 (tienes ${invN('pesa')}).<br>Pon y quita lo que quieras; no se aplica hasta aceptar.</div>
    <div class="row"><button id="eva" ${sum(du) ? '' : 'disabled'}>✔ Aceptar reparto</button>
      <button class="sec" id="evu" ${sum(du) ? '' : 'disabled'}>↺ Deshacer</button></div>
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
      const du = evDu(m), i = +b.dataset.i, a = b.dataset.a;
      if (a === '-') du[i] = Math.max(0, du[i] - 1);
      else if (a === '+') du[i]++;
      else while (evCanInc(m, du, i)) du[i]++; // Máx: hasta donde quepa
      refreshFicha(m.u); // repinta la ficha sin cerrarla (borrador, nada se gasta aún)
    };
  });
  $('#evu').onclick = () => { EVD.du = [0, 0, 0, 0, 0, 0]; refreshFicha(m.u); };
  $('#eva').onclick = () => {
    const got = evAccept(m, evDu(m));
    EVD.du = [0, 0, 0, 0, 0, 0];
    toast(got ? `+${got} EV repartidos` : 'No cabía ningún EV');
    backToMon(m);
  };  $('#evt').onchange = e => {
    const v = e.target.value;
    if (v === '') delete m.evT; else m.evT = v === 'rol' ? 'rol' : +v;
    backToMon(m);
  };
  $('#evr').onclick = () => confirmSteps([{ t: '¿Reiniciar sus EV?', ok: 'Sí, a 0',
    d: `${SPECIES[m.s].n}: los ${evTotal(m)} EV vuelven a 0. Gasta 1 🧽.` }],
  () => { if (resetEv(m)) toast('EV reiniciados'); backToMon(m); });
  bindUse(m);
}
