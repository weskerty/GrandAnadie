// Rear-seat choreography. Time comes from the pause-aware fare, and
// positions from the actual pavement, door sockets and sprung seat.
// No timers, hidden render rig or extra scene traversal.
;(()=>{
'use strict'
const {abs,min,max,sin,cos,atan2,hypot,ceil,floor,exp}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
const delta=(from,to)=>atan2(sin(to-from),cos(to-from))
const facing=a=>atan2(a.fx,a.fz)
const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const speedIntegral=t=>t*t*t*(1-.5*t)
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z)

function prepare(a,job){
  // Pick voice and wardrobe at dispatch. The same face and voice must
  // exist even before streaming makes this actor visible to the camera.
  const seed=job.seed|0,n=(Math.imul(seed^0x2129,0x9e3779b1)>>>0)
  const outfit=[0,5,4,1,8,5][(n>>>8)%6]
  a.seed=seed;a.voice=outfit%2?'female':'male'
  a.speakingUntil=0;a.speakingLevel=undefined;a.speakingCue=null
  a.taxi={outfit,rush:job.rush,hail:1,glance:0,speech:0,mouth:0,smile:0,look:0,
    nod:0,hand:0,lean:0,roll:0,tilt:0,raise:0,brace:0,turn:0,footPhase:0,walk:null,
    lastHit:-10,lastLine:-10,lastEvent:'',lines:{},moving:0,clock:0,
    askAfter:Infinity,reply:'',replyAt:-10,phrase:null,average:0,accentAt:-10,accent:0}
  return a
}
function cue(k,q,event){
  const a=q.actor,r=a?.taxi
  if(!r)return
  if(event==='clear'){
    k.fareVoice?.(event,q,a)
    a.speakingUntil=0;a.speakingLevel=undefined;a.speakingCue=null
    return
  }
  if(event==='hit'){
    if(q.clock-r.lastHit<3.2)return
    r.lastHit=q.clock
  }else if(r.lines[event])return
  if(event==='ride')r.askAfter=q.clock+2.35
  if(event==='arrive'||event==='hit')r.reply=''
  r.lines[event]=true
  r.lastLine=q.clock;r.lastEvent=event
  k.fareVoice?.(event,q,a)
}

// Time the turn before putting weight on the first foot. Smooth the
// shoulders through bends while the feet stay in the verified corridor.
// A 10 cm corner cut has at most 5 cm deviation, inside its 65 mm pad.
function track(path,road,duration,entry,exit){
  const points=[]
  let length=0
  for(const p of path){
    const prev=points.at(-1),d=prev?dist(prev,p):0
    if(prev&&d<.0001)continue
    length+=d
    points.push({x:p.x,z:p.z,at:length,y:p.y})
  }
  if(points.length===1)points.push({...points[0]})
  let yaw=entry
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    p.length=q.at-p.at
    p.yaw=yaw+=delta(yaw,heading(p,q))
    p.dx=sin(yaw);p.dz=cos(yaw)
  }
  const first=points[0],last=points.at(-2),goal=exit==null?yaw:yaw+delta(yaw,exit)
  const startTurn=min(duration*.287,.087+.159*abs(first.yaw-entry))
  const endTurn=exit==null?0:min(duration*.252,.079+.132*abs(goal-yaw))
  const run=duration-startTurn-endTurn
  const ramp=min(.337,run*.43)
  const pace=length/(run-ramp)
  for(let i=1;i<points.length-1;i++){
    const p=points[i],prev=points[i-1]
    p.bend=min(.099,.46*min(p.length,prev.length))
    p.turn=min(min(p.length,prev.length)*.48,pace*(.125+.086*abs(p.yaw-prev.yaw)))
  }
  // The cab floor is not street grade. Sample ledges once, then ease
  // the pelvis through a step as each sole finds its own tread.
  const n=max(2,ceil(length/.091)),floors=new Float64Array(n+1)
  let j=0
  for(let i=0;i<=n;i++){
    const d=length*i/n
    while(j<points.length-2&&points[j+1].at<d)j++
    const p=points[j],u=d-p.at
    // The departure survey already sampled these short edges at grade.
    floors[i]=path.surveyed?mix(p.y,points[j+1].y,u/(p.length||1)):
      road(p.x+p.dx*u,p.z+p.dz*u)
  }
  if(Number.isFinite(first.y))floors[0]=first.y
  if(Number.isFinite(points.at(-1).y))floors[n]=points.at(-1).y
  return footsteps({points,first,last,startTurn,endTurn,length,duration,entry,goal,run,ramp,pace,
    floors,n,at:0,height,planted,hip,next:{}})
}
function height(d){
  const z=clamp(d/(this.length||1))*this.n
  const j=min(this.n-1,floor(z))
  return mix(this.floors[j],this.floors[j+1],z-j)
}
// A footfall is fixed in the street frame through the entire stance.
// Fit a whole number of half-strides between the two stationary marks.
// This also gives a plausible short step if a door is near the curb.
function footsteps(w){
  const {points,length}=w
  const count=max(1,Math.round(length/.586))
  const marks=[]
  let j=0
  for(let i=0;i<=count;i++){
    const d=length*i/count
    while(j<points.length-2&&points[j+1].at<d)j++
    const p=points[j],u=d-p.at
    const yaw=p.yaw,stop=!i||i===count
    marks.push({x:p.x+p.dx*u,z:p.z+p.dz*u,y:stop?w.height(d):max(w.height(d-.043),w.height(d+.126)),yaw,stop})
  }
  w.marks=marks;w.count=count
  w.targets=[{},{}]
  return w
}
// Turn on one shoe at a time before starting, and again at the door.
// The swing ends over the next surveyed tread before the heel settles.
function footprint(w,i,s,h,width,p){
  const m=w.marks[i]
  let angle=m.yaw,lift=0,spread=0
  if(m.stop){
    const from=i?w.last.yaw:w.entry,to=i?w.goal:w.first.yaw
    const rotation=to-from
    const t=i?1-(w.duration-w.time)/(w.endTurn||1):w.time/(w.startTurn||1)
    const phase=s*rotation>0?ease(t/.721):ease((t-.279)/.721)
    const arc=sin(Math.PI*phase)*clamp(abs(rotation)/.919)
    angle=from+rotation*phase;lift=.046*arc;spread=.052*arc
  }
  const a=s*(width*(m.stop?.094:.075)+spread),f=m.stop?s*.052*h:0
  const dx=sin(angle),dz=cos(angle)
  p.x=m.x+a*dz+f*dx;p.z=m.z-a*dx+f*dz
  p.y=m.y;p.yaw=angle+s*(m.stop?.107:.074);p.lift=lift
  return p
}
function planted(s,h,width){
  const index=s>0?1:0
  const progress=this.count*this.at/(this.length||1)
  const last=2*floor((progress+index+.49)/2)-index
  const start=max(0,last+.588),end=min(this.count,last+1.51)
  const p=footprint(this,max(0,last),s,h,width,this.targets[index])
  p.pitch=0;p.support=p.lift<.0001
  if(last<this.count&&progress>start){
    const q=footprint(this,min(this.count,last+2),s,h,width,this.next)
    const t=clamp((progress-start)/max(.001,end-start)),flight=ease(t)
    const arc=sin(Math.PI*t)
    p.x=mix(p.x,q.x,flight);p.z=mix(p.z,q.z,flight)
    p.y=mix(p.y,q.y,ease(q.y>p.y?t/.585:(t-.334)/.666))
    p.yaw+=delta(p.yaw,q.yaw)*flight
    p.pitch=arc*(.081+.349*cos(Math.PI*t))
    p.lift=mix(p.lift,q.lift,flight)+arc*(.096*h+.032*abs(q.y-p.y))
    p.support=false
  }
  p.y+=.064*h+.001+p.lift
  return p
}
// At a kerb the new heel lands almost half a step ahead of the
// pelvis. Load the downhill knee before contact and delay coming
// up until the trailing foot leaves the gutter. Smooth the reach
// limit so that knee extension never snaps through fully straight.
function hip(x,y,z,dx,dz,h,width){
  const span=.883*h
  for(let s=-1;s<=1;s+=2){
    const p=this.planted(s,h,width)
    const rx=x+.094*s*width*dz-p.x,rz=z-.094*s*width*dx-p.z
    const excess=y-p.y-Math.sqrt(max(.16,span*span-rx*rx-rz*rz))
    y-=.5*(excess+Math.sqrt(excess*excess+.000189))
  }
  return y
}
function follow(a,w,time){
  const {points,first,last,startTurn,endTurn,length,duration,entry,goal,run,ramp,pace}=w
  const t=clamp(time-startTurn,0,run)
  const tau=min(t,run-t)/ramp
  const d=w.at=tau>=1?(t-.5*ramp)*pace:
    t<ramp?ramp*pace*speedIntegral(tau):length-ramp*pace*speedIntegral(tau)
  let j=0
  while(j<points.length-2&&points[j+1].at<d)j++
  const p=points[j],q=points[j+1],u=d-p.at
  let yaw=p.yaw,x=p.x+p.dx*u,z=p.z+p.dz*u
  const corner=u<p.turn?p:p.length-u<q.turn?q:null
  if(corner){
    const prev=points[corner===p?j-1:j]
    const {at,bend:r,turn}=corner,offset=d-at
    yaw=mix(prev.yaw,corner.yaw,ease(.5+.5*offset/turn))
    if(abs(offset)<r){
      const f=.5+.5*offset/r,before=(1-f)*(1-f),after=f*f
      x=corner.x+r*(after*corner.dx-before*prev.dx)
      z=corner.z+r*(after*corner.dz-before*prev.dz)
    }
  }
  if(a.taxi)a.taxi.turn=0
  if(d<min(.49,first.length*.44)){
    const phase=clamp(time/(startTurn+.52*ramp))
    if(a.taxi&&phase<1){a.taxi.turn=yaw-entry;a.taxi.footPhase=phase}
    yaw=mix(entry,yaw,ease(phase))
  }
  if(endTurn&&length-d<min(.49,last.length*.44)){
    const phase=clamp(1-(duration-time)/(endTurn+.52*ramp))
    if(a.taxi&&phase>0){a.taxi.turn=goal-yaw;a.taxi.footPhase=phase}
    yaw=mix(yaw,goal,ease(phase))
  }
  w.time=time;w.gait=(.252+.5*w.count*d/(length||1))%1
  const blend=ease(min(d,length-d)/.265)
  const y=w.height(d)
  const tread=w.height(d-.238)+w.height(d+.238)+2*(w.height(d-.113)+w.height(d+.113))
  a.x=x;a.y=mix(y,(tread+2*y)*.125,blend);a.z=z
  a.fx=sin(yaw);a.fz=cos(yaw)
  a.distance=d;a.pace=pace*ease(tau)
  a.mode=a.pace>.002?'walk':'idle';a.fade=1
  a.rearSeat=false;a.seatBlend=0;a.doorReach=a.sill=null
  if(a.taxi)a.taxi.walk=w
}
function approach(tr,seat,t,road){
  const a=tr.actor
  if(!tr.track){
    const angle=atan2(seat.fx,-seat.fz)-.894
    const handle=atan2(sin(angle),-cos(angle))
    tr.track=tr.inbound?track(tr.path,road,tr.walkTime,tr.startYaw,handle):
      track(tr.path.slice().reverse(),road,tr.walkTime,handle,null)
  }
  follow(a,tr.track,tr.inbound?t:tr.walkTime-t)
}

