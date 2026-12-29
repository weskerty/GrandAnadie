'use strict'
// Tile-local paths reuse the SoHo wardrobe, gait, material, visibility
// budget, lights, and instanced poses. One entry per path, not per tile.
window.CityWalkers=function CityWalkers(k){
 const {min,max,round,floor,sin,cos,atan2,hypot,abs,PI}=Math
 const paths=new Map(),owners=new Map(),eye=k.eye
 const stats={paths:0,pieces:0,near:0,actors:0}
 // Walking, bench selection and crossing plans all need the same nearby
 // routes. Cache a conservative, direction-independent square in Map order
 // so that a camera turn never drops a candidate or changes solver priority.
 // A tile insertion or eviction invalidates it even with a stationary eye.
 const local=[]
 let localX=Infinity,localZ=Infinity,localRange=0
 function candidates(far){
   const {x,z}=eye
   if(abs(x-localX)>28||abs(z-localZ)>28||far>localRange){
     localX=x;localZ=z;localRange=max(k.eco?84:124,far)
     const reach=localRange+29
     local.length=0
     for(const r of paths.values()){
       if(x+reach<r.left||x-reach>r.right||z+reach<r.top||z-reach>r.bottom)continue
       local.push(r)
     }
     stats.candidates=local.length
   }
   return local
 }
 paths.candidates=candidates
 paths.replaced=replaced
 if(!k.walkers)window.parts.walkers(k)
 const crew=k.walkers
 const props=window.CityWalkerProps?.(k,crew,stats)
 // Blocks flanking Greene have more window-shopping and commuters.
 // Leave a wider interval on the side streets and outer connections.
 function streetCrowd(i,j){
   if(i===undefined)return .833
   return i===1||i===2?j===1?.418:j===0?.536:.639:j===1?.61:.731
 }
 crew.streetCrowd=streetCrowd
 function rise(x){
   return x<=0?0:x>=1?1:x*x*(3-2*x)
 }
 // A sound alone can turn a nearby head. A closing path on paving
 // can prompt an earlier step in the separate shoulder pass.
 function bellGlance(o,time,gaze=0){
   const bike=k.bikeRide?.riding&&k.bikeRide.bike
   const bell=bike?.bellAge>=0&&bike.bellAge<1.574
   const source=bell?bike:k.streetHorn
   if(!source)return 0
   const age=bell?source.bellAge:(k.time?.value??time)-source.at
   if(!(age>.071&&age<1.574)||o.enclosed||o.fare||o.voyage||o.seat||
      o.role&&o.role!=='view'&&o.role!=='browse')return 0
   const x=source.x-o.x,z=source.z-o.z,d2=x*x+z*z
   if(d2>90||d2<.021||abs(o.ground-(bell?source.high:source.y))>1.72)return 0
   const bits=o.look??o.id
   if(!bell&&(bits&3)===1)return 0
   const since=age-.079-(bits&15)*.0108
   let weight=rise(since*5.14)*rise((1.053+((bits>>>4)&15)*.017-since)*2.67)
   if(!weight)return 0
   if(bell){
     const dx=sin(source.yaw),dz=-cos(source.yaw)
     const ahead=-x*dx-z*dz,across=abs(x*dz-z*dx)
     weight*=rise((ahead+1.491)*.688)*rise((2.194+.137*ahead-across)*.953)
   }else weight*=.61
   const d=Math.sqrt(d2)
   weight*=rise((9.457-d)*.323)*rise(d*1.53)
   if(!weight)return 0
   const dx=sin(o.dir),dz=cos(o.dir)
   const side=x*dz-z*dx,ahead=x*dx+z*dz
   const toward=max(-.795,min(.795,atan2(side,max(.146,ahead))))
   // A sound directly behind a walker prompts a check over one shoulder.
   // Keep that shoulder stable as the cyclist draws alongside.
   const rear=rise((-ahead/d-.871)*10.9)
   const target=toward+((bits&16?-.72:.72)-toward)*rear
   return max(-.75,min(.75,(target-gaze-(o.glance||0))*weight))
 }
 crew.bellGlance=bellGlance
 // Read impact points once. Keep a fixed source even while a car scrapes
 // past the contact. No fresh traffic queries or changes to the path solver.
 let driverHit,chainHit,roadHit,incident,timeSeen=0
 const witnesses=new WeakMap(),signal={}
 function hear(e,t){
   if(!e||e.age>.223||e.kind==='kerb')return
   const speed=e.normalSpeed??e.speed
   if(!(speed>2.65)||!Number.isFinite(e.x+e.z+e.y+speed))return
   if((e.x-eye.x)**2+(e.z-eye.z)**2>44*44)return
   // A row of parked cars reacting to one shove makes one startle.
   if(incident&&t-incident.at<.82&&(t-incident.at>.105||speed<incident.speed+2.45))return
   incident={x:e.x,y:e.y,z:e.z,at:t-(e.age||0),speed,
     force:rise((speed-4.32)/7.21),notice:rise((speed-2.65)/3.49)}
 }
 function listen(t){
   if(incident&&(t<timeSeen||t-incident.at>2.32))incident=null
   timeSeen=t
   const car=k.playerCar?.active?k.playerCar:null
   const player=car?.impact,other=k.world?.motion?.v?.collisionHistory?.[0],body=car?.roadHits?.[0]
   if(player!==driverHit)hear(driverHit=player,t)
   if(other!==chainHit)hear(chainHit=other,t)
   if(body!==roadHit)hear(roadHit=body,t)
   crew.impactGlance=incident?witness:null
 }
 function witness(o,ux,uz){
   if(!incident||o.shoulderHit||o.fall||o.fare||o.taxiArrival||o.courier||o.boarding||
      o.enclosed||o.seat||o.parkWork||o.station||o.voyage||o.meal||o.load||o.tray||
      o.pier||o.bike||o.athlete||o.roller||o.lead||o.volley||o.meadow||o.shop||
      o.stairs?.amount||o.shopFade<.45||o.role&&o.role!=='view'&&o.role!=='browse')return
   let q=witnesses.get(o)
   if(!q||q.event!==incident&&timeSeen-q.event.at>q.end){
      const e=incident,age=timeSeen-e.at
      if(age>.47||abs(e.y-o.ground)>1.84)return
      const x=e.x-o.x,z=e.z-o.z,radius=7.15+10.41*e.force
      if(x*x+z*z>=radius*radius)return
      const d=hypot(x,z),bits=hash(o.id^Math.floor(e.x*13+e.z*7))
      const near=rise((radius-d)/(.48*radius))
      if(near<.043||d>4.73&&(bits&7)===1)return
      const lag=.074+(bits&31)*.0052+.007*d,side=x*uz-z*ux
      q={event:e,lag,end:lag+1.01+((bits>>>5)&31)*.023,
        side:abs(side)>.18?Math.sign(side):bits&1024?1:-1,
        attention:near*e.notice*(.71+((bits>>>11)&15)*.019),
        force:near*e.force*rise((9.61-d)/6.53)*(.72+((bits>>>15)&15)*.018)}
      witnesses.set(o,q)
   }
   const t=timeSeen-q.event.at-q.lag,tail=q.end-q.lag-t
   if(t<=0||tail<=0)return
   const x=q.event.x-o.x,z=q.event.z-o.z,front=x*ux+z*uz,side=x*uz-z*ux
   const angle=front<0?q.side*1.13:max(-1.13,min(1.13,atan2(side,max(.14,front))))
   const look=q.attention*rise((t-.038)*5.25)*rise(tail*2.34)
   // The near arm catches up after the blink. The shoulders turn later
   // than the eyes, then settle while the witness is still looking.
   signal.side=q.side;signal.angle=angle;signal.look=look
   signal.blink=q.force*rise(t*32)*rise((.102-t)*18)
   signal.duck=q.force*rise(t*12.1)*rise((.443-t)*3.59)
   signal.arm=q.force*rise((t-.018)*6.14)*rise((.64-t)*2.26)
   signal.turn=angle*look*rise((t-.111)*4.74)*rise((tail-.14)*2.63)
   return signal
 }
 const seating=window.CitySeating?.(k,crew,paths)
 const crossings=k.crossings=window.CityCrosswalks?.(k,crew,paths,replaced),ordinary=[]
 // Window displays are streamed in their own order. Query the entire
 // swept aisle, even when there is no shopper beside this window now.
 // Keep this shortlist independent of the camera's walking candidates.
 const shopAisles=[],districtCells=new Map()
 let shopX=Infinity,shopZ=0,districtLanes
 function closeToLeg(x,z,l,len,r){
   const u=x-l.x,v=z-l.z,d=min(len,max(0,u*l.dx+v*l.dz))
   return (u-l.dx*d)**2+(v-l.dz*d)**2<r*r
 }
 function streetRoom(x,z,r=.45){
   if(abs(shopX-x)>24||abs(shopZ-z)>24){
     shopX=x;shopZ=z;shopAisles.length=0
     for(const p of paths.values()){
       if(p.enclosed||p.left>x+32||p.right<x-32||p.top>z+32||p.bottom<z-32)continue
       for(const section of p.parts)for(const l of section.legs){
         const len=(l.end-l.s)*l.f
         if(closeToLeg(x,z,l,len,42))shopAisles.push(l,p)
       }
     }
   }
   for(let i=0;i<shopAisles.length;i+=2){
     const l=shopAisles[i],p=shopAisles[i+1]
     const sweep=p.passageRoom||((p.lane??.388)+(p.spread||0))
     if(closeToLeg(x,z,l,(l.end-l.s)*l.f,r+sweep+.381)&&
        (p.site||p.id>=1000000||!replaced(x,z)))return false
   }
   if(seating?.standing)for(const q of seating.standing)
     if((x-q.x)**2+(z-q.z)**2<(r+.42)**2)return false
   if(crossings?.lines)for(const line of crossings.lines){
     if(abs(x-line.x)>54+r||abs(z-line.z)>54+r)continue
     for(const lane of line.lanes){
       const pts=lane.pts
       for(let i=1;i<pts.length;i++)
         if(closeToLeg(x,z,pts[i-1],pts[i].d-pts[i-1].d,r+.428))return false
     }
   }
   // The separate circuits around SoHo have finely sampled nodes and
   // become available only after the district has actually been visited.
   if(abs(x)<420&&z> -690&&z<435&&crew.lanes?.length){
     if(districtLanes!==crew.lanes){
       districtLanes=crew.lanes;districtCells.clear()
       for(const lane of districtLanes)for(const q of lane.nodes){
         const cell=floor(q.x/8)*1024+floor(q.z/8)
         let bin=districtCells.get(cell)
         if(!bin)districtCells.set(cell,bin=[])
         bin.push(q)
       }
     }
     const reach=r+.474
     for(let i=floor((x-reach)/8);i<=floor((x+reach)/8);i++)
       for(let j=floor((z-reach)/8);j<=floor((z+reach)/8);j++){
         const bin=districtCells.get(i*1024+j)
         if(bin)for(const q of bin)if((x-q.x)**2+(z-q.z)**2<reach*reach)return false
       }
   }
   return true
 }
 const unit=(x,m)=>x-floor(x/m)*m
 const hash=v=>{
   v=Math.imul(v^(v>>>16),0x7feb352d)
   v=Math.imul(v^(v>>>15),0x846ca68b)
   return (v^(v>>>16))>>>0
 }
 // Fictional turnout by local hour. Keep a route's clock, appearance and
 // passing order intact as daylight or rain changes. Friends share one
 // threshold. Complete each fade in real time, even if the hour is held.
 const hours=[0,3,5.4,8.5,11,14,17.5,19.2,21,23,24]
 const schedules={
   street:[.43,.23,.42,1,.97,1,1,.89,.72,.52,.43],
   park:  [.14,.08,.28,.77,.94,1,1,.83,.47,.22,.14],
   shop:  [.24,.11,.15,.56,.95,1,1,.96,.79,.46,.24],
   lights:[.82,.34,.24,.52,.85,1,1,1,1,.97,.82],
   dining:[.36,.07,.13,.54,.88,1,1,1,.94,.66,.36],
   bar:   [.89,.29,.05,.06,.17,.33,.61,.89,1,1,.89],
   station:[.217,.047,.36,1,.738,.806,1,.928,.625,.33,.217],
   landing:[.062,0,.291,1,.886,1,1,.934,.618,.208,.062]
 }
 const profiles=Object.keys(schedules),rainLoss={street:.21,park:.67,shop:.26,lights:.18,dining:.66,bar:.33,station:0,landing:.08}
 const smooth=x=>x*x*(3-2*x)
 const outdoors=paths.outdoors={hour:-1,rain:0,clock:-1,step:1,
   fade(rate,ticket,actor){
     const goal=rate>=ticket?1:0,last=actor?.shopFade
     if(last==null||last===goal||this.step>=1)return goal
     return goal?min(1,last+this.step):max(0,last-this.step)
   }}
 function attendance(time){
   const dt=time-outdoors.clock
   outdoors.clock=time;outdoors.step=dt>0?min(1,dt*4.74):1
   const a=k.atmosphere,hour=unit(a?.hour??14.5,24),rain=min(1,max(0,a?.rain||0))
   if(hour===outdoors.hour&&rain===outdoors.rain)return
   outdoors.hour=hour;outdoors.rain=rain
   let j=1
   while(hours[j]<hour)j++
   const weight=smooth((hour-hours[j-1])/(hours[j]-hours[j-1]))
   for(const name of profiles){
     const q=schedules[name]
     outdoors[name]=(q[j-1]+(q[j]-q[j-1])*weight)*(1-rain*rainLoss[name])
   }
 }
 // Let the rig own the gesture. The shaft starts at its solved palm,
 // including during a turn or sidestep. Restore carried items after rain.
 function rainGear(o,rain){
   if(!rain&&!o.wet&&!o.umbrella)return
   o.wet=rain
   const handsFree=!(o.company||o.seat||o.role||o.enclosed||o.fare||o.roller||o.lead||o.track||
     o.type===1||o.type===6||o.type===7)
   const open=handsFree&&rain>.083+(o.cover?.584:.871)*((hash(o.id+1179)>>>8)/16777216)
   if(open===!!o.umbrella)return
   if(open){o.dryCarry=o.putAway;o.putAway=true}
   else o.putAway=o.dryCarry
   o.umbrella=open;o.rainLift=0
 }
 // One shared, double-sided canopy. Eight tailored panels bow between
 // their ribs. The ferrule, runners, crook and frame share the same draw.
 let umbrellas=null,sohoRain=0,sohoRate=-1,sohoPeople=null,sohoFade=false
 function umbrellaBatch(){
   const T=k.T,cap=k.eco?102:185
   const vertices=[],colors=[],panels=[],indices=[]
   function point(x,y,z,tone,r=-1,rib=0){
     colors.push(tone,tone,tone)
     panels.push(r,rib)
     return vertices.push(x,y,z)/3-1
   }
   function strut(a,b,r,tone=.058,n=4,cap=false){
     const axis=new T.Vector3().subVectors(b,a).normalize()
     const u=new T.Vector3(abs(axis.x)<.8?1:0,0,abs(axis.x)<.8?0:1).cross(axis).normalize()
     const v=axis.clone().cross(u),start=vertices.length/3
     for(let i=0;i<n;i++){
       const t=2*PI*i/n,c=cos(t)*r,s=sin(t)*r
       const x=c*u.x+s*v.x,y=c*u.y+s*v.y,z=c*u.z+s*v.z
       point(a.x+x,a.y+y,a.z+z,tone)
       point(b.x+x,b.y+y,b.z+z,tone)
       const p=start+i*2,q=start+((i+1)%n)*2
       indices.push(p,q,p+1,q,q+1,p+1)
     }
     if(cap)for(let i=1;i<n-1;i++)indices.push(start+1,start+i*2+1,start+i*2+3)
   }
   const V=(x,y,z)=>new T.Vector3(x,y,z)
   const steps=24,hub=point(0,0,0,.94,0,0)
   for(const [j,r] of [.34,.662,.886,.978,1].entries())for(let i=0;i<steps;i++){
     const a=2*PI*i/steps,dip=i%3?1:0
     const reach=r*(.602-.022*dip*r*r),drop=.268*r*r-.014*dip*r
     const p=point(cos(a)*reach,-drop,sin(a)*reach,(j===4?.80:.998)*(dip?1:.858),r,dip)
     const q=i===steps-1?p-i:p+1
     if(j)indices.push(p-steps,q-steps,p,p,q-steps,q)
     else indices.push(hub,q,p)
   }
   for(let i=0;i<8;i++){
     const a=i*PI/4
     const rib=r=>V(.604*r*cos(a),-.268*r*r-.008,.604*r*sin(a))
     let last=rib(0)
     for(const t of [.34,.662,.886,1.012]){
       const end=rib(t)
       strut(last,end,.0042);last=end
     }
     strut(V(0,-.284,0),rib(.54),.0037)
     strut(rib(.995),rib(1.018),.0067,.136,4,true)
   }
   strut(V(0,-1.024,0),V(0,.047,0),.0084,.168,5,true)
   strut(V(0,-.286,0),V(0,-.22,0),.017,.033,5)
   strut(V(0,-1.024,0),V(0,-.834,0),.015,.021,5,true)
   for(let j=0;j<7;j++){
     const hook=i=>V(.043*(1-cos(PI*i/7)),-1.024-.043*sin(PI*i/7),0)
     strut(hook(j),hook(j+1),.014,.021,4,j===6)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(indices);g.computeVertexNormals()
   g.setAttribute('rainPanel',new T.Float32BufferAttribute(panels,2))
   const cut=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
   g.setAttribute('rainCut',cut)
   const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.485})
   m.name='Rain • nylon, binding and steel'
   m.onBeforeCompile=shader=>{
     const cloth='varying vec4 awPanel; varying vec2 awLocal;\n'
     shader.vertexShader=cloth+'attribute vec2 rainPanel;attribute vec3 rainCut;\n'+shader.vertexShader
       .replace('#include <color_vertex>',`#include <color_vertex>
         if(rainPanel.x<.0)vColor=color;`)
       .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
         if(position.y>-.32)objectNormal.y/=rainCut.y;`)
       .replace('#include <begin_vertex>',`#include <begin_vertex>
         if(position.y>-.32)transformed.y*=rainCut.y;
         awPanel=vec4(rainPanel,rainCut.xz);
         awLocal=position.xz;`)
     // The radial coordinate follows the cloth courses. A continuous
     // local weave across each top avoids a visible texture seam.
     shader.fragmentShader=cloth+shader.fragmentShader
       .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
         if(awPanel.z<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>awPanel.z)discard;`)
       .replace('#include <color_fragment>',`#include <color_fragment>
         float awRadius=awPanel.x,awTrim=awPanel.w;
         float awPixel=max(.00025,length(fwidth(awLocal)));
         float awRib=max(.001,fwidth(awPanel.y));
         if(awRadius>=.0){
           float rim=1.-awRadius;
           float hem=1.-smoothstep(.012-awPixel,.012+awPixel,rim);
           float seam=1.-smoothstep(.014-.55*awRib,.014+.55*awRib,awPanel.y);
           vec3 tape=mix(vec3(.765,.711,.588),vec3(.025,.031,.043),
              smoothstep(.085,.52,dot(diffuseColor.rgb,vec3(.28,.57,.15))));
           if(awTrim>4.5&&awTrim<6.5){
             float alternate=awLocal.x*awLocal.y*(awLocal.x*awLocal.x-awLocal.y*awLocal.y);
             float panel=smoothstep(-.0002,.0002,alternate);
             diffuseColor.rgb=mix(diffuseColor.rgb,tape,panel*(awTrim>5.5?.234:.074));
           }
           if(awTrim>6.5){
             vec2 d=abs(fract(awLocal*7.361+.5)-.5);
             float check=min(d.x,d.y),overlap=max(d.x,d.y);
             float line=1.-smoothstep(.008,.044+awPixel*3.,check);
             float broad=1.-smoothstep(.154,.179+awPixel*2.,check);
             float clear=1.-smoothstep(.009,.035,awPixel);
             diffuseColor.rgb*=1.-.29*broad*clear;
             diffuseColor.rgb=mix(diffuseColor.rgb,tape,(.294-.156*overlap)*line*clear);
           }
           if(awTrim>2.5){
             float binding=awTrim<4.5?.81:.53;
             if(awTrim>3.5&&awTrim<4.5){
               float stripe=abs(abs(rim-.073)-.018);
               hem=max(hem,1.-smoothstep(.004-awPixel,.004+awPixel,stripe));
             }
             diffuseColor.rgb=mix(diffuseColor.rgb,tape,hem*binding*(1.-smoothstep(.011,.043,awPixel)));
           }else diffuseColor.rgb*=1.-.56*hem;
           diffuseColor.rgb*=1.-.37*seam*min(1.,awRadius*8.);
         }`)
       .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
         roughnessFactor=awRadius<.0?.346:gl_FrontFacing?.392+.053*awPanel.y:.677;`)
       .replace('#include <opaque_fragment>',`
         #ifdef CITY_NIGHT
           float awDist=dot(vViewPosition,vViewPosition);
           if(nxRetail.y>.002&&awDist<841.){
             vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
             outgoingLight+=nightAir(at)*(diffuseColor.rgb+.029)*(.39-.305*smoothstep(160.,841.,awDist));
           }
         #endif
         #include <opaque_fragment>`)
     k.night?.bind?.(shader)
   }
   k.inMotion?.(m)
   const mesh=new T.InstancedMesh(g,m,cap)
   mesh.name='On foot • rain umbrellas'
   mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
   const palette=[0x242837,0x24252b,0x3c4050,0x27364e,0x302c30,0x4a5964,0xd1b9a0,0xad3138,
     0x162532,0x693240,0x335856,0x25222a,0x223551,0x4b3b54,0xcb8332,0x3c526c,
     0x294732,0x36546f,0x202322,0x762738,0x495356,0x425f82,0xaa9c89,0x2b2930].map(hex=>new T.Color(hex))
   const up=V(0,1,0),axis=V(),top=V(),q=new T.Quaternion(),scale=V(),matrix=new T.Matrix4()
   const rows=Array.from({length:cap},()=>({actor:null,x:0,z:0,c:0,s:0,height:0,span:0,
     reach:0,slideX:0,slideZ:0,lift:0}))
   const local=new Uint16Array(cap)
   let previous=0
   // Two open canopies can be much wider than the people carrying
   // them. Splay them apart and let the taller walker raise their hand
   // just before they pass. Compare resting heights so a raised hand
   // never changes which walker yields. No changes to the walking path.
   function passing(a,b){
     const x=a.x-b.x,z=a.z-b.z,d2=x*x+z*z
     if(d2>3.1||abs(a.height-b.height)>.47)return
     const radius=.595*(a.span+b.span)
     const d=Math.sqrt(d2),overlap=radius+.038-d
     if(overlap<-.296)return
     const higher=a.height>b.height||a.height===b.height&&a.actor.id>b.actor.id?a:b
     const weight=smooth(min(1,(overlap+.296)/.398))
     higher.lift=max(higher.lift,.115*weight)
     if(overlap<=0||d<.005)return
     const offset=min(.143,.51*overlap)/d
     a.slideX+=x*offset;a.slideZ+=z*offset
     b.slideX-=x*offset;b.slideZ-=z*offset
   }
   k.scene.add(mesh)
   return {
     draw(dt){
       let count=0,n=0
       const wind=k.weather?.velocity,wx=wind?.x||0,wz=wind?.y||0
       const blend=min(1,max(0,dt||0)*10.61)
       if(outdoors.rain>.08)for(let j=0;j<crew.stats.drawn&&count<cap;j++){
         const o=crew.active[j]
         if(!o.umbrella||o.fall||!Number.isFinite(o.umbrellaX+o.umbrellaY+o.umbrellaZ))continue
         // Keep the camera outside the canopy even if a pedestrian
         // passes close to it or the player backs into a queue.
         const near=smooth(max(0,min(1,((o.d??4)-1.271)/.363)))
         const a=(o.umbrellaAlpha??o.shopFade??1)*near*(o.rainClearance??1)
         if(a<=.006)continue
         const h=o.scale,c=cos(o.dir),s=sin(o.dir),r=rows[count]
         // Hash the complete identity. Greene Street circuit ids are
         // consecutive, while the tiled city already uses shuffled ids.
         const bits=hash(o.id+841)
         const step=o.rest?0:.013*sin(2*PI*(o.gait||0)+(o.delay||0))
         const side=-.1+.049*(bits&63)/63+step
         const reach=.067+.073*((bits>>>6)&63)/63-.47*step
         r.actor=o;r.c=c;r.s=s
         r.x=o.x+h*(reach*s+side*c-.019*wx)
         r.z=o.z+h*(reach*c-side*s-.019*wz)
         r.slideX=r.slideZ=r.lift=0
         r.span=h*(.831+.188*((bits>>>12)&63)/63)
         r.reach=h*(.899+.066*((bits>>>18)&63)/63)
         r.height=o.ground+h*1.235+r.reach
         if(o.d<32)local[n++]=count
         mesh.setColorAt(count,palette[(bits>>>20)%palette.length])
         cut.setXYZ(count++,a,.909+.198*((bits>>>24)&31)/31,bits>>>29)
       }
       for(let i=0;i<n;i++)for(let j=0;j<i;j++)passing(rows[local[i]],rows[local[j]])
       for(let i=0;i<count;i++){
         const r=rows[i],o=r.actor,h=o.scale,c=r.c,s=r.s
         const X=r.x+r.slideX-o.x,Z=r.z+r.slideZ-o.z
         // Preserve the shaft length. Keep the shaft clear of the
         // temple even at the strongest gust and full lateral tilt.
         const side=min(-.043*h,max(-.247*h,X*c-Z*s))
         const reach=min(.263*h,max(.032*h,X*s+Z*c))
         const x=o.x+reach*s+side*c,z=o.z+reach*c-side*s
         const dx=x-o.umbrellaX,dz=z-o.umbrellaZ
         const dy=Math.sqrt(max(.01,r.reach*r.reach-dx*dx-dz*dz))
         top.set(x,o.umbrellaY+dy,z)
         axis.set(dx,dy,dz)
         scale.set(r.span,r.reach/.922,r.span)
         q.setFromUnitVectors(up,axis.normalize())
         mesh.setMatrixAt(i,matrix.compose(top,q,scale))
         // The next pose solves the elbow from this small lift. The
         // current shaft always stays in the current closed hand.
         const prior=o.rainLift||0
         if(prior||r.lift)o.rainLift=prior+(r.lift-prior)*blend
       }
       for(let i=count;i<previous;i++)rows[i].actor=null
       previous=count
       mesh.count=stats.umbrellas=count;mesh.visible=count>0
       if(count)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=cut.needsUpdate=true
     },
     dispose(){mesh.removeFromParent();mesh.dispose();g.dispose();m.dispose()}
   }
 }
 // Public sidewalk circuits carrying the two sides of the Fifth Avenue
 // shopping district (59th down through 47th) and the Broadway storefronts
 // between Madison Square and Union Square.
 const upperFifth=new Set([32213,17843,15688,15843,15558,15693,15423,15578,15333,
   15443,15233,15344,11983,15244,11913,2448,11798,2438,11708,2443,11688,11623,11758,15093])
 const lowerBroadway=new Set([12677,29242,12666,10886,10907,29217,10847,10777,
   10737,10627,10582,10586,10417,10432])
 function route(id,L){
   const density=id%5,seed=hash(id+3924577),rand=k.rng(seed)
   // Same pedestrian identities and clock if a chunk is evicted and reloaded.
   const inPlaza=id>=1000004&&id<=1000029&&id%5===4
   const retail=upperFifth.has(id),broadway=lowerBroadway.has(id)
   // The last digit carries the survey's five street classes. Tighten
   // intervals along commercial streets. Broadway's busiest approaches
   // keep their existing capacity for turning and crossing traffic.
   // The shorter walks wrap Christopher Street. Keep longer intervals
   // along the full blocks by the Apollo and Radio City.
   const clubs=id===12256?8.637:id===12251?12.791:id===24541?18.817:id===24481?20.527:id===2388?13.991:0
   const theatre=id===1054?4.41:id===1049?5.981:id===11669?7.16:id===2044?8.71:clubs
   const fifth=id===33183?10.611:id===8893?11.038:id===29283?6.531:id===29298?8.914:id===29248?9.26:0
   const mulberry=id===6746?8.97:id===6801?10.233:0
   const shops=id===10432?7.29:retail?8.29+(seed%27)*.097:broadway?10.41+(seed%27)*.117:0
   const spacing=(theatre||fifth||mulberry||shops||(inPlaza?4.62:id>=1000000?10.6:[63,31,23.8,18.82,15][density]))*(k.eco?1.52:1)
   const closed=L>0,total=abs(L)
   const count=max(1,round(total*(closed?.1:.2)/spacing))
   const streams=closed?2:1,length=total*(closed?1:2)
   const r={id,total,length,seed,count,closed,streams,gap:length/count,
     left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity,
     speed:[12.25+rand()*3.32,12.25+rand()*3.32],pieces:new Map(),ends:new Map(),parts:[],actors:[],solo:null,
     // The same route layout is read by every moving actor.
     ordered:false,site:undefined,grade:undefined,hint:undefined,lane:undefined,drift:.026,
     platform:undefined,spread:0,phaseRange:undefined,promenade:0,wien:false,plaza:false,plazaIndex:undefined,
     clothes:null,visit:null,enclosed:false,trading:false,pierShow:false,riverWalk:false,
     trackFloor:null,customStaff:false,flow:inPlaza||theatre?'lights':id<1000000?'street':null}
   if(theatre)r.clothes=[0,5,8,4,2,3,5,1,3,8,0,4,5,2,8,0]
   if(mulberry){r.lane=id===6746?.277:.321;r.flow='dining'}
   if(shops)r.flow='shop'
   if(id===10432)r.lane=.309
   paths.set(id,r)
   return r
 }
 // Each section stores decimetres from the first vertex of its entire walk.
 // Samples within 1.36 m of a bend blend headings on either side of the
 // turn, including at tile seams when the neighbour is in streaming range.
 function piece(rec){
   // Mulberry's dining terraces include tables and pavement signs.
   // Leave them the inner strip and continue both streams along the
   // curb. The west walk has one shared seam at 107.8 m.
   if(rec[2]===6746&&rec[0]===467.8&&rec[1]===20.1&&rec[3]===0&&rec[4]===-490){
     rec=rec.slice(0,5)
     rec.push(198,930,140,727,106,610,61,443,15,283,-6,200,-63,-1,-103,-145,-107,-164,-104,-174,-97,-183,-79,-193,-48,-197,-2,-199)
     rec[4]=-1254
   }
   if(rec[2]===6801&&rec[4]===-2147){
     if(rec[0]===436.4&&rec[1]===38.7&&rec[3]===0){
       rec=rec.slice(0,5)
       rec.push(-281,-325,-259,-330,31,-355,78,-358,88,-356,100,-346,110,-331,120,-301,176,-103,231,90,294,315)
     }else if(rec[0]===443.8&&rec[1]===99.1&&rec[3]===1078){
       rec=rec.slice(0,5)
       rec.push(220,-289,265,-127,336,117,346,159,348,180,344,194,333,207,318,211,78,250,44,258,10,269,-94,285,-202,291,-210,289)
     }
   }
   // Keep the two tight corner returns a step back from the masonry.
   if(rec[2]===8291&&rec[0]===260.5&&rec[1]===-295.9&&rec[3]===0&&rec[4]===-2833){
     rec=rec.slice()
     rec.splice(5,8,-157,-100,-153,-134,-147,-147,-131,-153)
   }
   if(rec[2]===6811&&rec[0]===410.6&&rec[1]===36.6&&rec[3]===0&&rec[4]===-526){
     rec=rec.slice(0,5)
     rec.push(33,261,-18,-136,-38,-261)
     rec[4]=-527
   }
   // Follow the shop windows around Prada and the narrower Bowditch
   // frontage, preserving the latter's seam 114.8 m into the walk.
   if(rec[2]===8721&&rec[0]===82.4&&rec[1]===-356.8&&rec[3]===0&&rec[4]===-619){
     rec=rec.slice(0,5)
     rec.push(-7,309,-7,99,-6,11,2,-310)
   }
   if(rec[2]===28596&&rec[0]===203.6&&rec[1]===-119.6&&rec[3]===0&&rec[4]===-1768){
     rec=rec.slice(0,5)
     rec.push(-296,-265,-275,-264,-66,-280,79,-295,229,-302,262,-301,286,-295,295,-284,297,-260,300,265)
   }
   if(rec[2]===8531&&rec[0]===358.1&&rec[1]===-353.7&&rec[3]===0&&rec[4]===-431){
     rec=rec.slice(0,5)
     rec.push(40,211,-5,-4,-17,-43,-29,-72,-35,-99,-39,-119,-42,-150,-53,-209)
   }
   // Set back both shoulders from the Plaza entrance and W 89th
   // frontage. These two splits keep their original lengths at the
   // adjacent tile seams. The Met and Dakota turns are single sections.
   if(rec[2]===16088&&rec[0]===-644.2&&rec[1]===-5166.5&&rec[3]===2925&&rec[4]===-3673){
     rec=rec.slice()
     rec.splice(7,6,117,-9,222,-23,373,-35)
   }
   if(rec[2]===21511&&rec[0]===-1524.5&&rec[1]===-7520.7&&rec[3]===0&&rec[4]===-1927){
     rec=rec.slice()
     rec.splice(5,6,207,-349,229,-351,265,-341)
   }
   if(rec[2]===32322&&rec[0]===-593.3&&rec[1]===-6918.5&&rec[3]===0&&rec[4]===-697){
     rec=rec.slice()
     rec.splice(9,4,14,278,6,260,2,241,4,224,9,185)
     rec[4]=-699
   }
   if(rec[2]===2671&&rec[0]===-1445.4&&rec[1]===-6217.7&&rec[3]===0&&rec[4]===-1166){
     rec=rec.slice()
     rec.splice(13,8,306,-265,299,-281,284,-291,267,-292)
     rec[4]=-1171
   }
   // W 79 St transverse. The original return crossed the south parapet.
   // Round it on the upper walk, shortening the circuit by 2.4 m.
   if(rec[2]===32366&&rec[0]===-1426.1&&rec[1]===-6839.8&&rec[3]===0&&rec[4]===-1087){
     rec=rec.slice()
     rec.splice(5,10,-20,-515,-31,-513,-40,-507,-46,-498,-50,-486)
     rec[4]=-1063
   }
   // The municipal sidewalk cuts through San Martín's stone base.
   // Use the paved north side of the apron. Keep the two endpoints
   // fixed and include the extra 60 cm of travel in the gait clock.
   if(rec[2]===1528&&rec[0]===-822.5&&rec[1]===-5185.1&&rec[3]===0&&rec[4]===-436){
     rec=rec.slice()
     rec.splice(7,12,-175,25,-176,9,-176,-5,-172,-15,-157,-21,-126,-22,-105,-22,-78,-13,-44,-10)
     rec[4]=-442
   }
   // North of the leash and sculpture at the Freedman Plaza return.
   // Round the tiny double-back on the west corner in the same strip.
   if(rec[2]===1513&&rec[0]===-506.4&&rec[1]===-5281.6&&rec[3]===0&&rec[4]===-308){
     rec=rec.slice()
     rec.splice(9,10,-121,-9,-117,-14,-104,-15,-30,-35,11,-46,51,-49,78,-51,103,-45)
     rec[4]=-298
   }
   // Round Broad into Exchange on the sidewalk. The inner stream of
   // the old return ran through the corner of 30 Broad's footprint.
   if(rec[2]===34651&&rec[0]===226.9&&rec[1]===2008.1&&rec[3]===0&&rec[4]===-495){
     rec=rec.slice(0,5)
     rec.push(4,210,-81,-196,-80,-204,-76,-210,-67,-212,-4,-215)
     rec[4]=-502
   }
   const [x,z,id,start,length]=rec,r=paths.get(id)||route(id,length)
   const legs=[]
   let s=start
   for(let j=5;j+3<rec.length;j+=2){
     const u=rec[j],v=rec[j+1],dx=rec[j+2]-u,dz=rec[j+3]-v
     const d=hypot(dx,dz),len=round(d)
     if(!len)continue
     legs.push({x:x+u*.1,z:z+v*.1,s,end:s+len,dx:dx/d,dz:dz/d,f:.1*d/len})
     s+=len
   }
   const p={x,z,r,start,end:s,legs,refs:1}
   const prev=r.pieces.get(start)
   if(prev){prev.refs++;return prev}
   // Include the half-length test used by the actor and seat passes
   // as well as every endpoint used by the crosswalk search. Bounds
   // may remain too wide until the last section unloads, never too small.
   const reach=(s-start)*.052+2
   r.left=min(r.left,x-reach);r.right=max(r.right,x+reach)
   r.top=min(r.top,z-reach);r.bottom=max(r.bottom,z+reach)
   for(let i=5;i+1<rec.length;i+=2){
     const u=x+rec[i]*.1,v=z+rec[i+1]*.1
     r.left=min(r.left,u-16);r.right=max(r.right,u+16)
     r.top=min(r.top,v-16);r.bottom=max(r.bottom,v+16)
   }
   localX=shopX=Infinity
   r.pieces.set(start,p);r.ends.set(s,p);r.parts.push(p)
   r.solo=r.pieces.size===1?p:null
   stats.pieces++;stats.paths=paths.size
   return p
 }
 function dispose(group){
   const list=owners.get(group)
   if(!list)return
   owners.delete(group)
   for(const p of list){
     if(--p.refs)continue
     const {r}=p
     localX=shopX=Infinity
     r.pieces.delete(p.start);r.ends.delete(p.end)
     r.parts.splice(r.parts.indexOf(p),1)
     r.solo=r.parts.length===1?r.parts[0]:null
     if(!r.pieces.size)paths.delete(r.id)
     stats.pieces--
   }
   stats.paths=paths.size
   if(!paths.size)stats.near=stats.actors=0
 }
 // Duffy's hand-built plazas replace the corresponding municipal strips.
 // Follow clear aisles around TKTS, the statues, chairs, benches and kiosk
 // using the same survey frame as districts/duffy.js. Each stays on its
 // own plaza. No crossing of 46th Street is implied.
 function square(x,z,list){
   const geo=window.CityGeo,site=window.Landmarks?.duffyLights
   if(!geo||!site||!window.Landmarks.duffy)return
   const [X,Z]=geo.project(site.lon,site.lat),ry=geo.theta-site.north*geo.radians
   if(floor(x/geo.unit)!==floor(X/geo.unit)||floor(z/geo.unit)!==floor(Z/geo.unit))return
   const aisles=[
     [[5.7,-23.6],[7.7,-15.4],[9.6,-8.3],[12.7,-5.3],[13.8,-2.1],[13.9,6],[15.4,12.6],[17,19],[18.5,24.3],[18.75,31]],
     [[23.5,-24.7],[23.5,-8],[23.1,6.6],[23.4,15.3],[24.3,23],[24.3,30.7]],
     [[-4,-24.9],[-4.1,-11],[-5.2,-5.3],[-5.8,.6],[-5.1,4.7],[-2.6,7.2],[-1.2,12.7],[-.5,18],[.9,24],[2.8,31.1]],
     [[7.5,-3.8],[8.3,3.6],[8.6,12],[9.5,19],[11.6,24],[13.2,31]],
     [[22.7,54.1],[22,72],[22.1,90],[22.3,100]],
     [[14,54],[16.3,60],[19.8,66.1],[20,71],[20,77.6],[18.75,79.95],[15.7,81.6],[14,85],[14,92],[15,98],[17,104],[18.4,109]]
   ]
   aisles.forEach((points,i)=>{
     const record=[X,Z,1000004+i*5,0,0]
     for(let [u,v] of points){
       const [a,b]=geo.rotate(u,v,ry).map(a=>round(a*10))
       if(record.length>5)record[4]-=round(hypot(a-record.at(-2),b-record.at(-1)))
       record.push(a,b)
     }
     const p=piece(record)
     p.x=X+.05*(record[5]+record.at(-2));p.z=Z+.05*(record[6]+record.at(-1))
     p.r.platform=i===1?.049:.038
     p.r.plaza=true;p.r.plazaIndex=i
     p.r.spread=[.589,.409,.578,.817,.324,.31][i]
     list.push(p)
   })
 }
 // Landmark paths live in the same instance pool as sidewalk routes. Register
 // once when the world becomes available. A pier or a bridge may have no
 // survey tiles at all, so anchoring visitors to the nearest tile is unsafe.
 const landmarks=[],masks=[],streetAisles=[],staff=[],concert=[]
 const openSpace=new Set(['chelsea63','chelsea64','chelsea66a','chelsea66','littleisland','central','mall','bowBridge','conservatoryGarden','davisCenter','belvedere',
   'bethesda','gapstow','highline','tompkinsSquare','schurz','duanePark','peckSlipPark','pier15',
   'washington','gansevoortPeninsula','riverside','henryHudson'])
 const visitors=new Set(['amnh','met','moma','guggenheim','ellis','empire','hudson','oneworld','whitney','federalHall','liberty'])
 // The first list has more running tights, tees and shorts. Only a
 // minority of visitors to the city museums bring large shopping bags.
 const summer=[6,2,1,7,5,0,1,8,2,5,7,6,7,1,2,8],museum=[0,5,2,1,0,8,5,2,6,1,7,0,3,8,2,5]
 let band,stern,opera,apollo,show,victoria,concourse
 let registered=false
 function register(){
   const sites=k.world?.marks?.places
   if(!sites||registered)return
   registered=true
   const byName=new Map()
   for(const site of sites)if(!byName.has(site.name))byName.set(site.name,site)
   const find=name=>byName.get(name)
   let id=2000000
   // Coordinates are local to the landmark. Grades are either its walking
   // surface, an explicit local value, or the underlying municipal paving.
   function aisle(name,points,spacing=12,grade='walk',pace=1.29,lane=.39,hint=100){
     const site=typeof name==='object'?name:find(name)
     if(!site)return
     name=site.name
     const local=grade!=='street'
     const line=local?points.map(q=>site.toWorld(q[0],q[1])):points
     const sections=[]
     let rec=[],start=0,total=0
     function finish(){
       if(rec.length<4)return
       const x=(rec[0]+rec.at(-2))*.05,z=(rec[1]+rec.at(-1))*.05
       for(let i=0;i<rec.length;i+=2){rec[i]-=round(x*10);rec[i+1]-=round(z*10)}
       sections.push([round(x*10)*.1,round(z*10)*.1,id,start,0,...rec])
       start=total;rec=[]
     }
     for(let i=1;i<line.length;i++){
       const [a,b]=line[i-1],[u,v]=line[i],steps=Math.ceil(hypot(u-a,v-b)/55)
       let x=round(a*10),z=round(b*10)
       for(let j=1;j<=steps;j++){
         const X=round((a+(u-a)*j/steps)*10),Z=round((b+(v-b)*j/steps)*10)
         const d=round(hypot(X-x,Z-z))
         if(!d)continue
         if(total+d-start>1130)finish()
         if(!rec.length)rec.push(x,z)
         total+=d;rec.push(X,Z);x=X;z=Z
       }
     }
     finish()
     if(!sections.length)return
     let r
     for(let q of sections){
       q[4]=-total
       const p=piece(q);r=p.r;landmarks.push(p)
     }
     const count=max(1,round(total*.1/(spacing*(k.eco?1.54:1))))
     if(name==='tweed'){r.closed=true;r.streams=1;r.length=total}
     if(name==='ellis'&&grade===.086&&points.length>80){r.closed=true;r.streams=1;r.length=total}
     if(openSpace.has(name))r.clothes=summer
     else if(visitors.has(name))r.clothes=museum
     if(name==='reservoir'||name==='memorial'){r.closed=true;r.streams=name==='reservoir'?1:2;r.length=total}
     if(name==='oneworld'||name==='hudson'&&typeof grade==='number'){
       r.closed=true;r.streams=name==='oneworld'?2:1;r.length=total;r.speed[1]=9.062
     }
     if(name==='memorial')r.speed[1]=11.57
     if(name==='eataly'){
       const u=points[0][0]
       r.visit=u>0?[.213,2.468,1.115,.216]:u> -8?[.893,4.124,-1.256,.193]:[.457,3.121,.974,.189]
     }
     if(name==='fifthAtrium')r.visit=points[0][0]<0?[.643,4.546,-.95,.255]:[.394,3.06,1.028,.205]
     if(name==='nyse'&&grade===10.416){
        r.closed=true;r.length=total;r.streams=1;r.trading=true
        r.visit=points[0][0]>0?[.312,3.618,-1.11,.156]:[.828,6.44,-.93,.244]
     }
     if(name==='pier15'&&grade===6.704){
       r.closed=true;r.length=total;r.streams=1
       r.visit=[.298,7.18,.944,-.099]
     }
     if(name==='federalHall'&&grade===3.222){r.closed=true;r.length=total;r.streams=1;r.visit=[.627,4.932,1.245,-.348]}
     if(name==='fifth51')r.visit=hint>6?[.538,6.497,1.183,-.146]:[.427,5.156,-1.326,-.28]
     if(name==='seaport'&&grade===21.303){r.closed=true;r.streams=1;r.length=total;r.pierShow=true}
     if(name==='gansevoortPeninsula'){
       r.closed=true;r.streams=1;r.length=total
       r.visit=points[0][0]<-50?[.79,7.82,1.29,-.132]:[.327,3.29,-.941,-.087]
     }
     if(name==='seaport'&&grade==='walkway'&&(points[0][0]<=-116||points[0][0]>=128))r.riverWalk=true
     if(name==='seaport'&&hint===8.25){
       r.closed=true;r.length=total;r.streams=1;r.visit=[.312,6.17,1.438,-.096]
     }
     if(name==='seaport'&&hint===5.71){
       r.closed=true;r.length=total;r.streams=1;r.drift=.004;r.visit=[.684,5.21,1.356,-.137]
     }
     if(name==='macys')r.visit=points[0][1]>10?[.382,4.274,-1.232,.002]:[.662,5.049,1.114,-.144]
     if(name==='fifth56')r.visit=points[0][0]>30?[.503,5.42,1.22,.249]:[.794,3.88,-1.095,.245]
     if(name==='moma'&&grade===22.751)r.visit=points[0][0]<0?[.525,6.612,-1.449,.061]:[.337,8.62,-1.537,.083]
     if(name==='martinique')r.visit=points[0][1]>-8?[.963,9.885,.089,.11]:[.927,6.153,.347,.003]
     if(name==='flatiron')r.visit=[.601,3.26,-1.093,-.073]
     if(name==='saintThomas')r.visit=points[0][0]<-10?[.847,9.715,-.344,-.346]:[.729,6.641,.527,.511]
     if(name==='patrick'&&count===1){
       const s=points[0][0]>0?-1:1
       r.visit=[points[0][1]>4?.481:.494,5.39+s*.726,s*1.118,-.412]
     }
     r.count=count;r.gap=r.length/count;r.speed[0]=pace*10
     r.site=site;r.grade=grade;r.lane=lane;r.hint=hint
     // Underground decks and enclosed halls receive diffuse contact only.
     // A landmark with both a public forecourt and an upper gallery must
     // keep daylight on the outdoor paths.
     r.enclosed=r.trading||!!site.shop||name==='ellis'&&(grade===.087||grade===5.491||grade===10.893)||name==='amnh'||name==='tsxBroadway'||name==='radioCityMusicHall'||name==='saintThomas'||name==='chrysler'||name==='fifth51'||name==='macys'||name==='chelseaMarket'||name==='fifth56'||name==='fifthAtrium'||name==='federalHall'&&grade===3.222||name==='oneworld'||name==='hudson'&&grade===17.946||name==='eataly'||name==='patrick'||name==='flatiron'||name==='central'&&hint<0||name==='whitehall'&&grade>=5||name==='subway'||name==='deutscheBankCenter'||name==='oculus'||name==='penn'||name==='schomburg'||
       name==='moma'||name==='martinique'||name==='guggenheim'||(name==='met'&&(typeof grade==='number'||hint===5.311))||name==='fulton'||
       (name==='library'&&points[0][1]>=-40&&points[0][1]<15)
     // On open walks, vary the clearance people keep from others.
     r.spread=name==='highline'?.46:name==='littleisland'&&lane>=.39?.71:
       name==='central'?.2:name==='lincoln'||name==='washington'?.4:0
     if(name==='mw115C')r.spread=0
     if(name==='woolworth'||name==='libertyBridge'||name==='graybar'||name==='bergdorf'||name==='twoBryant'||name==='cityHall'){r.enclosed=true;r.spread=.043}
     if(name==='apollo'||name==='victoria'||name==='studioMuseum'||name==='harlemKoch'||name==='stRegis'||name==='graceHall'||name==='libraryWay'||name==='sunyOptometry'||name==='lincoln'&&hint!==100){r.enclosed=true;r.spread=0}
     if(name==='tribecaWest2'){r.enclosed=true;r.visit=[.514,5.04,1.1,.2]}
     if(name==='plaza'&&grade===-5.794){
       r.closed=true;r.streams=1;r.length=total;r.clothes=museum
       r.visit=[.327,5.02,points[0][1]<-17?1.287:-1.29,-.347]
     }
     if(name==='liberty'){
       if(points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1]){
         r.closed=true;r.streams=1;r.length=total
       }
       r.enclosed=grade>10&&grade<40||points[0][0]===-4.891
     }
     if(name==='chelseaWest1')r.enclosed=hint<8
     if(name==='marriottMarquis')r.enclosed=hint!==8
     if(name==='plaza'&&grade===-5.794||name==='trinity'||name==='atlas')r.enclosed=true
     if(name==='timesPlaza')r.flow='lights'
     else if(name==='fulton'||name==='oculus')r.flow='station'
     else if(name==='mottCanal'||name==='mottBayard'||name==='chinatown'||name==='orchard')r.flow='shop'
     else if(name==='mulberryGrand'||name==='mulberryCanal'||name==='stmarks'||name==='macdougal')r.flow='dining'
     else if(!r.enclosed&&(openSpace.has(name)&&name!=='central'||name==='isleSheep'||name==='isleMeer'||
       name==='madisonSquare'||name==='wienWalk'||name==='reservoir'||name==='union'))r.flow='park'
     r.ordered=true
     if(grade==='street')for(const p of r.parts)for(const leg of p.legs)streetAisles.push(leg)
     id++
     return r
   }
   function reserve(name,x,z,u,v,inside){
     const site=find(name);if(!site)return
     const ring=[[x,z],[u,z],[u,v],[x,v]].map(q=>site.toWorld(...q))
     const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1])
     masks.push({site,x,z,u,v,inside,left:min(...xs),right:max(...xs),top:min(...zs),bottom:max(...zs)})
   }
   // Brooklyn Bridge. The two pedestrian streams diverge
   // around the granite center piers, then rejoin the narrower main span.
   const park=find('madisonSquare')?.p.park
   if(park)for(const [gap,speed,width,line] of park.promenades||[])
     aisle('madisonSquare',line.map(q=>park.origin(...q)),gap,'street',speed,width)
   if(find('empire')){
     const loop=(y,x,z)=>aisle('empire',[[-x,-z],[x,-z],[x,z],[-x,z],[-x,-z]].map(([a,d])=>[10.30656+a,1.42+d]),14,y,.786,.108)
     loop(320.06,15.63,10.48);loop(320.06,9.17,6.39)
     aisle('empire',Array.from({length:25},(_,j)=>[10.30656+4.49*cos(j*PI/12),1.42+4.49*sin(j*PI/12)]),7.6,381,.722,.106)
   }
   window.LenoxReserve?.(reserve)
   window.HarlemWestReserve?.(reserve)
   window.ElBarrioReserve?.(reserve)
   window.HarlemRiverReserve?.(reserve)
   for(const path of window.AmnhFossils?.routes||[])aisle('amnh',path,10.994,'walk',.824,.168,21.965)
   if(find('ellis')&&window.EllisHall?.build){
     const tour=(path,deck,gap,speed,lane=.172)=>aisle('ellis',path,gap,deck,speed,lane,deck+1.655)
     tour([[-16.22,7.862],[10.129,7.862],[10.129,-5.324],[-6.912,-5.324],[-6.912,7.862]],.087,10.61,1.145)
     tour([[-16.335,-3.085],[16.04,-3.085],[16.04,5.489],[-16.335,5.489],[-16.335,-3.085]],5.491,9.33,1.037)
     tour([[-23.468,1.18],[15.887,1.18]],5.491,12,.889)
     tour([[-22.014,-6.761],[26.215,-6.761],[26.215,9.121],[-22.014,9.121],[-22.014,-6.761]],10.893,17.478,.873,.083)
   }
   // A shop uses a portal transform rather than a landmark origin. Give
   // the short routes the same metre frame as their counters and floors.
   if(window.KoreaKaraoke&&k.portals){
     function visitors(bin,points,deck,spacing,lane=.119){
       const d=k.portals.byBin?.(bin)
       if(!d)return
       const site={name:'portal-'+bin,Y:d.y,shop:true,
         toWorld:(u,v)=>[d.x+d.c*u+d.s*v,d.z-d.s*u+d.c*v]}
       aisle(site,points,spacing,deck,.89,lane,deck+1.655)
     }
     visitors(1015850,[[4.73,-16.839],[4.745,-1.632],[-4.683,-1.629],[-4.661,-16.815],[-.413,-16.832],[4.73,-16.839]],3.497,12.95)
     visitors(1015846,[[.742,-7.892],[.758,-15.63],[.382,-17.621],[-1.673,-17.625]],0,11.016,.082)
     visitors(1015829,[[0,-10.714],[.45,-8.454],[.437,-2.341],[1.23,-1.307]],7.36,10.535,.083)
   }
   if(find('tompkinsSquare')){
     for(const route of find('tompkinsSquare').p.routes||[])
       aisle('tompkinsSquare',route,13.386,'street',1.18,.389)
   }
   if(find('tsxBroadway')){
     const tour=(points,n=8.25,walking=.965,hint=11.968)=>aisle('tsxBroadway',points,n,'walk',walking,.10,hint)
     tour([[11.099,-10.666],[7.981,-10.084],[8.015,-13.521]],11,.861,1.655)
     tour([[-10.129,-7.143],[-9.948,-1.839],[-9.348,2.024],[-9.456,7.789]])
     tour([[-7.085,-6.767],[-7.084,.276],[-6.938,6.501]],7.33,.894)
     tour([[-6.365,-5.817],[-1.851,-5.817],[-1.851,-8.769],[17.466,-8.769]],9.88,.935)
     tour([[-7.268,3.017],[-1.94,3.017],[-1.94,5.974],[17.367,5.974]],8.74,.915)
     tour([[18.543,-8.195],[18.543,5.531]],9.61,.823)
   }
   stern=find('carnegieHall');opera=find('lincoln');apollo=find('apollo');victoria=find('victoria')
   if(find('radioCityMusicHall')){
     // D is measured from the music hall's proscenium. Keep the middle of
     // the promenade clear so visitors can see across the entire foyer.
     const line=(x,d,u,v,y,n,s)=>aisle('radioCityMusicHall',[[34.82-d,2.032+x],[34.82-v,2.032+u]],n,y,s,.15)
     line(-8.317,55.19,10.367,55.19,.118,8,.983)
     line(15,57.681,-7,57.681,.118,8,1.091)
     line(24.171,82,24.171,66.45,.118,10,1.23)
     line(23,58.23,15,58.23,.118,12,.973)
     line(-11,48.507,10,48.507,.118,10,.908)
     line(-12.488,47.707,16.83,47.707,5.426,11,1.043)
   }
   if(find('saintThomas')){
     aisle('saintThomas',[[.54,17],[.54,-5]],14,'walk',.826,.147)
     aisle('saintThomas',[[-5.92,21],[-5.92,-8]],16,'walk',.871,.126)
     aisle('saintThomas',[[-14.12,13],[-14.12,0]],20,'walk',.768,.122)
   }
   if(window.TurtleBayLobby){
     aisle('chrysler',[[-8.85,-24],[-8.67,0],[-8.91,24]],17,'walk',1.08,.16)
     aisle('chrysler',[[-25,-.84],[-17,-.42],[-8.04,-.65]],12,'walk',.94,.18)
     aisle('news',[[-40.8,-23.12],[-40.74,-15.8],[-39.26,-12.52]],9,'walk',.93,.13)
     aisle('news',[[-28.81,-24.54],[-28.6,-18.4],[-28.93,-12.07]],9,'walk',1.03,.11)
   }
   reserve('batteryCity',-83,-86,31,53)
   aisle('batteryCity',[[6.84,-51.15],[24.57,-44.81],[55.65,-33.72],[85.46,-23.06],[115.92,-12.22]],12,'walk',1.15,.45)
   aisle('batteryCity',[[-112,-59.4],[-38.3,-57],[-29.7,-50.6],[-30,-16],[-34,4],[-37,24],[-30.9,56],[-33,91.3],[-46.2,96]],14,'walk',1.2,.47)
   aisle('ford',[[-6.77,21],[-6.76,-1],[-6.78,-23]],14,'walk',.94,.18)
   aisle('ford',[[-3.82,19.98],[3,19.88],[15.5,19.88]],12,'walk',.88,.14)
   aisle('tudorCity',[[-23.6,-53],[-23.72,-34],[-23.71,11],[-23.65,61]],16,'walk',1.08,.27)
   aisle('tudorCity',[[-10.93,-62],[-10.84,-22],[-10.93,64]],19,'walk',1.19,.24)
   aisle('tudorCity',[[-30.25,-34.66],[-32.28,-34.66],[-32.32,-31.38],[-58.39,-31.38]],14,'walk',.87,.17)
   reserve('astorPlace',-41.98,-25.18,-39.4,-20.98)
   reserve('astorPlace',-15.92,-29.11,-13.34,-24.91)
   reserve('astorPlace',-47.85,74.5,-42.2,93.3)
   reserve('astorPlace',-30.8,-36.8,-25.4,-31.5)
   reserve('astorPlace',-36.5,-68.8,-31.2,-58.1)
   reserve('brooklyn',-3.02,705,3.02,908)
   reserve('brooklyn',-28.6,884,-3.27,907.6)
   reserve('brooklyn',-70.4,906.5,-24.2,918.3)
   for(let side of [-1,1]){
     const stations=[[11,.91],[144,.84],[495,.78]]
     for(let tower of [798.4,1284.7084])for(let [s,x] of [[-43,.82],[-33,1.02],[-22,4.28],[-14,4.65],[14,4.65],[22,4.28],[33,1.02],[43,.82]])
       stations.push([tower+s,x])
     stations.push([1568,.76],[1819,.91])
     aisle('brooklyn',stations.map(([s,x])=>[side*x,917-s]),side>0?13.4:15.3,'walk',side>0?1.45:1.32,.36)
   }
   // Main Concourse, avoiding the information drum. The two mezzanine
   // galleries and Vanderbilt Hall have separate floor elevations.
   reserve('central',-42,-28,42,41)
   concourse=find('central')
   const commuter=[0,8,3,4,2,5,3,8,0,5,2,4,1,0,8,3]
   function terminal(p,d,v,hall=true,carry=true){
     const r=aisle('central',p,d*(hall?.624:.82),'walk',v)
     if(!r)return
     r.station=hall;r.enclosed=true;r.flow='station';r.clothes=commuter
     // Reserve cases for the wide, single-storey public hall. Avoid
     // the gallery approaches and the two inclined lower passages.
     if(carry&&p[0][0]<-23&&p[0][0]>-30&&p[0][1]<0)r.luggage=true
   }
   if(window.CentralArcade)aisle('central',[[-45.31,59.58],[-42.64,56.94],[-41.53,55.82],[-38.08,52.31],[-38.08,21.84],[-38.08,16.71],[-31.04,16.71],[-31.04,3.14]],7.45,'walk',1.334,.232,1.73)
   terminal([[-24,-23],[-6,-23.3],[8,-22],[24.7,-23.8]],5.2,1.54)
   terminal([[-26,-16.4],[-8.8,-15.2],[5,-15.5],[25.7,-17.6]],5.7,1.49)
   terminal([[-25.6,-4.5],[-8,-5.8],[6.8,-4.5],[26,-4.7]],5.1,1.32)
   terminal([[-2.05,54],[-2.2,28],[-2.9,13],[-3.3,1],[-5.2,-8],[-7.5,-23.8]],7.4,1.38)
   terminal([[1.8,51],[2.04,30],[3.1,11],[5.8,.5],[10,-8],[12,-23]],7.3,1.52)
   terminal([[-29.7,31.1],[-8,30],[12,31],[30.6,31.8]],10.6,1.19,false)
   for(let s of [-1,1]){
     terminal([[s*23.2,-23.9],[s*20.1,-12],[s*14.6,-.7],[s*9.2,4.73]],5.9,1.37)
     terminal([[s*37.8,-24.4],[s*38.5,-10],[s*37.5,5.57]],11,1.18,false)
   }
   // The Mall has over ten metres of continuous paving between the
   // benches. Spread the existing walkers into singles and companions,
   // leaving a clear inner lane for the returning groups on each walk.
   // Preserve the deployed casting seeds when optional interiors load in
   // a different order or this promenade is previewed on its own.
   for(const [path,spacing,pace,seed] of [
     [[[2.14,-198],[2.26,-61],[2.19,98],[2.23,189]],11,1.11,470197980],
     [[[-2.22,-184],[-2.17,-51],[-2.29,96],[-2.13,181]],13,1.24,805290144]
   ]){
     const r=aisle('mall',path,spacing,'walk',pace,1.094)
     if(r){
       r.promenade=r.lane*PI*5;r.seed=seed
       // The outward-facing member can walk a dog without trailing
       // a leash across a companion or the opposite stream.
       r.pets=seed===470197980?(k.eco?[5,17]:[3,9,25,31]):(k.eco?[1,13]:[1,11,19])
     }
   }
   // The stool, drawing surface and cart counters belong to their
   // respective landmarks. Use their exact survey frame and stone grade.
   // Keep these people in the normal city pose and visibility budget.
   function parkWorker(site,job,j){
     if(!job||!site?.p.walk)return
     const sketch=Number.isFinite(job.sheet),upper=site.name==='bethesda'
     const [x,z]=site.toWorld(job.x,job.z)
     const h=upper?job.height:site.p.walk(job.x,job.z,1.655)
     if(!Number.isFinite(h))return
     const type=sketch?0:upper?8:j?1:8
     const o=crew.create(hash(sketch?1947631:1982614+j*419),type)
     Object.assign(o,{x,z,dir:site.b.ry+job.yaw,seat:job.seat||0,rest:true,parkWork:job,
       role:sketch?'portraitist':'streetVendor',aisle:sketch?'mallStudio':upper?'terraceVendor':'wienVendor',
       putAway:!sketch,lightLoad:false,hand:-1,stance:.106,lookTo:0,nod:.123,
       platform:site.Y+h-(k.height?.(x,z)||0),fixedFloor:true,
       floorProbe:deckFit,contactSite:site,contactHint:upper?h+1.655:1.655})
     o.scale=sketch?.998:upper?.974:j?.941:.993
     o.width=o.scale*(sketch?.919:j?.927:.998)
     if(sketch){
       o.look|=256
       o.colors.set([.071,.117,.161],8)
       o.colors.set([.662,.553,.402,4],32)
     }else{
       if(!j||upper)o.look&=~256
       o.colors.set(upper?[.067,.132,.104]:j?[.056,.097,.142]:[.742,.708,.635],8)
       o.colors.set(upper?[.043,.082,.057,2]:j?[.048,.089,.067,3]:[.307,.037,.023,2],24)
     }
     staff.push(o)
   }
   const mall=find('mall'),wien=find('wienWalk')
   parkWorker(mall,mall?.p.portraitist,0)
   wien?.p.vendors?.forEach((job,j)=>parkWorker(wien,job,j))
   reserve('stmarks',-94,-10,94,10)
   aisle('stmarks',[[-91,-6.95],[-62,-6.86],[13,-6.87],[53,-6.91],[91,-6.88]],7.54,'walkway',1.21,.27)
   // The southern frontage bends toward the trees near the west end.
   aisle('stmarks',[[-91,7.154],[-74,6.972],[-68,6.947],[-54,7.108],[-12,7.16],[7,7.14],[59,7.31],[91,7.326]],9.06,'walkway',1.31,.27)
   for(let s of [-1,1])aisle('viaduct',[[s*7.4,-54],[s*7.1,10],[s*6.02,15],[s*6.02,31],[s*7.1,38],[s*7.34,104]],13.5,26.648,1.12,.19)
   aisle('viaduct',[[-17.8,33.23],[17.75,33.23]],9.5,20.315,1.18,.24)
   if(window.MetHall){
     const hall=(p,y=3.656)=>aisle('met',p,6.3,y,.92,.29)
     hall([[-23,68.4],[-7,68.55],[-5,66],[-4.5,62]])
     hall([[22,68.9],[6,68.5],[4,66.2],[3,62]])
     hall([[-19,63.4],[-6,63],[0,61.68],[16,63.5]])
     hall([[-3.4,74],[1,74],[6,72.5],[10,69]])
     hall([[-22,55.5],[22,55.5]],10.856)
   }
   if(window.OculusHall){
     const s=Math.sin(.155),c=Math.cos(.155)
     const cross=(line,alt,gap)=>aisle('oculus',line.map(([x,z])=>[x*c-z*s,-1.15+x*s+z*c]),gap,alt,1.2,.41)
     cross([[-20,-2],[21,-2]],-10.3632,7.3)
     cross([[-22,3],[21,2]],-10.3632,6.1)
     cross([[-32,13],[32,12]],-10.3632,9.4)
     cross([[-32,-15],[32,-18]],-10.3632,10.1)
     cross([[-32,20],[32,21]],-4.2672,9.3)
     cross([[-34,-19],[34,-21]],-4.2672,9.8)
   }
   for(const id of ['eldridge','eastBroadway'])for(const path of window.Landmarks?.[id]?.aisles||[])aisle(id,path,15,'walkway',.9,.28)
   const harlemEast=find('harlemEast')
   if(harlemEast){
     for(const x of [-6.47,6.47]){
       for(let [z,t] of [[24,-21],[-51,-91]])aisle('harlemEast',[[x,z],[x,t]],12,15.48-harlemEast.Y,1.21,.3)
     }
     aisle('harlemEast',[[-.7,-22],[.7,-16]],6,6.9-harlemEast.Y,1.2,.25)
   }
   if(window.Landmarks?.fulton){
     // Keep the lower cross-passage just outside the broad stair's last
     // glass divider. The other stream circles the upper retail gallery.
     aisle('fulton',[[-21.41,-23.9],[-21.41,14.7]],6.479,.135,1.28,.454)
     aisle('fulton',[[-20,-24.43],[16.6,-24.43]],6.393,.135,1.31,.454)
     aisle('fulton',[[-16.823,-5.653],[15.157,-5.653]],4.328,-4.835,1.294,.441)
     const ring=Array.from({length:41},(_,i)=>[-1.76+14.52*cos(i*PI/20),-4.67+14.52*sin(i*PI/20)])
     const upper=aisle('fulton',ring,16.32,5.555,1.143,.479)
     if(upper){
       upper.closed=true;upper.streams=2;upper.length=upper.total;upper.gap=upper.total/upper.count
       upper.speed[1]=13.17
     }
     // Thirty physical nosings, from the subway concourse up to Broadway.
     const run=(17.8-7.77)/30,rise=4.97/30
     for(let d of [-2.094,2.094]){
       const r=aisle('fulton',[[-16.6+d,-19.51-d],[-5.974+d,-8.884-d]],5.62,'walk',d<0?.691:.637,.429,1.79)
       if(!r)continue
       const [x,z]=r.site.toWorld(-1.76,-4.67),a=r.site.b.ry-3*PI/4
       const dx=sin(a),dz=cos(a),toe=7.77
       const u=((r.parts[0].legs[0].x-x)*dx+(r.parts[0].legs[0].z-z)*dz-toe)/run
       r.drift=.011
       r.flight={x:x+toe*dx,z:z+toe*dz,dx,dz,run,rise,y:r.site.Y-4.835,
         high:round(u-.5)+.5,low:round(u-r.total*.1/run-.5)+.5}
     }
   }
   if(window.Landmarks?.stoneStreet){
     // The cobbled centre and the raised flagstones run at different
     // heights. One pair passes through the missing central bollard,
     // the other follows the shop fronts outside the occupied tables.
     const middle=aisle('stoneStreet',[[-8.8,1.5],[0,-17],[4.8,-29],[8.8,-45],
       [12.35,-63],[18.75,-93]],8.94,'walk',1.134,.457)
     const side=aisle('stoneStreet',[[-4.4,-17.9],[.3,-29],[4.33,-45],
       [7.88,-63],[13.4,-89]],11.89,'walk',1.272,.321)
     if(middle){middle.drift=.034;middle.flow='dining';middle.clothes=museum}
     if(side){side.drift=.011;side.flow='dining';side.clothes=museum}
   }
   for(const id of ['marksMiddle','marksEast','avenueA'])for(const path of window.Landmarks?.[id]?.aisles||[])aisle(id,path,20,'walkway',1.04,.31)
   if(window.Landmarks?.staple)aisle('staple',[[-30.2,31],[-30.14,50],[-30.34,63],[-31.12,76],[-31.33,94]],18,'walk',1.16,.31)
   if(window.Landmarks?.franklin){
     reserve('franklin',29,-47.56,110,-42)
     aisle('franklin',[[29,-59.1],[112,-60]],17,'walkway',1.24,.31)
     aisle('franklin',[[29,-44.904],[110,-46.211]],16,'walkway',1.17,.31)
   }
   for(const path of window.Landmarks?.riverside?.aisles||[])aisle('riverside',path,22,'walk',1.62,.31,2)
   for(const path of window.Landmarks?.reservoir?.aisles||[])aisle('reservoir',path,18.7,'walk',2.24,.32)
   for(const name of ['lighthouse','gwb'])for(const route of window.Landmarks?.[name]?.aisles||[])aisle(name,...route)
   // Moynihan has two Eighth Avenue passages into the same central
   // space. Keep clear of the iron truss feet and the platform gates.
   function trainHall(line,gap,pace){
     const r=aisle('penn',line.map(([u,v])=>[-123.45+v,-.65-u]),gap,'walk',pace,.38)
     if(r&&line.length===2)r.luggage=true
   }
   trainHall([[-51.51,4],[-51.51,-51.116],[51.51,-51.116],[51.51,4]],12.2,1.36)
   for(const u of [-32,-11,2.34,21])trainHall([[u,-26],[u,-85]],13.8,u>0?1.46:1.13)
   for(const v of [-75,-26])trainHall([[-32,v],[32,v]],17,1.22)
   for(const z of [7.267,2.49])aisle('subway',[[-41,z],[79,z]],11,-7.89,1.21,.19)
   aisle('subway',[[-.53,-10.55],[12.21,-10.55],[12.21,4.88],[15.14,4.88]],9,-3.73,1.09,.15)
   aisle('seaport',[[4.057,-99.192],[2.304,-73.667]],7.47,.792,1.04,.505)
   aisle('seaport',[[-42.28,-60.4],[33.66,-54.2]],12.6,.052,1.23,.45)
   for(const path of window.Landmarks?.gapstow?.aisles||[])aisle('gapstow',path,19,'walk',1.16,.31)
   // Campus paths through College Walk and across the lower plaza.
   reserve('columbia',-117,31,117,116)
   aisle('columbia',[[-111,104],[-43,103.1],[-13,103.66],[18,104],[69,104.33],[110,103.6]],9)
   aisle('columbia',[[-104,107.34],[-21,107.73],[24,107.3],[105,108.2]],13.57,'walk',1.41)
   aisle('columbia',[[-17.45,70.43],[0,70.82],[17.5,70.91]],8.45)
   aisle('columbia',[[-18,78.82],[0,78.91],[18,78.77]],10.06,'walk',1.36)
   aisle('columbia',[[-34,45.77],[0,46.16],[36,45.72]],10.1)
   aisle('columbia',[[-8,-2],[-4,2],[1,4],[8,2]],9.5,'walk',.94)
   aisle('columbia',[[.05,21],[.1,15],[-1,8],[2,-3],[1,-9]],9.1,'walk',1.02)
   for(let s of [-1,1]){
     aisle('columbia',[[s*7,110],[s*8.1,96],[s*7.2,76],[s*6.1,61],[s*5.71,48],[s*5.2,32.5]],8.9,'walk',1.2)
     aisle('columbia',[[s*15,100],[s*17,84],[s*16.9,65],[s*17,47.1],[s*18,33.2]],13)
   }
   reserve('mottCanal',-8,-53,8,54)
   reserve('mottBayard',-8,-30,8,31)
   aisle('russ',[[920,-594.8],[1018.5,-614.5]],11.7,'street',1.34,.29)
   aisle('katz',[[1019,-614.5],[1026.53,-578.88]],10,'street',1.19,.255)
   aisle('orchard',[[-5.04,-33],[-5.11,-16],[-4.95,-3],[-4.38,5],[-4.38,8],[-5.13,16],[-5.16,39]],8.1,'walkway',1.19,.24)
   aisle('orchard',[[5.98,-34],[6.01,-5],[5.91,14],[5.94,39]],9.5,'walkway',1.27,.28)
   // Stay on the shop side of the delivery bicycle opposite 74 Mott.
   aisle('mottCanal',[[-4.28,-50],[-4.478,-44.41],[-4.913,-38.61],[-4.906,-35.341],
     [-4.714,-29.84],[-4.64,-22],[-4.87,23],[-5.15,53]],5.75,'walkway',1.25,.31)
   aisle('mottCanal',[[5.69,-45],[5.4,-23],[5.17,19],[4.95,52]],5.91,'walkway',1.09,.293)
   aisle('mottBayard',[[-5.37,-28],[-4.91,-15],[-4.53,3],[-4.04,30]],5.39,'walkway',1.22,.314)
   aisle('mottBayard',[[4.36,-28],[4.44,8],[4.58,29]],5.64,'walkway',1.14,.304)
   aisle('union',[[-52,-98],[-52,-53],[-52.719,-23],[-52.719,23],[-45.76,57]],8.2,.035,1.25,.46)
   aisle('union',[[-47,-96],[-10,-96],[20,-96],[38,-96]],6.7,.035,1.11,.6)
   for(let s of [-1,1])aisle('union',[[21*s,-43],[26*s,-18],[27.24*s,10],[26*s,35],[20.38*s,59],[15*s,74]],10.4,.035,1.39,.4)
   aisle('union',[[-43,35],[-23,34.73],[22,35],[43,35]],8.8,.035,1.27,.4)
   aisle('union',[[-27,78.6],[-12,84],[0,87],[15,83],[28,78.6]],8.3,.035,1.25,.45)
   if(window.Landmarks?.union?.benches)aisle('union',Array.from({length:25},(_,i)=>{
     const a=(150+10*i)*PI/180
     return [-.3+6.95*cos(a),64.6+6.95*sin(a)]
   }),7.8,.035,1.19,.28)
   // Dine-in street on either side of the Hester crossing.
   for(const s of [-1,1]){
    aisle('mulberryGrand',[[489.6+1.74*s,141],[494.18+1.55*s,159.54],[501+1.8*s,193.86],[506.7+1.54*s,228.38],[509.9+1.83*s,253.5]],s>0?7.8:9.4,'street',s>0?1.18:1.35,.38)
    aisle('mulberryCanal',[[512.5+1.81*s,273],[517.7+1.48*s,310],[523+1.78*s,353],[525.8+1.53*s,376]],s>0?8.9:7.7,'street',s>0?1.28:1.09,.38)
   }
   // Doyers seats occupy the inside of the bend. Walk the broad outside
   // arc. The painted surface is below curb level, unlike the Pell sidewalks.
   reserve('chinatown',-60,-3.8,41,4.4)
   reserve('chinatown',-3,4.4,4,30)
   aisle('chinatown',[[-58,-2.43],[-41,-2.42],[-18,-2.31],[-4,-2.23],[8,-2.18],[32,-2.14]],8.45,'walkway',1.35,.32)
   aisle('chinatown',[[-56,3.89],[-39,3.94],[-19,4.07],[-4.44,4.14]],9.3,'walkway',1.17,.264)
   aisle('chinatown',[[.44,6.7],[.36,21],[.72,27.7],[1.67,31.9],[3.71,39.8],[5.14,44.76],[7.52,46.6],[18.74,49.55],[24.9,52.04],[31.8,56.56]],6.9,-.138,1.21,.4)
   aisle('chinatown',[[1.98,6.4],[1.88,18],[1.88,26.5]],9.6,-.138,1.05,.29)
   // On the Guggenheim ramp the same plan point has several floors.
   // Keep each height hint less than half a turn from both ends.
   window.GuggenheimWing?.routes?.forEach((path,i)=>aisle('guggenheim',path,[9,12,10,11][i],'walk',.695,.16,i?5.983:2.177))
   aisle('guggenheim',[[-1.44,22],[-1.29,13.81],[-1,9.81],[2.94,7.62],[9.54,4.93],[12.25,2.77],[14.39,2.88]],8,'walk',.97,.21,2.15)
   aisle('guggenheim',[[6.63,6],[8.3,2.21],[8.92,-1.21],[13.1,-3.19],[15.7,-1.04]],5.5,'walk',.79,.21,2.15)
   for(let j=0;j<12;j++){
     const a=j*.5,b=Math.min(a+.5,5.79),r=j%2?9.98:10.53
     const arc=Array.from({length:19},(_,i)=>{
       const t=(a+(b-a)*i/18)*2*Math.PI
       return [11.44-r*Math.cos(t),.57-r*Math.sin(t)]
     })
     aisle('guggenheim',arc,13+j%3*2,'walk',.85,.18,2.177+3.64*(a+b)*.5)
   }
   // These routes are surveyed in world metres. Use the actual site name
   // so the path is registered. The lobby traverses seven stairs, then
   // rejoins the public pavement beyond the doors.
   aisle('seagram',[[-60.37,-4710.83],[-59.46,-4697.87],[-58.28,-4680.91],[-56.19,-4650.98]],7.8,'street',1.11,.25)
   aisle('seagram',[[-110.49,-4677.26],[-86.55,-4678.93],[-74.08,-4679.8],[-57.62,-4680.95]],8.4,'street',1.09,.23)
   aisle('lever',[[-169.29,-4785.66],[-167.95,-4780.74],[-165.65,-4747.82],[-168.54,-4742.61],[-167.9,-4722.6]],7.8,'street',1.15,.39)
   aisle('solow',[[-633.63,-5028.03],[-635.26,-5053.26],[-636.96,-5079.42]],7.8,'street',1.11,.48)
   // Broadway mall and Macy's forecourt, clear of the kiosk and cafe.
   reserve('heraldSquare',-48,-37,.5,27)
   aisle('heraldSquare',[[-1.81,-35.22],[-1.57,-17.51],[-1.29,-3.44],[-1.26,11.57],[-1.12,24.53]],7.58,'walk',1.394,.348)
   aisle('heraldSquare',[[-31.1,-26],[-27.42,-15.7],[-23.55,-4.66],[-19.18,6.9],[-15.6,22.52]],6.8,'walk',1.32)
   aisle('heraldSquare',[[-12.79,-22.08],[-11.402,-13.87],[-9.072,-.064],[-7.406,9.797],[-5.908,18.674]],8.4,'walk',1.19)
   const waffles=find('heraldSquare')
   if(waffles?.p.walk){
     const [x,z]=waffles.toWorld(-6.835,-29.381)
     const garcon=Object.assign(crew.create(hash(1089436),0),{x,z,rest:true,role:'counter',dir:3.12+waffles.b.ry,
       putAway:true,hand:1,nod:.096,platform:waffles.Y+.051-(k.height?.(x,z)||0),stance:.081,fixedFloor:true,enclosed:true,aisle:'waffleCounter'})
     garcon.colors.set([.052,.102,.132],8)
     staff.push(garcon)
   }
   aisle('heraldSquare',[[-45.32,-27.44],[-40.81,-15.5],[-35.83,-2.42],[-30.51,10.99],[-27.65,20.88]],8.78,'walk',1.25)
   aisle('heraldSquare',[[-26.6,22.4],[-17.53,21.6],[-8.81,22.4]],7.2)
   // Broad Street south of Wall, east entrance of the exchange, and the
   // sidewalks toward Trinity. The Wall Street car lanes are kept clear.
   const street=(points,spacing)=>aisle('nyse',points,spacing,'street',1.34)
   street([[277.4,1886.5],[277.98,1899.6],[279.11,1915.64],[281.03,1931.4]],6.6)
   street([[255.01,1886.9],[255.64,1894.6],[257.56,1912.7],[260.23,1934.75]],8.7)
   street([[257.6,1887.6],[258.93,1904.1],[261.19,1923.7],[262.74,1937.5]],9.5)
   street([[268.92,1871.5],[275,1871.74],[281.6,1872.65],[295.94,1874.16],[307.74,1875.35]],7.02)
   street([[202.76,1863.25],[219.51,1864.93],[234.7,1866.81],[248.43,1868.3]],9.35)
   street([[213.56,1873.83],[228.19,1876.12],[244.7,1878.69]],9.2)
   // Keep the planted median in front of Chelsea Market clear. The
   // open promenade sits immediately to its east, outside the beds.
   if(find('chelseaMarket')?.p.walk){
     reserve('chelseaMarket',67.11,-50.84,70.44,-9.16)
     aisle('chelseaMarket',[[72.4,-49.46],[72.4,-10.21]],8.97,'walkway',1.27,.36)
   }
   // Separate loops above the raised floor, kept clear of the stairs
   // and the path shared by visitors. Both face the display panels.
   if(window.WallExchange?.floorReady){
     aisle('nyse',[[-9.48,-14.11],[2.3,-14.11],[2.3,3.77],[-9.48,3.77],[-9.48,-14.11]],5.86,10.416,1.22,.134,12.071)
     aisle('nyse',[[3.23,-5.26],[14.66,-5.26],[14.66,3.77],[3.23,3.77],[3.23,-5.26]],5.838,10.416,1.124,.134,12.071)
   }
   aisle('federalHall',[[0,10.75],[0,4.35],[-4.92,4.35],[-4.92,.4],[1.815,.4],[1.815,10.75],[0,10.75]],13.3,3.222,.875,.241,4.88)
   aisle('federalHall',[[-7.76,27.4],[-7.68,20.23]],6.2,'walk',.94)
   // Fifth Avenue steps, Astor Hall, reading room aisles and Bryant Park.
   reserve('library',-58.4,-43,58.4,66)
   reserve('library',-52,-183,52,-44)
   if(window.Landmarks?.fultonMarket){
     aisle('seaport',[[-45,-148],[-41,-174],[-37,-199],[-32,-218],[-29,-240],[-25,-260]],15,'walkway',1.07,.28)
     aisle('seaport',[[-48,-215],[-26,-214],[2,-211],[38,-207]],13,'walkway',1.18,.3)
   }
   aisle('libraryEast',[[-6.84,-24],[-7.15,-9.1],[-7.4,13.5],[-6.92,24]],12,'walk',.97)
   aisle('libraryEast',[[-.27,-23],[-.19,2.35],[-.53,23]],15,'walk',.98)
   aisle('library',[[-10.2,-159],[-10,-144],[-14,-121],[-9,-103]],16)
   aisle('library',[[22.81,-92.43],[19,-112],[12,-131],[15,-159]],14)
   aisle('schurz',[[67,203],[69,176],[71,135],[72,113],[69,66]],10,'walk',1.16,.5)
   aisle('schurz',[[-50,159.7],[-26,159.9],[-3,160.5],[11,160.8]],10)
   aisle('library',[[-52,62],[-25.33,61.1],[-18.94,59.94],[-9,59.45],[17.6,59.45],[21,61.5],[51,61.6]],9)
   aisle('library',[[.06,69.4],[.35,54],[.63,46],[.04,39],[0,31]],9.1)
   aisle('library',[[0,14.4],[-.83,5.5],[.51,-4],[-.38,-16.33],[.03,-20.59]],11.7,'walk',1)
   for(let s of [-1,1]){
     aisle('library',[[s*4.15,-30],[s*20.52,-29.9],[s*42,-30]],13.6,'walk',.96)
     aisle('library',[[s*4,-39.84],[s*41.8,-39.91]],17.6,'walk',.93)
     aisle('library',[[s*53.53,-76],[s*53.53,-62.93],[s*57.72,-62.41],[s*62.61,-62.41]],22,'walk',1.02,.17)
     aisle('library',s<0?[[-49.41,-67],[-49.56,-123],[-53.66,-129],[-53.66,-143],[-49.08,-157],[-49.08,-177.5]]:[[s*49.41,-67],[s*49.56,-125],[s*49.08,-177.5]],12)
   }
   aisle('library',[[-37.5,-62.63],[5.46,-62.07],[37,-62.5]],10.4)
   aisle('library',[[-36,-184.19],[-13,-186],[-3,-190],[12.8,-187.4],[35,-185]],11.1)
   // The viaduct follows the same deck center stations as the High Line.
   // A high reference eye selects the upper walk over the street below.
   const rail=[[322,924],[312.2,899],[288,845],[282,828],[275,807],[253.5,746],[236.6,700],[222,659],[218,647.2],[206,617],[204.8,590],[204.7,484],[203.2,472],[187,446],[181.7,444.7],[176.2,443.45],[174,441.6],[173.69,434.7],[172.31,431.2],[164.3,416],[152,393],[146,389],[140,376],[137,366],[135.4,341],[133.8,328],[133,298],[132.4,276],[129.5,256],[128.5,187.1],[128.5,104],[128.3,60],[128.9,37],[129.52,26],[129.52,-41],[129.05,-46],[125.9,-55],[128.6,-65],[128.6,-208],[127.2,-221],[127.2,-291.9],[126.5,-312],[125.9,-377],[126.1,-449.9],[125.7,-505],[124.09,-521.65],[121.8,-531.05],[115.02,-549.17],[105.46,-565.99],[93.37,-581.09],[79.04,-594.09],[65.85,-602.63],[55.27,-608.54],[44.72,-614.49],[39.45,-617.49],[25,-617.72],[-94.17,-619.53],[-253.03,-616.99],[-262.05,-618.16],[-279.64,-622.75],[-296.2,-630.22],[-311.28,-640.38],[-324.42,-652.92],[-335.28,-667.5],[-343.87,-687.55],[-349.11,-712.61],[-349.36,-786.25],[-348.93,-803.31],[-347.17,-820.29],[-344.08,-837.07],[-336.14,-853.14],[-325.52,-867.57],[-312.52,-879.91],[-297.57,-889.79],[-281.11,-896.89],[-263.67,-901.01],[-254.74,-901.9],[-245.78,-906.55]]
   aisle('highline',rail,9.45,'walk',1.27,.47)
   aisle('highline',[[42,-617.48],[144.2,-615.94],[180.46,-599.65],[196.13,-599.9]],11,'walk',1.16)
   // Keep island arrivals underneath the east overlook with a low,
   // independent reference eye. Do not use the camera's current floor.
   aisle('littleisland',[[107,17],[53,17.22],[28,17],[22,16.3],[17.16,11.1],[14.9,2.88],[15.5,-6.21],[19.68,-14.66],[20.28,-17.49]],8.2,'walk',1.21,.45,6)
   aisle('littleisland',[[82.2,-73],[14,-73],[9.4,-72.15],[8,-70.21],[8,-41.26],[8.13,-35.78],[12.14,-31.51],[15.95,-28.07]],10,'walk',1.14)
   aisle('littleisland',[[13,-7.1],[7,-7.53],[3.29,-12.95],[1,-14.69],[-2.7,-14.92],[-4.54,-12.65],[-4.82,-8.77],[-4.18,-3.4],[-5,1],[-8,2.34],[-17.44,2.31],[-24.91,.65]],11.5,'walk',1.01,.3)
   aisle('littleisland',[[40.34,25.9],[44.21,22],[45.31,14.3],[44,9],[42,7.41],[36.9,6.24]],10.5,'walk',1.05)
   // The fountain circles stay clear of the pools, artwork and perimeter
   // benches. Short cross routes provide a second direction through the view.
   const circle=(x,z,r)=>Array.from({length:33},(_,i)=>[x+r*cos(i*PI/16),z+r*sin(i*PI/16)])
   // MacDougal's narrow commercial strips alternate recessed steps and
   // sidewalk tables. Break at the side streets before changing direction.
   reserve('macdougal',-8.89,-120,8.95,100)
   for(const line of [
     [[-5.18,-120],[-5.38,-93],[-5.47,-68]],
     [[-5.34,-50],[-5.19,-31],[-4.957,-17],[-5.213,-12],[-5.68,-6]],
     [[-5.49,6],[-5.31,21],[-5.72,53],[-5.288,82],[-4.929,96]],
     [[6.857,-120],[6.976,-106],[6.898,-82],[6.77,-67]],
     [[5.81,-45],[5.463,-22],[5.072,-16],[5.811,-7],[5.814,-3],[5.051,9.63],
       [5.49,34],[5.124,53.19],[6.864,77],[6.853,83.35],[7.014,92],[6.811,99]]
   ])aisle('macdougal',line,8.84,.007,1.185,.262)
   reserve('washington',-27,-8,27,83)
   reserve('washington',-146.3,95.1,-125.7,112.1)
   reserve('astorPlace',-26.02,-70.11,-20.62,-64.69)
   for(const [x,z] of [[-22.6,-15.3],[-28.21,-13.18],[-33.82,-11.07],[-39.44,-8.95]])
     reserve('astorPlace',x-.75,z-.75,x+.75,z+.75)
   // Two continuous circuits around the fountain. Keep the outside
   // stream beyond the four lamps. The former open loops doubled back
   // at the same point and crossed the paths through the arch.
   for(const [radius,spacing,pace] of [[19.63,7.92,1.137],[24.61,8.63,1.332]]){
      const path=circle(.7,56.1,radius)
      if(radius<21)path.reverse()
      const r=aisle('washington',path,spacing,'walk',pace,.454)
     if(r){
       r.closed=true;r.streams=1;r.length=r.total;r.gap=r.total/r.count
       if(radius<21){r.pets=k.eco?[0,5]:[0,5,10];r.petSide=-1}
     }
   }
   // Use the broad centre of the arch. A single pair of opposing
   // streams leaves room to walk around both a visitor and companions.
   const arch=aisle('washington',[[.016,-8.44],[.018,7.6],[.022,27.68]],2.213,'walk',1.247,1.72)
   if(arch){
     arch.seed=hash(55616131)
     arch.promenade=arch.lane*PI*5;arch.passageRoom=3.35;arch.spread=0
   }
   aisle('lincoln',circle(0,0,11.38),10.5)
   aisle('lincoln',[[-50,-17.62],[-29,-15.78],[3.2,-15.41],[35.3,-13.04]],9.06)
   aisle('lincoln',[[-49.03,15.12],[-16.3,13.54],[3.1,15.6],[33.1,14.77]],11.2)
   aisle('lincoln',[[-25.25,-23.22],[-21.28,-5.6],[-18.22,22.07]],9.2)
   aisle('lincoln',[[20.58,-23.68],[19.46,1.86],[22.04,22.88]],9.7)
   reserve('bethesda',-23.15,-23.65,23.15,107.5)
   reserve('bowBridge',-2.42,-21.64,2.42,21.64)
   // Refer pedestrians to the lower ceiling of the layered Terrace.
   // The camera can be on the upper drive at these same coordinates.
   for(const s of [-1,1]){
     const promenade=[[1.2,104],[1.18,87],[.71,80],[.78,47],[1.33,33],[9,19],[16.6,8],[18,-8]]
     aisle('bethesda',promenade.map(([x,z])=>[s*x,z]),13.6,'walk',1.19+s*.072,.13,1.66)
   }
   aisle('bethesda',[[-19,-12],[-15.6,-17.6],[-8.2,-20],[7,-20],[15.5,-18],[19,-12]],12,.037,1.06,.21,1.66)
   aisle('bethesda',[[17,60],[17,36],[10.3,29.55],[9.85,25.5],[8,19],[0,17],[-8,19],[-9.85,25.5],[-10.3,29.55],[-17,36],[-17,60]],18.7,'walk',1.09,.33,1.66)
   aisle('bowBridge',[[0,-21],[0,21]],13.8,'walk',1.07,.69,1.66)
   reserve('met',-47,84,47,113)
   aisle('met',[[-84,108.7],[-22,109.33],[24,109.25],[85,108.6]],10.6)
   for(let x of [-17.32,-7.81,-.7,7.01,16.87])aisle('met',[[x,106.57],[x,90.05]],7.8,'walk',1)
   // Hudson Yards, circling Vessel inside the raised gardens.
   aisle('hudson',circle(0,0,23.9),12.8,'walk',1.21)
   aisle('hudson',[[-61,4],[-47,3],[-33,1],[-26.23,-1]],9.39)
   aisle('hudson',[[27.11,14.9],[25,40.04],[25.54,74.1]],10.6)
   const duffy=window.Landmarks?.duffyLights
   if(duffy&&window.CityGeo)square(...window.CityGeo.project(duffy.lon,duffy.lat),landmarks)
   // Deck walkers use the narrow paths beyond the Broadway lifting
   // truss. The taper follows the two crossfalls onto land. These are
   // the only pedestrian routes exempt from the bridge ground mask.
   for(const u of [-11.46,14.59]){
     aisle('broadwayBridge',[[u+1.76,90],[u+.867,74],[u+.108,58],[u,-56],
       [u+.208,-74],[u+.423,-90]],48,'walk',u<0?1.297:1.191,.288)
   }
   for(const x of [-14.86,13.34])aisle('met',[[x,28.6],[x,44.8]],19,10.856,.77,.23)
   if(find('rockefeller')?.p.walk){
     aisle('rockefeller',[[-81.0325,21],[-81.0325,-32]],12.7,'walk',1.186,.23)
     for(const z of [5.55,-16.48])aisle('rockefeller',[[-16,z],[-48,z],[-79,z]],15.3,'walk',1.29,.327)
   }
   // Upper-level survey walks stop short of the open lower court.
   reserve('rockefellerPlaza',15.98,-26.94,47.67,14.88)
   // The Schomburg atrium connects the two wings at a single floor level.
   aisle('schomburg',[[7.2,6],[7.2,-7],[7.2,-20],[8.4,-24]],31,6.28,.84,.24)
   aisle('schomburg',[[8.6,7.6],[8.6,17],[8.1,24],[6.55,24]],21,6.28,.79,.22)
   const desk=find('schomburg')
   if(desk){
     const [x,z]=desk.toWorld(2.92,2.94)
     const clerk=Object.assign(crew.create(hash(1058276),5),{x,z,rest:true,role:'counter',dir:PI*.5+desk.b.ry,
       putAway:true,hand:-1,nod:.133,platform:6.28-(k.height?.(x,z)||0),aisle:'schomburg'})
     staff.push(clerk)
   }
   // Broadway pedestrian malls. World survey ground can still be a lane
   // below the pedestrian surface, so use the plaza's walk height.
   // Separate streams along the three pedestrian islands of Broadway.
   // Turn around short of the stainless posts, spread on the open paving,
   // and narrow at the subway wall. These routes share the TKTS draw limit.
   if(find('timesPlaza')?.p.walk){
     const deck=find('timesPlaza').p
     reserve('timesPlaza',-14.16,-197.16,18.28,-22.52,(x,z)=>deck.walk(x,z)!=null)
     let path=10
     for(const [points,gap,pace,lane,spread] of [
       [[[-5.34,-61.24],[-4.887,-74.41],[-5.125,-79.26],[-5.84,-89.32],[-5.24,-102.1],[-5.64,-118.8]],2.24,1.327,.478,.51],
       [[[6.38,-61.26],[5.64,-74.7],[4.68,-85.3],[3.92,-98.55],[3.31,-116.04]],2.161,1.188,.486,.644],
       [[[-9.775,-78.77],[-9.24,-89.81],[-9.21,-103.4],[-9.68,-117.5]],2.533,1.106,.418,.493],
       [[[1.817,-62.7],[2.182,-71.66],[2.77,-80.44],[2.026,-89.184],[1.46,-96.175],[.789,-101.6]],2.47,1.039,.41,.229],
       [[[11.62,-61.72],[11.584,-74.72],[10.55,-84.16],[9.741,-91.85]],2.84,1.186,.431,.399],
       [[[-7.93,-141.97],[-7.236,-153.29],[-7.783,-173.21],[-8.26,-196.19]],2.25,1.238,.455,.593],
       [[[-4.756,-142.11],[-4.92,-152.58],[-4.158,-160.72],[-4.308,-174.99],[-5.825,-188.6]],2.639,1.201,.401,.349],
       [[[-11.392,-177.67],[-10.52,-182.36],[-10.12,-194.02]],2.9,1.051,.373,.249],
       [[[4.75,-38.49],[4.54,-32.81],[4.48,-23.61]],2.093,1.168,.43,.497],
       [[[8.74,-36.54],[8.48,-33.86],[8.07,-23.328]],2.718,1.014,.443,.356],
       [[[15.78,-38.78],[15.73,-34.34],[16.04,-24.33]],3.421,1.201,.385,.168]
     ]){
       aisle('timesPlaza',points,gap,'walk',pace,lane)
       const r=paths.get(id-1)
       r.plaza=true;r.plazaIndex=path++;r.spread=spread
     }
   }
   for(const p of window.Landmarks?.henryHudson?.aisles||[])aisle('henryHudson',p,23,'walk',1.26,.235,50)
   if(find('columbus')){
     // Each route enters along a paved spoke, turns gradually and stays
     // inside the curved benches around the monument. The narrow waterside
     // strip remains free of generated foot traffic.
     const spokes=[0,1.92,3.89,PI*2],polar=(a,r)=>[cos(a)*r,sin(a)*r]
     for(let j=0;j<3;j++){
       const a=spokes[j],b=spokes[j+1],r=[7.52,8.64,6.71][j]
       const p=[polar(a,32.44),polar(a,16.34),polar(a,11.42),polar(a+.057,r+1.02)]
       for(let i=1;i<11;i++)p.push(polar(a+(b-a)*i/11,r+.241*cos(.93*i+j)))
       p.push(polar(b-.049,r+.986),polar(b,11.48),polar(b,15.38),polar(b,31.07))
       aisle('columbus',p,[10.78,11.72,12.56][j],'walk',1.021+.083*j,.211+j*.307)
     }
   }
   if(window.Landmarks?.deutscheBankCenter?.atrium){
     // Shop doors sit obliquely to the plaza. Use the measured entry axis
     // and keep the bridge itself on the walkable upper floor.
     const local=(u,v)=>[-69.11+.01576*u+.99988*v,.045-.99988*u+.01576*v]
     for(const s of [-1,1]){
       const route=[[3.5,3.5],[3.5,-4.6],[1,-6.8],[1,-18.55],[6.6,-18.55],[6.6,-4.78]]
       aisle('deutscheBankCenter',route.map(([u,v])=>local(u*s,v)),8.83,.422,1.13+s*.033,.243)
     }
     aisle('deutscheBankCenter',[local(-7.5,-24.7),local(7.5,-24.7)],8.15,6.422,1.003,.213)
   }
   // Whitehall's upper room. Leave the central stair and the return
   // gates clear while traffic splits on either side of the seat banks.
   aisle('whitehall',[[-33.8,13],[-33.6,21],[-32.9,26],[-28,31],[-27.3,51],[-28,58],[-28,75]],8.7,5.07,1.11,.34)
   aisle('whitehall',[[-38.7,20.6],[-44.5,24.1],[-48.4,31],[-48.3,53],[-54,58]],9.1,5.07,1.21,.3)
   aisle('whitehall',[[-25,74],[-24.91,48],[-25.88,25],[-22.3,18]],9.6,5.07,1.08,.34)
   // Passenger approaches between the exterior bollards and canopy posts.
   aisle('whitehall',[[-37.22,-48],[-34.83,-35],[-33.66,-27],[-33.57,-16],[-33.34,-10.5]],8.6,.041,1.2,.255)
   aisle('whitehall',[[-42.03,-60],[-42.11,-38.48],[-42.55,-26.5],[-42.39,-16.9],[-43.86,-11.41]],8.9,.041,1.32,.31)
   aisle('whitehall',[[-51.4,-22.94],[-43.2,-22.33],[-32.63,-21.28],[-21.97,-21.76],[-15.6,-14.02]],9.7,.041,1.12,.29)
   // Follow the two gates of Castle Clinton and leave space at the
   // western benches where the promenade turns toward the river.
   aisle('batteryLanding',[[64,2472],[49.19,2496.12],[30,2528],[25.2,2538],[16.95,2550.4],[50.2,2568.8]],6.4,'street',1.15,.35)
   aisle('batteryLanding',[[56,2573],[100,2593],[148,2612],[207,2633]],9,'street',1.2,.58)
   // Ellis Island. Separate lanes on the landward and seaward sides of
   // the railings, with room for people on the central gangway.
   for(const x of [.45,3.24])aisle('ellis',[[x,66],[x,21.36]],9.5,.073,1.17,.267)
   aisle('ellis',[[-116,28.55],[75,29]],11.83,.079,1.125,.39)
   aisle('ellis',[[65.45,64],[65.45,-40]],16.1,.086,1.19,.35)
   aisle('ellis',[[-125,64],[-5,64]],13.14,.077,1.13,.41)
   aisle('ellis',[[8.45,64],[83,64]],12.16,.077,1.04,.39)
   if(window.EllisWaterfront){
     for(const r of [36.731,40.833]){
       const loop=[]
       for(let j=0;j<=104;j++)loop.push([47.2+r*sin(j*PI/52),-79.425+r*cos(j*PI/52)])
       aisle('ellis',loop,r<40?31.72:48.13,.086,r<40?.922:1.108,r<40?.205:.12)
     }
   }
   aisle('ellis',[[46,-42],[46,-95]],13.35,.086,1.27,.26)
   aisle('ellis',[[-137.21,72],[-137.21,126]],17.6,.024,1.19,.32)
   const castle=find('belvedere')
   if(castle){
     // The deck and the boardwalk are two different elevated surfaces.
     // Use the lower walker hint at the castle, where the terrace roof
     // shares the courtyard footprint.
     const local=line=>line.map(p=>castle.toLocal(...p))
     aisle('belvedere',local([[-1094.3,-6763.03],[-1095.47,-6781.74],[-1103.91,-6781.21],[-1104.69,-6793.59]]),9.2,'walk',.954,.31,41.27)
     aisle('belvedere',local([[-1073.26,-6899.36],[-1076.62,-6889.13],[-1079.11,-6880.96],[-1078.11,-6864.99]]),10.16,'walk',.882,.344,32.28)
     aisle('belvedere',[[-1159.46,-6899.96],[-1159.09,-6893.97],[-1158.65,-6886.99],[-1157.08,-6878.07],[-1157.46,-6868.02],[-1155.83,-6858.11],[-1156.33,-6850.06],[-1156.7,-6840.02]],8.1,'street',1.214,.352)
   }
   // The oak rings have an unobstructed walk just outside each parapet.
   // Soften the corner turns and retain a clear zone for stationary visitors.
   for(const [x,z] of [[-67.75,-36.6],[-1.48,65.01]]){
     const ring=[]
     for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
       const a=i*PI/2,b=a+PI*j/8
       ring.push([x+29.24*(cos(a)-sin(a))+2.16*cos(b),
                  z+29.24*(sin(a)+cos(a))+2.16*sin(b)])
     }
     ring.push(ring[0])
     aisle('memorial',ring,9.72,.049,.956,.482)
   }
   if(window.WhisperingGallery){
     // Both ramps cross below the upper passage. Use lower-level height
     // samples across the full run to keep people beneath the bridge.
     aisle('central',[[-26,1],[-31,5.5],[-31.21,12.3],[-30.44,16.25],[-24,16.12],[-11,16.46],[-5.3,16.43],[4.9,16.3],[19,16.69],[29.6,16.45],[31.22,13.8],[31.08,6.2],[27.2,1.1]],4.95,'walk',1.327,.46,-3)
     aisle('central',[[-.58,4],[-.34,11],[-.17,16.57],[.33,21.62],[.29,24.75],[.13,29.6]],6.6,'walk',1.14,.22,-3)
   }
   if(window.DiningConcourse){
     aisle('central',[[-35,-19.48],[-5,-19.31],[17,-19.1],[35,-19.47]],6.61,-5.244,1.27,.42,-3)
     for(const s of [-1,1])aisle('central',[[s*.91,3.24],[s*4.61,-2.37],[s*4.87,-12.38],[s*4.35,-18.89],[s*20,-18.46],[s*31.67,-18.08]],6.82,-5.244,1.22,.31,-3)
   }
   // A through lobby rather than an entrance alcove. Turn before either
   // curb and stay on the sill ramps where the doors meet the sidewalk.
   for(const path of window.Landmarks?.conservatoryGarden?.aisles||[])
     aisle('conservatoryGarden',path,18.3,'walk',1.08,.245)
   for(const p of window.Landmarks?.davisCenter?.routes||[])aisle('davisCenter',p,17.6,'walk',1.03,.235,9.727)
   if(find('chelseaMarket')?.p.walk)aisle('chelseaMarket',[[43,-212.54],[12,-212.54],[-28,-212.54],[-52,-212.54],[-63.65,-213.7],[-74,-213.7],[-87,-212.95],[-108,-212.91],[-124.65,-211.14],[-134.65,-208.83],[-151.65,-207.16],[-177,-207.16],[-198,-207.16]],14.77,.108,1.112,.442,1.766)
   if(find('peckSlipPark')?.p.walk){
     reserve('peckSlipPark',-54,-12.43,55,11.27,(x,z)=>abs(z+.58)<8.06+.067*x)
     aisle('peckSlipPark',[[-49,-.74],[-35,-.76],[-21,-.61],[-7,.26],[0,.26],[7,.21],[20,.18],[34,.77],[47,1.13],[48.42,4.94],[49.12,7.16],[51.6,7.46]],13.88,'walk',1.154,.36)
   }
   if(find('fifthAtrium')?.p.walk){
     for(const a of [-1,1])aisle('fifthAtrium',[[4.812*a,-16.805],[4.812*a,-12.057],[5.13*a,-3.807],[5.14*a,2.493]],16.9,'walk',.94,.196,1.69)
     aisle('fifthAtrium',[[1.729,-11.157],[1.729,4.395]],19,'walk',.818,.224,1.69)
   }
   if(find('fifth56')?.p.walk){
     aisle('fifth56',[[15.77,-17.76],[18.76,-17.76],[26.61,-17.76]],16,'walk',.877,.218,1.67)
     aisle('fifth56',[[35.32,-31.86],[35.32,-7.76]],26,'walk',.819,.217,1.69)
   }
   // The 100th floors have their own visitor loops. Keep the public
   // lift's landing and first sightline clear. The angular perimeter
   // follows the chamfered corners, not the projected ground footprint.
   if(find('hudson')?.p.lifts?.length){
     if(find('hudson').p.edgeEast)
       aisle('hudson',[[157.744,-63.91],[160.831,-68.78],[165.28,-69.95],[170.055,-63.373],[174.62,-56.318],[163.668,-55.962],[155.158,-56.376],[148.841,-56.306],[146.796,-56.926],[146.054,-58.304],[147.012,-59.445],[149.77,-59.837],[153.968,-59.236],[157.744,-63.91]],14.71,344.73,.917,.276,346.39)
     else aisle('hudson',[[136.9,-55.9],[148.7,-56.39],[152.11,-49.3],[151.35,-40.1],[146.4,-41.25],[141.3,-47.19],[133.69,-48.981],[131.88,-52.01],[136.9,-55.9]],14.71,344.73,.917,.276,346.39)
     aisle('hudson',[[30.257,-10.654],[50.339,-9.265],[53.473,-4.438],[59.36,-.993],[69.928,-.032],[74.749,1.574]],8.035,'walk',1.26,.267,1.94)
     aisle('hudson',[[53.665,-17.074],[52.557,-1.053],[73.118,.369],[74.226,-15.653],[53.665,-17.074]],10.23,17.946,1.147,.316,19.57)
   }
   if(find('oneworld')?.p.lifts?.length)
     aisle('oneworld',[[-10.5,-17.9],[10.5,-17.9],[17.9,-10.5],[17.9,10.5],[10.5,17.9],[-10.5,17.9],[-17.9,10.5],[-17.9,-10.5],[-10.5,-17.9]],15.44,382.2192,1.016,.432,383.88)
   // Eataly: 23rd Street to the Fifth Avenue doors via La Piazza,
   // the quieter bakery aisle, and the short turn past checkout.
   if(find('eataly')){
     const shop=(a,g,s)=>aisle('eataly',a.map(([x,z])=>[x-45,z-30]),g,'walk',s,.184,1.67)
     shop([[45.88,62.8],[45.8,51.5],[46.9,41.8],[47.5,37.55],[46.3,33.7],[46.8,24.8],[46.8,18.6],[51.92,19.84],[54,20.04],[60.3,19.86],[66.92,19.07],[81,19.56],[83.67,20.91],[85.7,22.83],[91,22.83]],9.68,1.082)
     shop([[39.26,62.1],[39.26,46.56],[41.2,43.11],[41.9,37.23],[42.4,32.84],[42.004,25.94],[42.43,19.02],[33.133,18.266],[32.452,19.02],[30.39,19.14],[26.46,19.46],[24.66,21.64],[23.4,25.4]],10.53,.947)
     shop([[32.65,62.3],[31.79,58.67],[31.62,49.74],[33.791,45.141],[42.836,45.128],[43,47.377],[46.4,47.9]],8.84,1.013)
   }
   if(find('flatiron')?.p.walk)aisle('flatiron',[[-15.7113,3.6049],[-15.087,3.5582],[-14.375,3.505],[-8.7906,3.0874],[-1.7502,2.561],[3.4939,2.1688],[4.2061,2.1156],[4.8314,2.0688]],25,'walk',1.068,.236,1.66)
   if(find('patrick')?.p.walk){
     aisle('patrick',[[0,63.4],[0,3.3]],28.2,'walk',.741,.325,2.8)
     aisle('patrick',[[-8.9,3.35],[8.9,3.35]],51,'walk',.662,.205,2.8)
     for(const x of [-13.39,13.39])aisle('patrick',[[x,7],[x,46.61]],38,'walk',.772,.206,2.8)
   }
   if(find('macys')?.p.walk){
     const sales=(a,g,s)=>aisle('macys',a.map(([x,z])=>[x+142,z+4]),g,'walk',s,.134,2)
     sales([[-49.94,-5.76],[-240,-5.76]],9.6,1.053)
     sales([[-97.586,20],[-97.586,-5.76]],8.36,.981)
     sales([[-57.961,20],[-57.961,-24]],9.44,1.114)
   }
   const rooftop=find('seaport')
   if(rooftop?.p.lifts?.length){
     band=window.CityPierBand?.(k,rooftop,crew)
     // The open aisle across the soundboard and a right-hand circulation
     // path stay free of groups. Keep a gap ahead of the stage view.
     aisle('seaport',[[-18.49,5.74],[4.64,5.74],[4.64,38.98],[-18.49,38.98],[-18.49,5.74]],11.23,21.303,1.162,.238,22.958)
     const rand=k.rng(1087300),taken=[]
     const place=(a,b)=>{
       if(a< -8.03||a>8||b<10.72||b>30.7||abs(a-4.64)<1.08||abs(b-20.76)<.91||
          hypot(a-6.29,b-16.947)<2.28||rooftop.p.block(a,b,22.958))return false
       for(const p of taken)if((a-p[0])**2+(b-p[1])**2<.615)return false
       taken.push([a,b])
       const [x,z]=rooftop.toWorld(a,b),seed=hash(172463+93*taken.length)
       const camera=(seed%13===0||seed%19===0)
       const dir=atan2(14.29-a,20.713-b)+(rand()-.5)*.398+rooftop.b.ry
       const o=Object.assign(crew.create(seed,camera?1:[0,5,1,8,2,4,5,0,7,3][seed%10]),{x,z,dir,rest:true,plaza:true,role:camera?'photo':'view',
         lookTo:(rand()-.5)*.269,shoot:-.153-rand()*.102,stance:rand()*.16-.08,nod:-.061-rand()*.147,putAway:!camera,
         fixedFloor:true,platform:rooftop.Y+21.303-(k.height?.(x,z)||0),aisle:'pier17'})
       concert.push(o)
       return true
     }
     const maxPeople=k.eco?42:83
     for(let j=0;j<167&&taken.length<maxPeople;j++){
       const a=7.945-15.92*rand()**1.44,b=10.753+rand()*19.897
       if(place(a,b)&&taken.length<maxPeople&&rand()>.25)place(a+rand()*.55-.275,b+(rand()>.5?-1:1)*(.839+.24*rand()))
     }
   }
   const peninsula=find('gansevoortPeninsula')?.p.paths
   if(peninsula){
     aisle('gansevoortPeninsula',peninsula.west,15.43,'walk',1.316,.102)
     aisle('gansevoortPeninsula',peninsula.north,16.74,'walk',1.279,.137)
     aisle('gansevoortPeninsula',peninsula.south,13.61,'walk',1.19,.123)
   }
   if(find('seaport')?.p.walk){
     // Single-file circuits on the two museum ships. On the lightship
     // keep the inside shoulder off the deckhouse as the path bends
     // past the gangway handrail and then around the forward mast.
     aisle('seaport',[[-117.089,-74.66],[-117.089,-31.846],[-108.856,-31.846],
       [-108.856,-74.66],[-117.089,-74.66]],15.68,'walk',.901,.148,8.25)
     aisle('seaport',[[-67.391,-35.69],[-67.304,-34.717],[-67.385,-31.75],[-67.329,-19.406],
       [-67.449,-17.342],[-67.994,-16.021],[-68.819,-15.428],[-69.998,-15.251],
       [-71.884,-15.254],[-73.346,-15.808],[-74.201,-17.348],[-74.373,-19.493],
       [-74.246,-31.665],[-74.037,-33.115],[-74.02,-33.705],[-74.274,-34.744],[-74.112,-37.019],[-73.513,-38.731],
       [-72.375,-39.447],[-69.693,-39.506],[-68.45,-38.905],[-67.784,-37.383],
       [-67.391,-35.69]],16.184,'walk',.833,.087,5.71)
   }
   if(window.SeaportDrive){
     const boardwalk=(from,to,offset,spacing,speed)=>{
       const curve=[],n=Math.ceil((to-from)/6)
       for(let i=0;i<=n;i++){
         const x=from+(to-from)*i/n,p=window.SeaportDrive.axis(x)
         curve.push([x,p.z+offset*p.f])
       }
       aisle('seaport',curve,spacing,'walkway',speed,.286)
     }
     boardwalk(-393,-199,23.45,17.85,1.28)
     boardwalk(128,233,23.35,15.19,1.206)
     boardwalk(427,665,17.65,17.24,1.363)
     aisle('seaport',[[-116,-132.41],[-53,-130.13],[26,-127.72],[109,-121.36],[155,-117.14],[225,-110.45]],14.51,'walkway',1.332,.326)
     aisle('seaport',[[-116,-122.47],[-53,-120.177],[26,-117.696],[109,-111.37],[155,-107.05],[225,-100.39]],17.03,'walkway',1.249,.349)
   }
   if(find('fifth51')?.p.walk){
     const guests=(a,h)=>aisle('fifth51',a.map(([x,d])=>[16.676+d,x-22.558]),12,'walk',.763,.093,h)
     guests([[-5.43,6.471],[-.831,6.471]],1.498)
     guests([[5.43,2.734],[1.614,2.734]],1.498)
     guests([[3.98,2.442],[3.98,8.846]],7.69)
   }
   for(const path of window.MetAncients?.routes||[])
     aisle('met',path.map(([x,z])=>[x-.76,z]),12.8,'walk',.86,.22,5.311)
   const duane=find('duanePark')
   if(duane){
     reserve('duanePark',-22,-10,22,16,(u,v)=>Number.isFinite(duane.p.walk(u,v)))
     aisle('duanePark',[[-9.36,-8.54],[-9.57,-6.97],[-7.46,-3.93],[-3.22,-2.03],[.46,-1.44],[3.98,-1.4],[7.03,-.75],[9.7,.32],[13.53,2.74],[15.8,3.53],[19.98,3.82]],7.05,'walk',1.173,.163,6)
   }
   if(find('pier11')){
     aisle('pier11',[[-5.1,-78],[-5.1,55]],17.4,1.381,1.311,.21,3.036)
     aisle('pier11',[[-1.59,-76],[-1.59,55],[4.92,57.195],[4.92,65.6],[7.72,66.57],[7.72,80.975],[-7.753,80.975],[-7.753,71.406]],14.7,1.381,1.18,.166,3.036)
   }
   if(find('pier15')){
     aisle('pier15',[[4,-58],[7.43,-55],[7.43,47.28],[.45,46.31],[.45,25.41],[-.66,22.05],[-.66,-13.39],[4,-16.35],[4,-58]],13.7,6.704,1.147,.206,8.359)
     aisle('pier15',[[4.433,-58],[4.433,52]],13.6,1.496,1.241,.278,3.151)
   }
   if(find('moma')?.p.lifts?.length){
     // Measured free spaces between the individual works and the benches.
     for(const [h,line] of [
       [.208,[[3.378,10.571],[3.314,5.036],[2.414,2.31],[2.475,-5.868],[2.203,-14.564],[3.467,-20.838]]],
       [.208,[[-5.244,3.86],[-10.253,4.392],[-18.675,4.134],[-22.381,3.935],[-25.466,4.172],[-30.581,3.791]]],
       [6.248,[[12.311,-15.472],[12.831,-9.19],[12.776,-5.736],[8.358,-3.776],[4.664,-4.948],[.635,-6.461],[-1.341,-10.413]]],
       [11.743,[[-25.63,4.341],[-20.729,4.119],[-15.227,3.713],[-10.233,4.258],[-6.618,2.049],[-3.461,.297]]],
       [22.751,[[-34.287,-41.263],[-31.701,-41.411],[-29.253,-40.632],[-24.72,-41.219],[-21.847,-40.591],[-18.498,-41.014]]],
       [22.751,[[.206,-39.467],[2.162,-39.723],[4.318,-40.586],[6.434,-39.077],[9.451,-38.878],[11.781,-40.23]]],
       [28.217,[[-28.373,4.678],[-25.81,5.732],[-25.631,7.392],[-25.634,10.883],[-23.772,11.542],[-18.118,11.311],[-14.655,11.53]]]
     ])aisle('moma',line,h===22.751?8.5:9.7,h,h===22.751?.764:.948,.156,h+1.655)
   }
   if(find('martinique')){
     aisle('martinique',[[.453,-5.991],[.453,-8.11],[1.661,-12.79],[1.658,-20.534]],13.64,.189,.999,.124,1.844)
     aisle('martinique',[[1.14,-9.891],[-1.709,-14.408],[-5.682,-15.214],[-6.453,-19.476]],12.87,.189,.892,.115,1.844)
   }
   if(window.Miyake)aisle('tribecaWest2',[[33.289,64.4],[25.619,64.545],[25.656,66.483],[20.391,66.584],[20.357,70.111],[17.066,70.173]],22,'walk',.845,.092,25)
   for(const route of window.LincolnOpera?.routes||[])aisle('lincoln',...route)
   if(find('liberty')?.p.lifts){
     aisle('liberty',[[-7.699,-7.619],[7.608,-7.619],[7.608,7.687],[-7.699,7.687],[-7.699,-7.619]],14,41.21,1.04,.11,42.865)
     aisle('liberty',[[-6.451,8.183],[-1.876,8.183]],12,41.21,.79,.05,42.865)
     aisle('liberty',[[-1.702,-1.768],[-.435,-1.768],[-.435,4.764],[-3.469,4.764],[-3.469,1.315],[-1.702,1.315],[-1.702,-1.768]],11,18.16,.889,.11,19.815)
     aisle('liberty',[[-4.891,-2.317],[-3.452,-2.317],[-3.452,2.293]],11,41.21,.82,.087,42.865)
   }
   const westPier=find('chelseaWest1')
   if(westPier?.p.pierPath){
     const line=(pairs,height,spacing,pace)=>aisle(westPier,westPier.p.pierPath(pairs),spacing,height-westPier.Y,pace,.236,height+1.655-westPier.Y)
     line([[250,8.54],[203,8.54],[162,8.55],[140,8.1],[112,7.94],[90,7.94],[68,7.94]],3.821,14.19,1.13)
     line([[185,13],[158,13.32],[114,13.35],[101.42,13.32],[81,13.25],[38,13],[7.13,12.99]],19.1,17.59,1.172)
     line([[182,-13.03],[126,-13.03],[84,-13.2],[44,-13.34],[8,-13.51]],19.1,19.31,1.298)
   }
   for(const line of window.Landmarks?.catbird?.routes||[])aisle('catbird',line,13.386,'street',1.18,.389)
   window.MarquisAisles?.(aisle)
   if(window.UnionMarket?.active){
     aisle('union',[[-48,-92.346],[37,-92.346]],8.61,.035,1.073,.278)
     aisle('union',[[-54.08,27],[-54.08,-96]],11.844,.035,1.193,.252)
     aisle('union',[[-50.416,-96],[-50.416,27]],9.837,.035,1.066,.248)
   }
   if(window.AppleFifth){
     const visitor=(points,sign,gap,pace)=>{
       const route=points.map(([u,v])=>[52.95+u,-15.45+v*sign])
       route.push(route[0])
       aisle('plaza',route,gap,-5.794,pace,.125,-4.139)
     }
     for(const s of [-1,1])visitor([[-3.95,-5.87],[-3.95,-13.22],[-10.08,-13.22],[-10.08,-20.25],[10,-20.25],[10,-13.22],[1.31,-13.22],[1.31,-5.87]],s,7.45,.92)
     visitor([[-3.89,-4.37],[3.89,-4.37],[3.89,4.37],[-3.89,4.37]],1,8.19,.94)
   }
   if(find('liberty')?.p.lifts){
     aisle('liberty',[[-115,-177.65],[-102.2,-177.67],[-29.271,-177.65],[-12.388,-174.701],[-3.282,-166.08],[-3.211,-76.361],[-.424,-51.88]],11.32,.09,1.298,.41,1.745)
     aisle('liberty',[[3.28,-55.72],[3.332,-121.73],[7.412,-150.39],[14.011,-164.09],[17.313,-181.38],[5.622,-189.59],[-11.481,-190.242]],12.23,.09,1.131,.369,1.745)
   }
   if(window.TrinityNave?.build){
     aisle('trinity',[[3.037,31.02],[3.027,22.74],[3.39,19.359],[3.39,-10.904]],14.8,.894,.845,.103,2.549)
     aisle('trinity',[[-5.173,-7.913],[-5.173,3.462],[12.173,3.462],[12.173,19.294],[3.463,19.294]],17.7,.894,.847,.121,2.549)
   }
   if(window.AtlasOpening){
     function hall(points,height=.068,gap=10.6){
       aisle('atlas',points.map(([x,z])=>[x,z-85.138]),gap,height,1.147,.167,height+1.655)
     }
     hall([[49.456,-22],[49.456,13.8]])
     hall([[31.111,-7.692],[90.517,-7.692],[90.517,-1.179]])
     hall([[113.036,4.036],[91.756,4.036],[91.756,7.318],[51.747,7.318]])
     hall([[106.854,-19.832],[99.493,-19.832],[99.493,-22.928],[93.171,-22.928]],.068,8.64)
     hall([[74.176,-7.239],[74.176,7.322]],5.087)
   }
   if(window.UnionPavilion?.active)aisle('unionPavilion',[[-3.4,.085],[-9.95,.085]],11,1.302,.869,.065,2.957)
   if(window.PershingPlaza){
     // Keep the default sidewalk stream out of the paved return, where
     // the plaza pathway and the bollard line occupy the same cell.
     reserve('pershingPlaza',-26.81,30.41,-23.88,33.38)
     aisle('pershingPlaza',[[-12.483,-25.1],[-12.443,-18.21],[-11.881,-13.247],[-11.882,14.761],[-12.417,19.693],[-12.472,24.2]],13.027,'walk',1.196,.223)
     aisle('pershingPlaza',[[9.921,-25.1],[9.921,24.2]],12.845,'walk',1.257,.251)
   }
   if(window.ColumbiaSouth?.routes){
     reserve('mw115C',-116,-69,116,69)
     for(const {points,spacing,pace,lane,hint} of window.ColumbiaSouth.routes)
       aisle('mw115C',points,spacing,'walk',pace,lane,hint)
   }
   window.BroadwayAisles?.(aisle)
   if(window.UnionBooks?.active)aisle('barnesNoble',[[0,1.27],[0,-3.11],[2.35,-3.11],[2.35,-31.08]],28.2,.071,.927,.113,1.726)
   const landing=find('gansevoortLanding')
   if(landing?.p.path)aisle(landing,landing.p.path,21.147,'walk',1.193,.184)
   if(window.VanderbiltPlaza?.local){
     const p=window.VanderbiltPlaza
     reserve('oneVanderbilt',33,-29,60.4,29.2)
     for(const x of [36.5,55.91])aisle('oneVanderbilt',[[x+p.du,-25+p.dv],[x+p.du,26+p.dv]],11.582,'walk',1.213,.287,p.Y+1.655)
   }
   if(window.StPaulNave?.build){
     aisle('stpaul',[[-15.77,.764],[9.98,.909]],13.37,10.318,.764,.123,11.973)
     aisle('stpaul',[[-10.13,-8.28],[-3.107,-8.232],[-3.225,8.123],[7.92,8.196]],13.84,10.318,.779,.121,11.973)
   }
   if(find('wbCollegeWalk')){
     for(let s of [-1,1]){
       aisle('columbia',[[s*41.52,43.28],[s*41.59,1.8],[s*41.723,-.394],[s*41.49,-56.441]],18.92,'walk',1.19)
       aisle('columbia',[[s*32.522,-.452],[s*54.29,-.441],[s*60.147,-.458],[s*66.287,-.427],[s*68.515,-.414]],17.83,'walk',1.18)
     }
     aisle('columbia',[[74.73,39.32],[83.399,39.34],[88.061,39.38]],13.1,'walk',1.01)
   }
   const hall=find('unAssembly')
   if(hall){
     // Office visitors follow the conference wings. Keep the assembly
     // floor and the aisle in front of the rostrum for the player.
     const entry=(line,y=.229)=>aisle(hall,line.map(q=>hall.toLocal(...q)),14.288,y,1.117,.175,y+1.655)
     entry([[748.587,-4149.752],[749.021,-4142.85],[754.823,-4142.674],[761.708,-4142.511],[765.04,-4138.443],[764.764,-4133.218]])
     entry([[742.233,-4149.723],[743.781,-4139.979],[741.288,-4134.486],[739.565,-4130.973],[734.847,-4129.522]])
     entry([[754.755,-4152.763],[760.155,-4150.892],[765.387,-4148.312],[769.383,-4147.53]])
     entry([[767.847,-4137.299],[762.264,-4135.143],[751.784,-4134.292],[747.987,-4134.073],[741.043,-4135.862],[737.249,-4137.103]],6.277)
     entry([[767.813,-4138.618],[762.307,-4137.743],[750.599,-4136.715],[744.129,-4134.267],[744.37,-4130.439]],11.671)
   }
   if(window.VanderbiltLobby&&window.VanderbiltPlaza?.local){
     const p=window.VanderbiltPlaza
     const passage=(line,h=0)=>aisle('oneVanderbilt',line.map(([u,v])=>[u+p.du,v+p.dv]),15.42,'walk',1.18,.19,p.Y+1.655+h)
     passage([[28.359,-22.97],[28.359,13.729]])
     passage([[35.3,-4.97],[20.99,-4.97],[20.99,-7.79],[18.88,-7.79],[17.83,-6.85]])
     if(window.VanderbiltPassage)passage([[10.71,-26.1],[10.71,19.2]],-5.882)
   }
   if(window.HudsonPromenade)for(const name of ['perry','charles','christopher','leroy','houston','spring','watts','laight','moore','harrison']){
     const promenade=find('promenade_'+name)
     if(promenade?.p.path){
       const r=aisle(promenade,promenade.p.path,26.4,'walk',1.36,.296)
       if(r)r.pets=[min(r.count-1,k.eco?1:2)]
     }
   }
   if(window.StPaulGrounds?.paths)for(const [,points] of window.StPaulGrounds.paths.slice(0,2))
     aisle('stpaul',points.map(([x,z])=>CityGeo.rotate(x,z,-.00673)),17.323,'walk',1.071,.173,10.64)
   if(window.VanderbiltSummit&&window.VanderbiltPlaza?.local){
     const p=window.VanderbiltPlaza
     const gallery=(h,line,step=8.41)=>aisle('oneVanderbilt',line.map(([u,v])=>[u+p.du,v+p.dv]),step,'walk',.981,.206,p.Y+h+1.655)
     gallery(319.4,[[6.915,9.641],[6.915,14.431],[12.739,14.431],[12.739,11.069]])
     gallery(319.4,[[-15.472,9.658],[-14.032,13.442],[-13.674,16.967],[3.723,16.967]],6.83)
     gallery(319.4,[[-14.993,-17.815],[-3.192,-17.815],[3.487,-16.132]],6.99)
     gallery(326.136,[[17.467,9.933],[11.312,10.087],[-12.717,10.087]])
     gallery(326.136,[[-19.267,4.26],[-19.267,-4.892],[-23.762,-4.892]])
     gallery(332.72,[[-19.492,-10.979],[-19.492,16.109],[-12.154,16.109]])
     gallery(332.72,[[-10.527,16.807],[8.195,16.807]])
   }
   for(const route of window.ApolloHouse?.routes||[])aisle('apollo',...route)
   if(window.GramercyGarden){
     const stroll=points=>aisle('gramercyGarden',points,22.014,'walkway',1.071,.225)
     stroll([[.816,23.64],[.816,15.725],[.762,7.061]])
     stroll([[.816,-22.984],[.816,-15.732],[.619,-6.878]])
     stroll(Array.from({length:23},(_,i)=>[.618+7.19*Math.cos(i*Math.PI/11),.28+7.058*Math.sin(i*Math.PI/11)]))
     stroll([[-54.481,.214],[-40.034,.153],[-34.222,.284]])
     stroll([[54.281,.362],[37.236,.071],[31.143,.221]])
   }
   if(window.DelacorteClock)aisle('parkSouth',[[125.61,4],[125.61,-22],[122,-27],[120.4,-31]],14.69,'walkway',1.11,.468)
   if(window.ChryslerCoffee)aisle('chrysler',window.ChryslerCoffee.aisles[1],6,'walk',.856,.107)
   aisle('tribecaBridge',[[-32,0],[30,0]],14.98,10.411,1.356,.66)
   aisle('libertyBridge',[[-38,0],[45,0]],11.717,10.987,1.274,.88)
   aisle('douglassBridge',[[-32,0],[31,0]],15.57,8.998,1.288,.69)
   if(window.WoolworthArcade?.build){
     aisle('woolworth',[[24.2,.75],[10.41,.68],[3.211,.711],[-.681,1.34],[-2.017,2.587],[-19.13,2.618]],16.74,.926,1.033,.136)
     aisle('woolworth',[[9.271,-13.975],[9.277,13.961]],15.11,.926,1.122,.136)
     for(const s of [-1,1])aisle('woolworth',[[18.937,s*11.482],[9.811,s*11.482],[9.814,s*4.877]],19.126,5.498,.779,.136)
   }
   for(const route of window.Victoria?.routes||[])aisle('victoria',...route)
   if(window.Landmarks?.gracePlaza){
     aisle('gracePlaza',[[-33.8,3.04],[30.49,3.04],[30.49,5.77],[31.83,5.77]],13.821,'walk',1.24,.283)
     aisle('gracePlaza',[[1.16,-15.1],[1.16,14.36]],14.3,'walk',1.168,.292)
     aisle('gracePlaza',[[-12.73,3.04],[-12.73,.01],[-4.92,.01],[-4.92,-6.16]],13.71,'walk',1.106,.196)
     aisle('gracePlaza',[[-28.19,-15.08],[-28.19,14.2]],14.3,'walk',1.247,.198)
   }
   if(window.ChryslerStreet&&window.HyattLobby){
     const {du,dv}=window.ChryslerStreet
     for(const [i,path] of window.HyattLobby.aisles.entries()){
       aisle('graybar',path.map(([x,z])=>[x+du,z+dv]),i===3?13.71:12.48,i===3?23.329:20.756,.926+.056*i,.151)
     }
   }
   if(window.Landmarks?.bergdorf)for(const [y,x,z,u,v] of [
     [.498,-45.64,-24.32,-20.15,-24.32],[.498,-34.42,12.72,-19.65,12.72],[.498,-38.131,26.11,-38.131,7.37],
     [-3.953,-34.416,15.5,-34.416,26.1],[6.514,-25.312,-9.95,-25.312,4.1],
     [18.937,-34.416,18.99,-25.196,18.99],[26.583,-34.416,-25.93,-17.143,-25.93]
   ])aisle('bergdorf',[[x,z],[u,v]],11.85,y,.907,.173)
   if(window.CityHallRotunda?.build){
     aisle('cityHall',[[-6.177,9.611],[-.777,9.608],[-.472,8.133],[-.35,5.811],[-.242,-4.741]],7.3,2.63,1.13,.247)
     aisle('cityHall',[[6.434,5.333],[3.03,5.329],[3.079,.659],[4.279,-.399]],7.61,2.63,1.08,.248)
     aisle('cityHall',Array.from({length:49},(_,i)=>[6.369*Math.cos(Math.PI*i/24),6.369*Math.sin(Math.PI*i/24)-4.842]),10.6,8.021,1.04,.211)
   }
   if(window.Landmarks?.twoBryant)aisle('twoBryant',[[0,-14.59],[0,14.879]],10.739,'walk',1.217,.307)
   if(window.CityHallRooms?.governor)
     aisle('cityHall',[[-6.819,12.55],[-4.567,12.638],[4.12,12.603],[6.517,12.511]],9.561,8.021,.986,.218)
   if(window.StuyvesantSquare?.active){
     const routes=[
      [[-71.18,-2.699],[-56.228,-2.937],[-53.423,-3.677],[-51.493,-7.991],[-48.793,-11.766],[-44.739,-13.517],[-42.694,-14.298],[-42.287,-19.427]],
      [[-13.79,-3.217],[-27.161,-3.217],[-32.332,-1.409],[-34.314,3.098],[-37.688,6.584],[-42.812,7.661],[-48.772,5.692],[-52.437,1.565],[-55.427,-3.197],[-71.118,-3.498]],
      [[-43.027,71.118],[-42.762,52.387],[-36.76,50.413],[-32.718,47.925],[-29.812,46.229],[-28.725,43.117],[-28.852,38.11],[-28.719,19.41],[-28.214,12.12],[-32.919,9.421],[-36.517,6.736],[-37.882,5.357]],
      [[13.741,-2.917],[28.279,-2.917],[32.717,-0.566],[35.283,3.399],[38.798,6.885],[43.429,7.215],[48.839,5.836],[52.291,0.399],[54.832,-2.831],[72.172,-3.574]],
      [[71.728,-2.547],[56.333,-2.976],[53.514,-4.364],[51.977,-8.399],[48.924,-11.576],[44.226,-13.827],[38.835,-12.718],[35.016,-10.027],[31.127,-4.971],[25.661,-3.791],[13.885,-3.721]],
      [[42.624,-72.793],[42.713,-64.791],[47.386,-65.648],[54.087,-65.065],[57.918,-62.168],[57.88,-57.056]],
      [[42.379,71.651],[42.052,63.77],[42.457,53.549],[37.98,51.99],[34.61,50.858],[31.716,48.681],[28.35,43.729],[28.076,37.578],[27.977,20.374],[27.922,13.527],[28.416,10.291],[30.735,7.949],[31.106,5.571],[32.917,1.427]]
     ]
     for(const line of routes)aisle('stuyvesantSquare',line,15.248,'walkway',1.163,.238)
   }
   aisle('library',[[61.77,-175],[61.77,-81.17]],8.613,'walk',1.216,.279)
   for(let i=59;i<=62;i++){
     const name='chelseaPier'+i,access=window.Landmarks?.[name]?.access
     if(!access)continue
     const {a,b,route,deck}=access
     aisle(name,route([[-39.315,a+(i===62?16.32:1.46)],[-39.315,b-1.46]]),12.743,deck,1.217,.398)
     if(i===59)aisle(name,route([[1.377,-57.31],[-37.162,-57.31],[-66.2,-57.31],[-71.174,-57.31],[-71.174,-62.16]]),14.36,deck,1.095,.27)
   }
   aisle('library',[[-61.77,-175],[-61.77,-76]],8.427,'walk',1.184,.279)
   if(window.CityHallRooms?.chamber){
     aisle('cityHall',[[21.928,-10.639],[22.511,-10.248],[22.931,.919],[21.818,1.084]],12.07,8.021,.97,.132)
     aisle('cityHall',[[14.222,-10.825],[12.136,-10.851],[11.999,-4.213],[12.126,1.169],[14.735,1.176]],10.5,10.877,.929,.165)
   }
   if(window.BryantDining)for(const [i,line] of window.BryantDining.aisles.entries())
     aisle('library',line,12.31,i===2?6.429:1.404,.873,.172)
   if(window.Pier62Carousel){
     const access=window.Landmarks?.chelseaCarousel?.access
     if(access)aisle('chelseaCarousel',access.route([[-62.98,-383.714],[-110,-383.714],[-260.6,-383.714]]),14.751,access.deck,1.203,.339)
   }
   for(const route of window.StudioMuseum?.routes||[])aisle('studioMuseum',...route)
   if(window.Landmarks?.stRegis){
     for(const [y,line] of [
       [.372,[[29.612,-23.148],[41.019,-23.148]]],
       [.372,[[41.242,-28.851],[41.242,-20.377]]],
       [.372,[[49.683,-21.328],[67.631,-21.328]]],
       [.372,[[53.551,-14.221],[53.551,-5.171]]],
       [.855,[[73.145,-21.328],[80.231,-21.328]]],
       [6.741,[[24.421,-21.338],[42.738,-21.338]]],
       [72.433,[[68.142,-23.349],[83.962,-23.349]]],
       [.088,[[23.914,-28.779],[23.914,-19.379]]]
     ])aisle('stRegis',line,13.623,y,.982,.171)
   }
   if(window.Landmarks?.municipal)for(const line of [
     [[-25.27,1.512],[-17.33,1.448],[-4.117,1.418],[12.087,1.291],[25.914,1.14]],
     [[-18.212,-27.834],[-18.313,-3.721],[-18.327,13.271],[-21.813,27.659],[-21.931,35.917]],
     [[-24.813,36.557],[-24.728,43.731],[-24.699,55.911],[-14.614,56.312],[-13.468,58.854]],
     [[-10.313,-9.609],[26.051,-9.414]]
   ])aisle('municipal',line,10.61,.052,1.129,.176)
   aisle('graceHall',[[0,1.32],[0,-9.34],[-10.087,-9.34]],12.814,'walk',1.029,.21)
   for(const route of window.HarlemKoch?.routes||[])aisle('harlemKoch',...route)
   aisle('sunyOptometry',[[0,3.3],[0,-13.18],[4.57,-13.18],[4.57,-14.557]],12.793,'walk',1.113,.17)
   aisle('sunyOptometry',[[-4.54,-11.22],[-4.54,-21.42],[-7.04,-21.42]],11.821,'walk',.846,.17)
   for(const [y,path] of window.LibraryHotel?.walks||[])aisle('libraryWay',path,12.79,y,.964,.143)
   for(const name of ['chelsea63','chelsea64','chelsea66a','chelsea66']){
     const a=window.Landmarks?.[name]?.access
     if(a)for(const path of window.ChelseaCove?.paths?.[name]||[])aisle(name,a.route(path),16.718,a.deck,1.141,.338)
   }
   const lanes=window.CloisterGallery?.routes||[]
   for(const [j,route] of lanes.entries()){
     const r=aisle('cloisters',...route)
     if(r){r.spread=0;r.clothes=museum;r.enclosed=j<lanes.length-2}
   }
   for(const [y,path] of window.LibraryCorners?.walks||[])aisle('libraryWay',path,12.79,y,.964,.143)
   if(find('fifthPeninsula'))for(const [y,x,z,u,v] of [
     [4.332,-46.792,-21.855,-39.384,-21.855],[4.332,-44.647,-14.931,-44.647,-3.06],
     [6.541,-19.711,-21.528,-19.711,-3.112],[10.493,-26.943,-20.918,-26.943,-11.768],
     [77.461,-23.961,-21.797,-23.961,-7.409],[84.233,-36.078,-23.12,-25.91,-23.12],
     [.061,-21.071,-25.748,-21.071,-5.171]]){
     const r=aisle('fifthPeninsula',[[x,z],[u,v]],12.81,y,.901,.111)
     if(r){r.clothes=museum;r.enclosed=true}
   }
   for(const route of window.CityFortTryon?.routes||[]){
     const r=aisle('fortTryonGarden',...route)
     if(r)r.spread=0
   }
   for(const [y,path] of window.LibraryMadison?.walks||[])aisle('libraryWay',path,12.79,y,.964,.143)
   if(find('fifthUniversity'))for(const [y,x,z,u,v] of [
     [2.459,-47.912,14.495,-38.872,14.495],[2.459,-33.038,14.489,-24.571,14.489],
     [2.459,-20.947,8.232,-20.947,18.462],[14.697,-49.446,14.98,-39.192,14.98],
     [14.697,-29.021,14.491,-20.298,14.491],[14.697,-49.096,23.08,-39.167,23.08],
     [14.697,-30.198,26.113,-20.681,26.113]]){
     const r=aisle('fifthUniversity',[[x,z],[u,v]],13.986,y,.823,.122)
     if(r){r.clothes=museum;r.enclosed=true;r.spread=0}
   }
   for(const route of window.CityFortBillings?.paths||[]){
     const r=aisle('fortTryonBillings',...route)
     if(r)r.spread=0
   }
   for(const route of window.CentralTracks?.walks||[]){
     const r=aisle('central',route,13.74,.075,1.177,.195)
     if(r){r.enclosed=true;r.spread=0;r.trackFloor=window.CentralTracks.floorAt}
   }
   for(const [name,routes] of Object.entries(window.Midriver?.paths||{}))for(const [y,path] of routes){
     const pavilion=name==='intrepid'&&(y===17.454||y===21.625)
     const r=aisle(name,window.Landmarks[name].access.route(path),pavilion?12.11:14.31,y,1.031,pavilion?.146:.288)
     if(r){
       r.enclosed=y===9.017||pavilion||name==='cruise88';r.spread=0
       if(pavilion&&y===21.625){
         r.count=min(r.count,max(1,floor(2/r.streams)));r.gap=r.length/r.count
       }
     }
   }
   if(find('tweed'))for(const [radius,y,n] of [[3.117,.107,2],[5.992,4.56,4],[7.327,10.695,3]]){
     const path=Array.from({length:9},(_,i)=>{
       const a=(i+.5)*Math.PI/4,b=radius/Math.cos(Math.PI/8)
       return [b*Math.sin(a),-3.47+b*Math.cos(a)]
     })
     const r=aisle('tweed',path,16*radius*Math.tan(Math.PI/8)/n,y,.882,.106)
     if(r){r.clothes=museum;r.spread=0;r.enclosed=true}
   }
   const coach=find('sohoCoach')
   if(coach){
     const y=(k.sohoGrade??k.height(0,0))+.031
     const r=aisle(coach,[[.28,-3.04],[.29,-8.82],[.29,-15.53]],13.53,y-coach.Y,.839,.124)
     if(r){r.clothes=museum;r.enclosed=true;r.spread=0}
     const [x,z]=coach.toWorld(1.91,-19.666)
     staff.push(Object.assign(crew.create(hash(1008020),5),{x,z,rest:true,role:'counter',dir:coach.b.ry,
       putAway:true,hand:-1,nod:.122,platform:y-k.height(x,z),aisle:'sohoCoach'}))
   }
   if(find('madisonDining')){
     const path=[[1.449,-24.374],[1.449,-17.949],[1.432,-11.379],[1.432,-6.017],[6.218,-6.017],[13.249,-6.017],[13.249,-9.911],[13.249,-12.738]]
     const serve=aisle('madisonDining',path,38.9,12.646,.965,.044)
     if(serve){serve.customStaff=true;serve.enclosed=true;serve.spread=0;serve.clothes=Array(16).fill(5)}
     const visitors=aisle('madisonDining',[[6.861,-6.666],[6.861,-9.99],[10.978,-9.99],[13.962,-9.99]],5.247,12.646,.782,.251)
     if(visitors){visitors.clothes=museum;visitors.spread=0;visitors.enclosed=true}
   }
   if(find('sohoCipriani')){
     const r=aisle('sohoCipriani',[[8.285,1.365],[8.285,-2.744],[10.636,-2.744],[10.636,-16.774]],11.11,'walk',.889,.137)
     if(r){r.enclosed=true;r.spread=0;r.clothes=museum}
   }
   for(const row of window.CityFortWashington?.paths||[]){
     const r=aisle('fortWashington',...row)
     if(r){r.enclosed=true;r.spread=0}
   }
   const rim=find('kerbs')?.p
   if(rim?.promenade&&rim.length>1)for(const [d,spacing,pace,sign] of [[1.87,46,1.073,1],[2.61,51,1.251,-1]]){
     const n=Math.ceil(rim.length/1.71)
     const pts=Array.from({length:n+1},(_,i)=>rim.promenade((i%n)*rim.length/n,d).slice(0,2))
     if(sign<0)pts.reverse()
     const r=aisle('kerbs',pts,spacing,'walk',pace,.044,15.462)
     if(r){
       r.closed=true;r.length=r.total;r.streams=1;r.gap=r.total/r.count
       r.clothes=summer;r.spread=.046
     }
   }
   for(const row of [...(window.AmnhHall?.routes||[]),...(window.AmnhOcean?.routes||[])]){
     const r=aisle('amnh',...row)
     if(r){r.enclosed=true;r.spread=0}
   }
   if(find('fifthEast54'))for(const [j,[grade,...line]] of [
     [-0.044,[15.288,-1.581],[15.192,0.831],[15.183,5.595],[15.876,6.97],[15.903,9.553]],
     [3.94,[12.475,5.757],[12.454,1.827],[9.533,1.772],[7.399,1.805],[7.39,5.654]],
     [3.94,[9.755,5.708],[9.65,7.399],[10.538,7.851],[10.529,10.693]],
     [-0.067,[40.184,28.977],[36.815,28.961],[33.576,28.964],[29.793,30.649],[22.413,30.804],[18.768,32.116]],
     [-0.067,[40.053,21.18],[36.934,21.178],[34.155,20.466],[31.414,20.347],[27.212,22.251]],
     [0.881,[-9.488,32.412],[-4.627,32.098],[5.577,31.797],[13.444,31.427]],
     [0.881,[13.54,33.846],[6.009,34.616],[-4.011,34.25],[-7.779,33.056]]
   ].entries()){
     const r=aisle('fifthEast54',line,14.53,grade,j<3?.835:1.144,j<3?.059:.187)
     if(r){r.enclosed=j<5;r.clothes=museum;r.spread=0}
   }
   const life=find('madisonLife')
   if(life)for(const line of [
     [[-54,-.87],[-19.865,-.87],[0,-.87],[19.865,-.87],[54,-.87]],
     [[54,.87],[19.865,.87],[0,.87],[-19.865,.87],[-54,.87]],
     ...[-19.865,19.865].map(u=>[[u,-22.2],[u,0],[u,22.2]])
   ]){
     const r=aisle(life,line,18.81,11.324-life.Y,1.16,.163)
     if(r){r.enclosed=true;r.clothes=museum;r.spread=0}
   }
   if(find('fifthSherry'))for(const [grade,...line] of [
     [.168,[-17.9,-6.35],[-14.458,-6.362],[-12.069,-6.498],[-8.638,-7.127]],
     [.168,[-12.232,-5.464],[-7.37,-5.587],[-4.515,-5.668],[-.276,-5.965]],
     [.168,[-16.598,2.876],[-12.726,2.932],[-7.42,2.88],[-4.95,2.754],[-4.666,.195]],
     [.168,[-15.505,5.918],[-11.427,5.875],[-8.013,5.913],[-4.621,5.9]],
     [62.406,[-.167,-6.098],[-5.772,-6.14],[-6.636,-5.798],[-6.726,-1.637],[-9.893,-1.476],[-13.416,-1.508]],
     [62.406,[-4.126,9.685],[-1.702,8.676],[1.369,8.762],[4.963,8.759],[5.193,10.939],[5.156,13.385]]
   ]){
     const r=aisle('fifthSherry',line,15.79,grade,.84,.046)
     if(r){r.enclosed=true;r.clothes=museum;r.spread=0}
   }
   if(window.SpruceStreet?.build)for(const path of [
     [[375.735,1257.136],[371.521,1270.482],[366.065,1285.736],[360.385,1302.923]],
     [[385.994,1260.511],[380.074,1279.111],[374.392,1295.789],[369.475,1306.811]],
     [[432.096,1278.334],[431.77,1286.271],[430.584,1295.693],[428.861,1304.662],[429.365,1316.838],[427.301,1325.513]]
   ]){
     const r=aisle('parkRow',path,19.581,'street',1.271,.272)
     if(r)r.spread=.091
   }
   if(window.ManhattanBridge?.promenade&&find('manhattanBridge')){
     const r=aisle('manhattanBridge',[[16.85,762],[16.85,-771]],36.52,'walk',1.287,.248,200)
     if(r){r.spread=.071;r.clothes=summer}
   }
   for(const [j,v] of (window.Gottesman?.routes||[]).entries()){
     const r=aisle('library',v,44,4.61,.779+.026*j,.096)
     if(r){r.enclosed=true;r.spread=0}
     if(r)r.visit=[[.59,5.49,1.346,-.27],[.48,4.263,-1.378,-.23],[.52,5.761,1.321,.134],[.676,4.797,-1.45,-.198]][j]
   }
   if(find('fifthPierre'))for(const [y,path] of [
     [0.147,[[-20.725,1.463],[-8.011,1.463]]],
     [0.147,[[-4.49,-11.923],[-4.49,5.395]]],
     [0.147,[[1.958,-7.492],[24.564,-7.492]]],
     [0.147,[[-25.685,-7.532],[-9.474,-7.532]]],
     [0.147,[[-33.449,-9.094],[-33.449,7.389]]],
     [6.303,[[-11.735,-0.034],[-4.029,-0.034]]],
     [6.303,[[2.71,0.015],[16.535,0.015]]],
     [6.303,[[16.98,-0.783],[16.98,-10.088]]],
     [4.521,[[-33.097,-10.485],[-33.097,11.317]]],
     [6.303,[[30.836,-11.586],[30.836,11.077]]]
   ]){
     const r=aisle('fifthPierre',path,16.5,y,.973,.145)
     if(r){r.enclosed=true;r.spread=0;r.clothes=museum}
   }
   // Wien Walk is a park path, absent from the municipal curb loops.
   // Follow its own centreline between the two gates. The vendor carts
   // narrow the free strip, so use two loose files here. Register last
   // to keep the existing tours' order and identities exactly stable.
   if(wien?.p.route?.length>5){
     const r=aisle(wien,wien.p.route.slice(1,-1),9.346,'walk',1.192,.689,1.655)
     if(r){
       r.promenade=r.lane*PI*5;r.wien=true;r.seed=hash(12025731)
       r.clothes=summer;r.spread=0
     }
   }
   // These side stair landings connect across the roof, 5.52 metres
   // above the arcaded walk. Keep this route on the upper paving.
   const terrace=find('bethesda')
   if(terrace){
     const deck=terrace.p.walk?.(0,54.72,7.712)??6.06
     const upper=aisle(terrace,[[-16,62.7],[-7.8,62.7],[-6.5,56.79],[-4.5,54.72],
       [5.9,54.72],[8.3,57.05],[8.3,62.95],[17,63.02]],8.2,deck,1.128,.394)
     if(upper){upper.spread=.04;upper.clothes=summer}
     parkWorker(terrace,terrace.p.vendor,2)
   }
   // The northern Sheep Meadow path sits on the surveyed paving.
   // Follow its west gates, then the short return at the junction.
   const sheep=aisle('isleSheep',[
     [-1222.3,-5829.6],[-1218.3,-5832.7],[-1211.5,-5838.6],
     [-1203.3,-5846.2],[-1189.2,-5859.3],[-1179.3,-5867.8],
     [-1168.3,-5876.6],[-1156.2,-5885.5],[-1143.1,-5894.7],
     [-1130.8,-5903.3],[-1119.2,-5911.1],[-1110.8,-5916.5],
     [-1108.5,-5918.5],[-1106.6,-5920.6],[-1107.7,-5922.1],
     [-1110,-5922.6],[-1117.4,-5922.8],[-1125.9,-5923]
   ],33,'street',1.168,.418)
   if(sheep){sheep.clothes=summer;sheep.spread=.046}
   // Keep the pool routes and their existing identities unchanged. Turn
   // back on the piles before each transition from timber to asphalt.
   const boardwalk=find('davisCenter')?.p.causeway
   if(boardwalk?.length>3){
     const marsh=aisle('davisCenter',boardwalk.slice(1,-1),17.6,'walk',1.03,.34,9.727)
     if(marsh)marsh.clothes=summer
   }
   // Gate of the Exonerated. Stay on grade from 110th to the lower
   // bend before the ramp and stairs at the Dana Discovery Center.
   const gate=aisle('isleMeer',[
     [-897.1,-9295],[-897,-9289.4],[-897.7,-9282.9],[-898.4,-9274.9],
     [-898.9,-9269.1],[-899.3,-9264.7],[-898.3,-9260.5],[-896.6,-9255.6],[-896.5,-9252.5]
   ],18,'street',1.188,.436)
   if(gate){gate.clothes=summer;gate.spread=.05}
   // Pulitzer Fountain. The two island paths meet just beyond each row
   // of planters. Round the returns before the hedges and pause beside
   // the basin, clear of the lamp bases on the inner walk.
   for(const s of [-1,1]){
     const points=[
       [16.82,-19.8],[16.82,12.61],[16.63,13.17],[16.15,13.56],
       [14.9,14.186],[9.759,14.549],[8.612,14.513],[7.41,13.812],
       [7.176,13.506],[7.303,13.065],[10.31,9.718],[11.97,4.92],
       [11.584,2.125],[11.584,-15.95],[11.685,-20.914],[12.212,-21.547],
       [15.54,-21.547],[16.19,-21.373],[16.65,-20.896],[16.82,-20.28],
       [16.82,-19.8]
     ].map(([x,z])=>[s*x,z])
     const r=aisle('pulitzer',points,16.78,'walk',1.21+.048*s,-.049,1.66)
     if(r){
       r.closed=true;r.length=r.total;r.streams=1;r.gap=r.total/r.count
       r.clothes=summer;r.spread=.103
       r.visit=s<0?[.721,3.672,-1.269,.068]:[.764,4.136,1.158,.085]
     }
   }
   // Inside the broad sidewalk along 200 Fifth. Keep the curb stream
   // and the gelato queue clear, including during end turns.
   if(park){
     const r=aisle('madisonSquare',[[-39.36,-119.67],[-39.25,-99.72],[-39.56,-91.24],
       [-39.58,-81.22],[-39.41,-63.12]].map(p=>park.origin(...p)),4.92,'street',1.184,.36)
      if(r){r.flow='shop';r.clothes=museum}
   }
   // The survey has no continuous path around the two opposite Bleecker
   // storefronts. Bend inland at the street trees, signal and hydrant.
   for(const line of [
     [[4.93,-17.86],[4.98,-13.28],[5.107,-9.32],[5.09,-6.77],[5.43,-5.17],[6.32,-4.165],[8.1,-3.976],[10.89,-4.179],[12.36,-4.334],[16.59,-4.02]],
      [[-6.52,-20.71],[-6.55,-16.27],[-6.57,-13.17],[-6.31,-7.69],[-6.28,-5.84],[-6.374,-5.356],[-6.67,-5.036],[-7.64,-4.496],[-9.11,-3.877],[-12.661,-4.084],[-15.388,-4.47],[-18.47,-4.14]]
   ]){
     const r=aisle('perry',line,5.26,'walkway',1.194,.308)
     if(r){r.flow='shop';r.clothes=museum}
   }
   // The Times Square restaurant and theatre have nine metres of
   // public walk. Keep a second tide between the queue and curb.
   const theatre=aisle('paramount',[[36.483,-27.83],[36.61,-19.34],[36.539,-4.024],
     [36.82,8.267],[36.782,17.19],[36.576,28.28]],4.97,'walkway',1.266,.372)
   if(theatre){theatre.flow='lights';theatre.clothes=museum;theatre.shopping=true}
   // Travellers split towards the platforms before reaching the clock.
   for(const s of [-1,1])terminal([[s*26.82,-11.43],[s*18.52,-11.28],[s*13.07,-12.42],
     [s*7.11,-14.21],[s*4.02,-19.8],[s*3.52,-24.65]],5.81,s<0?1.394:1.561,true,false)
   // These routes follow landmark paving that the street survey omits.
   // Keep opposing lanes between the ticket queues, fixed seats and curb.
   function publicWalk(name,points,spacing,pace,lane,flow='shop',grade='walk',large=false){
     const r=aisle(name,points,spacing,grade,pace,lane,2.24)
     if(!r)return
     r.flow=flow;r.enclosed=false;r.spread=0;r.clothes=flow==='park'?summer:museum
     r.plaza=large
     return r
   }
   publicWalk('theatres',[[58.82,-12.51],[58.771,8.1],[58.412,28.43],[58.747,43.42]],
     6.5,1.169,.43,'lights','walk',true)
   publicWalk('theatres',[[61.993,-12.24],[61.64,4.792],[61.529,23.91],[61.82,42.38]],
     7.1,1.341,.411,'lights','walk',true)
   // Steps and clear landings around the glass entrance on Fifth Avenue.
   // None of these paths crosses the steel rooflights used for seating.
   publicWalk('plaza',[[40.79,-35.06],[41.01,-22.11],[40.72,-9.8],[41.17,4.28]],
     5.17,1.192,.432)
   publicWalk('plaza',[[44.42,-22.96],[50.47,-22.24],[56.711,-22.57],[63.722,-23.136]],
     5.01,1.324,.392)
   publicWalk('plaza',[[44.67,-8.32],[51.53,-8.179],[57.481,-8.084],[64.122,-7.793]],
     5.69,1.255,.445)
   publicWalk('pulitzer',[[-20.414,-31.203],[-20.82,-22.21],[-20.716,-11.668],
     [-20.68,-1.61],[-20.89,11.846]],6.65,1.301,.391,'park')
   // The road at the eastern end of Perry narrows beside the front
   // steps. Preserve the stoops and the line of trunks by the curb.
   publicWalk('perry',[[65.71,-3.841],[76.69,-3.734],[87.56,-3.787],
     [93.58,-3.611],[102.28,-3.664]],6.23,1.109,.257,'street','walkway')
   // Two paths across the paved apron, clear of the flanking fences.
   publicWalk('cityHall',[[-23.16,25.358],[-9.39,24.475],[11.46,24.719],[22.81,25.981]],
     8.32,1.211,.404,'street','walkway')
   publicWalk('cityHall',[[-22.91,38.35],[-12.31,37.491],[6.721,38.96],[21.72,40.28]],
     9.89,1.173,.416,'street','walkway')
   const civic=publicWalk('civicPark',circle(0,0,9.482),7.718,1.109,.36,'park')
   if(civic){civic.closed=true;civic.streams=1;civic.length=civic.total;civic.gap=civic.total/civic.count}
   publicWalk('seaport',[[-32.421,-35.161],[-31.51,-15.531],[-32.19,6.78],
     [-32.232,22.331],[-31.88,38.351],[-32.539,52.531]],7.62,1.205,.416,'park')
   // Loop round the Channel Gardens on the raised walk and approach
   // both ends of the skating rink without crossing the lower court.
   publicWalk('rockefellerPlaza',[[108.463,-11.627],[93.592,-11.229],[75.989,-11.608],
     [58.34,-11.346],[54.271,-11.163],[52.191,-10.376],[51.346,-8.347],
     [51.297,-3.463],[52.173,-1.212],[54.462,-.207],[65.24,-.063],
     [77.97,.317],[91.564,.181],[108.631,.336]],6.987,1.242,.415,'shop')
   publicWalk('rockefellerPlaza',[[9.35,-26.641],[8.823,-16.517],[9.428,-8.763],
     [9.092,1.141],[8.663,5.31],[9.272,13.763]],6.314,1.203,.367,'shop')
   // Bedford and Grove. Turn around the pair of curb posts on the
   // southwest side of the restaurant and leave both doors accessible.
   publicWalk('villageWest15',[[-1.516,-11.714],[-4.483,-6.932],[-7.248,-3.836],
     [-9.449,-.347],[-10.871,2.294],[-11.372,4.477],[-11.263,5.908],
     [-10.309,7.113],[-7.023,9.396],[-4.161,10.871],[-1.917,11.372]],
     6.148,1.071,.294,'street','walkway')
   // Fifth has a second pedestrian way along the outside of the
   // fountain benches. Across the avenue the sidewalk itself stays
   // below the glass-cube terrace and ends short of the E 58th stripe.
   publicWalk('pulitzer',[[21.051,-30.981],[20.924,-20.431],[21.062,-4.43],
     [20.92,7.745],[21.041,18.632]],4.045,1.257,.435,'street')
   publicWalk('plaza',[[37.29,-36.145],[37.051,-23.656],[37.204,-8.854],
     [36.918,1.234],[37.067,11.756]],4.279,1.349,.422,'shop','walkway')
   const avenue=window.BroadwayCycles
   if(avenue?.at){
     // The surveyed west sidewalk is route 10432. Across the bikeway,
     // follow the broad public strip between the shops and café tables.
     const line=[[10.9,7.18],[24.6,7.76],[36.2,7.54],[53.7,7.158],[68.23,7.476]]
     publicWalk('ladiesMile',line.map(p=>avenue.at(...p)),4.58,1.271,.486,'shop','street',true)
   }
   // Pier 26 rises over the tidal pool. Keep both foot contacts on the
   // actual deck, independent of the lower river and terrain elevations.
   const identity=(x,z)=>[x,z]
   const pierSite=(name,p)=>({name,Y:0,c:1,s:0,b:{x:0,z:0,ry:0},p:{walk:p.floor},
     toLocal:identity,toWorld:identity})
   const piers=k.world?.water?.piers
   if(piers?.footpaths){
     const {routes,stations}=piers.footpaths()
     const sites=new Map()
     for(const trail of routes){
       const {name,points,closed,twoWay}=trail
       const site=pierSite(name,piers)
       sites.set(name,site)
       const ring=closed?points.concat([points[0]]):points
       const wide=name==='Pier 25'
       const r=publicWalk(site,ring,wide?24.3:closed?15.6:11.63,closed?1.234:1.374,
         wide||twoWay?.391:.032,'park')
       if(!r)continue
       r.pierRoot=piers.root
       if(closed){
         r.closed=true;r.streams=wide||twoWay?2:1;r.length=r.total;r.gap=r.length/r.count
         r.drift=wide?.043:.118
         // Two different paces share the wider pitch-side walk. On the
         // narrow ecological pier, pause at the lookout over the Hudson.
         if(wide)r.speed[1]=15.22
         if(name==='Pier 26')r.visit=[.496,3.631,1.291,.041]
       }
     }
     paths.piers={sites,stations,root:piers.root}
   }
   if(park){
     // The existing walk through Worth Square follows Broadway on the
     // west edge. Another aisle connects the bistro to the north plaza
     // around the fenced monument. End clear of the bicycle turn.
     const path=[[-38.24,-162.07],[-39.12,-167.84],[-39.22,-174.85],
       [-39.47,-182.51],[-39.62,-191.14],[-40.49,-194.57],[-43.63,-197.43],
       [-47.52,-198.74],[-54.12,-198.88],[-59.56,-198.59]]
     const loop=publicWalk('madisonSquare',path.map(p=>park.origin(...p)),5.137,1.17,.414,'street','street')
     if(loop)loop.visit=[.47,3.492,1.314,-.241]
     // Jemmy’s Run. The public footpath follows the paved apron outside
     // the dog enclosures. Keep the leads away from gates and benches.
     const pathEast=[[-1.03,-201.18],[1.34,-197.23],[4.74,-191.58],
       [9.07,-185.14],[13.8,-177.01],[18.34,-169.75]]
     const stroll=publicWalk('madisonSquare',pathEast.map(p=>park.origin(...p)),8.774,1.027,.577,'park','street')
     if(stroll){
       stroll.pets=k.eco?[1]:[0,2];stroll.petSide=1
       stroll.clothes=[0,3,8,2,4,5,3,0,5,3,0,8,2,3,4,5]
     }
     // Follow the curved path beside the playground from the northern
     // entrance. Keep a lane open from Madison Avenue into the Oval.
     const northEast=[[90.36,-258.26],[94.33,-255.06],[98.51,-250.37],
       [102.71,-244.19],[104.94,-237.48],[104.41,-233.25],[104.66,-229.29],
       [105.77,-224.87],[105.49,-218.12],[105.31,-213.49],[103.65,-208.75],
       [102.43,-203.74],[100.43,-200.38],[96.39,-193.53],[91.55,-186.5]]
     publicWalk('madisonSquare',northEast.map(p=>park.origin(...p)),8.329,1.226,.412,'park','street')
   }
   // Each commuter terminal has a separate floating deck. Its public strip
   // runs beside the accessible centreline so all four gates stay clear.
   const east=window.CityEastLandings
   if(east?.footpaths){
     const {routes,stations}=east.footpaths()
     paths.landings=[]
     for(const {name,key,x,z,points,range} of routes){
       const owner=find(key),pier=east.piers.find(p=>p.key===key)
       if(!owner||!pier)continue
       const site=pierSite(name,east),busy=key==='east34Landing'
       const dock={x,z,range:range||106,owner,pier,sites:new Map([[name,site]]),
         stations:stations.filter(q=>q.key===key)}
       paths.landings.push(dock)
       const r=publicWalk(site,points,busy?5.662:7.502,busy?1.371:1.269,.414,'landing')
       if(r)r.landing=dock
     }
   }
   // A few walkers traverse the open Mews. The centre of the carriageway
   // is clear of gate swings, sightseers, the cobbled gutters and stoops.
   const mews=publicWalk('washingtonMews',[[14.76,-79.76],[41.08,-81.64],[65.93,-83.01],
     [91.27,-84.84],[117.04,-86.71],[126.92,-87.25]],32.4,1.103,.619,'park','walkway')
   if(mews){mews.seed=hash(4147005);mews.spread=.092;mews.visit=[.347,4.94,1.308,-.282]}
   if(park){
     // 172–186 Fifth. Leave the mapped outer lane by the curb. A
     // shopper slows by the lit window on the way down the inner row.
     const path=[[-40.64,-29.204],[-40.68,-19.429],[-40.487,-14.946],
       [-40.552,-5.084],[-40.51,9.75],[-40.394,15.28],[-40.59,28.08]]
     const shoppers=publicWalk('madisonSquare',path.map(p=>park.origin(...p)),5.719,1.173,.367,'shop','street')
     if(shoppers)shoppers.visit=[.248,2.73,-1.132,.178]
     // The short walk on E 22nd passes the residential lobby, to
     // the street side of both brick planters.
     const lobby=[[52.829,24.84],[58.33,25.011],[64.532,24.869],[68.944,24.955]]
     publicWalk('madisonSquare',lobby.map(p=>park.origin(...p)),7.71,1.218,.388,'street','street')
   }
   // Append the Merchants’ Gate paths to preserve earlier route identities.
   for(const [i,points] of (window.Landmarks?.columbus?.gateWalks||[]).entries())
     aisle('columbus',points,7.836+.49*i,'walk',1.027+.144*i,.361)
   // Across the south plaza, between the station headhouse and
   // the chess boards. The raised paving continues to both ends.
   publicWalk('union',[[-38.6,67],[-35.85,76.39],[-32.25,82.22],[-26.875,87.64],
     [-22.515,91.71],[-15.98,96.63],[-9.82,103.73],[-4.82,113.54]],8.211,1.316,.364,'street',.035)
   // Enter Hearst Plaza from the two existing shaded corridors.
   for(const [i,points] of (window.Landmarks?.lincoln?.plazaWalks||[]).entries())
     aisle('lincoln',points,12.414+i*.813,'walk',1.121-i*.115,.358)
   // Astor Place. Two pedestrians pass between the cafe tables and
   // the subway kiosk, then arc back toward the north sidewalk.
   publicWalk('astorPlace',[[301.62,-1133.21],[301.74,-1138.9],[301.62,-1144.1],
     [301.07,-1145.12],[298.11,-1146.94],[297.09,-1148.06],[296.82,-1151.84]],10.1,1.221,.366,'street','street')
   // Give each visitor room to finish looking and move on. Count the
   // deceleration, actual pause and acceleration once per lap. Otherwise
   // a close follower can reach the exact same stop before it clears.
   for(const r of paths.values())if(r.visit&&r.count>1){
     const speed=r.speed[0],space=11.25
     const hold=(r.visit[1]+.917)*speed
     const room=(r.length-space*r.count)/(r.count-1)
     const duration=min(hold,max(speed*1.21,room))
     if(duration<hold)r.visit[1]=duration/speed-.917
     r.gap=(r.length+duration)/r.count
     r.phaseRange=min(.68*r.gap,max(0,r.gap-duration-space))
   }
   stats.aisles=id-2000000
 }
 function replaced(x,z){
   if(x> -494&&x< -480&&z> -827&&z< -805&&k.world?.motion?.a?.reserves?.(x,z))return true
   if(x< -3260&&z< -17600&&window.Landmarks?.henryHudson?.maskFurniture?.(x,z))return true
   if(window.Landmarks?.broadwayBridge?.maskFurniture?.(x,z))return true
   for(const m of masks){
     if(x<m.left||x>m.right||z<m.top||z>m.bottom)continue
     const [u,v]=m.site.toLocal(x,z)
     if(u>m.x&&u<m.u&&v>m.z&&v<m.v&&(!m.inside||m.inside(u,v)))return true
   }
   if(x>195&&x<312&&z>1860&&z<1942)for(const l of streetAisles){
     let a=x-l.x,b=z-l.z
     let t=min((l.end-l.s)*l.f,max(0,l.dx*a+l.dz*b))
     if((a-l.dx*t)**2+(b-l.dz*t)**2<2.25)return true
   }
   return false
 }
 // The shared renderer adds its own terrain sample to platform. Subtract
 // that datum for custom floors, including absolute-Y bridges over relief.
 // Limit each projected receiver to its current landing. Ask the same
 // walk plane that positioned the feet, including its floor-selection hint.
 // Only visible close actors on special routes call this, and smooth planes
 // can reuse their tangent until the visitor advances another 11 cm.
 function deckFit(o){
   const f=o.contactFit??={x:Infinity,z:0},x=o.x,z=o.z
   if((f.x-x)**2+(f.z-z)**2<(f.clipped?.000144:.0121)&&abs(f.y-o.ground)<.016)return f
   const site=o.contactSite,hint=o.contactHint
   f.x=x;f.y=o.ground;f.z=z
   const along=sin(o.dir),into=cos(o.dir),span=.44
   const delta=(u,v)=>{
     if(!site){
       const y=k.world.measure(x+u,z+v)
       if(y==null)return -1
       const lift=(y===0||y===-.19)?k.shared?.cityRamp?.(x+u,z+v,y)??y:y
       return (k.height?.(x+u,z+v)||0)+lift-o.ground
     }
     const h=survey(site,x+u,z+v,hint)
     return Number.isFinite(h)?site.Y+h-o.ground:-1
   }
   const a=delta(along*span,into*span),b=delta(-along*span,-into*span)
   const c=delta(into*span,-along*span),d=delta(-into*span,along*span)
   const jump=(p,q)=>max(abs(p+q),abs(p)*.67,abs(q)*.67)
   const j=jump(a,b),l=jump(c,d)
   f.clipped=max(j,l)>.061
   const forward=j>.061?0:(a-b)/(2*span),cross=l>.061?0:(c-d)/(2*span)
   f.sx=forward*along+cross*into
   f.sz=forward*into-cross*along
   if(f.clipped){
     f.dx=j>=l?along:into
     f.dz=j>=l?into:-along
     function edge(s){
       let lo=0,hi=span
       if(abs(s>0?(j>=l?a:c):(j>=l?b:d))<.052)return 1.8
       for(let i=0;i<4;i++){
         const m=(lo+hi)*.5
         if(abs(delta(s*m*f.dx,s*m*f.dz))<.052)lo=m
         else hi=m
       }
       return lo
     }
     f.front=edge(1);f.back=edge(-1)
   }
   return f
 }
 // Reuse the registry's world-to-local basis at the deck and shoe
 // samples. Small stand-alone test registries still provide only toLocal.
 function survey(site,x,z,hint,track){
   if(site.c===undefined){
     const p=site.toLocal(x,z)
     return track?track(p[1]):site.p.walk(p[0],p[1],hint)
   }
   const dx=x-site.b.x,dz=z-site.b.z
   const v=dx*site.s+dz*site.c
   return track?track(v):site.p.walk(dx*site.c-dz*site.s,v,hint)
 }
 function place(o,r){
   const {x,z}=o
   const site=r.site
   if(!site){
     if(r.platform!==undefined)return true
     if(replaced(x,z))return false
     // An ordinary sidewalk turn may pass through a dropped landing.
     // Clear the offset as soon as the actor leaves the lowered flags.
     if(r.id<1000000){
       const lip=k.shared?.cityRamp?.(x,z,0)
       const bank=z< -6100&&z> -6240&&x> -1010&&x< -831?window.Landmarks?.bethesda?.groundDelta?.(x,z)||0:0
       o.platform=bank>0?bank:lip<0&&k.world?.measure?.(x,z)===0?lip:0
       o.floorProbe=o.platform<0?deckFit:null
     }
     return true
   }
   o.fixedFloor=typeof r.grade==='number'
   o.floorProbe=null
   if(r.grade==='street'||r.grade==='walkway'){
     if(site.name==='washingtonMews'){o.platform=site.p.laneTop;return true}
     if(site.name==='seaport'&&r.riverWalk){o.platform=.066;return true}
     if(r.grade==='street'&&(site.name==='seagram'||site.name==='lever'||site.name==='madisonSquare'||site.name==='catbird'||site.name==='parkRow')){
       const deck=site.p.walk&&survey(site,x,z,r.hint)
       if(Number.isFinite(deck)){
         o.floorProbe=deckFit;o.contactSite=site;o.contactHint=r.hint;o.fixedFloor=true
         o.platform=site.Y+deck-(k.height?.(x,z)||0)
         return true
       }
     }
     const bank=z< -6100&&z> -6240&&x> -1010&&x< -831?window.Landmarks?.bethesda?.groundDelta?.(x,z)||0:0
     if(bank>0){o.platform=bank;return true}
     const street=k.world.measure?.(x,z)
     if(street==null||street<-.28)return false
     o.platform=street
     return true
   }
   const h=r.trackFloor||r.grade==='walk'?survey(site,x,z,r.hint,r.trackFloor):r.grade
   if(!Number.isFinite(h)&&(site.name==='flatiron'||site.name==='eataly')){
     // The turn is on the public sidewalk just beyond each sill.
     o.platform=site.Y-(k.height?.(x,z)||0);o.fixedFloor=true;return true
   }
   if(!Number.isFinite(h))return false
   o.flatCourt=site.name==='library'||site.name==='deutscheBankCenter'||site.name==='columbus'||site.name==='union'||site.name==='washington'
   if(r.grade==='walk'){o.floorProbe=deckFit;o.contactSite=site;o.contactHint=r.hint;o.fixedFloor=true}
   o.platform=site.Y+h-(k.height?.(x,z)||0)
   return true
 }
 function tile(records,group,detail=0){
   dispose(group)
   if(detail||!records?.length)return
   const list=[]
   for(const rec of records)if(rec.length>=9&&rec[4]){
     // The pre-plaza centreline of the west sidewalk cuts through
     // Stone Street's tables. The continuous raised path replaces it.
     if(rec[2]===35266&&rec[0]===447.2&&rec[1]===2123.8&&window.Landmarks?.stoneStreet)continue
     list.push(piece(rec))
   }
   owners.set(group,list)
 }
 // A real stop on a closed time cycle, rather than a random chance each
 // frame. Integrate the ease-in and ease-out of a stride so paused feet
 // remain planted. The same pose is recovered after unloading a district.
 function linger(o,r,clock){
   const [fraction,seconds,turn,tilt]=r.visit
   const at=fraction*r.total,speed=r.speed[0]
   const ease=.917*speed,hold=seconds*speed,cycle=r.length+hold+ease
   const elapsed=o.phase+speed*clock-at,laps=floor(elapsed/cycle)
   const u=elapsed-laps*cycle,move=u-hold
   let v=1,traveled
   if(move<=0){v=0;traveled=0}
   else if(move<ease||u>cycle-ease){
     const depart=move<ease,f=(depart?move:cycle-u)/ease
     v=f*f*(3-2*f)
     const segment=ease*f*f*f*(1-.5*f)
     traveled=depart?segment:r.length-segment
   }else traveled=move-ease*.5
   const interest=1-v
   o.walkWeight=v
   o.aisleTurn=turn*interest
   o.aisleNod=tilt*interest
   return at+traveled+laps*r.length-o.phase
 }
 // Both members of a pair share a pace and a slightly wandering centre,
 // but walk an independent stride. The outer member travels farther on a
 // turn. Integrate the true length of both semicircles into foot phase.
 function promenade(o,r,i){
   const n=i&~1,h=hash(r.seed+n*29+1709)
   const side=(i===n?-1:1),t=(h>>>16)/65536
   if(!r.wien&&n+1<r.count&&(h&255)<128){
     o.company=-side
     o.passPair=side<0?{}:r.actors[n].passPair
     o.mallHalf=.414+.056*t
     o.mallLead=side*((h>>>11&31)-15.5)*.0097
     o.mallLane=r.lane+side*o.mallHalf+((h>>>8&15)-7.5)*.009
     o.mallDrift=t*PI*2
     o.phase=(n+.691+.607*t)*r.gap+o.mallLead*10
     o.talk=true
     o.pairPhase=o.mallDrift+(side>0?PI:0)
   }else{
     const u=(o.id>>>14&255)/255
     o.mallLane=r.wien?.569+.238*u:.814+.503*u
     o.mallDrift=o.delay
   }
   o.mallWave=r.wien?.127:o.company?.103:.207
   o.mallArc=(o.mallLane-r.lane)*PI*5
 }
 function promenadeStep(o,r,d,at,walk,clock){
   const path=o.phase+walk,turnaround=r.promenade
   // Quarter arcs occur at each end of both directions. The partial
   // lap spans one quarter, a full return bend and another quarter.
   const arcs=4*floor(path/r.length)+min(at/turnaround,1)+
     max(0,min(2,1+(at-r.total)/turnaround))+max(0,1-(r.length-at)/turnaround)
   o.mallDistance=walk+arcs*o.mallArc
   const clear=min(d,r.total-d)-turnaround
   const drift=min(1,max(0,clear/48))
   return o.mallLane+mallWave(o,clock)*drift*drift*(3-2*drift)
 }
 function mallWave(o,t){
   return o.mallWave*(.608*sin(t*.396+o.mallDrift)+.391*sin(t*.183+o.mallDrift*4.73))
 }
 // Wien Walk bends at the carts. A tangent projected several steps
 // ahead can put a stationary visitor on the wrong side of the lane.
 // Measure their actual offset once, shared by both walking directions.
 function wienSide(r){
   if(eye.x!==r.cameraX||eye.z!==r.cameraZ){
     const [x,z]=r.site.toLocal(eye.x,eye.z),line=r.site.p.route
     let i=1
     while(i<line.length-1&&line[i][1]>z)i++
     const [u,v]=line[i-1],slope=(line[i][0]-u)/(line[i][1]-v)
     r.cameraSide=(u-x+slope*(z-v))/hypot(1,slope)
     r.cameraX=eye.x;r.cameraZ=eye.z
   }
   return r.cameraSide
 }
 // On the broad Mall, pass together if the camera is outside the group.
 // Open a gap if it is already between both companions. Commit to that
 // side at the start of the pass so the walkers don't dodge back and
 // forth. Outside the central straight the measured turn takes priority.
 function passOnPromenade(o,r,dx,dz,dir,d,t,lane){
   const X=o.x-eye.x,Z=o.z-eye.z,turnaround=r.promenade
   if(X*X+Z*Z>64||k.flying||min(d,r.total-d)<turnaround||abs(eye.y-(k.height?.(o.x,o.z)||0)-1.66)>1.33){
     if(o.clearance||o.avoidYaw){o.clearance=0;o.avoidYaw=0}
     return
   }
   const observer=r.wien?wienSide(r)*dir:0
   const across=r.wien?lane-observer:(X*dz-Z*dx)*dir
   const forward=(X*dx+Z*dz)*dir-(o.mallLead||0)
   const half=o.mallHalf||0,center=across+(o.company||0)*half
   const pair=o.passPair||o
   const elapsed=t-(o.avoidAt??t)
   const stale=o.avoidAt==null||elapsed<0||elapsed>.31
   if(elapsed<0||elapsed>.31){o.clearance=0;o.avoidYaw=0}
   o.avoidAt=t
   // Measure the group once. Account for the walk's small natural curve
   // at the instant they draw level so a nearly head-on walker chooses
   // the side they'll actually reach a few strides from now.
   if(pair.passAt!==t){
     if(!(pair.passAt<t&&t-pair.passAt<=.31)){pair.passSide=0;pair.passWeight=1}
     else{
       const dt=t-pair.passAt,rate=abs(center-pair.passMiddle)/dt
       // Don't chase a camera cutting across the stream. A passer moving
       // sideways faster than the walkers will already have cleared them.
       const weight=max(0,min(1,1.33-rate*1.61))
       pair.passWeight+=(weight-pair.passWeight)*min(1,dt*3.82)
     }
     pair.passMiddle=center
     pair.passAt=t
     if(!pair.passSide&&forward<.04&&forward> -5.32&&abs(center)<half+(r.wien?1.99:1.11)){
       const crossing=center+mallWave(o,t-forward/o.pace)-mallWave(o,t)
       pair.passSide=r.wien?(observer>.561?-1:1):abs(crossing)<half?2:crossing<0?-1:1
     }
   }
   if(!pair.passSide)return
   const split=pair.passSide===2,side=split?-o.company:pair.passSide
   const gap=split?side*across:side*center-half
   const ramp=max(0,min(1,(forward+5.17)/4.04,(4.61-forward)/3.99,(min(d,r.total-d)-turnaround)/34))
   const give=max(0,min(1,(r.wien?2.91:1.25)+gap*5))
   const limit=r.wien?(side>0?1.113-lane:lane-.018):r.passageRoom&&side>0?max(0,r.passageRoom-lane):.617
   // Leave the centre free for the opposing stream as they pass a
   // visitor standing on the outside lane of this narrow walk.
   const room=r.wien&&observer<-.48&&side>0?.642-lane:0
   const target=min(r.wien?.922:.617,limit,max(0,.624-gap,room))*ramp*ramp*(3-2*ramp)*give*pair.passWeight
   const prev=stale?target:o.clearance||0,dt=min(.125,max(0,elapsed))
   const distance=prev+max(-dt*.561,min(dt*.604,target-prev))
   const yaw=dt>.001?side*max(-.273,min(.273,(distance-prev)/(dt*o.pace))):0
   const old=o.avoidYaw||0
   o.avoidYaw=old+max(-1.56*dt,min(1.56*dt,(yaw-old)*min(1,dt*9)))
   o.clearance=distance
   o.yieldSide=side
   o.x+=dz*dir*side*distance
   o.z-=dx*dir*side*distance
   o.dir+=o.avoidYaw
 }
 const sample={t:0,d:0,dir:1,at:0,walk:0}
 // Lock each foot to an actual tread while planted. Track the centre of
 // the actor's current and next support, independent of frame rate. On
 // the landings a half-cycle boundary keeps the gait continuous as the
 // walker rounds either return and exchanges the uphill and downhill legs.
 function onStairs(o,r){
   const f=r.flight,step=f.run,side=-sample.dir
   const q=o.stairs??={amount:0,tread:step,rise:0,right:{},left:{}}
   const t=((o.x-f.x)*f.dx+(o.z-f.z)*f.dz)/step
   const edge=min(sample.d,r.total-sample.d)
   const phase=edge<12?(sample.d<r.total*.5?f.high-edge*.1/step:f.low+edge*.1/step):t
   const progress=edge<12?phase+(t-phase)*smooth(max(0,(edge-8.6)/3.4)):t
   const g=unit(.275+side*(progress-.5)*.5,1),n=round(t+side*2*(.275-g)-.5)
   const l=n+(g<.5?-side:side)
   const amount=smooth(min(1,max(0,(min(t,30-t)+3.26)/2.46)))
   q.amount=amount;q.rise=f.rise*side
   q.load=smooth(min(1,max(0,min(t+1.55,31.55-t)/2)))
   o.stride=2*step;o.gait=g
   if(!amount)return
   o.platform=f.y+f.rise*min(30,max(0,t+.5))-(k.height?.(o.x,o.z)||0)
   q.right.z0=side*(n+.5-t)*step;q.right.z1=q.right.z0+2*step
   q.left.z0=side*(l+.5-t)*step;q.left.z1=q.left.z0+2*step
   q.right.y0=f.y+f.rise*max(0,min(30,n+1))
   q.right.y1=f.y+f.rise*max(0,min(30,n+1+2*side))
   q.left.y0=f.y+f.rise*max(0,min(30,l+1))
   q.left.y1=f.y+f.rise*max(0,min(30,l+1+2*side))
 }
 function position(o,r,p){
   const {t,dir,at,walk}=sample
   let d=sample.d
   // Open sidewalks have a gentle outward arc at either end. The turn
   // remains inside the surveyed strip and goes back on the other side.
   let lane=r.promenade?promenadeStep(o,r,d,at,walk,t):r.lane??.388
   // Both streams tuck in over eleven metres beside the projecting
   // frontage. Their normal separation resumes as the walk opens out.
   if(r.id===8531&&d>258&&d<377)lane-=.134*min(1,(d-258)/31,(377-d)/31)
   if(r.spread){
     const drift=r.plaza?.48+.338*sin(2.71*o.delay)+.179*sin(t*.43+o.delay):.5+.29*sin(1.73*o.delay)+.2*sin(t*.47+o.delay)
     lane+=r.spread*drift*min(1,min(d,r.total-d)/29)
   }
   let side=dir*(lane+(r.promenade?0:r.drift*sin(t*.63+o.delay))),turn=0
   const radius=r.promenade||8.6
   if(!r.closed&&min(d,r.total-d)<radius){
     const q=d<r.total*.5?1:-1,s=min(d,r.total-d)
     const angle=(1-s/radius)*PI*.5
     d+=q*(radius-lane*10*sin(angle)-s)
     side*=cos(angle);turn=dir*q*angle
     if(d<p.start)p=r.ends.get(p.start)||p
     if(d>p.end)p=r.pieces.get(p.end)||p
   }
   const a=p.legs
   let lo=0,hi=a.length-1
   while(lo<hi){
     const j=(lo+hi)>>1
     if(d<a[j].end)hi=j
     else lo=j+1
   }
   const g=a[lo],begin=d-g.s,end=g.end-d
   let dx=g.dx,dz=g.dz
   if(begin<13.6||end<13.6){
     // Integrate the tangent over a short chord. Using a length-weighted
     // sum handles clusters of very short segments around curb returns.
     const base=min(begin,13.6)+min(end,13.6)
     dx*=base;dz*=base
     for(let q=-1;q<=1;q+=2){
       let left=13.6-(q===1?end:begin),j=lo,section=p
       while(left>0){
         j+=q
         if(j<0||j>=section.legs.length){
           if(j<0){
             section=r.ends.get(section.start||(r.closed?r.total:0))
             if(!section)break
             j=section.legs.length-1
           }else{
             section=r.pieces.get(section.end===r.total&&r.closed?0:section.end)
             if(!section)break
             j=0
           }
         }
         const h=section.legs[j],w=min(left,h.end-h.s)
         dx+=h.dx*w;dz+=h.dz*w;left-=w
       }
     }
     const length=hypot(dx,dz)||1
     dx/=length;dz/=length
   }
   const forward=begin*g.f
   o.x=g.x+g.dx*forward+dz*side
   o.z=g.z+g.dz*forward-dx*side
   o.dir=atan2(dx,dz)+(dir<0?PI:0)+turn
   // Match arm carriage to the real decimetre route speed. The stream
   // clock remains authoritative for foot phase and path occupancy.
   o.pace=r.speed[r.closed&&dir<0?1:0]*.1
   if(r.promenade){
     if(turn)o.pace*=lane/r.lane
     passOnPromenade(o,r,dx,dz,dir,d,t,lane)
     return
   }
   if(r.site||r.platform!==undefined||r.id>=1000000||k.flying)return
   // On a direct approach, gently pass on one side of the player.
   // Choose the side once and hold it through the pass. Only accept an
   // offset inside measured sidewalk, with clearance to the curb and lot.
   const visitor=k.roadActors?.foot
   const walking=visitor?.active
   const X=o.x-(walking?visitor.x:eye.x),Z=o.z-(walking?visitor.z:eye.z),D=X*X+Z*Z
   // A mounted visitor's camera can be metres behind the vehicle.
   // The pavement solver sees its actual swept path on the same tick.
   if(D>13||!walking&&(k.playerCar?.active||k.bikeRide?.riding)){
     o.yieldSide=0;o.clearance=0;o.avoidYaw=0;return
   }
   if(!k.world?.measure||abs((walking?visitor.y:eye.y-1.66)-(k.height?.(o.x,o.z)||0))>1.31)return
   const normal=(X*dz-Z*dx)*dir,along=(X*dx+Z*dz)*dir
   const elapsed=t-(o.avoidAt??t)
   if(elapsed<0||elapsed>.31){o.yieldSide=0;o.clearance=0;o.avoidYaw=0}
   o.avoidAt=t
   if(!o.yieldSide&&along<.02&&abs(normal)<.706)o.yieldSide=normal<-.102?-1:1
   if(!o.yieldSide)return
   const sign=o.yieldSide
   // A jogger closing fast can arrive before the other walker finishes
   // their sidestep. Allow normal reaction time for a walking approach.
   const motion=walking&&k.footMotion
   const approach=motion?-(motion.vx*dx+motion.vz*dz)*dir:0
   const late=approach>2.64?min(1,(approach-2.64)/2.44):0
   const bell=max(0,min(1,(along+3.45-1.27*late)/(2.32-.68*late),(2.1-along)/1.64))
   const request=min(.633,max(0,.686-normal*sign))*bell*bell*(3-2*bell)
   const prev=o.clearance||0
   const shift=prev+max(-.749*max(0,elapsed),min(request-prev,.823*max(0,elapsed)))
   const damp=min(1,max(0,elapsed)*7.55)
   o.avoidYaw=(o.avoidYaw||0)*(1-damp)
   o.dir+=o.avoidYaw
   if(shift<.0001){o.clearance=0;return}
   const u=dz*dir*sign,v=-dx*dir*sign
   for(let f=shift;f>=shift*.278;f*=.53){
     const x=o.x+u*f,z=o.z+v*f
     if(k.world.measure(x,z)!==0||k.world.measure(x+u*.236,z+v*.236)!==0||
        k.shopProps?.blocked?.(x,z,.314)||k.world.valid&&!k.world.valid(x,z)||replaced(x,z))continue
     o.x=x;o.z=z;o.clearance=f
     const lead=elapsed>.001&&elapsed<.19?sign*max(-.202,min(.202,.246*(f-prev)/elapsed)):0
     o.avoidYaw+=lead*damp
     o.dir+=lead*damp
     return
   }
   o.clearance=0
 }
 // During boarding the swing of the GT door occupies a short strip of
 // pavement, sometimes at a steep angle to the kerb. Intersect the
 // walker's forward ray with its padded rectangle at the same level.
 // The district circuits use the same clearance as the municipal walks.
 function doorRoom(o,door,X=o.x,Z=o.z){
   const x=X-door.x,z=Z-door.z
   if(abs(x)>4.6||abs(z)>4.6)return Infinity
   const fx=door.fx,fz=door.fz,u=x*fx+z*fz,v=x*fz-z*fx
   const L=door.halfLength+.35,W=door.halfWidth+.35
   if(abs(door.y-(k.height?.(X,Z)||0)-(o.platform||0))>=1.48)return Infinity
   if(abs(u)<L&&abs(v)<W)return 0
   const dx=sin(o.dir),dz=cos(o.dir),a=dx*fx+dz*fz||1e-12,b=dx*fz-dz*fx||1e-12
   const i=(-L-u)/a,j=(L-u)/a,m=(-W-v)/b,n=(W-v)/b
   const near=max(0,min(i,j),min(m,n))
   return near<=min(max(i,j),max(m,n))?near:Infinity
 }
 crew.doorRoom=doorRoom
 // Delay just the affected clocks. Replaying each missed metre at a
 // slightly brisker pace lets the walker rejoin the original schedule
 // without skipping a stride or snapping forward when the door closes.
 const waiting=new Map()
 let priorClock=-1,waitTime,waitDoor
 // The shoulder pass has already isolated the few pedestrians who
 // lack a clear detour. Reuse the open-door clock for their next step.
 function holdPavement(o,room){
   let w=waiting.get(o)
   if(!w)waiting.set(o,w={at:priorClock,rate:1,speed:max(.5,o.pace)})
   w.room=min(w.room??Infinity,room)
 }
 crew.holdPavement=holdPavement
 function yieldToDoor(clock,door){
   const dt=clock-priorClock
   if(dt<0||dt>1){
     for(const o of waiting.keys())o.walkWeight=undefined
     waiting.clear()
     return
   }
   if(door)for(const o of ordinary){
     if(abs(o.x-door.x)>4.6||abs(o.z-door.z)>4.6||waiting.has(o))continue
     waiting.set(o,{at:priorClock,rate:1,speed:max(.5,o.pace)})
   }
   waitTime=clock;waitDoor=door
   waiting.forEach(waitOne)
 }
 function waitOne(w,o){
     const clock=waitTime,dt=clock-priorClock,door=waitDoor
     // A tile can arrive after boarding begins. Let a walker whose
     // first sample is already inside walk back out on the same route.
     const gap=door?doorRoom(o,door):Infinity
     // Crossing avoidance is applied after this step. Brake against
     // both positions and keep the unshifted one as the rollback pose.
     const pass=o.passState?.time===priorClock?o.passState:null
     const base=door&&pass?doorRoom(o,door,pass.u,pass.v):Infinity
     const spare=w.room??Infinity,room=min(spare,gap===0?Infinity:min(gap,base))
     w.room=Infinity
     const speed=w.speed+.094
     const rate=min(1.18,w.rate+2.12*dt,Math.sqrt(3.44*max(0,room-.056))/speed)
     w.last=w.at
     w.at=min(clock,w.at+min(dt*rate,max(0,room-.041)/speed))
     if(spare===Infinity&&w.at>=clock-1e-8&&(!door||abs(o.x-door.x)>4.6||abs(o.z-door.z)>4.6)){
       waiting.delete(o)
       o.walkWeight=undefined
       return
     }
     if(dt>0)w.rate=(w.at-w.last)/dt
     w.x=pass&&base?pass.u:o.x;w.z=pass&&base?pass.v:o.z
     w.dir=o.dir;w.inside=gap===0
     w.avoidAt=o.avoidAt;w.yaw=o.avoidYaw;w.side=o.yieldSide;w.clearance=o.clearance
 }
 // Use the final paths before visual culling. Even a driver looking
 // away from a crossing can make contact with the same walkers.
 // Defer both shortlists until the first query of a driving frame.
 const pedestrians=[],localPeds=[]
 let pedCount=-1,localCount=0,pedX=0,pedZ=0,pedRange=0
 function remember(o){
   pedestrians[pedCount++]=o
   if(abs(o.x-pedX)<=pedRange&&abs(o.z-pedZ)<=pedRange)localPeds[localCount++]=o
 }
 function nearPeds(x,z,r,fn){
   if(pedCount<0){
     pedX=x;pedZ=z;pedRange=r+12;pedCount=localCount=0
     for(let i=0;i<ordinary.length;i++)remember(ordinary[i])
     if(seating?.standing)for(const o of seating.standing)remember(o)
     if(crossings?.lines)for(const line of crossings.lines)for(const lane of line.lanes)
       for(let i=0;i<lane.actors.length;i++)remember(lane.actors[i])
     // The continuously modelled SoHo circuits are separate from the
     // municipal records and hand off to the same crossing solver.
     if(abs(eye.x)<420&&eye.z> -690&&eye.z<435&&crew.people)
       for(let i=0;i<crew.people.length;i++)remember(crew.people[i])
     if(k.roadActors?.stats.active)for(const a of k.roadActors.active)
       if(a.stand>1.45)remember(a.o)
     pedestrians.length=pedCount;localPeds.length=localCount
   }
   const local=abs(x-pedX)+r<=pedRange&&abs(z-pedZ)+r<=pedRange
   const list=local?localPeds:pedestrians,n=local?localCount:pedCount,rr=r*r
   for(let i=0;i<n;i++){
     const o=list[i],dx=o.x-x,dz=o.z-z
     if(dx*dx+dz*dz>rr||o.shopFade<.075||k.roadActors?.hidden(o))continue
     const pace=o.rest?0:o.crosswalk?o.speed:o.pace??o.v??o.speed
     const y=(k.height?.(o.x,o.z)||0)+(o.platform||0)
     if(fn(o.x,o.z,sin(o.dir),cos(o.dir),pace||0,y,o)===false)return false
   }
   return true
 }
 // Keep the frequently changed fields in a consistent order across
 // all routes. Otherwise every site-specific option can make a new
 // object shape, forcing numeric updates through heap-allocated values.
 function onFoot(id,type,r){
   const o=crew.create(id,type)
   o.pathId=r.id;o.platform=r.platform||0
   o.x=0;o.z=0;o.dir=0;o.pace=0;o.phase=0;o.first=0
   o.fixedFloor=false;o.flatCourt=!!r.plaza;o.floorProbe=null
   o.contactSite=undefined;o.contactHint=undefined;o.contactFit=null
   o.aisle=undefined;o.passSite=undefined;o.enclosed=!!r.enclosed
   o.walkWeight=undefined;o.aisleTurn=undefined;o.aisleNod=undefined
   o.plaza=!!(r.plaza||r.station);o.plazaRoute=r.plazaIndex
   if(r.station){o.station=true;o.passSite=r.site}
   o.putAway=false;o.yieldSide=0;o.clearance=0;o.avoidYaw=0
   o.ground=0;o.d=Infinity;o.slopeX=0;o.slopeZ=0;o.rainLift=0
   o.lastPose=-Infinity;o.lastDir=0;o.turn=0
   o.lastFocus=undefined;o.focusYaw=0;o.focusPitch=0
   o.detailed=false;o.fieldLOD=false;o.passState=null
   return o
 }
 // The fare owns its position and distance walked. Keep one wardrobe
 // through the curb, boarding, the moving cabin and the destination.
 // It is a passenger, so never include it in traffic's braking queries.
 // A former passenger can still be heading up the block when a new
 // fare is hailed. Each one owns the same coat, features and gait for
 // the entire encounter. Retired passengers have no strong reference.
 const riders=new WeakMap()
 function passenger(q,offer,far){
   const {x,y,z,fx,fz,seed,mode}=q
   if(!Number.isFinite(x+y+z+fx+fz)||(x-eye.x)**2+(z-eye.z)**2>far*far||q.fade<=0)return
   let rider=riders.get(q)
   if(!rider||rider.seed!==seed){
     const id=hash((seed|0)^0x36b416ad)
     const o=crew.create(id,q.taxi?.outfit??[0,5,8][id%3])
     o.fare=o.putAway=true
     o.hand=-1;o.nod=.017;o.lookTo=0
     if(q.taxi){
       // The roof is low over the rear bench. Avoid shrinking a tall
       // pedestrian a head's length during the swing over the sill.
       const h=min(o.scale,o.type%2?.929:.974)
       o.stride*=h/o.scale
       o.width=min(.902,o.width*h/o.scale);o.scale=h
     }
     rider={seed,o,scale:o.scale,width:o.width,first:o.gait}
     riders.set(q,rider)
   }
   const {o,scale,width,first}=rider
   const seated=mode==='seated',walking=mode==='walk'
   o.x=x;o.z=z;o.dir=atan2(fx,fz)
   o.platform=y-(k.height?.(x,z)||0)
   o.taxi=q.taxi||null
   if(!o.taxi)q.voice=o.type%2?'female':'male'
   o.deliveryVoice=!o.taxi&&q.speakingCue?Math.min(1,q.speakingLevel||0):0
   o.taxiArrival=q.taxi?.bye?q:null
   o.rest=!walking;o.hail=mode==='hail'?q.taxi?.hail??true:q.taxi?.raise||false
   o.lookTo=q.taxi?q.taxi.look*q.taxi.glance*(seated?.30:.624):0
   o.fixedFloor=o.enclosed=seated
   o.seat=seated?q.seatHeight??.206:0
   o.stance=seated?0:.052
   const blend=o.seatBlend=seated?min(1,max(0,q.seatBlend??1)):0
   const fit=min(o.taxi?.932:.87,scale)
   o.scale=scale+blend*(fit-scale)
   q.scale=o.scale
   o.parcelBlend=seated?0:min(1,max(0,q.parcelBlend||0))
   o.parcelReach=q.parcelReach||null
   o.courier=q.departure?q:null
   o.courierThanks=q.thanks||0
   o.doorReach=q.doorReach||null
   o.rearSeat=!!q.rearSeat
   o.sill=q.sill||null
   o.width=o.taxi?width:width+blend*(min(.815,width*fit/scale)-width)
   o.pace=walking?max(0,q.pace??1.19):0
   o.walkWeight=walking?min(1,o.pace/.91):undefined
   o.gait=o.taxi?.walk?.gait??unit(first+(q.distance||0)/o.stride,1)
   o.shopFade=min(1,max(0,q.fade??1))
   stats.custom++;stats.actors++
   offer(o)
 }
 // Indoor aisles, isolated paths and concourses have no road traffic
 // queries. Let local footsteps follow these actors behind the camera
 // without introducing them into any of the collision shortlists.
 const station=[],custom=[]
 nearPeds.custom=custom
 function inHall(){
   if(!concourse||abs(eye.x-concourse.b.x)>145||abs(eye.z-concourse.b.z)>148)return false
   // Match the views through the bronze doors and the platform gates.
   // Outside the shell, a hidden concourse should take no pose slots.
   const [x,z]=concourse.toLocal(eye.x,eye.z),y=eye.y-concourse.Y,u=abs(x)
   return u<45.4&&z> -32.33&&z<43.45&&y<42.4&&(y>=-.13||z>=10.91&&z<=22.29)||
     z>35&&z<107&&u<4.11+max(0,z-39)*.332&&y>=-.1&&y<12+max(0,z-50)*.163||
     z< -26.036&&z> -131&&u<8.77&&y>-.341&&y<5.031
 }
 // The wardrobe and accessory choices happen once per actor. Keep that
 // path separate from the per-frame progress and foot placement loop.
 function createWalker(r,i,index){
   const {seed,gap,count}=r
   const h=hash(seed+index)
   const track=r.site?.name==='reservoir'
   const styles=r.clothes||(r.pierShow||r.riverWalk?summer:null)
   let type=track&&h%5!==0?6+((h>>>6)&1):styles?.[(h>>>13)&15]
   // Keep paired silhouettes distinct without advancing either
   // wardrobe's random stream or changing route and gait timing.
   if(r.promenade&&(i&1)&&r.actors[index-1]?.company&&type===r.actors[index-1].type){
     let slot=(h>>>17)&15
     while(styles[slot]===type)slot=(slot+1)&15
     type=styles[slot]
   }
   let o=onFoot(h,type,r)
   if(styles){
     o.lightLoad=(o.type===8||o.type===1)&&((h>>>6)&7)<(styles===summer?7:6)
     if((h&7)<6)o.putAway=true
   }
   if(r.customStaff){
     o.colors.set([.012,.015,.02],8)
     o.putAway=true;o.role='clerk';o.lightLoad=false
   }
   if(r.trading){
     for(let j=1;j<26&&![0,5,4].includes(o.type);j++)o=onFoot(hash(h+j),undefined,r)
     const c=new k.T.Color([0x36445b,0x303747,0x224c72,0x5b738f,0x41415a,0x8f3339,0x223546][(h>>>4)%7])
     o.colors.set([c.r,c.g,c.b],8);o.putAway=true
   }
   if(track&&h%5!==0){
     o.track=true
     o.stride=o.scale*(1.56+.087*o.relax)
   }
   const pick=h/4294967296
   o.phase=r.phaseRange===undefined?(i+.16+.68*pick)*gap:
     (i+.5)*gap+(pick-.5)*r.phaseRange
   if(r.plaza&&hash(seed+(i&~1)*73+37)%7<3)o.phase=(i+(i%2?.182:.818))*gap
   if(r.promenade)promenade(o,r,i)
   if(props&&r.luggage&&o.type!==1&&o.type!==6&&o.type!==7&&hash(h+811)%9<(r.station?2:4)){
     o.roller={side:o.type===4?-1:1};o.putAway=true
   }
   if(props&&r.pets?.includes(i)&&o.type!==1&&o.company!==1){
     o.lead={side:r.petSide||1,coat:hash(h+971)%6,mall:r.site.name==='mall',
       size:.836+.247*((h>>>8)&255)/255,feet:[{},{},{},{}]}
     o.putAway=true
   }
   // A minority of pedestrians with an empty hand carry coffee.
   // Keep route seeds and every other accessory independent.
   if(props&&!o.company&&!o.lead&&!o.roller&&!o.pocket&&!o.role&&
      !r.trading&&(!r.enclosed||r.station)&&o.type!==1&&o.type!==6&&o.type!==7&&
      (o.putAway||o.lightLoad||o.type!==4&&o.type!==8)&&hash(h+7421)%(k.eco?13:9)===3){
     o.takeaway={tumbler:true,side:o.type===4||h&256?1:-1,low:!!(h&1024),alpha:0}
   }
   o.ticket=hash(seed+(o.company?index&~1:index)+57289)/4294967296
   o.first=o.gait
   if(r.plaza||r.station||r.promenade||r.site)seating?.castWalker?.(o,r.actors,i,index,count)
   r.actors[index]=o
   return o
 }
 function collect(t,offer,far){
   listen(t)
   if(pedCount>0&&!k.playerCar?.active)pedestrians.length=localPeds.length=0
   pedCount=-1
   stats.near=stats.actors=0
   attendance(t)
   const rain=outdoors.rain
   if(crew.people&&(sohoFade||sohoRain!==rain||sohoRate!==outdoors.shop||sohoPeople!==crew.people)){
     sohoFade=false
     for(const o of crew.people){
       if(rain||sohoRain)rainGear(o,rain)
       o.ticket??=hash(451352+o.id)/4294967296
       o.shopFade=outdoors.fade(outdoors.shop,o.ticket,o)
       if(o.shopFade>0&&o.shopFade<1)sohoFade=true
     }
     sohoPeople=crew.people;sohoRain=rain;sohoRate=outdoors.shop
   }
   register()
   station.length=0
   let customCount=0
   paths.hall=inHall()
   stats.custom=0
   if(k.taxiDepartures)for(const a of k.taxiDepartures)passenger(a,offer,far)
   if(k.farePassenger)passenger(k.farePassenger,offer,far)
   // The departure keeps the same garment, gait phase and hands as the
   // approach. A recipient crossing the lane also owns the priority guard.
   if(k.courierDepartures)for(const a of k.courierDepartures){
      const item=a.departure.item
      const r=(a.x-eye.x)**2+(a.z-eye.z)**2
      if(item)item.visible=r>.315&&r<.893*far*far
      if(a!==k.farePassenger)passenger(a,offer,far)
   }
   // Tile paths, seated actors and crossings share a single exclusion at
   // the movable span. Test the final position rather than the path origin.
   const bridge=window.Landmarks?.broadwayBridge?.maskFurniture
   const offerGround=o=>{
     if(bridge?.(o.x,o.z))return
     if(o.crosswalk||o.cover)rainGear(o,rain)
     offer(o)
   }
   const clock=Number.isFinite(t)?t:(k.time?.value??k.time??0)
   const crossingReady=crossings?.prepare?.(clock)
   seating?.collect(clock,offerGround,far)
   const door=k.playerCar?.guardDoor
   if(door||waiting.size)yieldToDoor(clock,door)
   priorClock=clock
   ordinary.length=0
   const visible=far*far
   band?.collect(clock,offer)
   if(apollo?.current===0&&window.ApolloAct&&!show)show=window.CityPierBand?.(k,apollo,crew,window.ApolloAct)
   show?.collect(clock,offer)
   if(victoria?.current===0)window.CityHouseSeats?.collect(k,victoria,offer)
   if(stern?.current===0)window.CityHouseSeats?.collect(k,stern,offer)
   if(opera?.current===0)window.CityHouseSeats?.collect(k,opera,offer)
   if(apollo?.current===0)window.CityHouseSeats?.collect(k,apollo,offer)
   if(eye.y>19.8&&eye.y<61&&eye.x>921&&eye.x<1156&&eye.z>1469&&eye.z<1746){
     for(const o of concert)if((o.x-eye.x)**2+(o.z-eye.z)**2<visible){stats.custom++;stats.actors++;offer(o)}
   }
   for(const o of staff)if((o.x-eye.x)**2+(o.z-eye.z)**2<visible){
     if(o.parkWork){
       // An asynchronous landmark swap may still be warming its near
       // view. Keep the staff while either furnished view is actually
       // visible. A bare distant canopy has no counter or stool.
       const site=o.contactSite,g=site.group
       if(!g?.visible||g===site.cache?.get(2))continue
     }
     stats.custom++;stats.actors++;offer(o)
   }
   const nearby=candidates(far)
   for(let ri=0;ri<nearby.length;ri++){
     const r=nearby[ri]
     if(r.station&&!paths.hall)continue
     if(r.pierRoot&&!r.pierRoot.visible)continue
     if(r.landing){
       const {x,z,range,owner}=r.landing
       if(owner.current!==0||!owner.group?.visible||(eye.x-x)**2+(eye.z-z)**2>range*range)continue
     }
     if(r.pierShow&&eye.y<19.8)continue
     if(r.trading&&eye.y-r.site.Y<r.grade+.36)continue
     if(r.site&&typeof r.grade==='number'&&abs(eye.y-r.grade-r.site.Y)>far+2)continue
     const {total,count,streams,closed,parts}=r
     let close=false
     for(let pi=0;pi<parts.length;pi++){
       const p=parts[pi]
       const X=p.x-eye.x,Z=p.z-eye.z,reach=far+(p.end-p.start)*.051+.92
       if(X*X+Z*Z<=reach*reach){close=true;break}
     }
     if(!close)continue
     stats.near++
     const rate=r.flow?outdoors[r.flow]:1
     for(let s=0;s<streams;s++){
       const travel=r.speed[s]*clock
       for(let i=0;i<count;i++){
         const index=i+s*count
         const o=r.actors[index]||createWalker(r,i,index)
         if(r.flow){
           o.shopFade=outdoors.fade(rate,o.ticket,o)
           if(!o.shopFade)continue
         }
         const wait=waiting.size&&waiting.get(o),time=wait?wait.at:clock
         const walk=r.visit?linger(o,r,time):(wait?time*r.speed[s]:travel)+3*sin(.27*time+(o.mallDrift??o.delay))
         const at=unit(o.phase+walk,r.length)
         const dir=(closed?s:at>=total)?-1:1
         const d=dir>0?at:min(total-.00001,closed?total-at:2*total-at)
         let p=r.solo
         if(!p&&r.ordered){
           let lo=0,hi=r.parts.length-1
           while(lo<hi){const j=(lo+hi)>>1;if(r.parts[j].end>d)hi=j;else lo=j+1}
           p=r.parts[lo]
         }else if(!p){
           for(let pi=0;pi<parts.length;pi++){
             const q=parts[pi]
             if(d>=q.start&&d<q.end){p=q;break}
           }
         }
         if(p&&d>=p.start&&d<p.end){
           const X=p.x-eye.x,Z=p.z-eye.z,reach=far+(p.end-p.start)*.051+.92
           if(X*X+Z*Z>reach*reach)continue
           // Lateral drift is part of the gait. Freeze it along with
           // progress through the aisle once a visitor plants both feet.
           sample.d=d;sample.dir=dir;sample.t=r.visit?walk/r.speed[0]:time
           sample.at=at;sample.walk=walk
           position(o,r,p)
           if(r.visit){o.dir+=.585*o.aisleTurn;o.pace*=o.walkWeight}
           if(wait){
             // A corner or a player sidestep can enter the door even
             // when the last forward ray was clear. Hold the prior pose.
             if(door&&!wait.inside&&doorRoom(o,door)===0){
               o.x=wait.x;o.z=wait.z;o.dir=wait.dir
               o.avoidAt=wait.avoidAt;o.avoidYaw=wait.yaw
               o.clearance=wait.clearance;o.yieldSide=wait.side
               wait.at=wait.last;wait.rate=0
             }
             o.pace*=wait.rate
             o.walkWeight=min(1,wait.rate)
           }
           if((o.x-eye.x)**2+(o.z-eye.z)**2<=visible&&place(o,r)&&(r.site?.name==='broadwayBridge'||!bridge?.(o.x,o.z))){
             if(r.landing&&rain){
               const p=r.landing.pier
               // The route ends beneath the concave boarding canopy.
               // Stow the umbrella at the last uncovered ramp panel.
               const lip=p.gate-.21-(o.x-p.X)*p.dx-(o.z-p.Z)*p.dz
               o.rainClearance=smooth(min(1,max(0,lip/.797)))
               rainGear(o,lip<=0?0:rain)
             }else if(r.flow&&!r.enclosed)rainGear(o,rain)
             if(r.site){o.aisle=r.trading?'nyseFloor':r.pierShow?'pier17':r.site.name;stats.custom++}
             if(!wait||wait.rate>0)o.gait=unit(o.first+(r.promenade?o.mallDistance:walk)*.1/o.stride,1)
             if(r.flight)onStairs(o,r)
             stats.actors++
             const key=r.site?.name
             if(crossings&&(r.shopping||!r.site&&r.id<1000000||key==='avenueA'||key==='madisonSquare'||key==='mottCanal'||key==='mottBayard'||key==='perry'||key==='tompkinsSquare'||key==='pershingPlaza'||key==='gapstow'&&abs(o.platform)<.31||key==='columbia'||key==='mw115C'||key==='oneVanderbilt'&&r.grade==='walk'&&abs(o.platform)<.34)){
               o.passSite=r.site;ordinary.push(o)
             }else{
               custom[customCount++]=o
               if(r.station)station.push(o)
               else offer(o)
             }
           }
         }
       }
     }
   }
   custom.length=customCount
   if(station.length){
     crossings?.concourse?.(clock,station,seating?.standing)
     for(const o of station)offer(o)
   }
   if(!crossings?.collect(clock,offerGround,far,ordinary,crossingReady))for(const o of ordinary)offer(o)
 }
 crew.extra=collect
 function update(time,dt){
   // Normally the district's k.animate callback already rendered both.
   // Keep isolated city viewers functional without running two skin passes.
   if(crew.last!==time)crew.update(time,dt)
   if(outdoors.rain>.08&&crew.active&&k.scene&&!umbrellas)umbrellas=umbrellaBatch()
   umbrellas?.draw(dt)
   props?.draw(time)
 }
 function destroy(){
   umbrellas?.dispose();umbrellas=null
   props?.dispose()
   if(sohoRain)for(const o of sohoPeople||[])rainGear(o,0)
   sohoPeople=null
   band?.dispose();band=null;show?.dispose();show=null
   seating?.destroy()
   crossings?.destroy();ordinary.length=station.length=custom.length=0
   waiting.clear()
   if(crew.doorRoom===doorRoom)delete crew.doorRoom
   if(crew.holdPavement===holdPavement)delete crew.holdPavement
   pedestrians.length=localPeds.length=pedCount=localCount=0
   if(k.crossings===crossings)delete k.crossings
   for(const g of owners.keys())dispose(g)
   paths.clear();local.length=streetAisles.length=masks.length=landmarks.length=0
   shopAisles.length=0;districtCells.clear();districtLanes=null
   localX=shopX=Infinity
   stats.paths=stats.pieces=stats.actors=stats.custom=stats.near=0
   if(crew.extra===collect)crew.extra=null
   if(crew.streetCrowd===streetCrowd)delete crew.streetCrowd
   if(crew.bellGlance===bellGlance)delete crew.bellGlance
   if(crew.impactGlance===witness)delete crew.impactGlance
 }
 return {tile,dispose,update,destroy,stats,seating,crossings,nearPeds,streetRoom}
}

