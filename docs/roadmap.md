# Fases y pendientes

## Fases
1. ✅ Base: combate, forja, guardado y UI.
2. ✅ IVs/EVs y comparación al forjar.
3. ✅ 151 criaturas y 24 zonas.
4. ✅ Forja automática, recompensas offline (8 h), PC ordenado, DONATE_URL.
5. ✅ Reorganización en módulos por carpeta + docs/ (2026-12-06).
5b. ✅ Granja (🌾 entre Combate y Aventura): 5 jefes de farmeo con 2 tickets/día (2026-12-07).
6. ⏳ Guardado en la nube (Firebase/Supabase): el usuario debe crear la cuenta.

## Pendiente
- Enlace de donación real en `DONATE_URL` (ahora `https://ko-fi.com/`).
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
