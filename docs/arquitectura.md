# Arquitectura

Web estática sin build (GitHub Pages). Scripts clásicos con variables globales,
cargados en orden desde `index.html`. **La misma lista va en `sw.js`.**

## Carpetas
| Carpeta | Qué contiene |
|---|---|
| `js/data/` | Contenido editable: `config` (DONATE_URL, STAT_NAMES, NATURES), `types`, `moves` (movimientos), `species`, `zones`, `encounters` (tablas de encuentros y biomas) |
| `js/core/` | `util` ($, $$, rnd, sum, toast, constantes), `state` (S, guardar/cargar/exportar), `migrate` (comprobar y migrar partidas), `backup` (copias, archivo, pantalla de recuperación), `main` (init, bucles, offline, inicial) |
| `js/creatures/` | `statcalc` (ÚNICA fórmula de stats, IV/EV, naturalezas; sin DOM), `roles` (rol automático y encaje de naturaleza), `learn` (qué movimientos aprende y lleva), `creature` (makeMon, XP, evolución, pickSpecies), `sprites` (pixel art: `sprite(id, shiny)`), `pixel/` (generador, ver `docs/datos.md`) |
| `js/battle/` | `attack` (sin DOM: eficacia, daño de un movimiento, IA que lo elige, efectos), `battle` (oleadas, tick, recompensas), `bosses` (perfil y rasgos de jefes, sin DOM), `rewards` (premios de oleada/jefe/ruta/desafío, sin DOM), `vs` (pantalla VS, barra de oleadas), `pick` (elige al mejor luchador por tipos), `scenery` (decorado por zona), `battle-ui` (arena, caminar, daño flotante) |
| `js/forge/` | `forge` (forjar, mejorar, keep/release), `auto` (forja automática), `smart` (forja inteligente por rol), `compare` (dos tarjetas lado a lado: tu mejor vs la nueva), `forge-ui` (modal) |
| `js/ui/` | `common` (cabecera, modal, monCard, slotHtml), `confirm` (doble confirmación), `species` (ficha del Dex), `team` (equipo y showMon), `ficha` + `ficha-train` (ficha con pestañas Stats/Entrenar/Info), `natgrid` (cuadrícula 5x5 de naturalezas), `movepick` (movimientos en la ficha y selector), `addteam` (hueco «+» del equipo), `swap` (selector de hueco PC → equipo) |
| `js/map/` | mapa de aventura en pixel art (`mapdata`, `mapsprites`, `mapart`, `mapui`) y `routeinfo` (ficha de ruta) |
| `js/screens/` | `screens` (router `SCREENS`), una pantalla por archivo: farm, map, pc (+ `pc-drag`: arrastrar bichos entre Equipo y PC con ratón o dedo), bag (Mochila), clan (próximamente), dex, options |
| `js/farm/` | `farm` (jefes, tickets, recompensas, objetos), `farm-use` (botones y ventanas de objetos en el detalle de la criatura), `farm-battle` (combate en masa) |
| `js/trainer/` | `trainer` (nivel, rango, cosméticos, compañero y bonos; sin DOM), `avatar` (pixel art del entrenador), `trainer-ui` (perfil, esfera roja, tarjeta, animaciones) |
| `js/farm/evitems.js` | Objetos de EV (pesa, esponja) |
| `css/` | `style.css` (general), `ficha.css` (ficha y naturalezas), `combate.css`, `rutas.css` (VS, oleadas, ficha de ruta), `trainer.css` (entrenador y compañero): nuevos estilos en archivos por pantalla |
| `tools/` | Pruebas en Node (`node tools/test-stats.js`), no se publican en el juego |
| `docs/` | Documentación por función (este archivo y los demás) |

## Orden de carga
datos → core/util, state → creatures → battle → forge → ui → screens → core/main.
Las funciones se pueden llamar entre archivos porque solo se ejecutan tras `load`.
El código que se ejecuta al cargar (p. ej. `SCREENS.x = ...`) debe ir después de lo que usa.

## Añadir una pantalla
1. Crear `js/screens/nombre.js` con `SCREENS.nombre = { html(){...}, bind(){...} }`.
2. Añadir `<script>` en `index.html` y la ruta en `sw.js` (y subir `APP_VERSION`).
3. Botón en `<nav>` con `data-s="nombre"`.


- **Alto de pantalla**: `fitHeight()` (`core/main.js`) fija `--vh` = alto real (visualViewport) al abrir, al redimensionar y a los 0,3/1/2,5 s; `#app` lo usa (con `100dvh` de respaldo). Evita que en el móvil las pestañas de abajo queden fuera al abrir.
