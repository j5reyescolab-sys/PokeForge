// Combate de granja "en masa": TODO el equipo pelea a la vez contra todos los rivales de la
// oleada. En cada tick cada criatura viva ataca a un rival vivo al azar (y viceversa).

const aliveOf = list => list.filter(f => f.hp > 0);
const pickOf = list => list[rnd(0, list.length - 1)];

function hordeHtml(list, cls) {
  const cells = list.map((f, i) => `<div class="hc ${f.hp > 0 ? '' : 'ko'}" data-i="${i}">
    <div class="hp"><i style="width:${f.hp / f.st[0] * 100}%"></i></div>
    ${img(f.m, cls)}<small>Nv.${f.m.lv}</small></div>`).join('');
  return `<div class="horde">${cells}</div>`;
}

function renderFarmBattle() {
  const p = FARM[FARMRUN.k];
  $('#stage').innerHTML = `${p.ico} ${p.n} <small>Oleada ${FARMRUN.wave + 1}/${FARM_WAVES} · todos a la vez</small>`;
  $('#bar').style.width = (FARMRUN.wave + 1) * 100 / FARM_WAVES + '%';
  $('.prog').style.display = ''; $('#pips').innerHTML = $('#foeT').innerHTML = '';
  renderTeam();
  $('#al').innerHTML = hordeHtml(B.al, 'flip');
  $('#en').innerHTML = hordeHtml(B.en, '');
  centerCombat();
}

// Número de daño sobre la casilla del objetivo + sacudida del atacante
function hordeFx(from, i, to, j, dmg, e) {
  const a = document.querySelector(`#${from} .hc[data-i="${i}"] .spr`);
  const t = document.querySelector(`#${to} .hc[data-i="${j}"]`);
  if (a) a.animate([{ translate: '0 0' }, { translate: `${from === 'al' ? 14 : -14}px 0` },
    { translate: '0 0' }], 200);
  if (!t) return;
  const d = document.createElement('div');
  d.className = 'dmg' + (e > 1 ? ' sup' : e < 1 ? ' low' : '');
  d.textContent = dmg + (e > 1 ? '!' : '');
  t.append(d);
  setTimeout(() => d.remove(), 700);
}

// EXP de un rival caído: la reciben todos los aliados vivos (la mitad, que pelean en grupo)
function farmKo(e) {
  const sp = SPECIES[e.m.s], xp = sum(sp.b) * e.m.lv / 28 * XP_RATE * 0.5;
  aliveOf(B.al).forEach(f => { gainXp(f.m, xp); gainEv(f.m, sp.ev); });
}

function farmTick() {
  const hits = (from, to, fromList, toList) => {
    fromList.forEach((a, i) => {
      const foes = aliveOf(toList);
      if (a.hp <= 0 || !foes.length) return;
      const d = pickOf(foes), r = useMove(a, d); // movimiento, daño y efectos (attack.js)
      hordeFx(from, i, to, toList.indexOf(d), r.dmg, r.e);
    });
  };
  const before = B.en.map(f => f.hp > 0);
  hits('al', 'en', B.al, B.en);
  hits('en', 'al', B.en, B.al);
  B.en.forEach((f, i) => { if (before[i] && f.hp <= 0) farmKo(f); });
  if (!aliveOf(B.en).length) return endWave(true);
  if (!aliveOf(B.al).length) return endWave(false);
  renderFarmBattle();
}
