# PokeForge — guía rápida

Juego web vertical (móvil + PC): **se forjan criaturas** con 💎 y combaten solas por oleadas
(10 por zona, la 10ª jefe). Mezcla de Forge Master + pokecatch-online (refs en `referencias/`).
Monetización solo donación. Publicación: GitHub Pages (estático, sin build).

## Reglas de trabajo
- Responder en español. Respuestas cortas.
- **Ahorrar tokens**: Edit pequeños, leer solo el archivo/doc necesario, no abrir capturas
  de `referencias/` salvo que haga falta (de una en una).
- **Criaturas y región ORIGINALES**: nada de nombres, sprites ni mapas de Pokémon.
  Única excepción (decidida por el usuario, 2026-12-07): abreviaturas de referencia visibles
  tipo `Char I` (etapa en romanos; `js/data/refs.js`). Nada más de Pokémon en el juego.
- Código: ver `docs/convenciones.md` (líneas ≤ 100, archivos ≤ ~150 líneas, una carpeta
  por función, lógica y UI separadas).
- **Mantener la documentación al día sin que lo pidan**: al terminar un cambio, actualizar
  el doc de `docs/` afectado (y este archivo solo si cambian reglas o el índice).
  Este archivo debe seguir corto: el detalle va en `docs/`.
- **Lista de tareas pendientes** en `docs/roadmap.md`: apuntar ahí todo lo que quede por hacer
  y **borrar cada tarea al terminarla** (pedido por el usuario, 2026-12-07).
- **Subir cada cambio a `main` al terminarlo, sin preguntar** (autorizado por el usuario,
  2026-12-07): ver `docs/publicar.md`. Vale también desde el móvil/nube
  (confirmado 2026-12-07): empujar directo a `main` (`git push origin HEAD:main`), aunque la
  sesión tenga su propia rama. Nunca subir `Dibujos pixel art/` ni `prompts-gemini/`.
- Al añadir/renombrar JS: `<script>` en `index.html` + lista en `sw.js` + subir `APP_VERSION` en `js/data/version.js` (en cada cambio).

## Dónde mirar (leer solo lo necesario)
| Tema | Doc |
|---|---|
| Carpetas, orden de carga, añadir pantalla | `docs/arquitectura.md` |
| Estilo de código y cómo probar | `docs/convenciones.md` |
| Especies, zonas, tipos (formato) | `docs/datos.md` |
| Combate, forja, IV/EV, offline (fórmulas) | `docs/mecanicas.md` |
| Estado `S` y guardado | `docs/guardado.md` |
| Fases y pendientes | `docs/roadmap.md` |
| Auditoría y plan por fases (prioridades) | `docs/auditoria.md` |
| GitHub, Pages, trabajar desde la nube | `docs/publicar.md` |

## Probar
Servidor **único y fijo** en `http://localhost:8080` (`python serve.py 8080`, una sola vez).
`preview_start {name:"web"}` solo se engancha a él (no lanza procesos). Si no responde,
arrancarlo y reintentar; nunca crear servidores en otros puertos. (file:// no guarda.)
