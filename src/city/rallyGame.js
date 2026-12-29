'use strict'
// Court 9. Lengths in metres, heights above the rubber surface. One clock
// owns both hands, both bounces, the opponent, scoring and sound cues.
// No rendering dependency. qa/rally29.cjs replays entire matches at
// different update frequencies against this same controller.
;(()=>{
 const {abs,hypot,min,max,sqrt}=Math
 const g=9.81,G=g*.5,R=.037,restitution=.67,grip=.785
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const ease=x=>(x=clamp(x),x*x*(3-2*x))
 const home=[.48,1.02,-.68],away=[.5289192086856535,.76680669660601,.5390820489612218]
 const set=(p,u,y,v)=>{p[0]=u;p[1]=y;p[2]=v;return p}
 const touch=(a,h)=>[a.u+h[0],h[1],a.v+h[2]]
 const reach=(p,h)=>[p[0]-h[0],p[2]-h[2]]
 const line=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 // Fit two arcs and a skidding floor contact. A feed is specified by
 // receiving position. A shot is specified by its aimed first bounce.
 function flight(p,T,q,height,aim=false){
   const vy=(R-p[1])/T+G*T,up=(g*T-vy)*restitution
   const delta=up*up-2*g*(height-R)
   if(delta<0)throw Error('Unreachable strike')
   const rise=(up-sqrt(delta))/g,H=T+rise
   const duration=aim?T:T+grip*rise
   const du=(q[0]-p[0])/duration,dv=(q[1]-p[2])/duration
   const cross=-p[2]/dv
   function at(t,out=[]){
     t=max(0,t)
     const h=max(0,t-T)
     const w=t<=T?t:T+grip*h
     const y=t<=T?p[1]+t*(vy-G*t):R+h*(up-G*h)
     return set(out,p[0]+du*w,max(R,y),p[2]+dv*w)
   }
   const net=at(cross),contact=at(H),bounce=at(T)
   const clear=net[1]-(.895+.018*abs(net[0]))-R
   return {p,T,H,rise,du,dv,vy,up,cross,clear,net,bounce,at,contact}
 }
 // Time-limited straight movement with constant acceleration, optional
 // cruising and a planted finish. A failed reach ends at the last
 // attainable position. No teleport to the ball, even on the last frame.
 function run(a,u,v,start,end,top=4.48,accel=10.85){
   const dx=u-a.u,dz=v-a.v,d=hypot(dx,dz)||1e-8
   const span=max(.001,end-start),ramp=min(top/accel,span*.5)
   const feasible=accel*ramp*(span-ramp)
   const length=min(feasible,d),b=length/(ramp*(span-ramp))
   const ux=dx/d,uz=dz/d,x=a.u,z=a.v
   function place(t){
     const n=clamp(t-start,0,span),edge=min(n,span-n)
     const m=n<ramp?.5*b*n*n:
       n<=span-ramp?b*ramp*(n-.5*ramp):length-.5*b*edge*edge
     const speed=b*min(ramp,edge)
     a.u=x+ux*m;a.v=z+uz*m
     a.du=ux*speed;a.dv=uz*speed
   }
   return {place,span,end,start,miss:d-length,feet:[x+ux*length,z+uz*length]}
 }
 function batting(x,v){return {u:x,v,du:0,dv:0,age:1}}
 function serveBall(a,age,gather,out=[]){
   if(age<-.64){
     const [u,y,v]=gather(age)
     return set(out,a.u+u,y,a.v+v)
   }
   const start=gather(-.64),t=clamp(.64+age,0,.64),T=.25
   const down=(R-start[1])/T+G*T,post=.64-T
   const up=(away[1]-R)/post+G*post
   const h=t<=T?start[1]+t*(down-G*t):R+(t-T)*(up-G*(t-T))
   const w=(t<=T?t:T+grip*(t-T))/(T+grip*post)
   return set(out,a.u+start[0]+w*(away[0]-start[0]),h,a.v+start[2]+w*(away[2]-start[2]))
 }
 function CityRallyGame(gather,seed=177){
   const user=batting(-.28,7.07),rival=batting(-.42,-6.94)
   const ball=[0,1,0]
   Object.assign(rival,{row:1,lane:2,t:0,ball,gesture:'ready',feed:false,miss:false})
   const inbox=[],s={
     t:0,phase:'ready',elapsed:0,length:.8,home:0,away:0,point:0,
     exchanges:0,longest:0,hits:0,aim:0,depth:0,target:[0,-4.6],power:0,
     ball,radius:R,size:0,events:inbox,user,rival,result:'',tip:'',best:false,
     swing:null,shot:null,clock:-2,open:false,quality:0,streak:0
   }
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   let route,against,receiveAt=0,previousHit=-2,lastRival=-2,feedEnd=-3
   let due=0,bounced=false,skid=0,repel,pattern=[],prelude
   const sound=(name,p,gain=1)=>inbox.push([name,p[0],p[1],p[2],gain,s.t])
   function phase(name,duration){
     s.phase=name;s.elapsed=0;s.length=duration
   }
   function aim(dx,dz){
     s.aim=clamp(dx,-1,1);s.depth=clamp(dz,-1,1)
     const side=s.aim*2.32
     const deep=s.depth<0?1.79:.79
     s.target[0]=side;s.target[1]=-(4+s.depth*deep)
   }
   aim(0,0)
   function legs(p,h,u,v,delay,end){
     route=run(user,p,h,s.t+delay,s.t+end,5.12,12.3)
     against=run(rival,u,v,s.t+.11,s.t+end,3.86)
   }
   function ready(first){
     phase('ready',.8)
     s.exchanges=0;s.best=false;s.result='';s.tip='';s.swing=s.shot=null
     s.size=0;s.quality=0;s.clock=-2;s.open=false
     rival.gesture='ready';rival.feed=false;rival.miss=false
     rival.age=user.age=1
     // Alternate a short seed of directions throughout one exchange.
     pattern=[rnd()<.5?-1:1,rnd()<.55?-1:1,rnd()<.5?-1:1]
     if(first){set(ball,0,R,-7);route=against=null}
   }
   function feed(){
     phase('feed',1.12)
     s.point++
     lastRival=s.t+s.length;feedEnd=lastRival+.58
     rival.age=-1.12;rival.feed=true
     serveBall(rival,rival.age,gather,ball)
   }
   function inbound(opening){
     lastRival=s.t
     rival.age=0;rival.miss=false;rival.gesture='play'
     const p=touch(rival,away)
     sound(opening?'dink':'volley',p,.96)
     const turn=s.exchanges
     const dir=pattern[turn%3]*(turn>=3?-1:1)
     // Keep the serve generous. Later shots pull the player wider.
     const width=opening?.58+rnd()*.55:1.04+rnd()*1.21
     const u=dir*width+.12,v=opening?6.18:5.23+rnd()*1.28
     const h=opening?1.42:1.345-.085*min(1,turn/5)+.105*rnd()
     const a=s.shot=flight(p,h,[u,v],home[1])
     phase('in',a.H)
     const prior=s.swing
     s.swing=null;s.clock=-a.T;s.open=false;s.quality=0
     s.power=0;receiveAt=s.t+a.H;bounced=false
     const [rx,rz]=reach(a.contact,home)
     route=run(user,rx,rz,s.t+.106,receiveAt-.08,5.18,12.72)
     // Recover part of the way to the middle, leaving the opposite
     // line open after a strong angle. Keep the side on which we hit.
     // Under pressure, the opponent can commit to one side or close
     // the net early. Every point is still decided by the actual reach.
     const exposed=turn>=3&&(turn>=6||rnd()<.31)
     const lane=prior?.u||0
     const guard=exposed?dir*2.05-.31:clamp(rival.u*.39-.23+.23*lane,-1.48,1)
     const approach=exposed?(prior?.v<-.30?-7.18:-3.06):-5.67
     against=run(rival,guard,approach,s.t+.205,receiveAt-.035,3.65,9.48)
     if(abs(rival.u-guard)>.86)skid=s.t+.24
   }
   function press(){
     if(s.phase==='over'){
       if(s.elapsed<.45)return false
       s.home=s.away=s.point=s.longest=s.hits=s.streak=0
       ready(true);return true
     }
     if(s.phase!=='in'||s.swing||s.clock<-.66||s.t>receiveAt-.05)return false
     // Time the stroke to the bounce. Allow a little input latency.
     const e=s.clock-.024
     let quality=1-ease((abs(e)-.052)/(e>0?.27:.334))
     const early=e<-.30
     s.swing={at:s.t,age:s.clock,early,quality,u:s.aim,v:s.depth,target:[...s.target]}
     s.power=early?.54:.38+.62*quality;s.quality=quality
     previousHit=early?s.t+.16:receiveAt
     prelude=min(.18,previousHit-s.t)
     s.open=false
     return true
   }
   function outgoing(){
     const a=s.shot,p=a.contact,b=s.swing
     if(!b||b.early){
       return score(false,b?'Early swing':'Late swing',b?'Wait for the bounce':'Tap as the ball bounces',a)
     }
     s.hits++;s.exchanges++;s.longest=max(s.longest,s.exchanges)
     s.streak=b.quality>.79?s.streak+1:0
     user.age=0
     const drive=clamp((b.v+.48)*.82)
     const T=1.041+.265*(1-b.quality)+.103*(1-drive)
     const u=b.target[0]*(.70+.30*b.quality)
     const v=b.target[1]+(1-b.quality)*(b.v<-.67?2.14:.38)
     const q=s.shot=flight(p,T,[u,v],away[1],true)
     sound(b.v<-.47?'dink':b.quality>.76?'drive':'volley',p)
     phase('out',q.clear<0?q.cross:q.H)
     s.open=false;bounced=false
     route=run(user,-.28+.16*u,6.91,s.t+.14,s.t+s.length-.008,4.02,10.44)
     const [bx,bz]=reach(q.contact,away)
     // Read the shot, split step and chase. The same reachable distance
     // drives both the animation and the point decision.
     const read=.091+.044*rnd()+.037*b.quality+.017*min(5,s.exchanges)
     if(q.clear<0){
       // Start to close down a short shot, then brake as it drops.
       // No lunge after a ball already caught by the net.
       against=run(rival,.73*rival.u+.27*bx,min(-2.1,rival.v+.92),s.t+read,s.t+q.cross-.055,3.1)
       rival.miss=false
       return
     }
     const fatigue=min(1,(s.exchanges-1)/6)
     against=run(rival,clamp(bx,-3.39,3.34),clamp(bz,-7.48,-2.04),s.t+read,s.t+q.H,4.48-.78*fatigue,10.83-1.83*fatigue)
     q.shortBy=line(against.feet,[bx,bz])
     q.wide=abs(q.bounce[0])>3.05+R||q.bounce[2]<-6.705-R
     rival.miss=q.shortBy>.11||q.wide||q.clear<0
     if(!rival.miss&&q.shortBy>.0001){
       // A graze within the paddle radius is still a return. Adjust
       // timing by borrowing the last fraction of the reaction beat.
       const last=run(rival,bx,bz,s.t+max(.022,read-.069),s.t+q.H)
       if(abs(bx)<=3.39&&bz>=-7.48&&bz<=-2.04&&last.miss<.0001)against=last
       else rival.miss=true
     }
     lastRival=s.t+q.H
     rival.age=-q.H
     if(line([rival.u,rival.v],[bx,bz])>1.06)skid=s.t+read+.19
   }
   // Continue the shot over the baseline on a miss. Net impacts shed
   // forward momentum and drop back on the same side of the tape.
   function score(won,title,hint,a,net=false){
     const hit=net?a.net:a.contact
     const vY=net?min(.27,a.vy-g*a.cross)*.21:a.up-g*a.rise
     const loss=net?.12:grip
     repel=[...hit,a.du*loss,vY,a.dv*(net?-loss:loss)]
     set(ball,...hit)
     if(net)sound('net',hit)
     s.home+=+won;s.away+=+!won
     s.best=won;s.result=title;s.tip=hint;s.open=false
     if(!won)s.streak=0
     phase('score',1.65)
     rival.gesture=won?'lose':'win';rival.feed=false
     legs(-.28,7.07,-.42,-6.94,.16,2.30)
   }
   function returned(){
     const a=s.shot,b=s.swing
     if(a.clear<0)return score(false,'Into the net',b.age<0?'Wait for the bounce':'Meet the bounce a little earlier',a,true)
     if(a.wide)return score(false,'Out','Aim inside the sideline',a)
     if(rival.miss){
       const name=b.v<-.68?'Drop winner':abs(b.u)>.67?(b.u*a.p[0]<0?'Crosscourt winner':'Down the line'):'Point won'
       return score(true,name,s.exchanges+' '+(s.exchanges===1?'return':'returns')+' this rally',a)
     }
     inbound(false)
   }
   function aftermath(dt){
     const b=repel
     b[0]+=b[3]*dt;b[2]+=b[5]*dt
     b[1]+=dt*(b[4]-G*dt);b[4]-=g*dt
     if(b[1]<R){
       if(b[4]<-1.31)sound('lowBounce',b,.67)
       b[1]=R;b[4]=b[4]<-.44?-b[4]*.55:0
       b[3]*=.65;b[5]*=.65
     }
     set(ball,b[0],b[1],b[2])
     s.size=min(1-ease((s.elapsed-1.17)/.38),1-ease((abs(b[0])-3.24)/.52),1-ease((abs(b[2])-7.42)/.74))
   }
   let nextFoot=0
   function pose(dt){
     route?.place(s.t);against?.place(s.t)
     const speed=hypot(user.du,user.dv)
     if(speed>1.03&&s.t>=nextFoot){
       nextFoot=s.t+.37-.042*min(3.8,speed)
       sound('step',[user.u+(user.du<0?-.13:.13),.05,user.v],.46+.1*speed)
     }
     rival.t=s.t
     rival.age=min(2,s.t-lastRival)
     rival.feed=s.t<feedEnd&&s.phase!=='score'
     if(rival.age>0&&rival.age<1e-9)rival.age=0
     user.age=min(1,s.t-previousHit)
     if(user.age<0&&prelude)user.age*=.18/prelude
     if(skid&&s.t>=skid){skid=0;sound('skid',[rival.u,.07,rival.v],.69)}
     if(s.phase==='ready'||s.phase==='over'){s.size=0;return}
     if(s.phase==='score'){aftermath(dt);return}
     if(s.phase==='feed'){
       if(rival.age>=-.64)rival.gesture='play'
       serveBall(rival,rival.age,gather,ball)
       s.size=ease(s.elapsed/.22)
       if(rival.age>=-.39&&rival.age-dt<-.39)sound('lowBounce',ball,.84)
       return
     }
     const a=s.shot
     a.at(s.elapsed,ball)
     s.size=1
     if(!bounced&&s.elapsed>=a.T){
       bounced=true
       sound(s.phase==='in'?'bounce':'lowBounce',a.bounce,1)
     }
     if(s.phase==='in'){
       s.clock=s.elapsed-a.T
       s.open=!s.swing&&s.clock>=-.19&&s.t<=receiveAt-.05
     }
   }
   function step(dt){
     if(!Number.isFinite(dt)||dt<=0)return s
     dt=min(.1,dt)
     while(dt>1e-9){
       const n=min(.0125,dt,max(0,s.length-s.elapsed))
       s.t+=n;s.elapsed+=n;dt-=n
       pose(n)
       if(s.elapsed<s.length-1e-9)continue
       switch(s.phase){
         case 'ready':feed();break
         case 'feed':inbound(true);break
         case 'in':outgoing();break
         case 'out':returned();break
         case 'score':
           if(max(s.home,s.away)>=5){phase('over',Infinity);s.size=0;rival.gesture='bye'}
           else ready(false)
           break
       }
     }
     return s
   }
   ready(true)
   return {step,press,aim,state:s}
 }
 CityRallyGame.motion={run,flight,serveBall,home,away}
 if(typeof window!=='undefined')window.CityRallyGame=CityRallyGame
 if(typeof module!=='undefined'&&module.exports)module.exports=CityRallyGame
})()