// Each row marks an end word in the recorded take, approximate start,
// eye line, open-palm emphasis and smile. Looking briefly away to recall
// a detail lets the rider turn back to the driver for the punch line.
// Strings come from the selected bank and are never guessed on mute.
const stories={
  f:[
    [[7,0,.77,.39,.22],[11,.33,-.39,.087,.32],[17,.51,.19,.43,.46],[21,.76,.81,.68,.72]],
    [[7,0,.55,.33,.27],[9,.397,.84,.67,.22],[17,.601,.58,.53,.69]]
  ],
  m:[
    [[8,0,.61,.31,.39],[12,.319,-.25,.11,.28],[17,.524,.75,.51,.44],[21,.783,.87,.69,.76]],
    [[3,0,.69,.23,.17],[9,.227,-.29,.42,.24],[15,.511,.52,.34,.29],[17,.767,.83,.64,.52]]
  ]
}
function phrasing(c,key){
  const shape=stories[key]?.[c.choice]
  if(!shape||!c.text)return []
  const words=c.text.split(/\s+/)
  if(words.length!==shape.at(-1)[0])return []
  const rows=[]
  let i=0
  for(const [end,point,look,hand,smile] of shape){
    const nominal=c.duration*point
    let at=nominal
    if(i&&c.levels&&c.hz){
      // Find a breath in a narrow window. Prefer a slightly less quiet
      // boundary to moving a caption too far from the phrase it starts.
      let best=Infinity
      const frame=Math.round(c.hz*(c.start+nominal))
      for(let j=-26;j<=26;j++){
        const k=frame+j,L=c.levels
        const score=L[k]+.6*(L[k-2]+L[k+2])+.18*(L[k-4]+L[k+4])+.00069*j*j
        if(score<best){best=score;at=nominal+j/c.hz}
      }
    }
    rows.push({at,look,hand,smile,text:words.slice(i,end).join(' ')})
    i=end
  }
  return rows
}
// Keep a one-shot reaction in the taxi's own pause-aware clock. These
// are silent gestures, independent of the audio-driven mouth and brows.
function react(q,kind){
  const r=q.actor?.taxi
  if(!r)return
  r.reply=kind;r.replyAt=q.clock
}

