# Auditoría técnica y de diseño (2026-12-07, pf-v179)

Revisión por lectura de código y docs (sin cambios de código). Revisado a fondo: `core/`, `battle/battle.js`,
`forge/`, `farm/farm.js`, `creatures/creature.js`, `ui/team.js`, `ui/common.js`, `screens/options.js`, `sw.js`,
`docs/`. Por encima: `map/`, `pixel/`, `pick.js`, `modes.js`, datos de especies y zonas.

## 1. Resumen
| Área | Estado |
|---|---|
| Arquitectura | Web estática, JS clásico global sin build, PWA con service worker. Adecuada para el alcance. |
| Tecnologías | HTML + CSS + JS vanilla, Canvas para el pixel art, Web Animations, localStorage, GitHub Pages. |
| Forja | Completa: niveles 1-10, IV mínimo, peso de rareza, tope por línea, Auto. |
| Criaturas | `makeMon`: IV, EV, naturaleza, shiny 1/10000 (IV ≥95 %), evolución manual (una por etapa). |
| Rutas y oleadas | 24 zonas, 10 oleadas (la 10ª jefe), tope de nivel por zona, modo Repetir, 3 modos. |
| Jefes | Equipo fijo por zona, IV mínimo 8, nivel ≤ tope. Equilibrado con simulación (6-12-2026). |
| Combate | 1 contra 1 por turnos con ritmo, tabla de tipos, factor de nivel, elección automática del luchador. |
| Stats y niveles | Fórmulas tipo clásico, EXP n³, tope de zona, EXP compartida, caramelos. |
| Gestión de criaturas | PC con filtros y orden, arrastrar, intercambiar, 5 equipos, bloqueo, liberar. |
| Interfaz | Móvil + PC, modal único con «stash», tutorial gradual, guía, mapa pixel art. |
| Persistencia | localStorage + exportar/importar en base64. **Punto más débil** (ver CRÍTICA). |
| Progresión | Zonas → forja → modos. Sin sumidero de oro tardío ni recompensas de los modos. |
| Servidor | **No hay servidor**: todo se calcula y valida en el cliente. |

### Qué funciona bien
- Separación por carpetas y docs por función: es fácil encontrar cada sistema.
- La lógica de oleadas, la vida que se arrastra y la cura entre oleadas son coherentes.
- La forja tiene un ritmo bien pensado (oro + progreso + tiempo) y la tabla de niveles es clara.
- Las reglas de línea (máx. = etapas, una por etapa al evolucionar) son consistentes con `fixLineCap`.
- La PWA con red primero y `APP_VERSION` evita versiones viejas en el móvil.
- El arte se genera por código (criaturas, mapa, fondos): sin recursos con derechos.

## 2. Hallazgos por prioridad

### CRÍTICA
**C1. Riesgo de perder la partida.** Solo se guarda en localStorage. Safari/iOS borra el almacenamiento
de una web no instalada tras ~7 días sin abrirla, y limpiar datos del navegador la borra sin aviso. No hay
copia automática ni nube. En un idle de semanas, perder la partida hace que el jugador abandone el juego.
- Archivos: `core/state.js`, `screens/options.js`.
- Mitigación sin servidor: `navigator.storage.persist()`, copia de seguridad rotativa
  (`pokeforge_save_bak`), aviso periódico «Exporta tu código» y exportar como archivo descargable.
  Solución real: guardado en la nube (fase 6).

**C2. Importar puede romper el juego.** `importCode` acepta cualquier JSON y sobrescribe sin copia. Un
código con forma incorrecta (p. ej. `team` que no es una lista, o especies inexistentes) hace que `init`
lance una excepción. El juego deja de arrancar y la partida anterior se ha perdido. `init` no tiene
protección: cualquier error en `fixLineCap`/`syncDexShiny` deja la pantalla en blanco.
- Archivos: `core/state.js`, `core/main.js`, `screens/options.js`.
- Arreglo: validar y sanear el esquema, guardar la copia anterior antes de importar, y envolver `init`
  en try/catch con una pantalla de recuperación («Restaurar copia / Exportar / Borrar»).

