// Dibuja el mapa de la región en pixel art (una vez) y lo devuelve como imagen (data URL).
// La tierra es todo lo que queda cerca del camino; el resto es mar. Cada tramo toma el paisaje de su zona.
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

// Muestras del camino (fino) para medir distancias
const MAP_RES = 12; // muestras por zona
const MAP_PATH = Array.from({ length: ZONES.length * MAP_RES + 1 }, (_, j) => mapPt(j / MAP_RES));

function mapDist(x, y) { // distancia al camino y t (zona fraccionaria) del punto más cercano
  const tt = (MAP_H - 40 - y) / MAP_STEP, c = Math.round(tt * MAP_RES);
  let best = 1e9, bt = 0;
  for (let j = Math.max(0, c - 30); j <= Math.min(MAP_PATH.length - 1, c + 30); j++) {
    const d = Math.hypot(x - MAP_PATH[j].x, y - MAP_PATH[j].y);
    if (d < best) { best = d; bt = j / MAP_RES; }
  }
  return [best, bt];
}

function mapLand(x, y) { // [esTierra, distancia, límite, t]
  const [d, t] = mapDist(x, y);
  const lim = 18 + 14 * (mapNoise(x, y, 14) - 0.5);
  return [d < lim, d, lim, t];
}

function mapPixels(ctx) {
  const img = ctx.createImageData(MAP_W, MAP_H), px = img.data;
  const pal = {}; for (const k in MAP_PAL) pal[k] = MAP_PAL[k].map(mapRgb);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const [land, d, lim, t] = mapLand(x, y), h = mapHash(x, y);
    let col;
    if (!land) { // mar: aguas poco profundas cerca de la costa
      const sh = d < lim + 6;
      col = h > 0.992 ? [143, 208, 240] : sh ? (h > 0.5 ? [78, 166, 216] : [91, 178, 224])
        : (h > 0.5 ? [47, 127, 192] : [43, 118, 181]);
    } else if (d < 1.5) col = h > 0.5 ? [217, 185, 122] : [201, 167, 106]; // camino
    else if (d > lim - 1.6) col = [232, 215, 154]; // playa
    else {
      const bi = Math.min(ZONES.length - 1, Math.max(0, Math.round(t + (mapNoise(x, y, 11) - 0.5) * 0.9)));
      const p = pal[MAP_BIOME[bi]];
      const sh = 0.9 + 0.2 * mapNoise(x, y, 5); // sombreado suave para dar relieve
      col = (h > 0.8 ? p[1] : p[0]).map(v => Math.min(255, Math.round(v * sh)));
    }
    const k = (y * MAP_W + x) * 4;
    px[k] = col[0]; px[k + 1] = col[1]; px[k + 2] = col[2]; px[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function mapDecor(ctx) {
  ZONES.forEach((z, i) => {
    const n = mapNode(i), b = MAP_BIOME[i], deco = MAP_DECO[b];
    for (let k = 0; k < 30; k++) {
      const a = mapHash(i * 31 + k, 7) * 6.283, r = 5 + mapHash(i * 17 + k, 3) * 16;
      const x = Math.round(n.x + Math.cos(a) * r), y = Math.round(n.y + Math.sin(a) * r * 0.9);
      const [land, d, lim] = mapLand(x, y);
      if (!land || d < 4.5 || d > lim - 3) continue;
      mapSprite(ctx, deco[k % deco.length], x, y + 2);
    }
    if (b === 'grass') return;
    const s = i % 2 ? -1 : 1, ok = dx => mapLand(n.x + dx, n.y)[0] && mapLand(n.x + dx * 1.3, n.y)[0];
    const dx = ok(s * 11) ? s * 11 : ok(-s * 11) ? -s * 11 : s * 8;
    mapSprite(ctx, b, n.x + dx, n.y + 2); // lugar emblemático de la zona
  });
}

function mapImage() {
  if (MAP_IMG) return MAP_IMG;
  const cv = document.createElement('canvas'); cv.width = MAP_W; cv.height = MAP_H;
  const ctx = cv.getContext('2d');
  mapPixels(ctx); mapDecor(ctx);
  return (MAP_IMG = cv.toDataURL());
}
