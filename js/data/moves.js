// Movimientos (nombres originales). MOVES[id] = {n, t tipo, c 'f' físico | 'e' especial | 's' de
// estado, p potencia, a precisión %, e efecto}. Efectos (e): self/foe = [stat, etapas] (stat 1-5,
// ±etapas; ch = % de que pase, 100 si falta), heal = cura esa parte del daño hecho,
// recoil = se hace esa parte del daño, crit = crítico más probable. Ver docs/mecanicas.md
// Por tipo, 5 en orden: 0 débil físico · 1 débil especial · 2 medio físico · 3 medio especial
// · 4 fuerte
const MOVE_TYPES = {
  normal: [['Embestida', 'f', 40], ['Eco Agudo', 'e', 40],
    ['Zarpazo Certero', 'f', 70, 100, { crit: 1 }], ['Onda Clara', 'e', 75], ['Carga Total', 'f', 110, 100, { recoil: 0.25 }]],
  fuego: [['Puño Ascua', 'f', 40], ['Brasa Viva', 'e', 40],
    ['Colmillo Ígneo', 'f', 70, 100, { foe: [2, -1], ch: 30 }], ['Lengua de Fuego', 'e', 75],
    ['Infierno Solar', 'e', 105, 85]],
  agua: [['Golpe Marea', 'f', 40], ['Chorro', 'e', 40],
    ['Cascada Feroz', 'f', 75, 100, { self: [1, 1], ch: 30 }],
    ['Burbujón', 'e', 70, 100, { foe: [5, -1], ch: 30 }], ['Maremoto', 'e', 105, 85]],
  planta: [['Látigo Rama', 'f', 40], ['Polen Cortante', 'e', 40],
    ['Hoja Navaja', 'f', 70, 100, { crit: 1 }], ['Raíz Drenante', 'e', 70, 100, { heal: 0.5 }],
    ['Rayo Clorofila', 'e', 110, 85]],
  electrico: [['Puño Chispa', 'f', 40], ['Descarga', 'e', 40],
    ['Colmillo Voltio', 'f', 70, 100, { foe: [5, -1], ch: 30 }], ['Arco Eléctrico', 'e', 75],
    ['Tormenta Voltaica', 'e', 110, 80]],
  hielo: [['Garra Escarcha', 'f', 40], ['Viento Gélido', 'e', 40], ['Lanza de Hielo', 'f', 75],
    ['Rayo Polar', 'e', 75, 100, { foe: [5, -1], ch: 20 }], ['Ventisca Eterna', 'e', 110, 75]],
  lucha: [['Patada Baja', 'f', 40], ['Onda de Ki', 'e', 40],
    ['Puño Dinamo', 'f', 75, 100, { self: [1, 1], ch: 20 }], ['Esfera Aura', 'e', 75],
    ['Golpe Titán', 'f', 115, 100, { self: [2, -1] }]],
  veneno: [['Aguijón', 'f', 40], ['Niebla Ácida', 'e', 40, 100, { foe: [4, -1], ch: 30 }],
    ['Colmillo Tóxico', 'f', 70], ['Bomba de Lodo', 'e', 80], ['Torrente Venenoso', 'e', 100, 90]],
  tierra: [['Bofetón de Barro', 'f', 40], ['Arena Fina', 'e', 40, 100, { foe: [1, -1], ch: 20 }],
    ['Pisotón Sísmico', 'f', 80], ['Géiser de Barro', 'e', 75], ['Gran Terremoto', 'f', 100]],
  volador: [['Picotazo', 'f', 40], ['Ráfaga', 'e', 40], ['Ala Afilada', 'f', 70, 100, { crit: 1 }],
    ['Corriente de Aire', 'e', 75], ['Picado Celeste', 'f', 110, 100, { recoil: 0.25 }]],
  psiquico: [['Cabezazo Mental', 'f', 40], ['Confusión', 'e', 40],
    ['Cuchilla Psíquica', 'f', 70, 100, { crit: 1 }],
    ['Onda Mental', 'e', 80, 100, { foe: [4, -1], ch: 20 }],
    ['Psicoestallido', 'e', 115, 90, { self: [3, -1] }]],
  bicho: [['Picadura', 'f', 40], ['Zumbido', 'e', 40], ['Tijera Quitina', 'f', 75],
    ['Zumbido Sónico', 'e', 80, 100, { foe: [4, -1], ch: 10 }], ['Megacuerno', 'f', 115, 85]],
  roca: [['Lanzapiedras', 'f', 40], ['Polvo de Gema', 'e', 40], ['Avalancha', 'f', 75, 90],
    ['Rayo Cristal', 'e', 75], ['Golpe Meteoro', 'f', 105, 80]],
  fantasma: [['Lengüetazo', 'f', 40], ['Sombra Fría', 'e', 40],
    ['Garra Umbría', 'f', 70, 100, { crit: 1 }],
    ['Bola Espectral', 'e', 80, 100, { foe: [4, -1], ch: 20 }], ['Alarido Fantasma', 'e', 110, 85]],
  dragon: [['Coletazo Draco', 'f', 40], ['Aliento Draco', 'e', 40], ['Garra Dragón', 'f', 80],
    ['Pulso Dragón', 'e', 85], ['Furia Ancestral', 'e', 125, 90, { self: [3, -2] }]],
  siniestro: [['Mordisco', 'f', 40], ['Ojo Oscuro', 'e', 40],
    ['Tajo Nocturno', 'f', 70, 100, { crit: 1 }], ['Pulso Umbrío', 'e', 80],
    ['Golpe Traicionero', 'f', 100, 95]],
  acero: [['Puño Metal', 'f', 40, 100, { self: [1, 1], ch: 10 }], ['Destello Metálico', 'e', 40],
    ['Cabeza de Hierro', 'f', 80], ['Foco de Acero', 'e', 80], ['Cometa Férreo', 'f', 100, 85]],
  hada: [['Beso Encantado', 'f', 40], ['Brillo Mágico', 'e', 40], ['Puño Estelar', 'f', 70],
    ['Fuerza Lunar', 'e', 90, 100, { foe: [3, -1], ch: 30 }], ['Estallido Feérico', 'e', 110, 85]],
};
// De estado (sin daño): suben stats propios. Se aprenden según el rol (creatures/learn.js)
const SETUP_MOVES = {
  fis: ['Concentración', 'normal', { self: [1, 2] }],
  esp: ['Meditación', 'psiquico', { self: [3, 2] }],
  vel: ['Viento Propio', 'volador', { self: [5, 2] }],
  def: ['Coraza', 'acero', { self: [2, 1], self2: [4, 1] }],
};

// Tabla plana: MOVES[id]; MOVE_ID[tipo][0-4] y SETUP_ID[clave] dan el id
const MOVES = [], MOVE_ID = {}, SETUP_ID = {};
for (const t in MOVE_TYPES) {
  MOVE_ID[t] = MOVE_TYPES[t].map(([n, c, p, a = 100, e = null]) =>
    MOVES.push({ n, t, c, p, a, e }) - 1);
}
for (const k in SETUP_MOVES) {
  const [n, t, e] = SETUP_MOVES[k];
  SETUP_ID[k] = MOVES.push({ n, t, c: 's', p: 0, a: 100, e }) - 1;
}
