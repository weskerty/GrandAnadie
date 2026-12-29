// St. Paul’s Chapel, Lower Manhattan. See research/stPaulNave.md.
// All distances are metres in the room frame. +X points to Broadway.
;(()=>{
'use strict'
const {sin,cos,min,max,hypot,abs,PI:pi,round,floor,ceil,atan2,sqrt}=Math
const tau=pi*2,H=pi/2,both=[-1,1]
const yard={west:v=>-94.32+.184*v,north:u=>-24.323-.041*u,south:u=>26.858-.033*u,east:23.418}
const bellX=-31.292
// The public paths follow the two mapped circuits in the city's paving
// survey. Preserve the six metre rise across this short, sloping block.
const paths=[
   [2.097,[[-28.53,-5.52],[-34.461,-6.703],[-39.527,-7.191],[-48.882,-7.258],[-56.012,-8.446],[-68.772,-10.404],
      [-74.362,-9.452],[-80.286,-8.414],[-84.306,-9.07],[-87.712,-8.471],[-90.002,-6.448],[-90.814,-3.327],[-90.866,2.649],
      [-89.883,8.367],[-88.817,12.258],[-86.87,15.562],[-84.367,17.127],[-79.003,17.93],[-69.407,18.859],
      [-54.532,19.489],[-51.479,19.201],[-48.351,18.425],[-42.731,14.719],[-35.03,8.469],[-32.861,7.31],[-28.53,5.311]]],
   [1.887,[[-77.928,-8.737],[-77.97,-3.01],[-77.869,2.673],[-77.419,9.344],[-76.729,15.237],[-75.965,18.239]]],
   [2.009,[[-93.902,2.286],[-90.792,2.286]]],
   [4.211,[[-29.984,-6.061],[-30.167,-2.658],[-30.231,.549],[-30.071,4.139],[-29.991,5.961]]],
   [2.674,[[-23.776,-13.871],[-23.776,-10.884]]],
   [2.737,[[-23.816,10.889],[-23.816,14.07]]]
]
function yardPoint(x,z){
   return x>=yard.west(z)&&x<=yard.east&&z>=yard.north(x)&&z<=yard.south(x)
}
const segs=[]
for(let [w,line] of paths)for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j],dx=u-x,dz=v-z,r=w*.5
   segs.push({x,z,r,dx,dz,l:1/(dx*dx+dz*dz),x0:min(x,u)-r-1.13,x1:max(x,u)+r+1.13,z0:min(z,v)-r-1.13,z1:max(z,v)+r+1.13})
}
function pathAt(x,z,extra=0){
   for(let i=0;i<segs.length;i++){
      const p=segs[i]
      if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue
      const a=x-p.x,b=z-p.z,d=max(0,min(1,(a*p.dx+b*p.dz)*p.l))
      if((a-p.dx*d)**2+(b-p.dz*d)**2<(p.r+extra)**2)return true
   }
   return false
}
const grove=[
   [-89.189,-15.134,11.2,4.02],[-86.71,-2.527,10.68,4.418],[-83.271,9.643,12.311,4.716],[-81.262,23.171,9.945,4.156],
   [-72.372,-15.228,11.182,4.232],[-71.083,3.911,10.847,5.017],[-70.351,14.013,10.973,4.59],
   [-60.241,-3.613,12.334,4.403],[-61.871,23.31,12.021,4.871],[-55.222,-16.234,12.761,5.415],
   [-54.033,8.893,12.773,4.932],[-42.742,2.032,12.156,4.423],[-43.017,-12.167,11.041,4.417],[-43.26,22.218,10.938,4.138],
   [-31.572,-18.871,13.412,5.971],[-31.631,13.854,11.211,4.58],[-24.686,22.121,9.803,4.479],
   [-11.881,-19.364,11.074,4.063],[-9.84,20.23,12.002,4.374],
   [4.161,-21.022,11.771,4.297],[3.131,21.73,10.171,4.074],
   [18.866,20.808,13.74,5.327],[17.982,-19.973,10.82,4.391]
]
const beds=[
   [-84.783,2.436,.994,1.026],[-69.117,-5.127,1.397,1.43],[-64.231,13.746,1.343,1.313],
   [-54.472,1.234,1.083,.791],[-49.815,-16.411,1.243,1.092],[-38.783,18.488,1.452,1.337],
   [-38.925,-2.019,.972,.957],[-9.328,-21.863,.768,.611],[11.389,21.246,1.411,1.262]
]
const fences=[],gates=[]
function boundary(a,b,open){
   const [x,z]=a,dx=b[0]-x,dz=b[1]-z
   const point=t=>[x+dx*t,z+dz*t]
   let u=0
   for(let [c,d] of open){
      const [p,r]=abs(dx)>abs(dz)?[(c-x)/dx,(d-x)/dx]:[(c-z)/dz,(d-z)/dz]
      fences.push([point(u),point(p)]);gates.push([point(p),point(r)]);u=r
   }
   fences.push([point(u),b])
}
function corner(high){
   const z=high?yard.south:yard.north
   let u=-94.31
   for(let i=0;i<6;i++)u=yard.west(z(u))
   return [u,z(u)]
}
const NW=corner(false),SW=corner(true),NE=[yard.east,yard.north(yard.east)],SE=[yard.east,yard.south(yard.east)]
boundary(NW,NE,[])
boundary(SW,SE,[])
boundary(NW,SW,[[.727,3.865]])
boundary(NE,SE,[[-14.743,-11.584],[-6.676,-2.866],[2.872,6.817],[11.633,14.831]])
// Obstacles are indexed once in the same frame as the walkable stone
// surfaces. Street-level probes outside the property stop at the bounds.
const obstacles=new Map(),cell=(x,z)=>floor(x/4)*64+floor(z/4)
function register(x,z,w,d){
   const r={x,z,w,d}
   for(let u=floor((x-w)/4);u<=floor((x+w)/4);u++)for(let v=floor((z-d)/4);v<=floor((z+d)/4);v++){
      const key=u*64+v
      if(!obstacles.has(key))obstacles.set(key,[])
      obstacles.get(key).push(r)
   }
}
for(const [x,z] of grove)register(x,z,.413,.417)
for(let s of both)register(-32.724,2.855*s,.129,1.766)
for(const [x,z,w,d] of beds)register(x,z,w,d)
for(const [a,b] of gates)for(const [x,z] of [a,b])register(x,z,.312,.312)
register(bellX,0,.512,.786)
const stones=[]
function populate(){
   let seed=1776
   const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   for(let u=-92.1;u<22.04;u+=2.681){
      const shift=(rnd()-.5)*1.333
      for(let v=-24.37;v<29.821;v+=1.854){
         const x=u+(rnd()-.5)*.607,z=v+shift+(rnd()-.5)*.512
         if(x> -29.56&&abs(z)<16.696||!yardPoint(x,z)||x<yard.west(z)+1.891||x>21.82||
            z<yard.north(x)+1.291||z>yard.south(x)-1.542||pathAt(x,z,.814)||rnd()<.471)continue
         if(grove.some(([u,v])=>(x-u)**2+(z-v)**2<1.71)||beds.some(([u,v,w,d])=>abs(x-u)<w+.88&&abs(z-v)<d+.89))continue
         const h=.457+.817*rnd(),w=.422+.351*rnd(),yaw=H+(rnd()-.5)*.354,tilt=(rnd()-.5)*.161
         const kind=rnd()>.921?2:rnd()<.347?1:0,color=floor(rnd()*9)
         stones.push({x,z,h,w,yaw,tilt,kind,color})
         register(x,z,kind===2?.883:.226,w*.51+.144)
      }
   }
}
populate()
function block(x,z){
   if(x< -99.41||x>24.128||z< -26.541||z>30.45)return false
   const nearby=obstacles.get(cell(x,z))
   if(nearby)for(let i=0;i<nearby.length;i++){
      const o=nearby[i]
      if(abs(x-o.x)<o.w&&abs(z-o.z)<o.d)return true
   }
   if(x< -88.128||x>23.07||z< -19.9||z>25.473)for(let i=0;i<fences.length;i++){
      const [[u,v],[a,b]]=fences[i]
      if(x<min(a,u)-.289||x>max(a,u)+.289||z<min(v,b)-.289||z>max(v,b)+.289)continue
      if(abs((x-u)*(b-v)-(z-v)*(a-u))<.281*hypot(b-v,a-u))return true
   }
   return false
}
function walk(k,x,z,X,Z,h){
   if(!yardPoint(x,z))return null
   if(x>=-28.54&&abs(z)<15.747)return h+.01
   return k.height(X,Z)+(pathAt(x,z)?.054:.024)
}


