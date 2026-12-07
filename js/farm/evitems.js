// Objetos de EV: 🏋 Pesa (+PESA_EV EV en el stat que elijas: reparto manual) y 🧽 Esponja
// (pone todos los EV a 0). Los sueltan los rivales al caer (EV_DROP; jefe EV_DROP_BOSS).
// Inventario en S.farm.inv (pesa, evr). Límites de EV: addEv (creatures/statcalc.js)
const PESA_EV = 10;
const EV_ITEMS = [
  { k: 'pesa', ico: '🏋', n: 'Pesa', d: `+${PESA_EV} EV en el stat que elijas`, w: 12 },
  { k: 'evr', ico: '🧽', n: 'Esponja de EV', d: 'Pone todos los EV de una criatura a 0', w: 1 },
];

function dropEvItem() {
  if (Math.random() >= (S.wave === 10 ? EV_DROP_BOSS : EV_DROP) * palMul('drop')) return;
  let t = Math.random() * sum(EV_ITEMS.map(x => x.w));
  const it = EV_ITEMS.find(x => (t -= x.w) <= 0) || EV_ITEMS[0];
  FD().inv[it.k] = invN(it.k) + 1;
  logLine(`${it.ico} ¡${it.n}! (×${invN(it.k)})`, 'ok');
}

// Usa pesas en el stat i: n pesas (o las que hagan falta para llenarlo si n = Infinity).
// Devuelve los EV que entraron (0 si no cabe nada o no hay pesas)
function usePesas(m, i, n) {
  const can = Math.min(invN('pesa'), n, Math.ceil(evRoom(m, i) / PESA_EV));
  if (can < 1) return 0;
  const got = addEv(m, i, can * PESA_EV);
  FD().inv.pesa -= can;
  save();
  return got;
}

function resetEv(m) {
  if (invN('evr') < 1 || evTotal(m) === 0) return false;
  FD().inv.evr--;
  m.ev = [0, 0, 0, 0, 0, 0];
  save();
  return true;
}
