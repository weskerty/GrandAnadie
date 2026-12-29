'use strict'
// Optional in-world controls. Keep the scene visible as the light changes.
;(()=>{
 const icons={
   drive:'<circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="6" r="2.4"/><path d="M7.5 18h9a3 3 0 0 0 0-6h-9a3 3 0 0 1 0-6h9"/>',
   day:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2m0-15.6-2 2M6.2 17.8l-2 2"/>',
   dusk:'<path d="M2 17h20M5 21h14M12 2v4m-9 2 2.2 2.2M21 8l-2.2 2.2M6 17a6 6 0 1 1 12 0"/>',
   night:'<path d="M19.8 15a8.5 8.5 0 0 1-10.7-11A8.6 8.6 0 1 0 19.8 15ZM17 3v6m-3-3h6"/>',
   cloudy:'<path d="M6 19h12.2a3.9 3.9 0 0 0 0-7.8A6.4 6.4 0 0 0 6 10a4.5 4.5 0 0 0 0 9"/>',
   rain:'<path d="M5 15a4 4 0 0 1 .7-8 6 6 0 0 1 11.5 1 3.8 3.8 0 1 1 1.5 7M9 14l-2 6m6-5-2 6m6-6-2 6"/>',
   after:'<path d="M4 18h16M7 21h10M12 2C9 6 7.7 8.4 7.7 10a4.3 4.3 0 0 0 8.6 0C16.3 8.4 15 6 12 2Z"/>',
   mist:'<path d="M5 6h14M2 10h13m4 0h3M5 14h1m4 0h10M3 18h14"/>',
   cycle:'<path d="M8 5l11 7-11 7z"/>',
   pause:'<path d="M9 5v14m6-14v14"/>',
   play:'<path d="M3 18V5m0 1c6-6 11 6 18 0v10c-7 6-12-6-18 0"/>',
   tour:'<path d="M2 5h20v14H2zM3 16h3V9h4v7h3V7h4v9h4m-6-9V3"/>',
   taxi:'<path d="M3 17V11l3-6h12l3 6v6H3Zm0-6h18M5 17v3m14-3v3M7 14h2m6 0h2M10 2h4"/>',
   courier:'<circle cx="5.2" cy="16" r="3.6"/><circle cx="18.8" cy="16" r="3.6"/><path d="m5.2 16 3.3-7h7l-3.2 7H5m1-9h4m8.8 9L14 4h3"/>',
   pickleball:'<path d="M8.3 15.7 3 21m4.2-7.8a6.5 6.5 0 0 1 1.6-5.7l3.2-3.2a4.1 4.1 0 0 1 5.8 0l2 2a4.1 4.1 0 0 1 0 5.8l-3.2 3.2a6.5 6.5 0 0 1-5.8 1.6Z"/><circle cx="18.5" cy="20" r="1.85"/>',
   cage:'<circle cx="12" cy="12" r="9.5"/><path d="M5.3 5.3l13.4 13.4M5.3 18.7 18.7 5.3M11 2.7A9.6 9.6 0 0 1 2.7 11M13 21.3a9.6 9.6 0 0 1 8.3-8.3"/>',
   skate:'<path d="M4 4h7v3q1 4 8 5 3 .6 2 3H3v-3L4 4Zm3 11v5m9-5v5M3 19q0 1 2 1h14q2 0 3-3M9 7h3m-1 3 3-1"/>',
   trial:'<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m0 4v4l3-2m3-5 2-2"/>',
   album:'<path d="M6 5h15v14H6zM3 8v13h14M7 17l5-5 3 3 2-2 4 4M17 9h.1"/>',
   photo:'<rect x="2" y="6" width="20" height="15" rx="3"/><circle cx="12" cy="13.5" r="4.3"/><path d="M7 6l2-3h6l2 3"/>',
   right:'<path d="m9 6 6 6-6 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
   reset:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>'
 }
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>'
 const weather=[['clear','Clear','day'],['cloudy','Clouds','cloudy'],['mist','Mist','mist'],['drizzle','Drizzle','rain'],['rain','Rain','rain'],['after','After rain','after']]
 const moments=[['morning','Morning'],['day','Day'],['golden','Golden'],['blue','Dusk'],['night','Night']]
 const seasons=[['spring','Spring'],['summer','Summer'],['early','Sept.'],['autumn','Fall']]
 const choices=(list,attr)=>list.map(([id,name,svg])=>'<button type="button" '+attr+'="'+id+'" aria-pressed="false">'+(svg?icon(svg):'')+'<span>'+name+'</span></button>').join('')
 function clock(m){
   const h=Math.floor(m/60)
   return (h%12||12)+':'+String(m%60).padStart(2,'0')+' '+(h>=12?'PM':'AM')
 }
 const $=id=>document.getElementById(id)
 window.CityMenu=function CityMenu(k,nav){
   const c=k.conditions
   if(!c)return
   const catalog=window.CityActivities(k,nav)
   const panel=document.createElement('dialog')
   panel.id='city-menu';panel.setAttribute('aria-label','Manhattan')
   panel.innerHTML=`
     <div class="city-tabs">
       <button type="button" data-page="scene" aria-controls="city-scene">${icon('day')}Scene <kbd>N</kbd></button>
       <button type="button" data-page="play" aria-controls="city-play">${icon('play')}Activities <kbd>U</kbd></button>
       <button type="button" id="city-close" aria-label="Return to Manhattan" title="Close (Esc)">${icon('close')}</button>
     </div>
     <div id="city-scene">
       <div class="city-time">
         <small>New York time</small>
         <div class="city-hour"><output id="city-hour" for="city-minutes"></output>
           <button type="button" id="city-cycle" aria-pressed="false"></button>
         </div>
         <div class="city-solar">
           <svg class="city-arc" viewBox="0 0 324 48" preserveAspectRatio="none" aria-hidden="true">
             <path d="M0 39.5H324" stroke="#ffffff40"/>
             <path d="M0 47Q39 49 72.9 39.5Q166  -31 259.4 39.5Q285 47 324 47" stroke="#fff4cb99" stroke-dasharray="2 3"/>
             <path d="M72.9 39.5Q166 -31 259.4 39.5" stroke="#ffda84"/>
             <circle id="city-sun" r="4.3" fill="#ffe7ac" stroke="none"/>
           </svg>
           <input type="range" id="city-minutes" min="0" max="1439" step="1" aria-label="Time of day">
         </div>
         <div class="city-times">${choices(moments,'data-hour')}</div>
       </div>
       <section><small>Weather</small><div class="city-weather">${choices(weather,'data-weather')}</div></section>
       <section><small>Foliage</small><div class="city-trees">${choices(seasons,'data-season')}</div></section>
       <div class="city-foot">
         <button id="city-reset" type="button">${icon('reset')}Reset</button>
         <button id="city-camera" type="button">${icon('photo')}Photo mode <kbd>P</kbd></button>
       </div>
     </div>
     <div id="city-play" hidden>
       <section id="game-active" hidden><small>In progress</small>
         <div><strong id="game-mode"></strong><button type="button" id="game-stop">End activity</button></div>
         <p>Finish your current trip or end it here to travel somewhere else.</p>
       </section>
       <section id="game-pick" aria-label="Find an activity">
         <label id="activity-find">
           <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6"/></svg>
           <input type="search" id="activity-search" placeholder="Search ferries, trains, basketball…" autocomplete="off" spellcheck="false" aria-label="Search activities">
           <span id="activity-count" role="status"></span>
           <button type="button" id="activity-reset" hidden aria-label="Clear activity filters">${icon('close')}</button>
         </label>
         <div id="activity-filters" role="group" aria-label="Activity type"></div>
         <div id="activity-results" role="group" aria-label="Activity destinations"></div>
         <p id="activity-empty" hidden>No matches. Try a place or a different activity.</p>
       </section>
       <section id="game-routes" hidden></section>
     </div>`
   document.body.append(panel)
   const q=sel=>panel.querySelector(sel)
   const each=(sel,f)=>panel.querySelectorAll(sel).forEach(f)
   const minute=$('city-minutes'),out=$('city-hour'),orb=$('city-sun'),cycle=$('city-cycle')
   const scene=$('scene-toggle'),play=$('play-toggle')
   const names={tour:'Taxi ride',taxi:'Taxi shift',trial:'Time trial',courier:'Bike courier'}
   let page='scene',lastMinute=-1,courseMode='',sampling=false
   const pressed=(node,state)=>node.setAttribute('aria-pressed',String(!!state))
   function update(force=false){
     if(!(panel.open||sampling)||page!=='scene')return
     const m=Math.round(c.air.hour*60)%1440
     if(!force&&lastMinute===m)return
     lastMinute=m
     out.value=clock(m);minute.value=m;minute.setAttribute('aria-valuetext',out.value)
     const x=m/1440*324
     const h=Math.max(0,Math.min(1,(x-72.9)/186.5))
     const night=x<72.9||x>259.4
     orb.setAttribute('cx',Math.max(4,Math.min(320,x)))
     orb.setAttribute('cy',night?42:39.5-141*h*(1-h))
     orb.setAttribute('fill',night?'#d3e4ff':'#ffe7ac')
     each('[data-hour]',b=>pressed(b,Math.abs(c.times[b.dataset.hour]-c.air.hour)<.02))
     each('[data-weather]',b=>pressed(b,b.dataset.weather===c.weather))
     each('[data-season]',b=>pressed(b,b.dataset.season===c.season))
     if(force){
       pressed(cycle,c.cycling)
       cycle.title=c.cycling?'Hold the current time':'One day in 24 minutes'
       cycle.innerHTML=icon(c.cycling?'pause':'cycle')+(c.cycling?'Pause':'Cycle')
     }
   }
   const filter=$('activity-search'),pick=$('game-pick'),grid=$('activity-results'),tags=$('activity-filters')
   const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
   let rows=[],section='all',query='',savedScroll=0,priorSection='all',lastCard=''
   function renderList(){
     const active=!!k.fares?.active,words=normalize(filter.value).split(' ')
     let n=0
     for(const r of rows){
       const visible=(section==='all'||section===r.group)&&words.every(w=>r.index.includes(w))
       r.control.hidden=!visible
       if(visible)n++
       // Do not silently erase a fare, a delivery or the current tour.
       r.control.disabled=active&&r.id!=='photo'&&r.id!=='album'
     }
     each('[data-shelf]',b=>pressed(b,b.dataset.shelf===section))
     $('activity-count').textContent=n+' '+(n===1?'activity':'activities')
     $('activity-empty').hidden=n!==0
     $('activity-reset').hidden=!filter.value&&section==='all'
     grid.scrollTop=0
   }
   function choose(group,needle=''){
     section=group;filter.value=needle;renderList()
   }
   function instruction(el,card){
     const info=el.querySelector('strong')
     info.replaceChildren()
     if(card.key){
       const key=document.createElement('kbd')
       key.textContent=card.key
       info.append(key)
     }
     info.append(card.help)
   }
   function prepareActivities(){
     const all=catalog.list(),byId=new Map(rows.map(r=>[r.id,r.control]))
     const same=all.length===rows.length&&all.every((r,i)=>r.id===rows[i].id)
     const pack=document.createDocumentFragment()
     rows=all.map(r=>{
       let el=byId.get(r.id)
       if(!el){
         el=document.createElement('button')
         el.type='button';el.className='city-action'
         el.dataset.launch=r.id;el.dataset.group=r.group
         if(r.art==='J')el.dataset.line='J'
         const badge=r.art==='J'?'J':catalog.shapes[r.art]?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+catalog.shapes[r.art]+'"/></svg>':icon(r.art)
         el.innerHTML='<i aria-hidden="true">'+badge+'</i><span><b></b><em></em><strong></strong></span>'+icon('right')
       }
       if(!same)pack.append(el)
       const current=r.id==='cage'&&k.hoops?.active?'Leave the court':r.id==='pickleball'&&k.rally?.active?'Leave the match':r.id==='skate'&&k.rink?.active?'Take off skates':''
       const summary=el.querySelector('em')
       if(current){
         r.help='Continue on foot';r.key=''
       }else if(r.id==='cage'&&k.hoops.best)r.place+=' · Best '+k.hoops.best+'/15'
       else if(r.id==='skate'&&k.rink.state.best)r.place+=' · Best '+k.rink.state.best.toFixed(2)+' s'
       else if(r.id==='album'&&k.photo?.shelf){
         const a=k.photo.shelf
         r.place=a.items.size+' of '+a.entries.size+' landmarks photographed'
       }
       el.querySelector('b').textContent=current||r.title
       summary.textContent=r.place
       instruction(el,r)
       return {...r,control:el,index:normalize(r.terms)}
     })
     if(!same){
       grid.replaceChildren(pack)
       tags.replaceChildren()
       for(const [i,value] of catalog.keys.entries()){
         if(i&&!rows.some(r=>r.group===value))continue
         const b=document.createElement('button')
         b.type='button';b.textContent=catalog.groups[i];b.dataset.shelf=value
         tags.append(b)
       }
     }
     play.hidden=!rows.length
     choose('all')
   }
   function visibleActions(){
     return rows.filter(r=>!r.control.hidden&&!r.control.disabled)
   }
   // Keep all text input local. Typing "pin", "museum" or "night" must
   // not open photo mode, toggle sound or let a letter move the player.
   filter.oninput=()=>{section='all';renderList()}
   $('activity-reset').onclick=()=>{choose('all');filter.focus()}
   tags.onclick=e=>{
     const b=e.target.closest('button[data-shelf]')
     if(b)choose(b.dataset.shelf)
   }
   grid.onclick=e=>{
     const el=e.target.closest('[data-launch]')
     if(!el||el.disabled)return
     const id=el.dataset.launch
     if(Object.hasOwn(names,id)){
       savedScroll=grid.scrollTop;priorSection=section;query=filter.value;lastCard=id
       coursePicker(id)
     }else launch(id)
   }
   function exploreMatch(text){
     const words=normalize(text).split(' ')
     return rows.some(r=>words.every(w=>r.index.includes(w)))
   }
   function browse(text=''){
     if(panel.open&&page==='play')tabs('play')
     else open('play')
     if(panel.open&&page==='play'&&text&&exploreMatch(text))choose('all',text)
   }
   function tabs(key){
     page=key;courseMode='';$('game-routes').hidden=true
     const sky=key==='scene'
     panel.classList.toggle('activities',!sky)
     $('city-scene').hidden=!sky;$('city-play').hidden=sky;pick.hidden=false
     each('[data-page]',b=>pressed(b,b.dataset.page===page))
     if(!sampling){
       scene.setAttribute('aria-expanded',String(sky))
       play.setAttribute('aria-expanded',String(!sky))
     }
     const active=!!k.fares?.active
     $('game-active').hidden=!active
     $('game-mode').textContent=active?(names[k.fares.mode]||'On the road'):''
     $('game-stop').textContent=k.fares?.mode==='tour'?'Request stop':'End activity'
     $('city-camera').hidden=!k.photo
     if(!sky)prepareActivities()
     panel.scrollTop=0
     update(true)
   }
   // Raster both tabs before the first use of the top layer. The dialog
   // remains closed, inert and outside the accessibility tree. Never
   // release pointer lock, change a preference or claim keyboard focus.
   function preview(key){
     if(panel.open)return
     if(!key){
       sampling=false
       panel.classList.remove('preparing')
       panel.inert=false
       panel.removeAttribute('aria-hidden')
       return
     }
     sampling=true
     panel.inert=true
     panel.setAttribute('aria-hidden','true')
     panel.classList.add('preparing')
     tabs(key)
   }
   function close(){
     if(!panel.open)return
     panel.close();nav.keys.clear()
     document.body.classList.remove('city-open')
     for(const b of [scene,play])b.setAttribute('aria-expanded','false')
     document.activeElement?.blur()
   }
   function open(key='scene'){
     if(k.directory?.open||k.driveHelp?.open||k.photo?.active)return
     if(sampling)preview(null)
     if(panel.open&&page===key){close();return}
     if(!panel.open){
       nav.releaseCursor?.()
       document.body.classList.add('city-open')
       panel.showModal()
     }
     tabs(key)
     const focus=q('[data-page="'+key+'"]')
     focus.focus({preventScroll:true})
   }
   function change(data,dt=0){
     c.set(data,dt);update(true)
   }
   function coursePicker(mode){
     const list=k.fares?.courses?.(mode)
     if(!list?.length)return
     const {stats,rank}=k.fares
     const price=n=>'$'+(n/100).toFixed(2)
     const timer=t=>{
       const n=Math.round(t*10)
       return Math.floor(n/600)+':'+String(Math.floor(n%600/10)).padStart(2,'0')+'.'+n%10
     }
     const detail={
       tour:['The Plaza to Rockefeller Center','Jewish Museum to The Met','Natural History to The Majestic'],
       taxi:['From The Plaza','From the Guggenheim','From Herald Square','Start in this neighborhood'],
       trial:['The Plaza to the Empire State Building','The Guggenheim to the Dakota','The Plaza to Bryant Park'],
       courier:['Pier 57 to Pier 62','Through Central Park','Along the Hudson to Pier 40','Worth Square to Union Square']
     }
     const node=$('game-routes')
     const best=i=>mode==='courier'&&stats.runs[i]?price(stats.runs[i]):
       mode==='trial'&&stats.times[i]?.length?timer(stats.times[i].at(-1)):null
     courseMode=mode
     pick.hidden=true
     node.innerHTML='<button type="button" id="city-back">'+icon('right')+'Activities</button>'+
       '<div class="city-section">'+icon(mode)+'<h2>'+names[mode]+'</h2></div>'+
       '<small>Choose a route</small>'+list.map((name,i)=>{
         const record=best(i)
         return '<button type="button" class="city-action" data-course="'+i+'"><i>0'+(i+1)+'</i><span><b>'+name+
           '</b><em>'+detail[mode][i]+(record?' · Best '+record:'')+'</em></span>'+icon('right')+'</button>'
       }).join('')+'<div class="game-record"></div>'
     const record=node.querySelector('.game-record')
     if(mode==='tour'){
       record.textContent='C changes the camera. J follows landmarks. Press K to get out along the way.'
     }else if(mode==='taxi'){
       const rating=stats.rides?(stats.stars/stats.rides).toFixed(1)+' ★':'No rating yet'
       record.textContent=(rank?.name||'Driver')+'  ·  '+rating+'  ·  '+price(stats.cash)+' earned'
       if(stats.shifts)record.append(document.createElement('br'),'Best shift  '+price(stats.bestShift))
     }else record.textContent=mode==='courier'?stats.deliveries+' deliveries completed':'Pass all three gates. Crashes cost time.'
     node.hidden=false
     $('city-back').onclick=back
     each('[data-course]',b=>b.onclick=()=>launch(mode,+b.dataset.course))
     q('[data-course]').focus({preventScroll:true})
     panel.scrollTop=0
   }
   function back(){
     const id=lastCard
     tabs('play')
     choose(priorSection,query);grid.scrollTop=savedScroll
     rows.find(r=>r.id===id)?.control.focus({preventScroll:true})
   }
   function launch(mode,course=0){
     if(k.fares?.active&&!['photo','album'].includes(mode))return
     close()
     if(mode==='cage')return k.hoops?.prompt()?k.hoops.toggle():k.directory?.select('cage')
     if(mode==='pickleball')return k.rally?.prompt()?k.rally.toggle():k.directory?.select('pickleball')
     if(mode==='skate')return k.rink?.prompt()?k.rink.toggle():k.directory?.select('skate')
     if(mode==='drive')return k.directory?.show(true)
     if(mode==='photo'||mode==='album')return k.photo?.open(mode==='album')
     if(!Object.hasOwn(names,mode)){
       const r=rows.find(r=>r.id===mode)
       if(r)k.directory?.select(mode,r.title,r.key?r.key+' · '+r.help:r.help)
       return
     }
     if(k.fares&&!k.fares.active){
       const start=()=>k.fares.start(mode,course)
       return k.arrival?k.arrival.take(k.fares.courses?.(mode)?.[course]||names[mode],names[mode],start):start()
     }
   }
   scene.onclick=()=>open('scene')
   play.onclick=()=>open('play')
   $('city-close').onclick=close
   $('city-reset').onclick=()=>change({time:'day',season:'summer',weather:'clear',cycle:0},.6)
   $('city-camera').onclick=()=>launch('photo')
   $('game-stop').onclick=()=>{
     if(k.fares?.mode==='tour'){close();k.fares.action('K');return}
     k.fares?.stop();tabs('play')
   }
   minute.oninput=()=>change({time:+minute.value/60,cycle:0})
   cycle.onclick=()=>change({cycle:c.cycling?0:24})
   panel.oncancel=e=>{
     e.preventDefault()
     if(courseMode)back()
     else if(page==='play'&&filter.value)choose('all')
     else close()
   }
   panel.addEventListener('pointerdown',e=>{
     if(e.target!==panel)return
     const b=panel.getBoundingClientRect()
     if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)close()
   })
   each('[data-page]',b=>b.onclick=()=>tabs(b.dataset.page))
   each('[data-hour]',b=>b.onclick=()=>change({time:b.dataset.hour,cycle:0}))
   each('[data-weather]',b=>b.onclick=()=>change({weather:b.dataset.weather},.85))
   each('[data-season]',b=>b.onclick=()=>change({season:b.dataset.season},1.18))
   function key(e){
     if(panel.open&&page==='play'&&!courseMode){
       if(e.target===filter){
         if(!e.isComposing&&(e.code==='Enter'||e.code==='ArrowDown')){
           e.preventDefault()
           const first=visibleActions()[0]?.control
           if(e.code==='ArrowDown')first?.focus()
           else if(!e.repeat)first?.click()
         }
         return true
       }
       if(e.code==='Slash'&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
         e.preventDefault();filter.focus();filter.select();return true
       }
       if(grid.contains(e.target)&&e.code.startsWith('Arrow')){
         const items=visibleActions(),i=items.findIndex(r=>r.control===e.target)
         const stride=items[1]&&items[1].control.offsetTop===items[0].control.offsetTop?2:1
         const shift={ArrowRight:1,ArrowLeft:-1,ArrowUp:-stride,ArrowDown:stride}[e.code]
         e.preventDefault()
         if(i+shift<0)filter.focus()
         else items[i+shift]?.control.focus()
         return true
       }
     }
     if(e.ctrlKey||e.altKey||e.metaKey)return panel.open
     if(!e.repeat){
       if(panel.open&&courseMode&&/^Digit[1-4]$/.test(e.code)&&+e.code.at(-1)<=k.fares.courses(courseMode).length){
         e.preventDefault();launch(courseMode,+e.code.at(-1)-1);return true
       }
       if(e.code==='KeyN'){e.preventDefault();open('scene');return true}
       if(e.code==='KeyU'&&!play.hidden){e.preventDefault();open('play');return true}
       if(e.code==='KeyP'&&k.photo){e.preventDefault();launch('photo');return true}
     }
     return panel.open
   }
   scene.hidden=false;play.hidden=false
   return {get open(){return panel.open},show:open,close,update,key,launch,preview,browse,exploreMatch}
 }
})()
