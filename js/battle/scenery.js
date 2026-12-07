// Decorado de cada zona: d = adorno a los lados, p = color del camino
const SCENE = {
  'Bosque Verdín': { d: '🌲🌳🌲🍄', p: '#4a3a22' },
  'Cueva Lunar': { d: '🪨🦇🪨💎', p: '#2a2840' },
  'Puerto Cala': { d: '⚓🌴⛵🌴', p: '#d8c48a' },
  'Central Eléctrica': { d: '⚡🏭⚡🔌', p: '#5a5a5a' },
  'Jardín Flor': { d: '🌸🌷🌼🌺', p: '#c8a878' },
  'Torre Fantasma': { d: '🪦🕯️🪦🌫️', p: '#2a2238' },
  'Costa Brisa': { d: '🌴🐚🌊🌴', p: '#e0cc90' },
  'Dojo Psíquico': { d: '🔮⛩️🔮🧘', p: '#5a3a5a' },
  'Zona Safari': { d: '🌾🌳🌾🦒', p: '#b09a50' },
  'Mansión Tóxica': { d: '☠️🍄🧪🍄', p: '#4a3a4a' },
  'Islas Espuma': { d: '🌊🏝️🌊🐚', p: '#d0c090' },
  'Volcán Ígneo': { d: '🌋🔥🪨🔥', p: '#4a2a1a' },
  'Laboratorio Fósil': { d: '🦴🧪🔬🦴', p: '#707880' },
  'Ruta Dragón': { d: '🏔️🐉🏔️🪨', p: '#6a5a8a' },
  'Picos Helados': { d: '❄️🏔️⛄❄️', p: '#dce8f0' },
  'Cumbre Tormenta': { d: '⛈️⚡🪨⚡', p: '#555a3a' },
  'Cráter Llama': { d: '🌋🔥🌋🪨', p: '#5a2a18' },
  'Liga Valdora': { d: '🏛️🏆🏛️⭐', p: '#d8c890' },
  'Cueva Origen': { d: '🔮🪨✨🪨', p: '#3a2a50' }
};
const SCENE_DEF = { d: '🌳🌳🌿🌳', p: '#c8a064' }; // rutas: camino de tierra con árboles

// Pinta el fondo (suelo, camino y adornos) de la zona actual
function renderScene() {
  const z = ZONES[S.zone], sc = SCENE[z.n] || SCENE_DEF, el = $('#scene');
  if (!el) return;
  const row = (sc.d.match(/\p{Extended_Pictographic}️?/gu) || []).join('');
  const deco = (row.repeat(6));
  el.style.setProperty('--path', sc.p);
  el.style.background = `linear-gradient(${z.bg}, #1b1d2b)`;
  el.innerHTML = `<div class="deco top">${deco}</div><div class="road"></div>
    <div class="deco bot">${deco}</div>`;
}
