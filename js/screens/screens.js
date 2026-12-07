// Navegación entre pantallas. Cada pantalla registra {html, bind}
const SCREENS = {};

// El panel ocupa justo el hueco entre la cabecera y la barra de pestañas (sin dejar ver la arena)
function fitPanel() {
  const h = $('header').getBoundingClientRect(), n = $('nav').getBoundingClientRect();
  const a = $('#app').getBoundingClientRect();
  $('#panel').style.top = h.bottom - a.top + 'px';
  $('#panel').style.bottom = a.bottom - n.top + 'px';
}
window.addEventListener('resize', fitPanel);

function screen(name) {
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.s === name));
  const sc = SCREENS[name];
  document.body.classList.toggle('away', !!sc); // el panel de forja solo se ve en combate
  if (!sc) { // 'game' = arena
    $('#panel').hidden = true;
    if (!B && !FARMRUN) startWave(); // tras la granja el combate normal estaba en OFF
    return;
  }
  fitPanel();
  $('#panel').innerHTML = sc.html();
  $('#panel').hidden = false;
  if (sc.bind) sc.bind();
}
