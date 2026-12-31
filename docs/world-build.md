# Checking and rebuilding the Manhattan world

## Check a downloaded checkout

From the directory containing `tools/`, `data/`, `city/` and `districts/`, run these with 64-bit Node.js 24. Neither command writes files, loads application scripts, starts a server or contacts a service. No package installation or raw survey files are needed.

```sh
node tools/world.cjs check
node tools/world.cjs plan
```

`check` is the default. It confirms module presence and exact load order, verifies all offsets, inflates and parses each tile, compares the packed district rows to the buildings, and checks the atlas and driving graph. Reference counts for this revision are 442 ordered modules, 2,959 tiles, 45,167 buildings, 13,436 packed rows and 15,287 driving links. The data checks compare decoded content so gzip settings can vary. The station list in `city.json.docks` is outside the reference comparison. Artwork, script contents and running gameplay need separate tests.

`plan` reports missing intermediate inputs and the rebuild sequence. Missing build inputs are expected in a runtime checkout. If a downloaded world fails verification, first restore a matching set of data and scripts from the same release. To inspect a different checkout, append `--root "/path/to/checkout"`.

## Prepare a full rebuild

The remaining steps require the full build tools and compatible data. Use a **disposable, unserved copy** with `build.cjs`, `sources/`, `parts/`, the project's Three.js build and the game files. Create `data/` if absent. Stop on errors or incomplete inputs. Many survey scripts replace files in place and can leave mismatched packs if interrupted.

Use only inputs you may process. Keep original snapshots, source versions and acquisition dates separately. Live services can change. Rebuilding an exact historical revision requires matching snapshots and authored overlays.

## 1. Supply the source inputs

