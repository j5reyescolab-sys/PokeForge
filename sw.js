// PWA: la versión (y el nombre de la caché) se sube en js/data/version.js, no aquí
importScripts('js/data/version.js');
const C = APP_VERSION;
const JS = [
  'data/version', 'data/config', 'data/types', 'data/moves','data/species', 'data/refs', 'data/zones', 'data/encounters','data/tutorial', 'data/tutorial-auto', 'data/guide',
  'core/util', 'core/state', 'core/migrate', 'core/backup', 'core/main',
  'creatures/pixel/draw', 'creatures/pixel/arch-a', 'creatures/pixel/arch-b',
  'creatures/pixel/features', 'creatures/pixel/designs',
  'creatures/sprites', 'creatures/statcalc', 'creatures/roles', 'creatures/learn','creatures/creature', 'creatures/teams',
  'battle/attack', 'battle/battle', 'battle/xpshare', 'battle/bosses', 'battle/rewards', 'battle/vs', 'battle/modes', 'battle/pick', 'battle/sceneart', 'battle/scenery', 'battle/fx', 'battle/battle-ui',
  'forge/forge', 'forge/auto', 'forge/compare', 'forge/smart', 'forge/forge-ui', 'forge/filters', 'forge/hold', 'forge/search',
  'ui/forgefilter', 'ui/holdui', 'ui/forgeup', 'ui/holdcmp',
  'farm/farm', 'farm/farm-use', 'farm/candies', 'farm/evitems','farm/farm-battle',
  'ui/common', 'ui/confirm', 'ui/species', 'ui/ficha', 'ui/ficha-train', 'ui/natgrid', 'ui/movepick','ui/team', 'ui/addteam', 'ui/swap', 'ui/name', 'trainer/trainer', 'trainer/avatar', 'trainer/trainer-ui','ui/online',
  'screens/screens', 'screens/farm', 'screens/bag', 'screens/clan', 'map/mapdata', 'map/mapsprites', 'map/mapart', 'map/routeinfo', 'map/mapui', 'screens/map', 'screens/pc-drag', 'screens/pc',
  'screens/dex', 'screens/tutorial', 'screens/tutorial-auto', 'screens/guide', 'screens/options',
].map(f => `js/${f}.js`);
const F = ['./', 'index.html', 'css/style.css', 'css/ficha.css', 'css/combate.css', 'css/rutas.css', 'css/trainer.css', 'css/forja.css',
  'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', ...JS];

// Instala saltándose la caché HTTP del navegador (si no, podría guardar copias viejas) y toma
// el control sin esperar a que se cierren las pestañas
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  const old = k => k.filter(x => x !== C).map(x => caches.delete(x));
  e.waitUntil(caches.keys().then(k => Promise.all(old(k))).then(() => self.clients.claim()));
});

// Red primero (revalidando, sin usar copias HTTP viejas); si falla (sin conexión), caché
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => {
    const cp = r.clone();
    caches.open(C).then(c => c.put(e.request, cp));
    return r;
  });
  e.respondWith(net.catch(() => caches.match(e.request)));
});
