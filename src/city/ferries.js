'use strict'
// Original scenic game routes and invented timings. No navigation or schedule data.
;(()=>{
 const {sin,cos,abs,min,max,floor,hypot,atan2,PI}=Math
 const sea=-.42,clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const smooth=t=>(t=clamp(t),t*t*(3-2*t)),delta=(a,b)=>atan2(sin(b-a),cos(b-a))
 const ll=([u,v])=>CityGeo.project(-74+u*.00001,40.7+v*.00001)
 // [name, class, seconds, phases, controls, local]. Dwell in seconds.
 // Local uses scene X,Z metres. Other controls use ll() above.
 const plan=[
   // The Battery → Liberty Island → Ellis Island → The Battery, as
   // described by NPS. Closed loop in local harbour water, not live AIS.
   ["liberty","statue",2400,[109,554,1305,1921],[[-1695,123],[-1820,80],[-2140,-10],[-2375,-50],[-2550,-230],[-3060,-585],[-3810,-732],[-4120,-934],[-4205,-1259],[-4430,-1345],[-4760,-1258],[-4885,-1120],[-4886,-1010,239],[-4885,-858],[-4730,-707],[-4250,-506],[-4025,-314,216],[-3908,-250],[-3732,-206],[-3425,-61],[-3025,-18],[-2590,-26],[-2310,66],[-1935,137],[-1695,123]]],
   ["whitehall","si",3600,[290,2090],[[588,2744],[499,2870],[313,3150],[82,3650],[8,4400],[81,5140],[153,6100],[59,7590],[-168,9390]],true],
   ["stGeorge","cat",3600,[132,1332,2532],[[-1130,2080],[-1525,1230],[-1800,265],[-2310,-945],[-2540,-1695],[-2760,-2720],[-2870,-3690]],true],
   ["eastRiver","cat",3600,[784,1684,2584,3484],[[978,2055],[1245,1795],[1368,1528],[1463,1257],[1826,963],[2193,654],[2532,360],[2663,113],[2735,-188],[2704,-453],[2513,-1117],[2312,-1702],[2139,-2036],[1870,-2460],[1540,-2905],[1310,-3140],[1110,-3270],[984,-3320]],true],
   ["astoria","cat",3600,[717,1917,3117],[[970,2140],[1175,1755],[1284,1492],[1377,1203],[1754,891],[2127,576],[2448,282],[2577,69],[2643,-192],[2596,-423],[2407,-1083],[2208,-1658],[2041,-1964],[1760,-2410],[1420,-2870],[1180,-3230],[1070,-3420,51],[1110,-3730],[1105,-4130],[1100,-4830],[1120,-6030],[1150,-7020],[1200,-7530],[1160,-7760],[1045,-7875]],true],
   ["soundview","cat",7200,[21,1221,2421,3621,4821,6021],[[1030,1990],[1105,1715],[1200,1456],[1291,1149],[1682,819],[2061,498],[2364,204],[2491,25],[2551,-196],[2488,-393],[2301,-1049],[2104,-1614],[1943,-1892],[1755,-2095],[1530,-2204,42],[1440,-2500],[1340,-2860],[1030,-3250],[966,-3400,52],[1010,-3800],[1010,-4830],[1050,-6030],[1080,-7160],[1110,-7580],[1085,-7740],[996,-7890]],true],
   ["southBrooklyn","cat",3600,[24,1824],[[968,-3465],[1230,-3420],[1680,-2950],[1980,-2520],[2237,-2108],[2416,-1746],[2619,-1151],[2812,-483],[2827,-184],[2749,157],[2616,438],[2259,732],[1898,1035],[1549,1311],[1452,1564],[1315,1835],[1070,2150]],true],
   ["west","launch",3600,[288,1152,2124,3078],[[-2240,-302],[-2298,800],[-2043,2300],[-1660,3687],[-1470,5077],[-1080,6127],[-555,6858],[-40,7660]]],
   ["north","launch",3600,[108,834,1554,2232,3024],[[-1211,5800],[-838,6612],[-530,7041],[450,8309],[1820,9914],[2610,11155],[2962,11841],[3823,13341],[4259,14338],[4655,15153]]],
   ["tour","launch",1800,[63,522,972,1404],[[-1012,36],[-1125,-160],[-1711,-261],[-2204,-487],[-2478,-819],[-3011,-1217],[-3817,-1431],[-4122,-1131],[-3867,-753],[-3420,-57],[-3075,1008],[-2622,1475]]],
   ["upriver","launch",1800,[348,1128],[[-176,349],[713,568],[1560,764],[2350,961],[2810,1405],[3120,2112],[3301,3198],[3405,4232],[4112,4901],[4772,5463]]],
   ["hudson","sail",7200,[234,1368,2610,3735,4882,6098],[[-3138,-634],[-2867,748],[-2394,2663],[-1994,4085],[-1653,5576],[-1068,6720],[-127,7642],[885,8284]]]
 ]
 const moorings=[[-1158,4496,"launch",0],[-1131,4493,"launch",0],[-1098,4490,"launch",0],[-1064,4487,"launch",0],[-1032,4484,"launch",0],[-996,4481,"launch",0],[-961,4478,"launch",0],[-1146,4527,"cruiser",1],[-1131,4526,"cruiser",1],[-1090,4520,"cruiser",1],[-1077,4519,"cruiser",1],[-1033,4515,"cruiser",1],[-987,4513,"cruiser",1],[-1129,4606,"yacht",0],[-1090,4603,"yacht",0],[-1048,4599,"yacht",0],[-988,4593,"yacht",0],[-1106,4709,"yacht",0],[-1062,4705,"yacht",0],[-992,4698,"yacht",0],[-1083,4809,"yacht",0],[-1020,4803,"yacht",0],[-972,4798,"yacht",0]]
 function track([name,model,period,offsets,raw,local]){
   const p=local?raw:raw.map(ll),path=[],calls=[]
   let length=0
   function add(x,z){
     const a=path.at(-1)
     if(a){
       const l=hypot(x-a.x,z-a.z)
       if(l<.01)return
       a.dx=(x-a.x)/l;a.dz=(z-a.z)/l;a.yaw=atan2(a.dx,a.dz)
       length+=l
     }
     path.push({x,z,s:length})
   }
   for(let i=0;i<p.length;i++){
     const [x,z]=p[i],prev=p[i-1],next=p[i+1]
     if(!prev||!next||raw[i][2]){
       add(x,z)
       calls.push({index:path.length-1,s:length,dwell:raw[i][2]||0})
     }else{
       const a=hypot(prev[0]-x,prev[1]-z),b=hypot(next[0]-x,next[1]-z)
       const len=min(model==='si'?152:81,.28*a,.28*b)
       for(let j=0;j<=7;j++){
         const t=j/7,u=(1-t)**2*len/a,v=t*t*len/b
         add(x+u*(prev[0]-x)+v*(next[0]-x),z+u*(prev[1]-z)+v*(next[1]-z))
       }
     }
   }
   if(model==='si'||model==='cat'){
     // Interpolate berth-to-berth offsets along the shared bisectors.
     // An abrupt normal change at a curve can move an observer several
     // metres sideways. Reversals meet at an unshifted berth.
     for(let i=0;i<path.length;i++){
       const a=path[max(0,i-1)],b=path[min(path.length-2,i)]
       const l=hypot(a.dx+b.dx,a.dz+b.dz)
       path[i].nx=l<1e-6?0:(a.dz+b.dz)/l
       path[i].nz=l<1e-6?0:-(a.dx+b.dx)/l
     }
   }
   const loop=model==='statue',last=calls.length-1,half=loop?period:period*.5
   const berth=loop?239:model==='si'?302:model==='sail'?48:model==='cat'?94:35
   let available=half-berth
   for(let i=0;i<=last;i++){
     const q=calls[i]
     q.incoming=path[q.index-1]?.yaw
     q.outgoing=path[q.index]?.yaw
     if(!i)q.incoming=q.outgoing+PI
     if(i===last)q.outgoing=q.incoming+PI
     if(i!==last){
       q.dist=calls[i+1].s-q.s
       q.accel=min(loop?31:model==='si'?55:model==='cat'?15:12,q.dist/31)
       available-=q.accel+q.dwell
     }
   }
   const speed=length/available
   let t=berth*.5
   for(let i=0;i<=last;i++){
     const q=calls[i]
     q.arrival=i?t:-berth*.5
     t+=i===last?berth:q.dwell
     q.depart=t
     if(i!==last){
       q.duration=q.dist/speed+q.accel
       t+=q.duration
     }
   }
   if(loop){calls[0].incoming=calls[last].incoming;calls[last].outgoing=calls[0].outgoing}
   return {name,model,period,offsets,path,calls,length,half,speed,loop,beam:loop?10.42:model==='si'?21.5:model==='cat'?8.3:4.1,
     size:loop?41.6:model==='si'?96:model==='cat'?26:model==='sail'?13:11.4,offset:loop?0:model==='si'?39:model==='cat'?13:8}
 }
 function locate(route,at,shift,out){
   const shape=route.path
   let i=0,j=shape.length-2
   while(i<j){const h=(i+j)>>1;if(shape[h+1].s<at)i=h+1;else j=h}
   const a=shape[i],s=at-a.s
   if(route.model==='si'||route.model==='cat'){
     const b=shape[i+1],t=s/(b.s-a.s)
     out.x=a.x+a.dx*s+shift*(a.nx+t*(b.nx-a.nx))
     out.z=a.z+a.dz*s+shift*(a.nz+t*(b.nz-a.nz))
   }else{
     out.x=a.x+a.dx*s+a.dz*shift
     out.z=a.z+a.dz*s-a.dx*shift
   }
   out.yaw=a.yaw
   return out
 }
 const prev={},next={}
 function point(r,q,s,dir,out){
   const scale=r.model==='si'?325:125
   return locate(r,s,dir*r.offset*smooth(min(s-q.s,q.s+q.dist-s)/scale),out)
 }
 function move(r,t,o){
   const phase=t-r.period*floor(t/r.period)
   const dir=phase<r.half?1:-1,local=dir===1?phase:r.period-phase
   let i=0
   while(i+1<r.calls.length&&local>=r.calls[i+1].arrival)i++
   const q=r.calls[i]
   o.dir=dir;o.leg=q
   if(local<=q.depart||i===r.calls.length-1){
     const a=r.path[q.index]
     o.x=a.x;o.z=a.z;o.v=0;o.s=q.s;o.trail=0
     if(r.model==='si')o.yaw=q.index?q.incoming:q.outgoing
     else{
       const step=smooth((local-q.arrival)/(q.depart-q.arrival))
       let angle=delta(q.incoming,q.outgoing)
       if(!r.loop&&(i===0||i===r.calls.length-1)){
         const u=i===0?(phase>r.half?phase-r.period:phase):phase-r.half
         o.yaw=q.incoming+PI*smooth(.5+u/(q.depart-q.arrival))
       }else o.yaw=q.incoming+angle*step+(dir<0?PI:0)
     }
     return
   }
   const a=local-q.depart,b=q.duration-a,d=min(a,b),p=q.accel
   const s=r.speed*(d<p?d*d/(2*p):d-p*.5)
   o.s=q.s+(a<=b?s:q.dist-s)
   o.v=r.speed*clamp(d/p)
   o.trail=dir===1?o.s-q.s:q.s+q.dist-o.s
   point(r,q,o.s,dir,o)
   // Use the tangent at the berth when starting and stopping. A fixed
   // 21 m chord would average in the offset lane and snap the cabin
   // through 2.7 degrees on the very first frame of a departure.
   const ahead=r.model==='si'?min(21,max(.001,min(o.s,r.length-o.s)*.7)):
     r.model==='cat'?min(21,max(.001,min(o.s-q.s,q.s+q.dist-o.s)*.7)):21
   point(r,q,max(q.s,o.s-ahead),dir,prev)
   point(r,q,min(q.s+q.dist,o.s+ahead),dir,next)
   o.yaw=atan2(next.x-prev.x,next.z-prev.z)+(dir<0&&r.model!=='si'?PI:0)
 }

 // A single bench datum for the cabin and every seated passenger.
 const promenade={x:2.91,y:7.571,z:i=>-15.859+i*2.904,seat:.514}
 const catDeck={x:2.561,y:4.224,z:i=>-9.276+i*1.207,seat:.454}
 // Positive local Z is the bow. Cross sections are dimensioned in metres.
 // Every silhouette and its deck furniture share one indexed colour mesh.
 function vessel(T,model,fine,names,aboard){
   const labels=[],mastLights=[]
   const P=[],C=[],I=[],G=[],shade=new T.Color(),sides=[-1,1]
   const paint=0xf0eee7,deck=0xb4b5b0,rail=0xd5d8d7,rim=0x191e22,blue=0x153452,glass=0x1d3540
   const orange=0xfb841d,signal=0xc5311e,teal=0x0c8bb8
   // Identify the actual panes in both detail levels. The metal, lettering,
   // railings, hull and visitors must not become emissive after sunset.
   const panes=new Set([glass,0x334855,0x23333b,0x17262d,0x253d4a,
     0x455d6d,0x30485a,0x293744,0x2a4252,0x34414c,0x52626c,0x29343f,0x262d2e,
     0x3d4750,0x303844,0x1e2831,0x395463,0x495d69,0x375064,0x37444e])
   const high=model==='si'?12.4:model==='statue'?7.4:model==='cat'?4.13:3.94
   const brushed=aboard?new Set([0x9ca7a9,0xc0c9c7,rail,0x354550,0xc0c7c8,0xadb6bb]):null
   function face(c,a,b,d,e){
     const j=P.length/3
     shade.setHex(c);P.push(...a,...b,...d)
     I.push(j,j+1,j+2)
     if(e){P.push(...e);I.push(j,j+2,j+3)}
     const window=panes.has(c)||!fine&&c===0x172b33
     const group=window?Math.min(a[1],b[1],d[1])>high?3:model==='statue'?4:model==='si'?5:2:
       !brushed?1:brushed.has(c)?6:c===rim||c===0x222729||c===0x2c3132?7:
       c===0x747e82||c===0x838d8d||c===0x88898a?8:c===0xf8eed3?9:1
     for(let i=0;i<(e?4:3);i++){C.push(shade.r,shade.g,shade.b);G.push(group)}
   }
   // Skin two horizontal rings. Triangulate the upper face as a fan.
   function skin(a,b,col,roof){
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       face(col,a[i],b[i],b[j],a[j])
     }
     if(roof!=null)for(let i=1;i<b.length-1;i++)face(roof,b[0],b[i+1],b[i])
   }
   function box(x,y,z,w,h,d,c,roof=c){
     const a=x-w*.5,b=x+w*.5,j=z-d*.5,k=z+d*.5,t=y+h*.5,l=y-h*.5
     const p=[a,l,j],q=[b,l,j],r=[b,l,k],s=[a,l,k],A=[a,t,j],B=[b,t,j],D=[b,t,k],E=[a,t,k]
     face(c,p,A,B,q);face(c,q,B,D,r);face(c,r,D,E,s);face(c,s,E,A,p);face(roof,A,E,D,B);face(c,p,q,r,s)
   }
   function rod(x,z,y,h,r,col,n=7){
     let a=[],b=[]
     for(let i=0;i<n;i++){
       const t=PI*2*i/n,u=x+cos(t)*r,v=z+sin(t)*r
       a.push([u,y,v]);b.push([u,y+h,v])
     }
     skin(a,b,col,col)
   }
   const double=[[-1,.66],[-.91,.84],[-.66,.99],[-.38,1],[.38,1],[.66,.99],[.91,.84],[1,.66]]
   const single=[[-1,.83],[-.83,.96],[-.53,1],[.22,.99],[.53,.88],[.79,.53],[1,.04]]
   function shell(cx,cz,len,w,pts,layers){
     const ring=([y,b,l])=>{
       let out=[]
       for(let s of [1,-1]){
         for(let i=0;i<pts.length;i++){
           const [u,v]=pts[s===1?i:pts.length-i-1]
           out.push([cx+s*v*b*w*.5,y,cz+u*l*len*.5])
         }
       }
       return out
     }
     let a=ring(layers[0])
     for(let i=1;i<layers.length;i++){
       const b=ring(layers[i])
       skin(a,b,layers[i][3],layers[i][4]);a=b
     }
   }
   function terrace(x,y,z,len,number,c=rail,h=.96){
     for(let i=0;i<=number;i++)box(x,y+h*.5,z+len*(i/number-.5),.049,h,.048,c)
     for(let t of [.52,1])box(x,y+h*t,z,.064,.046,len+.1,c)
   }
   function cabin(w,y,z,d,h,c,windowPitch){
     box(0,y+h*.5,z,w,h,d,c)
     for(let s of sides){
       const x=s*(w*.5+.029),a=y+.21*h,b=y+.84*h
       if(fine){
         const n=floor(d/windowPitch)
         for(let i=0;i<n;i++){
           const u=z+d*(i/n-.5)+.1,v=u+d/n-.2
           const tint=[glass,0x334855,0x23333b,0x17262d,0x253d4a][i%5]
           face(tint,[x,a,u],[x,b,u],[x,b,v],[x,a,v])
         }
       }else box(x,(a+b)*.5,z,.064,b-a,d-.3,glass)
       box(0,(a+b)*.5,z+(d*.5+.022)*s,w*.9,b-a,.058,glass)
     }
   }
   function mast(z,y,h,width){
     mastLights.push([0,y+h+.104,z,0])
     for(const side of sides)mastLights.push([width*.273*side,y+h*.91+.112,z,side])
     rod(0,z,y,h,width*.033,rail,6)
     box(0,y+.62*h,z,width,.1,.113,paint)
     box(0,y+.907*h,z,width*.65,.144,.117,paint)
     if(!fine)return
     for(let s of sides){
       rod(width*.407*s,z,y+.62*h,.23*h,.035,rim,5)
       rod(width*.273*s,z,y+.91*h,.19,.11,s===1?0x508362:signal)
     }
     rod(0,z,y+h,.12,.082,rim)
   }
   function panel(side,x,y,z,w,h,slot){
     // Looking at +X, local +Z is page left.
     const i=P.length/3
     x*=side
     const a=z+side*w*.5,b=z-side*w*.5,l=y-h*.5,r=y+h*.5
     face(0xffffff,[x,l,a],[x,l,b],[x,r,b],[x,r,a])
     labels.push([i,slot])
   }
   function sternMark(z,y,w,h,slot){
     const j=P.length/3
     face(0xffffff,[w*.5,y,z],[-w*.5,y,z],[-w*.5,y+h,z],[w*.5,y+h,z])
     labels.push([j,slot])
   }
   function strip(x,a,b,u,v,d,col){
     face(col,[x,a,b],[x,u,v],[x,u+d,v],[x,a+d,b])
   }
   function banner(x,y,z,w){
     rod(x,z,y,w*1.55,.032,rail,5)
     for(let i=0;i<4;i++){
       const u=i*.25,v=(i+1)*.25,j=P.length/3
       const at=(t,h)=>[x+w*(.31*t+.062*sin(7*t)),y+w*(.931+h-.14*t*t),z-w*t]
       face(0xffffff,at(u,0),at(v,0),at(v,.561),at(u,.561))
       labels.push([j,4,u,v])
     }
   }
   const clothing=[0x282733,0x444851,0xbebcbc,0xb54122,0x90765a,0x252530,0x2a526f,0x172333]
   function guest(x,y,z,id){
     if(aboard)return
     const h=1-.052*(id%3),skin=[0x744e38,0xb37c5a,0x784731,0xd69471,0xc99572][id%5]
     box(x,y+.405*h,z,.291,.82*h,.228,id%3?0x30333a:0x63584b)
     box(x,y+1.08*h,z,.411,.67*h,.278,clothing[id%8])
     rod(x,z,y+1.41*h,.274*h,.124,skin,6)
     rod(x,z,y+1.606*h,.094*h,.139,id%4?0x322c28:0xa47b4d,6)
   }
   // Stainless tube with a longitudinal highlight. Quads remain part
   // of the common indexed hull and use the same shadow path.
   function pipe(x,z,X,Z,y,r,col,n=7){
     const l=hypot(X-x,Z-z),a=(Z-z)/l,b=(x-X)/l
     const at=(u,v,i)=>[u+a*r*cos(i),y+r*sin(i),v+b*r*cos(i)]
     for(let i=0;i<n;i++){
       const t=i*2*PI/n,u=(i+1)*2*PI/n
       face(col,at(x,z,t),at(x,z,u),at(X,Z,u),at(X,Z,t))
     }
   }
   function ring(x,y,z,side){
     // White webbing at quarter points, a thin retrieval line around the
     // outside, paired clasps fitted behind the buoy.
     for(let i=0;i<24;i++){
       const a=i*PI/12,b=(i+1)*PI/12
       const at=(t,p)=>[x+.074*sin(p),y+(.326+.074*cos(p))*sin(t),z+(.326+.074*cos(p))*cos(t)]
       for(let j=0;j<6;j++){
         const m=j*PI/3,n=(j+1)*PI/3
         face(i%6?0xf05113:0xf4eddc,at(a,m),at(a,n),at(b,n),at(b,m))
       }
       const rope=(t,d)=>[x,y+(.447+d+.018*cos(6*t))*sin(t),z+(.447+d+.018*cos(6*t))*cos(t)]
       face(0xa3a190,rope(a,-.008),rope(a,.008),rope(b,.008),rope(b,-.008))
     }
     for(let s of [-1,1])box(x+side*.065,y-.216,z+s*.209,.168,.063,.062,0x575f63)
   }

   // Double-ender passenger deck. All close hardware is indexed into
   // the hull so the entire ship still draws as one moving instance.
   function bridgeDeck(s){
     const navy=0x16344b,graphite=0x303841,iron=0x34434b,oxide=0xb6481a,dark=0x384348,metal=0x9ca7a9,gasket=0x202c32,
       enamel=0xe8e5db,tube=0xc0c7c8,light=0xf8eed3
     function endMark(i,x,y,z,w,h){
       const j=P.length/3,Z=z*s,h0=y-h*.5,h1=y+h*.5,a=x-s*w*.5,b=x+s*w*.5
       face(0xffffff,[a,h0,Z],[b,h0,Z],[b,h1,Z],[a,h1,Z])
       labels.push([j,i])
     }
     // The bridge deck is white above an orange coaming. The end sign,
     // access and laminated panes sit proud of the closed bulkhead.
     const wall=(x,y,z,w,h,d,col)=>box(x,y,s*z,w,h,d,col)
     wall(0,9.066,37.855,9.312,.283,.079,orange)
     wall(0,9.201,37.894,9.339,.034,.077,oxide)
     wall(0,11.937,37.908,9.297,.723,.141,enamel)
     wall(0,11.769,38.005,4.828,.685,.108,navy)
     endMark(s>0?10:11,0,11.769,38.073,4.671,.607)
     wall(0,11.386,37.996,5.021,.068,.276,dark)
     wall(0,12.292,38.021,9.62,.149,.308,oxide)
     wall(0,10.057,37.884,1.343,2.244,.105,gasket)
     wall(0,10.051,37.961,1.228,2.173,.089,enamel)
     wall(0,10.461,38.021,.865,1.029,.062,dark)
     wall(0,10.463,38.057,.764,.917,.026,0x34414c)
     wall(0,9.788,38.025,.738,.168,.044,oxide)
     endMark(12,0,9.788,38.056,.722,.142)
     for(let i=0;i<3;i++)wall(-.612,9.234+i*.813,38.021,.099,.139,.069,metal)
     wall(.437,9.849,38.062,.088,.251,.099,dark)
     pipe(.284,38.141*s,.464,38.141*s,9.906,.024,tube,7)
     wall(0,8.972,37.962,1.5,.105,.271,dark)
     wall(0,9.031,38.011,1.449,.017,.152,0xf5c15b)
     for(const a of sides){
       for(let j=0;j<2;j++){
         const x=a*(1.543+1.291*j)
         wall(x,10.367,37.872,1.189,1.313,.086,metal)
         wall(x,10.367,37.922,1.139,1.264,.042,gasket)
         wall(x,10.374,37.956,1.023,1.149,.037,0x30485a)
         wall(x,10.844,37.982,1.084,.03,.045,dark)
       }
       wall(2.182*a,9.677,37.955,2.77,.074,.212,metal)
       // Handrail is through-bolted into the brackets below each bay.
       for(let i=0;i<3;i++)wall(a*(.992+i*1.219),9.846,37.971,.066,.074,.25,metal)
       pipe(a*.944,38.101*s,a*3.472,38.101*s,9.857,.031,tube,8)
       wall(a*4.027,10.715,37.877,.918,.834,.081,metal)
       wall(a*4.027,10.715,37.927,.817,.741,.041,graphite)
       for(let i=0;i<8;i++)wall(a*4.027,10.434+i*.082,37.955,.798,.023,.062,enamel)
       wall(a*4.527,10.657,37.927,.102,3.361,.151,enamel)
       for(const y of [9.397,11.276])wall(a*4.527,y,37.937,.132,.068,.172,metal)
       wall(a*3.831,9.71,37.925,.58,.171,.063,oxide)
       endMark(15,a*3.831,9.71,37.969,.547,.147)
       wall(a*3.782,11.715,38.018,.936,.236,.153,dark)
       wall(a*3.782,11.706,38.104,.787,.141,.052,light)
       // Windowed side returns with a watertight crew access panel.
       const returnBox=(u,y,v,d,h,l,c)=>box(a*u,y,s*v,d,h,l,c)
       returnBox(4.704,9.068,33.56,.093,.273,8.494,orange)
       returnBox(4.719,9.232,33.56,.139,.053,8.487,oxide)
       returnBox(4.731,11.992,33.58,.144,.415,8.563,enamel)
       returnBox(4.802,11.767,33.58,.14,.072,8.572,metal)
       for(let j=0;j<4;j++){
         const v=30.207+j*1.219
         returnBox(4.692,10.342,v,.066,1.379,1.134,metal)
         returnBox(4.741,10.342,v,.058,1.289,1.059,gasket)
         returnBox(4.781,10.342,v,.041,1.186,.972,0x30485a)
         returnBox(4.802,10.878,v,.036,.036,.977,dark)
       }
       returnBox(4.737,9.645,32.023,.161,.062,4.934,metal)
       pipe(4.875*a,29.691*s,4.875*a,34.351*s,9.914,.031,tube)
       for(let j=0;j<=3;j++)returnBox(4.761,9.915,29.776+1.492*j,.229,.062,.057,metal)
       returnBox(4.694,10.085,35.366,.099,2.312,1.223,metal)
       returnBox(4.762,10.067,35.366,.068,2.208,1.126,enamel)
       returnBox(4.803,10.444,35.366,.04,.973,.801,dark)
       returnBox(4.838,10.444,35.366,.038,.887,.716,glass)
       panel(a,4.812,9.761,s*35.366,.84,.183,16)
       returnBox(4.85,9.941,35.783,.097,.073,.189,metal)
       for(let i=0;i<3;i++)returnBox(4.815,9.174+.864*i,34.823,.07,.109,.077,metal)
       returnBox(4.775,8.978,35.36,.226,.11,1.243,dark)
       returnBox(4.698,10.343,36.753,.101,1.293,1.417,metal)
       panel(a,4.762,10.343,s*36.753,1.356,1.227,18)
       panel(a,4.761,11.316,36.733*s,1.357,.286,13)
       // Lighting and underside ribbing continue through the wing.
       for(let j=0;j<4;j++){
         const v=32.939+j*1.968
         returnBox(6.479,12.251,v,3.581,.266,.106,enamel)
         if(j%2===0){
           returnBox(6.29,12.191,v+.685,1.386,.092,.293,metal)
           returnBox(6.29,12.111,v+.685,1.239,.087,.224,light)
         }
       }
       // Continue the rail over the sloping bulwark right to the end.
       const A=10.317*a,B=8.111*a
       for(const [y,r] of [[10.117,.041],[9.943,.019]]){
         pipe(A,31.479*s,A,34.12*s,y,r,tube,7)
         pipe(A,34.12*s,B,43.993*s,y,r,tube,8)
       }
       for(let j=0;j<=7;j++){
         const v=34.12+(43.993-34.12)*j/7,x=A+(B-A)*j/7
         rod(x,s*v,9.768,.36,.037,tube,6)
         wall(x,9.377,v,.109,.817,.144,oxide)
       }
       wall(A,9.951,32.482,.077,.342,.079,metal)
       box(a*7.49,9.589,s*42.135,.117,.943,.178,oxide)
       box(a*7.111,9.029,s*41.953,.652,.098,.782,iron)
       // The newly walkable aft corner has a raised safety marking.
       box(a*6.764,8.931,s*41.316,.091,.014,3.187,0xedb64a)
     }
     // Long covered walkway. Gap between steel panel joints, sill,
     // window gaskets and grab rails remains clear for moving guests.
     const elev=(x,y,z,w,h,d,c)=>box(s*x,y,z,w,h,d,c)
     elev(8.02,9.019,0,.082,.192,58.32,oxide)
     elev(8.031,9.311,0,.087,.094,58.325,orange)
     elev(8.037,10.962,0,.102,.121,58.326,oxide)
     for(let j=-9;j<=9;j++){
       const z=j*3.067
       elev(8.047,10.137,z,.102,1.497,2.863,metal)
       elev(8.112,10.137,z,.054,1.411,2.766,gasket)
       for(const a of sides){
         const x=8.151,d=z+a*.668
         face(0x455d6d,[x*s,9.512,d-.627],[x*s,10.765,d-.627],
           [x*s,10.765,d+.627],[x*s,9.512,d+.627])
       }
       elev(8.124,9.383,z,.151,.072,2.933,enamel)
       elev(8.11,9.856,z+1.458,.201,.073,.077,metal)
       if(j%3===0){
         elev(9.193,11.178,z,.256,.142,2.231,dark)
         elev(9.193,11.089,z,.213,.084,2.118,light)
       }
     }
     pipe(s*8.214,-29.062,s*8.214,29.062,9.856,.03,tube)
     for(let j=-9;j<=9;j++){
       const z=j*3.498
       elev(10.23,10.351,z,.428,.114,.129,oxide)
       elev(9.272,11.146,z,1.849,.208,.113,enamel)
       elev(10.019,9.094,z,.297,.293,.317,oxide)
     }
     pipe(s*10.312,-31.472,s*10.312,31.472,10.117,.044,tube,8)
     pipe(s*10.312,-31.472,s*10.312,31.472,9.943,.022,tube)
     // Passenger access doors beside the end of the continuous glazing.
     for(const a of sides){
       const x=6.383*a
       wall(x,10.082,29.186,2.563,2.321,.121,oxide)
       for(let i of sides){
         wall(x+.59*i,10.05,29.238,1.137,2.166,.072,enamel)
         wall(x+.59*i,10.292,29.295,.891,1.143,.072,gasket)
         wall(x+.59*i,10.303,29.342,.803,1.069,.037,glass)
         wall(x+.158*i,9.831,29.354,.099,.278,.078,metal)
       }
     }
   }
   if(model==='statue'){
     // Miss New York family, 41 m by 10 m. Rounded bow, black belting
     // over a navy boot, two enclosed decks and open roof promenade.
     const bow=[[-1,.865],[-.943,.983],[-.87,1],[.46,1],[.64,.958],[.79,.802],[.91,.511],[.99,.151],[1,.042]]
     const top=[[-1,.908],[-.953,1],[.69,1],[.88,.896],[1,.647]]
     const white=0xf4f3ed,iron=0x283444,shadow=0x526477,roof=0x9eabad
     shell(0,0,41.15,10.1,bow,[[-1.45,.86,.91],[.13,.97,.975,0x19202b],[.44,.992,.99,0x9f3e30],[1.36,1,1,blue],[1.64,1,1,white,roof]])
     shell(0,0,41.48,10.36,bow,[[.84,1,1],[1.17,1,1,rim,rim]])
     shell(0,-.07,40.89,10.03,bow,[[1.62,1,1],[2.49,1,1,white]])
     for(let y of [1.64,4.615]){
       const upper=y>3
       const len=upper?26.55:28.554,z=upper?-.406:-1.42,w=upper?8.26:8.834,h=upper?2.702:2.687
       cabin(w,y,z,len,h,white,1.598)
       const ht=y+h
       shell(0,-2.02,35.324,10.034,top,[[ht,1,1],[ht+.254,1,1,white,roof],[ht+.315,1,1,shadow]])
       for(let s of sides){
         box(s*4.977,ht+.23,-4,.073,.135,28.3,0x2a5371)
         if(s===1)for(let i=-3;i<=3;i++)box(i*1.033,y+1.435,z+len*.5+.074,.094,1.913,.061,white)
         if(fine){
           for(let j=-3;j<=3;j++)box(4.692*s,y+h*.5,-3.94+j*4.51,.087,h,.102,white)
           for(let j=0;j<10;j++)box(4.781*s,y+.96,-17.917+j*3.015,.051,.045,2.918,rail)
           for(let j=0;j<5;j++){
             let v=-17.172+j*6.057
             box(4.689*s,y+.295,v,.31,.592,.69,white)
             box(4.718*s,y+.638,v,.317,.114,.744,rim)
           }
           if(s<0)box(0,y+1.219,z-len*.5-.072,1.674,2.438,.071,iron)
           box(s*.423,y+1.58,z-len*.5-.115,.714,1.454,.033,0x405260)
         }
       }
     }
     // Bridge and navigation mast. Leave the forward corners of the
     // top promenade clear for the two public viewing positions.
     cabin(5.642,7.571,8.79,5.689,2.416,white,.853)
     box(0,10.127,8.85,6.014,.316,6.148,white,deck)
     box(0,9.987,8.98,5.973,.092,6.093,iron)
     mast(8.635,10.266,3.932,3.106)
     box(0,8.286,-6.317,3.258,1.426,5.789,white,roof)
     box(0,9.228,-7.628,2.544,.563,2.141,iron)
     // Raised central tread. Its shallow beveled edges share a footprint
     // and rise with the walker's height sampler on either approach.
     const tread=(y,r)=>{
       const a=2.4975-r,b=-14.8285+r,c=4.5425-r
       return [[a,y,b],[a,y,c],[-a,y,c],[-a,y,b]]
     }
     skin(tread(7.571,0),tread(7.706,.334),0x7c898f,roof)
     for(let s of sides){
       box(s*4.922,5.108,-4.193,.128,.997,28.726,white)
       box(s*4.987,5.431,-4.192,.027,.094,28.685,0x176299)
       box(s*4.905,7.831,-4.227,.148,.52,28.614,white)
       if(!fine)box(s*4.88,8.651,-4.228,.068,.089,28.605,rail)
       box(s*2.914,8.707,8.781,.115,1.131,.247,rail)
       box(s*2.998,9.212,8.783,.255,.212,.19,s===1?0xb52a20:0x29593d)
       for(let j=0;j<6;j++){
         const z=-14.192+j*4.43
         box(s*5.102,.953,z,.207,1.62,.383,0x13171a)
       }
       if(fine){
         terrace(s*4.88,7.642,-4.279,28.455,19,rail,1.01)
         terrace(s*4.868,4.754,-4.188,28.49,13,white,1.058)
         panel(s,5.019,5.005,-4.005,8.514,.595,5)
         panel(s,5.021,5.009,6.61,5.647,.48,6)
         for(let j=0;j<7;j++){
           const {x,y,seat}=promenade,z=promenade.z(j)
           box(s*x,y+seat-.064,z,.787,.128,.681,shadow)
           box(s*x,y+.201,z,.362,.425,.266,iron)
           box(s*x,y+seat+.175,z-.308,.786,.586,.098,rail)
           if(aboard){
             box(s*x,y+.025,z,.503,.042,.38,0x757e81)
             box(s*x,y+seat-.057,z+.339,.732,.036,.017,0x415367)
             box(s*x,y+seat+.438,z-.291,.759,.057,.104,0x435168)
             for(let t of [-1,1])rod(s*(x+.22*t),z,y+.042,.026,.023,rail,6)
           }
         }
         for(let j=0;j<14;j++){
           const z=-16.11+j*1.92+.39*sin(j*1.931+s)
           if((j+3*s)%5===0)continue
           guest(s*(4.092+.395*sin(j*2.1)),7.576,z,j*3+s+5)
           if(j<4)guest(s*(3.76-.76*j),4.589,-18+s*.47+j*.228,j+7)
         }
         for(let i=0;i<3;i++)box(s*1.628,8.731+i*.284,-7.024,.191,.105,3.182,shadow)
         rod(s*.916,-7.66,9.463,.857,.406,rim,9)
         for(let v of [-14.915,-5.83,6.41]){
           if(aboard)ring(s*4.783,8.127,v,s)
           else for(let i=0;i<12;i++){
             const a=i*PI/6
             box(s*4.997,8.062+.286*sin(a),v+.286*cos(a),.125,.167,.159,i%3?orange:paint)
           }
         }
       }
     }
     // Bow railing follows the actual deck contour, high enough to read
     // against the skyline at standing eye height but never over the view.
     for(let s of sides)for(let j=1;j<3;j++){
       const [u,w]=top[j+1],[v,h]=top[j+2]
       const a=[s*4.937*w,-2.02+u*17.6],d=[s*4.937*h,-2.02+v*17.6]
       if(aboard){
         if(j===1){
           pipe(4.88*s,9.877,...a,8.659,.039,0xa3adb1)
           pipe(4.88*s,9.877,...a,8.167,.022,rail)
         }
         pipe(...a,...d,8.674,.042,0xadb6bb,10)
         for(let y of [7.771,7.973,8.176,8.378])pipe(...a,...d,y,.017,rail,5)
         pipe(...a,...d,7.607,.067,white)
       }else for(let y of [8.13,8.638])face(rail,[a[0],y,a[1]],[a[0],y+.058,a[1]],[d[0],y+.058,d[1]],[d[0],y,d[1]])
       for(let i=0;i<3;i++){
         const X=a[0]+(d[0]-a[0])*i/3,Z=a[1]+(d[1]-a[1])*i/3
         if(aboard){
           rod(X,Z,7.534,1.113,.031,rail,8)
           rod(X,Z,8.567,.069,.043,white,8)
           rod(X,Z,7.641,.054,.051,0x757f80,8)
         }else box(X,8.127,Z,.059,1.114,.055,white)
       }
     }
     for(let s of sides){
       const z=s>0?15.571:-19.554,w=s>0?6.382:8.937
       if(aboard){
         pipe(-w*.5,z,w*.5,z,8.674,.042,0xadb6bb,10)
         for(let y of [7.771,7.973,8.176,8.378])pipe(-w*.5,z,w*.5,z,y,.014,rail,6)
         box(0,7.621,z-.034*s,w,.136,.113,white)
         for(let j=-3;j<=3;j++){
           rod(j*w/6,z,7.568,1.093,.031,rail,8)
           rod(j*w/6,z,8.572,.063,.044,white,8)
           rod(j*w/6,z,7.662,.062,.047,0x758183,8)
         }
         if(s>0){
           box(0,7.586,13.157,6.911,.036,3.476,0x737e82)
           for(let i=-6;i<=6;i++)box(.521*i,7.607,13.18,.011,.009,3.321,0x545e64)
           box(0,7.608,14.839,6.733,.01,.038,0xbab28f)
         }
       }else{
         for(let y of [8.122,8.658])box(0,y,z,w,.073,.069,rail)
         for(let j=-3;j<=3;j++)box(j*w/6,8.111,z,.063,1.054,.069,white)
       }
       if(fine)for(let j=-2;j<=2;j++)guest(j*1.036,7.589,z-s*(.94+sin(j*4)*.33),j+10)
     }
     if(fine){
       banner(.036,8.115,-19.482,2.647)
       for(let j=-3;j<=3;j++)box(j*.682,8.869,11.699,.078,1.776,.097,white)
       if(aboard){
         box(0,8.032,11.675,5.46,.093,.188,0x656d72)
         for(let j=-3;j<=3;j++)box(j*.682,8.839,11.692,.128,1.622,.042,0x293744)
         for(let y of [8.098,9.596])box(0,y,11.685,5.054,.036,.038,0x293744)
         box(0,9.653,11.74,5.613,.041,.288,0x425259)
         for(let s of sides){
           box(s*2.927,8.644,10.392,.272,2.137,1.138,0xc9d0ce)
           box(s*2.861,8.038,7.462,.106,.833,.404,0xbfc4c3)
           ring(s*3.011,8.121,7.462,-s)
           for(let i=0;i<5;i++)box(s*2.873,7.823+.053*i,8.954,.097,.032,1.223,0x495f6a)
           // Scupper drains sit flush with the walking surface.
           for(let z of [2.288,7.886,11.453]){
             rod(s*4.466,z,7.556,.023,.087,0x687379,12)
             rod(s*4.466,z,7.574,.009,.071,0x283442,12)
             for(let i=-2;i<=2;i++)box(s*4.466+i*.023,7.585,z,.013,.008,.147-.016*abs(i),rail)
           }
           // Watertight wheelhouse door, porthole gasket, hinges, latch.
           const X=s*3.069
           box(X,8.645,10.396,.034,2.133,1.172,0xb0b7b6)
           box(s*3.098,8.641,10.396,.043,2.041,1.084,0xe1dfd2)
           box(s*3.126,8.978,10.396,.036,.973,.829,rim)
           box(s*3.148,8.978,10.396,.031,.906,.758,0x2d4956)
           for(let h of [7.882,8.563,9.384]){
             box(s*3.141,h,9.872,.039,.109,.174,0x92999e)
             rod(s*3.157,9.866,h-.041,.1,.028,0x667078,7)
           }
           box(s*3.126,8.422,10.393,.046,.133,.493,0x66727b)
           panel(s,3.159,8.419,10.398,.464,.11,7)
           box(s*3.134,8.204,10.768,.075,.185,.096,0x667078)
           box(s*3.207,8.217,10.707,.077,.043,.249,0xb4babb)
           rod(s*3.275,9.609,7.859,1.065,.025,0xcdd1cd,8)
           for(let h of [7.87,8.904])box(s*3.028,h,9.609,.528,.056,.052,0xc3c9c6)
           box(s*2.889,8.052,7.355,.138,.111,3.329,white)
           for(let u of [6.935,7.827,8.719]){
             box(s*2.895,8.743,u,.054,1.311,.034,rail)
             box(s*2.878,8.154,u-.442,.066,.053,.854,shadow)
           }
           box(s*2.854,7.656,7.82,.089,.168,3.852,0x536877)
           box(s*3.113,7.64,10.396,.265,.155,1.197,0x7a7d77)
           box(s*3.227,7.712,10.396,.068,.028,1.169,0xe9ac45)
           for(let t of [-1,1])rod(s*3.163,10.395+t*.491,7.709,.017,.021,iron,6)
           for(let t of [-1,1])box(s*2.769,8.798,11.683+t*.081,.128,2.334,.105,0xe7e4d7)
           // Slender paired wipers parked against the centre mullions.
           const Xw=s*.434,Yw=8.094,Zw=11.738
           face(rim,[Xw,Yw,Zw],[Xw+s*.018,Yw,Zw],[s*.246,9.007,Zw],[s*.228,9.007,Zw])
           face(rim,[s*.151,8.597,Zw+.013],[s*.186,8.597,Zw+.013],[s*.334,9.401,Zw+.013],[s*.303,9.401,Zw+.013])
           box(Xw,Yw,Zw,.079,.098,.108,0x394452)
           box(s*2.498,8.823,11.644,.051,1.534,.088,0x2a3641)
           box(s*2.803,9.882,8.762,.372,.118,6.001,0x9ba6aa)
           // Rubber runner along the inside edge of the rail and corner
           // joint plates. Narrow seams remain flush to the deck.
           box(s*4.728,7.58,-4.382,.074,.024,28.31,0xa4afb1)
           for(let j=0;j<8;j++)box(s*3.719,7.575,-14.883+j*3.461,1.891,.013,.014,0x718182)
         }
       }
       for(let s of sides){
         rod(s*1.932,8.34,10.28,.372,.373,deck,9)
         rod(s*1.932,8.34,10.61,.448,.398,paint,11)
         box(s*4.814,3.221,9.553,.1,2.516,.137,paint)
       }
     }
   }else if(model==='si'){
     // Ollis-class profile, steel bulwarks, fully enclosed main decks,
     // paired white pilot houses and a recessed open-air promenade.
     shell(0,0,96,21.6,double,[[-2.3,.85,.85],[.33,.988,.981,0x403835],[1.86,1,1,0x222932],[2.07,1,.998,0x313b42,deck]])
     shell(0,0,95.6,21.4,double,[[2.07,1,1],[2.93,1,1,orange]])
     const w=20.85
     box(0,5.43,0,w,6.705,70.6,orange)
     // Two window ribbons with an uninterrupted central name board.
     for(const s of sides){
       const u=s*(w*.5+.05)
       if(fine){
         panel(s,10.495,5.508,0,41,2.644,0)
         for(const y of [3.49,7.58]){
           for(let j=-15;j<=15;j++){
             const z=j*1.698
             if(abs(j)<2&&y<4)continue
             const tint=[0x455d6d,0x30485a,0x293744,0x2a4252,0x34414c][(j+16)%5]
             strip(u,y-.608,z-.734,y-.608,z+.734,1.16,tint)
             strip(u+.008*s,y+.308,z-.734,y+.308,z+.734,.203,0x52626c)
             strip(u+.008*s,y-.68,z-.738,y-.68,z+.738,.055,0xa64815)
           }
         }
         for(const j of [-1,1]){
           box(u,3.286,j*1.06,.101,2.33,2.014,deck)
           box(u+.062*s,3.39,j*1.06,.083,1.906,1.73,0x29343f)
           panel(s,10.53,5.51,j*28,8.35,.88,1)
           for(let i=0;i<3;i++)box(s*10.476,3.897,(30+i)*j,.063,.81,.42,0x262d2e)
         }
         for(let i=-7;i<=7;i++)box(10.748*s,1,(i*4.25),.246,1.71,.476,0x191e21)
       }else{
         for(const y of [3.49,7.58])box(u,y,0,.105,1.15,51,0x3d4750)
       }
       for(const y of [2.12,8.69])box(s*10.473,y,0,.121,.108,69.73,0xad481c)
     }
     const oct=[[-1,.779],[-.78,1],[.78,1],[1,.779]]
     shell(0,0,88,20.9,oct,[[8.53,1,1],[8.92,1,1,orange,0x88898a],[9.78,1,1,orange]])
     box(0,10.13,0,15.97,2.44,58.3,0x7f4123)
     box(0,11.522,0,20.33,.501,64.56,paint,0x8b9091)
     for(let s of sides){
       const z=s*35.27
       // Main bulwark, end ramps and inset lifeboat bays.
       for(let t of sides){
         const X=t*9.185
         box(X,5.98,37.238*s,1.06,5.55,4.3,orange)
         box(X,7.14,40.52*s,1.07,2.86,2.35,orange)
         box(X,4.291,41.74*s,.794,2.86,.73,orange)
         box(8.063*t,3.604,37.7*s,1.583,1.194,5.71,0xc43b10,orange)
         box(t*7.67,5.6,40.741*s,1.37,.427,6.74,orange)
         if(fine){
           for(let i=0;i<5;i++)box(9.724*t,6.37+i*.272,s*36.741,.074,.161,1.989,0x572e1e)
           if(!aboard){
             for(let i=0;i<5;i++)box(8.229*t,9.942,s*(31.8+2.789*i),.081,.294,.086,rail)
             box(8.229*t,10.076,s*37.478,.064,.081,11.73,rail)
           }
           box(7.067*t,3.988,s*43.643,.36,3.48,.39,orange)
           for(let i=0;i<4;i++)box(7.067*t,3.08+.62*i,s*43.678,.41,.273,.437,rim)
         }
       }
       // Recessed folding arrival gates, bumper strips and lower
       // observation windows. The deck runs up to both gate thresholds.
       box(0,4.661,s*35.35,13.59,4.957,.213,0x402f26)
       box(0,3.842,s*35.531,11.97,2.74,.184,0x212932)
       box(0,7.47,s*35.413,15.983,1.267,.116,0x303844)
       box(0,6.265,s*39.532,14.62,.482,8.742,orange,0x676569)
       for(let x of [-1,1]){
         box(x*6.619,5.66,s*39.721,.338,6.566,.38,orange)
         box(x*6.619,4.307,s*43.76,.419,4.248,.609,orange)
         box(x*6.619,6.928,s*43.76,.216,1.164,.312,orange)
       }
       if(fine){
         for(let i=-6;i<=6;i++)box(i*1.181,7.596,s*35.526,.124,1.589,.186,orange)
         for(let i=-7;i<=7;i++)box(i*.853,3.426,s*44.186,.086,2.781,.12,orange)
         for(let h of [2.168,3.643,4.739])box(0,h,s*44.214,12.131,.126,.136,orange)
         for(let i=-5;i<=5;i++)box(i*1.19,6.968,s*43.776,.114,1.033,.134,rail)
         for(let h of [6.603,7.069,7.501])box(0,h,s*43.818,13.39,.068,.076,rail)
         for(let x of [-1,1])box(x*6.52,5.775,s*40.116,.144,.429,6.97,rim)
       }
       // The opening along the top passenger deck is continuous at both ends.
       if(!aboard)box(s*10.22,10.286,0,.074,.09,65,rail)
       if(fine){
         for(let j=-9;j<=9;j++){
           box(s*10.03,10.15,j*3.498,.177,2.358,.174,orange)
           if(!aboard)strip(s*8.006,9.34,j*3.18-1.36,9.34,j*3.18+1.36,1.56,0x1e2831)
         }
         for(let i=0;i<27;i++){
           if(i%5===1)continue
           const d=1.13*sin(i*1.71)
           guest(s*(9.348+.42*cos(i)),8.953,(i-13)*2.238+d,i+2+s)
         }
         for(const t of sides)for(let j=0;j<4;j++)guest(t*(1.72+1.118*j),8.931,s*(42.26+.57*cos(j*2)),18+j)
         if(aboard){
           bridgeDeck(s)
           const Z=s*43.993
           pipe(-8.11,Z,8.11,Z,10.117,.043,0xc0c7c8,10)
           pipe(-8.101,Z,8.101,Z,9.944,.018,rail,7)
           box(0,9.788,Z-.061*s,16.221,.065,.198,0xb74110)
           box(0,9.823,Z-.138*s,16.214,.021,.046,0xebb179)
           box(0,8.999,Z-.082*s,16.226,.157,.184,0x983e15)
           for(let j=-6;j<=6;j++){
             const x=j*1.238
             rod(x,Z,9.756,.343,.036,rail,8)
             rod(x,Z,9.817,.063,.064,0xbbc2bc,8)
             box(x,9.374,Z-s*.083,.107,.74,.152,0xd55d19)
             for(let h of [9.171,9.61])box(x,h,Z-s*.164,.041,.038,.035,0xa54419)
             if(abs(j)%3===2){
               box(x+.437,9.139,Z-.029*s,.43,.085,.064,0x643115)
               box(x+.437,9.202,Z-.045*s,.506,.043,.111,0xd6691a)
             }
           }
           for(let j of [-1,1]){
             box(7.548*j,9.331,Z-1.336*s,.176,.876,2.86,orange)
             ring(j*7.37,9.621,Z-1.858*s,j)
             box(j*7.052,9.147,Z-2.035*s,.428,.455,.695,rim)
             rod(j*7.052,Z-2.035*s,9.35,.141,.17,0x75716b,9)
           }
           for(let i=-7;i<=7;i++)box(i*.857,8.926,Z-2.257*s,.013,.015,4.207,0x5e686d)
           box(0,8.931,Z-.521*s,13.674,.016,.054,0xcbab62)
         }else{
           for(let j=-6;j<=6;j++)box(j*1.238,9.938,43.993*s,.079,.387,.082,rail)
           box(0,10.117,43.993*s,16.22,.071,.076,rail)
         }
         if(s<0)banner(6.36,9.89,-42.928,2.54)
         terrace(9.886*s,11.779,0,64.2,24,rail,.85)
       }
       // Offset bridge wings. The glazed belt overhangs each stair tower.
       box(0,10.794,s*33,9.33,3.75,9.65,paint)
       box(0,12.609,z,16.61,.452,9.043,paint)
       cabin(12.94,12.74,z,7.385,2.715,paint,1.44)
       box(0,15.534,z,13.834,.342,8.4,paint)
       box(0,15.838,z-s*1.47,4.536,.355,3.81,rail)
       mast(s*33.79,15.96,5.897,3.71)
       box(0,12.51,s*19,10.732,1.75,13.95,orange,0x9a9997)
       if(fine){
         for(let i=-5;i<=5;i++)box(i*1.058,14.166,z+3.731*s,.12,1.865,.106,paint)
         for(let j of [-1,1])rod(4.028*j,z-2.411*s,15.644,1.04,.539,rail,9)
       }
       for(const t of sides){
         const x=t*4.821,v=s*5.61
         box(x,13.354,v,2.454,3.936,3.83,orange)
         box(x,15.58,v,2.41,3.61,3.71,0x26353b)
         if(fine){
           for(let j of [-1,1])rod(x,v+.811*j,17.288,.43,.643,rim)
           for(let j=0;j<4;j++)box(x+1.237*t,14.977+j*.351,v,.068,.207,2.944,rim)
           for(let j=0;j<7;j++){
             const q=s*(11.121+j*2.801)
             box(t*7.721,12.336,q,1.43,.913,2.327,rail,paint)
             box(t*7.721,12.792,q,1.45,.125,.136,0x475365)
           }
         }
       }
     }
     box(0,12.691,0,7.934,2.18,20.605,orange,0x92918f)
     box(0,14.083,0,5.397,.763,18.774,paint,rail)
   }else if(model==='cat'){
     // 26 m aluminium commuter catamaran. Near deck, passenger camera
     // and shore views use the same hull, offsets and handrail datums.
     const ivory=0xebece8,alloy=0x9ca7a9,satin=0xc0c9c7,edge=0x354550,iron=0x34393b,
       tyre=0x222729,gasket=0x16212b,sole=0x747e82,accent=0x3b9aba,carbon=0x223140
     // Taper each wave piercer into the forward rubbing block instead
     // of exposing a pair of light triangular caps through a solid bow.
     const form=[[-1,.812],[-.906,.96],[-.759,.996],[.438,1],[.713,.878],[.899,.529],[1,.039]]
     for(const s of sides){
       shell(s*3.027,-.078,25.81,2.042,form,[[-1.029,.718,.936],
         [.151,.898,.982,0x263446],[.234,.914,.985,0x714635],
         [.93,1,1,blue],[1.238,.982,.999,blue,edge]])
     }
     const body=[[-1,.907],[-.964,.998],[.766,1],[.912,.921],[1,.633]]
     shell(0,-.32,24.062,8.008,body,[[.849,.98,.996],[1.52,1,1,blue],
       [1.642,1,1,ivory,sole]])
     // The center bow kneels against thick black rubber fenders.
     box(0,1.118,11.744,5.305,.943,.531,edge,sole)
     box(0,1.014,12.157,5.767,1.164,.587,tyre,iron)
     box(0,1.671,11.579,5.214,.094,1.127,alloy)
     for(let s of sides){
       box(s*3.999,1.397,-1.321,.134,.27,20.256,tyre)
       box(s*4.034,1.632,-1.122,.123,.151,20.881,rim)
       if(fine){
         box(s*4.056,.949,-2.172,.033,.094,15.962,accent)
         box(s*4.079,1.346,-1.315,.038,.036,20.118,iron)
         box(s*3.014,1.337,11.699,.416,.421,1.359,tyre)
         pipe(s*3.009,12.26,s*3.964,8.662,1.471,.137,tyre,6)
       }
     }
     // Flat main saloon and upper passenger deck. The ceiling and
     // transom sit behind the glass rather than in its front surface.
     box(0,2.818,-.814,7.791,2.351,18.436,ivory)
     box(0,4.091,-.55,8.045,.267,18.882,ivory,0x838d8d)
     box(0,2.155,-12.061,7.414,1.069,.217,ivory)
     // Sloping segmented windscreens on a six-sided wheelhouse. A
     // matched second ring gives the conning station a projecting brow.
     function frame(y,l){
       const z=8.257+.474*l
       return [[2.601,y,2.923],[2.601,y,z-.579],[2.056,y,z],
         [-2.056,y,z],[-2.601,y,z-.579],[-2.601,y,2.923]]
     }
     const wall=(y)=>frame(y,(y-4.218)/2.467)
     skin(wall(4.217),wall(4.816),ivory)
     skin(wall(4.816),wall(6.403),gasket)
     skin(wall(6.403),wall(6.686),ivory,alloy)
     const cap=(y,d)=>[[2.795,y,2.722],[2.817,y,8.383+d],[2.21,y,8.989+d],
       [-2.21,y,8.989+d],[-2.817,y,8.383+d],[-2.795,y,2.722]]
     skin(cap(6.581,0),cap(6.678,.071),edge)
     skin(cap(6.678,.071),cap(6.822,.108),paint,alloy)
     if(!fine){
       skin(wall(4.865).map(([x,y,z])=>[x*1.007,y,z+.023]),
            wall(6.331).map(([x,y,z])=>[x*1.007,y,z+.023]),glass)
       box(0,3.019,8.452,6.967,1.524,.064,glass)
     }
     mast(3.728,6.812,2.448,2.524)
     box(0,4.953,1.919,3.815,1.456,2.029,paint,alloy)
     if(aboard){
       // Life-jacket locker and forced-air vents under the aft
       // wheelhouse sill, backed onto the catamaran's service chase.
       box(0,4.321,.892,3.817,.153,.038,edge)
       box(0,5.628,.887,3.82,.085,.068,alloy)
       box(0,5.139,.883,2.543,.901,.058,iron)
       for(const s of sides){
         box(.626*s,5.141,.861,1.226,.853,.038,ivory)
         box(.587*s,4.811,.839,.171,.073,.026,alloy)
         box(.587*s,4.816,.83,.089,.031,.029,iron)
         for(const y of [4.861,5.392])box(1.214*s,y,.844,.056,.105,.033,alloy)
         box(1.579*s,5.035,.892,.446,.917,.043,alloy)
         box(1.579*s,5.035,.865,.391,.869,.022,iron)
         for(let i=0;i<9;i++)box(1.579*s,4.669+.091*i,.847,.395,.028,.036,ivory)
       }
       sternMark(.829,5.078,1.633,.286,14)
     }
     if(fine){
       sternMark(-12.186,1.908,5.648,.686,3)
       banner(2.813,2.668,-11.939,1.091)
       for(let i=-5;i<=5;i++)box(.72*i,2.819,-12.06,.038,.296,.049,rail)
       for(let i=0;i<2;i++)box(0,2.812+i*.151,-12.064,7.408,.035,.052,rail)
       for(let i=0;i<13;i++)box(0,1.624+i*.206,-11.761+.155*i,1.197,.104,.217,rail,0x8b9091)
     }
     // A tube between arbitrary points for windshield wipers, grab rails
     // and sloped tension stays. Only the close tier needs the end caps.
     function tube(a,b,r,col,n=5){
       const [x,y,z]=a,X=b[0]-x,Y=b[1]-y,Z=b[2]-z
       const h=hypot(X,Y,Z),s=hypot(X,Z)
       if(h<.001)return
       if(s<1e-5){rod(x,z,min(y,b[1]),abs(Y),r,col,n);return}
       const ux=Z/s,uz=-X/s,vx=-uz*Y/h,vy=-s/h,vz=ux*Y/h
       const point=(q,i)=>[
         q[0]+r*(ux*cos(i)+vx*sin(i)),q[1]+r*vy*sin(i),q[2]+r*(uz*cos(i)+vz*sin(i))]
       for(let j=0;j<n;j++){
         const d=j*PI*2/n,e=(j+1)*PI*2/n
         face(col,point(a,d),point(b,d),point(b,e),point(a,e))
       }
     }
     function bowMark(z,y,w,h,slot){
       const j=P.length/3
       face(0xffffff,[-w*.5,y,z],[w*.5,y,z],[w*.5,y+h,z],[-w*.5,y+h,z])
       labels.push([j,slot])
     }
     // Bonded, individually set glazing. The black reveal, annular seal
     // and pane sit at different depths, never on the same polygon.
     function glazing(i,lo,hi,tint){
       const A=wall(4.881),B=wall(6.341)
       const a=A[i],b=A[(i+1)%6],c=B[i],d=B[(i+1)%6]
       const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)
       const point=(u,v,h=0)=>{
         const t=lo+(hi-lo)*u
         return [a[0]+dx*t+dz/len*h,a[1]+(c[1]-a[1])*v,
           a[2]+dz*t+((c[2]-a[2])*(1-t)+(d[2]-b[2])*t)*v-dx/len*h]
       }
       if(aboard){
         const corners=[[.015,0],[.985,0],[1,.022],[1,.979],[.985,1],[.015,1],[0,.979],[0,.022]]
         const ring=(scale,h)=>corners.map(([u,v])=>point(.5+(u-.5)*scale,.5+(v-.5)*scale,h))
         const edge0=ring(1,.039),edge1=ring(.948,.026)
         skin(edge0,edge1,iron,tint)
       }else face(tint,point(0,0,.03),point(0,1,.03),point(1,1,.03),point(1,0,.03))
       if(i===2&&aboard){
         const base=point(.344,1.064,.097),tip=point(.697,.38,.093)
         tube(base,tip,.016,rim);tube(point(.393,1.064,.097),point(.78,.37,.093),.011,iron)
         tube(point(.091,.265,.092),point(.941,.42,.092),.016,tyre)
         box(base[0],base[1],base[2],.104,.083,.121,iron)
       }
     }

     if(fine){
       for(const [i,n] of [[0,4],[1,1],[2,5],[3,1],[4,4],[5,5]])for(let j=0;j<n;j++)
         glazing(i,(j+.032)/n,(j+.968)/n,[0x253d4a,0x23333b,glass,0x293744][(i+j)%4])
       // Saloon front. A central weather door is set between canted,
       // rubber mounted panes and narrow steel safety stanchions.
       box(0,3.097,8.465,7.154,1.297,.092,gasket)
       for(const s of sides){
         for(let j=0;j<3;j++){
           const x=s*(1.045+j*1.013)
           box(x,3.116,8.542,.943,1.147,.032,[0x334855,glass,0x23333b][j])
           if(aboard)box(x,2.552,8.582,.93,.034,.087,alloy)
         }
         box(s*3.794,2.863,8.582,.159,2.256,.143,ivory)
       }
       box(0,2.765,8.632,.941,2.233,.131,ivory)
       box(0,3.146,8.714,.781,1.113,.049,rim)
       box(0,3.151,8.746,.693,1.026,.032,glass)
       box(.311,2.381,8.756,.183,.059,.064,alloy)
       box(0,3.916,8.819,7.699,.075,.115,edge)
       box(0,4.495,8.384,2.383,.347,.081,ivory)
       bowMark(8.433,4.333,2.319,.327,8)
       box(0,6.498,8.803,4.266,.083,.087,edge)
       box(0,6.988,7.657,1.176,.271,.267,ivory)
       rod(0,7.658,7.09,.124,.283,alloy)
       for(const s of sides){
         rod(s*1.963,7.364,6.823,.39,.08,edge)
         rod(s*1.963,7.364,7.205,1.302,.021,iron,5)
       }
       if(aboard){
         // Searchlights, radar pedestals and mast stays stand proud
         // against the sky. The radar canopy is darker underneath.
         for(const s of sides){
           const x=s*1.222
           rod(x,8.272,6.821,.156,.124,iron)
           box(x,7.041,8.27,.301,.204,.215,paint)
           box(x,7.044,8.392,.241,.135,.045,0x819699)
           tube([.058*s,8.762,3.728],[1.438*s,6.84,3.41],.024,alloy)
           tube([.367*s,7.09,7.651],[1.196*s,7.121,7.655],.069,paint)
         }
         box(0,7.323,6.531,1.59,.107,.268,alloy)
         rod(0,6.535,6.817,.47,.142,ivory)
         // Wheelhouse access, lever and threshold. Leave the side
         // promenade clear for passengers standing by the rail.
         for(const s of sides){
           box(s*2.634,5.312,3.649,.084,2.133,1.079,ivory)
           box(s*2.688,5.709,3.657,.048,1.058,.778,gasket)
           box(s*2.72,5.708,3.659,.037,.966,.682,glass)
           pipe(s*2.892,3.283,s*2.892,3.542,5.075,.026,satin,6)
           tube([s*2.669,5.075,3.28],[s*2.892,5.075,3.28],.041,iron)
           box(s*2.711,4.294,3.634,.211,.087,1.027,alloy)
         }
       }
       // Forward gate and rubber fendering, with open seams that
       // interrupt the band of black along the waterline.
       for(let j=-4;j<=4;j++){
         const x=j*.644,y=1.011
         box(x,y,12.509,.588,1.216,.159,j%2?0x232729:0x2c3132)
         if(aboard)for(const dy of [-.358,.358])box(x,y+dy,12.596,.071,.094,.021,iron)
       }
       for(let s of sides){
         const x=s*3.696
         box(x,1.79,9.882,.32,.283,1.767,tyre)
         box(s*2.833,1.786,10.603,.514,.279,.893,alloy)
         for(const z of [10.36,10.883]){
           rod(s*2.815,z,1.915,.286,.091,iron)
           rod(s*2.815,z,2.158,.072,.143,tyre)
         }
         for(const h of [1.846,2.211,2.602]){
           pipe(x,8.559,x,10.423,h,.029,satin,5)
           pipe(x,10.423,s*1.493,11.206,h,.031,satin,5)
         }
         for(const z of [8.642,9.644,10.423])rod(x,z,1.637,.993,.039,alloy,5)
         rod(s*1.493,11.206,1.637,1.007,.051,alloy,6)
         if(aboard){
           const cord=0x97785a
           for(let j=0;j<3;j++){
             const h=1.946+j*.045
             pipe(s*2.918,10.276,s*2.918,10.974,h,.023,cord,5)
             pipe(s*2.727,10.28,s*2.727,10.978,h,.023,cord,5)
             pipe(s*2.917,10.974,s*2.728,10.978,h,.023,cord,5)
           }
           tube([s*2.896,2.04,10.252],[s*3.691,1.936,9.679],.033,cord)
           tube([s*2.863,2.062,10.872],[s*1.592,1.811,11.22],.023,cord)
           rod(s*1.494,11.206,1.64,.149,.141,iron,8)
           box(s*1.482,2.239,11.231,.103,.084,.181,iron)
         }
       }
       // Two-part sliding rail with a blue service board.
       pipe(-1.486,11.21,1.486,11.21,2.649,.042,alloy)
       pipe(-1.46,11.21,1.46,11.21,1.803,.038,alloy)
       for(let i=-4;i<=4;i++)rod(i*.319,11.216,1.82,.821,.019,satin,5)
       box(0,2.24,11.294,1.841,.417,.07,0x1c3851)
       bowMark(11.341,2.063,1.79,.354,9)
     }
     for(let s of sides){
       const x=s*3.929
       box(x,4.385,-.548,.161,.512,18.826,ivory)
       box(3.772*s,2.111,-11.175,.169,1.15,2.041,ivory)
       box(3.841*s,2.008,9.694,.161,.947,2.29,ivory)
       const A=[[-8.106,3.225],[-7.197,3.912],[1.258,3.912],[6.621,3.231],[6.621,2.14],[-7.239,2.075]]
       for(let j=1;j<A.length-1;j++)face(0x172b33,...[A[0],A[j],A[j+1]].map(([u,v])=>[x,v,u]))
       if(!fine)continue
       for(let j=0;j<10;j++){
         const u=-7.186+j*1.368,v=u+1.292,h=z=>3.803-.129*max(0,z-1.134)
         const t=x+.023*s
         face([0x395463,0x495d69,0x375064,0x37444e][j%4],[t,2.206,u],[t,h(u),u],[t,h(v),v],[t,2.206,v])
       }
       panel(s,3.965,3.112,-9.038,1.655,2.09,2)
       strip(s*.584,2.632,-11.84,5.211,-9.856,.074,rail)
       strip(s*.584,1.681,-11.84,4.211,-9.856,.091,rail)
       for(let i=0;i<4;i++)box(.584*s,2.177+i*.816,-11.84+i*.627,.048,.974,.049,rail)
       box(2.254*s,2.749,-10.13,1.547,2.134,.113,0x626d78)
       box(2.254*s,3.103,-10.215,1.276,1.085,.096,glass)
       terrace(s*3.78,1.64,-11.041,2.018,3)
       if(!aboard)terrace(s*3.863,4.27,-.525,18.77,11)
       else promenadeRail(s)
       for(let i=0;i<8;i++){
         const {x,y,seat}=catDeck,z=catDeck.z(i)
         if(!aboard){
           box(x*s,y+seat/2,z,1.865,seat,.452,0x34465d)
           box(x*s,y+seat+.174,z-.225,1.883,.487,.117,0x38556b)
           if((i+s)%4&&i!==3)guest(s*(2.72+.507*sin(i)),4.223,z+.539,i+2+s)
         }else bench(s*x,y,z,seat)
       }
       for(let i=0;i<3;i++)rod(1.486*s,3.8+i*1.08,6.816,.381,.34,rail)
       box(s*3.42,4.45,-9.711,.777,.78,.326,signal)
       box(2.37*s,4.761,-9.913,3.119,1.152,.195,paint)
     }

     function bench(x,y,z,h){
       // Extruded seat pan, three individually upholstered backrests and
       // two feet. The cushion top agrees with catDeck.seat, including
       // both reserved camera positions and every animated seat.
       box(x,y+h-.119,z,1.862,.082,.422,iron)
       for(const s of sides){
         box(x+s*.618,y+.187,z,.065,.31,.164,alloy)
         box(x+s*.618,y+.021,z,.141,.042,.329,iron)
         box(x+s*.618,y+.566,z-.229,.052,.556,.054,alloy)
       }
       for(let j=-1;j<=1;j++){
         const a=x+j*.62
         box(a,y+h-.046,z,.599,.092,.449,0x365167,0x405f76)
         box(a,y+h+.187,z-.203,.595,.436,.096,0x3a586e)
         box(a,y+h+.402,z-.206,.496,.063,.092,0x516c7d)
       }
     }
     function promenadeRail(s){
       const x=s*3.884,z0=-9.838,z1=8.768
       // Anodised cap rail on separate cast feet. A stainless rail has
       // a narrow, cool specular lobe even when broad paint is in shade.
       box(s*3.834,4.531,-.539,.034,.185,18.75,0xc8cfcd)
       box(s*3.911,4.631,-.539,.192,.048,18.768,alloy)
       box(s*3.837,4.276,-.539,.047,.112,18.713,iron)
       pipe(x,z0,x,z1,5.256,.044,satin,12)
       pipe(x,z0,x,z1,4.901,.022,alloy,6)
       for(const h of [4.737,5.063])pipe(x,z0,x,z1,h,.0088,edge,4)
       for(let i=0;i<=14;i++){
         const z=z0+(z1-z0)*i/14
         rod(x,z,4.612,.635,.026,alloy,7)
         rod(x,z,4.647,.07,.041,iron,7)
         box(x,4.657,z,.114,.022,.168,satin)
         rod(x,z,5.183,.06,.037,satin,6)
         box(x-s*.035,4.736,z,.019,.047,.047,0x627078)
         if(i>0&&i<14&&i%4===2){
           pipe(x,z-.058,x,z+.059,5.256,.048,iron,9)
           pipe(x,z-.061,x,z-.038,5.256,.049,satin,8)
         }
       }
       for(let j=0;j<6;j++){
         const z=-9.162+j*3.296
         box(s*3.818,4.444,z,.036,.34,.063,alloy)
         for(const h of [4.576,4.329])box(s*3.795,h,z,.021,.026,.028,iron)
       }
       pipe(x,z1,s*.044,z1,5.256,.044,satin,9)
       for(let j=0;j<6;j++){
         const z=.221+j*.578
         rod(s*z,z1,4.235,1.017,.029,alloy,6)
       }
       for(const h of [4.569,4.801,5.017])pipe(x,z1,s*.044,z1,h,.013,alloy,5)
       // Four rigid life raft canisters forward of the side promenade.
       const rope=t=>[s*(2.633+1.25*t),5.014-.093*sin(PI*t),4.707]
       for(let j=0;j<9;j++)tube(rope(j/9),rope((j+1)/9),.017,j%2?iron:0xe4b145,5)
       box(2.63*s,5.008,4.707,.067,.081,.122,satin)
       for(let j=0;j<2;j++){
         const z=6.546+j*1.436
         box(3.217*s,4.51,z,.708,.397,1.337,ivory)
         box(3.217*s,4.733,z,.641,.083,1.291,paint)
         for(const h of [-.41,.41])box(3.217*s,4.583,z+h,.72,.409,.062,alloy)
       }
       ring(s*3.687,4.873,-6.226,-s)
       panel(-s,-3.787,4.479,1.377,1.462,.197,9)
       box(s*3.809,4.479,1.377,.025,.221,1.478,0x1c3851)
     }
   }else{
     const tall=model==='yacht',sail=model==='sail',cruise=model==='cruiser'
     const L=tall?25.5:sail?13:cruise?10.3:11.4,B=tall?6.56:3.64,h=tall?1.82:.91
     shell(0,0,L,B,single,[[-.86,.79,.88],[h*.43,.93,.948,tall?0x263746:sail?blue:0x182b35],[h*.57,.982,.983,teal],[h,1,1,paint,deck]])
     box(0,h+.18,-L*.11,B*.83,.43,L*.542,paint)
     if(sail){
       rod(0,1.51,1.04,15.15,.074,rail)
       mastLights.push([0,16.24,1.51,0])
       box(0,2.54,-1.48,.11,.116,6.11,rail)
       // Cut the seam bands into the sail to avoid a coplanar overlay.
       const count=fine?8:3
       for(let s of sides){
         const color=s<0?0xf8f4e9:0xd3dad7
         const pt=(f,t)=>[.69*(1-f)*sin(PI*t),2.57+(s<0?12.846:11.51)*f+(s>0?-.94:.07)*t*(1-f),1.51+s*(.063+(s>0?.605:0)+(s<0?5.982:4.137)*t)*(1-f)]
         const cuts=fine?[0,.016,.236,.24,.513,.517,.754,.758,1]:[0,1]
         for(let j=0;j<count;j++){
           let a=j/count,b=(j+1)/count
           for(let i=1;i<cuts.length;i++){
             const low=cuts[i-1],high=cuts[i]
             face(!fine||!(i%2)?color:i===1?blue:0xbfc4c6,pt(low,a),pt(low,b),pt(high,b),high<1?pt(high,a):null)
           }
         }
       }
       if(fine){
         strip(.021,1.021,-5.817,16.117,1.51,.083,rail)
         strip(.021,1.069,6.027,16.117,1.51,.083,rail)
         box(0,1.429,-.486,1.894,.286,2.711,paint)
         box(0,1.629,-.49,1.751,.177,2.471,glass)
         guest(.584,1.042,-4.302,4)
       }
     }else{
       cabin(B*.734,h+.341,-L*.084,L*.456,tall?2.12:1.257,paint,1.84)
       box(0,h+(tall?2.48:1.638),-.107*L,B*.865,.15,.518*L,paint)
       if(tall){
         cabin(4.12,4.361,-.51,7.33,1.97,paint,1.55)
         box(0,6.43,-.76,5.54,.284,8.11,paint)
         mast(-1.57,6.45,3.54,2.92)
       }else if(!cruise)mast(-1.82,2.59,1.086,1.45)
     }
     if(fine){
       if(tall){
         rod(1.63,-1.31,6.55,.761,.59,paint);rod(-1.63,-1.31,6.55,.761,.59,paint)
         box(0,2.563,-9.57,3.95,.75,2.61,0xaf9873)
         box(0,2.005,-11.281,4.611,.461,1.602,0xb38865)
         box(0,4.292,-7.821,5.28,.128,2.641,paint)
         box(0,6.405,2.373,3.928,.397,1.741,0x32424b)
         box(0,2.123,6.535,3.048,.524,3.475,0xb48e6c,0xe6dfc7)
         for(let j=-2;j<=2;j++)box(j*.832,3.271,3.723,.068,1.713,.085,rail)
         for(let s of sides){
           box(2.31*s,3.019,-8.773,.107,1.837,.102,rail)
           box(2.377*s,4.022,-6.985,.098,.106,3.399,rail)
           strip(2.268*s,4.388,4.762,6.382,1.834,.193,paint)
           strip(2.657*s,2.256,5.052,4.257,2.527,.175,paint)
           for(let i=0;i<4;i++)box(3.238*s,1.52,-7.952+3.354*i,.214,.84,.326,0xe1e2dc)
         }
       }
       // Taper pulpit rails in plan to follow the rake of the bow.
       if(!sail)for(let s of sides){
         let prev=[s*B*.463,h+.612,L*.094]
         for(let j=1;j<=5;j++){
           const d=j/5,next=[s*B*(.463-.413*d*d),h+.612,L*(.094+.373*d)]
           const offset=p=>[p[0],p[1]+.058,p[2]]
           face(rail,prev,offset(prev),offset(next),next)
           box(next[0],h+.31,next[2],.051,.651,.061,rail)
           prev=next
         }
       }
       for(let s of sides){
         terrace(B*.462*s,h,-.16*L,.505*L,tall?9:5,rail,.638)
         for(let i=0;i<(tall?7:3);i++)box(B*.493*s,h*.763,-.29*L+1.52*i,.05,.167,.44,rim)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.userData.mastLights=mastLights
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('marineLight',new T.Uint8BufferAttribute(G,1))
   if(names){
     const uv=new Float32Array(2*P.length/3).fill(.195)
     for(const [i,id,a=0,b=1] of labels){
       const [x,y,w,h]=patches[id]
       const u=(x+w*a)/1024,v=(x+w*b)/1024,r=1-y/512,q=r-h/512
       uv.set([u,q,v,q,v,r,u,r],i*2)
     }
     g.setAttribute('uv',new T.BufferAttribute(uv,2))
   }
   g.setIndex(I);g.computeVertexNormals()
   return g
 }
 // A single sRGB sheet serves every near ferry. Small isolated colour
 // patches and custom strokes stay within the existing instanced draw.
 const patches=[[6,4,1012,70],[4,90,472,56],[487,84,128,152],[638,91,373,44],[8,159,135,78],[635,149,375,43],[636,202,374,34],[151,158,219,29],
   [151,197,164,27],[320,199,151,31],
   [5,261,502,66],[515,261,502,66],[5,334,282,59],[294,334,262,59],
   [563,334,310,59],[5,443,227,60],[251,443,280,60],[548,443,461,60],[890,335,124,93]]
 function paintSheet(T){
   const sheet=document.createElement('canvas')
   sheet.width=1024;sheet.height=512
   const ctx=sheet.getContext('2d')
   const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
   rect(0,0,1024,256,'#ffffff')
   rect(481,82,543,161,'#f9fafb')
   rect(0,0,1024,80,'#fb841d')
   rect(0,82,481,67,'#fb841d')
   function word(t,f,y,x,w,c='#1c2f44'){
     ctx.textAlign='center';ctx.fillStyle=c;ctx.font=f
     ctx.save();ctx.translate(x,y);ctx.scale(w/ctx.measureText(t).width,1)
     ctx.fillText(t,0,0);ctx.restore()
   }
   word('Harbor Service','bold italic 67px Georgia',57,511,982)
   word('HARBOR   •   01','bold 38px Arial',131,241,444)
   word('SHUTTLE','bold 21px Georgia',110,824,197)
   word('NEW YORK, NEW YORK','bold 17px Arial',131,824,224)
   word('BAY','bold 27px Arial',228,552,59)
   rect(500,105,102,69,'#195858');word('FERRY','bold 21px Arial',145,551,84,'#f9f9ed')
   for(let j=0;j<13;j+=2)rect(8,159+j*6,135,6,'#aa2934')
   rect(8,159,57,42,'#1d3760')
   for(let i=0;i<50;i++)rect(11+(i%10)*5.4,162+floor(i/10)*8,2,2,'white')
   rect(147,154,228,35,'#a63123')
   word('CREW ONLY','bold 26px Arial',181,260,191,'#f7efe6')
   word('RIVER FERRY','bold 23px Arial',219,233,143,'#143c5c')
   rect(319,198,153,33,'#1c3851')
   word('KEEP  CLEAR','bold 17px Arial',220,396,118,'#f4f4e8')
   word('Island cruise','bold 38px Arial',184,823,353,'#115786')
   word('LIBERTY    •    ELLIS ISLAND','bold 29px Arial',230,823,344,'#203448')

   // End boards, deck identifiers and equipment labels are hand drawn
   // for this hull. Keep a clean white texel around unmarked geometry.
   const board=(x,y,w,h,color,ink,type,what,pt)=>{
     rect(x,y,w,h,color)
     rect(x+3,y+3,w-6,2,ink);rect(x+3,y+h-5,w-6,2,ink)
     rect(x+3,y+4,2,h-8,ink);rect(x+w-5,y+4,2,h-8,ink)
     word(what,type+' '+pt+'px Arial',y+.5*h+.352*pt,x+w*.5,w-29,ink)
   }
   const navy='#18364e',warm='#f3f0df'
   rect(0,256,1024,256,'#ffffff')
   for(const i of [0,1])board(5+510*i,261,502,66,navy,warm,'bold',i?'MANHATTAN END':'STATEN ISLAND END',40)
   board(5,334,282,59,'#b73e28',warm,'bold','KEEP CLOSED',28)
   board(294,334,262,59,navy,warm,'bold','BRIDGE DECK',29)
   board(563,334,310,59,'#d45121',warm,'bold','LIFE JACKETS',33)
   board(5,443,227,60,'#ad3424',warm,'bold','NO SMOKING',24)
   board(251,443,280,60,'#efe9db',navy,'bold','CREW ACCESS',29)
   board(548,443,461,60,'#f9a329',navy,'bold','HARBOR   •   01',31)
   rect(890,335,124,93,warm)
   rect(892,337,120,16,navy)
   word('NEW YORK HARBOR','bold 10px Arial',349,952,106,warm)
   rect(893,357,118,65,'#89bcc5')
   for(let i=0;i<16;i++){
     rect(893,357+i*4,10+i*2.13,4,'#d8d3ba')
     rect(962+.92*i,357+i*4,49-.92*i,4,'#d8d3ba')
     rect(963-i*1.902,357+i*4,2,3,'#df5e32')
   }
   rect(959,357,7,6,navy);rect(932,415,7,7,navy)
   const map=new T.CanvasTexture(sheet)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   map.name='Harbor · painted names and signal flags'
   return map
 }
 // One dynamic ribbon batch for all the bow waves, prop wash and contacts.
 // The stern trail follows the actual route through bends, not a rigid quad.
 function foam(k,count){
   const {T}=k,n=k.eco?17:30,g=new T.BufferGeometry(),idx=[]
   const P=new T.BufferAttribute(new Float32Array(count*(n+5)*6),3).setUsage(T.DynamicDrawUsage)
   const Q=new T.BufferAttribute(new Float32Array(count*(n+5)*8),4).setUsage(T.DynamicDrawUsage)
   const F=new T.BufferAttribute(new Float32Array(count*(n+5)*8),4).setUsage(T.DynamicDrawUsage)
   for(let i=0;i<count*(n+5)-1;i++){const j=2*i;idx.push(j,j+1,j+2,j+2,j+1,j+3)}
   g.setAttribute('position',P);g.setAttribute('wake',Q);g.setAttribute('phase',F)
   const indices=new T.BufferAttribute(new Uint16Array(idx),1).setUsage(T.DynamicDrawUsage)
   g.setIndex(indices);g.setDrawRange(0,0)
   const time={value:0},surface={value:null}
   const shader=new T.ShaderMaterial({
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:time,surface,
       harborSky:k.daylight?.uniforms.nySkyLight||{value:new T.Color(1,1,1)},
       harborNight:k.daylight?.uniforms.nyNight||{value:0}},transparent:true,depthWrite:false,
     fog:true,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      #include <fog_pars_vertex>
      attribute vec4 wake;
      attribute vec4 phase;
      uniform float clock;
      varying vec4 vWake;
      varying vec4 vPhase;
      varying vec4 vRipple;
      void main(){
       vWake=wake;vPhase=phase;
       vec2 p=position.xz;
       vRipple.xy=(vec2(dot(p,vec2(.573,-.81955)),dot(p,vec2(.81955,.573)))-vec2(2.13*clock,0.))/36.71;
       vRipple.zw=(vec2(dot(p,vec2(.9537,-.30075)),dot(p,vec2(.30075,.9537)))-vec2(1.21*clock,0.))/11.63;
       vec4 mvPosition=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*mvPosition;
       #include <logdepthbuf_vertex>
       #include <fog_vertex>
      }
     `,
     fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      #include <fog_pars_fragment>
      uniform float clock;
      uniform sampler2D surface;
      uniform vec3 harborSky;
      uniform float harborNight;
      varying vec4 vWake;
      varying vec4 vPhase;
      varying vec4 vRipple;
      float hash21(vec2 p){
       vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
       v+=dot(v,v.yzx+33.33);
       return fract((v.x+v.y)*v.z);
      }
      float field(vec2 p){
       vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
       return mix(mix(hash21(a),hash21(a+vec2(1,0)),b.x),mix(hash21(a+vec2(0,1)),hash21(a+1.),b.x),b.y);
      }
      void main(){
       #include <logdepthbuf_fragment>
       float x=vWake.x,z=vWake.y,L=vWake.z,B=abs(vWake.w);
       float edge=abs(x),drive=vPhase.x,life=vPhase.y;
       // In boat coordinates, trace the rippled reflected ray against
       // the side and end of a hull proxy. It follows the current
       // heading each frame without invalidating the bank probe.
       if(vWake.w<0.){
         vec2 r=vPhase.xy-vec2(x,z);
         float h=max(.01,cameraPosition.y+.42);
         vec2 size=vec2(B,L)*.49;
         vec2 ray=-r/max(1.,length(r));
         vec2 d=mix(vec2(-1.),vec2(1.),step(vec2(0.),ray))*max(abs(ray),vec2(.00001));
         vec2 plane=vec2(x,z);
         vec2 reach=(-size*sign(d)-plane)/d;
         float hit=max(reach.x,reach.y);
         vec2 face=plane+ray*hit;
         float bend=(abs(face.y)/L-.32)*B*1.43;
         float end=max(abs(face.x)-size.x+max(0.,bend),abs(face.y)-size.y);
         float range=length(r);
         float rise=h/max(range,.001),f=clamp(1.-rise,0.,1.);
         float amt=smoothstep(.31,.924,f);
         if(hit<-.3||end>1.83*B||amt<.004)discard;
         float big=step(60.,L);
         vec2 noise=texture2D(surface,vRipple.xy).rg-.5;
         vec2 fine=texture2D(surface,vRipple.zw).rg-.5;
         vec2 chop=.71*noise+.49*fine;
         float up=max(.008,rise+chop.x*(.96+.54*rise));
         float y=up*hit/B;
         float width=.046+min(1.,hit/B)*.285;
         float alpha=(1.-smoothstep(.37,.87,y))*(1.-smoothstep(.0,width,end/B+chop.y*.38));
         alpha*=1.-smoothstep(1.11,3.81,hit/B);
         alpha*=amt*(.32+.34*f)*vPhase.w;
         if(alpha<.002)discard;
         float window=.5-.5*cos((y*4.72+.167)*6.283);
         vec3 paint=mix(vec3(.338,.395,.41),vec3(.61,.149,.018),big);
         vec3 tint=mix(vec3(.018,.037,.051),paint,smoothstep(.081,.154,y)*(.314+.643*window));
         float cabin=smoothstep(.17,.27,y)*(1.-smoothstep(.52,.69,y));
         tint=tint*harborSky+vec3(.561,.32,.127)*(cabin*window*window*harborNight);
         gl_FragColor=vec4(tint,alpha);
       }else{
       float longitudinal=abs(z-.5*L)/L;
       float hull=(1.-smoothstep(.39,.91,edge/B+longitudinal*longitudinal*.82))
                  *(1.-smoothstep(.4,.64,longitudinal));
       float scale=max(.55,B*.114);
       float wake=max(0.,z-.939*L);
       // Noise drifts aft with speed over ground. Fade the finest bands
       // before minification, keeping the net mean foam opacity.
       vec2 p=vec2(x,z-vPhase.z)/scale;
       float span=max(fwidth(p.x),fwidth(p.y));
       float m=mix(field(p*vec2(.53,.37)),.5,smoothstep(.49,2.4,span));
       float fine=mix(field(p*vec2(2.65,2.23)+clock*.31),.5,smoothstep(.15,.62,span));
       float fleck=mix(field(p*vec2(10.23,8.46)-clock*.44),.52,smoothstep(.034,.17,span));
       float cell=field(p*vec2(.282,.174)+.37*m);
       float a=.41*m+.26*fine+.16*fleck+.17*cell;
       float start=smoothstep(-.044*L,.044*L,z);
       float crest=edge-.383*B-max(z,0.)*.203;
       float wc=B*.10+z*.031;
       float ridge=1.-smoothstep(wc*.05,wc*1.45,abs(crest+(m+cell-1.)*wc*1.24));
       float wave=(crest+1.67*scale*m)/(B*.119+.785)+clock*.15+.82*cell;
       float band=mix(.5+.5*cos(6.283*wave),.5,smoothstep(.31,.81,fwidth(wave)));
       float jets=step(7.5,B)*step(B,11.);
       float prop=mix(.357,.21,step(10.,B));
       float jet=abs(edge-jets*prop*B+(m+cell-1.)*(.117*B+.042*wake));
       float wash=(1.-smoothstep(.031,.51,jet/(mix(.911,.439,jets)*B+.171*wake)))
                 *smoothstep(.893*L,1.047*L,z);
       float turbulence=1.-smoothstep(.047,.76,edge/(B+.165*wake));
       float froth=.142+.942*smoothstep(.324,.661,a);
       float bow=(1.-smoothstep(.004,.097,abs((edge-.386*B)/B-max(z,0.)*.032)))
                *(1.-smoothstep(.006,.189,z/L));
       float shoulder=1.-smoothstep(.008,.212,abs(edge/B-.479-(a-.5)*.15));
       shoulder*=1.-smoothstep(.89,1.087,z/L);
       float contact=bow*.92+shoulder*.64;
       float spray=(ridge*(.185+.56*band)+wash*(.96+.211*band)+contact)*froth;
       float foam=clamp(spray+.338*turbulence*smoothstep(.959*L,1.126*L,z),0.,1.);
       float alpha=foam*drive*life*start;
       alpha*=1.-smoothstep(.79,.939,(edge-.25*max(z,0.)*drive)/B);
       float dark=.713*hull*(1.-alpha);
       if(alpha+dark<.008)discard;
       vec3 aerated=mix(vec3(.166,.367,.331),vec3(.949,.981,.941),smoothstep(.04,.878,spray));
       vec3 c=mix(vec3(.009,.022,.024),aerated,clamp(alpha/(alpha+dark),0.,1.));
       // Foam reflects the ambient sky. Keep a short warm patch under
       // the passenger windows and cool the wake as it drifts astern.
       c*=harborSky*(1.-.632*harborNight);
       c+=vec3(.068,.037,.019)*harborNight*contact*froth;
       gl_FragColor=vec4(c,clamp(alpha+dark,0.,.964));
       }
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
      }
     `
   })
   shader.forceSinglePass=true
   const mesh=new T.Mesh(g,shader)
   mesh.name='Harbor · foam and waterline shade';mesh.frustumCulled=false
   k.scene.add(mesh)
   let vertex=0,index=0
   const q={}
   function begin(t){vertex=index=0;time.value=t;surface.value=k.world?.water?.rippleTexture||null}
   function add(o,r,L,B,dist){
     const drive=clamp(o.v/(r?.speed||1))*(r?.model==='sail'?.34:1)
     const length=drive>.04?min(max(0,o.trail-L*.69),max(52,min(236,L*5.7)))*smooth(drive*2.4):0
     const steps=length>1?(dist>1190?7:n):0
     const heading=o.yaw+(r?.model==='si'&&o.dir<0?PI:0),dx=sin(heading),dz=cos(heading)
     const eye=k.eye||k.camera.position,dxCam=eye.x-o.x,dzCam=eye.z-o.z
     let u=dxCam*dz-dzCam*dx,v=-dxCam*dx-dzCam*dz
     const reflected=k.eco&&L>21?smooth(((k.daylight?.night||0)-.12)/.62)*(1-smooth((dist-172)/117)):k.eco?0:1
     if(surface.value&&reflected>.002&&dist<(L>21?504:132)&&eye.y<dist*.58){
       const span=B*3.86,fade=reflected*(1-(L>21?smooth((dist-285)/219):smooth((dist-78)/54)))*(1-smooth((eye.y/(dist+.01)-.394)/.186))
       const left=-.82*B+min(0,u*.855,-span*.17),right=.82*B+max(0,u*.855,span*.17)
       const tail=-.565*L+min(0,v*.855,-span*.12),bow=.565*L+max(0,v*.855,span*.12)
       const q=vertex
       for(let z of [max(-.565*L-span,tail),min(.565*L+span,bow)])for(let x of [max(-.82*B-span,left),min(.82*B+span,right)]){
         P.setXYZ(vertex,o.x+dz*x-dx*z,sea+.019,o.z-dx*x-dz*z)
         Q.setXYZW(vertex,x,z,L,-B)
         F.setXYZW(vertex,u,v,0,fade)
         vertex++
       }
       indices.array[index++]=q;indices.array[index++]=q+1;indices.array[index++]=q+2
       indices.array[index++]=q+2;indices.array[index++]=q+1;indices.array[index++]=q+3
     }
     for(let j=0;j<=steps+2;j++){
       let t=j<2?0:(j-2)/(steps||1),behind=t*length
       const z=j===0?-L*.19:j===1?L*.41:L*1.19+behind
       let x=o.x+dx*(L*.5-z),y=o.z+dz*(L*.5-z),a=dx,b=dz
       if(j>2){
         const d=min(o.trail,z-L*.5)
         point(r,o.leg,o.s-o.dir*d,o.dir,q)
         const f=smooth(behind/max(L*.9,24))
         x+=(q.x-x)*f;y+=(q.z-y)*f
         a+=(o.dir*sin(q.yaw)-dx)*f;b+=(o.dir*cos(q.yaw)-dz)*f
       }
       const width=.96*B+max(0,z)*.25*drive
       for(let side of [-1,1]){
         P.setXYZ(vertex,x+side*b*width,sea+.027,y-side*a*width)
         Q.setXYZW(vertex,side*width,z,L,B)
         F.setXYZW(vertex,drive,1-smooth(t),o.trail||0,0)
         vertex++
       }
       if(j){
         const a=vertex-4
         indices.array[index++]=a;indices.array[index++]=a+1;indices.array[index++]=a+2
         indices.array[index++]=a+2;indices.array[index++]=a+1;indices.array[index++]=a+3
       }
     }
   }
   function end(){
     mesh.visible=index>0;g.setDrawRange(0,index)
     if(index)for(const a of [P,Q,F,indices])a.needsUpdate=true
   }
   return {begin,add,end,dispose(){mesh.removeFromParent();g.dispose();shader.dispose()}}
 }
 // Floating pontoons share a bearing with the Chelsea finger piers. The
 // survey mask contains fixed piers but leaves the water between them open.
 function marina(T,layer,mat){
   const g=new T.BoxGeometry(),white=new Float32Array(g.attributes.position.count*3)
   g.setAttribute('marineLight',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count),1))
   g.setAttribute('color',new T.BufferAttribute(white.fill(1),3))
   const mesh=new T.InstancedMesh(g,mat,320),color=new T.Color()
   const q=new T.Quaternion(),scale=new T.Vector3(),M=new T.Matrix4()
   const axis=new T.Vector3(0,0,1),center=new T.Vector3(),direction=new T.Vector3()
   let count=0
   function beam(a,b,w,h,c){
     center.addVectors(a,b).multiplyScalar(.5)
     direction.subVectors(b,a);scale.set(w,h,direction.length())
     q.setFromUnitVectors(axis,direction.normalize())
     M.compose(center,q,scale)
     mesh.setMatrixAt(count,M);mesh.setColorAt(count++,color.setHex(c))
   }
   for(let [first,last,side,access] of [[0,6,3.56,15],[13,16,-5.91,-12.9],[17,19,-5.79,-15.8],[20,22,-5.98,-13.5]]){
     const [u,v]=moorings[first],[x,z]=ll([u,v]),[a,b]=ll([u+100,v-9])
     const yaw=atan2(a-x,b-z)
     const at=(s,y,d)=>new T.Vector3(x+cos(yaw)*s+sin(yaw)*d,y,z-sin(yaw)*s+cos(yaw)*d)
     const local=m=>{const [a,b]=ll(m);return CityGeo.rotate(a-x,b-z,-yaw)}
     const pad=first?14:8,len=local(moorings[last])[1]+pad
     const item=(s,y,d,t,Y,D,w,h,c)=>beam(at(s,y,d),at(t,Y,D),w,h,c)
     item(side,.02,-pad,side,.02,len,2.19,.53,0x626665)
     item(side,.303,-pad,side,.303,len,2.13,.07,0xb7a48e)
     item(side,.208,first?0:23,access,-.03,first?0:23,1.84,.183,0xa09d8f)
     for(let s of [-1,1]){
       item(side+s*1.07,.171,-pad,side+s*1.07,.171,len,.123,.197,0x25272a)
       for(let d=-pad+1;d<len;d+=15.3){
         const t=side+s*.922
         item(t,-.6,d,t,1.266,d,.297,.297,0x343738)
         item(t,1.266,d,t,1.403,d,.316,.316,0xdad9cf)
       }
     }
     for(let i=first;i<=last;i++){
       const [s,d]=local(moorings[i]),h=first?1.25:.463,off=first?7.74:3.52
       for(let u of [-1,1]){
         const t=side+(first?1:-1)
         item(t,.377,d+u*off,s+(first?-2.74:1.46),h,d+u*.746*off,.041,.041,0x383735)
         item(t,.369,d+u*off-.27,t,.369,d+u*off+.27,.081,.117,0x383735)
       }
     }
   }
   for(let i=7;i<=12;i++){
     const [u,v]=moorings[i],[x,z]=ll([u,v]),[X,Z]=ll([u+100,v-9]),yaw=atan2(X-x,Z-z)
     const pt=(a,y,d)=>new T.Vector3(x+cos(yaw)*a+sin(yaw)*d,y,z-sin(yaw)*a+cos(yaw)*d)
     beam(pt(-6.41,.02,3.4),pt(8.23,.02,3.4),1.71,.452,0x8e8174)
     beam(pt(-6.41,.26,3.4),pt(8.23,.26,3.4),1.66,.075,0xb6ad9d)
     beam(pt(-5.8,-.6,3.4),pt(-5.8,1.24,3.4),.25,.25,0x272622)
   }
   mesh.name='Chelsea · pontoons and dock lines'
   mesh.count=count;mesh.receiveShadow=true
   layer.add(mesh)
   return mesh
 }
 // The individual coloured fittings become subpixel features offshore.
 // A single night-only draw follows the existing heave and roll matrices.
 function navigationLights(k,layer,capacity){
   if(!k.daylight)return null
   const {T}=k,g=new T.BufferGeometry(),site=new T.Vector3()
   const positions=new T.BufferAttribute(new Float32Array(capacity*6*3),3)
   const colors=new T.BufferAttribute(new Float32Array(capacity*6*3),3)
   positions.setUsage(T.DynamicDrawUsage);colors.setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',positions);g.setAttribute('lampRGB',colors)
   const mist={value:0}
   const m=new T.ShaderMaterial({
     name:'Harbor · running lights',transparent:true,depthWrite:false,
     blending:T.CustomBlending,blendEquation:T.AddEquation,
     blendSrc:T.OneFactor,blendDst:T.OneFactor,
     blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
     uniforms:{mist,night:k.daylight.uniforms.nyNight},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       uniform float night,mist;
       attribute vec3 lampRGB;
       varying vec3 tint;
       void main(){
         vec4 view=viewMatrix*vec4(position,1.);
         float d=max(.01,-view.z);
         float fade=smoothstep(.08,.91,night)*smoothstep(.15,1.4,d);
         float power=exp(-mist*mist*d*d)/(1.+.00000269*d*d);
         tint=lampRGB*fade*power;
         view.xyz*=1.-min(.047,.117/d);
         gl_Position=projectionMatrix*view;
         gl_PointSize=3.55+min(10.2,106.*projectionMatrix[1][1]/d);
         #include <logdepthbuf_vertex>
       }
     `,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec3 tint;
       void main(){
         #include <logdepthbuf_fragment>
         vec2 p=gl_PointCoord-.5;
         float r=dot(p,p);
         float spot=2.8*exp2(-89.*r)+.276*exp2(-19.*r);
         gl_FragColor=vec4(tint*spot,0.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }
     `
   })
   const mesh=new T.Points(g,m)
   mesh.name='Harbor · navigation lights';mesh.visible=false
   mesh.frustumCulled=false;mesh.renderOrder=8;mesh.userData.noShadow=true
   layer.add(mesh)
   let count=0,active=false
   function begin(){
     count=0;active=k.daylight.night>.08
     mist.value=k.scene.fog?.density||0
   }
   function add(boat,matrix,lamps,eye,distance){
     if(!active||distance>2170||!lamps?.length)return
     const e=matrix.elements
     const side=((eye.x-boat.x)*e[0]+(eye.z-boat.z)*e[2])/Math.max(1,distance)
     for(const [x,y,z,signal] of lamps){
       if(signal&&(!boat.r||x*side<-.069))continue
       site.set(x,y,z).applyMatrix4(matrix)
       positions.setXYZ(count,site.x,site.y,site.z)
       if(!signal)colors.setXYZ(count,1.12,.982,.831)
       else if(signal<0)colors.setXYZ(count,1.36,.087,.033)
       else colors.setXYZ(count,.012,.914,.221)
       count++
     }
   }
   function end(){
     mesh.visible=count>0;g.setDrawRange(0,count)
     if(count){positions.needsUpdate=true;colors.needsUpdate=true}
   }
   return {begin,add,end,dispose(){mesh.removeFromParent();g.dispose();m.dispose()}}
 }
 window.CityFerries=function CityFerries(k){
   const {T,scene,camera}=k,boats=[],batches=new Map(),eye=k.eye||camera.position
   const layer=new T.Group()
   layer.name='Upper Bay · ferry service and pleasure boats'
   scene.add(layer)
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.116,side:T.DoubleSide})
   // Keep the cabin fittings in ship coordinates. They follow roll and
   // heave, and the same rows survive when a vessel switches detail levels.
   const litMaterials=new WeakSet()
   function cabins(material){
     if(!k.daylight||litMaterials.has(material))return
     litMaterials.add(material)
     const previous=material.onBeforeCompile,key=material.customProgramCacheKey()
     material.customProgramCacheKey=()=>key+'/ferryLights.2'
     material.onBeforeCompile=function(shader,renderer){
       previous.call(this,shader,renderer)
       shader.uniforms.harborNight=k.daylight.uniforms.nyNight
       shader.uniforms.harborSky=k.daylight.uniforms.nySkyLight
       shader.vertexShader='attribute float marineLight; varying vec4 ferrySite;\n'+shader.vertexShader.replace(
         '#include <begin_vertex>','#include <begin_vertex>\n ferrySite=vec4(position,marineLight);')
       shader.fragmentShader='varying vec4 ferrySite; uniform float harborNight; uniform vec3 harborSky;\n'+shader.fragmentShader.replace(
         '#include <opaque_fragment>',`
           float hullWidth=length(fwidth(ferrySite.xyz));
           if(harborNight>.02&&ferrySite.w>.5){
             float switchOn=smoothstep(.02,.84,harborNight);
             vec3 hull=ferrySite.xyz;
             float belt=smoothstep(1.12,3.09,hull.y);
             vec3 wash=vec3(.044,.032,.023)*belt*(.68+.32*cos(hull.z*1.26));
             outgoingLight+=diffuseColor.rgb*wash*switchOn;
             if(ferrySite.w>1.5&&ferrySite.w<5.5){
               float pilot=step(2.5,ferrySite.w)*(1.-step(3.5,ferrySite.w));
               // Deck heights correspond to the window ribbons on the
               // 41 m visitor boats and the double-ended SI boats above.
               float deck=ferrySite.w>4.5?(hull.y>8.37?9.34:hull.y>5.?7.58:3.49):
                          ferrySite.w>3.5?(hull.y>4.5?6.03:3.05):2.975;
               float run=hull.z*.637+hull.x*.692;
               float bay=floor(run+.5);
               float room=fract(floor(run*.234)*.756+.421*deck);
               float frame=smoothstep(.025,.11,abs(fract(run)-.5));
               float filtered=mix(frame,.854,smoothstep(.18,.66,hullWidth));
               float open=.46+.54*fract(bay*.371+deck*.641);
               vec3 shade=mix(vec3(1.,.557,.235),vec3(.751,.883,1.),.39*room+.54*pilot);
               // Seat backs and the occasional reader occlude the
               // backlit cabins. Filter these details before minification.
               if(hullWidth<.31&&pilot<.5){
                 float occupancy=fract(bay*.633+deck*.86);
                 float y=hull.y-deck,x=1.54*(run-bay)+.37*fract(bay*.496)-.18;
                 float aa=.019+.43*hullWidth;
                 float seat=(1.-smoothstep(-.43-aa,-.33+aa,y))*(1.-smoothstep(.26,.39,abs(x)));
                 float torso=1.-smoothstep(.178-aa,.21+aa,abs(x+.13*y)+max(0.,y+.14)*.69);
                 torso*=1.-smoothstep(-.09,.0,y);
                 float head=1.-smoothstep(.086-aa,.112+aa,length(vec2(x+.045,(y-.028)*.83)));
                 float crowd=max(.51*seat,step(.57,occupancy)*max(.77*torso,.91*head));
                 open*=1.-crowd*(1.-smoothstep(.088,.31,hullWidth));
               }
               outgoingLight+=shade*(.714-.458*pilot)*switchOn*open*(.13+.87*filtered);
             }
           }
           #include <opaque_fragment>`)
     }
     material.needsUpdate=true
   }
   let names,islandDeck,riverDeck
   const geometry=new Map()
   for(const path of plan){
     const r=track(path)
     for(const [i,offset] of r.offsets.entries())boats.push({r,offset,id:r.name+':'+i,model:r.model,L:r.size,B:r.beam})
   }
   for(let [u,v,model,perp] of moorings){
     const [x,z]=ll([u,v]),[a,b]=ll([u+100,v-9])
     const yaw=atan2(a-x,b-z)+(perp?PI*.5:0)+PI*(boats.length%2)
     boats.push({x,z,model,yaw,v:0,L:model==='yacht'?25.5:11.4,B:model==='yacht'?6.56:3.64})
   }
   if(window.Landmarks?.pier11)boats.push({x:799.235,z:2075.466,yaw:2.839914,model:'cat',v:0,L:26,B:8.3})
   const wake=foam(k,boats.length),matrix=new T.Matrix4(),euler=new T.Euler()
   const running=navigationLights(k,layer,boats.length)
   const [pierX,pierZ]=ll([-1069,4620])
   let docks
   const sphere=new T.Sphere(),frustum=new T.Frustum(),view=new T.Matrix4()
   const stats={boats:boats.length,drawn:0,batches:0,triangles:0}
   const rnd=k.rng(62873)
   for(const o of boats){
     o.wave=rnd()*PI*2
     o.tint=new T.Color().setRGB(1,1,1)
     if(!o.r)o.tint.setHex([0xe6f1fa,0xe1dacc,0xfaf8ea,0xfffaf2,0xdadeda][floor(5*rnd())])
   }
   const closeDeck=(m,d)=>d<=68&&(m==='cat'||m==='statue'||m==='si')
   let disposed=false,latest=0

   // Only the East River catamarans and the launch sharing their
   // crossing use this clock. Advancing one leg advances that entire
   // traffic pattern without changing the player clock or Upper Bay.
   let eastShift=0,clockStamp=0
   const landings=window.CityEastLandings?.stops||[]
   const riverRoutes=[],sailings=new Map(),gateCalls=new Map()
   const routeStops={
     eastRiver:{title:'East River',0:'pier-11',1:'east-34-ferry'},
     astoria:{title:'Express',0:'pier-11',1:'east-34-ferry',2:'east-90-ferry'},
     soundview:{title:'Uptown',0:'pier-11',1:'stuyvesant-ferry',2:'east-34-ferry',3:'east-90-ferry'},
     southBrooklyn:{title:'Waterfront',0:'east-34-ferry',1:'pier-11'}
   }
   for(const o of boats)if(o.r){
     const r=o.r,row=routeStops[r.name]
     r.east=!!row||r.name==='upriver'
     if(!row)continue
     if(!r.river){
       r.river=true
       r.title=row.title
       r.windows=[]
       for(let i=0;i<r.calls.length;i++){
         const stop=landings.find(s=>s.id===row[i])
         if(!stop)continue
         const {arrival,depart}=r.calls[i]
         const addCall=(a,b)=>r.windows.push({stop,arrival:a,depart:b})
         addCall(arrival,depart)
         if(i!==0&&i!==r.calls.length-1)addCall(r.period-depart,r.period-arrival)
       }
       r.windows.sort((a,b)=>a.arrival-b.arrival)
       if(r.windows.length)riverRoutes.push(r)
     }
     if(!r.windows.length)continue
     sailings.set(o.id,o)
     for(const w of r.windows){
       let list=gateCalls.get(w.stop)
       if(!list)gateCalls.set(w.stop,list=new Set())
       list.add(o)
     }
   }
   const routeClock=(o,t)=>t+o.offset+(o.r.east?eastShift:0)
   // Elapsed seconds since the most recent occurrence, including the
   // home terminal whose dwell interval straddles the schedule wrap.
   const elapsedSince=(a,b,period)=>a-b-period*floor((a-b)/period)
   function sailingInfo(o,t,out){
     let recent=Infinity,eta=Infinity,stop=null,next=null
     const r=o.r,phase=routeClock(o,t)
     for(const w of r.windows){
       const age=elapsedSince(phase,w.arrival,r.period)
       const remainder=w.depart-w.arrival-age
       if(remainder>=0)stop=w.stop
       else recent=min(recent,-remainder)
       const seconds=r.period-age
       if(seconds<eta){eta=seconds;next=w.stop}
     }
     out.river=true;out.title=r.title;out.stop=stop;out.next=next
     out.eta=eta;out.approaching=!stop&&eta<=18
     out.progress=stop?1:Number.isFinite(recent)?recent/(recent+eta):0
     let nearest=null,distance=Infinity
     for(const s of landings){
       const dist=(s.x-out.x)**2+(s.z-out.z)**2
       if(dist<distance){distance=dist;nearest=s}
     }
     out.nearest=stop||nearest
     return out
   }
   // The HUD and the transit button ask the same question. A moving
   // vessel can be joined from a gate, but the board label is reserved
   // for a vessel actually at that stop during its dwell.
   function boarding(x,z,time=latest){
     if(disposed||!Number.isFinite(x+z+time))return null
     for(const stop of landings){
       if(abs(stop.x-x)>stop.radius||abs(stop.z-z)>stop.radius)continue
       if((stop.x-x)**2+(stop.z-z)**2>stop.radius**2)continue
       if(stop.gate&&!stop.gate(x,z))continue
       const list=gateCalls.get(stop)
       if(!list)continue
       // An open gate takes priority. Otherwise let a visitor catch up
       // to a recent departure *from* this stop. Joining a boat already
       // inbound here would bounce them back to their starting place.
       let eta=Infinity,ship=null,remaining=-1,destination=null,best=Infinity
       for(const boat of list){
         const {period,windows}=boat.r,t=routeClock(boat,time+151)
         let last=null,next=null,age=Infinity,delay=Infinity,docked=null,wait=-1
         for(const w of windows){
           const since=elapsedSince(t,w.arrival,period)
           const past=since-(w.depart-w.arrival)
           if(past<=0){docked=w.stop;wait=-past}
           else if(past<age){last=w.stop;age=past}
           if(period-since<delay){next=w.stop;delay=period-since}
         }
         if(docked===stop){
           if(wait>remaining){ship=boat;eta=0;remaining=wait;destination=next}
           continue
         }
         if(remaining>=0||next===stop)continue
         const score=age+(last===stop?0:7200)+(docked?14400:0)
         if(score<best){ship=boat;eta=delay;destination=next;best=score}
       }
       if(!ship)return null
       const {id,r:{title}}=ship,open=remaining>=0
       return {id,title,stop,destination,eta,open,remaining:max(0,remaining),
         label:(open?'Board ':'Join ')+title+' ferry'}
     }
     return null
   }
   function approach(id,time=latest,seconds=14){
     const current=deck(id,time)
     if(!current?.river)return null
     if(current.stop||current.approaching)return current
     const lead=Number.isFinite(seconds)?clamp(seconds,0,18):14
     eastShift=(eastShift+current.eta-lead)%7200
     clockStamp++
     return deck(id,time)
   }
   // Shared physical transform. Deck readings never read stale culled
   // instance matrices and never change the player's camera or controls.
   const pose={x:0,z:0},station=new T.Vector3()
   function transform(o,t){
     const u=t*(o.model==='si'?.59:.87)+o.wave
     const heave=.065*sin(u)+.034*cos(u*1.73)
     const roll=o.model==='si'?.0032:o.r?.009:.018
     matrix.makeRotationFromEuler(euler.set(cos(.88*u)*roll*.51,o.yaw,roll*sin(1.41*u),'YXZ'))
     return matrix.setPosition(o.x,sea+heave,o.z)
   }
   function deck(id='liberty:0',time=latest,side=1,seated=0){
     if(disposed||!Number.isFinite(time))return null
     const cat=sailings.get(id),o=cat||boats.find(q=>q.id===id)
     if(!o?.r||!(cat||o.r.loop||o.model==='si'))return null
     const t=time+151,r=o.r,port=side<0?-1:1
     move(r,routeClock(o,t),pose)
     pose.r=r;pose.model=o.model;pose.wave=o.wave
     const dir=r.loop||id==='whitehall:0'?1:-1,axis=transform(pose,t)
     if(cat){
       // The front bench of the uncovered afterdeck is reserved on
       // both sides. Slide from the standing aisle to the cushion in
       // the ship's frame so a player's look direction can stay free.
       const q=clamp(Number(seated)||0)
       station.set(port*(3.34-.342*q),catDeck.y+1.638-.429*q,
         .489+q*(catDeck.z(7)+.076-.489)).applyMatrix4(axis)
       const {x,y,z}=station,m=axis.elements
       const forward=.352,across=port*.936
       const dx=across*m[0]+forward*m[8],dz=across*m[2]+forward*m[10]
       return sailingInfo(o,t,{x,y,z,yaw:atan2(dx,-dz),heading:atan2(m[8],-m[10]),
         pitch:Math.asin(clamp(across*m[1]+forward*m[9],-1,1))-.029,
         route:r.name,id,speed:pose.v,cruise:r.speed,dir:pose.dir,seated:q,side:port})
     }
     // Upper promenade mat 7.604 m above the water, 1.63 m eye. The
     // double-ender keeps a fixed end through reversals to avoid
     // teleporting a passenger when the vessel begins backing out.
     if(r.loop)station.set(port*3.17,7.604+1.63,12.888)
     else station.set(port*.577*dir,8.92+1.63,41.256*dir)
     station.applyMatrix4(axis)
     const {x,y,z}=station,m=axis.elements
     return {x,y,z,yaw:atan2(dir*m[8],-dir*m[10]),pitch:Math.asin(dir*m[9])-.026,
       route:r.name,id,speed:pose.v,cruise:r.speed,dir:pose.dir}
   }
   // Nearby deck visitors use the same walking rig as land passengers.
   // Local feet and a fixed identity within the boat keep transitions
   // independent of frustum culling. Reuse output slots between calls.
   const places=[],people=[],seats={}
   function aboard(model,x,y,z,yaw,seat=0){
     const list=(seats[model]??=[])
     list.push({x,y,z,yaw,seat,index:list.length})
   }
   for(const side of [-1,1]){
     for(const [i,z] of [-16.94,-10.318,-2.88,4.374,8.52].entries())
       aboard('statue',side*(4.26+.138*cos(2*i)),7.571,z+side*.65,side*(PI*.5+.165*sin(13*i)))
     for(let j of side<0?[0,3,4]:[1,2,5])
       aboard('statue',promenade.x*side,promenade.y,promenade.z(j),PI,promenade.seat)
     aboard('statue',side*2.312,7.571,-18.995,.091*side)
     aboard('statue',side*2.18,4.581,-18.827,.225*side)
     for(let i of side<0?[0,2,4,6]:[0,3,5])
       aboard('cat',side*catDeck.x,catDeck.y,catDeck.z(i)+.046,PI,catDeck.seat)
     aboard('cat',side*3.277,4.224,5.12+.125*side,PI*.5*side)
     for(let z of [-23,-14,2,12,23])aboard('si',9.368*side,8.92,z+.377*side,side*PI*.483)
     for(let i of [-2,-1,1,2]){
       const x=i*1.74+side*.08
       aboard('si',x,8.92,side*(43.227+.145*sin(11*i)),(side>0?PI:0)+.086*i)
     }
   }
   for(let i of [-.537,.352])aboard('statue',i,7.604,14.685+.14*i,PI+.284*i)

   // Exact rail poses are supplied by the pedestrian rig in local
   // coordinates. Before its first tick use the same handrail anchors.
   const visitors=new Map()
   function crowdFor(o){
     if(visitors.has(o.id))return visitors.get(o.id)
     const list=seats[o.model].map(({x,z,y,index:i,seat})=>{
       const lib=o.model==='statue',si=o.model==='si'
       const active=!lib||y>7
       if(lib&&!seat){
         if(i>=20)z=15.08
         else if(i===8||i===18)z=-19.183
         else if(abs(x)>4&&i%10!==1&&i!==2&&i!==14){
           const s=x<0?-1:1
           x=s*4.514
           z-=s*(i===12?-.702:i===4?.544:0)
         }
       }
       if(si&&abs(z)>42&&i%9!==7&&i!==5&&i!==17)z=(z<0?-1:1)*43.628
       return {x,z,active,r2:(seat?.524:.548)**2}
     })
     visitors.set(o.id,list)
     return list
   }
   function visitor(id,index,x,z){
     const actor=visitors.get(id)?.[index]
     if(actor&&Number.isFinite(x+z)){actor.x=x;actor.z=z}
   }
   function walker(id,side=1){
     if(disposed||!window.CityDeckWalk)return null
     const o=sailings.get(id)||boats.find(b=>b.id===id)
     if(!o?.r||!(o.r.loop||o.model==='si'||sailings.has(id)))return null
     const dir=o.r.loop||id==='whitehall:0'?1:-1
     return window.CityDeckWalk({model:o.model,dir,side,crew:crowdFor(o),
       benches:o.model==='cat'?catDeck:promenade,
       sample(time,port,amount){
         const pose=deck(id,time,port,amount)
         return pose?{pose,matrix}:null
       }})
   }
   function passengers(time=latest){
     let n=0
     if(!disposed&&abs(eye.y-sea)<68&&Number.isFinite(time))for(const o of boats){
       if(!o.r||!seats[o.model])continue
       const t=time+151,r=o.r,elapsed=r.east&&o.clockStamp!==clockStamp?Infinity:abs(latest-time)
       // The latest fleet tick normally precedes seating. Reuse that
       // pose directly, with a conservative motion margin when sampled
       // between ticks. Large time jumps always take the exact route.
       if(elapsed<.5&&o.x!=null&&(abs(eye.x-o.x)>88||abs(eye.z-o.z)>88))continue
       const ship=elapsed===0&&o.x!=null?o:pose
       if(ship===pose){
         move(r,routeClock(o,t),pose)
         pose.r=r;pose.model=o.model;pose.wave=o.wave
       }
       if(!closeDeck(o.model,hypot(eye.x-ship.x,eye.z-ship.z,eye.y-sea)))continue
       const frame=transform(ship,t)
       for(const p of seats[o.model]){
         const person=places[n]??(places[n]={})
         station.set(p.x,p.y,p.z).applyMatrix4(frame)
         person.x=station.x;person.y=station.y;person.z=station.z
         person.route=r.name;person.id=o.id;person.index=p.index
         person.model=o.model;person.px=p.x;person.pz=p.z;person.heading=ship.yaw
         person.yaw=p.yaw-ship.yaw;person.seat=p.seat
         people[n++]=person
       }
     }
     people.length=n;return people
   }
   // One extra material variant for the closest Statue-series hull only.
   // Weld lines, deck contact and anti-slip grain are evaluated on the
   // existing surfaces in the moving boat's coordinates. No decal planes.
   function catamaranFinish(){
     const finish=names.clone()
     finish.customProgramCacheKey=()=>'east-deck-1'
     // Defer to cabins() for the shared object-space location and night
     // lighting. This program is only used within 68 m of the camera.
     finish.onBeforeCompile=shader=>{
       shader.uniforms.baySolar=k.daylight.uniforms.nySolar
       shader.uniforms.bayTop=k.daylight.uniforms.nyZenith
       shader.uniforms.bayAir=k.daylight.uniforms.nyHorizon
       shader.fragmentShader=`
         uniform vec3 baySolar,bayTop,bayAir;
         float bayDust(vec2 q){
           vec3 h=fract(q.xyx*vec3(.1031,.11369,.13787));
           h+=dot(h,h.yzx+19.19);
           return fract((h.x+h.y)*h.z);
         }
         float bayFalloff(float x,float r){return 1.-smoothstep(0.,r,abs(x));}
       `+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
         float bayKind=ferrySite.w;
         vec3 abeam=ferrySite.xyz;
         float bayY=abeam.y,bayX=abs(abeam.x),bayZ=abeam.z;
         float bayRate=length(fwidth(abeam));
         float bayFine=1.-smoothstep(.002,.022,bayRate);
         vec2 tool=vec2(bayZ+abeam.x*.829,bayY+abeam.x*.091);
         float grit=(bayDust(floor(tool*192.))-.5)*bayFine;
         float bayFlow=sin(17.91*tool.x-.095*bayY+.237*sin(43.25*tool.x))*.5+.5;
         float bloom=sin(2.48*bayY+.31*sin(tool.x*7.3))*.5+.5;
         float rinse=1.-smoothstep(.009,.081,bayRate);
         if(bayKind>5.5&&bayKind<6.5){
           // Extruded aluminium rails, rubbed bright near the grip.
           metalnessFactor=.768;
           roughnessFactor=.267+.073*bayFlow+.041*grit;
           diffuseColor.rgb*=.945+.092*grit;
         }else if(bayKind>6.5&&bayKind<7.5){
           roughnessFactor=.683+.087*grit;
           float scuff=sin(84.*bayY+1.3*sin(tool.x*2.1));
           diffuseColor.rgb*=.92+.18*grit+(.1*scuff+.23*bayFlow)*rinse;
         }else if(bayKind>7.5){
           // Non-slip deck coating and foot contact under seat feet,
           // rail bases, the front bulkhead and wheelhouse access.
           vec2 deckPlan=vec2(bayX,bayZ);
           float fore=length(max(vec2(0.),abs(deckPlan-vec2(0.,5.718))-vec2(2.616,2.79)));
           float post=length(max(vec2(0.),abs(deckPlan-vec2(0.,1.921))-vec2(1.907,1.028)));
           float row=min(abs(bayX-1.943),abs(bayX-3.179));
           float feet=length(vec2(row,mod(bayZ+9.8795,1.207)-.6035))+max(0.,bayZ+.642);
           float side=abs(3.827-bayX);
           float shadow=min(side,abs(8.407-bayZ));
           if(bayY>4.16)shadow=min(shadow,min(feet,min(fore,post)));
           float tooth=bayDust(floor(deckPlan*154.))-.5;
           float bayWear=sin(bayZ*4.391+.165*sin(bayX*7.291))*.05;
           diffuseColor.rgb*=mix(.521,1.,smoothstep(.0,.374,shadow))*(.949+.153*tooth*bayFine+bayWear);
           roughnessFactor=.801;
         }else if(bayKind<1.5){
           // Salt film on the boot stripe and drain stains immediately
           // below seams. Keep these in hull coordinates through turns.
           float tide=bayFalloff(bayY-.346,.61);
           float sill=max(bayFalloff(bayY-4.126,.21),bayFalloff(bayY-2.181,.24));
           float drain=pow(bayFlow,5.)*bloom;
           float dirt=rinse*(sill*.124*drain+.048*(drain-.37));
           float heel=bayFalloff(bayY-4.228,.245);
           float shadow=max(heel*.23,sill*.12);
           shadow=max(shadow,.28*bayFalloff(bayY-3.889,.389));
           shadow=max(shadow,.19*bayFalloff(bayY-6.511,.236));
           diffuseColor.rgb*=1.-shadow-dirt+.088*grit;
           diffuseColor.rgb+=tide*(.016+.012*drain)*vec3(.659,.847,.766);
           roughnessFactor=.413+.087*tide+.071*drain;
         }else{
           float helm=step(2.5,bayKind);
           float level=clamp((bayY-mix(2.17,4.871,helm))*.68,0.,1.);
           diffuseColor.rgb*=mix(.394,.77,level);
           roughnessFactor=.162+.023*grit+.043*(1.-level);
           metalnessFactor=.082;
         }`)
       shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
         if(bayKind>1.5&&bayKind<3.5){
           vec3 observer=normalize(vViewPosition);
           vec3 mirror=normalize(reflect(-observer,normal)*mat3(viewMatrix));
           float fres=pow(1.-abs(dot(observer,normal)),3.);
           float helm=step(2.5,bayKind);
           float base=mix(2.18,4.873,helm);
           float t=clamp((bayY-base)*.679,0.,1.);
           // Across the bonded windscreen, a small yaw difference
           // between panes changes reflected water and sky brightness.
           float run=abeam.x+bayZ*.934;
           float div=mix(1.367,.829,helm);
           float cell=floor(run/div+.5);
           float lateral=fract(run/div+.5)-.5;
           float theta=dot(mirror.xz,vec2(.856,-.418))+.013*cell;
           float bend=.006*sin(2.83*cell)+.008*lateral;
           float horizon=mirror.y+bend-.037*helm;
           float wave=sin(239.*horizon+2.361*sin(theta*34.))*sin(119.*horizon+theta*18.);
           vec3 river=mix(vec3(.035,.074,.097),vec3(.174,.284,.331),.58+.171*wave*rinse);
           vec3 sky=mix(bayAir,bayTop,smoothstep(-.02,.682,horizon));
           vec3 reflected=mix(river*harborSky,sky,smoothstep(-.016,.024,horizon));
           float glint=pow(max(0.,dot(mirror,baySolar)),279.);
           vec3 spec=reflected*(.206+.382*fres)*(.903+.087*sin(cell*1.876));
           spec+=glint*harborSky*vec3(.631,.555,.401);
           float rim=mix(.56,1.,smoothstep(.005,.108,t)*(1.-smoothstep(.902,.999,t)));
           // Console coaming, seats and instrument lights below the
           // upper rail. Reflectivity increases at shallow angles.
           float room=step(.125,t)*(1.-smoothstep(.731,.96,t));
           float dash=bayFalloff(t-.24,.058)*helm*(.44+.25*cos(2.37*run));
           float gauges=bayFalloff(t-.327,.013)*bayFalloff(lateral+.186,.063)*helm;
           spec*=rim*(.915+room*.046)-.47*dash;
           totalEmissiveRadiance+=spec+gauges*vec3(.025,.121,.156)*rinse;
         }`)
     }
     return finish
   }
   function promenadeFinish(){
     const finish=names.clone()
     finish.customProgramCacheKey=()=>'liberty-rail-1'
     finish.onBeforeCompile=shader=>{
       const vars='varying vec3 vBoat;\n'
       shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
         vBoat=position;`)
       shader.fragmentShader=vars+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
         vec2 p=vec2(abs(vBoat.x),vBoat.z);
         float h=vBoat.y;
         if(h>7.55&&h<7.614){
           // Separate the bridge, bench feet, low storage boxes and
           // stanchion contact. Keep the broad walkway lightly weathered.
           float wall=length(max(vec2(0.),abs(p-vec2(0.,8.79))-vec2(2.84,2.878)));
           wall=min(wall,length(max(vec2(0.),abs(p-vec2(0.,-5.14))-vec2(2.47,9.7))));
           wall=min(wall,length(max(vec2(0.),abs(p-vec2(0.,10.396))-vec2(3.18,.599))));
           vec2 bench=abs(vec2(p.x-2.91,mod(p.y+17.311,2.904)-1.452));
           float foot=length(max(vec2(0.),bench-vec2(.25,.191)))+max(0.,p.y-2.1)+max(0.,-16.76-p.y);
           float edge=min(4.903-.14*max(0.,p.y-10.124)-.47*max(0.,p.y-13.468)-p.x,min(p.y+19.551,15.571-p.y));
           float ao=1.-.4*(1.-smoothstep(0.,.398,wall));
           ao*=1.-.52*(1.-smoothstep(0.,.422,foot));
           ao*=1.-.35*(1.-smoothstep(.02,.328,edge));
           float grains=fract(52.982*fract(dot(floor(p*228.),vec2(.06711,.00583))));
           float filterGrain=1.-smoothstep(.001,.014,length(fwidth(p)));
           float wear=.968-.025*cos(17.*p.x+.28*sin(p.y*4.))+.115*(grains-.5)*filterGrain;
           diffuseColor.rgb*=ao*wear;
           roughnessFactor=.743;
         }
         if(h>7.61&&h<9.85){
           float damp=1.-smoothstep(7.6,7.925,h);
           diffuseColor.rgb*=1.-.243*damp;
           bool pane=p.y>5.958&&p.y<11.724&&h>8.146&&h<9.5&&diffuseColor.r<.044&&diffuseColor.b>.028;
           if(pane){
             roughnessFactor=.19;
             diffuseColor.rgb*=.745+.57*smoothstep(8.18,9.31,h);
           }
         }`)
       shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
         if(h>8.036&&h<9.633&&p.y>5.9&&p.y<11.73&&diffuseColor.r<.042&&diffuseColor.b>.028){
           // The dark bridge glass faces bright water at all headings.
           vec3 observer=normalize(vViewPosition);
           vec3 refl=reflect(-observer,normal)*mat3(viewMatrix);
           float rim=pow(1.-abs(dot(observer,normal)),3.);
           float band=smoothstep(-.024,.03,refl.y+.009*sin(93.*refl.x));
           vec2 uvSea=vec2(dot(refl.xz,vec2(.68,-.41)),refl.y);
           float broad=sin(dot(uvSea,vec2(9.,58.)))*sin(dot(uvSea,vec2(-23.,82.)));
           float broken=sin(dot(uvSea,vec2(-59.,231.))+broad)*sin(dot(uvSea,vec2(92.,155.)));
           float fadeShip=1.-smoothstep(.003,.012,length(fwidth(uvSea)));
           vec3 sea=mix(vec3(.049,.085,.114),vec3(.119,.213,.255),.52+.104*broad+.219*broken*fadeShip);
           vec3 sky=mix(vec3(.632,.737,.779),vec3(.192,.372,.672),smoothstep(.0,.757,refl.y));
           totalEmissiveRadiance+=mix(sea,sky,band)*(.131+.371*rim)${k.daylight?'*harborSky':''};
         }`)
     }
     return finish
   }
   function batch(type,fine,aboard){
     const key=type+(aboard?'*':fine?'+':'-')
     let m=batches.get(key)
     if(!m){
       const marked=fine&&(type==='si'||type==='cat'||type==='statue')&&typeof document!=='undefined'
       if(marked&&!names){names=mat.clone();names.map=paintSheet(T)}
       const g=vessel(T,type,fine,marked,aboard)
       geometry.set(key,g)
       const finish=marked&&aboard&&type==='statue'?(islandDeck??=promenadeFinish()):
         marked&&aboard&&type==='cat'&&k.daylight?(riverDeck??=catamaranFinish()):marked?names:mat
       cabins(finish)
       m=new T.InstancedMesh(g,finish,boats.length)
       m.name='Harbor · '+key;m.frustumCulled=false;m.receiveShadow=true
       if(type==='launch'||type==='cruiser'||type==='yacht'){
         m.setColorAt(0,new T.Color(0xffffff))
         m.instanceColor.setUsage(T.DynamicDrawUsage)
       }
       m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0
       layer.add(m);batches.set(key,m)
     }
     return m
   }
   function update(time,dt){
     if(disposed)return
     // Enter the cycle during a Whitehall departure.
     const now=Number.isFinite(time)?time:k.time?.value||0, t=now+151
     latest=now
     const showMarina=hypot(eye.x-pierX,eye.z-pierZ,eye.y)<1440
     if(showMarina&&!docks)docks=marina(T,layer,mat)
     if(docks)docks.visible=showMarina
     camera.updateMatrixWorld(true);frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
     for(const m of batches.values())m.count=0
     stats.drawn=stats.batches=stats.triangles=0
     wake.begin(now)
     running?.begin()
     for(const o of boats){
       const {r,model,L,B}=o
       if(r){
         move(r,routeClock(o,t),o)
         if(r.east)o.clockStamp=clockStamp
       }
       const d=hypot(eye.x-o.x,eye.z-o.z,eye.y-sea)
       if(d>2800)continue
       sphere.center.set(o.x,sea+3,o.z);sphere.radius=L*.62+(model==='sail'?10:0)
       const body=frustum.intersectsSphere(sphere)
       sphere.radius+=r?min(240,L*5.8):4.14*B
       if(!body&&!frustum.intersectsSphere(sphere))continue
       if(body){
         const m=batch(model,d<(k.eco?7.7:13.4)*L+74,closeDeck(model,d))
         transform(o,t)
         running?.add(o,matrix,m.geometry.userData.mastLights,eye,d)
         if(m.instanceColor)m.setColorAt(m.count,o.tint)
         m.setMatrixAt(m.count++,matrix);stats.drawn++
       }
       if(r||d<700)wake.add(o,r,L,B,d)
     }
     for(const m of batches.values()){
       m.visible=!!m.count
       if(m.visible){
         if(m.instanceColor)m.instanceColor.needsUpdate=true
         m.instanceMatrix.needsUpdate=true
         stats.batches++;stats.triangles+=m.count*m.geometry.index.count/3
       }
     }
     wake.end()
     running?.end()
   }
   function dispose(){
     if(disposed)return
     disposed=true
     layer.removeFromParent()
     running?.dispose()
     if(docks){docks.geometry.dispose();docks.dispose()}
     for(const m of batches.values())m.dispose()
     for(const g of geometry.values())g.dispose()
     batches.clear();geometry.clear();islandDeck?.dispose();riverDeck?.dispose();names?.map.dispose();names?.dispose();mat.dispose();wake.dispose()
   }
   const routes=boats.filter(o=>o.r&&(o.r.loop||o.model==='si')&&o.id.endsWith(':0')).map(o=>o.r)
   return {update,dispose,stats,deck,walker,visitor,passengers,routes,riverRoutes,landings,boarding,approach}
 }
})()
