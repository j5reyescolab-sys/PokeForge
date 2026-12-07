// Tablas de encuentros de las oleadas (sin DOM). Por defecto salen de la zona: su pool, con
// peso = afinidad del bioma / rareza^exp. exp baja oleada a oleada (al final salen más raras).
// Las especies de z.rare NO salen en oleadas (son de la forja). Para personalizar una ruta:
// ENC_TABLE[índice de zona] = [{s especie, w peso fijo?, from oleada mín., to oleada máx.}, …]
const ENC_EXP = [1.6, 0.1, 0.8]; // exp = máx(0,8; 1,6 − 0,1·(oleada − 1))
const BIOME_BOOST = 1.5; // las especies de un tipo del bioma salen ×1,5
const BIOMES = { // nombre, icono y tipos propios de cada paisaje (MAP_BIOME en map/mapdata.js)
  village: ['Pueblo', '🏘', ['normal']], forest: ['Bosque', '🌲', ['bicho', 'planta']],
  grass: ['Pradera', '🌾', ['normal', 'volador']], cave: ['Cueva', '🪨', ['roca', 'tierra']],
  port: ['Puerto', '⚓', ['agua']], plant: ['Central', '⚡', ['electrico', 'acero']],
  garden: ['Jardín', '🌸', ['planta', 'hada']], tower: ['Torre', '🕯', ['fantasma', 'psiquico']],
  beach: ['Playa', '🏖', ['agua']], dojo: ['Dojo', '🥋', ['lucha']],
  safari: ['Safari', '🦒', ['normal', 'tierra']], toxic: ['Pantano tóxico', '☣', ['veneno']],
  isles: ['Islas', '🏝', ['agua', 'volador']], volcano: ['Volcán', '🌋', ['fuego']],
  lab: ['Laboratorio', '🧪', ['psiquico', 'electrico']], dragon: ['Guarida', '🐉', ['dragon']],
  road: ['Camino', '🛤', ['normal']], snow: ['Nevero', '❄', ['hielo']],
  storm: ['Cumbre', '⛈', ['volador', 'electrico']], crater: ['Cráter', '☄', ['roca', 'fuego']],
  league: ['Liga', '🏆', []], origin: ['Origen', '✴', ['psiquico']],
};
const ENC_TABLE = {}; // personalizaciones por zona (vacío = automático)

const biomeOf = zi => BIOMES[MAP_BIOME[zi]] || ['—', '', []];

// Filas {s, w} válidas en esa oleada (1-9)
function encTable(zi, wave) {
  const z = ZONES[zi], bt = biomeOf(zi)[2];
  const exp = Math.max(ENC_EXP[2], ENC_EXP[0] - ENC_EXP[1] * (wave - 1));
  const rows = ENC_TABLE[zi] || z.pool.map(s => ({ s }));
  return rows.filter(r => wave >= (r.from || 1) && wave <= (r.to || 9)).map(r => {
    const k = SPECIES[r.s].t.some(t => bt.includes(t)) ? BIOME_BOOST : 1;
    return { s: r.s, w: r.w ?? k / SPECIES[r.s].r ** exp };
  });
}

// Especie al azar según la tabla (rnd inyectable para pruebas)
function encPick(zi, wave, rnd = Math.random) {
  const t = encTable(zi, wave);
  let x = rnd() * t.reduce((a, r) => a + r.w, 0);
  for (const r of t) if ((x -= r.w) <= 0) return r.s;
  return t[t.length - 1].s;
}

// Probabilidad media de cada especie en las oleadas 1-9 (oleadas de 2 rivales cuentan doble)
function encOdds(zi) {
  const p = {}, solo = ZONES[zi].solo;
  let n = 0;
  for (let w = 1; w <= 9; w++) {
    const t = encTable(zi, w), tot = t.reduce((a, r) => a + r.w, 0), k = w > 6 && !solo ? 2 : 1;
    t.forEach(r => { p[r.s] = (p[r.s] || 0) + k * r.w / tot; });
    n += k;
  }
  return Object.keys(p).map(s => ({ s: +s, p: p[s] / n })).sort((a, b) => b.p - a.p);
}

// Tipos de criatura que salen en la ruta (sin repetir)
const encTypes = zi => [...new Set(encOdds(zi).flatMap(r => SPECIES[r.s].t))];
