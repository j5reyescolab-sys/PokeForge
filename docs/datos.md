# Datos del juego (`js/data/`)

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
- `refs.js`: `REF[nombre original]` = abreviatura (`Char 1/2/3`; una etapa = sin número).
  Al cargar, **reemplaza `SPECIES[i].n` por la abreviatura**, así que el juego solo muestra
  abreviaturas. Sin entrada (Hielín, Hielarca, Volcarito, Volcarrón, Sombrío) conserva su nombre.
  Duplicados (`Clef 1`, `Geod 1`…) se distinguen solo por el número de Dex.
  Correspondencia por posición en la Pokédex, tipos y stats; algunas son aproximadas.
- `zones.js`: `ZONES` = `{n, lv:[min,max], bg, pool:[ids], boss:{n, team:[[id,nv]]}}`.
  24 zonas: 8 gimnasios, legendarios, liga, Cueva Origen.
