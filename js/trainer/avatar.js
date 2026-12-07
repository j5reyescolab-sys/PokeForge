// Avatar del entrenador en pixel art (original, dibujado por código): 16×24 px según S.tr.look.
// avatarSrc() devuelve una imagen (dataURL, en caché por combinación). Animaciones: css/trainer.css
const AV_W = 16, AV_H = 24, AV_CACHE = {};
const lookVal = (k, l = trState().look) => LOOK[k].o[lookOk(k, l[k] | 0) ? l[k] | 0 : 0][1];

function avatarSrc(look = trState().look) {
  const key = Object.keys(LOOK).map(k => look[k] | 0).join('-');
  if (AV_CACHE[key]) return AV_CACHE[key];
  const c = document.createElement('canvas');
  c.width = AV_W; c.height = AV_H;
  const g = c.getContext('2d'), r = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const v = k => lookVal(k, look);
  const skin = v('skin'), hair = v('hcol'), top = v('top'), hs = v('hair'), hat = v('hat');
  const acc = v('acc'), dark = '#1d1d28', pants = '#3a3f58';
  if (acc === 3) r('#8a1f2a', 3, 9, 10, 12); // capa (detrás)
  if (acc === 1) r('#8a5a2a', 2, 10, 3, 6); // mochila
  if (hs === 1) r(hair, 4, 4, 8, 9); // pelo largo (detrás)
  if (hs === 3) r(hair, 12, 6, 2, 5); // coleta
  r(skin, 5, 3, 6, 6); // cara
  r(dark, 6, 6); r(dark, 9, 6); // ojos
  r('#c0605a', 7, 8, 2, 1); // boca
  r(hair, 5, 2, 6, 2); r(hair, 4, 3, 1, 3); r(hair, 11, 3, 1, 3); // pelo
  if (hs === 2) { r(hair, 4, 1); r(hair, 7, 0, 2, 2); r(hair, 11, 1); } // erizo
  if (hat === 1) { r(top, 4, 1, 8, 2); r(top, 10, 3, 4, 1); } // gorra
  if (hat === 2) { r('#e8e8f0', 4, 0, 8, 3); r(top, 7, 0, 2, 1); } // gorro de lana
  if (hat === 3) { r('#f2c230', 5, 0, 6, 2); r('#e04a4a', 7, 0, 2, 1); } // corona
  r(top, 4, 9, 8, 6); r(skin, 3, 10, 1, 4); r(skin, 12, 10, 1, 4); // cuerpo y brazos
  if (acc === 2) r('#e0d040', 4, 9, 8, 1); // bufanda
  r(pants, 5, 15, 6, 2); r(pants, 5, 17, 2, 3); r(pants, 9, 17, 2, 3); // piernas
  r(dark, 4, 20, 3, 2); r(dark, 9, 20, 3, 2); // zapatos
  return (AV_CACHE[key] = c.toDataURL());
}

// <img> del entrenador; cls: 'idle' | 'pop' | 'jump' | 'cheer' (animaciones)
const avatarImg = (cls = 'idle', look) =>
  `<img class="trav ${cls}" src="${avatarSrc(look)}" alt="Entrenador">`;

// Compañero al lado: su sprite con aura del color de su tipo (y brillo si es shiny)
function palImg(cls = 'idle', m = pal()) {
  if (!m) return '';
  const col = TYPES[SPECIES[m.s].t[0]];
  return `<img class="palav ${cls} ${m.sh ? 'sh' : ''}" style="--aura:${col}"
    src="${sprite(m.s, m.sh)}" alt="${SPECIES[m.s].n}">`;
}
