# Mecánicas

## Criaturas (`js/creatures/creature.js`)
- `{u, s, lv, xp, iv[6], ev[6], nat, sh, xs?}` (`xs` = reparte EXP). XP para nivel n = n³.
- IV 0-31; `ivPct` = suma/186. EV máx 252/stat y 510 total.
- Naturaleza: `up = 1+floor(nat/5)`, `dn = 1+nat%5` (x1.1 / x0.9; stats 1 Atq … 5 Vel, PS no
  cambia; `up == dn` = neutra). `NATURES[nat]` lleva los 25 nombres de la tabla oficial
  (`tabla naturaleza/`). Afecta a `stats()` y por tanto al Poder y a la comparación al forjar.
  En tarjetas y en la comparación va en una insignia enmarcada (morada): `Modesta ▲AtE ▼Atq`;
  en la tabla, el stat que sube lleva etiqueta verde `▲` y el que baja roja `▼` (`natLabel`, `natCls`, `natMark` en `creature.js`).
- Shiny 1/10000 por forja (`SHINY_BASE`; fijo, el nivel de forja ya NO lo sube; ~1-2 por aventura completa; vallas y huevos lo multiplicarán en el futuro), IVs entre 95 % y 100 % (`SHINY_MIN_IV`, `shinyIv`: parte de 31 y quita ≤9 puntos sesgado a quitar muchos; el 100 % es rarísimo). Al cargar, `fixShinyIv` sube los shiny antiguos por debajo del 95 %; todas sus stats (PS incluido) x1.1 (`stats()`). Evolución **manual** (solo UNO por etapa en la línea: si ya tienes otro en la etapa siguiente, el botón sale gris «Ya tienes un X», `evoTaken`/`canEvolveNow`): subir de nivel no evoluciona; cuando `lv ≥ e`, el botón
  «Evolucionar» de la ficha (`evolveMon`, `ui/team.js`) pasa a la siguiente etapa. Las apariciones
  (combate, granja, forja) salen en su forma base. Las demás de la línea quedan como se capturaron.
- Máx. por línea evolutiva = **su nº de etapas** (1, 2 o 3; `maxSp`/`lineLen`, cuenta equipo +
  PC). Una línea de 3 etapas admite 3 ejemplares, una de 2 admite 2, una sin evolución solo 1.
  Si ya tienes más (partidas antiguas) se quedan, pero no entran más. Equipo de 6.
- **Tope de nivel por zona** (`levelCap` en `creature.js`): en aventura nadie pasa del nivel
  máximo de la zona actual (`ZONES[S.zone].lv[1]`; Ruta 1 = 7, Dojo Psíquico = 52). La EXP
  sobrante se guarda y sube de nivel al cambiar a una zona con tope mayor. En granja el tope es 100.
  No baja el nivel de quien ya lo tenía por encima.
- **Barra de EXP (azul)** hacia el siguiente nivel: `xpFrac`/`xpNeed` (`creature.js`), `xpBar`/
  `xpText` (`ui/common.js`, clase `.xp`). Sale en la ficha (`monCard`, con «Faltan N EXP para Nv.X»
  o el aviso de tope de zona) y en el combate bajo la barra de vida del aliado (no del rival).
- Liberar da `sellPrice` = 10 + nivel·2 oro. Desde la ficha pide **doble confirmación**
  (`releaseAsk` en `ui/team.js` → `confirmSteps` en `ui/confirm.js`): ventana propia en la parte
  alta (`#cfm`), 2 pasos; cancelar en cualquiera no libera. No usa `confirm()` nativo.

## Estadísticas competitivas (`creatures/statcalc.js`, `roles.js`; pruebas `tools/test-stats.js`)
- **Un único cálculo** para combate, ficha, comparación, previsualizaciones y pruebas: `calcStats(m, o)`
  (`o` = cambios para previsualizar sin tocar la criatura, p. ej. `{nat: 11}`). `stats(m)` la llama.
- Fórmula de cada stat (`calcStat`), con B = base de la especie, IV 0-31, EV 0-252, L = nivel:
  - `core = ⌊(2·B + IV + ⌊EV/4⌋) · L / 100⌋`
  - PS = `core + L + 10` · resto = `⌊(core + 5) · N⌋` con N = 1,1 (sube) / 0,9 (baja) / 1
  - shiny: el resultado ×1,1 (`⌊·⌋`). La naturaleza nunca toca PS.
- `statParts(m)`: de dónde sale cada stat final = base (con nivel) + IV + EV ± naturaleza + shiny
  (las partes suman exactamente el final; es lo que pinta la barra de la ficha).
- IV: `ivTotal` (0-186), `ivPct`, `ivPerfect` (cuántos a 31, ★ en la ficha).
- EV: máx. 252 por stat y 510 en total (`addEv`/`evRoom`, nunca se pasa). Se ganan:
  - **Combate** (`gainEv`): cada KO da los EV de la especie rival (`SPECIES[].ev`) a los vivos. Con
    **entrenamiento automático** (`m.evT`, pestaña Entrenar) van al stat elegido, o a `'rol'` = el plan
    del rol (`roleEvPlan`: sus stats buenos en orden y luego PS…); si ese stat está lleno, al de la especie.
  - **Pesa 🏋** (+`PESA_EV`=10 en el stat que elijas; botones +10 / Máx): reparto manual.
  - **Esponja 🧽**: pone todos los EV a 0 (pide confirmación). Ambos caen de los rivales
    (`EV_DROP` 4 %, jefe `EV_DROP_BOSS` 30 %; `farm/evitems.js`). Se ven en la Mochila.
- **Roles automáticos** (`roleOf(especie)`): con las stats base relativas a su media (no solo la más
  alta): Velocista si Vel ≥1,25× y supera a su ataque y aguante; Atacante (físico/especial/mixto si
  los dos ataques están a ≥90 %) si su mejor ataque ≥1,1× y supera al aguante (`(PS+Def)/2` o
  `(PS+DfE)/2`); Tanque físico/especial o Defensor mixto (Def≈DfE ±0,15) si el aguante ≥1,03×;
  si no, Equilibrado. El ataque que usa la especie (su tipo; físico o especial según Atq/AtE) va
  ligado al rol. Reparto actual: 43 físicos, 38 especiales, 27 velocistas, 13+12 tanques, 7 def. mixtos,
  6 mixtos, 5 equilibrados.
- **Encaje naturaleza/rol** (`natFit`): ★ ideal (sube un stat del rol y baja el ataque que no usa;
  mixto: baja su defensa más floja), ✓ buena (sube un stat del rol), ✗ mala (baja un stat que el rol usa),
  sin marca = indiferente o neutra.
- **Cuadrícula de naturalezas** (`ui/natgrid.js`, ficha → Entrenar → 🪽 Naturaleza): 5×5 (filas ▲ sube
  +10 %, columnas ▼ baja −10 %, diagonal neutra en gris), marca la actual (azul), la elegida (dorado) y
  ★/✓/✗ según el rol. Al tocar una se ve la previsualización (stats ahora → con ella, diferencia) y
  solo al confirmar se gasta 1 menta. Se puede abrir sin mentas para consultar.
