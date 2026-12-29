# Ciudad Sin Ley
Repo PUBLICO: nada de rutas, IP, usuarios ni claves. Textos del codigo sin tildes, sin comentarios nuevos.

- `src/` = fuente unica. `web/` se genera (`armar.sh`), no editar. `armar.sh subir` pisa la rama `gh-pages` con un solo commit: asi el historial no crece.
- `src/csl/`: `Entra.js` (abre la ciudad y despues lo nuestro), `Ley.js` (menus, HUD, controles, tiendas), `IA.js`, `Armas.js`, `Fisica.js`, `Vuelo.js`, `Vista.js`, `Pack.js` (lee `.bin`), `Paso.js`, `Mapa.js`, `Sitios.js`, `Red1.js`, `Datos.js`, `Sonido.js`. `.bin` cambiado = subir `?v=` en `Pack.js` y `Entra.js`.
- `src/lib/` = copia de cheagana.com; solo cambia `SL_U1` (enlace `?sala=`).
- Archivo nuevo en `src/city/` = sumarlo en `src/tools/assets.json` e `index.html`.
- NO recortar modelos. Optimizar codigo, memoria y dibujo.
- `city/depth.js` (profundidad invertida), `city/oculta.js` (oclusion) y `warm=near` son nuestros. `three.js` es r160 modificada: no reemplazar.
- Adelante del original = `(sin yaw,-cos yaw)`; `yaw` nuestro = `PI-yaw`. Pies = ojo - 1,655. Mar -.42. `k.world.nearReady(r)` = zona cargada. Tope de autos 36 m/s.
- Caminar y autos usan el motor original; lanchas, aviones, helicoptero, robot y nadar, el nuestro. Transito y peatones originales son de cada equipo.
- Red: sala `ciudad3`, cada jugador simula lo que crea, lo que llega se valida en `Red1.js`.
- Licencias (dueno, 29/12/2026): se respeta la de Blendi (MIT) y la de cada autor; lo nuestro es MIT. NO usar la licencia de cheagana.com aca. Un `.js` traido de alla = cambiarle la primera linea.
- Creditos: fuente unica `src/csl/cred.json` (nombre, autor, enlace, licencia). Modelo, sonido o codigo nuevo = sumarlo ahi; `armar.sh` corre `menciones.py`, que rehace la lista del `README.md` y de `LICENCIAS.txt`. No escribir la version de three.js. Commit despues de armar.
- `NOTICES.md`, `ASSET_NOTICES.json`, `MISSING_ASSETS.md`, `docs/` y las licencias viajan con la web. `credits.html` no se toca.
