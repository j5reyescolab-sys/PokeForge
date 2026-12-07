// Hueco "+" vacío del equipo: elegir qué bicho del PC se añade (sin tener que ir al PC)

function showAddToTeam() {
  if (S.team.length >= TEAM_MAX) return toast('El equipo ya está lleno');
  if (!$('#modal').hidden) return; // hay otro panel abierto (p. ej. una criatura recién forjada)
  const list = S.pc.slice().sort((a, b) => power(b) - power(a)).slice(0, 30);
  if (!list.length) return toast('Aún no hay bichos en el PC: forja más con ⚒ FORJAR');
  const sub = m => `Nv.${m.lv} · ${ivPct(m)}%`;
  const cells = list.map(m => slotHtml(m, SPECIES[m.s].n, sub(m))).join('');
  modal(`<h3>Añadir al equipo (${S.team.length}/${TEAM_MAX})</h3>
    <div class="small">Toca un bicho para ponerlo en tu equipo. Salen primero los más fuertes del PC.
      Para elegir otro, ve a la pestaña PC.</div>
    <div class="grid">${cells}</div>
    <div class="row"><button id="ax">Cerrar</button></div>`);
  $('#ax').onclick = closeModal;
  $$('#modal .slot[data-u]').forEach(e => e.onclick = () => {
    const m = S.pc.find(x => x.u === +e.dataset.u);
    if (m && moveMon(m, false)) afterTeamChange(m, false);
  });
}

// Primera vez que un bicho va al PC habiendo huecos libres: explica cómo ponerlo en el equipo
function teamTip() {
  if (S.tipTeam || S.team.length >= TEAM_MAX) return;
  S.tipTeam = true;
  logLine('💡 Pulsa un hueco «+» del equipo (arriba) para añadir bichos del PC', 'up');
}
