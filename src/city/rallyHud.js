'use strict'
// Score, aim and stroke timing are separate so the player can follow the
// ball instead of reading a changing block of text.
window.CityRallyHud=function(k,api){
 const root=document.createElement('aside')
 root.id='rally'
 root.hidden=true;root.setAttribute('aria-label','Wollman pickleball')
 root.innerHTML=`
  <button type="button" class="join" aria-keyshortcuts="E">
   <svg viewBox="0 0 28 28" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true" stroke-linecap="round">
    <path d="M9 18c-1-4-3-5 0-8l5-5c2-2 4-2 6 0l3 3c2 2 2 4 0 6l-5 5c-3 3-4 1-8 0l-6 6-1-1Z"/>
    <circle cx="21" cy="23" r="2.4"/><path d="m10 9 9 9m-6-12 9 9"/>
   </svg><span><b>Wollman</b> Play pickleball</span><kbd>E</kbd>
  </button>
  <section class="board" aria-label="Score">
    <div class="tag"><span>WOLLMAN</span>COURT 9</div>
    <div class="game"><div>You <strong>0</strong></div><div>Rival <strong>0</strong></div></div>
    <div class="rule"><span>First to 5</span><button type="button" class="leave" aria-keyshortcuts="E">Leave <kbd>E</kbd></button></div>
  </section>
  <button class="stroke" type="button" aria-keyshortcuts="Space">
    <span class="read"><b></b><em></em></span>
    <span class="clock" aria-hidden="true"><span></span><i></i></span>
    <span class="hint"></span>
  </button>`
 document.body.appendChild(root)
 const q=n=>root.querySelector(n),join=q('.join'),leave=q('.leave'),board=q('.board')
 const me=q('.game strong'),opp=q('.game div+div strong'),button=q('.stroke')
 const call=q('.read b'),tag=q('.read em'),line=q('.hint'),track=q('.clock'),marker=q('.clock i')
 const touch=!!window.matchMedia?.('(pointer:coarse)').matches
 const move=touch?'Swipe to aim':'A D  ·  Aim    W  ·  Deep    S  ·  Drop'
 const hit=touch?'Tap to swing':'Space or click'
 const hint=touch?'Swipe to aim   ·   Tap on the bounce':'A D  ·  Aim      Space or click on the bounce'
 const write=(el,v)=>{if(el.textContent!==v)el.textContent=v}
 function visible(el,on){if(el.hidden===on)el.hidden=!on}
 join.onclick=leave.onclick=e=>{api.toggle();e.currentTarget.blur()}
 button.onpointerdown=e=>{if(e.button===0){api.press();e.preventDefault()}}
 button.onclick=e=>{if(!e.detail)api.press();button.blur()}
 let mode,state=-1
 function draw(s,offer=false){
   const status=s?'play':offer?'join':'off'
   if(mode!==status){
     mode=status
     root.hidden=status==='off'
     document.body.classList.toggle('playing-nine',!!s)
     visible(join,!s);visible(board,!!s);visible(button,!!s)
   }
   if(!s)return
   write(me,String(s.home));write(opp,String(s.away))
   const type=s.phase,ball=type==='in',swing=s.swing,last=s.home>s.away
   const look=swing?.u??s.aim,push=swing?.v??s.depth
   let title='On the bounce',what=hint,flag='Ready',tone=''
   if(type==='over'){
     title=last?'Match won':'Match lost'
     what=touch?'Tap to play again':'Space  ·  Play again'
     flag='Best rally  '+s.longest
     tone=last?'win':'lose'
   }else if(type==='score'){
     title=s.result;what=s.tip;flag=s.best?'Your point':'Rival point';tone=s.best?'win':'lose'
   }else if(type==='out'||ball&&swing){
     title=swing.early?'Too early':swing.quality>.92?'Sweet spot':swing.age<-.10?'Early contact':swing.age>.17?'Late contact':'Good return'
     what=move;flag=(s.exchanges+(type==='out'?0:1))+'  /  Rally'
     tone=swing.early?'lose':swing.quality>.92?'win':''
   }else if(ball||type==='feed'){
     title=s.open?'Swing now':type==='feed'?'Get ready':s.clock>0?'Late':'Watch the bounce'
     what=ball?hit+'   ·   '+(touch?move:'A D  aim   W S  depth'):hint
     flag=(push>.48?'Deep':push<-.48?'Drop':'Drive')+(look<-.38?'  ↖':look>.38?'  ↗':'  ↑')
     tone=s.open?'win':''
   }else if(api.joining){title='Taking position';flag='Singles'}
   write(call,title);write(tag,flag);write(line,what)
   if(button.dataset.tone!==tone)button.dataset.tone=tone
   visible(track,type==='feed'||ball||type==='out')
   const t=type==='out'||ball&&swing?swing.age:ball?s.clock:-1
   const a=Math.min(1000,Math.max(0,Math.round((t+.83)*875)))
   if(state!==a){
     marker.style.left=(.1*a).toFixed(1)+'%'
     state=a
   }
 }
 return {draw}
}
