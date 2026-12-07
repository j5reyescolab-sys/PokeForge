// Pantalla Ajustes: exportar/importar, donar, forja automática, borrar
SCREENS.opt = {
  html: () => `<h3>Ajustes</h3>
    <p class="small">La partida se guarda sola en este dispositivo.
      Para pasarla a otro (móvil ↔ PC) copia el código.</p>
    <div class="row"><button id="exp">Exportar</button>
      <button id="imp">Importar</button></div>
    <div class="row"><button id="expF">💾 Descargar archivo</button>
      <button id="impF">📂 Cargar archivo</button></div>
    ${localStorage.getItem(PREV_KEY) ? `<div class="row">
      <button class="sec" id="prev">↺ Volver a la partida anterior a importar</button></div>` : ''}
    <textarea id="code" rows="4" placeholder="Código de partida"></textarea>
    <p class="small">Última copia exportada: <b>${S.expAt
      ? new Date(S.expAt).toLocaleDateString() : 'nunca'}</b>. Haz una de vez en cuando: si el
      navegador borra sus datos, es la única forma de recuperar la partida.</p>
    <h3>🎓 Tutorial</h3>
    <p class="small">Los avisos salen solos mientras juegas la primera ruta. Aquí tienes más:</p>
    <div class="row"><button id="gdb">📖 Leer la guía</button>
      <button id="tutb">▶ Recorrido guiado</button></div>
    <div class="row"><button class="sec" id="tutr">↺ Repetir avisos del principio</button></div>
    <h3>❤ Apoyar</h3>
    <p class="small">El juego es gratis y sin pagos para ganar.
      Si te gusta puedes donar.</p>
    <div class="row">
      <a class="btn" href="${DONATE_URL}" target="_blank" rel="noopener">Donar</a>
    </div>
    <h3>⚒ Forja automática</h3>
    <p class="small">Guarda especies nuevas y shinies. Si ya tienes esa especie,
      solo guarda si el IV es ≥ al mínimo o mejora al peor que tengas.</p>
    <label class="small">IV mínimo: <b id="amv">${S.autoMin}</b>%</label>
    <input type="range" id="am" min="0" max="100" step="5"
      value="${S.autoMin}" style="width:100%">
    <div class="row"><button class="red" id="wipe">Borrar partida</button></div>
    <p class="small">Versión del juego: <b>${APP_VERSION}</b></p>`,

  bind() {
    $('#tutb').onclick = tutStart;
    $('#gdb').onclick = showGuide;
    $('#tutr').onclick = tutReset;
    $('#am').oninput = e => {
      S.autoMin = +e.target.value;
      $('#amv').textContent = S.autoMin;
      save();
    };
    $('#exp').onclick = () => {
      $('#code').value = exportCode();
      $('#code').select();
      toast('Código generado: cópialo');
    };
    $('#imp').onclick = () => askImport($('#code').value);
    $('#expF').onclick = () => { downloadSave(); toast('Archivo descargado'); };
    $('#impF').onclick = () => pickSaveFile(askImport);
    if ($('#prev')) $('#prev').onclick = () => askImport(btoa(unescape(encodeURIComponent(
      localStorage.getItem(PREV_KEY)))));
    $('#wipe').onclick = () => {
      if (!confirm('¿Borrar toda la partida?')) return;
      wipeSave();
      location.reload();
    };
  },
};

// Importar: primero se comprueba el código (si no vale, no cambia nada) y luego se confirma
function askImport(code) {
  try { parseSave(decodeURIComponent(escape(atob(String(code).trim())))); }
  catch (e) { return toast('Código no válido: tu partida no se ha tocado'); }
  confirmSteps([{ t: '¿Cargar esta partida?', ok: 'Sí, cargar',
    d: 'Sustituye a la actual. La actual se guarda: podrás volver a ella desde Ajustes.' }], () => {
    try { importCode(code); location.reload(); } catch (e) { toast('Código no válido'); }
  });
}
