# Guardado (`js/core/state.js`, `migrate.js`, `backup.js`)

- localStorage `pokeforge_save_v1` (`SAVE_KEY`). Autoguardado cada 5 s y tras cada acción. Si falla
  (almacenamiento lleno/bloqueado) sale un aviso ⚠ una vez.
- Campos de `S`: v (versión del formato, `SAVE_VER`), expAt (última exportación, ms), gold, cry,
  forgeLv, zone, maxZone, wave, team[], pc[] (criaturas `{u, s, lv, xp, iv[6], ev[6], nat, sh, lk?, xs?}`:
  sh shiny, lk bloqueada, xs bolita roja, evT entrenamiento EV: 0-5 o 'rol', mv movimientos elegidos [ids ≤4]; sin mv = automáticos), dex{id: 1 visto / 2 capturado}, dexS{id: 2}, forgePaid,
  forgeUp{end ms}|null, mode (0-2), mz[3], done[3], hp{uid: vida}, repeat, tipTeam, tut, speed (1|3),
  uid, teamNo (1-5), teams{n: [ids]}, farm{inv{candy, mint, c1-c4, pesa, evr}, tier{jefe:n}, used{jefe:n}, day},
  auto, autoMin, last, name, won{'modo:zona': 1} (ruta completada), perf{'modo:zona': 1} (ruta
  perfecta), xsN/xsPool (bolita roja), dayWin ('AAAA-MM-DD' de la última 1.ª victoria del día; ver `battle/rewards.js`),
  tr{xp, look{skin, hair, hcol, top, hat, acc}} (entrenador), pal (uid del compañero; 0 = líder), fg{prof[{n, pct (0|80-100), nat[], rar[], sh (0|1)}], act, lock, stop, queue} (búsquedas de la forja), hold[] (criaturas acumuladas, capacidad según hcap 0-4 = 1/3/5/10/20, mismo formato que team/pc).

## Comprobar y migrar (`core/migrate.js`)
- Toda partida que entra (al cargar y al importar) pasa por `parseSave(json)` → `migrate(d)`:
  exige objeto con `team` y `pc` como listas (si no, lanza Error y no se toca nada); rellena los
  campos nuevos (también los anidados de `farm`), acota números (oro ≥0, zona válida, forja 1-10…),
  limpia cada criatura (`cleanMon`: especie existente, IV 0-31, EV 0-252…; las rotas se descartan),
  repara ids repetidos, sube `uid` por encima del mayor id y pone `S.v = SAVE_VER`.
- **Campo nuevo**: añadirlo a `newState()`. Si cambia el formato de algo que ya existe, subir
  `SAVE_VER` y convertirlo en `migrate()` según `d.v`.

## Copias (`core/backup.js`)
| Clave | Qué es |
|---|---|
| `pokeforge_save_bak` (`BAK_KEY`) | Copia de seguridad: tras arrancar bien y cada hora (`backupSave`). |
| `pokeforge_save_prev` (`PREV_KEY`) | La partida que había antes de importar. Ajustes → «↺ Volver a la partida anterior». |
| `pokeforge_save_v1_rota` | Una partida dañada que no se pudo cargar (no se pierde). |

- Al cargar: si la partida está dañada se usa la copia de seguridad (aviso ⚠). Si tampoco vale, o si
  `boot()` falla, `init` muestra la **pantalla de recuperación** (`showRecovery`, `#recover`):
  restaurar copia (si vale), ver el código de la partida para copiarlo o empezar de cero. Con
  `BROKEN = true` no se guarda nada mientras tanto. El service worker se registra igual, para que
  lleguen las versiones con el arreglo.
- `askPersist()` pide almacenamiento persistente (`navigator.storage.persist`).

## Exportar / importar (Ajustes)
- Código base64 (`exportCode`/`importCode`) o archivo `.txt` («💾 Descargar archivo» `downloadSave`,
  «📂 Cargar archivo» `pickSaveFile`). Importar comprueba el código antes (`askImport`): si no vale,
  avisa y no toca nada; si vale, pide confirmación. Ajustes muestra la fecha de la última exportación.
- Pendiente: nube (Firebase/Supabase); el usuario debe crear la cuenta (fase 6 de `auditoria.md`).
