// Bike-share stations assembled from the same street bike templates as
// passing cyclists. Each fitted rack has +X along the rail and +Z curbside.
;(()=>{
'use strict'
const {sin,cos,min,max,abs,atan2,PI,floor,hypot}=Math
const step=.806,base=-.145
function hash(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
function index(rows){
 const grid=new Map(),list=[]
 const cell=(a,b)=>a*4096+b
 const get=(x,z)=>grid.get(cell(floor(x/64),floor(z/64)))||empty,empty=[]
 for(const [X,Z,a,n,fill,silver,kiosk] of rows){
   const x=X*.01,z=Z*.01,ry=a*.0001,c=cos(ry),s=sin(ry)
   const L=(n+kiosk+1)*step*.5,first=-L+(.98+kiosk)*step
   const seed=hash(X^Math.imul(Z,37349))
   const slots=Array.from({length:n},(_,i)=>({u:first+i*step,i,score:hash(seed+i*37),bike:0}))
   const order=slots.slice().sort((a,b)=>a.score-b.score)
   for(let j=0;j<fill;j++)order[j].bike=(hash(order[j].score)%15<silver?2:1)
   const p={x,z,c,s,ry,L,first,n,kiosk,seed,slots,fill,level:base,point(u,v){return [x+c*u+s*v,z-s*u+c*v]}}
   list.push(p)
   const r=L+9
   for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++)
   for(let j=floor((z-r)/64);j<=floor((z+r)/64);j++){
     const key=cell(i,j)
     let nearby=grid.get(key)
     if(!nearby)grid.set(key,nearby=[])
     nearby.push(p)
   }
 }
 function conflict(q){
   const A=q.len*.5+.3,B=q.width*.5+.28
   for(let r of get(q.x,q.z)){
     const x=q.x-r.x,z=q.z-r.z,c=abs(q.dx*r.c-q.dz*r.s),s=abs(q.dx*r.s+q.dz*r.c)
     if(abs(r.c*x-r.s*z)>r.L+c*A+s*B||abs(r.s*x+r.c*z)>1+s*A+c*B)continue
     if(abs(q.dx*x+q.dz*z)<A+r.L*c+s&&abs(q.dx*z-q.dz*x)<B+r.L*s+c)return true
   }
   return false
 }
 // The rail and kiosk are always solid. Walkers can step into the
 // unoccupied part of an empty bay. No full-station invisible wall.
 function test(x,z,r,resolve){
   let hit=false
   for(const p of get(x,z)){
     const a=x-p.x,b=z-p.z
     let u=p.c*a-p.s*b,v=p.s*a+p.c*b
     if(abs(u)>p.L+r||abs(v)>1+r)continue
     function stop(X,Z,A,B){
       const du=u-X,dv=v-Z,wu=A+r-abs(du),wv=B+r-abs(dv)
       if(wu<=0||wv<=0)return
       hit=true
       if(!resolve)return
       if(wu<wv)u=X+(du<0?-A-r:A+r)
       else v=Z+(dv<0?-B-r:B+r)
     }
     if(p.kiosk)stop(-p.L+.763,-.416,.537,.201)
     stop(p.kiosk?.63:.175,-.637,p.L-(p.kiosk?.83:.44),.196)
     for(const side of [-1,1])stop(side*(p.L-.143),-.074,.118,.811)
     // Consider a contiguous group as one row to avoid a sticky corner
     // where two adjoining handlebars overlap the player's radius.
     if(v>=-.64-r)for(let j=0;j<p.n;){
       const t=p.slots[j++]
       if(!t.bike)continue
       while(j<p.n&&p.slots[j].bike)j++
       const left=!p.kiosk&&t.i===0?-p.L:t.u-.292
       const right=j===p.n?p.L:p.slots[j-1].u+.292
       stop((left+right)*.5,.203,(right-left)*.5,.66)
     }
     if(resolve&&hit){x=p.x+p.c*u+p.s*v;z=p.z-p.s*u+p.c*v}
   }
   return resolve?[x,z]:hit
 }
 // Vehicle and boarding clearances use the actual upright parts of a
 // station. Low steel channels are traversable, including an empty bay
 // in front of a lock. Keep each cycle tied to its live checkout slot.
 const solid=new WeakMap(),noBoxes=Object.freeze([])
 let query=0
 function station(p){
   let cache=solid.get(p)
   if(cache)return cache
   const parts=[]
   function put(u,v,len,width,part,slot=-1){
     parts.push({x:p.x+p.c*u+p.s*v,z:p.z-p.s*u+p.c*v,dx:p.c,dz:-p.s,
       len,width,level:p.level,part,slot})
   }
   if(p.kiosk)put(-p.L+.763,-.416,1.017,.36,'kiosk')
   for(const side of [-1,1])for(const end of [-1,1])put(side*(p.L-.143),-.074+end*.531,.14,.14,'bollard')
   for(const t of p.slots){
     put(t.u+.103,-.647,.247,.293,'lock')
     put(t.u,.155,.564,1.417,'bike',t.i)
   }
   cache={parts,seen:0}
   solid.set(p,cache)
   return cache
 }
 function boxes(x,z,r=18){
   if(!Number.isFinite(x+z+r)||r<0)return noBoxes
   const d=max(0,r-8),token=++query
   let found=null
   for(let i=floor((x-d)/64);i<=floor((x+d)/64);i++)
   for(let j=floor((z-d)/64);j<=floor((z+d)/64);j++){
     const candidates=grid.get(cell(i,j))
     if(!candidates)continue
     for(const p of candidates){
       const dx=x-p.x,dz=z-p.z
       if(abs(dx*p.c-dz*p.s)>p.L+r||abs(dx*p.s+dz*p.c)>1+r)continue
       const set=station(p)
       if(set.seen===token)continue
       set.seen=token
       for(const box of set.parts){
         if(box.slot>=0&&!p.slots[box.slot].bike)continue
         const a=x-box.x,b=z-box.z
         const u=max(0,abs(a*p.c-b*p.s)-box.len*.5),v=max(0,abs(a*p.s+b*p.c)-box.width*.5)
         if(u*u+v*v<=r*r)(found??=[]).push(box)
       }
     }
   }
   return found||noBoxes
 }
 return {list,nearby:get,conflict,boxes,blocked:(x,z,r=.18)=>test(x,z,r,false),collide:(x,z,r=.19)=>test(x,z,r,true)}
}
const black=0x202328,dark=0x32393e,rubber=0x17191b,steel=0x7f8689,light=0xbac1c0,ivory=0xe6e5de,
      brass=0xb09a61,yellow=0xf2c639,blue=0x087866,metal=0x595e63
function fixture(T,kind){
 const vertices=[],normals=[],colors=[],ids=[],color=new T.Color(),m=new T.Matrix4()
 const box=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,8)
 function put(g,x,y,z,w,h,d,col,ang=0,rot=0){
   const at=vertices.length/3
   const {position:p,normal:n}=g.attributes,v=new T.Vector3(),u=new T.Vector3()
   m.makeRotationFromEuler(new T.Euler(ang,rot,0,'YXZ'))
   color.setHex(col)
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i)
     v.set(v.x*w,v.y*h,v.z*d).applyMatrix4(m)
     u.fromBufferAttribute(n,i).applyMatrix4(m)
     vertices.push(v.x+x,v.y+y,v.z+z);normals.push(u.x,u.y,u.z)
     const light=.92+.08*u.y+.105*p.getY(i)-.19*max(0,1-(v.y+y)*4)
     colors.push(color.r*light,color.g*light,color.b*light)
   }
   for(let i of g.index.array)ids.push(i+at)
 }
 const B=(...args)=>put(box,...args)
 const C=(x,y,z,d,h,col)=>put(pole,x,y,z,d,h,d,col)
 if(kind==='lock'||kind==='simple'){
   B(0,.022,-.571,.804,.054,.669,metal)
   B(0,.061,-.713,.804,.032,.29,steel)
   B(.122,.419,-.652,.147,.735,.209,dark,-.071)
   B(.115,.716,-.648,.162,.24,.258,steel)
   B(.115,.848,-.649,.169,.084,.23,black,-.124)
   B(.116,.804,-.51,.14,.064,.024,black)
   B(.119,.809,-.494,.059,.021,.008,ivory)
   B(.039,.614,-.615,.091,.138,.191,rubber)
   if(kind==='lock'){
     for(const s of [-1,1]){
       B(.055*s,.095,-.54,.025,.047,.431,steel)
       B(.054*s,.127,-.402,.018,.11,.154,metal)
       B(.052*s,.623,-.561,.024,.105,.158,black)
       B(.096*s,.638,-.588,.014,.12,.063,light)
       B(.053*s,.681,-.639,.019,.042,.165,steel,-.12)
       B(.116+s*.066,.856,-.642,.012,.015,.199,rubber,-.123)
       B(.116+s*.055,.831,-.502,.018,.016,.017,s>0?0x69cc86:0xd55b4b)
       for(let t of [-1,1])C(.286*s,.055,-.555+t*.203,.027,.013,light)
     }
     B(.125,.372,-.551,.122,.436,.024,steel,-.071)
     B(.125,.431,-.535,.079,.241,.009,blue,-.071)
     B(.125,.373,-.524,.057,.052,.011,ivory,-.071)
     B(.125,.373,-.516,.041,.037,.009,black,-.071)
     B(.112,.896,-.634,.081,.014,.054,black,-.124)
     for(let j=0;j<3;j++)B(.125,.501-j*.043,-.523,.048,.009,.009,ivory,-.071)
     B(.213,.713,-.632,.018,.203,.186,metal)
     B(.225,.73,-.615,.009,.104,.133,black)
     B(.224,.631,-.608,.01,.035,.088,light)
     B(.112,.895,-.65,.135,.012,.187,dark,-.124)
     B(.11,.904,-.661,.074,.012,.128,black,-.124)
     B(.131,.765,-.509,.082,.018,.014,black)
     B(.131,.746,-.509,.063,.006,.012,ivory)
   }
 }else if(kind==='end'){
   B(0,.055,0,.219,.127,1.632,metal)
   for(let s of [-1,1]){
     B(0,.127,s*.539,.233,.048,.222,black)
     C(0,.17,s*.531,.142,.083,rubber)
     C(0,.554,s*.531,.092,.743,ivory)
     C(0,.748,s*.531,.096,.062,metal)
     C(0,.832,s*.531,.096,.059,black)
     C(0,.89,s*.531,.096,.041,yellow)
   }
 }else if(kind==='terminal'){
   // The street face carries an overview map too. Both faces sit in
   // shadowed recesses, a physical card reader and payment bezel in front.
   B(0,.039,0,1.14,.087,.484,metal)
   B(0,.139,0,.973,.137,.298,black)
   B(0,1.128,0,.98,1.867,.221,dark)
   B(0,2.07,0,1.017,.098,.246,black)
   for(let s of [-1,1]){
     B(s*.476,1.131,0,.043,1.914,.246,metal)
     B(0,1.168,.114*s,.894,1.713,.021,black)
     B(0,.214,.116*s,.955,.032,.017,metal)
     B(-s*.324,.955,.146*s,.166,.973,.049,dark)
     B(-s*.329,1.26,s*.177,.168,.21,.061,black)
     B(-s*.329,1.261,s*.212,.129,.153,.015,0x34576f)
     B(-s*.329,1.26,s*.223,.092,.035,.013,0x92cae2)
     B(-s*.329,1.405,s*.203,.197,.047,.127,dark,.097*s)
     B(-s*.329,1.021,s*.176,.116,.066,.052,rubber)
     B(-s*.329,1.027,s*.206,.092,.01,.019,light)
     B(-s*.329,.795,s*.17,.138,.127,.041,metal)
     for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
       B(-s*.329+.033*i,.795+j*.033,.196*s,.023,.024,.016,black)
     B(-s*.329,.599,s*.187,.121,.054,.043,rubber)
     B(-s*.329,.58,s*.199,.11,.016,.035,light)
     for(let j=0;j<5;j++)B(-s*.329,1.913-j*.032,s*.128,.149-(j%2)*.039,.012,.011,light)
     B(-s*.329,1.637,.129*s,.165,.173,.015,blue)
     B(-s*.329,1.631,.141*s,.142,.018,.012,ivory)
     B(s*.451,1.11,0,.037,1.85,.272,black)
   }
   C(0,2.411,0,.078,.64,metal)
   B(0,2.685,0,.223,.103,.242,black)
   B(0,2.783,0,1.04,.068,.799,light,.368)
   B(0,2.826,.017,.996,.031,.751,0x192a3a,.368)
   for(let i=-4;i<=4;i++)B(i*.11,2.842,.025,.005,.006,.731,steel,.368)
   for(let i=-3;i<=3;i++)B(0,2.842-.038*i,.025+.098*i,.988,.005,.005,steel,.368)
 }
 const g=new T.BufferGeometry()
 for(const [name,rows] of [['position',vertices],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(rows,3))
 g.setIndex(ids);box.dispose();pole.dispose()
 return g
}

