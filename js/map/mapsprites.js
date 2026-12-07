// Sprites del mapa en texto: cada letra es un color (MAP_C); «.» = transparente
const MAP_C = { R: '#c0392b', W: '#f3ead0', D: '#6b4423', G: '#8a8a9c', K: '#171222', P: '#8a63b8',
  O: '#ff9a2e', B: '#3a6fb0', Y: '#f0c63c', S: '#c9d4de', N: '#7a5230', T: '#2f6d2f', L: '#4fa84f',
  F: '#ff5d8f', E: '#e8f4ff', M: '#5a4a7a', U: '#3b3b4a', C: '#4cc3d9' };
const MAP_SPR = {
  house: ['..RRR..', '.RRRRR.', 'WWWWWWW', 'WWDDWWW', 'WWDDWWW'],
  village: ['.RRR..RR.', 'RRRRR.RRRR', 'WWWWWWWWWW', 'WDDWWWWDDW', 'WDDWWWWDDW'],
  forest: ['..LLL..', '.LLTLL.', 'LLTLLLL', '.LLLLL.', '...N...', '...N...'],
  cave: ['..GGGG..', '.GGGGGG.', 'GGKKKKGG', 'GGKKKKGG', 'GGKKKKGG'],
  port: ['...N...', '...NWW.', 'BBBNBBB', '.DDDDD.', 'NNNNNNN'],
  plant: ['..S....', '..S.YY.', '.GGGGG.', 'GYGYGYG', 'GGGGGGG'],
  garden: ['F.L.F.L', '.LFLL.F', 'LLLLLLL', 'F.L.F.L'],
  tower: ['..P..', '.PPP.', '.PWP.', '.PPP.', '.PWP.', '.PPP.', 'PPPPP'],
  beach: ['.L.LL.', 'LLLLLL', '..N...', '..N...'],
  dojo: ['.RRRRR.', 'RRRRRRR', '.WWWWW.', '.WDWDW.', '.WWWWW.'],
  safari: ['..NNN..', '.NNNNN.', 'NNNNNNN', 'NNKKKNN', 'NNKKKNN'],
  toxic: ['.M.M.M.', 'MMMMMMM', 'MCMMMCM', 'MMMKMMM', 'MMMKMMM'],
  isles: ['..LL...', '.LLLL.N', 'CLLLLCN', 'CCCCCCC'],
  volcano: ['....O....', '...OOO...', '..DDDDD..', '.DDDDDDD.', 'DDDDDDDDD'],
  lab: ['.BBBBB.', 'BBWBWBB', 'BBBBBBB', 'BBBKBBB'],
  dragon: ['...M...', '..MMM..', '.MMMMM.', 'MMMYMMM'],
  road: ['G.....G', 'GG...GG', 'GGGGGGG', 'GGKKKGG', 'GGKKKGG'],
  snow: ['...E...', '..EEE..', '.EEEEE.', 'SSSSSSS'],
  storm: ['...Y...', '..UY...', '.UUUU..', 'UUUUUUU', 'UUUUUUU'],
  crater: ['.DDDDDD.', 'DOOOOOOD', 'DOROORDD', '.DDDDDD.'],
  league: ['Y.Y.Y.Y', 'YYYYYYY', 'YYWWWYY', 'YYWKWYY', 'YYWKWYY'],
  origin: ['..MMMM..', '.MMMMMM.', 'MMKKKKMM', 'MMKCCKMM', 'MMKKKKMM'],
  // pequeños, para decorar
  tree: ['.LL.', 'LTLL', '.LL.', '.N..'], pine: ['.T.', 'TTT', 'TTT', '.N.'], rock: ['.G.', 'GGG'],
  snowpine: ['.E.', 'ETE', 'TTT', '.N.'], lava: ['O.O', '.O.'], gem: ['.C.', 'CCC'], flower: ['F.', '.L'],
  ship: ['..N....', '..NWW..', '.NNWWW.', 'DDDDDDD', '.DDDDD.'],
  bone: ['S.S', '.S.'], palm: ['.LL', 'L.N', '..N'], cactus: ['.L.', 'LL.', '.L.'],
};

function mapSprite(c, name, cx, by, s = 1) { // centrado en cx y apoyado en by; s = ampliación
  const rows = MAP_SPR[name]; if (!rows) return;
  const x0 = Math.round(cx - rows[0].length * s / 2), y0 = by - rows.length * s;
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch === '.') return;
    c.fillStyle = MAP_C[ch]; c.fillRect(x0 + i * s, y0 + j * s, s, s);
  }));
}
// Lugares grandes (montañas, castillo…): se dibujan al doble
const MAP_BIG = { volcano: 2, dragon: 2, snow: 2, storm: 2, crater: 2, league: 2, origin: 2, road: 2,
  tower: 2, cave: 2, lab: 2, toxic: 2 };

// Decoración suelta por paisaje (sprites pequeños repartidos alrededor de cada zona)
const MAP_DECO = { village: ['tree', 'flower'], forest: ['tree', 'tree', 'pine'], grass: ['tree', 'flower', 'rock'],
  cave: ['rock', 'rock', 'gem'], port: ['palm', 'rock'], plant: ['rock', 'tree'], garden: ['flower', 'flower', 'tree'],
  tower: ['rock', 'pine'], beach: ['palm', 'palm', 'rock'], dojo: ['pine', 'rock'], safari: ['cactus', 'tree', 'bone'],
  toxic: ['pine', 'bone'], isles: ['palm', 'tree'], volcano: ['lava', 'rock', 'rock'], lab: ['rock', 'bone'],
  dragon: ['rock', 'pine', 'gem'], road: ['rock', 'rock'], snow: ['snowpine', 'snowpine', 'rock'],
  storm: ['rock', 'pine'], crater: ['lava', 'lava', 'rock'], league: ['flower', 'tree'], origin: ['gem', 'rock'] };
