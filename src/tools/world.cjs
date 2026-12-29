#!/usr/bin/env node
'use strict'
// World QA and isolated assembly for this source revision. The default command
// only reads files. Neither check nor plan loads game code or survey importers.
const fs = require('node:fs')
const path = require('node:path')
const z = require('node:zlib')
const { createHash } = require('node:crypto')
const decode = new TextDecoder('utf-8', {fatal:true})
const MiB = 1024 * 1024
const hash = () => createHash('sha256')
const digest = data => hash().update(data).digest('hex')

// Reference hashes cover decoded records. Compressed sizes and the dock survey
// can differ between distributions. An intentional content change needs review.
const reference = Object.freeze({
  "tiles": "a316fde75183b95f4f12ae5ea20c36ffc9c7ecf38402b24d42db231ce290b7e5",
  "manifest": "c34c3dbd22efb862c0c30d88dc2688febd380b8cf0e4b9d3969425677d9afaf9",
  "rows": "4683192658464adb3e1fdc07f603de86a6f27b8d9e1b0ac325a20e6344cf6e94",
  "atlas": "6b9716764b4caafd4a94bbc6e572737c7b3290ad1fa7fc49510786c2b7331db6",
  "directions": "2e6600425766472b7466998ba779f2052a75f32ffa76dfd011e949a80fe28011"
})

