// Nombre del entrenador: línea bajo el dinero. Se elige UNA sola vez (S.name; '' = sin elegir)

const NAME_MAX = 14;
const cleanName = v => v.replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);

// Esquina izquierda de la fila de la ruta: nombre y nivel máximo que se puede alcanzar en esta zona
// (con el entrenador y su compañero, trainer/trainer-ui.js). Tocar = perfil; esfera roja = compañero
function renderWho() {
  const el = $('#who'), lv = trLv();
  const html = `<div class="trduo">${avatarImg()}${palImg()}</div><div class="whot">
    <b>${S.name || 'Pon tu nombre'}</b><span>🧢 Nv.${lv} ${trRank(lv)[2]} · ⬆ máx. ${levelCap()}</span>
    </div>${palBallHtml('whoPal')}`;
  if (html === renderWho.last) return; // sin cambios: no se reinician sus animaciones
  renderWho.last = html;
  el.innerHTML = html;
  el.classList.toggle('set', !!S.name);
  $('#whoPal').onclick = e => { e.stopPropagation(); if (canOpenPanel()) showPalPicker(); };
}

function askName() {
  if (S.name) return toast('Tu nombre ya está elegido y no se puede cambiar');
  modal(`<h3>🧢 ¿Cómo te llamas, entrenador?</h3>
    <input id="nmIn" maxlength="${NAME_MAX}" placeholder="Tu nombre" autocomplete="off">
    <div class="small">Solo puedes elegirlo <b>una vez</b>: piénsalo bien (máx. ${NAME_MAX} letras).</div>
    <div class="row"><button id="nmOk">Guardar</button><button class="sec" id="nmX">Cancelar</button></div>`);
  $('#nmIn').focus();
  $('#nmX').onclick = closeModal;
  $('#nmOk').onclick = () => {
    const v = cleanName($('#nmIn').value);
    if (v.length < 2) return toast('Escribe al menos 2 letras');
    S.name = v; save(); closeModal(); renderWho();
    toast(`¡Bienvenido, ${v}!`);
  };
}
