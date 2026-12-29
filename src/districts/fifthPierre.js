// The Pierre and Metropolitan Club, Fifth Avenue between E60th and E61st.
// Keep the same metric frame as Grand Army Plaza and the Sherry-Netherland.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(x,a=0,b=1)=>min(max(x,a),b)
const x0=-496.3878622628,z0=-5127.8437878277,turn=.06274657313916199,U=81.616,V=-189.729
let height,base=15.703492266
function init(k,b){height=k.height;base=height(b.x,b.z)}
function grade(x,z){return height(x0+x*cos(turn)+z*sin(turn),z0-x*sin(turn)+z*cos(turn))-base}
const A=40.438,E=122.766,N=-204.918,D=-174.542,eye=1.655
const X=avg(A,E),Z=avg(N,D),hotel=[A,E,N,D],door=-201.825
const core=[40.423,85.139,-172.923,-144.102]
const wing=[100.952,108.911,-171.258,-144.121]
const carriage=[85.136,100.951,-162.691,-144.111]
const archZ=-156.043,archX=92.227,archR=6.759
const circle=[92.883,-151.69],gate=87.952,gateY=-.263
// Mezzanine ballroom diagram faces south. X increases to the left when
// facing the park, with the oval rotunda in the western half.
const lobby=.147,gallery=6.303,rotunda=gallery-15*.162,cotillion=rotunda+.648
const F=[lobby,lobby,gallery,rotunda,cotillion,gallery]
const heights=[4.893,3.373,4.087,6.119,5.947,5.81]
const ends=['Reception','Perrine','Arrival Gallery','The Rotunda','Cotillion Room','Grand Ballroom']
const Xs=81.161,stairW=3.694,stairA=-201.107,step=.162,tread=.266
const stairB=stairA+19*tread,stairC=stairB+.929,stairD=stairC+19*tread
const mainStair=[Xs-stairW*.5,Xs+stairW*.5,stairA,stairD]
const liftX=80.074,liftZ=-178.691,liftWall=-177.139
const foyer=[55.446,93.846,N,-184.848],entry=[A,55.449,-204.464,-199.252]
const perrine=[A,55.449,-199.25,-179.16],bar=[93.846,111.886,-204.651,-192.433]
const lobbyLink=[73.593,86.245,-184.864,-177.128]
const middle=[69.309,95.461,-192.444,-187.108],shaft=[77.631,83.208,-187.139,-177.136]
const grandHall=[103.122,121.774,-204.109,-175.331],banquet=[95.444,103.123,-193.894,-184.89]
const gardens=[84.106,103.156,-204.171,-195.012],foyerLink=[95.448,101.749,-195.062,-193.888]
const ball=[41.19,55.951,-204.11,-175.39]
const ovalX=63.498,ovalZ=-189.778,rx=4.853,rz=6.469
const wave=[rx,rz],run=.829,width=.154,endA=.217,endB=1.328,deltaA=(endB-endA)/15
const mouth=[54.697,59.829,ovalZ-1.208,ovalZ+1.208],bridge=[67.249,69.349,ovalZ-1.146,ovalZ+1.146]
const leftBox=[54.671,58.668,ovalZ-1.014,ovalZ+1.014]
const landing=[67.158,69.507,ovalZ-1.482,ovalZ+1.482]
const lanes=[foyer,entry,perrine,bar,lobbyLink],event=[middle,shaft,banquet,gardens,foyerLink,grandHall,ball]
const lifts=[0,2].map(i=>({
 bank:'The Pierre',building:'The Pierre',x:liftX-U,z:liftZ-V,y:F[i],r:1.187,
 fromFloor:i?2:1,toFloor:i?1:2,name:i?'Lobby':'Arrival Gallery',
 deckLabel:'Pierre · '+ends[i],landingLabel:'Pierre · '+ends[i],duration:3.71,
 to:{x:liftX-U,z:liftZ-V,y:F[2-i],yaw:i?-.239:.075,pitch:.046,fov:69}
}))
const blank=()=>ends.map(()=>[]),decor=blank(),walls=blank(),blocks=blank(),outside=[]
const diners=[],hosts=[]
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function solid(arr,x,z,w,d,rot=0,n=.153){
 const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+n
 const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+n
 arr.push([x-dx,x+dx,z-dz,z+dz])
}
function wall(f,x,u,z,v,m=0,y=0,h=heights[f]){
 walls[f].push([x,u,z,v,m,y,h])
 blocks[f].push([x-.157,u+.157,z-.157,v+.157])
}
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.119,y=F[f]){
 decor[f].push({kind,x,z,w,d,rot,n,y})
 if(clear!==false)solid(blocks[f],x,z,w,d,rot,clear)
}
const seated=(f,x,z,rot,h)=>diners.push([x-U,z-V,rot,F[f],h])
const host=(f,x,z,rot)=>hosts.push([x-U,z-V,rot,F[f]])

const mark=(x,z,w,d,clear=.165)=>solid(outside,x,z,w,d,0,clear)

function stair(x,z){return lobby+step*(fit(ceil((z-stairA)/tread),0,19)+fit(ceil((z-stairC)/tread),0,19))}
function polar(x,z){
 const a=(x-ovalX)/rx,b=(z-ovalZ)/rz
 return [hypot(a,b),abs(atan2(b,a))]
}
const rotRise=a=>rotunda+step*fit(ceil((endB-a)/deltaA),0,15)
const cotRise=x=>rotunda+step*fit(ceil((58.431-x)/.301),0,4)
function hall(x,z,y){
 if(inside(mainStair,x,z)&&y<9)return stair(x,z)
 // A walk around either half of the painted oval climbs one of two
 // curved flights. The raised quarter landing joins the ballroom gallery.
 if(y>2.39){
    if(inside(landing,x,z)&&y>4.427)return gallery
    if(inside(mouth,x,z))return cotRise(x)
    const [r,a]=polar(x,z)
    if(r<1.027){
       if(r>.699&&a<endB+.021){
          if(a<endA)return gallery
          return rotRise(a)
       }
       return rotunda
    }
    if(inside(ball,x,z))return cotillion
    for(let r of event)if(inside(r,x,z))return gallery
 }
 for(let r of lanes)if(inside(r,x,z))return lobby
 if(z<N&&z>N-.553&&abs(x-Xs)<1.538||x<A&&x>A-.542&&abs(z-door)<1.274)return lobby
}
const carriageFloor=(x,z)=>gateY-(z+144.111)*.0119-(x-gate)*.00347+.018
function turnCourt(x,z){
 if(!inside(carriage,x,z))return false
 return z>=-153.945||hypot(x-archX,z-archZ)<archR
}
function walk(u,v,h=eye+lobby){
 const x=u+U,z=v+V
 if(x<A-7.407||x>E+.423||z<N-.681||z>-141.748)return
 if(z<D+.118){
    const q=hall(x,z,h-eye)
    if(q!==undefined)return q
 }
 if(threshold(x,z))return grade(x,z)+.019
 if(turnCourt(x,z))return carriageFloor(x,z)
}
function block(u,v,h=eye+lobby){
 const x=u+U,z=v+V,y=h-eye
 if(x<A-8.131||x>E+.518||z<N-4.738||z>-138.573)return false
 for(let r of outside)if(inside(r,x,z))return true
 if(z>D+.895){
   if(inside(core,x,z,.161)||inside(wing,x,z,.158))return true
   if(x>85.139&&x<100.952&&z>-171.299&&z<-144.142)return !turnCourt(x,z)
   return false
 }
 if(!inside(hotel,x,z,.189))return false
 if(inside(mainStair,x,z,.061)){
    return abs(x-Xs)>stairW*.5-.237||abs(y-stair(x,z))>.614
 }
 if(y>2.39){
    if(inside(landing,x,z)&&y>4.427)return abs(z-ovalZ)>1.031&&x>68.017||x<67.285
    if(inside(mouth,x,z))return abs(z-ovalZ)>.847
    const [r,a]=polar(x,z)
    if(r<1.037){
       if(r>.958)return true
       if(a<endB+.032&&r>.629){
          if(a<endA)return y<4.431||r<.721
          if(r<.764)return true
          return abs(y-rotRise(a))>.761
       }
       if(abs(y-rotunda)>.467)return true
       for(let p of blocks[3])if(inside(p,x,z))return true
       return false
    }
    if(!event.some(p=>inside(p,x,z)))return true
    for(let f of [2,4,5])for(let p of blocks[f])if(inside(p,x,z))return true
    return false
 }
 if(z<N+.34&&abs(x-Xs)<1.109||x<A+.371&&abs(z-door)<.967)return false
 if(!lanes.some(p=>inside(p,x,z)))return true
 if(inside(mainStair,x,z,.267)&&z>stairA+.037)return true
 for(let f of [0,1])for(let p of blocks[f])if(inside(p,x,z))return true
 return false
}
const low=55.446,cut=69.309
const narrow=[79.314,83.008],barLine=-201.678,frontDesk=61.281
const centralDoor=-198.864,barDoor=-197.236,portalZ=-189.281,gardenX=98.589
const piers=[57.179,62.557,67.935,73.313,78.691,83.631,89.009]
const portico=[76.21,86.112]
const pair=(f,r,z,s=.181,m=0,h=heights[f])=>wall(f,r[0],r[1],z-s*.5,z+s*.5,m,0,h)
const joint=(f,r,x,s=.19,m=0,h=heights[f])=>wall(f,x-s*.5,x+s*.5,r[0],r[1],m,0,h)
// Place the lobby under the mezzanine. North is the primary entrance,
// Fifth Avenue leads directly into the west entrance gallery and Perrine.
for(let r of [[low,Xs-1.278],[Xs+1.278,93.851]])pair(0,r,N+.236,.179)
pair(0,[A+.281,low],-204.313,.187,0,heights[1])
for(let r of [[-199.244,centralDoor-.18],[centralDoor+1.706,-184.856]])joint(0,r,low,.174,0,heights[1])
joint(1,[-184.853,-179.227],low,.174)
for(let r of [[A+.319,46.878],[49.476,low]])pair(1,r,-199.243,.197)
pair(1,[A+.298,low],-179.268,.202)
joint(1,[-199.149,-179.227],A+.277,.19,0)
for(let r of [[-204.292,door-1.191],[door+1.191,-199.284]])joint(1,r,A+.281)
for(let r of [[N+.211,barDoor-1.302],[barDoor+1.302,-184.852]])joint(0,r,93.824,.193)
pair(0,[93.913,111.831],-204.458,.179,1)
joint(0,[-204.463,-192.476],111.726,.174,1)
pair(0,[93.916,111.827],-192.546,.168,1)
for(let r of [[low,73.592],[86.239,93.859]])pair(0,r,-184.927,.167)
for(let x of [73.703,86.113])joint(0,[-184.913,-177.239],x)
pair(0,[73.709,86.101],-177.233)
for(let x of narrow)joint(0,[stairA+.043,stairD+.008],x,.157)
pair(0,narrow,stairD-.041,.188)
solid(blocks[0],liftX,liftWall-.16,2.637,.488)
item(0,'desk',frontDesk,-186.561,5.99,.811,PI)
host(0,frontDesk-1.262,-185.749,PI)
host(0,frontDesk+1.383,-185.736,PI)
for(let x of piers)for(let z of [-201.131,-193.641]){
 if(x===78.691||x===83.631)continue
 solid(blocks[0],x,z,.679,.687)
}
for(let [x,z,a]of [[58.289,-190.62,PI],[63.851,-190.619,PI],[69.317,-186.197,PI],[72.062,-203.185,0],[85.943,-202.903,0],[90.483,-186.157,PI]]){
 item(0,'sofa',x,z,2.473,.838,a)
 const t=cos(a)
 item(0,'tray',x,z+1.127*t,1.459,.694,a)
 for(let s of S)item(0,'club',x+1.539*s,z+1.213*t,.735,.799,a-H*s*t-.118*s)
}
for(let x of [57.947,63.577,68.811])item(0,'lamp',x,-203.442,.586,.473)
for(let x of [77.257,82.903])item(0,'urn',x,-178.561,.586,.61)
for(let [x,z]of [[45.978,-203.775],[50.397,-203.775],[54.615,-200.179],[56.95,-185.893],[65.614,-185.963]])item(0,'urn',x,z,.69,.682)
const chairs=(f,x,z,a,r=.814,n=4,live=-1)=>{
 for(let j=0;j<n;j++){
    let t=a+tau*j/n,u=x-r*sin(t),v=z-r*cos(t)
    item(f,'chair',u,v,.443,.512,t)
    if(live===j)seated(f,u,v,t,.46)
 }
}
for(let j=0;j<5;j++)for(let x of [42.371,46.016,52.966]){
 const z=-196.838+3.678*j
 item(1,'round',x,z,1.143,1.143,.221*j)
 chairs(1,x,z,.12*sin(j),.824,4,x===42.371&&j%2===0?3:x===52.966&&j===1?0:-1)
}
item(1,'host',50.878,-198.401,.937,.646,PI*.167)
for(let [x,z]of [[41.242,-198.028],[52.116,-198.636],[41.242,-180.444],[54.477,-180.444]])item(1,'urn',x,z,.68,.683)
const barX=102.517
item(0,'bar',barX,barLine,7.367,.824)
host(0,barX-.729,barLine-.838,0)
for(let j=-4;j<=4;j++){
 let x=barX+j*.756
 item(0,'stool',x,barLine+.881,.402,.398,PI)
 if(j===3||j===-2)seated(0,x,barLine+.881,PI,.746)
}
for(let x of [96.367,100.529,104.692,108.854]){
 for(let s of S)item(0,'club',x+s*.867,-194.973,.726,.782,-H*s+.293*s)
 item(0,'lamp',x,-194.941,.623,.599)
}
item(0,'piano',109.477,-201.523,2.449,2.131,-1.137)
for(let x of [79.377,82.947])solid(blocks[2],x,avg(stairD,-192.439),.228,2.308)
for(let r of [[cut,narrow[0]],[narrow[1],95.483]])pair(2,r,-192.343)
for(let r of [[cut,77.648],[83.196,95.458]])pair(2,r,-187.213)
for(let r of [[-192.339,ovalZ-1.183],[ovalZ+1.183,-187.229]])joint(2,r,cut+.078)
for(let x of [77.739,83.118])joint(2,[-187.124,-177.214],x)
pair(2,[77.751,83.123],-177.234)
solid(blocks[2],liftX,liftWall-.166,2.614,.507)
for(let r of [[-193.851,-192.429],[-187.113,-184.919]])joint(2,r,95.546)
pair(2,[95.561,103.053],-184.988)
for(let r of [[95.569,gardenX-1.29],[gardenX+1.29,103.073]])pair(2,r,-193.854)
for(let r of [[84.168,gardenX-1.294],[gardenX+1.294,103.033]])pair(2,r,-195.112)
for(let x of [gardenX-1.251,gardenX+1.251])joint(2,[-195.047,-193.861],x,.183)
for(let x of [84.2,103.037])joint(2,[-204.088,-195.114],x)
pair(2,[84.187,103.122],-204.056)
for(let r of [[-204.073,portalZ-1.778],[portalZ+1.778,-175.401]])joint(5,r,103.211)
joint(5,[-204.081,-175.411],121.663)
for(let z of [-204.009,-175.453])pair(5,[103.271,121.663],z)
for(let z of [-204.003,-175.473])pair(4,[41.279,55.887],z)
joint(4,[-204.046,-175.473],41.301)
for(let r of [[-204.043,ovalZ-1.108],[ovalZ+1.108,-175.472]])joint(4,r,55.838)
for(let x of [71.186,76.314,85.882,91.013])item(2,'urn',x,-191.761,.72,.719)
for(let x of [71.086,75.901,86.105,90.627])item(2,'sofa',x,-187.913,2.615,.771,PI)
for(let x of [97.057,101.743])item(2,'urn',x,-185.667,.714,.718)
for(let x of [86.269,90.489,94.701]){
 item(2,'round',x,-197.267,1.139,1.139)
 chairs(2,x,-197.267,.219,.811,3)
}
for(let x of [86.869,91.912,96.942])item(2,'sofa',x,-202.773,2.617,.765)
item(2,'piano',100.957,-201.878,2.546,2.071,-.713)
item(3,'banquet',ovalX-.501,ovalZ,2.05,2.05,0,1)
for(let s of S){
 item(3,'banquet',ovalX-1.146,ovalZ+3.581*s,1.473,1.473,0,2)
 chairs(3,ovalX-1.146,ovalZ+3.581*s,.413*s,.993,4)
}
item(4,'piano',43.413,-201.237,2.727,2.089,.726)
for(let z of [-202.907,-176.69])for(let x of [42.742,54.769])item(4,'urn',x,z,.701,.712)
for(let z of [-199.138,-194.763,-184.796,-180.307])item(4,'sofa',54.911,z,2.536,.752,-H)
const colX=[109.069,115.851],colZ=[-200.791,-178.627]
for(let x of colX)for(let z of colZ)solid(blocks[5],x,z,.859,.879)
for(let j=0;j<4;j++)for(let x of [106.641,110.453,114.534,118.361]){
 const z=-198.298+5.687*j
 item(5,'banquet',x,z,1.876,1.876,.116*j)
 chairs(5,x,z,(j%2?.153:-.206),1.166,6,x===110.453&&j%2?3:-1)
}
for(let z of [-203.491,-176.039])solid(blocks[5],112.452,z,3.843,.878)
for(let s of S){
 mark(Xs+4.921*s,N-.885,.761,.796)
}
mark(94.831,-144.223,12.033,1.078)
mark(85.943,-144.222,1.747,.911)
const cafeX=[89.114,96.203],cafeZ=[-148.744,-154.579]
for(let x of cafeX)for(let z of cafeZ)mark(x,z,2.509,2.41,.121)
for(let x of [87.165,97.733])mark(x,-156.801,.763,.743)
for(let s of S)mark(87.858+s*.981,-144.941,.104,1.583)
for(let z of [-144.279,-141.764])for(let t of S)mark(gate+t*1.089,z,.069,.071,.151)
for(let x of [85.986,98.601])mark(x,-153.479,.752,.749)

const ivory=0xe2d6b9,bone=0xc3b398,white=0xede4cc,ink=0x171211,coal=0x312824,cream=0xd1bea1
const bronze=[0x96714e,1],gilt=[0xe2b771,1],silver=[0xc6c5bb,1],black=[0x3b322c,1]
const luminous=[0xffe3b3,2],flame=[0xffd18a,3],green=[0x224e40,4],ice=[0x9ba9ad,4]
const marble=[0xd9ceaf,5],verde=[0x647463,5],rosso=[0x7a4737,5],onyx=[0x433631,5]
const cotton=[0xd5b996,7],blue=[0x223047,7],red=[0x892726,7],leather=[0x673324,7]
const ebony=[0x301b16,8],oak=[0xa27046,8],walnut=[0x643e27,8],timber=[0x43271b,8],pine=[0x29543c,7]
const ceiling=[0xe6cb9a,6],parquet=[0x805139,10],brocade=[0xa9252d,13],taupe=[0xdcd0bf,9],travertine=[0xe5d0ad,14]
const portland=[0xcfc1b6,5],sand=[0xd6cdc3,5],rose=[0x80574e,6],polished=[0x764b40,6],grit=[0x83776b,9]
const claret=0x943236,sign=0xffe4ac,steel=[0x424340,1],blackout=0x141419,opaque=0xffffff
const buff=[0xddd3c3,5],shell=[0xdbcbb3,5],granite=[0xa29887,6],brick=[0xa39385,7]
const terra=[0xc9ad8d,5],cast=[0x383830,1],copper=[0x5b897d,1],brass=[0xb59258,1],brandy=[0xa15b30,8]
const sea=[0x243936,1],iron=[0x252b29,1],matt=0x555145,venetian=[0xf2ddba,7],umber=[0x693c25,8]
const labels=['THE PIERRE','THE PIERRE · NEW YORK','The Pierre','A TAJ HOTEL','PERRINE','TWO E','RECEPTION',
   'LOBBY','ARRIVAL GALLERY','GRAND BALLROOM','COTILLION ROOM','THE ROTUNDA','THE METROPOLITAN CLUB','ONE','M',
   'P','NY','NEW YORK','1','2','GARDEN FOYER','PLACE CARDS','CONCIERGE','GUEST SERVICES','61','EAST 61ST STREET',
   'TWO E BAR & LOUNGE','Perrine','THE PIERRE, A TAJ HOTEL','BANQUETS','ELEVATORS','795','EAST 60TH STREET',
   'METROPOLITAN','CLUB','NEW  YORK','1930','BAR & LOUNGE','PRIVATE','TAXI','OPEN','EXIT','NO PARKING','SERVICE',
   'LIFT','GARDEN','LIBRARY','THE PIERRE HOTEL','FIFTH AVENUE','ONE EAST SIXTIETH STREET','VALET']
function plate(i){
 return i<8?[i%4*256+5,floor(i/4)*313+5,246,303]:[(i-8)%3*342+5,626+floor((i-8)/3)*199+5,330,189]
}
const limestone=[0xe1d6c8,5],wash=[0xcfbfad,5],ashlar=[0xe8ded7,5],strata=[0x9d9385,5],carve=0xf2e9da
const bronzeBlack=[0x262328,1],pea=[0x344639,1],pale=[0xe9ddb9,1],porphyry=[0x7d7067,5],silverGrey=[0xbab4ae,5]
const colonial=[0xf3ebdf,5],mahogany=[0x603226,8],gold=[0xd4a157,1],pewter=[0x605449,1],bright=[0xfff3ed,2]
const skyPearl=[0xe6ded6,9],grape=[0x7e2638,7],charcoal=[0x1c1919,8],glass=[0x9f9688,4],pearl=[0xf2e9de,7]
const chess=[0xfffbf5,11],rug=[0xd6c7b0,12],ochre=[0x804f2a,8],petal=[0xd8b29e,7],porcelain=[0xfff7ef,5]

