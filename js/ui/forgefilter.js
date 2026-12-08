// Panel «🔎 Búsqueda de la forja»: editor de perfiles (IV, naturalezas, criatura), perfiles
// guardados, búsqueda automática y opciones. Lógica en forge/filters.js y forge/search.js
let FF = null; // {i: índice del perfil guardado (-1 = nuevo), p: borrador}
const clone = o => JSON.parse(JSON.stringify(o));

function openFilters(i = S.fg.act) {
  const p = S.fg.prof[i];
  FF = { i: p ? i : -1, p: p ? clone(p) : newProfile('Búsqueda ' + (S.fg.prof.length + 1)) };
  showFilters();
}

const ffOpts = (list, cur) => list.map(([v, t]) =>
  `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${t}</option>`).join('');

// Cuadrícula 5×5 multi-selección: cada celda dice qué stat sube y cuál baja
function ffNatGrid(p) {
  const rows = [1, 2, 3, 4, 5].map(up => `<tr>${[1, 2, 3, 4, 5].map(dn => {
    const n = (up - 1) * 5 + dn - 1, neu = up === dn;
    return `<td class="ng ${neu ? 'neu' : ''} ${p.nat.includes(n) ? 'sel' : ''}" data-n="${n}">
      <b>${NATURES[n]}</b><i>${neu ? 'neutra' : `▲${STAT_NAMES[up]} ▼${STAT_NAMES[dn]}`}</i></td>`;
  }).join('')}</tr>`).join('');
  return `<table class="ngrid ffnat">${rows}</table>`;
}

function ffIvRow(label, i, max, val) {
  return `<div class="ffiv"><span>${label}</span><input type="range" min="0" max="${max}"
    value="${val}" data-i="${i}"><b>${val || '—'}</b></div>`;
}

function showFilters() {
  const p = FF.p, seen = SPECIES.map((s, id) => id).filter(id => id && S.dex[id]);
  const profs = S.fg.prof.map((q, i) => `<button class="${i === FF.i ? '' : 'sec'}" data-i="${i}">
    ${i === S.fg.act ? '🎯 ' : ''}${q.n}</button>`).join('');
  const lines = [...[1, 2, 3, 4, 5, 0].map(i => ffIvRow(STAT_NAMES[i], i, 31, p.iv[i]))];
  modal(`<h3>🔎 Búsqueda de la forja</h3>
    <div class="row ffprof">${profs}${S.fg.prof.length < FG_MAX_PROF
      ? '<button class="sec" id="ffnew">＋ Nueva</button>' : ''}</div>
    <input id="ffname" maxlength="20" value="${p.n}" placeholder="Nombre de la búsqueda">
    <div class="ffcount" id="ffcount"></div>
    <details open><summary>📊 IV mínimos (0-31)</summary>
      ${ffIvRow('Total', 'tot', 186, p.tot)}${lines.join('')}</details>
    <details><summary>🧬 Naturalezas (<span id="ffnn">${p.nat.length}</span>)</summary>${ffNatGrid(p)}
      <div class="small">▲ sube un 10 % ese stat · ▼ lo baja. Elige una o varias.</div></details>
    <details><summary>🐾 Criatura</summary>
      <select id="ffsp"><option value="0">Cualquier especie</option>${
  ffOpts(seen.map(id => [id, SPECIES[id].n]), p.sp)}</select>
      <select id="ffty"><option value="">Cualquier tipo</option>${
  ffOpts(Object.keys(TYPES).map(t => [t, `${TYPE_ICON[t]} ${t}`]), p.ty)}</select>
      <select id="ffrar"><option value="0">Cualquier rareza</option>${
  ffOpts([1, 2, 3, 4].map(r => [r, RARITY[r].n]), p.rar)}</select>
      <select id="ffrole"><option value="">Cualquier rol</option>${
  ffOpts(Object.keys(ROLES).map(k => [k, `${ROLES[k].ico} ${ROLES[k].n}`]), p.role)}</select>
      <select id="ffsh">${ffOpts([[0, 'Shiny o no'], [1, '✨ Solo shiny']], p.sh)}</select>
      ${ffIvRow('Nivel mín.', 'lv', 100, p.lv)}
      <div class="small">Habilidad: aún no existen habilidades en el juego.</div></details>
    <div class="ffopt">
      <label><input type="checkbox" id="fflock" ${S.fg.lock ? 'checked' : ''}> 🔒 Bloquear al cumplir</label>
      <label><input type="checkbox" id="ffstop" ${S.fg.stop ? 'checked' : ''}> ⏹ Parar la forja Auto</label>
      <label><input type="checkbox" id="ffhold" ${S.fg.queue ? 'checked' : ''}> 📦 Apilar las que hay que decidir (máx. 10)</label></div>
    <div class="row"><button id="ffsave">💾 Guardar</button>
      <button id="ffon" class="${FF.i === S.fg.act ? 'grn' : ''}">${
  FF.i >= 0 && FF.i === S.fg.act ? '🎯 Búsqueda ON' : '🎯 Activar búsqueda'}</button></div>
    <div class="row"><button class="sec" id="ffclr">🧹 Limpiar</button>
      ${FF.i >= 0 ? '<button class="red" id="ffdel">🗑 Borrar</button>' : ''}
      <button class="sec" id="ffhold2">📦 Acumuladas ${S.hold.length}/${HOLD_MAX}</button>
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
  const p = FF.p, chg = fn => e => { fn(e.target); ffCount(); };
  $$('.ffprof button[data-i]').forEach(b => b.onclick = () => openFilters(+b.dataset.i));
  if ($('#ffnew')) $('#ffnew').onclick = () => { FF = { i: -1, p: newProfile('Búsqueda ' + (S.fg.prof.length + 1)) }; showFilters(); };
  $$('.ffiv input').forEach(inp => inp.oninput = chg(t => {
    const k = t.dataset.i, v = +t.value;
    if (k === 'tot' || k === 'lv') p[k] = v; else p.iv[+k] = v;
    t.nextElementSibling.textContent = v || '—';
  }));
  $$('.ffnat td').forEach(td => td.onclick = () => {
    const n = +td.dataset.n;
    p.nat = p.nat.includes(n) ? p.nat.filter(x => x !== n) : [...p.nat, n];
    td.classList.toggle('sel', p.nat.includes(n)); ffCount();
  });
  [['ffsp', 'sp', Number], ['ffty', 'ty', String], ['ffrar', 'rar', Number], ['ffrole', 'role', String],
    ['ffsh', 'sh', Number]].forEach(([id, k, f]) => { $('#' + id).onchange = chg(t => { p[k] = f(t.value); }); });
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
  $('#ffclr').onclick = () => { FF.p = Object.assign(newProfile(p.n), {}); showFilters(); };
  if ($('#ffdel')) $('#ffdel').onclick = () => {
    S.fg.prof.splice(FF.i, 1);
    S.fg.act = S.fg.act === FF.i ? -1 : S.fg.act > FF.i ? S.fg.act - 1 : S.fg.act;
    save(); openFilters(-1);
  };
  $('#ffhold2').onclick = () => showHold();
  $('#ffx').onclick = closeModal;
}
