// Ficha de una ruta (lista y tarjeta del mapa): bioma, oleadas, especies con su probabilidad,
// tipos, jefe (tipos, debilidades, resistencias, rasgos, dificultad), nivel recomendado,
// recompensas y requisitos. Datos: data/encounters.js, battle/bosses.js, battle/rewards.js
const icT = t => `<span title="${t}">${TYPE_ICON[t]}</span>`;
const icTs = l => l.map(icT).join('') || '—';

// Bichos de la ruta con su % (en gris los que aún no tienes). Pulsarlos abre su ficha
function zoneMons(zi) {
  return `<div class="odds">${encOdds(zi).map(({ s, p }) => `<span>
    <img class="mini ${S.dex[s] === 2 ? '' : 'no'}" data-s="${s}" title="${SPECIES[s].n}"
    src="${sprite(s)}">${Math.round(p * 100)}%</span>`).join('')}</div>`;
}

// Qué abre vencer al jefe: la ruta siguiente y los niveles de forja que piden esta ruta
function unlocksTxt(zi) {
  const next = ZONES[zi + 1], fl = FORGE_REQ.map((z, n) => (z === zi + 1 ? n + 2 : 0)).filter(x => x);
  return [next && `🗺 ${next.n}`, ...fl.map(n => `⚒ mejorar Forja a Nv.${n}`)]
    .filter(x => x).join(' · ') || '—';
}

// Resumen corto (siempre visible) + la ficha completa plegada
function routeSumHtml(zi) {
  const z = ZONES[zi], p = bossProfile(zi, S.mode);
  return `<span class="small">Nv. ${z.lv[0]}-${z.lv[1]} · ${z.boss.n} ${icTs(p.aceTypes)}
    · débil a ${icTs(p.weak)}</span>
    <details><summary class="small">ℹ Especies, jefe y premios</summary>${routeInfoHtml(zi)}
    </details>`;
}

function routeInfoHtml(zi) {
  const z = ZONES[zi], [bn, bi] = biomeOf(zi), p = bossProfile(zi, S.mode);
  const rw = routeRewards(zi), tr = p.traits.map(k => BOSS_TRAITS[k]);
  const fr = (zi > 0 ? `Vencer a ${ZONES[zi - 1].boss.n}` : 'Ninguno');
  const rare = (z.rare || []).length ? ` · forja rara: ${z.rare.map(s => SPECIES[s].n).join(', ')}` : '';
  return `<dl class="rinfo">
    <dt>Bioma</dt><dd>${bi} ${bn} · 10 oleadas (la 10.ª, jefe)</dd>
    <dt>Nivel</dt><dd>rivales ${z.lv[0]}-${z.lv[1]} · recomendado ${z.lv[1]}+</dd>
    <dt>Tipos</dt><dd>${icTs(encTypes(zi))}</dd>
    <dt>Jefe</dt><dd>${p.n} · Nv.${p.lv} · ${'★'.repeat(p.stars)}${'☆'.repeat(5 - p.stars)}<br>
      ${icTs(p.types)} · débil a ${icTs(p.weak)} · resiste ${icTs(p.resist)}<br>
      ${tr.map(t => `<span title="${t.d}">${t.ico} ${t.n}</span>`).join(' · ')}
      · vida ×${p.hp.toFixed(2).replace(/0$/, '')}</dd>
    <dt>Premios</dt><dd>💰${rw.wave}/oleada · jefe 💰${rw.boss[0]} 💎${rw.boss[1]}<br>
      ${rw.routeDone ? '🏅 completada' : `🏅 1.ª vez: 💎${rw.route} 🪽1`}
      · ${rw.perfDone ? '✨ perfecta' : `✨ sin caídos: 💎${RW.perfCry} 🏋${RW.perfPesa}`}</dd>
    <dt>Requisito</dt><dd>${fr}</dd>
    <dt>Abre</dt><dd>${unlocksTxt(zi)}${rare}</dd></dl>
    ${zoneMons(zi)}`;
}