function streetGuide(k,list){
 const T=k.T,map=k.tex(320,800,()=>{})
 const sheet=new T.PlaneGeometry(.628,1.617)
 const mat=new T.MeshBasicMaterial({map,color:0xf3f7fc,toneMapped:false})
 const pair=[new T.Mesh(sheet,mat),new T.Mesh(sheet,mat)]
 for(let m of pair){m.name='Cycleway locality map';m.visible=false;k.scene.add(m)}
 let station=null,remaining=0
 return p=>{
   if(!p){for(let m of pair)m.visible=false;station=null;return}
   if(station===p&&remaining--<=0)return
   if(station!==p)remaining=1
   station=p
   const [x,z]=p.point(-p.L+.763,-.416),y=k.height(x,z)+p.level+1.165
   for(let i=0;i<2;i++){
     const m=pair[i],s=i===0?1:-1
     m.visible=true;m.rotation.y=p.ry+i*PI
     m.position.set(x+s*(.115*p.c+.134*p.s),y,z+s*(.134*p.c-.115*p.s))
   }
   // Derive street lines and type from the same nearby city tiles as
   // the player. A cropped overview is illustrative, not a navigation API.
   const g=map.image.getContext('2d')
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const word=(txt,x,y,size,c,align='left')=>{
     g.font='bold '+size+'px Arial';g.fillStyle=c;g.textAlign=align
     g.fillText(txt,x,y,align==='left'?310-x:278)
   }
   const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
   rect(0,0,320,800,'#131a21')
   rect(0,82,320,45,'#06685b')
   word('BIKE SHARE',14,113,26,'#f5fbff')
   word(String(p.n)+' DOCKS',208,110,17,'#e5f5ff')
   const roads=[],names=new Map()
   for(const cell of k.world.live.values()){
     if(cell.dist>361)continue
     for(const [a,b,u,v,id] of cell.data?.r||[]){
       const X=a*.1-x,Y=b*.1-z,W=u*.1-x,H=v*.1-z
       if(min(X,W)>184||min(Y,H)>283||max(X,W)<-184||max(Y,H)<-283)continue
       const name=k.world.plan.streets[id]
       if(!name)continue
       const dx=W-X,dy=H-Y,length=hypot(dx,dy)
       const along=max(0,min(1,-(X*dx+Y*dy)/max(.001,length*length)))
       const d=hypot(X+along*dx,Y+along*dy)
       if(!names.has(name)||names.get(name)>d)names.set(name,d)
       roads.push({X,Y,W,H,name,length,dx,dy})
     }
   }
   const [a,b]=[...names.entries()].sort((x,y)=>x[1]-y[1]).map(p=>p[0])
   word(a||'MANHATTAN',13,36,24,ivoryCss)
   word(b||'NEW YORK CITY',13,67,21,'#c9d7dc')
   rect(0,127,320,508,'#bab6a7')
   g.save()
   g.beginPath();g.rect(0,127,320,508);g.clip();g.translate(160,381)
   for(let w of [16,12]){
     g.strokeStyle=w===16?'#a7a79f':'#fffdfa';g.lineWidth=w;g.lineCap='round'
     g.beginPath()
     for(const r of roads){g.moveTo(r.X,r.Y);g.lineTo(r.W,r.H)}
     g.stroke()
   }
   const labelled=new Set()
   for(const r of roads){
     if(labelled.has(r.name)||r.length<55||abs(r.X+r.W)>264||abs(r.Y+r.H)>469)continue
     g.save();g.translate((r.X+r.W)/2,(r.Y+r.H)/2)
     g.rotate(atan2(r.dy,r.dx)+(r.dx<0?PI:0))
     g.font='bold 10px Arial';g.fillStyle='#28303c';g.textAlign='center'
     g.fillText(r.name,0,3.5,r.length*.84);g.restore()
     labelled.add(r.name)
   }
   for(const q of list)if(abs(q.x-x)<163&&abs(q.z-z)<253){
     dot(q.x-x,q.z-z,6,'white');dot(q.x-x,q.z-z,4,'#0b796b')
   }
   dot(0,0,10,'white');dot(0,0,7,'#d14b21')
   g.restore()
   dot(19,657,7,'#d14b21');word('You are here',31,663,15,ivoryCss)
   dot(173,657,7,'#0b796b');word('Bike share',186,663,15,ivoryCss)
   for(let j=0;j<3;j++){
     dot(27,702+37*j,13,'#1974ad');word(String(j+1),23,708+37*j,15,ivoryCss)
     word(['Scan to unlock','Yield to pedestrians','Dock until green'][j],52,709+37*j,17,ivoryCss)
   }
   map.needsUpdate=true
 }
}
const ivoryCss='#f1f5ef'
window.CityDocks=function CityDocks(k,rows){
 if(!rows?.length||!window.CityBikes?.parked)return
 const T=k.T,eco=!!k.eco,{list,nearby,blocked,collide,conflict,boxes}=index(rows)
 const stats={stations:0,slots:0,bikes:0,near:0,calls:0,triangles:0}
 const view=eco?61:94,nearBikes=eco?4:7,close=eco?4.5:7
 const metalMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.17})
 metalMat.name='Lock posts / brushed steel'
 const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.466,metalness:.167})
 enamel.name='Docked share cycles'
 enamel.customProgramCacheKey=()=>'parkedCycles.2'
 enamel.onBeforeCompile=sh=>{
   sh.vertexShader='attribute float paint,rackPart;\n'+sh.vertexShader.replace('#include <color_vertex>',`
     // Silver commuter frames retain green lock covers and rear skirts.
     vec3 enamel=rackPart==8.?vec3(.013,.265,.196):instanceColor;
     vColor.xyz=color*mix(vec3(1.),enamel,paint);
   `).replace('#include <beginnormal_vertex>',`
     vec3 pCycle=position,objectNormal=normal;
     // Key crank orientation and saddle height to the stable dock.
     float code=fract(dot(fract(instanceMatrix[3].xz*.176),vec2(10.733,6.37)));
     if(rackPart==10.)pCycle.y+=.038*code;
     if(rackPart==11.&&instanceColor.r<.2)pCycle=vec3(0.);
     if(rackPart>=1.&&rackPart<=5.){
       float angle=(rackPart>=3.?6.283185:rackPart==1.?12.711:10.078)*code;
       float co=cos(angle),si=sin(angle);
       mat2 spin=mat2(co,si,-si,co);
       if(rackPart<=3.){
         vec2 hub=rackPart==3.?vec2(.306,-.05):vec2(.337,rackPart==1.?-.533:.533);
         pCycle.yz=hub+spin*(pCycle.yz-hub);objectNormal.yz=spin*objectNormal.yz;
         if(rackPart<3.&&pCycle.y<.027)pCycle.y=max(-.001,pCycle.y-.005*(1.-smoothstep(.005,.027,pCycle.y)));
       }else pCycle.yz+=(rackPart==4.?.163:-.163)*vec2(co-1.,si);
     }
   `).replace('#include <begin_vertex>','vec3 transformed=pCycle;')
 }
 const shades=k.tex(64,128,g=>{
   g.save();g.scale(1,2)
   const d=g.createRadialGradient(32,32,1,32,32,32)
   d.addColorStop(0,'rgba(7,7,10,.69)');d.addColorStop(.38,'rgba(7,7,10,.51)');d.addColorStop(1,'rgba(7,7,10,0)')
   g.fillStyle=d;g.fillRect(0,0,64,64);g.restore()
   // Narrow contact under the tire on bare asphalt, with a broader
   // penumbra under the occupied locking channel at the other end.
   for(const [y,w,h] of [[95,7,12],[36,17,18]]){
    g.save();g.translate(32,y);g.scale(w,h)
    const shade=g.createRadialGradient(0,0,.077,0,0,1)
    shade.addColorStop(0,'rgba(6,6,10,.94)');shade.addColorStop(1,'rgba(6,6,10,0)')
    g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
   }
 })
 const contact=new T.MeshBasicMaterial({map:shades,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-2})
 const groups=[]
 function batch(g,m,cap,label){
   const mesh=new T.InstancedMesh(g,m,cap)
   mesh.name=label;mesh.visible=false;mesh.receiveShadow=m!==contact
   mesh.castShadow=!eco&&m!==contact&&label!=='Distant docking pillars'&&label!=='Cycles at curb'
   mesh.count=0
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   if(m===enamel){mesh.setColorAt(0,new T.Color());mesh.instanceColor.setUsage(T.DynamicDrawUsage)}
   k.scene.add(mesh);groups.push(mesh);return mesh
 }
 const bright=batch(CityBikes.parked(T,true),enamel,nearBikes,'Cycles at kiosk')
 const soft=batch(CityBikes.parked(T,false),enamel,144,'Cycles at curb')
 const far=batch(CityBikes.parked(T,false,true),enamel,144,'Far cycle rack')
 far.castShadow=false
 const lock=batch(fixture(T,'lock'),metalMat,112,'Docking pillars')
 const simple=batch(fixture(T,'simple'),metalMat,260,'Distant docking pillars')
 const end=batch(fixture(T,'end'),metalMat,12,'Flex posts')
 const terminal=batch(fixture(T,'terminal'),metalMat,6,'Station directory')
 const ao=batch(new T.PlaneGeometry(.972,2.307).rotateX(-PI*.5),contact,172,'Cycle contact')
 const maps=[streetGuide(k,list),streetGuide(k,list)]
 const matrix=new T.Matrix4(),ang=new T.Euler(),color=new T.Color()
 function stamp(mesh,p,u,v,spin=0,y=0,flat=false){
   if(mesh.count>=mesh.instanceMatrix.count)return false
   const [x,z]=p.point(u,v),h=k.height(x,z)
   let a=0,b=0
   if(!flat){
     const dir=spin===0?1:-1
     const rear=k.height(x-p.s*.533*dir,z-p.c*.533*dir)
     const front=k.height(x+p.s*.533*dir,z+p.c*.533*dir)
     // Only the front tire sits on the raised channel. The rear tire
     // touches the sloped roadway. Use the two support heights even
     // across a triangle boundary in the underlying relief mesh.
     const raised=spin===PI?.068:0
     if(raised)y+=(front+rear+raised)*.5-h
     a=atan2(rear-front-raised,1.066)
     b=atan2(k.height(x+p.c*.4,z-p.s*.4)-k.height(x-p.c*.4,z+p.s*.4),.8)*dir
   }
   matrix.makeRotationFromEuler(ang.set(a,p.ry+spin,b,'YXZ'))
   matrix.setPosition(x,h+p.level+y,z)
   mesh.setMatrixAt(mesh.count++,matrix)
   return true
 }
 let cx=Infinity,cz=Infinity,cy=Infinity,next=0
 const visible=[],parked=[]
 function update(time){
   const {x,y,z}=k.eye,returning=k.bikeRide?.returning
   // Photo mode pauses the transfer clock. A mid-step return is already
   // on foot, so the riding-only photo callback will not handle it.
   if(k.photo?.active&&k.bikeRide?.changing&&!k.bikeRide.riding)k.bikeRide.outside()
   if(time<next&&time>next-1&&abs(y-cy)+abs(x-cx)+abs(z-cz)<1.022)return
   if(abs(y-cy)+abs(x-cx)+abs(z-cz)<.061&&time<next+1.91)return
   cx=x;cz=z;cy=y;next=time+.523
   for(const mesh of groups)mesh.count=0
   for(const key in stats)stats[key]=0
   visible.length=parked.length=0
   if(y-k.height(x,z)<view)for(const p of list){
     if(abs(p.x-x)>view+p.L||abs(p.z-z)>view+p.L)continue
     const u=abs((p.x-x)*p.c-(p.z-z)*p.s),v=(p.x-x)*p.s+(p.z-z)*p.c
     p.distance=hypot(max(0,u-p.L),v)
     if(p.distance>view)continue
     visible.push(p)
   }
   visible.sort((a,b)=>a.distance-b.distance)
   let guide=0
   for(let j=0;j<min(5,visible.length);j++){
     const p=visible[j]
     stats.stations++
     stamp(end,p,-p.L+.143,-.074);stamp(end,p,p.L-.143,-.074)
     if(p.kiosk){
       stamp(terminal,p,-p.L+.763,-.416,0,0,true)
       if(guide<maps.length&&p.distance<29)maps[guide++](p)
     }
     for(const t of p.slots){
       const [X,Z]=p.point(t.u,0)
       t.distance=hypot(X-x,Z-z)
       if(t.distance<(eco?12:21)&&lock.count<lock.instanceMatrix.count)stamp(lock,p,t.u,0)
       else stamp(simple,p,t.u,0)
       stats.slots++
       // Occupancy is already final. The checkout mesh alone represents
       // this frame until its front tire settles into the channel.
       if(!t.bike||t===returning)continue
       t.station=p;parked.push(t)
     }
   }
   for(;guide<maps.length;guide++)maps[guide](null)
   parked.sort((a,b)=>a.distance-b.distance)
   for(let t of parked){
     const p=t.station,g=t.distance<close&&bright.count<nearBikes?bright:t.distance<(eco?15:23)?soft:far
     if(!stamp(g,p,t.u,.026,PI,.001))continue
     const silver=t.bike===2
     color.setHex(silver?(t.score&1?0xaeb4bb:0xc6c8cc):[0x088274,0x0b7664,0x097866,0x12866f][t.score&3])
     g.setColorAt(g.count-1,color)
     if(t.distance<45)stamp(ao,p,t.u,0,0,.008)
   }
   stats.near=bright.count;stats.bikes=soft.count+bright.count+far.count
   for(let mesh of groups){
     mesh.visible=mesh.count>0
     if(!mesh.visible)continue
     mesh.computeBoundingSphere()
     mesh.instanceMatrix.needsUpdate=true
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
     stats.calls++;stats.triangles+=mesh.count*mesh.geometry.index.count/3
   }
 }
 function refresh(){next=-Infinity;cx=Infinity}
 return {list,nearby,blocked,collide,conflict,boxes,update,refresh,stats,version:1}
}
// The directory starts are tested on foot at occupied bays, facing
// the row from the sidewalk. Steering takes over once the bike is out.
window.CityBikeStarts=[
 ['bike-bryant','Bike share · Near Bryant Park','Midtown',-848.06674,-3867.58419,0.02710,-0.31000,73],
 ['bike-cpw','Bike share · Near Central Park West at 68th','Upper West Side',-1355.18417,-5646.83284,-1.54350,-0.31000,74],
 ['bike-central-loop','Central Park · West Drive','Central Park',-1204.73872,-6162.34132,2.90039,-.268,76],
 ['bike-harlem-loop','Central Park · Harlem Hill','Central Park',-1087.86305,-8912.16114,-1.82512,-.268,76],
 ['bike-museum-loop','Central Park · East Drive','Central Park',-824.07917,-6952.11406,.04542,-.268,76],
 ['bike-park','Bike share · Near Grand Central','Midtown',-131.98413,-3895.43221,-1.54320,-0.31000,73],
 ['bike-rockefeller','Bike share · Near Rockefeller Center','Midtown',-347.77478,-4615.98370,0.03090,-0.31000,73],
 ['bike-tenth','Bike share · Near Tenth Avenue','Meatpacking',-1641.48364,-1461.72417,-1.53940,-0.31000,73],
 ['bike-manhattan','Bike share · Manhattan Bridge east','Chinatown',975.73443,450.99729,2.16594,-.268,76,'streets',9.64283],
 ['bike-manhattan-return','Bike share · Manhattan Bridge west','Manhattan Bridge',2255.7843,1316.15554,-.97565,-.268,76,'streets',22.42958],
 ['bike-brooklyn','Bike share · Brooklyn Bridge east','Civic Center',387.136,1110.2356,2.3582,-.268,76,'streets',.0814],
 ['bike-brooklyn-return','Bike share · Brooklyn Bridge west','Brooklyn Bridge',2087.9194,1528.5316,-1.3317,-.268,76,'streets',18.18331],
 ['bike-hudson','Bike share · Hudson Greenway south','Meatpacking',-1679.475,-1377.094,2.734,-.268,76],
 ['bike-hudson-north','Bike share · Hudson Greenway north','Meatpacking',-1677.479,-1377.925,-.408,-.268,76],
 ['bike-chelsea','Bike share · Near West 19th','Chelsea',-1881.97477,-1840.38763,-1.91280,-0.31000,73],
 ['bike-broadway','Bike share · Broadway to Union Square','Flatiron',-330.40531,-2423.62297,2.70066,-.18,73],
 ['bike-worth','Bike share · Near Flatiron approach','Flatiron',-133.78357,-2359.02290,-1.53880,-0.31000,73],
 ['bike-flatiron','Bike share · Near Broadway','Flatiron',-257.48425,-1882.83411,-1.54410,-0.31000,73],
 ['bike-lincoln','Bike share · Near Upper Broadway','Upper West Side',-1490.72224,-5205.01647,3.17390,-0.31000,73],
 ['bike-varick','Bike share · Near Varick Street','SoHo',-440.60373,298.02122,-0.34650,-0.31000,73]
]
// Short shoulder-to-grip motion on the existing first-person mesh.
// The brake solver owns finger shape. Restore its exact previous buffer
// before every solve so repeated mount/exit cycles never drift.
function cycleReach(geo){
 const pos=geo.attributes?.position,part=geo.attributes?.rackPart?.array,p=pos?.array
 let first=0,end=0,base,save,weights,span,dirty=false
 function smooth(a,b,t){
   const f=max(0,min(1,(t-a)/(b-a)))
   return f*f*(3-2*f)
 }
 function prepare(){
   first=part.indexOf(45)
   end=part.lastIndexOf(44)+1
   for(const n of [50,52,53,54])end=max(end,part.lastIndexOf(n)+1)
   if(first<0||end<=first)return
   base=p.subarray(3*first,3*end)
   save=new Float32Array(base.length)
   span={start:3*first,count:base.length}
   weights=new Float32Array(end-first)
   for(let i=first;i<end;i++){
     const a=part[i]
     if(a!==44&&a!==45&&a!==50&&a!==52&&a!==53&&a!==54)continue
     const u=a===45?smooth(-.302,.155,p[3*i+2]):1
     weights[i-first]=p[3*i]<0?-u:u
   }
 }
 function changed(){
   // Merge finger updates already covered by the sleeve span without
   // cancelling a pending write to another part of the brake assembly.
   const ranges=pos.updateRanges
   let marked=false
   for(let i=ranges.length-1;i>=0;i--){
     const a=ranges[i].start,b=a+ranges[i].count
     if(a<=3*first&&b>=3*end)marked=true
     else if(a>=3*first&&b<=3*end)ranges.splice(i,1)
   }
   if(!marked)ranges.push(span)
   pos.needsUpdate=true
 }
 function undo(){
   if(!dirty)return
   base.set(save);dirty=false
   changed()
 }
 function reach(h,dial){
   if(!h||!part||!h.leftOpen&&!h.rightOpen)return
   if(!weights)prepare()
   if(!base)return
   save.set(base);dirty=true
   for(const side of [-1,1]){
     // Unwind the thumb before lifting vertically away from the bar.
     // Do not pull the arm back until the pads clear the brake lever.
     const open=side>0?h.leftOpen:h.rightOpen,back=side>0?h.leftBack:h.rightBack
     if(!open)continue
     const off=smooth(.79,1,open),up=smooth(.27,.82,open)
     const X=side*(.012*off+.047*back),Y=.064*up-.209*back*back,Z=-.021*off-.207*back
     for(let i=first;i<end;i++){
       const w=side*weights[i-first]
       if(!(w>0))continue
       const j=3*i,a=part[i],fold=back*4*w*(1-w)
       if(a===50||a===53||a===54){
         // The dial hands spin about their own centre in the existing
         // shader. Undo that rotation on the added displacement only.
         const t=a===53?dial.x:a===54?dial.y:dial.z,c=cos(t),s=sin(t)
         p[j]+=X*c+Z*s;p[j+2]+=Z*c-X*s
       }else{
         p[j]+=X*w+side*.048*fold;p[j+2]+=Z*w
       }
       p[j+1]+=Y*w-.057*fold
     }
   }
   changed()
 }
 return {undo,reach}
}
function firstBike(k){
 const T=k.T,geo=window.CityBikes.parked(T,true,false,true)
 const shade=new T.MeshStandardMaterial({vertexColors:true,roughness:.612,metalness:.132})
 const drive=new T.Vector4(),enamel=new T.Color(),dial=new T.Vector3(),dash=new T.Vector4()
 const pulse=new T.Vector4(0,0,0,0)
 const numbers=[63,6,91,79,102,109,125,7,127,111]
 shade.name='Bike share · rider'
 const striker={value:0}
 shade.customProgramCacheKey=()=>'cityCyclist.5'
 shade.onBeforeCompile=shader=>{
   shader.uniforms.dialTime={value:dial}
   shader.uniforms.striker=striker
   shader.uniforms.cycleDash={value:dash}
   shader.uniforms.bikeDrive={value:drive}
   shader.uniforms.pedalPosture={value:pulse}
   shader.uniforms.bikeCoat={value:enamel}
   shader.fragmentShader=`
     varying vec4 cyclingFabric;
     uniform vec4 cycleDash;
     // The readout is shaded on its own four steering vertices. Each
     // digit is a seven-bit mask. Millimetre coordinates keep the lens,
     // etched bar and inactive segments stable as the rider looks down.
     float cycleBar(vec2 p,float halfLength,float ink,float aa){
       vec2 q=abs(p);
       float edge=max(q.y,q.x+q.y*.64-halfLength);
       return 1.-smoothstep(ink-aa,ink+aa,edge);
     }
     float cycleBit(float n,float k){return mod(floor(n/k),2.);}
     float cycleDigit(vec2 uv,float mask,float aa){
       float h=cycleBar(vec2(uv.x,abs(uv.y)-12.),6.2,1.94,aa);
       h*=cycleBit(mask,uv.y>0.?1.:8.);
       float center=cycleBar(uv,5.92,1.82,aa)*cycleBit(mask,64.);
       vec2 arm=abs(uv)-vec2(7.11,6.02);
       float place=uv.x>0.?(uv.y>0.?2.:4.):(uv.y>0.?32.:16.);
       float v=cycleBar(arm.yx,4.18,1.91,aa)*cycleBit(mask,place);
       return max(h,max(center,v));
     }
     vec3 cycleReadout(vec2 uv){
       float aa=clamp(.451*max(fwidth(uv.x),fwidth(uv.y)),.23,3.2);
       bool a=uv.x<0.;
       vec2 p=uv-vec2(a?-11.:11.,2.86);
       p.x-=p.y*.055;
       float lit=cycleDigit(p,a?cycleDash.x:cycleDash.y,aa);
       float rest=cycleDigit(p,127.,aa);
       float charge=0.;
       vec2 q=uv-vec2(0.,-19.56);
       float meter=1.-smoothstep(2.65-aa,2.65+aa,abs(q.y));
       float bar=1.-smoothstep(3.42-aa,3.42+aa,abs(mod(q.x+4.45,8.9)-4.45));
       charge=meter*bar*(1.-smoothstep(20.86,22.24,abs(q.x)));
       // Three tipped strokes denote the assisted wheel.
       float icon=0.;
       if(abs(uv.x)<20.&&uv.y>18.){
         vec2 g=vec2(uv.y-23.,abs(mod(uv.x+.66*uv.y+6.12,6.12)-3.06));
         icon=cycleBar(g,1.44,.96,aa)*(1.-smoothstep(7.,10.,abs(uv.x)));
       }
       float lamp=.441+.762*cycleDash.z;
       vec3 led=vec3(.764,1.05,1.19)*lit+vec3(.101,.814,.63)*charge+vec3(.723,.863,.946)*icon;
       vec3 back=vec3(.0056,.012,.016)+vec3(.01,.019,.018)*(rest+.32+uv.y*.009)*cycleDash.z;
       return back+led*lamp*cycleDash.w;
     }
   `+shader.fragmentShader
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     if(cyclingFabric.w>.5){
       vec3 p=cyclingFabric.xyz;
       float grain=fract(sin(dot(floor(p*863.),vec3(3.124,18.647,6.779)))*1345.27);
       float knit=.029*sin(1132.*(p.x+p.z))+.032*cos(826.*(p.x-p.z));
       float clothFade=1.-smoothstep(.0016,.0043,max(fwidth(p.x),fwidth(p.z)));
       diffuseColor.rgb*=.988+clothFade*(.108*(grain-.5)+knit);
     }
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     if(cyclingFabric.w>.5)roughnessFactor=cyclingFabric.w>1.5?.87:.595;
     if(cyclingFabric.w<-.5)roughnessFactor=.292;
    `).replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     if(cyclingFabric.w>.5)metalnessFactor=.018;
     if(cyclingFabric.w<-.5)metalnessFactor=.565;
    `).replace('#include <opaque_fragment>',`
     if(cyclingFabric.w< -1.5){
        vec2 uv=vec2(.021-cyclingFabric.x,dot(cyclingFabric.yz-vec2(1.179,.351),vec2(.3681246,.9297765))-.007);
        outgoingLight=outgoingLight*.073+cycleReadout(uv*1000.);
     }
     #include <opaque_fragment>
    `)
   shader.vertexShader='varying vec4 cyclingFabric;\nuniform vec3 dialTime;\nuniform float striker;\nuniform vec4 bikeDrive,pedalPosture;\nuniform vec3 bikeCoat;\nattribute float paint,rackPart;\n'+shader.vertexShader
    .replace('#include <color_vertex>',`
     vec3 enamel=rackPart==8.?vec3(.013,.265,.196):bikeCoat;
     vColor.xyz=color*mix(vec3(1.),enamel,paint);
    `).replace('#include <beginnormal_vertex>',`
     vec3 pCycle=position,objectNormal=normal;
     float mode=mod(rackPart,32.);
     cyclingFabric=vec4(position,mode==19.?-2.:mode>=18.?-1.:rackPart>=32.?(mode==12.?1.:2.):0.);
     if(mode==23.){
       vec2 pin=vec2(-.095,.356);
       mat2 pull=mat2(cos(striker),sin(striker),-sin(striker),cos(striker));
       pCycle.xz=pin+pull*(pCycle.xz-pin);objectNormal.xz=pull*objectNormal.xz;
     }
     if(mode==18.||mode==21.||mode==22.){
       vec2 center=vec2(.244,.206);
       float turnTime=mode==21.?dialTime.x:mode==22.?dialTime.y:dialTime.z;
       mat2 sec=mat2(cos(turnTime),sin(turnTime),-sin(turnTime),cos(turnTime));
       pCycle.xz=center+sec*(pCycle.xz-center);objectNormal.xz=sec*objectNormal.xz;
     }
     if(mode==11.&&bikeCoat.r<.2)pCycle=vec3(0.);
     // Restore the slot's saddle height and rotate the drivetrain.
     if(mode==10.)pCycle.y+=.012;
     if(mode>=1.&&mode<=5.){
       float angle=mode>=3.?bikeDrive.y:bikeDrive.x;
       float co=cos(angle),si=sin(angle);
       mat2 spin=mat2(co,si,-si,co);
       if(mode<=3.){
         vec2 hub=mode==3.?vec2(.306,-.05):vec2(.337,mode==1.?-.533:.533);
         pCycle.yz=hub+spin*(pCycle.yz-hub);
         objectNormal.yz=spin*objectNormal.yz;
       }else pCycle.yz+=(mode==4.?1.:-1.)*.163*vec2(co-1.,si);
     }
     if(mode==12.||mode==13.||mode==2.||mode>=18.){
       // Share the bend with the elbow to keep the gathered sleeve
       // from folding through itself at full steering lock.
       float weight=mode==13.?smoothstep(-.139,.219,pCycle.z):1.;
       float angle=bikeDrive.z*weight,co=cos(angle),si=sin(angle);
       // The axle, both fork legs and the fender share the stem pivot.
       vec2 pivot=vec2(0.,.323);
       mat2 turn=mat2(co,-si,si,co);
       pCycle.xz=pivot+turn*(pCycle.xz-pivot);
       objectNormal.xz=turn*objectNormal.xz;
     }
     if(rackPart==32.||rackPart==45.){
       // Weight transfers through the chest on each downstroke. The
       // seat and grips stay fixed. Fold the sleeves at the elbows.
       float u=smoothstep(.966,1.307,position.y)*(1.-smoothstep(-.049,.171,position.z));
       float twist=pedalPosture.w,roll=-1.15*pedalPosture.x;
       pCycle+=u*(pedalPosture.xyz+vec3(twist*(position.z+.319),roll*position.x,-twist*position.x));
       objectNormal+=u*vec3(twist*objectNormal.z-roll*objectNormal.y,roll*objectNormal.x,-twist*objectNormal.x);
     }
     if(mode>=14.&&mode<=17.){
       // The hip remains seated. Two links meet the rotating ankle with
       // equal bone lengths through the entire revolution.
       float side=mod(mode,2.)==0.?1.:-1.;
       vec2 hip=vec2(.953,-.23),k0=vec2(.61,.10),heel=vec2(.225,-.13);
       vec2 ankle=vec2(.398,-.13)+side*.163*vec2(cos(bikeDrive.y),sin(bikeDrive.y));
       vec2 axis=ankle-hip;
       vec2 knee=(ankle+hip)*.5+normalize(vec2(axis.y,-axis.x))*sqrt(max(.002,.454*.454-dot(axis,axis)*.25));
       vec2 oldAxis=mode<16.?k0-hip:heel-k0;
       vec2 newAxis=mode<16.?knee-hip:ankle-knee;
       vec2 o=normalize(oldAxis),n=normalize(newAxis);
       mat2 turn=mat2(n,vec2(-n.y,n.x))*mat2(o.x,-o.y,o.y,o.x);
       vec2 delta=pCycle.yz-(mode<16.?hip:k0);
       pCycle.yz=(mode<16.?hip:knee)+newAxis*dot(delta,o)/length(oldAxis)+turn*(delta-o*dot(delta,o));
       objectNormal.yz=turn*objectNormal.yz;
     }
     // On a temporary dismount remove the sleeves, legs and shoes,
     // without changing the position of the frame and bike parts.
     if(bikeDrive.w<.5&&rackPart>=32.)pCycle=vec3(0.);
    `).replace('#include <begin_vertex>','vec3 transformed=pCycle;')
 }
 const mesh=new T.Mesh(geo,shade)
 mesh.name='Bike share · checkout'
 mesh.castShadow=false;mesh.receiveShadow=true
 mesh.visible=false
 k.scene.add(mesh)
 // The front rack stays still relative to the frame as the wheel turns.
 k.fares?.attachBasket?.(mesh)
 const reach=cycleReach(geo)
 const caster=k.actorLight&&window.CityPedalShadow?.(k,mesh)
 const portrait=window.CityCyclePortrait?.(k,mesh)
 // Stage the invisible rig when the option first appears. Initial
 // directory jumps are included in the regular startup compilation.
 k.prepare?.swap?.(mesh,()=>{})
 return {caster,head(r,mounted,external){portrait?.update(r,mounted,external,pulse)},show(r,mounted,transfer){
   reach.undo()
   if(!r){portrait?.update(null,false,false);mesh.visible=false;return}
   if(transfer)mounted=transfer.body
   const a=r.crank,w=mounted?r.pedalWork:0
   if(w)pulse.set(.015*w*sin(a-.46),w*(.005*sin(2*a-.23)-.003),
     w*(.011+.003*cos(2*a+.541)),w*.036*sin(a-1.18))
   else pulse.set(0,0,0,0)
   // Move the shoulders through the sleeve weights, keeping the wrists,
   // controls and fingers on the same steering pivot. The sun proxy
   // caches poses by crank, bar angle and total upper-body effort.
   const b=mounted&&r.brace
   if(b){
     const room=max(.083,min(1,1.59-2.85*abs(b.steer)))
     pulse.x-=.021*b.sway*room
     pulse.y-=.024*abs(b.dip)*room
     pulse.z+=.049*b.dip*room
     pulse.w+=.026*b.sway*room
     b.crank=r.crank
     b.pedalWork=r.pedalWork+abs(b.dip)+abs(b.sway)
   }
   if(mounted&&transfer){
     pulse.x+=transfer.shoulder;pulse.y+=transfer.lift
     pulse.z+=transfer.reach;pulse.w+=transfer.turn
   }
   caster?.solve(transfer?.shadow||b||r,mounted,pulse)
   portrait?.update(r,mounted,!!r.external,pulse)
   enamel.setHex(r.bike===2?(r.slot.score&1?0xaeb4bb:0xc6c8cc):[0x088274,0x0b7664,0x097866,0x12866f][r.slot.score&3])
   const frame=transfer?.frame||r
   mesh.rotation.set(-frame.grade,PI-frame.yaw,transfer?frame.lean:mounted?r.lean:-.084,'YXZ')
   mesh.position.set(frame.x,frame.ground,frame.z)
   mesh.visible=true
   const hour=k.atmosphere?.hour??14.5
   dial.set((hour%12)*PI/6,(hour%1)*2*PI,((k.world?.motion?.v?.clock||0)%60)*PI/30)
   const speed=min(99,Math.round(abs(r.speed)*2.236936))
   dash.set(speed<10?0:numbers[floor(speed/10)],numbers[speed%10],k.daylight?.day??1,mounted?1:0)
   // Thumb lever trips the spring on the same beat as the strike.
   const age=mounted?r.bellAge??1:1
   striker.value=geo.userData.controls?.(mounted&&b?b.brake:0,age,mounted,transfer?.hands)??
     (age<.028?-.355*Math.sin(age*56.1):age<.24?
      -.355*Math.cos((age-.028)*53)*Math.exp(-24*(age-.028)):0)
   drive.set(frame.spin,r.crank,transfer?frame.steer:b?b.steer:r.steer,mounted?1:0)
   if(mounted&&transfer)reach.reach(transfer.hands,dial)
 }}
}
// A short visual step over the frame. Checkout, landing, route, heading
// and input remain immediate. Camera corrections are offsets from the
// current logical pose every frame, never filters on motion or mouse aim.
function stepOver(k,r,enter,pair,park,previous,feet){
 const cam=k.camera,from=cam.position.clone(),angles=cam.rotation.clone()
 const zoom=previous?.zoom??cam.zoom
 const fov=2*Math.atan(Math.tan(cam.fov*PI/360)*zoom/cam.zoom)*180/PI
 const delta=(a,b)=>atan2(sin(a-b),cos(a-b))
 function ease(a,b,t){const v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
 const mix=(a,b,t)=>a+(b-a)*t
 // Place the front tire on the 68 mm lock channel at the same pose
 // as stamp(). Pull out straight before turning across the other bays.
 let dock
 if(pair){
   const {p,t}=pair,[x,z]=p.point(t.u,.026)
   const along=(r.x-x)*p.c-(r.z-z)*p.s,away=(r.x-x)*p.s+(r.z-z)*p.c
   if(away>1.125&&hypot(along,away)<3.4){
     const rear=k.height(x+p.s*.533,z+p.c*.533),front=k.height(x-p.s*.533,z-p.c*.533)+.068
     const tilt=k.height(x-p.c*.4,z+p.s*.4)-k.height(x+p.c*.4,z-p.s*.4)
     dock={p,t,x,z,clearance:min(2.07,max(1.77,away)),yaw:-p.ry,
       grade:atan2(front-rear,1.066),ground:(front+rear)*.5+p.level+.001,lean:atan2(tilt,.8)}
   }
 }
 const foot=enter?from:feet
 const lateral=(foot.x-r.x)*cos(r.yaw)+(foot.z-r.z)*sin(r.yaw)
 const side=lateral>.04?1:-1
 const reach=hypot(foot.x-r.x,foot.z-r.z)
 const prior=previous&&previous.enter!==enter&&previous.r.slot===r.slot?
   {a:previous.a,frame:{...previous.frame}}:null
 const first=prior?.a??(enter?0:1),last=enter?1:0
 const span=(dock?.766:.577)+min(.298,max(0,reach-.94)*.142)
 const duration=max(.16,span*abs(last-first))
 const frame={},hands={},shadow={}
 const q={r,enter,frame,hands,shadow,zoom,returning:!enter&&!park?(pair?.t||r.slot):null}
 let time=0,progress=0,origin
 function solve(){
   const a=q.a=mix(first,last,progress),body=q.body=a>.505
   const force=ease(.492,.676,a)*(1-ease(.686,.971,a))
   const lift=ease(.272,.505,a)*(1-ease(.52,.73,a))
   const set=ease(.64,.803,a)*(1-ease(.82,1,a))
   const lead=side<0?.506:.558,trail=side<0?.558:.506
   hands.leftBack=1-ease(lead,lead+.191,a)
   hands.rightBack=1-ease(trail,trail+.191,a)
   hands.leftOpen=1-ease(lead+.19,lead+.362,a)
   hands.rightOpen=1-ease(trail+.19,trail+.362,a)
   q.shoulder=-side*.021*force;q.lift=.028*lift-.021*set
   q.reach=.041*force;q.turn=-side*.048*force
   const upright=ease(.24,.87,a)
   const lean=side*.058*lift-.018*side*set
   const steer=r.brace?.steer??r.steer
   frame.x=r.x;frame.z=r.z;frame.ground=r.ground;frame.grade=r.grade
   frame.spin=r.spin;frame.yaw=r.yaw
   frame.lean=mix(park?-.084:0,r.lean,upright)+lean
   frame.steer=steer*upright
   if(dock){
     const {p,x,z,clearance}=dock
     const pull=ease(0,.386,a),swing=ease(.221,.536,a)
     const walk=clearance*pull,bend=delta(r.yaw,dock.yaw)
     frame.x=mix(x+p.s*walk,r.x,swing)
     frame.z=mix(z+p.c*walk,r.z,swing)
     frame.ground=mix(dock.ground,r.ground,pull)+.016*sin(PI*pull)
     frame.grade=mix(dock.grade,r.grade,pull)+.032*sin(PI*pull)
     frame.lean+=dock.lean*(1-pull)
     frame.yaw=dock.yaw+bend*swing
     frame.steer+=.162*bend*sin(PI*swing)
     frame.spin+=(clearance-walk)/.337
     // On road-level stations the rear tire often takes a full curb a
     // metre before the front. A .337 m wheel begins riding the lip
     // before its hub reaches the step. The plaza rails are raised.
     if(a>.01&&a<.56){
       const h=k.world.height,dx=.533*sin(frame.yaw),dz=-.533*cos(frame.yaw)
       const X=frame.x,Z=frame.z,u=.204*p.s,v=.204*p.c
       let front=max(h(X+dx,Z+dz),h(X+dx+u,Z+dz+v)-.069)+.068*(1-ease(.04,.21,a))
       let rear=max(h(X-dx,Z-dz),h(X-dx+u,Z-dz+v)-.069)
       if(p.level>=-.08){
         const rise=.533*sin(frame.grade)
         front=max(front,frame.ground+rise);rear=max(rear,frame.ground-rise)
       }
       const grip=abs(front+rear-2*frame.ground)<.64?ease(.01,.123,a)*(1-ease(.43,.56,a)):0
       frame.ground=mix(frame.ground,(front+rear)*.5+.004,grip)
       frame.grade=mix(frame.grade,atan2(front-rear,1.066),grip)
     }
   }
   // A quick second press can reverse an in-progress transfer, including
   // a different available return slot. Match its actual visual pose.
   if(prior&&time<.157){
     const u=ease(0,.157,time)
     for(const key in frame)frame[key]=key==='yaw'?frame[key]+delta(prior.frame[key],frame[key])*(1-u):
       mix(prior.frame[key],frame[key],u)
   }
   shadow.crank=r.crank;shadow.steer=frame.steer
   shadow.pedalWork=(r.pedalWork||0)+force+lift+set
 }
 function advance(dt){
   time+=min(.086,max(0,dt||0))
   progress=min(1,time/duration)
   solve()
   return progress===1
 }
 function view(){
   const p=cam.position,a=cam.rotation,t=progress
   if(!origin)origin={x:from.x-p.x,y:from.y-p.y,z:from.z-p.z,yaw:delta(angles.y,a.y),
     pitch:angles.x-a.x,roll:angles.z-a.z}
   const d=enter?1-ease(0,.592,t):1-ease(.368,.975,t)
   const look=1-ease(0,.695,t),blend=sin(PI*t)
   const bend=ease(.073,.51,t)*(1-ease(.548,.932,t))
   const bob=ease(.181,.417,t)*(1-ease(.49,.694,t))
   const glance=ease(.445,.649,q.a)*(1-ease(.682,.962,q.a))*min(1,blend*3.4)
   const land=ease(.665,.804,t)*(1-ease(.816,1,t))
   const sweep=side*.069*bend
   p.x+=origin.x*d+cos(r.yaw)*sweep
   p.z+=origin.z*d+sin(r.yaw)*sweep
   p.y+=origin.y*look+(enter?.094:.109)*bob-.041*land-.014*bend
   a.set(max(-PI*.495,min(PI*.495,a.x+origin.pitch*(1-ease(0,.541,t))-.167*glance-.02*land)),
     a.y+origin.yaw*look+side*.041*bend,
     a.z+origin.roll*look+side*(.041*blend-.047*land),'YXZ')
   // Preserve the logical FOV for map links, menu state and mouse aim.
   const value=zoom*Math.tan(cam.fov*PI/360)/Math.tan(mix(cam.fov,fov,look)*PI/360)
   if(cam.zoom!==value){cam.zoom=value;cam.updateProjectionMatrix()}
 }
 solve()
 q.advance=advance;q.view=view
 return q
}
window.CityBikeRide=function CityBikeRide(k){
 const {abs,min,max,sin,cos,atan2,hypot,exp,tan}=Math
 let offer,ride,rest,mesh,transfer
 function ordinary(r){
   return k.camera?.isPerspectiveCamera&&!k.flying&&!k.photo?.active&&!k.directory?.open&&
     k.fares?.mode!=='courier'&&!r.external&&!(r.brace?.age<.63&&r.brace?.lost)
 }
 function refresh(){
   k.docks.refresh();k.docks.update?.(k.time?.value??0)
 }
 function finish(){
   if(!transfer)return
   const {zoom,returning}=transfer
   transfer=null
   if(k.camera.zoom!==zoom){k.camera.zoom=zoom;k.camera.updateProjectionMatrix()}
   mesh.show(ride||rest,!!ride)
   if(returning)refresh()
 }
 function start(q){
   finish()
   transfer=q
   mesh.show(q.r,true,q)
   if(q.enter||q.returning)refresh()
 }
 function depart(dt){
   if(transfer&&!ride){
     if(transfer.advance(dt))finish()
     else mesh.show(transfer.r,false,transfer)
   }
 }
 const cap=(x,a,b)=>max(a,min(x,b))
 // The bicycle track runs several floors above the lower streets. Bind
 // only a rider on the deck or arriving at its west mouth to that floor.
 // The street and the promenade keep their own collision surfaces.
 function cyclePoint(g,x,z){
   if(!g||x<365||x>2420||z<330||z>1550)return null
   const [s,v]=g.local(x,z)
   if(!(s>=g.min&&s<=g.max&&abs(v)<=1.164))return null
   return {s,v,y:g.height(x,z)}
 }
 function height(x,z){
   const c=cyclePoint((ride||rest)?.bridge,x,z)
   if(c)return c.y
   const street=window.SohoTraffic?.surface(x,z)
   if(Number.isFinite(street))return (k.sohoGrade??k.height(x,z))+(k.crossingHeight?.(x,z)??street)
   return k.world.height(x,z)
 }
 function loan(x,z){
   let p,d=Infinity
   for(const q of k.docks.list)if(q.fill){
     const a=(x-q.x)**2+(z-q.z)**2
     if(a<d){p=q;d=a}
   }
   const t=p?.slots.find(t=>t.bike===2)||p?.slots.find(t=>t.bike)
   return t?{p,t}:null
 }
 function bridgeOffer(x,z,id){
   const manhattan=id.startsWith('bike-manhattan')
   const g=manhattan?window.Landmarks?.manhattanBridge?.cycle:window.BrooklynApproach?.cycle
   if(!g)return null
   const side=id.endsWith('-return')?-1:1
   const s=manhattan?(side>0?-592:953):(side>0?26:1778)
   const [X,Z]=g.spot(s,side)
   if(hypot(x-X,z-Z)>.039){launched=false;return null}
   if(launched||!k.world.marks&&k.world.measure(X,Z)===null)return null
   const station=loan(x,z)
   if(!station)return null
   const {p,t}=station
   const [a,b]=g.spot(s+side,side)
   const yaw=atan2(a-X,Z-b)
   offer={p,t,x:X,z:Z,yaw,auto:true,bridge:g}
   return {enabled:true,auto:true,label:manhattan?'Ride a shared bike · Manhattan Bridge':'Ride a shared bike · Brooklyn Bridge'}
 }

 // These starts borrow a frame from a nearby station outside the
 // park. The exact vacant slot is restored on exiting the ride.
 const parkTrips={
   'bike-central-loop':3651,
   'bike-harlem-loop':9271,
   'bike-museum-loop':6790
 }
 function parkOffer(x,z,trip){
   const g=window.ParkDrive
   if(!g)return null
   const s=trip,[X,Z]=g.spot(s,-.15)
   if(hypot(x-X,z-Z)>.039){launched=false;return null}
   if(launched||k.world.measure(X,Z)===null)return null
   const station=loan(x,z)
   if(!station)return null
   const {p,t}=station
   const f=g.frame(s),yaw=atan2(f.dx,-f.dz)
   offer={p,t,x:X,z:Z,yaw,auto:true,park:g}
   return {enabled:true,auto:true,label:'Ride a shared bike · Central Park'}
 }

 const eye=1.534
 // A nearby rider only queries the affected station grid, never the
 // borough. Use actual bike slots, so withdrawing or replacing a bike
 // changes both the dynamic model and the foot-level collision row.
 function bay(x,z,vacant){
   let nearest,dist=vacant?3.32:3.14
   for(const p of k.docks.nearby(x,z)){
     const a=x-p.x,b=z-p.z,v=p.s*a+p.c*b,u=p.c*a-p.s*b
     if(abs(v)>dist||abs(u)>p.L+dist)continue
     for(let t of p.slots){
       if((t.bike===0)!==vacant)continue
       const d=hypot(u-t.u,v)
       if(d<dist){dist=d;nearest={p,t,u,v}}
     }
   }
   return nearest
 }
 // A direct Greenway link starts on a checked-out shared bike
 // rather than adding fictitious bicycle racks by the Pier 54 arch.
 let launched=false
 function greenway(x,z){
   const id=k.directory?.selected
   if(id==='bike-broadway'&&window.BroadwayRide?.ready){
     const route=window.BroadwayRide
     if(hypot(x-route.origin[0],z-route.origin[1])>.039){launched=false;return null}
     if(launched||k.world.measure(x,z)===null)return null
     const station=loan(x,z)
     if(!station)return null
     const [a,b]=route.spot(.4)
     const yaw=atan2(a-x,z-b)
     around(x,z)
     if(!clear(x,z,yaw))return null
     offer={...station,x,z,yaw,auto:true,street:route}
     return {enabled:true,auto:true,label:'Ride a shared bike · Broadway'}
   }
   if(Object.hasOwn(parkTrips,id))return parkOffer(x,z,parkTrips[id])
   if(id==='bike-brooklyn'||id==='bike-brooklyn-return'||id==='bike-manhattan'||id==='bike-manhattan-return')return bridgeOffer(x,z,id)
   const side=id==='bike-hudson'?1:id==='bike-hudson-north'?-1:0
   if(!side||(side>0?hypot(x+1679.475,z+1377.094):hypot(x+1677.479,z+1377.925))>.023){
     launched=false
     return null
   }
   if(launched||!window.HudsonGreenway||k.world.measure(x,z)===null)return null
   const station=loan(x,z)
   if(!station)return null
   const {p,t}=station
   const [a,b]=window.HudsonGreenway.spot(14+side,side)
   const yaw=atan2(a-x,z-b)
   around(x,z)
   if(!clear(x,z,yaw))return null
   offer={p,t,x,z,yaw,auto:true}
   return {enabled:true,auto:true,label:'Ride a shared bike · Greenway'}
 }
 // A light steering assist follows the measured bends when the bike
 // is already lined up with a protected lane. Either turn key releases
 // it immediately. No fixed rail, movement restriction or forced turns.
 function lightAhead(r){
   if(r.street)return r.street.light(r,k.signalPhase?.(k.world.motion?.v?.clock??0))
   if(r.park){
     const p=r.park.local(r.x,r.z)
     if(!p||abs(p[1])>4.85)return ''
     const [s,v]=p,f=r.park.frame(s)
     if(sin(r.yaw)*f.dx-cos(r.yaw)*f.dz<-.5)return ' · Ride counterclockwise'
     for(const a of window.CityDrivePaint?.arms||[]){
       let d=a.s+(a.skew||0)*v-s
       if(d< -12)d+=r.park.length
       if(d>-.5*a.width&&d<max(17,r.speed*4.43))return a.active?' · Yield to walkers':' · Crosswalk ahead'
     }
     return ' · '+(r.distance*.001).toFixed(1)+' km'
   }
   if(r.bridge){
    const [s]=r.bridge.local(r.x,r.z)
    const [u]=r.bridge.local(r.x+sin(r.yaw),r.z-cos(r.yaw))
    const inward=r.bridge===window.Landmarks?.manhattanBridge?.cycle&&u<s
    if((s>r.bridge.max-5.2&&u>s||inward&&s<r.bridge.min+5.2)&&abs(r.speed)<.4)return ' · Hold A or D to turn'
    if(u>s&&s>r.bridge.max-31||inward&&s<r.bridge.min+31)return ' · Turnaround ahead'
    if(u<s&&s<r.bridge.min+24)return ' · Chambers St'
    return ''
   }
   const g=window.HudsonGreenway,t=k.world?.motion?.v?.clock
   if(!g?.grades||r.x>180||!Number.isFinite(t)||!k.signalPhase)return ''
   const phase=k.signalPhase(t)
   if(phase==='Z')return ''
   const [s,v]=g.local(r.x,r.z)
   if(abs(v)>2.53||s<g.min||s>g.max)return ''
   const [u]=g.local(r.x+sin(r.yaw),r.z-cos(r.yaw))
   if(abs(u-s)<.77)return ''
   for(let i=0;i<g.grades.length;i++){
     const [a,b]=g.stops?.[i]||g.grades[i]
     const d=u>s?a-s:s-b
     if(d< -1.52||d>max(14,r.speed*4.82))continue
     return phase==='z'?' · Amber ahead':' · Red light ahead'
   }
   return ''
 }
 function steer(r,h,turn,rate){
   const g=r.bridge||r.park||r.street||window.HudsonGreenway
   if(!g||!r.bridge&&r.x>520)return rate
   if(turn||r.speed<-.01){r.manual=.8;return rate}
   if(r.manual>0){r.manual-=h;return rate}
   if(r.speed<.01)return rate
   if(r.street===g)return g.assist(r,rate)
   const p=g.local(r.x,r.z)
   if(!p)return rate
   const [s,v]=p,width=r.bridge?.61:1.081
   if(r.park?abs(v+.15)>.473:s<g.min+1.21||s>g.max-1.21||abs(abs(v)-width)>.41)return rate
   const side=r.park?1:(v<0?1:-1)*(r.bridge?-1:1)
   const [x,z]=g.spot(s+side*1.15,r.park?-.15:side)
   const d=atan2(x-r.x,r.z-z)-r.yaw
   const delta=atan2(sin(d),cos(d))
   if(abs(delta)>.384)return rate
   const target=cap(delta*r.speed*1.46,-1.32,1.32)
   r.steer=-atan2(target*1.066,max(2.31,r.speed))
   return target
 }
 function near(x,y,z){
   offer=null
   if(ride||k.flying||!k.docks?.nearby||!k.world)return null
   if(rest&&hypot(x-rest.x,z-rest.z)>48)cancel()
   const entry=greenway(x,z)
   if(entry)return entry
   if(abs(y-(cyclePoint(rest?.bridge,x,z)?.y??k.height(x,z))-1.655)>.52)return null
   if(rest&&hypot(x-rest.x,z-rest.z)<2.94){
     offer={resume:true};return {enabled:true,label:'Resume bike ride'}
   }
   const slot=bay(x,z,false)
   if(!slot)return null
   mesh??=firstBike(k)
   offer={...slot,x,y,z}
   return {enabled:true,label:slot.t.bike===2?'Ride a shared bike · e-bike':'Ride a shared bike'}
 }
 const cars=[]
 function around(x,z){
   cars.length=0
   for(let q of k.world.motion.v.drivers)if(!q.elevated&&abs(q.x-x)<13&&abs(q.z-z)<13)cars.push(q)
 }
 // Capture the separating direction already calculated by space().
 // No extra collision queries. This changes only the rendered pose.
 let pushX=0,pushZ=0
 function blocked(dx,dz){pushX=dx;pushZ=dz;return false}
 function brace(r){
   return r.brace??={age:1,brake:0,load:0,side:0,lost:0}
 }
 function arrest(r){
   const b=brace(r),d=hypot(pushX,pushZ)
   b.side=d?(pushX*cos(r.yaw)+pushZ*sin(r.yaw))/d:cap(3*r.steer,-1,1)
   b.age=0
   b.lost=abs(r.speed)
   b.load=Math.sign(r.speed)*Math.sqrt(cap((b.lost-.27)/5.85,0,1))
 }
 function recover(r,h,f){
   const brake=f<0?cap(r.speed*.42,0,1):0
   if(!r.brace&&!brake)return
   const b=brace(r),t=min(1,b.age+h)
   b.age=t
   b.brake+=(brake-b.brake)*(1-exp(-h*(brake?14:9)))
   if(t>=.72&&b.brake<.001&&!brake){r.brace=null;return}
   // The fork settles first. A heavier forward dip catches up, then
   // recovers through a smaller rebound. Use the same clock for both.
   const fade=cap((.72-t)/.26,0,1)
   const dip=1.76*sin(18*t)*exp(-7.6*t)*fade
   const fork=1.82*sin(27*t)*exp(-11*t)*fade
   b.pace=b.lost*exp(-6*t)*fade
   b.dip=cap(.33*b.brake+b.load*dip*(1-.26*abs(b.side)),-1,1)
   b.sway=b.side*abs(b.load)*dip
   b.steer=cap(r.steer-abs(b.load)*fork*(.106*b.side+.019*sin(r.crank)),-.53,.53)
 }
 function space(x,z,pad=.289){
   const w=k.world
   // A vehicle left with V remains beside its driver. Check the tyre
   // samples, mounting positions and return landing against its rounded
   // corners, including when a rider comes from the sidewalk side.
   const car=k.parkedCar
   if(car?.active&&abs(x-car.x)<3.71&&abs(z-car.z)<3.71&&abs(car.y-height(x,z))<1.7){
     const a=x-car.x,b=z-car.z
     const u=max(0,abs(a*car.fx+b*car.fz)-car.halfLength+.32)
     const v=max(0,abs(a*car.fz-b*car.fx)-car.halfWidth+.32)
     if(u*u+v*v<(pad+.32)**2)return blocked(a,b)
   }
   if(ride?.bridge){
    const c=cyclePoint(ride.bridge,x,z)
    if(c)return abs(c.v)<=1.164-pad*.69
    const [s]=ride.bridge.local(x,z)
    if(s>ride.bridge.min+.12||ride.bridge===window.Landmarks?.manhattanBridge?.cycle)return false
   }
   const street=window.SohoTraffic?.surface(x,z)
   if(street!==undefined){
    if(!Number.isFinite(street))return false
    for(const b of k.blocks||[]){
     const u=x-b[0],r=pad+b[2]
     if(u*u<r*r&&u*u+(z-b[1])**2<r*r)return false
    }
   }else if(!w.valid(x,z,true))return false
   const [a,b]=w.collide(x,z,pad)
   if(abs(a-x)+abs(b-z)>.011)return blocked(a-x,b-z)
   for(const q of cars){
     const u=x-q.x,v=z-q.z
     if(abs(u*q.dx+v*q.dz)<q.len*.5+pad+.083&&abs(v*q.dx-u*q.dz)<q.width*.5+pad+.096)return blocked(u,v)
   }
   return true
 }
 function clear(x,z,yaw){
   // The Manhattan approach bends across its final metre. Leave half
   // a wheelbase to rotate without shifting the stationary axle uphill.
   const g=ride?.bridge
   if(g&&g===window.Landmarks?.manhattanBridge?.cycle&&g.local(x,z)[0]<g.min+.551)return false
   const a=.546*sin(yaw),b=-.546*cos(yaw)
   if(!space(x+a,z+b)||!space(x-a,z-b)||!space(x,z))return false
   const lead=height(x+a,z+b),tail=height(x-a,z-b)
   return abs(lead-tail)<.4&&(ride?.bridge?abs((lead+tail)*.5-ride.ground)<.45:abs((lead+tail)*.5-k.height(x,z))<.478)
 }
 function wheels(r,dt){
   const a=.533*sin(r.yaw),b=-.533*cos(r.yaw)
   const lead=height(r.x+a,r.z+b),tail=height(r.x-a,r.z-b)
   r.ground=(lead+tail)*.5
   r.grade=atan2(lead-tail,1.066)
   if(dt==null)r.high=r.ground
   else r.high+=(r.ground-r.high)*(1-exp(-dt*17))
 }
 function checkout(p,t,x,z,yaw,bridge,park){
   if(!t.bike)return false
   if(rest)cancel()
   const bike=t.bike
   ride={bike,station:p,slot:t,bridge,park,x,z,yaw,spin:0,crank:.248,pedalWork:0,lean:0,steer:0,steering:0,speed:0,distance:0}
   wheels(ride);offer=null
   t.bike=0;p.fill--;k.docks.refresh()
   mesh??=firstBike(k)
   mesh.show(ride,true)
   return true
 }
 function board(animate=false){
   const b=offer
   if(!take())return false
   if(animate&&!b.auto&&ordinary(ride)){
     start(stepOver(k,ride,true,b.resume?null:b,!!b.resume,transfer))
   }else finish()
   return true
 }
 function take(){
   if(!offer||ride||k.flying)return false
   if(offer.auto){
     const {p,t,x,z,yaw}=offer
     const route=offer.street
     if(!checkout(p,t,x,z,yaw,offer.bridge,offer.park))return false
     if(route)ride.street=route
     launched=true
     return true
   }
   if(offer.resume&&rest){
     ride=rest;rest=offer=null
     ride.external=false;ride.bellAge=undefined
     wheels(ride);mesh.show(ride,true)
     return true
   }
   const {p,t,u,v,x,z}=offer
   if(!t?.bike)return false
   around(x,z)
   const side=v<0?-1:1
   const yaw=-k.camera.rotation.y
   const dir=sin(yaw)*p.c+cos(yaw)*p.s<0?-1:1
   const angle=atan2(dir*p.c,dir*p.s)
   // Start alongside the row, on the same side as the player. Never
   // pull through the locks, a parked car or an approaching driver.
   for(let gap of [cap(abs(v),1.39,2.76),1.67,2.08,2.41,1.39,2.83]){
     for(let du of [0,-.42,.42,-.88,.88,-1.34,1.34]){
       const [X,Z]=p.point(u+du,side*gap)
       if(hypot(X-x,Z-z)>1.68)continue
       if(clear(X,Z,angle))return checkout(p,t,X,Z,angle)
     }
   }
   return false
 }
 function restore(r,b){
   const p=b?b.p:r.station,t=b?b.t:r.slot
   if(!t.bike){t.bike=r.bike;p.fill++;k.docks.refresh()}
   mesh?.show(null)
 }
 function cancel(){
   finish()
   const r=ride||rest
   if(r)restore(r)
   offer=ride=rest=null;launched=false
 }
 function request(animate=false){
   if(!ride)return false
   ride.dismount=true
   ride.stepOff=!!animate
   return true
 }
 function landing(r){
   const dock=!r.bridge&&bay(r.x,r.z,true)
   let best,score=1e6
   for(const side of [-1,1])for(const d of [.887,1.43,2.02,2.7,3.43]){
     for(const ahead of [0,.62,-.62]){
       let x=r.x+side*d*cos(r.yaw)+ahead*sin(r.yaw),z=r.z+side*d*sin(r.yaw)-ahead*cos(r.yaw)
       const cost=d+abs(ahead)*.5+((window.SohoTraffic?.surface(x,z)??k.world.measure(x,z))===0?0:2.35)
       if(cost>=score||!space(x,z,.347)||abs(height(x,z)-r.ground)>.426)continue
       if(dock&&hypot(x-dock.p.x,z-dock.p.z)<dock.p.L+2){
         const u=x-dock.p.x,v=z-dock.p.z
         if(abs(u*dock.p.c-v*dock.p.s-dock.t.u)<.686&&abs(u*dock.p.s+v*dock.p.c)<1.29)continue
       }
       best={exit:true,x,z,y:height(x,z)+1.655,yaw:r.yaw,pitch:-.066}
       score=cost
     }
   }
   if(!best)return null
   // A foot pause leaves the bike standing alongside the rider. Never
   // leave one unattended in moving traffic. A completed return transfers
   // the actual frame and occupancy to a vacant lock.
   const stays=!dock&&(r.bridge||r.park&&r.park.local(r.x,r.z)||(window.SohoTraffic?.surface(r.x,r.z)??k.world.measure(r.x,r.z))===0)
   if(r.stepOff&&ordinary(r)){
     const out=stepOver(k,{...r},false,dock,!!stays,transfer,best)
     best.stepOff=()=>start(out)
   }
   finish()
   if(stays){
     rest=r;r.speed=r.steering=r.steer=r.lean=r.pedalWork=0;r.dismount=false
     if(r.brace)r.brace=null
     mesh.show(rest,false)
   }else restore(r,dock)
   offer=ride=null
   return best
 }
 function ring(){
   if(!ride||ride.dismount||ride.bellAge<.30||k.menu?.open||k.photo?.active||k.directory?.open)return false
   ride.bellAge=0
   k.ringBike?.(ride)
   return true
 }
 function step(dt=0,f=0,turn=0,fast=false){
   if(!ride)return null
   const r=ride
   if(r.bellAge<3)r.bellAge+=max(dt,0)
   if(r.bridge){
    const [s]=r.bridge.local(r.x,r.z)
    if(s<r.bridge.min-.32)r.bridge=null
   }else if(r.x>365&&r.x<387&&r.z>1012&&r.z<1031){
    const g=window.BrooklynApproach?.cycle,c=cyclePoint(g,r.x,r.z)
    if(c&&abs(c.y-r.ground)<.29)r.bridge=g
   }
   around(r.x,r.z)
   if(r.dismount){
     const exit=landing(r)
     if(exit)return exit
     r.speed=0;r.dismount=false
   }
   const top=r.bike===2?r.park?6.7:8.06:6.71
   const coast=fast?top:(r.bike===2?5.89:4.72)
   // Digital riders send -1, 0 or 1. A short pedal or brake squeeze
   // uses the same speed caps and steering, with proportionate effort.
   const pressure=min(1,abs(f))
   let left=cap(dt,0,.21)
   while(left>1e-7){
     const h=min(left,.026);left-=h
     const push=(f>0?(r.bike===2?2.69:1.93):f<0?(r.speed>.03?-5:-1.42):0)*pressure
     if(f>0&&r.speed<coast)r.speed=min(coast,r.speed+h*push)
     else if(f<0)r.speed=max(-1.17,r.speed+h*push)
     else if(r.speed>0)r.speed=max(0,r.speed-h*(.49+.019*r.speed*r.speed+3.26*r.grade))
     else r.speed=min(0,r.speed+h*1.53)
     // Countersteer at walking speed, reducing lock and yaw rate as the
     // bicycle gathers speed. Permit an in-place turn to get out of a
     // corner without a jump or respawn.
     const v=abs(r.speed),limit=min(.53,atan2(1.76,max(v,.2)))
     r.steering+=(cap(turn,-1,1)-r.steering)*(1-exp(-h*(turn?8:13)))
     r.steer=-limit*r.steering
     const rate=steer(r,h,turn,-tan(r.steer)*max(v,2.31)/1.066)
     const yaw=r.yaw+h*rate
     const length=r.speed*h
     let x=r.x+sin(yaw)*length,z=r.z-cos(yaw)*length
     // In the painted turnaround there is no forward radius for a
     // riding U-turn. While stopped, walk the frame across with the
     // steering input so a half turn ends in the return channel.
     if(r.bridge&&turn&&!f&&v<.08){
       const g=r.bridge,[s,u]=g.local(x,z)
       if(s>g.max-5.2||g===window.Landmarks?.manhattanBridge?.cycle&&s<g.min+5.2){
         const [x1,z1]=g.spot(s-.5),[x2,z2]=g.spot(s+.5)
         const along=((x2-x1)*sin(yaw)-(z2-z1)*cos(yaw))/hypot(x2-x1,z2-z1)
         const next=u+cap(.61*along-u,-h*.87,h*.87)
         const p=g.spot(s,next/.61)
         x=p[0];z=p[1]
       }
     }
     pushX=pushZ=0
     if(abs(length)+abs(rate)>1e-7&&clear(x,z,yaw)){
       r.x=x;r.z=z;r.yaw=yaw
       r.distance+=abs(length)
       r.spin+=length/.337
       if(f>0||length<0)r.crank+=length/.857
     }else if(abs(length)+abs(rate)>1e-7){
       if(k.bikeImpact!==false&&v>.34)arrest(r)
       r.speed=0
       if(abs(rate)>.001&&clear(r.x,r.z,yaw))r.yaw=yaw
       else if(r.bridge&&turn&&v<.37){
        // A stopped rider can walk the frame round in the narrow
        // turnaround. Move the axle away from the rail just far enough
        // to rotate, and only while a turn key is held.
        const g=r.bridge,[s,l]=g.local(r.x,r.z)
        const lateral=l-cap(l,-h*.68,h*.68)
        const [X,Z]=g.spot(cap(s,g.min+.77,g.max-.77),lateral/.61)
        if(clear(X,Z,yaw)){r.x=X;r.z=Z;r.yaw=yaw}
       }
     }
     // Ease out of the weight shift when coasting, braking or stopped.
     // Keep the eye and controls independent of the effort cycle.
     const load=f>0&&r.speed>0?pressure*min(1,r.speed*.628)*(fast?1:r.bike===2?.72:.891):0
     r.pedalWork+=(load-r.pedalWork)*(1-exp(-h*(load?8.3:6.1)))
     if(!load&&r.pedalWork<.0001)r.pedalWork=0
     r.lean+=(cap(r.speed*rate*.029,-.276,.276)-r.lean)*(1-exp(-h*7))
     if(k.bikeImpact!==false||r.brace)recover(r,h,f)
   }
   wheels(r,dt)
   if(transfer&&(!ordinary(r)||transfer.advance(dt)))finish()
   else mesh.show(r,true,transfer)
   const dock=!r.bridge&&bay(r.x,r.z,true),mph=Math.round(abs(r.speed)*2.236936)
   const label='Bike share · '+mph+' mph'+(dock?' · Dock here':lightAhead(r))
   const sway=.024*sin(r.crank*2)*min(1,abs(r.speed))*.36
   const b=r.brace,dip=b?.dip||0,offset=-.246+.039*dip
   const lateral=.126*r.lean+.015*(b?.sway||0),pace=max(abs(r.speed),b?.pace||0)
   return {x:r.x+offset*sin(r.yaw)+lateral*cos(r.yaw),z:r.z-offset*cos(r.yaw)+lateral*sin(r.yaw),
     y:r.high+eye+sway+offset*r.grade-.024*abs(dip),yaw:r.yaw,
     pitch:-.147+.022*min(1,pace/top)-.052*dip,label,progress:abs(r.speed)/top}
 }
 function outside(external){
   const r=ride||transfer?.r
   if(!r)return
   if(transfer&&k.photo?.active){
     const f=transfer.frame,p=k.camera.position
     external=(p.x-f.x+.248*sin(f.yaw))**2+(p.z-f.z-.248*cos(f.yaw))**2+
       (p.y-f.ground-1.534)**2>.19
   }
   mesh?.head(r,transfer?transfer.body:true,external??!!r.external)
 }
 return {near,board,cancel,request,ring,step,outside,finish,depart,
   view(){transfer?.view()},get changing(){return !!transfer},get returning(){return transfer?.returning},
   get caster(){return mesh?.caster},get riding(){return !!ride},get bike(){return ride||rest}}
}

if(typeof module==='object'&&module.exports)module.exports={index}
})()