- **Ficha** (`ui/ficha.js`, `ficha-train.js`): cabecera (imagen, nombre, nivel, rareza, tipos, rol,
  naturaleza con ★/✓/✗, EXP) y 3 pestañas de alto fijo (290 px, lo que no cabe se desplaza):
  📊 Stats (Base · IV · EV · Final + barra apilada base/IV/EV/naturaleza; resumen IV total, %, ★
  perfectas, EV, base total, Poder; «⚖ Comparar» con el mejor de su línea), 🏋 Entrenar (EV, pesas,
  automático, esponja, caramelos y naturaleza) y 🧬 Info (sus 4 movimientos con categoría, potencia, precisión y efecto, y
  «✏ Elegir movimientos»; habilidad «próximamente», familia evolutiva con niveles: verde si la tienes, dorada la
  actual, ??? si no la has visto). La pestaña se recuerda (`FICHA_TAB`).
- Pendiente (no existe aún en el juego): habilidades, crianza y PvP. Deben usar `calcStats`.
  El rol se calcula con las stats base, y los movimientos se generan a partir de ellas y del rol
  (categoría preferida, movimiento de mejora), así que ya van de acuerdo.

## Movimientos (`data/moves.js`, `creatures/learn.js`, `battle/attack.js`, `ui/movepick.js`)
- 94 movimientos originales: por cada uno de los 18 tipos, 5 (débil físico 40, débil especial 40,
  medio físico ~70-80, medio especial ~70-85, fuerte 100-125 con menos precisión o un coste) + 4 de
  mejora sin daño (Concentración Atq+2, Meditación AtE+2, Viento Propio Vel+2, Coraza Def+1 DfE+1).
  Campos `{n, t, c 'f'|'e'|'s', p, a, e}`. Efectos: subir/bajar etapas propias o del rival (con %),
  curarse parte del daño, retroceso, crítico fácil. Sin estados alterados (pendiente si se quieren).
- **Etapas** −6…+6 (`stageMul`: +1 ×1,5, +2 ×2, −1 ×0,67…), solo duran en esa oleada (el luchador se
  crea de nuevo en cada una). La Vel con etapas decide quién pega primero.
- **Aprendizaje por nivel** (`learnset`, generado por reglas, igual para toda la especie): Nv.1 el
  débil normal y el débil de su tipo (en su categoría preferida, `moveCat`: Atq vs AtE base, mixta
  ±10 %); Nv.10 el débil de su 2.º tipo (o uno medio normal); Nv.18 el medio de su tipo; Nv.22 el de
  mejora de su rol; Nv.24 (mixtos) el medio de la otra categoría; Nv.28 el medio de un **tipo de
  cobertura** (`coverType`: el que más tipos golpea ×2 donde los suyos no llegan); Nv.32 el medio del
  2.º tipo; Nv.40 el fuerte de su tipo; Nv.50 el fuerte del 2.º; Nv.58 el fuerte normal.
- **4 equipados** (`MOVE_SLOTS`): `m.mv` = los elegidos en la ficha (🧬 Info → «✏ Elegir
  movimientos»; los no aprendidos salen 🔒 con su nivel); sin `m.mv` = **automáticos** (`autoMoves`:
  los 3 de más valor —potencia × precisión × STAB × su ataque— prefiriendo tipos distintos + el de
  mejora). Los rivales usan siempre los automáticos de su nivel.
- **IA** (`pickMove`): en cada turno el de más daño esperado contra ESE rival (× precisión); el de
  mejora solo si tiene ≥70 % de vida, esa etapa < +2 y al rival le quedan ≥3 golpes. La elección del
  luchador (`pick.js`) usa los tipos de sus movimientos.
- Pantalla (`showMove`, `battle-ui.js`): nombre del movimiento sobre el atacante, «Falla», «No le
  afecta», ✦ crítico, ▲/▼ etapas. Clases en `css/combate.css`.
- Ritmo: con los movimientos el daño medio frente al sistema anterior es ×0,75 a Nv.5, ×0,9 a Nv.15,
  ×1,5 a Nv.30 y ×1,8 a Nv.60+ (igual para aliados y rivales, así que el equilibrio entre ellos se
  mantiene; los combates del final son más cortos). Pendiente re-simular el ritmo (fase 2).
- Pruebas: `node tools/test-moves.js` (datos, aprendizaje, fórmula de daño, etapas, efectos, IA).

## Combate (`js/battle/`)
- Cada `TICK` (1200 ms a x1) hay un turno: pega el más rápido y, 0,45·TICK después, el otro (cada golpe actualiza su barra de vida al momento, `setHp`); tras caer un rival o un aliado hay una pausa con fundido (450 ms; 900 ms si acaba la oleada) antes del siguiente / de cambiar de oleada (`resolveTurn`, `tickBusy`). Entrada caminando `WALK_MS`=1800. **Velocidad**: todas las esperas pasan por `gameSpeed()` (`core/util.js`, lee `S.speed`, por defecto 1): el selector con los dos botones «x1» «x3» (esquina de la arena; el elegido en azul, `setSpeed` en `battle-ui.js`) fija `S.speed` 1 o 3 (se guarda); afecta a turnos, pausas, entradas, efectos de ataque y desplazamiento del fondo. Un aliado que cae se desvanece y entra el relevo con un fundido (`resolveTurn`). Antes: TICK 550 y todo a la vez.
- Daño (`moveDamage`, `battle/attack.js`): cada golpe es un **movimiento** (ver «Movimientos»):
  `((2·Nv/5+2)·Pot·A/D)/50+2` × STAB 1,5 (si el movimiento es de su tipo) × eficacia ×
  azar 0,85-1 × factor de nivel × crítico 1,5 (prob. `CRIT` 1/16; 1/4 con «crítico fácil»).
  A/D = Atq/Def (físico) o AtE/DfE (especial) **con sus etapas** (`battleStat`). Antes: potencia 60
  fija, siempre ×1,5 y el tipo propio más eficaz.
  **Factor de nivel**: el daño se multiplica por `(nivelAtq/nivelDef)^LV_POW` (`config.js`,
  `LV_POW`=3, acotado a `LV_MUL`=[0.15, 5]) en `damage()`. Simulado (ventaja de tipo ≥2x): Nv.35
  vs 54 gana ~2.5 % (antes 27 %), 45 vs 54 ~24 %, 50 vs 54 ~59 %. Subir `LV_POW` = el nivel pesa más.
- Animación (`battle/fx.js` `fireShot(from,to,tipo,eficacia)`, tabla `ATK`): cada tipo tiene estilo propio —bola (fuego, fantasma, dragón), ráfaga de 3 (agua, planta, hielo, veneno, bicho, hada), rayo en zigzag (eléctrico), onda+orbe (psíquico), roca en arco, pinchos (tierra), tajos (siniestro, acero, volador) y golpe cuerpo a cuerpo (normal, lucha)—; al impactar: anillo, partículas del color del tipo, destello y temblor del rival (más grande si ≥2x, menor si <1x). Antes: el atacante lanza un proyectil según el tipo usado
  (fuego 🔥, planta 🍃, agua 🫧; otros: orbe del color del tipo). Sprites de ≤ 50 px.
- Pantalla: en la arena solo se ve el que pelea (sprite 80 px) y el rival. Arriba, bajo la
  barra de oleadas, está el equipo (`#team`, 6 casillas): toque = ese pelea (`switchTo`, solo si
  está vivo); 1 clic = ficha (detalle/líder/PC; espera `DBL_MS` 350 ms por si viene un 2.º clic) o pulsación larga (500 ms); 2 clics rápidos = ese pelea. Activo resaltado, caídos grises. Cada casilla lleva barra de vida (verde) y de EXP (azul, `xpBar`).