// Keep dependency order explicit. Directory enumeration includes separate
// boot-time scripts and does not preserve the game's hand-ordered module tail.
const inOrder = (dir, stems) => stems.trim().split(/\s+/).map(s => dir + '/' + s + '.js')
const order = [
  ...inOrder("districts",`
    alphabetCity amnh amnhHall amnhFossils amnhRotunda amnhWhale amnhReefs amnhFirst amnhOcean
    amnhSkeletons ansonia apollo apolloHouse apolloLobby apolloRetail apolloAct studioMuseumArt
    studioMuseum harlemKoch appleFifth appleGallery astor avenueA batteryCity batteryPavilions
    belvedere belvedereFields belvedereSoftball bethesda billionaires bookshops manhattanBridge
    bridges broadwayBridge brooklyn brooklynApproach brooklynPearl broomeEast broomeWest bryant
    bryantCarousel bryantFountain bryantDining bryantGrill bryantMonument bryantTerrace canal
    carnegieHall carnegieHill carnegieStern catbird central centralArcade centralHall centralTracks
    metroNorth centralSculpture centre centreSouth chelseaGalleries chelseaMarket chelseaRows
    madisonDining madisonLife unionEdges highlinePiers highlineCarousel highlineCove
    highlineMidriver highlineTerminal chelseaWest chinatown christopher christopherStreet chrysler
    chryslerCoffee chryslerLobby chryslerStreet civic cityHallArt cityHallRotunda cityHallRooms
    tweedArt tweed municipalVaults municipalArcade woolworthArt woolworth cloisters cloistersWorks
    cloistersGallery columbia columbus dakota diamond diningConcourse duanePark duffy duffyPalace
    east52madison east52park east53 eastHarlemRiver eastLandings eastMidtown stuyvesantSquare
    georgeNave eastRiverSouth eastSide eataly elBarrio eldridge ellisHall ellisWaterfront empire
    essex federal fifth fifthBergdorf fifthEast54 fifthNorth fifthPeninsula fifthPierre fifthRegis
    fifthSherry fifthThomas fifthUniversity flatiron foley fortTryonGarden fortTryonBeds
    fortTryonBillings fortWashingtonConcourse fortWashington fortySecond fulton gapstow garment
    graceHall gracePlaza gramercyGarden gramercyHalls gramercy grandEast grandWest greenwich
    guggenheim guggenheimWing gwb hamiltonHeights harlem125 victoria harlemEast harlemPlatform
    harlemRiver harlemWest heights181 hellsKitchen henryHudson herald highbridge highline
    houstonEast hudson unionCinema strand hudsonSquare hyattLobby inwood fortGeorge friedsam
    heckscher parkDrive pilgrimHill kerbs
  `),
  "city/kerbsRadio.js",
  ...inOrder("districts",`
    islandParks kipsBay koreaWay martinique ladiesMile lenox lenoxHill liberty libertyAscent library
    libraryEast librarySculpture libraryWay libraryHotel libraryCorners libraryMadison lighthouse
    lincoln lincolnOpera lincolnSquare links littleisland highlinePromenade highlineBridges
    loebBoathouse macdougal macys madisonNorth edition madisonSquare mall manhattanville marbleHill
    meatpacking met metHall metDendur metEgypt moma morningsideWest columbiaSouth columbiaReading
    columbiaNorth mott mulberry mulberrySouth murrayHill new42 noho nomad northWoods oculus
    oculusHall oneworld orchard parkAvenue parkSouth parkViaduct patrick peckSlipPark gardenGame
    gardenBowl penn pennWalk perry pershingCafe pershingPlaza plaza grandArmy cherryHill plazaLobby
    plazaPalmCourt plazaTerrace reservoir reservoirDavis reservoirGarden riverside rockefeller
    roseBooks roseHall gottesman saks schurz seagram seaport seaportDrive seaportPiers seaportWalk
    secondAve skylineTerraces skylineTowers sohoRooms sohoWest sohoStreet sohoTraffic spruceStreet
    stjohn stmarks stoneStreet strivers subway sutton sylvan theatres duffyMarquis duffyEast
    duffyStages duffyRetail duffySkywalk duffyParamount duffyAstor duffyKnick duffyThree theatres42
    theatres42west times tompkinsSquare tram transverse tribeca miyake tribecaWest tudorCity
    turtleBay twoBridges smithHouses smithYards un union unionMarket unionPavilion upperBroadway
    vanderbiltPlaza vanderbiltLobby vanderbiltPassage vanderbiltSummit vanderbiltAir vanderbiltApres
    viaduct villageWest villageIvy wall trinityNave wallExchange wallSouth downtown stPaulNave
    stPaulGrounds wallWest washington washingtonHeights west24Plaza westBroadway westEnd
    whisperingGallery whitehall yorkville midtownSouth
  `),
  ...inOrder("city",`
    amenities benches east52 bikes birds birdseye bistro blades botanical buses busstops canopy
    carriage chamber courtyards coverage crosswalks curbside daylight directory docks drivePaint
    driveWalks elevation entrances entries farFaces deckWalk ferries finish floorGuests furniture
    geo geometry groundTrace horizon houseSeats lakeGardens landmarkRoofs landmarks lawnFinish
    lawnRows liftCabin liveScore liveShade madisonCafe madisonEdges madisonFixtures madisonGardens
    madisonMonuments madisonPaving madisonRun madisonShack madisonWater markings musicRooms offices
    parcels parkland pavement pickleball picnics pierBand placeNames placesNear plazaWater ponds
    portals prepare priorityCrossings roofDetail roofs rowboats seating sheds shopCut shopDepth
    shopRooms shops skyline sohoWalk stairGuide steady style teaService traffic trees upper vendors
    viewGlass walkers walls washingtonGardens water westMedians world grandTourer touringCabin motor
    directions atlas impactFX cabinTrim prints tourerDriver boarding tourerPose onFoot
  `)
]
const manual = ['city/subwayService.js', 'city/subwayRide.js', 'districts/subwayCar.js',
  'districts/bowery.js', 'districts/boweryBallroom.js']