### ALTA
**A1. Pestaña en segundo plano = progreso casi nulo.** Los navegadores frenan `setTimeout` y
`setInterval` en pestañas ocultas (hasta 1 vez por minuto). El combate se detiene, pero `save()` sigue
actualizando `S.last`, así que tampoco cuenta como tiempo fuera. Quien deja la pestaña abierta detrás
recibe menos que quien la cierra.
- Archivos: `core/main.js`.
- Arreglo: escuchar `visibilitychange` (guardar `S.hiddenAt` al ocultar) y al volver aplicar el cálculo
  de tiempo fuera por ese intervalo.

**A2. El progreso fuera del juego es pobre y no se conecta con nada.** `offlineRewards` solo da oro
(depende de `maxZone`) y 💎 (min/5). No da EXP, no hace oleadas, no forja en Auto y no tiene en cuenta
la fuerza del equipo ni la forja. Para un juego idle, esto es el núcleo del juego.
- Depende de A6 (núcleo de combate sin DOM) para simular.
- Arreglo: un resumen de lo ocurrido fuera (KOs estimados según poder vs. zona → EXP, 💎, oro,
  caramelos; forjas Auto opcionales con un límite).

**A3. Decisión con la línea llena: los dos botones hacen lo mismo.** En `showForge`, «Liberar el
antiguo» y «Capturar al mejor» llaman ambos a `replaceMon`. No hay forma de quedarse el antiguo
(liberar la nueva) ni de cerrar el panel, así que la forja (y la Auto) quedan bloqueadas hasta elegir.
- Archivos: `forge/forge-ui.js`.
- **Decisión del usuario**: ¿un botón debe ser «Quedarme el antiguo» (libera la nueva)?

**A4. El reloj del dispositivo manda.** El tiempo fuera, las mejoras de forja (`forgeUp.end`) y los
tickets diarios de la Granja (fecha local) usan la hora del dispositivo. Adelantar el reloj da 8 h de
recompensas, termina las mejoras y recarga los tickets.
- Mitigación: detectar saltos (`now < S.last` → no dar nada y corregir) y limitar la ganancia por sesión.
  Solo un servidor lo evita del todo (fase 6).

**A5. Sin validación en servidor.** Todo (oro, IV, shiny, Dex) se puede editar en localStorage o en el
código de importación. Es aceptable en un juego de un solo jugador, pero **bloquea** cualquier
función social (clan, rankings, contador online real, intercambios).
- Antes de cualquier función social hace falta un backend que valide (p. ej. Supabase con reglas de
  acceso + funciones que validen el progreso).

**A6. Lógica y UI mezcladas (cambio de arquitectura).** `battle.js` llama a `fireShot`, `renderBattle`
y `toast`; `forge.js`/`auto.js` llaman a `logLine`, `showForge` y `renderTeam`. Esto incumple
`convenciones.md` e impide simular combates sin pantalla. Esa simulación hace falta para el modo
fuera del juego (A2), los tests y la validación en servidor (A5). Las simulaciones de equilibrado
se hicieron con scripts que no están en el repo.
- Arreglo: un núcleo puro (`js/sim/`: daño, turno, oleada, recompensas, decisión de forja) que devuelva
  eventos, y una capa de UI que los pinte. Sin cambiar el comportamiento visible.

**A7. Falta el pilar «captura».** El diseño mezcla Forge Master con PokéCatch, pero las criaturas solo
salen de la forja. Los rivales de las rutas no se pueden capturar.
- **Decisión del usuario**: ¿añadir la captura (p. ej. una probabilidad al vencer, con objeto «red/esfera»)
  o mantener la forja como única fuente?

