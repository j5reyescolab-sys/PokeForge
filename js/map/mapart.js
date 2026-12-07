// Dibuja el mapa de la región en pixel art (una vez) y lo devuelve como imagen (data URL).
// Tierra = cerca del camino (continente irregular); mar y lagos aparte; cada tramo toma el
// paisaje de su zona (MAP_BIOME), con decoración, lugares emblemáticos y barcos.
let MAP_IMG = '';

const mapHash = (x, y) => {
  let h = Math.imul(x * 374761393 + y * 668265263, 1274126177);
  h = (h ^ (h >>> 13)) >>> 0;
  return (h % 1000) / 1000;
};
function mapNoise(x, y, c) { // ruido suave 0-1
  const gx = Math.floor(x / c), gy = Math.floor(y / c), fx = x / c - gx, fy = y / c - gy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const top = mapHash(gx, gy) * (1 - u) + mapHash(gx + 1, gy) * u;
  const bot = mapHash(gx, gy + 1) * (1 - u) + mapHash(gx + 1, gy + 1) * u;
  return top * (1 - v) + bot * v;
}
const mapRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const MAP_RES = 10; // muestras del camino por zona
const MAP_PATH = Array.from({ length: (MAP_NODES.length - 1) * MAP_RES + 1 }, (_, j) => mapPt(j / MAP_RES));

function mapNear(x, y) { // [distancia al camino, t (zona con decimales) del punto más cercano]
  let b = 1e9, bj = 0;
  for (let j = 0; j < MAP_PATH.length; j++) {
    const dx = x - MAP_PATH[j].x, dy = y - MAP_PATH[j].y, d = dx * dx + dy * dy;
    if (d < b) { b = d; bj = j; }
  }
  return [Math.sqrt(b), bj / MAP_RES];
}

// Qué hay en (x,y): 'land' | 'lake' | 'sea' (más d, lim y t)
function mapKind(x, y) {
  const [d, t] = mapNear(x, y);
  const lim = 23 + 14 * (mapNoise(x, y, 16) - 0.5) + 5 * (mapNoise(x, y, 6) - 0.5);
  if (d >= lim) return ['sea', d, lim, t];
  const lake = MAP_LAKES.some(([cx, cy, rx, ry]) =>
    ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + 0.35 * (mapNoise(x, y, 5) - 0.5));
  return [lake && d > 7 ? 'lake' : 'land', d, lim, t];
}

function mapPixels(ctx) {
  const img = ctx.createImageData(MAP_W, MAP_H), px = img.data;
  const pal = {}; for (const k in MAP_PAL) pal[k] = MAP_PAL[k].map(mapRgb);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const [kind, d, lim, t] = mapKind(x, y), h = mapHash(x, y);
    let col;
    if (kind === 'sea') {
      const sh = d < lim + 7; // aguas poco profundas junto a la costa
      col = h > 0.992 ? [143, 208, 240] : sh ? (h > 0.5 ? [78, 166, 216] : [91, 178, 224])
        : (h > 0.5 ? [47, 127, 192] : [43, 118, 181]);
    } else if (kind === 'lake') col = h > 0.5 ? [70, 150, 220] : [82, 164, 232];
    else if (d < 1.6) col = (x + y) % 6 < 4 ? [217, 185, 122] : [190, 156, 96]; // camino a trazos
    else if (d > lim - 1.8) col = [232, 215, 154]; // playa
    else {
      const bi = Math.min(ZONES.length - 1, Math.max(0, Math.round(t + (mapNoise(x, y, 11) - 0.5) * 0.9)));
      const p = pal[MAP_BIOME[bi]], sh = 0.9 + 0.2 * mapNoise(x, y, 5); // sombreado suave
      col = (h > 0.8 ? p[1] : p[0]).map(v => Math.min(255, Math.round(v * sh)));
    }
    const k = (y * MAP_W + x) * 4;
    px[k] = col[0]; px[k + 1] = col[1]; px[k + 2] = col[2]; px[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

const MAP_DENSE = { forest: 70, snow: 46, garden: 40, village: 24 }; // árboles por zona (resto: 30)

function mapDecor(ctx) {
  ZONES.forEach((z, i) => {
    const n = mapNode(i), b = MAP_BIOME[i], deco = MAP_DECO[b], cnt = MAP_DENSE[b] || 30;
    for (let k = 0; k < cnt; k++) {
      const a = mapHash(i * 31 + k, 7) * 6.283, r = 5 + mapHash(i * 17 + k, 3) * 24;
      const x = Math.round(n.x + Math.cos(a) * r), y = Math.round(n.y + Math.sin(a) * r * 0.9);
      const [kind, d, lim] = mapKind(x, y);
      if (kind !== 'land' || d < 4.5 || d > lim - 3 || mapNear(x, y)[1] - i > 0.7 || i - mapNear(x, y)[1] > 0.7) continue;
      mapSprite(ctx, deco[k % deco.length], x, y + 2);
    }
    if (b === 'grass') return;
    const sc = MAP_BIG[b] || 1, off = sc > 1 ? 15 : 11, s = i % 2 ? -1 : 1;
    const ok = dx => mapKind(n.x + dx, n.y)[0] === 'land' && mapKind(n.x + dx * 1.4, n.y)[0] === 'land';
    const dx = ok(s * off) ? s * off : ok(-s * off) ? -s * off : s * 8;
    mapSprite(ctx, b, n.x + dx, n.y + 2, sc); // lugar emblemático de la zona
  });
  // barcos en alta mar
  [[138, 292], [12, 238], [140, 140], [10, 322], [142, 60]].forEach(([x, y]) => {
    if (mapKind(x, y)[0] === 'sea') mapSprite(ctx, 'ship', x, y + 2);
  });
}

function mapImage() {
  if (MAP_IMG) return MAP_IMG;
  const cv = document.createElement('canvas'); cv.width = MAP_W; cv.height = MAP_H;
  const ctx = cv.getContext('2d');
  mapPixels(ctx); mapDecor(ctx);
  return (MAP_IMG = cv.toDataURL());
}
