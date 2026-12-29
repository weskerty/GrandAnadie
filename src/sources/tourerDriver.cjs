'use strict'
// Offline compiler. Pass a trusted Nocturne root and, if desired,
// --control-only to build without any private fitted assets.
// No source file in the Nocturne project is changed. The only runtime
// dependency of the result is Manhattan's existing Three.js.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const THREE=require('../three.js')
const args=process.argv.slice(2),controlOnly=args.includes('--control-only')
const paths=args.filter(x=>x!=='--control-only')
const sourceRoot=paths[0]||process.env.NOCTURNE_SOURCE
if(!sourceRoot||paths.length>1||sourceRoot.startsWith('--'))
 throw Error('Usage: node sources/tourerDriver.cjs [--control-only] <trusted Nocturne root>  (or set NOCTURNE_SOURCE)')
const home=path.resolve(sourceRoot)
if(!controlOnly&&!fs.existsSync(path.join(home,'people/boulevard.glb')))
 throw Error('Missing fitted people/boulevard.glb. Use --control-only for the procedural character.')
const target=path.resolve(__dirname,'../data/tourerDriver.bin')
// Import only the actor factory and its geometric and movement helpers.
// Avoid scene startup, wardrobe downloads and the original web renderer.
function source(name,expose,scope={},range=s=>s){
 const file=path.join(home,name+'.js')
 const text=range(fs.readFileSync(file,'utf8').replaceAll('\r',''))
   .replace(/^import .*$/gm,'').replace(/^export /gm,'')
 return new Function('THREE',...Object.keys(scope),"'use strict'\n"+text+'\nreturn {'+expose+'}\n//# sourceURL='+file)(
   THREE,...Object.values(scope))
}
const packing=source('city/packed','Channel,Triangles,packedBounds')
const form=source('people/form','Form,TAU,sin,cos,abs,max,min,atan2,sqrt,clamp,mix,smooth,damp,angle,tint',packing)
const portrait=source('people/portrait','portrait,mouth',form)
const tailor=source('people/tailor','wardrobe,neck,jacket,sleeves,trousers',form)
const gait=source('people/gait','cadence,balance,passage,settle,reach,shoeProfile,nearby,clearShoe',form)
const stride=source('people/stride','stride',{...form,...gait})
function wardrobe(style){
 const c=tailor.wardrobe(style)
 return {...c,coat:0x26384b,trim:0x354a60,edge:0x586f82,shirt:0x28394b,
   skin:0xb37a5d,shade:0x71402d,hair:0x241812,shine:0x503527,
   tie:0x243145,shoe:0x181719}
}
const cast=source('people/cast','rigging,describe,sculpt,articulate',
 {...form,...portrait,...tailor,...gait,...stride,art:false,wardrobe},
 s=>s.slice(s.indexOf('const sides ='),s.indexOf('function shadowShape()')))
