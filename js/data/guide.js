// Guía resumida (Ajustes → Tutorial → Leer la guía). Cada tema: título + lista de ideas cortas.
const GUIDE = [
  { t: '⚔ Cómo se juega', l: [
    'Tu equipo (6 bichos) pelea solo por oleadas: 10 por zona, la 10ª es el jefe.',
    'Ganas oro 💰, 💎 y EXP. Si caes, vuelves a la oleada 1 y toca entrenar.',
    'Tocar un aliado (barra de arriba) lo pone a pelear; el juego elige solo según tipos.'] },
  { t: '⚒ Forja y 💎', l: [
    'FORJAR gasta 1 💎 y crea un bicho de las zonas que has desbloqueado.',
    'Forja Nv.: aporta oro para subirla. Más nivel = IV mínimo mayor, más raras y más shinies.',
    'Lo forjado va al PC; tú decides a quién equipar.'] },
  { t: '🧬 IV, naturaleza y stats', l: [
    'IV (0-100 %): la calidad del bicho. Es lo ÚNICO que no se cambia después. Elige IV altos.',
    'Naturaleza: ▲ sube un stat un 10 % y ▼ baja otro. Se cambia con mentas 🪽.',
    'Nivel y EV sí mejoran con combates y caramelos 🍬.',
    'Ficha → 📊 Stats: base, IV, EV y final de cada stat (la barra muestra qué aporta cada parte).',
    'Cada bicho tiene un rol (atacante, tanque, velocista…): elige naturaleza con ★ para su rol.',
    'EV (máx. 252 por stat, 510 en total): los da combatir. En 🏋 Entrenar eliges a qué stat van,',
    'repartes pesas 🏋 (+10 donde quieras) viendo el resultado y solo al «Aceptar reparto» se gastan;','una esponja 🧽 pone todo a cero.'] },
  { t: '💥 Movimientos', l: [
    'Cada bicho aprende movimientos al subir de nivel y lleva 4. En cada turno usa el que más daña.',
    'Ficha → 🧬 Info → «Elegir movimientos» para escoger los 4 (o déjalos en automático).',
    'Los de su tipo pegan ×1,5. Algunos suben tus stats o bajan los del rival durante la oleada.'] },
  { t: '🔎 Búsqueda y acumuladas', l: [
    'Forja Nv. → 🔎 Búsqueda: pide rareza, IV mínimo (80-100 %), naturalezas y shiny, y guárdala como perfil.',
    '🎯 Activar búsqueda: cada criatura forjada se comprueba; si cumple, aviso dorado y se 🔒 bloquea.',
    '📦 Al forjar con la línea llena, las que mejoran a alguna tuya se apilan solas (máx. 10).',
    'Toca el chip «📦 n/10 por decidir»: en cada una eliges quedarte el antiguo o capturar al mejor.',
    '«Capturar a todos» las mete de golpe (mejor IV primero). Con 10 pendientes la forja espera.'] },
  { t: '♻ Líneas llenas', l: [
    'Máx. por línea evolutiva = sus etapas: 1, 2 o 3 (equipo + PC).',
    'Con hueco, lo forjado entra solo al PC.',
    'Con la línea llena y uno mejor, ves «Tu antiguo» frente a «Nueva»: quedarte el antiguo o capturar al mejor.',
    'Liberar da oro y EXP. Si la nueva no mejora a nadie, se libera sola.'] },
  { t: '👥 Equipo', l: [
    'Barra de arriba: 1 clic = ficha; 2 clics rápidos = pelea. «+» = hueco libre.',
    '🔴 Bolita roja: ese bicho cobra un extra de EXP cada 5 oleadas ganadas (solo uno).',
    'Cada KO da EXP a los 6: el que da el golpe final, 100 %; el resto, 50 %.',
    'Los caídos también ganan EXP; la vida se arrastra hasta el jefe.'] },
  { t: '💻 PC', l: [
    'Guarda todos tus bichos. Filtra por tipo, rareza o nombre y ordena por IV, nivel…',
    'Arrastra un bicho al cuadro Equipo (o al PC). En móvil, mantén pulsado.',
    'Suéltalo sobre otro (borde amarillo) para intercambiarlos.',
    'También: toca un bicho → Intercambiar / elegir hueco.'] },
  { t: '🧢 Entrenador y compañero', l: [
    'Toca tu nombre (arriba a la izquierda) para ver tu perfil: nivel, rango y aspecto.',
    'Subes de nivel de entrenador con cada KO, jefe y ruta nueva; así desbloqueas ropa y gorros.',
    'La esfera roja 🔴 elige compañero: cualquier bicho tuyo. Según su tipo da un bono pequeño',
    '(EXP, oro, curación, objetos, ataque o 💎), mayor cuanto más nivel tenga.'] },
  { t: '🗂 La ficha', l: [
    'Líder (va primero), Intercambiar, Mover al PC.',
    'Desliza a los lados (o usa ◀ ▶) para ver los demás sin cerrar la ficha.',
    '🔒 Bloquear: ni se libera ni la forja la sustituye.',
    'Liberar pide doble confirmación y da oro.',
    'Evolucionar es manual: sale el botón al llegar al nivel.'] },
  { t: '🍬 Objetos', l: [
    'Caramelo: +1 nivel. Menta 🪽: cambia la naturaleza (cuadrícula 5×5 con vista previa).',
    'Se usan desde la ficha del bicho. La Mochila 🎒 solo enseña cuántos tienes.'] },
  { t: '🌾 Granja', l: [
    '5 jefes de farmeo (uno por tipo), 2 tickets al día cada uno.',
    'Pelean los 6 a la vez. Dan oro, 🍬, 💎 y mentas. Vencer sube su nivel.'] },
  { t: '🗺 Aventura y modos', l: [
    'Elige ruta; vence al jefe (oleada 10) para abrir la siguiente zona.',
    'Cada ruta: «ℹ Especies, jefe y premios» con el % de cada bicho, tipos y rasgos del jefe.',
    'El jefe tiene más vida y un rasgo (Furia, Coraza…). Antes de pelear sale la pantalla VS.',
    'Premios: oro por oleada, 🏅 al completar una ruta, 💎 extra en la 1.ª victoria del día',
    'y ✨ Ruta perfecta si vences al jefe sin que caiga nadie.',
    'Normal, Difícil y Experto: rivales más duros y solo evoluciones bajas.',
    'Cada modo se abre al completar el anterior y capturar a los legendarios.'] },
  { t: '📖 Dex y ✨ shiny', l: [
    'El Dex marca las especies vistas. Complétalo.',
    'Shiny: ~1 entre 10 000. IV 95-100 % y stats ×1,1. Nunca se sustituye solo.'] },
  { t: '🤖 Auto', l: [
    'Forja sola: guarda especies nuevas, shinies y lo que supere tu IV mínimo (Ajustes).',
    'Si la línea está llena y llega uno mejor, se detiene para que elijas.'] },
  { t: '💾 Tu partida', l: [
    'Se guarda sola en este dispositivo.',
    'Ajustes → Exportar / Importar: pasa la partida entre móvil y PC con un código.',
    'Si te gusta el juego, puedes donar (opcional).'] },
];
