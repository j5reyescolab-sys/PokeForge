// Ficha de una criatura: cabecera (imagen, nombre, nivel, tipos, rol, naturaleza, EXP) y 3
// pestañas: 📊 Stats (base · IV · EV · naturaleza · final), 🏋 Entrenar (ficha-train.js) y
// 🧬 Info (movimientos, habilidad, familia). Todo sale de statParts/calcStats (statcalc.js)
let FICHA_TAB = 'st';
const FICHA_TABS = [['st', '📊 Stats'], ['tr', '🏋 Entrenar'], ['in', '🧬 Info']];

const roleTag = s => { const r = ROLES[roleOf(s)]; return `<span class="role">${r.ico} ${r.n}</span>`; };
const fitTag = m => (natNeutral(m.nat) ? '' : `<span class="fit f${natFit(m.s, m.nat)}">${
  FIT_MARK[natFit(m.s, m.nat)] || '·'}</span>`);

function fichaHtml(m) {
  const body = FICHA_TAB === 'tr' ? trainHtml(m) : FICHA_TAB === 'in' ? infoHtml(m) : statTabHtml(m);
  const tabs = FICHA_TABS.map(([k, t]) =>
    `<button class="ftab ${k === FICHA_TAB ? 'on' : ''}" data-t="${k}">${t}</button>`).join('');
  return `<div class="card fhead">${img(m, 'big')}<div>
    <span class="mhead"><b>${m.sh ? '✨' : ''}${SPECIES[m.s].n}</b> Nv.${m.lv} ${rarTag(m.s)}</span>
    <span class="mtypes">${typeTags(m.s)}</span>
    <div class="frole">${roleTag(m.s)} ${natLabel(m)}${fitTag(m)}</div>
    ${xpBar(m)}<div class="small xpt">${xpText(m)}</div></div></div>
    <div class="ftabs">${tabs}</div><div class="fbody">${body}</div>`;
}

// Fila de un stat: base de la especie, IV, EV, final + barra con lo que aporta cada parte
function statLine(m, p, i, sc) {
  const w = x => `${Math.max(0, x) / sc * 100}%`, iv = m.iv[i];
  const seg = (c, x) => `<i class="${c}" style="width:${w(x)}"></i>`;
  const bar = seg('pb', p.base) + seg('pi', p.iv) + seg('pe', p.ev) + seg('pn', p.nat + p.sh)
    + (p.nat < 0 ? seg('px', -p.nat) : '');
  return `<tr><td class="${natCls(m, i)}">${STAT_NAMES[i]}${natMark(m, i)}</td>
    <td>${SPECIES[m.s].b[i]}</td><td class="ivn">${iv}${iv === IV_MAX ? '★' : ''}</td>
    <td class="ev">${m.ev[i]}</td><td class="fin">${p.total}</td>
    <td class="sbw"><div class="sb">${bar}</div></td></tr>`;
}

function statTabHtml(m) {
  const P = statParts(m), sc = Math.max(...P.map(p => p.total + Math.max(0, -p.nat)));
  const rows = P.map((p, i) => statLine(m, p, i, sc)).join('');
  const kin = sameLine(m.s).filter(o => o !== m).length;
  return `<table class="fst"><tr class="fsh"><td>Stat</td><td>Base</td><td>IV</td><td>EV</td>
    <td>Final</td><td><span class="lg pb"></span>base <span class="lg pi"></span>IV
    <span class="lg pe"></span>EV <span class="lg pn"></span>nat.</td></tr>${rows}</table>
    <div class="small fsum">IV <b>${ivTotal(m)}/186 (${ivPct(m)}%)</b> · ★ ${ivPerfect(m)}
      perfectas · EV <b>${evTotal(m)}/${EV_MAX_TOTAL}</b> · Base total ${sum(SPECIES[m.s].b)}
      · Poder ${power(m)}</div>
    ${kin ? `<div class="row"><button class="sec" id="fcmp">⚖ Comparar con otro de su línea
      </button></div>` : ''}`;
}

// Movimientos (los ataques que usa en combate), habilidad y familia evolutiva
function infoHtml(m) {
  const st = stats(m), phys = st[1] >= st[3];
  const cat = phys ? 'físico (Atq)' : 'especial (AtE)';
  const mv = SPECIES[m.s].t.map(t => `<div class="mv"><span class="type"
    style="background:${TYPES[t]}">${TYPE_ICON[t]} ${t}</span> ${cat} · potencia 60</div>`).join('');
  return `<h4>Movimientos</h4>${mv}
    <div class="small">En combate usa el de su tipo más eficaz contra el rival.</div>
    <h4>Habilidad</h4><div class="small">Sin habilidad (próximamente).</div>
    <h4>Familia</h4>${familyHtml(m)}`;
}

function familyHtml(m) {
  const r = lineRoot(m.s), n = lineLen(m.s), out = [];
  for (let k = 0; k < n; k++) {
    const id = r + k, seen = S.dex[id], have = owned().filter(o => o.s === id).length;
    if (k) out.push(`<span class="fam-lv">Nv.${SPECIES[id - 1].e}<br>→</span>`);
    out.push(`<div class="fam ${id === m.s ? 'cur' : have ? 'own' : ''}">
      ${seen ? `<img class="spr" src="${sprite(id)}">` : '<b class="unk">?</b>'}
      <span>${seen ? SPECIES[id].n : '???'}</span><em>${have ? '✔ ×' + have : '—'}</em></div>`);
  }
  return `<div class="famrow">${out.join('')}</div>`;
}

// Eventos de la ficha (pestañas, comparar y la pestaña Entrenar)
function bindFicha(m, list) {
  $$('.ftab').forEach(b => {
    b.onclick = () => { FICHA_TAB = b.dataset.t; showMon(m.u, list, true); };
  });
  if ($('#fcmp')) $('#fcmp').onclick = () => compareMon(m);
  if (FICHA_TAB === 'tr') bindTrain(m);
}

// Compara con el mejor (IV) de los demás de su línea: mismas tarjetas que la forja
function compareMon(m) {
  const o = sameLine(m.s).filter(x => x !== m).sort((a, b) => ivScore(b) - ivScore(a))[0];
  if (!o) return;
  modal(`<h3>⚖ Comparar</h3>${cmpPair(o, m, 'Otro')}
    <div class="row"><button class="sec" id="fx">Volver</button></div>`);
  $('#fx').onclick = () => backToMon(m);
}
