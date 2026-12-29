'use strict'
// The Rooftop at Pier 17. Seven performance poses in the stage frame
// shared with seaport.js. Body, fret positions, straps and wrist targets
// all use the same moving coordinate system on the same simulation clock.
window.CityPierBand=function(k,site,crew,act=null){
 const hall=act?'Apollo Theater':'Pier 17',deck=act?act.floor:22.6605
 const pulse=act?act.tempo/60:1.92
 const {T}=k,{sin,cos,PI}=Math,side=[-1,1],tint=new T.Color()
 const angle=site.b.ry-PI/2,dx=sin(angle),dz=cos(angle)
 const actors=[],moving=[]
 const mat=new T.MeshStandardMaterial({roughness:.423,metalness:.291,vertexColors:true})
 mat.name=hall+' · stage instruments';k.inMotion?.(mat)
 function build(bass){
   const pos=[],uv=[],tintAt=[],index=[],normal=[]
   const b=new T.BoxGeometry(),v=new T.Vector3()
   function add(g,color,x=0,y=0,z=0,w=1,h=1,d=1,a=0,c=0){
     const at=pos.length/3,att=g.attributes
     tint.setHex(color)
     const rot=new T.Euler(0,c,a,'YXZ')
     for(let i=0;i<att.position.count;i++){
       v.fromBufferAttribute(att.position,i);v.set(v.x*w,v.y*h,v.z*d).applyEuler(rot)
       pos.push(v.x+x,v.y+y,v.z+z);uv.push(0,0)
       // A lacquered edge falls into a darker burst around the perimeter.
       const f=g===b?1:.708+Math.max(0,.334-Math.abs(v.y)*1.582)
       tintAt.push(tint.r*f,tint.g*f,tint.b*f)
       v.fromBufferAttribute(att.normal,i).applyEuler(rot)
       normal.push(v.x,v.y,v.z)
     }
     if(g.index)for(let j of g.index.array)index.push(j+at)
     else for(let j=0;j<att.position.count;j++)index.push(j+at)
     if(g!==b)g.dispose()
   }
   const neck=bass?.612:.517,coat=bass?0x22383d:0xa52722,trim=bass?0xd4c5a5:0xe9dbb8,frets=bass?20:22
   const a=new T.Shape()
   a.moveTo(-.322,0)
   a.bezierCurveTo(-.321,-.151,-.192,-.203,-.068,-.137)
   a.bezierCurveTo(.058,-.076,.105,-.209,.214,-.105)
   a.bezierCurveTo(.217,-.052,.107,-.086,.133,-.016)
   a.bezierCurveTo(.152,.055,.205,.016,.225,.096)
   a.bezierCurveTo(.247,.18,.128,.167,.084,.144)
   a.bezierCurveTo(-.028,.061,-.106,.19,-.196,.16)
   a.bezierCurveTo(-.283,.14,-.33,.103,-.322,0)
   const solid=(shape,d)=>new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.004,bevelSize:.005,bevelSegments:2,curveSegments:7})
   add(solid(a,.041),coat,0,0,-.023)
   const plate=new T.Shape()
   plate.moveTo(-.123,.058);plate.bezierCurveTo(.11,.096,.124,.142,.147,.105)
   plate.lineTo(.093,.036);plate.lineTo(.118,-.073)
   plate.bezierCurveTo(.049,-.09,-.029,-.039,-.147,-.103);plate.lineTo(-.123,.058)
   add(solid(plate,.002),trim,0,0,.021)
   add(b,0xac7d4a,.5*neck+.092,0,.006,neck-.084,.062,.042)
   add(b,0x281b16,.5*neck+.039,0,.027,neck-.07,.054,.009)
   add(b,0xca965c,neck+.084,.021,.008,.177,.075,.031,.177)
   add(b,0xe6d4b0,neck,.001,.03,.007,.06,.011)
   const n=bass?4:6
   for(let j=0;j<n;j++){
     const x=neck+.022+.122*j/(n-1),y=.051+(x-neck)*.14
     add(b,0xccc6ab,x,y,.01,.007,.042,.01)
     add(b,0x887d69,x,y+.023,.01,.016,.014,.018)
   }
   for(let i=1;i<=frets;i++){
     const x=neck-(neck+.132)*(1-2**(-i/12))
     add(b,0xb2a796,x,0,.032,.0026,.048,.002)
     if([3,5,7,9,12,15,17].includes(i))add(b,0xdedadd,x+.008,.01,.033,.005,.005,.001)
   }
   for(const x of [-.074,.045])add(b,0x292628,x,0,.033,.027,.087,.01)
   for(const x of [-.168,-.145])add(b,0xc2b297,x,0,.031,.014,.078,.015)
   for(let j=0;j<n;j++)add(b,0xc8c4be,(neck-.165)/2,(j-(n-1)*.5)*(.04/(n-1)),.0396,neck+.166,.00151,.0015)
   for(let j=0;j<3;j++)add(b,0xf3dfbf,-.199+.039*j,-.069-.014*j,.035,.021,.021,.019)
   // Woven shoulder strap. Bring the return around the back of the player.
   add(b,0x201b18,.189,.274,-.033,.043,.478,.009,-.106,.355)
   add(b,0x432623,-.284,.154,-.114,.049,.343,.016,-.261,.95)
   add(b,0x221e1e,-.084,.448,-.322,.046,.65,.016,-.857,.21)
   b.dispose()
   const g=new T.BufferGeometry()
   for(let [name,v,n] of [['position',pos,3],['normal',normal,3],['color',tintAt,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
   g.setIndex(index)
   return g
 }
 const props=(name,g,m)=>{
   const mesh=new T.Mesh(g,m)
   mesh.name=hall+' · '+name
   mesh.visible=false;mesh.matrixAutoUpdate=false
   mesh.receiveShadow=true
   moving.push(mesh);k.scene.add(mesh)
   return mesh
 }
 function player(role,x,z,type,scale,dye,phase=0){
   const [X,Z]=act?site.toWorld(z,act.center-x):site.toWorld(12.914-z,20.713+x)
   const drum=role==='drums',strings=role==='guitar'||role==='electricBass',y=drum?deck+.4215:deck
   const o=Object.assign(crew.create((act?524937:164711)+actors.length*243611,type),{x:X,z:Z,role,dir:angle,rest:true,aisle:act?'apolloBand':'pierBand',pulse,
      hand:1,putAway:true,seat:drum?.538:0,stance:drum?.091:.095+phase*.014,nod:role==='vocal'?-.038:.157,lookTo:0,
      fixedFloor:true,platform:site.Y+y-k.height(X,Z),jazz:drum||strings||role==='keys',pier:true,phase})
   o.width*=scale/o.scale;o.scale=scale;o.look|=1024
   tint.setHex(dye);o.colors.set([tint.r,tint.g,tint.b],8)
   tint.setHex(act?(role==='vocal'&&phase===0?0x431929:0x1e202d):role==='keys'?0x63584c:0x262429);o.colors.set([tint.r,tint.g,tint.b],12)
   if(drum){
     const wood=new T.MeshBasicMaterial({color:0xedc07c})
     o.sticks=side.map(()=>{
       const mesh=props('drumstick',new T.CylinderGeometry(.0055,.0093,.407,7),wood)
       mesh.userData.up=new T.Vector3(0,1,0);return mesh
     })
   }else if(strings){
     const bass=role==='electricBass',mesh=props(bass?'electric bass':'lead guitar',build(bass),mat)
     o.strings={mesh,bass,x:0,y:0,z:0,c:0,s:0}
   }
   actors.push(o)
 }
 if(act){
   for(const part of act.chart)player(...part)
 }else{
 player('vocal',.322,-1.285,0,1.047,0xd8b798)
 player('guitar',-2.83,-2.327,5,1.013,0x283039,.35)
 player('electricBass',4.137,-2.321,0,1.017,0x914335,.88)
 player('keys',5.157,-3.128,1,.997,0xefe5c9,1.47)
 player('drums',.16,-5.328,0,1.009,0x3b5063)
 player('vocal',-6.297,-2.316,1,.987,0xd6783b,2.82)
 player('vocal',6.832,-2.302,5,.982,0x5e395b,4.31)
 }
 const [sx,sz]=act?site.toWorld(8.345,act.center):site.toWorld(14.38,21.035)
 const address={site,x:sx,y:site.Y+deck+1.41,z:sz}
 const stage=act?'apollo':'pier'
 ;(k.venues||={})[stage]=address
 function collect(t,offer){
   for(const m of moving)m.visible=false
   if(act){if(!act.visible(site,k.eye))return}
   else if((k.eye.x-1022)**2+(k.eye.z-1610)**2>5929||k.eye.y<19.74||k.eye.y>64)return
   const beat=t*PI*2*pulse
   for(const o of actors){
     o.bandTime=t
     const q=o.strings
     if(q){
       const tilt=(q.bass?.295:.194)+.026*sin(beat*.5+o.phase)
       q.x=-.016+.013*sin(beat*.25+o.phase)
       q.y=1.047+.011*cos(beat+o.phase)
       q.z=.229+.012*sin(beat*.5)
       q.c=cos(tilt);q.s=sin(tilt)
       q.mesh.position.set(o.x+q.x*dz+q.z*dx,site.Y+deck+q.y,o.z-q.x*dx+q.z*dz)
       q.mesh.rotation.set(0,o.dir,tilt,'YXZ')
       q.mesh.updateMatrix()
     }
     offer(o)
   }
 }
 function dispose(){
   if(k.venues[stage]===address)delete k.venues[stage]
   const materials=new Set()
   for(const m of moving){m.removeFromParent();m.geometry.dispose();materials.add(m.material)}
   for(const m of materials)m.dispose()
   moving.length=actors.length=0
 }
 return {collect,actors,dispose}
}
