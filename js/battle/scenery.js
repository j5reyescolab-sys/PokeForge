// Fondo de cada zona: color del camino (el resto del paisaje lo dibuja sceneart.js según MAP_BIOME)
const SCENE = {
  'Bosque Verdín': '#4a3a22', 'Cueva Lunar': '#3a3858', 'Puerto Cala': '#d8c48a',
  'Central Eléctrica': '#6a6a6a', 'Jardín Flor': '#c8a878', 'Torre Fantasma': '#3a3050',
  'Costa Brisa': '#e0cc90', 'Dojo Psíquico': '#6a4a6a', 'Zona Safari': '#b09a50',
  'Mansión Tóxica': '#5a4a5a', 'Islas Espuma': '#d0c090', 'Volcán Ígneo': '#5a3a2a',
  'Laboratorio Fósil': '#808890', 'Ruta Dragón': '#7a6a9a', 'Picos Helados': '#dce8f0',
  'Cumbre Tormenta': '#656a4a', 'Cráter Llama': '#6a3a28', 'Liga Valdora': '#d8c890',
  'Cueva Origen': '#4a3a60',
};
const SCENE_DEF = '#c8a064'; // rutas: camino de tierra

// Pinta el fondo de la zona actual: imagen repetible en horizontal (al caminar se desplaza)
function renderScene() {
  const z = ZONES[S.zone], el = $('#scene');
  if (!el) return;
  const k = Math.max(3, Math.ceil(el.clientHeight / SC_H)); // ampliación entera (pixel art nítido)
  el.style.backgroundImage = `url(${sceneImage(S.zone, SCENE[z.n] || SCENE_DEF)})`;
  el.style.backgroundSize = `${SC_W * k}px ${SC_H * k}px`;
  el.style.setProperty('--tw', SC_W * k + 'px');
  el.innerHTML = '';
}
