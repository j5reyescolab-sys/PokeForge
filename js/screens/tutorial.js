// Tutorial: tarjeta (#tut) con un mensaje corto + recuadro amarillo (#tutHl) sobre lo resaltado.
// Dos usos: recorrido guiado desde Ajustes (tutStart) y avisos graduales mientras juegas
// (tutAutoTick, en tutorial-auto.js). No usa el modal: la tarjeta va arriba o abajo para no tapar.
let TUT = -1, tutTimer = 0, TUT_SEL = '';

function tutEl() {
  const el = TUT_SEL && document.querySelector(TUT_SEL);
  return el && el.offsetParent ? el : null;
}

function tutEnsure() {
  if (!$('#tut')) {
    $('#app').insertAdjacentHTML('beforeend', '<div id="tutHl" hidden></div><div id="tut" hidden></div>');
  }
  clearInterval(tutTimer);
  tutTimer = setInterval(tutPlace, 250);
}

// El resaltado sigue al elemento (la barra del equipo se repinta cada tick)
function tutPlace() {
  const box = $('#tutHl'); if (!box) return;
  const el = tutEl(), app = $('#app').getBoundingClientRect();
  box.hidden = !el || $('#tut').hidden;
  if (!el) return;
  const r = el.getBoundingClientRect();
  Object.assign(box.style, { left: r.left - app.left - 3 + 'px', top: r.top - app.top - 3 + 'px',
    width: r.width + 6 + 'px', height: r.height + 6 + 'px' });
  const low = r.top + r.height / 2 > app.top + app.height * 0.55; // elemento abajo → tarjeta arriba
  const card = $('#tut');
  card.style.top = low ? '64px' : 'auto';
  card.style.bottom = low ? 'auto' : $('nav').getBoundingClientRect().height + 8 + 'px';
}

const tutOpen = () => TUT >= 0 || ($('#tut') && !$('#tut').hidden);

function tutHide() {
  TUT = -1; TUT_SEL = '';
  if ($('#tut')) { $('#tut').hidden = true; $('#tutHl').hidden = true; }
}

function tutShow(i) {
  if (i < 0 || i >= TUTORIAL.length) return tutEnd(true);
  TUT = i;
  const st = TUTORIAL[i];
  TUT_SEL = st.hl || '';
  if (!$('#modal').hidden) closeModal();
  if (st.go) screen(st.go);
  $('#tut').hidden = false;
  $('#tut').innerHTML = `<small>${i + 1}/${TUTORIAL.length}</small><b>${st.t}</b><p>${st.m}</p>
    <div class="row"><button id="tp" ${i ? '' : 'disabled'}>◀</button>
      <button id="tn">${i === TUTORIAL.length - 1 ? 'Terminar' : 'Siguiente ▶'}</button>
      <button class="sec" id="tq">✕</button></div>`;
  $('#tp').onclick = () => tutShow(i - 1);
  $('#tn').onclick = () => tutShow(i + 1);
  $('#tq').onclick = () => tutEnd(false);
  tutPlace();
}

function tutEnd(done) {
  tutHide();
  screen('opt');
  if (done) toast('Tutorial completo 🎓');
}

function tutStart() {
  tutEnsure();
  tutShow(0);
}