// The survey gives a 55′ 2″ ridge and 205′ 8″ spire, both from the
// entrance datum. The masonry stays in its own metric UV frame.
const ridge=16.8148,top=62.6872
function palette(k,stage){
   const c=k.shared
   if(c.paulExterior)return c.paulExterior
   const m={
      stone:0x88716a,sand:0x9e8479,oxide:0x6d534c,ash:0x463a38,edge:0xb09888,pink:0xbd9d85,
      brown:0x785649,buried:0x4c3932,coal:0x302826,mortar:0x817d77,block:0x766b64,
      amber:0xc29441,brass:0x9c712f,soot:0x231f1d,zinc:0x928e8c,silver:0xaba8a4,
      frost:0xe1dacf,ivo:0xe8ddc1,cream:0xe0cda7,sill:0xb2a089,black:0x202226,
      iron:0x323338,bronze:0x715835,basalt:0x575359,umber:0x624636,flax:0xc9b798,
      settle:0x5e5752,ink:0x1e2430,reed:0x858c72,steel:0x898c93,green:0x2c4932
   }
   const {T}=k
   const surf=(id,w,h,draw,n)=>{
      let state=23131+n
      function grain(a){
         for(let i=0;i<a.length;i+=4){
            state=Math.imul(state,1664525)+1013904223|0
            const d=((state>>>24)+(state>>>15&255)-255)*n/255
            a[i]+=d;a[i+1]+=d;a[i+2]+=d
         }
      }
      return k.paintedSurface?k.paintedSurface(c,id,w,h,draw,grain):
         new T.MeshStandardMaterial({map:k.tex(w,h,draw),roughness:.91})
   }
   function repeat(a,w,h=w){
      a.map.wrapS=a.map.wrapT=T.RepeatWrapping
      a.map.repeat.set(1/w,1/h)
      return a
   }
   const dice=k.rng(1796)
   m.field=repeat(surf('paulAshlar',768,512,(ctx,w,h)=>{
      ctx.fillStyle='#645e57';ctx.fillRect(0,0,w,h)
      const tones=['#878685','#777677','#8d8881','#6f6d6c','#9d9082','#8b8580','#736f6f','#a29687','#7e7b7a','#787779']
      for(let j=0;j<22;j++){
         const y=j*h/22,H=h/22
         let x=0
         while(x<w-1){
            let W=35+floor(78*dice())
            if(x+W>w-32)W=w-x
            const a=1.35+2.819*dice(),b=1.124+2.631*dice()
            ctx.beginPath()
            ctx.moveTo(x+a,y+1.591)
            ctx.lineTo(x+W*.46,y+1.114+dice()*1.248)
            ctx.lineTo(x+W-b,y+1.631)
            ctx.lineTo(x+W-1.101,y+H*.477)
            ctx.lineTo(x+W-.672*b,y+H-.731)
            ctx.lineTo(x+W*.688,y+H-1.976*dice())
            ctx.lineTo(x+.619*a,y+H-.293)
            ctx.lineTo(x+.715,y+H*.879)
            ctx.closePath()
            ctx.fillStyle=tones[floor(dice()*tones.length)]
            ctx.fill()
            ctx.lineWidth=1;ctx.strokeStyle='#18151379';ctx.stroke()
            ctx.fillStyle='#ffeed557'
            ctx.fillRect(x+a,y+1.722,W-a-b,1.137+dice())
            ctx.fillStyle='#19161261';ctx.fillRect(x+a,y+H-2.026,W-a-b,1.151)
            for(let i=0;i<9;i++){
               ctx.fillStyle=i%2?'#24252922':'#edded031'
               ctx.fillRect(x+2+dice()*(W-21),y+4+dice()*14,2+dice()*18,.377+dice()*2.041)
            }
            x+=W
         }
      }
   },31),7.442,4.758)
   m.turf=repeat(surf('paulLawn',384,384,(ctx,w,h)=>{
      ctx.fillStyle='#67783d';ctx.fillRect(0,0,w,h)
      for(let j=0;j<706;j++){
         ctx.fillStyle=['#2543281b','#c9b45322','#2a451435','#88753224'][j%4]
         const x=dice()*w,y=dice()*h
         ctx.beginPath();ctx.arc(x,y,3+23*dice(),0,tau);ctx.fill()
      }
   },43),5.354)
   m.paving=repeat(surf('paulPaving',512,512,(ctx,w,h)=>{
      ctx.fillStyle='#545457';ctx.fillRect(0,0,w,h)
      for(let j=0;j<7;j++)for(let i=-1;i<4;i++){
         const x=(i+(j%2)*.5)*128,y=j*h/7
         ctx.fillStyle=['#878683','#8c8b8a','#8e8d8a','#888a8b','#86847f','#817e79'][floor(dice()*6)]
         ctx.fillRect(x+.86,y+1.021,126.721,h/7-1.37)
         ctx.fillStyle='#dfdbc570';ctx.fillRect(x+1,y+1.105,125,.957);ctx.fillRect(x+1,y+2,.859,h/7-4)
      }
   },22),4.686,4.96)
   m.tablets=surf('paulTablets',512,576,tabletAtlas,32)
   stage(function churchyardArt(){
      m.panels=notices(k)
      m.window=window.WallDistrictGlass?.(k)||new T.MeshStandardMaterial({color:0x586472,roughness:.202,metalness:.714})
      m.lamp=new T.MeshStandardMaterial({color:0xffdfad,emissive:0xffbd75,emissiveIntensity:1.237})
      m.bell=new T.MeshStandardMaterial({color:0x9a8f7e,metalness:.427,roughness:.397,emissive:0x211e1b})
      m.letters=new T.MeshStandardMaterial({color:0xbe8f38,metalness:.471,roughness:.432})
      m.zincMetal=new T.MeshStandardMaterial({color:0xc6c4c2,metalness:.343,roughness:.623})
      c.paulExterior=m
   })
   return m
}
function notices(k){
   const map=k.tex(768,768,c=>{
      const line=(str,x,y,size,col='#352a22',style='Georgia',w=224)=>{
         c.fillStyle=col;c.font=size+'px '+style;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,w)
      }
      function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
      function panel(i,paint){
         c.save();c.translate(256*(i%3),256*floor(i/3));c.beginPath();c.rect(0,0,256,256);c.clip();paint();c.restore()
      }
      panel(0,()=>{
         box(0,0,256,256,'#242328');circle(128,128,124,'#a47732');circle(128,128,121,'#211e20')
         c.translate(128,128)
         for(let j=0;j<60;j++){
            circle(0,-114,j%5?1.453:2.09,'#d2ac67')
            c.rotate(tau/60)
         }
         for(const n of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
            line(n,0,-91.5,28,'#daab59','Georgia',40);c.rotate(tau/12)
         }
      })
      for(let i of [1,2])panel(i,()=>{
         box(0,0,256,256,'#8a7263')
         circle(128,128,117,'#b39978');circle(128,128,105,'#383835');circle(128,128,98,'#587081')
         c.translate(128,128)
         for(let j=0;j<12;j++){
            box(-2,-98,4,78,'#e9d7b5');c.rotate(pi/6)
         }
         circle(0,0,37,'#d0b78a');circle(0,0,30,'#425560')
         c.save();c.rotate(i===1?.5:-.5);box(-3,-27,6,55,'#f5e6c1');box(-17,-9,34,6,'#eee0c4');c.restore()
      })
      panel(3,()=>{
         box(0,0,256,256,'#223746')
         box(0,0,256,72,'#a85235')
         line('ST. PAUL’S',128,27,26,'#fff5da');line('CHAPEL',128,53,19,'#ffefcd')
         line('Welcome',128,109,33,'#ffebc6')
         line('TRINITY CHURCH',128,164,15,'#fce9ca','Arial')
         line('NEW YORK',128,187,16,'#fce9ca','Arial')
         line('1766',128,222,21,'#ffebc6')
      })
      panel(4,()=>{
         box(0,0,256,256,'#d3c7b5')
         line('MAJOR GENERAL',128,48,19);line('RICHARD MONTGOMERY',128,88,24)
         box(61,121,134,2,'#655341')
         line('Québec',128,161,23);line('31   DECEMBER   1775',128,204,18)
      })
      panel(5,()=>{
         box(0,0,256,256,'#d6c196')
         line('Bell of Hope',128,32,26)
         box(17,54,222,1.3,'#65523c')
         const caption=['In September 2002, London','presented this bell to New York','in memory of September 11.','','Cast in Whitechapel, it rings','each year in remembrance.']
         for(let [i,t] of caption.entries())line(t,128,81+i*22.5,14.8,'#362c24','Georgia',219)
         line('ST. PAUL’S CHAPEL',128,233,11,'#584330','Arial')
      })
      panel(6,()=>{
         box(0,0,256,256,'#6c6156')
         for(let i=0;i<61;i++){
            for(let j of [13,241]){
               circle(i*4.31,j,1.588,'#493e35')
               if(i%2)circle(i*4.31,j-4.21,1.312,'#2a2624')
            }
         }
         const words=['THE CITY OF LONDON','AND','THE CITY OF NEW YORK']
         for(let [i,v] of words.entries()){
            line(v,128,83+i*43,16,'#887b6b');line(v,128,80+i*43,16,'#352e29')
         }
      })
      panel(7,()=>{
         box(0,0,256,256,'#1d2329')
         box(7,7,242,242,'#b49768');box(10,10,236,236,'#25262a')
         line('ST. PAUL’S',128,61,32,'#f2dbb5')
         line('CHAPEL',128,104,24,'#f2dbb5')
         box(52,138,151,1.314,'#caa469')
         line('TRINITY CHURCH',128,170,15,'#eddfca')
         line('1766',128,204,19,'#f0dfc3')
      })
      panel(8,()=>{
         box(0,0,256,256,'#252830')
         line('THE CHURCHYARD',128,34,18,'#f6e4ca')
         for(let [i,t] of ['St. Paul’s Chapel faces west','toward the Hudson. Its east','porch opens to Broadway.','','Please respect these historic','grounds and stay on the paths.'].entries())
            line(t,128,83+21*i,13.7,'#e4dfd6')
         line('TRINITY CHURCH   NEW YORK',128,229,10,'#d5bc82','Arial')
      })
   })
   return new k.T.MeshStandardMaterial({map,roughness:.64,emissiveMap:map,emissive:0x363230,side:k.T.DoubleSide})
}
function sign(f,j,x,y,z,w,h,rx=0){
   const i=j%3,b=2-floor(j/3)
   f.tile(x,y,z,w,h,f.m.panels,(i+.009)/3,(b+.009)/3,(i+.991)/3,(b+.991)/3,rx)
}


