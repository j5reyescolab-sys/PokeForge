// Pantalla Ajustes: exportar/importar, donar, forja automática, borrar
SCREENS.opt = {
  html: () => `<h3>Ajustes</h3>
    <p class="small">La partida se guarda sola en este dispositivo.
      Para pasarla a otro (móvil ↔ PC) copia el código.</p>
    <div class="row"><button id="exp">Exportar</button>
      <button id="imp">Importar</button></div>
    <textarea id="code" rows="4" placeholder="Código de partida"></textarea>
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
    $('#imp').onclick = () => {
      try { importCode($('#code').value); location.reload(); }
      catch (e) { toast('Código no válido'); }
    };
    $('#wipe').onclick = () => {
      if (!confirm('¿Borrar toda la partida?')) return;
      wipeSave();
      location.reload();
    };
  },
};
