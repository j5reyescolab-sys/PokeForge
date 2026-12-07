// Arquetipos de cuerpo (vista lateral, miran a la izquierda). k = escala por etapa (0.7-1).
// Cada uno dibuja en PX y devuelve las anclas para los rasgos. has(nombre) = rasgo activo.
const ARCH = {
  quad(k, has) {
    const { r, n } = pxMk(k), up = has('tall') ? 2.4 : 0;
    const by = GY - r(4.8 + up), hx = GX - r(4.8), hy = by - r(2.8);
    PX.line(GX + r(5), by - r(1), GX + r(8.2), by - r(4), 1, k > .8 ? 2 : 1);
    pxLegs([GX - r(3.2), GX + r(3.6)], n(3 + up), n(2));
    PX.ell(GX + 1, by, r(5.4), r(3.4), 1);
    PX.ell(GX + 1, by + r(1.6), r(3.6), r(1.5), 2);
    PX.ell(hx, hy, r(3.1), r(2.7), 1);
    PX.ell(hx - r(2), hy + r(1), r(1.6), r(1.2), 2);
    PX.eye(hx - r(1), hy - r(0.6), k > .8);
    return pxAnc(hx, hy, hy - r(2.7), hx - r(3.1), GX + 1, by - r(3.4), GX + r(8.2), by - r(4));
  },
  biped(k) {
    const { r, n } = pxMk(k), by = GY - r(6), hx = GX - r(1), hy = by - r(4.4);
    PX.line(GX + r(3), by + r(2), GX + r(6.5), by + r(1), 1, 1);
    pxLegs([GX - r(2.6), GX + r(0.8)], n(3), n(2));
    PX.ell(GX, by, r(3.5), r(3.7), 1);
    PX.ell(GX - r(1), by + r(0.8), r(2.1), r(2.4), 2);
    PX.line(GX - r(3.4), by - r(0.6), GX - r(4.8), by + r(1.6), 1, n(1.6));
    PX.ell(hx, hy, r(3.1), r(2.7), 1);
    PX.ell(hx - r(1.8), hy + r(0.9), r(1.5), r(1.1), 2);
    PX.eye(hx - r(1.3), hy - r(0.5), k > .8);
    return pxAnc(hx, hy, hy - r(2.7), hx - r(3), GX, by - r(3.7), GX + r(6.5), by + r(1));
  },
  bird(k) {
    const { r, n } = pxMk(k), by = GY - r(5.5), hx = GX - r(3.2), hy = by - r(3.3);
    PX.tri(GX + r(4), by - r(1), GX + r(9), by - r(3), GX + r(6), by + r(2), 3);
    pxLegs([GX - r(1.5), GX + r(1)], Math.max(2, n(2.5)), 1, 4);
    PX.ell(GX + 1, by, r(5), r(3.6), 1);
    PX.ell(GX, by + r(1.6), r(3.2), r(1.6), 2);
    PX.ell(GX + r(2), by - r(0.2), r(2.8), r(1.8), 3);
    PX.ell(hx, hy, r(2.9), r(2.7), 1);
    PX.tri(hx - r(2.8), hy - r(0.4), hx - r(5.4), hy + r(0.8), hx - r(2.8), hy + r(1.8), 5);
    PX.eye(hx - r(0.8), hy - r(0.6), k > .8);
    return pxAnc(hx, hy, hy - r(2.7), hx - r(5), GX + 1, by - r(3.6), GX + r(9), by - r(3));
  },
  fish(k) {
    const { r } = pxMk(k), cy = GY - r(6);
    PX.tri(GX + r(4), cy, GX + r(8.5), cy - r(3.5), GX + r(8.5), cy + r(3.5), 3);
    PX.tri(GX - r(1), cy - r(3), GX + r(3), cy - r(5), GX + r(3), cy - r(2), 3);
    PX.ell(GX - 0.5, cy, r(5.6), r(3.7), 1);
    PX.ell(GX - 0.5, cy + r(1.7), r(4.4), r(1.6), 2);
    PX.ell(GX + r(1), cy + r(1), r(1.8), r(1.2), 3);
    PX.eye(GX - r(3.6), cy - r(1), k > .8);
    return pxAnc(GX - r(3), cy, cy - r(3.7), GX - r(6), GX, cy - r(5), GX + r(8.5), cy);
  },
  snake(k) {
    const { r } = pxMk(k);
    PX.ell(GX + 1, GY - r(2), r(6), r(2), 1);
    PX.ell(GX + 1, GY - r(1.2), r(4.5), r(1.2), 2);
    PX.line(GX + r(5), GY - r(2.5), GX + r(8), GY - r(5), 1, k > .8 ? 2 : 1);
    for (let i = 0; i < 7; i++) {
      const t = i / 6, x = GX - r(2) + Math.sin(t * 5) * r(2.2), y = GY - r(3) - t * r(8);
      PX.ell(x, y, r(1.9), r(1.9), 1);
    }
    const hx = GX - r(2.6), hy = GY - r(11.4);
    PX.ell(hx, hy, r(2.9), r(2.2), 1);
    PX.ell(hx - r(1.6), hy + r(0.8), r(1.5), r(1), 2);
    PX.eye(hx - r(0.6), hy - r(0.6), k > .8);
    return pxAnc(hx, hy, hy - r(2.2), hx - r(3), GX, GY - r(5), GX + r(8), GY - r(5));
  },
  blob(k) {
    const { r, n } = pxMk(k), by = GY - r(4.8);
    pxLegs([GX - r(3.4), GX + r(1.6)], n(1.6), n(2), 4);
    PX.ell(GX, by, r(5.8), r(4.8), 1);
    PX.ell(GX, by + r(1.6), r(4), r(2.6), 2);
    PX.eye(GX - r(2.8), by - r(1.2), k > .8);
    PX.eye(GX + r(0.8), by - r(1.2), k > .8);
    return pxAnc(GX, by, by - r(4.8), GX - r(5.8), GX, by - r(4.8), GX + r(5.8), by);
  },
  fat(k) {
    const { r, n } = pxMk(k), by = GY - r(5.2), hx = GX - r(1.5), hy = by - r(5);
    pxLegs([GX - r(3.5), GX + r(1.2)], n(2), n(2.4));
    PX.ell(GX, by, r(5.8), r(5), 1);
    PX.ell(GX - r(0.5), by + r(0.8), r(4.2), r(3.6), 2);
    PX.line(GX - r(5.2), by - r(1), GX - r(6.4), by + r(2), 1, n(1.6));
    PX.ell(hx, hy, r(3), r(2.5), 1);
    PX.ell(hx - r(1.6), hy + r(0.8), r(1.4), r(1), 2);
    PX.eye(hx - r(1.2), hy - r(0.4), k > .8);
    return pxAnc(hx, hy, hy - r(2.5), hx - r(3), GX, by - r(5), GX + r(5.8), by);
  },
  worm(k) {
    const { r } = pxMk(k), hx = GX - r(5), hy = GY - r(5.4);
    for (let i = 4; i >= 1; i--) {
      PX.ell(GX - r(2.2) + (i - 1) * r(2.7), GY - r(2.6), r(2.3), r(2.4), i % 2 ? 1 : 3);
      PX.rect(Math.round(GX - r(2.2) + (i - 1) * r(2.7)), GY - 1, 1, 1, 4);
    }
    PX.ell(hx, hy, r(3), r(2.9), 1);
    PX.eye(hx - r(1.2), hy - r(0.4), k > .8);
    return pxAnc(hx, hy, hy - r(2.9), hx - r(3), GX + r(2), GY - r(5), GX + r(7), GY - r(2.6));
  },
};
