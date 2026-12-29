'use strict'
// Heckscher Playground and Umpire Rock. Coordinates in the 29 degree
// park grid, heights in metres NAVD88. See research/heckscher.md.
;(()=>{
 const {PI:pi,sin,cos,abs,hypot,floor,ceil,round,max,min,sqrt,atan2,pow}=Math
 const TAU=pi*2,HALF=pi/2,S=[-1,1],clamp=(v,l=0,r=1)=>max(l,min(r,v))
 const mix=(x,z,t)=>x+(z-x)*t,s=t=>(t=clamp(t),t*t*(3-2*t))
 const OX=-496.38786226276,OZ=-5127.84378782775,A=.06274657313916,C=cos(A),D=sin(A)
 const X0=-545,Z0=-312,world=(x,z)=>[OX+C*x+D*z,OZ+C*z-D*x]
 const park=(u,v)=>[C*(u-OX)-D*(v-OZ),D*(u-OX)+C*(v-OZ)]
 const axis=(x,z,a)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
 const move=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
 const Y=17.414,brickY=17.917,towerY=19.622
 const white=0xe0dace,coal=0x353635,smoke=0x565752,grey=0x97968a,stone=0xb7ad98
 const coping=0xc5bca7,pine=0x795137,cedar=0x8b7d62,reed=0xb49f79,dry=0x524b3d
 const brass=0xb79652,quartz=0xdaccaf,iron=0x42433f,steel=0x84898a,chrome=0xd0d5d1
 const navy=0x245081,chestnut=0x803629,burgundy=0xa04e3e,clay=0x975040,terra=0xa45847
 const turf=0x6e824a,leaf=0x42573a,bark=0x65523e
 let height=()=>17.13,rockStepsX=104,rockStepsZ=117
 const ground=(x,z)=>height(OX+C*x+D*z,OZ+C*z-D*x)
 function init(k){
   height=k.height
   const m=k.eco?.656:.553
   rockStepsX=ceil(55/m);rockStepsZ=ceil(62/m)
   join();setPlaces()
 }
 // The depression under the terrace is narrow. Only the covered 7 by
 // 5 window changes. The shared 16 m grid still owns its four slopes.
 function relief(values,head){
   const rows=[
    [1878,1764,1733,1725,1721,1720,1717],
    [1854,1719,1718,1718,1720,1720,1722],
    [1819,1718,1718,1717,1720,1722,1726],
    [1773,1718,1717,1719,1724,1728,1732],
    [1818,1737,1731,1734,1747,1752,1752]
   ]
   for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      const q=head(-1104+16*i,-5440+16*j)
      values[q]=min(values[q],rows[j][i])
   }
 }
 // Class 2 returns, 65th percentile in four-metre cells. Empty
 // observations use the surrounding field, never a zero-metre pit.
 const heights=[
   [0,0,0,0,0,0,0,0,182,181,181,179,178,177],
   [0,0,0,0,0,0,214,183,183,181,181,179,178,177],
   [0,0,0,0,201,217,218,211,206,181,181,179,178,177],
   [0,0,0,205,233,243,248,227,223,182,181,179,178,177],
   [0,0,216,229,226,246,248,246,236,228,181,179,178,178],
   [0,0,231,236,230,234,236,245,249,247,181,181,179,178],
   [0,214,225,236,227,225,228,238,250,250,231,182,180,177],
   [0,216,221,232,235,230,237,232,245,238,234,218,193,177],
   [221,222,221,228,236,240,243,246,241,238,233,220,199,177],
   [224,224,224,233,237,241,246,247,240,237,233,212,193,178],
   [221,225,226,233,232,235,243,246,239,232,217,206,181,177],
   [211,219,227,231,231,233,240,241,230,223,214,205,178,174],
   [0,217,220,224,228,225,233,231,223,215,202,180,178,174],
   [0,216,214,213,215,214,209,222,212,203,190,179,175,174],
   [0,0,211,208,204,199,203,201,200,191,179,175,175,174],
   [0,0,208,204,199,194,191,187,180,179,178,175,175,174]
 ]
 function interp(x,z,base){
   const i=(x+614)*.25,j=(z+362)*.25,a=floor(i),b=floor(j),u=i-a,v=j-b
   const read=(p,q)=>heights[q]?.[p]*.1||base
   return mix(mix(read(a,b),read(a+1,b),u),mix(read(a,b+1),read(a+1,b+1),u),v)
 }
 // Glacial scoring follows the grain of the outcrop, while the larger
 // transverse fractures step across the deposited strata.
 function granite(x,z,val){
   if(x< -618||x> -562||z< -362||z> -298)return val
   const u=x+585,v=z+330
   const t=u*.842+v*.539+.39*sin(v*.33+u*.186)
   const f=v*.882-u*.373+.30*cos(.796*u+.361*v)
   const m=interp(x,z,val)
   const weight=s((m-val-.15)*.65)
   const r=.154*sin(1.023*t)+.087*sin(t*2.449+.332*sin(f*1.227))+.063*sin(1.976*f+1.27)
     -.128*pow(abs(cos(.841*f)),21)-.21*pow(abs(sin(.629*t+.82*cos(.327*f))),17)
   return max(val,m+r*weight)
 }
 const capX=z=>min(-482.5,-485-.42*(z+285))
 const south=x=>-268+18.3*s((x+595)/8)*s((-x-509)/9)
 function reach(x,z){return min(x+618,capX(z)-x,z+362,south(x)-z)}
 function surface(x,z){
   const g=ground(x,z),edge=reach(x,z)
   if(edge<=0)return g+.032
   const platform=Y+.071*s((x+554)/33)+.147*s((z+309)/32)+.144*s((x+515)/12)
   const court=platform+.296*s((z+278)/11)
   const patch=max(g+.046,mix(g+.046,court,s(edge*.214)))
   let y=granite(x,z,patch)
   const d=hypot(x+572.175,z+317.265)
   if(d<4.673)y=mix(min(y,19.748),y,s((d-2.033)/2.64))
   return mix(g+.032,y,s(edge*.3125))
 }
 // Interpolate the very same triangles traversed at walking height,
 // including which diagonal of each quadrilateral was used.
 function soil(x,z){
   if(x< -618||x>=-563||z< -362||z>=-300)return surface(x,z)
   const i=(x+618)*rockStepsX/55,j=(z+362)*rockStepsZ/62
   const a=floor(i),b=floor(j),u=i-a,v=j-b
   const x0=-618+55*a/rockStepsX,z0=-362+62*b/rockStepsZ
   const x1=x0+55/rockStepsX,z1=z0+62/rockStepsZ
   const lo=surface(x0,z1),hi=surface(x1,z0)
   return u+v<1?surface(x0,z0)*(1-u-v)+hi*u+lo*v:surface(x1,z1)*(u+v-1)+hi*(1-v)+lo*(1-u)
 }
 function groundDelta(x,z){
   const [u,v]=park(x,z)
   return reach(u,v)<0?0:soil(u,v)-height(x,z)
 }
 function maskTree(x,z){
   const [u,v]=park(x,z)
   // Suppress only old stems on the two stainless sprays, landing
   // and wall. New trees are placed in the surveyed planter beds.
   return u>-568&&u< -553&&v> -344&&v< -325
 }
 function coversPlay(x,z){
   const [u,v]=park(x,z)
   return (abs(u+539.341)<.097&&abs(v+299.856)<.097)||(abs(u+524.811)<.097&&abs(v+299.715)<.097)
 }
 function maskFurniture(x,z){
   if(x< -1141||x> -970||z< -5478||z> -5334)return false
   const [u,v]=park(x,z)
   return reach(u,v)>0
 }
 const rockGate=[-572.175,-317.265],wet=[-553.39,-321.471]
 const towers=[
   [-574.567,-298.269,2.493,19.503,4.098],
   [-565.135,-296.423,1.642,19.566,3.009],
   [-562.453,-305.435,2.187,19.702,3.637],
   [...rockGate,2.18,19.796,2.34],
   [...wet,5.296,17.933,6.792],
   [-506.947,-337.903,1.531,19.412,1.658]
 ]
 const towerAngles=towers.map(()=>[])
 const links=[]
 function link(i,j,w,style=0){
   const [x,z,r,y]=towers[i]
   const [X,Z,R,Y1]=typeof j==='number'?towers[j]:[...j,0,soil(...j)+.03]
   const a=atan2(X-x,Z-z),c=cos(a),d=sin(a),l=hypot(X-x,Z-z)
   const pad=(r)=>r?sqrt(max(0,r*r-w*w))-.072:0
   const u=pad(r),v=l-pad(R),length=v-u
   towerAngles[i].push([a,Math.asin(min(1,(w+.255)/r))])
   if(R)towerAngles[j].push([a+pi,Math.asin(min(1,(w+.255)/R))])
   const startX=x+u*d,startZ=z+u*c
   const rise=style===1?ceil((y-Y1)/.161):0
   function point(t,q=0){return[startX+t*d+q*c,startZ+t*c-q*d]}
   function along(x,z){return [(x-startX)*d+(z-startZ)*c,(x-startX)*c-(z-startZ)*d]}
   function deck(t){
     const f=clamp(t/length)
     if(style===1)return mix(y,Y1,clamp((floor(f*rise)+1)/rise))
     if(style===2)return mix(y,Y1,s((f-.068)*1.14))+.124*f
     return mix(y,Y1,s((f-.047)*1.105))
   }
   links.push({i,j,a,x:startX,z:startZ,length,w,style,rise,point,along,deck,y,end:Y1})
 }
 // The west slide starts halfway along the cross-bridge, facing
 // Umpire Rock. Keep the slot and both collision edges in the deck
 // frame so they share the same cut, including on lower LODs.
 function chute(d){
   const center=d.length*.5,w=d.length/16,length=3.827
   const point=(t,q=0)=>d.point(center-q,d.w+t)
   const along=(x,z)=>{
      const [u,v]=d.along(x,z)
      return [v-d.w,center-u]
   }
   const top=d.deck(center),end=soil(...point(length))+.146
   const deck=t=>mix(top,end,s((t/length-.052)*1.104))
   d.slot={w,center}
   links.push({point,along,deck,w,length,style:2,elevated:true})
 }
 function join(){
 links.length=0;for(const a of towerAngles)a.length=0
 link(0,1,.621);link(0,2,.659);link(1,2,.642)
 link(2,3,.674);link(2,4,.822)
 link(1,[-564.12,-289.182],.729,1)
 link(0,[-580.682,-297.181],.8,1)
 link(1,[-569.805,-292.164],.547,2)
 link(5,[-504.01,-331.236],.777,2)
 link(5,[-512.531,-335.494],.939,1)
 chute(links[1])
 }
 // The pavilion is independent from the castle grid. Its recessed
 // central bays have two independently accessible loggias.
 const house=[-496.599,-285.961,HALF-.38349]
 const hpos=(x,z)=>move(...house,x,z)
 const hloc=(x,z)=>axis(x-house[0],z-house[1],-house[2])
 const columns=[-3.243,-1.081,1.081,3.243]
 const garden=[[-556.73,-285.439],[-561.554,-287.841],[-563.031,-291.277],[-560.379,-299.176],
    [-555.183,-307.842],[-548.912,-318.127],[-544.259,-327.75],[-542.83,-337.571],[-541.265,-339.686],
    [-537.831,-340.239],[-537.813,-335.379],[-538.986,-322.872],[-541.752,-310.417],
    [-547.393,-300.159],[-554.983,-286.677]]
 function soften(data,n=1){
   let out=[]
   for(let i=0;i<data.length;i++){
      const a=data[i],b=data[(i+1)%data.length]
      for(let t of [.211,.789])out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])
   }
   return n>1?soften(out,n-1):out
 }
 const island=soften(garden,2)
 const sand=[[-515.154,-328.98],[-512.399,-333.789],[-506.559,-335.641],[-505.03,-337.982],
    [-500.997,-338.457],[-499.45,-336.605],[-495.323,-337.773],[-490.946,-334.557],
    [-489.533,-330.412],[-490.979,-324.341],[-493.742,-320.294],[-492.718,-316.973],
    [-493.564,-313.316],[-496.772,-311.651],[-499.996,-312.217],[-502.454,-313.53],
    [-503.991,-316.112],[-508.019,-314.512],[-511.937,-315.591],[-515.1,-321.435],[-512.57,-325.538]]
 const trees=[
   [-548.55,-305.197,22.8,11.84,.809,9,.672],[-550.71,-298.993,19.28,9.75,.664,8,.216],
   [-543.495,-327.206,15.483,6.295,.379,3,.513],[-532.5,-305.788,14.849,7.076,.327,8,2.29],
   [-509.724,-313.217,10.606,5.384,.226,1,.339],[-508.468,-286.191,11.308,5.94,.339,7,3.782],
   [-536.128,-278.543,17.991,8.215,.481,3,1.092],[-521.424,-340.949,16.751,7.291,.482,9,6.15]
 ]
 const pads=[
   [-522.693,-312.72,6.041,'#477788'],[-525.048,-322.44,5.045,'#5f8056'],[-522.665,-299.721,10.436,'#769058'],
   [-535.44,-290.301,8.365,'#456e80'],[-542.838,-281.901,4.831,'#8d4b50'],[-531.245,-280.871,4.135,'#597557']
 ]
 const basin=[[-551.981,-335.687,2.74,5.184],[-549.14,-329.202,3.973,5.337],[...wet,3.911,6.79]]
 
 const swings=[
   [-573.014,-275.617, .129,5,3.791],
   [-569.252,-263.922,-.196,4,3.711],
   [-542.021,-262.051,.103,5,3.396]
 ]
 const sandTalk=[[-506.665,-320.622,-.421,2.611],[-511.328,-321.547,1.186,2.939],[-499.974,-314.583,-.939,2.383]]
 const seats=[],pergola=[]
 function shadePoint(a,r){return [pads[2][0]+r*sin(a),pads[2][1]+r*cos(a)]}
 function setPlaces(){
   seats.length=0;pergola.length=0
   for(let i=0;i<=6;i++){
      const a=.489+i*.224
      const [x,z]=shadePoint(a,10.909)
      const y=soil(x,z)
      pergola.push([x,z,a,y])
      if([0,2,3,5].includes(i)){
         const q=a+.112,[u,v]=shadePoint(q,10.842)
         seats.push([u-X0,v-Z0,soil(u,v),q+pi,.492])
      }
   }
 }
 function ringWall(i,a){
    return i===1&&cos(a-2.182)>.21||i===0&&cos(a+2.28)>.329
 }
 function pointIn(arr,x,z){
   let hit=false
   for(let i=0,j=arr.length-1;i<arr.length;j=i++){
      const [u,v]=arr[i],[a,b]=arr[j]
      if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit
   }
   return hit
 }
 function open(i,a){
   return towerAngles[i].some(([q,d])=>cos(a-q)>cos(d))
 }
 function level(i,x,z,r){
   const [u,v,w,y,R]=towers[i],g=soil(x,z)
   if(i===3)return y
   if(i===4){
      const h=Y+.048+.462*s((r-3.64)/1.438)
      return mix(h,Y+.075,s((r-w)/(R-w)))
   }
   if(r<w)return y
   const k=clamp((r-w)/(R-w))
   return mix(y,g+.033,k)
 }
 const bridgeAt=(a,t,h)=>(a.style!==0&&!a.elevated)||h>a.deck(t)+.481
 const aperture=(d,x,z)=>d.deck(x)-soil(...d.point(x,z))
 const sandOpen=new Set([0,1,2,3,5,6,8,10,12,16,20])
 function border(x,z){
   for(let i=0;i<sand.length;i++)if(!sandOpen.has(i)){
      const [u,v]=sand[i],[a,b]=sand[(i+1)%sand.length]
      const l=a-u,h=b-v,t=clamp(((x-u)*l+(z-v)*h)/(l*l+h*h))
      if((x-u-l*t)**2+(z-v-h*t)**2<.347**2)return true
   }
   return false
 }
 function wetFloor(x,z,g){
   let near=Infinity,top=g
   for(let i=0;i<2;i++){
      const [u,v,w,R]=basin[i],a=x-u,b=z-v,r=hypot(a,b),d=r-w
      if(r>R||d>near)continue
      near=d
      if(d<=.051)top=Y+.046+.007*(2-i)
      else if(i===0&&ringWall(i,atan2(a,b))&&abs(r-R+.302)<.129)top=Y+.315
      else top=Y+.099+.059*s(d*1.82)-.059*s((r-R+.592)*1.68)
   }
   return max(g,top)
 }
 function walk(u,v,h=0){
   const x=u+X0,z=v+Z0
   if(reach(x,z)<0)return
   const g=soil(x,z)
   if(x> -510&&x< -483&&z> -301&&z< -272){
      const [a,b]=hloc(x,z)
      if(abs(a)<8.66&&abs(b)<9.012)return max(g,brickY)
   }
   if(x< -544&&x> -583&&z< -286&&z> -330||x< -500&&x> -515&&z< -328&&z> -341){
      for(let i=0;i<towers.length;i++){
         const [u,v,w,y,R]=towers[i],r=hypot(x-u,z-v)
         if(r<w-.028)return level(i,x,z,r)
      }
      for(const d of links){
         const [t,q]=d.along(x,z)
         if(t<0||t>d.length||abs(q)>d.w+.026)continue
         if(bridgeAt(d,t,h))return max(g,d.deck(t))
      }
      for(let i=0;i<towers.length;i++){
         const [u,v,w,y,R]=towers[i],r=hypot(x-u,z-v)
         if(r<R)return max(g,level(i,x,z,r))
      }
   }
   if(z< -322&&x> -559&&x< -543)return wetFloor(x,z,g)
   return g
 }
 function block(u,v,h=0){
   const x=u+X0,z=v+Z0
   if(reach(x,z)<0)return false
   if(z> -285&&z< -254&&x> -588&&x< -526){
      for(let [a,b,t,n]of swings){
         const [u,v]=axis(x-a,z-b,-t)
         if(abs(v)>.392)continue
         const f=u/4.49+n*.5
         if(f>-.06&&f<n+.06&&abs(f-round(f))<.059)return true
         if(f>0&&f<n&&abs(abs(f-round(f))-.287)<.076)return true
      }
   }
   if(x> -516&&x< -488&&z> -340&&z< -310){
      if(border(x,z))return true
      for(let [a,b,t,w] of sandTalk){
         const [u,v]=axis(x-a,z-b,-t)
         if(abs(v)<.258&&abs(u)<w*.5+.094)return true
      }
   }
   for(const [a,b,h,w,d] of trees)if((x-a)**2+(z-b)**2<(.155+d*.5)**2)return true
   if(x> -523&&x< -507&&z> -310&&z< -283){
      const u=x-pads[2][0],v=z-pads[2][1],a=atan2(u,v),r=hypot(u,v)
      if(a>.46&&a<1.87&&r>10.491&&r<11.324)return true
      if(abs(r-13.164)<.258&&pergola.some(q=>abs(a-q[2])<.02))return true
   }
   if(x>-564&&x< -537&&z> -341&&z< -285&&pointIn(island,x,z))return true
   if(z< -322&&x> -559&&x< -543){
      for(let i of [0,1]){
         const [X,Z,r,R]=basin[i],u=x-X,v=z-Z,d=hypot(u,v)
         if(i===1&&ringWall(i,atan2(u,v))&&abs(d-R+.488)<.221)return true
         if(abs(d-r*.452)<.192){
            const n=i===1?5:3
            for(let j=0;j<n;j++){
               const a=TAU*j/n+i*.606
               if(hypot(u-r*.452*sin(a),v-r*.452*cos(a))<.197)return true
            }
         }
      }
   }
   if(x> -510&&x< -483&&z> -301&&z< -272){
      const [a,b]=hloc(x,z)
      if(abs(b)<8.924&&abs(a)<8.63&&(abs(a)>3.49||abs(b)<5.93))return true
      if(abs(abs(b)-8.291)<.368&&columns.some(q=>hypot(q-a,abs(b)-8.291)<.335))return true
   }
   if(x< -544&&x> -583&&z< -286&&z> -330||x< -500&&x> -515&&z< -328&&z> -341){
      for(const d of links){
         const [t,q]=d.along(x,z)
         if(t<0||t>d.length||abs(q)>d.w+.166)continue
         if(!bridgeAt(d,t,h)){
            if(aperture(d,t,q)<1.946)return true
            continue
         }
         if(d.slot&&q>0&&abs(t-d.slot.center)<d.slot.w-.146)return false
         return abs(q)>d.w-.146
      }
      for(let i=0;i<towers.length;i++){
         const [u,v,w,y,R]=towers[i],a=atan2(x-u,z-v),r=hypot(x-u,z-v)
         if(r>R+.068||open(i,a)&&h>y+.226)continue
         if(i===4&&(a>-.596||a< -2.779))continue
         if(i===3&&cos(a+.74)>.121)continue
         if(r>w-.162)return true
      }
   }
   return false
 }
 function build(k,b,lod=0){
   const {T,box,rod,group:G}=k,near=!lod,far=lod===2,full=near&&!k.eco
   const phase=k.phases||(fn=>fn()),cache=k.shared.heckscher||={}
   const mat=(key,opts={})=>cache[key]||=new T.MeshStandardMaterial({side:T.DoubleSide,...opts})
   const metal=near?mat('alloy',{roughness:.334,metalness:.32,vertexColors:true}):null
   const flash=near?mat('chrome',{roughness:.18,metalness:.431,vertexColors:true}):null
   const lambert=near?mat('castStone',{roughness:.826,vertexColors:true}):null
   const colour=new T.Color(),tints=new Map()
   function tint(c){
      if(!tints.has(c))tints.set(c,colour.setHex(c).toArray())
      return tints.get(c)
   }
   const unit=new T.BoxGeometry,post=new T.CylinderGeometry(1,1,1,near?7:4),orb=new T.SphereGeometry(1,8,5)
   const M=new T.Matrix4(),rot=new T.Quaternion(),e=new T.Euler(),V=new T.Vector3(),U=new T.Vector3(),up=new T.Vector3(0,1,0)
   function token(g,x,y,z,w,h,d,col,m,ry=0,rx=0,rz=0){
      if(!m)m=col
      else if(m.vertexColors){
         const a=g.userData.tints??=new Map()
         let attr=a.get(col)
         if(!attr){
            const f=new Float32Array(g.attributes.position.count*3),c=tint(col)
            for(let i=0;i<f.length;i+=3){f[i]=c[0];f[i+1]=c[1];f[i+2]=c[2]}
            a.set(col,attr=new T.BufferAttribute(f,3))
         }
         g.setAttribute('color',attr)
      }
      M.compose(V.set(x,y,z),rot.setFromEuler(e.set(rx,ry,rz,'YXZ')),U.set(w,h,d))
      k.add(g,m,M)
   }
   const B=(...q)=>token(unit,...q),dot=(...q)=>token(orb,...q)
   function bar(x,y,z,X,Y,Z,r,col,m,flat=false){
      const h=hypot(X-x,Y-y,Z-z)
      if(h<.0005)return
      e.setFromQuaternion(rot.setFromUnitVectors(up,V.set(X-x,Y-y,Z-z).normalize()),'YXZ')
      if(!flat&&r<.027){flat=true;r*=1.72}
      token(flat?unit:post,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,h,r,col,m,e.y,e.x,e.z)
   }
   function geo(P,I,m,UV,C){
      if(!I.length)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      if(UV)g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
      if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
      g.setIndex(I);g.computeVertexNormals()
      k.add(g,m);g.dispose()
   }
   function quad(a,b,c,d,m,uv,col){
      const t=col&&tint(col)
      geo([...a,...b,...c,...d],[0,1,2,0,2,3],m,uv,t?[...t,...t,...t,...t]:null)
   }
   function ring(x,z,rows,n,m,col,a=0,b=TAU){
      const P=[],I=[],C=[],UV=[],count=rows.length,use=m?.vertexColors&&col
      for(let i=0;i<=n;i++){
         const t=mix(a,b,i/n)
         for(let j=0;j<count;j++){
            const [r,y,l=1]=rows[j],u=P.length/3
            P.push(x+r*sin(t),y,z+r*cos(t))
            UV.push(t*rows[0][0],y)
            if(use){const f=tint(col);C.push(f[0]*l,f[1]*l,f[2]*l)}
            if(i&&j)I.push(u-1,u-1-count,u,u-1-count,u-count,u)
         }
      }
      geo(P,I,m,UV,use?C:null)
   }
   function disk(x,y,z,r,col,n=24){
      const p=[x,y,z],i=[],uv=[0,0]
      for(let q=0;q<n;q++){
         const u=r*sin(TAU*q/n),v=r*cos(TAU*q/n)
         p.push(x+u,y,z+v);i.push(0,q+1,(q+1)%n+1);uv.push(u,v)
      }
      geo(p,i,col,uv)
   }
   function faded(draw,key,w,h,u,v,grain,relief=.01,roughness=.837){
      if(cache[key])return cache[key]
      const map=k.tex(w,h,g=>{
         draw(g)
         if(!grain)return
         const r=k.rng(7581+key.length),im=g.getImageData(0,0,w,h),a=im.data
         for(let q=0;q<h;q+=54)phase(function dapple(){
            const end=min(q+54,h)*w*4
            for(let j=q*w*4;j<end;j+=4){
               const n=(r()+r()-1)*grain
               a[j]+=n;a[j+1]+=n;a[j+2]+=n
            }
            if(end===a.length)g.putImageData(im,0,0)
         })
      },true)
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(u,v)
      const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness,bumpMap:relief?map:null,bumpScale:relief})
      phase(function publish(){cache[key]=material})
      return material
   }
   const fieldKey='plan'+lod
   let field
   function groundMap(){
      if(cache[fieldKey]){field=cache[fieldKey];return}
      const px=far?2:near?8:4,R=k.rng(191617)
      const map=k.tex(px*144,px*114,g=>{
         g.save();g.scale(px,px);g.translate(618,362)
         g.lineCap='round';g.lineJoin='round'
         function paint(fill,edge,t=.14){
           if(edge){g.lineWidth=2*t;g.strokeStyle=edge;g.stroke()}
           g.fillStyle=fill;g.fill()
         }
         function area(points,fill,edge,t=.14){
            g.beginPath()
            for(const [x,z] of points)g.lineTo(x,z)
            g.closePath();paint(fill,edge,t)
         }
         function circle(x,z,r,fill,edge,t=.14){
            g.beginPath();g.arc(x,z,r,0,TAU);paint(fill,edge,t)
         }
         g.fillStyle='#456034';g.fillRect(-618,-362,144,114)
         // Deep shadow at the copse under the southwest oaks.
         for(let i=0;i<79;i++){
            const x=R()*144-618,z=R()*114-362,r=2+R()*11
            const n=g.createRadialGradient(x,z,.13,x,z,r)
            n.addColorStop(0,i%2?'#3d432d5a':'#88824773');n.addColorStop(.994,'#78633c00')
            circle(x,z,r,n)
         }
         // Perimeter of the distinct western courtyard and the apron
         // where the two paths meet opposite the colonnade.
         g.beginPath()
         g.moveTo(-551.29,-348.536)
         g.bezierCurveTo(-564.09,-349.51,-557.742,-333.37,-562.425,-323.331)
         g.bezierCurveTo(-567.892,-307.21,-581.124,-308.457,-585.29,-299.273)
         g.bezierCurveTo(-590.771,-283.352,-568.412,-281.51,-559.697,-285.019)
         g.bezierCurveTo(-549.823,-278.091,-546.714,-270.037,-534.382,-270.63)
         g.bezierCurveTo(-527.331,-270.108,-515.201,-277.21,-507.928,-280.28)
         g.lineTo(-492.407,-274.764);g.lineTo(-484.95,-292.131)
         g.lineTo(-496.542,-297.405);g.lineTo(-495.681,-310.071)
         g.bezierCurveTo(-481.982,-315.638,-478.399,-346.514,-492.023,-347.031)
         g.bezierCurveTo(-498.987,-351.983,-516.534,-345.297,-528.387,-345.004)
         g.bezierCurveTo(-541.386,-343.757,-545.505,-346.587,-551.29,-348.536)
         g.closePath();paint('#79766e','#706b60',.22)
         area([[-585,-299],[-585.8,-292.5],[-582,-283],[-571.1,-282.3],[-553,-281],
           [-553.116,-287.105],[-570,-284.492],[-582.094,-289.6]],'#958365')
         area([[-527,-338.63],[-499.891,-344.351],[-490.12,-342.19],[-484.391,-336.25],
            [-486.39,-321.547],[-494.272,-317.335],[-506.328,-321],[-522.103,-327.839],[-528,-333.354]],
            '#87795d','#bfb292',.154)
         area(soften([[-586.5,-289],[-582.25,-284],[-570.62,-282.71],[-562.41,-284.86],[-553.78,-281.3],
            [-545.78,-272.487],[-533.67,-268.82],[-522.01,-275.34],[-520.163,-265.837],
            [-524.08,-253.812],[-541.981,-253.83],[-558.54,-253.966],[-574.962,-254.275],
            [-584.738,-263.123],[-586.427,-278.552]],2),'#856d52','#806b50',.193)
         area(sand,'#d2ba8c','#b2ab98',.29)
         for(let j of [1,0,3,2,4,5]){
            const [x,z,r,ink]=pads[j]
            circle(x,z,r,ink,'#c3bca5',.233)
         }
         area(island,'#677642','#514839',.218)
         for(let [x,z,r,R] of basin.slice().reverse()){
            circle(x,z,R,'#b4a791','#5e5a50',.278)
            circle(x,z,r,'#28698c','#98968a',.135)
         }
         for(let [x,z,w,y,r]of towers.slice(0,3))circle(x,z,r+.16,'#999686','#615f56',.097)
         for(let [x,z,r]of trees){
            if(x> -545){circle(x,z,.657,'#534330','#5e5a4f',.165)}
            const n=g.createRadialGradient(x,z,.05,x,z,3.65)
            n.addColorStop(0,'#2d2719a8');n.addColorStop(.94,'#392a1700')
            circle(x,z,4,n)
         }
         for(let [x,z,w,y,r]of towers.slice(0,3)){
            const a=g.createRadialGradient(x,z,w*.811,x,z,r+1.226)
            a.addColorStop(0,'#44392d93');a.addColorStop(.702,'#41372555');a.addColorStop(1,'#54442b00')
            circle(x,z,r+1.226,a)
         }
         g.restore()
      },true)
      field=cache[fieldKey]=new T.MeshStandardMaterial({map,roughness:.876,side:T.DoubleSide,vertexColors:true})
      // The red channel measures exposed bedrock. A single 64 KiB
      // four-channel tiling grain supplies all octaves, including the
      // nearby play surfaces. Full and reduced detail share the sampler.
      if(!cache.grain){
         const bytes=new Uint8Array(128*128*4),noise=k.rng(149563)
         for(let i=0;i<bytes.length;i++)bytes[i]=noise()*256
         const grain=new T.DataTexture(bytes,128,128)
         grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter
         grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true
         grain.needsUpdate=true;cache.grain=grain
      }
      field.onBeforeCompile=shader=>{
         shader.uniforms.hpGrain={value:cache.grain}
         shader.vertexShader='varying vec3 hpXYZ;\n'+shader.vertexShader
            .replace('#include <begin_vertex>','#include <begin_vertex>\n hpXYZ=position;')
         shader.fragmentShader=`
            varying vec3 hpXYZ;
            uniform sampler2D hpGrain;
            void hpCircle(inout vec3 col,vec2 p,float r,vec3 ink,float aa,float wear){
               float d=length(p)-r;
               col=mix(col,vec3(.447,.428,.347)*(.81+.28*wear),1.-smoothstep(.119-aa,.119+aa,d));
               col=mix(col,ink*(.751+.396*wear),1.-smoothstep(-.065-aa,-.065+aa,d));
            }
            float hpN(vec2 p){return texture2D(hpGrain,p/128.).r;}
         `+shader.fragmentShader.replace('#include <color_fragment>',`
            vec2 pH=vec2(vMapUv.x*144.,(1.-vMapUv.y)*114.);
            vec4 hPatch=texture2D(hpGrain,pH*.00927);
            vec4 hCoarse=texture2D(hpGrain,pH*.002973);
            float hL=hPatch.r;
            float rH=hCoarse.g;
            float areaH=max(.003,length(fwidth(pH)));
            float hFine=1.-smoothstep(.009,.17,areaH);
            vec2 mH=vec2(.842*pH.x+.539*pH.y,.882*pH.y-.373*pH.x);
            vec4 gritH=texture2D(hpGrain,mH*.568+hpXYZ.y*vec2(.23,.341));
            float fleck=gritH.b;
            vec2 localHP=pH-vec2(618.,362.);
            if(localHP.x> -549.&&localHP.x< -511.&&localHP.y> -330.&&localHP.y< -275.){
               float aaH=clamp(areaH*.42,.002,.118);
               float rubber=.31*hL+.39*hpN(pH*.498)+.3*fleck;
               hpCircle(diffuseColor.rgb,localHP+vec2(522.693,312.72),6.041,vec3(.041,.127,.174),aaH,rubber);
               hpCircle(diffuseColor.rgb,localHP+vec2(525.048,322.44),5.045,vec3(.064,.136,.054),aaH,rubber);
               hpCircle(diffuseColor.rgb,localHP+vec2(535.44,290.301),8.365,vec3(.043,.116,.153),aaH,rubber);
               hpCircle(diffuseColor.rgb,localHP+vec2(522.665,299.721),10.436,vec3(.093,.176,.058),aaH,rubber);
               hpCircle(diffuseColor.rgb,localHP+vec2(542.838,281.901),4.831,vec3(.193,.052,.056),aaH,rubber);
               hpCircle(diffuseColor.rgb,localHP+vec2(531.245,280.871),4.135,vec3(.061,.117,.053),aaH,rubber);
            }
            float cH=.724+.181*hL+.283*rH+(fleck-.5)*.452;
            if(localHP.y> -289.&&localHP.x< -520.){
               float chip=hpN(vec2(mH.x*27.51,mH.y*8.037));
               float woodH=smoothstep(.022,.041,diffuseColor.r-diffuseColor.g);
               cH*=1.+(chip-.54)*.69*hFine*woodH;
            }
            vec4 hpDust=texture2D(hpGrain,pH*.119+hpXYZ.y*.063);
            vec4 hpWeather=texture2D(hpGrain,mH*.0381+hpXYZ.y*vec2(.014,-.0085));
            float greenH=smoothstep(.009,.049,diffuseColor.g-diffuseColor.r);
            float grassH=(hpDust.g+gritH.a-1.)*(.25+.78*greenH);
            diffuseColor.rgb*=vec3(cH*.982,cH,cH*.991)*(.98+grassH+.19*(hpWeather.r-.5));
            float hpBump=.0018*(fleck+hpDust.r+hpWeather.a);
            if(vColor.r>.001){
               // Project the two fracture families on the same tilted
               // axes as granite(). Narrow strata curve around worn
               // hollows. Offset breaks and interrupted dark cores
               // keep the joint network from turning into a grid.
               vec2 hpXZ=pH-vec2(33.,32.);
               float hpT=dot(hpXZ,vec2(.842,.539))+.39*sin(dot(hpXZ,vec2(.186,.33)));
               float hpF=dot(hpXZ,vec2(-.373,.882))+.30*cos(dot(hpXZ,vec2(.796,.361)));
               float ht=hpXYZ.y-21.;
               vec2 nick=(hPatch.zw-.5)*.211+(hpWeather.gb-.5)*.073+(hpDust.ra-.5)*.036;
               float cutT=(hpT+1.30366*cos(.327*hpF)+nick.x+.154*(hCoarse.b-.5))*.200217;
               float cutF=(hpF+nick.y-.104*(hCoarse.a-.5)+.112*(hPatch.a-.5))*.26770;
               float lineT=abs(fract(cutT+.5)-.5)*4.99;
               float lineF=abs(fract(cutF)-.5)*3.74;
               float joint=min(lineT,lineF);
               float seamH=.008+.042*hPatch.a+.021*hpWeather.b;
               float runH=smoothstep(.381,.733,hCoarse.x*.531+hPatch.y*.349+hpWeather.r*.12);
               float slip=(1.-smoothstep(.003,seamH+.184*areaH,joint))*runH;
               float stainH=(1.-smoothstep(.015,.079+.162*hPatch.b,joint))*(.141+hCoarse.z*.441)*(.254+.94*runH);
               float cleft=abs(fract((hpF-.74*hpT+nick.x-.072*ht)*.632+hCoarse.b*.31)-.5);
               float chipH=(1.-smoothstep(.001,.012+.091*areaH,cleft))*smoothstep(.572,.827,hPatch.x*.59+hpWeather.g*.41);
               slip+=.56*chipH;
               float fold=hpT+.56*ht+.103*sin(hpF*1.324+.378*ht)+.482*cos(hpF*.52)+nick.y*.359;
               vec4 mineral=texture2D(hpGrain,vec2(fold*.124,hpF*.014+.012*ht));
               vec4 ridge=texture2D(hpGrain,vec2(fold*.576,(hpF+.65*ht)*.047));
               float stone=clamp(hCoarse.r*.38+hPatch.g*.37+hpWeather.g*.35+.19*(hpDust.a-.5),0.,1.);
               float vein=smoothstep(.72,.948,mineral.b+.19*(ridge.g-.5));
               float mica=smoothstep(.74,.922,gritH.a+.162*(hpDust.g-.5));
               float groove=(ridge.r-.5)*.34+(mineral.g-.5)*.632+(hpWeather.b-.5)*.198;
               float wear=.94+groove+.33*(hpDust.b-.5)+.473*(fleck-.5);
               vec3 gH=mix(vec3(.066,.063,.058),vec3(.346,.284,.223),stone)*wear;
               gH+=vec3(.161,.145,.111)*vein+vec3(.091,.092,.088)*mica;
               gH*=mix(vec3(.55,.574,.63),vec3(1.),smoothstep(.26,.91,vColor.b));
               gH*=max(.123,1.-.724*slip-.576*stainH);
               float mossH=smoothstep(.651,.78,stone*.5+hPatch.r*.32+hpWeather.a*.18)*smoothstep(.21,.63,stainH+.12);
               gH=mix(gH,vec3(.111,.142,.048)*(.81+grassH),mossH);
               float rockH=smoothstep(.076,.652,vColor.r+(hpWeather.r-.5)*.252+(hpDust.b-.5)*.182);
               diffuseColor.rgb=mix(diffuseColor.rgb,gH,rockH);
               hpBump=mix(hpBump,.018*groove+.028*(stone-.5)+.0047*hpDust.b+.0033*fleck-.034*slip-.054*stainH,rockH);
            }
            diffuseColor.rgb*=vColor.g*.899;
         `).replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            // Screen-space surface gradient. Derive it once outside
            // the rock branch so the apron seam has valid derivatives.
            vec3 hpDx=dFdx(-vViewPosition),hpDy=dFdy(-vViewPosition);
            vec3 hpU=cross(hpDy,normal),hpV=cross(normal,hpDx);
            float hpDet=dot(hpDx,hpU);
            vec3 hpGrad=sign(hpDet)*(dFdx(hpBump)*hpU+dFdy(hpBump)*hpV);
            normal=normalize(max(abs(hpDet),.00000001)*normal-hpGrad);
         `)
      }
      field.customProgramCacheKey=()=>'heckscher-field-2'
   }
   function planeGrid(){
      // Use sub-metre samples only over the crag. Each pair of adjacent
      // strips shares its edge including where the spacing changes.
      const x0=[],z0=[]
      function range(a,b,step,out){
         const n=ceil((b-a)/step)
         for(let i=0;i<n;i++)out.push(mix(a,b,i/n))
      }
      const rock=far?2.447:near?(full?.553:.656):1.352
      const coarse=far?5.076:near?1.435:2.638
      range(-618,-563,rock,x0);range(-563,-482.5,coarse,x0);x0.push(-482.5)
      range(-362,-300,rock,z0);range(-300,-268,coarse,z0);z0.push(-268)
      const m=x0.length,n=z0.length,count=m*n
      const P=new Float32Array(3*count),N=new Float32Array(3*count)
      const UV=new Float32Array(2*count),C=new Float32Array(3*count)
      const I=new Uint16Array(6*(m-1)*(n-1))
      // The same heights feed collision, color and slopes. Sample them
      // once, then derive shading normals from the two grid tangents.
      for(let start=0;start<n;start+=9)phase(function fieldRows(){
         const end=min(n,start+9)
         for(let j=start;j<end;j++){
            const vz=z0[j],e=capX(vz)+482.5,f=s((vz+300)/32)
            for(let i=0;i<m;i++){
               const x=x0[i]+e*s((x0[i]+514)/31.5),z=vz+(south(x)+268)*f,y=surface(x,z),u=m*j+i
               const a=3*u
               P[a]=x;P[a+1]=y;P[a+2]=z
               UV[u*2]=(x+618)/144;UV[u*2+1]=1-(z+362)/114
               C[a]=s((y-17.645)/.866)*s((-x-562)*.283)*s(reach(x,z)*.423)
               if(i&&j){
                  const b=6*((j-1)*(m-1)+i-1)
                  I[b]=u-m-1;I[b+1]=u-1;I[b+2]=u-m;I[b+3]=u-1;I[b+4]=u;I[b+5]=u-m
               }
               if(i===0||j===0||j===n-1||i===m-1){
                  const last=(i===0||i===m-1)&&j>0?u-m:(j===0||j===n-1)&&i>0?u-1:-1
                  if(last>=0){
                     const a=last*3,q=[P[a],P[a+1],P[a+2]]
                     quad(q,[x,y,z],[x,min(y-.46,ground(x,z)-.461),z],[q[0],min(q[1]-.46,ground(q[0],q[2])-.46),q[2]],dry)
                  }
               }
            }
         }
      })
      for(let start=0;start<n;start+=32)phase(function fieldNormals(){
         const end=min(n,start+32)
         for(let j=start;j<end;j++)for(let i=0;i<m;i++){
            const a=3*(m*j+i)
            const l=i?a-3:a,r=i<m-1?a+3:a,b=j?a-3*m:a,t=j<n-1?a+3*m:a
            const xx=P[r]-P[l],xy=P[r+1]-P[l+1],xz=P[r+2]-P[l+2]
            const zx=P[t]-P[b],zy=P[t+1]-P[b+1],zz=P[t+2]-P[b+2]
            const dx=zy*xz-zz*xy,dy=zz*xx-zx*xz,dz=zx*xy-zy*xx
            const h=1/sqrt(dx*dx+dy*dy+dz*dz)
            N[a]=dx*h;N[a+1]=dy*h;N[a+2]=dz*h
            C[a+1]=C[a]>.002?1-.168*(1-N[a+1]):.968
            C[a+2]=N[a+1]
         }
      })
      phase(function summit(){
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.BufferAttribute(P,3))
         g.setAttribute('normal',new T.BufferAttribute(N,3))
         g.setAttribute('uv',new T.BufferAttribute(UV,2))
         g.setAttribute('color',new T.BufferAttribute(C,3))
         g.setIndex(new T.BufferAttribute(I,1));k.add(g,field);g.dispose()
      })
   }
   let brick,counter,gateSigns
   function masonry(){
      if(far){brick=chestnut;return}
      const r=k.rng(182534)
      brick=faded(g=>{
        g.fillStyle='#978777';g.fillRect(0,0,512,320)
        const fill=['#893826','#934533','#762f24','#8f4531','#79382b','#71321f','#683526','#743b2d','#883624']
        for(let j=0;j<20;j++)for(let i=-1;i<11;i++){
           const x=51.2*(i+(j%2)*.5)+.87,y=j*16+.76
           g.fillStyle=fill[floor(r()*fill.length)];g.fillRect(x,y,49.45,14.372)
           g.fillStyle='#ddb89e58';g.fillRect(x,y,48,.816)
           g.fillStyle='#2617097d';g.fillRect(x+.25,y+13.26,48.8,.941)
           for(let n=0;n<5;n++){
              g.fillStyle=n%2?'#2c160f2b':'#ecb69f1f'
              g.fillRect(x+r()*36,y+1+r()*9,.9+r()*10,.36+r()*3.28)
           }
        }
      },'brick',512,320,1/2.237,1/1.492,39,.016)
      if(!near)return
      counter=faded(g=>{
         g.fillStyle='#aeaa9f';g.fillRect(0,0,320,320)
         for(let i=0;i<142;i++){
           const x=r()*320,y=r()*320
           const a=g.createRadialGradient(x,y,.17,x,y,4+r()*11)
           a.addColorStop(0,i%2?'#efece4a4':'#7964475f');a.addColorStop(1,'#c9a47200')
           g.fillStyle=a;g.fillRect(x-16,y-16,32,32)
         }
         for(let i=0;i<111;i++){
           g.fillStyle=i%2?'#ede5d51c':'#52452d12';g.fillRect(r()*320,0,.27+r()*2.56,320)
         }
      },'cast',320,320,.412,.452,40,.021,.776)
      if(cache.signs){gateSigns=cache.signs;return}
      const map=k.tex(512,256,g=>{
         g.fillStyle='#cab596';g.fillRect(0,0,512,256)
         for(const [i,name]of ['WOMEN','MEN','HECKSCHER PLAYGROUND','CENTRAL PARK'].entries()){
            g.fillStyle='#775f42';g.font='600 42px Georgia';g.letterSpacing='3px';g.textAlign='center'
            g.fillText(name,256,46+64*i,448)
         }
      },true)
      gateSigns=cache.signs=new T.MeshStandardMaterial({map,roughness:.815})
   }
   function inscription(x,y,z,w,h,i){
      if(!near)return
      const u=(3-i)*.25
      quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],gateSigns,
        [.001,u+.001,.999,u+.001,.999,u+.249,.001,u+.249])
   }
   function wallFace(x0,x1,z,y0=.115,y1=3.313){
      quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],brick,[x0,y0,x1,y0,x1,y1,x0,y1])
   }
   function shaft(x,z,pilaster=false){
      G(x,0,z,0,()=>{
         box(0,.078,0,.491,.156,.497,0xbbaa8f)
         if(!near){
            B(0,1.567,0,.332,2.886,.369,quartz)
            B(0,3.069,0,.49,.247,.494,stone)
            return
         }
         if(pilaster){
            box(0,1.553,0,.345,2.73,.218,quartz)
            for(let j=-3;j<=3;j++)bar(.043*j,.246,.097,.043*j,2.884,.097,.022,0xd5c5a5,lambert)
         }else{
            const n=full?48:24,P=[],I=[],C=[]
            for(let i=0;i<n;i++){
               const t=i*TAU/n
               for(const [r,y,s] of [[.195,.261,.737],[.19,.871,1],[.162,2.871,.936]]){
                  const b=(i%3===1||i%3===2),m=b?.011:0,f=b?.853:.996
                  const a=P.length/3
                  P.push((r-m)*sin(t),y,(r-m)*cos(t)+.017)
                  const c=tint(quartz);C.push(c[0]*s*f,c[1]*s*f,c[2]*s*f)
                  if(a%3){const o=(a+3)%(3*n);I.push(a-1,o-1,a,a,o-1,o)}
               }
            }
            geo(P,I,lambert,null,C)
         }
         ring(0,0,[[.201,.13],[.229,.156],[.237,.193],[.19,.217],[.195,.232],[.207,.249],[.187,.282]],15,lambert,stone)
         ring(0,0,[[.161,2.854],[.192,2.879],[.198,2.915],[.166,2.929],[.236,3.017],[.224,3.062]],15,lambert,quartz)
         box(0,3.124,0,.509,.106,.518,stone)
         box(0,3.208,0,.558,.073,.573,quartz)
         for(const side of S){
            const x=side*.18
            bar(x,3.007,-.188,x,3.007,.193,.089,stone,lambert)
            bar(x,3.007,.183,x,3.007,.212,.075,0xa39175,lambert)
            bar(x,3.007,.205,x,3.007,.222,.043,quartz,lambert)
            bar(x,3.007,.212,x,3.007,.229,.021,0x7e735c,lambert)
         }
      })
   }
   function front(){
      for(const s of S){
         const x=s*6.097
         for(const [a,b]of [[3.64,5.482],[6.712,8.448]])wallFace(a*s,b*s,8.853)
         wallFace(x-.615,x+.615,8.853,2.406)
         box(x,1.255,8.693,1.254,2.472,.252,0x29261f)
         box(s*6.044,.094,8.84,4.807,.188,.197,0xb49d81)
         if(!far){
            for(let v of [s*3.979,s*5.011,s*7.163,s*8.234])shaft(v,8.842,true)
            for(let n of S){
               box(x+n*.622,1.307,8.898,.117,2.445,.184,0xb4a389)
               box(x+n*.584,1.259,8.977,.055,2.38,.041,0xd9c8a9)
            }
            box(x,2.477,8.928,1.636,.087,.219,reed)
            box(x,2.627,8.892,1.548,.237,.172,stone)
            box(x,2.799,8.932,1.903,.078,.347,quartz)
            box(x,2.726,8.963,1.712,.056,.215,0x9c8869)
            inscription(x,2.617,8.99,1.49,.192,s>0?1:0)
            if(near){
               for(let j of S){
                  box(x+j*.279,1.257,8.823,.534,2.342,.055,0x1b2320)
                  for(let l=0;l<3;l++)box(x+j*.279,.445+l*.682,8.855,.365,.58,.022,0x29342f)
                  bar(x+j*.088,.913,8.886,x+j*.088,1.226,8.886,.013,brass,metal)
               }
            }
         }
         G(3.632*s,0,7.242,-HALF*s,()=>wallFace(-1.606,1.606,0))
      }
      if(far)box(0,1.608,8.099,7.284,3.216,.117,0x393732)
      else{
         for(let x of columns)shaft(x,8.291)
         for(let x of [-2.181,0,2.181]){
            box(x,1.282,5.769,2.168,2.687,.201,0x453e32)
            box(x,1.391,5.896,1.873,2.341,.041,0x252924)
            if(near){
               for(let n=-5;n<=5;n++)box(x+n*.156,1.414,5.927,.023,2.19,.044,0x4a4538)
               for(let y of [.261,.742,2.285])box(x,y,5.956,1.891,.036,.049,iron)
               bar(x+.282,.842,5.992,x+.282,1.181,5.992,.015,brass,metal)
            }
         }
         box(0,2.914,5.81,7.275,.623,.172,0xb3a284)
         box(0,3.084,7.154,7.284,.314,2.463,0x716953)
         if(near){
            for(let s of S)box(s*3.411,1.546,5.776,.488,3.084,.255,0x967e62)
            for(let x of [-2.88,0,2.88])B(x,2.927,7.16,.162,.107,.161,0xe4d7bf,lambert)
         }
      }
   }
   function pavilion(){
      box(0,-.151,0,17.236,.302,18.028,stone)
      box(0,1.614,0,16.767,3.148,11.273,0x554b40)
      box(0,3.267,0,16.918,.199,17.746,0x9d8d73)
      if(near){
         for(const s of S)box(0,.016,s*8.85,7.167,.032,.141,0xc8bdad)
         for(let j=-2;j<=2;j++)for(const s of S)box(j*1.442,.005,s*7.062,.009,.01,2.839,0x977e5d)
      }
   }
   function flank(){
      wallFace(-8.852,8.852,8.446)
      box(0,.091,8.481,17.694,.177,.093,0xb5a188)
      if(far)return
      for(const x of [-8.61,-5.82,-2.901,0,2.901,5.82,8.61])shaft(x,8.443,true)
      for(let i=-3;i<3;i++){
         const u=(i+.5)*2.92
         box(u,1.877,8.479,1.617,1.236,.092,0x514837)
         box(u,1.877,8.533,1.439,1.087,.034,0x252924)
         box(u,1.197,8.543,1.827,.117,.27,stone)
         box(u,2.562,8.543,1.865,.143,.269,stone)
         if(near)for(let x=-5;x<=5;x++)box(u+.122*x,1.877,8.571,.018,1.094,.041,iron)
      }
   }
   function eave(i){
      const x=i%2?8.86:8.447,z=i%2?8.447:8.86
      const band=[[0,3.187],[.078,3.206],[.105,3.293],[.078,3.334],[.093,3.561],[.197,3.631],[.241,3.683],[.383,3.779],[.502,3.791],[.529,3.869]]
      const m=far?[band[0],band[5],band[9]]:band
      for(let j=1;j<m.length;j++){
         const [a,y]=m[j-1],[b,Y]=m[j]
         quad([-x-a,y,z+a],[x+a,y,z+a],[x+b,Y,z+b],[-x-b,Y,z+b],j%3===2?quartz:stone)
      }
      if(near){
         for(let j=-37;j<=37;j++)box(j*(x+.14)/37,3.643,z+.243,.135,.161,.166,0xc9b593)
         if(i%2===0){
            box(0,3.448,z+.111,4.243,.243,.024,0xc8b596)
            inscription(0,3.45,z+.128,3.49,.212,i===0?3:2)
         }
      }
      const roof=far?[[.525,3.864],[-3.091,6.322]]:[[.54,3.864],[.435,3.921],[-.371,4.03],[-1.182,4.27],[-2.061,4.829],[-2.54,5.461],[-2.928,6.246],[-3.095,6.321]]
      const tone=[0x67594e,0x786d62,0x80796a,0x80766e,0x7d746b]
      const n=near?30:1
      for(let j=1;j<roof.length;j++){
         const [a,y]=roof[j-1],[b,Y]=roof[j]
         const p=(t,a,y)=>[t*(x+a),y,z+a]
         for(let h=0;h<n;h++){
            const u=h*2/n-1,v=(h+1)*2/n-1
            quad(p(u,a,y),p(v,a,y),p(v,b,Y),p(u,b,Y),tone[near?1+(h*7+i)%4:2])
            if(near){
               const t=p(u,a,y+.017),q=p(u,b,Y+.017)
               bar(...t,...q,.021,0x534a43,metal,true)
            }
         }
      }
      bar(-x-.54,3.85,z+.54,x+.54,3.85,z+.54,.055,iron,metal)
   }
   function skylight(){
      box(0,6.212,0,10.705,.213,11.529,0x66635a)
      if(!far){
         box(.118,6.392,.307,2.475,.153,3.611,0x494740)
         box(.118,6.476,.307,2.174,.029,3.215,0x213039)
         if(near){
            for(let i=-2;i<=2;i++)box(.118+.53*i,6.501,.307,.038,.043,3.287,0x726961)
            for(let j=-2;j<=2;j++)box(.118,6.522,.307+.801*j,2.168,.03,.021,0x625f54)
         }
      }
   }
   function building(){
      G(house[0],brickY,house[1],house[2],()=>{
         phase(pavilion)
         for(let i=0;i<4;i++)G(0,0,0,HALF*i,()=>{
            phase(i%2?flank:front)
            phase(function copper(){eave(i)})
         })
         phase(skylight)
      })
   }
   let schist,cobble
   function graniteCast(){
      if(far){schist=grey;cobble=stone;return}
      const r=k.rng(71309)
      cobble=faded(g=>{
         g.fillStyle='#655e51';g.fillRect(0,0,384,288)
         for(let j=0;j<12;j++)for(let i=-1;i<9;i++){
            const u=(i+.5*(j%2))*48,v=24*j
            const n=round(142+r()*50)
            g.fillStyle='rgb('+n+','+(n-5)+','+(n-17)+')'
            g.fillRect(u+.947,v+.947,46,22)
            g.fillStyle='#d3d1b9';g.fillRect(u+2,v+1.37,43,1.275);g.fillRect(u+1.287,v+2,1.19,19.8)
            g.fillStyle='#4d4a4158';g.fillRect(u+2,v+21.16,44,1.274)
            g.fillRect(u+45.67,v+2.84,1.23,18.92)
            if(r()<.12)g.fillRect(u+6+r()*4,v+4+r()*6,11+r()*23,1.2)
         }
      },'cobble',384,288,1/2.772,1/1.472,40,.021)
      schist=near?counter:grey
      if(near){
         // A broad sky band and two tree-line streaks in the rolled
         // lips, where the steel is too narrow for image-based water.
         flash.onBeforeCompile=shader=>shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 hR=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
            float horizon=.214+.147*sin(6.1*hR.x+3.71*hR.z)+.041*cos(21.*hR.x);
            float skyH=smoothstep(horizon-.053,horizon+.091,hR.y);
            float lineH=pow(1.-abs(sin(hR.y*6.182+.38*sin(7.*hR.x))),5.);
            vec3 band=mix(vec3(.037,.041,.033),vec3(.166,.224,.303),skyH);
            outgoingLight=outgoingLight*.733+band+.172*lineH;
            #include <opaque_fragment>
         `)
         flash.customProgramCacheKey=()=>'heckscher-nickel-2'
      }
   }
   function rail(x,y,z,X,Y,Z,h=.824,spacing=.13){
      const length=hypot(X-x,Z-z)
      if(length<.04||far)return
      bar(x,y+h,z,X,Y+h,Z,.022,iron,metal)
      if(near)bar(x,y+.064,z,X,Y+.064,Z,.019,smoke,metal)
      const n=near?max(1,round(length/spacing)):1
      for(let i=0;i<n;i++){
         const t=i/n,u=mix(x,X,t),v=mix(z,Z,t),q=mix(y,Y,t)
         bar(u,q-.012,v,u,q+h,v,i?.013:.032,iron,metal,true)
      }
   }
   function castle(i){
      const [x,z,w,y,R]=towers[i],a=near?56:far?13:24
      const n=near?ceil(w*15):18
      if(i!==4){
         disk(x,y,z,w,near?counter:coping,n)
         ring(x,z,[[w-.014,y],[w,y-.072],[w-.056,17.123]],n,schist)
         if(i!==3){
            // Short stone courses turn continuously around each tower.
            // Each arched access and the slide mouth cuts its own gap.
            for(let j=0;j<a;j++){
               const q=j*TAU/a,e=(j+1)*TAU/a,p=(q+e)*.5
               const permit=links.some(d=>d.style!==0&&d.i===i&&cos(p-d.a)>cos(Math.asin(d.w/w)))
               if(permit)continue
               const r=w+.071,h=17.327
               const point=(t,r,y)=>[x+r*sin(t),y,z+r*cos(t)]
               const uv=(r,y)=>[w*q,y,w*e,y]
               quad(point(q,R,h),point(e,R,h),point(e,r,y-.195),point(q,r,y-.195),
                  cobble,[...uv(R,h),w*e,y,w*q,y])
               quad(point(q,r,y-.196),point(e,r,y-.196),point(e,w-.082,y-.096),point(q,w-.082,y-.096),stone)
               if(near&&j%3===1&&i!==1){
                  const u=point(p,(w+R)*.5,(y+h)*.5)
                  G(u[0],u[1]-.118,u[2],p,()=>{
                     box(0,0,0,.351,.119,.272,0x908570)
                     box(0,.068,0,.328,.03,.266,0xb7b4a3)
                  })
               }
            }
         }
      }
      if(far)return
      // Radial guardrail, broken at each passage into the next tower.
      for(let j=0;j<a;j++){
         const f=(j+.5)*TAU/a,p=atan2(sin(f),cos(f))
         if(open(i,f)||i===3&&cos(f+.74)>.121||i===4&&(p>-.596||p< -2.779))continue
         const r=w-.069
         const at=t=>[x+r*sin(t),y+.058,z+r*cos(t)]
         const lo=j*TAU/a,hi=(j+1)*TAU/a
         const u=at(lo),v=at(hi)
         rail(...u,...v,.824,.129)
         bar(u[0],y+.024,u[2],v[0],y+.024,v[2],.119,stone,lambert,true)
         if(near)bar(u[0],y+.402,u[2],v[0],y+.402,v[2],.016,0x464949,metal)
      }
   }
   function walkway(d){
      const {length:l,w,deck,point,rise:n,style,y,end}=d
      if(style===2){slide(d);return}
      const steps=style===1?n:far?4:d.slot?16:ceil(l/.772)
      const loc=(u,y,q)=>{const [x,z]=point(u,q);return[x,y,z]}
      for(let i=0;i<steps;i++){
         const a=i*l/steps,b=(i+1)*l/steps,r=style===1
         const lo=deck(a+.0001),hi=r?lo:deck(b)
         const L=lo+.012,H=hi+.012
         const A=loc(a,L,-w),B=loc(a,L,w),C=loc(b,H,w),D=loc(b,H,-w)
         quad(A,D,C,B,schist,[0,a,0,b,w*2,b,w*2,a])
         if(r){
            const prev=i?deck(a-.019):y
            quad(A,B,loc(a,prev+.016,w),loc(a,prev+.016,-w),0x7f776a)
            if(near)bar(...A,...B,.019,0x655e53,metal,true)
         }
         const bottom=(u,q,t)=>r||d.j===4&&u>3.283?min(17.263,soil(...point(u,q))-.15):t-.221
         for(const p of S){
            const h=bottom(a,p*w,lo),v=bottom(b,p*w,hi)
            quad(loc(a,h,p*w),loc(b,v,p*w),loc(b,H,p*w),loc(a,L,p*w),
               schist,[a,h,b,v,b,H,a,L])
            if(near&&!r)bar(...loc(a,L-.047,p*w),...loc(b,H-.047,p*w),.049,0xaca597,lambert,true)
         }
         if(!r){
            quad(loc(a,lo-.219,-w),loc(a,lo-.219,w),loc(b,hi-.219,w),loc(b,hi-.219,-w),0x6b6357)
         }
         if(far)continue
         const low=r?mix(y,end,i/steps):lo,high=r?mix(y,end,(i+1)/steps):hi
         for(let j of S){
            if(d.slot&&j>0&&abs((a+b)*.5-d.slot.center)<d.slot.w)continue
            const t=j*(w-.043)
            const f=loc(a,low+.13,t),g=loc(b,high+.13,t)
            rail(...f,...g,.807,.131)
            bar(...f,...g,.123,stone,lambert,true)
            if(near){
               bar(...loc(a,low+.59,t),...loc(b,high+.59,t),.014,smoke,metal)
               bar(...loc(a,low+.861,t-.057*j),...loc(b,high+.861,t-.057*j),.021,steel,metal)
               if(i%2===0){
                  bar(...loc(a,low+.058,t),...loc(a,low+1.003,t),.024,iron,metal)
                  bar(...loc(a,low+.053,t),...loc(a,low+.152,t),.051,smoke,metal)
               }
            }
         }
      }
   }
   function slide({length:l,w,deck,point}){
      const at=(d,b,h)=>{const [u,v]=point(d,b);return [u,deck(d)+h,v]}
      const n=near?21:7
      for(let j=0;j<n;j++){
         const a=j*l/n,b=(j+1)*l/n
         const col=near?flash:chrome
         const Q=(p,q,h,t,c)=>{
            const A=at(a,p,h),B=at(a,q,t),C=at(b,q,t),D=at(b,p,h)
            quad(A,B,C,D,col,null,near?c:null)
         }
         if(near){
            const edge=w-.057
            // The rolled edges reflect the dark ribs beneath the slide.
            Q(-edge,-edge+.038,.029,.029,0x647078)
            Q(-edge+.038,edge-.038,.029,.029,0xa1aaaf)
            Q(edge-.038,edge,.029,.029,0x647078)
         }else Q(-w+.057,w-.057,.029,.029,0xa1aaaf)
         if(!far){
            Q(-w,w,-.027,-.027,steel)
            for(const side of S){
               Q((w-.06)*side,w*side,.026,.174,0x838e97)
               Q(w*side,(w+.013)*side,.174,-.04,0x636e75)
               bar(...at(a,w*side,.164),...at(b,w*side,.164),.019,chrome,flash)
            }
         }
      }
      if(near){
         for(let side of S){
            const [x,z]=point(l-.59,side*(w-.188))
            bar(x,soil(x,z)-.02,z,x,deck(l-.59),z,.059,iron,metal)
         }
         bar(...at(0,-w,.842),...at(0,w,.842),.022,0xd5ab46,metal)
         for(let side of S){
            bar(...at(0,w*side,.008),...at(0,w*side,.842),.031,steel,metal)
            bar(...at(0,w*side,.683),...at(l*.149,w*side,.158),.024,steel,metal)
            bar(...at(l-.236,w*side,.073),...at(l,w*side,.082),.017,0xddded4,flash)
         }
         const [x,z]=point(l,0),q=soil(x,z)
         const a=at(l,-w,-.01),b=at(l,w,-.01)
         quad(a,b,[b[0],q+.036,b[2]],[a[0],q+.036,a[2]],flash,null,0x787a75)
      }
   }
   function fort(){
      for(let i=0;i<towers.length;i++)phase(function casters(){castle(i)})
      for(const link of links)phase(function tunnel(){walkway(link)})
   }
   let water,blue,chalk
   // Low cast panels by the spray circle double as a chalkboard.
   // A few weathered, broken marks leave the concrete visible.
   function splashWall(){
      if(!near)return
      chalk=faded(g=>{
         const R=k.rng(71285)
         const wash=g.createLinearGradient(0,0,0,96)
         for(const [t,c] of [[0,'#c6bca4'],[.074,'#8f887c'],[.42,'#999283'],[.81,'#817e75'],[1,'#54554e']])wash.addColorStop(t,c)
         g.fillStyle=wash;g.fillRect(0,0,768,96)
         for(let i=0;i<190;i++){
            g.fillStyle=i%2?'#332d2215':'#eee2c412'
            g.fillRect(R()*768,3+12*R(),.61+R()*5,R()*89)
         }
         const ice='#fffbd6ad',blue='#8abcd4a2',rose='#faadb2b4',lime='#ccdf9e98'
         function stroke(ink,pts){
            for(let pass=0;pass<2;pass++){
               g.beginPath();g.lineWidth=pass?.55:1.43;g.strokeStyle=ink
               for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j]+1.44*(R()-.5),pts[j+1]+1.62*(R()-.5))
               g.stroke()
            }
         }
         function orb(ink,x,y,r){
            const p=[]
            for(let i=0;i<=21;i++)p.push(x+r*sin(.301*i),y+r*.933*cos(.301*i))
            stroke(ink,p)
         }
         orb(ice,51,28,8)
         for(let i=0;i<8;i++){
            const u=sin(.78*i),v=cos(.78*i)
            stroke(ice,[51+u*10,28+v*10,51+u*16,28+v*16])
         }
         stroke(blue,[72,68,71,48,96,47,95,67,72,68,78,69,78,56,84,56,85,67])
         stroke(rose,[66,48,81,34,102,48,66,48])
         stroke(lime,[32,69,36,61,41,73,43,67,132,73,147,70])
         stroke(ice,[294,63,284,51,287,45,294,52,298,44,305,47,294,63])
         for(let x of [318,352,667]){
            const y=33+R()*17
            stroke(lime,[x,y,x+2,y+28,x+11,y+15,x+1,y+22,x-9,y+14,x+1,y+21])
            for(let j=0;j<5;j++)orb(j%2?rose:ice,x+7*sin(1.25*j),y+7*cos(1.25*j),4.45)
         }
         stroke(blue,[471,62,493,31,515,61,488,48,503,44,477,67,496,59])
         for(let i=0;i<9;i++){
            const x=96*i
            g.fillStyle='#39372d8e';g.fillRect(x,0,1.7,96)
            g.fillStyle='#ebdcc176';g.fillRect(x+1.7,0,1.4,96)
         }
         g.fillStyle='#ded5b470';g.fillRect(0,7,768,1.4)
         g.fillStyle='#241d1282';g.fillRect(0,8.4,768,1.77)
      },'chalk',768,96,1/11.2,1,37,.013,.867)
   }
   function fountainMaterials(){
      if(far){blue=0x287598;return}
      blue=faded(g=>{
         const R=k.rng(11931)
         g.fillStyle='#18537b';g.fillRect(0,0,256,256)
         for(let i=0;i<2400;i++){
            g.fillStyle=i%2?'#b5d9f036':'#051d351c'
            g.fillRect(R()*256,R()*256,.36+R()*2,.59+R()*2)
         }
      },'rubber',256,256,.529,.577,42,.011,.596)
      const time=k.time||{value:0}
      blue.onBeforeCompile=t=>{
         t.uniforms.hpTime=time
         t.fragmentShader='uniform float hpTime;\n'+t.fragmentShader.replace('#include <roughnessmap_fragment>',`
             #include <roughnessmap_fragment>
             vec2 sp=vMapUv*vec2(1.89,1.733);
             float drip=sin(21.7*sp.x+.9*hpTime)*cos(sp.y*25.182-1.4*hpTime);
             float rim=length(sp)+.183*sin(3.71*sp.x+1.643*sp.y)+.067*drip;
             float wading=1.-smoothstep(1.073,2.688,rim);
             roughnessFactor=mix(roughnessFactor,.214,wading);
             diffuseColor.rgb*=1.-.212*wading;
         `).replace('#include <opaque_fragment>',`
             float wave=cos(41.*length(sp-vec2(.314,.103))-10.*hpTime+drip);
             float echo=sin(36.*length(sp+vec2(.695,.265))-14.*hpTime-.43*drip);
             float foam=pow(max(wave*.53+echo*.47,0.),13.)*wading;
             float fresnel=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
             outgoingLight+=vec3(.182,.237,.268)*foam+vec3(.051,.092,.131)*fresnel*wading*(.83+.17*drip);
             #include <opaque_fragment>
         `)
      }
      blue.customProgramCacheKey=()=>'hp-blue-2'
      if(!near)return
      if(!cache.spray){
         water=new T.MeshBasicMaterial({side:T.DoubleSide,depthWrite:false,transparent:true,color:0xbad5df,vertexColors:true})
         water.userData.noShadow=true
         water.onBeforeCompile=t=>{
            t.uniforms.hpTime=time
            t.vertexShader='varying vec2 hpUV; varying vec3 hpTint;uniform float hpTime;\n'+t.vertexShader
              .replace('#include <begin_vertex>',`
                 #include <begin_vertex>
                 hpUV=uv;hpTint=color;
                 float run=.5+.5*cos(.81*hpTime+color.r);
                 float pulse=smoothstep(.02,.523,run);
                 float wave=uv.y*(1.-uv.y);
                 transformed.y-=wave*(.347+.421*color.b)*(1.-pulse);
                 transformed.x+=.043*wave*sin(29.*uv.y-.755*color.r+12.47*hpTime);
                 transformed.z+=.051*wave*cos(23.*uv.y+color.r+8.06*hpTime);
              `)
            t.fragmentShader='varying vec2 hpUV; varying vec3 hpTint;uniform float hpTime;\n'+t.fragmentShader
              .replace('#include <color_fragment>',`
                 float frame=hpUV.y*(30.+23.*hpTint.g)-hpTime*(11.+hpTint.b*3.)+hpTint.r;
                 float beam=1.-smoothstep(.16,1.,abs(hpUV.x));
                 float seed=sin(frame*9.23+4.7*hpTint.r);
                 float flecks=smoothstep(.12,.73,seed)*step(-.32,cos(frame*2.77));
                 float spray=sin(frame)*.27+.73;
                 float run=.5+.5*cos(.81*hpTime+hpTint.r);
                 diffuseColor.a*=beam*(hpTint.g+.362*flecks)*(.276+.411*spray)*(.45+.55*smoothstep(.02,.26,run));
                 diffuseColor.rgb=vec3(.674,.792,.86)*(.87+.74*flecks);
              `)
         }
         water.customProgramCacheKey=()=>'hp-jet-1'
         cache.spray=water
      }else water=cache.spray
   }
   function nozzles(){
      const P=[],I=[],UV=[],C=[]
      const R=k.rng(130857)
      // A pair of perpendicular ribbons remains legible from the rock
      // and as the visitor approaches along the stream axis.
      function jet(x,y,z,X,Y,Z,peak,r,n,opacity,seed){
         const a=atan2(X-x,Z-z)
         for(let face of [0,1]){
            const e=a+face*HALF,h=cos(e),v=-sin(e)
            let last=0
            for(let j=0;j<=n;j++){
               const t=j/n,up=mix(y,Y,t)+4*peak*t*(1-t)
               const f=r*(.211+.539*t+t*t*.593)
               const u=P.length/3
               for(let s of S){
                  P.push(mix(x,X,t)+h*f*s,up,mix(z,Z,t)+v*f*s)
                  UV.push(s,t);C.push(seed,opacity,peak)
               }
               if(j)I.push(last,last+1,u,u,last+1,u+1)
               last=u
            }
         }
      }
      for(const [i,pool] of basin.entries()){
         const [x,z,r]=pool
         const h=i===0?.704:i===1?1.225:.174,spokes=i===1?5:3
         const top=Y+.041
         if(!far)for(let j=0;j<spokes;j++){
            const a=TAU*j/spokes+i*.606,X=x+r*.452*sin(a),Z=z+r*.452*cos(a)
            const y=top+(i===2?0:h+.284*cos(j*1.245))
            if(near){
               ring(X,Z,[[.172,top-.012],[.174,top+.012],[.089,top+.024],[.067,y+.013]],12,metal,steel)
               dot(X,y+.017,Z,.063,.042,.063,chrome,flash)
               if(i<2){
                  for(let q of S)bar(X,y-.158,Z,X+.132*sin(a)*q,y-.158,Z+.132*cos(a)*q,.019,chrome,flash)
               }
               const a0=a+pi-.56,c=i===2?1.17:.69
               for(let f=0;f<(full?7:4);f++){
                  const seed=TAU*(i*.171+j*.022+f*.014)
                  const t=a0+R()*1.542,dx=(1.045+R()*1.139)*sin(t),dz=(1.045+R()*1.139)*cos(t)
                  jet(X,y+.027,Z,X+dx,top+.001,Z+dz,c*(.804+.62*R()),.017+R()*.012,13,.446,seed)
               }
               if(i===1&&full)jet(X,y+.015,Z,X-.41,top+.364,Z+.426,1.084,.057,18,.037,a)
            }else bar(X,top,Z,X,y+.08,Z,.055,chrome)
         }
         if(!near)continue
         const X=x-.331,Z=z+.346,q=top+.022
         disk(X,q,Z,.202,iron,18)
         for(let j=-3;j<=3;j++){
            const p=sqrt(.184**2-(j*.048)**2)
            box(X+j*.048,q+.008,Z,.016,.014,p*2,steel)
         }
      }
      if(near)geo(P,I,water,UV,C)
   }
   function splash(i){
      const [x,z,r,R]=basin[i],n=far?20:near?86:41
      const main=i===2
      const at=(a,r,y)=>[x+sin(a)*r,y,z+cos(a)*r]
      disk(x,Y+.046+.007*(2-i),z,r+.042,blue,n)
      const base=Y+.034
      const rows=main?[[r-.043,base+.003],[r+.293,base+.167],[r+.924,base+.403],
         [5.076,base+.463],[5.315,base+.465],[5.729,base+.394],[6.216,base+.171],[R,base+.058]]:
          [[r,base+.025],[r+.094,base+.078],[R-.481,base+.148],[R-.173,base+.114],[R,base+.052]]
      // The three soft surfaces meet at two narrow heel-shaped necks.
      // Trim both rings at the perpendicular bisector of their widths.
      for(let j=0;j<n;j++){
         const a=TAU*j/n,b=(j+1)*TAU/n,m=(a+b)*.5
         for(let k=1;k<rows.length;k++){
            const [s,h]=rows[k-1],[t,H]=rows[k]
            const [u,,v]=at(m,(s+t)/2,0)
            if(basin.some(([a,b,rr],j)=>i!==j&&hypot(u-a,v-b)-rr<hypot(u-x,v-z)-r-.036))continue
            quad(at(a,s,h),at(b,s,h),at(b,t,H),at(a,t,H),
              cobble,[a*R,s,b*R,s,b*R,t,a*R,t])
         }
         if(main||far)continue
         if(ringWall(i,m)){
            const rim=i===1?R-.593:R-.402
            const h=i===1?.935:.281
            const p=(r,q)=>at(a,r,q),o=(r,q)=>at(b,r,q)
            const board=near&&i===1,top=board?.996:h
            const tex=[a*rim,0,b*rim,0,b*rim,top,a*rim,top]
            quad(p(rim,base+.027),o(rim,base+.027),o(rim,base+h),p(rim,base+h),board?chalk:schist,tex)
            quad(p(rim+.221,base+.027),o(rim+.221,base+.027),o(rim+.221,base+h),p(rim+.221,base+h),schist,tex)
            quad(p(rim,base+h),o(rim,base+h),o(rim+.221,base+h),p(rim+.221,base+h),stone)
            if(board)bar(...p(rim+.107,base+h+.006),...o(rim+.107,base+h+.006),.042,0xb4ae9b,lambert,true)
            for(const [t,P] of [[a,p],[b,o]]){
               if(ringWall(i,t+(t===a?-.5:.5)*TAU/n))continue
               quad(P(rim,base),P(rim+.221,base),P(rim+.221,base+h),P(rim,base+h),schist,[0,0,.221,0,.221,h,0,h])
            }
         }
      }
   }
   function fountains(){
      for(let i=0;i<basin.length;i++)phase(function pools(){splash(i)})
      phase(nozzles)
   }
   function pergolaBay(i){
      const [x,z,a,y]=pergola[i]
      const top=20.559
      for(const d of [10.939,13.164]){
         const [u,v]=shadePoint(a,d),g=soil(u,v)
         G(u,g,v,a,()=>{
            const h=top-g
            box(0,h*.5,0,.192,h,.213,0x655e51)
            box(0,h-.107,0,.256,.175,.284,0x766b59)
            if(!near)return
            box(0,.045,0,.308,.112,.292,0x786d5b)
            box(0,.116,0,.235,.082,.258,0x454339)
            for(const s of S){
               box(s*.078,h*.347,.109,.018,h*.646,.009,0x514c41)
               bar(0,h-.487,0,0,h-.147,d<11?s*.365:-s*.345,.093,0x645746,lambert,true)
               B(s*.043,h-.269,.115,.023,.023,.018,0x837765,metal)
            }
         })
      }
      if(i===6)return
      const b=pergola[i+1][2],m=(a+b)*.5
      const railAt=(q,r,h)=>{const [x,z]=shadePoint(q,r);return[x,h,z]}
      const [u,v]=shadePoint(m,10.843),floor=soil(u,v)
      for(const r of [10.924,13.167]){
         bar(...railAt(a,r,top),...railAt(b,r,top),.164,0x6a6454,lambert,true)
         if(near)bar(...railAt(a,r,top+.082),...railAt(b,r,top+.082),.061,0x817563,lambert,true)
      }
      const n=near?10:far?2:5
      for(let j=0;j<n;j++){
         const a0=mix(a,b,j/n)
         const [U,V]=shadePoint(a0,11.996)
         G(U,top+.156,V,a0,()=>{
            box(0,0,0,.106,.157,3.136,0x877b66)
            if(!near)return
            for(let s of S){
               B(0,.021,1.622*s,.103,.118,.151,0x8f8168,lambert,0,-.281*s)
               B(0,.037,1.678*s,.094,.074,.053,0x524939,lambert)
            }
         })
      }
      G(u,floor,v,m,()=>{
         box(0,.187,0,2.357,.414,.409,0xa69d88)
         box(0,.406,0,2.376,.036,.454,0x524d3f)
         for(let j=-2;j<=2;j++)box(0,.458,j*.096,2.354,.068,.089,j%2?0x756452:0x816d56)
         if(near){
            for(const s of S){
               box(s*.862,.371,0,.053,.214,.493,0x594c3a)
               for(let v of [-.193,0,.193])dot(s*.864,.494,v,.011,.008,.011,iron,metal)
            }
            for(let t of [-.976,-.106,.675])box(t,.247,.213,.049,.266,.014,0x958c78)
         }
      })
   }
   function islandSoil(){
      const P=[],UV=[],I=[],wallHeight=.353
      for(let i=0;i<island.length;i++){
         const [x,z]=island[i],[X,Z]=island[(i+1)%island.length]
         const a=soil(x,z),b=soil(X,Z)
         const y=a+wallHeight,H=b+wallHeight
         const len=hypot(X-x,Z-z)
         P.push(x,y,z);UV.push(x,z)
         quad([x,a-.097,z],[X,b-.097,Z],[X,H,Z],[x,y,z],schist,
            [0,a,len,b,len,H,0,y])
         bar(x,y+.018,z,X,H+.018,Z,.133,0xa8a08b,lambert,true)
         if(near){
            const n=ceil(len/1.61)
            for(let j=0;j<n;j++){
               const t=j/n,u=mix(x,X,t),v=mix(z,Z,t),h=mix(y,H,t)
               bar(u,h+.031,v,u,h+.579,v,.026,iron,metal,true)
            }
            bar(x,y+.55,z,X,H+.55,Z,.017,iron,metal)
         }
      }
      const poly=island.map(([x,z])=>new T.Vector2(x,z))
      for(const [a,b,c]of T.ShapeUtils.triangulateShape(poly,[]))I.push(a,c,b)
      geo(P,I,turf,UV)
   }
   function arboretum(){
      const t=k.world?.motion?.t
      if(t?.planted){
         t.planted(trees.map(([x,z,...row])=>[x,soil(x,z)+(pointIn(island,x,z)?.342:-.014),z,...row]),
            {name:'Heckscher Playground',far:!near})
      }
      if(far)return
      for(let [x,z]of trees){
         if(pointIn(island,x,z))continue
         const y=soil(x,z)
         ring(x,z,[[.574,y+.006],[.607,y+.041],[.686,y+.037],[.717,y-.056]],near?21:10,near?lambert:stone,0x94876a)
         disk(x,y+.019,z,.569,dry)
      }
      if(!near)return
      const R=k.rng(27371)
      for(let i=0;i<5;i++)phase(function shrubBed(){
         const beds=window.CityBotanical?.(k,{name:'Heckscher · middle island '+i,seed:9120+i,fine:false})
         const h=8.866
         for(let j=0;j<17;j++){
            const z=-332.176+h*i+h*(.025+.93*R()),x=-564.524+26.425*R()
            if(!pointIn(island,x,z))continue
            const y=soil(x,z)+.313,a=j%5===1
            beds?.add(a?'grass':'laurel',x,y,z,a?.81:1.483+.86*R(),a?.529:.918+.479*R(),a?0xe7ddb1:0xbac99a)
         }
         for(let j=0;j<9;j++){
            const z=-332.26+h*i+j*.887,x=-542.434-.385*(z+332)-1.113*sin(j*.533)
            if(!pointIn(island,x,z))continue
            const y=soil(x,z)+.316
            beds?.add('laurel',x,y,z,1.37+R()*.783,.585+.624*R(),0xbed8aa)
         }
         beds?.flush()
      })
   }
   function rockGarden(){
      if(far)return
      const R=k.rng(48571),beds=near&&window.CityBotanical?.(k,{name:'Umpire Rock · seams',seed:7351,fine:false})
      const sites=[[-596.2,-339.4,2.5,6],[-603,-325.2,4.6,2],[-578.4,-330.6,1.1,6.2],
         [-584.91,-321.1,4.2,1.61],[-587.14,-343.3,3.58,1.1],[-577.4,-320.8,1.6,3.61],
         [-586.07,-313.18,1.23,5.2],[-579.831,-304.317,7.2,1.381],[-579.68,-347.216,3.9,1.553],
         [-583.2,-312.9,2.588,.719],[-588.73,-324.45,1.662,4.182],[-593.46,-320.7,1.471,2.593],
         [-575.61,-335.91,1.871,2.111]]
      // Shallow cleaved schist, with a sunk foot and a pale broken
      // edge. A low lip keeps the pieces out of the walking envelope.
      for(const [x,z,w,l] of sites)phase(function rockChips(){
         const P=[],I=[],C=[],n=near?8:3
         for(let i=0;i<n;i++){
            const U=x+w*(R()-.5),V=z+l*(R()-.5),Y=soil(U,V)
            const c=[0x76695b,0x716d64,0x898373,0x958675,0x675c50][i%5]
            const d=.153+R()*.348,sc=d*(.34+R()*.354),b=.62+R()*.36
            const sx=clamp((soil(U+d,V)-Y)/d,-1.55,1.55),sz=clamp((soil(U,V+d)-Y)/d,-1.55,1.55)
            const t=tint(c),first=P.length/3,top=.041+R()*.071
            const point=(a,q,h,shade)=>{
               P.push(U+a,Y+h+a*sx+q*sz,V+q)
               C.push(t[0]*shade,t[1]*shade,t[2]*shade)
            }
            point(0,0,top,1.195)
            for(let j=0;j<6;j++){
               const a=TAU*j/6+R()*.211,u=d*sin(a)*(.68+R()*.34),v=sc*cos(a)
               const dx=cos(b)*u+sin(b)*v,dz=cos(b)*v-sin(b)*u
               point(dx*.85,dz*.85,top*(.21+R()*.73),.953+R()*.192)
               point(dx,dz,-.167-.863*d,.379)
               const k=first+1+j*2,h=first+1+((j+1)%6)*2
               I.push(first,k,h,k,k+1,h,h,k+1,h+1)
            }
            if(i%2===1&&beds)beds.add('grass',U,Y-.052,V,.327+.39*R(),.17+.243*R(),i%3?0xb2bf73:0x95b464)
         }
         geo(P,I,near?lambert:0x80786a,null,near?C:null)
      })
      if(beds)phase(function seamGrass(){beds.flush()})
   }
   function gardens(){
      phase(islandSoil)
      for(let i=0;i<pergola.length;i++)phase(function arbor(){pergolaBay(i)})
      phase(arboretum);phase(rockGarden)
   }
   function sandBox(){
      for(let i=0;i<sand.length;i++){
         if(sandOpen.has(i))continue
         const [x,z]=sand[i],[X,Z]=sand[(i+1)%sand.length],l=hypot(X-x,Z-z)
         const a=atan2(z-Z,X-x),pivot=[(x+X)*.5,(z+Z)*.5]
         const y=soil(...pivot)+.197
         G(pivot[0],y,pivot[1],a,()=>{
            box(0,-.027,0,l+.023,.527,.27,0x888675)
            box(0,.253,0,l+.049,.077,.32,0xb1a692)
            if(!near)return
            const n=ceil(l/.322)
            for(let j=0;j<n;j++){
               const u=(j+.5)*l/n-l*.5
               box(u,0,.141,l/n-.009,.424,.037,[0x9a937c,0xaca28e,0xa19884][j%3])
               box(u,0,-.141,l/n-.007,.424,.027,[0xa69f86,0x998e75,0xa4987b][j%3])
               bar(u,.121,-.168,u,.121,.168,.018,0x554938,metal)
            }
         })
      }
      for(const [x,z,a,w]of sandTalk){
         const h=soil(x,z)
         G(x,h,z,a,()=>{
            box(0,.338,0,w,.077,.184,0x806749)
            for(let q of S)bar(q*(w/2-.181),-.043,0,q*(w/2-.181),.338,0,.043,iron,metal)
         })
      }
      if(!near)return
      for(let [x,z,s] of [[-506.17,-325.634,0],[-508.118,-321.424,1],[-500.571,-318.037,2],[-512.462,-328.193,1]]){
         const c=[0x1b7181,0x9c3e24,0xd4a422][s],y=soil(x,z)
         // Moulds and pails, set down beside the bench.
         ring(x,z,[[.109,y+.003],[.153,y+.23],[.145,y+.245],[.129,y+.242],[.097,y+.029]],13,lambert,c)
         for(let i=0;i<9;i++){
            const p=i*pi/9,q=(i+1)*pi/9
            bar(x+.149*cos(p),y+.184+.152*sin(p),z,x+.149*cos(q),y+.184+.152*sin(q),z,.007,iron,metal)
         }
         const u=x+.273
         dot(u,y+.009,z+.262,.211,.092,.143,0xc8ab78,lambert,-.321)
         B(u+.231,y+.049,z+.09,.082,.027,.15,0x26808e,lambert,s*.731)
         bar(u+.168,y+.044,z+.127,u+.062,y+.047,z+.299,.015,0xdfa322,metal)
      }
   }
   function swingSet(i){
      const [x,z,a,n,h]=swings[i],span=4.49,mid=soil(x,z),top=mid+h
      const at=u=>move(x,z,a,u,0)
      const w=n*span
      const [x0,z0]=at(-w*.5-.126),[x1,z1]=at(w*.5+.126)
      bar(x0,top,z0,x1,top,z1,.059,steel,metal)
      for(let j=0;j<=n;j++){
         const [u,v]=at((j-n/2)*span),y=soil(u,v)
         bar(u,y-.067,v,u,top+.192,v,.087,steel,metal)
         if(near){
            ring(u,v,[[.121,y+.003],[.129,y+.028],[.104,y+.061]],9,metal,iron)
            dot(u,top+.184,v,.089,.034,.084,steel,metal)
            for(let r of S){
               const L=at((j-n/2)*span+r*.064),R=at((j-n/2)*span+r*.143)
               bar(L[0],top,L[1],R[0],top,R[1],.076,0x756d5d,metal)
            }
         }
      }
      if(far)return
      const sway=mat('swings'+i,{side:T.DoubleSide,vertexColors:true,roughness:.58})
      // Slow, independent wind-driven pendulums pivot about the actual
      // crossbar. All ten or eight paired chains in a bay are one draw.
      const [X,Z]=world(x,z),angle=a+A
      const sweep=new T.Vector4(X,Z,cos(angle),sin(angle))
      const time=k.time||{value:0}
      sway.onBeforeCompile=shader=>{
         Object.assign(shader.uniforms,{hpTimer:time,hpSwing:{value:sweep},hpTop:{value:top},hpLine:{value:n*2}})
         shader.vertexShader='uniform float hpTimer;uniform float hpTop;uniform float hpLine;uniform vec4 hpSwing;\n'+shader.vertexShader
            .replace('#include <begin_vertex>',`
             #include <begin_vertex>
             vec2 p=position.xz-hpSwing.xy;
             vec2 r=hpSwing.zw*vec2(1.,-1.),v=hpSwing.wz;
             float id=floor(dot(p,r)/2.245+hpLine*.5);
             float a=(.037+.027*sin(id*1.92))*sin(1.792*hpTimer+2.47*id)*(.76+.214*cos(.147*hpTimer+id));
             float y=position.y-hpTop;
             float z=dot(p,v);
             transformed.y=hpTop+y*cos(a)-z*sin(a);
             transformed.xz+=v*(y*sin(a)+z*(cos(a)-1.));
            `)
      }
      sway.customProgramCacheKey=()=>'hp-chain-1'
      sway.userData.noShadow=true;k.inMotion?.(sway)
      for(let j=0;j<n;j++)for(let s of S){
         const u=(j+.5-n*.5)*span+s*.967
         const [X,Z]=at(u),y=soil(X,Z)
         const bucket=i===2&&j<3,h0=bucket?.554:.459
         const b=top-y
         G(X,y,Z,a,()=>{
            B(0,h0,0,.346,.044,.194,0x282522,sway)
            for(let d of S){
               B(d*.209,h0+.035,0,.147,.035,.194,0x2b2928,sway,0,0,d*.501)
               const U=d*.26,V=d*.334
               bar(U,h0+.057,0,V,b-.045,0,.009,iron,sway)
               if(near){
                  bar(U,h0+.122,0,U,h0+.074,.08,.011,steel,sway)
                  B(V,b-.026,0,.078,.134,.119,0x6c6358,metal)
                  for(let n=0;n<4;n++){
                     const v=n/4+1/8
                     B(mix(U,V,v),mix(h0+.072,b-.056,v),0,.021,.036,.017,steel,sway)
                  }
               }
               if(bucket){
                  B(0,h0+.221,d*.091,.441,.081,.042,0x39312c,sway)
                  B(d*.176,h0+.144,.052,.045,.239,.047,0x342d28,sway)
               }
            }
            if(bucket)B(0,h0+.144,.073,.086,.232,.045,coal,sway)
         })
      }
   }
   function swingBorder(){
      const outline=[[-585.166,-282.218],[-584.258,-267.119],[-580.746,-259.061],[-572.732,-254.731],
         [-564.827,-254.367],[-551.827,-254.172],[-539.937,-254.421],[-529.825,-255.541],
         [-523.093,-259.077],[-521.523,-266.623],[-521.81,-273.727]]
      for(let i=1;i<outline.length;i++){
         if(i===2||i===8)continue
         const [x,z]=outline[i-1],[a,b]=outline[i]
         const n=ceil(hypot(a-x,b-z)/2.215)
         for(let j=0;j<n;j++){
            const X=mix(x,a,j/n),Z=mix(z,b,j/n),Y=soil(X,Z)
            const U=mix(x,a,(j+1)/n),V=mix(z,b,(j+1)/n),W=soil(U,V)
            box(X,Y+.46,Z,.13,1.037,.126,0x6c604d)
            for(let h of [.252,.773])bar(X,Y+h,Z,U,W+h,V,.116,0x766449,lambert,true)
         }
      }
   }
   function play(){
      phase(sandBox)
      for(let i=0;i<swings.length;i++)phase(function bench(){swingSet(i)})
      phase(swingBorder)
   }
   phase(groundMap);phase(masonry);phase(graniteCast);phase(fountainMaterials);phase(splashWall)
   G(OX,0,OZ,A,()=>{
      planeGrid();building();fort();fountains();gardens();play()
   })
 }
 const bins=['1088623']
 ;(window.Landmarks||={}).heckscher={label:'Heckscher Playground and Umpire Rock',
   lon:-73.97745063524106,lat:40.76878733569637,north:29,absoluteY:true,
   w:149,depth:100,h:11,bins,ignoreBins:bins,nearRange:128,midRange:328,
   phased:true,phaseMid:true,phaseFar:true,init,build,walk,block,relief,
   seats,maskTree,maskFurniture,groundDelta,coversPlay}
})()