- Al caer el activo, pelea el primer vivo del equipo (por orden).
- **La vida se arrastra entre oleadas**: los caídos siguen caídos y el daño no se cura hasta la
  10 (jefe). Solo se revive a todos al vencer al jefe, al caer todo el equipo (vuelve a la
  oleada 1) o al elegir otra ruta en el mapa. `S.hp = {uid: vida}` (se guarda); sin entrada =
  vida completa (recién llegado). `keepHp`/`startWave(fresh)` en `battle.js`. No aplica a la granja.
- Panel de forja (`modal(..., true)`, clase `#modal.top`): compacto y sin scroll (altura libre,
  sprite 52px). `centerCombat` (en cada `renderBattle` y al redimensionar) deja el combate
  centrado entre el cartel de oleada (el cartel `.banner` está al 26% de la arena; el cartel de zona nuevo, al 35%;
  el combate se coloca por debajo del 35%) y un hueco `PANEL_H` (320 px) al fondo si el panel está
  cerrado. **Con el panel abierto la arena se acorta lo que mide el panel** (`body.panelopen` +
  `--panel-h`, fijado en `dockModal`): con una criatura pendiente de decidir también se puede abrir «Forja Nv.» (se guarda el pendiente en `stash` y vuelve al cerrar; `modal(html, true, keep)`); el resumen queda **debajo del combate** y no lo tapa; el
  combate sube solo lo justo. En pantallas bajas (alto < 730 px) el resumen oculta la tabla de
  stats para dejar sitio al combate. Al redimensionar con el panel abierto se vuelve a acoplar.
  **Móvil (≤500px)**: el combate se
  coloca igual que en el ordenador (mismo `centerCombat`, sin reglas propias de posición); solo
  cambian los tamaños: estilos compactos (cabecera, barra de oleada, equipo, botones de forja) en el
  bloque `@media(max-width:500px)` de `css/style.css`.
- Al salir de Combate a otra pantalla, el panel de forja se oculta (`body.away`); al volver
  al combate reaparece tal cual, y la forja sigue pausada hasta decidir.
- Avisos (`toast`): salen justo bajo la barra del equipo (entre ella y el cartel de oleada).
- **Mejor/peor = IV.** `ivScore(m)` = suma de IVs (0-186): es lo único que no se puede cambiar
  después (nivel, naturaleza y stats sí), así que decide TODO: veredicto de la forja, "mejor/peor
  que tu mejor", quién es "el peor" de una línea (capturar/liberar), la forja Auto y el orden
  "IV" del PC. Aunque tenga más nivel, mejor naturaleza o más stats, manda el IV. El Poder
  (`power`) solo se muestra a título informativo.
- Forja con la línea llena (tantos como etapas): **solo se enseña si la nueva mejora (IV) a la peor de la
  línea** (o es shiny). Entonces el modal muestra dos tarjetas, izquierda "Tu antiguo" y derecha
  "Nueva" (siempre ✅ MEJOR la nueva), y cada stat lleva su IV con ▲/▼ frente al otro
  (`forge/compare.js`). Botones: rojo **Quedarme el antiguo** (se libera la nueva) y verde
  **Capturar al mejor** (entra la nueva, sale el antiguo); cada uno dice entre paréntesis el oro y
  la EXP de lo que libera. Si la nueva no mejora a nadie, **no se enseña**: se libera sola (+oro) con
  un aviso. Tarjetas compactas. Los paneles
  "top" (forjado, mejora de forja) se apoyan justo encima de la barra de forja
  (`dockModal` en `ui/common.js`); la arena se acorta lo que mide el panel (nunca lo tapa) y la barra
  queda libre. `centerCombat` (`battle-ui.js`) recoloca los bichos. Especie nueva: tarjeta única.
- **Cómo entran los bichos al equipo (jugador nuevo)**: al forjar, una especie **nueva** entra sola al
  equipo si hay hueco (`autoCapture`, forge.js); las repetidas van al PC. Los huecos «+» libres del
  equipo se pueden **pulsar** (`showAddToTeam`, `ui/addteam.js`): abre una lista de los 30 más
  fuertes del PC y pulsar uno lo mete en el equipo. Laten (clase `.can`) si hay bichos en el PC. La
  primera vez que un bicho va al PC con huecos libres sale un aviso 💡 (`teamTip`, `S.tipTeam`).
  Desde el PC se sigue pudiendo con la ficha → «Toca un hueco del equipo». En la pestaña PC,
  el cuadro «Equipo» queda fijado arriba (`position:sticky`) al bajar por los bichos guardados, para poder arrastrar/intercambiar sin subir, y también muestra los huecos «+» libres (laten si hay bichos): tocarlos abre
  el mismo selector (`showAddToTeam`). Además se arrastran bichos (ratón; dedo con pulsación
  de 250 ms) entre «Equipo» y «Pokédex · guardadas» (`screens/pc-drag.js`); el botón de la
  ficha es «Mover al PC». **Intercambiar** (equipo ↔ PC) de dos formas: arrastrando un bicho
  encima de otro del lado contrario, o desde la ficha: la de un bicho del PC enseña los huecos del
  equipo (`pickerHtml`) y la de uno del equipo tiene «Intercambiar» (`showSwapPicker`, swap.js).
- **Aventura – info del jefe**: tipos del as del jefe y sus debilidades; el resto en la ficha de
  ruta plegada (`routeSumHtml` en `map/routeinfo.js`).
- **Aventura** (`screens/map.js`): cada zona desbloqueada muestra a la vista sus dos botones
  (las bloqueadas 🔒 no): **▶ Entrar** (azul; modo normal: al vencer al jefe de la zona más
  avanzada se pasa a la siguiente) y **🔁 Repetir** (verde; `S.repeat = true`: te quedas en esa zona
  repitiéndola sin parar; `bossBeaten` no avanza). Ambos revivían al equipo (`goZone` →
  Cambiar de ruta (o avanzar de zona al vencer al jefe) NUNCA te saca de la pantalla en la que estés (Mapa, PC, Granja…): el combate sigue de fondo.
  `startWave(true)`). El modo activo de la zona actual lleva borde naranja y el combate muestra 🔁 en
  el título. Pulsar el resto de la tarjeta no hace nada; pulsar un bicho abre su ficha
  (`showSpecies`) sin entrar.
- **Dos Dex** (pestañas «Normal» y «✨ Shiny» en `screens/dex.js`, con su contador x/151): `S.dex`
  (1 visto / 2 capturado) y `S.dexS` (2 = shiny capturado alguna vez; los rivales nunca son shiny,
  no hay «visto»). `markDex(m)` (`creature.js`) registra al forjar, elegir inicial y evolucionar; al
  cargar, `syncDexShiny` añade los shiny que ya tengas. Al cargar, `fixLineCap` vende los
  sobrantes del PC si una línea supera su máximo (1/2/3 = etapas; nunca toca equipo/shiny/🔒). La pestaña shiny muestra el sprite shiny.
- **Flechas ◀ ▶** (fila inferior de la ficha, `navHtml`/`bindNav` en `ui/common.js`): en el PC y en
  el equipo pasan por las criaturas de **la misma cuadrícula** desde la que abriste (respeta filtro
  y orden del PC); en el Dex, por las especies ya conocidas de la pestaña activa. Dan la vuelta.
  No salen al abrir la ficha con pulsación larga desde la barra de combate.
- **Dex**: pulsar una casilla vista/capturada abre la ficha de especie (`showSpecies`, `ui/species.js`):
  stats base, evolución («Viene de»/«Evoluciona a … Nv.N») y «Dónde encontrarlo» con %: zonas
  (`pickShare` = peso 1/rareza^1.6 dentro del `pool` de la zona), jefes (nivel fijo), forja
  (`forgePool()` actual; 🔒 si aún no se desbloquea) y jefes de granja (`farmPool`/`farmTop`). Sin
  fuentes = «Solo se consigue evolucionando». Las casillas `???` solo avisan con un aviso.
