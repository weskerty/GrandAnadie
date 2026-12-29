// Manhattan street forest. Source registry and species/health key in
// sources/trees.cjs. Everything here is shared for a whole city session.
// The airborne atlas and the street meshes use the same branch skeleton.
// Seed this locally so the canvas, bark and material paths cannot change
// branch locations. No per-tree geometry or additional instance attributes.
;window.CityCrownLayout=function CityCrownLayout(T,type,eco){
 let seed=19739+type*8943
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 const polar=(p,a,l,h)=>vec(p.x+l*Math.cos(a),p.y+h,p.z+l*Math.sin(a))
 const [trunk,riseMax,width,spread,droop]=[
   [2.07,7.77,2.57,1.15,.32], // open honeylocust fans
   [2.18,8.05,2.22,.92,.276],  // ascending linden/pear
   [2.46,8.16,1.82,.79,.2],  // upright ginkgo
   [2.28,7.92,2.49,1.109,.49]  // heavy plane/maple forks
 ][type]
 const shaft=[vec(0,-.115,0),vec(.009,.26,.007),vec(.027,1.32,.032),vec(.019,trunk,.041)]
 for(let i=0;i<6;i++){
   const u=(i+1)/6,arch=(type===2?.142:type===1?.38:.83)*u
   shaft.push(vec(arch*(.69+Math.cos(i*.95+type)*.48),trunk+u*(riseMax-trunk),-arch*(.76+.55*Math.sin(i*1.21+type))))
 }
 const limbs=[],sprays=[],gaps=[],high=[]
 function spray(p,a,q,b,curve=false){
   const angle=a+(r()-.5)*1.13
   const lift=type===2?.354:type===1?.179:type===0?-.014:.031
   const slope=Math.max(p.y<3.57?.04:-.86,lift+r()*1.83-.91)
   sprays.push({p,dir:vec(Math.cos(angle),slope,Math.sin(angle)).normalize(),q:q*(type===2?.907:1),b,curve})
 }
 const arms=eco?8:10
 for(let i=0;i<arms;i++){
   const u=i/arms,s=(type===2?u:Math.pow(u,1.22))*5.71
   const j=3+Math.floor(s),a=i*2.399+.68*r()+.46*type
   const root=shaft[j].clone().lerp(shaft[j+1],s%1)
   const reach=width*Math.sqrt(1-u)*(.76+.386*r())*(1+.24*u)
   const rise=([.269,.28,.24,.261][type]+r()*.314)*(riseMax-root.y)
   const q=polar(root,a+.573*(r()-.5),.489*reach,.586*rise)
   const t=polar(q,a-.869*(r()-.5),.532*reach,.414*rise)
   const joint=polar(root,a+.81*(r()-.5),reach*(.13+.14*r()),rise*(.21+.27*r()))
   const elbow=eco?null:polar(q,a+.63*(r()-.5),.25*reach,.09*rise)
   // Keep the two bends on each major limb, but let the centreline
   // continue through them. Abrupt changes of tangent read as snapped wood.
   if(elbow){
     joint.lerp(root.clone().lerp(q,.496),.58)
     q.lerp(root.clone().lerp(t,.49),.258)
     elbow.lerp(q.clone().lerp(t,.546),.627)
     // Lower wood curves up near the stem before turning out to
     // support its foliage. Keep the measured endpoints and allow
     // different bends on neighbouring forks.
     const turn=Math.sin(1.89*i+.73*type),lift=Math.cos(2.817*i+.29*type)
     const sway=(p,d)=>{p.x-=Math.sin(a)*d;p.z+=Math.cos(a)*d}
     sway(joint,(.068*turn+.025*lift)*reach)
     sway(q,.084*turn*reach)
     sway(elbow,.027*turn*reach)
     joint.y+=(.066+.062*lift)*rise
     q.y+=(.084+.041*lift)*rise
     elbow.y+=(.068+.02*lift)*rise
   }
   if(!eco){
     const shape=[root,joint,q,elbow,t],radii=[.084-.046*u,.058-.031*u,.043-.020*u,.029-.012*u,.0185-.009*u]
     // Most of the visible wood is in the three longest crotches. Keep
     // their tangents continuous through each fork; smaller twigs taper.
     if(i<3){
       const smooth=(p0,p1,p2,p3)=>p1.clone().lerp(p2,.5)
         .addScaledVector(p1,.0625).addScaledVector(p2,.0625)
         .addScaledVector(p0,-.0625).addScaledVector(p3,-.0625)
       const r1=radii[0]*.785+radii[1]*.215,r2=radii[1]*.415+radii[2]*.585
       limbs.push([[root,smooth(root,root,joint,q),joint,
         smooth(root,joint,q,elbow),q,elbow,t],
         [radii[0],r1,radii[1],r2,radii[2],radii[3],radii[4]],4])
     }else limbs.push([shape,radii,3])
   }
   else limbs.push([[root,q,t],[.062-.036*u,.04-.019*u,.0175-.007*u],i<4?4:3])
   // Collect open shoulders of low forks. Divert a few redundant
   // shoots from the leader to these shoulders. The attachment must be
   // on the branch itself, not suspended above its terminal foliage.
   if(i<(type===0?6:type===2?3:4)){
     const p=elbow||q
     const angle=a+(i%2?-.522:.586),lift=p.y<4.25?.527:.296
     gaps.push({p,dir:vec(Math.cos(angle),lift,Math.sin(angle)).normalize(),
       q:type===0?1.228:type===2?.85:1.061,b:.798+.024*i})
   }
   // Split fans at differing heights. One sheltered shoot points back
   // into the scaffold. Large branches remain legible between the layers.
   for(let l=0;l<4;l++){
     const s=l===0?root.clone().lerp(q,.69):!elbow?q.clone().lerp(t,(l-1)/2):l===1?q:l===2?elbow:t
     if(l===0&&!eco)s.copy(joint).lerp(q,.47)
     const angle=a+(l%2===0?-1:1)*(r()*.93+.49)
     const side=spread*(.423+r()*.653),h=Math.max(3.14-s.y,.163+r()*.965-droop)
     const end=polar(s,angle,side,h)
     // Reserve vertices for a complete ring at every fork. Omit bare
     // shoots and abbreviate the two shortest upper laterals instead.
     const midAngle=l===0&&!eco?angle+.58*r()-.17:angle
     if(l===0&&(i===1||i===4||i===6||type===2&&i%2))continue
     const start=l===3?.0185-.0062*u:l===2?.0248-.0061*u:.026-.005*u
      // A long, sunlit lateral needs a woody connection all the way
      // to its flowers. Keep short shoots fine and taper the longer
      // ones to a small supporting branch near the upper canopy.
      const exposed=Math.min(1,Math.max(0,(end.y-4.11)*.868))*
        Math.min(1,Math.max(0,(side*side+h*h-.325)*1.128))
      const tip=.0035+.0057*exposed
     if(!eco&&l===0&&i<8){
       const mid=polar(s,midAngle,side*.441,.723*h+.093)
        limbs.push([[s,mid,end],[.024,.017,tip],3])
     }else if(!eco&&l===3&&i<2){
       // Roll into the continuation instead of ending in an abrupt
       // elbow against the sky. The same joint anchors both fans.
       const mid=polar(s,angle+.196,side*.418,.637*h+.117)
       const lead=t.clone().sub(elbow)
       mid.lerp(t,.293).addScaledVector(lead,.149)
       t.addScaledVector(lead,-.122).lerp(mid,.092)
        limbs.push([[s,mid,end],[start,.0115,tip],3])
      }else limbs.push([[s,end],[start,tip],3])
     if(end.y>6.45&&side>.476)high.push(end)
     const light=.73+.19*u+.21*r()
     spray(end,angle,.82+.45*r(),light,true)
     spray(end,angle+(l%2?-1.61:1.26),.77+.46*r(),light+.027)
      if(exposed>.34&&h>.274&&l>1){
        // The sheltered side of a terminal fork droops back toward
        // the scaffold. The opposite fan retains its outward reach.
        const wing=sprays.at(-1),stem=s.clone().sub(end)
        wing.q=Math.max(wing.q,Math.min(1.361,stem.length()*.976))
        wing.dir.lerp(stem.normalize(),.602*exposed).normalize()
      }
     if(l!==1||type===1||type===3){
       spray(s,a+.79,1.134+.31*r(),.66+.34*r())
       // Fill the run from a fork to its terminal fan on long shoots.
       // The real woody stem alone can become subpixel against the sky.
       // Reorient an existing spray instead of adding more planes.
       const twig=end.clone().sub(s),len=twig.length()
       if(len>.72){
         const q=sprays[sprays.length-1]
         q.dir.lerp(twig.normalize(),.89).normalize()
         q.q=Math.max(q.q,len*1.46)
         q.slender=.73
       }
     }
     if(l===0||l===3){
       spray(s,a-1.5,.87+.49*r(),.72+.29*r())
       // The exposed side shoot on each low terminal fan carries its
       // own stem. It stays attached as the outer leaves turn edge-on.
       if(l===3&&i<2){
         const wing=sprays[sprays.length-1]
         const petiole=s.clone().addScaledVector(wing.dir,.359*wing.q)
         petiole.y-=.024*wing.q
         limbs.push([[s,petiole],[.015,.007],3])
       }
     }
   }
   if(!eco){
      // Lower angle shoots overlap the long inner fork; ginkgo leaves form
      // smaller groups on shortened laterals along the main leader.
      const a0=a+(i%2?-.73:.81)
      const lateral=polar(q,a0,1,type===2?.33:.12).sub(q).normalize()
      sprays.push({p:joint,dir:lateral,q:1.048+.23*(1-u),b:.783,slender:.73})
      if(type===2)sprays.push({p:root,dir:vec(Math.cos(a0),.43,Math.sin(a0)).normalize(),q:1.137,b:.714,slender:.77})
   }
 }
 for(let i=0;i<14;i++)spray(shaft[8].clone().lerp(shaft[9],r()),i*2.4,.8+.39*r(),.92+.18*r())
 for(let i=0;i<gaps.length;i++)sprays[sprays.length-13+i*2]=gaps[i]
 // Carry a few of the leader's closely spaced sprays over to the
 // exposed ends of the highest side branches. The drooping shoots
 // follow these joints through the live and distant deformations.
 high.sort((a,b)=>b.y-a.y)
 for(let i=0;i<3&&i<high.length;i++){
   const p=high[i],s=Math.sin(3.173*p.y+2.19*p.x+2.44*p.z)
   const angle=Math.atan2(p.z,p.x)+s*.73
   const dir=vec(Math.cos(angle),-.819+.294*s,Math.sin(angle)).normalize()
   sprays[sprays.length-14+4*i]={p,dir,q:1.046+.104*s,b:.836}
 }
 // Space out the outer storey. A few of the inner joints carry two
 // or more almost coincident sprays. Pair their shorter shoots with
 // exposed terminals, turned across the supporting limb. The total
 // mesh cost, attachment frame and lower clearances stay unchanged.
 if(!eco){
   const radius=p=>p.x*p.x+p.z*p.z
   const occupancy=new Map()
   for(const {p} of sprays)occupancy.set(p,1+(occupancy.get(p)||0))
   const donors=sprays.filter(({p,curve,slender})=>
     !curve&&!slender&&p.y>3.43&&p.y<7.39&&occupancy.get(p)>1&&radius(p)<3.49)
   donors.sort((a,b)=>radius(a.p)-radius(b.p)+a.q-b.q)
   const tips=limbs.map(([row])=>[row.at(-1),row.at(-2)])
     .filter(([p])=>p.y>3.797&&p.y<7.43&&occupancy.get(p)>=2&&radius(p)>(type===2?2.65:4.12))
     .sort(([a],[b])=>radius(b)-radius(a))
   let n=0
   for(let i=0;i<tips.length&&i<(type===2?5:9);i++){
     while(n<donors.length&&occupancy.get(donors[n].p)<2)n++
     if(n===donors.length)break
     const [p,q]=tips[i],e=donors[n++]
     occupancy.set(e.p,occupancy.get(e.p)-1)
     const turn=Math.sin(3.69*p.x+2.47*p.z+type)
     const side=i%2?-1:1
     const a=Math.atan2(p.z-q.z,p.x-q.x)+side*(1.681+.332*turn)
     e.p=p;e.b=.806+.094*turn
     e.q=.861+.137*turn
     e.dir=vec(Math.cos(a),.631*turn-.302+.261*side,Math.sin(a)).normalize()
   }
 }

 return {shaft,limbs,sprays}
}
// Skylight at each fork, before neighbourhood or building shadows.
// Compute once per reusable scaffold so that a shaded spray remains
// shaded when a side projection rotates into the overhead projection.
window.CityCrownLayout.exposure=function exposure(sprays){
 const centres=sprays.map(({p,dir,q})=>p.clone().addScaledVector(dir,.53*q))
 const gain=new Float32Array(sprays.length)
 for(let i=0;i<centres.length;i++){
   const c=centres[i]
   let shade=0
   for(let j=0;j<centres.length;j++){
     const e=centres[j],dy=e.y-c.y
     if(dy<.11||dy>3.85)continue
     const dx=e.x-c.x,dz=e.z-c.z,R=.51+.42*sprays[j].q+.13*dy
     const fall=1.-(dx*dx+dz*dz)/(R*R)
     if(fall>0)shade+=fall*fall*(1.-dy*.19)
   }
   gain[i]=.685+.469/(1.+.67*shade)
 }
 return gain
}
// Match NYC's measurement point, 54 inches above grade.
// The tree can be taller than its nearest template. Adjust the ring
// offsets instead of scaling the entire tree a second time.
window.CityCrownLayout.breast=function breast(d,height,radius,aspect,spread,soil){
 if(!(d>0))return 120
 const y=1.3716*8.8/height
 const r=y<.606?.133+.018*(.606-y)/.346:y<1.32?.121+.012*(1.32-y)/.714:
         y<2.21?.121-.012*(y-1.32)/.89:.109-.019*Math.min(1,(y-2.21)/.96)
 const base=soil?1+Math.min(.47,(spread-1)*.38):1
 const waist=2*r*radius*Math.sqrt(aspect)*base
 const t=Math.max(-.45,Math.min(.546,.962*(d/(.988*waist)-1)))
 return Math.round(120+t*240)
}
// Both tree tiers use the same local grading at Bethesda, the Mall,
// the Dairy, Kinderberg, Heckscher, Kerbs, the Lake and Wollman Rink.
// The general terrain sampler is unchanged.
window.CityCrownLayout.ground=function ground(k,x,z){
 const y=k.height?.(x,z)
 let extra
 if(y!=null&&k.height.woods&&z>=-8954&&z<=-8626&&x>=-1341&&x<=-1098)
   extra=window.CityNorthWoods?.terrainDelta(k.height,x,z)
 else if(y!=null&&x>=-1789&&x<=-1742&&z>=-5518&&z<=-5495)
   extra=window.Landmarks?.lincoln?.groundDelta?.(x,z)
 else if(y!=null&&z>=-5470&&z<=-5200&&(
   x>=-1060&&x<=-1008&&z>=-5304||
   x>=-660&&x<=-574&&z<=-5380||
   x>=-1313&&x<=-1214&&z>=-5380&&z<=-5292))
   extra=window.CitySouthArches?.terrainDelta?.(x,z)
 else if(x>=-756&&x<=-561&&z>=-6512&&z<=-6206){
   if(x>=-731&&x<=-566&&z<=-6264)extra=window.Landmarks?.kerbs?.groundDelta?.(x,z)
   if(!extra&&z>=-6309)extra=window.Landmarks?.pilgrimHill?.groundDelta?.(x,z)
 }
 else if(x>=-1143&&x<=-1031&&z>=-6217&&z<=-6116)extra=window.Landmarks?.cherryHill?.groundDelta?.(x,z)
 else if(x>=-1309&&x<=-1233&&z>=-6475&&z<=-6401)extra=window.Landmarks?.hernshead?.groundDelta?.(x,z)
 else if(x>=-1141&&x<=-970&&z>=-5478&&z<=-5334)extra=window.Landmarks?.heckscher?.groundDelta?.(x,z)
 else if(x>=-1020&&x<=-760&&z>=-6260&&z<=-5940)extra=window.Landmarks?.bethesda?.groundDelta?.(x,z)
 else{
   if(x>=-821&&x<=-728&&z>=-5608&&z<=-5510)extra=window.Landmarks?.dairyLawn?.groundDelta?.(x,z)
   if(x>=-918&&x<=-831&&z>=-5604&&z<=-5518)extra=window.Landmarks?.kinderberg?.groundDelta?.(x,z)
   if(x>=-856&&x<=-763&&z>=-5518&&z<=-5464){
     const deck=window.Landmarks?.wollmanDeck?.groundDelta?.(x,z)
     if(deck&&Number.isFinite(deck))extra=deck
   }
 }
 return Number.isFinite(extra)?(y||0)+extra:y
}
// The Pinetum and four small evergreen groups between Gapstow and
// Bethesda. These are existing park stems whose survey codes were
// deciduous proxies. The 2022 and 2024 leaf-off orthos agree on their
// crowns. The optional last bit chooses the more compact habit.
;(()=>{
 const south=window.CityCrownLayout.southernPines=[
   // North of Gapstow
   [-699.46,-5448.92],[-694.95,-5435.32],
   // West of Wollman
   [-853.02,-5477.69,1],[-847.27,-5474.76,1],
   // North of the Dairy
   [-797.35,-5663.31],[-793.21,-5658.32,1],[-795.71,-5646.54,1],
   [-790.78,-5651.38],
   // Footpath to Cherry Hill
   [-992.98,-6198.45,1],[-986.79,-6193.27],[-980.39,-6197.25],
   [-988.98,-6181.46,1],[-983.11,-6187.61,1],[-983.16,-6177.51]
 ]
 let rows,index
 const key=(x,z)=>Math.round(x*100)*262144+Math.round(z*100)
 window.CityCrownLayout.pine=(x,z)=>{
   if(z< -7150?x< -1240||x> -1070||z< -7320:
      x< -994||x> -694||z< -6199||z> -5435)return 0
   const data=window.Landmarks?.greatLawn?.pinetum
   if(!index||data!==rows){
     rows=data;index=new Map()
     for(const group of [south,data||[]])
       for(const [X,Z,compact] of group)index.set(key(X,Z),compact?2:1)
   }
   return index.get(key(x,z))||0
 }
})()
// Mature open pines hold their longest branches high on the shaft.
// Shorter specimens retain a tapered skirt with rising terminal shoots.
// Use this scaffold in plan as well as for the close folded boughs.
window.CityCrownLayout.pineLayout=function pineLayout(T,habit,eco){
 const {cos,sin,PI}=Math,compact=habit===2
 let seed=compact?1981327:618719
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 const levels=compact?[2.91,3.82,4.71,5.65,6.49,7.31,8.21]:[3.61,4.54,5.22,6.06,6.78,7.41,8.01]
 const shaft=[vec(0,-.115,0),vec(.002,.026,.001),vec(.009,.26,.007),vec(.018,.606,.013),vec(.027,1.32,.032)]
 for(let i=0;i<levels.length;i++){
   const u=i/6
   shaft.push(vec(.026+.06*sin(1.617*i)+.124*u,levels[i],.069*cos(1.448*i)-.093*u))
 }
 const limbs=[],sprays=[]
 for(let ring=0;ring<7;ring++){
   const root=shaft[5+ring],t=ring/6
   const arms=eco?3:compact?(ring<3?5:ring<6?4:3):(ring===0?3:ring===6?3:4)
   const turn=2.399963*ring+r()*1.36
   for(let j=0;j<arms;j++){
     const a=turn+(j+.384*r())*2*PI/arms
     const reach=(compact?2.18*(1.-.867*t):2.41*(1.-.711*t*t))*(.766+.347*r())
     const bend=(compact?-.173:.018)+.546*r()+.344*t
     const point=(f,h,s)=>vec(root.x+reach*(cos(a)*f-sin(a)*s),root.y+h,root.z+reach*(sin(a)*f+cos(a)*s))
     const mid=point(.529,.463*bend-(compact?.21:.18),.224*(r()-.5))
     const tip=point(1,bend,.176*(r()-.5))
     const width=.044-.029*t
     const base=root.clone().lerp(shaft[4+ring],(.051+.056*cos(j*2.91+ring))*(ring===0?.674:1.))
     limbs.push([eco?[base,tip]:[base,mid,tip],eco?[width,.006]:[width,.52*width,.005]])
     const fullness=(compact?1.16:1.291)*(1.-(compact?.519:.319)*t*t)
     const count=eco?3:compact?5:6
     for(let i=0;i<count;i++){
       const leader=i===0,side=i%2?-1:1
       const length=fullness*(leader?.864:.699+.292*r())
       const turn=leader?a+.574*(r()-.5):a+side*(.686+.601*r()+.12*(i>>1))
       const rise=leader?.321+t*.678:(compact?.042:.083)+r()*.431
       const dir=vec(cos(turn),rise,sin(turn)).normalize()
       const p=leader?tip:i<3?mid.clone().lerp(tip,.727+.25*r()):base.clone().lerp(mid,.677+.308*r())
       // Older whorls fork once more below the terminal candle. Reuse
       // the last inner spray on the outward bend so the end no longer
       // presents a single blade from the side. Keep its attachment on
       // the woody segment and preserve the seed sequence above it.
       const fork=i===5&&ring<5
       const sign=(j+ring)%2?1:-1
       if(fork){
         p.copy(mid).lerp(tip,.88+.088*cos(a*1.681))
         const heading=a+sign*(.449+.283*sin(2.831*a))
         dir.set(cos(heading),.248+.451*t,sin(heading)).normalize()
       }
       const q=Math.max(.073,Math.min(fork?.892*length:length,(8.97-p.y)/dir.y))
       const tint=(.671+.267*t+.269*r())*(leader?1.143:1.)
       const roll=(r()-.5)*1.764+side*(i<3?.55:-.618)
       sprays.push({p,dir,q,b:tint,roll:fork?sign*1.017+.41*roll:roll,cell:i&1})
     }
   }
 }
 if(!eco){
   // Old branches break back to short snags below the lowest whorl.
   const snags=compact?3:7
   for(let i=0;i<snags;i++){
     const p=shaft[4].clone().lerp(shaft[5],.5+.489*r())
     const a=2.399963*i+1.79*r(),l=.172+.182*r()
     const tip=vec(p.x+l*cos(a),p.y+.17*r()-.014,p.z+l*sin(a))
     limbs.push([[p,tip],[.018+.01*r(),.004]])
   }
 }
 return {shaft,limbs,sprays}
}
// Small drifts of native sedge and asters along open banks, Christmas
// fern and young broadleaf growth in the shaded pockets. Centres follow
// measured stems and existing changes of surface. Individual plants are
// estimates. Keep them in parkland's existing folded, clipped near draw.
;(()=>{
 const {sin,cos,floor,abs,min}=Math
 const survey=new WeakMap()
 // The two southern landmarks have large rectangular bounds stretching
 // across both paths. Retain the ground and furniture exclusions under
 // those boxes in three narrow strips (34 KiB), before the boxes clear
 // the full parkland mask. No opening is made in the shared mask.
 window.CityCrownLayout.limits=(c,mask)=>{
   const strip=(z,w,h)=>{
     const data=new Uint8Array(w*h)
     for(let j=0,k=(z-c.z)*640;j<h;j++,k+=320)data.set(mask.subarray(k,k+w),j*w)
     return {z,w,h,data}
   }
   if(c.z===-5600)survey.set(c,[strip(-5468,208,56)])
   else if(c.z===-5440)survey.set(c,[strip(-5440,208,64),strip(-5359,88,98)])
 }
 const beds=[
   // East fork of the boardwalk path, mature willow and south bank.
   [-1028.08,-9101.18,4.5,3.2,1],[-1031.2,-9096,3.1,4.5,0],
   [-1037.7,-9090.7,4.6,2.6,0],[-1049.3,-9084.1,5.3,2.8,1],
   [-1023.19,-9106.26,3.5,5.8,1],[-1015.99,-9111.41,4.1,4.4,2],
   [-1019.44,-9088.52,6.5,3.7,1],[-1039.56,-9069.1,5.8,4.4,0],
   // East and west of the granite model boat basin. Keep the formal
   // landings and the walk around the Andersen sculpture open.
   [-700.2,-6425.2,6.1,7.5,1],[-685.05,-6413.2,4.4,6.1,0],
   [-697.67,-6366,7.9,6.2,1],[-692.11,-6344.8,7.2,6.3,1],
   [-674.13,-6462,4.1,5.3,0],[-672.22,-6490.45,6.2,6.8,1],
   [-688.9,-6445.5,7,6,2],[-627.36,-6458.2,5.9,5,1],
   [-609.91,-6431.1,5.1,4.6,2],[-608.77,-6417.24,5.7,5.2,0],
   // Around the east approach to Inscope. Leave open lawn between
   // tree groups, away from the lower path, lamps and the stair garden.
   [-584.78,-5458,6.1,6.3,2],[-570.85,-5452.57,5.8,5.2,1],
   [-570.91,-5445.89,6.3,4.8,2],[-548.28,-5441.17,7,7.3,1],
   [-590.61,-5423.6,6,5.1,1],[-566.49,-5428.29,5.1,5.6,1],
   [-571.68,-5419.51,5.7,4.5,2],[-563.14,-5423.74,5.5,6,0],
   [-548.86,-5428.2,4.1,7.2,1],
   // Thin screens under the rows beside the Pond, back from both walks.
   [-622.24,-5349.52,4.3,6.7,0],[-629.54,-5347.1,.77,6.4,0],
   [-628.43,-5334.4,.86,4.1,0],
   [-618,-5335.97,4.5,6.2,1],[-630.07,-5321.09,2.6,7.8,1],
   [-602.31,-5336.81,5.1,6.9,2],[-603.17,-5317.19,3.7,3.1,1]
 ]
 const groups=new Map()
 for(const bed of beds){
   const [x,z,w,h]=bed
   for(let i=floor((x-w)/16);i<=floor((x+w)/16);i++)
     for(let j=floor((z-h)/16);j<=floor((z+h)/16);j++){
       const id=5000*i+j
       if(!groups.has(id))groups.set(id,[])
       groups.get(id).push(bed)
     }
 }
 // Test the entire plant and a 90 cm shoulder against the half-metre
 // raster. The custom seats, lamps and path connectors aren't in that
 // raster, and need their own test.
 function open(cut,u,v,r){
   const a=floor(2*(u-r)),b=floor(2*(u+r))
   const l=floor(2*(v-cut.z-r)),h=floor(2*(v-cut.z+r))
   if(a<0||l<0||b>=cut.w||h>=cut.h)return false
   for(let j=l*cut.w;j<=h*cut.w;j+=cut.w)
     for(let i=j+a;i<=j+b;i++)if(!cut.data[i])return false
   return true
 }
 function occupied(L,x,z,r){
   const loop=L?.gapstow?.loop
   if(!loop)return false
   for(const p of loop.chairs){
     const u=x-p.x,v=z-p.z
     if(abs(u)>3.6||abs(v)>3.6)continue
     if(abs(u*p.c-v*p.s)<p.w*.5+r&&abs(v*p.c+u*p.s)<.44+r)return true
   }
   for(const q of loop.posts)if((x-q[0])**2+(z-q[1])**2<(.32+r)**2)return true
   return false
 }
 // Let the foot of each fan damp the grass beneath its leaves. Use
 // the same one-metre contact channel and maximum as parkland.patch,
 // so revisiting a bin can neither multiply opacity nor erase shade.
 function contact(t,field,x,z,width){
   if(!field||x<1||x>=159||z<1||z>=159)return
   const ix=floor(x-.5),iz=floor(z-.5),u=x-.5-ix,v=z-.5-iz
   const offset=4*((t.v*160+iz)*480+t.u*160+ix)+2
   const reach=.692+.497*width,strength=min(243,371*width)
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
     const fall=1.-((u-i)**2+(v-j)**2)/(reach*reach)
     if(fall<=0)continue
     const at=offset+4*(i+480*j),ink=strength*fall*fall
     if(ink>field[at])field[at]=ink
   }
 }
 window.CityCrownLayout.fringe=(k,t,X,Z,out,allowed,add,blocked,field)=>{
   const area=groups.get((5000*X+Z)/16)
   if(!area||!k.world?.measure)return
   const south=Z>=-5504,pond=Z>=-5376&&south,basin=Z>=-6560&&!south
   const strips=south&&survey.get(t.source),cut=strips?.[pond?1:0]
   if(south&&!cut)return
   // Natural shrubs already fill many cells around the boathouse.
   // Fill gaps there first, preserving the outer edge of that draw.
   const budget=basin?min(k.eco?12:22,(k.eco?68:136)-out.length/8):k.eco?24:64
   if(budget<2)return
   const L=window.Landmarks,ground=k.world.measure,limit=out.length+8*budget
   let frame,C,S
   if(pond&&L?.gapstow?.walk){
     frame=strips.frame??=k.world.marks?.places?.find?.(v=>v.name==='gapstow')?.b
     if(frame){C=cos(frame.ry);S=sin(frame.ry)}
   }
   function grass(x,z){
     if(ground(x,z)!==-.173||blocked(x,z))return false
     if(basin&&L?.kerbs?.maskFurniture?.(x,z))return false
     if(!south)return true
     if(L?.parkSouth?.maskFurniture?.(x,z)||L?.inscope?.maskTree?.(x,z))return false
     if(frame){
       const u=x-frame.x,v=z-frame.z
       if(L.gapstow.walk(u*C-v*S,v*C+u*S)!=null)return false
     }
     return true
   }
   for(const [cx,cz,dx,dz,kind] of area){
     let seed=Math.imul(Math.round(cx*100),961751)^Math.imul(Math.round(cz*100),298667)
     const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     const count=k.eco?5:basin?9:south?(kind===2?7:9):13
     for(let i=0;i<count;i++){
       // Each offshoot has its own seed so skipping a bin or clipping
       // one stem cannot duplicate a neighbour or change its silhouette.
       const phase=seed+Math.imul(i,72107)
       const a=2.399963*i+1.31*r(),f=Math.sqrt((i+.22+.66*r())/count)
       const U=cx+dx*f*cos(a),V=cz+dz*f*sin(a),dense=r()<.34
       const heads=south&&!k.eco?(kind===2?7:5):3
       for(let j=0;j<heads;j++){
         const theta=a+j*2.386+.39*r()
         const offset=Math.sqrt(j)*(.264+.211*r())
         const x=U+offset*cos(theta),z=V+offset*sin(theta)
         if(x<X||z<Z||x>=X+16||z>=Z+16)continue
         if(out.length+16>limit)return
         let s=phase+Math.imul(j,311801)
         const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
         const u=x-t.x,v=z-t.z,shade=t.shade[floor(u)+160*floor(v)]/255
         const bush=kind===2&&j<(dense?3:1)
         const h=min(.696,(bush?.617:kind?.387:.328)*(south?1.411:1)*(1.47-.576*f)*(.753+.479*rand())*(1.-.43*j/heads))
         const w=h*(1.322+.469*rand()),radius=w*.728
         if(south){
           if(!open(cut,u,z,radius+.91)||x< -595&&!pond||occupied(L,x,z,radius+.91))continue
         }else if(!allowed(x,z,radius,false,false,t,true))continue
         if(!grass(x,z))continue
         if((basin||south)&&abs(window.CityCrownLayout.ground(k,x,z)-k.height(x,z))>.016)continue
         const reach=south?radius+.91:radius
         let safe=true
         for(let j=0;j<8;j++)if(!grass(x+reach*cos(j*.785398),z+reach*sin(j*.785398))){safe=false;break}
         if(!safe)continue
         const fern=kind?rand()<.61+.31*shade:rand()<.119+.46*shade
         const type=bush?4+floor(rand()*4):fern?3:!kind&&rand()<.103?2:1
         const tint=(.847+.397*rand())*(1.-.284*shade)
         const start=out.length
         add(out,x,z,h,w,type,theta,tint,rand)
         add(out,x,z,h*(.71+.222*rand()),w,fern?3:bush?7:1,theta+1.613,tint*.912,rand)
         if(out.length>start)contact(t,field,u,v,w)
       }
     }
   }
 }
})()
// Surveyed tree beds on the four park edges and Columbus Avenue.
// Slots, reports of care and the grade of the mulch come from curbside.js.
// Reuse that batch and its white swatch for the folded living blades.
// The planting mix follows the NYC Parks native species guide, page 86.
window.CityCrownLayout.parkStreet=function parkStreet(X,Z){
 if(X< -1910||X> -430||Z> -5100||Z< -9360)return
 const a=(X+496.387862)*.9980321-(Z+5127.843788)*.0627054
 const b=(X+496.387862)*.0627054+(Z+5127.843788)*.9980321
 const cross=a> -913&&a<69&&(b> -114&&b< -34||b> -4228&&b< -4148)
 const avenue=b> -4201&&b< -106&&(a> -2&&a<57||a> -866&&a< -801||a> -1105&&a< -1033)
 return cross||avenue
}
window.CityCrownLayout.pit=function pit(s,point,index,next,cells,shadow){
 if(s.reduced||s.grate||s.w<.54||s.end-s.front<.721||
    !window.CityCrownLayout.parkStreet(s.x-s.b*s.v,s.z+s.a*s.v))return
 const {sin,cos,max,min,abs}=Math,{w,front,end,flag}=s
 // Retain bare pits in the busy approaches. Roots, grates and the
 // narrow slots at pavement joints remain entirely undisturbed.
 let seed=s.seed^0xad13953
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const island=s.kind==='island'&&s.planting
 const care=!!(flag&24),full=island||s.planting&&(s.guard||care)||care&&!s.small
 if(!s.planting&&r()>(care?.736:s.small?.129:.327))return
 const white=cells.white,U=white[0]+white[2]*.5,V=white[1]+white[3]*.5
 const v=max(front+.11,min(end-.11,s.v))
 const stem=.253+.466*min(.94,s.caliper||.17)
 const dark=0x2d411f,green=0x536c32,dry=0xb3a168
 const shaded=r()>.5
 const lit=shaded?0x7c9d4a:0x99af59,tip=shaded?0x9bb469:0xb3bc67
 const side=r()>.5?-1:1
 const count=island?6:full?4:care||s.planting?3:1
 for(let i=0;i<count;i++){
   // Grow beside the existing flower clusters, leaving the pit edges
   // and the centre of the root flare clear at full leaf extension.
   const R=min(.251,(w-stem-.036)*.459,(end-front-.22)*.372)
   if(R<.092)continue
   const sign=(i%2?-1:1)*side
   const base=stem+R-.081,f=i<2?.22+.32*r():i<4?.691+.279*r():.007+.138*r()
   const x=sign*(base+(w-.119-R-base)*f)
   const z=front+.112+R+max(0,end-front-.224-2*R)*(i<2?.092+.147*r():i<4?.794+.136*r():.47+.062*r())
   const y=.042-.0335*max(abs(x)/w,abs(z-v)/(z>v?end-v:v-front))
   const h=(island?.293:full?.312:s.small&&care?.205:care?.254:.139)*(.82+.28*r())
   const az=6.2831853*r()
   const put=(u,t,q,c)=>{point([x+u,y+t,z+q],c,U,V);return next++}
   shadow(x,z,R*1.69,1.42*R,.044)
   // Dense basal leaves between the stalks. Bend the centre of each
   // fan toward the light while its feet remain embedded in the soil.
   const blades=cells[care&&i%2?'clump0':'clump1']
   if(blades&&R>.123&&(s.planting||care)){
     const [u,v,du,dv]=blades
     for(let j=0;j<2;j++){
       const angle=az+j*1.637,c=R*.906*cos(angle),d=R*.906*sin(angle)
       const n=next,H=h*(.731+.216*j)
       for(let side of [-1,0,1]){
         const bend=side?.039:.261,tex=u+du*(.5+.5*side)
         point([x+c*side-d*.041,y-.005,z+d*side+c*.041],0x91a57b,tex,v)
         point([x+c*side-d*bend,y+H*(side?.891:1),z+d*side+c*bend],side?0xc5cf99:0xeee6bc,tex,v+dv)
         next+=2
       }
       index.push(n,n+2,n+1,n+1,n+2,n+3,n+2,n+4,n+3,n+3,n+4,n+5)
     }
   }
   if(i===0&&care&&!s.small&&R>.153){
     // Evergreen Christmas fern. Each paired pinna grows from the
     // arched rachis. A slight twist lets the upper leaflets catch sky.
     for(let m=0;m<3;m++){
       const a=az+m*2.39996,l=R*(.58+.248*r()),H=h*(.876+r()*.382)
       const c=cos(a),s=sin(a),q=.02+.022*r()
       const P=(d,w,t,col)=>put(c*d-s*w,t,s*d+c*w,col)
       let prev
       for(let j=0;j<=9;j++){
         const t=j/9,d=l*t*(.094+.906*t),Y=H*t*(2.06-1.227*t)-.004
         const span=q*(.61+1.237*t-1.68*t*t)
         const b=P(d,-.003,Y,green)
         P(d,.003,Y,lit)
         if(j)index.push(prev,prev+1,b,b,prev+1,b+1)
         if(j>=2)for(const sign of [-1,1]){
           const mid=b+(sign+1)*.5
           const h=(.012+.62*span)*(.831+.3*r())
           const n=P(d-h*.13,sign*span*.61,Y+.006,0x427033)
           P(d+span*.414,span*sign,Y+h,j<6?0x74974f:0x89a757)
           P(d+span*.338,sign*span*.282,Y+h*.88,0x608c41)
           index.push(mid,n,n+1,mid,n+1,n+2)
         }
         prev=b
       }
     }
   }else{
     // Pennsylvania sedge. The youngest blades stand erect. Old
     // tips bend out and turn straw coloured, especially at the edges.
     const leaves=island?9:full?10:care?9:7
     for(let j=0;j<leaves;j++){
       const a=az+j*2.39996+.251*r(),c=cos(a),s=sin(a)
       const reach=.21+.655*r(),L=R*reach,H=h*(1.277-reach*.69)*(.81+.34*r())
       const w=.004+.0044*r(),straw=r()<(care?.13:.257)
       const P=(d,y,w,c0)=>put(c*d-s*w,y,s*d+c*w,c0)
       const b=P(L*.054,-.005,-w,dark)
       P(L*.054,-.005,w,dark)
       P(L*.214,H*.816,-w*.907,green)
       P(L*.231,H*.782,w*.797,straw?0x85703b:lit)
       P(L*.561,H*(1.06-.143*reach),-w*.61,straw?0x9a854c:lit)
       P(L*.586,H*(1.03-.143*reach),w*.56,straw?dry:tip)
       P(L,H*(1.27-1.09*reach),0,straw?dry:tip)
       index.push(b,b+1,b+2,b+2,b+1,b+3,b+2,b+3,b+4,b+4,b+3,b+5,b+4,b+5,b+6)
     }
   }
 }
}
// The pedestrian islands on Columbus have a raised road surface.
// Use the actual island outline to orient the bed and taper the margins
// at a crossing. A tree near an edge gets unequal widths either side.
// The separate turf islands already have exposed ground around the stems.
window.CityCrownLayout.islands=function islands(k,c,sites,masks){
 const {x:X,z:Z,data}=c
 if(X< -2070||X> -430||Z> -5100||Z< -9520||!data?.d?.t?.length)return
 const median=data.g?.find(q=>q[0]===11)
 if(!median?.[3]?.length)return
 const {abs,min,max,hypot,round,ceil}=Math
 const turf=data.g.find(q=>q[0]===8),hidden=masks?.forTile(X,Z),ground=CityGeometry.surfaceGrid(data.g.filter(q=>q[0]===8||q[0]===9||q[0]===11))
 const at=(x,z)=>ground((x-X)*100,(z-Z)*100)
 for(const t of data.d.t){
   const [x,z,D]=t
   if(!window.CityCrownLayout.parkStreet(x,z)||at(x,z)!==.014||hidden?.(x,z))continue
   const u=x-X,v=z-Z,d=min(.94,D||.17)
   let a=.0627054,b=.9980321,nearest=Infinity
   for(const boundary of [median,turf]){
    if(!boundary?.[3]?.length)continue
    const [,p,,edges]=boundary
    for(let i=0;i<edges.length;i+=2){
     const j=edges[i]*2,n=edges[i+1]*2
     const U=(p[n]-p[j])*.01,V=(p[n+1]-p[j+1])*.01,L=hypot(U,V)
     if(L<1.024)continue
     const A=u-p[j]*.01,B=v-p[j+1]*.01
     const t=max(0,min(1,(A*U+B*V)/(L*L)))
     const delta=hypot(A-t*U,B-t*V)+max(0,3-L)*.145
     if(delta<nearest){nearest=delta;a=U/L;b=V/L}
    }
   }
   // Retain a border beside crosswalks, utility poles and other stems.
   let room=min(1.412,u,v,160-u,160-v)-.086
   for(const other of data.d.t)if(other!==t&&abs(x-other[0])<4&&abs(z-other[1])<4)
     room=min(room,.346*hypot(x-other[0],z-other[1])-.081)
   for(const [A,B] of data.d.f||[])if(abs(x-A)<3&&abs(z-B)<3)
     room=min(room,.691*hypot(x-A,z-B)-.256)
   if(room<.18||k.docks?.blocked(x,z,room+1))continue
   const width=.071+d*.5
   const grass=nearest<.28&&(at(x+b*.331,z-a*.331)===.017||at(x-b*.331,z+a*.331)===.017)
   const outer=grass?.022:.061
   for(const target of [1.31,.924,.589,.387,.216]){
     const w=min(room,target),endpoints=w+.062,N=ceil(2*endpoints/.171)
     if(w<width)break
     const clear=R=>{
       const B=R?R+Math.sign(R)*outer:0
       for(let i=0;i<=N;i++){
         const A=endpoints*(2*i/N-1),U=x+a*A-b*B,V=z+b*A+a*B
         if(U<X||U>=X+160||V<Z||V>=Z+160||at(U,V)!==.014||k.shared?.cityRamp?.(U,V,0))return false
       }
       return true
     }
     if(!clear(0))continue
     const reach=sign=>{
       let q=grass&&clear(sign*.067)?.067:0
       for(const h of [width,.218,.323,.436,.555,.666,.78]){
         if(h<=q||h>room)continue
         if(!clear(sign*h))break
         q=h
       }
       return q
     }
     const front=-reach(-1),end=reach(1)
     if(!front||!end)continue
     const seed=Math.imul(round(x*100),73856093)^Math.imul(round(z*100),19349663)
     const small=grass||w<.589||end-front<.74
     const refuge=(x+496.387862)*.9980321-(z+5127.843788)*.0627054< -1033
     sites.push({x,z,a,b,v:0,w,front,end,small,seed,caliper:d,style:3,band:2,
       kind:'island',collar:grass,planting:refuge&&!small&&!k.eco,guard:false})
     break
   }
 }
}