const districts = ['manhattanville','christopherStreet','eastRiverSouth','garment','westBroadway','chelseaWest']
const layers = ['blocks','ground','details']
const bookshop = '1016130'
const inputs = [
  ...layers.flatMap(name => ['data/'+name+'.pak','data/'+name+'-index.json']),
  'data/streets.json','data/shore.json','data/soho.json',
  'sources/mn-bldg.json.gz','sources/shore.json.gz','sources/horizon-low.json.gz',
  'sources/horizon-waterfront/east.json.gz','sources/horizon-low.cjs','sources/sample.cjs',
  ...districts.map(name => 'sources/'+name+'-ids.json')
]
const help = [
  'node tools/world.cjs [check]          Audit the downloaded world and routing data',
  'node tools/world.cjs plan             List rebuild inputs and next steps',
  'node tools/world.cjs rehearse         Reconstruct from local inputs without saving',
  'node tools/world.cjs build --out DIR  Write four world files to a new directory',
  'Optional --root DIR selects a checkout. The default is the parent of tools/.',
  'Optional --structural allows reviewed data changes and reports changed hashes.',
  'Build and rehearse require the trusted survey tools and local inputs in docs/world-build.md.'
].join('\n')
function requireThat(ok, message) { if (!ok) throw Error(message) }
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x)
function read(file, maxBytes = 64*MiB) {
  const stat = fs.statSync(file)
  requireThat(stat.isFile() && stat.size > 0 && stat.size <= maxBytes, 'Invalid file size for '+file)
  return fs.readFileSync(file)
}
function parse(data, name) {
  try { return JSON.parse(decode.decode(data)) }
  catch (e) { throw Error('Invalid JSON in '+name+' ('+e.message+')') }
}
const json = (root, name) => parse(read(path.join(root,name)),name)
function checkFiles(root) {
  const wanted = new Set(order)
  requireThat(wanted.size === order.length, 'Repeated module in the build order')
  const html = decode.decode(read(path.join(root,'index.html')))
  for (const f of manual) wanted.add(f)
  for (const [,f] of html.matchAll(/<script\b[^>]*?\bsrc=["'](?:\.\/)?(city\/[\w-]+\.js)(?:[?#][^"']*)?["']/gi)) {
    requireThat(!wanted.has(f), 'Duplicate boot script '+f+' in index.html')
    wanted.add(f)
  }
  for (const dir of ['city','districts']) {
    for (const f of fs.readdirSync(path.join(root,dir),{withFileTypes:true})) {
      if (f.isFile()) wanted.delete(dir+'/'+f.name)
    }
  }
  requireThat(!wanted.size, 'Restore missing or mis-cased source files '+[...wanted].slice(0,8).join(', '))
}
function compare(actual, expected, name) {
  requireThat(Array.isArray(actual), 'Missing '+name)
  for (let i=0; i<Math.max(actual.length,expected.length); i++) {
    requireThat(actual[i] === expected[i], name+' differs at entry '+(i+1)+
      ', expected '+(expected[i] ?? 'end')+' and got '+(actual[i] ?? 'end'))
  }
}
function compareData(got, structural) {
  const changed = Object.keys(got).filter(k => got[k] !== reference[k])
  if (!changed.length) return
  const message = 'Content differs from this revision in '+changed.join(', ')
  requireThat(structural, message+'. Restore matching data or use --structural to inspect an intentional refresh.')
  console.warn(message)
  for (const k of changed) console.warn('  '+k+' '+got[k])
}

