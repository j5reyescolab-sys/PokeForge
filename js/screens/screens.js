// Navegación entre pantallas. Cada pantalla registra {html, bind}
const SCREENS = {};

function screen(name) {
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.s === name));
  const sc = SCREENS[name];
  document.body.classList.toggle('away', !!sc); // el panel de forja solo se ve en combate
  if (!sc) { // 'game' = arena
    $('#panel').hidden = true;
    if (!B && !FARMRUN) startWave(); // tras la granja el combate normal estaba en OFF
    return;
  }
  $('#panel').innerHTML = sc.html();
  $('#panel').hidden = false;
  if (sc.bind) sc.bind();
}
