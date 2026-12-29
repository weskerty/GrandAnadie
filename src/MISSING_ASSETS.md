# Missing assets and local builds

## What the Patch build adds

Since version 1.0.1, [Manhattan on Patch](https://patch.gg/play/blendi/manhattan) uses 33 additional files. The Git checkout omits them. Version 1.0.0 used 25 audio and timing files. These eight inputs restore the full character and street recordings. Paths below are relative to an authorized input folder outside Git.

| Private input | Role in the finished game | Source and rebuild |
| --- | --- | --- |
| `data/tourerDriver.bin` | Nocturne control rig and six movement cycles | [Driver compiler](docs/people.md#optional-driver-and-bike-portrait) |
| `data/tourerWardrobe.bin` | Fitted Boulevard figure, textures and the basis for the taxi outfit | [Production figure](docs/people.md#optional-driver-and-bike-portrait) |
| `data/cycle-head.bin` | Cyclist’s fitted head and face in third person | [Cyclist compiler](docs/people.md#optional-driver-and-bike-portrait) |
| `data/footwork.ogg` | 44 shoe contacts | [Sonniss rebuild](docs/audio.md#footsteps-city-streets-engines-and-collisions) |
| `data/streetscape.ogg` | 14 street and ambient cues | [Sonniss rebuild](docs/audio.md#footsteps-city-streets-engines-and-collisions) |
| `data/powertrain.ogg` | 20 engine and exhaust cues | [Sonniss rebuild](docs/audio.md#footsteps-city-streets-engines-and-collisions) |
| `data/coachwork.ogg` | 26 mechanical, door and impact cues | [Sonniss rebuild](docs/audio.md#footsteps-city-streets-engines-and-collisions) |
| `data/soundstage.json` | Timings and mix levels for those 104 cues | [Cue sheet assembly](docs/audio.md#footsteps-city-streets-engines-and-collisions) |

For an exact build, supply these and the other 25 files listed under `optional` in [tools/assets.json](tools/assets.json). From the repository root, run

```sh
node tools/web.cjs ../Manhattan-Full --full-game ../authorized
```

Only the finished game in `../Manhattan-Full/dist/` is for hosting. The exporter combines these eight inputs into the game's `data/street-life.bin`. The client reads that file during play. Packaging does not prevent extraction or confer reuse rights. Keep the raw recordings, private models, prepared inputs, built game files and build report out of Git. The `--sound` option alone leaves the fitted character and these recorded layers out. The `--reference` comparison below is for a separate development edition.

**You can play the source edition without finding any files.** Start in the folder containing `server.cjs`. Use Node.js 24 and a desktop browser with WebGL 2. Run `node server.cjs 8876`, then open [Manhattan](http://127.0.0.1:8876/). The included map and city blocks work offline. No npm install, API key or sign-in is needed to play.

This guide is for the **source edition**. The full development project has more material. The local preview includes private assets and is unsuitable as a source archive. Some files are held back because their terms limit reuse. Others are separate because their origins, ownership or masters still need checking. Being left out does not imply that an asset can be distributed in a finished game.

## What changes

| Group | When absent | How to restore or replace it |
| --- | --- | --- |
| Four recorded effects banks and `soundstage.json` | Procedural footsteps, engine, horn and collisions remain. Part of the street ambience is gone. | The [audio guide](docs/audio.md) lists the original Sonniss editions and an offline verifier for 70 source recordings. Use your own licensed copies. Review the [applicable bundle terms](https://sonniss.com/gdc-bundle-license/) before sharing a build. |
| Title track and menu buttons | Menu clicks are synthesized and there is no title music. The two recordings work independently. | Supply the original project recordings if authorized, or your own compatible `crossing-canal.ogg` and `ticket-press.ogg`. The six sound regions are defined in `city/home.js`. |
| Eight individual effects | The ferry, rain, commuter train, bell, hydrant, skates and two court activities lose their recorded accents. | Use the individual Ogg filenames and playback rules in [Audio](docs/audio.md). |
| Seven voice recordings and five cue sheets | The taxi, deliveries, vendors, tours and J train still run without the recorded lines. | Supply complete voice and cue pairs. Keep the event keys and time the subtitles to the replacement performances. See [Audio](docs/audio.md). |
| Three instrument recordings | Some venue performances are silent. | The [instrument builders](docs/audio.md#instruments) use specific CC0 libraries. Review performances and arrangements separately. |
| Three driver and bike files | The procedural Manhattan player can walk, run, jump and climb into the car. Press C on foot to see the player. Cockpit controls and bike riding remain. | [People and vehicles](docs/people.md) covers the simpler driver, fitted wardrobe and cycle portrait. The original control rig can be rebuilt with an authorized Nocturne tree. The fitted look also needs a private original model. Mixamo downloads cannot replace that model. |

These are **33 optional files**. `tools/assets.json` lists every path under `optional`, its size and SHA-256, and the structure of the JSON cue sheets. `node tools/assets.cjs status` prints missing names. The status check does not download or upload anything.

## Check the repository and the game separately

Keep the 33 original add-ons outside the checkout. For a game you intend to share, start with the source edition and add only the files you can distribute in that format. A web build may let someone request each file directly. A licence for a synchronized effect in a finished game might not cover that delivery.

| Optional group | Before including it in a game |
| --- | --- |
| 5 Sonniss files | Check the [terms at acquisition](https://sonniss.com/gdc-bundle-license/previous-versions/), including how the Ogg banks and cue sheet would be delivered. Use the procedural effects if permission is uncertain. |
| 3 sample banks | Verify the [CC0 sources](docs/audio.md#instruments) and the separate performance and composition rights. |
| 17 project recordings and 5 voice sheets | Check the commissioning account and applicable agreement, spoken lines, voice permissions, music, inputs and generation history. Store receipts privately. See [the recording list](docs/audio.md#audio-made-for-this-project). |
| 3 Nocturne binaries | Check the [maker’s permission](https://patch.gg/terms) and, for the detailed wardrobe or bike portrait, the original figure and texture licences. No Mixamo animations are required for this build. |

For each candidate run `node tools/assets.cjs review <filename> --json`. Check the source of any replacement separately. Review the [installed data and code credits](ASSET_NOTICES.json) even with all 33 absent. The full reference edition has additional source and artwork differences and needs its own review.

## Rebuild with authorized local assets

1. Work in a separate private directory for raw assets. If a provider requires an account or agreement, the person controlling the account should obtain access and review the terms. Leave sign-in details and the original archives out of the project.
2. Use the guides above in a disposable working copy. Some generators write into its `data/` folder. Keep a backup of any existing work before running them.
3. Place just the finished optional files in a separate folder. For example, put `ticket-press.ogg` at `../my-assets/data/ticket-press.ogg`. Pass the folder **above** `data/` to the tool.
4. Run the commands below from the unmodified source edition. Choose a fresh sibling directory for the output.

```sh
node tools/world.cjs check
node tools/assets.cjs status "../my-assets"
node tools/assets.cjs build "../my-local-game" "../my-assets"
cd ../my-local-game
node server.cjs 8877
```

Open [the local build](http://127.0.0.1:8877/). This leaves [the original source edition](http://127.0.0.1:8876/) available for comparison. Choose a free port if either is occupied. The output gets its own `edition.js`. Editing flags in the original checkout does not install any files.

### Choose exactly what goes in a build

An ordinary build looks for **all** known optional files in the input folder. If you have permission to include only some, add `--only`. Pass one comma-separated list with no spaces. For example, these commands use only the menu button sounds and bike bell, even if that directory also holds every voice, driver and instrument file.

```sh
node tools/assets.cjs status "../my-assets" --only ticket-press.ogg,cycle-bell.ogg --json
node tools/assets.cjs build "../two-effects" "../my-assets" --only ticket-press.ogg,cycle-bell.ogg
```

List each required companion explicitly. For one taxi voice, select `--only fare-voice-m.ogg,fare-voice.json`. Use `explain` to look up the requirements. If a requested file is missing, unusable or lacks its companion, the tool stops before writing the build. You can use `--local-audio` with `--only`. Neither switch applies to `--reference`.

The ordinary builder puts `BUILD_ASSETS.json` next to `server.cjs`. This local report includes the data files actually installed, their digests, source notices and which inputs need further review. It records no local source paths. Supply any additional credits for your own material. The game server does not serve the report. Keep it with the build for review.

**Different recordings.** Exact versions are the default. Re-encoding the correct source material can still change its file digest. For [locally rebuilt effects](docs/audio.md#install-a-rebuilt-set), instrument banks or other compatible recordings, append `--local-audio` to the `status` and `build` commands. The checker validates Ogg Opus or Vorbis headers, cue layout and time ranges. It cannot judge audio quality, subtitle accuracy or rights. Play the relevant activity and listen. Binary character inputs must still match the revision. A different figure requires its own integration.

**Keep local builds private.** The builder reads only named inputs. It leaves the checkout untouched and refuses existing destinations. The optional default input directory, `.local-assets/`, is ignored by Git. Do not commit restored recordings, rig files, account material or local builds. An ignored filename by itself does not protect copies already in Git history.

## Reproduce the exact full game

This section is for the **private development edition**. To reproduce the published Patch game, use [the full web build](#what-the-patch-build-adds) instead. That build uses the source edition’s map and artwork with all 33 optional files restored. A project maintainer who has separate permission for **all** of the original assets can assemble the matched development game. This mode requires an authorized local master set. It cannot reconstruct a missing private master or grant access.

1. Run `node tools/assets.cjs status --reference`. Find the two lists named `optional` and `reference` in `tools/assets.json`. The latter identifies the original files that differ between editions, including the matching scripts, graphics, packed city layers and notices.
2. Keep the matching files under an external directory using those exact names and subfolders. Only use files the rights holders permit you to use for this purpose. Never copy them into the checkout. The original project must supply a matched set. Do not download files from a deployed copy.
3. Check the bundle, then choose a **new private sibling directory** and build. The tool will refuse an incomplete reference set, changed source files and alternative recordings. It verifies each digest, restores the matching credits and entry point, and leaves the source edition unchanged.

```sh
node tools/assets.cjs status "../authorized-masters" --reference
node tools/assets.cjs build "../private-reference" "../authorized-masters" --reference
```

## Differences in the ordinary source build

* **Bike share and transit.** The source edition uses 303 fictional stations, original service graphics and a simplified taxi door. Its station positions and counts are simulated. Both [graphics caches](docs/transit.md#matching-the-graphics) use the matching bus and bicycle materials. The licensed provider list, original service markings and production artwork remain outside the ordinary build. See [Travel](docs/transit.md) and the [bike data policy](https://citibikenyc.com/data-sharing-policy).
* **Street surveys.** Driveways use an empty record. The street wear layer retains DOT samples and omits the commercial zoning mask. Curb signs and parked cars are fitted to the replacement layout. The source edition keeps all 9,970 storefront positions. It uses 1,531 fictional shop labels after a separate check of the public data. See [storefronts](docs/transit.md#state-data-and-shop-names) for the differences. The [city guide](docs/city.md) identifies data sources and the remaining checks.
* **Art.** The source copy excludes the unused Ellis Island photo, the unused Hayden astronomy sheet and a mixed historical image sheet. The Empire State Building exhibit uses six graphic studies. The UN building has a new decorative banner and a brass skyline relief. The [flag atlas builder](docs/art.md#shops-flags-and-lettering) uses the MIT icon package. Some artwork, faces and menu views have project-specific source images or renders. The [art guide](docs/art.md) records what can be regenerated and what still needs a master. Removing an image alone does not remove art already captured in another image.
* **Game images.** The six menu views and the album have been rendered again from the source edition. The [capture tool](docs/art.md#remake-the-menu-and-photo-album) can prepare new ones from your local game. The [distant map builder](docs/art.md#rebuild-the-distant-map) recreates eight additional map panels from the included city and separately acquired vector surveys. Only the exact private reference requires the earlier versions of these 15 images.
* **World data.** The assembled city is included. Use [the world guide](docs/world-build.md) to verify all 2,959 tiles or assemble a matched set of intermediate files. The complete upstream survey and its historical snapshots are separate. A new download cannot be assumed to reproduce this exact city.

You can also reproduce included artwork from a clean checkout. Read the [materials and lettering recipes](docs/art.md#start-with-the-streets-and-sky), [distant map](docs/art.md#rebuild-the-distant-map) and [menu views](docs/art.md#remake-the-menu-and-photo-album). `node sources/materials.cjs --list` and `node sources/repaint.cjs --list` give the exact inputs, output filenames and digests without a download. The review includes the results already.

## Check a source release

From an unmodified copy run `node tools/assets.cjs audit --json`. It checks the runtime, supporting material and file list. The report names missing, modified and extra entries, links and known private inputs. An extra directory is reported as a unit. The check does not copy or delete anything. It intentionally flags even ignored files such as local asset folders when reviewing a folder for distribution. Keep private work and build outputs in siblings.

If the source folder is itself a Git root, run `node tools/assets.cjs audit --index --json` **after staging**. This version checks names and blob identifiers in the Git index against the reviewed list and the working files. A forced addition of a private asset, a staged link or a staged version that differs from the working copy fails this check. Both commands return a nonzero exit status on differences. Changes after this review, including an issued licence, require a new reviewed list. A contributor may still run the game with intentional local edits.

These are local comparisons. The manifest cannot pin its own bytes, and a modified tool or manifest can give a misleading result. Verify the final tree against the maintainer’s independent asset sheet. Inspect earlier commits, release attachments and any large-file objects separately. Permission to distribute each work is a separate decision.

## Check exactly what will reach a player

Run `compare` from a separate, verified source copy. Point it at the **finished folder**, including any changes made after the build. It reads files locally. It does not start the game, upload the folder or interpret permissions. An extra directory, even `.git/`, fails this check. Keep raw inputs, working files, receipts and private versions of the game elsewhere.

| Expected contents | How to compare |
| --- | --- |
| Ordinary game with no add-ons | `node tools/assets.cjs compare "../my-game" --json` |
| Ordinary game with two effects | `node tools/assets.cjs compare "../two-effects" "../my-assets" --only ticket-press.ogg,cycle-bell.ogg --json` |
| Private matched version | `node tools/assets.cjs compare "../private-reference" --reference --json` |

For ordinary games the tool rebuilds the expected files in memory, including `edition.js` and `BUILD_ASSETS.json`. The default expects **no optional files**, even if `.local-assets` exists. To allow any, supply the separate licensed inputs and an explicit `--only` list. Add `--local-audio` if you used it for replacement recordings. For a private reference the recorded digests are enough. No extra copy of the masters is needed.

Check `matches` and the exit status. `selection` is the expected list. `privateFiles` identifies unexpected originals by path or a known digest at an expected path. Other changes and unexpected paths also fail. Inspect the folder again after packaging or moving it. A match verifies file contents only. Check the particular recording, figure, dataset and delivery permissions for every item before sharing anything.

## For people and coding agents

From the source folder, start with these read-only checks. A report with `valid` true and `complete` false can still play using the listed fallbacks. `changed` lists differences from the packaged game. A reference rebuild requires a clean source installation and every named master.

```sh
node tools/world.cjs check
node tools/assets.cjs status "../my-assets" --json
node tools/assets.cjs explain ticket-press.ogg
node tools/assets.cjs explain data/courier-voice.json --json
node tools/assets.cjs explain data/portals.bin --json
node tools/assets.cjs review parts/walkers.js --json
node tools/assets.cjs review data/signs.bin --json
```

Use `review` for any runtime path, including files present in both editions. It reads local records and checks the installed source bytes. The fields `repository` and `finished` describe the separate distribution checks. If both `source` and `reference` exist, the source alternative and the original have different digests. Read `notice` for credits and `reference.restore` for the complete alternative. In `ASSET_NOTICES.json` and `BUILD_ASSETS.json`, `embedded` covers identified code notices and selected references. Each `referenceComments` pair points to a line number and host in the corresponding script. These links are leads for attribution. They do not mean that a referenced photo ships in the game.

Each of the 33 files has an entry with an expected name, byte count, SHA-256 and `restore` instructions. Read `restore.feature` and `restore.alternate` for the effect on play. Review `restore.distribution.repository` and `restore.distribution.finished` separately. The `terms` link is a starting point for the original asset. Replacements require their own records. The `needs` list is mandatory. A nonempty `oneOf` list requires at least one of its members. The guide and any builder are relative to the checkout. Some inputs require the project owner's private original. There is no public link to invent or scrape.

In `--only` mode, `excluded` means the file was deliberately left out, even if present. Check `selectionComplete` for the chosen set. `complete` still describes all 33 inputs. The other JSON states are `exact`, `missing`, `inactive` for an unpaired input, `replacement` for a compatible local recording or `different` for a rejected file. The `--reference` report additionally lists all differences needed to reproduce the private version. A `referenceOnly` entry requires the complete matched set. Its `guides` explain why the source and original files differ. A failed check exits with a nonzero status. Review any `error` before retrying.

List only the files needed for the intended feature. Use the local builders where the rights and inputs are available. If an input is missing, leave the fallback enabled and report the exact filename and source. Do not extract recordings, art or models from a hosted game. This checkout does not grant rights to another creator’s material.

For local playback in the source edition try [Fifth Avenue](http://127.0.0.1:8876/#drive/fifth), [the taxi](http://127.0.0.1:8876/#taxi) and [the bike courier](http://127.0.0.1:8876/#courier). Check the title, menu sound, entry, exit, camera, deliveries and a trip between neighborhoods. Keep the [credits](credits.html), `ASSET_NOTICES.json` and third-party notices with any authorized derivative.
