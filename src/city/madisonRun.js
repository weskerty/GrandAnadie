// Jemmy’s Run. 2022 renovation, SWA/Balsley. Geometry and texture artwork
// are original. Interpretive placement on the district's existing footprint.
// https://commercial.unilock.com/projects/parks/jemmys-dog-run-madison-square-park/
// https://madisonsquarepark.org/park/park-guide/location/dog-run/
// https://www.benjisguidetonyc.com/blog/jemmys-dog-run-manhattan
;(()=>{
let walls=[],hills=[]
const {PI,cos,sin,atan2,floor,round,min,max,abs,hypot,sqrt}=Math,tau=2*PI,S=[-1,1]
const level=.019,split=-165
// Local registration to NYC DoITT 2024 ortho. The southern enclosure
// turns with the path. Keep the trees measured by Parks in their wells.
const run=[[-8.97,-193],[-6.43,-195.4],[-2.92,-194.95],[.18,-192.44],[5.19,-184.12],[8.23,-178.93],[14.09,-168.08],[15.42,-163.86],[15.24,-159.06],[13.82,-151.32],[12.3,-147.89],[9.83,-145.48],[5.6,-145.58],[2.65,-146.92],[.5,-151.63],[-1.05,-156.18],[-2.65,-160.7],[-4.56,-167.63],[-6.07,-174.8],[-7.02,-180.19],[-8.77,-186.55]]
const paving=[run[3],[-2.02,-195.86],[-4.61,-201.87],[-2.93,-204.41],[2.75,-204.41],[4.69,-200.57],[7.61,-196.02],[15.6,-183.79],[23.07,-171.78],[22.72,-168.31],[20.32,-165.32],[15.24,-163.05],run[7],run[6],run[5],run[4]]
const spur=[[-2.96,-154.75],[.76,-154.75],[1.41,-151.1],[-2.26,-151.1]]
const outside=[...run.slice(0,3),...paving.slice(0,-4),...run.slice(7)]
const edge=outside.map(([ax,az],i)=>{
 const [bx,bz]=outside[(i+1)%outside.length],dx=bx-ax,dz=bz-az,l=hypot(dx,dz)
 return {ax,az,bx,bz,dx:dx/l,dz:dz/l,l}
})
function walk(x,z){
 if(x< -11||x>25||z< -206||z> -144)return null
 if(CityGeo.contains(run,x,z))return level
 if(CityGeo.contains(spur,x,z))return .012
 if(CityGeo.contains(paving,x,z))return .014
 for(let i=0;i<edge.length;i++){
  const q=edge[i],a=x-q.ax,b=z-q.az,v=a*q.dz-b*q.dx
  if(v<0||v>.624)continue
  const u=a*q.dx+b*q.dz
  if(u<0||u>q.l)continue
  const h=i>=3&&i<paving.length?.014:level
  const ramp=h-(h+.185)*v/.624
  // Paving abutting the outer sidewalk needs a flush lip.
  if(ramp<0&&measure){
   const a=runOrigin(x,z)
   if(measure(a[0],a[1])===0)return 0
  }
  return ramp
 }
 return null
}
let runOrigin=()=>[0,0],measure=null
const pups=[[7.528,-166.47,0,.9],[1.57,-180.46,-1.39,1.01],[6.48,-154.38,-1.06,.511]]
const benches=[[-6.358,-188.04,PI/2],[-4.748,-188.04,-1.36],[11.317,-170.928,-1.057],
  [10.18,-172.99,-1.06],[5.941,-147.323,PI],[3.053,-157.429,1.617]]
const roundSeats=[[-3.4,-177.3],[-1.2,-167.4],[3.7,-183.1]]
function block(x,z){
 if(x< -10||x>17||z< -204||z> -143)return false
 for(const [a,b,u,v,c,s] of hills){const h=x-a,d=z-b;if(((c*h-s*d)/u)**2+((s*h+c*d)/v)**2<1)return true}
 for(const [a,b,u,v,r,inv] of walls){
  const h=x-a,d=z-b,t=min(1,max(0,(u*h+v*d)*inv))
  if((h-u*t)**2+(d-v*t)**2<r)return true
 }
 return false
}
window.MadisonRun=function({k,b,lod,near,far,fine,m,rnd,T,B,G,R,pose,flat,front,temp,vec,drop,sign,cap,card,face,ring,lathe,column,seam,fixed,origin,dogrun,apron,beds,plazaPoles,X,Z,A,greyPlanter,iron,black,blue,onyx,red,bronze,copper,gold,khaki,bronzed,granite,gray,light,buff,pale,bone,slate,pewter,lime,wood,soil,leaf,pine,board,sky}){
 runOrigin=origin;measure=k.world?.measure
 const woodA=0xa27756,woodB=0x956648,steel=0x293031,top=0x444642
 const fixtures=[],mounds=[]
 function barrier(x,z,u=x,v=z,r=.172){
  const a=u-x,c=v-z
  fixtures.push([x,z,a,c,r*r,1/(a*a+c*c||1)])
 }
 const phases=k.phases||((...steps)=>{for(const step of steps)step()})
 function runPaving(){
   if(m.run)return
   // This is the only receiver surface that needs CPU pixels. Keep
   // the raster in system memory so the read does not wait for an
   // entire frame of shadows on the GPU. Apply the same seeded grain
   // in strips. Never expose a partially finished texture to the renderer.
   let ctx,img,seed=82915
   // Use the kit LCG in a local register in the pixel loop. Retain its
   // final state for the scattered water marks underneath the tap.
   const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const tile=k.tex(384,498,c=>{
    // Eight by twelve staggered hexagons. The dark permeable joint
    // wraps the perimeter of each tile, with worn aggregate at the lip.
    c.fillStyle='#252725';c.fillRect(0,0,384,498)
    for(let col=0;col<8;col++)for(let row=0;row<12;row++){
     const l=80+floor(18*next())
     c.fillStyle='rgb('+l+','+(l+1)+','+(l+3)+')'
     for(let h=0;h<=(col===7?384:0);h+=384)for(let w=0;w<=(row===0?498:0);w+=498){
      const x=(col*48+24*(row%2))-h+24,y=row*41.5+w
      c.beginPath()
      for(let j=0;j<6;j++){
       const a=j*PI/3
       c.lineTo(x+26.9*sin(a),y+26.9*cos(a))
      }
      c.closePath();c.fill()
      c.lineWidth=1.23;c.strokeStyle='#373939';c.stroke()
     }
    }
    ctx=c;img=c.getImageData(0,0,384,498)
   },true)
   if(!img)return contactMap(tile,next) // Geometry-only survey kits skip draw callbacks.
   let from=0
   function runAggregate(){
    const a=img.data,stop=from+384*166*4
    let s=seed
    for(let i=from;i<stop;i+=4){
     const a0=Math.imul(1664525,s)+1013904223>>>0
     const a1=Math.imul(1664525,a0)+1013904223>>>0
     s=Math.imul(1664525,a1)+1013904223>>>0
     const grain=((a0+a1)/4294967296-1)*31+(s>.981*4294967296?45:0)
     a[i]+=grain;a[i+1]+=grain;a[i+2]+=grain
    }
    seed=s
    from=stop
   }
   phases(runAggregate,runAggregate,runAggregate,function runReceiver(){
     ctx.putImageData(img,0,0)
     contactMap(tile,next)
   })
 }
 function contactMap(tile,rng){
   tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(1/2.4,1/3.11);tile.anisotropy=4
   // A small receiver map keeps the planted feet legible under the
   // mature tree canopy, outside direct sunlight and in economy mode.
   const contact=k.tex(256,512,c=>{
    c.fillStyle='#fff';c.fillRect(0,0,256,512)
    c.scale(256/28,512/54);c.translate(11,198)
    function dark(x,z,angle,w,d,opacity){
     c.save();c.translate(x,z);c.rotate(-angle);c.scale(w,d)
     const g=c.createRadialGradient(0,0,0,0,0,1)
     g.addColorStop(0,'rgba(0,0,0,'+opacity+')');g.addColorStop(1,'rgba(0,0,0,0)')
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    for(const [x,z,a,k] of pups){
     dark(x,z,a,.684*k,.329*k,.325)
     for(const u of [-.263,.24])for(const v of [-.082,.082])dark(x+k*(u*cos(a)+v*sin(a)),z+k*(v*cos(a)-u*sin(a)),a,.186,.113,.67)
    }
    for(const [x,z] of [[-3.4,-177.3],[-1.2,-167.4],[-7.9,-181],[7.4,-173.9],[-.5,-161.4],[3.7,-183.1],[-6.8,-190.2],[-2.2,-199.8]])dark(x,z,0,1.15,1.15,.48)
    for(const [x,z,w,d] of [[2.01,-173.21,3.051,7.39],[11.14,-153.27,2.26,4.97],[8.34,-165,1.289,4.454]])dark(x,z,0,w,d,.68)
    for(let i=0;i<69;i++)dark(8.34+1.782*(rng()-.5),split+5.223*(rng()-.5),rng()*3,.11+rng()*.252,.085+rng()*.34,.16)
   })
   m.run=new T.MeshStandardMaterial({map:tile,roughness:.91})
   m.run.customProgramCacheKey=()=>'jemmyFloor1'
   m.run.onBeforeCompile=sh=>{
    sh.uniforms.jemmyContact={value:contact}
    sh.uniforms.jemmyTime=k.time||{value:0}
    sh.fragmentShader='uniform sampler2D jemmyContact; uniform float jemmyTime;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 loc=vMapUv*vec2(2.4,3.11);
      bool wet=loc.y>100.;
      if(wet){
       vec2 q=loc-vec2(.5,640.5);
       float r=length((q+vec2(0.,.477))*vec2(.8,4.9));
       float t=jemmyTime;
       float rip=sin(67.*r-13.*t)*exp(-3.*r);
       float edge=smoothstep(.4,.5,abs(q.x));
       float run=sin(79.*q.y+1.1*sin(42.*q.x+1.55*t)-4.*t);
       float fres=pow(1.-max(0.,dot(normalize(vViewPosition),normalize(vNormal))),3.);
       diffuseColor.rgb=mix(vec3(.064,.113,.117),vec3(.39,.568,.684),fres+.042*run+.18*rip)*(1.-edge*.42);
      }else if(loc.x>60.){
       // Paved apron between the benches and the main diagonal path.
       vec2 stone=mat2(.541,-.841,.841,.541)*(loc-vec2(128.,0.))/vec2(.803,.542);
       stone.x+=mod(floor(stone.y),2.)*.5;
       vec2 ab=abs(fract(stone)-.5),fw=max(fwidth(stone),vec2(.00001));
       vec2 grid=smoothstep(vec2(.488)-fw,.497+fw,ab);
       float split=max(grid.x,grid.y)*(1.-smoothstep(.037,.189,max(fw.x,fw.y)));
       float pigment=fract(52.982*fract(dot(floor(stone),vec2(.06711056,.00583715))));
       float tooth=texture2D(map,vMapUv*3.195).r;
       diffuseColor.rgb=(vec3(.126,.119,.112)+diffuseColor.rgb*.109+tooth*.143)*(.89+pigment*.15-.39*split);
      }else{
       float occlusion=texture2D(jemmyContact,vec2((loc.x+11.)/28.,1.-(loc.y+198.)/54.)).r;
       diffuseColor.rgb*=mix(.13,1.,occlusion);
      }
    `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(wet)roughnessFactor=.287;')
   }
 }
 function surface(){
  ring(run,-.204,level,gray,m.run,j=>j<3||j>6)
  for(const apron of [paving,spur]){
   const h=apron===paving?.014:.012
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(apron.flatMap(([x,z])=>[x,h,z]),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(apron.flatMap(([x,z])=>[x+128,z]),2))
   g.setIndex(T.ShapeUtils.triangulateShape(apron.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse())
   g.computeVertexNormals();k.add(g,m.run)
  }
  // Narrow chamfer returning to the turf. The walking test above uses
  // identical outward normals and the same lower end height.
  for(let i=0;i<edge.length;i++){
   const {ax,az,bx,bz,dx,dz}=edge[i],h=i>=3&&i<paving.length?.014:level
   const u=.624*dz,v=-.624*dx
   face([ax,h,az],[bx,h,bz],[bx+u,-.185,bz+v],[ax+u,-.185,az+v],0x847c74)
   const n=edge[(i+1)%edge.length]
   if(dx*n.dz>dz*n.dx)face([bx,h,bz],[bx+n.dz*.624,-.185,bz-n.dx*.624],[bx+u,-.185,bz+v],[bx,h,bz],0x847c74)
  }
 }
 function notices(){
  if(m.dogsign)return
  const page=k.tex(512,256,c=>{
   c.textAlign='center';c.textBaseline='middle'
   for(let j=0;j<4;j++){
    c.save();c.translate(j*128,0)
    c.fillStyle=['#193929','#18392e','#694b76','#284635'][j];c.fillRect(0,0,128,256)
    c.strokeStyle='#d4ccb8';c.strokeRect(5,5,118,246)
    function t(s,y,h=11){c.font='bold '+h+'px Arial';c.fillStyle='#fffbe9';c.fillText(s,64,y,108)}
    t('MADISON SQUARE PARK',19,9);t(['LARGE','SMALL','JEMMY’S','DOG'][j],50,25);t(['DOG RUN','DOG RUN','DOG RUN','WASTE'][j],76,19)
    if(j<2){
     t('RULES',102,15);t(j?'Up to 25 lbs':'Over 25 lbs',123,14)
     t('Use one gate at a time',151,10);t('Keep gates latched',168,10)
     t('Please clean up',185);t('Leave mounds for dogs',202,10)
     t('NYC PARKS',233,9)
    }else if(j===2){
     t('SUPPORTERS',110,14);t('Thank you',144,14)
     t('for supporting',160);t('Jemmy’s Dog Run',176)
     t('CONSERVANCY',224,10)
    }else{
     t('BAGS',104,19)
     c.fillStyle='#f9eed3';c.beginPath();c.arc(64,180,19,0,tau);c.fill()
     for(let i=0;i<4;i++){c.beginPath();c.ellipse(39+17*i,151+abs(i-1.5)*8,6,9,.14*i,0,tau);c.fill()}
    }
    c.restore()
   }
  })
  m.dogsign=new T.MeshLambertMaterial({map:page})
 }
 function notice(x,z,angle,id,w=.39,h=.652,y=1.106){
  const geo=flat.clone(),uv=geo.attributes.uv
  for(let j=0;j<4;j++)uv.setX(j,(id+.021+uv.getX(j)*.958)/4)
  B(x,y,z,w+.024,h+.024,.027,black,angle)
  pose.makeRotationY(angle).scale(vec.set(w,h,1)).setPosition(x+sin(angle)*.017,y,z+cos(angle)*.017)
  k.add(geo,m.dogsign,pose)
 }
 function cleanup(x,z,a){
  barrier(x,z,x,z,.402)
  G(x,0,z,a,()=>{
   column(0,0,.032,0,1.434,iron,6)
   notice(0,.072,0,3,.211,.316,1.223)
   B(0,.933,.061,.252,.241,.151,board)
   B(0,.914,.142,.139,.049,.018,black)
   B(-.02,.869,.159,.084,.099,.009,0x566c53,0,-.34)
   lathe(0,0,[[.174,.047],[.197,.707],[.216,.714],[.214,.761],[.169,.761],[.152,.616],[0,.612]],12,steel)
   if(fine)for(let j=0;j<12;j++)B(.193*sin(tau*j/12),.397,.193*cos(tau*j/12),.043,.618,.016,iron,tau*j/12)
   lathe(0,0,[[.21,.741],[.22,.767],[.189,.81],[.132,.85],[.128,.794]],12,iron)
  })
 }
 function panel(a,b,door=false){
  const len=hypot(b[0]-a[0],b[1]-a[1])
  if(len<.02)return
  barrier(...a,...b)
  seam(a,b,w=>{
   for(const y of [.113,1.144,1.262])B(0,y,0,w,y===1.262?.041:.028,.037,iron)
   const n=max(1,Math.ceil(w/(fine?.119:.178))),p=max(1,round(w/2.42))
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    // Open-bottom iron pickets. No individual meshes in the scene.
    k.add(m.picket,steel,pose.makeScale(.018,1.219,.018).setPosition(x,.673,0))
   }
   for(let j=0;j<=p;j++){
    if(j===p&&!door)continue
    const x=w*(j/p-.5)
    B(x,.687,0,.063,1.372,.063,steel)
    B(x,1.363,0,.087,.039,.087,top)
    if(fine)B(x,.086,0,.096,.106,.096,iron)
   }
   if(door){
    R(-w*.47,.175,0,w*.471,1.095,0,.014,iron,4)
    for(const y of [.21,1.106])column(-w/2,.033,.036,y-.064,y+.064,pewter,7)
    const e=w*.5
    B(e-.109,1.081,.039,.213,.076,.032,gray)
    B(e-.139,1.074,.08,.126,.026,.048,pewter)
    B(e-.168,1.014,.104,.021,.12,.02,steel)
   }
  })
 }
 function perimeter(){
  if(!m.picket)m.picket=new T.CylinderGeometry(.72,.72,1,3,1,true,PI*.3333)
  const pos=(i,z)=>{const [x,a]=run[i],[u,b]=run[(i+1)%run.length];return x+(u-x)*(z-a)/(b-a)}
  // A pair of open leaves at each airlock. Swing them back against
  // the returns to provide a continuous 1.5 m clear walk through.
  function gate(z,small,side,i){
    const x=pos(i,z),a=pos(i,z+1)-x
    const pt=(s,t)=>[x+t*a-side*s,z+t]
    for(const j of S){
     panel(pt(0,j*.81),pt(0,j*1.382))
     panel(pt(0,j*1.382),pt(2.58,j*1.382))
     panel(pt(2.58,j*1.382),pt(2.58,j*.81))
     for(let e of [0,2.58])B(pt(e,j*.81)[0],.735,pt(e,j*.81)[1],.092,1.451,.092,iron)
    }
    panel(pt(.047,-.822),pt(1.614,-1.206),true)
    panel(pt(2.532,.822),pt(.963,1.199),true)
    const yaw=side*PI/2+atan2(a,1)
    const [u,v]=pt(-.052,-1.128)
    notice(u,v,yaw,small?1:0)
    if(side===1)cleanup(...pt(.451,2.143),-PI/2)
    else cleanup(...pt(.423,2.113),PI/2)
   }
  function span(p,i){
   const q=run[(i+1)%run.length]
   const z=i===3?-187.46:i===14?-153.49:i===19?-184.5:null
   if(z===null){panel(p,q);return}
   const side=i===3?1:-1
   panel(p,[pos(i,z-1.382*side),z-1.382*side])
   gate(z,z>split,side,i)
   panel([pos(i,z+1.382*side),z+1.382*side],q)
  }
  phases(function eastPickets(){
   for(let i=0;i<13;i++)span(run[i],i)
  },function westPickets(){
   for(let i=13;i<run.length;i++)span(run[i],i)
   panel([pos(16,-162.86),-162.86],[pos(6,-166.035),-166.035])
   notice(pos(19,-182.292)-.054,-182.292,-1.3,2,.553,.777,1.005)
  })
 }
 function bench(x,z,yaw,span=1.844){
  const d=span*.5-.098,c=cos(yaw),s=sin(yaw)
  barrier(x-c*d,z+s*d,x+c*d,z-s*d,.387)
  G(x,0,z,yaw,()=>{
   for(const j of S){
    const u=j*(span*.5-.265)
    R(u,.096,-.234,u,.099,.22,.033,steel,5)
    R(u,.087,-.16,u,.416,.14,.042,steel,6)
    R(u,.096,.161,u,.389,-.161,.037,steel,6)
    R(u,.394,.235,u,.394,-.223,.035,steel,6)
    R(u,.344,-.19,u,.875,-.294,.034,iron,6)
    R(u,.416,.163,u,.661,.144,.022,iron,6)
    R(u,.66,.144,u,.66,-.248,.024,iron,6)
   }
   for(let i=0;i<5;i++)B(0,.451,-.178+i*.09,span,.043,.079,i===2?woodA:woodB)
   for(let i=0;i<4;i++)B(0,.565+.088*i,-.196-i*.0174,span,.078,.062,i%2?woodA:woodB,0,-.192)
   B(0,.733,-.19,.258,.06,.009,bronzed,0,-.192)
   if(fine)for(let j of S)B(j*(span*.5-.265),.83,-.211,.017,.017,.009,pewter)
  })
 }
 function circular(x,z){
  barrier(x,z,x,z,1.268)
  for(let i=0;i<12;i++){
   const a=i*tau/12
   G(x,0,z,a,()=>{
    B(0,.397,.907,.506,.051,.068,iron)
    if(!(i%2))B(0,.203,.901,.067,.396,.223,steel)
    for(let j=0;j<4;j++)B(0,.447,.721+j*.116,.373+j*.06,.051,.105,(i+j)%5?woodA:woodB)
   })
  }
 }
 function umbrella(x,z,r){
  barrier(x,z,x,z,.334)
  column(x,z,.049,0,2.979,iron,8)
  lathe(x,z,[[.252,.023],[.235,.071],[.096,.118],[.089,.249],[.043,.259]],8,gray)
  const pt=(a,d,h)=>[x+d*sin(a),h,z+d*cos(a)]
  for(let j=0;j<8;j++){
   const a=j*PI/4,b=a+PI/4
   const u=pt(a,r,2.284),v=pt(b,r,2.284)
   const p=pt(a,.235,2.937),q=pt(b,.235,2.937)
   face(u,v,q,p,j%2?0x90372d:0x973e2e)
   face(p,q,v,u,0x792f27)
   face(u,pt(a,r,2.228),pt(b,r,2.228),v,0x9d4234)
   if(fine){
    R(x,2.89,z,...u,.013,bronzed,4)
    R(x,2.157,z,...pt(a,r*.556,2.558),.015,steel,4)
   }
  }
  lathe(x,z,[[.324,2.947],[.065,3.038],[.051,3.097],[0,3.11]],8,red)
  column(x,z,.081,2.101,2.199,bronzed,6)
 }
 function mound(x,z,w,d,h,angle){
  const n=fine?32:18
  const rings=[[1,.024],[.977,.06],[.887,.27],[.71,.66],[.51,.866],[.267,.966],[0,1]]
  const g=new T.BufferGeometry(),p=[],uv=[],ix=[]
  for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
   const [r,y]=rings[i],a=tau*j/n
   const u=r*w*cos(a)+w*.093*y,v=r*d*sin(a)-d*.145*y
   p.push(u,i?level+y*h:.022,v);uv.push(u,v)
   if(i){
    const b=(i-1)*n+j,c=b+(j===n-1?1-n:1)
    ix.push(b,b+n,c,c,b+n,c+n)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals()
  k.add(g,m.lawn,pose.makeRotationY(angle).setPosition(x,0,z))
  G(x,0,z,angle,()=>{
   for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n
    face([w*cos(a),.034,d*sin(a)],[w*cos(b),.034,d*sin(b)],[(w+.104)*cos(b),.027,(d+.104)*sin(b)],[(w+.104)*cos(a),.027,(d+.104)*sin(a)],pale)
   }
  })
  mounds.push([x,z,w*.92,d*.92,cos(angle),sin(angle)])
 }
 function rill(){
   const x=8.34,z=split,w=.857,d=4.982
   B(x,.052,z,w,.059,d,0x52605c)
   const channel=flat.clone(),uv=channel.attributes.uv
   for(let i=0;i<4;i++)uv.setY(i,641-uv.getY(i))
   k.add(channel,m.run,pose.makeRotationX(-PI/2).scale(vec.set(w-.061,d-.053,1)).setPosition(x,.092,z))
   for(const j of S){
    B(x+j*(w*.5+.027),.067,z,.113,.097,d+.16,pewter)
    B(x,.067,z+j*(d*.5+.016),w,.097,.086,gray)
    if(fine)for(let i=0;i<12;i++)B(x-.244+i*.044,.105,z+j*2.35,.017,.016,.193,steel)
   }
   column(x,z-2.895,.096,.029,.976,iron,12)
   lathe(x,z-2.895,[[.096,.904],[.111,.918],[.111,.998],[.069,1.032],[0,1.032]],12,0x838884)
   column(x,z-2.895,.104,.741,.767,pewter,12)
   R(x,.831,z-2.797,x,.831,z-2.762,.035,0x638696,8)
   R(x,.522,z-2.895,x,.522,z-2.461,.029,gray,8)
   R(x,.52,z-2.461,x,.439,z-2.461,.029,pewter,8)
   R(x,.439,z-2.461,x,.092,z-2.444,.009,0x88aab5,5)
   barrier(x,z-2.895,x,z-2.895,.237)
   for(let [u,v] of [[-5.56,-185.31],[2.112,-152.51]]){
    lathe(u,v,[[.192,.022],[.158,.13],[.147,.142],[.134,.123],[.125,.064],[0,.064]],15,pewter)
    column(u,v,.129,.098,.106,0x536669,12)
   }
 }
 function dogs(){
  if(!m.run)phases(runPaving)
  phases(function runGround(){
    surface()
    mound(2.01,-173.21,2.324,5.581,.992,.086)
    mound(11.14,-153.27,1.766,3.489,.723,-.331)
  })
  if(near)phases(notices,perimeter,runBenches,rill,function dogVisitors(){
    window.MadisonRun.visitors(k,m,A,pups,fine)
    walls=fixtures;hills=mounds
  })
 }
 function runBenches(){
  // Long reddish slat bench between the run and the park path.
  for(let i=4;i<=5;i++){
   const [u,v]=run[i],[x,z]=run[i+1],d=hypot(x-u,z-v),a=(x-u)/d,b=(z-v)/d
   seam(run[i],run[i+1],w=>{
    for(let h=0;h<7;h++)B(0,.469,-.233-h*.109,w-.046,.079,.1,[0x9f6146,0xa96f55,0x89573f][h%3])
    const n=Math.ceil(w/2.06)
    for(let j=0;j<n;j++)B(((j+.5)/n-.5)*w,.223,-.571,.116,.419,.714,iron)
   })
   barrier(u+b*.559,v-a*.559,x+b*.559,z-a*.559,.56)
  }
  for(const p of benches)bench(...p)
  for(const p of roundSeats)circular(...p)
  for(const [x,z] of [[-5.45,-187.83],[3.041,-158.16],[10.55,-172.016]])umbrella(x,z,1.849)
 }
 return {dogs}
}
 // A single batch for all occupants. Rings in longitudinal sections
 // describe skull, jowl, hock, wrist and rib cage. The longitudinal
 // coordinate and height travel in the spare UV stream, so articulated
 // nods pivot at the shoulder and leave all twelve paw contacts fixed.
window.MadisonRun.visitors=function(k,m,A,pups,fine=true){
  const {T}=k
  if(!m.kennel){
   const mat=new T.MeshLambertMaterial({vertexColors:true})
   mat.name=pups[0].length>4?'East River · park dogs':'Jemmy / visitors'
   const key='park-dogs-'+A+'-'+pups.map(p=>p[2]+'-'+p[3]).join(',')
   mat.customProgramCacheKey=()=>key
   mat.onBeforeCompile=sh=>{
    sh.uniforms.jemmyTime=k.time||{value:0}
    sh.vertexShader='uniform float jemmyTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float id=floor(uv.x*.125),part=floor(uv.x)-id*8.;
     vec2 q=vec2(2.*fract(uv.x)-1.,uv.y);
     float a=id<.5?${A+pups[0][2]}:id<1.5?${A+pups[1][2]}:${A+pups[2][2]};
     float scale=id<.5?float(${pups[0][3]}):id<1.5?float(${pups[1][3]}):float(${pups[2][3]});
     vec2 front=vec2(cos(a),-sin(a)),side=vec2(-front.y,front.x);
     float t=jemmyTime*(1.+.193*id)+id*7.;
     if(part<.5){
      transformed.y+=.005*scale*sin(t*3.33)*smoothstep(.35,.58,q.y);
     }else if(part>1.5&&part<2.5){
      float s=clamp((-q.x-.266)/.445,0.,1.);
      float wag=sin(t*6.11+.58*sin(t*2.41)-s*1.19);
      transformed.xz+=scale*(.216*wag*s*side+.066*wag*wag*s*front);
      transformed.y+=scale*.027*s*sin(t*3.63);
     }else{
      vec2 h=q-vec2(.212,.516);
      float w=part<1.5?smoothstep(.18,.347,q.x):1.;
      float glance=smoothstep(.54,.97,cos(.72*t));
      float lift=id<.5?.84*glance+.026*sin(t*14.8):id<1.5?.242*glance+.031*sin(t*5.22):.062*sin(t*2.713);
      float turn=id<.5?.286*glance*sin(t*2.25):id<1.5?.32*sin(t*1.832):.457*sin(t*1.75);
      float c=cos(lift),s=sin(lift);
      vec2 r=mat2(c,s,-s,c)*h;
      transformed.xz+=scale*w*(front*(r.x*cos(turn)-h.x)+side*(r.x*sin(turn)));
      transformed.y+=scale*w*(r.y-h.y);
      if(part>3.5)transformed.y+=scale*(part>4.5?.009*sin(16.*t):.005*sin(8.6*t));
     }`)
   }
   k.inMotion?.(mat)
   m.kennel=mat
  }
  const g=new T.BufferGeometry(),p=[],ix=[],colors=[],uv=[],color=new T.Color()
  pups.forEach(([x,z,yaw,size,baseY=level],id)=>{
   const terrier=id===2,sniff=id===1
   const base=[0xb4753f,0x352926,0xe1d9c3][id],bib=[0xe5b682,0xefe2ca,0xf9edd6][id]
   const ears=[0x805030,0x2c2420,0xc8b08f][id],shoe=[base,0xe6c39a,bib][id]
   const coat=[0x2f6971,0xb43924,0x23789e][id],nose=0x271f1d
   function sweep(rgb,part,n,spine){
    const offset=p.length/3
    if(!fine)n=max(4,n-2)
    spine.forEach(([a,h,y,r,w=r,tone],i)=>{
     color.set(tone??rgb)
     const prev=spine[max(i-1,0)],next=spine[min(i+1,spine.length-1)]
     const d=atan2(next[1]-prev[1],next[0]-prev[0])
     for(let j=0;j<n;j++){
      const f=tau*j/n,c=cos(f),s=sin(f)
      const X0=a-sin(d)*r*c,H=h+cos(d)*r*c,Z0=y+w*s
      const light=(.87+.17*c*cos(d)+.076*sin(5*f+i*.43))*min(1,.54+H*4)
      p.push(x+size*(X0*cos(yaw)+Z0*sin(yaw)),baseY+size*H,z+size*(Z0*cos(yaw)-X0*sin(yaw)))
      colors.push(color.r*light,color.g*light,color.b*light)
      uv.push(id*8+part+.5+.5*X0,H)
      if(i){
       const b=offset+(i-1)*n+j,l=b+(j===n-1?1-n:1)
       ix.push(b,l,b+n,b+n,l,l+n)
      }
     }
    })
   }
   function oval(c,m,x,y,z,w,h,d,n=6){
    sweep(c,m,n,[-1,-.647,.17,.769,1].map(t=>[x+w*t,y,z,h*sqrt(1-t*t),d*sqrt(1-t*t)]))
   }
   sweep(base,0,12,[[-.342,.498,0,.01],[-.308,.509,0,.086,.083],[-.224,.497,0,.119,.107],[-.108,.501,0,.094,.078],[-.003,.47,0,.121,.107],[.103,.452,0,.154,.124],[.194,.454,0,.171,.13],[.25,.463,0,.148,.114],[.304,.438,0,.103,.082],[.333,.436,0,.019]])
   for(const j of S){
    const s=j*.083
    const f=.215+.04*j,a=-.278-.043*j
    // Shoulder, elbow, carpus and pastern.
    sweep(base,0,7,[[.207,.576,s,.04],[.208,.493,s,.071],[.183,.392,s,.057],[.172,.316,s,.034],[f-.013,.145,s,.022],[f-.006,.094,s,.026,.025,shoe],[f+.009,.044,s,.023,.026,shoe]])
    sweep(base,0,8,[[-.266,.57,s,.045],[-.229,.493,s,.094,.066],[-.194,.393,s,.081,.06],[-.153,.329,s,.051],[-.181,.278,s,.042],[a,.166,s,.028],[a-.003,.129,s,.023,.021,shoe],[a+.028,.051,s,.019,.023,shoe]])
    for(const u of [f+.031,a+.048]){
     oval(shoe,0,u,.034,s,.054,.034,.034)
     if(fine)for(const i of S)oval(shoe,0,u+.031,.021,s+i*.014,.031,.022,.015,4)
    }
   }
   sweep(id===1?base:ears,2,7,[[-.258,.546,0,.035],[-.357,.552,0,.039],[-.466,.516,0,.039],[-.607,.491,0,.032],[-.693,.524,0,.025,.021,bib],[-.739,.583,0,.016,.017,bib],[-.756,.612,0,0]])
   const x0=terrier?.416:.452,y0=terrier?.737:sniff?.218:.264
   if(terrier){
    sweep(base,1,10,[[.195,.481,0,.121],[.272,.558,0,.123],[.331,.657,0,.094],[.386,.695,0,.092],[.441,.712,0,.071]])
    sweep(coat,1,10,[[.29,.585,0,.123],[.312,.619,0,.118]])
   }else{
    sweep(base,1,10,[[.189,.477,0,.121],[.292,.442,0,.127,.101],[.354,.384,0,.099,.093],[.39,y0+.075,0,.097],[.438,y0+.018,0,.082]])
    sweep(coat,1,10,[[.307,.433,0,.127,.112],[.345,.398,0,.119,.106]])
   }
   const nod=terrier?-.051:sniff?-.789:-.666
   const map=([u,v,a,...t])=>[x0+u*cos(nod)-v*sin(nod),y0+u*sin(nod)+v*cos(nod),a,...t]
   const head=(c,u,v,a,w,h,d,part=3,n=7)=>oval(c,part,...map([u,v,a]),w,h,d,n)
   sweep(base,3,12,[[-.107,0,0,.034],[-.069,.009,0,.086,.077],[-.022,.011,0,.108,.097],[.019,.01,0,.102,.096],[.074,.003,0,.07,.081],[.093,-.013,0,.054,.066],[.148,-.015,0,.044,.058,bib],[.185,-.009,0,.034,.047,bib],[.2,-.007,0,.008,.022,bib]].map(map))
   sweep(nose,3,7,[[.053,-.048,0,.016,.07],[.146,-.056,0,.013,.048],[.182,-.047,0,.007,.033]].map(map))
   sweep(bib,3,8,[[.029,-.057,0,.021,.066],[.074,-.075,0,.021,.057],[.149,-.07,0,.016,.039],[.183,-.058,0,.005,.028]].map(map))
   head(nose,.184,.009,0,.031,.025,.044)
   for(const j of S){
    head(0x251e1a,.068,.034,j*.071,.016,.016,.012,3,6)
    if(fine)head(0xfff2d4,.079,.038,j*.078,.003,.004,.003,3,4)
    if(terrier)sweep(ears,4,6,[[-.025,.061,.057*j,.051,.041],[-.043,.132,.084*j,.037,.024],[-.057,.175,.106*j,0]].map(map))
    else sweep(ears,4,8,[[-.056,.063,.056*j,.035,.019],[-.044,.049,.087*j,.048,.024],[-.016,.002,.109*j,.057,.017],[.016,-.061,.112*j,.043,.013],[.018,-.086,.11*j,.008,.006]].map(map))
   }
   if(id!==1)sweep(0xbb6e6c,5,6,[[.144,-.056,0,.009,.027],[.183,-.065,0,.009,.021],[.194,-.086,0,.008,.019],[.184,-.104,0,.004,.011]].map(map))
  })
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(ix);g.computeVertexNormals();k.add(g,m.kennel)
}
window.MadisonRun.block=block
window.MadisonRun.seats={benches,rings:roundSeats,floor:level,top:.4725}
window.MadisonRun.footprint=run
window.MadisonRun.walk=walk
})()
