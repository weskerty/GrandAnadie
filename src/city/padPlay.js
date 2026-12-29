'use strict'
// Priority actions for live activities. The shared sampler owns all held
// keys and edge detection. The photo editor is its own paused context.
;(()=>{
 const none=[]
 const leave=[1,'KeyE','Leave court'],aim=[18,null,'Aim'],look=[19,null,'Fine aim']
 const shots=[[7,'Space','Hold and release to shoot',true],[0,'KeyW','Centre aim'],aim,look,leave]
 const rally=[[7,'Space','Swing'],aim,look,leave]
 const again=[[0,'KeyR','Play again'],leave]
 let lastJ='',lastK='',lastTransfer='',lastJobs=none
 function jobs(p){
   const q=p.k?.fares?.padActions
   if(!q)return none
   // LB still grants the driver both turn signals during a job.
   if(p.down(4)&&!q.transfer){
     const car=p.w?.motor?.()
     if(car?.driving&&!car.state?.tour)return none
   }
   if(lastJ!==q.j||lastK!==q.k||lastTransfer!==q.transfer){
     lastJ=q.j;lastK=q.k;lastTransfer=q.transfer
     const list=[]
     if(q.j)list.push([14,'KeyJ',q.j])
     if(q.k)list.push([15,'KeyK',q.k])
     if(q.transfer)list.push([0,'Space',q.transfer,true])
     lastJobs=list
   }
   return lastJobs
 }
 function sports(p){
   const k=p.k
   if(k?.hoops?.active)return k.hoops.state?.phase==='final'?again:shots
   if(k?.rally?.active)return k.rally.state?.phase==='over'?again:rally
   return null
 }

 const photoCore=[[0,'Space','Take photo'],[1,'Escape','Resume'],[2,'KeyL','Lens'],[3,'KeyB','Album'],
   [19,null,'Aim'],[6,null,'Zoom out'],[7,null,'Zoom in']]
 const tools=[[12,'KeyH','Hide controls'],[13,'KeyR','Reset'],[14,'KeyG','Grid']]
 const movable=[[18,null,'Move'],[4,'KeyQ','Lower',true],[5,'KeyE','Raise',true],[10,'ShiftLeft','Fast',true]]
 const focus=[[11,'KeyF','Focus']]
 const framing=[0,1,2,3].map(n=>photoCore.concat(n&1?movable:none,n&2?focus:none,tools))
 const nav=[20,null,'Navigate'],select=[0,null,'Select']
 const album=[nav,select,[1,'Escape','Camera']]
 const lens=[[20,null,'Adjust lens'],select,[1,'KeyL','Camera']]
 const el=id=>document.getElementById(id)
 function back(p,code){
   p.tap(code)
   const button=el('ph-snap')
   if(button&&!el('ph-overlay').hidden)p.focus(button)
 }
 function editLens(p,tray){
   if(p.hit(1)||p.hit(2)){back(p,'KeyL');return}
   if(p.hit(3)){p.tap('KeyL');p.tap('KeyB');return}
   let item=document.activeElement
   const {x,y}=p.nav
   if(!x&&!y&&!p.hit(0))return
   // Up/down moves between settings. Left/right steps native ranges or
   // selects a sibling in the aspect and colour strips. Keep keyboard,
   // mouse and controller on the same input and click handlers.
   const rows=[],save=el('ph-controls')?.querySelector('[data-f="save"]')
   for(const b of tray.querySelectorAll('input,button')){
     if(b.disabled)continue
     if((b.dataset.aspect!=null||b.dataset.look!=null)&&b.getAttribute('aria-pressed')!=='true')continue
     rows.push(b)
   }
   if(save)rows.push(save)
   if(!rows.includes(item)){
     item=el('lens-fov')
     p.focus(item)
     return
   }
   if(y){p.cycle(rows,y);return}
   if(x&&item.type==='range'){
     const old=item.value
     if(x>0)item.stepUp();else item.stepDown()
     if(old!==item.value)item.dispatchEvent(new Event('input',{bubbles:true}))
     return
   }
   if(x&&(item.dataset.aspect!=null||item.dataset.look!=null)){
     const strip=Array.from(item.parentElement.querySelectorAll('button'))
     item=strip[(strip.indexOf(item)+x+strip.length)%strip.length]
   }else if(!p.hit(0))return
   if(item.type==='range'){back(p,'KeyL');return}
   p.click(item)
   if(!tray.hidden)p.focus(item)
 }
 function photo(p){
   const camera=p.k?.photo
   if(!camera?.active||!p.active)return none
   const book=el('ph-album'),tray=el('ph-lens'),hud=el('ph-overlay')
   if(!book||!tray||!hud)return none
   if(!book.hidden){
     if(p.hit(1)||p.hit(3))back(p,'Escape')
     else if(p.nav.x||p.nav.y||p.hit(0))p.focusGrid(book)
     return album
   }
   if(!tray.hidden&&!hud.hidden){
     editLens(p,tray)
     return lens
   }
   const list=framing[(camera.movable?1:0)+(el('ph-focus-read')?2:0)]
   if(p.hit(1)){p.tap('Escape');return none}
   if(p.hit(2)){
     if(tray.hidden)p.tap('KeyL')
     else p.tap('KeyH')
     p.focus(el('lens-fov'));return lens
   }
   if(p.hit(3)){p.tap('KeyB');return album}
   for(const [i,code,,held] of list){
     if(!code||i>=1&&i<=3)continue
     if(held)p.hold(code,p.down(i))
     else if(p.hit(i))p.tap(code)
   }
   return hud.hidden?none:list
 }
 window.CityPadPlay={jobs,sports,photo}
})()