- PC: cada casilla muestra nº de Dex (`N.º id`, el mismo que en la pantalla Dex), nombre, nivel e IV.
  Arriba el **Equipo** (caja azul, 6 casillas); abajo la **Pokédex** de guardadas con filtro por
  tipo y orden (N.º Dex, recientes = mayor `u`, nombre, rareza, nivel, suma de stats). El
  Junto a "Equipo" hay 5 pestañas (1-5, `creatures/teams.js`): `S.teamNo` es la activa y
  `S.teams[n]` guarda los ids de cada una; al cambiar, el equipo intercambia miembros con el PC
  (un equipo nuevo parte de una copia del actual). Cada pestaña muestra el sprite del líder
  (1.º del equipo, `teamLeader`) con su número y se reinicia la oleada. El
  filtro vive en `PCF` (`screens/pc.js`) y el PC se repinta al cerrar un detalle.
- Desde PC/otras pantallas, tocar un bicho abre su detalle aunque haya una forja pendiente: el
  panel de forja se guarda (`stash` en `common.js`) y vuelve al cerrar el detalle.
- Liberar (manual, auto, sustituir o desde el PC) da EXP al equipo (`releaseXp`): lo que darían
  `RELEASE_XP` (4) KOs (al mejor IV de su misma línea que conserves, entera, y al que pelea) de un rival de ese nivel/especie; el que pelea la recibe entera, el portador
  de la bolita roja también entera, el resto `BENCH_XP`. Ajustar en `config.js`.
- **Forja con hueco en la línea: directo al PC sin cuadro (solo registro; ficha solo para especie nueva y shiny); con la línea llena y la nueva mejor que tu peor, SIEMPRE sale «Tu antiguo vs Nueva» con «Quedarme el antiguo» / «Capturar al mejor» (puedes preferir la actual por naturaleza o un IV concreto, aunque la nueva tenga mejor IV total). Auto con la línea llena y la nueva mejor que tu peor también abre ese mismo «Tu antiguo vs Nueva» (`showForge`) con los dos botones y la forja auto espera a que elijas; con hueco, directo al PC.** Por debajo queda el
  registro de abajo. **Especie nueva (¡NUEVO!) y shiny: siempre** ficha «✨ ¡¡SHINY!! ✨» con brillo (`showShiny`, `.shinyBox`).
- Primera criatura de una especie (forja manual o auto): sale una ficha «🆕 ¡NUEVO!» con sus
  stats (`showNew` en `forge/forge-ui.js`); con Auto ON la forja espera a que pulses «Vale».
- **Caramelos raros** (`js/farm/candies.js`, `CANDIES`): cada KO suelta uno con `CANDY_DROP` (5 %;
  oleada del jefe `CANDY_BOSS` 35 %), según el nivel del rival (`min`) y pesos `w`. 🍡 S +500 EXP,
  🍭 M +3000, 🍩 L +15000, 🍪 XL +60000 (EXP fija: para el final, donde un nivel cuesta decenas de
  miles) y 🍬 ★ +1 nivel entero (rivales Nv.85+; también lo da la Granja). Se usan en el detalle
  de la criatura. Si ya está en el tope (zona o Nv.100) los botones salen apagados (grises, con su cantidad) y no se
  gastan (`atCap`). Inventario en `S.farm.inv`.
- **A quién sustituye** la nueva con la línea llena (`worstOf`, `keepScore`): al de menor
  `IV total + 0,25·nivel` (+ poder como último desempate). Manda el IV; a IV parecido se va el de
  menos nivel. Los shiny nunca se sustituyen. Solo entra si su IV total supera al de ese peor.
- Forja auto: si lo forjado supera en IV a tu mejor, sale también la comparación «⭐ ¡Mejor que tu
  mejor!» (`showBetter`; la forja espera a «Vale»). Plan futuro: acumular varios ejemplares por
  línea (hasta ~20) y elegir por IV/naturaleza.
- Forja auto: si lo forjado supera en IV a tu mejor ejemplar y hay hueco, se guarda siempre;
  si la línea está llena, sustituye a la de menos IV si la nueva tiene más; si no, la libera.
- El registro de la forja (`#autolog`, `logLine`/`logAuto` en `forge/auto.js`) flota sobre el borde
  inferior de la arena: no mueve nada. **Todo el resultado de forjar sale ahí, nunca como `toast`
  arriba** (captura, «liberada: no mejora», «sin cristales», «máximo de la línea», 💡 del equipo).
  Con la forja manual cada línea se borra sola a los 8 s (`LOG_MS`); con Auto ON se quedan las 4 últimas.
- Escenario (`scenery.js`, `SCENE` por nombre de zona; por defecto camino de tierra con árboles):
  `renderScene` pinta suelo, camino y adornos en `#scene`; el camino se desplaza al caminar.
- Entrada (`walkIn`, `WALK_MS`): el equipo camina desde la izquierda solo al entrar en una zona
  (`enterZone`) y luego se queda en su sitio; cada rival nuevo entra desde la derecha; `tick` espera (`B.t0`) hasta que llegan. El atacante
  embiste 28px al disparar. `banner()` (solo visible en Combate, oculto con `body.away`; cuelga de `.field`, justo bajo el equipo y sobre el mapa, sin tapar equipo ni bichos) muestra "Oleada n/10" o, al cambiar de zona, "Nueva ruta".
- 10 oleadas por zona; 7-9 traen 2 rivales (1 en zonas `solo`, la Cueva Origen); la 10ª es el
  jefe (IV mín. `BOSS_MIN_IV` = 8). **Los jefes nunca superan el nivel tope de su zona** y tras
  cada oleada ganada (no jefe) los vivos recuperan `WAVE_HEAL` (30 %) de su vida (`healTeam`).
  Equilibrado (6-12-2026, simulación headless de equipos de 6 tipos distintos al tope de cada zona
  con IV 80 %): ≥95 % de victorias en todas las zonas con el mejor equipo y ≥86 % (79 % en Cueva
  Origen) con equipos de potencia media. Antes los jefes eran 0 % en 5 zonas y la Cueva Origen 0 %.
- Cada KO: +1 💎 (para forjar), oro 2+nivel, EXP y EVs a los vivos. Más premios abajo.
- Se empieza con 0 💎 y se elige un inicial (planta/fuego/agua): hay que pelear para forjar.
- Perder: vuelve a la oleada 1. Vencer al jefe de la zona máxima desbloquea la siguiente.

## Rutas: encuentros, jefes, VS y premios (pruebas `tools/test-routes.js`)
- **Encuentros** (`data/encounters.js`): `encTable(zona, oleada)` = el `pool` de la zona con peso
  `afinidad / rareza^exp`; `exp = máx(0,8; 1,6 − 0,1·(oleada−1))` (las raras salen más al final);
  afinidad ×1,5 si la especie tiene un tipo del bioma (`BIOMES[MAP_BIOME[zona]]`). Las de `rare`
  son de la forja, no salen en oleadas. Ruta a medida: `ENC_TABLE[zona] = [{s, w, from, to}]`.
  `encOdds` da el % medio de cada especie (se ve en la ficha de ruta).
