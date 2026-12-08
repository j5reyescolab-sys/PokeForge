// Panel «🔎 Búsqueda de la forja»: perfiles con solo tres filtros (rareza, IV mínimo en % de 80 a
// 100 y naturalezas), búsqueda automática y opciones. Lógica en forge/filters.js y forge/search.js
let FF = null; // {i: índice del perfil guardado (-1 = nuevo), p: borrador}
const clone = o => JSON.parse(JSON.stringify(o));

function openFilters(i = S.fg.act) {
  const p = S.fg.prof[i];
  FF = { i: p ? i : -1, p: p ? clone(p) : newProfile('Búsqueda ' + (S.fg.prof.length + 1)) };
  showFilters();
}

// Cuadrícula 5×5 multi-selección: cada celda dice qué stat sube y cuál baja
function ffNatGrid(p) {
  const rows = [1, 2, 3, 4, 5].map(up => `<tr>${[1, 2, 3, 4, 5].map(dn => {
    const n = (up - 1) * 5 + dn - 1, neu = up === dn;
    return `<td class="ng ${neu ? 'neu' : ''} ${p.nat.includes(n) ? 'sel' : ''}" data-n="${n}">
      <b>${NATURES[n]}</b><i>${neu ? 'neutra' : `▲${STAT_NAMES[up]} ▼${STAT_NAMES[dn]}`}</i></td>`;
  }).join('')}</tr>`).join('');
  return `<table class="ngrid ffnat">${rows}</table>`;
}

// Deslizador del IV mínimo: 79 = sin mínimo; 80-100 = ese % (el mismo que enseña el juego)
const ffPctTxt = v => (v >= FG_PCT_MIN ? v + ' %' : 'sin mínimo');

function showFilters() {
  const p = FF.p;
  const profs = S.fg.prof.map((q, i) => `<button class="${i === FF.i ? '' : 'sec'}" data-i="${i}">
    ${i === S.fg.act ? '🎯 ' : ''}${q.n}</button>`).join('');
  const rars = [1, 2, 3, 4].map(r => `<button class="ffrar ${p.rar.includes(r) ? '' : 'sec'}" data-r="${r}">
    ${RARITY[r].n}</button>`).join('');
  modal(`<h3>🔎 Búsqueda de la forja</h3>
    <div class="row ffprof">${profs}${S.fg.prof.length < FG_MAX_PROF
      ? '<button class="sec" id="ffnew">＋ Nueva</button>' : ''}</div>
    <input id="ffname" maxlength="20" value="${p.n}" placeholder="Nombre de la búsqueda">
    <div class="ffcount" id="ffcount"></div>
    <details open><summary>📊 IV mínimo</summary>
      <div class="ffiv"><span>IV total</span><input type="range" id="ffpct" min="${FG_PCT_MIN - 1}" max="100"
        value="${p.pct || FG_PCT_MIN - 1}"><b id="ffpctv">${ffPctTxt(p.pct)}</b></div></details>
    <details open><summary>✨ Rareza</summary><div class="row ffrars">${rars}</div>
      <div class="small">Elige una o varias. Sin ninguna = cualquiera.</div>
      <div class="row"><button id="ffsh" class="${p.sh ? '' : 'sec'}">✨ Solo shiny</button></div></details>
    <details><summary>🧬 Naturalezas (<span id="ffnn">${p.nat.length}</span>)</summary>${ffNatGrid(p)}
      <div class="small">▲ sube un 10 % ese stat · ▼ lo baja. Elige una o varias.</div></details>
    <div class="ffopt">
      <label><input type="checkbox" id="fflock" ${S.fg.lock ? 'checked' : ''}> 🔒 Bloquear al cumplir</label>
      <label><input type="checkbox" id="ffstop" ${S.fg.stop ? 'checked' : ''}> ⏹ Parar la forja Auto</label>
      <label><input type="checkbox" id="ffhold" ${S.fg.queue ? 'checked' : ''}> 📦 Apilar las que hay que decidir (máx. 10)</label></div>
    <div class="row"><button id="ffsave">💾 Guardar</button>
      <button id="ffon" class="${FF.i === S.fg.act ? 'grn' : ''}">${
  FF.i >= 0 && FF.i === S.fg.act ? '🎯 Búsqueda ON' : '🎯 Activar búsqueda'}</button></div>
    <div class="row"><button class="sec" id="ffclr">🧹 Limpiar</button>
      ${FF.i >= 0 ? '<button class="red" id="ffdel">🗑 Borrar</button>' : ''}
      <button class="sec" id="ffhold2">📦 Pendientes ${S.hold.length}/${HOLD_MAX}</button>
      <button class="sec" id="ffx">Cerrar</button></div>`);
  $('#modal .box').classList.add('ficha', 'ffbox');
  bindFilters();
  ffCount();
}

