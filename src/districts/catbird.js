// Catbird and the Carl Schurz play yards. The two sides were renovated
// at different dates. The 2020 section continues to the splash apron.
// Construction coordinates sit 15 m west and 254 m south of Gracie.
// See research/catbird.md for the source survey and estimated features.
;(()=>{
'use strict'
const {sin,cos,sqrt,hypot,min,max,round,ceil,floor,abs,atan2,PI}=Math
const X=955.33005833927,Z=-7386.91435667439,A=.062746573139162,C=cos(A),S=sin(A)
const world=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
const tau=2*PI,half=.5*PI,sides=[-1,1],ink=0x252726,iron=0x303633,post=0x812225,red=0xa3312e
const green=0x629044,leaf=0x709d50,forest=0x22503b,stem=0x366348,steel=0xb8bbb7,rubber=0x333434
const stone=0xb8ae9b,light=0xdccfb9,wood=0x746448
let relief=()=>0,ctx
function grade(x,z){return relief(X+x*C+z*S,Z-x*S+z*C)}
const coversPlay=(x,z)=>abs(x-956.19)<.06&&abs(z+7381.27)<.06||abs(x-955.3)<.06&&abs(z+7396.14)<.06
const coversSpray=(x,z)=>abs(x-957.83)<.06&&abs(z+7356.73)<.06
const box=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const oval=(x,z,w,d,n=16)=>Array.from({length:n},(_,i)=>[x+w*cos(tau*i/n),z+d*sin(tau*i/n)])
const pill=(x,z,w,d,n=8)=>{
 const r=w/2,t=(d-w)/2,p=[]
 for(let s of sides)for(let j=0;j<=n;j++)p.push([x+s*r*cos(PI*j/n),z+s*(t+r*sin(PI*j/n))])
 return p
}
// Short apron links span the planted verge between mapped paths and
// the public gates. Their curved approach walks keep existing stems.
const gates=[[-28.11,-17.81,-19.66,2.46],[17.88,29.45,-18.91,2.18],[-28.44,-21.97,45.44,2.31],[22.71,29.28,45.48,2.04]]
function walk(x,z){
 for(let i=0;i<gates.length;i++){
   const [a,b,c,w]=gates[i]
   if(x>=a&&x<=b&&abs(z-c)<w*.5)return grade(x,z)+.023
 }
 return null
}
const paths=[
  [[-27.35,-19.64],[-20.78,-19.66],[-17.56,-19.47],[-15.42,-17.64],[-12.04,-16.41],[-8.8,-15.59],[-4.75,-15.56],[3.77,-15.53],[7.39,-14.8],[12.64,-15.44],[16.41,-17.53],[18.22,-18.91],[21.37,-18.91],[28.97,-18.91]],
  [[-10.63,-15.8],[-10.7,-9.13],[-10.69,-1.52],[-10.78,5.13],[-10.46,20.15],[-10.37,31.3],[-10.02,37.89],[-9.84,41.08],[-11.11,43.73],[-14.48,45.1],[-21.91,45.5],[-29.13,45.44]],
  [[8.19,-15.46],[10.03,-12.78],[9.87,-8.65],[8.99,-3.05],[8.65,1],[9.02,6.14],[9.08,14.25],[8.95,21.61],[8.82,31.69],[8.71,40.91],[10.43,43.27],[13.83,45.62],[22.82,45.48],[29.62,45.48]],
  [[-10.7,.65],[-5.46,.81],[.24,.74],[4.98,.76],[8.82,.93]]
]
const routes=paths.map(row=>{
 const pts=[]
 for(let i=1;i<row.length;i++){
   const [x,z]=row[i-1],[u,v]=row[i],n=ceil(hypot(u-x,v-z)/2.26)
   for(let j=0;j<n;j++)pts.push(world(x+(u-x)*j/n,z+(v-z)*j/n))
 }
 pts.push(world(...row.at(-1)));return pts
})
// The arc and square lower yard follow the Parks outline. Four entries
// and the openings either side of the spray apron remain walkable.
const arc=[[-18.11,-22.67],[-18.3,-26.56],[-17.72,-29.16],[-16.76,-31.66],[-15.47,-33.99],[-13.86,-36.13],[-11.98,-38.02],[-9.85,-39.64],[-7.52,-40.94],[-5.03,-41.91],[-1.2,-42.59],[2.7,-42.56],[6.52,-41.82],[10.13,-40.39],[11.85,-39.35],[13.4,-38.08],[14.77,-36.61],[15.93,-34.96],[16.85,-33.18],[17.52,-31.29],[17.92,-29.32],[18.06,-27.32],[18.01,-21.89]]
const sideL=[[-18.01,-16.98],[-17.84,-13.5],[-21.69,-13.41],[-21.91,2.32],[-21.88,21.63],[-22.08,43.3]]
const sideR=[[22.88,43.39],[22.84,18.22],[22.81,2.95],[23.14,-12.66],[18.01,-12.75],[18.02,-16.71]]
const apron=[[-4.36,17.69],[3.42,17.69],[3.42,18.73],[5.64,18.73],[6.41,19.52],[6.41,40.69],[-6.01,40.69],[-6.01,19.27],[-5.16,18.67],[-4.36,18.67]]
const perimeter=[...arc,[18.02,-16.71],...sideR.slice(0,-1).reverse(),[22.94,53.74],[-22.23,53.89],...sideL.slice().reverse()]
const fences=[
 [1,arc],[1,sideL],[1,sideR],
 [1,[[-22.11,47.47],[-22.21,53.82],[-13.66,53.88]]],
 [1,[[22.94,48.01],[22.94,53.74],[13.63,53.81]]],
 [0,[[-6.22,21.2],[-6.22,18.18],[-3.4,18.18]]],
 [0,[[4.55,18.18],[6.53,18.18],[6.53,21.11]]],
 [0,[[-6.22,23.9],[-6.22,40.72],[-1.43,40.72]]],
 [0,[[6.53,23.72],[6.53,40.72],[1.68,40.72]]]
]
const islands=[[-15.06,-27.6,2.62,6.01],[-14.03,-1.87,2.71,7.07],[-14.07,26.98,4.15,12.77],[-19.33,31.54,4.55,21.15],[15.38,31.18,4.11,21.52],[20.73,34.29,3.94,15.87]]
for(const row of islands.slice(2)){
 const ring=pill(...row,6)
 fences.push([2,ring.concat([ring[0]])])
}
// Back on local -Z. Each longer seat is a pair of slatted settees.
const benches=[
 [-11.08,-34.57,.793],[-7.69,-36.72,.624],[-3.4,-37.87,.235],[.08,-36.65,0],
 [3.48,-35.96,-.4],[7.18,-32.91,-.66],[9.7,-26.39,-half],
 [-15.59,-23.69,half],[-10.47,-21.01,PI],[-7.25,-21.01,PI],[1.13,-21.21,PI],[4.27,-21.21,PI],
 [-2.11,-14.15,PI],[1.08,-14.15,PI],[-16.54,1.28,0],[16.93,1.16,0],
 [-12.35,8.18,half],[-12.47,11.58,half],[-12.45,14.69,half],[12.54,6.01,-half],
 [-5.34,16.56,PI],[4.66,16.56,PI],[-11.83,22.87,half],[-11.84,26.21,half],
 [11.24,24.19,-half],[11.34,31.41,-half],[11.55,36.73,-half],[-12.26,34.73,half],
 [-4.62,41.91,PI],[.13,41.91,PI],[4.87,41.91,PI],[17.59,42.72,0],[-14.52,42.72,0]
]
const cans=[[-16.54,-21.98],[13.94,-18.16],[-12.08,-12.79],[13.19,-.33],[-12.49,16.83],[12.27,23.06],[7.21,41.11],[-7.36,42.05]]
const lamps=[[-15.7,-32.38],[.21,-39.66],[14.93,-27.83],[-16.77,-16.44],[14.26,-14.73],
 [-15.08,2.21],[14.82,2.19],[-11.89,19.55],[11.7,18.61],[-11.99,29.44],[12.47,29.67],[-11.92,42.63],[11.63,42.71]]
const games=[[20.99,-9.14],[20.92,-5.71],[20.89,-2.5]]
const swingSets=[[-.18,-6.76,3,1],[.05,8.3,3,0]]
const northPosts=[[-.06,-32.62,2.18],[-5.12,-27.59,1.73],[5.07,-27.62,1.79]]
const blocks=[]
function stop(x,z,u,v,r=.092){
 const dx=u-x,dz=v-z
 blocks.push({x,z,dx,dz,r:r*r,a:min(x,u)-r,b:min(z,v)-r,c:max(x,u)+r,d:max(z,v)+r,l:1/(dx*dx+dz*dz||1)})
}
function dot(x,z,r){stop(x,z,x,z,r)}
for(const [,pts] of fences)for(let j=1;j<pts.length;j++)stop(...pts[j-1],...pts[j])
for(const [x,z,a] of benches)stop(x-cos(a)*1.16,z+sin(a)*1.16,x+cos(a)*1.16,z-sin(a)*1.16,.27)
for(const [x,z] of cans)dot(x,z,.287)
for(const [x,z] of lamps)dot(x,z,.148)
for(const [x,z] of games)stop(x-.88,z,x+.88,z,.45)
for(const [x,z,n] of swingSets){
 for(let j=0;j<=n;j++){
   const u=x+(j-n/2)*4.29
   stop(u,z-1.31,u,z+1.31,.087)
 }
 for(let j=0;j<2*n;j++)dot(x+(j-n+.5)*2.145,z,.244)
}
for(const [x,z] of northPosts)stop(x-.35,z,x+.35,z,.753)
for(const s of sides){
 stop(s*.44,-32.31,s*4.93,-27.71,.674)
 stop(s*18.47,8.01,s*18.47,16.67,.807)
 stop(s*18.56,8.56,s*17.81,5.27,.42)
 stop(s*18.47,16.43,s*18.47,18.94,.542)
 dot(s*20.501,12.72,.097)
 dot(s*20.501,15.64,.097)
}
stop(-6.12,-27.59,-7.31,-27.51,.438)
stop(-7.31,-27.51,-8.28,-26.51,.511)
stop(-8.28,-26.51,-7.78,-25.39,.471)
stop(-7.78,-25.39,-6.57,-25.26,.452)
stop(4.367,-26.89,1.255,-24.07,.438)
stop(6.12,-27.62,7.081,-27.62,.479)
stop(-.17,-31.43,-.17,-29.59,.54)
for(let s of sides)dot(-5.12+.502*s,-23.26,.095)
function block(x,z){
 if(x< -22.83||x>23.89||z< -43.11||z>54.21)return false
 for(const s of blocks){
   if(x<s.a||x>s.c||z<s.b||z>s.d)continue
   const dx=x-s.x,dz=z-s.z,t=min(1,max(0,(dx*s.dx+dz*s.dz)*s.l))
   if((dx-t*s.dx)**2+(dz-t*s.dz)**2<s.r)return true
 }
 const canopy=ctx?.world?.canopy
 if(!canopy?.playStems)return false
 const u=X+x*C+z*S,v=Z-x*S+z*C
 // The two 160 m tile seams cut through this park. A restored root
 // touching an edge can also be approached from the next tile.
 const x1=abs(u-960)<.52?2:1,z1=abs(v+7360)<.52?2:1
 for(let i=0;i<x1;i++)for(let j=0;j<z1;j++){
   const rows=canopy.playStems(i?1920-u:u,j?-14720-v:v)
   if(rows)for(const p of rows)if((p[0]-u)**2+(p[1]-v)**2<(.47*p[2]+.039)**2)return true
 }
 return false
}

// Clip flat inlays to the exact terrain triangles. The eastern walk
// changes height by over 2 m from the opposite side of the playground.
function patch(k,poly,y,mat,repeat=1,ox=0,oz=0){
 const {T}=k,p=[],uv=[],idx=[]
 const shape=poly.map(([x,z])=>new T.Vector2(x,z))
 const faces=T.ShapeUtils.triangulateShape(shape,[])
 const verts=poly.map(q=>world(...q))
 function emit(ring){
   const n=p.length/3
   for(const [u,v] of ring){
     const [x,z]=local(u,v)
     p.push(x,relief(u,v)+y,z)
     uv.push((x-ox)/repeat,-(z-oz)/repeat)
   }
   for(let i=1;i<ring.length-1;i++){
     const [x,z]=ring[0],[a,b]=ring[i],[c,d]=ring[i+1]
     const sign=(a-x)*(d-z)-(b-z)*(c-x)
     if(sign>.000001)idx.push(n,n+i+1,n+i)
     if(sign<-.000001)idx.push(n,n+i,n+i+1)
   }
 }
 for(const [a,b,c] of faces){
   const ring=[verts[a],verts[b],verts[c]]
   if(relief.polygon)relief.polygon(ring,emit)
   else emit(ring)
 }
 if(!idx.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 g.computeVertexNormals()
 k.add(g,mat)
}
const ranges=[0xb0a89a,0x414049,0x586753,0x9a8b72,0x70563d,0xbaa57f,0x59694a]
function paint(k,id){
 const rnd=k.rng(id*3171+892)
 const mat=k.paintedSurface(k.shared,'catbird.'+id,id===0?384:256,id===0?332:256,(c,w,h)=>{
   const rect=(x,z,u,v,col)=>{c.fillStyle=col;c.fillRect(x,z,u,v)}
   rect(0,0,w,h,'#'+ranges[id].toString(16))
   if(!id){
     // Hexagonal precast concrete. A shallow brighter edge borders the
     // older, somewhat irregular joint fill.
     rect(0,0,w,h,'#6e6b61')
     const rows=6
     for(let i=-1;i<=8;i++)for(let j=-1;j<=rows;j++){
       const x=i*48,z=(j+(i&1)*.5)*h/rows,t=floor(139+21*rnd())
       c.strokeStyle='#c1bcb49c'
       c.fillStyle='rgb('+t+' '+(t-3)+' '+(t-9)+')'
       c.beginPath()
       for(let n=0;n<6;n++)c.lineTo(x+31.32*cos(n*PI/3),z+31.32*sin(n*PI/3))
       c.closePath();c.fill();c.stroke()
     }
   }else if(id===1||id===2){
     for(let u=0;u<4;u++)for(let v=0;v<4;v++){
       const a=id===2&&(u+v)%2,p=floor(rnd()*8)
       const x=u*64,z=v*64
       rect(x,z,64,64,a?'rgb('+(101+p)+' '+(133+p)+' '+(75+p)+')':'rgb('+(48+p)+' '+(48+p)+' '+(50+p)+')')
       rect(x,z,1.15,64,'#181a2083');rect(x,z,64,.96,'#141f2587')
       rect(x+1.16,z+1,.91,63,'#ccceb950');rect(x+1,z+1.15,63,.91,'#c1bba52c')
     }
   }else if(id===6){
     for(let x=0;x<256;x+=128)for(let z=0;z<256;z+=128){
       rect(x,z,128,128,rnd()>.5?'#18170d0f':'#dddacc09')
       rect(x,z,.89,128,'#121b232b');rect(x,z,128,.95,'#14212b27')
     }
   }else if(id===3){
     for(let u=0;u<4;u++)for(let v=0;v<4;v++){
       const x=u*64,z=v*64
       rect(x,z,63.41,63.41,rnd()>.52?'#e4cfb4':'#ddc7aa')
       rect(x,z,.83,64,'#695a4740');rect(x,z,64,.64,'#5f523d41')
     }
   }
   const rough=id===4
   for(let j=0;j<(rough?1300:680);j++){
     const a=rnd(),b=rnd()
     rect(a*w,b*h,.4+rnd()*(rough?8:2.1),.41+rnd()*2.8,rnd()<.56?'#2416102d':'#fffac727')
   }
 },(p,y)=>{
   const w=id===0?384:256
   for(let j=0;j<p.length;j+=4){
     const x=(j>>2)%w,z=y+floor((j>>2)/w)
     const g=(rnd()-.5)*(id===0?23:id===3?26:id===4?53:43)+2.66*(wave[(x+4*z)&255]+wave[(3*x-2*z)&255])
     p[j]+=g;p[j+1]+=g;p[j+2]+=g
   }
 },id===3?.547:.923)
 mat.map.wrapS=mat.map.wrapT=k.T.RepeatWrapping
 mat.userData.noShadow=true
 return mat
}
const wave=Float32Array.from({length:256},(_,j)=>sin(tau*j/256))
function paving(k,lod,m){
 const mat=id=>lod?ranges[id]:m[id]
 patch(k,perimeter,.029,mat(0),3.193)
 for(const [a,b,z,w] of gates){
   patch(k,box((a+b)/2,z,b-a,w),.023,mat(0),3.193)
   for(let s of sides){
     const v=z+s*w*.5
     for(let i=0;i<5;i++)beam(k,a+(b-a)*i/5,v,a+(b-a)*(i+1)/5,v,-.098,.256,.132,0x948a73)
   }
 }
 patch(k,[[-7.41,-22.12],[-9.86,-24.57],[-9.98,-30.62],[-6.71,-34.21],[-2.6,-36.41],[1.75,-36.5],[5.96,-34.6],[9.86,-30.14],[9.41,-24.79],[7.16,-22.1]],.054,mat(1),2.464)
 patch(k,[[-8.78,-13.22],[8.69,-13.22],[8.69,-2.11],[6.3,-2.11],[4.2,-.92],[-4.42,-.92],[-5.73,-2.11],[-8.78,-2.11]],.053,mat(2),2.496,-8.78,-13.22)
 patch(k,box(-.24,8.76,17.41,13.39),.054,mat(6),2.773)
 for(let s of sides){
   patch(k,pill(s*18.57,11.14,5.91,19.26),.053,mat(2),2.496,s*18.56,9.61)
 }
 patch(k,apron,.056,mat(3),3.482)
 patch(k,box(.1,49.11,13.43,8.13),.048,0x974e43)
 const soil=mat(4)
 for(const r of islands)patch(k,pill(...r),.069,soil,2.36)
 const outline=[[-20.73,-10.96],[-17.84,-10.96],[-15.72,-9.02],[-15.91,-2.23],[-17.12,-.89],[-20.65,-.89]]
 patch(k,outline,.06,lod?0xc6b18a:mat(5),1.482)
 for(let i=0;i<outline.length;i++){
   const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
   beam(k,x,z,u,v,.086,.221,.214,0xad9275)
 }
}
function beam(k,x,z,u,v,h,w,d,col,y=grade(x,z),b=grade(u,v)){
 const dx=u-x,dz=v-z,t=hypot(dx,dz)
 k.box((x+u)*.5,h+(y+b)*.5,(z+v)*.5,hypot(t,b-y)+.002,w,d,col,atan2(-dz,dx),0,atan2(b-y,t))
}

// Follow the terrain along each fence run. Shorter panels finish the
// curves. The garden rails differ from the security fence and spray pen.
function railing(k,[kind,pts],lod){
 const {box:B,rod:R}=k,bed=kind===2,tall=kind===1,h=bed?.582:tall?1.288:.962
 const thin=k.eco||lod,step=k.eco?.174:.129
 for(let j=1;j<pts.length;j++){
   const [x,z]=pts[j-1],[u,v]=pts[j],dx=u-x,dz=v-z
   const length=hypot(dx,dz),n=ceil(length/(bed?1.93:2.46)),a=atan2(-dz,dx)
   const m=round(length/n/step)
   for(let i=0;i<n;i++){
     const X=x+dx*i/n,Z=z+dz*i/n,U=x+dx*(i+1)/n,V=z+dz*(i+1)/n
     const y=grade(X,Z),b=grade(U,V)
     if(!lod)beam(k,X,Z,U,V,.016,.143,.141,0x918978,y,b)
     if(bed){
       for(const t of [.28,h])beam(k,X,Z,U,V,t,.032,.034,iron,y,b)
     }else{
       beam(k,X,Z,U,V,.161,.036,.039,iron,y,b)
       beam(k,X,Z,U,V,h,.039,.047,ink,y,b)
     }
     const post=(x,z,h0)=>{
       B(x,h0+.5*h+.039,z,.049,h+.047,.049,iron,a)
       if(!thin){
         B(x,h0+.169,z,.063,.115,.063,0x3d403b,a)
         B(x,h0+h+.049,z,.068,.031,.068,iron,a)
         if(tall)R(x,h0+h+.052,z,x,h0+h+.112,z,.032,0x393831,7)
       }
     }
     post(X,Z,y)
     if(i===n-1&&j===pts.length-1&&pts[0]!==pts[j])post(U,V,b)
     if(bed||lod)continue
     for(let p=1;p<m;p++){
       const t=p/m,H=h-.146,tone=p%7===3?0x363a39:ink
       B(X+dx*t/n,y+(b-y)*t+.161+.5*H,Z+dz*t/n,.019,H,.019,tone,a)
     }
   }
 }
}
function seat(k,[x,z,a],lod){
 const y=grade(x,z)+.029,B=k.box,R=k.rod
 k.group(x,y,z,a,()=>{
   if(lod){
     B(0,.467,0,2.499,.069,.451,0x594d3e)
     B(0,.751,-.261,2.499,.306,.046,0x655744,0,-.19)
   }else{
     // Rounded seat, four broad back rails and two inset cast iron legs.
     const finish=[0x564a36,0x685844,0x5f5241,0x665847,0x725c41,0x665334]
     const offset=floor(100*abs(z+3*x))
     for(let j=0;j<7;j++){
       const u=j-2.7,c=finish[(j+offset)%6]
       B(0,.443+.00145*u*u,-.196+j*.067,2.507,.032,.062,c,0,-u*.036)
       if(j<4)B(0,.588+j*.083,-.256-j*.019,2.507,.076,.035,c,0,-.22)
     }
   }
   for(let s of sides){
     const t=1.031*s,q=grade(x+t*cos(a),z-t*sin(a))+.03-y
     B(t,q+.021,0,.146,.042,.466,iron)
     for(let f of sides){
       const end=q+f*.002
       B(t,(end+.416)*.5,f*.158,.055,.432-end,.066,ink,0,-f*.142)
     }
     B(t,.401,0,.061,.069,.462,iron)
     B(t,.632,-.279,.071,.58,.074,iron,0,-.209)
     if(lod)continue
     R(t,.436,.169,t,.584,.147,.024,iron,5)
     R(t,.584,.147,t,.663,.075,.024,iron,5)
     R(t,.663,.075,t,.656,-.231,.024,iron,6)
     if(!k.eco)for(let j=0;j<4;j++){
       const h=.593+j*.083,w=-.239-j*.019
       R(t,h,w-.008,t,h,w+.01,.009,0x8d897e,6)
     }
   }
 })
}
function furniture(k,lod){
 const {T,rod:R,box:B}=k
 for(const [x,z] of lamps){
   const y=grade(x,z)
   R(x,y,z,x,y+3.66,z,.059,iron,7)
   R(x,y-.045,z,x,y+.683,z,.113,ink,8)
   R(x,y+3.41,z,x,y+3.81,z,.108,ink,8)
   if(!lod){
     for(let [h,r] of [[.119,.152],[.264,.129],[.637,.125],[.753,.086],[3.38,.113],[3.642,.132]])
       R(x,y+h,z,x,y+h+.076,z,r,0x303232,8)
     R(x,y+3.799,z,x,y+4.174,z,.157,0xd7d6c3,8)
     for(let j=0;j<6;j++){
       const dx=.163*cos(tau*j/6),dz=.163*sin(tau*j/6)
       R(x+dx*.8,y+3.735,z+dz*.8,x+dx*1.08,y+4.18,z+dz*1.08,.009,iron,4)
     }
   }
   R(x,y+4.169,z,x,y+4.236,z,.217,ink,9)
   if(!lod){
     R(x,y+4.236,z,x,y+4.325,z,.146,iron,9)
     R(x,y+4.325,z,x,y+4.426,z,.034,ink,7)
   }
 }
 for(const [x,z] of cans){
   const y=grade(x,z)
   R(x,y,z,x,y+.832,z,.269,0x283732,10)
   if(lod)continue
   R(x,y+.819,z,x,y+.859,z,.303,0x253535,12)
   R(x,y+.843,z,x,y+.864,z,.212,0x0c1111,12)
   if(!k.eco)for(let j=0;j<23;j++){
     const a=tau*j/23
     B(x+.267*sin(a),y+.428,z+.267*cos(a),.048,.727,.015,0x34453c,a)
   }
 }
 for(const [x,z] of games){
   const y=grade(x,z)
   B(x,y+.379,z,.421,.697,.371,0x807c6e)
   B(x,y+.758,z,.862,.087,.862,stone)
   if(!lod){
     const q=.0735
     for(let i=0;i<8;i++)for(let j=0;j<8;j++)B(x+(i-3.5)*q,y+.804,z+(j-3.5)*q,q-.0004,.008,q-.0004,(i+j)&1?0x373935:light)
   }
   for(let s of sides){
     const a=x+s*.827,t=grade(a,z)
     B(a,t+.236,z,.261,.436,.282,0x767368)
     B(a,t+.45,z,.448,.109,.736,stone)
   }
 }
}
function gardens(k,lod){
 if(lod||!window.CityBotanical)return
 const rand=k.rng(56168),g=window.CityBotanical(k,{name:'Catbird · sloping beds',seed:27145,fine:!k.eco})
 const add=(x,z,w,h,kind='laurel',col)=>g.add(kind,x,grade(x,z)+.035,z,w,h,col)
 for(const [x,z,w,d] of islands){
   const lower=z-d*.5+.891,upper=z+d*.5-.774
   let t=lower
   for(let j=0;t<upper;j++){
     const cx=x+(.17+rand()*.13)*w*(j%2?1:-1)
     const a=abs(t-z)>(d-w)*.5?.68:1
     add(cx,t,(.731+rand()*.68)*a,.42+rand()*.53,j%7===3?'hydrangea':'laurel',0xd8dfbc)
     if(j%2===0)add(x+a*(x-cx)*.741,t-.224,.6+rand()*.687,.38+rand()*.34,'grass')
     t+=.52+rand()*.768
   }
 }
 g.flush()
}

// Powder coated uprights and the pierced guards of the rebuilt yards.
// The lighter edge through the holes is drawn into the panel itself.
function punched(k){
 const mat=k.paintedSurface(k.shared,'catbirdGuard',288,224,(c,w,h)=>{
   c.fillStyle='#72944c';c.fillRect(0,0,w,h)
   c.beginPath();c.moveTo(137,206);c.lineTo(128,148)
   c.bezierCurveTo(22,166,11,105,20,58)
   c.bezierCurveTo(50,83,121,50,133,123)
   c.bezierCurveTo(147,65,205,77,224,28)
   c.bezierCurveTo(257,95,232,146,159,142)
   c.lineTo(155,206);c.fillStyle='#577d3a';c.fill()
   c.strokeStyle='#9db864';c.lineWidth=3;c.stroke()
   c.beginPath()
   for(let y=11;y<h-7;y+=9)for(let x=11;x<w-7;x+=9){
     const u=x+(y%2)*2.24
     c.moveTo(u+2.56,y);c.arc(u,y,2.56,0,tau)
   }
   c.lineWidth=1.33;c.strokeStyle='#4b6c3266';c.stroke()
   c.globalCompositeOperation='destination-out'
   c.fillStyle='black';c.fill()
 },()=>{},.58)
 mat.side=k.T.DoubleSide;mat.alphaTest=.46
 return mat
}
function deck(k,x,z,h,w,d,ang=0){
 k.box(x,h-.049,z,w,.098,d,0x353737,ang)
 k.box(x,h-.11,z,w-.067,.051,d-.068,0x27302c,ang)
}
function pole(k,lod,x,z,height,tint=post){
 const R=k.rod,y=grade(x,z)
 R(x,y-.018,z,x,height,z,.061,tint,lod?5:9)
 if(lod)return
 R(x,y+.028,z,x,y+.13,z,.078,0x42342c,7)
 R(x,height-.015,z,x,height+.031,z,.065,0x5a2923,8)
}
function roofSheet(k){
 const r=k.rng(629)
 const m=k.paintedSurface(k.shared,'catbirdRoof',256,160,(c,w,h)=>{
   c.fillStyle='#962e2f';c.fillRect(0,0,w,h)
   for(let x=0;x<256;x+=16){
     c.fillStyle=r()>.48?'#f0966413':'#48222919'
     c.fillRect(x,0,15,h)
   }
   for(let j=0;j<3;j++){
     c.fillStyle='#601f2451';c.fillRect(0,6+j*74,w,2.21)
     c.fillStyle='#ffb78851';c.fillRect(0,8+j*74,w,.86)
   }
   // Round punched metal on the inclined panels. Tighten the pattern at
   // close range and let the atlas mip chain join it from the walk.
   c.globalCompositeOperation='destination-out';c.fillStyle='black'
   for(let j=13;j<h-9;j+=7){
     for(let i=5+(j%2)*3;i<w-5;i+=7)c.fillRect(i,j,3.682,3.526)
   }
 },p=>{for(let j=0;j<p.length;j+=4){
   const v=(r()-.5)*17
   p[j]+=v;p[j+1]+=v;p[j+2]+=v
 }},.56)
 m.side=k.T.DoubleSide;m.alphaTest=.461
 return m
}
function hood(k,lod,x,z,h,w){
 const r=.5*w,b=k.box,R=k.rod
 const height=.42*w,profile=new k.T.CylinderGeometry(.091,r*sqrt(2),height,4,1,true,PI*.25)
 if(!lod){
   const uv=profile.attributes.uv
   for(let j=0;j<10;j++)uv.setXY(j,j<5?.5:j%2,j<5?1:0)
 }
 k.add(profile,lod?red:roofSheet(k),new k.T.Matrix4().makeTranslation(x,h+height*.5,z))
 for(const s of sides){
   b(x,h,z+s*r,w+.036,.07,.056,post)
   b(x+r*s,h,z,.056,.07,w+.036,post)
   b(x,h-.031,z+s*1.018,w,.065,.059,post)
   b(x+s*1.018,h-.031,z,.059,.065,w,post)
   if(lod)continue
   for(const t of sides)R(x+r*s,h+.019,z+r*t,x+.045*s,h+height+.01,z+.045*t,.021,0x84302d,5)
   for(let j=-1;j<=1;j++){
     const u=j*.48
     R(x+s*r,h-.04,z+u*r,x,h+height-.04,z,.024,0x532c29,5)
     R(x+u*r,h-.04,z+s*r,x,h+height-.04,z,.024,0x532c29,5)
   }
 }
 R(x,h+height-.04,z,x,h+height+.041,z,.102,post,6)
}
function guard(k,lod,x,z,u,v,h,col=green,panel=false,height=.929){
 const dx=u-x,dz=v-z,L=hypot(dx,dz),a=atan2(-dz,dx),R=k.rod
 R(x,h+height,z,u,h+height,v,.034,col,7)
 R(x,h+.098,z,u,h+.098,v,.032,col,6)
 if(lod)return
 if(panel){
   k.plane((x+u)/2,h+height/2+.044,(z+v)/2,L-.037,height-.128,punched(k),a)
   for(const [X,Z] of [[x,z],[u,v]])R(X,h+.09,Z,X,h+height,Z,.028,col,6)
 }else{
   const n=round(L/.121)
   for(let j=1;j<n;j++){
     const X=x+dx*j/n,Z=z+dz*j/n
     R(X,h+.097,Z,X,h+height,Z,.014,col,5)
   }
 }
}
function ramp(k,lod,p,q,w,col,bump=0){
 const [x,z,y]=p,[u,v,b]=q,dist=hypot(u-x,v-z),a=atan2(z-v,u-x),s=sin(a),c=cos(a)
 const n=bump?(lod?4:13):1
 function pt(i,f=0){
   const t=i/n
   return [x+(u-x)*t+w*f*s,y+(b-y)*t+bump*4*t*(1-t),z+(v-z)*t+w*f*c]
 }
 const R=k.rod
 for(let i=0;i<n;i++){
   const [x0,y0,z0]=pt(i),[x1,y1,z1]=pt(i+1)
   beam(k,x0,z0,x1,z1,-.048,.101,2*w,rubber,y0,y1)
   for(let f of sides){
     const [U,V,W]=pt(i,f),[X,Y,Z]=pt(i+1,f)
     R(U,V+.893,W,X,Y+.893,Z,.035,col,6)
     R(U,V+.112,W,X,Y+.112,Z,.025,col,6)
   }
 }
 for(let f of sides){
   const m=lod?1:max(2,round(dist/.122))
   for(let j=0;j<=m;j++){
     const [X,Y,Z]=pt(n*j/m,f),end=!j||j===m
     R(X,Y+.023,Z,X,Y+.891,Z,end?.028:.014,col,5)
   }
 }
}
function stair(k,lod,x,z,h,d,w=1.068){
 const R=k.rod,g=grade(x,z+d)+.04,rise=h-g,n=ceil(rise/.187)
 for(let j=0;j<n;j++){
   const y=h-rise*(j+1)/n
   k.box(x,y-.046,z+d*(j+.5)/n,w,.092,d/n+.02,0x424541)
   if(!lod)k.box(x,y-.047,z+d*(j+1)/n,w+.012,.046,.071,0x807c69)
 }
 for(let f of sides){
   const X=x+f*w*.5
   beam(k,X,z,X,z+d,-.114,.143,.059,0x353737,h,g)
   R(X,h+.851,z,X,g+.796,z+d,.031,forest,7)
   R(X,g+.04,z+d,X,g+.796,z+d,.04,post,7)
   if(lod)continue
   for(let j=0;j<=n;j++){
     const t=j/n,y=h-rise*t
     R(X,y-.131,z+d*t,X,y+.838-.05*t,z+d*t,.017,stem,5)
   }
 }
}
// Swept steel chutes. Shared sections across the two radiused sides
// give them continuous light even on the curving north slide.
function slide(k,lod,points,width,rollers=false){
 const {T}=k,xyz=[],ix=[],r=width*.5
 const section=[[-r-.046,.238],[-r-.029,.249],[-r,.234],[-r,.067],[-r+.022,.021],[-r+.061,0],
   [r-.061,0],[r-.022,.021],[r,.067],[r,.234],[r+.029,.249],[r+.046,.238]]
 const n=section.length
 let last=points[0]
 for(let j=0;j<points.length;j++){
   const [x,y,z]=points[j],a=points[max(0,j-1)],b=points[min(points.length-1,j+1)]
   const dx=b[0]-a[0],dz=b[2]-a[2],inv=1/hypot(dx,dz),u=dz*inv,v=-dx*inv
   let offset=0
   if(rollers&&!lod&&j){
     const m=ceil(hypot(x-last[0],y-last[1],z-last[2])/.069)
     for(let i=0;i<m;i++){
       const t=(i+.5)/m,X=x+(last[0]-x)*t,H=y+(last[1]-y)*t,Z=z+(last[2]-z)*t
       k.rod(X-r*u,H,Z-r*v,X+r*u,H,Z+r*v,.028,steel,6)
     }
     offset=.037
   }
   for(let t=0;t<n;t++){
     const [o,h]=section[t],i=j*n+t
     xyz.push(x+u*o,y+h-offset,z+v*o)
     if(j&&t)ix.push(i-n-1,i-n,i,i-n-1,i,i-1)
   }
   if(!lod&&(j===1||j===points.length-2))for(let f of sides){
     const X=x+u*f*(r-.067),Z=z+v*f*(r-.067)
     k.rod(X,grade(X,Z),Z,X,y-.003-offset,Z,.034,forest,7)
   }
   last=points[j]
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(ix);g.computeVertexNormals()
 const m=k.shared.catSteel??=new T.MeshStandardMaterial({color:0xc4cacc,metalness:.37,roughness:.321,side:T.DoubleSide})
 k.add(g,m)
}
function straight(k,lod,x,z,u,v,h,w,rollers){
 const n=lod?7:18,end=grade(u,v)+.371
 slide(k,lod,Array.from({length:n+1},(_,i)=>{
   const t=i/n,p=min(1,t*1.083)
   return [x+(u-x)*t,h+(end-h)*p*p*(3-2*p),z+(v-z)*t]
 }),w,rollers)
}
function northYard(k,lod){
 const R=k.rod,y=northPosts.map(([x,z,h])=>grade(x,z)+h)
 for(const [i,[x,z]] of northPosts.entries()){
   const h=y[i]
   const T=k.T
   k.add(new T.CylinderGeometry(1.122,1.122,.149,8,1,false,PI/8),rubber,new T.Matrix4().makeTranslation(x,h-.074,z))
   hood(k,lod,x,z,h+2.127,2.474)
   const gates=[[1,2,3],[2,4,7],[0,3,5]][i]
   for(let j=0;j<8;j++){
     const a=tau*(j-.5)/8,b=a+PI/4
     const u=x+1.106*cos(a),v=z+1.106*sin(a)
     pole(k,lod,u,v,h+(j%2?2.169:1.103))
     if(!gates.includes(j))guard(k,lod,u,v,x+1.106*cos(b),z+1.106*sin(b),h,stem)
   }
 }
 for(let j=1;j<3;j++){
   const [x,z]=northPosts[0],[u,v]=northPosts[j],s=j===1?-1:1
   ramp(k,lod,[x+s*.714,z+.714,y[0]],[u-s*.718,v-.722,y[j]],.437,forest)
   if(lod)continue
   for(let f of sides){
      const X=x+s*.76+(u-x)*.375+.38*f,Z=z+.76+(v-z)*.375-.38*f*s
      pole(k,lod,X,Z,y[0]+(y[j]-y[0])*.45-.07,forest)
   }
 }
 stair(k,lod,-.06,-31.61,y[0],2.37,.856)
 straight(k,lod,4.367,-26.89,1.255,-24.07,y[2],.814,false)
 const samples=lod?11:26,last=grade(-6.34,-25.16)+.38,points=[[-6.13,y[1],-27.59]]
 for(let j=0;j<=samples;j++){
   const t=j/samples,a=t*PI*1.13,q=t*t*(3-2*t)
   points.push([-7.052-1.249*sin(a),y[1]+(last-y[1])*q,-26.36-1.23*cos(a)])
 }
 slide(k,lod,points,.757)
 if(lod)return
 // Red entrance arch and steel grips on the lower west platform.
 const lx=-5.12,lz=-26.55,end=-23.26,g=grade(lx,end)
 for(let t of sides){
   const x=lx+t*.502,rise=y[1]+.783
   pole(k,lod,x,lz,rise,post)
   pole(k,lod,x,end,g+2.131,post)
   for(let j=0;j<10;j++){
     const a=j*.1,b=a+.1
     const H=u=>rise+(g+2.131-rise)*u+1.64*u*(1-u)
     R(x,H(a),lz+(end-lz)*a,x,H(b),lz+(end-lz)*b,.037,post,6)
     if(j%2===1)R(x,H(a),lz+(end-lz)*a,lx,H(a),lz+(end-lz)*a,.024,steel,6)
   }
 }
 // Climbing ladder on the east end.
 for(let s of sides){
   const x=6.08,d=-27.62+s*.439
   R(x,y[2],d,x+1.01,grade(x+1.01,d),d,.028,post,7)
   R(x,y[2]-.031,d,x,y[2]+.691,d,.034,post,7)
 }
 for(let j=1;j<8;j++){
   const t=j/8,x=6.08+t*1.01,h=y[2]+(grade(x,-27.62)-y[2])*t
   R(x,h,-28.06,x,h,-27.18,.024,forest,7)
 }
}

function maze(k){
 const m=k.paintedSurface(k.shared,'catbirdMaze',192,192,(c,w,h)=>{
   c.fillStyle='#1f5638';c.fillRect(0,0,w,h)
   c.strokeStyle='#d5d9a0';c.lineWidth=4.8
   c.strokeRect(12,12,168,168)
   c.beginPath()
   const lines=[
     [12,39,99,39,99,88,71,88,71,65,39,65,39,119,12,119],
     [125,12,125,66,154,66,154,39,180,39],
     [97,88,97,120,63,120,63,145,112,145,112,180],
     [125,94,180,94],[125,117,146,117,146,153,180,153],[12,147,36,147,36,180]
   ]
   for(let line of lines){
     c.moveTo(line[0],line[1])
     for(let i=2;i<line.length;i+=2)c.lineTo(line[i],line[i+1])
   }
   c.stroke()
   c.fillStyle='#e7b345';c.beginPath();c.arc(82,161,8,0,tau);c.fill()
 },()=>{},.687)
 return m
}
function nursery(k,lod,s){
 const X=s*18.47,z=9.48,H=grade(X,z)+(s<0?1.226:1.421)
 const h1=grade(X,13.4)+.83,h2=grade(X,16.76)+1.08
 const B=k.box,R=k.rod,panel=0x83a754
 const a=1.004,b=.783
 deck(k,X,z,H,a*2+.1,b*2+.08)
 hood(k,lod,X,z,H+1.924,2.801)
 for(const t of sides){
   for(let sign of sides)pole(k,lod,X+a*t,z+b*sign,H+1.949)
   guard(k,lod,X+a*t,z-b,X+a*t,z+b,H,panel,false,.943)
   pole(k,lod,X+.461*t,z-b,H+1.071)
   guard(k,lod,X+.461*t,z-b,X+a*t,z-b,H,panel,true)
   B(X,H+1.886,z+t*b,a*2+.103,.082,.056,post)
 }
 for(let t of sides){
   B(X+a*t,H+1.886,z,.058,.074,1.711,post)
   R(X+a*t,H+1.857,z-b,X+a*t*1.321,H+1.938,z-b*1.561,.031,post,6)
   R(X+a*t,H+1.857,z+b,X+a*t*1.321,H+1.938,z+b*1.561,.031,post,6)
 }
 straight(k,lod,X,z-.74,X-.39*s,4.73,H,.851,s===1)
 ramp(k,lod,[X,z+b,H],[X,12.698,h1],.697,leaf)
 deck(k,X,13.398,h1,1.451,1.416)
 deck(k,X,16.55,h2,1.497,1.55)
 for(let t of sides){
   for(let f of sides){
     pole(k,lod,X+t*.689,13.398+f*.666,h1+1.07)
     pole(k,lod,X+t*.691,16.55+f*.731,h2+1.066)
   }
   guard(k,lod,X+t*.689,12.742,X+t*.689,14.064,h1,green,t!==s)
   guard(k,lod,X+t*.691,15.819,X+t*.691,17.281,h2,green,true)
 }
 ramp(k,lod,[X,14.07,h1],[X,15.81,h2],.632,forest,.214)
 stair(k,lod,X,17.30,h2,1.65,1.12)
 if(lod)return
 for(let t of sides){
   const x=X+.666*t
   B(x,.5+grade(x,16.45),16.45,.074,.779,.862,forest)
   k.plane(x+t*.041,.5+grade(x,16.45),16.45,.762,.756,maze(k),half*t)
   R(x,H+.076,z-.74,x,H+.839,z-.74,.036,0x658341,6)
   R(x,H+.839,z-.74,X+.46*t,H+.912,z-.74,.036,green,6)
 }
 // Looped bars on a shallow curve beside the raised bridge.
 const y=grade(X+s*1.67,13.76)+1.978,x=X+s*2.031
 for(const t of sides){
   pole(k,lod,x,14.18+t*1.46,y+.005)
   R(x,y,14.18+t*1.46,X+.693*s,y-.109,14.18+t*1.46,.036,red,7)
 }
 R(x,y,12.72,x,y,15.64,.034,post,7)
 if(!k.eco)for(let j=0;j<7;j++){
   const z=12.809+j*.431
   R(x,y,z,x,y-.171,z,.018,steel,6)
   const g=new k.T.TorusGeometry(.092,.014,5,11)
   k.add(g,forest,new k.T.Matrix4().makeRotationY(.475+j*.34).setPosition(x,y-.243,z))
 }
}
function swing(k,lod,[x,z,n,baby]){
 const {T,rod:R,box:B}=k,span=n*4.29,H=grade(x,z)+(baby?2.401:2.852)
 const u=x-span*.5,v=x+span*.5
 R(u-.092,H,z,v+.092,H,z,.067,post,9)
 for(let j=0;j<=n;j++){
    const x=u+j*4.29
    for(let t of sides){
      const g=grade(x,z+t*1.31)
      R(x,g,z+t*1.31,x,H,z,.059,post,8)
      if(!lod)R(x,g,z+t*1.31,x,g+.139,z+t*1.241,.072,iron,6)
    }
    if(!lod){
      R(x,H-.912,z-.462,x,H-.912,z+.462,.033,red,6)
      R(x-.115,H,z,x+.115,H,z,.082,0x682122,9)
    }
 }
 for(let j=0;j<2*n;j++){
   const X=x+(j-n+.5)*2.145,Y=grade(X,z)+(baby?.629:.454)
   if(lod)continue
   for(let s of sides){
      const xx=X+.41*s,X0=X+.244*s,h=Y+(baby?.254:.104)
      R(xx-.047,H,z,xx+.047,H,z,.078,0x5b4e3d,7)
      R(xx,H,z,xx,H-.158,z,.018,0x444039,6)
      R(xx,H-.153,z,X0,h,z,.012,0x777773,5)
      if(!k.eco){
        for(let q=0;q<7;q++){
          const t=(q+.5)/7
          const x=X0+(xx-X0)*t,y=h+(H-.159-h)*t
          R(x,y,z,x+.005*s,y+.078,z,.015,q%4?0x55514b:steel,5)
        }
      }
      R(X0,h,z,X0,h-.078,z+.085,.013,steel,5)
      R(X0,h,z,X0,h-.078,z-.085,.013,steel,5)
   }
   if(baby){
     R(X,Y,z,X,Y+.046,z,.214,ink,12)
     k.add(new T.TorusGeometry(.224,.025,5,15),0x363938,new T.Matrix4().makeRotationX(half).setPosition(X,Y+.216,z))
     for(let i=0;i<14;i++){
       const a=i*tau/14
       if(cos(a)<.35)B(X+.22*sin(a),Y+.124,z+.22*cos(a),.113,.205,.035,ink,a)
       else if(i===0)B(X+.224*sin(a),Y+.124,z+.224*cos(a),.077,.205,.028,ink,a)
     }
     for(let s of sides)B(X+s*.228,Y+.204,z,.055,.101,.169,0x333432)
   }else{
     for(let q=0;q<6;q++){
        const u=(q-2.5)/3
        B(X+.244*u,Y+.087*u*u,z,.094,.026,.203,ink,0,0,.649*u)
     }
   }
 }
}

// Six recessed spray heads instead of the generic swimming lanes.
// The strip centres follow compact parabolas. A single material scrolls
// their highlights towards the apron and releases small rebound drops.
function spray(k,jets){
 const {T}=k,p=[],uv=[],tint=[],ix=[],random=k.rng(4421)
 const vertex=(x,y,z,u,v,a,h,d)=>{
   const j=p.length/3
   p.push(x,y,z);uv.push(u,v);tint.push(a,h,d)
   return j
 }
 const quad=(a,b,c,d)=>ix.push(a,b,c,a,c,d)
 for(const [x,z] of jets)for(let n=0;n<5;n++){
   const a=tau*(n/5+random()*.071)+x*.747
   const d=1.126+random()*.528,h=.658+random()*.631
   const u=x+d*cos(a),v=z+d*sin(a),y=grade(x,z)+.071,b=grade(u,v)+.062
   const N=k.eco?8:13
   for(let j=0;j<=N;j++){
     const t=j/N,q=1-t,H=y*q+b*t+4*t*q*h
     const s=vertex(x*q+u*t,H,z*q+v*t,t,-1,a-A,h,0)
     vertex(x*q+u*t,H,z*q+v*t,t,1,a-A,h,0)
     if(j)quad(s-2,s-1,s+1,s)
   }
   const count=k.eco?4:11
   for(let r=0;r<count;r++){
     const seed=random(),phase=random(),j=p.length/3
     for(let [t,f] of [[-1,-1],[1,-1],[1,1],[-1,1]])vertex(u,b,v,t,f,seed,phase,2)
     quad(j,j+1,j+2,j+3)
   }
 }
 if(!k.shared.catbirdSpray){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
   m.forceSinglePass=true;m.userData.noShadow=true
   m.name='Catbird · spray jets'
   m.customProgramCacheKey=()=>'catbird.spray.1'
   m.onBeforeCompile=s=>{
     s.uniforms.wetClock=k.time
     const head='uniform float wetClock; varying vec4 splashUV;\n'
     s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
       vec3 vertical=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
       float a=color.x;
       if(color.z>1.){
          float t=fract(color.y+wetClock*(1.32+a*1.74));
          float s=t*(.214+.128*color.y);
          transformed+=vec3(cos(a*42.)*s,4.*t*(1.-t)*(.06+.176*a),sin(a*42.)*s)
            +(right*uv.x+vertical*uv.y*1.62)*(.011+.012*color.y);
          splashUV=vec4(uv,t,2.);
       }else{
          float t=uv.x,b=4.*t*(1.-t),q=.77+.193*sin(.817*wetClock+a*6.);
          transformed.y+=(q-1.)*b*color.y;
          vec3 tangent=vec3(cos(a),q*2.83*(1.-2.*t)*color.y,sin(a));
          vec3 view=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
          vec3 side=cross(tangent,view);
          side=dot(side,side)<.0001?right:normalize(side);
          transformed+=side*uv.y*(.009+.028*t*t+.002*b);
          splashUV=vec4(uv,a,0.);
       }
     `)
     s.fragmentShader=head+s.fragmentShader.replace('#include <color_fragment>',`
       float alpha;
       if(splashUV.w>1.){
          alpha=.636*(1.-smoothstep(.14,1.,length(splashUV.xy)))*(1.-splashUV.z);
       }else{
          float t=splashUV.x,y=abs(splashUV.y);
          float phase=t*67.-wetClock*9.+13.*splashUV.z;
          float wave=.58+.25*cos(phase)+.15*sin(phase*1.7+14.*y);
          alpha=(1.-smoothstep(.18,1.,y))*(.68-.43*t)*(.744+.71*wave);
       }
       diffuseColor=vec4(vec3(.874,.957,1.)*(.59+alpha),alpha);
     `)
   }
   k.shared.catbirdSpray=m
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(ix)
 k.add(g,k.shared.catbirdSpray)
}
function splash(k,lod,m){
 const {T,rod:R}=k
 const wet=lod?0xa69d8b:(k.shared.catSlate??=new T.MeshStandardMaterial({map:m[3].map,color:0x788b8d,roughness:.246,metalness:.119}))
 if(!lod)wet.userData.noShadow=true
 const wetTile=[]
 for(let i=0;i<40;i++){
   const t=tau*i/40,r=1-.165*cos(4*t)+.028*cos(7*t)
   wetTile.push([.248+4.526*cos(t)*r,29.7+8.879*sin(t)*r])
 }
 patch(k,wetTile,.065,wet,3.482)
 for(let j=1;j<apron.length;j++)beam(k,...apron[j-1],...apron[j],.043,.034,.174,stone)
 if(lod)return
 const jets=[]
 for(let s of sides)for(let z of [23.23,29.71,36.24]){
   const x=.211+s*1.63,y=grade(x,z)
   R(x,y+.062,z,x,y+.074,z,.123,steel,12)
   R(x,y+.072,z,x,y+.081,z,.069,0x6f6a58,12)
   R(x,y+.08,z,x,y+.083,z,.028,ink,8)
   jets.push([x,z])
 }
 for(const z of [20.38,27.09,32.37,39.04]){
   const y=grade(.21,z)
   R(.21,y+.045,z,.21,y+.083,z,.211,0x67655d,16)
   for(let j=-4;j<=4;j++){
     const x=.21+j*.037
     k.box(x,y+.086,z,.019,.007,2*sqrt(.031-(j*.037)**2),ink)
   }
 }
 spray(k,jets)
}
function gatePanel(k){
 const mat=k.paintedSurface(k.shared,'catbirdParkSign',384,354,(c,w,h)=>{
   c.fillStyle='#282a27';c.fillRect(0,0,w,h)
   c.strokeStyle='#ecede0';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
   c.fillStyle='#f6f5e9'
   c.textAlign='center';c.font='bold 31px Georgia'
   c.fillText('CARL SCHURZ',192,63,327);c.fillText('PARK',192,99)
   c.fillRect(41,128,302,2)
   c.font='bold 28px Georgia';c.fillText('CATBIRD',192,174);c.fillText('PLAYGROUND',192,211,326)
   c.beginPath();c.arc(192,278,45,0,tau);c.stroke()
   c.beginPath()
   for(let [x,y] of [[0,-34],[6,-18],[13,-23],[10,-7],[24,-16],[21,-7],[31,-7],[22,2],[26,5],[10,12],[16,18],[2,17],[3,31],[-3,31],[-2,17],[-16,18],[-10,12],[-26,5],[-22,2],[-31,-7],[-21,-7],[-24,-16],[-10,-7],[-13,-23],[-6,-18]])c.lineTo(x+192,y+278)
   c.fill()
   for(let x of [23,361])for(let y of [27,327]){
     c.fillStyle='#bdb5a6';c.beginPath();c.arc(x,y,4,0,tau);c.fill()
   }
 },()=>{},.623)
 return mat
}
function marks(k,lod){
 for(let s of sides){
   const x=s*18,z=s<0?-23.68:-22.94,a=s*half
   const y=grade(x,z)
   k.box(x+s*.073,y+1.184,z,.936,.881,.065,iron,a)
   if(!lod)k.plane(x+s*.108,y+1.184,z,.898,.847,gatePanel(k),a)
   for(let t of sides)k.box(x,y+.842,z+t*.316,.048,1.738,.053,iron,a)
 }
}
// Loose leaves, bark fragments and soft contacts. Their scatter is
// concentrated along the fences and under the seats and swing chains.
function contacts(k){
 const {T}=k,r=k.rng(43391),xyz=[],rgba=[],idx=[],p=[],uv=[],tint=[],tri=[]
 const color=new T.Color()
 function contact(x,z,w,d,h,a=0,depth=.381){
   const n=k.eco?7:11,base=xyz.length/3,c=cos(a),s=sin(a)
   function pt(u,v,alpha){
     const X=x+c*u+s*v,Z=z-s*u+c*v
     xyz.push(X,grade(X,Z)+h+.003,Z)
     rgba.push(.022,.014,.009,alpha)
   }
   pt(0,0,depth)
   for(let j=0;j<n;j++){
     pt(w*cos(j*tau/n),d*sin(j*tau/n),0)
     idx.push(base,base+1+(j+1)%n,base+1+j)
   }
 }
 function blade(x,z,h){
   const i=p.length/3,c=r()
   color.setHex(c<.216?0x715025:c<.448?0x8e7439:c<.68?0x8f6132:c<.9?0x806532:0x999458)
   const a=r()*tau,C=cos(a),S=sin(a),w=.019+r()*.026,d=.031+r()*.038,y=grade(x,z)+h+.005
   for(let [u,v,q,b] of [[-w,0,0,.67],[0,-d,.006,.74],[w,0,.009,.89],[0,d,.002,.82],[0,0,.001,.66]]){
     p.push(x+C*u+S*v,y+q,z-S*u+C*v)
     tint.push(color.r*b,color.g*b,color.b*b)
     uv.push(.1,.1)
   }
   tri.push(i+1,i,i+4,i+2,i+1,i+4,i+3,i+2,i+4,i,i+3,i+4)
 }
 for(const [x,z,a] of benches){
   contact(x,z,1.83,.631,.029,a,.31)
   for(let s of sides)contact(x+s*cos(a),z-s*sin(a),.243,.41,.029,a,.531)
   for(let j=0;j<(k.eco?3:9);j++){
     let u=(r()-.5)*3.1,v=r()-.35
     blade(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a),.029)
   }
 }
 for(const [x,z] of cans)contact(x,z,.631,.624,.029,0,.641)
 for(const [x,z] of lamps)contact(x,z,.437,.451,.029,0,.524)
 for(const [x,z] of games)contact(x,z,1.46,.69,.029,0,.415)
 for(const [x,z] of northPosts)contact(x,z,1.951,1.892,.054,0,.383)
 for(const [x,z,n] of swingSets){
   for(let j=0;j<2*n;j++){
     const X=x+(j-n+.5)*2.145
     contact(X,z,.677,1.623,.054,0,.214+r()*.157)
   }
   for(let t=0;t<=n;t++)for(let s of sides)contact(x+(t-n*.5)*4.29,z+s*1.31,.351,.344,.054)
 }
 for(let s of sides){
   for(let z of [9.54,13.46,16.81])contact(18.47*s,z,1.61,1.93,.053)
   for(let j=0;j<(k.eco?133:241);j++){
     const x=18.47*s+(r()-.5)*5.17,z=4.55+r()*13.54
     blade(x,z,.053)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 g.setIndex(idx)
 const mat=k.shared.tpkContact??=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const o=new T.Mesh(g,mat)
 o.name='Catbird · ambient contact';o.matrix.copy(k.frame());o.matrixAutoUpdate=false
 k.parent.add(o)
 const litter=new T.BufferGeometry()
 litter.setAttribute('position',new T.Float32BufferAttribute(p,3))
 litter.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 litter.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 litter.setIndex(tri);litter.computeVertexNormals()
 k.add(litter,k.shared.tpkLeaves??=new T.MeshStandardMaterial({vertexColors:true,roughness:.913}))
}

function build(k,b,lod=0){
 if(lod>1)return
 k.group(X,0,Z,b.ry,()=>{
   const mats=lod?null:ranges.map((_,i)=>paint(k,i))
   if(!lod){punched(k);maze(k);gatePanel(k);roofSheet(k)}
   k.phases(
      function hexWalk(){paving(k,lod,mats)},
      ...fences.map(row=>function ironFence(){railing(k,row,lod)}),
      function upperYard(){northYard(k,lod)},
      function eastYard(){nursery(k,lod,1)},
      function westYard(){nursery(k,lod,-1)},
      ...swingSets.map(row=>function swings(){swing(k,lod,row)}),
      ...Array.from({length:4},(_,i)=>function settees(){
         for(const row of benches.slice(i*9,i*9+9))seat(k,row,lod)
      }),
      function tables(){furniture(k,lod)},
      function sprayCourt(){splash(k,lod,mats)},
      function parkSign(){marks(k,lod)},
      function planting(){gardens(k,lod)},
      function weathering(){if(!lod)contacts(k,lod)}
   )
 })
}
const L=window.Landmarks||={}
L.catbird={
 label:'Catbird Playground',lon:-73.94470505798124,lat:40.77403584834162,north:29,
 w:57,depth:113,h:15,bins:[],absoluteY:true,nearRange:121,midRange:372,phased:true,phaseMid:true,
 build,block,walk,routes,coversPlay,coversSpray,
 pavingRise(x,z){return x>929&&x<984&&z> -7432&&z< -7331?.018:0},
 init(k){ctx=k;relief=k.height||relief}
}
})()