// Validate every byte range before gunzip. A tile reader owns exactly one
// descriptor and retains no decoded tile between calls.
function openLayer(root, name) {
  const table = json(root,'data/'+name+'-index.json')
  requireThat(record(table), 'Invalid '+name+' index')
  const ids = Object.keys(table)
  const file = path.join(root,'data',name+'.pak')
  const size = fs.statSync(file).size
  let offset = 0
  for (const id of ids) {
    requireThat(/^(?:0|-?[1-9]\d*)_(?:0|-?[1-9]\d*)$/.test(id), 'Bad '+name+' key '+id)
    const pair = table[id]
    requireThat(Array.isArray(pair) && pair.length === 2 && pair[0] === offset &&
      Number.isSafeInteger(pair[1]) && pair[1] >= 18 && pair[1] <= 4*MiB &&
      pair[1] <= size-offset, 'Bad '+name+' byte range at tile '+id+', expected offset '+offset)
    offset += pair[1]
  }
  requireThat(ids.length && offset === size, name+'.pak size does not match its index')
  const fd = fs.openSync(file,'r')
  function get(id) {
    if (!Object.hasOwn(table,id)) return null
    const [start,n] = table[id]
    const frame = Buffer.allocUnsafe(n)
    try {
      for (let done=0; done<n;) {
        const count = fs.readSync(fd,frame,done,n-done,start+done)
        requireThat(count>0,'Premature end of file')
        done += count
      }
      const raw = z.gunzipSync(frame,{maxOutputLength:16*MiB})
      requireThat(raw.length === frame.readUInt32LE(n-4), 'Bad gzip trailer')
      return parse(raw,id)
    } catch (e) { throw Error(name+' tile '+id+' at byte '+start+' failed ('+e.message+')') }
  }
  return {ids,get,close:() => fs.closeSync(fd)}
}
function survey(plan, get, accept, complete) {
  const active = plan.rowPacks
  requireThat(record(active) && Object.keys(active).length === districts.length, 'Incomplete district list')
  const wanted = new Set([bookshop])
  for (const name of districts) {
    const ids = active[name]
    requireThat(Array.isArray(ids) && ids.length, 'Missing district IDs for '+name)
    for (const bin of ids) {
      requireThat(typeof bin === 'string' && /^1\d{6}$/.test(bin) && !wanted.has(bin),
        'Unexpected or repeated BIN '+bin+' in '+name)
      wanted.add(bin)
    }
  }
  const rows = [], covered = new Set(Object.keys(plan.shell)), h = hash()
  const atlasTypes = new Set([1,2,3,6,8,9,12]), streets = []
  requireThat(Array.isArray(plan.streets) && plan.streets.length, 'Missing street table')
  for (const id of plan.tiles) {
    const tile = get(id)
    requireThat(record(tile) &&
      ((tile.b === undefined && tile.r === undefined) || (Array.isArray(tile.b) && Array.isArray(tile.r))) &&
      (tile.g === null || Array.isArray(tile.g)) &&
      (tile.d === null || (record(tile.d) && Object.values(tile.d).every(Array.isArray))),
      'Unexpected world tile structure at '+id)
    for (const row of tile.b || []) {
      requireThat(Array.isArray(row) && row.length === 17 && /^1\d{6}$/.test(row[0]), 'Invalid building at '+id)
      const bin = String(row[0])
      covered.add(bin)
      if (wanted.delete(bin)) rows.push(row)
    }
    // Keep search coordinates tied to the exact street layer that was built.
    for (const edge of tile.r || []) {
      requireThat(Array.isArray(edge) && edge.length === 8 && edge.every(Number.isFinite), 'Invalid street at '+id)
      if (!atlasTypes.has(edge[6])) continue
      requireThat(Number.isInteger(edge[4]) && edge[4] >= 0 && edge[4] < plan.streets.length, 'Unknown street at '+id)
      for (let i=0; i<4; i++) streets.push(Math.round(edge[i]/10))
      streets.push(edge[4],edge[5],edge[6])
    }
    const text = JSON.stringify(tile)
    h.update(id+'\n').update(text).update('\n')
    if (accept) accept(id,text)
  }
  requireThat(!wanted.size,'Missing district records '+[...wanted].slice(0,8).join(', '))
  if (complete) complete(covered)
  requireThat(plan.buildingCount === covered.size, 'Incorrect city building count')
  const {docks, ...geography} = plan
  const rowText = JSON.stringify(rows)
  const hashes = {tiles:h.digest('hex'),rows:digest(rowText),manifest:digest(JSON.stringify(geography))}
  return {hashes,rowText,count:rows.length,streets}
}

