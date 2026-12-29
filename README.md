# Ciudad Sin Ley

Juego gratis de mundo abierto en 3D para el navegador, hasta 8 jugadores por sala, sin servidor propio.

Jugar: https://weskerty.github.io/GrandAnadie/

Basado en Manhattan, de Blendi: https://patch.gg/games/blendi/manhattan

## Carpetas
- `src/`: la ciudad de Blendi (MIT), con cambios.
- `src/csl/`: armas, policia, vehiculos, mapa, tienda, red y modelos.
- `src/lib/`: salas P2P por Nostr y WebRTC, voz, mando, amigos y chat. Vienen de cheagana.com.
- `armar.sh`: arma `web/`. `armar.sh subir` la publica en la rama `gh-pages`.

Probar sin armar: `node src/server.cjs 8878`

## Licencias
- Ciudad: MIT, `src/LICENSE`. Avisos y fuentes en `src/NOTICES.md`, `src/ASSET_NOTICES.json` y `src/credits.html`.
- `src/csl/` y `src/lib/`: `LICENCE.md`, menos `Paso.js` (MIT) y `Noble/` (su `LICENSE`).
- Modelos: cada uno de su autor, CC BY 4.0. Lista completa en `src/csl/LICENCIAS.txt`.
