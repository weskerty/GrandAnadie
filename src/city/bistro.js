// Movable steel-and-wood folding furniture. The same frame places the
// occupant, the slats, the shadow and the feet, including rotated courts.
// https://shop.bryantpark.org/products/vintage-bryant-park-bistro-set-with-personalized-chair-plaques
;(()=>{
'use strict'
const {cos,sin,PI,abs}=Math
function prototype(k,isTable){
 const {T}=k,base=[],normal=[],tint=[],indices=[],tone=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
 const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),v=new T.Vector3(),euler=new T.Euler()
 const cube=new T.BoxGeometry(),pair=[-1,1],dark=0x18392e,edge=0x245844,wood=0x276148
 function append(g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   const from=base.length/3
   q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
   m.compose(p.set(x,y,z),q,v.set(a,b,d))
   nm.getNormalMatrix(m);tone.setHex(c)
   for(let i=0;i<g.attributes.position.count;i++){
     p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m)
     n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm)
     base.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
     // Under the table and below the slats there is little ambient sky.
     const f=(.71+.29*Math.max(0,n.y))*(.83+.17*Math.min(1,Math.max(0,p.y)*3.4))
     tint.push(tone.r*f,tone.g*f,tone.b*f)
   }
   for(let i of g.index.array)indices.push(from+i)
 }
 const box=(...args)=>append(cube,...args)
 if(isTable){
   // Folded steel rolled rim, two trestles and low cross-stays.
   append(new T.CylinderGeometry(1,1,1,28),edge,0,.732,0,.425,.019,.425)
   append(new T.CylinderGeometry(1,1,1,26),dark,0,.716,0,.407,.013,.407)
   for(const s of pair){
     box(edge,0,.688,.137*s,.605,.04,.026)
     for(const l of pair)box(dark,.018*s,.353,l*(.19+s*.012),.027,.867,.021,0,0,.622*s)
     box(dark,.231*s,.08,0,.023,.023,.401)
     box(edge,.129*s,.513,0,.017,.023,.396)
   }
 }else{
   // Five individual slats, slightly cupped in the middle. The upper two
   // have a common backward rake, leaving the iron frame visible between.
   for(let i=-2;i<=2;i++)box(i%3?wood:edge,0,.451+.0016*i*i,i*.074,.421,.018,.064,-.044*i)
   for(const s of pair){
     const x=s*.182
     box(edge,x,.428,0,.017,.028,.389)
     box(dark,x,.215,0,.022,.561,.019,.735)
     box(edge,x+s*.019,.216,.01,.019,.55,.017,-.716)
     box(dark,x,.618,-.202,.017,.485,.018,-.149)
     if(!k.eco){
       box(0x7e8977,x+s*.034,.218,0,.009,.028,.028,.708)
       box(dark,x,.017,.18,.026,.03,.035)
       box(dark,x+s*.019,.018,-.16,.032,.034,.029)
     }
   }
   for(const d of [-1,1])box(dark,0,.12,.09*d,.368,.018,.017)
   for(const y of [.715,.811])box(wood,0,y,-.186-.147*(y-.6),.419,.074,.016,-.149)
   if(!k.eco)box(0xc09b5e,0,.811,-.233,.132,.036,.004,-.149)
 }
 return {base:new Float32Array(base),normal:new Float32Array(normal),tint:new Float32Array(tint),indices:new Uint16Array(indices)}
}
window.CityBistro=(k,label='Terrace')=>{
 const {T,parent}=k,m=k.frame().clone(),turn=Math.atan2(m.elements[8],m.elements[10])
 const seats=parent.userData.bistro??=[],chair=[],tables=[],cache=k.shared.bistro||={}
 const matrix=new T.Matrix4(),offset=new T.Vector3(),color=new T.Color()
 const random=k.rng(98873)
 const batches=[chair,tables]
 const place=(x,y,z,a,style,odds,talk,extra=0)=>{
   const q=offset.set(x,y,z).applyMatrix4(m)
   const yaw=a+turn
   const tint=.79+.32*random()
   chair.push([q.x,q.y,q.z,yaw,tint])
   const occupied=random()<odds
   if(occupied)seats.push([q.x,q.z,yaw,q.y,.46,style==='meal'||style==='chess',extra,talk,style==='reading'?'reader':null,style==='reading'?.823:null])
   return occupied
 }
 function table(x,y,z,a,style='meal'){
   const q=offset.set(x,y,z).applyMatrix4(m)
   tables.push([q.x,q.y,q.z,a+turn,.88+.2*random()])
   const chess=style==='chess',pair=chess||random()<.4
   const busy=random()<(chess?.91:.53)
   const seats=busy?(pair?2:1):0,first=random()<.5?1:-1
   for(const s of [-1,1]){
     const v=(random()-.5)*(chess?.026:.203),u=s*((chess?.693:.704)+random()*.049)
     place(x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v,a-s*PI*.5+(random()-.5)*(chess?.08:.249),
       style,busy&&(pair||s===first)?1:0,busy&&pair&&!chess,(random()-.5)*.19)
   }
   return seats
 }
 function flush(){
   const material=cache.material??=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.096})
   for(const [i,list] of batches.entries()){
     if(!list.length)continue
     const f=cache[i]??=prototype(k,i),g=new T.BufferGeometry()
     for(const [key,src] of [['position',f.base],['color',f.tint],['normal',f.normal]])g.setAttribute(key,new T.BufferAttribute(src,3))
     g.setIndex(new T.BufferAttribute(f.indices,1))
     const o=new T.InstancedMesh(g,material,list.length)
     o.name=label+(i?' · bistro tables':' · folding chairs')
     for(const [j,[x,y,z,a,f]] of list.entries()){
       o.setMatrixAt(j,matrix.makeRotationY(a).setPosition(x,y,z))
       o.setColorAt(j,color.setRGB(f,f,f))
     }
     o.receiveShadow=o.castShadow=true
     o.matrixAutoUpdate=false;o.computeBoundingSphere()
     g.addEventListener('dispose',()=>o.dispose())
     parent.add(o)
   }
 }
 return {flush,table,place}
}
})()
