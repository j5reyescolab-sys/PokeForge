# Datos del juego (`js/data/`)

- `version.js`: `APP_VERSION` (única versión; la usan `sw.js` y Ajustes).
- `config.js`: `DONATE_URL`, `STAT_NAMES` [PS, Atq, Def, AtE, DfE, Vel], `NATURES` (25).
- `types.js`: `TYPES` (color), `TYPE_ICON` (símbolo; 18 tipos completos, verificados con `tabla de tipos/*.jpg`; siniestro/acero/hada
  aún sin especies; `typeIcons(s)` en common.js; se ve en nombre de combate, equipo y fichas), `STRONG` (x2), `WEAK` (x0.5), `IMMUNE` (x0). Valores = string con tipos separados por espacio.
- `species.js`: `SPECIES[id]` (índice 0 = null), `STARTERS`.
  - 1-31: `{n, t, b, r, ev, e}`. 32-151: formato compacto
    `Nombre|tipos|PS Atq Def AtE DfE Vel|rareza|statEV cant|nivelEvo`.
  - `r` rareza 1-4 (más alta = aparece menos; peso en la forja `1/r^1.6`). `RARITY` en `config.js`:
    1 **Común** (gris), 2 **Poco común** (azul), 3 **Raro** (lila; incluye los iniciales),
    4 **Legendario** (dorado brillante). Se ve como etiqueta en detalle/Dex/comparación de forja
    y como barra de color en las casillas (PC y equipo); el PC se filtra por rareza.
    `ev` = [índiceStat, cantidad].
  - `e` = nivel desde el que se **puede** evolucionar al **id siguiente** (líneas seguidas);
    la evolución la decide el jugador con el botón de la ficha, no es automática.
- `refs.js`: `REF[nombre original]` = abreviatura (`Char I/II/III`, etapa en romanos; una etapa = sin número).
  Al cargar, **reemplaza `SPECIES[i].n` por la abreviatura**, así que el juego solo muestra
  abreviaturas. Sin entrada (Hielín, Hielarca, Volcarito, Volcarrón, Sombrío) conserva su nombre.
  Duplicados (`Clef 1`, `Geod 1`…) se distinguen solo por el número de Dex.
  Correspondencia por posición en la Pokédex, tipos y stats; algunas son aproximadas.
- **Sprites** (`js/creatures/pixel/` + `sprites.js`): pixel art original de 20x20 generado por
  código, vista lateral mirando a la izquierda (el aliado se voltea con `.flip`). Orden de carga:
  `draw` (rejilla `PX`, materiales 1-10) → `arch-a`/`arch-b` (arquetipos `ARCH`: quad, biped, bird,
  fish, snake, blob, fat, worm, bug, crab, ghost, ball, rock, jelly, shell, star, drake, shroom,
  sprout) → `features` (rasgos `FEAT`: ears, horn, leaf, flametail, wings, gem, bolt…) →
  `designs` (tabla `id arquetipo rasgos`, `rasgo@n` = desde la etapa n) → `sprites`.
  `sprite()` escala por etapa (0.8-1), colorea por tipo (`PX_BASE` para normal/roca/tierra), sombrea
  (luz arriba, sombra abajo) y contornea. Shiny = giro de matiz. Para cambiar una criatura, editar su
  línea en `designs.js`; para un cuerpo nuevo, añadir un arquetipo. No se usa arte de terceros.
- `zones.js`: `ZONES` = `{n, lv:[min,max], bg, pool:[ids], boss:{n, team:[[id,nv]]}}` Opcional `rare:[ids]`: especies raras que la forja puede dar (prob. `FORGE_RARE` = 4 % por forja, reparto uniforme entre las raras de zonas desbloqueadas, `forgePick` en `forge/forge.js`). Ahora: Ruta 1 → Brotín (Bulb 1), Ruta 2 → Chispirro (Pika 1). Opcional `boss.tr`: rasgo del jefe
  (`furia`, `cura`, `coraza`, `veloz`, `foco`; sin él, según el rol de su as).
- `encounters.js`: `BIOMES` (nombre, icono, tipos favorecidos de cada paisaje) y `ENC_TABLE`
  (tablas de encuentros a medida por zona; vacío = automáticas). Ver `mecanicas.md` → Rutas.
  24 zonas: 8 gimnasios, legendarios, liga, Cueva Origen.
