// Fourth-floor Fossil Halls. Local X points toward West 81st Street,
// Z toward Central Park West. Layout, references and limits in research/amnh.md.
;(()=>{
'use strict'
const {sin,cos,min,max,floor,ceil,sqrt,hypot,atan2,abs,PI}=Math,TAU=2*PI,sides=[-1,1]
const D=20.31,F=8.55,liftX=34.99,liftZ=63.67,door=25.67
const lifts=[2,4].map(i=>({
  building:'American Museum of Natural History',x:liftX,z:liftZ,y:i===2?F:D,
  fromFloor:i,toFloor:6-i,r:1.444,name:i===2?'Fossil Halls':'Roosevelt Rotunda',duration:3.35,
  to:{x:liftX,z:liftZ+.68,y:i===2?D:F,yaw:-1.683,pitch:-.017,fov:66}
}))
const boxes=[
 [11.23,21.47,28.97,61.07,6.185],             // 0 Saurischians
 [-50.238,73.415,-6.82,92.742,6.428],          // 1 Ornithischians
 [-79.37,73.415,-55.3,95.671,6.54],            // 2 Primitive Mammals
 [-76.13,24.677,-57.529,68.101,6.466],         // 3 Advanced Mammals
 [-76.13,-16.984,-57.529,15.39,6.716],         // 4 Wallach
 [-51.94,-12.01,-6.28,6.45,6.233],            // 5 Vertebrate Origins
 [-6.82,62.1,37.64,67.85,3.57],              // 6 East elevators
 [-76.13,15.39,-57.529,24.677,6.22],          // 7 West lobby
 [-6.28,-5.944,-.92,12.52,3.62],
 [-6.28,12.52,22.88,17.29,3.62],
 [17.84,17.29,22.36,21.47,3.62],
 [-6.82,67.85,-1.86,85.41,3.61],
 [17.84,61.07,22.36,62.1,3.57],
 [-55.3,81.032,-50.238,85.138,3.63],
 [-69.126,68.101,-64.54,73.415,3.83],
 [-57.529,-5.08,-51.94,-.51,3.92],
 // Floor 2. A narrow portal clears the historic mural and red columns.
 [24.15,62.1,37.64,67.85,3.81],
 [24.15,67.85,27.25,74.71,3.81],
 [24.55,74.71,26.79,75.79,3.05]
]
const rooms=boxes.map(([l,t,r,b,h],id)=>({id,l,t,r,b,h,x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,
  edges:[null,null,null,null],segments:[],objects:[],gates:[],low:id>=16}))
const pair=(i,j,o,w,h=3.18,tag=-1,title=-1)=>{
 const a=rooms[i],b=rooms[j],d=a.t===b.b?0:a.r===b.l?1:a.b===b.t?2:3
 a.edges[d]=[o-w*.5,o+w*.5,h,tag]
 b.edges[(d+2)%4]=[o-w*.5,o+w*.5,h,title]
 const at=[a.t,a.r,a.b,a.l][d],A=o-w*.5-.118,B=o+w*.5+.118
 const gate=d%2?[at,A,at,B]:[A,at,B,at]
 a.gates.push([j,d,at,...gate])
 b.gates.push([i,(d+2)%4,at,...gate])
}
pair(6,12,20.1,4.52,3.45,0)
pair(12,0,20.1,3.672,3.35,-1,6)
pair(0,10,20.1,3.672,3.38,5,0)
pair(10,9,20.1,4.52,3.62)
pair(9,8,-3.6,5.36,3.62)
pair(8,5,-2.78,3.78,3.32,5,0)
pair(5,15,-2.78,3.78,3.44,4,5)
pair(15,4,-2.78,3.78,3.44,-1,5)
pair(4,7,-66.83,5.04,5.164,-1,4)
pair(7,3,-66.83,4.03,3.832,3,4)
pair(3,14,-66.83,4.01,3.79,2)
pair(14,2,-66.83,4.01,3.61,-1,3)
pair(2,13,83.08,3.732,3.42,1)
pair(13,1,83.08,3.732,3.42,-1,2)
pair(1,11,83.08,3.732,3.38,6,1)
pair(11,6,-4.34,4.96,3.57,-1,1)
pair(16,17,door,3.04,3.62,7,8)
pair(17,18,door,2.24,3.05)
rooms[18].edges[2]=[24.55,26.79,3.05,-1]
const overlap=(x,z,[u,v,w,d],pad=.147)=>abs(x-u)<w*.5+pad&&abs(z-v)<d*.5+pad
for(const q of rooms){
  q.edges.forEach((gate,i)=>{
    const odd=i%2,l=odd?q.t:q.l,r=odd?q.b:q.r,at=[q.t,q.r,q.b,q.l][i]
    const wall=(a,b,h=0)=>{
      if(b-a<.001||q.h-h<.001)return
      q.segments.push([i,a,b,h,at])
      if(h===0)q.objects.push(odd?[at,(a+b)/2,.18,b-a]:[(a+b)/2,at,b-a,.18])
    }
    if(!gate){wall(l,r);return}
    const [a,b,h]=gate
    wall(l,a);wall(a,b,h);wall(b,r)
  })
}
const inside=(x,z,q,m=.0001)=>x>=q.l-m&&x<=q.r+m&&z>=q.t-m&&z<=q.b+m
function floorAt(x,z,high){
 for(let i=high?0:16;i<(high?16:19);i++)if(inside(x,z,rooms[i]))return rooms[i]
 return null
}
function owns(x,z,eye){
 if(eye>=18.03)return x>=-79.63&&x<=37.95&&z>=-17.24&&z<=95.91&&!!floorAt(x,z,true)
 return x>23.95&&x<37.91&&z>61.9&&z<75.791||abs(x-door)<1.126&&z>=75.79&&z<76.4
}
function walk(x,z,eye){
 if(eye>=18.03)return D
 return floorAt(x,z,false)||abs(x-door)<1.121&&z>75.785?F:null
}
function block(x,z,eye){
 const high=eye>=18.03,q=floorAt(x,z,high)
 if(!q)return !(abs(x-door)<.946&&z>75.78&&z<76.404&&!high)
 for(const item of q.objects)if(overlap(x,z,item)){
   if(item[4]===28&&((x-item[0])/(item[2]/2+.147))**2+((z-item[1])/(item[3]/2+.147))**2>1)continue
   return true
 }
 return false
}
// Only the fourth floor uses a replacement room shell. The street view
// and every approach to the three entrance doors keep the historic hall.
const cache=new WeakMap()
// Intersect the angular width of each doorway with the previous one.
// This rejects long, bent sight lines into the opposite wing without
// shrinking the visible room at a threshold. The full shell stays live.
function galleryMask(q,x,z){
 let mask=2
 function through(id,prev,lo,hi,depth){
   if(depth>=16)return
   const room=rooms[id]
   if(id<6)mask|=4<<id
   // The Titanosaur extends through the Wallach doorway.
   if(id===7)mask|=4<<4
   for(const [next,side,at,ax,az,bx,bz] of room.gates){
     if(next===prev)continue
     const d=side===0?z-at:side===1?at-x:side===2?at-z:x-at
     if(d<-.144)continue
     if(d<.143){through(next,id,lo,hi,depth+1);continue}
     let l=atan2(az-z,ax-x),r=atan2(bz-z,bx-x)
     if(r-l>PI)l+=TAU
     if(l-r>PI)r+=TAU
     if(l>r){const b=l;l=r;r=b}
     if(depth){
       const delta=(lo+hi-l-r)*.5
       if(delta>PI){l+=TAU;r+=TAU}
       if(delta< -PI){l-=TAU;r-=TAU}
       l=max(l,lo);r=min(r,hi)
     }
     if(l<r+.009)through(next,id,l,r,depth+1)
   }
 }
 through(q.id,-1,-PI,PI,0)
 return mask
}
function prepareView(group,eye,site){
 let rec=cache.get(group)
 if(!rec){
   const layers=Array.from({length:9},()=>[])
   for(const mesh of group.children)if(!mesh.material?.userData?.amnhOcean)layers[mesh.material?.userData?.fossilLayer||0].push(mesh)
   rec={layers,active:-1,near:layers[1].length>0}
   cache.set(group,rec)
 }
 if(!rec.near)return
 const [x,z]=site.toLocal(eye.x,eye.z),v=eye.y-site.Y-D
 const q=v>=-.13&&v<=6.817&&floorAt(x,z,true)
 const mask=q&&v<q.h+.094?galleryMask(q,x,z):1
 if(mask===rec.active)return
 for(let i=0;i<rec.layers.length;i++)if(rec.active<0||(1<<i)&(rec.active^mask)){
   for(const mesh of rec.layers[i])mesh.visible=!!(mask&(1<<i))
 }
 rec.active=mask
}
const plinths=[],cases=[]
const base=(id,x,z,w,d,code,kind=0,y=.33,angle=0)=>{
 const a=[x,z,w,d,code,kind,y,angle,id]
 plinths.push(a);rooms[id].objects.push(a)
}
const show=(id,x,z,w,d,code,y=.462,h=2.32)=>{
 const a=[x,z,w,d,code,y,h,id]
 cases.push(a);rooms[id].objects.push(a)
}
// The centre aisle is clear. Both the glass edging and every case share
// the same measured rectangle with the movement planner and the AO sheet.
base(0,17.003,46.127,3.205,9.683,10)
base(0,23.657,41.614,3.687,15.46,11)
base(0,16.631,30.095,3.968,6.5,12)
show(0,17.01,52.754,2.316,1.554,13,.53,2.301)
show(0,16.87,37.755,3.327,2.978,14)
show(0,23.543,54.59,3.578,3.091,15,.41,1.37)
show(0,23.459,27.258,3.542,4.57,16)
base(1,-19.938,86.696,11.26,3.602,17,0,.332)
base(1,-19.26,79.343,10.049,3.62,18)
base(1,-37.99,86.758,13.691,3.776,19)
show(1,-37.62,79.231,11.914,3.572,20,.412,2.49)
base(2,-67.694,87.931,14.89,4.41,21,1,.349)
show(2,-74.314,77.519,4.366,3.195,22)
show(2,-60.117,77.842,4.449,3.16,23)
base(3,-70.577,38.179,3.679,11.518,24,1,.82)
base(3,-63.269,39.078,3.526,10.934,25,1,.723)
base(3,-70.423,55.623,3.695,12.367,26,1,.513)
base(3,-63.334,55.209,4.226,9.052,27,1,.512)
base(4,-69.539,-1.948,5.256,10.062,28,2,.168)
show(4,-58.862,7.435,1.493,5.639,29,.222,1.393)
show(4,-74.768,3.081,1.625,5.898,29,.212,1.391)
show(4,-74.735,-6.325,1.554,6.215,29,.222,1.393)
show(5,-42.982,-6.858,8.861,4.201,30,.385,2.732)
show(5,-42.42,1.493,7.661,3.681,31,.423,3.083)
show(5,-28.395,-6.998,7.593,3.663,32,.418,2.916)
show(5,-28.221,1.49,7.563,3.669,33,.402,2.613)
show(5,-15.566,-6.912,6.518,3.522,34,.394,2.824)
show(5,-15.989,1.597,6.865,3.929,35,.349,2.489)
for(const i of [0,1,3,5]){
 const q=rooms[i],long=i===0||i===3,n=i===0?5:6
 for(let j=0;j<n;j++)for(const s of sides){
   const v=long?q.d:q.w,b=v/n
   const x=long?q.x+s*(q.w/2-1.02):q.l+b*(j+.5)
   const z=long?q.t+b*(j+.5):q.z+s*(q.d/2-1.025)
   if(i===1&&s<0&&(j===2||j===3))continue
   show(i,x,z,long?1.43:b-1.27,long?b-1.36:1.45,36+i*2+(j+(s>0))%2,.424,2.426)
 }
}
for(let [id,x,z,w,d] of [[6,2.79,67.378,5.16,.694],[6,13.733,67.378,5.145,.694],
 [6,30.33,67.379,5.42,.684],[7,-58.274,19.849,.879,5.021],[9,6.82,12.938,7.036,.669],
 [16,30.375,67.387,3.522,.622],[16,24.594,65.039,.6,3.765]])rooms[id].objects.push([x,z,w,d])

// Each batch has its own local frame. Store museum-space normals as
// authoritative on smooth pieces and compute hard edge normals on panels.
function batch(k,material){
 const {T}=k,p=[],uv=[],rgb=[],indices=[],N=[],tones=new Map()
 let x0=0,y0=0,z0=0,angle=0,c=1,s=0
 function group(x,y,z,a,draw){
   const save=[x0,y0,z0,angle,c,s]
   x0+=x*c+z*s;z0+=z*c-x*s;y0+=y;angle+=a;c=cos(angle);s=sin(angle)
   draw()
   ;[x0,y0,z0,angle,c,s]=save
 }
 const tint=color=>{
   let q=tones.get(color)
   if(!q)tones.set(color,q=new T.Color(color))
   return q
 }
 function point(x,y,z,nx,ny,nz,tone,v=1,u=0,t=0){
   const i=p.length/3
   p.push(x0+x*c+z*s,y0+y,z0+z*c-x*s)
   N.push(nx*c+nz*s,ny,nz*c-nx*s)
   rgb.push(tone.r*v,tone.g*v,tone.b*v);uv.push(u,t)
   return i
 }
 const loc=(x,y,z)=>[x0+x*c+z*s,y0+y,z0+z*c-x*s]
 function tri(i,j,l){indices.push(i,j,l)}
 function quad(color,a,b,d,e){
   const t=tint(color)
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2]
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,L=sqrt(nx*nx+ny*ny+nz*nz)
   if(L<1e-9)return
   const emit=v=>point(v[0],v[1],v[2],nx/L,ny/L,nz/L,t,v[5]??1,v[3],v[4])
   const i=emit(a)
   emit(b);emit(d);tri(i,i+1,i+2)
   if(e){emit(e);tri(i,i+2,i+3)}
 }
 function box(x,y,z,w,h,d,color,ry=0,rx=0,rz=0){
   if(!w||!d||!h)return
   const C=cos(ry),S=sin(ry),a=cos(rx),b=sin(rx),e=cos(rz),g=sin(rz)
   function v(X,Y,Z){
     const A=X*w*.5,B=Y*h*.5,r=Z*d*.5
     const u=A*e-B*g,m=A*g+B*e,f=r*a+m*b
     return [x+u*C+f*S,y+m*a-r*b,z+f*C-u*S]
   }
   const l=v(-1,-1,-1),r=v(1,-1,-1),q=v(1,-1,1),p=v(-1,-1,1)
   const L=v(-1,1,-1),R=v(1,1,-1),Q=v(1,1,1),P=v(-1,1,1)
   quad(color,p,q,Q,P);quad(color,r,l,L,R)
   quad(color,l,p,P,L);quad(color,q,r,R,Q)
   quad(color,L,P,Q,R);quad(color,l,r,q,p)
 }
 function bar(a,b,w,color,h=w){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
   box((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,h,hypot(x,y,z),color,atan2(x,z),-atan2(y,hypot(x,z)))
 }
 function turn(x,y,z,rows,col,n=10,cap=true){
   const v=(a,r)=>[x+cos(a)*r[1]+(r[3]||0),y+r[0],z+sin(a)*(r[2]??r[1])+(r[4]||0)]
   for(let j=0;j<n;j++){
     const a=j*TAU/n,b=(j+1)*TAU/n
     for(let i=1;i<rows.length;i++){
       const l=rows[i-1],r=rows[i]
       quad(col,v(a,l),v(a,r),v(b,r),v(b,l))
     }
     if(cap){
       const l=rows[0],r=rows.at(-1)
       quad(col,[x+(r[3]||0),y+r[0],z+(r[4]||0)],v(b,r),v(a,r))
       quad(col,[x+(l[3]||0),y+l[0],z+(l[4]||0)],v(a,l),v(b,l))
     }
   }
 }
 function oval(x,y,z,w,h,d,col,n=9,L=6){
   const t=tint(col)
   for(let i=0;i<=L;i++){
     const a=(i/L-.5)*PI,r=max(.0001,cos(a)),v=sin(a)
     for(let j=0;j<n;j++){
       const b=j*TAU/n,u=r*cos(b),f=r*sin(b),iL=1/(sqrt((u/w)**2+(v/h)**2+(f/d)**2)||1)
       const p=point(x+u*w,y+v*h,z+f*d,u/w*iL,v/h*iL,f/d*iL,t)
       const q=j<n-1?p+1:p+1-n
       if(i){tri(p-n,p,q);tri(p-n,q,q-n)}
     }
   }
 }
 function panel(id,x,y,z,w,h,ry=0,rx=0){
   const {u,v,U,V}=atlas[id]
   const draw=(a,b,f,g)=>[x+a*cos(ry)+b*sin(ry)*sin(rx),y+b*cos(rx),z-a*sin(ry)+b*cos(ry)*sin(rx),f,g]
   quad(0xffffff,draw(-w/2,-h/2,u,v),draw(w/2,-h/2,U,v),draw(w/2,h/2,U,V),draw(-w/2,h/2,u,V))
 }
 function done(){
   if(!indices.length)return
   const g=new T.BufferGeometry()
   for(const [name,a,n] of [['position',p,3],['normal',N,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
   g.setIndex(indices)
   k.add(g,material)
 }
 return {group,point,tri,tint,quad,box,bar,turn,oval,panel,done,loc}
}
// R stores contact at the walls and cases. G is artificial illumination.
// B is the daylight falloff at the tall windows. All channels share a
// 1024 x 1024 unsigned-byte texture spanning 128 m.
const windows=[],pendants=[]
for(let i=0;i<6;i++){
 const q=rooms[i],long=i===0||i===3,n=[6,6,3,7,4,6][i]
 const w=long?q.w:q.d,d=long?q.d:q.w
 for(let j=0;j<n;j++){
   const a=(j+.5)*d/n-d/2
   for(let sign of sides){
     const u=long?q.x+sign*w/2:q.x+a,v=long?q.z+a:q.z+sign*w/2
     if(i!==4&&i!==3&&(i!==1||sign===1)&&(i!==2||sign===1))windows.push([u,v,long?-sign*PI/2:sign===1?PI:0,i])
     if(i===4||i===5)continue
     const f=sign*w*.291
     pendants.push([long?q.x+f:q.x+a,long?q.z+a:q.z+f,i])
   }
 }
}
function contactAtlas(k){
 const T=k.T,N=1024,data=new Uint8Array(N*N*4)
 // Initialize the texture in blocks so the first cold pass does not
 // monopolize the same frame as the Rotunda and street survey.
 const jobs=[]
 for(let row=0;row<4;row++)jobs.push(function initializeContact(){
   for(let i=row*N*N;i<(row+1)*N*N;i+=4)data[i]=data[i+3]=255
 })
 function dab(x,z,w,d,channel,intensity,radius,soft=1){
   const u=(x+80)*8-.5,v=(z+20)*8-.5,rx=w*4,rz=d*4,R=radius*8
   const e=min(N-1,ceil(u+rx+R)),f=min(N-1,ceil(v+rz+R))
   for(let j=max(0,floor(v-rz-R));j<=f;j++){
     const b=max(0,abs(j-v)-rz)
     for(let i=max(0,floor(u-rx-R));i<=e;i++){
       const a=max(0,abs(i-u)-rx)
       const l=max(0,1-sqrt(a*a+b*b)/R)
       const strength=(intensity*255)*(soft?l*l:l*l*(3-2*l)),index=(i+j*N)*4+channel
       data[index]=channel?max(data[index],strength):min(data[index],255-strength)
     }
   }
 }
 for(const q of rooms)if(!q.low)jobs.push(function coves(){
   for(const [x,z,w,d] of q.objects){
     dab(x,z,w,d,0,.588,.965)
     if(w>.48&&d>.48)dab(x,z,w,d,1,.587,2.303,0)
   }
 })
 for(let j=0;j<pendants.length;j+=7)jobs.push(function candlelight(){
   for(const [x,z] of pendants.slice(j,j+7))dab(x,z,1,1,1,.879,4.821,0)
 })
 for(let j=0;j<windows.length;j+=6)jobs.push(function daylight(){
   for(const [x,z] of windows.slice(j,j+6))dab(x,z,.45,.45,2,1,6.733,0)
 })
 const map=new T.DataTexture(data,N,N)
 map.generateMipmaps=true;map.needsUpdate=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 return {map,jobs}
}

const labels=[
 ['Saurischian Dinosaurs','Hall of'],['Ornithischian Dinosaurs','Hall of'],['Primitive Mammals','Hall of'],
 ['Advanced Mammals','Milstein Hall of'],['THE TITANOSAUR',''],['Vertebrate Origins','Hall of'],
 ['Elevators','Central Park West'],['Roosevelt Rotunda','To the exit'],['Fossil Halls','Elevators to Floor 4'],['Fossil Halls','Fourth Floor'],
 ['Tyrannosaurus rex','Theropods   ·   Late Cretaceous'],['Apatosaurus','Sauropods   ·   Late Jurassic'],
 ['Deinonychus','Maniraptors   ·   Early Cretaceous'],['Tyrannosaurus','The jaws of a predator'],
 ['Oviraptorid','A nest of eggs   ·   Mongolia'],['Glen Rose Trackway','Early Cretaceous   ·   Texas'],
 ['Coelophysis','Late Triassic   ·   New Mexico'],['Triceratops','Ceratopsians   ·   Late Cretaceous'],
 ['Stegosaurus','Thyreophorans   ·   Late Jurassic'],['Corythosaurus','Hadrosaurs   ·   Late Cretaceous'],
 ['Dinosaur Mummy','Impressions of skin and bone'],['Mammal Island','Diversity of mammals'],
 ['Dimetrodon','Synapsids   ·   Permian'],['Glyptodonts','Pleistocene   ·   The Americas'],
 ['Mammoth','Mammuthus   ·   Indiana'],['Warren Mastodon','Mammut americanum   ·   New York'],
 ['Evolution of Horses','Changes in feet and teeth'],['Irish Elk','Megaloceros giganteus'],
 ['The Titanosaur','Patagotitan mayorum   ·   Patagonia'],['Sauropod fossils','Legs of a giant'],
 ['Dunkleosteus','Placoderms   ·   Late Devonian'],['Early Vertebrates','Life in water'],
 ['Coelacanth','Lobe-finned fishes'],['Ichthyosaurs','Back to the sea'],
 ['Pterosaurs','The evolution of flight'],['Turtles','Protective armor'],
 ['Theropods','Three-toed feet'],['Sauropods','Long necks and tails'],
 ['Ornithischians','Beaks and teeth'],['Cerapods','Horns and frills'],
 ['Mammals','Jaw structure'],['The vertebrate fossil record','Changes through time'],
 ['Extinct relatives','The mammalian line'],['Cetaceans','Land to sea'],
 ['Fishes','Jaws and fins'],['Amphibians','The first steps on land'],
 ['Roosevelt Rotunda','Return to Floor 2'],['Elevators','To Floor 4   /   Fossil Halls']
]
const atlas=Array.from({length:52},(_,i)=>{
 const x=i%4*320,y=floor(i/4)*96,w=i<48?320:640,h=i<48?96:384
 return {u:(x+2)/1280,v:1-(y+h-2)/1536,U:(x+w-2)/1280,V:1-(y+2)/1536}
})
function signs(k){
 let c
 const map=k.tex(1280,1536,ctx=>c=ctx,true),jobs=[]
 for(let start=0;start<labels.length;start+=8)jobs.push(function roomNames(){
   for(let id=start;id<min(start+8,labels.length);id++){
     const [title,subtitle]=labels[id]
     c.save();c.translate(id%4*320,floor(id/4)*96)
     const dark=id<10||id>45
     c.fillStyle=dark?id===4?'#137897':'#164459':'#d8e6dd';c.fillRect(0,0,320,96)
     c.textBaseline='middle'
     if(dark){
       c.fillStyle='#e0eff1';c.font='16px Arial';c.fillText(subtitle,14,25,292)
       c.fillStyle='#fff9f2';c.font=id===4?'bold 33px Arial':'bold 29px Arial';c.fillText(title,14,id===4?49:61,290)
     }else{
       c.fillStyle='#2e4d56';c.fillRect(15,13,6,69)
       c.fillStyle='#14232a';c.font='italic bold 25px Georgia';c.fillText(title,34,33,270)
       c.fillStyle='#253942';c.font='16px Arial';c.fillText(subtitle,34,68,270)
     }
     c.restore()
   }
 })
 jobs.push(function hallPlan(){
   c.save();c.translate(0,1152)
   c.fillStyle='#e9e5db';c.fillRect(0,0,640,384);c.fillStyle='#124562'
   c.font='bold 31px Arial';c.fillText('4   Fossil Halls',22,45)
   c.font='17px Arial';c.fillText('Follow the black line through the galleries',24,75)
   const cx=x=>225+x*2.19,cy=z=>132+z*2.19
   for(let i=15;i>=0;i--){
     const q=rooms[i]
     c.fillStyle=i<6?['#4f8e83','#669392','#be8151','#a15d4f','#1b5065','#507dae'][i]:'#9aa4a0'
     c.fillRect(cx(q.l),cy(q.t),q.w*2.19+.55,q.d*2.19+.55)
   }
   c.fillStyle='#eed6a0';c.fillRect(cx(31),cy(62),11,6)
   for(let i=0;i<6;i++){
     const q=rooms[i]
     c.fillStyle='#fff';c.font='bold 18px Arial';c.fillText(String(i+1),cx(q.x)-5,cy(q.z)+6)
     c.fillStyle='#133d51';c.font='bold 19px Arial';c.fillText((i+1)+'    '+(i===4?'The Titanosaur':labels[i][0]),336,123+i*39,281)
   }
   c.translate(640,0)
   c.fillStyle='#f0efe8';c.fillRect(0,0,640,384);c.fillStyle='#302e2c'
   c.font='bold 26px Arial';c.fillText('Ornithischian dinosaurs',21,42)
   c.strokeStyle='#373531';c.lineWidth=2.43
   const cross=(x,y,X,Y)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
   for(const [x,y,X,Y] of [[22,342,178,342],[178,342,178,159],[178,159,245,159],[178,297,362,297],
    [362,297,362,131],[362,131,437,131],[362,256,537,256],[245,159,245,102],[537,256,537,205]])cross(x,y,X,Y)
   for(const [x,y,q,t] of [[178,297,0,'Genasauria'],[362,256,0,'Cerapoda'],[245,102,1,'Stegosaurus'],[437,131,1,'Triceratops'],[537,205,1,'Corythosaurus']]){
     c.fillStyle=q?'#80594b':'#373531';c.beginPath();c.arc(x,y,6.5,0,TAU);c.fill()
     c.font=q?'italic bold 21px Georgia':'bold 18px Arial';c.fillText(t,x-(q?63:93),y-13)
   }
   c.restore();map.needsUpdate=true
 })
 if(k.phases)k.phases(...jobs)
 else jobs.forEach(fn=>fn())
 map.anisotropy=k.eco?2:6
 return map
}
const originShader=`
 uniform mat4 fossilInverse;
 varying vec3 fossilPoint;
 varying vec3 fossilNormal;
 varying vec2 fossilST;
`
// Colour in museum space stays consistent between a daylight approach,
// the dark Orientation Center and the glass-lined Saurischian galleries.
function finishes(k,ao,labelMap){
 if(k.shared.fossils)return k.shared.fossils
 const T=k.T,inv=k.frame().clone().invert()
 function surface(style,layer=1){
   const lit=style==='glow',glass=style==='case',bone=style==='bone',floor=style==='floor',label=style==='label'
   const m=new T.MeshBasicMaterial({vertexColors:true,map:label?labelMap:null,fog:false,side:glass||bone?T.DoubleSide:T.FrontSide,
    transparent:glass,depthWrite:!glass})
   m.name='AMNH '+style+' '+layer
   m.userData.noShadow=true;m.userData.fossilLayer=layer
   m.forceSinglePass=true
   m.customProgramCacheKey=()=> 'amnh-interior-v3-'+style
   m.onBeforeCompile=q=>{
     q.uniforms.fossilInverse={value:inv}
     q.uniforms.museumLight={value:ao}
     q.vertexShader=originShader+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       fossilPoint=(fossilInverse*vec4(position,1.)).xyz;
       fossilNormal=(fossilInverse*vec4(normal,0.)).xyz;
       fossilST=uv;
     `)
     q.fragmentShader=originShader+`
       uniform sampler2D museumLight;
       float cellDust(vec3 p){
         vec3 a=fract(p*vec3(.1021,.1031,.0973));
         a+=dot(a,a.yzx+31.32);
         return fract((a.x+a.y)*a.z);
       }
       float moss(vec3 p){
         vec3 f=fract(p);
         f=f*f*(3.-2.*f);
         vec3 a=floor(p);
         float q=mix(cellDust(a),cellDust(a+vec3(1.,0.,0.)),f.x);
         float r=mix(cellDust(a+vec3(0.,1.,0.)),cellDust(a+vec3(1.,1.,0.)),f.x);
         float s=mix(cellDust(a+vec3(0.,0.,1.)),cellDust(a+vec3(1.,0.,1.)),f.x);
         float t=mix(cellDust(a+vec3(0.,1.,1.)),cellDust(a+vec3(1.,1.,1.)),f.x);
         return mix(mix(q,r,f.y),mix(s,t,f.y),f.z);
       }
     `+q.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 P=fossilPoint;
       vec3 eye=(fossilInverse*vec4(cameraPosition,1.)).xyz;
       vec3 ray=normalize(P-eye);
       vec3 N=normalize(fossilNormal)*(gl_FrontFacing?1.:-1.);
       vec3 light=texture2D(museumLight,(P.xz+vec2(80.,20.))/128.).rgb;
       float dusk=(1.-smoothstep(-57.803,-57.525,P.x))*(1.-smoothstep(15.058,15.389,P.z));
       float u=clamp(light.z+.35*light.y,0.,1.);
       float face=max(0.,dot(N,normalize(vec3(.33,.863,.462))));
       float edge=1.-abs(dot(N,ray));
       float stain=cellDust(floor(P*194.));
       vec3 sky=vec3(.302,.417,.498)*light.z;
       vec3 lamp=vec3(1.,.88,.692);
       ${lit?`
         diffuseColor.rgb*=mix(1.984,.837,dusk);
       `:label?`
         diffuseColor.rgb*=.785+.291*face-.277*dusk;
       `:glass?`
         vec3 R=reflect(ray,N);
         float band=abs(fract((P.x+P.z+(R.x+R.z)*5.718)*.155)-.5);
         float glare=1.-smoothstep(.009,.078,band);
         float horizon=smoothstep(.069,.228,R.y);
         diffuseColor.rgb=vec3(.251,.449,.459)+.317*sky+horizon*(.144+glare*.682);
         diffuseColor.a=.071+.26*pow(edge,3.)+horizon*(.046+.179*glare)+.016*stain;
       `:bone?`
         float mottle=moss(P*4.7),vein=moss(P*23.);
         float noise=vein*.471+mottle*.529;
         float closeView=1.-smoothstep(4.7,10.9,length(P-eye));
         float shell=.56*mottle+.29*vein+.15*stain;
         vec3 matrixTint=mix(vec3(.63,.574,.553),vec3(1.081,1.043,1.038),smoothstep(.271,.633,shell));
         float gloss=.109;
         if(closeView>.0){
          vec3 coord=P*61.+N*1.533;
          float chip=moss(coord),pore=moss(coord*2.76);
          float chalk=smoothstep(.639,.829,.36*chip+.391*pore+.249*vein);
          float pit=1.-smoothstep(.133,.224,.47*chip+.53*pore);
          float seam=1.-smoothstep(.003,.024,abs(vein+.13*chip+.043*pore-.583));
          float crack=seam*smoothstep(.331,.639,mottle);
          float value=1.+closeView*(.423*(chip-.52)+.276*(pore-.47)-.236*crack-.312*pit);
          matrixTint*=value;
          matrixTint=mix(matrixTint,vec3(1.086,1.213,1.388),closeView*chalk*.606);
          gloss+=closeView*(chip-.401)*.106;
         }
         float d=dot(N,normalize(vec3(.1,.917,-.386)));
         vec3 R=reflect(ray,N);
         float glint=pow(max(0.,dot(R,normalize(vec3(-.12,.877,.385)))),24.);
         vec3 key=lamp*(.72*face+.69*max(0.,d)+.34*light.y);
         vec3 fill=vec3(.232,.192,.161)+.38*sky+.216*max(0.,N.y);
         vec3 warm=mix(vec3(1.),vec3(1.33,.84,.588),dusk);
         diffuseColor.rgb*=matrixTint*warm*(key+fill)*(.513+noise+.126*stain);
         diffuseColor.rgb+=lamp*(glint*gloss+.041*pow(edge,4.))*(.38+.62*noise);
       `:floor?polishShader:`
         float patina=.954+.038*stain+.039*moss(P*.941);
         vec3 low=vec3(.356,.343,.311)+.44*sky;
         vec3 key=lamp*(.416*face+.481*light.y+.142);
         float pool=P.y< -.1?1.:mix(light.r,1.,smoothstep(.03,1.18,P.y));
         vec3 lightMix=mix(low+key,.226*low+.485*key,dusk);
         diffuseColor.rgb*=patina*pool*lightMix;
         if(dusk>.2&&P.y<.182&&N.y>.93)diffuseColor.rgb+=vec3(.329,.256,.186)*dusk;
         diffuseColor.rgb+=vec3(.028,.026,.023)*pow(edge,4.);
       `}
     `)
   }
   return m
 }
 const palette={solid:surface('solid'),floor:surface('floor'),glow:surface('glow'),glass:surface('case'),label:surface('label'),
   low:surface('solid',0),lowLight:surface('glow',0),lowLabel:surface('label',0),hall:[],bone:[]}
 for(let i=0;i<6;i++){
   palette.hall.push(surface('solid',i+2))
   palette.bone.push(surface('bone',i+2))
 }
 return k.shared.fossils=palette
}

// A single floor pass ray-tests the gallery walls and light wells in
// plan. Rough reflection bands stretch with the eye and fade under cases.
// Per-quad colour/UV carry the two corners and gallery index.
const polishShader=`
 vec3 a=diffuseColor.rgb;
 vec2 low=a.xy,high=fossilST;
 float id=floor(a.z+.5);
 bool alongZ=id==0.||id==3.||id==4.||id==8.||id==10.||id==11.||id==12.||id==14.;
 vec2 mid=(low+high)*.5,span=high-low;
 float along=alongZ?P.z-mid.y:P.x-mid.x;
 float transverse=alongZ?P.x-mid.x:P.z-mid.y;
 float width=alongZ?span.x:span.y;
 float lengthwise=alongZ?span.y:span.x;
 float count=id==0.||id==1.||id==5.?6.:id==2.?3.:id==3.?7.:4.;
 vec3 ref=vec3(ray.x,abs(ray.y),ray.z);
 vec2 times=mix(low-P.xz,high-P.xz,step(vec2(0.),ref.xz))/(ref.xz+.00001);
 float ht=id==0.?6.185:id==1.?6.428:id==2.?6.54:id==3.?6.466:id==4.?6.716:id==5.?6.233:id==7.?6.22:3.59;
 float travel=min(min(times.x,times.y),ht/(ref.y+.00003));
 vec3 hit=P+ref*travel;
 float b=alongZ?hit.z-mid.y:hit.x-mid.x;
 float q=alongZ?hit.x-mid.x:hit.z-mid.y;
 float d=lengthwise/count;
 float band=abs(fract(b/d+.5*count)-.5)*d;
 float blur=.097+.027*travel;
 float glazing=1.-smoothstep(1.162-blur,1.185+blur,band);
 float pane=glazing*(1.-smoothstep(1.24-blur,1.31+blur,abs(hit.y-4.237)));
 pane*=smoothstep(width*.5-.072,width*.5,abs(q));
 if(id==4.||id>5.||((id==1.||id==2.)&&q<0.))pane=0.;
 float lampY=(ht-1.181)/(ref.y+.00003);
 vec3 pendant=P+lampY*ref;
 float pu=alongZ?pendant.x-mid.x:pendant.z-mid.y;
 float pv=alongZ?pendant.z-mid.y:pendant.x-mid.x;
 float gap=length(vec2(abs(pu)-width*.291,(fract(pv/d+.5*count)-.5)*d));
 float lum=(1.-smoothstep(.031,.48+blur,gap))*float(lampY<travel);
 if(id>3.)lum=0.;
 float grain=stain*.041+.927+.081*moss(vec3(P.xz*2.41,0.));
 vec2 joint=abs(fract(P.xz*.912)-.5);
 vec2 aa=fwidth(P.xz)*1.05+.001;
 float seal=min(smoothstep(.0001,aa.x+.002,joint.x),smoothstep(.0001,aa.y+.002,joint.y));
 grain*=mix(.882,1.,seal);
 float crossLine=abs(transverse);
 if(id==4.)crossLine=min(abs(P.x+63.172),abs(P.z+2.78)+max(0.,-63.172-P.x));
 if(id==7.)crossLine=abs(P.x+66.83);
 if(id==2.)crossLine=min(abs(P.z-83.08)+max(0.,-66.83-P.x),abs(P.x+66.83)+max(0.,P.z-83.08));
 if(id==6.)crossLine=min(abs(P.z-64.975)+max(0.,P.x-20.1),abs(P.x-20.1)+max(0.,P.z-64.975));
 if(id==9.)crossLine=min(abs(P.z-14.905),min(abs(P.x+3.6)+max(0.,P.z-14.905),abs(P.x-20.1)+max(0.,14.905-P.z)));
 if(id==8.)crossLine=min(abs(P.x+3.6)+max(0.,-2.78-P.z),abs(P.z+2.78)+max(0.,P.x+3.6));
 if(id==11.)crossLine=min(abs(P.x+4.34)+max(0.,P.z-83.08),abs(P.z-83.08)+max(0.,P.x+4.34));
 float y=aa.x+aa.y;
 float trunk=1.-smoothstep(.127,.144+y,crossLine);
 float strip=1.-smoothstep(1.331,1.349+y,crossLine);
 if(id<6.&&id!=4.){
   float point=abs(fract(along/d+.5*count)-.5)*d;
   float branch=1.-smoothstep(.052,.076+y,point);
   float node=1.-smoothstep(.43,.446+y,length(vec2(point,crossLine)));
   trunk=max(trunk,max(.793*branch,node));
 }
 vec3 stone=mix(vec3(.731,.715,.659),vec3(.043,.053,.058),strip);
 stone=mix(stone,vec3(.008,.009,.011),trunk);
 vec3 base=stone*(vec3(.473,.442,.385)+.601*light.y+.66*sky);
 if(id==4.)base=vec3(.013,.017,.024)+light.y*vec3(.036,.026,.021);
 vec3 reflection=vec3(.746,.912,1.)*pane*.652+lamp*.738*lum;
 reflection+=vec3(.193,.185,.16)*smoothstep(.26,.963,hit.y)*float(id!=4.);
 float fres=.196+.49*pow(max(0.,1.-ref.y),3.);
 diffuseColor.rgb=(base+fres*reflection*(.62+.56*strip))*grain*light.r;
`
const stone=0xe8e4d8,cream=0xfbf9ef,shadow=0xc4bfaf,white=0xffffff,
  brass=0x95794a,trim=0x677179,coal=0x232a2c,iron=0x465054,blue=0x1c4961,turquoise=0x467383
function pavement(k,q,m){
 const a=batch(k,m),t={r:q.l,g:q.t,b:q.id}
 const emit=(x,z)=>a.point(x,0,z,0,1,0,t,1,q.r,q.b)
 const l=emit(q.l,q.t),r=emit(q.r,q.t),R=emit(q.r,q.b),L=emit(q.l,q.b)
 a.tri(l,L,R);a.tri(l,R,r);a.done()
}
function building(k,m,i){
 const q=rooms[i],low=q.low,dark=i===4
 const a=batch(k,low?m.low:m.solid),lit=batch(k,low?m.lowLight:m.glow),art=batch(k,low?m.lowLabel:m.label)
 const {box,bar,group,quad}=a
 const {x,z,w,d,h}=q
 if(low){
   quad(0xd1ccbb,[q.l,.009,q.t],[q.l,.009,q.b],[q.r,.009,q.b],[q.r,.009,q.t])
   const n=i===16?7:i===17?4:0
   for(let j=0;j<n;j++){
     const b=(j+.5)/n-.5
     box(i===16?x+w*b:x,.0138,i===16?z:z+d*b,i===16?.041:w-.069,.008,i===16?d-.12:.039,0x988574)
   }
 }else pavement(k,q,m.floor)
 quad(dark?0x222830:stone,[q.l,h,q.t],[q.r,h,q.t],[q.r,h,q.b],[q.l,h,q.b])
 const wallColor=dark?0x2d3746:low?0xd2bc97:stone
 for(const [side,l,r,b,at] of q.segments){
   const onX=side%2!==0,mid=(l+r)/2,L=r-l,ry=-side*PI/2
   group(onX?at:mid,0,onX?mid:at,ry,()=>{
     // Inward faces only. Two adjacent halls share one partition line
     // with opposite normals and independent paint and top trim.
     quad(wallColor,[-L/2,b,0],[L/2,b,0],[L/2,h,0],[-L/2,h,0])
     if(!b&&L>.03){
       box(0,.135,.031,L-.014,.27,.064,dark?coal:low?0x735b41:0x666d6d)
       box(0,.284,.039,L-.011,.033,.079,dark?iron:low?brass:shadow)
       if(low&&i!==18){
         box(0,1.073,.057,L-.018,.114,.113,brass)
         const n=ceil(L/1.061)
         for(let j=0;j<n;j++)box(-L/2+(j+.5)*L/n,.671,.012,L/n-.082,.613,.028,0xc7a885)
       }
     }
     if(i<6&&!dark&&h-b>.311){
       box(0,h-.177,.069,L,.191,.142,shadow)
       box(0,h-.063,.142,L,.109,.278,cream)
     }
   })
 }
 for(let j=0;j<4;j++){
   const e=q.edges[j]
   if(!e)continue
   const [l,r,y,tag]=e,L=r-l,o=(l+r)/2,jx=[o,q.r,o,q.l][j],jz=[q.t,o,q.b,o][j],ry=-j*PI/2
   if(h-y>.03){
     group(jx,0,jz,ry,()=>{
       if(L<=(j%2?d:w)-.27)for(const s of sides){
         box(s*(L*.5+.087),y*.5,.063,.169,y,.123,low?brass:shadow)
         box(s*(L*.5+.157),y*.5,.108,.029,y,.052,low?0xcdaf76:cream)
       }
       box(0,y+.066,.068,min(j%2?d:w,L+.35),.131,.125,low?brass:shadow)
     })
   }
   if(tag<0)continue
   const fit=h-y>.68,th=tag===4&&i===7?.818:fit?.606:.416
   const level=fit?min(h-.35,y+.129+th/2):min(h-.362,2.982)
   const sw=min(tag===4&&i===7?4.91:3.31,L-.212)
   group(jx,level,jz,ry,()=>{
     box(0,0,.087,sw+.057,th+.048,.148,blue)
     if(!fit)for(let s of sides)box(s*sw*.384,(h-level)*.5,.092,.025,h-level,.028,iron)
   })
   art.group(jx,level,jz,ry,()=>art.panel(tag,0,0,.168,sw,th))
 }
 if(i===0||i===1||i===2||i===3||i===5){
   const long=i===0||i===3,n=[6,6,3,7,4,6][i],W=long?w:d,D=long?d:w
   group(x,0,z,long?0:PI/2,()=>{
     for(const s of sides)box(s*.204*W,h-.134,0,.264,.257,D-.035,cream)
     for(let j=1;j<n;j++){
       const v=-D/2+D*j/n
       box(0,h-.148,v,W-.012,.296,.362,cream)
       box(0,h-.294,v,W-.026,.051,.398,shadow)
       for(const s of sides){
         box(s*(W/2-.114),h*.5,v,.234,h-.004,.546,stone)
         box(s*(W/2-.247),h-.608,v,.251,.513,.667,cream)
         box(s*(W/2-.415),h-.46,v,.311,.109,.72,shadow)
         box(s*(W/2-.451),h-.365,v,.417,.094,.807,cream)
         for(const x of [.12,.328]){
           const u=W*s*x
           box(u,h-.429,v,.208,.226,.189,0x999784,0,-.238,s*.233)
         }
       }
     }
   })
   lit.group(x,0,z,long?0:PI/2,()=>{
     for(let j=1;j<n;j++)for(const s of sides)for(const t of [.12,.328])lit.box(s*W*t,h-.557,-D/2+D*j/n+.031,.167,.026,.139,0xffeed5,0,-.238,s*.233)
   })
 }else if(i===4){
   for(let j=1;j<9;j++){
     const v=q.t+j*d/9
     box(x,h-.164,v,w,.341,.247,0x2f353c)
     box(x,h-.371,v,w-.113,.076,.142,0x171d22)
     for(let s of sides)for(const u of [1.216,6.116]){
       box(x+s*u,h-.512,v,.152,.239,.187,coal,0,.16,s*.351)
       lit.box(x+s*u,h-.636,v-.025,.156,.016,.166,0xffd89c,0,.16,s*.351)
     }
   }
 }else if(i!==18){
   const long=d>w,n=ceil(max(w,d)/3.833)
   for(let j=0;j<n;j++){
     const a=(j+.5)/n-.5,X=long?x:x+a*w,Z=long?z+a*d:z
     box(X,h-.059,Z,.838,.117,.794,low?brass:shadow)
     lit.box(X,h-.126,Z,.764,.026,.738,0xfff9e6)
   }
 }
 for(const [X,Z,ry,id] of windows)if(id===i){
   const arch=i===5,height=arch?2.095:2.651,Y=h-.626-height*.5-(arch?.543:0),width=2.622
   group(X,Y,Z,ry,()=>{
     box(0,0,.061,width+.266,height+.252,.129,shadow)
     box(0,0,.139,width+.062,height+.064,.064,0x515760)
     for(let j=-1;j<=1;j++)box(j*width/4,0,.191,j===0?.068:.039,height,.089,0x454e58)
     for(const t of [-.207,.207])box(0,height*t,.195,width,.049,.093,0x4e5861)
     box(0,-height*.5-.092,.183,width+.367,.123,.371,cream)
     if(arch){
       for(let j=0;j<12;j++){
         const v=j*PI/12,t=(j+1)*PI/12
         bar([width*.49*cos(v),height*.5+.637*sin(v),.111],[width*.49*cos(t),height*.5+.637*sin(t),.111],.127,shadow)
         if(j%3===0)bar([0,height*.5,.161],[width*.49*cos(v),height*.5+.637*sin(v),.161],.049,iron)
       }
     }
   })
   lit.group(X,Y,Z,ry,()=>{
     lit.box(0,0,.172,width,height,.015,0xd8f2ff)
     if(arch)for(let j=0;j<12;j++){
       const point=a=>[width*.49*cos(a),height*.5+.637*sin(a),.108]
       lit.quad(0xd8f2ff,[0,height*.5,.108],point(j*PI/12),point((j+1)*PI/12))
     }
   })
 }
 for(const [X,Z,id] of pendants)if(id===i){
   const Y=h-1.342
   a.turn(X,Y,Z,[[.364,.024],[1.244,.021],[1.266,.164],[1.339,.168]],coal,7)
   lit.turn(X,Y,Z,[[0,.073],[.061,.212],[.151,.333],[.265,.409],[.366,.43]],0xfff6e5,13)
   a.turn(X,Y,Z,[[-.059,.046],[.019,.117]],iron,8)
   a.turn(X,Y,Z,[[.345,.452],[.388,.457]],iron,13,false)
   for(let j=0;j<6;j++){
     const a=j*TAU/6,u=cos(a),v=sin(a)
     bar([X+.417*u,Y+.355,Z+.417*v],[X+.028*u,Y+1.204,Z+.028*v],.016,iron)
     bar([X+.429*u,Y+.354,Z+.429*v],[X+.326*u,Y+.13,Z+.326*v],.0128,iron)
     bar([X+.326*u,Y+.13,Z+.326*v],[X+.059*u,Y-.01,Z+.059*v],.0128,iron)
   }
 }
 a.done();art.done();lit.done()
}

function eastLobby(k,m,low){
 const a=batch(k,low?m.low:m.solid),b=batch(k,low?m.lowLight:m.glow),c=batch(k,low?m.lowLabel:m.label)
 const {box,bar,group}=a
 const tag=low?8:46
 const z=62.1
 for(const x of [31.614,liftX]){
   box(x,1.337,z+.089,2.416,2.673,.177,0x535961)
   box(x,1.252,z+.182,2.063,2.504,.019,coal)
   for(const s of sides){
     box(x+s*.508,1.216,z+.20,.996,2.436,.032,0x879190)
     box(x+s*1.112,1.295,z+.136,.166,2.597,.233,0xb0b1a2)
     box(x+s*.932,1.216,z+.224,.048,2.427,.019,0x565f5d)
   }
   box(x,2.533,z+.194,2.25,.162,.129,0xa4a6a3)
   box(x,2.526,z+.262,.353,.121,.035,iron)
   const d=low&&(x===liftX||!window.AmnhOcean)?1:-1
   b.quad(x===liftX?0xa8fbbf:0xb0a17c,[x-.055,2.526-.036*d,z+.287],[x+.055,2.526-.036*d,z+.287],[x,2.526+.036*d,z+.287])
   if(!low)b.quad(0xb8ffbf,[x+.055,2.562,z+.288],[x-.055,2.562,z+.288],[x,2.49,z+.288])
   box(x,2.998,z+.091,2.243,.509,.097,coal)
   if(!low||x===liftX||!window.AmnhOcean)c.panel(tag,x,2.998,z+.148,2.198,.466)
   box(x,.021,z+.284,2.155,.041,.164,0xa5a090)
 }
 box(33.294,1.244,z+.068,.24,.463,.153,0x5e6262)
 b.box(33.294,1.262,z+.148,.104,.104,.041,0xffdf97)
 box(27.463,1.74,z+.111,3.681,2.32,.178,trim)
 c.panel(48,27.463,1.74,z+.219,3.61,2.258)
 const benches=low?[[30.375,67.387,3.522,PI],[24.594,65.039,3.765,PI/2]]:[[2.79,67.378,5.16,PI],[13.733,67.378,5.145,PI],[30.33,67.379,5.42,PI]]
 for(const [x,z,w,ry] of benches){
   group(x,0,z,ry,()=>{
     for(const s of sides)for(const f of [.198,.411]){
       box(w*f*s,.222,0,.114,.445,.482,iron)
       box(w*f*s,.627,-.236,.068,.593,.081,iron,0,-.159)
     }
     for(let j=0;j<5;j++)box(0,.461,-.219+.119*j,w,.062,.101,0x945d33)
     for(let j=0;j<3;j++)box(0,.622+.114*j,-.251-.014*j,w,.095,.061,0xa46938,0,-.159)
   })
 }
 if(low){
   group(door,0,75.79,0,()=>{
     for(const s of sides){
       box(s*1.11,1.52,.048,.111,3.04,.124,brass)
       box(s*1.162,1.49,.125,.049,2.971,.043,0xc9a06b)
     }
     box(0,2.889,.056,2.208,.354,.129,brass)
     box(0,.024,.033,2.234,.047,.246,brass)
   })
   c.panel(47,door,2.883,75.93,2.124,.297)
   b.box(door,2.707,75.813,1.985,.014,.157,0xffe7c1)
   box(27.172,1.855,71.35,.143,1.47,2.36,0x5d4731)
   c.panel(48,27.091,1.855,71.35,2.269,1.38,-PI/2)
   box(24.262,2.29,71.182,.098,.64,2.645,blue)
   c.panel(8,24.32,2.29,71.182,2.601,.589,PI/2)
 }else{
   c.panel(1,-4.34,2.205,62.198,3.277,.688)
   c.panel(0,14.92,2.063,62.192,3.427,.724)
   c.panel(6,11.372,2.21,67.758,2.994,.722,PI)
   c.panel(6,26.635,2.22,67.739,2.943,.708,PI)
   box(-4.34,1.693,85.271,3.754,2.33,.142,trim)
   c.panel(48,-4.34,1.693,85.189,3.689,2.263,PI)
   box(-58.191,1.648,19.848,.694,3.288,4.839,shadow)
   c.panel(48,-58.549,1.661,19.848,4.52,2.698,-PI/2)
   box(-28.56,2.36,73.608,10.628,4.716,.373,0xf4f1e8)
   c.panel(50,-28.56,2.292,73.806,7.545,4.359)
   box(6.82,.281,12.938,6.928,.56,.604,iron)
   for(let i=0;i<3;i++){
     const X=4.515+2.331*i
     box(X,1.653,12.755,2.198,2.188,.153,shadow)
     c.panel([12,14,15][i],X,2.382,12.842,2.12,.47)
     for(let j=0;j<5;j++){
       const x=X-.385+j*.27
       a.turn(x,.626,12.92,[[0,.132],[.139,.158],[.463,.065],[.917,.126],[1.218,.045]],0x866449,7)
     }
   }
 }
 a.done();b.done();c.done()
}
function furniture(k,m,id,rows,showcase){
 const a=batch(k,m.hall[id]),g=batch(k,m.glass),label=batch(k,m.label),l=batch(k,m.glow)
 const {box,bar,group}=a
 const caseGlass=0xb5d7d2
 for(let r of rows){
   const [x,z,w,d,code]=r,long=d>w
   const top=showcase?r[5]:r[6],kind=showcase?3:r[5],high=showcase?r[6]:kind===0?1.246:kind===1?1.047:.819
   const q=rooms[id],wall=abs(x-q.x)>q.w/2-1.482||abs(z-q.z)>q.d/2-1.482
   const P=long?d:w,Q=long?w:d,ry=long?PI/2:0
   const num=ceil(P/2.43)
   if(kind===2){
     a.turn(x,0,z,[[.012,.478*w,.479*d],[.107,.498*w,.5*d],[.167,.497*w,.499*d]],0xdacfbb,38)
     for(let j=0;j<20;j++){
       const p=j*TAU/20
       const v=angle=>[x+.498*w*cos(angle),high,z+.498*d*sin(angle)]
       const [X,Y,Z]=v(p)
       bar([X,0,Z],[X,Y,Z],.021,trim)
       bar([X,Y,Z],v(p+TAU/20),.027,trim)
     }
     continue
   }
   group(x,0,z,ry,()=>{
     box(0,.107,0,P-.147,.204,Q-.138,coal)
     box(0,top/2+.067,0,P-.068,top-.139,Q-.069,kind===1?0x333638:0xc1c5bc)
     box(0,top-.044,0,P,.088,Q,kind===1?0xe3d8bc:0xeee6d7)
     for(const s of sides){
       const f=s*(Q/2-.023)
       box(0,top-.061,f,P,.136,.047,iron)
       box(0,high,f,P,.026,.028,trim)
       for(let j=0;j<=num;j++){
         const X=(P-.049)*(j/num-.5)
         box(X,(top+high)*.5,f,.03,high-top,.031,trim)
         if(!showcase)box(X,high-.145,f,.091,.123,.054,0x62696b)
       }
       box((P/2-.024)*s,high,0,.032,.025,Q-.088,trim)
       if(!showcase&&kind===0)box(0,high-.294,s*(Q/2-.055),P-.089,.027,.036,iron)
       if(wall){
         const interior=long?s===-Math.sign(x-q.x):s===-Math.sign(z-q.z)
         if(!interior)box(0,(top+high)*.5,f,P-.068,high-top-.03,.034,0xecece1)
       }
     }
   })
   g.group(x,0,z,ry,()=>{
     if(kind!==1)for(let sign of sides){
       const h=high-.012,y=top+.007,X=sign*(P/2-.026),Z=sign*(Q/2-.023)
       g.quad(caseGlass,[-X,y,Z],[X,y,Z],[X,h,Z],[-X,h,Z])
       g.quad(caseGlass,[X,y,Z],[X,y,-Z],[X,h,-Z],[X,h,Z])
     }
     if(showcase)g.quad(caseGlass,[-P/2,high,-Q/2],[-P/2,high,Q/2],[P/2,high,Q/2],[P/2,high,-Q/2])
   })
   if(showcase)l.group(x,0,z,ry,()=>{
     l.box(0,high-.101,0,P-.231,.024,.064,0xfff9e1)
   })
   for(let sign of sides){
     const A=ry+(sign===-1?PI:0)
     if(wall&&(long?sign===Math.sign(x-q.x):sign===Math.sign(z-q.z)))continue
     const Y=showcase?.948:.916,U=x+sin(A)*(Q*.5+.062),V=z+cos(A)*(Q*.5+.062)
     group(U,0,V,A,()=>{
       for(const s of sides)bar([.306*s,top-.06,-.068],[s*.306,Y-.073,.022],.025,trim)
       box(0,Y,0,1.042,.387,.042,iron,0,-.848)
     })
     label.panel(code,U+sin(A)*.022,Y+.021,V+cos(A)*.022,.993,.346,A,-.848)
   }
 }
 a.done();g.done();label.done();l.done()
}

// The Milstein frieze is a new landscape study, with small herds along
// the horizon. Draw the comparison plates at the scale of their cases.
function illustration(k){
 const rng=k.rng(78904),N=1024
 const map=k.tex(N,N,c=>{
   const poly=(p,fill,line=0)=>{
     c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])
     if(line){c.lineWidth=line;c.strokeStyle=fill;c.stroke()}else{c.fillStyle=fill;c.fill()}
   }
   const oval=(x,y,w,h,color,angle=0)=>{
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill()
   }
   function mammoth(x,y,w,dir,col){
     c.save();c.translate(x,y);c.scale(dir*w,w)
     for(let j=0;j<4;j++){
       const x=(j%2?1:-1)*(j<2?9:13)
       poly([[x-2,-15],[x+2,-15],[x+2,1],[x-2,0]],col)
     }
     oval(0,-19,15,10,col,-.13)
     oval(11,-21,7,8,col)
     poly([[16,-22],[18,-15],[19,-4],[22,-6]],col,2.41)
     poly([[15,-16],[22,-13],[24,-18]],'#c8b78c',1.18)
     c.restore()
   }
   for(let i=0;i<2;i++){
     c.save();c.translate(0,i*128);c.beginPath();c.rect(0,0,N,128);c.clip()
     const sky=c.createLinearGradient(0,0,0,128)
     sky.addColorStop(0,i?'#79abc6':'#a9bec8');sky.addColorStop(.54,'#e1e0c2');sky.addColorStop(1,i?'#bfa378':'#ceb893')
     c.fillStyle=sky;c.fillRect(0,0,N,128)
     for(let j=0;j<32;j++)oval(N*rng(),8+rng()*39,30+rng()*59,1+rng()*5,'#fff6d741',.03)
     for(let j=0;j<4;j++){
       const p=[[-20,128]]
       for(let x=-20;x<=N+16;x+=13)p.push([x,44+j*14+8*sin(.0135*x+i*2.38+j)+6*sin(.031*x+j+1.39*i)+rng()*5])
       p.push([N+16,128]);poly(p,['#899da8','#94a5a3','#8b976f','#b6ac71'][j])
     }
     for(let j=0;j<92;j++){
       const x=N*rng(),y=84+13*rng(),h=2+19*rng()
       poly([[x-h*.41,y],[x,y-h],[x+h*.36,y]],j%3?'#4d624a9c':'#5963506e')
     }
     for(let j=0;j<17;j++)mammoth(47+rng()*942,95+rng()*19,.319+rng()*.49,i?1:-1,j%2?'#725844':'#574534')
     for(let j=0;j<237;j++){
       const x=N*rng(),y=102+rng()*24
       poly([[x,y],[x-1+12*rng(),y-rng()*6]],j%3?'#5a593252':'#d8b37aaf',1.3)
     }
     c.restore()
   }
   for(let i=0;i<12;i++){
     c.save();c.translate(i%4*256,256+floor(i/4)*256)
     c.beginPath();c.rect(0,0,256,256);c.clip()
     c.fillStyle=['#b7ccbc','#d2cfb6','#c6cdd0','#c6bea6','#a1b1ad','#c2c7b1'][i%6];c.fillRect(0,0,256,256)
     c.fillStyle='#38443e';c.fillRect(12,12,3,36);c.font='bold 22px Arial';c.fillText(labels[i+34][0],22,26,221)
     c.font='italic 15px Georgia';c.fillText(labels[i+34][1],22,45,218)
     const ink='#514b3e'
     if(i%3===0){
       for(let t=0;t<2;t++){
         c.save();c.translate(128,96+t*84);c.scale(t?.86:1,t?.86:1)
         const points=[[-86,14],[-91,-3],[-73,-22],[-62,-27],[-28,-16],[6,-22],[54,-6],[78,-6],[96,4],[93,14],[69,10],[12,15],[-26,11],[-60,15]]
         poly(points,ink,3.76)
         for(let j=0;j<13;j++){
           const x=-65+j*11.347
           poly([[x,13],[x+.71,19+rng()*6],[x+6,12]],ink,1.64)
         }
         for(let j=0;j<3;j++){
           const x=-62+j*38
           oval(x,-2,16-j,11-j*2,'#64553f',-.11);oval(x+2,-1,12-j,8-j*2,'#c6c8a9',-.11)
         }
         poly([[-91,7],[-75,29],[-48,31],[83,29],[93,21]],ink,3)
         c.restore()
       }
     }else if(i%3===1){
       for(let j=0;j<9;j++){
         const x=41+j*21,y=88+13*sin(j*.73)
         poly([[x-8,y],[x+1,y-8],[x+11,y],[x+6,y+17],[x+1,171],[x+9,188+j],[x-7,186+j],[x-1,171],[x-3,y+8],[x-8,y]],ink,1.79)
       }
       for(let j=0;j<6;j++)poly([[28,93+j*15],[232,96+j*15]],'#4c573767',.571)
     }else{
       for(let j=0;j<29;j++){
         const x=22+j*7.31,y=112+13*sin(j*.283),h=22+30*sin(j*.11)
         poly([[x-4,y],[x+3,y-5],[x+6,y+2],[x+2,y+5],[x-4,y]],ink,1.73)
         poly([[x,y],[x-3,y-h*.582]],ink,2.41)
         poly([[x,y],[x-8,y+16],[x-6,y+.792*h],[x+1,y+h]],ink,1.68)
       }
     }
     c.fillStyle='#52625e';c.fillRect(15,218,222,1.22);c.font='11px Arial';c.fillText('AMERICAN MUSEUM OF NATURAL HISTORY',15,238,222)
     c.restore()
   }
 })
 const m=new k.T.MeshBasicMaterial({map,fog:false,color:0xdcd9d5})
 m.userData.noShadow=true;m.userData.fossilLayer=1;m.name='AMNH • interpretive artwork'
 return m
}
function murals(k,m){
 const a=batch(k,m.diagrams),stone=batch(k,m.solid)
 function picture(x,y,z,w,h,ry,idx){
   const [u,v,U,V]=idx<0?[.004,1-(-idx*128-2)/1024,.996,1-((-idx-1)*128+2)/1024]:
    [idx%4*.25+.003,1-(floor(idx/4)+2)*.25+.003,idx%4*.25+.247,1-(floor(idx/4)+1)*.25-.003]
   a.group(x,y,z,ry,()=>a.quad(white,[-w*.5,-h*.5,0,u,v],[w*.5,-h*.5,0,U,v],[w*.5,h*.5,0,U,V],[-w*.5,h*.5,0,u,V]))
 }
 for(const s of sides){
   const x=-66.8295+s*9.194,ry=-s*PI/2
   for(let j=0;j<3;j++){
     const z=31.922+j*14.437
     picture(x,4.267,z,14.446,1.822,ry,-1-((j+(s===1))%2))
   }
   for(let y of [3.323,5.214])stone.box(x, y,46.392,.127,.073,43.212,0xb1a47b)
 }
 for(const [x,z,w,d,code,y,h,id] of cases){
   if(code<34||code>45)continue
   const q=rooms[id],long=d>w,wall=abs(x-q.x)>q.w/2-1.482||abs(z-q.z)>q.d/2-1.482
   if(!wall)continue
   const s=long?Math.sign(x-q.x):Math.sign(z-q.z),ry=long?-s*PI/2:s===1?PI:0
   const port=long?w:d,W=long?d:w,t=((floor(x+z)+code)%2===0?1:-1)*W*.307
   const level=h-.747
   const X=long?x+s*(port/2-.066):x+t,Z=long?z+t:z+s*(port/2-.066)
   picture(X,level,Z,1.318,1.315,ry,code-34)
 }
 for(const [x,z,ry,i] of [[-75.981,19.752,PI/2,2],[-60.214,73.521,0,8],[-71.828,73.521,0,6],
   [-6.168,6.377,PI/2,11],[-1.019,6.624,-PI/2,0],[14.912,12.731,0,3],
   [-1.937,74.47,-PI/2,4],[-6.691,71.727,PI/2,5]]){
   stone.box(x,1.754,z,2.187,2.187,.083,0x655747,ry)
   picture(x+.049*sin(ry),1.754,z+.049*cos(ry),2.111,2.111,ry,i)
 }
 a.done();stone.done()
}

function build(k){
 let m
 const stages=(...fn)=>k.phases?k.phases(...fn):fn.forEach(f=>f())
 k.group(0,D,0,0,()=>stages(
   function gallerySurfaces(){
     if(k.shared.fossils){m=k.shared.fossils;return}
     const {map,jobs}=contactAtlas(k)
     let atlas
     stages(...jobs,function lettering(){atlas=signs(k)},function roomLighting(){m=finishes(k,map,atlas)})
   },
   function liftLobby(){
     k.group(0,F-D,0,0,()=>{
       for(let id=16;id<19;id++)building(k,m,id)
       eastLobby(k,m,true)
     })
   },
   ...rooms.slice(0,16).map(q=>function galleryFabric(){building(k,m,q.id)}),
   function wayfinding(){eastLobby(k,m,false)},
   function displayPlates(){m.diagrams??=illustration(k)},
   function exhibitPanels(){murals(k,m)},
   ...rooms.slice(0,6).flatMap(({id})=>[
     function islandDisplays(){furniture(k,m,id,plinths.filter(q=>q[8]===id),false)},
     function casesByWall(){furniture(k,m,id,cases.filter(q=>q[7]===id),true)}
   ]),
   function fossils(){window.AmnhSkeletons?.build(k,m,batch,rooms,plinths,cases)}
 ))
}
function title(x,z){
 const id=floorAt(x,z,true)?.id
 if(id===4)return 'Wallach Orientation Center'
 if(id===3)return 'Milstein Hall of Advanced Mammals'
 if(id===6)return 'Fourth Floor • East elevators'
 if(id===7)return 'Fourth Floor • West lobby'
 if(id<6)return 'Hall of '+labels[id][0]
 return 'Fossil Halls'
}
const routes=[
 [[26.39,64.976],[20.1,64.976],[20.1,14.905],[-3.6,14.905],[-3.6,-2.78],[-46.91,-2.78]],
 [[20.1,56.982],[14.026,56.982],[13.893,23.165],[26.373,23.165],[26.373,57.741],[21.512,57.741]],
 [[15.763,64.976],[-4.34,64.976],[-4.34,83.08],[-66.83,83.08],[-66.83,54.097]],
 [[-9.282,83.082],[-9.282,90.01],[-46.923,90.01],[-46.923,76.322],[-10.28,76.322],[-10.28,81.36]],
 [[-58.774,83.07],[-58.774,92.188],[-77.252,92.188],[-77.252,83.077],[-66.825,83.077]],
 [[-66.83,52.435],[-66.83,13.728],[-63.172,10.4],[-63.172,-2.78],[-46.31,-2.78]],
 [[-66.83,29.228],[-73.788,29.228],[-73.788,64.202],[-60.114,64.202],[-60.114,29.228],[-66.83,29.228]],
 [[-66.83,11.831],[-72.797,9.835],[-73.021,-11.17],[-63.172,-11.17],[-63.172,-3.71]],
 [[-49.218,-2.78],[-49.218,-9.835],[-8.457,-9.835],[-8.457,4.183],[-49.218,4.183],[-49.218,-2.78]]
]
window.AmnhFossils={build,walk,block,owns,lifts,prepareView,title,routes}
})()
