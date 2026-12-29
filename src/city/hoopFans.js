'use strict'
// West Fourth spectators. Reuse the walking rig's standing observers,
// pointing solve and expression channels, including the shadow receiver.
// Positions are in the court's own axes, +Z toward the south basket.
;(()=>{
 const {abs,atan2,cos,sin,max,min,hypot,exp}=Math
 const clamp=(x,a,b)=>max(a,min(b,x))
 function rise(u){u=clamp(u,0,1);return u*u*(3-2*u)}
 // x, z, bearing, wardrobe seed, outfit, idle pose, lead hand, foot stagger
 const places=[
    [-4.218,-10.633, .614,2672507,6,3, 1, .083],
    [ 4.441,-10.758,-.638,6899204,7,7,-1,-.032],
    [-6.213, -6.954,1.276,2123655,2,2,-1, .063],
    [-6.266, -5.671,1.894,1849229,0,0, 1,-.064],
    [ 6.625, -5.753,-1.54,7346203,6,4,-1, .049]
 ]
 window.CityHoopFans=function(k,group,q,ball){
   const {x:X,y:Y,z:Z}=group.position,a=group.rotation.y,c=cos(a),s=sin(a)
   let marks=q.marks,count=0,at=-10,prior=-1,score=0,streak=0,list
   const fade=k.eco?32:40
   function guest([u,v,yaw,seed,type,manner,hand,stance],id){
     const o=k.walkers.create(seed,type),x=X+c*u+s*v,z=Z-s*u+c*v
     // All five stances and both shoes are on the grass (-.173) between
     // the raised asphalt and the path, handball courts or garden fence.
     const platform=-.173,ground=k.height(x,z)+platform
     const slopeX=k.height(x+.5,z)-k.height(x-.5,z)
     const slopeZ=k.height(x,z+.5)-k.height(x,z-.5)
     const ink={manner,hand,observer:true,yaw:0,pitch:0,focus:0,motion:0,answer:0,
       accent:(id+2)%4,beat:0}
     // An occasional raised finger after a basket. Supply a point above
     // the shoulder so the normal two-link solver carries the wrist too.
     if(id===0||id===4)ink.landmark={x:hand*.78,y:2.42,z:.82,azimuth:hand*.57,
       elevation:-1.213,reach:.418,point:0}
     Object.assign(o,{x,z,dir:yaw+a,rest:true,role:'spectator',audience:true,outdoor:true,
       hand,stance,putAway:true,platform,slopeX,slopeZ,fadeFar:fade,gait:0,speed:0,
       social:ink,chatWeight:0,talk:id===2||id===3})
     return {o,u,v,dx:sin(yaw),dz:cos(yaw),eye:ground+1.626*o.scale-Y}
   }
   return function collect(clock,offer){
     if(!group.parent||!group.visible||!k.walkers||abs(k.eye.x-X)>fade+7||
       abs(k.eye.z-Z)>fade+11||abs(k.eye.y-Y)>30)return
     if(!list)list=places.map(guest)
     const live=q.phase!=='off',step=clock-prior
     // A score is posted on the downward crossing. A miss is posted
     // only when the round confirms it, never on a rim or glass contact.
     if(q.marks!==marks||!live){marks=q.marks;count=0;at=-10}
     if(live&&marks.length>count){
       count=marks.length;score=marks[count-1];streak=q.streak;at=clock
     }
     prior=clock
     const track=ball.visible,target=ball.position
     const tx=track?target.x:live?q.x:0,tz=track?target.z:live?q.z:-3.67
     const ty=track?target.y:live?q.eye:1.59
     // An unfinished toss can stay live after the challenge closes.
     // Follow it through the descent without posting a second reaction.
     const attention=live?1:track?rise((ty-1.52)*1.82):0
     const alongWest=(1-attention)*rise((sin(clock*.619+.82)-.31)*1.74)
     const shot=count-1,back=score?shot%2:count%2
     // One reaction behind the glass and one on the visible sideline.
     // The quieter partner keeps their arms folded and answers with a nod.
     const side=shot<2?shot+2:shot<6?4:2+(shot%2)
     for(let i=0;i<list.length;i++){
       const {o,u,v,dx,dz,eye}=list[i],g=o.social
       const ex=k.eye.x-o.x,ez=k.eye.z-o.z
       if(ex*ex+ez*ez>=fade*fade)continue
       const t=clock-at-.132-.052*((3*i+count)%5)
       const primary=i===back||i===side,extra=score&&streak>=3
       const active=t>0&&t<1.31&&(primary||extra)
       const phase=active?t/(.962+.11*o.relax):0
       const answer=active?rise(phase*5.61)*rise((1-phase)*2.55)*(primary?1:.44):0
       const cheer=score?answer:0,doubt=score?0:answer
       const beat=sin(phase*14.7+i*.51)
       const pair=i===2||i===3,exchange=pair?alongWest:0
       const reply=exchange*rise(.51+(i===2?1:-1)*sin(2.81*clock))
       const x=tx-u,z=tz-v
       // Resolve azimuth in the planted body frame. Let the walking
       // rig's small saccades lead the turn and avoid rotating the shoes.
       const pan=clamp(atan2(x*dz-z*dx,x*dx+z*dz),-.897,.897)
       const pitch=clamp(atan2(eye-ty,hypot(x,z)),-.702,.428)
       const pause=(1-attention)*.216*sin(clock*.753+o.delay)
       const yaw=pan+(i===2?-.938-pan:.931-pan)*exchange+pause+.15*doubt*beat
       const nod=pitch*(1-exchange)+.079*cheer*beat+.193*doubt-.052*reply
       const gain=step<0||step>.24?1:1-exp(-step*(15+6*o.relax))
       g.yaw+=(yaw-g.yaw)*gain;g.pitch+=(nod-g.pitch)*gain
       g.focus=.598+.402*attention+.39*exchange
       o.lookTo=.51*g.yaw;o.nod=g.pitch-.069
       const salute=g.landmark&&score&&(score===2||shot===0||streak>=3)?cheer:0
       if(g.landmark)g.landmark.point=salute
       g.beat=min(1,phase)
       g.motion=(.844*cheer+.576*doubt+.39*reply)*(1-.81*salute)
       g.answer=cheer*(.564+.351*beat)-.52*doubt+.23*reply
       o.chatWeight=(i===3?.23:.855)*cheer+.257*doubt+.53*reply
       offer(o)
     }
   }
 }
})()
