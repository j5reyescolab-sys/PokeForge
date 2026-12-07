// Mapa de la región (original): el camino sube en zigzag desde Ruta 1 (abajo) hasta la Cueva Origen.
// Posiciones en una rejilla lógica de MAP_W px de ancho (se dibuja en pixel art y se escala).
const MAP_W = 120, MAP_STEP = 32;
const MAP_H = ZONES.length * MAP_STEP + 48;
// Tipo de paisaje de cada zona (mismo orden que ZONES)
const MAP_BIOME = ['village', 'forest', 'grass', 'cave', 'port', 'grass', 'plant', 'grass', 'garden',
  'tower', 'beach', 'dojo', 'safari', 'toxic', 'isles', 'volcano', 'lab', 'dragon', 'road', 'snow',
  'storm', 'crater', 'league', 'origin'];

// Camino continuo: t = nº de zona (con decimales entre dos zonas)
const mapPt = t => ({ x: 60 + 30 * Math.sin(t * 0.85 + 0.5), y: MAP_H - 40 - t * MAP_STEP });
const mapNode = i => { const p = mapPt(i); return { x: Math.round(p.x), y: Math.round(p.y) }; };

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
