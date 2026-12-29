'use strict'
// Optional timed skating at Rockefeller Center. All gameplay is handled by
// CityRinkRide and walk.js. This layer only reads rider state or toggles E.
window.CityRinkHud=function(k){
 const rink=k.rink
 if(!rink?.prompt)return
 let shell,button,action,speed,lap,bar,info,cue,clock,visible=false,active=false,next=0,score=0,old=0,prior=0,flash=0,result='',best=false
 const time=n=>{
   const t=Math.round(n*100)
   return (t>=6000?Math.floor(t/6000)+':':'')+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')
 }
 function set(node,value){if(node.textContent!==value)node.textContent=value}
 function setup(){
   shell=document.createElement('aside');shell.id='rink-hud'
   shell.setAttribute('aria-label','Skating')
   shell.innerHTML='<button class="panel" type="button" aria-keyshortcuts="E"><svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h8v4q1 4 9 5c2.6.3 3.4 1.5 3 3H4l-1-3L4 3ZM7 15v5m11-5v5M3 19q0 1 2 1h17q3 0 4-3M9 7h4m-2 3 3-1"/></svg><span></span><kbd>E</kbd></button>'+
     '<section class="panel"><div><small></small><b></b></div><div><strong></strong><span></span></div><p></p><i></i></section>'+
     '<div class="panel rink-keys"><kbd>W</kbd>Push<em>·</em><kbd>A</kbd><kbd>D</kbd>Carve<em>·</em><kbd>Space</kbd>Brake</div>'
   const pick=s=>shell.querySelector(s)
   button=pick('button')
   button.onclick=()=>{rink.toggle();button.blur();draw()}
   action=pick('button span')
   cue=pick('small');speed=pick('b');bar=pick('i');lap=pick('strong');clock=pick('section span');info=pick('p')
   document.body.append(shell)
 }
 function draw(){
   // The skate hint can only appear on the rink. Avoid walking the scene
   // graph or updating DOM when the player is elsewhere in Manhattan.
   const x=k.eye.x,z=k.eye.z,on=rink.active
   if(!visible&&!on&&(Math.abs(x+520)>32||Math.abs(z+4410)>32))return
   const prompt=rink.prompt()
   if(!prompt){
     if(visible){shell.hidden=true;document.body.classList.remove('skating');visible=false}
     return
   }
   if(!shell)setup()
   const q=rink.state,now=k.time.value
   if(!visible||active!==on){
     visible=true;active=on;next=0;shell.hidden=false
     document.body.classList.toggle('skating',on)
     set(action,prompt)
     button.setAttribute('aria-pressed',String(on))
     if(!on)return
     score=q.laps;flash=0;prior=q.progress;old=q.impacts
   }
   if(!on)return
   if(q.laps!==score){
     score=q.laps;flash=now+3.25;best=q.best===q.last
     result=best?'Best lap':'Lap '+score
   }else if(q.impacts!==old||prior>.09&&q.progress===0){
     flash=now+1.85;result='Lap reset';best=false
   }
   old=q.impacts;prior=q.progress
   if(next>now&&next<now+.11)return
   next=now+.048
   const show=now<flash,done=show&&result!=='Lap reset'
   set(speed,Math.round(q.speed*2.236936)+' mph')
   set(cue,'The Rink')
   set(lap,show?result:'Lap '+(score+1))
   set(clock,time(done?q.last:q.lap))
   set(info,show&&!done?'Stay wide and avoid contact':q.best?'Session best  '+time(q.best):'Circle the ice in either direction')
   bar.style.transform='scaleX('+(done?1:q.progress.toFixed(3))+')'
 }
 return draw
}