const style=cast.describe({role:'hero',hat:false})
const rig=cast.rigging(style),geo=cast.sculpt(style,rig)
const {bones}=rig
const joints=bones.map(b=>[b.name,bones.indexOf(b.parent),...b.position.toArray()])
const {position,skinIndex,skinWeight,color,normal}=geo.attributes
const count=position.count
assert(count<65536&&joints.length===24)
console.log({vertices:count,triangles:geo.index.count/3,joints:joints.length})
function motion(speed,phaseCount=48){
 const mesh=new THREE.Group(),position=mesh.position
 const actor={mesh,bones,style,rig,position,close:geo,seed:0,walk:0,stride:0,
   look:0,nod:0,gesture:0,greeting:0,speed,precision:true}
 for(let i=0;i<joints.length;i++){
   bones[i].position.fromArray(joints[i],2);bones[i].quaternion.identity()
 }
 const step=(time,dt)=>{
   position.z+=speed*dt
   cast.articulate(actor,time,dt)
 }
 step(0,0)
 actor.pace.run=form.smooth((speed-1.73)/2.39)
 const stride=form.mix(1.456,2.891,actor.pace.run)
 const span=stride*(speed&&speed<.996?speed/(.582+.418*speed):1)
 const rate=speed?speed/span:.147,dt=1/(rate*phaseCount)
 // Warm up in whole cycles. A single long catch-up step would invalidate
 // the supporting shoe anchor and leave a jump at the loop boundary.
 for(let i=1;i<4*phaseCount;i++)step(3,dt)
 const words=3+4*bones.length
 const cycle=new Int16Array(words*phaseCount)
 // Record when each loaded ankle passes under the pelvis. The original
 // clips have different contact phases at different speeds.
 const positionQ=new THREE.Quaternion(),point=new THREE.Vector3(),link=new THREE.Vector3()
 const crossings=[new Float64Array(phaseCount),new Float64Array(phaseCount)]
 for(let i=0;i<phaseCount;i++){
   const phase=i/phaseCount,t0=phase*Math.PI*2
   // Keep the slow part of the performance periodic, including idle.
   step(speed?3+.22*Math.sin(t0):2+1.6*Math.sin(t0)+.31*Math.cos(2*t0),dt)
   // The original idle gesture puts the right hand in the coat pocket.
   // Fit the same elbow and wrist to the Boulevard flap at 1.06 m. The
   // cuff now rests just above the opening and the fingers tuck inside.
   if(!speed){
     const a=rig.arms[-1],cap=bones[a.upper].rotation
     cap.set(cap.x+.18,cap.y-.187,cap.z-.231)
     bones[a.lower].rotation.set(-1.339,-.594,.928)
     bones[a.hand].rotation.set(.646,-.039,.123)
   }
   for(const side of [-1,1]){
     const l=rig.legs[side]
     positionQ.identity()
     point.set(0,0,0)
     for(const id of [rig.hip,l.hip,l.knee,l.foot]){
        point.add(link.copy(bones[id].position).applyQuaternion(positionQ))
        positionQ.multiply(bones[id].quaternion)
     }
     crossings[side<0?0:1][i]=point.z
   }
   let n=i*words
   const hip=bones[0].position
   assert(Number.isFinite(hip.x+hip.y+hip.z))
   for(const value of [hip.x,hip.y,hip.z])cycle[n++]=Math.round(value*16384)
   for(const b of bones)for(const value of b.quaternion.toArray()){
     assert(Number.isFinite(value)&&Math.abs(value)<1.0001)
     cycle[n++]=Math.round(value*32767)
   }
 }
 function support(z){
   for(let i=0;i<phaseCount;i++){
     const a=z[i],b=z[(i+1)%phaseCount]
     if(a>=0&&b<0)return (i+a/(a-b))/phaseCount
   }
   throw Error('No stance in motion at '+speed)
 }
 const lead=speed ? .5*(support(crossings[0])-.5+support(crossings[1])):0
 return {speed,rate,phaseCount,cycle,lead:+lead.toFixed(6)}
}
const motions=[0,.48,1.4,2.28,3.15,4.2].map(speed=>motion(speed))
const {bones:unused,...ids}=rig
const meta={count,indices:geo.index.count,joints,rig:ids,
 motions:motions.map(({speed,rate,phaseCount,lead})=>({speed,rate,phaseCount,lead}))}
const json=Buffer.from(JSON.stringify(meta),'utf8')
const header=Buffer.alloc(8)
header.write('NYD1');header.writeUInt32LE(json.length,4)
const verts=Buffer.alloc(count*20)
for(let i=0;i<count;i++){
 const n=i*20
 for(let j=0;j<3;j++){
   const x=position.array[i*3+j]
   assert(Math.abs(x)<2)
   verts.writeInt16LE(Math.round(16384*x),n+2*j)
   verts.writeInt8(Math.round(127*normal.array[i*3+j]),n+6+j)
   verts[n+9+j]=Math.round(255*Math.sqrt(Math.min(1,color.array[i*3+j])))
 }
 for(let j=0;j<4;j++){
   verts[n+12+j]=skinIndex.array[4*i+j]
   verts[n+16+j]=Math.round(255*skinWeight.array[4*i+j])
 }
 // Form supplies at most two weights and each must sum exactly to one.
 assert(!verts[n+18]&&!verts[n+19])
 verts[n+17]=255-verts[n+16]
}
const bytes=typed=>Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength)
const scene=Buffer.concat([header,json,Buffer.alloc(json.length%2),verts,
 bytes(new Uint16Array(geo.index.array)),...motions.map(m=>bytes(m.cycle))])
