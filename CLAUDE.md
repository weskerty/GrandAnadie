# GrandAnadie (antes Ciudad Sin Ley)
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
- Proximo (dueno): hibrido, sumar al mapa los edificios, arboles y estructuras propios aunque se note la diferencia.
- Dia 40 min, noche 8, sale del reloj. Busqueda: 1 arresto, 2 tiros, 3 robots, 4 helicoptero, 5 blindados.
- Datos en `localStorage`: `CL_D` (dinero y armas), `mhn.quality` (calidad).
- Medido 28/12/2026, GTX 1060, 1280x720: alta 10 a 19 ms por cuadro; primera visita ~75 s, despues ~40. Memoria: ~1,4 GB de JS y ~0,8 GB de texturas. Antes de medir reiniciar el navegador.
- SIN probar: celular real, voz, sonido escuchado, mando, 3 a 8 jugadores. iPhone 12: no abre (dueno), sospecha memoria.
