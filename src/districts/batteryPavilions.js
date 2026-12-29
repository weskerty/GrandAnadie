// The Battery • three pavilions by the Bosque and two small Minuit services.
// Metres in CityGeo. The gardens share CityBotanical's distance updates.
;(()=>{
'use strict'
const L=window.Landmarks??={},north=CityGeo.theta/CityGeo.radians
const {PI,sin,cos,abs,max,min,hypot}=Math,tau=PI*2
const aluminum=0x9ba5a8,steel=0x738187,tin=0xbac3c3,shade=0x495458,pale=0xd4d9d7,
      charcoal=0x21292d,sill=0x4d514e,light=0xeae6d1,oak=0x97603b,jatoba=0x80462a
// A fine-grained surface for the three garden walks. Attach the distance
// to the edge and joint coordinates to their original pavilion batches.
// Unpainted metal panels share the draw and keep their surface finish.
function panels(k){
 const T=k.T
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.18,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'battery-panels-1'
 mat.onBeforeCompile=shader=>{
   shader.uniforms.bpWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4()}
   shader.vertexShader='varying vec4 bpWalk;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     bpWalk=vec4(position.xz,uv.x-8.,uv.y);
   `)
   shader.fragmentShader=`
     varying vec4 bpWalk;
     uniform vec4 bpWeather;
     float bpGrain(vec2 p){
       vec3 q=fract(p.xyx*vec3(.1031,.1137,.0973));
       q+=dot(q,q.yzx+31.19);
       return fract((q.x+q.y)*q.z);
     }
   `+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     if(bpWalk.z>-.01){
       // Fade individual chips before they become subpixel. A second,
       // coarser layer breaks up the gradual wear near the garden edge.
       vec2 p=bpWalk.xy;
       float size=max(length(dFdx(p)),length(dFdy(p)));
       float close=1.-smoothstep(.011,.042,size);
       float grit=0.;
       if(close>0.){
         vec2 coarse=mat2(.79,.61,-.61,.79)*p*36.4;
         vec2 cell=floor(coarse);
         float seed=bpGrain(cell);
         vec2 q=fract(coarse)-.5+.237*(fract(seed*vec2(21.91,11.73))-.5);
         float chip=1.-smoothstep(.032,.223,dot(q,q));
         grit=close*(seed-.53)*(.19+.51*chip);
       }
       float mottling=(bpGrain(floor(9.81*p))-.5)*(1.-smoothstep(.043,.136,size));
       float aa=clamp(size*.592,.001,.093);
       float edge=bpWalk.z;
       float curb=1.-smoothstep(.354-aa,.354+aa,edge);
       float cut=min(abs(edge-.354),mix(1.,abs(fract(bpWalk.w+.5)-.5),curb));
       float joint=(1.-smoothstep(.002,.009+aa,cut))*min(1.,.011/aa);
       float lip=(1.-smoothstep(.002,.008+aa,abs(cut-.017)))*min(1.,.008/aa);
       float block=bpGrain(vec2(floor(bpWalk.w),.137));
       vec3 stone=mix(vec3(1.,.96,.914),vec3(.838,.863,.897)*(.863+.19*block),curb);
       float wet=bpWeather.x;
       diffuseColor.rgb*=stone*(.853+.076*mottling+grit*(1.-.44*curb))*
          (1.-.452*joint+.149*lip)*mix(1.,.719,wet);
       roughnessFactor=mix(.943,.675-.198*curb,wet);
       metalnessFactor=0.;
     }
   `)
 }
 return mat
}
// Deliberately small geometry batches. Share two-sided hard surfaces and
// a low-opacity curved glass skin, leaving the illuminated interior visible.
function sheets(k,m){
 const T=k.T,P=[],C=[],I=[],col=new T.Color()
 let U
 function Q(a,b,c,d,paint,walk){
   let i=P.length/3
   if(walk){
     if(!U)U=new Array(2*i).fill(0)
     const [r,s,u,v]=walk
     U.push(r+8,u,s+8,u,s+8,v,r+8,v)
   }else if(U){
     U.push(0,0,0,0,0,0)
     if(d)U.push(0,0)
   }
   col.setHex(paint)
   for(const v of [a,b,c,d]){
     if(!v)continue
     P.push(...v);C.push(col.r,col.g,col.b)
   }
   I.push(i,i+1,i+2)
   if(d)I.push(i,i+2,i+3)
 }
 function finish(){
   if(!P.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setIndex(I)
   k.add(g,m||(k.shared.bpPanels??=panels(k)))
 }
 return {Q,finish}
}
function xyz(a,r,y){return [r*sin(a),y,r*cos(a)]}
function polar(k,a,r,h,fn){k.group(r*sin(a),h,r*cos(a),a,fn)}
function beam(k,a,b,width,h,color){
 const x=b[0]-a[0],z=b[2]-a[2],dy=b[1]-a[1]
 k.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,h,hypot(x,z,dy)+.002,color,Math.atan2(x,z),-Math.atan2(dy,hypot(x,z)))
}
// A thin surface following the existing terrain, without a step at the edge.
function apron(k,m,X,Z,Y,lo,hi,grade,N,rings,paint){
 const {Q}=m,C=0xaaa396
 for(let j=0;j<N;j++){
   const a=tau*j/N,b=a+tau/N
   function foot(t,r){
     let p=xyz(t,r,0)
     p[1]=k.height(X+p[0],Z+p[2])-Y+grade
     return p
   }
   let r=lo
   for(let i=1;i<=rings;i++){
     let s=lo+(hi-lo)*i/rings
     // Walk outward before sweeping along the rim. Upward normals keep
     // the shadow bias above the gravel instead of under it.
     const approach=j===0||j>=N-(k.eco?2:3),lip=approach?1:0
     Q(foot(a,r),foot(a,s),foot(b,s),foot(b,r),i===rings&&!approach?C:paint[(i*3+j*7+Math.floor(j/7))%paint.length],
       [hi-r+lip,hi-s+lip,j*96/N,(j+1)*96/N])
     r=s
   }
 }
}
// Original curved fiberglass forms with translucent-looking enamel gradients.
// One shader, one indexed draw for all thirty moving fish. The animation
// follows concentric routes; four phases are encoded in existing UV slots.
function school(k,X,Y,Z,lod){
 const T=k.T,g=new T.BufferGeometry(),P=[],C=[],I=[],UV=[],col=new T.Color()
 let phase,track,a,r,y,w,h,depth
 function pt(x,v,z,color,k){
   const j=P.length/3
   P.push((r+z*depth)*sin(a)+x*w*cos(a),y+v*h,(r+z*depth)*cos(a)-x*w*sin(a))
   col.setHex(color);C.push(col.r*k,col.g*k,col.b*k);UV.push(phase,track)
   return j
 }
 function tri(a,b,c){I.push(a,b,c)}
 function ball(cx,cy,cz,dx,dy,dz,tint,n=8,steps=5,body=false){
   let foot=P.length/3
   for(let i=0;i<=steps;i++){
     const t=i*PI/steps,v=cos(t),s=sin(t)
     for(let j=0;j<n;j++){
       let u=cos(j*tau/n)*s,off=sin(j*tau/n)*s
       let intensity=body?.79+.42*v+.33*abs(off)+.23*cos(t*6):1
       if(body&&i===0)intensity=2.4
       if(body&&i>1&&i<steps&&u<.66&&u>-.64){
         // Enamel ridges across the silvered flank.
         intensity*=.84+.16*cos(16*u+2*v)
       }
       const slot=body&&v<.46&&v>-.75&&u<.17&&u>-.54&&abs(off)>.16
       pt(cx+u*dx,cy+v*dy,cz+off*dz*(body?.88+.29*u:1)*(slot?.45:1),slot?0x296475:tint,intensity)
       if(i){
         const l=foot+(i-1)*n+j,m=foot+(i-1)*n+(j+1)%n
         if(i>1)tri(l,m,l+n)
         if(i<steps)tri(m,m+n,l+n)
       }
     }
   }
 }
 const dyes=[0x35cfe8,0x93dafa,0x6497ed,0x6ee7d8,0xf0c1ab,0xb6b4fc,0xf395ae,0x9dede4,0x4bb6df]
 let id=0
 for(let [ring,count] of [14,10,5,1].entries())for(let j=0;j<count;j++,id++){
   track=ring;phase=id*2.86
   r=[6.68,4.51,2.41,.28][ring];a=tau*(j+.13*ring)/count
   w=ring<2?1.11:1.015;h=.91+.37*(.5+.5*cos(id*2.56));depth=.69
   y=h+.68+.08*sin(id)
   const tint=dyes[id%dyes.length]
   // Telescoping ride pedestal. Vertices at deck level stay seated even
   // as the upper mount oscillates. Tracks run at matching angular speeds.
   for(let j=0;j<(lod?4:8);j++){
     const m=lod?4:8,v=j*tau/m,t=(j+1)*tau/m
     function pier(a,b){return pt(.068*cos(a),(b?.021:-y+.17)/h,.092*sin(a),b?0x9faeae:0x556d80,1)}
     const A=pier(v,0),B=pier(t,0),C=pier(t,1),D=pier(v,1)
     tri(A,B,C);tri(A,C,D)
   }
   ball(.15,0,0,.86,1,.94,tint,lod?8:k.eco?12:20,lod?5:k.eco?7:11,true)
   // Forked tail, fluted translucent dorsal fin and pendant pelvic fins.
   for(let s of [-1,1]){
     let i=pt(-.56,.01,.01,tint,.5)
     for(let n=0;n<(lod?2:6);n++){
       let t=n/(lod?1:5)
       const z=.133*sin(t*PI),x=-.82-.31*t,v=s*(.024+t*t*.799)
       const u=pt(x,v,z,tint,1.59),m=pt(-.35,s*t*.57,0,tint,.75)
       tri(i,u,m);if(n)tri(i,i+1,m);i=u
     }
     if(!lod){
       ball(.649,.301,s*.694,.142,.137,.141,0xd0f6f4,k.eco?5:7,4)
       ball(.674,.319,s*.772,.089,.087,.096,0x062538,6,4)
       ball(.693,.357,s*.851,.027,.029,.019,0xffffff,4,3)
       tri(pt(.312,.159,s*.786,tint,.55),pt(-.162,-.406,s*1.06,tint,1.58),pt(.24,-.203,s*.837,tint,1.26))
     }
     tri(pt(.12,s*.828,0,tint,.93),pt(-.68,s*1.275,.074,tint,1.62),pt(-.42,s*.57,.004,tint,.63))
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
 g.setIndex(I)
 if(!k.shared.bpFish){
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   paint.userData.noShadow=true
   paint.customProgramCacheKey=()=>'SeaGlass carousel 1'
   paint.onBeforeCompile=sh=>{
     sh.uniforms.fishTime=k.time||{value:0}
     sh.uniforms.batteryCenter={value:new T.Vector3(X,Y,Z)}
     sh.vertexShader='uniform float fishTime; uniform vec3 batteryCenter;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       vec3 transformed=position;
       float a=fishTime*(.083+uv.y*.032);
       transformed.xz=batteryCenter.xz+mat2(cos(a),-sin(a),sin(a),cos(a))*(position.xz-batteryCenter.xz);
       transformed.y+=.185*sin(fishTime*.79+uv.x)*smoothstep(0.27,0.58,position.y-batteryCenter.y);
     `)
   }
   k.shared.bpFish=paint
 }
 k.add(g,k.shared.bpFish)
}
const px=252.81,pz=2538.17
L.seaGlass={
 bins:['1090956'],label:'SeaGlass Carousel',north,absoluteY:true,phased:true,nearRange:106,midRange:353,simpleShell:true,survey:true,h:9.14,
 init(k,b){
   this.block=(u,v)=>{
     let x=u+b.x-px,z=v+b.z-pz,r=hypot(x,z)
     return r>12.93&&r<13.756&&abs(abs(Math.atan2(x,z))-1.924)<.361
   }
 },
 build(k,b,lod){
   const Y=k.height(px,pz)-.143
   k.group(px,Y,pz,0,()=>carousel(k,Y,lod))
   if(!lod&&window.CityBotanical?.battery)k.phases(function seaGlassDrifts(){
     window.CityBotanical.battery(k,2,px,pz,0,13.72,13.72)
   })
 }
}
function carousel(k,Y,lod){
 const T=k.T,{box:B,rod:R}=k,base=sheets(k),{Q}=base
 const glass=sheets(k,k.shared.bpGlass??=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.215,depthWrite:false,roughness:.14,metalness:.26,side:T.DoubleSide}))
 const n=lod===0?(k.eco?72:96):lod===1?48:24
 // Split at the southern return; rising gutter and brushed stainless steel
 // courses spiral under a glazed high clerestory and a small central drum.
 const theta=t=>.725+t*tau
 const pt=(t,r,y)=>xyz(theta(t),r,y)
 // Radii sampled from both surveyed arcs (the join forms the long seam).
 const radius=[8.21,8.46,8.73,9.02,9.32,9.56,9.76,9.85,9.89,9.83,9.71,9.55,9.36,9.23,9.17,9.14,9.18,9.23,9.34,9.48,9.65,9.82,9.97,10.13,10.26]
 function R0(t){let i=min(23,Math.floor(t*24));return radius[i]+(radius[i+1]-radius[i])*(t*24-i)}
 const turn=t=>4.03+1.46*t
 function point(t,u,dy=0){
   let radius=R0(t)*(1-u)+1.79*u
   let y=turn(t)+1.014+2.456*u+.32*u*u+dy
   return pt(t,radius,y)
 }
 function lip(t,h=0){return pt(t,R0(t),turn(t)+h)}
 function pane(i,offset){
   const t=i/n
   return pt(t,R0(t)-.164,turn(t)+offset)
 }
 if(!lod){
   apron(k,base,px,pz,Y,8.4,13.72,-.132,n,6,[0xccc4b6,0xcec5b9,0xcac2b5,0xcac2b3,0xc7beb2])
   // Tangential paths meet the annulus exactly. End with a tapered curb,
   // let the existing public promenade take over without a stacked path.
   const floor=(x,z)=>k.height(px+x,pz+z)-Y-.132
   function approach(j,v){
     const a=j*tau/n,r=13.72+v
     let x=r*sin(a)-v*.081,z=r*cos(a)
     return [x,floor(x,z),z]
   }
   for(let i=(k.eco?-2:-3);i<1;i++)for(let s=0;s<6;s++){
     const q=(j,u)=>approach(i+j,s+u)
     Q(q(0,0),q(0,1),q(1,1),q(1,0),s===5?0xb0a598:(i+s)%2?0xcac2b5:0xccc4b6,[6-s,5-s,i,i+1])
   }
   // Loose drifts of late-summer border planting following the stone
   // curve. Keep the path on the south side and the service walk clear.
   const rnd=k.rng(2479)
   if(!window.CityBotanical?.battery)for(let j=0;j<(k.eco?115:232);j++){
     let a=tau*rnd(),r=13.91+1.27*rnd()
     if(a<.28||a>tau-.34||abs(a-3.13)<.37)continue
     const [x,,z]=xyz(a,r,0),y=floor(x,z)-.046,h=(.39+.22*cos(a*6))*(.86+rnd()*.4)
     for(let i=0;i<8;i++){
       let d=tau*i/8+rnd()*.59,u=cos(d),v=sin(d)
       let w=.092+rnd()*.062,g=.34+rnd()*.191,col=[0x70753d,0x939747,0x555e2a,0x889342,0x696e37][Math.floor(5*rnd())]
       Q([x+w*v,y,z-w*u],[x-w*v,y,z+w*u],[x+g*u,y+h*(.63+rnd()*.6),z+g*v],null,col)
     }
     if(j%4===1)Q([x-.015,y,z],[x+.015,y,z],[x+.074,y+h*1.43,z],null,0xcdaf71)
   }
   // Steel rails following the scalloped edges of the fish-tail terraces.
   for(let side of [-1,1]){
     const t=side*1.924
     for(let i=-8;i<=8;i++){
       let u=t+(i-.5)*.041,v=t+(i+.5)*.041
       function p(a,r,h){let [x,,z]=xyz(a,r,0);return [x,floor(x,z)+h,z]}
       if(i%4===0){
         R(...p(u,13.524,0),...p(u,13.524,.919),.043,steel,8)
         R(...p(u,13.524,0),...p(u,13.524,.068),.096,shade,8)
       }
       for(let j=0;j<4;j++)beam(k,p(u,13.524,.26+j*.216),p(v,13.524,.26+j*.216),.043,.043,j===3?aluminum:shade)
       for(let j=0;j<7;j++)beam(k,p(u,13.117+j*.054,.447),p(v,13.117+j*.054,.447),.047,.063,[0x835742,0x926345,0x976a48][j%3])
       if(i%4===0)R(...p(u,13.524,.31),...p(u,13.13,.418),.053,steel,7)
     }
   }
 }
 const metal=[0x9fa8aa,0x9da8ad,0x9ba4a6,0x999fa3,0x9aa5a7,0xadb5b7,0x9da7a9]
 for(let i=0;i<n;i++){
   const t=i/n,u=(i+1)/n,S=R0(t),E=R0(u),a=theta(t)
   let start=pt(t,S-.164,.157),end=pt(u,E-.164,.157)
   Q(pt(t,S,-.331),pt(u,E,-.331),pt(u,E,.167),pt(t,S,.167),sill)
   Q(pt(t,S,.167),pt(u,E,.167),[0,.167,0],null,0x456878)
   if(lod===2)Q(start,end,pane(i+1,0),pane(i,0),0x527b83)
   else glass.Q(start,end,pane(i+1,0),pane(i,0),0x8eafb9)
   const strip=Q
   strip(lip(t,-.07),lip(u,-.07),lip(u,.98),lip(t,.98),metal[(i+1)%7])
   strip(pt(t,S-.56,turn(t)-.065),pt(u,E-.56,turn(u)-.065),lip(u,-.07),lip(t,-.07),shade)
   strip(lip(t,.98),lip(u,.98),point(u,0),point(t,0),tin)
   let count=lod?1:k.eco?4:7
   for(let j=0;j<count;j++){
     let v=j/count,w=(j+1)/count
     Q(point(t,v),point(u,v),point(u,w),point(t,w),metal[(j*3+i+Math.floor(i*.14))%7])
     if(!lod&&j>0)Q(point(t,v),point(u,v),point(u,v,.018),point(t,v,.018),steel)
   }
   Q(point(t,1),point(u,1),point(u,1,.184),point(t,1,.184),charcoal)
   Q(point(t,1,.184),point(u,1,.184),[0,9.16,0],null,0x3e4e57)
   if(!lod){
     // Flat-lock metal joints and a rolled drip edge.
     beam(k,point(t,0,.019),point(t,1,.02),.026,.025,tin)
     beam(k,lip(t,-.062),lip(u,-.062),.09,.065,tin)
     for(let j of k.eco?[.497]:[.197,.497,.797])beam(k,lip(t,j),lip(u,j),.018,.017,steel)
     beam(k,lip(t,.959),lip(u,.959),.069,.035,tin)
   }
   if(lod===2)continue
   // Shadow-slotted stainless jambs, small pivot clamps and gasket beads.
   if(i%(n/24)===0)polar(k,a,S-.165,0,()=>{
     const h=turn(t)
     B(0,h*.5,0,.065,h,.121,tin)
     B(0,h*.5,.071,.024,h,.017,shade)
     if(!lod){
       for(const p of [.22,1.16,2.83,h-.173]){
         B(0,p,.093,.178,.079,.041,aluminum)
         for(let s of [-1,1])B(s*.059,p,.117,.019,.024,.011,charcoal)
       }
       if(!(i%12))R(0,.21,-.184,0,h,-.184,.109,steel,12)
     }
   })
   if(!lod){
     beam(k,start,end,.163,.052,tin)
     beam(k,pane(i,-.344),pane(i+1,-.344),.067,.044,aluminum)
     if(i%4===0){
       beam(k,pt(t,S-.535,turn(t)-.092),point(t,1,-.154),.166,.272,steel)
       R(...pt(t,5.11,5.12),...point(t,.54,-.126),.015,steel,5)
     }
   }
 }
 // At the cut in the roof the clerestory closes the height difference.
 Q(point(0,0),point(1,0),point(1,1),point(0,1),0x638597)
 Q(lip(0,-.1),lip(1,-.1),point(1,0),point(0,0),tin)
 Q(pt(0,R0(0)-.164,.135),pt(1,R0(1)-.164,.135),lip(1,-.1),lip(0,-.1),tin)
 if(lod<2){
   for(let j=0;j<=16;j++)beam(k,point(0,j/16),point(1,j/16),.068,.066,pale)
   for(let g of [1.53,3.525,5.21,7.31]){
     const y=g<6?5.11:3.835
     for(let i=0;i<n;i++)beam(k,xyz(i*tau/n,g,y),xyz((i+1)*tau/n,g,y),.136,.091,lod?light:0xeeffff)
   }
   for(let j=0;j<3;j++)R(0,.144+j*.014,0,0,.184+j*.013,0,8.15-j*2.109,[0x2d5762,0x254954,0x244047][j],n)
   if(!lod)for(let [j,r] of [6.68,4.51,2.41].entries()){
     for(let u=0;u<64;u++){
       let a=u*tau/64,b=(u+1)*tau/64,y=.194+.013*j
       Q(xyz(a,r-.075,y),xyz(a,r+.075,y),xyz(b,r+.075,y),xyz(b,r-.075,y),0x132732)
       Q(xyz(a,r+.075,y),xyz(a,r+.107,y),xyz(b,r+.107,y),xyz(b,r+.075,y),aluminum)
     }
   }
   school(k,px,Y,pz,lod)
   if(!lod){
     for(let j=0;j<24;j++){
       const a=tau*j/24
       polar(k,a,7.35,3.705,()=>{
         B(0,0,0,.232,.119,.153,steel)
         B(0,-.072,0,.171,.039,.117,0xe6feff)
       })
     }
     // Pair of full-height frameless doors centered on the park approach.
     for(let i of [20,21,22]){
       const a=theta(i/24),r=R0(i/24)
       polar(k,a,r-.063,0,()=>{
          B(0,1.631,0,.095,2.947,.073,aluminum)
          if(i===21)for(let s of [-1,1])R(.123*s,.879,.126,.123*s,1.682,.126,.022,tin)
       })
     }
     for(let i of [20,21])beam(k,pt(i/24,R0(i/24)-.064,3.092),pt((i+1)/24,R0((i+1)/24)-.064,3.092),.108,.074,aluminum)
     polar(k,theta(21/24),9.93,3.686,()=>{
       B(0,0,0,4.14,.597,.219,0x225f71)
       k.plane(0,.005,.114,4.006,.459,sign(k))
     })
   }
 }
 base.finish();glass.finish()
}
function sign(k){
 if(k.shared.bpType)return k.shared.bpType
 let map=k.tex(512,64,c=>{
   c.fillStyle='#266476';c.fillRect(0,0,512,64)
   c.fillStyle='#e6fff9';c.font='600 43px Arial';c.textAlign='center'
   c.fillText('S E A G L A S S',256,47)
 })
 return k.shared.bpType=new k.T.MeshStandardMaterial({map,roughness:.74})
}

// The Bosque: two oval jatoba-screened food kiosks facing the promenade.
function kiosk(k,index,X,Z,angle,a,b,lod){
 const Y=k.height(X,Z)-.147
 k.group(X,Y,Z,angle,()=>{
   const m=sheets(k),{Q}=m,{box:B,rod:R}=k,n=lod===0?48:24
   const at=(t,y,d=0)=>[(a+d)*sin(t),y,(b+d)*cos(t)]
   // Use the actual ground height beneath the walk, including its slope.
   if(!lod){
     const c=cos(angle),s=sin(angle)
     function p(t,d){
       let [x,,z]=at(t,0,d)
       return [x,k.height(X+c*x+s*z,Z+c*z-s*x)-Y-.123,z]
     }
     for(let i=0;i<n;i++){
       const t=tau*i/n,u=t+tau/n
       for(let d=0;d<4;d++)Q(p(t,d),p(t,d+1),p(u,d+1),p(u,d),
         d===3?0xb9ae98:[0xcabfa6,0xc9bda4,0xccbea7][i%3],[4-d,3-d,i,i+1])
     }
   }
   if(!index&&!lod){
     // Leave open soil around the surveyed London planes in the gravel.
     for(const [x,z] of [[155.19,2562.48],[150.31,2560.4]]){
       const y=k.height(x,z)-Y-.112,dx=x-X,dz=z-Z
       const c=cos(angle),s=sin(angle)
       k.group(dx*c-dz*s,y,dx*s+dz*c,-angle,()=>{
         R(0,-.084,0,0,.026,0,.688,shade,20)
         R(0,.026,0,0,.032,0,.623,0x665341,20)
         for(let j=0;j<20;j++)beam(k,xyz(j*tau/20,.636,.044),xyz((j+1)*tau/20,.636,.044),.068,.023,0x5c5a52)
       })
     }
   }
   const palette=[0x895232,0x885238,0x965433,0x9d6441,0x845337,0x976340]
   for(let i=0;i<n;i++){
     let t=tau*i/n,u=t+tau/n,front=i<n/6||i>=5*n/6
     function panel(y,h,d,m){
       Q(at(t,y,d),at(u,y,d),at(u,y+h,d),at(t,y+h,d),m)
     }
     panel(-.277,.454,0,shade)
     panel(.177,front?1:2.76,-.051,front?charcoal:0x342a21)
     panel(2.771,.234,.048,tin)
     panel(2.707,.068,.049,shade)
     Q(at(t,2.713,.047),at(u,2.713,.047),at(u,2.713,-.262),at(t,2.713,-.262),shade)
     Q(at(t,3.005,.048),at(u,3.005,.048),[0,3.092,0],null,i%3?0xcfd0c6:0xd4d4c9)
     if(!lod||front)beam(k,at(t,2.956,.05),at(u,2.956,.05),.035,.063,pale)
     if(!lod){
       for(let j=0;j<(front?8:23);j++){
         const y=.185+j*.109,col=palette[(i+Math.floor(j*.613)+index)%6]
         panel(y,.078,.014,col)
         Q(at(t,y+.078,.014),at(u,y+.078,.014),at(u,y+.078,-.037),at(t,y+.078,-.037),0x956646)
       }
       if(!(i%2))R(...at(t,.121,.033),...at(t,2.74,.033),.021,shade,5)
     }else panel(.144,front?.941:2.58,.016,oak)
     if(front){
       beam(k,at(t,1.084,.105),at(u,1.084,.105),.455,.084,tin)
       if(!lod){
         beam(k,at(t,1.116,.336),at(u,1.116,.336),.024,.037,aluminum)
         beam(k,at(t,2.589,.191),at(u,2.589,.191),.639,.074,oak)
         beam(k,at(t,2.606,.512),at(u,2.606,.512),.053,.066,steel)
       }
     }
   }
   if(lod<2){
     const w=a*1.717
     B(0,1.457,-.3,w,2.642,.094,0x302723)
     for(let s of [-1,1])B(s*(a*.859-.053),1.492,.595,.092,2.49,1.705,shade)
     for(let j=0;j<3;j++){
       const y=1.142+j*.399
       B(0,y,-.017,w-.262,.045,.471,steel)
       if(!lod){
         for(let i=-9;i<=9;i++){
           if(k.eco&&i%2)continue
           const x=(w-.806)*i/19,col=[0x4d7357,0x8c5a36,0x497677,0xb87642,0xc0a892][(i+19+j*3)%5]
           R(x,y+.028,.069,x,y+.237,.069,.064,col,7)
           R(x,y+.082,.069,x,y+.153,.069,.067,light,7)
           R(x,y+.233,.069,x,y+.266,.069,.048,coal,6)
         }
       }
     }
     B(0,2.362,.264,3.03,.484,.087,charcoal)
     if(!lod){
       if(!k.shared.bpMenu){
         const map=k.tex(512,96,c=>{
           c.fillStyle='#222d31';c.fillRect(0,0,512,96)
           c.textAlign='center'
           const menus=[['COFFEE','Espresso','Americano','Cappuccino'],['BAKERY','Butter Croissant','Lemon Cake','Chocolate Chip'],['COOLERS','Iced Tea','Lemonade','Still Water']]
           for(let j=0;j<3;j++){
             const x=(j+.5)*512/3
             c.fillStyle='#ebce93';c.font='bold 17px Arial';c.fillText(menus[j][0],x,21)
             c.fillRect(x-67,26,134,1)
             c.fillStyle='#eee8d9';c.font='16px Arial'
             for(let u=1;u<=3;u++)c.fillText(menus[j][u],x,27+20*u)
           }
         })
         k.shared.bpMenu=new k.T.MeshBasicMaterial({map})
       }
       k.plane(0,2.362,.313,2.971,.462,k.shared.bpMenu)
     }
     B(0,1.052,b*.74,w*.737,.155,.744,shade)
     B(-.477,1.271,b*.78,.524,.306,.326,steel)
     B(-.477,1.318,b*.78+.171,.435,.167,.021,coal)
     if(!lod)for(let j=0;j<3;j++){
       const x=.237+.203*j
       R(x,1.123,b*.798,x,1.396,b*.798,.073,pale,9)
       for(let m=0;m<5;m++)R(x,1.344+m*.018,b*.798,x,1.353+m*.018,b*.798,.079,light,9)
     }
   }
   m.finish()
 })
}
const coal=0x232425
for(let [i,[name,id,x,z,angle,a,b]] of [
 ['bosqueWest','1090973',153.71,2555.32,.388,2.801,4.064],
 ['bosqueEast','1090974',241.77,2598.4,-.401,3.561,2.661]
].entries()){
 L[name]={bins:[id],label:'Battery Bosque · '+(i?'East':'West'),absoluteY:true,north,simpleShell:true,survey:true,
   nearRange:73,midRange:277,phased:true,build(k,p,lod){
     kiosk(k,i,x,z,angle,a,b,lod)
     if(!lod&&window.CityBotanical?.battery)k.phases(function bosqueDrifts(){
       window.CityBotanical.battery(k,i,x,z,angle,a+4,b+4)
     })
   }}
}
// 2022 and 2024 NYC aerials show the Peter Minuit Place bus loop has two
// utility structures here. Do not synthesize residential doors or shops.
L.minuitServices={
 bins:['1089984','1089607'],combine:true,north,absoluteY:true,simpleShell:true,survey:true,nearRange:68,midRange:268,
 label:'Peter Minuit Place · services',
 build(k,b,lod){
   const B=k.box,R=k.rod
   for(let [x,z,a,w,d,h,idx] of [[382.21,2506.99,-.067,6.001,7.691,3.552,0],[381.32,2522.57,.773,3.213,6.166,3.063,1]]){
     const Y=k.height(x,z)-.147
     k.group(x,Y,z,a,()=>{
       const metal=idx?0x747c76:0x596566
       B(0,h*.5,0,w,h,d,metal);B(0,.061,0,w+.176,.444,d+.132,0x898b82)
       B(0,h,0,w+.14,.146,d+.141,tin)
       for(let j=-2;j<=2;j++)B(j*w*.187,h+.101,0,.042,.075,d+.081,pale)
       if(lod>1)return
       for(let s of [-1,1]){
         B(s*(w*.5-.053),h*.53,0,.273,h*.959,d+.078,shade)
         B(0,h-.212,s*(d/2+.024),w,.196,.215,shade)
         for(let j=0;j<(idx?2:3);j++){
           const l=idx?2:3,L=(d-.429)/l,Z=(j+.5-l/2)*L,X=s*(w/2+.12)
           B(X,h*.495,Z,.058,h-.781,L-.163,charcoal)
           const m=lod?5:18
           for(let row=0;row<m;row++)B(X+s*.056,.407+(row+.5)*(h-.834)/m,Z,.126,(h-.991)/m*.81,L-.192,metal,0,0,s*.308)
         }
         for(let j of [-1,1]){
           B(j*.518,1.374,s*(d*.5+.076),.966,2.216,.092,shade)
           B(j*.518,1.317,s*(d*.5+.136),.893,2.062,.071,metal)
           if(!lod){
             R(j*.141,1.137,s*(d*.5+.205),j*.141,1.532,s*(d*.5+.205),.021,tin,6)
             B(j*.486,1.792,s*(d*.5+.177),.201,.174,.022,0xd6ac42)
           }
         }
       }
       if(!idx){
         B(0,h+.32,0,w+.266,.675,1.542,metal)
         B(0,h+.667,0,w+.294,.053,1.636,aluminum)
         if(!lod)for(let j=-4;j<=4;j++)B(j*.606,h+.089,1.962,.021,.031,2.263,steel)
       }
     })
   }
 }
}
})()
