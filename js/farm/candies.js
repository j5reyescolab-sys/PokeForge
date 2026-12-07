// Caramelos raros: los sueltan los rivales al caer. Los 4 primeros dan EXP fija (poca → muchísima,
// pensados para el final del juego, donde cada nivel cuesta miles de EXP); `candy` sube 1 nivel
// entero (el mismo que da la Granja). `min` = nivel mínimo del rival; `w` = peso al sortear.
const CANDIES = [
  { k: 'c1', ico: '🍡', n: 'Caramelo raro S', xp: 500, min: 1, w: 16 },
  { k: 'c2', ico: '🍭', n: 'Caramelo raro M', xp: 3000, min: 15, w: 8 },
  { k: 'c3', ico: '🍩', n: 'Caramelo raro L', xp: 15000, min: 40, w: 4 },
  { k: 'c4', ico: '🍪', n: 'Caramelo raro XL', xp: 60000, min: 65, w: 2 },
  { k: 'candy', ico: '🍬', n: 'Caramelo ★ +1 nivel', min: 85, w: 1 },
];
const invN = k => FD().inv[k] || 0;

// Al caer un rival: con CANDY_DROP (jefe: CANDY_BOSS) suelta un caramelo acorde a su nivel
function dropCandy(e) {
  if (Math.random() >= (S.wave === 10 ? CANDY_BOSS : CANDY_DROP)) return;
  const ok = CANDIES.filter(c => c.min <= e.m.lv);
  let t = Math.random() * sum(ok.map(c => c.w));
  const c = ok.find(x => (t -= x.w) <= 0) || ok[0];
  FD().inv[c.k] = invN(c.k) + 1;
  logLine(`${c.ico} ¡${c.n}! (×${invN(c.k)})`, 'ok');
}

// Botones de los caramelos de EXP en el detalle de una criatura
// ¿No puede subir más? (tope de la zona o Nv.100): sus caramelos salen en marrón y no se gastan
const atCap = m => m.lv >= Math.min(100, levelCap());

const capToast = m =>
  toast(m.lv >= 100 ? 'Ya está al nivel máximo' : `Tope de la zona (Nv.${levelCap()})`);

function candyBtnsHtml(m) {
  return `<div class="row useRow">${CANDIES.filter(c => c.xp).map(c =>
    `<button class="sec ${atCap(m) ? 'maxed' : ''}" id="u${c.k}"
      ${invN(c.k) < 1 ? 'disabled' : ''}>${c.ico} +${c.xp} EXP
      <b>×${invN(c.k)}</b></button>`).join('')}</div>`;
}

function bindCandies(m) {
  CANDIES.filter(c => c.xp).forEach(c => {
    $('#u' + c.k).onclick = () => {
      if (atCap(m)) return capToast(m);
      if (invN(c.k) < 1) return toast('No te quedan');
      FD().inv[c.k]--;
      const lv = m.lv; gainXp(m, c.xp);
      toast(`${SPECIES[m.s].n} +${c.xp} EXP${m.lv > lv ? ` → Nv.${m.lv}` : ''}`);
      backToMon(m);
    };
  });
}