// Cut each patch at the real height-grid diagonals. Long flat sheets across
// this property would clear the ground by up to a metre in the centre.
function terrain(k){
   const m=k.frame().elements,a=m[0],b=m[8],X=m[12],Y=m[13],Z=m[14]
   const world=(x,z)=>[X+x*a+z*b,Z-x*b+z*a]
   const local=(x,z)=>[(x-X)*a-(z-Z)*b,(x-X)*b+(z-Z)*a]
   const h=k.height||(()=>Y-.098)
   const level=(x,z)=>h(...world(x,z))-Y
   function slab(f,ring,lift,material,uvScale=1){
      const p=[],idx=[],uv=[]
      function fill(t){
         const n=p.length/3
         for(let j=0;j<t.length;j++){
            const [x,z]=t[j],[u,v]=local(x,z)
            p.push(u,h(x,z)+lift-Y,v)
            if(Array.isArray(uvScale))uv.push(.5+(u-uvScale[0])/uvScale[2],.5+(v-uvScale[1])/uvScale[3])
            else uv.push(u/uvScale,v/uvScale)
            if(j>1){
               const a=t[0],b=t[j-1],d=t[j]
               const det=(b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1])
               if(abs(det)>.000001)idx.push(n,n+(det>0?j-1:j),n+(det>0?j:j-1))
            }
         }
      }
      const poly=ring.map(([x,z])=>world(x,z))
      if(h.polygon)h.polygon(poly,fill);else fill(poly)
      if(idx.length)f.shape(p,idx,material,uv)
   }
   // Every centreline has one pair of shared vertices on each side.
   // Adjacent paving runs meet at mitres, avoiding crossings at corners.
   function band(f,row,r,lift,material){
      const points=[]
      for(let j=0;j<row.length;j++){
         const [x,z]=row[j],[u,v]=row[max(0,j-1)],[a,b]=row[min(j+1,row.length-1)]
         const l=hypot(x-u,z-v)||1,d=hypot(a-x,b-z)||1
         const dx=(x-u)/l+(a-x)/d,dz=(z-v)/l+(b-z)/d
         const s=r*(j&&j+1<row.length?2:1)/(dx*dx+dz*dz)
         points.push([[x-dz*s,z+dx*s],[x+dz*s,z-dx*s]])
         if(j)slab(f,[points[j-1][0],points[j][0],points[j][1],points[j-1][1]],lift,material)
      }
   }
   return {world,local,level,slab,band}
}
function entranceCourt(f){
   const {G,m,B,R,near,full,line}=f
   B(-2.087,-.235,0,38.773,.444,22.402,m.block)
   B(-24.49,-.187,0,6.291,.346,21.911,m.paving)
   B(19.924,-.214,0,5.897,.394,21.312,m.paving)
   B(-28.075,-.21,0,.91,.262,21.91,m.stone)
   B(23.32,-.21,0,.92,.262,21.312,m.stone)
   for(let s of both){
      B(-1.563,-.198,s*13.562,51.162,.252,4.334,m.paving)
      B(-1.447,-.114,s*15.619,51.25,.111,.141,m.block)
      B(-24.461,-.108,s*10.876,6.227,.214,.141,m.stone)
      B(19.853,-.099,s*10.589,5.982,.192,.12,m.stone)
      if(!near)continue
      B(-27.619,-.072,s*6.493,.103,.154,8.764,m.brown)
      B(22.818,-.056,s*9.103,.114,.104,2.959,m.brown)
      for(let j=0;j<=4;j++){
         const z=s*(1.581+j*1.96)
         B(-28.054,-.091,z,.901,.043,.029,m.buried)
      }
      // Curved low protective rail around the flagstones behind the bell.
      for(let i=0;i<=4;i++){
         const z=s*(1.127+i*.864)
         const x=-32.724
         B(x,.174,z,.036,.483,.039,m.iron)
         if(i){
            for(let y of [.083,.34,.407])B(x,y,z-s*.432,.022,.017,.882,m.black)
            if(full)for(let j=1;j<8;j++)B(x,.239,z-s*.108*j,.011,.324,.014,m.iron)
         }
      }
      B(-32.729,.468,s*2.369,.041,.283,.043,m.iron)
      B(-32.748,.517,s*2.368,.072,.207,.413,m.iron)
      G(-32.687,0,s*2.361,H,()=>sign(f,8,0,.522,0,.394,.201))
   }
}
function foliage(f){
   const {land,full}=f
   if(!full)return
   // Low tufts, a few dry leaves and stems along the cut bed margins.
   // Keep the walking surface and the approach to the bell clear.
   const r=f.k.rng(1963),greens=[0x667644,0x8a8f46,0x74843e,0x526434,0x746234]
   const groups=greens.map(()=>[[],[]])
   for(let [width,path] of paths.slice(0,2))for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
      for(let j=0;j<L*9;j++){
         const t=r()*L,s=(r()<.5?1:-1)*(width*.5+.049+r()*.71)
         const a=x+dx*t-dz*s,b=z+dz*t+dx*s
         if(pathAt(a,b,.036)||a> -32.923&&abs(b)<11.419)continue
         const h=land.level(a,b)+.021
         if(j%3){
            for(let j=0;j<3;j++){
               const [p,idx]=groups[floor(r()*4)],q=p.length/3
               const angle=r()*tau,w=.017+r()*.026,d=.054+r()*.147
               p.push(a-w*sin(angle),h,b-w*cos(angle),a+w*sin(angle),h,b+w*cos(angle),
                  a+.091*cos(angle),h+d,b-.078*sin(angle))
               p.push(...p.slice(-9));idx.push(q,q+1,q+2,q+5,q+4,q+3)
            }
         }else{
            const [p,idx]=groups[r()<.72?4:1],q=p.length/3
            const y=h+.013
            p.push(a-.067,y,b-.029,a-.023,y+.008,b+.044,a+.061,y+.027,b+.01,a+.014,y+.003,b-.039)
            idx.push(q,q+1,q+2,q,q+2,q+3)
         }
      }
   }
   for(let i=0;i<groups.length;i++){
      const [p,idx]=groups[i]
      if(p.length)f.shape(p,idx,greens[i])
   }
}
function ground(f){
   const {B,m,land}=f
   const W=yard.west,E=yard.east,n=-15.747,s=15.747
   land.slab(f,[NW,[W(n),n],[E,n],NE],.024,m.turf)
   land.slab(f,[SW,SE,[E,s],[W(s),s]],.024,m.turf)
   land.slab(f,[[W(n),n],[W(s),s],[-28.54,s],[-28.54,n]],.024,m.turf)
   B(-2.365,-.197,0,52.35,.218,31.494,m.paving)
   for(let i=0;i<paths.length;i++)land.band(f,paths[i][1],paths[i][0]*.5,.047+.011*(i%4),m.paving)
   // The paths lie just above the lawn like the original bluestone flags.
   // Flush side panels close the recessed city lot at the four gates.
   for(const [a,b] of gates){
      const aY=land.level(...a)+.024,bY=land.level(...b)+.024
      f.line([a[0],aY-.141,a[1]],[b[0],bY-.141,b[1]],.22,.271,m.block)
   }
}
function churchyardFence(f,p,q){
   const {G,m,B,near,full,R,land,upright,solid,line}=f
   const [x,z]=p,[u,v]=q,L=hypot(u-x,v-z),steps=ceil(L/2.317)
   const a=(u-x)/L,b=(v-z)/L,angle=-atan2(b,a)
   const base=t=>land.level(x+t*a,z+t*b)+.024
   const light=abs(u-x)<1.193
   const D=light?.342:.334,span=L/steps
   G(x,0,z,angle,()=>{
      for(let j=0;j<steps;j++){
         const c=j*span,d=(j+1)*span,h=base(c),g=base(d)
         line([c,h-.018,0],[d,g-.018,0],D+.09,.465,m.block)
         line([c,h+.249,0],[d,g+.249,0],D+.163,.103,m.stone)
         if(!near&&!light){
            line([c,h+1.419,0],[d,g+1.419,0],.056,.069,m.iron)
            if(j%2===0)B(c,h+.844,0,.091,1.81,.096,m.iron)
            continue
         }
         for(let y of [.486,1.319,1.487])line([c,h+y,0],[d,g+y,0],.074,.046,m.iron)
         const bars=ceil(span/(full?.151:near?.201:.34))
         for(let i=1;i<bars;i++){
            const t=i/bars,l=c+t*span,Y=h+t*(g-h)
            upright(l,Y+.941,0,.026,1.326,.027,m.black)
            if(full&&light)f.drop(l,Y+1.609,0,.038,.089,.037,m.iron)
         }
         if(j){
            B(c,h+.934,0,.089,1.477,.091,m.black)
            B(c,h+1.566,0,.118,.096,.116,m.iron)
            if(full)solid(c,0,h+1.671,.151,.075,.004,m.black,5)
         }
      }
   })
}
function gate(f,p,q){
   const {land,G,B,R,m,solid,near}=f
   const a=-atan2(q[1]-p[1],q[0]-p[0])
   for(let xy of [p,q]){
      const [x,z]=xy
      G(x,land.level(x,z),z,a,()=>{
         B(0,.291,0,.558,.585,.672,m.stone)
         B(0,1.429,0,.287,1.883,.281,m.black)
         for(let h of [.596,.719,2.166,2.264])B(0,h,0,.393,.068,.416,m.iron)
         if(near){
            for(let j of both)for(let i of both)B(j*.142,1.415,i*.143,.052,1.497,.048,m.iron)
            solid(0,0,2.327,.171,.184,.083,m.soot,8)
            f.ball(0,2.553,0,.126,.137,.126,m.iron)
         }
      })
   }
}
function tabletAtlas(c,w,h){
   // Small floral and wing reliefs and worn inscription bands. These are
   // generic carvings. No made-up names, dates or personal epitaphs.
   const colors=['#786d62','#857b72','#6c6968','#a9a292','#857568','#b1a697','#d0c3b0','#675851','#a8a499','#7d726a','#70665c','#b9b39e']
   for(let i=0;i<colors.length;i++){
      c.save()
      c.translate(128*(i%4),192*floor(i/4))
      c.beginPath();c.rect(0,0,128,192);c.clip()
      c.fillStyle=colors[i];c.fillRect(0,0,128,192)
      const g=c.createLinearGradient(0,15,0,192)
      g.addColorStop(0,'#ebddbc22');g.addColorStop(.4,'#553e2206');g.addColorStop(.71,'#44382921');g.addColorStop(1,'#242215bd')
      c.fillStyle=g;c.fillRect(0,0,128,192)
      let s=14317+i
      const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
      for(let j=0;j<329;j++){
         c.fillStyle=['#e5dbb727','#1916101e','#584d2d12','#34411e19'][j%4]
         c.fillRect(r()*128,r()*191,r()*4.5+1,r()*11.7+1)
      }
      for(let d of [0,1]){
         c.save();c.translate(64,33+d)
         c.strokeStyle=c.fillStyle=d?'#e2d9c369':'#281f18aa'
         c.lineWidth=1.71
         c.beginPath();c.arc(0,0,10.94,0,tau);c.stroke()
         for(let j=0;j<8;j++){
            c.rotate(pi*.25);c.fillRect(-.91,2.118,1.82,6.887)
         }
         if(i%3)for(let side of both)for(let j=0;j<7;j++){
            c.save();c.translate(side*(12+j*4.954),-3.67*sin(j*.75))
            c.rotate(side*(.341+j*.086))
            c.fillRect(-1.654,-7.177,3.308,14.756);c.restore()
         }
         c.restore()
      }
      for(let j=0;j<8;j++){
         const l=61+r()*41,y=62+11.987*j
         for(let a=0;a<l;){
            const w=2+r()*4.621,h=(j<2?5.468:2.871)+1.424*r()
            c.fillStyle='#e8dcc479';c.fillRect(64-l*.5+a,y+1,w,h)
            c.fillStyle='#3329258c';c.fillRect(64-l*.5+a,y,w,h)
            a+=w+1+r()*1.714
         }
      }
      c.restore()
   }
}
function tablet(f,h,w,lean,kind,n){
   // Ring vertices are shared around each dressed edge. Duplicate the
   // broad faces so light stays flat across the carved surface.
   const outline=[[-.5,0],[.5,0]]
   if(kind){
      outline.push([.5,.784],[.394,.827],[.359,.91],[.206,.934],[.107,.981],[0,1],
         [-.107,.981],[-.206,.934],[-.359,.91],[-.394,.827],[-.5,.784])
   }else{
      outline.push([.5,.723],[.446,.763])
      for(let j=0;j<9;j++)outline.push([.422*cos(j*pi/8),.777+.223*sin(j*pi/8)])
      outline.push([-.446,.763],[-.5,.723])
   }
   const p=[],uv=[],idx=[],N=outline.length
   const size=h+.144,depth=.071+(n%4)*.007
   for(let j=0;j<4;j++)for(let i=0;i<N;i++){
      const [u,v]=outline[i],a=(j<2?.953:1)
      const x=u*w*a,y=v*size-.133-(j<2?.017:0)
      p.push(x-y*lean,y,[depth,-depth,depth-.014,.014-depth][j])
      uv.push(((n%4)+.5+u*.977)/4,(2-floor(n/4)+.007+v*.981)/3)
   }
   const centerY=.516*size-.15
   for(let j=0;j<2;j++){
      p.push(-centerY*lean,centerY,j?-depth:depth)
      uv.push((n%4+.5)/4,(2-floor(n/4)+.513)/3)
   }
   for(let i=0;i<N;i++){
      const j=(i+1)%N
      idx.push(4*N,i,j,4*N+1,N+j,N+i)
      for(let [l,r] of [[2,0],[3,2],[1,3]]){
         const a=i+l*N,b=j+l*N,c=j+r*N,d=i+r*N
         idx.push(a,b,c,a,c,d)
      }
   }
   f.shape(p,idx,f.m.tablets,uv)
}