### MEDIA
- **M1. Cambiar de luchador a mitad de turno.** `tick` guarda `a` (el aliado activo) al empezar. Si el
  jugador cambia con `switchTo` entre los dos golpes, el segundo golpe lo recibe el antiguo.
  Arreglo: leer `B.al[B.ai]` en cada golpe. (`battle/battle.js`)
- **M2. La Granja no se guarda a medias.** `FARMRUN` no está en `S`: recargar a mitad de combate
  pierde el ticket sin aviso. (`farm/farm.js`)
- **M3. EXP al liberar sin combate.** En `releaseXp`, si `B` es null, *todo* el equipo recibe la EXP
  entera. (`forge/forge.js`)
- **M4. Migraciones de guardado.** `load` mezcla solo el primer nivel. Los campos nuevos dentro de
  `farm` u otros objetos no llegan a partidas viejas, y no hay número de versión del guardado.
  Arreglo: `S.v` + `migrate()`. (`core/state.js`)
- **M5. Los ids de los rivales se apañan.** Los rivales usan `makeMon` y luego se resta `S.uid`.
  Funciona, pero es frágil. Arreglo: `makeFoe` sin id de jugador. (`battle/battle.js`, `farm/farm.js`)
- **M6. Economía sin sumidero tardío.** El oro solo sirve para la forja (~500 000 en total). Tras el
  Nv.10 no vale nada, y los 💎 solo sirven para forjar. Ideas: tienda de caramelos/mentas, reforjar la
  naturaleza, entrenamiento de EV.
- **M7. Los modos Difícil/Experto no tienen recompensa** (pendiente en roadmap).
- **M8. Docs contradictorios.**
  - `mecanicas.md`:
    - dice «Tu peor» y en otro sitio «Tu antiguo»;
    - dice «hueco (<4)» cuando el máximo depende de las etapas;
    - dice a la vez que la arena «se acorta» y que «ya no se acorta»;
    - describe `showBetter`, que no se usa;
    - repite dos veces cómo actúa la forja Auto.
  - `guardado.md`: no lista `speed`, `tut`, `lk` ni `xs`.
  - `arquitectura.md`: dice «subir `C`» (ahora es `APP_VERSION`).
- **M9. Código muerto.** `showCaught`, `showBetter` y `NOTIFY_IV` no se usan.
- **M10. Archivos y líneas fuera de convención.**
  - Archivos de más de 150 líneas: `battle.js` (197), `pixel/designs.js` (159), `species.js` (158),
    `common.js` (151) y `style.css` (500, uno solo).
  - Líneas de más de 100 caracteres: `forge.js:16`, `common.js:81`, `forge-ui.js:14`, `team.js:75`.
- **M11. Service worker.** Guarda en caché cualquier GET, incluidas respuestas de error y de otros
  dominios. Además, `addAll` falla entero si falta un archivo. Arreglo: cachear solo respuestas `ok`
  del mismo origen.

### BAJA
- **B1.** «Borrar partida» usa `confirm()` nativo (el resto usa `confirmSteps`). Importar no pide
  confirmación.
- **B2.** Hay partes de relleno pendientes: el contador online sin `ONLINE_URL`, la pantalla Clan
  («Próximamente») y `DONATE_URL` genérico.
- **B3.** No hay tests automáticos: todo se prueba a mano en la vista previa.
- **B4.** Perder contra el jefe devuelve a la oleada 1 (otra vez 9 oleadas). Puede frustrar; valorar
  «Reintentar jefe».
- **B5.** El combate es plano: potencia fija 60, sin habilidades ni estados. Es una posible mejora
  futura, no un error.
- **B6.** Accesibilidad: no se respeta `prefers-reduced-motion` y no hay sonido.
- **B7.** Rendimiento: correcto. `renderTeam` repinta por `innerHTML` en cada turno (6 casillas, coste
  bajo) y el arte se cachea como data URL. Vigilar el PC con muchos bichos (repinta todo al cerrar
  una ficha).