- **Jefes** (`battle/bosses.js`): el «as» (último de su equipo) lleva vida ×(1,3 + 0,15·modo) y un
  rasgo según su rol (`ROLE_TRAIT`; o `boss.tr` en `zones.js`): 😡 Furia (≤50 %: Atq/AtE +2),
  💚 Segundo aliento (≤30 %: +35 % vida, una vez), 🛡 Coraza, 💨 Veloz, 🎯 Concentrado (etapas al
  empezar). Desde Difícil suma un 2.º rasgo. Dificultad ★ 1-5 por zona (+1 por modo).
  `bossProfile` = tipos, debilidades (×2), resistencias (<1), rasgos, vida, ★, nivel.
- **VS** (`battle/vs.js`): al empezar la oleada 10 se para el combate (`B.t0`) ~3,2 s (÷ velocidad):
  tu equipo frente al del jefe (nivel, tipos, ★, rasgos, debilidades). Tocar = saltar. En segundo
  plano (`body.away` u oculto) no sale. Los rasgos al saltar avisan (`bossShout`).
- **Premios** (`battle/rewards.js`, constantes `RW`): oleada superada 💰1,5×nivel medio ×(1+0,5·modo);
  jefe 💰10×nivel y 💎5; 1.ª vez por modo = 🏅 ruta completada (💎15×(1+modo) + 🪽1); 1.ª victoria
  del día 💎10; ✨ Ruta perfecta (vencer al jefe sin caídos, 1.ª vez por modo) 💎10 + 🏋2.
- **Barra de oleadas**: 9 tramos + 👑, «jefe en N oleadas» y los tipos de los rivales actuales.
- **Ficha de ruta** (`map/routeinfo.js`; lista y tarjeta del mapa, plegada): bioma, nivel
  recomendado, tipos, especies con %, jefe, premios, requisito y qué abre (ruta y nivel de forja
  de `FORGE_REQ`).

## Elección automática del luchador (`js/battle/pick.js`)
- Cada rival nuevo, al empezar la oleada y cuando cae el luchador, entra el aliado vivo con
  mejor `allyScore`: ventaja de tipos al atacar (`eff`), menos daño recibido (peso 0.5), algo de
  fuerza total y de vida. Si solo queda uno vivo, pelea ese. Tocar la barra del equipo
  sigue permitiendo elegir a mano hasta el siguiente rival. En granja pelean todos a la vez.

## Ritmo (Nv.1 → 100) — constantes en `js/data/config.js`
- EXP por KO = `sum(base)·nivelRival/28 · XP_RATE` (0.06). **Reparto** (`battle/xpshare.js`; `rewardKo`
  en `battle.js`): **los 6 del equipo suben con cada KO** (también los caídos; los EV solo los vivos),
  poco a poco: el que da el **golpe final** (`e.lastBy`, no solo «el que está peleando») gana
  `KILL_XP` (100 %) y el resto `BENCH_XP` (50 %), o `SAME_XP` (50 %) si es de la misma familia
  evolutiva (`lineRoot`) que el rival. Los de la misma familia **guardados en el PC** ganan `SAME_XP`.
  Respeta el tope de zona. **Bolita roja** (`m.xs`, solo una: `toggleShare` en `ui/team.js`): ya NO da
  100 % por cada KO; cada KO engorda una reserva (`S.xsPool`) y **cada `XS_EVERY` (5) oleadas ganadas**
  (`S.xsN`, `xsTick` en `endWave`) el que la lleva cobra un extra = `XS_BONUS` (60 %) de la EXP base de
  esos KO («🔴 … +N EXP extra» en el registro). Si nadie la lleva, la reserva se descarta.- Niveles de zonas y jefes van de 3 a 100 (Ruta 1: 3-7 … Cueva Origen: 94-100).
- Como lo forjado nace al nivel del equipo, el nivel solo sube peleando: si vas flojo
  contra el jefe, pierdes y vuelves a entrenar.
- Simulación (bot que forja siempre y juega sin parar, 6-12-2026): Nv.10 ≈ 8 min, 20 ≈ 50 min,
  30 ≈ 2 h, 40 ≈ 3,5 h, 60 ≈ 8 h, 100 ≈ 18 h. Antes: Nv.60 en 9 min y Nv.100 en 24 min.
  Para reajustar: subir/bajar `XP_RATE` (proporcional al tiempo total).

## Forja (`js/forge/`)
- 1 💎 por forja. Pool = especies de zonas desbloqueadas (+ iniciales desde forja Nv.`FORGE_STARTERS`=8).
- Nivel = nivel medio del equipo × 0.6-0.9 (`forgeLevel`, `FORGE_LV`), no el de la zona. IV mín = ver `FORGE_IV` abajo.
  Forja máx. Nv.`FORGE_MAX`=10. Por nivel (`forgeStats`): IV mín. por stat `FORGE_IV` (%; en el panel solo se muestra esto: 0, 25, 45, 62, 70, 76, 82, 88, 93, 97), la rareza pesa menos (`1/r^(1.6-0.12·(Nv-1))`) y las especies que aún no tienes (Dex≠2) pesan x(1+0.3·(Nv-1)). Shiny = SHINY_BASE (1/10000) hasta Nv.9; el Nv.10 lo hace x`SHINY_FORGE_MAX`=4. **Subir de nivel exige progreso** (`FORGE_REQ`: zona máx. alcanzada 0,1,3,6,9,12,15,18,22 → el Nv.10 solo en la Liga Valdora), **oro** (`FORGE_COST`: 50…300000 en total, pagado en `FORGE_PARTS`=10 aportaciones iguales, `S.forgePaid`; con la 10ª empieza el tiempo) **y tiempo** (`FORGE_TIME`: 30s, 1m, 5m, 10m, 20m, 40m, 1h, 2h, 4h): el tiempo corre tras la última aportación, `S.forgeUp={end}` (ms; cuenta también offline) y mientras tanto sigues forjando con el nivel actual; `forgeTick` (1 s y al cargar) la completa y baja la forja si supera `forgeAllowed()`.
- Auto: guarda especies nuevas/shinies, guarda si IV ≥ `autoMin`,
  si no cabe captura la nueva y libera al peor no-shiny si la nueva es mejor; si no, vende.

## Granja (`js/farm/`, pantalla 🌾) — jefes con tickets diarios
- 5 **jefes de farmeo** (uno por tipo). Cada uno da `FARM_TICKETS` (2) tickets al día
  (se reinician con la fecha local). Combatir gasta 1 ticket y lanza el combate en la pantalla
  de combate (`FARMRUN`); al terminar se vuelve a las oleadas normales. Perder pierde el ticket.
- **Modo granja:** al combatir, la pestaña Granja sigue marcada, el combate normal queda en OFF
  (`B = null`, forja y auto-forja pausadas), la barra de forja se sustituye por
  "🌾 MODO GRANJA · jefe · Abandonar" (`#farmbar`). Al terminar (`farmEnd`) se vuelve al panel
  Granja y el combate normal sigue en OFF hasta tocar la pestaña Combate (`screen('game')`).
- **Equipo:** se elige con las pestañas 1-5 de la pantalla Granja (las mismas del PC). Pelean
  los 6 **a la vez** contra todos los rivales de la oleada (`farm/farm-battle.js`): en cada
  tick cada criatura viva ataca a un rival vivo al azar y los rivales hacen lo mismo. Se
  muestran en rejilla (3 por fila). La vida se arrastra entre oleadas (`FARMRUN.hp`). Cada KO
  da a todos los aliados vivos la mitad de la EXP (sin oro ni 💎 de combate).
