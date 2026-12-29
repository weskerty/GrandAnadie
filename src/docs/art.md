# Restoring Manhattan’s art

The MIT licence covers original Manhattan code and project-owned art. Third-party artworks and data have separate terms. The source game already contains the images it needs. The unused Ellis Island and astronomy sheets are absent. The Empire State Building gallery uses original diagrams. Keep a record of the author, source, revision, rights statement, changes, output hash and required credit for each asset.

## Start with the streets and sky

Use Node 24. The included [materials builder](../sources/materials.cjs) recreates **18 files** from 13 [Poly Haven assets](https://polyhaven.com/license), the project renderer and the game’s daylight map. The [repaint tool](../sources/repaint.cjs) recreates the two West Fourth sheets and the Rockefeller lettering without external artwork. The two tools use the [same checks](../sources/artwork.cjs). `--list` needs no packages and makes no network requests. It shows the names and expected digests. `--verify` renders in memory and compares every byte with both the manifest and the installed images. It writes no output files. Use `--output=../new-art-folder` instead to review a fresh set outside the checkout.

```sh
node sources/materials.cjs --list
node sources/repaint.cjs --list
node sources/repaint.cjs --verify --only=court,ball
node sources/repaint.cjs --verify --only=letters
node sources/materials.cjs --input=../polyhaven --verify --only=greene,bark
node sources/materials.cjs --input=../polyhaven --verify
```

Install only the dependencies required for the selected task, in a parent directory of a scratch checkout. The review used `@napi-rs/canvas@0.1.100`, `sharp@0.35.6` and `playwright@1.62.1`. Install Chrome and make FFmpeg available on the command line for the applicable tasks. The source game itself needs none of these build tools.

* For offline work, put the original files directly in `../polyhaven`, using the filenames shown by `--list`. Use the asset downloads, without resaving them. The 29 inputs are two Radiance HDR files and 27 JPEG channels.
* For an explicit online check, use `node sources/materials.cjs --online --verify`. This contacts the [Poly Haven API](https://polyhaven.com/our-api) with a descriptive user agent, verifies each requested file against its pinned size and SHA-256 digest, and keeps the downloaded bytes in memory. Read the API terms before using that mode. If a source changes, check the current record or use your matching archived version.
* For quick checks, select groups with `--only`. Colours are sRGB. Normals, height and occlusion are data. Font substitution, image libraries and GPU differences can change the encoded bytes. Keep the existing files for an exact build.

| Group | Files and dependencies |
| --- | --- |
| `day`, `rain` | `daylight.bin` and `cloudlight.bin` from [Kloofendal](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) at 2K and [Overcast Soil](https://polyhaven.com/a/overcast_soil_puresky) at 1K. Node only. |
| `reflection` | `irradiance.bin` from the **installed** `daylight.bin` and bundled Three.js. Run `node sources/materials.cjs --verify --only=reflection` with Playwright, Chrome, WebGL2 and float render targets. If you change a sky, install the new daylight file in a scratch checkout first, then rebuild the reflections. |
| `clinker`, `common`, `ashlar`, `mineral` | Masonry from the diffuse, OpenGL normal and AO channels of [Brick Wall 006](https://polyhaven.com/a/brick_wall_006), [Red Brick](https://polyhaven.com/a/red_brick), [Sandstone Blocks 08](https://polyhaven.com/a/sandstone_blocks_08) and [Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02). Uses Sharp. |
| `asphalt`, `grass`, `parquet` | Diffuse and normal pairs. Requires FFmpeg with libwebp. |
| `greene` | Four JPEGs with `@napi-rs/canvas`. |
| `bark` | Two species and four tiles with Sharp. |

The outdoor moon and stars in `city/daylight.js` are procedural. The star photograph below is for the planetarium. `main.js` can use a simple sky when the daylight bytes are absent. Surface detail is the most visible loss at walking height.

**Manual material recipes** have no complete builder here. Preserve channel order, dimensions and colour space. Diffuse is sRGB. Treat normal, height and occlusion as data.

* [asphalt_04](https://polyhaven.com/a/asphalt_04) and [grass_ground](https://polyhaven.com/a/grass_ground) → `city-pave-asphalt-diff.webp`, `city-pave-asphalt-nor_gl.webp`, `city-pave-grass-diff.webp`, `city-pave-grass-nor_gl.webp`. Use FFmpeg with libwebp. Colour is 1024² at quality 89, normals 512² at quality 94. Repeat the two examples for grass using `grass_ground` and `city-pave-grass`.
* [cobblestone_square](https://polyhaven.com/a/cobblestone_square) → `greene-street-pave.jpg` diffuse, `greene-street-normal.jpg` nor_gl, `greene-street-aoh.jpg` red AO and green roughness from the ARM file, with blue replaced by the red channel of the Displacement file. Use JPEG qualities 88, 93 and 85 respectively. [gravel_concrete](https://polyhaven.com/a/gravel_concrete) → `greene-street-slab.jpg` diffuse, JPEG quality 87. All four 1024². A pack with metalness in the blue channel will give incorrect heights. Check `parts/street.js` before substituting.
* [bark_willow_02](https://polyhaven.com/a/bark_willow_02) left and [bark_platanus](https://polyhaven.com/a/bark_platanus) right → `city-bark.webp` 1024². Place 480² diffuse tiles above the corresponding nor_gl tiles, wrapping 16 pixels of each texture around its four sides. Use Lanczos3, then WebP quality 73, effort 4 and smart chroma subsampling.
* [old_wooden_floor_02](https://polyhaven.com/a/old_wooden_floor_02) → `parquet-diff.webp` and `parquet-nor_gl.webp`, 1024², boards along U. Encode at qualities 87 and 92 respectively with compression level 6. Eco uses the colour layer.

```sh
ffmpeg -i asphalt_04_diff_1k.jpg -vf scale=1024:1024 -c:v libwebp -compression_level 6 -quality 89 data/city-pave-asphalt-diff.webp
ffmpeg -i asphalt_04_nor_gl_1k.jpg -vf scale=512:512 -c:v libwebp -compression_level 6 -quality 94 data/city-pave-asphalt-nor_gl.webp
```

## Museum rooms

The museum and exhibit commands below document **developer-only importers**. Those scripts are outside this checkout. You can reuse the included sheets directly. Regenerate in a disposable developer copy only, since some importers contact third parties and overwrite files. Check each live record against the rights information and visible title. Review changed dimensions, cropping and any source or licence differences before replacing a sheet.

Use the museums’ own rights fields. [The Met](https://www.metmuseum.org/hubs/open-access) and [Cleveland](https://www.clevelandart.org/open-access) apply CC0 to eligible images. Check `isPublicDomain` and the exact image at `https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}`, or `share_license_status` equal to `CC0` at `https://openaccess-api.clevelandart.org/api/artworks/{id}`. [Smithsonian Open Access](https://www.si.edu/openaccess/faq) also distinguishes records by rights. On 25 December 2026 the records matched 53 eligible Met objects, 61 distinct Cleveland CC0 records and 28 Smithsonian public-domain records. Several objects appear in more than one room. These were metadata comparisons. Verify image revisions again before rebuilding.

| Command | Output | Record selection |
| --- | --- | --- |
| `node sources/guggenheimPaintings.cjs` | `guggenheim-0.webp`, `guggenheim-1.webp` | Playwright + Chrome. Cleveland 136510 125249 135185 128392 115405 148297 121188 125104 135336 135480 167142 125234 126769 135173 135299 135310 128072 135382 130457 155626 95272 130391 115067 320778 128394 142792 172828 149112 143278 135420 167456 172784 in `districts/guggenheimWing.js` order. |
| `node sources/gramercyPictures.cjs` | `gramercy-pictures.webp` | Playwright + Chrome. Met 423415 12127 10466 10465 10806 10469 10470 10468. Cleveland accessions 1921.1239 1927.397 1998.168 1920.11 1920.254 1917.1335 1965.233 1922.684 1927.1984 1922.1133 1938.333 1964.160 1938.42 1946.164 1969.52 1938.45. `cells` interleaves both sets and uses direct CDNs. Verify rights separately. |
| `node sources/cloistersWorks.cjs` | `cloisters-works.webp` | Playwright + Chrome. Met 467637 467638 467639 467640 467641 467642 467653 467528 468232 468233 468230 470304 473007 471029 471030 472381 471907 470299 471220 472322 470600 471895 470309 471883 470306 471970. Each `cells` row pins an image basename and crop. |
| `node sources/metDendur.cjs` | `met-dendur.webp` | Playwright + Chrome. Met 547802, twelve views, and 543937, five views. Match all 17 `cells` filenames against primary and additional images. |
| `node sources/universityArt.cjs` | `university-art.webp` | `sharp`. Cleveland 109247 109248 156604 103366 167142 122348 124089 97141 151904 136911 93014 141639 172815 135238. |
| `node sources/studioMuseumArt.cjs` | `studio-collection.webp` | `sharp`. Smithsonian American Art Museum 12634 11777 11874 11716 11831 950 11857 1019 12219 12024 11564 26719 26718 10126 11519 11518 23639 23679 32409 23678 23652 23698 23664 23674 23683 23661 23681 23650. Cleveland 165549 171296 125236 162973. `roster` stores each `americanart.si.edu/artwork/` slug and delivery ID. The script checks “Unrestricted (Public Domain)” on the SAAM page. Verify the image itself. |

**Two manual sheets** use the Met. `met-art.webp` is a 1536² sheet. For IDs 437394 437397 437398 437878 437877 437879 435809 437880 437869 436575 436105 435839 437082 436884 436432 436453, read `primaryImageSmall` and draw into each `[left,top,width,height]` after its ID in `districts/metHall.js`, `collection`. `met-marius.webp` uses [437788, The Triumph of Marius](https://www.metmuseum.org/art/collection/search/437788) [DT9353.jpg](https://images.metmuseum.org/CRDImages/ep/web-large/DT9353.jpg) at 384×654.

## Photographs and exhibits

* `node sources/momaArt.cjs` with `sharp` builds `moma-art.webp` from eight Commons files. In atlas order by MoMA ID, [80220 Water Lilies](https://commons.wikimedia.org/wiki/File:WLA_moma_Monet_Reflections_of_Clouds_on_the_Water-Lily_Pond.jpg), [79802 The Starry Night](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_Starry_Night.jpg), [79105 Portrait of Joseph Roulin](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Bildnis_Joseph_Roulin3.jpeg), [80172 The Sleeping Gypsy](https://commons.wikimedia.org/wiki/File:La_Boh%C3%A9mienne_endormie.jpg), [78411 The Park](https://commons.wikimedia.org/wiki/File:Klimt_-_Park.jpg), [79922 Agapanthus](https://commons.wikimedia.org/wiki/File:Claude_Monet_-_Agapanthus.jpg), [79254 The Japanese Footbridge](https://commons.wikimedia.org/wiki/File:1920-22_Claude_Monet_The_Japanese_Footbridge_MOMA_NY_anagoria.JPG), [80385 White on White](https://commons.wikimedia.org/wiki/File:White_on_White_%28Malevich,_1918%29.png). **Keep this credit with the sheet and derivatives**. Claude Monet, *Water Lilies*, 1914–26, MoMA 666.1959.a–c, [Wikipedia Loves Art — MoMA, photograph by Stephen Sandoval, February 2009](https://commons.wikimedia.org/wiki/File:WLA_moma_Monet_Reflections_of_Clouds_on_the_Water-Lily_Pond.jpg), [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/). Cropped to the canvases, resized, colour-adjusted and compressed into WebP. Retain the creator, source, licence and change notice with copies and avoid added restrictions. The [file description](https://commons.wikimedia.org/w/index.php?oldid=1210945418) credits the photograph separately from the underlying painting. A single public-domain tag in API metadata misses that distinction. The other seven Commons pages describe public-domain reproductions. The script checks page markup which can change. If omitting the licensed photograph, replace its top strip with original material and change the display caption.
* **Omitted from this edition.** The full build uses `node sources/empireArchive.cjs` with Playwright + Chrome for `empire-archive.webp`. Its six plates are [Ground level](https://commons.wikimedia.org/wiki/File:Empire_State_Building_ground_floor_plan.png), [Floor 30](https://commons.wikimedia.org/wiki/File:Empire_State_Building_30th_floor_plan.png), [The framework](https://commons.wikimedia.org/wiki/File:Old_timer_structural_worker2.jpg), [Signals](https://commons.wikimedia.org/wiki/File:Worker_signaling_below.jpg), [A city icon](https://commons.wikimedia.org/wiki/File:Empire_State_Building_%28NBY_4279%29.jpg), [The skyline](https://commons.wikimedia.org/wiki/File:Empire_State_Building_NY.jpg). Commons marks *Signals* as US public domain through nonrenewal. [The source library](https://old-digitalcollections.nypl.org/items/510d47d9-a921-a3d9-e040-e00a18064a99) reports undetermined rights. [Newberry’s postcard guidance](https://www.newberry.org/collection/research-guide/curt-teich-postcard-archives-collection) also lists exceptions for photographic copyright and depicted trademarks. Resolve both records before considering the full sheet. The source edition draws its own designs in `districts/empire.js` and `districts/edition.js`.
* `node sources/victoriaPhotos.cjs` with `sharp` builds `victoria-parks.webp`. Credit Gordon Parks, Library of Congress Prints and Photographs Division, FSA/OWI black-and-white negatives. All eight records identify 1943 federal work and report no known restrictions. Digital IDs share the prefix `LC-DIG-fsa-`, followed by [8d28508](https://www.loc.gov/resource/fsa.8d28508/), [8d28510](https://www.loc.gov/resource/fsa.8d28510/), [8d28511](https://www.loc.gov/resource/fsa.8d28511/), [8d28514](https://www.loc.gov/resource/fsa.8d28514/), [8d28517](https://www.loc.gov/resource/fsa.8d28517/), [8d28520](https://www.loc.gov/resource/fsa.8d28520/), [8d28569](https://www.loc.gov/resource/fsa.8d28569/), [8d28571](https://www.loc.gov/resource/fsa.8d28571/). [The Library distinguishes federal work from other Parks material](https://wwws.loc.gov/rr/print/res/268_parks.html).
* Leave `ellis-bain.webp` out unless used. No builder or current runtime reference was found. [Bain News Service, Ellis Island, LC-DIG-ggbain-03252](https://www.loc.gov/pictures/item/2014683246/) is listed with no known publication restrictions.
* **Omitted from this edition.** The private version stores an unused astronomy sheet for a separate development module. `node sources/hayden.cjs` with `sharp` builds `hayden-space.webp`. Top, [Blue Marble 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), NASA Goddard, Reto Stöckli and Robert Simmon, `land_ocean_ice_cloud_2048.jpg`. Below, [USGS Astrogeology / NASA Ames MDIM 2.1](https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m), `mars_viking_mdim21_clrmosaic_global_1024.jpg`, and [NASA/Goddard SVS 4851, Ernie Wright](https://svs.gsfc.nasa.gov/4851/), `starmap_2020_4k_print.jpg` resized by the service to 1024×512. The [deep star map credits](https://science.nasa.gov/svs/deep-star-maps-2020/) include Hipparcos-2, Tycho-2, Gaia DR2 (Gaia team/ESA), Yale Bright Star Catalog, UCAC3 and XHIP. Keep the source credits. Check third-party exceptions and avoid implied endorsement. See [NASA media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/) and [USGS credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits).

## Shops, flags and lettering

The five shop and screen sheets were made with image generation for this project. No exact master or deterministic builder is listed. Use new, cleared illustrations or leave those slots empty. Keep all canvases 1536×1024 with three columns in reading order. `parts/materials.js` and `districts/times.js` supply framing and text.

| File | Cell size and order |
| --- | --- |
| `times-campaigns.webp` | 512², portrait, perfume, runner, watch, burger, sneaker. Original WebP quality 87. |
| `cafe-counter.webp` | 512², latte, croissants, tacos, bagel, salad, juice |
| `boutique.webp` | 512², mountains, expedition wear, sunglasses, bag, tailoring, dress |
| `market-leaves.webp` | 512² with alpha and 4 px inset, peonies, blue and white stems, sunflowers, fern, privet, ivy |
| `retail-walls.webp` | 512×256, espresso, bakery, pizza, bistro, sushi, bar, market, pharmacy, clothing, sandwich, lobby, florist |

The source edition builds `unflags.webp` from 195 icons from [flag-icons v7.9.0](https://github.com/lipis/flag-icons/tree/v7.9.0/flags/4x3) and a new navy and amber textile. Keep the [upstream MIT notice](https://github.com/lipis/flag-icons/blob/v7.9.0/LICENSE) with the icons and their derivatives. The hall uses an original brass skyline relief. The UN flag icon and polar emblem artwork in the private game are replaced. [UN emblem guidance](https://www.un.org/en/model-united-nations/economic-and-social-council) and rules on individual national symbols are separate from the SVG licence.

To reproduce the atlas, use a private workspace with Node 24 and `sharp@0.35.6`. Obtain the [original 7.9.0 package](https://registry.npmjs.org/flag-icons/-/flag-icons-7.9.0.tgz) separately. A package manager can retrieve it with `npm pack flag-icons@7.9.0 --ignore-scripts`. Keep the package outside the source folder. The offline script verifies the archive, reads only the national SVGs, adds 5 px margins to 96×64 designs and arranges a 14×14 sheet. It rejects a changed package and existing destinations.

```sh
node sources/flags.cjs --list
node sources/flags.cjs "../flag-icons-7.9.0.tgz" "../flags-review.webp"
```

The layout uses an approximate English order for the 193 members followed by the two observer states. See the [UN overview](https://www.un.org/en/model-united-nations/un-glance). Slot 196 uses the original decorative fabric. Rasterizer versions may affect the resulting bytes. Compare the digest against `tools/assets.json` under `game`. The separate `reference` entry is for the original private version.

`node sources/repaint.cjs --verify` rebuilds `west-4-court.webp` and `west-4-ball.webp` from the original paths, seeded paint and textures. It also regenerates `rockefeller-letters.png` from the bundled sign painter with headless Chrome and FFmpeg. Inspect any font substitutions. Font files are not included.

## Rebuild maps and views last

### Rebuild the distant map

The eight `aerial-0.webp` through `aerial-7.webp` panels are drawn from game geometry and separate city records. They supply the far view over Manhattan. The minimap has its own vector renderer. You can play and build with the included panels offline. This section is for rebuilding the images themselves.

The source renderer reads `data/world.pak` in place. It uses 44,837 building rows, 141,814 tree records, 58,400 road paint entries, 16,021 traffic records and 13,332 simulated parked vehicle positions. These are the records used by this layer. Other meshes and moving vehicles are separate. The tool also reads five pavement surveys, seven park layers, a [dry shoreline](https://data.cityofnewyork.us/d/gthc-hcne) and [rail lines](https://data.cityofnewyork.us/d/anc7-97cy). The [water-inclusive boundary](https://data.cityofnewyork.us/d/wh2p-dxnf) constrains data acquisition. Keep the relevant city and DOT notices and review the underlying terms in [the city guide](city.md).

```sh
node sources/overview.cjs --list
node sources/overview.cjs --input="../map-inputs" --verify
node sources/overview.cjs --input="../map-inputs" --output="../my-distant-map"
```

* `--list` reports the dataset IDs, filenames and expected measurements from [panelSources.json](../sources/panelSources.json). The survey hashes cover the normalized contents used to draw, excluding container metadata and original gzip settings. The map recipe and deck cuts assume the current `city/birdseye.js` grid.
* With permission to acquire the source material, run `node sources/overview.cjs --fetch="../map-inputs"` **once** for a fresh external directory. This explicitly contacts NYC Open Data. It writes `shore.json.gz`, `rail.json.gz`, `roads/` and `parks/`. Keep the entire directory outside the repo and the game. An existing collection with the original roads, parks and shoreline can use `--live-rail` in place of a saved rail file on any `--input` command. Other `--input` commands are offline.
* Rendering requires Node 24 with `@napi-rs/canvas` and `sharp` available. The reviewed game used 0.1.100 and 0.35.6 respectively. In a scratch copy install the build dependencies in the parent folder of the game. `--verify` checks the input revisions and all eight output images without writing any files. A new city survey or encoder may differ.
* `--output` requires a new external folder. It produces eight images and an input record. Review the colors, shoreline, shadows and seams between panels, then copy only approved images to the `data/` folder of a separate working copy. Retain the corresponding metadata with your build records.

The December 25, 2026 input record has 66 active turf features. An earlier set with 67 features changes panels 2 and 5. If `--verify` names `parks/turf.json.gz`, check the revision before changing the renderer. Treat future survey changes as a new edition and keep the original installed panels for exact reproduction.

The original private version used `sources/birdseye.cjs` in the development tree with earlier block and detail archives. Keep the earlier panels with that matched version if you need exact bytes.

### Developer reflection tools

**Local captures** require the corresponding scene, reviewed art, fonts, working WebGL, Chrome and Playwright. Keep previous captures out of the source scene. Run `node server.cjs 8872` in a separate shell from the same game root, then run one command at a time. The tools use `qa/probe.cjs` and the matching loopback port.

| Run | Output |
| --- | --- |
| `node qa/landmarkLetters.cjs --write` | `rockefeller-letters.png` and `sources/rockefeller-letters.json`, requires FFmpeg. Check with `node qa/landmarkLetters.cjs --pixels --both` for normal and fallback paths. |
| `node sources/reflections.cjs` | `greene-0.webp`, `greene-1.webp`. The bottom row comes first. |
| `node qa/appleProbe.cjs --write` | `apple-fifth.webp` |
| `node qa/vanderbiltProbe.cjs --write` | `summit-skyline.webp` |
| `node qa/unionReflections.cjs --write` | `union-reflections.webp` |
| `node qa/photoViews.cjs` | `photo-views.webp`, 30 album views at 1440×864 total. Check the exit code. A failed inspection can write `qa/album-check.webp` while leaving an old runtime sheet intact. |

### Remake the menu and photo album

The six new menu pictures and the album in this source edition come from **this game's renderer** with all 33 optional assets absent. To check which camera presets are used, run `node sources/views.cjs --list`. The album follows the 30 camera and time-of-day challenges in `city/photo.js`. The menu uses three street-level views and three custom aerial positions. These are new renders. The historic private photos of the game have different framing and their exact settings are unknown.

Use a clean local copy with the default graphics and all original source files. Start `node server.cjs 8876` in one terminal. Rendering requires a WebGL 2 desktop with hardware acceleration, Node 24, Playwright (tested with 1.62.1) and Chrome. Keep these build dependencies outside the checkout. For instance, put the source edition in a scratch folder and install `playwright@1.62.1` in its parent so Node can find it. Running the game or listing the presets needs no Playwright.

From the source folder in a second terminal choose the relevant command.

```sh
node sources/views.cjs --check --group=menu
node sources/views.cjs --check --group=album
node sources/views.cjs --output="../my-source-views"
```

The renderer opens a separate headless browser. Requests are limited to the local game. Change the port with `--port=8876` if needed. `--check` builds images in memory and checks that the city and cameras load. `--output` requires a **new** folder outside the source tree. Use `--group=menu` for six 1664×936 WebP files, `--group=album` for one 1440×864 sheet, or omit the group for both. Individual album frames are never saved. A combined run may take several minutes.

Review the result, including any storefronts, signage, artwork and people depicted. Only copy approved replacements into the `data/` folder of a separate working copy. Refresh credits and the inventory for an intended release. Rendering again can change pedestrians, clouds, traffic, light, reflections and encoded bytes. Use the checked-in files to reproduce the packaged edition. The reflection recipes in the table above still require developer tools.