function markers(f,first,last){
   const {k,G,B,m,land,near,full,garden,col,solid,P}=f
   const tones=[0x655951,0x877972,0x9c9385,0x807470,0xb2aba1,0x615952,0xbdb5a6,0x76675e,0x9f988b]
   for(let i=first;i<last;i++){
      const {x,z,w,h,yaw,tilt,color,kind}=stones[i],c=tones[color]
      G(x,land.level(x,z)+.024,z,yaw,()=>{
         if(kind===2){
            B(0,.125,0,w*1.146,.452,1.447,c)
            B(0,.369,0,w*1.296,.071,1.613,m.mortar)
         }else if(near){
            tablet(f,h,w,tilt,kind,(i+color)%12)
            if(full&&i%5===1)B(0,.036,0,w+.119,.192,.327,m.block)
         }else B(0,h*.404,0,w,h*.972,.139,c,0,0,tilt)
      })
      if(near&&garden&&i%2===0)land.slab(f,[[x-.721,z-.538],[x-.721,z+.538],[x+.721,z+.538],[x+.721,z-.538]],.037,garden.occlusion,[x,z,1.442,1.076])
   }
}
function monuments(f){
   const {m,land,G,B,lathe,near,col,trim}=f
   for(const [i,[x,z,w,d]] of beds.entries()){
      G(x,land.level(x,z)+.021,z,H+sin(i*2.471)*.116,()=>{
         const height=i%3===0?3.616:i%2?.737:1.192
         B(0,.096,0,d*1.8,.484,w*1.728,m.mortar)
         B(0,.329,0,d*1.644,.175,w*1.656,m.sill)
         B(0,.85,0,d*1.429,.971,w*1.431,m.block)
         B(0,1.336,0,d*1.556,.189,w*1.591,m.sill)
         if(i%3===0){
            G(0,0,0,pi*.25,()=>lathe(0,0,1.388,[[0,d*.74],[.171,d*.711],[height,d*.316],[height+.649,.001]],m.mortar,4))
         }else if(i%3===2&&near)lathe(0,0,1.41,[[0,.253],[.157,.229],[.211,.109],[.327,.283],[.623,.361],[.73,.414],[.817,.31],[.892,.133],[.96,.001]],m.frost,11)
         if(near){
            B(0,.836,w*.721,d*.988,.663,.094,m.edge)
            trim(0,.839,w*.784,d*.928,.619,.039,m.sand)
            for(let j=0;j<5;j++)B(0,1.021-.091*j,w*.778,d*(.553+.166*sin(j*1.91)),.024,.017,m.oxide)
         }
      })
   }
}
function churchyardTrees(f){
   const {k,m,near,full,land,garden,T,G,R,P}=f
   const native=near&&k.world?.motion?.t?.planted
   const plants=[],shape=new T.IcosahedronGeometry(1,0),mat=new T.Matrix4()
   for(let [i,[x,z,h,r]] of grove.entries()){
      const y=land.level(x,z)+.012
      if(native)plants.push([x,y,z,h,r,.193+.132*r/5,[3,1,6,2,0][i%5],i*2.175])
      else{
         R(x,y,z,x,y+h*.714,z,.233,0x574437,6)
         for(let j=0;j<(near?5:3);j++){
            const a=j*2.387+i*1.671,d=j?r*.432:0,rad=r*(j?.747:1)
            k.add(shape,[0x526333,0x637440,0x425c36][j%3],mat.makeScale(rad,rad*1.231,rad).setPosition(x+d*sin(a),y+h-(j?.41:.146)*h,z+d*cos(a)))
         }
      }
      if(garden&&near){
         const s=r*.91,t=r*.778
         land.slab(f,[[x-s,z-t],[x-s,z+t],[x+s,z+t],[x+s,z-t]],.041,garden.occlusion,[x,z,2*s,2*t])
         for(let j=0;j<12;j++){
            const a=j*2.397+i
            P(x+.913*sin(a),y+.577,z+.981*cos(a),1.822,1.442,j%3?garden.leaves:garden.dark,a,.659)
         }
      }
   }
   shape.dispose()
   if(native)native(plants,{name:'St. Paul’s Churchyard'})
}


