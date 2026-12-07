# Convenciones de código

- **Líneas ≤ 100 caracteres** (ideal ≤ 90). Partir plantillas HTML largas en varias líneas.
- **Archivos ≤ ~150 líneas.** Si crece, dividir por temática en su carpeta.
- Una función = una tarea. Extraer helpers (`sideHtml`, `statRow`, `zoneHtml`...).
- Lógica y dibujo separados: `x.js` (reglas) y `x-ui.js` (HTML/DOM).
- Reutilizar: `sum`, `sellPrice`, `sameLine`, `slotHtml`, `bindSlots`, `modal`.
- Comentario de una línea al inicio de cada archivo explicando qué contiene.
- Textos del juego y comentarios en español.
- Sin dependencias ni build: JS plano, globales, orden de `<script>`.
- Al añadir/renombrar un archivo JS: `index.html` + lista en `sw.js` + subir `APP_VERSION` (`js/data/version.js`).
- Datos (especies, zonas, tipos) solo en `js/data/`; nunca números mágicos de contenido en la lógica.
- Criaturas y región **originales** (nada de nombres/sprites de Pokémon).

## Verificar cambios
**Un único servidor fijo en `http://localhost:8080`** (`python serve.py 8080` desde la raíz,
sin caché). La config `web` de `.claude/launch.json` solo tiene `port` + `url` (sin comando):
`preview_start {name:"web"}` se **engancha** a ese servidor y no lanza ninguno, así no se
llena el límite de 5 servidores por carpeta. Si no responde, arrancarlo de nuevo con el
comando de arriba (una sola vez, no uno por sesión). No usar `autoPort` ni otros puertos.
Con file:// no funciona localStorage. Probar desde consola: `forge()`, `screen('pc')`, `S`.

**Pruebas unitarias** (Node, sin navegador): `node tools/test-stats.js` y
`node tools/test-moves.js` (cargador común `tools/load.js`). Cargan los archivos reales
del juego en un contexto aislado y comprueban fórmulas de stats, naturalezas, límites de IV/EV,
roles y que la fórmula de stats solo exista en `creatures/statcalc.js`. Pasarlas antes de subir
cualquier cambio de stats/combate y añadir casos al cambiar una fórmula.

- Tipografía: Inter (sans limpia, como pokecatch-online); el pixel art solo en sprites. Texto mínimo 11px, sin contornos negros duros salvo números de daño.
