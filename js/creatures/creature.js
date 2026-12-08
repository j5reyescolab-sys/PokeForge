// Criaturas: creación, stats, IVs/EVs, experiencia y evolución
// Criatura: {u, s, lv, xp, iv[6], ev[6], nat, sh}

// IVs de un shiny: entre SHINY_MIN_IV (95 %) y 100 %. Se parte de todo a 31 y se quitan D puntos
// repartidos al azar; D tira hacia el máximo permitido, así el 100 % (D=0) es rarísimo
function shinyIv() {
  const iv = [31, 31, 31, 31, 31, 31];
  const maxD = 186 - Math.ceil(186 * SHINY_MIN_IV);
  for (let d = Math.round(maxD * Math.sqrt(Math.random())); d > 0; d--) iv[rnd(0, 5)]--;
  return iv;
}

function makeMon(s, lv, opt = {}) {
  const minIv = opt.minIv || 0;
  const sh = Math.random() < (opt.shiny ?? SHINY_BASE);
  const nat = opt.smart ? rollNature(s) : rnd(0, 24); // smart = forja: naturaleza e IV según el rol
  const iv = sh ? shinyIv() : opt.smart ? rollIv(s, nat, minIv) : [0, 0, 0, 0, 0, 0].map(() => rnd(minIv, 31));
  return { u: S.uid++, s, lv, xp: lv ** 3, iv, ev: [0, 0, 0, 0, 0, 0], nat, sh };
}

// Naturaleza: sube un stat x1.1 y baja otro x0.9 (si coinciden, neutra). Cálculo en statcalc.js
const natMod = (m, i) => natMulOf(m.nat, i);

// Clase/marca de un stat según la naturaleza (sube = verde +, baja = rojo −)
const natCls = (m, i) => natMod(m, i) > 1 ? 'nu' : natMod(m, i) < 1 ? 'nd' : '';
const natMark = (m, i) => natMod(m, i) > 1 ? ' ▲' : natMod(m, i) < 1 ? ' ▼' : '';

// Insignia enmarcada de la naturaleza: [Modesta ▲AtE ▼Atq] o [Fuerte · neutra]
function natLabel(m) {
  const up = 1 + Math.floor(m.nat / 5), dn = 1 + m.nat % 5;
  if (up === dn) return `<span class="nat neu">${NATURES[m.nat]} · neutra</span>`;
  return `<span class="nat">${NATURES[m.nat]}
    <span class="nu">▲${STAT_NAMES[up]}</span> <span class="nd">▼${STAT_NAMES[dn]}</span></span>`;
}

// Stats finales: SIEMPRE por calcStats (statcalc.js), el mismo cálculo en todo el juego
const stats = m => calcStats(m);

const ivPct = m => Math.round(ivTotal(m) / (IV_MAX * 6) * 100);
// Calidad de una criatura = suma de IVs (0-186). Es lo ÚNICO que no se puede cambiar después
// (el nivel, la naturaleza y los stats sí), así que es lo que decide si una es mejor que otra
const ivScore = m => sum(m.iv);
const power = m => sum(stats(m));
// A quién sustituir cuando entra uno mejor: el de MENOR keepScore. Manda el IV; el nivel y el poder
// solo desempatan/inclinan un poco (a IV parecido se va el de menos nivel). Shiny nunca se sustituye
const keepScore = m => ivScore(m) + m.lv * KEEP_LV_W + power(m) * 0.001;
// m.lk = bloqueada (🔒): nunca se sustituye ni se libera por error
const worstOf = list => list.filter(x => !x.sh && !x.lk).sort((a, b) => keepScore(a) - keepScore(b))[0];
const sellPrice = m => 10 + m.lv * 2;

function owned() { return S.team.concat(S.pc); }
const sameLine = s => owned().filter(m => lineRoot(m.s) === lineRoot(s));
const countSp = s => sameLine(s).length;
// Máximo de ejemplares de una línea (equipo + PC) = su nº de etapas: 1, 2 o 3
const maxSp = s => lineLen(s);

// Registra la criatura en la Dex normal (S.dex) y, si es shiny, también en la Dex shiny (S.dexS)
function markDex(m) {
  S.dex[m.s] = 2;
  if (m.sh) S.dexS[m.s] = 2;
}

