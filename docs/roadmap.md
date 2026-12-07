# Fases y pendientes

## Fases
1. ✅ Base: combate, forja, guardado y UI.
2. ✅ IVs/EVs y comparación al forjar.
3. ✅ 151 criaturas y 24 zonas.
4. ✅ Forja automática, recompensas offline (8 h), PC ordenado, DONATE_URL.
5. ✅ Reorganización en módulos por carpeta + docs/ (2026-12-06).
5b. ✅ Granja (🌾 entre Combate y Aventura): 5 jefes de farmeo con 2 tickets/día (2026-12-07).
6. ⏳ Guardado en la nube (Firebase/Supabase): el usuario debe crear la cuenta.

## ✅ Lista de tareas pendientes
Regla: cada tarea se **borra de aquí al terminarla** (lo hecho queda en git y en los docs).
Detalle y criterios de aceptación de las fases en `auditoria.md`. ❓ = necesita decisión del usuario.

**Fase 1 · Fallos y coherencia**
- [ ] Cambiar de luchador a mitad de turno: el 2.º golpe debe ir al nuevo (`battle.js`, `tick`).
- [ ] La Granja a medias no se guarda: recargar pierde el ticket (`FARMRUN` en `S` o aviso).
- [ ] Liberar sin combate da EXP entera a todo el equipo (`releaseXp` con `B` null).
- [ ] Borrar código muerto: `showCaught`, `showBetter`, `NOTIFY_IV`.
- [ ] Docs sin contradicciones: `mecanicas.md` («hueco <4», arena se acorta/no se acorta,
  `showBetter`, forja Auto repetida).

**Fase 2 · Núcleo de combate sin DOM**
- [ ] Separar la lógica (`js/sim/`: turno, oleada, recompensas, decisión de forja) de la pantalla.
- [ ] Rivales sin ids de jugador (`makeFoe` en vez del apaño de `S.uid`).
- [ ] Simulación de oleadas en `tools/` (sin navegador) + pruebas.
- [ ] `battle.js` ≤150 líneas.

**Fase 3 · Idle real**
- [ ] Pestaña en segundo plano cuenta como tiempo fuera (`visibilitychange`).
- [ ] Tiempo fuera completo: EXP, 💎, oro, caramelos y forjas Auto según la fuerza del equipo.

**Fase 4 · Reloj fiable**
- [ ] Detectar saltos de la hora del móvil (tiempo fuera, mejoras de forja, tickets de Granja).

**Fase 5 · Economía y progresión**
- [ ] Usos del oro y los 💎 al final del juego (tienda de caramelos/mentas/pesas…).
- [ ] ❓ Recompensas propias de Difícil/Experto (ahora: premios ×modo y 🏅 de ruta por modo).
- [ ] Especies por «generación» en las tablas de encuentros: los datos no tienen generación
  (añadir `g` a `species.js` si se quiere usar).
- [ ] Desafíos especiales extra (ahora solo «Ruta perfecta»): p. ej. sin cambiar de luchador,
  equipo de un solo tipo, contrarreloj.
- [ ] Re-simular jefes con los rasgos y la vida ×1,3 (equilibrio de la Fase 2).
- [ ] ❓ Captura en combate (o la forja sigue siendo la única fuente de criaturas).
- [ ] Valorar «Reintentar jefe» al perder contra él (ahora vuelve a la oleada 1).

**Estadísticas competitivas (lo que falta)**
- [ ] ❓ Habilidades (una por especie, efecto en combate) y mostrarlas en la ficha (el usuario
  las dejó para después de los movimientos).
- [ ] ❓ Estados alterados en los movimientos (quemado, veneno, parálisis, sueño…).
- [ ] Re-simular el ritmo con los movimientos (late game ~×1,8 de daño: combates más cortos,
  más EXP por hora). Ajustar `XP_RATE` o potencias si hace falta. Mejor tras la fase 2.
