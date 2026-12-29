'use strict'
// W 48th to W 54th. The common local frame runs from the Hudson toward
// Twelfth Avenue. All road, mezzanine and promenade levels are absolute.
;(()=>{
const {sin,cos,abs,round,floor,ceil,max,min,atan2,hypot,sqrt,PI:pi}=Math
const {owner,parking,unit,ground,axes,onLine,rectTest,between,rail,clearOf,line,circle,guest}=Midriver.frontage
const {world,local,paths}=Midriver,L=window.Landmarks
const tau=2*pi,half=pi*.5,S=[-1,1],mix=(a,b,k)=>a+(b-a)*k,clamp=(v,l=0,h=1)=>max(l,min(v,h))
const white=0xe8e9e5,ivory=0xe3e0d4,porcelain=0xf0ece0,cream=0xf2e1c1,greige=0xbbb4a7,cement=0x9c998e
const black=0x161a1c,slate=0x4a5152,iron=0x354044,gun=0x586368,alloy=0x929d9f,silver=0xb9bdbb
const mint=0x559996,teal=0x236a6e,sea=0x09606b,denim=0x435f72,navy=0x1c3246,sky=0x5f92aa
const red=0xbd372a,rust=0x854f35,amber=0xe48832,yellow=0xe8ae33,forest=0x28433a,oak=0x8a5737
const key88='cruise88'
const Y=2.841,D=9.619,U=18.247,A=-176.344
const piers=[
 {no:88,key:key88,z:A,west:-323.094,end:-314.851,W:32.914,w:17.482,h:U,bins:['1027180'],
    bridges:[[-190.48,1],[-83.682,1],[-169.252,-1],[-120.137,-1]]},
 {no:90,key:'cruise90',z:-336.123,west:-323.341,end:-314.971,W:20.34,w:17.366,h:U,bins:['1070114'],bridges:[]},
 {no:92,key:'cruise92',z:-496.182,west:-312.396,end:-305.817,W:20.235,w:17.793,h:U,bins:['1088917','1087587'],bridges:[]}
]
const X=-5.989,garage=-3.467
const vars=new WeakMap()
const base={concrete:0xa89f91,pour:0xc1b8a9,gate:0xbdbdb6,grit:0x606268,shadow:0x444945,metal:0x899395,
   green:0x315755,glass:0x34484d,lamp:0xffdfac,deck:0xa89883,carpet:0x425062,inside:0x40464c}
function paint(k,lod){
 if(lod===2)return base
 if(vars.has(k))return vars.get(k)
 const {T}=k,r=k.rng(882213),m={...base}
 function cast(w,h,fn,c=0xffffff,roughness=.82,metalness=.044){
    const map=k.tex(w,h,fn)
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=k.eco?2:5
    const mat=new T.MeshStandardMaterial({map,color:c,roughness,metalness})
    mat.userData.localOrigin=true
    return mat
 }
 m.concrete=cast(512,512,(g,n)=>{
    g.fillStyle='#c3bdb2';g.fillRect(0,0,n,n)
    for(let j=0;j<83;j++){
       const d=31+r()*119,x=n*r(),z=n*r()
       const t=g.createRadialGradient(x,z,2,x,z,d)
       t.addColorStop(0,j%3?'#3f302518':'#fffaf027');t.addColorStop(1,'#4a423800')
       g.fillStyle=t;g.fillRect(x-d,z-d,2*d,2*d)
    }
    for(let j=0;j<16181;j++){
       g.fillStyle=j%3?'#241f1831':'#fff7de4c';g.fillRect(n*r(),n*r(),.36+r()*1.76,.54+r()*1.09)
    }
    for(let j=0;j<2;j++){
       g.save();if(j){g.translate(n,0);g.rotate(half)}
       g.fillStyle='#272825a0';g.fillRect(0,0,n,1.114)
       g.fillStyle='#faf5deaa';g.fillRect(0,1.315,n,.783)
       for(let i=0;i<36;i++){
          const x=n*r()
          g.fillStyle='#54483b60';g.fillRect(x,0,r()*4.311,1+r()**3*3.872)
       }
       g.restore()
    }
    for(let i=0;i<3;i++){
       g.beginPath();let x=n*r(),y=n*r();g.moveTo(x,y)
       for(let j=0;j<11;j++){x+=2+r()*7;y+=(r()-.5)*9;g.lineTo(x,y)}
       g.lineWidth=.41;g.strokeStyle='#4c443e95';g.stroke()
    }
 },0xf4eddf,.863)
 m.pour=m.concrete.clone();m.pour.color.setHex(0xfffcf7)
 m.grit=m.concrete.clone();m.grit.color.setHex(0x7d8387)
 m.carpet=cast(128,128,(g,n)=>{
    g.fillStyle='#242d3d';g.fillRect(0,0,n,n)
    for(let j=0;j<12;j++){
       g.strokeStyle=j%3===1?'#92bac448':'#cfb17837';g.lineWidth=j%3===1?1.383:.833
       g.beginPath();g.moveTo(-54,j*12);g.bezierCurveTo(41,j*12+22,107,j*12-22,181,j*12);g.stroke()
    }
    for(let i=0;i<1774;i++){
       g.fillStyle=i%2?'#1c3d5266':'#e0f0f938';g.fillRect(n*r(),n*r(),1.28,.68)
    }
 },0xffffff,.965)
 m.gate=cast(256,256,(g,n)=>{
    g.fillStyle='#c5c4bd';g.fillRect(0,0,n,n)
    for(let i=0;i<26;i++){
       const y=i*n/26
       g.fillStyle='#4d4a48b7';g.fillRect(0,y,n,.926)
       g.fillStyle='#f7f7ede1';g.fillRect(0,y+1.591,n,1.096)
       g.fillStyle=i%4===2?'#9b999335':'#d2cfc927';g.fillRect(0,y+2.696,n,5.718)
    }
    for(let j=0;j<91;j++){
       const x=r()*n,d=2+r()**3*104
       g.fillStyle='#61473121';g.fillRect(x,0,.441+r()*2.014,d)
       g.fillStyle='#3c383821';g.fillRect(x,n-12-.087*d,.976+r()*3.122,d)
    }
    const q=g.createLinearGradient(0,0,0,n)
    q.addColorStop(0,'#27292c5c');q.addColorStop(.133,'#67646414');q.addColorStop(.782,'#6d675f09');q.addColorStop(1,'#2c221940')
    g.fillStyle=q;g.fillRect(0,0,n,n)
 },0xf5f5ed,.537,.184)
 m.wall=cast(256,256,(g,n)=>{
    g.fillStyle='#b5aca0';g.fillRect(0,0,n,n)
    for(let i=0;i<172;i++){
       const x=n*r(),w=.26+r()*3.186,h=13+r()**3*176
       const fade=g.createLinearGradient(0,0,0,h)
       fade.addColorStop(0,i%3===1?'#76665886':'#5952484d');fade.addColorStop(1,'#93806c00')
       g.fillStyle=fade;g.fillRect(x,0,w,h)
    }
    for(let i=0;i<4574;i++){
       g.fillStyle=i%3?'#46382a39':'#fcf8dd41';g.fillRect(n*r(),n*r(),.28+r()*1.08,.21+r()*.943)
    }
    for(let i=0;i<2;i++){
       g.save();if(i){g.translate(n,0);g.rotate(half)}
       for(let x of [0,128]){g.fillStyle='#625d54b0';g.fillRect(x,0,.866,n);g.fillStyle='#efe9d49a';g.fillRect(x+.957,0,.714,n)}
       g.restore()
    }
    for(let x of [15,113,144,241])for(let y of [16,111,143,237]){
       g.beginPath();g.arc(x,y,1.19,0,tau);g.fillStyle='#594d419d';g.fill()
    }
    const fog=g.createLinearGradient(0,0,0,n)
    fog.addColorStop(0,'#433f3644');fog.addColorStop(.239,'#574f3b05');fog.addColorStop(.726,'#4a3d2e01');fog.addColorStop(1,'#62534061')
    g.fillStyle=fog;g.fillRect(0,0,n,n)
 },0xeadfce,.86)
 m.metal=new T.MeshStandardMaterial({color:0x919d9d,roughness:.351,metalness:.37})
 m.glass=new T.MeshStandardMaterial({color:0x30525e,roughness:.208,metalness:.25,side:T.DoubleSide,transparent:true,opacity:.261,depthWrite:false})
 m.glass.userData.noShadow=true
 m.green=new T.MeshStandardMaterial({color:0x2f5c58,roughness:.241,metalness:.291,side:T.DoubleSide})
 m.green.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 r88=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float band88=smoothstep(-.208,.347,r88.y);
       vec3 horizon88=mix(vec3(.053,.081,.067),vec3(.187,.294,.386),band88);
       float rim88=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.914);
       outgoingLight=outgoingLight*.442+horizon88*(.457+.943*rim88);
       #include <opaque_fragment>
    `)
 }
 m.green.customProgramCacheKey=()=> 'Midriver88'
 m.lamp=new T.MeshBasicMaterial({color:0xffedcb,toneMapped:false})
 m.lamp.userData.noShadow=true
 m.labels=notices(k)
 vars.set(k,m)
 return m
}
function notices(k){
 const rows=[
   '88','90','92','94','MANHATTAN CRUISE TERMINAL','NEW YORK','PASSENGER SHIP TERMINAL','NEW YORK CITY',
   'PIER 88','PIER 90','PIER 92','PIER 94','ARRIVALS','DEPARTURES','ROOF PARKING','PASSENGER ELEVATORS',
   'TAXI    •    BUS','DROP OFF ONLY','PARKING   →','W  48 ST','PICK UP','EXIT    →','ALL  TRAFFIC','SLOW',
   'WELCOME TO NEW YORK','CHECK IN','LUGGAGE','BAGGAGE CLAIM','BOARDING','INFORMATION','GATE','NEW YORK   •   HUDSON RIVER',
   '88 A','88 B','88 C','88 D','WAITING AREA','EMBARKATION','CUSTOMS','ADMITTANCE BY PASS ONLY',
   '1','2','3','4','5','6','7','8',
   'NO ENTRY','KEEP CLEAR','VEHICLES ONLY','BUSES   ONLY','PEDESTRIANS','BICYCLE   PATH','TURN  RIGHT','15  MPH',
   'LOW CLEARANCE','DO NOT ENTER','↑','→','←','TO   MANHATTAN','MANHATTAN','EXIT'
 ]
 const map=k.tex(1024,1024,g=>{
   for(let i=0;i<rows.length;i++){
      g.save();g.translate(128+i%4*256,32+floor(i/4)*64)
      g.font=(i<4?'100 73px Arial':i===7?'300 53px Arial':i>=58&&i<=60?'bold 62px Arial':'bold 67px Arial')
      g.fillStyle=i<4?'#48a6ae':i===5?'#d69836':i===23?'#171717':'#fffdf3'
      g.textAlign='center';g.textBaseline='middle'
      g.scale(240/max(1,g.measureText(rows[i]).width),1)
      g.fillText(rows[i],0,2);g.restore()
   }
 })
 map.anisotropy=k.eco?2:6
 const m=new k.T.MeshStandardMaterial({map,alphaTest:.4,roughness:.64})
 m.userData.noShadow=true
 return m
}
function text(t,i,x,y,z,w,h,a=0){
 if(t.far)return
 const u=i%4*.25+.001,v=1-(floor(i*.25)+1)/16+.001
 const p=(e,f)=>[x+e*w*.5*cos(a),y+f*h*.5,z-e*w*.5*sin(a)]
 t.patch([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],t.m.labels,[u,v,u+.248,v,u+.248,v+.0605,u,v+.0605])
}
function plate(t,i,x,y,z,w,h,a=0,c=sea){
 const d=.056
 t.B(x,y,z,w,h,.087,c,a)
 text(t,i,x+d*sin(a),y,z+d*cos(a),w*.912,.798*h,a)
}
function upright(t,x,y,z,w,h,a=0,offset=0,face=t.m.wall,scale=4.166){
 const dx=cos(a)*w*.5,dz=-sin(a)*w*.5
 x+=sin(a)*offset;z+=cos(a)*offset
 const p=(u,v)=>[x+dx*u,y+h*.5*v,z+dz*u]
 t.patch([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],face,[0,0,w/scale,0,w/scale,h/scale,0,h/scale])
}
// Local v points south from a pier's centre. The service apron and the
// upper concourse lie on different floors with their own collision.
const liftX=-12.741,liftZ=13.306,callZ=8.227
const stairsX=-19.689,stairsZ=-7.462,stairN=38,stairW=1.334,step=.298
const stairsU=stairsX-stairN*step,glassV=13.941,doorWidth=4.762,glassDoor=-109.712
const gap=1.581,passEnd=-130.638,passLane=-24.582,passWidth=1.466,passLip=-35.308,passH=11.876
const gateOpen=x=>abs(x-glassDoor)<gap
const qX=-41.687
const offices=[[-24.921,12.811,4.569,1.162],[-34.946,-8.213,2.087,2.023],[-34.832,6.218,2.137,2.167]]
const vents=(p=>p.no===88?[[-55.674,-.877,6.796,5.832],[-73.779,12.858,8.748,1.208],
   [-215.919,-11.032,3.819,1.164],[-278.506,-10.83,3.182,1.116],[-133.878,-10.948,3.961,1.233]]:
   [[-81.364,1.034,6.668,4.309],[-109.536,-.898,5.194,4.508,.314],[-211.374,-.933,2.722,4.528]])
const hallFixtures=[]
for(let x of [-46.4,-56.8,-67.2,-77.6])for(let s of S)hallFixtures.push([x,s*7.388,3.561,.866,'desk'])
for(let j=0;j<11;j++){
 const x=-95.26-18.264*j
 for(let s of S)hallFixtures.push([x,5.891*s,5.668,.926,'bench'])
}
const indoorBounds=hallFixtures.map(q=>q.slice(0,4))
const towers=[[liftX,liftZ,5.018,3.566],[liftX,-liftZ,5.018,3.566]]
const roofBoxes=new Map(piers.map(p=>[p.no,[...vents(p),...towers]]))
const liftStops=[[1,Y,'Arrivals'],[2,D,'Departures'],[3,U,'Roof parking']]
const stairY=x=>mix(Y,D,clamp((1+floor((stairsX-x)/step))/stairN))
function ramp88(x,v){
 if(x<=-11.228)return Y
 return mix(Y,ground(garage,v+A)-.111,clamp((x+11.228)/7.761))
}
function bridgeY(x){return mix(D,passH,clamp((glassDoor-2.17-x)/(glassDoor-passEnd-4.34)))}
function activeBridge(x,v){
 return abs(x-glassDoor)<passWidth&&between(v,passLane-passWidth,-13.19)||
    between(x,passEnd-passWidth,glassDoor+passWidth)&&abs(v-passLane)<passWidth||
    abs(x-passEnd)<passWidth&&between(v,passLip,passLane+passWidth)
}
function bridgeBlock(x,v){
 if(!L.hudsonLiner&&v<passLip+.317&&v>passLip-.241&&abs(x-passEnd)<passWidth+.34)return true
 if(x<passEnd-passWidth-.38||x>glassDoor+passWidth+.38||v<passLip-.18||v>-16.874)return false
 const w=passWidth-.283
 if(abs(x-glassDoor)<w&&v>=passLane-w)return false
 if(abs(v-passLane)<w&&between(x,passEnd-w,glassDoor+w))return false
 if(abs(x-passEnd)<w&&v<=passLane+w)return false
 return v<-17.042
}
function quayPath(p,x,v,eye){
 const h=eye-1.655,V=abs(v),pier=p.no===88
 if(pier&&h>7.831&&h<14.766&&v<-17.1&&activeBridge(x,v))return bridgeY(x)
 if(x<p.west||x>garage||V>p.W)return null
 if(h>p.h-.933&&V<=p.w+.051&&x>=p.end&&x<=X)return p.h
 if(h>D-.831&&h<D+3.64&&V<=p.w+.051&&x>=p.end&&x<=X){
    if(!pier||!between(x,stairsU,stairsX)||abs(abs(v)+stairsZ)>stairW)return D
 }
 if(x>X&&h>Y+1.476)return null
 if(pier&&V<=doorWidth&&x>=-11.23)return ramp88(x,v)
 if(pier&&between(x,stairsU,stairsX)&&abs(abs(v)+stairsZ)<=stairW)return v<0?stairY(x):riderY(x)
 if(x>X)return null
 return Y
}
function quayBlock(p,x,v,eye){
 const h=eye-1.655,V=abs(v),pier=p.no===88
 if(pier&&h>7.831&&h<14.766&&v<-16.874&&bridgeBlock(x,v))return true
 if(x<p.west-.282||x>garage+.311||V>p.W+.391)return false
 if(h>p.h-.943){
    if(x>X+.291)return false
    if(x<p.end+9.291||V>p.w-.398)return true
    if(x>X-.232&&V>doorWidth-.291)return true
    return !clearOf(x,v,roofBoxes.get(p.no),.316)
 }
 if(pier&&between(x,stairsU-.13,stairsX+.179)&&abs(abs(v)+stairsZ)<=stairW+.283){
    if(abs(abs(v)+stairsZ)>=stairW-.238||v>0&&abs(v+stairsZ)<.173)return true
    return abs((v<0?stairY(x):riderY(x))-h)>.674
 }
 if(h>D-1.138){
    if(pier&&activeBridge(x,v))return false
    if(x>X+.28)return false
    if(!pier)return x<=X+.259
    if(x<p.end+9.665||V>p.w-.34)return true
    if(x>X-.612&&V>doorWidth-.291)return true
    if(abs(V-glassV)<.33&&!(v<0&&gateOpen(x)))return true
    if(V>p.w-.95&&p.bridges.some(([q,s])=>v*s>0&&abs(x-q)<16.291))return true
    if(!clearOf(x,v,towers,.3)||!clearOf(x,v,indoorBounds,.336))return true
    return false
 }
 if(x>X+.32)return false
 if(!pier)return x<=X+.241&&V<p.w+.379||x<p.west+.4||V>p.W-.38
 if(x>p.end-.277&&V<p.w+.357){
    if(x> -11.228&&V<doorWidth-.314)return false
    if(x>X-.291)return true
    if(x<qX||V>p.w-.383)return true
    return !clearOf(x,v,towers,.293)||!clearOf(x,v,offices,.296)
 }
 if(x<p.west+.349||V>p.W-.393)return true
 for(let [u,s] of p.bridges)if(v*s>17.4&&v*s<30.811&&abs(x-u)<16.22){
    const local=x-u
    if(abs(abs(local)-13.394)<1.414)return true
 }
 return false
}
function slab(t,x,X,v,V,y,h,col,skin,d=6.26){
 if(X-x<.017||V-v<.017)return
 const {B,box}=t
 B((x+X)*.5,y-h*.5-.021,(v+V)*.5,X-x,h-.042,V-v,col)
 box(x,X,v,V,skin,y,d)
}
function arrival(t,p){
 const {B,R,G,m,bar,beam,box,sheet,near,fine,far}=t
 const east=X,w=p.W,l=p.w,x=p.west,c=(x+east)*.5,len=east-x
 const wet=p.no===88
 // The heavy concrete deck and the timber and rubber fenders below it.
 if(!wet)B(c,Y-.649,0,len,1.191,w*2,cement)
 else{
    const joist=x=>[(p.west+x)*.5,x-p.west]
    const [a,d]=joist(-11.228)
    B(a,Y-.649,0,d,1.191,2*w,cement)
    for(let s of S)B((east-11.228)*.5,Y-.649,s*(w+doorWidth)*.5,east+11.228,1.191,w-doorWidth,cement)
    B((garage-11.228)*.5,Y-1.119,0,garage+11.228,.278,doorWidth*2,cement)
 }
 if(wet){
    box(x,-11.228,-w,w,m.concrete,Y)
    for(let s of S)box(-11.228,east,min(s*w,s*doorWidth),max(s*w,s*doorWidth),m.concrete,Y)
    const points=[],uv=[],I=[]
    for(let j=0;j<=6;j++){
       const z=mix(-doorWidth,doorWidth,j/6)
       points.push(-11.228,Y,z,garage,ramp88(garage,z),z)
       uv.push(-11.228*.31,z*.31,garage*.31,z*.31)
       if(j){const i=j*2;I.push(i-2,i,i-1,i,i+1,i-1)}
    }
    sheet(points,I,m.pour,uv)
    for(let s of S){
       const z=s*doorWidth
       beam([-11.228,Y-.356,z],[garage,ramp88(garage,z)-.356,z],.115,.717,cement)
       B(-6.337,Y-.514,z,.553,1.017,.303,alloy)
    }
 }else box(x,east,-w,w,m.concrete,Y)
 // Deep shadows under the fascia leave the piles legible against water.
 if(far){
    B(c,.448,0,len,2.167,w*2-.071,0x403c39)
    return
 }
 for(let s of S){
    const side=w*s
    B(c,1.511,side,len,.452,.149,0x67584b)
    B(c,1.191,side,len,.251,.087,0x3c3c36)
    B(c,2.455,side,len,.096,.109,0x837260)
    B(c,Y+.036,side-s*.135,len,.123,.253,0xb7ab92)
    const bays=round(len/4.536)
    for(let j=0;j<bays;j++){
       const u=east-len*(j+.489)/bays
       if(near){
          R(u,-.379,side-1.081*s,u,1.724,side-1.081*s,.526,0x463e36,6)
          R(u,.628,side-1.081*s,u,.807,side-1.081*s,.543,slate,6)
       }
       if(j%3===0||j===bays-1){
          const y=2.188
          B(u,1.61,side+s*.173,.932,2.143,.323,0x292621)
          B(u,y,side+s*.347,.352,.762,.073,yellow)
          B(u,y-.168,side+s*.39,.223,.157,.024,black)
          if(near){
             B(u,Y+.074,side-s*.679,.846,.141,.579,rust)
             R(u,Y+.107,side-s*.672,u,Y+.451,side-s*.672,.143,yellow,7)
             B(u,Y+.441,side-s*.675,.716,.156,.272,yellow)
          }
       }
    }
    // Diagonal safety stripe, broken at the bollards.
    if(wet){
       line(t,x+.49,s*(w-2.403),east-.067,s*(w-2.403),.106,Y+.014,0xe4b55e)
       if(near)for(let a=x+.985;a<east-2.49;a+=1.375){
          const bright=(floor(a*4.71)%3===0)?0xbca165:0xdab66b
          line(t,a,s*(w-2.275),a+1.826,s*(w-.377),.087,Y+.016,bright)
       }
       for(let j=0;j<9;j++){
          const a=east-12.761-j*34.411
          B(a,.972,side+.447*s,5.679,1.733,1.147,black)
          B(a,.972,side+1.022*s,5.085,1.401,.371,0x242422)
          for(let k=0;k<6;k++)B(a-2.524+k*.988,1.248,side+1.18*s,.446,1.333,.303,iron)
       }
    }
 }
 B(c,.197,0,len-.614,1.978,w*2-5.113,0x292929)
 B(x-.024,1.749,0,.162,.387,w*2,0x69523c)
 for(let s of S){
    B(x+.143,Y+.046,s*(w*.5),.272,.116,w,greige)
    for(let j=0;j<4;j++){
       const z=s*(j+.359)*w*.251
       B(x-.107,1.554,z,.573,2.658,.761,0x403b36)
       B(x-.396,1.943,z,.044,.291,.777,yellow)
    }
 }
}
function mainFloors(t,p){
 const {B,m,bar,beam,far,near,box}=t
 const west=p.end,east=X,w=p.w,span=east-west,c=(west+east)*.5,wet=p.no===88
 const mid=(D+Y)*.5
 if(!wet){
    B(c,mid,0,span,D-Y,w*2-.234,0xbbbbb7)
    B(c,(D+p.h)*.5,0,span,p.h-D,2*w-1.291,p.no===92?0x657178:0x16232c)
    return
 }
 const work=near?m.carpet:0x383f46
 const band=(u,v,a,b,mat=work)=>slab(t,u,v,a,b,D,.487,0x7b7973,mat,3.641)
 band(west,stairsU,-w,w)
 band(stairsX,east,-w,w)
 band(stairsU,stairsX,-w,stairsZ-stairW)
 band(stairsU,stairsX,stairsZ+stairW,-stairsZ-stairW)
 band(stairsU,stairsX,-stairsZ+stairW,w)
 B((west+qX)*.5,mid-.21,0,qX-west,D-Y-.524,w*2-.237,0xcccac0)
 B(qX-.018,mid,0,.312,D-Y,2*w-.072,0xe1e1dc)
 if(!far){
    // Recessed white ceiling slats and services in the check-in hall.
    B(c,p.h-.892,0,span-.174,.204,w*2-.851,0x6c6d68)
    for(let i=0;i<28;i++){
       const x=east-4.292-i*10.811
       B(x,p.h-1.313,0,.309,.685,w*2-.962,0x87847c)
       if(!near)continue
       for(let s of S){
          B(x-5.386,p.h-1.677,s*5.091,8.463,.117,.151,white)
          B(x-5.386,p.h-1.743,s*5.091,8.391,.031,.101,m.lamp)
          B(x-5.386,p.h-1.522,s*12.203,9.873,.672,.683,alloy)
          for(let j of S)bar([x,p.h-1.422,s*10.467],[x+j*4.924,p.h-1.874,s*10.467],.061,iron,5)
       }
    }
    B(west+9.05,(p.h+D)*.5,0,.234,p.h-D,2*w-.113,cream)
    B(west+9.191,D+2.814,0,.072,5.536,19.014,m.green)
    text(t,24,west+9.239,D+3.784,0,13.676,.85,half)
 }
}
function facade(t,p,side){
 const {B,m,bar,beam,patch,near,fine,far}=t
 const west=p.end,east=X,h=p.h,w=p.w,n=p.no===92?55:56,b=(east-west)/n,L=east-west
 const z=w*side,axis=side>0?0:pi,c=(east+west)*.5,wet=p.no===88
 const height=h-D,top=h-1.641,bottom=D+1.541
 B(c,D-.507,z,L,.952,.518,ivory)
 const openings=wet&&side<0?[[west,glassDoor-gap],[glassDoor+gap,east]]:[[west,east]]
 for(let [a,b] of openings)B((a+b)*.5,D+.778,z,b-a,1.408,.429,white)
 B(c,h-1.241,z,L,1.147,.604,white)
 B(c,h-.531,z,L,.424,.731,ivory)
 if(far){
    B(c,(top+bottom)*.5,z-.273*side,L,top-bottom,.154,0x202c31)
    return
 }
 for(let [a,b] of openings)B((a+b)*.5,D+.674,z+side*.241,b-a,.131,.112,silver)
 B(c,h-.664,z+side*.358,L,.123,.097,0x8f9697)
 B(c,h-1.859,z+.119*side,L,.141,.145,gun)
 B(c,Y+.183,z,L,.347,.215,0x9c9d99)
 const wall=h-1.932
 for(let i=0;i<=n;i++){
    const x=west+i*b,post=i===0||i===n?.471:.331
    const hue= i%7===2?0xd5d3c8:i%6===0?white:ivory
    const cut=wet&&side<0&&abs(x-glassDoor)<gap+.331
    if(!cut)B(x,(h+Y)*.5-.183,z,post,h-Y-.356,.621,hue)
    else B(x,(D+Y)*.5-.177,z,post,D-Y-.351,.621,hue)
    if(near&&!cut){
       B(x-.106*side,D+3.193,z+.334*side,.054,6.321,.048,0xa6adaa)
       B(x,Y+.323,z+.034*side,.531,.631,.674,greige)
    }
    if(i===n)continue
    const u=x+b*.5,wide=b-.382
    if(wet){
       const gate=side<0&&abs(u-glassDoor)<b*.762
       if(gate){
          const segment=(a,b)=>{
             if(b-a>.093)B((a+b)*.5,(D+wall)*.5,side*glassV,b-a,wall-D,.125,near?m.glass:m.green)
          }
          segment(x,min(x+b,glassDoor-gap-.212))
          segment(max(x,glassDoor+gap+.212),x+b)
       }else{
          const mat=near?m.glass:i%6===1||i%7===3?0x152531:0x1f2d30
          B(u,(wall+D)*.5,side*glassV,b,wall-D,.091,mat)
          B(x,(wall+D)*.5,side*glassV,.109,wall-D,.193,0x747d7a)
          B(u,D+2.214,side*glassV,b,.128,.166,iron)
       }
       // Visible through the open upper bays from the museum flight deck.
       if(!gate)B(u,D+1.668,z-side*.159,wide,.069,.066,silver)
       if(!gate){
          B(u,D+1.588,z-side*.159,wide,.022,.036,alloy)
          B(u,D+1.4,z-side*.159,.037,.591,.042,silver)
       }
    }else if(p.no===92||i%7===0){
       B(u,(wall+bottom)*.5,z-.267*side,wide,wall-bottom,.087,p.no===92?0xa3aba9:0x6b7777)
       B(u,(wall+bottom)*.5,z-.206*side,.085,wall-bottom,.062,cement)
    }
    const shutter=wet?i%7===1||i%9===0||i===n-3:i%8===0
    const d=D-Y-1.476
    const masked=p.no===92||(!shutter&&i%5===1)
    B(u,Y+3.084,z-side*.08,wide+.096,6.153,.301,masked?0xbbbab2:0xd2d3cd)
    if(shutter){
       const w2=wide*.432,y=Y+.204,h2=Y+(i%2===0?3.149:4.773)
       B(u,(h2+y)*.5,z+side*.097,w2*2+.082,h2-y+.127,.067,0x7c807e)
       patch([[u-w2,y,z+side*.151],[u+w2,y,z+side*.151],[u+w2,h2,z+side*.151],[u-w2,h2,z+side*.151]],
          m.gate,[0,0,1,0,1,1,0,1],side<0)
       if(near){
          for(let s of S)B(u+s*w2,(y+h2)*.5,z+side*.17,.082,h2-y+.091,.074,0x929795)
          B(u,h2+.023,z+side*.186,w2*2+.163,.139,.117,alloy)
          B(u,Y+.411,z+side*.171,w2*2,.079,.092,slate)
       }
    }else if(i%4===0){
       B(u-.663*side,Y+1.353,z+side*.128,1.069,2.627,.104,0x808481)
       B(u-.663*side,Y+1.352,z+side*.19,.931,2.546,.042,0x929690)
       if(near){
          B(u-.651*side,Y+1.98,z+side*.234,.618,.584,.067,m.green)
          B(u-.273*side,Y+1.093,z+side*.237,.077,.294,.063,alloy)
       }
    }
    if(i%2===1){
       B(u-.261,Y+4.863,z+.133*side,.541,.244,.179,iron)
       B(u-.261,Y+4.782,z+.229*side,.422,.076,.044,0xc0ba99)
    }
    if(i%5===0)B(x+.416,(D+Y)*.5,z+.185*side,.086,d+1.447,.106,0x8e918a)
 }
}
function pierWest(t,p){
 const {B,m,bar,far,near}=t
 const x=p.end,h=p.h,w=p.w
 B(x,(h+Y)*.5+.036,0,.386,h-Y-.113,2*w,0xe5e6df)
 B(x-3.428,Y+4.125,0,6.641,8.23,w*1.831,0xd6dbd9)
 if(far)return
 B(x-.284,h-.564,0,.34,1.115,2*w+.224,white)
 B(x-3.591,Y+8.31,0,6.907,.213,w*1.867,white)
 B(x-6.798,Y+1.144,0,.135,2.247,w*1.824,alloy)
 text(t,(p.no-88)*.5,x-6.901,Y+4.386,0,9.483,7.33,-half)
 for(let i=-3;i<=3;i++){
    const z=i*4.559
    B(x-.269,h-3.658,z,.201,3.837,4.174,0x879591)
    B(x-.357,h-3.646,z,.141,3.665,4.019,0x3f5557)
    if(near)for(let j of S)B(x-.426,h-3.641,z+j*.81,.071,3.739,.064,slate)
 }
}
function roof(t,p){
 const {k,T,B,R,m,bar,beam,box,near,far}=t
 const west=p.end,w=p.w,h=p.h,len=X-west,c=(X+west)*.5
 // The parking roof surface is a dedicated mesh so staged and disposed
 // buildings can release exactly their own parked vehicles.
 B(c,h-.326,0,len,.594,2*w,0x939492)
 const slots=[]
 if(near&&k.world?.motion?.v?.lot){
    const geo=new T.BufferGeometry(),d=6.836
    geo.setAttribute('position',new T.Float32BufferAttribute([west,h,-w,west,h,w,X,h,w,X,h,-w],3))
    geo.setAttribute('uv',new T.Float32BufferAttribute([west/d,-w/d,west/d,w/d,X/d,w/d,X/d,-w/d],2))
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,m.pour)
    mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false
    mesh.castShadow=mesh.receiveShadow=true
    k.parent.add(mesh)
    k.phases(function parkingLot(){
       const dispose=k.world.motion.v.lot(slots)
       if(dispose)geo.addEventListener('dispose',dispose)
    })
 }else box(west,X,-w,w,m.pour,h,6.836)
 B(west+4.381,h+1.332,0,8.637,2.723,2*w-.318,p.no===88?0x5c8598:0x9da4a1)
 B(west+4.376,h+2.736,0,8.805,.193,2*w+.096,0x848c8d)
 for(let s of S){
    const z=s*(w-.129)
    B(c,h+.434,z,len,1.061,.265,ivory)
    if(far)continue
    B(c,h+.978,z,len+.118,.076,.331,alloy)
    B(west+8.921,h+1.418,s*6.922,.131,2.466,12.887,0x43484a)
    B(west+8.994,h+1.424,s*6.927,.046,2.341,12.625,gun)
 }
 for(let [x,z,l,v,angle=0] of vents(p)){
    t.G(x,h,z,angle,()=>{
       const big=v>2
       B(0,.544,0,l*2,1.093,v*2,0x969894)
       B(0,1.113,0,l*2+.041,.088,v*2+.034,0x535b59)
       if(far)return
       if(big){
          B(0,2.056,0,l*1.504,1.872,v*1.418,0xb4b4ab)
          B(0,3.044,0,l*1.548,.161,v*1.458,0x545e61)
          for(let s of S){
             B(0,2.056,s*v*.731,l*1.423,1.359,.094,slate)
             for(let i=0;i<6;i++)B(0,1.508+i*.211,s*v*.738,l*1.416,.094,.159,alloy)
          }
          for(let j=0;j<3;j++){
             const u=l*.448*(j-1)
             R(u,3.082,0,u,3.297,0,l*.189,0x222d30,11)
             circle(t,u,3.316,0,l*.195,.078,alloy,20)
             for(let i=0;i<6;i++){
                const a=i*tau/6
                B(u+sin(a)*l*.09,3.335,cos(a)*l*.09,.207,.075,l*.162,iron,a+.394)
             }
          }
          if(near)for(let s of S){
             rail(t,-l,s*v,l,s*v,1.133,1.133,1.129,alloy,2.354,false)
             rail(t,s*l,-v,s*l,v,1.133,1.133,1.129,alloy,2.354,false)
          }
       }else for(let j=0;j<3;j++){
          const u=(j-1)*l*.622
          R(u,1.14,0,u,1.248,0,.738,alloy,10)
          R(u,1.262,0,u,1.321,0,.562,gun,10)
       }
    })
 }
 if(far||p.no===92)return
 const R88=p.no===88,anchors=roofBoxes.get(p.no)
 for(let j=0;j<4;j++){
    const s=j%2?-1:1,z=s*(j<2?13.518:2.956),sign=j===0||j===3?1:-1
    const first=R88?-297.539:-66.643,last=j<2?-21.676:-67.914
    let n=0
    for(let i=0,x=first;x<last;x+=3.479,i++){
       if(!clearOf(x,z,anchors,3.268))continue
       const dir=sign*.562+(s===1?0:pi)
       const dx=sin(dir),dz=cos(dir)
       if(near||R88)line(t,x-3.093*dx-1.429,z-3.093*dz,x+3.093*dx-1.429,z+3.093*dz,.103,h+.014,white)
       if(!near)continue
       B(x+dx*2.377,h+.093,z+dz*2.377,1.754,.186,.154,greige,dir)
       const value=.5+.5*sin(316.737*j+i*6.027+i*i*1.866)
       if(n<(R88?8:4)&&value>(R88?.905:.481)){
          const [X,Z]=world(x,z+p.z)
          slots.push({x:X,z:Z,dir:dir+unit.a,width:2.391,depth:5.231,y:h+.007,elevated:true,follow:false})
          n++
       }
    }
 }
 if(near)for(let x=X-24.585;x>west+12.111;x-=21.575){
    for(let s of S){
       const z=s*8.008
       line(t,x-.894,z,x+1.101,z,.173,h+.03,white)
       for(let d of S)line(t,x+s*.99,z,x+s*.131,z+d*.652,.151,h+.034,white)
    }
 }
}
function eastFace(t,p){
 const {B,m,G,bar,beam,near,far}=t
 const w=p.w,b=p.no===88
 const x=X,h=p.h
 for(let s of S){
    const z=s*(doorWidth+w)*.5
    B(x,(h+Y)*.5,z,.235,h-Y,w-doorWidth,0xc1b9a7)
    B(x+.122,(h+D)*.5,z,.063,h-D-1.179,w-doorWidth-.316,m.green)
    if(!far){
       const W=w-doorWidth
       B(x+.056,2.541,z,.189,.841,W,0x827c71)
       upright(t,x,(D+Y)*.5,z,W-.014,D-Y+.018,half,.133)
       upright(t,x,Y+.288,z,W-.031,.614,half,.155,m.concrete)
       const entrance=8+(p.no-88)/2
       B(x+.163,Y+2.816,z,.047,4.713,4.471,0x1b4852)
       text(t,entrance-8,x+.219,Y+2.977,z,3.401,2.932,half)
       text(t,6,x+.224,Y+1.389,z,3.863,.264,half)
       const v=s*(doorWidth+1.987)
       B(x+.194,Y+1.367,v,.181,2.694,1.655,slate)
       B(x+.282,Y+1.327,v,.094,2.563,1.511,0x838885)
       B(x+.347,Y+1.811,v,.068,.586,.859,m.green)
       B(x+.348,Y+.31,v,.046,.413,1.477,gun)
       B(x+.384,Y+1.072,v+.411,.041,.311,.043,silver)
       plate(t,37,x+.231,Y+3.342,v,2.842,.341,half,navy)
       for(let j=0;j<6;j++){
          const u=z+s*4.273
          B(x+.167,Y+1.699+j*.189,u,.096,.141,2.754,j%2?slate:gun)
          B(x+.247,Y+1.673+j*.189,u,.199,.037,2.819,alloy,0,0,-.351)
       }
       for(let j of S){
          const a=z+2.331*j
          B(x+.174,Y+2.859,a,.089,4.877,.087,slate)
          B(x+.213,Y+2.959,a,.157,.114,.128,alloy)
       }
       B(x+.396,Y+5.182,z,.659,.193,W-.241,iron)
       B(x+.569,Y+5.056,z,.107,.087,W-.592,m.lamp)
       B(x+.168,Y+5.563,z,.191,.5,W-.212,0x264956)
       text(t,4,x+.281,Y+5.562,z,W-1.533,.403,half)
    }
    B(x+.047,h+.46,z,.231,.941,w-doorWidth+.124,greige)
    if(!far)for(let i=0;i<6;i++){
       const v=mix(doorWidth+.134,w-.177,i/5)*s
       B(x+.161,(h+D)*.5,v,.183,h-D-1.014,.104,alloy)
    }
 }
 B(x+.034,h-.481,0,.394,.967,w*2,white)
 B(x+.031,D-.362,0,.368,.778,w*2,ivory)
 if(!b){
    B(x+.016,(h+Y)*.5,0,.227,h-Y,doorWidth*2,0x66716d)
    return
 }
 for(let y of [Y,D]){
    B(x-.039,y+4.809,0,.292,3.311,doorWidth*2+.047,0x374047)
    if(far)continue
    plate(t,y===Y?12:13,x+.147,y+3.744,0,5.282,.842,half)
    for(let s of S){
       B(x+.043,y+1.637,s*(doorWidth-.216),.239,3.284,.22,alloy)
       B(x+.052,y+1.581,s*(doorWidth-.524),.141,3.119,.529,m.glass)
       B(x+.077,y+1.581,s*(doorWidth-.766),.122,3.163,.086,slate)
       B(x-.019,y+1.016,s*(doorWidth-.132),.426,2.091,.246,amber)
    }
 }
}
function elevator(t,p){
 const {B,R,m,near,far,G}=t
 for(let [x,z,w,d] of towers){
    const s=Math.sign(z),h=p.h+3.281,y0=z<0?Y:Y+.018
    B(x,(h+y0)*.5,z,2*w,h-y0,2*d,0x827262)
    B(x,h+.074,z,w*2+.204,.199,d*2+.215,alloy)
    B(x,h+.651,z,4.059,1.039,3.891,slate)
    if(far)continue
    plate(t,8+(p.no-88)*.5,x+w+.077,p.h+1.692,z,4.913,.969,half)
    for(let j of S){
       B(x+j*(w-.26),h+1.212,z,.401,2.338,.399,iron)
       B(x+j*(w-.26),h+2.374,z,.192,.121,.192,m.lamp)
    }
    G(x,0,z-d*s,s>0?pi:0,()=>{
       for(let [floor,y] of liftStops){
          B(0,y+1.269,.047,2.122,2.541,.19,slate)
          for(let j of S){
             B(j*.487,y+1.222,.157,.958,2.442,.104,alloy)
             B(j*.483,y+.143,.222,.946,.143,.051,silver)
             B(j*1.096,y+1.29,.102,.095,2.608,.181,white)
             B(j*1.212,y+1.423,.082,.121,.46,.116,slate)
             if(near)for(let k of S)R(j*1.212,y+1.408+k*.067,.131,j*1.212,y+1.41+k*.067,.147,.032,k===1?m.lamp:alloy,7)
          }
          B(0,y+2.564,.123,2.294,.122,.23,white)
          plate(t,39+floor,.013,y+2.337,.267,.313,.319,0,iron)
          plate(t,15,0,y+2.914,.121,3.277,.421,0,navy)
          plate(t,11+floor,2.737,y+1.989,.112,2.546,.456,0,sea)
       }
    })
 }
}
function terminal(t,p){
 const {k}=t
 k.phases(function quay(){arrival(t,p);mainFloors(t,p)},
    function north(){facade(t,p,-1)},function south(){facade(t,p,1)},
    function west(){pierWest(t,p);eastFace(t,p)},
    function lifts(){elevator(t,p)},function cars(){roof(t,p)},
    ...p.bridges.map((_,i)=>function boardingGate(){gangway(t,p,i)}))
 if(p.no===88&&!t.far)k.phases(function transfer(){staircase(t);escalator(t)},function foyer(){arrivalHall(t,p)},function hall(){passengers(t,p)})
}
function gangway(t,p,j){
 const {B,R,G,m,near,far,bar,beam,patch,box}=t
 const [x,s]=p.bridges[j],z=passLane*-s,d=passWidth
 const active=j===3,M=active?passEnd:x-10.501,N=active?glassDoor:x+10.425
 const left=x-13.394,right=x+13.394
 const h=x=>bridgeY(x-(N-glassDoor)),upper=passH+3.19,top=17.966
 // White wheeled gantries carry the two galleries. Their raised legs
 // leave the service lane and bollards visible underneath.
 for(let a of [left,right]){
    for(let q of S){
       const v=z+q*3.608
       B(a,Y+.649,v,.871,1.1,2.796,white)
       B(a,(Y+top)*.5,v,.422,top-Y,.448,ivory)
       B(a,top-.211,v,.894,.756,.871,white)
       if(far)continue
       B(a,Y+.863,v,.911,.204,2.902,silver)
       for(let u of S){
          R(a-.543,Y+.363,v+u*.644,a+.541,Y+.363,v+u*.644,.367,black,8)
          R(a-.58,Y+.371,v+u*.644,a+.57,Y+.371,v+u*.644,.187,alloy,8)
          beam([a,Y+.851,v+u*.966],[a,Y+2.081,v],.131,.223,alloy)
          beam([a,Y+3.994,v],[a,Y+6.506,v+u*.978],.148,.164,white)
       }
       B(a,top+.437,v,.554,.363,.568,slate)
    }
    B(a,top,z,.671,.381,8.117,white)
    B(a,D-.314,z,.552,.637,8.299,white)
    if(near)for(let u of S){
       B(a+u*.297,D-1.346,z,.172,2.883,1.484,slate)
       for(let i=0;i<9;i++)B(a+u*.397,D-2.592+i*.307,z,.061,.038,1.397,alloy)
    }
 }
 for(let s0 of S){
    const v=z+s0*2.896
    B(x,D-.43,v,27.112,.338,.224,white)
    if(far)continue
    B(x,D-2.493,v,27.071,.161,.153,ivory)
    for(let i=0;i<13;i++){
       const u=mix(left,right,i/13),U=mix(left,right,(i+1)/13)
       beam([u,D-(i%2?.407:2.49),v],[U,D-(i%2?2.491:.406),v],.15,.135,white)
    }
 }
 const floor=(a,b,y,Y)=>{
    const points=[[a,y,z-d],[a,y,z+d],[b,Y,z+d],[b,Y,z-d]]
    patch(points,m.grit,[0,0,0,.911,(b-a)*.311,.911,(b-a)*.311,0])
    beam([a,y-.141,z],[b,Y-.141,z],d*2,.247,alloy)
 }
 floor(M-d,M+2.17,passH,passH)
 floor(M+2.17,N-2.17,passH,D)
 floor(N-2.17,N+d,D,D)
 slab(t,N-d,N+d,min(s*p.w,z-s*d),max(s*p.w,z-s*d),D,.232,gun,m.grit)
 const lip=s*(active?-passLip:p.W-.224)
 slab(t,M-d,M+d,min(z+s*d,lip),max(z+s*d,lip),passH,.288,iron,m.grit)
 const aglass=(a,b,A,B,v)=>{
    patch([[a,A+.518,v],[b,B+.518,v],[b,B+2.575,v],[a,A+2.575,v]],active&&near?m.glass:m.green)
    for(let [dy,size,col] of [[.256,.5,white],[1.058,.094,silver],[2.584,.206,ivory]]){
       beam([a,A+dy,v],[b,B+dy,v],.113,size,col)
    }
 }
 for(let q of S){
    const v=z+q*d
    const start=M+(q===s?d:-d),end=N+(q===-s?-d:d)
    const n=round((end-start)/1.693)
    for(let i=0;i<n;i++){
       const x=mix(start,end,i/n),u=mix(start,end,(i+1)/n),y=h(x),Y=h(u)
       if(!far){
          aglass(x,u,y,Y,v)
          B(x,y+1.36,v,.079,2.791,.142,white)
          if(near&&active)bar([x,y+1.023,v-q*.14],[u,Y+1.023,v-q*.14],.031,alloy,5)
       }
    }
    B(end,h(end)+1.36,v,.077,2.716,.127,white)
 }
 for(let [a,y,start,end] of [[M,passH,z+s*d,lip],[N,D,z-s*d,glassV*s]]){
    const width=abs(end-start),v=(end+start)*.5
    for(let u of S){
       B(a+u*d,y+1.551,v,.131,2.036,width,active&&near?m.glass:m.green)
       B(a+u*d,y+.367,v,.184,.759,width,ivory)
       B(a+u*d,y+2.644,v,.182,.211,width,white)
       if(!far){
          B(a+u*d,y+1.414,v,.203,2.649,.092,white)
          B(a+u*d,y+1.031,v,.225,.067,width,alloy)
       }
    }
    B(a,y+2.727,v,d*2+.428,.167,width,white)
 }
 B(M,passH+1.34,z-s*d,d*2,2.696,.133,ivory)
 B(N,D+1.34,z+s*d,d*2,2.696,.133,ivory)
 B(M-d,passH+1.341,z,.166,2.67,d*2,white)
 B(N+d,D+1.341,z,.167,2.669,d*2,white)
 beam([M-d,passH+2.733,z],[M+2.17,passH+2.733,z],d*2+.226,.182,white)
 beam([M+2.17,passH+2.733,z],[N-2.17,D+2.733,z],d*2+.226,.182,white)
 beam([N-2.17,D+2.733,z],[N+d,D+2.733,z],d*2+.226,.182,white)
 if(far)return
 for(let u of S){
    B(x,top-.166,z+u*.341,27.008,.344,.143,white)
    B(x,top-.719,z+u*.341,26.822,.163,.112,alloy)
    for(let a of [M,N])bar([a,h(a)+2.639,z+u*.32],[a,top-.157,z+u*.32],.052,gun)
 }
 plate(t,32+j,M,passH+1.612,z-s*(d+.089),2.318,.761,s>0?pi:0,teal)
 plate(t,32+j,N,D+1.703,z+s*(d+.122),2.383,.816,s>0?0:pi,teal)
 if(active){
    if(!L.hudsonLiner){
       rail(t,M-d,lip+.056,M+d,lip+.056,passH,passH,1.099,alloy,1.131)
       plate(t,48,M,passH+1.311,lip+.121,1.346,.342,0,red)
    }
    for(let j=0;j<5;j++){
       const x=mix(M+1,N-1,j/4)
       B(x,h(x)+2.578,z,.069,.038,1.619,m.lamp)
    }
    plate(t,28,N,D+1.953,z+s*(d-.083),2.173,.427,s>0?pi:0,navy)
 }
}
function overhead(t,x,y,z,i,j,sign=1,w=5.628){
 const {B,R,m}=t,a=sign*half
 B(x,y,z,.247,1.044,w,navy)
 for(let u of S)R(x,y+.421,z+u*w*.33,x,U-.909,z+u*w*.33,.022,alloy,5)
 B(x,y-.477,z,.269,.044,w-.059,amber)
 const d=sign*w*.097
 text(t,i,x+.138*sign,y+.019,z-d,w*.74,.612,a)
 text(t,j,x+.139*sign,y+.018,z+sign*w*.382,w*.147,.76,a)
 B(x-.151*sign,y,z,.044,.647,w*.874,0x27394c)
 text(t,21,x-.187*sign,y+.028,z,w*.56,.501,-a)
}
function luggage(t,x,y,z,r){
 const {B,R,G,near}=t
 const colors=[0x576479,0x7b3829,0x3a4b4f,0x1a222d,0x355261,0x65484f]
 const d=.399+r()*.123,H=.461+r()*.267,depth=.217+r()*.091
 G(x,y,z,(r()-.5)*.773,()=>{
    const col=colors[floor(r()*colors.length)]
    B(0,H*.5+.074,0,d,H,depth,col)
    B(0,H*.5+.066,depth*.5-.074,d+.018,H+.011,.021,black)
    B(0,H+.089,0,.183,.041,.081,iron)
    B(0,H+.108,0,.116,.032,.049,slate)
    if(!near)return
    for(let j=0;j<6;j++)B((j-2.5)*d*.138,H*.5+.066,depth*.5,.012,H*.827,.013,col)
    for(let s of S)B(s*d*.387,.056,0,.044,.079,depth*.777,black)
    if(r()>.438){
       for(let s of S)B(s*.099,H+.29,-.082,.017,.451,.018,silver)
       B(0,H+.521,-.082,.239,.048,.082,black)
       B(.111,H+.474,-.024,.039,.128,.029,r()>.4?red:white)
    }
 })
}
function arrivalHall(t,p){
 const {B,R,m,near,bar,beam,G}=t
 const r=t.k.rng(882125)
 // Porters' desks and baggage staging opposite the lifts.
 const soffit=(a,b,c,d)=>B((a+b)*.5,D-.661,(c+d)*.5,b-a,.147,d-c,0x928f87)
 soffit(-42.161,stairsU,-16.992,16.992)
 soffit(stairsX,-8.271,-16.992,16.992)
 soffit(stairsU,stairsX,-16.992,stairsZ-stairW)
 soffit(stairsU,stairsX,stairsZ+stairW,-stairsZ-stairW)
 soffit(stairsU,stairsX,-stairsZ+stairW,16.992)
 for(let i=0;i<7;i++){
    const x=qX+2+i*5.282
    if(between(x,stairsU-.381,stairsX+.381)){
       B(x,D-.941,0,.418,.591,11.972,ivory)
       for(let s of S)B(x,D-.941,s*13.161,.418,.591,8.215,ivory)
    }else B(x,D-.941,0,.418,.591,34.624,ivory)
    for(let z of [-11.733,0,11.733]){
       B(x,D-1.252,z,.392,.106,4.728,alloy)
       B(x,D-1.318,z,.298,.046,4.683,m.lamp)
    }
 }
 for(let s of S){
    B(-21.881,Y+1.996,s*16.884,31.085,4.142,.353,0xb9ae9a)
    for(let j=0;j<5;j++){
       const x=-38.682+j*6.122
       B(x,Y+1.974,s*16.613,5.843,3.984,.351,0x9a9b91)
       B(x,Y+.784,s*16.385,5.769,1.673,.149,slate)
       B(x,Y+3.161,s*16.393,5.666,1.152,.109,j%2?gun:denim)
    }
    B(-12.683,Y+4.016,s*6.874,4.147,.779,.208,navy)
    for(let v of S)text(t,15,-12.683,Y+4.025,s*6.874+.122*v,3.809,.483,v>0?0:pi)
    for(let x of [-14.381,-10.979])B(x,Y+5.06,s*6.874,.042,1.362,.042,silver)
    B(-18.32,Y+3.769,s*7.519,.229,.911,4.29,sea)
    text(t,13,-18.182,Y+3.792,s*7.519,3.721,.594,half)
    for(let v of S)B(-18.31,Y+4.935,s*7.519+v*1.711,.047,1.662,.052,alloy)
 }
 B(qX+.186,Y+3.075,0,.157,1.936,10.114,sea)
 text(t,24,qX+.291,Y+3.217,0,9.462,.974,half)
 text(t,31,qX+.29,Y+2.498,0,7.116,.472,half)
 for(let [i,[x,z,l,w]] of offices.entries()){
    B(x,Y+.51,z,l*2,1.041,w*2,i?0x566364:0x304454)
    B(x,Y+1.064,z,l*2+.061,.097,w*2+.066,0xd1bf99)
    B(x,Y+.093,z,l*2+.023,.201,w*2+.015,black)
    if(!i){
       plate(t,27,x,Y+.646,z-w-.029,4.611,.583,pi,sea)
       for(let j=0;j<8;j++)luggage(t,x-3.679+j*1.026,Y+1.116,z+.298*(r()-.5),r)
    }else{
       const num=z>0?1:-1
       B(x,Y+1.411,z,.163,.692,.171,black)
       B(x,Y+1.639,z,.158,.423,.663,gun)
       B(x+.102,Y+1.641,z,.019,.376,.591,m.green)
       B(x,Y+2.607,z,.131,.617,3.918,navy)
       text(t,26,x+.073,Y+2.63,z,3.231,.417,half)
       for(let v of S)B(x,Y+1.829,z+v*1.879,.047,1.647,.052,alloy)
       B(x+.069,Y+1.481,z+num*1.316,.243,.723,.321,0x3c4043)
    }
 }
 const tiles=[-36.311,-29.258,-20.763,-13.579]
 for(let i=0;i<tiles.length;i++){
    const x=tiles[i]
    if(near)for(let s of S)line(t,x-.408,s*2.333,x+.233,s*2.333,.031,Y+.014,0xb69052)
 }
}
function checkIn(t,x,z,i){
 const {B,R,m,near,fine,bar,G}=t
 const s=Math.sign(z),a=s>0?pi:0
 G(x,D,z,a,()=>{
    B(0,.498,0,7.119,1.006,1.446,0xa2815d)
    B(0,.132,.046,7.134,.253,1.477,slate)
    B(0,1.069,0,7.149,.136,1.64,0xd6ccba)
    B(0,.763,.739,7.143,.194,.07,0x314555)
    for(let j of S){
       B(j*3.432,.706,0,.237,1.448,1.641,white)
       B(j*1.822,.516,.74,3.292,.391,.074,oak)
       B(j*1.822,.913,.793,3.288,.066,.042,amber)
       if(!near)continue
       B(j*1.822,1.216,.13,.314,.222,.333,slate)
       B(j*1.822,1.464,.17,.721,.388,.063,black,0,.114)
       B(j*1.822,1.464,.209,.647,.331,.022,iron,0,.114)
       B(j*1.199,1.242,.19,.297,.194,.314,0x282e34)
       B(j*1.183,1.344,.166,.191,.021,.203,slate)
       for(let k=0;k<4;k++)B(j*1.815,.341+k*.111,.803,3.218,.017,.037,0x715339)
    }
    B(0,1.894,-.159,.138,1.753,.135,alloy)
    B(0,2.471,0,2.917,.856,.133,navy)
    B(1.132,2.471,.067,.63,.854,.031,sea)
    text(t,25,-.287,2.471,.091,1.91,.414)
    text(t,40+i,1.126,2.471,.109,.448,.542)
 })
}
function waiting(t,x,z,j){
 const {B,R,m,near,fine}=t
 const color=j%5===2?0x36505e:j%3===1?0x323e48:0x3d4f5d
 const L=5.659
 B(x,D+.332,z,2*L,.219,1.177,0x363d45)
 for(let i=0;i<5;i++){
    const a=x-5.064+i*2.519
    B(a,D+.229,z,.096,.443,1.591,alloy)
    B(a,D+.041,z,.106,.073,1.736,black)
 }
 if(!near){
    B(x,D+.738,z,L*2,.577,.268,color)
    B(x,D+.449,z,L*2,.119,1.428,gun)
    return
 }
 for(let s of S){
    B(x,D+.594,z+.198*s,L*2,.071,.27,slate)
    for(let i=0;i<17;i++){
       const u=x+(i-8)*.663
       const col=(i+j*11)%17===6?denim:color
       B(u,D+.456,z+.417*s,.604,.101,.529,col,0,s*.086)
       B(u,D+.803,z+.127*s,.608,.746,.108,col,0,-s*.153)
       B(u,D+1.149,z+.063*s,.612,.077,.119,iron)
       if(i%3===0){
          B(u-.311,D+.524,z+.242*s,.041,.338,.062,alloy)
          B(u-.309,D+.659,z+.4*s,.067,.044,.477,iron)
       }
    }
 }
}
function passengers(t,p){
 const {B,R,G,k,m,near,bar}=t
 const faces=[[-32.807,25,58],[-68.043,28,58],[-102.641,35,60],[-158.641,34,60],[-183.987,32,59],[-271.224,24,58]]
 for(let [x,i,j] of faces)overhead(t,x,D+4.386,0,i,j,1,6.871)
 for(let i=0;i<hallFixtures.length;i+=6){
    k.phases(function service(){
       for(let j=i;j<min(hallFixtures.length,i+6);j++){
          const [x,z,l,w,tag]=hallFixtures[j]
          if(tag==='desk')checkIn(t,x,z,j)
          else waiting(t,x,z,j)
       }
    })
 }
 for(let j=0;j<p.bridges.length;j++){
    const [u,s]=p.bridges[j],x=u+10.425
    plate(t,32+j,x,D+3.771,s*(glassV-.257),3.711,.976,s>0?pi:0,sea)
    if(j!==3){
       B(x,D+1.075,s*(glassV-.146),3.288,2.074,.097,0x5e7278)
       B(x,D+1.107,s*(glassV-.217),2.878,1.873,.082,m.green)
       if(near)for(let d of S)B(x+.173*d,D+1.017,s*(glassV-.281),.055,.677,.106,silver)
    }else{
       for(let d of S)B(x+d*(gap+.089),D+1.771,s*glassV,.136,3.569,.223,alloy)
       B(x,D+3.142,s*glassV,3.634,.223,.229,gun)
    }
 }
 if(!near)return
 for(let j=0;j<18;j++){
    const u=-88.231-j*11.286
    for(let s of S){
       const x=u-.171+(j%3)*.457,z=s*3.426
       line(t,x-.491,z,x+.492,z,.018,D+.018,0x96773b)
       B(x,D+.013,z,.026,.034,.304,0x987b4d)
    }
 }
}
const speed=.571,riderY=x=>mix(Y,D,clamp((stairsX-x)/(stairsX-stairsU)))
function escalatorHook(k){
 if(!k.shared||k.shared.pier88)return
 const [X,Z]=world((stairsX+stairsU)*.5,A-stairsZ)
 k.shared.pier88=true
 ;(k.escalators||=[]).push(function ridePier88(x,z,eye,dt,translate){
    const dx=x-X,dz=z-Z
    if(dx*dx+dz*dz>43.263||eye<Y+1.3||eye>D+1.982)return false
    const u=dx*unit.c-dz*unit.s+(stairsX+stairsU)*.5,v=dx*unit.s+dz*unit.c
    const up=v<0
    if(abs(v)<.17||abs(v)>stairW-.225)return false
    if(up?!between(u,stairsU-.368,stairsX):!between(u,stairsU,stairsX+.368))return false
    if(abs(riderY(u)+1.655-eye)>.29)return false
    const delta=(up?-1:1)*min(dt,.12)*speed
    translate(unit.c*delta,-unit.s*delta)
    return true
 })
}
function escalator(t){
 const {B,R,m,T,k,bar,beam,patch,near}=t
 if(!m.belt){
    const belt=m.belt=new T.MeshStandardMaterial({vertexColors:true,roughness:.527,metalness:.236})
    belt.userData.noShadow=true
    belt.customProgramCacheKey=()=> 'Pier88Escalator'
    belt.onBeforeCompile=s=>{
       s.uniforms.beltClock=k.time||{value:0}
       s.vertexShader='uniform float beltClock; varying vec2 carpet88;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float rise88=${((D-Y)/stairN).toFixed(8)};
          float advance88=sign(uv.x)*fract(beltClock*${(speed/step).toFixed(8)});
          transformed.xz+=vec2(${-unit.c},${unit.s})*(advance88*${step});
          transformed.y=clamp(transformed.y+advance88*rise88,${Y+.003},${D+.003});
          carpet88=vec2(uv.y+advance88,dot(transformed.xz,vec2(${unit.s},${unit.c})));
       `)
       s.fragmentShader='varying vec2 carpet88;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          if(carpet88.x<.01||carpet88.x>${stairN-.015})discard;
          float tooth88=carpet88.y*74.;
          float m88=1.-smoothstep(.076,.451,fwidth(tooth88));
          outgoingLight*=.904+.194*m88*sin(6.28318*tooth88);
          #include <opaque_fragment>
       `)
    }
 }
 for(let side of S){
    const z=-stairsZ+side*stairW*.501,L=z-stairW*.441,H=z+stairW*.441
    const p=[],u=[],I=[],rgb=[],c=new T.Color()
    const strip=(j,a,J,b,col)=>{
       const i=p.length/3,X=stairsX-j*step,x=stairsX-J*step
       p.push(X,a,L,X,a,H,x,b,H,x,b,L)
       I.push(i,i+2,i+1,i,i+3,i+2)
       u.push(-side,j,-side,j,-side,J,-side,J)
       c.set(col)
       for(let k=0;k<4;k++)rgb.push(c.r,c.g,c.b)
    }
    for(let j=-1;j<=stairN;j++){
       const y=mix(Y,D,j/stairN),h=mix(Y,D,(j+1)/stairN)
       strip(j,y,j,h,0x373b3f)
       strip(j,h,j+.079,h,0xe4b940)
       strip(j+.079,h,j+1,h,0x8a8b85)
    }
    t.sheet(p,I,m.belt,u,rgb)
    for(let d of S){
       const h=d<0?D:Y,a=d<0?stairsU:stairsX,x=a+d*.769
       B(a+d*.226,h+.008,z,.456,.016,H-L+.009,slate)
       const clear=side*d<0,sel=clear?mint:0xb84e35
       for(let j of S)beam([x-d*.177,h+.021,z],[x+d*.094,h+.021,z+.193*j],.059,.029,sel)
       beam([x-d*.157,h+.018,z],[x+d*.236,h+.018,z],.086,.027,sel)
    }
 }
 const a=[stairsX,Y],b=[stairsU,D]
 for(let off of [-stairW,0,stairW]){
    const z=-stairsZ+off
    const q=([x,y],h)=>[x,y+h,z]
    beam(q(a,-.326),q(b,-.326),.137,.82,alloy)
    beam(q(a,1.073),q(b,1.073),.092,.058,black)
    beam(q(a,.283),q(b,.283),.117,.412,slate)
    patch([q(a,.404),q(b,.404),q(b,1.072),q(a,1.072)],m.glass)
    for(let [x,y] of [a,b]){
       const d=x===stairsX?1:-1
       B(x+d*.096,y+.078,z,.351,.363,.122,gun)
       bar([x,y+1.073,z],[x+.187*d,y+.977,z],.046,black)
       bar([x+.187*d,y+.977,z],[x+.187*d,y+.177,z],.041,black)
       B(x+d*.154,y+.521,z,.093,.501,.111,alloy)
    }
 }
 beam([stairsX,Y-.312,-stairsZ],[stairsU,D-.312,-stairsZ],stairW*2,.404,gun)
}
function staircase(t){
 const {B,m,beam,bar}=t
 const W=stairW*2,h=(D-Y)/stairN
 for(let j=0;j<stairN;j++){
    const y=Y+(j+1)*h,x=stairsX-step*(j+.5)
    B(x,y-.092,stairsZ,step,.184,W,0xb1ada2)
    B(x+.117,y+.004,stairsZ,.064,.017,W-.123,0x737474)
    for(let s of S)B(x+.119,y+.015,stairsZ+s*(stairW-.128),.056,.01,.146,amber)
 }
 beam([stairsX,Y-.096,stairsZ],[stairsU,D-.096,stairsZ],W,.272,cement)
 for(let s of S){
    const z=stairsZ+s*stairW
    rail(t,stairsX,z,stairsU,z,Y+.085,D+.061,1.076,alloy,1.177,false)
    bar([stairsX,Y+.877,z-s*.11],[stairsU,D+.866,z-s*.11],.023,silver,6)
    beam([stairsX,Y-.1,z],[stairsU,D-.11,z],.059,.358,slate)
    // Tall guards continue across the low end of the stairwell above.
    for(let side of S){
       const v=stairsZ*side+s*stairW
       rail(t,stairsX,v,stairsU,v,D,D,1.203,gun,1.73)
       bar([stairsX,D+1.201,v],[stairsU,D+1.201,v],.038,silver,6)
    }
    rail(t,stairsX,stairsZ*s-stairW,stairsX,stairsZ*s+stairW,D,D,1.199,gun,1.43)
 }
}
// Two storeys of southbound access roadway over the working apron.
// The tight southern curl and its two separated tangencies are legible
// both in OTI and in the view looking up from the museum overpass.
const deckNorth=-514.53,deckTop=-159.609,deckLower=-139.914,roadEast=12.159,topEast=5.238
const driveEnd=-38.894,lowerWest=5.126,driveX=(lowerWest+roadEast)*.5
const innerWidth=2.625,turnStart=topEast-innerWidth,turnEnd=-2.613
const turn=[
 [turnStart,deckTop],[turnStart,-143.137],[turnStart,-131.541],[turnStart,-118.414],[turnStart,-108.313]]
for(let i=1;i<=20;i++)turn.push([-4.756+7.369*cos(i*pi/20),-108.313+7.369*sin(i*pi/20)])
turn.push([-11.651,-111.036],[-10.612,-113.151],[-8.447,-115.934],[-5.826,-118.534],
   [-4.243,-120.173],[-3.124,-122.434],[-2.644,-124.651],[turnEnd,-126.617],
   [turnEnd,-132.117],[turnEnd,deckLower])
const rampControls=[]
for(let z=deckLower;z<driveEnd-.1;z+=4.421)rampControls.push([driveX,z])
rampControls.push([driveX,driveEnd])
function curve(points,w,height){
 let d=0
 const specs=points.map(([x,z],j)=>{
    const a=points[j-1]||points[j],b=points[j+1]||points[j],u=x-a[0],v=z-a[1],l=hypot(u,v),p=b[0]-x,q=b[1]-z,r=hypot(p,q)
    const ax=q/(r||1)+v/(l||1),az=-p/(r||1)-u/(l||1),W=w/hypot(ax,az)
    d+=l
    return {x,z,w,s:d,nx:W*ax,nz:W*az}
 })
 for(let i=0;i<specs.length;i++){
    const pt=specs[i],f=pt.s/d
    pt.h=height(f,pt.z)
    pt.point=(t,y=0)=>[pt.x+t*pt.nx,pt.h+y,pt.z+t*pt.nz]
    if(!i)continue
    const a=specs[i-1],dx=pt.x-a.x,dz=pt.z-a.z
    pt.segment={x:a.x,z:a.z,h:a.h,dx,dz,l2:dx*dx+dz*dz,depth:pt.s-a.s}
 }
 return specs
}
const wrap=curve(turn,innerWidth,(f,z)=>{
 const u=clamp((f-.186)/.801)
 return mix(U,D,u*(.771+.229*u*(3-2*u)))
})
const drive=curve(rampControls,(roadEast-lowerWest)*.5,(f,z)=>mix(D,ground(driveX,driveEnd)-.093,
   clamp((f-.129)/.871)))
const curves=[wrap,drive]
function projectLane(a,b,c,pa,pb,pc){
 const u=b[0]-a[0],v=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2],det=u*V-v*U
 return {x:a[0],z:a[2],y:a[1],s:pa,dx:V/det,dz:-U/det,ex:-v/det,ez:u/det,
    dh:b[1]-a[1],eh:c[1]-a[1],dr:pb-pa,er:pc-pa,lo:min(a[2],b[2],c[2]),hi:max(a[2],b[2],c[2])}
}
for(let lane of curves){
 lane.patches=[]
 for(let j=1;j<lane.length;j++){
    const a=lane[j-1],b=lane[j],w=a.w+.164,d=w/a.w
    const A=a.point(-d),B=a.point(d),C=b.point(d),D=b.point(-d)
    lane.patches.push(projectLane(A,B,C,-w,w,w),projectLane(A,C,D,-w,w,-w))
 }
}
function deckSample(x,z,y){
 if(z<deckTop-.48||z>driveEnd+.347||x< -15.641||x>12.521)return null
 for(let lane of curves){
    if(lane===wrap&&x>topEast+.19||lane===drive&&x<lowerWest-.199)continue
    for(let p of lane.patches){
       if(z<p.lo-.004||z>p.hi+.004)continue
       const u=x-p.x,v=z-p.z,a=u*p.dx+v*p.dz,b=u*p.ex+v*p.ez
       if(a<-.00004||b<-.00004||a+b>1.00004)continue
       const h=p.y+a*p.dh+b*p.eh
       if(abs(y-h)>1.093||abs(y-h)>.49&&lane===drive&&z>driveEnd-9)continue
       return {lane,h,side:p.s+a*p.dr+b*p.er,w:lane[0].w}
    }
 }
 return null
}
const columnRows=[]
for(let z=-505.947;z<-142;z+=13.868){
 if(piers.some(p=>abs(p.z-z)<13.467))continue
 for(let x of [-4.731,4.133,11.214])columnRows.push([x,z])
}
const waitingGate=z=>piers.some(p=>abs(z-p.z)<doorWidth-.271)
const rampJoin=([x,w])=>x>=w+.259&&x<=roadEast-.259
function accessFloor(x,z,eye){
 const y=eye-1.655
 if(x>=X-.001&&between(z,deckNorth,deckTop)&&x<=topEast&&abs(y-U)<1.046)return U
 if(x>=X-.001&&between(z,deckNorth,deckLower)&&x<=roadEast&&abs(y-D)<1.053)return D
 const sample=deckSample(x,z,y)
 if(sample&&abs(sample.side)<sample.w+.073)return sample.h
 return approachFloor(x,z,y)
}
function accessBlock(x,z,eye){
 const y=eye-1.655
 if(z<deckNorth-.269||z>driveEnd+.388||x<X-.492&&z<deckTop-.5)return false
 if(x>X-.3&&x<topEast+.317&&between(z,deckNorth-.309,deckTop+.021)&&abs(y-U)<1.14){
    if(z<deckNorth+.379)return true
    if(z>deckTop-.411&&abs(x-turnStart)>innerWidth-.391)return true
    if(x>topEast-.399||x<X+.393&&!waitingGate(z))return true
    return false
 }
 if(x>X-.293&&x<roadEast+.344&&between(z,deckNorth-.337,deckLower+.042)&&abs(y-D)<1.182){
    if(z<deckNorth+.411)return true
    if(z>deckLower-.463&&abs(x-turnEnd)>innerWidth-.41&&!rampJoin([x,lowerWest]))return true
    if(x>roadEast-.418||x<X+.393&&abs(z-A)>=doorWidth-.287)return true
    for(let [u,v] of columnRows)if(abs(x-u)<.824&&abs(z-v)<.854&&u<10)return true
    return false
 }
 const q=deckSample(x,z,y)
 if(q){
    if(q.lane===drive&&z>driveEnd-2.702)return false
    return abs(q.side)>q.w-.436
 }
 if(y<5.351){
    for(let [u,v] of columnRows)if(abs(x-u)<.872&&abs(z-v)<.899)return true
    if(x< X+.151&&x>X-.291&&!waitingGate(z)&&z<deckLower)return true
 }
 return false
}
function ribbon(t,lane){
 const {B,R,m,bar,beam,patch,near,far}=t
 const exit=lane===drive
 for(let j=1;j<lane.length;j++){
    const a=lane[j-1],b=lane[j],p=a.point,q=b.point
    const strip=(u,v,h,c,reverse=false)=>{
       patch([p(u,h),p(v,h),q(v,h),q(u,h)],c,[0,a.s*.173,1,a.s*.173,1,b.s*.173,0,b.s*.173],reverse)
    }
    strip(-1,1,0,m.pour,true)
    if(exit&&j%2)strip(-.012,.012,.024,white,true)
    strip(-1,1,-.813,cement)
    for(let s of S){
       const edge=s*.984,outside=s*.884
       const p0=p(edge,-.836),q0=q(edge,-.836),p1=p(edge,.839),q1=q(edge,.839)
       patch([p0,p1,q1,q0],greige,null,s<0)
       patch([p(outside,.027),q(outside,.027),q(outside,.839),p(outside,.839)],0x9d9588,null,s<0)
       patch([p(edge,.859),q(edge,.859),q(outside,.859),p(outside,.859)],ivory,null,s>0)
       if(far)continue
       beam(p(.654*s,-.903),q(.654*s,-.903),.268,.563,cement,.034)
       bar(p(s*.961,.83),q(s*.961,.83),.046,alloy)
       strip(s*.791-.013,s*.791+.013,.022,s===1?white:0xe2b758,true)
       if(j%5===2)B(...p(.909*s,.946),.143,.231,.153,amber)
       if(exit)continue
       if((j===3||j===8||j===20||j===27)&&!far){
          R(...p(.712*s,-.601),...p(.712*s,-a.h+.321),.399,0x787769,8)
       }
    }
    if(j%6===2&&!far){
       const f=a.point(.942,.83),top=a.point(.942,5.755),end=a.point(.521,5.749)
       bar(f,top,.061,0x485157)
       bar(top,end,.054,iron)
       B(...end,.532,.109,.25,slate)
       B(end[0],end[1]-.057,end[2],.426,.048,.222,m.lamp)
    }
 }
}
function parapet(t,x,y,z,u,v,h=.987){
 const {B,beam,bar,far}=t
 beam([x,y+.334,z],[u,y+.334,v],.273,h-.137,0xb2a999)
 beam([x,y+h-.201,z],[u,y+h-.201,v],.326,.167,greige)
 if(far)return
 bar([x,y+h-.108,z],[u,y+h-.108,v],.037,slate,5)
}
function stripLights(t,x,y,z,s){
 const {B,m}=t
 B(x,y+2.746,z,.107,5.527,.122,0x454f53)
 B(x+s*.571,y+5.501,z,1.173,.122,.133,iron)
 B(x+s*1.079,y+5.516,z,.784,.186,.342,slate)
 B(x+s*1.109,y+5.413,z,.68,.044,.284,m.lamp)
}
function viaduct(t){
 const {k,m,B,R,far,near,bar,beam}=t
 for(let [y,east,end] of [[D,roadEast,deckLower],[U,topEast,deckTop]]){
    slab(t,X,east,deckNorth,end,y,1.049,0x817e71,m.concrete)
    parapet(t,east-.117,y,deckNorth,east-.117,end)
    parapet(t,X,y,deckNorth,east,deckNorth)
    if(y===D){
       parapet(t,X,y,end,turnEnd-innerWidth,end)
       parapet(t,turnEnd+innerWidth,y,end,lowerWest,end)
    }else parapet(t,X,y,end,turnStart-innerWidth,end)
    let last=deckNorth
    for(let p of piers.slice().reverse()){
       const opening=p.no===88||y===U
       const edge=opening?doorWidth:0
       if(opening){
          parapet(t,X+.139,y,last,X+.139,p.z-edge)
          last=p.z+edge
       }
    }
    parapet(t,X+.139,y,last,X+.139,end)
    if(far)continue
    upright(t,east,y-.489,(end+deckNorth)*.5,end-deckNorth,1.028,half,.049)
    upright(t,X,y-.496,(end+deckNorth)*.5,end-deckNorth,1.035,-half,.051)
    B(east+.084,y-.479,(end+deckNorth)*.5,.128,.142,end-deckNorth-.233,alloy)
    for(let z=deckNorth+8.661;z<end-2.113;z+=13.868){
       B(east+.114,y-.335,z,.167,1.689,.117,slate)
       B(east+.24,y-.614,z,.164,.124,.266,iron)
       B(east+.171,y-.086,z,.081,.107,.207,silver)
       B((X+east)*.5,y-1.139,z,east-X-.117,.436,.383,0x958b7a)
       if(near)for(let j=0;j<3;j++){
          const x=X+2.494+j*4.396
          if(x>east-1.269)continue
          B(x,y-1.701,z,.444,.201,1.879,gun)
          B(x,y-1.816,z,.284,.049,1.691,m.lamp)
       }
    }
    for(let x=X+1.017;x<east-.105;x+=4.268)B(x,y-1.227,(deckNorth+end)*.5,.427,.787,end-deckNorth-.346,0x777871)
    for(let z=deckNorth+7.133;z<end-1.86;z+=7.381){
       for(let x=X+4.093;x<east-1.017;x+=4.343){
          if(abs(z-A)<21.417)continue
          line(t,x,z,x,z+3.894,.092,y+.018,0xcfcbc1)
       }
    }
    for(let z=deckNorth+7.927;z<end-7.031;z+=20.334){
       stripLights(t,east-.189,y,z,-1)
       if(y===U)stripLights(t,X+.191,y,z,1)
    }
    for(let s of S){
       const dx=s===1?east-.506:X+.501
       line(t,dx,deckNorth+.334,dx,end-.573,.088,y+.016,s>0?white:0xd6aa5e)
    }
    for(let [x,z] of columnRows){
       if(x>east-.3)continue
       const h=y===U?D:ground(x,z)-.29
       B(x,(y+h-1)*.5,z,.952,y-h-1,1.11,0xa19886)
       B(x,y-1.691,z,1.417,1.211,1.52,greige)
       B(x,h+.472,z,1.27,1.018,1.461,0x837f74)
       B(x,h+1.011,z,1.219,.176,1.36,amber)
       if(near){
          for(let a of [0,half,pi,-half])upright(t,x,(h+y)*.5,z,abs(cos(a))<.44?1.086:.941,y-h-2.032,a,abs(cos(a))<.44?.579:.499)
          for(let a of [1.167,2.091,3.72])B(x+.498,h+a,z,.064,.069,1.134,0x8f897e)
          B(x+.549,h+1.941,z,.088,.683,.727,0x38515d)
          text(t,22,x+.614,h+2.125,z,.642,.154,half)
          text(t,58,x+.608,h+1.842,z,.252,.277,half)
       }
       if(near)for(let d of S)beam([x,y-3.316,z],[x,y-1.207,z+2.478*d],.612,.618,0x948d81)
    }
 }
 if(!far){
    for(let p of piers){
       const z=p.z
       // East-facing place markers and individual boarding portals.
       for(let s of S){
          const v=z+s*11.211
          B(roadEast+.082,D+.173,v,.453,2.007,8.662,sea)
          text(t,8+(p.no-88)*.5,roadEast+.326,D+.246,v,7.755,1.684,half)
          B(roadEast+.126,D-.856,v,.387,.123,8.675,amber)
          if(near){
             for(let j of S)B(roadEast+.172,D+.153,v+j*4.013,.071,2.077,.104,alloy)
          }
       }
       for(let j of S){
          B(roadEast-.712,2.717,z+j*6.418,.381,2.042,.423,0x545c59)
          B(roadEast-.712,3.769,z+j*6.418,.417,.114,.443,yellow)
       }
    }
    B(topEast-.107,U+.413,-269.816,.553,1.976,35.677,0x304d57)
    text(t,4,topEast+.194,U+.489,-269.816,32.717,1.816,half)
 }
 k.phases(function spiral(){ribbon(t,wrap)},function avenue(){ribbon(t,drive)})
}
const roadCuts=[[-167.641,-.0265],[-327.191,-.002],[-487.247,.0173]]
function approachFloor(x,z,y){
 if(x<-3.467||x>=16.215||y>4.913)return null
 if(x< -1.037&&z>=A-doorWidth&&z< -166.577)return ground(x,z)-.102
 for(let [q,d] of roadCuts)if(abs(z-q-d*(x-24.54))<2.379)return ground(x,z)-.101
 return null
}
function approach(t){
 const {B,R,m,bar,beam,patch,near,far}=t
 const curb=(x,z,h=0)=>[x,ground(x,z)-.102+h,z]
 const meet=x=>roadCuts[0][0]+roadCuts[0][1]*(x-24.54)-2.379
 for(let i=0;i<9;i++){
    const a=garage,b=-1.037,f=j=>mix(A-doorWidth,meet(a),j/9),g=j=>mix(A-doorWidth,meet(b),j/9)
    patch([curb(a,f(i)),curb(a,f(i+1)),curb(b,g(i+1)),curb(b,g(i))],m.pour,[0,i*.27,0,(i+1)*.27,.71,(i+1)*.27,.71,i*.27])
 }
 if(!far){
    for(let z of [A+5.762,A+6.735,A-4.128]){
       const [x,y]=curb(-1.358,z)
       R(x,y,z,x,y+.829,z,.113,iron,9)
       R(x,y+.649,z,x,y+.793,z,.126,amber,9)
       R(x,y+.829,z,x,y+.851,z,.111,alloy,9)
    }
    for(let j=0;j<4;j++){
       const x=-2.841+j*.467
       beam(curb(x,A+5.489,.023),curb(x,A+6.62,.023),.163,.016,white)
    }
 }
 // Fill and mark only the curb return west of the shared Greenway.
 for(let [z,d] of roadCuts){
    const point=(x,v,h=0)=>{
       const b=z+d*(x-24.54)+v
       return [x,ground(x,b)-.101+h,b]
    }
    for(let x=garage;x<16.208;x+=1.016){
       const X=min(x+1.016,16.21),v=2.379
       patch([point(x,-v),point(x,v),point(X,v),point(X,-v)],m.grit,[x*.191,-.519,x*.191,.519,X*.191,.519,X*.191,-.519])
       if(x< -1.5||far)continue
       const a=x+.08,b=min(X-.091,a+.516)
       patch([point(a,-2.136,.023),point(a,2.136,.023),point(b,2.136,.023),point(b,-2.136,.023)],0xdad5c5)
    }
 }
}
parking.push([-5.988,15.321,deckNorth,-37.871])
owner('cruiseAccess','Manhattan Cruise Terminal · Viaduct',0,-275,33.813,490.691,25.127,[],{
 paint,path:accessFloor,block:accessBlock,
 make:t=>t.k.phases(function roads(){viaduct(t)},function zebra(){approach(t)})
})
const board=(key,y,route)=>{(paths[key]||=[]).push([y,route.map(([x,z])=>[x,z+A])])}
board(key88,Y,[[-12.136,-.422],[-20.085,-.296],[-30.131,-1.102],[-35.41,-.542],[-38.914,-4.591],[-39.63,-12.53]])
board(key88,D,[[-14.326,.912],[-28.992,1.149],[-45.091,.679],[-63.322,-.211],[-75.422,-1.543],[-84.319,-2.069],[-95.219,-1.525],[-103.913,-.963]])
board(key88,D,[[-110.256,-11.023],[-127.644,-9.714],[-161.128,-10.333],[-185.348,-11.232],[-195.177,-10.716]])
board(key88,D,[[-144.642,2.035],[-132.141,1.219],[-118.196,.644],[-99.334,1.717],[-88.469,2.085],[-83.227,3.538],[-82.348,10.123],[-56.229,10.537]])
board(key88,D,[[-276.39,-2.412],[-232.714,-1.593],[-206.427,-1.645],[-172.264,-.785]])
for(let p of piers){
 const x=(p.west+garage)*.5,key=p.key
 parking.push([p.west,garage,p.z-p.W,p.z+p.W])
 owner(key,'Manhattan Cruise Terminal · Pier '+p.no,x,p.z,garage-p.west+2,p.W*2+8,p.h+5.114,p.bins,{
    paint,path:(x,z,eye)=>quayPath(p,x,z-p.z,eye),
    block:(x,z,eye)=>quayBlock(p,x,z-p.z,eye),
    make:t=>t.G(0,0,p.z,0,()=>terminal(t,p))
 })
}
const c=L[key88],center=c.access.x
const init88=c.init
c.init=(k,b)=>{init88(k,b);escalatorHook(k)}
c.lifts=[]
for(let [fromFloor,y,landingLabel] of liftStops){
 for(let [toFloor,Y,name] of liftStops){
    if(fromFloor===toFloor)continue
    for(let s of S){
       const x=liftX-center,z=callZ*s
       c.lifts.push({x,z,y,fromFloor,toFloor,name,bank:'Pier 88',cabin:'pier88',building:'Pier 88',
          landingLabel,deckLabel:name,r:1.287,duration:2.771+.129*abs(Y-y),
          to:{x,z,y:Y,yaw:s>0?0:pi,pitch:-.068,fov:66}})
    }
 }
}
window.CruiseTerminal={piers,liftStops,liftX,callZ,Y,D,U,A,stairsX,stairsZ,stairsU,step,stairW,stairN,glassDoor,passEnd,passLane,passLip,passH,bridgeY,wrap,drive,deckNorth,deckTop,deckLower,turnStart,turnEnd,driveX,driveEnd,roadCuts}
})()
