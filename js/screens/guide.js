// Ajustes → Tutorial → «Leer la guía»: temas desplegables con ideas cortas (GUIDE)
function showGuide() {
  const items = GUIDE.map((g, i) => `<details class="gd" ${i === 0 ? 'open' : ''}><summary>${g.t}</summary>
    <ul>${g.l.map(x => `<li>${x}</li>`).join('')}</ul></details>`).join('');
  modal(`<h3>🎓 Guía del juego</h3><div class="small">Toca un tema para abrirlo.</div>
    <div class="guide">${items}</div><div class="row"><button id="gx">Cerrar</button></div>`);
  $('#gx').onclick = closeModal;
}
