# People and vehicles

Run commands at the game root. Keep original figures, work files and source recordings outside the checkout. The browser only needs the finished assets selected for a build. The development environment uses Node 24, `sharp@0.35.6` and `pngjs@7.0.0` for optional image builds.

## Optional driver and bike portrait

The Patch game uses these three inputs with Blendi’s permission. The source checkout uses its own procedural player. Nocturne remains under its [Patch licence](https://patch.gg/terms). Its Boulevard figure was modeled from a project fashion study using [Meshy 7.5 through fal](https://fal.ai/models/meshy/v7.5/image-to-3d), then fitted and rigged by the project. The cycling portrait uses a fitted portion of that same figure. [Meshy’s usage guidance](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) and [fal’s terms](https://fal.ai/legal/terms-of-service) apply to the original generation. For your own build you need rights to the underlying artwork and production inputs.

| Path | What it adds | When disabled |
| --- | --- | --- |
| `data/tourerDriver.bin` | The original Nocturne control figure and its movements | The procedural Manhattan player takes its place. Walking, jumping and animated boarding still work. |
| `data/tourerWardrobe.bin` | Detailed clothing, face and taxi outfit for the player | With the driver enabled, the simpler suited figure remains. |
| `data/cycle-head.bin` | The fitted rider's facial mesh | The external cycling view uses its modeled head and helmet. |

**Try it without the private files.** From the source folder run `node server.cjs 8876` and open [Greene Street](http://127.0.0.1:8876/#1). Press C on foot to see the player, Space to jump and V to enter the car. The source version builds a new figure in `city/tourerDriver.js`. The `cityLocalPlayer` function constructs the mesh, joints and six motion loops at startup. It does not read a private model or recorded motion file. The existing hand, foot, door and seat controllers work with this skeleton. The private driver flags refer to the original files only.

The [local build tool](../MISSING_ASSETS.md#rebuild-with-authorized-local-assets) sets `window.CityAssets` before the game scripts start. It accepts only the exact binary revisions in `tools/assets.json`. The wardrobe requires the matching driver. The cycle portrait can load on its own.

**Run the commands below in a private scratch copy.** After building the figures, place the binaries in the `data/` subfolder of your local asset directory. Keep the code, compiled figures and third-party inputs under their respective terms.

Use a trusted, authorized Nocturne tree. The matching revision names the [Patch licence](https://patch.gg/terms) in `LICENSE`. Confirm the maker's permission for off-platform reuse and check third-party assets separately. The compiler executes this tree's JavaScript. With Node and the game's `three.js`, this builds only the simpler figure and its six procedural movement loops.

```sh
node sources/tourerDriver.cjs --control-only "/path/to/nocturne"
```

Required under that root are `city/packed.js` and `people/{form,portrait,tailor,gait,stride,cast}.js`. No Mixamo clips or original Nocturne recording modules are required. If this matching source revision or permission to reuse it is unavailable, use the procedural player. It needs no separate inputs.

The detailed build also needs `people/martingale.js`, `people/satinNormals.js` and the private production figure `people/boulevard.glb`. There is no public asset identifier for that exact rig. It has 37 joints and two embedded JPEG maps. A generic model needs retargeting and a matching vertex, UV and material layout. With permission for the figure and its derivatives, run the following to write both driver files.

```sh
node sources/tourerDriver.cjs "/path/to/nocturne"
```

For the bike portrait, the only private input is `data/tourerWardrobe.bin` in the scratch copy. If you already have an authorized copy of that file, skip both driver commands. Install Sharp before compiling the portrait.

```sh
npm install --no-save --package-lock=false sharp@0.35.6
node sources/cyclePortrait.cjs
node sources/cyclePortrait.cjs --check
```

Copy the finished files you want to `../my-assets/data/`. Back in the clean source folder, check and build just the control figure as follows.

```sh
node tools/assets.cjs status "../my-assets" --only tourerDriver.bin
node tools/assets.cjs build "../my-driver-game" "../my-assets" --only tourerDriver.bin
```

For the fitted figure, use `--only tourerDriver.bin,tourerWardrobe.bin` in both commands. For the portrait alone, use `--only cycle-head.bin`. Choose a new destination for each build.

## Pedestrians and traffic

The game constructs pedestrians, passengers, vendors, hands, sports players and vehicle bodies in JavaScript. Neither the fitted driver nor external vehicle models are required. The traffic lanes, parked positions and transport networks use separate map data.

### Check the included pedestrian assets

The three source builders work independently of the optional private driver. Start with these offline commands. They require only Node and list the inputs.

```sh
node sources/walkerTexture.cjs --list
node sources/walkerGait.cjs --list
node sources/headTone.cjs --list
```

Use a scratch copy of this checkout. For the two image checks, install `sharp` and `pngjs` if needed with `npm install --no-save --package-lock=false sharp@0.35.6 pngjs@7.0.0` in that copy. The motion and relief checks work without npm. Put the four BVH files, `base.obj` and optionally the original MakeHuman ZIP in an external folder. Do not extract the ZIP. The face check reads the included game image.

```sh
node sources/walkerTexture.cjs --verify
node sources/walkerGait.cjs --input="../people-inputs" --verify
node sources/headTone.cjs --input="../people-inputs" --relief --verify
node sources/headTone.cjs --input="../people-inputs" --verify
```

With permission to use the linked public inputs, `--fetch` can replace `--input="../people-inputs"` for motion or skin. It uses `curl`, does not require a signed-in browser and keeps downloads in memory. For example `node sources/walkerGait.cjs --fetch --verify Neutral` checks one motion. The skin check requests only the mesh, ZIP directory and image ranges it needs. If a site stops accepting ranges or changes the links, use the local files. If a check fails, retain the installed data until you identify the difference.

### Faces and skin

The file `data/street-faces.webp` is a 1254 × 1254 sheet of 16 fictional, generated adult portraits. Pedestrians and vehicle occupants use it. Without the sheet they retain procedural features. The check compares 16 sets of samples to `faceSwatches`. It cannot recreate the original artwork or establish ownership. To use a cleared image, move the previous WebP aside in the scratch copy. Supply an opaque RGB sheet in the same 4 × 4 layout and update each `faceRegister` row in `parts/walkers.js` with pixels in the order `[leftX,rightX,leftY,rightY,noseX,noseY,lipX,lipY]`. Run `node sources/walkerTexture.cjs "/path/to/faces.png"`. Copy the printed samples into `faceSwatches`.

The `?basePortrait` study uses `data/head-tone.webp`. The standard rig also contains the sampled `orbitDepth` table. Both use the [MakeHuman base mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj). The sheet uses 16 CC0 entries from the [MakeHuman system pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html). The converter fits facial relief to 29 rings and samples the materials into a WebP. To print the ring table omit `--verify` from the relief check. To encode a new atlas move the old one aside in the scratch copy and omit `--verify` from the full skin check. Neither image converter replaces an existing file.

### Walking motion

Keep the attribution to **The 100STYLE Dataset – Ian Mason** in source and credits. The four tables adapt [100STYLE](https://www.ianxmason.com/100style/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The compiler aligns heel strikes, mirrors and averages strides and fits periodic curves. No capture files load at runtime. To regenerate, omit `--verify` and copy the printed arrays into `strideLibrary` in the order Neutral, Rushed, HandsInPockets and Jog. The IDs and frame intervals are in `sources/walkerGait.cjs`. Jog uses `Neutral_FR.bvh`.

### Reference digests

These readings on 25 December 2026 reproduced the four motion tables, 29 head rings and encoded skin sheet. The skin fingerprint hashes the JSON array of `[ZIP member name, uncompressed SHA-256]` pairs in converter order. It covers the 16 selected images. The original acquisition dates are unknown.

| Input | SHA-256 |
| --- | --- |
| `Neutral_FW.bvh` | `2f28800baa299547c42c257d1c926172542a1e69b46a3d3e6aa0aded0e9b40f6` |
| `Rushed_FW.bvh` | `c6fd20797c3d75afd99ea9c8588ac89d722912083703ef778012d0c7e1a91758` |
| `HandsInPockets_FW.bvh` | `3847a48fb088f846643608eebceb7999c92347d0bb09c07cc8a556f819d341da` |
| `Neutral_FR.bvh` | `f46ca526027a3654c8939a0123413f6008906fb32125d5e885eafcaa830831cb` |
| `base.obj` | `8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c` |
| Skin fingerprint | `fbfcc1b916876228bad05a9c67df351163bf55240f71ec27c39f5ea55a2d4f8f` |
