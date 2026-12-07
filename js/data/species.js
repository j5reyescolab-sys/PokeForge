// Especies: SPECIES[id]. Las líneas evolutivas van seguidas.
// n=nombre t=tipos b=stats base r=rareza(1-4) ev=[stat,cantidad] e=[nivel evolución] (evoluciona al id siguiente)
const SPECIES = [null,
  {n:'Brotín',    t:['planta'],          b:[46,48,50,64,66,44],  r:3, ev:[3,1], e:16},
  {n:'Brotalo',   t:['planta'],          b:[61,61,64,79,81,59],  r:3, ev:[3,2], e:32},
  {n:'Florvaldo', t:['planta','veneno'], b:[81,83,84,99,101,79], r:3, ev:[3,3]},
  {n:'Chispón',   t:['fuego'],           b:[40,53,42,59,51,66],  r:3, ev:[5,1], e:16},
  {n:'Ascuardo',  t:['fuego'],           b:[59,65,57,79,66,81],  r:3, ev:[5,2], e:36},
  {n:'Volcanodon',t:['fuego','dragon'],  b:[79,85,77,108,86,101],r:3, ev:[3,3]},
  {n:'Burbú',     t:['agua'],            b:[45,47,66,51,63,42],  r:3, ev:[2,1], e:16},
  {n:'Oleajín',   t:['agua'],            b:[60,62,79,66,79,57],  r:3, ev:[2,2], e:36},
  {n:'Marejadón', t:['agua','hielo'],    b:[80,82,101,86,104,77],r:3, ev:[4,3]},
  {n:'Pipiro',    t:['normal','volador'],b:[41,44,40,36,35,57],  r:1, ev:[5,1], e:18},
  {n:'Pipardo',   t:['normal','volador'],b:[63,59,55,50,50,72],  r:2, ev:[5,2], e:36},
  {n:'Halconda',  t:['normal','volador'],b:[83,79,75,70,70,102], r:3, ev:[5,3]},
  {n:'Roedín',    t:['normal'],          b:[31,57,34,25,36,73],  r:1, ev:[5,1], e:20},
  {n:'Roedorax',  t:['normal'],          b:[56,82,59,50,71,98],  r:2, ev:[5,2]},
  {n:'Larvín',    t:['bicho'],           b:[44,31,35,20,20,46],  r:1, ev:[0,1], e:7},
  {n:'Capullio',  t:['bicho'],           b:[50,20,56,25,25,30],  r:1, ev:[2,2], e:10},
  {n:'Alavelo',   t:['bicho','volador'], b:[61,45,50,91,81,71],  r:2, ev:[3,2]},
  {n:'Gusanix',   t:['bicho','veneno'],  b:[41,36,30,20,20,51],  r:1, ev:[5,1], e:7},
  {n:'Crisalix',  t:['bicho','veneno'],  b:[46,26,51,25,25,36],  r:1, ev:[2,2], e:10},
  {n:'Aguijonte', t:['bicho','veneno'],  b:[66,91,41,45,81,76],  r:2, ev:[1,2]},
  {n:'Chispirro', t:['electrico'],       b:[36,54,41,51,49,89],  r:3, ev:[5,2], e:26},
  {n:'Voltirro',  t:['electrico'],       b:[61,89,56,91,79,109], r:3, ev:[5,3]},
  {n:'Pedrusco',  t:['roca','tierra'],   b:[41,79,99,31,31,21],  r:1, ev:[2,1], e:25},
  {n:'Rocazo',    t:['roca','tierra'],   b:[56,94,114,46,46,36], r:2, ev:[2,2], e:40},
  {n:'Montañor',  t:['roca','tierra'],   b:[81,109,129,56,66,46],r:3, ev:[2,3]},
  {n:'Lunilla',   t:['normal'],          b:[71,46,49,61,66,36],  r:3, ev:[0,2], e:30},
  {n:'Lunaris',   t:['normal','psiquico'],b:[96,71,74,96,91,61], r:3, ev:[0,3]},
  {n:'Estrellín', t:['agua'],            b:[31,46,56,71,56,86],  r:2, ev:[5,1], e:28},
  {n:'Estrellar', t:['agua','psiquico'], b:[61,76,86,101,86,116],r:3, ev:[5,2]},
  {n:'Serpivén',  t:['veneno'],          b:[36,61,45,41,55,56],  r:1, ev:[1,1], e:22},
  {n:'Cobravén',  t:['veneno'],          b:[61,96,70,66,80,81],  r:2, ev:[1,2]},
];
// Formato compacto: Nombre|tipos|PS Atq Def AtE DfE Vel|rareza|statEV cantidad|nivelEvolución
`Topín|tierra|40 55 45 30 35 50|1|1 1|24
Topazor|tierra|65 85 70 45 55 75|2|1 2
Erizón|veneno tierra|50 55 55 40 40 45|1|1 1|18
Erizagro|veneno tierra|70 75 75 55 55 60|2|1 2|36
Erizarca|veneno tierra|90 100 90 75 80 80|3|1 3
Hadín|normal|70 45 50 60 65 35|2|0 2|30
Hadela|normal psiquico|95 70 75 95 90 60|3|0 3
Zorrillo|fuego|38 41 40 50 65 65|2|5 1|32
Zorrafuego|fuego|73 76 75 81 100 100|3|5 2
Cantín|normal|115 45 20 45 25 20|2|0 2|30
Cantora|normal|140 70 45 85 50 45|3|0 3
Murcín|veneno volador|40 45 35 30 40 55|1|5 1|22
Murcielón|veneno volador|75 80 70 65 75 90|2|5 2
Hongui|planta veneno|45 50 55 75 65 30|1|3 1|21
Hongolo|planta veneno|60 65 70 85 75 40|2|3 2|34
Hongorrey|planta veneno|75 80 85 110 90 50|3|3 3
Setabicho|bicho planta|35 70 55 45 55 25|1|1 1|24
Setagrón|bicho planta|60 95 80 60 80 30|2|1 2
Polillín|bicho veneno|60 55 50 40 55 45|1|4 1|31
Polillax|bicho veneno|70 65 60 90 75 90|2|5 2
Gatuno|normal|40 45 35 40 40 90|2|5 1|28
Gatarca|normal|65 70 60 65 65 115|3|5 2
Patuí|agua|50 52 48 65 50 55|1|3 1|33
Patuíssimo|agua psiquico|80 82 78 95 80 85|2|3 2
Monín|lucha|40 80 35 35 45 70|1|1 1|28
Monarco|lucha|65 105 60 60 70 95|2|1 2
Lobezno|fuego|55 70 45 70 50 60|2|1 1|34
Lobardiente|fuego|90 110 80 100 80 95|3|1 2
Renacuí|agua|40 50 40 40 40 90|1|5 1|25
Renacuajo|agua|65 65 65 50 50 90|1|5 2|36
Ranaboxeo|agua lucha|90 95 95 70 90 70|2|2 3
Mentín|psiquico|25 20 15 105 55 90|2|3 1|16
Mentalo|psiquico|40 35 30 120 70 105|3|3 2|36
Mentarca|psiquico|55 50 45 135 95 120|4|3 3
Forzín|lucha|70 80 50 35 35 35|1|1 1|28
Forzudo|lucha|80 100 70 50 60 45|2|1 2|40
Forzarón|lucha|90 130 80 65 85 55|3|1 3
Brotecampa|planta veneno|50 75 35 70 30 40|1|1 1|21
Campanudo|planta veneno|65 90 50 85 45 55|2|1 2|36
Campanario|planta veneno|80 105 65 100 70 70|3|1 3
Medusí|agua veneno|40 40 35 50 100 70|1|4 1|30
Medusarca|agua veneno|80 70 65 80 120 100|2|4 2
Piedrilla|roca|40 70 90 40 40 30|1|2 1|30
Pedrolem|roca lucha|70 100 120 50 60 45|2|2 2
Potrín|fuego|50 85 55 65 65 90|2|5 1|40
Potrollama|fuego|65 100 70 80 80 105|3|5 2
Bobolón|agua psiquico|90 65 65 40 40 15|1|0 1|37
Bobolento|agua psiquico|95 75 110 100 80 30|2|2 2
Imantín|electrico|25 35 70 95 55 45|1|3 1|30
Imantrón|electrico|50 60 95 120 70 70|2|3 2
Patopuerro|normal volador|52 90 55 58 62 60|2|1 1
Doblave|normal volador|35 85 45 35 35 75|1|1 1|31
Triplave|normal volador|60 110 70 60 60 110|2|1 2
Focín|agua|65 45 55 45 70 45|1|4 1|34
Focahielo|agua hielo|90 70 80 70 95 70|2|4 2
Lodín|veneno|80 80 50 40 50 25|1|0 1|38
Lodazón|veneno|105 105 75 65 100 50|2|0 2
Almejín|agua|30 65 100 45 25 40|1|2 1|30
Almejarca|agua hielo|50 95 180 85 45 70|3|2 2
Espectrín|fantasma veneno|30 35 30 100 35 80|2|3 1|25
Espectral|fantasma veneno|45 50 45 115 55 95|3|3 2|38
Espectarca|fantasma veneno|60 65 60 130 75 110|4|3 3
Serpiedra|roca tierra|35 45 160 30 45 70|2|2 1
Soñín|psiquico|60 48 45 43 90 42|1|4 1|26
Soñador|psiquico|85 73 70 73 115 67|2|4 2
Cangrín|agua|30 105 90 25 25 50|1|1 1|28
Cangrejón|agua|55 130 115 50 50 75|2|1 2
Bolatrón|electrico|40 30 50 55 55 100|1|5 1|30
Bolatronix|electrico|60 50 70 80 80 150|2|5 2
Semillón|planta psiquico|60 40 80 60 45 40|2|2 1|32
Palmerón|planta psiquico|95 95 85 125 75 55|3|3 2
Craneín|tierra|50 50 95 40 50 35|2|2 1|28
Craneón|tierra|60 80 110 50 80 45|2|2 2
Patadón|lucha|50 120 53 35 110 87|3|1 2
Puñetón|lucha|50 105 79 35 110 76|3|4 2
Lenguarón|normal|90 55 75 60 75 30|2|0 2
Humín|veneno|40 65 95 60 45 35|1|2 1|35
Humarrón|veneno|65 90 120 85 70 60|2|2 2
Rinorín|tierra roca|80 85 95 30 30 25|1|2 1|42
Rinarca|tierra roca|105 130 120 45 45 40|2|1 2
Dulcina|normal|250 5 5 35 105 50|4|0 2
Enredón|planta|65 55 115 100 40 60|2|2 1
Bolsicanguro|normal|105 95 80 40 80 90|3|0 2
Caballín|agua|30 40 70 70 25 60|1|3 1|32
Caballón|agua dragon|55 65 95 95 45 85|2|3 2
Pezdorado|agua|45 67 60 35 50 63|1|1 1|33
Pezreal|agua|80 92 65 65 80 68|2|1 2
Mimetín|psiquico|40 45 65 100 120 90|3|4 2
Mantisón|bicho volador|70 110 80 55 80 105|3|1 1
Glaciala|hielo psiquico|65 50 35 115 95 95|3|3 2
Voltarazo|electrico|65 83 57 95 85 105|3|5 2
Magmón|fuego|65 95 57 100 85 93|3|3 2
Escarabón|bicho|65 125 100 55 70 85|3|1 2
Torazo|normal|75 100 95 40 70 110|3|5 1
Pezlento|agua|20 10 55 15 20 80|1|5 1|20
Draguarón|agua volador|95 125 79 60 100 81|3|1 2
Lomarca|agua hielo|130 85 80 85 95 60|3|0 2
Copión|normal|48 48 48 48 48 48|3|0 1
Evolín|normal|55 55 50 45 65 55|3|4 1|25
Evolúmen|normal psiquico|65 75 70 110 100 95|3|3 2
Digitín|normal|65 60 70 85 75 40|3|3 1
Caracolín|roca agua|35 40 100 90 55 35|2|2 1|40
Caracolarca|roca agua|70 60 125 115 70 55|3|3 2
Trilobín|roca agua|30 80 90 55 45 55|2|2 1|40
Trilobarca|roca agua|60 115 105 65 70 80|3|1 2
Pterón|roca volador|80 105 65 60 75 130|3|5 2
Dormilón|normal|160 110 65 65 110 30|4|0 2
Gelidave|hielo volador|90 85 100 95 125 85|4|4 3
Rayave|electrico volador|90 90 85 125 90 100|4|3 3
Llamave|fuego volador|90 100 90 125 85 90|4|3 3
Dracolín|dragon|41 64 45 50 50 50|3|1 1|30
Dracoral|dragon|61 84 65 70 70 70|3|1 2|55
Dracorrey|dragon volador|91 134 95 100 100 80|4|1 3
Hielín|hielo|50 50 60 70 60 55|2|3 1|32
Hielarca|hielo|75 75 90 100 90 75|3|3 2
Volcarito|fuego roca|50 70 60 60 50 45|2|1 1|38
Volcarrón|fuego roca|80 105 95 85 70 60|3|1 2
Sombrío|fantasma|70 85 75 105 85 95|4|3 3
Psiclón|psiquico|106 110 90 154 90 130|4|3 3
Origen|psiquico|100 100 100 100 100 100|4|0 3`.split('\n').forEach(l=>{ const [n,t,b,r,ev,e]=l.split('|');
  SPECIES.push({n, t:t.split(' '), b:b.split(' ').map(Number), r:+r, ev:ev.split(' ').map(Number), e:e?+e:undefined}); });
const STARTERS = [1,4,7];
