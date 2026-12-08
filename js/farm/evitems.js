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

// Borrador de reparto (ficha → Entrenar): du[i] = pesas puestas en el stat i. Se puede cambiar como
// se quiera ANTES de aceptar; solo al aceptar se gastan las pesas. evPlan = lo que entra de verdad
// por stat (tope 252 por stat y 510 en total, aplicando los stats en orden como usePesas)
function evPlan(m, du) {
  let room = EV_MAX_TOTAL - evTotal(m);
  return du.map((n, i) => {
    const g = Math.max(0, Math.min(n * PESA_EV, EV_MAX_STAT - m.ev[i], room));
    room -= g;
    return g;
  });
}
// ¿Una pesa más en el stat i aporta EV y alcanzan las pesas?
function evCanInc(m, du, i) {
  const up = du.map((n, k) => (k === i ? n + 1 : n));
  return sum(du) < invN('pesa') && sum(evPlan(m, up)) > sum(evPlan(m, du));
}
// Acepta el borrador: gasta las pesas y aplica los EV. Devuelve los EV que entraron
function evAccept(m, du) {
  const got = sum(evPlan(m, du));
  du.forEach((n, i) => { if (n) usePesas(m, i, n); });
  return got;
}