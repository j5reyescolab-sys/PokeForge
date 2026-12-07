# Guardado (`js/core/state.js`)

- localStorage `pokeforge_save_v1`. Autoguardado cada 5 s y tras cada acción.
- Campos de `S`: gold, cry, forgeLv, zone, maxZone, wave, team[], pc[] (criaturas: …, sh shiny, lk bloqueada: no se libera ni la sustituye la forja),
  dex{id: 1 visto / 2 capturado}, forgePaid (aportaciones de la mejora en curso), forgeUp{end ms}|null (mejora de forja en curso), mode (modo de aventura 0-2), mz[3] (zona máx. por modo), done[3] (modo terminado), dexS{id: 2 = shiny capturado alguna vez}, hp{uid: vida arrastrada entre oleadas}, repeat (bool: modo Repetir de la zona), tipTeam (bool: ya se avisó de cómo añadir al equipo), uid, teamNo (equipo activo 1-5), teams{n: [ids]}, farm{inv{candy,mint,c1-c4 (caramelos raros)}, tier{jefe:n}, used{jefe:tickets gastados hoy}, day}, auto, autoMin, last, name (nombre del entrenador, "" = sin elegir; se fija una vez).
- Nuevos campos: añadirlos a `newState()`; `load()` hace merge, así las partidas viejas no rompen.
- Exportar/importar: `exportCode()` / `importCode()` (JSON en base64) desde Ajustes.
- Pendiente: nube (Firebase/Supabase); el usuario debe crear la cuenta.
