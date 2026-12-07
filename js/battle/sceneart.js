// Fondo del combate en pixel art (una imagen por zona, se dibuja una sola vez): cielo, siluetas
// lejanas, suelo con camino y adornos. Es repetible en horizontal: al caminar se desplaza sin cortes.
// Reutiliza la paleta, los sprites y el ruido del mapa (js/map/).
const SC_W = 160, SC_H = 178, SC_HOR = 28, SC_P0 = 36, SC_P1 = 124; // tamaño, horizonte, camino
// [cielo arriba, cielo abajo, siluetas, color siluetas, noche]
const SC_SKY = {
  village: ['#7ec8f0', '#cdeeff', 'hills', '#4f9a58'], forest: ['#6fb8d8', '#a8dcc8', 'trees', '#1f5a2e'],
  grass: ['#7ec8f0', '#cdeeff', 'hills', '#5aa860'], cave: ['#1a1830', '#2b2848', 'mount', '#12101c', 1],
  port: ['#6cc4ee', '#cdeeff', 'sea', '#3f9ad0'], plant: ['#9aa8b8', '#cfd6dc', 'city', '#6a6f7a'],
  garden: ['#8fd0f0', '#ffe0f0', 'hills', '#8fcf7a'], tower: ['#1b1530', '#3a2a58', 'tower', '#120d20', 1],
  beach: ['#62c6f0', '#d6f4ff', 'sea', '#3f9ad0'], dojo: ['#5a3a7a', '#e69a7a', 'tower', '#3a2250'],
  safari: ['#f0c070', '#ffe6a0', 'hills', '#7a5a28'], toxic: ['#3a2a4a', '#6a4a7a', 'tower', '#1f1530', 1],
  isles: ['#62c0e8', '#c8f0ff', 'sea', '#3f9ad0'], volcano: ['#5a2a20', '#d86a30', 'mount', '#2a1410'],
  lab: ['#8aa0b4', '#c8d4de', 'city', '#5a6672'], dragon: ['#4a3a7a', '#9a7ab8', 'mount', '#2a2250'],
  road: ['#8aa0c0', '#d8e0ec', 'mount', '#5a5a6a'], snow: ['#9ac4e8', '#f0f8ff', 'mount', '#b8d0e8', 0, 1],
  storm: ['#2a2a3a', '#5a5a48', 'mount', '#1e1e28', 1], crater: ['#6a2a18', '#e07a30', 'mount', '#2a1208'],
  league: ['#f0d070', '#fff0b0', 'tower', '#b8942c'], origin: ['#0f0818', '#2a1a40', 'mount', '#3a2260', 1],
};
const scH = (a, b) => mapHash(((a % 4000) + 4000) % 4000, b);
const scMix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function scFar(c, type, col, snow) { // silueta lejana apoyada en el horizonte
  for (let x = 0; x < SC_W; x++) {
    let h = 0;
    if (type === 'hills') h = 9 + 6 * Math.sin(x / SC_W * 12.57) + 3 * Math.sin(x / SC_W * 31.4);
    else if (type === 'mount') h = (10 + scH(x / 20 | 0, 1) * 16) * (1 - Math.abs((x % 20) / 10 - 1)) + 3;
    else if (type === 'trees') h = 9 + scH(x / 4 | 0, 2) * 9;
    else if (type === 'city') h = 6 + scH(x / 8 | 0, 3) * 18;
    else if (type === 'tower') h = 5 + scH(x / 8 | 0, 3) * 9 + (x % 40 < 5 ? 14 : 0);
    h = Math.round(h);
    c.fillStyle = col; c.fillRect(x, SC_HOR - h, 1, h);
    if (snow && h > 8) { c.fillStyle = '#fff'; c.fillRect(x, SC_HOR - h, 1, 3); }
  }
}

