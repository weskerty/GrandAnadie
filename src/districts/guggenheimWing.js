// Upper galleries and Guggenheim Store. See research/guggenheim.md.
;(()=>{
'use strict'
// Open Access loans in this imagined exhibition. Object ID, accession,
// title, artist, date and native web image dimensions from the CMA API.
const pictures=[
 [136510,"1960.81","Water Lilies (Agapanthus)","Claude Monet","c. 1915–26",900,419],
 [125249,"1947.209","The Large Plane Trees (Road Menders at Saint-Rémy)","Vincent van Gogh","1889",900,718],
 [135185,"1958.21","Mount Sainte-Victoire","Paul Cezanne","c. 1904",900,714],
 [128392,"1951.356","Edge of the Woods Near L'Hermitage, Pontoise","Camille Pissarro","1879",900,690],
 [115405,"1936.19","The Pigeon Tower at Bellevue","Paul Cezanne","1890",900,723],
 [148297,"1975.263","The Large Tree","Paul Gauguin","1891",900,713],
 [121188,"1942.1065","Romaine Lacaux","Pierre-Auguste Renoir","1864",716,900],
 [125104,"1946.83","Frieze of Dancers","Edgar Degas","c. 1895",900,314],
 [135336,"1958.34","Berthe Morisot with a Muff","Édouard Manet","c. 1871–72",726,900],
 [135480,"1958.47","The Apple Seller","Pierre-Auguste Renoir","c. 1890",740,900],
 [167142,"2009.157","Portrait of a Man","Gustave Caillebotte","1880",723,900],
 [125234,"1947.196","Low Tide at Pourville, near Dieppe, 1882","Claude Monet","1882",900,664],
 [126769,"1949.186","Fight Between a Tiger and a Buffalo","Henri Rousseau","1908",900,806],
 [135173,"1958.20","The Brook","Paul Cezanne","c. 1895–1900",900,651],
 [135299,"1958.31","Adeline Ravoux","Vincent van Gogh","1890",900,897],
 [135310,"1958.32","Two Poplars in the Alpilles near Saint-Rémy","Vincent van Gogh","1889",673,900],
 [128072,"1950.89","Reading","Berthe Morisot","1873",900,575],
 [135382,"1958.39","The Red Kerchief","Claude Monet","c. 1868–73",723,900],
 [130457,"1953.212","Under the Trees (from \"The Public Gardens\")","Édouard Vuillard","1894",407,900],
 [155626,"1990.7","The Lock at Pontoise","Camille Pissarro","1872",900,572],
 [95272,"1916.1044","Gardener's House at Antibes","Claude Monet","1888",900,640],
 [130391,"1953.155","Spring Flowers","Claude Monet","1864",685,900],
 [115067,"1935.233","Vase of Flowers","Odilon Redon","c. 1905",657,893],
 [320778,"2019.18","Banks of the Oise at Dawn","Louis Hayet","1888",900,643],
 [128394,"1951.358","Portrait of a Woman","Amedeo Modigliani","c. 1917–18",663,893],
 [142792,"1966.49","Wrestlers in a Circus","Ernst Ludwig Kirchner","1909",1046,893],
 [172828,"1933.2291","Holiday on the Hudson","George Luks","c. 1912",900,752],
 [149112,"1977.43","Church Street El","Charles Sheeler","1920",1069,893],
 [143278,"1967.215","Composition with Red, Yellow, and Blue","Piet Mondrian","1927",887,900],
 [135420,"1958.42","Morning Glory with Black","Georgia O'Keeffe","1926",749,900],
 [167456,"2009.269","Rock at Sea","Raymond Jonson","1920–22",1043,893],
 [172784,"1930.2162","White Flower","Georgia O'Keeffe","1929",1071,893]
]

const {PI,sin,cos,max,min,ceil,floor,hypot,sqrt,atan2,abs,asin}=Math
const half=PI/2,tau=2*PI,sides=[-1,1]
const D=.522,H=4.328,shopTop=3.558,ceilTop=7.564
const mx=-22.16,mz=7.76,cx=11.44,cz=.57
const shopR=6.034,upperR=6.951,gap0=1.872,gap1=2.126
const cut0=mx+sqrt(shopR**2-gap0**2),cut1=mx+sqrt(upperR**2-gap1**2)
const stopL=-14.647,stopR=-8.216,aft=-14.173,cross=-5.411,annex=-29.781
const gateX=-11.748,gateW=1.37
const ramp=t=>D+3.64*t
const radial=(t,r)=>[cx-r*cos(t*tau),cz-r*sin(t*tau)]
const outside=t=>14.58+.616*t
// The set-out uses the helix's own three floor facets. Each reveal is
// extended past the shell along the edge of the corresponding floor.
const cuts=[1+3/108,1+6/108]
const edge=Array.from({length:4},(_,j)=>{
 const t=cuts[0]+j/108
 return [...radial(t,outside(t)+.36),ramp(t)]
})
const gateA=edge[3][1],gateB=edge[0][1]
const threshold=(x,z)=>{
 if(z<gateA||z>gateB)return
 for(let j=0;j<3;j++){
  const [u,v,h]=edge[j],[U,V,Y]=edge[j+1]
  if(z<V)continue
  const t=(z-v)/(V-v),X=u+t*(U-u)
  return H+(h+t*(Y-h)-H)*min(1,max(0,(x-stopR)/(X-stopR)))
 }
}
const stops=Array.from({length:6},(_,n)=>{
 if(!n)return {x:.224,z:11.287,y:D,yaw:.813,name:'Rotunda and store'}
 const t=n-.125,[x,z]=radial(t,outside(t)-2.07)
 return {x,z,y:ramp(t),yaw:PI*.25,
  name:n===1?'Thannhauser Galleries':n===5?'Upper Rotunda':'Rotunda level '+(1+n)}
})
const lifts=stops.flatMap(({x,z,y},i)=>stops.map((q,j)=>i===j?null:{
 x,z,y,r:1.32,bank:'Rotunda',building:'Solomon R. Guggenheim Museum',
 fromFloor:i+1,toFloor:j+1,name:q.name,duration:2.41+abs(i-j)*.398,
 to:{x:q.x,z:q.z,y:q.y,yaw:q.yaw,pitch:.038,fov:66}
}).filter(Boolean))
const islands=[
 [-9.022,7.354,2.663,1.468],[-12.47,7.144,2.492,1.398],
 [-13.41,11.727,3.986,1.064],[-6.323,12.194,1.565,1.228]
]
const partitions=[
 [-23.416,(aft-8.71)/2,.265,-8.71-aft],
 [-18.066,(cross-11.276)/2,.265,cross+11.276]
]
const benches=[[-26.668,-9.862,.816,2.884],[-14.493,-9.219,2.986,.81],[-11.738,2.911,.821,2.542]]
const pillars=[
 [-14.188,-4.995],[-8.677,-4.996],[-14.135,5.32],[-14.136,10.199],[-8.684,13.895]
]
const inside=(x,z,items,p)=>items.some(([u,v,w,d])=>abs(x-u)<w/2+p&&abs(z-v)<d/2+p)
function query(x,z,y,collision){
 if(x< -30.11||x> -1.316||z<aft-.27||z>14.84)return
 let pad=collision?.23:0
 if(y<3.81){
  if(x> -4.494||z>13.944)return
  if(x< -15.841){
   const r=hypot(x-mx,z-mz)
   if(z<1.583||r>shopR+.41&&x<cut0)return
   if(x>cut0-pad&&abs(z-mz)<gap0-pad)return collision?false:D
   if(x>cut0+.002||r>shopR+.007)return
   if(!collision)return D
   return r<1.795+pad||r>shopR-pad-(x<mx+3.408?.447:0)
  }
  if(z<4.644||z>13.768||x> -5.20&&abs(z-9.945)>1.285)return
  if(!collision)return D
  if(x> -5.205-pad)return abs(z-9.945)>1.285-pad
  if(x< -15.841+pad&&abs(z-mz)>gap0-pad)return true
  return z<5.277+pad||z>13.219-pad||inside(x,z,islands,pad)
 }
 if(y<4.484||y>7.655)return
 // Transfer between the sloped gallery and the flat landing without
 // switching the player's height hint to the coil below.
 if(x>=stopR-(collision?.448:0)&&z>=gateA&&z<=gateB){
  const r=hypot(x-cx,z-cz)
  if(r>14.388){
   if(collision)return z<gateA+pad||z>gateB-pad
   if(r>15.319)return threshold(x,z)
   return
  }
 }
 if(x>stopR||z<aft||z>14.315&&x>cut1)return
 if(z<=cross){
  if(x<annex)return
  if(!collision)return H
  if(z>cross-pad&&abs(x-gateX)>gateW-pad)return true
  if(x<annex+.451||x>stopR-.451||z<aft+.451)return true
  return inside(x,z,partitions,.43)||inside(x,z,benches,pad)
 }
 if(x<stopL){
  const r=hypot(x-mx,z-mz)
  if(x>cut1-pad&&abs(z-mz)<gap1-pad)return collision?false:H
  if(x>cut1+.002||r>upperR+.006)return
  if(!collision)return H
  return r<1.629+pad||r>upperR-.491
 }
 if(!collision)return H
 if(z<cross+pad&&abs(x-gateX)>gateW-pad)return true
 if(x<stopL+.441&&abs(z-mz)>gap1-pad||x>stopR-.441||z>14.315-.441)return true
 return inside(x,z,benches,pad)||pillars.some(([u,v])=>hypot(x-u,z-v)<.475)
}
const walk=(x,z,y)=>query(x,z,y,false)
const block=(x,z,y)=>query(x,z,y,true)
// Carry the original six works displaced by doors into the gallery.
const returnWall={
 10:[stopL,-1.963,half],22:[stopL,2.803,half],34:[stopL,12.187,half],
 46:[stopR,1.115,-half],58:[stopR,8.483,-half],12:[-11.425,14.315,PI]
}
function mount(i){
 if(!returnWall[i])return
 const [x,z,a]=returnWall[i]
 return [x+.186*sin(a),H+1.533,z+.186*cos(a),a]
}

const signs=[
 ['GUGGENHEIM','MUSEUM   STORE'],['2     THANNHAUSER','GALLERIES'],
 ['2     TOWER','Landscape   /   Figure'],['2     MONITOR','A new vocabulary'],
 ['←    ROTUNDA','Elevator     •     Ramp'],['←    ROTUNDA','Fifth Avenue exit'],
 ...stops.map(({name},i)=>[String(i+1)+'    ROTUNDA',name]),
 ['2     THANNHAUSER','←    Toward the tower'],['MUSEUM   STORE','Books     •     Design'],
 ['YOU ARE HERE','2      The Monitor'],['ELEVATOR','Rotunda   1 — 6']
]
const sets=new WeakMap()
function materials(k,mat,stages){
 const old=sets.get(k.shared)
 if(old)return old
 const T=k.T
 const paint=(w,h,fn)=>{
  let c
  const map=k.tex(w,h,ctx=>c=ctx)
  stages(function paintGraphic(){fn(c,w,h);map.needsUpdate=true})
  map.anisotropy=5
  return map
 }
 const basic=(map,props)=>new T.MeshBasicMaterial({map,...props})
 const label=basic(paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#eeeae4';c.fillRect(0,0,w,h)
  for(let i=0;i<pictures.length;i++){
   const [,accession,title,artist,date]=pictures[i],x=i%4*256,y=floor(i/4)*72
   c.fillStyle='#211f1d';c.font='bold 13px Arial';c.fillText(artist,x+9,y+17,237)
   c.font='italic 13px Georgia';c.fillText(title,x+9,y+32,237)
   c.font='11px Arial';c.fillText(date,x+9,y+47,236)
   c.fillStyle='#645d54';c.font='bold 10px Arial';c.fillText('Cleveland Museum of Art   •   '+accession,x+9,y+62,237)
  }
  for(let i=0;i<signs.length;i++){
   const [top,bot]=signs[i],x=(i%4)*256,y=576+floor(i/4)*74
   c.fillStyle='#212121';c.fillRect(x,y,256,74)
   c.fillStyle='#fcfaef';c.font='bold 22px Arial';c.fillText(top,x+11,y+31,232)
   c.font='18px Arial';c.fillText(bot,x+11,y+56,232)
  }
  for(let i=0;i<2;i++){
   const x=i*512,y=872
   c.fillStyle='#a65232';c.font='bold 16px Arial';c.fillText('2    /    '+(i?'MONITOR':'TOWER')+'     •     GUEST COLLECTION',x+16,y+27,474)
   c.fillStyle='#242423';c.font='36px Georgia';c.fillText(i?'A new vocabulary':'Landscape and figure',x+16,y+68,474)
   c.font='18px Arial'
   c.fillText('An imagined exhibition in the virtual Guggenheim.',x+16,y+94,480)
   c.fillText('Selected open access paintings from the collection',x+16,y+116,480)
   c.fillText('of the Cleveland Museum of Art.',x+16,y+138,480)
  }
 }))
 const paintings=Array.from({length:2},(_,i)=>{
  const map=k.tex(32,32,c=>{
   for(let a=0;a<4;a++)for(let b=0;b<4;b++){
    c.fillStyle=['#71573c','#a27d56','#686451','#827a69'][(a+b)%4];c.fillRect(a*8,b*8,8,8)
   }
  })
  map.anisotropy=6
  const m=basic(map)
  m.customProgramCacheKey=()=>'Guggenheim loans'
  m.onBeforeCompile=q=>{
   q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 p=(fract(vMapUv*4.)-.5)*vec2(392./379.,348./335.);
    vec2 edge=.5-abs(p);
    float d=min(edge.x,edge.y);
    float face=.88+.204*smoothstep(.0,.19,d+.09*p.y);
    float grain=(1.-smoothstep(.00047,.00137,fwidth(vMapUv.y)))*
       sin(vMapUv.x*10160.)*sin(vMapUv.y*9550.);
    diffuseColor.rgb*=vec3(1.034,1.,.971)*(.54+.46*smoothstep(-.006,.021,d))*(face+.037*grain);
   `)
  }
  stages(function openAccessPainting(){
   if(typeof Image==='undefined')return
   const image=new Image();image.decoding='async'
   image.onload=()=>{map.image=image;map.needsUpdate=true}
   image.src='./data/guggenheim-'+i+'.webp'
  })
  return m
 })
 // Vertical-grain beech, white paint on plaster and integrated coves.
 const woodMap=paint(256,256,(c,w,h)=>{
  const r=k.rng(5237)
  c.fillStyle='#cb8846';c.fillRect(0,0,w,h)
  for(let n=0;n<980;n++){
   c.beginPath();const x=r()*w,a=r()*3
   for(let j=-4;j<=h+4;j+=8)c.lineTo(x+a*sin(j*.051+x*.02),j)
   c.strokeStyle=r()<.56?'#7242211d':'#fac2782a';c.lineWidth=r()*1.3;c.stroke()
  }
 })
 woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping;woodMap.repeat.set(1.16,.63)
 const wood=new T.MeshStandardMaterial({map:woodMap,roughness:.44,emissiveMap:woodMap,emissive:0xffe6d1,emissiveIntensity:.155})
 const white=new T.MeshStandardMaterial({color:0xf7f5f1,roughness:.74,emissive:0xfffbf8,emissiveIntensity:.18})
 const brass=new T.MeshStandardMaterial({color:0xd0a96c,metalness:.32,roughness:.374,emissive:0xb17632,emissiveIntensity:.19})
 const sky=new T.MeshBasicMaterial({color:0xe2edff})
 const glass=new T.MeshStandardMaterial({color:0xdbeef8,roughness:.17,metalness:.32,opacity:.204,transparent:true,depthWrite:false,side:T.DoubleSide})
 const stone=paint(192,192,(c,w,h)=>{
  const random=k.rng(94142),data=c.createImageData(w,h)
  for(let j=0;j<w*h;j++){
   const accent=random(),v=(accent<.029?-19:accent<.153?9:0)+random()*6-3
   data.data[j*4]=205+v;data.data[j*4+1]=197+v;data.data[j*4+2]=182+v;data.data[j*4+3]=255
  }
  c.putImageData(data,0,0)
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping
 const slab=new T.MeshStandardMaterial({map:stone,roughness:.361,emissive:0xe3d8cc,emissiveIntensity:.119})
 const paintWall=basic(paint(256,256,(c,w,h)=>{
  const r=k.rng(112)
  const q=c.createLinearGradient(0,0,0,h)
  for(let [t,x] of [[0,'#a9a197'],[.028,'#c8c2ba'],[.14,'#e9e5e0'],[.52,'#e6e3de'],[.95,'#cec9c2'],[1,'#a29e98']])q.addColorStop(t,x)
  c.fillStyle=q;c.fillRect(0,0,w,h)
  for(let x of [97,159]){
   c.save();c.translate(x,59);c.scale(.639,1)
   const s=c.createRadialGradient(0,0,1,0,0,177)
   s.addColorStop(0,'#ffffffad');s.addColorStop(.58,'#fff8e75b');s.addColorStop(1,'#fff8e700')
   c.fillStyle=s;c.fillRect(-198,-198,396,396);c.restore()
  }
  for(let n=0;n<4391;n++){
   c.fillStyle=r()<.5?'#ffffff23':'#1c100c08';c.fillRect(r()*w,r()*h,.92,.92)
  }
 }),{color:0xe6e3e2})
 paintWall.map.wrapS=T.RepeatWrapping
 const frameShadow=basic(paint(128,128,(c,w,h)=>{
  const data=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=max(0,abs(x-64)-49),v=max(0,abs(y-69)-46)
   data.data[(x+y*w)*4+3]=96*Math.exp(-.022*(u*u+v*v))
  }
  c.putImageData(data,0,0)
 }),{transparent:true,depthWrite:false})
 // Reflections, skirting, and small contact shadows on the terrazzo.
 slab.customProgramCacheKey=()=>'Guggenheim annex floor'
 slab.onBeforeCompile=q=>{
  q.uniforms.gugBack={value:mat.back}
  const header='varying vec3 annexPt; uniform mat4 gugBack;\n'
  q.vertexShader=header+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n annexPt=(gugBack*vec4(position,1.)).xyz;')
  q.fragmentShader=header+`
   float scoreLine(vec2 p){
    vec2 q=.5-abs(fract(p)-.5);
    vec2 w=max(fwidth(p),vec2(.0008));
    vec2 hit=(1.-smoothstep(vec2(.0),.002+w,q))*min(vec2(1.),.004/w);
    return max(hit.x,hit.y);
   }
   float distSlab(vec2 p,vec4 rect){
    vec2 a=abs(p-rect.xy)-rect.zw;
    return length(max(a,0.))+min(0.,max(a.x,a.y));
   }
   vec3 annexFloor(vec3 albedo){
    vec2 p=annexPt.xz;
    vec3 delta=annexPt-(gugBack*vec4(cameraPosition,1.)).xyz;
    vec2 look=delta.xz/max(.68,-delta.y);
    bool upper=annexPt.y>2.4;
    vec2 m=p-vec2(-22.16,7.76);
    float r=length(m),rm=length(m+3.15*look);
    float d,wall,c,shine;
    if(upper){
     wall=min(min(distSlab(p,vec4(-11.43,4.452,3.216,9.864)),distSlab(p,vec4(-19.,-9.79,10.79,4.39))),r-6.951);
     d=min(distSlab(p,vec4(-23.416,-11.441,.133,2.731)),distSlab(p,vec4(-18.066,-8.344,.133,2.932)));
     d=min(d,min(distSlab(p,vec4(-26.668,-9.862,.408,1.442)),distSlab(p,vec4(-14.493,-9.219,1.493,.405))));
     d=min(d,min(distSlab(p,vec4(-11.738,2.911,.411,1.271)),r-1.629));
     shine=.371*(1.-smoothstep(1.42,4.21,rm))+.088*(1.-smoothstep(.04,1.3,abs(rm-5.76)));
     vec2 q=p+2.99*look;
     shine+=.127*(1.-smoothstep(.03,.87,min(abs(q.y+12.32),abs(q.y+7.18))))*(1.-smoothstep(9.,12.,abs(q.x+19.)));
     shine+=.093*(1.-smoothstep(.03,1.18,abs(abs(q.x+11.43)-1.68)))*(1.-smoothstep(9.,12.,abs(q.y-4.43)));
    }else{
     wall=min(distSlab(p,vec4(-10.528,9.206,5.316,4.56)),r-6.034);
     d=min(distSlab(p,vec4(-9.022,7.354,1.332,.734)),distSlab(p,vec4(-12.47,7.144,1.246,.699)));
     d=min(d,min(distSlab(p,vec4(-13.41,11.727,1.993,.532)),distSlab(p,vec4(-6.323,12.194,.783,.614))));
     d=min(d,r-1.795);
     shine=.201*(1.-smoothstep(.12,.92,abs(rm-3.427)));
     shine+=.184*(1.-smoothstep(.04,1.32,abs(length(p+2.95*look-vec2(-10.53,9.08))-2.73)));
    }
    c=(.45+.55*smoothstep(-.16,.47,d))*(.64+.36*smoothstep(.012,.799,-wall));
    float seams=scoreLine(p*.753);
    vec2 q=fract((p+2.67*look)*vec2(.398,.348))-.5;
    float spot=.13*(1.-smoothstep(.0,.194,length(q)))*(1.-smoothstep(1.,5.,length(look)));
    return c*(1.-.278*seams)*(albedo*(upper?vec3(1.474,1.341,1.142):vec3(1.469,1.278,1.069))+
              (upper?vec3(.94,.98,1.08):vec3(1.,.88,.75))*(spot+shine));
   }
  `+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=annexFloor(diffuseColor.rgb);')
 }
 const shared={label,paintings,wood,white,brass,sky,glass,slab,paintWall,frameShadow}
 stages(function keepFinishes(){sets.set(k.shared,shared)})
 return shared
}

function build({k,mat,stages,ring,drum,cylinder,post,mesh,atlas}){
 const {T,box:B,rod:R}=k
 const {label,paintings,wood,white,brass,sky,glass,slab,paintWall,frameShadow}=materials(k,mat,stages)
 const {light}=mat,black=0x292725,dark=0x37312f
 const group=k.group,steel=k.finish('steel')
 const face=(x,y,z,w,h,material,region,rx=0)=>{
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  if(region){
   const [u,v,W,Y,sw=1024,sh=1024]=region
   for(let n=0;n<4;n++)uv.setXY(n,(u+uv.getX(n)*W)/sw,1-(v+(1-uv.getY(n))*Y)/sh)
  }
  k.add(g,material,new T.Matrix4().makeRotationX(rx).setPosition(x,y,z))
 }
 const sign=(i,x,y,z,a,w)=>{
  group(x,y,z,a,()=>{
   const h=.266*w
   B(0,0,0,w+.018,h+.018,.035,black)
   face(0,0,.023,w,h,label,[i%4*256+1,576+floor(i/4)*74+2,254,70])
  })
 }
 const panel=(i,x,z,a)=>{
  group(x,H+1.567,z,a,()=>{
   B(0,0,.021,1.815,.562,.042,white)
   face(0,0,.047,1.772,.529,label,[i*512+1,873,510,149])
  })
 }
 // Finish floors on one side and ceilings on the other, keeping UVs in
 // site coordinates so the stone remains continuous through thresholds.
 function room(X,Z,x,z,d,t){
  for(const [Y,down,m] of [[d,false,slab],[t,true,white]]){
   const u=down?x:X,v=down?X:x,F=Y>1?.853:1.427
   mesh([u,Y,Z,u,Y,z,v,Y,z,v,Y,Z],[0,1,2,2,3,0],[u*F,Z*F,u*F,z*F,v*F,z*F,v*F,Z*F],m)
  }
 }
 function plaster(x,z,a,length,deck=H,ceiling=ceilTop,depth=.173){
  group(x,deck,z,a,()=>{
   const h=ceiling-deck,repeats=max(1,Math.round(length/3.788))
   B(0,h/2,-depth/2-.003,length,h,depth,white)
   face(0,h/2,.002,length,h,paintWall,[0,0,repeats,1,1,1])
   B(0,.042,.015,length,.084,.026,0x685e53)
   B(0,.099,.011,length,.026,.019,0xdbcfc4)
   B(0,h-.046,.024,length,.092,.039,white)
  })
 }
 const long=(x,a,b,s=1,...opts)=>plaster(x,(a+b)/2,s*half,b-a,...opts)
 const wide=(z,a,b,s=1,...opts)=>plaster((a+b)/2,z,s>0?0:PI,b-a,...opts)
 function roundRoom(r,gap,deck,ceiling){
  const a=asin(gap/r),N=74,h=ceiling-deck
  // Round room is a circular segment plus a chord, without overlapping
  // coplanar triangles where it meets its rectangular vestibule.
  for(const [y,down,m] of [[deck,false,slab],[ceiling,true,white]]){
   const P=[mx,y,mz],I=[],U=[mx,mz]
   for(let j=0;j<=N;j++){
    const t=a+(tau-2*a)*j/N,x=mx+r*cos(t),z=mz+r*sin(t)
    P.push(x,y,z);U.push(x,z)
    if(j)I.push(0,...(down?[j,j+1]:[j+1,j]))
   }
   I.push(0,...(down?[N+1,1]:[1,N+1]))
   mesh(P,I,U,m)
  }
  const P=[],I=[],U=[]
  for(let j=0;j<=N;j++){
   const t=a+(tau-2*a)*j/N,x=mx+r*cos(t),z=mz+r*sin(t),i=j*2,u=j/N*(deck===H?8:11)
   P.push(x,deck,z,x,ceiling,z);U.push(u,0,u,1)
   if(j)I.push(i-2,i,i-1,i-1,i,i+1)
  }
  mesh(P,I,U,paintWall)
  drum(mx,mz,r-.025,deck,deck+.092,0x685e53,N,a,tau-a,true)
  drum(mx,mz,r-.018,deck+.088,deck+.112,0xdbcfc4,N,a,tau-a,true)
  const R=deck===H?r-.857:r-1.065
  ring(mx,mz,R-.16,r,ceiling-.108,white,N,true,a,tau-a)
  drum(mx,mz,R-.16,ceiling-.108,ceiling,white,N,a,tau-a,true)
  ring(mx,mz,R-.162,R-.066,ceiling-.116,light,N,true,a,tau-a)
  for(let j=0;j<12;j++){
   const t=.583+(tau-1.166)*j/11
   const x=mx+(R-.412)*cos(t),z=mz+(R-.412)*sin(t)
   post(x,z,ceiling-.029,ceiling+.01,.081,0x373532,8)
   post(x,z,ceiling-.034,ceiling-.027,.061,light,8)
  }
 }
 // A returning run of flush joint track with swivelling heads.
 function track(x,z,a,length,n,h=ceilTop){
  group(x,h,z,a,()=>{
   B(0,-.025,0,length,.041,.062,0x96918d)
   B(0,-.046,0,length,.009,.024,0x403c38)
   for(let i=0;i<n;i++){
    const X=((i+.5)/n-.5)*length
    B(X,-.073,0,.134,.054,.068,white)
    post(X,0,-.166,-.087,.019,0x827b6e,6)
    R(X,-.122,-.039,X,-.243,.095,.064,white,8)
    R(X,-.236,.094,X,-.254,.112,.049,light,8)
   }
  })
 }
 function landing(){
  const edges=[...edge].reverse()
  for(let j=0;j<3;j++){
   const [x,z,h]=edges[j],[X,Z,Y]=edges[j+1]
   mesh([stopR,H,z,stopR,H,Z,X,Y,Z,x,h,z],[0,1,2,2,3,0],[stopR,z,stopR,Z,X,Z,x,z],slab)
  }
  B((stopR-3.052)/2,7.122,(gateA+gateB)/2,-3.052-stopR,.262,gateB-gateA+.06,white)
  B((stopR-4.664)/2,7.327,(gateA+gateB)/2,-4.664-stopR,.572,gateB-gateA+.071,white)
  for(let s of sides){
   const j=s<0?3:0,[x,z,h]=edge[j],u=x+.24,w=u-stopR
   B((u+stopR)/2,5.645,z+s*.122,w,2.974,.252,white)
   B((u+stopR)/2,h+.038,z-s*.027,w,.115,.046,0x67605d)
   B(u-.019,h+1.32,z,.146,2.772,.156,0x75695a)
  }
  for(let x of [-6.951,-5.115]){
   post(x,(gateA+gateB)/2,6.962,7,.091,0x464442,12)
   post(x,(gateA+gateB)/2,6.958,6.984,.076,light,12)
  }
  const t=1+1/24,[x,z]=radial(t,outside(t)-.674),a=half-t*tau
  group(x,ramp(t)+2.926,z,a,()=>{
   B(0,0,-.309,1.531,.455,.603,white)
   sign(1,0,0,.019,0,1.428)
  })
  sign(4,stopR-.055,H+1.733,-1.132,-half,1.293)
  B(stopR-.011,7.249,(gateA+gateB)/2,.165,.682,gateB-gateA,white)
 }
 function loft(){
  room(annex,aft,stopR,cross,H,ceilTop)
  room(stopL,cross,stopR,14.315,H,ceilTop)
  room(cut1,mz-gap1,stopL,mz+gap1,H,ceilTop)
  roundRoom(upperR,gap1,H,ceilTop)
  long(annex,aft,cross)
  long(stopR,aft,gateA,-1);long(stopR,gateB,14.315,-1)
  long(stopL,cross,mz-gap1);long(stopL,mz+gap1,14.315)
  wide(aft,annex,stopR);wide(14.315,stopL,stopR,-1)
  for(const [a,b] of [[annex,gateX-gateW],[gateX+gateW,stopR]]){
   wide(cross,a,b,-1,H,ceilTop,.115)
   wide(cross+.221,max(stopL,a),b,1,H,ceilTop,.099)
  }
  for(let s of sides){
   wide(mz+s*gap1,cut1,stopL,-s)
   B(gateX+s*(gateW+.051),H+1.625,cross+.111,.107,3.266,.267,white)
  }
  B(gateX,ceilTop-.229,cross+.111,gateW*2,.478,.238,white)
  sign(2,gateX,ceilTop-.236,cross+.272,0,1.349)
  sign(4,gateX,ceilTop-.236,cross-.046,PI,1.349)
  for(const [x,z,w,d] of partitions){
   for(let s of sides){
    long(x+s*w*.5,z-d/2,z+d/2,s,H,ceilTop,w*.5-.004)
    B(x,H+1.618,z+s*(d*.5-.008),w-.006,3.229,.025,white)
   }
  }
  // Ceiling joints over rectilinear rooms and changes of direction.
  for(let x of [-28.213,-24.961,-21.598,-19.792,-16.348,-9.855])track(x,-9.766,x< -23||x> -18?-half:half,6.899,3)
  for(let z of [-12.593,-6.955])track(-18.954,z,z< -9?PI:0,18.284,8)
  track(-12.991,4.583,-half,16.49,7)
  track(-9.835,4.985,half,16.901,7)
  for(const [x,z] of pillars){
   post(x,z,H,ceilTop,.252,white,24)
   post(x,z,H,H+.118,.261,0xbdb8b2,24)
  }
  sign(3,stopL+.304,ceilTop-.273,mz,half,1.449)
  B(stopL+.216,ceilTop-.259,mz,.124,.482,gap1*2,white)
  for(let s of sides){
   post(mx+2.502,mz+2.445*s,H,ceilTop,.307,white,32)
   post(mx+2.502,mz+2.445*s,H,H+.09,.318,0xabaaa5,32)
  }
  cylinder(mx,mz,1.623,H,H+1.17,white,56)
  drum(mx,mz,1.636,H,H+.083,0x90897c,56)
  ring(mx,mz,1.41,1.648,H+1.19,white,56)
  cylinder(mx,mz,1.401,H+1.164,H+1.187,0xdad9d3,56)
  ring(mx,mz,0,2.456,ceilTop-.022,sky,64,true)
  drum(mx,mz,2.456,ceilTop-.101,ceilTop-.02,white,64,0,tau,true)
  ring(mx,mz,2.456,3.18,ceilTop-.101,white,64,true)
  drum(mx,mz,3.18,ceilTop-.101,ceilTop,white,64)
  ring(mx,mz,2.45,2.575,ceilTop-.108,sky,64,true)
  panel(0,-15.249,-5.425,PI)
  panel(1,stopR-.028,6.658,-half)
  landing()
 }
 function seat(x,z,w,d){
  group(x,H,z,w>d?0:half,()=>{
   const a=max(w,d),b=min(w,d)
   B(0,.233,0,a-.139,.272,b-.062,0x2e2521)
   for(let s of sides){
    B(0,.292,s*(b-.055)/2,a-.109,.207,.047,0x462f26)
    for(let t of sides)B(s*(a*.451),.126,t*b*.373,.032,.268,.039,steel)
   }
   for(let j=0;j<3;j++){
    const X=a*(j-1)/3
    B(X,.404,0,a/3-.009,.11,b,0x493329)
    B(X,.46,0,a/3-.025,.021,b-.019,0x563c32)
    B(X,.475,0,a/3-.048,.015,b-.042,0x553a31)
   }
  })
 }

 // The camera-facing sides of six new portals take the place of six
 // gallery bay pictures. The pictures are now mounted in the transition.
 function elevators(){
  sign(15,1.223,3.227,10.739,-1.08,1.244)
  sign(0,-4.881,3.367,9.945,half,1.39)
  sign(5,-5.327,3.322,9.945,-half,1.326)
  for(let i=1;i<6;i++){
   const t=i-.125,[x,z]=radial(t,outside(t)-.224),a=half-t*tau
   group(x,ramp(t),z,a,()=>{
    B(0,1.268,-.078,1.712,2.662,.273,0x2e2b29)
    for(let s of sides){
     B(s*.356,1.195,.078,.701,2.516,.094,brass)
     B(s*.68,1.201,.129,.015,2.46,.018,0x4c3723)
     B(s*.774,1.247,.112,.103,2.653,.223,steel)
     B(s*.801,1.244,.232,.018,2.624,.023,0x958264)
    }
    B(0,2.536,.097,1.706,.185,.238,brass)
    B(0,2.537,.221,.372,.064,.031,light)
    B(.965,1.061,-.093,.195,.417,.254,0x54483e)
    B(.966,1.061,.038,.162,.379,.018,steel)
    for(let s of sides){
     R(.966,1.068+s*.075,.051,.966,1.068+s*.075,.068,.046,brass,8)
     R(.966,1.068+s*.075,.069,.966,1.068+s*.075,.074,.032,light,8)
    }
    B(0,2.836,-.11,1.361,.369,.275,white)
    sign(6+i,0,2.839,.054,0,1.288)
   })
  }
 }
 // One station for every image. Width follows the original proportions,
 // except that the two long canvases get more wall length.
 const placements=[
  [-28.032,aft,0,2.156],[-25.312,aft,0,1.487],[-21.394,aft,0,1.325],
  [-19.013,aft,0,1.304],[-15.032,aft,0,1.596],[-11.282,aft,0,1.517],
  [annex,-12.298,half,1.031],[annex,-9.392,half,2.314],[annex,-6.942,half,.835],
  [stopR,-11.787,-half,1.046],[stopR,-8.636,-half,1.165],
  [-27.181,cross,PI,1.571],[-23.753,cross,PI,1.437],[-20.32,cross,PI,1.413],
  [-16.985,cross,PI,.922],[-9.596,cross,PI,.868],
  [-23.549,-11.341,-half,1.723],[-23.283,-10.911,half,.962],
  [-18.199,-8.11,-half,.754],[-17.933,-8.764,half,1.49],
  [-23.282,-13.113,half,1.25],[-18.20,-10.524,-half,.846],
  [stopR,4.619,-half,.941],[stopR,11.859,-half,1.506]
 ]
 for(let j=0;j<8;j++){
  const a=.634+(tau-1.268)*j/7,i=j+24,r=upperR-.081
  placements.push([mx+r*cos(a),mz+r*sin(a),-half-a,[1.055,1.468,1.472,1.303,1.296,1.17,1.372,1.52][i-24]])
 }
 function picture(i){
  const [x,z,a,w]=placements[i],[,,,,,W,Y]=pictures[i],h=w*Y/W
  const deep=i<22&&i%4!==3,margin=deep?.129:.067,lift=deep?.121:.092,darkFrame=i%4===0||i===6
  const wax=darkFrame?0x523929:deep?brass:0x645039
  const gilt=darkFrame?0xbf9652:0xe0bd7b
  group(x,H+1.56,z,a,()=>{
   const width=w+2*margin,height=h+2*margin
   face(0,-.022,.012,width*1.222,height*1.268,frameShadow)
   B(0,0,.033,width-.011,height-.011,.05,0x41332b)
   B(0,0,.071,width-.038,height-.038,.032,deep?0x946432:0xba9b72)
   const rail=(s,t,delta,m,thick=.024)=>{
    const length=w+2*s,high=h+2*s
    for(let j of sides){
     B(0,j*(high+t)*.5,lift+delta,length+2*t,t,thick,m)
     B(j*(length+t)*.5,0,lift+delta,t,high,thick,m)
    }
   }
   if(deep){
    rail(.002,.017,.011,0xe9cc94)
    rail(.02,.023,.003,0x845831)
    rail(.044,.052,.014,wax,.049)
    rail(.096,.012,.035,gilt)
    rail(.108,.022,.012,wax,.072)
    rail(.054,.005,.044,gilt,.012)
    // Alternating gilded fillets and embossed corner leaves are part
    // of the moulding and remain legible from oblique viewpoints.
    for(let j of sides)for(let l of sides){
     const u=j*(w/2+.068),v=l*(h/2+.064)
     B(u,v,lift+.051,.076,.082,.019,gilt)
     for(let n=1;n<3;n++){
      B(u-j*.056*n,v,lift+.046,.036,.026,.014,gilt)
      B(u,v-l*.056*n,lift+.046,.026,.036,.014,gilt)
     }
    }
   }else{
    rail(.002,.019,.017,0xece0ca)
    rail(.021,.046,.011,wax,.064)
    rail(.049,.008,.044,0x8e7660,.01)
   }
   face(0,0,.093,w+.007,h+.007,paintings[i>>4],[i%4*392+6.5,floor((i%16)/4)*348+6.5,379,335,1568,1392])
   const u=width*.5+.232,v=-.329
   B(u,v,.026,.327,.098,.034,white)
   face(u,v,.047,.318,.089,label,[i%4*256+1,floor(i/4)*72+2,254,68])
  })
 }

 const palette=[0x263a45,0x922c25,0xd2c286,0x403d36,0xe3b326,0x4f796f,0x412c29,0xb05338,0xe9d9b2]
 const book=(x,y,z,i,w=.221,h=.314)=>{
  group(x,y,z,0,()=>{
   B(0,h*.5,.025,w+.018,h+.016,.048,palette[i%9])
   B(0,h*.5,.051,w+.005,h+.013,.012,0xece1cd)
   atlas(i%70,0,h*.57,.062,w,h*.81)
   B(0,h*.072,.062,w*.776,h*.021,.011,black)
  })
 }
 function tote(x,y,z,i){
  group(x,y,z,0,()=>{
   const c=i%2?0x2a2a2b:0xded1b8
   B(0,.146,0,.287,.289,.134,c)
   B(0,.295,0,.276,.012,.113,0x3a2820)
   B(0,.251,.076,.172,.017,.012,i%2?0xf2e7d8:0x3d3630)
   atlas(i%70,0,.129,.078,.142,.153)
   for(let s of sides){
    const z=s*.057
    for(let t of sides)R(.078*t,.289,z,.061*t,.403,z,.009,c,4)
    R(-.061,.403,z,.061,.403,z,.009,c,4)
   }
  })
 }
 function miniature(x,y,z,i,r=.142){
  const mat=i%2?white:brass
  group(x,y,z,0,()=>{
   B(0,.027,0,.41,.054,.33,0x383530)
   B(-r*.91,.176,-.05,r*.76,.245,.122,mat)
   for(let j=0;j<5;j++){
    const h=.054+j*r*.276
    post(.036,.028,h,h+r*.103,r*(.65+.052*j),0x66594b,12)
    post(.036,.028,h+r*.1,h+r*.286,r*(.749+.057*j),mat,14)
   }
   post(.036,.028,.054+1.39*r,.056+1.534*r,r*.47,0x918479,12)
  })
 }
 function books(x,y,z,i,n=6){
  const r=k.rng(i*33+78)
  for(let j=0;j<n;j++){
   const h=.212+r()*.118,u=x+.047*(j-(n-1)/2)
   B(u,y+h/2,z,.044,h,.19,palette[(i+j)%9])
   if(j%2)B(u,y+.197,z+.099,.026,.015,.008,0xe7e0d1)
  }
 }
 function pile(x,y,z,i){
  for(let j=0;j<4;j++){
   B(x,y+j*.048+.022,z,.315,.045,.219,palette[(j+i)%9],.022*j)
   B(x,y+j*.048+.022,z+.112,.278,.031,.011,0xdbd1bc,.018*j)
  }
  atlas((i+1)%70,x,y+.194,z,.274,.193,0,-half)
 }
 function shelf(x,z,a,w,i,curved){
  group(x,D,z,a,()=>{
   const h=2.66
   B(0,.078,-.061,w,.156,.334,wood)
   B(0,.158,.011,w,.04,.43,wood)
   B(0,1.216,-.186,w-.087,2.36,.093,0xe3c8ab)
   for(let s of sides){
    const X=s*(w/2-.044)
    B(X,h/2,-.032,.076,h,.348,wood)
    R(X,h,-.212,X,h,.143,.039,wood,10)
    B(X,.782,.144,.043,1.19,.021,0x9c5f2e)
   }
   B(0,h-.073,-.011,w-.081,.073,.399,wood)
   B(0,h-.117,-.017,w*.83,.014,.052,light)
   for(let j=0;j<5;j++){
    const Y=.502+j*.471,k=i*5+j
    B(0,Y-.024,0,w-.082,.048,.34,wood)
    B(0,Y-.012,.182,w-.129,.024,.034,0xe3a367)
    B(0,Y-.054,.072,w*.79,.016,.031,light)
    if((i+j)%4===1){
     books(-w*.221,Y,.039,k+11,6)
     pile(w*.243,Y,.046,k)
    }else if(j===3&&i%3===1){
     tote(-w*.219,Y,.035,k)
     tote(w*.221,Y,.031,k+1)
    }else{
     book(-w*.231,Y,-.025,k+1,.22,.323)
     book(w*.235,Y,-.029,66-k%62,.246,.349)
     if(w>1.538)book(0,Y,-.054,k+6,.239,.312)
    }
   }
   if(curved){
    // Narrow amber stanchions rise above shelving and curve at the cap.
    post(-w*.5,.141,D*.041,2.631,.034,wood,8)
    R(-w*.5,2.631,.141,-w*.5,2.712,.012,.036,wood,8)
    R(-w*.5,2.712,.012,-w*.5,2.724,-.169,.036,wood,8)
   }
  })
 }
 function island(i){
  const [x,z,w,d]=islands[i]
  group(x,D,z,0,()=>{
   const checkout=i>2,h=checkout?1.029:.842
   B(0,.052,0,w-.137,.105,d-.16,dark)
   B(0,.466,0,w-.065,.693,d-.237,wood)
   B(0,h-.043,0,w,.086,d,wood)
   B(0,h+.006,0,w-.029,.014,d-.024,0xe7b383)
   for(let s of sides){
    const a=s*(w/2-.023)
    B(a,h/2,0,.043,h-.036,d-.048,wood)
    B(0,.431,s*(d*.5-.127),w-.131,.569,.046,0x734226)
    B(0,.419,s*(d*.5-.051),w-.092,.041,.19,wood)
    B(0,.136,s*(d*.5-.051),w-.092,.042,.19,wood)
    for(let j=-1;j<=1;j++){
     const x=w*j*.331
     B(x+w*.159,.442,s*(d*.5-.048),.037,.569,.17,wood)
     group(x,.446,s*(d*.5-.055),s<0?PI:0,()=>{
      book(0,0,.011,i*13+4+j,.169,.203)
      if(!checkout)books(.167,-.288,0,i*7+j,4)
     })
    }
   }
   const y=h+.016
   if(checkout){
    B(0,y+.031,0,.408,.062,.236,black)
    B(0,y+.172,0,.166,.247,.039,0x444343)
    B(0,y+.301,.051,.561,.297,.041,0x302d2b,0,-.193)
    B(0,y+.301,.024,.523,.244,.013,0x647a78,0,-.193)
    tote(.496,y,-.143,13)
    return
   }
   for(let j=0;j<5;j++){
    const u=(j-2)*w*.182
    if(i===2||j===0)tote(u,y,.165,3*i+j)
    else pile(u,y,.232,i*7+j)
    if(j%2===0)book(u,y,-.276,i*20+j,.294,.397)
    else books(u,y,-.214,i+j,5)
   }
  })
 }
 function shop(){
  room(-15.841,4.644,-5.205,13.764,D,shopTop)
  room(-5.205,8.66,-4.674,11.23,D,shopTop)
  room(cut0,mz-gap0,-15.841,mz+gap0,D,shopTop)
  roundRoom(shopR,gap0,D,shopTop)
  long(-15.841,4.644,mz-gap0,1,D,shopTop)
  long(-15.841,mz+gap0,13.771,1,D,shopTop)
  long(-5.311,4.644,8.66,-1,D,shopTop)
  long(-5.311,11.23,13.764,-1,D,shopTop)
  wide(4.644,-15.841,-5.205,1,D,shopTop)
  for(let s of sides){
   wide(mz+s*gap0,cut0,-15.841,-s,D,shopTop)
   B(-5.121,1.815,9.945+s*1.288,.463,2.624,.079,wood)
   B(-5.111,1.835,9.945+s*1.239,.491,2.606,.033,brass)
  }
  B(-5.114,3.456,9.945,.409,.681,2.677,wood)
  B(-5.116,3.119,9.945,.483,.057,2.672,brass)
  // The outward display connects to the same glazed room from Fifth.
  B(-11.2,2.138,13.854,12.14,3.59,.032,glass)
  B(-16.557,2.228,13.754,1.387,3.536,.122,white)
  B(-16.009,2.141,12.059,.193,3.371,3.812,white)
  B(-10.61,.883,13.404,10.743,.738,.723,white)
  B(-10.61,1.256,13.408,10.794,.052,.753,wood)
  B(-10.61,3.618,13.612,10.779,.205,.455,white)
  sign(13,-9.126,3.161,13.661,0,2.21)
  for(let j=0;j<7;j++){
   const X=-15.436+j*1.415
   book(X,1.294,13.475,j*7+1,.538,.784)
   if(j%2)tote(X+.451,1.285,13.485,j)
   else pile(X-.43,1.284,13.453,j)
  }
  for(let i=0;i<2;i++){
   const x=-10.759,z=9.196,r=i?2.82:3.331,y=shopTop-(i?.136:.061)
   ring(x,z,i?0:r-.156,r,y,i?white:light,64,true)
   drum(x,z,r,y,shopTop,white,64)
  }
  ring(mx,mz,0,3.168,shopTop-.104,white,60,true)
  drum(mx,mz,3.168,shopTop-.104,shopTop,white,60)
  ring(mx,mz,3.183,3.471,shopTop-.039,light,60,true)
  for(let j=0;j<8;j++){
   const a=(j+.211)*PI/4
   for(const [x,z,r] of [[mx,mz,2.849],[-10.759,9.196,2.462]]){
    post(x+r*cos(a),z+r*sin(a),shopTop-.177,shopTop,.075,0x58554f,9)
    post(x+r*cos(a),z+r*sin(a),shopTop-.183,shopTop-.172,.064,light,9)
   }
  }
  track(-10.39,6.487,PI,8.925,6,shopTop)
  track(-10.14,12.391,0,8.423,6,shopTop)
  track(mx+4.545,mz,-half,4.91,3,shopTop)
  // The tiered center table follows the curve of the Monitor.
  post(mx,mz,D,D+.693,1.654,wood,44)
  post(mx,mz,D+.693,D+.782,1.796,wood,48)
  post(mx,mz,D+.785,D+1.083,1.072,0xe7a767,36)
  post(mx,mz,D+1.086,D+1.134,1.204,wood,40)
  post(mx,mz,D+1.131,D+1.386,.49,wood,26)
  miniature(mx,D+1.391,mz,1,.294)
  for(let j=0;j<14;j++){
   const a=j*tau/14
   group(mx,D+.785,mz,a,()=>{
    if(j%3===1)tote(0,0,1.474,j)
    else pile(0,0,1.524,j*3)
    if(j%2)miniature(0,.351,.846,j)
    else book(0,.36,.824,j+21,.249,.326)
   })
  }
 }
 const fronts=Array.from({length:6},(_,j)=>[-14.94+1.697*j,4.975,0,1.692])
 for(let j=0;j<12;j++){
  const a=1.136+(tau-2*1.136)*j/11
  fronts.push([mx+5.636*cos(a),mz+5.636*sin(a),-half-a,1.892])
 }
 stages(loft,elevators,...benches.map(q=>function furniture(){seat(...q)}),
  ...Array.from({length:8},(_,row)=>function collection(){
   for(let j=0;j<4;j++)picture(row*4+j)
  }),shop,function separateStoreStock(){
    // A closed floor slab separates the shelves and small articles from
    // all upper rooms. Do not submit those batches inside the galleries.
    k.flush()
    k.parent.userData.guggenheimStore=k.parent.children.length
  },...islands.map((_,i)=>function cabinet(){island(i)}),
  ...fronts.map(([x,z,a,w],i)=>function library(){shelf(x,z,a,w,i,i>=6)}))
}
function prepareView(group,eye,site){
 const from=group.userData.guggenheimStore
 if(from==null)return
 const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
 const inside=x> -31.5&&x<34&&z> -17&&z<16.41&&y<4.217
 const windowSide=z>=13.48&&z<109&&abs(x+11)<96&&z>1.06*y
 const see=inside||windowSide
 if(group.userData.stockVisible===see)return
 for(let j=from;j<group.children.length;j++)group.children[j].visible=see
 group.userData.stockVisible=see
}
const routes=[
 [[-14.757,9.945],[-14.757,7.76],[-18.559,7.76],[-18.883,9.117],[-19.652,10.268],[-20.803,11.037],[-22.16,11.307],[-23.517,11.037],[-24.668,10.268],[-25.437,9.117]],
 [[-11.746,-3.613],[-11.746,-7.343],[-15.844,-7.343],[-16.954,-7.414],[-16.954,-12.941],[-21.553,-12.941],[-21.553,-7.563],[-25.227,-7.563],[-25.227,-12.475],[-28.491,-12.475],[-28.491,-6.728],[-20.04,-6.728]],
 [[-10.16,-3.352],[-10.16,7.76],[-18.263,7.76],[-17.27,7.76],[-17.642,9.631],[-18.702,11.218],[-20.289,12.278],[-22.16,12.65],[-24.031,12.278],[-25.618,11.218],[-26.678,9.631],[-27.05,7.76],[-26.678,5.889]],
 [[-11.24,-3.478],[-13.282,-1.442],[-13.282,6.478],[-12.451,8.682],[-12.451,12.579],[-10.082,12.579],[-10.082,6.336]]
]
window.GuggenheimWing={build,walk,block,lifts,mount,cuts,prepareView,routes}
})()
