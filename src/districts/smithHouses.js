// Governor Alfred E. Smith Houses, Lower Manhattan. See research/smithHouses.md.
;(()=>{
'use strict'
const {sin,cos,atan2,ceil,floor,hypot,min,max,abs,round,PI:pi}=Math
const half=pi/2,both=[-1,1]
const white=0xe6e0d3,sill=0xb4afa6,cap=0xccc8c4,tin=0x817f77,rail=0x4c4c47
const dark=0x23272c,black=0x18191b,rust=0x553933,brown=0x774e37,wood=0x82593c
const profiles=[
   [20,'CATHERINE SLIP',19,0x466d57],[10,'CATHERINE SLIP',15,0x3e6558],
   [182,'SOUTH STREET',15,0x536f81],[180,'SOUTH STREET',7,0x466b82],
   [7,'ST. JAMES PLACE',3,0x686d59],[374,'PEARL STREET',1,0x675948],
   [388,'PEARL STREET',10,0x4b705e],[26,'MADISON STREET',12,0x605346],
   [15,'ST. JAMES PLACE',7,0x4b625d],[40,'MADISON STREET',7,0x3c6673],
   [46,'MADISON STREET',7,0x476878],[54,'CATHERINE STREET',20,0x595b75]
]
const owns=id=>id>=1077410&&id<=1077421
const edge=(a,b,i)=>{
   const [x,z]=a,[u,v]=b,w=hypot(u-x,v-z)
   return {i,x:(u+x)*.5,z:(v+z)*.5,w,a:atan2(z-v,u-x),c:(u-x)/w,s:(z-v)/w}
}
const ring=p=>p.map((a,i)=>edge(a,p[(i+1)%p.length],i))
const pos=(f,u,v=0)=>[f.x+u*f.c+v*f.s,f.z-u*f.s+v*f.c]
function along(a,b,d){
   const w=hypot(a[0]-b[0],a[1]-b[1]),t=d/w
   return [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t]
}
// The cadastral footprint includes several single-storey rear sections.
// Above the plinth the four wings return to the core. Keep surveyed
// corners on the outside and locate the inner returns in the orthophoto.
function upper(i,p){
   if(i===4)return [...p.slice(0,12),along(p[11],p[12],9.52),[898.676,1082.44],[900.41,1080.842],[899.129,1078.992],
      [906.62,1072.863],[908.051,1074.437],[909.729,1075.972],...p.slice(15)]
   if(i===6)return [...p.slice(0,3),along(p[2],p[3],9.26),[797.649,1057.312],[790.258,1064.808],
      along(p[5],p[4],9.31),...p.slice(5)]
   if(i===7)return [...p.slice(0,4),along(p[3],p[4],9.26),[796.91,976.96],[804.216,985.109],
      along(p[7],p[6],9.34),...p.slice(7)]
   if(i===10)return [...p.slice(0,17),along(p[16],p[17],13.398),[908.17,885.32],[910.25,883.11],[903.796,876.767],
      [901.637,878.707],[898.591,875.449],p[21]]
   if(i===11)return [p[0],[937.123,830.133],[933.482,833.19],[925.661,833.076],p[7],
      along(p[7],p[8],13.568),[942.267,846.24],[940.193,848.33],[946.752,854.96],[948.975,852.871],
      [951.972,856.166],...p.slice(12)]
   return p
}
function centre(p){
   let x=0,z=0
   for(let a of p){x+=a[0];z+=a[1]}
   return [x/p.length,z/p.length]
}
function frame(k,b,world){
   const i=b.id-1077410,p=b.p.map(q=>world(...q)),q=upper(i,p)
   const edges=ring(p),sides=q===p?edges:ring(q)
   const [x,z]=centre(q),g=k.height||(()=>0),y=g(x,z)
   const h=b.h,n=b.n,rise=(h-.669)/n,crown=y+h
   const [number,name,entry,tile]=profiles[i]
   const door=edges[entry],base=min(g(door.x,door.z),y+.21)
   return {i,id:b.id,p,q,edges,sides,x,z,y,h,n,rise,crown,number,name,entry,tile,door,base}
}
// Each wing has a wider paired sash on the end walls, and narrower
// bathroom and stair windows near the returns. Count openings per wall
// instead of wrapping a uniform grid around the re-entrant corners.
function rhythm(b,f){
   const {w}=f
   if(w<2.78)return []
   const core=hypot(f.x-b.x,f.z-b.z)
   const a=pos(f,-w*.5),e=pos(f,w*.5)
   const reverse=hypot(e[0]-b.x,e[1]-b.z)>hypot(a[0]-b.x,a[1]-b.z)
   let counts,ratios
   if(w<3.796)counts=[1]
   else if(w<5.972)counts=core<13?[1,1]:[2]
   else if(w<8.771)counts=core<11?[2,3,2]:[1,2,2]
   else if(w<10.118)counts=core<11?[2,3,2]:[2,2,2]
   else if(w<12.968){
      counts=[2,2,1,1]
      ratios=[1.201,1.176,.901,.722]
   }else if(w<15.88){
      counts=[2,2,2,1,1]
      ratios=[1.127,1.127,1.104,.943,.699]
   }else counts=Array.from({length:max(1,round(w/3.13))},(_,j)=>j%5===2?1:2)
   if(reverse){counts.reverse();ratios?.reverse()}
   const pitch=w/counts.length,start=-w*.5
   let left=start
   return counts.map((n,j)=>{
      const width=pitch*(ratios?.[j]||1),u=left+width*.5
      left+=width
      return {x:u,w:min(width-.519,n===1?.799:n===2?1.529:2.191),n}
   })
}
function apartments(k){
   const T=k.T
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.379,metalness:.116})
   mat.name='Smith Houses · bronze double hung sashes'
   mat.customProgramCacheKey=()=>'Smith double sash v1'
   mat.onBeforeCompile=s=>{
      const head='varying vec3 smPosition,smAxis,smKey; varying vec2 smUV;\n'
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         smPosition=(modelMatrix*vec4(position,1.)).xyz;
         smAxis=mat3(modelMatrix)*normal;
         smKey=color;
         smUV=uv;
      `)
      s.fragmentShader=head+`
         float smHash(float n){
            vec3 q=fract(n*vec3(.1071,.1137,.1281));q+=dot(q,q.yxz+17.31);
            return fract((q.z+q.y)*q.x);
         }
         float smStripe(float x,float r,float fw){return 1.-smoothstep(r-fw,r+fw,x);}
         float smPhase(float x){return abs(fract(x+.5)-.5);}
      `+s.fragmentShader.replace('#include <color_fragment>',`
         vec3 smN=normalize(smAxis),smV=normalize(cameraPosition-smPosition);
         vec3 smX=vec3(smN.z,0.,-smN.x);
         float smFacing=max(.027,dot(smV,smN));
         float smFog=1.-smoothstep(.31,.946,length(fwidth(smUV)));
         vec2 smSlope=vec2(-dot(smV,smX),-smV.y)/max(.168,smFacing);
         float smSeed=floor(smKey.x+.5);
         float smHouse=floor(smKey.y+.5);
         float smCount=mod(smHouse,4.);
         float smIndex=floor(smKey.z+.5);
         float smForm=mod(smIndex,4.);
         float smFloor=mod(smForm,2.);
         float smUnit=step(1.5,smForm);
         float smPane=clamp(floor(smUV.x),0.,smCount-1.);
         vec2 smCell=vec2(clamp(smUV.x-smPane,0.,1.),smUV.y);
         vec2 smDist=min(smCell,1.-smCell);
         vec2 smAA=min(vec2(.182),.513*fwidth(smUV)+.001);
         float smLine=smStripe(smDist.x,.057,smAA.x);
         float smLintel=smStripe(smDist.y,.043,smAA.y);
         float smCross=smStripe(abs(smCell.y-.511),.025,smAA.y);
         float smBar=max(smLine,max(smLintel,smCross));
         vec3 smMetal=vec3(.057,.046,.044);
         float smHome=smHash(smSeed),smCloth=smHash(smSeed+17.);
         float smShade=smHash(smSeed+smPane*5.31+531.);
         float smBright=smHash(smSeed+4592.);
         vec3 smRoom=mix(vec3(.024,.026,.024),vec3(.131,.122,.109),smHome);
         if(smHome>.934)smRoom=vec3(.227,.156,.101);
         vec2 smInside=smUV+smSlope*vec2(.287,.129);
         vec3 smFabric=mix(vec3(.413,.427,.458),vec3(.682,.61,.478),smBright);
         if(smCloth>.86)smFabric*=vec3(.43,.28,.31);
         float smFold=.81+.19*smPhase(smInside.x*4.927)+.137*sin(12.467*smInside.x);
         float smSide=min(smInside.x,smCount-smInside.x);
         float smCurtain=smStripe(smSide,.038+.431*smCloth,.012+smAA.x);
         float smSlat=smStripe(smPhase(smInside.y*33.),.171,.029+min(.317,smAA.y*29.));
         float smHeight=min(1.024,1.312-1.376*smCloth+.187*(smShade-.5));
         float smBlind=smoothstep(smHeight-smAA.y,smHeight+smAA.y,smInside.y);
         vec3 smVenetian=mix(vec3(.309,.282,.231),vec3(.867,.859,.769),smBright);
         if(smCloth>.19)smRoom=mix(smRoom,smFabric*smFold,smCurtain*.93);
         if(smHome<.766)smRoom=mix(smRoom,smVenetian*(1.-smSlat*.303),smBlind*.776);
         vec3 smRay=reflect(-smV,normalize(smN+(smShade-.5)*.033*smX));
         vec3 smSky=mix(vec3(.372,.532,.78),vec3(.157,.356,.579),smoothstep(.021,.452,smRay.y));
         vec3 smBackdrop=mix(vec3(.041,.066,.075),smSky,smoothstep(-.069,.187,smRay.y));
         #ifdef CITY_INTERIOR
            smBackdrop=nxOutside(smBackdrop);
            smSky=nxOutside(smSky);
         #endif
         #ifdef CITY_LOCAL_GLASS
            if(distance(smPosition,cameraPosition)<209.)smBackdrop=mirrorVista(smPosition,smN,smSlope,smBackdrop,smSky,.738);
         #endif
         float smFres=pow(1.-clamp(smFacing,0.,1.),3.);
         vec3 smPigment=mix(smRoom*.67,smBackdrop*.72,.336+.417*smFres);
         smPigment*=.898-.441*smStripe(1.-smCell.y,.109,.034+smAA.y);
         smPigment*=.781+.318*smShade;
         float smWire=smStripe(abs(smCell.y-.226),.211,smAA.y);
         float smGuard=max(smStripe(smPhase(smCell.x*5.),.067,.053+min(.22,smAA.x*4.)),
            smStripe(smPhase(smCell.y*9.),.097,.059+min(.22,smAA.y*9.)));
         smPigment=mix(smPigment,smMetal*.44,smWire*smGuard*smFloor*smFog);
         float smAC=smUnit*step(smPane,.1)*smStripe(smCell.y,.266,smAA.y);
         float smFin=smStripe(smPhase(smCell.x*13.),.153,.038+min(.282,smAA.x*13.));
         smPigment=mix(smPigment,vec3(.437,.439,.421)*(.426+.471*smFin),smAC*.79);
         smPigment=mix(smPigment,smMetal,smBar);
         smPigment+=smStripe(abs(smCell.y-.487),.006,smAA.y)*vec3(.083,.076,.065);
         diffuseColor.rgb=mix(vec3(.064,.078,.081),smPigment,smFog);
      `).replace('#include <opaque_fragment>',`
         outgoingLight+=smBackdrop*(.046+.093*smFres)*(1.-smBar)*smFog;
         #ifdef CITY_INTERIOR
            if(nxCycle.x>.0){
               vec2 bay=vec2(mod(floor(smIndex/4.),32.),floor(smIndex/128.))+.5;
               vec2 pixel=fwidth(smUV)*vec2(.531/smCount,.477);
               vec3 bulb=nxTenancy(bay,floor(smHouse/4.),.0,pixel);
               vec3 room=mix(vec3(.81,.746,.63),smRoom+.661,smFog);
               float fabric=1.-.317*max(smCurtain,smBlind*(1.-smSlat*.553));
               float transmission=(1.-smBar)*(1.-smAC)*(1.-smWire*smGuard*smFloor)*(1.-.521*smFres);
               outgoingLight+=bulb*room*mix(.613,transmission*fabric,smFog);
            }
         #endif
         #include <opaque_fragment>
      `)
      window.CityLocalGlass?.(k,s,true)
      k.night?.emission(s)
   }
   return mat
}
function redBrick(k,stages){
   const {T}=k,random=k.rng(19480609),N=432
   const canvas=document.createElement('canvas');canvas.width=canvas.height=N
   const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace;map.wrapT=map.wrapS=T.RepeatWrapping
   map.repeat.set(1/4.073,1/4.146);map.anisotropy=4
   const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.897})
   mat.name='Smith Houses · fired clay'
   mat.customProgramCacheKey=()=>'Smith long masonry v1'
   mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 smDecal=vMapUv;
         vec3 smStreak=texture2D(map,smDecal*vec2(.413,.097)).rgb;
         vec3 smDust=texture2D(map,smDecal*.156).rgb;
         diffuseColor.rgb*=.821+.439*smStreak.rrg+.512*smDust.rrg;
      `)
   }
   stages(function sandLime(){
      ctx.fillStyle='#b28e77';ctx.fillRect(0,0,N,N)
   })
   for(let y=0;y<54;y+=9)stages(function longCourses(){
      for(let j=y;j<y+9;j++)for(let i=-1;i<20;i++){
         const x=(i+.5*(j%2))*21.6,v=j*8
         const q=round(random()*34-18),b=round(random()*21-9)
         ctx.fillStyle='rgb('+[121+q,72+b+q*.6,56+b+q*.37]+')'
         ctx.fillRect(x+.406,v+.356,20.976,7.307)
         ctx.fillStyle='#2e1b155d';ctx.fillRect(x+.36,v+.41,20.997,.63)
         ctx.fillStyle='#ffd6b36c';ctx.fillRect(x+.514,v+7.392,20.776,.498)
         for(let l=0;l<5;l++){
            ctx.fillStyle=l%2?'#ddc29d33':'#250e0729'
            ctx.fillRect(x+random()*19,v+random()*6,random()*3.381+.383,random()+.562)
         }
      }
   })
   stages(function brickReady(){map.needsUpdate=true})
   return mat
}
function farAtlas(k){
   const {T}=k,rng=k.rng(1497)
   const map=k.tex(192,256,(c,w,h)=>{
      c.fillStyle='#784632';c.fillRect(0,0,w,h)
      for(let i=0;i<6;i++)for(let j=0;j<8;j++){
         const x=i*32,y=j*32
         c.fillStyle='#442820';c.fillRect(x+8,y+9,16,15)
         c.fillStyle=['#3a3836','#39454e','#645948','#514e4a','#3e3e3d'][floor(rng()*5)]
         c.fillRect(x+9,y+10,14,13)
         if(rng()<.397){c.fillStyle='#b2a799';c.fillRect(x+9,y+10,14,rng()*9+.61)}
         c.fillStyle='#3c2c23';c.fillRect(x+15,y+10,1.621,13);c.fillRect(x+9,y+16,14,1.772)
         c.fillStyle='#5d392b';c.fillRect(x+7,y+24,18,1.227)
      }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/6,1/8)
   const wall=new T.MeshStandardMaterial({map,roughness:.836})
   // Each painted cell is 32 px. atlas uses 64 px design units.
   k.night?.atlas(wall,28,26,20,0,[3.24,3.54,.77])
   return wall
}
function materials(k,stage){
   if(k.shared.smithHousing)return k.shared.smithHousing
   const {T}=k
   const wall=redBrick(k,stage),glass=apartments(k)
   const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.687})
   const map=k.tex(96,64,(c,w,h)=>{
      c.fillStyle='#827975';c.fillRect(0,0,w,h)
      for(let i=0;i<12;i++){
         const v=4.898+4.683*i
         c.fillStyle='#393b39';c.fillRect(4,v,88,3.196)
         c.fillStyle='#9d9e95';c.fillRect(4,v+.437,87,.713)
      }
      for(let i=0;i<4;i++){c.fillStyle='#b9b5ab';c.fillRect(11+23*i,0,2.101,h)}
   })
   const fan=new T.MeshStandardMaterial({map,roughness:.647})
   const wire=k.tex(128,64,(c,w,h)=>{
      c.fillStyle='#7d776e'
      for(let y of [0,17,56])c.fillRect(0,y,w,3.793)
      for(let i=0;i<8;i++)c.fillRect(i*16,0,1.013,h)
   })
   wire.wrapS=T.RepeatWrapping
   const roofRail=new T.MeshStandardMaterial({map:wire,side:T.DoubleSide,alphaTest:.347,roughness:.773})
   const m={wall,glass,metal,fan,roofRail}
   stage(function smithWallsReady(){k.shared.smithHousing=m})
   return m
}
// Build one disjoint strip between adjacent window openings, then
// form each reveal in the adjacent gap. Keep the brickwork and
// sash as disjoint surfaces. At walking distance each return has depth.
function sheet(k,material){
   const {T}=k
   const p=[],uv=[],c=[],ix=[]
   function quad(x,y,z,w,h,d,u,v,U,V,r,g=r,b=r){
      // Left-to-right and bottom-to-top on front elevations. Signed
      // depth gives both jambs and, with w!=0,h==0, both horizontal beds.
      const i=p.length/3
      if(w===0)p.push(x,y,z,x,y,z+d,x,y+h,z+d,x,y+h,z)
      else p.push(x,y,z,x+w,y,z,x+w,y+h,z+d,x,y+h,z+d)
      uv.push(u,v,U,v,U,V,u,V)
      c.push(r,g,b,r,g,b,r,g,b,r,g,b)
      ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   function flush(){
      if(!ix.length)return
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
      geo.setIndex(ix)
      k.add(geo,material)
   }
   return {quad,flush}
}
function facade(k,m,b,f,first,last,lod){
   const {box:B,plane:P}=k,{w}=f,hw=w*.5
   const y=b.y,top=last===b.n?b.crown-.413:y+3.047
   const bottom=first===0?y+.682:y+3.047
   const near=lod===0,low=!first,entry=low&&f.i===b.entry
   const bays=rhythm(b,f)
   // Match the distant aperture's plane, bay and floor. The upper
   // bits of the existing pane key keep all leaves of a sash in sync.
   const address=round((f.x*f.s+f.z*f.c)*1.83)
   const a=k.rng(b.id*39+f.i*17),phase=a()*3.81
   const c=hypot(f.x-b.x,f.z-b.z)
   const light=(.592+.11*a())*(c>16?1.038:c>12?.936:.813)
   const wall=sheet(k,m.wall),pane=sheet(k,m.glass),metal=sheet(k,m.metal)
   const clay=(x,z,r,s,t=light)=>{
      if(s-z>.001&&r-x>.001)wall.quad(x,z,0,r-x,s-z,0,x+phase,z,r+phase,s,t,t*.984,t*1.031)
   }
   if(low){
      const foot=min(b.base,y,k.height?.(...pos(f,-hw))??y,k.height?.(...pos(f,hw))??y)-.65
      P(0,(bottom+foot)*.5,0,w,bottom-foot,0x959289)
      B(0,bottom-.013,.018,w-.012,.079,.127,sill)
      if(near&&w>3.18&&!entry){
         const r=round(w/5.13)
         for(let j=0;j<r;j++){
            const x=w*((j+.431)/r-.5)
            B(x,y+.357,.016,.741,.342,.064,rail)
            P(x,y+.357,.052,.661,.266,m.fan)
            B(x,y+.559,.048,.82,.051,.151,cap)
         }
      }
   }
   if(!near||!bays.length)clay(-hw,bottom,hw,top)
   let prev=bottom
   const inset=near?-.128:.041
   if(bays.length)for(let j=first;j<last;j++){
      if(!j&&entry)continue
      const base=y+j*b.rise+(j===0?1.066:.921),h=j===0?1.369:1.413
      if(near)clay(-hw,prev,hw,base)
      prev=base+h
      let left=-hw
      for(let l=0;l<bays.length;l++){
         const {x,w:span,n}=bays[l],x0=x-span*.5,x1=x0+span
         if(near){
            clay(left,base,x0,prev)
            wall.quad(x0,base,0,0,h,inset,x0+phase,base,x0+phase-inset,prev,.569*light)
            wall.quad(x1,base,inset,0,h,-inset,x1+phase+inset,base,x1+phase,prev,.619*light)
            wall.quad(x0,prev,inset,span,0,-inset,x0+phase,prev+inset,x1+phase,prev,.432*light)
            metal.quad(x0,base,0,span,0,inset,0,0,span,-inset,.213,.184,.161)
            if(j<4&&!k.eco){
               metal.quad(x0-.049,base-.048,.087,span+.098,.054,0,0,0,1,1,.117,.062,.046)
               metal.quad(x0-.049,base+.006,.087,span+.098,0,-.115,0,0,1,1,.172,.101,.078)
               metal.quad(x0-.049,base-.048,-.02,span+.098,0,.107,0,0,1,1,.079,.048,.026)
               metal.quad(x0-.016,prev,.019,span+.033,.046,0,0,0,1,1,.088,.042,.036)
               if(j<2)for(let u=0;u<=n;u++){
                  const q=u===0?.034:u===n?-.034:0
                  metal.quad(x0+span*u/n+q-.027,base,inset+.045,.053,h,0,0,0,1,1,.043,.028,.019)
               }
            }
            left=x1
         }
         const seed=floor(a()*8947)
         const ac=a()<(n>1?.218:.103)
         const index=4*(l+32*(j-first))+(ac?2:0)+(j<2?1:0)
         pane.quad(x0,base,inset,span,h,0,0,0,n,1,seed,n+4*address,index)
         if(ac&&near&&(!k.eco||j<6)){
            const xAC=x0+span*.5/n,wAC=span/n-.12
            B(xAC,base+.196,.087,wAC,.346,.448,0xb6b2a7)
            P(xAC,base+.196,.313,wAC-.043,.287,m.fan)
            if(j<4){
               B(xAC,base+.386,.093,wAC+.041,.032,.466,cap)
               for(const r of both)B(xAC+r*wAC*.376,base-.05,.098,.032,.044,.327,rail,0,-.614)
            }
         }
      }
      if(near)clay(left,base,hw,prev)
   }
   if(near&&bays.length)clay(-hw,prev,hw,top)
   wall.flush();pane.flush();metal.flush()
}
function topSlab(k,p,y,color){
   const {T}=k
   const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
   k.add(new T.ShapeGeometry(shape),color,new T.Matrix4().makeRotationX(-half).setPosition(0,y,0))
}
function farFace(k,m,b,f,low,high,y,h){
   // The distant representation still follows each wing and the lower
   // annex roof. Horizontal repetitions depend on the exact wall width.
   const slots=rhythm(b,f).length
   if(slots)k.add(m.rect,m.far,m.pose.makeScale(f.w,h-y,1).setPosition(0,(h+y)*.5,0),slots,high-low)
   else k.plane(0,(h+y)*.5,0,f.w,h-y,0x7b4939)
}
function elevations(k,m,b,lod,stage){
   const different=b.p!==b.q
   if(different){
      part(b.edges,0,1)
      stage(function smithBaseSlab(){topSlab(k,b.p,b.y+3.047,0xb0a595)})
   }
   part(b.sides,different?1:0,b.n)
   function part(sides,first,last){
      const step=lod===0&&last===b.n?2:lod===1?7:sides.length
      for(let j=0;j<sides.length;j+=step)stage(function smithWings(){
         for(let i=j;i<min(j+step,sides.length);i++){
            const f=sides[i]
            k.group(f.x,0,f.z,f.a,()=>{
               if(lod<2)facade(k,m,b,f,first,last,lod)
               else farFace(k,m,b,f,first,last,b.y+(first?3.047:-.76),last===b.n?b.crown:b.y+3.047)
            })
         }
      })
   }
}
function roof(k,m,b,lod){
   const {box:B,plane:P,rod:R,group:G}=k,{i,y,x,z,crown:h}=b
   const near=lod===0,mid=lod<2
   const roofTone=i>=9?0xbcab93:i===0||i===3||i===4?0xbeb59f:0xd7d3cb
   topSlab(k,b.q,h,roofTone)
   if(mid)for(const f of b.sides){
      const r=hypot(f.x-x,f.z-z)
      G(f.x,0,f.z,f.a,()=>{
         const w=f.w
         P(0,h-.2065,0,w,.413,cap)
         if(near){
            B(0,h-.388,.042,w-.009,.054,.115,tin)
            B(0,h+.018,-.086,w-.02,.123,.361,0xb3b1a6)
            P(0,h+.559,-.205,w-.375,.99,m.roofRail)
            B(0,h+1.054,-.205,w-.337,.029,.034,tin)
            for(let t of both)B(t*(w*.5-.214),h+.566,-.201,.049,1.033,.042,tin)
         }else if(w>2){
            P(0,h+.495,-.157,w-.344,.99,m.roofRail)
         }
         if(r>21&&w>8&&w<10.118){
            const u=-w/6
            B(u,(h+y)*.5+.483,.096,.582,h-y+1.322,.401,0x6b4137)
            B(u,h+1.164,.103,.644,.096,.507,sill)
            if(near){
               for(let k=1;k<7;k++)P(u,y+k*(h-y)/7,.299,.582,.063,0xba9c86)
               for(let t of both)B(u+t*.254,(h+y)*.5+.438,.306,.049,h-y+1.247,.024,0x704936)
            }
         }
      })
   }
   // Short machine house and inset screen over the central stair.
   // Three red roofs and their smaller duct boxes sit on the side wings.
   const front=b.door.a,deep=i===0||i===3||i===4
   const high=(deep?2.326:i>=9?3.069:2.934)
   G(x,h,z,front,()=>{
      const w=i>=9?6.039:7.217
      B(.091,high*.5-.022,-.486,w,high+.034,4.911,deep?0x714535:0x76503c)
      B(.091,high+.064,-.486,w+.19,.159,5.091,i>=9?0x937964:cap)
      if(mid){
         for(const s of both){
            P(s*1.825,high-1.014,1.974,1.196,.984,m.fan)
            B(s*1.825,high-1.546,2.009,1.329,.086,.146,sill)
            B(s*1.703,.159,-4.063,1.186,.253,1.331,tin)
            R(s*1.703,.167,-4.063,s*1.703,1.036,-4.063,.41,cap)
            R(s*1.703,.991,-4.063,s*1.703,1.113,-4.063,.52,tin)
         }
         if(near){
            B(.029,1.119,1.974,1.289,2.201,.067,tin)
            B(.029,1.149,2.014,1.162,2.093,.029,rail)
            B(.488,.924,2.077,.062,.215,.085,sill)
            B(.029,2.192,2.149,1.393,.062,.344,tin)
            for(let s of both)R(s*1.473,high+.128,1.963,s*1.473,high+1.206,1.963,.043,rail)
            R(-1.473,high+1.175,1.963,1.473,high+1.175,1.963,.029,rail)
         }
      }
   })
   if(deep){
      const facing=[3,0,0,11,7][i]
      const f=b.sides[facing]
      G(f.x,h,f.z,f.a,()=>{
         const lift=i===3?1.803:-1.285
         B(lift,1.143,-7.038,3.238,2.316,10.786,0x774430)
         B(lift,2.361,-7.038,3.437,.138,11.056,0x914739)
         if(mid){
            P(lift,1.103,-1.641,1.892,1.316,m.fan)
            B(lift,2.179,-1.581,3.368,.114,.244,tin)
         }
      })
   }
}
function plaque(k,b){
   const {T}=k
   const cache=k.shared.smithEntry||={}
   if(!cache[b.id]){
      const map=k.tex(384,80,(c,w,h)=>{
         c.fillStyle='#163753';c.fillRect(0,0,w,h)
         c.strokeStyle='#f0dbaf';c.lineWidth=1.83;c.strokeRect(4.5,4.5,w-9,h-9)
         c.fillStyle='#eee7d8';c.textAlign='center';c.textBaseline='middle'
         c.font='bold 29px Arial';c.fillText(b.number+' '+b.name,w*.5,29,w-34)
         c.font='bold 15px Georgia';c.fillStyle='#e8c898'
         c.fillText('GOV. ALFRED E. SMITH HOUSES',w*.5,57)
      })
      cache[b.id]=new T.MeshStandardMaterial({map,roughness:.697})
   }
   return cache[b.id]
}
function entry(k,m,b,lod){
   if(lod>1)return
   const {group:G,rod:R,plane:P,box:B}=k,{door:f}=b
   G(f.x,b.base,f.z,f.a,()=>{
      const frame=0x71736a,glass=0x263942
      B(0,1.228,.061,4.539,2.639,.163,b.tile)
      B(0,1.133,.14,3.267,2.376,.081,dark)
      B(0,2.594,.834,5.147,.124,1.732,sill)
      B(0,2.657,1.671,5.177,.249,.112,b.tile)
      if(lod)return
      B(0,2.535,.771,4.798,.037,1.536,0xc5c2b9)
      P(0,2.447,.191,2.26,.442,plaque(k,b))
      for(const s of both){
         for(let j=0;j<3;j++)B(s*(1.781+j*.177),1.197,.145,.16,2.518,.045,0x7a8480)
         B(s*1.511,2.491,1.049,.627,.054,.337,white)
         B(s*2.482,2.649,.822,.094,.217,1.719,b.tile)
         R(s*1.856,2.989,.026,s*1.856,2.71,1.563,.021,tin)
         const x=s*.497
         B(x,1.104,.181,.963,2.167,.057,frame)
         P(x,1.207,.213,.846,1.894,glass)
         for(let l=0;l<4;l++)B(x,.472+l*.451,.223,.857,.023,.011,rail)
         B(x,1.107,.221,.032,1.924,.022,tin)
         B(x,.184,.222,.874,.275,.032,tin)
         R(s*.132,.877,.293,s*.132,1.381,.293,.019,cap)
         for(let yy of [.919,1.341])R(s*.132,yy,.216,s*.132,yy,.29,.016,cap,6)
         B(s*1.308,1.321,.191,.539,1.622,.026,glass)
         for(let l=0;l<4;l++)B(s*1.308,.606+l*.469,.218,.533,.031,.024,rail)
         B(s*1.309,.247,.196,.556,.447,.028,rust)
         B(s*1.597,1.094,.193,.044,2.198,.081,frame)
      }
      B(1.895,1.303,.174,.288,.529,.067,tin)
      B(1.895,1.419,.213,.217,.179,.02,dark)
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)P(1.823+i*.072,1.296-j*.058,.212,.056,.039,cap)
      R(-2.149,.698,.127,-2.149,.698,.302,.091,0x914133)
      R(-2.149,.698,.309,-2.149,.698,.372,.072,0x35577a)
   })
}
function build(k,rows,lod,world){
   const stage=k.phases||((...steps)=>steps.forEach(s=>s()))
   stage(function smithHousing(){
      const m=lod<2?materials(k,stage):k.shared.smithDistance||=({
         rect:new k.T.PlaneGeometry(),pose:new k.T.Matrix4(),far:farAtlas(k)
      })
      for(const row of rows){
         const b=frame(k,row,world)
         elevations(k,m,b,lod,stage)
         stage(function smithRoof(){roof(k,m,b,lod)},function smithThreshold(){entry(k,m,b,lod)})
      }
   })
}
window.SmithHouses={owns,frame,rhythm,build}
})()
