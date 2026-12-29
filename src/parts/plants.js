;window.parts.plants=function plants(k){
 const it=window.parts.plants.steps(k)
 while(!it.next().done){}
}
window.parts.plants.steps=function* plantStreet(k){
 // Advance only between complete primitives or image scanlines, retaining
 // each canvas until its original deterministic random sequence finishes.
 function* paint(w,h,draw){
   let task
   const texture=k.tex(w,h,ctx=>{task=draw(ctx,w,h)})
   yield* task
   return texture
 }
 const eco=!!k.eco,small=[]
 const T=k.T, r=k.rng(271576), tau=2*Math.PI, {cos,sin}=Math
 const foliage=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.86})
 const pick=a=>a[Math.floor(r()*a.length)]
 const colors=a=>a.map(c=>new T.Color(c))
 const bay=colors([0x476231,0x344d2c,0x587338,0x486338,0x759244,0x354924,0x899e46])
 const olive=colors([0x768352,0x586433,0x60794c,0x889c67,0x838945])
 const dry=colors([0x9f7d42,0xcfa15a,0x735a35,0xbc8646,0x746c39,0x916031])
 const bark=k.mat(0x534334),earth=k.mat(0x2d241d),rim=k.mat(0x242823,.6,.45)
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const polar=(p,a,d,h)=>V(p.x+d*cos(a),p.y+h,p.z+d*sin(a))
 const branch=(p,q,radius)=>k.rod(p.x,p.y,p.z,q.x,q.y,q.z,radius,bark,6)
 const P=[],C=[]
 function put(p,c,s){P.push(p.x,p.y,p.z);C.push(s*c.r,s*c.g,s*c.b)}
 function bake(name,shadows=true){
   if(!P.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,foliage)
   m.name=name;m.castShadow=shadows;m.receiveShadow=true
   small.push([m,shadows?117:48]);(k.district||k.scene).add(m);P.length=C.length=0
 }
 // A folded lamina with a shadowed midrib and paler tips.
 function leaf(p,a,l,w,h,c,s){
   const tip=polar(p,a,l,h),m=polar(p,a,l*.47,h*.53+l*.057)
   const left=polar(m,a+1.571,w,l*.059),right=polar(m,a-1.571,w,l*.078)
   for(const side of [left,right]){
     put(p,c,.53*s);put(side,c,s);put(m,c,.76*s)
     put(m,c,.76*s);put(side,c,s);put(tip,c,1.23*s)
   }
 }
 const ao=k.tex(128,128,ctx=>{
   const g=ctx.createRadialGradient(64,64,1,64,64,64)
   for(const [t,a] of [[0,1],[.33,.78],[.55,.39],[.81,.09],[1,0]])g.addColorStop(t,'rgba(20,15,12,'+a+')')
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 const shadow=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity:.82})
 // Mineral blooms along the base, dry cast rings, rain streaks and chips.
 // UV v follows the lathe profile rather than the absolute vessel height.
 yield
 const patina=yield* paint(512,128,function*(ctx,w,h){
   const rand=k.rng(2034),a=ctx.createImageData(w,h),f=a.data
   const streak=Array.from({length:w},()=>rand()**5)
   const rings=Array.from({length:h},()=>rand()**2)
   for(let j=0;j<h;j++){
     if(!(j%12))yield
     const v=j/h
     for(let i=0;i<w;i++){
       const u=i*tau/w,offset=4*(j*w+i)
       const edge=.79+.016*sin(11*u)+.007*sin(33*u)
       const chalk=23*Math.exp(-Math.abs(v-edge)*48)
       const drip=streak[i]+streak[(i+1)%w]*.4
       const pit=rand()<.01?rand()*74:0
       const pigment=229+chalk-pit+24*(rand()-.5)-11*rings[j]-14*drip+8*cos(u*4+v*10)
       const value=pigment*(.65+.35*Math.min(1,4-4*v))
       f[offset]=value;f[offset+1]=value;f[offset+2]=value*.99;f[offset+3]=255
     }
   }
   ctx.putImageData(a,0,0)
 })
 const clay=new T.MeshStandardMaterial({color:0xac684b,map:patina,bumpMap:patina,bumpScale:.0014,roughness:.89})
 const zinc=new T.MeshStandardMaterial({color:0x444743,map:patina,bumpMap:patina,bumpScale:.0009,roughness:.6,metalness:.14})
 function contact(x,z,size){
   const m=new T.Mesh(new T.PlaneGeometry(size,size),shadow)
   m.rotation.x=-Math.PI/2;m.position.set(x,.005,z);m.name='Planter contact';small.push([m,35]);(k.district||k.scene).add(m)
 }
 function vessel(x,z,h,w,ceramic,fluted=false){
   const profile=[[.72,0],[.72,.05],[.8,.06],[.8,.09],[.98,.88],[1,.89],[1,.975],[.97,1],[.89,1],[.885,.88]]
   const g=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(w*u,v*h)),fluted?48:28)
   if(fluted){
     const p=g.attributes.position
     for(let i=0;i<=48;i++)for(const j of [3,4]){
       const n=i*profile.length+j,relief=.961+.037*cos(i*tau/4)
       p.setX(n,p.getX(n)*relief);p.setZ(n,p.getZ(n)*relief)
     }
     g.computeVertexNormals()
   }
   g.translate(x,0,z)
   const m=ceramic?clay:zinc
   k.add(g,m)
   k.rod(x,h*.855,z,x,h*.93,z,w*.89,earth,24)
   k.rod(x,h*.857,z,x,h*.875,z,w*.987,ceramic?k.mat(0x864530):rim,28)
   contact(x,z,w*4)
   k.block(x,z,fluted?w:w*.88)
   return V(x,h*.93,z)
 }
 function bayTree(x,z,scale,terra,p=vessel(x,z,.53*scale,.274*scale,terra)){
   const fork=polar(p,tau*r(),.029,.48*scale)
   branch(p,fork,.022*scale)
   const radius=.34*scale
   const stems=eco?9:14
   for(let i=0;i<stems;i++){
     const a=i*2.4,stem=polar(fork,a,radius*(.19+.39*r()),(.17+.3*i/stems)*scale)
     branch(fork,stem,.012*scale)
     for(let j=0;j<5;j++){
       const angle=a+(r()-.5)*1.4,t=2*r()-1
       const q=polar(fork,angle,radius*Math.sqrt(1-t*t)*(.76+.25*r()),radius*(1.11+t*.96))
       branch(stem,q,.0035*scale)
       for(let l=0;l<(eco?8:13);l++){
         const f=.48+r()*.52,m=stem.clone().lerp(q,f)
         const s=(.83+t*.32)*(.34+.76*f)
         leaf(m,angle+4*r()-2,(.055+.048*r())*scale,.016+.012*r(),(.09*r()-.04)*scale,pick(terra?olive:bay),s)
       }
     }
   }
   grass(p,.17,scale*.14,68)
 }
 // Narrow, arching sedge blades set below the standards and in two urns.
 function grass(p,spread,height,n,noise=r,arch=.74){
   if(eco)n=Math.ceil(n*.43)
   for(let i=0;i<n;i++){
     const a=noise()*tau,c=olive[Math.floor(noise()*olive.length)],j=noise(),s=.6+.55*noise()
     const start=polar(p,a,j*spread,0),h=height*(1.45-.59*j)*(.6+noise()*.53)
     let prev=start,side=polar(start,a+1.57,.011,0)
     for(let t=.25;t<=1;t+=.25){
       const end=polar(start,a,h*(.2*t+arch*t*t*j),h*(t-.77*j*t*t*t))
       const wing=polar(end,a+1.57,.013*(1-t*t),0)
       put(prev,c,s*t*.59);put(side,c,s*t*.69);put(end,c,s*t)
       if(t<1){put(side,c,s*t*.69);put(wing,c,s*t);put(end,c,s*t)}
       prev=end;side=wing
     }
   }
 }
 const front=n=>k.buildings.find(b=>+b.num===n&&Math.abs(Math.abs(b.x)-7.7)<.4)
 for(const [n,d,scale,terra] of [[58,-1,.95,true],[65,1,1.07,false],[65,-1,1.04,false],[72,1,.96,false],[72,-1,.97,false],[80,1,.93,true],[69,-1,.94,true],[42,1,.92,false],[47,-1,1.03,true],[52,1,.88,true],[93,-1,.87,true],[100,-1,.96,false],[104,1,.98,false],[113,1,1.03,true]]){
   yield
   const b=front(n);if(!b)continue
   const z=b.z+d*(b.w*.5-.73),x=b.side*6.94
   if(k.blocks.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<.49+R))continue
   if([69,80,52,93,113].includes(n))grass(vessel(x,z,.47,.276,terra),.18,.52,284)
   else bayTree(x,z,scale,terra)
   bake('Greene '+n+' · storefront planter')
 }
 // A narrow zinc pot in the joint between 68 and 70. The tall grass
 // turns inward before it can touch the ironwork or pedestrian route.
 // Its own sequence keeps the other beds and street trees unchanged.
 const sx=7.22,sz=-76.5
 if(!k.blocks.some(([X,Z,R])=>Math.hypot(sx-X,sz-Z)<.293+R)){
   yield
   const seed=k.rng(6870),soil=vessel(sx,sz,.641,.218,false,true)
   grass(soil,.102,.627,217,seed,.193)
   for(let i=0;i<(eco?6:13);i++){
     const a=i*2.399+seed()*.413,c=olive[(i+2)%olive.length]
     const root=polar(soil,a,.028+.05*seed(),0)
     const tip=polar(root,a,.072+.072*seed(),.721+.31*seed())
     const rib=polar(root,a+1.571,.006,0)
     put(root,c,.47);put(rib,c,.66);put(tip,c,1.33)
     const tuft=dry[(i+1)%dry.length]
     for(let j=0;j<4;j++)leaf(tip,a+j*1.57,.023+.018*seed(),.009,.058+.061*seed(),tuft,.93+.39*seed())
   }
   bake('Greene 68–70 · feather reed grass')
 }
 // Curb planters in the Greene Street LPC site study. Leave gaps around
 // parking signs and bike racks if a different fixture set is enabled.
 for(const [num,x,z] of [[95,-5.1,-210.25],[114,5.28,-278.375],[114,5.28,-283.475]]){
   yield
   if(k.blocks.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<.56+R))continue
   k.block(x,z,.425)
   k.box(x,.05,z,.645,.1,.645,0x191919)
   k.box(x,.356,z,.739,.56,.739,0x282827)
   k.box(x,.64,z,.715,.017,.715,earth)
   for(const side of [-1,1]){
     k.box(x+side*.361,.646,z,.026,.05,.75,0x363633)
     k.box(x,.646,z+side*.361,.715,.05,.026,0x363633)
   }
   const soil=V(x,.65,z)
   contact(x,z,1.51)
   bayTree(x,z,num===95?1.1:1.17,false,soil)
   grass(soil,.315,.25,102)
   bake('Greene '+num+' · curb planter')
 }
 // Parks street-tree inventory. See research/plants.md for source,
 // projection and conventions. Negative DBH denotes a recorded stump.
 const rows=[
[150051,"P-",-111.8,13,"Zelkova"],
  [4633169,"P-",-105.73,13,"Prunus"],
  [2126057,"P-",-94.81,7,"Ginkgo"],
  [2128238,"P-",13.04,6,"Ginkgo"],
  [2128239,"P-",25.84,-9,"Pyrus"],
  [15200201,"P+",-135.92,3,"Amelanchier"],
  [15200205,"P+",-127.66,3,"Cercis"],
  [15200203,"P+",-143.72,3,"Amelanchier"],
  [15200204,"P+",-139.3,3,"Amelanchier"],
  [15200200,"P+",-131.95,3,"Cercis"],
  [15200202,"P+",-124.9,3,"Cercis"],
  [1387274,"P+",-85.89,6,"Pyrus"],
  [1387276,"P+",-107.51,6,"Zelkova"],
  [15884759,"P+",-98.12,2,"Celtis"],
  [2128240,"P+",17.59,10,"Quercus"],
  [2133333,"B+",-300.14,12,"Gleditsia"],
  [2128471,"W-",-299.65,12,"Zelkova"],
  [2128241,"G-",-294.98,11,"Ulmus"],
  [2128470,"W-",-292.34,10,"Eucommia"],
  [2133332,"B+",-291.24,8,"Gleditsia"],
  [2128469,"W-",-284.72,8,"Eucommia"],
  [2133331,"B+",-283.5,12,"Ginkgo"],
  [2133330,"B+",-276.24,-11,"Styphnolobium"],
  [10236666,"W+",-264.69,4,"Carpinus"],
  [10407731,"W+",-258.97,3,"Metasequoia"],
  [10234562,"W+",-253.38,3,"Carpinus"],
  [2133329,"B+",-241.37,4,"Quercus"],
  [2133328,"B+",-229.97,12,"Gleditsia"],
  [2133327,"B+",-211.44,12,"Gleditsia"],
  [2128468,"W-",-192.05,7,"Ginkgo"],
  [2128228,"M-",-175.4,9,"Quercus"],
  [2128467,"W-",-172.54,9,"Gleditsia"],
  [2128466,"W-",-165.22,11,"Gleditsia"],
  [2146807,"S-",63.08,8,"Ginkgo"],
  [2133402,"S+",-89.22,12,"Ginkgo"],
  [2133388,"S+",30.31,8,"Ginkgo"],
  [2133403,"S+",-96.17,8,"Ginkgo"],
  [2133404,"S+",-113.9,15,"Zelkova"],
  [2133405,"S+",-133.17,6,"Ginkgo"],
  [2133326,"B+",-124.48,5,"Prunus"],
  [2133325,"B+",-115.89,7,"Quercus"],
  [5784943,"B+",-109.79,7,"Styphnolobium"],
  [13377129,"W-",-104.58,3,"Zelkova"],
  [15972153,"W-",-96.96,3,"Ulmus"],
  [16383077,"B+",-89.06,3,"Ulmus"],
  [2133411,"W-",-86.59,8,"Gleditsia"],
  [2133410,"W-",-76.66,10,"Gleditsia"],
  [2133322,"B+",-75.35,5,"Pyrus"],
  [2133409,"W-",-67.88,14,"Tilia"],
  [2133321,"B+",-67.72,7,"Acer"],
  [4804084,"B+",-61.78,3,"Acer"],
  [15971211,"W-",-60.13,3,"Celtis"],
  [4804086,"W-",-50.93,-3,"Tilia"],
  [2133407,"W-",-43.49,10,"Styphnolobium"],
  [2133319,"B+",-36.75,11,"Gleditsia"],
  [2133406,"W-",-34.77,3,"Gymnocladus"],
  [2133318,"B+",-27.97,6,"Quercus"],
  [2133317,"B+",-19.32,8,"Quercus"],
  [2133316,"B+",-6.7,6,"Prunus"],
  [4652875,"R-",126.14,7,"Quercus"],
  [2123254,"R+",94.22,4,"Tilia"],
  [2123253,"R+",97.82,4,"Tilia"],
  [2123252,"R+",102.15,4,"Tilia"],
  [2123251,"R+",107.94,7,"Ulmus"],
  [2123250,"R+",113.12,5,"Ulmus"],
  [2123249,"R+",118.3,5,"Ulmus"],
  [2123248,"R+",122.33,5,"Ulmus"],
  [2123247,"R+",127.63,5,"Tilia"],
  [2123246,"R+",132.81,5,"Tilia"],
  [2123245,"R+",138.79,5,"Tilia"],
  [4804085,"B+",24.94,17,"Gleditsia"],
  [2133401,"W-",35.36,15,"Platanus"],
  [14788295,"W+",47.04,3,"Celtis"],
  [2133400,"W-",48.16,11,"Pyrus"],
  [2132936,"B+",55.85,13,"Ginkgo"],
  [2132935,"B+",62.01,7,"Quercus"],
  [2133363,"W+",65.33,3,"Zelkova"],
  [2132934,"B+",68.84,6,"Quercus"],
  [2132933,"B+",80.79,12,"Quercus"],
  [2132931,"B+",108.59,7,"Quercus"],
  [2132930,"B+",117.37,7,"Quercus"]
 ]
 const corridors={G:[0,0],M:[0,75],W:[0,-75],B:[0,-150],P:[1,-315],S:[1,-154],R:[1,10],D:[1,135]}
 const closest=(p,roads)=>Math.min(...roads.map(v=>Math.abs(v-p)))
 const streetX=[-150,-75,0,75,160],streetZ=[-315,-154,10,135]
 const inventory=[],chunks=new Map(),lod=[]
 // Positive 2015 guard observations matched by coordinates, not by ID
 // (the current ForMS IDs differ from census IDs). Interpret missing styles.
 // The 130 Prince corner photo shows the west-side zelkova enclosed.
 const guarded=new Set([2128471,2126057,4633169,150051,1387276,1387274,15884759,2128469,2128470,2132931,2132930,2132934,2132935,2133333,2133331,2133332,13377129,15972153,2133325,2133321,15971211,5784943,2133409,2123246,2123247])
 function rail(site){
   const {x,z,sign,cross,id}=site
   const iron=id%2===0?0x343733:0x242722
   const foot=.027,high=.45
   k.group(x,0,z,cross?(sign>0?0:Math.PI):sign*Math.PI*.5,()=>{
     for(const i of [-1,1]){
       for(const j of [-1,1]){
         k.box(i*.81,.231,j*.5,.034,.46,.034,iron)
         if(!eco)k.box(i*.81,.467,j*.5,.046,.016,.046,iron)
       }
       for(const y of [high,.116])k.box(i*.81,y,0,foot,.024,1,iron)
       for(let j=-2;j<=2;j++)k.box(i*.81,.283,j*.166,.013,.33,.013,iron)
     }
     for(const y of [high,.116])k.box(0,y,.5,1.62,.024,foot,iron)
     if(!eco&&princeCorner.has(id)){
       for(let j=-2;j<=2;j++){
         const u=.321*j
         k.box(u,.283,.5,.016,.33,.016,iron)
         for(const d of [-1,1]){
           k.rod(u,.164,.5,u+.127*d,.29,.5,.009,iron,5)
           k.rod(u+.127*d,.29,.5,u,.422,.5,.009,iron,5)
         }
       }
     }else for(let j=-4;j<=4;j++)k.box(j*.162,.283,.5,.013,.33,.013,iron)
   })
   for(const d of [-.41,.41])k.block(cross?x+d:x,cross?z:z+d,.49)
 }
 const material=(spec)=>new T.MeshLambertMaterial({vertexColors:true,...spec})
 // Four leaf silhouettes (oval / fan / compound / lobed), each in four
 // distinct sprays. Draw these once, no network or on-disk texture needed.
 yield
 const atlas=yield* paint(eco?512:1024,eco?512:1024,function*(ctx){
   if(eco)ctx.scale(.5,.5)
   const random=k.rng(661)
   function petal(x,y,rad,len,width,kind,light){
     ctx.save();ctx.translate(x,y);ctx.rotate(rad)
     ctx.scale(width,len)
     const tilt=.76*sin(x*.21+y*.187+rad*.77),u=cos(rad),v=sin(rad)
     // Preserve a neutral pigment in G. R and B encode the two folded
     // halves of each leaf. Their slopes disappear into the lower mips.
     const shade=(d)=>{
       const a=(d>0?.872:1.014)*light*212
       const rise=u*d*.62+v*tilt,roll=u*tilt-v*d*.62
       return 'rgb('+[.941+.143*rise,1.027,.848+.176*roll].map(q=>Math.round(q*a)).join(',')+')'
     }
     for(const d of [1,-1]){
       ctx.beginPath();ctx.moveTo(0,0)
       if(kind===1){
         ctx.quadraticCurveTo(d*.2,-.4,d,-.72)
         ctx.quadraticCurveTo(d*.82,-1.07,d*.12,-1)
         ctx.lineTo(0,-.79)
       }else if(kind===3){
         ctx.lineTo(d*.92,-.25);ctx.lineTo(d*.62,-.37)
         ctx.lineTo(d,-.65);ctx.lineTo(d*.36,-.60);ctx.lineTo(0,-1)
       }else ctx.bezierCurveTo(d*1.18,-.18,d*.91,-.72,0,-1)
       ctx.closePath()
       ctx.fillStyle=shade(d);ctx.fill()
     }
     if(!eco&&len>13){
       ctx.strokeStyle='rgba(246,237,187,.42)'
       ctx.lineWidth=.053
       ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.041,-.78);ctx.stroke()
     }
     ctx.restore()
   }
   function line(x,y,X,Y,w){
     ctx.strokeStyle='#a37c58';ctx.lineWidth=w;ctx.beginPath()
     ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
   }
   for(let cell=0;cell<16;cell++){
     yield
     const kind=cell%4
     ctx.save();ctx.translate(256*kind,256*(cell>>2))
     ctx.beginPath();ctx.rect(3,3,250,250);ctx.clip()
     let X=128,Y=252
     for(let i=0;i<5;i++){
       const x=X,y=Y
       X+=19*(random()-.5);Y-=33+random()*10
       line(x,y,X,Y,4.13-i*.585)
       for(const dir of [-1,1]){
         const u=X+dir*(random()*48+49)*(1-.093*i),v=Y-(11+random()*44)
         line(X,Y,u,v,1.66)
         const n=kind===2?11:6
         for(let j=1;j<=n;j++){
           const t=j/n,q=X+(u-X)*t,w=Y+(v-Y)*t
           for(const d of [1,-1]){
             const len=(kind===2?15.1:22.4)*(.463+.714*random())
             const half=len*[.45,.71,.39,.58][kind]
             const angle=dir*(1.05+d*.9+(random()-.5)*.76)
             const rx=q+sin(angle)*len*.136,ry=w-cos(angle)*len*.136
             line(q,w,rx,ry,.96)
             petal(rx,ry,angle,len,half,kind,.655+.506*random())
           }
         }
       }
     }
     for(let i=0;i<8;i++)petal(X,Y,tau*i/8,20+12*random(),10,kind,.8+.31*random())
     ctx.restore()
   }
 })
 atlas.anisotropy=eco?2:4
 const season=window.CityCrownLayout?.season
 const pigments={Ginkgo:2,Gleditsia:2,Gymnocladus:2,Cercis:2,Celtis:3,Tilia:3,Ulmus:3,Quercus:4,
   Platanus:4,Metasequoia:4,Zelkova:5,Carpinus:5,Acer:5,Prunus:5,Pyrus:6,Amelanchier:6}
 const leaves=material({map:atlas,side:T.DoubleSide,alphaTest:eco?.34:.28,alphaToCoverage:!eco})
 const gust={value:0}
 const shadowLeaves=new T.MeshDepthMaterial({map:atlas,side:T.DoubleSide,alphaTest:.41,depthPacking:T.RGBADepthPacking})
 function drift(p){
   if(eco)return
   p.uniforms.sohoGust=gust
   p.uniforms.sohoWind=k.wind||{value:1}
   p.vertexShader=(season?.wind||'')+'uniform float sohoGust,sohoWind;\n'+p.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     // Flex the leaves about their own attached end. No motion at the twig.
     float tip=fract(uv.y*4.);
     float phase=dot(position,vec3(.63,.43,.27));
     float gust=sin(sohoGust*2.21-phase)*.011+${season?'forestGust(position.xz,sohoGust)*.022':'sin(sohoGust*.93-phase*.69)*.009'};
     transformed+=vec3(gust,.36*gust,.444*gust)*tip*clamp(sohoWind,0.,2.35);
   `)
 }
 shadowLeaves.onBeforeCompile=drift
 shadowLeaves.customProgramCacheKey=()=> 'SoHo canopy depth 3'+eco
 // Normals follow each spray’s volume instead of the two sides of its card.
 // A small transmitted component keeps backlit shoots from becoming black.
 leaves.onBeforeCompile=p=>{
   drift(p)
   p.uniforms.sohoAutumn=k.autumn||{value:0}
   p.uniforms.sohoSpring=k.spring||{value:0}
   p.uniforms.sohoWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
   p.uniforms.sohoSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
   const calendar='varying vec3 sohoLeaf;\n'
   p.vertexShader=calendar+p.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     sohoLeaf=vec3(mod(floor(uv.x*65535.+.5),8.),sin(dot(position,vec3(.31,.36,-.19))),position.y);
   `)
   p.fragmentShader=calendar+(season?.pigment||'')+'uniform float sohoAutumn,sohoSpring;uniform vec4 sohoWeather;uniform vec3 sohoSky;\n'+p.fragmentShader
   const light=T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
     float back=saturate(-dot(geometryNormal,directLight.direction));
     float viewSun=saturate(-dot(geometryViewDir,directLight.direction));
     float gloss=saturate(2.*dotNL*dot(geometryNormal,geometryViewDir)-dot(geometryViewDir,directLight.direction));
     gloss*=gloss;gloss*=gloss;
     vec3 irradiance=directLight.color*(vec3(.136+.746*dotNL+.118*back)+
       vec3(1.,.866,.439)*(.191*viewSun*viewSun+(.084+.115*viewSun)*back)+
       vec3(.106,.094,.127)*dotNL*gloss*gloss);
     float bead=gloss*gloss;
     reflectedLight.directDiffuse+=directLight.color*(.037*sohoWeather.x*bead*bead*dotNL);
   `)
   p.fragmentShader=p.fragmentShader.replace('#include <lights_lambert_pars_fragment>',light)
     .replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       vec2 dU=dFdx(vMapUv),dV=dFdy(vMapUv);
       vec3 P=-dFdx(vViewPosition),Q=-dFdy(vViewPosition);
       float footprint=max(dot(dU,dU),dot(dV,dV));
       float gain=1.-smoothstep(.000006,.00005,footprint);
       vec2 tint=sampledDiffuseColor.rb/max(.01,sampledDiffuseColor.g);
       vec2 slopes=clamp((tint-vec2(.829,.665))*vec2(2.97,2.84),vec2(-1.),vec2(1.));
       gain*=1.-smoothstep(.93,1.32,tint.x);
       vec3 U=P*dV.y-Q*dU.y,V=Q*dU.x-P*dV.x;
       float norm=inversesqrt(1.e-19+max(dot(U,U),dot(V,V)));
       float direction=sign(dU.x*dV.y-dU.y*dV.x);
       normal=normalize(normal+.592*gain*direction*norm*(slopes.x*U+slopes.y*V));
       diffuseColor.rb=mix(diffuseColor.rb,vec2(.829,.665)*sampledDiffuseColor.g*vColor.rb,.73*gain);
       diffuseColor.rgb*=1.+.777*(1.-diffuseColor.a);
       ${season?`
       if(sohoAutumn>.001)diffuseColor.rgb=forestColour(diffuseColor.rgb,sohoLeaf.x,
          sohoAutumn,.382*sohoLeaf.y,smoothstep(3.,12.,sohoLeaf.z)-.49);
       if(sohoSpring>.001)diffuseColor.rgb=mix(diffuseColor.rgb,
          forestSpring(diffuseColor.rgb,sohoLeaf.x,0.,.382*sohoLeaf.y,smoothstep(3.,12.,sohoLeaf.z)-.49,vec4(-1.)),sohoSpring);`:''}
       diffuseColor.rgb*=1.-.109*sohoWeather.x;
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(.219,.201,.179)*sohoSky;
     `)
   if(!eco)p.fragmentShader=p.fragmentShader.replace('#include <opaque_fragment>',`
      float cover=.338+.662*smoothstep(.249,.584,diffuseColor.a);
      #include <opaque_fragment>
      gl_FragColor.a=cover;
   `)
 }
 leaves.customProgramCacheKey=()=> 'SoHo canopy v5'+eco
 yield
 const furrows=yield* paint(256,512,function*(ctx,w,h){
   const rand=k.rng(5301),image=ctx.createImageData(w,h),pix=image.data
   const streaks=Array.from({length:w},()=>rand()**2)
   const seed=k.rng(7551),cells=Float32Array.from({length:4096},()=>seed())
   function grain(x,y,n){
     const i=x|0,j=y|0,u=x-i,v=y-j,a=(j%n)*64,b=((j+1)%n)*64
     const left=i%n,right=(i+1)%n
     return (1-v)*(cells[a+left]*(1-u)+cells[a+right]*u)+v*(cells[b+left]*(1-u)+cells[b+right]*u)
   }
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     if(i===0&&!(j%32))yield
     const t=j*tau/h,u=i*tau/w,ds=2.1*sin(2*t+u*4)+1.15*sin(t*11-u*5)+3*sin(u*6+t*4)
     const ix=Math.floor(i+ds+w),phase=cos((u+ds*.02454)*18.0)
     const crease=(.68*streaks[ix%w]+.32*streaks[(ix+1)%w])*(1+.26*cos(t*9+u*18))
     const q=181-80*crease+28*phase+44*(rand()-.5)+12*cos(u*7+t*4)+13*sin(31*u+5*t)
     const n=(j*w+i)*4
     const fine=grain(64*i/w,64*j/h,64),mid=grain(24*i/w,24*j/h,24)
     const plate=grain(8*i/w+.244*mid,8*j/h+.231*fine,8)
     pix[n]=q;pix[n+1]=q*.96;pix[n+2]=q*.91
     pix[n+3]=39+216*(.551*plate+.307*mid+.142*fine)
   }
   ctx.putImageData(image,0,0)
 })
 furrows.wrapS=furrows.wrapT=T.RepeatWrapping
 const wood=material({map:furrows})
 const scan=k.world?.motion?.t?.bark
 if(scan?.shader){
   // The integer part of 'v' tags London plane trunks. Only repeat
   // the furrow map at that offset, so fallback bark still wraps.
   wood.customProgramCacheKey=()=> 'SoHo bark relief v1'+eco
   wood.onBeforeCompile=shader=>{
     shader.uniforms.barkScan={value:scan.map}
     shader.uniforms.hasScan=scan.ready
     shader.fragmentShader='uniform bool hasScan;uniform sampler2D barkScan;\n'+
       shader.fragmentShader.replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         vec2 barkST=vMapUv;
         vec2 dx=dFdx(barkST),dy=dFdy(barkST);
         vec3 dp=-dFdx(vViewPosition),dq=-dFdy(vViewPosition);
         if(hasScan&&vViewPosition.z<${eco?'17.':'32.'}){
           float plane=step(25.,barkST.y);
           ${scan.shader}
           // Patches of cream underbark break up older grey scales,
           // most strongly on the London plane. Preserve normal relief.
           float plate=smoothstep(.535,.591,diffuseColor.a);
           float rim=plate*(1.-smoothstep(.596,.63,diffuseColor.a));
           float calico=mix(.081,.447,plane)*(.19+plate-.41*rim)*range;
           diffuseColor.rgb+=calico*vec3(.661,.624,.505)*vColor.rgb;
           diffuseColor.rgb*=1.-.117*rim*range;
         }
       `)
   }
 }
 yield
 const soilTex=yield* paint(256,256,function*(ctx,w,h){
   const rand=k.rng(772),image=ctx.createImageData(w,h),pix=image.data
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     if(i===0&&!(j%32))yield
     const a=4*(j*w+i),t=Math.hypot(i-w*.5,j-h*.5)
     const q=(92+59*rand()+62*rand()**15+16*cos(i*.21+j*.51)+29*sin(i*.121-j*.04))*Math.min(1,.48+t*.018)
     pix[a]=q;pix[a+1]=q*.9;pix[a+2]=q*.8;pix[a+3]=255
   }
   ctx.putImageData(image,0,0)
   for(let i=0;i<3400;i++){
     if(!(i%512))yield
     const q=45+122*rand()
     ctx.fillStyle='rgb('+q+','+q*.84+','+q*.67+')'
     ctx.beginPath();ctx.ellipse(w*rand(),h*rand(),1+5*rand(),.75+1.5*rand(),tau*rand(),0,tau);ctx.fill()
   }
 })
 const mulch=material({map:soilTex,bumpMap:eco?null:soilTex,bumpScale:.0083})
 const buffer=()=>({p:[],u:[],n:[],c:[],i:[]})
 function vertex(g,p,n,u,v,c,s){
   g.p.push(p.x,p.y,p.z);g.n.push(n.x,n.y,n.z);g.u.push(u,v)
   g.c.push(c.r*s,c.g*s,c.b*s)
 }
 function joinQuad(g,a,b,c,d){g.i.push(a,b,d,b,c,d)}
 function emit(data,material,name){
   if(!data.i.length)return
   const geo=new T.BufferGeometry()
   // Spend a few more vertices on folded shoots. Keep the shared
   // district buffers small with normalised pigment, normals and UVs.
   const packed=(key,array,Type,scale,n=3)=>{
     const a=new Type(array.length)
     for(let j=0;j<array.length;j++)a[j]=Math.round(array[j]*scale)
     geo.setAttribute(key,new T.BufferAttribute(a,n,true))
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   packed('normal',data.n,Int8Array,127)
   if(material===wood)geo.setAttribute('uv',new T.Float32BufferAttribute(data.u,2))
   else packed('uv',data.u,Uint16Array,65535,2)
   if(data.c.some(v=>v>1))geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   else packed('color',data.c,Uint8Array,255)
   geo.setIndex(data.i);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,material);m.name=name;m.castShadow=material!==mulch;m.receiveShadow=true
   if(material===leaves)m.customDepthMaterial=shadowLeaves
   m.matrixAutoUpdate=false;(k.district||k.scene).add(m)
   return m
 }
 const yAxis=V(0,1,0),xAxis=V(1,0,0)
 // Tubular, tapered branch runs with a fluted base. Vertex rings are shared
 // along a limb, so the silhouettes survive close inspection without seams.
 function limb(g,points,radii,c,n=5){
   let length=0,tangent
   const plane=c.r>.63,stem=points.length>6
   const repeat=stem?maxLoops(radii[2]):1
   const offset=plane?32:0
   function maxLoops(r){return Math.max(1,Math.min(3,Math.round(6.28*r/.91)))}
   for(let j=0;j<points.length;j++){
     const p=points[j],nd=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(0,j-1)]).normalize()
     if(!j)tangent=(Math.abs(nd.y)>.8?xAxis:yAxis).clone()
     else length+=p.distanceTo(points[j-1])
     tangent.addScaledVector(nd,-nd.dot(tangent)).normalize()
     const bitangent=V().crossVectors(nd,tangent)
     const start=g.p.length/3
     for(let l=0;l<=n;l++){
       const a=l*tau/n
       const normal=tangent.clone().multiplyScalar(cos(a)).addScaledVector(bitangent,sin(a))
       const flute=stem&&j<4?[1,.61,.22,.063][j]:0
       const rib=(.17*cos(a*5+.38)+.095*sin(a*3-.7))*flute
       const d=radii[j]*(1+.072*cos(a*3+j*.48)+.06*sin(a*7)+rib)
       const loc=p.clone().addScaledVector(normal,d)
       normal.y+=.17*flute+Math.max(0,rib)*.74
       normal.normalize()
       const exposure=.54+.46*Math.min(1,Math.max(0,p.y/1.26))
       vertex(g,loc,normal,l/n*repeat+.037*sin(4.61*length),offset+length/1.12+.051*cos(a),
           c,(.93+.10*cos(a*3)+.27*rib)*exposure)
       if(j&&l){const i=start+l;joinQuad(g,i-n-2,i-n-1,i,i-1)}
     }
   }
 }
 function bed(g,x,z,cross,color){
   const halfW=cross?.85:.54,halfD=cross?.54:.85
   const offset=g.p.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]])vertex(g,V(x+(2*u-1)*halfW,.009,z-(2*v-1)*halfD),yAxis,u,v,color,1)
   joinQuad(g,offset,offset+1,offset+2,offset+3)
   for(const d of [-1,1]){
     k.box(x+d*halfW,.019,z,.033,.037,halfD*2+.028,0x47413b)
     k.box(x,.019,z+d*halfD,halfW*2,.037,.033,0x49433e)
   }
 }
 // Wooster at Prince. The mature west-side zelkova spreads above
 // three storeys. Shorter upright eucommias recede down the block.
 // Keep IDs, diameters and root positions from the Parks inventory.
 const princeCorner=new Map([
   [2128471,[1.192,1.65,1.31,0xb2a94f]],
   [2128470,[1.164,1.266,1.217,0x90a75a]],
   [2128469,[1.071,1.063,1.121,0x829d55]],
   [1387274,[1.011,.786,1.04,0x899255]]
 ])
 function model(ch,t){
   const {x,z,id,dbh,genus,cross,sign}=t,random=k.rng(id)
   const base=V(x,.006,z),radius=.0127*Math.abs(dbh)
   const plane=genus==='Platanus',ginkgo=genus==='Ginkgo',pyramidal=genus==='Metasequoia'
   const fine=['Gleditsia','Styphnolobium','Gymnocladus','Metasequoia'].includes(genus)
   const leafClass=fine?2:ginkgo?1:plane||genus==='Acer'?3:0
   const pigment=pigments[genus]??1
   const c=new T.Color(plane?0xe0dbcf:ginkgo?0xd4beab:princeCorner.has(id)?0xc9b493:0xbab09e)
   const root=ch.wood
   bed(ch.soil,x,z,cross,new T.Color(0xc7b49c))
   const [extension,spanFactor,clear,tone]=princeCorner.get(id)||[1,1,1,0]
   const tall=(4.3+.47*dbh+.6*random())*extension,begin=(2.26+.27*random())*clear
   const spread=spanFactor*(.54+.151*dbh)*(fine?1.17:ginkgo?.88:pyramidal?.67:1)
   // Constrain outward shoots near the sandstone and shop glass without
   // moving the tree pit or cutting a square notch into the canopy.
   const axisKey=cross?'z':'x',toward=base[axisKey]
   function prune(p){
     const excess=(p[axisKey]-toward)*sign-1.476
     if(excess>0)p[axisKey]-=sign*excess*excess/(excess+.639)
     return p
   }
   const thick=radius*1.04
   for(let l=0;l<6;l++){
     const a=l*tau/6+random()*.35
     limb(root,[polar(base,a,0,.14),polar(base,a,thick*1.5,.026),polar(base,a,.43,-.006)],[thick*.42,thick*.31,.006],c,4)
   }
   if(dbh<0){
     const y=.14+random()*.05
     limb(root,[base,polar(base,0,0,y)],[thick*1.55,thick],c,10)
     k.rod(x,y-.016,z,x,y+.008,z,thick,0x855e39,12)
     return
   }
   const crown=new T.Color(plane?0x97af62:ginkgo?0xb2c954:fine?0x95b457:genus==='Tilia'?0x799345:genus==='Pyrus'?0x658047:0x86a658)
   if(tone)crown.set(tone)
   const maturity=Math.min(1,Math.max(0,(dbh-5)/9))
   const Q=polar(base,random()*tau,.071+.143*maturity,begin),drift=(random()-.5)*.61
   const section=t=>{
     const a=polar(Q,1.6,t*drift+.11*sin(t*9),t*(tall-begin))
     a.x+=.1*sin(15*t);return a
   }
   const trunk=[base,polar(base,.0,.009,.3),Q.clone().lerp(base,.45),Q],radii=[thick*1.58,thick*1.15,radius,.9*radius]
   for(let i=1;i<=7;i++){trunk.push(section(i/7));radii.push(radius*(.95-.9*i/7))}
   limb(root,trunk,radii,c,10)
   // Branches grow toward the road and run along the sidewalk. Shorten the
   // wall-facing tips, and lift the sprays above pedestrians at the base.
   const tiltHeight=.63+Math.min(dbh*.029,.43)
   function spray(p,d,l,repeat){
     const normal=p.clone().sub(base);normal.y=(p.y-begin)/(tall-begin)*1.4+.23
     normal.normalize()
     const shade=(.715+.419*random()+normal.y*.146)*(.748+.157*normal.y+.212*Math.min(1,p.distanceTo(Q)/spread))
     const roll=random()*tau
     for(let h=0;h<repeat;h++){
       const target=ch.crown,index=target.p.length/3
       const a=roll+h*2.35,angle=d+(random()-.5)*1.27
       const axis=V(cos(angle),random()*1.58-(ginkgo?.486:fine?.777:.603),sin(angle)).normalize()
       const right=V().crossVectors(axis,yAxis).normalize().applyAxisAngle(axis,a)
       const cellX=leafClass*.25,cellY=Math.floor(random()*4)*.25
       const q=(h?l*(.78+.25*random()):l)*(id===1387274?.72:id===2128471?1.119:1)
       const iColor=crown.clone().multiplyScalar(.89+.24*random())
       if(h===2&&(eco||id===1387274))continue
       const group=sin(p.x*1.17+p.y*.95+.35*p.z)+.65*cos(p.z*1.41+p.y*2.107)
       const tip=sin(a*3.49+.783*p.y)
       const warm=group*.45+.131*tip
       iColor.r*=1.+warm*.329;iColor.g*=1.+warm*.054;iColor.b*=1.-warm*.261
       if(tone&&group>.565)iColor.lerp(new T.Color(0xb57442),.507*(group-.565))
       const face=V().crossVectors(axis,right).normalize()
       const bucket=target.tiers[h]
       function bud(u,v,ridge){
         const offset=(u-.5)*q*(1.-.087*v)
         const pv=p.clone().addScaledVector(axis,v*q).addScaledVector(right,offset+.096*tip*v*q)
         pv.addScaledVector(face,ridge*q)
         pv.y-=q*v*v*(.085+.053*sin(p.x+roll))
         if(pv.y<2.32)pv.y=2.32-(2.32-pv.y)*.124
         const n=normal.clone().addScaledVector(right,offset*.987)
           .addScaledVector(axis,v*.625).addScaledVector(face,.862*ridge).normalize()
         // Three low U bits identify the surveyed genus's autumn colour.
         // The texture moves by less than 0.12 texel within its gutter.
         const leafU=(8*Math.floor((cellX+.001+u*.248)*65535/8)+pigment)/65535
         vertex(target,prune(pv),n,leafU,cellY+.001+v*.248,iColor,
           shade*(.63+.532*v+.104*tip*offset-.38*ridge))
       }
       if(!eco&&h===2){
         // Fold the closest sprays along their midrib. Each wing
         // remains attached to its bud as it curls down.
         bud(.5,0,0);bud(0,.031,.054)
         bud(0,1,.163+.081*tip);bud(.5,1,-.056)
         bud(1,1,.21-.078*tip);bud(1,.031,.039)
         for(let j=1;j<5;j++)bucket.push(index,index+j,index+j+1)
       }else{
         bud(0,0,-.061*tip);bud(1,0,.061*tip)
         bud(1,1,-.062+.137*tip);bud(0,1,.058-.076*tip)
         bucket.push(index,index+1,index+3,index+1,index+2,index+3)
       }
     }
   }
   const arms=Math.round(8+dbh*.43),offset=random()*tau
   for(let i=0;i<arms;i++){
     const a=offset+i*2.39996+.34*random(),t0=(i+.08*random())/arms
     const v=t0*7,ia=3+Math.floor(v)
     const foot=trunk[ia].clone().lerp(trunk[ia+1],v%1)
     const side=(cross?sin(a):cos(a))*sign
     const span=pyramidal?1-t0*.78:ginkgo?.79-.35*t0:Math.sqrt(1-t0)*(.88+.65*t0)
     const reach=Math.min(spread*span*(.83+random()*.34),side>.05?1.73/side:10)
     const rise=(tall-begin)*(1-t0)*(.17+random()*.31)
     const mid=prune(polar(foot,a+.36*(random()-.5),reach*.48,rise*.607))
     const tip=prune(polar(mid,a+random()*.79-.395,reach*.57,rise*.392))
     const rootR=thick*(.50-.32*t0)
     const bend=polar(foot,a+(random()-.5)*.61,reach*.206,rise*.351)
     bend.lerp(foot.clone().lerp(mid,.505),.406)
     limb(root,[foot,bend,mid,tip],[rootR,rootR*.81,rootR*.64,Math.min(.014,rootR*.47)],c,eco?4:6)
     const count=4+Math.ceil(dbh*.33)
     for(let j=0;j<count;j++){
       const q=j/count,s=j===0?bend.clone().lerp(mid,.61):mid.clone().lerp(tip,q)
       const dir=a+(j%2?-1:1)*(.72+random()*.72),D=(.29+.63*random())*tiltHeight
       const end=prune(polar(s,dir,D,(.73*random()-.19)*tiltHeight))
       end.y=Math.max(begin+.38,end.y)
       limb(root,[s,end],[.0138,.007],c,3)
       const width=tiltHeight*(.88+.21*random())
       spray(end,dir,width,3)
       if(j%2===0)spray(s,a,width,2)
     }
   }
   for(let j=0;j<6;j++)spray(section(.93+.09*random()),j*tau/6,tiltHeight,2)
 }
 function buildChunk(ch){
   const {wood:w,soil,crown}=ch
   const woodMesh=emit(w,wood,'SoHo • trunks and twigs')
   const soilMesh=emit(soil,mulch,'SoHo • tree beds')
   const levels=[]
   for(const indices of crown.tiers){
     for(let i=0;i<indices.length;i++)crown.i.push(indices[i])
     levels.push(crown.i.length)
   }
   const canopy=emit(crown,leaves,'SoHo • canopy')
   if(canopy){
     const bounds=canopy.geometry.boundingSphere
     lod.push({canopy,woodMesh,soilMesh,bounds,levels})
   }
 }
 function plant([id,lane,distance,dbh,genus]){
   const [cross,center]=corridors[lane[0]],sign=lane[1]==='-'?-1:1
   const margin=cross?(lane[0]==='R'?7.44:6.44):lane[0]==='B'?9.64:5.09
   const point=center+sign*margin
   let site=null
   const circle=Math.max(.105,.0127*Math.abs(dbh)*1.38)
   // These three serviceberries share the south curb by Prince and West
   // Broadway. The reconstructed corner extends farther east. Keep the
   // transverse pedestrian strip clear and retain the surveyed distances
   // below for inventory comparison and canopy chunk keys.
   const station=id===15200203?-137.45:id===15200201?-135.50:id===15200204?-133.49:distance
   // Preserve the longitudinal survey position where possible. Do not place
   // pits on ramps, in the road or underneath a bike rack or cabinet.
   outer:for(let j=0;j<=38;j++){
     const d=station+(j%2===0?-1:1)*Math.ceil(j/2)*.24
     if(cross?closest(d,streetX)<9.06||d< -139.92||d>149.92:streetZ.some(v=>Math.abs(d-v)<(v===10?11:10.36)))continue
     const x=cross?d:point,z=cross?point:d
     if(inventory.some(o=>Math.abs(o.x-x)<(cross?1.79:1.21)&&Math.abs(o.z-z)<(cross?1.21:1.79)))continue
     for(const [X,Z,R] of k.blocks){
       if(Math.abs(X-x)>(cross?.92:.63)+R||Math.abs(Z-z)>(cross?.63:.92)+R)continue
       continue outer
     }
     site={x,z,id,lane,genus,dbh,cross,sign,distance,offset:d-distance}
     break
   }
   if(!site)return null
   const {x,z}=site
   inventory.push(site)
   if(guarded.has(id))rail(site)
   else k.block(x,z,circle)
   const key=lane[0]+'-'+Math.floor(distance/35)
   let ch=chunks.get(key)
   if(!ch)chunks.set(key,ch={wood:buffer(),soil:buffer(),crown:{...buffer(),tiers:[[],[],[]]}})
   model(ch,site)
   return site
 }
 function commit(){
   for(const ch of chunks.values())buildChunk(ch)
   chunks.clear()
 }
 function update(time){
   if(!eco&&Number.isFinite(time))gust.value=time
   const eye=k.eye||k.camera?.position
   if(!eye)return
   for(const [o,limit] of small){
     const bounds=o.geometry.boundingSphere,center=o.material===shadow?o.position:bounds.center
     o.visible=Math.hypot(eye.x-center.x,eye.z-center.z)<limit*(eco?.5:1)+(bounds?.radius||1)
   }
   for(const row of lod){
     const {center,radius}=row.bounds
     const d=Math.hypot(eye.x-center.x,eye.z-center.z)-radius
     row.canopy.geometry.setDrawRange(0,row.levels[eco?(d<39?1:0):(d<48?2:d<117?1:0)])
     row.soilMesh.visible=d<(eco?58:105)
     row.woodMesh.visible=d<(eco?154:420)
     row.canopy.visible=d<(eco?154:420)
   }
 }
 const unavailable=[]
 for(const row of rows){
   yield
   if(!plant(row))unavailable.push(row[0])
 }
 for(const ch of chunks.values()){
   yield
   buildChunk(ch)
 }
 chunks.clear()
 yield
 k.animate(update)
 k.planting={inventory,unavailable,update,add(records){
   for(const row of records)if(!inventory.some(t=>t.id===row[0])&&!plant(row))unavailable.push(row[0])
   commit()
 }}
 // A few taller ornamental grasses just above the parapet on two lower
 // roofs. Troughs and plants on private property are illustrative.
 for(const n of [70,79]){
   const b=front(n)
   if(!b)continue
   const x=b.side*9.07,z=b.z+(n===70?.52:-.28)
   k.box(x,b.h+.38,z,.68,.70,3.3,rim)
   k.box(x,b.h+.729,z,.61,.02,3.22,earth)
   for(let i=-2;i<=2;i++){
     const p=V(x+.25*(r()-.5),b.h+.736,z+i*.59)
     grass(p,.24,1.08+r()*.52,112)
   }
   bake('Greene '+n+' · rooftop grasses')
 }
 // Individual fallen leaves, scattered by curb position. Keep the sparse
 // litter aligned with actual curb segments, never mid-intersection.
 const paper=colors([0xc7c4b7,0xc7bfa4,0x817555,0xd1c5b4])
 function windrow(cross,along,center,side,edge,nearTree=false){
   const road=r()<.62,amount=nearTree?11:1+Math.floor(r()*5)
   for(let j=0;j<amount;j++){
     const d=along+(r()-.5)*2.3,v=center+side*(road?edge-.11-.25*r():edge+.10+r()*(nearTree?1.26:.52))
     const x=cross?d:v,z=cross?v:d
     const p=V(x,road?-.137:.005,z)
     if(!nearTree&&r()<.067){
       const a=r()*tau,b=polar(p,a,.067,.004),c=polar(p,a+1.57,.038,.006)
       const d=polar(c,a,.069,.009),q=pick(paper)
       put(p,q,.84);put(c,q,1);put(b,q,1)
       put(b,q,.78);put(d,q,.84);put(c,q,.75)
     }else leaf(p,r()*tau,.032+.051*r(),.013+.019*r(),r()*.012,pick(dry),.64+.46*r())
   }
 }
 // Low ground cover in the same curbside batch as the windblown
 // leaves. A separate seed leaves the furniture and survey unchanged.
 function fillBed(t){
   const pick=k.rng(t.id^962081)
   const {x,z,cross}=t
   const point=(u,v)=>cross?V(x+u,.014,z+v):V(x+v,.014,z+u)
   const rosette=princeCorner.has(t.id)||pick()<.366
   if(rosette)for(let d of [-1,1]){
     const p=point(d*(.503+.137*pick()),.523*(pick()-.5))
     const size=.079+pick()*.085
     const count=7+Math.floor(pick()*6)
     for(let j=0;j<count;j++){
       const f=(j+1)/count,l=size*(.22+.69*f)
       leaf(p,2.39996*j+pick()*.291,l,.01+.018*pick(),size*(1.27-1.1*f),bay[j%bay.length],.751+pick()*.515)
     }
   }
   const n=4+Math.floor(11*pick())
   for(let j=0;j<n;j++){
     const u=(pick()<.5?1:-1)*(.163+.502*pick())
     const v=(pick()-.5)*.754
     const p=point(u,v)
     leaf(p,tau*pick(),.046+pick()*.05,.021+.015*pick(),pick()*.023,dry[j%dry.length],.737+.456*pick())
   }
 }
 for(const [name,[cross,center]] of Object.entries(corridors)){
   yield
   if(eco)continue
   const edge=cross?(name==='R'?6.7:5.7):name==='B'?8.9:4.35
   const stops=cross?streetX:streetZ
   for(let i=1;i<stops.length;i++){
     const a=stops[i-1]+(cross?(i===1?12.5:9):11.6),b=stops[i]-(cross?(i===stops.length-1?12.5:9):11.6)
     for(let j=a;j<b;j+=2+6*r())windrow(cross,j,center,r()<.5?-1:1,edge)
   }
   for(const t of inventory)if(t.lane[0]===name){
     windrow(cross,cross?t.x:t.z,center,t.sign,edge,true)
     fillBed(t)
   }
   bake(name+' · windblown leaves',false)
 }
}