## 3. Sistemas que deberían conectarse
- Forja Auto ↔ tiempo fuera (A2): forjar con los 💎 ganados fuera, con un límite.
- Granja ↔ economía (M6): sus recompensas alimentan sumideros nuevos.
- Modos ↔ recompensas (M7): p. ej. multiplicador de shiny o de IV mínimo en la forja.
- Núcleo de simulación (A6) ↔ equilibrado, tiempo fuera y validación en servidor.

---

# Plan de desarrollo por fases

| Fase | Qué | Depende de | Archivos | Criterios de aceptación |
|---|---|---|---|---|
| **0. Datos seguros** ✅ (pf-v180) | C1 (mitigado; lo definitivo es la nube), C2, M4 | — | `core/state.js`, `core/main.js`, `screens/options.js`, `docs/guardado.md` | Importar un código roto no rompe nada y avisa. Hay copia previa recuperable. Si `init` falla, sale la pantalla de recuperación. Hay `S.v` y `migrate()`. Se pide `storage.persist()`. Exportar como archivo. |
| **1. Bugs y coherencia** | A3 (tras decisión), M1, M2, M3, M9, M8 | 0 | `forge/forge-ui.js`, `battle/battle.js`, `farm/farm.js`, `forge/forge.js`, `docs/*.md` | Cada botón hace lo que dice. Cambiar de luchador a mitad de turno lo respeta el golpe. Recargar en la Granja no pierde el ticket (o avisa). Sin código muerto. Docs sin contradicciones. |
| **2. Núcleo sin DOM** | A6, M5, M10 (`battle.js`) | 1 | nuevo `js/sim/` (combate, oleada, recompensas, decisión de forja), `battle/*.js`, `forge/*.js`, `index.html`, `sw.js` | El juego se ve y se comporta igual. `js/sim/` no usa `$`, `toast` ni el DOM. Un script en `tools/` simula N oleadas sin navegador. `battle.js` ≤150 líneas. |
| **3. Idle real** | A1, A2 | 2 | `core/main.js`, nuevo `core/offline.js`, `docs/mecanicas.md` | Pestaña oculta 30 min ≈ mismas ganancias que cerrada 30 min. El resumen al volver muestra EXP, 💎, oro, caramelos y forjas. Respeta el tope de zona. Máximo 8 h. |
| **4. Reloj fiable** | A4 | 3 | `core/offline.js`, `forge/forge.js`, `farm/farm.js` | Atrasar o adelantar el reloj no da recompensas extra más allá del límite y no rompe las mejoras. |
| **5. Economía y progresión** | M6, M7, A7 (si se aprueba), B4 | 2 | `data/config.js`, `farm/`, `battle/modes.js`, nueva pantalla tienda | El oro y los 💎 tienen uso al final del juego. Cada modo da una recompensa visible. Simulación de ritmo actualizada en `mecanicas.md`. |
| **6. Nube y social** | C1 (definitivo), A5, B2 | 0, 2, 4 | nuevo `js/net/`, backend (Supabase), `docs/publicar.md` | Guardado en la nube con cuenta. El servidor rechaza progresos imposibles (validados con el núcleo de la fase 2). El contador online es real. Clan solo después. |
| **7. Limpieza continua** | M10, M11, B1, B3, B6 | — (en paralelo) | `css/` (dividir por pantalla), `sw.js`, `ui/common.js`, `species.js` | Todos los archivos ≤150 líneas. El SW cachea solo respuestas `ok` del mismo origen. Tests de humo de `js/sim/` en `tools/`. Se respeta `prefers-reduced-motion`. |

Orden recomendado: **0 → 1 → 2 → 3 → 4 → 5 → 6**; la 7 en huecos. La 6 necesita que el usuario cree la
cuenta del backend.

## Decisiones pendientes del usuario
1. A3: ¿«Quedarme el antiguo» como segunda opción en la decisión de línea llena?
2. A7: ¿añadir captura en combate o la forja sigue siendo la única fuente?
3. Recompensa de los modos Difícil/Experto.
4. Backend para la nube (Supabase/Firebase) y quién crea la cuenta.