// Lincoln Square BID • Broadway Malls, West 60th–70th.
// Axes and maximum bed widths follow the archive's raised-island polygons.
// The first nine were marked as grass right across their crossing aprons.
// Bed ends follow the colour breaks in NYC OTI's spring 2024 orthophotos,
// with small shifts to keep the Forestry Tree Points inside the coping.
// The last island has the same planted spine on a surveyed concrete base.
window.CityCrownLayout.malls=(()=>{
 const frames=[],owner=new Map()
 // Street, centre, angle, left, right, north, south, northerly skew.
 for(const [n,x,z,A,L,R,F,B,K=0] of [
    [60,-1422.908,-5243.338,0.584,-2.75,2.73,-34.91,32.58],
    [61,-1474.207,-5320.132,0.592,-2.83,2.954,-35.12,32.75],
    [62,-1525.058,-5396.083,0.589,-2.777,2.722,-37.661,33.34],
    [63,-1575.235,-5471.078,0.591,-2.81,2.749,-35.76,31.02,0.614],
    [64,-1615.191,-5530.615,0.599,-2.839,2.801,-10.47,14.1],
    [65,-1678.308,-5625.195,0.595,-2.75,2.827,-35.72,32.72],
    [66,-1727.623,-5701.672,0.536,-2.74,2.755,-33.73,33.07],
    [67,-1773.475,-5778.645,0.533,-2.75,2.768,-33.88,31.74],
    [68,-1819.538,-5855.379,0.539,-2.722,2.774,-34.02,33.25],
    [69,-1864.992,-5932.213,0.539,-2.736,2.73,-34.1,33.94]
 ]){
   const a=Math.cos(A),b=-Math.sin(A)
   const frame={x,z,a,b,L,R,F,B,K,n}
   frames.push(frame)
   const key=Math.floor(x/160)*4096+Math.floor(z/160)
   if(!owner.has(key))owner.set(key,[])
   const group=owner.get(key)
   const add=(l,r)=>group.push({...frame,L:l,R:r,kind:'mall',seed:65783*n+(l>0?123:0)})
   // Path 29897 uses the centre of the short, oblique mall. Retain
   // this entire crossing, including the space either side for walkers.
   if(n===64){add(L,-1.251);add(.831,R)}
   else add(L,R)
 }
 const get=(x,z)=>owner.get(x/160*4096+z/160)
 function paved(x,z){
   if(z> -5208||z< -5891||x> -1398||x< -1842)return false
   for(const f of frames)if(f.n!==69&&Math.abs(x-f.x)<28&&Math.abs(z-f.z)<37){
     const u=(x-f.x)*f.a+(z-f.z)*f.b
     if(Math.abs(u)<=3.45&&Math.abs((z-f.z)*f.a-(x-f.x)*f.b)<(f.n===64?18.75:40.18))return true
   }
   return false
 }
 function contains(list,x,z){
   for(const f of list){
     const u=(x-f.x)*f.a+(z-f.z)*f.b
     if(u<f.L-.082||u>f.R+.082)continue
     const v=(z-f.z)*f.a-(x-f.x)*f.b
     if(v>=f.F+f.K*u-.082&&v<=f.B+.082)return true
   }
   return false
 }
 function draw(s,point,index,i,cells,eco,height){
   const {L,R,F,B,K,n}=s,{min,max,sin,cos,round,ceil,abs}=Math
   let seed=s.seed
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const pick=a=>a[(rand()*a.length)|0]
   const uv=cells.white,position=[0.,0.,0.]
   const vert=(x,y,z,c,rect=uv,u=.5,v=.5)=>{
     position[0]=x;position[1]=y;position[2]=z
     point(position,c,rect[0]+rect[2]*u,rect[1]+rect[3]*v)
     return i++
   }
   const skin=(a,b,c,d,col,tex,repeat=1,tone=col)=>{
      const t=i
      vert(a[0],a[1],a[2],tone,tex,0,0)
      vert(b[0],b[1],b[2],tone,tex,repeat,0)
      vert(c[0],c[1],c[2],col,tex,repeat,1)
      vert(d[0],d[1],d[2],col,tex,0,1)
      index.push(t,t+1,t+2,t,t+2,t+3)
   }
   // Warm granite block, weathered perimeter, a pale top edge, dark
   // joint and bevel. All points use the street grade at that location.
   const thickness=n===61?.093:n===64?.102:.136
   const outer=[[L,F+L*K],[R,F+R*K],[R,B],[L,B]]
   const inner=(u,v,X,Z)=>[
     u+(u===L?1:-1)*X,
     v+(v===B?-1:1)*Z+(v===B?0:K*(u===L?1:-1)*X)]
   const block=[0xe2e1da,0xc8c4bf,0xc3bdb2,0xd8d6cc,0xbfbdb5]
   for(let wall=0;wall<4;wall++){
     const [x,z]=outer[wall],[X,Z]=outer[(wall+1)&3]
     const [px,pz]=inner(x,z,thickness,thickness),[qx,qz]=inner(X,Z,thickness,thickness)
     const N=ceil(Math.hypot(X-x,Z-z)/(eco?4.11:2.44))
     const at=(t,d,h)=>[x+(X-x)*t+(px-x+(qx-X-px+x)*t)*d,h,z+(Z-z)*t+(pz-z+(qz-Z-pz+z)*t)*d]
     for(let j=0;j<N;j++){
       const u=j/N,v=(j+1)/N
       const col=pick(block),edge=eco?.242:.217
       skin(at(u,0,.001),at(v,0,.001),at(v,0,edge),at(u,0,edge),col,cells.band2,eco?1:.762,0xa79a82)
       if(!eco)skin(at(u,0,edge),at(v,0,edge),at(v,.156,.242),at(u,.156,.242),0xe4dccb,cells.coping,.842)
       const h=eco?0:.156
       skin(at(u,h,.242),at(v,h,.242),at(v,1,.242),at(u,1,.242),0xf1ebdb,cells.coping,.681,col)
       skin(at(u,1,.242),at(v,1,.242),at(v,1,.133),at(u,1,.133),0x6d6453,cells.coping,.839,col)
     }
   }
   // The soil mounds at the centre of the planting strip. Avoid a
   // flat cloth and carry the deeper leaf shade through the root line.
   const w=R-L-2*thickness,lo=L+thickness
   const Y=x=>.156+.045*sin(Math.PI*(x-lo)/w)
   const soil=cells.soil||uv
   const crop=[soil[0]+.084*soil[2],soil[1]+.087*soil[3],.818*soil[2],.821*soil[3]]
   const earth=eco?2:n===64?2:4,rows=ceil((B-F)/(eco?4.26:2.337))
   for(let j=0;j<rows;j++){
     const z=(x,t)=>F+K*x+thickness+(B-F-2*thickness-K*x)*t/rows
     for(let k=0;k<earth;k++){
       const x=lo+w*k/earth,X=lo+w*(k+1)/earth
       const colour=pick([0xb9a994,0x938a75,0x9e906d,0x948871])
       skin([x,Y(x),z(x,j+1)],[X,Y(X),z(X,j+1)],[X,Y(X),z(X,j)],[x,Y(x),z(x,j)],colour,crop)
     }
   }
   const blue=[0xc6deb7,0xe6ece1,0xb9ceac,0xc1d8c4,0xd5e5b7]
   const leaf=[0xe9f6cd,0xe3e2ab,0xd8e1b2,0xe5efb8]
   const bloom=[0xfdd2de,0xffdfeb,0xfff3d2,0xedeadb]
   function flower(x,z,h,R,warm,major){
     const c=warm?pick(bloom):pick(major?blue:leaf)
     const pale=sin(x*.471+z*.846+n)>.231
     const swatch=cells['broadway'+(warm?warm+1:pale?1:0)]||cells.clump0
     R=min(R,.931*min(x-L,s.R-x,B-z,(z-F-K*x)/(K?1.23:1)))
     s.base=height(s.x+x*s.a-z*s.b,s.z+x*s.b+z*s.a)
     const y=Y(x)-.038,az=rand()*Math.PI
     if(!eco&&!warm&&major){
       // Follow tilted, outward-growing sprays from inside the crown.
       // Stagger the tips so each shrub has a loose, rounded shoulder
       // and small glimpses of shaded stems below the outer leaves.
       const phase=az*2
       for(let j=0;j<7;j++){
         const angle=phase+j*2.3999632,A=cos(angle),C=sin(angle)
         const top=j>4,reach=top?.347:.815
         const d=R*(reach-.069+.12*rand()),w=R*(top?.552:.447)+.047*rand()
         const H=y+h*(top?.981:.708)*(.891+.197*rand())
         const b=i,p=top?.12:.243,tex=j%3?swatch:cells['broadway'+(pale?0:1)]
         vert(x+A*d*p-C*w*.635,y,z+C*d*p+A*w*.635,0x685b47,tex,0,0)
         vert(x+A*d*p+C*w*.635,y,z+C*d*p-A*w*.635,0x7c7d62,tex,1,0)
         vert(x+A*d+C*w,H,z+C*d-A*w,c,tex,1,1)
         vert(x+A*d-C*w,H+.053*sin(angle),z+C*d+A*w,c,tex,0,1)
         index.push(b,b+1,b+2,b,b+2,b+3)
       }
       return
     }
     for(let j=0;j<2;j++){
       const a=az+j*1.547,cx=R*cos(a),cz=R*sin(a),s=.201+j*.058
       const tex=warm||major?swatch:j?cells.clump1:pale?swatch:cells.clump0,t=i
       const tone=major?0x9a9c7f:0xb4b989
       vert(x-cx*.746,y,z-cz*.746,tone,tex,0,0)
       vert(x+cx*.746,y,z+cz*.746,tone,tex,1,0)
       vert(x+cx-cz*s,y+h,z+cz+cx*s,c,tex,1,1)
       vert(x-cx-cz*s,y+h,z-cz+cx*s,c,tex,0,1)
       index.push(t,t+1,t+2,t,t+2,t+3)
     }
     // Tilt the upper sprays to hide the crossed bases from above.
     if(eco||!warm)return
     const tex=cells['nurse'+(warm-1)]
     const u=R*cos(az)*.73,v=R*sin(az)*.73,t=i
     for(let j=0;j<4;j++){
       const m=j===0||j===3?-1:1,b=j<2?-1:1
       vert(x+m*u-b*v,y+(.43+.16*rand())*h,z+m*v+b*u,c,tex,(m+1)/2,(b+1)/2)
     }
     vert(x,y+h*.814,z,warm?0xffffff:0xc5dab2,tex,.46,.51)
     index.push(t,t+4,t+1,t+1,t+4,t+2,t+2,t+4,t+3,t+3,t+4,t)
   }
   // Drifts of shrubs and lower basal foliage through the centre.
   // Denser white and pink end beds face the crossing islands.
   const beds=n===64?(eco?1:2):eco?3:5
   for(let row=0;row<beds;row++){
     const q=(row+.5)/beds,x=lo+q*w
     const first=F+K*x+3.41,last=B-3.41
     const step=eco?1.392:n===64?.728:row%2?1.194:1.034
     const N=max(2,round((last-first)/step))
     for(let k=0;k<N;k++){
       const major=n!==64&&(eco||row%2!==0)
       const X=x+(rand()-.5)*(n===64?.124:.224),Z=first+(last-first)*(k+.164+.645*rand())/N
       const wave=.64+.16*sin(Z*.42+n*1.516)+.132*sin(Z*.962+X)+.182*rand()
       const radius=(eco?.986:major?.979:.713)*(.936+.18*rand())
       const h=(major?1.035:n===64?.613:.769)*wave
       const warm=n===64&&sin(Z*1.462+row)>.345?2-k%2:0
       flower(X,Z,h,min(radius,(min(X-lo,w+lo-X)+.164)*.987),warm,major)
     }
   }
   for(const side of [-1,1]){
     const rows=eco?3:5,cols=max(2,round(w/(eco?.79:.487)))
     const fresh=(n+side+1)&1
     for(let k=0;k<rows;k++)for(let j=0;j<cols;j++){
       const x=lo+(j+.34+.32*rand())*w/cols
       const z=(side===1?B:F+K*x)-side*(.42+(k+.32*rand())*3/rows)
       const corner=k===0||j===0||j===cols-1
       const h=(corner?.338:.456)+rand()*.134+k*.033
       const R=(eco?.672:.434)*(.871+rand()*.214)
       const warm=1+((fresh?j/2<k+.57:j<3+k)?1:0)
       flower(x,z,h,R,warm,false)
     }
   }
   if(eco||n===64)return
   // Lime-coloured elephant ears behind the lower summer flowers. Fold
   // each broad blade around its midrib. The stalk meets the soil below.
   const lime=[0x92ab36,0xadc342,0xb5c657,0x99b950]
   for(const end of [-1,1])for(const side of [-1,1]){
     const x=(L+R)*.5+side*(.93+.43*rand())
     const z=(end===1?B:F+K*x)-end*(1.582+rand()*.784)
     s.base=height(s.x+x*s.a-z*s.b,s.z+x*s.b+z*s.a)
     for(let j=0;j<7;j++){
       const angle=j*2.39996+n+rand()*.51,A=cos(angle),C=sin(angle)
       const h=.632+.219*rand(),d=.079+.14*rand(),w=.069+.052*rand()
       const t=i,mid=pick(lime)
       const blade=(u,v,H,c)=>vert(x+u*A-v*C,H,z+u*C+v*A,c)
       blade(0,-.006,.092,0x3b511d);blade(0,.006,.092,0x425c26)
       blade(d,-.008,h,0x879c35);blade(d,.008,h,0x98aa40)
       blade(d+.061,-w,h+.056,mid)
       blade(d+.123,0,h+.109,0xc8d258)
       blade(d+.056,w,h+.058,0x9ab63c)
       blade(d+.281,0,h+.012-.068*rand(),mid)
       index.push(t,t+1,t+3,t,t+3,t+2,t+2,t+4,t+5,t+5,t+4,t+7,
         t+3,t+5,t+6,t+5,t+7,t+6)
     }
   }
   // A few curled leaves collect against the inner edge.
   s.base=undefined
   for(let j=0;j<16;j++){
     const x=j%2?R-thickness-.092:L+thickness+.092
     const z=F+K*x+.34+(B-F-K*x-.68)*rand()
     const a=rand()*3.14,h=Y(x)+.012
     const u=.081*cos(a),v=.081*sin(a),w=.29
     const pt=(r,q,t)=>[x+r*u-w*q*v,h+t,z+r*v+w*q*u]
     skin(pt(-1,-1,0),pt(-1,1,.002),pt(1,1,.023),pt(1,-1,.009),j%3?0xc7ad77:0xa9a754,cells['leaf'+j%3])
   }
 }
 // A single strip in the existing curb atlas. Render two densities of
 // evergreen growth and the two kinds of end planting in adjacent cells.
 // Cell-local streams cannot change the existing leaf or paving artwork.
 function swatches(g,cell){
   for(let kind=0;kind<4;kind++)cell('broadway'+kind,4+kind*192,1016,184,112,(W,H)=>{
     let seed=3241901+kind*983
     const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
     const {cos,sin,PI}=Math
     const dot=(x,y,L,w,a,c)=>{
       g.fillStyle=c;g.beginPath();g.ellipse(x,y,L,w,a,0,2*PI);g.fill()
     }
     const annual=kind>=2
     const shades=kind===1?
        ['#34482a','#4c692e','#668136','#94a44a','#b5c963','#d0d974']:
        ['#243524','#36502c','#4a6c35','#719343','#9fbe61','#abcc77']
     const rng=n=>r()*n
     const sprays=[]
     for(let j=0;j<(annual?13:19);j++){
       const u=(j+r())/(annual?13:19),x=6+u*(W-12),lift=1-Math.abs(2*u-1)
       const y=H*(annual?.48:.54)-lift*(annual?21:28)-rng(24)+(annual?6:2)
       const base=W*.5+(x-W*.5)*.56
       sprays.push([x,y,base])
       g.strokeStyle='#575130';g.lineWidth=.861+r()*.928
       g.beginPath();g.moveTo(base,H);g.quadraticCurveTo(base+9*r(),y+21,x,y);g.stroke()
     }
     for(let band=0;band<3;band++)for(const [x,y,base] of sprays){
       const t=.197+band*.354
       const a=base+(x-base)*t,b=H+(y-H)*t
       dot(a,b,6.8+rng(4),6.1+rng(5),rng(2),shades[band])
       for(let j=0;j<7;j++){
         const u=rng(2*PI),w=2.4+rng(2),s=j<4?8:13
         const X=a+cos(u)*s,Y=b+sin(u)*s,angle=u+.22
         const layer=band+(r()*2.82|0)
         dot(X,Y,2.41+rng(3),w*.686,angle,shades[layer])
         if(j%2)dot(X-1,Y-1,2.71,.764,angle,shades[layer+1])
       }
     }
     if(annual)for(let i=0;i<(kind===2?31:24);i++){
       const [x,y]=sprays[(r()*sprays.length)|0]
       const a=x+(r()-.5)*11,b=y+3+rng(35)
       if(kind===2){
         const tone=['#e66489','#fd85a1','#ee99a7','#eda3b2','#ffc3d0'][i%5]
         const R=1.8+rng(2),az=rng(2*PI)
         for(let j=0;j<5;j++){
           const A=az+j*1.2566371
           dot(a+R*cos(A),b+R*sin(A),R*1.11,R*.964,A,tone)
         }
         dot(a,b,R*.69,R*.617,az,'#ac3454')
         dot(a-.8,b-.6,R*.305,R*.224,az,'#ffbf68')
       }else{
         dot(a,b,5,4,.23,'#adac78')
         for(let j=0;j<7;j++)dot(a+(r()-.5)*11,b+(r()-.6)*8,1.6+rng(1.86),1.5+rng(1.34),rng(2),j<4?'#f1ebd2':'#fff9ef')
       }
     }
   })
 }
 return {get,paved,contains,draw,swatches}
})()
// Four branching families, as in sources/canopy.cjs. A compact young
// ginkgo, an open honeylocust and a spreading old plane should have
// different outlines even when the original footprints were alike.
// Heights are in metres above the root. The folded sprays and both
// projected passes use the same curve across the park interior.
window.CityCrownLayout.spread=`
 float parkTreeWidth(vec2 root,float family,float h){
   if(root.y< -9250.||root.y> -5220.)return 1.;
   float across=abs(root.x+904.-.06283*(root.y+5140.));
   float inside=(1.-smoothstep(338.,383.,across))*
     smoothstep(5220.,5270.,-root.y)*smoothstep(-9250.,-9200.,root.y);
   float age=smoothstep(7.2,18.8,h);
   float wide=family<.5?.983+.128*age:family<1.5?.944+.112*age:
     family<2.5?.769+.176*age:.958+.181*age;
   return 1.+inside*(wide-1.);
 }
`
// Open-grown trees spread into available light. The same envelope
// lowers their side profiles in flight and their actual limbs on foot.
// h is the measured or estimated crown height above the root in metres.
window.CityCrownLayout.drape=`
 float crownDrop(vec2 root,vec2 variation,float h){
   float mass=smoothstep(8.8,18.2,h);
   float room=.0;
   if(root.y< -5190.&&root.y> -9240.){
     float across=abs(root.x+910.-.062*(root.y+5140.));
     float grove=1.-smoothstep(339.,391.,across);
     vec2 offset=abs(root+vec2(1057.,5808.));
     vec2 edge=1.-smoothstep(vec2(151.,116.),vec2(184.,146.),offset);
     float lawn=edge.x*edge.y;
     // Keep more air under the denser woodland outside Sheep Meadow.
     room=grove*(.182+.816*lawn);
   }
   return room*mass*(.98+.443*variation.x+.322*variation.y);
 }
`
// Leaf pigments shared by the street, the airborne projection and
// purpose-built groves. Zero is a persistent evergreen. An autumn
// setting of zero keeps deciduous leaves in full summer growth.
window.CityCrownLayout.season=(()=>{
 const bySpecies=new Uint8Array(129).fill(3)
 // See sources/trees.cjs for survey codes and sources/tree-season.cjs
 // for the generated park stands. These are palette families, not an
 // attempt to identify individual cultivars in the source photography.
 const group=(key,ids)=>{for(const i of ids)bySpecies[i]=key}
 group(0,[56,67,72,85,102,104,107,109,110,112,113,114,115,118,120,126,127,128])
 group(1,[5,24,32,37,40,46,47,50,77,81,84,87,99,117])
 group(2,[1,3,15,19,22,51,52,55,61,62,65,73,92,93,94,100,108,116,119,122])
 group(4,[4,6,12,16,21,25,28,29,30,31,38,41,60,68,71,75,76,88,90,101,105])
 group(5,[7,13,18,23,27,33,42,44,54,57,58,59,63,69,70,83,91,106,125])
 group(6,[2,11,20,26,36,45,64,78,79,89,96])
 group(7,[34,39,48,53,66,74,82,103,123])
 function planted(s,copper){return copper?7:bySpecies[s]??3}
 function family(code){return [2,3,1,4,7,4,2,3][code&7]}
 // Pear, Yoshino, Kanzan, Okame, Higan, redbud and the small pale blooms
 // on dogwood or crabapple. Unclassified street cherries use blush pink.
 const flowers=new Uint8Array(129)
 for(const s of [2,27,34,57,63,74,80,95,97,111])flowers[s]=1
 for(const s of [13,39])flowers[s]=5
 for(const s of [52,94])flowers[s]=6
 for(const s of [18,38,48,82])flowers[s]=7
 const bloom=s=>flowers[s]||0
 // The kerb offset uses 20 bits. Keep all of them. The final three
 // bits still fit in a highp float for the full range of crown tints.
 function buds(b,code){return (Math.floor(b*1048576)*8+code)/8388608}
 // Preserve all 18 prior bits (shaft diameter and hue included). These
 // three bits travel with the root during a cull and on its close shoots.
 function pack(g,code){
   return (Math.floor(Math.abs(g)*262144)+(.5+code)*.125)*(g<0?-1:1)/262144
 }
 const pigment=`
   // Linear reflectance relative to the blade before the change. The
   // bud and its neighbours ripen together. Stagger different trees
   // enough to leave some green even at peak colour.
   vec3 forestColour(vec3 leaf,float family,float season,float flush,float tip){
     if(season<=.001||family<.5)return leaf;
     float delay=.47-flush*.36-.23*tip;
     float late=1.-step(1.5,family);
     float advance=smoothstep(.06+.26*delay+.31*late,.624+.433*delay+.397*late,season);
     float value=dot(leaf,vec3(.302,.648,.05));
     float lit=clamp(.573+.339*flush+.471*tip,.0,1.);
     vec3 gold=mix(vec3(1.442,1.159,.171),vec3(2.941,1.467,.128),lit);
     vec3 hot=gold;
     if(family<1.5)hot=mix(vec3(.863,1.104,.273),vec3(1.812,1.171,.243),lit);
     else if(family>6.5)hot=mix(vec3(1.383,.219,.253),vec3(2.382,.369,.204),lit);
     else if(family>5.5)hot=mix(vec3(1.908,.217,.116),vec3(2.766,.51,.113),lit);
     else if(family>4.5)hot=mix(vec3(2.239,.643,.089),vec3(3.141,1.136,.123),lit);
     else if(family>3.5)hot=mix(vec3(1.319,.587,.234),vec3(2.289,1.02,.223),lit);
     else if(family>2.5)hot=mix(vec3(1.429,1.03,.192),vec3(2.777,1.287,.134),lit);
     // Early yellowing precedes the stronger red and orange colours.
     vec3 turn=mix(gold,hot,smoothstep(.33,.937,advance));
     return mix(leaf,value*turn,advance);
   }
   // An opening bud has less chlorophyll than last year's upper blades.
   // Red maples retain copper stipules. Ginkgo, pear and elm are later
   // to unfurl and keep their pale, almost translucent margins.
   vec3 forestSpring(vec3 leaf,float family,float bud,float flush,float tip,vec4 petal){
     if(family<.5)return leaf;
     float light=dot(leaf,vec3(.302,.648,.05));
     float stage=clamp(.524+.463*flush+.644*tip,0.,1.);
     float copper=smoothstep(4.5,6.5,family)*(1.-stage);
     vec3 young=mix(vec3(.823,1.237,.466),vec3(1.322,1.673,.436),stage);
     young=mix(young,vec3(1.611,1.17,.588),.586*copper);
     vec3 shoot=mix(leaf,light*young,.431+.237*stage+.076*step(family,3.5));
     if(bud<.5)return shoot;
     // Flower colours are in linear space. Their reflectance still
     // follows the same shadow, facing and rim light as a folded shoot.
     vec3 outer=vec3(3.16,3.114,2.849);
     float weight=.068+.229*stage;
     if(bud>1.5){
       outer=vec3(5.563,3.387,3.734);weight=.712+.251*stage;
       if(bud>6.5){outer=vec3(4.362,3.379,3.291);weight=.282+.27*stage;}
       else if(bud>5.5){outer=vec3(3.612,.647,1.979);weight=.594+.281*stage;}
       else if(bud>4.5){outer=vec3(4.67,2.634,3.177);weight=.614+.354*stage;}
       else if(bud>3.5){outer=vec3(4.539,1.425,2.017);weight=.678+.31*stage;}
       else if(bud>2.5){outer=vec3(4.981,1.881,2.653);weight=.773+.223*stage;}
     }
     float face=clamp(petal.a,0.,1.);
     // A negative coverage flags an untextured distant or subpixel tip.
     if(petal.a>=0.){
       float bed=bud<1.5?.819:bud>6.5?.441:.711;
       weight=mix(weight*bed,1.,face);
       outer*=mix(1.,.611+.591*petal.r,face);
       outer=mix(outer,vec3(2.632,.172,.416),face*petal.g);
       outer=mix(outer,vec3(5.413,3.113,.324),face*petal.b);
     }
     return mix(shoot,light*outer*(.92+.127*stage),weight);
   }
 `
 // The two cells are single blossoms and densely layered double
 // blossoms. Red stores fold light, green the darker throat and blue
 // the pollen tips. Alpha follows the scalloped outline of the petals.
 // Make this small shared atlas only on the first visit to spring.
 const atlases=new WeakMap()
 function springAtlas(k){
   let uniform=atlases.get(k)
   if(!uniform){uniform={value:null};atlases.set(k,uniform)}
   if(uniform.value||!k.spring?.value||typeof Path2D==='undefined'||typeof document==='undefined')return uniform
   const {T}=k,h=k.eco?128:256,c=document.createElement('canvas')
   c.width=2*h;c.height=h
   const g=c.getContext('2d')
   if(!g)return uniform
   let seed=7123
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const tau=Math.PI*2,{cos,sin}=Math
   const path=new Path2D('M0 0C-7 -5 -6 -15 -.2 -10.62C4.2 -14.3 7 -5 0 0Z')
   function flower(x,y,r,double){
     g.save();g.translate(x,y);g.rotate(tau*rand());g.scale(r/11,r*(.47+.547*rand())/11)
     const layers=double?3:1
     for(let l=0;l<layers;l++){
       const n=double?10-2*l:5
       g.rotate(.433);if(l)g.scale(.738,.738)
       for(let j=0;j<n;j++){
         g.rotate(tau/n+.102*(rand()-.5))
         g.fillStyle='rgb('+(158+Math.floor(97*rand()))+','+(l?41:9)+',0)'
         g.fill(path)
       }
     }
     g.fillStyle='#a4cb00'
     g.beginPath();g.arc(0,0,3.98,0,tau);g.fill()
     g.fillStyle='#f654ff'
     for(let j=0;j<6;j++){
       const t=j*tau/6,d=1+2.82*rand()
       g.beginPath();g.arc(d*cos(t),d*sin(t),1.174,0,tau);g.fill()
     }
     g.restore()
   }
   g.scale(h/256,h/256)
   for(let cell=0;cell<2;cell++){
     for(let j=0;j<18;j++){
       const a=(j%2?1:-1),p=j/18,width=(1-.638*p)*83
       const y=216-183*p-27*rand(),x=128+a*(.28+.764*rand())*width
       for(let l=0;l<7;l++){
         const phase=rand()*tau,d=25*Math.sqrt(rand()),radius=(3.617+4.25*rand())*(cell?1.117:1)
         const X=x+d*cos(phase),Y=y+d*sin(phase)
         if(X>14&&X<242&&Y>15&&Y<237)flower(X,Y,radius,cell)
       }
     }
     g.translate(256,0)
   }
   const texture=new T.CanvasTexture(c)
   texture.name='Manhattan · single and double spring blossoms'
   texture.anisotropy=k.eco?1:2
   uniform.value=texture
   return uniform
 }
 const detail=`
   uniform sampler2D springBlossoms;
   uniform float treeSpring;
   vec4 forestFlower(vec2 uv,float bud){
     vec2 scale=vec2(.5,1.);
     vec2 at=scale*fract(uv);
     at.x+=.5*(1.-step(.5,abs(bud-3.)));
     return textureGrad(springBlossoms,at,dFdx(uv)*scale,dFdy(uv)*scale);
   }
 `
 function springDress(k,shader,uv,code,mask='true'){
   shader.uniforms.treeSpring=k.spring||{value:0}
   shader.uniforms.springBlossoms=springAtlas(k)
   shader.fragmentShader=pigment+detail+shader.fragmentShader.replace('#include <alphatest_fragment>',`
     if(treeSpring>.001&&(${mask})){
       vec2 local=${uv};
       vec4 corolla=forestFlower(local,${code});
       vec3 base=diffuseColor.rgb;
       float green=sampledDiffuseColor.g;
       float wood=smoothstep(1.081,1.281,sampledDiffuseColor.r/max(green,.018));
       vec3 bud=forestSpring(base,2.,${code},.05,.55*fract(local.y)-.264,corolla);
       float fill=(1.-smoothstep(.27,.9,diffuseColor.a))*corolla.a;
       bud=mix(bud,vec3(.482,.291,.314)*(.72+.324*corolla.r),fill);
       diffuseColor.rgb=mix(base,bud,treeSpring*(1.-.856*wood*(1.-corolla.a)));
       diffuseColor.a=max(diffuseColor.a,corolla.a*treeSpring);
     }
     #include <alphatest_fragment>
   `)
 }
 const wind=`
   // A broad front moves towards +X, +Z in world space. Each branch
   // then responds at its own frequency. The clock is game time.
   float forestGust(vec2 root,float seconds){
     float front=seconds*.894-dot(root,vec2(.2376,.1056));
     return sin(front)*(.614+.386*cos(front*.429))+ .287*sin(front*1.61+.057*root.y);
   }
 `
 // The park floor and the Shuman track share the same world positions
 // and noise. No transparent ground quads or additional field texture.
 const drops=new WeakMap()
 function drifts(k){
   if(!drops.has(k))drops.set(k,{value:Array.from({length:4},()=>new k.T.Vector4(0,0,0,0))})
   return drops.get(k)
 }
 const carpet=`
   uniform vec4 fallenBuds[4];
   vec3 forestFloor(vec3 base,vec2 metres,float footprint,float spring){
     if(spring<.01||footprint>.023||fallenBuds[0].z<.001)return base;
     float strength=0.,hue=0.;
     for(int i=0;i<4;i++){
       vec2 delta=metres-fallenBuds[i].xy;
       // A wider fetch downwind. Accumulation fades before the
       // branch itself leaves the pool of nearby roots.
       float radius=dot(delta,delta)*fallenBuds[i].z;
       float power=(1.-smoothstep(.037,.995,radius))*step(.001,fallenBuds[i].z);
       if(power>strength){strength=power;hue=fallenBuds[i].w;}
     }
     if(strength<.021)return base;
     vec2 grid=mat2(.872,-.49,.49,.872)*metres*9.77;
     vec3 f=fract(floor(grid).xyx*vec3(.1031,.103,.0973));
     f+=dot(f,f.yzx+33.33);
     vec3 r=fract((f.xxy+f.yzz)*f.zyx);
     vec2 p=fract(grid)-.5-.563*(r.xy-.5);
     float chance=smoothstep(.748,.975,r.z+.441*strength);
     float scale=spring*chance*(1.-smoothstep(.006,.023,footprint));
     vec2 d=r.yx-.5;
     d*=inversesqrt(.0001+dot(d,d));
     p=mat2(d.x,-d.y,d.y,d.x)*p;
     p/=vec2(.093+.053*r.y,.113+.058*r.x);
     p.x*=1.-p.y*.18;
     float sd=length(p)-1.+.238*max(0.,p.y-2.8*abs(p.x));
     float aa=.012+footprint*63.;
     float area=1.-smoothstep(-aa,aa,sd);
     float contact=1.-smoothstep(.069,.35+aa,sd);
     vec3 color=mix(vec3(.691,.548,.565),vec3(.629,.209,.319),hue);
     color*=.81+.14*r.x+.18*smoothstep(-aa,aa,p.x);
     return mix(base*(1.-.46*contact*scale),color,area*scale);
   }
 `
 // The real stand and the distant canopy shade the same tree. Use the
 // root in both passes so the early-summer pigment never shifts across
 // their blend or travels with a swaying branch. Keep pavement trees
 // outside the park edge, as well as spring and autumn, unchanged.
 const leafTone=`
   uniform float treeAutumn,treeSpring;
   vec3 forestLeafTone(vec2 origin){
     vec2 loc=origin+vec2(904.,5140.);
     float side=abs(loc.x-.06283*loc.y);
     float border=min(min(-loc.y,loc.y+4080.),391.-side);
     float grove=smoothstep(2.,58.,border)*(1.-smoothstep(.01,.48,max(treeSpring,treeAutumn)));
     float state=fract(dot(origin,vec2(.03147,.0731)));
     vec3 pigment=mix(vec3(.558,.715,.742),vec3(.752,.905,.549),state);
     return mix(vec3(1.),pigment,grove);
   }
 `
 return {planted,family,pack,bloom,buds,pigment,wind,leafTone,detail,springAtlas,springDress,drifts,carpet}
})()
;window.CityTrees=function CityTrees(k,prepareAtlas){
 const {T}=k,eco=!!k.eco
 const season=window.CityCrownLayout.season
 const tau=Math.PI*2, {sin,cos}=Math
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const up=vec(0,1,0)
 // Runtime atlas. Eight close sprays above four families of larger fans.
 // Keep bark clear of the foliage mipmaps.
 const mapSize=eco?512:1024
 const map=new T.DataTexture(null,mapSize,mapSize)
 map.flipY=true;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 // A reduced copy of the close shoot loses the gaps between its leaves
 // by the second mip. Raster the larger fans directly at their own scale
 // in the four existing cells. The same texture serves the folded crowns,
 // intermediate views and shadows. Yield between groups of twigs.
 function* broadleaf(data,n){
  const {cos,sin,min,max,sqrt,floor,ceil}=Math
   const W=n/4,scale=W/256
  const tones=[[126,149,77],[107,133,76],[137,157,79],[118,150,77]]
  const r=random(3961231)
  for(let family=0;family<4;family++){
    const x0=(2+(family&1))*W,y0=(2+(family>>1))*W
    const [red,green,blue]=tones[family]
    const stroke=twigBrush(data,n,x0,y0,W,W)
    function twig(x,y,X,Y,width){
      const bright=72+11*width
      stroke(x,y,X,Y,width*1.148,bright,bright*.79,bright*.58)
    }
    function sprig(x,y,X,Y,w,gain,turn){
      x*=scale;y*=scale;X*=scale;Y*=scale;w*=scale
      const u=X-x,v=Y-y,l=1/sqrt(u*u+v*v+.011),a=u*l,b=v*l
      const left=max(2,floor(min(x,X)-w)),right=min(W-3,ceil(max(x,X)+w))
      const top=max(2,floor(min(y,Y)-w)),end=min(W-3,ceil(max(y,Y)+w))
      const R=red*gain,G=green*gain,B=blue*gain
      // Encode the normal across the midrib in the same two colour ratios
      // as the closest blades. It averages out in the more distant mips.
      const pG=G*1.057,pR=R*1.057*(1.+.111*b+.061*turn*a),pB=B*1.057*(1.-.205*a+.087*turn*b)
      const qG=G*.777,qR=R*.777*(1.-.111*b+.061*turn*a),qB=B*.777*(1.+.205*a+.087*turn*b)
      for(let j=top;j<=end;j++){
        let A=((left+.5-x)*a+(j+.5-y)*b)*l,V=(left+.5-x)*b-(j+.5-y)*a
        for(let k=4*((j+y0)*n+left+x0),last=k+4*(right-left);k<=last;k+=4,A+=a*l,V+=b){
          if(A<-.073||A>1.068)continue
          const h=w*(family===2?min(1.483*A,3.343-2.937*A):family===1?(.964-(A-.372)*(A-.372)*2.53):(.992-(A-.46)*(A-.46)*3.33))
          const side=V-turn*w*A*(1.-A),rib=Math.abs(side)
          const alpha=h-rib+.47
          if(alpha<=.04)continue
          if(alpha>.562||data[k+3]<118){
            const tone=.892+.162*A+.161*max(0,1.-1.91*rib)
            if(side>0){data[k]=tone*qR;data[k+1]=tone*qG;data[k+2]=tone*qB}
            else{data[k]=tone*pR;data[k+1]=tone*pG;data[k+2]=tone*pB}
          }
          data[k+3]=max(data[k+3],255*alpha)
        }
      }
    }
    // A fork forms a shallow dome. Progressively shorter lateral stems
    // break its edge into hanging tufts. Keep the painted branch joint at
    // (128,161), the attachment sampled by the deformed mesh below.
    const shoots=[]
    const bend=.249*sin(4.23*family)+.021
    for(let arm=0;arm<10;arm++){
      if((arm&1)===1)yield
      const a=(arm-4.5)*.518-.014+r()*.307
      const D=(.84+.211*r())*(86+39*max(0,cos(a))-37*max(0,-cos(a)))
      const endX=128+sin(a)*D,endY=161-cos(a)*D
      const bow=D*(.213*r()-.089+bend*.121)
      const midX=128+sin(a)*D*.442+cos(a)*bow,midY=161-cos(a)*D*.442+sin(a)*bow
      twig(128,161,midX,midY,1.59)
      twig(midX,midY,endX,endY,.762)
      const light=.887+.281*r()
      for(let i=0;i<9;i++){
        const l=.193+.095*i+.042*r(),side=i%2?1:-1
        const t=a+side*(.887+r()*.387-l*.433)
        const x=l<.442?128+(midX-128)*l/.442:midX+(endX-midX)*(l-.442)/.558
        const y=l<.442?161+(midY-161)*l/.442:midY+(endY-midY)*(l-.442)/.558
        const len=7+(.68+.846*r())*18*(1.-.49*l)
        const X=x+sin(t)*len,Y=y-cos(t)*len
        twig(x,y,X,Y,.753)
        const w=max(.067,min(1,X/32,(256-X)/32,Y/32,(256-Y)/32))
        shoots.push([X,Y,t,(.762+.385*r())*w,(.794+.265*r())*light,l])
      }
    }
    for(let j=0;j<12;j++){
      const t=j*2.399,size=8+r()*33,x=128+size*sin(t),y=153-size*cos(t)
      twig(128,161,x,y,.762)
      shoots.push([x,y,t,.731+.296*r(),.615+.36*r(),.281])
    }
    shoots.sort((a,b)=>b[1]-a[1])
    let index=0
    for(const [x,y,t,R,g,u] of shoots){
      // Dappled light on each sub-branch. Nest dark interior leaves
      // beneath the illuminated rim and keep pinholes through to the sky.
      const shade=(.691+.147*(1.-y/256)+.207*r()+.164*u)*g
      for(let arm=0;arm<5;arm++){
        const a=t+2.3999*arm+.823*(r()-.5)
        const l=R*(9.874+9.15*r()),dx=sin(a)*l,dy=-cos(a)*l
        const light=shade*(.788+.397*r()),twist=2*r()-1
        stroke(x,y,x+dx,y+dy,.513,93*light,104*light,53*light)
        for(let j=0;j<6;j++){
          const z=j===5?1:(.496+j+.168*twist)*.191
          const b=a+(j===5?.348*twist:(j&1?1:-1)*(.628+.876*r()))
          const h=R*(2.25+4.89*r()),w=h*(.192+.165*r())
          const X=x+dx*z,Y=y+dy*z
          const roll=j===5?2*r()-1:twist
          sprig(X,Y,X+h*sin(b),Y-h*cos(b),w,light*(.736+.199*z+.39*r()),roll)
        }
      }
      if(!(++index%4))yield
    }
  }
 }
 // Strokes are local to a single atlas panel, even on the smaller
 // economy texture. Coverage never crosses the one-texel gutter.
 function twigBrush(dst,n,ox,oy,width,height){
   const {min,max,sqrt,floor,ceil}=Math,scale=n/1024
   return function brush(x,y,X,Y,w,r,g,b){
     x*=scale;y*=scale;X*=scale;Y*=scale
     const dx=X-x,dy=Y-y,len=1/(dx*dx+dy*dy+.000001)
     const radius=max(.48,w*scale*.5),t=radius+.54
     const left=max(1,floor(min(x,X)-t)),right=min(width-2,ceil(max(x,X)+t))
     const top=max(1,floor(min(y,Y)-t)),bot=min(height-2,ceil(max(y,Y)+t))
     for(let j=top;j<=bot;j++){
       for(let i=left;i<=right;i++){
         const a=i+.5-x,d=j+.5-y,s=max(0,min(1,(a*dx+d*dy)*len))
         const e=a-s*dx,f=d-s*dy,z=max(0,min(1,t-sqrt(e*e+f*f)))
         if(z<=0)continue
         const p=((oy+j)*n+ox+i)*4
         if(z>.561||dst[p+3]<126){
           dst[p]=r;dst[p+1]=g;dst[p+2]=b
         }
         dst[p+3]=max(dst[p+3],255*z)
       }
     }
   }
 }

 // Two open pine sprays beside the narrow middle-distance trunk.
 // Give transparent texels a muted evergreen tone for distant mips.
 function* needles(data,n){
  const {min,max,floor}=Math
  const sc=n/1024
  for(let family=0;family<2;family++){
    const rnd=random(47242+family*8257)
    const x0=floor((family?683:595)*sc),y0=floor(419*sc)
    const line=twigBrush(data,n,x0,y0,82*sc,90*sc)
    // Side stems curve outward at different angles. The smaller
    // bundles of needles point away from each new lateral.
    const sprays=[]
    const side=family?1:-1
    let u=41,v=90
    for(let i=0;i<6;i++){
      const t=i*.2,X=41+side*(6.1*t*t-4*sin(4.16*t)),Y=77-9.36*i
      line(u,v,X,Y,2.19-.21*i,98,75,53)
      u=X;v=Y
      for(let j=-1;j<=1;j+=2){
        const a=j*(1.293-.396*t-.529*rnd())+.14*side
        const reach=12+12*rnd()+8*sin(t*2.63)
        const x=X+reach*sin(a),y=Y-reach*cos(a)
        line(X,Y,x,y,1.38,76,62,44)
        const leaves=t<.5?3:4
        for(let k=0;k<leaves;k++){
          const l=.663-.221*k
          const p=x+l*(X-x),q=y+l*(Y-y)
          const f=a+(k%2?1:-1)*j*(.454+.791*rnd())
          const L=(6.8+12.72*rnd())*(1.-.14*t)
          const ex=min(74,max(8,p+L*sin(f))),ey=min(77,max(10,q-L*cos(f)))
          sprays.push([p,q,ex,ey,f,.669+rnd()*.382+.147*t])
        }
      }
    }
    sprays.sort((a,b)=>b[3]-a[3])
    let idx=0
    for(const [x,y,X,Y,a,f] of sprays){
      line(x,y,X,Y,1.17,84,72,45)
      for(let j=0;j<24;j++){
        const t=.17+.84*rnd(),p=x+t*(X-x),q=y+t*(Y-y)
        const d=a+(j%2?1:-1)*(.12+1.47*rnd())*(1.21-.661*t)
        const l=(3.16+5.19*rnd())*.935*(1.21-.337*t)
        const bright=f*(.446+.562*rnd()+.489*t)
        const u=sin(d),v=cos(d)
        line(p,q,p+u*l,q-v*l,1.33-.369*t,119*bright*(1.-.069*v),141*bright,76*bright*(1.-.111*u))
      }
      if(!(++idx%11))yield
    }
    for(let j=0;j<90*sc;j++)
      for(let i=4*((y0+j)*n+x0),end=i+4*82*sc;i<end;i+=4)
        if(!data[i+3]){data[i]=64;data[i+1]=82;data[i+2]=52}
    yield
  }
 }
 // A discontinuous lit lip on lifted plates, deeper seams on
 // furrowed species. Yield at fixed row boundaries so the initial
 // emboss cannot monopolise a cold startup on the main thread.
 function* emboss(data,n){
   const stride=2*n
   let seed=7315
   for(let y=1;y<n/2-1;y++){
     let last=data[y*stride+1]
     for(let x=1,j=y*stride+4;x<n/2-1;x++,j+=4){
       const g=data[j+1],grad=last-data[j+5],plane=x>=n/4
       const grain=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
       const lift=grad*(plane?.315:.58)+(grain-.5)*(plane?18:27)+(plane?-1:6)
       data[j]+=lift;data[j+1]+=lift;data[j+2]+=lift
       last=g
     }
     if((y&15)===15)yield
   }
 }
 // A native-order word stores all four channels at once, matching
 // ImageData's clamping and rounding. Keep coverage unchanged.
 function* pad(data,words,n,x,y,width,height,r,g,b){
   const pixel=new Uint32Array(new Uint8ClampedArray([r,g,b,0]).buffer)[0]
   for(let j=0;j<height;j++){
     const off=(y+j)*n+x,end=off+width
     for(let i=off;i<end;i++)if(!data[4*i+3])words[i]=pixel
     if((j&31)===31)yield
   }
 }
 function* atlas(){
   const canvas=document.createElement('canvas'),n=mapSize
   canvas.width=canvas.height=n
   const ctx=canvas.getContext('2d',{willReadFrequently:true}),r=random(1017911437)
   ctx.scale(n/1024,n/1024)
   const rgb=(c,f=1)=>'rgb('+c.map(v=>v*f|0).join(',')+')'
   function line(x,y,a,b,w,color){
     ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=w
     ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
   }
   const tones=[[136,158,76],[113,143,76],[132,159,65],[116,147,73]]
   // Raster small blades directly into the shared texture. Thousands
   // of individually transformed clipped paths are expensive to record
   // and read back on startup, especially when opening over the park.
   const scale=n/1024,ink=ctx.getImageData(0,0,n,416*scale),dst=ink.data
   const {min,max,sqrt,abs,floor,ceil}=Math
   let ox,oy,kind
   function stamp(x,y,d,h,w,gain,roll,weather){
     const a=sin(d),b=cos(d),l=h*scale,r=w*scale,dx=l*a,dy=-l*b
     x*=scale;y*=scale
     const left=max(2,floor(x+min(0,dx)-r-.8)),right=min(256*scale-3,ceil(x+max(0,dx)+r+.8))
     const top=max(2,floor(y+min(0,dy)-r-.8)),bot=min(208*scale-3,ceil(y+max(0,dy)+r+.8))
     const red=tones[kind][0]*gain,green=tones[kind][1]*gain,blue=tones[kind][2]*gain
     const warm=weather>.971?.279:weather>.92?.133:0
     const ribH=1/max(.01,l),ribW=1/max(.01,r)
     for(let j=top;j<=bot;j++){
       let u=(left+.5-x)*a-(j+.5-y)*b,v=(left+.5-x)*b+(j+.5-y)*a
       for(let i=left;i<=right;i++,u+=a,v+=b){
         const s=u*ribH
         if(s<-.064||s>1.061)continue
         const off=v-r*roll*.95*s*(1.-s)
         let width=.0
         if(kind===0)width=.94*sqrt(max(0,4.*s*(1.-s)))*(1.148-.32*s)
         else if(kind===1)width=sqrt(max(0,3.864*(s+.084)*(1.-s)))*(1.23-.76*s)
         else if(kind===2)width=min(1.27*s,2.81-2.18*s)
         else width=min(.43+1.68*s,1.39-.843*s,2.51-2.51*s)+.085*cos(26.*s+.24)
         const extent=abs(off),edge=r*width-extent
         const end=l-u-(kind===2?1.03*max(0,1.-extent*ribW*2.3):0)
         const alpha=min(1,min(edge,end,u)+.51)
         if(alpha<.014)continue
         // Roll the two halves away from a pale midrib. Encode the slopes
         // in the two colour ratios that the nearby shader decodes.
         const side=off<0?-.68:.68
         const rollU=side*b+.645*roll*a,rollV=.645*roll*b-side*a
         const tip=1.+.141*(s-.5),flank=side*roll*.177
         const mid=.113*max(0,1.-1.84*extent)
         const light=tip*(.954+flank+mid+.08*extent*ribW)
         const p=((oy+j)*n+ox+i)*4
         const old=(1.-alpha)*dst[p+3]/255,total=alpha+old
         const a1=alpha*light/total,a0=old/total
         dst[p]=dst[p]*a0+red*a1*(1.+.14*rollU+warm)
         dst[p+1]=dst[p+1]*a0+green*a1*(1.-warm*.31)
         dst[p+2]=dst[p+2]*a0+blue*a1*(1.+.29*rollV-.32*warm)
         dst[p+3]=total*255
       }
     }
   }
   for(let i=0;i<8;i++){
     kind=i%4;ox=kind*n/4;oy=(i>>2)*208*scale
     const brush=twigBrush(dst,n,ox,oy,256*scale,208*scale)
     const q=random(10841+i*5482)
     const wave=i<4?1:-1
     function leaf(x,y,a,light,t){
       const h=[7.44,10.58,9.27,11.32][kind]*(.57+.643*q())*(1.01-.188*t)
       const w=h*[.34,.444,.567,.521][kind]*(.43+.817*q())
       const roll=q()*1.84-.92
       stamp(x,y,a,h,w,light*(.684+.684*q()),roll,q())
     }
     function twig(x,y,a,l,t,s,d){
       const dx=sin(a)*l,dy=-cos(a)*l
       const room=min(1,(116-abs(x-128))/(abs(dx)+.01),((dy<0?y:208-y)-13)/(abs(dy)+.01))
       const X=x+dx*room,Y=y+dy*room
       const q1=q()-.5
       const u=(x+X)*.5+dy*.254*q1,v=(y+Y)*.5-dx*.254*q1
       brush(x,y,u,v,1.34,100,83,55);brush(u,v,X,Y,1.09,116,101,47)
       const light=(.741+.139*t+.159*s)*(.782+.366*q())
       const pairs=kind===0?5:kind===2?4:3
       for(let j=0;j<pairs;j++)for(const sign of [-1,1]){
         const f=(j+.43+sign*.122)/pairs
         const x1=x+(X-x)*f+(u-(x+X)*.5)*(1-abs(1-2*f))
         const y1=y+(Y-y)*f+(v-(y+Y)*.5)*(1-abs(1-2*f))
         leaf(x1,y1,a+sign*(.561+q()*.94)+.12*d,light*(.96+.14*f),f)
       }
       leaf(X,Y,a,light*1.204,1)
     }
     let X=128,Y=205
     for(let j=0;j<7;j++){
       if(j)yield
       const x=X,y=Y,t=j/6
       X+=wave*(3.75*cos(j*.59))+9.6*(q()-.5);Y-=(j===0?33.4:17.4)+4.39*q()
       brush(x,y,X,Y,(eco?5.31:4.62)-j*.574,91,70,49)
       for(const d of [-1,1]){
         const A=X-(X-x)*q()*.68,B=Y+(y-Y)*q()*(j?.861:.205)
         const extent=(.76+.29*sin(.25+j*.61)-.111*t)*(.844+.214*cos(j*1.97+d*2.17+i))*(75+43*q())
         const reach=min(extent,(d<0?A:256-A)-23)
         const a=A+reach*d,b=max(29,B-9-q()*33)
         const u=A+(a-A)*.576,v=B+(b-B)*(.72-q()*.45)
         brush(A,B,u,v,2.19,92,71,49);brush(u,v,a,b,1.43,100,84,58)
         for(let p=0;p<6;p++){
           const s=(p+.321+q()*.34)/6
           const xx=A+(a-A)*s,yy=s<.576?B+(v-B)*s/.576:v+(b-v)*(s-.576)/.424
           const theta=d*((p%2?-.122:1.568)+q()*1.21-.524)
           twig(xx,yy,theta,13+23*q(),t,s,d)
         }
       }
     }
     twig(X,Y,.31*wave,26,1,1,wave)
     yield
   }
   ctx.putImageData(ink,0,0)
   // Four close-distance shoots fit the spare strip above the bark.
   // Their larger leaves use a central rib and secondary veins. This
   // patch is only sampled by the closest, folded terminal shoots.
   if(!eco)for(let family=0;family<4;family++){
     ctx.save();ctx.translate(family*128,416)
     ctx.beginPath();ctx.rect(3,4,122,88);ctx.clip()
     const rand=random(8881+family*389)
     function twig(x,y,a,b){
       line(x,y,a,b,2.4,'#654837');line(x,y-1,a,b-1,.8,'#a19a57')
     }
     function blade(x,y,theta,h,w,gain){
       const shape=new Path2D(),pts=[]
       const row=family===0?[[0,0],[.74,-.14],[1,-.47],[.91,-.73],[.61,-.93],[0,-1]]:
         family===1?[[0,0],[.38,.074],[.78,-.042],[.957,-.18],[1,-.376],[.81,-.638],[.476,-.763],[.296,-.84],[0,-1]]:
         family===2?[[0,0],[.108,-.27],[.36,-.52],[1,-.786],[.934,-.881],[.76,-.947],[.57,-.945],[.432,-.988],[.16,-.983],[0,-.824]]:
         [[0,0],[.487,-.026],[.699,-.138],[.634,-.197],[.913,-.226],[.78,-.331],
          [.864,-.444],[1,-.683],[.702,-.609],[.513,-.623],[.573,-.696],[.334,-.66],
          [.381,-.777],[.196,-.746],[0,-1]]
       for(let j=0;j<row.length;j++)pts.push(row[j])
       for(let j=row.length-2;j>=1;j--)pts.push([-row[j][0]*(.88+rand()*.16),row[j][1]*.962])
       shape.moveTo(0,0)
       for(let i=1;i<pts.length;i++){
         const [a,b]=pts[i-1],[u,v]=pts[i]
         if(family===1&&i<pts.length-1){
           shape.lineTo(.41*u+.59*a+.048*Math.sign(u),.41*v+.59*b)
           shape.lineTo(.65*u+.35*a-.037*Math.sign(u),.65*v+.35*b)
         }
         shape.lineTo(u,v)
       }
       shape.closePath()
       ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.scale(w,h)
       ctx.clip(shape)
       const [red,green,blue]=tones[family]
       const gradient=ctx.createLinearGradient(-1,0,1,-.18)
       for(const [t,V,d] of [[0,.88,-.88],[.456,.906,-.73],[.489,1.134,.42],[.781,1.08,.92],[1,.961,.33]]){
         const u=d*cos(theta)+.29*sin(theta),v=.29*cos(theta)-d*sin(theta)
         gradient.addColorStop(t,rgb([red*(1.+.14*u),green,blue*(1.+.29*v)],gain*V))
       }
       ctx.fillStyle=gradient;ctx.fill(shape)
       if(family===2){
         for(let j=-5;j<=5;j++)line(0,-.18,j*.17,-1,.031,'rgba(242,247,151,.31)')
       }else{
         for(const s of [-1,1])for(let j=0;j<4;j++){
           const a=family===3?.028+.121*j:.1+.179*j
           const b=family===3?.243+.263*j:.29+.22*j
           line(0,-a,s*(family===3?1.1:.948),-b,.032,'rgba(213,226,123,.364)')
         }
         line(0,.041,.02,-.998,.047,'rgba(243,236,157,.596)')
         line(.037,.038,.057,-.957,.026,'rgba(63,60,19,.39)')
       }
       ctx.restore()
     }
     if(family===0){
       for(const a of [-.816,.113,.867]){
         const x=64+sin(a)*58,y=92-cos(a)*72
         twig(64,92,x,y)
         for(let i=1;i<=6;i++)for(const s of [-1,1]){
           const t=(i-.563)/6
           blade(64+(x-64)*t,92+(y-92)*t,a+s*(.84+.27*rand()),12+rand()*6,4.2+rand()*1.44,.68+t*.37+rand()*.166)
         }
         blade(x,y,a,12,4,1.1)
       }
     }else{
       twig(64,93,60,55);twig(60,55,73,37)
       twig(60,55,40,46);twig(64,78,87,67)
       const curved=family===2?.71:1
       for(const [x,y,a,h,w] of [[61,75,-1.19,43,22],[88,66,.93,32,19],[39,49,-.45,36,21],[68,46,.392,39,23]]){
         blade(x,y,a,h*curved,w,.889+.26*rand())
       }
     }
     ctx.restore()
     yield
   }
   // Fissures, chipped plate boundaries, lichen and peeling plane bark.
   // The 512-pixel runs cover the initial three metres of stem in one pass.
   for(let kind=0;kind<2;kind++){
     // Some canvas backends record paths until the next read. Flush a
     // single pixel per small batch so the final plate emboss does not
     // rasterize both entire bark panels during a single loading slice.
     const flush=()=>ctx.getImageData(kind*n/4,n/2,1,1)
     ctx.save();ctx.translate(kind*256,512)
     ctx.beginPath();ctx.rect(0,0,256,512);ctx.clip()
     ctx.fillStyle=kind?'#aa9f81':'#67564a';ctx.fillRect(0,0,256,512)
     const tones=kind?[[203,187,155],[164,152,119],[128,121,96],[124,111,91],[185,182,147],[156,147,133]]:[[104,94,78],[112,93,77],[100,84,69],[132,119,97],[124,114,100]]
     for(let j=0;j<(eco?480:1060);j++){
       const x=r()*256,y=r()*512,w=(kind?1:.49)*(j<260?9+18*r():1+5*r()),h=w*(kind?.6+1.13*r():2+3*r()),skew=.42*r()-.21
       const p=new Path2D()
       for(let k=0;k<18;k++){
         const a=k*tau/18,l=.48+.64*r(),z=sin(a)*l*h
         p.lineTo(x+cos(a)*w*l+z*skew,y+z)
       }
       p.closePath()
       ctx.strokeStyle='rgba(43,32,27,.295)';ctx.lineWidth=kind?1:2;ctx.stroke(p)
       ctx.fillStyle=rgb(tones[r()*tones.length|0],.81+r()*.38);ctx.fill(p)
       if((j&63)===63){flush();yield}
     }
     for(let j=0;j<(eco?100:230);j++){
       let x=r()*256,y=r()*512
       const len=kind?2+7*r():6+11*r()
       for(let p=0;p<len;p++){
         const b=x+r()*3.1-1.55,c=y+2+r()*(kind?2:6)
         line(x,y,b,c,.4+r()*1.47,'rgba(32,24,17,.42)')
         line(x+1.2,y,b+1.2,c,.78,'rgba(238,220,188,.34)')
         x=b;y=c
       }
       if((j&63)===63){flush();yield}
     }
     for(let j=0;j<(eco?1200:4600);j++){
       ctx.fillStyle=r()<.5?'rgba(32,27,20,.27)':'rgba(231,212,176,.26)'
       ctx.fillRect(r()*256,r()*512,.7+r()*1.7,1+2*r())
       if((j&511)===511)yield
     }
     // Faint lichen rosettes in the bark fissures. Keep RNG independent.
     const fleck=random(389+kind)
     ctx.globalCompositeOperation='source-atop'
     for(let i=0;i<(eco?31:73);i++){
       let x=fleck()*256,y=fleck()*512
       const pale=fleck()>.49,rough=1.47+2*fleck()
       for(let j=0;j<17;j++){
         const radius=.33+rough*fleck(),ink=pale?'rgba(185,190,133,.113)':'rgba(72,76,39,.113)'
         ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill()
         x+=fleck()*7-3.5;y+=fleck()*9-4.5
       }
       if((i&31)===31){flush();yield}
     }
     ctx.restore()
     yield
   }
   const bark=ctx.getImageData(0,n/2,n/2,n/2)
   yield* emboss(bark.data,n)
   ctx.putImageData(bark,0,n/2)
   yield
   // Crumbly, packed soil between the exposed flutes. The irregular lip
   // and outlying loose mulch work on gravel, grass and dirt alike. This
   // cell is packed into a short row, compensate for the squash in UV.
   ctx.save();ctx.translate(895,462);ctx.scale(1,.326)
   const loam=random(77254)
   ctx.beginPath()
   for(let i=0;i<=88;i++){
     const a=tau*(i%88)/88,t=68+4*sin(4*a)+3*cos(7*a)+3*sin(11*a)+6*loam()
     if(!i)ctx.moveTo(t,0);else ctx.lineTo(t*cos(a),t*sin(a))
   }
   ctx.closePath()
   const contact=ctx.createRadialGradient(0,0,26,0,0,80)
   contact.addColorStop(0,'#453126');contact.addColorStop(.61,'#765845')
   contact.addColorStop(1,'#9f8870');ctx.fillStyle=contact;ctx.fill()
   const mulch=['#574439','#a79479','#614435','#46362d','#89725a','#bea989']
   for(let j=0;j<1200;j++){
     const h=r()*tau,d=33+44*r(),w=.85+3.3*r(),v=.62+1.85*r()
     ctx.fillStyle=mulch[loam()*mulch.length|0]
     ctx.fillRect(d*cos(h),d*sin(h),w,v)
     if(!(j%11))line(d*cos(h),d*sin(h)+v,d*cos(h)+w,d*sin(h)+v,.95,'#33261d')
   }
   ctx.restore()
   yield
   // Finer detail trees use real boughs. At the intermediate scale, wrap
   // six individual asymmetric crown lobes around an upright framework.
   // Each lobe sits in its own part of the volume, so its parallax and
   // reveal order survive both street and overhead approaches.
   ctx.save();ctx.translate(512,416);ctx.scale(80/256,96/256)
   ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip()
   const branch=(x,y,X,Y,w)=>line(x,y,X,Y,w,'#5e4939')
   branch(128,256,125,131,10.5);branch(125,135,134,58,6)
   for(let i=0;i<8;i++){
     const side=i%2?1:-1,s=i/8,x=128+side*(83-42*s),y=88-64*s
     const a=128+side*(27+7*r()),b=102-61*s
     branch(128,155-69*s,a,b,5.4-2*s)
     branch(a,b,x,y,3.7-1.4*s)
     branch(a,b,x-side*22,y-23,2.8)
   }
   ctx.restore()
   // Two pendant Salix sprays fit in the unused gutters either side
   // of the small soil disk. Their narrow blades sweep down a hanging
   // switch. The warm pale strip is the exposed underside of a blade.
   if(!eco)for(let i=0;i<2;i++){
     const noise=random(3471+i*173)
     const x=i?1004:788
     const at=t=>x+1.43*sin(t*8.31+i*.637)+1.04*t
     ctx.save()
     ctx.beginPath();ctx.rect(x-16,419,32,90);ctx.clip()
     const stem=(u,v,X,Y,w)=>line(u,v,X,Y,w,'#796438')
     let prev=x
     for(let j=1;j<=8;j++){
       const t=j/8
       stem(prev,419+86*(j-1)/8,at(t),419+t*86,1.35-.72*t)
       prev=at(t)
     }
     for(let b=0;b<3;b++){
       const s=b===1?-1:1
       const y=b?428+noise()*19:420,tail=b?25+noise()*31:75
       const dx=b?4.5+noise()*4.45:0,base=at((y-419)/86)
       if(b)stem(base,y,base+dx*s,y+tail,.94)
       for(let j=0;j<(b?23:63);j++){
         const f=(j+.83*noise())/(b?23:63),side=(j%2?1:-1)
         const X=b?base+dx*f*s:at(f*.872),Y=y+f*tail
         const angle=side*(.181+.494*noise())
         const L=(4.46+6.77*noise())*(b?.873:1.),W=(.481+.757*noise())
         const c=cos(angle),a=sin(angle),d=(.076+.27*noise())*side
         const pigment=j%3?[126,156,70]:[139,167,103]
         const light=(.74+.514*noise())*(.865+.17*f)
         const P=(t,q)=>[X+L*t*(a+d*(1-t))+W*q*c,Y+L*t*c-W*q*a]
         const tip=P(1,0)
         ctx.beginPath();ctx.moveTo(X,Y)
         ctx.quadraticCurveTo(...P(.377,1.52),...tip)
         ctx.quadraticCurveTo(...P(.442,-1.49),X,Y)
         ctx.fillStyle=rgb(pigment,light)
         ctx.fill()
         line(X,Y,...P(.64,-.146),.407,'rgba(214,219,133,.471)')
       }
     }
     ctx.restore()
   }
   // WebGL averages transparent black into the coarse leaf mips of a
   // canvas. Supply a low-saturation leaf colour at zero coverage. Keep
   // the exact alpha and all non-leaf panels. No second texture or sampler.
   const rgba=ctx.getImageData(0,0,n,n).data
   yield
   yield* needles(rgba,n)
   yield* broadleaf(rgba,n)
   const words=new Uint32Array(rgba.buffer,rgba.byteOffset,rgba.length/4),band=n>>2
   for(let k=0;k<4;k++){
     const [R,G,B]=tones[k]
     yield* pad(rgba,words,n,k*band,0,band,416*scale,R*.628,G*.706,B*.73)
     // Without padding black edges creep in through the coarser mips.
     if(!eco)yield* pad(rgba,words,n,(2+(k&1))*band,(2+(k>>1))*band,band,band,
       R*.559,G*.62,B*.658)
   }
   map.image.data=new Uint8Array(rgba.buffer)
   map.needsUpdate=true
 }
 // Only the city startup path hands us the cooperative scheduler. Standalone
 // stands and test captures have their texture populated before we return.
 const painting=atlas()
 if(prepareAtlas)prepareAtlas(painting)
 else while(!painting.next().done){}
 // CC0 Poly Haven bark_platanus and bark_willow_02. Albedo and GL
 // normals share a raw sampler, with periodic 16 px gutters on all sides.
 // Keep the painted bark for the first frame, distant view and offline use.
 // The individually placed SoHo trees use the same CC0 scan,
 // texture object and gauge-aware relief as the streamed forest.
 const barkSource=(strength)=>`
       vec2 st=vec2(.015625+.5*plane,.515625)+.46875*fract(barkST);
       float range=1.-smoothstep(${eco?'6.,17.':'11.,32.'},vViewPosition.z);
       float footprint=min(dot(dx,dx),dot(dy,dy));
       float blend=range*(1.-smoothstep(.00064,.0041,footprint));
       vec3 scan=textureGrad(barkScan,st,.46875*dx,.46875*dy).rgb;
       // Bring the darker exposed plates back toward NYC plane's grey
       // and cream tones. Preserve large areas of older painted bark.
       vec3 aged=scan*scan*mix(vec3(.86,.89,.91),vec3(2.33,2.86,3.17),plane);
       aged*=clamp(.42+1.28*scan.g+.27*plane,.58,1.28);
       diffuseColor.rgb=mix(diffuseColor.rgb,aged*vColor.rgb,blend*(.77-.29*plane));
       vec2 relief=textureGrad(barkScan,st-vec2(0.,.5),.46875*dx,.46875*dy).rg*2.-1.;
       // Cotangent frame from the deformed cylinder. Crests receive
       // direct sun and ambient skylight even far down in the root flare.
       vec3 t=cross(dq,normal),b=cross(normal,dp);
       vec3 du=t*dx.x+b*dy.x,dv=t*dx.y+b*dy.y;
       float inv=inversesqrt(max(1.e-19,max(dot(du,du),dot(dv,dv))));
       float rough=blend*(${strength})*inv*faceDirection;
       normal=normalize(normal+rough*(du*relief.x+dv*relief.y));
       diffuseColor.rgb*=1.+blend*.16*(relief.x+.38*relief.y);
     `
 const barkShader=barkSource('.87-.23*plane')
 const streetBark=barkSource('1.043-.231*plane')
 const scanned={value:false}
 const bark=new T.TextureLoader().load('./data/city-bark.webp',()=>{scanned.value=true})
 bark.anisotropy=eco?2:4
 const foliage=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:eco?.35:.274,alphaToCoverage:!eco})
 const depth=new T.MeshDepthMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.43,depthPacking:T.RGBADepthPacking})
 const breeze={value:0},canopyActive={value:false}
 const windForce=k.wind||{value:1},autumn=k.autumn||{value:0},spring=k.spring||{value:0}
 const flowers=season.springAtlas(k)
 const patches=season.drifts(k).value
 const skyFill=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
 // Matrix y shear is measured ground slope for the planting well and roots.
 // Cancel it gradually up the bole, including in the close shadow pass.
 function warp(shader,shadow=false){
   // Static shadow tiles can be drawn many seconds apart. Sample
   // their branch load at rest and keep the live gust on the colour pass.
   shader.uniforms.spreadWind=shadow?{value:0}:breeze
   shader.uniforms.forestWind=shadow?{value:0}:windForce
   const lookup='varying vec2 shootUV;\n'
   // Preserve the fine definition within arm's reach. Subpixel leaves
   // need a wider footprint as the camera travels along a tree-lined path.
   const bias=shadow||eco?'-.515':'mix(-.382,-.095,smoothstep(4.,32.,vViewPosition.z))'
   shader.fragmentShader=lookup+shader.fragmentShader.replace('#include <map_fragment>',
     T.ShaderChunk.map_fragment.replace('vMapUv','shootUV, vMapUv.y>.594?'+bias+':0.'))
   // Flip whole sprigs or choose their sibling silhouette. The same
   // variation is used by the shadow pass, including the seed.
   shader.vertexShader='attribute vec4 fanAxis;\n'+lookup+shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     #ifdef USE_INSTANCING_COLOR
       if(uv.y>.594){
         float flip=fract(dot(color.gb,vec2(.581,.814))+dot(instanceMatrix[3].xz,vec2(.614,.47)));
         if(flip>.5)vMapUv.x=.25*(2.*floor(uv.x*4.)+1.)-uv.x;
         if(flip>.744)vMapUv.y+=uv.y>.797?-.203125:.203125;
       }
     #endif
     shootUV=vMapUv;
     #ifdef USE_INSTANCING_COLOR
       // The outer fork and the short, bushier side shoots use identical
       // bend and visibility coordinates. Only the texture lookup changes.
       if(color.r<0.){
         float family=floor(uv.x*4.);
         vec2 centre=vec2(.5+.25*mod(family,2.),.25-.25*floor(.5*family));
         vec2 local=vec2(fract(4.*vMapUv.x),1.-fract((1.-vMapUv.y)*4.92308));
         shootUV=centre+.25*local;
         if(color.r< -5.5){
           float x=vMapUv.y>.797?636.:724.;
           shootUV=vec2(x+81.*(local.x-.5),515.+89.*local.y)/1024.;
         }else if(color.r< -2.5){
           // The willow's pendant leaves use the two narrow cells
           // flanking the soil. Keep the parent twig at the top.
           float x=vMapUv.y>.797?788.:1004.;
           shootUV=vec2(x+31.*(local.x-.5),605.-90.*local.y)/1024.;
         }
       }
     #endif
   `)
   const handoff=!shadow&&(k.world?.canopy?.airGrove?.mix||k.world?.canopy?.handoff)
   const overlap=handoff&&handoff.includes('float canopyMix(')
   if(overlap)shader.fragmentShader='varying float treeBlend;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
     // Each folded shoot retains one phase at the change of scale.
     // Withdraw the open outer sprays while the larger projected lobes
     // arrive. Keep the inner scaffold until they meet at the same fork.
     if(treeBlend>.046){
       float offset=leafState.y;
       float weight=smoothstep(.084+.458*offset-.037*leafState.x,.549+.432*offset,treeBlend);
       diffuseColor.a*=1.-.864*weight;
     }
     #include <alphatest_fragment>`)
   if(handoff)shader.uniforms.canopyActive=canopyActive
   shader.vertexShader=(overlap?'varying float treeBlend;':'')+(handoff?'uniform bool canopyActive;'+handoff:'')+window.CityCrownLayout.drape+window.CityCrownLayout.spread+season.wind+'uniform float spreadWind,forestWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     #ifdef USE_INSTANCING
       float branchSpin=0.;
       // Sample the nonlinear crown deformation close to each petiole.
       // Moving its corners independently turns a folded leaf cluster into
       // a pointed strip when a heavy branch sweeps across the skyline.
       bool cluster=fanAxis.w>0.&&color.r<0.&&color.r> -2.5;
       vec3 joint=position;
       // A broadleaf fork lies inside a triangle. All corners must use
       // its exact location for the nonlinear bend and the shared gust.
       if(cluster)joint=vec3(color.g,fract(-1024.*color.r)*10.,color.b);
       else if(fanAxis.w>0.)joint=mix(position,vec3(color.g,fanAxis.w*10.,color.b),.681);
       #ifdef USE_INSTANCING_COLOR
         // The wood's monochrome albedo frees two colour components
         // for the radial offsets from its branch centreline. Shift the
         // cross section without pulling adjacent limbs or foliage away.
         if(uv.x<.5&&uv.y<.5){
           float gain=instanceColor.g<0.?.194:
               (floor(fract(instanceColor.g*1024.)*256.)-120.)/240.;
           transformed.xz+=color.gb*gain;
         }
         float packedGrowth=floor(256.*fract(instanceColor.b*256.));
         float footRoom=mod(packedGrowth,2.)*floor(fract(instanceColor.b*65536.)*4.);
         if(color.r>3.5&&position.y<1.05&&uv.y<.5&&uv.x<.5){
           // Finer roots turn below the soil at different distances.
           // Non-soil flutes end inside the paved opening.
           float foot=smoothstep(.17,.333,length(position.xz));
           vec2 p=instanceMatrix[3].xz;
           float axis=dot(position.xz,vec2(.479,1.879))/max(.08,length(position.xz));
           float s=sin(1.74*axis+dot(p,vec2(.2841,-.6215)));
           float q=min(1.,footRoom*.421+.07*mod(packedGrowth,2.));
           transformed.y+=foot*mix(-.102,.021*s-.006,q);
           transformed.xz*=1.+foot*mix(-.427,.119*s,q);
         }
         float radiusRatio=1.+floor(.5*packedGrowth)*.015625;
         // A negative green component marks a curated district tree.
         // Those use the district's own handoff and measured shaft width.
         // Mature woodland stems gain girth above park soil. Keep roots
         // clear of street furniture on sidewalks and in planting wells.
         float baseWidth=1.+mod(packedGrowth,2.)*min(.47,(radiusRatio-1.)*.38);
         // Outside park soil fit the outer well and exposed root tips to
         // the street clearance used by sources/details.cjs.
         if(position.y<.06||position.y<1.37&&(instanceColor.g>=0.||color.r>3.5)){
           float r2=dot(transformed.xz,transformed.xz);
           float limit=.215+.087*footRoom;
           if(r2>limit*limit)transformed.xz*=limit*inversesqrt(r2);
         }
         if(instanceColor.g<0.)baseWidth=3.*fract(abs(instanceColor.g)*256.);
         float taper=mix(baseWidth/radiusRatio,1.,smoothstep(1.86,5.3,joint.y));
         transformed.xz*=taper;
       #endif
       float shear=dot(transformed.xz,vec2(instanceMatrix[0].y,instanceMatrix[2].y));
       transformed.y-=shear*smoothstep(.06,.55,position.y)/instanceMatrix[1].y;
       vec2 root=instanceMatrix[3].xz;
       vec2 phase=fract(root*vec2(.217,.352)+root.yx*.147)-.5;
       float w=max(0.,position.y-2.18);
       if(uv.y>.594||uv.x<.5&&uv.y>.5){
         // Every vertex of a folded shoot carries the same petiole
         // location in green and blue. Turn it about that point. The
         // two halves of a leaf never separate from the actual twig.
         vec2 side=position.xz-color.gb;
         vec2 habit=fract(color.gb*vec2(1.91,.73)+phase+color.bg*.63)-.5;
         branchSpin=habit.x*(color.r<0.?.799:.581);
         transformed.xz+=branchSpin*(vec2(-side.y,side.x)-.5*branchSpin*side);
         transformed.y+=smoothstep(2.68,3.98,cluster?joint.y:position.y)*dot(side,habit.yx)*.287;
         if(uv.y>.594){
           // Leaf clusters spread to either side of the supporting twig.
           // A pendulous flank and a shorter one break up the rigid
           // straight tips seen against the sky. The petiole stays fixed.
           float wing=fract(uv.x*4.)-.5;
           float tip=1.-fract((1.-uv.y)*4.92308);
           // The fork is at 1 - 161/256 from the lower edge. Rotation
           // and shear about that point preserve its position even when
           // the wings have very different slopes.
           float curve=cluster?.186*(tip-.37109375)+.32*wing*habit.x:
                             tip*tip*abs(wing)*(.372+wing*habit.x);
           transformed.xz+=side*(.133*habit.y-(cluster?.01852:.294*curve));
           transformed.y-=smoothstep(2.73,4.16,cluster?joint.y:position.y)*curve*(.537+.43*habit.y);
         }
       }
       #ifdef USE_INSTANCING_COLOR
         // Where the canopy meets masonry, a broad spray turns in the
         // plane of the wall before its tips are pruned. Narrow both
         // wings around the painted petiole. Trimming the tips alone
         // can pull the middle of the spray away from its branch.
         float wallCode=floor(128.*fract(abs(instanceColor.r)*4096.));
         float bin=mod(wallCode,8.);
         float width=0.,limit=0.,squeeze=0.;
         vec2 wall=vec2(0.),facet=vec2(0.);
         if(bin<6.5&&position.y>1.9){
           float a=floor(wallCode*.125)*.3926990817;
           wall=vec2(cos(a),sin(a));
           vec2 u=instanceMatrix[0].xz,v=instanceMatrix[2].xz;
           limit=.433+.465*bin+.074*bin*bin;
           width=7.3*sqrt(length(u)*length(v));
           if(cluster){
             vec2 h=vec2(dot(u,wall),dot(v,wall));
             squeeze=.782*smoothstep(.21*limit-.119*width,.73*limit-.031*width,dot(h,joint.xz));
             facet=normalize(h);
             vec2 trim=facet*(squeeze*dot(facet,transformed.xz-joint.xz*taper));
             transformed.xz-=trim;
             transformed.y+=dot(trim,vec2(instanceMatrix[0].y,instanceMatrix[2].y))/instanceMatrix[1].y;
           }
         }
       #endif
       #ifdef USE_INSTANCING_COLOR
         // Sample clearance around the branch axis. Keep a small share
         // of the bend local to the outer tip over a kerb or trail.
         vec2 pin=cluster?.839*(transformed.xz-joint.xz*taper):vec2(0.);
       #endif
       // A shallow bow below the first limb, then a return toward
       // the crown. The root remains at the registered coordinates.
       float lean=max(0.,joint.y-.49);
       transformed.xz+=phase*lean*vec2(.133,.149)*smoothstep(.47,1.79,joint.y);
       float bow=smoothstep(.48,1.795,joint.y)*(1.-smoothstep(1.795,3.72,joint.y));
       transformed.xz+=bow*(phase.yx*vec2(.102,-.131)+.054*phase);

       float mature=0.;
       #ifdef USE_INSTANCING_COLOR
         mature=smoothstep(.17,1.45,radiusRatio-1.);
       #endif
       // Displace the crown only. Branch endpoints and their attached
       // leaves share the same deformation, including in the shadow pass.
       float moving=clamp(forestWind,0.,2.35);
       float gust=spreadWind*1.72-dot(root,vec2(.437,.194))+.34*joint.z+.37*joint.y;
       float bend=smoothstep(1.15,6.9,joint.y);
       float crown=sin(dot(phase,joint.xz)*1.446+.612*joint.y);
       float fan=cos(dot(phase.yx,joint.xz)*1.097+.527*joint.y);
       vec2 asymmetry=phase*vec2(1.,-.77)+.32*phase.yx;
       transformed.xz*=1.+bend*(crown*.075+fan*.058+.234*mature*asymmetry);
       vec2 twist=vec2(-position.z,position.x);
       transformed.xz+=twist*bend*(.063*crown-.046*fan);
       // Each tree has its own yaw and width. Turn the common wind into
       // the stem's frame so the crowns on one street bow the same way.
       vec2 direction=vec2(.914,.406);
       vec2 localWind=vec2(dot(direction,instanceMatrix[0].xz),dot(direction,instanceMatrix[2].xz));
       localWind*=inversesqrt(max(.00001,dot(localWind,localWind)));
       float slow=forestGust(root,spreadWind);
       float flex=1.+.38*slow+.086*sin(gust);
       vec2 sway=vec2(.0051*sin(gust),.0047*sin(.78*gust+.54*joint.x));
       transformed.xz+=w*(phase*(.098+.121*mature)+moving*(sway+localWind*(.0132*slow+.0029*flex)));
       transformed.y+=bend*(dot(phase,joint.zx)*(.261+.106*mature)+crown*.154+fan*.09);
       // A mature freestanding crown has a lower fork and more reaching
       // side limbs than a sidewalk sapling. Shift the whole scaffold,
       // preserving the rooted section, clearance and measured top.
       #ifdef USE_INSTANCING_COLOR
         float sizeY=instanceMatrix[1].y;
         float arch=mature*smoothstep(1.21,2.34,sizeY);
         if(arch>0.&&instanceColor.g>=0.){
           float sweep=smoothstep(.49,2.96,joint.y)*(1.-smoothstep(3.4,8.85,joint.y));
           float rim=dot(joint.xz,joint.xz);
           float side=smoothstep(.34,7.41,rim);
           transformed.xz*=1.+arch*sweep*(.261+.137*phase.x+.096*side+.063*fan);
           float lift=sweep*(.37+.28*phase.y+.227*crown+.347*side);
           transformed.y-=arch*min(lift,max(0.,transformed.y-2.78/sizeY));
         }
         // The survey distinguishes avenue elms, pin oaks and ginkgo
         // in the same template families as other urban species. Use
         // the remaining fraction below the facade bits for their habit.
         float avenue=fract(abs(instanceColor.r)*524288.)-.5;
         if(abs(avenue)>.12&&joint.y>1.45){
           float rim=dot(joint.xz,joint.xz);
           float side=smoothstep(.083,5.67,rim);
           float lower=1.-smoothstep(4.58,7.63,joint.y);
           float shoulder=smoothstep(1.49,3.88,joint.y);
           float limb=shoulder*(1.-smoothstep(6.49,8.51,joint.y));
           float outer=smoothstep(3.45,11.6,rim);
           if(mod(packedGrowth,2.)>.5){
             // Natural soil. Shape each fork at the same hinge as its
             // shoots. Keep the roots, low bole and survey summit fixed.
             float family=avenue<-.31?0.:avenue<0.?1.:avenue>.31?2.:3.;
             float width=parkTreeWidth(root,family,sizeY*8.8);
             float age=smoothstep(.82,2.14,sizeY);
             float strata=.144*phase.x+.096*fan+.062*crown;
             float bias=0.,lift=0.;
             if(avenue<-.31){
               // Honeylocust. Open horizontal tiers above a clear trunk.
               bias=.11*(1.-lower)-.19*lower+.68*strata;
               lift=lower*(.874+.281*crown+.334*phase.y)-outer*(.149+.184*fan);
             }else if(avenue<-.19){
               // Elm. A vase of steeply climbing limbs, then a sweep
               // outward. Older terminal sprays hang below their forks.
               bias=.139+strata-.352*lower*(1.-.54*side);
               lift=.69+.222*crown+.271*phase.y-outer*(.49+.545*age+.166*fan);
             }else if(avenue<0.){
               // Linden. Lower branches turn down below a narrow leader.
               bias=.093*lower-.168*(1.-lower)+.49*strata;
               lift=.117+.217*fan-.427*side*(lower+.32*age);
             }else if(avenue>.31){
               // Ginkgo. A column when young, opening into rising fans.
               bias=.09*(1.-lower)-.237*lower+.71*strata;
               lift=side*(.787+.247*fan+.394*(1.-age))+.143*lower;
             }else{
               // Plane. Strong irregular scaffold and low, broad elbows.
               bias=.132*lower-.065+strata;
               lift=.141+.387*crown+.279*phase.y+side*(.112-.47*age);
             }
             transformed.xz*=1.+shoulder*(width-1.)+limb*bias;
             transformed.y+=max(limb*lift,min(0.,2.89/sizeY-transformed.y));
           }else if(avenue<-.31){
             // Willow oak, spreading lower limbs and a rounded upper crown.
             transformed.xz*=1.+limb*(.021+.134*phase.x+.073*crown);
             transformed.y+=limb*(.489+.249*fan+.142*crown-outer*(.724+.196*phase.y));
           }else if(avenue<0.){
             // American elm, forks sweep upwards before spreading out.
             float load=limb*side*(.917+.271*phase.x+.134*fan);
             transformed.xz*=1.+limb*(.155+.13*phase.y+.084*crown)-lower*.27*shoulder*(1.-side);
             transformed.y+=limb*(.63+.317*phase.y+.247*fan)-load*(.162+.865*outer);
           }else if(avenue<.31){
             // Pin oak, descending lower branches and a narrower leader.
             float young=1.-smoothstep(.72,1.34,sizeY);
             transformed.xz*=1.+shoulder*(.091*lower-(.109+.09*young)*(1.-lower)+.065*crown);
             transformed.y+=limb*(.176+.17*fan-side*lower*(.453+.175*phase.y+.423*outer));
           }else{
             // Ginkgo fans rise in upright, slightly off-centre tiers.
             transformed.xz*=1.+shoulder*(.102*fan+.079*phase.x-.151*lower);
             transformed.y+=limb*side*(.737+.32*crown+.22*phase.y);
           }
         }
         // Where a large crown meets open grass its side branches dip
         // towards the light. Give the large forks some of that load,
         // keeping a clear space below each low spray. The branch and
         // leaf deformation is shared with the shadow pass.
         if(instanceColor.g>=0.&&mod(packedGrowth,2.)>.5){
           // Open shoulders of mature stand trees round over at the
           // summit. Use the same smooth deformation for wood and leaf.
           // Do not change the dimensions at the bole or the crown tip.
           float head=arch*smoothstep(3.15,6.14,joint.y)*(1.-smoothstep(6.6,8.56,joint.y));
           float rim=smoothstep(.73,3.64,dot(joint.xz,joint.xz));
           transformed.xz*=1.+head*(.087+.034*crown);
           transformed.y-=head*rim*(.216+.143*fan);
           float edge=crownDrop(root,phase,sizeY*8.8);
           if(edge>.001){
             float lower=smoothstep(.68,2.32,joint.y)*(1.-smoothstep(2.55,5.34,joint.y));
             float branch=smoothstep(.411,2.79,length(joint.xz));
             float side=clamp(.913+.458*phase.y+.217*fan+.177*crown,.346,1.267);
             transformed.xz*=1.+edge*(lower*(.124+.074*phase.x)+.077*branch*side);
             float skirt=1.-smoothstep(4.68,8.46,joint.y);
             float fall=edge*skirt*side*branch;
             float room=max(0.,transformed.y-2.72/sizeY);
             transformed.y-=min(2.281*fall,.936*room);
           }
           // Mature stands bend outwards in search of light. Past the
           // outer fork, attenuate only the excess spread of a heavy
           // lower lateral. Use the petiole, not the projected corners.
           // An independent radial cap would detach the fan from the
           // wood after interpolation on a large tree.
           if(arch>0.){
             float spread=smoothstep(3.14,11.31,dot(joint.xz,joint.xz));
             float lower=1.-smoothstep(5.86,8.16,joint.y);
             float load=.232+.06*phase.x+.038*fan+.042*crown;
             transformed.xz*=1.-arch*spread*lower*load;
           }
         }
       #endif
       if(uv.y>.594||uv.x<.5&&uv.y>.5){
         // Sheltered twigs and lighter tips move at different frequencies.
         float terminal=uv.y>.594?1.-fract((1.-uv.y)*4.92308):clamp((uv.y-.501)*11.38,0.,1.);
         float flutter=.0124*bend*moving*flex*sin(gust*2.35+.92*(cluster?joint.x:position.x));
         // Roll the two ends of an exposed cluster in opposite directions.
         // The stem stays fixed. Shadows and foliage use the same gust.
         float side=fract(uv.x*(uv.y>.594?4.:8.))-.5;
         float tip=cluster?terminal-.37109375:terminal;
         float roll=side*(cluster?.643:terminal);
         transformed.xyz+=flutter*(tip*vec3(.86,.48,.25)+roll*vec3(.41,1.37,-.68));
       }
       if(uv.x>.5&&uv.y<.594&&position.y>1.){
         // Compute camera-facing axes in local coordinates. Each root has
         // a different rotation and radius. Leave the stem vertical.
         bool stem=uv.y>.5;
         vec3 front=normalize(cameraPosition-instanceMatrix[3].xyz);
         vec3 upVec=vec3(0.,1.,0.);
         vec3 viewUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
         vec3 axis=normalize(cross(mix(upVec,viewUp,smoothstep(.77,.95,abs(front.y))),front));
         mat3 basis=mat3(normalize(instanceMatrix[0].xyz),upVec,normalize(instanceMatrix[2].xyz));
         vec3 right=axis*basis;
         vec3 top=stem?upVec:cross(front,axis)*basis;
         vec2 size=vec2(1.);
         #ifdef USE_INSTANCING_COLOR
           float kind=mod(floor(instanceColor.g*4096.),4.);
           float family=kind<.5?1.18:kind<1.5?.91:kind<2.5?.88:1.08;
           transformed.xz*=family;
           transformed.y+=(kind<.5?.51:kind<1.5?.34:kind<2.5?-.05:.16)*(1.-smoothstep(4.2,7.6,position.y));
           size=vec2(kind<.5?.87:kind<1.5?.98:kind<2.5?.78:.97,kind<.5?.86:.96);
         #endif
         if(stem){transformed=position;size=vec2(.88,1.);}
         transformed+=normal.x*size.x*right+normal.y*size.y*top;
       }
       #ifdef USE_INSTANCING_COLOR
         // Compress only the side of a crown that would penetrate its
         // limiting facade. Project in metres, then transform the displacement
         // back to local axes. Leave the trunk and root plate untouched.
         if(bin<6.5&&position.y>1.9){
           vec2 u=instanceMatrix[0].xz,v=instanceMatrix[2].xz;
           vec2 offset=u*transformed.x+v*transformed.z;
           float toward=dot(wall,offset);
           // Pruned trees reach into the street for light. Bend the
           // taller branches away from the wall before trimming, using
           // the same offset as the matching distant profile.
           float room=smoothstep(.0,.97,1.-limit/max(.01,width*.48));
           float height=cluster?joint.y:position.y;
           float lift=smoothstep(1.9,4.53,height)*smoothstep(3.51,6.88,(transformed.y+height-position.y)*sizeY);
           float reach=min(.61+.037*width,width*.21)*room*lift;
           float excess=max(0.,toward-reach-.51*limit);
           vec2 shift=wall*(reach+excess*excess/(excess+.428*limit));
           // Let the portions that would reach a facade turn along
           // it. The offset has no component toward the building.
           vec2 along=vec2(-wall.y,wall.x);
           shift-=along*clamp(.127*dot(along,offset),-.344,.344)*min(1.5,excess)*lift;
           // The low pavilion is below the mature upper crown. Release
           // surveyed pruning gradually once the whole branch clears the
           // planted eaves and rooftop sign. Tall facade limits still apply.
           if(abs(root.x+192.)<14.&&abs(root.y+2369.)<12.)
             shift*=1.-smoothstep(7.38,11.31,transformed.y*instanceMatrix[1].y);
           vec2 delta=vec2(dot(shift,u)/dot(u,u),dot(shift,v)/dot(v,v));
           transformed.xz-=delta;
           transformed.y+=dot(delta,vec2(instanceMatrix[0].y,instanceMatrix[2].y))/instanceMatrix[1].y;
         }
         // The descending willow shoots may arch across a footpath.
         // Ease their tips up before the edge of pedestrian clearance.
         if(color.r< -2.5){
           // Instance shear follows the terrain at the foot. Include
           // its remaining contribution here after the branch bends.
           float slope=dot(transformed.xz,vec2(instanceMatrix[0].y,instanceMatrix[2].y));
           float drop=(2.92-slope)/sizeY-transformed.y;
           transformed.y+=.5*(drop+sqrt(drop*drop+.041));
         }
         // The angle of the kerb comes from an otherwise idle soil
         // code on measured sidewalks. Lift the bough facing the road,
         // keeping the shaded side free to spread over the pavement.
         float kerb=floor(fract(instanceColor.b*65536.)*16.)-4.;
         // For public paths through a planted grove the same bits hold
         // the height of the clear bole. Raise the skirt at the outer
         // shoulder of the trunk, leaving the buttress roots undisturbed.
         if(instanceColor.g<0.&&kerb>4.&&position.y>1.29){
           vec2 stem=transformed.xz-pin;
           vec2 span=instanceMatrix[0].xz*stem.x+instanceMatrix[2].xz*stem.y;
           float arm=smoothstep(.218,1.08,dot(span,span));
           float clear=(2.31+.225*(kerb-4.))/sizeY;
           // Lift the point of attachment, then restore the individual
           // spray's height. Pushing every vertex independently against
           // the same limit flattened the lower sprays into strips.
           float reachY=cluster?position.y-joint.y:.0;
           float rise=clear-transformed.y+reachY;
           transformed.y+=arm*(.5*rise+.5*sqrt(.42+rise*rise));
           if(reachY<.0){
             float room=max(.164,transformed.y-reachY-2.61/sizeY);
             float retain=room*inversesqrt(room*room+reachY*reachY);
             transformed.y-=reachY*(1.-retain)*arm;
           }
           // An extreme tip may reach the path before the branch itself.
           if(cluster&&transformed.y*sizeY<2.61){
             vec2 tip=instanceMatrix[0].xz*transformed.x+instanceMatrix[2].xz*transformed.z;
             transformed.y+=max(0.,2.61/sizeY-transformed.y)*smoothstep(.126,.374,dot(tip,tip));
           }
         }
         if(kerb>=0.&&instanceColor.g>=0.&&mod(packedGrowth,2.)<.5&&joint.y>1.68){
           vec2 dir=vec2(mod(kerb,3.),floor(kerb/3.))-1.;
           vec2 stem=transformed.xz-pin;
           vec2 span=instanceMatrix[0].xz*stem.x+instanceMatrix[2].xz*stem.y;
           float reach=dot(span,span),len=dot(dir,dir);
           float road=len>0.?smoothstep(.13,1.91,dot(dir,span)*inversesqrt(len)):
                             smoothstep(.32,4.28,reach);
           float clear=(2.38+.354*smoothstep(.072,.679,reach)+1.46*road)/sizeY;
           if(cluster){
             float tip=position.y-joint.y;
             transformed.y-=.548*tip*smoothstep(-1.24,.095,(clear-transformed.y+tip)*sizeY);
           }
           float rise=clear-transformed.y;
           float arm=smoothstep(.052,.293,cluster?dot(joint.xz,joint.xz):dot(position.xz,position.xz));
           transformed.y+=arm*(.5*rise+.5*sqrt(.37+rise*rise));
           if(cluster&&transformed.y*sizeY<3.22){
             vec2 tip=instanceMatrix[0].xz*transformed.x+instanceMatrix[2].xz*transformed.z;
             transformed.y+=max(0.,3.22/sizeY-transformed.y)*smoothstep(.442,1.483,dot(tip,tip));
           }
         }
       #endif
       ${overlap?`
         treeBlend=canopyActive&&instanceColor.g>=0.?canopyMix(instanceMatrix[3].xyz):0.;
         // Only authored stands with a registered aerial profile retire
         // in flight. Their gate stays open to eye-level views.
          ${handoff.includes('float bankMix(')?'if(instanceColor.r<0.)treeBlend=fract(instanceColor.b*65536.)>.56?bankMix(instanceMatrix[3].xyz):groveMix(instanceMatrix[3].xyz);':
            handoff.includes('float groveMix(')?'if(instanceColor.r<0.)treeBlend=groveMix(instanceMatrix[3].xyz);':''}
         float amount=smoothstep(.136,.936,treeBlend);
         transformed.xz*=1.-.132*amount;
         transformed.y=mix(transformed.y,5.7,.087*amount);
         if(treeBlend>.9999)transformed=vec3(0.);
       `:handoff?'if(canopyActive&&instanceColor.g>=0.&&toCanopy(instanceMatrix[3].xyz))transformed=vec3(0.);':''}
     #endif
   `)
 }
 depth.onBeforeCompile=shader=>warp(shader,true)
 foliage.onBeforeCompile=shader=>{
   warp(shader)
   shader.uniforms.barkScan={value:bark}
   shader.uniforms.hasScan=scanned
   shader.uniforms.treeAutumn=autumn
   shader.uniforms.treeSpring=spring
   shader.uniforms.springBlossoms=flowers
   shader.uniforms.treeSkyFill=skyFill
   shader.uniforms.treeWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
   const header='flat varying float leafAngle;flat varying vec3 leafDate;varying vec2 barkST,leafState;\n'
   shader.vertexShader=season.leafTone+header+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     leafAngle=1.;leafState=vec2(.656,.812);leafDate=vec3(0.);
     barkST=(uv-vec2(.87402,.54883))*vec2(5.82,17.85);
     #ifdef USE_INSTANCING
       #ifdef USE_INSTANCING_COLOR
         leafDate.x=floor(fract(abs(instanceColor.g)*262144.)*8.);
         leafDate.y=fract(dot(root,vec2(.0931,.1349)))-.5;
         leafDate.z=floor(fract(instanceColor.b*1048576.)*8.);
         if(uv.x<.5&&uv.y<.5){
           // The same fanAxis bytes on wood hold ring coordinate, length
           // along the bough, and branch gauge. Wrap whole tiles around
           // the main trunk so a seam cannot open as the tree leans.
           float gauge=length(instanceMatrix[0].xz)*baseWidth/radiusRatio;
           float repeatU=fanAxis.z>.99?max(1.,floor(.777*gauge+.5)):min(1.,.12+gauge*fanAxis.z);
           barkST=fanAxis.xy*vec2(repeatU,9.08*instanceMatrix[1].y)+fract(root*vec2(.503,.381));
           // A slight shear carries the grain around joints. Match it
           // across the wrap, including on old trunks with several loops.
           barkST+=vec2(.038*sin(fanAxis.y*23.+root.x),.054*cos(fanAxis.x*6.283185+root.y));
         }
       #endif
       if(uv.y>.594||uv.x<.5&&uv.y>.5){
         mat3 basis=mat3(instanceMatrix);
         vec3 inv=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
         barkST=(vMapUv-vec2(.87402,.54883))*vec2(5.82,17.85);
         vec3 rolled=fanAxis.xyz;
         rolled.xz+=branchSpin*(vec2(-fanAxis.z,fanAxis.x)-.5*branchSpin*fanAxis.xz);
         #ifdef USE_INSTANCING_COLOR
           // The projected normal changes by the reciprocal scale.
           if(squeeze>0.)rolled.xz+=facet*(dot(facet,rolled.xz)*squeeze/(1.-squeeze));
         #endif
         vec3 orientation=normalize(mat3(viewMatrix)*basis*(rolled/inv));
         leafAngle=abs(dot(orientation,normalize(mvPosition.xyz)));
         // A thin layer near the surface catches transmitted light.
         // The split phase belongs to the whole twig, even when its
         // leaflets bend in opposite directions under a gust.
         vec3 centre=position-vec3(.0,5.47,.0);
         leafState.x=smoothstep(.028,1.,dot(centre*centre,vec3(.119,.103,.119)));
         leafState.y=fract(dot(color.gb,vec2(2.293,-3.477))+dot(root,vec2(.311,.207)));
       }
       if(color.r>3.5)leafAngle=-max(.0001,leafAngle);
     #endif
   `)
   shader.fragmentShader=header+season.pigment+season.detail+'uniform float treeAutumn;uniform vec4 treeWeather;uniform vec3 treeSkyFill;uniform bool hasScan; uniform sampler2D barkScan;\n'+shader.fragmentShader
   shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     if(uv.x>.5&&uv.y<.594&&position.y>1.){
       vec3 grad=vec3(position.x+.48*normal.x,position.y-4.55+.71*normal.y,position.z+.3*normal.x);
       objectNormal=uv.y>.5?vec3(.24,.67,.71):normalize(grad);
     }
   `).replace('#include <color_vertex>',`
     #include <color_vertex>
     #ifdef USE_INSTANCING_COLOR
       // Keep the colour of the bark independent of the pigments in leaves.
       float pigment=color.r>3.5?color.r-4.:color.r< -5.5?-6.-color.r:color.r< -2.5?-3.-color.r:abs(color.r);
       vColor.rgb=pigment*abs(instanceColor);
       if(uv.x<.50&&uv.y<.50||uv.x>.50&&uv.y<.594&&uv.y>.50){
         vColor.rgb=vec3(pigment)*mix(vec3(.71),vec3(1.06),clamp(abs(instanceColor.g),0.,1.));
         float species=fract(abs(instanceColor.r)*524288.)-.5;
         if(abs(species)>.12)vColor.rgb*=species<0.?vec3(1.072,1.155,1.187):
            species>.31?vec3(1.127,1.106,.983):vec3(.974,.934,.891);
         if(uv.x<.5&&position.y<1.5){
           // Ground moisture rises further on sheltered sides of the bole.
           vec2 place=instanceMatrix[3].xz;
           float damp=.5+.5*sin(dot(place,vec2(.831,.717))+13.*position.x-7.*position.z);
           float moss=1.-smoothstep(.01,1.28,position.y);
           vColor.rgb*=mix(vec3(1.),vec3(.74,.93,.49),moss*damp);
         }
       }else{
         vec3 worldBranch=mat3(instanceMatrix)*position;
         vec2 seed=fract(instanceMatrix[3].xz*vec2(.637,.765))-.5;
         float band=sin(dot(worldBranch.xz,seed)*2.19+worldBranch.y*.91);
         float blot=cos(dot(worldBranch.xz,seed.yx)*3.84+worldBranch.y*.69);
         float key=.53+.27*blot+.23*band;
         vColor.rgb*=mix(vec3(.757,.791,.877),vec3(1.102,1.139,.944),key);
         float stand=smoothstep(.01,.87,floor(256.*fract(instanceColor.b*256.))*.0078125);
         vec2 grove=instanceMatrix[3].xz;
         if(stand>0.){
           float warm=sin(dot(grove,vec2(.038,.014)))+.64*cos(dot(grove,vec2(.019,-.093)));
           float distant=1.-step(.595,uv.y);
           vec3 darken=mix(vec3(.819,.941,1.069),vec3(.634,.734,.694),distant)+warm*vec3(.172,.065,-.061);
           vColor.rgb*=mix(vec3(1.),darken,stand);
         }
         // Last summer's hardened shoots are cooler than new outer
         // growth. Warmth follows a shared bud, not a face or a pixel.
         float bud=fract(dot(color.gb,vec2(2.293,-3.477))+dot(grove,vec2(.311,.207)));
         float high=smoothstep(2.73,7.39,position.y);
         float leaf=step(.595,uv.y);
         vec3 aged=mix(vec3(.886,.886,1.021),vec3(1.099,1.035,.988),high);
         aged+=vec3(.284,.099,-.143)*(bud-.429);
         vColor.rgb*=mix(vec3(1.),aged,leaf*(.786+.209*stand));
         // A family has several pigment phases even before the autumn
         // change. Consecutive street trees share enough of the pigment
         // to read as one planting, but differ in blue wax and leaf age.
         float blue=sin(dot(grove,vec2(.763,.643)))*.621+band*.317;
         float warm=blot*.489+.51*sin(dot(grove,vec2(-.368,.092)));
         float gap=clamp(.447+.371*high+.197*blue+.137*warm,0.,1.);
         vec3 shade=mix(vec3(.738,.838,.983),vec3(1.106,1.051,1.074),gap);
         shade+=vec3(-.194,.012,.276)*blue+vec3(.111,.048,-.086)*warm;
         vColor.rgb*=mix(vec3(1.),shade,leaf);
         vColor.rgb*=forestLeafTone(grove);
       }
     #endif
   `)
   // Stem UVs identify bark independently of leaf family. A sub-quantum
   // color flag selects the plane bark without expanding the draw list.
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     #ifdef USE_INSTANCING_COLOR
       if(uv.y<.5&&uv.x>.25&&uv.x<.5&&fract(abs(instanceColor.r)*2048.)<.5)vMapUv.x-=.25;
     #endif
   `)
   // A leaf is translucent at grazing angles. Keep Three's shadowed direct
   // irradiance so building shadows still cut across whole trees naturally.
   const light=T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
     float facing=dot(geometryNormal,directLight.direction);
     float through=saturate(-dot(geometryViewDir,directLight.direction));
     float shell=leafState.x;
     float wrap=.616*saturate((facing+.211)*.826)+.087+.067*saturate(-facing);
     float thin=saturate(-facing);
     float rim=1.-abs(dot(geometryViewDir,geometryNormal));
     // Warm transmitted sunlight concentrates at the rim. Several
     // leaves on the same line of sight absorb most of the red and blue.
     float scatter=through*through*(.137+.191*through)+thin*(.066+.114*through);
     vec3 transmission=vec3(1.129,1.034,.361)*(.376+.749*shell)*
       (scatter+rim*rim*(.044+.131*through));
     // Broad waxy sheen only on illuminated upper leaf surfaces.
     float sheen=saturate(2.*facing*dot(geometryNormal,geometryViewDir)-dot(geometryViewDir,directLight.direction));
     sheen*=sheen;sheen*=sheen;
     vec3 irradiance=directLight.color*mix(vec3(dotNL),vec3(wrap*(.71+.282*shell))+transmission+
       vec3(.041,.047,.042)*sheen*sheen*saturate(facing)*(.58+.42*shell),treeLeafMask());
     // Reflected highlights take their colour from the light. Water
     // deepens the leaf pigment and narrows the waxy surface response.
     float bead=sheen*sheen;
     reflectedLight.directDiffuse+=directLight.color*(.047*treeWeather.x*bead*bead*
       saturate(facing)*(.19+.81*shell)*treeLeafMask());
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>',`
     float treeLeafMask(){
       return max(step(.595,vMapUv.y),abs(step(.502,vMapUv.x)-step(.5,vMapUv.y)));
     }
   `+light).replace('#include <alphatest_fragment>',`
     vec4 corolla=vec4(-1.);
     float springFill=0.;
     if(treeSpring>.001&&leafDate.z>.5&&treeLeafMask()>.5&&vViewPosition.z<47.){
       // Match the same folded shoot as its parent leaves. Mips return
       // to the stand's colour before individual flowers become subpixel.
       vec2 uv=vMapUv.y>.594?vec2(4.*vMapUv.x,(vMapUv.y-1.)*4.92308):
         vMapUv.y>.5?vec2(8.*vMapUv.x,(vMapUv.y-.501)*11.38):4.*vMapUv;
       corolla=forestFlower(uv,leafDate.z);
       float nearFlower=1.-smoothstep(22.,47.,vViewPosition.z);
       if(leafDate.z<1.5)corolla.a*=.521;
       float flower=corolla.a*treeSpring*nearFlower;
       springFill=flower*(1.-smoothstep(.17,.74,diffuseColor.a));
       diffuseColor.a=max(diffuseColor.a,flower);
     }
     // Fade the entire fan together. Per-triangle fading left the
     // pointed sides of folded fans suspended in space against the sky.
     // Limiting the canopy at a facade can foreshorten a leaf in its
     // deformed position. Suppress those thin edges without cutting
     // individual wings off an otherwise visible stalk.
     if(leafAngle<0.)diffuseColor.a*=1.-smoothstep(10.8,17.2,length(vViewPosition));
     if(vMapUv.y>.594||vMapUv.x<.5&&vMapUv.y>.5){
       // Detect the very thin streaks made by a compressed wing at a
       // facade. The area/trace ratio is independent of viewing distance.
       vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);
       float area=abs(dx.x*dy.y-dx.y*dy.x);
       float trace=max(1.e-12,dot(dx,dx)+dot(dy,dy));
       float edge=area/trace;
       float gain=1.+.103*smoothstep(12.,81.,length(vViewPosition));
       float cover=smoothstep(.041,.169,edge);
       // Preserve the short woody attachment at a grazing angle. Where
       // the blade itself vanishes it becomes a tapered bare twig.
       float tip=vMapUv.y>.594?fract((1.-vMapUv.y)*4.92308):1.-(vMapUv.y-.501)*11.38;
       float sidespan=fract(vMapUv.x*(vMapUv.y>.594?4.:8.));
       float stalk=(1.-smoothstep(.04,.118,abs(sidespan-.5)))*smoothstep(.438,.798,tip);
       // A folded spray can be edge-on at its midrib and still present
       // two leafy lateral shoots. Base their visibility on the actual
       // deformed face, retaining a soft dependence on the central axis.
       float sides=.779*smoothstep(.043,.148,edge);
       float same=smoothstep(.113,.331,abs(leafAngle));
       float coverage=max(1.354*stalk*smoothstep(.033,.124,edge),cover*mix(sides,1.,same));
       diffuseColor.a=min(1.,diffuseColor.a*gain*coverage);
     }
     // Keep the middle-distance leaf area as the smaller mips are used.
     if(vMapUv.x>.50&&vMapUv.y<.50)diffuseColor.a=min(1.,diffuseColor.a*(1.+smoothstep(130.,420.,length(vViewPosition))));
     ${eco?'#include <alphatest_fragment>':'if(diffuseColor.a < mix(alphaTest,.208,treeLeafMask()))discard;'}
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal*=faceDirection;
     // Filter in continuous stem coordinates before the gutter wrap.
     // Fade out before a mip can blend the albedo with the normal map.
     vec2 dx=dFdx(barkST),dy=dFdy(barkST);
     vec3 dp=-dFdx(vViewPosition),dq=-dFdy(vViewPosition);
     if(hasScan&&vMapUv.x<.5&&vMapUv.y<.5&&vViewPosition.z<${eco?'17.':'32.'}){
       float plane=step(.25,vMapUv.x);
       ${streetBark}
       // Dark wet seams and sun-bleached plates react differently on
       // the peeling plane bark. The close scan supplies the fissures
       // while the underlying painted grain breaks up the large plates.
       float plate=clamp((scan.g-.363+.075*plane)*2.647,-.74,.8);
       float age=clamp((sampledDiffuseColor.g-.213)*2.436,-.35,.62);
       float ridge=dot(relief,relief);
       float split=clamp(plate+.467*age+.611*ridge,0.,1.);
       vec3 exposed=mix(vec3(.171,.132,.073),vec3(.226,.226,.132),plane);
       vec3 weather=(.244*plate-.143*ridge+.116*age)*vec3(1.)+
          (split-.216)*exposed+vec3(-.012,.029,-.027)*(.49-.71*plate);
       diffuseColor.rgb*=1.+(.883*blend)*weather;
     }else if(hasScan&&vMapUv.x>.75&&vMapUv.y>.50&&vMapUv.y<.594&&vViewPosition.z<10.){
       // Fallen bark chips on bare soil. This small patch would otherwise
       // magnify a very short row of the leaf texture at walking distance.
       vec3 chips=textureGrad(barkScan,vec2(.75)+.424*barkST,.424*dx,.424*dy).rgb;
       float contact=smoothstep(.42,.91,length(barkST));
       diffuseColor.rgb*=mix(vec3(1.),(.39+.49*contact)*clamp(chips*3.9,vec3(.34),vec3(2.34)),1.-smoothstep(4.,10.,vViewPosition.z));
     }else if((vMapUv.y>.594||vMapUv.x<.5&&vMapUv.y>.5)&&vViewPosition.z<${eco?'12.':'29.'}){
       // For leaves barkST is an affine copy of the atlas coordinates.
       // Reuse its derivatives to construct a view-stable tangent frame
       // on a bending branch. Distant blades naturally average together.
       vec2 du=dx*vec2(.171821,.056022),dv=dy*vec2(.171821,.056022);
       float footprint=max(dot(du,du),dot(dv,dv));
       float gain=(1.-smoothstep(.000007,.000069,footprint))*
                  (1.-smoothstep(${eco?'8.,12.':'19.,29.'},vViewPosition.z));
       float family=floor(vMapUv.x*(vMapUv.y>.594?4.:8.));
       vec2 base=family<.5?vec2(.727,.22):family<1.5?vec2(.613,.275):
                      family<2.5?vec2(.679,.163):vec2(.611,.238);
       vec2 ref=sampledDiffuseColor.rb/max(.017,sampledDiffuseColor.g);
       vec2 tilt=clamp((ref-base)*vec2(4.16,5.81),vec2(-1.),vec2(1.));
       vec3 U=dp*dv.y-dq*du.y,V=dq*du.x-dp*dv.x;
       float signUV=sign(du.x*dv.y-du.y*dv.x);
       float norm=inversesqrt(1.e-19+max(dot(U,U),dot(V,V)));
       float blade=1.-smoothstep(.877,1.24,ref.x);
       normal=normalize(normal+(U*tilt.x+V*tilt.y)*norm*signUV*gain*(.58*blade));
       diffuseColor.rb=mix(diffuseColor.rb,base*sampledDiffuseColor.g*vColor.rb,.58*blade*gain);
     }
     // Keep filtered opacity separate from the leaf's surface brightness.
     float lift=(vMapUv.y>.594||vMapUv.x<.5)?.334:.73;
     diffuseColor.rgb*=1.+lift*(1.-diffuseColor.a)*treeLeafMask();
     // The street canyon's indirect light is sky blue. Preserve that
     // influence on the bark but lift the warm reflected leaf component.
     vec3 skyTint=mix(vec3(.756,.858,1.079),vec3(1.071,1.011,.976),leafState.x);
     float isLeaf=treeLeafMask();
     diffuseColor.rgb*=mix(vec3(1.),skyTint,isLeaf);
     // Leaf mosaics develop a middle band of dark and lit shoots
     // as the eye moves away. Let a little cold sky into the lower
     // ones without whitening the outline of the whole tree.
     if(vMapUv.y>.594){
       float signal=sampledDiffuseColor.g*.674+.25*leafState.x;
       float fringe=smoothstep(.146,.465,signal);
       float motion=1.-smoothstep(76.,156.,vViewPosition.z);
       vec3 enamel=mix(vec3(.761,.864,1.049),vec3(1.063,1.017,.864),fringe);
       diffuseColor.rgb*=mix(vec3(1.),enamel,motion);
     }
     if(isLeaf>.5&&max(treeAutumn,treeSpring)>.001&&leafDate.x>.5){
       // Preserve twig pigments in a partially covered leaf pixel.
       float green=sampledDiffuseColor.g;
       float wood=smoothstep(1.035,1.339,sampledDiffuseColor.r/max(.021,green));
       float age=leafDate.y+.379*(leafState.y-.5);
       float tip=.57*leafState.x+.31*smoothstep(.094,.31,green)-.49;
       vec3 next=forestColour(diffuseColor.rgb,leafDate.x,treeAutumn,age,tip);
       if(treeSpring>.001){
         vec3 base=mix(next,vColor.rgb*(.12+.071*corolla.r),springFill);
         vec3 fresh=forestSpring(base,leafDate.x,leafDate.z,age,tip,corolla);
         if(leafDate.z>.5&&vViewPosition.z>22.&&vViewPosition.z<47.)
           fresh=mix(fresh,forestSpring(base,leafDate.x,leafDate.z,age,tip,vec4(-1.)),
                       smoothstep(22.,47.,vViewPosition.z));
         next=mix(next,fresh,treeSpring);
         wood*=1.-springFill;
       }
       diffuseColor.rgb=mix(next,diffuseColor.rgb,.846*wood);
     }
     vec3 bounce=mix(vec3(.172,.224,.297),vec3(.204,.17,.162),leafState.x);
     diffuseColor.rgb*=1.-treeWeather.x*mix(.189,.109,isLeaf);
     totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.082),bounce,isLeaf)*treeSkyFill;
   `)
   // Blend a narrow band of leaf edges in the existing multisample HDR
   // target. Preserve opaque bark and use the ordinary hard test in eco.
   if(!eco)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float leafCoverage=1.-treeLeafMask()*(1.-smoothstep(.071,.667,diffuseColor.a));
     #include <opaque_fragment>
     gl_FragColor.a=leafCoverage;
   `)
 }
 foliage.customProgramCacheKey=()=> 'nyc-trees-lambert-v46'+(eco?'e':'')+(k.world?.canopy?'c':'')
 depth.customProgramCacheKey=()=> 'nyc-trees-depth-v35'
 // Geometry templates are built once. The close meshes share the same
 // topology across a family, with rotation, stature and tint per instance.
 function form(type,far=false,extra=false,trailing=false,pine=0){
   const P=[],N=[],C=[],U=[],I=[],F=[],r=random(19739+type*8943)
   function v(p,n,u,w,b){
     P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C.push(b,b,b);U.push(u/1024,1-w/1024)
   }
   function quad(a,b,c,d){I.push(a,b,d,b,c,d)}
   // A fourth normalized byte records the height of a shoot's base.
   // Wood and the intermediate template leave this component at zero.
   function fanData(offset,x,y,z,height=0){
     const i=offset/3*4
     F[i]=x;F[i+1]=y;F[i+2]=z;F[i+3]=Math.min(127,Math.round(height*12.7))
   }
   function barkPath(points,radii,n,baseColor){
     let prev,ring,along=0
     const bole=points.length>=9
     const cut=[0,.039,.113,.219,.414,.729,.984,.708,.421,.104,.381,.682]
     const crests=bole?[r(),r(),r(),r()]:null
     const gauge=bole?127:Math.min(120,Math.round(127*radii[0]*6.28))
     function address(u){
       const i=P.length-3
       fanData(i,Math.round(127*u),Math.round(along*12.2),gauge)
       // Leave the buried flare and the outer foot of the tree at
       // their original clearance. Carry some swelling into each fork.
       const t=Math.max(0,Math.min(1,(ring.y-.035)/.633))
       const weight=(bole?1:gauge>40?.86:gauge>20?.62:.38)*t*t*(3-2*t)
       C[i+1]=(P[i]-ring.x)*weight;C[i+2]=(P[i+2]-ring.z)*weight
     }
     for(let i=0;i<points.length;i++){
       const p=points[i],axis=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize()
       ring=p
       if(i)along+=p.distanceTo(points[i-1])
       if(!prev)prev=Math.abs(axis.y)>.8?vec(1,0,0):up.clone()
       prev.addScaledVector(axis,-prev.dot(axis)).normalize()
       const other=vec().crossVectors(axis,prev),offset=P.length/3
       if(i===points.length-1&&n===3&&radii[0]<.029){
         // A folded terminal strip retains a real cross-section through
         // to the bud. Three double-sided facets cost the same as a
         // pointed cone, whose last third often vanished between pixels.
         const a=offset-4
         for(const side of [-1,1]){
           const radial=other.clone().multiplyScalar(side*.844).addScaledVector(prev,.536).normalize()
           const loc=p.clone().addScaledVector(axis,.074).addScaledVector(radial,(eco?.966:.862)*radii[0])
           v(loc,radial,126+side*22,596,baseColor*.852)
           address(.5+.48*side)
         }
         I.push(a+2,a,offset, a,offset+1,offset, a,a+1,offset+1)
         break
       }
       if(i===points.length-1&&radii[i]<=.012&&bole){
         v(p,axis,radii[0]>.037?382:126,596,baseColor*.86)
         address(.5)
         for(let j=0;j<n;j++)I.push(offset-n-1+j,offset-n+j,offset)
         break
       }
       for(let j=0;j<=n;j++){
         // Vary the azimuth between crests, carrying the same fluting up
         // into the lower stem. The buried ring closes below sloping soil.
         const lobe=bole?crests[(j%n>>1)&3]:0
         const flare=bole&&i<4?[1,.96,.46,.16][i]:0
         const a=j*tau/n+(lobe-.5)*.318*flare
         const normal=prev.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a))
         const ridge=flare*(j%2?-.061:.067+.131*lobe)
         const width=radii[i]*(1+ridge+.066*sin(a*3+i*.5))
         const loc=p.clone().addScaledVector(normal,width)
         if(flare)normal.addScaledVector(up,.14*flare+Math.max(0,ridge)*.94).normalize()
         const pale=radii[0]>.037
         const spread=bole?Math.min(207,62+radii[i]*607):Math.min(192,33+radii[0]*1306)
         const u=(pale?256:0)+126+spread*(j/n-.5)
         const y=1013-(bole?487*cut[i]:417*i/(points.length-1))
         const core=!bole&&radii[0]>.029
         const light=bole&&i<4?[.47,.59,.74,.84][i]+.36*ridge:core&&i===0?.621:.89
         v(loc,normal,u,y,baseColor*light*(1+.09*cos(a*5+i*.38)))
         address(j/n)
         if(i&&j){const a=offset+j;quad(a-n-2,a-n-1,a,a-1)}
       }
     }
   }
   // The broadleaf image is 256 square. The twig is painted at row
   // 161. Its cropped UV runs from 205 to 3 in a 208-pixel panel.
   const collar=(205-161*208/256)/202
   const bound=eco?[4.28,3.92][type]:[4.46,4.10,3.18,3.96][type]
   const lift=eco?(type===0?2.56:2.86):type===2?2.32:type===1?2.72:type===0?2.51:2.41
   function spray(p,dir,q,b,curve,slender=1){
     const roll=r()>.39?(r()-.5)*2.19:r()*tau
     const fork=slender<1
     const cluster=p.y>3.25&&(!fork||p.y>4.62)
     // Round off isolated terminal tips. The longer side of each fan
     // follows its own limb, with less upward growth at the crown rim.
     if(cluster){
       const hand=sin(3.811*p.x+.818*p.y+2.226*p.z)
       const cap=Math.min(1,Math.max(0,(p.y-5.6)*.617))
       q*=(fork?.863:.915)+.092*hand-.088*cap
       if(!fork){
         dir=dir.clone()
         dir.y=dir.y*.861-.094*cap
         dir.normalize()
       }
     }
     const bank=sin(roll*4.1+p.y*2.53+p.z*1.41)
     const right=vec().crossVectors(dir,up).normalize().applyAxisAngle(dir,
       fork?.824+.426*bank:curve?.816+.914*sin(roll*1.57)+.182*bank:roll+.303*bank)
     const uv=208*(r()<.5?0:1),start=P.length/3
     const base=vec(p.x,(p.y-4.66)*.57,p.z).normalize()
     const axis=vec().crossVectors(dir,right).normalize()
     const splay=.866+.153*sin(roll*17.)
     const drift=.053+.186*cos(roll*9.)
     const bias=sin(2.417*p.x-1.723*p.z+4.26*roll+.48*type)
     const sag=(type===0?.169:type===2?.083:.131)*q
      const rim=Math.min(1,Math.max(0,(p.x*p.x+p.z*p.z-1.64)*.226))
      const crown=cluster?Math.min(1,Math.max(0,(p.y-3.38)*.74)):0
      const outward=axis.y+.46*axis.dot(base)<0?-1:1
     // The outward axis follows the weight of the hanging leaves. Use a
     // single tangent frame for both wings, even as the edges curl.
     const facing=vec().crossVectors(dir.clone().addScaledVector(up,-sag/(.91*q)),right).normalize()
     // Anchor the centre petiole to an actual branch joint. All corners
     // share the same view-angle fade even when the fan is crimped.
     function bud(x,t,w,roll){
       const row=t
       if(cluster){
         // The central fork lies about a third up the atlas cell. Fit
         // that fork over the joint and keep the turns gentle
         // enough that the folded wings don't read as sharp blades.
          t=(row-collar)*(1.61-.091*rim);w*=fork?1.939:2.017
         // Unequal outer forks bend away from each other. Keep all
         // new offsets zero at the wood attachment. The opposing tips can
         // be at different heights without growing the whole crown.
         t*=.963+.071*bias-.168*bank*w
         w*=1.-.071*bias+.118*bank*t
          const extent=Math.min(1,Math.abs(w)+Math.abs(t))
          roll=roll*.614+.081*bank*extent+t*(.103*bias-.166*w*bank)
          // Individual tips fold away from their central petiole. Use
          // the outward side of each shoot, even on inverted laterals.
          roll-=outward*crown*(.134+.061*rim)*w*w
          roll+=crown*.122*w*(t+.31)*bias
       }
       const position=p.clone().addScaledVector(right,(w*slender*splay+drift*t)*q).addScaledVector(dir,t*q*.91)
       position.addScaledVector(axis,q*roll)
       position.y-=sag*t*t
       if(cluster)position.y-=.31*Math.max(0,position.y-p.y-.164)
       // Ease drooping outer tips upward before they reach the existing
       // clearance of the lowest forks. The attachment remains fixed.
       if(position.y<p.y&&position.y<3.14){
         const d=Math.min(.245,p.y-lift)
         if(d>0&&position.y<lift+d){
           const low=lift+d-position.y
           position.y=lift+d*d/(low+d)
         }
       }
        const normal=base.clone().addScaledVector(right,w*(.813+.216*crown)).addScaledVector(dir,t*(.493+.244*crown))
          .addScaledVector(up,.146+.148*t).addScaledVector(axis,roll*1.135+.087*bank+.093*outward*crown).normalize()
       if(cluster){
         const reach=Math.hypot(position.x,position.z)
         if(reach>bound){position.x*=bound/reach;position.z*=bound/reach}
       }
       const light=cluster?-(.892+.204*row):.601+.518*t
       v(position,normal,type*256+x,uv+205-row*202,b*light*(1.-.29*roll+.151*w*bank))
       const n=P.length-3
       // The fractional part below one albedo step holds the fork
       // height in metres. A float retains this to better than 1 mm.
       if(cluster)C[n]=-(Math.floor(-1024*C[n])+p.y*.1)/1024
       C[n+1]=p.x;C[n+2]=p.z
       fanData(n,facing.x*127,facing.y*127,facing.z*127,p.y)
     }
     // WebGL2 takes a flat varying from the last vertex of a triangle.
     // End every wing at the same joint. Looking up from a few metres
     // below, adjacent tips otherwise fade independently of their stem.
     const fold=sin(roll*3.3)*.156
     const flat=eco||!curve&&!fork,dome=!flat&&curve&&crown>.37&&Math.abs(bank)>.247
     if(flat){
       // The bottom edge is pinned symmetrically to the woody joint.
       // Twist the two distal tips separately to avoid a flat shelf.
       const hinge=.077*bank+.068
       bud(3,0,-.5,-hinge)
       bud(253,0,.5,hinge)
       bud(253,1,.446,fold*.81-.049)
       bud(3,1,-.477,-fold*.63+.113)
       I.push(start+1,start+2,start,start+2,start+3,start)
     }else if(dome){
        // Lift the shared joint of the four outer lobes. An asymmetric
        // shallow dome gives these broad forks volume from street and
        // overhead viewpoints with the same four triangles.
        const dip=-outward*(.286+.067*bias)*crown
        bud(128,collar,0,0)
        bud(3,.027,-.477,dip*.791+.102*bank)
        bud(3,1,-.441,dip+fold-.079*bank)
        bud(253,1,.469,dip*.671-fold+.117*bank)
        bud(253,.012,.49,dip-.089*bank)
        I.push(start+1,start+2,start,start+2,start+3,start,start+3,start+4,start,start+4,start+1,start)
      }else if(curve){
       // A central midrib takes the weight of the paired lateral sprays.
       // Two asymmetric wings veer down from the spine.
       const left=.223+.091*sin(roll*5)
       bud(128,0,0,0)
       bud(3,.059,-.467,left*.59-.088*bank)
       bud(3,1,-.441,left+fold+.061*bank)
       bud(128,1,.019,fold*.42-.041)
       bud(253,1,.455,left-fold*.76-.083*bank)
       bud(253,.061,.482,left*.63+.096*bank)
       I.push(start+1,start+2,start,start+2,start+3,start,start+3,start+4,start,start+4,start+5,start)
     }else{
       bud(128,0,0,0)
       bud(3,.067,-.482,.103-fold*.45)
       bud(3,1,-.447,.027-fold-.043*bank)
       bud(253,1,.454,-.011+fold*.76+.079*bank)
       bud(253,.067,.49,.089+fold*.63)
       I.push(start+1,start+2,start,start+2,start+3,start,start+3,start+4,start)
     }
     // Match the atlas fork after the two wings have been bent. The
     // dome already has a vertex on the joint. Locate the same UV on
     // the diagonal of a flat spray or the spine of a folded one.
     if(flat&&!cluster){
       // A raised low corner must not lift the whole fork off the wood.
       const a=start*3+1,b=a+3
       if(P[a]>P[b])P[a]=2*p.y-P[b]
       else P[b]=2*p.y-P[a]
     }else if(cluster&&!dome){
       const a=start*3,b=a+(flat?3:curve?9:6),c=a+(flat?6:9)
       const w0=flat?.5:1.-collar,w1=flat?.5-collar:curve?collar:.5*collar
       const w2=1.-w0-w1
       const X=w0*P[a]+w1*P[b]+w2*P[c],Y=w0*P[a+1]+w1*P[b+1]+w2*P[c+1]
       const Z=w0*P[a+2]+w1*P[b+2]+w2*P[c+2]
       // Tighten only sprays that would cross the original envelope.
       // Scaling about the joint leaves the connection intact.
       let wide=1,tall=1
       for(let j=a;j<P.length;j+=3){
         const dx=P[j]-X,dy=P[j+1]-Y,dz=P[j+2]-Z
         const d=(p.x+dx)**2+(p.z+dz)**2
         if(d>bound*bound){
           const r=Math.hypot(p.x,p.z)
           wide=Math.min(wide,(bound-r)/(Math.sqrt(d)-r))
         }
         if(p.y+dy>9.02)tall=Math.min(tall,(9.02-p.y)/dy)
         if(p.y+dy<lift)tall=Math.min(tall,(lift-p.y)/dy)
       }
       for(let j=a;j<P.length;j+=3){
         P[j]=p.x+wide*(P[j]-X)
         P[j+1]=p.y+tall*(P[j+1]-Y)
         P[j+2]=p.z+wide*(P[j+2]-Z)
       }
     }
   }
   if(extra){
     // The same points as the street template anchor the closest
     // twigs, collars and buttresses. All trees of a family share this
     // small mesh. Its visibility falls to zero before the next tier.
     const {shaft,limbs}=window.CityCrownLayout(T,type,false)
     const rand=random(300477+type*6164),wood=type===3?1.026:.96
     const polar=(p,a,d,h)=>vec(p.x+d*cos(a),p.y+h,p.z+d*sin(a))
     const reach=(p,q,d)=>p.clone().addScaledVector(q.clone().sub(p).normalize(),d)
     function blade(p,a,h,size,phase,light){
       const dir=vec(cos(a),h,sin(a)).normalize()
       const right=vec().crossVectors(dir,up).normalize().applyAxisAngle(dir,phase)
       const normal=vec().crossVectors(right,dir).normalize()
       if(normal.y<0)normal.negate()
       const bend=.09+rand()*.14,start=P.length/3
       function tip(u,t,turn){
         const edge=u-.5
         const vertex=p.clone().addScaledVector(right,edge*size*(1.+.073*turn))
           .addScaledVector(dir,t*size*.883).addScaledVector(normal,-edge*edge*size*(.49+bend))
         vertex.y-=size*t*t*(.107+.059*turn)
         const axis=normal.clone().addScaledVector(dir,.11+.084*t)
           .addScaledVector(right,edge*.799).normalize()
         v(vertex,axis,type*128+2+124*u,509.5-90*t,light*(.76+.376*t+.123*turn))
         const index=P.length-3
         C[index+1]=p.x;C[index+2]=p.z
         fanData(index,normal.x*127,normal.y*127,normal.z*127,p.y)
       }
       tip(.5,0,0)
       tip(.01,.056,-1);tip(.02,1,-.64);tip(.5,1,.592);tip(.99,.986,1);tip(.99,.06,.28)
       I.push(start+1,start+2,start,start+2,start+3,start,start+3,start+4,start,start+4,start+5,start)
     }
     // Five flared buttresses pick up the ridges of the bole. The
     // open side is buried. Its exposed arch flattens and turns below
     // grade at the tip. Keep the original 24 faces per buttress.
     for(let i=0;i<5;i++){
       const a=-i*tau/5+.32*(rand()-.5)+.18*sin(type+3.91*i)
       const d=.347+.126*rand(),rise=.617+.42*rand(),turn=(rand()-.47)*.708
       const tone=wood*(.697+.217*rand())
       const path=[[.087,rise,.034],[.149,.189,.069],[.208,.062,.064],[d*.823,-.012,.049],[d,-.045,.026]]
       let along=0
       for(let j=0;j<5;j++){
         const [r,y,w]=path[j],prev=path[Math.max(0,j-1)],next=path[Math.min(4,j+1)]
         const dY=prev[1]-next[1],dR=next[0]-prev[0],hypot=Math.hypot(dY,dR)
         const theta=a+turn*(r/d-.446)+.061*sin(2.64*j+i)
         const crown=vec(cos(theta)*dY/hypot,dR/hypot,sin(theta)*dY/hypot)
         const side=vec(-sin(theta),0,cos(theta))
         const core=vec(r*cos(theta),y,r*sin(theta))
         along+=Math.hypot(r-prev[0],y-prev[1])
         for(let f=0;f<4;f++){
           const u=[-.91,-.37,.296,.904][f],h=[-.649,.846,.904,-.724][f]
           const p=core.clone().addScaledVector(crown,w*h).addScaledVector(side,w*u)
           const n=crown.clone().multiplyScalar(.19+Math.max(0,h)).addScaledVector(side,1.31*u).normalize()
           const id=P.length/3,light=(.838+.236*h)*(j===4?.68:j===3?.841:1.)
           v(p,n,386+u*81,528+along*331,tone*light)
           const b=P.length-3,t=Math.max(0,Math.min(1,(p.y-.035)/.633)),k=t*t*(3-2*t)
           fanData(b,Math.round((u+1)*61),Math.round(along*12.2),52)
           C[b+1]=p.x*k;C[b+2]=p.z*k
           if(j&&f)quad(id-5,id-4,id,id-1)
         }
       }
     }
     let branch=0
     for(const [path,gauge] of limbs){
       if(gauge[0]<.029)continue
       const j=branch++,o=path[0],s=path[1],r=gauge[0]
       if(j<7){
         // The union narrows back inside the main bough. Vary the
         // thickness around each shoulder to avoid a circular band.
         const a=reach(o,s,.071),b=reach(o,s,.142+r*.34),c=reach(o,s,.245+r*.8)
         const k=.899+rand()*.146
         barkPath([o,a,b,c],[r*.679,r*1.336*k,r*1.16*k,r*.47],j<3?6:4,wood*.859)
       }
       if(j>=6)continue
       const mid=path.length-3,e=path.at(-1)
       const bearing=Math.atan2(e.z-o.z,e.x-o.x)
       for(const side of [-1,1]){
         const joint=path[mid-(side===1?1:0)]
         const a=bearing+side*(1.17+.894*rand())
         const w=.336+.283*rand(),h=.22+.48*rand()+(type===2?.191:-.069)
         const q=polar(joint,a,w*.52,h*.74),tip=polar(q,a-.32*side,w*.621,h*.26-.078)
         barkPath([joint,q,tip],[.026,.013,.004],3,wood*.816)
         const light=.74+.294*rand(),size=.32+.081*rand()
         for(const sign of [-1,1]){
           const b=a+sign*(.72+.326*rand())
           const bud=polar(q,b,.27+.233*rand(),.243*rand()-.043)
           barkPath([q,bud],[.011,.003],3,wood*.837)
           blade(bud,b+.277*sign,.38-.64*rand(),size,.35+sign*.884,light)
           blade(bud,b-.649*sign,.597-rand(),size*.846,.108*side-sign*.91,light*.939)
         }
         blade(tip,a-.23*side,h-.55,size*1.13,side*.66,light*1.08)
         blade(tip,a+.84*side,.243-.793*rand(),size*.977,-side*.891,light*.946)
         blade(tip,a-.863*side,.412,size*.855,.24,light*.882)
       }
     }
     // Reserve the high part of the red channel for the distance fade.
     for(let j=0;j<C.length;j+=3)C[j]+=4
   }else if(pine){
     const stand=window.CityCrownLayout.pineLayout(T,pine,eco)
     barkPath(stand.shaft,[.206,.195,.149,.133,.121,.097,.083,.067,.05,.034,.021,.007],eco?7:9,.963)
     const start=P.length/3
     v(vec(0,.024,0),up,895,462,.347)
     for(let j=0;j<=10;j++){
       const x=.37*cos(j*tau/10),z=-.37*sin(j*tau/10)
       v(vec(x,.009,z),up,895+239*x,462+78*z,.864)
       if(j>0)I.push(start,start+j,start+j+1)
     }
     for(const [path,width] of stand.limbs)barkPath(path,width,3,.897)
     for(const {p,dir,q,b,roll,cell} of stand.sprays){
       const right=vec().crossVectors(dir,up).normalize().applyAxisAngle(dir,roll)
       const axis=vec().crossVectors(dir,right).normalize()
       const base=vec(p.x,.79+.29*(p.y-4),p.z).normalize()
       const u=P.length/3
       // Each whorl opens like a shelf, with the older lateral sprays
       // hanging lower than the leader. The fork remains attached.
       const hang=.803+.166*sin(p.x*1.27+p.y*2.129+p.z*2.176)
       function tuft(s,t,bend){
         const a=p.clone().addScaledVector(dir,t*q)
           .addScaledVector(right,q*s*1.169).addScaledVector(axis,q*bend)
         a.y=p.y+(a.y-p.y)*hang
         const normal=base.clone().addScaledVector(up,.244+.411*t)
           .addScaledVector(right,s*1.23).addScaledVector(dir,t*.466).normalize()
         v(a,normal,384+250*s,205-202*t+208*cell,-6.-(.178+.812*b*(.709+.351*t+.127*s)))
         const offset=P.length-3
         C[offset+1]=p.x;C[offset+2]=p.z
         fanData(offset,axis.x*127,axis.y*127,axis.z*127,p.y)
       }
       tuft(0,0,0)
       tuft(-.5,.106,.038)
       tuft(-.5,1,.17-.146*roll)
       if(!eco)tuft(.0,1,-.128+.052*roll)
       tuft(.5,1,.12+.147*roll)
       tuft(.5,.076,.059)
       for(let j=1;j<=(eco?3:4);j++)I.push(u+j,u+j+1,u)
     }
   }else if(far){
     // Normals stored on the distant lobes encode the billboard corner
     // offset. Angle and colour are evaluated independently for each lobe.
     function cluster(center,w,h,id,b){
       const start=P.length/3,u=512+(id%2)*256,z=512+(id>>1)*256
       for(const [a,t] of [[0,0],[1,0],[1,1],[0,1]]){
         const corner=vec((a-.5)*w,(t-.5)*h,0)
         v(center,corner,u+4+a*248,z+252-t*248,b*(.57+.65*t))
       }
       quad(start,start+1,start+2,start+3)
     }
     for(const [a,t] of [[0,0],[1,0],[1,1],[0,1]]){
       v(vec(0,2.89,0),vec((a-.5)*4.8,(t-.5)*6.02,1),514+76*a,511-93*t,.82)
     }
     quad(0,1,2,3)
     for(let j=0;j<5;j++){
       const a=j*2.399,radius=1.8-.109*j
       cluster(vec(cos(a)*radius,4.45+j*.557,sin(a)*radius),3.98,3.81,j%4,.69+j*.071)
     }
     cluster(vec(.12,7.52,-.32),3.71,3.14,2,1.03)
   }else{
     const b=type===3?1.02:.94
     const {shaft,limbs,sprays}=window.CityCrownLayout(T,type,eco)
     const trunk=[shaft[0],vec(.002,.026,.001),shaft[1],vec(.018,.606,.013),...shaft.slice(2)]
     barkPath(trunk,[.206,.195,.149,.133,.121,.109,.089,.068,.05,.034,.021,.007],eco?8:10,b)
     const start=P.length/3
     v(vec(0,.024,0),up,895,462,.32)
     for(let j=0;j<=10;j++){
       const x=.37*cos(j*tau/10),z=-.37*sin(j*tau/10)
       v(vec(x,.009,z),up,895+239*x,462+78*z,.91)
       if(j>0)I.push(start,start+j,start+j+1)
     }
     for(const [points,widths,steps] of limbs)barkPath(points,widths,steps,b)
     // Short secondary sprays share the real inner forks. Turn them
     // across the branch, not parallel to the existing terminal fans.
     // Keep them inside the outer envelope used by the overhead atlas.
     let tier=0
     for(const [path,width] of limbs){
       if(width[0]<.029)continue
       const i=tier++,j=path.length===3?1:path.length-3,p=path[j]
       const dir=path[j+1].clone().sub(p)
       dir.y=0
       dir.normalize().applyAxisAngle(up,(i%2?1:-1)*(.831+.362*sin(i*3.73+type)))
       dir.y=p.y<3.84?.679:.38*sin(i*1.913+type)+(type===2?.47:-.07)
       sprays.push({p,dir:dir.normalize(),q:.809+.17*cos(i*3.1+type),b:.891,slender:.712})
     }
     // Local skylight access, computed just once per reusable family.
     // Occlusion depends on the overlap of shoots higher in the crown.
     // Outer fans remain translucent and an open fork can catch light
     // even in the lower storey. No additional per-pixel texture reads.
      const access=window.CityCrownLayout.exposure(sprays)
     for(let i=0;i<sprays.length;i++){
        const {p,dir,q,b,curve,slender}=sprays[i]
       if(trailing&&p.y>3.4){
         const low=1.-Math.max(0.,Math.min(1.,(p.y-5.31)/2.43))
         dir.y=dir.y*.64-.674*low
         dir.normalize()
       }
        spray(p,dir,q,b*access[i],curve,slender)
     }
     if(trailing){
       // The mature willows in the Forestry Tree Points need hanging
       // secondary growth below the same surveyed upper crown. Use the
       // actual terminal ends of the branch scaffold as attachments.
       const rand=random(319028)
       for(const [path,width] of limbs){
         const joint=path.at(-1)
         const radius=Math.hypot(joint.x,joint.z)
         if(width[0]>.031||radius<.86||joint.y<3.48)continue
         const az=Math.atan2(joint.z,joint.x)
         const load=Math.min(1,radius*.471)
         const count=4+Math.floor(4.68*rand())
         for(let n=0;n<count;n++){
           const angle=az+2.399963*n+rand()*1.662
           const facing=angle+.67*(rand()-.53)
           const length=Math.min(joint.y-2.08,
             (.823+2.18*rand())*(.577+.71*load))
           if(length<.419)continue
           const radius=.181+.537*rand(),w=.124+.217*rand()
           const light=(.583+.377*rand())*(.84+.188*load)
           const start=P.length/3,sign=rand()<.5?-1:1
           const U=cos(facing),V=sin(facing),rot=(rand()-.5)*1.91
           const branch=vec(U,.21,V).normalize()
           const wave=.048+.115*rand()
           // Give each switch its own leaf strip. Their short overlap
           // keeps a woody attachment through the bends. A common joint
           // and seed let the three switches sway as a single pendant.
           const knee=.331+.046*cos(angle*6.)
           for(let j=0;j<6;j++){
             const lower=j>1
             const t=j===0?0:j===1?knee+.041:j===2?knee-.043:j===3?.709:j===4?.625:1
             const row=j%2
             const drift=radius*(1.-(1.-t)**3)
             const split=j>4?-.117*sign:0
             const x=joint.x+cos(angle)*drift+wave*t*t-sin(angle)*split
             const z=joint.z+sin(angle)*drift-wave*t+cos(angle)*split
             const y=joint.y-t*length+.12*Math.sin(Math.PI*t)
             const yaw=facing+rot*t+(lower?.488*sign:0),c=cos(yaw),s=sin(yaw)
             const cell=j>1&&j<4?208:0
             for(const side of [-1,1]){
               const u=side*w*(j===0?.297:j<3?.625:j<5?.514:.402)
               const normal=vec(c-.277*s*side,.342-.247*t,s+.277*c*side).normalize()
               const b=light*(.824+.247*t-.047*side)
               v(vec(x-s*u,y,z+c*u),normal,128+sign*side*125,cell+205-202*row,-3-b)
               const offset=P.length-3
               C[offset+1]=joint.x;C[offset+2]=joint.z
               fanData(offset,branch.x*127,branch.y*127,branch.z*127,joint.y)
             }
             if(row){
               const i=start+2*j
               quad(i-2,i-1,i+1,i)
             }
           }
         }
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   // A normal byte and sub-texel UVs pay for the extra leaf and bend
   // vertices. Middle-distance lobe normals hold true metre offsets.
   const normals=far?new T.Float32BufferAttribute(N,3):
     new T.BufferAttribute(Int8Array.from(N,a=>Math.round(a*127)),3,true)
   g.setAttribute('normal',normals)
   g.setAttribute('uv',new T.BufferAttribute(Uint16Array.from(U,a=>Math.round(a*65535)),2,true))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   F.length=P.length/3*4
   g.setAttribute('fanAxis',new T.BufferAttribute(new Int8Array(F),4,true))
   g.setIndex(I);g.computeBoundingSphere();g.boundingSphere.radius+=far?3.4:1.2
   return g
 }
 const meshes=new Map(),groves=new Set()
 // Share the *present* trees with shop windows. Reading the existing
 // instance buffers includes authored gardens as well as census trees.
 // No new scene traversal or per-instance allocations on moving frames.
 let reflectionEpoch=0
 function glassTrees(cx,cz,visit){
   function read(m){
     if(!m.parent||m.material!==foliage||!m.boundingSphere)return
     const W=m.matrixWorld.elements,p=m.boundingSphere.center
     const X=W[0]*p.x+W[8]*p.z+W[12],Z=W[2]*p.x+W[10]*p.z+W[14]
     if((X-cx)**2+(Z-cz)**2>(m.boundingSphere.radius+103)**2)return
     const a=m.instanceMatrix.array,colors=m.instanceColor?.array
     const span=m.userData.pine?2.4:[4.73,4.11,3.57,4.54][m.userData.wood]||3.91
     for(let i=0,j=0;i<a.length;i+=16,j+=3){
       const x=W[0]*a[i+12]+W[8]*a[i+14]+W[12]
       const z=W[2]*a[i+12]+W[10]*a[i+14]+W[14]
       if((x-cx)**2+(z-cz)**2>10404)continue
       const y=a[i+13]+W[13],h=a[i+5]*8.96
       const r=span*Math.sqrt((a[i]**2+a[i+2]**2+a[i+8]**2+a[i+10]**2)*.5)
       if(!(r>.41&&r<21&&h>2&&h<41))continue
       visit(x,y,z,h,r,colors?Math.abs(colors[j]):1,colors?Math.abs(colors[j+2]):.98)
     }
   }
   for(const items of meshes.values()){
     const s=items.span
     if(!s||s.far||s.x1<cx-103||s.x0>cx+103||s.z1<cz-103||s.z0>cz+103)continue
     for(const m of items)read(m)
   }
   for(const m of groves)if(m.userData.wood!=null)read(m)
 }

 const young=eco?[0,1]:[0,1,2,3]
 const forms=young.map(i=>form(i)),distant=form(0,true)
 let willow
 const pines=[]
 const axis=new T.Vector3(0,1,0),scale=new T.Vector3(),location=new T.Vector3()
 const rot=new T.Quaternion(),matrix=new T.Matrix4(),tint=new T.Color()
 // IDs keyed to the archive manifest. Broad, tall, compound-leaved and
 // columnar habits are approximations. Small shrub taxa have a lower crown.
 const family=new Uint8Array(129).fill(1)
 for(const i of [1,5,15,19,22,24,50,51,53,62,84])family[i]=0
 for(const i of [3,29,33,41,42,43,49,56,67,85,88,100,102,104,107,109,110,112,113,114,115,118,120,126,127,128])family[i]=2
 for(const i of [4,6,11,12,16,20,21,23,25,26,28,30,31,36,44,45,54,59,60,64,69,70,79,89,91,101,103])family[i]=3
 const compact=new Set([13,18,27,34,37,39,48,52,57,66,74,80,82,89,94,95,99,106,111,123])
 const reddish=new Set([34,39,89,103])
 // Mapped play yards are nearly flush. A low rubber reveal surrounds
 // compressed mulch at each trunk. Reuse the same small ring in every
 // near tile and tilt it to the ground plane measured by the stem.
 let collar,edge
 function playRoots(rows,items,group){
   if(!collar){
     const P=[],C=[],I=[],U=[],n=eco?9:16
     const profile=eco?[[.73,.014,.96],[.84,.028,.48],[1,-.023,.21]]:
       [[.67,.014,.933],[.77,.012,.48],[.79,.026,.244],[.926,.028,.564],[.972,.018,.393],[1,-.046,.172]]
     P.push(0,.018,0);C.push(.48,.44,.392)
     U.push(895/1024,1-462/1024)
     for(let j=0;j<profile.length;j++){
       const [r,h,g]=profile[j]
       for(let k=0;k<n;k++){
         const a=tau*k/n,b=r*(.961+.021*cos(2*a)+.014*sin(5*a))+(j===0?.036*sin(k*2.64):0)
         const x=b*cos(a),z=b*sin(a)
         P.push(x,h+.00183*cos(k*3.81+j*.71),z)
         U.push((895+58*x)/1024,1-(462+18.1*z)/1024)
         const v=1+sin(k*4.688+j)*(!j?.226:.086)
         C.push(v*g*(j?.71:1.),v*g*(j?1.042:.95),v*g*(j?1.284:.827))
         const p=1+j*n+k,q=1+j*n+(k+1)%n
         if(!j)I.push(0,q,p)
         else I.push(p-n,q,p,p-n,q-n,q)
       }
     }
     collar=new T.BufferGeometry()
     collar.setAttribute('position',new T.Float32BufferAttribute(P,3))
     collar.setAttribute('color',new T.Float32BufferAttribute(C,3))
     collar.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     collar.setIndex(I);collar.computeVertexNormals();collar.computeBoundingSphere()
     edge=new T.MeshLambertMaterial({map,vertexColors:true})
   }
   const batch=new T.InstancedMesh(collar,edge,rows.length)
   batch.name='Manhattan · play roots'
   batch.matrixAutoUpdate=false;batch.receiveShadow=true
   let j=0
   for(const [x,z,,,,p] of rows){
     const r=p.radius,ground=window.CityCrownLayout.ground
     const y=ground(k,x,z)||0,sx=ground(k,x+.5,z)-ground(k,x-.5,z),sz=ground(k,x,z+.5)-ground(k,x,z-.5)
     const grade=Math.abs(sx)<.45&&Math.abs(sz)<.45
     const top=window.Landmarks?.catbird?.pavingRise?.(x,z)||0
     matrix.set(r,0,0,x,grade?r*sx:0,1,grade?r*sz:0,y+.012+top,0,0,r,z,0,0,0,1)
     batch.setMatrixAt(j++,matrix)
   }
   batch.computeBoundingSphere()
   items.push(batch);group.add(batch)
 }
 function playTrees(c,rows){
   return k.world?.canopy?.playTrees?.(c,rows)??rows
 }
 // Only a handful of visible trees carry individual terminal shoots.
 // Reuse the same instance data and shader across the four families.
 // No disk, texture, shadow pass or per-tree object for this layer.
 const accent=[],picks=[],keep=28
 let moved=true,px=Infinity,py=Infinity,pz=Infinity,recheck=0
 // Falling leaves use the same small set of nearby branches. In summer
 // and economy mode this layer owns no WebGL resources. Custom elm rows
 // can register their existing mesh and release it with the district.
 const elmRows=new Set(),tips=new WeakMap(),limitLeaves=56
 let airborne,shedding=0
 function elmFall(m){
   if(eco)return
   elmRows.add(m);moved=true
   m.geometry.addEventListener('dispose',()=>{elmRows.delete(m);moved=true})
 }
 function fallLayer(){
   const g=new T.InstancedBufferGeometry()
   // A bent midrib, asymmetrical sides and petiole. Length is in metres
   // on the instance. The two half-blades catch light as each leaf rolls.
   g.setAttribute('position',new T.Float32BufferAttribute([
     0,0,-.372,-.196,.026,-.263,-.269,.064,.019,-.171,.041,.28,
     .022,.072,.524,.163,.017,.221,.247,.023,-.094,.163,.014,-.302,
     .0,-.024,.012,-.009,.0,-.336,.023,.0,-.331,-.026,-.019,-.554
   ],3))
   const shades=[.61,.819,1.024,1.25,1.109,.849,.747,.692,1.08,.42,.633,.476]
   g.setAttribute('color',new T.Float32BufferAttribute(shades.flatMap(v=>[v,v,v]),3))
   const indices=[]
   for(let i=0;i<8;i++)indices.push(8,i,(i+1)&7)
   g.setIndex(indices.concat(9,10,11));g.computeVertexNormals()
   for(const [name,n] of [['releasePoint',4],['fallSeed',3],['fallHue',3]]){
     const buffer=new T.InstancedBufferAttribute(new Float32Array(n*limitLeaves),n)
     g.setAttribute(name,buffer.setUsage(T.DynamicDrawUsage))
   }
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   mat.customProgramCacheKey=()=> 'forest-descent-2'
   mat.onBeforeCompile=s=>{
     s.uniforms.fallClock=breeze;s.uniforms.fallWind=windForce;s.uniforms.fallSeason=autumn
     s.uniforms.fallSpring=spring;s.uniforms.fallWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
     s.vertexShader=season.wind+`
       attribute vec4 releasePoint;
       attribute vec3 fallSeed,fallHue;
       uniform float fallClock,fallWind,fallSeason,fallSpring;
       uniform vec4 fallWeather;
     `+s.vertexShader.replace('#include <color_vertex>',`
       #include <color_vertex>
       vColor.xyz*=abs(fallHue);
     `).replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       float flower=step(fallSeason+.001,fallSpring),pollen=step(fallHue.b,-.001);
       float velocity=mix(.807+.428*fallSeed.y,.466+.193*fallSeed.y,flower);
       velocity*=1.-.361*pollen;
       float seconds=releasePoint.w/velocity;
       float period=seconds+2.13+5.247*fallSeed.x;
       float clock=fallClock/period+fallSeed.x;
       float age=fract(clock)*period;
       float t=clamp(age/seconds,0.,1.);
       float phase=6.283185*fallSeed.y+2.39996*floor(clock);
       float gust=forestGust(releasePoint.xz,fallClock);
       float wind=clamp(fallWind,0.,2.35);
       // As the folded leaf rolls the transverse drag reverses. Offset
       // the sideways glide by a quarter turn from the bank angle.
       float oscillation=phase+age*(3.56+1.27*fallSeed.z+flower*1.986);
       float wave=sin(oscillation),glide=cos(oscillation);
       float bank=.97*wave+.58*sin(phase+age*1.73);
       float heading=phase+age*(1.91+fallSeed.x)-.43*glide;
       float pitch=.444*sin(2.71*age+phase)+.294*glide;
       vec3 axisZ=vec3(sin(heading)*cos(pitch),sin(pitch),cos(heading)*cos(pitch));
       vec3 axisX=vec3(cos(heading),0.,-sin(heading));
       axisX=axisX*cos(bank)+cross(axisZ,axisX)*sin(bank);
       mat3 turn=mat3(axisX,cross(axisZ,axisX),axisZ);
       objectNormal=turn*objectNormal;
       vec3 centre=releasePoint.xyz;
       centre.y-=releasePoint.w*t*(.884+.116*t)+.064*wave*glide;
       centre.y+=glide*(.052*flower+.142*pollen)+.178*gust*pollen;
       float sweep=wind*(.398+.277*fallSeed.y)*age;
       float carry=smoothstep(.0,.462,age)*(.311*glide+.17*sin(age*1.33+phase));
       centre.xz+=vec2(.914,.406)*(sweep+.157*gust*t)+vec2(-.406,.914)*carry;
       float size=mix(.084,.159,fallSeed.z);
       size*=mix(1.,mix(.383,.113,pollen),flower);
       size*=1.-pollen*smoothstep(.008,.24,fallWeather.y);
       size*=smoothstep(.211+.44*fallSeed.x,.523+.414*fallSeed.x,max(fallSeason,fallSpring));
       size*=smoothstep(0.,.28,age)*(1.-smoothstep(.956,1.,t));
       // Ease into range and keep the immediate near plane clear.
       float range=distance(centre,cameraPosition);
       size*=smoothstep(.518,1.29,range)*(1.-smoothstep(16.3,23.7,range));
     `).replace('#include <begin_vertex>',`
       vec3 transformed=centre+turn*position*size;
       if(flower>.5){
         // Pull the petiole into the calyx, widen the shoulders and
         // notch the outer lip. Pollen grains are shorter and rounder.
         vec3 petal=position;
         if(gl_VertexID>8)petal=vec3(0.,0.,-.372);
         else if(gl_VertexID==4)petal=vec3(.01,.116,.229);
         else if(gl_VertexID==3||gl_VertexID==5)petal*=vec3(1.49,1.67,1.36);
         else if(gl_VertexID==8)petal.y=-.099;
         petal.z*=1.-.289*pollen;
         transformed=centre+turn*petal*size;
       }
     `)
   }
   const mesh=new T.Mesh(g,mat)
   mesh.name='Manhattan · descending leaves';mesh.frustumCulled=false
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;k.scene.add(mesh)
   return mesh
 }
 const fallen=[null,[.217,.152,.029],[.418,.239,.017],[.372,.187,.016],[.221,.093,.027],
   [.364,.114,.017],[.342,.052,.012],[.202,.023,.025]]
 // Negative blue distinguishes grains from petals in the same batch.
 const petals=[[.691,.523,-.161],[.621,.604,.537],[.824,.63,.679],[.774,.286,.426],
   [.703,.172,.292],[.778,.491,.537],[.569,.131,.283],[.751,.574,.526]]
 function falling(eye){
   if(!shedding){if(airborne)airborne.visible=false;return}
   let n=0
   function release(m,i,elm=false){
     const B=m.instanceMatrix.array,j=i*16,E=m.matrix.elements
     const x=E[0]*B[j+12]+E[8]*B[j+14]+E[12],y=B[j+13]+E[13],z=E[2]*B[j+12]+E[10]*B[j+14]+E[14]
     if((x-eye.x)**2+(z-eye.z)**2>676||y-eye.y>3.5||eye.y-y>22)return
     const kind=elm?3:Math.floor(Math.abs(m.instanceColor.getY(i))*2097152)&7
     if(!kind)return
     const bud=elm?0:Math.floor(m.instanceColor.getZ(i)*8388608)&7
     if(!elm&&!groves.has(m)){
       // Restrict ordinary releases to surveyed park soil. The extra
       // clearance avoids falling through a wall or inside a storefront.
       const bed=k.world?.measure?.(x,z)
       if(bed!==-.173&&bed!==-.19||((k.world?.canopy?.wall?.(x,z)??7)&7)!==7)return
     }
     const g=m.geometry,{position,uv}=g.attributes
     let branches=tips.get(g)
     if(!branches){
       tips.set(g,branches=[])
       for(let v=0;v<position.count;v++){
         if(uv.getY(v)<.598||elm&&uv.getX(v)<.5)continue
         const h=position.getY(v)
         if(elm?h>6.3&&h<14:h>3.44&&h<6.43)branches.push(v)
       }
     }
     if(!branches.length)return
     const rng=random(Math.imul(Math.round(100*x),3173189)^Math.imul(Math.round(100*z),7977721))
     const amount=shedding===2?(bud>1?15:bud?6:1):elm?4:B[j+5]>1.4&&rng()>.43?2:1
     for(let k0=0;k0<amount&&n<limitLeaves;k0++){
       const v=branches[Math.floor(rng()*branches.length)]
       const u=.843*position.getX(v),w=.843*position.getZ(v)
       const dx=u*B[j]+w*B[j+8],dz=u*B[j+2]+w*B[j+10]
       const X=x+E[0]*dx+E[8]*dz,Z=z+E[2]*dx+E[10]*dz
       const h=position.getY(v)*B[j+5],speed=rng()
       const floor=k.height?.(X+.432*h,Z+.192*h)
       const grade=Number.isFinite(floor)&&Math.abs(floor-y)<1.67?floor:y
       const [R,G,B0]=shedding===2?petals[k0===0?0:bud]:fallen[kind],gain=.69+.61*rng()
       const mesh=airborne??=fallLayer(),a=mesh.geometry.attributes
       a.releasePoint.setXYZW(n,X,y+h,Z,h+y-grade)
       a.fallSeed.setXYZ(n,rng(),speed,rng())
       a.fallHue.setXYZ(n,R*gain,G*gain,B0*gain)
       n++
     }
   }
   // Spend the fixed pool on nearby flowers first. Keep the selection
   // stable when a loaded cell changes draw order.
   if(shedding===2){
     const flowering=picks.filter(({m,i})=>(Math.floor(m.instanceColor.getZ(i)*8388608)&7)>0)
     flowering.sort((a,b)=>a.d-b.d)
     for(let j=0;j<patches.length;j++){
       const site=flowering[j],patch=patches[j]
       if(!site){patch.set(0,0,0,0);continue}
       const {m,i}=site,b=m.instanceMatrix.array,at=i*16
       const kind=Math.floor(m.instanceColor.getZ(i)*8388608)&7
       const radius=Math.min(7.22,3.44+3.28*Math.hypot(b[at],b[at+2]))
       patch.set(b[at+12]+1.031,b[at+14]+.451,1/(radius*radius),
          kind===3||kind===4||kind===6?.849:kind===5?.553:.137)
     }
     if(eco)return
     for(const {m,i} of flowering){if(n>=limitLeaves)break;release(m,i)}
   }
   if(eco)return
   for(const m of elmRows){
     let p=m
     while(p&&p!==k.scene&&p.visible)p=p.parent
     if(p!==k.scene)continue
     for(let i=0;i<m.count&&n<limitLeaves;i++)release(m,i,true)
   }
   for(const {m,i} of picks){
     if(n>=limitLeaves)break
     if(shedding!==2||!(Math.floor(m.instanceColor.getZ(i)*8388608)&7))release(m,i)
   }
   if(!airborne)return
   airborne.visible=n>0
   const g=airborne.geometry
   g.instanceCount=n
   if(n)for(const name of ['releasePoint','fallSeed','fallHue'])g.attributes[name].needsUpdate=true
 }
 function closeBranches(eye){
    if(!eye||!k.scene)return
    if(shedding===2&&spring.value<=Math.max(.211,autumn.value+.001)){
      for(const patch of patches)patch.set(0,0,0,0)
      shedding=0;moved=true
    }
    if(eco&&spring.value<.01)return
   const {x,y,z}=eye
   const drift=spring.value>Math.max(.211,autumn.value+.001)?2:autumn.value>.211?1:0
   if(shedding!==drift){shedding=drift;moved=true}
   if(!moved&&(x-px)**2+(z-pz)**2+(y-py)**2<1.44&&--recheck>0)return
   moved=false;recheck=28;px=x;py=y;pz=z
   picks.length=0
   function consider(m){
     const type=m.userData.wood
     if(type==null||!m.visible||m.boundingSphere?.distanceToPoint(eye)>26)return
     let p=m.parent
     while(p&&p!==k.scene){
       if(!p.visible)return
       p=p.parent
     }
     if(!p)return
     const e=m.instanceMatrix.array
     for(let j=0,i=0;i<m.count;i++,j+=16){
       const u=e[j+12]-x,v=e[j+14]-z
       if(u>26||u< -26||v>26||v< -26)continue
       const h=Math.max(e[j+13]-y,0,y-e[j+13]-8.3*e[j+5])
       const d=u*u+v*v+h*h
       if(d>676)continue
       picks.push({type,m,i,d})
     }
   }
   for(const items of meshes.values()){
     if(items.span?.far||!items.length)continue
     const s=items.span
     if(s&&(s.x0>x+26||s.x1<x-26||s.z0>z+26||s.z1<z-26))continue
     for(const m of items)consider(m)
   }
   for(const m of groves)consider(m)
   if(picks.length>keep){
     picks.sort((a,b)=>a.d-b.d)
     picks.length=keep
   }
   falling(eye)
   // Eco copies only the four nearest bloom coordinates into uniforms.
   // No later branch pass needs the source meshes. Empty the list now
   // since changing seasons can skip this selection for the whole trip.
   if(eco){picks.length=0;return}
   for(const entry of accent)if(entry){entry.n=0;entry.changed=false}
   for(const {m,i,type} of picks){
     let entry=accent[type]
     if(!entry){
       const g=form(type,false,true),mesh=new T.InstancedMesh(g,foliage,keep)
       mesh.setColorAt(0,tint)
       mesh.instanceColor.setUsage(T.DynamicDrawUsage);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       mesh.name='Manhattan · low branches'
       mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
       k.scene.add(mesh)
       entry=accent[type]={mesh,n:0,members:[],changed:true}
     }
     const {mesh,members}=entry,n=entry.n++,src=members[n]
     if(src?.m===m&&src.i===i&&src.version===m.instanceMatrix.version)continue
     members[n]={m,i,version:m.instanceMatrix.version}
     m.getMatrixAt(i,matrix);mesh.setMatrixAt(n,matrix)
     m.getColorAt(i,tint);mesh.setColorAt(n,tint)
     entry.changed=true
   }
   for(const entry of accent)if(entry){
     const {mesh,n,members,changed}=entry
     members.length=n
     mesh.visible=n>0;mesh.count=n
     if(n&&changed){
       mesh.instanceMatrix.needsUpdate=true
       mesh.instanceColor.needsUpdate=true
       mesh.computeBoundingSphere()
     }
   }
 }
 function dispose(group){
   reflectionEpoch++
   moved=true
   if(!group){
     for(const g of meshes.keys())dispose(g)
     groves.clear()
     for(const geo of [...forms,distant])geo.dispose()
     collar?.dispose();edge?.dispose();willow?.dispose()
     for(const g of pines)g?.dispose()
     for(const q of accent)if(q){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh.dispose()}
     elmRows.clear()
     if(airborne){airborne.removeFromParent();airborne.geometry.dispose();airborne.material.dispose();airborne=null}
     accent.length=picks.length=0
     foliage.dispose();depth.dispose();map.dispose();bark.dispose()
     if(flowers.value){flowers.value.dispose();flowers.value=null}
     for(const patch of patches)patch.set(0,0,0,0)
     return
   }
   const items=meshes.get(group)
   if(!items)return
   for(const mesh of items){mesh.removeFromParent();mesh.dispose()}
   delete group.userData.crownOnly
   meshes.delete(group)
 }
 // A park root can follow loose soil only where all sides of the
 // projected flare lie in the same bed. Avoid reading live neighbours
 // at tile seams, so a mesh rebuilt later gets the same clearance.
 function roomForRoots(x,z,width,bed){
   if(bed!==-.173&&bed!==-.19)return 0
   const i=x-160*Math.floor(x/160),j=z-160*Math.floor(z/160)
   const edge=Math.min(i,j,160-i,160-j),measure=k.world.measure
   for(let size=3;size;size--){
     // The inflated radius encloses the circle between probes. Medium
     // verges support shorter flutes without reducing the shaft itself.
     const w=(.239+size*.097)*width+.035,a=.708*w
     if(w>edge)continue
     if(measure(x-w,z)===bed&&measure(x+w,z)===bed&&
        measure(x,z-w)===bed&&measure(x,z+w)===bed&&
        measure(x-a,z-a)===bed&&measure(x-a,z+a)===bed&&
        measure(x+a,z-a)===bed&&measure(x+a,z+a)===bed)return size
   }
   return 0
 }
 // Sidewalks leave room to lift the lower branches over passing
 // traffic. Probe the same tile as the registered stem so a later
 // neighbour load cannot change the shape. Four samples distinguish
 // both kerbs of a straight street and the corners at a crossing.
 function curbAspect(x,z,verge=false){
   const a=x-160*Math.floor(x/160),b=z-160*Math.floor(z/160),span=verge?.94:1.65
   if(Math.min(a,b,160-a,160-b)<span)return verge?0:.53125
   const measure=k.world.measure
   const dx=(measure(x+span,z)===-.145)-(measure(x-span,z)===-.145)
   const dz=(measure(x,z+span)===-.145)-(measure(x,z-span)===-.145)
   if(verge&&!dx&&!dz)return 0
   return (8.5+dx+3*dz)/16
 }
 // Tiles can straddle the end of the canopy handoff. Sending a full tile
 // through the expensive branch shader still transforms a thousand
 // triangles for each tree whose last shoot has completely faded away.
 // Keep these records in the same GPU buffer, parked after the draw range.
 // A depth camera can still need the shadow of a retired off-axis tree.
 function allCasters(){this.count=this.instanceMatrix.count}
 function drawnTrees(){this.count=this.userData.submitted}
 const viewOrigin=vec(0,0,0),viewRotation=new T.Quaternion()
 const viewClip=new T.Matrix4(),viewCone=new T.Frustum()
 let revision=0,focalX,focalY,offsetX,offsetY,frontClip,backClip
 function inBand(camera){
   const p=camera.projectionMatrix.elements
   // The guard covers antialiasing jitter and the small lens adjustment
   // as the car accelerates. A 0.7% focal change tilts a plane by less
   // than .0036 radians. Crops or larger changes force a fresh sort.
   return Math.abs(p[0]-focalX)<=.007*focalX&&Math.abs(p[5]-focalY)<=.007*focalY&&
     Math.abs(p[8]-offsetX)<=.004*focalX&&Math.abs(p[9]-offsetY)<=.004*focalY&&
     camera.near>=frontClip&&camera.far<=backClip&&viewOrigin.distanceToSquared(camera.position)<=9&&
     Math.abs(viewRotation.dot(camera.quaternion))>.99977
 }
 function viewRevision(){
   const camera=k.camera
   if(!camera?.isPerspectiveCamera||camera.parent)return 0
   if(revision&&inBand(camera))return revision
   viewOrigin.copy(camera.position);viewRotation.copy(camera.quaternion)
   const p=camera.projectionMatrix.elements
   focalX=p[0];focalY=p[5];offsetX=p[8];offsetY=p[9]
   frontClip=camera.near;backClip=camera.far
   // Camera pose can be newer than matrixWorld before the renderer runs.
   viewClip.makeRotationFromQuaternion(viewRotation).setPosition(viewOrigin).invert()
   viewCone.setFromProjectionMatrix(viewClip.premultiply(camera.projectionMatrix))
   return ++revision
 }
 function forViewer(renderer,scene,camera){
   if(camera===k.camera&&this.userData.viewer!=null&&inBand(camera))this.count=this.userData.viewer
 }
 function partition(mesh,eye,range,refresh,view){
   const data=mesh.userData,mat=mesh.instanceMatrix,colors=mesh.instanceColor
   if(data.submitted==null)return
   const total=mat.count
   if(!range){data.viewer=null;mesh.count=data.submitted=data.reflectionCount=total;return}
   const a=mat.array,c=colors.array
   const {x,y,z}=eye
   // Bias height only when above the root. Seven metres of hysteresis
   // cover the camera bob and the next three metres of observer travel
   // (at most 1.91 metres of effective range per metre of vertical motion).
   const limit=range+7
   function near(i){
      const p=i*16+12,dy=y-a[p+1],edge=limit-Math.max(0,dy-28)*.91
      return edge>0&&(a[p]-x)**2+dy*dy+(a[p+2]-z)**2<edge*edge
   }
   const colorRange=k.world.canopy.colorRange
   const bound=mesh.geometry.boundingSphere
   function inView(i){
     const j=i*16,p=bound.center
     const X=a[j+12]+p.x*a[j]+p.z*a[j+8]
     const Y=a[j+13]+p.x*a[j+1]+p.y*a[j+5]+p.z*a[j+9]
     const Z=a[j+14]+p.x*a[j+2]+p.z*a[j+10]
     const basis=Math.sqrt(Math.max(a[j]**2+a[j+1]**2+a[j+2]**2,a[j+5]**2,a[j+8]**2+a[j+9]**2+a[j+10]**2))
     const dist=Math.sqrt((X-viewOrigin.x)**2+(Y-viewOrigin.y)**2+(Z-viewOrigin.z)**2)
     // Allow for wind, deformed mature crowns, 3 m of movement and
     // a little over 2.5 degrees of camera turn between classifications.
     const radius=bound.radius*basis*1.55+4.32+.052*dist
     for(let j=0;j<6;j++){
       const axis=viewCone.planes[j],n=axis.normal
       if(n.x*X+n.y*Y+n.z*Z+axis.constant< -radius)return false
     }
     // Rounded-up stop of this root's handoff. The main camera alone
     // can skip it early. Retain every caster and the full mirror set.
     if(colorRange&&dist>range-44){
       const Xroot=a[j+12],Zroot=a[j+14]
       const dx=Xroot-viewOrigin.x,dz=Zroot-viewOrigin.z,dy=viewOrigin.y-a[j+13]
       const guard=dy>25?6.2:3.32
       const stop=colorRange(Xroot,Zroot)+guard-Math.max(0,dy-28)*.91
       if(stop<=0||dx*dx+dy*dy+dz*dz>stop*stop)return false
     }
     return true
   }
   let swapped=false
   function sort(end,test){
     let first=0,last=end-1
     while(first<=last){
       if(test(first)){first++;continue}
       while(last>first&&!test(last))last--
       if(first===last)break
       for(let i=first*16,j=last*16,end=i+16;i<end;i++,j++){
         const n=a[i];a[i]=a[j];a[j]=n
       }
       for(let i=first*3,j=last*3,end=i+3;i<end;i++,j++){
         const n=c[i];c[i]=c[j];c[j]=n
       }
       swapped=true;first++;last--
     }
     return first
   }
   if(refresh)mesh.count=data.submitted=data.reflectionCount=sort(total,near)
   // Only the main colour camera gets the shorter draw. Other cameras
   // can see in different directions. No duplicate batches or buffers.
   data.viewer=view?sort(data.submitted,inView):null
   // No bytes change if a whole batch retires or returns, or if the
   // active prefix already contains exactly the required trees.
   if(swapped){mat.needsUpdate=true;colors.needsUpdate=true}
 }
 function tile(trees,group,detail=0){
   dispose(group)
   if(!trees?.length)return
   const far=detail>0
   const buckets=far?[[]]:forms.map(()=>[])
   let roots
   for(const t of trees){
     if(!Number.isFinite(t[0])||!Number.isFinite(t[1]))continue
     const cls=family[t[3]]??1
     // Retain ordinary forms for new saplings and road verges.
     // The natural banks have enough clearance for mature willow tails.
     const habit=!far&&t[1]>=-7320&&t[1]<=-5435&&window.CityCrownLayout.pine(t[0],t[1])
     if(habit)(buckets[4+habit]??=[]).push(t)
     else if(!far&&!eco&&t[3]===87&&t[2]>=.34&&k.world?.measure?.(t[0],t[1])===-.173)
       (buckets[4]??=[]).push(t)
     else buckets[far?0:eco?+(cls!==0):cls].push(t)
     if(!far&&t[5]?.radius)(roots||=[]).push(t)
   }
   const items=[]
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,top=-Infinity
   for(let key=0;key<buckets.length;key++){
     const src=buckets[key];if(!src?.length)continue
     const g=far?distant:key>4?(pines[key-5]??=form(1,false,false,false,key-4)):
       key===4?(willow??=form(1,false,false,true)):forms[key]
     const m=new T.InstancedMesh(g,foliage,src.length)
     if(key>4)m.userData.pine=key-4
     else if(!far)m.userData.wood=key===4?1:key
     m.name=far?'Manhattan · distant trees':'Manhattan · street trees'
     m.castShadow=!far&&!eco;m.receiveShadow=!far
     m.matrixAutoUpdate=false
     if(m.castShadow)m.customDepthMaterial=depth
     let i=0
     for(const [x,z,d,s,health,play] of src){
       const seed=Math.imul(Math.round(x*23),941131)^Math.imul(Math.round(z*23),319201)
       const r=random(seed),cls=family[s]??1
       const dbh=Math.max(.036,Math.min(.94,d>0?d:.17))
       const ratio=dbh/.238,side=compact.has(s)?.82:cls===2?.83:1
       const growth=play?.growth??k.world?.canopy?.growth?.(x,z)??0
       // Keep old-growth extremes within the airborne profile's byte range.
       const height=Math.min(255/8,(2.96+9.93*Math.sqrt(dbh))*(compact.has(s)?.78:1)*(.93+.15*r())+11.4*growth)
       const radius=(.11+.89*Math.pow(ratio,.62))*side*(.94+.12*r())
       const ground=window.CityCrownLayout.ground
       const base=ground(k,x,z)
       const y=Number.isFinite(base)?base:0
       top=Math.max(top,y)
       x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
       const bed=k.world?.measure?.(x,z)
       let grade=play?.radius ? .012 : bed<0&&bed>=-.22?bed:0
       // The terrace lawns at Bethesda use absolute grade. South of
       // them, the Mall bandshell adds a thin finish above its apron.
       // The Kinderberg, Dairy and Wollman deltas already include the
       // packed subgrade correction. Keep it once for those sites.
       if(bed===-.173&&x>=-1020&&x<=-760&&z>=-6260&&z<=-5940&&y>k.height?.(x,z)){
         grade=window.Landmarks?.mall?.groundDelta?.(x,z)>0?.039:0
       }
       // The two named planting plans use otherwise empty ground.
       // Seat the flared roots on the detailed district lawns. Bare
       // ground keeps its original height when the overlay is absent.
       if(bed===-.19&&!play){
         const L=window.Landmarks
         if(x>126&&x<1437&&z> -2363&&z< -1705&&L?.gramercyGarden)grade=-.168
         else if(x>436&&x<1138&&z>3421&&z<4631&&L?.isleColonels&&L?.isleHills)grade=-.165
         else if(x>1176&&x<1330&&z> -5099&&z< -4679&&L?.isleCornell)grade=-.165
       }
       // The Shack's compacted gravel apron replaces the park floor.
       // Match the authored surface, independent of the camera or LOD.
       if(x>-244&&x< -154&&z>-2410&&z< -2320){
         const park=window.Landmarks?.madisonSquare?.park
         if(park?.apron&&CityGeo.contains(park.apron,...park.local(x,z)))grade=.032
       }
       location.set(x,y+grade,z)
       const ratioXZ=.88+.21*r()
       const reach=play?.reach??k.world?.canopy?.reach?.(x,z,growth)??growth
       const crown=7.3*radius*Math.sqrt(ratioXZ)
       const spread=1+Math.min(1.89,Math.min(10.05*reach,Math.max(0,255/8-crown))/crown)
       scale.set(radius*spread,height/8.8,radius*spread*ratioXZ)
       rot.setFromAxisAngle(axis,tau*r())
       matrix.compose(location,rot,scale)
       if(!far&&Number.isFinite(base)&&k.height){
         const sx=ground(k,x+.5,z)-ground(k,x-.5,z),sz=ground(k,x,z+.5)-ground(k,x,z-.5)
         const e=matrix.elements
         if(Math.abs(sx)<.45&&Math.abs(sz)<.45){
           e[1]=e[0]*sx+e[2]*sz
           e[9]=e[8]*sx+e[10]*sz
         }
       }
       m.setMatrixAt(i,matrix)
       const hue=reddish.has(s)?[.87,.22,.62]:s===3?[.992,1.04,.88]:cls===0?[.94,1.04,.88]:cls===3?[.951,.954,1.00]:[.857,.903,.95]
       tint.setRGB(hue[0]*(health===1?1.24:1),hue[1]*(health===1?.74:health===2?.91:1),hue[2])
       tint.multiplyScalar((.72+r()*.44)*(far?.9:1)*(.982+.048*Math.min(1.5,growth)))
       // Some trees flush warm olive or cooler blue-green. This uses the
       // same world phase as the airborne leaves, leaving the packed crown size and yaw untouched.
       const coordinate=x*.217+z*.147,flush=coordinate-Math.floor(coordinate)-.5
       tint.r*=1.+.427*flush;tint.g*=1.+.124*flush;tint.b*=1.-.295*flush
       if(key===4){tint.r*=1.331;tint.g*=1.269;tint.b*=.834}
       if(key>4){tint.r*=.934;tint.g*=.923;tint.b*=.981}
       if(reach>0&&!growth&&k.world?.canopy?.peckSlip?.(x,z)){
         // The thornless honeylocust turns gold ahead of the elms.
         tint.r*=s===1?1.68:1.255
         tint.g*=1.043;tint.b*=s===1?.697:.913
       }
       // Species 6 is London plane. The 1/4096 color bit keeps broad
       // oaks in the same bucket while giving them darker fissured bark.
       const wall=play?.radius?7:k.world?.canopy?.wall?.(x,z)??7
       // Reserve the fraction after the wall code for branching habit.
       // The existing clear-soil bit distinguishes park from street.
       // These eighths survive Float32 storage.
       const avenue=far||play||bed!==0?0:s===9?-.25:s===4?.25:s===3?.375:s===12?-.375:0
       if(avenue<0){tint.r*=1.224;tint.g*=1.151;tint.b*=.969}
       else if(avenue===.25){tint.r*=1.076;tint.g*=1.125;tint.b*=.915}
       else if(avenue>0){tint.r*=1.209;tint.g*=1.081;tint.b*=.833}
       // The middle-distance mesh uses two green-channel bits for habit.
       const width=radius*Math.max(1,ratioXZ)*(1+Math.min(.47,(spread-1)*.38))
       // The planted islands down Columbus have moving lanes on both
       // sides. Only lower forks and the tips of the root flare differ
       // on an elm growing at a grassy curb return instead of a lawn.
       let lane=0
       if(!far&&!play&&(bed===.014||bed===.017||bed===-.173)&&window.CityCrownLayout.parkStreet(x,z))
         lane=bed===-.173?curbAspect(x,z,true):.53125
       const loose=far||play||lane?0:roomForRoots(x,z,width,bed)
       const park=loose&&bed===-.173&&key<4&&wall===7&&z< -5220&&z> -9250&&
         Math.abs(x+904-.06283*(z+5140))<383
       const formCode=!park?avenue:s===1?-.375:s===9?-.25:s===8?-.125:s===3?.375:s===6?.25:0
       tint.r=(Math.floor(tint.r*2048)*256+(s===6&&key<5?128:0)+wall+.5+formCode)/524288
       if(far)tint.g=(Math.floor(tint.g*1024)*4+cls+.5)/4096
       else{
         const waist=window.CityCrownLayout.breast(d,height,radius,ratioXZ,spread,loose)
         tint.g=(Math.floor(tint.g*1024)*256+waist+.5)/262144
       }
       // Carry growth in a fractional byte so tree pits, roots and stem
       // bases can keep their original diameter under the taller canopy.
       // Two finer bits describe the radius of clear soil available.
       // This code is idle at a sidewalk stem. Use its fractional part
       // there to convey the direction of the nearest traffic lane.
       const foot=!far&&!play&&bed===0?curbAspect(x,z):lane||.125+.25*loose
       tint.b=(Math.floor(256*tint.b)*256+Math.round((spread-1)*64)*2+(loose?1:0)+foot)/65536
       const conifer=key>4||far&&z>=-7320&&z<=-5435&&window.CityCrownLayout.pine(x,z)
       const leaves=conifer?0:k.world?.canopy?.calendar?.(x,z)??(season.planted(s)|(season.bloom(s)<<3))
       tint.g=season.pack(tint.g,leaves&7)
       tint.b=season.buds(tint.b,leaves>>3)
       m.setColorAt(i++,tint)
     }
     m.computeBoundingSphere()
     // Play yards pair stems with separately submitted root plates. Keep
     // those sparse batches ordered and complete in all camera passes.
     if(!far&&!roots&&src.length>=4){
       m.userData.reflectionCount=m.userData.submitted=m.count
       m.onBeforeRender=forViewer;m.onAfterRender=drawnTrees
       m.instanceMatrix.setUsage(T.DynamicDrawUsage)
       m.instanceColor.setUsage(T.DynamicDrawUsage)
       if(m.castShadow){m.onBeforeShadow=allCasters;m.onAfterShadow=drawnTrees}
     }
     items.push(m);group.add(m)
   }
   if(roots)playRoots(roots,items,group)
   items.span={x0,z0,x1,z1,top,far}
   meshes.set(group,items)
 }
 function update(time){
   if(spring.value>.001&&!flowers.value)season.springAtlas(k)
   if(!eco&&Number.isFinite(time))breeze.value=time
   canopyActive.value=k.world?.canopy?.visible||false
   // When even the closest root in a tile is beyond the final handoff,
   // remove the branch geometry from both the colour and sun submissions.
   // Use a conservative box including the highest terrain under the tile.
   const eye=k.eye,range=k.world?.canopy?.range
   // A rapid district jump can leave an old landmark visible until its
   // replacement is compiled. Cull those groves while that swap is queued.
   if(eye)for(const m of groves){
     const {center,radius}=m.boundingSphere
     m.visible=(eye.x-center.x)**2+(eye.z-center.z)**2<(radius+480)**2
   }
   const enabled=canopyActive.value&&eye&&k.world?.canopy?.wall&&(k.flying||range)
   const view=enabled?viewRevision():0
   for(const [group,items] of meshes){
     const s=items.span
     let hidden=false
     if(enabled&&s){
       const x=Math.max(0,s.x0-eye.x,eye.x-s.x1),z=Math.max(0,s.z0-eye.z,eye.z-s.z1)
       const y=Math.max(0,eye.y-s.top)
       // With the shared canopy profile active, retain the emergency
       // intermediate geometry for toggles but never submit both.
       hidden=!!(range&&s.far)||Math.sqrt(x*x+y*y+z*z)+Math.max(0,y-28)*.91>(range|| (eco?229:298))
     }
     if(s&&!s.far&&!hidden){
       const limit=enabled&&k.world.canopy.handoff?range:0
       const refresh=s.limit!==limit||limit&&((eye.x-s.x)**2+(eye.y-s.y)**2+(eye.z-s.z)**2>9)
       if(refresh||view!==s.view){
         if(limit&&refresh){s.x=eye.x;s.y=eye.y;s.z=eye.z}
         s.limit=limit;s.view=view
         for(const mesh of items)partition(mesh,eye,limit,refresh,view)
       }
     }
     if(group.userData.crownOnly===hidden)continue
     group.userData.crownOnly=hidden
     for(const mesh of items)mesh.visible=!hidden
   }
   closeBranches(eye)
 }
 // Already authored groves in local metres, using the current kit frame.
 // Row: x, y, z, total height, crown radius, stem diameter, species, yaw,
 // optional autumn palette and blossom group for structural proxies.
 // No city tile registration. Ownership, disposal and LOD stay with the site.
 // The optional mid-distance tier keeps the same roots and stem heights
 // using the 14-triangle cluster mesh, all families in one draw.
 // A negative red channel opts into the paired airGrove draw. Use
 // only when identical roots have been handed to the profile layer.
 // An optional local pathClearY prunes boughs beside a level walkway.
 // Pass one fresh templates map when several sectors form a single
 // district level. Independently evictable groups need distinct maps.
 function planted(rows,{name='Park',group=k.parent,far=false,copper=false,air=false,pathClearY,templates,siteRange=false,leanTo}={}){
   const frame=k.frame(),buckets=far?[[]]:forms.map(()=>[])
   for(const row of rows){
     const cls=family[row[6]]??1
     buckets[far?0:eco?+(cls!==0):cls].push(row)
   }
   for(let type=0;type<buckets.length;type++){
     const list=buckets[type]
     if(!list.length)continue
     // Private GPU handles keep eviction of a landmark independent of
     // the live street renderer. Share immutable template storage.
     const src=far?distant:forms[type]
     let g=templates?.get(src)
     if(!g){
       g=new T.BufferGeometry()
       for(const [key,a] of Object.entries(src.attributes)){
         g.setAttribute(key,new T.BufferAttribute(a.array,a.itemSize,a.normalized))
       }
       g.setIndex(new T.BufferAttribute(src.index.array,1))
       // Only the underlying unscaled profile is immutable. Each sector
       // still computes a new sphere from its own instance transforms.
       if(!src.boundingSphere)src.computeBoundingSphere()
       g.boundingSphere=src.boundingSphere.clone()
       templates?.set(src,g)
     }
     const m=new T.InstancedMesh(g,foliage,list.length)
     m.name=name+' · grove';m.receiveShadow=!far;m.castShadow=!eco&&!far
     if(m.castShadow)m.customDepthMaterial=depth
     m.matrixAutoUpdate=false
     if(!far)m.userData.wood=type
     // At the piers the site itself owns the lifetime and visibility
     // of its distant tier all the way across the Hudson. It never
     // needs the close-shoot list or the 480 m landmark guard.
     moved=true
     if(!far||!siteRange)groves.add(m)
     if(!far)reflectionEpoch++
     // The landmark walks every mesh during eviction. A shared template
     // receives one dispose call per sector. Release each matrix only once.
     g.addEventListener('dispose',function release(){
       g.removeEventListener('dispose',release)
       moved=true;groves.delete(m);m.dispose()
       if(!far)reflectionEpoch++
     })
     let i=0
     for(const row of list){
       const [x,y,z,h,r,d,s,yaw=0,palette,buds=season.bloom(s)]=row
       const cls=family[s]??1
       // Match occupied area at 120 m across broad and narrow crowns.
       const span=far?(eco?[4.882,4.71,4.19,5.009]:[4.055,3.86,3.97,4.33])[cls]:[4.73,4.11,3.57,4.54][type]
       const w=r/span,b=Math.min(.99,d/(1.14*w))
       const q=(far?.916:1)*(.883+.14*cos(x*.337+z*.891))
       // The negative green channel retains district ownership. The low
       // two bits of floor(4096*g) carry the distant crown's family.
       const gauge=far?(4*Math.floor(4*b)+3.5-cls)/16:b
       // Copper beeches keep the family, handoff and gauge bits. Only
       // the visible pigment channels change between planted cultivars.
       // Blue carries the blossom group below a four-bit station code.
       // 8 marks an ordinary grove, 9–15 lift the branch collar above the
       // Reservoir track and select the matching bankMix on the way out.
       const clear=pathClearY==null?0:Math.min(7,Math.max(1,Math.ceil((pathClearY-y-2.31)/.225)))
       tint.setRGB((Math.floor((copper?2888:1930)*q)*256+(s===6?128:0)+7.5)/524288,
         -(Math.floor((copper?63:259)*q)+gauge)/256,(Math.floor((copper?208:228)*q)*256+.5+clear/16)/65536)
       tint.g=season.pack(tint.g,Number.isInteger(palette)&&palette>=0&&palette<8?palette:season.planted(s,copper))
       tint.b=season.buds(tint.b,copper?0:buds&7)
       if(air&&k.world?.canopy?.airGrove?.mix)tint.r=-tint.r
       scale.set(w,h/9.02,w)
       matrix.compose(location.set(x,y,z),rot.setFromAxisAngle(axis,yaw),scale)
       // A few track-side trees lean into the open sky. Shear the whole
       // skeleton about its root, so limbs, twigs and shadows stay attached.
       const tip=leanTo?.get(row)
       if(tip){matrix.elements[4]=tip[0]/9.02;matrix.elements[6]=tip[1]/9.02}
       matrix.premultiply(frame)
       m.setMatrixAt(i,matrix);m.setColorAt(i++,tint)
     }
     m.computeBoundingSphere();m.boundingSphere.radius+=3
     group.add(m)
   }
 }
 // Keep the same rooted profile when the district switches detail or
 // the camera clears the skyline. Rows are local and match planted().
 function elevated(rows,{name,shadow=false,bank=false}={}){
   const register=k.world?.canopy?.airGrove
   if(!register?.mix||!rows.length)return
   const M=k.frame().elements,spin=Math.atan2(M[8],M[0])
   const crowns=[]
   for(const [x,y,z,h,r,,s,yaw=0,palette=season.planted(s),bud=season.bloom(s)] of rows){
     const X=M[12]+M[0]*x+M[8]*z,Z=M[14]+M[2]*x+M[10]*z
     const tone=.954+.141*cos(x*.337+z*.891)
     crowns.push([X,y+M[13],Z,1.083*h,2.046*r,spin+yaw,tone,(palette&7)|((bud&7)<<3)])
   }
   return register(crowns,{name,shadow,bank})
 }
 return {tile,update,dispose,planted,elevated,playTrees,elmFall,glassTrees,get glassEpoch(){return reflectionEpoch},bark:{map:bark,ready:scanned,shader:barkShader}}
}
