'use strict'
// Standard Gamepad layout. Browser input is polled once per animation frame
// across the title, travel curtains, native dialogs and game. There is no
// separate loop or input state per vehicle. No controller IDs are stored.
;(()=>{
 const buttons=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→','Guide','Touchpad','Left stick','Right stick','D-pad']
 const sony=['×','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→','PS','Touchpad','Left stick','Right stick','D-pad']
 const kindOf=id=>/054c|playstation|dualshock|dualsense|wireless controller|ps[345]\b/i.test(id)?'ps':'xbox'
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
 function axes(out,x,y,dead,look){
   const length=Math.hypot(x,y)
   if(length<=dead||!Number.isFinite(length)){out.x=out.y=0;return}
   const r=Math.min(1,(length-dead)/(1-dead))
   const scale=(look?r*(.37+.63*r):r)/length
   out.x=x*scale;out.y=y*scale
 }
 function pushAxis(now,previous){
   const rest=previous?.34:.54
   return now>rest?1:now< -rest?-1:0
 }
 if(typeof window==='undefined'){module.exports={kindOf,axes,pushAxis};return}
 const by=id=>document.getElementById(id),Q=window.CityQuality
 const choices={
   layout:['auto','xbox','ps'],sensitivity:[.5,.7,.85,1,1.15,1.3,1.5,1.75,2],
   deadzone:[.08,.12,.16,.20,.24,.29,.34],invertY:[false,true],vibration:[true,false]
 }
 const defaults={layout:'auto',sensitivity:1,deadzone:.16,invertY:false,vibration:true}
 const config={...defaults}
 for(const [key,values] of Object.entries(choices)){
   const stored=Q.read('pad.'+key,'')
   config[key]=values.find(v=>String(v)===stored)??defaults[key]
 }
 const empty=[],held=new Set(),wanted=new Set(),physical=new Set()
 const down=new Uint8Array(18),old=new Uint8Array(18),times=new Float64Array(18),repeats=new Uint8Array(18)
 const left={x:0,y:0},right={x:0,y:0},rested=new Uint8Array(4)
 let current=null,last=0,inputTime=0,axisX=0,axisY=0,navX=0,navY=0,block=true
 let latestRumble=0,padName='',deviceKind='xbox',prevPage=''
 let latched=false,hidden=false,locked=false,usingPad=false
 const keyNames={Space:' ',Enter:'Enter',NumpadEnter:'Enter',Comma:',',Period:'.',Slash:'/',Equal:'=',Minus:'-',ShiftLeft:'Shift',ShiftRight:'Shift',ControlLeft:'Control',ControlRight:'Control',AltLeft:'Alt',AltRight:'Alt'}
 function event(code,pressed){
   if(typeof code!=='string')return
   const key=keyNames[code]||code.replace(/^Key(.+)$/,'$1').replace(/^Digit/,'')
   document.body.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{
     bubbles:true,cancelable:true,code,key:key.length===1?key.toLowerCase():key
   }))
 }
 function tap(code){
   if(!code||physical.has(code))return
   event(code,true)
   if(!held.has(code))event(code,false)
 }
 function hold(code,on=true){
   if(on&&code)wanted.add(code)
 }
 function flush(){
   for(const code of held)if(!wanted.has(code)){
     held.delete(code)
     if(!physical.has(code))event(code,false)
   }
   for(const code of wanted)if(!held.has(code)){
     held.add(code)
     if(!physical.has(code))event(code,true)
   }
   wanted.clear()
 }
 function neutral(){
   if(held.has('Space'))window.walk?.k.hoops?.cancel?.()
   wanted.clear();flush()
   p.motion=false
   p.lx=p.ly=p.rx=p.ry=p.lt=p.rt=p.nav.x=p.nav.y=0
 }
 function reset(){
   neutral()
   old.fill(0);down.fill(0);times.fill(0);repeats.fill(0)
   axisX=axisY=navX=navY=0
   block=true
 }
 function focus(el){
   if(!el||el.disabled||!el.isConnected)return false
   if(document.activeElement!==el){
     if(p.active)document.body.classList.add('pad-nav')
     el.focus({preventScroll:true})
     el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
     if(p.context!=='home')p.feedback('point')
   }
   return true
 }
 function click(el){
   if(!el||el.disabled||el.closest('[hidden]'))return false
   if(p.context!=='home')p.feedback('select')
   el.click()
   if(el===document.activeElement&&(!el.isConnected||el.closest('[hidden]')))el.blur()
   return true
 }
 function cancel(dlg){
   if(!dlg?.open)return
   if(dlg.dispatchEvent(new Event('cancel',{cancelable:true})))dlg.close()
   p.feedback('back')
 }
 function cycle(nodes,dir){
   const list=Array.from(nodes)
   if(!list.length)return
   const i=list.indexOf(document.activeElement)
   return focus(list[i<0?(dir>=0?0:list.length-1):(i+dir+list.length)%list.length])
 }
 const canFocus='button:not(:disabled),input:not(:disabled),a[href],select:not(:disabled),[tabindex="0"]'
 function focusGrid(root){
   const {x,y}=p.nav,accept=p.hit(0)
   if(!x&&!y&&!accept)return false
   const active=document.activeElement
   const elements=Array.from(root.querySelectorAll(canFocus)).filter(el=>!el.closest('[hidden],[inert]')&&el.getClientRects().length)
   if(!elements.length)return false
   if(!elements.includes(active))return focus(elements[0])
   if(accept){
     if(active.type==='search')return p.keyboard(active)
     return click(active)
   }
   if(active.type==='range'&&x){
     const step=active.id==='city-minutes'?15:+active.step||1
     active.value=String(+active.value+step*x)
     active.dispatchEvent(new Event('input',{bubbles:true}));p.feedback('set');return true
   }
   // Spatial navigation uses geometry only on a discrete navigation pulse.
   // Closely aligned columns win over diagonals on another row.
   const a=active.getBoundingClientRect(),u=a.x+a.width*.5,v=a.y+a.height*.5
   let next,score=Infinity
   for(const el of elements){
     if(el===active)continue
     const r=el.getBoundingClientRect()
     const dx=r.x+r.width*.5-u,dy=r.y+r.height*.5-v
     const f=x?dx*x:dy*y,c=Math.abs(x?dy:dx)
     const overlap=x?(a.height+r.height)*.5:(a.width+r.width)*.5
     if(f<2)continue
     if(x&&c>overlap+.5)continue
     const d=f+Math.max(0,c-overlap+2)*2.5+c*.18
     if(d<score){score=d;next=el}
   }
   return next?focus(next):false
 }
 function rumble(strength=.3,ms=75){
   if(!config.vibration||!p.active||!current||document.hidden||!document.hasFocus?.())return
   const a=current.vibrationActuator
   if(!a?.playEffect||p.time-latestRumble<90)return
   latestRumble=p.time
   const s=clamp(strength,0,1)
   try{
     a.playEffect('dual-rumble',{startDelay:0,duration:clamp(ms,20,420),strongMagnitude:s,weakMagnitude:Math.min(1,s*1.25)})?.catch?.(()=>{})
   }catch{}
 }
 const p=window.CityPad={
   w:null,k:null,active:false,motion:false,connected:false,lx:0,ly:0,rx:0,ry:0,lt:0,rt:0,
   time:0,dt:0,context:'home',nav:{x:0,y:0},get kind(){return config.layout==='auto'?deviceKind:config.layout},
   label:i=>(p.kind==='ps'?sony:buttons)[i]||'',
   down:i=>!!down[i],hit:i=>!!down[i]&&!old[i],released:i=>!down[i]&&!!old[i],repeat:i=>!!repeats[i],
   get invertY(){return config.invertY},get sensitivity(){return config.sensitivity},
   hold,tap,click,cancel,focus,focusGrid,cycle,rumble,feedback:name=>window.CityHome?.tone(name),
   keyboard:input=>window.CityPadKeys?.show(input,p)
 }
 function changeActive(yes){
   if(yes===usingPad)return
   p.active=usingPad=yes
   document.body.classList.toggle('pad-nav',yes)
   if(!yes){
     neutral()
     window.CityPadMap?.reset?.()
     window.CityPadKeys?.hide?.()
     window.CityPadHud?.(p,empty)
     latched=true
     try{current?.vibrationActuator?.reset?.()?.catch?.(()=>{})}catch{}
   }else if(window.walk&&(document.pointerLockElement||document.body.classList.contains('active'))&&!by('lift-menu')?.open){
     window.walk.releaseCursor()
   }
   if(yes)window.CityHome?.fromPad?.()
   prevPage='';renderLabels()
 }
 function physicalInput(e){
   if(!e.isTrusted)return
   if(e.type==='keydown')physical.add(e.code)
   if(e.type==='keyup'){physical.delete(e.code);return}
   if(e.type==='pointermove'&&Math.abs(e.movementX)+Math.abs(e.movementY)<3)return
   if(p.active&&window.CityPadKeys?.active&&(e.type==='keydown'||e.target?.closest?.('#pad-keys')))return
   if(p.active)changeActive(false)
 }
 for(const name of ['keydown','keyup','pointerdown','pointermove','wheel'])window.addEventListener(name,physicalInput,true)
 function background(){
   physical.clear();reset()
   hidden=true
   try{current?.vibrationActuator?.reset?.()?.catch?.(()=>{})}catch{}
 }
 window.addEventListener('blur',background)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
 window.addEventListener('pagehide',background)
 function removed(){
   if(!p.connected)return
   const shouldPause=p.active&&p.motion&&p.context!=='photo'
   changeActive(false);reset()
   current=null;p.connected=false;padName='';rested.fill(0)
   if(shouldPause)window.CityHome?.pause()
   renderLabels()
 }
 window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===current?.index)removed()})
 // A failed optional interaction falls back to mouse and keyboard.
 // Reconnecting a pad starts a fresh input session without a reload.
 window.addEventListener('gamepadconnected',()=>{
   if(!locked)return
   reset();current=null;p.connected=false;prevPage='';locked=false
 })
 function getPad(){
   let pads
   try{pads=navigator.getGamepads?.()}catch{return null}
   if(!pads?.length)return null
   let first=null,active=null,take=null
   for(const g of pads){
     if(!g||!g.connected||g.buttons.length<10||g.axes.length<2)continue
     if(!first||g.mapping==='standard'&&first.mapping!=='standard')first=g
     if(current&&g.index===current.index&&g.id===current.id)active=g
     // An idle pad left connected should not trap a second controller.
     if(!take)for(let i=0;i<16;i++)if(g.buttons[i]?.pressed){take=g;break}
   }
   if(take&&take!==active&&(!active||!down.some(Boolean)))return take
   return active||first
 }
 function sample(g,time){
   const connected=!current||g.index!==current.index||g.id!==current.id
   if(connected){
     const first=!current
     reset()
     rested.fill(0)
     p.connected=true
     deviceKind=kindOf(g.id)
     padName=deviceKind==='ps'?'PlayStation':'Gamepad'
     if(first&&!hidden)block=false
     renderLabels()
   }
   current=g
   old.set(down)
   let buttonsChanged=false
   for(let i=0;i<down.length;i++){
     const b=g.buttons[i]
     down[i]=b&&(b.pressed||b.value>(old[i]?.34:.56))?1:0
     if(down[i]&&!old[i])buttonsChanged=true
     repeats[i]=0
     if(!down[i])times[i]=0
     else if(!old[i]||time>=times[i]){
       repeats[i]=1
       times[i]=time+(old[i]?118:365)
     }
   }
   for(let i=0;i<4;i++)if(!rested[i]&&Math.abs(g.axes[i]??0)<.2)rested[i]=1
   axes(left,rested[0]?g.axes[0]:0,rested[1]?g.axes[1]:0,config.deadzone,false)
   axes(right,rested[2]?g.axes[2]:0,rested[3]?g.axes[3]:0,config.deadzone,true)
   const lt=clamp(((g.buttons[6]?.value||0)-.055)/.945,0,1)
   const rt=clamp(((g.buttons[7]?.value||0)-.055)/.945,0,1)
   const magnitude=Math.max(Math.abs(left.x),Math.abs(left.y),Math.abs(right.x),Math.abs(right.y),lt,rt)
   const atRest=magnitude<.1&&!down.some(Boolean)
   if(block){
     block=!atRest;neutral()
     return false
   }
   if(!p.active){
     if(atRest)latched=false
     if(!buttonsChanged&&(latched||magnitude<.2))return false
     changeActive(true)
   }
   p.lx=left.x;p.ly=left.y;p.rx=right.x;p.ry=right.y
   p.lt=lt;p.rt=rt
   let sx=pushAxis(left.x,axisX),sy=pushAxis(left.y,axisY)
   if(sx&&sy){
     if(Math.abs(left.x)>Math.abs(left.y))sy=0
     else sx=0
   }
   const a=sx&&(!axisX||sx!==axisX||time>=navX),b=sy&&(!axisY||sy!==axisY||time>=navY)
   if(a)navX=time+(axisX===sx?117:362)
   if(b)navY=time+(axisY===sy?117:362)
   axisX=sx;axisY=sy
   p.nav.x=repeats[15]-repeats[14]||(a?sx:0)
   p.nav.y=p.nav.x?0:repeats[13]-repeats[12]||(b?sy:0)
   return true
 }

 const tweakLabels={
   invertY:'Invert camera Y',sensitivity:'Look sensitivity',deadzone:'Stick dead zone',
   layout:'Button labels',vibration:'Vibration'
 }
 function showSetting(key){
   const x=config[key]
   if(key==='layout')return x==='ps'?'PlayStation':x==='auto'?'Auto':'Xbox'
   if(typeof x==='boolean')return x?'On':'Off'
   return Math.round(100*x)+'%'
 }
 function adjust(key,step){
   const list=choices[key]
   let index=list.indexOf(config[key])+step
   if(key==='deadzone'||key==='sensitivity')index=clamp(index,0,list.length-1)
   config[key]=list[(index+list.length)%list.length]
   Q.write('pad.'+key,config[key])
   p.feedback('set');renderLabels()
   if(key==='vibration'&&config.vibration)rumble(.6,135)
 }
 const home=by('home'),padSettings=by('mn-pad-settings')
 function buildOptions(){
   if(!padSettings)return
   for(const key of Object.keys(tweakLabels)){
     const el=document.createElement('div'),label=document.createElement('span')
     el.className='mn-pad-row'
     label.textContent=tweakLabels[key]
     el.append(label)
     const val=document.createElement('strong')
     val.id='mn-val-'+key;val.setAttribute('aria-live','polite')
     for(const direction of [-1,1]){
       const button=document.createElement('button')
       button.type='button'
       button.textContent=direction<0?'−':'+'
       button.setAttribute('aria-label',tweakLabels[key]+(direction<0?' previous':' next'))
       button.setAttribute('aria-describedby',val.id)
       button.setAttribute('data-adjust',key)
       button.onclick=()=>adjust(key,direction)
       if(direction>0)el.append(val)
       el.append(button)
     }
     padSettings.append(el)
   }
   by('mn-defaults').onclick=()=>{
     for(const key of Object.keys(config)){config[key]=defaults[key];Q.write('pad.'+key,null)}
     renderLabels();p.feedback('set')
   }
 }
 const controlTips=home.querySelector('.mn-control-tips')
 const audioHint=by('mn-audio-hint')
 const tips=by('mn-pad-hints')
 function renderLabels(){
   if(!home)return
   if(padSettings)for(const key of Object.keys(config)){
     const out=by('mn-val-'+key)
     if(out)out.textContent=showSetting(key)
   }
   if(by('mn-connected'))by('mn-connected').textContent=p.connected?padName+' connected':'Press a button on your controller to connect.'
   homeCues(p.active)
   window.CityHome?.padHints?.(p)
 }
 function homeCues(controller){
   if(controlTips&&tips){
     controlTips.hidden=controller
     tips.hidden=!controller
     if(controller){
       tips.replaceChildren()
       for(const [i,line] of [[20,'Navigate'],[0,'Select'],[1,'Back']]){
         const k=document.createElement('kbd');k.textContent=p.label(i)
         tips.append(k,document.createTextNode(line))
       }
     }
   }
   if(audioHint)audioHint.hidden=!controller||window.CityHome?.muted||window.CityHome?.unlocked
   for(const b of home.querySelectorAll('[data-pad-label]')){
     // D-pad up moves through the pause menu. Use Y / triangle here only.
     const index=b.closest('[data-overlay="activities"]')?3:+b.dataset.padLabel
     b.textContent=controller?p.label(index):b.dataset.pc
   }
   for(const b of home.querySelectorAll('[data-pad-action]')){
     const i=+b.dataset.padAction
     b.textContent=p.label(i)
   }
 }
 // Under the cover only. Leave real controller ownership, the loading
 // card, button state, sound and settings untouched. A physical pad
 // can take over while this is visible, so restore the current input.
 let pauseSample=false
 p.previewPause=on=>{
   if(on?(!home?.inert||home.open||!home.classList.contains('preparing')):!pauseSample)return
   pauseSample=on
   document.body.classList.toggle('pad-nav',on||p.active)
   homeCues(on||p.active)
 }
 p.labels=renderLabels
 function homeNav(){
   if(!home.open)return
   if(p.hit(1)||p.hit(9)&&p.w){tap('Escape');return}
   if(p.hit(9)&&by('mn-begin')?.getClientRects().length){click(by('mn-begin'));return}
   const target=document.activeElement,adjuster=target?.dataset?.adjust
   if(p.hit(2)){tap('KeyM');renderLabels();return}
   const selector=home.querySelector('.mn-page:not([hidden])')
   if(selector?.dataset.page==='controls'){
     if(p.hit(4)||p.nav.x<0){tap('ArrowLeft');return}
     if(p.hit(5)||p.nav.x>0){tap('ArrowRight');return}
     if(p.nav.y){home.querySelector('.mn-main').scrollBy({top:p.nav.y*122,behavior:'instant'});return}
   }
   if(selector?.dataset.page==='main'&&p.w&&window.CityHome?.active&&by('mn-paused')?.hidden===false){
     if(p.hit(3)){tap('KeyU');return}
     if(p.hit(8)||p.hit(17)){tap('KeyG');return}
   }
   const onTitle=selector?.dataset.page==='main'&&!p.w
   if(onTitle&&(p.hit(4)||p.hit(5))){tap(p.hit(4)?'ArrowLeft':'ArrowRight');return}
   if(p.hit(0)){
     if(!target||!selector?.contains(target))focus(selector?.querySelector('.mn-nav:not([hidden]) button,button:not([hidden])'))
     else click(target)
     return
   }
   if(p.nav.x&&adjuster){adjust(adjuster,p.nav.x);return}
   if(p.nav.y&&selector?.dataset.page==='pad'){
     const buttons=Array.from(selector.querySelectorAll('button')).filter(el=>!el.hasAttribute('data-adjust')||el.previousElementSibling?.tagName!=='STRONG')
     cycle(buttons,p.nav.y);return
   }
   if(p.nav.y)tap(p.nav.y>0?'ArrowDown':'ArrowUp')
   if(p.nav.x)tap(p.nav.x>0?'ArrowRight':'ArrowLeft')
 }
 function menu(){
   const root=by('city-menu'),play=root?.classList.contains('activities')
   if(!root)return
   const back=by('city-back')
   if(p.hit(1)||p.hit(9)){
     if(back&&!back.closest('[hidden]'))click(back)
     else {p.k.menu.close();p.feedback('back')}
     return
   }
   if(p.hit(4)||p.hit(5)){
     const next=root.querySelector(play?'[data-page="scene"]':'[data-page="play"]')
     click(next);focus(next);return
   }
   if(play&&p.hit(2)&&!by('activity-search')?.closest('[hidden]')){
     p.keyboard(by('activity-search'));return
   }
   if(!play&&p.hit(3)){click(by('city-camera'));return}
   focusGrid(root)
 }
 function overlay(dlg){
   if(p.hit(1)||p.hit(9)){cancel(dlg);return}
   if(dlg===by('lift-menu')){
     if(p.nav.y)tap(p.nav.y>0?'ArrowDown':'ArrowUp')
     if(p.hit(0))tap('KeyE')
   }else{
     if(p.ry)dlg.scrollTop+=p.ry*500*p.dt
     focusGrid(dlg)
   }
 }
 const up=[12,'KeyU','Activities'],mapKey=[8,'KeyG','Map'],menuKey=[9,null,'Pause']
 const combined=[]
 function actions(){
   const extra=window.CityPadPlay?.jobs(p)||empty
   const primary=window.CityPadPlay?.sports(p)||(
     p.context==='drive'?window.CityPadDrive?.(p):window.CityPadLife?.(p))||empty
   combined.length=0
   for(const a of extra)combined.push(a)
   for(const a of primary){
     if(extra.length&&extra.some(e=>e[0]===a[0]))continue
     combined.push(a)
   }
   combined.push(up,mapKey,menuKey)
   return combined
 }
 function where(){
   const k=p.k
   if(window.CityPadKeys?.active)return 'keyboard'
   if(home.open)return 'home'
   if(!p.w||!window.CityHome?.active||by('load')?.isConnected)return 'loading'
   if(k.arrival?.active)return 'arrival'
   if(k.directory?.open)return 'map'
   if(k.menu?.open)return 'menu'
   if(k.driveHelp?.open||by('lift-menu')?.open)return 'dialog'
   if(k.photo?.active)return 'photo'
   if(k.hoops?.active||k.rally?.active)return 'sport'
   if(p.w.motor?.()?.driving)return 'drive'
   return 'play'
 }
 function run(page){
   if(page==='keyboard'){window.CityPadKeys.update(p);return empty}
   if(page==='home'){homeNav();return empty}
   if(page==='loading'){
     if(p.hit(2))tap('KeyM')
     const rescue=by('load')?.querySelector('.mn-rescue')
     if(rescue&&!rescue.hidden)focusGrid(rescue)
     return empty
   }
   if(page==='arrival'){
     if(p.hit(1))p.k.arrival.finish()
     else if(p.hit(2))tap('KeyM')
     return empty
   }
   if(page==='map'){window.CityPadMap?.(p);return empty}
   if(page==='menu'){menu();return empty}
   if(page==='dialog'){overlay(p.k.driveHelp?.open?by('drive-help'):by('lift-menu'));return empty}
   if(page==='photo')return window.CityPadPlay?.photo(p)||empty
   if(p.hit(9)){window.CityHome.pause();return empty}
   if(p.hit(8)||p.hit(17)){tap('KeyG');return empty}
   if(p.hit(12)){tap('KeyU');return empty}
   if((p.rx||p.ry)&&p.dt){
     const rate=p.dt*p.sensitivity
     p.w.look(p.rx*rate*1020,p.ry*rate*(p.invertY?-805:805))
   }
   const list=actions()
   for(const a of list){
     const key=a[1]
     if(key==null||a[0]===8||a[0]===12||a[0]===9)continue
     if(a[3])hold(key,p.down(a[0]))
     else if(p.hit(a[0])){
       if(typeof key==='function')key(p)
       else tap(key)
     }
   }
   return list
 }
 function poll(time){
   if(document.hidden||!document.hasFocus())return
   if(hidden){last=time;hidden=false}
   const g=getPad()
   if(!g){removed();return}
   p.dt=last?Math.min(.055,Math.max(0,(time-last)*.001)):0
   last=p.time=time
   p.w=window.walk||null;p.k=p.w?.k||null
   // Only repeat held buttons for delivered frames. A shader stall must
   // not count as several repeat intervals or skip a menu entry.
   inputTime+=p.dt*1000
   if(!sample(g,inputTime))return
   p.context=where()
   if(p.context!==prevPage){
     if(held.has('Space'))p.k?.hoops?.cancel?.()
     if(p.context==='home'||p.context==='loading')renderLabels()
     prevPage=p.context
   }
   p.motion=p.context==='drive'||p.context==='play'||p.context==='photo'||p.context==='sport'
   if(!p.motion){wanted.clear();flush()}
   const bindings=run(p.context)
   if(p.motion&&where()!==p.context){
     p.motion=false;wanted.clear()
   }
   flush()
   if(p.context!=='loading')window.CityPadHud?.(p,bindings)
 }
 function loop(time){
   if(!locked){
     try{poll(time)}catch(err){
       locked=true
       neutral();changeActive(false)
       console.error('Controller input stopped',err)
     }
   }
   requestAnimationFrame(loop)
 }
 buildOptions();renderLabels()
 requestAnimationFrame(loop)
})()