function navigation(root, {hashes, streets}, streetCount) {
  const atlas = json(root,'data/atlas.json')
  requireThat(record(atlas) && Array.isArray(atlas.street) && atlas.street.length > 0 &&
    atlas.street.length%7 === 0 && atlas.street.every(Number.isFinite) &&
    Array.isArray(atlas.places) && atlas.places.length && atlas.places.every(p =>
      Array.isArray(p) && p.length === 7 && typeof p[0] === 'string' && p.slice(1).every(Number.isFinite)) &&
    Array.isArray(atlas.shapes) && atlas.shapes.length, 'Invalid data/atlas.json. Regenerate with node sources/atlas.cjs')
  compare(atlas.street,streets,'Atlas road table')
  hashes.atlas = digest(JSON.stringify(atlas))
  const data = read(path.join(root,'data/directions.bin'))
  requireThat(data.length > 8 && data.readUInt32LE(0) === 0x31594443 &&
    data.length === 8 + 20*data.readUInt32LE(4), 'Invalid directions.bin. Regenerate with node sources/directions.cjs')
  for (let i=24; i<data.length; i+=20) {
    requireThat((data.readUInt32LE(i) & 4095) < streetCount, 'Driving graph references an unknown street')
  }
  hashes.directions = digest(data)
  console.log('Navigation   '+atlas.street.length/7+' street segments, '+atlas.places.length+
    ' addresses, '+data.readUInt32LE(4)+' driving links')
}
function report(plan, count) {
  console.log('World        '+plan.files.length+' ordered modules, '+plan.tiles.length+
    ' tiles, '+plan.buildingCount+' buildings, '+count+' packed rows')
}
function audit(root, structural) {
  const plan = json(root,'data/city.json')
  requireThat(record(plan) && record(plan.places) && record(plan.shell), 'Invalid city.json')
  compare(plan.files,order,'Module order')
  const world = openLayer(root,'world')
  let result
  try {
    compare(plan.tiles,world.ids,'Tile order')
    result = survey(plan,world.get)
  } finally { world.close() }
  const packed = read(path.join(root,'data/city-rows.bin'))
  const plain = z.inflateSync(packed,{maxOutputLength:32*MiB})
  requireThat(digest(plain) === result.hashes.rows, 'city-rows.bin differs from the selected world buildings')
  report(plan,result.count)
  navigation(root,result,plan.streets.length)
  compareData(result.hashes,structural)
  console.log('Read-only audit passed'+(structural?' with content differences permitted.':'.'))
}

