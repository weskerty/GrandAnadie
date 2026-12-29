'use strict'
// The public gallery circuit, with the two parallel stairs shown on
// the 2018 LPC plan. Measurements in metres from the Cloisters datum.
// A wall span describes both its renderable masonry and every opening.
;(()=>{
const {PI,min,max,abs,hypot,sqrt,sin,cos,atan2,ceil,floor}=Math,H=PI/2,tau=2*PI,D=[-1,1]
const U=5.68,L=.85,P=3.06,F=1.655,M=(U+L)*.5
const ochre=0xae805a,oak=0x633e29,wood=0x412b21,iron=0x2e2c29,steel=0x787777,black=0x171814,
  brass=0xb28339,gilt=0xc39656,gold=0xd6ab54,mulberry=0x682f2d,rose=0xaa7f67,clay=0xaa5c39,
  linen=0xd6c5a7,ivory=0xe3d7bc,chalk=0xd7d1bd,stone=0xae997f,ash=0x826f5d,shadow=0x645447,
  cream=0xfff9e4,white=0xf4e9cd,leaf=0x55633e,copper=0x67806d,lapis=0x233f62,bronze=0x725037
const y0=-12.98,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const inside=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d
const radius=(x,z,a,b,r)=>abs(x-a)<r&&abs(z-b)<r&&(x-a)**2+(z-b)**2<r*r
const levels=[L,U],lift=[6.791,-18.146]
const lifts=levels.map((y,i)=>({
 building:'The Met Cloisters',bank:'The Met Cloisters',cabin:'cloisters',
 x:lift[0],z:lift[1],y,r:1.318,fromFloor:i+1,toFloor:2-i,
 name:i?'Gardens and treasury':'Galleries',duration:2.519,
 to:{x:lift[0],z:lift[1],y:levels[1-i],yaw:PI,pitch:.049,fov:68}
}))
// Top and bottom flights are side by side. The turn occupies the entire
// landing against the outside wall. The upper landing is offset toward
// the stair to prevent a 4.83 m jump while turning around the newel.
const stairs=[
 {a:-18.257,b:-20.164,c:-25.477,d:-27.351,z:12.434,width:2.719},
 {a:10.149,b:11.803,c:17.274,d:19.042,z:16.788,width:2.786}
]
const stairAt=(q,x,z)=>z>=q.z&&z<q.z+2*q.width&&x>=min(q.a,q.d)&&x<=max(q.a,q.d)
const stairY=(q,x,z)=>{
  const t=sat((x-q.b)/(q.c-q.b))
  return mix(z<q.z+q.width?U:L,M,t)
}
const ramp={top:-.258,bottom:13.822,last:16.267,x:13.672,l:10.392,r:17.204}
const rampY=(x,z)=>mix(x>ramp.x?P:L,(L+P)*.5,sat((z-ramp.top)/(ramp.bottom-ramp.top)))
const high=(y=U+F)=>y>5.326
function walk(x,z,y){
 if(x< -33.1||x>20.51||z< -46.31||z>34.98)return null
 if(inside(x,z,10.392,-3.126,17.321,16.27)&&!high(y)&&!(x>16.919&&z< -3.046))return rampY(x,z)
 for(const q of stairs)if(stairAt(q,x,z))return stairY(q,x,z)
 if(inside(x,z,-28.844,-19.977,-17.333,12.437)||
    inside(x,z,-19.981,-36.617,4.102,-9.903)||
    inside(x,z,-17.611,-10.362,1.39,-8.639)||
    inside(x,z,-6.876,-41.164,4.088,-35.23)||
    radius(x,z,-1.591,-40.873,5.174)||
    radius(x,z,-28.86,-14.25,3.892))return U
 if(inside(x,z,-27.676,17.716,-18.215,30.47)||radius(x,z,-22.973,30.417,4.585))return L
 if(x>=4.147&&x<10.408&&z>=-19.844&&z<16.808&&!high(y))return L
 if(inside(x,z,16.842,7.21,20.37,16.81)&&high(y))return U
 if(inside(x,z,-18.313,12.43,4.178,27.443)){
    if(z>21.892)return L
    return high(y)?U:L
 }
 if(inside(x,z,-19.813,10.961,-17.113,17.925))return U
 if(inside(x,z,4.122,16.755,19.26,27.431))return high(y)?U:L
 return null
}
const bands=[],blocks=[],props=[]
const box=(x,y,z,w,h,d,pad=.149)=>blocks.push([x-w*.5-pad,x+w*.5+pad,z-d*.5-pad,z+d*.5+pad,y,y+h])
// Horizontal wall on the X axis, or on Z for side=true. Portals are
// [centre, width, springing, crown, pointedness] in the same local frame.
function wall(side,q,a,b,start,end,d,tone,...portals){
  let cursor=a
  const spans=[]
  function add(l,r){
    if(r<=l+.001)return
    spans.push([l,r])
    const x=(l+r)*.5,s=r-l
    if(side)box(q,start,x,d,end-start,s)
    else box(x,start,q,s,end-start,d)
  }
  for(const p of portals){
    const [at,w]=p
    add(cursor,at-w*.5)
    cursor=at+w*.5
  }
  add(cursor,b)
  bands.push({side,q,a,b,start,end,d,tone,spans,portals})
}
const across=(...a)=>wall(false,...a),along=(...a)=>wall(true,...a)
// Romanesque Hall, Saint-Guilhem and Fuentidueña.
along(3.875,-19.984,-9.951,y0,12.302,.591,'granite',[-15.19,2.692,1.962,1.207])
across(-19.969,-20.009,4.132,y0,12.314,.618,'granite',[-13.137,2.419,2.019,1.221],[-1.586,3.478,2.216,1.622])
along(-19.731,-36.619,-19.942,y0,11.592,.542,'granite')
across(-36.362,-19.967,-6.884,y0,11.536,.511,'granite')
along(-6.864,-41.081,-19.647,y0,13.539,.472,'granite')
along(3.795,-41.072,-20.063,y0,13.53,.608,'granite')
across(-9.396,-17.71,1.478,U,12.318,1.437,'granite',[-8.12,2.587,1.812,1.044])
across(-9.994,1.31,4.16,U,12.309,.596,'granite')
along(-19.743,-19.953,-9.952,y0,12.259,.577,'granite',[-14.29,2.652,2.108,1.295])
// Langon, Pontaut and Early Gothic Hall.
across(-19.628,-28.881,-20.014,y0,11.809,.69,'granite')
along(-28.554,-19.981,17.989,y0,11.821,.671,'granite',[-14.25,6.316,2.177,2.326])
across(-10.243,-28.549,-17.318,y0,11.772,.493,'granite',[-23.416,2.317,1.925,1.013])
across(-.98,-28.6,-17.311,U,11.821,.438,'limestone',[-23.318,2.644,2.308,1.283,.225])
along(-17.781,-10.481,12.449,U,11.843,.617,'granite',[2.07,2.718,1.864,1.144])
along(-27.661,12.451,18.291,U,11.721,.643,'granite')
across(17.928,-28.864,-17.919,U,11.829,.331,'granite')
// Unicorn and Heroes rooms, Mérode Room, Boppard and the south landing.
across(12.586,-18.32,4.165,U,11.472,.321,'plaster',[-13.764,2.252,1.848,.943])
along(-17.917,12.432,21.884,U,11.332,.814,'plaster',[13.841,1.844,2.153,.284])
along(-9.894,12.711,21.83,U,11.462,.31,'plaster',[17.741,2.218,2.228,.544])
across(21.631,-18.312,4.219,U,11.489,.527,'plaster')
along(4.169,12.422,21.896,U,11.746,.58,'granite',[17.457,2.529,2.086,.883])
along(11.68,7.221,16.781,U,12.536,.469,'plaster',[13.36,2.37,2.166,.432])
across(7.441,17.015,20.341,y0,U,.462,'granite')
across(7.441,11.488,20.348,U,11.524,.462,'granite')
along(20.088,7.218,16.826,y0,11.478,.517,'granite')
across(16.98,4.146,20.321,U,12.356,.428,'granite',[7.941,3.616,2.24,1.416,.129])
along(18.997,16.763,27.521,U,12.343,.527,'granite')
across(22.326,4.374,19.122,U,12.319,.466,'limestone',[7.94,3.314,2.233,1.533,.156])
across(27.238,4.134,19.263,U,12.329,.526,'granite')
along(4.373,21.906,27.501,U,12.333,.528,'granite')
// The lower west chapel and treasury.
along(-27.368,18.018,30.392,y0,9.492,.534,'limestone')
along(-18.441,12.415,30.427,L,U-.354,.462,'granite',[24.321,2.343,1.974,1.009])
along(-18.445,17.919,30.422,U-.367,9.529,.465,'limestone')
across(18.099,-27.641,-18.228,L,U+.073,.456,'granite',[-19.731,1.984,1.91,.708])
across(12.633,-27.628,4.186,y0,U-.341,.42,'granite')
along(-27.489,12.164,17.999,y0,U,.581,'granite')
across(20.904,-18.278,4.19,L,U-.329,.471,'granite',[-14.403,2.493,1.959,.918],[-3.398,2.697,1.944,1.173])
along(-9.986,12.736,20.916,L,U-.301,.477,'plaster',[16.643,1.944,2.016,.368])
across(27.167,-18.257,19.227,L,U-.256,.588,'granite',[-7.955,3.609,2.178,1.353],[7.94,3.026,2.156,1.386])
along(4.315,12.427,27.445,L,U-.335,.48,'granite',[24.338,2.661,1.968,1.24])
along(18.994,16.257,27.466,y0,U+.013,.526,'granite')
// Accessible link under the Froville Arcade. The ramp is an interpretation
// of the lower lobby connection and follows the two established deck levels.
along(4.362,-19.842,12.479,L,U-.211,.477,'granite')
across(-19.71,4.098,10.413,y0,U-.19,.463,'granite')
along(10.513,-19.713,-3.129,y0,U-.267,.469,'granite')
along(10.398,-3.139,16.457,L,U-.298,.344,'limestone',[-1.706,2.25,1.863,.634])
across(-3.091,10.316,17.193,L,U-.236,.345,'granite')
along(13.672,-2.937,13.941,L,U-.267,.311,'granite')
along(16.981,-3.243,16.542,.701,U-.152,.482,'granite',[-1.713,2.456,1.827,.399])
across(16.512,10.384,19.245,y0,U-.259,.431,'granite')

const sanctuaries=[[-1.591,-40.873,5.174,PI,U,11.976],[-28.86,-14.25,3.892,-H,U,10.288],[-22.973,30.414,4.591,0,L,9.439]]
for(let [x,z,r,ry,y] of sanctuaries){
 const c=cos(ry),s=sin(ry)
 for(let j=0;j<=20;j++){
    const a=PI*(j/20-.5),u=(r-.217)*sin(a),v=(r-.217)*cos(a)
    box(x+u*c+v*s,y,z-u*s+v*c,r*.143,3.282,r*.143,.168)
 }
}
// The visitor can pass all four sides of each bench. The curatorial
// barriers and the altar steps stop movement at the visible edge.
const benchRows=[
 [-1.932,U,-27.816,3.233,0],[-1.932,U,-24.98,3.233,0],
 [-23.191,U,4.667,3.923,H],[-10.283,U,-13.537,2.382,0],
 [-3.255,U,18.124,3.139,0],[7.875,U,25.413,2.421,0],
 [-3.667,L,24.373,2.612,0],[8.614,L,8.652,3.137,H],
 [-23.129,L,20.183,2.499,0]
]
const relics=[
 [-14.317,L,14.477,3.381,1.187,0],[-14.318,L,18.127,2.583,1.193,1],
 [-6.941,L,16.627,1.75,1.078,2],[-3.817,L,16.655,1.752,1.087,3],
 [.421,L,16.631,1.763,1.086,4],
 [-21.313,U,9.193,1.785,.896,5]
]
const graves=[[-25.395,22.973],[-25.4,26.168],[-20.483,22.524],[-20.493,26.267]]
box(18.224,U,24.746,.662,.608,3.472)
for(let [x,y,z,w,r] of benchRows)box(x,y,z,r?.518:w,.541,r?w:.518)
for(let [x,y,z,w,d] of relics)box(x,y,z,w,2.064,d)
for(let [x,z] of graves)box(x,L,z,1.19,1.37,2.332)
for(let [x,y,z,w,d,h] of [
 [-1.591,U,-39.307,7.887,3.273,.661],
 [-29.749,U,-14.255,3.111,6.13,.433],
 [-22.976,L,30.566,7.766,3.515,.516],
 [19.091,U,12.389,1.149,1.862,1.214],
 [15.769,U,8.109,3.439,.882,1.827],
 [16.616,U,15.824,3.267,.924,1.657],
 [-13.322,U,-28.583,7.531,9.079,.51],
 [15.126,U,-19.64,3.774,3.588,2.573]
])box(x,y,z,w,h,d)
// Raised planting beds, stone seats, reveals and projecting window sills.
for(let s of D)for(let t of D){
  box(-8.12+s*3.467,U,2.07+t*3.996,4.07,.74,4.947,.038)
  box(-8.12+s*9.051,U,2.07+t*4.837,.633,1.101,6.026)
}
for(let x of [-16.171,-11.062,-8.721,-5.894,1.762])box(x,U,-18.918,.768,1.762,.684)
for(let s of D)for(let t of D){
 box(-8.12+3.569*t,U,2.07+7.18*s,5.475,1.066,.591)
 box(-8.12+6.18*s,U,2.07+4.144*t,.592,1.063,6.209)
}
for(let x of [5.687,10.674])box(x,U,8.314,.962,2.327,2.103)
for(let [x,y,z,w,h,d] of [
 [15.914,U,7.862,7.734,.458,.252],[-4.841,U,21.193,3.558,1.188,.271],
 [-1.591,U,-40.108,9.122,.511,3.69],[10.017,L,1.725,.228,1.883,1.028],
 [-14.532,U,-10.567,5.979,1.494,.651],[-27.962,U,5.308,.429,1.133,10.798],
 [11.996,U,9.842,.398,.343,4.644],[11.996,U,15.54,.398,.343,1.95],[19.686,U,11.969,.39,.42,8.978],
 [15.925,U,16.27,7.612,.41,.31],[11.694,U,26.72,9.482,1.04,.466],
 [11.977,U,-10.464,10.138,2.26,.998],[16.615,U,1.618,.426,2.113,10.499],
 [-26.843,L,24.105,.511,1.372,10.474]
])box(x,y,z,w,h,d)
for(let x of [-26.117,-20.418])for(let z of [-7.248,-4.345])box(x,U,z,.764,4.773,.761)
for(let x of [-27.569,-18.61])box(x,U,-5.671,.41,.541,8.287)
for(let s of D){
 const q=s>0?stairs[1]:stairs[0],v=q.z+q.width
 box((q.a+q.c)*.5,L,v,abs(q.a-q.c),5.242,.138,.176)
 if(q===stairs[0])box((q.b+q.d)*.5,U,q.z,abs(q.b-q.d),1.161,.163,.173)
 if(q===stairs[1])box(q.a,U,v+q.width*.5,.189,1.1,q.width)
}
for(let [x,z,w,d] of [
 [-2.929,13.253,12.854,.083],[-9.455,14.687,.091,3.352],[-9.454,19.992,.092,2.153],
 [3.512,14.51,.084,2.244],[3.519,19.925,.085,2.175],
 [-2.878,20.813,12.843,.087],[-16.038,13.187,1.80,.071],[-11.589,13.187,2.164,.071],
 [-13.688,20.883,6.386,.073],[-10.386,14.744,.073,3.329],
 [-10.387,19.772,.073,2.227]
]){
   props.push([x,z,w,d]);box(x,U,z,w,d>.5?1.13:1.11,d)
}
function block(x,z,y=U+F){
 if(x< -33.7||x>20.63||z< -46.52||z>35.11)return false
 for(const q of stairs){
   if(!stairAt(q,x,z))continue
   const side=q.c>q.b?1:-1,turn=(x-q.c)*side
   if((z<q.z+.381||z>q.z+2*q.width-.329)&&(q.c>q.b||x<=q.b))return true
   if(turn<.12&&abs(z-q.z-q.width)<.246)return true
   if((x-q.b)*side<0&&abs(stairY(q,x,z)+F-y)>.876)return true
 }
 if(z>=26.531&&z<=26.939&&!high(y)&&x<2.317&&x> -17.991&&abs(x+7.955)>1.626)return true
 for(let [a,b,r,ry,h] of sanctuaries){
   if(abs(x-a)>r||abs(z-b)>r||abs(y-F-h)>1)continue
   if((x-a)*sin(ry)+(z-b)*cos(ry)>0&&hypot(x-a,z-b)>r-.996)return true
 }
 if(!high(y)&&inside(x,z,17.043,7.056,20.344,16.796))return true
 if(x>16.658&&x<17.431&&abs(z+1.706)<1.567&&high(y))return true
 if(x>10.973&&x<18.983&&z>22.106&&z<26.932&&!high(y))return true
 if(x>=-18.367&&x<4.353&&z>=21.9&&z<=27.473&&high(y))return true
 if(x< -18.377&&x> -27.615&&z>18.011&&z<30.491&&high(y))return true
 if(x> -27.683&&x< -19.913&&z>10.841&&z<12.445&&!high(y))return true
 if(x> -26.911&&x< -20.183&&z>11.992&&z<12.432&&high(y))return true
 if(x>=10.362&&x<=16.929&&z>=ramp.top&&z<=ramp.bottom&&!high(y)){
   if(abs(x-ramp.x)<.414||abs(x-ramp.l)<.442||abs(x-ramp.r)<.617)return true
 }
 const feet=y-F
 for(const [a,b,c,d,h,H] of blocks)if(x>a&&x<b&&z>c&&z<d&&H>feet+.217&&h<feet+1.902)return true
 return false
}
const essentials={
 levels,lift,stairs,ramp,U,L,P,M,walk,block,lifts
}
function open(g){
 const {k,T,group,box:B,rod:R,slab,orb,cylinder,opening,arc,pair,vault,panel,wall:rise,stairs:flight,
   lamp,colonnade,granite,limestone,terracotta,paving,fire,marble,mesh}=g
 const {art,timber,plaster,piece,tile,label,title,hanging,inset,light,mural,triptych,book}=window.CloisterWorks.bind(g)
 const mats={granite,limestone,plaster}
 const dark=0x483427,rnd=k.rng(411528)
 const floorAt=(x,u,z,v,y,m=paving,t=.29)=>slab(x,u,z,v,y,m,y-t)
 const arch=(u,z,y,w,s,h,d,point=.13)=>{
   const r=w*.5
   for(const sign of D){
      // Spandrel from the actual curve up to a level spring stone.
      const q=sign*(d*.5+.013),a=arc(u,y+s,z+q,r,h,0,point,16)
      pair(limestone,a,a.map(([x])=>[x,y+s+h+.023,z+q]),sign>0,w,h)
      const b=arc(u,y+s,z+q*1.05,r,h,0,point,16)
      const c=arc(u,y+s,z+q*1.05,r,h,.183,point,16)
      pair(ash,b,c,sign<0,w,.2)
      for(let j=0;j<16;j++){
        const mix=(a,b)=>a.map((t,i)=>t*.944+b[i]*.056)
        const f=mix(b[j],b[j+1]),t=mix(b[j+1],b[j]),F=mix(c[j],c[j+1]),T=mix(c[j+1],c[j])
        const k=sign*.081
        for(let v of [f,t,F,T])v[2]+=k
        pair(j%4===1?stone:linen,[f,t],[F,T],sign<0)
        pair(ash,[f,t],[b[j],b[j+1]],sign<0)
        pair(stone,[F,T],[c[j],c[j+1]],sign>0)
      }
   }
   pair(limestone,arc(u,y+s,z-d*.5,r,h,0,point,16),arc(u,y+s,z+d*.5,r,h,0,point,16),false,w*1.67,d)
   for(let t of D){
      const x=u+t*(r+.092)
      B(x,y+s*.5,z,.193,s,d+.16,limestone)
      B(x,y+s,z,.327,.113,d+.264,linen)
      B(x,y+.147,z,.256,.294,d+.259,stone)
   }
 }
 function bandsAt(first,last){
    for(let i=first;i<min(last,bands.length);i++){
       const {side,q,start,end,d,tone,spans,portals}=bands[i]
       const mat=mats[tone],h=end-start
       group(side?q:0,0,side?0:q,side?-H:0,()=>{
          for(let [l,r] of spans)B((l+r)*.5,(start+end)*.5,0,r-l,h,d,mat)
          for(let [u,w,s,r,p] of portals){
             const y=i===bands.length-2?P:start<.8?U:start
             if(start<y-.001)B(u,(y+start)*.5,0,w,y-start,d,mat)
             const base=y+s+r-.008
             if(end>base)B(u,(end+base)*.5,0,w,end-base,d,mat)
             arch(u,0,y,w,s,r,d,p??0)
          }
       })
    }
 }
 function rail(x,z,X,Z,y,h=.755,r=.016,tint=bronze,n=1){
    R(x,y+h,z,X,y+h,Z,r,tint,6)
    for(let i=0;i<=n;i++){
      const u=mix(x,X,i/n),v=mix(z,Z,i/n)
      cylinder(u,y,v,r*1.327,h+.061,tint,6)
      cylinder(u,y+.012,v,r*3.421,.031,tint,8)
    }
 }
 function support(x,y,z,w,h,d,m=limestone){
   B(x,y+h*.504,z,w,h,d,m)
   B(x,y+.111,z,w+.147,.222,d+.139,stone)
   B(x,y+h-.113,z,w+.173,.186,d+.161,linen)
 }

 function spine(){
   // Upper exit and half landing faces leave the lower flights free.
   floorAt(-19.993,4.083,-36.62,-20.08,U)
   floorAt(-6.836,4.062,-41.056,-36.62,U)
   floorAt(-19.993,3.624,-20.08,-10.011,U)
   floorAt(-17.662,1.33,-10.011,-8.68,U)
   floorAt(-28.867,-19.993,-19.975,-10.011,U)
   floorAt(-28.867,-17.583,-10.011,12.434,U)
   floorAt(-18.257,4.17,12.434,21.896,U,timber)
   floorAt(-18.292,4.175,12.438,27.405,L)
   floorAt(-27.622,-18.292,17.883,30.419,L)
   floorAt(4.175,10.392,-19.862,27.405,L)
   floorAt(10.392,19.249,22.36,27.405,L)
   floorAt(17.22,20.349,7.213,16.788,U,timber)
   floorAt(4.17,10.149,16.788,21.896,U)
   floorAt(4.17,10.149,21.896,22.36,U)
   floorAt(10.149,11.803,16.788,19.574,U)
   floorAt(4.17,19.207,22.36,27.406,U,timber)
   // Exposed basement masonry at the north gables and western face.
   for(let [a,b,c,d,y] of [[-6.956,4.116,-41.023,-40.461,U],[-19.961,-6.756,-36.63,-35.977,U],
    [-27.715,-18.321,17.925,30.344,L],[-18.321,19.239,20.26,27.478,L],[-20.169,-17.494,12.437,17.949,L],
    [17.021,20.337,7.172,16.743,L],[17.063,19.242,16.743,20.272,L],[4.21,16.912,-19.866,12.488,L]]){
      slab(a,b,c,d,y-.209,granite)
   }
   // Short vaulted link from the court to the main gallery. Close the
   // reveals outside the visible portal instead of leaving roof gaps.
   B(-8.105,11.371,17.047,20.6,.287,9.241,granite)
   B(-6.942,5.186,24.469,22.865,.359,5.921,limestone)
   B(-7.441,5.694,24.583,21.751,.222,5.905,0x717774,0,.127)
   B(-7.446,8.533,21.774,21.782,5.62,.279,granite)
   B(1.811,8.586,21.938,4.792,5.729,.262,limestone)
   B(-8.162,5.439,27.317,20.427,.21,.342,stone)
   B(12.239,6.163,16.847,1.017,1.129,.44,granite)
   // The three main galleries receive independent coffers and trusses.
   B(-1.556,13.487,-30.527,10.884,.268,21.187,timber)
   B(-8.176,12.254,-14.953,23.609,.201,10.034,timber)
   B(-23.197,11.783,-1.078,11.456,.271,37.805,timber)
   B(-22.954,9.424,24.295,9.326,.25,12.473,limestone)
   B(-22.943,7.381,17.946,9.591,3.916,.153,limestone)
   B(11.837,12.164,22.214,14.892,.326,10.763,timber)
   B(15.966,11.282,12.054,8.6,.347,9.865,timber)
   // A thinner display wall replaces the packed service bay at the
   // back of the late Gothic gallery.
   
   B(15.736,9.124,7.605,7.811,6.728,.278,granite)
   B(14.229,11.997,11.976,6.37,1.642,9.477,granite)
   B(11.724,12.228,11.951,.621,2.284,9.587,granite)
   B(18.118,11.622,16.82,2.164,1.733,.323,granite)
   for(let j=0;j<6;j++){
     const x=-15.88+j*3.293
     B(x,6.228,27.182,.136,1.788,.643,limestone)
     B(x,6.91,26.901,.26,.218,.583,linen)
   }
 }
 function flights(){
   for(const [i,q] of stairs.entries()){
      const {a,b,c,d,z,width:w}=q,s=c>b?1:-1,ang=s*H
      const t=z+w,r=z+2*w,span=(A,B,z,v,y)=>floorAt(min(A,B),max(A,B),z,v,y)
      const len=abs(b-c)
      if(i===0)span(a,b,z,t,U)
      span(i===1?10.392:a,b,t,r,L)
      span(c,d,z,r,M)
      flight(b,z+w*.5,ang,U,M,len,w,15)
      flight(c,z+w*1.5,-ang,M,L,len,w,15)
      B((a+c)*.5,(L+U)*.5,t,abs(a-c),U-L,.117,limestone)
      B((b+c)*.5,(U+M)*.5+.461,t,hypot(len,U-M),.866,.126,limestone,0,0,-s*atan2(U-M,len))
      B((a+b)*.5,U+.435,t,abs(b-a),.873,.146,limestone)
      R(a,U+.89,t,b,U+.89,t,.046,bronze)
      R(b,U+.89,t,c,M+.89,t,.046,bronze)
      for(let j=0;j<=4;j++)cylinder(mix(b,c,j*.25),mix(U,M,j*.25)-.077,t,.027,.965,bronze,7)
      if(!i){
        B((c+a)*.5,M+.268,q.z,abs(c-a),U-M+.528,.246,granite)
        B((b+d)*.5,U+.466,q.z,abs(d-b),.932,.213,limestone)
        B((b+d)*.5,U+.968,q.z,abs(d-b),.113,.283,stone)
        B((a+b)*.5,U-.156,q.z,abs(b-a),.318,.264,paving)
        lamp(d+.176,M+2.025,t)
      }else{
        rail(a,t,a,r,U,.926,.04,bronze,4)
        B(a,U-.274,t+w*.5,.126,.563,w,limestone)
        B((a+c)*.5,U-.304,r,abs(a-c),.641,.143,limestone)
        lamp(d-.473,M+2.008,t)
        B((a+b)*.5,U-.731,t-w*.5,abs(b-a),1.362,w,granite)
      }
      
      for(let j=0;j<3;j++){
        const x=b+(c-b)*(j+.5)/3,u=M+.281+(i===1?.41:0)
        
        if(i===0)continue
        B(x,U+3.636,t,.092,.497,w*1.947,wood)
        B(x,U+3.34,t,.182,.179,w*1.937,oak)
      }
   }
 }
 function lowerLink(){
   const {l,x,r,top:t,bottom:b,last:e}=ramp
   const half=(L+P)*.5
   floorAt(l,x,-3.113,t,L)
   floorAt(x,17.333,-3.113,t,P)
   floorAt(l,r,b,e+.159,half)
   for(const [a,c,y] of [[l,x,L],[x,r,P]]){
      const rx=-atan2(half-y,b-t),dy=-.117
      B((a+c)*.5,(half+y)*.5+dy*cos(rx),(b+t)*.5+dy*sin(rx),c-a,.234,hypot(b-t,half-y),paving,0,rx)
      for(const u of [a+.226,c-.25]){
        const h=.889,n=7
        R(u,y+h,t,u,half+h,b,.032,oak)
        for(let j=0;j<=n;j++){
           const v=mix(t,b,j/n)
           cylinder(u,mix(y,half,j/n)-.034,v,.018,.918,bronze,6)
        }
      }
      for(let z of [2.187,8.234,14.156])lamp((a+c)*.5,5.074,z)
   }
   
   title(31,17.406,4.394,.155,H,.751)
   title(27,16.241,4.119,-2.854,0,.693)
   title(29,9.981,2.411,1.725,-H,.811)
   for(let y of levels){
     group(6.802,y,-19.385,0,()=>{
       B(0,1.316,0,2.046,2.631,.22,wood)
       for(let t of D){
         B(t*.397,1.098,.131,.776,2.191,.116,bronze)
         B(t*.38,1.099,.201,.63,1.921,.044,oak)
         for(let v of [-1,1])B(t*.382+v*.226,1.107,.226,.026,1.761,.021,gilt)
         B(t*.884,1.189,.167,.173,2.373,.224,limestone)
       }
       B(0,2.319,.194,1.977,.195,.265,linen)
       B(0,2.851,.043,.387,.159,.199,iron)
       orb(.004,2.83,.16,.047,.048,.017,fire)
       B(1.122,1.172,.007,.173,.281,.103,bronze)
       orb(1.123,1.17,.07,.048,.051,.023,fire)
       label(31,0,2.551,.174,.766)
       B(0,.012,.739,2.03,.022,1.223,0x5e3930)
     })
   }
   for(let j=0;j<8;j++){
     const z=-16.142+4.058*j
     B(7.477,5.274,z,5.81,.242,.245,limestone)
     if(j===4)continue
     lamp(5.004,3.333,z)
   }
   title(28,9.932,2.451,15.615,-H,.792)
   title(26,4.627,2.357,-13.408,H,.842)
 }

 function apse(x,z,r,y,h,m,a=0,gothic=false){
   const [, , ,ry,f]=sanctuaries[x< -26?1:x< -13?2:0]
   const n=gothic?4:12,outer=r-.227,inner=r-.516
   group(x,0,z,ry,()=>{
     const c=new T.CylinderGeometry(r,r,f-y,2*n,1,false,-H,PI)
     k.add(c,m,new T.Matrix4().makeTranslation(0,(y+f)*.5,0),PI*r,f-y)
     k.add(new T.ConeGeometry(r+.392,2.37,n*2,1,true),terracotta,
      new T.Matrix4().makeTranslation(0,h+1.089,0),tau*r,r)
     k.add(new T.CylinderGeometry(r+.037,r+.037,.27,n*2,1,true),stone,
      new T.Matrix4().makeTranslation(0,h-.141,0),tau*r,.26)
     const alt=x< -26
     for(let j=0;j<n;j++){
       const t=(j+.5-n*.5)*PI/n,R=outer*cos(PI/(2*n)),span=2*outer*sin(PI/(2*n))
       group(0,0,0,t,()=>{
          B(0,(h+f)*.5,R,span+.173,h-f,.52,m)
          B(0,h-.401,R+.268,span+.352,.198,.163,stone)
          B(0,f+.294,R-.211,span+.093,.59,.39,limestone)
          if(gothic){
            opening(0,R+.282,f+1.214,2.231,4.719,1.811,.142,.373,ivory,true)
            B(0,f+3.491,R+.439,.112,4.883,.155,white)
            for(let s of D){
              pair(white,arc(.531*s,f+5.984,R+.413,.394,.912,0,.369),arc(.531*s,f+5.984,R+.413,.394,.912,.124,.369))
              light(.584*s,f+1.22,R-.276,.887,4.773,PI,s<0?13:14,2.289)
            }
            light(0,f+6.026,R-.278,1.369,1.335,PI,18,1.743,0,.097)
            B(0,f+3.774,R-.309,.146,5.713,.167,limestone)
            B(0,f+.796,R-.27,2.267,.082,.154,stone)
          }else if(j===2||j===5||j===9){
            const Y=alt?f+1.296:f+1.611,W=alt?.533:.71,S=alt?1.478:1.928
            opening(0,R+.283,Y,W,S,W*.5,.113,0,stone,true)
            light(0,Y,R-.304,W,S+W*.5,PI,21,2.74,0,0)
          }
       })
       if(gothic||j%3===0)group(0,0,0,(j-n*.5)*PI/n,()=>{
         B(0,(h+y)*.5,r-.028,.491,h-y,.594,limestone)
         B(0,h-.777,r+.086,.566,.263,.611,linen)
         cylinder(0,f,inner-.071,.134,h-f-.827,limestone,9)
         cylinder(0,h-.987,inner-.071,.22,.196,linen,9)
       })
     }
     // Fill the gable between the arch profile and the nave. Leaving
     // the flat end open would expose sky on either side of the vault.
     const spring=x> -5?U+3.743:h-.193-(gothic?1.689:1.844)
     const radius=x> -5?4.58:r-.255,cap=x> -5?2.835:h-.193-spring
     const end=arc(0,spring,.012,radius,cap,0,0,28)
     pair(plaster,end,end.map(([u,,v])=>[u,h+(x> -5?1.018:.048),v]),false,2*radius,2.89)
     if(x> -5){
       const plasterVault=new T.SphereGeometry(1,24,12,0,PI,0,H)
       const support=new T.Matrix4().makeScale(4.571,2.84,4.571).setPosition(0,U+3.746,0)
       k.add(plasterVault,plaster,support,6.17,3.906)
       mural(0,U+3.746,0,4.491,2.771)
     }else{
       const top=h-.193,slant=gothic?1.689:1.844
       const hemisphere=new T.SphereGeometry(1,16,9,0,PI,0,H)
       const dome=new T.Matrix4().makeScale(r-.251,slant,r-.251).setPosition(0,top-slant,0)
       k.add(hemisphere,plaster,dome,5.731,3.333)
       for(let i=0;i<=n;i++)if(gothic||i%3===0)group(0,0,0,PI*(i/n-.5),()=>{
          const p=j=>[0,top-slant+sin(H*j/8)*slant,cos(H*j/8)*(r-.697)]
          for(let j=1;j<=8;j++)R(...p(j-1),...p(j),.097,limestone,7)
       })
     }
     const b=alt?U:L
     if(x< -4){
       const w=alt?3.288:3.82
       B(0,b+.087,.337,w*1.77,.173,2.687,limestone)
       B(0,b+.209,.608,w*1.376,.131,2.509,linen)
       B(0,b+.708,.765,w*.523,.89,.769,limestone)
       B(0,b+1.186,.765,w*.702,.135,1.079,white)
       for(let s of D){
         cylinder(s*w*.248,b+1.235,.78,.073,.113,gilt)
         cylinder(s*w*.248,b+1.313,.78,.029,.33,brass)
         cylinder(s*w*.248,b+1.577,.78,.059,.076,gilt)
         cylinder(s*w*.248,b+1.59,.78,.041,.393,ivory)
       }
       B(0,b+2.051,.704,.082,1.741,.113,wood)
       B(0,b+2.49,.705,.793,.084,.114,wood)
     }
   })
 }
 function beams(a,b,z,v,top,spacing=1.068,deep=.219){
    const w=b-a,d=v-z,n=max(1,Math.round(d/spacing))
    B((a+b)*.5,top+.134,(z+v)*.5,w,.236,d,timber)
    for(let i=0;i<n;i++){
      const p=z+d*(i+.5)/n
      B((a+b)*.5,top-deep*.5,p,w,deep,.147,wood)
      B((a+b)*.5,top-deep-.028,p,w,.068,.199,oak)
      if(i%3!==1)continue
      for(let s of D){
        const x=(a+b)*.5+s*(w*.5-.374)
        B(x,top-deep-.179,p,.816,.218,.159,wood,0,0,s*.396)
      }
    }
    for(let t of [a+.093,b-.093])B(t,top-deep*.667,(z+v)*.5,.196,deep*1.614,d,wood)
 }
 function spot(x,y,z,a){
   group(x,y,z,a,()=>{
     B(0,.129,0,.063,.349,.073,iron)
     R(0,.069,.001,0,-.107,.123,.081,black,8)
     R(0,-.106,.121,0,-.124,.136,.074,fire,8)
   })
 }
 function textiles(){
    beams(-17.699,4.034,12.686,21.481,11.177,.606,.254)
    for(let [id,x,w] of [[1,-7.381,3.785],[2,-3.045,4.267],[3,1.391,4.013]])
       hanging(id,x,U+.764,12.875,w,3.683,0)
    hanging(0,-9.615,U+.762,14.668,3.15,3.683,H)
    hanging(5,-7.961,U+.785,21.25,2.515,3.68,PI)
    hanging(4,-.769,U+.766,21.262,3.886,3.683,PI)
    hanging(6,2.43,U+1.262,21.262,1.314,1.689,PI)
    for(let j=0;j<2;j++){
       const x=-5.703+1.712*j
       const w=1.419
       group(x,U+.947,21.339,PI,()=>{
         B(0,1.65,0,w+.163,3.295,.177,oak)
         for(let t of D){
           tile(17,t*.333,1.035,.098,.596,1.856,2.133)
           tile(t<0?13:14,t*.333,2.586,.098,.574,1.113,2.167)
           B(t*.714,1.562,.095,.124,3.462,.164,limestone)
           for(let i=0;i<4;i++)B(t*.332,.468+.431*i,.122,.613,.03,.041,iron)
         }
         B(0,2.003,.113,w,.124,.124,oak)
         B(0,.013,.112,w+.232,.161,.333,limestone)
         B(0,3.237,.112,w+.234,.16,.269,limestone)
       })
       for(let s of D)light(x+s*.319,U+.991,21.962,.562,2.909,0,17,.352)
    }
    hanging(7,-17.383,U+.424,16.521,2.972,4.267,H)
    hanging(8,-17.374,U+.431,19.686,2.642,4.204,H)
    hanging(9,-10.164,U+.431,14.456,2.38,4.204,-H)
    hanging(10,-13.874,U+.422,21.271,6.35,4.267,PI)
    // A historic closed door occupies the cutout in Joshua and David.
    group(-15.745,U,21.121,PI,()=>{
       B(0,1.244,0,1.203,2.486,.211,wood)
       for(let t of D){
          B(t*.264,1.24,.122,.501,2.431,.046,oak)
          for(let y of [.634,1.828]){
             B(t*.267,y,.149,.429,1.17,.031,wood)
             B(t*.264,y,.172,.35,1.066,.019,oak)
          }
          orb(.073*t,1.165,.194,.031,.036,.032,bronze)
       }
    })
    for(let [x,z,w,d] of props){
      rail(x-w*.5,z-d*.5,x+w*.5,z+d*.5,U,.646,.011,iron,max(1,ceil(max(w,d)/2.41)))
    }
    for(let z of [13.919,20.114]){
       B(-6.984,10.724,z,20.998,.094,.076,iron)
       for(let i=0;i<12;i++)spot(-16.563+1.75*i,10.488,z,z<15?PI:0)
    }
 }
 function merode(){
    group(15.923,U,12.142,0,()=>{
       B(0,.013,.005,7.964,.024,8.794,timber)
       for(let t of D){
          if(t>0)B(3.785*t,.144,0,.162,.263,8.537,oak)
          else for(let [z,d] of [[-2.178,4.174],[3.42,1.677]])B(-3.785,.144,z,.162,.263,d,oak)
          B(0,.152,4.23*t,7.793,.299,.124,oak)
       }
       for(let j=0;j<10;j++){
         const x=-3.748+j*.826
         B(x,5.296,0,.189,.493,8.647,wood)
         B(x,5.054,0,.21,.047,8.643,ochre)
         if(j===0||j===9)continue
         for(let s of D){
           B(x,5.084,s*3.841,.21,.232,.85,oak)
           B(x,4.954,s*3.932,.274,.213,.623,wood)
           B(x,4.842,s*4.036,.174,.142,.435,oak)
         }
       }
       for(let s of D){
         B(0,4.576,s*4.016,7.972,.434,.197,wood)
         for(let i=0;i<34;i++){
           const x=-3.776+i*.226
           B(x,4.537,s*3.918,.146,.039,.065,i%2?gold:rose,0,0,i%2?.618:-.618)
         }
       }
    })
    B(19.722,U+1.514,12.307,.271,2.804,2.416,plaster)
    triptych(19.47,U+1.569,12.309,-H)
    spot(18.551,U+4.846,12.205,H)
    for(let t of D)light(19.819,U+.942,12.284+2.563*t,.898,2.455,-H,21,1.981)
    B(15.837,U+.453,8.236,3.182,.899,.798,wood)
    B(15.837,U+.916,8.236,3.315,.101,.824,oak)
    for(let j=0;j<5;j++){
       const x=14.571+j*.64
       B(x,U+.463,8.649,.575,.659,.061,oak)
       B(x,U+.464,8.684,.477,.537,.031,wood)
       B(x,U+.461,8.714,.241,.24,.069,bronze,0,0,PI*.25)
    }
    const y=U+1.112
    for(let s of D){
       B(16.619+s*1.278,y-.286,15.721,.328,1.669,.469,limestone)
       B(16.62+s*1.277,y+.589,15.722,.428,.142,.54,linen)
       B(16.62+s*1.276,y+.719,15.752,.549,.151,.61,stone)
    }
    B(16.62,y-.372,15.92,2.328,1.406,.457,black)
    B(16.62,y+.831,15.847,3.23,.326,.849,limestone)
    B(16.62,y+1.056,15.756,3.438,.121,.957,linen)
    B(16.62,y+2.479,16.017,2.786,2.893,.446,plaster)
    for(let s of D)B(16.62+s*.646,U+.221,15.549,.077,.466,.089,iron)
    B(16.62,U+.259,15.55,1.427,.061,.069,iron)
    for(let i=0;i<7;i++)B(16.62+(i-3)*.19,U+.211,15.741,.049,.055,.594,black)
    title(26,11.391,U+1.421,11.638,-H,.61)
 }
 function boppard(){
   const x0=11.667
   for(let j=0;j<6;j++){
      const x=x0+(j-2.5)*1.531
      B(x,U+2.88,26.941,1.539,4.517,.092,ash)
      light(x,U+.844,26.823,1.274,4.447,PI,12,2.253,5-j,.293)
      B(x,U+.481,26.814,1.571,.801,.362,limestone)
      B(x,U+.826,26.725,1.624,.123,.472,ivory)
   }
   beams(4.577,18.818,22.451,27.023,11.969,.693,.234)
   // Tile floor, perimeter bench and small brass mullion stops.
   B(18.26,U+.239,24.746,.519,.446,3.381,limestone)
   B(18.236,U+.462,24.749,.614,.096,3.497,linen)
   label(12,14.867,U+.539,26.577,.392)
   light(18.614,U+1.911,20.129,1.041,1.967,-H,13,1.849)
 }

 function chandelier(x,y,z,top,r=.611,n=8){
    R(x,y+.796,z,x,top,z,.023,iron,6)
    for(let j=0;j<n;j++){
       const a=j*tau/n,p=a+tau/n,X=x+r*cos(a),Z=z+r*sin(a)
       R(X,y,Z,x+r*cos(p),y,z+r*sin(p),.033,bronze,6)
       if(j%2===0)R(X,y,Z,x,y+.866,z,.017,iron,5)
       cylinder(X,y-.041,Z,.043,.229,ivory,6)
       cylinder(X,y-.017,Z,.087,.041,gilt,6)
       orb(X,y+.236,Z,.041,.078,.041,fire)
    }
 }
 function roman(){
    beams(-19.373,3.624,-19.661,-10.371,11.993,1.206,.34)
    for(let z of [-18.312,-15.546,-11.934]){
       B(-7.961,11.397,z,23.253,.336,.329,wood)
       for(let s of D){
          const x=-7.918+s*10.614
          B(x,10.728,z,2.481,.307,.243,wood,0,0,-s*.506)
       }
    }
    chandelier(-6.219,9.464,-14.425,11.322,.882,10)
    for(let x of [-16.171,-11.062,-8.721,-5.894,1.762]){
       support(x,U,-19.568,.429,5.631,.404)
       if(x===1.762)continue
       group(x,U,-18.875,0,()=>{
          B(0,.659,.02,.671,1.21,.404,ash)
          B(0,1.282,.013,.768,.111,.522,stone)
          for(let s of D){
            cylinder(s*.156,1.322,.017,.093,.555,limestone,7)
            orb(s*.142,1.794,0,.182,.168,.183,linen)
          }
          B(0,1.978,0,.649,.141,.477,linen)
       })
    }
    title(30,-3.957,U+1.476,-19.562,0,.821)
    title(27,-10.412,U+1.437,-10.194,PI,.842)
    for(let j=0;j<4;j++){
       const x=-17.192+1.433*j
       B(x,U+.593,-10.563,1.141,1.17,.348,limestone)
       for(let s of D)cylinder(x+s*.387,U+.178,-10.372,.057,.768,stone,6)
       B(x,U+1.22,-10.517,1.293,.121,.513,stone)
       orb(x,U+.714,-10.329,.212,.253,.128,linen)
    }
    for(let i=0;i<3;i++){
       const x=6.861+i*2.266,z=-17.046
       if(!i)continue
       lamp(x+1.511,8.427,-19.471)
    }
 }
 function guilhem(){
    const x=-13.322,z=-28.583
    for(let sign of D){
       colonnade(x,z+sign*4.555,sign<0?0:PI,4,7.291,U,2.633,.821,10.147,ivory,false,0,.58)
       colonnade(x+sign*3.646,z,sign<0?H:-H,5,9.107,U,2.633,.821,10.146,ivory,false,0,.58)
       B(x,10.342,z+sign*6.183,12.812,.361,3.669,limestone)
       B(x+sign*4.879,10.341,z,2.756,.369,8.947,limestone)
       B(x,10.822,z+sign*4.611,7.664,1.217,.334,plaster)
       B(x+sign*3.739,10.811,z,.298,1.234,9.439,plaster)
       B(x,9.931,z+sign*6.199,12.005,.129,.269,wood)
       B(x+sign*4.933,9.913,z,.174,.196,9.487,wood)
    }
    for(let t of D){
       const u=x+t*4.963
       for(let i=0;i<5;i++){
          B(u,10.015,z+(i-2)*1.928,2.965,.272,.156,oak)
          if(i%2===0)lamp(u+t*.87,U+2.063,z+(i-2)*1.928)
       }
    }
    B(x,U+.113,z,7.183,.224,8.984,0x9a876c)
    for(let j=0;j<9;j++)B(x,U+.225,z+(j-4)*.883,6.674,.013,.048,stone)
    for(let j=0;j<7;j++)B(x+(j-3)*.948,U+.226,z,.048,.014,8.037,stone)
    // The court has a conservatory roof over the marble colonnade.
    B(x,11.579,z,7.748,.151,9.571,0xb8caca)
    for(let i=0;i<9;i++)B(x+(i-4)*.906,11.378,z,.063,.117,9.348,iron)
    for(let i=0;i<10;i++)B(x,11.409,z+(i-4.5),7.479,.095,.069,iron)
    for(let j=0;j<4;j++)light(-18.143+j*2.719,U+.982,-36.056,.706,1.944,0,21,1.861)
    cylinder(x,U+.23,z,.944,.171,limestone,12)
    cylinder(x,U+.321,z,.467,.278,linen,10)
    cylinder(x,U+.41,z,.205,1.098,stone,10)
    B(x,U+1.537,z,.63,.163,.63,ivory)
    cylinder(x,U+1.914,z,.087,.694,bronze,8)
    B(x,U+2.127,z,.477,.074,.106,bronze)
 }
 function effigy(x,y,z,w,a=0){
   group(x,y,z,a,()=>{
      // Carved figures use a complete profile, arranged above the
      // colonnaded fronts of the stone sarcophagi.
      B(0,.074,0,w+.126,.144,2.286,stone)
      B(0,.362,0,w,.518,2.131,limestone)
      for(let t of D){
        for(let j=0;j<5;j++){
          const u=(j-2)*.412
          cylinder(w*t*.494,.113,u,.046,.465,ivory,6)
          B(w*t*.5,.554,u,.141,.078,.164,linen)
        }
      }
      B(0,.657,0,w+.149,.136,2.255,ivory)
      B(0,.763,-.816,.463,.131,.296,stone,0,.189)
      orb(0,.916,-.818,.148,.171,.177,ivory)
      orb(0,.877,-.749,.116,.156,.142,linen)
      B(0,1.027,-.782,.027,.077,.069,stone)
      B(0,.882,-.429,.412,.242,.388,stone)
      orb(0,.879,-.111,.218,.131,.438,linen)
      for(let s of D){
         R(.2*s,.912,-.554,.22*s,.927,-.267,.073,ivory,7)
         R(.22*s,.927,-.267,s*.048,1.144,-.429,.062,linen,6)
         R(.026*s,1.14,-.446,s*.026,1.21,-.506,.037,ivory,7)
         R(.118*s,.859,.154,.096*s,.844,.743,.104,stone,7)
         for(let i=0;i<3;i++)R((.021+.059*i)*s,.948,.051,(.029+i*.061)*s,.925,.693,.018,ivory,5)
         orb(.106*s,.925,.801,.082,.139,.11,ivory)
         orb(.12*s,.796,.964,.137,.087,.112,stone)
      }
   })
 }
 function chapel(){
    for(let j=0;j<3;j++){
       const z=20.308+j*3.8
       group(-27.073,0,z,H,()=>{
         for(let s of D)light(.531*s,L+1.513,0,.828,4.502,0,s===1?14:13,2.536)
         light(0,L+6.14,0,1.416,1.261,0,18,2.05,0,.026)
         B(0,L+3.972,.111,.137,4.79,.171,limestone)
         B(0,L+1.316,.174,2.478,.286,.496,limestone)
       })
       for(let t of D){
         const x=-22.963+3.893*t
         if(j===1)continue
         support(x,L,z-1.891,.415,5.914,.433)
       }
    }
    // Cross ribs with bosses reach from the springing points toward
    // the centre of each bay. The lower chapel has no flat false roof.
    for(let j=0;j<3;j++){
       const z=20.254+3.893*j,cx=-22.969
       for(let u of D)for(let s of D){
          const p=t=>[cx+u*3.941*t,9.077-2.772*t*t,z+s*1.949*t]
          for(let i=0;i<7;i++)R(...p(i/7),...p((i+1)/7),.103,limestone,7)
       }
       orb(cx,9.023,z,.276,.182,.263,ivory)
       for(let t of D){
         const v=z+1.929*t
         const a=arc(cx,6.28,v,3.911,2.826,0,.206)
         pair(white,a,arc(cx,6.28,v,3.911,2.826,.193,.206),t<0)
       }
    }
    for(let [x,z] of graves)effigy(x,L,z,.96,PI)
    chandelier(-22.945,5.501,26.913,8.631,.514,6)
    title(30,-18.171,L+1.513,22.274,H,.725)
    title(27,-18.72,L+1.526,25.861,-H,.823)
 }
 function early(){
    // The tall pointed windows face the Hudson, with grisaille above
    // the paired panels. Clerestory daylight follows the wall spacing.
    for(let i=0;i<3;i++){
       const z=1.388+i*3.932
       group(-28.171,0,z,H,()=>{
          for(let s of D)light(s*.622,U+.883,0,1.064,3.252,0,s>0?17:21,2.67)
          light(0,U+4.099,0,1.387,1.182,0,18,2.055,0,.093)
          B(0,U+2.469,.097,.144,3.231,.149,limestone)
          B(0,U+.779,.141,2.868,.213,.464,limestone)
       })
    }
    beams(-28.211,-18.063,-.968,12.414,11.516,.937,.247)
    inset(19,-18.259,U+1.707,6.701,1.01,1.988,-H)
    inset(20,-18.259,U+1.795,9.721,1.146,1.756,-H)

    chandelier(-25.238,9.117,7.941,11.436)
    title(30,-20.843,U+1.432,12.267,PI,.811)
    for(let s of D){
       for(let i=0;i<3;i++)B(-23.269+s*4.457,U+.233,-8.27+i*2.619,.432,.481,2.473,limestone)
       for(let z of [-7.248,-4.345]){
         const x=-23.268+s*2.849
         cylinder(x,U,z,.399,.169,stone,10)
         cylinder(x,U+.159,z,.299,.117,ivory,10)
         cylinder(x,U+.167,z,.183,2.069,limestone,10)
         cylinder(x,U+2.166,z,.216,.111,rose,10)
         cylinder(x,U+2.269,z,.263,.309,ivory,10)
         B(x,U+2.658,z,.719,.147,.719,stone)
         for(let i=0;i<8;i++)orb(x+cos(i*PI*.25)*.245,U+2.421,z+sin(i*PI*.25)*.245,.102,.164,.097,linen)
       }
    }
    for(let x of [-27.276,-23.284,-19.26])for(let z of [-8.51,-5.75,-2.932]){
       for(let i of D)for(let j of D){
          const s=Math.min(2.08,1.148+Number(x===-23.284)*1.841)
          const p=t=>[x+t*i*s,U+4.232-1.485*t*t,z+t*j*1.426]
          for(let q=0;q<6;q++)R(...p(q/6),...p((q+1)/6),.087,limestone,6)
       }
       orb(x,U+4.191,z,.211,.103,.197,stone)
    }
    B(-23.298,U+4.589,-5.646,10.561,.273,8.969,plaster)
    vault(-24.38,-14.248,6.649,8.956,U+2.052,2.281,limestone,H)
    title(30,-20.123,U+1.493,-12.366,-H,.645)
 }
 function apseNorth(){
    const x=-1.591
    beams(-6.686,3.623,-40.917,-20.517,13.436,1.466,.348)
    for(let i=0;i<4;i++){
      const z=-22.878-4.183*i
      if(i<3)B(x,12.428,z,10.644,.222,.276,wood)
      for(let s of D){
        B(x+s*4.387,11.813,z,1.933,.222,.271,wood,0,0,s*.626)
        support(x+s*4.874,U,z,.439,6.634,.423)
      }
    }
    B(x,U+.103,-39.469,7.985,.207,3.619,limestone)
    B(x,U+.258,-39.867,7.619,.119,3.228,linen)
    B(x,U+.387,-40.191,7.11,.171,2.86,limestone)
    B(x,U+.918,-39.247,1.862,.936,.763,limestone)
    B(x,U+1.491,-39.247,2.282,.214,1.177,ivory)
    inset(16,-6.472,U+2.322,-29.351,2.997,1.765,H)
    for(let s of D){
       support(x+s*4.325,U,-39.923,.466,4.228,.733)
       cylinder(x+s*4.098,U+.432,-39.616,.131,3.686,ivory,8)
       cylinder(x+s*4.098,U+4.131,-39.616,.262,.276,stone,8)
    }
    for(let t of D)B(x+t*4.892,5.312,-40.893,.758,16.257,.53,granite)
    B(15.822,13.411,-10.179,2.913,.99,1.013,granite)
    B(x,12.925,-20.003,10.962,1.379,.443,granite)
    B(x,13.131,-39.925,10.831,1.144,.882,limestone)
    for(let t of D)B(x+t*4.735,11.212,-39.931,1.413,3.133,.888,limestone)
    B(x,12.759,-40.814,10.257,1.089,.364,limestone)
    for(let t of D)B(x+t*4.692,11.081,-40.813,.832,2.523,.389,limestone)
    vault(x,-37.841,8.138,5.998,9.866,2.828,limestone)
    arch(x,-39.923,U,8.065,4.15,2.828,.83,0)
    // Polychromed timber cross hung forward from the apse.
    group(x,U+3.913,-37.819,0,()=>{
       for(let s of D)R(.743*s,.761,0,.743*s,3.971,0,.012,iron,5)
       B(0,0,0,.258,3.468,.187,wood);B(0,.79,0,2.939,.229,.181,wood)
       B(0,0,.096,.181,3.432,.032,mulberry)
       B(0,.787,.096,2.901,.153,.032,mulberry)
       B(0,1.448,.114,.457,.214,.034,linen)
       B(0,1.449,.134,.382,.028,.012,bronze)
       R(0,.278,.233,0,.721,.231,.184,ochre,8)
       orb(0,.541,.216,.253,.268,.126,linen)
       orb(-.039,.908,.261,.135,.181,.137,ochre)
       orb(-.037,.942,.176,.164,.19,.147,wood)
       orb(-.048,.788,.339,.101,.088,.081,oak)
       B(0,.013,.216,.423,.423,.282,ivory)
       for(let s of D){
          R(.193*s,.699,.2,.677*s,.654,.164,.071,ochre,7)
          R(.668*s,.657,.161,1.186*s,.792,.172,.053,ochre,6)
          orb(s*1.232,.801,.175,.091,.062,.048,linen)
          R(.134*s,-.112,.227,s*.118,-.741,.318,.099,ochre,8)
          R(.118*s,-.714,.32,s*.053,-1.236,.197,.071,ochre,8)
          orb(.058*s,-1.273,.251,.064,.089,.112,ochre)
          B(.132*s,-.031,.378,.038,.334,.039,gilt,0,0,.156*s)
       }
    })
    chandelier(x,9.711,-30.364,12.53,.653)
 }

 function cases(){
   const clear=g.caseGlass
   for(let [x,y,z,w,d,i] of relics){
     group(x,y,z,0,()=>{
       const a=i<2?.991:i===5?.941:.682
       const b=i<2?.861:.967
       B(0,.064,0,w+.111,.141,d+.119,wood)
       B(0,b*.5,0,w,b,d,oak)
       B(0,b-.038,0,w+.139,.089,d+.139,wood)
       B(0,b+.008,0,w-.033,.034,d-.037,i<2?0x583436:0x486069)
       B(0,b+a*.5,0,w,a,d,clear)
       B(0,b+a,0,w+.038,.039,d+.026,bronze)
       for(let s of D){
          for(let t of D){
             B(s*(w*.5-.011),b+a*.5,t*(d*.5-.011),.027,a,.029,bronze)
          }
          B(0,b+a-.039,s*(d*.5-.039),w-.068,.032,.041,fire)
          B(0,b*.513,s*(d*.5+.014),w-.23,.628,.041,wood)
          B(0,b*.516,s*(d*.5+.049),w-.309,.552,.044,oak)
       }
       if(i===2||i===3||i===4){
          const id=20+i
          B(0,b+.116,.031,.537,.103,.367,0x455052,.002,.373)
          book(id,0,b+.172,.081,i===4?.39:.249,i===4?.259:.19,0)
          group(.444,b+.049,.344,0,()=>{
             B(0,0,0,.268,.026,.09,bronze,0,.214)
             tile(id+26,0,.022,0,.252,.074,.839,0,0,1,1,-1.357)
          })
          return
       }
       if(i===1){
          B(0,b+.224,-.067,.397,.389,.201,wood,0,-.233)
          B(0,b+.328,.012,.39,.173,.055,bronze,0,-.247)
          tile(25,0,b+.351,.071,.346,.168,.99,0,0,1,1,-.247)
          label(25,.428,b+.113,.117,.233)
       }
       if(i===0){
          B(0,b+.273,0,.946,.461,.337,gilt)
          for(let j=-2;j<=2;j++){
             const q=.184*j
             B(q,b+.268,.161,.122,.325,.051,lapis)
             orb(q,b+.285,.199,.046,.101,.036,rose)
             orb(q,b+.414,.196,.043,.042,.032,ivory)
             orb(q,b+.281,-.181,.084,.143,.021,rose)
          }
          for(let s of D){
             B(0,b+.594,s*.119,.978,.064,.327,bronze,0,s*.683)
             B(0,b+.602,s*.129,.861,.059,.241,mulberry,0,s*.683)
          }
          for(let j=-3;j<=3;j++)orb(.147*j,b+.744,0,.033,.067,.025,gold)
       }
       for(let s of D){
         const u=i===5?.435:w*.336
         cylinder(u*s,b+.044,0,.139,.068,gilt,10)
         cylinder(u*s,b+.099,0,.038,.268,bronze,8)
         cylinder(u*s,b+.196,0,.066,.087,gold,8)
         if((i===0&&s===-1)||i===5&&s===1){
           B(u*s,b+.447,0,.069,.384,.041,gilt)
           B(u*s,b+.495,0,.336,.079,.039,gilt)
           orb(u*s,b+.501,.029,.041,.043,.028,lapis)
         }else{
           const shape=[[.012,.297],[.094,.322],[.152,.422],[.163,.486],[.142,.479],[.089,.384],[.01,.37]]
           k.add(new T.LatheGeometry(shape.map(v=>new T.Vector2(...v)),12),gold,new T.Matrix4().makeTranslation(u*s,b,0))
         }
       }
     })
   }
 }
 function ground(){
   for(let [x,y,z,w,r] of benchRows)group(x,y,z,r,()=>{
      for(let s of D){
        B(s*(w*.5-.284),.218,0,.096,.424,.473,wood)
        B(s*(w*.5-.284),.047,0,.151,.097,.677,oak)
      }
      B(0,.255,0,w-.453,.081,.073,wood)
      for(let s of D){
        B(0,.466,s*.124,w,.087,.249,oak)
        B(0,.411,s*.201,w-.111,.048,.063,wood)
      }
   })
   for(let x of [-16.323,-13.188,-10.58,-5.549,-2.419,.918]){
      light(x,L+1.092,26.827,1.157,2.212,PI,17,2.133)
   }
   beams(-17.96,4.073,12.687,20.621,5.188,.848,.131)
   for(let [x,z] of [[-14.361,16.336],[-3.813,14.411],[-3.779,18.898],[-1.419,24.227],[6.987,24.191]]){
      chandelier(x,3.817,z,5.19,.31,6)
   }
   for(let j=0;j<3;j++)light(-6.955+3.81*j,L+1.091,12.881,1.341,2.275,0,18,1.672)
   title(28,-12.267,L+1.547,21.209,0,.795)
   title(27,-10.247,L+1.461,26.817,PI,.848)
   for(let j=0;j<4;j++){
     const x=12.712+j*1.517
     light(x,L+1.068,26.819,1.131,2.145,PI,j%2?17:18,1.522)
   }
   B(15.401,3.126,22.606,7.137,4.547,.355,limestone)
   B(11.819,3.122,24.872,.477,4.582,4.954,limestone)
   for(let i=0;i<3;i++){
     const z=22.491+i*1.967
     B(11.304,1.711,z,.408,1.711,.661,plaster)
     cylinder(11.312,2.793,z,.078,.699,limestone,6)
     orb(11.309,3.196,z,.187,.193,.187,limestone)
   }
 }
 const phases=k.phases||((...jobs)=>jobs.forEach(f=>f()))
 function build(){
   phases(spine,
      function northShell(){bandsAt(0,10)},function westShell(){bandsAt(10,17)},
      function southShell(){bandsAt(17,26)},function basement(){bandsAt(26,36)},
      function lowerLobby(){bandsAt(36,bands.length)},flights,lowerLink,
      roman,guilhem,apseNorth,early,chapel,textiles,merode,boppard,cases,ground)
 }
 return {apse,build}
}
// Centerline paths avoid narrow doorways until the aisle is straight.
// The fixed eye hint selects the correct floor on the two-level circuit.
const routes=[
 [U,9.743,[[-13.713,18.161],[-12.435,17.791],[-9.763,17.734],[-8.053,17.747],[-6.437,16.035],[-3.671,15.487],[1.461,15.575]]],
 [U,9.426,[[1.316,19.279],[1.519,17.964],[4.314,17.875],[7.927,17.835],[8.186,20.494],[8.177,23.406],[12.343,24.744]]],
 [U,14.846,[[8.335,5.824],[8.141,10.284],[8.046,13.263],[12.541,13.354],[15.628,12.849],[16.961,11.058]]],
 [L,11.478,[[-23.119,27.441],[-22.958,24.318],[-19.923,24.347],[-17.057,24.409],[-14.427,24.414],[-14.421,19.676]]],
 [L,10.674,[[-7.772,22.844],[-3.436,22.879],[-3.442,18.765],[2.375,18.761],[2.463,14.913]]],
 [L,11.941,[[7.087,15.056],[6.967,10.473],[6.989,3.017],[7.286,-3.436],[7.183,-8.664],[6.953,-13.867]]],
 [U,12.734,[[13.775,-15.257],[9.341,-15.128],[5.727,-15.073],[5.624,-10.035],[5.564,-6.289],[7.913,-1.874],[8.372,3.992]]],
 [U,12.246,[[1.876,-33.746],[1.974,-26.879],[1.997,-23.031],[-1.421,-21.874],[-1.597,-18.021],[-2.421,-15.416],[-7.463,-15.573]]],
 [U,12.553,[[-17.614,-33.936],[-18.068,-26.399],[-18.092,-22.147],[-13.145,-22.121],[-13.151,-16.937]]],
 [U,12.876,[[-22.982,-14.223],[-23.367,-11.884],[-23.454,-8.472],[-23.413,-1.028],[-23.221,2.04],[-20.143,2.091]]],
 [U,11.387,[[-8.091,-5.367],[-8.086,-6.832],[-15.586,-6.861],[-15.477,-1.282],[-15.596,5.82],[-15.551,10.961],[-12.803,10.902]]],
 [L,12.263,[[-13.546,29.717],[-7.913,29.703],[-4.122,29.626],[1.037,29.634],[6.451,29.709],[9.479,29.674]]]
].map(([h,spacing,points])=>[points,spacing,'walk',.812,.094,h+F])
window.CloisterGallery={...essentials,open,routes}
})()
