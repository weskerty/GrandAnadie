'use strict'
// East Broome, Lafayette to Mulberry. Coordinates in the projected city grid.
// The two surviving phases of the American Express block share one BIN.
;(()=>{
const {atan2,hypot,cos,sin,PI,max,min,round}=Math,arms=[-1,1]
const red=0x9b4933,russet=0x763c2f,brick=0xa45643,coral=0xb3684c,umber=0x674536,
 ivory=0xe1d6c3,putty=0xbba991,sand=0xbaa07c,stone=0xb9afa0,ebony=0x171918,
 gray=0x66645d,iron=0x2b2926,moss=0x34453d,wine=0x742122,brass=0xb08650,
 wood=0x825434,sage=0x65746b,pearl=0xe5e1d5,smoke=0x3f474c
// Shop text, secondary line, frame, awning colour, display mode.
const names={
  corner:['199   LAFAYETTE','CORNER   •   SOHO',iron,ebony,1],
  wine:['D E S P A Ñ A','VINOS   Y   MÁS',umber,0x972238,2],
  pantry:['JAMÓN    •    QUESO','M E R C A D O',umber,0xb8283f,2],
  food:['DESPAÑA','FINE FOODS    •    TAPAS CAFÉ',umber,0xb8283f,2],
  loft:['406    BROOME','S T U D I O S',iron,0,1],
  cleve:['2    CLEVELAND   PLACE','RESIDENCES',iron,0,0],
  cafe:['C A F É','CLEVELAND  PLACE',moss,0x405044,2],
  taq:['THE   CORNER','L A   E S Q U I N A',0x96452b,0x96231a,2],
  brasserie:['LA   ESQUINA','C E R V E C E R I A',0x313c32,0x254438,2],
  stair:['1 9 5','LAFAYETTE   STREET',smoke,iron,0],
  salon:['L A F A Y E T T E','STUDIO   /   203',0x343b41,0,1],
  atelier:['409    BROOME','N E W   Y O R K',iron,0,1],
  goods:['S T U D I O','OBJECTS    &    BOOKS',moss,0,1],
  lobby:['187','LAFAYETTE   STREET',iron,0,0],
  tailor:['1 9 1','C L O T H I E R S',0x47322c,0x312622,1],
  knit:['LAUREN   MANOOGIAN','407    BROOME   ST',0x695b4d,0,1],
  pop:['405    BROOME   ST','G A L L E R Y',iron,0,1],
  shop:['403    BROOME   ST','N E W    Y O R K',ebony,0,1],
  centre:['257   CENTRE','S   T   U   D   I   O   S',0x424234,0,0],
  gallery:['C E N T R E','F I N E   A R T',iron,0,1],
  small:['253    CENTRE','S O H O',wine,0x61372f,1],
  port:['251    CENTRE','L O F T S',iron,0,0],
  campus:['400   BROOME','NYU   •   RESIDENTIAL COLLEGE',0x392759,0x483068,0],
  lease:['RETAIL   SPACE','B R O O M E    S T R E E T',0x264842,0,1],
  brickhouse:['CLEVELAND   PLACE','N O L I T A',iron,0,0],
  barber:['SOHO   NYC   BARBERS','BARBER    SHOP',iron,ebony,3],
  table:['N O L I T A','DINING ROOM',0x41332c,0x6b2925,2],
  dining:['BREAKFAST    LUNCH    DINNER','TAQUERIA   Y   CAFE',0x533125,0xa32214,2],
  club:['The  Wooly','N O L I T A',0x443033,0x6b2925,2],
  bar:['BROOME  ST.  PROJECT','389    BROOME',0x453727,0,2],
  park:['P A R K','391   BROOME    •    PARKING',0x1b4150,0,0],
  loading:['F R E I G H T','NO   PARKING',smoke,0,0]
}
// Each elevation runs from left to right as seen from its street. The fifth
// field is the fraction of the width from the centre line to an iron stair.
const lots=[
 [1066733,27.2,7,red,4.87,
  [3,1,11,'corner wine food pantry loft',null,'browning'],
  [4,3,7,'salon stair corner',null,'laf'],
  [1,0,11,'loft cleve loading',null,'east'],
  [0,5,6,'brasserie cafe',.15,'epstein'],
  [5,4,6,'dining taq',null,'taq']],
 [1007001,29.5,8,russet,4.74,
  [0,10,3,'atelier',.077],[10,5,9,'tailor goods lobby goods',null,'buchman']],
 [1007002,26.98,7,brick,4.44,[0,17,3,'knit'],[10,8,3,'port',.187]],
 [1007003,26.3,7,coral,4.53,[9,7,6,'shop pop'],[0,9,8,'loading centre gallery']],
 [1007004,9.26,3,red,3.67,[1,0,4,'small',0]],
 [1007193,30.6,8,0xc7c0b0,4.31,[4,1,6,'lease campus',null,'annex'],[7,4,9,'brickhouse loading lease',null,'annex']],
 [1007205,21.4,6,brick,4.18,[0,10,3,'barber',.073]],
 [1007204,22.01,6,0xd4c7b7,4.52,[31,29,6,'club table',-.21],[12,11,4,'club table',.21]],
 [1066723,3.05,1,0x456469,2.83,[0,3,2,'park'],[3,2,2,'park']],
 [1006962,16.2,4,0x8f4836,4.43,[0,16,3,'bar',-.12]]
]
// The building survey includes the projecting kiosk canopy. Leave the
// sheltered approach clear of the pedestrian route turning at Centre Market.
const groundRing=(bin,p)=>bin===1066723?p.map(([x,z],i)=>i===0||i===3?[x+.14,z+1.21]:[x,z]):p
const ids=lots.map(t=>String(t[0]))
const keyNames=Object.keys(names)
const len=(p,q)=>hypot(q[0]-p[0],q[1]-p[1])
function basis(p,q){
 const w=len(p,q),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,c=(q[0]-p[0])/w,s=(q[1]-p[1])/w
 return {x,z,c,s,w,yaw:-atan2(s,c)}
}
const pos=(g,u,v)=>[g.x+u*g.c-v*g.s,g.z+u*g.s+v*g.c]
function faces(p,defs,fn){
 for(let [a,b,n,shops,esc,style] of defs){
  const g=basis(p[a],p[b])
  if(style==='laf'){
   const d=g.w*.448
   fn(basis(p[a],pos(g,d-g.w/2,0)),6,'salon brasserie',null,'epsteinL')
   fn(basis(pos(g,d-g.w/2,0),p[b]),7,'stair corner',null,'laf')
  }else fn(g,n,shops,esc,style)
 }
}
function entries(w,shops,fn){
 let row=shops.split(' '),u=w/row.length
 row.forEach((key,i)=>{
   const x=u*(i+.5)-w/2
   fn(x,u,key,x+(u>6?u*(i%2?.174:-.17):0),min(2.04,u*.388))
 })
}
const obstacles=[],recesses=[],blocks=[]
const booth=[[407.2,6.43],[429.32,5.9],[431.96,17.56],[433.52,17.11],[438.07,33.16],[438.2,33.97],[436.55,34.24],[437.22,38.44],[436.8,39.84],[411.59,42.88]]
const cars=[
 [416.5,13.2,1.71,0x65747a],[417.3,18.8,1.7,0x777671],[417.7,21.6,-1.436,0x1c2630],
 [418.1,24.5,1.681,0x9e9f9d],[418.7,30.2,1.699,0x202023],[418.8,33.1,-1.441,0x7c4032],
 [419.2,35.9,1.69,0x434c54],[427.25,10.1,1.665,0x152433],[427.96,13.13,-1.453,0xe3e0d6],
 [430.53,19.03,-1.431,0x353b45],[431.48,22,1.72,0x424445],[432.34,25.07,1.72,0x858989],
 [432.78,28.13,-1.454,0xbfc1bf],[433.53,31.17,-1.454,0x282523],[433.5,36.46,1.68,0x1c2120]
]
function init(k,b){
 blocks.length=obstacles.length=recesses.length=0
 for(let [id,h,n,c,ground,...runs] of lots){
  if(!b.members[id])continue
  let p=groundRing(id,b.members[id])
  let openings=[]
  blocks.push({p,box:CityGeo.bbox(p),openings})
  faces(p,runs,(g,j,shops)=>entries(g.w,shops,(x,w,key,u,d)=>{
   if(key==='loading'||key==='park')return
   let opening={g,u,d:d*.5-.12}
   openings.push(opening);recesses.push(opening)
  }))
 }
 for(let [x,z,yaw] of cars)obstacles.push([x,z,cos(yaw),sin(yaw)])
}
function isOpen({g,u,d},x,z){
 const a=x-g.x,b=z-g.z,v=-a*g.s+b*g.c
 return v>-.852&&v<.19&&Math.abs(a*g.c+b*g.s-u)<d
}
function blocked(x,z){
 if(x<328||x>448||z< -64||z>50)return false
 for(let {p,box:q,openings} of blocks){
   if(x<q[0]||z<q[1]||x>q[2]||z>q[3])continue
   if(CityGeo.contains(p,x,z)&&!openings.some(r=>isOpen(r,x,z)))return true
 }
 if(x>410&&z>6)for(let [u,v,s,t] of obstacles){
  if(Math.abs((x-u)*s-(z-v)*t)<1&&Math.abs((x-u)*t+(z-v)*s)<2.19)return true
 }
 return false
}
const assets=new WeakMap()
function materials(k,lod){
 const key=k.shared||k
 if(!assets.has(key))assets.set(key,{})
 const saved=assets.get(key),T=k.T,r=k.rng(19401)
 if(!saved.flat)saved.flat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})
 if(lod===2||saved.ready)return saved
 const out={flat:saved.flat}
 function tile(size,scale,draw){
  const m=k.paintSteps(size,size,draw);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.setScalar(1/scale)
  return new T.MeshStandardMaterial({map:m,vertexColors:true,side:T.DoubleSide,roughness:.86})
 }
 out.brick=tile(512,3.21,function* brickwork(c,w){
  c.fillStyle='#d4cebf';c.fillRect(0,0,w,w)
  for(let i=0;i<42;i++)for(let j=-1;j<15;j++){
   const x=(j+(i%2)*.5)*w/15,y=i*w/42,v=179+r()*73
   c.fillStyle='rgb('+v+','+(v-r()*12)+','+(v-r()*21)+')'
   c.fillRect(x,y,32.959,11.19)
   c.fillStyle='#402e2456';c.fillRect(x,y,33.05,.98)
   c.fillStyle='#fff4';c.fillRect(x,y+10.5,33,.65)
  }
  for(let j=0;j<8200;j++){
   if(j%1536===0)yield
   c.fillStyle=j%2?'#f6e3d124':'#230f0524';c.fillRect(r()*w,r()*w,1+r()*3,1.27)
  }
  for(let j=0;j<44;j++){let y=r()*512,x=r()*512,h=35+r()*188;c.fillStyle='#5941320b';c.fillRect(x,y,4+r()*12,h)}
 })
 out.paving=tile(256,4,function* paving(c,w){
  c.fillStyle='#b4b4b2';c.fillRect(0,0,w,w)
  for(let j=0;j<9600;j++){
   if(j&&j%1536===0)yield
   c.fillStyle=j%2?'#ebe4d62a':'#0f151e31';c.fillRect(r()*w,r()*w,1.6,1.6)
  }
 })
 const atlas=k.paintSteps(1536,1024,function* windows(c){
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   for(let i=0;i<16;i++){
    c.save();c.translate((i%8)*192,Math.floor(i/8)*256)
    let sash=[iron,0x383838,gray,0xd5cbba][i%4],arch=i>=8
    if(arch){
     c.beginPath();c.arc(96,93,92,PI,0);c.lineTo(188,256);c.lineTo(4,256);c.closePath();c.clip()
    }
    fill(0,0,192,256,'#191719')
    let bg=c.createLinearGradient(0,0,0,256)
    bg.addColorStop(0,i%2?'#709097':'#54666d');bg.addColorStop(1,'#141618')
    c.fillStyle=bg;c.fillRect(8,6,176,244)
    for(let x=6;x<=168;x+=36){
     let y=48+r()*75
     fill(x,y,36,250-y,'#151b20a2')
     for(let k=y+9;k<242;k+=23)fill(x+7,k,22,13,r()>.892?'#ffdc8a70':'#02090e81')
    }
    if(i%3!==1){
      let h=46+r()*116
      fill(8,8,176,h,'#dbd6bc77')
      for(let v=9;v<h;v+=5)fill(8,v,176,1.5,'#251a184c')
    }
    const col='#'+sash.toString(16)
    for(let x of [7,...(i%3===2?[68,128]:i%3?[96]:[]),184]){
     fill(x-4,4,8,245,col);fill(x-2,6,1.8,243,'#ffffff36')
    }
    for(let y of [6,arch?94:124,249]){
     fill(5,y-4,182,9,col);fill(8,y-3,176,1.65,'#ffffff42')
    }
    c.restore()
    yield
   }
   c.textAlign='center';c.textBaseline='middle'
   for(let [i,[title,small]] of Object.values(names).entries()){
     c.save();c.translate(i%4*384,512+(i>>2)*64)
     c.fillStyle='#f4e9cf';c.font='bold 32px '+(i%3?'Arial':'Georgia')
     c.fillText(title,192,23,358);c.font='bold 12px Arial';c.fillText(small,192,49,352)
     c.restore()
     yield
   }
 })
 out.art=new T.MeshBasicMaterial({map:atlas,alphaTest:.34})
 out.art.userData.noShadow=true
 out.glass=new T.MeshBasicMaterial({transparent:true,opacity:.31,depthWrite:false})
 out.glass.customProgramCacheKey=()=>'broome east panes 1'
 out.glass.onBeforeCompile=s=>{
  const attr='varying vec3 storefrontRay, storefrontN;\n'
  s.vertexShader=attr+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    storefrontRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    storefrontN=mat3(modelMatrix)*normal;
  `)
  s.fragmentShader=attr+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 n=normalize(storefrontN),e=normalize(storefrontRay),r=reflect(e,n);
    float edge=1.-abs(dot(e,n));
    vec3 pos=cameraPosition+storefrontRay;
    float t=21./max(.22,abs(dot(r,n)));
    vec3 hit=pos+t*r;
    vec2 b=vec2(dot(hit.xz,n.zx*vec2(1.,-1.))/2.66,hit.y/3.72);
    vec2 f=fract(b);
    float glow=fract(sin(dot(floor(b),vec2(42.71,82.1)))*3713.314);
    float pane=step(.23,f.x)*step(f.x,.78)*step(.19,f.y)*step(f.y,.88);
    vec3 reflectedFront=mix(vec3(.33,.211,.159),vec3(.054,.108,.13),pane)*(.74+.32*glow);
    vec3 sky=vec3(.54,.668,.76);
    vec3 street=mix(vec3(.115,.124,.129),reflectedFront,smoothstep(.3,1.,hit.y));
    diffuseColor.rgb=mix(street,sky,step(23.+floor(sin(floor(b.x/4.))*3.),hit.y));
    diffuseColor.a=.19+.48*edge*edge;
  `)
 }
 out.warm=new T.MeshBasicMaterial({color:0xffdb9b})
 k.phases(function publishBroome(){out.ready=true;assets.set(key,out)})
 return out
}
function build(k,b,lod=0){
 const {T,box:B,rod:R,group:G,plane:P}=k,m=materials(k,lod),near=lod===0,far=lod===2
 const rng=k.rng(402901),trans=new T.Matrix4(),color=new T.Color(),cardbank=new Map()
 function quad(v,c,mat=m.flat,uv=[0,0,1,0,1,1,0,1]){
  const g=new T.BufferGeometry(),n=v.length
  g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const a=color.setHex(c).toArray()
  g.setAttribute('color',new T.Float32BufferAttribute(v.flatMap(()=>a),3))
  g.setIndex(n===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();k.add(g,mat)
 }
 function floor(p,y,c,mat=m.flat){
  let a=new T.BufferGeometry()
  a.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,y,z]),3))
  a.setAttribute('uv',new T.Float32BufferAttribute(p.flat(),2))
  a.setAttribute('color',new T.Float32BufferAttribute(p.flatMap(()=>color.setHex(c).toArray()),3))
  a.setIndex(T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse())
  a.computeVertexNormals();k.add(a,mat)
 }
 function wall(a,d,y,h,c,mat=m.flat){
  let w=len(a,d)
  if(w<.005)return
  quad([[a[0],y,a[1]],[d[0],y,d[1]],[d[0],h,d[1]],[a[0],h,a[1]]],c,mat,[0,y,w,y,w,h,0,h])
 }
 function panel(x,y,z,w,h,c,mat=m.flat){
  wall([x-w*.5,z],[x+w*.5,z],y-h*.5,y+h*.5,c,mat)
 }
 function card(id,x,y,z,w,h,angle=0){
  if(!cardbank.has(id)){
   let g=new T.PlaneGeometry(),uv=g.attributes.uv,sign=typeof id==='string',i=sign?keyNames.indexOf(id):id
   let u=(i%(sign?4:8))*(sign?384:192),v=sign?512+(i>>2)*64:(i>>3)*256
   for(let j=0;j<4;j++)uv.setXY(j,(u+2+uv.getX(j)*(sign?380:188))/1536,1-(v+2+(1-uv.getY(j))*(sign?60:252))/1024)
   cardbank.set(id,g)
  }
  trans.makeRotationY(angle);trans.scale(new T.Vector3(w,h,1));trans.setPosition(x,y,z)
  k.add(cardbank.get(id),m.art,trans)
 }
 // Back and end faces stay hidden on shallow ornament and window bands.
 const ridge=new T.BoxGeometry()
 ridge.setIndex(Array.from(ridge.index.array).slice(12,30))
 function trim(x,y,z,w,h,d,c){
  k.add(ridge,c,trans.makeScale(w,h,d).setPosition(x,y,z))
 }
 function cornice(w,y,c,depth=.39){
   B(0,y,.083,w+.14,.183,depth,c)
   if(!near)return
   B(0,y+.129,.157,w+.18,.078,depth+.076,c)
   trim(0,y-.143,.062,w,.133,depth*.72,c)
   panel(0,y-.23,.184,w,.037,umber)
 }
 function roofPlate(p,y,h,c,details=false,holes=[]){
  floor(p,h,0xa6a199,far?m.flat:m.paving)
  p.forEach((a,i)=>{
   let d=p[(i+1)%p.length],w=len(a,d)
   if(w<.01)return
   let start=holes[i]??y
   wall(a,d,start,h,c,far?m.flat:m.brick)
   if(near&&w>2){
     let g=basis(a,d)
     B(g.x,h+.106,g.z,w,.241,.209,c,g.yaw)
     B(g.x,h+.254,g.z,w+.077,.064,.272,gray,g.yaw)
   }
   if(!far&&details&&w>4.5){
    let g=basis(a,d)
    G(g.x,0,g.z,g.yaw,()=>{
      let n=max(1,round(w/2.74))
      for(let j=0;j<n;j++)for(let t=y+1.54;t<h-.7;t+=3.29)card(3,j*w/n-(n-1)*w/n/2,t,.035,1.48,1.82)
    })
   }
  })
 }
 function staircase(x,y0,h,n){
  if(far)return
  let h1=(h-y0)/(n-1),w=3.36,c=iron
  for(let j=0;j<n-1;j++){
    let y=y0+j*h1+.244
    B(x,y,.733,w,.131,1.35,c)
    if(!near)continue
    B(x,y+.956,1.367,w,.057,.064,c)
    trim(x,y+.271,1.367,w,.047,.049,c)
    for(let i=-7;i<=7;i++)panel(x+i*.228,y+.499,1.368,.029,.956,c)
    for(let s of arms){
      B(x+s*1.647,y+.969,.747,.041,.041,1.311,c)
      B(x+s*1.647,y+.49,.116,.049,.95,.057,c)
      B(x+s*1.276,y-.431,.657,.058,.068,1.41,c,0,-.6)
    }
    if(j===n-2)break
    let d=j%2?1:-1
    for(let z of [.475,1.158]){
      B(x,y+h1/2,z,hypot(2.39,h1),.119,.065,c,0,0,d*atan2(h1,2.39))
      B(x,y+h1/2+.785,z,hypot(2.39,h1),.055,.043,c,0,0,d*atan2(h1,2.39))
    }
    for(let i=1;i<11;i++)B(x+d*(i/11-.5)*2.39,y+i*h1/11,.822,.225,.046,.691,c)
  }
 }
 function glazing(x,y,w,h,z,idx,tone,arch,deep){
  const a=x-w*.5,e=x+w*.5,t=y+h*.5,b=y-h*.5
  if(near&&!arch){
   panel(x,y,z-.012,w+.092,h+.105,ebony)
   for(let v of [a,e])wall([v,z],[v,z+.115],b,t,tone)
  }
  card(idx+(arch?8:0),x,y,z,w,h)
  if(!near)return
  trim(x,b-.035,z+.077,w+.192,.104,.26,tone)
  if(arch){
    const rad=w/2,H=min(h*.36,rad*1.48),center=t-H
    for(let i=0;i<10;i++){
      const point=(j,d)=>[x+(rad+d)*cos(j*PI/10),center+(H+d)*sin(j*PI/10),z+.058]
      quad([point(i,0),point(i,.156),point(i+1,.156),point(i+1,0)],i%2?tone:putty)
    }
  }else{
   quad([[a-.061,t,z+.059],[e+.061,t,z+.059],[e+.177,t+.224,z+.058],[a-.177,t+.224,z+.058]],tone)
   if(deep){
     trim(x,t+.114,z+.097,.195,.349,.138,stone)
     for(let s of arms)panel(x+s*w*.5,y,z+.117,.074,h,tone)
   }
  }
  if(rng()<.058&&w>1){
    B(x+.103,b+.187,z+.256,.668,.366,.454,0x9c9a8c)
    panel(x+.103,b+.187,z+.494,.533,.256,0x4f504d)
    for(let j=0;j<3;j++)panel(x+.103,b+.11+j*.058,z+.499,.534,.013,0x928d7c)
  }
 }
 function upper(g,id,h,n,c,low,N,esc,style){
  const w=g.w,delta=(h-low)/(n-1),brown=id===1066733,ionic=id===1007003,annex=id===1007193,
   redwing=brown&&!style.startsWith('epstein')&&style!=='taq',buch=style==='buchman',terr=id===1007002
  if(!far&&n>1){
   cornice(w,h-.19,ionic||terr||id===1007204?iron:redwing?russet:stone,.582)
   cornice(w,low,annex?gray:ionic||terr?putty:iron,.336)
   if(near)for(let j=0,n=round(w/.537);j<n;j++){
     let x=(j+.5-n*.5)*w/n
     trim(x,h-.518,.12,.147,.326,.245,redwing?russet:ionic||terr?iron:stone)
   }
  }
  if(far)return
  for(let row=1;row<n;row++){
    const top=row===n-1,H=low+(row-.5)*delta,rise=delta*(annex?.56:.667)
    let bays=(style==='browning'&&top?15:style==='laf'&&top?8:buch&&top?16:buch&&row===6?14:N)
    let pitch=w/bays,edge=annex?gray:ionic||terr?putty:redwing?0x873f2d:stone
    if(near&&((redwing&&row%2===0)||(ionic&&[2,3].includes(row))||(terr&&row>=4)||(id===1007001&&[1,5,6].includes(row))||(annex&&row===2)))cornice(w,H+delta*.5,redwing?russet:putty,row===3?.42:.298)
    for(let j=0;j<bays;j++){
      const x=(j+.5-bays/2)*pitch,jamb=x-pitch*.5
      let arched=(redwing&&top)||(id===1007204&&(row===1||top))||(buch&&row===6&&(j<2||j>=bays-2))
      let pair=annex||style==='epsteinL'||(buch&&row<=5&&j>=2&&j<7)
      if(ionic&&N===8&&j===0)continue
      let tone=annex?0xa99f91:edge
      for(let q of pair?arms:[0]){
       let X=x+q*pitch*.193,W=min(pair?2.06:2.24,pitch*(pair?.338:annex?.711:.607))
       glazing(X,H,W,rise,.051,(annex?2:(row+j*3+id)%8),tone,arched,ionic&&row===3||terr&&row<=4)
      }
      if(!near)continue
      if(ionic&&row>=4&&j%2===0||brown&&(style==='browning'||style==='epsteinL')&&j%3===0&&!top||buch&&row<6||annex){
        let X=jamb+(j===0?.168:0),D=annex?.193:.341
        trim(X,H,.104,.413,delta,D,c)
        if(ionic&&top||row===1||brown&&row===n-2||buch&&row===5){
          B(X,H+delta*.5-.456,.183,.589,.279,D+.164,edge)
          B(X,H+delta*.5-.259,.249,.693,.099,D+.201,edge)
          if(ionic)for(let t of arms)R(X+.239*t,H+delta*.5-.432,.39,X+.239*t,H+delta*.5-.432,.469,.111,stone,8)
        }
        if(buch||brown)for(let y of [-1,0,1])panel(X,H+y*.947,.284,.428,.048,0x57291c)
      }
      if(ionic&&row>=4){
       trim(x,H-delta*.5,.047,pitch*.71,.635,.101,0xb27550)
       panel(x,H-delta*.5,.111,pitch*.59,.392,0x935436)
       R(x,H-delta*.5,.113,x,H-delta*.5,.19,.143,putty,5)
      }
    }
  }
  if(near&&id===1007003){
    for(let j=0;j<round(w/.606);j++){
      let x=j*.606-w*.5+.313
      B(x,low+.138,.248,.233,.294,.22,putty)
      trim(x,h-.89,.158,.231,.391,.29,umber)
    }
   }
   if(esc!=null)staircase(w*esc,low,h,n)
 }
 function goods(key,x,z,w,h,i){
   let [,,frame,,theme]=names[key]
   trim(x,h*.391,z-.32,w,.202,.71,frame)
   if(theme===2){
    for(let j=0;j<3;j++){
      let y=.817+j*.558
      B(x,y,z,w,.067,.382,wood)
      for(let t=0;t<Math.floor(w/.247);t++){
       let u=x-w*.5+.137+t*.249,v=.178+rng()*.171
       let tone=[moss,brass,0x4d211d,0x324c3a,wine][Math.floor(rng()*5)]
       panel(u,y+v/2+.041,z+.075,.136,v,tone)
       panel(u,y+v+.072,z+.075,.061,.087,tone)
       panel(u,y+v*.52,z+.078,.102,.079,ivory)
      }
    }
   }else if(theme===1){
     B(x,.53,z,w*.713,.948,.737,sand)
     if(i%3){
       B(x,1.386,z,w*.476,.746,.334,0xa28362)
       B(x,1.862,z,w*.328,.205,.292,putty)
       for(let j of arms)R(x+j*w*.116,1.935,z,x+j*w*.116,2.249,z,.081,wood,6)
     }else{
       R(x,1.041,z,x,1.141,z,.283,gray,6)
       R(x,1.071,z,x,1.782,z,.267,ivory,7)
       R(x,1.758,z,x,1.988,z,.126,ivory,6)
     }
   }else if(theme===3){
      B(x,1.69,z,w*.778,1.51,.137,brass)
      B(x,1.69,z+.081,w*.705,1.33,.042,0x6f8487)
      B(x,.695,z+.75,.713,.204,.746,iron)
      B(x,.948,z+.535,.674,.552,.12,iron)
      B(x,.41,z+.63,.148,.60,.166,gray)
   }else{
      B(x,1.031,z,w*.842,.646,.605,wood)
      B(x,1.39,z,w*.884,.082,.677,brass)
      if(i%2===0)B(x,2.179,z-.473,w*.372,.931,.094,stone)
   }
   panel(x,h-.664,z+.56,.169,.694,iron)
   B(x,h-.994,z+.56,.337,.225,.328,m.warm)
 }
 // Two shopfronts can meet on the very same survey vertex. Build a
 // single shared pier there and keep both full-depth display returns.
 const jambs=[]
 function shop(g,id,low,shops){
  let w=g.w
  if(far)return
  // Storefronts with recessed doorways, complete return walls and real display
  // depth. The Broome-facing arcade remains open up to the door leaves.
  const top=low-.217
  entries(w,shops,(x,d,key,u,door)=>{
    let [a,b,paint,awn,theme]=names[key]
    B(x,top-.32,.067,d,.593,.276,paint)
    if(!near){
     B(x,(top-.61)/2,-.261,d,top-.61,.256,smoke)
     card(key,x,top-.327,.218,min(5.9,d*.89),.55)
     if(awn)B(x,top-.851,.591,d-.166,.227,1.198,awn)
     return
    }
    let z=-min(2.52,d*.435),left=x-d*.5,right=x+d*.5
    B(x,top*.5,z,d,top,.122,theme?0x4c4038:0x3a2923)
    B(x,.006,z*.5,d,.092,-z+.1,gray)
    B(x,top-.242,z*.5,d,.38,-z+.091,gray)
    for(let l of [left,right]){
      const [px,pz]=pos(g,l,0)
      const shared=jambs.find(o=>Math.abs(o.x-px)<.02&&Math.abs(o.z-pz)<.02&&o.c*g.c+o.s*g.s>.996)
      if(shared){
        if(-z>shared.depth+.005)B(l,top*.5,(z-shared.depth)*.5,.16,top,-z-shared.depth,paint)
        if(top>shared.top+.004)B(l,(top+shared.top)/2,.064,.228,top-shared.top,.343,paint)
        continue
      }
      jambs.push({x:px,z:pz,c:g.c,s:g.s,top,depth:-z})
      B(l,top*.5,z*.5,.162,top,-z+.021,paint)
      B(l,top*.5,.064,.228,top,.343,paint)
      trim(l,.308,.095,.307,.625,.406,iron)
      trim(l,top-.61,.156,.394,.214,.433,id===1007003?ivory:paint)
      panel(l,top*.493,.25,.057,top*.675,id===1007003?putty:gray)
    }
    const sign=top-.344,Y=min(2.75,top-.84)
    let textW=min(d*.866,6.6),color=awn||paint
    card(key,x,sign,.219,textW,.509)
    // Awnings have sloping fabric, an underside and scallop-width stitching.
    if(awn){
     let h=top-.655
     B(x,h-.274,.68,d-.269,.067,1.374,awn,0,.392)
     B(x,h-.642,1.322,d-.268,.249,.057,awn)
     B(x,h-.755,1.355,d-.268,.025,.035,ivory)
     for(let s of arms){
       let X=x+s*(d/2-.159)
       quad([[X,h,.08],[X,h-.575,1.324],[X,h-.575,.08]],awn)
       R(X,h-.865,.171,X,h-.585,1.255,.02,iron,4)
     }
     if(key==='food'||key==='wine')card(key,x,h-.628,1.358,min(2.556,d*.77),.206)
    }else{
      for(let s of arms){
        let X=x+s*.311*d
        B(X,top-.02,.49,.04,.043,.666,paint)
        B(X,top-.081,.751,.203,.114,.187,paint)
        B(X,top-.149,.751,.17,.039,.135,m.warm)
      }
    }
    if(key==='loading'||key==='park'){
      B(x,(top-.632)*.5,-.042,d-.29,top-.61,.131,paint)
      if(key==='loading')for(let i=.151;i<top-.7;i+=.113)panel(x,i,.036,d-.3,.029,gray)
      if(key==='park'){
       B(x,1.64,.043,d-.523,.949,.099,smoke)
       B(x,1.108,.191,d-.426,.116,.361,iron)
       B(x,1.64,.132,.068,.922,.073,paint)
      }
      return
    }
    B(u,1.349,-1.018,door,2.775,.189,paint)
    for(let t of arms){
      const X=u+t*door*.5
      B(X,Y/2,-.489,.12,Y,1.061,paint)
      trim(X,Y/2,.093,.114,Y,.137,paint)
      trim(u+t*door*.245,1.322,-.883,door*.452,2.354,.081,0x37444a)
      P(u+t*door*.245,1.328,-.831,door*.434,2.245,m.glass)
      trim(u+t*.114,1.245,-.744,.031,.664,.061,brass)
    }
    B(u,Y+.052,-.454,door,.151,1.17,paint)
    if(top-.683>Y)B(u,(Y+top-.644)/2,.014,door,top-.641-Y,.081,smoke)
    for(let [lo,hi] of [[left+.116,u-door/2-.063],[u+door/2+.063,right-.116]]){
      let a=hi-lo
      if(a<.1)continue
      const N=max(1,round(a/1.703)),W=a/N
      for(let i=0;i<N;i++){
        const X=lo+W*(i+.5)
        goods(key,X,z+.44,W*.861,top-.427,i)
        P(X,(top-.33)/2,.017,W,top-.917,m.glass)
        trim(X,.238,.068,W,.407,.212,paint)
        B(X,.463,.103,W,.055,.264,gray)
        trim(X,top-.732,.043,W,.083,.179,paint)
        trim(X,Y-.165,.028,W,.064,.159,paint)
        trim(X-W*.5,top*.421,.048,.068,top*.844,.128,paint)
      }
    }
    if(key==='dining'||key==='taq'){
      B(x,top-.176,.36,d-.33,1.23,.632,key==='taq'?iron:ivory)
      const c=key==='taq'?0x831512:0x483b33
      B(x,top-.177,.708,d-.51,.949,.092,c)
      card(key,x,top-.142,.765,d-.802,.971)
      for(let j=0;j<4;j++){
        let X=x+(j-1.5)*d*.21
        B(X,top+.56,.93,.063,.055,.664,iron)
        B(X,top+.506,1.242,.188,.155,.169,gray)
        B(X,top+.41,1.242,.162,.052,.132,m.warm)
      }
      B(x,top+.448,.384,d-.23,.158,.804,iron)
      if(key==='taq'){
       for(let j=0;j<4;j++)B(x,top+.613+j*.194,.34,d-.28,.043,.052,gray)
       for(let s of arms)B(x+s*(d/2-.306),top+.851,.35,.066,.893,.064,gray)
       B(x+d*.478,top+1.85,.477,.271,4.239,1.66,iron)
       for(let s of arms)card('taq',x+d*.478+s*.148,top+1.76,.477,1.545,.732,s*PI/2)
      }
    }
    if(key==='barber'){
      const X=left+.359
      R(X,1.8,.397,X,2.965,.397,.13,pearl,9)
      for(let i=0;i<5;i++)R(X,1.91+i*.213,.397,X,2.009+i*.213,.397,.135,i%2?0x1e5175:wine,9)
      k.sphere(X,3.052,.397,.145,.157,.145,m.warm)
    }
  })
 }
 function structure(id,h,n,c,ground,...facesList){
  if(!b.members[id])return
  let p=groundRing(id,b.members[id])
  const holes=[]
  for(let [a,d] of facesList){
    let i=d;while(i!==a){holes[i]=ground-.276;i=(i+1)%p.length}
  }
  if(id===1007193){
    roofPlate(p,-.288,11.5,c,false,holes)
    roofPlate([[393.64,-62.59],[365.11,-53.54],p[4],p[1]],11.5,30.6,c)
  }else if(id===1006962){
    roofPlate(p,-.288,5.9,c,false,holes)
    roofPlate([[438.2,33.98],[444.42,32.28],p[0],p[16],p[15],p[14]],5.9,h,c)
  }else roofPlate(p,-.288,h,c,false,holes)
  if(far)return
  if(id===1007193){
   const g=basis([393.64,-62.59],[365.11,-53.54])
   G(g.x,0,g.z,g.yaw,()=>{
    for(let j=0;j<11;j++)for(let i=0;i<5;i++)card((j+i)%4,(j-5)*2.601,13.56+i*3.631,.041,1.437,2.13)
   })
  }
  if(id===1007204){
    const X=435.94,Z=-17.89
    for(let j=0;j<3;j++){
      const a=.13+j*.695
      G(X+sin(a)*1.936,0,Z+cos(a)*1.936,a,()=>{
       for(let t=0;t<5;t++)card(t===0?8:0,0,ground+(t+.51)*(h-ground)/5,.061,.909,2.257)
       B(0,2.03,.02,1.36,3.91,.11,0x584535)
       B(0,1.943,.093,1.132,2.978,.084,0x283033)
       B(0,4.052,.125,1.442,.336,.247,wine)
       for(let y of [ground,8.12,18.42,21.854])B(0,y,.17,1.467,.191,.354,stone)
      })
    }
  }
  faces(p,facesList,(g,N,shops,esc,style)=>{
    G(g.x,0,g.z,g.yaw,()=>{
     upper(g,id,h,n,c,ground,N,esc,style)
     shop(g,id,ground,shops)
    })
  })
  for(let i=0;i<p.length;i++){
    if(holes[i])continue
    let g=basis(p[(i+1)%p.length],p[i])
    if(g.w<5.8)continue
    if(id===1007001&&i<5||id===1007002&&(i>12||i<9)||id===1007003||id===1007004||id===1007205&&i===0||id===1006962&&i<10)continue
    G(g.x,0,g.z,g.yaw,()=>{
      let n=max(2,round(g.w/3.141))
      let end=id===1007193&&i>=7&&i<9?11.5:id===1006962&&i<13?5.9:h
      for(let j=0;j<n;j++)for(let v=ground+1.68;v<end-.837;v+=3.41)card((j+i)%4,(j+.5-n*.5)*g.w/n,v,.037,1.255,1.903)
    })
  }
 }
 function tank(x,z,y,r){
  for(let u of arms)for(let v of arms)B(x+.58*r*u,y+1.245,z+.58*r*v,.153,2.49,.153,iron)
  B(x,y+2.466,z,r*2.16,.209,r*2.16,gray)
  R(x,y+2.6,z,x,y+6.88,z,r,0x856049,far?7:20)
  const roof=new T.ConeGeometry(r*1.09,1.386,far?7:16)
  k.add(roof,gray,new T.Matrix4().makeTranslation(x,y+7.519,z))
  if(!near)return
  for(let j=0;j<6;j++)R(x,y+2.762+j*.763,z,x,y+2.819+j*.763,z,r+.035,iron,10)
  for(let i=0;i<30;i++){
    let a=i*PI/15;B(x+sin(a)*r,y+4.734,z+cos(a)*r,.035,4.181,.021,umber,a)
  }
  for(let u of arms)B(x+u*.217,y+3.821,z+r+.167,.043,7.42,.044,iron)
  for(let j=0;j<19;j++)B(x,y+.3+j*.379,z+r+.167,.51,.031,.041,iron)
 }
 function roofs(){
  for(let [y,h,c,p] of [
   [27.2,30.7,red,[[335.56,-38.47],[331.21,-38.48],[331.19,-33.95],[335.86,-33.93],[335.85,-36.09],[342.44,-36.69],[342.44,-39.55],[335.56,-39.2]]],
   [27.2,32,red,[[351.29,-21.62],[352.6,-11.31],[355.99,-11.56],[354.96,-21.87]]],
   [27.2,32,red,[[349.89,-32.23],[354.87,-33.63],[353.2,-39.59],[349.11,-39.11]]],
   [29.5,33.2,russet,[[333.83,30.75],[330.66,30.76],[330.69,48.75],[337.67,48.75],[337.67,40.49],[333.83,40.48]]],
   [33.2,34.4,russet,[[337.67,40.49],[332.61,40.5],[332.63,48.74],[337.67,48.75]]],
   [26.3,29.1,brick,[[357.32,29.7],[357.35,32.91],[361.6,32.9],[361.65,29.68]]],
   [30.6,37.8,0xb6aea2,[[382.3,-16.19],[406.17,-18.14],[395.15,-57.19],[371.23,-50.43],[379.91,-19.7]]],
   [37.8,41.3,0xaca79a,[[377.75,-47.47],[385.22,-20.96],[390.43,-22.44],[396.39,-22.85],[396.04,-24.08],[401.13,-25.52],[393.67,-51.97]]],
   [41.3,46.5,0x948f83,[[396.39,-22.85],[393.52,-33.06],[387.88,-31.45],[390.43,-22.44]]],
   [21.4,24.9,brick,[[406.01,-30.05],[403.06,-29.17],[403.65,-26.98],[409.02,-28.5],[408.25,-31.3],[405.84,-30.6]]],
   [22.01,25.4,stone,[[427.59,-21.28],[426.51,-25.11],[423.16,-24.17],[424.24,-20.34]]]
  ])roofPlate(p,y,h,c,y>=30.6&&y<41.3)
  tank(334.25,24.05,29.5,1.839)
  tank(345.6,-43.64,27.2,1.664)
  if(far)return
  for(let j=0;j<3;j++)for(let i=0;i<(j==1?5:2);i++){
    let x=333.76+j*5.921,z=-12.55-i*4.21
    B(x,27.477,z,3.38,.463,2.018,iron)
    for(let s of arms)B(x+s*.796,27.984,z,1.855,.114,2.01,0x64767a,0,0,-s*.371)
    if(near)for(let u of arms)B(x,28.087,z+.328*u,3.37,.084,.071,gray)
  }
  for(let [x,z,y,n] of [[350,19,26.3,3],[340,21,26.98,1],[387,-42,41.3,3],[425,-18.74,22.01,2],[351,43.6,26.98,2],[341,-48,27.2,3],[436,16,16.2,1]]){
    for(let j=0;j<n;j++){
     let X=x+(j-(n-1)*.5)*2.414
     B(X,y+.479,z,1.85,.931,1.76,0x989387)
     B(X,y+.916,z,1.987,.101,1.819,stone)
     R(X,y+.964,z,X,y+1,z,.568,iron,10)
     if(near)for(let i=0;i<6;i++)B(X,y+1.021,z,.027,.017,1.144,gray,i*PI/6)
    }
  }
 }
 function parking(){
   floor(booth,.032,0x676461,far?m.flat:m.paving)
   if(far)return
   for(let [x,z,ang,c] of cars)G(x,0,z,ang,()=>{
    B(0,.533,0,1.85,.629,4.36,c)
    B(0,.963,.11,1.693,.454,2.57,c)
    B(0,1.163,.157,1.642,.545,2.534,0x24303a)
    B(0,1.458,.152,1.716,.104,2.363,c)
    if(!near)return
    for(let t of arms){
      B(.834*t,1.152,.167,.046,.571,.143,c)
      B(.703*t,1.112,-1.24,.149,.643,.153,c,0,.41)
      B(.786*t,1.168,1.41,.121,.587,.157,c,0,-.41)
      B(0,.59,2.187*t,1.29,.227,.061,iron)
      B(0,.511,2.223*t,.387,.147,.057,0xf3d084)
      B(1.296*t,.043,0,.059,.018,4.67,ivory)
      for(let s of arms){
        R(t*.775,.403,s*1.417,t*.974,.403,s*1.417,.373,ebony,7)
        R(t*.981,.403,s*1.417,t*.993,.403,s*1.417,.227,gray,5)
        B(t*.686,.659,s*2.214,.392,.216,.061,s>0?0x982118:pearl)
      }
    }
   })
   if(near){
    B(409.43,3.083,8.812,4.832,.354,5.817,iron,.095)
    B(409.321,3.926,6.503,3.966,1.213,.236,0x264253,.095)
    G(409.321,3.926,6.503,.095+PI,()=>card('park',0,0,.147,3.717,.976))
   }
 }
 k.phases(...lots.map(row=>function broomeFront(){structure(...row)}),roofs,parking)
}
const lm=window.Landmarks||={}
let frame=[0,0,1,0]
const global=(u,v)=>[frame[0]+frame[2]*u+frame[3]*v,frame[1]-frame[3]*u+frame[2]*v]
lm.broomeEast={
 phased:true,phaseMid:true,
 bins:ids,ignoreBins:ids,combine:true,north:32.6,h:46.5,label:'Broome Street',
 init(k,b){frame=[b.x,b.z,cos(b.ry),sin(b.ry)];init(k,b)
   window.CityDoorCut?.(k,b,this,[{id:1066733,h:3.832,head:3.086,trim:0x1c6458}])
 },
 walk(u,v){
   if(Math.abs(u)>64||Math.abs(v)>61)return null
   const [x,z]=global(u,v)
   if(x>=407&&x<=439&&z>5&&CityGeo.contains(booth,x,z))return .032
   return recesses.some(r=>isOpen(r,x,z)) ? .052 : null
 },
 block(u,v){const [x,z]=global(u,v);return blocked(x,z)},
 build
}
})()