// The iron frame stands across the end of the bluestone path. The bell
// remains at rest, and nothing in free movement triggers a memorial sound.
function hope(f){
   const {G,B,R,col,near,full,land,m,solid,lathe,wheel,net,shape}=f
   G(bellX,land.level(bellX,0)+.069,0,H,()=>{
      B(0,.034,0,1.13,.124,1.069,m.block)
      B(0,.591,0,.909,1.048,.879,m.brown)
      B(0,1.135,0,.937,.061,.898,m.bronze)
      B(0,1.167,0,.891,.022,.866,m.zincMetal)
      B(0,2.261,0,1.471,.269,.176,m.umber)
      for(let s of both){
         const x=s*.643
         B(x,1.582,0,.104,1.489,.104,m.black)
         B(x,2.172,.036,.167,.153,.227,m.iron)
         B(x,.966,0,.107,.098,.983,m.black)
         B(s*.531,.966,.433,.231,.093,.072,m.iron)
         B(s*.531,.964,-.433,.231,.096,.073,m.iron)
         B(x,1.621,.057,.059,1.193,.023,m.iron)
         B(x,.944,.488,.049,.052,.041,m.iron)
         if(near){
            R(s*.097,1.988,.129,s*.097,2.431,.125,.019,m.zincMetal,8)
            R(s*.097,1.988,-.129,s*.097,2.431,-.125,.018,m.iron,8)
            R(s*.097,2.418,-.125,s*.097,2.418,.125,.022,m.zincMetal,8)
            R(s*.097,2.101,-.123,s*.097,2.101,.123,.024,m.iron,8)
            B(s*.173,1.188,s*.082,.204,.023,.204,m.iron)
            B(s*.173,1.197,s*.082,.158,.017,.158,m.zinc)
         }
      }
      const path=[[0,.446],[.021,.456],[.037,.447],[.062,.421],[.089,.393],[.129,.353],[.184,.322],
         [.263,.295],[.344,.274],[.501,.259],[.673,.251],[.701,.247],[.74,.219],[.768,.146],[.791,.083],[.799,.019]]
      lathe(0,0,1.319,path,m.bell,full?38:18)
      if(near){
         lathe(0,0,1.319,[[.67,.201],[.293,.245],[.124,.299],[.041,.361],[0,.38],[.001,.452]],m.soot,22)
         for(let [y,r] of [[.031,.451],[.058,.427],[.143,.352],[.163,.34],[.222,.316],[.54,.26],[.651,.256],[.685,.253]]){
            lathe(0,0,1.319+y,[[0,r],[.004,r+.004],[.012,r-.002]],m.bell,full?38:18)
         }
         B(0,.814,.449,.426,.418,.041,m.brass)
         sign(f,5,0,.816,.474,.398,.388)
         if(full)for(let j=0;j<51;j++){
            const a=tau*j/51
            G(0,0,0,a,()=>{
               f.drop(0,1.923,.26,.018,.027,.011,m.bell)
               f.drop(.013,1.931,.262,.011,.013,.01,m.bronze)
            })
         }
         net(22,5,(t,q)=>{
            const a=(t-.5)*2.299,h=.288+.237*q,r=.297-.031*sqrt(q)
            return [r*sin(a),1.319+h,r*cos(a),.004+t*.326,.004+q*.326]
         },m.panels)
      }
      col(0,0,1.261,2.114,.023,m.iron,9)
      f.ball(0,1.253,0,.059,.063,.059,m.bell)
      B(0,2.111,0,.336,.089,.23,m.bell)
   })
}


function bead(f,x,y,z,rise,half,width,depth,color,n=18){
   const p=[],idx=[]
   for(let i=0;i<=n;i++){
      const a=pi*i/n
      for(const [s,t] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
         p.push(x+cos(a)*(half+s*width*.5),y+sin(a)*(rise+s*width*.5),z+t*depth*.5)
      }
      if(i)for(let j=0;j<4;j++){
         const a=i*4+j,b=i*4+(j+1)%4
         idx.push(a-4,b-4,b,b,a,a-4)
      }
   }
   f.shape(p,idx,color)
}
function archWindow(f,x,z,base,spring,half,rows,upper=true){
   const {m,B,R,near,full,net}=f
   const h=spring-base,y=base+h*.5,w=2*half,frame=.187
   B(x,y,z+.047,w+.153,h+.176,.204,m.coal)
   B(x,y,z+.169,w,h,.087,m.window)
   net(full?23:13,1,(t,q)=>[x-half*cos(t*pi),spring+.001+half*q*sin(t*pi),z+.214],m.window)
   for(let s of both){
      const u=x+s*(half+.062)
      B(u,y,z+.151,frame,h+.03,.326,m.oxide)
      if(near)B(u+s*frame*.316,y,z+.305,.045,h,.078,m.sand)
   }
   B(x,base-.062,z+.187,w+.604,.209,.491,m.sand)
   B(x,base-.221,z+.115,w+.432,.103,.334,m.oxide)
   bead(f,x,spring,z+.174,half+.063,half+.063,frame,.352,m.brown)
   if(near){
      bead(f,x,spring,z+.332,half+.133,half+.133,.056,.067,m.stone)
      bead(f,x,spring,z+.291,half-.015,half-.015,.047,.104,m.sand)
      const cols=5
      for(let i=1;i<cols;i++)B(x+w*(i/cols-.5),y,z+.236,.035,h+.032,.052,m.zinc)
      for(let i=1;i<=rows;i++)B(x,base+h*i/rows,z+.246,w-.043,i===floor(rows*.5)?.082:.037,.061,m.steel)
      for(let i=1;i<5;i++){
         const a=pi*i/5
         R(x,spring,z+.237,x+half*cos(a),spring+half*sin(a),z+.237,.017,m.zinc,5)
      }
      bead(f,x,spring,z+.244,half*.618,half*.618,.038,.057,m.steel,14)
      if(full){
         bead(f,x,spring,z+.256,half*.237,half*.237,.034,.046,m.steel,12)
         for(let j=1;j<5;j++){
            const a=pi*j/5
            B(x+(half+.067)*cos(a),spring+(half+.067)*sin(a),z+.352,.139,.012,.025,m.ash,0,0,a)
         }
      }
      B(x,spring+half+.136,z+.236,.284,.32,.383,m.stone)
      B(x,spring+half+.289,z+.219,.345,.088,.431,m.sand)
      if(upper)B(x,spring+half+.163,z+.425,.208,.257,.039,m.sand)
   }else if(upper)B(x,y,z+.251,.052,h,.071,m.steel)
}
function fluted(f,x,z,start,height,r){
   const {m,B,lathe,wheel,G,drop,full,near,R}=f
   G(x,start,z,0,()=>{
      const hi=height/r
      B(0,r*.191,0,r*2.601,r*.436,r*2.601,m.brown)
      lathe(0,0,0,[[.376,1.23],[.434,1.267],[.501,1.261],[.546,1.141],[.61,1.104],[.697,1.109],[.746,1.19],[.834,1.154],[.922,1.021]],m.stone,near?24:12,r)
      const n=full?96:near?66:16,p=[],ix=[]
      for(let j=0;j<4;j++)for(let i=0;i<n;i++){
         const a=tau*i/n
         const flute=full?.038*(1-cos(a*24)):near?.024*(1-cos(a*22)):0
         const rad=r*([1.025,1.014,.898,.903][j]-flute)
         p.push(rad*sin(a),[.861,1.334,hi-1.113,hi-1.062][j]*r,rad*cos(a))
         if(j){
            const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
            ix.push(u,v,v+n,u,v+n,u+n)
         }
      }
      f.shape(p,ix,m.stone)
      lathe(0,0,height,[[ -1.152,.904],[-1.087,.956],[-1.032,.939],[-.968,.989],[-.809,1.084],[-.667,1.106],[-.626,1.028],[-.543,1.203],[-.463,1.229],[-.417,1.266]],m.sand,near?28:12,r)
      B(0,height-.332*r,0,r*2.258,r*.259,r*2.214,m.oxide)
      B(0,height-.111*r,0,r*2.573,r*.199,r*2.479,m.stone)
      if(!near)return
      for(let i=0;i<4;i++)G(0,height,0,H*i,()=>{
         for(let s of both){
            const x=s*r*.956
            R(x,-r*.697,-r*1.098,x,-r*.697,r*1.125,.297*r,m.brown,13)
            wheel(x,-r*.697,r*1.119,r*.291,r*.043,m.sand,14)
            if(full){
               wheel(x,-r*.697,r*1.131,r*.162,r*.031,m.stone,11)
               f.ball(x,-r*.697,r*1.139,.083*r,.083*r,.073*r,m.edge)
               for(let j=0;j<4;j++){
                  const a=.692+j*.679
                  drop(s*(.576+.167*sin(a))*r,(-.773+.194*cos(a))*r,1.061*r,.081*r,.187*r,.097*r,m.edge,-s*(.484+j*.185))
               }
            }
         }
         if(full)for(let j=-3;j<=3;j++)drop(.171*j*r,-.621*r,1.13*r,.073*r,.128*r,.113*r,m.oxide,j*.041)
      })
   })
}
function pediment(f,w,base,rise,z,material,under,small=false){
   const {m,B,line,shape,near}=f
   shape([-w,base,z,w,base,z,0,base+rise,z],[0,1,2],material)
   const d=small?.584:1
   B(0,base,z,w*2+.254*d,.286*d,.647*d,m.stone)
   B(0,base-.224*d,z-.013,w*2+.143*d,.158*d,.456*d,under)
   if(near){
      B(0,base+.142*d,z+.067,w*2+.36*d,.119*d,.647*d,m.oxide)
      const n=round(w*2/(small?.341:.473))
      for(let j=0;j<n;j++)B(w*((2*j+1)/n-1),base-.353*d,z+.069,.207*d,.126*d,.406*d,m.brown)
   }
   for(let s of both){
      const a=w*s
      line([a,base,z],[0,base+rise,z],.694*d,.324*d,m.oxide)
      line([a,base+.155*d,z+.021*d],[0,base+rise+.155*d,z+.021*d],.721*d,.125*d,m.stone)
      if(near){
         line([a,base-.128*d,z+.251*d],[0,base+rise-.128*d,z+.251*d],.17*d,.098*d,m.ash)
         const n=max(5,round(w/(small?.327:.423))),r=-s*atan2(rise,w)
         for(let j=0;j<n;j++){
            const t=(j+.5)/n
            B(a*(1-t),base+rise*t-.235*d,z+.177*d,.207*d,.153*d,.304*d,m.brown,0,0,r)
         }
      }
   }
}
function lantern(f,x,y,z,size){
   const {B,G,solid,m,full}=f,s=size
   G(x,y,z,0,()=>{
      B(0,-.237*s,-.221*s,.112*s,.651*s,.121*s,m.black)
      B(0,-.412*s,-.032*s,.116*s,.088*s,.343*s,m.iron)
      solid(0,0,-.413*s,.153*s,.127*s,.237*s,m.iron,6)
      solid(0,0,-.273*s,.593*s,.184*s,.259*s,m.lamp,6)
      solid(0,0,.316*s,.063*s,.295*s,.29*s,m.black,6)
      solid(0,0,.375*s,.19*s,.268*s,.059*s,m.iron,6)
      if(full){
         for(let j=0;j<6;j++){
            const a=j*tau/6
            f.R(.184*s*sin(a),-.274*s,.184*s*cos(a),.267*s*sin(a),.33*s,.267*s*cos(a),.019*s,m.iron,5)
         }
         f.ball(0,.596*s,0,.044*s,.081*s,.05*s,m.amber)
      }
   })
}


