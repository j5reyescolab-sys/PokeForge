// Jefes (sin DOM): perfil de cada jefe (tipos, debilidades, resistencias, rasgos, dificultad) y sus
// rasgos en combate. El «as» es el último de su equipo: lleva más vida y los rasgos.
// Rasgos: al empezar (start: etapas) o al bajar de cierta vida (at: fracción de PS, una vez)
const BOSS_TRAITS = {
  furia: { n: 'Furia', ico: '😡', d: 'Con menos de la mitad de vida: Atq y AtE +2', at: 0.5,
    stg: [[1, 2], [3, 2]] },
  cura: { n: 'Segundo aliento', ico: '💚', d: 'Una vez, con menos del 30 %: recupera el 35 %',
    at: 0.3, heal: 0.35 },
  coraza: { n: 'Coraza', ico: '🛡', d: 'Empieza con Def y DfE +1', start: [[2, 1], [4, 1]] },
  veloz: { n: 'Veloz', ico: '💨', d: 'Empieza con Vel +2', start: [[5, 2]] },
  foco: { n: 'Concentrado', ico: '🎯', d: 'Empieza con Atq y AtE +1', start: [[1, 1], [3, 1]] },
};
const BOSS_HP = [1.3, 0.15]; // vida del as ×(1,3 + 0,15·modo)
// Rasgo según el rol del as (creatures/roles.js); desde Difícil suma uno más
const ROLE_TRAIT = { vel: 'veloz', tfis: 'coraza', tesp: 'coraza', dmix: 'coraza', equ: 'cura' };
const BOSS_EXTRA = ['cura', 'foco']; // el 2.º rasgo: el primero de estos que no tenga

const bossAce = z => z.boss.team[z.boss.team.length - 1][0];

function bossTraits(zi, mode = 0) {
  const z = ZONES[zi], tr = [z.boss.tr || ROLE_TRAIT[roleOf(bossAce(z))] || 'furia'];
  if (mode > 0) tr.push(BOSS_EXTRA.find(k => !tr.includes(k)));
  return tr;
}

// Dificultad 1-5 ★ (por zona) y +1 por modo
const bossStars = (zi, mode = 0) => Math.min(5, 1 + Math.floor(zi * 4 / (ZONES.length - 1)) + mode);

// Todo lo que la ficha de ruta y la pantalla VS enseñan del jefe
function bossProfile(zi, mode = 0) {
  const z = ZONES[zi], ace = bossAce(z), at = SPECIES[ace].t, all = Object.keys(TYPES);
  const types = [...new Set(z.boss.team.flatMap(([s]) => SPECIES[s].t))];
  return {
    n: z.boss.n, ace, types, aceTypes: at,
    weak: all.filter(a => eff(a, at) >= 2), resist: all.filter(a => eff(a, at) < 1),
    traits: bossTraits(zi, mode), hp: BOSS_HP[0] + BOSS_HP[1] * mode, stars: bossStars(zi, mode),
    lv: Math.max(...z.boss.team.map(([, l]) => l)),
  };
}

// Prepara al as en el combate: más vida y rasgos de inicio. en = luchadores rivales
function bossSetup(en, zi, mode = 0) {
  const f = en[en.length - 1], p = bossProfile(zi, mode);
  f.st = f.st.slice(); f.st[0] = Math.round(f.st[0] * p.hp); f.hp = f.st[0];
  f.boss = { tr: p.traits, used: {} };
  f.stg = f.stg || [0, 0, 0, 0, 0, 0];
  p.traits.forEach(k => (BOSS_TRAITS[k].start || []).forEach(([i, n]) => { f.stg[i] += n; }));
  return f;
}

// Tras recibir daño: ¿salta algún rasgo? Devuelve los que saltan (para enseñarlos)
function bossReact(f) {
  if (!f.boss || f.hp <= 0) return [];
  const out = [];
  for (const k of f.boss.tr) {
    const t = BOSS_TRAITS[k];
    if (!t.at || f.boss.used[k] || f.hp > t.at * f.st[0]) continue;
    f.boss.used[k] = 1;
    (t.stg || []).forEach(([i, n]) => { f.stg[i] = Math.min(STAGE_MAX, f.stg[i] + n); });
    if (t.heal) f.hp = Math.min(f.st[0], f.hp + Math.round(f.st[0] * t.heal));
    out.push(k);
  }
  return out;
}
