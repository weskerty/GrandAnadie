'use strict'
// West Side Line viaduct. Stationing in metres from the south end, on the
// same rotated grid as the Hudson Yards plaza. Positive normal is east at W 23.
;(()=>{
const route=[
 [322,1644,6.45,8.9],
 [312.2,1619,6.65,8.9],
 [288,1565,6.9,8.9],
 [282,1548,7.2,9],
 [275,1527,7.6,9.12],
 [253.5,1466,7.72,9.32],
 [236.6,1420,7.68,9.32],
 [222,1379,7.64,9.32],
 [218,1367.2,7.1,9.32],
 [206,1337,7.25,9.32],
 [204.8,1310,7.35,9.32],
 [204.7,1204,7.45,9.32],
 [203.2,1192,7.4,9.32],
 [187,1166,7.3,9.32],
 [181,1157,7.6,9.32],
 [164.3,1136,4.6,9.32],
 [152,1113,4.5,9.44],
 [146,1109,4.4,9.44],
 [140,1096,4.55,9.55],
 [137,1086,4.2,9.55],
 [135.4,1061,4.18,9.55],
 [133.8,1048,4.16,9.55],
 [133,1018,4.27,9.55],
 [132.4,996,4.29,9.55],
 [129.5,976,4.45,9.55],
 [128.5,907.1,4.3,9.55],
 [128.5,824,4.4,9.59],
 [128.3,780,4.4,9.66],
 [126.5,757,6.16,9.89],
 [126.5,700,6.1,10.54],
 [125.9,665,6.1,10.54],
 [128.6,655,4.35,10.54],
 [128.6,512,4.34,10.54],
 [127.2,499,6.16,10.54],
 [127.2,428.1,6.06,10.54],
 [126.5,408,4.5,10.3],
 [125.9,343,4.32,9.62],
 [126.1,270.1,4.29,9.25],
 [125.7,215,4.31,8.8],
 [124.09,198.35,4.55,8.8],
 [121.8,188.95,4.55,8.8],
 [118.77,179.75,4.55,8.8],
 [115.02,170.83,4.55,8.8],
 [110.57,162.23,4.55,8.8],
 [105.46,154.01,4.55,8.8],
 [99.71,146.22,4.55,8.8],
 [93.37,138.91,4.55,8.8],
 [86.46,132.12,4.55,8.8],
 [79.04,125.91,4.55,8.8],
 [71.15,120.3,4.55,8.8],
 [65.85,117.37,4.55,8.8],
 [60.55,114.42,4.55,8.8],
 [55.27,111.46,4.55,8.8],
 [49.99,108.49,4.55,8.8],
 [44.72,105.51,4.55,8.8],
 [39.45,102.51,4.55,8.8],
 [25,102.28,4.55,8.8],
 [-77,100.7,4.95,8.8],
 [-94.17,100.47,4.95,8.8],
 [-253.03,103.01,4.95,8.8],
 [-262.05,101.84,4.95,8.8],
 [-270.94,99.92,4.95,8.8],
 [-279.64,97.25,4.95,8.8],
 [-288.08,93.86,4.95,8.8],
 [-296.2,89.78,4.95,8.8],
 [-303.95,85.02,4.95,8.8],
 [-311.28,79.62,4.95,8.8],
 [-318.11,73.63,4.95,8.8],
 [-324.42,67.08,4.95,8.8],
 [-330.16,60.02,4.95,8.8],
 [-335.28,52.5,4.95,8.8],
 [-339.74,44.58,4.95,8.8],
 [-343.87,32.45,4.95,8.8],
 [-346.99,20.02,4.95,8.8],
 [-349.11,7.39,4.95,8.8],
 [-349.21,-22.05,4.95,8.8],
 [-349.36,-66.25,4.95,7.04],
 [-349.31,-74.79,4.95,6.7],
 [-348.93,-83.31,4.95,6.36],
 [-348.21,-91.82,4.95,6.02],
 [-347.17,-100.29,4.95,5.68],
 [-345.79,-108.71,4.95,5.34],
 [-344.08,-117.07,4.95,5],
 [-340.47,-125.28,4.95,4.64],
 [-336.14,-133.14,4.95,4.29],
 [-331.15,-140.59,4.95,3.93],
 [-325.52,-147.57,4.95,3.57],
 [-319.29,-154.03,4.95,3.21],
 [-312.52,-159.91,4.95,2.86],
 [-305.26,-165.18,4.95,2.5],
 [-297.57,-169.79,4.95,2.14],
 [-289.5,-173.71,4.95,1.79],
 [-281.11,-176.89,4.95,1.43],
 [-272.48,-179.33,4.95,1.07],
 [-263.67,-181.01,4.95,0.71],
 [-254.74,-181.9,4.95,0.36],
 [-245.78,-186.55,3.15,.08]]
const spur=[[39.45,102.51,4.55,8.8],[144.2,104.06,4.25,8.8],[180.46,120.35,5.2,8.8],[198.43,120.09,6.1,8.8]]
const stairs=[ // street landing, upper landing, deck center, rise, half width
 [312,1640.4,304.3,1622.6,312.2,1619,8.9,1.15,'Gansevoort St'],
 [191.9,1367.2,210.3,1367.2,218,1367.2,9.32,1.12,'14th St'],
 [231.5,1204,212.8,1204,204.7,1204,9.32,1.06,'16th St'],
 [104.6,907.1,123.5,907.1,128.5,907.1,9.55,1.16,'20th St'],
 [154,665,132.6,665,125.9,665,10.54,1.14,'23rd St'],
 [100,428.1,120.6,428.1,127.2,428.1,10.54,1.17,'26th St'],
 // Leave a clear sidewalk approach to 503 W 28th beside the landing.
 [146.6,270.1,131.1,270.1,126.1,270.1,9.25,1.15,'28th St'],
 [25,82.2,25,96.99,25,102.28,8.8,1.33,'Hudson Yards']
]
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),mix=(x,y,t)=>x+t*(y-x)
const chunks=[],pieces=[],access=[]
function segment(x,z,X,Z,w,h,W,H){
 const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d
 return {x,z,w,h,X,Z,W,H,d,u,v,nx:-v,nz:u,left:Math.min(x,X)-10,right:Math.max(x,X)+10,low:Math.min(z,Z)-10,high:Math.max(z,Z)+10}
}
function line(r,branch){
 let list=[],s=0
 for(let i=1;i<r.length;i++){
  const [x,z,w,h]=r[i-1],[a,b,c,e]=r[i]
  const p=segment(x,z,a,b,w,h,c,e)
  p.s=s;p.branch=branch;s+=p.d;list.push(p)
 }
 function normal(p,q=p){let scale=1/(1+p.u*q.u+p.v*q.v);return [(p.nx+q.nx)*scale,(p.nz+q.nz)*scale]}
 for(let i=0;i<list.length;i++){
   const p=list[i]
   p.a=normal(p,list[i-1]);p.b=normal(p,list[i+1]);p.start=i===0;p.end=i===list.length-1
   let group=chunks.at(-1)
   if(!group||i===0||p.s-group[0].s>255){group=[];chunks.push(group)}
   group.push(p);pieces.push(p)
 }
}
line(route,false);line(spur,true)
// The old freight deck widens to a square at W 17th. The projecting
// north-facing window used to be approximated by a south-facing cut into
// the through path. Share the new perimeter between the steel and walk.
pieces[13].square=pieces[14].square=true
for(const [x,z,X,Z,C,D,h,w,label] of stairs){
 const flight=segment(x,z,X,Z,w,0,w,h),top=segment(X,Z,C,D,w,h,w,h)
 const p=pieces.find(p=>p.x===C&&p.z===D)
 access.push({flight,top,label,gap:Z===1367.2?4.08:Z===665?2.83:1.6,side:Math.sign((X-C)*p.nx+(Z-D)*p.nz),s:p.s})
}
function at(p,t){return [mix(p.x,p.X,t),mix(p.z,p.Z,t),mix(p.w,p.W,t),mix(p.h,p.H,t),mix(p.a[0],p.b[0],t),mix(p.a[1],p.b[1],t)]}
const pt=([x,z,w,h,a,b],out,y=0)=>[x+a*out,h+y,z+b*out]
function offset(p,x,z){return (x-p.x)*p.nx+(z-p.z)*p.nz}
function along(p,x,z){return (x-p.x)*p.u+(z-p.z)*p.v}
function inside(p,x,z){return x>=p.left&&x<=p.right&&z>=p.low&&z<=p.high}
const top17=9.32,base17=6.65,tier17=(top17-base17)/6
const left17=177.08,right17=190.56,front17=1146.29,end17=1160.26
const mouth=(p,t,n)=>{const P=at(p,t),[x,,z]=pt(P,P[2]*n);return [x,z]}
const square=[
 mouth(pieces[14],1,-1),[170.97,1152.86],[170.97,1168.11],
 mouth(pieces[13],0,-1),mouth(pieces[13],0,1),
 [right17,end17],[right17,front17],[left17,front17],mouth(pieces[14],1,1)
]
function start17(x){return 1149.72-.045*clamp(x-183.82,-4.73,4.73)**2}
function level17(x,z){
 if(z>end17||x<left17||x>right17)return top17
 const distance=(z-start17(x))/1.771
 if(x<179.09||x>188.55)return base17+tier17*clamp(distance+.16,0,6)
 const step=Math.floor(distance+.5)
 return base17+tier17*clamp(step+clamp((distance-step)*2.04+.5),0,6)
}
function onSquare(x,z){
 let inside=false
 for(let i=0,j=square.length-1;i<square.length;j=i++){
   const [a,b]=square[i],[c,d]=square[j]
   if((z<b)!==(z<d)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
 }
 return inside
}
const north26=430.03,south26=437.65,glass26=135.87
function level26(x){
 return 10.54+.84*clamp(Math.min((x-129.36)/1.68,(135.19-x)/1.68))
}
const divider=202.26,foodFront=210.28,firstCart=1279.94,cartPitch=5.78
function passageFloor(z){
 return 9.32-.954*clamp(Math.min((z-1221.6)/10.4,(1282.15-z)/2.32))
}
const W23=120.921,E23=127.936,N23=677,S23=741.88
// The glass pavilion follows the bowed W 18th frontage in the city
// footprint. The entrance and the inner garden threshold remain open.
const glassFront=[[123.25,1041.64],[125.11,1043.49],[126.6,1045.47],[127.58,1047.09],
 [129.36,1048.91],[131.93,1049.01],[135.37,1048.94],[137.13,1048.34],[138.47,1046.84],
 [139.55,1045.77],[141.66,1043.49],[143.71,1041.88],[144.45,1041.74]]
function lobbyLine(x){
 for(let i=1;i<glassFront.length;i++){
   const [X,Z]=glassFront[i]
   if(x>X)continue
   const [a,b]=glassFront[i-1]
   return mix(b,Z,(x-a)/(X-a))
 }
 return 1041.74
}
const path23=z=>10.54-.65*clamp((z-700)/57)
const turf23=z=>10.991-.834*clamp((z-N23)/(S23-N23))
function level23(x,z){
 const d=path23(z),edge=clamp(Math.min(z-N23+.21,E23-x+.18,x-W23+.19)/(z>S23?.34:.48))
 if(z<S23-.52)return mix(d,turf23(z),edge)
 const row=(z-S23)/1.74
 const j=x>126.5?clamp(row+.172,0,4):clamp(Math.floor(row+.5)+clamp((row-Math.floor(row+.5))*1.8+.5),0,4)
 return mix(d,turf23(z)+.415*j,edge)
}
const bins=['1090162','1091605']
window.HighLineClearance={'1012203':15.7,'1012223':14.9,'1012541':14.1,'1080359':14.9}
const angle=.062746573139162,c=Math.cos(angle),sn=Math.sin(angle)
window.HighLineTrees=(x,z)=>{
 x+=1921.667624669;z+=2878.565031912
 const u=x*c-z*sn,v=x*sn+z*c
 if(u< -365||u>350||v< -200||v>1660)return false
 for(const p of pieces)if(inside(p,u,v)){
  const t=clamp(along(p,u,v)/p.d)
  if((u-p.x-t*p.d*p.u)**2+(v-p.z-t*p.d*p.v)**2<(mix(p.w,p.W,t)+1.15)**2)return true
 }
 for(const {flight:p,top:q} of access)if(inside(p,u,v)&&Math.abs(offset(p,u,v))<2.55&&along(p,u,v)>-1.8&&along(p,u,v)<p.d+1.5||
  inside(q,u,v)&&Math.abs(offset(q,u,v))<2.55&&along(q,u,v)>-1.8&&along(q,u,v)<q.d+1.5)return true
 return u>170&&u<192&&v>1145&&v<1170||u>129&&u<137&&v>429&&v<439
}
// A short horizontal landing interrupts each stair at half height.
const rise=(t,d)=>clamp((t-clamp(t-d*.5+.69,0,1.38))/(d-1.38))
function walk(x,z,eye){
 return deckAt(x,z+720,eye,pieces,access)
}
// The weather grid asks about hundreds of points at once. Narrow its
// search by station while keeping the same ordered walkway profiles.
const bands=[]
function rainDeck(x,v){
 const z=v+720
 if(x< -358||x>336||z< -190||z>1656)return
 // The Chelsea Market passage, the next covered block and the
 // trapezoidal soffit of the Standard all sit above the public deck.
 if(x>195.95&&x<214&&z>1220.2&&z<1282.2)return 14.1
 if(x>219.13&&x<246.93&&z>1395.28&&z<1424.12)return 14.9
 if(x>250&&x<283.4){
   const t=(x-250)/33.4
   if(z>1486.15+8.95*t&&z<1500.51+8.82*t)return 15.65
 }
 const i=Math.floor(z/32),lo=i*32,hi=lo+32
 const row=bands[i+6]??={
   runs:pieces.filter(p=>p.high>=lo&&p.low<hi),
   steps:access.filter(q=>q.flight.high>=lo&&q.flight.low<hi)
 }
 return deckAt(x,z,99,row.runs,row.steps)
}
function deckAt(x,z,eye,runs,steps){
 const y=eye-1.655
 if(x< -358||x>336||z< -190||z>1656)return null
 for(const {flight:f,top:q} of steps){
   if(!inside(f,x,z))continue
   let l=along(f,x,z)
   if(Math.abs(offset(f,x,z))<f.w-.18&&l>=-.11&&l<f.d+.95){
    let h=f.H*rise(l,f.d)
    if(Math.abs(y-h)<1.24)return h
   }
   if(Math.abs(offset(q,x,z))<q.w-.13&&along(q,x,z)>-.9&&along(q,x,z)<q.d&&y>q.h-1.2)return q.h
 }
 // Southern edge of the Vessel plaza, just outside its walking override.
 if(x>18&&x<32&&z>76.85&&z<82.24&&y<1.24)return .102
 if(x>160&&x<194&&z>1133&&z<1170&&y>5.35&&onSquare(x,z))return level17(x,z)
 if(x>129&&x<glass26-.17&&z>north26+.14&&z<south26-.14&&y>9.25)return level26(x)
 if(x>190.45&&x<197.68&&z>1263.38&&z<1277.09&&y>7.23)return 8.366
 if(x>197.52&&x<213.28&&z>1220.2&&z<1282.2&&y>7.23)return x<divider?passageFloor(z):9.32
 if(x>W23-.19&&x<E23+.18&&z>N23-.21&&z<749.45&&y>8.85)return level23(x,z)
 if(y<2.6&&x>123.25&&x<144.45&&z>997.5&&z<1051.73)return .114
 for(const p of runs){
  if(p.square||!inside(p,x,z))continue
  const l=along(p,x,z)
  if((p.start&&l<.24&&!p.branch)||(p.end&&l>p.d-(p.branch?.24:-.4)))continue
  const t=clamp(l/p.d),o=offset(p,x,z),d=l-t*p.d
  if(o*o+d*d>(mix(p.w,p.W,t)-.28)**2)continue
  const h=mix(p.h,p.H,t)
  if(y>h-1.24)return h
 }
 return null
}
function block(x,z,eye){
 z+=720
 if(eye<7.09&&x>190.032&&x<196.51&&z>1263.22&&z<1277.55){
   if((x<191.271||x>195.177)&&Math.abs(z-1276.87)<.614)return true
   if(x<191.271&&Math.abs(z-1263.88)<.614)return true
 }
 if(eye>9.1&&x>189.86&&x<197.65&&z>1262.94&&z<1277.73){
   if(x<190.78||z<1263.87||z>1276.72)return true
   if(x>197&&!(z>1265.42&&z<1276.23))return true
   if(x>195.432&&x<196.46&&Math.abs(z-1270.927)<.498)return true
   if(x>195.432&&x<196.46&&(z<1265.798||z>1276.04))return true
   if(x>190.88&&x<192.952&&(Math.abs(z-1266.153)<1.257||Math.abs(z-1270.325)<1.257||Math.abs(z-1274.512)<1.257))return true
 }
 if(eye>9.1&&z>1220.1&&z<1282.3&&x>197&&x<213.54){
   if(Math.abs(x-divider)<.226&&z>1221.34&&z<1281.77)return true
   if(x>foodFront-.165&&x<212.91){
     const j=clamp(Math.round((firstCart-z)/cartPitch),0,9)
     if(Math.abs(z-firstCart+cartPitch*j)<(j<7?1.68:1.365))return true
   }
 }
 if(eye>7&&z>1145.9&&z<1160.7&&x>176.71&&x<190.77){
   if(x<177.46&&z<1157.57||z<1146.66&&x>177||x>190.19&&z<1160.09)return true
 }
 if(eye>10&&z>north26-.12&&z<south26+.12&&x>129.14&&x<glass26+.26){
   if(z<north26+.24||z>south26-.24||x>glass26-.27)return true
   if(x>131.03&&x<132.56&&z>431.27&&z<436.41)return true
 }
 if(eye>10&&x>W23-.12&&x<E23+.1&&z>744.4&&z<751.9){
   if(z>749.14||x<W23+.22||x>E23-.166)return true
 }
 if(z<950||z>1053||x<68||x>168)return false
 if(z>950.82&&z<978.30&&x>102.15&&x<167.45)return eye<8.4
 if(eye<5.46&&x>123.21&&x<144.52&&z>997&&z<1050){
   if((x<132.14||x>135.19)&&(Math.abs(z-lobbyLine(x))<.284||Math.abs(z-1021.64)<.226))return true
   if(x>137.41&&x<139.46&&z>1030.73&&z<1036.52)return true
   if(z<1021&&(x<128.49||x>139.71))return true
 }
 return z>996.4&&z<1052.2&&((x>111.7&&x<123.3)||(x>144.35&&x<164.4)||(z>1024.75&&x>69&&x<112))
}
const posts=[[0,1],[0,19],[1,11],[1,29],[1,47],[2,6],[3,7],[4,3],[4,21],[4,39],[5,7],[5,25],[5,43],[6,12],[6,30],[7,12],[8,18],[9,4],[9,22],[10,23],[10,41],[10,59],[10,77],[10,106],[12,6],[15,8],[15,26],[17,11],[19,5],[20,5],[21,10],[21,28],[22,16],[23,14],[24,12],[24,30],[24,48],[24,68],[25,18],[25,36],[25,54],[25,73],[26,8],[26,26],[26,44],[28,2],[28,20],[28,38],[28,56],[29,33],[31,6],[31,24],[31,42],[31,70],[31,88],[31,106],[31,124],[32,5],[33,10],[33,28],[33,46],[34,1],[34,19],[35,17],[35,35],[35,58],[36,11],[36,29],[36,47],[36,71],[37,17],[37,35],[37,53],[39,7],[41,6],[43,5],[45,4],[47,3],[51,6],[54,6],[56,4],[56,22],[56,40],[56,58],[56,76],[56,94],[58,11],[58,29],[58,47],[58,65],[58,83],[58,101],[58,119],[58,137],[58,155],[60,6],[62,6],[64,6],[66,6],[68,6],[71,4],[72,10],[74,3],[74,21],[75,10],[75,28],[76,2],[78,3],[80,4],[82,6],[84,7],[86,8],[96,18],[96,36],[96,54],[96,72],[96,90],[97,4]]
const surfaces=new WeakMap()
// A few metres of the garden resolve into actual blades, leaves and
// inflorescences. Distant drift shapes remain part of the viaduct batch.
const gardens=new WeakMap()
function specimen(k,kind){
 const {T}=k,rand=k.rng(3731+kind),{sin,cos}=Math
 const xyz=[],colors=[],indices=[],norm=[],rgb=new T.Color()
 function point(x,y,z,c,light,u=0,v=0,petal=false){
   rgb.setHex(c)
   xyz.push(x,y,z);norm.push(u,.79,v)
   colors.push(rgb.r*light,rgb.g*light,(petal?-1:1)*rgb.b*light)
 }
 // Stagger the tip and the shoulder of the blade. The highlight follows
 // the turn at the midrib rather than the camera.
 function blade(x,y,z,a,w,h,r,c,light,arch=.072){
   const u=cos(a),v=sin(a),i=xyz.length/3
   point(x+w*v*.35,y,z-w*u*.35,c,.34*light,u*.32,v*.32)
   point(x-w*v*.35,y,z+w*u*.35,c,.48*light,u*.57,v*.57)
   const X=x+u*r*.39,Z=z+v*r*.39,Y=y+h*.67+arch
   point(X+w*v,Y,Z-w*u,c,.81*light,u-.34*v,v+.34*u)
   point(X-w*v,Y+w*.31,Z+w*u,c,light,u+.42*v,v-.42*u)
   if(w>.021&&!k.eco){
     const x1=x+u*r*.79,z1=z+v*r*.79,y1=y+h*.966+arch*.58
     point(x1+w*v*.54,y1,z1-w*u*.54,c,1.17*light,u-.26*v,v+.26*u)
     point(x1-w*v*.67,y1+w*.17,z1+w*u*.67,c,1.31*light,u+.37*v,v-.37*u)
     point(x+u*r,y+h,z+v*r,c,1.04*light,u*.78,v*.78)
     indices.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4,i+3,i+5,i+4,i+4,i+5,i+6)
     return
   }
   point(x+u*r,y+h,z+v*r,c,light*1.34,u*.78,v*.78)
   indices.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)
 }
 function stem(x,z,X,Y,Z,w,color){
   const i=xyz.length/3,a=rand()*6.28,u=w*cos(a),v=w*sin(a)
   point(x+u,0,z+v,color,.3);point(x-u,0,z-v,color,.4)
   point(X-u*.44,Y,Z-v*.44,color,1.04);point(X+u*.44,Y,Z+v*.44,color,1.16)
   indices.push(i,i+1,i+2,i+2,i+3,i)
 }
 if(kind===0){
   // Broad fountain of dropseed with older, arching outer growth.
   const count=k.eco?16:26
   for(let i=0;i<count;i++){
     const f=i/count,a=2.4*i+rand()*.76,u=cos(a),v=sin(a)
     const run=.034+.415*f,colour=i%7===0?0xb3984e:i%4===0?0xa5ad49:0x77943a
     blade(.068*f*u,0,.068*f*v,a,.008+.009*rand(),(.31+.57*(1-f))*(.72+.47*rand()),run,colour,.51+.66*rand(),.054+.166*f)
   }
   for(let i=0;i<(k.eco?3:6);i++){
     const a=i*2.4,X=cos(a)*(.07+.21*rand()),Z=sin(a)*(.09+.21*rand()),y=.71+rand()*.29
     stem(0,0,X,y,Z,.0048,0xbdb66a)
     blade(X,y,Z,a,.0081,.109,.059,0xdbc386,.97,.005)
   }
 }else{
   // Overlapping, cupped basal rosette, with a skirt of spent leaves.
   for(let i=0;i<(k.eco?11:14);i++){
     const a=i*2.4,r=.18+rand()*.26
     blade(.046*cos(a),0,.046*sin(a),a,.027+rand()*.044,(kind===1?.248:.49)*(.56+rand()),r,
       i%5===0?0x98a94f:i%3===0?0x4f813b:0x608545,.55+.62*rand(),.057+.067*rand())
   }
   if(kind===1)for(let j=0;j<(k.eco?2:3);j++){
     const a=j*2.38,x=.24*cos(a),z=.24*sin(a),y=.756+.202*rand()
     stem(x*.29,z*.29,x,y,z,.0063,0x799246)
     for(let l=0;l<3;l++){
       const f=.43+l*.142
       blade(x*(.29+.71*f),y*f,z*(.29+.71*f),a+l*2.41,.019,.09,.146,0x86a755,.79,.03)
     }
     // Copper cones and swept-back ray florets.
     const tip=xyz.length/3
     point(x,y+.029,z,0xa65424,.96)
     for(let i=0;i<=10;i++){
       const b=i*.62831853+2.36*j,u=cos(b),v=sin(b),t=xyz.length/3
       point(x+.029*u,y,z+.029*v,0x55321d,.96)
       point(x+.026*u-.019*v,y,z+.026*v+.019*u,0xffffff,.78,0,0,true)
       point(x+.026*u+.019*v,y,z+.026*v-.019*u,0xffffff,.95,0,0,true)
       const drop=.018+rand()*.029
       point(x+.087*u+.01*v,y-drop,z+.087*v-.01*u,0xffffff,1.22,u*.35,v*.35,true)
       point(x+.083*u-.009*v,y-drop+.005,z+.083*v+.009*u,0xffffff,1.09,u*.49,v*.49,true)
       if(i)indices.push(t-5,tip,t,t+1,t+2,t+3,t+1,t+3,t+4)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 return g
}
function foreground(k,patches){
 const {T,parent}=k
 if(!patches.length||!k.eye)return
 let cache=gardens.get(k)
 if(!cache){
   const wind={value:0},active=new Set()
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   mat.name='High Line • prairie detail'
   mat.customProgramCacheKey=()=>'rail-meadow-1'
   mat.onBeforeCompile=s=>{
     s.uniforms.railWind=wind
     s.vertexShader='uniform float railWind;\n'+s.vertexShader.replace('#include <color_vertex>',`
       vColor.rgb=abs(color.rgb)*(color.b<0.?instanceColor:vec3(.93,1.,.93));
       vec2 pt=instanceMatrix[3].xz;
       float warmth=sin(dot(pt,vec2(.367,.812)));
       if(color.b>=0.)vColor.rgb*=vec3(.92+.29*warmth,.94+.08*warmth,1.-.22*warmth);
     `).replace('#include <begin_vertex>',`
       vec3 transformed=position;
       float sway=sin(dot(pt,vec2(.743,.641))+.86*railWind);
       float seed=sin(dot(pt,vec2(17.62,12.42)));
       float D=distance(cameraPosition,instanceMatrix[3].xyz);
       float extent=railWind<0.?12.:19.;
       float amount=1.-smoothstep(extent*.59,extent,D+seed);
       transformed.xz+=position.y*position.y*vec2(.033*sway+.073*seed,.084*seed);
       transformed*=amount;
     `)
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')
   }
   wind.value=k.eco?-1:0
   k.animate(t=>{if(!k.eco&&Number.isFinite(t))wind.value=t;for(const show of active)show()})
   gardens.set(k,cache={mat,active})
 }
 const matrix=new T.Matrix4(),rgb=new T.Color(),rows=[]
 const M=k.frame().clone(),back=M.clone().invert(),eye=new T.Vector3()
 let X=Infinity,Y=Infinity,Z=Infinity
 function show(){
   if(!parent.visible)return
   eye.copy(k.eye).applyMatrix4(back)
   if((X-eye.x)**2+(Y-eye.y)**2+(Z-eye.z)**2<.47)return
   X=eye.x;Y=eye.y;Z=eye.z
   for(const row of rows)row.count=0
   const r=k.eco?14:21
   for(const q of patches){
     if(Math.abs(X-q.x)>r+11||Math.abs(Z-q.z)>r+11||Math.abs(Y-q.y)>r+1)continue
     for(let j=0;j<q.list.length;j+=8){
       const a=q.list,x=a[j],y=a[j+1],z=a[j+2]
       if((x-X)**2+(y-Y)**2+(z-Z)**2>r*r)continue
       const row=rows[a[j+3]]
       if(row.count>=row.instanceMatrix.count)continue
       const cos=Math.cos(a[j+4])*a[j+5],sin=Math.sin(a[j+4])*a[j+5]
       matrix.set(cos,0,sin,x,0,a[j+6],0,y,-sin,0,cos,z,0,0,0,1).premultiply(M)
       row.setMatrixAt(row.count,matrix);row.setColorAt(row.count++,rgb.setHex(a[j+7]))
     }
   }
   for(const row of rows){
     row.visible=row.count>0
     if(row.count){row.instanceMatrix.needsUpdate=true;row.instanceColor.needsUpdate=true}
   }
 }
 for(let i=0;i<3;i++){
   const g=specimen(k,i),m=new T.InstancedMesh(g,cache.mat,(k.eco?[212,128,196]:[490,271,420])[i])
   m.setColorAt(0,rgb);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false
   m.name='High Line • '+['Prairie dropseed','Coneflowers','Rosettes'][i]
   m.instanceColor.setUsage(T.DynamicDrawUsage);m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.receiveShadow=true
   g.addEventListener('dispose',()=>{m.dispose();cache.active.delete(show)})
   parent.add(m);rows.push(m)
 }
 cache.active.add(show);show()
}
function palette(k){
 if(surfaces.has(k.shared))return surfaces.get(k.shared)
 const T=k.T,rand=k.rng(37520),pick=a=>a[Math.floor(rand()*a.length)]
 const atlas=k.tex(1024,1024,(g)=>{
  function paint(i,fn){
    k.phases(function trackAtlas(){
    g.save();g.translate(i%4*256,(i>>2)*256)
    g.beginPath();g.rect(0,0,256,256);g.clip();fn();g.restore()
    })
  }
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function stroke(x,y,X,Y,r,c){
   g.lineWidth=r;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  const sand=document.createElement('canvas')
  sand.width=sand.height=128
  const g2=sand.getContext('2d',{willReadFrequently:true}),grains=g2.createImageData(128,128)
  for(let i=0;i<grains.data.length;i+=4){
   const c=rand()<.5?255:0
   grains.data[i]=grains.data[i+1]=grains.data[i+2]=c;grains.data[i+3]=rand()*86
  }
  g2.putImageData(grains,0,0)
  const grit=g.createPattern(sand,'repeat')
  function grain(n){
    g.save();g.globalAlpha=.14+n*.000011;rect(0,0,256,256,grit);g.restore()
  }
  function leaf(x,y,w,h,a,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,6.284);g.fill()
  }
  paint(0,()=>rect(0,0,256,256,'white'))
  paint(1,()=>{
    rect(0,0,256,256,'#bdbab5')
    for(let v=0;v<180;v++)rect(rand()*235,rand()*256,10+rand()*62,.41,'#24272a0a')
    grain(2400)
  })
  paint(2,()=>{
    rect(0,0,256,256,'#3b4040')
    for(let j=0;j<120;j++)rect(rand()*256,0,2+rand()*7,rand()*246,pick(['#181e210d','#ad6e4111','#1010110e']))
    for(let j of [0,126,252]){
     rect(j-1,0,5,256,'#202328');rect(j,0,3,256,'#656565')
     for(let v=12;v<256;v+=20)rect(j,v,1.3,4,'#99988c')
    }
    for(let j of [8,232]){
     rect(0,j,256,16,'#1c2024');rect(0,j,256,6,'#676560')
     for(let i=1;i<256;i+=7)rect(i,j+7,1.5,4,'#949691')
    }
    rect(0,0,256,5,'#373a3d');rect(0,251,256,5,'#25282b')
    grain(3000)
  })
  paint(3,()=>{
    for(let x=0;x<256;x+=64){
     rect(x,0,3,256,'#333839');rect(x,0,1,249,'#9d9b95')
     for(let u=x+4;u<x+64;u+=4.25)rect(u,32,1.43,206,'#434748')
    }
    for(let y of [3,28,231,246]){
      rect(0,y,256,y===3?12:7,'#262a2c');rect(0,y,256,2,'#aba79a')
    }
    rect(0,6,256,5,'#835d43')
  })
  for(let style=0;style<3;style++)paint(4+style,()=>{
   // Layer plants stem by stem, with darker bases and airy seed heads.
   const colors=[['#344928','#49672f','#72953b','#86a94a','#9fa847'],['#253a1a','#3e6529','#668337','#91aa42','#b8bd5b'],['#28452f','#447336','#638944','#91ab58','#acc278']][style]
   for(let j=0;j<43;j++){
    let x=34+rand()*188,y=230+rand()*32,H=(69+rand()*136)*(1-.36*Math.abs(x-128)/94)
    for(let b=0;b<8;b++){
     let dx=(rand()-.5)*(style===1?44:54),dy=H*(.35+.74*rand()),X=x+dx,Y=y-dy
     let c=colors[clamp(Math.floor(rand()*3.5+j/43),0,4)]
     g.fillStyle=c;g.beginPath();g.moveTo(x-2,y);g.quadraticCurveTo(x+dx*.17,y-dy*.86,X,Y)
     g.quadraticCurveTo(x+dx*.26,y-dy*.76,x+2,y);g.fill()
     if(style===1)for(let i=0;i<6;i++){
       let t=i/6,s=i%2===0?-1:1
       leaf(X+(x-X)*t*1.25+5*s,Y+dy*t-4,4,12,.97*s,c)
     }
     if(dy>88&&b<2){
      if(style===0)leaf(X,Y,1.13,7+rand()*6,dx/dy,'#c4b77c')
      if(style===1){leaf(X,Y,6,3.6,0,pick(['#ffbd52','#ffd035','#f7de9f']));leaf(X,Y-.79,2,1.9,0,'#68331f')}
      if(style===2)for(let v=0;v<7;v++)leaf(X+rand()*4-2,Y+v*3.2,rand()*2.5+.6,3.72,rand()*2,pick(['#884487','#b26c9b','#e697c9','#d3a4da']))
     }
    }
   }
   const fade=g.createLinearGradient(0,60,0,256);fade.addColorStop(0,'#131c0b00');fade.addColorStop(1,'#080f099d')
   g.globalCompositeOperation='source-atop';rect(0,0,256,256,fade)
  })
  paint(7,()=>{
   for(let j=0;j<57;j++){
    let a=j*2.4,r=Math.sqrt(rand())*98,x=128+r*Math.sin(a),y=128+r*Math.cos(a)
    stroke(130,171,x,y,1.2,'#655337')
    for(let v=0;v<45;v++){
     let h=rand()*23,u=x+h*Math.sin(v),t=y+h*Math.cos(v)
     leaf(u,t,2.4+rand(),3.6+rand()*3,rand()*4,pick(v<22?['#283d22','#384d21','#4d5d21']:['#6a8427','#9eab46','#739032','#536c26','#a1ba55']))
    }
   }
  })
  paint(8,()=>{
   rect(0,0,256,256,'#79523e')
   for(let y=4;y<256;y+=4){
    rect(0,y,256,.5,'#bf9f824d')
    for(let x=y%8*2;x<256;x+=15)rect(x,y,14,3,pick(['#301b161f','#9f734e2c','#230e0f17']))
   }
   for(let y of [15,91,176])for(let x of [10,95,180]){
     rect(x-3,y-4,70,59,'#584437');rect(x,y,64,53,'#23272a')
     for(let m=0;m<4;m++)for(let v=0;v<3;v++)rect(x+3+m*15,y+2+v*17,13,15,pick(['#405057','#59666b','#3e484c','#2a3439','#c6aa7b']))
     rect(x-3,y+53,70,3,'#ac8f78')
   }
   for(let y of [0,78,161,240]){rect(0,y,256,5,'#472e26');rect(0,y+1,256,2,'#b28a69')}
   grain(5600)
  })
  paint(9,()=>{
   rect(0,0,256,256,'#5b473a')
   for(let x=2;x<256;x+=42){
    rect(x,15,38,215,'#241c19')
    let glass=g.createLinearGradient(0,16,0,225)
    glass.addColorStop(0,'#98afb2');glass.addColorStop(.5,'#42565c');glass.addColorStop(1,'#2c3536')
    rect(x+2,17,34,210,glass);rect(x+2,17,34,rand()*180,'#d7d2c29a')
    rect(x+2,170,34,3,'#312721')
   }
   rect(0,235,256,21,'#332b28');rect(0,237,256,5,'#ad9282');grain(2300)
  })
  paint(10,()=>{
   // Twelve narrow weathered ipe boards, with end checks, countersunk
   // fixings and a sun-bleached lip at each slat. The same cell wraps
   // the treads, their vertical fronts and the seat backs.
   rect(0,0,256,256,'#39332e')
   const H=251/12
   for(let j=0;j<12;j++){
    const y=2+j*H
    rect(1,y,254,H-1.1,pick(['#aaa198','#a79b90','#9b8d82','#aba199','#96867b','#aa9f97','#9f968e']))
    rect(1,y,254,1,'#d7d3cc')
    rect(1,y+H-2.36,254,1.12,'#28303783')
    const k=rand()*174+40
    for(let t=0;t<92;t++){
     let x=rand()*258-16,h=y+1+rand()*(H-3),s=rand()*82+6
     g.beginPath();g.moveTo(x,h)
     g.bezierCurveTo(x+.3*s,h+rand()-.5,x+.65*s,h+2.35*Math.exp(-Math.abs(x-k)*.063),x+s,h+rand()-.5)
     g.strokeStyle=pick(['#47362b39','#38272229','#eae4df52','#ead7c73a'])
     g.lineWidth=.27+rand()*.66;g.stroke()
    }
    if(j%3===2){
      leaf(k,y+11,5.4,1.49,-.02,'#503a2c60')
      leaf(k,y+11,2.6,.89,-.02,'#4038338f')
    }
    for(let x of [7,248]){
     let Y=y+H*(j%2?.39:.62)
     leaf(x,Y,1.27,1.36,0,'#392d2499');leaf(x,Y+.38,.78,.67,0,'#d7dad3')
     if(rand()>.4)stroke(x,Y,x<100?0:256,Y+rand(),.7,'#473329aa')
    }
   }
   grain(7200)
  })
  paint(11,()=>{
    rect(0,0,256,256,'#666457');grain(7100)
    for(let i=0;i<3000;i++){
     const x=256*rand(),y=256*rand(),r=rand()*1.95+.5
     rect(x,y+1.44,r,1.6*r,'#20261798')
     rect(x,y,r,1.5*r,pick(['#b5b3a19a','#13121381','#8b9385cf','#5a635599']))
    }
    for(let x=4;x<256;x+=21){
     rect(x-1,7,11,241,'#281e1991')
     rect(x,8,8,239,'#675546')
     rect(x,9,1.1,235,'#a4947b')
     for(let i=0;i<74;i++)rect(x+rand()*6,7+rand()*218,rand()*1.8,rand()*25,pick(['#af998238','#241a1371']))
    }
  })
  paint(12,()=>{
    rect(0,0,256,256,'#47452e');grain(16000)
    for(let i=0;i<490;i++)leaf(rand()*256,rand()*256,1.5,rand()*5,rand()*6,pick(['#3a4b26','#858546','#747632','#5e7238','#2f3a14']))
  })
  paint(13,()=>{
   rect(0,0,256,256,'#212523')
   // Original kiosk graphics. The first three shelves are menu boards,
   // the fourth is the large sign above the old factory loading doors.
   const items=[
     ['COFFEE','CORTADO   4','ESPRESSO   3','LATTE   5','COLD BREW   6','#e5ad6a'],
     ['GELATO','PISTACHIO','CHOCOLATE','SORBETTO','2 SCOOPS   7','#eabebb'],
     ['TACOS','DE POLLO   5','AL PASTOR   5','ELOTE   6','LIMONADA   4','#df8c53']
   ]
   for(let j=0;j<3;j++){
     const y=j*64,a=items[j]
     rect(3,y+3,249,57,j===1?'#32484a':j===2?'#382b29':'#212523')
     for(let i of [5,58])rect(6,y+i,244,1,a[5])
     g.fillStyle=a[5];g.textAlign='center';g.font='bold 18px Georgia'
     g.fillText(a[0],54,y+36,84)
     g.font='bold 7px Arial';g.fillText('N E W   Y O R K',54,y+48,60)
     rect(102,y+11,1,41,'#d1cdc9')
     for(let i=0;i<4;i++){
       const x=141+(i%2)*73,v=y+22+(i>>1)*21
       g.fillStyle='#fff8e6';g.font='bold 10px Arial';g.fillText(a[1+i],x,v,65)
       for(let q of [3,6])rect(x-22,v+q,45-rand()*12,1,'#bebdbb')
     }
   }
   g.fillStyle='#ffefe0';g.textAlign='center';g.font='bold 25px Georgia'
   g.fillText('CHELSEA MARKET',128,232,226)
   for(let y of [203,244])rect(12,y,232,2.5,'#e8cdb1')
   grain(600)
  })
  for(let i=0;i<2;i++)paint(14+i,()=>{
   for(let j=0;j<4;j++){
    const y=j*64
    rect(0,y,256,64,'#24272a')
    g.font='bold 20px Arial';g.fillStyle='white';g.fillText('THE HIGH LINE',12,y+24)
    g.font='20px Arial';g.fillText(stairs[i*4+j][8],12,y+50)
    for(let x of [205,229])rect(x,y+11,5,40,'white')
    for(let v of [16,29,42])rect(197,y+v,45,4,'white')
   }
  })
 })
 const m=new T.MeshStandardMaterial({map:atlas,side:T.DoubleSide,vertexColors:true,alphaTest:.38,roughness:.83})
 // Resolve fine aggregate and concrete joints at eye level without a large deck map.
 const seed=k.rng(334997),noise=new Uint8Array(128*128)
 for(let i=0;i<noise.length;i++)noise[i]=seed()*256
 const speckle=new T.DataTexture(noise,128,128,T.RedFormat)
 speckle.wrapS=speckle.wrapT=T.RepeatWrapping;speckle.magFilter=T.LinearFilter
 speckle.minFilter=T.LinearMipmapLinearFilter;speckle.generateMipmaps=true;speckle.needsUpdate=true
 const tide={value:0}
 m.onBeforeRender=()=>{tide.value=performance.now()*.001}
 m.onBeforeCompile=shader=>{
  shader.uniforms.hlSpeckle={value:speckle}
  shader.uniforms.hlTime=tide
   shader.vertexShader='varying vec3 hlPos;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n if(normal.y<0.)objectNormal.y=.81;')
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      // Yield the tall silhouette to the actual stems near the path.
      // The crown height sits in the otherwise fixed garden normal.
      if(normal.y<0.){
        float range=length((modelViewMatrix*vec4(position,1.)).xyz);
        float pull=1.-smoothstep(3.7,11.,range);
        transformed.y+=(normal.y*127.+1.)*pull/73.;
      }
      hlPos=transformed;`)
  shader.fragmentShader='uniform sampler2D hlSpeckle; uniform float hlTime; varying vec3 hlPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 hlGrid=vec2(vMapUv.x,1.-vMapUv.y)*4.;
  float hlId=dot(floor(hlGrid),vec2(1.,4.));
  vec2 hlUV=(fract(hlGrid)-.009)/.982;
  float hlWater=0.;
  vec2 hlWave=vec2(0.);
  bool bayWindow=hlId==9.&&hlPos.z>993.&&hlPos.z<1055.;
  float bronze=0.;
  if(hlId==1.&&hlPos.y<.2){
    // Travertine on the lower level. A restrained warm pool of light
    // follows the pendants behind the street frontage.
    vec2 q=hlPos.xz-vec2(133.65,1034.14);
    vec2 slab=floor((hlPos.xz-vec2(123.32,997.61))/vec2(1.366,2.12));
    float seam=texture2D(hlSpeckle,hlPos.xz*vec2(.17,.063)).r;
    float lamp=1.-smoothstep(.6,3.91,length(vec2(q.x-4.522,abs(q.y+.34)-1.313)));
    float tile=texture2D(hlSpeckle,(slab+.5)/128.).r;
    float occlusion=1.-smoothstep(.09,1.72,min(abs(abs(q.x)-3.31)+abs(abs(q.y)-3.84),abs(abs(q.x)-8.64)));
    diffuseColor.rgb=vec3(.624,.535,.414)*(.84+.158*tile+.166*seam-.49*occlusion)+lamp*vec3(.237,.138,.082);
  }else if(hlId==1.) {
    // The U origin advances with station and V offsets are in physical
    // courses. A widening deck or stair opening no longer stretches or
    // breaks every concrete plank at the next segment boundary.
    float course=hlUV.y*64.;
    float drift=texture2D(hlSpeckle,vec2((floor(course)+.5)/128.,.5039)).r;
    vec2 bonds=vec2(hlUV.x*10.+drift*5.1,course);
    vec2 dp=max(fwidth(hlUV)*vec2(10.,64.),vec2(.0001));
    vec2 edge=abs(fract(bonds+.5)-.5);
    vec2 lines=1.-smoothstep(vec2(.0015,.010)-.47*dp,vec2(.0015,.010)+.56*dp,edge);
    lines*=1.-smoothstep(vec2(.013,.11),vec2(.13,.61),dp);
    float lows=texture2D(hlSpeckle,hlPos.xz*.017).r;
    float pebble=texture2D(hlSpeckle,hlPos.xz*.76).r;
    float streak=texture2D(hlSpeckle,hlPos.xz*.117).r;
    vec2 bevel=1.-smoothstep(vec2(.0035,.025)-.44*dp,vec2(.0035,.025)+.53*dp,edge);
    bevel*=1.-smoothstep(vec2(.013,.11),vec2(.13,.61),dp);
    float shoulder=smoothstep(1.55,3.9,abs(course-32.)*.3048);
    float worn=1.-shoulder*(.063+.125*(1.-lows));
    diffuseColor.rgb*=worn*(.962-.79*max(lines.x,lines.y)+.15*max(bevel.x,bevel.y)+.53*(pebble-.5)+.192*(lows-.5)+.23*(streak-.5)+.127*(drift-.5));
    if(hlPos.z>1285.5&&hlPos.z<1327.58){
      // A shallow film flows over the actual jointed planks above W 15th.
      float coast=hlPos.x-(204.8+max(hlPos.z-1310.,0.)*.0444444);
      float lip=min(hlPos.z-1285.5,1327.58-hlPos.z);
      float dist=min(lip,min(coast+4.658,-2.265-coast));
      if(dist>-.28){
        float micro=texture2D(hlSpeckle,hlPos.xz*vec2(.063,.022)+hlTime*vec2(.008,.0026)).r;
        float wave=cos(hlPos.x*24.+micro*5.+hlTime*2.73);
        hlWater=smoothstep(-.015,.016,dist+.034*(streak-.52));
        hlWave=vec2(.027*wave+.042*(pebble-.53),.022*sin(hlPos.z*14.+hlTime*2.72+wave)+.03*(streak-.53));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.22,.305,.333),smoothstep(-.161,.015,dist+.23*(lows-.5)));
      }
    }else if(hlPos.z>1220.2&&hlPos.z<1282.2){
      float edge=smoothstep(0.,4.,min(hlPos.z-1220.2,1282.2-hlPos.z));
      float lamps=1.-smoothstep(.56,3.9,length(vec2(hlPos.x-206.38,mod(hlPos.z-1220.2+2.81818,5.63636)-2.81818)));
      float stall=1.-smoothstep(1.3,2.75,max(abs(hlPos.x-211.5),max(abs(hlPos.z-1253.93)-26.1,abs(mod(hlPos.z-1277.05,5.78)-2.89))));
      float rail=1.-smoothstep(.09,1.2,abs(hlPos.x-202.26));
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.063,1.093,1.188)+vec3(.27,.286,.395)*lamps-.58*stall-.41*rail,edge);
    }
  }else if(hlId==12.||hlId==11.){
    vec2 p=hlPos.xz;
    float stone=texture2D(hlSpeckle,p*.162).r;
    float damp=texture2D(hlSpeckle,p*.032).r;
    float grit=texture2D(hlSpeckle,p*.475).r;
    float contour=smoothstep(.006,.07,min(hlUV.y,1.-hlUV.y));
    diffuseColor.rgb*=(.24+.56*stone+.47*damp+.24*grit)*(.68+.32*contour);
    if(hlId==11.){
      // Sleeper arrises and intervening chippings at real-world scale.
      float tie=mod(hlUV.x*256.-4.,21.);
      float aa=min(3.,fwidth(hlUV.x)*131.);
      float rock=texture2D(hlSpeckle,p*.31).r;
      float hardwood=texture2D(hlSpeckle,vec2(hlUV.x*7.2,hlUV.y*.24)).r;
      float gaps=smoothstep(3.35-aa,4.8+aa,abs(tie-4.));
      diffuseColor.rgb*=mix(.62+hardwood*.72,.39+1.14*rock,gaps);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.7,.26),smoothstep(.67,.9,damp*.5+stone*.5));
    }
  }else if(hlId>=4.&&hlId<=7.){
    float pocket=texture2D(hlSpeckle,hlPos.xz*.024).r;
    float plume=texture2D(hlSpeckle,hlPos.xz*.052+hlPos.xy*.09).r;
    diffuseColor.rgb*=mix(vec3(.54,.82,1.03),vec3(1.19,1.02,.79),pocket)*(.91+.35*plume);
  }else if(hlId==8.&&hlPos.z>993.&&hlPos.z<1055.){
    // The buff brickwork wraps the radiused piers and the recessed
    // spandrels. The brick courses stay level at every change of normal.
    vec2 p=vec2((hlPos.x+hlPos.z)*4.55,hlPos.y*13.16);
    vec2 dp=max(vec2(.002),fwidth(p));
    p.x+=mod(floor(p.y),2.)*.5;
    vec2 joints=abs(fract(p+.5)-.5);
    vec2 axis=1.-smoothstep(vec2(.024,.062)-dp*.55,vec2(.024,.062)+dp*.55,joints);
    float mortar=max(axis.x,axis.y)*(1.-smoothstep(.23,1.14,max(dp.x,dp.y)));
    float fire=texture2D(hlSpeckle,(floor(p)+.5)/128.).r;
    float grit=texture2D(hlSpeckle,p*vec2(.095,.031)).r;
    float stain=texture2D(hlSpeckle,p*vec2(.0032,.0004)).r;
    vec3 brick=mix(vec3(.359,.278,.216),vec3(.671,.598,.505),fire*.701+stain*.299);
    diffuseColor.rgb=vColor.rgb*mix(brick*(.69+.631*grit),vec3(.282,.259,.22),mortar);
  }else if(bayWindow){
    // Five individually angled vertical panes share one set of bronze
    // mullions. Thin steel ribs fade by pixel footprint above the park.
    vec2 p=hlUV*vec2(5.,6.);
    vec2 dp=max(vec2(.0007),fwidth(p));
    vec2 edge=abs(fract(p+.5)-.5);
    edge.y=min(abs(p.y-1.5),min(abs(p.y-4.5),min(abs(p.y-3.),min(abs(p.y-2.25),abs(p.y-3.75)))));
    edge.y=min(edge.y,min(p.y,6.-p.y)*.64);
    vec2 bars=1.-smoothstep(vec2(.029,.022)-dp*.43,vec2(.029,.022)+dp*.54,edge);
    bronze=max(bars.x,bars.y)*(1.-smoothstep(.19,.85,max(dp.x,dp.y)));
    float shade=step(hlUV.x,.117)+step(.894,hlUV.x);
    float fold=.73+.27*cos(p.x*39.);
    float curtain=clamp((vColor.r-.54)*3.2+shade*.64,0.,1.);
    vec3 glass=mix(vec3(.023,.042,.05),vec3(.229,.194,.154)*fold,curtain)*(.44+.56*vColor.g);
    if(hlPos.y<4.5)glass*=vec3(.62,.49,.45);
    diffuseColor.rgb=mix(glass,vec3(.147,.101,.076)+.06*step(.48,fract(p.x)),bronze);
  }else if(hlId==10.){
    vec2 fine=vec2(hlUV.x*.23,hlUV.y*1.36);
    float grain=texture2D(hlSpeckle,fine).r;
    float stain=texture2D(hlSpeckle,fine*.13).r;
    float patina=texture2D(hlSpeckle,hlPos.xz*.007+hlPos.yy*.013).r;
    diffuseColor.rgb*=.999+.43*(grain-.5)+.24*(stain-.5)+.27*(patina-.5);
  }else if(hlId==0.&&hlPos.z>1243.&&hlPos.z<1281.55&&hlPos.x>210.1&&hlPos.x<212.98&&hlPos.y>9.39&&hlPos.y<10.243){
    vec2 p=vec2(hlPos.x+hlPos.z,hlPos.y)*45.;
    float fade=1.-smoothstep(.22,1.16,max(fwidth(p.x),fwidth(p.y)));
    float holes=1.-smoothstep(.135,.344,length(fract(p)-.5));
    diffuseColor.rgb*=mix(.82,1.-.894*holes,fade);
  }
  `).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   if(hlId>=4.&&hlId<=7.)normal*=faceDirection;
   if(bayWindow){
     roughnessFactor=mix(.161,.462,bronze);
     normal=normalize(normal+vec3(.0034*sin(hlPos.x*7.+hlPos.z*9.),.0068*sin(hlPos.y*2.3),0.));
   }
   if(hlWater>0.){
     normal=normalize(normal+mat3(viewMatrix)*vec3(hlWave.x,0.,hlWave.y));
     roughnessFactor=mix(roughnessFactor,.176,hlWater);
   }
  `).replace('#include <opaque_fragment>',`
    if(bayWindow){
      vec3 viewDir=normalize(vViewPosition);
      vec3 ray=(vec4(reflect(-viewDir,normal),0.)*viewMatrix).xyz;
      vec2 plane=vec2(ray.x+ray.z,ray.y)/max(.22,max(abs(ray.x),abs(ray.z)));
      vec2 block=plane+vec2(.028*(hlPos.x+hlPos.z),.032*hlPos.y);
      vec2 grid=fract(block*vec2(7.8,5.37));
      float pane=smoothstep(.068,.12,grid.x)*smoothstep(.086,.147,grid.y);
      float high=texture2D(hlSpeckle,(vec2(floor(block.x*2.1),5.)+.5)/128.).r;
      float outside=smoothstep(.59+high*.767,.624+high*.767,block.y);
      float foliage=1.-smoothstep(.059,.148,block.y-.07*high);
      vec3 front=mix(vec3(.209,.184,.163),vec3(.072,.118,.145),pane);
      vec3 reflected=mix(front,vec3(.369,.515,.659),outside);
      float leaves=texture2D(hlSpeckle,block*vec2(.58,.77)).r;
      reflected=mix(reflected,mix(vec3(.025,.036,.034),vec3(.113,.133,.121),leaves)*(.61+.77*high),foliage);
      // Project the room's depth from the eye rather than drawing one
      // static elevation. Side wall, ceiling, shutters and a back wall
      // shift behind the angled bay as the viewer walks along the track.
      vec3 dir=(vec4(-viewDir,0.)*viewMatrix).xyz;
      vec3 facade=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec2 aperture=vec2(hlUV.x,hlPos.y<4.54?hlUV.y:fract(hlUV.y*2.));
      vec2 line=vec2(dot(dir,vec3(facade.z,0.,-facade.x)),-dir.y)*vec2(.76,.91)/max(.19,-dot(dir,facade));
      vec2 t=(step(vec2(0.),line)-aperture)/(line+mix(vec2(-.0001),vec2(.0001),step(vec2(0.),line)));
      float d=min(1.,min(t.x,t.y));
      vec2 room=aperture+line*d;
      float ceiling=1.-step(.025,room.y);
      float floorCover=step(.974,room.y);
      float lit=texture2D(hlSpeckle,(floor(hlPos.xz*.31)+floor(hlPos.y/3.41)*7.)/128.).r;
      float blind=smoothstep(.19,.42,lit)*step(aperture.y,.31*lit);
      vec3 chamber=mix(vec3(.116,.088,.062),vec3(.038,.053,.059),floorCover);
      chamber=mix(chamber,vec3(.262,.237,.189),ceiling);
      chamber*=mix(.32,1.25,lit)*(.99-.52*d);
      chamber+=vec3(.118,.096,.069)*blind;
      float lamp=1.-smoothstep(.019,.042,length((room-vec2(.6,.174))*vec2(1.,.76)));
      chamber+=vec3(.64,.422,.196)*lamp*step(.681,lit)*step(.992,d);
      float fresnel=.368+.51*pow(max(0.,1.-dot(viewDir,normal)),3.);
      outgoingLight+=(reflected*fresnel+chamber*(1.-fresnel))*vec3(.874,.938,.984)*(1.-bronze);
    }else if(hlId==9.&&diffuseColor.b>.045){
      vec3 ray=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
      vec2 plane=vec2(ray.x+ray.z,ray.y)/max(abs(ray.x),abs(ray.z)+.0001);
      vec2 panels=fract(plane*vec2(34.,11.)+.03*hlPos.xy);
      float pane=smoothstep(.06,.09,panels.x)*smoothstep(.04,.1,panels.y);
      float skyline=texture2D(hlSpeckle,vec2(floor(plane.x*6.)/128.,.21)).r;
      float openSky=smoothstep(.98*skyline-.05,.98*skyline,plane.y);
      outgoingLight+=mix(vec3(.058,.074,.08)*(.45+.65*pane),vec3(.38,.5,.62),openSky)*(.42+.58*smoothstep(.07,.28,diffuseColor.b));
    }
   if(hlId==13.)outgoingLight+=diffuseColor.rgb*.256;
   if(hlId==1.&&hlPos.y<.2){
     float lobby=smoothstep(0.,3.76,min(hlPos.z-1021.61,1049.1-hlPos.z));
     outgoingLight+=lobby*diffuseColor.rgb*vec3(.139,.082,.052);
   }
   if(hlWater>0.){
     vec3 viewDir=normalize(vViewPosition);
     vec3 v=(vec4(reflect(-viewDir,normal),0.)*viewMatrix).xyz;
     float fresnel=.094+.748*pow(max(0.,1.-dot(viewDir,normal)),4.);
     float shore=smoothstep(.53,.77,v.y+v.z*.31+hlWave.y);
     vec2 detail=fract(vec2(v.z*10.+v.x*16.,v.y*11.));
     float lintel=smoothstep(.3,.41,detail.y)*smoothstep(.16,.22,detail.x);
     vec3 brick=mix(vec3(.176,.123,.103),vec3(.09,.124,.147),lintel);
     vec3 sky=mix(brick,vec3(.582,.711,.851),max(shore,smoothstep(-.2,.18,-v.x)));
     outgoingLight=mix(outgoingLight,sky,hlWater*fresnel);
   }
   #include <opaque_fragment>
  `)
  k.weather?.bind(shader,'highline')
  k.night?.ground(shader)
 }
 m.name='High Line • ballast, beds and iron'
 // Never expose a partly drawn atlas if a camera jump cancels a phase.
 k.phases(()=>surfaces.set(k.shared,m))
 return m
}
function build(k,b,lod=0){
 const T=k.T,m=palette(k),far=lod===2,near=!lod,r=k.rng(86593)
 const patches=[]
 const put=k.box,metal=0x353a39,wood=0x885635,white=0xffffff,gray=0xaba8a0,colors=new Map()
 // The same deck atlas covers foliage, steel, paving, signs and glass.
 // Accumulate station spans directly into a single frustum-cullable indexed mesh.
 const cap=near?7168:3072
 // A full kilometre can be visible down the tracks. Keep the path and
 // backing foliage together in 22 bytes per vertex, including packed
 // normals/height. The local positions remain full precision.
 let pos=new Float32Array(cap*12),col=new Uint8Array(cap*12),uv=new Uint16Array(cap*8),normal=new Int8Array(cap*12),ix=new Uint16Array(cap*6),count=0
 function face(a,b,c,d,i=0,color=white,U=1,y0=0,y1=1,pull=0,chart){
   if(count===cap)flush()
   let C=colors.get(color)
   if(!C){C=new T.Color(color);colors.set(color,C)}
   const j=count*4,u=(i%4+.009)*.25,v=1-((i>>2)+.009)*.25
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2]
   let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
   const inv=(ny<0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-14)
   let t=count*6
   ix[t++]=ny<0?j+2:j;ix[t++]=j+1;ix[t++]=ny<0?j:j+2;ix[t++]=ny<0?j+3:j;ix[t++]=j+2;ix[t]=ny<0?j:j+3
   nx*=inv;ny*=inv;nz*=inv
   const shrub=i>=4&&i<=7
   for(let n=0;n<4;n++){
     const P=n===0?a:n===1?b:n===2?c:d,f=(j+n)*3,t=(j+n)*2
     pos[f]=P[0];pos[f+1]=P[1];pos[f+2]=P[2]
     let light=shrub&&n<2?(i===7?.69:.38):1
     col[f]=C.r*light*255+.5;col[f+1]=C.g*light*255+.5;col[f+2]=C.b*light*255+.5
     const S=chart?chart[n*2]:n===1||n===2?U:0,V=chart?chart[n*2+1]:n<2?y1:y0
     uv[t]=65535*(u+.2455*S);uv[t+1]=65535*(v-.2455*V)
     normal[f]=nx*(shrub?61:127);normal[f+1]=pull?-1-Math.round(73*pull*(P[1]-a[1])):shrub?103:ny*127;normal[f+2]=nz*(shrub?61:127)
   }
   count++
 }
 function panel(a,b,h,i,color,U=1,v=0,V=1){
   face(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],i,color,U,v,V)
 }
 function flush(){
   if(!count)return
   const g=new T.BufferGeometry()
   for(let [n,a,d] of [['position',pos,3],['normal',normal,3],['color',col,3],['uv',uv,2]])g.setAttribute(n,new T.BufferAttribute(a.slice(0,count*4*d),d,n!=='position'))
   g.setIndex(new T.BufferAttribute(ix.slice(0,count*6),1))
   const o=new T.Mesh(g,m)
   o.castShadow=true;o.receiveShadow=true;o.matrix.copy(k.frame());o.matrixAutoUpdate=false
   k.parent.add(o);count=0
   k.flush()
 }
 function beam(a,b,w,h,color){
   let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dz)
   put(a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,w,h,Math.hypot(d,dy),color,Math.atan2(dx,dz),-Math.atan2(dy,d))
 }
 // Register stationary sitters on this same streamed instance. Actor zero
 // faces +Z, so its yaw differs from the camera's viewing angle.
 function seat(x,y,z,angle,depth=.449,turn=0,pair=false,role=null,dinner=false){
   if(!near)return
   const l=k.frame().elements,spots=k.parent.userData.diners??=[]
   spots.push([l[12]+l[0]*x+l[8]*z,l[14]+l[2]*x+l[10]*z,Math.atan2(l[8],l[10])+angle,
     l[13]+y-depth,depth,dinner,turn,pair,role])
 }
 function boards(a,b,c,d,color=white,v=1,u=1){
   face(a,b,c,d,10,color,u,0,v)
 }
 // Multi-stemmed serviceberries and airy small-canopy trees, layered in three
 // dimensions around the branch tips. Keep a dark collar above the roots.
 function tree([x,y,z],size){
   const dx=(r()-.5)*.49,dz=(r()-.5)*.49,a=[x,y,z],b=[x+dx,y+size*.81,z+dz],phase=r()*6.28
   beam(a,b,.104,.104,0x504437)
   const warm=r()<.28
   for(let j=0;j<6;j++){
     const angle=phase+2.4*j,U=Math.cos(angle),V=Math.sin(angle),out=size*(.23-.018*j+.082*r())
     let u=x+dx+U*out,v=z+dz+V*out,H=size*(.49+j*.079+r()*.076),w=size*(.27+r()*.17)
     const A=[x+dx*.32,y+size*(.19+j*.046),z+dz*.32],B=[u,y+H,v]
     beam(A,B,.048,.046,0x685b4a)
     for(let t=0;t<(k.eco?3:5);t++){
      const q=angle+t*2.39,X=Math.cos(q)*w*.57,Z=Math.sin(q)*w*.57,Y=y+H-w*(.63-t*.081),rx=u+Z*.34,rz=v-X*.34
      const lean=(r()-.5)*1.7
      face([rx-X,Y,rz-Z],[rx+X,Y,rz+Z],[rx+X+Z*lean,Y+w,rz+Z-X*lean],[rx-X+Z*lean,Y+w,rz-Z-X*lean],7,warm?(t<2?0xb58359:0xf6bc62):t<2?0xb3b282:r()<.63?0xeee8cd:0xd4eac2)
     }
   }
 }
 function flower([x,y,z],width,h,i,a){
   const n=k.eco&&r()<.51?1:2
   for(let t=0;t<n;t++,a+=.94){
     const X=Math.cos(a)*width*.44,Z=Math.sin(a)*width*.44,S=r()*.66-.39,dx=Z*S,dz=-X*S
     const base=r()<.33?0xcbd5af:r()<.6?0xe6eec9:white
     const u=x+Z*(t?.42:-.34),v=z-X*(t?.42:-.34)
     face([u-X*.49,y,v-Z*.49],[u+X*.49,y,v+Z*.49],[u+X+dx,y+h,v+Z+dz],[u-X+dx,y+h,v-Z+dz],i,base,1,0,1,i===7?.57:.68)
     h*=.73+r()*.41
   }
 }
 // Wide sweeps of summer prairie on exposed straightaways, interrupted
 // by lower, cool green banks under trees and near building crossings.
 function verge(p,l,L,n,edge,tie,arcade,fingers){
   const d=L-l,station=p.s+l
   if(d<.43)return
   const {floor,ceil,max,min,sin,cos}=Math,rand=k.rng(46487^Math.imul(floor(station*100),7919)^n)
   const [x,z,w,y]=at(p,(l+L)*.5/p.d),width=w-edge-.23
   const list=[]
   const meadow=z>754&&z<1004||z<188||z>1440
   const shade=arcade||z>440&&z<667||z>999&&z<1093
   const C=shade?[0x86ae8e,0x75a777,0xb2b36a]:[0xa5b666,0x92a75b,0xcacf95]
   const N=ceil(d*(k.eco?1.06:1.36)*min(3,width/.86))
   for(let j=0;j<N;j++){
     // A lower, spreading leaf canopy breaks up the vertical groups
     // when approaching on foot and gives the bed substance from above.
     const t=l+d*(j+rand())/N,P=at(p,t/p.d),room=P[2]-.236-edge
     if(room<.49)continue
     let u
     if(tie)u=.64+rand()*.72
     else u=.22+rand()*(room-.43)
     const low=shade?.26:tie?.18:.207
     const h=low+rand()*(shade?.3:tie?.135:.201),rad=min(.507,.37+rand()*.28,room*.51,.145+u*.84)
     let [a,b,c]=pt(P,n*(edge+u),.025),angle=rand()*3.14
     const X=rad*cos(angle),Z=rad*sin(angle)
     face([a-X-Z*.38,b-.018,c-Z+X*.38],[a+X-Z*.38,b-.018,c+Z+X*.38],
          [a+X+Z*.74,b+h,c+Z-X*.74],[a-X+Z*.74,b+h,c-Z-X*.74],7,C[j%3],1,0,1,.26)
   }
   // A broken rhythm of drifts across (rather than along) the edge of
   // the slabs. Reserve the concrete fingers, rusted flanges and ties.
   const rows=tie?2:min(5,max(1,ceil(width/.74)))
   for(let row=0;row<rows;row++){
     const count=ceil(d*(row?1.58:2.49)*(k.eco?.66:1))
     for(let j=0;j<count;j++){
       const t=l+d*(j+.09+.82*rand())/count,P=at(p,t/p.d),room=P[2]-.23-edge
       const wave=sin((p.s+t)*.55+n*1.64+row*.67)+.61*cos(t*.723+station*1.08+n)
       let lip=.082
       for(const [a,b,f] of fingers)if(t>=a-.055&&t<=b+.055)lip=max(lip,f+.054)
       const u=tie?.476+(row*.513)+rand()*.479:lip+(room-lip-.104)*(row+.21+.53*rand())/rows
       if(u<lip||u>room-.085)continue
       const plant=shade?(wave>1.14&&rand()>.34?1:rand()<.68?2:0):wave>.68?(rand()<.67?1:2):wave<-.19||rand()<(meadow?.73:.55)?0:2
       const scale=(tie?.714:1)*(.748+.47*rand())*(row===0?.93:1)
       const H=plant===0?.76:plant===1?.86:.583
       const tint=sin((p.s+t)*.155+2*n)>.57?0xffc342:wave>1.13?0xffefe1:rand()<.44?0xf5a6bc:0xd37eb2
       list.push(...pt(P,n*(edge+u),.022),plant,6.28*rand(),scale*(plant===0?1.22:1.04),H*scale,tint)
     }
   }
   if(list.length)patches.push({x,z,y,list:new Float32Array(list)})
 }
 // The benches peel up out of the narrow concrete courses. Keep every
 // break in the slope, with slatted side returns and recessed steel fins.
 function plankBench(p,A,B,n,left){
   const P=at(p,((A[0]+B[0])*.5-p.x)*p.u/p.d+((A[1]+B[1])*.5-p.z)*p.v/p.d)
   const [x,y,z]=pt(P,n*left),L=Math.min(1.49+r()*.802,Math.hypot(A[0]-B[0],A[1]-B[1])*.5-1.105)
   const slope=(p.H-p.h)/p.d
   const q=(a,b,c)=>[x+a*p.u+b*p.nx,y+c+a*slope,z+a*p.v+b*p.nz]
   const points=[[-L-1.066,.034],[-L-.86,.081],[-L-.27,.407],[-L,.458],[0,.458],
     [L,.458],[L+.27,.407],[L+.86,.081],[L+1.066,.034]]
   for(let j=1;j<points.length;j++){
     const [a,h]=points[j-1],[b,H]=points[j],g=Math.max(.012,h-.136),G=Math.max(.012,H-.136)
     const u=Math.min(1,(b-a)/2.31)
     boards(q(a,-.352,h),q(b,-.352,H),q(b,.352,H),q(a,.352,h),0xe4c9b6,5/12,u)
     face(q(a,-.352,g),q(b,-.352,G),q(b,.352,G),q(a,.352,g),0,0x423c36)
     for(const s of [-.352,.352])
       boards(q(a,s,g),q(b,s,G),q(b,s,H),q(a,s,h),0xbfa48d,1/12,u)
   }
   for(let j of [-1,1]){
    const v=j*(L-.135)
    put(...q(v,0,.171),.563,.32,.068,metal,Math.atan2(p.u,p.v))
    put(...q(v,0,.036),.62,.054,.216,0x535352,Math.atan2(p.u,p.v))
   }
   if(Math.abs(Math.sin(p.s*2.368+z))<.405){
     const a=.46*Math.sin(x+z),[u,h,v]=q(a,-n*.139,.458)
     seat(u,h,v,Math.atan2(-n*p.nx,-n*p.nz),.458)
   }
 }
 function strip(A,B,a,b,c,d,y,i,col,U=1){
    face(pt(A,a,y),pt(B,b,y),pt(B,d,y),pt(A,c,y),i,col,U)
 }
 function deck(p,l,L){
   if(p.square)return
   let A=at(p,l/p.d),B=at(p,L/p.d),d=L-l,s=p.s+(l+L)*.5
   let [x,z,w,h]=at(p,(l+L)*.5/p.d),a=A[2],b=B[2],left=near?Math.min(w-.77,2.45+.5*Math.sin(s*.053)):2.35
   let fork=p.branch?s<22:Math.abs(s-1621.6)<21
   let market=z>1220.2&&z<1282.2,arcade=market||z>1153&&z<1201||z>1394&&z<1426||z>1496&&z<1538||p.branch&&x<147
   if(market&&!far)return
   const tint=arcade?0xa3a3a4:0xf9f9f5
   const up=p.branch?.016:0
   if(far)strip(A,B,-a,-b,a,b,up,0,gray)
   else {
     const u=((p.s+l)%3.6576)/36.576,U=u+d/36.576,v=a/19.5072,V=b/19.5072
     face(pt(A,-a,up),pt(B,-b,up),pt(B,b,up),pt(A,a,up),1,tint,1,0,1,0,
       [u,.5+v,U,.5+V,U,.5-V,u,.5-v])
     strip(A,B,-a,-b,a,b,-1.16,0,0x24282a)
     if(near&&(z>989&&z<1084||z>1291&&z<1325||z>1486&&z<1612)){
       // Exposed plate girders run longitudinally under the slab.
       for(let t of [-.683,-.223,.223,.683]){
         const X=t*a,Z=t*b
         panel(pt(A,X,-1.526),pt(B,Z,-1.526),.368,0,0x494b49)
         strip(A,B,X-.11,Z-.11,X+.11,Z+.11,-1.515,0,0x65635e)
       }
     }
   }
   for(const n of [-1,1]){
    let wing=!p.branch&&n===1&&z>north26&&z<south26
    let gate=!p.branch&&access.some(t=>n===t.side&&Math.abs(s-t.s)<t.gap+.005)
    const forkInside=p.branch?n===1&&s<22:n===1&&s>1600&&s<1622
    panel(pt(A,n*a,-1.18),pt(B,n*b,-1.18),1.13,far?0:2,far?metal:white,clamp(d/8,.12,1))
    if(far)continue
    panel(pt(A,n*a,-.08),pt(B,n*b,-.08),.078,0,0x2a2e30)
    if(gate||wing||forkInside)continue
    panel(pt(A,n*(a-.08),.013),pt(B,n*(b-.08),.013),1.26,3,tint,clamp(d/8,.11,1))
    if(!near)continue
    strip(A,B,n*(a-.04),n*(b-.04),n*(a-.125),n*(b-.125),1.25,0,0x795b44)
    strip(A,B,n*(a-.3),n*(b-.3),n*(a+.125),n*(b+.125),-.05,0,metal)
    strip(A,B,n*(a-.32),n*(b-.32),n*(a+.125),n*(b+.125),-1.135,0,0x454742)
    if(fork||p.end&&!p.branch)continue
    const sundeck=z>1282.2&&z<1361.72
    const lawn=!p.branch&&z>677&&z<752
    if(lawn&&n===-1)continue
    const tie=(n===-1&&s>1700&&s<2190)||(n===1&&s>680&&s<907)
    // Continuous parallel rails on I sections with exposed ties and ballast.
    let edge=lawn?4.786:sundeck?(n===1?4.97:5.878):tie?Math.min(w-2.02,2.41):left+(r()-.5)*.38,width=w-edge-.23
    if(width<.42)continue
    strip(A,B,n*edge,n*edge,n*(a-.23),n*(b-.23),.025,tie?11:12,tint,clamp(d/8,.1,1))
    if(sundeck&&n===1){
      strip(A,B,2.018,2.018,4.98,4.98,.022,11,0xcebeaa,clamp(d/8))
      for(const center of [2.609,4.044]){
        strip(A,B,center-.074,center-.074,center+.074,center+.074,.052,0,0x52392b)
        for(let dir of [-1,1]){
          const offset=center+dir*.026
          panel(pt(A,offset,.039),pt(B,offset,.039),.091,0,0x503226)
        }
        strip(A,B,center-.041,center-.041,center+.041,center+.041,.131,0,0x9a8978)
      }
    }
    if(tie){
     for(let t of [.25,1.684]){
       let u=n*(edge+t),v=n*(edge+t+.072)
       strip(A,B,u,u,v,v,.139,0,0x866853)
       strip(A,B,u+.007*n,u+.007*n,v-.017*n,v-.017*n,.141,0,0x877667)
       panel(pt(A,u,.025),pt(B,u,.025),.114,0,0x513a2a)
       panel(pt(A,v,.025),pt(B,v,.025),.114,0,0x452d21)
       strip(A,B,u-.034*n,u-.034*n,v+.034*n,v+.034*n,.046,0,0x35261f)
       strip(A,B,u-.09*n,u-.09*n,u-.035*n,u-.035*n,.028,0,0x3e3830)
     }
     // Low black garden wire follows the rail walk. It stops at every
     // landing, stair and opening because those spans bypass the beds.
     const lip=n*(edge+.071),posts=Math.ceil(d/2.23)
     for(let i=0;i<=posts;i++){
       const P=at(p,(l+.02+i*(d-.04)/posts)/p.d)
       put(...pt(P,lip,.236),.024,.425,.024,0x343732)
     }
     for(const y of [.239,.421])panel(pt(A,lip,y),pt(B,lip,y),.012,0,0x3a3a37)
    }
    // Tapered paving fingers interlock with the beds.
    const fingers=[]
    for(let j=0;j<(tie?1:Math.min(4,width*1.5));j++){
     let t=l+r()*d*(.17+j*.136),u=L-r()*d*(.05+j*.095)
     let E=at(p,t/p.d),F=at(p,u/p.d),c=n*(edge-.24+.217*j)
     strip(E,F,c,c,c+n*(j===0?.204:.051),c+n*(tie?.16:.213),.031,0,arcade?0x868685:0xbcbab4)
     fingers.push([t,u,-.24+.217*j+.213])
    }
    verge(p,l,L,n,edge,tie,arcade,fingers)
    const density=k.eco?1.28:1.62,count=Math.ceil(d*(tie?.85:density)*Math.min(2.39,width/1.14))
    const variety=Math.sin(s*.086+n)*.5+.5
    for(let j=0;j<count;j++){
     let P=at(p,(l+d*r())/p.d),v=r(),R=edge+.17+v*(P[2]-edge-.69)
     let size=(.45+v*.55+r()*.43)*(tie?.64:1)
     if(tie)R=edge+.505+1.01*v
     else R=Math.max(R,Math.min(P[2]-.51,edge+.53))
     const wide=1.21+r()*.89,style=variety>.69&&r()>.38?6:variety<.24&&r()>.37?5:4
     const leafy=arcade&&j%4>0
     flower(pt(P,n*R,.014),wide*(tie?.58:.81),leafy?size*.87:size,leafy?7:style,Math.PI*r())
    }
    const woodland=z>436&&z<664||z>748&&z<833||z>1007&&z<1096||z>1451&&z<1493
    if(!arcade&&!tie&&d>5.5&&r()<(woodland?(k.eco?.61:.78):k.eco?.16:.32)&&width>1.25)
      tree(pt(at(p,(l+.5*d)/p.d),n*(edge+width*.58)),3.26+1.65*r())
    else if(!lawn&&!sundeck&&!tie&&left>=2.28&&d>5.72&&r()<.25)
      plankBench(p,A,B,n,edge-.32)
   }
 }
 function viaduct(list){
   // Near foliage gets its own slices within each material batch, with
   // no new geometry breaks at those internal scheduling boundaries.
   let section=[],span=0
   for(const p of list){
     section.push(p);span+=p.d
     if(near&&span>49){
       const batch=section
       k.phases(function railBeds(){track(batch)})
       span=0;section=[]
     }
   }
   if(section.length)k.phases(function railEnd(){track(section)})
   if(near)k.phases(flush)
 }
 function track(list){
    for(let p of list){
     let cuts=[0,p.d]
     const split=v=>{if(v>.02&&v<p.d-.02)cuts.push(v)}
     if(!p.branch){
       for(let a of access)for(let t of [-a.gap,a.gap])split(a.s-p.s+t)
       for(let t of [north26,south26,677,752,1220.2,1282.2,1361.72])if(p.v<-.03)split((t-p.z)/p.v)
       for(let t of [1600,1621.6,1642])split(t-p.s)
     }else split(22-p.s)
     cuts.sort((a,b)=>a-b)
     if(far)cuts=[0,p.d]
     for(let j=1;j<cuts.length;j++){
      let d=cuts[j]-cuts[j-1],n=Math.ceil(d/(near?8.4:far?180:25))
      for(let t=0;t<n;t++)deck(p,cuts[j-1]+d*t/n,cuts[j-1]+d*(t+1)/n)
     }
     if(p.start&&!p.branch||p.end&&p.branch){
       let Q=at(p,p.end?1:0)
       panel(pt(Q,-Q[2],-1.2),pt(Q,Q[2],-1.2),1.2,2)
       if(!far)panel(pt(Q,-Q[2]),pt(Q,Q[2]),1.25,3)
     }
    }
 }
 function supports(){
   for(let [i,d] of posts){
    let p=pieces[i],q=at(p,d/p.d),[x,z,w,h]=q,yaw=Math.atan2(p.u,p.v)
    if(far||p.square)continue
    if(!near&&i%2===1)continue
    for(let n of [-1,1]){
      let [u,,v]=pt(q,n*(w-.82))
      put(u,(h-1.1)/2-.1,v,.59,h-.9,.69,metal,yaw)
      if(!near)continue
      put(u,.21,v,.95,.55,1.06,0x645e56,yaw)
      put(u,h-1.78,v,.84,.57,.86,0x414442,yaw)
      beam([u,h-2.94,v],pt(q,n*(w-2.26),-1.33),.25,.27,metal)
      if(z>=995&&z<=1081||z>1490&&z<1628||z>1147&&z<1198){
        const height=h-1.16
        for(const f of [-1,1]){
          const Q=(t,o,y)=>[u+p.u*f*t+p.nx*o,y,v+p.v*f*t+p.nz*o]
          for(const s of [-1,1])panel(Q(.389,s*.326,.362),Q(.389,s*.217,.362),height-.71,0,0x62615b)
          for(let t=.667;t<height-.56;t+=1.282)
            panel(Q(.381,-.284,t),Q(.381,.284,t),.081,0,0x676461)
          beam(Q(.046,0,height-1.43),Q(1.44,0,height-.209),.35,.269,0x474b4d)
          beam(Q(.141,0,height-1.395),Q(1.683,0,height-.077),.417,.11,0x62635e)
        }
      }
    }
    if(near)put(x,h-1.4,z,w*2-.14,.67,.75,metal,yaw)
   }
   flush()
 }
 function stairSet({flight:f,top:q},index){
   if(far)return
   const W=f.w,H=f.H,yaw=Math.atan2(f.u,f.v),point=(s,n,y)=>[f.x+s*f.u+n*f.nx,y,f.z+s*f.v+n*f.nz]
   const mid=f.d*.5-.69,N=Math.round(H/.34)
   const each=[[0,mid],[mid,mid+1.38],[mid+1.38,f.d],[f.d,f.d+.92]]
   for(let [l,t] of each){
     let y=H*rise(l,f.d),Y=H*rise(t,f.d)
     beam(point(l,0,y-.22),point(t,0,Y-.22),2*W,.32,metal)
     if(near){
       const steps=y===Y?1:N
       for(let j=0;j<steps;j++)put(...point(mix(l,t,(j+.5)/steps),0,mix(y,Y,(j+1)/steps)-.08),2*W,.16,(t-l)/steps+.008,gray,yaw)
       for(let n of [-W,W]){
        if(t>f.d&&n*f.nx*(q.X-f.X)+n*f.nz*(q.Z-f.Z)>1)continue
        panel(point(l,n,y),point(t,n,Y),1.14,3,white,clamp((t-l)/9,.1,1))
        beam(point(l,n,y+1.14),point(t,n,Y+1.14),.065,.06,metal)
        beam(point(l,n,y-.15),point(t,n,Y-.15),.105,.34,0x393f41)
       }
     }
   }
   const P=(d,n,y)=>[q.x+d*q.u+n*q.nx,y,q.z+d*q.v+n*q.nz]
   beam(P(-.89,0,H-.16),P(index===0?2.67:1.74,0,H-.16),W*2,.35,gray)
   put(q.x,H*.5-.2,q.z,.38,H-.3,.38,metal)
   if(!near)return
   if(index===0)panel(P(-.99,-W,H),P(-.99,W,H),1.18,3)
   for(let n of [-W,W]){
    if(index===0&&n>0)continue
    panel(P(-.88,n,H),P(index===0?2.13:1.25,n,H),1.18,3,white,.26)
   }
   const v=index%4*.25
   for(let n of [-W,W])put(...point(.66,n,1.52),.085,3.08,.085,metal,yaw)
   panel(point(.66,-W,2.56),point(.66,W,2.56),.57,14+(index>>2),white,1,v,v+.244)
   panel(point(f.d-1.8,-W+.028,H-.23),point(f.d-.04,-W+.028,H-.23),.47,14+(index>>2),white,1,v,v+.244)
 }
 // The two viewing frames use a separate thin sheet of safety glass.
 // Opaque mullions, channels and joints cast shadows. The glazing does not.
 function clearPane(x,y,z,w,h,angle=0){
   if(!near)return
   const glass=k.shared.hlSafetyGlass??=new T.MeshStandardMaterial({
     color:0x81adba,metalness:.12,roughness:.17,transparent:true,
     opacity:.138,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
   })
   k.plane(x,y,z,w,h,glass,angle)
 }
 function square17(){
   const [nw,cw,sw,ss,se,ce,ne,nn,nt]=square
   const xL=left17,xR=right17,F=front17,R=end17,Y=top17,D=base17,W=xR-xL,mid=(xL+xR)/2
   const point=([x,z],y=Y)=>[x,y,z]
   const land=(east,...corners)=>{
     const pts=corners.map(p=>point(p))
     if(far){face(...pts,0,gray);return}
     // Longitudinal pours on the through path and slab faces below.
     const chart=[]
     for(const [x,,z] of pts){
       const n=x-173.92,s=z-1152.86
       const u=east?x-170:s<0?16.01-.786*s-.618*n:16.01-s
       const v=east?z-1165:s<0?(n*.786-s*.618):n
       chart.push(clamp(u/36.576),clamp(.5+v/19.5072))
     }
     face(...pts,1,0xf1f0ee,1,0,1,0,chart)
     face(...corners.map(p=>point(p,Y-1.21)),0,0x26292a)
   }
   const join=[170.97,R],knee=[xL,R]
   land(false,nw,nt,nn,cw)
   land(false,cw,nn,knee,join)
   // Paving turns east across the head of the theatre. The black steel
   // nosing marks the join between two independently laid sets of planks.
   const corner=[ss[0],R]
   land(true,join,corner,ss,sw)
   land(true,corner,ce,se,ss)
   for(const [a,b] of [[nw,cw],[cw,sw],[sw,ss],[se,ce],[nn,nt]]){
     const length=Math.hypot(a[0]-b[0],a[1]-b[1])
     panel(point(a,Y-1.24),point(b,Y-1.24),1.24,far?0:2,far?metal:0xe5e4dd,clamp(length/8))
     if(far)continue
     const n=Math.ceil(length/7.9)
     for(let j=0;j<n;j++){
       const q=f=>[mix(a[0],b[0],f/n),Y,mix(a[1],b[1],f/n)]
       panel(q(j),q(j+1),1.23,3,white,length/n/8)
     }
     beam(point(a,Y+1.23),point(b,Y+1.23),.09,.066,0x625951)
     beam(point(a,Y-.063),point(b,Y-.063),.21,.11,0x414645)
     beam(point(a,Y-1.18),point(b,Y-1.18),.24,.112,metal)
   }
   // A deep pair of solid webs carries the lowered seating. Tie beams
   // and knee braces remain visible from the crosswalk at W 17th.
   const iron=0x333a40,lacquer=0x424b52,polish=0x989e9f,light=0xd6d5cc
   for(const x of [xL,xR]){
     const railEnd=x===xL?1157.36:R
     put(x,7.96,(F+railEnd)/2,.245,4.38,railEnd-F,iron)
     if(x===xL)put(x,7.48,(railEnd+R)/2,.245,3.42,R-railEnd,iron)
     put(x,5.78,(F+R)/2,.39,.163,R-F+.28,0x262d32)
     if(far)continue
     const s=x===xL?1:-1
     for(let j=0;j<7;j++){
       const cell=(railEnd-F)/7
       let z=F+(j+.5)*cell
       put(x-s*.162,7.97,z,.15,4.32,.128,lacquer)
       const h=10.144-D
       boards([x+s*.158,D,z-cell/2],[x+s*.158,10.144,z-cell/2],
         [x+s*.158,10.144,z+cell/2],[x+s*.158,D,z+cell/2],0x988f86)
       if(near)for(let i=-4;i<=4;i++){
         const v=z+i*cell/9.35
         put(x+s*.179,10.144-h/2,v,.037,h,.021,0x5f5852)
       }
     }
     put(x,10.14,(F+railEnd)/2,.37,.091,railEnd-F+.1,0x898176)
     // The rail returns over the landing. On the west the last few
     // metres open to the through path for visitors entering the steps.
     panel([x,10.18,F],[x,10.18,railEnd],.895,3,0xd1d7df)
     put(x,11.07,(F+railEnd)/2,.119,.085,railEnd-F,iron)
     if(x===xL){
       // Omit the upper timber return beyond the end of the rail.
       for(const z of [1157.54,1158.53,1159.67])put(x,9.267,z,.46,.09,.98,lacquer)
     }
   }
   put(mid,5.901,(F+R)/2,W,.51,R-F,0x252c30)
   put(mid,6.266,F,W+.28,.844,.32,iron)
   put(mid,9.741,F,W+.26,.82,.39,lacquer)
   if(far){put(mid,8.08,1155.6,W,2.42,9.45,0x867d73);return}
   for(let j=0;j<7;j++){
     const z=F+j*2.21+.39
     put(mid,5.663,z,W+.36,.44,.274,iron)
     put(mid,5.469,z,W+.43,.073,.442,lacquer)
   }
   for(const [x,z] of [[171.012,1155.67],[171.012,1166.04],[190.628,1150.12],[190.628,1158.72]]){
     const h=x<173?8.16:5.81
     put(x,h/2,z,.47,h,.53,iron)
     put(x,.27,z,.79,.64,.91,0x756e65)
     put(x,h-.271,z,.71,.62,.8,lacquer)
     const s=x<173?1:-1
     beam([x,h-1.75,z],[x+1.39*s,h-.14,z],.27,.321,iron)
   }
   // Four low picture windows with laminated edges in a bolted channel.
   const bay=(W-1.54)/4
   for(let i=0;i<=4;i++){
     const x=xL+.77+i*bay
     put(x,8,F,.37,3.07,.344,iron)
     if(i===4)break
     const u=x+bay/2
     clearPane(u,8.014,F+.043,bay-.31,2.69)
     if(near){
       for(const X of [x+.191,x+bay-.191])put(X,8.03,F+.067,.057,2.68,.137,0x293338)
       put(u,9.266,F+.128,bay-.34,.052,.109,polish)
       put(u,6.788,F+.109,bay-.34,.072,.163,0x576269)
       put(u,6.832,F+.122,bay-.34,.012,.121,light)
     }
   }
   for(const x of [xL+.32,xR-.32])put(x,8,F,.669,3.01,.314,iron)
   for(const y of [5.91,6.660,9.356,10.132])put(mid,y,F,W+.39,.083,.51,iron)
   for(const y of [10.174,10.605,11.041]){
     put(mid,y,F,W+.27,y===10.605?.046:.119,.245,iron)
     if(y!==10.605)put(mid,y+.061,F,W+.32,.021,.32,0x565e64)
   }
   for(let i=0;i<=12;i++){
     let x=xL+W*i/12
     put(x,10.61,F,.101,.86,.23,iron)
     if(i%2===0)put(x,9.736,F,.046,.758,.418,0x303a40)
     if(i===12||!near)continue
     for(let j=1;j<7;j++){
       let u=x+W/12*j/7
       put(u,10.608,F,.039,.819,.073,lacquer)
       put(u,10.607,F,.077,.101,.101,iron)
       if(!k.eco)for(const y of [10.181,11.05])
         put(u,y,F+.128,.033,.038,.027,0x697076)
     }
   }
   // The timber bowls towards the windows. Every row has a 445 mm seat
   // rise and a 1771 mm tread. The two side aisles split each rise in three.
   const arcs=near?8:4
   const atRow=(i,j,y)=>{const x=179.09+9.46*i/arcs;return [x,y,start17(x)+1.771*j]}
   for(let i=0;i<arcs;i++){
     const at=(j,y)=>atRow(i,j,y),next=(j,y)=>atRow(i+1,j,y)
     const x=at(0,0)[0],X=next(0,0)[0]
     boards([x,D,F],[X,D,F],next(0,D),at(0,D),0xe5e0da)
     for(let j=0;j<6;j++){
       const y=D+(j+1)*tier17
       boards(at(j,y),next(j,y),next(j+1,y),at(j+1,y),j%2===0?0xf6f6f2:white)
       boards(at(j,y-tier17),at(j,y),next(j,y),next(j,y-tier17),0xc6c2bd,1,.48)
       if(!near)continue
       // Individually cap the nosing. The dark underside and light front
       // edge help retain depth in the lee of the Chelsea buildings.
       beam(at(j,y-.029),next(j,y-.029),.048,.049,0x9a928b)
       beam(at(j,y-.064),next(j,y-.064),.031,.02,0x453e36)
     }
     boards(at(6,Y),next(6,Y),[X,Y,R],[x,Y,R],0xece7df)
   }
   for(const sign of [-1,1]){
     const a=sign<0?xL:188.55,b=sign<0?179.09:xR,U=start17(179.09),X=(a+b)*.5
     boards([a,D,F],[b,D,F],[b,D,U],[a,D,U],0xd2d0cc)
     for(let j=0;j<18;j++){
       const z=U+j*1.771/3,h=D+(j+1)*tier17/3
       boards([a,h,z],[b,h,z],[b,h,z+1.771/3],[a,h,z+1.771/3],0xf0eeea,1/3)
       panel([a,h-tier17/3,z],[b,h-tier17/3,z],tier17/3,0,0x7d736c)
       if(j%3!==2){
         const side=sign<0?b:a,gap=(2-j%3)*tier17/3
         boards([side,h,z],[side,h,z+1.771/3],[side,h+gap,z+1.771/3],
           [side,h+gap,z],0xb1aba6,gap/1.771,.46)
       }
       if(near)put(X,h-.01,z,b-a,.03,.035,0xaba397)
     }
     boards([a,Y,U+10.626],[b,Y,U+10.626],[b,Y,R],[a,Y,R],0xf1ede8,.62)
     const x=sign<0?a+.33:b-.33
     for(let j=0;j<=4;j++){
       const z=U-.16+2.52*j,h=D+tier17*j*1.5
       k.rod(x,h-.05,z,x,h+1.03,z,.021,polish)
     }
     k.rod(x,D+1.03,U-.16,x,Y+1.03,U+9.92,.029,light)
     for(const [y,z,Z] of [[D+1.03,U-.16,U-.75],[Y+1.03,U+9.92,U+10.55]]){
       k.rod(x,y,z,x,y,Z,.029,light)
       k.rod(x,y,Z,x,y-.14,Z,.029,light)
     }
   }
   if(near){
     for(const [i,x,p] of [[1,181.49,-1],[1,182.21,1],[2,187.61,0],[3,184.25,1],[3,185.02,-1],
       [4,180.41,0],[5,186.21,0],[5,182.9,0]]){
       if(k.eco&&i===5)continue
       seat(x,D+i*tier17,start17(x)+(i-1)*1.771+.215,Math.PI+.087*(x-mid)+p*.082,tier17,p*.57,!!p)
     }
   }
 }
 // W 26th faces the crosstown street to the EAST. It is a shallow
 // grandstand over the outermost rail bed, with two clear side aisles.
 function overlook26(){
   const A=north26,B=south26,M=(A+B)/2,G=glass26,Y=10.54
   const rear=129.36,crest=131.04,front=133.51,H=Y+.84
   const inner=A+1.32,outer=B-1.32,iron=0x343c42,cap=0x909797,stainless=0xbcbfbc
   put(134.56,9.898,M,2.64,1.16,B-A,iron)
   put(G,9.939,M,.19,1.23,B-A,0x3e4448)
   put(G,13.65,M,.28,.215,B-A+.12,iron)
   for(const z of [A,B])put(G,12.08,z,.28,3.25,.18,iron)
   if(far)return
   const light=k.shared.hlStripLight??=new T.MeshBasicMaterial({color:0xffe4ae})
   // Double-ended, timber-capped seats with continuous inset lighting.
   function seatStep(x,X,y,z,Z,tint){
     const span=Z-z
     const n=Math.ceil(span/2.55)
     for(let i=0;i<n;i++){
       const a=z+span*i/n,b=z+span*(i+1)/n,rows=Math.min(1,Math.round((X-x)/.143)/12)
       boards([x,y,a],[x,y,b],[X,y,b],[X,y,a],tint,rows)
       for(const [u,s] of [[x,1],[X,-1]]){
         const h=y-.42
         boards([u,h+.028,a],[u,h+.028,b],[u,y-.04,b],[u,y-.04,a],0xc1bab3,.25)
         if(near){
           put(u+s*.026,y-.027,(a+b)/2,.059,.058,b-a,0x867e76)
           put(u+s*.006,h+.04,(a+b)/2,.032,.047,b-a,iron)
           put(u-s*.007,h+.076,(a+b)/2,.011,.016,b-a-.016,light)
         }
       }
     }
     for(const z of [inner,outer])put((x+X)/2,y-.211,z,X-x,.412,.037,iron)
   }
   seatStep(rear,crest,Y+.42,inner,outer,0xe4e3df)
   seatStep(crest,front,H,inner,outer,white)
   seatStep(front,135.19,Y+.42,inner,outer,0xf1efed)
   seatStep(135.19,G,Y+.027,inner,outer,0xe2dfda)
   // Slatted double back. The reverse of the seat reads from the main path.
   const centre=132.274
   put(centre,H+.69,M,.18,1.33,outer-inner-.12,0x373732)
   for(let s of [-1,1]){
     const x=centre+s*.126,X=centre+s*.573
     seatStep(Math.min(x,X),Math.max(x,X),H+.44,inner+.056,outer-.056,0xdad8d2)
     for(let j=0;j<13;j++){
       let h=H+.465+.071*j
       put(centre+s*(.236-j*.011),h,M,.055,.064,outer-inner-.141,
         j%2?0x8f8278:j%3?0xa4978d:0x8c8179,0,0,s*.151)
     }
     for(const z of [inner+.09,M,outer-.09])
       beam([x,H+.26,z],[centre+s*.076,H+1.366,z],.071,.068,iron)
     put(X,H+.262,M,.047,.143,outer-inner-.126,0x595756)
   }
   put(centre,H+1.387,M,.295,.064,outer-inner-.147,0x998b7f)
   // Clear the two flanking stairways. The lower east treads leave room
   // for a glazed sill in front of the historic billboard frame.
   for(let s of [-1,1]){
     const z=s<0?A:B,Z=z-s*.645
     for(const [x,X,l,h,n] of [[rear,crest,Y,H,6],[crest,front,H,H,1],
       [front,135.19,H,Y,6],[135.19,G,Y+.021,Y+.021,1]]){
       for(let j=0;j<n;j++){
         const w=(X-x)/n,u=x+(j+.5)*w,v=mix(l,h,(j+(h>l?1:0))/n)
         put(u,v-.083,Z,w,.205,1.292,0x41494f)
         put(u-(h>l?1:-1)*(w*.5-.014),v+.017,Z,.024,.014,1.269,cap)
       }
       beam([x,l+.985,z],[X,h+.985,z],.058,.047,stainless)
       beam([x,l-.072,z],[X,h-.072,z],.098,.171,iron)
       put(x,l+.482,z,.071,1.1,.071,iron)
       if(near)for(let j=1;j<10;j++){
         let a=l+j*.091,b=h+j*.091
         panel([x,a,z],[X,b,z],.008,0,0x8c9393)
       }
     }
     // Tubular return and gooseneck where the pitch breaks.
     const u=z-s*.128
     for(const [x,X,l,h] of [[rear-.27,rear,Y,Y],[rear,crest,Y,H],[crest,front,H,H],[front,135.19,H,Y],[135.19,135.56,Y,Y]]){
       k.rod(x,l+.85,u,X,h+.85,u,.028,stainless)
       k.rod(x,l+.85,u,x,l+.85,z,.018,cap)
     }
     for(const x of [rear-.27,135.56])k.rod(x,Y+.85,u,x,Y+.714,u,.027,stainless)
   }
   const span=(B-A)/4
   for(let j=0;j<4;j++){
     const z=A+span*j
     clearPane(G-.065,Y+.577,z+span/2,span-.014,1.128,Math.PI/2)
     if(j)put(G-.067,Y+.581,z,.018,1.137,.009,0x7e9494)
   }
   put(G-.076,Y+1.138,M,.046,.028,B-A,cap)
   put(G-.113,Y+.071,M,.155,.142,B-A,iron)
   put(G-.145,13.572,M,.034,.026,B-A,cap)
   for(const z of [A,B])put(G-.132,12.12,z-.061*Math.sign(z-M),.032,3.08,.026,cap)
   if(near){
     seat(131.82,H+.442,M+.33,-Math.PI/2,.423)
     seat(132.71,H+.442,M-.45,Math.PI/2+.04,.423)
     seat(133.341,H,M+1.57,Math.PI/2-.06,.42)
   }
 }
 function overlooks(){
   square17()
   overlook26()
   // The spur through the Yards splits away from the original rail alignment.
   put(44,8.37,104,11,.76,8.4,metal)
 }
 // W 15th to W 16th. The old train shed has two levels. A short flight
 // descends on the south side, and the ramp at W 16th rejoins the main
 // path. The upper service aisle stays open beside the seven food carts.
 function marketShed(){
   if(far)return
   const west=197.29,east=213.74,Y=9.32,N=1220.2,S=1282.2,iron=0x353a3d
   const shell=0x9a9b99,steel=0x575657,deckTint=0xe0dfdd
   const ground=(x,X,z,Z,y,h)=>{
     const u=((z-N)%3.6576)/36.576,U=u+(Z-z)/36.576,v=.5+(x-205)/19.5072,V=.5+(X-205)/19.5072
     face([x,y,z],[x,h,Z],[X,h,Z],[X,y,z],1,deckTint,1,0,1,0,[u,v,U,v,U,V,u,V])
   }
   const cuts=[N,1221.6,1232,1244,1256,1268,1279.83,1282.15,S]
   for(let i=1;i<cuts.length;i++){
     const z=cuts[i-1],Z=cuts[i],y=passageFloor(z),h=passageFloor(Z),L=Z-z
     ground(divider,east,z,Z,Y,Y)
     if(y<h&&i===7){
       for(let j=0;j<6;j++){
         const a=z+L*j/6,b=a+L/6,l=mix(y,h,(j+1)/6)
         ground(west,divider,a,b,l,l)
         panel([west,l-.159,a],[divider,l-.159,a],.159,0,0x746f67)
         if(near)put((west+divider)/2,l-.006,a,divider-west,.019,.034,0xaaa99d)
       }
     }else ground(west,divider,z,Z,y,h)
     face([west,7.656,z],[west,7.656,Z],[east,7.656,Z],[east,7.656,z],0,0x363335)
     face([divider,y,z],[divider,h,Z],[divider,Y,Z],[divider,Y,z],0,steel)
     panel([west,7.657,z],[west,7.657,Z],.72,2,0xe6e6e6,clamp(L/7))
     if(y>8.38||h>8.38)
       face([west,8.347,z],[west,8.347,Z],[west,h,Z],[west,y,z],0,iron)
     const n=Math.ceil(L/7)
     for(let j=0;j<n;j++){
       const a=mix(z,Z,j/n),b=mix(z,Z,(j+1)/n),l=passageFloor(a),r=passageFloor(b)
       const q=a<1265.22?a:Math.max(a,1276.52),Q=a<1265.22?Math.min(b,1265.22):b
       if(Q-q<.01)continue
       panel([west+.065,l,q],[west+.065,r,Q],1.19,3,white,(Q-q)/8)
       beam([west+.065,l+1.19,q],[west+.065,r+1.19,Q],.105,.067,0x69635c)
     }
   }
   for(let z of [N,S]){
     panel([west,7.65,z],[east,7.65,z],.522,2)
     panel([212.05,Y-.05,z],[east,Y-.05,z],1.22,3,white,.205)
   }
   const tube=k.shared.hlCoolTube??=new T.MeshBasicMaterial({color:0xd6e1ff})
   // Existing column centres align the I-sections and violet-white tubes.
   // Keep the structural steel dark, with chalky pale cast-iron capitals.
   const pitch=(S-N)/11
   for(let j=0;j<=11;j++){
     const z=N+j*pitch
     put(205.14,7.48,z,15.82,.472,.504,iron)
     put(205.14,7.26,z,15.82,.079,.739,steel)
     put(205.14,13.506,z,17.36,.076,.726,iron)
     for(let [x,s] of [[divider,-1],[213.36,1]]){
       put(x,11.37,z,.436,4.44,.44,shell)
       // The lower walk exposes the west face of the column footing.
       if(s<0){
         const low=passageFloor(z)
         if(low<9.15)put(x,(9.33+low)/2,z,.515,9.405-low,.525,iron)
       }
       beam([x,12.34,z],[x-s*1.055,13.586,z],.38,.304,shell)
       if(near){
         put(x,13.246,z,.56,.537,.533,0x80847f)
         put(x,10.135,z,.51,1.573,.494,0x70716c)
         put(x,10.894,z,.576,.083,.565,0xa6a398)
         put(x-s*.234,11.658,z-.209,.027,2.273,.034,0xb2b3ac)
         if(s<0)beam([x,12.69,z],[x-.805,13.556,z],.354,.267,shell)
       }
     }
     if(!near||j===11)continue
     const centre=z+pitch/2
     for(let i=0;i<12;i++){
       const x=196.32+i*1.45
       put(x,13.722,centre,.19,.33,pitch-.49,0x403d3a)
       put(x,13.563,centre,.253,.053,pitch-.496,0x52504b)
       if(i%3===1)continue
       put(x+.503,13.759,centre,.127,.104,4.389,0x777875)
       put(x+.503,13.696,centre,.064,.037,4.309,tube)
     }
   }
   if(!near)return
   for(const x of [200.01,208.08,212.65]){
     put(x,13.289,(N+S)/2,.078,.092,S-N-.698,0x4d4e4b)
     for(let j=0;j<11;j++){
       const z=N+(j+.5)*pitch
       put(x,13.577,z,.024,.61,.067,0x4f514e)
       put(x,13.273,z,.146,.112,.112,0x777971)
     }
   }
   for(let j=0;j<10;j++){
     const z=N+.492+j*(S-N-.984)/10,Z=N+.492+(j+1)*(S-N-.984)/10
     put(divider,Y+.138,(z+Z)/2,.132,.278,Z-z,iron)
     panel([divider,Y+.26,z],[divider,Y+.26,Z],.88,3,0xb3b4ae,(Z-z)/8)
     put(divider,Y+1.125,(z+Z)/2,.179,.077,Z-z,0x80756b)
   }
   for(let x of [197.612,201.952]){
     const y=passageFloor(1279.83)
     k.rod(x,y+.903,1279.72,x,Y+.903,1282.33,.029,0xb2b7b4)
     for(let z of [1279.76,1282.31])k.rod(x,passageFloor(z)-.06,z,x,passageFloor(z)+.917,z,.023,0xb2b7b4)
   }
   // A narrow planting trough at the north threshold and three dry
   // rails interrupt the planks, as in the old loading area.
   for(const x of [205.712,207.147,208.58]){
     put(x,Y+.005,1226.82,.11,.013,13.17,0x5c5149)
     put(x-.018,Y+.014,1226.82,.046,.007,13.174,0x857769)
     for(let z of [1221.17,1225.98,1230.98])put(x+.061,Y+.012,z,.051,.021,.154,iron)
   }
   for(const x of [198.52,201.09]){
     put(x,8.541,1260.6,.498,.343,8.86,0x696861)
     put(x,8.742,1260.6,.534,.074,8.886,0x897968)
     for(let j=0;j<4;j++)
       boards([x-.271,8.787,1256.16+j*2.22],[x-.271,8.787,1258.38+j*2.22],
         [x+.271,8.787,1258.38+j*2.22],[x+.271,8.787,1256.16+j*2.22],white,.333)
   }
   seat(198.53,8.79,1263.75,Math.PI/2,.424)
 }
 function marketPorch(){
   if(far)return
   // Two vertically independent crossings. Building 1795004 in links.js
   // is the enclosed upper one. M360 supplies these bends in the rail deck.
   const outline=[
     [165.79,1245.57,165.80,1251.86],
     [171.10,1246.02,170.90,1252.86],
     [190.81,1256.62,190.42,1263.43],
     [197.29,1257.97,197.29,1263.43]
   ]
   const steel=0x36414a,outer=0x687076,y=8.366,h=1.19
   const pier=(p,q)=>{
     const [x,z]=p,[X,Z]=q,length=Math.hypot(X-x,Z-z),n=Math.ceil(length/5.81)
     const at=(t,y)=>[mix(x,X,t),y,mix(z,Z,t)]
     for(let i=0;i<n;i++)panel(at(i/n,6.935),at((i+1)/n,6.935),2.413,2,0xc5cdd4,length/n/6.21)
     for(let u of [6.918,9.374])beam(at(0,u),at(1,u),.224,.115,steel)
     if(near){
       const count=Math.ceil(length/1.287)
       for(let j=0;j<=count;j++){
         const a=at(j/count,8.136)
         put(...a,.146,2.329,.168,j%4?outer:steel,Math.atan2(X-x,Z-z))
       }
     }
   }
   for(let i=1;i<outline.length;i++){
     const [x,z,u,v]=outline[i-1],[X,Z,U,V]=outline[i]
     face([x,7.076,z],[u,7.076,v],[U,7.076,V],[X,7.076,Z],0,steel)
     face([x,8.472,z],[u,8.472,v],[U,8.472,V],[X,8.472,Z],0,0x46403a)
     pier([x,z],[X,Z])
     pier([U,V],[u,v])
     if(!near)continue
     const n=Math.ceil((X-x)/1.256)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n
       beam([mix(x,X,t),7.031,mix(z,Z,t)],[mix(u,U,t),7.031,mix(v,V,t)],.115,.15,0x20262a)
     }
     for(let t of [.15,.39,.62,.84]){
       beam([mix(x,u,t),7.001,mix(z,v,t)],[mix(X,U,t),7.001,mix(Z,V,t)],.152,.204,0x464e53)
       beam([mix(x,u,t),8.523,mix(z,v,t)],[mix(X,U,t),8.523,mix(Z,V,t)],.128,.122,0x5b524a)
     }
   }
   for(let i of [1,2]){
     let [x,z,u,v]=outline[i]
     for(let [a,b] of [[x,z],[u,v]]){
       put(a,11.719,b-.438,.507,5.923,.53,0x727877)
       put(a,13.883,b-.438,.761,.806,.832,0x696f72)
       if(near)put(a,11.81,b-.751,.293,5.647,.149,0x9b9f9c)
     }
     beam([x,14.136,z-.639],[u,14.136,v-.172],.662,.572,outer)
   }
   const west=190.36,east=197.29,N=1263.43,S=1277.09
   face([west,y,N],[west,y,S],[east,y,S],[east,y,N],1,0xefece5,13.66/36.576,.338,.694)
   face([west,7.004,N],[west,7.004,S],[east,7.004,S],[east,7.004,N],0,0x343639)
   for(let [x,z,X,Z] of [[west,S,west,N],[east,S,west,S],[east,N,west,N]]){
     const length=Math.hypot(x-X,z-Z),n=Math.ceil(length/5.71)
     const at=(t,l)=>[mix(x,X,t),l,mix(z,Z,t)]
     for(let j=0;j<n;j++){
       if(z!==N||Z!==N)panel(at(j/n,6.993),at((j+1)/n,6.993),1.37,2,0xd3d5cf,length/n/7.36)
       panel(at(j/n,y),at((j+1)/n,y),h,3,white,length/n/8)
     }
     for(let u of [6.938,8.332,y+h])beam(at(0,u),at(1,u),.165,.097,0x4a5356)
     if(near)for(let i=1;i<length/1.58;i++)put(...at(i*1.58/length,7.69),.182,1.353,.175,steel)
   }
   for(let [x,z] of [[190.66,1276.87],[190.66,1263.88],[195.79,1276.87]]){
     put(x,3.463,z,.556,6.944,.538,steel)
     put(x,.407,z,.819,.816,.847,0x736558)
     put(x,6.779,z,.964,.382,1.108,outer)
     beam([x,5.882,z],[x+.991,6.973,z],.24,.226,steel)
   }
   if(!near)return
   for(let j=0;j<9;j++)beam([west+.112,6.844,N+.782+j*1.495],[east,6.844,N+.782+j*1.495],.145,.252,metal)
   // Yellow folded sunshades along the rail and open space to circulate
   // between the three occupied islands and the market's structural piers.
   const rack=k.rng(62431)
   for(const [j,z] of [1266.153,1270.325,1274.512].entries()){
     const x=191.921
     k.rod(x,y,z,x,y+2.606,z,.026,0x77705f,7)
     k.rod(x,y+.71,z,x,y+.784,z,.549,0x7e7e73,18)
     k.rod(x,y+.008,z,x,y+.086,z,.343,0x554e40,12)
     for(let i=0;i<10;i++){
       const a=i*Math.PI/5,b=a+Math.PI/5
       const p=(ang,l,r)=>[x+r*Math.sin(ang),y+l,z+r*Math.cos(ang)]
       face(p(a,1.296,.221),p(b,1.296,.221),p(b,2.638,.038),p(a,2.638,.038),0,i%2?0xe4b342:0xe9c450)
       beam(p(a,1.223,.216),p(a,2.385,.07),.017,.018,0xffdf72)
     }
     k.rod(x,y+1.964,z,x,y+2.044,z,.137,0x9c621d,10)
     for(let s of [-1,1]){
       const v=z+.859*s,u=x+.096*s
       for(let o of [-1,1]){
         beam([u+.179*o,y+.022,v-.184],[u+.179*o,y+.427,v+.184],.022,.029,metal)
         beam([u+.179*o,y+.022,v+.184],[u+.179*o,y+.427,v-.184],.022,.029,metal)
         beam([u+.179*o,y+.411,v+.158*s],[u+.179*o,y+.846,v+.226*s],.021,.021,metal)
       }
       for(let l=0;l<4;l++)put(u,y+.449,v+(l-1.5)*.096,.447,.039,.088,wood)
       for(let l=0;l<2;l++)put(u,y+.715+l*.093,v+.209*s,.429,.079,.037,wood)
       k.rod(x+.209*s,y+.797,z+.286*s,x+.209*s,y+.913,z+.286*s,.04,0x976d47,7)
       seat(u,y+.467,v,s===1?Math.PI:0,.447,.104*s,true,'diner',true)
     }
   }
   for(let [x,z] of [[190.915,1264.31],[190.986,1268.133],[190.96,1272.414],[191.026,1276.329]]){
     put(x,8.666,z,.683,.609,.867,0x463a31)
     for(let i=0;i<8;i++){
       const t=i*1.33,a=.172+.264*rack(),j=.417+.436*rack()
       panel([x-a*Math.cos(t),8.87,z-a*Math.sin(t)],[x+a*Math.cos(t),8.87,z+a*Math.sin(t)],j,5,i%3?0x7a984b:0xb4b67b)
     }
   }
 }
 function foldingTables(){
   if(!near)return
   // Enamel folding bistro chairs and tables. Repeated pairs resolve
   // into real slats, crossed legs and separate seats at arm's length.
   const Y=9.32
   const lime=0xaac34a,fog=0x7f9290,grey=0xa4afac
   for(let i=0;i<11;i++){
     const x=203.32,z=1220.2+(i+.5)*62/11
     const top=i%3===1?lime:i%3===2?0x708885:grey
     const half=Math.PI*.5
     k.rod(x,Y+.698,z,x,Y+.742,z,.349,top,16)
     for(let d of [-.15,.15]){
       for(let n of [-1,1])beam([x+d,Y+.014,z-.246*n],[x+d,Y+.704,z+.231*n],.021,.02,top)
       put(x+d,Y+.025,z,.025,.029,.532,top)
     }
     for(let s of [-1,1]){
       const a=i%2?.13*s:-.083*s,c=Math.cos(a),d=Math.sin(a)
       const u=x+s*(.084+.02*(i%3)),v=z+s*.665
       const q=(p,t,y)=>[u+p*c+t*d,Y+y,v-p*d+t*c],colour=i%3===2?fog:i%2===0?lime:grey
       for(let p of [-.181,.181]){
         beam(q(p,-s*.184,.013),q(p,s*.173,.45),.022,.022,colour)
         beam(q(p,s*.184,.013),q(p,-s*.18,.45),.022,.022,colour)
         beam(q(p,s*.173,.448),q(p,s*.242,.817),.019,.019,colour)
       }
       const strips=k.eco?2:5
       for(let j=0;j<strips;j++)put(...q(0,-.192+(j+.5)*.384/strips,.442),.408,.026,.342/strips,colour,a)
       for(let y of [.709,.793])put(...q(0,s*(.171+(y-.449)*.186),y),.416,.058,.02,colour,a,-s*.171)
       if(i%3===1||i===3&&s<0||i===8&&s>0)
         seat(u,Y+.455,v,(s>0?Math.PI:0)+a,.455,.16*s,true,'diner',true)
     }
     if(i%3===1){
       for(let s of [-1,1]){
         const u=x+.061*s,v=z+.143*s
         k.rod(u,Y+.742,v,u,Y+.858,v,.043,0xe6e0cf)
         k.rod(u,Y+.859,v,u,Y+.868,v,.047,0x34302c)
       }
     }
   }
 }
 function marketCarts(){
   if(!near)return
   const X=foodFront,Y=9.32
   const zinc=0xa9aead,iron=0x363a39,black=0x232628,mill=0xbfc6c1
   const colors=[0xb2663b,0x417573,0xb68238,0x636e69,0xac4b42,0x9f6949,0x536964]
   const lit=k.shared.hlStripLight??=new T.MeshBasicMaterial({color:0xffe4ae})
   const panelBox=(x,y,z,w,h,d,c)=>{
     // Perforation shader is shared with the deck. Omit the hidden
     // undersides and two back edges behind worktops.
     panel([x,y,z],[x,y,z+d],h,0,c)
     panel([x,y,z],[x+w,y,z],h,0,c)
     panel([x,y,z+d],[x+w,y,z+d],h,0,c)
     panel([x+w,y,z],[x+w,y,z+d],h,0,0x787e7e)
     put(x+w/2,y+h+.018,z+d/2,w+.025,.046,d+.014,mill)
   }
   const sign=(x,y,z,d,h,k)=>{
     put(x+.02,y+h/2,z,.038,h+.035,d+.036,black)
     panel([x-.008,y,z-d/2],[x-.008,y,z+d/2],h,13,white,1,.25*k+.008,.25*(k+1)-.007)
   }
   for(let j=0;j<7;j++){
     const z=firstCart-j*cartPitch,W=1.524,w=2.438,low=z-W,high=z+W
     const tint=colors[j],menu=[1,0,2,1,2,0,1][j]
     // 10 by 8 feet. Stainless horseshoe counter, walk-in service gap
     // on one end, shelf and undercounter cabinet in the factory bay.
     put(X+w/2,Y+.066,z,w-.06,.12,2*W-.08,0x353536)
     panelBox(X,Y+.092,low,.685,.866,2*W,0xa4acab)
     panelBox(X+.697,Y+.092,high-.628,w-.697,.866,.628,0x909d9f)
     panelBox(X+w-.621,Y+.092,low,.621,.866,2*W-.651,0x939d9e)
     for(let i=0;i<=3;i++)put(X-.007,Y+.522,low+1.016*i,.032,.856,.034,0x707c80)
     put(X-.015,Y+.163,z,.046,.052,2*W,0x717a7a)
     for(let q of [low+.04,high-.04]){
       put(X+.37,Y+1.743,q,.044,1.511,.041,iron)
       put(X+.367,Y+2.532,q,.304,.045,.172,mill)
     }
     put(X+.37,Y+2.519,z,.041,.038,2*W,iron)
     const Z=z-.301
     sign(X+.35,Y+1.926,Z,2.193,.521,menu)
     sign(X-.032,Y+.421,z+.522,1.694,.414,menu)
     put(X+.317,Y+1.899,Z,.058,.022,1.941,lit)
     // Glass cover, framed shelves and the warm front lip of the display.
     clearPane(X+.049,Y+1.273,z+.518,1.833,.488,Math.PI/2)
     for(let q of [z-.409,high-.079]){
       put(X+.056,Y+1.277,q,.037,.542,.029,mill)
       put(X+.366,Y+1.514,q,.647,.026,.036,iron)
     }
     put(X+.053,Y+1.541,z+.518,.035,.046,1.904,iron)
     put(X+.094,Y+1.503,z+.518,.036,.026,1.832,lit)
     put(X+.367,Y+1.257,z+.518,.59,.011,1.794,mill)
     const checkout=z-.985
     put(X+.28,Y+1.06,checkout,.222,.085,.238,iron)
     put(X+.248,Y+1.217,checkout,.06,.221,.302,black,0,0,-.297)
     put(X+.212,Y+1.223,checkout,.009,.174,.271,0x495b61,0,0,-.297)
     put(X+w-.293,Y+1.263,z+.133,.53,.537,.737,0x5c6365)
     put(X+w-.573,Y+1.365,z+.162,.066,.176,.702,0x191d22)
     for(let i=0;i<5;i++){
       const q=z-.264+.364*i
       put(X+.361,Y+1.044,q,.493,.064,.341,0x4f5555)
       put(X+.362,Y+1.088,q,.454,.056,.302,
         [0xd9ad79,0xbd6542,0xe3c991,0x99aa61,0xcf7257][(i+j)%5])
       if(menu===1)k.rod(X+.343,Y+1.259,q,X+.343,Y+1.439,q,.093,i%2?tint:0xe4dfca)
       else put(X+.251,Y+1.329,q,.315,.142,.28,i%2?tint:0xd99c54)
     }
     for(let i=0;i<3;i++){
       const q=z-.586-.105*i
       k.rod(X+.465,Y+1.003,q,X+.465,Y+1.245+i*.041,q,.046,i%2?0xe5dfce:tint)
       k.rod(X+.465,Y+1.247+i*.041,q,X+.465,Y+1.269+i*.041,q,.051,0xd3cfbc)
     }
     seat(X+1.152,Y,z-.714,-Math.PI*.5-.082,0,0,false,j%3?'market':'register')
     if(j%3)seat(X-.815,Y,z-.94,Math.PI*.5+.157,0,.121,false,'order')
   }
   // Three narrower independent carts by the north entrance. Original
   // printed covers and small works lean against a dark fold-up easel.
   for(let j=7;j<10;j++){
     const z=firstCart-j*cartPitch,base=j===8?0x7a613f:0x515557
     put(X+.68,Y+.399,z,1.2,.783,2.269,base)
     put(X+.682,Y+.827,z,1.287,.057,2.346,0xd4c9ad)
     put(X+1.146,Y+1.117,z,.071,.564,2.248,iron)
     for(let i=0;i<8;i++){
       const c=colors[(j+i)%7],u=z-.962+i*.271
       put(X+.379,Y+.875,u,.42,.066,.235,0xe8dfc8)
       put(X+.371,Y+.918,u,.436,.021,.246,c)
       put(X+.974,Y+1.121,u,.046,.41,.241,c,0,0,-.28)
       put(X+.946,Y+1.144,u,.012,.152,.184,i%2?0xe3cf9c:0xe9e6db,0,0,-.28)
     }
     seat(X+1.742,Y,z+.12,-Math.PI*.5+.205,0,0,false,'clerk')
     if(j===9)seat(X-.649,Y,z-.213,Math.PI*.5,0,.17,false,'browse')
   }
 }
 // The wheeled chaises follow the two retained rails above W 14th. Use
 // the real curve of the deck for each pair of flanged steel wheels.
 function sunDeck(){
   if(!near)return
   const axle=0x3c3530,iron=0x434342,trunk=0x493d32
   const pick=s=>s<pieces[9].s?pieces[8]:s<pieces[10].s?pieces[9]:pieces[10]
   const station=s=>{const p=pick(s);return at(p,(s-p.s)/p.d)}
   const p=(s,o,h)=>pt(station(s),o,h)
   const profile=[[1.739,.457],[2.31,.449],[3.442,.38],[3.718,.394],[3.852,.427],
       [4.056,.598],[4.476,1.177],[4.604,1.253],[4.656,1.255]]
   const lounge=(s,width,seed)=>{
     const a=s-width/2,b=s+width/2
     const shade=[0xddc5aa,0xebddd1,0xcab399,0xe8d8c4][seed%4]
     for(let i=1;i<profile.length;i++){
       const [x,h]=profile[i-1],[X,H]=profile[i],d=Math.hypot(X-x,H-h)
       const u=Math.max(1,Math.round(d/.119))/12
       boards(p(a,x,h),p(b,x,h),p(b,X,H),p(a,X,H),shade,u,width/2.45)
       boards(p(a,x+.021,h-.099),p(b,x+.021,h-.099),p(b,X+.021,H-.099),p(a,X+.021,H-.099),0x978577,u,width/2.45)
       for(const t of [a,b])face(p(t,x,h),p(t,X,H),p(t,X+.021,H-.099),p(t,x+.021,h-.099),0,0x6d5948)
     }
     for(const t of [a+.11,b-.11]){
       beam(p(t,1.823,.304),p(t,3.77,.263),.053,.086,iron)
       beam(p(t,3.747,.274),p(t,4.653,1.143),.053,.056,axle)
       for(let x of [2.609,4.044]){
         if(x>4)beam(p(t,x,.223),p(t,x,.516),.094,.073,iron)
         k.rod(...p(t-.054,x,.233),...p(t+.054,x,.233),.101,axle,10)
         if(!k.eco)k.rod(...p(t-.06,x,.233),...p(t+.06,x,.233),.058,0x837665,8)
       }
     }
     panel(p(a,1.739,.36),p(b,1.739,.36),.096,0,0x89725e)
     panel(p(a,4.653,1.146),p(b,4.653,1.146),.108,0,0x786552)
     if(seed%3===1||width>1.9){
       const r=pick(s),theta=Math.atan2(-r.nx,-r.nz)
       const pair=width>1.61&&seed%2===1
       for(const shift of pair?[-.338,.338]:[.051]){
         const [x,h,z]=p(s+shift,1.974,.455)
         seat(x,h,z,theta+shift*.26,.455,shift*.83,pair)
       }
     }
   }
   // Singles and longer, shared platforms alternate with drifts of grass.
   const seats=[[306.89,1.127],[308.226,1.163],[311.22,2.174],[314.24,1.172],
     [316.0,1.179],[319.67,2.222],[322.129,2.11],[329.98,1.138],[331.643,1.171],
     [335.87,2.199],[341.248,1.116],[342.699,1.173],[348.18,2.22],[352.139,1.226],
     [358.96,1.112],[360.257,1.1],[363.813,2.177],[367.176,1.146],[375.761,2.19]]
   let prior=304
   const random=k.rng(19438)
   let n=0
   for(const [s,w] of seats){
     lounge(s,w,n++)
     const until=s-w*.5-.27
     for(let v=prior+.14;v<until;v+=.244+random()*.16){
       const o=2.39+2.39*random(),h=.45+random()*.96
       flower(p(v,o,.056),.764+random()*.644,h,v%3<.7?5:4,random()*3.14)
       if(random()>.81)flower(p(v,3.25,.04),.613,.563,6,random()*3)
     }
     if(until-prior>4.07){
       const mid=.5*(prior+until)
       tree(p(mid,4.32,.038),3.415+.891*random())
       for(const o of [2.134,4.66]){
         for(const v of [prior+.14,mid,until-.11])put(...p(v,o,.286),.023,.53,.023,iron)
         for(const h of [.212,.446])panel(p(prior+.14,o,h),p(until-.11,o,h),.011,0,iron)
       }
     }
     prior=s+w*.5+.29
   }
   for(const o of [-4.701,-2.239]){
     for(let [a,b] of [[337.764,355.38],[355.38,379.88]]){
       beam(p(a,o,.011),p(b,o,.011),.056,.024,0x393b39)
       beam(p(a,o+.028,.023),p(b,o+.028,.023),.013,.011,0x908b80)
     }
   }
   // A comb grate and a continuous narrow weir border the water film.
   for(let s of [337.765,379.88]){
     beam(p(s,-4.74,.021),p(s,-2.187,.021),.191,.044,0x393c37)
     for(let j=0;j<46;j++){
       const a=-4.703+j*.0544
       beam(p(s-.091,a,.048),p(s+.091,a,.048),.019,.012,0x8a897e)
     }
   }
   for(const s of [345.86,358.12,371.76]){
     const l=s-1.89,r=s+1.89
     const a=-4.398,b=-3.891
     for(const side of [-1,1]){
       const t=s+side*1.366
       beam(p(t,a,.212),p(t,b,.212),.11,.426,iron)
     }
     beam(p(l,(a+b)/2,.388),p(r,(a+b)/2,.388),b-a,.104,trunk)
     for(const t of [l,s])boards(p(t,a,.444),p(t+1.89,a,.444),p(t+1.89,b,.444),p(t,b,.444),0xc8b39d,.333)
     if(s===358.12){
       const [x,h,z]=p(s+.25,-3.996,.444)
       seat(x,h,z,Math.PI/2,.444)
     }
   }
 }
 // A 455 m² strip of mown turf rises clear of the northern rail line.
 // The neighbouring cast concrete kerb and the clipped edge of the grass
 // share the same grade. Four teak tiers anchor the south end.
 function lawn23(){
   if(far)return
   const W=W23,E=E23,N=N23,S=S23,M=(W+E)/2,mid=(N+S)/2
   const stone=0xa39e95,light=0xd1c9bc,iron=0x4f5351,black=0x363839,Y=turf23(S)
   // The common lawn shader supplies calibrated scans. Its independent
   // flat-ground blade generator cannot follow this sloping bridge.
   const turf=window.CityLawnFinish?.(k,'High Line, W 23rd',M,mid,E-W,S-N,turf23(mid),()=>true)
   const slope=Math.atan2(turf23(N)-Y,S-N),length=Math.hypot(turf23(N)-Y,S-N)
   if(turf)k.plane(M,turf23(mid),mid,E-W-.273,length-.21,turf,0,-Math.PI/2+slope)
   else face([W,turf23(N),N],[E,turf23(N),N],[E,Y,S],[W,Y,S],0,0x6a843e)
   const line=(x,z,up=0)=>[x,turf23(z)+up,z]
   for(const x of [W,E]){
     const s=x===E?-1:1
     const ns=near?32:8
     for(let i=0;i<ns;i++){
       const a=N+(S-N)*i/ns,b=N+(S-N)*(i+1)/ns
       const tint=i%7===4?0x9d998e:i%3===2?0xaaa599:stone
       face([x,path23(a)-.019,a],[x,path23(b)-.019,b],line(x,b,.027),line(x,a,.027),0,tint)
       face(line(x,a,.027),line(x,b,.027),line(x+.174*s,b,.027),line(x+.174*s,a,.027),0,light)
       face(line(x+.174*s,a,-.028),line(x+.174*s,b,-.028),line(x+.174*s,b,.027),line(x+.174*s,a,.027),0,0x78766b)
       if(!near)continue
       const h=turf23(a)-path23(a)+.042
       panel([x-.005*s,path23(a),a],[x-.005*s,path23(a),a+.013],h,0,iron)
       face(line(x,a,.031),line(x,a+.013,.031),line(x+.174*s,a+.013,.031),line(x+.174*s,a,.031),0,iron)
       if(x===E&&i<10&&i%2===0)put(x+.018,turf23(a)-.168,a+.718,.024,.036,.446,black)
     }
   }
   put(M,(turf23(N)+path23(N))/2,N+.072,E-W,turf23(N)-path23(N)+.052,.154,stone)
   if(near){
     const seed=k.rng(2357)
     for(let i=0;i<310;i++){
       const s=i%2?1:-1,z=N+.264+seed()*(S-N-.6),x=(s<0?E:W)+s*(.201+.233*seed())
       const w=.133+.217*seed(),h=.043+seed()*.089
       face(line(x,z-w,-.011),line(x,z+w,-.011),line(x+.044*s,z+w,h),line(x+.044*s,z-w,h),
          4,i%3?0xd4d3a9:0xf6efae)
     }
     // Broad exposed flanges along the eastern path.
     for(const x of [128.971,130.407])for(const [a,b] of [[N,700],[700,752]]){
       beam([x,path23(a)+.006,a],[x,path23(b)+.006,b],.083,.018,0x5b483e)
       beam([x,path23(a)+.016,a],[x,path23(b)+.016,b],.039,.01,0x8b7f72)
     }
     for(const [x,z] of [[127.77,680.61],[127.77,681.39],[127.77,685.63],[127.77,689.1],
        [121.12,680.2],[121.12,682.34]])seat(x,turf23(z),z,(x>M?1:-1)*Math.PI*.5,turf23(z)-path23(z))
   }
   const right=126.5,h=.415,D=1.74
   for(let j=0;j<4;j++){
     const y=Y+(j+1)*h,z=S+j*D
     for(let q=0;q<3;q++){
       const x=W+(right-W)*q/3,X=W+(right-W)*(q+1)/3
       boards([x,y,z],[X,y,z],[X,y,z+D],[x,y,z+D],0xe6cbae)
       boards([x,y-h,z],[x,y,z],[X,y,z],[X,y-h,z],0xc1aa86,.995,.41)
     }
     put((right+W)/2,y-.023,z,right-W,.049,.047,0x968271)
     for(let i=0;i<3;i++){
       const a=z+i*D/3,b=a+D/3,l=y-h+h*(i+1)/3
       boards([right,l,a],[E,l,a],[E,l,b],[right,l,b],0xe6dfd4,.333)
       panel([right,l-h/3,a],[E,l-h/3,a],h/3,0,stone)
       if(i<2)panel([right,l,a],[right,l,b],y-l,0,0x78593f)
     }
     for(const [x,l] of [[W,.051],[E,-.051]]){
       const low=path23(z)-.06
       panel([x,low,z],[x,low,z+D],y-low,2)
       if(j>0){
         const p=[x+l,y-.15,z],q=[x+l,y+.972,z]
         k.rod(...p,...q,.026,iron)
       }
     }
   }
   for(const x of [W+.051,E-.051])k.rod(x,Y+h+.94,S,x,Y+4*h+.94,S+3*D,.032,0xb3b2ae)
   const peak=Y+4*h,z=S+4*D
   put(M,peak-.052,z+.303,E-W,.102,.607,0x807165)
   put(M,(peak+path23(z))/2,z+.61,E-W,peak-path23(z),.166,iron)
   panel([W,peak,z+.56],[E,peak,z+.56],1.021,3)
   put(M,peak+1.024,z+.56,E-W,.072,.127,0x877464)
   for(const x of [W+.051,E-.051]){
     k.rod(x,peak+.949,S+3*D,x,peak+1.044,z+.58,.032,0xb3b2ae)
     panel([x,peak,z-D],[x,peak,z+.56],1.008,3,white,.329)
   }
   if(!near)return
   for(const [x,j] of [[123.62,0],[122.35,1],[124.91,2],[125.69,2],[122.61,3]]){
     seat(x,Y+(j+1)*h,S+j*D+.189,Math.PI,h)
   }
   const seed=k.rng(2358)
   for(let i=0;i<33;i++){
     const x=W+.24+seed()*(E-W-.54),z=749.69+seed()*1.98
     flower([x,path23(z),z],1.16,.82+seed()*.77,i%2?4:7,seed()*3)
   }
   for(const x of [121.84,124.31,126.63])tree([x,path23(750.84),750.84],3.75+seed()*1.5)
 }
 function architecture(){
   // Street infill under the four raised city masses. Recessed arcade and
   // freestanding posts leave an open, continuous train shed at bridge height.
   const infill=(x,X,z,Z,h)=>{
     put((x+X)/2,h/2,(z+Z)/2,X-x,h+.04,Z-z,0x785444)
     if(far)return
     let corners=[[x-.027,z-.027],[X+.027,z-.027],[X+.027,Z+.027],[x-.027,Z+.027]]
     for(let i=0;i<4;i++){
      let [a,b]=corners[i],[c,d]=corners[(i+1)%4],n=Math.ceil(Math.hypot(c-a,d-b)/13)
      for(let j=0;j<n;j++)panel([mix(a,c,j/n),0,mix(b,d,j/n)],[mix(a,c,(j+1)/n),0,mix(b,d,(j+1)/n)],h,8)
     }
   }
   if(!window.Landmarks?.chelseaMarket)infill(213.86,439.23,1219.99,1282.18,14.1)
   infill(212.82,286.08,1152.43,1201.04,14.9)
   infill(246.83,248.99,1394.33,1425.21,14.9)
   infill(240.31,246.78,1394.33,1404.41,14.9)
   infill(219.76,251.73,1492.2,1506.55,15.7)
   infill(282,286.4,1497.2,1509.1,15.7)
   infill(102.19,167.41,950.87,978.21,6.94)
   if(!far){
    infill(226.26,286.11,1146.45,1152.32,14.9)
    // The 2014 roof plates step back from the viaduct halfway through
    // this block. Follow their oblique footprint even at lower floors.
    let edge=[[203.63,1155.55],[204,1178.57],[212.58,1196.65],[212.84,1196.65],[212.84,1155.55]]
    for(let j=0;j<edge.length;j++){
      let [x,z]=edge[j],[X,Z]=edge[(j+1)%edge.length],D=Math.hypot(X-x,Z-z),n=Math.ceil(D/3.6)
      const point=(t,y)=>[mix(x,X,t),y,mix(z,Z,t)]
      for(let i=0;i<n;i++){
        for(let f=0;f<4;f++)panel(point(i/n,3.73*f),point((i+1)/n,3.73*f),3.73,9,0xb8bfc3)
        put(...point(i/n,7.45),.24,14.94,.29,metal)
      }
      if(D>1)for(let f of [4,7.45,11.19,14.87])beam(point(0,f),point(1,f),.23,.31,0x645749)
    }
    // Trapezoidal underside of the Standard, between the two solid piers.
    face([250,15.65,1486.15],[283.4,15.65,1495.1],[283.4,15.65,1509.33],[250,15.65,1500.51],0,0x6d6558)
    for(let x of [257,278])put(x,7.85,1497+(x-257)*.27,.8,15.7,6.4,0x807d75,-.26)
    for(let [x,X,z,Z,h] of [[195.95,214,1220.2,1282.2,14.1],[219.13,246.93,1395.28,1424.12,14.9]]){
      put((x+X)*.5,h-.116,(z+Z)*.5,X-x+.69,.26,Z-z+.59,0x6c6054)
      put(x,h-.37,(z+Z)*.5,.39,.7,Z-z+.72,metal)
      let n=Math.ceil((Z-z)/6)
      for(let j=0;j<=n;j++){
       let d=mix(z,Z,j/n),u=x
       put(u,h*.5,d,.64,h,.65,metal)
       put((x+X)*.5,h-.29,d,X-x+.6,.63,.54,metal)
       if(near){
        put(u,h-.91,d,.88,1.1,.83,0x6a6a63)
        put(u,1.4,d,.88,2.8,.89,0x715544)
        if(z>1300)put((x+X)*.5,h-.634,d,3.7,.071,.18,0xeed8a2)
       }
      }
    }
    if(!window.Landmarks?.chelseaMarket)for(let z of [1224.4,1268.71])
      panel([213.719,12.112,z-2.69],[213.719,12.112,z+2.69],1.188,13,white,1,.758,.993)
   }
 }
 // Lantern House. Each tower is wrapped by a continuous rounded brick
 // ribbon and paired floors of faceted glazing. The setback in the west
 // parcel is a re-entrant corner, not another outward-projecting lantern.
 function lanternHouse(outline,H,levels,base=0){
   const roof=0x696666,flash=0x62564b,pier=0xf8f6f2,ground=base?base+.123:4.83,cut=H-.46
   const rng=k.rng(195177+levels),plan=[]
   const sides=outline.map(([x,z],i)=>{
     const [X,Z]=outline[(i+1)%outline.length],D=Math.hypot(X-x,Z-z),a=(X-x)/D,b=(Z-z)/D
     return {x,z,X,Z,D,a,b}
   })
   sides.forEach((p,i)=>{
     const q=sides[(i+sides.length-1)%sides.length]
     p.rad=q.a*p.b-q.b*p.a>0?0:2.21
   })
   function curtain(R,count,curve,height){
     // R(u,rise,elevation) advances along a facade bay or around one
     // convex corner. Dimensions are in metres in the viaduct grid.
     const steps=near?5:curve?3:1
     const sections=near?[[0,.369],[.252,1],[.748,1],[1,.369]]:[[0,.24],[1,.24]]
     for(let i=0;i<steps;i++){
       const a=i/steps,b=(i+1)/steps
       const wall=R(a,0,base),next=R(b,0,base)
       panel(wall,next,H-base,8,pier)
       if(!i||curve)plan.push([wall[0],wall[2]])
       if(far||base)continue
       const frame=curve?0:count*.062
       const project=(u,boost,y)=>R(u,boost,y,frame)
       const plate=[project(a,.073,.182),project(b,.073,.182),project(b,.073,ground-.213),project(a,.073,ground-.213)]
       face(...plate,9,0x727c7c,1,0,1,0,[a,1,b,1,b,0,a,0])
     }
     if(far)return
     const span=(height-ground)/levels
     for(let f=0;f<levels;f++){
       const low=ground+span*f,base=low+.279,top=low+span-.279
       const shade=rng()<.197?0xd9c9ba:rng()<.28?0x977d6b:rng()<.546?0x9bafb8:0x6f878e
       const rows=sections.map(([v,amp])=>{
         let points=[]
         const y=mix(base,top,v)
         for(let i=0;i<=steps;i++){
           const u=i/steps
           const arch=curve?.273:.91*Math.sin(Math.PI*u)
           const out=.056+arch*amp
           points.push(R(u,out,y,curve?0:count*.067))
         }
         return points
       })
       for(let i=0;i<steps;i++){
         const a=i/steps,b=(i+1)/steps
         for(let j=1;j<rows.length;j++){
           const upper=rows[j],lower=rows[j-1]
           const v=1-sections[j-1][0],V=1-sections[j][0]
           face(lower[i],lower[i+1],upper[i+1],upper[i],9,shade,1,0,1,0,[a,v,b,v,b,V,a,V])
         }
         if(near){
           const lo=rows[0],hi=rows.at(-1),margin=curve?0:count*.067
           face(lo[i],lo[i+1],R(b,0,base-.032,margin),R(a,0,base-.032,margin),0,0x584c40)
           face(hi[i],hi[i+1],R(b,0,top+.034,margin),R(a,0,top+.034,margin),0,0x776958)
         }
       }
     }
   }
   for(let i=0;i<sides.length;i++){
     const q=sides[i],next=sides[(i+1)%sides.length]
     const {a,b,x,z,D,rad}=q
     const remaining=D-rad-next.rad
     const count=Math.max(1,Math.round(remaining/(near?4.646:7.45))),bay=remaining/count
     for(let j=0;j<count;j++){
       const offset=rad+j*bay
       const R=(u,v,y,m=0)=>{
         const d=offset+m+(bay-2*m)*u
         return [x+a*d-b*v,y,z+b*d+a*v]
       }
       curtain(R,bay,false,cut)
       if(near&&!base){
         const [u,,v]=R(0,.036,0)
         put(u,2.326,v,.142,4.651,.155,flash)
         // A shallow continuous sill casts an actual shadow on the ground.
         beam(R(0,.082,4.577),R(1,.082,4.577),.23,.093,0x685c52)
       }
     }
     if(next.rad){
       const d=next.rad,cx=next.x-a*d+b*d,cz=next.z-b*d-a*d
       const R=(u,v,y)=>{
         const th=Math.PI*.5*u,A=Math.cos(th),B=Math.sin(th)
         return [cx-(b*A+next.b*B)*(d+v),y,cz+(a*A+next.a*B)*(d+v)]
       }
       curtain(R,d,true,cut)
     }
   }
   const boundary=plan.map(([x,z])=>new T.Vector2(x,z))
   const indices=T.ShapeUtils.triangulateShape(boundary,[])
   if(indices.length){
     const g=new T.BufferGeometry()
     const pos=[]
     for(const {x,y} of boundary)pos.push(x,H,y)
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setIndex(indices.flatMap(([a,b,c])=>[a,c,b]))
     g.computeVertexNormals();k.add(g,roof);g.dispose()
   }
   for(let i=0;i<plan.length;i++){
     const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length]
     if(near)beam([x,H+.022,z],[X,H+.022,Z],.213,.106,flash)
   }
   if(far||H<30)return
   const east=!base
   const x=east?155.74:103,z=east?1023:1040.82
   put(x,H+1.681,z,east?10.24:18.54,3.427,17.2,0x7d756d)
   put(x,H+3.427,z,east?10.58:18.84,.173,17.45,0x514f4b)
   if(near)for(let j=0;j<4;j++){
     const u=x+(j%2-.5)*2.45,v=z+(j<2?-1:1)*3.13
     put(u,H+3.944,v,2.074,.921,4.752,0xa7a59d)
     for(const d of [-1,1])k.rod(u,H+4.384,v+d,u,H+4.471,v+d,.69,0x474948,12)
   }
 }
 // W 18th lobby between the two residential wings. The free-standing
 // glass wall curls away from the pavement between the existing piers.
 // Behind the desk a second set of doors opens to a planted court.
 function glassPavilion(){
   if(far)return
   const brass=0x9d7556,plate=0x6b4e3b,linen=0xd4c8b2,frame=0x483b31,cap=0xa29480
   const Y=.114,mid=[133.621,5.068,1033.28],N=1021.64
   const light=k.shared.hlStripLight??=new T.MeshBasicMaterial({color:0xffe4ae})
   const bend=([x,z])=>{
     const m=Math.min(1,Math.abs(x-mid[0])/10.12)
     const lift=Math.pow(m,3)*1.946
     return [x,4.451+lift,z]
   }
   const array=[...glassFront,[144.45,N],[141.29,N],[138.41,N],[135.37,N],[131.93,N],[128.66,N],[125.94,N],[123.25,N]]
   for(let i=0;i<array.length;i++){
     const [x,z]=array[i],[X,Z]=array[(i+1)%array.length]
     const a=bend([x,z]),b=bend([X,Z])
     const n=[x,a[1]-.222,z],m=[X,b[1]-.222,Z]
     face(a,b,mid,mid,0,0x786352)
     beam(a,b,.247,.322,brass)
     const wall=Math.abs(X-x)>.01
     if(!near||!wall)continue
     const span=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x)
     const open=Math.min(x,X)>131.9&&Math.max(x,X)<135.42
     put(x,(a[1]+Y)/2,z,.067,a[1]-Y,.072,frame)
     // Each rib supports the folded metal soffit, with bronze flashing
     // above the glass and a narrow slot of light along the east reveal.
     beam(n,m,.158,.08,plate)
     beam(n,[mid[0],4.918,mid[2]],.071,.062,0x98785e)
     const y=open?3.13:Y,h=Math.min(n[1],m[1])-y+.014
     clearPane((x+X)*.5,y+h/2,(z+Z)*.5,span,h,angle)
     if(Math.abs(a[1]-b[1])>.166){
       const apex=n[1]>m[1]?[x,m[1],z]:[X,n[1],Z]
       face(n,m,apex,apex,0,0xb29570)
     }
     beam([x,y+.062,z],[X,y+.062,Z],.075,.119,brass)
     beam([x,3.056,z],[X,3.056,Z],.073,.061,cap)
     if(!open)continue
     for(const side of [131.94,135.348]){
       const sign=side<133?-1:1
       const l=z+(z>N+1?-.52:.52)
       put(side,1.617,z,.156,3.018,.178,brass)
       put(side,1.541,l+(z>N+1?-.489:.489),.078,2.889,.071,plate)
       clearPane(side-sign*.061,1.578,l,.881,2.796,Math.PI/2)
       k.rod(side-sign*.188,1.139,l,side-sign*.188,1.786,l,.021,brass)
     }
     put(133.659,3.116,z,3.637,.154,.421,brass)
     put(133.66,3.054,z+.228,3.45,.032,.04,light)
   }
   put(133.854,.023,1024.615,21.19,.157,54.23,0xc2b8a6)
   if(!near)return
   face([123.259,Y,997.5],[123.259,Y,1051.73],[144.449,Y,1051.73],[144.449,Y,997.5],1)
   // Pale limestone flagstones run from the portico into the atrium.
   for(let x=123.32;x<144.39;x+=1.366){
     face([x,Y+.006,997.61],[x,Y+.006,1051.66],[x+.009,Y+.006,1051.66],[x+.009,Y+.006,997.61],0,0x9d9383)
   }
   for(let z=997.61;z<1051.71;z+=2.12){
     face([123.33,Y+.007,z],[144.39,Y+.007,z],[144.39,Y+.007,z+.011],[123.33,Y+.007,z+.011],0,0x8b8273)
   }
   for(let x of [125.175,142.51]){
     put(x,2.334,1032.897,.09,4.618,17.722,0xac9681)
     for(let n=0;n<11;n++){
       const z=1024.421+1.606*n
       put(x+Math.sign(133-x)*.051,2.261,z,.061,4.455,.027,0x49382e)
       put(x+Math.sign(133-x)*.071,4.389,z+.739,.082,.028,1.49,light)
       put(x+Math.sign(133-x)*.072,.304,z+.749,.069,.164,1.606,plate)
     }
     for(let t of [1028.41,1034.17,1039.13]){
       const n=Math.sign(133-x)
       put(x+n*.105,2.368,t,.168,1.423,.112,brass)
       put(x+n*.207,2.368,t,.064,1.256,.063,light)
     }
   }
   // Bronze reception with backlit glass fins and a stone writing surface.
   put(138.482,.673,1033.56,1.156,1.095,5.325,frame)
   put(138.394,1.229,1033.56,1.63,.11,5.506,linen)
   put(137.843,.695,1033.56,.19,.891,5.273,0xa29e89)
   put(137.728,1.141,1033.56,.103,.033,5.394,light)
   for(let i=0;i<56;i++)put(137.719,.696,1030.938+i*.0952,.058,.879,.025,i%5?0xc9b58f:brass)
   for(let z of [1032.48,1035.12]){
     put(138.6,1.507,z,.066,.323,.447,0x343434,0,0,.12)
     put(138.668,1.348,z,.131,.135,.091,frame)
     k.rod(138.172,2.857,z,138.172,4.917,z,.019,brass)
     k.rod(138.172,2.79,z,138.172,3.059,z,.213,light,12)
   }
   seat(139.779,Y,1032.48,-Math.PI/2,0,0,false,'desk')
   const sign=k.shared.lanternType??=new T.MeshStandardMaterial({map:k.tex(512,84,g=>{
     const bg=g.createLinearGradient(0,0,512,0)
     bg.addColorStop(0,'#5e4332');bg.addColorStop(.45,'#946a46');bg.addColorStop(1,'#72543f')
     g.fillStyle=bg;g.fillRect(0,0,512,84);g.textAlign='center';g.fillStyle='#e3d7bf'
     g.font='33px Georgia';g.fillText('L A N T E R N   H O U S E',256,55,462)
   }),roughness:.492,metalness:.18})
   put(133.656,3.509,1049.046,3.42,.548,.123,plate)
   k.plane(133.656,3.509,1049.118,3.38,.532,sign)
   // Low upholstered seating, wool carpet and occasional tables.
   put(129.001,.139,1033.254,6.95,.034,8.444,0x837b70)
   for(const z of [1030.688,1035.773]){
     put(128.391,.344,z,1.079,.307,3.992,plate)
     put(128.047,.691,z,.239,.737,3.996,0x9b826d)
     for(let q=-1;q<=1;q++){
       put(128.511,.523,z+q*1.298,.853,.151,1.272,0xd8c5ad)
       put(128.172,.833,z+q*1.298,.213,.481,1.26,0xbfad9a,0,0,.124)
     }
     k.rod(130.261,.153,z,130.261,.548,z,.17,plate,10)
     k.rod(130.261,.55,z,130.261,.599,z,.63,linen,18)
     put(130.118,.628,z,.388,.044,.289,0x635848,.187)
   }
   seat(128.702,.595,1030.629,Math.PI/2,.437)
   // Ornamental garden and planters. Retain a central through route
   // under the tracks, clear of the four original steel support legs.
   const seed=k.rng(11982)
   for(let s of [-1,1]){
     const x=s<0?125.757:141.988
     put(x,.296,1009.22,4.93,.388,23.354,0x726e64)
     put(x,.512,1009.22,4.749,.068,23.178,0x3a3326)
     for(let j=0;j<114;j++){
       const u=x+(seed()-.5)*4.086,z=998.14+j*.193
       flower([u,.512,z],1.26+.43*seed(),.894+.673*seed(),j%7?7:6,seed()*3.141)
     }
     for(let j=0;j<5;j++)tree([x+1.375*(seed()-.5),.52,999.271+4.775*j],3.383+2.41*seed())
     const box=s<0?126.567:141.082
     put(box,.182,1049.407,4.425,.221,3.1,0x6b675d)
     put(box,.329,1049.407,4.238,.11,2.892,0x44382b)
     for(let j=0;j<26;j++)flower([box+3.765*(seed()-.5),.345,1049.78+(seed()-.5)*2.11],1.02,.65+.342*seed(),j%6?7:4,seed()*3)
     tree([box,.341,1049.91],4.26)
   }
 }
 function lanternWest(){
   lanternHouse([[111.72,996.48],[111.72,1024.85],[69.1,1024.85],[69.1,1052.18],
     [123.25,1052.18],[123.25,996.48]],26.33,3)
 }
 function lanternTower(){
   lanternHouse([[79.08,1034.14],[79.08,1051.26],[119.62,1051.26],[119.62,1025.44],
     [97.13,1025.44],[97.13,1034.14]],76.2,7,26.33)
 }
 function lanternEast(){
   lanternHouse([[144.45,996.37],[144.45,1052.18],[164.33,1052.18],[164.33,996.37]],38.8,5)
 }
 k.group(b.x,0,b.z,b.ry,()=>k.group(0,0,-720,0,()=>{
   // Yield along the original 255 m boundaries. The same material pages
   // carry across yields, so the culling spans and draw count stay fixed.
   for(const list of chunks)k.phases(function viaductSpan(){viaduct(list)})
   k.phases(supports,()=>access.forEach(stairSet),overlooks,flush,marketShed,marketPorch,foldingTables,marketCarts,flush,
     sunDeck,flush,lawn23,flush,architecture,flush,lanternWest,lanternTower,lanternEast,flush,glassPavilion,flush)
   if(near)k.phases(function summerBeds(){foreground(k,patches)})
 }))
}
window.Landmarks ||= {}
window.Landmarks.highline={label:'High Line',bins,ignoreBins:bins,lon:-74.00629146178511,lat:40.748132285679304,north:29,w:740,depth:1920,h:10,build,walk,block,rainDeck,phased:true,phaseMid:true,phaseFar:true}
})()
