// Nombre del entrenador: línea bajo el dinero. Se elige UNA sola vez (S.name; '' = sin elegir)

const NAME_MAX = 14;
const cleanName = v => v.replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);

// Esquina izquierda de la fila de la ruta: nombre y progreso de la Dex (tengo / faltan)
function renderWho() {
  const el = $('#who'), n = SPECIES.length - 1;
  const have = Object.values(S.dex).filter(v => v === 2).length;
  const nm = document.createElement('b');
  nm.textContent = S.name ? S.name : 'Pon tu nombre';
  el.replaceChildren(nm);
  el.insertAdjacentHTML('beforeend', `<span>📖 Dex ${have}/${n}</span><span>faltan ${n - have}</span>`);
  el.classList.toggle('set', !!S.name);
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
