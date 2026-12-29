'use strict'
;(()=>{
 const byId=id=>document.getElementById(id)
 const make=(tag,parent,id)=>{
   const e=document.createElement(tag)
   if(id)e.id=id
   parent.append(e)
   return e
 }
 const buttons=ids=>ids.map(byId).filter(b=>b&&!b.hidden&&!b.disabled)
 const neutral=p=>Math.max(Math.abs(p.lx),Math.abs(p.ly),Math.abs(p.rx),Math.abs(p.ry),p.lt,p.rt)<.08
 const cycle=(a,i,d)=>a[(i+d+a.length)%a.length]
 let ui,session
 function build(){
   const chart=byId('chart'),aim=make('div',chart,'mapPadAim'),title=make('span',aim)
   const bar=make('div',chart,'mapPadBar'),actions=make('div',bar),nav=make('div',bar)
   aim.setAttribute('aria-hidden','true')
   return {aim,title,actions,nav}
 }
 function reset(){
   if(!session)return
   const {guide,item,dir}=session
   session=null
   if(item)delete item.dataset.mapFocus
   delete guide.dataset.padMap
   if(dir.open)dir.pad.highlight(null)
 }
 function focus(p,s,el){
   if(s.item===el&&document.activeElement===el)return
   if(s.item)delete s.item.dataset.mapFocus
   s.item=el
   if(el){
     el.dataset.mapFocus=''
     p.focus(el)
   }else if(s.guide.contains(document.activeElement))document.activeElement.blur?.()
 }
 function pane(s,mode){
   if(s.mode===mode)return
   s.mode=s.guide.dataset.padMap=mode
   s.hints=''
 }
 function map(p,s,id=null,recenter=true){
   pane(s,'map')
   // A held accelerator or walking stick must not throw the newly opened
   // map sideways or zoom straight into the player's feet.
   s.armed=neutral(p)
   focus(p,s,null)
   s.pad.highlight(id,recenter&&!!id,.18)
 }
 function list(p,s,index=0,keep=null){
   const {pad}=s,rows=byId('results').children
   let button=pad.row(index)
   if(keep){
     pad.row(index+8)
     button=Array.prototype.find.call(rows,b=>pad.id(b)===keep)||pad.row(0)
   }
   pane(s,'list')
   s.index=button?Array.prototype.indexOf.call(rows,button):0
   focus(p,s,button)
   pad.highlight(pad.id(button)||null)
 }
 function pin(p,s){
   pane(s,'pin')
   s.options=buttons(['route-here','visit','drive-here','over'])
   focus(p,s,s.options[0])
 }
 function tools(p,s){
   s.fromList=s.mode==='list'
   s.saved=s.fromList?s.pad.id(s.item):target(s)?.id
   pane(s,'tools')
   const modes=byId('route-tools').hidden?[]:['jump-mode','route-mode','route-stop']
   s.options=buttons([...modes,'whole','coverage','copy-view'])
   focus(p,s,s.options[modes.length&&!s.pad.routing?1:0])
 }
 function choose(p,s,b){
   const switchMode=b.id.endsWith('-mode')
   p.click(b)
   if(switchMode&&s.fromList)list(p,s,s.index,s.saved)
   // Keep a named destination when changing modes, even if the door is
   // a block away from its jump viewpoint. Never re-offer a hidden ride.
   else if(switchMode&&s.pad.offers(s.saved))map(p,s,s.saved)
   else map(p,s)
 }
 function settle(s){
   if(!s.moving)return
   s.moving=false
   s.pad.settled()
 }
 // The reticle uses the actual de-cluttered marker set. Look up the
 // closest one only after a redraw, including asynchronous atlas loads.
 function target(s){
   const a=s.pad
   if(a.marks===s.marks)return s.target
   s.marks=a.marks
   let best=100,hit=null
   for(const m of s.marks){
     const d=(m.u-a.width*.5)**2+(m.v-a.height*.5)**2
     if(d<best||hit&&d===best&&m.id===a.highlighted){best=d;hit=m}
   }
   return s.target=hit
 }
 function snap(p,s,dx,dy){
   const a=s.pad,old=target(s)
   let best=Infinity,hit=null
   for(const m of a.marks){
     if(m===old)continue
     const x=m.u-(old?.u??a.width*.5),z=m.v-(old?.v??a.height*.5)
     const along=x*dx+z*dy,across=Math.abs(x*dy-z*dx)
     if(along<2||across>along*1.3)continue
     const cost=along+1.6*across+across*across/along
     if(cost<best){best=cost;hit=m}
   }
   if(hit)a.highlight(hit.id,true)
   else {a.move(dx*a.width*.32,dy*a.height*.32);a.settled()}
   p.feedback('point')
 }
 function motion(p,s){
   const dir=i=>Number(p.hit(i)||p.repeat(i))
   const dx=dir(15)-dir(14),dy=dir(13)-dir(12)
   if(dx||dy){settle(s);snap(p,s,dx,dy);return}
   if(!s.armed){s.armed=neutral(p);return}
   const ease=x=>x*(.28+.72*Math.abs(x))
   const x=ease(p.lx)+.24*p.rx,z=ease(p.ly)+.24*p.ry,zoom=p.rt-p.lt
   if(!x&&!z&&!zoom){settle(s);return}
   const dt=Math.min(.06,p.dt)
   const speed=Math.min(750,Math.max(320,s.pad.height))
   if(s.pad.move(x*dt*speed,z*dt*speed,Math.exp(2.25*dt*zoom)))s.moving=true
 }
 function line(el,rows){
   el.replaceChildren()
   for(const [glyph,label] of rows){
     const item=make('span',el)
     make('kbd',item).textContent=glyph
     item.append(label)
   }
 }
 function present(p,s){
   const {mode,pad,item}=s,hit=mode==='map'?target(s):null
   if(s.painted!==hit){
     if(!s.painted||s.painted.id!==hit?.id)ui.title.textContent=hit?pad.title(hit.id):''
     s.painted=hit
     const x=hit?hit.u-pad.width*.5:0,y=hit?hit.v-pad.height*.5:0
     ui.aim.style.transform='translate('+x+'px,'+y+'px)'
   }
   const activity=item?.classList.contains('guide-activities')
   const key=p.kind+mode+pad.routing+!!hit+(mode==='tools'?item.id:mode==='list'?!!item+':'+!!pad.id(item)+activity:'')
   if(key===s.hints)return
   s.hints=key
   const g=i=>p.label(i),pair=i=>g(i)+'/'+g(i+1)
   const accept=pad.routing?'Directions':'Jump'
   if(mode==='pin'||mode==='tools'){
     line(ui.actions,[[g(0),mode==='pin'?'Confirm':'Select'],[g(20),'Choose'],[g(1),'Back']])
     ui.nav.replaceChildren()
     if(mode==='tools'){
       for(const b of s.options){
         const q=make('span',ui.nav)
         q.textContent=b.id==='whole'?'All Manhattan':b.textContent.trim()
         if(b===item)q.className='mapCurrent'
       }
     }
     return
   }
   const list=mode==='list'
   const main=[]
   if(list&&item)main.push([g(0),activity?'Open':accept])
   if(!list)main.push([g(0),hit||pad.routing?accept:'Drop pin'])
   const tools=byId('route-tools').hidden?'Tools':!pad.routing?'Directions':byId('route-stop').hidden?'Jump':'Jump / End'
   main.push([g(2),list?(pad.id(item)?'Show on map':'Map'):'Places'],[g(3),'Search'],[g(11),tools],[g(1),list?'Back':'Close'])
   line(ui.actions,main)
   line(ui.nav,list?[[g(12)+g(13),'Browse'],[g(14)+g(15),'Page'],[pair(4),'Filters']]:
     [[g(18),'Pan'],[g(20),'Snap'],[pair(6),'Zoom'],[pair(4),'Filters'],[g(10),'Locate']])
 }
 function move(p,s){
   const {pad}=s,delta=p.nav.x||p.nav.y
   // The keyboard owns B and Done. Re-enter on the results without
   // forwarding either button to a freshly selected destination.
   if(s.keys){s.keys=false;list(p,s);return}
   if(p.hit(1)||s.mode==='tools'&&p.hit(11)){
     if(s.mode==='map'){p.click(byId('close'));return}
     if(s.mode==='pin')pad.cancelPin()
     if(s.mode==='tools'&&s.fromList)list(p,s,s.index,s.saved)
     else if(s.mode==='tools')map(p,s,pad.highlighted,false)
     else map(p,s)
     p.feedback('back')
     return
   }
   if(s.mode==='pin'||s.mode==='tools'){
     if(p.hit(0)){
       if(s.mode==='pin')p.click(s.item)
       else choose(p,s,s.item)
     }else if(delta){
       focus(p,s,cycle(s.options,s.options.indexOf(s.item),delta))
       p.feedback('point')
     }
     return
   }
   const filter=Number(p.hit(5)||p.repeat(5))-Number(p.hit(4)||p.repeat(4))
   if(filter||p.hit(2)||p.hit(3)||p.hit(10)||p.hit(11))settle(s)
   if(p.hit(10)){p.click(byId('findme'));map(p,s);return}
   if(p.hit(11)){tools(p,s);p.feedback('select');return}
   if(p.hit(3)){s.keys=p.keyboard(byId('query'))!==false;return}
   if(filter){
     const a=Array.from(byId('filters').children).filter(b=>!b.hidden&&!b.disabled)
     p.click(cycle(a,a.findIndex(b=>b.dataset.cat===pad.category),filter))
     if(s.mode==='list')list(p,s)
     else map(p,s)
     return
   }
   if(s.mode==='list'){
     if(!s.item||s.item.parentNode!==byId('results')){
       if(s.item||pad.row(0))list(p,s,s.index)
       else if(p.hit(2))map(p,s)
       return
     }
     if(p.hit(0)){p.click(s.item);return}
     if(p.hit(2)){map(p,s,pad.id(s.item));p.feedback('select');return}
     if(delta){
       const count=s.index
       list(p,s,Math.max(0,s.index+(p.nav.x?p.nav.x*6:p.nav.y)))
       if(s.index!==count)p.feedback('point')
     }
     return
   }
   if(p.hit(2)){
     list(p,s,pad.highlighted?s.index||0:0,pad.highlighted)
     p.feedback('select')
     return
   }
   if(p.hit(0)){
     // Act on the marker we showed. A late refresh can replace the
     // de-cluttered markers underneath the cursor between two frames.
     const id=target(s)?.id
     if(id!==s.painted?.id)return
     pad.pick(id)
     if(s.dir.open&&!byId('placepin').hidden)pin(p,s)
     p.feedback('select')
     return
   }
   motion(p,s)
 }
 function poll(p){
   const dir=p.k?.directory
   if(!p.active||!dir?.open||!dir.pad){reset();return false}
   if(session?.dir!==dir){
     reset()
     ui??=build()
     session={dir,pad:dir.pad,guide:byId('guide'),item:null}
     dir.coverage?.point()
     if(byId('placepin').hidden)map(p,session)
     else pin(p,session)
   }else move(p,session)
   if(session)present(p,session)
   return true
 }
 // The closed atlas has drawn its real marker list. Sample only the
 // visual cues. No live session, focus change, highlight or pan.
 let trial
 poll.preview=(p,pad)=>{
   if(trial&&!session)delete trial.dataset.padMap
   trial=null
   if(session||!p?.label||!pad)return
   const guide=byId('guide')
   if(!guide?.inert||guide.open||!guide.classList.contains('preparing'))return
   ui??=build()
   trial=guide
   const sample={pad,guide,item:null}
   pane(sample,'map')
   present(p,sample)
 }
 poll.reset=reset
 window.CityPadMap=poll
})()
