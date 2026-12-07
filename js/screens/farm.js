// Pantalla Granja: 5 jefes de farmeo con tickets diarios (los objetos se usan en el detalle)

function bossHtml(k) {
  const p = FARM[k], t = farmTier(k), tk = farmTickets(k), sp = farmSpec(k);
  const comp = p.waves.join(' · ');
  const tickets = '🎟'.repeat(tk) + '▫'.repeat(FARM_TICKETS - tk);
  return `<div class="post"><div class="ph">${p.ico} <b>${p.n}</b>
      <span class="type" style="background:${TYPES[p.type]}">${TYPE_ICON[p.type]} ${p.type}</span>
      <span class="tier">Nivel ${t}</span></div>
    <div class="small">${FARM_WAVES} oleadas de ${comp} rival${p.waves[2] > 1 ? 'es' : ''}
      · ~Nv.${sp.lv}<br>Recompensa: <b>+${farmReward(k)} ${p.unit} ${p.ico}</b></div>
    <div class="row"><span class="tk">${tickets}</span>
      <button data-k="${k}" ${tk < 1 ? 'disabled' : ''}>⚔ Combatir</button></div></div>`;
}

SCREENS.farm = {
  html() {
    const i = FD().inv;
    return `<h3>🌾 Granja</h3>
      <section class="teamBox"><h3>Equipo para combatir <span class="tabs">${teamTabsHtml()}</span></h3>
        <div class="small">Pelean tus ${S.team.length} del equipo ${S.teamNo}, uno tras otro; la vida
          se arrastra entre oleadas.</div></section>
      <div class="small">Cada jefe da ${FARM_TICKETS} 🎟 al día. Cada victoria lo hace más fuerte y su
        recompensa mayor.</div>
      <div class="small">Tus objetos: 🍬 ${i.candy} · 🪽 ${i.mint}${CANDIES.filter(c => c.xp).map(c => ` · ${c.ico} ${invN(c.k)}`).join('')}. Se usan desde el
        detalle de cada criatura (toca una en el PC o en el equipo).</div>
      ${FARM_KEYS.map(bossHtml).join('')}`;
  },
  bind() {
    bindTeamTabs('farm');
    $$('.post button[data-k]').forEach(b => b.onclick = () => farmFight(b.dataset.k));
  },
};