// This rebuild stage accepts matching intermediate layers only. The acquisition
// and derived-data commands are deliberately separate. Never run the directory
// scanner or its write-through verification against a serving checkout.
function missingInputs(root) {
  return inputs.filter(name => !fs.existsSync(path.join(root,name)))
}
function instructions(root) {
  const absent = missingInputs(root)
  if (absent.length) console.log('Missing local inputs for assembly\n  '+absent.join('\n  '))
  else console.log('All assembly inputs are present. Rehearse to compare the candidate with this revision.')
  console.log([
    'Use a disposable offline working tree with compatible local caches.',
    'For raw acquisition, overlays and dependencies see docs/world-build.md steps 1 and 2.',
    'For missing paired archives run these in order after preparing those inputs',
    '  node build.cjs',
    '  node sources/soho.cjs',
    '  node sources/buildings.cjs',
    '  node sources/surfaces.cjs',
    '  node sources/furniture.cjs build',
    '  node sources/details.cjs',
    'Check and assemble in that working tree',
    '  node tools/world.cjs rehearse',
    '  node tools/world.cjs build --out world-candidate',
    'After reviewing and installing all four candidate files as a set, update navigation',
    '  node sources/atlas.cjs',
    '  node sources/directions.cjs',
    '  node sources/directions.cjs --check',
    '  node tools/world.cjs check',
    'Regenerate dependent street, lighting and vegetation layers per docs/world-build.md.'
  ].join('\n'))
}
function assemble(root, structural) {
  const missing = missingInputs(root)
  requireThat(!missing.length, 'Assembly needs local intermediates and trusted source tools. Missing '+missing.join(', '))
  const rowPacks = {}, search = new Set(['1087760','1087583'])
  for (const name of districts) {
    const ids = json(root,'sources/'+name+'-ids.json').map(String)
    rowPacks[name] = name === 'chelseaWest' ? ids.filter(id => id !== bookshop) : ids
    for (const id of ids) search.add(id)
  }
  for (const file of order) if (file.startsWith('districts/')) {
    const text = decode.decode(read(path.join(root,file)))
    for (const id of text.match(/\b1\d{6}\b/g) || []) search.add(id)
  }
  // The bridge approach already supplies its two authored kiosk footprints.
  search.delete('1091024')
  search.delete('1091025')
  const soho = json(root,'data/soho.json')
  const shell = Object.fromEntries([...soho.hero,...soho.lots].map(b => [b.id,null]))
  const plan = {
    files:order, rowPacks, places:{}, shell, buildingCount:0,
    horizonLow:require(path.join(root,'sources/horizon-low.cjs')).load(),
    docks:[], tiles:[], streets:json(root,'data/streets.json'), shore:json(root,'data/shore.json')
  }
  function complete(covered) {
    const {project} = require(path.join(root,'city/geo.js'))
    const raw = z.gunzipSync(read(path.join(root,'sources/mn-bldg.json.gz')),{maxOutputLength:128*MiB})
    for (const row of parse(raw,'mn-bldg.json.gz')) {
      const id = row.bin
      if (!search.has(id) && !Object.hasOwn(shell,id)) continue
      const p = row.the_geom.coordinates[0][0].slice(0,-1).map(pair =>
        project(...pair).map(v => Math.round(v*1000)*.001))
      if (search.has(id)) plan.places[id] = {p,h:+row.height_roof*.3048,...(!covered.has(id)?{outside:true}:{})}
      if (Object.hasOwn(shell,id)) shell[id] = p
    }
    requireThat(Object.values(shell).every(Array.isArray),'Some SoHo footprints are missing')
    plan.buildingCount = covered.size
  }
  const open = [], frames = [], index = {}
  let offset = 0
  function accept(id, text) {
    const bytes = z.gzipSync(text,{level:5})
    index[id] = [offset,bytes.length]
    frames.push(Buffer.from(bytes))
    offset += bytes.length
  }
  let result
  try {
    for (const name of layers) open.push(openLayer(root,name))
    plan.tiles = [...new Set(open.flatMap(layer => layer.ids))]
    const [buildings,ground,details] = open
    function merge(id) {
      const t = buildings.get(id)
      return {b:t?.b,r:t?.r,g:ground.get(id),d:details.get(id)}
    }
    result = survey(plan,merge,accept,complete)
  } finally { for (const layer of open) layer.close() }
  report(plan,result.count)
  compareData(result.hashes,structural)
  return {
    'world.pak':Buffer.concat(frames,offset),
    'world-index.json':JSON.stringify(index),
    'city-rows.bin':z.deflateSync(result.rowText,{level:6}),
    'city.json':JSON.stringify(plan)
  }
}
function destination(root, name) {
  const dest = path.resolve(name)
  const leaf = path.basename(dest)
  requireThat(leaf && !/^(play|data)$/i.test(leaf), 'Use a new staging directory outside play and data.')
  const folder = path.join(fs.realpathSync(path.dirname(dest)),leaf)
  const base = fs.realpathSync(root)
  for (const dir of ['play','data']) {
    const protectedDir = path.join(base,dir)
    const rel = path.relative(protectedDir,folder)
    requireThat(path.isAbsolute(rel) || rel === '..' || rel.startsWith('..'+path.sep),
      'Use a staging directory outside play and data.')
  }
  requireThat(!fs.existsSync(folder), 'Output already exists. Choose a new directory.')
  return folder
}
function main(args) {
  if (args.includes('--help') || args.includes('-h')) return console.log(help)
  const cmd = args.length && !args[0].startsWith('-') ? args.shift() : 'check'
  requireThat(['check','plan','rehearse','build'].includes(cmd),help)
  let root, out, structural = false
  while (args.length) {
    const flag = args.shift()
    if (flag === '--structural' && !structural && cmd !== 'plan') { structural = true; continue }
    requireThat(args[0] && !args[0].startsWith('-'),help)
    if (flag === '--root' && !root) root = args.shift()
    else if (flag === '--out' && !out && cmd === 'build') out = args.shift()
    else throw Error(help)
  }
  root = path.resolve(root || path.dirname(__dirname))
  requireThat(cmd !== 'build' || out, 'build requires --out and a new directory')
  if (cmd === 'plan') return instructions(root)
  const target = out && destination(root,out)
  checkFiles(root)
  if (cmd === 'check') return audit(root,structural)
  const files = assemble(root,structural)
  if (!target) return console.log('Rehearsal passed. No files written.')
  fs.mkdirSync(target)
  for (const [name,bytes] of Object.entries(files)) {
    fs.writeFileSync(path.join(target,name),bytes,{flag:'wx'})
  }
  console.log('Wrote four candidate files in '+target+'. Review as a set before replacing any outputs.')
}
try { main(process.argv.slice(2)) }
catch (e) {
  console.error('World check failed. '+e.message)
  console.error('Run node tools/world.cjs plan in the checkout and see docs/world-build.md.')
  process.exitCode = 1
}