- `sources/shore.json.gz` has no dedicated writer. Gzip a UTF-8 JSON array of NYC borough boundary records from [NYC DCP, Borough Boundaries excluding water](https://data.cityofnewyork.us/d/gthc-hcne). The cached geometry matches the November 2, 2026 row revision. The separate water-inclusive series `wh2p-dxnf` is used for road and park searches. Preserve string `borocode`, `boroname` and WGS84 `the_geom` MultiPolygons. The reference array is ordered Brooklyn, Queens, Manhattan, Bronx (3, 4, 1, 2). `data/shore.json` is a different, projected output.
- Supply the authored `sources/<name>-ids.json` BIN lists for `manhattanville`, `christopherStreet`, `eastRiverSouth`, `garment`, `westBroadway`, `chelseaWest` plus `gramercy-trees.json` and `island-trees.json` under `sources/`. Missing files can silently remove districts or plantings. No general generator chooses these records.
- Retain authored overlays in the code, including fitted dock geometry in `sources/docks.cjs`, district geometry, crossing paths, footways and paving corrections. `node sources/docks.cjs rebuild` uses live data and rewrites its own source. Skip it for a replay.

If supplied with the complete matching cache, skip these **network** commands. Otherwise obtain approved snapshots in these formats or run the matching importers in order. Some reuse existing files, some overwrite them, and `sample` and `borough` may log failures without a failing exit status.

```sh
node sources/sample.cjs
node sources/borough.cjs
node sources/tiers.cjs
node sources/roads.cjs fetch
node sources/parks.cjs fetch
node sources/parks.cjs cover
node sources/terrain.cjs fetch
node sources/trees.cjs
node sources/forestry.cjs
node sources/furniture.cjs fetch
node sources/markings.cjs fetch
node sources/blades.cjs --refresh
node sources/addresses-nyc.cjs --refresh
node sources/traffic-taxis.cjs --fetch
node sources/curb-signs.cjs fetch
```

Check `sources/{lpc,foot,street}.json`, `mn-{bldg,lpc,nta,street,tax}.json.gz`, `forestry.json.gz`, `taxi-bays.json.gz` and the `tiers/`, `roads/`, `parks/` (including `cover.bin.gz`), `terrain/`, `trees/`, `furniture/`, `markings/` and `address-points/` caches under `sources/`. The 2015 tree inventory and forestry overlay serve different stages.

## 2. Build the block, ground and detail layers

`build.cjs` only creates the first 21 Greene Street buildings. It reads `data/raw.json` with arrays `a` (landmarks) and `c` (footprints). There is no dedicated writer. If missing, this reduced input gives the same 21 buildings on the reference samples. The explicit BIN is the Broome Street corner.

```sh
node -e "const a=require('./sources/lpc.json').filter(o=>o.des_addres?.includes('Greene Street')||o.bin==='1007298'), c=require('./sources/foot.json').filter(t=>a.some(o=>o.bin===t.bin)); require('node:fs').writeFileSync('data/raw.json',JSON.stringify({a,c}),{flag:'wx'})"
```

```sh
node build.cjs
node sources/addresses.cjs
node sources/soho.cjs
node sources/buildings.cjs
node sources/surfaces.cjs
node sources/furniture.cjs build
node sources/details.cjs
node sources/relief.cjs
node sources/horizon.cjs
node sources/horizon-waterfront.cjs
node sources/horizon-waterfront.cjs --install
node sources/horizon-low.cjs
```

`addresses` emits the optional `greene.json` inspection file. `soho` imports its tables directly. The next stages write `blocks`, `ground` and `details` as paired `.pak` and `-index.json` files plus `streets.json`, `skyline.json`, `shore.json` and `relief.bin`. Details incorporates furniture, markings, vehicle paths, people and amenities.

The three horizon tools can fetch missing inputs under `sources/horizon/`, `horizon-waterfront/` and `horizon-low.json.gz`. Rebuilding the base `horizon.json` removes the waterfront overlay. Generate its patch before installing, since `--install` uses an existing patch if present. The low-rise stage also needs `horizon-waterfront/east.json.gz`.

## 3. Assemble the world without changing the loaded module set

Use a trusted full source tree with the intermediate packs, their indexes, the SoHo, street and shore outputs, the six ID lists, the building footprint cache and both horizon caches. Run these from its root.

```sh
node tools/world.cjs rehearse
node tools/world.cjs build --out world-candidate
```

`rehearse` builds all four files in memory and checks their decoded records against this revision. `build` performs the same checks, then creates a **new** directory. It refuses existing folders and locations under the checkout’s `play/` or `data/`. These two commands load the local projection and low-rise horizon helpers. They do not run acquisition scripts. The assembled station list is empty by design.

After review, place `world.pak`, `world-index.json`, `city-rows.bin` and `city.json` in the scratch tree’s `data/` together. Neither command installs them. For a clean scratch tree with no previous copies, this command refuses to overwrite any existing file.

```sh
node -e "const fs=require('node:fs'); for(const f of ['world.pak','world-index.json','city-rows.bin','city.json']) fs.copyFileSync('world-candidate/'+f,'data/'+f,fs.constants.COPYFILE_EXCL)"
```

The order in `tools/world.cjs` keeps startup and separately installed modules out of the survey. BIN 1016130 stays in the packed rows while its bookshop owns the active site. Two Brooklyn approach kiosks keep their authored polygons. Update the order and ownership rules deliberately if adding modules. The legacy `sources/compile.cjs` scans directories and changes that order. Even `--admit=` only preserves membership, and `--verify` runs after preliminary writes.

If you intentionally refresh data, `--structural` on `check`, `rehearse` or `build` reports changed fingerprints while permitting content differences. Structural checks and the ordered module list remain enforced. Review each changed layer and its downstream dependencies before updating reference hashes.

## 4. Build search, routing and the street simulation

```sh
node sources/atlas.cjs
node sources/areas.cjs
node sources/directions.cjs
node sources/directions.cjs --check
node sources/signs.cjs
node sources/portals.cjs
node sources/bus-routes.cjs
node sources/busstops.cjs
node sources/avenue-lanes.cjs --write
node sources/ramp-fit.cjs --write
node sources/inlets.cjs
node sources/sidewalkGrates.cjs
node sources/driveways.cjs
node sources/curb-signs.cjs build
node sources/curbFleet.cjs --write
node sources/curbFleet.cjs --night --write
node sources/wearing.cjs
node sources/courtyards.cjs
```

**Live queries** occur in `signs`, `bus-routes`, `busstops`, `inlets`, `sidewalkGrates`, `driveways`, `wearing` and `courtyards`. For offline use, supply matching approved binary outputs for those stages. Even `--check` on the grates and driveways queries live sources. `portals` produces both `doorbank.bin` and `portals.bin` tied to `signs.bin`. `--reference` is a separate baseline. Rebuild directions after changing road geometry, Central Park crossings or bridge decks.

## 5. Build the visual layers

```sh
node sources/skyline.cjs
node sources/airmap.cjs
node sources/radiance.cjs
node sources/lampfield.cjs
node sources/canopy.cjs
node sources/tree-season.cjs
node sources/play-trees.cjs --write
```

`skyline` writes `silhouette.bin`. `airmap` also writes `sun.bin`. Check its log for deferred landmarks. Further layers below require additional sources, network access or rendering tools. Use matching approved outputs when an importer is unavailable.

| Layer | Additional requirements and commands in order |
| --- | --- |
| Tree measurements | Python 3.12 with NumPy, Pillow and lazrs 0.9.0, Node on PATH. Run `node sources/tree-care.cjs --survey --write`, `python sources/plant-height.py --survey --write`, `python sources/crown-profile.py --survey --write`, then `python sources/plant-height.py --survey --extend --write`. These depend on the exact canopy layout. |
| Rooftops | Install `jpeg-js`. Run `node sources/roof-color.cjs --all`, `node sources/roof-detail.cjs --pilot`, `node sources/roof-swatches.cjs --write`. The pilot refuses an existing file unless explicitly given `--replace`. |
| Lighting | Run `node sources/skylight.cjs`, `node sources/cloudlight.cjs`, then `node sources/irradiance.cjs`. The last needs Playwright and an installed Chrome with WebGL. |
| Aerial ground images | With `@napi-rs/canvas` and `sharp`, run `node sources/birdseye.cjs`. |

Run `node tools/world.cjs check` again after regeneration. With the full project QA tools, also run `node qa/assemble.cjs` after portals and `node sources/directions.cjs --check`. Compare the result against a known-good copy before switching servers. The map chain does not create the shader capture bank, character source models, UI imagery, recordings or voice manifests. Some have separate importers, others need supplied or replacement assets. A source-only checkout cannot currently produce an identical complete game on its own.