- [ ] Comparar entre ejemplares eligiendo con cuál (ahora solo con el mejor de su línea).
- [ ] Crianza (herencia de IV/naturaleza/movimientos) usando `calcStats`.
- [ ] PvP. Depende de la fase 6 (servidor que valide).

**Fase 6 · Nube y social** (❓ el usuario debe crear la cuenta: Supabase/Firebase)
- [ ] Guardado en la nube con cuenta.
- [ ] Servidor que valide el progreso (usa el núcleo de la fase 2).
- [ ] Contador real de jugadores en línea (`ONLINE_URL`).
- [ ] Clan (ahora «Próximamente»).

**Fase 7 · Limpieza (en huecos)**
- [ ] Archivos ≤150 líneas: `species.js`, `pixel/designs.js`, `ui/common.js`; `style.css` dividido
  por pantalla (como `ficha.css`).
- [ ] Líneas ≤100 caracteres en el código antiguo y en `tools/test-stats.js`.
- [ ] Service worker: cachear solo respuestas correctas del mismo origen.
- [ ] «Borrar partida» con la confirmación propia (`confirmSteps`) en vez de `confirm()`.
- [ ] Respetar `prefers-reduced-motion`; sonido.

**Forja avanzada**
- [ ] Filtro de Habilidad (no hay habilidades todavía; sale con el sistema de habilidades).
- [ ] Validación en servidor de IV/naturaleza y del límite de 10 (hace falta la Fase 6: el juego es
  estático; ahora solo se sanea al cargar/importar).
- [ ] Forja múltiple (varias posiciones): hoy la forja crea de una en una; si se añade, cada
  resultado ya viaja con su propio `u`, IV, naturaleza y bloqueo, y `searchRoute` vale por criatura.
- [ ] Resumen con filtros en verde también en el panel «Forjado» (ahora solo en el almacén) y
  comparar criaturas del PC/equipo (ahora solo las acumuladas).
- [ ] ❓ «Extravagante» no existe: el juego tiene «Amable» (sube DfE, baja Def) en su lugar.

**Entrenador**
- [ ] ❓ Más cosméticos (tienda con oro/💎, premios de rutas perfectas o de modos).
- [ ] Animaciones del entrenador dentro de la arena (ahora: cabecera, VS, paneles, perfil).

**Otros**
- [ ] ❓ Enlace de donación real en `DONATE_URL` (ahora `https://ko-fi.com/`).
- [ ] ❓ Ciudad inicial «Esparraguera» (ver ideas abajo).

## Pendiente (notas)
- Equilibrado: el ritmo global ya está simulado (ver "Ritmo" en `mecanicas.md`); falta
  probar zona a zona y con una partida real desde cero.

## Ideas del usuario (hacer en futuras sesiones)
- **Ciudad inicial "Esparraguera":** la primera ciudad; las rutas que llevan a ella van subiendo
  el nivel. Falta decidir dónde se muestra el nombre y cuántas rutas la rodean.
- Ritmo Nv.1→100: el usuario quiere progresión lenta y gradual; si se sigue notando rápido,
  bajar `XP_RATE` (`js/data/config.js`).
- Tipos siniestro, acero y hada ya existen en la tabla pero aún no hay criaturas de esos tipos;
  habrá criaturas de doble tipo (fuego-volador, fuego-dragón…).
- Ideas: sonido, entrenar EVs a propósito, intercambios, logros.

- **Modos de aventura**: hechos (ver mecanicas.md); falta definir recompensas.
- **Icono/portada**: `icon.svg` (+ `icon-192.png`, `icon-512.png`) = los 3 iniciales en pixel art, generados desde los sprites del juego.
- **Clan** (pantalla `screens/clan.js`, pestaña 🛡 junto a Aventura): ahora solo «Próximamente».
  Ideas: guerras de clanes, jefe del clan entre sus miembros, jefes entre varios clanes.
