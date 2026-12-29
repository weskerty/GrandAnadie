# Manhattan

A walkable Manhattan for the desktop browser. Start in SoHo, pick a destination on the map or drive south on Fifth Avenue. You can play offline with the data in this folder.

Built by Blendi. [Play on Patch](https://patch.gg/games/blendi/manhattan) · [MIT for original code and project-owned art](LICENSE) · [Credits and third-party terms](NOTICES.md) · [Optional assets](MISSING_ASSETS.md)

## Play

Use Node.js 24 and a current desktop browser with WebGL 2 and hardware acceleration. From the folder containing `server.cjs` run

```sh
node server.cjs 8876
```

Open [Manhattan](http://127.0.0.1:8876/) or head straight to [Fifth Avenue](http://127.0.0.1:8876/#drive/fifth). Wait for the city to load. Keep the server running while you play and use Ctrl+C to stop it. The Windows shortcut `PLAY.cmd` uses the same port. No npm packages, account or keys are needed to play. The local server handles requests for individual world tiles, so opening the HTML file directly will not work.

* Click the street to look around. Walk with WASD, hold Shift to run and press Space to jump.
* Press U to find activities, G for the city map and V to drive. C changes the camera on foot and in a car.
* Press F to fly, Space to climb and Q to descend. Esc releases the mouse. Press it again for the menu.
* On a standard gamepad press a button with the game in focus. Use Menu or Options to pause, View or Create for the map and D-pad Up for activities. A click or keypress can be necessary to unlock browser audio.
* In Settings, start with Auto. Choose a different graphics mode and restart if needed. See [the controls](START-HERE.txt) for more.

## Build for a static host

Run the following from this folder with Node.js 24. Choose a new folder beside the checkout.

```sh
node tools/web.cjs ../Manhattan-Web
```

Serve the **contents of the resulting dist directory** at the root or under a path. The city runs entirely in the browser. The builder groups neighboring map tiles and scripts, compresses survey data and writes a file inventory beside the game. It needs no network, package installation or Patch login. The sample patch.json describes the original project. Use your own project identifier and version when preparing a fork.

The [full Patch game](https://patch.gg/play/blendi/manhattan) uses a fitted player, a detailed cyclist portrait, recorded engine and collision sounds, footsteps and street ambience. The source edition uses a procedural player and synthesized effects. All the code for loading those assets is here.

To reproduce the full game from all 33 authorized external files, use `node tools/web.cjs ../Manhattan-Full --full-game ../authorized`. Keep the `data/` subdirectory in the input folder. The exporter checks each file and fails if any required input is absent or different. The [build-only asset list](MISSING_ASSETS.md#what-the-patch-build-adds) explains which files to supply. The optional `--sound ../authorized` variant adds just the 25 matching voice, music, instrument, timing and activity files from version 1.0.0.

## Rebuild a local game

Read [MISSING_ASSETS.md](MISSING_ASSETS.md) first. The source edition uses a simulated bike-share network, a smaller set of street surveys and procedural sound. A procedural player can walk, run, jump and climb into the car. The original fitted player and recorded audio are optional. You can make a private build from locally authorized files. The tools below read files without publishing or installing anything.

```sh
node tools/world.cjs check
node tools/assets.cjs audit
node tools/assets.cjs status
node tools/assets.cjs explain data/tourerDriver.bin
node tools/assets.cjs review parts/walkers.js
node sources/materials.cjs --list
node sources/repaint.cjs --list
```

`audit` checks the contents of a fresh source folder against the reviewed list. When the checkout is the root of a Git repository, `node tools/assets.cjs audit --index` also checks the staged files. Never use a whole development directory as a source release. See the [preflight instructions](MISSING_ASSETS.md#check-a-source-release).

Use `--only` to add named files from a larger local set. Use `node tools/assets.cjs compare` on the finished game to [check the exact files a player would receive](MISSING_ASSETS.md#check-exactly-what-will-reach-a-player). The [selection examples](MISSING_ASSETS.md#choose-exactly-what-goes-in-a-build) explain companion files and the `BUILD_ASSETS.json` report written by ordinary builds.

[World assembly](docs/world-build.md) explains the difference between verifying the complete map in this folder and rebuilding it from historical surveys. The [city](docs/city.md), [travel](docs/transit.md), [art](docs/art.md), [people](docs/people.md) and [sound](docs/audio.md) guides cover the individual assets and the inputs required to change them.

## Rights and provenance

The [MIT licence](LICENSE) covers original Manhattan code, documentation and project-owned art. Third-party software, motion data, artwork, recordings and geographic data retain their own terms. See [NOTICES.md](NOTICES.md) and the in-game credits.

* [Credits and notices](credits.html) identify upstream projects and data. Keep [the Three.js license](THREE-LICENSE.txt) with its library and shader derivatives and the flag-icons notice with the flags.
* [ASSET_NOTICES.json](ASSET_NOTICES.json) links each shipped `data/` file to its sources, changes, digest and remaining checks. The `embedded` section records selected code, motion and graphics notices, plus file references from source comments. Run `node tools/assets.cjs review data/signs.bin --json` to inspect the source version and any separate original. A blank review field does not establish permission. The city packs mix several upstream sources.
* Some assets are embedded in code. For example, the pedestrian gait tables in `parts/walkers.js` use motion from [100STYLE](https://www.ianxmason.com/100style/). Credit the authors and preserve [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the adaptation notice in the credits. The game also draws street signs, marks and building details from code.
* `tools/assets.json` pins the runtime and lists the optional files separately. Retain the project credits and check permissions before distributing **any** build, including a build produced using the local restoration tool.