function sideWall(f,s){
   const {G,B,solid,m,near,full}=f
   G(0,0,11.498*s,s>0?0:pi,()=>{
      B(0,6.161,-.284,34.79,12.394,.574,m.field)
      B(0,.443,-.154,34.863,.957,.538,m.stone)
      B(0,.972,-.103,34.892,.157,.662,m.brown)
      B(0,5.376,.014,34.817,.211,.292,m.sand)
      B(0,5.243,.017,34.858,.086,.228,m.oxide)
      B(0,11.897,.029,34.969,.496,.572,m.oxide)
      B(0,11.633,.071,34.839,.141,.519,m.stone)
      B(0,12.279,.064,35.226,.316,.801,m.stone)
      B(0,12.551,.057,35.458,.237,.973,m.oxide)
      B(0,12.746,.063,35.659,.164,1.063,m.sand)
      if(near)for(let n=-35;n<=35;n++){
         const x=n*.491
         B(x,12.139,.319,.183,.189,.326,m.brown)
         if(full)B(x,12.032,.337,.148,.091,.234,m.ash)
      }
      // Alternating quoin depth along both returns.
      for(let j of both){
         const x=j*17.083
         B(x,6.27,-.193,.768,11.386,.644,m.stone)
         if(near)for(let i=0;i<28;i++){
            const h=.759+i*.393,v=i%2===0
            B(x-.087*j,h,-.162,v?1.067:.88,.367,v?.746:.937,v?m.oxide:m.stone)
            if(full)B(x-.078*j,h+.161,v?.199:.294,v?.953:.753,.028,.031,m.sand)
         }
      }
      for(let row of [[-14.422,-9.3665,-3.145],[3.145,9.3665,14.422]])f.part(function stoneJambs(){
         for(let x of row){
            archWindow(f,x,0,1.524,3.512,1.048,4,false)
            archWindow(f,x,0,6.419,9.317,1.061,6)
         }
      })
      f.part(function cutBalusters(){
      // The roofline is a balustrade with solid bays at the main piers.
      B(0,12.908,-.117,35.143,.187,.562,m.brown)
      B(0,13.978,-.114,35.113,.157,.586,m.stone)
      B(0,14.082,-.125,35.184,.076,.647,m.oxide)
      for(let i=-3;i<=3;i++){
         const x=i*5.66
         B(x,13.421,-.129,.887,1.162,.643,m.brown)
         B(x,13.411,.214,.681,.792,.081,m.stone)
         B(x,14.09,-.129,1.036,.241,.817,m.oxide)
         if(i===3||!near)continue
         for(let j=0;j<12;j++){
            const u=x+.629+j*.401
            if(full)f.lathe(u,-.117,12.978,[[0,.119],[.129,.106],[.261,.073],[.378,.093],[.476,.139],[.613,.094],[.755,.063],[.868,.102],[.952,.117]],m.sand,7)
            else B(u,13.41,-.093,.122,.968,.142,m.stone)
         }
      }
      })
   })
}
function shell(f){
   const {G,B,R,line,m,near,full}=f
   for(let s of both){
      // The openings in this shell coincide with the ground-floor arches
      // in the nave. No hidden face spans a door, even at the middle LOD.
      B(-17.163,6.22,s*6.443,.671,12.522,9.867,m.field)
      B(-18.451,2.069,s*2.502,2.232,4.241,1.996,m.field)
      B(17.18,2.114,s*8.675,.661,4.26,5.447,m.field)
      const z=s*4.807
      B(17.851,.072,z,1.861,.171,2.821,m.stone)
      B(17.606,.226,z,1.452,.174,2.815,m.sand)
      B(17.148,.321,z,1.22,.09,2.812,m.sill)
      for(let i of both){
         B(17.141,2.127,z+1.181*i,1.249,4.253,.217,m.oxide)
         B(16.45,2.171,z+1.119*i,1.179,3.697,.113,m.umber)
         if(near)for(let l=0;l<3;l++){
            const y=1+l*1.137
            B(16.394,y,z+i*1.054,.869,.903,.044,m.brown)
            B(16.401,y,z+i*1.026,.712,.754,.037,m.umber)
         }
      }
      B(17.077,4.188,z,1.139,.263,2.885,m.oxide)
      B(17.293,4.397,z,1.237,.132,3.123,m.sand)
      // Hand-seamed sloping lead roof. Separate ridge closure keeps the
      // churchyard sky out of the organ recess even in steep flight.
      const t=atan2(ridge-12.603,11.712)
      B(0,(ridge+12.603)*.5,s*5.856,34.952,.13,hypot(11.712,ridge-12.603),m.zincMetal,0,t*s)
      if(near)for(let j=-18;j<=18;j++)
         line([j*.943,ridge+.075,0],[j*.943,12.705,s*11.583],.054,.067,m.steel)
   }
   B(0,ridge+.023,0,35.04,.182,.207,m.zincMetal)
   B(17.179,8.267,0,.665,8.399,22.892,m.field)
   B(17.181,2.103,0,.661,4.329,7.27,m.field)
   B(-18.031,8.242,0,3.054,8.574,6.991,m.field)
   B(-17.938,13.658,0,3.216,4.411,7.031,m.field)
   B(-16.181,16.581,0,6.697,2.01,7.031,m.field)
}
function westFront(f){
   const {G,B,P,R,m,near,full,solid,line}=f
   G(-17.516,0,0,-H,()=>{
      pediment(f,11.731,12.399,ridge-12.399,.146,m.block,m.stone)
      for(let s of both){
         const x=s*7.389
         archWindow(f,x,0,1.541,3.719,1.229,5,false)
         archWindow(f,x,0,6.563,9.266,1.216,6)
         B(x,5.379,.085,8.201,.167,.269,m.stone)
         B(x,.546,.111,8.173,1.098,.318,m.block)
         B(x,1.09,.128,8.213,.122,.412,m.stone)
         const u=3.256*s
         B(u,6.233,1.171,.571,12.503,2.113,m.brown)
         if(near)for(let i=0;i<27;i++){
            const h=.397+i*.442
            B(u-s*.095,h,1.921,i%2?.819:1.01,.415,i%2?.942:.814,i%2?m.stone:m.oxide)
         }
         B(u,12.378,1.15,.633,.631,2.357,m.oxide)
         if(near){
            R(s*4.832,13.424,.172,s*4.832,13.424,.322,.514,m.window,18)
            f.wheel(s*4.832,13.424,.354,.524,.119,m.stone,17)
            for(let j=0;j<4;j++){
               const a=j*H
               R(s*4.832,13.424,.368,s*4.832+.483*cos(a),13.424+.483*sin(a),.375,.026,m.steel,5)
            }
         }
      }
      B(0,13.431,1.213,6.979,2.886,2.322,m.field)
      pediment(f,3.897,13.947,1.346,2.425,m.block,m.brown,true)
      archWindow(f,0,2.102,7.671,10.576,1.269,6)
      for(let y of [6.804,12.947])B(0,y,2.131,7.047,.257,.751,m.stone)
      pediment(f,4.318,5.683,1.754,4.601,m.cream,m.oxide,true)
      B(0,5.343,3.367,8.417,.329,2.587,m.oxide)
      B(0,5.137,3.357,8.186,.094,2.547,m.umber)
      for(let s of both){
         B(2.143*s,6.572,3.302,4.609,.148,2.573,m.brown,0,0,-s*.385)
         fluted(f,s*2.881,3.674,0,5.141,.436)
         B(s*1.659,2.01,2.148,.259,4.068,.321,m.oxide)
         B(s*1.826,2.02,2.213,.089,4.093,.351,m.sand)
         B(s*1.756,.246,2.243,.477,.462,.392,m.stone)
         B(s*1.771,3.804,2.219,.473,.245,.371,m.sand)
         if(near){
            B(s*1.628,2.084,2.338,.051,3.438,.074,m.edge)
            lantern(f,s*2.244,2.539,2.546,.911)
            sign(f,s<0?7:8,s*1.917,1.648,2.406,.38,.409)
         }
      }
      B(0,4.029,2.197,3.831,.248,.318,m.stone)
      B(0,4.306,2.243,4.026,.309,.397,m.brown)
      B(0,4.539,2.277,4.278,.164,.483,m.stone)
      if(near){
         B(0,4.821,2.129,3.549,.446,.213,m.window)
         for(let j=-5;j<=5;j++)B(j*.311,4.831,2.262,.054,.478,.057,m.steel)
         for(let s of both)for(let j=0;j<4;j++){
            const u=1.668+j*.643
            B(u*s,5.058,3.351,.186,.164,2.452,m.stone)
         }
      }
   })
}


