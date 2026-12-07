// Jugadores en línea (esquina derecha de la fila de la ruta): 🟢 N jugando.
// El juego es estático (GitHub Pages): sin servidor no se puede saber cuántos hay de verdad.
// Con ONLINE_URL (config.js) pide cada minuto un JSON {"online": N} a ese servidor; sin él,
// solo cuenta a quien tiene la página abierta (1).

let ONLINE_N = 1;

function renderOnline() {
  $('#online').innerHTML = `<i class="dot"></i><span><b>${ONLINE_N}</b> jugando</span>`;
}

async function pollOnline() {
  if (!ONLINE_URL) return;
  try {
    const r = await fetch(ONLINE_URL, { cache: 'no-store' });
    const n = (await r.json()).online;
    if (Number.isFinite(n) && n >= 0) { ONLINE_N = Math.round(n); renderOnline(); }
  } catch (e) {}
}

function startOnline() {
  renderOnline();
  pollOnline();
  setInterval(pollOnline, ONLINE_POLL_MS);
}