// Speech follows the playback envelope when one is available. Brows,
// eye contact and hands anticipate and outlast individual syllables.
function expression(a,clock,dt){
  const r=a.taxi
  r.clock=clock
  const remaining=(a.speakingUntil||0)-clock
  const now=clock-r.lastLine
  const spoken=remaining>0
  const sound=spoken?Number.isFinite(a.speakingLevel)?clamp(a.speakingLevel):
    clamp(.417+.272*sin(17.47*clock)+.248*sin(26.96*clock)):0
  r.mouth=mix(r.mouth,sound,1-exp(-dt*(sound>r.mouth?47:28)))
  r.speech=mix(r.speech,+spoken,1-exp(-dt*(spoken?10:5)))
  r.phrase=null
  const c=a.speakingCue
  if(spoken&&c?.event==='ride'){
    const rows=c.phrases??=phrasing(c,a.voice[0])
    const t=c.duration-remaining
    let i=0
    while(i+1<rows.length&&rows[i+1].at<=t)i++
    r.phrase=rows[i]
    r.askAfter=max(r.askAfter,a.speakingUntil+.67)
  }
  const prior=r.smile,courtesy=r.lastEvent==='leave'||r.lastEvent==='sit'
  const greeting=ease(now/.22)*(1-ease((now-.83)/.55))
  r.smile=(courtesy?.544:.149)*max(greeting,r.speech)-.31*r.brace
  r.nod=.149*ease((now-.214)/.143)*(1-ease((now-.378)/.283))+
    r.speech*(.031*sin(clock*7.67)+.022*sin(clock*4.56))
  if(r.phrase){
    // A stressed syllable leads a small nod. Ignore nearby peaks
    // on the same word to avoid bobbing on every vowel.
    if(sound>r.average+.17&&clock-r.accentAt>.337){
      r.accentAt=clock;r.accent=.32+.68*sound
    }
    r.average=mix(r.average,sound,1-exp(-dt*5.32))
    const age=clock-r.accentAt
    const beat=r.accent*ease(age/.117)*(1-ease((age-.117)/.258))
    r.nod+=.104*beat-.019*r.phrase.hand
    r.smile=r.phrase.smile*r.speech
  }
  r.smile=mix(prior,r.smile,1-exp(-dt*11))
}