function montgomery(f){
   const {G,B,R,m,solid,near,full,lathe,drop,shape,net}=f
   G(0,0,.382,0,()=>{
      // The pale tablet sits between the fluted consoles. Above is
      // the rose-coloured shaft and urn against a dark granite obelisk.
      B(0,1.346,.171,3.946,2.676,.693,m.stone)
      B(0,.367,.423,4.185,.371,.877,m.brown)
      B(0,.572,.471,4.037,.139,.753,m.sand)
      B(0,2.673,.338,4.244,.178,.959,m.oxide)
      B(0,2.814,.466,4.104,.157,.934,m.stone)
      B(0,3.424,.521,2.985,1.004,.628,m.mortar)
      B(0,3.419,.868,1.887,.698,.117,m.ivo)
      B(0,4.157,.544,3.261,.264,1.113,m.frost)
      B(0,4.323,.538,3.394,.087,1.173,m.sill)
      B(0,4.39,.493,3.217,.065,1.072,m.frost)
      shape([-.952,4.385,.169,.952,4.385,.169,.221,7.348,.169,-.221,7.348,.169],[0,1,2,0,2,3],m.basalt)
      solid(0,.668,4.461,1.376,.398,.301,m.pink,near?19:8)
      for(let h of [4.48,4.561,5.832])solid(0,.668,h,.089,h<5?.449:.356,h<5?.411:.372,m.sand,13)
      lathe(0,.669,5.903,[[0,.196],[.073,.188],[.122,.091],[.227,.12],[.273,.213],[.416,.293],[.634,.315],[.652,.366],[.716,.359],[.752,.265],[.846,.138],[.939,.081],[.988,.001]],m.frost,17)
      if(!near)return
      sign(f,4,0,3.414,.941,1.721,.619)
      B(0,1.623,.583,2.688,1.482,.183,m.oxide)
      B(0,1.612,.693,2.419,1.204,.089,m.sand)
      for(let i=0;i<7;i++)B(0,2.013-i*.117,.752,1.223+.611*sin(i*2.16),.021,.029,m.brown)
      for(let s of both){
         const x=1.264*s
         B(x,3.473,.884,.381,1.095,.241,m.frost)
         B(x,4.001,.907,.453,.134,.363,m.sill)
         for(let j=-1;j<=1;j++)B(x+.096*j,3.513,1.015,.053,.843,.059,m.sill)
         for(let j=0;j<3;j++)drop(x+(j-1)*.123,2.921,.982,.056,.147,.071,m.frost)
         R(s*1.402,4.489,.493,.499*s,5.909,.531,.043,m.sill,8)
         if(full){
            for(let i=0;i<5;i++){
               const x=s*(.473+i*.109),h=1.123-.073*i
               net(7,8,(u,v)=>{
                  const y=4.417+v*h
                  return [x+s*(.147*cos(v*4.326+i*.891)+.217*u+.118*v),y,.597+.137*sin(u*3.87+v*2.71)+.027*i]
               },m.frost)
            }
            for(let i=0;i<11;i++){
               const a=i/10,h=4.739+a*1.123
               drop(s*(1.03-.561*a),h,.671,.114,.247,.077,m.frost,s*(.571+.543*cos(i*2.14)))
            }
            R(s*1.343,4.572,.757,s*.482,5.496,.71,.053,m.frost,7)
            drop(1.127*s,5.388,.471,.167,.479,.126,m.sill,-s*.546)
         }
      }
   })
}
function saint(f){
   const {G,m,lathe,B,R,ball,drop}=f
   G(0,13.003,5.126,0,()=>{
      B(0,.969,.189,1.418,2.137,.438,m.oxide)
      B(0,1.024,.431,1.18,1.773,.103,m.coal)
      for(let s of both){
         B(s*.627,1.049,.523,.123,1.979,.243,m.brown)
         B(s*.626,1.98,.519,.18,.154,.313,m.stone)
      }
      bead(f,0,1.951,.523,.586,.633,.127,.298,m.brown)
      B(0,.061,.557,1.672,.167,.79,m.brown)
      B(0,.184,.634,1.033,.106,.623,m.sand)
      lathe(0,.668,.229,[[0,.297],[.184,.282],[.611,.237],[.861,.186],[1.188,.277],[1.302,.244],[1.33,.149]],m.block,11)
      ball(.012,1.719,.706,.167,.228,.184,m.sill)
      ball(-.027,1.84,.629,.186,.124,.16,m.ash)
      ball(.014,1.585,.847,.148,.156,.066,m.block)
      R(-.181,1.487,.655,-.411,1.177,.829,.108,m.block,9)
      R(-.411,1.177,.829,-.466,1.488,.859,.084,m.sill,8)
      R(.186,1.428,.662,.26,1.093,.789,.127,m.block,8)
      B(.231,1.203,.923,.246,.363,.158,m.ash,.481,.11)
      for(let i=-2;i<=2;i++)drop(i*.082,.813,.884,.066,.587,.065,m.stone,.098*i)
   })
}
function portico(f){
   const {m,G,B,R,near,full,solid,line,shape}=f
   G(17.513,0,0,H,()=>{
      pediment(f,11.748,12.409,ridge-12.409,.066,m.block,m.brown)
      pediment(f,8.797,12.441,3.918,5.131,m.cream,m.brown)
      B(0,11.874,2.553,17.241,.548,5.278,m.oxide)
      B(0,11.584,2.491,16.858,.119,5.187,m.stone)
      B(0,12.261,2.554,17.436,.264,5.131,m.brown)
      f.part(function ionicColumns(){
         for(let u of [-7.11,-2.672,2.672,7.11])fluted(f,u,4.378,0,11.557,.684)
      })
      f.part(function entranceBays(){
      for(let s of both){
         B(s*4.401,14.423,2.533,9.656,.143,5.381,m.steel,0,0,-s*.42)
         const x=s*4.807
         B(x,4.689,.228,3.112,.191,.355,m.stone)
         for(let j of both)B(x+j*1.192,2.271,.193,.209,3.994,.386,m.stone)
         archWindow(f,x,0,5.616,9.003,1.054,6)
         const u=s*9.463
         archWindow(f,u,0,1.636,3.582,.931,4,false)
         archWindow(f,u,0,6.517,9.453,.922,5)
         if(near){
            pediment(f,1.671,4.604,.533,.326,m.oxide,m.brown,true)
            for(let j=0;j<10;j++)B(x+s*1.201,.49+j*.389,.351,.307,.327,.317,j%2?m.brown:m.stone)
            lantern(f,x+s*1.549,3.449,.531,.931)
            B(x,5.398,.227,3.04,.091,.471,m.sand)
            const v=s*3.311
            B(v,13.912,5.193,1.132,1.129,.238,m.oxide,0,0,pi*.25)
            B(v,13.912,5.287,1.044,1.044,.166,m.sand,0,0,pi*.25)
            sign(f,s<0?1:2,v,13.912,5.386,.918,.918)
            f.wheel(v,13.912,5.398,.48,.086,m.stone,18)
            for(let j=0;j<4;j++){
               const a=j*pi*.5
               f.ball(v+.612*sin(a),13.912+.612*cos(a),5.416,.136,.119,.113,m.stone)
            }
            B(8.239*s,12.953,5.143,.572,1.017,.634,m.brown)
            B(8.239*s,13.495,5.143,.672,.143,.786,m.stone)
         }
      }
      })
      f.part(function palladian(){
      // Triple-light Palladian window and its reveals.
      archWindow(f,0,0,3.307,9.099,1.486,8)
      for(let s of both){
         const x=s*2.558
         B(x,6.391,.133,1.548,5.957,.267,m.window)
         for(let j of both)B(x+j*.75,6.347,.199,.217,6.182,.467,m.stone)
         B(x,9.311,.207,1.937,.227,.547,m.brown)
         if(near){
            for(let j of both)B(x+j*.254,6.261,.327,.039,5.96,.077,m.brown)
            for(let j=1;j<9;j++)B(x,3.381+.645*j,.329,1.404,.043,.079,m.stone)
            B(x,3.344,.222,1.783,.169,.527,m.brown)
         }
      }
      })
      f.part(function memorial(){montgomery(f)})
      if(!near)return
      f.part(function statue(){
      saint(f)
      B(0,16.576,5.161,.593,.339,.628,m.brown)
      solid(0,5.162,16.687,.268,.231,.111,m.oxide,11)
      f.ball(0,17.064,5.154,.134,.177,.149,m.brown)
      for(let x of [-7.827,-5.66,-3.186,-.063,3.247,5.739,7.82]){
         B(x,11.473,2.295,.198,.139,4.546,m.brown)
         if(full)B(x,11.408,2.293,.149,.064,4.61,m.stone)
      }
      for(let s of both){
         const x=7.806*s
         B(x,1.383,.344,.74,1.722,.114,m.black)
         sign(f,3,x,1.357,.416,.644,1.441)
      }
      })
   })
}


