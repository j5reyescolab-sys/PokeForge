// Tipos y tabla de efectividad

const TYPES = {
  normal:'#a8a77a', fuego:'#ee8130', agua:'#6390f0', planta:'#7ac74c', electrico:'#f7d02c',
  hielo:'#96d9d6', lucha:'#c22e28', veneno:'#a33ea1', tierra:'#e2bf65', volador:'#a98ff3',
  psiquico:'#f95587', bicho:'#a6b91a', roca:'#b6a136', fantasma:'#735797', dragon:'#6f35fc',
  siniestro:'#705746', acero:'#b7b7ce', hada:'#d685ad'
};
// Símbolo por tipo
const TYPE_ICON = {
  normal:'⚪', fuego:'🔥', agua:'💧', planta:'🌿', electrico:'⚡', hielo:'❄️', lucha:'🥊',
  veneno:'☠️', tierra:'⛰️', volador:'🪽', psiquico:'🔮', bicho:'🐛', roca:'🪨', fantasma:'👻',
  dragon:'🐉', siniestro:'🌑', acero:'⚙️', hada:'🧚'
};
// x2 contra
const STRONG = {
  fuego:'planta hielo bicho acero', agua:'fuego tierra roca', planta:'agua tierra roca',
  electrico:'agua volador', hielo:'planta tierra volador dragon',
  lucha:'normal hielo roca siniestro acero', veneno:'planta hada',
  tierra:'fuego electrico veneno roca acero', volador:'planta lucha bicho',
  psiquico:'lucha veneno', bicho:'planta psiquico siniestro', roca:'fuego hielo volador bicho',
  fantasma:'fantasma psiquico', dragon:'dragon', siniestro:'fantasma psiquico',
  acero:'hielo roca hada', hada:'lucha dragon siniestro'
};
// x0.5 contra
const WEAK = {
  normal:'roca acero', fuego:'fuego agua roca dragon', agua:'agua planta dragon',
  planta:'fuego planta veneno volador bicho dragon acero', electrico:'electrico planta dragon',
  hielo:'fuego agua hielo acero', lucha:'veneno volador psiquico bicho hada',
  veneno:'veneno tierra roca fantasma', tierra:'planta bicho', volador:'electrico roca acero',
  psiquico:'psiquico acero', bicho:'fuego lucha veneno volador fantasma acero hada',
  roca:'lucha tierra acero', fantasma:'siniestro', dragon:'acero',
  siniestro:'lucha siniestro hada', acero:'fuego agua electrico acero',
  hada:'fuego veneno acero'
};
// x0
const IMMUNE = {
  normal:'fantasma', lucha:'fantasma', electrico:'tierra', tierra:'volador', fantasma:'normal',
  veneno:'acero', psiquico:'siniestro', dragon:'hada'
};