const pipe='varying vec3 vPX,vPXN;varying vec2 vPXU;uniform mat3 prBasis;uniform vec3 prOrigin;\n'
const exteriorPipe=`
vec4 prPosition=vec4(position,1.);
vec3 prNormal=normal;
#ifdef USE_INSTANCING
 prPosition=instanceMatrix*prPosition;
 prNormal=mat3(instanceMatrix)*prNormal;
#endif
vPX=prBasis*((modelMatrix*prPosition).xyz-prOrigin);
vPXN=prBasis*mat3(modelMatrix)*prNormal;
vPXU=uv;
#include <project_vertex>`
const surfaces=`
float prLine(vec2 pos,vec2 weight){
 vec2 gap=abs(fract(pos+.5)-.5),dx=fwidth(pos)+.00001;
 vec2 seam=(1.-smoothstep(weight,weight+dx*.694,gap))*(1.-smoothstep(vec2(.148),vec2(.51),dx));
 return max(seam.x,seam.y);
}
float prHash(vec2 n){return fract(sin(dot(mod(n,vec2(64.)),vec2(52.071,12.443)))*3872.261);}
vec3 prMirror(vec3 v,vec3 n){
 vec3 r=reflect(-v,n);
 bool side=abs(n.x)>.6;
 vec2 pos=vec2(side?vPX.z:vPX.x,vPX.y);
 float d=1./(.12+abs(dot(r,n)));
 vec2 a=vec2(side?r.z:r.x,r.y);
 float h=side?24.3:18.8;
 vec2 q=pos+a*h*d;
 // Heterogeneous neighboring floor heights and setbacks in the shop glass.
 float tower=floor((q.x+14.)/26.);
 float H=20.+92.*prHash(vec2(tower,1.));
 float style=step(.585,prHash(vec2(tower,9.)));
 vec2 bays=mix(vec2(3.19,3.998),vec2(1.601,3.351),style);
 vec2 s=q/bays;
 vec2 gap=abs(fract(s+.5)-.5);
 float masked=max(gap.y*1.394,gap.x*mix(1.55,1.102,style));
 float tol=min(.236,fwidth(masked)*.637);
 float glass=1.-smoothstep(.346-tol,.384+tol,masked);
 float shade=prHash(floor(s));
 vec3 tint=mix(vec3(.153,.128,.112),vec3(.116,.108,.099),style);
 vec3 wall=mix(tint,vec3(.034,.049,.076)*(.742+.403*shade),glass);
 wall*=.65+.4*smoothstep(1.,17.,q.y);
 float sky=smoothstep(H-1.821,H+.973,q.y);
 vec3 cloud=mix(vec3(.305,.421,.577),vec3(.534,.622,.729),1.-abs(n.y-r.y));
 // The west elevation faces open park, with a low band of tree cover.
 float west=1.-smoothstep(-.893,-.523,n.x);
 float leaves=sin(q.x*3.208+cos(q.y*2.518))*cos(q.y*7.227+q.x*.433);
 float canopy=16.439+3.137*sin(q.x*.447)+1.191*leaves;
 vec3 foliage=vec3(.058,.091,.047)*(.841+.249*leaves);
 vec3 park=mix(foliage,cloud,smoothstep(canopy-.61,canopy+.886,q.y));
 wall=mix(mix(wall,cloud,sky),park,west*.68);
 return mix(vec3(.054,.061,.068),wall,smoothstep(-5.,.276,q.y));
}
`
function hook(s,a){
 Object.assign(s.uniforms,{prBasis:{value:a.basis},prOrigin:{value:a.origin}})
 s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',exteriorPipe)
}
function exterior(d){
 const {T,a}=d
 if(a.ready)return
 a.ready=true
 a.basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 a.origin=new T.Vector3(x0,base,z0)
 function coat(kind){
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.043,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'Pierre.fronts.1'
   if(kind)m.userData.prClose=kind
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float mat=floor(diffuseColor.r*.5);
        diffuseColor.r-=mat*2.;
        vec3 N=normalize(vPXN+vec3(.00001));
        vec2 q=abs(N.y)>.53?vPX.xz:vec2(abs(N.x)>.55?vPX.z:vPX.x,vPX.y);
        if(mat>4.5){
          vec2 cell=q/(mat<5.5?vec2(1.483,.477):mat<6.5?vec2(1.588,1.149):mat<8.5?vec2(.291,.099):mat<9.5?vec2(1.629,1.626):vec2(.231,.162));
          if(mat<5.5||mat>6.5&&mat<8.5||mat>9.5)cell.x+=mod(floor(cell.y),2.)*.5;
          vec2 rib=mat>9.5?vec2(.019,.022):mat>6.5&&mat<8.5?vec2(.019,.041):vec2(.003,.004);
          float cut=prLine(cell,rib);
          float grain=prHash(floor(cell));
          float patina=sin(2.331*q.y+cos(q.x*1.113)+.117*cos(q.x*18.49));
          float light=.954+.098*grain+.021*patina;
          float det=1.-smoothstep(.008,.065,length(fwidth(q)));
          float fleck=prHash(floor(q*191.))-.5;
          float aggregate=mat<6.5?.254:mat>9.5?.38:.438;
          float veins=mat>9.5?.873+.19*grain+.074*patina:1.;
          diffuseColor.rgb*=light*veins*(1.-cut*aggregate)*(1.+det*fleck*.34);
          if(mat>11.5){
             vec2 a=vPX.xz-vec2(92.883,-151.69);
             float d=length(a);
             float b=atan(a.y,a.x)/6.283185;
             vec2 polar=vec2(b*max(8.,floor(3.14159*d/.093)),d/.139);
             vec2 sq=vPX.xz/.178;
             float join=prLine(d<4.85?polar:sq,vec2(.023));
             float ring=1.-step(.128,abs(4.873-d));
             float inner=1.-step(.033,abs(4.663-d));
             float disc=1.-step(.046,abs(.717-d));
             diffuseColor.rgb=vec3(.563,.514,.464)*(.881+.184*grain-.341*ring-.261*inner-.424*disc-.271*join+.227*fleck*det);
          }else if(mat>10.5){
             vec2 chess=(vPX.xz-vec2(81.161,-204.914))/.543;
             float dark=mod(floor(chess.x)+floor(chess.y),2.);
             diffuseColor.rgb=mix(vec3(.036,.031,.034),vec3(.859,.833,.781),dark)
               *(.97+.118*fleck*det+.094*grain-.17*prLine(chess,vec2(.006)));
          }
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(abs(mat-1.)<.5)roughnessFactor=.358;
        if(abs(mat-6.)<.5)roughnessFactor=.306;
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(abs(mat-1.)<.5)metalnessFactor=.525;
      `).replace('#include <opaque_fragment>',`
        vec3 V=normalize(prBasis*(cameraPosition-prOrigin)-vPX);
        if(mat>1.5&&mat<3.5)outgoingLight=diffuseColor.rgb*(mat<2.5?1.34:2.432);
        if(abs(mat-4.)<.5)outgoingLight+=diffuseColor.rgb*.474;
        if(abs(mat-6.)<.5||abs(mat-1.)<.5){
           float edge=pow(clamp(1.-abs(dot(V,N)),0.,1.),3.);
           vec3 r=reflect(-V,N);
           float shine=pow(abs(cos(r.x*6.294+r.z*8.91+q.y*.299)),19.);
           float brass=1.-step(2.,mat);
           outgoingLight+=prMirror(V,N)*(.114+.49*edge+.074*brass);
           outgoingLight+=shine*diffuseColor.rgb*(.182*brass+.087);
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.outside=coat(0);a.carved=coat(1);a.fine=coat(2)
 function glass(show){
   const m=new T.MeshBasicMaterial({transparent:show,depthWrite:!show,side:T.FrontSide,vertexColors:true})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'Pierre.glass.'+show
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 N=normalize(vPXN+vec3(.00001));
        vec3 V=normalize(prBasis*(cameraPosition-prOrigin)-vPX);
        vec3 ref=prMirror(V,N);
        float rim=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.75);
        if(${show?'true':'false'}){
           outgoingLight=ref*(1.106+.293*rim);
           diffuseColor.a=.226+.271*rim;
        }else{
           vec2 uv=fract(vPXU);
           vec2 ID=floor(vPXU);
           float seed=prHash(ID);
           float hot=step(.79,seed);
           vec3 r=reflect(-V,N);
           vec2 dir=vec2(abs(N.x)>.6?r.z:r.x,r.y);
           vec2 pt=uv+dir*vec2(.149,.39);
           vec3 room=mix(vec3(.019,.027,.043),vec3(.117,.097,.071),hot);
           float blind=smoothstep(.55,.557,uv.y-seed*.46);
           float pleat=cos(163.*uv.y)*(1.-smoothstep(.003,.027,fwidth(uv.y)));
           float lamp=smoothstep(.959,.987,cos(13.413*pt.x+.719*seed))*smoothstep(.894,.933,pt.y);
           room+=vec3(.114,.108,.106)*blind*(.716+.281*pleat);
           room+=vec3(.522,.475,.379)*lamp*(hot*.646+.069);
           float line=prLine(vPXU,vec2(.015,.016));
           outgoingLight=(1.-.701*line)*mix(room,ref*1.021,.392+.448*rim)*diffuseColor.rgb;
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.windows=glass(false);a.shop=glass(true)
 a.shell={coat:coat(0),window:glass(false)}
 for(let mat of Object.values(a.shell))mat.userData.prShell=true
 a.club={coat:coat(0),window:glass(false)}
 for(let mat of Object.values(a.club))mat.userData.prClub=true
 a.clear=new T.MeshBasicMaterial({color:0x738e94,transparent:true,opacity:.127,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
}
const interior=`
uniform sampler2D prNoise,prArt,prAO,prVault;
uniform vec3 prLevel;
float spot(vec2 p){return exp(-dot(p,p));}
vec3 prPaint(vec3 col){
  float m=floor(col.r*.5);
  col.r-=m*2.;
  vec3 n=normalize(vPXN+vec3(.00001));
  if(!gl_FrontFacing)n=-n;
  vec3 p=vPX;
  vec3 eye=normalize(prBasis*(cameraPosition-prOrigin)-p),r=reflect(-eye,n);
  vec2 q=abs(n.y)>.55?p.xz:vec2(abs(n.x)>.55?p.z:p.x,p.y);
  float f=prLevel.x,y=p.y-prLevel.y,h=prLevel.z;
  bool cafe=abs(f-1.)<.5;
  vec2 A=(p.xz-vec2(39.,-205.))/86.;
  A=clamp(A,vec2(.001),vec2(.999));
  vec3 shade=texture2D(prAO,vec2((mod(f,3.)+A.x)/3.,1.-(floor(f/3.)+A.y)*.5)).rgb;
  float ao=1.-.31*exp(-2.32*min(abs(y),abs(h-y)))*(1.-abs(n.y));
  ao*=mix(.128+.861*shade.g,1.,smoothstep(.059,.721,y));
  float fres=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float gloss=pow(max(0.,dot(r,vec3(.155,.924,.345))),24.);
  float shine=pow(abs(cos(8.*r.x+5.948*r.z+1.3*q.x)),13.);
  vec3 noise=texture2D(prNoise,q*.658).rgb-.5;
  vec3 cloud=texture2D(prNoise,q*.136).rgb-.5;
  float grain=noise.x;
  vec2 pitch=abs(fract((p.xz-vec2(59.86,-197.49))/vec2(5.378,7.49)+.5)-.5);
  float pools=spot(pitch*5.41);
  float front=exp(-.273*abs(p.x-40.5))+.354*exp(-.416*abs(p.z+204.69));
  float ledge=exp(-.61*abs(y-1.668));
  float nearWall=exp(-.67*abs(p.z+185.22))+exp(-.62*abs(p.z+203.949));
  float curve=1.-smoothstep(1.219,2.771,abs(p.z+201.825));
  float ceiling=.323*curve*exp(-.446*abs(y-3.271));
  float salon=.593+.275*shade.r+.436*pools+.361*ledge*nearWall+.373*front;
  vec3 daylight=vec3(.181,.236,.303);
  vec3 light=vec3(1.193,1.034,.899)*(salon+ceiling)+front*daylight;
  if(f<.5&&p.x>93.86){
    float bar=spot((p.xz-vec2(102.532,-202.093))/vec2(4.934,2.663));
    light=vec3(1.142,.827,.589)*(.357+.377*shade.r+.541*pools+.213*ledge*nearWall+.944*bar);
  }
  if(cafe){
    float booths=exp(-.682*min(abs(p.z+198.941),abs(p.z+179.49)));
    vec2 row=abs(fract((p.xz-vec2(42.371,-196.838))/vec2(3.567,3.678)+.5)-.5);
    float lamps=spot(row*4.421);
    light=vec3(1.128,.886,.669)*(.63+.131*shade.r+.427*booths*ledge+.482*lamps);
    light+=front*daylight*2.174;
  }
  if(abs(f-2.)<.5){
    float stepLight=exp(-.241*abs(p.x-81.161))*exp(-.143*abs(p.z+198.931));
    float cove=exp(-.529*abs(p.z+189.778))*exp(-.606*abs(y-3.647));
    light=vec3(1.197,.943,.758)*(.819+.194*shade.r+.288*pools+.318*stepLight+.427*cove);
    light+=front*daylight*1.547;
  }
  if(abs(f-3.)<.5){
    vec2 q=(p.xz-vec2(63.498,-189.778))/vec2(4.853,6.469);
    float angle=atan(q.y,q.x);
    float wall=max(0.,cos(angle*8.0));
    float wallLight=exp(-.41*abs(y-3.54))*wall*length(q);
    float center=spot(q*1.58);
    light=vec3(1.224,1.043,.907)*(.814+.113*shade.r+.547*wallLight+.474*center);
    light+=daylight*.359*smoothstep(3.47,5.99,y);
  }
  if(abs(f-4.)<.5){
    vec2 row=abs(fract((p.xz-vec2(48.558,-198.032))/vec2(16.177,8.233)+.5)-.5);
    light=vec3(1.217,.984,.752)*(.817+.173*shade.r+.472*spot(row*4.296))+daylight*front*1.534;
  }
  if(f>4.5){
    vec2 row=abs(fract((p.xz-vec2(108.127,-198.139))/vec2(8.619,8.474)+.5)-.5);
    float tables=spot((fract((p.xz-vec2(106.591,-198.281))/vec2(3.897,5.681)+.5)-.5)*4.791);
    float flutes=exp(-.824*abs(y-1.473))*exp(-.671*abs(abs(p.z+189.691)-11.09));
    light=vec3(1.279,1.123,.998)*(.714+.106*shade.r+.529*spot(row*4.619)+.557*tables+.54*flutes);
    light+=daylight*front*.809;
  }
  vec3 value=col*light*(.811+.177*n.y+.057*n.x+.051*n.z)*ao;
  vec3 color=value;
  if(m<.5)color=value*(.978+.083*grain+.084*cloud.z);
  else if(m<1.5){
     float stripe=step(.536,sin(r.x*4.061+r.z*6.238+2.542*p.y));
     color=col*light*(.426+.387*stripe+.643*shine+.943*gloss+.34*fres+.08*grain)+.128*shine;
  }else if(m<2.5)color=col*(1.412+.071*grain);
  else if(m<3.5)color=col*(2.814+.224*sin(r.x*3.43));
  else if(m<4.5)color=value*(.828+.21*fres+.578*shine)+gloss*.377;
  else if(m<5.5){
     vec2 v=vec2(q.x+q.y*.639-.24*noise.z,q.y*.612-q.x*.364);
     float veining=texture2D(prNoise,v*.277).z-.5;
     float vein=exp(-128.*abs(veining+.095*cloud.z+.024*noise.z));
     color=value*(.964+.205*cloud.z+.147*veining-.307*vein)+.081*fres+.018*shine;
  }else if(m<6.5){
     vec2 cell=abs(fract(q/vec2(1.74,1.512)+.5)-.5);
     float trim=exp(-77.*abs(.391-max(cell.x,cell.y)));
     color=col*light*(.743+.071*grain+.091*cloud.z+.144*trim);
  }else if(m<7.5){
     vec2 pu=q*vec2(63.41,103.538);
     float textile=(cos(pu.x+pu.y)+.721*cos(pu.x-pu.y))*(1.-smoothstep(.212,3.62,length(fwidth(pu))));
     color=value*(.952+.198*grain+.197*cloud.z+.091*textile)+.114*fres*sqrt(col);
  }else if(m<8.5){
     color=value*(.946+.381*noise.y+.184*cloud.z)+sqrt(col)*(.031+.071*fres+.092*shine);
  }else if(m<9.5){
     vec2 u=q/vec2(1.729,.883);
     float wall=.891+.078*grain+.122*cloud.z-.202*prLine(u,vec2(.0025,.004));
     color=value*wall+vec3(.084,.077,.071)*fres+.027*shine;
  }else if(m<10.5){
     vec2 u=q*vec2(7.231,.562);
     u.y+=floor(u.x)*.619;
     float wood=.914+.208*noise.y+.151*cloud.z+.134*cos(floor(u.x)*15.427)-.267*prLine(u,vec2(.014,.002));
     color=value*wood+.063*fres+.021*shine;
  }else if(m<11.5){
     vec2 cell=(p.xz-vec2(81.161,-204.914))/.543;
     float white=mod(floor(cell.x)+floor(cell.y),2.);
     float tile=1.-.171*prLine(cell,vec2(.003));
     float veining=texture2D(prNoise,(p.xz+noise.y*.211)*.323).z-.5;
     float dark=.024+.081*abs(veining)+.042*smoothstep(.193,.217,abs(veining-.083));
     float chisel=.953+.144*veining+.097*grain-.224*exp(-97.*abs(veining+.073));
     vec3 c=mix(vec3(dark*.722,dark*.708,dark*.763),vec3(chisel),white);
     vec2 ro=(p.xz+r.xz*3.534)/vec2(5.378,7.49);
     float bounce=spot((fract(ro+.5)-.5)*6.);
     color=c*light*ao*tile+sqrt(light)*(.068*fres+.035*shine+.121*bounce+.189*fres*bounce);
  }else if(m<12.5){
     float s=abs(f-5.)<.5?.762:1.213;
     vec2 tile=vec2(p.x+p.z,p.x-p.z)/s;
     float edge=prLine(tile,vec2(.012));
     vec2 pt=fract(tile+.5)-.5;
     float flower=abs(length(pt)-.153-.068*cos(6.*atan(pt.y,pt.x)));
     float border=1.-smoothstep(.012,.034+fwidth(flower)*.719,flower);
     float fleck=prHash(floor(tile*12.));
     float rugShade=mix(.97,.768,mod(floor(tile.x)+floor(tile.y),2.));
     color=value*(.809+.23*rugShade+.148*grain+.138*fleck-.233*edge-.132*border);
     if(abs(f-4.)<.5){
        vec2 r=vec2(p.x-48.461,mod(p.z+193.772,8.001)-4.003)/vec2(4.413,3.383);
        float ellipse=length(r);
        vec3 trim=vec3(.59,.498,.382)*step(.991,ellipse);
        float rosette=abs(ellipse-.731-.149*sin(9.*atan(r.y,r.x)));
        float ring=1.-smoothstep(.017,.039+fwidth(ellipse),abs(ellipse-1.));
        float frame=1.-smoothstep(.02,.043+fwidth(rosette),rosette);
        color*=vec3(1.091,1.061,1.148)-.513*trim-.642*ring-.213*frame;
     }
  }else if(m<13.5){
     vec2 v=abs(fract(vec2(q.x*8.813,q.y*7.983)+.5)-.5);
     float rose=abs(length(v)-.213-.113*cos(8.*atan(v.y,v.x)));
     float flower=1.-smoothstep(.008,.038+min(.04,fwidth(rose)*.13),rose);
     color=value*(.911+.141*grain+.171*cloud.x)+vec3(.229,.097,.042)*flower;
  }else if(m<14.5){
     vec2 v=q*vec2(.242,1.213);
     vec3 vein=texture2D(prNoise,v+.012*cloud.z).rgb-.5;
     float cleft=exp(-56.*abs(.18+vein.z+.081*cloud.x));
     float tile=1.-prLine(q/vec2(4.131,.879),vec2(.0014,.003))*.318;
     color=col*light*(.928+.111*grain+.317*vein.z+.211*cloud.z-.197*cleft)*tile*(ao+.046*n.x);
  }else if(m<15.5){
     vec3 pigment=texture2D(prVault,vPXU).rgb;
     // Open the painted scenery onto two small stretches of the CC0
     // landscapes. Keep the drawn columns, steps and painted balustrades.
     if(vPXU.y>.428){
        float loc=floor(vPXU.x*4.);
        vec2 windowUV=vec2(fract(vPXU.x*4.),(vPXU.y-.603)/.289);
        vec2 panels=vec2(loc<.5?.339:loc<1.5?.673:loc<2.5?.005:.339,loc<2.5?.1992:.0049);
        vec2 iris=windowUV*2.-1.;
        float reveal=1.-smoothstep(.763,1.019,max(abs(iris.x),abs(iris.y)));
        vec3 art=texture2D(prArt,panels+clamp(windowUV,.0,1.)*vec2(.322,.184)).rgb;
        pigment=mix(pigment,art*vec3(.974,.937,.911)+vec3(.105,.091,.06),.643*reveal);
     }
     float age=.864+.364*cloud.z+.347*grain;
     color=pigment*light*age*(.942+.094*abs(n.y));
  }else{
     vec3 art=texture2D(prArt,vPXU).rgb;
     color=art*vec3(1.137,1.052,.976)*(1.048+.107*grain)+.014*shine;
  }
  return color;
}
`
function palette(d){
 const {a,T}=d
 if(a.tiles)return
 function layer(f,part){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.userData.noShadow=true;m.userData.prRoom=[f,part]
   m.prVault=a.fresco;m.prNoise=a.noise;m.prArt=a.salon;m.prAO=a.shade
   m.customProgramCacheKey=()=>'Pierre.rooms.1'
   m.onBeforeCompile=s=>{
      hook(s,a)
      Object.assign(s.uniforms,{prNoise:{value:a.noise},prAO:{value:a.shade},prArt:{value:a.salon},prVault:{value:a.fresco},
          prLevel:{value:new T.Vector3(f,F[f],heights[f])}})
      s.fragmentShader=pipe+surfaces+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=prPaint(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return m
 }
 a.tiles=ends.map((_,f)=>{
    const letter=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.288})
    letter.userData.prRoom=[f,3];letter.userData.noShadow=true
    return {frame:layer(f,0),objects:layer(f,1),feature:layer(f,2),letter}
 })
}
function labelsAt(d){
 const {k,a}=d
 if(a.prints)return
 const coords=new Map()
 const board=k.tex(1024,1024,c=>{
   for(let j=0;j<labels.length;j+=3)k.phases(function type(){
     c.fillStyle='#fff';c.textBaseline='middle'
     for(let i=j;i<min(j+3,labels.length);i++){
       const x=i%4*256,y=floor(i/4)*48,t=labels[i]
       c.font=i===2||i===27?'italic bold 45px Times New Roman':(i<38?'bold 38px Times New Roman':'bold 35px Arial')
       const w=min(242,c.measureText(t).width)
       c.fillText(t,x+7,y+24,242)
       coords.set(t,[x+3,y+1,w+9,46])
     }
   })
 })
 board.anisotropy=8
 k.phases(function typeface(){
   board.needsUpdate=true
   a.prints=board;a.locations=coords
   a.titles=new k.T.MeshBasicMaterial({map:board,vertexColors:true,alphaTest:.387,side:k.T.FrontSide})
   a.titles.userData.noShadow=true;a.titles.userData.prClose=true
 })
}
function assets(d){
 const {k,a,T}=d,rng=k.rng(19821913)
 if(a.noise)return
 const noise=k.tex(192,192,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   const lattice=[5,11,23,57].map(n=>{
      const a=Float32Array.from({length:n*n},()=>rng()-.5)
      const cell=new Uint16Array(192),next=new Uint16Array(192),mix=new Float32Array(192)
      for(let j=0;j<192;j++){
         const x=j*n/192,i=floor(x),t=x-i
         cell[j]=i;next[j]=(i+1)%n;mix[j]=t*t*(3-2*t)
      }
      return (x,z)=>{
         const i=cell[x],j=next[x],r=cell[z]*n,b=next[z]*n,u=mix[x],v=mix[z]
         return (1-v)*(a[r+i]+u*(a[r+j]-a[r+i]))+v*(a[b+i]+u*(a[b+j]-a[b+i]))
      }
   })
   for(let j=0;j<192;j+=4)k.phases(function satinGrain(){
     for(let i=j;i<j+4;i++)for(let u=0;u<192;u++){
        const at=(i*192+u)*4,x=u*PI/96,z=i*PI/96
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*87))+13*sin(x*27)
        buf[at+2]=126+135*lattice[0](u,i)+81*lattice[1](u,i)+56*lattice[2](u,i)+36*lattice[3](u,i)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace

 const imprint=k.tex(64,64,c=>{
   const halo=c.createRadialGradient(32,32,.043,32,32,31.8)
   halo.addColorStop(0,'rgba(0,0,0,.93)')
   halo.addColorStop(.39,'rgba(0,0,0,.73)')
   halo.addColorStop(1,'rgba(0,0,0,0)')
   c.fillStyle=halo;c.fillRect(0,0,64,64)
 })
 const light=k.tex(768,512,c=>{
   c.fillStyle='#efefef';c.fillRect(0,0,768,512)
   const s=256/86
   for(let f=0;f<6;f++){
     const stamps=decor[f].map(({x,z,w,d,rot})=>{
        const r=abs(sin(rot))>.5
        return [x,z,.284+(r?d:w)*.733,.284+(r?w:d)*.733]
     })
     for(let [x,u,z,v]of walls[f])stamps.push([avg(x,u),avg(z,v),.72+(u-x)*.709,.72+(v-z)*.709])
     for(let j=0;j<stamps.length;j+=6)k.phases(function pool(){
       if(!imprint.image||typeof c.drawImage!=='function')return
       c.save();c.translate(f%3*256,floor(f/3)*256)
       c.beginPath();c.rect(0,0,256,256);c.clip()
       for(let i=j;i<min(j+6,stamps.length);i++){
         const [x,z,w,d]=stamps[i]
         c.drawImage(imprint.image,(x-39-w)*s,(z+205-d)*s,w*2*s,d*2*s)
       }
       c.restore()
     })
   }
 })
 light.colorSpace=T.NoColorSpace
 // CC0 panels shared by URL with the University Club.
 const salon=k.tex(96,96,c=>{c.fillStyle='#947043';c.fillRect(0,0,96,96)})
 salon.anisotropy=8
 k.phases(function publish(){
   a.salon=salon
   if(typeof Image!=='undefined'){
      const img=new Image()
      img.decoding='async'
      img.onload=()=>{salon.image=img;salon.needsUpdate=true}
      img.src='./data/university-art.webp'
   }
   light.needsUpdate=noise.needsUpdate=true
   a.noise=noise;a.shade=light
 })
}
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,7,4)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    if(f<0){paint=f===-2?a.carved:f===-3?a.fine:d.zone?.coat||a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.feature:detail?layer.objects:layer.frame
    letter=layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.prColor===col&&g.prFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.prColor=col;g.prFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    let m=r<.043&&n<=8?-n:n
    if(!cylinders.has(m))cylinders.set(m,new T.CylinderGeometry(1,1,1,n,1,m<0))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(m),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function pane(x,y,z,w,h,s=0xfff9ee,ry=0,n=1){
    const i=round(x*2+y*.19+z*.383),j=round(y*.526+z*.18)
    image(x,y,z,w,h,i,-j,i+n,1-j,s,ry,0,d.zone?.window||a.windows)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)||(()=>{throw Error('Pierre label '+t)})()
    image(x,y,z,w,h,u/1024,v/1024,(u+L)/1024,(v+H)/1024,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0,rx=0){
    const [u,v,a,b]=plate(i)
    image(x,y,z,w,h,u/1024,v/1024,(u+a)/1024,(v+b)/1024,[0xffffff,16],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,pane,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items,draw,name=''){
 const item=items[0]
 d.k.instanceSet('Pierre · '+(name||ends[f]+' · '+item.kind),items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   if(draw)draw(model)
   else furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['stool','chair','banquet','round','sofa','club','lamp','urn','tray'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=[it.kind,it.n,it.w,it.d,it.y].join('.')
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())if(items.length>=3)k.phases(function copiesAt(){copies(d,f,items)})
 else others.push(...items)
 for(let j=0;j<others.length;j++)k.phases(function tableSetting(){furniture(d,others[j],f)})
}
// Clipped boxwood leaves. Each branch forks into broad medium green
// growth and pale new tips. Double-sided diamonds share a single buffer.
function boxwood(c,x,y,z,w,h,l,s=0){
 const {T,mat,add,O}=c
 const p=[[],[],[],[]]
 let seed=(914401+s*1703)|0
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
 O(x,y+.42*h,z,.384*w,.368*h,.37*l,0x34442a)
 O(x,y+.716*h,z,.287*w,.239*h,.276*l,0x3e542f)
 for(let j=0;j<46;j++){
    let a=j*2.399+.142*rand(),t=(j+.73)/47,r=.9*sqrt(max(0,1-(2*t-1)**2))
    for(let k=0;k<10;k++){
       let theta=a+1.62*k,v=h*(.031*rand()+.019*k+t*.827)
       const radius=r*.511*(.763+.277*rand())
       const X=x+w*radius*cos(a),Z=z+l*radius*sin(a),Y=y+v
       let len=.077+.062*rand(),q=.027+.021*rand()
       let u=X+cos(theta)*len,vv=Y+len*(.198+.847*rand()),b=Z+sin(theta)*len
       const m=avg(X,u),n=avg(Y,vv)+.017,o=avg(Z,b),dx=q*sin(theta),dz=-q*cos(theta)
       let n0=floor(fit((v/h*.583+rand()*.473)*4,0,3))
       p[n0].push(X,Y,Z,m+dx,n,o+dz,u,vv,b,u,vv,b,m-dx,n,o-dz,X,Y,Z)
    }
 }
 for(let i=0;i<p.length;i++){
    if(!p[i].length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p[i],3))
    g.computeVertexNormals()
    add(g,[0x36512c,0x48612e,0x567238,0x738542][i],mat.identity())
 }
}
// Exterior stone work. West looks over Fifth. Turn each face so +z
// is the outside normal, keeping mirrored windows correctly wound.
function border(c,[x,u,z,v],i,y,fn){
 const p=[[x,y,avg(z,v),-H],[avg(x,u),y,v,0],[u,y,avg(z,v),H],[avg(x,u),y,z,PI]][i]
 c.G(...p,()=>fn(i%2?u-x:v-z))
}
function frame(c,x,y,z,w,h,s,w0=.072,d=.052){
 const {B}=c
 for(let i of S){
    B(x+i*(w-w0)*.5,y,z,w0,h,d,s)
    B(x,y+i*(h-w0)*.5,z,w-2*w0,w0,d,s)
 }
}
function floorline(c,w,y,p,r,s){
 c.B(0,y,p*.45,w+.11,r,p*1.137,s)
}
function mullions(d,x,y,w,h,z=0,s=cast,n=2,expense=true){
 const {B,pane}=d.c
 if(d.near)B(x,y,z+.023,w+.138,h+.122,.062,0x5b564d)
 pane(x,y,z+.065,w,h,0xfff8ea,0,n)
 if(!d.near)return
 if(n>1)for(let j=1;j<n;j++)B(x+w*(j/n-.5),y,z+.085,.128,h+.068,.096,s)
 if(expense){
    B(x,y+.146,z+.094,w,.066,.057,s)
    B(x,y-.5*h-.067,z+.082,w+.26,.103,.186,granite)
 }
}
function baluster(d,w,y,z,r=1.051,rich=false){
 const {B,band}=d.c
 const gates=ceil(w/(r*3.013))
 if(!d.near){
    B(0,y+.067*r,z,w+.05,.153*r,.257*r,terra)
    B(0,y+.888*r,z,w+.04,.166*r,.256*r,buff)
    if(d.far)return
    for(let j=0;j<=gates;j++)B((j/gates-.5)*w,y+.453*r,z,.301*r,.767*r,.241*r,bone)
    return
 }
 for(let [h,t,p,s]of [[-.052,.166,.247,bone],[.084,.121,.188,cream],[.814,.137,.261,shell],[.923,.096,.304,buff]])
    B(0,y+h*r,z,w+.057,t*r,p*r,s)
 for(let j=0;j<=gates;j++){
    const x=(j/gates-.5)*w
    B(x,y+.433*r,z,.298*r,.858*r,.309*r,terra)
    if(d.far)continue
    B(x,y+.885*r,z,.437*r,.208*r,.418*r,buff)
    if(rich)B(x,y+.433*r,z+.176*r,.183*r,.49*r,.053,cream)
 }
 if(d.far)return
 const n=ceil(w/gates/(r*.246))
 for(let i=0;i<gates;i++)for(let j=1;j<n;j++){
    const x=w*((i+j/n)/gates-.5)
    B(x,y+.429*r,z,.114*r,.727*r,.105*r,buff)
    if(rich){
       B(x,y+.284*r,z,.153*r,.204*r,.163*r,bone)
       B(x,y+.675*r,z,.148*r,.102*r,.143*r,ivory)
    }
 }
}
function dentils(d,w,y,z,r=.391,deep=true){
 const {B}=d.c
 B(0,y,z-.079,w,.318,.231,terra)
 if(!d.near)return
 const n=round(w/r)
 for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    B(x,y-.016,z+.048,r*.438,.28,.227,shell)
    if(deep){
       B(x,y+.125,z+.11,r*.553,.118,.317,ivory)
       B(x,y-.194,z-.013,r*.29,.173,.197,bone)
    }
 }
}
function arcLight(d,x,y,z,r,h,s=sea,n=3){
 const {B,arc,fan,pane,R}=d.c
 if(!d.near){
    if(d.far){
       pane(x,y-.5*h+r*.324,z+.05,2*r,h+r*.664,0xdcccbc)
       return
    }
    pane(x,y-.5*h,z+.069,2*r-.042,h,0xfff2e0)
    fan(x,y,z+.071,r,[0x43525b,4],8)
    return
 }
 B(x,y-.5*h,z-.019,2*r,h,.084,coal)
 pane(x,y-.5*h,z+.035,2*r-.091,h-.053,0xfff2e0,0,n)
 fan(x,y,z+.018,r,[0x42515c,4])
 arc(x,y,z+.073,r-.036,r+.054,.159,s,d.far?7:12)
 if(d.far)return
 for(let i=1;i<n;i++){
    const u=r*(2*i/n-1)
    let top=sqrt(max(0,r*r-u*u))-.022
    B(x+u,y+.5*(top-h),z+.083,.053,top+h,.079,cast)
 }
 for(let i of S)B(x+i*r,y-.5*h,z+.065,.094,h+.057,.166,s)
 B(x,y-.5*h,z+.109,r*2,.053,.06,s)
 B(x,y,z+.075,r*2,.074,.078,s)
 B(x,y-h-.051,z+.044,r*2+.281,.13,.187,terra)
}

// DCP prisms, in metres. Keep the asymmetric returns at the back of the
// guest wings. The highest balcony has clipped corners, not a square hip.
const tiers=[
 [16.3,33.6,[[98.324,-181.043],[122.765,-181.039],[122.767,-199.023],[107.132,-198.998],[107.126,-204.912],[90.219,-204.918],[90.2,-193.059],[72.502,-193.045],[72.497,-204.929],[54.826,-204.918],[54.827,-199.762],[40.433,-199.765],[40.417,-180.796],[64.165,-180.788],[64.144,-174.54],[98.34,-174.537]]],
 [33.6,48.8,[[98.324,-181.043],[122.765,-181.039],[122.767,-199.023],[90.207,-199.019],[90.2,-193.059],[72.502,-193.045],[72.497,-204.929],[54.826,-204.918],[54.827,-199.762],[40.433,-199.765],[40.417,-180.796],[64.165,-180.788],[64.144,-174.54],[98.34,-174.537]]],
 [48.8,59.1,[[98.324,-181.043],[107.114,-181.043],[107.132,-198.998],[105.456,-199.007],[105.455,-196.607],[92.066,-196.608],[92.089,-199.021],[90.207,-199.019],[90.2,-193.059],[72.502,-193.045],[72.514,-199.744],[54.827,-199.762],[54.812,-180.793],[64.165,-180.788],[64.144,-174.54],[98.34,-174.537]]],
 [59.1,69.9,[[98.324,-181.043],[107.114,-181.043],[107.125,-193.038],[72.502,-193.045],[72.514,-199.744],[54.827,-199.762],[54.812,-180.793],[64.165,-180.788],[64.144,-174.54],[98.34,-174.537]]],
 [69.9,72.4,[[98.335,-193.038],[64.161,-193.053],[64.158,-192.048],[59.389,-192.044],[59.391,-186.572],[64.161,-186.576],[64.144,-174.54],[98.34,-174.537]]],
 [72.4,140.4,[[98.335,-193.038],[64.161,-193.053],[64.144,-174.54],[98.34,-174.537]]],
 [140.4,147.7,[[98.327,-188.334],[96.856,-188.357],[92.954,-191.107],[92.957,-193.052],[70.222,-193.063],[70.22,-191.499],[65.623,-188.467],[64.145,-188.485],[64.149,-178.797],[65.611,-178.808],[69.295,-176.242],[69.3,-174.543],[92.939,-174.539],[92.929,-176.387],[96.985,-178.878],[98.331,-178.889]]]
]
const tower=[64.149,98.331,-193.047,-174.537],crownX=avg(tower[0],tower[1]),crownZ=avg(tower[2],tower[3])
function edges(c,points,callback){
 for(let i=0;i<points.length;i++){
    let [x,z]=points[i],[u,v]=points[(i+1)%points.length]
    const dx=u-x,dz=v-z,w=hypot(dx,dz)
    if(w<.35)continue
    c.G(avg(x,u),0,avg(z,v),atan2(-dz,dx),()=>callback(w,i,dx,dz,x,z))
 }
}
function prism(c,[y,h,p],s=brick){
 const {T,slab,add,mat}=c
 const vertex=[],idx=T.ShapeUtils.triangulateShape(p.map(t=>new T.Vector2(...t)),[])
 for(let i=0;i<p.length;i++){
    let [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    slab([x,y,z],[u,y,v],[u,h,v],[x,h,z],s)
    vertex.push(x,h,z)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertex,3))
 g.setIndex(idx.flat());g.computeVertexNormals()
 add(g,grit,mat.identity())
}
const baked=[0xc0b3a3,7]
function quoin(d,x,y,z,w,h,big=0){
 const {c,near,far}=d
 const {B}=c
 if(far)return
 B(x,y+h*.5,z,w,h,.181,limestone)
 if(!near)return
 let n=round(h/(big?.597:.516)),s=h/n
 for(let j=0;j<n;j++){
    const t=j%2?.79:1
    B(x,y+s*(j+.5),z+.123,w*t,s-.038,.096,limestone)
 }
}
function openings(d,i,j){
 const {c,near,far}=d,{B,pane}=c
 c.use(-1)
 const [lo,hi,path]=tiers[i]
 const floorCount=[5,4,3,3,1,17,1][i],at=i===5?130.736:hi
 const H=(at-lo)/floorCount
 if(j===0)prism(c,tiers[i],i===6?limestone:baked)
 if(i===6)return
 edges(c,path,(w,k,dx,dz,x,z)=>{
    const front=dz>10&&abs(x-40.42)<.11
    const south=dx>33.7&&abs(z+174.54)<.072
    const west=i===5&&dz>0
    let bays=round(w/(front||west?6.011:i===5?4.873:3.814))
    if(w<3.3||i===4)bays=0
    if(south)bays=2
    if(!j&&i!==4){
       if(i===5||i===3||i===0&&front){
          floorline(c,w,lo+.216,.172,.329,wash)
          floorline(c,w,lo+.419,.294,.112,limestone)
       }
       if(w>6.647&&!(i===5&&south)){
          const ht=i===5?at-lo-.192:hi-lo-.18
          for(let t of S){
             let u=t*(w*.5-.46)
             if(front||west||i===5&&dx<0)quoin(d,u,lo+.088,.102,.929,ht,1)
             else if(!far)B(u,lo+.09+ht*.5,.069,.614,ht,.129,wash)
          }
       }
       if(south)for(let t of S){
          B(t*10.672,avg(at,lo),.112,.594,at-lo-.036,.239,limestone)
          if(!far)B(t*9.688,avg(at,lo),.044,.122,at-lo-.038,.098,wash)
       }
       if(i<4&&w>6.993&&(front&&i===2||w>13.2&&dz<-.2&&i===1||i===0&&k===4||i===3&&!south)){
          floorline(c,w,hi-.147,.391,.319,limestone)
          if(!far)floorline(c,w,hi-.542,.219,.361,wash)
          if(near)floorline(c,w,hi-.362,.337,.088,carve)
       }
       if(i===4&&w>12){
          floorline(c,w,hi-.532,.217,.413,limestone)
          floorline(c,w,hi-.261,.372,.226,wash)
       }
    }
    if(i===4){
       if(w>10)floorline(c,w,hi-.287,.489,.372,limestone)
       return
    }
    for(let row=j;row<min(j+4,floorCount);row++){
       let y=lo+(row+.544)*H
       const s=(u,b=1.83,n=1)=>{
          const h=front&&i===0&&row===0?2.499:min(2.154,H*.601)
          const rich=front&&i<3||i===5&&row>14
          const side=front||west||i===5&&dx<0
          pane(u,y,.182,b,h,0xfff5ec,0,n)
          if(near){
             B(u,y,.069,b+.184,h+.163,.154,0x574f4c)
             if(n>1)B(u,y,.238,.102,h+.156,.149,ashlar)
             if(side){
                B(u,y+.193,.236,b,.082,.079,pewter)
                B(u,y-h*.5-.098,.154,b+.317,.169,.344,limestone)
                if(rich||row%4===0)B(u,y+h*.5+.131,.164,b+.386,.207,.389,limestone)
             }
          }else if(!far&&(side||n>1)){
             B(u,y-h*.5-.087,.146,b+.273,.148,.216,limestone)
          }
       }
       if(south){
          for(let t of S){s(t*14.328,1.267);s(t*11.72,.951)}
          continue
       }
       for(let q=0;q<bays;q++){
          let u=(q+.5-bays*.5)*w/bays
          let pair=front||west||(i===5&&dx<0)||w/bays>4.21
          s(u,pair?min(w/bays*.617,2.621):min(w/bays*.519,1.713),pair?2:1)
       }
    }
 })
}
function crest(d,i,lo){ 
 const {c,near,far}=d,{B,band,pane,R,orb,arc}=c
 c.use(-1)
 border(c,tower,i,0,w=>{
    const n=i%2?7:3
    if(!lo){
    for(let [y,h,t,s]of [[130.702,.51,.396,wash],[130.966,.144,.591,limestone],[132.806,.412,.718,limestone],[133.142,.207,.276,wash],[139.46,.713,.318,limestone],[140.083,.357,.668,wash],[140.333,.199,.799,limestone]])
       if(!far||t>.56)floorline(c,w,y,t,h,s)
    if(!far)dentils(d,w,139.813,.485,.643,false)
    }
    for(let j=lo;j<min(lo+3,n);j++){
       let x=w*(j+.5-n*.5)/n,b=w/n
       let r=1.127*(n===3?1:.836)
       pane(x,136.071,.213,2*r,4.427,0xfff5e8,0,2)
       if(!far){
          B(x,136.219,.115,2*r+.26,4.883,.127,strata)
          B(x,136.226,.258,.107,4.678,.104,wash)
          B(x,136.431,.263,2*r,.093,.113,ashlar)
          B(x,137.962,.284,2*r,.097,.119,limestone)
          B(x,138.563,.286,2*r+.798,.219,.611,limestone)
          for(let y of [131.681,136.067])for(let t of S){
             B(x+t*b*.374,y,.079,y<132?.443:.648,y<132?1.286:6.291,.216,limestone)
          }
          B(x,131.783,.184,2*r+.022,.921,.179,wash)
          if(near){
             B(x,131.788,.279,2*r-.193,.691,.179,limestone)
             for(let t of S)for(let h of [133.352,138.716]){
                B(x+t*b*.374,h,.242,1.136,.326,.439,ashlar)
                B(x+t*b*.374,h+.243,.174,.773,.187,.403,wash)
             }
          }
       }
    }
 })
}

// Chamfered two-storey apartment with a standing-seam hipped crown.
// Each roof rib follows its own hip. Oval copper lucarnes rise from it.
function lucarne(d,x,y,z,r){
 const {c,near,far}=d,{G,B,arc,R,O,band}=c
 G(x,y,z,0,()=>{
    R(0,.164,-.811,0,.164,.209,r*.761,sea,10)
    R(0,.164,.226,0,.164,.322,r*.661,blackout,10)
    if(!near)return
    arc(0,.164,.426,r*.651,r*.839,.359,copper,14,0,tau)
    B(0,.159,.402,r*1.354,.074,.1,copper)
    R(0,.163-r*.644,.404,0,.168+r*.644,.404,.046,copper)
    B(0,.963,.153,.243,.326,.49,copper)
    O(0,1.141,.256,.184,.253,.128,copper)
    for(let s of S){
       B(s*.881,-.025,.148,.366,.296,.414,copper,0,0,.18*s)
       if(near)O(s*.947,.247,.193,.196,.263,.275,copper)
    }
 })
}
function mansard(d,i){
 const {c,far,near}=d,{G,B,O,R,band,pane,slab,arc}=c
 c.use(-1)
 const [base,upper,p]=tiers[6],apex=156.865
 const plateau=155.703,top=[]
 for(let [x,z] of p)top.push([crownX+(x-crownX)*.581,crownZ+(z-crownZ)*.217])
 if(!i){
    prism(c,[plateau,apex-.504,top],copper)
    B(crownX,apex-.252,crownZ,18.991,.504,3.918,copper)
    for(let s of S)B(crownX+s*8.339,apex+.314,crownZ,1.08,.746,1.747,sea)
 }
 for(let j=i;j<p.length;j+=4){
    const [x,z]=p[j],[u,v]=p[(j+1)%p.length],[a,b]=top[j],[e,h]=top[(j+1)%p.length]
    const dx=u-x,dz=v-z,W=hypot(dx,dz)
    const angle=atan2(-dz,dx)
    const R0=[x,upper-.124,z],R1=[u,upper-.124,v],R2=[e,plateau+.101,h],R3=[a,plateau+.101,b]
    slab(R0,R1,R2,R3,[0x64867f,1])
    R(x,upper-.06,z,a,plateau+.12,b,.101,copper,5)
    if(near){
       let count=ceil(W/.784),cs=cos(angle),sn=sin(angle)
       for(let k=1;k<count;k++){
          const t=k/count
          R(x+t*dx+sn*.042,upper-.035,z+t*dz+cs*.042,a+t*(e-a),plateau+.091,b+t*(h-b),.047,copper,5)
       }
    }
    G(avg(x,u),0,avg(z,v),angle,()=>{
       floorline(c,W,147.532,.37,.458,limestone)
       if(!far){
          floorline(c,W,146.973,.194,.357,wash)
          floorline(c,W,147.743,.479,.155,copper)
       }
       const n=W>18?3:W>3?1:0
       for(let k=0;k<n;k++){
          let u=W*((k+.5)/n-.5)
          pane(u,143.625,.242,2.211,4.311,0xfffdf8,0,2)
          if(!far){
             B(u,143.672,.083,2.488,4.758,.192,strata)
             B(u,143.136,.312,2.198,.139,.133,cream)
             for(let t of S){
                B(u+t*1.648,143.648,.197,.533,5.998,.469,limestone)
                B(u+t*1.624,146.416,.146,.787,.379,.681,wash)
             }
             B(u,146.106,.211,2.998,.298,.591,limestone)
             B(u,143.717,.33,.107,4.509,.16,wash)
             if(near)arc(u,145.242,.239,.956,1.178,.328,ashlar,11)
          }
          let tx=(a+e)*.5,ty=(b+h)*.5
          let lateral=sin(angle)*(avg(x,x+dx)-tx)+cos(angle)*(avg(z,z+dz)-ty)
          lucarne(d,u*.819,150.097,-lateral*.264,.967)
       }
    })
    if(near&&W>1.42){
       B(x,147.644,z,.949,.668,.944,wash)
       band(x,148.196,z,.264,.707,limestone,7)
       O(x,148.651,z,.393,.479,.397,copper)
       R(x,148.958,z,x,149.618,z,.072,copper,5)
       O(x,149.692,z,.168,.171,.161,copper)
    }
 }
}

// Thirty-metre west frontage. Three tall glazed lunettes between two
// lower rectangular end bays. East 61st Street has the primary marquee.
function pedestal(d,i){
 const {c,far,near}=d,{G,B,R,O,band,panel}=c
 c.use(-1)
 if(!i){
    panel(hotel,14.322,3.956,limestone)
    if(!near)panel([A+.037,E-.026,N+.037,D-.026],5.813,13.104,limestone)
 }
 border(c,hotel,i,0,w=>{
    let plain=i===1||i===2
    if(plain||!near){
       B(0,5.892,-.041,w,13.162,.082,wash)
    }else{
       B(0,8.455,-.063,w,8.883,.126,limestone)
       let center=i===0?door-Z:X-Xs
       for(let t of S){
          let a=t*w*.5,b=center+t*(i===0?1.213:1.312)
          B(avg(a,b),1.679,-.056,abs(a-b),4.827,.112,limestone)
       }
       B(center,3.486,-.058,i===0?2.514:2.767,1.141,.196,wash)
    }
    if(far){
       B(0,4.114,.109,w+.113,.381,.248,limestone)
       B(0,15.971,.108,w+.502,.618,.877,limestone)
       return
    }
    for(let [y,t,r,m]of [[-.132,.809,.069,strata],[.413,.227,.131,wash],[3.793,.274,.218,limestone],[4.047,.171,.297,ashlar],[4.264,.287,.229,wash],[14.331,.259,.261,wash],[14.641,.21,.394,limestone],[15.091,.652,.284,wash],[15.859,.274,.541,limestone],[16.178,.351,.687,ashlar]]){
       if(y<1&&!plain&&near){
          let center=i===0?door-Z:X-Xs,radius=i===0?1.243:1.417
          for(let s of S){
             let a=s*w*.5,b=center+s*radius
             B(avg(a,b),y,r*.472,abs(a-b),t,r,m)
          }
       }else floorline(c,w,y,r,t,m)
    }
    if(plain)return
    dentils(d,w,15.581,.382,.467,false)
    if(!i){
       baluster(d,w-.323,16.429,.483,1.107,true)
       for(let t of S)for(let j=0;j<2;j++){
          let x=(w*.5-.451-j*1.49)*t
          B(x,16.91,.386,.974,1.135,.973,wash)
          band(x,17.586,.387,.341,.348,limestone,9)
          O(x,18.059,.386,.447,.586,.445,limestone)
          band(x,18.594,.385,.378,.162,ashlar,9)
          O(x,18.928,.384,.218,.267,.227,wash)
       }
    }
    if(i===3){
       for(let x of [-32.746,.189,33.561])G(x,0,0,0,()=>baluster(d,x<0?15.314:x>1?13.968:15.567,16.368,.068,.991))
    }
 })
}
function beaux(d,i,j){
 const {c,far,near}=d,{B,R,O,G,pane,arc,fan,band,text}=c
 c.use(-1)
 border(c,hotel,i,0,w=>{
   const side=i===1||i===2,n=!i?5:i===3?13:i===1?16:6
   const b=w/n,x=(j-(n-1)*.5)*b
   const square=side||j===0||j===n-1||i===3&&abs(j-6)!==1&&abs(j-6)!==0
   const portal=(!i&&!j)||(i===3&&j===6)
   G(x,0,0,0,()=>{
      if(!portal||!near){
         if(near)mullions(d,0,2.022,!i?1.92:2.204,2.416,.112,pewter,!i?3:2,true)
         else pane(0,1.941,.138,1.912,2.39,0xfff8f4,0,2)
         if(!far&&!side){
            frame(c,0,1.997,.221,2.338,2.811,wash,.17,.201)
            B(0,.518,.222,2.583,.174,.316,limestone)
            if(near){
               for(let t of S)B(t*.632,1.998,.273,.043,2.416,.055,pea)
               for(let y of [.961,1.319,2.697])B(0,y,.253,2.069,.061,.041,pewter)
            }
         }
      }
      if(side){
         for(let y of [6.158,10.968])mullions(d,0,y,2.122,3.114,.091,pea,2,near)
         return
      }
      if(square){
         const h=5.942
         if(!far)mullions(d,0,8.092,2.591,h,.107,pea,3)
         else pane(0,8.096,.172,2.671,h,0xfff3df,0,3)
         if(!far){
            frame(c,0,8.112,.209,2.921,h+.438,limestone,.21,.323)
            B(0,11.536,.227,3.483,.306,.499,limestone)
            B(0,12.736,.048,2.701,1.519,.221,wash)
            if(near){
               frame(c,0,12.767,.187,2.189,1.039,ashlar,.126,.134)
               O(0,12.768,.222,.436,.452,.193,limestone)
               for(let j=-3;j<=3;j++)B(0,8.303+.779*j,.22,2.552,.046,.042,pea)
            }
         }
      }else{
         arcLight(d,0,10.947,.194,1.73,6.341,pea,5)
         if(!far){
            arc(0,10.943,.246,1.828,2.179,.314,limestone,14)
            for(let s of S)B(s*2.008,7.803,.229,.391,6.419,.384,limestone)
            B(0,13.015,.287,.436,.971,.38,ashlar)
            if(near){
               arc(0,10.925,.421,2.054,2.127,.096,ashlar,17)
               for(let j=1;j<8;j++)B(0,4.638+j*.782,.273,3.469,.049,.059,pea)
               for(let j=1;j<7;j++){
                  let t=PI*j/7
                  R(0,10.948,.294,1.683*cos(t),10.951+1.683*sin(t),.307,.028,pea,5)
               }
            }
         }
      }
      if(!far){
         for(let s of S){
            let x=(b*.5-.386)*s
            B(x,9.334,.237,.607,9.603,.403,limestone)
            for(let [y,h,k,m]of [[4.781,.91,.817,wash],[5.269,.138,.851,ashlar],[13.845,.224,.761,wash],[14.205,.521,.92,limestone]]){
               if(near||h>.449)B(x,y,.289,k,h,.526,m)
            }
         }
      }
   })
 })
}
function tiled(d,side){
 const {c}=d,{slab}=c
 const [a,b,z,v]=side?[34.933,A,door-2.786,door+2.779]:[Xs-8.439,Xs+8.441,N-3.483,N]
 const p=(x,z)=>[x,grade(x,z)+.044,z]
 let n=side?6:14,m=side?6:4
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    let x=a+(b-a)*j/n,X=a+(b-a)*(j+1)/n,u=z+(v-z)*i/m,f=z+(v-z)*(i+1)/m
    slab(p(x,u),p(x,f),p(X,f),p(X,u),chess)
 }
}

// Surveyed sidewalk ends 2.5 m short of the Fifth facade at Perrine
// and 1.2 m short of the E60 portico. Keep the paving grade continuous.
function threshold(x,z){
 if(x>37.266&&x<A&&z>N&&z<core[3])return true
 if(x>core[0]&&x<wing[1]&&z>=core[3]&&z< -142.422)return true
 return false
}
function apron(d){
 const {c}=d,{slab}=c
 c.use(-1)
 const run=(a,b,z,v,n)=>{
    const p=(x,z)=>[x,grade(x,z)+.019,z]
    let longitudinal=b-a>v-z
    for(let j=0;j<n;j++){
       const l=longitudinal?a+j*(b-a)/n:a,r=longitudinal?a+(j+1)*(b-a)/n:b
       const w=longitudinal?z:z+j*(v-z)/n,U=longitudinal?v:z+(j+1)*(v-z)/n
       slab(p(l,w),p(l,U),p(r,U),p(r,w),[0xb5ada2,9])
    }
 }
 run(37.266,A,N,-144.102,28)
 run(A,wing[1],-144.102,-142.422,31)
}

function scrolled(c,x,y,z,w,s=false){
 const {R,O,B}=c
 B(x,y-.012,z,w,.037,.042,gilt)
 for(let t of S){
    let a=x+t*.053,b=y+.211
    for(let j=1;j<=11;j++){
       let p=(1-j/11)*5.072-.148
       let r=.175*(1-.696*j/11)
       let u=x+t*(w*.292+r*cos(p)),v=y+.135+r*sin(p)
       R(a,b,z,u,v,z,.018,j%2?brass:gilt,4)
       a=u;b=v
    }
    if(s)O(a,b,z,.035,.038,.041,pale)
 }
}
function shield(c,x,y,z,r,letter){
 const {G,B,O,R,arc,text,jewel}=c
 G(x,y,z,0,()=>{
    R(0,0,0,0,0,.116,r,brass,8)
    R(0,0,.117,0,0,.163,r*.828,gold,8)
    text(letter,0,-.036,.168,r*.811,r*1.006,0,cream)
    for(let s of S){
       for(let t of S){
          let a=PI*.254*t
          jewel(r*s*cos(a),r*sin(a),.103,r*.246,r*.28,.111,pale)
       }
       R(0,-r*1.266,.061,s*r,-r*.409,.08,.038,gilt)
       R(s*r*.756,r*.771,.071,s*r*.469,r*1.187,.058,.043,gilt)
    }
    B(0,1.172*r,.069,1.229*r,.113,.124,brass)
    for(let i=-2;i<=2;i++)jewel(i*.234*r,r*1.387,.064,r*.101,r*.283,.061,gilt)
 })
}
function doors(d,side){
 const {c,near,far}=d,{B,R,G,O,pane,band,text,arc,jewel}=c
 c.use(-1)
 if(far)return
 const X=side?A:Xs,Z=side?door:N,Y=side?-H:PI
 if(near)tiled(d,side)
 G(X,lobby,Z,Y,()=>{
    const radius=side?1.197:1.257
    if(!near){
       B(0,1.486,.242,2.909,2.833,.294,strata)
       pane(0,1.393,.407,2.51,2.747,0xcaac88,0,2)
    }
    for(let s of S){
       B(s*(radius+.196),1.406,.116,.469,2.981,.481,side?polished:wash)
       B(s*radius,1.453,.222,.102,2.973,.334,brass)
       B(s*(radius+.067),1.381,.343,.048,2.782,.061,pale)
       if(!side){
          B(s*1.898,1.712,.112,.763,3.634,.317,ashlar)
          B(s*2.285,1.638,.268,.231,3.408,.531,strata)
          B(s*2.281,3.323,.311,.416,.198,.598,limestone)
          B(s*3.108,1.654,.179,1.172,.432,.117,bronzeBlack)
          if(!near)continue
          text('The Pierre',s*3.112,1.66,.247,.962,.187,0,sign)
          frame(c,s*3.102,1.654,.245,1.105,.347,gilt,.017,.024)
          for(let i=0;i<9;i++){
             let y=.193+i*.348
             for(let t of S){
                R(s*1.891+t*.303,y,.31,s*1.884-t*.303,y+.354,.331,.025,gilt,5)
                O(s*1.899+t*.213,y+.174,.319,.059,.081,.043,brass)
             }
             jewel(s*1.887,y+.201,.344,.087,.145,.066,gold)
          }
       }
    }
    B(0,2.823,.177,radius*2+.691,.224,.447,side?polished:limestone)
    B(0,2.653,.183,radius*2+.191,.096,.497,gilt)
    if(!near)return
    if(side){
       B(0,3.272,.167,3.811,.643,.219,limestone)
       text('Perrine',0,3.338,.291,1.366,.277,0,0x806041)
       text('THE PIERRE',0,3.116,.294,.772,.093,0,0x674334)
       for(let s of S){
          B(s*1.144,1.221,-.476,.059,2.441,1.316,d.a.clear)
          for(let k of [-1,0,1])B(s*1.139,1.243+k*1.171,-.493,.084,.071,1.371,brass)
          B(s*1.141,1.211,-1.142,.079,2.462,.074,brass)
       }
       B(0,.012,0,2.571,.024,.723,brass)
       return
    }
    B(0,3.267,.157,3.823,.768,.363,ashlar)
    shield(c,0,3.274,.338,.366,'P')
    for(let s of S)for(let t of S)for(let j=1;j<=4;j++){
       let x=s*(.452+j*.239),y=3.311+t*.151
       R(x-.123,y-.131,.343,x+.119,y+.127,.362,.016,brass,5)
       R(x+.119,y-.127,.343,x-.121,y+.128,.364,.017,gilt,5)
       jewel(x,y,.372,.041,.082,.054,gold)
    }
    // Revolving brass drum. Two wings held open along the walked axis.
    band(0,.014,-.381,1.43,.026,bronze,24)
    band(0,.027,-.386,1.349,.013,[0x282220,9],24)
    band(0,2.647,-.381,1.428,.17,brass,28)
    band(0,2.539,-.381,1.428,.071,gilt,28)
    band(0,2.496,-.381,1.291,.026,luminous,28)
    for(let s of S){
       for(let q=-3;q<3;q++){
          const a=q*.28,b=a+.28
          let x=s*1.384*cos(a),z=1.384*sin(a)-.381,u=s*1.384*cos(b),v=1.384*sin(b)-.381
          B(avg(x,u),1.276,avg(z,v),.033,2.443,hypot(x-u,z-v),d.a.clear,atan2(u-x,v-z))
          for(let y of [.176,1.131,2.436])R(x,y,z,u,y,v,.031,brass,6)
          B(x,1.286,z,.043,2.497,.049,brass)
       }
       B(s*.927,1.256,.591,.063,2.499,.061,gilt)
       B(s*.944,1.276,-.411,.037,2.436,1.994,d.a.clear)
       for(let h of [.181,1.122,2.436])B(s*.947,h,-.411,.046,.043,1.994,brass)
    }
    for(let s of S){
       let x=s*4.921
       B(x,.334,.884,.761,.768,.763,ashlar)
       B(x,.703,.884,.801,.06,.796,limestone)
       B(x,.749,.884,.691,.033,.681,ink)
       O(x,.792,.881,.369,.174,.331,pine)
       R(x,.781,.886,x,2.287,.901,.048,walnut,7)
       c.use(-3)
       boxwood(c,x,1.816,.89,1.298,1.062,1.287,s)
       c.use(-1)
    }
 })
}
function marquee(d){
 const {c,near}=d,{B,G,O,R,band,text}=c
 c.use(-1)
 G(Xs,lobby,N,PI,()=>{
    const w=16.247
    B(0,3.851,1.891,w,.283,3.841,bronzeBlack)
    B(0,3.684,1.89,w-.198,.071,3.763,0xeedcc7)
    for(let [y,h,x,z,s] of [[3.611,.109,w+.17,3.882,gilt],[3.812,.317,w+.17,3.828,0xf4eee8],[4.069,.184,w+.238,3.893,bronzeBlack],[4.273,.137,w+.341,3.953,black]]){
       B(0,y,z,x,h,.151,s)
       for(let t of S)B(t*x*.5,y,z*.5,.14,h,z,s)
    }
    for(let t of S)for(let x of [2.806,7.369]){
       R(t*x,4.181,3.546,t*x,6.83,.36,.042,bronze,6)
       if(near){
          R(t*x,6.812,.114,t*x,6.821,.418,.137,gilt,9)
          O(t*x,6.821,.429,.159,.149,.109,bronze)
       }
    }
    if(!near)return
    c.use(-2)
    text('The Pierre',0,3.829,3.909,2.113,.268,0,0xb28d51)
    shield(c,0,4.447,3.942,.188,'P')
    for(let j=-25;j<=25;j++){
       let x=j*.308
       B(x,4.178,3.917,.143,.164,.117,gold)
       if(j%2===0)band(x,3.612,3.346,.074,.121,luminous,8)
    }
    for(let j=-14;j<=14;j++)scrolled(c,j*.559,4.332,3.951,.541)
    for(let j=-9;j<=9;j++)for(let z of [.676,2.701]){
       let x=j*.791
       band(x,3.649,z,.054,.129,brass,6)
       band(x,3.547,z,.071,.099,bright,7)
    }
    for(let t of S){
       B(t*5.7,3.302,1.242,1.177,.109,2.211,pewter)
       B(t*5.7,3.234,1.243,1.021,.089,2.051,bright)
       for(let i=0;i<6;i++)B(t*5.699,3.186,.381+i*.343,1.059,.043,.031,brass)
    }
 })
}

// McKim, Mead & White. White rusticated first storey and oversailing
// copper cornice. Projecting balconies sit on carved console brackets.
function banner(d,x,z,rot,kind){
 const {c}=d,{R,B,slab,G,O}=c
 G(x,0,z,rot,()=>{
    R(0,8.041,.786,0,13.498,4.719,.059,black,8)
    O(0,13.566,4.763,.116,.119,.119,gilt)
    const pt=(i,j)=>{
       let t=i/8,a=j/13
       return [t*(-1.39-.433*sin(t*5.221+a))+.166*sin(8.713*t+1.793*a),
          13.367-2.994*a-.926*t+.218*cos(t*4.114+a),4.591+1.047*t-1.763*a+.247*sin(t*9.841+.247*a)]
    }
    for(let i=0;i<8;i++)for(let j=0;j<13;j++){
       const col=kind===0?(i<4&&j<7?blue[0]:j%2?0xf8efe5:0xac2128):kind<0?blue[0]:grape[0]
       slab(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),col)
       if(kind===0&&i<4&&j<7&&d.near){
          const q=pt(i+.531,j+.499)
          B(...q,.048,.049,.048,white)
       }
    }
 })
}
function clubBody(d){
 const {c,near,far}=d,{B,G,panel}=c
 c.use(-1)
 panel(core,14.252,30.096,ashlar)
 panel(wing,12.551,26.698,ashlar)
 panel([85.127,100.967,-171.226,archZ-archR+.014],8.531,19.538,ashlar)
 panel([99.112,100.946,-171.212,-153.978],8.521,19.569,ashlar)
 for(let [r,a,b,s]of [
    [[42.093,78.563,-166.715,-148.143],29.21,32.876,limestone],
    [[45.152,78.531,-148.157,-146.913],29.248,32.94,wash],
    [[53.028,81.647,-170.471,-158.541],29.251,32.927,ashlar],
    [[68.061,78.267,-166.342,-160.962],32.828,35.938,wash],
    [[72.041,75.237,-172.926,-168.451],29.212,37.688,limestone],
    [[73.614,80.823,-166.44,-160.821],35.908,37.709,limestone]]){
    panel(r,avg(a,b),b-a,s)
    if(!far){
       panel([r[0]-.072,r[1]+.073,r[2]-.051,r[3]+.069],b+.033,.143,copper)
    }
 }
 if(!far){
    for(let i=0;i<17;i++)B(46.997+i*1.833,31.16,-146.836,1.396,2.511,.19,sea)
    for(let j=0;j<8;j++)B(41.994,31.103,-149.414-2.191*j,.176,2.536,1.543,sea)
    for(let j=0;j<8;j++){
       let x=55.68+2.054*j
       B(x,33.358,-160.318,1.549,.844,3.894,grit,0,.251)
       B(x,33.886,-162.227,1.422,.631,.823,strata)
    }
 }
}
function clubBand(d,i){
 const {c,near,far}=d,{B,G,pane}=c
 c.use(-1)
 const face=i<4?core:wing,j=i%4
 const tall=i<4,rich=i===0||i===1||i===5
 border(c,face,j,0,w=>{
    for(let [y,h,z,s]of [[-.131,.887,.233,strata],[.451,.309,.257,wash],[.763,.359,.12,ashlar],[7.269,.186,.243,limestone],[7.694,.553,.291,wash],[8.073,.217,.538,ashlar],[14.969,.206,.169,wash],[21.829,.309,.388,limestone],[22.133,.209,.459,ashlar],[25.287,.367,.251,wash],[25.761,.406,.497,ashlar],[26.819,.374,.744,limestone],[27.273,.526,1.164,ashlar],[27.722,.387,1.21,copper],[28.199,.588,.967,sea],[28.644,.531,.882,copper],[29.017,.274,1.137,copper]]){
       if(!tall&&y>25.9||far&&z<.443)continue
       floorline(c,w,y,z,h,s)
    }
    if(!far&&rich){
       for(let t of S)quoin(d,t*(w*.5-.553),.966,.145,1.18,tall?24.341:21.072,true)
       if(tall){
          dentils(d,w,26.089,.579,.378,false)
          const n=round(w/1.073)
          for(let k=0;k<n;k++){
             let u=(k+.5-n*.5)*w/n
             B(u,26.383,.591,.339,.634,.778,limestone)
             if(near){
                B(u,26.643,.773,.399,.289,.684,ashlar)
                B(u,28.482,1.031,.398,1.391,.389,copper)
             }
          }
       }
       if(!near)return
       for(let y=1.258;y<7.223;y+=.568)B(0,y,.085,w,.042,.18,0x847b72)
    }
 })
}
function clubBay(d,i,j){
 const {c,near,far}=d,{B,G,pane,arc,R,O,band}=c
 c.use(-1)
 const rich=i===0||i===1||i===5
 const n=[5,7,4,8,4,1,5,1][i]
 border(c,i<4?core:wing,i%4,0,w=>{
    let b=w/n,u=(j+.5-n*.5)*b
    if(i===0)u=(j-2)*5.641
    if(i===1)u=(j-3)*6.198
    if(i===2&&u>-3.72||i===4&&u<3.23)return
    for(let [y,h,r,s]of [[3.712,4.138,2.199,pewter],[10.462,4.186,2.276,pea],[17.448,4.581,2.269,pea]]){
       let width=min(r,b*.581)
       pane(u,y,.249,width,h,0xf6f6f4,0,2)
       if(far||!rich)continue
       B(u,y,.163,width+.226,h+.231,.126,0x756e65)
       if(near){
          B(u,y+.377,.281,width,.068,.051,s)
          B(u,y-.231,.295,.083,h-.461,.075,s)
          for(let t of S){
             B(u+t*(width*.5+.179),y,.223,.264,h+.631,.389,ashlar)
             B(u+t*(width*.5+.341),y,.169,.134,h+.787,.315,limestone)
          }
       }
       B(u,y+h*.5+.229,.239,width+.843,.346,.426,ashlar)
       B(u,y-h*.5-.213,.237,width+.92,.354,.547,limestone)
       if(y>6){
          B(u,y+h*.5+.578,.188,width+1.024,.429,.447,wash)
          B(u,y+h*.5+.967,.416,width+1.294,.282,.802,ashlar)
          if(near)for(let t of S){
             B(u+t*(width*.5+.249),y+h*.5+.378,.418,.313,.698,.62,limestone)
             R(u+t*(width*.5+.229),y+h*.5+.526,.584,u+t*(width*.5+.229),y+h*.5+.526,.743,.173,ashlar,8)
          }
       }
    }
    if(i<4&&j===0){
       const lights=i%2?13:9
       for(let k=0;k<lights;k++){
          const x=(k+.5-lights*.5)*(w-3.013)/lights
          pane(x,23.631,.221,1.796,1.934,0xe5e6e4)
          if(!far&&rich){
             frame(c,x,23.643,.239,2.069,2.226,ashlar,.159,.264)
             B(x,24.953,.168,2.349,.289,.439,limestone)
             if(near)B(x,24.019,.267,1.797,.062,.071,pea)
          }
       }
    }
    if(!rich||i===5)return
    if(i===0&&j===2||i===1&&abs(j-3)===2)for(let level of [8.233,15.043]){
       const long=i===0&&level<10,span=long?15.066:4.489
       G(u,level,.17,0,()=>{
          B(0,-.21,.671,span+.346,.436,1.61,ashlar)
          B(0,-.105,1.396,span+.461,.148,.377,limestone)
          if(far)return
          let n=long?6:2
          for(let j=0;j<n;j++){
             let x=n===2?(j-.5)*2.784:(j-2.5)*2.411
             B(x,-.908,.417,.526,1.283,.617,limestone)
             B(x,-.713,.846,.461,.644,.988,ashlar)
             if(near){
                R(x-.333,-.734,1.129,x+.331,-.734,1.129,.319,ashlar,9)
                B(x,-1.128,.443,.574,.381,.477,wash)
             }
          }
          B(0,1.093,1.29,span,.092,.141,iron)
          B(0,.162,1.29,span,.081,.118,iron)
          let m=round(span/(near?.166:.426))
          for(let j=0;j<m;j++)B(span*((j+.5)/m-.5),.618,1.29,.036,.919,.042,iron)
          for(let s of S)B(s*span*.5,.562,.649,.07,1.082,1.346,iron)
       })
    }
    if(!far&&i===0&&abs(j-2)<2)banner(d,u,0,0,j-2)
    if(!far&&i===1&&j===5)banner(d,u,0,0,1)
 })
}

const shafts=[85.969,89.747,95.984,100.098],courtFront=-144.229
function marbleColumns(d,i){
 const {c,far,near}=d,{G,R,B,band}=c
 c.use(-1)
 const x=shafts[i],z=courtFront,y=carriageFloor(x,z)
 if(!i){
    for(let [h,r,w,t]of [[7.856,.717,1.315,ashlar],[8.327,.342,1.484,limestone],[8.727,.421,1.468,wash],[9.049,.192,1.537,ashlar],[9.389,.451,1.737,limestone],[9.764,.213,1.911,ashlar]]){
       if(!far||r>.4)B(92.993,h,z,16.631,r,w,t)
    }
    if(!far)G(92.992,8.931,z+.766,0,()=>dentils(d,16.272,0,.049,.191,false))
    if(near)G(92.991,8.721,z+.717,0,()=>{
       for(let i=0;i<79;i++)B((i-39)*.206,0,.041,.123,.23,.119,i%2?limestone:cream,0,.107,.751)
    })
 }
 G(x,y,z,0,()=>{
    B(0,.973,0,1.672,2.109,1.322,ashlar)
    B(0,.144,0,1.848,.372,1.513,strata)
    B(0,2.122,0,1.887,.219,1.597,limestone)
    if(far){B(0,4.929,0,1.511,5.621,1.197,limestone);return}
    for(let t of S){
       let u=t*.461
       band(u,5.043,0,.326,5.418,ashlar,11)
       for(let [h,r,s,m]of [[2.327,.409,.176,limestone],[2.469,.371,.141,ashlar],[7.35,.36,.184,wash],[7.677,.444,.231,limestone]])band(u,h,0,r,s,m,10)
       B(u,7.893,0,.934,.227,.917,ashlar)
       if(!near)continue
       frame(c,u,1.141,.681,.729,1.308,limestone,.119,.132)
       B(u,1.151,.694,.543,1.121,.084,wash)
       for(let j=0;j<10;j++){
          const a=tau*j/10
          R(u+.314*cos(a),7.411,.314*sin(a),u+.39*cos(a),7.688,.389*sin(a),.053,ashlar,6)
       }
    }
    if(near&&i<2){
       B((i?-.416:.458),1.216,.783,.434,.288,.067,bronzeBlack)
       c.text(i?'ONE':'M',(i?-.416:.458),1.226,.825,.293,.137,0,sign)
    }
 })
}
function ironwork(d,j){
 const {c,near,far}=d,{B,G,R,band,arc,O,text,jewel,slab}=c
 c.use(-1)
 let x=avg(shafts[j],shafts[j+1]),width=shafts[j+1]-shafts[j]-1.752
 G(x,gateY,courtFront,0,()=>{
    if(!j){
       const r=1.156
       for(let s of S)for(let z of [-.114,2.461])band(s*r,1.458,z,.037,3.071,brass)
       B(0,2.87,.362,2.342,.287,4.374,grape[0])
       for(let k=0;k<14;k++){
          const p=(j,z)=>[r*cos(PI*j/14),2.981+.539*sin(PI*j/14),z]
          slab(p(k,-1.816),p(k,2.578),p(k+1,2.578),p(k+1,-1.816),grape[0])
          slab(p(k,2.579),p(k+1,2.579),[p(k+1,2.579)[0],2.905,2.579],[p(k,2.579)[0],2.905,2.579],grape[0])
       }
       if(near){
          text('ONE',0,2.918,2.585,.267,.113,0,sign)
          text('M',0,3.154,2.587,.371,.339,0,sign)
          B(0,2.72,2.566,2.384,.022,.027,gilt)
          for(let s of S){
             text('ONE',s*1.178,2.897,1.942,.273,.147,s*H,sign)
             B(s*.981,1.626,-.712,.104,3.219,1.583,grape[0])
          }
       }
    }
    let hi=5.886,lo=j===0?3.521:.074,w=width,h=hi-lo
    for(let s of S)B(s*w*.5,avg(lo,hi),0,.134,h+.073,.186,bronzeBlack)
    for(let y of [lo+.061,lo+.429,hi-.436,hi,hi+.38])B(0,y,0,w,.089,.153,iron)
    if(far)return
    let n=round(w/(near?.162:.241))
    for(let i=1;i<n;i++){
       let x=(i/n-.5)*w
       B(x,avg(lo,hi),0,.031,h,.052,iron)
       if(!near)continue
       jewel(x,hi+.164,.022,.052,.179,.046,i%2?brass:iron)
       if(j>0)jewel(x,.234,.031,.061,.114,.058,iron)
    }
    if(!near)return
    c.use(-2)
    for(let t of S){
       B(t*.034,avg(lo,hi),.063,.046,h,.161,iron)
       for(let x of [t*(w*.5-.138),t*.214]){
          B(x,hi+.334,0,.043,1.252,.051,iron)
          O(x,hi+.926,0,.087,.119,.092,gilt)
       }
       for(let k=0;k<5;k++){
          let x=t*w*.081*k,y=6.471+.391*cos(PI*k*.246)
          R(x,y,0,x+t*w*.081,6.476+.397*cos(PI*(k+1)*.246),0,.028,iron,5)
          O(x,y,0,.063,.061,.061,j?gilt:iron)
       }
    }
    const y=j===1?6.681:3.839
    shield(c,0,y,.074,.334,'M')
    for(let t of S){
       R(t*.253,y,.043,t*.82,y+.442,.043,.044,gilt)
       R(t*.251,y-.101,.047,t*.866,y-.417,.046,.038,gilt)
       B(t*.839,y,.054,.053,1.239,.067,gold)
       O(t*.837,y+.606,.066,.086,.117,.094,gilt)
       arc(t*.39,y+.497,.092,.203,.247,.064,gilt,8,PI,tau)
    }
    if(j===1){
       for(let s of S)for(let j=0;j<7;j++)arc(s*(w*.5-.181),.754+j*.747,.067,.139,.166,.059,iron,10,0,tau)
    }
 })
}
function court(d,j){
 const {c,near,far}=d,{G,B,R,band,panel,slab,arc,pane}=c
 c.use(-1)
 if(j===0){
    const p=(x,z)=>[x,carriageFloor(x,z),z]
    slab(p(85.105,-163.017),p(85.105,-144.103),p(100.978,-144.103),p(100.978,-163.017),[0xffffff,12])
    const a=archX-archR,b=archX+archR
    for(let [x,u]of [[85.124,85.717],[98.691,101.134]]){
       panel([x,u,-158.781,-153.937],8.817,18.886,ashlar)
       if(!far)panel([x-.029,u+.051,-158.783,-153.779],7.811,.636,limestone)
    }
 }
 const n=far?7:17
 for(let i=j;i<n;i+=3){
    let arc=PI+.681,a=(i/n-.5)*arc,b=((i+1)/n-.5)*arc,m=avg(a,b)
    let w=2*archR*sin((b-a)*.5),r=archR*cos((b-a)*.5)
    let x=archX+r*sin(m),z=archZ-r*cos(m)
    G(x,0,z,-m,()=>{
       B(0,8.741,-1.069,w+.61,19.139,2.144,ashlar)
       for(let [y,t,v,s]of [[.183,.551,.263,strata],[4.443,.123,.158,wash],[7.861,.327,.931,limestone],[8.173,.614,.719,wash],[8.598,.236,1.171,ashlar],[17.746,.541,.517,limestone],[18.238,.356,.694,ashlar]]){
          if(far&&v<.77)continue
          const p=(sign,T,z)=>[sign*(r-z)*tan((b-a)*.5),y+t*T*.5,z]
          const D=v*.98
          slab(p(-1,-1,D),p(1,-1,D),p(1,1,D),p(-1,1,D),s)
          for(let T of S)slab(p(-1,T,-.041),p(-1,T,D),p(1,T,D),p(1,T,-.041),s)
       }
       if(far)return
       let center=i-8
       if(abs(center)<=6&&center%2===0){
          const w=center===0?1.697:1.076
          mullions(d,0,2.381,w,3.957,.09,sea,1)
          if(center!==0)mullions(d,0,5.853,w-.063,1.614,.082,sea,1)
          else{
             R(0,5.941,.131,0,5.941,.163,.737,sea,18)
             c.arc(0,5.947,.216,.68,.889,.164,ashlar,18,0,tau)
          }
          mullions(d,0,12.791,w+.112,5.147,.107,pea,2)
          B(0,15.869,.239,w+.962,.327,.523,limestone)
       }
    })
 }
 if(far||j===2)return
 let x=[87.165,97.733][j]
 for(let [u,z]of [[x,-156.801],[j?98.601:85.986,-153.479]]){
    B(u,.476,z,.947,1.452,.963,limestone)
    band(u,4.527,z,.366,6.386,ashlar,11)
    band(u,1.264,z,.483,.242,limestone)
    band(u,7.352,z,.497,.373,limestone)
    B(u,7.728,z,.986,.327,.991,ashlar)
    B(u,7.956,z,1.314,.389,1.333,wash)
    B(u,8.138,z,1.347,.412,3.647,limestone)
 }
}
function terrace(d,x,z){
 const {c,near}=d,{B,R,O,G,band,slab}=c
 c.use(-1)
 G(x,carriageFloor(x,z),z,0,()=>{
    band(0,.763,0,.708,.083,iron,16)
    band(0,.39,0,.084,.794,black,7)
    band(0,1.687,0,.042,3.416,brass,6)
    if(near)band(0,.799,0,.663,.041,[0xb5a594,6],16)
    for(let j=0;j<12;j++){
       let a=j*tau/12,b=(j+1)*tau/12,m=avg(a,b),r=1.506
       const p=(a,y,t)=>[t*cos(a),y,t*sin(a)]
       const s=j%2?grape[0]:0x6f1532
       slab(p(a,2.323,r),p(m,2.268,r-.1),[0,2.888,0],[0,2.888,0],s)
       slab(p(m,2.268,r-.1),p(b,2.323,r),[0,2.888,0],[0,2.888,0],s)
       if(near)R(0,2.841,0,...p(a,2.297,r),.016,bronzeBlack,4)
    }
    O(0,2.943,0,.074,.091,.077,bronze)
    if(!near)return
    for(let j=0;j<4;j++){
       let a=j*H+.149
       G(.939*sin(a),0,.939*cos(a),a,()=>{
          for(let s of S){
             for(let t of S)B(t*.176,.247,.184*s,.031,.487,.031,iron,0,.13*s,.14*t)
             R(.179*s,.391,.184,.213*s,.997,.277,.027,iron,6)
          }
          B(0,.437,0,.457,.079,.464,grape[0])
          B(0,.858,.247,.423,.183,.052,grape,0,.151)
          for(let j=-2;j<=2;j++)B(.071*j,.644,.228,.017,.343,.017,iron,0,.151)
          B(0,.993,.268,.472,.038,.049,iron)
       })
    }
 })
}

function art(c){
 const oval=(x,y,u,v,f,t=0)=>{
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,u,v,t,0,tau);c.fill()
 }
 const path=(f,...p)=>{
    c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
 }
 const rim=(r,w,f)=>{
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 const leaf=(x,y,s,a,col)=>{
    c.save();c.translate(x,y);c.rotate(a)
    c.fillStyle=col;c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(s*.4,-s*.41,s*.92,-s*.19,s,0)
    c.bezierCurveTo(s*.69,s*.33,s*.32,s*.23,0,0);c.fill();c.restore()
 }
 return {oval,path,rim,leaf}
}
// Original trompe-l'œil scenery on four panels. The same atlas carries
// the ceiling sky. The rotating screens below line up with the oval stairs.
function frescos(d){
 const {a,k}=d
 if(a.fresco)return
 const rng=k.rng(1930303)
 const canvas=k.tex(1024,1024,c=>{
   const {oval,path,rim,leaf}=art(c)
   function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x-w*.5,y-h*.5,w,h)}
   function slender(x,y,h){
      const sf=h/184
      c.save();c.translate(x,y);c.scale(sf,sf)
      path('#634934',-5,0,-3,-88,0,-102,4,-72,5,0)
      oval(0,-114,19,77,'#4d5943',.013)
      oval(2,-117,17,67,'#7d7d51',.032)
      for(let j=0;j<56;j++){
         let y=24+rng()*157
         let x=(rng()-.5)*34*sqrt(max(0,1-((y-103)/87)**2))
         leaf(x,-y,6+rng()*8,-.176-rng()*2.79,j%2?'#98936a':'#646b4f')
      }
      c.restore()
   }
   function branch(x,y,size,angle){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
      path('#75634a',-8,0,-9,-76,-76,-142,-24,-86,-27,-179,1,-102,44,-148,7,-93,6,0)
      for(let w=0;w<20;w++){
         let a=rng()*tau,r=rng(),x=r*97*cos(a)-24,y=-144+r*67*sin(a),k=.46+rng()*.66
         oval(x,y,44*k,26*k,['#5e633f','#969359','#74784a','#9b9259'][w%4],rng()-.5)
         for(let i=0;i<29;i++){
            let dx=x+(rng()-.5)*61*k,dy=y+(rng()-.5)*48*k
            leaf(dx,dy,7+rng()*9,-2.98+rng()*2.51,i%3===0?'#676538':i%3===1?'#9d995d':'#b2a861')
         }
      }
      c.restore()
   }
   function beyond(j){
      const sky=c.createLinearGradient(0,68,0,404)
      sky.addColorStop(0,'#809aa3');sky.addColorStop(.7,'#d6c9af');sky.addColorStop(1,'#dfccac')
      rect(128,284,261,576,sky)
      for(let i=0;i<34;i++){
          let x=rng()*249,y=rng()*187+48,r=12+rng()*52
          oval(x,y,r,r*.19,'rgba(255,247,220,.154)',-.14)
      }
      for(let i=0;i<61;i++){
         let x=i*4.43,y=250+27*cos(x*.021+j*5)+rng()*18
         oval(x,y,24,31,i%2?'#90978b':'#90927a')
      }
      rect(128,338,258,77,'#9ca598')
      for(let i=0;i<50;i++){
         let x=rng()*246,y=rng()*69+304
         rect(x,y,rng()*53,.6+rng()*3,i%2?'#b7b8a1':'#8c9a8d')
      }
      for(let i=0;i<13;i++){
         let x=149+i*6.313,h=17+27*rng()
         rect(x,295-h*.5,8,h,'#c5a37f')
         path('#9a7c61',x-6,295-h,x+6,295-h,x+1,282-h)
         rect(x-1,302-h,2,3,'#68523a')
      }
      oval(186,245,19,21,'#ad916f')
      rect(187,276,43,41,'#d3bc96');rect(187,255,55,6,'#89603a')
      rect(186,217,5,19,'#a98a66')
      for(let i=0;i<28;i++){
         let x=19*i-36,y=385+22*sin(i*.302+j*.64)+rng()*6
         oval(x,y,49,26,['#a59966','#84834f','#70794c'][i%3],rng()*.26)
      }
      for(let i=0;i<6;i++)slender(8+rng()*237,311+rng()*55,61+rng()*75)
      rect(128,461,268,112,'#baa788')
      for(let i=0;i<14;i++){
         let x=i*19.81
         rect(x,443,7,63,'#d7c9ae')
         oval(x,446,8,19,'#d3b893')
         oval(x-1,445,4,16,'#efdab8')
      }
      for(let y of [408,475]){
         rect(128,y,261,12,'#8b7658')
         rect(128,y-4,261,6,'#edd6ae')
      }
      rect(128,535,258,105,'#937351')
      for(let i=0;i<7;i++)path('#c0a17f',105+(i-3)*29,481,114+(i-3)*29,481,161+(i-3)*72,581,122+(i-3)*72,581)
   }
   function arabesque(j){
      const color=j%2?'#765a3c':'#796049'
      for(let t of S){
         c.save();c.translate(t<0?0:256,0);c.scale(-t,1)
         rect(8,289,27,584,'#937053')
         rect(10,286,19,528,'#d8bd90');rect(11,287,3,527,'#f7daaa')
         for(let [h,w,r]of [[40,67,36],[67,53,14],[81,48,6],[509,48,8],[519,56,11],[535,61,19]])rect(0,h,w,r,'#eed1a1')
         for(let i=0;i<12;i++){
            let x=16+9*sin(i*.49),y=60+i*13
            leaf(x,y,23,i%2?.341:2.812,i%2?'#8d8450':'#5e6940')
            if(i%3===2)oval(x,y,6,5,'#af6960')
         }
         c.restore()
      }
      for(let i=0;i<20;i++){
          let x=128+(i-10)*13.7
          rect(x,26,9,29,color)
          rect(x+2,28,4,26,'#d4bd9c')
      }
      for(let i=0;i<5;i++){
         let y=42+i*6
         rect(128,y,266,4,i%2?'#f6dbaf':'#ab8867')
      }
      rect(128,572,264,32,'#dfc9a6')
      rect(128,558,264,6,'#f1d6ad')
   }
   for(let j=0;j<4;j++){
      const stage=draw=>{c.save();c.translate(j*256,0);c.beginPath();c.rect(0,0,256,587);c.clip();draw();c.restore()}
      k.phases(function view(){stage(()=>beyond(j))},function grove(){stage(()=>{
          branch(j%2?241:61,408,j%2?.929:1.313,j%2?-.37:.071)
          if(j%2)slender(43,389,213)
      })},function framePanel(){stage(()=>arabesque(j))})
   }
   k.phases(function paintedSky(){
      const wash=c.createRadialGradient(512,814,42,512,814,506)
      wash.addColorStop(0,'#7392a9');wash.addColorStop(.53,'#96acca');wash.addColorStop(1,'#b3c6cf')
      rect(512,806,1024,435,wash)
      for(let i=0;i<19;i++){
         let x=32+rng()*958,y=606+rng()*399,r=11+rng()*53
         for(let j=0;j<7;j++)oval(x+rng()*r*1.9,y+rng()*19,rng()*r+5,r*rng()*.34,'rgba(249,235,212,.21)')
      }
      for(let j=0;j<86;j++){
         let x=rng()*1024,y=600+rng()*416
         oval(x,y,.8+1.6*rng(),.5+1.2*rng(),'#fff3d7')
      }
   })
   for(let j=0;j<8;j++)k.phases(function canvas(){
      for(let k=0;k<431;k++){
         const x=1024*rng(),y=128*(j+rng())
         rect(x,y,1+5*rng(),.6+rng()*2,k%2?'rgba(248,226,200,.151)':'rgba(119,66,32,.096)')
      }
   })
 })
 canvas.anisotropy=8
 k.phases(function mount(){canvas.needsUpdate=true;a.fresco=canvas})
}

const lowCover=3.373
function sealWalls(d,f,start){
 const {c,G}=d,{B,panel}=c
 const y=F[f]
 c.use(f,false)
 const a=walls[f]
 for(let i=start;i<min(a.length,start+6);i++){
    const [x,u,z,v,m,h=0,t]=a[i]
    const low=f===0&&(u<=cut+.23||x<=lowCover+52.5)
    let top=low?min(lowCover,t):t
    const r=[x,u,z,v],s=m===1?mahogany:f<2?skyPearl:f===4?[0xd1c099,7]:[0xe7dccc,9]
    panel(r,y+avg(h,top),top-h,s)
    const trim=(h,a,z,s)=>panel([x-z,u+z,r[2]-z,v+z],y+h,a,s)
    trim(h+.122,.217,.028,f<2?onyx:f===4?walnut:limestone)
    trim(top-.178,.229,.043,f===4?mahogany:colonial)
    trim(top-.31,.066,.063,f===5?porcelain:gilt)
    if(f===4||f===5)trim(.767,.103,.068,f===4?brass:colonial)
 }
}
function carpet(d,f){
 const {c,G}=d,{B,R,panel}=c
 let h=heights[f],y=F[f]
 c.use(f,false)
 const room=(r,t,m=pearl,s=ceiling)=>{
    panel(r,y-.086,.172,m)
    panel(r,y+t+.073,.146,s)
 }
 if(!f){
    panel([low,foyer[1],N+.036,foyer[3]],y-.086,.172,chess)
    panel([A+.031,low,entry[2],entry[3]],y-.086,.172,chess)
    panel([bar[0],bar[1],bar[2],bar[3]],y-.086,.172,parquet)
    panel([lobbyLink[0],lobbyLink[1],foyer[3],lobbyLink[3]],y-.086,.172,chess)
    panel([A-.501,A,door-1.227,door+1.227],y-.092,.184,brass)
    panel([Xs-1.437,Xs+1.437,N-.527,N],y-.102,.204,chess)
    for(let r of [[low,cut,N+.043,foyer[3]],[A+.031,low,entry[2],entry[3]]])panel(r,y+lowCover+.073,.146,porcelain)
    panel([cut-.092,cut,N,foyer[3]],y+avg(lowCover,h),h-lowCover,skyPearl)
    for(let r of [[cut,narrow[0],N+.039,foyer[3]],[narrow[1],93.846,N+.042,foyer[3]],
       [narrow[0],narrow[1],N+.045,stairA-.109],[narrow[0],narrow[1],stairD,foyer[3]],bar,
       [lobbyLink[0],lobbyLink[1],foyer[3],lobbyLink[3]]])panel(r,y+h+.061,.122,colonial)
    // The middle western wall steps with the lower ceiling.
    panel([cut-.102,73.601,-185.019,-184.842],y+avg(lowCover,h),h-lowCover,skyPearl)
 }else if(f===1)room([A+.027,low,entry[3],perrine[3]],h,[0xe0cfa6,14],porcelain)
 else if(f===2){
    for(let r of [[middle[0],narrow[0],middle[2],middle[3]],[narrow[1],middle[1],middle[2],middle[3]],
       [narrow[0],narrow[1],stairD,middle[3]],[shaft[0],shaft[1],middle[3],shaft[3]],
       [middle[1],grandHall[0],banquet[2],banquet[3]],
       [gardenX-1.334,gardenX+1.334,gardens[3],banquet[2]],gardens])room(r,h,r===gardens?rug:rug,colonial)
    panel([narrow[0],narrow[1],stairA-.109,stairD],y+h+.069,.138,colonial)
    for(let r of [[middle[0],narrow[0],-191.843,-187.671],[narrow[1],middle[1],-191.843,-187.671],[shaft[0]+.721,shaft[1]-.721,-186.711,-178.124]]){
       for(let i=0;i<2;i++){
          let [x,u,z,v]=r
          if(i===0)for(let n of [x,u])B(n,y+.009,avg(z,v),.057,.012,v-z,walnut)
          if(i===1)for(let n of [z,v])B(avg(x,u),y+.011,n,u-x,.011,.059,mahogany)
       }
    }
 }else if(f===4)room(ball,h,rug,porcelain)
 else if(f===5)room(grandHall,h,[0xb3a79a,12],porcelain)
}
function framedGate(d,f,x,z,w,angle,message,soffit=2.611){
 const {c,G}=d,{B,text,arc}=c
 const y=F[f],h=f===0&&x<cut?lowCover:heights[f],top=h-soffit
 c.use(f,false)
 G(x,y,z,angle,()=>{
    B(0,avg(h,soffit),0,w+.084,top,.231,f===4?mahogany:colonial)
    for(let t of S){
       B(t*w*.5,soffit*.5,0,.177,soffit+.086,.278,porphyry)
       B(t*w*.5,soffit-.069,0,.27,.214,.384,gilt)
       B(t*w*.5,.198,0,.279,.406,.368,onyx)
    }
    for(let t of S){
       B(0,soffit-.084,.19*t,w+.711,.141,.229,marble)
       B(0,soffit+.036,.247*t,w+.782,.047,.146,gilt)
       if(message){
          let n=t>0?0:PI
          B(0,soffit+.31,.136*t,w*.73,.317,.046,ebony)
          text(message,0,soffit+.296,t*.164,w*.62,.143,n,sign)
       }
    }
 })
}
function joins(d,f){
 if(!f){
    framedGate(d,0,low,centralDoor+.767,1.821,-H,'PERRINE',2.544)
    framedGate(d,0,48.177,-199.243,2.527,0,'PERRINE',2.568)
    framedGate(d,0,93.824,barDoor,2.611,-H,'TWO E BAR & LOUNGE',3.127)
 }else if(f===2){
    framedGate(d,2,cut+.078,ovalZ,2.37,H,'THE ROTUNDA',2.768)
    framedGate(d,2,gardenX,-193.861,2.578,0,'GARDEN FOYER',2.769)
    framedGate(d,2,gardenX,-195.108,2.578,PI,'ARRIVAL GALLERY',2.769)
    framedGate(d,2,103.207,portalZ,3.548,-H,'GRAND BALLROOM',3.124)
    d.c.use(5,false)
    d.c.B(103.186,gallery+avg(heights[2],heights[5]),portalZ,.244,heights[5]-heights[2],3.711,colonial)
 }else if(f===4){
    framedGate(d,4,55.831,ovalZ,2.221,H,'COTILLION ROOM',2.793)
 }
}

function lift(d,f){
 const {c,G}=d,{B,R,arc,band,text,O}=c
 const y=F[f];c.use(f,false)
 G(liftX,y,liftWall-.192,PI,()=>{
    B(0,1.403,.091,2.738,2.893,.184,onyx)
    for(let t of S){
       B(t*.451,1.207,.192,.889,2.413,.073,gold)
       frame(c,t*.451,1.202,.252,.776,2.238,pale,.022,.039)
       B(t*.904,1.213,.173,.069,2.47,.251,brass)
       B(t*1.05,1.387,.125,.153,2.737,.393,marble)
       B(t*1.241,1.189,.226,.119,.409,.076,bronze)
       for(let j of S)O(t*1.242,1.181+j*.096,.271,.036,.044,.02,j===1?bright:gilt)
       for(let k of [0,1,2]){
          let u=t*(.261+k*.207)
          for(let j=-3;j<=3;j++){
             let h=1.167+j*.271
             c.jewel(u,h,.243,.036,.069,.016,brass)
          }
       }
    }
    B(0,2.486,.226,2.246,.158,.13,pale)
    B(0,2.714,.158,.418,.216,.199,ink)
    B(0,.026,.258,1.96,.051,.49,brass)
    text(f?'2':'1',0,2.709,.269,.141,.139,0,sign)
    B(0,2.927,.072,2.809,.214,.32,marble)
    B(0,2.831,.213,2.776,.057,.119,gilt)
    text(f?'ARRIVAL GALLERY':'THE PIERRE',0,2.938,.241,1.619,.135,0,0x463324)
    for(let i of S){
       let x=i*1.858
       B(x,1.771,.051,.399,3.547,.164,porphyry)
       B(x,3.462,.151,.593,.214,.354,gold)
       B(x,3.619,.218,.734,.128,.462,gilt)
       B(x,.257,.15,.523,.507,.31,onyx)
       B(x,1.991,.187,.097,1.617,.161,brass)
       B(x,2.11,.277,.153,1.069,.119,luminous)
    }
    B(0,3.781,.118,4.376,.197,.413,marble)
 })
}

function furniture(d,it,f){
 const {c,G}=d,{B,R,O,band,jewel,text}=c
 const {kind,x,z,y,w,d:l,rot,n}=it
 c.use(f)
 G(x,y,z,rot,()=>{
   if(kind==='banquet'){linen(c,w,n);return}
   if(kind==='chair'&&f>1){
      const m=f===3?blue:pearl
      for(let t of S){
         for(let s of S)B(.167*t,.222,s*.166,.036,.421,.036,pale,0,.067*s,.068*t)
         B(.167*t,.544,-.192,.033,.337,.047,pale,0,-.178)
      }
      O(0,.394,0,.247,.078,.232,m)
      O(0,.772,-.239,.223,.284,.061,pale)
      O(0,.769,-.209,.202,.261,.061,m)
      B(0,.321,0,.414,.064,.379,pale)
      return
   }
   if(kind==='chair'||kind==='stool'){
      const high=kind==='stool',v=high?.749:.463,D=high?.139:.168
      for(let t of S){
         for(let s of S){
            R(t*D,.012,s*D,t*D*.83,v-.057,s*D*.821,.026,ebony,6)
            if(high)R(t*D,.017,s*D,t*D,.089,s*D,.027,bronze,6)
         }
         B(0,v*.411,t*D*.91,2*D,.026,.029,high?bronze:timber)
         B(t*D*.91,v*.424,0,.027,.037,2*D,high?bronze:walnut)
      }
      if(high){
         band(0,v-.104,0,.205,.056,walnut,12)
         band(0,v-.06,0,.218,.049,gilt,12)
         band(0,v-.032,0,.211,.064,brandy,12)
      }else{
         B(0,v-.109,0,.411,.083,.382,ebony)
         B(0,v-.043,0,.427,.083,.401,[0xddba7c,7])
         for(let t of S)R(t*.167,v-.087,-.168,t*.187,v+.386,-.243,.023,walnut)
         B(0,v+.274,-.228,.398,.169,.039,walnut,0,-.209)
         B(0,v+.283,-.201,.327,.124,.032,leather,0,-.211)
         B(0,v+.378,-.251,.433,.039,.059,ebony)
      }
      return
   }
   if(kind==='round'){
      const y=.741,r=w*.5
      band(0,.036,0,r*.51,.063,black,12)
      band(0,y*.5,0,.057,y-.061,walnut,8)
      band(0,y-.029,0,r,.056,[0xfff6e8,7],18)
      for(let j=0;j<24;j++){
         const p=(i,v,t)=>[t*cos(tau*i/24),v,t*sin(tau*i/24)]
         const q=j%2?.682:.592,Y=j%2?.41:.373
         c.slab(p(j,y-.017,r),p(j+1,y-.017,r),p(j+1,Y,w*.5*(j%2?1.052:1.121)),p(j,.788-Y,w*.5*(j%2?1.121:1.052)),[j%2?0xf6eedf:0xfff7ed,7])
      }
      for(let i=0;i<4;i++)G(0,y,0,H*i,()=>{
         const z=r-.153
         band(0,.016,z,.129,.029,[0xfef9e9,9],12)
         band(0,.031,z,.092,.009,cream,12)
         B(0,.064,z,.172,.064,.108,[0xfffded,7],.163)
         B(.159,.014,z,.019,.016,.176,silver)
         for(let t of S)B(.159+t*.011,.019,z-.077,.004,.012,.038,silver)
         B(-.16,.014,z,.012,.013,.19,silver)
         for(let j=0;j<2;j++){
            const x=-.104-j*.087,u=z-.163+j*.039,h=.148-.019*j
            band(x,.009,u,.035,.011,silver,8)
            band(x,h*.39,u,.005,h*.721,silver,5)
            O(x,h,u,.043,h*.343,.044,ice)
            band(x,h+.038,u,.042,.011,white,8)
         }
      })
      for(let s of S){
         band(s*.059,.828,0,.031,.163,brandy,8)
         O(s*.059,.933,0,.039,.043,.038,s===1?walnut:bronze)
      }
      return
   }
   if(kind==='club'||kind==='sofa'){
      const m=f===0?[0x63555a,7]:f===1?leather:[0xb79365,7]
      for(let t of S)for(let s of S)R(t*(w*.5-.117),.014,s*.281,t*(w*.5-.108),.284,s*.218,.041,walnut,7)
      B(0,.261,0,w-.083,.196,l-.101,m)
      let n=max(1,round(w/.896))
      for(let j=0;j<n;j++){
         const u=(j-(n-1)*.5)*(w-.161)/n,h=(w-.19)/n
         B(u,.406,.068,h-.016,.149,l-.226,m)
         B(u,.706,-.303,h+.005,.598,.182,m,0,-.124)
         if(kind==='sofa'&&j%2===0)B(u-.154,.697,-.091,.432,.408,.153,[0xb19d70,13],.281,-.201,.229)
         for(let k=0;k<3;k++)O(u+(k-1)*.107,.723,-.208,.017,.017,.017,gilt)
      }
      for(let t of S){
         B(t*(w*.5-.062),.461,.046,.139,.331,l-.188,m)
         R(t*(w*.5-.066),.627,-.231,t*(w*.5-.066),.627,.317,.069,m)
         O(t*(w*.5-.066),.631,.326,.062,.058,.039,bronze)
      }
      return
   }
   if(kind==='tray'||kind==='lamp'){
      const lamp=kind==='lamp',h=lamp?.716:.441
      for(let s of S)for(let t of S){
         const u=(w*.5-.071)*s,v=(l*.5-.069)*t
         R(u,.013,v,u*.914,h,v*.912,.027,walnut,6)
         band(u,.031,v,.034,.034,gilt,8)
      }
      B(0,h-.054,0,w,.101,l,walnut)
      B(0,h-.038,0,w+.026,.026,l+.017,gilt)
      B(0,h+.013,0,w-.041,.026,l-.051,marble)
      if(!lamp){
         for(let j=0;j<3;j++)B(-.217,h+.061+j*.054,0,.347,.042,.241,[walnut,ebony,verde][j],.449-.213*j)
         band(.317,h+.096,.041,.143,.147,bronze)
         O(.317,h+.273,.046,.201,.177,.194,0x4b6337)
         for(let j=0;j<7;j++)O(.317+.133*cos(j*2.39),h+.361+.087*cos(j),.044+.136*sin(j*2.39),.063,.068,.066,j%2?white:0xc88c79)
         return
      }
      band(0,h+.049,0,.146,.056,bronze)
      band(0,h+.431,0,.026,.791,gilt)
      O(0,h+.267,0,.081,.237,.081,onyx)
      band(0,h+.48,0,.086,.069,gilt)
      for(let j=0;j<39;j++){
         const pt=(i,r,v)=>[r*cos(tau*i/39),v,r*sin(tau*i/39)]
         c.slab(pt(j,.301,1.361),pt(j+1,.301,1.361),pt(j+1,.227,1.793),pt(j,.227,1.793),[j%2?0xffdfaf:0xffcd88,2])
      }
      band(0,1.358,0,.299,.023,brass,24)
      band(0,1.798,0,.224,.023,brass,21)
      O(0,1.864,0,.043,.072,.042,gilt)
      return
   }
   if(kind==='desk'||kind==='host'||kind==='bar'){
      const bar=kind==='bar',h=bar?1.109:n?.837:1.017
      B(0,h*.5,0,w,h,l,bar?brandy:charcoal)
      B(0,h*.5,l*.5+.028,w-.048,h-.139,.077,bar?brandy:charcoal)
      B(0,h+.013,0,w+.146,.099,l+.128,bar?ebony:onyx)
      B(0,h+.062,0,w+.101,.027,l+.091,bar?walnut:marble)
      for(let y of [.136,h-.171])B(0,y,l*.5+.082,w,.044,.061,brass)
      if(bar){
         R(-w*.5,.216,l*.5+.209,w*.5,.216,l*.5+.209,.026,brass)
         for(let j=-3;j<=3;j++){
            B(j*.714,.429,l*.5+.074,.393,.059,.036,j%2?timber:umber)
            B(j*.715,h+.09,.165,.188,.026,.164,white)
            band(j*.711,h+.153,.166,.038,.081,ice,7)
         }
      }else if(kind==='desk'){
         if(!n)text('RECEPTION',0,.574,l*.5+.085,1.257,.159,0,sign)
         for(let s of S){
            let x=(w*.5-.126)*s
            B(x,.489,l*.5+.087,.081,.687,.082,brass)
            B(x*.459,h+.119,.025,.317,.063,.211,ebony,.216*s)
            B(x*.458,h+.151,.025,.274,.016,.17,white,.216*s)
         }
         band(.43,h+.099,.257,.063,.048,gilt)
         O(.43,h+.152,.258,.057,.041,.057,gilt)
      }else{
         text('Perrine',0,.578,l*.5+.087,.772,.109,0,ink)
         B(0,h+.089,0,.451,.031,.32,cotton,.061)
      }
      return
   }
   if(kind==='urn'){
      {
         band(0,.129,0,.231,.239,onyx)
         band(0,.442,0,.135,.504,brass)
         O(0,.614,0,.257,.297,.257,verde)
         band(0,.799,0,.263,.066,gilt)
      }
      
      for(let i=0;i<29;i++){
          const a=i*2.399,r=.218,u=r*cos(a),v=.469*r*sin(a)
          const t=.894+.377*sin(i*3.134+a*.199)+i*.012
          R(0,.706,0,u,t,v,.016,0x415432,5)
          jewel(u,t,v,.139,.227,.134,i%2?0x556438:0x314726)
          if(i%3===0)O(u,t+.118,v,.094,.094,.086,i%2?white:0x485c33)
      }
      return
   }
   if(kind==='piano'){
      const m=[0x191311,8]
      for(let [u,v]of [[-.919,.556],[.942,.541],[.252,-.513]]){
         band(u,.391,v,.064,.766,m)
         O(u,.082,v,.071,.071,.071,brass)
      }
      B(0,.776,.164,2.063,.245,.981,m)
      O(.209,.773,-.321,.791,.126,.522,m)
      B(0,.721,.701,2.073,.141,.283,m)
      for(let j=0;j<52;j++){
         let x=(j-25.5)*.035
         B(x,.791,.706,.033,.027,.179,white)
         if(j%7!==2&&j%7!==6)B(x+.018,.816,.668,.021,.03,.132,ink)
      }
      B(0,.972,.349,1.022,.398,.066,m,0,-.261)
      for(let s of S)B(.193*s,.992,.399,.361,.308,.021,ivory,0,-.266)
      B(.161,1.075,-.111,1.718,.053,1.141,m,0,.021,.26)
      R(.788,.884,-.391,.913,1.248,-.396,.024,bronze)
      B(0,.446,1.249,.763,.089,.362,m)
      for(let s of S)for(let t of S)B(s*.291,.227,1.239+t*.112,.043,.446,.052,m)
   }
 })
}
function bouquet(c,y,s,large=false){
 const {R,O,band,jewel}=c
 band(0,y+.139*s,0,.137*s,.226*s,large?silver:bronze,10)
 band(0,y+.259*s,0,.152*s,.069*s,gilt,10)
 for(let j=0;j<(large?36:14);j++){
    let t=2.399*j,r=s*(large?.371:.241)*sqrt((j+1)/(large?36:14)),x=r*cos(t),z=r*sin(t)
    let h=y+s*(.453+.094*sin(t*1.658)+.274*(1-r/s))
    R(0,y+.226*s,0,x,h,z,.009*s,0x526139,4)
    jewel(x,h-.061*s,z,.083*s,.136*s,.096*s,j%3?0x607038:0x344b29)
    if(large)O(x,h,z,.107*s,.097*s,.109*s,j%3?white:petal)
    else jewel(x,h,z,.106*s,.078*s,.103*s,j%3?porcelain:pearl)
 }
}
function linen(c,w,n){
 const {R,band,O,B,G,slab,jewel}=c
 let r=w*.5,h=.748,m=n===1?[0x25407b,7]:[0xf4ede1,7]
 band(0,h-.034,0,r,.064,m,20)
 const p=(j,y,r)=>[r*cos(tau*j/30),y,r*sin(tau*j/30)]
 for(let j=0;j<30;j++){
    let q=j%2?.89:1
    slab(p(j,h-.026,r*.994),p(j+1,h-.026,r*.994),p(j+1,.046,r*(j%2?1.043:.968)),p(j,.047,r*(j%2?.968:1.044)),m)
 }
 band(0,.044,0,r*.949,.03,grit,12)
 const N=n===1?0:n===2?4:6
 for(let j=0;j<N;j++)G(0,h,0,tau*j/N+.093,()=>{
    const z=r-.194
    band(0,.019,z,.154,.029,gilt,10)
    band(0,.032,z,.14,.021,pearl,10)
    B(-.014,.061,z,.088,.039,.201,white,.147)
    B(.178,.011,z,.016,.02,.185,silver)
    B(-.179,.011,z,.011,.017,.177,silver)
    band(-.126,.086,z-.169,.008,.158,silver,5)
    jewel(-.126,.144,z-.169,.052,.056,.049,ice)
    if(j%2===0){
       band(.133,.074,z-.173,.05,.13,[0xe4b16c,4],8)
       jewel(.133,.167,z-.173,.018,.044,.016,bright)
    }
 })
 bouquet(c,h,n===1?1.671:.733,n===1)
 if(n===1)for(let i=0;i<9;i++){
    let a=tau*i/9
    band(.824*cos(a),.838,.824*sin(a),.044,.173,brass,8)
    jewel(.824*cos(a),.973,.824*sin(a),.021,.054,.019,flame)
 }
}
const bars=[[0,barX,-204.336,0,7.112]]
function bottles(d,index,row){
 const {c,G}=d,{B,R,band,jewel,O,print,text}=c
 const [f,x,z,ry,w]=bars[index],r=d.k.rng(192426+index*1321+row*1221)
 c.use(f,2)
 G(x,F[f],z,ry,()=>{
    const N=max(2,round(w/1.574)),D=w/N
    if(!row){
       B(0,1.727,.015,w,3.386,.067,ebony)
       B(0,2.003,.057,w-.118,2.195,.039,ice)
       B(0,1.024,.057,w-.113,.144,.398,walnut)
       for(let i=0;i<=N;i++){
          const u=(i-N*.5)*D
          B(u,1.681,.142,.107,3.287,.221,walnut)
          B(u,2.051,.265,.039,2.171,.071,gilt)
          for(let v of [1.036,1.211,2.896,3.133])B(u,v,.191,.179,.081,.23,bronze)
       }
       B(0,3.009,.156,w+.197,.214,.337,walnut)
       B(0,3.112,.168,w+.246,.07,.361,gilt)
       B(0,3.161,.15,w+.293,.061,.462,ebony)
       for(let i=0;i<N;i++){
          let u=(i-(N-1)*.5)*D
          B(u,3.086,.193,D-.126,.045,.209,luminous)
          B(u,2.513,.105,D-.193,.291,.064,0x66452e)
          B(u,2.725,.137,D-.191,.043,.075,gilt)
          B(u,2.265,.106,D-.197,.052,.083,bronze)
       }

    }
    const v=1.227+row*.442
    B(0,v,.198,w-.094,.044,.247,walnut)
    B(0,v+.017,.314,w-.099,.022,.027,bronze)
    for(let i=0;i<N;i++){
       let n=7
       B((i-(N-1)*.5)*D,v-.033,.205,D-.128,.022,.113,[0xf1a848,2])
       for(let j=0;j<n;j++){
          if(r()<.083)continue
          const u=(i-(N-1)*.5)*D+(j-(n-1)*.5)*(D-.274)/n
          const tone=[green,0x674229,0x8c4625,0x473524,0x445533,0x754c20,0x88603e,0x343a34][floor(r()*8)]
          const label=[white,0xbb9868,0xad5734,0xe2ca9b,0xc0cab6][floor(r()*5)]
          const h=.141+r()*.061,e=.037+r()*.012
          B(u,v+.026+h*.5,.205,e*1.983,h,e*1.923,tone)
          B(u,v+.063+h,.202,e*.899,.089,e*.866,tone)
          B(u,v+.113+h,.201,e,.024,e*1.114,bronze)
          B(u,v+.095,.209+e,e*1.893,.073,.011,label)
          if(j%2===1)B(u,v+.101,.219+e,e,.014,.008,ink)
       }
    }
 })
}
function painting(c,x,y,z,ry,w,h,i){
 const {G,B,print,O}=c
 G(x,y,z,ry,()=>{
    B(0,0,.043,w+.172,h+.171,.09,ebony)
    B(0,0,.112,w+.11,h+.11,.083,gilt)
    B(0,0,.159,w+.044,h+.05,.037,timber)
    print(0,0,.187,w,h,i)
    for(let t of S){
       B(0,t*(h+.121)*.5,.146,w+.192,.033,.081,bronze)
       B(t*(w+.117)*.5,0,.144,.035,h+.117,.083,gilt)
    }
 })
}
function cafeLight(c,x,y,z,a=0){
 const {G,B,R,band,O,slab}=c
 G(x,y,z,a,()=>{
    O(0,0,.009,.111,.171,.072,silver)
    for(let s of S){
       R(0,0,.044,.112*s,.087,.164,.021,silver)
       R(.106*s,.086,.163,.17*s,.147,.203,.016,silver)
       band(.173*s,.137,.199,.041,.029,brass,8)
       const pt=(i,R,Y)=>[.173*s+R*cos(i*PI/5),Y,.199+R*sin(i*PI/5)]
       for(let j=0;j<10;j++)slab(pt(j,.114,.139),pt(j+1,.114,.139),pt(j+1,.081,.307),pt(j,.081,.307),luminous)
       band(.173*s,.145,.197,.111,.017,steel,12)
    }
 })
}

function bellDesk(d,j){
 const {c,G}=d,{B,R,O,band,jewel,text}=c
 const y=F[0],x=frontDesk
 c.use(0)
 if(!j){
    G(x,y,-185.127,PI,()=>{
       B(0,1.554,0,6.664,3.056,.171,colonial)
       frame(c,0,1.537,.111,6.452,2.917,porphyry,.138,.176)
       for(let u of [-2.353,2.353]){
          frame(c,u,1.588,.143,1.161,2.306,gilt,.043,.107)
          cafeLight(c,u,1.681,.203)
       }
       painting(c,0,1.861,.093,0,2.572,1.413,11)
    })
    G(x,y+1.094,-186.561,PI,()=>{
       for(let t of S){
          let u=t*1.336
          B(u,.136,0,.073,.261,.082,bronze)
          B(u,.277,0,.445,.306,.061,charcoal,0,.169)
          B(u,.278,-.034,.388,.241,.018,[0x58768d,2],0,.169)
          B(u,.031,-.236,.362,.039,.146,pewter)
          B(u+.458,.021,.087,.331,.042,.216,mahogany,.114)
          B(u+.458,.049,.088,.281,.02,.181,porcelain,.114)
       }
       bouquet(c,.012,.89)
    })
    return
 }
 for(let x of [58.245,62.917,67.547,74.479,88.243]){
    const h=x<68?3.347:4.81
    G(x,y,N+.327,0,()=>{
       frame(c,0,h*.473,.039,3.619,h-.812,marble,.111,.203)
       painting(c,0,h*.516,.053,0,2.249,1.261,8+round(x*.73)%6)
       B(0,h-.471,.182,3.798,.033,.057,gilt)
       B(0,h-.786,.199,1.437,.057,.066,luminous)
    })
 }
 for(let [x,z,a]of [[42.641,-204.201,0],[48.205,-204.201,0],[53.127,-204.201,0],[42.887,-199.352,PI],[53.381,-199.352,PI]]){
    G(x,y,z,a,()=>{
       B(0,1.521,.053,3.645,2.726,.089,colonial)
       for(let s of S){
          B(s*1.778,1.568,.169,.214,2.918,.163,porphyry)
          B(s*1.779,2.877,.169,.271,.219,.218,gilt)
       }
       painting(c,0,1.619,.169,0,1.257,1.937,round(x*7+z+313)%8)
    })
 }
}
function halls(d,j){
 const {c,G}=d,{B,R,O,arc,band}=c
 c.use(0,false)
 let x=piers[j],next=piers[j+1],h=x>69?heights[0]:lowCover,high=x>69||j===2
 if(x===78.691||x===83.631)return
 for(let z of [-201.131,-193.641]){
    G(x,lobby,z,0,()=>{
       B(0,h*.5,0,.538,h,.531,porphyry)
       for(let [y,u,v,m]of [[.171,.734,.318,onyx],[.374,.636,.107,brass],[h-.556,.627,.09,gilt],[h-.377,.724,.299,bronze],[h-.138,.882,.19,colonial]]){
          B(0,y,0,u,v,u,m)
       }
       for(let s of S)for(let t of S){
          B(.192*s,h*.49,t*.273,.027,h-.981,.019,gilt)
          O(.281*s,h-.356,.281*t,.149,.159,.154,gilt)
          for(let k=-1;k<2;k++)c.jewel(.193*s+k*.084,h-.412,.379*t,.061,.126,.067,gilt)
       }
    })
 }
 if(next&&j!==3){
    const u=avg(x,next)
    for(let z of [-201.131,-193.641]){
       B(u,lobby+h-.128,z,next-x-.234,.247,.536,porcelain)
       for(let t of S)B(u,lobby+h-.259,z+t*.246,next-x-.333,.056,.087,brass)
    }
 }
 for(let s of S){
    B(x+s*.201,lobby+h-.212,-197.387,.096,.133,7.501,porcelain)
    B(x+s*.186,lobby+h-.281,-197.389,.061,.046,7.49,brass)
 }
}
function perrineAt(d,j){
 const {c,G}=d,{B,R,O,band,arc,text}=c
 const z=-196.838+3.678*j,y=lobby
 c.use(1,false)
 G(40.839,y,z,H,()=>{
    B(0,1.633,0,2.963,2.518,.173,mahogany)
    B(0,1.597,.123,2.422,2.297,.063,ice)
    for(let t of S){
       B(t*1.231,1.608,.15,.06,2.401,.091,brass)
       B(t*1.346,1.608,.174,.119,2.407,.087,brandy)
    }
    for(let i=-2;i<=2;i++)B(i*.388,1.567,.172,.036,2.229,.078,pewter)
    for(let j=0;j<3;j++)B(0,.96+j*.756,.189,2.363,.037,.049,pewter)
    B(0,2.831,.122,2.919,.181,.302,walnut)
    B(0,.403,.128,2.837,.142,.283,walnut)
 })
 if(j>0)G(55.314,y,z,-H,()=>{
    B(0,1.489,.064,3.256,2.683,.156,colonial)
    painting(c,0,1.603,.169,0,1.223,1.801,j+2)
    for(let t of S)cafeLight(c,1.134*t,1.721,.178)
 })
 B(47.924,y+3.221,z-1.864,14.577,.208,.377,ashlar)
 B(47.914,y+3.089,z-1.864,14.573,.076,.307,gilt)
 for(let x of [42.371,46.016,52.966]){
    band(x,y+3.017,z,.187,.337,brass,10)
    band(x,y+2.869,z,.398,.103,ebony,12)
    band(x,y+2.813,z,.348,.069,bright,12)
 }
 if(!j){
    painting(c,48.221,y+1.692,-179.391,PI,3.417,1.669,8)
    for(let x of [43.156,46.176,50.427,53.311])cafeLight(c,x,y+1.627,-179.417,PI)
 }
}
function lounge(d){
 const {c,G}=d,{B,O,R,band,text}=c
 c.use(0)
 G(barX,lobby,-204.143,0,()=>{
    B(0,3.776,.017,7.637,.91,.421,mahogany)
    B(0,3.694,.326,5.311,.694,.222,ebony)
    text('TWO E',0,3.776,.449,1.424,.287,0,sign)
    text('BAR & LOUNGE',0,3.515,.45,1.274,.141,0,sign)
    for(let s of S){
       B(3.738*s,2.08,.166,.45,4.149,.486,porphyry)
       B(3.742*s,3.955,.288,.616,.294,.472,brass)
       B(3.742*s,.323,.313,.614,.587,.471,onyx)
       B(3.731*s,1.857,.449,.059,2.823,.086,gilt)
    }
 })
 for(let j=0;j<4;j++){
    let x=96.367+4.162*j
    G(x,lobby,-192.701,PI,()=>{
       B(0,1.943,.073,4.147,3.737,.139,walnut)
       frame(c,0,1.866,.157,3.541,3.231,brass,.054,.057)
       painting(c,0,1.997,.161,0,1.254,1.951,j)
       for(let t of S)cafeLight(c,t*1.353,1.812,.251)
    })
 }
}

function accents(d,i){
 const {c,G}=d,{B,R,O,arc,fan,text,band,jewel,slab}=c
 c.use(0,false)
 // Grey pilasters and salon arches behind the reception group.
 const z=-195.166+2.852*i
 G(low+.114,lobby,z,H,()=>{
    B(0,1.429,.091,1.823,1.991,.144,[0x9a8776,5])
    B(0,1.213,.196,1.689,1.958,.07,[0x726760,4])
    fan(0,2.114,.235,.862,[0x726760,4],15)
    arc(0,2.118,.231,.849,1.028,.166,colonial,16)
    arc(0,2.114,.305,1.026,1.071,.061,[0x9e8971,5],16)
    for(let t of S){
       B(t*.948,1.169,.235,.209,1.936,.149,colonial)
       B(t*1.314,1.659,.151,.208,3.084,.198,porphyry)
       B(t*1.311,2.984,.197,.32,.237,.346,gilt)
       B(t*1.311,.231,.193,.293,.399,.346,onyx)
    }
    B(0,.368,.237,1.912,.163,.453,porcelain)
    if(i%2)painting(c,0,1.547,.242,0,.936,1.328,(i+5)%8)
    else{
       frame(c,0,1.399,.318,1.216,1.796,brass,.091,.084)
       B(0,1.411,.331,.963,1.481,.083,ice)
    }
 })
 c.use(0)
 // Two E flanking panels, pleated wall, side still life and musical alcove.
 for(let t of S)G(barX+t*5.861,lobby,-204.286,0,()=>{
    const w=2.83
    if(i===0){
       B(0,2.087,.11,w,3.939,.117,ebony)
       frame(c,0,2.131,.163,2.443,3.398,brass,.051,.059)
       painting(c,0,2.178,.18,0,1.576,2.189,t>0?4:2)
       B(0,3.634,.256,1.169,.066,.146,gilt)
       B(0,3.576,.277,1.063,.049,.083,bright)
    }
 })
 G(111.587,lobby,-202.803+2.76*i,-H,()=>{
    frame(c,0,2.136,.081,2.503,3.267,gilt,.041,.064)
    B(0,2.058,.087,2.232,2.864,.067,ebony)
    if(i!==2){
       B(0,2.281,.149,1.933,2.344,.069,[0xae916c,4])
       for(let t of S)B(t*.719,2.298,.217,.073,2.368,.067,brass)
       B(0,1.79,.209,1.996,.062,.046,gilt)
       if(i<2)cafeLight(c,0,2.154,.262)
    }else painting(c,0,2.011,.188,0,1.616,2.404,2)
 })
 c.use(2,false)
 G(84.323,gallery,-202.917+2.18*i,H,()=>{
    frame(c,0,1.901,.039,2.049,3.267,marble,.167,.157)
    for(let t of S){
       B(t*.836,1.809,.113,.076,2.995,.136,gilt)
       B(t*.539,1.706,.148,.218,2.701,.046,porcelain)
    }
    if(i%2)cafeLight(c,0,1.812,.196)
    else painting(c,0,1.926,.207,0,1.089,1.608,i===0?3:5)
 })
 G(85.739+3.001*i,gallery,-195.214,PI,()=>{
    frame(c,0,1.892,.173,2.867,3.097,limestone,.143,.217)
    painting(c,0,1.891,.16,0,1.362,1.938,(i+1)%8)
    for(let t of S){
       B(t*1.167,1.992,.191,.129,2.816,.178,brass)
       B(t*1.166,2.121,.297,.098,1.171,.09,luminous)
    }
 })
}

function chandelier(d,f,spots,y,w,type){
 const {c}=d
 function fixture(model){
    const {c,G}=model,{B,R,O,jewel,band}=c
    c.use(f,false)
    G(0,y,0,0,()=>{
       const drop=type===0?.34:type===1?.57:1.002
       band(0,-.061,0,.391*w,.09,cream)
       band(0,-.11,0,.236*w,.081,gilt)
       band(0,-.127-drop*.5,0,.028*w,drop,gilt,7)
       const top=-drop-.091
       if(!type){
          let h=top
          for(let k=0;k<3;k++){
             const r=w*(.479-.103*k)
             band(0,h,0,r,.047,gilt,22)
             band(0,h-.059,0,r-.031,.113,luminous,22)
             let n=23-k*5
             for(let j=0;j<n;j++){
                let a=tau*j/n,x=r*cos(a),z=r*sin(a)
                B(x,h-.121,z,.037,.197,.032,j%3?bright:ice,a)
                jewel(x,h-.284,z,.041,.089,.043,j%3?ice:luminous)
             }
             h-=.149
          }
          O(0,h-.207,0,.071,.139,.076,bright)
          return
       }
       for(let k=0;k<3;k++){
          let h=top-w*(.287+.24*k),r=w*(.146+.122*k)
          band(0,h,0,r,.055,pale,19)
          band(0,h-.046,0,r*.833,.076,k%2?ice:luminous,14)
          const n=8+3*k
          for(let i=0;i<n;i++){
             let a=tau*(i+.27*k)/n,x=r*cos(a),z=r*sin(a),Y=h-w*(.126+.037*k)
             jewel(x,Y,z,w*.052,w*.151,w*.053,i%3?ice:bright)
             if(k===2){
                R(x,h,z,x*1.51,h+.132*w,z*1.51,.017*w,gilt,5)
                R(x*1.51,h+.132*w,z*1.51,x*1.61,h+.341*w,z*1.61,.018*w,gold,5)
                jewel(x*1.609,h+.371*w,z*1.61,w*.044,w*.129,w*.046,bright)
                R(0,top,0,x,h,z,.011*w,pearl,4)
             }
          }
       }
       band(0,top-.631*w,0,.068*w,.839*w,gilt,8)
       O(0,top-.994*w,0,.147*w,.168*w,.147*w,bright)
       jewel(0,top-1.233*w,0,.063*w,.162*w,.066*w,ice)
    })
 }
 copies(d,f,spots.map(([x,z])=>({x,z,rot:0})),fixture,ends[f]+' · pendant clusters')
}
function pendants(d){
 const {k}=d
 k.phases(
    function jewels(){chandelier(d,0,[[48.153,door],[59.857,-197.396],[65.243,-197.396],[61.262,-188.312]],3.499,.91,0)},
    function crystals(){chandelier(d,0,[[70.62,-197.396],[75.996,-197.396],[86.319,-197.396],[80.22,-183.647],[102.417,-197.559]],5.011,1.183,1)},
    function galleryPrisms(){chandelier(d,2,[[73.377,ovalZ],[87.21,ovalZ],[98.416,-189.514],[88.521,-199.823],[95.552,-199.821],[80.284,-182.448]],10.334,.927,1)},
    function ivoryPrisms(){chandelier(d,4,[[48.553,-198.047],[48.553,-189.773],[48.553,-181.529]],10.363,1.662,2)},
    function cutGlass(){chandelier(d,5,[108.126,116.745].flatMap(x=>[-198.139,-189.665,-181.191].map(z=>[x,z])),12.069,1.568,2)}
 )
}

const ovalPoint=(a,y,r=1)=>[ovalX+rx*r*cos(a),y,ovalZ+rz*r*sin(a)]
function spindle(c,x,y,z,h){
 const {R,band,O,B}=c
 B(x,y+.073,z,.114,.141,.114,marble)
 band(x,y+h*.447,z,.041,h*.822,colonial,6)
 O(x,y+h*.349,z,.072,h*.174,.071,porcelain)
 band(x,y+h*.717,z,.059,.089,porcelain,6)
}
// Each wedge is a separate stone tread, with walk height from the very
// same angular boundaries as the collision sampler. Both flights descend.
function twin(d,sign){
 const {c,G}=d,{B,R,slab,panel,O,band}=c
 c.use(3,false)
 const r=.663,b=.997
 for(let j=0;j<15;j++){
    let a=sign*(endA+j*deltaA),v=a+sign*deltaA,y=gallery-j*step
    let p=(t,k,e)=>ovalPoint(t,e,k)
    slab(p(a,r,y),p(a,b,y),p(v,b,y),p(v,r,y),marble)
    slab(p(v,r,y),p(v,b,y),p(v,b,y-step-.002),p(v,r,y-step-.002),colonial)
    slab(p(a,r,y),p(v,r,y),p(v,r,rotunda-.013),p(a,r,rotunda-.013),[0xd2b787,9])
    R(...p(v,r,y-.013),...p(v,b,y-.013),.028,porcelain,5)
    for(let t of [0,.5]){
       let [x,h,z]=p(a+(v-a)*t,r+.016,y)
       spindle(c,x,h,z,.85-step*t)
    }
    R(...p(a,r+.016,y+.891),...p(v,r+.016,y+.891-step),.081,porcelain,7)
    R(...p(a,r+.016,y+.026),...p(v,r+.016,y+.026-step),.069,colonial,6)
    if(j<12)R(...p(a,r-.007,y-.381),...p(v,r-.007,y-.381-step),.036,gilt,6)
 }
 for(let [a,y]of [[endA,gallery],[endB,rotunda]]){
    let [x,t,z]=ovalPoint(a*sign,y,r+.017)
    B(x,t+.413,z,.243,.888,.247,porcelain)
    B(x,t+.871,z,.296,.147,.301,colonial)
    O(x,t+1.019,z,.117,.141,.119,marble)
 }
}
function ovalDeck(d){
 const {c,G}=d,{B,R,slab,panel,band,text,arc}=c
 c.use(3,false)
 // Small landing inside the oval, four steps to the Cotillion.
 panel([55.861,57.227,ovalZ-1.099,ovalZ+1.099],cotillion-.083,.166,porcelain)
 panel([58.431,58.903,ovalZ-1.09,ovalZ+1.09],rotunda-.095,.172,marble)
 for(let j=0;j<4;j++){
    let x=58.431-(j+.5)*.301,y=rotunda+step*(j+1)
    B(x,y-.093,ovalZ,.309,.186,2.194,marble)
    B(x+.143,y-.018,ovalZ,.021,.034,2.186,gilt)
 }
 for(let t of S){
    B(57.369,rotunda+2.469,ovalZ+t*1.115,3.231,5.186,.179,skyPearl)
    B(68.826,gallery+1.541,ovalZ+t*1.298,1.34,3.279,.197,marble)
    R(56.673,cotillion+.904,ovalZ+t*1.004,58.451,rotunda+.923,ovalZ+t*.993,.041,gilt)
 }
 B(57.297,rotunda+4.261,ovalZ,2.914,2.067,2.208,colonial)
 B(68.376,gallery+3.138,ovalZ,2.193,.753,2.637,colonial)
 panel([66.716,69.336,ovalZ-1.423,ovalZ+1.423],gallery-.128,.256,porcelain)
 G(66.723,rotunda,ovalZ,-H,()=>{
    B(0,1.099,-.251,2.759,2.234,.483,[0xbd9869,9])
    B(0,1.031,.076,1.933,1.891,.159,mahogany)
    B(0,1.029,.177,1.737,1.728,.07,glass)
    frame(c,0,1.027,.217,1.537,1.527,bronze,.079,.06)
    B(0,.959,.239,1.607,.037,.076,brass)
    B(0,.261,.437,1.759,.516,.396,colonial)
    B(0,.541,.443,1.841,.121,.521,marble)
    for(let t of S){
       B(t*.839,.841,.571,.051,.487,.052,gilt)
       R(t*.639,.993,.567,t*.973,.989,.559,.034,brass)
    }
    for(let j=-4;j<=4;j++)spindle(c,j*.226,2.431,-.076,.886)
    B(0,3.303,-.046,2.126,.149,.183,porcelain)
 })
}
function mosaic(d){
 const {c}=d,{R,slab,band}=c
 c.use(3,false)
 const y=rotunda
 const sliver=(i,j,r,R,h,s)=>slab(ovalPoint(i,h,r),ovalPoint(j,h,r),ovalPoint(j,h,R),ovalPoint(i,h,R),s)
 const n=72
 for(let k=0;k<n;k++){
    let a=k*tau/n,b=(k+1)*tau/n
    slab([ovalX,y,ovalZ],ovalPoint(a,y),ovalPoint(b,y),[ovalX,y,ovalZ],[0xd0a673,14])
    sliver(a,b,.957,.978,y+.006,onyx)
    sliver(a,b,.855,.934,y+.007,porcelain)
    sliver(a,b,.857,.874,y+.009,onyx)
    sliver(a,b,.912,.928,y+.009,onyx)
    sliver(a,b,.389,.474,y+.006,porcelain)
    sliver(a,b,.451,.471,y+.009,onyx)
    sliver(a,b,.392,.408,y+.009,onyx)
 }
 for(let k=0;k<16;k++){
    let a=k*tau/16
    for(let t of S){
       const u=ovalPoint(a,y+.012,.889),v=ovalPoint(a+t*.586,y+.012,.426)
       const angle=atan2(v[2]-u[2],u[0]-v[0])+H
       const stripe=(h,r,s)=>{
          let x=r*cos(angle),z=-r*sin(angle)
          slab([u[0]+x,h,u[2]+z],[u[0]-x,h,u[2]-z],[v[0]-x,h,v[2]-z],[v[0]+x,h,v[2]+z],s)
       }
       stripe(y+.013,.071,onyx)
       stripe(y+.016,.046,porcelain)
    }
 }
}

function trompe(d,j){
 const {c,G}=d,{B,R,O,image,band,slab,text,arc}=c
 const y=rotunda,h=heights[3],lo=endA,hi=PI-endA,a0=lo+(hi-lo)*j/6,a1=lo+(hi-lo)*(j+1)/6
 c.use(3,false)
 for(let t of S){
    for(let s=0;s<6;s++){
       const a=t*(a0+(a1-a0)*s/6),b=t*(a0+(a1-a0)*(s+1)/6)
       let [x,,z]=ovalPoint(a,0),[u,,v]=ovalPoint(b,0)
       let w=hypot(u-x,v-z),angle=atan2(t*(z-v),t*(u-x))
       const q=(j+(t<0?1:0))%4,u0=(q*256+1+s*254/6)/1024,u1=(q*256+1+(s+1)*254/6)/1024
       G(avg(x,u),y,avg(z,v),angle,()=>{
          image(0,h*.5,.009,w+.008,h,t>0?u0:u1,.003,t>0?u1:u0,.568,[0xffffff,15])
          B(0,.123,.073,w+.058,.209,.149,limestone)
          B(0,5.898,.079,w+.104,.147,.198,marble)
          B(0,5.754,.047,w+.083,.081,.159,gilt)
       })
    }
    let [x,,z]=ovalPoint(t*a0,y,.989)
    G(x,y,z,atan2(-cos(a0)/rx,-t*sin(a0)/rz),()=>{
       B(0,2.947,.121,.287,5.891,.186,[0x987457,5])
       for(let t of S)B(.136*t,2.957,.207,.033,5.869,.072,brass)
       B(0,.442,.17,.361,.887,.363,limestone)
       B(0,5.482,.191,.409,.522,.491,gold)
       B(0,5.79,.198,.644,.193,.497,pale)
       for(let u=-2;u<=2;u++){
          R(.071*u,5.254,.311,.123*u,5.621,.486,.039,gilt,5)
          O(.118*u,5.531,.512,.061,.11,.094,pale)
       }
       if(j===1||j===4){
          B(0,3.64,.287,.21,1.292,.133,brass)
          for(let k=-2;k<=2;k++){
             let p=.246*k,e=3.781+.11*abs(k)
             R(0,3.311,.347,p,e-.16,.646,.031,gilt,6)
             band(p,e-.078,.647,.069,.046,gilt,7)
             band(p,e+.017,.647,.037,.156,bright,6)
             O(p,e+.14,.646,.034,.079,.038,flame)
          }
       }
    })
 }
}
function clouds(d){
 const {c,G}=d,{B,O,R,arc,image,jewel,slab,text}=c
 const y=rotunda+heights[3]
 c.use(3,false)
 image(ovalX,y,ovalZ,rx*2+.134,rz*2+.129,.001,.582,.999,.999,[0xffffff,15],0,H)
 for(let t of S){
    const x=ovalX-rx*cos(endA)*t
    G(x,rotunda,ovalZ,t>0?H:-H,()=>{
       let h=t>0?3.613:5.374
       B(0,avg(heights[3],h),-.066,2.877,heights[3]-h,.213,[0xb78b60,9])
       if(t>0){
          arc(0,3.429,.139,1.083,1.263,.218,pale,24)
          painting(c,0,4.128,.157,0,1.056,.592,11)
       }
       for(let s of S){
          let x=s*1.269
          B(x,2.909,.073,.193,5.742,.279,[0xa08158,5])
          B(x,5.553,.174,.362,.317,.391,gold)
       }
       B(0,h+.047,.146,2.598,.149,.309,marble)
       B(0,5.813,.171,2.924,.262,.417,colonial)
       B(0,5.644,.227,2.947,.069,.411,gilt)
    })
 }
 for(let i=0;i<8;i++){
    const a=.533+tau*i/8,r=.423+.248*sin(i*2.391)
    let [x,v,z]=ovalPoint(a,y,r)
    for(let j=0;j<8;j++){
       let angle=j*2.397,s=.284+.11*sin(j*1.627+i*.631)
       O(x+.71*cos(angle),v-.167-.073*cos(i+j),z+.446*sin(angle),s*1.517,s*.381,s*.779,j%3?colonial:porcelain)
    }
    for(let j=0;j<4;j++){
       let [x,v,z]=ovalPoint(a+.244*j,y,.271+.526*sin(7*i+j))
       jewel(x,v-.061,z,.034,.026,.046,bright)
    }
 }
}

function sweep(d,j){
 const {c,G}=d,{B,R,O,panel,slab,text,band}=c
 c.use(2,false)
 const x=Xs,y=lobby+step*j*19,z=j?stairC:stairA,end=j?stairD:stairB,run=end-z
 if(!j){
    panel([x-stairW*.5,x+stairW*.5,stairB,stairC],lobby+3.078-.094,.188,porcelain)
    panel([x-1.39,x+1.39,stairB,stairC],lobby+3.078+.007,.014,[0x88403c,13])
    for(let t of S){
       B(x+t*(stairW*.5+.078),avg(lobby+4.878,gallery+4.103),avg(stairA,stairD),.161,gallery+4.103-lobby-4.878,stairD-stairA+.261,colonial)
       B(x+t*(stairW*.5-.08),gallery+3.821,avg(stairA,stairD),.219,.153,stairD-stairA+.261,gilt)
    }
    B(x,avg(lobby+4.863,gallery+4.171),stairA-.104,stairW+.223,gallery+4.171-lobby-4.863,.192,colonial)
    G(x,lobby+6.119,stairA+.029,0,()=>{
       painting(c,0,1.032,.068,0,2.399,1.343,12)
       text('THE PIERRE · NEW YORK',0,-.012,.111,1.586,.17,0,0x563718)
    })
    for(let t of S){
       let u=x+t*(stairW*.5-.16)
       R(u,lobby+19*step+.925,stairB-.114,u,lobby+19*step+1.02,stairC,.052,brass,8)
       O(u,lobby+.941,stairA-.046,.096,.148,.094,gold)
       for(let k=0;k<4;k++)cafeLight(c,x+t*(stairW*.5-.022),gallery+2.241,stairA+1.811+k*2.279,t<0?H:-H)
    }
 }
 for(let i=0;i<19;i++){
    let Y=y+step*(i+1),u=z+(i+.5)*tread
    B(x,Y-step*.536,u,stairW,step*1.078,tread+.009,porcelain)
    B(x,Y+.004,u,2.788,.01,tread+.006,[0x8d2633,13])
    B(x,Y-.071,u-tread*.5-.01,2.79,.161,.011,[0x7b3332,13])
    B(x,Y-.007,u-tread*.5-.017,2.799,.024,.021,gilt)
 }
 for(let s of S){
    let u=x+s*(stairW*.5-.162)
    for(let i=0;i<7;i++){
       const t=i/6,Z=z+t*run-.037,Y=y+19*step*t+.041
       band(u,Y+.49,Z,.032,.998,gilt,7)
       O(u,Y+.193,Z,.061,.082,.061,gilt)
    }
    R(u,y+1.022,z-.077,u,y+19*step+1.011,end-.03,.057,mahogany,8)
 }
}
function galleryWalls(d,j){
 const {c,G}=d,{B,R,O,arc,band,text}=c
 const x=[71.116,75.102,85.853,89.791,93.652][j]
 c.use(2,false)
 for(let t of S)G(x,gallery,t<0?-192.246:-187.309,t<0?0:PI,()=>{
    B(0,1.828,.053,3.81,3.308,.106,colonial)
    for(let s of S){
       B(s*1.731,1.923,.133,.193,3.739,.167,porphyry)
       B(s*1.741,3.511,.153,.361,.291,.251,gilt)
       B(s*1.751,.271,.219,.327,.491,.266,onyx)
    }
    frame(c,0,1.916,.116,2.873,2.761,[0xb09a78,6],.137,.147)
    if(t>0){
       painting(c,0,2.041,.141,0,1.758,1.052,8+(j+1)%6)
       for(let s of S)cafeLight(c,s*1.138,2.059,.213)
    }else{
       arc(0,1.973,.207,1.051,1.169,.114,wash,16)
       painting(c,0,1.933,.179,0,1.201,1.741,round(14+j*3)%8)
    }
 })
 if(j)return
 c.use(2,false)
 G(93.648,gallery,-203.926,0,()=>{
    for(let j=-2;j<=2;j++){
       let x=j*3.421
       frame(c,x,1.881,.11,3.259,3.26,limestone,.187,.141)
       painting(c,x,1.967,.151,0,2.398,1.327,8+j+2)
    }
 })
 for(let t of S){
    const g=t<0?-184.931:-193.752
    G(98.902,gallery,g,t<0?PI:0,()=>{
       let w=t<0?3.584:3.018
       B(t<0?0:2.782,2.868,.121,w,.498,.17,mahogany)
       text(t<0?'GRAND BALLROOM':'GARDEN FOYER',t<0?0:2.782,2.865,.213,w*.716,.192,0,sign)
       if(t<0)painting(c,0,1.691,.087,0,2.936,1.61,9)
    })
 }
}

function salon(d,j){
 const {c,G}=d,{B,R,O,arc,band,image,print}=c
 c.use(4,false)
 let z=-201.709+j*4.788
 for(let t of S){
   if(t>0&&(j===2||j===3))continue
   G(t<0?41.423:55.719,cotillion,z,t<0?H:-H,()=>{
      for(let s of S){
         B(2.219*s,2.832,.072,.342,5.423,.227,mahogany)
         B(2.224*s,2.839,.203,.177,5.369,.127,gilt)
         B(2.232*s,.456,.229,.532,.921,.381,onyx)
         B(2.228*s,5.207,.216,.488,.558,.419,brass)
         if(t>0)cafeLight(c,1.598*s,2.168,.172)
      }
      B(0,5.281,.091,4.714,.297,.219,mahogany)
      frame(c,0,2.913,.111,3.881,4.511,porphyry,.207,.183)
      frame(c,0,2.918,.234,3.577,4.267,pale,.046,.074)
      if(t<0){
         // Golden drapery, slung cords and cool reflective windows.
         B(0,2.756,.159,3.294,4.442,.173,[0x788998,4])
         for(let j=-3;j<=3;j++)B(.409*j,2.714,.28,.053,4.059,.078,pewter)
         for(let j=0;j<4;j++)B(0,1.233+j*.902,.283,3.087,.049,.077,pewter)
         for(let t of S){
            for(let i=0;i<9;i++){
               let x=t*(1.694-.103*i),z=.377+cos(i*PI)*.05
               R(x,4.794,z,x+t*.46,1.887,z,.091,[i%2?0xba9153:0xebc685,7],6)
               R(x+t*.46,1.887,z,x+t*.28,.097,z,.098,[i%2?0xba9153:0xebc685,7],6)
            }
            R(t*1.291,2.023,.611,t*1.904,1.86,.627,.044,gold)
            O(t*1.366,1.768,.611,.081,.181,.081,gilt)
         }
         O(0,4.764,.449,1.884,.417,.204,[0xc39762,7])
      }else{
         painting(c,0,3.009,.197,0,1.863,2.796,(j+4)%8)
      }
   })
 }
 if(j>1)return
 G(48.57,cotillion,j?-175.609:-203.872,j?PI:0,()=>{
    for(let i=-2;i<=2;i++){
       let x=i*2.893
       frame(c,x,2.691,.079,2.616,4.331,gilt,.093,.138)
       B(x,2.823,.164,2.39,3.886,.114,glass)
       B(x,4.874,.219,2.641,.189,.267,brass)
       B(x,.842,.125,2.641,.252,.196,ebony)
    }
 })
}
function ballroom(d,j){
 const {c,G}=d,{B,R,O,band,arc,fan,panel}=c
 const y=gallery,h=heights[5]
 c.use(5,false)
 if(j===0||j===1){
    const t=j*2-1,z=colZ[j]
    for(let x of colX){
       G(x,y,z,0,()=>{
          B(0,.373,0,1.121,.733,1.091,porcelain)
          B(0,.722,0,1.177,.133,1.138,colonial)
          band(0,2.977,0,.395,4.674,marble,17)
          for(let k=0;k<18;k++){
             let a=tau*k/18
             R(.397*cos(a),.772,.397*sin(a),.395*cos(a),4.978,.395*sin(a),.03,porcelain,5)
          }
          band(0,5.025,0,.481,.157,colonial,15)
          band(0,5.267,0,.493,.438,porcelain,12)
          B(0,5.543,0,1.309,.214,1.267,colonial)
          for(let k=0;k<12;k++){
             let a=tau*k/12
             O(.453*cos(a),5.291,.449*sin(a),.116,.169,.12,colonial)
             c.jewel(.552*cos(a),5.409,.547*sin(a),.098,.117,.098,porcelain)
          }
          for(let t of S){
             B(0,1.648,.463*t,.143,1.414,.169,brass)
             B(0,1.784,.562*t,.211,.971,.081,bright)
             for(let k=-2;k<=2;k++)B(0,1.791+.173*k,.608*t,.236,.026,.053,gilt)
          }
       })
    }
    G(112.46,y,t<0?-203.874:-175.594,t>0?PI:0,()=>{
       for(let t of S){
          for(let i=0;i<3;i++){
             let x=t*(3.426+i*2.181)
             B(x,2.736,.062,.455,5.439,.227,marble)
             B(x,.473,.139,.673,.916,.347,colonial)
             B(x,5.072,.218,.743,.407,.441,colonial)
             if(i<2){
                B(x+t*1.087,2.833,.108,1.512,4.049,.182,ice)
                frame(c,x+t*1.087,2.831,.221,1.713,4.176,colonial,.134,.211)
                for(let j=0;j<3;j++)B(x+t*1.087,2.315+j*.998,.242,1.534,.076,.068,porcelain)
             }
          }
       }
       arc(0,3.529,.197,1.548,1.761,.238,marble,19)
       fan(0,3.529,.169,1.514,ice,19)
       B(0,2.181,.114,3.021,2.683,.173,ice)
       for(let t of S){
          B(t*1.664,2.211,.187,.217,2.924,.211,marble)
          B(t*1.916,2.993,.232,.146,4.249,.193,porcelain)
       }
       B(0,.671,.541,3.531,1.353,.916,charcoal)
       B(0,.624,1.009,2.883,1.176,.081,ink)
       B(0,1.373,.541,3.905,.161,1.041,onyx)
       G(0,1.449,.473,0,()=>bouquet(c,0,1.597,true))
    })
 }
 const z=-201.824+j*4.841
 for(let t of S){
    if(t<0&&(j===2||j===3))continue
    G(t<0?103.341:121.541,y,z,t<0?H:-H,()=>{
       B(0,5.127,.13,4.781,.336,.423,colonial)
       frame(c,0,2.63,.089,4.239,4.369,colonial,.217,.156)
       frame(c,0,2.631,.212,3.768,3.899,marble,.13,.141)
       for(let u of S){
          B(u*2.181,2.703,.213,.367,5.371,.411,porcelain)
          B(u*2.181,5.101,.191,.537,.413,.547,colonial)
          B(u*2.181,.417,.093,.518,.841,.477,marble)
       }
       B(0,2.719,.091,3.597,3.846,.092,[0xb9b2a6,6])
       if(j%2)cafeLight(c,0,1.971,.179)
    })
 }
 B(112.402,y+h-.163,z,18.254,.313,.461,porcelain)
 B(112.413,y+h-.368,z,18.266,.104,.551,colonial)
 for(let x of colX){
    B(x,y+h-.183,z,.389,.331,4.881,marble)
    B(x,y+h-.391,z,.513,.101,4.879,porcelain)
 }
}

function prepareView(group,view,site){
 if(site.current!==0)return
 const [u,v]=site.toLocal(view.x,view.z),x=u+U,z=v+V,y=view.y-site.Y
 const near=inside(hotel,x,z,4.297),upper=near&&y>3.191&&y<14.775
 const stairs=near&&abs(x-Xs)<6.875&&z>-210.118&&z<-183.162&&y<12.106
 const north=z<N+.357&&z>N-27.429&&abs(x-Xs)<20.431&&y<9.896
 const west=x<A+.613&&x>A-26.031&&abs(z-door)<12.371&&y<7.259
 const lobby=inside(hotel,x,z,.407)&&y<5.159||stairs
 const cafe=lobby&&x<58.733
 const arrival=upper&&x>65.116&&x<107.446||stairs
 const oval=upper&&x>51.021&&x<84.033
 const cot=upper&&x<63.891
 const grand=upper&&x>89.797
 const frame=(lobby||north||west?1:0)+(cafe||west?2:0)+(arrival||oval||grand||north?4:0)+
   (oval||arrival&&x<82.631||cot?8:0)+(cot||oval?16:0)+(grand||arrival&&x>81.601?32:0)
 const objects=(lobby||north&&z>N-8.966||west&&x>A-6.144?1:0)+(cafe||west&&x>A-6.144?2:0)+
   (arrival?4:0)+(oval?8:0)+(cot?16:0)+(grand?32:0)
 const street=y<32.7&&(!near||x<47.431||z<N+6.339||z>D-1.112||y>14.515)
 const fine=y<18.166&&street&&x>59.749&&x<109.781&&z<N+4.017
 const shell=!inside(hotel,x,z,-.317)||y>13.804
 const club=shell&&(z>N+2.517||x<A-.807||x>E+.731||y>15.492)
 const flags=(shell?16384:0)+(club?32768:0)+frame+objects*64+(street?4096:0)+(fine?8192:0)
 if(group.prVisible===flags)return
 group.prVisible=flags
 for(let child of group.children){
   const tag=child.material?.userData
   if(tag?.prClub){child.visible=club;continue}
   if(tag?.prShell){child.visible=shell;continue}
   if(tag?.prClose){child.visible=tag.prClose===2?fine:street;continue}
   const room=tag?.prRoom
   if(room)child.visible=!!((room[1]===0||room[1]===3?frame:objects)&(1<<room[0]))
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.fifthPierre||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(x0,0,z0,b.ry,()=>{
    if(d.near)k.phases(function signs(){labelsAt(d)},function media(){assets(d)},function mural(){frescos(d)},function lighting(){palette(d)})
    if(d.near)k.phases(function exteriorOnly(){d.zone=d.a.shell})
    for(let i=0;i<7;i++)for(let j=0;j<[5,4,3,3,1,17,1][i];j+=4)k.phases(function tier(){openings(d,i,j)})
    for(let i=0;i<4;i++){
       for(let lo=0;lo<(i%2?7:3);lo+=3)k.phases(function crown(){crest(d,i,lo)})
       k.phases(function roof(){mansard(d,i)})
    }
    if(d.near)k.phases(function entrances(){d.zone=null})
    for(let i=0;i<4;i++){
       k.phases(function podium(){pedestal(d,i)})
       for(let j=0;j<[5,16,6,13][i];j++)k.phases(function pier(){beaux(d,i,j)})
    }
    if(!d.far){
       k.phases(function baseWalk(){if(d.near)apron(d)},function revolving(){doors(d,false)},function fifth(){doors(d,true)},function scrolls(){marquee(d)})
    }
    k.phases(function service(){if(d.near)d.zone=d.a.club;clubBody(d)})
    for(let i=0;i<8;i++){
       k.phases(function copper(){clubBand(d,i)})
       for(let j=0;j<[5,7,4,8,4,1,5,1][i];j++)k.phases(function clubLights(){clubBay(d,i,j)})
    }
    for(let i=0;i<4;i++)k.phases(function column(){marbleColumns(d,i)})
    for(let i=0;i<3;i++)k.phases(function garden(){court(d,i)},function gates(){ironwork(d,i)})
    if(!d.far)for(let x of cafeX)for(let z of cafeZ)k.phases(function umbrella(){terrace(d,x,z)})
    if(!d.near)return
    k.phases(function indoor(){d.zone=null})
    for(let f=0;f<6;f++){
       k.phases(function salonFloor(){carpet(d,f);joins(d,f)})
       if(!f||f===2)k.phases(function landing(){lift(d,f)})
       for(let j=0;j<walls[f].length;j+=6)k.phases(function partitions(){sealWalls(d,f,j)})
       fillRoom(d,f)
    }
    for(let i=0;i<2;i++)k.phases(function concierge(){bellDesk(d,i)},function ascent(){sweep(d,i)})
    for(let i=0;i<piers.length;i++)k.phases(function lobbyBays(){halls(d,i)})
    for(let j=0;j<4;j++)k.phases(function drinks(){bottles(d,0,j)},function alcove(){accents(d,j)})
    k.phases(function twoE(){lounge(d)})
    for(let j=0;j<5;j++)k.phases(function dining(){perrineAt(d,j)},function arrival(){galleryWalls(d,j)})
    for(let j=0;j<6;j++)k.phases(function muralRoom(){trompe(d,j)},function reception(){ballroom(d,j)},function cotillion(){salon(d,j)})
    k.phases(function steps(){ovalDeck(d)},function ciel(){clouds(d)},function tessera(){mosaic(d)})
    for(let sign of S)k.phases(function spiral(){twin(d,sign)})
    pendants(d)
 })
}
const bins=['1040809','1081206']
;(window.Landmarks||={}).fifthPierre={
 bins,ignoreBins:bins,north:29,lon:-73.97166548745444,lat:40.765087477150836,w:84,depth:94,h:156.865,
 label:'The Pierre',nearRange:31,midRange:542,phased:true,phaseMid:true,phaseFar:true,
 init,build,block,walk,lifts,prepareView,diners,hosts
}
})()
