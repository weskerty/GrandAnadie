// Grace Plaza on Sixth Avenue. The outdoor rooms follow MNLA's site
// plan, set out in metres in the West 42nd Street reference frame.
// See research/gracePlaza.md for photographs and inferred elements.
;(()=>{
'use strict'
const {sin,cos,abs,hypot,floor,round,max,min,PI}=Math,H=PI*.5,TAU=PI*2
const X=-83.56285855,Z=-3912.32478862,A=.06274657314,C=cos(A),S=sin(A)
const spot=(x,z)=>[X+C*x+S*z,Z-S*x+C*z]
const U=-573.1,V=15.11
const signs=[-1,1]
const bronze=0x6f5a42,brass=0xaf915c,dark=0x23272a,ink=0x181d1d,slate=0x3c4549,
 nickel=0xa9aead,platinum=0xd9ddd8,pewter=0x767978,stone=0x908677,soil=0x493a2d,
 wood=[0x895838,0x906040,0x925c37,0x9e6c44,0x875737,0x815639,0x85543b]
const cache=new WeakMap()
let height=()=>0
const land=(x,z)=>height(X+C*x+S*z,Z-S*x+C*z)+.007
const west=-605.313,east=-540.48,north=.341,south=30.075
const tread=.379,sideTread=.372
const clamp=t=>max(0,min(1,t))
function mainFloor(x,z){
 const high=20.81+.0466*z+clamp((x+600)*.05)*(.046+.0051*z)
 const low=land(x,z)+.041
 return low+(high-low)*clamp((-x-541.257)/16.942)
}
function grade(x,z){
 const base=land(x,z)
 if(x<west||x>east||z<north||z>south)return base
 const top=mainFloor(x,z),n=min(4,1+floor((x-west)/tread),1+floor((z-north)/sideTread))
 return base+(top-base)*n*.25
}
// Kitchen, lobby and service shafts are enclosed. The east coffee
// room is public through a clear pair of doors on the south side.
const coffee={x:-578.05,z:7.72,w:5.35,d:8.68}
const threshold=()=>grade(coffee.x,12.06)+.024
const solid=[],beds=[],benches=[],trees=[],tables=[],chairs=[]
const rect=(x,z,w,d,h=1.45)=>solid.push([x,z,w*.5,d*.5,h])
const pole=(x,z,r,h=1.45)=>solid.push([x,z,r,0,h])
function seat(x,z,a,w,back=true){
 benches.push([x,z,a,w,back])
 const u=abs(cos(a)),v=abs(sin(a))
 rect(x,z,u*w+v*.577,v*w+u*.577,1.15)
}
function planter(x,z,w,d,type=0){
 beds.push([x,z,w,d,type])
 rect(x,z,w,d)
}
function tree(x,z,w=2.41,h=7.95,pit=1.46,kind=1){
 trees.push([x,z,w,h,pit,kind])
 pole(x,z,.163,7.4)
}
function table(x,z,n=3,a=0){
 const id=tables.length
 tables.push([x,z,id])
 pole(x,z,.395,.81)
 for(let i=0;i<n;i++){
   const t=a+i*TAU/n+.102*sin(id*14.16+i*1.815),r=.65+.071*cos(12.64*i+id*5.16)
   const X=x+r*sin(t),Z=z+r*cos(t)
   chairs.push([X,Z,t+.126*cos(id*4.13+i*2.046)])
   pole(X,Z,.247,.872)
 }
}
// The principal entrance aisles remain clear of movable
// furniture. The south row includes one existing surveyed street tree.
for(const z of [12.68,20.64,28.29])planter(-604.73,z,3.35,3.15,2)
for(const x of [-595.34,-588.58,-581.86,-575.21]){
   planter(x,1.097,3.48,1.39,4)
   tree(x,1.097,2.726,6.486,0,9)
}
for(const z of [16.31,25.16])for(let l=0;l<2;l++){
 const xs=l?[-583.27,-578.77,-574.26]:[-597.67,-593.12,-588.52]
 for(const x of xs)tree(x,z,4.774,7.936,1.395,1)
 for(let i=1;i<3;i++){
   const x=(xs[i-1]+xs[i])*.5,w=xs[i]-xs[i-1]-1.63
   planter(x,z,w,1.068,3)
   seat(x,z+(z<20?.216:-.216),z<20?0:PI,w-.119)
 }
}
for(const x of [-550.24,-544.15]){
 for(const z of [3.48,7.05,12.34,16.18])tree(x,z,3.605,7.177,1.282,9)
}
for(const x of [-562.09,-556.51,-550.31,-544.21])tree(x,25.17,4.583,8.307,1.51,1)
tree(-585.526,28.485,0,0,1.316,-1)
function row(x,z,w,n){
 const step=w/n
 for(let j=0;j<n;j++){
   const u=x-w*.5+step*(j+.5)
   planter(u,z,step-.014,1.919)
   for(const side of signs){
     const a=side>0?0:PI
     seat(u+side*.124,z+side*.734,a,step*.647,j%3!==1)
   }
 }
}
row(-585.83,20.68,23.738,6)
row(-554.27,20.68,19.852,5)
for(const z of [4.961,9.42,13.879]){
 planter(-569.36,z,1.942,4.436)
 for(const side of signs)seat(-569.36+side*.724,z,side*H,2.82,z<12)
}
// Four L-shaped low walls and hedges enclose the café seating.
for(const x of [-563.94,-555.01])for(const z of [5.18,14.44]){
 const i=x< -559?1:-1,j=z<9?1:-1
 planter(x,z,2.116,6.098,1)
 planter(x+i*2.103,z-j*1.964,2.068,2.17,1)
 seat(x-i*.807,z,-i*H,3.31)
 seat(x+i*1.03,z-j*2.798,j<0?0:PI,2.81,false)
}
for(const x of [-597.25,-595.11,-592.97,-590.83,-588.69,-580.38,-575.84,-573.57])table(x,13.706,3,PI+.21)
for(const z of [5.08,7.21,9.34,11.47])table(-573.51,z,3,.361)
for(const x of [-560.598,-558.29])for(const z of [6.69,8.85,11.012])table(x,z,3,.47)
for(const z of [4.826,7.1,12.32,14.587])for(const x of [-548.41,-546.08])table(x,z,3,.571)
for(const x of [-599.01,-596.867,-594.61,-592.369,-590.133,-588.04,-583.048,-580.861,-578.67,-576.472,-574.293])table(x,28.007,3,.25)
for(const x of [-562.08,-559.654,-551.81,-549.19,-546.64,-544.066])table(x,28.013,3,.45)
rect(-588.227,7.714,14.96,8.701,6.32)
rect(-596.31,7.783,1.29,2.14,3.88)
rect(-580.749,7.719,.162,8.626,5.68)
rect(-575.386,7.719,.132,8.654,5.68)
rect(-578.059,3.403,5.33,.142,5.68)
for(const side of signs)rect(-578.052+side*1.816,12.003,1.833,.123,5.47)
rect(-578.07,5.451,5.29,4.079,1.55)
rect(-580.343,9.32,.662,3.42,1.38)
for(const z of [8.03,8.964,9.898,10.832])pole(-579.884,z,.244,1.15)
for(const z of [3.852,8.68,25.27])rect(west+.8,z,2.145,.068,1.05)
function walk(a,b){
 const x=U+a,z=V+b
 if(x<west||x>east||z<north||z>south)return null
 if(x< -580.81||x> -575.31||z<3.34||z>12.127)return grade(x,z)
 return threshold()+.015
}
// Each position sees only the few fixtures in its two-metre cell.
const bins=new Map()
for(const row of solid){
 const [x,z,w,d]=row,D=d||w
 for(let i=floor((x-w-.068)*.5);i<=floor((x+w+.068)*.5);i++)
  for(let j=floor((z-D-.068)*.5);j<=floor((z+D+.068)*.5);j++){
   const key=i*32+j
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(row)
  }
}
function block(a,b,eye){
 if(abs(a)>35||abs(b)>16)return false
 const x=U+a,z=V+b,cell=bins.get(32*floor(x*.5)+floor(z*.5))
 if(!cell)return false
 const y=eye-grade(x,z)-1.56
 for(const [u,v,w,d,h] of cell){
   if(abs(x-u)>w+.061||y>h+.24)continue
   if(d?abs(z-v)<d+.061:hypot(x-u,z-v)<w+.063)return true
 }
 return false
}

// A shared, compact letter sheet keeps the storefront names, counter
// graphics and public seating plaques readable without individual maps.
function materials(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k
 const m={glass:k.finish('shopglass'),reflect:k.finish('mirror'),
   ashlar:k.finish('granite'),warm:k.finish('bronze'),cold:k.finish('steel')}
 m.light=new T.MeshBasicMaterial({color:0xffdea1})
 m.light.name='Grace · warm glass'
 cache.set(k,m)
 return m
}
function furnishings(k,phase,texture,raster){
 const {T}=k,m={...materials(k)}
 const woodmap=texture(512,128,(c,w,h)=>{
   const r=k.rng(11142)
   c.fillStyle='#8a5032';c.fillRect(0,0,w,h)
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#6d4834');g.addColorStop(.46,'#a96b45');g.addColorStop(1,'#895739')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let start=0;start<500;start+=125)phase(function woodGrain(){
     for(let i=start;i<start+125;i++){
       const x=r()*680-168,y=r()*h,b=.72+12*r(),dx=44+443*r()
       c.strokeStyle=r()>.57?'#ffd49821':'#3c21161c';c.lineWidth=.37+1.1*r()
       c.beginPath();c.moveTo(x,y)
       c.bezierCurveTo(x+dx*.47,y+b*.18,x+dx*.69,y-b*.16,x+dx,y+.62*r())
       c.stroke()
     }
     raster(c)
   })
 },true)
 woodmap.wrapS=woodmap.wrapT=T.RepeatWrapping;woodmap.repeat.set(.491,2.306)
 m.walnut=new T.MeshStandardMaterial({map:woodmap,roughness:.548})
 m.walnut.name='Grace · ipe'
 const tab=texture(1024,512,c=>{
    const label=(s,x,y,size,font='Arial',col='#ebe5d2')=>{
       c.textAlign='center';c.textBaseline='middle';c.font=size+'px '+font;c.fillStyle=col;c.fillText(s,x,y)
    }
    c.fillStyle='#23312f';c.fillRect(0,0,1024,512)
    c.strokeStyle='#c6b494';c.lineWidth=2
    c.beginPath();c.moveTo(17,73);c.lineTo(1006,73);c.stroke()
    for(const [i,col] of [['C O F F E E','Espresso','Macchiato','Cortado','Cappuccino','Caffè Latte','Cold Brew'],
        ['T E A','Green jasmine','Earl Grey','Peppermint','Chamomile','Iced tea','Matcha'],
        ['M A R K E T','Croissant','Pain au chocolat','Cinnamon bun','Seasonal fruit','Sandwiches','Sparkling water']].entries())phase(function menu(){
       const x=(i+.5)*1024/3
       label(col[0],x,39,30,'Georgia','#f7dba3')
       for(let j=1;j<col.length;j++)label(col[j],x,63+j*27,22)
       raster(c)
    })
    phase(function pavilionLettering(){
      c.fillStyle='#283435';c.fillRect(0,256,1024,128)
      label('P A V I L I O N',512,324,89,'Georgia','#faf1d4')
      c.fillStyle='#31485b';c.fillRect(0,384,512,128)
      label('GRACE  PLAZA',252,424,42)
      label('Public space    •    Open to all',252,476,26)
      c.fillStyle='#31271d';c.fillRect(512,384,512,128)
      label('C O F F E E',766,447,62,'Georgia','#fff1d8')
      raster(c)
    })
 },true)
 m.tag=new T.MeshStandardMaterial({map:tab,roughness:.571,emissive:0x070604})
 m.tag.name='Grace · pavilion plaques'
 m.quads=[[0,.5,1,1],[0,.25,1,.5],[0,0,.5,.25],[.5,0,1,.25]].map(([a,b,d,e])=>{
    const g=new T.PlaneGeometry(),uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,a+.002+(d-a-.004)*uv.getX(i),b+.004+(e-b-.008)*uv.getY(i))
    return g
 })
 const shadow=texture(96,96,c=>{
    const g=c.createRadialGradient(48,48,3,48,48,47)
    g.addColorStop(0,'#1a1615aa');g.addColorStop(.56,'#17191b58');g.addColorStop(1,'#18191c00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 m.shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})
 m.shade.name='Grace · ambient contacts';m.shade.userData.noShadow=true
 // Keep the fine granite mottling in the same random order across rows.
 const R=k.rng(1860)
 const map=texture(256,256,(c,w,h)=>{
   const pix=c.createImageData(w,h),P=pix.data
   for(let first=0;first<h;first+=32)phase(function jetMist(){
     for(let y=first;y<first+32;y++)for(let x=0;x<w;x++){
       const i=(x+y*w)*4
       const edge=min(x,y,w-1-x,h-1-y)
       const grain=(R()+R()+R()-1.5)*39,iron=R()<.046?R()*74:0
       const f=224+grain-iron+(edge===0?-64:edge<2?11:edge<6?-12:0)
       P[i]=f;P[i+1]=f-4;P[i+2]=f-11;P[i+3]=255
     }
     if(first+32===h)c.putImageData(pix,0,0)
   })
 },true)
 map.anisotropy=4
 m.slab=new T.MeshStandardMaterial({map,roughness:.766,vertexColors:true})
 m.slab.name='Grace · jet mist granite'
 return m
}
function sign(k,m,id,x,y,z,w,h,a=0){
 const pose=new k.T.Matrix4().makeRotationY(a).scale(new k.T.Vector3(w,h,1)).setPosition(x,y,z)
 k.add(m.quads[id],m.tag,pose)
}
function contact(k,m,x,z,w,d){
 const {height:h}=k
 if(!h?.polygon)return
 const poly=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>spot(x+i*w*.5,z+j*d*.5))
 const P=[],I=[],UV=[],T=k.T
 h.polygon(poly,ring=>{
   const start=P.length/3
   for(let [u,v] of ring){
     const a=(u-X)*C-(v-Z)*S,b=(u-X)*S+(v-Z)*C
     UV.push(.5+(a-x)/w,.5-(b-z)/d)
     P.push(a,grade(a,b)+.0046,b)
   }
   for(let i=2;i<ring.length;i++)I.push(start,start+i-1,start+i)
 })
 if(!I.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
 g.setIndex(I);g.computeVertexNormals()
 k.add(g,m.shade)
}

function masonry(k,m,lod,start,end){
 const {box:B}=k
 for(let idx=start;idx<end;idx++){
   const [x,z,w,d,type]=beds[idx],base=type===4||type===2?mainFloor(x,z):grade(x,z)
   const h=type===2?.286:type===4?.258:type===3?.351:.334
   const top=base+h
   if(type===2||type===4)B(x,base-.446,z,w-.036,.906,d-.033,m.ashlar)
   else B(x,base+.012,z,w-.157,.365,d-.157,slate)
   B(x,top-.166,z,w,.331,d,m.ashlar)
   B(x,top+.023,z,w-.075,.047,d-(type===3?.226:.075),type===3?0xa19787:soil)
   if(type!==3){
     const rim=type===2?.173:.113
     for(const s of signs){
       B(x,top+.026,z+s*(d*.5-rim*.5+.013),w-.013,.062,rim,m.ashlar)
       B(x+s*(w*.5-rim*.5+.013),top+.026,z,rim,.062,d-2*rim-.008,m.ashlar)
     }
   }
   if(lod)continue
   if(type!==2&&type!==4)contact(k,m,x,z,w*1.28+.47,d*1.28+.53)
   // Granite is fixed in panels. The lower joint stops well above
   // the shadowed plinth, with a narrow bevel across the cap.
   for(const [a,long,short] of [[0,w,d],[H,d,w]])for(const side of signs){
     const n=max(1,round(long/1.22))
     const t=side<0?PI:0
     k.group(x,top,z,a+t,()=>{
       for(let j=1;j<n;j++)B((j/n-.5)*long,-.151,short*.5+.003,.005,.292,.006,0x625c53)
       B(0,-.018,short*.5+.005,long-.014,.008,.013,stone)
       B(0,-.343,short*.5-.018,long-.094,.023,.017,dark)
     })
   }
 }
}
function seating(k,m,lod,start,end){
 const {box:B,rod:R}=k
 for(let i=start;i<end;i++){
   const [x,z,a,w,back]=benches[i]
   k.group(x,grade(x,z),z,a,()=>{
     for(const s of signs)B(s*(w*.5-.184),.366,0,.084,.082,.514,slate)
     if(lod){
       B(0,.434,0,w,.064,.561,wood[i%wood.length])
       if(back)B(0,.656,-.242,w,.354,.069,wood[(i*3)%wood.length],0,-.138)
       return
     }
     B(0,.398,0,w-.081,.028,.52,dark)
     for(let j=-2;j<=2;j++){
       const t=.114*j,jig=(i*4+j+7)%wood.length
       B(0,.437,t,w,.058,.105,j===2||j===0?m.walnut:wood[jig])
       if(j!==2||k.eco)continue
       for(let s of signs)for(let u of [.178,.218])R(s*(w*.5-u),.463,t,s*(w*.5-u),.468,t,.006,pewter,6)
     }
     B(0,.369,.274,w-.018,.089,.041,m.walnut)
     if(!back)return
     for(let u of [0,w*.5-.171,-w*.5+.171]){
       B(u,.619,-.27,.059,.466,.064,slate,0,-.132)
       if(!k.eco)B(u,.397,-.171,.064,.056,.238,slate)
     }
     for(let j=0;j<4;j++){
       B(0,.519+j*.098,-.195-j*.014,w,.089,.053,j%2?wood[(i+j)%wood.length]:m.walnut,0,-.136)
       if(!k.eco&&j%3===0)for(let s of signs)
         R(s*(w*.5-.171),.519+j*.098,-.175-j*.014,s*(w*.5-.171),.519+j*.098,-.162-j*.014,.007,pewter,5)
     }
   })
 }
}
function garden(k,m,lod){
 const r=k.rng(9561),garden=window.CityBotanical?.(k,{name:'Grace Plaza',seed:1104,fine:!lod&&!k.eco})
 if(!garden)return
 function plant(kind,x,z,w,h,c,base){
   garden.add(kind,x,base,z,w,h,c,{yaw:r()*TAU})
 }
 function section(a,b){
   for(let i=a;i<b;i++){
     const [x,z,w,d,t]=beds[i]
     if(t===3)continue
     const y=t===2||t===4?mainFloor(x,z)+(t===2?.315:.287):grade(x,z)+.358
     const rows=t===2?3:w>d?1:3,cols=t===2?3:w>d?3:1
     const wide=t===2?.935:w>d?1.365:1.163
     const height=t===2?.632:t===1?.516:.536
     for(let j=0;j<cols;j++)for(let l=0;l<rows;l++){
       const u=x+(j+.5-cols*.5)*(w-.44)/cols+.04*(r()-.5)
       const v=z+(l+.5-rows*.5)*(d-.44)/rows+.04*(r()-.5)
       plant('laurel',u,v,wide*(.962+r()*.251),height*(.891+.214*r()),t===2?0x9dbc79:0x9aca72,y)
       if(lod||t===2)continue
       plant('perennial',u+.226*(r()-.5),v+.223*(r()-.5),.663+.13*r(),.408+.097*r(),0xc5d498,y)
     }
     if(!lod&&t===2)for(let j=0;j<14;j++){
        const a=j*TAU/14
        plant('annual',x+1.21*cos(a),z+1.127*sin(a),.544,.374+.084*r(),j%4?0xffefba:0xee8b78,y)
     }
   }
 }
 k.phases(function westernBeds(){section(0,16)},function easternBeds(){section(16,beds.length)},
          function roofPlanting(){
             if(lod){garden.flush();return}
             // Low sedums around the perimeter of the pavilion roof.
             const y=threshold()+4.429
             for(let s of signs){
               for(let i=0;i<16;i++){
                  const x=-594.778+i*1.224,z=7.71+s*3.488+.03*r()
                  plant('laurel',x,z,1.312+.163*r(),.25+.24*r(),i%3?0xbad574:0xbdbb68,y)
               }
               for(let i=0;i<5;i++){
                  const x=-585.419+s*9.32,z=5.245+i*1.196
                  plant('laurel',x,z,1.313+.194*r(),.268+.211*r(),0x9abd66,y)
               }
             }
             garden.flush()
          })
}
function canopy(k,m,lod){
 const {box:B}=k,r=k.rng(1689),rows=[]
 for(const [x,z,w,h,pit,kind] of trees){
   const y=pit?grade(x,z):mainFloor(x,z)+.264
   if(w)rows.push([x,y+.01,z,h*(.891+.179*r()),w*(.918+.157*r()),.128+.064*r(),kind,r()*TAU])
   if(lod||!pit)continue
   const dx=(grade(x+.38,z)-grade(x-.38,z))/.76,dz=(grade(x,z+.38)-grade(x,z-.38))/.76
   // Threaded grate panels follow the local grade. The surveyed
   // south-side plane tree uses the same aperture as the new trees.
   B(x,y+.005,z,pit,.022,pit,0x655f51,0,-dz,dx)
   for(let s of signs){
     B(x,y+dz*s*(pit*.5-.053)+.019,z+s*(pit*.5-.053),pit,.019,.084,pewter,0,-dz,dx)
     B(x+s*(pit*.5-.053),y+dx*s*(pit*.5-.053)+.019,z,.084,.019,pit-.177,pewter,0,-dz,dx)
   }
   if(!k.eco)for(let j=-9;j<=9;j++){
     const u=j*(pit-.219)/19
     const gap=abs(u)<.16?.161:.013,t=(pit-.22)*.5
     for(const side of signs){
       const v=side*(gap+t)*.5
       B(x+u,y+dx*u+dz*v+.019,z+v,.029,.014,t-gap,0x89857a,0,-dz,dx)
     }
   }
   contact(k,m,x,z,2.784,2.549)
 }
 k.world?.motion?.t?.planted?.(rows,{name:'Grace Plaza',far:!!lod})
}

// Curved open-back wire chairs and spun metal tabletops share two
// indexed prototypes. Each leg remains a tube at walking distance.
function wirePrototype(k,chair,fine){
 const {T}=k,p=[],colors=[],index=[]
 function post(a,b,r,R,c,n=5,caps=false){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A).normalize()
    const e=Math.abs(delta.y)>.96?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
    const t=e.cross(delta).normalize(),s=delta.clone().cross(t),q=new T.Color(c),start=p.length/3
    for(let j=0;j<n;j++){
       const u=t.clone().multiplyScalar(cos(j*TAU/n)).addScaledVector(s,sin(j*TAU/n))
       p.push(...A.clone().addScaledVector(u,r).toArray(),...B.clone().addScaledVector(u,R).toArray())
       colors.push(q.r,q.g,q.b,q.r,q.g,q.b)
       const i=start+2*j,m=start+2*((j+1)%n)
       index.push(i,m,i+1,m,m+1,i+1)
    }
    if(!caps)return
    for(let side=0;side<2;side++){
       if(caps==='top'&&!side||caps==='bottom'&&side)continue
       const m=p.length/3
       for(let i=0;i<n;i++){
          const t=(start+2*i+side)*3
          p.push(p[t],p[t+1],p[t+2])
          colors.push(q.r,q.g,q.b)
       }
       for(let i=1;i<n-1;i++)side?index.push(m,m+i,m+i+1):index.push(m,m+i+1,m+i)
    }
 }
 if(chair){
    post([0,.429,0],[0,.453,0],.211,.212,0x393e40,fine?15:9,true)
    const arc=(a,w=.216,y=.816)=>[w*sin(a),y,w*cos(a)]
    const n=fine?11:6,span=1.24
    for(let i=0;i<=n;i++){
       const a=(i/n-.5)*span*2,b=a-span*2/n
       const end=arc(a,.249,.804-.07*abs(a))
       post(arc(a,.196,.431),end,.0068,.006,0x303639,4)
       if(i)post(arc(b,.249,.804-.07*abs(b)),end,.012,.012,0x535759,4)
    }
    for(let i=0;i<4;i++){
       const a=PI*.25+i*H
       post(arc(a,.232,-.008),arc(a,.157,.442),.013,.014,slate,5)
       if(fine)post(arc(a,.156,.422),arc(a+H,.156,.422),.01,.01,0x676967,4)
    }
 }else{
    const n=fine?24:12
    post([0,-.011,0],[0,.038,0],.226,.173,0x545556,n,true)
    post([0,.032,0],[0,.691,0],.044,.026,pewter,9)
    post([0,.658,0],[0,.701,0],.041,.163,slate,10)
    post([0,.701,0],[0,.731,0],.375,.385,nickel,n,'bottom')
    post([0,.731,0],[0,.744,0],.385,.381,0xe4e4db,n,'top')
 }
 const g=new T.BufferGeometry()
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
function outdoor(k,m,lod){
 const T=k.T,frame=k.frame().clone(),fine=!k.eco&&!lod
 m.wire||=new T.MeshStandardMaterial({vertexColors:true,roughness:.532,metalness:.188})
 const make=(list,chair)=>{
    const id=(chair?'chair':'table')+Number(fine)
    m[id]||=wirePrototype(k,chair,fine)
    const g=m[id].clone(),batch=new T.InstancedMesh(g,m.wire,list.length),pose=new T.Matrix4()
    batch.name='Grace Plaza · '+(chair?'wire chairs':'café tables')
    for(let i=0;i<list.length;i++){
       const [x,z,a]=list[i],y=grade(x,z)
       pose.makeRotationY(chair?a:0).setPosition(x,y,z).premultiply(frame)
       batch.setMatrixAt(i,pose)
       if(!lod&&(!chair||fine))contact(k,m,x,z,chair?.76:1.53,chair?.74:1.496)
    }
    batch.computeBoundingSphere()
    batch.castShadow=fine;batch.receiveShadow=true;batch.matrixAutoUpdate=false
    g.addEventListener('dispose',()=>batch.dispose())
    k.parent.add(batch)
 }
 make(tables,false);make(chairs,true)
}

// Four risers wrap the corner. The western entrance is stepped while
// the east side merges with the original W 43rd Street sidewalk. Grade
// changes at the end of the row are shared by all benches and footsteps.
function terrace(k,m,lod){
 const {T}=k,r=k.rng(1207)
 const Xs=[west,west+tread,west+tread*2],Zs=[north,north+sideTread,north+2*sideTread]
 const a=west+3*tread,b=north+3*sideTread
 for(let i=0;i<=51;i++)Xs.push(a+(east-a)*i/51)
 for(let j=0;j<=23;j++)Zs.push(b+(south-b)*j/23)
 const p=[],idx=[],uv=[],col=[]
 function face(A,B,C,D,f){
   const i=p.length/3
   p.push(...A,...B,...C,...D)
   idx.push(i,i+1,i+2,i,i+2,i+3)
   uv.push(.001,.001,.001,.999,.999,.999,.999,.001)
   const red=f*(1+.046*r()),blue=f*(.931+.031*r())
   for(let i=0;i<4;i++)col.push(red,f,blue)
 }
 function at(x,z,n){
   const y=land(x,z)
   return [x,y+(mainFloor(x,z)-y)*.25*n,z]
 }
 for(let first=0;first<Xs.length-1;first+=8)k.phases(function treadSlabs(){
   for(let i=first;i<min(first+8,Xs.length-1);i++)for(let j=0;j<Zs.length-1;j++){
      const x=Xs[i],u=Xs[i+1],z=Zs[j],v=Zs[j+1],n=min(4,i+1,j+1)
      const A=at(x,z,n),B=at(x,v,n),C=at(u,v,n),D=at(u,z,n)
      face(A,B,C,D,.417+.132*r())
      if(i<4&&i<=j)face(A,at(x,z,n-1),at(x,v,n-1),B,.312+.035*r())
      if(j<4&&j<=i)face(D,at(u,z,n-1),at(x,z,n-1),A,.312+.035*r())
      if(i===Xs.length-2)face(C,at(u,v,0),at(u,z,0),D,.307)
      if(j===Zs.length-2)face(B,at(x,v,0),at(u,v,0),C,.302)
   }
 })
 k.phases(function risers(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,m.slab)
   if(lod)return
   // Recessed channels under the south façade and in front of the coffee bar.
   for(const [x,z,w] of [[-585.592,12.523,20.312],[-588.391,29.625,35.025],[-555.319,29.625,25.214]]){
     const n=round(w/.86)
     for(let i=0;i<n;i++){
       const u=x+w*((i+.5)/n-.5),dx=grade(u+.5,z)-grade(u-.5,z)
       k.box(u,grade(u,z)+.004,z,w/n-.006,.012,.071,slate,0,-.0518,dx)
     }
   }
 })
}

// West glass lobby, core and expanded retail bay as three distinct
// volumes. Public entry is through the wide south coffee doorway.
function pavilion(k,m,lod){
 const {box:B,rod:R,plane:P,group:G}=k
 const y=threshold(),fine=!k.eco&&!lod
 G(0,y,0,0,()=>{
   B(-585.529,-.363,7.701,20.368,.726,8.659,0x756e62)
   B(-585.531,4.154,7.704,20.696,.294,8.964,slate)
   B(-585.53,4.314,7.705,20.714,.068,8.976,nickel)
   B(-585.531,4.382,7.702,20.489,.108,8.697,dark)
   B(-585.517,4.432,7.672,20.364,.054,8.526,0x52575a)
   B(-587.416,4.913,6.775,7.926,.973,2.732,pewter)
   B(-587.41,5.419,6.775,8.035,.046,2.831,nickel)
   B(-583.823,4.699,8.537,6.161,.58,2.384,slate)
   if(!lod){
     for(let j=0;j<9;j++)B(-587.411,4.53+j*.092,8.179,7.718,.031,.072,0x414748)
     for(let i=0;i<5;i++)R(-590.59+1.569*i,5.449,6.77,-590.59+1.569*i,5.591,6.77,.59,slate,14)
   }
   if(lod===2){B(-585.527,1.956,7.693,20.38,4.625,8.69,m.reflect);return}
   const sandstone=0xc0ae94,brown=0x6f533b
   // Stainless service enclosure between the main architectural
   // lobby and the smaller café. The shadow joints wrap both sides.
   B(-582.68,1.92,7.71,3.77,4.167,8.561,0x888581)
   B(-584.603,1.986,7.73,.077,4.025,8.579,sandstone)
   B(-580.753,1.986,7.73,.081,4.025,8.579,0x6e4d38)
   for(let i=0;i<4;i++){
     B(-584.089+i*.941,2.089,12.024,.92,3.77,.056,0x999997+i*0x020201)
     B(-584.089+i*.941,2.089,3.391,.92,3.77,.047,0x858886)
   }
   B(-582.68,.061,12.014,3.78,.147,.16,dark)
   B(-583.71,1.31,12.068,1.334,2.477,.064,0x555958)
   B(-583.712,1.31,12.107,1.247,2.388,.025,0x8c8c87)
   R(-583.277,.97,12.156,-583.277,1.421,12.156,.019,nickel,6)
   function panes(x,z,a,w,n,door=false,cafe=false){
     const dx=w/n
     G(x,0,z,a,()=>{
       B(0,3.886,0,w,.223,.125,ink)
       for(let i=0;i<=n;i++){
         const X=-w*.5+i*dx
         B(X,1.949,-.032,.045,4.069,.14,slate)
         if(fine)B(X,1.946,.052,.027,4.065,.028,nickel)
         if(i===n)continue
         const u=X+.5*dx,opening=door&&i===(n-1)*.5
         if(!opening){
           P(u,1.785,0,dx-.047,3.964,m.glass)
           B(u,.074,.003,dx-.048,.14,.134,dark)
           if(fine)B(u,.153,.078,dx-.063,.021,.011,platinum)
         }else{
           const height=cafe?2.457:2.934
           P(u,1.885+.5*height,0,dx-.049,3.764-height,m.glass)
           B(u,height,.012,dx-.044,.101,.16,slate)
           if(cafe){
             for(const s of signs)G(u+s*(.5*dx-.027),0,-.059,s*H,()=>{
                B(s*.391,1.192,0,.838,2.383,.013,m.glass)
                for(const X of [0,s*.807])B(X,1.193,0,.032,2.388,.064,nickel)
                for(const Y of [.074,2.35])B(s*.396,Y,0,.778,.057,.065,slate)
                R(s*.738,.781,.079,s*.738,1.486,.079,.017,m.cold,7)
             })
           }
         }
       }
       if(!lod)B(0,3.795,.018,w,.021,.081,m.cold)
     })
   }
   panes(-595.684,7.724,-H,8.591,5,true)
   panes(-590.158,3.384,PI,11.082,6)
   panes(-590.158,12.026,0,11.082,6)
   panes(-578.05,3.384,PI,5.314,3)
   panes(-575.37,7.699,H,8.582,5)
   panes(-578.05,12.028,0,5.314,3,true,true)
   B(-585.444,3.956,7.702,20.334,.089,8.481,0xe0d3bb)
   B(-585.43,3.914,11.706,19.744,.019,.095,m.light)
   B(-595.306,3.901,7.716,.068,.022,8.071,m.light)
   // The west face has a curved revolving drum. Each glass pane
   // sits inside a narrow dark shoe between the radial stiles.
   G(-595.577,0,7.735,0,()=>{
     R(0,2.822,0,0,2.971,0,1.149,slate,lod?12:32)
     R(0,-.405,0,0,.012,0,1.093,dark,lod?12:32)
     R(0,.013,0,0,2.82,0,.041,m.cold,8)
     for(let i=0;i<3;i++)G(0,0,0,TAU*i/3+.084,()=>{
       P(.519,1.394,0,.986,2.741,m.glass)
       B(1.03,1.414,0,.03,2.793,.039,slate)
       B(.526,1.174,0,1.018,.046,.093,nickel)
     })
     for(const s of [0,PI])for(let j=-3;j<=3;j++)G(0,0,0,s+j*.263,()=>{
       P(0,1.401,1.082,.281,2.76,m.glass)
       B(.142,1.406,1.082,.014,2.808,.018,slate)
       B(0,.064,1.082,.287,.102,.046,slate)
     })
   })
   // Glimpses through the lobby. The lift and stair interiors are
   // suggested behind the glass and are outside the pedestrian route.
   B(-590.148,.01,7.726,10.991,.021,8.424,0x998d7c)
   B(-587.281,1.94,7.667,3.04,3.946,5.966,0x695548)
   B(-588.819,1.884,7.676,.064,3.743,5.741,sandstone)
   for(let j of [-1,1]){
     B(-588.862,1.377,7.67+j*1.449,.035,2.695,1.746,ink)
     for(let l of signs)B(-588.885,1.398,7.67+j*1.449+l*.404,.018,2.714,.793,m.warm)
     B(-588.901,2.884,7.67+j*1.449,.014,.064,.363,m.light)
   }
   B(-590.884,.428,8.077,.726,.791,3.295,brown)
   B(-590.892,.871,8.081,.878,.133,3.436,0xd4c4a9)
   if(lod)return
   for(let i=0;i<16;i++){
     const y=1.114-i*.069,x=-589.464-i*.293
     B(x,y,4.617,.284,.082,1.661,m.walnut)
     if(!(i%3))R(x,y,5.377,x,y+.695,5.377,.009,nickel,5)
   }
   R(-589.464,1.817,5.377,-593.862,.781,5.377,.019,m.cold,7)
   B(-590.72,1.188,7.68,.168,.355,.426,ink)
   B(-590.793,1.195,7.68,.037,.291,.38,0x346171)
   for(let j=-2;j<=2;j++)B(-591.571,3.891,7.683+j*1.736,5.528,.027,.061,m.light)
   B(-595.743,1.119,9.604,.069,.188,.657,slate)
   sign(k,m,2,-595.782,1.119,9.604,.61,.152,-H)
 })
}

// Small pavilion café. The counter, merchandise and signage are
// fitted interpretations, without assigning an unverified operator.
function cafe(k,m,lod){
 if(lod===2)return
 const {box:B,plane:P,rod:R,group:G}=k,y=threshold(),fine=!k.eco&&!lod
 G(coffee.x,y,coffee.z,0,()=>{
   B(0,.002,0,5.305,.026,8.612,0xb39d85)
   if(!lod)for(let j=-2;j<=2;j++)B(j*1.024,.016,.05,.007,.006,8.212,0x766552)
   B(-.058,1.836,-4.204,5.017,3.681,.066,0x704c38)
   B(0,.443,-3.677,5.028,.849,.864,0x825533)
   B(0,.909,-3.672,5.141,.091,.929,0xe0d5b9)
   for(let j=0;j<2;j++){
     B(0,1.326+.549*j,-3.914,4.947,.071,.479,0x9f764c)
     B(0,1.276+.549*j,-3.739,4.811,.021,.062,m.light)
   }
   for(const s of signs)B(s*2.349,1.482,-3.951,.071,1.786,.432,m.walnut)
   B(0,2.758,-4.041,3.88,1.092,.136,dark)
   sign(k,m,0,0,2.759,-3.969,3.799,.986)
   B(-.008,.546,-.694,5.028,.956,.846,0x9c6240)
   B(-.008,.136,-.226,5.025,.151,.118,0x513c2b)
   B(-.008,1.038,-.71,5.132,.073,1.042,0xe1d8c5)
   B(-.008,.968,-.249,5.078,.068,.098,bronze)
   B(-.008,.917,-.253,5.03,.022,.048,m.light)
   B(-.008,.565,-.242,2.557,.411,.057,ink)
   sign(k,m,1,0,.566,-.209,2.431,.339)
   // Suspended brass drum pendants and recessed strip lighting.
   for(let j=-1;j<=1;j++){
      const u=j*1.377
      R(u,2.612,-.551,u,3.937,-.551,.011,m.warm,5)
      R(u,2.491,-.551,u,2.767,-.551,.192,m.warm,12)
      R(u,2.481,-.551,u,2.501,-.551,.179,m.light,12)
   }
   B(-2.466,1.023,1.546,.481,.069,3.721,m.walnut)
   B(-2.479,.991,1.546,.428,.057,3.727,bronze)
   if(!lod){
      // Fluted walnut and brass sconce fittings at the counter seats.
      B(-2.603,2.237,1.605,.071,2.411,3.752,m.walnut)
      for(let j=0;j<45;j++)B(-2.556,2.275,-.215+j*.083,.036,2.314,.028,wood[(j*3)%7])
      for(let j=-1;j<=1;j++){
         const v=1.58+j*1.31
         R(-2.539,2.059,v,-2.387,2.059,v,.032,m.warm,7)
         R(-2.408,2.042,v,-2.408,2.171,v,.081,m.warm,10)
         R(-2.408,2.166,v,-2.408,2.496,v,.054,m.light,10)
         R(-2.408,2.493,v,-2.408,2.529,v,.059,m.warm,10)
      }
   }
   for(let j=0;j<4;j++){
     const v=.31+j*.934
     R(-1.834,.014,v,-1.834,.714,v,.026,slate,7)
     R(-1.834,.015,v,-1.834,.049,v,.172,pewter,10)
     R(-1.834,.681,v,-1.834,.729,v,.204,0xa56949,14)
     if(fine)R(-1.834,.294,v,-1.834,.316,v,.143,pewter,8)
   }
   B(2.182,1.341,-.737,.557,.529,.519,slate)
   B(2.18,1.687,-.747,.381,.219,.33,ink)
   B(.81,1.331,-.725,1.409,.469,.629,m.cold)
   B(.81,1.336,-.399,1.298,.314,.043,0x473e36)
   sign(k,m,3,.81,1.342,-.372,1.143,.273)
   if(lod)return
   for(let j=-17;j<=17;j++)if(abs(j)>9){
      B(j*.142,.539,-.255,.027,.598,.033,0x805438)
   }
   for(let j=-2;j<=2;j++){
     const u=.831+j*.207
     R(u,1.589,-.683,u,1.661,-.683,.061,0xf0e8d2,8)
     R(u,1.657,-.683,u,1.663,-.683,.056,0x7e6246,8)
     B(u,1.566,-.683,.194,.026,.217,slate)
   }
   for(let j=-2;j<4;j++){
     const u=-.098+j*.798
     B(u,.472,-3.188,.766,.782,.037,m.walnut)
     B(u,.78,-3.159,.394,.019,.043,nickel)
   }
   const packs=[0x704b36,0xb08a5e,0x1d403b,0xc39348,0x852e29],rng=k.rng(10630)
   for(let j=0;j<2;j++)for(let i=0;i<18;i++){
     const u=-2.124+i*.249,Y=1.376+.549*j,h=.246+.14*rng()
     const c=packs[(floor(i/4)+j)%packs.length]
     B(u,Y+h*.5,-3.913,.185,h,.223,c)
     B(u,Y+h*.47,-3.797,.128,.103,.009,0xe2d3ac)
     B(u,Y+h+.013,-3.884,.177,.027,.113,c)
   }
   // The bakery case has two glass shelves, a timber tray and pastries.
   B(-1.662,1.11,-.694,1.524,.068,.794,0x694832)
   B(-1.661,1.723,-.693,1.522,.026,.781,m.glass)
   P(-1.659,1.426,-.301,1.518,.598,m.glass)
   for(const s of signs){
      P(-1.662+s*.759,1.425,-.694,.781,.593,m.glass,s*H)
      B(-1.662+s*.756,1.426,-.301,.019,.607,.024,m.cold)
   }
   for(let j=0;j<2;j++){
     const h=1.166+j*.283
     B(-1.657,h,-.68,1.472,.023,.649,nickel)
     for(let i=0;i<5;i++)for(let z=0;z<2;z++){
        const u=-2.204+i*.269,v=-.531-z*.256
        if(fine)k.sphere(u,h+.058,v,.096,.054,.087,j?0xa56437:0xc79454)
        else B(u,h+.053,v,.17,.082,.138,0xca914c)
     }
   }
   B(-.685,1.249,-.608,.089,.354,.08,slate)
   B(-.685,1.439,-.612,.309,.234,.035,ink,0,-.167)
   B(-.685,1.446,-.586,.274,.189,.01,0x558392,0,-.167)
   B(0,2.782,4.388,1.523,.429,.111,ink)
   sign(k,m,3,0,2.781,4.45,1.459,.375)
   B(0,.027,3.538,1.676,.02,1.196,0x383632)
 })
}

function portalDetails(k,m){
 // The older public-space plaques remain on the edge planters.
 const {box:B,rod:R}=k
 for(const z of [12.68,20.64,28.29]){
   const y=mainFloor(-604.73,z)
   B(-606.412,y+.028,z, .034,.308,1.02,slate)
   sign(k,m,2,-606.431,y+.031,z,.964,.241,-H)
 }
 for(let z of [3.852,8.68,16.87,25.27]){
   const x=west+1.321,base=grade(x,z)
   // Place the rails at the ends of the openings, away from the
   // central sightline and the measured pedestrian route.
   if(z>14&&z<19)continue
   const y=land(west-.18,z)
   R(west-.27,y+.888,z,west+1.531,base+.882,z,.027,m.cold,9)
   R(west+1.531,base+.882,z,west+1.867,base+.882,z,.027,m.cold,9)
   R(west-.267,y-.04,z,west-.267,y+.888,z,.027,m.cold,9)
   R(west+1.867,base-.06,z,west+1.867,base+.882,z,.027,m.cold,9)
 }
}
function build(k,b,lod=0){
 if(lod!==2&&!k.shared.graceTerrace)return k.sharedSheets('graceTerrace',furnishings,()=>build(k,b,lod))
 const m=lod===2?{reflect:k.finish('mirror')}:k.shared.graceTerrace
 k.group(X,0,Z,A,()=>{
   if(lod===2){pavilion(k,m,lod);return}
   const n=beds.length,l=benches.length
   k.phases(
     function publicSpace(){terrace(k,m,lod)},
     function westPavilion(){pavilion(k,m,lod)},
     function coffeeRoom(){cafe(k,m,lod)},
     function graniteWest(){masonry(k,m,lod,0,17)},
     function graniteEast(){masonry(k,m,lod,17,n)},
     function westSeating(){seating(k,m,lod,0,15)},
     function middleSeating(){seating(k,m,lod,15,30)},
     function eastSeating(){seating(k,m,lod,30,l)},
     function planters(){garden(k,m,lod)},
     function treesAndGrates(){canopy(k,m,lod)},
     function tablesAndChairs(){outdoor(k,m,lod)},
     function publicSigns(){if(!lod)portalDetails(k,m)}
   )
 })
}
window.Landmarks||={}
window.Landmarks.gracePlaza={
 label:'Grace Plaza',lon:-73.98325747211946,lat:40.75511072332405,north:29,
 w:69,depth:34,h:11,bins:['1089022'],ignoreBins:['1089022'],absoluteY:true,
 nearRange:119,midRange:264,phased:true,phaseMid:true,
 init(k){
   height=k.height||height
   this.benches=benches.map(([x,z,a,w])=>[x-U,z-V,a,w,grade(x,z)+.466])
   this.coffee=[-578.338-U,5.871-V,.117,threshold()+.015]
 },
 walk,block,build
}

// Two Bryant Park. The public floor is aligned with MAAP's plan in the
// same W 42nd Street grid. Local origin is at the axis of the desk and
// long bench. The staggered revolving entrances leave the center aisle
// open for through traffic between the park and Grace Plaza.
const lobbyX=-569.55,lobbyZ=45.17,low=21.933
const raised=mainFloor(lobbyX,south)-low
const firstRiser=-8.427,run=.369
const northLine=-15.095,southLine=15.223
const floorY=z=>low+raised*clamp(1-.25*(1+floor((z-firstRiser)/run)))
const westApron=v=>land(lobbyX-37.524,lobbyZ+v)+.012
function lobbyWalk(u,v){
 if(v>=southLine&&v<16.84&&u> -37.542&&u<26.449)return low-.014
 if(u> -37.542&&u< -36.831&&v>northLine&&v<southLine)return westApron(v)
 if(u< -4.033||u>4.035||v<northLine-.001||v>southLine+.026)return null
 return floorY(v)
}
function lobbyBlock(u,v){
 if(abs(u)>4.154||v<northLine-.1||v>southLine+.126)return false
 const a=abs(u)
 if(v> -3.25&&v<3.204&&(u< -3.083||u>3.145))return true
 if(v>firstRiser-.77&&v<firstRiser+1.847&&abs(a-2.718)<.119)return true
 if(v< -10.858||v>9.873){
    if(abs(v+12.119)<1.171||abs(v-11.116)<1.171){
      if(a>1.012&&a<3.379&&hypot(a-2.177,min(abs(v+12.119),abs(v-11.116)))<1.169)return true
    }
    for(const z of [-13.356,12.336]){
       if(abs(v-z)<.151&&a>.968)return true
       if(abs(v-z)<1.232&&abs(a-1.026)<.107)return true
    }
 }
 return false
}
const wallRect=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
const twoWalls=[wallRect(-36.978,-15.099,-3.934,15.228),wallRect(3.934,-15.102,26.455,15.228)]


// Terrazzo grain and the split white Thassos wall relief are generated
// only on the first visit. Their map scales are in metres.
function tiledMap(T,map,w,h){
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/w,1/h)
 map.anisotropy=4
 return map
}
function floorFinish(k,m){
 if(m.terrazzo)return
 const {T}=k,r=k.rng(2404)
 const side=k.eco?128:256
 const t=k.tex(side,side,(c,w,h)=>{
   const a=c.createImageData(w,h),p=a.data
   for(let i=0;i<p.length;i+=4){
     const v=r(),y=179+(r()+r()+r()-1.5)*48+(v<.126?-91:v>.863?40:0)
     p[i]=y+5;p[i+1]=y+2;p[i+2]=y;p[i+3]=255
   }
   c.putImageData(a,0,0)
   for(let i=0;i<w*h*.0582;i++){
     const x=w*r(),y=h*r()
     c.fillStyle=['#463e3c88','#4a433d96','#f7eee592','#f6f4e7bc','#878078a7'][i%5]
     c.fillRect(x,y,1.5*r()+.36,2.22*r()+.32)
   }
 })
 m.terrazzo=new T.MeshStandardMaterial({map:tiledMap(T,t,1.302,1.302),roughness:.276,metalness:.14,emissive:0x343033})
 m.terrazzo.name='Two Bryant · polished terrazzo'
 // Approximate the broad reflections of the actual four walls, lobby
 // lights and windows. No second camera, cube render or readback.
 if(!k.eco){
   const floor=m.terrazzo
   floor.customProgramCacheKey=()=>'Two Bryant · lobby reflection 2'
   floor.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 twP=cameraPosition-vViewPosition*mat3(viewMatrix);
       vec3 twRay=normalize(twP-cameraPosition);
       mat3 twBasis=mat3(.9980321,0.,.0627054, 0.,1.,0., -.0627054,0.,.9980321);
       vec3 twO=twBasis*(twP-vec3(-649.15963,21.933,-3831.52981));
       vec3 twD=twBasis*twRay*vec3(1.,-1.,1.);
       vec3 twTimes=(vec3(4.04,7.864,13.)-twO*sign(twD))/max(abs(twD),vec3(.001));
       float twAlong=min(twTimes.x,min(twTimes.y,twTimes.z));
       vec3 twHit=twO+twD*max(twAlong,0.);
       float twSide=abs(twHit.z);
       float twAlcove=(1.-smoothstep(1.18,1.82,abs(twSide-5.365)))*(1.-smoothstep(3.36,4.35,twHit.y));
       vec3 twColour=mix(vec3(.781,.748,.717),vec3(.102,.091,.075),twAlcove);
       float twDoor=smoothstep(11.57,12.955,twSide);
       vec3 twView=mix(vec3(.391,.45,.265),vec3(.982,1.027,1.139),smoothstep(1.97,6.91,twHit.y));
       twView*=.647+.488*smoothstep(.018,.158,abs(fract(twHit.x*.681+.5)-.5));
       twColour=mix(twColour,twView,twDoor);
       twColour+=vec3(.662,.524,.321)*smoothstep(6.81,7.962,twHit.y)*smoothstep(3.,3.87,abs(twHit.x));
       float twAisle=1.-smoothstep(2.452,4.034,abs(twO.x));
       float twLight=.071+.158*pow(clamp(1.-twD.y,0.,1.),3.);
       outgoingLight=outgoingLight*(.724+.323*twAisle)+twColour*twLight*(.612+.485*twAisle);
       // The mirrored desk faces the long dark bench across the
       // lobby. Its reflection moves with the viewer on approach.
       if (abs(twO.x+3.2725)<.012&&abs(twO.z)<2.822&&twO.y>.025) {
          vec3 deskD=twBasis*twRay*vec3(-1.,1.,1.);
          vec3 hit=twO+deskD*(6.565/max(.008,deskD.x));
          float edge=smoothstep(2.92,3.17,abs(hit.z));
          vec3 iron=mix(vec3(.087,.079,.074),vec3(.54,.51,.476),smoothstep(.015,.405,hit.y));
          iron=mix(iron,vec3(.033,.029,.023),smoothstep(.351,.401,hit.y));
          iron=mix(iron,vec3(.573,.538,.491),smoothstep(.466,.503,hit.y));
          iron=mix(iron,vec3(.556,.524,.497),edge);
          iron=mix(iron,vec3(.193,.152,.127),smoothstep(3.95,4.34,abs(hit.z))*(1.-smoothstep(6.415,6.916,abs(hit.z))));
          float atFloor=smoothstep(-.159,.024,hit.y);
          vec3 coolFloor=mix(vec3(.276,.26,.251),vec3(.538,.544,.566),smoothstep(.036,1.884,abs(hit.y)));
          outgoingLight=mix(outgoingLight,mix(coolFloor,iron,atFloor),.909);
       }
       #include <opaque_fragment>
     `)
   }
 }
}
// Separate the second map so an arrival can yield between CPU draws.
function wallFinish(k,m){
 if(m.thassos)return
 const {T}=k,r=k.rng(38901)
 const side=k.eco?128:192
 const white=k.tex(side,side,(c,w,h)=>{
   const raw=c.createImageData(w,h),pix=raw.data
   const small=Array.from({length:32*32},()=>r()-.5)
   const mix=(a,b,t)=>a+t*(b-a)
   function marble(x,y){
      const u=floor(x),v=floor(y),a=x-u,b=y-v
      const at=(i,j)=>small[((j+32)&31)*32+((i+32)&31)]
      return mix(mix(at(u,v),at(u+1,v),a),mix(at(u,v+1),at(u+1,v+1),a),b)
   }
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const j=(y*w+x)*4,v=x%(w/8),u=y%(h/2)
      const q=219+47*marble(32*x/w,16*y/h)+61*marble(64*x/w+sin(8*TAU*y/h),48*y/h)+39*(r()-.5)
               +(v===0||u===0?-46:v<w/64?16:v>w/8-2?-21:0)
      pix[j]=q+3;pix[j+1]=q;pix[j+2]=q-5;pix[j+3]=255
   }
   c.putImageData(raw,0,0)
 })
 m.thassos=new T.MeshStandardMaterial({map:tiledMap(T,white,1.607,1.945),roughness:.78,emissive:0x736858})
 m.thassos.name='Two Bryant · split Thassos marble'
 m.paint=new T.MeshStandardMaterial({color:0xf0eeed,roughness:.681,emissive:0x665f57})
 m.paint.name='Two Bryant · whitewash'
 const wash=k.tex(256,64,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    for(let [q,color] of [[0,'#fff4d8'],[.042,'#f9ebd5'],[.135,'#dfdace'],[.34,'#ccc8c4'],[.5,'#bcbdbc']]){
       g.addColorStop(q,color);if(q<.5)g.addColorStop(1-q,color)
    }
    c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 m.cove=new T.MeshBasicMaterial({map:wash})
 m.cove.name='Two Bryant · indirect light'
 m.alloy=new T.MeshStandardMaterial({color:0xd7cbb6,metalness:.656,roughness:.246,emissive:0x393229})
 m.alloy.name='Two Bryant · champagne steel'
}
function lobbyGraphics(k,m){
 if(m.lobbyTag)return
 const {T}=k
 const sheet=k.tex(1024,512,c=>{
   const text=(s,x,y,f,col,font='Arial')=>{
     c.font='bold '+f+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
     c.fillText(s,x,y)
   }
   c.fillStyle='#e7e5da';c.fillRect(0,0,1024,512)
   text('2   B R Y A N T   P A R K',512,69,64,'#514d49')
   text('BANK OF AMERICA',472,195,78,'#263451')
   function flag(x,y,w,col){
     for(let i=0;i<3;i++){
       const u=i*26+x,v=y+42-19*i
       c.fillStyle=col||['#174b9a','#a32132','#da3748'][i]
       c.beginPath();c.moveTo(u,v);c.lineTo(u+62,v-34);c.lineTo(u+42,v-45);c.lineTo(u-20,v-11);c.closePath();c.fill()
     }
   }
   flag(875,194,1)
   c.fillStyle='#171717';c.fillRect(0,256,1024,128)
   text('F A U C H O N',512,302,69,'#fff6eb','Georgia')
   text('P  A  R  I  S',512,357,24,'#ffffff','Georgia')
   c.fillStyle='#d0c2a4';c.fillRect(0,384,1024,128)
   text('BANK OF AMERICA',458,455,78,'#4d483f')
   flag(878,456,1,'#595045')
 })
 m.lobbyTag=new T.MeshStandardMaterial({map:sheet,roughness:.504,emissiveMap:sheet,emissive:0x88827d})
 m.lobbyTag.name='Two Bryant · directory'
 m.lobbySheets=[0,1,2,3].map(j=>{
   const g=new T.PlaneGeometry(),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,.004+.992*uv.getX(i),.762-.25*j+.225*uv.getY(i))
   return g
 })
 return m
}
function lobbyTag(k,m,id,x,y,z,w,h,a=0){
 const pose=new k.T.Matrix4().makeRotationY(a).scale(new k.T.Vector3(w,h,1)).setPosition(x,y,z)
 k.add(m.lobbySheets[id],m.lobbyTag,pose)
}


// The north landing sits four short steps above the terrazzo field.
// The exact tread function is shared with the first-person floor.
function lobbyStone(k,m,lod){
 const {box:B,rod:R}=k
 function floorPanel(start,end,y){
    B(0,y-.131,(start+end)*.5,8.044,.262,end-start,m.terrazzo)
    if(!lod)for(let j=-2;j<=2;j++){
       B(j*1.343,y+.001,(start+end)*.5,.006,.004,end-start-.014,0x7a7774)
    }
 }
 const bottom=firstRiser+3*run
 floorPanel(northLine,firstRiser,raised)
 floorPanel(bottom,southLine+.018,0)
 for(let j=0;j<4;j++){
   const z=firstRiser+j*run,y=raised*(1-j*.25)
   if(j)floorPanel(z-run,z,y)
   B(0,y+.0024,z-.055,7.846,.0057,.036,0x645d59)
   B(0,y-.0164,z+.003,7.838,.022,.013,m.alloy)
 }
 if(!lod){
   for(let i=-11;i<=11;i++){
     const z=i*1.339-.031,y=z<firstRiser?raised:0
     if(z>firstRiser&&z<bottom)continue
     B(0,y+.0014,z,7.965,.0059,.006,0x797776)
   }
   for(let z of [-12.069,11.09]){
     const y=z<0?raised:0
     for(let i=-9;i<=9;i++)B(i*.094,y+.003,z,.064,.007,1.676,0x696968)
   }
 }
 for(let s of signs){
   const u=s*2.718
   for(let z of [firstRiser-.66,bottom+.591]){
     const y=z<firstRiser?raised:0
     B(u,y+.447,z,.044,.922,.044,m.alloy)
     B(u,y+.014,z,.112,.029,.102,nickel)
   }
   R(u,.881+raised,firstRiser-.689,u,.881+raised,firstRiser-.182,.027,m.cold,9)
   R(u,.882+raised,firstRiser-.182,u,.883,bottom+.18,.027,m.cold,9)
   R(u,.883,bottom+.18,u,.883,bottom+.612,.027,m.cold,9)
 }
 // The daylight slot extends into both recessed entries.
 B(0,7.928,-.051,7.972,.132,30.012,m.paint)
 k.plane(0,7.851,.005,7.796,25.545,m.cove,0,H)
 for(const s of signs){
   B(s*3.927,7.769,.082,.128,.062,29.873,m.light)
   B(s*3.869,7.734,.082,.049,.058,29.874,0xd0c0a7)
   for(const j of signs){
     const len=8.37
     B(s*4.064,3.795,j*10.894,.227,8.798,len,m.paint)
     const base=j<0?raised:0
     B(s*3.948,base+.069,j*10.894,.029,.141,len-.065,m.alloy)
     if(lod)continue
     for(let i=-2;i<=2;i++){
       B(s*3.947,3.933,j*10.894+i*1.46,.009,7.683,.006,0xbab4aa)
     }
     for(let i=1;i<4;i++)B(s*3.944,i*1.97,j*10.894,.01,.008,len-.041,0xbab6b3)
   }
   if(!lod)for(let j=-8;j<=8;j++)R(s*2.717,7.845,j*1.763,s*2.717,7.881,j*1.763,.039,m.light,6)
 }
}
function lobbyWalls(k,m,lod){
 const {box:B,group:G,rod:R}=k
 for(const s of signs){
   for(const i of signs){
     // Recessed bronze-framed elevator entrances and slim gates.
     G(s*3.958,0,i*5.355,-s*H,()=>{
       B(0,5.681,-.341,2.671,4.338,.673,m.alloy)
       B(0,1.704,-3.496,2.864,3.749,.122,0x9c9386)
       B(0,3.576,-1.967,2.652,.163,2.914,m.paint)
       B(0,-.066,-1.812,2.751,.129,3.647,0x9b958c)
       for(let j of signs){
         B(j*1.304,1.731,-1.767,.092,3.619,3.447,m.warm)
         B(j*1.314,3.924,.018,.061,7.893,.048,0x615547)
       }
       if(lod)return
       B(0,3.486,-2.048,.106,.036,2.635,ink)
       for(let l=0;l<4;l++){
         const u=(l-1.5)*.757
         B(u,.48,-1.461,.107,.949,.773,m.alloy)
         B(u,.967,-1.462,.128,.045,.746,slate)
         B(u,.997,-1.207,.086,.012,.183,dark)
         B(u,1.004,-1.166,.071,.009,.019,0x6ea391)
         if(l<3)B(u+.372,.507,-1.524,.621,.652,.033,m.glass)
       }
       for(let l=0;l<4;l++)R(0,3.457,-1.033-l*.623,0,3.492,-1.033-l*.623,.038,m.light,7)
     })
   }
   B(s*4.187,5.742,.008,.424,4.313,8.111,m.thassos)
 }
 // Long polished bench on the east wall.
 B(4.176,1.754,.004,.414,3.658,8.037,m.thassos)
 B(3.556,.224,-.004,.459,.378,5.904,m.alloy)
 B(3.498,.423,0,.614,.062,5.974,0x37332f)
 B(3.619,.056,0,.354,.076,5.783,0x746b61)
 // Reception and the setback beneath the stone overhang.
 B(-5.337,1.713,-.016,.22,3.859,8.053,m.thassos)
 B(-4.605,3.569,.009,1.358,.118,7.972,m.alloy)
 for(let s of signs){
    B(-4.625,1.738,s*3.992,1.465,3.693,.093,m.warm)
    B(-4.412,1.767,s*3.962,.887,3.729,.071,m.alloy)
 }
 B(-3.586,.541,-.023,.627,1.062,5.543,k.eco?m.alloy:m.terrazzo)
 B(-3.571,.068,-.026,.543,.123,5.417,ink)
 B(-3.573,1.109,-.025,.746,.081,5.616,0x332e28)
 B(-5.198,2.457,-.024,.141,.477,2.923,m.alloy)
 lobbyTag(k,m,3,-5.119,2.456,-.028,2.863,.389,H)
 if(lod)return
 for(let j=-3;j<=3;j++)R(-4.421,3.486,j*1.071,-4.421,3.538,j*1.071,.037,m.light,7)
 for(let j of [-1.722,.572]){
    B(-3.697,1.254,j,.064,.227,.073,0x363636)
    B(-3.757,1.401,j,.046,.326,.544,0x2d3031,0,0,-.11)
    B(-3.717,1.394,j,.01,.045,.115,slate)
    B(-3.816,1.164,j,.115,.019,.464,0x454647)
 }
 B(-3.583,1.273,-.982,.056,.265,.182,0xe1e2df,0,0,.114)
 B(-3.549,1.234,-.981,.031,.111,.152,m.warm)
 B(-3.504,1.167,-.986,.178,.028,.192,m.alloy)
}


function lobbyDoors(k,m,lod){
 const {group:G,box:B,plane:P,rod:R}=k
 for(let sign of signs){
   const north=sign<0,h=north?raised:0,z=north?-13.356:12.336,d=north?1.739:2.883
   G(0,h,z,north?PI:0,()=>{
      const top=7.856-h,bar=2.991
      B(0,top-.057,d*.5,7.875,.115,d-.016,0xc1b5a3)
      B(0,top-.121,d-.039,7.887,.032,.038,m.light)
      for(let i of signs){
         B(i*3.889,(top-.082)*.5,d,.118,top-.077,.182,m.alloy)
         if(!lod){
            B(i*3.807,(top-.16)*.5,d-.012,.034,top-.139,.219,0xafada9)
            for(let j=0;j<2;j++)R(i*2.467,top-.135,(j+.5)*d*.5,i*2.467,top-.103,(j+.5)*d*.5,.052,m.light,9)
         }
      }
      B(0,top-.298,d+.063,7.778,1.22,.221,m.paint)
      lobbyTag(k,m,0,0,top-.314,d+.178,6.094,.802)
      B(0,bar+.021,.077,7.763,.113,.147,m.alloy)
      // High uninterrupted glass reveals the whole depth of the hall.
      const height=top-bar-.23
      P(0,bar+.103+height*.5,.016,7.782,height,m.glass)
      P(0,bar+.103+height*.5,-.014,7.782,height,m.glass,PI)
      for(let i of signs){
        const u=i*2.177
        B(i*.994,1.483,.012,.064,2.966,.097,m.alloy)
        B(i*3.361,1.483,.012,.073,2.966,.098,m.alloy)
        B(i*.994,bar+height*.5,.014,.029,height,.065,pewter)
        B(i*3.361,bar+height*.5,.013,.032,height,.054,pewter)
        P(i*3.617,1.482,.008,.417,2.942,m.glass)
        P(i*3.617,1.482,-.009,.417,2.942,m.glass,PI)
        // Fixed-open glass sidelights permit a center walk without
        // forcing the player through the drums on either side.
        B(i*1.022,1.476,-.519,.034,2.936,1.036,m.glass)
        B(i*1.02,1.484,-1.034,.044,2.956,.053,m.alloy)
        B(i*1.021,.031,-.529,.041,.059,1.044,m.alloy)
        B(i*1.022,2.933,-.529,.046,.053,1.047,m.alloy)
        R(i*.928,.749,-.924,i*.928,1.607,-.924,.016,m.alloy,8)
        if(!lod)for(let y of [.787,1.586])R(i*.928,y,-.924,i*1.014,y,-.924,.013,m.alloy,6)
        G(u,0,-1.218,0,()=>{
          R(0,.008,0,0,.049,0,1.076,m.alloy,20)
          R(0,.041,0,0,2.92,0,.078,m.alloy,10)
          R(0,2.879,0,0,3.019,0,1.131,m.alloy,24)
          R(0,2.865,0,0,2.911,0,1.086,pewter,20)
          const n=lod?4:9,arc=1.788/n
          for(let s of signs)for(let j=0;j<n;j++){
            const a=(s>0?H:-H)+(j+.5-n*.5)*arc
            const b=a-arc*.5
            P(1.085*sin(a),1.466,1.085*cos(a),2.17*Math.tan(arc*.5),2.84,m.glass,a)
            if(j===0||j===n-1||(!lod&&j%3===0))R(1.091*sin(b),.018,1.091*cos(b),1.091*sin(b),2.936,1.091*cos(b),.012,m.alloy,6)
          }
          for(let j=0;j<3;j++)G(0,0,0,j*TAU/3+i*.194,()=>{
             B(0,1.447,.544,.021,2.786,.994,m.glass)
             B(0,1.452,1.045,.044,2.817,.059,m.alloy)
             if(!lod)B(0,.961,.56,.064,.03,.963,m.alloy)
          })
        })
      }
   })
 }
}


function bryantBase(k,m,lod){
 const {box:B}=k
 // Glazed wings reach the full upper footprint. Recessed shadow gaps
 // prevent the north terrace from cutting through the shopfront glass.
 // Portal datum ends 1.44 m before OTI's W 42nd sidewalk. The
 // adjoining Sixth Avenue toe tapers from .13 to .43 m. Bridge
 // both returns to avoid an artificial step into the building void.
 const x0=-37.542,x1=26.449,n=41
 for(let i=0;i<n;i++){
    const w=(x1-x0)/n,x=x0+(i+.5)*w
    B(x,-.165,16.0315,w,.302,1.617,0x9e9b93)
    if(!lod)B(x-w*.5,-.013,16.032,.009,.004,1.583,0x605c54)
 }
 const nWest=19,length=(southLine-northLine)/nWest
 for(let j=0;j<nWest;j++){
    const v=northLine+length*(j+.5),a=westApron(v-length*.5),b=westApron(v+length*.5)
    const angle=-Math.atan2(b-a,length)
    B(-37.186,(a+b)*.5-low-.112,v,.712,.224,hypot(length,b-a),0x938f84,0,angle)
 }
 B(-5.218,8.102,.041,63.371,.551,30.237,m.paint)
 for(const s of signs){
   const width=s<0?32.91:22.39,x=s*(4.021+width*.5)
   B(x,7.829,.05,width,.229,30.424,m.paint)
   B(x,-.554,.037,width,.997,30.276,0x71716e)
   for(const q of signs){
      const z=q<0?-12.411:12.691,y=q<0?raised:0
      B(x,y-.116,z,width,.238,4.973,s<0?0xa39d91:0xc9baad)
      B(x,3.922,z,width,.172,4.983,s<0?0xb9b3a9:0xd9c2a1)
      B(x,3.824,z+q*.833,width-.23,.042,.147,m.light)
   }
 }
 // Four alcoves project out of the corridor. A service core forms the
 // backdrop to each storefront without crossing their lift recesses.
 B(-19.681,3.568,-.04,24.287,8.993,20.341,0x73675a)
 B(16.857,3.612,.03,18.115,8.787,20.291,0xaa957f)
 B(26.282,3.587,-.063,.289,8.91,30.273,0x958a7a)
 B(-34.343,3.874,-.139,5.247,.161,20.546,0xb4ac9d)
 B(-34.302,3.764,-.081,.097,.049,20.292,m.light)
 // Seal the upper floors on both sides of the two vestibules.
 for(let s of signs)B(s*6.177,5.965,.174,4.154,4.406,20.111,0x8a9391)
}
function retailGlass(k,m,lod,id,x,z,a,w,n,doorIndex,style){
 const {box:B,group:G,rod:R,plane:P}=k
 const north=style===0,bank=style===1,pat=style===2,west=style===3
 const y=north?raised:0,f=pat?0x181a1b:bank||west?0xdddcd6:0x6a7977
 const dx=w/n,fascia=north?1.157:pat?1.421:1.29,top=5.274-y
 G(x,y,z,a,()=>{
   const udoor=(doorIndex+.5-n*.5)*dx
   B(0,top-.5*fascia,-.007,w-.052,fascia,.253,f)
   B(0,top-fascia-.058,.006,w-.064,.108,.194,pat?brass:0x887e71)
   B(0,7.828-y,-.072,w-.046,.193,.228,0xd8d7cd)
   B(0,-.203,-.059,w-.069,.572,.202,dark)
   if(id>0){
      const signWidth=pat?5.552:6.08
      lobbyTag(k,m,id,udoor,top-.5*fascia,.125,signWidth,pat?.934:.757)
   }
   if(north){
      B(0,top-.104,.136,w-.058,.131,.182,platinum)
      B(0,top-.23,-.035,w-.318,.048,.619,0x283530)
   }
   if(west||bank){
      // Red transom screens have a shallow baffle behind the glass.
      B(0,6.516-y,-.187,w-.113,2.492,.078,bank?0x1a2531:0x2b3a45)
      if(!lod)for(let j=0;j<n;j++)B((j+.07-n*.5)*dx,6.48-y,-.133,.032,2.249,.039,0x662f37)
   }else{
      B(0,6.46-y,-.987,w-.141,2.392,.083,north?0x51605e:0x7f877f)
      if(!lod)for(let j=0;j<n;j++)B((j+.511-n*.5)*dx,6.54-y,-.312,dx-.089,2.386,.058,north?0x576863:0x84918d)
   }
   for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*dx,door=j===doorIndex
      const mull=j%3===0,wide=mull?.146:.055
      const height=top-fascia-.284
      P(u,6.472-y,.023,dx-.053,2.437,m.glass)
      B(u-dx*.5,3.87-y*.5,.021,wide,7.741-y,mull?.214:.113,mull?0xb0b2ac:slate)
      if(door){
         B(u,2.957,.041,dx-.079,.114,.147,slate)
         P(u,(height+3.144)*.5,.044,dx-.085,height-2.911,m.glass)
         for(let i of signs){
            const q=(dx-.132)*.5,v=u+q*.5*i
            B(v,.099,.067,q-.008,.151,.104,pewter)
            B(v,2.844,.073,q-.018,.082,.076,pewter)
            B(v-i*(q*.5-.029),1.488,.078,.052,2.823,.073,slate)
            B(v+i*(q*.5-.026),1.474,.061,.051,2.807,.087,pewter)
            P(v,1.486,.059,q-.089,2.655,m.glass)
            R(u+i*.147,.881,.164,u+i*.147,1.686,.164,.021,m.alloy,7)
            if(!lod)for(let y of [.915,1.654])R(u+i*.147,y,.17,u+i*.147,y,.036,.017,m.cold,6)
         }
      }else{
         P(u,.5*height+.14,.027,dx-.047,height+.041,m.glass)
         B(u,.119,.006,dx-.064,.141,.114,slate)
      }
      if(lod)continue
      if(j%3===1)B(u,1.927,-2.437,.497,4.157,.483,north?0xc0b19a:pat?0xe7d3bd:0xb4ada4)
      R(u,3.777,-.655,u,3.877,-.655,.065,m.light,8)
      if(j%2===1)B(u,2.66,-.162,dx-.116,.035,.039,pat?0x231e1a:0xa2a4a3)
   }
   B(w*.5,3.846-y*.5,.006,.143,7.737-y,.246,nickel)
 })
}
function groundWindows(k,m,lod){
 retailGlass(k,m,lod,1,-20.539,southLine,0,32.868,17,13,1)
 retailGlass(k,m,lod,2,15.229,southLine,0,22.302,11,4,2)
 retailGlass(k,m,lod,1,-36.973,.059,-H,30.179,15,7,3)
 retailGlass(k,m,lod,0,-20.537,northLine-.037,PI,32.828,15,5,0)
 retailGlass(k,m,lod,0,15.262,northLine-.033,PI,22.362,11,7,0)
 for(let side of signs){
    k.box(side*4.018,4.044,southLine+.044,.31,8.619,.381,platinum)
    k.box(side*4.012,4.133,northLine-.066,.317,8.591,.393,nickel)
 }
}


// Display and dining bays seen through W 42nd Street glass, based
// on the completed Reidy storefront. No guessed rooms behind them.
function dessertShop(k,m,lod){
 const {box:B,rod:R,group:G,sphere:O}=k
 const blush=0xe0bcaf,cream=0xeaded1,raspberry=0xd32656,cocoa=0x3d271f
 B(15.254,1.824,10.363,22.287,4.071,.189,cream)
 B(4.284,1.796,12.665,.226,4.132,4.88,0xc8b288)
 B(15.177,3.669,12.956,21.926,.076,.104,m.light)
 function arch(x,y,z,w,a){
   B(x,y-.304,z,w,.594,.071,a)
   for(let s of signs)B(x+s*w*.5,y-1.025,z+.023,.093,1.973,.096,brass)
   const n=lod?7:13,r=w*.5
   for(let j=0;j<n;j++){
     const t=j*PI/n,b=(j+1)*PI/n
     R(x+r*cos(t),y+r*sin(t),z+.019,x+r*cos(b),y+r*sin(b),z+.019,.052,m.warm,7)
   }
 }
 // Display niches and black-stone counter under brass pendants.
 const stock=[0x9e2b57,0xe9bd9a,0x362c2b,0xd094ad,0xe0cc87]
 const random=k.rng(1976)
 for(let i=-2;i<=2;i++){
    const x=13.227+i*1.764
    arch(x,2.427,10.514,1.572,0x92664d)
    B(x,1.37,10.589,1.453,2.18,.079,0x916c48)
    for(let j=0;j<4;j++){
       const y=1.013+j*.39
       B(x,y,10.713,1.438,.062,.291,cocoa)
       B(x,y+.039,10.839,1.401,.025,.056,m.light)
       if(lod)continue
       for(let a=0;a<7;a++){
          const u=x+(a-3)*.183,h=.144+.145*random()
          B(u,y+.068+h*.5,10.738,.131,h,.154,stock[(i*3+j*9+14+floor(a*.5))%5])
          if(!k.eco)B(u,y+.068+h*.808,10.819,.132,.023,.021,0xe7c784)
       }
    }
 }
 B(13.197,.545,11.669,7.258,1.08,.867,0x493f38)
 B(13.207,1.093,11.637,7.328,.077,.978,cream)
 B(13.207,1.029,12.098,7.168,.025,.069,m.light)
 lobbyTag(k,m,2,13.227,3.253,10.786,2.111,.529)
 if(lod)return
 for(let i=-1;i<=1;i+=2){
   // Gift islands with two levels of boxes and ribbon bands.
   const x=13.184+i*2.269
   B(x,.449,13.979,1.751,.895,1.645,0x624932)
   B(x,.903,13.966,1.912,.066,1.726,cream)
   B(x,.854,14.799,1.826,.037,.041,m.light)
   for(let j=0;j<3;j++){
      const y=.971+.388*j
      B(x,y,13.899,1.559,.026,.381,cocoa)
      for(let n=-3;n<=3;n++){
        const h=.178+.1*random(),u=x+n*.201
        B(u,y+.011+.5*h,13.889,.181,h,.179,stock[j])
        B(u,y+.021+.5*h,13.98,.036,h,.012,0xe3bd71)
      }
   }
   for(let s of signs)B(x+s*.739,1.523,13.921,.031,1.225,.071,0x513f28)
 }
 for(let i=-3;i<=3;i++){
   const x=13.144+i*1.215,y=2.377+.188*sin(i*1.97)
   R(x,y,12.337,x,3.925,12.337,.013,m.warm,5)
   O(x,y,12.337,.117,.106,.117,m.light)
   O(x,y+.011,12.337,.152,.117,.152,m.glass)
 }
 // Rose upholstered chairs, small marble tables and flowers.
 for(const x of [5.862,8.039,18.728,20.953,23.208,25.466]){
   B(x,.365,10.993,2.035,.699,.913,cocoa)
   B(x,.669,10.716,2.061,.921,.432,blush)
   B(x,.459,11.152,2.011,.194,.677,blush)
   R(x,.01,13.392,x,.773,13.392,.062,m.warm,7)
   R(x,.754,13.392,x,.804,13.392,.439,cream,14)
   for(let s of signs)G(x,0,13.383+s*.717,s>0?0:PI,()=>{
      B(0,.441,0,.451,.123,.418,raspberry)
      B(0,.666,.202,.46,.466,.143,raspberry,0,.129)
      for(let j of signs)for(let i of signs)R(.183*j,0,.207*i,.166*j,.439,.146*i,.021,dark,5)
   })
   if(k.eco)continue
   R(x,.801,13.414,x,.96,13.414,.057,0xbc8846,6)
   for(let j=-1;j<=1;j++)O(x+j*.054,.985+.019*sin(x+j),13.437,.044,.049,.051,j?raspberry:cream)
   for(let s of signs){
      R(x,.811,13.392+s*.268,x,.835,13.392+s*.268,.096,0xf0ecde,10)
      R(x+s*.192,.807,13.394+s*.213,x+s*.192,.936,13.394+s*.213,.047,0xd79795,7)
   }
 }
}


// South branch windows. The flowing vinyl campaign is a fresh
// drawing, referenced to the 2025 opening photographs. The large
// timber gallery and north lightboxes are illustrative.
function bankGallery(k,m,lod){
 const {box:B,rod:R,group:G,plane:P}=k
 const buff=0xc5b59f,warm=0xc9986e
 B(-20.486,1.899,10.394,32.741,4.266,.223,buff)
 B(-31.955,1.917,.054,.215,4.093,20.457,0xc7b397)
 B(-20.494,6.417,14.596,32.783,2.693,.053,0x19232c)
 B(-36.514,6.488,.026,.127,2.564,29.945,0x2d4149)
 lobbyTag(k,m,1,-34.089,4.638,15.351,4.961,.661)
 if(!m.frieze){
    const logo=k.tex(1024,256,(c,w,h)=>{
       const dyes=['#9b2642','#d03a43','#f4ece3','#1d4185','#f8f5ea','#aa2336','#263369']
       for(let j=0;j<dyes.length;j++){
          const t=j/6,q=t*39
          c.strokeStyle=dyes[j];c.lineWidth=3.9+2.78*Math.cos(Math.PI*t)
          c.beginPath();c.moveTo(0,10+q*1.65)
          c.bezierCurveTo(241,8+q*.23,62,326-q*1.2,281,274-q*1.01)
          c.bezierCurveTo(396,245-q,311,26+q*.498,481,83+q*1.13)
          c.bezierCurveTo(583,127+q,536,257-q*.081,686,239+q*.87)
          c.bezierCurveTo(807,204+q,819,-41+q,1039,56+q*1.317)
          c.stroke()
          c.beginPath();c.moveTo(-8,205+q*2)
          c.bezierCurveTo(171,238-q*1.4,156,184+q,262,252+q)
          c.stroke()
       }
       c.textAlign='center';c.textBaseline='middle'
       c.font='63px Arial';c.strokeStyle='#fff8e8';c.lineWidth=2.69
       c.strokeText('O P E N   F O R   Y O U',476,46)
    })
    m.frieze=new k.T.MeshBasicMaterial({map:logo,alphaTest:.54})
    m.frieze.userData.noShadow=true
    m.frieze.name='Two Bryant · W 42 vinyl'
 }
 P(-20.479,3.95,15.295,32.802,7.488,m.frieze)
 // The interior gallery ends before the public desk recess.
 G(-20.511,0,10.475,0,()=>{
    B(0,1.789,.061,32.535,3.769,.055,0x8b6746)
    for(let i=0;i<9;i++){
       const x=(i-4)*3.496
       B(x,1.828,.131,3.419,3.716,.063,i%3?0x987557:0xb08a6a)
       if(!lod)for(let j=-3;j<4;j++)B(x+j*.487,1.83,.168,.014,3.715,.016,0x684631)
       if(i%3!==0)continue
       B(x,1.875,.226,2.884,1.893,.076,0x484848)
       B(x,1.886,.267,2.776,1.782,.036,0x28426d)
       B(x,2.66,.296,2.584,.063,.028,0x9c3932)
       if(!lod)for(let j=0;j<5;j++)B(x-.351,2.374-j*.194,.298,1.782-j*.134,.023,.032,0xc2c7c6)
    }
    B(0,3.512,.232,32.29,.143,.271,m.light)
    B(0,.328,.641,31.672,.654,.895,warm)
    B(0,.711,.658,31.799,.121,.912,0xd9cdc1)
 })
 for(let s of signs){
    const w=s>0?22.01:32.58,x=s>0?15.175:-20.576
    B(x,2.224,-10.491,w,4.427,.341,0xbcb7a8)
    B(x,3.632,-11.144,w-.327,.071,.114,m.light)
    B(x,.823,-11.027,w-.56,.652,.798,0x88684e)
    B(x,1.157,-11.061,w-.454,.088,.919,0xc3b69e)
    for(let i=1;i<=4;i++){
       const u=x+w*(i/5-.5)
       B(u,2.306,-10.901,3.553,1.897,.146,0x9e9488)
       B(u,2.303,-10.986,3.462,1.788,.025,i%2?0x547081:0xcdbda9)
       B(u,2.321,-11.004,.643,1.322,.016,i%2?0xddc69e:0xa4775c,.017,.07,.29)
    }
    if(lod)continue
    for(let i=0;i<8;i++){
       const u=x+w*((i+.5)/8-.5)
       B(u,.741,-12.772,1.773,.109,.976,warm)
       for(let h of signs){
          B(u+h*.753,.599,-12.772,.078,1.135,.728,slate)
          B(u+h*.959,1.14,-12.774,.117,.75,.339,0x77726a)
       }
       B(u,.914,-12.677,.108,.39,.133,0xbdbab3)
       B(u,1.291,-12.686,.855,.514,.063,0x5f686b)
       B(u,1.288,-12.719,.799,.461,.017,0x283840)
    }
 }
 if(lod)return
 G(-32.27,.031,.04,-H,()=>{
   B(0,3.612,.244,19.674,.119,.275,m.light)
   B(0,.341,.707,18.805,.682,.988,warm)
   B(0,.735,.719,18.948,.128,.987,0xd5ccc1)
   for(let i=-2;i<=2;i++){
     B(i*3.747,1.934,.086,3.631,3.856,.181,0xa98160)
     B(i*3.747,2.144,.191,2.986,1.716,.071,0x8d9ca6)
     if(!(i%2))lobbyTag(k,m,1,i*3.747,2.117,.237,2.761,.417)
   }
 })
}


function twoBryantBuild(k,b,lod=0){
  const [x,z]=spot(lobbyX,lobbyZ)
  k.group(x,low,z,A,()=>{
    if(lod===2){
      k.box(-5.26,3.592,.045,63.326,9.598,30.281,0x526069)
      k.box(-5.23,7.968,.012,63.469,.577,30.488,nickel)
      return
    }
    let m
    k.phases(
      function bryantPalette(){m=materials(k)},
      function floorMaterial(){floorFinish(k,m)},
      function carvedMarble(){wallFinish(k,m)},
      function lobbySigns(){lobbyGraphics(k,m)},
      function streetRoof(){bryantBase(k,m,lod)},
      function northAndSouthGlass(){groundWindows(k,m,lod)},
      function northAndSouthSteps(){lobbyStone(k,m,lod)},
      function publicHall(){lobbyWalls(k,m,lod)},
      function revolvingDoors(){lobbyDoors(k,m,lod)},
      function financialCenter(){bankGallery(k,m,lod)},
      function pastryShop(){dessertShop(k,m,lod)}
    )
  })
}
window.Landmarks.twoBryant={
  label:'Two Bryant Park',lon:-73.9833932912999,lat:40.754858500573285,north:29,
  w:75,depth:32,h:11,absoluteY:true,walls:twoWalls,
  nearRange:111,midRange:248,phased:true,phaseMid:true,
  bench:[3.498,0,-H,5.974,low+.454],desk:[-4.308,-.14,H,low],
  init(k){height=k.height||height},
  walk:lobbyWalk,block:lobbyBlock,build:twoBryantBuild
}
})()
