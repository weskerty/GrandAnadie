'use strict'
;(()=>{
 const by=id=>document.getElementById(id),all=(node,css)=>Array.from(node.querySelectorAll(css)),one=(node,css)=>node.querySelector(css)
 const Q=window.CityQuality,home=by('home'),load=by('load'),fps=by('mn-fps')
 const option=new URLSearchParams(location.search)
 const startup=performance.now()
 let inGame=false,started=false,failed=false,screen='main',apply='',selection=Q.choice
 let release,gate=new Promise(done=>{release=done})
 let timer,sceneIndex=0,previous=null,photo='',nextPhoto=0,unlocked=false
 let master=Q.read('sound','1')!=='0',music=Q.read('music','1')!=='0'
 // A single streamed track and a small effect bank. Nothing opens an audio
 // device unless the player presses a key or clicks. M also works before
 // the engine exists, during a transfer and while the pause menu is open.
 let ctx,tune,level,clip,bank,stop,lastTone=0,lastHover=null,playing=false
 const levels={}
 for(const field of all(home,'[data-gain]')){
   const key=field.dataset.gain
   const stored=Number(Q.read('mix.'+key,'100'))
   function levelChanged(v){
     levels[key]=v*.01
     field.value=String(v)
     field.setAttribute('aria-valuetext',v+' percent')
     field.style.setProperty('--amount',v+'%')
     field.previousElementSibling.textContent=v+'%'
   }
   levelChanged(Number.isInteger(stored)&&stored>=0&&stored<=100&&stored%5===0?stored:100)
   field.oninput=()=>{
     levelChanged(Number(field.value))
     Q.write('mix.'+key,field.value)
     if(key==='city')window.walk?.k.setSoundLevel?.(levels.city)
     if(key==='music'&&playing)mix(true)
     if(key==='effects'&&performance.now()-lastTone>95)tone('set')
   }
 }
 ;(function localAudio(){
 const omitted=window.CityAssets?.missing||[]
 const id=x=>document.getElementById(x)
 if(omitted.filter(f=>/-voice(?:-[fm])?\.ogg$/.test(f)).length===7)
    id('mn-city-gain').parentElement.firstElementChild.textContent='City sounds'
 if(!omitted.includes('data/crossing-canal.ogg'))return
 id('mn-music-gain').parentElement.remove()
 document.querySelector('#home [data-toggle="music"]')?.remove()
 const title=[...document.querySelectorAll('#home .mn-kicker')].find(h=>h.textContent.trim()==='Title music')
 if(title?.nextElementSibling){title.textContent='Full edition music';title.nextElementSibling.textContent='Crossing Canal'}
 const message=document.createElement('p')
 message.className='mn-note'
 message.textContent='Menu music is optional in this build. See MISSING_ASSETS.md.'
 id('mn-levels').append(message)
})()
 function localSwitch(ctx,slots){
 const rate=24000,tau=2*Math.PI/rate
 const seconds=Math.max(...Object.values(slots).map(([s,d])=>s+d))
 const clip=ctx.createBuffer(1,Math.ceil(seconds*rate),rate),track=clip.getChannelData(0)
 let seed=7219
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1
 // time (ms), strength, body resonance, decay (ms), surface mix
 const actions={
   point:[.076,[1,.69,1360,8,.33],[10,.28,840,9,.56]],
   select:[.174,[0,.85,490,19,.2],[2,.68,1780,6,.44],[32,.83,342,21,.28],[35,.33,1240,12,.58]],
   back:[.123,[1,.35,1050,18,.68],[9,.65,585,15,.28],[43,.81,278,24,.37]],
   set:[.116,[0,.8,890,12,.33],[6,.59,1420,7,.42],[15,.42,507,11,.21]],
   ready:[.145,[0,.62,345,24,.24],[6,.42,1020,11,.54],[31,.24,1650,28,.99],[58,.18,2250,36,1],[124,.82,475,17,.36],[129,.45,1400,9,.42]],
   go:[.209,[0,.68,294,26,.23],[4,.86,1300,11,.39],[24,.17,1860,29,.96],[46,1,215,36,.28],[50,.54,863,15,.39],[75,.31,450,10,.4]]
 }
 for(const [key,[peak,...parts]] of Object.entries(actions)){
   const [s,d,base]=slots[key],start=Math.round(s*rate),n=Math.floor((d-.032)*rate)
   const v=track.subarray(start,start+n)
   for(const [ms,size,hz,decay,surface] of parts){
     const offset=Math.round(ms*rate/1000),samples=decay*rate/1000
     // Two lossy resonators plus band-limited surface noise.
     const a=Math.exp(-1.55/samples),b=Math.exp(-2.4/samples)
     const c=2*a*Math.cos(hz*tau),e=2*b*Math.cos(hz*tau*2.78)
     const low=Math.sin(hz*tau),high=Math.sin(hz*tau*2.78),fade=Math.exp(-.88/samples)
     let x=0,y=0,u=0,w=0,dust=0,bed=0,tail=1,leaf=0
     const length=Math.min(n-offset,Math.ceil(6*samples))
     for(let i=0;i<length;i++){
       dust+=.42*(random()-dust);bed+=.082*(dust-bed)
       const edge=dust-bed,hit=(i<5?Math.sin(i*.78)/3:0)+edge*tail*tail*.11
       leaf+=.31*(Math.max(0,random()-.78)*4.55-leaf)
       const m=c*x-a*a*y+hit*low
       const h=e*u-b*b*w+hit*high
       y=x;x=m;w=u;u=h
       const swipe=(1-surface*.96)*(.585*x+.302*u)+edge*(.33+surface*1.04)*(1.1+leaf)*tail
       v[i+offset]+=size*swipe*Math.min(1,i/8,(length-i)/80)
       tail*=fade
     }
   }
   // Short, damped reflections in the switch body.
   for(let i=127;i<n;i++)v[i]+=v[i-127]*.093-v[i-66]*.067+v[i-101]*.082
   let top=1e-6
   for(let i=0;i<n;i++)top=Math.max(top,Math.abs(v[i]))
   const amp=peak/(base*top)
   for(let i=0;i<n;i++)v[i]*=amp
 }
 return clip
}
 const sprite={
   point:[.047,.25,1.6],select:[1.493,.24,.37],back:[3.04,.27,1.6],
   set:[4.486,.252,.38],ready:[5.95,.65,.64],go:[7.48,.39,.23]
 }
 function preload(){
   if(window.CityAssets?.missing?.includes('data/ticket-press.ogg'))return
   if(!bank&&location.protocol!=='file:')bank=fetch('data/ticket-press.ogg').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
   return bank
 }
 function tone(name){
   if(!master||!ctx||!levels.effects||document.hidden||!clip)return
   const start=performance.now()
   if(name==='point'&&start-lastTone<93)return
   lastTone=start
   clip.then(b=>{
     if(!b||!master||document.hidden||performance.now()-start>520||ctx.state!=='running')return
     const [offset,duration,base]=sprite[name],gain=base*levels.effects
     const source=ctx.createBufferSource(),amp=ctx.createGain(),t=ctx.currentTime
     source.buffer=b
     amp.gain.setValueAtTime(gain,t)
     amp.gain.setValueAtTime(gain,t+duration-.03)
     amp.gain.linearRampToValueAtTime(0,t+duration)
     source.connect(amp).connect(ctx.destination)
     source.start(t,offset,duration)
   }).catch(()=>{})
 }
 function mix(adjust=false){
   if(!ctx||!tune)return
   const audible=master&&music&&!document.hidden&&!failed&&(!inGame||home.open)
   if(audible===playing&&!(adjust===true&&audible))return
   playing=audible
   clearTimeout(stop)
   const now=ctx.currentTime,g=level.gain
   g.cancelScheduledValues(now)
   g.setValueAtTime(g.value,now)
   if(playing){
     g.linearRampToValueAtTime((inGame?.29:.42)*levels.music,now+(adjust===true?.055:.55))
     if(tune.paused)tune.play().catch(()=>{playing=false})
   }else{
     const fade=!master||!music||document.hidden?.06:1
     g.linearRampToValueAtTime(0,now+fade)
     stop=setTimeout(()=>{if(!playing)tune.pause()},fade*1000+60)
   }
 }
 function audioState(){
   // A pending or blocked resume is not an audible device. Keep the
   // controller hint up until an actual browser interaction unlocks it.
   unlocked=!!ctx&&ctx.state==='running'
   const hint=by('mn-audio-hint')
   if(hint)hint.hidden=!window.CityPad?.active||!master||unlocked
 }
 function unlock(){
   if(!master)return
   try{
     if(!ctx){
       ctx=new AudioContext({latencyHint:'interactive'})
       ctx.onstatechange=audioState
       clip=window.CityAssets?.missing?.includes('data/ticket-press.ogg')
          ?Promise.resolve().then(()=>localSwitch(ctx,sprite)).catch(()=>null)
          :preload()?.then(a=>a?ctx.decodeAudioData(a):null).catch(()=>null)
       bank=null
       if(!window.CityAssets?.missing?.includes('data/crossing-canal.ogg')){
         tune=new Audio('data/crossing-canal.ogg')
         tune.loop=true
         level=ctx.createGain()
         level.gain.value=0
         ctx.createMediaElementSource(tune).connect(level).connect(ctx.destination)
       }
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
     audioState()
     mix()
   }catch{}
 }
 function status(){
   for(const b of [...all(home,'.mn-audio'),...all(load,'.mn-audio')]){
     b.setAttribute('aria-pressed',String(master))
     b.lastElementChild.textContent=master?'Sound on':'Sound off'
   }
   for(const b of all(home,'[data-toggle]')){
     const v={fps:Q.fps,music,master,hud:!document.body.classList.contains('clear')}[b.dataset.toggle]
     b.setAttribute('aria-pressed',String(v))
     b.lastElementChild.textContent=v?'On':'Off'
   }
   fps.hidden=!inGame||!Q.fps
   if(!fps.hidden)showFps(window.walk?.stats.fps)
   window.CityPad?.labels?.()
 }
 function sync(v,save=true){
   master=!!v
   if(save)Q.write('sound',master?'1':'0')
   status()
   mix()
 }
 function mute(){
   const b=by('sound')
   if(b?.onclick&&!b.disabled)b.click()
   else sync(!master)
   if(master){unlock();tone('set')}
 }
 function press(e){
   if(!e.isTrusted||e.metaKey||e.ctrlKey||e.altKey)return
   if(e.type==='keydown'&&(e.repeat||e.code==='KeyM'||e.code==='Escape'))return
   if(e.target?.closest?.('.mn-audio,#sound,[data-toggle="master"]'))return
   if((!inGame||home.open||e.target?.closest?.('button,dialog[open]'))&&(!unlocked||ctx?.state==='suspended'||home.open&&!playing&&music))unlock()
 }
 document.addEventListener('pointerdown',press,true)
 document.addEventListener('pointerup',press,true)
 document.addEventListener('keydown',press,true)
 document.addEventListener('visibilitychange',()=>{mix();Q.reset()})
 window.addEventListener('pagehide',()=>{tune?.pause();playing=false})
 window.addEventListener('pageshow',mix)
 for(const b of all(document,'.mn-audio'))b.onclick=mute
 function hover(e){
   const b=e.target.closest?.('button,a')
   if(b&&b!==lastHover&&!b.disabled){lastHover=b;tone('point')}
 }
 for(const name of ['pointerover','focusin'])home.addEventListener(name,hover)
 document.addEventListener('click',e=>{
   if(!inGame||!e.isTrusted||home.open)return
   if(e.target.closest?.('#options button:not(#sound),#city-menu button,#guide button,#drive-help button'))tone('select')
 },true)

 const album=[
   ['sky','Midtown'],['square','Times Square'],['park','Central Park'],
   ['terminal','Grand Central'],['soho','Greene Street'],['harbor','New York Harbor']
 ]
 const stops=[
   ['1','Greene Street','SoHo','Walk','soho','Click to look around. Move with WASD, hold Shift to run and press Space to jump.'],
   ['drive/fifth','Fifth Avenue','Midtown','Drive','sky','Accelerate with W, steer with A and D, and use S to brake. Press I for driving controls.'],
   ['bethesda','Bethesda Fountain','Central Park','Walk','park','Press G to find Bow Bridge or the zoo. You can jump straight there or follow the paths.'],
   ['times','Times Square','Theater District','Walk','square','Press N to change the time of day or try the lights after rain.'],
   ['concourse','Grand Central','Midtown East','Walk','terminal','Press U to find a train, a ferry, a taxi shift or a bike delivery.'],
   ['platform','Canal Street','J train to Bowery','Take the J','soho','Press E at an open door to board. Walk the aisle with WASD or press C to take a seat.'],
   ['ride/liberty/3','Liberty Island','New York Harbor','Ferry','harbor','Use WASD to walk on deck. Press T to return to shore.'],
   ['midtown-air','Midtown skyline','Above Manhattan','Fly','sky','Use WASD to fly. Space climbs, Ctrl descends and F lands you at street level.'],
   ['activities','Activities','Manhattan','All rides & jobs','square','Explore by activity. Search for a ride, pick a destination and jump in.']
 ]
 function consejo(e,t){
   e.textContent=t
   if(t!==hints[1])return
   const a=document.createElement('a')
   a.href='https://patch.gg/games/blendi/manhattan';a.target='_blank';a.rel='noopener';a.textContent=t;a.style.color='inherit'
   e.replaceChildren(a)
 }
 function padHints(p){
   if(screen==='controls')guideTab(guideIndex)
   if(!load.isConnected||!started||failed)return
   const tip=one(load,'.mn-tip')
   if(p.active){
     const mode=stopFor(location.hash)[3],b=i=>p.label(i)
     const prefix=mode==='Drive'?b(7)+' to accelerate and '+b(6)+' to brake. ':
        mode==='Fly'?b(7)+' to climb and '+b(6)+' to descend. ':
        mode==='Take the J'?b(2)+' to board at an open door. '+b(5)+' changes seats. ':
        mode==='Ferry'?'Walk on deck with the left stick. '+b(1)+' returns to shore. ':
        mode==='River ferry'?b(5)+' to sit, '+b(2)+' to leave at the nearest pier. ':
        mode==='Ride'?'Look around with the right stick. '+b(1)+' ends the ride. ':
        mode==='Taxi tour'?b(5)+' switches cameras. '+b(3)+' ends the tour. ':
        mode==='Bike'?b(7)+' to pedal and '+b(6)+' to brake. ':
        'Use the left stick to move and the right stick to look. '
     tip.textContent=prefix+'Press '+b(9)+' to pause.'
   }else consejo(tip,hints[Math.random()*hints.length|0])
 }
 const hints=['WASD camina, Shift corre, raton mira, F sube a vehiculos.', 'Basado en Manhattan, de Blendi', 'Llega a una marca de color para usar tiendas, talleres, hospitales y bancos.', 'Con 3 estrellas vienen robots, con 4 un helicoptero y con 5 blindados.', 'En Central Park hay una base con aviones y helicopteros. Tambien hay soldados.', 'En las comisarias guardan un robot de combate. Se puede robar.', 'En el rio hay lanchas de guerra, un yate y un submarino.', 'Hasta 8 jugadores por sala. Con el microfono solo te oyen los que estan cerca.']
 function vista(label){
   return /ferr|river|harbo|boat|liberty|battery|seaport|pier|sail|hudson|water|yacht|island/i.test(label)?'harbor':
    /park|meadow|pond|met |zoo|bethesda|bow bridge|garden|guggenheim/i.test(label)?'park':
    /grand central|concourse|terminal|train|metro|subway|platform/i.test(label)?'terminal':
    /times|broadway|theat|duffy|taxi|neon|night/i.test(label)?'square':
    /soho|greene|canal|nolita|little italy|spring|broome|prince|bowery|chinatown/i.test(label)?'soho':'sky'
 }
 const imageURL=id=>'url("data/vista-'+id+'.webp")'
 function plate(root,id){
   if(root===home)photo=id
   // Hold the last image if an optional photograph is slow or missing.
   const img=new Image(),n=++nextPhoto
   img.onload=()=>{if(n===nextPhoto)root.style.setProperty('--plate',imageURL(id))}
   img.src='data/vista-'+id+'.webp'
 }
 function showPhoto(dir){
   const n=album.length
   sceneIndex=(sceneIndex+dir+n)%n
   const [id,label]=album[sceneIndex]
   plate(home,id)
   by('mn-place-title').textContent=label
 }
 function stopFor(hash){
   const id=hash.replace(/^#/,'')
   const preset=stops.find(a=>a[0]===id)
   if(preset||!id)return preset||stops[0]
   if(/^drive/.test(id))return [id,'On the road','Manhattan','Drive','sky',stops[1][5]]
   if(id==='bowery-return')return [id,'Bowery','J train to Canal Street','Take the J','soho',stops[5][5]]
   if(/^ride\/(whitehall|liberty)\//.test(id))return [id,'On the water','New York Harbor','Ferry','harbor',stops[6][5]]
   if(/^ride\/(eastRiver|southBrooklyn|astoria|soundview)\//.test(id))return [id,'On the water','East River','River ferry','harbor','Press C to sit, X to change sides or E for the nearest pier.']
   if(id.startsWith('ride/')||id==='carousel')return [id,'On a ride','Manhattan','Ride',vista(id),'Use the mouse to look around. Press T to end the ride.']
   if(/^courier(?:\/|$)/.test(id))return [id,'Bike courier','Manhattan','Bike','square','Press W to pedal and S to brake. Stop at each delivery pin.']
   if(/^tour(?:\/|$)/.test(id))return [id,'Taxi ride','Manhattan','Taxi tour','square','Press C to switch cameras or V to leave the tour.']
   if(/^(taxi|trial)(?:\/|$)/.test(id))return [id,id.startsWith('taxi')?'Taxi shift':'Time trial','Manhattan','Drive','square',stops[1][5]]
   return [id,'Manhattan','New York City','Explore',vista(id),hints[0]]
 }
 function landing(hash){
   const [id,title,area,mode,pic,tip]=stopFor(hash)
   by('mn-stop').textContent=title
   by('mn-area').textContent=area
   plate(load,pic)
   let step=0
   const messages=[tip,...hints.filter(t=>t!==tip)]
   const help=one(load,'.mn-tip')
   help.textContent=tip
   if(window.CityPad?.active)padHints(CityPad)
   clearInterval(timer)
   timer=setInterval(()=>{
      if(!document.hidden&&!load.classList.contains('preview')&&!window.CityPad?.active)consejo(help,messages[++step%messages.length])
   },9000)
 }
 function showFps(rate){
   if(!fps.hidden)fps.textContent=(rate>0?rate:'–')+' fps   ·   '+Q.label(Q.tier)+(Q.scale<.999?'   '+Math.round(100*Q.scale)+'%':'')
 }
 const bindings=[
   ['Explore',[
     ['Move','W A S D',18],['Look','Mouse',19],['Run','Shift',7],['Jump','Space',0],
     ['Interact','E',2],['Drive','V',3],['Change camera','C',5],['Fly','F',4],
     ['Find activities','U',12],['Open the map','G',8],['Pause','Esc',9],
     ['Weather / photo','N / P',9,'Via ']
   ]],
   ['Drive',[
     ['Accelerate','W',7],['Brake or reverse','S',6],['Steer','A / D',18],['Handbrake','Space',0],
     ['Change camera','C',5],['Look back','X',11],['Horn','B',10],['Headlights','L',2],
     ['Signals',', / .',[14,15]],['Hazards','/',13],['Brake assist','Z',4,'Hold '],['Reset car','R',1,'Hold '],['Get out','V',3]
   ]],
   ['Bike',[
     ['Ride / get off','E',2],['Steer','A / D',18],['Pedal','W',7],['Brake','S',6],
     ['Sprint','Shift',0],['Ring bell','B',1],['Change camera','C',5],['Look','Mouse',19],
     ['Find courier jobs','U',12],['Next route','K',15],['Restart / retry','J',14]
   ]],
   ['Rides',[
     ['Ferry / tram','T',13],['Walk on deck','W A S D',18],['Step ashore','T',1],
     ['River ferry seat','C',5],['Nearest pier','E',2],
     ['Board a train','E',2],['Walk the J aisle','W A S D',18],['Skip to next stop','T',13],
     ['Seat / taxi view','C',5],['Board a bus','E',2],['Request bus stop','E',2],
     ['Use an elevator','E',2],['Confirm floor','E',0],['Leave taxi tour','V',3]
   ]],
   ['Fly',[
     ['Take off','F',4],['Fly','W A S D',18],['Look','Mouse',19],['Climb','Space',7],['Descend','Ctrl',6],
     ['Boost','Shift',4,'Hold '],['Land','F',1],['Map','G',8],['Find activities','U',12]
   ]],
   ['Map',[
     ['Open map','G',8],['Pan','Drag',18],['Zoom','Wheel',[6,7]],['Point or pick','Click',0],
     ['Places','List',2],['Search','Type',3],['Categories','Tabs',[4,5]],['Recenter','Locate',10],
     ['Directions & tools','Map tools',11],['Back','Esc',1]
   ]]
 ]
 let guideIndex=0,guideFrom='main'
 function guideTab(index){
   guideIndex=(index+bindings.length)%bindings.length
   for(const b of all(by('mn-sections'),'button'))b.setAttribute('aria-pressed',String(+b.dataset.chapter===guideIndex))
   const pad=window.CityPad,rows=by('mn-inputs')
   const glyph=i=>pad?.label(i)||String(i)
   rows.replaceChildren()
   const input=pad?.kind==='ps'?'PlayStation':'Xbox'
   for(const [action,key,button,prefix] of [['Action','Keyboard',input],...bindings[guideIndex][1]]){
     const row=document.createElement('div')
     const label=typeof button==='string'?button:(prefix||'')+(Array.isArray(button)?button.map(glyph).join(' / '):glyph(button))
     for(const text of [action,key,label]){
       const span=document.createElement('span')
       span.textContent=text
       row.append(span)
     }
     rows.append(row)
   }
 }
 function stepGuide(delta){
   guideTab(guideIndex+delta)
   one(by('mn-sections'),'[aria-pressed="true"]').focus()
   tone('point')
 }
 for(const [i,[name]] of bindings.entries()){
   const b=document.createElement('button')
   b.type='button';b.textContent=name;b.dataset.chapter=i
   by('mn-sections').append(b)
 }
 const pages=all(home,'[data-page]'),fields=by('mn-tiers')
 function settings(){
   const descriptions={
     high:'Full resolution, reflections, long views and fine shadows.',
     balanced:'Lighter lighting and shadows with fewer distant details.',
     low:'Lower resolution, shorter street detail and simpler distant crowds.',
     auto:'Adjusts resolution while you play. Your device sets the initial quality.'
   }
   for(const b of all(fields,'button'))b.setAttribute('aria-pressed',String(b.dataset.tier===selection))
   const running=inGame&&selection===Q.choice,chosen=Q.label(running?Q.tier:Q.resolve(selection))
   by('mn-hud-button').hidden=!inGame
   const request=one(home,'[data-to="apply"]')
   request.hidden=!inGame||selection===Q.choice
   let line=descriptions[selection]
   if(selection==='auto')line=chosen+' · '+line
   if(running&&Q.constrained)line+=' Try a lower mode for smoother play.'
   if(!request.hidden)line+=' Restart to apply.'
   by('mn-detail').textContent=line
   status()
 }
 function go(page,back=false){
   const active=page==='exit'||page==='apply'?'confirm':page
   if(active==='options'){
     if(screen==='main')selection=Q.choice
     settings()
   }
   if(active==='controls'){
     guideFrom=screen
     const w=window.walk,k=w?.k,car=w?.motor?.()
     const riding=k?.passenger||k?.skiff||k?.carousel||k?.tram?.riding||k?.railRide?.riding||k?.busRide?.riding||w?.liftState?.()
     guideTab(car?.driving&&!car.state?.tour?1:k?.bikeRide?.riding?2:riding||car?.state?.tour?3:k?.flying?4:0)
   }
   if(active==='confirm'){
     apply=page
     const exiting=apply==='exit'
     one(home,'[data-page="confirm"] h2').textContent=exiting?'Back to title?':'Restart in '+Q.label(selection)+'?'
     one(home,'[data-confirm]').textContent=exiting?'Return to title':'Restart game'
   }
   if(screen==='main')previous=document.activeElement
   for(const p of pages)p.hidden=p.dataset.page!==active
   home.classList.toggle('mn-deep',active!=='main')
   home.classList.toggle('mn-idle',active!=='main')
   by('mn-scenes').hidden=active!=='main'||inGame
   one(home,'.mn-control-tips').lastElementChild.textContent=active==='main'&&inGame?'Resume':'Back'
   screen=active
   if(active==='main'&&photo!==album[sceneIndex][0])showPhoto(0)
   const focus=active==='audio'?by('mn-city-gain'):active==='controls'?one(by('mn-sections'),'[aria-pressed="true"]'):
      active==='options'?one(fields,'[aria-pressed=true]'):active==='places'?one(by('mn-places'),'button'):
      active==='main'?(back&&previous?.closest?.('.mn-nav')?previous:one(by(inGame?'mn-paused':'mn-start'),'button')):
      one(one(home,'[data-page="'+active+'"]'),'button')
   focus?.focus({preventScroll:true})
   one(home,'.mn-main').scrollTop=0
 }
 function back(){
   if(screen==='main'){
     if(inGame)resume()
     else by('mn-begin').focus()
     return
   }
   tone('back')
   go(screen==='controls'?guideFrom:screen==='pad'||screen==='audio'||screen==='confirm'&&apply==='apply'?'options':'main',true)
 }
 function resume(action){
   home.close()
   document.body.classList.remove('in-home')
   window.walk?.keys.clear()
   Q.reset()
   tone('back');mix()
   by('pause-toggle').blur()
   if(action==='activities')window.walk?.k.menu?.browse()
   if(action==='map')window.walk?.k.directory?.show()
   if(action==='scene')window.walk?.k.menu?.show('scene')
   if(action==='photo')window.walk?.k.menu?.launch('photo')
   if(action==='help')by('motor-controls')?.click()
 }
 function pause(){
   if(!inGame||home.open||document.querySelector('dialog[open]')||window.walk?.k.arrival?.active)return false
   const w=window.walk
   w.keys.clear();w.releaseCursor()
   document.body.classList.add('in-home')
   Q.reset()
   const car=w.motor?.()
   one(home,'[data-overlay="help"]').hidden=!car?.driving||!!car.state?.tour
   by('mn-paused').hidden=false;by('mn-start').hidden=true
   home.setAttribute('aria-label','Pause menu')
   home.showModal();go('main')
   unlock();mix()
   return true
 }
 function start(id=''){
   if(started||failed)return
   started=true
   if(id){
     try{history.replaceState(history.state,'','#'+id)}catch{location.hash=id}
   }
   if(home.open){
     load.style.setProperty('--plate',imageURL(photo))
     home.close()
     tone('go')
   }
   landing(location.hash)
   // Finish painting the selected location before large parsing bursts.
   release(performance.now()-startup)
 }
 function reload(title,safe=false){
   const u=new URL(location.href)
   if(title){u.search='';u.hash=''}
   if(safe){Q.choose('low');u.searchParams.set('quality','low');u.searchParams.delete('eco')}
   try{history.replaceState(history.state,'',u)}catch{}
   location.reload()
 }
 function ready(k){
   clearInterval(timer)
   inGame=true
   k.home=window.CityHome
   by('pause-toggle').hidden=false
   mix();tone('ready');k.wakeSound?.()
   status()
 }
 function error(err){
   clearInterval(timer)
   failed=true
   if(home.open)home.close()
   if(!load.isConnected)document.body.append(load)
   load.classList.remove('preview')
   mix()
   by('mn-area').textContent='Manhattan'
   by('mn-stop').textContent='Unable to start'
   by('status').textContent=err?.message||String(err)
   one(load,'.mn-tip').textContent='Check your browser and graphics settings, then try again.'
   one(load,'.mn-rescue').hidden=false
   by('meter').hidden=true
   by('mn-percent').hidden=true
 }

 for(const [id,name,area,mode,pic] of stops){
   const b=document.createElement('button'),tag=document.createElement('span')
   b.type='button'
   b.dataset.go=id
   b.textContent=name
   tag.textContent=mode
   b.append(tag)
   const preview=()=>{if(screen==='places'&&photo!==pic)plate(home,pic)}
   b.onfocus=preview
   b.onpointerenter=preview
   by('mn-places').append(b)
 }
 by('pause-toggle').onclick=pause
 one(load,'[data-retry]').onclick=()=>reload(false)
 one(load,'[data-safe]').onclick=()=>reload(false,true)
 home.oncancel=e=>{e.preventDefault();back()}
 home.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.classList.contains('mn-audio'))return
   const d=b.dataset
   if('chapter'in d){guideTab(+d.chapter);tone('set');return}
   if('skip'in d){showPhoto(+d.skip);tone('set');return}
   if('back'in d){back();return}
   if(d.go){start(d.go);return}
   if(d.to){tone('select');go(d.to);return}
   if(d.overlay){resume(d.overlay);return}
   if(d.tier){
     selection=d.tier
     if(!inGame)Q.choose(selection)
     tone('set');settings()
   }
   if(d.toggle){
     if(d.toggle==='master'){mute();return}
     if(d.toggle==='music'){music=!music;Q.write('music',music?'1':'0');mix()}
     if(d.toggle==='fps')Q.fps=!Q.fps
     if(d.toggle==='hud')document.body.classList.toggle('clear')
     status();tone('set')
   }
   if('confirm'in d){
     if(apply==='apply')Q.choose(selection)
     reload(apply==='exit')
   }
 })
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
   if(!home.open&&inGame&&!failed){
      if(e.code==='KeyM'&&window.walk?.k.arrival?.active){
         e.preventDefault();e.stopPropagation()
         if(!e.repeat)mute()
      }
      return
   }
   press(e)
   e.stopPropagation()
   const k=e.code
   const handle=fn=>{e.preventDefault();if(!e.repeat)fn()}
   if(k==='KeyM'){handle(mute);return}
   if(!home.open){
     if(k==='Tab'){if(!failed){e.preventDefault();document.activeElement?.blur()}}
     return
   }
   if(k==='Escape'){handle(back);return}
   if(inGame&&screen==='main'){
      const page={KeyU:'activities',KeyG:'map',KeyN:'scene',KeyP:'photo',KeyI:'help'}[k]
      const button=page&&one(by('mn-paused'),'[data-overlay="'+page+'"]')
      if(button&&!button.hidden){handle(()=>resume(page));return}
   }
   if(k==='Enter'&&e.target===home){handle(()=>{if(screen==='main')inGame?resume():start('1')});return}
   if(!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','KeyW','KeyS'].includes(k))return
   e.preventDefault()
   const across=k==='ArrowRight'||k==='ArrowLeft',step=k==='ArrowLeft'||k==='ArrowUp'||k==='KeyW'?-1:1
   if(across&&screen==='controls'){stepGuide(step);return}
   if(across&&screen==='main'&&!inGame){showPhoto(step);tone('set');return}
   const active=document.activeElement
   if(across&&screen==='audio'&&active?.dataset?.gain){
     active.stepUp(step)
     active.dispatchEvent(new Event('input',{bubbles:true}))
     return
   }
   if(across&&screen==='pad'&&active?.dataset?.adjust){
     const buttons=all(active.parentElement,'button')
     const next=buttons[+(step>0)];next?.focus();next?.click();return
   }
   if(across&&screen==='options'){
     const buttons=all(fields,'button')
     const i=buttons.indexOf(active)
     const next=i<0?one(fields,'[aria-pressed=true]'):buttons[(i+step+buttons.length)%buttons.length]
     next.focus();next.click()
     return
   }
   const actions=all(one(home,'[data-page="'+screen+'"]'),'button,input,a').filter(el=>
     !el.closest('[hidden]')&&(!fields.contains(el)||el.getAttribute('aria-pressed')==='true'||el===active))
   const current=actions.indexOf(active)
   actions[(current<0?0:current+step+actions.length)%actions.length]?.focus()
 },true)
 document.addEventListener('visibilitychange',()=>home.classList.toggle('mn-idle',document.hidden||screen!=='main'))
 window.addEventListener('hashchange',()=>{if(!started&&location.hash)start()})
 let undoSample
 function samplePause(on,driving=false){
   if(inGame||home.open)return
   if(!on){undoSample?.();undoSample=null;return}
   if(undoSample)return
   // A route link skips the title and its background image altogether.
   // Lay out the plate that the first pause will actually display. Don't
   // compete with the image loader's current request for the start card.
   home.style.setProperty('--plate',imageURL(album[sceneIndex][0]))
   const panels=[by('mn-start'),by('mn-paused'),by('mn-scenes'),...pages,one(home,'[data-overlay="help"]')]
   const hidden=panels.map(x=>x.hidden)
   undoSample=()=>{
     document.body.classList.remove('in-home')
     home.classList.remove('preparing')
     home.inert=false;home.removeAttribute('aria-hidden')
     panels.forEach((q,i)=>q.hidden=hidden[i])
   }
   home.inert=true
   home.setAttribute('aria-hidden','true')
   home.classList.add('preparing')
   document.body.classList.add('in-home')
   for(const page of pages)page.hidden=page.dataset.page!=='main'
   panels[0].hidden=panels[2].hidden=true
   panels[1].hidden=false
   panels.at(-1).hidden=!driving
 }
 window.CityHome={gate,ready,samplePause,error,pause,start,showFps,sync,tone,padHints,
     fromPad(){if(master&&(!inGame||home.open)&&navigator.userActivation?.hasBeenActive)unlock()},get muted(){return !master},get cityLevel(){return levels.city},
    get open(){return home.open},get active(){return inGame},get unlocked(){return unlocked},
    arrival:(box,label)=>{box.style.setProperty('--plate',imageURL(vista(label)))},
    progress:value=>{
      const percent=Math.floor(100*value)
      if(by('meter').getAttribute('aria-valuenow')!==String(percent)){
        by('meter').setAttribute('aria-valuenow',percent)
        by('mn-percent').textContent=percent+'%'
      }
    }}
 status()
 const direct=!!location.hash||location.protocol==='file:'||['quickStart','quickSky','bake','start','map','pace','noAhead','late','serialBoot','time','warm'].some(p=>option.has(p))
 if(direct)start()
 else{
   showPhoto(0)
   home.showModal()
   go('main')
   preload()
   ;(window.requestIdleCallback||setTimeout)(()=>{if(!started)Q.detect()})
 }
})()
