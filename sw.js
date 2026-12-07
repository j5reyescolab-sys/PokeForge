// PWA: subir la versión de C cada vez que cambien archivos
const C = 'pf-v77';
const JS = [
  'data/config', 'data/types', 'data/species', 'data/refs', 'data/zones',
  'core/util', 'core/state', 'core/main',
  'creatures/pixel/draw', 'creatures/pixel/arch-a', 'creatures/pixel/arch-b',
  'creatures/pixel/features', 'creatures/pixel/designs',
  'creatures/sprites', 'creatures/creature', 'creatures/teams',
  'battle/battle', 'battle/pick', 'battle/scenery', 'battle/battle-ui',
  'forge/forge', 'forge/auto', 'forge/compare', 'forge/forge-ui',
  'farm/farm', 'farm/farm-use', 'farm/farm-battle',
  'ui/common', 'ui/confirm', 'ui/species', 'ui/team', 'ui/swap',
  'screens/screens', 'screens/farm', 'screens/map', 'screens/pc',
  'screens/dex', 'screens/options',
].map(f => `js/${f}.js`);
const F = ['./', 'index.html', 'css/style.css', 'manifest.json', 'icon.svg', ...JS];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F)));
});

self.addEventListener('activate', e => {
  const old = k => k.filter(x => x !== C).map(x => caches.delete(x));
  e.waitUntil(caches.keys().then(k => Promise.all(old(k))));
});

// Red primero; si falla (sin conexión), caché
self.addEventListener('fetch', e => {
  const net = fetch(e.request).then(r => {
    const cp = r.clone();
    caches.open(C).then(c => c.put(e.request, cp));
    return r;
  });
  e.respondWith(net.catch(() => caches.match(e.request)));
});