- Cada jefe tiene **3 oleadas** (`FARM[k].waves` = nº de rivales de cada una). Orden en pantalla:
  ⛰️ tierra (oro) 2·2·2, 🍬 normal (caramelo) 1·1·1 (`strong`: los más fuertes del tipo, `lvMul`
  1.3), 🔮 psíquico (💎) 5·5·5, 🪽 volador (menta) 3·4·5. Las oleadas suben ×0.95/×1/×1.05 de nivel.
  (El jefe eléctrico y las cápsulas de IV se quitaron.)
- Cada victoria (las 3 oleadas) sube el nivel del jefe (`S.farm.tier`): nivel de los rivales =
  media del equipo × (0.85 + 0.08·tier) × `lvMul`, y más IV; recompensa = `base·(1+0.5·(tier-1))`.
- **Uso de objetos:** desde el detalle de cualquier criatura (PC o equipo) hay dos botones:
  🍬 Subir nivel (1 caramelo = +1 nivel) y 🪽 Cambiar naturaleza (menta; eliges una de las 25).
  La Granja solo muestra cuántos objetos tienes.
- Recompensas (`FARM` en `farm.js`): oro, caramelos, 💎 y mentas. Ajustar `base` en `FARM`.

## Offline (`js/core/main.js`)
- Máx. 8 h. Oro = min·(2 + zonaMax·3), 💎 = min/5. Mínimo 2 min fuera.

## Números flotantes del combate
- El golpe sale en **blanco** sobre quien lo recibe (amarillo y grande si es superefectivo, gris si
  es poco eficaz) y la EXP del luchador al caer un rival, en **azul** («+N EXP», `floatXp`): un
  único cartel pequeño fijo abajo a la izquierda del campo (`#xpTag`) que se SUSTITUYE con cada KO
  (no se apila ni tapa a los bichos). Cuelgan
  del campo (`floatAt` en `battle/battle-ui.js`), no de `#al`/`#en`, porque `renderBattle` repinta
  esos bloques cada tick (antes los números desaparecían al instante).

## Fila de la ruta (nombre · Dex · jugadores en línea)
- `#topRow`, sobre el equipo: **izquierda** `#who` (`ui/name.js`): nombre del entrenador y, debajo,
  «⬆ Nivel máx. N» (tope de nivel de la zona, `levelCap`; el Dex ya sale arriba a la derecha); **centro** `#stage` (ruta y oleada); **derecha** `#online`
  (`ui/online.js`): 🟢 N jugando.
- Nombre: al tocarlo se pide (2-14 letras, sin `<>&"'`); **solo se elige una vez** (`S.name`);
  después toca = aviso. Borrar la partida lo reinicia.
- Jugadores en línea: el juego es estático, así que sin servidor solo cuenta a quien lo tiene
  abierto (1). Para un número real, poner en `ONLINE_URL` (config.js) una URL que devuelva
  `{"online": N}` (se consulta cada `ONLINE_POLL_MS`, 60 s). Pendiente: montar ese servidor.

## Casillas por rareza
- Toda casilla de criatura (PC, equipo, combate) se tiñe entera según la rareza de la especie
  (`.slot.r1-r4`): gris Común, azul Poco común, lila Raro, dorado Legendario (borde + fondo).
  Un **shiny** (`.slot.sh`) gana a la rareza: marco blanco, fondo colorido fijo (sin parpadeo) y
  una estrella de brillo (+, una línea vertical y otra horizontal) en la esquina (`::after`).
  El **luchador activo** de la barra del equipo va **todo en verde** (marco fosforito, brillo y
  fondo verde; `#team .slot.act`), sea cual sea su rareza o shiny: nada de naranja/dorado.

## Barra inferior y Mochila
- Orden: ⚔ Combate · 💻 PC · 🌾 Granja · 🗺 Aventura (en medio) · 🎒 Mochila · 📖 Dex · ⚙ Ajustes.
- Mochila (`screens/bag.js`): lista caramelos raros (S/M/L/XL y ★ +1 nivel), mentas y, como
  «Próximamente», piedras de evolución, vallas y otros objetos. Solo consulta; se usan desde el
  detalle de la criatura. Para añadir un objeto nuevo: inventario en `S.farm.inv`, fila aquí.

## Forja: interfaz
- Botón Forja Nv.N (barra de abajo, siempre visible, con su tiempo/aportación) abre un panel compacto (IV mínimo actual + Aportar / cuenta atrás + «ℹ Información» + Cerrar); la tabla de TODOS los niveles solo sale al pulsar «ℹ Información»: (IV mín., bonus raras/nuevas, shiny, tiempo para subir; el actual en dorado) y el botón Mejorar / cuenta atrás (`showUpgrade`).
- El resultado de forjar y los paneles de forja usan `modal(html, true)`: el combate va arriba (bajo el equipo) y el panel se apoya sobre la barra de forja. **El combate no se mueve al abrir o cerrar un panel**: `centerCombat` usa siempre la misma posición (deja `PANEL_H` libre abajo) y la arena ya no se acorta.
- `#autolog` muestra las últimas 4 decisiones de la forja (guardada, sustituye, liberada), en Auto y en manual.
- Captura: mientras la línea tenga hueco (<4) lo forjado **se captura solo al PC** (aviso con ▲/▼ frente a tu
  mejor, sin ventana); la ventana de decisión solo sale con la línea llena y solo si la nueva mejora
  al de menos IV (ver "Forja con la línea llena"). Lo liberado da oro y EXP como siempre.
  **Ya no existen** los botones Equipar / Al PC / Liberar: para equipar, desde el PC.
  En Auto, una nueva que supera a tu mejor se guarda siempre (si hay hueco), sin ventana.

