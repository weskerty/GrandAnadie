// Connect streamed CSCL sidewalk paths across the actual painted spans.
// Existing hand-placed aisles and building interiors keep their own clocks.
;(()=>{
'use strict'
const {sin,cos,atan2,abs,min,max,sqrt,hypot,round,imul}=Math
const clamp=(q,a,b)=>min(b,max(a,q))
function hash(n){n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function CityCrosswalks(k,crew,paths,replaced){
 const eye=k.eye,eco=!!k.eco,range=eco?47:67
 const lines=[],seen=new Map(),active=[],corners=[],near=[],posts=[]
 const stats={stripes:0,lanes:0,count:0,waiting:0,moving:0,onRoad:0,released:0,completed:0,held:0,turns:0}
 let next=-1,cx=Infinity,cz=Infinity,last=-1,epoch=0,franklin
 const statsMax=eco?10:22
 // The wide Midtown crossings accumulate a short queue at the white
 // line. Keep the constrained refuge islands and park drives unchanged.
 const busyMax=eco?16:31
 function demand(r){
   if(r.west||r.drive||r.midblock||r.median||r.unmetered||r.width<1.27)return 0
   if(r.pilot)return abs(r.X)<=75&&(r.Z===10||r.Z===-154||r.Z===-315)?.73:0
   const {x,z}=r
   if(r.fountain||r.south58)return .94
   if(r.priority&&abs(x+298)<43&&abs(z+2391)<39)return r.axis==='X'?1:.828
   if(abs(x+983)<131&&abs(z+3974)<245)return .94
   if(abs(x+121)<119&&abs(z+3900)<119||abs(x+482)<126&&abs(z+4591)<418||
      abs(x+862)<191&&abs(z+3152)<161||abs(x)<123&&abs(z+1700)<172)return .73
   return 0
 }
 function footfall(r){
   const flow=paths.outdoors
   return r.demand*(flow?abs(r.x+983)<155&&abs(r.z+3974)<269?flow.lights:flow.street:1)
 }
 function blocked(x,z,r=.36){
   if(k.steam?.blocked?.(x,z,r)||k.shopProps?.blocked?.(x,z,r))return true
   if(k.docks?.blocked(x,z,r))return true
   for(let f of posts){
     const a=f.x-x,b=f.z-z
     if(a*a+b*b<(f.r+r)*(f.r+r))return true
   }
   return false
 }
 // A projection in the surveyed route's decimetre coordinate. Walk in
 // either direction through piece boundaries, but stop at an open end.
 function along(r,d,dir){
   if(d<0||d>=r.total){
     if(!r.closed)return
     d=(d+r.total)%r.total
   }
   for(const p of r.pieces.values()){
     if(d<p.start||d>=p.end)continue
     for(const l of p.legs)if(d<l.end){
       const s=(d-l.s)*l.f
       let x=l.x+l.dx*s+l.dz*.37*dir,z=l.z+l.dz*s-l.dx*.37*dir
       // At 155 Franklin the old sidewalk line enters the iron steps.
       // Ease both directions around the landing, keeping the stop and
       // painted span untouched. This runs only while making a path.
       if(abs(x+281)<31&&abs(z-636)<23){
        franklin??=k.world.marks?.places?.find(s=>s.name==='franklin')
        if(franklin){
         const [u,v]=franklin.toLocal(x,z)
         if(u>48&&u<85&&v> -46.4&&v< -43.2){
          const shift=.73*smooth(48,54,u)*(1-smooth(80,85,u))
          const [a,b]=franklin.toWorld(u,v-shift)
          if(k.world.measure(a,b)===0){x=a;z=b}
         }
        }
       }
       return {x,z}
     }
   }
 }
 // Some repainted corners terminate on a broad plaza instead of a
 // surveyed sidewalk path. Test a short continuation on the same paving.
 // The search stays on the sidewalk, checks the chord between samples
 // and rejects curb furniture and building interiors. Do this only when
 // the regular link was missing, on specifically measured street arms.
 function paving(y,priority=true){return y===0||priority&&y===.007}
 function continuation(hold,dx,dz,dir){
   const w=k.world
   let best
   for(const sign of [-dir,dir]){
     for(const bend of [0,.85,1.571]){
       const pts=[hold]
       let cost=0,bias=0
       for(let step=1;step<=31;step++){
         const distance=step*.805
         const turn=smooth(0,3.57,distance)
         const angle=bend*turn
         const a=Math.cos(angle),b=sign*Math.sin(angle)
         // Integrate the bend once, after that follow the frontage.
         const prev=pts.at(-1)
         let x,z,ok=false
         for(const n of [0,-.31,.31,-.58,.58]){
           const u=.805*(n===0?1:.91),d=clamp(n-.12*bias,-.53,.53)
           const sx=u*a-d*b,sz=u*b+d*a
           x=prev.x+sx*dx+sz*dz
           z=prev.z+sx*dz-sz*dx
           const midX=(prev.x+x)*.5,midZ=(prev.z+z)*.5
           if(!paving(w.measure(x,z))||!paving(w.measure(midX,midZ))||blocked(x,z,.328)||blocked(midX,midZ,.294))continue
           if(!w.valid(x,z,true))continue
           bias+=d;cost+=d*d*4;ok=true;break
         }
         if(!ok)break
         pts.push({x,z})
       }
       const score=pts.length-cost-(sign===-dir?0:3.1)-bend
       if(pts.length>=12&&(!best||score>best.score))best={score,pts}
       if(score>26)return best.pts
     }
   }
   return best?.pts
 }
 function apron(X,Z,dx,dz,dir,priority,elbow){
   const w=k.world.measure
   // Estimate the curb return from both sides. A span terminating on a
   // median, retaining wall or another street is not an end-to-end link.
   let curb
   for(let i=-1;i<13;i++){
     const s=i*.284
     const x=X+dx*s,z=Z+dz*s
     const g=w(x,z)
     if(paving(g,priority)){
       if(!paving(w(x+.64*dx,z+.64*dz),priority))continue
       let lo=s-.284,hi=s
       for(let j=0;j<4;j++){
         const mid=(lo+hi)*.5
         if(paving(w(X+dx*mid,Z+dz*mid),priority))hi=mid
         else lo=mid
       }
       curb=(lo+hi)*.5;break
     }
     if(g!=null&&g>0)return
   }
   if(curb==null)return
   const x=X+dx*curb,z=Z+dz*curb
   if(blocked(x+.71*dx,z+.71*dz,.352)||blocked(x,z,.285))return
   const hold={x:x+dx*.67,z:z+dz*.67}
   if(!paving(w(hold.x,hold.z),priority)||(!priority&&replaced(hold.x,hold.z)))return
   for(const r of lines)for(const p of r.lanes)
     if((hold.x-p.hx)**2+(hold.z-p.hz)**2<.69)return
   // Detailed curb returns can specify the two sides of the bend.
   // Test each chord against the active sidewalk and nearby furniture
   // before connecting a turn to a painted arm.
   if(elbow){
     const pts=[hold]
     for(const [x,z] of elbow[(dz>0?0:2)+(dir>0?1:0)]){
       const a=pts.at(-1)
       for(let i=1;i<=3;i++){
         const u=a.x+(x-a.x)*i/3,v=a.z+(z-a.z)*i/3
         if(!paving(w(u,v))||blocked(u,v,.318))return
       }
       pts.push({x,z})
     }
     return {pts,curb:{x,z},hold}
   }
   let options=[]
   for(const {r,l} of near){
     const a=x+dx*1.774-l.x,b=z+dz*1.774-l.z
     const t=clamp((a*l.dx+b*l.dz)/l.f,0,l.end-l.s)
     const u=l.x+t*l.f*l.dx-x,v=l.z+t*l.f*l.dz-z
     const ahead=u*dx+v*dz,across=u*dz-v*dx
     if(ahead<.67||ahead>4.36||abs(across)>2.61)continue
     const score=(ahead-1.91)**2+across*across
     const d=l.s+t
     for(let sign of [-1,1]){
       const facing=sign*(l.dx*dx+l.dz*dz)
       if(facing<-.39)continue
       const run=sign<0?d:r.total-d
       if(run<91&&!r.closed)continue
       options.push({r,d,sign,score:score-.63*facing+(r.closed||run>302?0:1.3)})
     }
   }
   options.sort((a,b)=>a.score-b.score)
   const dirs=new Set()
   for(let i=0;i<min(options.length,10);i++){
     const {r,d,sign}=options[i],key=r.id*2+(sign>0?1:0)
     if(dirs.has(key))continue
     dirs.add(key)
     const pts=[hold]
     let bad=false
     // The curved approach finishes on the appropriate side of the
     // existing stream. Walkers are never sent through the building line.
     for(let j=0;j<33;j++){
       const q=along(r,d+sign*(6+j*10),sign*dir)
       if(!q)break
       if(!j){
         const a=q.x-hold.x,b=q.z-hold.z
         if(a*dx+b*dz<.02||a*a+b*b>14.8||!paving(w(q.x,q.z),priority))break
         for(let t of [.32,.63,.9]){
           const u=hold.x+a*t,v=hold.z+b*t
           if(!paving(w(u,v),priority)||blocked(u,v)){bad=true;break}
         }
         if(bad)break
       }
       if(j<5&&blocked(q.x,q.z,.269))break
       pts.push(q)
     }
     if(pts.length>=9)return {pts,curb:{x,z},hold}
   }
   if(priority){
     const pts=continuation(hold,dx,dz,dir)
     if(pts)return {pts,curb:{x,z},hold}
   }
 }
 function path(r,dir,off){
   // The same side as CityWalkers.position so opposing streams can join
   // the sidewalk without cutting through each other at the ramp.
   const nx=r.dz*dir*off,nz=-r.dx*dir*off
   const dx=r.dx*dir,dz=r.dz*dir,h=r.h
   // A measured return can be several metres outside the CSCL width.
   // Retain the original signal and stop coordinates, but start the two
   // curb searches just inside the last continuous painted stripes.
   const entry=r.run?r.run[dir>0?0:1]:h,exit=r.run?r.run[dir>0?1:0]:h
   const a=apron(r.x-dx*entry+nx,r.z-dz*entry+nz,-dx,-dz,-1,r.priority,r.elbow)
   if(!a)return
   const b=apron(r.x+dx*exit+nx,r.z+dz*exit+nz,dx,dz,1,r.priority,r.elbow)
   if(!b)return
   const pts=[],road=hypot(a.curb.x-b.curb.x,a.curb.z-b.curb.z)
   if(road>(r.priority?32.6:26.8))return
   for(let s=.23;s<road-.15;s+=.52)
     if(k.world.measure(a.curb.x+dx*s,a.curb.z+dz*s)!==-.145)return
   const add=q=>{
     const prev=pts.at(-1),dist=prev?hypot(prev.x-q.x,prev.z-q.z):0
     if(prev&&dist<.019)return
     q.d=prev?prev.d+dist:0
     if(prev){prev.dx=(q.x-prev.x)/dist;prev.dz=(q.z-prev.z)/dist}
     pts.push(q)
   }
   for(let j=a.pts.length-1;j>=0;j--)add(a.pts[j])
   add(a.curb);add(b.curb)
   for(const p of b.pts)add(p)
   return {r,dir,off,dx,dz,pts,road,hx:a.hold.x,hz:a.hold.z,length:pts.at(-1).d,stop:a.hold.d,
      curb:a.curb.d,exit:b.curb.d,finish:b.hold.d,actors:[],due:0,index:0}
 }
 // The two halves of a West Street zebra share one walk phase.
 // Follow the surveyed returns, threading through the flat centre
 // passage, with a separate lane for each direction of travel.
 function westRun(q,extra){
   const dx=q.a,dz=q.b,h=q.L*.5,[x,z]=q.point(h,0)
   const seed=hash(round(x*100)^imul(round(z*100),177813))
   const r={x,z,h,dx,dz,seed,axis:q.axis||'X',lanes:[],active:false,width:2.21,
     left:-h,right:h,west:q,extra}
   if(extra){
     // The east leg at Gansevoort angles across a separate service
     // lane. A vehicle stopped on either leg must hold both groups.
     const l=extra.L*.5,[a,b]=extra.point(l,0)
     r.arm={x:a,z:b,dx:extra.a,dz:extra.b,width:2.21,left:-l,right:l}
   }
   for(const dir of [1,-1]){
     const lane=westPath(r,dir)
     if(lane)r.lanes.push(lane)
   }
   if(r.lanes.length)return r
 }
 function westPath(r,dir){
   const q=r.west,extra=r.extra,off=.463,side=-dir*off
   const east=extra||q,road=q.L+(extra?extra.L:0)
   const start=q.ramps[0],end=extra?[extra.L,0,0,1]:q.ramps[1]
   if(!start||!end)return
   function approach(part,ramp,bank){
     const [u,v,m]=ramp,shift=m*side
     const hold=u+shift+bank*.91
     const pt=(U,V)=>{const [x,z]=part.point(U,V);return {x,z}}
     const pts=[pt(hold,v+side)]
     if(extra&&bank>0){
       // At Gansevoort the last arm bends toward the granite apron.
       // Stop on the plaza, clear of the through path and its seats.
       for(const [U,V] of [[12.335,side],[13.584,side*1.24],[14.32,side*2.73],[14.6,side*6],[14.69,side*9],[14.73,side*13]])pts.push(pt(U,V))
       return pts
     }
     let best,score=-1
     for(const bias of [-dir,dir]){
      for(const reach of (ramp[5]&&dir<0?[3.106,2.856,1.596,3.81]:[2.341,1.815,2.856,1.429,3.41,1.14,3.84])){
       const path=[pts[0]]
       let dist=0,bonus=0
       for(let i=1;i<33;i++){
         const d=i*.516,turn=min(1,d/2.227)
         const U=u+shift+bank*(.91+(reach-.91)*turn*(2-turn))+m*d*bias*.367
         const V=v+side+bias*d*(.24+.76*turn)
         const hit=pt(U,V)
         // The two Battery Park City walks continue onto the plaza
         // beyond the concrete ribbon. Reject turf shortcuts even
         // when the two endpoints happen to lie on the same paving.
         const prev=path.at(-1)
         let clear=true
         for(let j=1;j<=3;j++){
           const x=prev.x+(hit.x-prev.x)*j/3,z=prev.z+(hit.z-prev.z)*j/3
           const y=k.world.measure(x,z)
           if((y!==0&&y!==.007)||j===3&&blocked(x,z,.308)){clear=false;break}
         }
         if(!clear)break
         if(bank<0&&window.HudsonGreenway){
           const [s,delta]=window.HudsonGreenway.local(hit.x,hit.z)
           if(s>=window.HudsonGreenway.min&&s<=window.HudsonGreenway.max&&abs(delta)<2.83)break
         }
         dist+=hypot(hit.x-path.at(-1).x,hit.z-path.at(-1).z)
         path.push(hit)
         if(i>=4)bonus+=.2
       }
       const merit=dist+bonus-abs(reach-2.28)*1.3
       if(merit>score){best=path;score=merit}
       if(score>16)break
     }
      if(score>6)break
     }
     return best
   }
   const a=approach(q,start,-1),b=approach(east,end,1)
   if(!a||!b||a.length<4||b.length<4)return
   const first=dir>0?a:b,lastBank=dir>0?b:a
   const pts=[],middle=[]
   let length=0
   function add(hit){
     const prev=pts.at(-1)
     if(prev){
       const u=hit.x-prev.x,v=hit.z-prev.z,d=hypot(u,v)
       if(d<.014)return
       prev.dx=u/d;prev.dz=v/d;length+=d
     }
     hit.d=length;pts.push(hit)
   }
   // About 6 m to fan back out of each ramp aligns the midblock
   // lane centre with the stripes, regardless of sidewalk skew.
   function mid(piece,U,V){const [x,z]=piece.point(U,V);middle.push({x,z})}
   mid(q,start[0]+side*start[2],start[1]+side)
   mid(q,6,side)
   mid(q,q.L-6,side)
   if(extra){mid(q,q.L,side);mid(extra,6,side)}
   mid(east,end[0]+side*end[2],end[1]+side)
   for(let j=first.length-1;j>=0;j--)add(first[j])
   if(dir<0)middle.reverse()
   for(const p of middle)add(p)
   for(const p of lastBank)add(p)
   const from=first[0],to=lastBank[0]
   return {r,dir,off,dx:dir*q.a,dz:dir*q.b,pts,road,hx:from.x,hz:from.z,
     length,stop:from.d,curb:middle[0].d,exit:middle.at(-1).d,finish:to.d,
     actors:[],due:0,index:0}
 }
 // Mid-block crossing aligned to the two long curb cuts at 42nd
 // Street. The CSCL centre lines in the archive don't reach
 // both waiting pads. Walk the measured approaches to the front edge
 // of the warning fields instead of extending the vehicle graph.
 function fortySecond(q){
   const [x,z,ax,az,bx,bz,id]=q
   const len=hypot(bx-ax,bz-az),dx=(bx-ax)/len,dz=(bz-az)/len,h=len*.5
   const r={x,z,h,dx,dz,axis:'Z',seed:hash(id),width:2.814,lanes:[],active:false,
     left:-h,right:h,midblock:id}
   const main=(u,v)=>({x:x+u*dz+v*dx,z:z-u*dx+v*dz})
   for(const dir of [1,-1]){
     // Separate two-way foot traffic at the entrance and let each
     // queue reach the waiting surface without crossing a lane.
     const off=.791,u=dir*off,pts=[]
     function add(a,b){
       const q=main(a,b),p=pts.at(-1)
       q.d=0
       if(p){
         const d=hypot(q.x-p.x,q.z-p.z)
         q.d=p.d+d;p.dx=(q.x-p.x)/d;p.dz=(q.z-p.z)/d
       }
       pts.push(q)
       return q
     }
     // Paths fan out in opposite directions parallel to both sidewalks.
     // Keep the north return south of the storefront thresholds and
     // keep the southern path clear of the maple east of the signal.
     for(const [a,b] of [[15.81,3.491],[11.756,3.347],[7.33,3.473],[3.284,3.031],[1.854,2.831],[1.088,2.426]])
       add(dir*a,-dir*(h+b))
     const stop=add(u,-dir*(h+1.64)),curb=add(u,-dir*h),exit=add(u,dir*h),finish=add(u,dir*(h+1.64))
     for(const [a,b] of [[1.164,2.393],[2.086,2.892],[3.548,3.164],[7.621,3.439],[11.946,3.351],[15.781,3.434]])
       add(dir*a,dir*(h+b))
     r.lanes.push({r,dir,off,dx:dir*dx,dz:dir*dz,pts,road:len,hx:stop.x,hz:stop.z,length:pts.at(-1).d,
        stop:stop.d,curb:curb.d,exit:exit.d,finish:finish.d,actors:[],due:0,index:0})
   }
   return r
 }
 // Keep one coordinate pair for the paint key and the live route.
 // Rounded decimal midpoints compare differently after a second average.
 const midBlocks=[
   [-537.3561,-3815.0481,-536.3936,-3799.7283,4200536,'-4_-24'],
   [-1115.2364,-3779.055,-1114.2254,-3762.9647,4201115,'-7_-24']
 ].map(([a,b,c,d,node,tile])=>[(a+c)*.5,(b+d)*.5,a,b,c,d,node,tile])
 // Park Avenue's two carriageways meet a paved refuge. Follow the
 // grade at its ramps and hold the right of way across both lanes of
 // traffic. Treating the median as a normal sidewalk strands people.
 function acrossPark(m,east){
   const west=m[7],dx=west.a,dz=west.b,h=west.L*.5,x=m[0],z=m[1]
   if(!east||!k.world?.measure||k.world.measure(x,z)!==-.145)return
   const e=east.L*.5,[u,v]=east.point(e)
   if(k.world.measure(u,v)!==-.145)return
   const r={x,z,h,dx,dz,seed:hash(round(x*100)^imul(round(z*100),177813)),
     axis:'X',lanes:[],active:false,width:west.width*.5,left:-h,right:h,priority:true,
     median:west.name,arm:{x:u,z:v,dx:east.a,dz:east.b,width:east.width*.5,left:-e,right:e,priority:true}}
   function lane(dir,off){
     const s=dir*off
     const a=apron(...west.point(.16,s),-dx,-dz,-dir,true)
     if(!a)return
     const b=apron(...east.point(east.L-.16,s),east.a,east.b,dir,true)
     if(!b)return
     const first=dir===1?a:b,lastBank=dir===1?b:a
     const point=(q,d)=>{const [x,z]=q.point(d,s);return {x,z}}
     // The rounded noses of the island cross an offset lane at a
     // different station from the zebra centre. Measure its own return.
     function edge(q,start,sign){
       let lo=-.7,hi=.7
       for(let j=0;j<8;j++){
         const d=(lo+hi)*.5,p=point(q,start+sign*d)
         if(paving(k.world.measure(p.x,p.z),true))hi=d
         else lo=d
       }
       return point(q,start+sign*(lo+hi)*.5)
     }
     const low=edge(west,west.L,1),high=edge(east,0,-1)
     for(let i=0;i<20;i++){
       const t=(i+.5)*.05,x=low.x+(high.x-low.x)*t,z=low.z+(high.z-low.z)*t
       if((i>0&&i<19&&!paving(k.world.measure(x,z),true))||blocked(x,z,.282)||!k.world.valid(x,z,true))return
     }
     const pts=[...first.pts].reverse(),mid=dir===1?[low,high]:[high,low]
     pts.push(first.curb,...mid,lastBank.curb,...lastBank.pts)
     let length=0
     for(let i=0;i<pts.length;i++){
       const p=pts[i],q=pts[i+1]
       p.d=length
       if(!q)break
       const a=q.x-p.x,b=q.z-p.z,d=hypot(a,b)
       if(!(d>.009))return
       p.dx=a/d;p.dz=b/d;length+=d
     }
     return {r,dir,off,dx:dir*dx,dz:dir*dz,pts,road:lastBank.curb.d-first.curb.d,
       hx:first.hold.x,hz:first.hold.z,stop:first.hold.d,finish:lastBank.hold.d,length,
       curb:first.curb.d,medianIn:mid[0].d,medianOut:mid[1].d,exit:lastBank.curb.d,
       actors:[],due:0,index:0}
   }
   for(const dir of [1,-1])for(const d of [.456,.692,.858,1.027]){
     const p=lane(dir,d)
     if(p){r.lanes.push(p);break}
   }
   if(r.lanes.length)return r
 }

 // The two approaches share one measured centre line. A short mitre
 // offset keeps opposing shoulders apart around each turn, including
 // the two-way pedestrian lane along the Harlem Meer. Centre points
 // are packed as a single absolute position then centimetres from it.
 function driveRun(q){
   const raw=window.DriveWalks
   if(!raw?.[2*q.id+1])return
   const left=raw[2*q.id],right=raw[2*q.id+1]
   function approach(row){
     const x=row[0]*.01,z=row[1]*.01,pts=[{x,z}]
     for(let j=2;j<row.length;j+=2)pts.push({x:x+row[j]*.01,z:z+row[j+1]*.01})
     return pts
   }
   const a=approach(left),b=approach(right)
   const [x,z]=q.point(0)
   const sx=b[0].x-a[0].x,sz=b[0].z-a[0].z,span=hypot(sx,sz)
   const dx=sx/span,dz=sz/span,seed=hash(round(x*1000)^imul(round(z*1000),95773))
   const h=hypot(x-a[0].x,z-a[0].z),extent=hypot(x-b[0].x,z-b[0].z)
   const r={x,z,h,dx,dz,seed,axis:'X',lanes:[],active:false,width:q.width*.5,left:-h,right:extent,priority:true,unmetered:true,drive:q}
   const line=a.slice().reverse(),entry=line.length-1
   // Follow the drive's interpolated frame across the paint, up to
   // the island and on to the far curb at Terrace Drive.
   const start=q.id===34||q.id>=40&&q.id<=42?-3.387:q.start
   const end=q.id===6?4.041:q.end
   const count=Math.ceil((end-start)/1.67)
   for(let j=1;j<count;j++){
     const [x,z]=q.point(start+(end-start)*j/count)
     line.push({x,z})
   }
   const exit=line.length
   line.push(...b)
   for(let j=1;j<line.length;j++){
     const p=line[j-1],v=line[j],len=hypot(v.x-p.x,v.z-p.z)
     if(len<.18)return
     p.dx=(v.x-p.x)/len;p.dz=(v.z-p.z)/len
   }
   for(const dir of [-1,1]){
     const off=q.id===6?.292:.39,pts=[]
     for(let m=0;m<line.length;m++){
       const j=dir>0?m:line.length-1-m
       const p=line[j],u=line[j-1]||p,v=j===line.length-1?u:p
       const f=dir*off/max(.89,1+u.dx*v.dx+u.dz*v.dz)
       const x=p.x+(u.dz+v.dz)*f,z=p.z-(u.dx+v.dx)*f
       const prev=pts.at(-1),len=prev?hypot(x-prev.x,z-prev.z):0
       if(prev){prev.dx=(x-prev.x)/len;prev.dz=(z-prev.z)/len}
       pts.push({x,z,d:prev?prev.d+len:0})
     }
     const hold=pts[dir>0?entry:line.length-1-exit],to=pts[dir>0?exit:line.length-1-entry]
     const stop=hold.d,finish=to.d
     const leftRun=clamp(q.inner-start-.26,.11,1.577)
     const rightRun=clamp(end-(q.id===28?13.36:q.outer)-.26,.11,1.577)
     const curb=stop+(dir>0?leftRun:rightRun),out=finish-(dir>0?rightRun:leftRun)
     r.lanes.push({r,dir,off,dx:dir*dx,dz:dir*dz,pts,road:out-curb,hx:hold.x,hz:hold.z,length:pts.at(-1).d,
       stop,curb,exit:out,finish,actors:[],due:0,index:0})
   }
   return r
 }
 // Pershing Square's former vehicle throat is a raised pedestrian plaza.
 // Approach between, rather than through, its measured pairs of bollards.
 // Use separate openings for each direction and turn before the café.
 function pershingRun(r){
   const a=67.847-76.725,b=85.206-76.725
   r.left=a;r.right=b;r.pershing=true
   for(const dir of [1,-1]){
      const off=dir>0?2.059:1.13,pts=[]
      const add=(u,v)=>{
         const x=r.x+u*r.dz+v*r.dx,z=r.z-u*r.dx+v*r.dz,prev=pts.at(-1)
         const d=prev?hypot(x-prev.x,z-prev.z):0
         if(prev){prev.dx=(x-prev.x)/d;prev.dz=(z-prev.z)/d}
         const p={x,z,d:prev?prev.d+d:0};pts.push(p)
         return p.d
      }
      const u=dir*off
      const north=[[-.0,-1.732],[.277,-2.388],[1.012,-2.891],[3.36,-3.31],[7.42,-3.41],[14.58,-3.32],[21.71,-3.38]]
      const south=[[0,2.174],[.304,2.751],[1.084,3.386],[2.71,3.745],[6.139,3.969],[11.51,4.044],[17.463,4.042]]
      const before=dir>0?north:south,after=dir>0?south:north
      const entry=dir>0?a:b,end=dir>0?b:a
      for(let j=before.length-1;j>0;j--)add(u+dir*before[j][0],entry+before[j][1])
      const stop=add(u,entry+before[0][1]),hold=pts.at(-1)
      const curb=add(u,entry),exit=add(u,end),finish=add(u,end+after[0][1])
      for(let j=1;j<after.length;j++)add(u+dir*after[j][0],end+after[j][1])
      r.lanes.push({r,dir,off,dx:r.dx*dir,dz:r.dz*dir,pts,road:b-a,hx:hold.x,hz:hold.z,
        length:pts.at(-1).d,stop,curb,exit,finish,actors:[],due:0,index:0})
   }
   return r
 }
 function fit(m){
   if(m[7]?.refuge)return westRun(m[7].refuge)
   const [x,z,,a,L,W,F]=m,sa=sin(a*.0001),ca=cos(a*.0001),f=F*.01
   const length=hypot(1,f),dx=(ca+f*sa)/length,dz=(sa-f*ca)/length
   const h=W*.005*length
   const fountain=x===-470.29&&z===-5116.24
   const unmetered=!!m[7]?.vanderbilt,priority=fountain||unmetered||!!m[7]?.priority
   if(h<2.43||h>(priority?16.3:13.4)||abs(f)>.48||!priority&&replaced(x,z))return
   if(!priority&&!corners.some(q=>(q[0]-x)**2+(q[1]-z)**2<(h+11)**2))return
   if(!k.world?.measure||k.world.measure(x,z)!==-.145)return
   // The pedestrian head points along the crossing. Compare the
   // approach tangent with the same two axes as CityFurniture.
   const axis=abs(ca)>abs(sa)?'X':'Z'
   if((axis==='X'?abs(dx):abs(dz))<.71)return
   const seed=hash(round(x*100)^imul(round(z*100),177813))
   const span=k.shared?.crossingRuns?.get(m)
   if(span===null)return
   const run=span&&span.map(t=>max(0,t*length-.16))
   const r={x,z,h,dx,dz,seed,axis,lanes:[],active:false,width:L*.005,run,priority,unmetered}
   // Fifth and E 58th. On the west side stay between the last line of
   // seats and the bollards. Turn up Fifth at the eastern curb return
   // before reaching the .62 m step to the General Motors Building plaza.
   if(fountain){
      const c=cos(.06274657314),s=sin(.06274657314)
      const approach=(...pts)=>pts.map(([u,d])=>[-467.46+u*c+d*s,-5132.54-u*s+d*c])
      r.fountain=true
      r.elbow=[
        approach([-14.58,15.64],[-17.82,15.22],[-23.71,14.92],[-31.17,14.78],[-37.46,14.96]),
        approach([-14.71,16.46],[-18.02,16.11],[-24.16,15.85],[-31.68,15.78],[-37.41,15.93]),
        approach([6.29,16.37],[6.63,15.63],[6.69,13.78],[6.54,8.21],[6.44,1.37],[6.36,-6.73],[6.34,-14.35],[6.25,-24.79]),
        approach([5.81,15.17],[5.83,13.86],[5.71,8.42],[5.64,1.25],[5.54,-6.97],[5.43,-14.15],[5.37,-24.77])
      ]
   }
   // The southern return curves sharply past a signal post. Hold on
   // the flatter part of the curb just past the bend.
   if(x===-469.38&&z===-5098.24)r.south58=true
   if(m[7]?.elbow)r.elbow=m[7].elbow
   if(m[7]?.name==='Pershing42')return pershingRun(r)
   for(let dir of [1,-1]){
     const offsets=r.fountain?[dir>0?.476:.396]:r.south58?[1.012]:[.456,.755,1.04]
     for(let offset of offsets){
       if(offset>r.width-.245)break
       const p=path(r,dir,offset)
       if(p){r.lanes.push(p);break}
     }
   }
   if(!r.lanes.length)return
   // A single arm may flare on only one side. Project accepted curb
   // points onto the same axis used by traffic, without stopping cars
   // in a parallel lane on the opposite side of a median.
   r.left=-h;r.right=h
   for(const lane of r.lanes)for(const p of lane.pts){
     if(p.d!==lane.curb&&p.d!==lane.exit)continue
     const s=(p.x-x)*dx+(p.z-z)*dz
     r.left=min(r.left,s);r.right=max(r.right,s)
   }
   return r
 }
 // Match the furniture's white walk symbol. The last fourteen seconds
 // (including amber) show the hand and countdown. Finish, never start.
 function phase(t,axis){
   const u=((t-(axis==='Z'?44:0))%88+88)%88
   return u<28&&(!k.signalPhase||k.signalPhase(t)===axis)?42-u:0
 }
 function refresh(t){
   const w=k.world
   next=t+.714;cx=eye.x;cz=eye.z;epoch++
   corners.length=near.length=posts.length=0
   const paint=[]
   for(const c of w.live.values()){
     if(!c.detail||c.dist>range+32)continue
     for(const f of c.data.d?.f||[]){
       if(f[2]==='signal')corners.push(f)
       const radius=({subway:2.12,shelter:1.66,stand:1.52,lift:1.65,bench:.94,hydrant:.271,bin:.358,rack:.483,link:.428})[f[2]]||.163
       posts.push({x:f[0],z:f[1],r:radius})
     }
     for(const q of c.data.d?.t||[])posts.push({x:q[0],z:q[1],r:.24})
     if(!c.used.has('m'))continue
     for(const q of c.data.d.m)if(!q[2]){
       const dist=(q[0]-cx)**2+(q[1]-cz)**2
       if(dist<range**2)paint.push({q,dist})
     }
   }
   for(const m of midBlocks)if(abs(cx-m[0])<range&&abs(cz-m[1])<range){
     const cell=w.live.get(m[7])
     if(cell?.detail&&cell.data.d?.f?.some(row=>row[2]==='signal'&&row[4]?.[9]==='midblock'&&abs(row[0]-m[0])<12)){
       for(let i=paint.length-1;i>=0;i--){
         const {q}=paint[i]
         if(abs(q[0]-m[0])<3&&abs(q[1]-m[1])<4)paint.splice(i,1)
       }
       paint.push({q:m,dist:0})
     }
   }
   const pilot=k.sohoPaths
   if(pilot&&k.districtReady&&window.SohoTraffic&&cx> -170&&cx<259&&cz> -411&&cz<230){
     for(const q of pilot.stops){
       const d=(cx-q[0])**2+(cz-q[1])**2
       if(d>=range**2)continue
       for(let i=paint.length-1;i>=0;i--){
         const p=paint[i].q
         if(abs(p[0]-q[0])<3.6&&abs(p[1]-q[1])<3.6)paint.splice(i,1)
       }
       paint.push({q,pilot,dist:d*.793})
     }
   }
   const west=k.shared?.westCrossings
   if(west){
     // Deduplicate shared tile entries. Only inspect this corridor
     // while a visitor is near enough for individual pedestrians.
     for(let i=Math.floor((cx-range)/160);i<=Math.floor((cx+range)/160);i++){
       for(let j=Math.floor((cz-range)/160);j<=Math.floor((cz+range)/160);j++){
         const cell=west.get(i*4096+j)
         if(!cell)continue
         for(const v of cell){
           if(!v.ramps.length||paint.some(hit=>hit.west===v))continue
           const [x,z]=v.point(v.L*.5,0),dist=(x-cx)**2+(z-cz)**2
           if(dist>=range**2||!w.measure||w.measure(x,z)==null)continue
           const q=[x,z],extra=v.ramps.length===1?cell.find(e=>e.ramps.length===0):null
           paint.push({q,west:v,extra,dist:dist*.84})
         }
       }
     }
   }
   if(window.DriveWalks&&cx< -420&&cx> -1650&&cz> -9490&&cz< -4990)for(const drive of window.CityDrivePaint.arms){
     const q=drive.centre??=drive.point(0),dist=(q[0]-cx)**2+(q[1]-cz)**2
     if(dist>=range**2||w.measure(q[0],q[1])==null)continue
     paint.push({q,drive,dist:dist*.721})
   }
   paint.sort((a,b)=>a.dist-b.dist)
   for(const r of paths.candidates?.(range)||paths.values()){
     if(r.site||r.id>=1000000)continue
     for(const p of r.pieces.values())for(const l of p.legs){
       if(abs(l.x-cx)<range+16&&abs(l.z-cz)<range+16)near.push({l,r})
     }
   }
   for(let j=lines.length-1;j>=0;j--){
     const r=lines[j]
     if((r.x-cx)**2+(r.z-cz)**2>(range+18)**2){
       if(r.drive)r.drive.active=false
       lines.splice(j,1)
     }
   }
   stats.count=0
   for(const r of lines)for(const p of r.lanes)stats.count+=p.actors.length
   for(const [p,d] of seen)if(d+3<epoch||abs(p[0]-cx)>range+30||abs(p[1]-cz)>range+30)seen.delete(p)
   let probes=0
   for(const {q,west:route,extra,pilot,drive} of paint){
     if(lines.length>=(eco?4:8))break
     if(lines.some(r=>r.x===q[0]&&r.z===q[1])||seen.has(q))continue
     if(++probes>4){next=t+.181;break}
     const name=q[7]?.name
     if(name==='NE39'||name==='SE39')continue
     const r=drive?driveRun(drive):name==='NW39'||name==='SW39'?acrossPark(q,window.PriorityCrossings?.routes.find(v=>v.name===name[0]+'E39')):
       pilot?pilot.fit(q,hash(round(q[0]*1000)^imul(round(q[1]*1000),40213))):midBlocks.includes(q)?fortySecond(q):route?westRun(route,extra):fit(q)
     if(!route)seen.set(q,epoch)
     if(!r)continue
     r.demand=demand(r)
     lines.push(r)
     for(const p of r.lanes){
       const rnd=hash(r.seed+p.dir)
       const traffic=footfall(r)
       p.due=t+4+(rnd%127)*.096
       const green=r.unmetered?Infinity:phase(t,r.axis)
       const queue=traffic>.44&&p.stop>4.81
       const gap=queue?.262+(rnd%127)*.011:1+(rnd%473)*.015
       const s=green>0?p.stop-gap:p.stop
       const cap=queue?busyMax:statsMax
       const first=stats.count<cap&&spawn(p,s,true)
       if(first)stats.count++
       // Traffic already on the street takes precedence when entering a
       // neighbourhood. Never materialize a person in a moving lane.
       if(first&&queue){
         // Stage the followers back on the proven approach. Vary their
         // gaps and speeds independently, letting plan() close the line
         // on red. The narrower SoHo ramps admit only one companion.
         const count=pilot||eco?1:traffic>.88?2+(r.priority&&rnd%5<2?1:0):1+(rnd%7<3?1:0)
         let at=s
         for(let i=0;i<count&&stats.count<cap;i++){
           at-=1.219+(hash(rnd+79*i)%71)*.014
           if(at<.52)break
           if(spawn(p,at,true))stats.count++
         }
       }else if(!pilot&&first&&!green&&!eco&&rnd%3===0&&stats.count<statsMax&&spawn(p,p.stop-1.219,true))stats.count++
     }
   }
   stats.stripes=lines.length;stats.lanes=lines.reduce((n,r)=>n+r.lanes.length,0)
 }

 function foot(p,s,q){
   const list=p.pts
   let i=min((q.index||0),list.length-2)
   while(i>0&&s<list[i].d)i--
   while(i<list.length-2&&s>=list[i+1].d)i++
   q.index=i
   const a=list[i],b=list[i+1],u=s-a.d
   q.x=a.x+u*a.dx;q.z=a.z+u*a.dz
   let dx=a.dx,dz=a.dz
   const before=list[i-1],after=list[i+2]
   if(before&&u<.67){const f=(.67-u)*.746;dx+=f*(before.dx-a.dx);dz+=f*(before.dz-a.dz)}
   if(after&&b.d-s<.67){const f=(.67-b.d+s)*.746;dx+=f*(b.dx-a.dx);dz+=f*(b.dz-a.dz)}
   q.dir=atan2(dx,dz)
 }
 function inDoor(o,x,z,door){
   const a=x-door.x,b=z-door.z
   return abs(a*door.fx+b*door.fz)<door.halfLength+.35&&abs(a*door.fz-b*door.fx)<door.halfWidth+.35&&
     abs(door.y-(k.height?.(x,z)||0)-(o.platform||0))<1.48
 }
 function spawn(p,s,initial){
   if(p.actors.length>=(p.r.demand&&p.r.priority?eco?3:5:eco?2:3))return
   // Only one direction can use the narrow chute behind the two
   // northeast subway railings. Keep the far entrance free until
   // people coming from Broadway have reached the end of that path.
   if(!initial&&p.r.pilot&&p.r.X===160&&p.r.Z===-315&&p.r.across&&p.r.sign<0&&p.dir<0){
     if(p.r.lanes.some(v=>v.dir>0&&v.actors.some(o=>o.s>v.curb-2.3)))return
   }
   const seed=hash(p.r.seed+31*p.dir+513*p.index++)
   const o=crew.create(seed,[0,1,2,3,4,5,8][seed%7])
   foot(p,max(.12,s),o)
   if(!initial&&(o.x-eye.x)**2+(o.z-eye.z)**2<6.25)return
   const door=k.playerCar?.guardDoor
   if(door&&inDoor(o,o.x,o.z,door))return
   for(const r of lines)for(const lane of r.lanes)for(const q of lane.actors)
     if((o.x-q.x)**2+(o.z-q.z)**2<.746)return
   Object.assign(o,{s:max(.12,s),p,crosswalk:true,rest:false,stance:.053,hand:1,nod:.03,
     target:1.22+(seed%47)*.0096,speed:1.25,age:initial?2:0,lookTo:0,fadeFar:range+17,shopFade:1})
   p.actors.push(o)
   return o
 }
 // Check the projected car footprint against each active crossing. The
 // line spans the stop and both curb returns, including skewed approaches.
 function outside(r,s,pad){return s<r.left-pad||s>r.right+pad}
 function occupied(q){
   if(q.elevated)return false
   for(const root of lines)for(let r=root.active?root:null;r;r=r.arm){
     const a=q.x-r.x,b=q.z-r.z
     if(abs(a)>27||abs(b)>27)continue
     if(outside(r,a*r.dx+b*r.dz,1+q.width*.5))continue
     const c=abs(q.dx*r.dx+q.dz*r.dz)
     if(c>.79)continue
     if(abs(a*r.dz-b*r.dx)<r.width+q.len*.5+.44)return true
   }
   return false
 }
 // Waiting in the middle of a zebra must leave room for the next
 // walk phase. The usual distance to a lone pedestrian lets a bumper
 // enter the area that available() checks before releasing the queue.
 function onStripe(r){
   const x=eye.x-r.x,z=eye.z-r.z
   return abs(x*r.dz-z*r.dx)<r.width&&!outside(r,x*r.dx+z*r.dz,0)
 }
 function limit(q,walkerAhead=false){
   if(q.elevated)return Infinity
   let gap=Infinity
   for(const root of lines)for(let r=root.active||walkerAhead&&(onStripe(root)||root.arm&&onStripe(root.arm))?root:null;r;r=r.arm){
     const a=r.x-q.x,b=r.z-q.z
     if(abs(a)>41||abs(b)>41)continue
     const det=q.dx*r.dz-q.dz*r.dx
     if(abs(det)<.639)continue
     const ahead=(a*r.dz-b*r.dx)/det
     if(ahead<q.len*.5-.22||ahead>37)continue
     const s=(a*q.dz-b*q.dx)/det
     if(outside(r,s,.743+q.width*.5))continue
     gap=min(gap,max(0,ahead-q.len*.5-(1.61+.5*q.width*sqrt(max(0,1-det*det)))/abs(det)))
   }
   return gap
 }
 function available(r,objects,bike=false){
   if(!objects)return true
   for(const q of objects){
     if(q.elevated)continue
     if(r.drive&&q.park){
       const d=r.drive.s+r.drive.skew*q.offset-q.u
       const reach=r.width+1.94
       if(d>=-reach&&d<reach+.24+.46*q.speed+q.speed*q.speed/5.34)return false
       continue
     }
     const a=r.x-q.x,b=r.z-q.z
     if(abs(a)>32||abs(b)>32)continue
     const det=q.dx*r.dz-q.dz*r.dx
     if(abs(det)<.61)continue
     const hit=(a*r.dz-b*r.dx)/det
     const half=(bike?.72:q.width)*.5
     if(outside(r,(a*q.dz-b*q.dx)/det,1+half))continue
     const envelope=q.len*.5+(1.373+half*sqrt(max(0,1-det*det)))/abs(det)
     if(hit>=-envelope&&hit<envelope+q.speed*q.speed/(bike?6:7.2)+.11)return false
   }
   return true
 }
 // Project the free-steering GT into the painted strip. Include a short
 // reaction and braking distance in its actual direction of motion. A
 // car stopped before the strip should still let the WALK phase proceed.
 function playerClear(r,car,L=2.43,W=.965){
   const x=car.x-r.x,z=car.z-r.z,fx=car.fx,fz=car.fz,v=car.speed||0
   const along=x*r.dx+z*r.dz,across=x*r.dz-z*r.dx
   const u=fx*r.dx+fz*r.dz,w=fx*r.dz-fz*r.dx
   const half=L*abs(u)+W*abs(w)+.29
   const width=r.width+L*abs(w)+W*abs(u)+.18
   const run=v*(.23+abs(v)/9.4),end=along+u*run,side=across+w*run
   if(min(along,end)>r.right+half||max(along,end)<r.left-half||
      min(across,side)>width||max(across,side)<-width)return true
   return !r.drive&&abs(car.y+.145-(k.height?.(car.x,car.z)??car.y))>1.48
 }
 // A turn can carry a bumper into a stripe after the pedestrian started.
 // Intersect the next few steps with a padded, oriented footprint. Leave
 // room for the person's shoulder and allow anyone already clearing to go.
 function playerRoom(o,car,L=2.78,W=1.31,guard=false){
   const x=o.x-car.x,z=o.z-car.z
   if(abs(x)>6||abs(z)>6)return Infinity
   const dx=sin(o.dir),dz=cos(o.dir),fx=car.fx,fz=car.fz
   if(x*dx+z*dz>=0||abs(car.y-(k.height?.(o.x,o.z)||0)-(o.platform||0))>1.48)return Infinity
   const u=x*fx+z*fz,v=x*fz-z*fx,a=dx*fx+dz*fz,b=dx*fz-dz*fx
   let lo=0,hi=3.12
   if(abs(a)<.00001){if(abs(u)>L+.00001)return Infinity}
   else{
     const t=-u/a,h=L/abs(a)
     lo=max(lo,t-h);hi=min(hi,t+h)
   }
   if(abs(b)<.00001){if(abs(v)>W)return Infinity}
   else{
     const t=-v/b,h=W/abs(b)
     lo=max(lo,t-h);hi=min(hi,t+h)
   }
   if(lo>hi)return Infinity
   // On skew crossings the path can enter the side strip before it
   // reaches the bumper. Stay alongside the car when it is about to
   // pass, provided the projected path would actually meet it.
   if(guard&&abs(b)>.7&&v*b<0&&abs(v)>=W-.001)return max(0,(abs(v)-W)/abs(b))
   return lo
 }
 // Rebuild a short strip of the rider's path once for nearby crossings.
 // Sample the guided lane through its turns. Manual steering releases
 // the guide, so only the rider's current heading can be anticipated.
 const cycle={},runout=Array.from({length:7},()=>({}))
 let riding=false
 function bikeApproach(){
   const b=k.bikeRide?.riding&&k.bikeRide.bike
   riding=!!b&&!b.bridge&&Number.isFinite(b.speed)&&Number.isFinite(b.yaw)
   if(!riding)return
   const {x,z,speed}=b,fx=sin(b.yaw),fz=-cos(b.yaw)
   cycle.x=x;cycle.z=z;cycle.fx=fx;cycle.fz=fz;cycle.speed=speed
   cycle.y=b.ground??k.height?.(x,z)??0
   cycle.reach=3.62+abs(speed)*1.82
   if(abs(speed)<.27)return
   const path=b.street
   let loc=path&&path===window.BroadwayRide&&!(b.manual>0)?path.local(x,z):null
   if(loc&&abs(loc[1])>.92)loc=null
   let a=x,c=z
   for(let i=0;i<runout.length;i++){
     const q=runout[i],dist=(i+1)*.26*speed
     let u=x+fx*dist,v=z+fz*dist
     if(loc){
       const [X,Z]=path.spot(loc[0]+dist,loc[1])
       if(((X-x)*fx+(Z-z)*fz)/dist<.64)loc=null
       else{u=X;v=Z}
     }
     const dx=u-a,dz=v-c,L=hypot(dx,dz)
     q.x=(u+a)*.5;q.z=(v+c)*.5
     q.fx=L>.015?dx/L:fx;q.fz=L>.015?dz/L:fz
     q.half=.969+L*.5
     a=u;c=v
   }
 }
 // A late rider may reach a crossing already in use. Slow a pedestrian
 // before the tyre track only if both would arrive there together.
 // People who have stepped into the track keep moving through.
 function bikeRoom(o){
   if(abs(o.x-cycle.x)>cycle.reach||abs(o.z-cycle.z)>cycle.reach||
      abs(cycle.y-(k.height?.(o.x,o.z)||0)-(o.platform||0))>1.24)return Infinity
   if(abs(cycle.speed)<.27)return playerRoom(o,cycle,1.071,.673)
   const dx=sin(o.dir),dz=cos(o.dir)
   let room=Infinity
   for(let i=0;i<runout.length;i++){
     const q=runout[i],x=o.x-q.x,z=o.z-q.z
     if(abs(x)>5.98||abs(z)>5.98||x*dx+z*dz>=0)continue
     const u=x*q.fx+z*q.fz,v=x*q.fz-z*q.fx
     const a=dx*q.fx+dz*q.fz||1e-12,b=dx*q.fz-dz*q.fx||1e-12
     const tail=(-q.half-u)/a,front=(q.half-u)/a,left=(-.672-v)/b,right=(.672-v)/b
     const near=max(min(tail,front),min(left,right)),far=min(max(tail,front),max(left,right))
     if(near<=0||near>far||near>(i+1)*.26*o.target+.051||far<i*.26*o.speed-.039)continue
     room=min(room,max(0,near-.098))
   }
   return room
 }
 function clear(r){
   if(riding&&!playerClear(r,cycle,.921,.348))return false
   const car=k.playerCar||k.parkedCar
   if(car?.active&&!playerClear(r,car))return false
   const door=car?.guardDoor
   if(door&&!playerClear(r,door,door.halfLength,door.halfWidth))return false
   if(r.drive&&k.shared?.carriageApproach?.(r.drive))return false
   if(r.arm&&!clear(r.arm))return false
   if(!available(r,k.world.motion?.v?.drivers))return false
   // A rider on the painted pilot network can still be clearing the
   // intersection after the vehicle phase. Allow its full stopping run.
   const corridor=r.x> -857&&r.x< -37&&r.z> -3944&&r.z< -3515
   return !(r.pilot||r.priority||corridor)||available(r,k.walkers?.bikes?.riders,true)
 }
 function plan(r,t,dt){
   r.active=false
   const green=r.unmetered?Infinity:phase(t,r.axis)
   const car=k.playerCar||k.parkedCar
   const door=car?.guardDoor
   let free
   for(let p of r.lanes){
     const list=p.actors
     // A compact corner can hold one person per approach on the
     // tactile slab. Feed the next one after the previous departure.
     if(t>p.due&&stats.count<(r.demand?busyMax:statsMax)&&(!r.pilot||!list.some(o=>o.s<p.curb+1.52))){
       const n=hash(r.seed+p.dir*9+p.index)
       const q=spawn(p,.15,false)
       const work=footfall(r)
       const interval=work>.44?(eco?10.7:6.823)+(n%41)*.197+(1-work)*11:(eco?21:14)+n%17
       p.due=t+(q?interval:3.37)
       if(q)stats.count++
     }
     let leader=null
     for(let i=0;i<list.length;i++){
       const o=list[i],s=o.s
       let room=Infinity
       if(s<=p.stop){
         let can=green>(p.exit-p.stop)/o.target+1.5
         if(can&&p.stop-s<3.14){
           if(free===undefined)free=clear(r)
           if(!free){can=false;stats.held++}
           else if(s>p.stop-(r.drive?2.22:1.47))r.active=true
         }
         if(!can)room=max(0,p.stop-s)
       }
       // Stop outside the driver's pedestrian guard, including the
       // mirrors. Otherwise the walker can wait on the corner of a
       // stopped cab while the same cab waits forever for the walker.
       if(car?.active&&(s>p.stop-.85&&s<p.finish||still))
         room=min(room,playerRoom(o,car,2.78,1.53,true))
       for(let j=still?1:0;j<count;j++){
         const b=bodies[j]
         room=min(room,playerRoom(o,b,b.halfLength+.35,b.halfWidth+.35))
       }
       if(door)room=min(room,playerRoom(o,door,door.halfLength+.35,door.halfWidth+.35))
       const bicycle=riding&&s>p.stop-.85&&s<p.finish?bikeRoom(o):Infinity
       room=min(room,bicycle)
       if(leader)room=min(room,max(0,leader.s-s-.917+leader.speed*.29))
       let target=min(o.target,sqrt(max(0,3.4*room)))
       if(s<p.stop||s>p.finish){
         // On the sidewalk ease up behind a slower walker. Keep moving
         // through the road once a crossing has been claimed.
         const X=o.x,Z=o.z
         for(let j=0;j<active.length;j++){
           const q=active[j],a=q.x-X
           if(abs(a)>1.47)continue
           const b=q.z-Z
           if(abs(b)>1.47)continue
           const x=sin(o.dir),z=cos(o.dir),f=a*x+b*z
           if(f>.12&&abs(z*a-x*b)<.447&&cos(q.dir-o.dir)>.35)
             target=min(target,max(.485,(f-.315)*1.54))
         }
       }
       o.speed=clamp(target,max(0,o.speed-3*dt),o.speed+2.18*dt)
       if(room<.001)o.speed=0
       else if(o.speed*dt>room)o.speed=room/max(dt,.001)
       let move=min(room,o.speed*dt)
       o.s+=move;o.age+=dt
       if(s<=p.stop&&o.s>p.stop)stats.released++
       if(s<=p.finish&&o.s>p.finish)stats.turns++
       if(o.s>=p.length){
         stats.completed++;stats.count--;list.splice(i--,1);continue
       }
       foot(p,o.s,o)
       if(o.s>p.stop&&o.s<p.finish)r.active=true
       o.rest=o.speed<.134
       if(o.rest){
         o.lookTo=.373*sin(.825*t+o.delay)
         if(o.s>=p.stop-.673)o.dir=atan2(p.dx,p.dz)
         if(bicycle<.37){
           const x=cycle.x-o.x,z=cycle.z-o.z
           o.lookTo=clamp(atan2(x*p.dz-z*p.dx,max(.67,x*p.dx+z*p.dz)),-.54,.54)
         }
         stats.waiting++
       }else{
         o.lookTo=0;o.gait=(o.gait+move/o.stride)%1
         stats.moving++
       }
       if(o.s>=p.curb&&o.s<=p.exit){
         stats.onRoad++
         o.platform=-.145
       }else{
         const dist=o.s<p.curb?p.curb-o.s:o.s-p.exit
         const ramp=dist<2.39?k.shared?.cityRamp?.(o.x,o.z,0)||0:0
         o.platform=min(ramp,-.145*(1-smooth(.0,.361,dist)))
       }
       if(r.pilot){
         const h=k.sohoPaths.surface(o.x,o.z)
         o.platform=abs(h)<.23?h:0
       }
       if(r.priority&&(o.s<p.curb||o.s>p.exit||r.median&&o.s>p.medianIn-.19&&o.s<p.medianOut+.19)){
         const g=k.world.measure(o.x,o.z)
         if(paving(g,true))o.platform=k.shared.cityRamp?.(o.x,o.z,g)??g
       }
       if(r.drive){
         const raw=k.world.measure(o.x,o.z)
         const base=raw??o.platform
         let ramp=k.shared.cityRamp?.(o.x,o.z,base)??base
         // Sub-stride seams at a path boundary are narrower than a
         // shoe. Require solid support at both heel and toe.
         if(base===-.173&&ramp===base){
           const X=.075*sin(o.dir),Z=.075*cos(o.dir)
           const front=k.world.measure(o.x+X,o.z+Z),back=k.world.measure(o.x-X,o.z-Z)
           if(front===0&&back===0)ramp=0
         }
         o.platform=base===-.145&&o.z< -8550&&o.z> -8990&&o.x< -1030&&o.x> -1370?
           max(ramp,window.ParkDrive.height(k,o.x,o.z)-k.height(o.x,o.z)):ramp
       }
       if((r.pershing||r.fountain)&&(o.s<p.curb||o.s>p.exit)){
         const base=k.height(o.x,o.z)
         const ground=k.world.marks?.step(o.x,o.z,base+1.655)
         o.platform=ground!=null&&abs(ground-base)<.37?ground-base:
            k.shared.cityRamp?.(o.x,o.z,0)??0
       }
       if(r.midblock){
         const side=Math.abs((o.x-r.x)*r.dx+(o.z-r.z)*r.dz)-r.h
         const raw=side<0?-.145:0
         const terrain=k.height(o.x,o.z)
         const ground=side>1.817?k.world.marks?.step(o.x,o.z,terrain+1.655):null
         o.platform=ground!=null&&Math.abs(ground-terrain)<.37?ground-terrain:
            k.shared.cityRamp?.(o.x,o.z,raw)??raw
       }
       if(r.west){
         const raw=k.world.measure(o.x,o.z)
         // Follow the continuous concrete approach across seams in
         // the survey mesh. An isolated sub-stride turf triangle on a
         // validated approach should not dip the shoe 19 cm mid-step.
         const base=raw===-.19&&(o.s<p.stop||o.s>p.finish)?0:raw
         o.platform=k.shared.cityRamp?.(o.x,o.z,base)??base??o.platform
         if(r.extra){
           const s=p.dir>0?o.s-p.exit:p.curb-o.s
           if(s>-.95)o.platform=-.145+.022*smooth(-.95,-.7,s)
         }
       }
       o.shopFade=min(smooth(0,1.32,o.age),smooth(0,3.2,p.length-o.s))
       leader=o
     }
   }
   if(r.drive)r.drive.active=r.active
 }
 // Project both paths over a short reaction interval. Solve on the
 // two horizontal axes, keeping a planted person at the curb fixed.
 // Rebuild from the measured path every frame and only retain a small
 // sidestep. This avoids permanent drift at corners and tile seams.
 const nearby=[]
 function prepareWalker(o,t){
   let f=o.passState
   if(!f)f=o.passState={o,x:0,z:0,time:-10,dodge:null,detour:null,stopRoom:Infinity}
   const gap=t-f.time
   if(gap<0||gap>.33){f.x=f.z=0}
   f.dt=gap<0||gap>.33?.494:gap
   f.time=t;f.tx=f.tz=0;f.n=0;f.stopRoom=Infinity
   if(f.detour&&f.dodge===f.detour)f.dodge=null
   if(f.detour||count&&(count>1||abs(o.x-bodies[0].x)<13.53&&abs(o.z-bodies[0].z)<13.53))aroundBody(f,t)
   f.u=o.x;f.v=o.z
   const pace=o.rest?0:o.crosswalk?o.speed:o.pace
   f.dx=sin(o.dir)*pace;f.dz=cos(o.dir)*pace
   if(o.station){
     f.loadX=f.loadZ=0
     if(o.roller){
       const side=o.roller.side*(o.rest?.351:.31),lead=o.rest?.075:-.523
       f.loadX=cos(o.dir)*side+sin(o.dir)*lead
       f.loadZ=cos(o.dir)*lead-sin(o.dir)*side
     }
   }
   // Keep the person standing at the curb firmly planted. The rest
   // of a queue can take a small step aside on a tight landing.
   const queue=o.crosswalk&&o.rest
   const flexible=o.crosswalk&&(o.p.r.priority||o.p.r.demand&&!o.p.r.pilot)
   f.share=o.station&&o.rest?0:o.crosswalk?(queue?(flexible&&o.s<o.p.stop-.84?.37:0):smooth(0,1.21,max(o.p.stop-o.s,o.s-o.p.finish))):1
   nearby.push(f)
 }
 function byX(a,b){return a.u-b.u}
 // When a path brushes a line of people waiting at a light, solve
 // the whole line together. Summing opposite corrections can steer
 // a walker into a gap that is too narrow for a pair of shoulders.
 function queue(f,b){
   const nx=cos(f.o.dir),nz=-sin(f.o.dir)
   const u=b.u-f.u,v=b.v-f.v,d=u*nx+v*nz,t=v*nx-u*nz
   if(abs(d)>1.455||t<-.549||t>2.39)return
   const r=.548,tail=t<0?sqrt(max(0,r*r-t*t)):r
   const a=f.apron||(f.apron=[])
   a[f.n++]=d-tail;a[f.n++]=d+tail
   a[f.n++]=smooth(2.37,.49,t)
 }
 function clearQueue(f){
   const nx=cos(f.o.dir),nz=-sin(f.o.dir),a=f.apron
   const target=f.tx*nx+f.tz*nz,old=f.x*nx+f.z*nz
   let lo=target,hi=target,changed=true,weight=0
   for(let j=0;j<f.n&&changed;j+=3){
     changed=false
     for(let i=0;i<f.n;i+=3){
       if(a[i]>=hi||a[i+1]<=lo)continue
       weight=max(weight,a[i+2])
       if(a[i]<lo){lo=a[i];changed=true}
       if(a[i+1]>hi){hi=a[i+1];changed=true}
     }
   }
   const offset=abs(lo-target-.57*old)<abs(hi-target-.57*old)?lo:hi
   const gain=(offset-target)*weight*f.share
   f.tx+=gain*nx;f.tz+=gain*nz
 }
 function passBy(a,b){
   if(abs(a.v-b.v)>3.55&&!a.o.station)return
   // Same-lane spacing is already enforced along arc length in plan().
   // A lateral dodge here would snap back as a follower stops in line.
   if(a.o.lane&&b.o.lane||a.o.crosswalk&&b.o.crosswalk&&a.o.p===b.o.p)return
   let dx=a.u-b.u,dz=a.v-b.v
   // Reserve a corridor from the shoulders to the rolling case. Its
   // projection across the approach changes as the traveller turns.
   const baggage=a.o.station&&(a.o.roller||b.o.roller)
   if(baggage){
     dx+=(a.loadX-b.loadX)*.5;dz+=(a.loadZ-b.loadZ)*.5
   }
   if(abs(dz)>3.55||dx*dx+dz*dz>12.6||abs((a.o.platform||0)-(b.o.platform||0))>.288)return
   // In a fully blocked strip a second walker should queue behind
   // the first. Reuse the current local pair, never rescan the crowd.
   if((a.stopRoom<1.24||b.stopRoom<1.24)&&a.o.pathId!=null&&a.o.pathId===b.o.pathId&&
      !a.o.lane&&!b.o.lane&&cos(a.o.dir-b.o.dir)>.92){
     const u=sin(a.o.dir),v=cos(a.o.dir),along=dx*u+dz*v
     const leader=along>0?a:b,tail=along>0?b:a
     if(leader.stopRoom<1.24&&abs(dx*v-dz*u)<.51&&abs(along)>.451&&abs(along)<2.11){
       tail.stopRoom=min(tail.stopRoom,max(.025,abs(along)-.711))
       crew.holdPavement?.(tail.o,tail.stopRoom)
       return
     }
   }
   const free=a.share+b.share
   if(free<.03)return
   if((a.o.crosswalk||a.o.station)&&a.o.rest)return queue(b,a)
   if((b.o.crosswalk||b.o.station)&&b.o.rest)return queue(a,b)
   const u=a.dx-b.dx,v=a.dz-b.dz,w=u*u+v*v
   const range=sqrt(dx*dx+dz*dz)
   const t=w>.019?clamp(-(dx*u+dz*v)/w,0,1.42):0
   const X=dx+u*t,Z=dz+v*t,closest=sqrt(X*X+Z*Z)
   if(closest>(baggage?1.347:.671))return
   let nx,nz
   const following=(a.o.crosswalk||b.o.crosswalk)&&w<.324&&a.dx*b.dx+a.dz*b.dz>.052
   if(following){
     const x=a.dx+b.dx,z=a.dz+b.dz,inv=1/sqrt(x*x+z*z)
     nx=z*inv;nz=-x*inv
   }else if(w>.058){const inv=1/sqrt(w);nx=v*inv;nz=-u*inv}
   else if(range>.018){nx=dx/range;nz=dz/range}
   else{nx=cos(a.o.dir);nz=-sin(a.o.dir)}
   const side=nx*X+nz*Z
   const previous=(a.x-b.x)*nx+(a.z-b.z)*nz
   // Retain the committed shoulder while the other walker crosses
   // our centreline. Once the pair separates, release the offset.
   const sign=abs(previous)>.076&&abs(side)<.219?Math.sign(previous):side<-.022?-1:1
   const threat=smooth(1.42,.27,t)*smooth(3.55,1.39,range)
   const dist=following?max(side*sign,closest-.045):t>0?side*sign:closest
   const span=baggage?.5*(abs(a.loadX*nx+a.loadZ*nz)+abs(b.loadX*nx+b.loadZ*nz)):0
   const reach=clamp(.626+span-dist,0,.783+span)*threat
   if(reach<.003)return
   const g=reach*sign/max(free,.627)
   a.tx+=g*nx*a.share;a.tz+=g*nz*a.share
   b.tx-=g*nx*b.share;b.tz-=g*nz*b.share
 }
 function safeToPass(o,x,z){
   if(count&&bodyBlocks(o,x,z))return false
   const door=k.playerCar?.guardDoor
   if(door&&inDoor(o,x,z,door))return false
   const st=o.passSite
   if(o.p?.r?.pilot||o.lane)return k.sohoPaths.safe(x,z,.302)
   if(st){
     const [u,v]=st.toLocal(x,z)
     const terrain=k.height(x,z),level=1.655+o.platform+terrain-st.Y
     if(st.p.block?.(u,v,level))return false
     const h=st.p.walk?.(u,v,level)
     return Number.isFinite(h)?abs(h+st.Y-terrain-o.platform)<.072:
       abs((k.world.measure(x,z)??-1)-o.platform)<.057
   }
   const g=k.world.measure(x,z)
   return g===0||g===.007&&abs(o.platform||0)<.086
 }
 function resolve(f){
   const o=f.o
   if(f.n)clearQueue(f)
   const len=hypot(f.tx,f.tz)
   if(len>.895){f.tx*=.895/len;f.tz*=.895/len}
   if(!len&&!f.x&&!f.z){o.passing=false;return}
   const ddx=f.tx-f.x,ddz=f.tz-f.z
   const dist=hypot(ddx,ddz)
   const limit=o.passSite?.75:f.dodge?.room?f.dodge.speed:.994
   const adjust=dist>.0001?min(1,f.dt*9.4,f.dt*limit/dist):1
   let dx=f.x+ddx*adjust,dz=f.z+ddz*adjust
   if(o.crosswalk){
     const taper=clamp(max(o.p.stop-o.s,o.s-o.p.finish)*.568,0,1)
     const span=hypot(dx,dz)
     if(span>taper){dx*=taper/span;dz*=taper/span}
   }
   for(let tryStep=0;tryStep<4&&dx*dx+dz*dz>.000009;tryStep++){
     const x=f.u+dx,z=f.v+dz
     const q=f.dodge
     if(q?.room?stepRoom(o,x,z,q.stepSide*f.dz/o.pace,-q.stepSide*f.dx/o.pace):safeToPass(o,x,z)&&!blocked(x,z,.246)){
       o.x=x;o.z=z
       f.x=dx;f.z=dz;o.passing=true
       return
     }
     dx*=.68;dz*=.68
   }
   f.x=f.z=0;o.passing=false
 }
 // At busy corners the two streams bend around a curb
 // radius immediately beside a queue. Tighten a predicted pass if the
 // turn made their shoulders converge. Keep waiting feet on the tactile
 // field. Only shift a moving visitor onto verified open sidewalk.
 function clearShoulders(a,b){
   const p=a.o,q=b.o
   // The widest check includes both rolling cases and starts only
   // within sqrt(3.81) m. Read current Z after any previous nudge.
   if(abs(p.z-q.z)>2||p.p&&p.p===q.p)return
   // A curb queue may displace one ordinary walker into the return
   // lane. Preserve the separation on their shared sidewalk.
   if(!p.crosswalk&&!q.crosswalk&&!p.station&&
      (!p.passing&&!q.passing||p.pathId==null||p.pathId!==q.pathId))return
   let u=p.x-q.x,v=p.z-q.z,d2=u*u+v*v
   if(p.station&&(p.roller||q.roller)&&d2<3.81){
     const x=u+a.loadX,z=v+a.loadZ,y=u-b.loadX,w=v-b.loadZ
     if(x*x+z*z<d2){u=x;v=z;d2=x*x+z*z}
     if(y*y+w*w<d2){u=y;v=w;d2=y*y+w*w}
     const e=x-b.loadX,f=z-b.loadZ
     if(e*e+f*f<d2){u=e;v=f;d2=e*e+f*f}
   }
   if(d2>.516**2||d2<.000001||abs(p.platform-q.platform)>.218)return
   const d=sqrt(d2),nx=u/d,nz=v/d
   const steps=min(.524-d,(a.dt+b.dt)*1.17)
   const moved=nudge(a,nx,nz,1,steps*a.share/max(.0001,a.share+b.share))
   const further=nudge(b,nx,nz,-1,steps-moved)
   if(steps>moved+further+.004)nudge(a,nx,nz,1,steps-moved-further)
 }
 // Keep the normal as two scalar arguments. Only a real shoulder
 // contact needs a closure for the attempts around a kerb or post.
 function nudge(f,nx,nz,sign,r){
   if(r<.001||f.share<.033)return 0
   r=min(r,.377*f.share)
   const o=f.o,dx=nx*sign*r,dz=nz*sign*r
   function attempt(c,tangent){
     const x=o.x+c*dx-tangent*dz,z=o.z+c*dz+tangent*dx
     const delta=(x-f.u)**2+(z-f.v)**2
     if(delta>(o.lane?.741:o.p?.r?.west||o.p?.r?.priority?1.068:.926)||!safeToPass(o,x,z)||blocked(x,z,.246))return 0
     o.x=x;o.z=z;o.passing=true;f.x=x-f.u;f.z=z-f.v
     return r*c
   }
   // A direct correction towards a lamppost or curb can fail even
   // when there is clear paving a few centimetres to either side.
   const straight=attempt(1,0)
   if(straight)return straight
   const side=dx*f.dz-dz*f.dx<0?-1:1
   return attempt(.86,.502*side)||attempt(.86,-.502*side)||attempt(.69,0)||
     attempt(.565,.736*side)||attempt(.565,-.736*side)||attempt(.43,0)||attempt(.23,0)
 }
 // The departure hall has a level floor and several overlapping streams.
 // Use the same anticipatory sidestep as the broad signal landings, in a
 // separate pass so the station never interferes with traffic above it.
 function concourse(t,walkers,waiting){
   nearby.length=0
   for(const o of walkers)prepareWalker(o,t)
   if(waiting)for(const o of waiting)if(o.station)prepareWalker(o,t)
   nearby.sort(byX)
   for(let i=0;i<nearby.length;i++){
     const a=nearby[i]
     for(let j=i+1;j<nearby.length&&nearby[j].u<a.u+3.55;j++)passBy(a,nearby[j])
   }
   for(const f of nearby)if(f.share)resolve(f)
   for(let step=0;step<2;step++)for(let i=0;i<nearby.length;i++){
     const a=nearby[i]
     for(let j=i+1;j<nearby.length&&nearby[j].u<a.u+2.63;j++)clearShoulders(a,nearby[j])
   }
   for(const o of walkers)if(o.passing){
     const st=o.passSite,[x,z]=st.toLocal(o.x,o.z),deck=st.p.walk(x,z,o.contactHint)
     if(Number.isFinite(deck))o.platform=st.Y+deck-k.height(o.x,o.z)
   }
 }
 // Only people already in the pavement shoulder pass see this forecast.
 // It reads the real rider or driver, never the chase camera. Crossings
 // keep their own signal, runout and stop-line solver.
 const wheels={}
 function trackWheels(t){
   const b=k.bikeRide?.riding&&k.bikeRide.bike,v=b||k.playerCar
   if(!v||k.flying||k.roadActors?.foot?.active||v.bridge||v.dismount||
      !b&&(!v.active||v.boarding||v.guardDoor||v.parked))return false
   const speed=abs(v.speed)
   if(!(speed>(b?1.51:1.76)))return false
   const w=wheels,sign=v.speed<0?-1:1
   w.bike=!!b;w.x=v.x;w.z=v.z;w.y=b?b.ground:v.y
   w.fx=sign*(b?sin(b.yaw):v.fx);w.fz=sign*(b?-cos(b.yaw):v.fz)
   w.speed=speed;w.slip=b?0:sign*(v.drift||0)
   w.nose=b?.91:2.46;w.width=b?.94:1.63
   w.range=min(b?11:15,w.nose+2.6+speed*1.53)
   const horn=(k.time?.value??t)-k.streetHorn?.at
   w.warn=b?b.bellAge>=0&&b.bellAge<1.32:k.streetHorn?.player&&horn>=0&&horn<1.25
   w.scans=12
   return Number.isFinite(w.x+w.z+w.y+w.fx+w.fz+speed)
 }
 function stepRoom(o,x,z,nx,nz){
   if(!safeToPass(o,x+.207*nx,z+.207*nz)||!safeToPass(o,x,z)||blocked(x,z,.296))return false
   return !!o.lane||(!replaced?.(x,z)&&(!k.world.valid||k.world.valid(x,z,true)))
 }
 function freeStrip(f,nx,nz,room,end){
   const o=f.o,x=f.u+nx*room,z=f.v+nz*room
   // Bound the initial surveys on a busy frame. An unverified gap
   // gets a glance and a brace, never an unchecked displacement.
   for(let t=end;t>.01;t-=.415/o.pace)
     if(--wheels.scans<0||!stepRoom(o,x+f.dx*t,z+f.dz*t,nx,nz))return false
   return true
 }
 function foresee(f,t,w){
   const o=f.o,x=f.u-w.x,z=f.v-w.z
   const along=x*w.fx+z*w.fz,rate=w.speed-f.dx*w.fx-f.dz*w.fz
   if(rate<.58||along< -w.nose-.16)return
   const eta=(along-w.nose)/rate
   const facing=-(f.dx*w.fx+f.dz*w.fz)/o.pace
   const horizon=w.warn?1.44:facing>-.38?1.19:w.bike?.67:.83
   if(eta>horizon||!f.dodge&&eta<-.081)return
   const dt=max(0,eta),lateral=z*w.fx-x*w.fz+dt*(f.dz*w.fx-f.dx*w.fz-w.slip)
   if(abs(lateral)>=w.width||abs(w.y-(k.height?.(f.u,f.v)||0)-(o.platform||0))>1.07)return
   // No ducking for normal through traffic. Check whether the projected
   // centre actually rides up onto paving, including on a diagonal.
   const s=w.nose+w.speed*dt,r=dt*w.slip
   const X=w.x+s*w.fx-r*w.fz,Z=w.z+s*w.fz+r*w.fx
   const surface=o.lane?k.sohoPaths.surface(X,Z):k.world.measure(X,Z)
   if(surface!==0&&surface!==.007)return
   let q=f.dodge
   const bearing=z*f.dx-x*f.dz,front=-(x*f.dx+z*f.dz)
   const nx=f.dz/o.pace,nz=-f.dx/o.pace,across=nz*w.fx-nx*w.fz
   const pressure=smooth(w.width,w.width-.58,abs(lateral))
   if(!q){
     if(pressure<.032)return
     const bits=hash(o.id||0),lag=.089+(bits&15)*.006
     let side=abs(lateral)>.065?(lateral*across>0?1:-1):bits&32?1:-1
     // A narrow slot gets a shoulder tuck. Never cross the bicycle's
     // line to reach a wider gap on the opposite side.
     const speed=min(.78,.63*o.pace/(o.stride||1.24))
     let room=abs(across)>.63?min(w.bike?.696:.412,speed):0
     const preview=.377+room/speed
     if(room&&!freeStrip(f,nx*side,nz*side,room,preview)){
       if(abs(lateral)<.081&&freeStrip(f,-nx*side,-nz*side,room,preview))side=-side
       else room=0
     }
     q=f.dodge={start:t+lag,side:abs(bearing)>.34?Math.sign(bearing):-side,stepSide:side,
       room,speed,preview,probe:t+.174/o.pace,want:0,angle:0,brace:0,
       turn:0,look:0,duck:0,blink:0,arm:0,lean:0,shift:0,left:{},right:{}}
   }
   if(lateral*across*q.stepSide<-.214&&q.room)return
   q.at=t
   const force=pressure*(.33+.67*smooth(1.54,7.8,w.speed))
   q.focus=(.36+.58*force)*smooth(0,.23,pressure)*smooth(-1.67,-.44,eta)
   q.want=min(q.room,w.width-abs(lateral))
   const angle=front>.1?clamp(atan2(bearing,front),-1.08,1.08):q.side*1.08
   q.angle+=(angle-q.angle)*min(1,f.dt*12.6)
   q.brace=force*smooth(.49,.046,eta)*smooth(-.85,-.129,eta)
   if(q.brace>.23&&q.blinkAt==null)q.blinkAt=max(t,q.start)
 }
 // Reserve a step only in a genuinely free gap. Use the same sorted
 // shoulder records rather than querying another set of pedestrians.
 function shared(f,i,x,z){
   while(i>0&&nearby[i-1].u>f.u-3.45)i--
   for(;i<nearby.length&&nearby[i].u<f.u+3.45;i++){
     const b=nearby[i]
     if(f===b||abs(f.v-b.v)>3.45||abs((b.o.platform||0)-(f.o.platform||0))>.28)continue
     const u=f.dx-b.dx,v=f.dz-b.dz,dx=x-b.u-b.x,dz=z-b.v-b.z
     const t=clamp(-(dx*u+dz*v)/max(.01,u*u+v*v),0,1.07)
     if((dx+t*u)**2+(dz+t*v)**2<.569**2)return true
   }
   return false
 }
 function giveRoom(f,t,track,i){
   const o=f.o
   if(f.dt>.33)f.dodge=null
   if(o.crosswalk||o.station||o.passSite||o.enclosed||o.role||o.rest||o.shop||o.seat||
      o.fare||o.courier||o.taxiArrival||o.boarding||o.shoulderHit||o.fall||o.lead||o.roller||
      o.stairs?.amount||o.shopFade<.62||!(o.pace>.65)){f.dodge=null;return}
   if(track)foresee(f,t,wheels)
   const q=f.dodge
   if(!q)return
   const age=t-q.start,tail=t-q.at
   if(tail>2.04){f.dodge=null;return}
   const face=smooth(0,.164,age)*smooth(.73,.102,tail)
   q.look=q.focus*face;q.turn=q.angle*q.look*.73*smooth(.03,.36,age)
   const blink=t-(q.blinkAt??-1e6)
   q.blink=q.brace*smooth(0,.041,blink)*smooth(.137,.054,blink)
   q.duck+=(q.brace*.68*face*smooth(.39,.04,tail)-q.duck)*min(1,f.dt*15.2)
   q.arm+=(q.brace*.59*face*smooth(.47,.07,tail)-q.arm)*min(1,f.dt*9)
   if(!q.room)return
   const nx=q.stepSide*f.dz/o.pace,nz=-q.stepSide*f.dx/o.pace
   // Check the advancing edge far enough ahead to unwind the sidestep
   // before walking past a sign, a rack, a recessed door or the curb.
   const x=f.u+nx*q.room,z=f.v+nz*q.room
   if(!q.stopped&&(!track||f.n||tail<.48&&shared(f,i,x,z)))q.stopped=true
   if(!q.stopped&&tail<.48&&t>=q.probe){
     q.probe=t+.174/o.pace
     if(!stepRoom(o,x+f.dx*q.preview,z+f.dz*q.preview,nx,nz))q.stopped=true
   }
   const existing=nx*f.tx+nz*f.tz
   if(existing<-.018||f.n){q.plant=q.shift;return}
   const reach=q.stopped?0:q.want
   const step=reach*smooth(.028,.52,age)*smooth(.994,.086,tail)
   const target=q.stepSide*reach*smooth(.028,.52,age+.255)*smooth(.994,.086,tail+.255)
   q.plant=q.shift+clamp(target-q.shift,-.165,.165)
   if(step>existing){f.tx+=nx*(step-existing);f.tz+=nz*(step-existing)}
 }
 // A stationary car has a footprint even when its doors are shut. Bend
 // the measured centreline before sorting the shoulder records. Nearby
 // walkers, both the renderer and the actual bumper now see the same path.
 const bodies=new Array(9),footprint={}
 let still=null,tests=0,count=0,downAt=0
 function keepBody(b){
   if(count===bodies.length)return false
   for(let i=0;i<count;i++)if(bodies[i]===b)return
   bodies[count++]=b
 }
 function staticFrame(){
   const v=k.playerCar||k.parkedCar
   still=v?.active&&abs(v.speed||0)<.39&&(v.parked||abs(v.drift||0)<.37&&abs(v.spin||0)<.17)?v:null
   tests=16
   const old=count
   count=0
   if(still)keepBody(still)
   const f=k.world?.motion?.f
   if(f?.hasDowned){
     // Fixed-size local shortlist. Query only settled shells and benches.
     // The follow camera may be several metres behind the driver.
     f.nearDowned(eye.x,eye.z,8,keepBody)
     if(v?.active&&(abs(v.x-eye.x)>1||abs(v.z-eye.z)>1))f.nearDowned(v.x,v.z,8,keepBody)
     const e=k.camera?.matrixWorld?.elements
     if(e)f.nearDowned(eye.x-8*e[8],eye.z-8*e[10],8,keepBody)
     downAt=f.downedEpoch
   }
   for(let j=count;j<old;j++)bodies[j]=null
 }
 function insideBody(b,x,z,pad=.324){
   const u=x-b.x,v=z-b.z
   return abs(u*b.fx+v*b.fz)<(b.halfLength??2.43)+pad&&
          abs(u*b.fz-v*b.fx)<(b.halfWidth??.965)+pad
 }
 function sameLevel(o,b,x,z){
   return abs(b.y-(k.height?.(x,z)||0)-(o.platform||0))<.91
 }
 function bodyBlocks(o,x,z){
   for(let i=0;i<count;i++){
     const b=bodies[i]
     if(abs(x-b.x)<3.2&&abs(z-b.z)<3.2&&insideBody(b,x,z)&&sameLevel(o,b,x,z))return true
   }
   return false
 }
 function projectBody(o,u,v,b){
   const dx=o.x-b.x,dz=o.z-b.z
   if(abs(dx)>13.53||abs(dz)>13.53)return false
   const a=abs(u*b.fx+v*b.fz),c=abs(u*b.fz-v*b.fx)
   const L=b.halfLength??2.43,W=b.halfWidth??.965,margin=.35*(a+c)
   const along=-dx*u-dz*v,across=-dx*v+dz*u
   const reach=a*L+c*W+margin+.05,width=c*L+a*W+margin+.10
   if(abs(across)>width+3.31||along>reach+10.8||along< -reach-9.61||!sameLevel(o,b,o.x,o.z))return false
   const p=footprint
   p.entry=along-reach;p.exit=along+reach;p.plus=across+width;p.minus=across-width
   return true
 }
 // Inspect the arc, including its ingress and return, not just the
 // space beside the car. Carry unfinished checks to the following tick.
 function opening(q,o,u,v,nx,nz,shift,near,far){
   const span=abs(shift),side=Math.sign(shift)
   if(span>3.28)return false
   const a=1.41+2.91*span,end=-.56-2.75*span
   const travel=u*o.x+v*o.z
   if(!q.scan)q.scan=travel+max(0,near-a)
   for(;q.scan<=travel+far-end;q.scan+=.459){
     if(tests<=0)return
     const t=q.scan-travel
     if(t<0)continue
     const d=shift*smooth(a,.33,near-t)*smooth(end,-.18,far-t)
     if(abs(d)<.044)continue
     --tests
     if(!stepRoom(o,o.x+u*t+nx*d,o.z+v*t+nz*d,nx*side,nz*side))return false
   }
   return true
 }
 function aroundBody(f,t){
   const o=f.o
   if(o.crosswalk||o.station||o.passSite||o.enclosed||o.role||o.rest||o.seat||o.fare||
      o.courier||o.taxiArrival||o.boarding||o.fall||o.lead||o.roller||o.stairs?.amount||
      o.shop||o.shopFade<.62||!Number.isFinite(o.pace))return
   const u=sin(o.dir),v=cos(o.dir),nx=v,nz=-u
   const dt=f.dt>.33?0:f.dt
   let q=f.detour,goal=0,target=0,gap=Infinity
   let body,entry=Infinity,exit,plus,minus
   for(let i=0;i<count;i++){
     const b=bodies[i]
     if(!projectBody(o,u,v,b))continue
     const p=footprint,depth=min(p.plus,-p.minus)
     // If the shorter side is the road, allow enough lead and exit
     // distance to reach the longer clear side without stopping.
     const either=max(p.plus,-p.minus),reach=either<=3.28?either:depth
     if(depth<=.018||p.entry>=1.41+2.91*reach||p.exit<=-.56-2.75*reach)continue
     if(body&&p.entry>=entry)continue
     body=b;entry=p.entry;exit=p.exit;plus=p.plus;minus=p.minus
   }
   if(body){
       // The passenger door and the tipped basket beside the bumper can
       // share a silhouette. Solve a single pass around the outside.
       const door=still?.guardDoor
       for(let i=0;i<count+(door?1:0);i++){
         const b=i===count?door:bodies[i]
         if(b===body||!projectBody(o,u,v,b))continue
         const p=footprint
         if(p.entry>exit+.76||p.exit<entry-.76||p.plus<minus-.22||p.minus>plus+.22)continue
         entry=min(entry,p.entry);exit=max(exit,p.exit);plus=max(plus,p.plus);minus=min(minus,p.minus)
       }
       if(!q)q=f.detour={shift:0,lean:0,room:1,left:{},right:{},duck:0,arm:0,blink:0}
       if(q.body!==body||q.epoch!==downAt||q.open!==!!door||f.dt>.33||t>=q.survey||q.u*u+q.v*v<.928){
         const centre=-(plus+minus)*.5
         const side=abs(q.shift)>.13?Math.sign(q.shift):abs(centre)<.074?(o.id&1?1:-1):Math.sign(centre)
         q.u=u;q.v=v;q.body=body;q.open=!!door;q.epoch=downAt
         q.next=side;q.other=abs(q.shift)<.17?-side:0;q.scan=0;q.survey=t+2
       }
       if(q.next){
         const ok=opening(q,o,u,v,nx,nz,q.next>0?plus:minus,entry,exit)
         if(ok!=null){
           q.path=ok?q.next:0;q.next=ok?0:q.other;q.other=0;q.scan=0
           q.survey=t+(ok?3.7:.84)
         }
       }
       if(q.path){
         const offset=q.path>0?plus:minus,span=abs(offset)
         const a=1.41+2.91*span,end=-.56-2.75*span
         goal=offset*smooth(a,.33,entry)*smooth(end,-.18,exit)
         target=offset*smooth(a,.33,entry-o.pace*.23)*smooth(end,-.18,exit-o.pace*.23)
       }else if(exit>0)goal=target=q.shift
       q.last=t
   }
   if(!q)return
   const previous=q.shift,speed=min(.763,.615*o.pace/(o.stride||1.24))
   let next=previous+clamp(goal-previous,-speed*dt,speed*dt)
   if(abs(next)<.001)next=0
   const x=o.x+nx*next,z=o.z+nz*next
   if(next&&!stepRoom(o,x,z,nx*Math.sign(next),nz*Math.sign(next))){
     // A stale forecast must never steer through a wall, road or post.
     next=previous
     q.path=q.next=0;q.survey=t+.47
   }
   o.x+=nx*next;o.z+=nz*next
   if(count){
     for(let j=0;j<count;j++)gap=min(gap,crew.doorRoom?.(o,bodies[j])??Infinity)
     if(gap>0&&gap<1.29){
       f.stopRoom=gap
       if(!o.lane)crew.holdPavement?.(o,gap)
     }
   }
   if(dt>0)q.lean+=((next-previous)/dt-q.lean)*min(1,dt*12)
   q.shift=next
   q.plant=next+clamp(target-next,-.161,.161)
   q.side=-(q.path||Math.sign(next)||1)
   q.angle=q.side*.635;q.look=.39*smooth(0,.18,abs(next))*smooth(.69,.19,t-q.last)
   q.turn=q.angle*q.look*.57
   if(!next&&goal===0&&t-q.last>.84){q.body=null;f.detour=null}
 }
 const remote=[]
 function passing(t){
   nearby.length=0
   // The wide two-part West Street crossings fan onto opposite walks.
   // Their approaches can be visible a long way along the bikeway.
   const reach=lines.some(r=>r.west||r.priority)?(eco?64:92):44
   // A long skewed crossing can end beyond the usual passing radius.
   // Include those actors and just their immediate neighbours instead of
   // expanding the sorting and collision pass across an entire block.
   remote.length=0
   for(let j=0;j<active.length;j++){
     const o=active[j]
     if(o.crosswalk&&(abs(o.x-eye.x)>reach-4||abs(o.z-eye.z)>reach-4))remote.push(o)
   }
   for(let j=0;j<active.length;j++){
     const o=active[j]
     if(o.crosswalk||abs(o.x-eye.x)<reach&&abs(o.z-eye.z)<reach)prepareWalker(o,t)
     else for(let i=0;i<remote.length;i++){
       const q=remote[i]
       if(abs(q.x-o.x)<5.3&&abs(q.z-o.z)<5.3){prepareWalker(o,t);break}
     }
   }
   const pilot=k.sohoPaths&&lines.some(r=>r.pilot)
   if(pilot){
     for(const o of crew.people){
       if(o.nominalX==null||o.shopFade===0||abs(o.nominalX-eye.x)>43||abs(o.nominalZ-eye.z)>43)continue
       o.x=o.nominalX;o.z=o.nominalZ;prepareWalker(o,t)
     }
   }
   nearby.sort(byX)
   for(let i=0;i<nearby.length;i++){
     const a=nearby[i]
     for(let j=i+1;j<nearby.length&&nearby[j].u<a.u+3.55;j++)passBy(a,nearby[j])
   }
   const track=trackWheels(t)
   for(let i=0;i<nearby.length;i++){
     const f=nearby[i]
     if(f.dodge||track&&abs(f.u-wheels.x)<=wheels.range&&abs(f.v-wheels.z)<=wheels.range)giveRoom(f,t,track,i)
     const x=f.x,z=f.z
     resolve(f)
     const q=f.dodge
     if(q?.room&&f.dt>0){
       const pace=f.o.pace
       const rate=((f.x-x)*f.dz-(f.z-z)*f.dx)/(pace*f.dt)
       q.shift=(f.x*f.dz-f.z*f.dx)/pace
       q.lean+=(clamp(rate,-.78,.78)-q.lean)*min(1,f.dt*12)
     }
     // Share only the planted-foot pose. The moving wheel solver never
     // consumes a parked detour as a predicted near miss.
     if(!q&&f.detour)f.dodge=f.detour
   }
   if(lines.length){
     const rounds=reach>44?2:1
     for(let step=0;step<rounds;step++)for(let i=0;i<nearby.length;i++){
       const a=nearby[i]
       // Compare the compact path records before touching the full actor.
       // Both sides can offset by sqrt(1.068) m, and luggage by at most
       // sqrt(3.81) m combined. Retain a small margin around their sum.
       for(let j=i+1;j<nearby.length&&nearby[j].u<a.u+2.63;j++){
         if(abs(a.v-nearby[j].v)<4.1)clearShoulders(a,nearby[j])
       }
     }
   }
   if(pilot)for(const {o} of nearby){
     if(!o.passing||!o.lane&&!o.p?.r?.pilot)continue
     const y=k.sohoPaths.surface(o.x,o.z)
     if(abs(y)<.176)o.platform=y
   }
 }
 // Reserve the painted approaches before placing any sidewalk groups.
 // Otherwise a group first appears in an empty crossing and vanishes
 // at the next attendance refresh as the stripe comes online.
 function prepare(t){
   if(!k.world?.live||!k.world.measure)return false
   if(k.flying&&eye.y-k.height(eye.x,eye.z)>range){
     if(lines.length)destroy()
     return false
   }
   if(t>=next||t<next-1||(eye.x-cx)**2+(eye.z-cz)**2>36)refresh(t)
   return true
 }
 function collect(t,offer,far,ordinary,ready=prepare(t)){
   if(!ready)return false
   staticFrame()
   if(lines.length)bikeApproach()
   const dt=last<0?0:clamp(t-last,0,.107);last=t
   active.length=0;stats.count=stats.onRoad=stats.moving=stats.waiting=0
   for(let i=0;i<lines.length;i++){
     const lanes=lines[i].lanes
     for(let j=0;j<lanes.length;j++)stats.count+=lanes[j].actors.length
   }
   for(let i=0;i<ordinary.length;i++)active.push(ordinary[i])
   for(let i=0;i<lines.length;i++){
     const r=lines[i]
     plan(r,t,dt)
     for(let j=0;j<r.lanes.length;j++){
       const actors=r.lanes[j].actors
       for(let a=0;a<actors.length;a++)active.push(actors[a])
     }
   }
   passing(t)
   for(let i=0;i<active.length;i++)offer(active[i])
   return true
 }
 function destroy(){
   for(const r of lines)if(r.drive)r.drive.active=false
   next=last=-1;remote.length=nearby.length=0;lines.length=active.length=corners.length=posts.length=near.length=0;seen.clear()
   stats.stripes=stats.lanes=stats.count=stats.waiting=stats.moving=stats.onRoad=0
 }
 return {collect,limit,occupied,destroy,stats,lines,concourse,prepare}
}
window.CityCrosswalks=CityCrosswalks
})()

