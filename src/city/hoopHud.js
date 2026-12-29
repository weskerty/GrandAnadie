'use strict'
// A small courtside score strip. Only the two meter markers change
// during the gather. Keep paint off the composited map and game view.
window.CityHoopHud=function(k,controls){
 const shell=document.createElement('aside')
 shell.id='cage';shell.setAttribute('aria-label','West 4th Street basketball')
 shell.innerHTML=`
 <button class="cage-prompt" type="button" aria-keyshortcuts="E">
 <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">
 <circle cx="12" cy="12" r="9.65"/><path d="M5 5l14 14M19 5 5 19M11 2.5A9 9 0 0 1 2.5 11M13 21.5a9 9 0 0 1 8.5-8.5"/></svg>
 <span><b>The Cage</b> Shoot hoops</span><kbd>E</kbd></button>
 <section class="cage-strip">
   <div><small>WEST 4TH &nbsp; / &nbsp; THE CAGE</small><strong></strong></div>
   <div><b></b><span></span></div>
   <ol aria-label="Shot history"></ol>
   <div class="cage-count"><i></i><em></em></div>
 </section>
 <button class="cage-exit" type="button" aria-keyshortcuts="E">Leave <kbd>E</kbd></button>
 <section class="cage-release">
   <div class="cage-copy" role="status"></div>
   <div class="cage-track"><i></i><b></b></div>
   <p></p>
 </section>
 <button type="button" class="cage-again">Play again <kbd>Space</kbd></button>
 <div class="cage-aim" aria-hidden="true"><i></i></div>`
 const select=s=>shell.querySelector(s)
 const hint=select('.cage-prompt'),leave=select('.cage-exit'),again=select('.cage-again')
 const card=select('.cage-strip'),title=select('strong'),points=select('div:nth-child(2) b')
 const worth=select('div:nth-child(2) span'),records=select('ol'),progress=select('.cage-count i'),run=select('.cage-count em')
 const notice=select('.cage-release'),copy=select('.cage-copy'),line=select('p'),track=select('.cage-track')
 const windowFill=select('.cage-track i'),marker=select('.cage-track b'),aim=select('.cage-aim')
 const entries=[],touch=!!window.matchMedia?.('(pointer:coarse)').matches
 for(let i=0;i<10;i++)entries.push(records.appendChild(document.createElement('li')))
 function toggle(){controls.toggle();hint.blur();leave.blur()}
 hint.onclick=leave.onclick=toggle
 again.onclick=()=>{controls.press('click');again.blur()}
 shell.hidden=true;document.body.appendChild(shell)
 let phase,old,bar=-1,previousAim=-1
 function put(n,v){if(n.textContent!==v)n.textContent=v}
 function show(n,v){if(n.hidden===v)n.hidden=!v}
 function meter(n){return Math.max(0,Math.min(100,Math.round(n*1000)*.1))}
 function draw(q,available=false){
   const active=!!q
   const key=active?'play':available?'hint':'off'
   if(old!==key){
     old=key;phase=null
     document.body.classList.toggle('shooting',active)
     shell.hidden=key==='off';show(hint,!active)
     for(const el of [leave,notice,card])show(el,active)
     if(!active){aim.hidden=true;again.hidden=true}
   }
   if(!active)return
   const finish=q.phase==='final',charging=q.phase==='load'
   const aiming=charging||q.phase==='ready'
   const waiting=q.phase==='walk'||q.phase==='catch'||q.phase==='pass'||q.phase==='send'&&!q.shot&&!q.marks.length
   const changed=phase!==q.phase
   if(changed){
     phase=q.phase
     show(again,finish);show(track,aiming||q.phase==='shoot')
     if(aiming){
       const width=100*(2*q.band)/1.16
       windowFill.style.width=width+'%'
       windowFill.style.left=100*(q.duration-q.band)/1.16+'%'
     }
     show(aim,aiming)
     if(finish)put(line,q.hits+' of 10 made    ·    Best streak '+q.bestStreak)
     else if(aiming)put(line,'Let go in the green zone')
     else if(waiting)put(line,'Five spots   /   Ten shots')
     else put(line,'')
   }
   const a=Math.round(1000*q.aim)+Math.round(q.lift*200)*1000
   if(aiming&&(changed||a!==previousAim)){
     aim.dataset.good=Math.abs(q.aim)<.018&&Math.abs(q.lift)<.06?'1':'0'
     if(!touch&&!charging)put(line,aim.dataset.good==='0'?'Press S to center your aim':'Let go in the green zone')
     previousAim=a
   }
   const value=meter(q.power/1.16)
   if(bar!==value){bar=value;marker.style.left=value+'%'}
   put(title,finish?(q.record?'New best':'Final score'):q.label)
   put(points,q.points+'')
   put(worth,'/ 15')
   put(progress,finish?'Best  '+Math.max(q.points,q.target):'Shot '+(q.shot+1)+' / 10')
   put(run,finish?'Made  '+q.hits:q.shot%2?'Double · 2 pts':'1 point')
   let cue=charging?'Release to shoot':aiming?(touch?'Hold to shoot':'Hold Space or mouse'):waiting?'Get ready':
     finish?(q.points===15?'Perfect game':q.record?'Personal best':'Game over'):
     q.call||q.feedback||'Rebound'
   put(copy,cue)
   if(!finish&&!aiming&&!waiting)put(line,q.call?q.feedback:'')
   const color=finish||!aiming&&!waiting&&q.success?'made':q.call&&!waiting?'miss':''
   if(notice.dataset.call!==color)notice.dataset.call=color
   for(let i=0;i<entries.length;i++){
     const n=entries[i],v=q.marks[i],status=v===0?'miss':v?'made':q.shot===i?'next':''
     if(n.className!==status){
       n.className=status
       n.setAttribute('aria-label','Shot '+(i+1)+(v===0?' missed':v?' scored '+v:status?' next':''))
     }
   }
 }
 return {draw}
}