console.log('Driver bytes',scene.length)
fs.writeFileSync(target,scene)

// In the browser Nocturne keeps this control rig, then its couture
// module replaces the draft surface with the fitted Boulevard costume.
// Carry across its original UVs, weighted joints and both JPEG atlases.
function fitWardrobe(){
 const file=fs.readFileSync(path.join(home,'people/boulevard.glb'))
 assert(file.toString('ascii',0,4)==='glTF')
 const jsonBytes=file.readUInt32LE(12),start=28+jsonBytes
 const glb=JSON.parse(file.toString('utf8',20,20+jsonBytes))
 const primitive=glb.meshes[0].primitives[0]
 function view(index){
   const v=glb.bufferViews[index]
   return file.subarray(start+v.byteOffset,start+v.byteOffset+v.byteLength)
 }
 function attribute(index){
   const a=glb.accessors[index],data=view(a.bufferView)
   const Type={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType]
   const size={VEC2:2,VEC3:3,VEC4:4,MAT4:16,SCALAR:1}[a.type]
   const array=new Type(data.buffer,data.byteOffset+(a.byteOffset||0),a.count*size)
   return new THREE.BufferAttribute(array,size,!!a.normalized)
 }
 const g=new THREE.BufferGeometry()
 for(const [name,id] of Object.entries({position:'POSITION',normal:'NORMAL',uv:'TEXCOORD_0',skinIndex:'JOINTS_0',skinWeight:'WEIGHTS_0'}))
   g.setAttribute(name,attribute(primitive.attributes[id]))
 g.setIndex(attribute(primitive.indices))
 const skin=glb.skins[0],nodes=skin.joints.map(j=>glb.nodes[j])
 const inverse=attribute(skin.inverseBindMatrices).array
 const {martingale}=source('people/martingale','martingale')
 const {satinNormals}=source('people/satinNormals','satinNormals')
 martingale({geometry:g,skeleton:{bones:nodes}})
 satinNormals(g)
 const {position,normal,uv,skinIndex,skinWeight}=g.attributes
 const count=position.count
 assert(count<65536&&nodes.length===37)
 // Refit the original A pose onto the 24 control joints. Each of the 37
 // render bones is a child of its matching control, with the source
 // inverse bind matrix. No armature traversal or IK duplication at runtime.
 const v=(...p)=>new THREE.Vector3(...p),m=()=>new THREE.Matrix4(),q=()=>new THREE.Quaternion()
 const origin=nodes.map((n,j)=>{
   const inv=m().fromArray(inverse,j*16)
   const p=v().setFromMatrixPosition(inv).negate()
   assert(inv.equals(m().makeTranslation(-p.x,-p.y,-p.z)))
   return p
 })
 const bind=[]
 for(const [,parent,x,y,z] of joints){
   const p=v(x,y,z)
   if(parent>=0)p.add(bind[parent])
   bind.push(p)
 }
 const mapping=[]
 function attach(i,j,a=v(),b=v(),turn=q(),scale=v(1,1,1)){
   const align=m().makeScale(scale.x,scale.y,scale.z).multiply(m().makeRotationFromQuaternion(turn))
   const p=origin[i].clone().sub(a).applyMatrix4(align).add(b).sub(bind[j])
   align.setPosition(p)
   mapping[i]=[nodes[i].name,j,...origin[i].toArray(),...align.elements]
 }
 function body(i,j){attach(i,j,v(0,.932,0),v(0,.926,0),q(),v(.98,.966,.958))}
 body(0,0);body(1,0);body(2,1);body(3,1);body(4,1);body(5,1);body(6,2)
 for(const side of [-1,1]){
   const arm=rig.arms[side],leg=rig.legs[side]
   const a=side<0?8:17,l=side<0?29:33,t=side<0?25:27
   const delta=(points,i,j)=>points[j].clone().sub(points[i])
   const align=(i,j,u,w)=>q().setFromUnitVectors(delta(origin,i,j).normalize(),delta(bind,u,w).normalize())
   const cap=align(a,a+2,arm.upper,arm.lower)
   const cuff=align(a+2,a+4,arm.lower,arm.hand)
   const fingers=align(a+4,a+5,arm.hand,arm.fingers)
   body(a-1,1)
   attach(a,arm.upper,origin[a],bind[arm.upper],cap,v(.94,1.079,.94))
   attach(a+1,arm.hinge,origin[a+1],bind[arm.lower],cap.clone().slerp(cuff,.5),v(.955,1,.97))
   for(const i of [a+2,a+3])attach(i,arm.lower,origin[a+2],bind[arm.lower],cuff,v(.922,1.071,.94))
   const ids=[arm.hand,arm.fingers,arm.curl,arm.thumb]
   for(let n=0;n<4;n++)attach(a+4+n,ids[n],origin[a+4],bind[arm.hand],fingers,v(.929,1,.93))
   body(t,0);body(t+1,0)
   attach(l,leg.hip,origin[l],bind[leg.hip],align(l,l+1,leg.hip,leg.knee),v(.956,1.055,.966))
   attach(l+1,leg.knee,origin[l+1],bind[leg.knee],align(l+1,l+2,leg.knee,leg.foot),v(.943,1.021,.952))
   const shoe=origin[l+2],toe=q().setFromAxisAngle(v(0,1,0),-side*.161)
   for(const i of [l+2,l+3])attach(i,leg.foot,shoe,bind[leg.foot],toe,v(.94,.087/shoe.y,.942))
 }
 // Keep only sole points that can support a tilted shoe. Testing the
 // full fitted boot here saves traversing thousands of vertices per tick.
 const profiles=[]
 for(const id of [31,35]){
   const fit=m().fromArray(mapping[id],5)
   const projected=[]
   for(let i=0;i<count;i++){
     const bone=skinIndex.getX(i)
     if((bone===id||bone===id+1)&&position.getY(i)<.109)
       projected.push(v().fromBufferAttribute(position,i).sub(origin[id]).applyMatrix4(fit))
   }
   const hull=new Set()
   for(let roll=-.28;roll<.29;roll+=.07)for(let pitch=-.52;pitch<1.64;pitch+=.02){
     const axis=v(Math.sin(roll),Math.cos(roll)*Math.cos(pitch),-Math.cos(roll)*Math.sin(pitch))
     let best=1,foot
     for(const point of projected){
       const score=point.dot(axis)
       if(score<best){best=score;foot=point}
     }
     hull.add(foot)
   }
   profiles.push([...hull].flatMap(v=>v.toArray().map(x=>+x.toFixed(6))))
 }
 // Attribute-major layout allows zero-copy construction of the large
 // channels. Positions stay at source precision to preserve eyelid seams.
 const normals=Int8Array.from(normal.array,x=>Math.round(127*x))
 const blocks=[position.array,normals,uv.array,skinIndex.array,skinWeight.array,
   g.index.array,...glb.images.map(im=>view(im.bufferView))]
 const bodyBytes=[],sizes=[]
 for(const a of blocks){
   sizes.push(a.byteLength)
   bodyBytes.push(bytes(a),Buffer.alloc((-a.byteLength)&3))
 }
 const header=Buffer.alloc(8),meta=Buffer.from(JSON.stringify({count,indices:g.index.count,mapping,sizes,profiles}))
 header.write('NYW1');header.writeUInt32LE(meta.length,4)
 const payload=Buffer.concat([header,meta,Buffer.alloc((-meta.length)&3),...bodyBytes])
 console.log({fittedVertices:count,triangles:g.index.count/3,bytes:payload.length})
 fs.writeFileSync(path.resolve(__dirname,'../data/tourerWardrobe.bin'),payload)
}
if(!controlOnly)fitWardrobe()
else console.log('Procedural driver only. No fitted model was read. Existing wardrobe and cycle-head files were not changed.')