function alignCabin(a,s){
  const r=a.taxi
  if(!r)return
  const seat=a.rearSeat&&a.mode==='seated'
  if(!seat)r.tilt=0
  else {
    // Preserve the full seated transform over speed humps and banking.
    // Blend only while the shoes are actually climbing over the jamb.
    r.tilt=ease(((a.sill?.u??1)-.71)/.29)
    r.pitch=s.pitch||0;r.bank=s.roll||0;r.yaw=atan2(s.fx,-s.fz)
  }
}
function update(k,q,s,dt,placed=false){
  const a=q.actor,r=a?.taxi
  if(!r)return
  const pickup=q.phase==='pickup',inside=q.phase==='ride',door=q.tr
  if(pickup){
    const distance=dist(a,s)
    // Follow the real cab rather than pointing at a fixed compass
    // bearing. Ease the arm down when the driver has taken the fare.
    if(distance<15.8)cue(k,q,'hail')
    const wave=ease((sin(q.clock*1.548+a.seed)+.71)/1.16)
    r.hail=distance<26?1:.23+.77*wave
  }
  const speed=abs(s.speed||0)
  if(inside){
    if(speed>1.7)r.moving+=dt
    const impact=s.impact
    const hit=impact?.id&&impact.id!==q.trip.event&&impact.normalSpeed>1.1
    if(hit||s.roadCount>q.trip.roads){
      r.brace=1
      cue(k,q,'hit')
    }else if(r.moving>3.15&&q.clock-r.lastHit>4&&q.distance>31){
      cue(k,q,'ride')
    }
  }
  expression(a,q.clock,dt)
  const seat=a.rearSeat&&a.mode==='seated'
  const calm=inside||seat&&door&&!door.inbound
  const ready=inside?ease((q.trip.time||0)/.56):
    seat&&door?1-ease(door.elapsed/.273):0
  const now=q.clock-r.lastLine
  // The driver sits diagonally forward on the left. Look at them on
  // entry, when talking and at the stop. Scan the sidewalk otherwise.
  const response=ease(now/.276)*(1-ease((now-1.43)/.75))
  const speaking=max(response,r.speech)
  const replyAge=q.clock-r.replyAt
  const reply=inside&&r.reply&&replyAge<1.68&&r.brace<.06&&!r.phrase?
    ease(replyAge/.298)*(1-ease((replyAge-.87)/.81)):0
  let look=0
  if(pickup){
    const x=s.x+s.fz*.365-a.x,z=s.z-s.fx*.365-a.z
    look=clamp(delta(facing(a),atan2(x,z)),-1.01,1.01)
  }else if(calm){
    const window=ease((sin(q.clock*.513+a.seed)+.077)/.884)
    const stop=+(!q.via&&q.distance<15&&speed<3)
    look=mix(-.873*window,r.phrase?.look??.71,max(speaking,stop*ease((3-speed)/3)))
    if(reply){
      const miss=r.reply==='miss',thank=r.reply==='thank'
      look=mix(look,.79+(miss?.163*sin(replyAge*14):0),reply)
      r.smile=mix(r.smile,miss?-.21:thank?.78:.41,reply)
      r.nod+=reply*(miss?-.049:r.reply==='ask'?-.071:(thank?.13:.088)*sin(replyAge*9.75-1.03))
    }
  }
  const gain=1-exp(-dt*6.14)
  r.look=mix(r.look,look,gain)
  r.glance=seat?ready:r.walk?0:1
  if(!door)r.pullX=r.pullZ=0
  if(!placed)alignCabin(a,s)
  const decel=clamp(-(s.accel||0)*.011,-.062,.131)
  const bend=clamp((s.spin||0)*(s.speed||0)*.013,-.105,.105)
  r.brace=max(0,r.brace-dt*1.128)
  r.lean=mix(r.lean,ready*(decel+.086*r.brace+.036*speaking),gain)
  r.roll=mix(r.roll,ready*bend,gain)
  // Small open-hand beats in the centre of the cabin. Withdrawing to
  // the lap before the reach keeps the inner release unobstructed.
  const gesture=r.phrase?r.phrase.hand*(.504+.699*r.average)+.256*r.mouth:
    speaking*(.398+.317*sin(4.13*q.clock+a.seed)+.123*cos(7.22*q.clock))+
      .203*r.mouth+reply*(r.reply==='ask'?.544:r.reply==='thank'?.38:.191)
  r.hand=mix(r.hand,ready*clamp(gesture+.71*r.brace),gain)
}

