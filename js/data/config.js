// Configuración general y constantes de criaturas
// Pon aquí tu enlace de donación (Ko-fi, PayPal.me...)
const DONATE_URL = 'https://ko-fi.com/';
// Ritmo de progresión (ajustar aquí; ver docs/mecanicas.md "Ritmo")
const XP_RATE = 0.06;       // multiplicador de EXP por KO
const LV_POW = 3;           // peso de la diferencia de nivel en el daño: (nivelAtq/nivelDef)^LV_POW
const LV_MUL = [0.15, 5];   // límites [mín, máx] de ese multiplicador de nivel
const STAB = 1.5;           // daño x1.5 si el movimiento es de un tipo de la criatura
const CRIT = [1 / 16, 1 / 4]; // prob. de crítico (normal / movimientos con crit); hace x1.5
const RELEASE_XP = 4;        // liberar un bicho da la EXP de este nº de KOs a su nivel
const SAME_XP = 0.5;       // el del equipo de la misma familia que el rival caído gana este %
const FORGE_TRIES = 3;     // con la línea llena, el IV forjado se tira hasta 3 veces si no supera a tu peor
const FORGE_RARE = 0.04;   // prob. por forja de sacar una especie rara de las zonas desbloqueadas
const CANDY_DROP = 0.05;  // prob. de que un rival suelte un caramelo raro (js/farm/candies.js)
const CANDY_BOSS = 0.35;  // ídem en la oleada del jefe
const EV_DROP = 0.04;     // prob. de que un rival suelte un objeto de EV (pesa/esponja, farm/evitems.js)
const EV_DROP_BOSS = 0.3; // ídem en la oleada del jefe
const BOSS_MIN_IV = 8;    // IV mínimo de los rivales jefe (0-31); sus niveles nunca superan el tope de su zona
const WAVE_HEAL = 0.3;    // al vencer una oleada (no jefe) el equipo vivo recupera este % de su vida máx.
const KEEP_LV_W = 0.25;   // peso del nivel al elegir a quién sustituir (puntos de IV por nivel); manda el IV
const ONLINE_URL = '';      // servidor que devuelve {"online": N}; vacío = solo cuenta a este jugador
const ONLINE_POLL_MS = 60000;
const NOTIFY_IV = 80;     // fichas de «mejor que tu mejor» solo desde este % de IVs (nueva especie y shiny: siempre)
const SHINY_BASE = 1 / 10000; // prob. de shiny por forja (fija: la forja ya no la sube); ~1-2 en toda la aventura. Vallas/huevos la multiplicarán
const FORGE_STARTERS = 8; // nivel de forja desde el que salen los iniciales (para farmearlos)
const FORGE_MAX = 10;      // nivel máximo de la forja
// Segundos que tarda mejorar la forja del Nv.n al n+1 (índice n-1)
// Por mejora Nv.n → n+1 (índice n-1): zona máxima alcanzada necesaria (índice en ZONES), oro y %IV mín.
// de lo forjado EN el nivel n (índice n-1). Nv.10 (shiny x4) solo al llegar a la Liga (zona 22).
const FORGE_REQ = [0, 1, 3, 6, 9, 12, 15, 18, 22];
const FORGE_COST = [50, 200, 800, 3000, 8000, 20000, 50000, 120000, 300000];
const FORGE_PARTS = 10; // el oro de cada mejora se paga en 10 aportaciones iguales; al completarlas empieza el tiempo
const FORGE_IV = [0, 25, 45, 62, 70, 76, 82, 88, 93, 97];
const FORGE_TIME = [30, 60, 300, 600, 1200, 2400, 3600, 7200, 14400];
const SHINY_FORGE_MAX = 4; // al nivel máximo de forja el shiny es x4 (late game); antes, base fija
const SHINY_MIN_IV = 0.95; // un shiny nace con al menos este % de IVs
const BENCH_XP = 0.5;     // los que no dan el golpe final ganan este % de la EXP (todos suben)
const KILL_XP = 1;        // el que da el golpe final gana este % de la EXP del KO
const XS_EVERY = 5;       // la bolita roja paga su extra cada tantas oleadas ganadas
const XS_BONUS = 0.6;     // extra de la bolita = este % de la EXP base de los KO de ese tramo
const FORGE_LV = [0.6, 0.9]; // nivel forjado = nivel medio del equipo x este rango
// Stats: [PS, Ataque, Defensa, AtEsp, DefEsp, Velocidad]
const STAT_NAMES = ['PS','Atq','Def','AtE','DfE','Vel'];

// Rareza de las especies (SPECIES[i].r): peso de aparición en la forja = 1 / r^1.6
const RARITY = [null,
  { n: 'Común',      c: '#aab4c4' },
  { n: 'Poco común', c: '#4a9cff' },
  { n: 'Raro',       c: '#c79bff' },
  { n: 'Legendario', c: '#ffb81f' },
];

// Naturalezas (tabla oficial en `tabla naturaleza/`). nat = (sube-1)*5 + (baja-1), con los
// stats 1 Atq, 2 Def, 3 AtE, 4 DfE, 5 Vel. NATURES[nat] = nombre; la diagonal es neutra.
// Filas = stat que sube (Atq, Def, AtE, DfE, Vel); columnas = stat que baja (en el mismo orden)
const NATURES = [
  'Fuerte',  'Huraña',  'Firme',   'Pícara',  'Audaz',    // sube Atq
  'Osada',   'Dócil',   'Agitada', 'Floja',   'Plácida',  // sube Def
  'Modesta', 'Afable',  'Seria',   'Alocada', 'Mansa',    // sube AtE
  'Serena',  'Amable',  'Cauta',   'Tímida',  'Grosera',  // sube DfE
  'Miedosa', 'Activa',  'Alegre',  'Ingenua', 'Rara',     // sube Vel
];

