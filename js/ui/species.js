// Ficha de especie (Dex): stats base, evolución y dónde encontrarla con su probabilidad.
// Las probabilidades usan el mismo reparto que pickSpecies (peso 1/rareza^1.6 dentro del grupo).

const pickWeight = s => 1 / (SPECIES[s].r ** 1.6);
// % de que salga la especie id al elegir de un grupo (las repetidas pesan por cada aparición)
function pickShare(pool, id) {
  const tot = sum(pool.map(pickWeight));
  return pool.filter(x => x === id).length * pickWeight(id) / tot * 100;
}
const pct = p => (p < 1 ? p.toFixed(1) : Math.round(p)) + '%';

// Dónde se consigue: lista de {txt, val, lock}
function whereRows(id) {
  const rows = [];
  ZONES.forEach((z, zi) => {
    const lock = zi > S.maxZone;
    if (z.pool.includes(id)) {
      const txt = `🗺 ${z.n} · Nv.${z.lv[0]}-${z.lv[1]}`;
      rows.push({ txt, val: pct(pickShare(z.pool, id)), lock });
    }
    const b = z.boss.team.find(([s]) => s === id);
    if (b) rows.push({ txt: `⚔ Jefe de ${z.n}: ${z.boss.n}`, val: `Nv.${b[1]}`, lock });
  });
  const fp = forgePool();
  if (fp.includes(id)) rows.push({ txt: '⚒ Forja (ahora)', val: pct(pickShare(fp, id)) });
  else if (STARTERS.includes(id)) rows.push({ txt: '⚒ Forja', val: 'Forja Nv.3', lock: true });
  else {
    const z = ZONES.find(zz => zz.pool.includes(id));
    if (z) rows.push({ txt: `⚒ Forja: al desbloquear ${z.n}`, val: '—', lock: true });
  }
  const rz = ZONES.find(zz => (zz.rare || []).includes(id));
  if (rz) {
    const n = new Set(ZONES.flatMap(zz => zz.rare || [])).size;
    rows.push({ txt: `⚒ Forja (rara): ${rz.n}`, val: pct(FORGE_RARE * 100 / n),
      lock: ZONES.indexOf(rz) > S.maxZone });
  }
  FARM_KEYS.forEach(k => {
    const pool = farmPool(FARM[k].type);
    if (!pool.includes(id)) return;
    const p = FARM[k].strong ? (farmTop(pool).includes(id) ? 100 / 3 : 0) : pickShare(pool, id);
    if (p) rows.push({ txt: `🌾 Granja: ${FARM[k].n}`, val: pct(p) });
  });
  return rows;
}

function evoText(id) {
  const sp = SPECIES[id], prev = SPECIES[id - 1];
  const to = sp.e ? `Evoluciona a ${SPECIES[id + 1].n} (Nv.${sp.e})` : '';
  const from = prev && prev.e ? `Viene de ${prev.n} (Nv.${prev.e})` : '';
  return [from, to].filter(Boolean).join(' · ') || 'No evoluciona';
}

function showSpecies(id, shiny = false) {
  const sp = SPECIES[id], seen = shiny || S.dex[id] === 2;
  const dex = shiny ? S.dexS : S.dex; // las flechas pasan por las especies ya conocidas
  const list = Object.keys(dex).filter(k => dex[k]).map(Number).sort((a, b) => a - b);
  const rows = sp.b.map((v, i) => `<tr><td>${STAT_NAMES[i]}</td><td>${v}</td>
    <td><div class="ivb"><i style="width:${Math.min(100, v / 1.6)}%"></i></div></td></tr>`).join('');
  const where = whereRows(id).map(r => `<div class="wr ${r.lock ? 'lock' : ''}">
    <span>${r.lock ? '🔒 ' : ''}${r.txt}</span><b>${r.val}</b></div>`).join('');
  const spr = `<img class="spr big ${seen ? '' : 'seen'}" src="${sprite(id, shiny)}">`;
  modal(`<div class="card">${spr}<div>
    <b>N.º ${id} ${shiny ? '✨ ' : ''}${sp.n}</b> ${rarTag(id)} ${typeTags(id)}
    <div class="small">${evoText(id)} · Poder base ${sum(sp.b)}</div>
    <table>${rows}</table></div></div>
    <h4 class="wh">Dónde encontrarlo</h4>
    ${where || '<div class="small">Solo se consigue evolucionando.</div>'}
    <div class="small">Probabilidad por rival o por forja. 🔒 = aún bloqueado.</div>
    <div class="row"><button id="sx">Cerrar</button></div>${navHtml(list, id)}`);
  $('#sx').onclick = closeModal;
  bindNav(list, id, nid => showSpecies(nid, shiny));
}
