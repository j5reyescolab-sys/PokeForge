# Publicar y trabajar desde la nube

- Repo GitHub **público** `PokeForge`, rama `main`. GitHub Pages sirve `main` / raíz.
- URL del juego: `https://<usuario>.github.io/PokeForge/` (rutas relativas, sin build).
- `.gitignore` excluye `referencias/`, `Prototipo pantalla inicial/`, `Tabla de tipos/`
  y `tabla naturaleza/`: material externo, solo en el PC local. En la nube no existen.

## Subir cambios (PC)
```
git add -A
git commit -m "mensaje"
git push
```
Pages tarda ~1 min. Subir la versión `C` de `sw.js` para que los móviles refresquen caché.

## Desde el móvil
claude.ai/code (o la app de Claude → Code) → elegir el repo `PokeForge`.
La sesión trabaja en una rama/PR; al fusionarla en `main` se publica.
En el PC, `git pull` antes de seguir para traer lo hecho en la nube.

## Notas
- Disco `E:` sin propietarios: se añadió `safe.directory E:/PokeForge` al git global.
