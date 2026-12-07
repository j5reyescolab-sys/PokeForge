// Rejilla de pixel art 20x20 y primitivas (se dibuja del fondo al frente; lo último tapa)
// Materiales: 1 cuerpo, 2 barriga clara, 3 acento, 4 oscuro, 5 amarillo, 6 ojo, 7 blanco,
// 8 llama, 9 hoja, 10 hielo
const GN = 20, GX = 10, GY = 17; // GN = lado, GX = centro, GY = suelo

const PX = {
  g: null,
  init() { PX.g = Array.from({ length: GN }, () => new Array(GN).fill(0)); },
  set(x, y, m) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < GN && y < GN) PX.g[y][x] = m;
  },
  at: (x, y) => (PX.g[y] && PX.g[y][x]) || 0,
  rect(x, y, w, h, m) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) PX.set(x + i, y + j, m);
  },
  ell(cx, cy, rx, ry, m) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.3), dy = (y - cy) / (ry + 0.3);
        if (dx * dx + dy * dy <= 1) PX.set(x, y, m);
      }
    }
  },
  line(x0, y0, x1, y1, m, w = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      PX.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, m);
    }
  },
  tri(x0, y0, x1, y1, x2, y2, m) {
    const a = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (!a) return;
    for (let y = Math.floor(Math.min(y0, y1, y2)); y <= Math.ceil(Math.max(y0, y1, y2)); y++) {
      for (let x = Math.floor(Math.min(x0, x1, x2)); x <= Math.ceil(Math.max(x0, x1, x2)); x++) {
        const s = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / a;
        const t = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / a;
        if (s >= -0.05 && t >= -0.05 && s + t <= 1.05) PX.set(x, y, m);
      }
    }
  },
  // Polígono relleno (par-impar) con vértices [[x,y],...]
  poly(pts, m) {
    for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      if (ins) PX.set(x, y, m);
    }
  },
  // Ojo: pupila (6) y, si es grande, blanco (7) a su derecha
  eye(x, y, big) { PX.set(x, y, 6); if (big) PX.set(Math.round(x) + 1, y, 7); },
};

// Utilidades de los arquetipos: r = medida escalada, n = entero (mín. 1), patas, anclas
const pxMk = k => ({ r: v => v * k, n: v => Math.max(1, Math.round(v * k)) });
const pxLegs = (xs, h, w, m = 1) => xs.forEach(x => PX.rect(Math.round(x), GY - h, w, h, m));
// Anclas para los rasgos: cabeza (hx,hy,top,fr=frente), lomo (bx,by), punta de cola (tx,ty)
const pxAnc = (hx, hy, top, fr, bx, by, tx, ty) => ({ hx, hy, top, fr, bx, by, tx, ty });
