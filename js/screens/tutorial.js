// Tutorial paso a paso: va a cada pantalla, resalta el elemento y enseña un mensaje corto.
// No usa el modal: la tarjeta (#tut) va arriba o abajo para no tapar lo resaltado.
let TUT = -1, tutTimer = 0;

function tutEl() {
  const hl = TUT >= 0 && TUTORIAL[TUT].hl;
  const el = hl && document.querySelector(hl);
  return el && el.offsetParent ? el : null;
}

// El resaltado sigue al elemento (la barra del equipo se repinta cada tick)
function tutPlace() {
  const box = $('#tutHl'); if (!box) return;
  const el = tutEl(), app = $('#app').getBoundingClientRect();
  box.hidden = !el;
  if (!el) return;
  const r = el.getBoundingClientRect();
  Object.assign(box.style, { left: r.left - app.left - 3 + 'px', top: r.top - app.top - 3 + 'px',
    width: r.width + 6 + 'px', height: r.height + 6 + 'px' });
  const low = r.top + r.height / 2 > app.top + app.height * 0.55; // elemento abajo → tarjeta arriba
  const card = $('#tut');
  card.style.top = low ? '64px' : 'auto';
  card.style.bottom = low ? 'auto' : $('nav').getBoundingClientRect().height + 8 + 'px';
}

function tutShow(i) {
  if (i < 0 || i >= TUTORIAL.length) return tutEnd(true);
  TUT = i;
  const st = TUTORIAL[i];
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
  TUT = -1; clearInterval(tutTimer);
  $('#tut').hidden = true; $('#tutHl').hidden = true;
  screen('opt');
  if (done) toast('Tutorial completo 🎓');
}

function tutStart() {
  if (!$('#tut')) {
    $('#app').insertAdjacentHTML('beforeend', '<div id="tutHl" hidden></div><div id="tut" hidden></div>');
  }
  clearInterval(tutTimer);
  tutTimer = setInterval(tutPlace, 250);
  tutShow(0);
}
