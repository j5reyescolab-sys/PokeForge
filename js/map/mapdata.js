// Mapa de la región (original): un continente que se recorre en zigzag desde Ruta 1 (abajo a la
// izquierda) hasta la Cueva Origen (arriba a la derecha). Rejilla lógica MAP_W×MAP_H px (pixel art).
const MAP_W = 150, MAP_H = 330;
// Posición de cada zona (mismo orden que ZONES)
const MAP_NODES = [[26, 302], [60, 290], [96, 298], [122, 262], [126, 226], [96, 214], [64, 224],
  [34, 210], [26, 176], [58, 168], [112, 178], [100, 146], [66, 150], [34, 138], [18, 104], [62, 102],
  [98, 108], [122, 64], [90, 66], [56, 66], [24, 48], [58, 32], [94, 28], [126, 20]];
// Paisaje de cada zona
const MAP_BIOME = ['village', 'forest', 'grass', 'cave', 'port', 'grass', 'plant', 'grass', 'garden',
  'tower', 'beach', 'dojo', 'safari', 'toxic', 'isles', 'volcano', 'lab', 'dragon', 'road', 'snow',
  'storm', 'crater', 'league', 'origin'];
// Lagos: [x, y, radio x, radio y]
const MAP_LAKES = [[80, 258, 17, 10], [88, 124, 15, 8], [40, 250, 9, 6]];

const mapNode = i => ({ x: MAP_NODES[i][0], y: MAP_NODES[i][1] });
const crom = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u
  + (-a + 3 * b - 3 * c + d) * u * u * u);
// Camino suave que pasa por todas las zonas (Catmull-Rom); t = nº de zona con decimales
function mapPt(t) {
  const n = MAP_NODES.length, i = Math.min(n - 2, Math.floor(t)), u = t - i;
  const p = k => MAP_NODES[Math.max(0, Math.min(n - 1, k))];
  return { x: crom(p(i - 1)[0], p(i)[0], p(i + 1)[0], p(i + 2)[0], u),
    y: crom(p(i - 1)[1], p(i)[1], p(i + 1)[1], p(i + 2)[1], u) };
}

// Colores de suelo [a, b] por paisaje
const MAP_PAL = {
  village: ['#62b043', '#58a53c'], forest: ['#2f7d3b', '#29703a'], grass: ['#68b548', '#5eab42'],
  cave: ['#5b5b6e', '#51516a'], port: ['#6bb04a', '#62a646'], plant: ['#9a9a50', '#8f8f48'],
  garden: ['#74c264', '#6bb85c'], tower: ['#4b3f66', '#43385c'], beach: ['#e0cf8a', '#d6c27c'],
  dojo: ['#7a5a8a', '#70527e'], safari: ['#b4b45a', '#a9a950'], toxic: ['#6a4a7a', '#604270'],
  isles: ['#55b090', '#4ca686'], volcano: ['#7a4a3a', '#6f4234'], lab: ['#7f8a96', '#76818d'],
  dragon: ['#66608a', '#5d5780'], road: ['#9a8f78', '#8f846e'], snow: ['#e6f0f8', '#d8e6f2'],
  storm: ['#6a6a52', '#60604a'], crater: ['#a04a2a', '#92421f'], league: ['#c9ad4a', '#bfa340'],
  origin: ['#2b1f3d', '#241a34'],
};
