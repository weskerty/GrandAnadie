# GrandAnadie (antes Ciudad Sin Ley)
Repo PUBLICO: nada de rutas, IP, usuarios ni claves. Textos del codigo sin tildes, sin comentarios nuevos.

- `src/` = fuente unica. `web/` se genera (`armar.sh`), no editar. `armar.sh subir` pisa la rama `gh-pages` con un solo commit: asi el historial no crece.
- `src/csl/`: `Entra.js` (abre la ciudad y despues lo nuestro), `Ley.js` (menus, HUD, controles, tiendas), `IA.js`, `Armas.js`, `Fisica.js`, `Vuelo.js`, `Vista.js`, `Pack.js` (lee `.bin`), `Paso.js`, `Mapa.js`, `Sitios.js`, `Red1.js`, `Datos.js`, `Sonido.js`. Un `.bin` por modelo (`autos-super.bin`); `flota` y `vecinos` van enteros. Paquete nuevo = `node src/tools/partir.cjs ruta/autos.bin`, que corta sin recodificar y rehace `modelos.json`. `Vista.js` los pide al acercarse (`pide`) y los suelta a los 30 s sin uso (`barre`).
- `src/csl/sw.js` sale a la raiz de `web/`. `armar.sh` compacta el JS con terser (sin renombrar, ascii: V8 gasta la mitad) y escribe `lista.js` (ruta -> hash). `.js` va a Cache API tal cual llega (con `new Response` Chromium no guarda lo compilado); lo demas a OPFS con el hash de nombre. Version nueva: se baja solo lo cambiado y entra en la siguiente apertura.
- `city.places` se compacta en `Mapa.js` (`PO`); `.p` sigue andando pero se arma en cada lectura.
- `districts/` va todo al inicio: solo 30 de 336 archivos (7 %) se separan por zona sin romper la ciudad.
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
- `city/memoria.js` (29/12/2026): recorre la escena de a poco. `CityDuerme` pasa a PNG sin perdida el canvas de cada cartel o fachada y suelta sus pixeles; si algo lo vuelve a pintar o leer se despierta solo (2 veces y queda despierto). `CityMemoria` baja a 1/4 (270 m) y 1/8 (700 m) la textura en la placa y la devuelve completa a 210 m. `?sinMemoria` lo apaga para comparar; `__ME` = estado.
- Medido 29/12/2026, GTX 1060, Chrome, mismo recorrido (inicio, SoHo, Times Square) sin y con `memoria.js`: pestana 2119 -> 1502 MB, placa 2711 -> 2461 MB. Carga ~60 s, tambien en la segunda visita (no es la red). La placa crece al viajar: las texturas son ~290 MB, el resto sin identificar.
- Una sola pantalla de carga, la original (`#load`): la saca `Entra.js` cuando nuestro menu esta listo, no `main.js`. Sin boton de sonido en el inicio (dueno; la tecla M y las opciones siguen). Consejos en `hints` de `city/home.js`.
- Moto: inclinacion maxima .6 rad (`rueda`). ✈️ de la base: siempre en el borde del minimapa; el mapa grande abre con zoom para incluirla.
- Prioridad (dueno): Chromium. iPhone se ignora.
- Probado 29/12/2026 en Chrome: `sw.js`, modelos por cercania (todos), JS compacto, `PO`.
- SIN probar: celular real, voz, sonido escuchado, mando, 3 a 8 jugadores. iPhone 12: no abre (dueno), sospecha memoria.
