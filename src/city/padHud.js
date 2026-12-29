// In-place controller hints. Keyboard prompts and game-owned labels stay
// intact so changing input or unplugging a controller is reversible.
;(()=>{
'use strict'
const $=id=>document.getElementById(id)
const one=selector=>document.querySelector(selector)
const modes=new Set(['play','drive','sport','photo','menu','dialog'])
const stock=new Map([
  ['explore',8],['play-toggle',12],['drive','KeyV'],['fly','KeyF'],
  ['ride','KeyT'],['deck-hint',18],['river-side','KeyX'],['river-seat','KeyC'],['river-shore','KeyE'],
  ['bus-offer','KeyE'],['bus-seat','KeyC'],['carriage-view','KeyC'],['carriage-trot',7],
  ['yacht-view','KeyC'],['new-book','KeyB'],['shelve','KeyE'],['motor-camera','KeyC'],
  ['motor-exit','KeyV'],['motor-lights','KeyL']
])
for(const id of ['elevator','bike-offer','market-offer','climb','karaoke','viewfinder','rink-hud'])stock.set(id,'KeyE')
const controls=[18,7,6,0,3,1,4,19,5,11,10,2,14,15,13]
const driving=['Steer','Accelerate','Brake / reverse','Handbrake','Exit','Hold to reset','Brake assist',
  'Look','Camera','Look back','Horn','Headlights','Signal left','Signal right','Hazard lights']
const nav=[[20,'Move'],[0,'Select'],[1,'Back']]
let state,lastDrive
function el(tag,cls,text){
  const item=document.createElement(tag)
  if(cls)item.className=cls
  if(text)item.textContent=text
  return item
}
function key(index){
  const full=state.pad.label(index)
  const face=index<4,ps=state.kind==='ps'
  const type=face?(ps?'symbol':'face'):index<6?'shoulder':index<8?'trigger':index<10?'system':
    index<12?'press':index<16?'arrow':index<18?'system':index<20?'stick':'direction'
  const name=index===18?'L':index===19?'R':index===20?'✚':index===9?'☰':full
  const extra=index===8?(ps?' cp-create':' cp-view'):''
  const k=el('kbd','cp-key cp-'+type+extra,name)
  const meaning=type==='press'?'Press '+full:full
  k.setAttribute('aria-label',meaning)
  k.title=meaning
  return k
}
function pair(row,indices,label){
  const tag=el('span','cp-hint')
  for(const index of Array.isArray(indices)?indices:[indices])tag.append(key(index))
  tag.append(document.createTextNode(label))
  row.append(tag)
}
function strip(name,items){
  const row=el('div','cp-strip cp-'+name)
  for(const [i,label] of items)pair(row,i,label)
  return row
}
function mount(parent,node,before=null){
  if(!parent)return
  parent.insertBefore(node,before)
  state.added.push(node)
}
function mute(node){
  if(!node)return
  node.classList.add('cp-muted')
  state.muted.push(node)
}
function reset(){
  if(!state)return
  for(const n of state.added)n.remove()
  for(const n of state.muted)n.classList.remove('cp-muted')
  document.body.removeAttribute('data-pad-hud')
  state=null
}
// A few status lines are rewritten by their owners during play. Mirror
// only known keyboard instructions. Keep scores and feedback verbatim.
function caption(node,convert){
  if(!node)return
  let last,alternate
  state.notes.push(()=>{
    const original=node.textContent
    if(original===last)return
    last=original
    const value=convert(original)
    if(!value&&!alternate)return
    if(!alternate){
      alternate=el(node.localName,node.className+' cp-caption')
      mute(node)
      mount(node.parentElement,alternate,node.nextSibling)
    }
    node.classList.toggle('cp-muted',!!value)
    alternate.hidden=!value
    if(value)alternate.textContent=value
  })
}
function idx(code,otherwise){
  return state.byKey.get(code)??otherwise
}
function button(parent,id){
  if(!parent||id==null)return
  const prev=parent.querySelector('kbd:not(.cp-key)')
  if(prev)mount(prev.parentElement,key(id),prev.nextSibling)
}
function textButton(parent,id){
  if(parent&&id!=null)mount(parent,key(id))
}
function hints(list,order,omit,limit){
  const out=[]
  for(const index of order){
    const item=list.find(([i])=>i===index)
    if(!item||!item[2]||omit.has(item[1]))continue
    out.push([index,item[2]])
    if(out.length===limit)break
  }
  return out
}
function gameplay(list){
  for(const [id,code] of stock){
    const current=id==='bus-offer'&&state.pad.k?.railRide?.riding?'KeyT':code
    button($(id),typeof current==='number'?current:idx(current))
  }
  button(one('#cage .cage-prompt'),idx('KeyE'))
  button(one('#rally .join'),idx('KeyE'))
  for(const code of ['J','K'])button(one('#fare-panel [aria-keyshortcuts="'+code+'"]'),idx('Key'+code))
  // Use the actual action offered now. The same key may represent
  // interacting with an exhibit, standing from a chair, or leaving a ride.
  const p=state.pad,k=p.k||{}
  const short=code=>p.label(idx(code,0))
  // Direction lines and footnotes carry separate instructions during a
  // courier run, taxi transfer or trial. Leave road names and scores alone.
  const instructions=t=>{
    const text=t.replace(/Hold (Space|Brake) to speed up/,'Hold '+short('Space')+' to speed up')
      .replace(/^Space(?= +· +Brake to stop)/,short('Space'))
      .replace(/\bW to (ride|follow|start)\b|↑ to (ride|start)\b/,x=>p.label(7)+x.slice(1))
      .replace(/\bS(?= to (?:stop|brake|back up)| +· +Brake to deliver| (?:and wait|to stay) here)|↓(?= to back up)/,p.label(6))
      .replace(/Shift to sprint|Hold Sprint/,'Hold '+p.label(0)+' to sprint')
    if(text!==t)return text
  }
  caption(one('#fare-panel .fare-detail'),instructions)
  caption(one('#fare-panel .fare-order span'),instructions)
  if(k.skiff)caption($('ride-name'),t=>t.includes('Shift to speed up')&&t.replace('Shift',p.label(7)))
  if(p.w?.stairState?.())caption(one('#climb span'),t=>t.includes('W/S')&&t.replace('W/S',p.label(18)))
  if(p.context==='drive'){
    if(list.some(b=>b[1]==='KeyZ'))lastDrive=list.filter(b=>b[1]!=='KeyJ'&&b[1]!=='KeyK')
    const controls=hints(list,[18,7,6,0,11],new Set(),5)
    for(const row of controls)if(row[1]==='Brake / reverse')row[1]='Brake'
    if(controls.length)mount($('motor-controls'),strip('drive',controls),$('motor-keys'))
    return
  }
  if(k.scope){
    textButton($('scope-in'),idx('Equal'))
    textButton($('scope-out'),idx('Minus'))
    return
  }
  if(k.seated==='rose'){
    textButton($('back-page'),idx('ArrowLeft'))
    textButton($('next-page'),idx('ArrowRight'))
    return
  }
  if(k.rink?.active){
    const line=strip('ice',[[18,'Carve'],[7,'Push'],[6,'Brake']])
    line.classList.add('rink-keys','panel')
    mount($('rink-hud'),line)
    return
  }
  if(k.skiff?.radio){
    const boat=$('regatta')
    if(boat)mount(boat,strip('boat',[[18,'Steer / trim']]),boat.firstElementChild)
    return
  }
  const air=k.flying&&idx('KeyF')===1
  const order=air?[18,7,6,4,1,19]:[18,19,7,6,0,1,2,5,10]
  const picks=hints(list,order,new Set(['KeyJ','KeyK','KeyT']),7)
  // An action at the reticle already has an invitation in a gold panel.
  const items=picks.filter(([i,t])=>!(i===idx('KeyE')&&t!=='Interact'&&i!==1))
  if(!items.length)return
  items.push([9,'Pause'])
  const line=strip('walk',items)
  line.setAttribute('aria-label','Controller')
  mount(air?$('alt'):$('dock'),line)
}
function sports(){
  const p=state.pad,shoot=idx('Space',7),hit=p.label(shoot),center=p.label(idx('KeyW',0))
  button(one('#cage .cage-exit'),idx('KeyE',1))
  button(one('#cage .cage-again'),idx('KeyR',shoot))
  button(one('#rally .leave'),idx('KeyE',1))
  caption(one('#cage .cage-copy'),t=>/^Hold (Space|to shoot)/.test(t)?'Hold '+hit+' to shoot':'')
  caption(one('#cage .cage-release p'),t=>t.startsWith('Press S')?center+'  Center aim':'')
  caption(one('#rally .hint'),t=>{
    if(/play again/i.test(t))return p.label(idx('KeyR',0))+'   Play again'
    if(/Space|A D|Swipe|Tap/.test(t))return /swing|click|Tap/.test(t)?'Left stick  Aim     '+hit+'  Swing':'Left stick  Aim and depth'
  })
}
function photography(list){
  const navPage=list.some(([i])=>i===20)
  const album=$('ph-album'),reading=album&&!album.hidden
  if(reading){
    const directions=one('#ph-pages>p:not(.cp-caption)')
    if(directions&&directions.querySelector('kbd')){
      mute(directions)
      mount(directions.parentElement,el('p','cp-caption','Choose a preview to visit its location. Take a photo there to collect it. Match the listed conditions for a star.'),directions)
    }
  }
  const actions=i=>list.find(b=>b[0]===i)?.[2]
  if(navPage){
    const bar=strip('camera-nav',[[20,actions(20)||'Navigate'],[0,'Select'],[1,actions(1)||'Back']])
    mount(reading?album:$('ph-lens'),bar)
    return
  }
  const all=[]
  for(const i of [0,1,18,19,4,6,2,3,11,12,14,13]){
     if(!actions(i))continue
     if(i===4||i===6)all.push([[i,i+1],i===4?'Height':'Zoom'])
     else all.push([i,i===12?'Hide':actions(i)])
  }
  if(all.length){
    mount($('ph-instructions'),strip('camera',all))
    const bottom=$('ph-bottom')
    if(bottom)mount(bottom,strip('compact',all.slice(0,2)),bottom.firstElementChild)
  }
}
function menu(){
  const panel=$('city-menu')
  if(!panel)return
  const scene=$('city-scene')
  if(scene&&!scene.hidden)button($('city-camera'),3)
  else if(!$('game-pick')?.hidden){
    textButton($('activity-find'),2)
    // Card shortcuts describe the controls after travel. Keep the first
    // action here; the live bindings will appear at the destination.
    for(const kbd of panel.querySelectorAll('#activity-results strong kbd')){
       const label=kbd.parentElement,first=label.textContent.slice(kbd.textContent.length).split('·')[0].trim()
       if(!first)continue
       mute(label)
       mount(label.parentElement,el('strong','cp-caption',first),label.nextSibling)
    }
  }else{
    const rec=panel.querySelector('.game-record')
    if(rec?.textContent.startsWith('C changes')){
      mute(rec)
      mount(rec.parentElement,el('div','game-record','Change camera, follow landmarks or leave the tour at any point.'))
    }
  }
  mount(panel,strip('tabs',[...nav,[[4,5],'Tabs']]))
}
function dialog(){
  const lift=$('lift-menu')
  if(lift?.open){
    const where=lift.querySelector('.directions')
    if(!where)return
    mute(where.querySelector('span'))
    mount(where,strip('lift',[[20,'Floor'],[0,'Ride']]),$('lift-cancel'))
    textButton($('lift-cancel'),1)
    return
  }
  const manual=$('drive-help')
  if(!manual?.open)return
  const legend=el('dl','cp-manual')
  for(const i of [0,8,1,9,2,10,3,11,4,12,5,13,6,14,7]){
    const index=controls[i],item=lastDrive?.find(b=>b[0]===index)
    const dd=el('dd'),label=item?.[2]||driving[i]
    if((item?.[3]??(index===11||index===4))&&index!==0)dd.append('Hold ')
    dd.append(key(index))
    legend.append(el('dt','',label),dd)
  }
  const end=manual.querySelector('.manual-actions')
  mount(manual,legend,end)
  if(state.pad.k?.fares?.active){
    const note=el('div','cp-signal')
    note.append('Hold ',key(4),' and press ',key(14),' or ',key(15),' to signal during a fare.')
    mount(manual,note,end)
  }
  mount(manual,strip('manual-nav',nav),end)
}
// Stable input generates no writes or computed-layout requests. Compare
// the tuple fields rather than references; several providers create new
// arrays every frame, and function-valued bindings have no keyboard label.
function anchor(mode){
  if(mode==='menu'){
    const scene=$('city-scene')
    if(scene&&!scene.hidden)return scene
    const page=$('game-pick')?.hidden?'game-routes':'activity-results'
    return $(page)?.firstElementChild
  }
  if(mode==='dialog')return $('lift-menu')?.open?$('lift-menu'):$('drive-help')
  if(mode==='photo')return $('ph-album')?.hidden?$('ph-bottom'):one('#ph-pages>p:not(.cp-caption)')
  if(mode==='sport')return $('cage')?.hidden?$('rally'):$('cage')
  return $('rink-hud')
}
function same(p,list,owner){
  if(!state||state.kind!==p.kind||state.mode!==p.context||owner!==state.owner||state.list.length!==list.length)return false
  for(let i=0;i<list.length;i++){
    const row=list[i],a=state.list[i]
    if(a[0]!==row[0]||a[3]!==row[3]||
       (typeof a[1]==='string'||typeof row[1]==='string')&&a[1]!==row[1])return false
    if(a[2]!==row[2]){
      // The original offer owns changing times, levels and fare totals.
      if(a[1]==='KeyJ'||a[1]==='KeyK'||a[1]==='KeyT')continue
      if(a[1]==='KeyE'&&a[0]===2&&a[2]!=='Interact'&&row[2]!=='Interact')continue
      return false
    }
  }
  return true
}
window.CityPadHud=function CityPadHud(p,bindings=[]){
  if(!p?.active||!modes.has(p.context)){reset();return}
  const mode=p.context,owner=anchor(mode)
  if(!same(p,bindings,owner)){
    reset()
    const list=bindings.map(b=>b.slice()),byKey=new Map()
    for(const [i,code] of list)if(typeof code==='string')byKey.set(code,i)
    state={pad:p,kind:p.kind,mode,owner,list,byKey,notes:[],added:[],muted:[]}
    document.body.setAttribute('data-pad-hud',mode)
    if(mode==='menu')menu()
    else if(mode==='dialog')dialog()
    else if(mode==='photo')photography(list)
    else if(mode==='sport')sports()
    else gameplay(list)
  }
  for(const note of state.notes)note()
}
})()