// At the far curb, turn back for a beat and walk up the block. Route
// validation is done by the same pedestrian survey that reserved the
// crossing. The actor remains in the street even on immediate rebook.
function departure(q,path,road,survey,eco){
  const a=q.actor,r=a.taxi
  const x=q.driver.state.x-a.x,z=q.driver.state.z-a.z
  r.walk=null
  r.bye={arrival:q.clock,clock:q.clock,from:facing(a),yaw:atan2(x,z),path,road,survey,
    range:eco?72:108}
  r.glance=1;r.look=0;r.hand=0;r.tilt=0
  a.mode='idle';a.pace=0;a.rearSeat=false;a.seatBlend=0;a.fade=1
}
function walkAway(a,clock,s,dt){
  const r=a.taxi,b=r.bye,t=clock-b.arrival
  b.clock=clock
  const distance=dist(a,s)
  // Share the ambient crowd's range. Stay solid through the foreground
  // and keep the same actor while a driver parks and follows on foot.
  const visible=1-ease((distance-b.range+14)/14)
  if(!visible){a.fade=0;return false}
  expression(a,clock,dt)
  if(b.survey&&dt>0){
    // Time-slice the route survey during the glance back. No new street
    // queries during the walk itself or after the customer has settled.
    for(let i=0;i<16;i++)if(b.survey.next().done){
      b.survey=null
      if(!b.path?.length)b.path=null
      break
    }
  }
  // A real turn back, then a final look over one shoulder. The hand
  // comes back down before the first full stride.
  const head=delta(b.from,b.yaw)
  const body=b.from+clamp(head,-2.16,2.16)
  if(t<1.278){
    r.turn=body-b.from;r.footPhase=clamp(t/.711)
    const yaw=mix(b.from,body,ease(r.footPhase))
    a.fx=sin(yaw);a.fz=cos(yaw)
    const sight=distance>.75&&distance<17?heading(a,s):b.yaw
    const target=clamp(delta(yaw,sight),-1,1)
    r.look=mix(r.look,target,1-exp(-dt*14))
    r.raise=ease((t-.126)/.517)*(1-ease((t-.772)/.483))
  }else{
    r.turn=0
    if(b.path){
      if(!b.track){
        b.survey=null
        let d=0
        for(let i=1;i<b.path.length;i++)d+=dist(b.path[i-1],b.path[i])
        const pace=r.rush?1.589:1.291
        b.track=track(b.path,b.road,.73+d/pace,body,null)
      }
      const w=b.track
      follow(a,w,min(t-1.278,w.duration))
      if(t>=w.duration+1.41){
        b.track=b.path=b.road=r.walk=null
        a.mode='idle';a.pace=0
      }
    }
    const check=b.path?0:.61*sin(.73*t+a.seed)*ease(.42+.69*sin(1.29*t))
    r.look=mix(r.look,check,1-exp(-dt*5));r.raise=0
  }
  a.fade=visible
  return true
}
const api={prepare,cue,approach,update,departure,walkAway,react,alignCabin}
if(typeof window!=='undefined')window.CityTaxiRider=api
if(typeof module==='object'&&module.exports)module.exports=api
})()