function clockFace(f,x,y,z,r){
   const {G,R,m,net,near,wheel,line,drop}=f
   G(x,y,z,0,()=>{
      R(0,0,-.131,0,0,.033,r,m.zincMetal,near?28:15)
      net(near?40:17,1,(t,q)=>{
         const a=t*tau,u=q*sin(a),v=q*cos(a)
         return [u*r,v*r,.037,(.5+.485*u)/3,(2.5+.485*v)/3]
      },m.panels)
      if(near){
         wheel(0,0,.041,r*1.019,.063,m.silver,32)
         for(let [a,l] of [[1.133,r*.596],[-1.115,r*.839]]){
            line([-.179*cos(a),-.179*sin(a),.081],[l*cos(a),l*sin(a),.081],.034,.078,m.letters)
            drop(l*.88*cos(a),l*.88*sin(a),.109,.082,.211,.039,m.letters,a-H)
         }
         f.ball(0,0,.112,.148,.151,.068,m.letters)
         for(let s of both){
            line([s*r*1.176,.49*r,0],[0,r*1.203,0],.654,.164,m.zincMetal)
            wheel(s*r*1.109,.121,.056,.281,.117,m.silver,11)
            wheel(s*r*.937,-.702,.029,.212,.102,m.zincMetal,11)
            for(let j=0;j<7;j++){
               const a=.417+j*.147
               drop(s*r*sin(a),-r*cos(a),.152,.084,.151,.058,m.silver,-s*a)
            }
         }
      }
   })
}
function steeple(f){
   const {G,B,m,near,full,R,solid,lathe,line}=f
   G(-16.194,0,0,0,()=>{
      B(0,19.722,0,6.598,7.916,6.619,m.field)
      for(let h of [17.547,17.818,23.406,23.684,24.002])B(0,h,0,7.343,.273,7.382,h<23?m.stone:m.zincMetal)
      for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
         for(let s of both){
            B(s*2.821,20.553,3.347,.851,5.358,.418,m.brown)
            if(near)for(let i=0;i<12;i++)B(s*2.85,18.096+i*.429,3.456,i%2?.68:.926,.403,.401,i%2?m.oxide:m.stone)
         }
         B(0,20.306,3.327,2.741,3.941,.22,m.oxide)
         B(0,19.931,3.466,2.111,2.723,.118,m.ash)
         R(0,21.162,3.391,0,21.162,3.512,1.056,m.ash,16)
         bead(f,0,21.182,3.544,1.158,1.152,.259,.241,m.brown)
         B(0,18.642,3.433,2.689,.206,.395,m.stone)
         if(near){
            for(let i=0;i<16;i++){
               const y=18.801+i*.212,w=2.14*sqrt(max(0,1-max(0,y-21.164)**2/1.19))
               B(0,y,3.561,w,.117,.141,m.oxide,0,.401)
            }
            for(let k of both)B(k*1.129,19.915,3.571,.171,2.76,.237,m.brown)
         }
         pediment(f,4.106,24.003,1.371,3.601,m.silver,m.sand,true)
         clockFace(f,0,25.877,3.237,1.441)
      })
      // Octagonal timber and metal stages above the sandstone tower.
      for(let [base,h,r] of [[24.08,9.724,3.046],[33.736,8.683,2.184]]){
         const upper=base>32
         G(0,0,0,pi/8,()=>{
            solid(0,0,base,h,r,r,m.zincMetal,8)
            solid(0,0,base+h-.541,.291,r*1.032,r*1.111,m.silver,8)
            solid(0,0,base+h-.276,.372,r*1.113,r*1.239,m.zincMetal,8)
            solid(0,0,base+.113,.493,r*1.176,r*1.057,m.steel,8)
         })
         for(let i=0;i<8;i++)G(0,0,0,i*pi*.25,()=>{
            const y=base+(upper?1.841:3.566),top=base+h-2.217,u=r*.921
            const w=.484*r
            B(0,(y+top)*.5,u+.026,w,top-y,.102,m.coal)
            R(0,top,u-.033,0,top,u+.103,.5*w,m.coal,16)
            bead(f,0,top,u+.067,w*.563,w*.571,.138,.161,m.silver,11)
            B(0,y,u+.079,.686*r,.18,.277,m.silver)
            const x=.357*r
            if(near){
               const n=upper?12:10
               for(let j=0;j<n;j++)B(0,y+.201+j*(top-y)/n,u+.117,w,.166,.136,m.steel,0,.393)
               lathe(x,u+.123,y-.856,[[0,.181],[.167,.26],[.241,.241],[.437,.147],[top-y+1.846,.153],[top-y+2.081,.288],[top-y+2.271,.298]],m.silver,9)
               for(let s of both)B(s*w*.521,(y+top)*.5,u+.131,.102,top-y,.111,m.frost)
               for(let j=-2;j<=2;j++)B(j*r*.146,base+h-.673,u+.206,.161,.213,.364,m.steel)
            }else f.col(x,u+.073,y-.676,base+h-.523,.147,m.silver,7)
         })
      }
      solid(0,0,42.424,.577,2.584,2.242,m.silver,8)
      solid(0,0,42.969,16.441,2.244,.193,m.zincMetal,8)
      if(near)for(let j=0;j<8;j++){
         const a=j*pi/4
         R(2.247*sin(a),42.953,2.247*cos(a),.192*sin(a),59.411,.192*cos(a),.039,m.silver,6)
      }
      solid(0,0,59.406,.257,.247,.166,m.letters,9)
      solid(0,0,59.652,top-59.652,.071,.045,m.letters,9)
      f.ball(0,60.079,0,.317,.321,.317,m.letters)
      B(0,61.44,0,2.235,.082,.104,m.letters)
      B(.769,61.411,0,.609,.431,.083,m.letters)
      f.drop(-1.012,61.448,0,.153,.391,.076,m.letters,H)
      f.ball(0,62.594,0,.081,.093,.082,m.letters)
   })
}
function build(k,t,lod){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const m=palette(k,stage),f=window.StPaulNave.workshop(k,t,m)
   f.land=terrain(k)
   f.part=stage
   f.garden=!lod&&window.Downtown?.gardenAssets?.(k)
   stage(function paving(){if(t.supplyApron)entranceCourt(f)},function chapelShell(){shell(f)},function veseyWindows(){sideWall(f,-1)},
      function fultonWindows(){sideWall(f,1)},function westPorch(){westFront(f)},
      function broadwayPorch(){portico(f)},function chapelTower(){steeple(f)})
   stage(function shellFinish(){if(!lod)k.flush()},function chapelLawn(){ground(f)},function churchyardGate(){
      for(let [a,b] of gates)gate(f,a,b)
      if(!lod)for(let [j,z] of [-9.162,9.172].entries()){
         f.G(yard.east,0,z,H,()=>{
            f.B(0,1.13,.089,1.039,1.322,.111,m.black)
            sign(f,j?3:8,0,1.126,.151,.997,1.267)
         })
      }
   })
   for(let [a,b] of fences)stage(function chapelRail(){churchyardFence(f,a,b)})
   const run=lod?114:36
   for(let i=0;i<stones.length;i+=run)stage(function graveMarkers(){markers(f,i,min(stones.length,i+run))})
   stage(function pathMargins(){foliage(f)},function stoneUrns(){monuments(f)},function bellOfHope(){hope(f)},function shadedGrove(){churchyardTrees(f)})
}
window.StPaulGrounds={build,walk,block,mask:yardPoint,paths,bellX}
})()
