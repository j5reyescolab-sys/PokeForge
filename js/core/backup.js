// Copia de seguridad, archivo de partida y pantalla de recuperación (ver docs/guardado.md)

// Copia la partida guardada actual (la que funciona) a BAK_KEY. Se hace al terminar de arrancar
// bien, cada hora y antes de importar
function backupSave() {
  const d = localStorage.getItem(SAVE_KEY);
  try { if (d) localStorage.setItem(BAK_KEY, d); } catch (e) {}
}

// Pide al navegador que no borre la partida al limpiar espacio (Safari borra a los 7 días sin uso)
function askPersist() {
  navigator.storage?.persist?.().catch(() => {});
}

// Descarga la partida como archivo de texto (el mismo código de Exportar)
function downloadSave() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportCode()], { type: 'text/plain' }));
  a.download = `pokeforge-${new Date().toLocaleDateString('sv')}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Elige un archivo de partida y devuelve su texto a cb
function pickSaveFile(cb) {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = '.txt,text/plain';
  i.onchange = () => i.files[0]?.text().then(cb);
  i.click();
}

// Si el juego no arranca: no se guarda nada (BROKEN) y se ofrece restaurar, copiar o borrar.
// Usa DOM simple: no depende de modal ni de nada que pueda estar roto
function showRecovery(err) {
  BROKEN = true;
  const raw = localStorage.getItem(SAVE_KEY) || '';
  let bak = localStorage.getItem(BAK_KEY); // solo se ofrece si la copia vale
  try { parseSave(bak); } catch (e) { bak = null; }
  const el = document.createElement('div');
  el.id = 'recover';
  el.innerHTML = `<div class="box"><h3>⚠ El juego no ha podido arrancar</h3>
    <p class="small">Tu partida NO se ha borrado. Elige qué hacer:</p>
    <div class="row">${bak ? '<button id="rcB">↺ Restaurar copia de seguridad</button>' : ''}
      <button id="rcC">📋 Ver mi partida (para copiarla)</button>
      <button class="red" id="rcD">Empezar de cero</button></div>
    <textarea id="rcT" rows="4" hidden readonly></textarea>
    <p class="small">Detalle: ${String(err && err.message || err).replace(/[<>&]/g, '')}</p></div>`;
  document.body.appendChild(el);
  const go = () => location.reload();
  if (bak) el.querySelector('#rcB').onclick = () => { localStorage.setItem(SAVE_KEY, bak); go(); };
  el.querySelector('#rcC').onclick = () => {
    const t = el.querySelector('#rcT');
    t.value = btoa(unescape(encodeURIComponent(raw))); t.hidden = false; t.select();
  };
  el.querySelector('#rcD').onclick = () => {
    if (!confirm('¿Empezar de cero? Se guarda una copia por si acaso.')) return;
    if (raw) localStorage.setItem(SAVE_KEY + '_rota', raw);
    localStorage.removeItem(SAVE_KEY); go();
  };
}
