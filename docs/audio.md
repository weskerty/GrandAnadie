# Audio for a local build

The MIT license covers original game code and project-owned art, including the project’s own contributions to the score and sounds. Handle recordings, performances and credits separately. These instructions start in the game root with an existing `data/` directory and the reviewed offline builders in `sources/`. Work in a private copy. The commands replace matching outputs. Nothing here downloads audio, accepts terms or publishes a build.

## Quick start without recorded effects

Run `node server.cjs 8876` in the source edition. The checked-in `edition.js` tells the mixer which files are missing. Footsteps, engine, collision and horn sounds have procedural fallbacks. The same applies to menu effects. A spring, a switch contact and a short scrape produce six short cues directly in Web Audio. A compatible `ticket-press.ogg` replaces these automatically. The menu music independently requires `crossing-canal.ogg`. The game skips missing activity clips, announcements and passenger voices. No dummy cue sheet is needed.

## Testing in an embedded player

Version 1.0.2 uses the browser’s default output for both menu music and gameplay. Patch allows audio playback but restricts speaker selection in its embedded player. The earlier mixer started on a silent output and could fail when switching to the device. The frozen development reference retains that earlier mixer for reproducibility.

Test the [embedded game](https://patch.gg/play/blendi/manhattan) from the title screen. Choose **Start exploring**, walk and listen for street ambience and footsteps. Press **M** to mute and press it again to restore sound. Pause and resume, then try the engine and horn. Check the city volume in the audio settings if only menu music is audible. A test of the game on its own domain can miss restrictions imposed by its host.

## Restoring audio

Build recordings in a **private scratch copy** on which you have write access. Take only the resulting Ogg files and matching cue sheets from its `data/` folder. Keep the original archive and raw recordings elsewhere. From the source checkout use the [local build instructions](../MISSING_ASSETS.md). The tool can accept compatible recordings you created or licensed using `--local-audio`. Use only the event keys in `tools/assets.json`. Listen to each cue and check playback timing and volume after rebuilding.

## Footsteps, city streets, engines and collisions

The full browser build synchronizes these four banks to gameplay. It combines them and their cue sheet with the character data in one game resource. The [full-game command](../MISSING_ASSETS.md#what-the-patch-build-adds) checks all eight files and the other 25 optional inputs before exporting. The MIT grant does not cover the underlying recordings. Do not distribute the banks as sound effects, sample packs or template assets, or grant permission to use the recordings for training AI models.

The 104 cues in `footwork.ogg`, `streetscape.ogg`, `powertrain.ogg` and `coachwork.ogg` use the [Sonniss GameAudioGDC bundles](https://sonniss.com/gameaudiogdc/). A finished game can use synchronized effects under the applicable license. Supplying even edited effects as reusable sound files requires separate authorization. Keep the WAVs, edited banks and populated cue sheet out of source distributions. Check the [current terms](https://sonniss.com/gdc-bundle-license/) and the [terms on the download date](https://sonniss.com/gdc-bundle-license/previous-versions/).

1. Install Python 3.10 or later with NumPy, Node.js 20 or later and FFmpeg with `libvorbis` on PATH. If needed, run `python -m pip install numpy` in a virtual environment.
2. Run `python -B sources/sonniss.py --list` to see each original filename, bundle year, byte interval or whole-file marker and SHA-256. The `-B` flag keeps Python bytecode caches out of the checkout. The list covers 70 recordings across 2016–2020. An agent can list requirements offline. The person acquiring the bundles should review the license and choose the downloads. The full archives are large.
3. Extract the relevant ZIP parts into a separate private folder outside the project. Preserve WAV names and bytes. In the commands below, replace `GDC_FOLDER` with that folder. The checker searches nested folders, ignores filename punctuation and case, and requires the exact bytes. It reads originals in place. Missing files or hash mismatches stop the build. Check the year, archive part and unmodified recording. If an exact match is unavailable, keep the procedural option.

```sh
python -B sources/sonniss.py --folder "GDC_FOLDER"
python -B sources/footwork.py --folder "GDC_FOLDER"
python -B sources/streetscape.py --folder "GDC_FOLDER"
python -B sources/powertrain.py --folder "GDC_FOLDER"
node sources/soundstage.cjs
python -B sources/footwork.py --check
python -B sources/streetscape.py --check
python -B sources/powertrain.py --check
node sources/soundstage.cjs --check
```

The verifier checks every included bank against its sheet. Each effects cue contains the start in seconds, length in seconds, positive RMS level, loop marker and reference RPM. Match the existing event names. The effect must end within the audio. Powertrain builds both vehicle banks using `sources/powertrain-sources.json`. The four output sheets in `sources/` share the bank names and use `.json`. Keep these local. The first Node command combines the sheets into `data/soundstage.json`. The last one checks it. Keep the complete 104-event table even when selecting fewer banks to play.

### Install a rebuilt set

Copy the four Ogg files and `data/soundstage.json` from the scratch build to `../my-assets/data/` beside a clean checkout. Keep that `data/` subdirectory. Locally encoded files may differ from the original SHA-256 digests even with the correct inputs. From the clean checkout, run the following commands to check and install just those five files in an ordinary build.

```sh
node tools/assets.cjs status "../my-assets" --local-audio --only footwork.ogg,streetscape.ogg,powertrain.ogg,coachwork.ogg,soundstage.json
node tools/assets.cjs build "../my-effects" "../my-assets" --local-audio --only footwork.ogg,streetscape.ogg,powertrain.ogg,coachwork.ogg,soundstage.json
```

Choose a new output folder. To install just one bank, use its filename and the full cue sheet, for example `--only footwork.ogg,soundstage.json`. The `--local-audio` flag allows compatible local recordings and timing changes. It cannot be combined with `--reference`.

For your own replacements, set the loop field to `1` for `streetBusy`, `streetQuiet`, `crowd`, `parkBirds`, `trees`, `water`, `rub1`, `rub2`, `roll`, `skid`, `scrub` and all engine layers. Set it to `0` elsewhere. Give `idle` and `motor1` through `motor6` distinct measured RPM values. Do the same independently for `exhaust1` through `exhaust6`. Each must be above 200 and below 15,000. Use zero RPM for every other cue.

## Instruments

These builders use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) samples and FFmpeg with `libopus`. They produce mono Ogg Opus banks. The composition and arrangement in each venue have separate provenance. The raw samples alone cannot restore a removed score.

Obtain the indicated revisions from [Versilian Community Sample Library](https://github.com/sgossner/VCSL) and [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), keeping the extracted folders outside the project. Use the actual WAVs and original subdirectories. Replace a folder argument with `--list` to see the exact paths before acquiring anything.

| Local root | Expected revision and license | Output under `data/` |
| --- | --- | --- |
| `VCSL_FOLDER` | [c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e](https://raw.githubusercontent.com/sgossner/VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE) | `piano.ogg` from 14 piano samples, `stage.ogg` from 27 percussion and electric piano samples plus synthesized parts |
| `VSCO_FOLDER` | [440300901dfe9275fd84e0b7763af1f8443ae62e](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE) | `chamber.ogg` from 16 string samples |

```sh
node sources/piano.cjs "VCSL_FOLDER"
node sources/repertoire.cjs "VCSL_FOLDER"
node sources/chamber.cjs "VSCO_FOLDER"
```

For locally rebuilt instruments, follow [the install steps](#install-a-rebuilt-set) using only the instrument files you built. For all three use `--local-audio --only piano.ogg,stage.ogg,chamber.ogg`. These banks do not use `soundstage.json`.

## Audio made for this project

The following files use [OpenAI Sound](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex). There is no public download or deterministic rebuild. Use authorized game exports or independently cleared replacements. A fresh generation will have different timing. Retain the synthetic voice disclosure if using the original performances.

| Feature | Files under `data/` | For replacements |
| --- | --- | --- |
| Menu | `crossing-canal.ogg`, `ticket-press.ogg` | The first is the original instrumental. Match or retime the six UI slices in `city/home.js`. |
| Weather and transport | `street-rain.ogg`, `commuter-rail.ogg`, `ferry-diesel.ogg`, `cycle-bell.ogg` | Three stereo loops and a mono bell. The source edition can play these independently of the four main banks. |
| Activities | `hydrant.ogg`, `skates.ogg`, `hoops.ogg`, `rally.ogg` | Match one-shots and loop boundaries in `sound.js`. The skating builder `node sources/iceSounds26.cjs "ORIGINAL_WAV"` requires the exact private source and checks its hash. |
| Passengers and deliveries | `fare-voice-f.ogg`, `fare-voice-m.ogg`, `fare-voice.json`, `courier-voice-f.ogg`, `courier-voice-m.ogg`, `courier-voice.json` | 24 taxi lines, 16 delivery lines |
| Vendors, tours and subway | `cart-voice.ogg`, `cart-voice.json`, `tour-voice.ogg`, `tour-voice.json`, `subway-voice.ogg`, `subway-voice.json` | 8 counter calls, 12 guided stops, 5 train announcements |

Use 48 kHz Ogg Vorbis for these replacements. Keep dialogue in mono and update `start` and `duration` in seconds, `text` and the existing event keys in the matching sheet. See `city/fareVoice.js` for the four street roles and `sound.js` for the train. Do not reuse mismatched cue sheets.

### Minimum lengths for compatible substitutes

The helper checks each Ogg page checksum, sample position at the end of the file and duration for this revision. Use a single stream. For exact values see `node tools/assets.cjs explain <file> --json`. Allow a short margin for resampling. The listed minimum does not guarantee the sound regions are aligned.

| Recording | Minimum in seconds |
| --- | --- |
| `ticket-press.ogg` | 7.87 |
| `stage.ogg`, `piano.ogg`, `chamber.ogg` | 99.984, 52.46, 38.34 |
| `hydrant.ogg`, `hoops.ogg`, `rally.ogg`, `skates.ogg` | 7.052, 9.23, 2.79, 4.11 |
| `street-rain.ogg`, `commuter-rail.ogg`, `ferry-diesel.ogg`, `cycle-bell.ogg` | 0.381 each. Use long seamless recordings for the loops. |
| Each voice and effects bank | Cover the last cue on the corresponding sheet. |

Test menu and gameplay unmuted. A successful page load alone cannot confirm that late-loading sounds are present. The six menu button regions end at 7.87 seconds. Keep enough duration in the ticket recording for the last click.