function scSky(c, sk) {
  const top = mapRgb(sk[0]), bot = mapRgb(sk[1]);
  for (let y = 0; y < SC_HOR; y++) {
    c.fillStyle = `rgb(${scMix(top, bot, y / SC_HOR)})`; c.fillRect(0, y, SC_W, 1);
  }
  if (sk[4]) for (let k = 0; k < 26; k++) { // noche: estrellas y luna
    c.fillStyle = k % 5 ? '#d8d8ff' : '#fff'; c.fillRect(scH(k, 5) * SC_W | 0, scH(k, 6) * 22 | 0, 1, 1);
  }
  if (sk[4]) { c.fillStyle = '#f4f0d0'; c.fillRect(120, 5, 6, 6); c.fillStyle = sk[0]; c.fillRect(122, 4, 5, 5); }
  else for (let k = 0; k < 4; k++) { // nubes
    const x = k * 40 + scH(k, 8) * 20 | 0, y = 3 + scH(k, 9) * 10 | 0;
    c.fillStyle = '#ffffffaa';
    [-SC_W, 0].forEach(o => { c.fillRect(x + o, y, 14, 3); c.fillRect(x + o + 3, y - 2, 8, 2); });
  }
}

function scGround(c, b, path, sea) {
  const [pa, pb] = MAP_PAL[b].map(mapRgb), top = sea ? SC_HOR + 8 : SC_HOR, pc = mapRgb(path);
  if (sea) { c.fillStyle = '#3f9ad0'; c.fillRect(0, SC_HOR - 4, SC_W, 12); }
  for (let y = top; y < SC_H; y++) for (let x = 0; x < SC_W; x++) {
    const h = mapHash(x, y), dark = 1 - (y - top) / (SC_H - top) * 0.28;
    let col = h > 0.82 ? pb : pa;
    if (y >= SC_P0 && y < SC_P1) { // camino con franjas cada 20 px (se nota al caminar)
      col = pc.map(v => v * ((x / 20 | 0) % 2 ? 0.88 : 1));
      if (y < SC_P0 + 2 || y >= SC_P1 - 2) col = col.map(v => v * 0.6);
      else if (h > 0.93) col = col.map(v => v * 0.8);
    }
    c.fillStyle = `rgb(${col.map(v => Math.round(v * dark))})`; c.fillRect(x, y, 1, 1);
  }
}

function scDeco(c, b) { // adornos: fila grande tras el camino y otra, mayor, delante
  const d = MAP_DECO[b];
  for (let k = 0; k < 14; k++) {
    const x = k * 12 + scH(k, 11) * 6 | 0;
    [-SC_W, 0, SC_W].forEach(o => mapSprite(c, d[k % d.length], x + o, SC_P0 + 1 + (k % 3), 2));
  }
  for (let k = 0; k < 8; k++) {
    const x = k * 20 + scH(k, 12) * 8 | 0, y = SC_P1 + 22 + scH(k, 13) * 26 | 0;
    [-SC_W, 0, SC_W].forEach(o => mapSprite(c, d[(k + 1) % d.length], x + o, y, 3));
  }
  for (let k = 0; k < 40; k++) { // piedrecitas y matas pequeñas en la tierra de delante
    const x = scH(k, 14) * SC_W | 0, y = SC_P1 + 6 + scH(k, 15) * 44 | 0;
    mapSprite(c, d[k % d.length], x, y, 1);
  }
}

const SC_CACHE = {};
function sceneImage(zi, path) {
  if (SC_CACHE[zi]) return SC_CACHE[zi];
  const b = MAP_BIOME[zi], sk = SC_SKY[b], cv = document.createElement('canvas');
  cv.width = SC_W; cv.height = SC_H;
  const c = cv.getContext('2d'), sea = sk[2] === 'sea';
  scSky(c, sk);
  if (!sea) scFar(c, sk[2], sk[3], sk[5]);
  scGround(c, b, path, sea);
  scDeco(c, b);
  return (SC_CACHE[zi] = cv.toDataURL());
}
