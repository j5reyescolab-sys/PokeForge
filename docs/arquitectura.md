# Arquitectura

Web estática sin build (GitHub Pages). Scripts clásicos con variables globales,
cargados en orden desde `index.html`. **La misma lista va en `sw.js`.**

## Carpetas
| Carpeta | Qué contiene |
|---|---|
| `js/data/` | Contenido editable: `config` (DONATE_URL, STAT_NAMES, NATURES), `types`, `species`, `zones` |
| `js/core/` | `util` ($, $$, rnd, sum, toast, constantes), `state` (S, guardar/cargar/exportar), `migrate` (comprobar y migrar partidas), `backup` (copias, archivo, pantalla de recuperación), `main` (init, bucles, offline, inicial) |
| `js/creatures/` | `creature` (makeMon, stats, IV/EV, XP, evolución, pickSpecies), `sprites` (pixel art: `sprite(id, shiny)`), `pixel/` (generador, ver `docs/datos.md`) |
| `js/battle/` | `battle` (oleadas, daño, tick, recompensas), `pick` (elige al mejor luchador por tipos), `scenery` (decorado por zona), `battle-ui` (arena, caminar, daño flotante) |
| `js/forge/` | `forge` (forjar, mejorar, keep/release), `auto` (forja automática), `compare` (dos tarjetas lado a lado: tu mejor vs la nueva), `forge-ui` (modal) |
| `js/ui/` | `common` (cabecera, modal, monCard, slotHtml), `confirm` (doble confirmación), `species` (ficha del Dex), `team` (equipo y detalle), `addteam` (hueco «+» del equipo), `swap` (selector de hueco PC → equipo) |
| `js/map/` | mapa de aventura en pixel art (`mapdata`, `mapsprites`, `mapart`, `mapui`) |
| `js/screens/` | `screens` (router `SCREENS`), una pantalla por archivo: farm, map, pc (+ `pc-drag`: arrastrar bichos entre Equipo y PC con ratón o dedo), bag (Mochila), clan (próximamente), dex, options |
| `js/farm/` | `farm` (jefes, tickets, recompensas, objetos), `farm-use` (botones y ventanas de objetos en el detalle de la criatura), `farm-battle` (combate en masa) |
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