// Contador en vivo: cuántas criaturas tuyas (equipo, PC y almacén) cumplen el borrador
function ffCount() {
  $('#ffnn').textContent = FF.p.nat.length;
  const n = profEmpty(FF.p) ? null : matches(FF.p).length;
  $('#ffcount').innerHTML = n === null ? 'Sin requisitos: elige algún filtro'
    : `<b>${n}</b> de ${allMons().length} criaturas cumplen`;
}

function ffSave() {
  FF.p.n = $('#ffname').value.replace(/[<>&"'`\\]/g, '').trim().slice(0, 20) || FF.p.n;
  if (FF.i < 0) { S.fg.prof.push(clone(FF.p)); FF.i = S.fg.prof.length - 1; } else S.fg.prof[FF.i] = clone(FF.p);
  save();
}

function bindFilters() {
  const p = FF.p;
  $$('.ffprof button[data-i]').forEach(b => b.onclick = () => openFilters(+b.dataset.i));
  if ($('#ffnew')) $('#ffnew').onclick = () => { FF = { i: -1, p: newProfile('Búsqueda ' + (S.fg.prof.length + 1)) }; showFilters(); };
  $('#ffpct').oninput = e => {
    const v = +e.target.value;
    p.pct = v >= FG_PCT_MIN ? v : 0;
    $('#ffpctv').textContent = ffPctTxt(v); ffCount();
  };
  $('#ffsh').onclick = e => {
    p.sh = p.sh ? 0 : 1; e.target.classList.toggle('sec', !p.sh); ffCount();
  };
  $$('.ffrar').forEach(b => b.onclick = () => {
    const r = +b.dataset.r;
    p.rar = p.rar.includes(r) ? p.rar.filter(x => x !== r) : [...p.rar, r];
    b.classList.toggle('sec', !p.rar.includes(r)); ffCount();
  });
  $$('.ffnat td').forEach(td => td.onclick = () => {
    const n = +td.dataset.n;
    p.nat = p.nat.includes(n) ? p.nat.filter(x => x !== n) : [...p.nat, n];
    td.classList.toggle('sel', p.nat.includes(n)); ffCount();
  });
  [['fflock', 'lock'], ['ffstop', 'stop'], ['ffhold', 'queue']].forEach(([id, k]) => {
    $('#' + id).onchange = e => { S.fg[k] = e.target.checked; save(); };
  });
  $('#ffsave').onclick = () => { ffSave(); toast(`Búsqueda «${p.n}» guardada`); showFilters(); };
  $('#ffon').onclick = () => {
    if (FF.i >= 0 && FF.i === S.fg.act) S.fg.act = -1;
    else {
      if (profEmpty(p)) return toast('Elige algún filtro antes de activar la búsqueda');
      ffSave(); S.fg.act = FF.i; toast(`🎯 Buscando «${p.n}»`);
    }
    save(); showFilters();
  };
  $('#ffclr').onclick = () => { FF.p = newProfile(p.n); showFilters(); };
  if ($('#ffdel')) $('#ffdel').onclick = () => {
    S.fg.prof.splice(FF.i, 1);
    S.fg.act = S.fg.act === FF.i ? -1 : S.fg.act > FF.i ? S.fg.act - 1 : S.fg.act;
    save(); openFilters(-1);
  };
  $('#ffhold2').onclick = () => showHold();
  $('#ffx').onclick = closeModal;
}
