// Más arquetipos de cuerpo (se añaden a ARCH de arch-a.js)
Object.assign(ARCH, {
  bug(k) {
    const { r, n } = pxMk(k), by = GY - r(6), hx = GX - r(4.4), hy = by - r(0.8);
    for (let i = 0; i < 3; i++) {
      PX.line(GX - r(2) + i * r(2.2), by + r(2), GX - r(3) + i * r(2.4), GY - 1, 4);
    }
    PX.ell(GX + r(3.4), by + r(0.6), r(3.6), r(2.4), 1);
    PX.ell(GX + r(3.4), by + r(1.2), r(2.6), r(1.2), 3);
    PX.ell(GX - r(0.5), by, r(2.6), r(2.4), 1);
    PX.ell(GX + r(1), by - r(3.4), r(3.8), r(2.2), 7);
    PX.ell(hx, hy, r(2.4), r(2.3), 1);
    PX.eye(hx - r(1), hy - r(0.4), k > .8);
    return pxAnc(hx, hy, hy - r(2.3), hx - r(2.4), GX, by - r(2.4), GX + r(7), by + r(1));
  },
  crab(k) {
    const { r, n } = pxMk(k), by = GY - r(3.8);
    for (let i = 0; i < 3; i++) {
      PX.line(GX - r(4.4) + i * r(1.2), by + r(1.4), GX - r(6.4) + i * r(1.4), GY - 1, 4);
      PX.line(GX + r(4.4) - i * r(1.2), by + r(1.4), GX + r(6.4) - i * r(1.4), GY - 1, 4);
    }
    PX.ell(GX, by, r(5.2), r(3.1), 1);
    PX.ell(GX, by + r(1.2), r(3.6), r(1.4), 2);
    for (const sx of [-1, 1]) {
      PX.line(GX + sx * r(4.4), by - r(1), GX + sx * r(6.6), by - r(3.4), 1, n(1.4));
      PX.ell(GX + sx * r(6.4), by - r(4.4), r(2.2), r(2), 3);
      PX.set(GX + sx * r(6.4), by - r(5.6), 0);
    }
    PX.eye(GX - r(2), by - r(2), k > .8); PX.eye(GX + r(1), by - r(2), k > .8);
    return pxAnc(GX, by - r(1.5), by - r(3), GX - r(5), GX, by - r(3), GX + r(5.2), by);
  },
  ghost(k) {
    const { r } = pxMk(k), cy = GY - r(8), w = Math.round(r(9.6));
    PX.ell(GX, cy, r(4.8), r(5), 1);
    PX.rect(Math.round(GX - r(4.8)), Math.round(cy), w, Math.round(r(4.4)), 1);
    const by = Math.round(cy + r(4.4)) + 0;
    for (let x = Math.round(GX - r(4.8)); x < Math.round(GX - r(4.8)) + w; x += 2) PX.set(x, by, 0);
    PX.ell(GX - r(5.4), cy + r(1.4), r(1.7), r(1), 3);
    PX.ell(GX + r(5.4), cy + r(1.4), r(1.7), r(1), 3);
    PX.eye(GX - r(2.4), cy - r(0.6), true); PX.eye(GX + r(0.6), cy - r(0.6), true);
    PX.rect(Math.round(GX - r(1)), Math.round(cy + r(2)), Math.max(2, Math.round(r(2))), 1, 4);
    return pxAnc(GX, cy, cy - r(5), GX - r(4.8), GX, cy - r(5), GX + r(5), cy + r(3));
  },
  ball(k) {
    const { r } = pxMk(k), cy = GY - r(5.2);
    PX.ell(GX, cy, r(5.2), r(5.2), 1);
    PX.ell(GX, cy + r(1.6), r(4), r(3), 2);
    PX.eye(GX - r(2.4), cy - r(0.6), k > .8); PX.eye(GX + r(0.8), cy - r(0.6), k > .8);
    PX.rect(Math.round(GX - r(0.6)), Math.round(cy + r(1.6)), Math.max(1, Math.round(r(2))), 1, 4);
    return pxAnc(GX, cy, cy - r(5.2), GX - r(5.2), GX, cy - r(5.2), GX + r(5.2), cy);
  },
  rock(k) {
    const { r, n } = pxMk(k), by = GY - r(4.6);
    PX.ell(GX + r(2.6), by - r(2.4), r(2.4), r(2), 1);
    PX.ell(GX, by, r(5.6), r(4.4), 1);
    PX.ell(GX - r(3.4), by - r(3.2), r(2.4), r(2), 1);
    PX.line(GX - r(5.4), by + r(0.4), GX - r(6.4), by + r(2.4), 3, n(2));
    PX.line(GX + r(5.4), by + r(0.4), GX + r(6.4), by + r(2.4), 3, n(2));
    PX.set(GX + r(1), by - r(1), 4); PX.set(GX + r(2), by, 4); PX.set(GX + r(2), by + r(1), 4);
    PX.eye(GX - r(3.2), by - r(0.4), k > .8); PX.eye(GX - r(0.4), by - r(0.4), k > .8);
    return pxAnc(GX - r(1), by - r(1), by - r(4.4), GX - r(5.6), GX, by - r(4.4), GX + r(5.6), by);
  },
  jelly(k) {
    const { r, n } = pxMk(k), cy = GY - r(9);
    for (let i = -2; i <= 2; i++) {
      PX.line(GX + i * r(1.8), cy + r(2.4), GX + i * r(1.8) + (i % 2 ? 1 : -1), GY - 1, 3);
    }
    PX.ell(GX, cy, r(5.2), r(4.2), 1);
    PX.rect(Math.round(GX - r(5.2)), Math.round(cy), Math.round(r(10.4)), n(2.4), 1);
    PX.eye(GX - r(2.4), cy + r(0.4), true); PX.eye(GX + r(0.6), cy + r(0.4), true);
    return pxAnc(GX, cy, cy - r(4.2), GX - r(5.2), GX, cy - r(4.2), GX + r(5), cy + r(3));
  },
  shell(k) {
    const { r, n } = pxMk(k), by = GY - r(4);
    pxLegs([GX - r(2.6), GX + r(2.8)], n(2), n(2));
    PX.ell(GX + r(2), by, r(5.4), r(4.6), 3);
    PX.ell(GX + r(2), by + r(2.6), r(5.4), r(2), 1);
    for (const dx of [-2, 1, 4]) PX.line(GX + r(dx), by - r(2), GX + r(dx + 1), by + r(1.4), 1);
    const hx = GX - r(5), hy = GY - r(5.6);
    PX.ell(hx, hy, r(2.6), r(2.3), 1);
    PX.eye(hx - r(0.8), hy - r(0.4), k > .8);
    return pxAnc(hx, hy, hy - r(2.3), hx - r(2.6), GX + r(2), by - r(4.6), GX + r(7.4), by + r(1));
  },
  star(k) {
    const { r } = pxMk(k), cy = GY - r(8), pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r(3.4) : r(8);
      pts.push([GX + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    PX.poly(pts, 1);
    PX.ell(GX, cy, r(2.6), r(2.6), 2);
    PX.eye(GX - r(1.6), cy - r(0.4), k > .8); PX.eye(GX + r(0.4), cy - r(0.4), k > .8);
    return pxAnc(GX, cy, cy - r(8), GX - r(7), GX, cy - r(8), GX + r(7), cy + r(6));
  },
  drake(k) {
    const { r, n } = pxMk(k), by = GY - r(4.2), hx = GX - r(5.6), hy = by - r(6.4);
    PX.line(GX + r(4), by, GX + r(8.6), by - r(3.5), 1, n(2));
    pxLegs([GX - r(2.4), GX + r(3)], n(2.5), n(2));
    PX.ell(GX + 1, by, r(5), r(3.2), 1);
    PX.ell(GX + 1, by + r(1.4), r(3.6), r(1.3), 2);
    PX.line(GX - r(3), by - r(1.5), hx + r(1), hy + r(1.5), 1, n(2.4));
    PX.ell(hx, hy, r(2.8), r(2.1), 1);
    PX.ell(hx - r(2), hy + r(0.6), r(1.6), r(1.2), 2);
    PX.eye(hx - r(0.6), hy - r(0.6), k > .8);
    return pxAnc(hx, hy, hy - r(2.1), hx - r(3.6), GX + 1, by - r(3.2), GX + r(8.6), by - r(3.5));
  },
  shroom(k) {
    const { r, n } = pxMk(k), cy = GY - r(9.5);
    PX.ell(GX, GY - r(3.8), r(3), r(3.6), 2);
    pxLegs([GX - r(2.4), GX + r(0.6)], n(1.4), n(2), 4);
    PX.ell(GX, cy, r(6), r(3.6), 3);
    PX.set(GX - r(3), cy - r(1), 7); PX.set(GX + r(2), cy - r(2), 7); PX.set(GX + r(3), cy, 7);
    PX.eye(GX - r(1.8), GY - r(4.4), k > .8); PX.eye(GX + r(0.4), GY - r(4.4), k > .8);
    return pxAnc(GX, cy, cy - r(3.6), GX - r(6), GX, cy - r(3.6), GX + r(5), GY - r(4));
  },
  sprout(k) {
    const { r, n } = pxMk(k), hy = GY - r(10.4), hx = GX - r(1);
    for (let i = 0; i < 6; i++) {
      const x = Math.round(GX + Math.sin(i * .9) * r(1.2));
      PX.rect(x, GY - 1 - Math.round(i * r(1.4)), n(2), n(2), 1);
    }
    PX.tri(GX - r(5), GY - r(2), GX, GY - r(1), GX - r(1), GY - r(4.4), 9);
    PX.tri(GX + r(5), GY - r(3), GX, GY - r(1), GX + r(1), GY - r(4.4), 9);
    PX.ell(hx, hy, r(3.6), r(3.2), 1);
    PX.ell(hx - r(2.2), hy + r(0.8), r(1.6), r(1.4), 4);
    PX.eye(hx - r(1), hy - r(1.4), k > .8);
    return pxAnc(hx, hy, hy - r(3.2), hx - r(3.6), hx + r(1), hy - r(3), GX + r(4), GY - r(3));
  },
});
