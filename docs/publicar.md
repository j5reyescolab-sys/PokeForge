# Publicar y trabajar desde la nube

- Repo **público** https://github.com/j5reyescolab-sys/PokeForge , rama `main`.
  GitHub Pages sirve `main` / raíz (`.nojekyll` presente).
- URL del juego: https://j5reyescolab-sys.github.io/PokeForge/ (rutas relativas, sin build).
- `.gitignore` excluye `referencias/`, `Prototipo pantalla inicial/`, `Tabla de tipos/`
  y `tabla naturaleza/`: material externo, solo en el PC local. En la nube no existen.

## Subir cambios (PC)
**Regla: cada cambio se sube a `main` al terminarlo, sin preguntar** (autorizado por el usuario).
Orden: verificar → subir `APP_VERSION` (si cambió algo del juego) → commit en español con
`Co-Authored-By` → push → comprobar en Pages. En la terminal de Claude `git` no está en el PATH:
usar `C:\Program Files\Git\cmd\git.exe -C E:\PokeForge …`.
```
git add -A
git commit -m "mensaje"
git push
```
Pages tarda ~1 min. Subir `APP_VERSION` en `js/data/version.js` (es el nombre de la caché del
service worker y se ve en Ajustes → «Versión del juego»). `sw.js` instala saltándose la caché HTTP,
pide cada archivo con `cache:'no-cache'` y se activa solo; la página se recarga al llegar una
versión nueva (si no hay un panel abierto). Si un móvil enseña algo viejo: mirar la versión en Ajustes
y compararla con la publicada; cerrar y reabrir la app una vez basta para tomar la nueva.

## Desde el móvil
claude.ai/code (o la app de Claude → Code) → elegir el repo `PokeForge`.
La sesión trabaja en una rama/PR; al fusionarla en `main` se publica.
En el PC, `git pull` antes de seguir para traer lo hecho en la nube.

## Notas
- Disco `E:` sin propietarios: se añadió `safe.directory E:/PokeForge` al git global.