## Fondo del combate (js/battle/sceneart.js, scenery.js)
- Pixel art por código (como el mapa): cada zona tiene su fondo (sceneImage, 160×178 px, repetible en horizontal, caché por zona): cielo (día/noche/atardecer, SC_SKY), siluetas lejanas (colinas, montañas, árboles, ciudad, torres o mar), suelo con la paleta del paisaje (MAP_BIOME/MAP_PAL, MAP_DECO), camino con franjas (color en SCENE) y adornos grandes delante. Se amplía ×3 (entero) y al caminar se desplaza (#scene.walk, 2 s por vuelta). Depende de js/map/ (paleta y sprites).

## Mapa de aventura (`js/map/`, pestaña 🗺 Mapa en Aventura)
- Mapa original de la región dibujado en pixel art por código (sin imágenes): `mapart.js` pinta
  una sola vez un canvas de `MAP_W`×`MAP_H` px (tierra = cerca del camino, mar = el resto; cada tramo
  toma el paisaje de su zona `MAP_BIOME`, decoración y lugar emblemático con sprites de texto de
  `mapsprites.js`) y lo guarda como data URL. `mapdata.js`: continente 150×330 con las zonas en `MAP_NODES` (camino suave Catmull-Rom, lagos `MAP_LAKES`, barcos); el camino sube en zigzag de Ruta 1
  (abajo izq.) a Cueva Origen (arriba dcha.): `mapPt(t)`, `mapNode(i)`. Para mover una zona: edita su punto en `MAP_NODES`. Para cambiar el paisaje de una zona:
  `MAP_BIOME`/`MAP_PAL`. `mapui.js`: un punto por zona (🔒 bloqueada, ✔ superada, 📍 actual, número
  = abierta); tocarlo muestra la tarjeta fija de abajo (datos, jefe, los bichos de la zona —los que aún no has capturado en gris—, ▶ Entrar / 🔁 Repetir). El mapa
  se centra en tu zona al abrir. «📋 Lista» sigue disponible (`MAPVIEW`).

## Tutorial gradual + guía (Ajustes → 🎓 Tutorial)
- **Avisos graduales** (la parte principal): `TUT_AUTO` (`js/data/tutorial-auto.js`, `{id, when, hl, t, m}`)
  y `tutAutoTick` (`screens/tutorial-auto.js`, cada 2 s). Sale UNO a UNO (mín. `TUT_GAP` 12 s) en la
  pantalla de Combate sin paneles abiertos, resalta el elemento y se cierra con «Entendido»; «Saltar
  tutorial» los apaga. Cada id se ve una vez (`S.tut`, `all:true` = saltado). `tutInit`: las partidas
  con progreso previo (zona ≥1, ≥3 en equipo o PC) lo tienen ya saltado. Ajustes → «Repetir avisos»
  (`tutReset`). Para añadir un aviso: una entrada en `TUT_AUTO` (el orden es la prioridad).
- **Guía** (`js/data/guide.js` + `screens/guide.js`): botón «Leer la guía», temas desplegables con
  ideas cortas. **Recorrido guiado** (botón en Ajustes): pasos de `TUTORIAL`, abajo.
- `js/data/tutorial.js` (`TUTORIAL`: `{go, t, m, hl}` por paso) + `js/screens/tutorial.js`
  (`tutStart`). Va a cada pantalla (`go`), resalta el elemento (`hl`, recuadro amarillo `#tutHl`
  que sigue al elemento) y muestra una tarjeta `#tut` con mensaje corto, ◀ / Siguiente / ✕. La
  tarjeta va arriba si lo resaltado está en la mitad baja. Para añadir un paso: una línea en `TUTORIAL`.

## Ficha de un bicho (misma medida para todos)
- monCard (ui/common.js) separa .mhead (nombre, nivel, rareza) y .mtypes (tipos). En la ficha (#modal .box.ficha) van cada uno en su línea, el sprite es mayor (92 px) y la caja tiene alto mínimo 530 px: todas miden igual (tarjeta 228 px) tengan 1 o 2 tipos. En los paneles compactos de la forja siguen en línea.

## Navegar entre fichas
- Dentro de una ficha (equipo, PC o barra de combate) se pasa al anterior/siguiente de la lista
  con las flechas ◀ ▶ o **deslizando a los lados** (`bindNav` en ui/common.js; desde la barra de
  combate la lista es el equipo, `teamList`).
- Estado único `FICHA = {u, list}` (ui/team.js). `showMon(u, list)` abre y fija la lista; todo
  lo demás (flechas, pestañas, caramelos, evolucionar, naturaleza, EV, movimientos, bloquear,
  comparar → Volver) repinta EN SITIO con `refreshFicha(u)` / `backToMon(m)`, sin cerrar el
  modal. Antes se cerraba y reabría: al cerrar volvía el panel de forja guardado (`stash`) y la
  reapertura se cancelaba («no pisar otro panel»), y la lista global se pisaba; así se perdían
  la ficha y las flechas.
## Filtros de PC y Dex
- Tipo, rareza y buscador por nombre o n.º (sin tildes) en PC y Dex: `filterBox`/`bindFilterBox`/`filterOk`
  en `ui/common.js`. El PC además ordena. En el Dex, con filtro activo solo salen las especies ya vistas.

## Modos de aventura (`js/battle/modes.js`, pestañas en Aventura)
- 3 modos (`MODES`): **Normal** (todas las criaturas), **Difícil** (solo hasta la 2.ª etapa evolutiva),
  **Experto** (solo 1.ª etapa). Las que no valen salen atenuadas en el equipo (`.slot.off`) y no
  pelean ni ganan EXP (`f.off`, `modeOk`). Hace falta ≥1 válida para entrar al modo.
- Avance propio por modo: `S.mz[modo]` (zona más lejana) y `S.zone`; `S.maxZone` = el mejor de todos
  (forja, Dex, offline). Un modo se abre al vencer al jefe de la última zona del anterior (`S.done[]`) **y** tener capturados todos los legendarios (rareza 4; `legendsLeft`).
- Idea: en Difícil/Experto juegas con las criaturas que ya capturaste (por eso importan los mejores IV
  en cada etapa). Rivales más duros: nivel x`lv` (1.2 / 1.4, tope 100) e IV mín. `iv` (10 / 20).
- Pendiente: recompensas/motivo de los modos difíciles (el usuario lo decidirá).

## Bloqueo de criaturas
- En la ficha (PC/equipo) botón 🔒 Bloquear / 🔓 Desbloquear (`m.lk`). Una criatura bloqueada lleva 🔒 en su casilla,
  no se puede liberar a mano y `worstOf` la excluye, así que la forja (manual o Auto) nunca la sustituye.

## Entrenador y compañero (`js/trainer/`, `css/trainer.css`; pruebas `tools/test-trainer.js`)
- **Entrenador** (`trainer.js`, sin DOM): `S.tr.xp` → nivel `1 + ⌊√(xp/12)⌋` (máx. 100). EXP:
  KO +1, jefe +25, ruta completada por 1.ª vez +60 (`TR_XP`). Rangos (`RANKS`): Novato, Aprendiz,
  Explorador, Domador, Veterano, Experto, Maestro, Leyenda. Al subir: aviso y celebración.
- **Avatar** (`avatar.js`): pixel art original 16×24 dibujado por código según `S.tr.look`
  (piel, pelo, color de pelo, ropa, gorro, accesorio; `LOOK`). Piezas cosméticas se desbloquean
  por nivel de entrenador (p. ej. corona Nv.70). Se cambia en el Perfil (tocar el nombre arriba).
- **Compañero**: `S.pal` = uid de un bicho tuyo (si ya no está, el líder del equipo). Se elige
  con la **esfera roja** (diseño propio) de la cabecera o del Perfil. Bono pasivo según su TIPO
  principal (no la especie): 3 % + 7 % × nivel/100 (máx. 10 %), `PAL_BONUS`: 📘 EXP, 💰 oro,
  💚 curación entre oleadas, 🍬 prob. de objetos, 💥 Atq/AtE del equipo (`palBoost`, desde la
  siguiente oleada), 💎 extra por KO. Cada bono lo dan 3 tipos: ninguna especie es obligatoria.
- **Dónde se ve**: cabecera del combate (`renderWho`), Perfil, PC (colección), paneles de
  forja (mejorar y forjado), pantalla VS. Animaciones: espera (balanceo), aparición (`pop`),
  selección (`jump`) y celebración (`cheer`, al vencer jefes, subir de nivel o shiny).

## Forja avanzada: búsqueda, bloqueo y criaturas acumuladas (`forge/filters.js`, `search.js`, `hold.js`, `ui/forgefilter.js`, `holdui.js`, `holdcmp.js`; pruebas `tools/test-forge.js`)
- La generación NO cambia: `forge()` sigue creando con `makeMon` (IV, naturaleza y shiny salen de ahí).
  Todo lo nuevo solo LEE la criatura ya creada. (El juego es estático: no hay servidor que valide;
  al cargar, `migrate.js` sanea IV 0-31, naturalezas 0-24, perfiles y almacén.)
- **Perfiles de búsqueda** (`S.fg.prof`, máx. 10; `{n, pct, nat[], rar[], sh}`): solo CUATRO filtros, porque
  el farmeo se hace en la ruta que te interesa y ya sabes qué especies salen: **IV mínimo en %**
  (80-100, el mismo `ivPct` que enseña el juego; sin mínimo = deslizador al 79), **rareza** (una o
  varias) **naturalezas** (una o varias, cuadrícula 5×5 con ▲/▼ de cada una) y **✨ solo shiny**. `checkMon` da
  criterio a criterio true/false/null (no pedido). Se abre en Forja Nv. → 🔎 Búsqueda; contador en
  vivo de cuántas tuyas cumplen. Los perfiles de la versión anterior pierden los filtros quitados.- **Búsqueda automática** (`S.fg.act`): cada forjada se comprueba (`searchRoute`). Si cumple: aviso
  (toast + línea dorada del registro), 🔒 bloqueo automático (opción), ⏹ parar la forja Auto
  (opción) y se guarda sin perderla: en su línea si cabe, si no en el almacén, y si todo está lleno
  un panel te deja elegir (sustituir al peor no bloqueado, gestionar o soltar con confirmación).
- **Cola de decisiones / Criaturas acumuladas** (`S.hold`, capacidad `holdCap()` = 1/3/5/10/20 según `S.hcap`; «📦 Apilar», activo por
  defecto): al forjar con la línea llena, la que MEJORA a alguien no abre el cuadro: se apila y la
  forja sigue (forja manual y Auto). Chip «📦 n/10 por decidir» sobre el registro. En cada una:
  **Quedarme el antiguo** (la nueva se libera: oro + EXP) o **Capturar al mejor** (entra y sale la
  peor no bloqueada) con la misma comparación de siempre; también ⬇ a la colección (si hay hueco),
  🔒/🔓 y descartar (bloqueada: no). Con 10/10 la forja se detiene (`forgeBlocked`, sin gastar 💎) y
  nada se sustituye solo. Lo que no mejora a nadie se libera como siempre. Se guarda con la partida.- **Resumen de cada resultado**: imagen, nombre, naturaleza, rol, rareza, IV % y total, 6 IV (en verde la naturaleza, la rareza o el IV que
  los que cumplen la búsqueda activa) y 🔒. «Solo coincidencias» filtra el almacén.
- **Comparar** 2-4 acumuladas: IV y stats reales por stat, naturaleza, rol, % de perfección, IV de su
  rol (`roleIvPct`) y aptitud para atacante físico / especial / tanque (`fitScore`, pesos por stat
  con los stats reales): no decide solo por el IV total.

- **Reparto de EV con borrador** (ficha → Entrenar; `evPlan`/`evCanInc`/`evAccept` en `farm/evitems.js`,
  UI en `ui/ficha-train.js`): −/+10/Máx por stat editan un borrador (`EVD`) con la barra verde y el
  stat resultante (`antes → después`); NADA se gasta ni cambia hasta **✔ Aceptar reparto** (↺ Deshacer
  lo borra). Se puede poner y quitar lo que quieras antes de aceptar; topes 252 por stat y 510 total,
  1 🏋 por cada +10. Lo ya repartido solo se baja con la esponja 🧽.
- **Rareza en la forja**: no se escribe «Común» / «Raro»…; la tarjeta (comparación `.cc`, criatura
  `.card` y almacén `.rc`) usa de fondo el color de su rareza igual que las casillas del PC
  (`.r1`-`.r4`, `css/forja.css`). El veredicto MEJOR/PEOR va por el borde y la etiqueta.
- **⬇ Capturar a todos** (almacén, `holdCaptureAll` en `forge/hold.js`; pide confirmación): de la
  mejor IV a la peor, cada pendiente entra a la colección si hay hueco en su línea o sustituye a la
  peor no bloqueada (como «Capturar al mejor»); las 🔒 de tu colección no se tocan y las que no
  mejoran a nadie siguen pendientes. El chip «📦 n/10 por decidir» va sobre el registro (`#pend`,
  bottom 88px) y el aviso de «10 pendientes» sale más arriba (`toast(t, true)`) para no tapar la info.
- **Pendiente que no mejora a nadie** (p. ej. porque ya decidiste otras de su línea): ahora SIEMPRE se
  compara (`holdRef` en `forge/hold.js`): con la línea llena, contra tu peor sustituible («Tu peor», con
  el aviso «No mejora el IV de tu peor»); con hueco, contra tu mejor. Salidas: «Quedarme el antiguo»,
  «Sustituir igualmente» (`holdSwap(m, true)`, por naturaleza u otro motivo; no si toda su línea está
  🔒/✨) y descartar. Antes solo salía «Descartar».
- **Equilibrio de IV en la forja** (`boostIv` en `forge/forge.js`, `FORGE_TRIES` = 3): si la línea de lo
  forjado YA está llena, un IV total por debajo de tu peor (no bloqueada ni shiny) no sirve de nada, así
  que sus IV se tiran hasta 3 veces (se para al superar a tu peor; si ninguna lo logra, se queda la
  mejor tirada). No toca shiny, especie ni naturaleza, y respeta el IV mínimo de la forja. Con hueco en la
  línea no cambia nada. Probabilidad de superar a tu peor (simulación): peor 48 %: 54→90 %; 59 %: 22→53 %;
  70 %: 5→14 %; 81 %: 0→1 %. No garantiza nada: al final del juego sigue costando.
## Forja inteligente, naturalezas/IV por rol, almacén progresivo y AFK (2026-12-08)
- **Naturaleza e IV por rol** (`creatures/roles.js`: `rollNature`, `rollIv`; solo con `makeMon(..., {smart:true})`,
  que usan la forja y el inicial; los rivales siguen al azar). El rol sale de `roleOf`; un atacante LENTO
  (Vel base < 0,85 de su media) no prioriza Velocidad (`roleGood`). La naturaleza sube un stat del rol
  (70 % el principal) y baja uno que el rol no necesita, al azar; mixto: sube Atq o AtE y nunca baja ninguno;
  un 15 % sale libre pero siempre válida (`natFit ≥ 0`). Tanques/velocistas/equilibrados no suben ataque salvo
  que su rol lo pida. IV 0-31: los stats del rol tiran 2 veces y cuenta la mejor (el 31 en todos es rarísimo).
- **Selección** (`forge/smart.js`, `smartCheck`): una forjada solo ofrece captura si mejora los IV de rol
  (suma de los stats relevantes; el mixto cuenta como físico y como especial) de tu mejor ejemplar, o
  empata y tiene mejor naturaleza, o es el primer shiny de la línea. Especie nueva: vale salvo que haya perfil
  activo y no cumpla. Si no, se libera sola (+oro/EXP) y la forja sigue. El aviso dice qué stats mejoran (▲ Atq, Vel).
- **Captura continua**: en Auto ya no salen cuadros de «nuevo/shiny/sustituye» (solo registro y aviso); la forja
  solo se detiene por pendientes llenos o por la opción «Parar la forja Auto».
- **Almacén progresivo** (`forge/hold.js`, UI `ui/forgeup.js` dentro de «Forja Nv.»): capacidad 1→3→5→10→20 (tope).
  `HOLD_UP`: mejora 1 = Forja Nv.2 + 1 medalla + 400💰; 2 = Nv.4 + 4 + 2500; 3 = Nv.6 + 8 + 12000; 4 = Nv.8 + 14 + 60000
  (oro ≈ coste de forja de ese tramo). `holdUpgrade()` comprueba todo; nada se borra al ampliar. Sin filtro de legendarios.
- **AFK** (`isAfk` en `battle/battle.js`: Auto ON, otra pestaña o juego oculto): repite las oleadas 1-9 (EXP, 💎, oro,
  criaturas) y nunca combate al jefe: sin medallas, zonas ni desbloqueos. El jefe es manual. Offline solo da 💰/💎.
- Fuera de Combate se oculta lo de la arena (VS, cartel, registro) y los avisos de «Has vencido» no salen; los
  ataques ya no muestran su nombre flotante.
