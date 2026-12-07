// Pantalla Mochila: todos los objetos (caramelos, mentas) y, más adelante, piedras y vallas.
// Solo se consultan aquí; se usan desde el detalle de cada criatura (toca una en el PC o equipo)

const BAG_SOON = [
  ['🪨', 'Piedras de evolución', 'Evolucionan a las criaturas que lo necesiten'],
  ['🚧', 'Vallas', 'Mejoran tu suerte: más probabilidad de shiny y de especies raras'],
  ['🎒', 'Otros objetos', 'Más utilidades para el equipo'],
];

function bagRow(ico, name, desc, n) {
  return `<div class="bagRow ${n ? '' : 'zero'}"><span class="bi">${ico}</span>
    <div><b>${name}</b><div class="small">${desc}</div></div><span class="bn">×${n}</span></div>`;
}

SCREENS.bag = {
  html() {
    const xp = c => c.xp ? `+${c.xp} EXP a una criatura` : 'Sube 1 nivel entero';
    const candies = CANDIES.map(c => bagRow(c.ico, c.n, xp(c), invN(c.k))).join('');
    const soon = BAG_SOON.map(([i, n, d]) => `<div class="bagRow zero"><span class="bi">${i}</span>
      <div><b>${n}</b><div class="small">${d}</div></div><span class="bn">pronto</span></div>`).join('');
    return `<h3>🎒 Mochila</h3>
      <div class="small">Se usan desde el detalle de cada criatura (toca una en el PC o en el equipo).</div>
      <h4>Caramelos</h4>${candies}
      <h4>Objetos</h4>${bagRow('🪽', 'Menta', 'Cambia la naturaleza de una criatura', invN('mint'))}
      ${EV_ITEMS.map(x => bagRow(x.ico, x.n, x.d, invN(x.k))).join('')}
      <h4>Próximamente</h4>${soon}`;
  },
};
