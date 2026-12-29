// AMNH, NYC Block 1130 lot 1. X north along Central Park West. See research/amnh.md.
;(()=>{
const {sin,cos,min,max,PI,hypot,abs,sqrt,atan2,floor}=Math,Tau=2*PI,sides=[-1,1]
const C=20.1,HZ=86,F=8.55,A=3.094,L=5.822,Z=122
const rail=[1.63,5.32,9.04,12.73,16.43,20.12],upper=[1.78,5.43]
const clamp=u=>min(1,max(0,u))
const stair=z=>A+(L-A)*clamp((Z-z)/5.76)+(F-L)*clamp((108.78-z)/5.76)
const flower=[-115.32,-.71]
function maskTree(X,Z){
 if(abs(X+1569)>160||abs(Z+6715)>184)return false
 const dx=X+1569.021,dz=Z+6715.051
 const x=-.062705*dx-.998032*dz,z=.998032*dx-.062705*dz
 return (x> -8&&x<49&&z>=64&&z<122)||(x> -132&&x< -86&&z> -26&&z<25)||(x>90&&x<169&&z> -10&&z<20)||(x>3&&x<35&&z> -126&&z< -68)||(x>=35&&x<46&&z> -101&&z< -67)
}
const southWidth=(x)=>11.92+clamp((-x-94.71)/10.5)*1.14
const shells=[]
// North forecourt is offset to the east of the crossing. The outer
// stationing follows the curved service drive and the two surveyed paths.
const northZero=90.79,northAxis=7.12
const northPath=[
 [0,-20.448,20.437],[4.5,-18.662,18.643],[9,-14.289,15.886],
 [15,-13.56,14.263],[21,-13.831,13.042],[26,-13.047,12.247],
 [30,-11.138,11.971],[33,-7.423,11.822],[36,-4.474,11.561],
 [39,-1.68,11.329],[42,.193,11.231],[45,1.988,10.99],
 [48,3.462,10.964],[51,4.613,10.905],[54,5.276,10.858],
 [60,6.334,10.53],[66,6.535,10.47],[73,6.524,10.479],[76.29,6.177,10.573]
]
const northSeats=[[-1,13.745,19.812],[-1,21.17,25.779],[1,13.468,18.472],[1,23.163,29.667]]
const northGuides=[[-8.371,5.384,.258,1],[6.139,6.018,-.117,2],[-6.481,28.213,.418,2]]
function northEdge(s,d){
 const j=s<0?1:2
 for(let i=1;i<northPath.length;i++){
    const a=northPath[i-1],b=northPath[i]
    if(d<=b[0])return a[j]+(b[j]-a[j])*clamp((d-a[0])/(b[0]-a[0]))
 }
 return northPath[northPath.length-1][j]
}
function northGround(x,d,grade){
 const y=grade(northZero+d,northAxis-x)+.029
 const t=clamp((14.871-abs(x))/4.17)
 return y+(1.337-y)*clamp((7.464-d)/5.62)*t*t*(3-2*t)
}
function roseFixed(x,z){
 const d=x-northZero,u=northAxis-z
 if(d<-.385||d>29.914||abs(u)>22.399)return false
 if(d<.427)return true
 if(d<2.421&&abs(u)>12.884&&abs(u)<21.288)return true
 for(const [t,v] of northGuides)if(abs(t-u)<.431&&abs(v-d)<.312)return true
 for(const [s,a,b] of northSeats)if(d>=a&&d<=b&&abs(northEdge(s,d)+s*.336-u)<.331)return true
 return false
}
const westAxis=17.91,westZero=-94.53
const westSeats=[[-1,6.44,10.41],[-1,19.687,24.58],[1,7.642,13.68],[1,17.252,23.371]]
const westGuides=[[-7.692,5.77,.322,1],[6.727,5.336,-.381,0]]
let museumGrade
function gilderEdge(s,d){
 const r=clamp((23.247-d)/17),f=r*r*(3-2*r)
 return s<0?-5.678-8.319*f-1.839*Math.exp(-((d-17.1)**2)*.067):
    5.76+7.718*f+.394*sin(d*.361)
}
function gilderGround(x,d,grade){
 const y=grade(westAxis-x,westZero-d)-.087
 const w=clamp((13.17-abs(x))/4.519)*clamp((12.844-d)/7)
 return y+(1.643-y)*w
}
function lobbySeats(x,z){
 const v=westZero-z,u=westAxis-x
 if(v<4.71||v>25||abs(u)<5.395||abs(u)>15.557)return false
 if(v<6.41&&westGuides.some(([x,z])=>abs(u-x)<.45&&abs(v-z)<.314))return true
 for(const [s,a,b] of westSeats)if(v>=a&&v<=b&&abs(gilderEdge(s,v)+s*.337-u)<.337)return true
 return false
}
function walk(x,z,eye){
 if(window.AmnhOcean?.owns(x,z,eye))return window.AmnhOcean.walk(x,z,eye)
 const wing=window.AmnhFossils
 if(wing&&wing.owns(x,z,eye))return wing.walk(x,z,eye)
 const nd=x-northZero,nu=northAxis-z
 if(museumGrade&&nd>=.314&&nd<76.29&&nu>northEdge(-1,nd)&&nu<northEdge(1,nd))return northGround(nu,nd,museumGrade)
 const wd=westZero-z,wu=westAxis-x
 if(museumGrade&&wd>=2.186&&wd<30.814&&wu>gilderEdge(-1,wd)&&wu<gilderEdge(1,wd))return gilderGround(wu,wd,museumGrade)
 if(museumGrade&&x>27.98&&x<50.57&&z> -112.02&&z< -77.54){
    if(x<45.918&&abs(z+109.116+.023*(x-28.04))<2.415)return museumGrade(x,z)-.113
    if(z> -109.529&&abs(x-45.913-.06948*(z+109.527))<2.409)return museumGrade(x,z)-.096
 }
 const a=abs(z+.71)
 if(x< -89.33&&x>=-105.34&&a<15.91){
   if(x>=-94.71)return 9.238
   if(abs(a-southWidth(x))<2.41)return 9.238-6.791*clamp((-x-94.71)/10.5)
 }
 const u=abs(x-C)
 if(u<18.29&&z>HZ-10.21&&z<HZ+10.21)return F
 if(u<7.35&&z>=HZ+10.21&&z<=103.02)return F
 if(u<=21.49&&z>103&&z<=Z+.16&&(u<=7.29||z>=108.79))return stair(z)
 return null
}
function block(x,z,eye){
 if(window.AmnhOcean?.owns(x,z,eye))return window.AmnhOcean.block(x,z,eye)
 if(x< -134||x>174||z< -126||z>123)return false
 const wing=window.AmnhFossils
 if(wing&&wing.owns(x,z,eye))return wing.block(x,z,eye)
 if(lobbySeats(x,z))return true
 // A projected NYC wall alone would block the same path four floors
 // above it. Keep that ring solid except within the two visitor areas.
 for(const {a,l,t,r,b} of shells)if(x>l&&x<r&&z>t&&z<b&&CityGeo.contains(a,x,z))return true
 const u=abs(x-C)
 if(u<18.29&&z>HZ-10.21&&z<HZ+10.21)return !!window.AmnhHall?.block(x-C,z-HZ)
 if(u<7.15&&z>=96.21&&z<=103.04){
   if(z<97.25&&min(u,abs(u-4.41))>1.24)return true
   return u>6.93
 }
 if(z>74&&z<=108.86&&u<28.44){
   if(u<7.05&&z>103.04)return upper.some(t=>abs(t-u)<.163)&&z>102.74&&z<109.15
   return z<108.84
 }
 if(z>108.81&&z<122.31&&u<22.87){
   if(u>21.12)return true
   if(z>115.91&&rail.some(t=>abs(t-u)<.145))return true
   if(z<109.42&&upper.some(t=>abs(t-u)<.168))return true
   if(abs(u-19.4)<.77&&abs(z-111.6)<.85)return true
   if(abs(u-6.84)<.452&&abs(z-113.87)<.353)return true
   if((abs(u-12.1)<2.54||abs(u-17.52)<2.14)&&z<109.87)return true
   return false
 }
 if(x< -85&&x> -123){
   if(hypot(x-flower[0],z-flower[1])<6.74)return true
   const a=abs(z+.71)
   if(x> -105.42&&a<16.52){
     if(x<=-94.71)return abs(a-southWidth(x))>2.377
     if(x> -89.53||a>15.63)return true
     return a<8.62&&x< -93.15
   }
 }
 if(z< -62&&z> -96.793&&abs(x-18.1)<25.33)return true
 if(roseFixed(x,z))return true
 return false
}
const res=new WeakMap()
function build(k,b,lod=0){
 const {T,box:B,plane:plain,group:G,rod:R,sphere:S}=k
 let random=k.rng(193501),sequence=0
 let levels=res.get(k.shared)
 if(!levels){levels=[[],[],[]];res.set(k.shared,levels)}
 const materials=levels[lod]
 function cached(fn){const index=sequence++;return materials[index]||=fn()}
 const cream=0xe4dbcc,stone=0xbfb4a2,trim=0xd2c7b3,shade=0xa39688,brass=0xac8756,dark=0x293036,bronze=0x3c3930,glass=0x344047,rose=0xb68876,red=0x966554,rust=0x793a2c,slate=0x595451
 const near=lod===0,far=lod>1
 const h0=k.height?.(b.x,b.z)||0
 const grade=(x,z)=>(k.height?.(b.x+x*cos(b.ry)+z*sin(b.ry),b.z+z*cos(b.ry)-x*sin(b.ry))??h0+2.84)-h0
 const wing=near&&window.AmnhFossils
 // Excavate only the east lift lobby on 2. The fourth floor is fully
 // enclosed and its gallery shell replaces the inaccessible campus core
 // while the eye is there. Neither approach creates stacked floor faces.
 function mass(x,z,w,d,y,m,base=-1.8){
   const l=x-w/2,t=z-d/2,r=x+w/2,b=z+d/2
   if(!wing||l>=37.83||r<=23.91||t>=75.35||b<=61.85||y<8.26)return B(x,(base+y)*.5,z,w,y-base,d,m)
   const a=max(l,23.91),c=min(r,37.83),f=max(t,61.85),g=min(b,75.35)
   function piece(L,T,R,U,v=base,V=y){
     if(R-L>.001&&U-T>.001&&V-v>.001)B((L+R)/2,(v+V)/2,(T+U)/2,R-L,V-v,U-T,m)
   }
   piece(l,t,a,b);piece(c,t,r,b);piece(a,t,c,f);piece(a,g,c,b)
   piece(a,f,c,g,base,8.26);piece(a,f,c,g,12.69,y)
 }
 const post=(x,z,y,Y,r,m,n=10)=>R(x,y,z,x,Y,z,r,m,n)
 function tex(w,h,draw,e=0,repeat=0){
   return cached(()=>{
     const previous=random
     random=k.rng(193501+sequence*811)
     const map=k.tex(w,h,draw)
     random=previous
     if(repeat){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat*w/h)}
     return new T.MeshStandardMaterial({map,roughness:.72,emissiveMap:e?map:null,emissive:e?0xffffff:0,emissiveIntensity:e})
   })
 }
 function grit(c,w,h,d=4100){
   for(let j=0;j<d;j++){
     c.fillStyle=random()>.44?'#4b26131a':'#ffedd024'
     c.fillRect(random()*w,random()*h,random()*3+.38,random()*2+.3)
   }
 }
 function masonry(brown){
   if(!near)return brown?rose:trim
   return tex(384,256,(c,w,h)=>{
     c.fillStyle=brown?'#825a49':'#968e82';c.fillRect(0,0,w,h)
     const courses=brown?10:4,d=h/courses
     for(let j=0;j<courses;j++)for(let i=-1;i<(brown?5:3);i++){
       const l=w/(brown?5:3),x=i*l+(j%2)*l*.5,y=d*j
       c.fillStyle=brown?['#bc8770','#b58573','#b17e6d','#c2917d'][floor(random()*4)]:['#dad1c3','#d5cbbe','#d9cfc1','#d7cdbf'][floor(4*random())]
       c.fillRect(x+.76,y+.9,l-1.13,d-1.38)
       c.fillStyle='#fffbec55';c.fillRect(x,y+1,l-1,1.4)
     }
     grit(c,w,h,brown?9900:5100)
   },0,brown?.162:.155)
 }
 const granite=masonry(false),sandstone=masonry(true)
 function mesh(p,ix,color,uv=[]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,color)
 }
 function roof(x,z,w,d,y,h,m,taper=.7){
   const a=w*.5,b=d*.5,u=a*taper,v=b*taper
   const p=[x-a,y,z-b,x+a,y,z-b,x+a,y,z+b,x-a,y,z+b,x-u,y+h,z-v,x+u,y+h,z-v,x+u,y+h,z+v,x-u,y+h,z+v]
   mesh(p,[0,4,1,1,4,5,1,5,2,2,5,6,2,6,3,3,6,7,3,7,0,0,7,4,4,7,6,4,6,5],m)
 }
 function arch(x,y,z,r,w,d,m,n=13,a0=0,a1=PI){
   const step=(a1-a0)/n
   for(let i=0;i<n;i++){
     const a=a0+(i+.5)*step
     B(x+r*cos(a),y+r*sin(a),z,step*(r+w*.46),w,d,m,0,0,a-PI*.5)
   }
 }
 let letters,atlas,row=0
 function label(t,fg='#604e40',bg='#d2c5ac',fs=36,W=768,H=66,light=0){
   if(!letters){
     letters=tex(1024,512,c=>{atlas=c},.119)
     atlas||=letters.map.image.getContext("2d")
   }
   const c=atlas,w=W,h=H
   c.save();c.translate(0,row)
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle';c.font=fs+'px Georgia'
   c.fillStyle='#f7e4b944';c.fillText(t,w*.5,h*.55+1.4,w*.98)
   c.fillStyle=fg;c.fillText(t,w*.5,h*.55,w*.98);grit(c,w,h,480)
   c.restore()
   const a=(1-row/512),d=h/512;row+=h+2
   return {atlas:true,a,d,w:w/1024}
 }
 function P(x,y,z,w,h,m,...args){
   if(!m.atlas)return plain(x,y,z,w,h,m,...args)
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,.003+uv.getX(i)*(m.w-.006),m.a-m.d+.004+uv.getY(i)*(m.d-.008))
   g.translate(x,y,z);k.add(g,letters)
 }
 // Recessed sash windows with individually glazed transoms.
 const sash=far?glass:tex(256,512,(c,w,h)=>{
   c.fillStyle='#302d2c';c.fillRect(0,0,w,h)
   const sky=c.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#8c9fa4');sky.addColorStop(.47,'#68757b');sky.addColorStop(1,'#282727')
   for(let y=0;y<5;y++)for(let x=0;x<3;x++){
     const a=11+x*79,b=16+y*97
     c.fillStyle=sky;c.fillRect(a,b,74,93)
     c.fillStyle='rgba(5,9,14,'+(random()*.22+.17)+')';c.fillRect(a,b,74,93)
     c.fillStyle='#cfbaa55f';c.fillRect(a,b,1.3,92);c.fillRect(a,b,74,1)
   }
   c.fillStyle='#241e19';c.fillRect(0,202,w,14)
   grit(c,w,h,1300)
 },.049)
 function bay(x,y,z,w,h,arched=false,m=trim){
   if(far)return
   P(x,y,z+.034,w,h,sash)
   if(!near)return
   B(x,y-h*.5-.077,z+.124,w+.396,.155,.35,m)
   if(arched)arch(x,y+h*.5,z+.122,.5*w+.06,.174,.275,m,9)
   else B(x,y+h*.5+.095,z+.067,w+.24,.16,.279,m)
   for(let s of sides)B(x+s*(w*.5+.066),y,z+.081,.128,h,.181,m)
 }
 function lantern(x,y,z,r,h,m,n=20){
   const g=new T.ConeGeometry(r,h,n);g.translate(x,y+h*.5,z);k.add(g,m)
 }
 // Sanford's terrace contains 18 animal figures. Four original strips
 // share one atlas. The poses and the order are an interpretation.
 function wildlife(){
   const m=tex(1024,512,(c)=>{
      c.save();c.scale(2/3,2/3)
      const w=1536,h=768
      const lines=[['lion','panther','rhino','zebra'],['deer','wolf','moose','bear'],
                   ['zebra','panther','lion','rhino','panther'],['wolf','deer','bear','deer','moose']]
      function outline(path,fg='#c6b8a4',stroke='#766554',line=2){
         c.beginPath()
         for(let [i,p] of path.entries()){
            if(!i)c.moveTo(...p)
            else if(p.length===6)c.bezierCurveTo(...p)
            else if(p.length===4)c.quadraticCurveTo(...p)
            else c.lineTo(...p)
         }
         c.closePath();c.fillStyle=fg;c.fill();c.lineWidth=line;c.strokeStyle=stroke;c.stroke()
      }
      function grain(path,width=2,ink='#8a7868'){
         c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.moveTo(...path[0])
         for(let p of path.slice(1))p.length===2?c.lineTo(...p):c.quadraticCurveTo(...p)
         c.stroke()
      }
      function eye(x,y,rx,ry,ink){
         c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Tau);c.fill()
      }
      function beast(name){
         const antler=name==='deer'||name==='moose'
         const cat=name==='lion'||name==='panther'
         const horse=name==='zebra',tall=antler||horse
         const heavy=name==='rhino'||name==='bear'||name==='moose',lion=name==='lion'
         const z=name==='wolf',bear=name==='bear'
         const v=heavy?9:0
         const color=c.createLinearGradient(0,-46,2,32)
         color.addColorStop(0,'#e8dccc');color.addColorStop(.44,'#c9bba8');color.addColorStop(.81,'#a89a88');color.addColorStop(1,'#8f7e6d')
         if(!antler&&!bear){
            grain([[-57,-12],[-84,-20,-91,12],[-94,24,-109,16]],horse?14:6)
            grain([[-57,-13],[-83,-19,-90,9],[-94,22,-109,15]],2,'#e6d8be')
         }
         for(let s of sides){
            c.save();c.translate(s*37,0);c.scale(s,1)
            const jog=heavy?8:23
            outline([[-10,-4],[8,-5],[15,24],[14+jog,55],[17+jog,63],[4+jog,63],[2+jog,57],[-4,31]],'#9b8b75')
            c.restore()
         }
         outline([[-69,3],[-76,-11,-69,-29-v,-44,-27-v],[-9,-25-v,8,-25-v,33,-31-v],
           [57,-35-v,75,-18,62,6],[48,25+v,34,25+v,16,17+v],[-11,11+v,-29,16+v,-42,22+v],[-61,19+v,-69,5,-69,3]],color)
         const legs=heavy?21:13
         outline([[-54,-14],[-41,-8,-35,15],[-42,28,-54,34],[-57,56],[-47,60],[-46,64],[-68,64],
            [-68,57],[-67,34],[-74,13,-61,-6,-54,-14]],color)
         outline([[36,-12],[29,8,35,26],[48-legs*.5,53],[46-legs*.5,58],[50-legs*.5,64],[64,64],[64,60],[52,55],
           [55,32],[62,9,58,-4,49,-15]],color)
         grain([[-57,-24-v],[-22,-29-v,22,-26-v]],3,'#eaddca')
         if(tall){
            outline([[23,-24-v],[45,-39,57,-63,76,-59],[73,-35],[58,-8],[34,3]],color)
            if(horse){
               for(let i=0;i<7;i++)grain([[-57+i*14,-25],[-49+i*14,-14,-44+i*14,13]],5)
               for(let i=0;i<4;i++)grain([[42+i*5,-38-i*5],[64+i*5,-18-i*6]],4)
            }
            if(antler)for(let i=0;i<2;i++){
               const t=i*18-6
               grain([[71+t,-49],[68+t,-69,41+t,-65],[24+t,-67,19+t,-77]],heavy?8:4)
               for(let j=0;j<3;j++)grain([[36+t+j*12,-64],[32+t+j*12,-76+j]],heavy?5:3)
            }
         }
         if(lion)for(let i=0;i<13;i++){
            const a=i*Tau/13
            eye(67+24*cos(a),-21+22*sin(a),12,13,'#95826b')
            eye(67+23*cos(a),-21+21*sin(a),9,11,'#c3b49d')
         }
         c.save();c.translate(tall?73:heavy?68:74,tall?-47:heavy?-14:-22)
         if(bear)eye(-8,-12,7,8,'#958366')
         if(!bear&&name!=='rhino')outline([[-11,-4],[-17,-22],[0,-9]],'#aa987f')
         const snout=z?11:cat?0:8
         outline([[-16,-8],[-4,-18,12,-16,21,-4],[31+snout,5],[30+snout,14],[11,16],[-4,10],[-18,4]],color)
         if(name==='rhino')outline([[16,-6],[28,-9,39,-27],[37,-7],[32,4]],'#cabaa6')
         eye(9,-4,3.2,2.4,'#655442');eye(29+snout,6,3,3,'#655442')
         grain([[29+snout,11],[10,10]],1.75)
         c.restore()
      }
      c.fillStyle='#c4b9a7';c.fillRect(0,0,w,h)
      for(let [id,list] of lines.entries()){
         c.save();c.translate(0,id*192)
         c.fillStyle='#b4a995';c.fillRect(3,1,w-6,189)
         c.fillStyle='#d8cfbd';c.fillRect(7,8,w-15,174)
         c.fillStyle='#c2b6a2';c.fillRect(11,11,w-23,166)
         c.fillStyle='#e6dac9';c.fillRect(16,168,w-32,4)
         c.fillStyle='#938573';c.fillRect(16,172,w-32,2)
         const span=w/list.length
         for(let [i,name] of list.entries()){
             c.save();c.translate(span*(i+.5),103);c.scale((i<2?1:-1)*span/288,.98)
             beast(name);c.restore()
         }
         if(id<2){
            for(let i=0;i<26;i++){
               const t=i*Tau/26,x=w*.5+49*sin(t),y=94+49*cos(t)
               c.save();c.translate(x,y);c.rotate(-t+.632)
               eye(0,0,6,15,'#776956');eye(.6,-2,4.5,12,'#bcb099')
               c.restore()
            }
         }
         c.restore()
      }
      grit(c,w,h,8316);c.restore()
   })
   m.name='Roosevelt terrace · fauna'
   m.bumpMap=m.map;m.bumpScale=.057
   function face(x,y,z,a,index,w,h){
      G(x,y,z,a,()=>{
         const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
         for(let j=0;j<4;j++)uv.setXY(j,.003+.994*uv.getX(j),(3-index)*.25+.002+.246*uv.getY(j))
         k.add(g,m)
         for(let s of sides){
            B(0,s*(h*.5+.047),.016,w+.223,.098,.083,stone)
            B(s*(w*.5+.043),0,.018,.111,h,.095,trim)
         }
         B(0,h*.5+.153,.025,w+.319,.094,.117,cream)
      })
   }
   for(let s of sides){
      face(s*14.641,7.191,108.856,0,s<0?0:1,12.372,1.961)
      face(s*22.849,5.26,115.08,s*PI*.5,s<0?2:3,12.807,1.874)
   }
 }
 function rooseveltStone(){
    const mat=tex(512,256,(c,w,h)=>{
       c.fillStyle='#8a7f73';c.fillRect(0,0,w,h)
       for(let i=0;i<4;i++)for(let j=-1;j<4;j++){
          const x=j*128+i%2*64,y=i*64
          c.fillStyle=['#cac0af','#c9bfb4','#c6bdaf','#c5b9ac','#cdbfb0'][floor(random()*5)]
          c.fillRect(x+.672,y+.51,127.036,63.185)
          c.fillStyle='#f8f4e997';c.fillRect(x+.936,y+.742,126.09,.982)
          c.fillStyle='#7565505f';c.fillRect(x+126.102,y+.682,1.396,61.813)
          const wear=c.createLinearGradient(x,y,x,y+63)
          wear.addColorStop(0,'#5e524435');wear.addColorStop(.266,'#9b857450')
          wear.addColorStop(.511,'#ae9e8828');wear.addColorStop(.927,'#f9ead928')
          wear.addColorStop(1,'#725b4b49')
          c.fillStyle=wear;c.fillRect(x+1,y+1,126,62)
       }
       grit(c,w,h,5991)
    },0,.133)
    return mat
 }
 function metalOutline(){
   // Oval footprint of the former equestrian group on the landing.
   const bronzePlate=tex(512,320,(c,w,h)=>{
      c.fillStyle='#594932';c.fillRect(0,0,w,h)
      for(let i=0;i<7;i++){
         c.strokeStyle=i%2?'#796342':'#c39e69';c.lineWidth=1.347
         c.strokeRect(8+i*1.8,8+i*1.8,w-16-i*3.6,h-16-i*3.6)
      }
      c.textAlign='center'
      for(let [t,y,f] of [['THEODORE ROOSEVELT',74,34],['1858    •    1919',121,25],
         ['GOVERNOR OF NEW YORK',174,20],['PRESIDENT OF THE UNITED STATES',213,20],['NATURALIST     •     AUTHOR',263,17]]){
         c.font=f+'px Georgia';c.fillStyle='#282219';c.fillText(t,257,y+2,446)
         c.fillStyle='#c8ad76';c.fillText(t,256,y,446)
      }
      grit(c,w,h,5171)
   })
   B(0,L+.031,112.411,1.193,.025,.793,0x4e3c2c)
   P(0,L+.047,112.411,1.152,.733,bronzePlate,0,-PI/2)
   for(let s of sides){
      const x=s*22.09,y=L+.961
      B(x,y-.021,122.192,1.519,.171,.172,0xd2c4b3)
      B(x,4.97,122.083,1.237,2.378,.119,0xbeb2a1)
      for(let d of sides){
         B(x+d*.648,4.967,122.12,.079,2.516,.097,trim)
         B(x,4.967+d*1.226,122.12,1.352,.077,.097,trim)
      }
   }
 }
 function rooseveltVisitors(){
    for(let s of sides){
       visitorGuide(s*6.84,113.87,L,-s*.163,s<0?1:3)
       for(let x of [11.438,12.437,17.205])museumGuest(x*s,109.396,s*.069,L,.517,x>12?.223:-.185,true)
    }
    for(let [x,d,a] of [[-15.641,112.847,2.315],[-14.739,112.254,-.821],
       [-9.306,114.459,-2.61],[10.137,111.972,.425],[10.585,112.913,-2.681],[14.395,113.291,2.987],
       [2.759,114.868,-2.41],[-2.816,110.577,2.823],[-2.527,101.761,3.017],[2.345,100.338,-2.896]])
       museumGuest(x,d,a,d>108?L:F,0,.052,false)
 }
 function terraceBeds(){
    if(!near)return
    const plant=window.CityBotanical?.(k,{name:'Roosevelt Memorial gardens',seed:19361,fine:false})
    const rand=k.rng(32625)
    for(let [A,V] of [[-41.68,-3.65],[43.794,78.972]]){
       const n=Math.ceil((V-A)/1.53)
       for(let i=0;i<n;i++){
          const x=A+(V-A)*(i+.5)/n,d=120.877,h=grade(x,d)
          const gap=(x>-8&&x<1)||(x>40&&x<48)
          if(!gap){
             B(x,h-.154,d,.978*(V-A)/n,.419,.385,granite)
             B(x,h+.076,d,(V-A)/n-.014,.081,.447,stone)
          }
          if(plant&&!gap){
             const z=119.684-rand()*.482,y=grade(x,z)-.19
             plant.add('laurel',x,y,z,1.563+rand()*.817,.59+rand()*.482,0x789460)
             if(i%2===0)plant.add('hydrangea',x+.695,y,z-.711,1.804,.936,0xbfc6c9)
          }
       }
    }
    plant?.flush()
 }
 // The 32 upturned ends use one swept profile instead of overlapping
 // capped cylinders. This keeps the entire entrance in one paint batch.
 function railTurn(x,y,z,s){
    const p=[],ix=[],n=6
    function ring(a,l){
       const j=p.length/3
       for(let i=0;i<n;i++){
         const t=Tau*i/n,r=.087+.043*cos(t)
         p.push(x+.043*sin(t),y-.087+r*cos(a)-l,z+s*(.246+r*sin(a)))
         if(j){
           const k=j+i,b=j+(i+1)%n
           if(s===1)ix.push(k-n,k,b,b,b-n,k-n)
           else ix.push(k-n,b-n,b,b,k,k-n)
         }
       }
    }
    ring(0,0)
    for(let i=1;i<=5;i++)ring(i*PI/10,0)
    ring(PI/2,.112)
    const j=p.length/3-n
    for(let i=1;i<n-1;i++)s===1?ix.push(j,j+i+1,j+i):ix.push(j,j+i,j+i+1)
    mesh(p,ix,bronze)
 }
 const face=k.section||B
 function forecourt(){
   const stairFinish=near?rooseveltStone():stone
   function steps(d,w,start,end,outer){
     const len=5.76,count=near?16:far?1:7
     for(let j=0;j<count;j++){
       const y=start+(end-start)*(j+1)/count,z=d-(j+.5)*len/count
       B(0,y-.493,z,2*w+(near&&!outer&&j%2?.014:0),.951,len/count+.008,j%3===2?0xc8bfb1:0xccc4b8)
       if(near){
          const top=new T.PlaneGeometry(w*2,len/count-.011),uv=top.attributes.uv
          for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*2*w+(j%2)*.941,(j%4)*.946+.047+uv.getY(i)*.836)
          top.rotateX(-PI*.5);top.translate(0,y+.007,z);k.add(top,stairFinish)
          face(0,y-.023,z+len/count*.5,2*w,.05,.044,0xd2c5b5,28)
          face(0,y-.065,z+len/count*.5+.004,2*w,.031,.023,0x988e81,28)
          face(0,y+.013,z+len/count*.5-.076,2*w,.006,.018,0xac9c8b,52)
       }
     }
     const posts=outer?rail:upper
     if(near)for(let a of posts)for(let s of sides){
       const x=a*s
       for(let j=0;j<=4;j++){
         const Y=start+(end-start)*j/4,Z=d-j*len*.25
         post(x,Z,Y-.073,Y+.926,.034,bronze,7)
         post(x,Z,Y+.011,Y+.136,.061,0x584936,7)
         if(j===0||j===4){
            post(x,Z,Y+.122,Y+.176,.067,0x786044,8)
            post(x,Z,Y+.847,Y+.932,.054,0x67533e,7)
         }
       }
       R(x,start+.93,d+.124,x,end+.93,d-len-.124,.044,bronze,8)
       R(x,start+.956,d+.124,x,end+.956,d-len-.124,.019,0x8f7553,6)
       R(x,start+.432,d+.124,x,end+.432,d-len-.124,.031,bronze,5)
       for(let [y,z,a] of [[start+.93,d+.124,1],[end+.93,d-len-.124,-1]]){
         R(x,y,z,x,y,z+a*.246,.043,bronze,7)
         railTurn(x,y,z,a)
       }
     }
   }
   mass(0,112.506,43.18,7.452,L,granite)
   mass(0,105.89,14.23,5.78,L-.05,stone)
   mass(0,119.11,42.8,5.76,A-.15,shade)
   steps(Z,21.45,A,L,true)
   steps(108.78,7.04,L,F,false)
   if(near){
     P(0,L+.012,112.509,42.79,7.368,stairFinish,0,-PI/2)
     P(0,F+.004,100.167,13.872,5.617,stairFinish,0,-PI/2)

     for(let s of sides){
       B(s*1.63,L+.022,112.32,.044,.012,3.397,brass)
       for(let j=0;j<21;j++){
         const a=(j+.5)*PI/21
         B(1.63*cos(a),L+.022,112.32+s*(1.697+1.63*sin(a)),.253,.012,.044,brass,s*(PI*.5-a))
       }
     }
   }
   for(let s of sides){
     mass(s*22.09,115.16,1.47,13.78,L+.88,granite)
     B(s*22.1,L+.983,115.16,1.595,.206,14,trim)
     mass(s*14.572,105.28,14.988,7.04,F-.28,granite)
     B(s*14.55,F-.135,105.32,15.15,.315,7.29,trim)
     if(!far){
       for(let u of [12,17.52]){
         B(s*u,L+.435,109.33,4.15,.167,.89,cream)
         for(let x of sides)B(s*u+x*1.68,L+.166,109.31,.391,.39,.61,shade)
       }
       const x=19.42*s
       post(x,111.6,L,L+.413,.72,bronze,12);post(x,111.6,L+.41,L+.887,.542,bronze,12)
       post(x,111.6,L+.887,L+1.146,.34,bronze,12);post(x,111.6,L+1.1,L+22.05,.083,0xb2a68c)
       if(near){
         S(x,L+22.14,111.6,.138,.154,.138,brass)
         for(let j=0;j<7;j++)post(x,111.6,L+.13+j*.122,L+.18+j*.122,.68-j*.046,brass)
         for(let t of sides)post(x+t*.116,111.74,L+.983,L+21.975,.011,0x83664a,4)
         const p=[],uv=[],ix=[]
         for(let i=0;i<=17;i++){
           const u=i/17
           for(let j=0;j<=5;j++){
             const a=j/5,y=L+21.74-u*u*.78-2.32*a
             p.push(x+u*3.72,y,111.6+.39*sin(u*10+a*.72)*u);uv.push(u,1-a)
             let t=i*6+j
             if(i&&j)ix.push(t-7,t-6,t,t-7,t,t-1)
           }
         }
         mesh(p,ix,flag,uv)
       }
     }
   }
   if(near)stages(wildlife,metalOutline,rooseveltVisitors)
 }
 const flag=near?tex(380,200,(c,w,h)=>{
   c.fillStyle='#eee4d2';c.fillRect(0,0,w,h)
   c.fillStyle='#9d2733';for(let i=0;i<13;i+=2)c.fillRect(0,h*i/13,w,h/13)
   c.fillStyle='#182845';c.fillRect(0,0,152,108);c.fillStyle='#f3ede1'
   for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++)c.fillRect(9+j*25+(i%2)*12,5+i*12,5,5)
 }):null
 if(flag)flag.side=T.DoubleSide
 function ionic(x,z){
    // A swept flute profile avoids a halo of rods catching sunlight.
    // Slight entasis and a fillet at every cut define the column shaft.
    const levels=[[1.741,1.229],[2.055,1.229],[5.17,1.238],[12.671,1.202],[18.253,1.157],[18.547,1.176]]
    const p=[],ix=[],uv=[],n=24*4
    for(let [j,[h,r]] of levels.entries())for(let i=0;i<=n;i++){
       const a=i*Tau/n,w=j===0||j===5?0:[0,.034,.063,.034][i%4],v=p.length/3
       p.push(x+(r-w)*sin(a),F+h,z+(r-w)*cos(a))
       uv.push(i/n*6.719,h*.787)
       if(j&&i)ix.push(v-n-2,v-n-1,v,v,v-1,v-n-2)
    }
    mesh(p,ix,granite,uv)
    for(let [h,r,w,col] of [[.995,1.589,.136,shade],[1.359,1.473,.078,trim],[1.704,1.429,.095,shade],
       [18.431,1.391,.109,cream],[18.707,1.397,.067,shade],[18.771,1.487,.077,stone]])
          post(x,z,F+h,F+h+w,r,col,24)
    B(x,F+19.268,z,3.197,.299,2.842,cream)
    for(let d of sides){
       const X=x+d*1.148,Y=F+19.257,Z=z+1.613
       let prev
       for(let i=0;i<=19;i++){
          const a=i*Tau/13-.562,r=.074+.0172*i,pt=[X+d*r*cos(a),Y+r*sin(a),Z]
          if(prev)R(...prev,...pt,.043,0xddcfba,5)
          prev=pt
       }
       R(X,Y,z+1.13,X,Y,Z-.013,.343,0xb5a68f,13)
       R(X,Y,Z-.016,X,Y,Z+.041,.082,cream,9)
       B(x+d*1.71,F+19.534,z,.147,.143,3.238,trim)
    }
    for(let i=-4;i<=4;i++){
       const a=i*.201
       post(x+1.456*sin(a),z+1.456*cos(a),F+18.817,F+19.047,.091,cream,6)
    }
 }
 // Reserve the bottom part of the existing 1024 × 512 lettering sheet.
 // The other four entrance labels occupy rows 0–190. All of this stone
 // and lettering is a single draw and uses the same mip chain.
 function reliefPatch(x,y,z,w,h,l,t,W,H){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(l+2+uv.getX(j)*(W-4))/1024,1-(t+H-2-uv.getY(j)*(H-4))/512)
    g.translate(x,y,z);k.add(g,letters)
 }
 function inscribedStone(){
    if(!letters.userData.roosevelt){
       const c=atlas
       function stoneFace(l,t,w,h){
          const g=c.createLinearGradient(l,t,l,t+h)
          for(let [p,m] of [[0,'#9c9385'],[.07,'#c2b9ac'],[.42,'#d6ccbe'],[.96,'#d3c9ba'],[1,'#b6a998']])g.addColorStop(p,m)
          c.fillStyle=g;c.fillRect(l,t,w,h)
          c.save();c.translate(l,t);grit(c,w-3,h-2,w*2);c.restore()
       }
       function cut(t,x,y,w,f){
          c.font=f+'px Georgia';c.textAlign='center';c.textBaseline='middle'
          c.fillStyle='#fff9ef';c.fillText(t,x+.7,y+1.7,w)
          c.fillStyle='#625849';c.fillText(t,x,y,w)
       }
       c.save()
       stoneFace(0,196,656,250)
       for(let [t,y,w,f] of [
          ['S T A T E   O F   N E W   Y O R K   M E M O R I A L   T O',220,524,22],
          ['THEODORE ROOSEVELT',261,603,53],
          ['A GREAT LEADER OF THE YOUTH OF AMERICA',301,519,21],
          ['IN ENERGY AND FORTITUDE, IN THE FAITH OF OUR FATHERS',330,598,21],
          ['IN DEFENSE OF THE RIGHTS OF THE PEOPLE',357,494,21],
          ['IN THE LOVE AND CONSERVATION OF NATURE',386,529,21],
          ['AND OF THE BEST IN LIFE AND IN MAN',415,453,21]
       ])cut(t,328,y,w,f)
       for(let [name,l,w] of [['T R U T H',0,268],['K N O W L E D G E',275,466],['V I S I O N',748,276]]){
          stoneFace(l,450,w,62);cut(name,l+w*.5,483,w-14,55)
       }
       // Low sun on carved relief. Two standing figures flank the state
       // shield. On the other side a spreading eagle carries a striped shield.
       for(let s of sides){
          c.save();c.translate(s<0?752:934,286)
          const rim='#ede2d0',ink='#786958'
          function disk(x,y,r,m){c.fillStyle=m;c.beginPath();c.arc(x,y,r,0,Tau);c.fill()}
          function line(x,y,X,Y,d,m){c.strokeStyle=m;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
          function ornament(points){
             for(let [a,m] of [[2,ink],[-2,rim],[0,'#c0b3a2']]){
                c.beginPath();for(let p of points)c.lineTo(p[0]+a*.5,p[1]+a)
                c.closePath();c.fillStyle=m;c.fill()
             }
          }
          disk(0,0,89,'#8b7c6e');disk(0,2,86,rim);disk(0,1,82,'#b2a493');disk(0,0,70,ink);disk(0,2,68,'#a99a87')
          for(let i=0;i<42;i++){
             const a=i*Tau/42
             c.save();c.rotate(a)
             for(let d of sides){
                line(0,77,d*6,72,5,ink);line(0,75,d*6,71,3,rim)
             }
             c.restore()
          }
          for(let d of sides){
             c.save();c.scale(d,1)
             if(s<0){
                line(55,16,40,-38,5,ink);line(54,16,39,-38,2,rim)
                ornament([[24,32],[31,0],[24,-16],[38,-20],[41,-2],[48,29],[39,34]])
                for(let x of [32,36,40])line(x,1,x+2,26,1.6,rim)
                disk(30,-26,7,ink);disk(29,-28,6,rim)
                line(29,-10,17,-1,5,rim)
                ornament([[0,-39],[0,-51],[20,-47],[10,-39]])
             }else{
                for(let i=0;i<9;i++)ornament([[9,-8],[48+i*1.6,-41+i*6.6],[50+i*1.44,-34+i*6.6],[9,11]])
                line(12,17,34,29,5,rim)
                for(let i=0;i<4;i++)line(25,26,45+i,-2+i*8,2.5,rim)
                ornament([[0,21],[18,46],[0,50]])
                for(let i=0;i<5;i++)disk(i*6,-47+i,1.8,rim)
             }
             c.restore()
          }
          if(s>0)ornament([[-12,4],[-7,-23],[-22,-24],[-11,-31],[4,-31],[15,4]])
          else disk(0,-45,8,rim)
          ornament([[-21,-9],[21,-9],[18,19],[0,31],[-18,19]])
          line(-19,-2,19,-2,4,ink)
          if(s>0)for(let i=-2;i<=2;i++)line(i*6,0,i*6,24-4*abs(i),2.6,rim)
          else{
             disk(0,12,7,rim);line(-13,15,12,15,5,ink);line(-12,17,11,17,2,rim)
             line(-39,39,39,39,7,rim);line(-37,40,37,40,3,ink)
          }
          c.restore()
       }
       // Visitor information mounted on the two inner marble piers.
       // These remain clear of the three open visitor routes.
       for(let s of sides){
          c.save();c.translate(s<0?668:748,381)
          c.fillStyle='#142c32';c.fillRect(0,0,72,64)
          c.textAlign='left';c.font='bold 8px Arial';c.fillStyle='#e6e8df'
          c.fillText('American',7,10);c.fillText('Museum of',7,18);c.fillText('Natural History',7,26,57)
          c.fillStyle='#dbc295';c.fillRect(7,33,58,1.4)
          c.font='bold 12px Arial';c.fillStyle='#fff9ed'
          c.fillText(s<0?'Members':'Tickets',7,45,57)
          c.font='8px Arial';c.fillText(s<0?'Member line':'Admissions',7,56,57)
          c.restore()
       }
       c.restore();letters.userData.roosevelt=true
    }
    reliefPatch(0,F+27.19,102.166,14.58,4.945,0,196,656,250)
    for(let s of sides){
       face(7.309*s,F+27.19,102.2,.129,5.046,.114,trim,19)
       face(0,F+27.19+s*2.479,102.223,14.651,.127,.141,stone,28)
       reliefPatch(s*12.642,F+21.243,103.763,3.469,.895,s<0?0:748,450,s<0?268:276,62)
    }
    reliefPatch(0,F+21.243,103.763,9.011,1.071,275,450,466,62)
 }
 function medallion(x,y,s){
    const p=[x,y,102.386],ix=[],uv=[],n=36,l=s<0?752:934
    uv.push(l/1024,1-286/512)
    for(let i=0;i<n;i++){
       const a=Tau*i/n,u=cos(a),v=sin(a)
       p.push(x+1.526*u,y+1.526*v,102.313)
       ix.push(0,1+i,1+(i+1)%n)
       uv.push((l+88*u)/1024,1-(286-88*v)/512)
    }
    mesh(p,ix,letters,uv)
    for(let [r,a,z,Z,m] of [[1.525,1.614,102.313,102.374,cream],[1.614,1.688,102.374,102.091,shade]]){
       const p=[],ix=[]
       for(let i=0;i<n;i++){
          const u=cos(Tau*i/n),v=sin(Tau*i/n),j=i*2,k=(j+2)%(n*2)
          p.push(x+r*u,y+r*v,z,x+a*u,y+a*v,Z)
          ix.push(j,j+1,k+1,j,k+1,k)
       }
       mesh(p,ix,m)
    }
 }
 function memorialSash(x){
    // A heavy curved pediment above a recessed grille and bronze sill.
    P(x,F+3.17,102.208,3.279,4.638,museumGlass(false))
    for(let d of sides){
       face(x+d*1.739,F+3.144,102.278,.256,4.826,.431,stone,19)
       face(x+d*1.861,F+3.144,102.252,.149,4.681,.498,trim,19)
       face(x+d*1.639,F+3.19,102.436,.092,4.65,.174,cream,19)
       face(x+d*1.57,F+3.144,102.347,.084,4.612,.214,bronze,19)
       face(x+d*1.83,F+5.358,102.412,.428,.399,.617,trim,27)
       face(x+d*1.88,F+5.372,102.573,.283,.23,.324,cream,27)
    }
    for(let h of [.99,1.217,5.31])face(x,F+h,102.268,3.131,.063,.089,bronze,28)
    for(let [y,w,h,d,m] of [[.694,3.987,.174,.27,shade],[.824,4.263,.135,.507,cream],
        [5.571,4.33,.228,.61,stone],[5.779,4.587,.201,.773,trim],[5.909,4.863,.092,.849,cream]])
       face(x,F+y,102.096+d*.5,w,h,d,m,31)
    for(let j=-3;j<=3;j++)face(x+j*.394,F+3.199,102.347,.041,4.599,.119,bronze,19)
    for(let j=-4;j<=4;j++)face(x,F+3.23+j*.431,102.284,3.181,.052,.127,bronze,28)
    const p=[x,F+5.906,102.489],ix=[]
    for(let i=0;i<=14;i++){
       const a=(i-7)*.091
       p.push(x-3.921*sin(a),F+2.772+3.921*cos(a),102.492)
       if(i)ix.push(0,i,i+1)
    }
    mesh(p,ix,0xaa9d8e)
    for(let [r,h,d,m] of [[3.903,.134,.522,trim],[4.042,.128,.732,cream]])arch(x,F+2.772,102.297,r,h,d,m,13,.935,PI-.935)
 }
 function triumphDetail(){
    for(let i=-28;i<=28;i++){
       const x=i*.627
       face(x,F+22.173,104.632,.299,.244,.359,trim,27)
       face(x,F+29.773,103.046,.388,.18,.227,trim,27)
    }
    for(let a of [19.375,20.627,21.91,22.947]){
       const d=a<20?103.054:a<21?103.549:a<22?103.717:104.724
       face(0,F+a,d,36.57,.091,.192,a<22?stone:shade,28)
    }
    for(let s of sides){
       const x=s*12.609
       medallion(x,F+11.72,s)
       for(let u of [8.364,16.944])B(s*u,F+27.231,102.248,.111,4.602,.101,stone)
       for(let i=0;i<3;i++){
          const y=F+3.631+i*7.32,X=21.56*s
          P(X,y,101.146,2.388,4.35,museumGlass(false))
          for(let j of sides)B(X+j*.438,y,101.226,.061,4.37,.084,bronze)
          for(let j=-2;j<=2;j++)B(X,y+.765*j,101.211,2.407,.058,.124,bronze)
          B(X,y-2.527,101.297,3.413,.326,.721,trim)
       }
       memorialSash(x)
    }
 }
 // Each archivolt follows a radial profile. Its underside and extrados
 // turn in profile behind the adjacent stone rather than overlapping boxes.
 function arcBand(y,rings,m,n=28){
    const p=[],ix=[],q=rings.length
    for(let i=0;i<=n;i++){
       const u=cos(i*PI/n),v=sin(i*PI/n)
       for(let j=0;j<q;j++){
          const [r,z]=rings[j],b=p.length/3
          p.push(r*u,y+r*v,z)
          if(i&&j)ix.push(b-q-1,b-q,b,b-q-1,b,b-1)
       }
    }
    mesh(p,ix,m)
 }
 function doorFrieze(){
    const sign=label('','#e3c58a','#352f22',26,1024,56)
    const c=atlas,t='A M E R I C A N   M U S E U M   O F   N A T U R A L   H I S T O R Y'
    c.save();c.translate(0,row-58)
    const g=c.createLinearGradient(0,0,0,56)
    for(let [q,col] of [[0,'#131a18'],[.24,'#363c31'],[.53,'#4b4939'],[1,'#181f1b']])g.addColorStop(q,col)
    c.fillStyle=g;c.fillRect(0,0,1024,56)
    c.fillStyle='#a38652';c.fillRect(8,6,1008,1.6);c.fillRect(8,48,1008,1.6)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 29px Georgia'
    for(let [x,y,col] of [[514,31,'#090b08'],[513,29,'#a67f45'],[512,27,'#ffebbd']]){
       c.fillStyle=col;c.fillText(t,x,y,883)
    }
    for(let x of [40,984]){
       c.save();c.translate(x,28)
       for(let i=0;i<12;i++){
          c.rotate(PI/6)
          c.fillStyle='#ab8b4c';c.beginPath();c.ellipse(0,10,1.8,6,0,0,Tau);c.fill()
          c.fillStyle='#ffe0a1';c.fillRect(0,6,1.25,8)
       }
       c.fillStyle='#f7d994';c.beginPath();c.arc(0,0,5,0,Tau);c.fill()
       c.restore()
    }
    grit(c,1024,54,800);c.restore()
    P(0,F+4.087,97.167,13.85,.744,sign)
    // Cast bronze moldings above and below the gilded lettering.
    for(let [v,z,h,d,m] of [[3.589,97.373,.069,.213,0x684d32],[3.724,97.276,.064,.095,0xbf945d],
       [4.441,97.271,.067,.11,0x92754b],[4.492,97.411,.037,.301,0xe4c589],[4.607,97.392,.159,.282,0x493c2d],
       [4.741,97.39,.105,.371,0x937046],[4.835,97.33,.097,.557,0xb49365]]){
       face(0,F+v,z,13.942,h,d,m,28)
    }
    for(let j=-27;j<=27;j++)face(j*.25,F+4.591,97.538,.135,.129,.181,0xb99a66,27)
 }
 function archStone(){
    const y=F+11.73
    // Separate the stone face from the square coffers inside the vault.
    const p=[],uv=[],ix=[]
    for(let i=0;i<=30;i++){
       const x=6.998*cos(i*PI/30),h=11.73+6.98*sin(i*PI/30),j=2*i
       p.push(x,F+h,102.169,x,F+19.19,102.169)
       uv.push(x,h,x,19.19)
       if(i)ix.push(j-2,j-1,j,j,j-1,j+1)
    }
    mesh(p,ix,granite,uv)
    arcBand(y,[[6.895,102.153],[6.895,102.408],[7.024,102.409]],trim)
    arcBand(y,[[7.024,102.409],[7.056,102.339],[7.285,102.339]],stone)
    arcBand(y,[[7.285,102.339],[7.33,102.496],[7.461,102.496],[7.461,102.096]],cream)
    for(let s of sides){
       face(7.08*s,F+5.91,102.258,.341,11.872,.274,trim,19)
       face(7.391*s,F+5.868,102.322,.155,11.736,.348,cream,19)
       face(6.937*s,F+5.841,102.327,.082,11.681,.169,stone,19)
       for(let d of [-1,1]){
          face(s*7.161,y+d*.174,99.579,.857,.178,6.139,stone,63)
          face(s*7.173,y+d*.292,99.618,.921,.081,6.25,cream,63)
       }
       face(s*7.206,y,99.519,.864,.236,6.102,trim,63)
    }
    // Central keystone.
    mesh([-.457,y+6.737,102.697,.457,y+6.737,102.697,.647,y+7.791,102.697,-.647,y+7.791,102.697,
          -.457,y+6.737,102.064,.457,y+6.737,102.064,.647,y+7.791,102.064,-.647,y+7.791,102.064],
       [0,1,2,0,2,3,4,5,1,4,1,0,4,0,3,4,3,7,1,5,2,2,5,6],trim)
    face(0,y+6.901,102.712,.975,.115,.215,cream,27)
    face(0,y+7.496,102.747,1.243,.169,.266,cream,27)
 }
 function rooseveltGate(){
    const gilt=0xad8c54,iron=0x393830,depth=0x252924,edge=0xc1a070
    const meshwork=tex(256,256,(c,w,h)=>{
       for(let j=0;j<2;j++)for(let i=0;i<2;i++){
          c.save();c.translate(64+i*128,64+j*128)
          for(let k=0;k<2;k++){
             c.strokeStyle=k?'#988764':'#383631';c.lineWidth=k?2.2:7
             c.beginPath();c.arc(0,0,52,0,Tau);c.stroke()
             c.strokeRect(-61,-61,122,122)
             for(let q=0;q<4;q++){
                c.rotate(PI/2);c.beginPath()
                c.moveTo(-53,-53);c.lineTo(-35,-35)
                c.quadraticCurveTo(0,-24,0,-7);c.quadraticCurveTo(0,-26,35,-35)
                c.stroke()
             }
          }
          c.fillStyle='#655139';c.beginPath();c.arc(0,0,17,0,Tau);c.fill()
          for(let j=0;j<8;j++){
             c.rotate(PI/4)
             c.fillStyle='#e0c396';c.beginPath();c.ellipse(1,10,3,6,0,0,Tau);c.fill()
          }
          c.fillStyle='#b4996d';c.beginPath();c.arc(-1,-2,6,0,Tau);c.fill()
          c.restore()
       }
    },.184,9/13.941)
    meshwork.alphaTest=.452
    // The green piers are veined marble. Reserve the metal for the
    // architraves, door leaves and glazed screen set into those piers.
    const marble=tex(256,512,(c,w,h)=>{
       const g=c.createLinearGradient(0,0,w,h)
       for(let [t,col] of [[0,'#162322'],[.14,'#29413a'],[.3,'#496055'],[.47,'#203f34'],[.58,'#46594d'],[.76,'#2b433c'],[1,'#1b2826']])g.addColorStop(t,col)
       c.fillStyle=g;c.fillRect(0,0,w,h)
       for(let i=0;i<68;i++){
          let x=-8,y=random()*740-182
          c.beginPath();c.moveTo(x,y)
          for(let j=0;j<28;j++){
             x+=random()*17+4;y+=sin(j*.48+i*.27)*9+(random()-.51)*21+6
             c.lineTo(x,y)
          }
          c.strokeStyle=i%3?'#a9baa323':'#111b1973';c.lineWidth=1+random()*9;c.stroke()
          c.strokeStyle=i%4?'#121f2138':'#d9e4ce84';c.lineWidth=.51+random();c.stroke()
       }
       for(let j=0;j<4;j++){
          c.strokeStyle=['#171a16','#64593e','#93805a','#122521'][j]
          c.lineWidth=3;c.strokeRect(2+j*3,2+j*3,w-4-j*6,h-4-j*6)
       }
       grit(c,w,h,2072)
    },.124)
    // Eighteen modules across, the principal paired stiles divide the
    // fanlight into three large screens directly above the three doors.
    const pitch=13.941/18,z=96.521
    P(0,F+11.59,96.409,13.955,14.096,museumGlass(false))
    P(0,F+11.5155,96.457,13.941,13.941,meshwork)
    for(let i=-8;i<=8;i++){
       const x=i*pitch,h=7.166+sqrt(48.62-x*x),wide=abs(i)===3
       face(x,F+4.527+h*.5,z,wide?.284:.062,h,wide?.419:.182,iron,19)
       if(wide)for(let s of sides)face(x+s*.098,F+4.51+h*.5,z+.224,.047,h,.041,gilt,19)
    }
    for(let i=1;i<18;i++){
       const y=4.545+i*pitch,w=y>11.73?2*sqrt(48.62-(y-11.73)**2):13.934
       face(0,F+y,96.494,w,i===9?.181:.067,.155,iron,28)
    }
    for(let h of [4.643,4.784,11.36,11.673]){
       face(0,F+h,96.614,13.991,.128,.267,depth,28)
       face(0,F+h+.021,96.758,13.99,.046,.042,gilt,28)
    }
    arcBand(F+11.73,[[6.715,96.426],[6.789,96.713],[6.919,96.713],[6.998,96.433]],iron)
    for(let j of [-2,-1,1,2]){
       const x=Math.sign(j)*(abs(j)===1?2.201:6.331),w=abs(j)===1?1.501:1.326
       P(x,F+1.807,97.075,w,3.453,marble)
       for(let [v,h,d,col] of [[.163,.312,.116,iron],[.361,.072,.16,gilt],[3.107,.095,.112,gilt],[3.316,.23,.162,iron],[3.469,.112,.211,edge]])
          face(x,F+v,97.03+d*.5,w,h,d,col,28)
       if(abs(j)===1){
          face(x,F+1.643,97.083,.938,.887,.105,0x85694c,31)
          reliefPatch(x,F+1.643,97.149,.886,.831,j<0?668:748,381,72,64)
       }
    }
    const lamp=k.shared.amnhRailGlow??=new T.MeshBasicMaterial({color:0xffe5af})
    for(let x of [0,4.41,-4.41]){
       face(x,F+3.462,97.11,2.751,.196,.38,depth,28)
       face(x,F+3.488,97.31,2.632,.064,.079,edge,28)
       face(x,F+3.363,97.193,2.276,.025,.118,lamp,8)
       B(x,F+.037,96.571,2.416,.068,1.343,0x655844)
       face(x,F+.041,97.279,2.373,.025,.052,gilt,20)
       // Inset scraper grille and bronze threshold. The top of the mat
       // is 23 mm above the stone surface, clear of the walking envelope.
       face(x,F+.011,97.993,2.407,.018,1.317,0x343432,20)
       for(let j=-5;j<=5;j++)face(x,F+.024,97.993+j*.109,2.328,.006,.041,0x605d54,4)
       for(let u of sides){
          const X=x+1.318*u
          face(X,F+1.802,97.081,.102,3.566,.281,gilt,19)
          face(X+.123*u,F+1.764,97.144,.109,3.42,.234,iron,19)
          face(X+.123*u,F+1.784,97.267,.039,3.134,.041,edge,19)
          for(let y of [.372,3.126])face(X+.069*u,F+y,97.236,.241,.183,.128,0x826541,31)
          // Park the glazed leaves open against the reveals. The pulls
          // and push bars follow their local faces in either direction.
          G(x+u*1.383,F,96.184,-u*PI/2,()=>{
             P(0,1.709,0,1.207,3.241,museumGlass(false))
             for(let j of sides)B(j*.579,1.734,0,.089,3.301,.095,iron)
             for(let [v,h,m] of [[.239,.286,iron],[1.037,.129,gilt],[3.223,.191,iron]])B(0,v,0,1.096,h,.098,m)
             for(let j of sides){
                face(j*.523,1.73,.053,.02,3.216,.02,edge,16)
                B(-u*.364,1.185+j*.284,.068,.041,.046,.099,gilt)
             }
             B(-u*.364,1.185,.113,.044,.617,.038,edge)
          })
       }
    }
    for(let u of sides){
       const x=u*6.904
       B(x,F+1.401,99.777,.131,2.746,4.422,iron)
       for(let j=-1;j<=1;j++)G(x-u*.092,F+1.361,99.777+j*1.454,-u*PI/2,()=>{
          P(0,0,0,1.398,2.544,marble)
          for(let s of sides)face(s*.679,0,.026,.037,2.568,.089,brass,19)
       })
       for(let h of [.268,2.743,2.832])face(x,F+h,99.79,.373,.071,4.508,h>2.8?brass:depth,31)
       for(let j=0;j<6;j++)face(x,F+3.669+j*1.428,99.842,.228,.133,4.662,trim,u>0?14:13)
    }
    for(let z of [97.199,99.367,101.663]){
       arcBand(F+11.722,[[7.021,z-.071],[6.867,z-.071],[6.867,z+.071],[7.021,z+.071]],trim,22)
       for(let s of sides)face(s*6.904,F+7.242,z,.114,8.945,.157,trim,s>0?50:49)
    }
    for(let x of [0,4.411,-4.411]){
       const y=F+5.79
       post(x,99.61,y+.66,F+11.774+sqrt(49-x*x),.021,iron,5)
       post(x,99.61,y+.039,y+.119,.251,gilt)
       post(x,99.61,y+.116,y+.814,.212,lamp)
       post(x,99.61,y+.811,y+.928,.249,iron)
       for(let i=0;i<6;i++)post(x+.209*sin(i*PI/3),99.61+.209*cos(i*PI/3),y+.087,y+.883,.024,depth,4)
    }
 }
 function spaceShow(){
    // The banner is original artwork for the current planetarium show.
    const banner=tex(1024,384,(c,w,h)=>{
       const g=c.createLinearGradient(0,h,w,0)
       g.addColorStop(0,'#0d1539');g.addColorStop(.53,'#2b214f');g.addColorStop(1,'#142d48')
       c.fillStyle=g;c.fillRect(0,0,w,h)
       function cloud(x,y,r,a,b){
          const g=c.createRadialGradient(x,y,0,x,y,r)
          g.addColorStop(0,a);g.addColorStop(1,b)
          c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
       }
       cloud(861,208,316,'#de705399','#de705300')
       cloud(512,308,396,'#8e4c8c6d','#8e4c8c00')
       c.save();c.translate(781,197);c.rotate(-.61);c.scale(1,.48)
       for(let j=0;j<1460;j++){
          const t=random()*Tau,r=Math.pow(random(),.661)*387,a=t*.143+r*.0099+PI*(j%2)
          const u=r*cos(a),v=r*sin(a),p=(random()-.5)*102,i=(random()-.5)*69
          if(j%19===0)cloud(u+p,v+i,64,j%3?'#feb58547':'#84a6e977','#84a6e900')
          c.fillStyle=['#f8d8a88f','#fae1c0c9','#98d6f9b3'][j%3]
          const size=random()*2.635
          c.fillRect(u+p,v+i,size,1.7*size)
       }
       cloud(0,0,194,'#ffdc9eeb','#ffc47200')
       cloud(0,0,64,'#fffdef','#fff1cb00')
       c.restore()
       for(let i=0;i<1013;i++){
          const r=.561+1.63*random()
          c.fillStyle=i%3?'#e6ecf798':'#f4d3be84';c.fillRect(w*random(),h*random(),r,r)
       }
       c.fillStyle='#ffd8a1';c.font='bold 23px Arial'
       c.fillText('H A Y D E N    P L A N E T A R I U M',47,67)
       c.fillStyle='#fffaf2';c.font='bold 83px Arial'
       c.fillText('ENCOUNTERS',42,174,535)
       c.font='bold 62px Arial';c.fillText('IN THE MILKY WAY',44,255,534)
       c.font='33px Georgia';c.fillText('A Space Show',48,329)
       c.fillStyle='#efd2ac';c.fillRect(47,89,159,5)
    },.312)
    const p=[],uv=[],ix=[],n=33
    for(let j=0;j<=9;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/9,x=(u-.5)*12.719,y=F+6.971+4.471*v
       const z=101.971-.038*sin(PI*v)*sin(PI*u)*(.553+cos(24*u+.98*v))
       const t=p.length/3
       p.push(x,y-.058*sin(PI*u),z);uv.push(u,v)
       if(i&&j)ix.push(t-n-2,t-n-1,t,t,t-1,t-n-2)
    }
    mesh(p,ix,banner,uv)
    B(0,F+9.181,101.89,12.717,4.474,.016,0x2b3139)
    for(let s of sides){
       B(0,F+9.179+s*2.277,101.949,13.162,.111,.122,bronze)
       for(let t of sides)R(t*6.413,F+9.179+s*2.29,101.937,t*6.951,F+9.184+s*2.331,101.914,.026,brass,5)
    }
 }
 function memorial(){
   mass(0,86,37.25,21.77,F-.013,shade)
   // Cut the vault from the roof volume. The crown is at 100 feet.
   // A thin outer cap, two high side returns and a gabled roof.
   B(0,F+30.8,86,37.42,.652,27.25,slate)
   roof(0,86,38.12,28.46,F+31.12,3.81,0x6d5b54,.42)
   if(!near)B(0,F+14.96,HZ,36.93,30,20.65,stone)
   if(wing){
     B(0,F+16.733,75.258,37.3,27.224,.78,granite)
     for(const [l,r] of [[-18.65,4.45],[6.69,18.65]])B((l+r)/2,F+1.518,75.258,r-l,3.206,.78,granite)
   }else B(0,F+15.13,75.258,37.3,30.43,.78,granite)
   for(let s of sides){
     mass(18.756*s,HZ,1.011,21.57,F+30.71,granite)
     mass(11.987*s,86.19,10.15,17.68,F-.22,granite)
     mass(12.48*s,99.18,11,5.88,F+29.79,granite)
     // Keep the outer return behind the mural plane and both lunettes.
     mass(21.81*s,93.91,6.802,14.32,F+27.12,granite)
   }
   mass(0,99.63,14.21,6.76,F-.023,granite)
   B(0,F+24.53,99.16,14.12,10.76,5.93,granite)
   // The coffered reveal of the giant arch.
   if(!far){
     const p=[],ix=[],uv=[]
     for(let j=0;j<=30;j++){
       const a=j*PI/30,x=6.998*cos(a),v=sin(a)
       const stride=near?2:4,i=stride*j
       p.push(x,F+11.73+6.98*v,96.19,x,F+11.73+6.98*v,102.169)
       uv.push(0,j*.5,4,j*.5)
       if(!near){
          p.push(x,F+19.19,102.169,x,F+19.19,96.19)
          uv.push(4,j*.5+.45,0,j*.5+.45)
       }
       if(j){
          ix.push(i-stride,i,i-stride+1,i-stride+1,i,i+1)
          if(!near)ix.push(i-3,i+1,i-2,i-2,i+1,i+2)
       }
     }
     const reveal=tex(128,128,(c,w,h)=>{
       for(let [l,t] of [[0,'#c3b59f'],[9,'#9c8872'],[15,'#dfd3bf'],[23,'#958678'],[30,'#d3c7b5']]){c.fillStyle=t;c.fillRect(l,l,w-2*l,h-2*l)}
       grit(c,w,h,380)
     },.085,1);reveal.side=T.DoubleSide
     mesh(p,ix,reveal,uv)
     if(near)archStone()
     else{
       arch(0,F+11.73,102.23,7.14,.324,.335,cream,25)
       for(let s of sides)B(s*7.102,F+5.86,102.206,.372,11.73,.361,cream)
     }
     B(0,F+11.46,96.321,14.07,15.63,.14,glass)
     if(near){
       const light=tex(192,256,(c,w,h)=>{
         const gradient=c.createLinearGradient(0,0,0,h)
         gradient.addColorStop(0,'#e6f1fc');gradient.addColorStop(.667,'#d4c19d');gradient.addColorStop(1,'#8e8c82')
         c.fillStyle=gradient;c.fillRect(0,0,w,h);c.strokeStyle='#6c675c';c.lineWidth=1.65
         for(let i=0;i<12;i++)for(let j=0;j<14;j++){
           c.strokeRect(i*16,j*19,16,19)
           c.beginPath();c.arc(i*16+8,j*19+9.5,6.33,0,Tau);c.stroke()
           c.fillStyle='#978574';c.beginPath();c.arc(i*16+8,j*19+9.5,1.5,0,Tau);c.fill()
         }
       },.82)
       P(0,F+9.39,96.202,13.941,11.32,light,PI)
     }
     if(!near)for(let j=-8;j<=8;j++){
       const x=j*.807,y=11.73+sqrt(49-x*x)
       B(x,F+2.22+y*.5,96.48,j%3?.087:.149,y-4.44,.183,bronze)
     }
     if(!near)for(let j=0;j<12;j++){
       const y=4.7+j*1.197
       B(0,F+y,96.49,y<11.735?14:2*sqrt(49-(y-11.73)**2),.086,.105,bronze)
     }
     if(!near)for(let y of [11.6,12.02])B(0,F+y,99.23,14.54,.251,6.241,trim)
     B(0,F+4.088,96.62,14.1,.876,1.07,0x35534a)
     for(let y of [3.64,4.52])B(0,F+y,96.642,14.27,.139,1.342,brass)
     for(let j of [-2,-1,0,1,2]){
       if(j===0)continue
       const x=abs(j)===1?2.201:6.331
       B(Math.sign(j)*x,F+1.81,96.651,abs(j)===1?1.522:1.378,3.642,.793,0x335247)
     }
     for(let x of [0,-4.41,4.41])for(let s of sides){
       B(x+1.387*s,F+1.825,96.592,.142,3.65,.79,bronze)
       if(!near){
         B(x+1.32*s,F+1.75,96.036,.105,3.45,1.201,bronze)
         B(x+1.262*s,F+1.79,96.034,.032,3.082,1.01,brass)
       }
     }
     if(near){
       doorFrieze()
     }
   }
   for(let [y,h,d,col] of [[19.64,.51,1,shade],[20.21,.703,1.66,cream],[21.24,1.44,1.85,trim],[22.12,.365,2.84,shade],[22.58,.651,3.19,cream],[23.13,.341,2.62,stone],[29.92,.412,1.13,cream]])B(0,F+y,102.023+d*.415,36.72+(near?d*.22:0),h,d,col)
   if(!far&&!near){
     P(0,F+26.38,102.227,16.39,1.443,label('THEODORE ROOSEVELT','#887969','#d4cbbe',54,924,81))
     P(0,F+27.741,102.229,13.02,.813,label('S T A T E  O F  N E W  Y O R K  M E M O R I A L  T O','#887969','#d4cbbe',22,862,57))
   }
   for(let s of sides){
     if(!far){
       if(!near){
         bay(12.584*s,F+3.02,102.132,3.748,4.709,false,cream)
         B(12.584*s,F+5.42,102.313,4.692,.313,.64,cream)
         arch(12.584*s,F+2.57,102.353,3.55,.238,.584,cream,12,.852,PI-.852)
       }
       if(near){
         for(let j=0;j<3;j++)bay(21.56*s,F+3.631+j*7.32,101.069,2.42,4.44)
       }
     }
     for(let a of [9.18,16.104]){
       const x=a*s,z=103.673
       B(x,F-.65,z,3.802,2.13,3.739,granite)
       B(x,F+.71,z,3.502,.59,3.62,cream)
       if(near)ionic(x,z)
       else post(x,z,F+.821,F+18.81,1.241,cream,far?5:12)
       if(!far){
         for(let [y,w,h,m] of [[1.176,1.51,.34,trim],[1.522,1.4,.35,stone],[1.781,1.38,.19,cream],[18.62,1.378,.249,trim],[19.065,1.49,.47,cream]])post(x,z,F+y-h/2,F+y+h/2,w,m,near?18:8)
         for(let t of sides){
           R(x+t*1.14,F+19.29,z-1.236,x+t*1.14,F+19.29,z+1.236,.374,trim,10)
           if(near)R(x+t*1.14,F+19.29,z+1.24,x+t*1.14,F+19.29,z+1.31,.209,shade,9)
         }
       }
       if(far)continue
       for(let [y,h,w,m] of [[19.78,.52,3.59,cream],[21.08,2.14,3.317,stone],[22.27,.424,4.135,trim],[22.83,.676,4.56,cream],[23.81,1.435,3.383,trim],[24.63,.194,3.51,shade]])B(x,F+y,z,w,h,w,m)
       if(near)figure(x,F+24.72,z,s,a>10)
     }
   }
   if(near)stages(rooseveltGate,spaceShow,inscribedStone,triumphDetail)
 }
 function figure(x,y,z,s,tall){
   const coat=0xbbb1a1
   B(x,y+.18,z,1.63,.36,1.49,trim)
   for(let t of sides){
     R(x+.374*t,y+.38,z+.28*t,x+.23*t,y+1.87,z,.258,stone,6)
     const h=t===s?.779:1.99
     R(x+.63*t,y+2.55,z,x+.71*t,y+1.77,z+.21,.183,coat,6)
     R(x+.71*t,y+1.77,z+.21,x+.58*t,y+h+.48,z+.54,.159,trim,6)
   }
   post(x,z,y+1.469,y+2.682,.568,coat,7)
   if(near){
     S(x,y+3.021,z+.1,.34,.444,.357,trim)
     B(x,y+3.006,z+.411,.107,.119,.177,cream)
     S(x,y+2.517,z,.677,.356,.47,trim)
     for(let t of sides){
       S(x+.392*t,y+.374,z+.264*t+.08,.232,.197,.405,shade)
       S(x+.59*t,y+tall*.1+(s===t?1.26:2.47),z+.548,.121,.155,.135,trim)
     }
     if(tall)post(x,z+.07,y+3.294,y+3.433,.521,stone)
     R(x+.741*s,y+.25,z+.54,x+.6*s,y+2.964,z+.526,.061,shade,5)
     B(x,y+1.853,z-.35,1.27,1.96,.42,stone,0,.13)
   }else B(x,y+3.045,z,.69,.74,.64,trim)
 }
 function romanesque(){
   // 77th Street ranges, turrets and double horseshoe stair.
   const core=-.71
   stages(function cadyTurrets(){
   mass(-61.19,core,33.1,148.1,29.083,sandstone)
   mass(-64.503,core,39.43,43.35,32.091,sandstone)
   mass(-66.1,core,43.441,15.52,14.473,sandstone)
   for(let s of sides){
     const z=core+s*89.54
     mass(-67.9,z,27.24,23.02,31.08,sandstone)
     mass(-66.11,core+s*76.57,23.03,5.29,30.54,sandstone)
     roof(-68.328,z,27.912,23.635,31.01,6.79,rust,.56)
     turret(-83.19,core+101.47*s,6.383,33.35,9)
     turret(-84.019,core+21.3*s,4.815,31.35,6.8)
     if(!far)turret(-81.33,core+9.91*s,1.145,30.62,4.79,true)
   }
   roof(-65.1,core,38.76,43.473,31.97,8.97,0x793b2e,.432)
   for(let s of sides)roof(-61.37,core+s*49.64,33.75,53.4,28.99,7.21,rust,.728)
   },function southAisles(){
   G(-77.77,0,core,-PI/2,()=>{
     for(let s of sides){
       const c=s*49.835
       for(let [y,d,h,m] of [[4.81,.22,.41,red],[10.13,.42,.38,rose],[16.51,.33,.37,trim],[23.56,.29,.315,stone],[28.71,.67,.799,rose]])B(c,y,d*.37,49.42,h,d,m)
       if(!far)for(let j=0;j<13;j++){
         const x=s*(27.08+3.792*j)
         for(let i=0;i<(near?4:2);i++){
           const y=near?[7.21,13.13,19.78,26.028][i]:[11.24,23.01][i]
           bay(x,y,.04,2.15,near?(i===3?2.91:3.764):7.212,near&&i===2,0xac7d66)
         }
       }
     }
   })
   },function southPorch(){
   G(-84.21,0,core,-PI/2,()=>{
     if(!far)for(let j=-4;j<=4;j++){
       const x=j*3.226
       if(abs(j)>2)bay(x,10.31,.03,2.856,2.942,true,rose)
       for(let i=0;i<3;i++)bay(x,[17.72,22.92,28.21][i],.03,2.148,i===2?2.419:3.891,false,red)
     }
     for(let y of [15.23,25.19,31.45])B(0,y,.122,37.52,.48,.579,rose)
     if(!far)for(let j=-3;j<=3;j++){
       const x=4.16*j
       B(x,10.958,4.2,3.382,3.532,.71,glass)
       for(let a of [-1,0,1])B(x+a*1.397,10.96,4.658,.105,3.214,.127,bronze)
       B(x,12.2,4.658,3.51,.169,.14,bronze)
       arch(x,12.31,4.65,1.876,.39,.723,rose,9)
       for(let s of sides)B(x+1.93*s,10.93,4.52,.336,3.241,.84,rose)
     }
     B(0,14.49,2.793,31.023,.819,5.629,sandstone)
     B(0,8.883,7.442,32.16,.714,6.31,sandstone)
     B(0,4.5,4.861,16.62,7.98,1.92,glass)
     if(near){
       for(let j=-3;j<=3;j++)B(j*2.214,5.199,5.92,.124,6.29,.162,bronze)
       for(let j=0;j<=2;j++)B(0,4.32+j*1.298,5.926,14.16,.126,.154,brass)
     }
     B(0,9.633,10.43,16.131,1.37,2.232,rose)
     if(!far)P(0,9.8,11.56,15.804,.88,label('THE AMERICAN MUSEUM OF NATURAL HISTORY','#463128','#bb9582',29,824,57))
     arch(0,-1.925,10.432,10.45,1.175,2.335,sandstone,far?4:21,.55,PI-.55)
     for(let s of sides){
       const n=near?36:far?1:7
       for(let i=0;i<n;i++){
         const a=i/n,x=s*(11.83+a*1.15)
         const y=9.23-6.891*a
         B(x,y*.5,10.496+10.5*(a+.5/n),5.32,y,10.5/n+.016,0xba9380)
       }
       for(let x of [9.095,14.453])B(s*(x+.568),6.326,15.688,.463,1.241,12.792,rose,s*.101,.563)
     }
   })
   },function southFlowers(){
   if(!far){
     const [x,z]=flower,H=grade(x,z)
     post(x,z,H-.35,H+.376,6.641,sandstone,36)
     post(x,z,H+.381,H+.426,6.379,0x526334,36)
     post(x,z,H+.425,H+.486,2.48,0x415f46,22)
     if(near){
       // Carpet bedding in rings, punctuated by pale flowers and a small jet.
       const p=[],I=[],colors=[],t=new T.Color()
       for(let i=0;i<730;i++){
         const a=i*2.399,r=1.832+sqrt(i/730)*4.361,u=x+r*cos(a),v=z+r*sin(a)
         const h=H+.472+.173*random(),q=.088+.052*random()
         const shade=r>5.62?0xe0d9d3:r>4.69?0xb45675:r>3.11?0x784d77:0xe8b8d0
         for(let j=0;j<2;j++){
           const theta=a+j*1.568,x1=q*cos(theta),z1=q*sin(theta),c=p.length/3
           p.push(u-x1,h+q,v-z1,u+z1*.47,h,v-x1*.47,u+x1,h+q,v+z1*.87)
           I.push(c,c+1,c+2)
           t.set(shade).multiplyScalar(.79+.362*random())
           colors.push(t.r,t.g,t.b,t.r*.39,t.g*.8,t.b*.45,t.r,t.g,t.b)
         }
       }
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(I);geo.computeVertexNormals()
       k.add(geo,cached(()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
       post(x,z,H+.415,H+.762,1.84,stone,24)
       post(x,z,H+.765,H+.791,1.634,0x63878a,24)
       post(x,z,H+.792,H+1.974,.085,0xa1cfdb,6)
     }
   }
   })
 }
 function turret(x,z,r,h,top,small=false){
   post(x,z,-.6,h,r,sandstone,far?7:near?23:14)
   lantern(x,h,z,r+.2,top,rust,far?7:18)
   if(far)return
   post(x,z,h+top-.33,h+top+1.283,.093,bronze)
   if(small)return
   for(let y of [4.95,10.441,16.84,22.82,27.06,h-.385])post(x,z,y-.173,y+.173,r+.14,y===h-.385?stone:rose,near?21:13)
   for(let j=-4;j<=4;j++){
     const a=-PI*.5+j*.396
     G(x+r*sin(a),0,z+r*cos(a),a,()=>{
       for(let i=0;i<(near?5:2);i++)bay(0,near?[7.63,13.52,19.657,25.04,h-2.273][i]:[11.392,h-5.211][i],0,r*.25,near?(i===4?1.91:2.89):5.18,false,red)
     })
   }
 }
 function eastern(){
   stages(...sides.map(s=>function stoneWing(){
     const l=s<0?-55.14:48.35,h=s<0?-8.31:95.972,x=(l+h)*.5,w=h-l,y=s<0?29.014:28.136
     mass(x,80.08,w,30.58,y,granite)
     // Both CPW wings have stone fronts. Exposed red stone belongs
     // further south on the turn into 77th, beyond the end bay.
     for(let [v,d,t,m] of [[4.989,.806,.512,trim],[9.621,.797,.187,stone],[10.244,.942,.527,cream],
        [21.819,.823,.224,shade],[22.117,1.32,.454,trim],[y-.986,.966,.488,stone],[y-.432,1.826,.523,trim],
        [y+.051,1.954,.216,cream]])B(x,v,95.417,w+.463,t,d,m)
     B(x,y+.592,95.083,w+.158,.924,.733,granite)
     B(x,y+1.089,95.083,w+.374,.178,.939,trim)
     roof(x,79.919,w+.157,29.471,y-.034,1.917,0x59676c,.858)
     B(x,y+1.904,71.318,w*.76,3.441,9.812,0x918b7e)
     B(x,y+3.649,71.318,w*.764,.242,9.893,0x69757a)
     if(far)return
     const pitch=w/11,metal=0x454847
     for(let i=0;i<11;i++){
       const X=l+pitch*(i+.5)
       if(!near){
          bay(X,7.227,95.39,2.187,3.677)
          bay(X,15.852,95.39,2.714,9.203)
          bay(X,24.666,95.39,1.989,3.52)
          continue
       }
       const outer=i===0||i===10
       function light(y,width,height,tall){
          B(X,y,95.437,width+.278,height+.309,.079,0x353a3a)
          P(X,y,95.508,width,height,museumGlass(false))
          B(X,y-height*.5-.15,95.677,width+.474,.219,.724,trim)
          B(X,y-height*.5-.292,95.601,width+.236,.114,.351,shade)
          for(let t of sides){
             B(X+(width*.5+.133)*t,y,95.621,.223,height+.27,.368,granite)
             B(X+width*.1667*t,y,95.562,.081,height,.112,metal)
          }
          const count=tall?7:3
          for(let j=1;j<count;j++)B(X,y+height*(j/count-.5),95.553,width,.081,.091,metal)
          if(!tall){
             B(X,y+height*.5+.147,95.693,width+.464,.257,.597,stone)
             return
          }
          const top=y+height*.5+.036,r=width*.5
          const cap=new T.CircleGeometry(r,12,0,PI)
          cap.translate(X,top,95.504);k.add(cap,museumGlass(false))
          arch(X,top,95.643,r+.167,.373,.466,trim,12)
          for(let j=1;j<6;j++){
             const a=j*PI/6
             R(X,top,95.593,X+r*cos(a),top+r*sin(a),95.593,.033,metal,4)
          }
          B(X,top,95.648,width+.387,.167,.388,metal)
          B(X,top+r+.213,95.764,.461,.628,.485,cream)
          B(X,y-.133,95.581,width+.12,.719,.114,metal)
          B(X,y-.071,95.653,width+.198,.222,.168,0x5e6159)
       }
       light(7.392,2.288,3.37,false)
       light(14.871,outer?2.541:2.972,7.768,true)
       light(24.696,2.067,3.245,false)
       if(i===10)continue
       const X0=X+pitch*.5
       B(X0,15.995,95.487,.541,10.762,.561,granite)
       B(X0,11.018,95.606,.797,.423,.747,stone)
       B(X0,20.919,95.68,.752,.412,.712,trim)
       for(let y0 of [21.207,21.423])B(X0,y0,95.749,.915,.157,.859,cream)
       for(let j=-2;j<=2;j++)B(X0+j*.756,y-.797,96.096,.389,.341,.543,stone)
     }
   }))
   mass(90,82.177,12,26.4,26.957,granite)
   mass(96,86.55,10.79,5.816,25.71,granite)
   mass(73.126,50.051,37.97,37.09,22.107,granite)
   if(!far)G(92.148,0,50.051,PI/2,()=>{
     for(let j=-3;j<=3;j++)for(let i=0;i<3;i++)bay(j*4.873,6.61+5.66*i,0,2.531,3.94)
   })
 }
 function museumCore(){
   mass(-5,28.11,98.621,85.015,26.709,0x906d5e)
   mass(-8.06,62.47,131.021,24.87,24.36,0x84685e)
   mass(-29.583,-51.61,48.568,89.656,28.433,sandstone)
   mass(18.28,-41,48.6,53.875,30.14,0xa99987)
   mass(64.58,-39.18,51.86,50.45,26.941,0x887169)
   mass(69.36,-64.83,35.72,6.89,31.72,0x946551)
   for(let [x,z,w,d,y] of [[-29.58,-51.61,48.73,90,28.43],[64.58,-39.18,52.14,50.57,26.94],[-5,28,99.37,85.014,26.697],[-8.06,62.47,131.121,25.29,24.32]]){
     B(x,y+.185,z,w,.442,d,0x898484)
     if(!far)for(let i=0;i<6;i++){
       const u=x+w*(random()-.5)*.76,v=z+d*(random()-.5)*.8
       B(u,y+1.294,v,4.21,1.794,5.897,shade)
       B(u,y+2.23,v,4.42,.166,6.09,0x797877)
       if(near)post(u,v,y+2.308,y+2.516,1.44,glass,9)
     }
   }
   roof(-24.41,12.53,32.19,63.29,26.709,8.52,0x644c45,.47)
   roof(18.926,36.73,23.64,53.48,26.709,6.4,0x676b6b,.48)
   if(!far){
     for(let j=0;j<4;j++)roof(-30.26+j*9.38,47.932,7.204,30.91,26.907,2.81,0x92a3a9,.69)
     G(-30.31,0,-96.58,PI,()=>{for(let j=-5;j<=5;j++)for(let i=0;i<(near?4:2);i++)bay(j*4.093,7.2+i*5.48,0,2.21,3.144,false,red)})
   }
 }

 // Globe diameter is 87 feet. The cladding is read through the north
 // curtain at ground level, so the finish includes the asymmetric sky,
 // bounced fill from below and the blue after-hours light.
 function haydenMetal(){
    if(k.shared.amnhHaydenSkin)return k.shared.amnhHaydenSkin
    const mat=new T.MeshStandardMaterial({roughness:.458,metalness:.302,color:0xadb5bd})
    mat.name='Hayden Sphere · brushed cladding'
    mat.customProgramCacheKey=()=> 'Hayden Skin 1'
    mat.onBeforeCompile=q=>{
       q.uniforms.haydenClock=k.night?.uniforms?.nxCycle||{value:new T.Vector4()}
       q.fragmentShader='uniform vec4 haydenClock;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ballN=normalize(normal*mat3(viewMatrix));
        float altitude=ballN.y;
        float bearing=atan(ballN.z,ballN.x);
        vec2 panel=vec2(bearing*7.639437,asin(clamp(altitude,-.999,.999))*8.9143);
        vec2 widthB=max(vec2(.0001),fwidth(panel));
        vec2 lineB=abs(fract(panel+.5)-.5);
        vec2 cuts=1.-smoothstep(vec2(.0),widthB+vec2(.012),lineB);
        float maskB=max(cuts.x,cuts.y)*(1.-smoothstep(.083,.492,max(widthB.x,widthB.y)));
        float grainB=fract(sin(dot(floor(panel),vec2(1.4937,41.627)))*1727.87);
        float sunB=smoothstep(-.529,.923,altitude+.318*ballN.z+.073*ballN.x);
        vec3 shadeB=mix(vec3(.036,.073,.109),vec3(.412,.536,.604),sunB);
        float bandB=1.-smoothstep(.0,.32,abs(altitude+.171+.134*ballN.z));
        shadeB+=vec3(.017,.058,.091)*bandB;
        float rimB=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
        shadeB+=vec3(.198,.222,.217)*rimB*rimB;
        vec3 eveB=mix(vec3(.007,.016,.068),vec3(.056,.299,.945),sunB);
        eveB+=vec3(.038,.087,.265)*pow(rimB,3.);
        float dayB=1.-clamp(haydenClock.x,.0,1.);
        outgoingLight=(mix(eveB,shadeB,dayB)+outgoingLight*.094)*(.961+.068*grainB-.277*maskB);
        #include <opaque_fragment>`)
    }
    return k.shared.amnhHaydenSkin=mat
 }
 function roseTrusses(){
    const steel=0x697984,ink=0x384551,caps=0xc7cbc5
    const glint=k.shared.amnhRailGlow??=new T.MeshBasicMaterial({color:0xffe5af})
    for(let i=-4;i<=4;i++){
       const x=i*4.389
       B(x,34.671,-22.371,.181,2.867,42.913,steel)
       B(x,33.018,-22.479,.278,.175,42.929,caps)
       B(0,33.116,x-22.624,43.194,.147,.176,steel)
       if(near){
          for(let j=0;j<9;j++){
             const d=-1.146-j*4.738
             R(x,35.917,d,x,33.121,d-2.367,.067,caps,5)
             R(x,33.121,d-2.367,x,35.917,d-4.742,.067,caps,5)
          }
          B(x,32.945,-8.682,.041,.041,11.359,glint)
       }
    }
    // Three paired and tapered legs touch the globe at its lower hemisphere.
    for(let i=0;i<3;i++){
       const a=i*Tau/3+.366
       for(let s of sides){
          const x=sin(a)*11.758+cos(a)*s*3.927,z=-21.721+cos(a)*11.758-sin(a)*s*3.927
          const u=sin(a)*9.576+cos(a)*s*1.596,d=-21.721+cos(a)*9.576-sin(a)*s*1.596
          const v=new T.Vector3(u-x,5.862,d-z)
          const g=new T.CylinderGeometry(.401,.689,v.length(),near?12:7)
          g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
          g.translate((x+u)*.5,9.392,(z+d)*.5);k.add(g,0xc3c5c6)
          post(x,z,6.874,7.39,.794,ink,10)
       }
    }
    B(0,7.094,-22.781,44.31,.136,44.051,0x999c9a)
    B(0,11.61,-44.091,43.373,.727,.566,0x517089)
    if(near)for(let i=-6;i<=6;i++){
       const x=i*3.283
       B(x,20.912,-43.811,.341,27.359,.342,steel)
       for(let j=0;j<4;j++){
          const y=10.308+6.228*j
          B(x,y,-43.662,2.894,2.149,.119,ink)
          B(x,y+1.14,-43.565,2.851,.048,.125,glint)
       }
    }
 }
 function roseCurtain(pane){
    const steel=0x8b9c9e,gun=0x445260,shine=0xc4d2cb
    const low=7.132,high=36.088,W=44.509,H=high-low
    const lamp=k.shared.amnhRailGlow
    for(let side of [-1,0,1])G(side*22.255,0,side===0?0:-22.277,side*PI*.5,()=>{
       const glass=new T.PlaneGeometry(W,H)
       glass.translate(0,(low+high)*.5,.156)
       k.add(glass,pane)
       B(0,high+.097,-.314,W+.17,.26,1.064,gun)
       B(0,high+.211,.252,W+.123,.116,.132,shine)
       B(0,low-.017,-.11,W+.127,.212,.627,steel)
       B(0,high-.625,-.91,W,.312,1.416,0x36404a)
       B(0,high-.82,-1.198,W-.451,.031,.079,lamp)
       for(let s of sides){
          const x=s*(W*.5-.081)
          B(x,21.527,-.14,.176,H+.216,.228,steel)
          B(x-s*.166,21.566,-.421,.083,H+.103,.164,gun)
       }
       const arc=y=>.106-1.785*sin(PI*(y-low)/H)
       for(let t=1;t<14;t++){
          const x=(t-7)*W/14
          post(x,.054,low,high,.022,gun,5)
          if(t%2===0||!near&&t!==7)continue
          const n=near?10:5
          for(let i=0;i<n;i++){
             const y=low+H*i/n,h=low+H*(i+1)/n,d=arc(y),z=arc(h)
             R(x,y,d,x,h,z,.046,steel,5)
             R(x,y,.068,x,y,d,.032,shine,5)
             if(near&&i)R(x,y,.051,x,h,z,.019,gun,4)
          }
       }
       for(let i=1;i<19;i++){
          const y=low+1.524*i
          if(!near&&i%3)continue
          B(0,y,.072,W,.026,.072,gun)
          if(i%4!==1)continue
          B(0,y,-1.319,W-.14,.095,.097,steel)
          if(near)for(let t=0;t<7;t++){
             const x=(t-3)*W/7
             R(x-W/14,y,-1.342,x,y,.041,.031,gun,5)
             R(x,y,.041,x+W/14,y,-1.342,.031,gun,5)
          }
       }
    })
 }
 function planetTones(){
    return tex(512,512,(c,w,h)=>{
       const colors=[
         ['#aa856e','#dca674','#efc895','#cf9369','#ae7456','#f1cba7','#eadfcc','#ddaf82'],
         ['#b69c71','#d6b57e','#dfc586','#e6d192','#c8af7b','#d8c08d','#af976b','#d1b782']
       ]
       for(let j=0;j<2;j++){
          const y=j*256
          c.save();c.beginPath();c.rect(0,y,512,256);c.clip()
          c.fillStyle=colors[j][0];c.fillRect(0,y,512,256)
          for(let i=0;i<54;i++){
             const t=i*4.756
             c.fillStyle=colors[j][(floor(i*.341)+floor(random()*2))%8]
             c.beginPath()
             for(let x=0;x<=w;x+=8)c.lineTo(x,y+t+2.256*sin(x*.072+t*.197)+.92*sin(x*.217+i*.332))
             c.lineTo(w,y+256);c.lineTo(0,y+256);c.closePath();c.fill()
          }
          if(!j){
             for(let i=0;i<7;i++){
                c.fillStyle=['#cf9c72','#764432','#b05d39'][i%3]
                c.beginPath();c.ellipse(384,y+157,21-i*1.3,9-i,.046,0,Tau);c.fill()
             }
          }
          c.restore()
       }
       grit(c,w,h,4901)
    },.177)
 }
 function roseGallery(){
    const ink=0x313b45,caps=0xa0b5be,rail=0x637e8d
    const glow=k.shared.amnhRoseLight??=new T.MeshBasicMaterial({color:0xbbdef9})
    const mat=near&&planetTones()
    const items=[[-11.752,14.516,-6.427,1.491,0xd2ac7c],[-4.189,12.337,-5.371,1.228,0xcbb274],
      [3.782,14.972,-5.274,.62,0x8dbebd],[10.38,12.226,-4.671,.557,0x6788bc],[13.99,14.76,-6.85,.234,0xc3c5a7],
      [17.56,13.922,-12.158,.137,0xbf7f65],[-17.31,12.236,-11.93,.302,0x73a0c2]]
    for(let [i,[x,y,z,r,m]] of items.entries()){
       if(i<2&&near){
          const g=new T.SphereGeometry(r,28,17),uv=g.attributes.uv
          for(let j=0;j<uv.count;j++)uv.setY(j,(1-i)*.5+.008+.484*uv.getY(j))
          g.rotateZ(i?.229:-.216);g.translate(x,y,z);k.add(g,mat)
       }else S(x,y,z,r,r,r,m)
       if(i===1){
          for(let [a,b,m] of [[1.558,1.673,0x817058],[1.684,2.054,0xd5c597],[2.12,2.442,0xb6a880],[2.47,2.579,0x8c8873]]){
             const ring=new T.RingGeometry(a,b,near?42:20)
             ring.rotateX(.453*PI);ring.rotateZ(.256);ring.translate(x,y,z)
             k.add(ring,m)
          }
       }
       if(near)post(x,z,y+r,33.027,.012,0x6c747a,4)
    }
    // The Scales of the Universe perimeter catwalk and the spiral ramp
    // around the lower edge of the suspended Sky Theater.
    for(let s of [-1,0,1])G(17.203*s,0,s===0?-4.489:-21.722,s*PI/2,()=>{
       B(0,9.361,0,34.471,.546,3.391,rail)
       B(0,9.056,1.386,34.721,.212,.422,ink)
       B(0,9.618,1.53,34.394,.115,.178,caps)
       B(0,9.549,1.71,34.632,.037,.034,glow)
       if(!near)return
       for(let i=-9;i<=9;i++){
          const x=i*1.887
          B(x,10.124,1.509,.048,.955,.049,ink)
          if(i%3===0){
             B(x,10.037,1.399,1.657,.494,.325,ink)
             B(x,10.052,1.599,1.414,.133,.022,i%2===0?0x43759e:0xa0764f)
          }
       }
       B(0,10.55,1.502,34.401,.051,.048,caps)
       B(0,10.277,1.514,34.402,.023,.044,rail)
    })
    const n=near?66:27,P=[],I=[]
    let a
    for(let i=0;i<=n;i++){
       const t=i/n,b=Tau*t-.342,y=7.401+6.451*t
       const x=sin(b),z=cos(b),u=P.length/3
       P.push(x*12.919,y,z*12.919-21.721,x*15.512,y,z*15.512-21.721,
          x*15.512,y-.384,z*15.512-21.721,x*12.919,y-.384,z*12.919-21.721)
       if(i)for(let j=0;j<3;j++)I.push(u+j,u+j-4,u+j-3,u+j-3,u+j+1,u+j)
       if(!near)continue
       const v=x*15.519,w=z*15.519-21.721
       post(v,w,y-.14,y+1.046,.029,rail,4)
       const now=[v,y+1.046,w]
       if(a)R(...a,...now,.044,glow,4)
       a=now
    }
    mesh(P,I,caps)
 }
 function skyPanels(){
   return tex(768,512,(c,w,h)=>{
      for(let j=0;j<2;j++){
         c.save();c.translate(j*384,0)
         c.beginPath();c.rect(0,0,384,512);c.clip()
         const grad=c.createLinearGradient(0,0,384,432)
         grad.addColorStop(0,'#071426')
         grad.addColorStop(.49,j?'#452840':'#073b51')
         grad.addColorStop(.76,j?'#125476':'#0d6780')
         grad.addColorStop(1,'#061127')
         c.fillStyle=grad;c.fillRect(0,0,384,512)
         for(let i=0;i<827;i++){
            const r=random()*1.941
            c.fillStyle=i%5?'#d9effc78':'#dbe9e1ea';c.fillRect(384*random(),512*random(),r,r)
         }
         const x=j?294:232,y=402
         const sky=c.createRadialGradient(x-63,y-96,10,x,y,141)
         sky.addColorStop(0,j?'#f0ca9e':'#9fdee4')
         sky.addColorStop(.58,j?'#c57749':'#257b96')
         sky.addColorStop(1,'#09142a')
         c.fillStyle=sky;c.beginPath();c.arc(x,y,132,0,Tau);c.fill()
         for(let i=0;i<4;i++){
            c.strokeStyle=['#f2c994','#f2c99496','#93d7e1bf','#93d7e163'][i]
            c.beginPath();c.ellipse(x-12,y,251+i*17,61+i*13,-.39,0,Tau);c.stroke()
         }
         c.fillStyle='#fff5e7';c.font='bold 18px Arial'
         c.fillText('AMERICAN MUSEUM OF NATURAL HISTORY',22,37,339)
         c.font='bold 58px Arial'
         c.fillText(j?'Scales of':'Hayden',21,125,341)
         c.fillText(j?'the Universe':'Planetarium',21,183,341)
         c.font='24px Arial';c.fillText('Rose Center for Earth and Space',22,230,337)
         c.fillStyle='#0a1629';c.fillRect(0,459,384,56)
         c.fillStyle='#f5d88c';c.font='bold 21px Arial';c.fillText('Explore the Museum',22,493);c.fillText('amnh.org',263,493)
         c.restore()
      }
   },.214)
 }
 function roseThreshold(){
    const iron=0x384147,cap=0xbabebc,steel=0x6f7878,slate=0x485258
    const glow=k.shared.amnhRailGlow
    if(!near)B(0,4.148,.074,28.78,5.363,.183,0x1a2225)
    else{
       // Recess the entrance bank so the lit reception enfilade and
       // ticket windows are visible behind the reflected sky.
       B(0,.089,-1.736,44.284,2.437,3.747,0x4b5555)
       B(0,6.146,-1.806,44.289,1.774,3.671,iron)
       for(let s of sides)B(s*17.331,3.609,-1.643,9.747,4.268,3.671,iron)
       B(0,4.937,-2.999,24.57,.256,.587,0xb58d69)
       B(0,2.137,-2.697,24.493,1.767,.642,0x755948)
       B(0,3.037,-2.617,24.591,.126,1.257,0xe1c298)
       for(let i=-8;i<=8;i++){
          const x=i*1.438
          B(x,3.489,-3.312,.114,3.203,.683,0x99795b)
          B(x,5.206,-1.806,.177,.17,3.34,0x7d7b70)
          B(x,5.119,-1.812,.121,.034,3.223,glow)
          B(x,4.217,-3.206,1.138,.603,.347,i%3===0?0x769db1:0xd7bd95)
          if(i%3!==0)B(x,3.316,-2.318,.43,.39,.147,iron)
       }
       for(let i=-4;i<=4;i++)B(i*2.77,3.237,-1.127,.191,3.915,.242,steel)
    }
    B(0,6.384,.272,44.747,1.225,1.784,iron)
    B(0,7.003,.75,44.721,.116,1.306,steel)
    B(0,6.863,1.181,44.548,.113,.095,0x171e23)
    B(0,5.835,1.209,44.552,.057,.099,cap)
    B(0,5.728,.697,28.472,.141,1.791,slate)
    B(0,5.646,1.431,28.26,.073,.099,glow)
    P(0,6.397,1.19,42.832,.743,label('F R E D E R I C K   P H I N E A S   A N D   S A N D R A   P R I E S T   R O S E   C E N T E R   F O R   E A R T H   A N D   S P A C E','#ece8dc','#313a42',18,1024,27))
    for(let i=-4;i<=4;i++){
       const x=i*2.769
       P(x,3.469,.211,2.689,4.236,museumGlass(near))
       B(x,4.758,.343,2.816,.196,.232,iron)
       B(x,4.861,.441,2.807,.071,.062,cap)
       B(x,4.736,.479,2.562,.048,.037,steel)
       if(!near)continue
       for(let s of sides){
          const u=x+s*.663
          B(u,1.484,.348,1.283,.313,.127,steel)
          B(u,1.726,.337,1.298,.101,.114,cap)
          B(u,4.446,.356,1.318,.166,.173,steel)
          B(u,2.46,.398,1.298,.082,.108,cap)
          B(u,2.573,.452,1.301,.045,.064,iron)
          B(x+s*.055,2.906,.348,.064,3.246,.157,cap)
          B(x+s*1.325,3.482,.293,.116,4.339,.221,iron)
          B(x+s*.237,2.472,.492,.041,1.177,.047,cap)
          for(let y of [1.989,2.983])B(x+s*.237,y,.401,.033,.055,.201,steel)
       }
       B(x,4.538,.394,1.407,.109,.087,0x16212d)
       B(x,4.573,.465,.379,.068,.064,i%3===2?0x992e33:0x3a7367)
       B(x,5.017,.261,1.951,.077,.064,glow)
    }
    for(let i=0;i<=9;i++){
       const x=(i-4.5)*2.769
       B(x,3.511,.37,.136,4.484,.24,steel)
       B(x,3.506,.48,.057,4.472,.042,cap)
       B(x,1.458,.413,.226,.263,.332,iron)
       if(near)R(x,4.72,.562,x,5.71,1.482,.062,steel,6)
    }
    const art=near&&skyPanels()
    for(let i=0;i<2;i++){
       const s=i?1:-1
       for(let j=0;j<6;j++){
          const x=s*(13.822+j*1.379)
          const y=5.08+.158*j
          B(x,y*.5,1.086,1.367,y,2.572,0x565b5e)
          B(x,y+.037,1.206,1.382,.157,2.752,0x7a8282)
          if(near)for(let n=0;n<4;n++)B(x,1.436+n*.831,2.372,1.373,.019,.035,0x3b4447)
       }
       B(s*17.623,3.578,2.419,2.476,3.18,.122,iron)
       if(art){
          const g=new T.PlaneGeometry(2.269,3.041),uv=g.attributes.uv
          for(let j=0;j<4;j++)uv.setXY(j,.5*i+.003+.494*uv.getX(j),.005+.99*uv.getY(j))
          g.translate(s*17.623,3.578,2.501);k.add(g,art)
       }
       B(s*17.643,5.199,2.56,2.597,.149,.532,steel)
       B(s*17.642,5.110,2.711,2.419,.057,.132,glow)
    }
    if(!near)return
    B(-23.194,5.422,-.984,2.174,8.834,4.169,0x353534)
    B(-23.193,9.653,-.974,2.306,.359,4.784,stone)
    for(let i=0;i<21;i++)B(-23.204,2.107+.326*i,1.136,2.069,.097,.162,0x636569)
    // Setbacks on the western return, next to the brick lab wing.
    for(let j=0;j<6;j++){
       const x=26.678+j*6.683
       for(let i=0;i<4;i++){
          const y=5.417+i*5.237
          B(x,y,-.308,5.962,3.267,.381,shade)
          P(x,y,-.09,5.696,3.006,museumGlass(false))
          B(x,y-1.553,.002,6.143,.147,.298,stone)
          for(let s of sides)B(x+s*.94,y,-.036,.095,3.021,.174,iron)
          B(x,y+.821,-.024,5.953,.102,.185,steel)
          if(i===0)B(x,y+1.642,.078,6.097,.127,.444,shade)
       }
    }
    B(44.131,25.97,-.146,42.291,.674,.813,0x988977)
 }
 function roseCourt(){
    const paving=tex(384,384,(c,w,h)=>{
       c.fillStyle='#767a78';c.fillRect(0,0,w,h)
       const tones=['#adaaa5','#a8a7a1','#b4b1a8','#b5b1ad','#aaa69f']
       for(let j=0;j<5;j++)for(let i=-1;i<4;i++){
          const x=(i+j%2*.5)*96,y=76.8*j
          c.fillStyle=tones[floor(random()*5)];c.fillRect(x+.658,y+.7,95.174,75.962)
          c.fillStyle='#fff2df65';c.fillRect(x+.938,y+.813,94.681,.93)
          c.fillStyle='#978e8959';c.fillRect(x+95.1,y+.79,.591,75.941)
       }
       grit(c,w,h,3126)
    },0,1)
    const h=(x,d)=>northGround(x,d,grade)
    const apron=[],joints=[],uv=[],index=[],iron=0x384042,stone=0x77746b
     // Paving crosses the garage access only at the level pedestrian
    // links. Carry a deep vertical return at both grass verges.
    const n=near?24:9
    let prev=null
    function strip(d){
       const a=northEdge(-1,d),b=northEdge(1,d),w=b-a
       const row=[]
       for(let i=-1;i<=n+1;i++){
          const x=a+clamp(i/n)*w,y=h(x,d)-(i<0||i>n?.279:0),q=apron.length/3
          apron.push(x,y,d);uv.push(x*.186,d*.188);row.push(q)
          if(prev&&i>=0)index.push(prev[i],q-1,q,q,prev[i+1],prev[i])
       }
       for(let k=0;k<2;k++){
          const s=k?1:-1,x=k?b:a
          for(let r of [0,.243,.318,.488]){
             const u=x-s*r
             joints.push(u,h(u,d)+.013,d)
          }
       }
       prev=row
    }
    for(let i=1;i<northPath.length;i++){
       const d=northPath[i-1][0],span=northPath[i][0]-d,parts=near?4:2
       for(let j=0;j<parts;j++)strip(d+span*j/parts)
    }
    strip(northPath[northPath.length-1][0])
    mesh(apron,index,paving,uv)
    const I=[]
    for(let i=8;i<joints.length/3;i+=8){
       for(let k of [0,2,4,6]){
          const q=i+k
          if(k<4)I.push(q-8,q,q+1,q+1,q-7,q-8)
          else I.push(q-8,q-7,q+1,q+1,q,q-8)
       }
    }
    mesh(joints,I,0x7e807d)
    if(!near)return
    const flora=window.CityBotanical?.(k,{name:'West 81st Street garden',seed:81542,fine:false})
    const rnd=k.rng(8179)
    for(let s of sides){
       for(let j=0;j<41;j++){
          const d=3.85+j*.861
          if(s<0&&d>25.991||s>0&&d>32.4)continue
          const seated=northSeats.some(([q,l,r])=>q===s&&d>l-.41&&d<r+.51)
          const x=northEdge(s,d),u=northEdge(s,d+.87),a=atan2(u-x,.87)
          B((x+u)*.5+s*.076,h(x,d)-.033,d+.434,.162,.243,hypot(.882,u-x),stone,a)
          if(flora){
             const v=x+s*((seated?1.627:.843)+.174*rnd())
             const z=d+rnd()*.434,Y=grade(northZero+z,northAxis-v)-.141
             flora.add('laurel',v,Y,z,1.044+rnd()*.641,.451+rnd()*.357,0x8ca06c)
             if(j%2===1)flora.add('laurel',v+s*1.012,Y-.119,z+.319,1.881,.49+rnd()*.747,0x718a5d)
          }
       }
       for(let d of [4.828,9.86,20.369,31.85]){
          if(d>30&&s<0)continue
          const x=northEdge(s,d)+s*.419,y=h(x,d)
          post(x,d,y-.201,y+.183,.14,iron)
          post(x,d,y+.167,y+.77,.098,iron)
          post(x,d,y+.741,y+.917,.109,0xccc8bb)
          post(x,d,y+.901,y+.945,.141,iron)
       }
    }
    // Short iron border, with breaks where the surveyed paths meet.
    // This edge is on the lawn, clear of the vehicle return at the left.
    let last
    for(let i=0;i<=18;i++){
       const d=42.645+i*1.626,x=northEdge(1,d)+.581,y=grade(northZero+d,northAxis-x)-.174
       post(x,d,y-.104,y+.462,.042,iron,7)
       post(x,d,y+.438,y+.487,.059,0x505650,8)
       if(last)for(let u of [.146,.409])R(last[0],last[1]+u,last[2],x,y+u,d,.024,iron,6)
       last=[x,y,d]
       if(flora){
          flora.add(i%4===1?'perennial':'grass',x+.437,y+.029,d+.243,.501+rnd()*.526,.339+rnd()*.287,0xbd97ba)
          if(i%3)flora.add('laurel',x+1.438,y-.084,d+.973,1.841,.558+rnd()*.506,0x6d9050)
       }
    }
    // Sapele slats, black cast legs, and visible fasteners on aligned
    // benches. The curated guests use the same surface as their bench.
    for(let [s,a,b] of northSeats){
       const n=Math.ceil((b-a)/.18),span=(b-a)/n
       for(let i=0;i<n;i++){
          const d=a+(i+.5)*span,x=northEdge(s,d)+s*.336
          const angle=atan2(northEdge(s,d+.18)-northEdge(s,d-.18),.36),w=span/cos(angle)
          G(x,h(x,d),d,angle,()=>{
             if(i%5===0||i===n-1){
                B(0,.299,0,.379,.124,.047,iron)
                for(let q of sides)B(q*.21,.104,0,.053,.552,.081,iron)
                B(s*.251,.586,0,.056,.686,.041,iron)
             }
             B(0,.354,0,.503,.074,w+.006,iron)
             B(0,.421,0,.605,.057,w-.013,i%4?0x96654b:0x895d44)
             B(s*.309,.694,0,.063,.434,w-.011,i%3?0x876044:0x945f46)
             B(s*.302,.932,0,.083,.045,w-.008,0x986649)
          })
       }
       for(let i=0;i<(a<18?2:1);i++){
          const d=(a+b)*.5+i*.932,x=northEdge(s,d)+s*.336
          const a0=atan2(northEdge(s,d+.19)-northEdge(s,d-.19),.38)-s*PI/2
          museumGuest(x,d,a0,h(x,d),.448,i?-.082:.104,true)
       }
    }
    for(const [u,d,a,t] of northGuides)visitorGuide(u,d,h(u,d),a,t)
    for(const [u,d,a] of [[-4.817,5.837,.675],[-4.144,6.64,-2.32],[2.681,8.338,3.071],
         [3.519,8.479,-2.748],[-1.229,12.623,-.174],[-5.891,18.131,2.871],
         [6.813,21.979,-2.048],[5.99,21.437,.917],[4.373,34.323,2.971]])
       museumGuest(u,d,a,h(u,d),0,.048,false)
    flora?.flush()
 }
 function roseCenter(){
   G(northZero,0,northAxis,PI/2,()=>{
     if(near)B(0,2.834,-24.298,44.288,8.394,41.413,0x38393c)
     else B(0,2.834,-22.518,44.288,8.394,44.974,0x414b50)
     B(0,36.591,-22.43,44.591,.527,44.837,0x777a79)
     B(0,34.412,-22.39,34.541,3.747,37.281,0x45484b)
     B(0,21.04,-44.599,44.92,34.104,.62,0x25303a)
     const ball=new T.SphereGeometry(13.259,far?12:near?52:32,far?8:near?33:19)
     ball.translate(0,17.974,-21.721)
     k.add(ball,haydenMetal())
     if(far){
       B(0,22.174,0,44.5,30.32,.083,museumGlass(true))
       return
     }
     const pane=museumGlass('rose')
     stages(roseTrusses,roseGallery,()=>roseCurtain(pane),roseThreshold,roseCourt)
   })
 }
 // The Rose and Gilder atria share translucent, fritted curtain glass.
 // The smaller windows have a dark reveal and the same street reflections.
 function museumGlass(clear){
   const rose=clear==='rose',key=rose?'amnhRoseCurtain':clear?'amnhAtrium':'amnhWings'
   if(k.shared[key])return k.shared[key]
   const m=new T.MeshStandardMaterial({color:0x56697a,roughness:.164,metalness:.17,opacity:clear?.392:1,
     transparent:clear,depthWrite:!clear,side:T.DoubleSide})
   m.userData.noShadow=true
   m.name=clear?'Museum · fritted wall':'Museum · recessed glazing'
   m.forceSinglePass=true
   m.customProgramCacheKey=()=> 'Museum curtain '+clear+(!k.eco&&k.roofField?.tex?' site':' sky')
   m.onBeforeCompile=s=>{
      window.CityLocalGlass?.(k,s,true)
      if(rose){
         s.vertexShader='varying vec2 amnhPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\namnhPane=uv*vec2(14.,19.);')
         s.fragmentShader='varying vec2 amnhPane;\n'+s.fragmentShader
      }
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 vG=normalize(vViewPosition)*mat3(viewMatrix),nG=normal*mat3(viewMatrix);
        vec3 posG=cameraPosition-vG*length(vViewPosition);
        vec3 dirG=reflect(-vG,nG),tG=vec3(nG.z,.0,-nG.x);
        float edgeG=clamp(dot(nG,vG),.0,1.);
        vec2 uvG=vec2(dot(posG,tG),posG.y);
        vec2 waveG=fract(uvG*vec2(.478,.312))-.5;
        vec2 rayG=vec2(dot(dirG,tG),dirG.y)/max(.07,edgeG);
        rayG+=.017*waveG*(1.-4.*waveG.yx*waveG.yx);
        vec2 panesG=abs(fract(rayG*vec2(16.,10.))-.5);
        vec3 skyG=mix(vec3(.717,.792,.92),vec3(.226,.353,.551),sqrt(max(.0,dirG.y)));
        float shadeG=.239+.166*sin(rayG.x*7.)+.13*cos(rayG.x*15.)+.052*sin(rayG.x*54.);
        vec3 backG=mix(vec3(.048,.069,.087),vec3(.189,.171,.151),smoothstep(.297,.451,max(panesG.x,panesG.y)));
        backG=mix(backG,skyG,smoothstep(shadeG,shadeG+.055,rayG.y));
        backG=mix(backG,vec3(.063,.093,.038),smoothstep(.016,.23,-rayG.y));
        #ifdef CITY_LOCAL_GLASS
          if(abs(nG.y)<.31&&length(vViewPosition)<142.)backG=mirrorVista(posG,nG,rayG,backG,skyG,.914);
        #endif
        float smG=1.-smoothstep(.007,.052,max(fwidth(uvG.x),fwidth(uvG.y)));
        float fritG=1.-smoothstep(.062,.198,length(fract(uvG*19.)-.5));
        float fG=pow(1.-edgeG,3.);
        outgoingLight=outgoingLight*.083+backG*vec3(.514,.672,.767)*(${clear?'.761':'.534'}+.326*fG);
        outgoingLight+=vec3(.117,.125,.127)*fritG*smG;
        ${rose?`
          // 5 by 10.5 foot units suspended from four-point steel spiders.
          vec2 nodeG=abs(fract(amnhPane+.5)-.5)*vec2(3.185,1.524);
          vec2 widthG=clamp(fwidth(amnhPane)*vec2(3.185,1.524)*.674,vec2(.003),vec2(.321));
          vec2 seamG=1.-smoothstep(vec2(.0),widthG+vec2(.013),nodeG);
          float ribG=max(seamG.x,seamG.y);
          float scaleG=max(widthG.x,widthG.y);
          float crossG=1.-smoothstep(.01,.023+scaleG,abs(nodeG.x-nodeG.y));
          crossG*=1.-smoothstep(.103,.146,length(nodeG));
          float spiderG=max(crossG,1.-smoothstep(.014,.038+scaleG,length(nodeG-vec2(.089))));
          spiderG*=1.-smoothstep(.041,.197,scaleG);
          outgoingLight*=vec3(.778,.969,1.027);
          outgoingLight=mix(outgoingLight,vec3(.042,.077,.096),ribG*.517);
          outgoingLight+=vec3(.178,.197,.202)*spiderG;
          diffuseColor.a=clamp(.227+.516*fG+.339*ribG+.541*spiderG,.0,1.);
        `:clear?'diffuseColor.a=(gl_FrontFacing?.363:.278)+.423*fG+.052*fritG*smG;':''}
        #include <opaque_fragment>`)
   }
   return k.shared[key]=m
 }
 function milford(){
   const m=tex(512,512,(c,w,h)=>{
     c.fillStyle='#796e65';c.fillRect(0,0,w,h)
     const W=w/7,H=h/10
     c.save();c.scale(1,1)
     for(let i=0;i<10;i++)for(let j=-1;j<8;j++){
        const x=W*(j+i%2*.5),y=H*i
        c.fillStyle=['#ddc9ba','#cebdb2','#d4c4b8','#d5c5b9','#d9cabe','#dcc9bd'][floor(random()*6)]
        c.fillRect(x+.493,y+.473,W-.732,H-.717)
        c.fillStyle='#fff4df86';c.fillRect(x+.55,y+.466,W-1.096,.661)
        c.fillStyle='#6255464d';c.fillRect(x+W-1.095,y+.98,.638,H-1.62)
     }
     c.restore();grit(c,w,h,5317)
   },0,1)
   if(!m.userData.milford){
      m.side=T.DoubleSide;m.roughness=.68;m.name='Gilder · Milford pink granite'
      m.userData.milford=true
      m.vertexColors=true
      const noise=k.shared.grassScan?.noise
      if(noise){
         m.onBeforeCompile=s=>{
           s.uniforms.gildGrain={value:noise}
           s.fragmentShader='uniform sampler2D gildGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec4 fleckG=texture2D(gildGrain,vMapUv*5.29);
             diffuseColor.rgb*=.856+.163*fleckG.x+.122*fleckG.y;
           `)
         }
         m.customProgramCacheKey=()=> 'Gilder stone 1'
      }
   }
   return m
 }
 // Local x runs from the north wing toward the south. The atrium is a
 // single tall opening, with two independently shaped stone jambs.
 function gilderJamb(s,y){
    const top=clamp((y-29.372)/5.018)
    const a=clamp((y-5.371)/10.66),b=clamp((y-19.23)/11.61)
    const w=4.686+3.428*(1-a*a*(3-2*a))+2.791*b*b*(3-2*b)+s*.296+.413*cos(y*.259-.817)
    return s*w*sqrt(max(0,1-top**3.61))
 }
 function gilderDepth(s,x,y){
    const u=abs(x),f=clamp((y-3.51)/4.81)
    const w=.205+s*.007*clamp(u*.257)
    const h=1.272+.862*cos(w*(u-6.419))+f*(1.217*cos(.214*u-.817)+.396*sin(y*.23+x*.124))
    return h-.2*(1-f)+.23*cos(u*.466+s*.461)-.169*f*cos(y*.39)
 }
 function gilderWind(x){return -1.661+.01657*x*x}
 const gilderProfiles=[
   [
    [[.099,.088],[.437,.039],[.839,.044],[.842,.418],[.482,.596],[.281,.867],[.111,.77],[.093,.498]],
    [[.139,.399],[.442,.172],[.819,.148],[.888,.441],[.805,.616],[.412,.748],[.169,.89],[.097,.68]],
    [[.112,.477],[.437,.149],[.822,.163],[.909,.417],[.856,.746],[.519,.616],[.146,.771],[.074,.655]],
    [[.139,.206],[.483,.123],[.879,.207],[.908,.449],[.851,.687],[.562,.939],[.211,.874],[.119,.606]],
    [[.207,.421],[.508,.331],[.819,.219],[.842,.416],[.781,.739],[.479,.886],[.208,.858],[.162,.663]]
   ],[
    [[.131,.124],[.458,.063],[.903,.107],[.911,.401],[.714,.884],[.426,.753],[.215,.516],[.122,.336]],
    [[.149,.291],[.493,.174],[.836,.239],[.884,.594],[.867,.732],[.617,.848],[.284,.642],[.106,.472]],
    [[.121,.386],[.464,.233],[.817,.126],[.882,.547],[.812,.823],[.493,.699],[.176,.863],[.079,.698]],
    [[.163,.313],[.462,.138],[.861,.273],[.865,.582],[.797,.884],[.396,.735],[.194,.712],[.121,.496]],
    [[.273,.344],[.554,.36],[.792,.187],[.906,.408],[.818,.654],[.521,.703],[.361,.821],[.243,.567]]
   ]
 ]
 function gilderSide(s,mat,port){
    const left=s<0,profiles=gilderProfiles[left?0:1]
    const steps=near?18:7,L=steps*4
    const levels=left?[.121,8.61,14.829,21.972,29.448,34.39]:[-1.718,8.371,15.319,21.732,28.111,34.39]
    const p=[],uv=[],color=[],index=[],view=[],tris=[]
    const edge=(t,y)=>gilderJamb(s,y)*(1-t)+s*(left?25.406+1.845*clamp((y-3.242)/3.196):23.104)*t
    const vec=(x,y,z)=>new T.Vector3(x,y,z)
    function rock(x,y,z,shade=1){
       p.push(x,y,z)
       uv.push((x+.563*y+z*.59)*.1067,(y-.513*x+z*.476)*.1113)
       const f=shade*(.737+.233*clamp((y-1.205)/2.218))
       color.push(f,f,f)
       return p.length/3-1
    }
    function quad(a,b,c,d,indices=index){
       indices.push(a,b,c,c,d,a)
    }
    function windowCourse(j){
       const y0=levels[j],y1=levels[j+1],H=y1-y0
       const profile=profiles[j],corners=[[0,0],[1,0],[1,1],[0,1]]
       const path=new T.CatmullRomCurve3(profile.map(v=>vec(...v,0)),true,'catmullrom',.361)
       const aim=profile.reduce((q,[x,y])=>[q[0]+x/8,q[1]+y/8],[0,0])
       const joints=[],n=near?5:2
       let prev
       for(let i=0;i<=L;i++){
          const j=floor(i/steps)%4,t=i%steps/steps
          const u=path.getPoint((i%L)/L),a=corners[j],b=corners[(j+1)%4]
          const X=a[0]+(b[0]-a[0])*t,Y=a[1]+(b[1]-a[1])*t
          let bank=[]
          // Walk from the shared course edge to the curved reveal. The
          // extra rings roll the cut edge into the dark insulated glass.
          for(let l=0;l<=n+3;l++){
             const r=l-n,t=min(1,l/n)
             const w=r<=0?0:r===1?.023:r===2?.038:.051
             const v=r<=0?0:r===1?.054:r===2?.084:.115
             const c=X+(u.x-X)*t+(aim[0]-u.x)*w
             const y=y0+H*(Y+(u.y-Y)*t+(aim[1]-u.y)*v)
             const x=edge(c,y)
             const z=gilderDepth(s,x,y)-(r<=0?0:r===1?.095:r===2?.341:.833)
             bank.push(rock(x,y,z,r<=0?1:r===1?.899:r===2?.661:.376))
             if(l>0&&prev)quad(prev[l-1],prev[l],bank[l],bank[l-1])
             if(l===n+3)joints.push([x,y,z])
          }
          prev=bank
       }
       const midpoint=y0+H*aim[1],m=edge(aim[0],midpoint)
       const exposed=(x,y)=>gilderDepth(s,x,y)-.821
       const depth=near?6:3
       prev=null
       for(let [x,y] of joints){
          const bank=[]
          for(let i=0;i<=depth;i++){
            const r=i/depth,u=m+(x-m)*r,h=midpoint+(y-midpoint)*r
            bank.push(view.length/3)
            view.push(u,h,exposed(u,h))
            if(prev&&i)quad(prev[i-1],prev[i],bank[i],bank[i-1],tris)
          }
          prev=bank
       }
       if(!near)return
       // Tangible edge beads, paired mullions and the transom lines
       // stop at each window's own contour.
       function rail(q,t){
          const a=[]
          for(let j=1;j<joints.length;j++){
             const A=joints[j-1],B=joints[j]
             if((A[q]<t)===(B[q]<t))continue
             const f=(t-A[q])/(B[q]-A[q]),u=A[1-q]+(B[1-q]-A[1-q])*f
             a.push(u)
          }
          a.sort((a,b)=>a-b)
          for(let j=0;j+1<a.length;j+=2){
             const low=a[j],high=a[j+1]
             if(high-low<.17)continue
             const n=q?Math.ceil((high-low)*.912):1
             let A
             for(let i=0;i<=n;i++){
                const r=low+(high-low)*i/n,x=q?r:t,y=q?t:r
                const C=[x,y,exposed(x,y)+.058]
                if(A)R(...A,...C,q?.049:.043,0x302c2b,5)
                A=C
             }
          }
       }
       for(let x=7.56;x<27;x+=2.046)rail(0,x*s)
       rail(1,midpoint+.214)
    }
    for(let j=0;j<5;j++)windowCourse(j)
    // Deep returns around the main aperture, then the north/south
    // ends of the wall. Follow the exact same samples as the windows.
    for(let a of [0,1]){
      let prev
      for(let j=0;j<5;j++)for(let i=j?1:0;i<=steps;i++){
         const y=levels[j]+(levels[j+1]-levels[j])*i/steps
         const x=edge(a,y),z=gilderDepth(s,x,y)
         const d=a?-14.61:gilderWind(x)-.087
         const bend=a?0:(-s*.159)
         const u=rock(x,y,z,.979),v=rock(x+bend,y,z-.174,.937),w=rock(x+bend,y,d,a?.753:.46)
         if(prev){quad(prev[0],u,v,prev[1]);quad(prev[1],v,w,prev[2])}
         prev=[u,v,w]
      }
    }
    let prev
    for(let i=0;i<=steps;i++){
       const x=edge(i/steps,34.39),y=34.39,z=gilderDepth(s,x,y)
       const h=y+1.361*cos(clamp(abs(x)*.067)*PI*.5)**2
       const a=rock(x,y,z),b=rock(x,h,z),c=rock(x,h,-12.349)
       if(prev){quad(prev[0],a,b,prev[1]);quad(prev[1],b,c,prev[2])}
       prev=[a,b,c]
    }
    const g=new T.BufferGeometry()
    for(const [key,data,n] of [['position',p,3],['color',color,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
    g.setIndex(index);g.computeVertexNormals();k.add(g,mat)
    mesh(view,tris,port)
 }
 // One atlas shared by the entrances. Content is set in the same hierarchy
 // used outside: landmark, department, entrance route, accessibility.
 function visitorGuide(x,d,y,a,kind){
   const draws=k.shared
   const guides=draws.amnhGuides??=new T.MeshStandardMaterial({roughness:.541,map:k.tex(1024,512,(c,w,h)=>{
       for(let i=0;i<4;i++){
          const publicDoor=i===0,member=i===1,rose=i===2
          c.save();c.translate(i*256,0)
          const color=publicDoor?'#b63329':member?'#334944':rose?'#22375c':'#61493b'
          c.fillStyle=color;c.fillRect(0,0,256,512)
          function line(text,y,size,strong=true){
             c.font=(strong?'bold ':'')+size+'px Arial'
             c.fillText(text,20,y,218)
          }
          c.fillStyle='#fff8e9'
          line('American',42,27)
          line('Museum of',68,27)
          line('Natural History',94,27)
          c.fillRect(20,123,216,3)
          line(publicDoor?'GILDER CENTER':member?'MEMBERS':rose?'ROSE CENTER':'MUSEUM',158,20)
          line(member?'Welcome':'Entrance',203,43)
          line(rose?'Earth and Space':publicDoor?'Tickets and entry':member?'Membership desk':'Main entrance',240,21,false)
          c.save();c.translate(126,328);c.fillRect(-6,-27,12,63)
          c.beginPath();c.moveTo(-29,-9);c.lineTo(0,-39);c.lineTo(29,-9)
          c.strokeStyle='#fff8e9';c.lineWidth=10;c.stroke();c.restore()
          c.fillRect(20,392,216,2)
          line('Plan your visit',427,21)
          line('amnh.org',458,22,false)
          c.fillStyle='#d4ad70';c.fillRect(3,488,250,20)
          c.restore()
       }
   })})
   G(x,y,d,a,()=>{
      const m=0x26282a
      B(0,.028,0,.856,.065,.591,m)
      B(0,.088,0,.736,.062,.458,0x474643)
      for(let s of sides){
         B(s*.262,.874,0,.056,1.612,.073,m)
         B(s*.307,1.761,.048,.046,.044,.012,0x8f8780)
      }
      B(0,1.019,0,.786,1.542,.086,m)
      const g=new T.PlaneGeometry(.751,1.504),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,.25*(kind+.012+uv.getX(i)*.976),.005+uv.getY(i)*.99)
      g.translate(0,1.019,.052);k.add(g,guides)
   })
 }
 function gilderAtrium(pane){
    const pale=0xd5cab8,bronze=0x47413a,shadow=0x494139,rail=0x665447
    const A=gilderWind
    const lamp=k.shared.amnhRailGlow??=new T.MeshBasicMaterial({color:0xffe5af})
    B(0,15.721,-19.391,48.43,33.86,15.989,0x75685b)
    B(-17.365,15.568,-7.876,18.671,34.341,10.64,shadow)
    B(15.749,15.416,-8.398,14.36,34.894,10.842,shadow)
    B(0,32.712,-8.501,49.459,2.519,13.525,cream)
    B(0,16.291,-11.211,16.845,33.681,.208,0x5c5145)
    if(near){
       // Daylit gallery landings peeking through the central window.
       for(let j=0;j<5;j++){
          const y=3.804+j*5.694
          B(0,y,-10.78,16.54,2.641,.977,0x342e29)
          for(let i=-4;i<=4;i++){
             B(i*1.91,y+.184,-10.23,.393,2.793,.366,pale)
             B(i*1.91+.89,y+1.32,-10.212,1.164,.03,.158,lamp)
          }
       }
       function bridge(level,turn,offset){
          const p=[],ix=[]
          for(let i=0;i<=34;i++){
             const x=(i/34-.5)*17.641,X=x*turn,d=offset-.742*cos((x+1.67)*.412)
             const y=level+.159*X+.948*sin(X*.511+.724)
             const h=.714+.294*cos(X*.414)+.0092*X*X
             const a=p.length/3
             p.push(x,y-h,d-.422,x,y-h*.916,d-.047,x,y-h*.717,d+.127,x,y,d+.141,x,y,d-2.791)
             if(i)for(let j=0;j<4;j++)ix.push(a+j-5,a+j,a+j+1,a+j+1,a+j-4,a+j-5)
             if(i%2===0)post(x,d,y,y+.831,.027,rail,5)
          }
          mesh(p,ix,pale)
       }
       bridge(8.563,1,-5.694);bridge(20.537,-1,-8.602)
       for(let j=0;j<2;j++){
          const p=[],ix=[]
          const axis=j?-5.711:5.69
          for(let i=0;i<=34;i++){
             const y=1.622+i*.922,x=axis+1.53*sin(y*.415+j*3.55)
             const r=1.518+.703*cos(y*.634+j*3.454)
             for(let l=0;l<9;l++){
                const t=l*Tau/9,n=p.length/3,q=l===8?n-8:n+1
                p.push(x+r*cos(t),y,-6.113+r*.886*sin(t))
                if(i)ix.push(n-9,n,q,q,q-9,n-9)
             }
          }
          mesh(p,ix,pale)
       }
       for(let i=0;i<9;i++){
         const x=i*1.718-6.933
         B(x,28.961,-4.827,.236,.109,4.661,0xe3d9bf)
         B(x,28.888,-4.834,.087,.08,3.119,lamp)
       }
    }
    const p=[],I=[]
    for(let j=0;j<=27;j++){
       const x=(j/27-.5)*17.112,z=A(x),i=p.length/3
       p.push(x,4.22,z,x,34.365,z)
       if(j)I.push(i-2,i,i+1,i+1,i-1,i-2)
    }
    mesh(p,I,pane)
    for(let j=-5;j<=5;j++){
       const x=j*1.574
       let top=34.33
       while(top>5.66&&abs(x)>abs(gilderJamb(x<0?-1:1,top)))top-=.127
       if(top<5.713)continue
       post(x,A(x)+.042,5.542,top,.064,bronze,7)
       if(near)post(x+.023,A(x)+.094,5.552,top,.016,0xaa9e91,5)
    }
    for(let j=0;j<10;j++){
       const y=5.42+2.936*j
       const l=gilderJamb(-1,y),r=gilderJamb(1,y)
       for(let i=0;i<9;i++){
          const x=l+(r-l)*i/9,u=l+(r-l)*(i+1)/9
          R(x,y,A(x)+.032,u,y,A(u)+.032,.058,bronze,6)
       }
    }
 }
 function gilderEntrance(){
    const iron=0x4c4940,shadow=0x272523,steel=0x8d8b82,bronze=0x8d704a
    const low=1.433,dark=0x2d3131
    const glow=k.shared.amnhRailGlow??=new T.MeshBasicMaterial({color:0xffe5af})
    B(0,3.134,-2.952,17.111,4.437,1.33,dark)
    B(0,3.269,-1.219,14.628,3.836,.262,iron)
    if(near){
       B(0,1.57,.663,15.091,.082,3.771,0x695848)
       B(0,4.826,.288,15.093,.622,3.615,shadow)
       B(0,4.37,-.229,14.541,.22,.338,0x776553)
       for(let s of sides)B(s*7.096,3.054,.471,.336,3.991,3.435,bronze)
       for(let j=0;j<17;j++){
           const x=(j-8)*.843
           B(x,4.576,.51,.201,.177,2.664,0x8d6a4c)
           B(x,4.39,.941,.131,.026,1.892,glow)
           B(x,3.29,-1.02,.097,3.621,.311,0x765538)
           B(x,2.129,-.611,.749,1.05,.859,0x896a4e)
           B(x,2.699,-.529,.783,.073,1.184,0xc7baa1)
           if(j%4===2)B(x,3.393,-.648,.753,.546,.073,0xeed8a4)
       }
    }
    for(let j=0;j<4;j++){
       const x=(j-1.5)*3.556
       if(!near){
          B(x,3.276,2.072,3.423,3.561,.036,museumGlass(false))
          continue
       }
       P(x,4.431,2.195,3.478,.482,museumGlass(false))
       B(x,3.055,2.126,.087,3.172,.039,shadow)
       for(let s of sides){
          const X=x+s*.871
          P(X,2.814,2.197,1.657,2.664,museumGlass(true))
          B(X,1.58,2.239,1.633,.203,.041,bronze)
          B(X,4.148,2.248,1.653,.124,.066,bronze)
          B(x+s*.067,2.824,2.238,.061,2.776,.134,bronze)
          B(x+s*1.732,3.244,2.193,.111,3.694,.167,iron)
          B(X,2.681,2.233,1.58,.036,.033,0xddcfb5)
          B(x+s*.244,2.713,2.344,.046,1.206,.053,0x877556)
          for(let z of [2.148,3.25])B(x+s*.245,z,2.287,.048,.027,.147,bronze)
       }
       B(x,4.781,2.272,3.489,.373,.149,iron)
       for(let s of sides)B(x+s*.98,4.781,2.358,.729,.044,.026,0xd5bc8f)
       B(x,4.782,2.365,.261,.087,.046,j===1||j===2?0x548552:0x82403a)
    }
    // Bent canopies form a shallow V. The trailing apron sits behind
    // the pale edge, with the main span open between the stone returns.
    for(let j=0;j<4;j++){
       const x=(j-1.5)*5.031,d=j===1||j===2?5.209:4.451
       const y=5.387+(j===0?.298:j===3?.064:0)
       B(x,y,d*.5-.177,5.026,.219,d+.361,0x978676)
       B(x,y-.135,d*.5-.106,4.997,.073,d+.115,0x756b57)
       B(x,y+.064,d,5.031,.236,.086,0xa79677)
       B(x,y-.176,d-.342,4.867,.02,.053,glow)
       if(!near)continue
       for(let i=0;i<9;i++)B(x+(i-4)*.531,y-.183,d*.5-.081,.037,.042,d-.258,0xcbbc9f)
       for(let i=0;i<4;i++){
          const X=x+(i-1.5)*1.107
          B(X,y-.206,d-.783,.177,.03,.141,glow)
       }
    }
    for(let d of sides){
       const x=d*7.196
       B(x,3.382,2.215,.151,3.832,.168,iron)
       B(x,1.723,2.211,.25,.649,.243,bronze)
       B(x,3.252,2.307,.049,2.25,.057,0x9f9990)
       B(x,5.056,3.212,.209,.203,1.996,iron)
    }
    B(0,5.459,5.256,10.08,.287,.071,0x938878)
    P(0,5.467,5.299,9.768,.248,label('RICHARD GILDER CENTER FOR SCIENCE, EDUCATION, AND INNOVATION','#4a433d','#d5cbb7',28,924,43))
    if(!near)return
    for(let i=0;i<8;i++){
       const x=(i-3.5)*1.833
       B(x,low-.105,2.069,1.831,.267,1.636,stone)
    }
 }
 function westApproach(){
    const stone=tex(384,384,(c,w,h)=>{
      c.fillStyle='#77736c';c.fillRect(0,0,w,h)
      for(let i=0;i<6;i++)for(let j=-1;j<7;j++){
         const x=j*64+i%2*32,y=i*64
         c.fillStyle=['#bcb8b1','#b2b0ac','#b9b7b2','#c1bcb5','#bdbab0'][floor(random()*5)]
         c.fillRect(x+.647,y+.562,63.218,63.147)
         c.fillStyle='#ffefde75';c.fillRect(x+.957,y+.73,62,.856)
      }
      grit(c,w,h,3840)
    },0,1)
    const h=(u,d)=>gilderGround(u,d,grade)
    const basalt=0x605851,metal=0x333832,timber=0x8d5d37
    const ray=k.rng(1090575)
    const nearGarden=near&&window.CityBotanical?.(k,{name:'Gilder entrance grove',seed:1090575,fine:false})
    const P=[],U=[],I=[]
    for(let j=0;j<=32;j++){
       const d=.81+.9375*j
       for(let i=0;i<=16;i++){
          const x=gilderEdge(-1,d)+(gilderEdge(1,d)-gilderEdge(-1,d))*i/16
          const n=P.length/3
          P.push(x,h(x,d),d);U.push(x*.219,d*.264)
          if(i&&j)I.push(n-18,n-1,n,n,n-17,n-18)
       }
    }
    mesh(P,I,stone,U)
    if(!near)return
    // A continuous edge with occasional slatted seating. The north fork
    // stays open where the path returns towards the Rose Center.
    for(const s of sides){
       for(let i=0;i<40;i++){
          const d=3.21+i*.679
          if(s<0&&d>10.279&&d<19.141)continue
          const u=gilderEdge(s,d),w=gilderEdge(s,d+.68),y=h(u,d),a=atan2(w-u,.68)
          const solid=westSeats.some(([t,A,B])=>s===t&&d>=A-.59&&d<=B+.427)
          if(!solid)B((u+w)*.5+s*.052,y-.044,d+.34,.141,.162,hypot(.696,w-u),basalt,a)
          if(nearGarden&&d<26.7){
             const X=u+s*(solid?1.372:.795)+ray()*.241,z=d+ray()*.787
             const Y=grade(westAxis-X,westZero-z)-.161
             nearGarden.add('laurel',X,Y,z,.887+ray()*.57,.413+ray()*.419,0xb3be81)
             if(i%2===0)nearGarden.add('laurel',X+s*.875,Y-.094,z+.536,1.292,.612+ray()*.498,0x8fa173)
          }
          if(i%4===0&&!solid){
             const X=u+s*.46,Y=grade(westAxis-X,westZero-d)
             post(X,d,Y-.123,Y+.581,.087,metal,9)
             post(X,d,Y+.582,Y+.67,.08,0xb7b8ac,9)
             post(X,d,Y+.67,Y+.706,.094,metal,9)
          }
       }
    }
    for(const [s,a,b] of westSeats){
       const n=Math.ceil((b-a)/.217),pitch=(b-a)/n
       for(let i=0;i<n;i++){
          const d=a+(i+.5)*pitch,x=gilderEdge(s,d)+s*.337
          const X=gilderEdge(s,d+.14)+s*.337,z=atan2(X-x,.14),L=pitch/Math.max(.72,cos(z))
          const y=h(x,d)
          B(x,y+.113,d,.563,.468,L+.014,0x9c9283,z)
          B(x,y+.356,d,.609,.041,L+.007,metal,z)
          for(let q of sides){
             const dX=sin(z)*q*L*.251,dZ=cos(z)*q*L*.251
             B(x+dX,y+.412,d+dZ,.626,.064,L*.431,i%4===1?0x966741:timber,z)
          }
       }
       for(let j=0;j<(s<0?1:2);j++){
          const d=(a+b)*.5+j*.904,x=gilderEdge(s,d)+s*.337
          const angle=atan2(gilderEdge(s,d+.172)-gilderEdge(s,d-.172),.344)-s*PI/2
          museumGuest(x,d,angle,h(x,d),.441,j===1?-.143:.109,true)
       }
    }
    for(const [x,d,a,kind] of westGuides)visitorGuide(x,d,h(x,d),a,kind)
    for(let [x,d,a] of [[-3.868,7.931,3.12],[-4.569,8.419,2.723],[3.659,6.109,.413],
       [4.114,7.194,-2.83],[1.798,12.239,-3.018],[-1.627,18.532,-.762]])
       museumGuest(x,d,a,h(x,d),0,.06,false)
    if(nearGarden)nearGarden.flush()
 }
 function museumGuest(x,z,a,y,seat=0,look=.02,pair=false){
    const frame=k.frame?.().elements,data=k.parent?.userData
    if(!frame||!data)return
    ;(data.diners??=[]).push([frame[12]+x*frame[0]+z*frame[8],frame[14]+x*frame[2]+z*frame[10],
       a+atan2(frame[8],frame[10]),y+frame[13],seat,false,look,pair,seat?null:'view'])
 }
 function gilder(){
   G(westAxis,0,westZero,PI,()=>{
     if(far){
        B(-1.137,15.528,-12.967,48.46,37.54,28.392,0xdbc9b9)
        B(.04,16.171,1.651,11.68,32.219,1.018,glass)
        return
     }
     const mat=milford(),port=museumGlass(false),pane=museumGlass(true)
     B(0,34.171,-14.691,49.457,.344,26.116,0xa69c90)
     for(let j=0;j<4;j++){
        const x=j*9.182-13.751
        B(x,35.239,-17.576,8.976,1.874,8.436,0xa59d93)
        B(x,36.238,-17.566,9.028,.137,8.477,0xc1b5a1)
        if(near)for(let i=0;i<7;i++)B(x,34.606+i*.194,-13.328,8.545,.057,.103,0x6d645f)
     }
     stages(function northStone(){gilderSide(-1,mat,port)},
       function southStone(){gilderSide(1,mat,port)},
       function museumInterior(){gilderAtrium(pane)},
       gilderEntrance,westApproach)
   })
 }
 function gardens(){
   if(!near)return
   // Join existing park ground at each edge. New paving is lightly raised.
   const paving=cached(()=>granite.clone());paving.color.set(0xbdb9b4)
   function band(x,z,X,Z,w,m,dy=-.083){
     const L=hypot(X-x,Z-z),a=atan2(X-x,Z-z)
     const n=Math.ceil(L/1.81),p=[],I=[]
     for(let j=0;j<=n;j++){
       const t=j/n
       for(let s of sides){
         const u=x+t*(X-x)+s*w*.5*cos(a),v=z+t*(Z-z)-s*w*.5*sin(a)
         p.push(u,grade(u,v)+dy,v)
       }
       const i=j*2
       if(j)I.push(i-2,i,i+1,i-2,i+1,i-1)
     }
     const uv=[]
     for(let i=0;i<p.length;i+=3)uv.push(.64*p[i],.61*p[i+2])
     mesh(p,I,paving,uv)
   }
   band(-133,-.71,-86,-.71,31.87,0xaeaaa1)
   // The north and west forecourts follow the surveyed drive in roseCourt and westApproach.
   band(28.04,-109.116,45.913,-109.527,4.842,0xb7aca3,-.113)
   band(45.913,-109.527,48.13,-77.62,4.831,0xb7aca3,-.096)
   band(48.14,-77.61,74.35,-77.46,4.812,0xb9aea5)
   band(73.61,-77.59,97.71,-63.45,4.786,0xb6aba4)
   band(97.61,-63.45,123.64,-57.54,4.791,0xb7aea6)
   const fence=tex(192,96,(c,w,h)=>{
      c.fillStyle='#293329'
      for(let j=0;j<13;j++){
        c.fillRect(j*15,4,2,89);c.fillRect(j*15,0,j===0?5:3,6)
      }
      c.fillRect(0,8,w,4);c.fillRect(0,h-9,w,4);c.fillRect(0,0,6,h)
   })
   fence.alphaTest=.48;fence.side=T.DoubleSide
   for(const [x,z,X,Z] of [[-127.16,-117.28,-126.32,-30.79],[-126.26,28,-126.91,117.14],[-124.84,120.48,-42.75,120.89],[79.88,120.38,111.49,120.52],[144.661,105.37,165.9,102.61],[166.84,-104.01,166.84,-22.22]]){
     const n=Math.ceil(hypot(X-x,Z-z)/3.448)
     for(let j=0;j<n;j++){
       const a=x+(X-x)*j/n,b=z+(Z-z)*j/n,c=a+(X-x)/n,d=b+(Z-z)/n
       const e=grade(a,b),f=grade(c,d)
       mesh([a,e-.091,b,c,f-.091,d,c,f+1.09,d,a,e+1.09,b],[0,1,2,0,2,3],fence,[0,0,1,0,1,1,0,1])
     }
   }
 }
 const stages=(...steps)=>k.phases?k.phases(...steps):steps.forEach(fn=>fn())
 // Split the three exterior groups at their existing phase boundaries.
 // Otherwise a single pigment batch spans over 200 m including the glass
 // cube, Gilder gardens and the far-side entrance all at once.
 let first=0
 function startWing(){
    if(!near||!k.flush)return
    k.flush();first=k.parent.children.length
 }
 function finishWing(bit){
    if(!near||!k.flush)return
    k.flush()
    const children=k.parent.children
    for(;first<children.length;first++)children[first].userData.amnhFace=bit
 }
 G(b.x,0,b.z,b.ry,()=>stages(museumCore,eastern,romanesque,startWing,
   roseCenter,function northShell(){finishWing(1)},
   gilder,function westShell(){finishWing(2)},
   gardens,startWing,terraceBeds,function eastSteps(){G(C,0,0,0,forecourt)},
   function eastEntry(){G(C,0,0,0,memorial)},function eastShell(){finishWing(4)},
   function rotunda(){if(near)G(C,F,HZ,0,()=>window.AmnhHall?.build(k))},
   function fourthFloor(){if(wing)wing.build(k,b)},
   function oceanLife(){if(near)window.AmnhOcean?.build(k)}))

}
const bins=['1083846','1090575']
window.Landmarks||={}
window.Landmarks.amnh={bins,combine:true,north:-61,h:44.51,maskTree,build,walk,block,phased:true,phaseMid:true,
  prepareView(group,eye,site){
    if(window.AmnhOcean?.prepareView(group,eye,site))return
    window.AmnhFossils?.prepareView(group,eye,site)
    let rec=group.userData.amnhFaces
    if(!rec)rec=group.userData.amnhFaces={
       rows:group.children.filter(m=>m.userData.amnhFace),
       lobby:group.children.find(m=>m.material?.userData?.fossilLayer===0),
       bits:-1
    }
    // Leaving floor four restores the entire floor-two batch at once.
    // Reapply both display masks even for a return to the exact same lift.
    const enabled=rec.lobby?.visible!==false
    if(rec.enabled!==enabled){
       rec.enabled=enabled;rec.bits=-1
       if(group.userData.amnhRotunda)group.userData.amnhRotunda.live=undefined
    }
    if(enabled)window.AmnhRotunda?.prepareView(group,eye,site)
    if(!rec.rows.length)return
    const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
    // Keep the load-bearing shell visible. Only the exterior wings are
    // omitted behind the opaque museum, and only inside the near approach.
    // Upstairs the existing room/portal visibility owns the whole model.
    const closed=rec.lobby&&x>24.15&&x<37.64&&z>62.1&&z<67.85&&y>8.44&&y<12.35&&
       group.userData.amnhRotunda?.live===false
    const front=z>66&&z<168&&x> -11&&x<44&&y<14.94
    const rear=z< -93&&z> -152&&x> -4&&x<39&&y<13
    const bits=closed||!enabled?0:front?4:rear?3:7
    if(rec.bits===bits)return
    for(let mesh of rec.rows)mesh.visible=!!(mesh.userData.amnhFace&bits)
    rec.bits=bits
  },
  label:'American Museum of Natural History',
  init(k,b){
    const h=k.height,c=cos(b.ry),s=sin(b.ry),base=h?.(b.x,b.z)||0
    museumGrade=(x,z)=>(h?.(b.x+x*c+z*s,b.z+z*c-x*s)??base+1.74)-base
    this.ignoreBins=[bins[0]]
    // Retain the NYC outer ring, replacing only the interior of the rotunda,
    // its entry portal and the leading edge of the arrival drive.
    const p=b.members[bins[0]].map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))
    const east=p.findIndex(([x,z])=>abs(x-48.1)<.51&&abs(z-95.3)<.53)
    const west=p.findIndex(([x,z])=>abs(x+8.6)<.61&&abs(z-95.5)<.6)
    if(east>=0&&west>east)p.splice(east+1,west-east-1,[39,95.31],[39,75.43],[1.17,75.43],[1.17,95.44])
    for(let point of p)if(abs(point[1]+.71)<18.88&&point[0]<-89.19)point[0]=-89.19
    shells.length=0
    this.walls=[p]
    if(window.AmnhFossils){
      this.ignoreBins=bins;this.walls=[]
      this.lifts=[...AmnhFossils.lifts,...(window.AmnhOcean?.lifts||[])]
      for(const a of [p,b.members[bins[1]].map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))]){
        const [l,t,r,d]=CityGeo.bbox(a)
        shells.push({a,l,t,r,b:d})
      }
    }
  }
}
})()







