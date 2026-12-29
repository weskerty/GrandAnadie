'use strict'
// Reproducible, standalone browser build. No packages or network access.
// Keep dist outside the verified checkout so it can never enter its index.
const fs = require('node:fs'), path = require('node:path')
const crypto = require('node:crypto'), zlib = require('node:zlib')
const vm = require('node:vm'), assert = require('node:assert/strict')
const assets = require('./assets.cjs')
const streetLife = require('./streetLife.cjs')
const root = path.resolve(__dirname, '..')
const sha = b => crypto.createHash('sha256').update(b).digest('hex')
const encoded = s => Buffer.from(s, 'utf8')
const file = n => fs.readFileSync(path.join(__dirname, n), 'utf8')
const groups = {
  voices: ['cart-voice','courier-voice-f','courier-voice-m','fare-voice-f','fare-voice-m','subway-voice','tour-voice'].map(s=>s+'.ogg')
    .concat(['cart','courier','fare','subway','tour'].map(s=>s+'-voice.json')),
  score: ['crossing-canal.ogg','ticket-press.ogg'],
  activity: ['commuter-rail','cycle-bell','ferry-diesel','hoops','hydrant','rally','skates','street-rain'].map(s=>s+'.ogg'),
  banks: ['chamber.ogg','piano.ogg','stage.ogg']
}
const selection = Object.values(groups).flat().sort()
const fullSelection = [...selection, ...streetLife.names].sort()
function replaceOnce(source, before, after) {
  assert.equal(source.split(before).length, 2, 'Update the web build for ' + before.slice(0,52))
  return source.replace(before, () => after)
}
function mapPages(files) {
  const table = JSON.parse(files.get('data/world-index.json'))
  const world = files.get('data/world.pak')
  const pages = new Map(), index = {}
  let offset = 0
  for (const [name, [start, length]] of Object.entries(table)) {
    assert.match(name, /^-?\d+_-?\d+$/)
    assert.equal(start, offset)
    offset += length
    assert(Number.isInteger(length) && length > 0 && offset <= world.length)
    const block = name.split('_').map(n => Math.floor(Number(n) / 5)).join('_')
    if (!pages.has(block)) pages.set(block, {id:pages.size, bytes:0, content:[]})
    const page = pages.get(block)
    const part = world.subarray(start, offset)
    JSON.parse(zlib.gunzipSync(part))
    index[name] = [page.id, page.bytes, part.length]
    page.content.push(part)
    page.bytes += part.length
  }
  assert.equal(offset, world.length)
  for (const {id, content, bytes} of pages.values()) {
    const name = 'data/map-' + id + '.bin'
    assert(!files.has(name))
    files.set(name, Buffer.concat(content, bytes))
  }
  for (const [id, [n, off, len]] of Object.entries(index)) {
    const original = table[id][0]
    assert(files.get('data/map-'+n+'.bin').subarray(off,off+len).equals(world.subarray(original,original+len)))
  }
  files.delete('data/world-index.json')
  files.delete('data/world.pak')
  files.set('map-pages.js', encoded(replaceOnce(file('pages.js'), '/* CITY_INDEX */', JSON.stringify(index))))
  files.set('city/world.js', encoded(replaceOnce(files.get('city/world.js').toString(),
    "fetch('./tiles/'+c.id+'.json',{signal:c.controller.signal}).then(r=>{if(!r.ok)throw Error('Missing city tile '+c.id);return r.json()})",
    'window.ManhattanTile(c.id,c.controller.signal)')))
  return { tiles:Object.keys(index).length, pages:pages.size, bytes:world.length }
}
// Keep stand-alone workers and files installed by importScripts at their
// original URL. Concatenate adjacent classic scripts in the same execution
// phase. Preserve strict directives without forcing them onto other scripts.
function scripts(files) {
  const standalone = new Set(('sound.js three.js kit.js city/prints.js city/buses.js city/busstops.js ' +
    'city/directions.js city/atlas.js city/miniAtlas.js districts/elBarrio.js city/vendors.js ' +
    'districts/times.js districts/bookshops.js main.js edition.js map-pages.js').split(' '))
  const read = f => { assert(files.has(f), 'Missing script '+f); return files.get(f).toString() }
  const initial = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1])
  let main = read('main.js')
  const support = Array.from(main.match(/const supportScripts=\[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g),m=>m[1])
  const survey = JSON.parse(read('data/city.json'))
  const parts = [...files.keys()].filter(n=>/^parts\/[\w-]+\.js$/.test(n) && n!=='parts/vista.js').sort()
  const modules = ['city/geo.js', ...parts, ...survey.files.filter(n=>n!=='city/geo.js')]
  for(const name of JSON.parse(main.match(/for\(const file of (\["city\/subwayService\.js"[^\]]*\])/)[1]))
    if (!modules.includes(name)) modules.push(name)
  const start = support.filter(name=>modules.includes(name))
  const late = Object.keys(survey.rowPacks||{}).map(n=>'districts/'+n+'.js').filter(n=>modules.includes(n))
  const core = modules.filter(n=>!start.includes(n) && !late.includes(n))
  const all = [ ...initial, ...start, ...core, ...late ]
  assert.equal(new Set(all).size, all.length)
  assert.deepEqual(all.slice().sort(), [...files.keys()].filter(n=>n.endsWith('.js') && n!=='map-pages.js').sort())
  const bundles = {}
  let count = 0
  function together(list) {
    const result = []
    let n = 0, names = [], source = []
    function flush() {
      if (names.length===1) result.push(names[0])
      else if (names.length) {
        const name = 'city-pack-'+ count++ +'.js'
        const body = source.join('\n;\n')+'\n'
        new vm.Script(body,{filename:name})
        assert(!files.has(name))
        files.set(name, encoded(body))
        bundles[name] = names
        result.push(name)
        for (const x of names) files.delete(x)
      }
      n=0; names=[]; source=[]
    }
    for (const name of list) {
      let src = read(name)
      if (standalone.has(name)) { flush(); result.push(name); continue }
      const leading = src.match(/^(?:\s+|\/\/[^\n]*\n|\/\*[^]*?\*\/)*/)[0]
      const body = src.slice(leading.length)
      if (/^['"]use strict['"]/.test(body)) {
        // Only wrap scripts that already scope all declarations themselves.
        if (!/^['"]use strict['"](?:\s+|;|\/\/[^\n]*\n|\/\*[^]*?\*\/)*\(\s*(?:\(|function\b)/.test(body)) {
          flush(); result.push(name); continue
        }
        src = ';(()=>{\n'+src+'\n})()'
      }
      if (n + src.length > 480000) flush()
      names.push(name); n+=src.length
      source.push('// '+ name +'\n;'+src.replace(/^\uFEFF/,''))
    }
    flush()
    return result
  }
  const top = together(initial)
  const middle = together(core), end = together(late)
  assert(top.includes('main.js') && top.at(-1)==='main.js')
  const launch = ['map-pages.js',...top].map(n=>'<script src="'+n+'"></script>').join('\n')
  const html = read('index.html')
  const block = html.slice(html.indexOf('<script src="'), html.lastIndexOf('</script>')+9)
  assert(!block.replace(/<script src="[^"]+"><\/script>/g, '').trim())
  files.set('index.html',encoded(replaceOnce(html,block,launch)))
  const a = main.indexOf(' const modules=['), b = main.indexOf(' const install=', a)
  assert(a>=0 && b>a)
  main = main.slice(0,a)+' const modules='+JSON.stringify([...start, ...middle, ...end])+'\n'+main.slice(b)
  main = replaceOnce(main, "const extra=new Set(Object.keys(manifest.rowPacks||{}).map(name=>'districts/'+name+'.js'))",
    'const extra=new Set('+JSON.stringify(end)+')')
  main = main.replace(/^ const modulesList=.*$/m,' const modulesList=Promise.resolve([])')
    .replace(/^ const guide=.*$/m,'')
    .replace(/^ if\(location\.protocol==='file:'.*$/m," if(location.protocol==='file:')throw Error('Open this game through a web server.')")
  assert(!/modules\.json|127\.0\.0\.1|server\.cjs/.test(main))
  files.set('main.js',encoded(main))
  for(const [name,buf] of files) if(name.endsWith('.js')) new vm.Script(buf.toString(),{filename:name})
  return { before:all.length, after:top.length+start.length+middle.length+end.length+1, bundles }
}

// Precompress large surveys once. Patch can serve these as ordinary objects.
function compact(files) {
  const names = ['city','soho','horizon','atlas']
  for (const name of names) {
    const resource = 'data/'+name+'.json'
    const b=files.get(resource)
    assert(b && !files.has('data/'+name+'.bin.gz'))
    const compressed=zlib.gzipSync(b,{level:9})
    assert(zlib.gunzipSync(compressed).equals(b))
    files.set('data/survey-'+name+'.bin',compressed)
    files.delete(resource)
  }
  const unzip="new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()"
  let main=files.get('main.js').toString()
  main=replaceOnce(main,'const json=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject(Error(u+\' \'+r.status)))',
    "const json=u=>{const pack=/^data\\/(city|soho|horizon)\\.json$/.exec(u);return fetch(pack?'data/survey-'+pack[1]+'.bin':u).then(r=>r.ok?(pack?"+unzip+":r.json()):Promise.reject(Error(u+' '+r.status)))}")
  files.set('main.js',encoded(main))
  const read = "const readPacked = r => "+unzip
  let atlas=files.get('city/atlas.js').toString().replaceAll('data/atlas.json','data/survey-atlas.bin')
  atlas=replaceOnce(atlas,"if(typeof document==='undefined'){",read+"\nif(typeof document==='undefined'){")
  atlas=replaceOnce(atlas,'pack(await response.json())','pack(await readPacked(response))')
  atlas=replaceOnce(atlas,"pack(await (await fetch('data/survey-atlas.bin')).json())","pack(await readPacked(await fetch('data/survey-atlas.bin')))")
  files.set('city/atlas.js',encoded(atlas))
}
function credits(files, audio, full) {
  let copy = files.get('credits.html').toString()
  const cast=full?'The fitted player, taxi outfit and cyclist portrait appear with recorded footsteps, street ambience, engines and impacts.':
    'This build uses a procedural player and synthesized footsteps, vehicle sounds and collisions. Some credits describe optional work.'
  copy = copy.replace(/<p><b>Source edition\.<\/b>[^]*?<\/p>/, '<p><b>Browser edition.</b> '+
    (audio?'The original title theme, dialogue, activity sounds and instruments are included. ':'')+cast+'</p>')
  if(audio) copy=copy
    .replace('Optional street and vehicle recordings','Street and vehicle recordings')
    .replace('Music and optional instruments','Music and instruments')
    .replace('The base game synthesizes six menu effects. The optional instrumental','The instrumental')
    .replace(/<p>These recordings are credited for players[^]*?<\/p>/,'')
  if(full) copy=copy.replace('In the full game, the','The')
  // Links open in the local edition. In a sandbox list the source address
  // next to the work, so credits remain useful even when popups are blocked.
  copy = copy.replace(/<a href="([^"]+)"[^>]*>([^]*?)<\/a>/gi,(_,url,label)=>
    '<span class="credit-name">'+label+'</span> <details class="credit-source"><summary>Source</summary><code>'+url+'</code></details>')
  assert(!/<a [^>]*href|<(?:script|iframe)\b/i.test(copy))
  files.set('credits.html',encoded(copy))
  let html = files.get('index.html').toString()
  html=html.replaceAll('href="credits.html" target="_blank" rel="noopener"', 'href="credits.html" data-open-credits')
    .replaceAll('sources ↗','sources').replaceAll('credits ↗','credits')
  if(!audio)html=html.replace('<div class="mn-kicker">Title music</div><p>Crossing Canal</p>','')
  html=replaceOnce(html,'<script src="map-pages.js">','<script src="reader.js"></script>\n<script src="map-pages.js">')
  files.set('index.html',encoded(html))
  files.set('reader.js',encoded(file('reader.js')))
}
function make(base, extras, full=false) {
  assert(!full||extras,'The full game requires an external, authorized asset directory')
  const selected=full?fullSelection:selection
  const q=assets.scan(base,extras||null,extras?{only:selected.join(',')}:{})
  assert.deepEqual(q.different, [],'A selected file differs from its recorded digest')
  assert.deepEqual(q.inactive, [])
  if(extras) assert.deepEqual(q.provided.slice().sort(),selected.map(n=>'data/'+n),'A required build asset is missing')
  if(full) {
    assert.deepEqual(q.missing,[])
    assert.deepEqual(assets.flags(q.missing),{driver:true,fittedDriver:true,cycleHead:true,missing:[]})
  }
  const files=q.files
  for(const name of ['PLAY.cmd','START-HERE.txt','server.cjs','THREE-LICENSE.txt'])assert(files.delete(name))
  assert(files.get('credits.html').includes('Copyright (c) 2026 Blendi'))
  assert(files.get('credits.html').includes('three.js')||files.get('credits.html').includes('Three.js'))
  const performance=full?streetLife.pack(files,replaceOnce):undefined
  const map=mapPages(files), js=scripts(files)
  compact(files)
  credits(files,!!extras,full)
  const catalog=[]
  for(const [name,b] of [...files].sort(([a],[b])=>a<b?-1:a>b?1:0)){
    assert.match(name,/^(?:(?:city|data|districts|parts)\/)?[\w.-]+\.(?:html|css|js|webp|png|jpg|bin|ogg|json)$/)
    assert(b.length)
    if(name.endsWith('.js'))new vm.Script(b.toString(),{filename:name})
    catalog.push({path:name,sha256:sha(b),size:b.length})
  }
  const info={ map, js, performance, audio:q.provided.filter(n=>!n.endsWith('.bin')).sort(),
    characters:q.provided.filter(n=>n.endsWith('.bin')).sort(), fallback:q.missing.slice().sort(), changed:q.changed,
    count:catalog.length, bytes:catalog.reduce((n,f)=>n+f.size,0), sha256:sha(JSON.stringify(catalog)), catalog }
  return {files,info}
}
function build(output, extras, full=false) {
  assert(output,'Pass a new folder outside the repository')
  const dir = path.resolve(output)
  const parent = fs.realpathSync(path.dirname(dir))
  const rel=path.relative(fs.realpathSync(root),parent)
  assert(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Choose a sibling of the repository')
  assert(!fs.existsSync(dir),'Choose a new output folder')
  const {files,info}=make(root,extras?fs.realpathSync(extras):null,full)
  fs.mkdirSync(dir)
  fs.mkdirSync(path.join(dir,'dist'))
  for(const [name,b] of files){
    const where=path.join(dir,'dist',name)
    fs.mkdirSync(path.dirname(where),{recursive:true})
    fs.writeFileSync(where,b,{flag:'wx'})
    assert(fs.readFileSync(where).equals(b))
  }
  fs.copyFileSync(path.join(root,'patch.json'),path.join(dir,'patch.json'),fs.constants.COPYFILE_EXCL)
  fs.writeFileSync(path.join(dir,'build.json'),JSON.stringify(info,null,2)+'\n',{flag:'wx'})
  console.log(JSON.stringify({count:info.count,bytes:info.bytes,sha256:info.sha256,tiles:info.map.tiles,
    pages:info.map.pages,scripts:info.js.after,extras:info.audio.length+info.characters.length,
    performance:info.performance,modified:info.changed}))
}
if(require.main===module){
  const [output,option,folder,...extra]=process.argv.slice(2)
  assert(output&&!extra.length&&(option===undefined||(['--sound','--full-game'].includes(option)&&folder)),
    'node tools/web.cjs ../game [--sound ../authorized | --full-game ../authorized]')
  build(output,folder,option==='--full-game')
}
module.exports={make,selection,fullSelection,build,mapPages}
