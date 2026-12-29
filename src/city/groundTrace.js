'use strict'
// Ground-level traces in the surveyed city. No uploaded imagery. Each
// seed belongs to a permanent 8 m square, independent of the travel path.
;(()=>{
const {min,max,abs,floor,sin,cos,PI,hypot,sqrt,imul}=Math
const tau=2*PI,cell=8
function litter(k){
 const r=k.rng(347571)
 const paper=k.tex(512,512,c=>{
   function line(color,width,x,y,X,Y){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   const palette=[
    ['#7f652c','#caa255','#8f7125'],['#8c5532','#c78039','#774628'],
    ['#95853b','#d6bc68','#a98034'],['#565f31','#8a9638','#527238'],
    ['#59432a','#a87644','#754825'],['#826734','#bea348','#776125'],
    ['#697132','#999c43','#697535'],['#88593c','#b88857','#65462f'],
    ['#8d7148','#ccae7d','#9a683c'],['#716a33','#9fa858','#7b783a'],
    ['#8f783f','#cfac64','#98773d'],['#a39b54','#ccc269','#8b7d36']
   ]
   const plane=[[0,-44],[6,-25],[11,-29],[10,-19],[17,-22],[12,-7],[25,-18],[24,-11],[42,-16],[39,-6],[48,-6],[34,4],[42,7],[19,12],[37,24],[24,26],[27,32],[18,29],[12,35],[0,27]]
   const oak=[[0,-44],[7,-34],[5,-25],[12,-30],[24,-29],[27,-25],[18,-16],[10,-12],[25,-13],[34,-19],[44,-12],[38,-5],[17,0],[14,4],[31,3],[42,8],[38,15],[28,17],[10,18],[27,23],[28,29],[20,33],[7,31],[0,36]]
   const linden=[[0,-49],[8,-36],[12,-32],[17,-28],[25,-24],[33,-17],[38,-10],[42,-4],[44,7],[41,19],[35,26],[27,31],[19,34],[11,32],[0,26]]
   function leaf(i){
     const group=i>>2
     const p=[plane,oak,linden][group],a=[]
     for(const s of [1,-1]){
       const set=s===1?p:p.slice(1,-1).reverse()
       for(let [x,y] of set){
         a.push([x*s+(r()-.5)*3,y+(r()-.5)*3])
         if(group===2&&x>8)a.push([(x-2)*s,y+(r()-.5)*4])
       }
     }
     const tones=palette[i],ink=c.createLinearGradient(-39,-55,32,31)
     tones.forEach((color,j)=>ink.addColorStop(j*.5,color))
     c.fillStyle=ink;c.beginPath()
     for(let [x,y] of a)c.lineTo(x,y)
     c.closePath();c.fill()
     c.strokeStyle='#412e1b9d';c.lineWidth=1.75;c.stroke()
     c.save();c.clip()
     c.fillStyle='#130b0b30';c.fillRect(-56,-50,56,101)
     for(let j=0;j<183;j++){
       c.fillStyle=j%4===1?'#f4dda735':'#32231c34'
       c.beginPath();c.ellipse(r()*84-42,r()*94-46,r()*3+.41,r()*1.51+.31,r()*6,0,tau);c.fill()
     }
     for(const s of [1,-1])for(let j=0;j<6;j++){
       const y=-26+j*10,X=s*(22+15*sin(.57*j)),Y=y-17
       line('#39211670',1.44,0,y,X,Y)
       line('#fce9a879',.83,0,y+.8,X,Y+.55)
       for(let h=1;h<=3;h++){
         let x=X*h*.22,q=y+(Y-y)*h*.22
         line('#ece4a656',.64,x,q,x+3*s,q-8)
       }
     }
     line('#422e1da1',2.63,0,32,1,-44)
     line('#fce6aa90',1.65,1,33,1,-42)
     c.restore()
     line('#5f3f19',2.45,0,26,7,54)
     line('#d4b071',1.22,1,26,8,54)
     // Occasional pinholes and ragged scorched tips.
     c.globalCompositeOperation='destination-out'
     for(let j=0;j<4;j++){c.beginPath();c.arc(r()*70-35,r()*63-31,.86+r()*2.28,0,tau);c.fill()}
     c.globalCompositeOperation='source-over'
   }
   function twig(){
     let x=-3,y=51
     for(let j=0;j<7;j++){
       const a=x+14*r()-6,b=y-14
       const w=8.5-j*.81
       line('#433226',w+1.83,x,y,a,b)
       line('#725541',w,x,y,a,b)
       line('#b3a185',w*.23,x+1,y,a+1,b)
       if(j===1||j===4){
         const s=j===1?-1:1
         line('#5e4734',3,x,y,x+s*24,y-17)
         line('#524031',1.91,x+24*s,y-17,x+s*39,y-18-r()*5)
       }
       x=a;y=b
     }
   }
   // A weathered thermal-paper remnant in the spare second twig slot.
   // Its long crease follows the fold of the shared twelve-vertex card.
   function slip(){
     const shape=(fill,points,stroke)=>{
       c.beginPath()
       for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
       c.closePath();c.fillStyle=fill;c.fill()
       if(stroke){c.strokeStyle=stroke;c.lineWidth=1.87;c.stroke()}
     }
     shape('#c7b8a0',[-39,-42,-9,-47,28,-45,35,-36,31,7,37,39,22,42,19,39,-3,48,-13,43,-18,45,-39,43,-34,8],'#8c7d6a')
     shape('#dfd6c6',[0,-46,27,-45,35,-35,31,7,36,39,22,42,19,39,0,46,3,9])
     shape('#e7dcd0',[-38,-41,-11,-46,0,-46,-1,-13,-35,-4])
     shape('#fcf6dd',[-32,9,3,-4,0,12,-38,42])
     shape('#867c6c',[-38,41,-16,39,-19,44])
     shape('#bdb2a2',[26,-43,33,-36,16,-34])
     line('#fffcf391',1.8,2,8,0,-43)
     line('#82705e88',1.6,-37,8,32,-11)
     for(let i=0;i<6;i++){
       const y=-17+i*5
       line(i===2?'#75644e99':'#504b4194',2,-26,y,-5+5*(i%3),y-2)
       line('#49423f81',2.33,13,y-3,24,y-2)
     }
     line('#6a5c5287',3.6,-16,-30,18,-31)
     line('#93896d8a',1.3,-22,17,27,14)
     for(let j=0;j<17;j++)line('#5a51498a',1+j%3,-18+2.4*j,23,-18+2.4*j,31)
   }
   function fragments(i){
     for(let j=0;j<(i===14?23:11);j++){
       const t=tau*r(),d=44*sqrt(r()),x=d*cos(t),y=d*sin(t)
       const colors=i===14?['#ad925c','#665143','#8e7659','#524436']:['#e8d8af','#cabfa1','#b49f65','#d1bd7a']
       const a=2+r()*2.61,b=a*(1+r()*1.27)
       c.beginPath();c.ellipse(x,y,a,b,r()*tau,0,tau)
       c.fillStyle=colors[j%4];c.fill()
       c.strokeStyle='#593c28ad';c.lineWidth=1.1;c.stroke()
       line('#fff5dc5e',1.1,x-a*.64,y,x+a*.72,y)
     }
   }
   // Four 64 px swatches share the lighter grit slot. Keep the natural
   // fragments for paths, and reserve the scraps for a city gutter.
   function verge(){
     const piece=(ink,coords)=>{
       c.beginPath()
       for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
       c.closePath();c.fillStyle=ink;c.fill()
     }
     // Flattened cap with a pressed ring and short ridges.
     c.save();c.translate(-32,-32)
     for(const [radius,color] of [[21,'#292827'],[20,'#35506a'],[16,'#627f8f'],[14,'#324959'],[12,'#4d6d81']]){
       c.beginPath();c.arc(0,0,radius,0,tau);c.fillStyle=color;c.fill()
     }
     for(let i=0;i<27;i++){
       c.rotate(tau/27)
       line(i<13?'#8c9ca1':'#455d68',1.51,16.5,0,20.2,0)
     }
     line('#99a3a2',1.27,-12,3,6,15);line('#8da7a1',1.4,-11,6,8,17)
     c.restore()
     // Twisted foil with a sun-faded strip and split serrated end.
     c.save();c.translate(32,-32)
     piece('#454342',[-21,-24,19,-21,14,-5,22,9,18,26,-4,23,-19,25,-15,2,-22,-10])
     piece('#b3b2a9',[-21,-24,18,-20,13,-5,19,8,16,24,-1,19,-17,23,-12,-2,-19,-9])
     piece('#684737',[-20,-17,8,-13,-3,3,-13,6,-12,-1])
     piece('#a34a2c',[-17,-12,-6,-16,13,-8,-6,4])
     piece('#e4d8c5',[-19,-19,-2,-22,15,-18,6,-11])
     piece('#726254',[-12,5,-1,-3,15,22,2,18])
     piece('#dcd8cd',[13,-5,-1,4,17,11])
     piece('#868582',[-14,8,7,6,-8,20])
     for(let i=0;i<8;i++)line('#575756',1.15,-15+4*i,20,-14+4*i,24)
     c.restore()
     // Corner torn off a kraft sleeve. One fold remains much lighter.
     c.save();c.translate(-32,32)
     piece('#806a47',[-21,-24,8,-18,17,-11,15,4,22,23,-7,25,-18,15,-15,2,-22,-8])
     piece('#cfad7d',[-20,-23,8,-17,15,-10,14,3,20,21,-6,24,-16,14,-14,1,-20,-8])
     piece('#ae8659',[-20,-14,1,-3,-16,14,-14,0])
     piece('#e6cf9e',[-16,13,1,-4,20,21,3,13])
     line('#82583f',2.8,-11,-17,13,-8)
     line('#82583f',1.3,-13,-14,11,-5)
     c.restore()
     c.save();c.translate(32,32);c.scale(.5,.5);fragments(15);c.restore()
   }
   for(let i=0;i<16;i++){
     c.save();c.translate((i%4)*128+64,floor(i/4)*128+64)
     c.lineJoin=c.lineCap='round'
     if(i<12)leaf(i)
     else if(i===12)twig()
     else if(i===13)slip()
     else if(i===14)fragments(i)
     else verge()
     c.restore()
   }
 })
 paper.name='Pavement · leaves, twigs and curb debris'
 return paper
}

// A short pressure pulse follows the actual direction of travel, including
// reversing and sliding. The driver, taxi and hired bicycle are mutually
// exclusive. Never retain a vehicle or turn each trace into a physics body.
function slipstream(k){
 const origin=new k.T.Vector4(0,0,0,0),path=new k.T.Vector4(),wind=new k.T.Vector2()
 const wake={value:origin},direction={value:path},breeze={value:wind}
 let last=-1,power=0,coast=0
 function stop(){last=-1;origin.w=power=coast=0}
 function update(wet){
   const car=k.playerCar,bike=!car&&k.bikeRide?.riding?k.bikeRide.bike:null
   if(k.flying||wet>=.74||!bike&&(!car?.active||car.parked||car.boarding)){
     if(last>=0)stop()
     return
   }
   const v=bike||car,t=k.time?.value??0,dt=t-last
   const y=bike?bike.ground:car.y
   if(!Number.isFinite(v.x+v.z+y+t+v.speed)){stop();return}
   if(dt<0||dt>.43||(v.x-origin.x)**2+(v.z-origin.z)**2>100)stop()
   const elapsed=last<0?0:dt
   last=t
   const drift=bike?0:car.drift||0,speed=sqrt(v.speed*v.speed+drift*drift)
   const threshold=bike?1.05:1.82
   if(speed>threshold){
     const x=bike?sin(v.yaw):car.fx,z=bike?-cos(v.yaw):car.fz
     const dx=(x*v.speed-z*drift)/speed,dz=(z*v.speed+x*drift)/speed
     if(!Number.isFinite(dx+dz)){stop();return}
     const pressure=min(1,(speed-threshold)/(bike?5.14:11.38))
     const target=bike?.61*pressure:pressure
     power=target+max(0,power-target)*max(0,1-10*elapsed)
     const lead=bike?1.12:1.64
     origin.set(v.x+lead*dx,y,v.z+lead*dz,0)
     // Peak just aft of the axle. Time to settle is about half a second
     // at cruising speed, with a narrower, shorter wake on a bicycle.
     const span=bike?1.72+.41*min(speed,9):3.35+.45*min(speed,22)
     const width=bike?.92+.58*pressure:2.28+1.78*pressure
     path.set(dx,dz,1/span,1/width)
     coast=min(3.7,speed*.25)
   }else if(power>0){
     // A hard stop sheds the remaining gust instead of freezing the
     // pieces in mid-air. Pausing the world also pauses this decay.
     const d=min(elapsed,.1)*coast
     origin.x+=d*path.x;origin.z+=d*path.y
     power*=Math.exp(-15*elapsed)
     if(power<.002)power=0
   }else return
   const air=k.weather?.velocity
   wind.set(max(-.009,min(.009,(air?.x||0)*.004)),max(-.009,min(.009,(air?.y||0)*.004)))
   origin.w=power*(1.-wet/.74)**2
 }
 return {wake,direction,breeze,update,stop}
}

// One interleaved instance per trace, shared fold topology. A darkened
// contact and gently lifted tips keep an edge on a leaf when seen down a
// long pavement. Both measured grade derivatives are applied before curl.
function renderer(k){
 const {T}=k,eco=k.eco,limit=eco?924:2600
 const g=new T.InstancedBufferGeometry(),p=[],n=[],uv=[],index=[]
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const a=j*3+i,u=i*.5,t=j/3
   p.push(u-.5,(i===1?.04:.43)+1.7*(t-.43)**2,t-.5)
   n.push((i-1)*-.12,.98,(t-.43)*-.25)
   uv.push(u,1.-t)
   if(j<3&&i<2)index.push(a,a+3,a+1,a+1,a+3,a+4)
 }
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const data=new T.InstancedInterleavedBuffer(new Float32Array(12*limit),12)
 data.setUsage(T.DynamicDrawUsage)
 for(const [i,key] of ['trBase','trScale','trMaterial'].entries())
    g.setAttribute(key,new T.InterleavedBufferAttribute(data,4,4*i))
 const map=litter(k),wet={value:0},autumn=k.autumn||{value:0}
 const season=window.CityCrownLayout?.season
 const gust=slipstream(k)
 const mat=new T.MeshLambertMaterial({map,alphaTest:.382,side:T.FrontSide})
 mat.customProgramCacheKey=()=> 'city-floor-trace-c'+(eco?'-eco':'')
 mat.userData.noShadow=true
 mat.onBeforeCompile=s=>{
   s.uniforms.trWake=gust.wake;s.uniforms.trPath=gust.direction;s.uniforms.trWind=gust.breeze
   s.uniforms.trWet=wet;s.uniforms.trAutumn=autumn
   s.vertexShader='attribute vec4 trBase,trScale,trMaterial;varying vec3 trLeaf;varying vec4 trDye;uniform float trWet,trAutumn;uniform vec4 trWake,trPath;uniform vec2 trWind;\n'+
     (season?.pigment||'')+s.vertexShader
   .replace('#include <uv_vertex>',`
     #include <uv_vertex>
     float trId=trMaterial.x;
     float trCode=floor(trMaterial.w),trVar=fract(trMaterial.w);
     vec2 trUV=.014+vMapUv*.972;
     if(trId>14.5)trUV=.5*(trUV+vec2(mod(trCode,2.),1.-floor(trCode*.5)));
     vMapUv=(vec2(mod(trId,4.),3.-floor(trId*.25))+trUV)*.25;
   `)
   .replace('#include <beginnormal_vertex>',`
      float trC=cos(trBase.w),trS=sin(trBase.w);
      mat2 trBasis=mat2(trC,-trS,trS,trC);
      float trCurl=1.-.64*trWet;
      vec2 trN=trBasis*normal.xz*trCurl-trScale.zw;
      // Only dry foliage, a thermal slip, foil and torn paper can lift.
      // The pressed cap, twigs, gravel, grit and saturated pieces stay put.
      vec2 trSlip=vec2(0.),trBank=vec2(0.);
      float trLift=0.;
      if(trWake.w>0.&&(trId<11.5||trId==13.||(trId==15.&&trCode>0.&&trCode<3.))){
        vec3 trDelta=trBase.xyz-trWake.xyz;
        float trLag=-dot(trDelta.xz,trPath.xy)*trPath.z;
        vec2 trSide=vec2(-trPath.y,trPath.x);
        float trOut=dot(trDelta.xz,trSide)*trPath.w;
        if(trLag>0.&&trLag<1.&&abs(trOut)<1.){
          float trGap=abs(trDelta.y-dot(trDelta.xz,trScale.zw));
          float trSeed=fract(3.31*trVar+.723*trBase.w);
          float trFree=trId<11.5?smoothstep(.52,.945,trSeed):(trId==15.&&trCode==1. ? .67 : 1.);
          float trAge=trLag*(1.+.26*trVar);
          float trKick=trWake.w*trFree*(1.-smoothstep(.38,.94,trGap))*
                    (1.-smoothstep(.32,1.,abs(trOut)))*smoothstep(0.,.31,trAge)*(1.-smoothstep(.31,1.,trAge));
          float trWave=sin(13.4*trAge+6.283*trVar);
          trBank=trKick*(trSide*(.432*trWave)+trPath.xy*(.13-.28*trLag));
          trSlip=trKick*(trWind+trSide*(.021*clamp(5.*trOut,-1.,1.)+.008*trWave)+trPath.xy*(.019-.014*trLag));
          trLift=trKick*(.123+.023*trWave);
          trN-=trBank;
        }
      }
      vec3 objectNormal=normalize(vec3(trN.x,normal.y,trN.y));
   `)
   .replace('#include <begin_vertex>',`
      vec3 transformed=trBase.xyz;
      float trKeep=1.-smoothstep(${eco?'8.,14.':'14.,22.'},distance(cameraPosition,trBase.xyz));
      // The fractional component remains the tint seed. Codes 9–15
      // belong to the additional bank of newly fallen leaves.
      float trNew=step(8.5,trCode);
      trKeep*=mix(1.,smoothstep(.027+.557*trVar,.381+.591*trVar,trAutumn),trNew);
      vec2 trD=trBasis*(position.xz*trScale.xy*trKeep);
      transformed.xz+=trD;
      transformed.y+=dot(trScale.zw,trD)+trKeep*position.y*trMaterial.z*trCurl;
      // Project horizontal travel onto the same measured grade. Banking
      // tilts each folded tip with its normal and remains above the road.
      transformed.xz+=trSlip*trKeep;
      transformed.y+=dot(trBank,trD)+trKeep*(trLift+dot(trScale.zw,trSlip));
      trLeaf=vec3(1.,.91+.155*trVar,.86+.211*trVar)*trMaterial.y;
      trLeaf*=(.836+.261*position.y)*(1.-.264*trWet);
      trDye=vec4(0.);
      if(trId<11.5&&trCode>.5&&trAutumn>.001){
        vec3 ink=${season?.pigment?'forestColour(vec3(.131),mod(trCode,8.),max(.654,trAutumn),trVar-.5,.59)':'vec3(.282,.132,.021)'};
        trDye=vec4(ink,.805*max(trNew,smoothstep(.142,.958,trAutumn)));
      }
   `)
   s.fragmentShader='varying vec3 trLeaf;varying vec4 trDye;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
         #include <color_fragment>
         float trShade=clamp(dot(diffuseColor.rgb,vec3(.968,2.481,.271)),.039,1.84);
         diffuseColor.rgb=mix(diffuseColor.rgb,trDye.rgb*trShade,trDye.a)*trLeaf;
      `)
 }
 const mesh=new T.Mesh(g,mat)
 mesh.name='Street edges · fallen leaves and twigs'
 mesh.frustumCulled=mesh.matrixAutoUpdate=mesh.visible=false
 mesh.receiveShadow=true;mesh.castShadow=false;g.instanceCount=0
 k.scene.add(mesh)
 return {g,data,mesh,limit,wet,gust,free(){mesh.removeFromParent();map.dispose();g.dispose();mat.dispose()}}
}

function patch(k,c,X,Z){
 const out=[],r=k.rng(imul(X+463,73856093)^imul(Z-155,19349663)^0xb34522)
 const roll=r(),w=k.world,ground=k.height??(()=>0),eco=k.eco
 const trees=[],edge=[],floorAt=c.groundAt??=CityGeometry.surfaceGrid(c.data.g)
 const drains=c.inletFrames?.filter(q=>abs(X+4-q.x)<5.4&&abs(Z+4-q.z)<5.4)
 const measure=(x,z)=>floorAt((x-c.x)*100,(z-c.z)*100)
 for(const t of c.data.d?.t||[]){
   const [u,v]=t
   if(abs(X+4-u)<=11&&abs(Z+4-v)<=11)trees.push(t)
 }
 // Locate the long banks bordering flags and the small curves of park
 // paths. Sample both sides later so curb-ramp cuts stay clear.
 for(const [s,p,,E] of c.data.g||[]){
   if(s!==1&&s!==3&&s!==5)continue
   for(let j=0;j<E.length;j+=2){
     const a=2*E[j],b=2*E[j+1]
     const x=c.x+p[a]*.01,z=c.z+p[a+1]*.01
     const u=c.x+p[b]*.01,v=c.z+p[b+1]*.01
     if(min(x,u)>X+9.5||max(x,u)<X-1.5||min(z,v)>Z+9.5||max(z,v)<Z-1.5)continue
     const D=hypot(u-x,v-z)
     if(D<.32)continue
     const dx=(u-x)/D,dz=(v-z)/D
     const t=max(0,min(D,dx*(X+4-x)+dz*(Z+4-z)))
     if(hypot(X+4-x-t*dx,Z+4-z-t*dz)<6.67)edge.push([x,z,dx,dz,t,D,s])
   }
 }
 const thick=trees.length>0
 if(!thick&&(!edge.length||roll<.51))return null
 const madison=window.MadisonGardenMask?.(X+4,Z+4)
 const keep=eco?.48:1
 const species=window.CityCrownLayout?.season?.planted
 let slipKept=false,scrapKept=false
 // Skip the crease of a grade change, submerged ground, entry thresholds,
 // picnic fabrics and the bespoke plaza above a municipal polygon.
 function trace(x,z,wind,size,kind,verge=false,family=0){
   if(x<X||x>=X+cell||z<Z||z>=Z+cell||x<c.x+.14||x>c.x+159.86||z<c.z+.14||z>c.z+159.86)return
   if(eco&&r()>.54)return
   const m=measure(x,z),road=m===-.145,turf=m===-.173
   if(!(turf||m===0||m===.007||m===-.158||road&&verge))return
   if(family>8&&!road)return
   if(k.shared.cityRamp?.(x,z,0)||window.CityPicnics?.covers?.(x,z))return
   const H=ground(x,z),Y=H+m
   let h=Y
   const top=w.marks.step(x,z,H+1.655)
   if(top!==null&&abs(top-Y)>.0009){
     if(!madison||abs(top-12.632)>.002)return
     h=top
   }
   // Drier bits land together. Fewer woody pieces make it into the
   // open lawn and the travelled centre of a walk.
   let id=kind
   if(id==null){
     const u=r()
     id=u<.088?12+(r()>.5?1:0):u<.235?(r()>.236?14:15):floor(12*r())
   }
   if(road&&id>13&&r()<.38)return
   // Very few scraps lodge at a street gutter. Keep green space,
   // garden paths and the open sidewalk clear. Reuse the twig draw and
   // dimensions to preserve the random stream and spacing of all traces.
   if(id===13&&!(!slipKept&&verge&&road&&roll>.45))id=12
   const twig=id===12||id===13,chip=id>=14
   let L=size*(twig?.137+r()*.136:chip?.079+r()*.103:.081+r()*.098)
   let W=L*(twig?.49+r()*.21:chip?.57+r()*.42:id<4?.86+r()*.17:id<8?.49+r()*.2:.62+r()*.18)
   let code=id<12?family:0
   if(id===15){
     code=road&&verge&&!scrapKept&&roll>.374?floor(roll*13)%3:3
     if(code===0)W=L=.052
     if(code===1){L=.108*size;W=L*.637}
     if(code===2){L=.124*size;W=L*.534}
   }
   // The metal grate is 3.5 mm higher than the asphalt. Keep curled
   // leaves on the shoulder, away from its apertures and the curb throat.
   if(road&&drains)for(const q of drains){
     const dx=x-q.x,dz=z-q.z
     if(abs(q.a*dx+q.b*dz)<.449+.68*L&&abs(q.i*dx+q.j*dz)<.301+.68*L)return
   }
   const angle=wind+(r()-.5)*2.63
   const u=.49*L*sin(angle),v=.49*L*cos(angle),a=.42*W*cos(angle),b=-.42*W*sin(angle)
   if(measure(x+u,z+v)!==m||measure(x-u,z-v)!==m||measure(x+a,z+b)!==m||measure(x-a,z-b)!==m)return
   const U=ground(x+.12,z),V=ground(x-.12,z),A=ground(x,z+.12),B=ground(x,z-.12)
   if(abs((U+V)-2*H)>.0031||abs((A+B)-2*H)>.0031||abs(U-V)+abs(A-B)>.075)return
   for(let j=0;j<out.length;j+=12)if(abs(x-out[j])<.088&&abs(z-out[j+2])<.088)return
   let fold=id===13?.013:twig?.0039:chip?.0024:L*(.031+.104*r()**2)
   if(id===13)slipKept=true
   if(id===15&&code<3){scrapKept=true;fold=code===0?.0011:code===1?.016:.008}
   const brightness=(turf?.896:road?.864:1)*(.601+.65*r())
   out.push(x,h+.0018+.0012*r(),z,angle,W,L,(U-V)/.24,(A-B)/.24,id,brightness,fold,code+min(.999997,r()))
 }
 // Scattered older leaves at the crown perimeter. Ages and species are
 // mixed, with the heaviest deposition close to each surveyed trunk.
 if(thick){
   for(let i=0;i<81*keep;i++){
     const x=X+cell*r(),z=Z+cell*r()
     let best=100,t
     for(const q of trees){
       const d=(x-q[0])**2+(z-q[1])**2
       if(d<best){best=d;t=q}
     }
     if(!t||best<(.17+t[2]*.57)**2)continue
     const under=max(0,1-best/((3.06+min(t[2],.61)*5.6)**2))
     if(r()>.054+.45*under*under)continue
     const kind=t[3]===6&&r()<.48?floor(4*r()):null
     const a=1.36+sin(z*.53+x*.33)+r()*4.6
     trace(x,z,a,.71+.43*r(),kind,false,species?.(t[3])??3)
     if(under>.56&&r()<.19)for(let j=0;j<3;j++){
       trace(x+.71*r()-.36,z+.71*r()-.36,a,.63+.4*r(),j===1?14:kind)
     }
   }
 }
 for(const [x,z,a,b,s,L,surface] of edge){
   const lo=max(0,s-6.32),hi=min(L,s+6.32),bank=(surface===3?1.18:1)*(thick?1:.38)
   const n=floor(((hi-lo)*bank*(.68+roll*.89)+r())*keep)
   for(let i=0;i<n;i++){
     const t=lo+r()*(hi-lo),d=(r()>.52?-1:1)*(.106+.749*r()**2)
     const u=x+t*a+b*d,v=z+t*b-a*d,A=Math.atan2(a,b)
     trace(u,v,A,.7+r()*.45,null,true)
     if(r()<.28)for(let j=0;j<3;j++){
       const l=r()*.79-.4,q=.148*r()-.074
       trace(u+l*a+b*q,v+l*b-a*q,A,.588+r()*.32,j===1?14:null,true)
     }
   }
 }
 // On a few tree-lined corners, runoff strands a small drift at the
 // upstream edge. Seed by inlet so adjacent cells agree on the bank.
 if(thick&&drains)for(const q of drains){
   const seed=imul(Math.round(q.x*100),73856093)^imul(Math.round(q.z*100),19349663)
   const spin=k.rng(seed)
   if(spin()>.56)continue
   const rise=ground(q.x+q.a,q.z+q.b)-ground(q.x-q.a,q.z-q.b)
   const sign=abs(rise)>.011?Math.sign(rise):spin()>.5?1:-1
   const angle=Math.atan2(q.a,q.b)
   for(let i=0,n=4+floor(7*spin());i<n;i++){
     const u=sign*(.525+.586*spin()**2),v=.292-.384*spin()**2
     trace(q.x+u*q.a+v*q.i,q.z+u*q.b+v*q.j,angle,.54+.311*spin(),i%5===4?14:null,true)
   }
 }
 // Store a contiguous seasonal tail after the permanent traces. A
 // weather change can reveal it without rebuilding the surveyed cell.
 // Each bank must face asphalt across a real sidewalk edge. A garden
 // path or courtyard is never treated as a street gutter.
 const permanent=out.length
 if(thick){
   let banks=0
   for(const [x,z,a,b,s,L,surface] of edge){
     if(surface!==1||L<1.18||banks>=2)continue
     const t=max(.431,min(L-.431,s+(r()-.5)*min(L,4.53)))
     const u=x+a*t,v=z+b*t
     if(u<X||u>=X+cell||v<Z||v>=Z+cell)continue
     const left=measure(u+b*.27,v-a*.27),right=measure(u-b*.27,v+a*.27)
     const sign=left===-.145&&right===0?1:right===-.145&&left===0?-1:0
     if(!sign)continue
     let best=81,tree
     for(const q of trees){
       const d=(q[0]-u)**2+(q[1]-v)**2
       if(d<best){best=d;tree=q}
     }
     if(!tree)continue
     const family=species?.(tree[3])??3
     if(!family)continue
     banks++
     const angle=Math.atan2(a,b),span=min(2.14,L*.53)
     const count=floor((12+(1.-best/81)*17)*keep)
     for(let i=0;i<count;i++){
       const along=span*(r()+r()-1),outward=sign*(.088+.396*r()**2)
       const leaf=tree[3]===6?floor(r()*4):floor(r()*12)
       trace(u+a*along+b*outward,v+b*along-a*outward,angle,.663+.643*r(),leaf,true,8+family)
     }
   }
 }
 if(!out.length)return null
 const packed=new Float32Array(out)
 return {all:packed,summer:permanent===out.length?packed:packed.subarray(0,permanent)}
}

// Only the nearest warning fields warrant actual 5 mm geometry. The
// centres and pitches are the same as the pavement shader, which still
// handles anti-aliasing and low-angle detail on every distant landing.
function tactile(k){
 const T=k.T,limit=k.eco?1:2,radius=k.eco?2.8:4.05
 let version,mesh,g,material,frame,colour,panels=[],xp=Infinity,zp=Infinity
 const stop=()=>{if(mesh)mesh.visible=false;panels=[];xp=Infinity}
 function prime(){
   const sides=k.eco?7:9
   g=new T.CylinderGeometry(.0084,.0169,.0059,sides)
   g.setDrawRange(0,sides*9) // shoulders and caps only
   // Feet collect dirt where water dries in the shadow of each stud.
   // Shoes polish the crown. This stays in the same instanced draw.
   const p=g.attributes.position,n=g.attributes.normal
   const finish=new T.BufferAttribute(new Float32Array(p.count*3),3)
   for(let i=0;i<p.count;i++){
     const warm=p.getY(i)<0 ? .45 : n.getY(i)>.99 ? 1.139 : .884
     finish.setXYZ(i,warm,warm*1.003,warm*(warm<.6 ? .881 : .997))
   }
   g.setAttribute('color',finish)
   // At the exact contact ring, let the ramp win a tied depth sample
   // in either render order. This keeps both surfaces at true height.
   material=new T.MeshStandardMaterial({roughness:.533,vertexColors:true,depthFunc:T.LessDepth})
   material.userData.noShadow=true
   mesh=new T.InstancedMesh(g,material,320*limit)
   mesh.name='Crosswalks · truncated warning domes'
   mesh.matrixAutoUpdate=mesh.frustumCulled=false
   mesh.receiveShadow=true
   frame=new T.Matrix4();colour=new T.Color()
   k.scene.add(mesh)
 }
 function update(x,z,alt){
   const fitter=k.shared?.cityRamp
   if(!fitter?.panels||alt>3.63||alt<-.41){if(mesh?.visible)stop();return}
   if(version===fitter.version&&(x-xp)**2+(z-zp)**2<.28**2)return
   version=fitter.version
   xp=x;zp=z
   const tiles=[],pool=[]
   for(let U of [x-radius-1,x+radius+1])for(let V of [z-radius-1,z+radius+1]){
     const list=fitter.panels(U,V)
     if(!list||tiles.includes(list))continue
     tiles.push(list)
     for(let r of list){
       if(r.shared||r.style==null)continue
       if(r.modules){
          for(const q of r.modules){
             const d=(x-q.x-q.i*.506)**2+(z-q.z-q.j*.506)**2
             if(d<radius*radius)pool.push({d,r:q})
          }
          continue
       }
       const d=(x-r.x-r.i*.506)**2+(z-r.z-r.j*.506)**2
       if(d<radius*radius)pool.push({d,r})
     }
   }
   pool.sort((a,b)=>a.d-b.d)
   const show=pool.slice(0,limit).map(q=>q.r)
   if(panels.length===show.length&&show.every(p=>panels.includes(p)))return
   panels=show
   if(!show.length){if(mesh)mesh.visible=false;return}
   if(!mesh)prime()
   const height=k.height||(()=>0)
   let n=0
   for(const r of show){
     const base=r.plaza ? .007 : 0
     const grade=(fitter.lip+base)/(fitter.depth-fitter.toe)
     const count=[10,12,16,12][r.style],pitch=[.0664,.0551,.0454,.0584][r.style]
     const c=r.palette===2?[.727,.699,.645]:r.palette===1?[.446,.081,.044]:[.351,.042,.029]
     const x=r.x+.506*r.i,z=r.z+.506*r.j
     const hx=(height(x+.15,z)-height(x-.15,z))/.3+grade*r.i
     const hz=(height(x,z+.15)-height(x,z-.15))/.3+grade*r.j
     const random=k.rng(imul(Math.round(x*100),7733537)^imul(Math.round(z*100),93203))
     // A later street survey can crop a corner, or remove its sidewalk
     // outright. Check the envelope as the panel enters the near set.
     // Only a clipped panel needs a test at each individual stud.
     const measure=k.world?.measure
     const offWalk=(u,v)=>measure?.(Math.fround(r.x+r.a*u+r.i*v),Math.fround(r.z+r.b*u+r.j*v))<0
     const end=(.369+.5*(count-1)*pitch)*r.square
     const clipped=offWalk(-end,.2504)||offWalk(end,.2504)||offWalk(-end,.7616)||
                   offWalk(end,.7616)||offWalk(0,.506)
     for(let sign of [-1,1])for(let i=0;i<count;i++){
       const u=(sign*.369+(i+.5-.5*count)*pitch)*r.square
       for(let j=0;j<10;j++){
         const v=.506+(j-4.5)*.0568
         const X=r.x+r.a*u+r.i*v,Z=r.z+r.b*u+r.j*v
         // Match the instance matrix precision in northern Manhattan.
         if(clipped&&measure(Math.fround(X),Math.fround(Z))<0)continue
         const Y=height(X,Z)+base+grade*(v-fitter.depth)+.00205
         frame.set(1,-hx,0,X,hx,1,hz,Y,0,-hz,1,Z,0,0,0,1)
         mesh.setMatrixAt(n,frame)
         mesh.setColorAt(n++,colour.setRGB(c[0],c[1],c[2]).multiplyScalar(.768+.329*random()))
       }
     }
   }
   mesh.count=n
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   mesh.visible=n>0
 }
 return {update,stop,dispose(){if(mesh){mesh.removeFromParent();mesh.dispose();g.dispose();material.dispose()}}}
}

window.CityGroundTrace=function(k){
 const studs=tactile(k)
 const pool=new Map(),stats={squares:0,visible:0,peak:0,builds:0}
 const far=k.eco?14:22,diagonal=(far+7.6)**2,N=CityGeo.unit
 let buf,cx=1e7,cz=1e7,settled=false,target=[],queue=[],fallen=false
 function update(){
   const w=k.world,eye=k.eye,{x,z}=eye,alt=eye.y-(k.height?.(x,z)||0)
   if(alt>far||alt<-.54||!w||!Number.isFinite(x+z)){
     if(buf){buf.mesh.visible=false;buf.gust.stop()}
     studs.stop()
     // Patches point at the full tile, including the street meshes.
     // A high flight can retire every tile below the departure point
     // without ever re-entering the small ground-level pruning ring.
     if(cx!==1e7){
       pool.clear();target.length=queue.length=0
       stats.squares=stats.visible=0
     }
     settled=false;cx=1e7;return
   }
   studs.update(x,z,alt)
   // Assemble only the next small ring. Near faces win the frame budget
   // on a jump, and a stationary frame does no work after the queue closes.
   if((x-cx)**2+(z-cz)**2>2.35**2||settled&&target.some(p=>!p.c||p.c.dead)){
     cx=x;cz=z;target=[];queue=[];settled=false
     const ix=floor(x/cell),iz=floor(z/cell),span=k.eco?3:4
     for(let j=iz-span;j<=iz+span;j++)for(let i=ix-span;i<=ix+span;i++){
       const X=i*cell,Z=j*cell,d=(X+4-x)**2+(Z+4-z)**2
       if(d>diagonal)continue
       const id=floor(X/N)+'_'+floor(Z/N),key=i*10000+j
       const q=pool.get(key)
       const p=q&&!q.c?.dead?q:{X,Z,id,key}
       p.d=d;target.push(p)
       if(p.data===undefined)queue.push(p)
     }
     queue.sort((a,b)=>a.d-b.d);target.sort((a,b)=>a.d-b.d)
     for(const [id,q] of pool)if(q.c.dead||(q.X-x)**2+(q.Z-z)**2>46**2)pool.delete(id)
   }
   const autumn=(k.autumn?.value||0)>.001
   if(buf){
     buf.wet.value=max(k.atmosphere?.wet||0,k.atmosphere?.rain||0)
     buf.gust.update(buf.wet.value)
   }
   if(settled&&fallen===autumn)return
   const now=performance.now()
   if(!buf){buf=renderer(k);return}
   let redo=fallen!==autumn
   fallen=autumn
   for(let i=0;i<queue.length;){
     const p=queue[i],c=w.live.get(p.id)
     if(c&&(!c.data||!c.group)){i++;continue}
     queue.splice(i,1)
     if(!c){
       // Some map and coastline squares have no ground carrier.
       p.c={dead:false};continue
     }
     p.c=c;p.data=patch(k,c,p.X,p.Z);pool.set(p.key,p)
     stats.builds++;redo=true
     if(performance.now()-now>.94)break
   }
   settled=!queue.length
   if(!redo&&!settled)return
   const {data,g,mesh,limit}=buf
   let used=0
   for(let p of target){
     if(!p.data||p.c.dead)continue
     const cards=autumn?p.data.all:p.data.summer
     if(!cards.length)continue
     const left=limit*12-used
     if(left<=0)break
     const f=cards.length>left?cards.subarray(0,left):cards
     data.array.set(f,used);used+=f.length
   }
   if(used){
     data.clearUpdateRanges?.();data.addUpdateRange?.(0,used);data.needsUpdate=true
   }
   g.instanceCount=stats.visible=used/12
   mesh.visible=!!used
   stats.squares=pool.size;stats.peak=max(stats.peak,performance.now()-now)
 }
 return {update,stats,dispose(){pool.clear();buf?.free();studs.dispose()}}
}
})()
