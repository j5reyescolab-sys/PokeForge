// Constantes globales y utilidades comunes
// partida, copia de seguridad (cada hora) y la que había antes de importar
const SAVE_KEY = 'pokeforge_save_v1', BAK_KEY = 'pokeforge_save_bak';
const PREV_KEY = 'pokeforge_save_prev';
const TEAM_MAX = 6, TICK = 1200; // ms por turno de combate a velocidad x1
// Velocidad del combate (x1 por ahora; aquí se enchufará el selector x1/x3): divide todas las esperas
const gameSpeed = () => (typeof S === 'object' && S && S.speed) || 1;
const $ = q => document.querySelector(q);
const $$ = q => document.querySelectorAll(q);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sum = arr => arr.reduce((a, b) => a + b, 0);

function toast(t, up = false) { // up = un poco más arriba (no tapa la info bajo el equipo)
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = t;
  const p = $('#team'); // justo bajo la barra del equipo, sin tapar la ruta ni los 6 bichos
  const md = $('#modal'), ficha = !md.hidden && !md.classList.contains('top'); // ficha/panel central
  // con una ficha abierta el aviso sube a la cabecera (arriba del todo) para no taparla
  if (ficha) $('#toasts').style.top = '6px';
  else if (p && p.offsetHeight) $('#toasts').style.top = (up ? p.getBoundingClientRect().top - 30 : p.getBoundingClientRect().bottom + 4) + 'px';
  $('#toasts').replaceChildren(d); // un solo aviso a la vez: el nuevo sustituye al anterior (no se apilan)
  clearTimeout(toast.t);
  toast.t = setTimeout(() => d.remove(), 2600);
}
