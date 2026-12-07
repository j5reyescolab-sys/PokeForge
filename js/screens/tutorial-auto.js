// Tutorial gradual: cada 2 s mira si toca el siguiente aviso (TUT_AUTO) y lo enseña una sola vez.
// S.tut = {id: true, all: true = saltado}. Los jugadores veteranos lo tienen ya saltado (tutInit).
const TUT_GAP = 12000; // ms mínimos entre un aviso y el siguiente
let tutLast = Date.now() - TUT_GAP;

// Al cargar: partidas con progreso (anteriores al tutorial) no reciben los avisos básicos
function tutInit() {
  if (S.tut) return;
  const veteran = S.maxZone >= 1 || S.team.length >= 3 || S.pc.length >= 3;
  S.tut = veteran ? { all: true } : {};
}

function tutAutoShow(tr) {
  tutEnsure();
  TUT_SEL = tr.hl || '';
  S.tut[tr.id] = true; save();
  $('#tut').hidden = false;
  $('#tut').innerHTML = `<b>💡 ${tr.t}</b><p>${tr.m}</p>
    <div class="row"><button id="tok">Entendido</button>
      <button class="sec" id="tsk">Saltar tutorial</button></div>`;
  $('#tok').onclick = () => { tutHide(); tutLast = Date.now(); };
  $('#tsk').onclick = () => { S.tut.all = true; save(); tutHide(); };
  tutPlace();
}

function tutAutoTick() {
  if (!S || !S.tut) return;
  if (TUT < 0 && tutOpen() && document.body.classList.contains('away')) tutHide(); // cambió de pantalla
  if (S.tut.all || tutOpen()) return;
  if (!$('#modal').hidden || document.body.classList.contains('away') || FARMRUN) return;
  if (Date.now() - tutLast < TUT_GAP) return;
  const next = TUT_AUTO.find(t => !S.tut[t.id] && t.when());
  if (next) tutAutoShow(next);
}

// Ajustes → «Repetir el tutorial inicial»: vuelve a enseñar los avisos graduales
function tutReset() {
  S.tut = {}; save(); tutLast = Date.now() - TUT_GAP;
  toast('Los avisos del tutorial volverán mientras juegas');
}
