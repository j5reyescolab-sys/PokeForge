// Abreviaturas de referencia: nombre de nuestra especie -> "Abrev N" (N = etapa en romanos).
// Una sola etapa = sin número. Formato: Nombre:Ref;Nombre:Ref;...
const REF = {};
`Brotín:Bulb 1;Brotalo:Bulb 2;Florvaldo:Bulb 3;Chispón:Char 1;Ascuardo:Char 2;Volcanodon:Char 3;
Burbú:Squi 1;Oleajín:Squi 2;Marejadón:Squi 3;Pipiro:Pidg 1;Pipardo:Pidg 2;Halconda:Pidg 3;
Roedín:Ratt 1;Roedorax:Ratt 2;Larvín:Cate 1;Capullio:Cate 2;Alavelo:Cate 3;
Gusanix:Weed 1;Crisalix:Weed 2;Aguijonte:Weed 3;Chispirro:Pika 1;Voltirro:Pika 2;
Pedrusco:Geod 1;Rocazo:Geod 2;Montañor:Geod 3;Lunilla:Clef 1;Lunaris:Clef 2;
Estrellín:Star 1;Estrellar:Star 2;Serpivén:Ekan 1;Cobravén:Ekan 2;
Topín:Sand 1;Topazor:Sand 2;Erizón:Nido 1;Erizagro:Nido 2;Erizarca:Nido 3;
Hadín:Clef 1;Hadela:Clef 2;Zorrillo:Vulp 1;Zorrafuego:Vulp 2;Cantín:Jigg 1;Cantora:Jigg 2;
Murcín:Zuba 1;Murcielón:Zuba 2;Hongui:Oddi 1;Hongolo:Oddi 2;Hongorrey:Oddi 3;
Setabicho:Pars 1;Setagrón:Pars 2;Polillín:Veno 1;Polillax:Veno 2;Gatuno:Meow 1;Gatarca:Meow 2;
Patuí:Psyd 1;Patuíssimo:Psyd 2;Monín:Mank 1;Monarco:Mank 2;Lobezno:Grow 1;Lobardiente:Grow 2;
Renacuí:Poli 1;Renacuajo:Poli 2;Ranaboxeo:Poli 3;Mentín:Abra 1;Mentalo:Abra 2;Mentarca:Abra 3;
Forzín:Mach 1;Forzudo:Mach 2;Forzarón:Mach 3;Brotecampa:Bell 1;Campanudo:Bell 2;
Campanario:Bell 3;Medusí:Tent 1;Medusarca:Tent 2;Piedrilla:Geod 1;Pedrolem:Geod 2;
Potrín:Pony 1;Potrollama:Pony 2;Bobolón:Slow 1;Bobolento:Slow 2;Imantín:Magn 1;Imantrón:Magn 2;
Patopuerro:Farf;Doblave:Dodu 1;Triplave:Dodu 2;Focín:Seel 1;Focahielo:Seel 2;
Lodín:Grim 1;Lodazón:Grim 2;Almejín:Shel 1;Almejarca:Shel 2;Espectrín:Gast 1;Espectral:Gast 2;
Espectarca:Gast 3;Serpiedra:Onix;Soñín:Drow 1;Soñador:Drow 2;Cangrín:Krab 1;Cangrejón:Krab 2;
Bolatrón:Volt 1;Bolatronix:Volt 2;Semillón:Exeg 1;Palmerón:Exeg 2;Craneín:Cubo 1;Craneón:Cubo 2;
Patadón:HitL;Puñetón:HitC;Lenguarón:Lick;Humín:Koff 1;Humarrón:Koff 2;Rinorín:Rhyh 1;Rinarca:Rhyh 2;
Dulcina:Chan;Enredón:Tang;Bolsicanguro:Kang;Caballín:Hors 1;Caballón:Hors 2;
Pezdorado:Gold 1;Pezreal:Gold 2;Mimetín:MrMi;Mantisón:Scyt;Glaciala:Jynx;Voltarazo:Elec;
Magmón:Magm;Escarabón:Pins;Torazo:Taur;Pezlento:Magi 1;Draguarón:Magi 2;Lomarca:Lapr;
Copión:Ditt;Evolín:Eeve 1;Evolúmen:Eeve 2;Digitín:Pory;Caracolín:Oman 1;Caracolarca:Oman 2;
Trilobín:Kabu 1;Trilobarca:Kabu 2;Pterón:Aero;Dormilón:Snor;Gelidave:Arti;Rayave:Zapd;
Llamave:Molt;Dracolín:Drat 1;Dracoral:Drat 2;Dracorrey:Drat 3;Psiclón:Mewt;Origen:Mew`
  .split(';').forEach(p => {
    const [n, r] = p.trim().split(':');
    REF[n] = r.replace(/ (\d)$/, (_, d) => ' ' + ['', 'I', 'II', 'III'][d]); // etapa en romanos
  });
// Sustituye el nombre visible de cada especie por su abreviatura (sin fallback si no tiene).
// Las que no tienen abreviatura conservan su nombre.
SPECIES.forEach(sp => { if (sp && REF[sp.n]) sp.n = REF[sp.n]; });