// Al cargar: un shiny con menos del mínimo de IV (de versiones anteriores) se corrige
function fixShinyIv() {
  owned().forEach(m => { if (m.sh && sum(m.iv) < Math.ceil(186 * SHINY_MIN_IV)) m.iv = shinyIv(); });
}

// Al cargar: los shiny que ya tienes cuentan en la Dex shiny (partidas anteriores a ella)
function syncDexShiny() {
  S.dexS = S.dexS || {};
  owned().forEach(m => { if (m.sh) S.dexS[m.s] = 2; });
}

// Al cargar: si una línea supera su máximo (1, 2 o 3 según etapas), sobran los peores del PC
// (se venden por su oro). Nunca toca el equipo, shinys ni bloqueadas
function fixLineCap() {
  [...new Set(owned().map(m => lineRoot(m.s)))].forEach(r => {
    let n;
    while ((n = sameLine(r).length) > lineLen(r)) {
      const w = worstOf(sameLine(r).filter(m => S.pc.includes(m)));
      if (!w) break;
      S.pc.splice(S.pc.indexOf(w), 1); S.gold += sellPrice(w);
    }
  });
}

// Progreso de EXP hacia el siguiente nivel: fracción 0-1 y EXP que falta
const xpNeed = m => Math.max(0, Math.ceil((m.lv + 1) ** 3 - m.xp));
const xpFrac = m => m.lv >= 100 ? 1
  : Math.max(0, Math.min(1, (m.xp - m.lv ** 3) / ((m.lv + 1) ** 3 - m.lv ** 3)));

// Nivel máximo ahora: en aventura, el tope de la zona actual; en granja, 100.
// Subir de nivel NO evoluciona: la evolución es manual (evolveMon)
const levelCap = () => (FARMRUN ? 100 : ZONES[S.zone].lv[1]);

// La EXP que sobra por el tope se guarda: al pasar de zona, sube de nivel
function gainXp(m, xp) {
  if (m.lv >= 100) return;
  m.xp += xp;
  const cap = levelCap();
  while (m.lv < cap && m.xp >= (m.lv + 1) ** 3) m.lv++;
}

// ¿Puede evolucionar ya? (tiene siguiente etapa y ha llegado a su nivel)
const canEvolve = m => !!SPECIES[m.s].e && m.lv >= SPECIES[m.s].e;

// Solo puede haber UNO por etapa en la línea: no se evoluciona si ya tienes otro en la etapa siguiente
const evoTaken = m => owned().some(o => o !== m && o.s === m.s + 1);
const canEvolveNow = m => canEvolve(m) && !evoTaken(m);

// Evolución manual: pasa a la siguiente etapa de la línea
function evolveMon(m) {
  if (!canEvolveNow(m)) return false;
  const from = SPECIES[m.s].n;
  m.s++;
  markDex(m);
  toast(`¡${from} evolucionó a ${SPECIES[m.s].n}!`);
  return true;
}

// EV de un combate: ev = [stat de la especie, cantidad]. Con entrenamiento (m.evT) van al stat
// elegido (o al plan del rol, 'rol'); si ese ya está lleno, al de la especie. Límites: addEv
function gainEv(m, ev) {
  const [i, n] = ev;
  const t = evTarget(m);
  if (t >= 0 && addEv(m, t, n) > 0) return;
  addEv(m, i, n);
}
// Stat al que va el entrenamiento automático ahora (-1 = el de la especie)
function evTarget(m) {
  if (m.evT === 'rol') return roleEvPlan(m.s).find(i => evRoom(m, i) > 0) ?? -1;
  return Number.isInteger(m.evT) && evRoom(m, m.evT) > 0 ? m.evT : -1;
}

// Elige especie de un pool; las raras aparecen menos
// exp: cuánto pesa la rareza (menor = salen más raras); boost(s): multiplicador extra por especie
function pickSpecies(pool, exp = 1.6, boost = () => 1) {
  const w = pool.map(s => boost(s) / (SPECIES[s].r ** exp));
  let t = Math.random() * sum(w);
  for (let i = 0; i < pool.length; i++) {
    t -= w[i];
    if (t <= 0) return pool[i];
  }
  return pool[0];
}
