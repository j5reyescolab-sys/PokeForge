// Equipos guardados (1-5): S.teamNo = el activo, S.teams[n] = ids (u) de sus miembros.
// S.team sigue siendo el equipo activo; al cambiar se intercambian miembros con el PC.
const TEAM_SLOTS = 5;

// Líder (1.º) del equipo n, o undefined si ese equipo aún no existe / ya no está
function teamLeader(n) {
  if (n === S.teamNo) return S.team[0];
  const u = (S.teams[n] || [])[0];
  return owned().find(m => m.u === u);
}

// Pestañas 1-5 con el líder de cada equipo (PC y Granja)
function teamTabsHtml() {
  return Array.from({ length: TEAM_SLOTS }, (_, i) => {
    const n = i + 1, lead = teamLeader(n);
    return `<button data-t="${n}" class="${S.teamNo === n ? 'on' : ''}">
      ${lead ? img(lead) : ''}<b>${n}</b></button>`;
  }).join('');
}

// Al tocar una pestaña: cambia de equipo, reinicia la oleada y repinta la pantalla `scr`
function bindTeamTabs(scr) {
  $$('.tabs button').forEach(b => b.onclick = () => {
    if (FARMRUN) return toast('No puedes cambiar de equipo en pleno combate de granja');
    if (!setTeam(+b.dataset.t)) return;
    save();
    if (scr === 'farm') B = null; // en la Granja el combate normal sigue en OFF
    else startWave();
    screen(scr);
  });
}

function setTeam(n) {
  if (n === S.teamNo || n < 1 || n > TEAM_SLOTS) return false;
  S.teams[S.teamNo] = S.team.map(m => m.u); // guarda el equipo que se deja
  const all = owned();
  const ids = S.teams[n] || S.teams[S.teamNo]; // equipo vacío: parte de una copia del actual
  let next = ids.map(u => all.find(m => m.u === u)).filter(Boolean);
  if (!next.length) next = [...S.team]; // todos liberados: no dejar el equipo vacío
  S.pc = all.filter(m => !next.includes(m));
  S.team = next;
  S.teamNo = n;
  S.teams[n] = next.map(m => m.u);
  return true;
}
