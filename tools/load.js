// Carga archivos REALES del juego en un contexto aislado de Node (sin navegador) para las pruebas.
// Devuelve el contexto con sus globales y eq(nombre, obtenido, esperado) para comprobar
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const FILES = ['data/config', 'data/types', 'data/species', 'data/moves', 'creatures/sprites',
  'creatures/statcalc', 'creatures/roles', 'creatures/learn', 'creatures/creature', 'battle/attack',
  'data/zones', 'map/mapdata', 'data/encounters', 'battle/xpshare', 'battle/bosses', 'battle/rewards',
  'trainer/trainer', 'core/util', 'core/state', 'core/migrate', 'forge/forge', 'forge/auto', 'forge/filters', 'forge/smart', 'forge/search', 'battle/modes',
  'forge/hold', 'farm/candies', 'farm/evitems'];

function loadGame() {
  const ctx = { console, Math };
  vm.createContext(ctx);
  for (const f of FILES) {
    vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')
      .replace(/^(const|let) /gm, 'var '), ctx, { filename: f });
  }
  vm.runInContext('var S = { team: [], pc: [], uid: 1 }; var sum = a => a.reduce((x, y) => x + y, 0);'
    + 'var rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));'
    + 'var B = null, toast = () => {}, logAuto = () => {}, logLine = () => {}, renderTop = () => {},'
    + 'renderTeam = () => {}, save = () => {}, FD = () => S.farm;', ctx);
  return ctx;
}

const res = { ok: 0, bad: 0 };
function eq(name, got, want) {
  const same = JSON.stringify(got) === JSON.stringify(want);
  same ? res.ok++ : res.bad++;
  if (!same) console.log(`✗ ${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
}
function done(title) {
  console.log(`${res.bad ? '✗' : '✓'} ${title}: ${res.ok} correctas, ${res.bad} fallos`);
  process.exitCode = res.bad ? 1 : 0;
}
module.exports = { loadGame, eq, done, res, root };
