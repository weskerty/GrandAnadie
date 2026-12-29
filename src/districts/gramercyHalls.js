'use strict'
// Two adjacent clubhouses on Gramercy Park South. The public photographs
// guide the rooms. This connected interior is an interpretation for play.
// See research/gramercyHalls.md for sources, controls and limits.
;(()=>{
const L=window.Landmarks||={}
const {PI:pi,max,min,round,sin,cos,floor,hypot,atan2,sqrt,abs,exp,ceil}=Math
const tau=pi*2,half=.5*pi,sides=[-1,1],eye=1.655
const phase=(k,...q)=>{if(k.phases)k.phases(...q);else for(let f of q)f()}
const clamp=(a,b,v)=>min(b,max(a,v))
const ease=(a,b,v)=>{const x=clamp(0,1,(v-a)/(b-a));return x*x*(3-2*x)}
const P={
   name:'gramercyPlayers',id:1017938,X:149.7455,Z:-2084.1205,A:-3.0836479076905974,
   lon:-73.9865723017575,lat:40.73772679544287,north:209.27512443480103,
   w:5.063,d:39.249,h:17.035,front:-1.963,upper:3.514,low:-1.147,porch:.118,
   gate:-1.671,reach:31.741,high:7.515
}
const N={
   name:'gramercyArts',id:1090418,X:135.841,Z:-2083.3195,A:-3.0836807404581177,
   lon:-73.98671602340058,lat:40.73778818574272,north:209.27700561380968,
   w:8.867,d:28.812,h:19.507,front:-.083,upper:2.143,low:-1.062,porch:.014,
   gate:7.187,canopy:-7.017,reach:26.526,high:6.529
}
const plan=[P,N]
const rooms=new WeakMap(),sheets=new WeakMap()
const gum=0x683927,walnut=0x45291e,oak=0x955835,mahog=0x52291b,oxblood=0x69272b,
   indigo=0x502567,crimson=0x922833,strip=0x422219,chestnut=0x743720,rose=0xa7725e,
   iron=0x252829,steel=0x647075,zinc=0x8d908a,brass=0xc79a4e,gilt=0xe2bb73,
   bronze=0x7c6544,linen=0xefe1c8,plaster=0xc4a87e,cream=0xf6e1b8,flax=0xb99f78,
   dim=0x171615,coal=0x282427,obsidian=0x212229,pine=0x2e473a,leaf=0x4d6844,
   green=0x246748,ivory=0xfff2d3,warm=0xffdea3,white=0xfff4e6,glass=0x394a50,stone=0x745247
const PLAIN=0,WOOD=1,BRONZE=2,BRASS=3,PRINT=4,LIGHT=5,RUG=6,LEATHER=7,PARQUET=8,CEIL=9,
      WALL=10,CLOTH=11,FELT=12,CURTAIN=13,GLASS=14,BOOK=15,MARBLE=16,TILE=17,DOOR=18,NEON=19
for(let a of plan){
   const {A,X,Z}=a,c=cos(A),s=sin(A)
   a.local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
   a.world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
   a.level=[a.low,a.upper,a.porch]
   a.list=[0,1,2].map(()=>({boxes:[],art:[],chairs:[],tables:[],lamps:[],cols:[],cases:[],rugs:[],walls:[]}))
   a.stairs=[];a.people=[]
}
function stair(a,x,s,e,w,y,Y,n,rug,front=false){
   const r={a,x,s,e,w,y,Y,n,rug,front,step:(e-s)/n,rise:(Y-y)/n}
   a.stairs.push(r);return r
}
const pUp=stair(P,-3.565,-5.116,-10.976,2.101,P.porch,P.upper,19,true)
const pDown=stair(P,-.981,-5.116,-7.347,2.058,P.porch,P.low,7,true)
const nWest=stair(N,N.gate,3.336,.397,1.964,.168,N.upper,11,false,true)
const nDown=stair(N,N.canopy,-1.351,-3.231,2.074,N.porch,N.low,6,false)
const nGrand=stair(N,5.842,-6.561,-12.184,2.193,N.upper,N.low,18,true)
const height=(r,z)=>r.y+clamp(0,r.n,round((z-r.s)/r.step+.43))*r.rise
function tread(a,x,z,h){
   for(let r of a.stairs){
      if(abs(x-r.x)>r.w*.5+.112||z>r.s+.094||z<r.e-.103)continue
      if(r.front||abs(height(r,z)-h)<.527)return r
   }
   return null
}
function foyer(a,x,z){
   return a===P?x<.248&&z>=pUp.s-.045&&z<=P.front+.245:abs(x-N.canopy)<1.179&&z>=nDown.s-.117
}
function level(a,x,z,h){
   if(h<a.upper-1.69&&foyer(a,x,z))return 2
   return h<(a.upper+a.low)*.5?0:1
}
function walk(a,x,z,Y){
   const h=Y-eye
   if(abs(x)>a.w+.17||z< -a.reach-.31||z>3.818)return null
   const r=tread(a,x,z,h)
   if(r)return height(r,z)
   if(a===P&&z>P.front){
      if(z<.174&&h>2)return P.upper
      if(z<.308)return P.porch
      return null
   }
   if(a===N&&z>N.front){
      if(abs(x-N.gate)<1.072&&z<.523&&h>1.14)return N.upper
      if(abs(x-N.canopy)<1.143&&z<.206)return N.porch
      return null
   }
   if(abs(x)>a.w-.08)return null
   return a.level[level(a,x,z,h)]
}
function block(a,x,z,Y){
   const h=Y-eye
   if(abs(x)>a.w+.17||z>3.721||z< -a.d-.127)return false
   const r=tread(a,x,z,h)
   if(r)return abs(x-r.x)>r.w*.5-.143
   const j=level(a,x,z,h)
   if(a===P){
      const front=abs(x-P.gate)<.868
      if(z>P.front-.343&&z<.563){
         if(h>2.134){
            if(z>-.014||abs(x)>4.582)return true
         }else if(z>-.174){
            if(!front)return true
         }
         if(z<P.front+.212&&!front)return true
         if(z>-.384&&[-4.766,-3.152,-.094,3.061,4.724].some(u=>abs(u-x)<.274))return true
         if(z>-.593&&x>-.104)return true
         return false
      }
      if(z>=.563)return false
      if(abs(x)>P.w-.288||z< -P.reach+.303)return true
      if(j===2)return x>.007||z<pUp.s+.127&&abs(x-pUp.x)>.89&&abs(x-pDown.x)>.857
      if(j===0){
         if(z>pDown.e-.068&&x<.455)return true
         if(z>pUp.e-.158&&x< -2.091)return true
      }
      if(j===1&&x< -2.253&&z<pUp.s+.139&&z>pUp.e-.103)return true
   }else{
      if(z>-.352){
         const porch=abs(x-N.gate)<.819&&z<.518&&h>.98
         const entry=abs(x-N.canopy)<.847&&z<.777&&h<.86
         if(porch||entry||z>nWest.s+.047&&abs(x-N.gate)<.841)return false
         if(z<.111&&abs(x)<N.w-.012)return true
         if(z<3.529&&abs(x-N.gate)<1.216)return true
         if(z<1.27&&x> -5.416&&x<5.889)return true
         if(z<.682&&x< -5.292&&abs(x-N.canopy)<1.413)return true
         if(abs(abs(x-N.canopy)-1.142)<.107&&abs(z-2.18)<.133)return true
         return false
      }
      if(abs(x)>N.w-.296||z< -N.reach+.313)return true
      if(j===2)return abs(x-N.canopy)>1.012
      if(j===0&&abs(x-N.canopy)<1.248&&z>nDown.e-.081)return true
      if(abs(x-nGrand.x)<nGrand.w*.5+.185&&z<nGrand.s+.062&&z>nGrand.e-.065)return true
   }
   for(let [u,v,w,d,c,s] of a.list[j].boxes){
      const X=x-u,Z=z-v
      if(abs(X*c-Z*s)<w&&abs(X*s+Z*c)<d)return true
   }
   for(let [u,v,r] of a.list[j].cols)if((x-u)**2+(z-v)**2<r*r)return true
   return false
}
// Both below-grade openings stay inside the corresponding outer walls.
// The shared hook is spatially bounded so no other pavement is affected.
function roomCut(a,u,v){
   const c=cos(a.A).toFixed(9),s=sin(a.A).toFixed(9)
   return `{
      vec2 delta=gp-vec2(${a.X},${a.Z});
      vec2 p=mat2(${c},${s},${-s},${c})*delta;
      if(p.y<${u}&&p.y> ${v}&&abs(p.x)<${(a.w-.109).toFixed(4)})discard;
   }`
}
window.PlayersOpening=world=>`{
   vec2 gp=(${world});
   if(abs(gp.x-141.)<18.&&abs(gp.y+2070.)<24.){
      ${roomCut(P,-2.017,-31.515)}
      ${roomCut(N,-.145,-26.351)}
   }
}`

function obstacle(a,j,x,z,w,d,yaw=0,pad=.087){
   a.list[j].boxes.push([x,z,w*.5+pad,d*.5+pad,cos(yaw),sin(yaw)])
}
function wall(a,j,x,z,w,yaw=0,d=.156){
   a.list[j].walls.push({x,z,w,d,yaw});obstacle(a,j,x,z,w,d,yaw,.138)
}
function dividing(a,j,z,holes){
   let t=-a.w+.138
   for(let [x,w] of [...holes,[a.w-.138,0]]){
      const end=x-w*.5
      if(end>t+.112)wall(a,j,(end+t)*.5,z,end-t)
      t=x+w*.5
   }
}
function chair(a,j,x,z,yaw=0,style=0,color=oxblood){
   a.list[j].chairs.push({x,z,yaw,style,color})
   if(style===2)obstacle(a,j,x,z,2.224,.863,yaw)
   else a.list[j].cols.push([x,z,style===1?.451:style===3?.268:.312])
}
function table(a,j,x,z,w,d,kind=0,yaw=0,h=.757){
   a.list[j].tables.push({x,z,w,d,h,kind,yaw});obstacle(a,j,x,z,w,d,yaw)
}
function lamp(a,j,x,z,y=0,style=0){
   a.list[j].lamps.push({x,z,y,style})
   if(!y)a.list[j].cols.push([x,z,.21])
}
function artwork(a,j,x,z,yaw,y,w,h,n,style=0){
   a.list[j].art.push({x,z,yaw,y,w,h,n,style})
}
function cases(a,j,x,z,w,h,yaw,style=0){
   a.list[j].cases.push({x,z,w,h,yaw,style});obstacle(a,j,x,z,w,.414,yaw)
}
function rug(a,j,x,z,w,d,n=25){a.list[j].rugs.push({x,z,w,d,n})}
function host(a,j,x,z,yaw=0,h=0,role='clerk'){a.people.push([x,z,a.level[j],yaw,h,role])}
const game={x:.397,z:-18.938,w:1.537,d:2.944,y:.806}
const poolWorld=P.world(game.x,game.z)
const qBook=P.list[1],gallery=N.list[0]
function playersPlan(){
   // Grill, reading room, billiard room and a small portrait salon.
   dividing(P,0,-12.247,[[.172,3.039]])
   dividing(P,0,-24.61,[[.08,2.91]])
   wall(P,0,-2.229,-9.238,3.789,half,.253)
   obstacle(P,0,2.451,-4.014,4.503,.817)
   obstacle(P,0,2.549,-2.419,4.407,.617)
   for(let x of [.824,1.831,2.888,3.934])chair(P,0,x,-4.948,0,3)
   for(let z of [-7.489,-10.229]){
      table(P,0,3.318,z,1.403,.894,2)
      chair(P,0,3.215,z+.801,pi)
      chair(P,0,3.282,z-.794)
      chair(P,0,4.318,z,-half)
   }
   obstacle(P,0,game.x,game.z,game.w+.273,game.d+.296)
   rug(P,0,.377,-18.991,5.171,7.367,26)
   for(let x of [-3.471,3.396]){
      table(P,0,x,-14.548,1.174,.817,1)
      chair(P,0,x,-13.516,pi,1)
      chair(P,0,x,-15.628,0,1)
      lamp(P,0,x,-14.548,.764)
   }
   cases(P,0,-4.537,-19.326,4.681,2.645,half,2)
   chair(P,0,4.071,-19.016,-half,2,0x523127)
   lamp(P,0,4.282,-17.211)
   lamp(P,0,4.315,-20.792)
   cases(P,0,-4.529,-26.436,3.208,2.84,half)
   cases(P,0,4.529,-26.436,3.209,2.844,-half)
   table(P,0,.151,-27.852,1.313,1.236,1)
   for(let s of sides)chair(P,0,.12+s*1.281,-27.842,-s*half,1)
   obstacle(P,0,0,-30.965,3.134,.759)
   for(let i=0;i<5;i++)for(let t of [0,1])artwork(P,0,4.876,-5.312-i*1.351,-half,1.62+t*.923,.879,.743,t?11-i:i)
   for(let s of sides){
      for(let i=0;i<3;i++)artwork(P,0,s*4.867,-13.24-i*1.458,-s*half,2.079,.936,1.168,(i+3+(s<0?0:4))%12)
      artwork(P,0,s*3.262,-24.499,0,2.096,1.192,1.563,s<0?5:3)
      artwork(P,0,s*4.88,-22.671,-s*half,1.932,1.262,1.747,s<0?4:9)
   }
   // Front parlor faces the lower loggia.
   dividing(P,1,-8.391,[[-3.565,2.763],[1.177,2.574]])
   dividing(P,1,-19.137,[[.38,3.396]])
   cases(P,1,4.496,-5.142,5.714,2.893,-half,1)
   table(P,1,.889,-4.649,2.242,1.052,3)
   for(let s of sides)for(let x of [.163,1.521])chair(P,1,x,-4.637+s*.849,s>0?pi:0)
   rug(P,1,1.013,-4.989,4.447,4.639)
   chair(P,1,-3.765,-3.584,.728,1)
   lamp(P,1,-4.163,-2.637)
   // Great Hall, marble hearth, leather Chesterfields and grandfather clock.
   obstacle(P,1,4.509,-13.458,.78,3.248)
   obstacle(P,1,-1.796,-8.864,.717,.516)
   chair(P,1,.166,-13.62,half,2,0x542b22)
   table(P,1,1.623,-13.536,.798,1.393,4,0,.529)
   for(let s of sides){
      chair(P,1,2.792,-13.519+1.418*s,-half-.398*s,1,0x562c25)
      lamp(P,1,3.927,-13.521+s*2.634)
   }
   rug(P,1,1.614,-13.467,4.648,5.062,26)
   for(let s of sides){
      artwork(P,1,4.878,-13.511+s*2.401,-half,2.343,1.065,1.467,s<0?5:7)
      artwork(P,1,s*3.29,-19.039,0,2.241,1.374,1.942,s>0?4:11)
   }
   for(let j=0;j<3;j++)artwork(P,1,-4.867,-13.614-j*1.827,half,2.059,1.143,1.537,1+j)
   cases(P,1,-4.484,-16.931,2.936,1.094,half,3)
   // A short stage with an open apron and round supper tables.
   for(let x of [-2.391,2.579])for(let z of [-21.787,-25.428]){
      table(P,1,x,z,1.548,1.548,5)
      for(let i=0;i<6;i++)chair(P,1,x+1.117*sin(i*pi/3),z+1.117*cos(i*pi/3),pi+i*pi/3)
   }
   for(let s of sides)for(let i=0;i<3;i++)artwork(P,1,4.883*s,-20.734-i*2.604,-s*half,2.083,1.343,1.873,(i+7+(s>0?3:0))%12)
   obstacle(P,1,-1.765,-29.982,1.807,1.509,.35)
   obstacle(P,1,3.895,-29.749,1.612,3.592)
   obstacle(P,1,-3.901,-29.749,1.608,3.56)
   host(P,0,1.847,-3.283,pi,0,'register')
   host(P,0,3.91,-4.962,0,.681,'diner')
   host(P,0,3.41,-13.536,pi,.436,'diner')
   host(P,1,2.792,-12.101,-half-.398,.435,'diner')
   host(P,1,2.579,-24.311,pi,.45,'diner')
}
function tildenPlan(){
   dividing(N,0,-6.028,[[-6.978,2.569],[.174,3.868]])
   dividing(N,0,-16.79,[[-5.786,2.585],[.738,3.474],[6.041,2.153]])
   wall(N,0,4.605,-9.399,6.53,half)
   wall(N,0,7.107,-9.373,6.492,half)
   // Gallery spaces remain mostly clear, with one central salon table.
   cases(N,0,-8.218,-5.038,1.582,2.397,half,3)
   table(N,0,5.502,-3.813,3.146,.867,3)
   host(N,0,5.904,-3.046,pi,0,'register')
   lamp(N,0,6.713,-3.821,.761,1)
   for(let z of [-8.837,-13.771]){
      table(N,0,-4.947,z,1.243,1.243,5)
      for(let q of [0,half,pi,-half])chair(N,0,-4.947+.982*sin(q),z+.982*cos(q),pi+q)
   }
   for(let i=0;i<4;i++){
      artwork(N,0,-8.651,-7.549-i*2.411,half,1.461,1.818,1.951,[19,20,7,10][i],1)
      artwork(N,0,4.49,-7.268-i*1.528,-half,1.392,1.223,1.577,[21,22,23,18][i],1)
   }
   for(let s of sides){
      for(let i=0;i<3;i++)artwork(N,0,8.65*s,-18.648-i*2.846,-s*half,1.509,1.861,1.931,(s<0?12:15)+i)
      for(let i=0;i<2;i++)artwork(N,0,s*(2.128+i*3.44),-26.311,0,1.589,2.359,1.765,(s<0?[1,4]:[8,0])[i])
   }
   for(let s of sides)obstacle(N,0,s*2.181,-21.363,.868,.227)
   for(let x of [-4.921,4.948])table(N,0,x,-21.018,3.16,.79,4,0,.46)
   for(let x of [-4.547,-1.177,2.523])artwork(N,0,x,-.314,pi,1.522,1.267,1.594,x< -2?6:x<0?11:2)
   // Mahogany parlor, library, stained-glass galleries, bar.
   dividing(N,1,-6.118,[[-5.549,2.631],[.071,2.795],[5.846,2.516]])
   dividing(N,1,-15.501,[[-4.561,2.774],[.244,2.456],[5.921,2.377]])
   wall(N,1,4.598,-9.433,6.197,half)
   wall(N,1,7.101,-9.446,6.223,half)
   cases(N,1,-8.283,-3.088,4.268,3.63,half,1)
   cases(N,1,4.179,-9.409,5.708,3.365,-half,1)
   cases(N,1,-8.281,-10.568,6.441,3.673,half,1)
   obstacle(N,1,-1.697,-14.946,2.651,.967)
   obstacle(N,1,-2.058,-5.527,2.087,.951)
   for(let x of [-5.521,1.798]){
      chair(N,1,x,-2.302,pi,2,0x753332)
      table(N,1,x,-3.507,1.18,.688,4,0,.541)
      for(let s of sides)chair(N,1,x+s*1.144,-4.42,-s*.41,1,0x7d3731)
      rug(N,1,x,-3.445,4.504,3.676)
      lamp(N,1,x-1.654,-2.39,0,1)
   }
   for(let s of sides){
      chair(N,1,-1.728+s*2.227,-10.854,-s*half,2,0x87472a)
      lamp(N,1,-1.728+s*2.742,-12.51,0,1)
   }
   rug(N,1,-1.755,-10.738,6.944,6.404,26)
   table(N,1,-1.688,-10.816,2.199,1.094,1,half,.644)
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)artwork(N,1,8.65,-7.151-i*1.475,-half,1.154+j*1.06,1.013,.902,(i*3+j)%12)
   for(let i=0;i<4;i++)artwork(N,1,8.65,-17.378-i*2.374,-half,2.018,1.587,1.914,(i+6)%12)
   for(let i=0;i<3;i++)artwork(N,1,-5.71+i*5.422,-26.321,0,2.037,2.328,1.643,16-i)
   obstacle(N,1,-5.623,-20.773,.913,7.872)
   obstacle(N,1,-8.132,-20.781,.852,7.913)
   for(let i=0;i<6;i++)chair(N,1,-4.66,-17.836-i*1.143,-half,3)
   for(let x of [.836,5.651])for(let z of [-18.818,-23.262]){
      table(N,1,x,z,1.438,1.438,5)
      for(let i=0;i<6;i++)chair(N,1,x+1.045*sin(i*pi/3),z+1.045*cos(i*pi/3),pi+i*pi/3,0,0x36615b)
   }
   host(N,0,-4.947,-7.855,pi,.45,'diner')
   host(N,0,2.827,-10.934,1.293,0,'spectator')
   host(N,0,-7.136,-13.994,-1.862,0,'spectator')
   host(N,0,-4.725,-24.223,-2.718,0,'spectator')
   host(N,1,-5.521,-2.302,pi,.426,'diner')
   host(N,1,-6.993,-18.771,half,0,'clerk')
   host(N,1,-4.66,-20.122,-half,.683,'diner')
   host(N,1,5.651,-22.217,pi,.452,'diner')
}
playersPlan();tildenPlan()

// Top three rows of the existing sheet carry 24 CC0 works and captions.
// Store the aspect of each crop so framed paintings retain their proportions.
// Museum accessions and title strips are in research/gramercyPictures.md.
const formats=[0.713,1.052,0.521,0.795,0.809,0.573,0.472,0.756,1.281,0.492,0.663,0.483,1.63,1.601,1.477,1.513,1.337,1.252,0.811,0.776,0.875,0.765,0.831,0.754]
let loading
function pictures(){
   if(!loading){
      const bitmap=new Image()
      bitmap.src='data/gramercy-pictures.webp'
      loading=bitmap.decode().then(()=>{
         if(bitmap.width!==2048||bitmap.height!==768)throw Error('Unexpected picture dimensions')
         return bitmap
      }).catch(e=>{console.warn('Gramercy collection unavailable',e.message);return null})
         .finally(()=>{loading=null})
   }
   return loading
}
function press(k){
   let sheet=sheets.get(k.shared)
   if(sheet)return sheet
   const tag={map:null,loaded:false}
   const prints=typeof Image!=='undefined'?pictures():null
   if(typeof document!=='undefined')tag.map=k.tex(2048,2048,g=>{
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function line(x,y,u,v,w,c){
         g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
      }
      function oval(x,y,u,v,c,t=0){
         g.beginPath();g.ellipse(x,y,u,v,t,0,tau);g.fillStyle=c;g.fill()
      }
      function arc(x,y,r,w,c,start=0,end=tau){
         g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
      }
      function path(q,c){
         g.beginPath();for(let v of q)if(v.length===2)g.lineTo(...v);else g.bezierCurveTo(...v)
         g.closePath();g.fillStyle=c;g.fill()
      }
      function fade(x,y,u,v,colors){
         const q=g.createLinearGradient(x,y,u,v)
         for(let [i,c] of colors.entries())q.addColorStop(i/(colors.length-1),c)
         return q
      }
      function box(x,y,w,h,c,n=2){g.strokeStyle=c;g.lineWidth=n;g.strokeRect(x,y,w,h)}
      function words(t,x,y,n,color,w=233,font='Georgia',bold='bold'){
         g.textAlign='center';g.textBaseline='middle'
         g.font=bold+' '+n+'px '+font;g.fillStyle=color;g.fillText(t,x,y,w)
      }
      function star(x,y,r,N,c,inner=.47,offset=0){
         const q=[]
         for(let i=0;i<2*N;i++){
            const t=i*pi/N+offset,d=r*(i%2?inner:1)
            q.push([x+d*cos(t),y+d*sin(t)])
         }
         path(q,c)
      }
      function knot(x,y,r,c,f){
         for(let j=0;j<8;j++){
            const t=j*pi/4
            oval(x+cos(t)*r*.46,y+sin(t)*r*.46,r*.393,r*.144,c,t)
         }
         oval(x,y,r*.248,r*.248,f)
      }
      function patina(r,n,c,t){
         for(let i=0;i<n;i++){
            const x=256*r(),y=256*r()
            line(x,y,x+r()*5-3,y+r()*4-2,1.1+r()*.966,r()<.48?c:t)
         }
      }
      const gold='#d6aa66',dark='#271712',ink='#161716',parch='#f6e3bf',ochre='#b58448'
      function rug(i,r){
         const bg=i===26?'#29433e':'#822c31',red=i===26?'#a94839':'#354a46'
         rect(0,0,256,256,bg)
         for(let j=5;j<=24;j+=3)box(j,j,256-2*j,256-2*j,j%2?ochre:'#402222',2)
         for(let j=0;j<=16;j++){
            const d=17+j*14
            for(let v of [14,242]){knot(v,d,5.43,parch,red);knot(d,v,5.43,parch,red)}
         }
         for(let j=0;j<8;j++)for(let u=0;u<8;u++){
            const x=34+j*26,y=34+u*26
            star(x,y,11.1,6,red,.5,j);knot(x,y,7.3,j%2?gold:'#d5b07d',ink)
         }
         if(i!==39){
            star(128,128,91,12,parch,.56)
            star(128,128,87,12,red,.56)
            star(128,128,67,8,gold,.674,.39)
            star(128,128,59,8,bg,.67,.39)
            knot(128,128,44,'#dcaa64',ink);knot(128,128,18,red,parch)
         }
         patina(r,460,'#6a403678','#faeabc56')
      }
      function glasswork(i,r){
         const azure=i===33,lead=azure?'#47372a':'#4c3321'
         rect(0,0,256,256,lead)
         for(let j=-1;j<9;j++)for(let n=-1;n<9;n++){
            const x=32*n+16*(j%2),y=32*j
            const colors=azure?['#627e7c','#608a84','#80a3a1','#51817b']:['#e5b761','#eace87','#edd7a0','#efd998']
            path([[x,y-14],[x+14,y],[x,y+14],[x-14,y]],colors[floor(4*r())])
            oval(x+16,y+16,13,13,azure?'#8ab3ac':'#ecbe64')
            knot(x+16,y+16,11.5,azure?'#ccc785':'#fff9d1',lead)
            oval(x,y,4,4,azure?'#ddd391':'#ad622f')
         }
         patina(r,338,'#281e171c','#ffe4a722')
      }
      function material(i,r){
         if(i===25||i===26||i===39){rug(i,r);return}
         if(i===32||i===33){glasswork(i,r);return}
         if(i===27){
            rect(0,0,256,256,'#c9b592')
            for(let j=0;j<309;j++){
               g.beginPath();const f=256*r(),a=r()*.417,t=r()*tau
               for(let x=0;x<=264;x+=8)g.lineTo(x,f+sin(x*.0245+t)*a*8+cos(x*.0489)*a*4)
               g.lineWidth=.27+1.45*r();g.strokeStyle=j%4?'#552d1f45':'#fbe1b657';g.stroke()
            }
         }else if(i===28){
            for(let j=0;j<12;j++){
               const x=j*21.334
               rect(x,0,22,256,fade(x,0,x+21.334,0,['#514731','#c7b296','#eedebc','#a69c81','#574e3f']))
            }
            for(let j=0;j<12;j++)for(let s=0;s<10;s++)knot(j*21.334+11,12+s*26,6.54,'#403e2b62','#af7c46')
         }else if(i===29){
            rect(0,0,256,256,'#422822')
            for(let j=-1;j<5;j++)for(let n=-1;n<=5;n++){
               const x=64*n+(j%2)*32,y=64*j
               const l=g.createRadialGradient(x-8,y-9,0,x,y,46)
               l.addColorStop(0,'#fff1d4');l.addColorStop(.55,'#cdbfa7');l.addColorStop(.82,'#6d5746');l.addColorStop(1,'#37201c')
               path([[x,y-45],[x+33,y-14],[x+33,y+17],[x,y+46],[x-33,y+17],[x-33,y-14]],l)
               oval(x,y-44,4,3,'#4b3429')
            }
         }else if(i===30){
            rect(0,0,256,256,'#513521')
            for(let j=0;j<4;j++)for(let q=0;q<4;q++){
               g.save();g.translate(q*64+32,j*64+32);if((j+q)%2)g.rotate(half)
               for(let n=0;n<5;n++){
                  const y=n*12.8-31.7,v=148+r()*35
                  rect(-31.6,y,63.2,12.32,'rgb('+[v,v*.71,v*.45].map(floor).join(',')+')')
                  for(let i=0;i<9;i++){
                     const X=r()*39-30,Y=y+11*r()
                     line(X,Y,X+r()*20,Y,r(),i%3?'#41231854':'#efe3ca33')
                  }
               }
               g.restore()
            }
         }else if(i===31){
            rect(0,0,256,256,'#ab826b')
            for(let j=0;j<4;j++)for(let n=0;n<4;n++){
               const x=64*n,y=64*j
               rect(x+1,y+1,62,62,'#ece1c4')
               path([[x,y+32],[x+32,y],[x+64,y+32],[x+32,y+64]],'#6e908e')
               knot(x+32,y+32,25,'#e7c386','#284e52')
            }
         }else if(i===34||i===35||i===36){
            rect(0,0,256,256,i===35?'#798987':'#A1644C')
            for(let t=0;t<4;t++){
               const y=t*64
               line(0,y+2,256,y+2,4,'#4b352c');line(0,y+6,256,y+6,3,'#dfb193')
               for(let j=0;j<6;j++){
                  const x=21+j*42.7
                  if(i===35){
                     path([[x+11,y+34],[x+18,y+19],[x+5,y+25],[x-5,y+13],[x-19,y+34],[x-7,y+54],[x+5,y+45],[x+15,y+52]],'#454c4b')
                     line(x-11,y+34,x+18,y+32,2,'#c4b9a4')
                  }else{
                     knot(x,y+36,21,'#573123','#8a5235')
                     knot(x-2,y+33,19,'#ca9173','#734735')
                     oval(x-3,y+32,3,3,'#dba784')
                  }
               }
            }
         }else if(i===37||i===24){
            rect(0,0,256,256,'#4e2b63')
            for(let e of [68,73,84])arc(128,111,e,e===73?3:1,gold)
            for(let j=0;j<36;j++){
               const t=j*pi/18
               oval(128+78*cos(t),111+78*sin(t),9,3.4,gold,t+.861)
            }
            words('P',130,113,102,gold,115,'Georgia','italic bold')
            words('THE PLAYERS',128,222,25,parch)
         }else if(i===38){
            rect(0,0,256,256,'#261f23')
            for(let j of [67,74])arc(128,106,j,3,gold)
            for(let s of sides){
               line(128+s*46,67,128-s*39,143,4,parch)
               line(128+s*33,59,128-s*45,134,4,gold)
            }
            words('N A C',128,102,27,parch,93)
            words('NATIONAL ARTS CLUB',128,208,21,parch)
         }else{
            const labels=['THE PLAYERS','THE GRILL','BILLIARDS','GREAT HALL','NATIONAL ARTS CLUB',
               'MARQUIS GALLERY','15 GRAMERCY PARK SOUTH','THE LIBRARY','16','15','TILDEN','BOOTH',
               'GOETHE    ·    DANTE','FRANKLIN','SHAKSPEARE    ·    MILTON','GRAMERCY PARK',
               'The Players','NATIONAL ARTS CLUB','PORTRAITS','THE SALON','THE STAGE','NEW YORK','1888','1898']
            rect(0,0,256,256,i===46?'#231e21':i>=52&&i<=54?'#787f78':'#33221f')
            box(5,9,246,238,gold,4)
            words(labels[i-40],128,132,i===48||i===49?144:89,i>=52&&i<=54?'#222d2b':parch,227)
            line(21,48,235,48,1.6,gold);line(21,210,235,210,1.6,gold)
         }
      }
      rect(0,0,2048,768,'#342821')
      for(let i=24;i<64;i++)phase(k,function galleryFrame(){
         const r=k.rng(18468+i*197)
         g.save();g.translate((i%8)*256,floor(i/8)*256)
         g.beginPath();g.rect(0,0,256,256);g.clip()
         material(i,r)
         g.restore()
      })
   })
   if(tag.map)tag.map.anisotropy=4
   phase(k,function framed(){
      sheets.set(k.shared,tag)
      if(prints&&tag.map)prints.then(image=>{
         if(!image)return
         tag.map.image.getContext('2d').drawImage(image,0,0)
         tag.map.needsUpdate=true;tag.loaded=true
      })
   })
   return tag
}

function contact(k,a){
   const {T}=k,u=k.eco?9:15,w=20*u,h=35*u,W=2*w
   const data=new Uint8Array(W*h),tex=new T.DataTexture(data,W,h,T.RedFormat)
   tex.name='Gramercy · furniture contact';tex.minFilter=tex.magFilter=T.LinearFilter
   for(let j=0;j<2;j++){
      function mark(x,z,b,d,spread,factor,disc=false){
         const X=(x+10)*u,Z=(1-z)*u
         const lo=max(0,floor(X-(b+spread)*u)),hi=min(w-1,ceil(X+(b+spread)*u))
         for(let q=max(0,floor(Z-(d+spread)*u));q<=min(h-1,ceil(Z+(d+spread)*u));q++){
            const v=abs(q+.5-Z)/u
            for(let i=lo;i<=hi;i++){
               const t=abs(i+.5-X)/u
               const D=disc?sqrt(v*v+t*t)-b:sqrt(max(0,v-d)**2+max(0,t-b)**2)
               const k=1-clamp(0,1,D/spread),index=q*W+j*w+i
               data[index]=max(data[index],floor(255*factor*k*k))
            }
         }
      }
      const {boxes,cols}=a.list[j]
      for(let i=0;i<boxes.length;i+=9)phase(k,function furnitureFeet(){
         for(let [x,z,b,d,c,s] of boxes.slice(i,i+9)){
            const u=b*abs(c)+d*abs(s),v=d*abs(c)+b*abs(s)
            mark(x,z,max(.031,u-.172),max(.031,v-.177),.673,.757)
         }
      })
      phase(k,function chairFeet(){for(let [x,z,r] of cols)mark(x,z,r*.799,r*.799,.457,.697,true)})
   }
   phase(k,function dry(){tex.needsUpdate=true})
   return tex
}
// Small cove lights and pools from the window bays are evaluated in
// house space. The polished floor reflects the bright window rectangles.
// No extra city point lights are allocated for either house.
function material(k,a,b,atlas,open,Y){
   const {T}=k,m=new T.MeshBasicMaterial()
   const map=contact(k,a)
   m.name='Gramercy · furnished rooms'
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'private-clubs-4'
   m.onBeforeCompile=g=>{
      g.uniforms.ghAtlas={value:atlas.map}
      g.uniforms.ghMat={value:new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,Y,b.z).invert()}
      g.uniforms.ghShape={value:new T.Vector4(a.w,a.upper,a.low,a.reach)}
      g.uniforms.ghFoot={value:map}
      g.uniforms.ghOpen=open
      const s=`
       uniform mat4 ghMat;
       uniform sampler2D ghAtlas,ghFoot;
       uniform vec4 ghShape,ghOpen;
       varying vec3 gpP,gpN,gpF;
       varying vec2 gpUV,gpInfo;
       varying float gpSeed;
      `
      g.vertexShader=s+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 tx=ghMat*modelMatrix*instanceMatrix;
         mat3 M=mat3(tx);
         vec3 q=max(vec3(.0000001),vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])));
         gpP=(tx*vec4(position,1.)).xyz;
         gpN=normalize(M*(normal/q));
         gpF=normal;gpInfo=kwItem;gpUV=uv;
         gpSeed=fract(dot(tx[3].xyz,vec3(.583,.71,.043)));
         if(kwItem.x==19.&&kwItem.y==32.){
            vec2 t=(gpP.xz+vec2(1.76,10.809))/vec2(5.85,4.095);
            gpP.y-=dot(t*t,vec2(.384,.313));
            transformed=transpose(M)*(gpP-tx[3].xyz)/q;
         }
         if(kwItem.x==18.){
            float id=mod(kwItem.y,8.);
            float pair=floor(id*.5),side=mod(id,2.)*2.-1.;
            float amount=pair<.5?ghOpen.x:pair<1.5?ghOpen.y:pair<2.5?ghOpen.z:ghOpen.w;
            vec2 hinge=pair<1.5?vec2(-1.671,-1.906):pair<2.5?vec2(7.187,-.051):vec2(-7.017,-.051);
            hinge.x+=side*(pair<1.5?.898:.861);
            float angle=-side*amount*1.541;
            mat2 rotation=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
            gpP.xz=hinge+rotation*(gpP.xz-hinge);
            gpN.xz=rotation*gpN.xz;
            transformed=transpose(M)*(gpP-tx[3].xyz)/q;
         }
      `)
      g.fragmentShader=s+`
         vec3 gpPaper(float id,vec2 uv){
            float tile=id>63.5?id-64.:id;
            vec2 cell=vec2(mod(tile,8.),floor(tile*.125));
            vec2 local=.016+clamp(uv,.0,1.)*.968;
            if(id<23.5)local.y=clamp(uv.y,.0,1.)*.819+.008;
            else if(id>63.5)local.y=clamp(uv.y,.0,1.)*.153+.839;
            vec2 p=(cell+local)*.125;
            return texture2D(ghAtlas,vec2(p.x,1.-p.y)).rgb;
         }
         float gpGrain(vec2 p){
            vec3 v=fract(p.xyx*.1031);
            v+=dot(v,v.yzx+33.33);
            return fract((v.x+v.y)*v.z);
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 x=gpP,n=normalize(gpN);
         vec3 v=normalize((ghMat*vec4(cameraPosition,1.)).xyz-x);
         float w=ghShape.x,level=step(ghShape.y-.133,x.y),h=x.y-mix(ghShape.z,ghShape.y,level);
         float type=floor(gpInfo.x+.5),id=floor(gpInfo.y+.5);
         vec2 uv=vec2(gpUV.x,1.-gpUV.y);
         vec3 c=diffuseColor.rgb;
         float noise=gpGrain(floor(uv*vec2(151.,159.)+gpSeed*117.));
         float sun=smoothstep(-9.,-.29,x.z)*(.36+level*.774);
         vec2 bays=fract((x.xz+vec2(1.7,2.4))/vec2(3.4,4.1))-.5;
         float wash=1.-smoothstep(.04,.578,length(bays));
         float eave=1.-smoothstep(.069,1.382,w-abs(x.x));
         float wall=1.-smoothstep(.025,.589,w-abs(x.x));
         float cornice=1.-smoothstep(.12,.61,abs(3.716-h));
         float facing=max(0.,dot(n,normalize(vec3(-.13,.786,.497))));
         float lamp=.462+.124*gpSeed+.181*wash+.184*facing+.063*n.y;
         float glare=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.24,.761,.53)))),13.);
         vec3 light=vec3(1.172,.847,.578)*lamp+vec3(.258,.293,.392)*sun;
         float shine=.0,cover=.0;
         if(type==4.||type==19.){
            c=gpPaper(id,uv);
            if(abs(gpF.z)<.86)c*=.477;
            light*=1.224+.282*(1.-smoothstep(.25,.747,uv.y));
            shine=.032;
            if(id<23.5){
               float lamp=.71+.56*(1.-smoothstep(.1,.86,length((uv-vec2(.5,.207))*vec2(1.08,.79))));
               float rim=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
               c*=mix(.671,1.,smoothstep(.0,.024,rim))*(.963+.069*noise);
               light=mix(light,vec3(1.24,1.178,1.093),.535)*lamp;
               shine=.061;
            }else if(id>63.5){
               light=vec3(1.24,1.12,.952);shine=.032;
            }
         }else if(type==1.){
            float grain=sin(117.*uv.y+gpSeed*6.+noise*.737+sin(uv.x*11.+gpSeed));
            c*=.916+.057*grain+.104*noise;
            shine=.127;
         }else if(type==2.||type==3.||type==18.){
            float spec=abs(dot(reflect(-v,n),normalize(vec3(.179,.671,.681))));
            c*=.696+.568*spec;
            shine=type==3.?.369:.227;
            if(type==18.){
               if(id>7.5&&id<15.5)c=vec3(.281,.193,.096);
               if(id>15.5)c=vec3(.624,.428,.178);
            }
         }else if(type==6.){
            c=gpPaper(id,uv);
            c*=.847+.188*noise;
         }else if(type==7.){
            if(abs(gpF.z)>.94)c*=vec3(.49)+.877*gpPaper(29.,uv);
            shine=.154;
         }else if(type==8.){
            vec2 pl=x.xz*.717;
            vec2 woodUV=(vec2(6.,3.)+.016+fract(pl)*.968)*.125;
            c=textureGrad(ghAtlas,vec2(woodUV.x,1.-woodUV.y),dFdx(pl)*vec2(.121,-.121),dFdy(pl)*vec2(.121,-.121)).rgb*.627;
            if(n.y<-.82)c=vec3(.79,.72,.61);
            c*=.912+.188*noise;
            vec3 r=reflect(-v,n);float d=clamp(-x.z/max(.018,r.z),0.,21.);
            vec3 f=x+r*d;
            float frame=abs(fract(f.x/2.707)-.5);
            float glint=smoothstep(.22,.51,frame)*smoothstep(.0,.84,r.z)*smoothstep(-18.,-.063,x.z);
            c+=vec3(.119,.107,.081)*glint+.039*wash;
            shine=n.y<-.82?.0:.153;
         }else if(type==9.){
            c*=.896+noise*.124;
         }else if(type==10.){
            c*=.895+.089*noise+.057*cos(116.*uv.x);
         }else if(type==11.||type==12.){
            c*=.831+.217*noise;
         }else if(type==13.){
            c*=gpPaper(28.,uv);
            light+=vec3(.221,.205,.168);
         }else if(type==14.){
            shine=.418;
            c*=.69+.48*wash;
         }else if(type==15.){
            float z=step(.823,uv.y)+step(uv.y,.175);
            c*=.831+.172*noise;
            if(abs(gpF.z)>.967)c+=vec3(.218,.161,.078)*z*step(.793,sin(uv.y*127.));
         }else if(type==16.){
            float vein=sin(18.*(x.x+x.y+x.z)+sin(uv.x*27.)+cos(uv.y*11.));
            c*=.891+.138*noise+.13*smoothstep(.787,1.,vein);
            shine=.144;
         }else if(type==17.){
            c=gpPaper(31.,fract(x.xz*.683));
         }
         if((type==6.||type==8.||type==17.)&&n.y>.71){
            vec2 at=vec2((x.x+10.+level*20.)/40.,(1.-x.z)/35.);
            cover=texture2D(ghFoot,at).r;
         }
         float bounce=.862+.138*smoothstep(.0,.417,h);
         float ao=(1.-.729*cover)*(1.-.18*eave-.13*wall-.097*cornice)*bounce;
         float fresnel=pow(1.-clamp(dot(v,n),0.,1.),3.);
         outgoingLight=light*c*ao+vec3(1.,.841,.621)*shine*(.322*fresnel+.441*glare);
         if(type==8.&&n.y<-.82)outgoingLight=vec3(.549,.434,.311)*(.786+.072*wash+.124*sun);
         if(type==5.)outgoingLight=c*(2.13+.177*n.y);
         if(type==19.)outgoingLight=c*vec3(1.39,1.18,.981)*(.836+.273*wash);
         #include <opaque_fragment>
      `)
   }
   return m
}

const all=new WeakMap()
function key(a,room=true){return a.id*10+(room?1:2)}
function kit(k,b,a,lod){
   const T=k.T,near=!lod,far=lod>=2
   const {box:B,rod:R,plane:F,group:G}=k
   let q=all.get(k.shared)
   if(!q)all.set(k.shared,q={outside:new T.MeshStandardMaterial({metalness:.109,roughness:.682})})
   const Y=k.height(b.x,b.z)
   let m=q[a.id]
   if(near&&!m){
      const art=press(k),open={value:new T.Vector4()}
      m={art,open,inside:material(k,a,b,art,open,Y)}
      m.paper=new T.MeshBasicMaterial({map:art.map,side:T.DoubleSide})
      m.paper.userData.noShadow=true
      m.strong=new T.MeshBasicMaterial({color:0xffe7ae})
      m.strong.userData.noShadow=true
      phase(k,function paint(){q[a.id]=m})
   }
   const clear=k.finish('shopglass'),sky=k.finish('glass')
   const matrix=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3(),rot=new T.Quaternion()
   const euler=new T.Euler(),up=new T.Vector3(0,1,0),vector=new T.Vector3(),stamp=new T.PlaneGeometry()
   const d={k,T,a,b,m,Y,near,far,eco:k.eco,block:a===P?0:1,G,B,R,F,clear,sky}
   function plate(i,x,y,z,W,H,ry=0,rx=0,rz=0,sy=1){
      if(!near)return
      const u=(i%8)*.125,t=1-floor(i/8)*.125,uv=stamp.attributes.uv
      for(let j=0;j<4;j++)uv.setXY(j,u+(j%2?.123:.002),t-(j<2?.002:.123*sy))
      matrix.compose(v.set(x,y,z),rot.setFromEuler(euler.set(rx,ry,rz,'YXZ')),w.set(W,H,1))
      k.add(stamp,m.paper,matrix)
   }
   function beam(x,y,z,X,Y,Z,h,D,c){
      const len=hypot(X-x,Y-y)
      if(len>.001)B((x+X)/2,(y+Y)/2,(z+Z)/2,len,h,D,c,0,0,atan2(Y-y,X-x))
   }
   function arc(x,y,z,r,h,w,D,c,f=0,t=pi){
      const n=near?18:8
      for(let i=0;i<n;i++){
         const a=f+(t-f)*i/n,b=f+(t-f)*(i+1)/n
         beam(x+r*cos(a),y+h*sin(a),z,x+r*cos(b),y+h*sin(b),z,w,D,c)
      }
   }
   function panel(vertices,c,rev=false){
      const I=[],t=new T.BufferGeometry()
      for(let i=2;i<vertices.length;i++)I.push(...(rev?[0,i,i-1]:[0,i-1,i]))
      t.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
      t.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(([x,y,z])=>[x+z*.44,y]),2))
      t.setIndex(I);t.computeVertexNormals();k.add(t,c);t.dispose()
   }
   function batch(room){
      const p=window.CityKoreaWay.fixtures(k,{id:key(a,room),name:(a===P?'Players':'Tilden')+' · '+(room?'rooms':'masonry'),
         geometry(form,T,fine){
            if(form==='loop')return new T.TorusGeometry(.453,.047,3,fine?10:8)
            if(form==='pearl')return new T.SphereGeometry(.5,fine?7:5,3)
            if(form==='post')return new T.CylinderGeometry(.5,.5,1,fine?7:6)
            if(form==='drink')return new T.LatheGeometry([[0,-.5],[.484,-.5],[.481,.164],[.199,.232],[.164,.5],[0,.5]].map(v=>new T.Vector2(...v)),fine?7:5)
            if(form==='taper')return new T.CylinderGeometry(.351,.5,1,fine?12:8)
            return null
         }
      },room?m.inside:q.outside)
      p.ball=(x,y,z,w,h,D,c,t=PLAIN,yaw=0,pitch=0,roll=0)=>p.item('pearl',x,y,z,w,h,D,c,t,-1,yaw,pitch,roll)
      p.pill=(x,y,z,w,h,D,c,t=PLAIN,yaw=0,pitch=0,roll=0)=>p.item('post',x,y,z,w,h,D,c,t,-1,yaw,pitch,roll)
      p.line=(x,y,z,X,Y,Z,r,c,t=PLAIN)=>{
         const length=vector.set(X-x,Y-y,Z-z).length()
         if(length<.0001)return
         p.item('box',(X+x)*.5,(Y+y)*.5,(Z+z)*.5,2*r,length,2*r,c,t,-1,0,0,0,rot.setFromUnitVectors(up,vector.normalize()))
      }
      p.rod=(x,y,z,X,Y,Z,r,c,t=BRONZE)=>{
         const length=vector.set(X-x,Y-y,Z-z).length()
         if(length<.0001)return
         p.item(r<.021?'box':'post',(X+x)*.5,(Y+y)*.5,(Z+z)*.5,2*r,length,2*r,c,t,-1,0,0,0,rot.setFromUnitVectors(up,vector.normalize()))
      }
      p.canvas=(tag,x,y,z,w,h,ry=0,d=.022,lit=false)=>p.item('box',x,y,z,w,h,d,white,lit?NEON:PRINT,tag,ry)
      return p
   }
   d.plate=plate;d.arc=arc;d.beam=beam;d.panel=panel
   if(near){
      d.p=batch(true);d.e=batch(false)
      rooms.set(k.parent,d)
   }
   d.finish=()=>{if(near){phase(k,d.p.deliver,d.e.deliver)}stamp.dispose()}
   return d
}
function view(group,eyePos,site){
   const d=rooms.get(group)
   if(!d)return
   const [x,z]=site.toLocal(eyePos.x,eyePos.z),h=eyePos.y-site.Y-eye,a=d.a
   const show=z> -a.reach-2&&z<29&&abs(x)<a.w+16&&h<a.high+4
   if(!d.inner)d.inner=group.children.filter(o=>o.userData.koreaShop===key(a))
   for(let o of d.inner)o.visible=show
   if(!show){d.m.open.value.set(0,0,0,0);if(d.balls)d.balls.visible=false;return}
   const dist=(x0,z0,h0)=>ease(3.584,1.393,abs(z-z0))*ease(2.606,1.206,abs(x-x0))*ease(1.49,.616,abs(h-h0))
   if(a===P){
      d.m.open.value.set(dist(a.gate,-1.906,a.porch),dist(a.gate,-1.906,a.upper),0,0)
      if(d.balls){
         d.balls.visible=z<-3.844&&h<1.81
         if(d.balls.visible)d.balls.tick(x,z,eyePos.y)
      }
   }else d.m.open.value.set(0,0,dist(N.gate,-.051,N.upper),dist(N.canopy,-.051,N.porch))
}

function shell(d){
   const {a,B,near,far,sky,G}=d
   const {w,d:D,h,front:f}=a
   const col=a===P?0x87513e:0x85584c,cap=0x837161
   const start=a===P?f:-.043
   for(let s of sides){
      B(s*(w-.107),h*.5-.52,(start-D)*.5,.211,h+1.006,D+start,col)
      B(s*(w-.096),h-.034,(start-D)*.5,.198,.143,D+start-.012,cap)
   }
   B(0,h*.5-.52,-D+.103,2*w-.368,h+1.003,.205,col)
   B(0,h-.13,-D*.5,2*w-.316,.19,D-.318,0x656360)
   if(a===N)for(let [x,z,W,L] of [[-7.024,-33.973,3.897,10.374],[7.129,-33.984,3.474,10.421]]){
      B(x,h*.5-.351,z,W,h+.59,L,col)
      B(x,h-.051,z,W+.022,.119,L+.022,0x737069)
   }
   B(0,a.high-.081,(start-D)*.5,2*w-.352,.161,D+start-.014,0x675446)
   if(far){
      B(0,h*.5-.37,f,2*w,h+.74,.384,col)
      if(a===P)B(0,3.527,-.56,w*2,.286,1.937,0x937766)
      return
   }
   for(let i=0;i<7;i++){
      const x=(i-3)*.183*w
      for(let y of [2.619,6.118,9.947,13.387,16.014]){
         if(y+1.66>h)continue
         B(x,y,-D-.029,a===P?.713:1.056,1.654,.071,sky)
         B(x,y-.866,-D-.041,a===P?.822:1.193,.114,.115,cap)
      }
   }
   for(let [x,z,W,H,L] of [[1.31,-15.428,2.87,1.806,3.727],[-1.959,-21.311,2.462,1.08,2.602],[.614,-25.23,1.241,.706,1.146]]){
      B(x,h+H*.5-.101,z,W,H,L,col)
      B(x,h+H-.113,z,W+.137,.15,L+.146,cap)
      for(let i=0;i<6;i++)B(x,h+H-.016,z-L*.39+.15*i*L,W-.24,.04,.048,0x63534c)
   }
   if(!near){
      B(0,a.upper-.089,(f-D)*.5,2*w-.072,.163,D+f-.244,walnut)
      return
   }
   for(let s of sides){
      B((w-.162)*s,h+.037,-D*.5-.717,.104,.219,D-2.213,cap)
      B(s*w*.699,h+.742,-11.208,.491,1.741,.686,col)
      B(s*w*.699,h+1.571,-11.208,.558,.149,.768,cap)
      for(let q of sides)d.R(s*w*.699,h+1.626,-11.208+q*.158,s*w*.699,h+1.967,-11.208+q*.158,.111,0x975842,9)
   }
}
// Floor rectangles meet at the stair stringers. The open well on each
// story leaves the full vertical passage and its sightlines unobstructed.
function levels(d){
   const {a,p}=d,{w,low,upper,front:f,reach:H,high}=a
   function slab(x,X,z,Z,h,c=PARQUET){
      p.box((x+X)*.5,h-.084,(z+Z)*.5,X-x,.168,Z-z,oak,c)
   }
   slab(-w+.182,w-.181,-H-.117,f+.024,low,PARQUET)
   if(a===P){
      slab(-w+.185,.249,pUp.s,f+.171,P.porch,TILE)
      slab(-w+.183,w-.183,pUp.s-.009,f+.012,upper)
      slab(-w+.18,w-.18,-H-.053,pUp.e+.003,upper)
      slab(-2.338,w-.18,pUp.e+.004,pUp.s-.008,upper)
      p.box(-2.287,.586,-7.911,.217,4.179,5.583,mahog,WOOD)
      p.box(-3.533,.727,pUp.e+.114,2.578,4.024,.156,walnut,WOOD)
      p.box(.184,1.034,-4.674,.135,4.879,5.698,mahog,WOOD)
      for(let h of [.32,.969,2.809])p.box(.093,h,-3.48,.093,.131,3.238,oak,WOOD)
      // The grill has a separate coffered ceiling below the reception floor.
      p.box(1.179,2.467,-9.89,7.036,.117,4.823,plaster,CEIL)
      p.box(2.582,2.464,-4.71,4.763,.113,5.477,plaster,CEIL)
      for(let z of [-3.819,-5.964,-8.291,-10.44]){
         const r=z> -7.112
         p.box(r?2.596:1.227,2.363,z,r?4.708:7.023,.142,.16,flax,CEIL)
      }
   }else{
      slab(N.canopy-1.09,N.canopy+1.159,nDown.s,f+.104,N.porch,TILE)
      slab(-w+.186,w-.187,nGrand.s-.01,f+.027,upper)
      slab(-w+.189,w-.19,-H-.044,nGrand.e+.008,upper)
      slab(-w+.194,4.66,nGrand.e+.009,nGrand.s-.011,upper)
      slab(7.029,w-.196,nGrand.e+.009,nGrand.s-.011,upper)
      for(let s of sides)p.box(N.canopy+1.16*s,.362,-1.685,.172,3.353,3.244,walnut,WOOD)
   }
   p.box(0,high-.211,(f-H)*.5,2*w-.417,.156,H+f+.008,linen,CEIL)
}
function roomEnvelope(d,j){
   const {p,a,G}=d,{w,front:f,reach:H}=a
   const y=a.level[j],h=(j?a.high-.278:a.upper-.173)-y
   const dark=a===N&&j===1
   const color=j===0&&a===N?0x48494b:dark?0x714029:a===P&&j===0?0xb2916a:0xcfb289
   function part(x,z,width,D,yaw,side=1){
      G(x,y,z,yaw,()=>{
         p.box(0,h*.5,0,width,h,D,color,dark?WOOD:WALL)
         const face=D*.5
         for(let s of (side===1?[1]:sides)){
            const base=dark?1.457:j===0?.921:1.044
            p.box(0,base*.5,(face+.017)*s,width-.006,base,.047,mahog,WOOD)
            for(let [Y,H,Z,c] of [[.064,.121,.062,strip],[base-.043,.068,.069,gum],[base+.031,.067,.084,walnut],
               [h-.322,.123,.059,dark?gum:flax],[h-.214,.069,.083,dark?walnut:cream],[h-.119,.114,.113,dark?gum:flax],[h-.038,.074,.146,dark?walnut:cream]]){
               p.box(0,Y,(face+Z*.5)*s,width-.008,H,Z,c,dark||Y<1.6?WOOD:PLAIN)
            }
            if(width<.332)continue
            const n=max(1,round(width/.914)),pitch=width/n
            for(let i=0;i<n;i++){
               const x=(i+.5)*pitch-width*.5
               p.box(x,(base+.018)*.5,s*(face+.047),pitch-.126,base-.318,.031,strip,WOOD)
               p.box(x,(base+.012)*.5,s*(face+.062),pitch-.168,base-.37,.021,mahog,WOOD)
               if(dark){
                  p.box(x,h-.436,s*(face+.044),pitch-.133,.105,.064,gum,WOOD)
                  p.box(x,h-.422,s*(face+.084),.061,.067,.024,brass,BRASS,0,0,.78)
               }
            }
         }
      })
   }
   for(let s of sides)part(s*(w-.221),(f-H)*.5,H+f,.069,-s*half)
   part(0,-H+.026,2*w-.361,.141,0)
   for(let u of a.list[j].walls)part(u.x,u.z,u.w,u.d,u.yaw,2)
   for(let z of (a===P?[-8.391,-19.137]:[-6.118,-15.501])){
      if(!j)continue
      p.box(0,y+h-.204,z,2*w-.417,.374,.284,dark?walnut:cream,dark?WOOD:PLAIN)
      p.box(0,y+h-.41,z,2*w-.461,.092,.366,dark?gum:flax,dark?WOOD:PLAIN)
   }
}
function entry(d,x,z,y,j,H){
   const {a,p,B,e,F,near,sky,G}=d
   const width=a===P?.898:.861
   const oak=a===N?0x263235:0x513525
   for(let s of sides)B(x+s*(width+.062),y+H*.5,z,.121,H+.094,.174,walnut)
   B(x,y+H+.017,z,2*width+.224,.142,.154,mahog)
   if(!near){B(x,y+H*.5,z-.064,2*width,H,.074,sky);return}
   for(let [i,s] of sides.entries()){
      const id=j*2+i
      const leaf=(X,Y,Z,w,h,D,c,m=0,rot=0)=>p.item('box',x+X*s,y+Y,z+Z,w,h,D,c,DOOR,id+8*m,0,0,s*rot)
      const X=.5*width
      leaf(X,H*.5,0,width-.021,H-.047,.065,oak)
      for(let q of sides){
         const t=.046*q
         leaf(X,H*.679,t,width-.19,H*.496,.028,a===P?0x4a4d42:0x414849)
         leaf(X,H*.209,t,width-.208,H*.276,.031,a===P?0x793d22:0x263035)
         for(let u of sides){
            leaf(X+u*(width*.5-.087),H*.52,.058*q,.037,H*.886,.029,oak,1)
            leaf(X,H*(.209+.151*u),.058*q,width-.154,.021,.026,oak,1)
            if(a===N){
               leaf(X+.142*u,H*.781,.067*q,.031,H*.291,.033,oak,1,-.421*u)
               leaf(X+.142*u,H*.519,.067*q,.031,H*.291,.033,oak,1,.421*u)
            }
         }
         for(let h of [H*.403,H*.937])leaf(X,h,.056*q,width-.179,.035,.036,brass,1)
         leaf(.139,1.101,.074*q,.111,.301,.054,brass,2)
         leaf(.146,1.123,.123*q,.042,.366,.052,brass,2)
      }
   }
}

function windowBay(d,x,y,z,w,h,col,open=false,panes=2,arch=false,night=false){
   const {B,F,sky,clear,near,e,p,G}=d
   if(near&&open)F(x,y+h*.5,z-.088,w-.051,h-.059,clear)
   else B(x,y+h*.5,z-.098,w,h,.071,sky)
   const rim=night?iron:0x382920
   for(let s of sides)B(x+s*w*.5,y+h*.5,z-.027,.073,h+.05,.096,rim)
   B(x,y-.047,z+.034,w+.244,.118,.197,col)
   B(x,y+h+.032,z+.006,w+.153,.096,.149,col)
   if(arch)d.arc(x,y+h+.137,z+.035,w*.561,w*.381,.111,.14,col,0,pi)
   if(!near)return
   e.box(x,y+h*.578,z-.04,w,.068,.064,rim)
   e.box(x,y+h*.592,z-.012,w+.032,.019,.047,0x938677)
   for(let i=1;i<panes;i++)e.box(x+w*(i/panes-.5),y+h*.5,z-.032,.061,h,.075,rim)
   for(let s of sides){
      e.box(x+s*(w*.5+.101),y+h*.5,z+.018,.123,h+.026,.17,col)
      e.box(x+s*(w*.5+.054),y+h*.5,z+.088,.023,h+.069,.071,0x6e4837)
      if(open){
         G(x+s*(w*.357),y+h*.492,z-.181,0,()=>{
            p.box(0,0,0,w*.216,h*.972,.049,night?0xa4b488:linen,CURTAIN)
            p.box(0,h*.417,.032,w*.253,.126,.044,night?brass:flax,WOOD)
         })
      }
   }
   if(open){
      p.box(x,y+h+.073,z-.206,w+.31,.138,.114,mahog,WOOD)
      p.box(x,y-.092,z-.206,w+.21,.13,.179,mahog,WOOD)
   }else if(Math.round((x+18)*2+y*3)%4===1)e.box(x,y+h*.883,z-.053,w-.116,h*.175,.019,0x685e4c)
   if(arch){
      const r=.474*w
      for(let j=0;j<=8;j++){
         const u=j*pi/8,c=cos(u),s=sin(u)
         e.line(x,y+h+.112,z+.017,x+r*c,y+h+.112+r*.641*s,z+.017,.02,rim)
         e.box(x+w*.556*c,y+h+.116+w*.376*s,z+.106,.111,.138,.059,j%2?0x675344:rose,0,0,0,u-half)
      }
      e.box(x,y+h+.18+w*.382,z+.11,.142,.234,.077,col)
   }
}
function frontage(d,y,Y,z,col,bays,D=.195){
   const {a,B}=d
   let left=-a.w+.009
   const panel=(u,v,h,H)=>{
      if(v-u>.005&&H-h>.004)B((u+v)*.5,(h+H)*.5,z-D*.5,v-u,H-h,D,col)
   }
   for(let [x,w,b,h] of bays){
      const u=x-w*.5,v=x+w*.5
      panel(left,u,y,Y);panel(u,v,y,b);panel(u,v,b+h,Y)
      left=v
   }
   panel(left,a.w-.01,y,Y)
}
const galleryPillars=[-4.789,-3.14,-.081,3.092,4.801]
function playerHouse(d){
   const {a,k,B,G,near,far}=d
   const brown=0x825b4c,bronze=0x493633,cream=0xa38570
   const wall=0xb59f86,plaza=0x938070
   const {w,front:z}=a
   for(let h of [a.porch,a.upper,a.high]){
      B(0,h-.181,-.813,10.113,.284,2.259,h===a.porch?0x6b4c3a:brown)
      B(0,h-.028,-.847,10.101,.063,2.224,h===a.porch?0xa58a72:plaza)
      if(h!==a.porch){
         B(0,h-.381,.042,10.072,.123,.489,cream)
         B(0,h-.249,.255,10.187,.101,.156,bronze)
         B(0,h+.039,.153,10.119,.093,.302,brown)
      }
   }
   if(far)return
   for(let j=0;j<2;j++){
      const y=j?a.upper:a.porch,Y=j?a.high:a.upper
      const h=j?2.863:2.613,bays=[[a.gate,1.864,y,h+.272],[1.119,1.328,y+(j?.361:.731),j?2.683:1.841],[3.737,1.091,y+(j?.357:.716),j?2.697:1.854]]
      frontage(d,j?y-.033:a.low-.184,Y-.077,z,j?wall:brown,bays)
      for(let [x,W,b,H] of bays.slice(1))windowBay(d,x,b,z,W,H,brown,true,j?2:3)
      entry(d,a.gate,-1.906,y,j,h)
      windowBay(d,a.gate,y+h+.088,z,1.801,.246,brown,false,3)
      for(let x of galleryPillars){
         const h=Y-y
         const w=abs(x)>4?.427:.371
         B(x,y+.229,-.036,w+.14,.461,w+.169,brown)
         B(x,Y-.534,-.034,w+.13,.264,w+.137,brown)
         if(near){
            const e=d.e
            e.pill(x,(y+Y)*.5-.013,-.033,w+.023,h-.754,w+.018,j?0x74564a:0x765344)
            for(let [u,v,q] of [[y+.48,.112,.163],[y+.547,.045,.098],[Y-.726,.084,.094],[Y-.644,.106,.171]])e.pill(x,u,-.033,w+q,v,w+q,cream)
            for(let t of sides){
               e.box(x+(w*.5+.021)*t,Y-.568,.164,.071,.114,.082,0xab8a6a)
               e.box(x+(w*.5+.018)*t,y+.329,.188,.049,.102,.048,bronze)
            }
         }else B(x,(y+Y)*.5,-.033,w,h-.722,w,brown)
      }
   }
   for(let s of sides){
      B(s*4.943,3.731,-1.054,.196,7.483,1.646,brown)
      B(s*4.859,7.611,-1.027,.184,.305,1.941,wall)
   }
   const floors=[a.high,10.93,14.172,16.238]
   for(let j=0;j<3;j++){
      const y=floors[j],Y=floors[j+1],h=j===2?1.258:2.161
      const bottom=y+(j===2?.432:.579)
      const bay=[[-2.729,2.187,bottom,h],[.649,1.291,bottom,h],[3.451,1.263,bottom,h]]
      frontage(d,y,Y,z,wall,bay,.311)
      for(let [x,w] of bay){
         windowBay(d,x,bottom,z,w,h,bronze,false,w>2?3:2)
         B(x,bottom+h+.151,z+.137,w+.437,.111,.28,cream)
         B(x,bottom+h+.238,z+.112,w+.322,.092,.182,0x796354)
      }
      if(near)for(let i=1;i<=7;i++){
         if(j===2&&i>4)continue
         const v=y+i*.391
         let lo=-w+.047
         for(let [x,W] of [...bay,[w,0]]){
            const end=x-W*.5-.034
            if(end>lo)d.e.box((lo+end)*.5,v,z+.01,end-lo,.012,.022,0x957663)
            lo=x+W*.5+.014
         }
      }
   }
   B(0,16.614,z-.111,10.066,.769,.222,0x8a6653)
   B(0,16.287,z+.075,10.134,.124,.321,cream)
   B(0,16.879,z+.181,10.187,.193,.594,0x7b6551)
   B(0,17.032,z+.144,10.175,.102,.626,plaza)
   if(!near)return
   for(let j=0;j<18;j++){
      const x=(j-8.5)*.546
      d.e.box(x,16.633,z+.118,.106,.353,.276,brown)
      d.e.ball(x+.242,16.562,z+.082,.154,.154,.071,cream)
   }
}
function rail(d,x,X,z,y,H,count,rich=true){
   const {e}=d
   if(!d.near){
      d.B((x+X)*.5,y+H,z,X-x,.069,.073,iron)
      for(let i=0;i<=12;i++)d.B(x+(X-x)*i/12,y+H*.5,z,.046,H,.058,iron)
      return
   }
   for(let [h,D] of [[.042,.058],[H-.019,.061],[H*.858,.029],[.167,.027]])e.box((x+X)*.5,y+h,z,X-x,D,.071,iron)
   for(let j=0;j<=count;j++){
      const u=x+(X-x)*j/count
      e.pill(u,y+H*.5,z,.029,H,.029,iron)
      if(!rich&&j%2)continue
      e.item('loop',u,y+H*.516,z+.021,.145,.517,.18,iron)
      e.ball(u,y+H*.787,z+.028,.072,.091,.053,j%2?brass:gilt)
      e.ball(u,y+.182,z+.025,.058,.071,.047,bronze)
      if(j%4===0)e.box(u,y+H*.499,z,.049,H,.054,iron)
   }
}
function clubLantern(d,x,y,z,size=1){
   const {e,G}=d
   G(x,y,z,0,()=>{
      const w=size
      e.box(0,-.312,-.356,.116,.56,.125,iron)
      e.line(0,-.31,-.367,0,-.25,-.054,.029,iron)
      e.item('loop',0,-.344,-.192,.326,.297,.226,iron,0,-1,half)
      e.pill(0,-.196,0,.121,.173,.121,iron)
      e.pill(0,-.127,0,.227*w,.076,.227*w,bronze)
      d.R(0,-.097,0,0,.248,0,.124*w,d.m.strong,6)
      e.pill(0,.267,0,.361*w,.048,.361*w,iron)
      e.item('taper',0,.341,0,.34*w,.116,.34*w,iron)
      e.ball(0,.423,0,.089,.131,.089,brass)
      for(let i=0;i<6;i++){
         const c=cos(i*pi/3),s=sin(i*pi/3)
         e.line(.132*w*c,-.123,.132*w*s,.16*w*c,.262,.16*w*s,.013,iron)
      }
   })
}
function mask(d,x,y,z,happy,scale=1){
   const {e,G}=d
   G(x,y,z,0,()=>{
      e.ball(0,0,0,.197*scale,.266*scale,.061,brass)
      for(let s of sides){
         e.ball(s*.047*scale,.024*scale,.039,.059*scale,.022,.017,iron,0,0,0,s*(happy?-.19:.23))
         e.line(s*.068*scale,.058*scale,.041,s*.011*scale,.061*scale,.043,.009,gilt)
         e.line(s*.046*scale,(happy?-.05:-.092)*scale,.042,0,(happy?-.093:-.048)*scale,.045,.011,iron)
      }
      e.ball(.002,-.011,.041,.033,.067,.033,gilt)
   })
}
function playersDetail(d){
   if(d.far)return
   const {near,G,e,plate,B}=d
   rail(d,-4.789,4.781,.173,P.upper+.11,.846,61)
   rail(d,-4.848,4.787,.153,P.high+.114,.886,64,false)
   rail(d,-4.871,-3.125,.103,P.porch,.936,10,false)
   rail(d,-.124,4.809,.096,P.porch,.934,28,false)
   if(!near)return
   for(let x of [-3.134,-.104])clubLantern(d,x,2.781,.524,1.233)
   plate(48,-.471,1.986,-1.929,.41,.325)
   plate(40,-1.67,3.166,-1.901,1.321,.19)
   for(let i=0;i<37;i++){
      const x=.35+i*.117
      e.pill(x,1.325,-.85,.026,2.171,.026,iron)
      for(let h of [.724,1.832,2.114])e.ball(x,h,-.822,.058,.081,.046,brass)
      if(i%2===0)e.item('loop',x,1.237,-.858,.187,.722,.318,iron)
   }
   for(let h of [.418,.594,1.571,2.353])e.box(2.456,h,-.839,4.396,.031,.052,iron)
   for(let x of [-4.088,1.036,3.814]){
      e.box(x,.229,-.324,.979,.325,.441,0x7f5640)
      e.box(x,.392,-.323,1.033,.053,.47,0x614033)
      for(let i=0;i<19;i++){
         const u=x+(i-9)*.047,z=-.354+.112*cos(i*5.13),h=.453+.152*abs(sin(i*1.61))
         e.line(u,.379,z,u+.012,h,z,.013,pine)
         e.ball(u,h,z,.12,.092,.115,i%3?leaf:i%2?0xf2d5c1:0xb64b5d)
      }
   }
   const x=-1.616,h=P.upper+.846
   for(let s of sides){
      for(let i=0;i<8;i++){
         const a=i*.116
         e.item('loop',x+s*(.84-a),h+.07+.39*a+.426*a*a,.267,.143,.223,.23,brass,0,-1,0,0,.46*s)
      }
      mask(d,x+.137*s,h-.339,.267,s===1)
      e.ball(x+.276*s,h-.347,.248,.108,.137,.079,gilt)
   }
   e.item('loop',x,h-.293,.21,.83,.541,.253,brass)
   e.ball(x,h+.736,.237,.169,.206,.141,gilt)
   // Purple standard hanging from the angled pole, creased in depth.
   const {T,k}=d
   d.R(.729,7.991,-1.788,.729,10.971,2.953,.036,plaster)
   e.ball(.729,10.993,2.958,.111,.111,.111,brass)
   const v=[],uv=[],indices=[],n=12,m=8
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=i/n,t=j/m
      v.push(.729+.115*sin(7*u+t*2)+.284*t,9.971+.911*u-t*2.281-.083*sin(u*6+t),1.337+u*1.468-.081*t)
      uv.push(.625+.123*u,.499-.123*t)
      const q=i*(m+1)+j
      if(i<n&&j<m)indices.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)
   }
   const g=new T.BufferGeometry()
   g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
   k.add(g,d.m.paper);g.dispose()
}

const tileRed=0xbd7d61,stoneRose=0xb16c55,ash=0x90604b,grain=0x74513f,band=0x607676
const nacDoors=[N.canopy,N.gate]
const tBays=[[-7.024,2.746,.279],[-2.299,3.059,.869],[3.382,3.324,.435]]
function profiles(d,x,w,y,z,color=tileRed){
   const {B}=d
   B(x,y-.089,z,w,.167,.208,grain)
   B(x,y+.014,z+.027,w+.123,.084,.243,color)
   B(x,y+.093,z+.052,w+.177,.069,.251,ash)
   if(!d.near)return
   B(x,y-.123,z+.106,w-.016,.036,.064,band)
   for(let i=0;i<floor(w/.183);i++){
      const q=x+(i-(floor(w/.183)-1)*.5)*.183
      d.e.box(q,y-.233,z+.053,.089,.177,.13,color)
   }
}
function nacFront(d){
   if(d.far)return
   const {B,G,near,e}=d,z=N.front,H=N.upper,h=N.high
   const panes=[[-2.31,2.959,N.low+.316,2.31],[3.372,3.184,N.low+.41,2.101]]
   const lower=[[N.canopy,1.826,N.porch,1.988],...panes]
   frontage(d,N.low-.187,H,z,ash,lower)
   for(let [x,w,y,h] of panes)windowBay(d,x,y,z,w,h,ash,true,4,false,true)
   entry(d,N.canopy,-.051,N.porch,3,1.876)
   // Three projecting window groups at the parlor level, the eastern
   // oriel and west rectangular bay anchored on continuous stone piers.
   for(let j=0;j<3;j++){
      const y=[H,h,10.276][j],Y=[h,10.276,13.837][j]
      const bottom=y+(j?.63:.54),U=Y-bottom-(j?.69:.832)
      const bays=[]
      if(j===0)bays.push([-7.024,2.743,bottom,U])
      else for(let x of [-7.871,-6.322])bays.push([x,1.074,bottom,U-.257])
      bays.push([-2.292,3.072,bottom,U],[3.383,3.312,bottom,U])
      if(!j)bays.push([N.gate,1.778,H,2.879])
      else bays.push([N.gate,1.221,bottom,U-.319])
      frontage(d,y,Y,z,j===0?tileRed:stoneRose,bays)
      for(let [x,w,y,h] of bays){
         if(!j&&x===N.gate)continue
         const bay=tBays.find(t=>abs(t[0]-x)<.066)
         if(!bay){
            windowBay(d,x,y,z,w,h,ash,false,1,true,true)
            continue
         }
         const deep=x<0&&x>-5
         const off=bay[2],v=z+off
         windowBay(d,x,y,v,w,h,stoneRose,j===0,deep?2:3,false,true)
         for(let s of sides){
            const u=x+s*w*.5
            G(u,0,v,deep?s*.816:0,()=>{
               const W=deep?1.097:.153
               if(deep){
                  B(.58*s,y-.261,-.139,W+.158,.513,.148,stoneRose)
                  B(.58*s,y+h+.336,-.138,W+.144,.701,.144,stoneRose)
                  windowBay(d,s*.48,y,-.017,.854,h,ash,j===0,1,false,true)
               }else B(.073*s,y+h*.5,-off*.5,.134,h+.27,off+.064,tileRed)
               if(near){
                  e.pill(0,y+h*.5,.042,.138,h+.112,.138,tileRed)
                  for(let a of [y+.036,y+h-.067,y+h+.092])e.pill(0,a,.033,.192,.087,.182,grain)
                  e.pill(0,y+h*.5,.058,.155,.081,.156,band)
               }
            })
            if(near){
               const xx=x+w*(s*.5)
               for(let t of [y+.193,y+h-.12]){
                  d.e.box(xx,t,v+.133,.132,.09,.068,stoneRose)
                  d.e.ball(xx,t+.084,v+.18,.119,.114,.072,tileRed)
               }
            }
         }
         B(x,y-.211,v-off*.5,w+.214,.405,off+.111,stoneRose)
         B(x,y+h+.273,v-off*.5,w+.231,.451,off+.142,tileRed)
         profiles(d,x,w+.362,y-.119,v+.042)
         profiles(d,x,w+.39,y+h+.193,v+.031)
         if(j===0&&near){
            for(let t of [-.562,.562]){
               const a=x+t*w*.424
               e.pill(a,y+h*.5,v+.036,.117,h+.06,.14,tileRed)
               e.box(a,y+h*.459,v+.078,.116,.051,.075,band)
               e.pill(a,y+.085,v+.051,.179,.149,.154,stoneRose)
            }
         }
      }
      if(!j){
         entry(d,N.gate,-.051,H,2,2.447)
         windowBay(d,N.gate,H+2.547,z,1.717,.352,ash,false,3)
      }
   }
   const top=[[-7.879,1.038],[-6.34,1.029],[-3.418,1.089],[-1.894,1.011],[2.876,1.054],[4.04,1.063],[N.gate,1.184]]
   frontage(d,13.837,17.482,z,stoneRose,top.map(([x,w])=>[x,w,14.547,1.87]))
   for(let [x,w] of top)windowBay(d,x,14.547,z,w,1.87,ash,false,1,true,true)
   B(0,17.943,z-.476,17.701,1.019,.452,ash)
   B(0,18.996,z-.513,17.642,1.031,.44,0x6a4b3f)
   profiles(d,0,17.751,17.63,z-.005)
   for(let [x,w] of [[-7.024,3.603],[3.397,4.122],[7.209,2.482]]){
      B(x,18.187,z-.127,w,1.239,.264,stoneRose)
      profiles(d,x,w+.043,18.85,z+.043)
   }
   for(let [x,w] of [[-7.035,1.661],[3.332,2.568],[N.gate,2.475]]){
      const y=x===N.gate?H+3.003:18.793,h=x===N.gate?1.174:1.066
      const u=z+.281
      d.panel([[x-w*.5,y,u],[x+w*.5,y,u],[x,y+h,u]],tileRed)
      for(let s of sides){
         d.beam(x+w*.5*s,y,u+.027,x,y+h,u+.027,.114,.214,ash)
         if(near)d.beam(x+w*.418*s,y+.068,u+.109,x,y+h-.151,u+.109,.046,.084,stoneRose)
         if(near){
            e.pill(x+w*.479*s,y+.087,u+.033,.111,.471,.122,tileRed)
            e.ball(x+w*.479*s,y+.38,u+.049,.184,.216,.17,ash)
         }
      }
      if(near){
         e.pill(x,y+h+.072,u,.127,.328,.127,grain)
         e.item('taper',x,y+h+.332,u,.196,.276,.192,ash)
         relief(d,x,y+.394,u+.033,.982)
      }
   }
   if(!near)return
   for(let i=0;i<13;i++){
      const x=-4.869+i*.448
      B(x,18.135,z-.182,.394,.816,.126,d.sky)
      e.box(x+.214,18.122,z-.092,.062,.914,.086,iron)
   }
   for(let x of [-8.579,-5.543,1.502,5.477,8.53]){
      for(let j=0;j<4;j++)e.box(x,4.084+j*3.925,z+.061,.121,3.721,.202,ash)
   }
   for(let x of [-7.852,-6.24,-3.281,-1.49,2.351,4.19,7.04]){
      for(let h of [13.662,17.551]){
         e.box(x,h,z+.057,1.284,.116,.079,band)
         for(let i=-3;i<=3;i++)e.box(x+i*.16,h,z+.115,.072,.073,.045,0x98977d,0,0,0,.753)
      }
   }
}
// The carved portrait courses occupy the narrow strip between the bay
// windows. Five tiny reliefs and the inscriptions use their own frames.
function relief(d,x,y,z,k){
   const {e}=d
   e.item('loop',x,y,z+.034,.511*k,.521*k,.436,ash)
   e.ball(x,y,z+.062,.447*k,.457*k,.065,grain)
   e.ball(x,y+.016,z+.103,.251*k,.311*k,.189,stoneRose)
   e.ball(x,y-.006,z+.142,.204*k,.268*k,.118,tileRed)
   e.ball(x,y-.008,z+.209,.051*k,.102*k,.079,stoneRose)
   e.box(x,y-.091,z+.193,.069*k,.009,.026,grain)
   for(let s of sides){
      e.ball(x+.049*s*k,y+.024,z+.195,.046,.02,.025,grain)
      e.ball(x+.113*s*k,y+.017,z+.146,.047,.076,.052,tileRed)
      for(let i=0;i<4;i++)e.ball(x+.105*k*cos(i*.436)*s,y+.051+.081*sin(i*.436),z+.128,.076,.069,.066,ash)
   }
}
function artsDetail(d){
   if(d.far)return
   const {B,plate,e,near,G}=d
   const a=N.gate
   for(let s of sides){
      B(a+1.044*s,3.471,.109,.217,2.946,.335,stoneRose)
      for(let y of [2.237,2.399,4.659,4.841])B(a+s*1.022,y,.167,.309,.133,.371,tileRed)
   }
   B(a,5.061,.17,2.243,.197,.406,ash)
   B(a,2.013,.174,2.363,.218,.514,tileRed)
   // Black marquee next to the National Arts Club’s eastern gallery entry.
   const x=N.canopy
   B(x,2.21,1.091,3.026,.298,2.519,0x302936)
   for(let s of sides){
      B(x+s*.735,2.511,1.061,1.58,.117,2.562,0x242028,0,0,-s*.301)
      B(x+s*1.145,1.133,2.179,.061,2.166,.062,iron)
   }
   d.panel([[x-1.514,2.226,2.352],[x+1.515,2.226,2.352],[x,2.774,2.352]],0x302936)
   if(!near)return
   for(let s of sides){
      e.ball(x+s*1.148,.186,2.17,.188,.113,.167,brass)
      e.box(x+s*.751,2.526,2.372,1.628,.037,.05,iron,0,0,0,-s*.297)
   }
   plate(38,x,2.477,2.375,.408,.363)
   plate(46,x,2.203,2.371,2.538,.216)
   plate(44,a,5.036,.392,1.414,.182)
   const X=.39
   for(let i=0;i<3;i++){
      const y=3.003+i*.913
      B(X,y,.102,1.692,.537,.219,stoneRose)
      for(let j=0;j<11;j++){
         const u=X+(j-5)*.149
         e.box(u,y,.23,.103,.201,.059,ash,0,0,0,.63)
         e.ball(u,y+.171,.241,.136,.086,.08,tileRed)
         e.ball(u,y-.143,.246,.102,.088,.075,tileRed)
      }
      if(i===1)relief(d,X,y,.269,1.03)
      else for(let s of sides)relief(d,X+s*.387,y,.269,1.059)
      for(let h of [-.31,.34]){
         B(X,y+h,.097,1.796,.138,.186,band)
         plate(35,X,y+h,.198,1.738,.119,0,0,0,.248)
      }
      plate(52+i,X,y-.31,.208,1.284,.119)
   }
   for(let j=0;j<4;j++){
      const h=2.072+j*3.821
      for(let [x,w,v] of tBays)for(let i=-2;i<=2;i++){
         plate(34,x+i*w/5,h,v-.017,w/5,.164,0,0,0,.249)
      }
   }
   for(let s of sides){
      e.pill(a+s*.977,3.546,.315,.196,2.616,.182,tileRed)
      e.pill(a+s*.977,3.793,.307,.213,.094,.211,band)
      if(s===1)for(let x of [-8.559,-5.381,-4.339,-.401,1.436,5.461]){
         e.pill(x,3.922,.121,.156,3.228,.148,stoneRose)
         e.pill(x,4.418,.127,.174,.087,.168,band)
      }
   }
   const x0=-5.548,X0=5.921
   B(.198,.003,1.07,X0-x0,.263,.207,ash)
   rail(d,x0,X0,1.062,.067,.831,74,false)
   for(let i=0;i<5;i++){
      const u=-4.442+i*2.183
      e.box(u,.307,.713,1.847,.311,.451,0x553226)
      for(let j=0;j<17;j++){
         const x=u+(j-8)*.101,h=.476+.178*sin(i+j*1.24)**2
         e.ball(x,h,.698,.197,.269,.194,j%2?0x4a6147:0x597148)
         if(j%3===1)e.ball(x,h+.149,.727,.083,.096,.087,j%2?0xdc875c:ivory)
      }
   }
}

function stairs(d,r){
   const {near,p,B,G,e}=d
   const {x,s,e:end,n,w,rise,step,y,Y,front}=r
   if(!near&&!front)return
   for(let i=0;i<n;i++){
      const z=s+step*(i+.5),h=y+rise*(i+1)
      if(front){
         B(x,h-.127,z,w+.021,.254,-step-.009,tileRed)
         if(near)e.box(x,h-.012,z-step*.44,w+.042,.034,.061,ash)
      }else{
         p.box(x,h-.124,z,w+.022,.235,-step+.007,walnut,WOOD)
         p.box(x,h-.016,z-step*.462,w+.053,.034,.051,oak,WOOD)
         if(r.rug){
            p.item('box',x,h+.003,z,w*.731,.021,-step-.013,crimson,RUG,39)
            p.box(x,h-.078,z-step*.476,w*.732,.18,.032,oxblood,CLOTH)
            p.rod(x-w*.388,h+.027,z+step*.382,x+w*.388,h+.027,z+step*.382,.012,brass,BRASS)
         }
      }
   }
   for(let u of sides){
      const t=x+u*w*.5
      if(front){
         const L=hypot(Y-y,end-s)
         B(t,(y+Y)*.5+.141,(s+end)*.5,.271,.431,L+.163,stoneRose,0,atan2(Y-y,s-end))
         B(t,(y+Y)*.5-.141,(s+end)*.5,.255,.486,L+.074,tileRed,0,atan2(Y-y,s-end))
         B(t,.562,s-.084,.347,1.016,.412,tileRed)
         B(t,1.101,s-.077,.369,.142,.422,ash)
         if(!near)continue
         e.ball(t,1.384,s-.077,.233,.381,.233,ivory)
         e.line(t,y+.916,s,t,Y+.877,end,.036,brass)
         for(let i=0;i<=n;i+=2){
            e.pill(t,y+.595+rise*i,s+step*i,.042,.649,.051,iron)
            e.pill(t,y+.868+rise*i,s+step*i,.084,.073,.084,brass)
         }
         continue
      }
      p.line(t,y-.094,s,t,Y-.082,end,.121,mahog,WOOD)
      p.line(t,y+.898,s,t,Y+.877,end,.046,walnut,WOOD)
      p.line(t,y+.943,s,t,Y+.926,end,.024,oak,WOOD)
      for(let i=0;i<=n;i++){
         const z=s+i*step,h=y+i*rise
         if(i===0||i===n){
            p.box(t,h+.474,z,.128,1.024,.129,walnut,WOOD)
            p.box(t,h+.974,z,.186,.074,.193,gum,WOOD)
            p.ball(t,h+1.076,z,.153,.164,.153,oak,WOOD)
         }else{
            p.pill(t,h+.442,z,.056,.941,.054,mahog,WOOD)
            p.ball(t,h+.631,z,.091,.145,.09,oak,WOOD)
            p.box(t,h+.169,z,.085,.289,.079,mahog,WOOD)
         }
      }
   }
   if(!near||front||r===nDown)return
   const ytop=r.a.upper
   if(r===pDown)return
   // Solid posts along the upper-floor edges of each stairwell.
   for(let u of sides){
      const X=x+u*(w*.5+.113)
      p.line(X,ytop+.882,s,X,ytop+.882,end,.044,mahog,WOOD)
      const count=ceil((s-end)/.179)
      for(let i=0;i<=count;i++){
         const z=s+(end-s)*i/count
         p.pill(X,ytop+.425,z,.045,.88,.048,walnut,WOOD)
      }
   }
   const cap=r===pUp?s:end
   p.box(x,ytop+.87,cap,w+.234,.083,.076,oak,WOOD)
   for(let i=-5;i<=5;i++)p.pill(x+i*w*.091,ytop+.446,cap,.049,.838,.048,walnut,WOOD)
}
function entrance(d){
   const {a,p,G}=d
   if(a===P){
      for(let u of [-4.786,-2.263,.117]){
         const n=u< -4?7:5
         for(let i=0;i<n;i++){
            const z=(u===-2.263?-5.792:-2.913)-i*1.117
            const t=u< -4?half:-half
            const h=i===0?1.884:1.637+.37*i
            G(u,h,z,t,()=>{
               p.box(0,0,0,.791,1.031,.067,gilt,BRASS)
               p.canvas((i+floor(-u*7))%12,0,0,.051,.708,.94)
            })
         }
      }
      p.box(-2.319,.995,-5.049,.321,2.524,.219,walnut,WOOD)
      p.canvas(42,-.984,2.731,-5.064,1.262,.224)
      p.canvas(43,-3.57,2.74,-5.073,1.257,.237)
      p.box(-2.296,2.858,-5.183,4.727,.469,.127,mahog,WOOD)
      p.box(-2.302,2.591,-5.147,4.843,.077,.156,oak,WOOD)
   }else{
      p.canvas(45,-6.986,1.872,-.667,1.82,.201)
      p.box(-7.008,1.872,-.733,1.97,.288,.081,walnut,WOOD)
      p.canvas(47,.326,5.147,-5.994,1.694,.236)
      p.box(.326,5.126,-6.067,1.914,.335,.109,walnut,WOOD)
   }
}

function art(d,j,q){
   const {G,p,a,eco}=d
   const {x,y,z,n,yaw,style}=q
   const ratio=formats[n]||q.w/q.h
   const w=min(q.w,.021+ratio*(q.h-.024)),h=min(q.h,.024+(q.w-.021)/ratio)
   G(x,y+a.level[j],z,yaw,()=>{
      const W=w*.5,H=h*.5,c=style?iron:bronze
      p.box(0,0,.101,w+.117,h+.114,.114,c,style?PLAIN:BRASS)
      p.canvas(n,0,0,.169,w-.021,h-.024)
      for(let s of sides){
         p.box((W+.014)*s,0,.184,.064,h+.087,.072,c,BRASS)
         p.box(0,(H+.017)*s,.18,w+.128,.063,.074,c,BRASS)
         if(!style&&!eco){
            p.box((W-.023)*s,0,.19,.028,h-.011,.041,gilt,BRASS)
            p.box(0,(H-.012)*s,.197,w-.017,.026,.039,gilt,BRASS)
         }
      }
      if(!style){
         const wide=min(.386,w*.73)
         p.box(0,-H-.067,.207,wide+.037,.078,.041,gilt,BRASS)
         p.canvas(64+n,0,-H-.067,.236,wide,wide*.15,0,.011)
         if(h>1.35){
            p.line(0,H+.112,.145,0,H+.208,.42,.022,brass,BRASS)
            p.box(0,H+.218,.42,w*.694,.067,.144,bronze,BRASS)
            p.box(0,H+.179,.426,w*.642,.019,.076,warm,LIGHT)
         }
      }else{
         p.box(0,-H-.173,.117,.368,.108,.031,linen)
         p.canvas(64+n,0,-H-.173,.146,.337,.053,0,.013)
      }
   })
}
function chairModel(d,j,o){
   const {a,G,p,eco}=d,{x,z,yaw,style:t,color:c}=o
   G(x,a.level[j],z,yaw,()=>{
      const big=t===1||t===2,stool=t===3,y=stool?.648:.418,w=t===2?1.087:t===1?.461:.236
      if(stool){
         p.pill(0,.061,0,.378,.073,.38,mahog,WOOD)
         p.pill(0,.342,0,.086,.542,.086,brass,BRASS)
         p.item('loop',0,.263,0,.408,.398,.246,brass,BRASS,-1,0,half)
         p.pill(0,.601,0,.406,.097,.406,walnut,WOOD)
         p.pill(0,.677,0,.439,.092,.441,c,LEATHER)
         return
      }
      for(let s of sides)for(let u of sides){
         const X=s*(w-.049),Z=(big?.348:.194)*u
         p.box(X,.192,Z,big?.056:.032,.364,big?.056:.035,big?mahog:brass,big?WOOD:BRASS,0,-.067*u,.034*s)
      }
      if(big){
         p.box(0,.275,0,w*1.971,.183,.748,mahog,WOOD)
         p.box(0,.383,0,w*1.945,.174,.781,c,LEATHER)
         p.box(0,.674,-.311,w*1.943,.562,.171,c,LEATHER,0,-.157)
         p.pill(0,.929,-.354,.116,w*1.967,.125,c,LEATHER,0,0,half)
         for(let s of sides){
            p.box((w-.081)*s,.496,-.022,.173,.422,.724,c,LEATHER)
            p.pill((w-.075)*s,.68,-.024,.181,.753,.194,c,LEATHER,0,half)
            p.ball((w-.075)*s,.679,.359,.178,.178,.064,c,LEATHER)
            if(!eco)for(let n=0;n<8;n++){
               const b=tau*n/8
               p.ball((w-.075)*s+.061*cos(b),.68+.061*sin(b),.393,.014,.014,.013,brass,BRASS)
            }
         }
         if(!eco)for(let v=0;v<(t===2?12:4);v++)for(let h of [0,1]){
            const X=-w+.243+v*.144+h*.067
            p.ball(X,.597+h*.162,-.213-.031*h,.023,.022,.018,mahog,PLAIN)
         }
      }else{
         p.box(0,.37,0,.486,.074,.441,brass,BRASS)
         p.box(0,.428,.019,.482,.076,.429,c,CLOTH)
         for(let s of sides){
            p.pill(s*.201,.643,-.218,.037,.639,.037,brass,BRASS,0,-.066)
            p.ball(s*.201,.963,-.238,.06,.06,.058,gilt,BRASS)
            p.box(s*.197,.234,0,.031,.039,.419,bronze,BRASS)
         }
         for(let h of [.606,.861,.933])p.box(0,h,-.219,.412,.031,.032,brass,BRASS)
         if(!eco)for(let x of [-.122,-.041,.041,.122])p.pill(x,.744,-.216,.021,.251,.022,gilt,BRASS)
      }
   })
}
function vase(d,x,y,z,flowers=true){
   const p=d.p
   p.item('taper',x,y+.114,z,.169,.207,.169,0x4d756d,GLASS)
   p.pill(x,y+.206,z,.128,.038,.128,brass,BRASS)
   if(!flowers)return
   for(let i=0;i<9;i++){
      const t=i*2.398,U=x+.128*sin(t),V=z+.121*cos(t),h=y+.372+.086*cos(t*.76)
      p.line(x,y+.198,z,U,h,V,.007,leaf,CLOTH)
      p.ball(U,h,V,.087,.087,.081,i%3?0xb63c47:0xffc1a0,CLOTH)
   }
}
function tableModel(d,j,o){
   const {a,p,G,eco}=d,{x,z,w,h,d:D,kind:t,yaw}=o
   G(x,a.level[j],z,yaw,()=>{
      if(t===5||t===1){
         p.pill(0,.074,0,w*.512,.109,D*.511,strip,WOOD)
         p.pill(0,h*.5,0,.146,h-.099,.146,gum,WOOD)
         p.pill(0,h-.089,0,w*.697,.106,D*.697,walnut,WOOD)
         p.pill(0,h-.018,0,w,.066,D,t===1?oak:linen,t===1?WOOD:CLOTH)
         if(t===5){
            p.pill(0,h-.158,0,w+.039,.245,D+.039,linen,CLOTH)
            for(let i=0;i<6;i++){
               const u=i*pi/3,c=cos(u),s=sin(u),x=.443*s,z=.443*c
               if(w<1.3)continue
               p.pill(x,h+.026,z,.232,.024,.234,ivory,MARBLE)
               if(!eco){
                  p.pill(x*.73,h+.096,z*.73,.052,.104,.051,glass,GLASS)
                  p.box(x+.134*c,h+.028,z-.134*s,.02,.015,.218,steel,BRONZE,u)
               }
            }
            vase(d,0,h+.025,0)
         }
      }else{
         for(let s of sides)for(let t of sides){
            p.pill(s*(w*.5-.099),h*.48,t*(D*.5-.11),.067,h*.942,.067,mahog,WOOD)
            p.ball(s*(w*.5-.091),.067,t*(D*.5-.101),.105,.135,.103,oak,WOOD)
         }
         p.box(0,h-.114,0,w-.139,.164,D-.135,walnut,WOOD)
         p.box(0,h-.037,0,w,.074,D,t===3?plaster:oak,WOOD)
         if(t===3)for(let i=0;i<3;i++)p.box(-.277+i*.04,h+.029+i*.044,-.087,.224,.041,.296,[oxblood,linen,pine][i],CLOTH,cos(i*4.133)*.257)
         if(t===2||t===4&&j===1){
            for(let s of sides){
               p.pill(.076,h+.032,.196*s,.168,.043,.168,linen,MARBLE)
               p.pill(.076,h+.104,.196*s,.084,.106,.084,ivory,MARBLE)
               p.pill(.076,h+.158,.196*s,.069,.006,.069,strip)
            }
         }
      }
   })
}
function shade(d,x,y,z,n=0){
   const p=d.p
   p.pill(x,y+.033,z,.24,.053,.234,bronze,BRASS)
   p.ball(x,y+.122,z,.103,.163,.103,brass,BRASS)
   p.pill(x,y+.322,z,.036,.493,.037,bronze,BRASS)
   p.item('taper',x,y+.498,z,.43,.269,.428,n?0xe5b469:0xffdf9d,LIGHT)
   for(let [h,w] of [[.368,.422],[.626,.316]])p.pill(x,y+h,z,w,.019,w,brass,BRASS)
   p.ball(x,y+.656,z,.061,.067,.062,brass,BRASS)
   if(n)for(let i=0;i<12;i++){
      const c=cos(i*pi/6),s=sin(i*pi/6)
      p.line(x+.218*c,y+.374,z+.218*s,x+.149*c,y+.621,z+.149*s,.009,iron,BRONZE)
      p.ball(x+.206*c,y+.427,z+.206*s,.084,.055,.058,i%2?0xbf5f49:0x376d6c,GLASS)
   }
}
function books(d,j,q){
   const {a,G,p,k,eco}=d,{x,z,w,h,yaw,style:t}=q
   const r=k.rng(7132+round(abs(z*x)*113)),n=ceil(w/1.164),W=w/n,levels=t===2?1:floor((h-.167)/.364)
   G(x,a.level[j],z,yaw,()=>{
      p.box(0,h*.5,-.174,w,h,.048,strip,WOOD)
      p.box(0,h-.048,.02,w+.13,.121,.503,gum,WOOD)
      p.box(0,.092,.001,w+.053,.176,.464,walnut,WOOD)
      for(let i=0;i<=n;i++){
         const X=-w*.5+i*W
         p.box(X,h*.501,.007,.073,h-.079,.402,mahog,WOOD)
         p.box(X,h*.5,.232,.104,h-.1,.052,gum,WOOD)
      }
      if(t===2){
         for(let i=0;i<12;i++){
            const x=(i-5.5)*.204
            p.line(x,.111,.062,x+.117,2.321,.066,.014,i%2?flax:oak,WOOD)
            p.line(x,.176,.06,x+.04,.884,.061,.023,i%2?strip:chestnut,WOOD)
         }
         return
      }
      for(let l=0;l<levels;l++){
         const step=(h-.219)/levels,Y=.159+l*step
         p.box(0,Y,.002,w-.098,.047,.412,gum,WOOD)
         for(let i=0;i<n;i++){
            let cur=-w*.5+i*W+.068,end=cur+W-.127
            while(cur<end-.073){
               const width=min(end-cur,(eco?.116:.051)+r()*.036),H=step*(.563+.297*r())
               const c=[0x653429,0x44201e,0x3a5342,0x203947,0xad8a51,0x6a3428,0x4f442d,0x904841][floor(8*r())]
               p.box(cur+width*.5,Y+.023+H*.5,.049+r()*.041,width-.006,H,.216,c,BOOK)
               cur+=width
            }
         }
      }
   })
}
function furnish(d,j){
   const {a,p,k}=d,q=a.list[j],Y=a.level[j]
   const batches=(set,n,draw)=>{
      for(let i=0;i<set.length;i+=n)phase(k,function salon(){
         for(let u of set.slice(i,i+n))draw(d,j,u)
      })
   }
   batches(q.chairs,9,chairModel);batches(q.tables,7,tableModel);batches(q.art,11,art);batches(q.cases,1,books)
   phase(k,function carpetsAndLight(){
      for(let {x,z,w,d:D,n} of q.rugs)p.item('box',x,Y+.009,z,w,.017,D,crimson,RUG,n)
      for(let l of q.lamps){
         const {x,z,y,style}=l
         if(y)shade(d,x,Y+y+.021,z,style)
         else{
            p.pill(x,Y+.047,z,.314,.082,.314,bronze,BRASS)
            p.pill(x,Y+.61,z,.036,1.136,.036,brass,BRASS)
            shade(d,x,Y+1.107,z,style)
         }
      }
   })
}

function chandelier(d,x,y,z,count=8,scale=1,drop=1.24,crystal=true){
   const {G,p,eco}=d
   G(x,y-drop,z,0,()=>{
      p.pill(0,drop*.5,0,.032,drop+.119,.031,brass,BRASS)
      p.pill(0,drop-.041,0,.343,.078,.339,gilt,BRASS)
      p.pill(0,drop-.107,0,.217,.059,.219,bronze,BRASS)
      p.ball(0,.371,0,.208,.318,.207,gilt,BRASS)
      p.item('taper',0,.064,0,.267,.217,.265,brass,BRASS)
      p.ball(0,-.073,0,.121,.169,.12,gilt,BRASS)
      for(let i=0;i<count;i++){
         const a=i*tau/count,c=cos(a),s=sin(a),R=scale*(i%2&&count>8?.416:.539)
         const X=R*s,Z=R*c,y=i%2&&count>8?.223:0
         p.rod(0,.094,0,X*.612,-.012+y,Z*.612,.019,brass,BRASS)
         p.rod(X*.612,-.012+y,Z*.612,X,.098+y,Z,.014,gilt,BRASS)
         p.pill(X,.159+y,Z,.044,.146,.044,gilt,BRASS)
         p.pill(X,.216+y,Z,.126,.031,.126,gilt,BRASS)
         p.pill(X,.316+y,Z,.045,.177,.045,ivory,PLAIN)
         p.ball(X,.427+y,Z,.063,.14,.063,warm,LIGHT)
         if(crystal){
            p.line(X*.614,y,Z*.614,X*.614,y-.133,Z*.614,.006,brass,BRASS)
            p.ball(X*.614,y-.163,Z*.614,.034,.092,.034,0xd9dce0,GLASS)
            if(!eco){
               for(let j=0;j<5;j++){
                  const t=(j+1)/5,v=1-t
                  p.ball(t*X*.712,y+.027+v*v*.77,Z*t*.712,.032,.04,.034,j===2?warm:cream,j===2?LIGHT:GLASS)
               }
            }
         }else{
            p.item('taper',X,.363+y,Z,.197,.16,.197,0xeab26a,LIGHT)
         }
      }
   })
}
function sconce(d,x,y,z,yaw){
   const {p,G,eco}=d
   G(x,y,z,yaw,()=>{
      p.ball(0,0,.125,.214,.302,.099,brass,BRASS)
      p.line(0,.009,.141,0,-.142,.286,.022,brass,BRASS)
      for(let s of sides){
         p.rod(0,-.142,.276,.121*s,-.072,.324,.018,brass,BRASS)
         p.pill(.128*s,.008,.328,.034,.177,.037,bronze,BRASS)
         p.pill(.128*s,.087,.328,.091,.049,.088,gilt,BRASS)
         p.ball(.128*s,.177,.328,.101,.191,.103,warm,LIGHT)
      }
   })
}
function liquor(d,x,y,z,width,depth,yaw,club){
   const {p,G,k,eco}=d
   const r=k.rng(18431+(club?1:0))
   const W=width*.5
   G(x,y,z,yaw,()=>{
      p.box(0,.525,0,width,1.033,.694,mahog,WOOD)
      p.box(0,.139,.342,width+.061,.205,.08,gum,WOOD)
      p.box(0,.889,.331,width+.066,.163,.081,oak,WOOD)
      p.box(0,1.064,0,width+.154,.107,.91,walnut,WOOD)
      p.box(0,1.117,.087,width+.117,.027,.622,0x98603c,WOOD)
      p.box(0,1.051,.453,width+.149,.037,.036,brass,BRASS)
      p.box(0,1.023,-depth,width+.064,.829,.539,gum,WOOD)
      p.box(0,1.438,-depth,width+.147,.046,.598,brass,BRASS)
      p.box(0,.746,-depth,width,1.439,.433,walnut,WOOD)
      p.rod(-W,.212,.551,W,.212,.551,.029,brass,BRASS)
      const n=round(width/.714)
      for(let i=0;i<n;i++){
         const u=-W+width*(i+.5)/n
         p.box(u,.524,.359,width/n-.116,.47,.046,strip,WOOD)
         p.box(u,.523,.382,width/n-.176,.438,.029,mahog,WOOD)
         if(i%2===0)p.rod(u,.176,.337,u,.212,.549,.026,brass,BRASS)
      }
      if(club){
         p.box(0,2.189,-depth-.103,width,.921,.048,glass,GLASS)
         p.box(0,3.118,-depth,width+.096,.302,.611,walnut,WOOD)
         for(let s of sides)p.box(0,2.966,-depth+.211*s,width-.113,.027,.029,warm,LIGHT)
         for(let x=-W+.134;x<W;x+=1.533)p.pill(x,2.12,-depth+.117,.137,1.978,.144,mahog,WOOD)
      }
      for(let j=0;j<(eco?1:2);j++){
         const n=floor(width/(eco?.154:.137))
         for(let i=0;i<n;i++){
            const x=-W+.114+(i+.03*r())*(width-.222)/n,z=-depth+.182-j*.23,h=.291+.154*r(),y=1.462
            const color=[0x3b4b32,0x964023,0x6b2f1f,0x557953,0x675140,0x8d652a][floor(6*r())]
            p.item('drink',x,y+h*.5,z,.094,h,.093,color,GLASS)
            p.pill(x,y+h*.335,z,.097,.127,.098,i%2?linen:plaster,CLOTH)
            p.pill(x,y+h-.016,z,.042,.053,.042,i%2?brass:strip,BRASS)
         }
      }
      for(let i=0;i<6;i++){
         const x=-W+.216+.114*i
         p.pill(x,1.217,.035,.034,.148,.036,brass,BRASS)
         p.pill(x,1.297,.035,.065,.039,.063,gilt,BRASS)
         p.box(x,1.377,.039,.035,.151,.042,i%2?oak:strip,WOOD)
      }
      for(let u of [.32,W-.567,-.933]){
         p.pill(u,1.192,.242,.061,.119,.059,0x67422c,GLASS)
         p.pill(u,1.247,.242,.066,.012,.067,linen)
      }
   })
}
function fire(d,x,y,z,ry,marble=true,w=2.97){
   const {p,G}=d
   G(x,y,z,ry,()=>{
      const col=marble?0xd9bd91:mahog,t=marble?MARBLE:WOOD
      p.box(0,.052,.47,w+.291,.101,.972,col,t)
      p.box(0,.644,.203,w,1.17,.324,0x291e16,WOOD)
      p.box(0,.657,.455,w*.67,1.071,.121,0x171212)
      for(let q of sides){
         const u=q*w*.413
         p.box(u,.703,.399,w*.174,1.33,.611,col,t)
         p.pill(u,.758,.701,.156,1.169,.159,col,t)
         for(let h of [.149,.266,1.221])p.box(u,h,.669,w*.146,.12,.29,col,t)
         p.box(u,1.346,.651,.366,.132,.256,col,t)
         p.ball(u,1.392,.781,.146,.179,.096,col,t)
      }
      p.box(0,1.435,.442,w+.057,.257,.671,col,t)
      p.box(0,1.589,.453,w+.179,.119,.804,col,t)
      p.box(0,1.667,.471,w+.272,.058,.831,col,t)
      for(let j=0;j<22;j++)p.box(w*((j+.5)/22-.5),1.367,.784,.051,.144,.084,col,t)
      for(let j=0;j<7;j++){
         const x=(j-3)*.241
         p.line(x-.126,.172,.6,x+.128,.253,.577,.051,strip,WOOD)
         p.ball(x,.184,.669,.153,.036,.079,j%2?0xd35b22:0xbe4315,LIGHT)
      }
      p.rod(-w*.333,.527,.834,w*.333,.527,.834,.016,bronze,BRASS)
      for(let s of sides)p.pill(s*w*.311,.381,.827,.032,.57,.038,gilt,BRASS)
      for(let j=0;j<14;j++)p.pill((j-6.5)*.126,.302,.821,.014,.392,.013,iron,BRONZE)
      for(let s of sides)vase(d,s*w*.331,1.696,.524)
   })
}
function grill(d){
   const {p}=d,Y=P.low
   liquor(d,2.458,Y,-4.014,4.495,1.561,pi,false)
   p.canvas(41,2.391,Y+2.793,-2.316,1.091,.328,pi)
   p.box(2.403,Y+2.827,-2.24,1.208,.441,.086,mahog,WOOD)
   for(let z of [-6.243,-9.216,-11.872])sconce(d,4.764,Y+2.117,z,-half)
   for(let s of sides)for(let z of [-14.651,-21.486,-26.794])sconce(d,s*4.847,Y+2.266,z,-s*half)
   fire(d,0,Y,-31.585,0,false)
   p.canvas(16,0,Y+2.685,-31.41,1.239,1.417)
   p.box(0,Y+2.685,-31.476,1.352,1.523,.118,brass,BRASS)
   for(let z of [-13.331,-17.215,-21.468,-26.384,-30.025])p.box(0,3.17,z,9.624,.298,.19,walnut,WOOD)
   for(let t of [-.931,.927])p.box(t*2.239,3.111,-21.609,.176,.218,18.862,mahog,WOOD)
   chandelier(d,.011,3.273,-27.861,9,1.22,1.318,false)
   for(let i=0;i<3;i++){
      const z=game.z+(i-1)*.987,x=game.x
      p.pill(x,2.593,z,.022,1.463,.024,brass,BRASS)
      p.item('taper',x,1.86,z,.578,.236,.574,0x2b6243,BRONZE)
      p.pill(x,1.741,z,.545,.027,.546,brass,BRASS)
      p.pill(x,1.729,z,.501,.024,.498,warm,LIGHT)
      p.ball(x,2.027,z,.13,.101,.133,gilt,BRASS)
   }
}

function playersSalon(d){
   const {p,G}=d,Y=P.upper,C=P.high-.297
   fire(d,4.806,Y,-13.46,-half,true,2.94)
   art(d,1,{x:4.884,y:2.612,z:-13.508,w:1.218,h:1.539,n:0,yaw:-half})
   // A pendulum clock stands in the corner beside the parlor doors.
   G(-1.796,Y,-8.864,pi,()=>{
      p.box(0,.227,0,.62,.437,.428,mahog,WOOD)
      p.box(0,.078,0,.681,.131,.477,walnut,WOOD)
      p.box(0,.919,0,.51,1.205,.326,walnut,WOOD)
      p.box(0,.917,.168,.349,1.031,.041,0x291d17,GLASS)
      p.pill(0,1.073,.21,.027,.906,.028,brass,BRASS)
      p.pill(0,.661,.241,.257,.047,.251,brass,BRASS,0,half)
      p.box(0,1.853,0,.694,.659,.498,walnut,WOOD)
      for(let y of [.443,1.489,2.203])p.box(0,y,0,.723,.083,.546,gum,WOOD)
      p.ball(0,2.209,0,.641,.512,.412,walnut,WOOD)
      for(let s of sides){
         p.pill(.278*s,1.857,.243,.054,.643,.056,brass,BRASS)
         p.ball(.277*s,2.296,0,.077,.153,.077,gilt,BRASS)
      }
      p.pill(0,1.853,.251,.514,.076,.516,brass,BRASS,0,half)
      p.pill(0,1.853,.301,.446,.036,.445,linen,PLAIN,0,half)
      for(let i=0;i<12;i++){
         let a=i*pi/6
         p.box(.194*sin(a),1.853+.194*cos(a),.321,.013,.042,.012,walnut,WOOD,0,0,-a)
      }
      p.line(-.107,1.92,.328,0,1.853,.327,.01,coal)
      p.line(0,1.853,.332,.133,1.965,.332,.008,coal)
   })
   for(let z of [-8.391,-19.137]){
      const w=z> -10?1.248:1.621,x=z> -10?1.177:.38
      for(let s of sides){
         const X=x+(w+.061)*s
         p.box(X,Y+1.628,z,.18,3.244,.31,cream,WALL)
         p.box(X,Y+1.593,z,.082,3.138,.366,plaster,WALL)
         for(let h of [Y+.143,C-.676,C-.566])p.box(X,h,z,.261,.128,.418,cream,WALL)
         sconce(d,X+s*.129,Y+2.271,z+(z> -10?-.211:.213),z> -10?pi:0)
      }
      p.box(x,C-.487,z,w*2+.403,.176,.42,cream,WALL)
      for(let j=0;j<24;j++)p.box(x+(j-11.5)*w/12,C-.504,z,.058,.098,.463,plaster)
   }
   chandelier(d,1.617,C,-13.496,14,1.195,1.163)
   chandelier(d,.818,C,-4.694,8,.812,.986)
   for(let i=0;i<3;i++)chandelier(d,-3.57,7.207,-6.095-i*1.976,4,.621,.978,false)
}
function stage(d){
   const {p,G}=d,Y=P.upper,C=P.high-.297
   // Theater supper room. A paneled reveal under the proscenium,
   // heavy velvet side curtains, recital piano, stool and brass footlights.
   for(let s of sides){
      p.box(s*3.902,Y+1.739,-29.731,1.609,3.471,3.547,mahog,WOOD)
      p.box(s*3.937,Y+1.781,-27.904,.886,3.521,.185,walnut,WOOD)
      for(let i=0;i<7;i++){
         let x=s*(2.84+i*.113)
         p.box(x,Y+1.718,-27.72+.051*cos(i*2.67),.139,3.416,.142,i%2?0xaa3739:0x7a222b,CURTAIN)
      }
      p.box(s*3.189,Y+1.125,-27.601,.83,.124,.087,brass,BRASS,0,0,.089*s)
      art(d,1,{x:s*4.17,y:2.201,z:-27.816,w:.93,h:1.179,n:s>0?9:7,yaw:0})
      sconce(d,s*4.216,Y+1.304,-27.641,0)
   }
   p.box(0,C-.069,-25.24,9.169,.137,12.293,walnut,WOOD)
   for(let x of [-2.71,0,2.711])p.box(x,C-.16,-25.237,.143,.082,12.229,gum,WOOD)
   for(let j=0;j<6;j++){
      const z=-19.841-j*1.883
      p.box(0,C-.19,z,9.252,.089,.119,gum,WOOD)
      for(let x of [-3.336,-1.199,1.163,3.498]){
         p.pill(x,C-.257,z,.157,.113,.159,coal,BRONZE)
         p.pill(x,C-.322,z,.097,.022,.098,warm,LIGHT)
      }
   }
   for(let i=-4;i<=4;i++)for(let j=0;j<4;j++){
      const x=i*.639,y=Y+.417+j*.758
      p.box(x,y,-31.472,.617,.746,.154,walnut,WOOD)
      p.box(x,y,-31.39,.493,.603,.044,gum,WOOD)
   }
   p.box(0,C-.432,-27.908,6.626,.416,.451,walnut,WOOD)
   p.box(0,C-.633,-27.727,6.612,.073,.152,oak,WOOD)
   p.canvas(60,0,C-.434,-27.659,1.36,.304)
   G(-1.911,Y,-30.372,.35,()=>{
      p.box(0,.577,0,1.61,1.139,.486,obsidian,BRONZE)
      p.box(0,1.152,0,1.663,.069,.52,coal,BRONZE)
      p.box(0,.718,.363,1.59,.099,.372,obsidian,BRONZE)
      p.box(0,.816,.237,1.584,.124,.092,coal,BRONZE)
      for(let s of sides)p.box(.716*s,.389,.479,.078,.72,.085,coal,BRONZE)
      for(let i=0;i<52;i++){
         const x=(i-25.5)*.028
         p.box(x,.781,.414,.026,.039,.237,ivory)
         if(![2,6].includes(i%7))p.box(x+.014,.805,.367,.019,.047,.148,dim)
      }
      p.box(0,.467,.936,.852,.116,.363,walnut,WOOD)
      p.box(0,.525,.937,.845,.051,.364,obsidian,LEATHER)
      for(let s of sides)for(let q of sides)p.box(s*.372,.206,.935+q*.132,.056,.414,.058,coal,BRONZE)
   })
}

function skylight(d){
   const {p,G}=d,C=N.high-.304,Y=N.upper
   // Seven bays over the library rise towards a glazed eight-point star.
   // The box corners rise with the barrel in the vertex program. The
   // bronze ribs trace the same profile and cast an inset below the lead.
   const X=-1.76,Z=-10.809,W=5.85,D=4.095,T=C-.076
   const spring=(x,z)=>T-.384*(x/W)**2-.313*(z/D)**2
   G(X,0,Z,0,()=>{
      function rib(x,z,u,v,t=.039){
         const a=spring(x,z),b=spring(u,v)
         p.line(x,a,z,u,b,v,t,walnut,WOOD)
         p.line(x,a-t,z,u,b-t,v,t*.218,brass,BRASS)
      }
      for(let r=0;r<=7;r++){
         for(let j=0;j<=10;j++){
            let x=-W+j*1.17,z=-D+r*1.17
            if(r<7&&j<10){
               p.item('box',x+.585,T+.045,z+.585,1.17,1.17,.048,white,NEON,32,0,half)
            }
            if(r<7&&!(j===5&&r>=2&&r<=4))rib(x,z,x,z+1.17,abs(j-5)===5?.082:.037)
            if(j<10&&!(r>=3&&r<=4&&j>=4&&j<=5))rib(x,z,x+1.17,z,r===0||r===7?.082:.037)
            if(abs(x)<1.116&&abs(z)<1.81)continue
            p.ball(x,spring(x,z)-.044,z,.107,.083,.103,brass,BRASS)
         }
      }
      for(let s of sides){
         rib(-1.17,s*1.17,1.17,s*1.17,.049)
         rib(-1.17,s*1.17,-W,s*D)
         rib(1.17,s*1.17,W,s*D)
      }
      for(let r of [1.034,1.109]){
         for(let j=0;j<32;j++){
            let a=j*pi/16,b=a+pi/16
            rib(r*sin(a),r*cos(a),r*sin(b),r*cos(b),.026)
         }
      }
      for(let j=0;j<8;j++){
         const t=j*pi/4,X=sin(t)*.993,Z=cos(t)*.993
         rib(X,Z,.993*sin(t+3*pi/4),.993*cos(t+3*pi/4),.031)
         p.pill(X,T-.069,Z,.132,.073,.132,brass,BRASS)
      }
      p.pill(0,T-.078,0,.346,.087,.343,brass,BRASS)
      p.pill(0,T-.13,0,.221,.037,.218,warm,LIGHT)
   })
   for(let j=0;j<4;j++){
      const x=-5.723+j*2.739
      p.box(x,C-.557,-6.293,2.648,.617,.238,mahog,WOOD)
      p.box(x,C-.576,-6.429,2.34,.451,.064,walnut,WOOD)
      p.box(x,C-.576,-6.47,2.223,.343,.031,oak,WOOD)
   }
   fire(d,-1.697,Y,-15.343,0,false,2.032)
   art(d,1,{x:-1.697,y:2.687,z:-15.302,w:1.41,h:1.358,n:10,yaw:0})
   for(let s of sides){
      const x=-1.697+s*1.174
      p.pill(x,4.091,-15.247,.182,3.835,.196,mahog,WOOD)
      p.pill(x,5.649,-15.163,.214,.238,.205,gum,WOOD)
      sconce(d,x,Y+2.157,-15.084,0)
      sconce(d,s<0?-5.926:2.524,Y+2.343,-15.317,0)
   }
}
function tildenParlor(d){
   const {p,G}=d,C=N.high-.327,Y=N.upper
   // Turquoise leaded panels remain visible in the first salon.
   for(let i=0;i<8;i++){
      const x=-7.31+i*1.538
      for(let j=0;j<4;j++){
         const z=-.96-j*1.301
         p.item('box',x,C-.043,z,1.52,1.28,.032,white,NEON,33,0,half)
      }
      p.box(x-.766,C-.094,-2.917,.082,.173,5.217,walnut,WOOD)
   }
   for(let j=0;j<=4;j++){
      const z=-.311-j*1.301
      p.box(-1.892,C-.109,z,12.341,.159,.097,walnut,WOOD)
      p.box(-1.892,C-.192,z,12.326,.017,.039,brass,BRASS)
   }
   p.box(4.223,C-.129,-2.911,.139,.246,5.531,gum,WOOD)
   for(let x of [-5.671,1.823]){
      chandelier(d,x,C-.113,-3.339,7,.734,1.019)
   }
   fire(d,-2.058,Y,-5.964,0,false,1.889)
   art(d,1,{x:-2.058,y:2.58,z:-5.97,w:1.184,h:1.401,n:8,yaw:0})
   for(let s of sides){
      const x=-2.058+1.102*s
      p.pill(x,Y+1.848,-5.904,.163,3.637,.183,mahog,WOOD)
      for(let h of [.087,1.464,2.873,3.426])p.box(x,Y+h,-5.866,.236,.139,.239,gum,WOOD)
      sconce(d,x,Y+2.192,-5.829,0)
   }
   for(let x of [2.955,-7.628]){
      p.box(x,Y+2.032,-5.916,1.457,1.434,.115,walnut,WOOD)
      p.canvas(x>0?17:4,x,Y+2.032,-5.839,1.311,1.311)
   }
   for(let j=0;j<4;j++){
      const x=-6.712+3.481*j
      p.box(x,Y+3.46,-5.91,3.421,.831,.242,mahog,WOOD)
      p.box(x,Y+3.46,-5.775,3.132,.632,.098,gum,WOOD)
      p.box(x,Y+3.471,-5.721,3.006,.534,.051,walnut,WOOD)
      for(let s of sides)p.box(x+s*1.491,Y+3.451,-5.669,.043,.496,.041,gilt,BRASS)
   }
}

function artsDining(d){
   const {p,G}=d,C=N.high-.333,Y=N.upper
   liquor(d,-5.623,Y,-20.773,7.872,2.498,half,true)
   for(let j=0;j<4;j++){
      const x=-6.444+j*4.223
      p.box(x,C-.119,-20.937,.144,.203,10.445,walnut,WOOD)
      p.box(x,C-.182,-20.938,.181,.091,10.519,gum,WOOD)
   }
   for(let j=0;j<6;j++){
      const z=-16.145-j*1.913
      p.box(0,C-.211,z,16.829,.243,.14,walnut,WOOD)
      p.box(0,C-.319,z,16.887,.064,.185,mahog,WOOD)
   }
   for(let z of [-18.818,-23.262]){
      for(let x of [.836,5.651])chandelier(d,x,C-.246,z,7,.841,.983)
      chandelier(d,-4.127,C-.313,z,6,.716,1.162,false)
   }
   for(let z of [-17.792,-20.773,-23.671])sconce(d,-8.416,Y+2.438,z,half)
   p.canvas(44,-5.612,Y+2.617,-20.706,1.847,.446,half)
   p.box(-5.657,Y+2.619,-20.701,.061,.516,1.896,walnut,WOOD)
   for(let z of [-21.489,-19.874])p.pill(-5.661,Y+3.416,z,.025,1.388,.027,brass,BRASS)
}
function galleryOfArts(d){
   const {p,G}=d,C=N.upper-.181,Y=N.low
   // Sheet glass lights over the exhibition rooms and suspended gallery rails.
   function panel(x,z,w,h){
      p.box(x,C-.079,z,w,.111,h,0xababa2)
      p.box(x,C-.143,z,w-.211,.035,h-.233,0xdae2fb,LIGHT)
      for(let i=1;i<4;i++){
         p.box(x+(i-2)*w/4,C-.168,z,.031,.029,h-.04,0x888a86)
         p.box(x,C-.169,z+(i-2)*h/4,w-.061,.028,.034,0x79777c)
      }
   }
   for(let z of [-8.671,-13.848]){
      for(let x of [-5.04,1.028])panel(x,z,4.862,3.664)
   }
   for(let x of [-5.37,.061,5.492])panel(x,-21.663,4.319,6.681)
   for(let x of [-7.528,3.201,7.697]){
      const start=x>7?-17.44:-6.943,end=-25.443,z=(start+end)*.5
      p.box(x,C-.254,z,.034,.048,start-end,0xd4c9bb)
      const n=x>7?5:11
      for(let i=0;i<n;i++){
         const u=start+(end-start)*i/(n-1)
         p.pill(x,C-.146,u,.013,.272,.015,0xaaa49a)
         p.pill(x,C-.326,u,.118,.173,.119,0xefe6dd,PLAIN,0,0,x>0?.594:-.594)
         p.pill(x+(x>0?.057:-.057),C-.394,u,.09,.018,.091,white,LIGHT,0,0,x>0?.594:-.594)
      }
   }
   chandelier(d,-1.471,C,-11.143,8,.716,.682)
   chandelier(d,.088,C-.128,-21.55,7,.854,.652)
   for(let s of sides){
      const x=s*2.181
      p.box(x,Y+1.377,-21.363,.129,2.786,.143,iron)
      p.box(x,Y+.934,-21.372,.334,.056,.209,flax)
      p.box(x,Y+2.614,-21.371,.317,.541,.317,cream)
      const n=s<0?21:9,w=.928*formats[n]
      for(let a of [0,pi]){
         p.canvas(n,x,Y+1.522,-21.362+.11*cos(a),w,.928,a)
         p.canvas(64+n,x,Y+.936,-21.362+.124*cos(a),.314,.045,a,.011)
      }
      p.box(x,Y+1.528,-21.361,w+.061,.997,.177,coal,BRONZE)
   }
   for(let x of [-4.174,3.292]){
      art(d,0,{x,y:1.469,z:-16.964,w:1.316,h:1.623,n:x>0?5:3,yaw:pi,style:1})
   }
   p.canvas(45,.114,Y+2.413,-16.628,2.472,.38)
   p.box(.114,Y+2.416,-16.727,2.641,.489,.144,0x232324)
}

// Billiards is a house challenge. Break and play seven more strokes.
// All table coordinates and velocities use metres and seconds. A frame
// may arrive late, so step a bounded amount of simulation time at 240 Hz.
const ballR=.0351,HX=game.w*.5,HZ=game.d*.5,step=1/240
const poolColors=[0xfff8dc,0xf0b829,0x2c4b9c,0xb73927,0x56376e,0xe67524,0x20603f,0x7d2724,0x1b1d21]
// One set of contacts and rolling rules, independent game state for
// every table. The Clocktower fits the same regulation bed at 90°.
function clubTable(P,game,poolWorld,title='The Players',drawDeck=P.low){
const pools=new WeakMap()
function rack(d){
   d.rolling=d.scratched=false
   d.shots=d.score=d.tail=0
   d.bodies.length=0
   function sphere(x,z,id){
      d.bodies.push({x,z,id,alive:true,u:0,v:0,spin:id*.938,angle:id*.219})
   }
   sphere(0,.739,0)
   const ids=[1,9,3,12,8,2,5,6,10,13,15,4,11,14,7],pitch=2*ballR+.00062
   let n=0
   for(let j=0;j<5;j++)for(let i=0;i<=j;i++)sphere((i-j*.5)*pitch,-.567-.8660254*pitch*j,ids[n++])
}
function aim(d,x,z,e){
   if(!d.site)d.site=d.k.world?.marks?.places?.find(o=>o.name===P.name)
   if(!d.site)return false
   const h=e-d.site.Y-P.low
   x-=game.x;z-=game.z
   if(h<1.276||h>2.08||abs(x)>2.366||abs(z)>3.128)return false
   const v=d.k.camera.getWorldDirection(d.v)
   const c=cos(P.A),s=sin(P.A)
   let dx=c*v.x-s*v.z,dz=s*v.x+c*v.z
   if(dx*x+dz*z>.259)return false
   const q=d.bodies[0]
   // Aim from the white ball to the point under the view center. If
   // looking too level to meet the cloth, take the horizontal bearing.
   if(v.y<-.124){
      const t=(game.y+ballR-h)/v.y,u=x+t*dx-q.x,w=z+t*dz-q.z
      if(u*dx+w*dz>.126){dx=u;dz=w}
   }
   const dist=hypot(dx,dz)
   if(!d.shots&&dz<0&&abs(dx)<-.023*dz){dx=0;dz=-1}
   else if(dist>.001){dx/=dist;dz/=dist}
   else{dx=0;dz=-1}
   d.dx=dx;d.dz=dz
   return true
}
function poolState(k){
   let d=pools.get(k.shared)
   if(d)return d
   d={k,bodies:[],round:0,ready:false,v:new k.T.Vector3(),menu:{label:'',trigger:()=>{
      if(!d.ready||d.rolling)return
      if(d.shots>=8||d.score===15){d.round++;rack(d);return}
      const q=d.bodies[0],speed=d.shots?2.029:6.582
      q.u=speed*d.dx;q.v=speed*d.dz
      d.rolling=true;d.scratched=false
      d.shots++;d.last=k.time?.value||0;d.tail=0
   }}}
   rack(d)
   pools.set(k.shared,d)
   return d
}
function advance(d,time){
   if(!d.rolling)return
   let left=min(9,max(0,time-d.last))+d.tail
   d.last=time
   const D=2*ballR,D2=D*D,edgeX=HX-ballR,edgeZ=HZ-ballR
   while(left>=step){
      left-=step
      let moving=false
      for(let q of d.bodies){
         if(!q.alive)continue
         const speed=sqrt(q.u*q.u+q.v*q.v)
         if(speed<.004){q.u=q.v=0;continue}
         const next=max(0,speed-.483*step),scale=next/speed
         const t=.5*step*(1+scale)
         q.x+=q.u*t;q.z+=q.v*t
         q.angle=atan2(q.v,-q.u);q.spin=(q.spin+speed*t/ballR)%tau
         q.u*=scale;q.v*=scale;moving=true
         const X=abs(q.x),Z=abs(q.z)
         if(X>HX-.097&&(Z>HZ-.096||Z<.079)){
            const v=Z>HZ*.5?HZ-Z:Z
            if((HX-X)**2+v*v<.085**2){
               if(q.id===0)d.scratched=true
               else d.score++
               q.alive=false;q.u=q.v=0;continue
            }
         }
         if(X>edgeX){q.x=clamp(-edgeX,edgeX,q.x);q.u*=-.823}
         if(Z>edgeZ){q.z=clamp(-edgeZ,edgeZ,q.z);q.v*=-.823}
      }
      for(let i=0;i<15;i++){
         const a=d.bodies[i]
         if(!a.alive)continue
         for(let j=i+1;j<16;j++){
            const b=d.bodies[j]
            if(!b.alive)continue
            const x=b.x-a.x,z=b.z-a.z,r=x*x+z*z
            if(r>=D2||r<1e-12)continue
            const t=sqrt(r),dx=x/t,dz=z/t,p=(D-t)*.5
            a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p
            const impulse=((a.u-b.u)*dx+(a.v-b.v)*dz)*.982
            if(impulse<=0)continue
            a.u-=dx*impulse;a.v-=dz*impulse;b.u+=dx*impulse;b.v+=dz*impulse
         }
      }
      if(!moving){
         d.rolling=false
         if(d.scratched){
            // The cue returns only to an unoccupied spot.
            for(let j=0;j<20;j++){
               const x=(j%2?1:-1)*ceil(j*.5)*.067,z=.739
               if(d.bodies.some(q=>q.alive&&(q.x-x)**2+(q.z-z)**2<D2))continue
               const q=d.bodies[0]
               q.alive=true;q.x=x;q.z=z
               break
            }
         }
         break
      }
   }
   d.tail=left
}
function stop(k,x,z,e){
   if(abs(x-poolWorld[0])>3.916||abs(z-poolWorld[1])>3.916||!k.world)return null
   const d=poolState(k)
   advance(d,k.time?.value||0)
   d.ready=aim(d,...P.local(x,z),e)
   if(!d.ready)return null
   d.menu.label=d.rolling?'Billiards · '+d.score+' pocketed':
      d.shots>=8||d.score===15?d.score+' / 15 balls · Rack again':
      !d.shots?'Break · Aim at the rack':
      (d.scratched?'Scratch · ':'')+'Shot '+(d.shots+1)+' of 8 · '+d.score+' pocketed'
   return d.menu
}

function poolBatch(d){
   const {T,k,m}=d,b=poolState(k)
   if(!m.ball){
      const labels=typeof document==='undefined'?null:k.tex(512,32,g=>{
         g.fillStyle='#fffae4';g.fillRect(0,0,512,32)
         g.textAlign='center';g.textBaseline='middle';g.font='bold 23px Arial'
         g.fillStyle='#171716'
         for(let i=1;i<16;i++)g.fillText(i,i*32+16,17,24)
      })
      m.ball=new T.MeshBasicMaterial()
      m.dark=new T.MeshBasicMaterial()
      m.ball.userData.noShadow=m.dark.userData.noShadow=true
      m.ball.customProgramCacheKey=()=>'players-pool-1'
      m.ball.onBeforeCompile=g=>{
         g.uniforms.numbers={value:labels}
         const v='varying vec3 bpP,bpN;varying float bpID;\n'
         g.vertexShader=v+'attribute float numberOnBall;\n'+g.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            bpP=position;
            bpN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
            bpID=numberOnBall;
         `)
         g.fragmentShader=v+'uniform sampler2D numbers;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 n=normalize(bpN),p=normalize(bpP),c=diffuseColor.rgb;
            if(bpID>8.5&&abs(p.y)>.531)c=vec3(.931,.893,.773);
            if(abs(p.z)>.867&&bpID>.5){
               vec2 q=vec2(p.x*sign(p.z),p.y)*.94+.5;
               c=texture2D(numbers,vec2((bpID+q.x)/16.,q.y)).rgb;
            }
            float shine=pow(max(0.,dot(n,normalize(vec3(.29,.816,.538)))),76.);
            float curve=smoothstep(-.8,.6,n.y);
            outgoingLight=c*vec3(1.13,1.03,.92)*(.191+.874*curve)+shine*1.35;
            #include <opaque_fragment>
         `)
      }
   }
   const frame=k.frame().clone()
   function batch(geometry,material,n,name){
      const o=new T.InstancedMesh(geometry,material,n)
      o.name=title+' · '+name
      o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      geometry.addEventListener('dispose',()=>o.dispose())
      k.parent.add(o)
      return o
   }
   const solid=new T.SphereGeometry(1,14,9)
   const ids=new T.InstancedBufferAttribute(new Float32Array(16),1)
   solid.setAttribute('numberOnBall',ids)
   const balls=batch(solid,m.ball,16,'billiard balls')
   const spots=batch(new T.CircleGeometry(1,10),m.dark,37,'contacts and aim')
   const q=new T.Quaternion(),v=new T.Vector3(),s=v.clone(),r=new T.Euler(),m4=new T.Matrix4()
   for(let [i,to] of b.bodies.entries()){
      ids.setX(i,to.id)
      balls.setColorAt(i,new T.Color(poolColors[to.id>8?to.id-8:to.id]))
   }
   for(let i=0;i<37;i++)spots.setColorAt(i,new T.Color(i<16?0x11291e:i===36?0xffc958:0xfff4cc))
   const y=drawDeck+game.y
   function stamp(obj,i,x,z,h,size,pitch=-half,yaw=0,roll=0){
      m4.compose(v.set(x+game.x,h+y,z+game.z),q.setFromEuler(r.set(pitch,yaw,roll,'YXZ')),s.setScalar(size)).premultiply(frame)
      obj.setMatrixAt(i,m4)
   }
   const data=d.balls={
      set visible(show){balls.visible=spots.visible=show},
      get visible(){return balls.visible},
      tick(x,z,e){
         advance(b,k.time?.value||0)
         let n=16
         for(let i=0;i<16;i++){
            const a=b.bodies[i],h=a.alive?0:-2.924
            stamp(balls,i,a.x,a.z,h+ballR,ballR,.421,a.angle,a.spin)
            stamp(spots,i,a.x+.006,a.z-.002,h+.0021,ballR*1.148)
         }
         if(!b.rolling&&b.shots<8&&b.score<15&&aim(b,x,z,e)){
            const a=b.bodies[0],u=b.dx,v=b.dz
            const tx=abs(u)>.001?(HX-ballR-Math.sign(u)*a.x)/abs(u):10
            const tz=abs(v)>.001?(HZ-ballR-Math.sign(v)*a.z)/abs(v):10
            let dist=min(tx,tz)
            for(let i=1;i<16;i++){
               const f=b.bodies[i]
               if(!f.alive)continue
               const x=f.x-a.x,z=f.z-a.z,t=u*x+v*z,k=4*ballR*ballR-(x*v-z*u)**2
               if(k>0&&t>0)dist=min(dist,t-sqrt(k))
            }
            if(dist>.052)for(let i=0;i<=20;i++){
               const t=.041+(dist-.041)*(i+1)/21
               stamp(spots,n++,a.x+t*u,a.z+t*v,.0033,i===20?.019:.0071)
            }
         }
         spots.count=n
         balls.instanceMatrix.needsUpdate=spots.instanceMatrix.needsUpdate=true
      }
   }
   data.tick(0,0,0)
   data.visible=false
}
return {poolState,stop,poolBatch}
}
const playersGame=clubTable(P,game,poolWorld)
const {poolBatch,poolState}=playersGame
function stop(k,x,z,e){
   return playersGame.stop(k,x,z,e)||window.EditionHotel?.stop?.(k,x,z,e)||null
}
function poolTable(d){
   const {p,G}=d,Y=P.low
   G(game.x,Y+game.y,game.z,0,()=>{
      p.box(0,-.202,0,game.w+.22,.346,game.d+.207,mahog,WOOD)
      p.box(0,-.038,0,game.w+.084,.076,game.d+.076,0x347349,FELT)
      for(let s of sides){
         p.box(s*(HX+.073),-.205,0,.084,.191,2*HZ+.144,chestnut,WOOD)
         p.box(s*(HX+.118),-.238,0,.018,.02,game.d+.137,brass,BRASS)
         p.box(0,-.174,s*(HZ+.084),game.w+.117,.216,.061,oak,WOOD)
         p.box(0,.008,s*(HZ+.081),game.w-.132,.132,.131,walnut,WOOD)
         p.box(0,.038,s*(HZ+.021),game.w-.155,.048,.048,0x346d45,FELT)
         for(let n of [-1,0,1]){
            p.box(n*.361,.079,s*(HZ+.117),.031,.013,.03,ivory,MARBLE,.785)
            p.pill(s*HX,.011,n*HZ,.177,.022,.181,dim)
            p.item('loop',s*HX,.041,n*HZ,.222,.224,.32,brass,BRASS,-1,0,half)
         }
         for(let q of sides){
            p.box(s*(HX+.076),.007,q*HZ*.5,.133,.129,HZ-.151,walnut,WOOD)
            p.box(s*(HX+.021),.043,q*HZ*.5,.048,.045,HZ-.166,0x326e44,FELT)
            for(let j=1;j<4;j++)p.box(s*(HX+.109),.079,q*HZ*j*.25,.031,.013,.031,ivory,MARBLE,.785)
            const x=s*(HX-.129),z=q*(HZ-.136)
            p.box(x,-.418,z,.222,.364,.223,walnut,WOOD)
            p.pill(x,-.617,z,.174,.412,.173,mahog,WOOD)
            p.ball(x,-.719,z,.229,.159,.225,walnut,WOOD)
            for(let h of [-.694,-.588,-.514])p.pill(x,h,z,.198,.035,.198,brass,BRASS)
         }
      }
      p.canvas(42,0,-.195,HZ+.123,.57,.132)
      p.pill(0,.001,-.567,.03,.004,.031,ivory)
   })
   poolBatch(d)
}

function model(k,b,a,lod){
   const d=kit(k,b,a,lod)
   phase(k,function envelope(){shell(d)},function architecture(){if(a===P)playerHouse(d);else nacFront(d)},
      function street(){if(a===P)playersDetail(d);else artsDetail(d)})
   if(!d.far)for(let r of a.stairs)phase(k,function flights(){stairs(d,r)})
   if(!d.near){d.finish();return}
   phase(k,function decks(){levels(d)},function foreground(){entrance(d)})
   for(let j=0;j<2;j++)phase(k,function paneling(){roomEnvelope(d,j)})
   for(let j=0;j<2;j++)furnish(d,j)
   if(a===P)phase(k,function taproom(){grill(d)},function greatHall(){playersSalon(d)},function theater(){stage(d)},function billiards(){poolTable(d)})
   else phase(k,function glass(){skylight(d)},function parlor(){tildenParlor(d)},function dining(){artsDining(d)},function salon(){galleryOfArts(d)})
   phase(k,d.finish)
}
for(let a of plan){
   L[a.name]={
      label:a===P?'The Players · Gramercy Park':'The National Arts Club · Tilden Mansion',
      bins:[String(a.id)],ignoreBins:[String(a.id)],walls:[],
      lon:a.lon,lat:a.lat,north:a.north,w:a.w*2+4,depth:a.d*2+5,h:a.h,
      nearRange:93,midRange:246,phased:true,phaseMid:true,
      walk:(x,z,h)=>walk(a,x,z,h),block:(x,z,h)=>block(a,x,z,h),
      build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>model(k,b,a,lod))},
      prepareView:view
   }
}
window.GramercyHalls={active:true,players:P,arts:N,plan,game,poolWorld,rooms,poolState,stop,clubTable}
})()
