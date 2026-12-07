// Rasgos que se dibujan sobre el cuerpo usando las anclas del arquetipo: FEAT[nombre](a, k)
// (a.hx,a.hy cabeza · a.top cima · a.fr frente · a.bx,a.by lomo · a.tx,a.ty punta de cola)
const FEAT = {
  ears(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(2.6), a.top + 1, a.hx - r(1.8), a.top - r(3), a.hx - r(0.4), a.top + 1, 1);
    PX.tri(a.hx + r(0.2), a.top + 1, a.hx + r(1.4), a.top - r(3), a.hx + r(2.4), a.top + 1, 1);
    PX.set(a.hx - r(1.8), a.top - r(0.6), 3); PX.set(a.hx + r(1.4), a.top - r(0.6), 3);
  },
  long(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(2.4), a.top + 1, a.hx - r(2.2), a.top - r(5.4), a.hx - r(0.8), a.top + 1, 1);
    PX.tri(a.hx + r(0.4), a.top + 1, a.hx + r(1.6), a.top - r(5.4), a.hx + r(2.6), a.top + 1, 1);
    PX.line(a.hx - r(1.6), a.top - r(0.4), a.hx - r(1.8), a.top - r(3.4), 3);
  },
  horn(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(1.8), a.top + 1, a.hx - r(1.4), a.top - r(3.6), a.hx - r(0.2), a.top + 1, 2);
  },
  horns(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(2.4), a.top + 1, a.hx - r(2.8), a.top - r(3.2), a.hx - r(0.8), a.top + 1, 2);
    PX.tri(a.hx + r(0.4), a.top + 1, a.hx + r(1.6), a.top - r(3.2), a.hx + r(2.4), a.top + 1, 2);
  },
  leaf(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(1.4), a.top + 1, a.hx - r(3), a.top - r(3), a.hx + r(0.4), a.top, 9);
    PX.tri(a.hx - r(0.4), a.top + 1, a.hx + r(2.6), a.top - r(3.2), a.hx + r(1.8), a.top + 1, 9);
  },
  bulb(a, k) {
    const r = v => v * k;
    PX.ell(a.bx, a.by - r(0.4), r(2.6), r(2.2), 9);
    PX.set(a.bx - 1, a.by - r(1.2), 10);
  },
  flower(a, k) {
    const r = v => v * k;
    PX.ell(a.bx, a.by - r(1.4), r(3), r(2.6), 8);
    PX.ell(a.bx, a.by - r(1.4), r(1.1), r(1.1), 5);
  },
  flametail(a, k) {
    const r = v => v * k;
    PX.ell(a.tx, a.ty - r(1.4), r(1.7), r(2.5), 8);
    PX.ell(a.tx, a.ty - r(1), r(0.8), r(1.4), 5);
  },
  flame(a, k) {
    const r = v => v * k;
    PX.tri(a.hx - r(1.6), a.top + 1, a.hx, a.top - r(3.6), a.hx + r(1.8), a.top + 1, 8);
    PX.tri(a.hx - r(0.6), a.top + 1, a.hx, a.top - r(1.6), a.hx + r(0.8), a.top + 1, 5);
  },
  fins(a, k) {
    const r = v => v * k;
    PX.tri(a.hx + r(1), a.top + 1, a.hx + r(3.2), a.top - r(2.4), a.hx + r(3.4), a.hy, 3);
    PX.tri(a.bx - r(1), a.by + 1, a.bx + r(2), a.by - r(3), a.bx + r(3.6), a.by + 1, 3);
  },
  spikes(a, k) {
    const r = v => v * k;
    for (let i = 0; i < 4; i++) {
      const x = a.bx - r(3) + i * r(2.2);
      PX.tri(x, a.by + 1, x + r(0.8), a.by - r(2.6), x + r(1.6), a.by + 1, 3);
    }
  },
  wings(a, k) {
    const r = v => v * k;
    PX.tri(a.bx - r(1), a.by + r(1), a.bx + r(3.6), a.by - r(5), a.bx + r(5.6), a.by + r(2), 3);
    PX.tri(a.bx, a.by + r(1), a.bx + r(3.4), a.by - r(2.6), a.bx + r(4), a.by + r(1.4), 7);
  },
  gem(a, k) {
    PX.rect(Math.round(a.hx - 0.5), Math.round(a.top - 0.4 * k), 2, 2, 5);
  },
  bolt(a, k) {
    const r = v => v * k;
    PX.line(a.tx, a.ty, a.tx - r(2), a.ty - r(2), 5);
    PX.line(a.tx - r(2), a.ty - r(2), a.tx, a.ty - r(2.6), 5);
    PX.line(a.tx, a.ty - r(2.6), a.tx - r(2), a.ty - r(5), 5);
    PX.set(a.hx - r(0.4), a.hy + r(1.4), 8);
  },
  frost(a, k) {
    const r = v => v * k;
    for (let i = 0; i < 3; i++) {
      const x = a.bx - r(2) + i * r(2.4);
      PX.tri(x, a.by + 1, x + r(0.8), a.by - r(3.2), x + r(1.6), a.by + 1, 10);
    }
  },
  mane(a, k) {
    const r = v => v * k;
    PX.ell(a.hx + r(2.8), a.hy + r(0.6), r(2), r(2.4), 3);
  },
  fist(a, k) {
    const r = v => v * k;
    PX.ell(a.hx - r(2.6), a.hy + r(4.6), r(1.8), r(1.6), 3);
  },
  spots(a) {
    for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) {
      if (PX.at(x, y) === 1 && (x * 7 + y * 13) % 11 === 0) PX.set(x, y, 4);
    }
  },
  stripes(a) {
    for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) {
      if (PX.at(x, y) === 1 && x % 3 === 0 && y >= a.by) PX.set(x, y, 4);
    }
  },
  antenna(a, k) {
    const r = v => v * k;
    PX.line(a.hx - 1, a.top, a.hx - r(2.4), a.top - r(3), 4);
    PX.set(a.hx - r(2.4), a.top - r(3.4), 5);
    PX.line(a.hx + 1, a.top, a.hx + r(1.2), a.top - r(3), 4);
    PX.set(a.hx + r(1.2), a.top - r(3.4), 5);
  },
  crown(a, k) {
    const r = v => v * k;
    const w = Math.max(3, Math.round(r(3.6)));
    PX.rect(Math.round(a.hx - r(1.8)), Math.round(a.top - 1), w, 2, 5);
    for (const dx of [-1.8, 0, 1.6]) PX.set(a.hx + r(dx), a.top - 2, 5);
  },
};
