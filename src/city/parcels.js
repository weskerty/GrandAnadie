'use strict'
// Open truck bays. Use the same parcel frame for the box and both arm
// targets, in metres. Limiting submissions to active crowd rows keeps
// the carton and its carrier in the same visibility and fade budget.
window.CityParcels=function CityParcels(k,create){
 const {T}=k
 const staff=new Map()
 const g=new T.BufferGeometry(),pos=[],normal=[],color=[],index=[]
 const cube=new T.BoxGeometry(1,1,1),tint=new T.Color()
 function box(x,y,z,w,h,d,shade){
   const start=pos.length/3
   const a=cube.attributes.position,n=cube.attributes.normal
   tint.setHex(shade)
   for(let i=0;i<a.count;i++){
     pos.push(x+a.getX(i)*w,y+a.getY(i)*h,z+a.getZ(i)*d)
     normal.push(n.getX(i),n.getY(i),n.getZ(i))
     const v=.901+.092*(a.getY(i)+.5)+.043*a.getX(i)
     color.push(tint.r*v,tint.g*v,tint.b*v)
   }
   for(const j of cube.index.array)index.push(start+j)
 }
 // Duplex flaps, two taped corners and a slightly inset thermal label.
 box(0,0,0,.44,.281,.32,0xbb8e60)
 for(const s of [-1,1]){
   box(s*.11056,.1414,0,.217,.003,.318,0xcfaa7e)
   box(0,.086,s*.16068,.05,.113,.0012,0xad7e4f)
   box(s*.22064,-.008,-.004,.001,.026,.286,0xac7c50)
 }
 box(0,.1437,0,.051,.00115,.32,0xb89265)
 box(-.109,.029,.16088,.137,.091,.00148,0xebe7d9)
 for(let j=0;j<15;j++){
   const v=(j*31+5)%7
   box(-.16+.0068*j,.014,.16198,.00133+v*.00061,.026+(j%2)*.004,.0005,0x362c27)
 }
 for(let i=0;i<3;i++)box(-.124,.059-.009*i,.16198,.076-.017*i,.003,.0005,0x40372f)
 box(.131,-.071,.1609,.091,.022,.0012,0x3d352e)
 box(.092,-.044,.1609,.014,.013,.0012,0xb84829)
 cube.dispose()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index)
 const limit=k.eco?42:80
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.934})
 mat.name='Shipping · corrugated kraft'
 mat.onBeforeCompile=sh=>{
   sh.vertexShader='attribute float deliveryFade;varying float vDelivery;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDelivery=deliveryFade;')
   sh.fragmentShader='varying float vDelivery;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(vDelivery<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>vDelivery)discard;`)
 }
 k.inMotion?.(mat)
 const fade=new T.InstancedBufferAttribute(new Float32Array(limit),1)
 g.setAttribute('deliveryFade',fade.setUsage(T.DynamicDrawUsage))
 const mesh=new T.InstancedMesh(g,mat,limit)
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.name='Deliveries · parcels'
 k.scene.add(mesh)
 const transform=new T.Matrix4(),rot=new T.Euler()
 const stats={near:0,drawn:0}
 let count=0
 function collect(t,offer,range){
   count=0
   stats.near=0
   if(k.flying&&k.eye.y-k.height(k.eye.x,k.eye.z)>45)return
   k.world?.motion?.v?.loaders?.(t,q=>{
     if(Math.abs(q.y+1.2-k.eye.y)>26)return
     let o=staff.get(q.id)
     if(!o){
       const seed=Math.imul(q.id^q.id>>>7,0x7feb352d)>>>0
       o=create(seed,0)
       o.rest=o.enclosed=o.putAway=o.fixedFloor=true
       o.role='loader';o.aisle='truck';o.stance=.114
       o.scale=.962+.052*o.relax;o.width=.957+.031*o.poise
       o.poise*=.28;o.drape*=.24;o.look&=~256
       o.gait=0
       o.load={}
       tint.setHex([0x284763,0x515b61,0x46403b,0xb44c29,0x2e4151,0x1b4353][(seed>>>7)%6])
       o.colors.set([tint.r,tint.g,tint.b],8)
       staff.set(q.id,o)
     }
     o.x=q.x;o.z=q.z;o.platform=q.y-k.height(q.x,q.z);o.dir=q.dir
     offer(o);stats.near++
   },range)
 }
 function place(o,alpha){
   if(count>=limit)return
   const a=o.load
   transform.makeRotationFromEuler(rot.set(a.rx,o.dir+a.ry,0,'YXZ'))
   transform.setPosition(a.x,a.y,a.z)
   mesh.setMatrixAt(count,transform);fade.setX(count,alpha);count++
 }
 function commit(sceneStats){
   stats.drawn=mesh.count=count
   mesh.visible=count>0
   if(!count)return
   mesh.instanceMatrix.needsUpdate=fade.needsUpdate=true
   sceneStats.batches++;sceneStats.triangles+=g.index.count/3*count
 }
 return {stats,collect,place,commit}
}

