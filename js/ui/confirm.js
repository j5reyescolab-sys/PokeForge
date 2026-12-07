// Confirmación propia por pasos (el confirm() nativo puede estar bloqueado en el navegador).
// steps = [{t: título, d: detalle HTML, ok: texto del botón}]; con 2+ pasos hay doble check.
// onYes se ejecuta solo tras confirmar el último. Se dibuja arriba y por encima de los paneles.
function confirmSteps(steps, onYes) {
  const el = document.createElement('div');
  el.id = 'cfm';
  document.body.appendChild(el);
  let i = 0;
  const draw = () => {
    const s = steps[i];
    el.innerHTML = `<div class="box"><h3>${s.t}</h3><p>${s.d}</p>
      <div class="row"><button class="red" id="cfmY">${s.ok}</button>
      <button id="cfmN">Cancelar</button></div>
      <div class="small">Paso ${i + 1} de ${steps.length}</div></div>`;
    $('#cfmN').onclick = () => el.remove();
    $('#cfmY').onclick = () => {
      if (++i < steps.length) return draw();
      el.remove();
      onYes();
    };
  };
  draw();
}
