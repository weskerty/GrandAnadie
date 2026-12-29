'use strict'
// The front wing sits at a right angle to the house. The east door
// alcove, stairs, bar and cabaret lie within the same surveyed footprint.
;(()=>{
const A=window.ApolloHouse
if(!A)return
const {PI,min,max,abs,hypot,sin,cos,atan2,round}=Math,D=[-1,1],tau=PI*2
const {levels,front,mez,sound,bal,ceilingLight,chandelier}=A
const {PLASTER,WOOL,METAL,LIGHT,WOOD,DRAPE,FELT,FRET,DAMASK,TILE,MURAL,PLANK,DIFFUSER}=A.M
const oak=0x754333,brass=0xc8974d,bronze=0x996936,chalk=0xffeed8,ivory=0xe5d1b7,dusk=0xb2987c,red=0x98242b,
      gold=0xe6b86a,mauve=0x701632,iron=0x212129,stone=0x403838,ink=0x17151b,teal=0x446563
const sat=n=>max(0,min(1,n)),curb=.041,cx=-9.602
const stair={x:-12.256,half:1.048,z:14.531,end:2.619,n:42}
const grade=z=>curb+(front-curb)*sat((17.091-z)/13.437)
const stairY=z=>grade(stair.z)+(mez-grade(stair.z))*sat((stair.z-z)/(stair.z-stair.end))
const band=(x,z)=>abs(x-stair.x)<=stair.half+.169&&z>=stair.end&&z<=stair.z
const tables=[]
for(let x of [-8.456])for(let z of [7.833,10.727,13.933])tables.push([x,z])
const bistro=[-4.384,-1.683,1.683,4.384]
const raked=(x,z)=>z>=12.258&&z<18.892&&abs(x-cx)<1.252
const ledge=z=>sound+.808*sat((18.267-z)/4.273)*sat((z-12.258)/1.284)
function level(x,z,y){
 if(y<3.973)return 0
 if(z>9.443)return 2
 if(y<(mez+sound)*.5)return 1
 if(y<(sound+bal)*.5)return 2
 return 3
}
function walk(x,z,y){
 if(z>27.55)return x< -10&&x> -16.59?.026:null
 if(band(x,z)&&y<(mez+sound)*.5)return stairY(z)
 const i=level(x,z,y)
 if(i===2&&raked(x,z))return ledge(z)
 if(i===2&&z>22.337)return sound+.48
 if(!i)return grade(z)
 return levels[i]
}
function block(x,z,y){
 const i=level(x,z,y)
 if(x<= -16.465||x>= -2.653)return true
 if(abs(abs(x-stair.x)-stair.half)<.316&&abs(z-stair.end)<.321&&y<8.482)return true
 if(z>24.243&&y<4.4){
   if(x> -10.011)return true
   const d=abs(x+13.204)
   if(z>28.073)return d>2.251
   return d>.887&&z<27.617
 }
 if(z<-3.92&&(x< -16.093||x> -13.59))return true
 if(i===2&&z<-.972)return true
 if(x> -4.474&&z>1.152&&z<5.033)return true
 if(y<(mez+sound)*.5&&z>stair.end-.094&&z<stair.z+.089){
   if(band(x,z))return abs(x-stair.x)>stair.half-.297
   if(abs(abs(x-stair.x)-stair.half)<.267)return true
   if(i===1&&z>8.326&&!band(x,z))return true
 }
 if(i===2&&z>11.624){
   if(abs(x-cx)>5.661||z>22.217)return true
   if(z<12.716&&abs(x-cx)>.974)return true
   if(z<18.602&&abs(x-cx)>.912&&abs(x-cx)<4.906)return true
   if(z>19.848&&z<21.521)for(let p of bistro)if(abs(x-cx-p)<1.012)return true
   return false
 }
 if(y>4){
   if(abs(x+6.04)<.56&&abs(z-6.417)<.621)return true
   if(i===3&&z>7.152||i===1&&z>8.283)return true
   if(i===2&&z>6.61&&abs(x-cx)>1.236)return true
   return false
 }
 if(z>21.432&&x> -11.599)return true
 if(z>.791&&z<17.263&&x< -15.871||z>17.271&&z<25.329&&x< -16.071)return true
 if(x> -9.467&&z>20.364)return true
 if(abs(x+9.728)<.331&&(abs(z-17.469)<.263||abs(z-21.091)<.28))return true
 if(z>17.27&&z<21.417&&x< -15.318)return true
 if(x<-10.947&&x>-13.599&&z>stair.end&&z<stair.z)return abs(x-stair.x)>stair.half-.137
 if(z>6.292&&z<17.665&&x> -5.619)return true
 if(z>20.757&&x>-9.67||z>20.916&&x>-10.249)return true
 if(z>18.654&&z<20.873&&abs(x+9.642)<.097)return false
 for(let [a,b] of tables)if(abs(x-a)<1.103&&abs(z-b)<.67)return true
 return false
}
function stairs(g){
 const {group,X,R,face}=g
 const {x,half,z,end,n}=stair,d=(z-end)/n,y=grade(z),r=(mez-y)/n
 const drift=atan2(mez-y,z-end)
 // Tread centers and walking heights use one pitch. The long sidewalls
 // separate the lower ramp and the stair right up to the upper landing.
 for(let j=0;j<n;j++){
   const h=y+r*(j+.5),v=z-d*(j+.5)
   X(x,h-.194,v,half*2,.388,d+.002,0x433732,TILE)
   X(x,h+.006,v+.114,half*2,.023,.037,gold,METAL)
   if(j%4===0)for(let t of D)X(x+t*(half-.064),h+.189,v,.019,.136,.147,0xfcd794,LIGHT,2.28)
 }
 for(let t of D){
   const u=x+t*half
   X(u,3.883,(end+z)*.5,.219,8.059,z-end+.044,ivory,PLASTER)
   X(u,8.581,(end+z)*.5,.277,1.589,z-end+.096,ivory,FRET)
   X(u,.437,(end+z)*.5,.298,.89,z-end+.128,dusk)
   X(u,7.992,(end+z)*.5,.342,.109,z-end+.126,dusk)
   X(u,4.231,z,.377,8.513,.437,chalk)
   X(u,4.231,end,.376,8.531,.391,chalk)
   for(let i=0;i<=8;i++){
     const v=z-.219-i*(z-end-.454)/8
     R(u-t*.126,stairY(v)+.884,v,u-t*.226,stairY(v)+.884,v,.026,brass)
   }
   R(u-t*.215,y+.897,z-.038,u-t*.215,mez+.868,end+.014,.041,brass,METAL,9)
   for(let j=0;j<37;j++)X(u,4.037,end+.286+j*.313,.238,7.935,.084,0xb39b80)
 }
 X(x,9.489,(end+z)*.5,2*half+.346,.312,z-end+.313,chalk)
 X(x,8.914,z,2*half+.328,.923,.341,chalk)
 X(x,7.196,z,2*half+.319,2.791,.24,ivory)
 X(x,5.711,z,2*half+.397,.236,.439,dusk)
 X(x,5.337,z,2*half+.333,.566,.262,ivory)
 const depth=hypot(mez-y,z-end)
 X(x,(y+mez)*.5-.391,(z+end)*.5,2*half+.04,.107,depth,0x65503d,PLASTER,1,0,drift)
 g.print('MEZZANINE',x,5.412,z+.159,1.576,.216,'#78532e')
}

function fixture(g,x,h,z){
 const {X,R}=g
 X(x,h,z,1.451,.17,1.421,brass,METAL)
 X(x,h-.139,z,1.266,.178,1.247,0xffedd4,LIGHT,2.513)
 X(x,h-.26,z,1.18,.118,1.151,bronze,METAL)
 X(x,h-.335,z,1.082,.063,1.049,0xffe9be,LIGHT,3.152)
 for(let t of D){
   R(x+t*.637,h-.296,z-.578,x+t*.637,h-.296,z+.578,.019,brass)
   R(x-.604,h-.276,z+t*.645,x+.604,h-.276,z+t*.645,.021,brass)
 }
}
function access(g){
 const {group,X,R,print}=g
 for(let [j,h] of levels.entries()){
   const H=levels[j+1]??14.714,N=H-h
   if(j){
     const b=j===1?8.276:j===2?9.452:7.404
     X(-9.561,h-.119,-1.233,14.041,.238,6.982,stone,TILE)
     if(j!==1)X(-9.561,h-.124,(2.258+b)*.5,14.041,.248,b-2.258,stone,TILE)
     else for(let [a,u] of [[-16.567,-13.344],[-11.179,-2.543]]){
       X((a+u)*.5,h-.119,(2.258+b)*.5,u-a,.238,b-2.258,stone,TILE)
     }
     if(j===2)X(-9.593,h+N*.48,-1.109,14.049,N+.107,.193,ivory)
     if(j!==2)X(-9.539,h+N*.494,b,14.048,N+.107,.173,ivory)
     if(j!==2)X(-7.73,h+N*.5,-4.386,10.519,N,.231,ivory)
     if(j===2){
       X(cx,h-.176,10.812,2.558,.352,2.946,stone,TILE)
       X(cx,h+2.413,10.204,2.502,.113,3.933,ink)
       for(let s of D)X(cx+s*1.317,h+1.22,9.552,.152,2.439,5.712,mauve,DAMASK)
     }
     if(j===1)X(-12.2615,h-.198,2.468,2.165,.396,.42,stone,TILE)
     for(let x of [-14.722,-9.661,-5.643]){
       for(let z of [1.22,5.57])ceilingLight(g,x,H-.449,z,1.024)
     }
     if(j!==2){
       print('TO THEATER',-8.958,h+1.66,-4.259,2.391,.34,'#b88756',0,'#211820')
       print(j===1?'MEZZANINE':'BALCONY',-14.841,h+2.122,-4.086,1.483,.21,'#ffdca3',0,'#382524')
     }else print('SOUNDSTAGE',cx,h+2.144,7.193,1.853,.205,'#ffe2a1',PI,'#3a1722')
   }
   // Lift bank on the east wall. The call position faces its doors.
   group(-4.164,h,3.072,-PI/2,()=>{
     X(0,N*.5,-.727,3.628,N,1.506,ivory)
     X(0,1.058,.082,1.962,2.074,.134,bronze,METAL)
     for(let s of D){
       X(s*.423,1.007,.144,.823,2.007,.119,0xe7bd8e,METAL,.831)
       X(s*.864,1.009,.193,.078,2.053,.153,gold,METAL)
     }
     X(0,2.074,.187,1.827,.089,.128,gold,METAL)
     X(1.218,1.066,.106,.218,.411,.091,bronze,METAL)
     for(let i of D)R(1.211,1.062+i*.083,.134,1.211,1.062+i*.083,.206,.041,0xffdb85,LIGHT,8,1.956)
     print(String(j+1),0,2.164,.18,.116,.146,'#ffe6af',0,'#221c1e','bold 61px Arial')
     print(['ORCHESTRA','MEZZANINE','SOUNDSTAGE','BALCONY'][j],-1.258,1.62,.089,.613,.103,'#f7d391',0,'#262028')
   })
 }
 // Close floor edges to the street and protect the north cross-passage.
 for(let s of D)X(-9.562+s*6.974,7.05,6.402,.192,14.655,22.08,ivory)
 X(-7.766,2.886,-4.476,10.941,6.212,.378,ivory)
}
function foyer(g){
 const {X,R,group,face,print}=g
 const first=3.654
 for(let [z,v] of [[-4.712,3.654],[3.655,17.091]]){
   face([-16.516,grade(z),z],[-2.496,grade(z),z],[-2.496,grade(v),v],[-16.516,grade(v),v],stone,TILE)
 }
 X(-6.08,-.087,19.29,6.946,.258,4.483,stone,TILE)
 X(-9.732,-.027,19.224,.441,.153,4.138,brass,METAL)
 X(-6.08,2.146,21.493,6.941,4.851,.295,ivory)
 X(-9.561,6.23,-1.39,14.099,1.983,6.876,ivory)
 for(let [a,b] of [[-16.612,-13.38],[-11.161,-2.478]]){
   X((a+b)*.5,5.97,9.221,b-a,2.571,14.818,ivory)
   X((a+b)*.5,4.22,16.803,b-a,.801,.612,ivory)
 }
 // East curtain opening into the club bar. West is the through lobby.
 X(-9.734,4.158,19.191,.343,1.543,4.687,chalk)
 for(let z of [17.469,21.091]){
   X(-9.728,1.847,z,.322,3.749,.379,dusk)
   for(let i=0;i<4;i++)R(-9.747+.079*sin(i*1.66),.069,z+.065*(i-2),-9.747+.064*cos(i),3.66,z+.058*(i-2),.103,red,DRAPE,8)
 }
 for(let j=0;j<13;j++){
   const z=17.731+j*.263
   R(-9.841,3.482-.316*sin(j*PI/12),z,-9.841,3.408-.316*sin((j+1)*PI/12),z+.274,.14,mauve,DRAPE,8)
 }
 for(let [x,z,w] of [[-14.972,9.441,2.91]]){
   X(x,4.602,z,w,.172,14.466,chalk)
   for(let s of D){
     X(x+s*w*.46,4.433,z,.22,.183,14.442,dusk)
     X(x+s*w*.39,4.427,z,.052,.067,14.484,0xffdead,LIGHT,1.796)
   }
   for(let q of [3.814,7.014,10.223,13.418,16.666])fixture(g,x,4.393,q)
 }
 for(let x of [-14.797,-10.174,-6.536])fixture(g,x,4.884,.031)
 X(-13.312,4.663,16.942,6.686,1.822,.424,ivory)
 X(-13.169,3.642,16.967,6.707,.309,.611,bronze,METAL)
 X(-13.148,3.431,16.947,6.692,.133,.677,chalk)
 for(let s of D)X(-13.219+s*3.192,1.853,16.996,.364,3.804,.571,ivory)
 X(-13.306,3.189,17.221,2.652,.263,.13,0x321a20,WOOD)
 print('TO THEATER',-13.32,3.201,17.314,2.264,.192,'#fff0c7')
 for(let j=0;j<7;j++){
   const z=1.937+j*2.299,h=grade(z)
   group(-16.384,h,z,PI/2,()=>{
     X(0,1.917,.061,1.834,2.562,.141,bronze,METAL)
     X(0,1.914,.127,1.657,2.405,.049,ink)
     X(0,1.907,.164,1.556,2.253,.031,[mauve,red,teal,stone][j%4],FRET)
     for(let i of D)X(i*.796,1.905,.209,.042,2.247,.032,gold,METAL)
     X(0,3.166,.186,1.831,.063,.172,0xffdfa1,LIGHT,1.927)
     print(['JAZZ','SOUL','BLUES','GOSPEL','SWING','COMEDY','APOLLO'][j],0,2.525,.199,1.293,.377)
     for(let t=0;t<6;t++)R(0,1.621,.205+t*.026,0,1.621,.231+t*.026,.509-.072*t,t%2?bronze:ink,METAL,22)
     print(String(1934+j*12),0,.982,.219,.811,.199,'#fcd8a6')
   })
 }
 for(let x of [-15.965,-13.309,-10.972,-7.921,-5.977])X(x,4.602,2.194,.579,.351,.792,dusk)
}

function cafe(g){
 const {X,R,L,group,lathe,print}=g
 X(-3.979,2.498,12.001,2.178,3.561,10.527,ink,WOOD)
 for(let j=0;j<3;j++){
   const z=8.34+j*3.62,h=grade(z)
   X(-4.984,h+.614,z,.752,1.214,3.569,red,DIFFUSER)
   X(-5.008,h+1.263,z,.975,.127,3.615,iron,METAL)
   X(-5.389,h+1.132,z,.055,.051,3.613,0xff8544,LIGHT,2.98)
   for(let i=0;i<3;i++){
     const y=h+1.622+.543*i
     X(-5.163,y,z,.428,.044,3.451,bronze,METAL)
     X(-5.106,y+.087,z,.083,.063,3.374,0xffb465,LIGHT,2.87)
     for(let k=0;k<10;k++){
       const v=z-1.476+.337*k,t=.11+abs(sin(i*11+k*4.229+j*.873))*.171
       const bottle=[teal,bronze,mauve,ivory][(k*3+j+i)%4]
       R(-5.233,y+.024,v,-5.233,y+t,v,.055,bottle,METAL)
       R(-5.233,y+t,v,-5.233,y+t+.076,v,.026,gold,METAL,5)
     }
   }
 }
 group(-5.366,0,12.472,-PI/2,()=>{
   X(0,3.974,0,9.582,.776,.486,ink,WOOD)
   print('Magic Bar',0,3.97,.252,4.394,.464,'#ff9c65',0,'','italic bold 74px Georgia')
 })
 for(let [x,z] of tables){
   const y=grade(z)
   R(x,y,z,x,y+.828,z,.059,bronze,METAL)
   R(x,y+.058,z,x,y+.119,z,.334,brass,METAL,14)
   R(x,y+.784,z,x,y+.873,z,.473,ivory,PLASTER,16)
   R(x,y+.838,z,x,y+.954,z,.163,mauve,DRAPE,11)
   L(x,y+1.047,z,.13,.116,.134,0xffe4b7,LIGHT,2.346)
   for(let s of D){
     const u=x+s*.812
     R(u,y-.073,z,u,y+.444,z,.056,ink,METAL)
     R(u,y-.073,z,u,y+.041,z,.208,iron,METAL,12)
     R(u,y+.439,z,u,y+.543,z,.226,mauve,DRAPE,13)
     X(u+s*.207,y+.662,z,.06,.478,.403,red,DRAPE)
   }
 }
 fixture(g,-8.455,4.119,19.389)
}
// The Soundstage is an intimate room on the third floor. The portal
// overlooks stepped seating. Two stepped side aisles lead to the tables.
function room(g){
 const {X,R,group,print,face}=g
 X(cx,sound-.129,18.516,12.431,.258,12.597,0x352e34,WOOL)
 X(cx,14.578,18.53,12.648,.294,13.162,ink,METAL)
 X(cx,12.206,24.873,12.727,4.88,.281,ink,FELT)
 for(let s of D){
   X(cx+s*3.701,12.17,12.248,5.089,4.711,.198,0x716156,PLASTER)
   X(cx+s*6.118,12.19,18.544,.216,4.748,12.642,ivory)
   X(cx+s*6.003,10.684,18.527,.246,1.658,12.617,iron,DIFFUSER)
   for(let j=0;j<6;j++){
     const z=13.481+j*1.941
     X(cx+s*5.968,12.907,z,.159,2.943,1.276,0xe1b47f,DIFFUSER)
     X(cx+s*5.847,12.866,z-.614,.092,2.827,.062,brass,METAL)
     for(let i=0;i<7;i++){
       const y=11.612+.407*i
       R(cx+s*5.832,y,z-.546,cx+s*5.832,y+.397,z+.546,.018,bronze,METAL,5)
     }
   }
   for(let i=0;i<3;i++)X(cx+s*1.619,10.922,12.071-i*.111,.148,2.042,.141,mauve,DRAPE)
 }
 for(let j=0;j<6;j++){
   const z=13.369+j*2.076
   X(cx,14.334,z,12.073,.131,.097,iron,METAL)
   for(let u=-2;u<=2;u++)ceilingLight(g,cx+u*2.417,14.131,z,.654)
 }
 X(cx,sound+.236,23.587,11.614,.474,2.487,0x38222d,PLANK)
 X(cx,sound+.379,22.328,11.474,.041,.057,gold,METAL)
 for(let j=-33;j<=33;j++){
   const x=cx+j*.157,z=24.399+sin(j*1.042)*.041
   R(x,10.236,z,x,14.114,z,.109,0x481d39,DRAPE,6)
 }
 X(cx,12.406,24.004,7.064,1.412,.108,ink)
 print('SOUNDSTAGE',cx,12.403,23.934,6.367,.657,'#ffeaca',PI,'#141019')
 R(cx,10.384,23.012,cx,11.752,23.012,.019,brass,METAL)
 R(cx,11.738,23.019,cx,11.787,23.228,.038,iron,METAL)
 R(cx,10.325,23.012,cx,10.384,23.012,.183,ink,METAL,14)
 for(let s of D){
   X(cx+3.1*s,10.799,23.301,.432,.931,.446,ink,METAL)
   for(let j=0;j<2;j++)R(cx+s*3.101,10.582+j*.391,23.079,cx+s*3.101,10.582+j*.391,23.028,.156,iron,METAL,13)
 }
 for(let i=0;i<5;i++){
   const z=12.3864+i*.2568
   X(cx,ledge(z)-.226,z,2.592,.452,.259,0x493a42,FELT)
   X(cx,ledge(z)+.012,z-.114,2.604,.018,.021,brass,METAL)
 }
 for(let i=0;i<6;i++){
   const z=18.267-i*.856,h=ledge(z)
   X(cx,h-.652,z,9.468,1.304,.857,0x4a3f43,FELT)
   X(cx,h+.004,z+.408,9.457,.02,.043,brass,METAL)
   for(let s of D)X(cx+4.047*s,h+.023,z+.419,.153,.033,.041,0xffb241,LIGHT,1.87)
 }
 for(let p of bistro){
   const x=cx+p
   R(x,sound,20.732,x,sound+.744,20.732,.06,ink,METAL)
   R(x,sound+.749,20.732,x,sound+.819,20.732,.454,ivory,PLASTER,14)
   R(x,sound+.825,20.732,x,sound+.919,20.732,.088,mauve,DRAPE)
   R(x,sound+.914,20.732,x,sound+1.005,20.732,.058,0xffe3b1,LIGHT,9,2.639)
 }
}
function soundSeats(g){
 g.group(cx,0,18.512,0,()=>{
   const q=[]
   for(let s of D)for(let i=0;i<6;i++)for(let j=0;j<7;j++){
     const z=18.267-i*.856
     q.push([s*(1.151+j*.544),ledge(z)+.006,z-18.512,-s*.094])
   }
   for(let x of bistro)for(let s of D)q.push([x+s*.627,sound+.007,1.981,-s*.253])
   A.bank(g,q,'Soundstage',432,.345,3)
 })
}
function acoustics(g){
 const {X,R,group,print}=g
 // Woven acoustic screens and a dark fly grid line the smaller room.
 for(let t of D){
   X(cx+t*3.569,13.971,12.354,4.54,.582,.133,iron,METAL)
   X(cx+t*3.569,13.967,12.448,4.377,.386,.083,0x778185,WOOD)
   for(let j=0;j<3;j++){
     const d=t*(1.914+j*1.566)
     X(cx+d,12.479,12.391,1.363,1.775,.093,ivory,PLASTER)
     X(cx+d,12.477,12.458,1.286,1.69,.074,0xdeb077,DIFFUSER)
     for(let s of D)R(cx+d+s*.537,11.724,12.497,cx+d-s*.518,13.159,12.511,.021,ink,METAL,5)
   }
   for(let j=0;j<6;j++){
     const x=cx+t*4.728,z=18.267-j*.856,h=ledge(z)
     X(x+t*.049,h+.289,z,.078,.581,.854,iron,METAL)
     R(x,h-.067,z,x,h+.889,z,.023,bronze,METAL)
     if(j)R(x,h+.883,z,x,h+.883-.1616,z+.856,.033,brass)
     X(cx+t*5.824,10.484,z,.154,.055,.208,0xf6b461,LIGHT,2.253)
   }
   X(cx+t*1.131,12.002,12.375,.176,3.489,.289,bronze,METAL)
   X(cx+t*1.115,12.223,12.542,.089,2.888,.074,0xf3af57,LIGHT,1.442)
   X(cx+t*2.711,14.198,18.451,.102,.138,12.118,iron,METAL)
   for(let j=0;j<7;j++){
     const u=12.978+j*1.523
     R(cx+t*2.664,14.231,u,cx+t*2.664,14.454,u+1.518,.027,stone,METAL)
   }
   for(let j=0;j<4;j++){
     const x=cx+t*(1.011+j*1.051)
     R(x,14.247,21.698,x,13.944,21.936,.123,iron,METAL)
     R(x,13.941,21.944,x,13.925,21.957,.09,j%2?0xeaac77:0x8a83ff,LIGHT,8,2.812)
   }
 }
 X(cx,13.911,12.381,2.634,.556,.278,ink)
 print('EXIT',cx,13.838,12.548,.677,.154,'#fff4c9',0,'#9e1425','bold 64px Arial')
}
function canopy(g){
 const {X,R,L,print,group}=g
 // Matte black perforated panels above the bar and warm fluted light
 // panels behind each shelf, with an open approach from both sides.
 X(-6.871,4.482,12.576,8.443,.219,18.074,ink,DIFFUSER,.592)
 for(let j=0;j<10;j++){
   const z=4.682+j*1.788
   X(-6.913,4.292,z,8.351,.2,.145,stone,METAL)
   for(let x of [-6.522,-7.267])ceilingLight(g,x,4.063,z,.506)
 }
 for(let j=0;j<3;j++){
   const z=8.34+j*3.62,h=grade(z)
   X(-5.016,h+2.381,z,.094,2.263,3.568,0xc6643d,FRET,.813)
   for(let i=-2;i<=2;i++){
     const p=z+i*.682
     g.group(-5.056,h+2.412,p,-PI/2,()=>{
       for(let j=0;j<=2;j++)g.arc(0,-.79+j*.67,.031,.288,.266,.034,.085,j===1?bronze:gold,METAL,7)
     })
   }
   for(let i of D){
     X(-5.164,h+2.224,z+i*1.778,.479,2.471,.077,bronze,METAL)
     X(-5.393,h+1.111,z+i*1.781,.074,.247,.056,brass,METAL)
   }
   const v=z-1.019
   X(-5.273,h+1.453,v,.076,.261,.459,iron,METAL,1,0,0,-.197)
   X(-5.318,h+1.46,v,.018,.214,.396,0x315553,LIGHT,1.197,0,0,-.197)
   R(-5.226,h+1.32,v,-5.247,h+1.463,v,.043,ink,METAL)
 }
 // Vertical slat end wall, brass service trim, and screen next to the
 // passage. The reflected box-office lighting reads from the ramp.
 X(-5.928,2.169,21.213,6.755,4.31,.171,iron,DIFFUSER)
 X(-6.349,2.066,20.983,3.897,2.594,.233,bronze,METAL)
 X(-6.34,2.071,20.856,3.779,2.477,.161,mauve,FRET,.841)
 for(let i=0;i<4;i++){
   const c=i%2?gold:iron
   R(-6.387,2.059,20.751-i*.041,-6.387,2.059,20.712-i*.041,1.051-i*.081,c,METAL,24)
 }
 print('APOLLO',-6.387,2.055,20.531,1.416,.35,'#ffe2ad',PI)
 print('HARLEM',-6.387,1.756,20.535,.946,.192,'#d08f58',PI)
 for(let t of D){
   X(-6.369+t*1.603,1.979,20.713,.127,1.777,.173,brass,METAL)
   X(-6.369+t*1.603,2.022,20.584,.083,1.674,.074,0xff936e,LIGHT,2.114)
 }
 // The wing's stone and brass inlays meet at the curtained passage.
 for(let t of D){
   const z=t===1?17.182:21.261
   R(-9.745,.059,z,-3.368,.059,z,.02,brass,METAL,5)
 }
}
function build(k,b,frame){
 const entry=A.tools(k,frame,1),hall=A.tools(k,frame,3)
 const steps=[foyer,stairs,access,cafe,canopy,room,acoustics,soundSeats].map(fn=>Object.defineProperty(()=>fn(fn===room||fn===soundSeats||fn===acoustics?hall:entry),'name',{value:fn.name}))
 if(k.phases)k.phases(...steps)
 else for(let step of steps)step()
}
window.ApolloLobby={walk,block,build,band,grade,stair,stairY,ledge}
})()
