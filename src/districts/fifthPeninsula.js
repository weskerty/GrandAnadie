// Hotel Gotham, 700 Fifth Avenue. Local north follows the W 55th Street
// party line. The roof courts, terraces, meeting suites and twin elevator
// cores are laid out on the public event diagrams in research/fifthPeninsula.md.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(t,a=0,b=1)=>min(max(t,a),b)
const W=-52.805,E=-14.355,N=-30.847,A=-.244,M=avg(W,E),court=-15.781
const x0=-452.697024641,z0=-4814.912552031,turn=.06274657313916199
const L=[.624,4.332,10.493,77.461,84.233],HGT=[3.466,5.854,4.113,5.925,3.727]
const [grade,lobby,events,spa,roof]=L,shop=.061,restaurant=6.541,eye=1.655
const X=-36.884,Q=-21.79,shaft=-20.459
const ends=['Street & Wempe','Reception & Gotham','Meeting Rooms','Pool','Pen Top'],floors=[1,2,3,22,23]
const aims=[-1.733,1.812,1.974,-1.779,1.674]
const lifts=ends.flatMap((title,f)=>ends.flatMap((name,j)=>f===j?[]:[{
 bank:'The Peninsula',building:'The Peninsula',x:X,z:Q,y:L[f],r:1.144,fromFloor:floors[f],toFloor:floors[j],name,
 deckLabel:'Peninsula · '+title,landingLabel:'Peninsula · '+title,duration:1.823+.233*abs(floors[f]-floors[j]),
 to:{x:X,z:Q,y:L[j],yaw:aims[j],pitch:.011,fov:69}
}]))
const port=3.432,rise=.151,depth=1.848,entrance=N-depth
const door=-45.350,jewel=avg(N,A)
const veil=4.315,wing=(E-W-2*veil)/6,bays=[0,1,2,3,4,5].map(i=>W+(i+.5)*wing+(i>=3?2*veil:0))
const easterly=[0,1,2,3,4].map(i=>N+(i+.5)*(A-N)/5)
const ashlar=[[W,-49.918,-17.164],[-49.918,-37.245,A],[-37.245,-29.269,court],[-29.269,E,A]]
const ceilY=f=>L[f]+HGT[f]
const cut=[M-6.625,M+6.625,N,-23.69],well=[M-4.101,M+4.101,N,-23.69]
const run=.283,span=1.531,end=span+18*run,ford=-24.956,start=-27.977,lip=-26.284
const step=(lobby-grade)/23,throat=1.092
const stairC=[-25.797,-21.412,-23.254,-21.583],pedal=(restaurant-lobby)/14
const canopy=[-51.971,-16.31,-27.219,-5.206]
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function remove(rects,[x,X,z,Z]){
 const out=[]
 for(let [a,b,c,d]of rects){
   if(a>=X||b<=x||c>=Z||d<=z){out.push([a,b,c,d]);continue}
   if(a<x)out.push([a,x,c,d])
   if(b>X)out.push([X,b,c,d])
   if(c<z)out.push([max(a,x),min(b,X),c,z])
   if(d>Z)out.push([max(a,x),min(b,X),Z,d])
 }
 return out
}
function boundary(x,r=0){
 let end=N
 for(let [a,b,z]of ashlar)if(x>=a-abs(r)&&x<=b+abs(r))end=r<0&&end!==N?min(end,z):max(end,z)
 return end
}
function inFoot(x,z,r=0){return x>=W-r&&x<=E+r&&z>=N-r&&z<=boundary(x,r)+r}
const blocks=ends.map(()=>[]),decor=ends.map(()=>[]),walls=ends.map(()=>[])
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.147,y=L[f]){
 decor[f].push({kind,x,z,w,d,rot,n,y})
 if(clear!==false){
    const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+clear
    const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+clear
    blocks[f].push([x-dx,x+dx,z-dz,z+dz])
 }
}
function wall(f,x,u,z,v,m=0,y=0,top=HGT[f]){
 walls[f].push([x,u,z,v,m,y,top])
 blocks[f].push([x-.194,u+.194,z-.194,v+.194])
}

function level(y){
 if(y<avg(grade,lobby))return 0
 if(y<avg(lobby,events))return 1
 if(y<48)return 2
 if(y<avg(spa,roof))return 3
 return 4
}
function stairs(x,z){
 if(!inside(cut,x,z))return null
 const u=abs(x-M)
 if(z<start){
    if(u>3.796)return u<4.195?NaN:null
    return grade
 }
 if(z<lip&&u>1.681&&u<4.173)return NaN
 if(u<=span){
    if(z> -23.98)return NaN
    return grade+step*fit(ceil((z-start)*5/(lip-start)),0,5)
 }
 if(z<lip&&u<1.681)return grade+step*fit(ceil((z-start)*5/(lip-start)),0,5)
 if(abs(z-ford)>throat-.189){
    if(u>4.17&&z<ford-throat)return null
    return NaN
 }
 return grade+step*(5+fit(ceil((u-span)/run),1,18))
}
function kitchen(x,z){
 if(!inside(stairC,x,z))return null
 return lobby+pedal*fit(ceil((x-stairC[0])*14/(stairC[1]-stairC[0])),1,14)
}
function walk(x,z,h=grade+eye){
 const f=level(h-eye)
 if(!f){
    if(z<=N&&z>=entrance-.32&&abs(x-M)<2.333){
       if(z<entrance)return grade-rise*6-.162*fit((entrance-z)/.32)
       return grade-rise*(6-fit(ceil((z-entrance)*6/depth),0,6))
    }
    if(x<E+1.893&&x>E-1.335&&abs(z-jewel)<1.288){
       if(x>E+.93)return -.19-.113*fit((x-E-.93)/.904)
       return -.19+(shop+.19)*fit((E-x+.93)/1.941)
    }
    if(z>N-1.169&&z< -22.807&&abs(x-door)<1.271){
       if(z<N-.344)return -.26-.155*fit((N-.344-z)/.825)
       return -.26+(grade+.26)*fit((z-N+.344)/8.376)
    }
 }
 if(!inFoot(x,z))return
 if(f<2){
    const t=stairs(x,z)
    if(t!==null)return Number.isFinite(t)?t:undefined
    if(f===1){
       const u=kitchen(x,z)
       if(u!==null)return u
       if(x>stairC[1]||x> -25.213&&z>stairC[3])return restaurant
    }else if(x> -26.528)return shop
 }
 return L[f]
}
function block(x,z,h=grade+eye){
 const f=level(h-eye)
 if(!f){
    if(z<N+.978&&z>entrance-.243&&abs(x-M)<5.436){
       if(abs(x-M)<1.441)return false
       if(abs(x-M)<2.42)return z>entrance-.151
       return z>N-1.448
    }
    if(x>E-.943&&x<E+.317&&abs(z-jewel)<1.018)return false
    if(z<N+.995&&z>N-.384&&abs(x-door)<.931)return false
 }
 if(!inFoot(x,z,.228))return false
 if(x<W+.559||x>E-.595||z<N+.553||z>boundary(x,-.492)-.517)return true
 if(f<2){
    const q=stairs(x,z)
    if(q!==null)return !Number.isFinite(q)
 }
 if(f===4&&(!inside(canopy,x,z,-.242)||z> -19.564&&x> -43.385&&x< -25.129))return true
 for(let r of blocks[f])if(inside(r,x,z))return true
 return false
}
// Third-floor plate. Coordinates follow the east and north party walls.
// Service rooms behind the door leaves are closed, with clear transfer space
// along the elevator hall and the full gallery overlooking the Gramercy room.
const map3=(i,j)=>[E-(i-22)/15.164,N+(502-j)/15.05]
const suite3=[
 [22,42,163,315,'GRAMERCY'],[22,315,113,411,'SUTTON'],
 [22,411,147,502,'TRIBECA'],[347,410,470,502,'CHELSEA'],[470,413,606,502,'GREENWICH']
].map(([i,j,u,v,t])=>[...map3(u,v),...map3(i,j),t])
function layout(){
 for(let [x,z,w,r]of [[-47.989,-22.006,6.897,9.266],[-20.37,-15.61,7.872,6.791]]){
    for(let s of S)for(let t of S){
       let a=x+s*w*.5,b=z+t*r*.5
       blocks[4].push([a-.224,a+.224,b-.224,b+.224])
    }
 }
 for(let f=0;f<L.length;f++){
    for(let x of [X,-30.365]){
       wall(f,x-1.588,x+1.588,shaft,shaft+.349,4)
       blocks[f].push([x-1.785,x+1.785,shaft-.179,court+.317])
    }
    wall(f,X+1.586,-31.946,shaft+.046,shaft+.319,1)
    blocks[f].push([X+1.379,-31.713,shaft-.149,court+.207])
 }
 for(let s of S){
    let w=M+s*4.102
    wall(0,w-.151,w+.151,N+.232,-25.89,1)
    wall(1,w-.125,w+.125,N+.391,-25.908,1)
    let u=M+s*6.747
    wall(0,u-.131,u+.131,-26.243,-23.631,2)
    let [j,r]=s===1?[M+4.11,M+6.748]:[M-6.748,M-4.11]
    wall(0,j,r,-26.253,-26.008,3)
    wall(1,j,r,-26.251,-26.015,3,0,1.112)
    item(0,'urn',M+s*2.743,-27.559,.843,.846,0,0,.162)
    item(0,'flake',M+s*1.178,-24.172,.384,.355,0,0,.087,grade+step*5)
 }
 wall(0,M-6.786,M+6.786,-23.819,-23.549,1)
 wall(1,M-6.787,M+6.787,-23.81,-23.551,1,0,1.084)
 wall(1,M-4.164,M+4.164,-23.522,-23.263,3,0,HGT[1])
 wall(0,-26.776,-26.526,N+.312,-.452,1)
 wall(0,-42.943,-42.637,N+.345,-23.568,3)
 wall(0,-52.417,-46.636,-27.418,-27.116,3)
 wall(0,-46.643,-46.337,-30.57,-24.593,3)
 wall(0,-46.637,-46.358,-24.598,-20.159,1)
 wall(0,-46.58,-38.452,-20.407,-20.121,1)
 wall(0,-28.785,-26.695,-20.405,-20.108,1)
 blocks[0].push([W,-46.561,N,A],[-46.525,-26.684,-20.21,A],[-42.866,M-4.07,N+.101,-23.599],[M+4.01,-26.59,N+.147,-23.631])
 wall(0,-26.697,-14.732,-.849,-.574,2)
 // The lounge doors face the head of the western stair.
 wall(1,-42.438,-42.175,N+.319,-26.279,3)
 wall(1,-42.438,-42.175,-23.441,-22.843,3)
 wall(1,-52.386,-42.187,-23.174,-22.854,1)
 wall(1,-49.506,-47.524,-16.135,-15.861,1)
 wall(1,-43.814,X-1.489,-16.179,-15.86,1)
 wall(1,-49.612,-49.347,-16.309,-.446,3)
 wall(1,-49.402,-37.459,-1.198,-.876,1)
 wall(1,-37.887,-37.595,-16.17,-.947,1)
 wall(1,-39.764,-39.476,-15.984,-9.716,3)
 wall(1,-39.764,-39.476,-7.141,-.911,3)
 wall(1,-52.536,-49.862,-17.599,-17.311,3)
 wall(1,-49.99,-49.686,-17.821,-16.074,3)
 wall(1,X-1.588,X-1.25,-20.38,-16.052,1)
 wall(1,-28.955,-28.65,-20.298,-15.673,1)
 wall(1,-28.733,-25.374,-20.318,-20.061,1)
 blocks[1].push([W,-49.451,-16.65,A],[-39.662,-37.351,-15.941,A],[-38.257,-25.338,-20.225,A])
 // Clement, a raised dining room reached from the east stair hall.
 const [u,v,j,r]=stairC
 wall(1,-25.966,-25.675,N+.329,j+.145,3)
 wall(1,-25.419,-25.189,r-.113,A-.085,2)
 wall(1,u,v,j-.116,j+.132,2)
 wall(1,u,v,r-.145,r+.101,2)
 wall(1,-21.664,v,N+.397,j-.109,3)
 wall(1,-25.414,-14.643,-1.283,-.965,2)
 wall(1,-25.35,-20.983,-13.154,-12.938,2)
 wall(1,-18.423,-14.631,-13.155,-12.936,2)
 blocks[1].push([u-.141,v+.13,N+.251,j],[-25.309,-14.872,-1.013,A])
 // Third-floor meeting suites.
 function plan(a,b,c,e,m=1){
    const [x,z]=map3(c,e),[u,v]=map3(a,b)
    wall(2,x,u,z,v,m)
 }
 function omit(a,b,c,e){
    let [x,z]=map3(c,e),[u,v]=map3(a,b)
    blocks[2].push([x,u,z,v])
 }
 plan(29,48,240,52)
 for(let [a,b]of [[50,102],[128,166],[190,251],[278,317]])plan(161,a,165,b,3)
 plan(23,313,141,317)
 plan(112,316,116,344)
 plan(112,383,116,411)
 plan(23,409,148,413)
 plan(147,381,151,411)
 plan(147,440,151,497)
 plan(134,381,258,386)
 plan(152,413,169,440,2)
 plan(171,383,174,501)
 plan(248,389,262,501)
 plan(266,407,332,410)
 plan(343,407,373,411)
 plan(410,407,467,411)
 plan(468,407,470,449)
 plan(468,477,470,501)
 plan(469,409,499,413)
 plan(528,411,598,415)
 plan(344,409,348,501)
 plan(238,51,242,337)
 plan(388,362,453,366)
 plan(480,362,534,366)
 plan(537,362,541,410)
 plan(243,338,244,350)
 plan(388,276,392,345)
 plan(391,337,535,342)
 plan(461,346,465,366)
 omit(155,413,338,501)
 omit(242,35,535,338)
 omit(539,35,607,411)
 omit(390,342,458,364)
 for(let j of [132,225])plan(85,j-4,98,j+4,1)
 for(let [i,j]of [[90,316],[90,410],[452,410],[568,411],[352,493]])plan(i-5,j-6,i+6,j+6,3)
 // Pool deck. The swimming lane itself is deliberately off the walking route.
 wall(3,-42.516,-38.364,-20.392,-20.091,2)
 wall(3,-42.536,-42.251,-20.334,-4.227,2)
 wall(3,-49.865,-42.324,-4.584,-4.239,1)
 wall(3,-28.937,-25.711,-20.388,-20.151,2)
 wall(3,-25.779,-25.564,-20.348,-3.519,2)
 wall(3,-25.767,-16.469,-3.897,-3.578,2)
 wall(3,-51.965,-51.653,-28.487,-4.538,2)
 wall(3,-52.111,-16.318,-28.813,-28.586,2)
 blocks[3].push([-16.439,E,N,A],[W,-51.786,N,A],[W,E,N,-28.698],[-42.421,-25.68,-20.11,A],[W,E,-3.732,A])
 blocks[3].push([-22.955,-18.684,-23.526,-6.576])
 // Penthouse link, glazed terrace doors and dry service core.
 wall(4,-43.479,X-1.566,-20.409,-20.135,2)
 wall(4,-28.807,-25.409,-20.408,-20.126,2)
 wall(4,-43.509,-43.216,-20.37,-5.58,2)
 wall(4,-25.513,-25.289,-20.387,-5.475,2)
 wall(4,-43.311,-25.402,-24.454,-24.244,2)
 blocks[4].push([-43.46,-25.377,N,-24.325],[-44.954,-44.436,-26.31,-23.958],[-44.958,-44.459,-21.847,-19.494],[-23.126,-16.4,-19.889,-19.361])
}
layout()
function furnish(){
 for(let f=0;f<5;f++){
    for(let x of [-39.123,-28.014]){
       if(f===1&&x===-28.014)continue
       item(f,'service',x,-20.897,.58,.562,0,0,.113)
    }
 }
 item(0,'hotel',-45.852,-21.739,.712,1.474,0,0,.102)
 item(0,'spray',-42.753,-21.05,.822,.768,0,0,.156)
 item(0,'seat',-39.959,-23.016,1.549,.753,0,0,.164)
 for(let z of [-26.728,-20.912,-10.725,-4.859]){
    item(0,'time',-18.761,z,1.991,.787,0,0,.128,shop)
    item(0,'fawn',-18.718,z+1.017,.539,.61,PI,0,.113,shop)
    item(0,'fawn',-18.718,z-1.017,.539,.61,0,0,.113,shop)
 }
 for(let z of [-24.677,-18.552,-12.498,-6.424]){
    item(0,'case',-23.047,z,2.45,.936,H,0,.169,shop)
 }
 for(let z of [-27.932,-21.588,-9.109,-3.417])item(0,'watch',E-1.267,z,2.692,.663,H,0,.107,shop)
 for(let x of [E-2.508,E-7.468])item(0,'watch',x,N+1.219,2.692,.663,PI,0,.093,shop)
 for(let z of [-27.568,-23.522,-19.484,-15.424,-11.412,-7.358,-3.742])item(0,'book',-26.113,z,3.561,.625,H,0,.182,shop)

 item(1,'desk',-47.963,-18.979,4.282,.805,H,0,.136)
 item(1,'bell',-42.042,-17.829,2.583,.74,PI)
 item(1,'spray',-48.629,-22.205,.885,.817)
 item(1,'seat',-40.113,-16.717,2.164,.762,PI)
 item(1,'orchid',-45.186,-18.969,1.261,1.265)
 for(let z of [-13.412,-9.103,-4.379]){
    item(1,'seat',-48.623,z,2.622,.843,H)
    item(1,'table',-47.136,z,1.041,.608,H)
    for(let s of S)item(1,'velvet',-46.042,z+s*.699,.796,.814,-H+s*.361)
 }
 for(let [x,z]of [[-41.803,-13.338],[-41.803,-5.267]]){
    item(1,'table',x,z,1.418,.762,0,1)
    for(let s of S)item(1,'velvet',x+s*.861,z+1.017,.796,.814,PI+s*.279)
 }
 for(let [x,z,a]of [[-47.477,-24.123,PI],[-44.517,-24.123,PI],[-46.261,-29.375,0],[-43.823,-29.375,0]]){
    item(1,'banquette',x,z,2.094,.901,a)
    let u=cos(a)
    item(1,'cocktail',x,z+u*.968,.741,.611)
    for(let s of S)item(1,'velvet',x+s*.654,z+u*1.724,.796,.814,a+PI+s*.143)
 }
 item(1,'console',-50.071,-26.871,4.675,.839,H)
 for(let i=0;i<3;i++)item(1,'stool',-49.366,-28.138+i*1.23,.565,.571,-H)
 item(1,'orchid',-51.46,-23.96,1.261,1.265)
 for(let z of [-13.6,-9.114,-4.658])item(1,'chandelier',-44.326,z,.01,.01,0,0,false)
 for(let x of [-47.455,-44.458])item(1,'chandelier',x,-26.795,.01,.01,0,1,false)

 for(let x of [-17.151,-22.449])for(let z of [-10.689,-7.46,-4.161]){
    item(1,'meal',x,z,1.33,1.327,0,0,.057,restaurant)
    for(let s of S)item(1,'supper',x,z+1.048*s,.675,.596,s>0?PI:0,0,.085,restaurant)
 }
 for(let [x,z]of [[-16.322,-25.392],[-16.322,-21.718],[-16.322,-18.057],[-16.322,-14.683]]){
    item(1,'meal',x,z,1.33,1.327,H,0,.057,restaurant)
    for(let s of S)item(1,'supper',x+s*1.104,z,.675,.596,-H*s,0,.085,restaurant)
 }
 item(1,'clement',-23.631,-16.732,5.689,.833,H,0,.124,restaurant)
 for(let j=0;j<5;j++)item(1,'stool',-22.786,-18.819+j*1.049,.565,.571,-H,0,.125,restaurant)
 item(1,'rack',-19.144,-29.336,2.981,1.014,0,0,.148,restaurant)
 item(1,'spray',-18.994,-26.717,.791,.817,0,1,.137,restaurant)

 for(let z of [-16.924,-12.043,-7.216,-3.48]){
    for(let x of [-21.571,-16.785]){
       item(2,'linen',x,z,1.621,1.621,0,0,.064)
       for(let j=0;j<7;j++){
          const t=j*tau/7
          item(2,'chair',x+1.065*sin(t),z+1.065*cos(t),.442,.461,t+PI,0,.074)
       }
       item(2,'chandelier',x,z,.01,.01,0,2,false)
    }
 }
 for(let [i,[x,z,u,v]]of suite3.entries())if(i){
    const xx=avg(x,u),zz=avg(z,v),angle=i<3?0:H
    item(2,'board',xx,zz,2.907,1.327,angle)
    for(let s of S)for(let j of [-1,0,1]){
       item(2,'chair',xx+.963*j*cos(angle)+s*.971*sin(angle),zz-.963*j*sin(angle)+s*.971*cos(angle),.442,.461,angle+(s>0?PI:0))
    }
    item(2,'chandelier',xx,zz,.01,.01,0,2,false)
 }
 item(2,'spray',-27.852,-8.518,.771,.706)
 item(2,'service',-44.592,-23.463,.58,.562,0,1)
 item(2,'desk',-26.762,-4.943,2.812,.682,0,1)

 for(let z of [-22.088,-19.251,-16.374,-13.524,-10.647,-7.781]){
    item(3,'chaise',-17.237,z,2.011,.832,PI)
    item(3,'side',-17.285,z+1.164,.383,.392)
 }
 for(let [x,z]of [[-17.629,-24.712],[-16.659,-4.994],[-27.582,-23.134],[-43.572,-26.512],[-48.716,-4.977],[-44.038,-5.134]])item(3,'tree',x,z,.691,.69,0,0,.16)
 for(let z of [-18.533,-15.668,-12.826,-9.941,-7.174]){
    item(3,'chaise',-44.128,z,2.011,.832,0)
    item(3,'chaise',-48.444,z,2.011,.832,PI)
 }
 item(3,'desk',-32.055,-26.386,3.422,.77,0,2)
 item(3,'seat',-39.109,-27.276,3.022,.829,0,0)

 item(4,'pen',-20.147,-21.274,5.906,1.031,PI)
 for(let j=0;j<7;j++)item(4,'stool',-22.431+j*.774,-22.228,.565,.571,0)
 for(let j=0;j<3;j++){
    item(4,'bistro',-20.015,-16.607+j*3.888,.741,.747)
    item(4,'patio',-17.465,-16.607+j*3.888,2.038,.932,-H)
    for(let s of S)item(4,'deck',-20.013,-16.607+j*3.888+s*1.058,.735,.729,s>0?PI:0)
    item(4,'patio',-46.211,-16.137+j*3.636,2.038,.932,-H)
    item(4,'bistro',-47.723,-16.137+j*3.636,.741,.747)
    item(4,'deck',-48.738,-16.137+j*3.636,.735,.729,H)
 }
 for(let j=0;j<3;j++){
    item(4,'patio',-50.947,-25.319+j*2.917,2.038,.932,H)
    item(4,'bistro',-49.642,-25.319+j*2.917,.741,.747)
 }
 for(let [x,z]of [[-17.31,-18.983],[-23.791,-6.873],[-18.028,-6.685],[-51.003,-17.617],[-50.038,-6.532],[-47.532,-6.499],[-44.591,-24.986]])item(4,'tree',x,z,.691,.69)
}
furnish()

// Seat anchors are derived from the very same individual chairs that feed
// the instance batch. The bar stool reference is the top of the foot rest.
const diners=[]
function dinersAt(f,kind,ids,h,foot=0){
 const seats=decor[f].filter(s=>s.kind===kind)
 for(let i of ids){
    const {x,z,rot,y}=seats[i]
    diners.push([x,z,rot,y+foot,h-foot])
 }
}
dinersAt(1,'velvet',[0,3,7,11,12,17],.547)
dinersAt(1,'supper',[0,1,6,7,9,12,13,16],.547)
dinersAt(2,'chair',[5,6,10,24,25],.558)
dinersAt(4,'stool',[1,3,4],.773,.317)
dinersAt(4,'deck',[0,1,5,6],.547)
function exterior(d){
 const {a,T,k}=d
 if(a.outer)return
 a.outer=true
 a.outside=new T.MeshStandardMaterial({vertexColors:true,roughness:.731,metalness:.121,side:T.DoubleSide})
 a.carved=a.outside.clone()
 a.carved.userData.phSpot=1
 a.shine=new T.MeshBasicMaterial({color:0xe5dcc7})
 a.shine.userData.noShadow=true
 const pipe='varying vec3 vG,vGN; varying vec2 vGU;\n'
 function stone(color,course=1){
   const m=new T.MeshStandardMaterial({color,roughness:.826,metalness:.007,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'Peninsula.marble.'+course
   m.onBeforeCompile=s=>{
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
      const mat3 basis=mat3(.998032,0.,.062705,0.,1.,0.,-.062705,0.,.998032);
      vG=basis*((modelMatrix*vec4(position,1.)).xyz-vec3(-452.697025,18.677707,-4814.912552));
      vGN=basis*mat3(modelMatrix)*normal;vGU=uv;
      #include <project_vertex>`)
     s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q=abs(vGN.y)>.6?vG.xz:vec2(abs(vGN.x)>.5?vG.z:vG.x,vG.y);
       vec2 cell=q/vec2(${course===1?'1.971,.523':course===2?'2.127,.653':'.309,.227'});
       cell.x+=mod(floor(cell.y),2.)*.5;
       vec2 edge=abs(fract(cell+.5)-.5),slope=fwidth(cell)+.00001;
       slope.x=min(slope.x,slope.y*3.);
       vec2 groove=(1.-smoothstep(vec2(.006),slope*.74+.012,edge))*(1.-smoothstep(vec2(.1),vec2(.57),slope));
       float split=max(groove.x,groove.y);
       float tone=fract(sin(dot(mod(floor(cell),vec2(94.)),vec2(43.741,14.443)))*5153.512);
       vec2 t=q*vec2(3.216,3.537);
       float a=cos(t.x+sin(t.y*1.66)+cos(t.x*.72+t.y*.814));
       float r=sin(t.y*.41+t.x*.848+.672*a+.177*sin(t.y*6.43-t.x*3.37));
       float det=1.-smoothstep(.006,.147,length(fwidth(q)));
       float fleck=det*(.071*pow(abs(r),14.)+.039*a);
       float amount=${course===1?'.504':course===2?'.164':'.418'};
       float tint=${course===3?'.826+.163*tone':'.99+.041*tone-fleck'};
       outgoingLight*=tint*(1.-split*amount);
       #include <opaque_fragment>`)
   }
   return m
 }
 a.masonry=stone(0xd2c9be);a.upper=stone(0xd4cdc4,2);a.slate=stone(0x3d424a,3)
 a.green=new T.MeshStandardMaterial({color:0x618679,metalness:.46,roughness:.367,side:T.DoubleSide})
 a.frame=new T.MeshStandardMaterial({color:0x3b3734,metalness:.31,roughness:.452,side:T.DoubleSide})
 a.pale=new T.MeshStandardMaterial({color:0xd8d1c0,roughness:.745,side:T.DoubleSide})
 a.brass=new T.MeshStandardMaterial({color:0xbba072,metalness:.515,roughness:.302})
 a.bulb=new T.MeshBasicMaterial({color:0xffebc4})
 function pane(t){
   const m=new T.MeshBasicMaterial({color:0xffffff,transparent:t===1,depthWrite:t!==1,side:t===2?T.BackSide:T.FrontSide})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'Peninsula.sash.'+t
   m.onBeforeCompile=s=>{
      s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
         vG=(modelMatrix*vec4(position,1.)).xyz;
         vGN=mat3(modelMatrix)*normal;vGU=uv;
         #include <project_vertex>`)
      s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(vGN),v=normalize(cameraPosition-vG),r=reflect(-v,n);
         vec2 p=vec2(abs(n.x)>.6?vG.z:vG.x,vG.y-18.67771);
         vec2 fac=p+vec2(abs(n.x)>.6?r.z:r.x,r.y)*28./(.51+abs(dot(r,n)));
         float height=52.+18.*sin(floor(fac.x/26.)*13.212);
         vec2 grid=abs(fract(fac/vec2(3.39,4.031)+.5)-.5);
         float window=(1.-smoothstep(.221,.26,grid.x))*(1.-smoothstep(.245,.296,grid.y));
         vec3 ref=mix(vec3(.123,.113,.112),vec3(.047,.064,.085),window);
         ref=mix(ref,vec3(.438,.609,.803),smoothstep(height-.39,height+1.437,fac.y));
         float fres=pow(1.-abs(dot(v,n)),3.);
         if(${t===1?'true':'false'}){
            ref=mix(ref,vec3(.26,.267,.278),1.-smoothstep(-7.,1.,fac.y));
            outgoingLight=ref*.81;
            diffuseColor.a=clamp(.129+.46*fres+.048*window,.12,.52);
         }else{
            vec2 uv=vGU;
            float value=fract(sin(floor(p.x-1.)*14.248+floor((p.y-2.13)*.25)*12.541)*1584.);
            float blind=smoothstep(.523,.533,uv.y-value*.431)*.29;
            vec3 room=mix(vec3(.017,.022,.031),vec3(.188,.147,.119),step(.811,value));
            room+=blind*vec3(.093,.096,.112);
            float lamp=smoothstep(.958,.981,cos(8.2*uv.x+3.151*r.x))*smoothstep(.857,.91,uv.y);
            vec3 reflection=mix(room,ref,.274+.45*fres)+vec3(.345,.244,.149)*lamp;
            vec2 mull=abs(fract(uv*vec2(2.,4.)+.5)-.5);
            vec2 dd=fwidth(uv)*vec2(2.,4.);
            vec2 lines=1.-smoothstep(vec2(.019),vec2(.041)+dd*.426,mull);
            float edge=max(lines.x,lines.y);
            edge=max(edge,1.-smoothstep(.017,.032+dd.y*.062,abs(uv.y-.5)));
            vec3 sash=vec3(.017,.015,.016)+.042*vec3(1.,.91,.81)*step(.004,uv.y-.5)*lines.y;
            outgoingLight=mix(reflection,sash,edge*.886);
            ${t===2?'if(edge<.481)discard;':''}
         }
         #include <opaque_fragment>`)
   }
   return m
 }
 a.shop=pane(1);a.sash=pane(0);a.sashIn=pane(2)
 a.clear=new T.MeshBasicMaterial({color:0x8da5ad,transparent:true,depthWrite:false,opacity:.157,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
 a.litGlass=new T.MeshBasicMaterial({color:0xbcd3d4,transparent:true,depthWrite:false,opacity:.213,side:T.DoubleSide,forceSinglePass:true})
 a.litGlass.userData.noShadow=true
}

const ivory=0xeee9db,bone=0xd4cbb8,white=0xf8f2e6,cream=0xe0d5c4,ink=0x1c1816,coal=0x26272a,warm=0xc7ae92
const bronze=[0x856341,1],gilt=[0xd3aa6a,1],silver=[0xc1bcb1,1],pewter=[0x666566,1]
const luminous=[0xfff4df,2],light=[0xffecca,3],cool=[0xe6ffff,3],ice=[0xb9d6e4,4]
const marble=[0xe2d9c5,5],verde=[0x282823,5],rosso=[0x955343,5],creamVein=[0xf3dfbc,5]
const wool=[0xefe4cf,7],blue=[0x263958,7],taupe=[0x97857c,7],velour=[0x4c4b4d,7],curtain=[0x273a58,10]
const ebony=[0x381f17,8],oak=[0xa3784c,8],walnut=[0x5b3427,8],char=[0x29221f,8],mirror=[0xced0d2,9]
const satin=[0xd9c7a5,12],glass=[0xdbe5e3,17],park=[0x40652c,7]
const interior=`
uniform sampler2D phNoise,phLight,phAtlas;
float phLine(vec2 q,float w){
 vec2 d=fwidth(q)+.00001;
 vec2 line=(1.-smoothstep(vec2(w),d*.87+w,abs(fract(q+.5)-.5)))*(1.-smoothstep(vec2(.058),vec2(.39),d));
 return max(line.x,line.y);
}
float phRad(vec2 q){return exp(-dot(q,q));}
vec3 phFinish(vec3 col){
 vec3 p=vPH,n=normalize(vPHN+vec3(.00001));
 if(!gl_FrontFacing)n=-n;
 float code=floor(col.x*.5);
 col.r-=2.*code;
 vec3 eye=normalize(phBasis*(cameraPosition-phOrigin)-p),ref=reflect(-eye,n);
 float edge=1.-clamp(dot(eye,n),0.,1.);
 vec2 q=abs(n.y)>.5?p.xz:vec2(abs(n.x)>.5?p.z:p.x,p.y);
 float f=phLevel.x,y=p.y-phLevel.y,h=phLevel.z;
 if(f==1.&&p.x> -25.212&&p.z> -21.583||f==1.&&p.x> -21.41)y-=2.209;
 vec2 cell=vec2(mod(f,3.),floor(f/3.));
 vec2 uv=clamp((p.xz+vec2(53.8,32.))/vec2(40.96,32.),vec2(.002),vec2(.998));
 vec2 u=(cell+uv)*vec2(.33333333,.5);
 vec3 field=texture2D(phLight,vec2(u.x,1.-u.y)).rgb;
 vec3 g=texture2D(phNoise,q*.763).rgb-.5;
 vec3 broad=texture2D(phNoise,q*.107).rgb-.5;
 float grain=g.x;
 float seat=1.-smoothstep(.016,.742,y);
 float glaze=1.-smoothstep(.868,6.965,min(-14.57-p.x,p.z+30.593));
 float sc=phRad((p.xz+vec2(33.58,26.584))/vec2(3.941,2.994))*float(f<1.5);
 float spot=1.-smoothstep(.398,1.382,pow(1.-cos((q.x+1.246)*1.99),2.)+.383*abs(y-2.513));
 float shop=float(f<.5&&p.x> -26.55);
 float stage=float(f==4.&&p.x> -25.434&&p.z< -19.74);
 float roof=float(f>3.5)-stage;
 float pool=float(f==3.);
 float ao=mix(1.,.022+1.023*field.y,seat);
 float cornice=1.-smoothstep(.07,.34,min(abs(y),abs(h-y)));
 ao*=1.-.293*cornice*(1.-abs(n.y));
 float lam=.803+.144*n.y+.054*n.x-.077*n.z+.105*spot;
 vec3 lit=mix(vec3(1.013,.924,.823),vec3(.921,.944,.973),pool)*(.646+.247*field.r+.094*sc);
 lit+=vec3(.223,.254,.303)*glaze+shop*vec3(.082,.119,.161);
 lit=mix(lit,vec3(1.086,1.04,.988),roof);
 lam+=roof*.257*max(0.,dot(n,vec3(.1,.846,.523)));
 vec3 shade=lit*ao*lam;
 float k=cos(12.1*ref.x+9.3*ref.z+2.139*q.x+.35*broad.z);
 float ring=pow(abs(k),11.);
 float glint=pow(max(0.,dot(ref,vec3(-.394,.851,-.344))),21.);
 float sheen=pow(edge,3.);
 if(code<.5)return col*shade*(1.+.023*grain+.033*broad.z)+.019*sheen;
 if(code<1.5){
   float window=smoothstep(.421,.467,cos(4.48*ref.x+8.06*ref.z+2.14*p.y));
   return col*lit*(.272+.44*window+.65*ring+2.347*glint+.483*sheen+.05*grain)+vec3(.317,.311,.287)*ring;
 }
 if(code<2.5)return col*(1.198+.071*broad.y);
 if(code<3.5)return col*(2.79+1.392*sin(dot(eye,vec3(29.,17.,33.))));
 if(code<4.5){
   float lustre=sin(27.6*ref.x+19.*ref.z);
   return col*lit*(.594+.13*g.z+.417*ring+.262*edge+.416*lustre)+vec3(.495,.601,.699)*glint;
 }
 float vein=sin(q.x*3.664+q.y*4.792+broad.z*4.841+g.z*1.177+.219*broad.y+.032*grain);
 float ridge=pow(abs(vein),19.);
 if(code<5.5){
    vec3 veins=col*(1.+.164*g.z+.18*broad.z+.119*grain)+.076*ridge;
    return veins*shade+.136*sheen+.063*ring;
 }
 if(code<6.5){
    vec2 t=(p.xz-vec2(-33.566,-26.579))/vec2(4.327,4.113);
    vec2 z=abs(fract(t+.5)-.5);
    float a=max(z.x,z.y);
    return col*lit*(.759+.214*phRad(z*4.11)+.61*exp(-93.*abs(a-.292))-.221*exp(-138.*abs(a-.355))+.133*sc);
 }
 if(code<7.5)return col*shade*(.993+.201*grain+.121*g.z)+.209*sheen*sqrt(col);
 if(code<8.5)return col*shade*(.952+.224*g.y+.203*broad.z)+(.016+.074*sheen+.059*ring)*sqrt(col);
 if(code<9.5){
    float pane=step(.513,sin(7.*ref.x+1.331*p.z+5.*ref.z));
    return col*(.391+.304*sheen+.199*abs(ref.y))+vec3(.149,.133,.114)*(pane+ring)+.231*glint;
 }
 if(code<10.5){
    float pleats=sin(104.*q.x+6.53*g.z+2.12*q.y+broad.z);
    return col*shade*(1.069+.223*pleats+.122*grain)+.251*sheen*sqrt(col)+vec3(.064)*glint;
 }
 if(code<11.5)return texture2D(phAtlas,vPHU).rgb*col*(1.074+.088*grain);
 if(code<12.5)return col*shade*(.914+.21*grain+.215*g.z+.118*broad.z+.051*vein);
 if(code<13.5){
    vec2 a=abs(fract((q+vec2(.482,.041))*vec2(.655,.754)+.5)-.5);
    float u=max(a.x,a.y);
    float aa=(1.-smoothstep(.024,.034,abs(u-.379)));
    float ivory=(1.-smoothstep(.012,.031,abs(u-.318)))+(1.-smoothstep(.007,.027,abs(u-.441)));
    float corner=1.-smoothstep(.017,.038,abs(max(abs(a.x-.377),abs(a.y-.377))-.158));
    vec3 motif=mix(col*.642,vec3(.018,.031,.071),max(aa,corner));
    motif=mix(motif,vec3(.78,.731,.643),.844*ivory);
    return motif*shade*(1.+.251*grain);
 }
 if(code<14.5){
    float t=phTime*.343;
    float v=sin(p.x*5.14+cos(.312*t+p.z*2.)+g.z*.63+t);
    float w=cos(p.z*4.65+2.14*broad.z+.685*t);
    float shimmer=pow(.5+.5*sin(v*4.17+w*3.996),19.);
    float sky=smoothstep(.5,.72,abs(k)+.168*v);
    float tiled=phLine(p.xz*12.485,.056);
    return col*lit*(.962+.243*v+.211*w+.382*shimmer-.095*tiled)+(.027+.283*sheen)*sky;
 }
 if(code<16.5){
    float stripe=0.,d=.997+.083*broad.z+.097*grain;
    if(code<15.5){
      vec2 v=mat2(.707,.707,-.707,.707)*q/1.214;
      float s=dot(abs(fract(v+.5)-.5),vec2(1.));
      stripe=.836*(1.-smoothstep(.042,.059+fwidth(s)*.341,s));
      d+=.131*g.z-.14*ridge-.143*phLine(v,.0027);
    }else{
      vec2 a=q*vec2(5.85,.774);
      a.y+=floor(a.x)*.711;
      d+=.16*g.y+.13*sin(floor(a.x)*8.796)-.233*phLine(a,.008);
    }
    vec2 where=p.xz+ref.xz*h/max(.023,ref.y);
    vec2 samplePos=(where+vec2(33.566,26.579))/vec2(4.327,4.113);
    vec2 nearest=abs(fract(samplePos+.5)-.5);
    float spark=phRad((nearest-.053)*5.689);
    float spec=(.024+.094*spark+.137*sheen)*(.331+.847*field.r);
    return col*lit*ao*(d-stripe)*.824+lit*spec;
 }
 float gleam=.693+.119*sin(8.2*ref.x+5.18*ref.z)+.142*cos(5.91*ref.y-4.38*ref.z);
 return col*(gleam+.332*sheen+.266*ring+grain*.059)*lit+vec3(.071,.054,.042)*glint;
}
`
function palette(d){
 const {T,k,a,near}=d
 if(a.tiles)return
 const basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 const origin=new T.Vector3(x0,18.677707088,z0)
 const pipe='uniform mat3 phBasis;uniform vec3 phOrigin,phLevel;uniform float phTime;varying vec3 vPH,vPHN;varying vec2 vPHU;\n'
 function layer(f,part){
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   paint.userData.noShadow=true
   paint.userData.phDeck=[f,part]
   paint.customProgramCacheKey=()=>'Peninsula.lounges.1'
   paint.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{phOrigin:{value:origin},phBasis:{value:basis},phLight:{value:a.shade},phNoise:{value:a.noise},
        phAtlas:{value:a.prints},phLevel:{value:new T.Vector3(f,L[f],HGT[f])},phTime:k.time||{value:0}})
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
        vec4 phPosition=vec4(position,1.);
        vec3 phNormal=normal;
        #ifdef USE_INSTANCING
           phPosition=instanceMatrix*phPosition;
           phNormal=mat3(instanceMatrix)*phNormal;
        #endif
        vPH=phBasis*((modelMatrix*phPosition).xyz-phOrigin);
        vPHN=phBasis*mat3(modelMatrix)*phNormal;
        vPHU=uv;
        #include <project_vertex>`)
     s.fragmentShader=pipe+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=phFinish(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return paint
 }
 function text(f){
   const m=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.236})
   m.userData.noShadow=true
   m.userData.phDeck=[f,2]
   return m
 }
 a.tiles=ends.map((_,f)=>({frame:layer(f,0),objects:layer(f,1),feature:f===0?layer(f,3):null,letter:text(f)}))
 a.titles=text(-1)
 delete a.titles.userData.phDeck
}
const labels=['THE PENINSULA','THE','P E N I N S U L A','700 FIFTH AVENUE','WEMPE','PEN TOP',
 'NEW YORK','GOTHAM LOUNGE','PALM COURT','Clement','RESTAURANT & BAR','RECEPTION',
 '1','2','3','22','23','ROOMS',
 'ELEVATORS','GRAMERCY','SUTTON','TRIBECA','CHELSEA','GREENWICH','CONCIERGE','ROOM DIRECTORY',
 'ENDLESS SUMMER','SWIMMING POOL','WEST TERRACE','EAST TERRACE','TO THE SPA','HOTEL',
 'WEMPE NEW YORK','ROLEX','PATEK PHILIPPE','CARTIER','IWC','A. LANGE & SÖHNE','VACHERON CONSTANTIN',
 'JEWELRY','1878','SALON','W 55 ST','MENU','CHAMPAGNE','CAST IRON','STREET','GOTHAM']
const prints=[[6,535,507,482],[524,535,237,482],[776,535,239,482]]
function paintings(c,rng,j){
 const [x,y,w,h]=prints[j]
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
 const grad=c.createLinearGradient(0,0,w,h)
 for(let [u,col]of j?[[0,'#ecd5a5'],[.5,'#6d827b'],[1,'#153449']]:[[0,'#f9d6b7'],[.45,'#c26238'],[1,'#742823']])grad.addColorStop(u,col)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<(j?91:68);i++){
    const u=w*rng(),v=h*rng(),r=(20+146*rng())*(j?.51:1)
    c.save();c.translate(u,v);c.rotate(rng()*tau)
    c.globalAlpha=.104+.469*rng()
    c.fillStyle=(j?['#e2c291','#9bc8c0','#dbceb3','#1e434e','#172836']:['#f9b63f','#f7ecd3','#b22e1b','#951c16','#e3a583'])[i%5]
    c.beginPath();c.ellipse(0,0,r,r*(.126+.323*rng()),0,0,tau);c.fill()
    c.restore()
 }
 c.strokeStyle=j?'#b2d4de':'#fce8cb'
 for(let i=0;i<39;i++){
    c.globalAlpha=.16+.53*rng();c.lineWidth=1+6*rng();c.beginPath()
    c.moveTo(rng()*w,h)
    c.bezierCurveTo(rng()*w,h*.52,rng()*w,h*.36,rng()*w,rng()*h*.31);c.stroke()
 }
 for(let i=0;i<534;i++){
    c.fillStyle=i%2?'#f6e2bc':'#262837'
    c.globalAlpha=.06+.194*rng();c.fillRect(w*rng(),h*rng(),9*rng(),5*rng())
 }
 c.restore()
}
// One near tile of signage and hand-painted lobby panels. Texture work
// stays out of the middle-distance stream; each small pass may yield.
function assets(k,a){
 if(a.prints)return
 const {T}=k,rng=k.rng(19051878),coords=new Map()
 const board=k.tex(1024,1024,c=>{
   for(let j=0;j<labels.length;j+=12)k.phases(function goldLetters(){
     c.fillStyle='#ffffff';c.textBaseline='middle'
     for(let i=j;i<min(j+12,labels.length);i++){
        const x=(i%3)*340,y=floor(i/3)*33,t=labels[i]
        c.font=i===9?'italic 31px Georgia':i===4?'bold 30px Arial':'bold 29px Georgia'
        const w=min(322,c.measureText(t).width)
        c.fillText(t,x+8,y+17,322)
        coords.set(t,[x+4,y+1,w+9,31])
     }
   })
   for(let j=0;j<3;j++)k.phases(function abstract(){paintings(c,rng,j)})
 })
 board.anisotropy=8
 const noise=k.tex(256,256,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   for(let j=0;j<256;j+=16)k.phases(function satinGrain(){
     for(let i=j;i<j+16;i++)for(let u=0;u<256;u++){
        const at=(i*256+u)*4,x=u*PI/128,z=i*PI/128
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*99))+13*sin(x*27)
        buf[at+2]=118+54*d+11*sin(21*x-9*z)+17*sin(x*3+2*z)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace
 const shade=k.tex(960,500,c=>{
   for(let f=0;f<5;f++)k.phases(function softPools(){
      c.save();c.translate((f%3)*320,floor(f/3)*250)
      c.fillStyle='#cbcbcb';c.fillRect(0,0,320,250)
      c.beginPath();c.rect(0,0,320,250);c.clip()
      const mark=(x,z,w,d,dark)=>{
        c.save();c.translate((x+53.8)*7.8125,(z+32)*7.8125);c.scale(w*7.8125,d*7.8125)
        const halo=c.createRadialGradient(0,0,.01,0,0,1)
        halo.addColorStop(0,dark?'rgba(0,0,0,.8)':'rgba(255,244,230,.73)')
        halo.addColorStop(.447,dark?'rgba(0,0,0,.54)':'rgba(255,249,239,.46)')
        halo.addColorStop(1,dark?'rgba(0,0,0,0)':'rgba(255,246,234,0)')
        c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(let {x,z,kind}of decor[f])if(kind==='chandelier')mark(x,z,5.381,5.339,false)
      for(let {x,z,w,d,rot,kind}of decor[f]){
        if(kind==='chandelier')continue
        const r=abs(sin(rot))>.5
        mark(x,z,.44+(r?d:w)*.761,.44+(r?w:d)*.761,true)
      }
      for(let [x,u,z,v]of walls[f])mark(avg(x,u),avg(z,v),.71+(u-x)*.707,.71+(v-z)*.707,true)
      c.restore()
   })
 })
 shade.colorSpace=T.NoColorSpace
 k.phases(function publish(){
   board.needsUpdate=shade.needsUpdate=noise.needsUpdate=true
   a.prints=board;a.locations=coords;a.noise=noise;a.shade=shade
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
    if(f<0){paint=f===-2?a.carved:a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.feature:detail?layer.objects:layer.frame
    letter=layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=paint===a.outside||paint===a.carved?0:s[1]??0
    if(g.phColor===col&&g.phFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.phColor=col;g.phFinish=kind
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
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)||(()=>{throw Error('Peninsula label '+t)})()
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
    const [u,v,a,b]=prints[i]
    image(x,y,z,w,h,u/1024,v/1024,(u+a)/1024,(v+b)/1024,[0xffffff,11],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items){
 const item=items[0]
 d.k.instanceSet('Peninsula · '+ends[f]+' · '+item.kind,items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['cocktail','chandelier','linen','chair','stool','fawn','time','case','book','watch','deck','bistro','velvet','supper','meal','chaise','tree','side','patio'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=it.kind+it.n
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())if(items.length>=3)k.phases(function caseCopies(){copies(d,f,items)})
 else others.push(...items)
 for(let j=0;j<others.length;j+=4)k.phases(function salon(){
   for(let m=j;m<min(others.length,j+4);m++)furniture(d,others[m],f)
 })
}

// Outward is +Z for both elevations. Model one bay at a time to keep the
// arch soffit, glazing and third-floor lintel on exactly the same axes.
function front(d,east,u,fn){
 if(east)d.G(E,0,u,H,fn)
 else d.G(u,0,N,PI,fn)
}
function skewback(c,y,r,w,h,mat){
 const {slab}=c
 for(let i=0;i<18;i++){
    const a=PI*i/18,b=PI*(i+1)/18,j=cos(a)*r,k=cos(b)*r,v=y+r*sin(a),q=y+r*sin(b)
    for(let z of [.014,-.385])slab([j,v,z],[k,q,z],[k,h,z],[j,h,z],mat)
 }
}
function bay(d,east,i){
 const {c,a,near,far}=d,{B,R,O,arc,fan,band,image,text,slab}=c
 c.use(-1)
 const q=east?easterly[i]:bays[i],w=east?(A-N)/5:wing
 front(d,east,q,()=>{
    let store=east||i>3,opening=east&&i===2||!east&&i===1
    let lower=store?3.584:2.679,r=store?1.411:1.389,y=8.424
    if(far){
       B(0,6.99,-.251,w,15.592,.431,a.masonry)
       B(0,1.76,.03,lower,4.21,.084,a.sash)
       B(0,6.58,.021,r*2,4.638,.097,a.sash)
       fan(0,8.891,.072,r,a.sash)
       B(0,12.929,.057,1.816,2.326,.135,a.sash)
       return
    }
    let v=4.238
    // Street openings. The full-height hotel arches continue behind the
    // mezzanine apron, while the jewelry store has an inset marble fascia.
    for(let s of S){
       B(s*(w+lower)*.25,(v-.93)*.5,-.201,(w-lower)*.5,v+.93,.431,a.masonry)
       B(s*(w+2*r)*.25,(10.417+v)*.5,-.187,(w-2*r)*.5,10.417-v,.401,a.masonry)
       B(s*(w+1.892)*.25,12.796,-.192,(w-1.892)*.5,2.589,.404,a.masonry)
       B(s*(lower*.5+.036),1.907,.066,.125,4.451,.139,a.pale)
       B(s*(r+.091),avg(y,v),.074,.212,y-v,.186,a.pale)
       B(s*(r+.214),avg(y,v),.039,.087,y-v,.128,0x9d9183)
    }
    B(0,10.958,-.168,w,1.086,.436,a.masonry)
    B(0,14.713,-.168,w,1.242,.435,a.masonry)
    let sill=store?.3:.16
    if(!opening){
       B(0,(sill-.92)*.5,-.218,lower,sill+.92,.372,a.pale)
       B(0,sill+.041,-.146,lower+.101,.115,.523,a.frame)
       image(0,avg(sill,3.321),-.197,lower,3.321-sill,0,0,1,1,near?a.shop:a.sash)
    }
    if(opening){
       let j=east?2.181:2.083
       for(let s of S){
          B(s*(j+lower)*.25,1.116,-.202,(lower-j)*.5,4.362,.35,a.frame)
          B(s*(j*.5+.045),1.485,-.018,.085,3.37,.064,a.brass)
          if(near){
             B(s*(j*.5-.036),1.437,-.994,.071,2.731,1.63,a.frame)
             B(s*(j*.5-.075),1.183,-1.67,.044,.652,.051,a.brass)
             B(s*(j*.5-.04),1.342,-1.036,.066,2.262,1.034,a.shop)
          }
       }
       B(0,3.017,-.187,j,.599,.35,a.frame)
       B(0,2.732,-.012,j,.067,.123,a.brass)
       if(east){
          c.incline(0,shop-.056,-1.013,0,-.246,.93,2.292,.093,a.pale)
          c.incline(0,-.246,.93,0,-.359,1.84,2.292,.096,a.pale)
       }else{
          c.incline(0,-.318,.343,0,-.473,1.167,2.241,.11,a.pale)
       }
    }
    B(0,3.762,-.15,lower,.938,.366,store?0xe2d9c7:a.frame)
    B(0,3.309,-.093,lower+.066,.074,.298,a.brass)
    B(0,4.251,-.103,lower+.048,.084,.278,a.frame)
    if(near){
       if(store&&!east&&i===4||store&&east&&i===2)text('WEMPE',0,3.762,.071,1.683,.292,0,0x292823)
       if(store&&!east&&i===5||store&&east&&i===0)text('ROLEX',0,3.762,.071,1.262,.213,0,0x345239)
       if(!east&&i===1){
          text('PEN TOP',0,3.881,.071,1.193,.209,0,white)
          text('ELEVATORS',0,3.609,.071,1.074,.126,0,white)
       }
       if(!opening){
          for(let s of S){
             B(s*(lower*.5-.057),1.739,-.164,.118,3.155,.136,a.frame)
             B(s*(lower*.5-.123),1.739,-.098,.031,3.144,.057,a.brass)
          }
          B(0,2.521,-.126,lower,.07,.096,a.frame)
          for(let j of [-1,1])B(j*lower*.163,2.921,-.128,.052,.81,.086,a.frame)
          if(!store)B(0,1.355,-.136,.086,2.266,.092,a.frame)
       }
    }
    const arch=near?a.shop:a.sash
    image(0,avg(v,y),-.247,r*2,y-v,0,0,1,1,arch)
    fan(0,y,-.231,r,arch)
    skewback(c,y,r,w,10.417,a.masonry)
    arc(0,y,.084,r,r+.179,.169,a.pale)
    arc(0,y,.035,r+.177,r+.291,.093,0x9b9284)
    arc(0,y,-.134,r-.093,r+.023,.405,a.frame)
    B(0,v+.131,-.162,r*2,.254,.236,a.frame)
    B(0,y,-.148,r*2,.106,.105,a.frame)
    for(let j=-1;j<=1;j++)B(j*r*.536,avg(v,y),-.149,j?.071:.089,y-v,.121,a.frame)
    for(let j of [0,1]){
       const h=v+1.255+j*1.429
       B(0,h,-.145,r*2,.076,.117,a.frame)
    }
    for(let i=1;i<=5;i++){
       const t=PI*i/6
       R(0,y,-.105,(r-.041)*cos(t),y+(r-.041)*sin(t),-.105,.03,a.frame,5)
    }
    for(let j of [-1,1]){
       B(j*.978,12.803,.069,.153,2.701,.227,a.pale)
       B(j*1.131,12.811,.096,.108,2.882,.217,0xa49a88)
    }
    B(0,11.451,.069,2.637,.181,.427,a.pale)
    B(0,14.176,.108,2.551,.189,.401,a.pale)
    B(0,14.334,.052,2.663,.107,.514,0xbcb3a4)
    image(0,12.796,-.202,1.901,2.617,0,0,1,1,arch)
    B(0,12.794,-.174,.079,2.591,.121,a.frame)
    B(0,13.217,-.101,1.893,.099,.117,a.frame)
    if(!near)return
    // Plaster and timber reveals follow the stone arch on the inside.
    for(let f=0;f<3;f++){
       c.use(f,false)
       const p=f===0?lower*.5:f===1?r:.946
       let u=f===0?(store?shop:grade):f===1&&store?restaurant:L[f]
       const top=ceilY(f)
       let trim=f===2?oak:f===1?walnut:bronze
       for(let s of S){
          B(s*(w+2*p)*.25,avg(u,top),-.438,(w-2*p)*.5,top-u,.098,ivory)
          B(s*(p+.041),avg(u,top),-.485,.095,top-u,.203,trim)
          B(s*(w+2*p)*.25,u+.122,-.533,(w-2*p)*.5,.238,.123,trim)
       }
       if(f===2){
          B(0,10.994,-.423,1.902,1.003,.161,ivory)
          B(0,11.473,-.446,2.104,.148,.262,trim)
          B(0,14.353,-.446,1.893,.488,.142,ivory)
          B(0,14.097,-.459,2.04,.107,.179,trim)
       }else if(f===1){
          for(let j=0;j<15;j++){
             const t=j*PI/15,v=t+PI/15
             const a=r*cos(t),b=r*cos(v)
             slab([a,y+r*sin(t),-.438],[b,y+r*sin(v),-.438],[b,top,-.438],[a,top,-.438],ivory)
          }
          arc(0,y,-.476,r-.038,r+.091,.194,trim,16)
          B(0,u+.074,-.491,r*2+.112,.146,.227,trim)
       }else{
          B(0,3.71,-.432,lower,.835,.127,ivory)
          B(0,3.269,-.447,lower+.119,.113,.149,trim)
       }
    }
    c.use(-1)
    // Scroll key with a wreath under the sill, supported by paired drops.
    B(0,10.751,.191,.449,1.121,.369,0xcec5b6)
    B(0,10.707,.42,.225,.913,.111,a.pale)
    c.use(-2)
    for(let s of S){
       B(s*.236,10.781,.211,.153,1.242,.254,a.pale,0,0,-s*.167)
       B(s*.963,11.257,.193,.253,.411,.323,0xb5a898)
       B(s*1.146,11.421,.202,.194,.452,.287,a.pale,0,0,-s*.413)
       O(s*.833,10.976,.172,.178,.229,.155,0xc2b4a3)
       for(let j=0;j<8;j++){
          let t=j/7,x=.301+.916*t,v=11.198-.434*sin(PI*t)
          O(s*x,v,.179,.091+.032*sin(t*PI),.15,.117,j%2?0xb2a89b:0xcdc3b4)
       }
    }
    if(store){
       // Angled shop sconce and glazed lantern.
       let x=w*.5-.119
       B(x,3.691,.157,.184,.485,.19,a.frame)
       R(x,3.637,.21,x,3.913,.649,.046,a.frame)
       B(x,4.215,.65,.252,.523,.258,a.bulb)
       for(let s of S)for(let r of S)B(x+s*.131,4.215,.65+r*.131,.036,.543,.036,a.frame)
       B(x,4.509,.65,.403,.079,.39,a.frame)
       B(x,3.942,.65,.317,.099,.317,a.frame)
       O(x,4.588,.65,.096,.131,.103,0x262629)
    }
 })
}
function standard(d,east,x,kind){
 const {c,a,near}=d,{B,R,O,slab}=c
 c.use(-1)
 front(d,east,x,()=>{
   const h=16.438,A=3.279
   R(0,h,.216,0,h+3.051,A+.39,.064,a.frame)
   O(0,h+3.069,A+.399,.107,.137,.122,0xaa9564)
   function point(i,j){
      return [.109*sin(i+.311*j)+j*.053, h+3.026-.19*i-.282*j-.183*sin(.365*j), A+.363-.201*i-.049*j]
   }
   if(near){
      for(let i=0;i<9;i++)for(let j=0;j<10;j++){
         // Three bands across 30 woven strips. A white canton, floral
         // emblem and the state seal are geometric stand-ins at this scale.
         let col=kind===0?(i<4&&j<5?0x1a2b54:j%2?0xffffff:0xae2631):kind===1?0xb9202d:0x1f3159
         slab(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col)
      }
      if(kind===0)for(let i=0;i<4;i++)for(let j=0;j<5;j++){
         const [u,v,r]=point(i+.5,j+.5)
         O(u,v,r,.047,.031,.031,ivory)
      }
      if(kind===1)for(let j=0;j<5;j++){
         const t=j*tau/5,[u,v,r]=point(4.5+.973*sin(t),4.75+.796*cos(t))
         O(u,v,r,.123,.143,.107,0xfff4e0)
      }
      if(kind===2){
         const [u,v,r]=point(4.5,4.7)
         O(u,v,r,.135,.236,.299,0xb4a474)
      }
   }else slab(point(0,0),point(9,0),point(9,10),point(0,10),[0xa23a3c,0xb72b3a,0x1a2952][kind])
 })
}
function portal(d){
 const {c,a,near,far}=d,{B,R,O,band,jewel,arc,fan,text,image}=c
 c.use(-1)
 front(d,false,M,()=>{
    const arch=2.311
    for(let s of S){
       B(s*(veil+arch)*.5,7.184,-.321,veil-arch,16.347,.664,a.masonry)
       B(s*3.538,.671,.614,1.699,2.213,1.331,a.masonry)
       B(s*3.537,1.833,.613,1.787,.187,1.416,a.pale)
       B(s*3.537,2.047,.607,1.633,.165,1.402,a.pale)
       B(s*3.534,2.164,.612,1.512,.109,1.267,0xac9c8b)
       band(s*3.534,8.109,.637,.653,11.924,0xc3b7a9,far?8:20)
       for(let [h,w,r]of [[2.334,.191,.774],[2.547,.159,.705],[13.653,.236,.769],[13.924,.171,.837]]){
          band(s*3.534,h,.637,r,w,0xd1c3b3,far?10:18)
       }
       B(s*3.534,14.137,.613,1.753,.178,1.651,a.pale)
       B(s*3.534,14.294,.613,1.947,.186,1.824,a.pale)
       B(s*3.534,14.879,.613,1.808,.997,1.734,a.masonry)
       if(near)text('700 FIFTH AVENUE',s*3.541,1.829,1.335,1.367,.107)
       if(!far)for(let j of [3.539,6.206,8.871,11.536,13.182]){
          band(s*3.534,j,.637,.704,.764,0xbdb2a4,near?18:12)
          if(near)for(let q of S)band(s*3.534,j+q*.424,.637,.737,.095,0xd4caba,18)
       }
    }
    B(0,11.783,-.306,arch*2,7.141,.639,a.masonry)
    B(0,14.922,.568,5.259,.989,1.637,a.pale)
    B(0,14.346,.582,5.331,.163,1.578,0xbeb6ac)
    B(0,14.227,.53,5.374,.084,1.413,0xa39881)
    if(near){
       text('THE',0,15.194,1.412,.552,.124)
       text('P E N I N S U L A',0,14.827,1.412,3.724,.378)
    }
    for(let j=0;j<6;j++){
       let z=depth-(j+.5)*depth/6,y=grade-rise*(5-j)
       B(0,y-.107,z,4.217,.193,depth/6+.027,0x706051)
       if(near){
          B(0,y+.008,z,3.301,.025,depth/6+.021,0x703034)
          B(0,y-.04,z+.155,3.302,.088,.026,0x5a242b)
          for(let s of S)B(s*1.563,y+.024,z,.017,.012,depth/6,0xc4aa75)
       }
    }
    for(let s of S){
       B(s*2.169,4.406,-.714,.311,7.815,1.457,a.pale)
       B(s*2.313,4.413,.137,.341,7.836,.219,a.pale)
       B(s*2.518,4.432,.174,.099,7.994,.342,0xc0b7a3)
       B(s*2.092,4.419,.159,.117,7.846,.278,0xb4a792)
       B(s*1.887,4.175,-1.216,.361,7.141,.089,a.frame)
       B(s*1.671,1.982,-1.153,.139,2.733,.267,a.brass)
       if(near){
          B(s*1.587,1.954,-1.955,.079,2.707,1.574,a.frame)
          B(s*1.534,2.043,-1.933,.071,2.259,1.281,a.shop)
          R(s*1.544,1.508,-2.433,s*1.544,2.313,-2.433,.028,a.brass)
          B(s*1.794,.478,1.373,.483,1.36,.719,a.masonry)
          B(s*1.794,1.167,1.373,.557,.118,.73,a.pale)
          R(s*1.794,.79,1.742,s*1.794,1.61,-.084,.032,a.brass)
       }
    }
    B(0,8.416,-.669,4.676,.426,1.783,a.pale)
    B(0,8.653,.162,5.178,.341,.213,0xc4b9a5)
    B(0,8.931,.208,5.362,.18,.512,0x968574)
    B(0,9.087,.207,5.431,.162,.648,a.pale)
    B(0,7.766,-1.268,4.053,.891,.318,a.frame)
    B(0,3.494,-1.136,3.443,.322,.299,a.frame)
    B(0,3.666,-1.166,4.125,.098,.272,a.brass)
    B(0,3.358,-1.07,3.479,.065,.278,a.brass)
    image(0,5.466,-1.238,3.389,3.727,0,0,1,1,near?a.shop:a.sash)
    arc(0,5.641,-1.104,1.503,1.584,.132,a.brass)
    B(0,5.621,-1.117,3.435,.092,.218,a.frame)
    for(let j of [-1,0,1])B(j*1.552,4.699,-1.117,.076,1.842,.114,a.frame)
    for(let i=1;i<5;i++)R(0,5.649,-1.081,1.525*cos(i*PI/5),5.649+1.525*sin(i*PI/5),-1.081,.031,a.frame,6)
    // Low patinated marquee with a brass soffit and pendant fringe.
    B(0,3.862,1.411,7.731,.674,2.831,0x35332e)
    B(0,3.497,1.41,7.835,.089,2.884,a.brass)
    B(0,4.236,1.411,7.866,.114,2.931,a.brass)
    B(0,4.331,1.422,7.929,.083,2.985,0x38342f)
    B(0,3.436,1.549,6.995,.037,2.34,a.bulb)
    for(let i=-5;i<=5;i++)B(i*.663,3.411,1.551,.081,.072,2.424,a.frame)
    if(!near)return
    text('THE PENINSULA',0,3.859,2.853,3.515,.337,0,0xf6de96)
    for(let s of S){
       text('THE PENINSULA',s*3.893,3.871,1.59,1.839,.208,s*H,0xf6de96)
       for(let j=0;j<5;j++){
          let x=s*(2.03+.374*j)
          B(x,3.867,2.847,.023,.427,.039,0x9c886b)
          arc(x,3.872,2.866,.135,.157,.029,0x978269,14,0,tau)
       }
       for(let i=0;i<14;i++){
          let y=1.146+.507*i
          O(s*2.318,y,.295,.086,.197,.047,0xbeb19e)
          for(let q of S)jewel(s*2.318+.091*q,y+.114,.291,.062,.133,.039,0xc7bdaf,false)
       }
    }
    for(let i=0;i<46;i++){
       let x=(i-22.5)*.167
       B(x,3.322,2.793,.141,.244,.073,0xb5a272)
       jewel(x,3.185,2.796,.073,.092,.041,0xa5976d)
       if(i%2===0)B(x,3.327,2.844,.047,.128,.036,0x575245)
    }
    for(let i=-11;i<=11;i++)O(i*.214,8.668,.344,.089,.14,.047,0xd9c9b7)
 })
}
function carving(d){
 const {a,c,near}=d,{B,R,O,band,jewel,arc,fan,slab}=c
 c.use(near?-2:-1)
 front(d,false,M,()=>{
    const shade=0xb4a79a,body=0xd0c5b2,robe=0xc8bcac,gleam=0xd7c9ba
    const height=11.723
    // Deep-set oculus between the broken scrolls.
    arc(0,height,.143,.823,1.081,.541,body,32,0,tau)
    arc(0,height,.444,.896,.975,.093,gleam,32,0,tau)
    arc(0,height,.407,1.061,1.119,.076,shade,32,0,tau)
    fan(0,height,.049,.839,a.frame)
    B(0,height-.41,.039,1.589,.812,.06,a.frame)
    arc(0,height,.092,0,.831,.046,a.frame,24,PI,tau)
    for(let s of S){
       const u=s*3.534
       if(near){
          for(let i=0;i<17;i++){
             let t=PI*(i+.5)/17,x=u+.638*cos(t),z=.637+.64*sin(t)
             for(let j=0;j<4;j++){
                let y=4.901+2.664*j
                R(x,y-.957,z,x,y+.963,z,.043,body,6)
             }
          }
          for(let i=0;i<14;i++){
             let t=PI*(i+.5)/14,x=u+.705*cos(t),z=.64+.705*sin(t)
             for(let j=0;j<5;j++){
                let y=[3.538,6.209,8.878,11.532,13.192][j]
                jewel(x,y,z,.108,.316,.097,i%2?body:shade)
                if(i%2===1)jewel(x,y+.041,z+.059,.071,.119,.072,gleam,false)
             }
          }
       }
       // Broken pediment rising from the shoulders to a pair of spirals.
       function arcPoint(t,r,z){
          const a=.828+.75*t
          return [s*(.409+r*cos(a)),6.562+r*sin(a),z]
       }
       for(let j=0,n=near?19:8;j<n;j++){
          let t=j/n,v=t+1/n
          for(let [r,w,z,col]of [[3.785,.063,.673,gleam],[3.593,.131,.459,body],[3.353,.073,.349,shade]]){
             R(...arcPoint(t,r,z),...arcPoint(v,r,z),w,col,6)
          }
          if(near){
             const [x,y,z]=arcPoint(t,3.438,.524)
             B(x,y,z,.071,.136,.152,gleam,0,0,s*(.741-.716*t))
          }
       }
       arc(s*.399,10.011,.739,.108,.349,.27,body,18,0,tau)
       O(s*.399,10.011,.963,.253,.244,.144,gleam)
       if(!near)continue
       // Drapery ridges follow a bent thigh and a robe which falls over
       // the knees. Each allegory carries its own attribute.
       O(s*1.376,10.651,.683,.473,.321,.392,body)
       O(s*1.682,11.119,.512,.341,.587,.332,robe)
       O(s*1.684,11.552,.561,.471,.232,.267,body)
       R(s*1.694,11.402,.579,s*1.775,11.813,.633,.139,body)
       O(s*1.809,11.926,.649,.213,.267,.19,body)
       O(s*1.813,12.063,.596,.231,.151,.225,shade)
       O(s*1.746,11.915,.507,.204,.217,.132,shade)
       for(let i=0;i<7;i++){
          let t=PI*i/6
          O(s*(1.812+.211*cos(t)),12.021+.097*sin(t),.65+.149*sin(t),.073,.091,.07,gleam)
       }
       jewel(s*1.883,11.935,.833,.061,.086,.055,gleam)
       R(s*1.417,11.537,.599,s*1.174,11.114,.775,.126,body)
       R(s*1.174,11.114,.775,s*.966,10.603,.926,.092,body)
       O(s*.966,10.602,.928,.119,.134,.112,body)
       R(s*1.98,11.51,.572,s*2.23,11.111,.762,.132,body)
       R(s*2.23,11.111,.762,s*2.239,10.641,.788,.103,body)
       O(s*2.236,10.6,.814,.111,.132,.093,body)
       R(s*1.301,10.622,.708,s*2.038,10.517,.983,.264,robe,10)
       R(s*2.062,10.521,.986,s*2.49,9.863,.712,.165,robe)
       O(s*2.515,9.819,.726,.202,.086,.121,body)
       for(let i=0;i<6;i++){
          let x=i*.076
          R(s*(1.419+x),11.604-.111*i,.788,s*(1.624-x),10.647,.947,.048,i%2?shade:gleam,6)
          R(s*(1.39+.02*i),10.341+.068*i,.912,s*(2.098-.048*i),10.483+.045*i,1.114,.058,i%2?body:shade,6)
          R(s*(2.037+.024*i),10.514+.011*i,1.067,s*(2.471+.028*i),9.902+.043*i,.771,.043,gleam,6)
       }
       if(s<0){
          R(-1.064,10.584,1.11,-2.416,11.489,1.074,.073,shade,7)
          for(let i=0;i<13;i++)O(-2.423+.17*cos(i*2.39),11.511+.168*sin(i*2.39),1.102+.043*(i%3),.067,.062,.073,body)
       }else{
          R(1.147,10.613,.23,1.481,12.159,.23,.111,shade)
          for(let j=0;j<4;j++)R(1.391+.059*j,11.935,.208,1.419+.09*j,12.227+.073*(j%2),.208,.026,gleam,5)
       }
       // Paired guardian lions on the lower rail posts.
       const x=s*1.794,z=1.372
       O(x,1.461,z,.198,.321,.221,body)
       O(x,1.679,z+.087,.228,.199,.202,shade)
       O(x,1.716,z+.187,.163,.163,.156,body)
       for(let j=0;j<9;j++){
          let a=tau*j/9
          O(x+.175*sin(a),1.724+.169*cos(a),z+.206,.055,.065,.041,gleam)
       }
       for(let j of S){
          O(x+.105*j,1.296,z+.218,.091,.068,.132,body)
          O(x+.138*j,1.864,z+.107,.074,.073,.08,body)
          O(x+.071*j,1.777,z+.334,.014,.02,.02,0x6d6159)
       }
       O(x,1.66,z+.313,.131,.081,.093,gleam)
       O(x,1.698,z+.394,.053,.031,.024,shade)
    }
 })
}
const baseY=15.344,shelf=28.278,cap=59.882,lid=74.064
function shaftFace(d,east,j){
 const {c,a,near,far}=d,{B,arc,R,image}=c
 c.use(-1)
 const u=east?easterly[j]:j===3?M:bays[j>3?j-1:j]
 const w=east?(A-N)/5:j===3?2*veil:wing
 const edge=j===0||j===(east?4:6)
 front(d,east,u,()=>{
   const endStone=edge?a.masonry:a.upper
   B(0,avg(baseY,shelf),-.319,w,shelf-baseY,.626,a.masonry)
   B(0,avg(shelf,cap),-.342,w,cap-shelf,.624,endStone)
   B(0,avg(cap,lid),-.297,w,lid-cap,.569,a.masonry)
   B(0,avg(lid,77.391),-.362,w,77.391-lid,.597,a.upper)
   // The central Fifth Avenue bays have one broad sash; both outer
   // bays and the center of the W55 face have paired windows.
   const pair=edge||!east&&j===3
   function pane(x,y,W,h,kind){
      image(x,y,.056,W,h,0,0,1,1,a.sash)
      if(far)return
      B(x,y-.5*h-.093,.113,W+.244,.176,.336,a.pale)
      B(x,y+.5*h+.072,.091,W+.186,.146,.251,edge?0xb9ad9d:a.pale)
      if(!near)return
      for(let s of S)B(x+s*(W*.5+.046),y,.055,.09,h,.218,0xb3a99c)
      if(kind!==0)B(x,y-.5*h-.254,.056,W+.084,.118,.134,0x918779)
   }
   for(let n=0;n<9;n++){
      let y=shelf+1.722+n*(cap-shelf)/9
      if(pair){
         let s=edge?1.017:1.369
         pane(-s,y,edge?1.343:1.714,1.872,0)
         pane(s,y,edge?1.343:1.714,1.872,0)
      }else{
         pane(0,y,2.068,1.951,0)
         if(east)for(let s of S)image(s*2.203,y,.055,.559,1.865,0,0,1,1,a.sash)
      }
   }
   let sep=pair?(edge?1.07:1.473):0
   for(let x of pair?[-sep,sep]:[0]){
      const width=pair?1.583:2.006
      pane(x,17.446,width,2.143,1)
      pane(x,21.822,width,3.299,2)
      pane(x,25.816,width,1.978,1)
      pane(x,62.561,width,2.857,1)
      pane(x,66.733,width,2.531,2)
      pane(x,71.341,width,2.684,1)
      pane(x,75.624,width,1.872,0)
      if(far||!near&&pair)continue
      for(let s of S){
         const p=x+s*(width*.5+.19)
         B(p,21.722,.123,.279,3.739,.406,a.pale)
         B(p,23.539,.19,.421,.277,.533,0xbbaea0)
         B(p,20.066,.192,.387,.199,.462,0xa99c8c)
         if(!near)continue
         for(let i=0;i<3;i++)B(p-.076+.076*i,21.998,.332,.036,2.747,.056,0xd3cab9)
         for(let j=0;j<3;j++)B(p,23.662+.14*j,.222+.06*j,.426+.113*j,.12,.467+.079*j,j%2?0xb5a795:a.pale)
      }
      B(x,23.874,.241,width+.694,.153,.529,a.pale)
      if(!pair||!edge){
         if(j%2){
            for(let s of S)B(x+s*.717,24.289,.203,1.667,.178,.543,a.pale,0,0,-s*.443)
         }else arc(x,22.472,.297,1.952,2.108,.382,a.pale,18,.821,2.32)
      }
      arc(x,67.993,.197,width*.5+.033,width*.5+.211,.349,a.pale,14)
   }
   if(far)return
   if(edge)for(let s of S){
      B(s*(w*.5-.321),44.01,.069,.517,31.492,.23,a.masonry)
      B(s*(w*.5-.211),65.991,.077,.332,11.968,.207,a.upper)
   }
   for(let s of S){
      let x=s*(w*.5-.442)
      B(x,64.68,.187,.312,8.743,.388,a.pale)
      B(x,69.076,.244,.535,.267,.491,a.pale)
      B(x,60.386,.211,.541,.372,.582,a.pale)
      if(!near)continue
      if(!pair)for(let v of [17.452,21.781])B(s*1.943,v,.105,.159,v<18?2.726:4.813,.281,0xc7b9a8)
      for(let n=0;n<6;n++){
         let y=63.258+n*1.519
         B(x,y,.382,.327,.069,.166,0xb5ac9e)
      }
   }
   if(!edge){
      const y=39.268
      B(0,y,.529,w,.263,1.27,a.pale)
      B(0,y+.191,.637,w,.123,1.21,0xc0b9ae)
      B(0,y+1.247,1.173,w,.116,.216,a.pale)
      for(let j=0,n=ceil(w/(near?.277:.511));j<n;j++)B(w*((j+.5)/n-.5),y+.745,1.17,.099,.936,.153,a.pale)
      for(let s of S){
         let x=s*(w*.5-.532)
         B(x,y-.528,.488,.51,1.136,.786,a.pale,0,.41)
         B(x,y-.154,.724,.682,.261,1.163,0xc9bbac)
         if(near)R(x-.301,y-.487,.561,x+.301,y-.487,.561,.292,0xb4a99b,12)
      }
   }
   for(let h of [27.631,59.255,73.655]){
      const n=ceil(w/1.452)
      for(let i=0;i<n;i++){
         let x=w*((i+.5)/n-.5)
         B(x,h,.497,.386,.643,1.089,h>70?a.green:a.pale)
         B(x,h-.431,.3,.303,.683,.639,h>70?a.green:0xc0b7aa,0,.481)
      }
   }
   if(near){
      for(let i=0,n=round(w/.278);i<n;i++){
         const x=w*((i+.5)/n-.5)
         B(x,15.623,.681,.134,.223,.372,0xd1cabc)
         B(x,27.877,.915,.164,.209,.479,0xbfb1a1)
         B(x,73.151,.663,.131,.207,.332,a.green)
      }
      arc(0,69.573,.204,.363,.551,.312,a.pale,18,0,tau)
      B(0,69.575,.213,.612,.652,.173,0xb7ac9c)
   }
 })
}
function bands(d,east){
 const {a,c,near,far}=d,{B}=c
 c.use(-1)
 front(d,east,east?jewel:M,()=>{
   const w=east?A-N:E-W
   for(let [y,h,t,m=0]of [[15.34,.197,.629],[15.68,.319,.847,1],[15.966,.228,.984],[16.237,.196,.626],
      [19.383,.278,.421],[19.622,.142,.53,1],[27.381,.167,.82,1],[28.116,.332,1.181],[28.397,.243,1.43,1],[28.615,.15,1.372],
      [59.766,.298,1.027],[60.071,.213,1.247,1],[60.242,.142,1.361],
      [69.297,.166,.496],[72.933,.197,.864,2],[73.816,.431,1.316,2],[74.159,.242,1.552,2],[74.447,.197,1.394,2],
      [76.874,.287,.573,2],[77.317,.261,.744,2],[77.648,.212,.882,2]]){
       if(far&&h<.261)continue
       const width=east?w+.194:w+2*t
       B(0,y,t*.5-.077,width,h,t+.071,m===2?a.green:m?0xb5aa9a:a.pale)
   }
   if(!far){
      for(let s of S){
         const p=s*(w*.5-2.475)
         B(p,29.574,.856,5.116,.166,.389,a.pale)
         for(let i=0;i<14;i++)B(p+(i-6.5)*.348,29.046,.81,.162,.848,.262,a.pale)
      }
      for(let i=0,n=ceil(w/1.09);i<n;i++)B(w*((i+.5)/n-.5),15.549,.341,.136,.423,.406,a.pale)
   }
 })
 if(!far)for(let s of S)standard(d,east,(east?jewel:M)+s*(east?8.439:5.313),s===1?0:2)
 if(!east&&!far)standard(d,false,M,1)
}
function rear(d){
 const {c,a,G,near,far}=d,{B,image}=c;c.use(-1)
 const face=(x,z,angle,w)=>{
   G(x,0,z,angle,()=>{
      B(0,38.029,-.181,w,78.781,.347,a.upper)
      B(0,76.639,.022,w,.262,.512,a.green)
      if(far)return
      for(let j=0,n=round(w/3.391);j<n;j++){
         let x=w*((j+.5)/n-.5)
         for(let i=0;i<18;i++){
            const y=6.997+i*3.94
            image(x,y,.036,1.211,1.835,0,0,1,1,a.sash)
            if(near&&i<4)B(x,y-1.036,.081,1.507,.163,.218,0xaf9f8d)
         }
      }
   })
 }
 for(let [x,u,z]of ashlar)face(avg(x,u),z,0,u-x)
 for(let [x,z,y,r]of [[W,N,-17.164,-H],[-49.918,-17.164,A,-H],[-37.245,court,A,H],[-29.269,court,A,-H]])face(x,avg(z,y),r,y-z)
}
function crown(d){
 const {c,a,near,far,G}=d,{B,R,band,panel,image,incline}=c;c.use(-1)
 // Roof slab, service riser and cooling cells along the light court.
 for(let [x,u,z]of ashlar)panel([x,u,N,z],76.891,.421,0x969388)
 for(let [x,u,z,v,t]of [
   [-43.371,-25.456,-20.073,-15.873,92.295],[-44.348,-37.588,-15.864,-9.778,88.562],
   [-28.939,-25.556,-15.863,-10.87,88.48],[-37.712,-31.592,-28.917,-24.412,88.63]
 ])panel([x,u,z,v],avg(roof,t),t-roof,0x86837b)
 for(let s of S){
    let x=-33.729+s*1.937,z=-17.825
    B(x,92.574,z,3.692,.59,3.477,0x585959)
    B(x,92.936,z,3.486,.161,3.174,0xabaea5)
    band(x,93.052,z,1.256,.184,0x434849,20)
    if(far)continue
    for(let j=0;j<7;j++)B(x,93.154,z,2.342,.064,.111,0x888980,PI*j/7)
    band(x,93.227,z,.218,.127,0xb0b4af)
    for(let j=0;j<15;j++)B(x,92.532,z+1.749,3.583,.024,.067,0x727973)
 }
 // The spa sits behind a recessed curtain wall. Preserve true sightlines
 // through the indoor pool and the fully glazed penthouse bar at close range.
 function wall(x,z,y,a0,w,h,dz=0,count=0){
   G(x,y,z,a0,()=>{
      const n=count||round(w/1.519)
      for(let i=0;i<n;i++){
         let u=w*((i+.5)/n-.5)
         image(u,h*.5,0,w/n-.039,h,0,0,1,1,near?d.a.shop:d.a.sash)
         B(u-w/(2*n),h*.5,0,.091,h,.18,d.a.frame)
         if(!far)B(u,h*.765,0,w/n,.078,.183,d.a.frame)
      }
      B(0,h-.057,.018,w,.132,.241,d.a.frame)
      B(0,.112,-.014,w,.237,.241,d.a.frame)
      if(!dz)return
      const slope=1.631
      B(0,h+slope*.5,-dz*.5,w,.076,hypot(slope,dz),near?d.a.litGlass:d.a.sash,0,atan2(slope,dz))
      for(let i=0;i<=n;i++){
         let u=w*(i/n-.5)
         incline(u,h,0,u,h+slope,-dz,.106,.144,d.a.frame)
      }
   })
 }
 wall(-33.679,-28.644,spa,PI,35.993,4.698,2.243)
 wall(-16.138,-16.617,spa,H,23.714,4.717,1.183)
 wall(-49.794,-11.151,spa,-H,12.134,4.398,.841)
 wall(-33.064,-26.941,roof,PI,32.175,2.369,1.523)
 wall(-16.614,-23.111,roof,H,7.666,2.327,1.239)
 if(!near){
    for(let [x,u,z,v]of [[-51.825,-42.312,-27.058,-17.312],[-49.827,-42.413,-17.302,-4.153],[-43.073,-25.412,-27.212,-20.414],[-25.473,-16.116,-27.421,-4.119]]){
       panel([x,u,z,v],84.081,.312,0xa19583)
       B(avg(x,u),84.852,v,u-x,1.178,.078,a.clear)
    }
    B(-31.496,87.967,-22.714,30.882,.233,5.177,0x4c4b47)
    B(-47.413,87.239,-22.151,7.338,.351,8.616,0x615b50)
 }
}
function floorsAt(d,f){
 const {c,a}=d,{B,panel,incline,slab}=c,y=L[f],t=ceilY(f)
 c.use(f,false)
 const base=ashlar.map(([x,u,z])=>[x,u,N,z])
 const bands=[[M-6.644,M+6.644,-26.139,-23.689],well]
 const grid=()=>bands.reduce((r,b)=>remove(r,b),base)
 const marbleTop=[0xe3d4c2,15]
 if(f<3){
    const plan=f===0?remove(base,[door-1.441,door+1.441,N,-22.784]):f===1?grid():base
    if(!f){
       for(let r of remove(plan,[-26.539,E,N,A]))panel(r,y-.143,.286,marbleTop)
       panel([-26.539,E-1.003,N,A],shop-.144,.288,[0xc9af85,16])
       for(let r of [[E-1.005,E,N,jewel-1.191],[E-1.005,E,jewel+1.191,A]])panel(r,shop-.144,.288,[0xc9af85,16])
       incline(door,-.307,N-.344,door,grade-.047,-22.804,2.862,.096,marbleTop)
       for(let s of S){
          let x=door+s*1.346
          B(x,avg(grade,3.891),avg(N,-22.833),.207,3.68,-22.833-N,cream)
          incline(x,.647,N,x,grade+.907,-22.804,.163,.043,bronze)
          incline(x,.222,N,x,grade+.477,-22.804,.17,.069,ebony)
          for(let j=0;j<4;j++)B(x,1.213,N+1.416+j*1.762,.233,2.102,.097,ebony)
       }
    }else{
       for(let r of plan)panel(r,y-.083,.166,f===1?marbleTop:[0xb9a18c,12])
       if(f===1)for(let r of [[stairC[1],E,N,A],[-25.209,stairC[1],stairC[3],A]]){
          panel(r,avg(lobby,restaurant),restaurant-lobby,[0x7e5e46,16])
       }
    }
    for(let r of f===0?grid():base)panel(r,t+.037,.068,f===1?[0xf4efe4,6]:[0xe4d9cd,6])
    if(f<2){
       for(let [x,u,z]of ashlar){
          if(!f&&u===E)continue
          B(avg(x,u),avg(y,t),z-.371,u-x,t-y,.142,cream)
       }
       for(let [x,z,u]of [[W,N,-17.164],[-49.918,-17.159,A]])B(x+.394,avg(y,t),avg(z,u),.187,t-y,u-z,cream)
    }
 }else if(f===3){
    const p=remove(base,[-22.746,-18.854,-23.298,-6.807])
    for(let r of p)panel(r,spa-.168,.336,[0xbcb8ab,15])
    for(let r of [[-49.805,-41.514,-26.702,-3.855],[-42.137,-16.561,-26.742,-17.463],[-25.543,-17.374,-17.517,-3.532]])panel(r,83.558,.277,ivory)
    for(let x of [-48.771,-46.532,-44.246,-41.988,-39.667,-37.326,-34.996,-32.646,-30.316,-27.974,-25.664,-23.364,-21.033,-18.684]){
       B(x,83.365,-21.837,.173,.201,9.983,white)
       B(x,83.256,-23.43,.081,.035,.958,luminous)
    }
 }else{
    for(let [x,u,z,v]of [[-51.991,-43.366,-27.241,-17.242],[-49.825,-43.366,-17.242,-5.194],[-43.366,-25.399,-27.241,-19.536],[-25.399,-16.269,-27.241,-5.194]]){
       panel([x,u,z,v],roof-.202,.404,[0x977e67,16])
    }
    panel([-46.319,-17.834,-25.417,-19.569],roof+3.982,.212,coal)
 }
}
function partitions(d,f){
 const {c}=d,{B}=c
 c.use(f,false)
 for(let [x,u,z,v,m,y,t]of walls[f]){
    const w=u-x,h=t-y,r=v-z,U=avg(x,u),V=avg(z,v),Y=y+L[f]
    const p=m===1?ivory:m===2?marble:m===3?ebony:m===4?creamVein:cream
    B(U,Y+h*.5,V,w,h,r,p)
    if(h<.9)continue
    B(U,Y+.122,V,w+.046,.234,r+.047,m===3?ink:walnut)
    B(U,Y+.253,V,w+.056,.031,r+.059,m===1?gilt:bronze)
    B(U,Y+h-.127,V,w+.097,.22,r+.102,m===3?walnut:cream)
    B(U,Y+h-.259,V,w+.08,.057,r+.081,m===1?bone:bronze)
    if((m!==3&&m!==1)||h<2.768||max(w,r)<1.229)continue
    const long=w>r,sz=max(w,r),pitch=sz/ceil(sz/1.327),mat=m===3?oak:bone
    for(let j=0;j<round(sz/pitch);j++){
       let a=pitch*(j+.5)-sz*.5
       for(let i of S){
          let b=a+i*(pitch*.5-.131)
          B(U+(long?b:0),Y+1.516,V+(long?0:b),long?.049:w+.042,2.059,long?r+.042:.049,mat)
          B(U+(long?a:0),Y+1.522+i*1.047,V+(long?0:a),long?pitch-.232:w+.049,.043,long?r+.049:pitch-.232,mat)
       }
    }
 }
}
function liftDoors(d,f){
 const {c}=d,{B,R,text}=c
 c.use(f)
 for(let x of [X,-30.365]){
    const y=L[f],z=shaft
    B(x,y+1.336,z-.071,2.421,2.643,.17,walnut)
    for(let s of S){
       B(x+s*.437,y+1.177,z-.173,.862,2.362,.052,bronze)
       B(x+s*.438,y+1.169,z-.213,.792,2.193,.038,[0xbba485,1])
       B(x+s*.918,y+1.189,z-.204,.094,2.402,.126,gilt)
       B(x+s*.062,y+1.205,z-.235,.034,2.171,.021,pewter)
       B(x+s*1.136,y+1.305,z-.209,.095,.39,.047,gilt)
       B(x+s*1.136,y+1.359,z-.243,.032,.024,.024,luminous)
    }
    B(x,y+2.432,z-.181,1.955,.13,.099,gilt)
    B(x,y+2.575,z-.199,.529,.167,.08,ink)
    text(String(floors[f]),x,y+2.583,z-.254,.119,.118,PI,0xfef3ce)
    B(x,y+.028,z-.229,1.876,.051,.146,pewter)
    for(let j of [-1,1])R(x+j*.502,y+2.541,z-.176,x+j*.502,y+2.666,z-.176,.021,gilt)
 }
 text('ELEVATORS',avg(X,-30.365),L[f]+2.083,shaft-.017,1.529,.143,PI,0x523b2c)
}
function rug(c,x,z,w,d,y,col=blue,edge=gilt){
 const {B}=c
 B(x,y+.012,z,w,.019,d,col)
 for(let s of S){
    B(x+s*(w*.5-.078),y+.026,z,.037,.012,d-.129,edge)
    B(x,y+.027,z+s*(d*.5-.078),w-.145,.013,.035,edge)
 }
}
function trims(c,x,z,w,d,y,color=ivory){
 const {B}=c
 for(let i=0;i<3;i++){
    const u=w-.21*i,v=d-.21*i
    let p=i===1?warm:color
    for(let s of S){
       B(x+s*u*.5,y-.071-.057*i,z,.122,.126+.033*i,v+.109,p)
       B(x,y-.071-.057*i,z+s*v*.5,u-.116,.126+.033*i,.122,p)
    }
 }
}
function panelArt(c,x,y,z,w,h,rot=0,n=0){
 const {B,G,print}=c
 G(x,y,z,rot,()=>{
    B(0,0,0,w+.136,h+.132,.061,ebony)
    B(0,0,.043,w+.094,h+.094,.037,gilt)
    B(0,0,.068,w+.058,h+.047,.022,ivory)
    print(0,0,.094,w,h,n)
 })
}
function stair(d){
 const {c}=d,{B,R,O,band,jewel,arc,G,panel,text,slab,incline}=c
 c.use(0,2)
 const axis=grade+step*5,cap=ceilY(1),front=ford-throat
 const bronzeCap=0xe9af60
 B(M,avg(axis,grade),avg(lip,-23.789),span*2+.016,axis-grade,-23.789-lip,marble)
 B(M,axis+.015,ford,span*2,.022,2.147,velour)
 for(let i=0;i<5;i++){
    const y=grade+step*(i+1),z=start+(i+.5)*(lip-start)/5,r=1.612+.277*(1-i/5)**2
    B(M,avg(y,grade),z,2*r,y-grade,(lip-start)/5,marble)
    B(M,y-.027,z-(lip-start)/10,2*r+.041,.057,.047,creamVein)
    B(M,y+.009,z,2*r-.297,.024,.351,velour)
    B(M,y-.064,z-.173,2*r-.296,.147,.027,velour)
    for(let s of S){
       let x=M+s*(r-.369)
       B(x,y+.024,z,.266,.011,.344,[0xe6d9c6,13])
       B(x,y-.067,z-.192,.266,.168,.014,[0xd8c5aa,13])
       B(M+s*(r-.192),y+.027,z,.014,.017,.328,gilt)
    }
 }
 // Split flights. Quarter-turn carved marble cheeks meet the horizontal
 // rail tangentially, keeping the two stair heads clear into the gallery.
 for(let s of S){
    for(let i=0;i<18;i++){
       const x=M+s*(span+(i+.5)*run),y=axis+step*(i+1)
       B(x,avg(y,grade),ford,run,y-grade,2*throat,marble)
       B(x-s*.137,y-.027,ford,.047,.041,2.238,creamVein)
       B(x,y+.012,ford,run+.023,.021,1.869,velour)
       B(x-s*.147,y-.061,ford,.03,.161,1.862,velour)
       for(let j of S){
          B(x,y+.026,ford+j*.848,run+.017,.011,.154,[0xe6d9c6,13])
          B(x-s*.168,y-.062,ford+j*.848,.019,.158,.154,[0xd8c5aa,13])
       }
       B(x,avg(y,grade),front-.075,run,y-grade,.137,rosso)
    }
    let last
    function rail(x,y,z,n){
       x=M+s*x
       for(let [yy,r,m]of [[.031,.049,ebony],[.861,.032,ink],[.929,.044,gilt]])if(last){
          R(last[0],last[1]+yy,last[2],x,y+yy,z,r,m,7)
       }
       if(n%2===0){
          R(x,y,z,x,y+.907,z,n%4?.014:.021,ink,6)
          O(x,y+.797,z,.038,.029,.038,bronze)
       }else if(last){
          const [u,v,w]=last
          const dx=(x-u)*.493,dz=(z-w)*.493
          for(let a of S){
             R(x,y+.177,z,x+dx*a,y+.347,z+dz*a,.014,ink,6)
             R(x+dx*a,y+.347,z+dz*a,x+dx*a,y+.617,z+dz*a,.014,ink,6)
             R(x+dx*a,y+.617,z+dz*a,x,y+.713,z,.014,ink,6)
          }
       }
       last=[x,y,z]
    }
    for(let i=0;i<=10;i++)rail(1.746-.361*sin(i*PI/20),grade+.054+step*i*.5,start-.144+.139*i,i)
    for(let i=1;i<=7;i++){
       let a=i*H/7
       let x=1.386+.316*(1-cos(a)),z=start+1.246+.69*sin(a)
       rail(x,axis+.05+.096*sin(a),z,10+i)
    }
    for(let j=1;j<=34;j++){
       const u=1.701+(end-1.701)*j/34
       rail(u,axis+step*(u-span)/run+.04,front-.012,17+j)
    }
    incline(M+s*span,axis+.128,front-.034,M+s*end,lobby+.128,front-.034,.181,.157,creamVein)
    incline(M+s*span,axis+.031,front-.14,M+s*end,lobby+.031,front-.14,.056,.061,gilt)
    for(let t of [1,2,3,4]){
       let x=M+s*(1.996+t*.561)
       B(x,grade+.211,front-.159,.377,.423,.069,rosso)
    }
    const x=M+s*1.764,z=start-.154
    band(x,grade+.452,z,.048,.917,bronze)
    band(x,grade+.159,z,.082,.31,gilt)
    O(x,grade+.973,z,.086,.071,.086,gilt)
    B(M+s*2.782,.711,avg(front,start),1.693,.235,2.499,marble)
    B(M+s*2.782,.874,front-.383,1.771,.146,.928,rosso)
    B(M+s*2.782,.984,front-.423,1.824,.093,.999,creamVein)
    // Tall red spandrel and bracketed reveal behind each arm.
    const w=M+s*4.025
    B(w,2.143,avg(N,-26.011),.147,2.652,4.729,rosso)
    B(w,3.532,avg(N,-26.011),.238,.163,4.772,creamVein)
    B(w,avg(3.641,cap),avg(N,-26.114),.151,cap-3.641,4.65,ivory)
    const u=M+s*2.739
    B(u,avg(axis,cap),-23.846,.849,cap-axis,.134,ivory)
    B(u,5.221,-23.926,.597,5.611,.073,verde)
    B(u,5.224,-23.979,.438,5.524,.034,[0x393936,5])
    for(let j=0;j<4;j++)B(u,8.792+.164*j,-23.969,.722+.123*j,.13,.242+.12*j,j%2?bone:ivory)
 }
 B(M,avg(axis,cap),-23.827,4.517,cap-axis,.142,ivory)
 // The arched glazed screen at the rear echoes the actual flower console.
 G(M,0,-23.937,PI,()=>{
   arc(0,6.462,.068,1.31,1.422,.085,bronze,24)
   arc(0,6.462,.094,1.423,1.524,.114,creamVein,24)
   c.fan(0,6.462,.067,1.305,mirror,24)
   B(0,5.132,.055,2.621,2.706,.137,mirror)
   panelArt(c,0,5.024,.134,2.074,2.011,0,0)
   for(let s of S){
      B(s*1.388,5.114,.126,.114,2.682,.121,bronze)
      B(s*1.501,5.114,.117,.113,2.682,.161,marble)
      B(s*1.181,5.106,.189,.049,2.623,.046,bronze)
   }
   B(0,3.713,.128,3.122,.144,.336,creamVein)
   B(0,6.451,.218,2.858,.062,.146,gilt)
   B(0,5.146,.238,.049,2.566,.062,bronze)
   B(0,axis+.783,.26,1.713,.153,.455,ebony)
   for(let s of S)B(s*.731,axis+.398,.257,.082,.796,.297,ebony)
   G(0,axis+.854,.283,0,()=>blooms(c,.887,1))
 })
 // A connecting portal to the higher Clement dining room.
 c.use(1)
 let [a,b,r,v]=stairC,z=avg(r,v)
 for(let j=0;j<14;j++){
    let x=a+(j+.5)*(b-a)/14,y=lobby+(j+1)*pedal
    B(x,avg(lobby,y),z,(b-a)/14,y-lobby,v-r,[0x69594e,12])
    B(x-.154,y-.013,z,.044,.022,v-r,gilt)
 }
 for(let s of S){
    let zz=z+s*.66
    R(a,lobby+.886,zz,b,restaurant+.886,zz,.034,ebony)
    incline(a,lobby+.81,zz,b,restaurant+.81,zz,.082,.073,luminous)
 }
 B(a-.104,lobby+1.782,r-.471,.072,.621,.599,ebony)
 text('Clement',a-.157,lobby+1.826,r-.471,.542,.163,-H,white)
 text('RESTAURANT & BAR',a-.157,lobby+1.635,r-.471,.491,.046,-H,white)
}
function lobbyDetail(d){
 const {c,a}=d,{B,R,arc,band,O,jewel,image,G,slab,text}=c
 c.use(0,2)
 const y=grade,u=ceilY(1),z=-27.837
 trims(c,M,-27.369,7.752,6.889,u)
 for(let s of S){
    let x=M+s*2.742
    B(x,avg(y,u),N+.316,2.634,u-y,.487,ivory)
    B(x,5.317,N+.627,.784,6.558,.184,verde)
    B(x,5.317,N+.726,.542,6.471,.054,[0x41413d,5])
    B(M+s*2.048,avg(y,u),N+.729,.256,u-y,.413,ivory)
    B(M+s*2.106,avg(y,u),N+.807,.103,u-y,.513,bone)
    for(let h of [1.323,8.715,9.126])B(M+s*2.046,h,N+.889,.417,.167,.531,cream)
    for(let j=0;j<4;j++)B(M+s*2.07,9.343+.139*j,N+.738,.459+j*.132,.133,.586+j*.128,ivory)
 }
 B(M,9.183,N+.614,4.668,1.985,.324,ivory)
 B(M,8.03,N+.777,4.214,.216,.483,ebony)
 B(M,7.875,N+.728,4.061,.093,.544,gilt)
 for(let i=0;i<7;i++)O(M+(i-3)*.414,4.103,N+1.309,.194,.219,.19,park)
 for(let s of S){
    B(M+s*1.809,grade+.018,N+1.254,.083,.036,2.522,verde)
    B(M+s*1.945,grade+.019,N+1.254,.022,.036,2.522,gilt)
    B(M+s*3.61,grade+.018,N+1.697,.171,.036,3.327,verde)
 }
 rug(c,M,-29.114,3.074,1.828,y,[0x3b3130,12],bronze)
 text('THE PENINSULA',M,y+.046,-29.069,1.716,.218,PI,0xe1bd85,-H)
 // Crystal pear chandelier and raised plaster ceiling boss.
 G(M,0,z,0,()=>{
    for(let j=0;j<4;j++)band(0,u-.069-j*.071,0,1.186-.185*j,.098,j%2?ivory:bone,28)
    band(0,u-.531,0,.213,.549,bronze,24)
    for(let h of [u-.761,u-1.332,u-2.634,u-3.459])band(0,h,0,h===u-2.634?1.139:.381,.081,bronze,32)
    band(0,u-2.111,0,.088,3.043,gilt)
    for(let i=0;i<52;i++){
       let t=tau*i/52,x=cos(t),r=sin(t)
       for(let j=0;j<18;j++){
          const v=j/17,p=.224+.921*powCurve(v)
          const y=u-.82-2.65*v
          jewel(p*x,y,p*r,.062,.106,.063,(i+3*j)%5===0?luminous:(i+j)%3?ice:glass)
       }
       if(i%4)continue
       G(0,u-2.639,0,t,()=>{
          R(.967,0,0,1.326,-.086,0,.027,bronze,7)
          R(1.326,-.086,0,1.473,.316,0,.021,bronze,7)
          band(1.473,.373,0,.091,.133,bronze)
          band(1.473,.491,0,.038,.184,luminous)
          jewel(1.473,.663,0,.051,.113,.048,light)
       })
    }
    O(0,u-3.491,0,.258,.167,.258,ice)
    jewel(0,u-3.747,0,.144,.199,.146,light)
 })
 function powCurve(t){return t<.691?.167+.818*(t/.691)**2:sqrt(max(0,1-((t-.691)/.309)**2))}
 for(let j=0;j<32;j++)for(let s of S){
    let x=M+s*3.174,v=-29.916+j*.169
    jewel(x,u-.324,v,.071,.045,.076,cream,false)
 }
}
function salon(d){
 const {c}=d,{B,R,O,band,arc,G,text}=c,y=lobby,t=ceilY(1)
 c.use(1)
 for(let s of S){
    const x=-46.784+s*3.328
    B(x,avg(y,t),-16.123,.387,t-y,.58,ivory)
    B(x,y+.255,-16.123,.465,.527,.633,marble)
    for(let j=0;j<4;j++)B(x,t-.146-.11*j,-16.123,.816-.078*j,.109,.957-.074*j,j%2?cream:bone)
 }
 B(-45.702,t-.989,-16.091,3.982,1.962,.41,ivory)
 B(-45.702,t-1.992,-16.091,4.066,.139,.549,walnut)
 text('PALM COURT',-45.711,y+4.177,-16.324,1.741,.209,PI,0x674732)
 text('RECEPTION',-49.692,y+2.738,-18.825,1.396,.177,H,0x745940)
 text('CONCIERGE',-42.025,y+2.537,-16.25,1.328,.14,PI,0x6b503b)
 B(-49.871,avg(y,t),-19.735,.267,t-y,5.784,creamVein)
 for(let j=0;j<6;j++)B(-49.704,y+1.619,-21.882+j*.843,.061,2.814,.058,bronze)
 for(let j=0;j<2;j++){
    panelArt(c,-49.699,y+1.933,-20.537+j*2.489,.764,1.022,H,j+1)
    panelArt(c,-49.214,y+2.011,-12.545+j*7.924,1.78,2.339,H,j+1)
    panelArt(c,-39.879,y+2.067,-12.477+j*7.98,1.614,2.649,-H,j+1)
 }
 panelArt(c,-44.185,y+2.094,-1.314,2.724,2.509,PI,0)
 for(let x of [-47.251,-41.47])G(x,y,-2.044,0,()=>tree(c,1.063))
 rug(c,-44.465,-8.762,8.893,13.168,y,[0xc4ac82,12],blue)
 trims(c,-44.33,-8.661,9.156,13.297,t)
 for(let i=0;i<2;i++)B(-44.378,t-.243,-11.197+i*4.32,8.984,.211,.163,bone)
 trims(c,-44.019,-19.713,10.381,5.265,t)
 // Gotham Lounge is two arched bays across, with smoked timber framing,
 // indigo drapes, a full-length coffer and a marble drinks counter.
 rug(c,-47.261,-26.973,9.077,6.544,y,[0xdcb785,13],bronze)
 trims(c,-47.33,-26.958,9.408,6.994,t)
 for(let s of S){
    let x=-47.237+s*2.45
    for(let v of [-23.345,-30.343]){
       B(x,y+4.424,v,4.266,.073,.349,ebony)
       B(x,y+4.554,v,4.35,.105,.331,bronze)
    }
    for(let j of S){
       let u=x+j*1.627
       B(u,y+2.359,-30.214,.392,4.519,.378,curtain)
       for(let n=0;n<6;n++){
          const v=u+(n-2.5)*.066
          band(v,y+2.339,-30.009,.061,4.46,curtain,7)
       }
       B(u,y+1.652,-29.937,.419,.097,.168,gilt)
    }
    panelArt(c,x,y+2.18,-23.291,1.443,1.713,PI,s<0?1:2)
    for(let r of S){
       let u=x+r*1.286
       B(u,y+2.163,-23.399,.19,4.142,.263,ebony)
       B(u,y+1.967,-23.549,.092,1.097,.227,bronze)
       B(u,y+2.144,-23.675,.173,.791,.159,luminous)
    }
 }
 for(let j=0;j<4;j++)B(-50.967+j*2.475,t-.288,-26.923,.182,.222,6.379,ivory)
 B(-42.281,t-1.395,-24.865,.231,2.768,2.857,ebony)
 B(-42.271,y+2.918,-24.868,.43,.153,3.059,bronze)
 text('GOTHAM LOUNGE',-42.117,y+3.299,-24.859,2.181,.198,H,0xe7d2a1)
}
function clement(d){
 const {c}=d,{B,R,O,band,text,image}=c,y=restaurant,t=ceilY(1)
 c.use(1)
 B(-23.295,avg(y,t),-12.947,3.795,t-y,.192,[0xd09f57,5])
 B(-16.443,avg(y,t),-12.947,3.797,t-y,.192,[0xd09f57,5])
 B(-19.686,t-.424,-12.974,3.143,.826,.24,walnut)
 B(-19.686,t-.864,-12.974,3.347,.108,.267,gilt)
 for(let s of S){
    B(-19.686+s*1.226,avg(y,t),-13.051,.11,t-y,.309,walnut)
    B(-19.686+s*1.318,avg(y,t),-12.822,.039,t-y,.056,gilt)
 }
 for(let z of [-10.664,-7.501,-4.112]){
    B(-25.114,y+1.31,z,.214,2.585,2.936,[0xe6a641,12])
    B(-24.969,y+.653,z,.241,.093,2.941,luminous)
    B(-24.749,y+.526,z,.492,.886,2.982,[0x713831,7])
 }
 for(let z of [-27.835,-21.703,-15.534,-9.466,-3.281]){
    for(let s of S){
       let u=z+s*1.522
       B(E-.524,y+1.681,u,.129,3.321,.311,[0x665852,10])
       B(E-.621,y+1.817,u,.08,3.097,.061,bronze)
    }
    for(let j=0;j<15;j++)B(E-.552,y+.204+j*.163,z,.09,.029,2.758,[0x6d5745,8],0,0,.28)
 }
 for(let x of [-23.157,-19.899,-16.762])for(let z of [-27.919,-24.837,-21.378,-18.22,-14.865,-11.176,-7.958,-4.281]){
    if(x< -21.39&&z< -21.59)continue
    band(x,t-.061,z,.103,.08,ebony,10)
    band(x,t-.112,z,.061,.021,light,10)
 }
 trims(c,-19.838,-6.829,9.522,10.937,t)
 text('Clement',-21.317,y+1.924,-26.394,1.402,.443,H,0xe0c497)
 text('RESTAURANT & BAR',-21.32,y+1.567,-26.391,1.14,.102,H,0xe0c497)
}
function suites(d){
 const {c}=d,{B,text,image,band,G}=c,y=events,t=ceilY(2)
 c.use(2)
 for(let [i,[x,z,u,v,title]]of suite3.entries()){
    const X=avg(x,u),Z=avg(z,v)
    rug(c,X,Z,u-x-.711,v-z-.617,y,[0xb79e84,12],satin)
    trims(c,X,Z,u-x-.623,v-z-.547,t)
    for(let s of S){
       let U=X+s*(.5*(u-x)-.647)
       B(U,t-.37,Z,.15,.061,v-z-1.538,luminous)
       for(let r of S){
          let V=Z+r*(.5*(v-z)-.61)
          band(U,t-.282,V,.084,.08,luminous,9)
       }
    }
    if(i===0){
       for(let j of [132,225]){
          let [u,v]=map3(92,j)
          B(X,t-.381,v,8.592,.279,.61,ivory)
          B(u,y+.943,v,.898,.043,.67,gilt)
       }
       for(let z of [-23.345,-18.914,-14.582,-10.351,-5.923]){
          B(x+.251,y+1.224,z,.125,.891,.047,gilt)
       }
       panelArt(c,X,y+1.942,v-.701,2.836,1.922,PI,0)
    }else{
       let room=i<3
       panelArt(c,room?x+.408:X,y+1.691,room?Z:v-.371,1.112,1.383,room?H:PI,1+i%2)
    }
 }
 for(let z of easterly)for(let s of S){
    B(E-.536,y+1.856,z+s*1.17,.302,3.43,.516,[0x846352,10])
    B(E-.661,y+1.603,z+s*1.172,.271,.113,.645,gilt)
 }
 for(let x of bays)for(let s of S){
    B(x+s*1.171,y+1.948,N+.627,.488,3.697,.318,[0x9d7f61,10])
 }
 for(let [i,j,title,angle,w]of [[163,115,'GRAMERCY',-H,1.817],[163,179,'GRAMERCY',-H,1.673],[163,265,'GRAMERCY',-H,1.822],[115,361,'SUTTON',-H,1.026],[149,424,'TRIBECA',-H,1.102],[391,410,'CHELSEA',0,1.453],[513,412,'GREENWICH',0,1.403]]){
    let [x,z]=map3(i,j)
    G(x,y,z,angle,()=>{
       B(0,3.555,0,w+.051,1.114,.28,walnut)
       B(0,2.979,0,w+.173,.193,.388,gilt)
       text(title,0,3.323,.173,w*.779,.153,0,0xf2d7a1)
       for(let s of S)B(s*w*.5,1.451,0,.123,2.917,.357,bronze)
    })
 }
 for(let j=0;j<6;j++){
    const x=-28.359-j*3.179
    band(x,t-.103,-22.637,.181,.153,gilt)
    band(x,t-.231,-22.637,.148,.129,luminous)
 }
}
function natatorium(d){
 const {c,a}=d,{B,R,arc,band,text,image}=c,y=spa
 c.use(3)
 const x=-20.799,z=-15.053
 B(x,y-.174,z,3.941,.107,16.522,[0x3477af,14])
 B(x,y-.097,z,3.899,.027,16.463,a.clear)
 for(let s of S){
    B(x+s*2.081,y-.036,z,.266,.201,16.748,marble)
    B(x+s*1.919,y-.091,z,.041,.109,16.443,luminous)
    B(x+s*2.31,y+.027,z,.142,.057,16.821,pewter)
    for(let j=0;j<76;j++)B(x+s*2.311,y+.064,z-8.276+j*.219,.159,.024,.022,coal)
    B(x,y-.043,z+s*8.335,4.202,.237,.272,marble)
    B(x,y-.101,z+s*8.162,3.852,.103,.061,luminous)
    for(let j=0;j<15;j++)B(x+(j-7)*.253,y+.063,z+s*8.501,.041,.023,.133,pewter)
 }
 for(let j of [-1,1]){
    for(let q of S){
       const X=x+j*.381,Z=z+q*8.188
       R(X,y+.093,Z+q*.561,X,y+.798,Z+q*.561,.046,silver)
       R(X,y+.093,Z-q*.401,X,y+.798,Z-q*.401,.046,silver)
       R(X,y+.798,Z+q*.561,X,y+.798,Z-q*.401,.046,silver)
    }
 }
 for(let j=0;j<4;j++){
    const v=-23.416+5.981*j
    B(-16.498,y+2.83,v,.681,5.817,.479,walnut)
    B(-16.867,y+2.733,v,.089,5.354,.415,[0xb06c3c,8])
    B(-16.915,y+3.153,v,.033,4.173,.057,[0xe9aa68,2])
    B(-16.529,y+.168,v,.786,.312,.66,bronze)
    B(-16.518,y+5.602,v,.879,.442,.797,oak)
 }
 for(let j=0;j<3;j++){
    let z=-17.926+5.911*j
    B(-25.414,y+2.512,z,.128,4.943,3.742,oak)
    B(-25.312,y+2.597,z,.073,4.596,3.419,marble)
    B(-25.266,y+2.577,z,.049,4.245,3.147,mirror)
    B(-25.239,y+.174,z,.365,.334,4.065,walnut)
 }
 B(-30.01,y+4.762,-25.325,.509,2.371,6.519,ivory)
 B(-30.009,y+3.579,-25.328,.55,.155,6.518,walnut)
 text('SWIMMING POOL',-30.286,y+4.071,-23.176,2.883,.246,-H,0x6f4e36)
 B(-42.504,y+4.786,-24.483,.516,2.331,8.118,ivory)
 text('TO THE SPA',-42.216,y+3.985,-22.847,1.968,.217,H,0x63493a)
 for(let z of [-13.44,-8.961])panelArt(c,-42.629,y+2.467,z,1.77,2.526,-H,1+Number(z>-10))
}
function terraces(d){
 const {c,a}=d,{B,R,text,image,band,incline}=c,y=roof
 c.use(4)
 const edge=(x,z,rx,rz)=>{
    const w=hypot(rx-x,rz-z),n=ceil(w/1.465),r=atan2(z-rz,rx-x)
    B(avg(x,rx),y+.689,avg(z,rz),w,1.131,.052,a.clear,r)
    for(let h of [.129,1.319])B(avg(x,rx),y+h,avg(z,rz),w,.074,.11,h>1?bronze:coal,r)
    for(let i=0;i<=n;i++)B(x+(rx-x)*i/n,y+.659,z+(rz-z)*i/n,.055,1.356,.057,coal,r)
 }
 for(let [x,z,u,v]of [[-51.893,-27.184,-44.061,-27.184],[-51.878,-27.18,-51.878,-17.281],[-51.868,-17.283,-49.835,-17.283],
   [-49.777,-17.275,-49.777,-5.316],[-49.791,-5.302,-43.347,-5.302],
   [-25.436,-5.296,-16.427,-5.296],[-16.441,-5.293,-16.441,-19.42]])edge(x,z,u,v)
 // Glazed bar doors to the east and west terraces are open.
 for(let [x,j]of [[-21.604,-1],[-18.263,1]]){
    B(x,y+1.589,-19.612,3.303,3.157,.083,a.clear)
    for(let s of S)B(x+s*1.635,y+1.619,-19.61,.101,3.204,.129,coal)
    B(x,y+2.626,-19.611,3.324,.083,.133,coal)
 }
 B(-20.909,y+3.486,-19.589,8.699,.822,.228,coal)
 B(-20.907,y+3.038,-19.611,8.793,.123,.244,gilt)
 text('PEN TOP',-20.921,y+3.473,-19.439,2.241,.346,0,0xe4cb9e)
 for(let z of [-25.131,-20.676])B(-44.697,y+1.646,z,.128,3.493,2.019,coal)
 B(-44.699,y+3.431,-22.697,.267,1.018,6.774,coal)
 text('WEST TERRACE',-44.543,y+3.331,-22.281,2.17,.191,H,0xdec498)
 // Dark slatted west roof and a smaller east awning. The gaps cast
 // real bands of alternating shade and sunlight across the outdoor seats.
 c.use(-1)
 for(let [x,z,w,r,h]of [[-47.989,-22.006,6.897,9.266,3.184],[-20.37,-15.61,7.872,6.791,2.986]]){
    for(let s of S){
       B(x+s*w*.5,y+h,z,.167,.211,r+.227,a.frame)
       B(x,y+h,z+s*r*.5,w+.162,.212,.128,a.frame)
       for(let v of S)B(x+s*w*.5,y+h*.5,z+v*r*.5,.133,h,.133,a.frame)
    }
    for(let i=0,n=round(r/.153);i<n;i++)B(x,y+h+.042,z+r*((i+.5)/n-.5),w,.077,.106,a.frame,0,.473)
 }
 c.use(4)
 for(let j=0;j<14;j++){
    const x=-44.392+j*1.961
    B(x,y+3.832,-22.592,.105,.129,5.545,ivory)
    for(let z of [-24.265,-21.849]){
       band(x+.95,y+3.862,z,.122,.088,ink,12)
       band(x+.95,y+3.816,z,.059,.036,light,8)
    }
 }
 for(let j=0;j<4;j++)B(-31.452,y+3.82,-25.274+j*1.863,27.347,.126,.111,ivory)
 for(let j=0;j<7;j++)B(-41.792+j*2.513,y+1.93,-24.162,.112,3.862,.121,oak)
 for(let j=0;j<3;j++)panelArt(c,-40.611+j*5.04,y+1.815,-24.106,1.323,1.772,0,j%2+1)
}
function jewelry(d){
 const {c}=d,{B,R,O,band,text,G}=c,y=shop,t=ceilY(0)
 c.use(0)
 for(let z of [-27.568,-23.522,-19.484,-15.424,-11.412,-7.358,-3.742]){
    const j=round((z+27.568)/4.012)
    text(33+j,-25.767,y+2.865,z,1.977,.232,H,0xf1dfba)
    for(let x of [-23.194,-18.706]){
       band(x,t-.066,z,.142,.085,bronze,10)
       band(x,t-.115,z,.102,.029,light,10)
    }
 }
 for(let h of [-12.799,-18.268]){
    B(E-.466,1.911,h,.531,3.864,.984,[0x33291c,8])
    text('1878',E-.745,1.783,h,.444,.107,-H,0xefd9a4)
 }
 for(let z of [-28.916,-24.65,-20.737,-16.726,-12.693,-8.623,-4.661]){
    for(let x of [-24.105,-20.885,-17.685]){
       B(x,t-.074,z,2.937,.145,.126,ivory)
       B(x,t-.153,z,2.751,.018,.057,luminous)
    }
 }
 rug(c,-17.819,jewel,4.439,2.919,y,[0xcfc1aa,12],bronze)
 text('WEMPE',-17.893,y+.049,jewel,1.708,.351,H,0x503c31,-H)
}
function displays(c,a,k,w,d){
 const {B,R,band,O,jewel,G}=c
 function watch(x,y,z,m){
    B(x,y+.122,z,.14,.211,.137,cream,0,-.21)
    B(x,y+.141,z+.066,.046,.214,.047,m,0,-.21)
    R(x,y+.142,z+.071,x,y+.157,z+.113,.057,gilt,11)
    R(x,y+.157,z+.112,x,y+.162,z+.124,.047,m,11)
    B(x,y+.156,z+.123,.055,.006,.011,ivory,0,0,.177)
 }
 if(k==='book'){
    B(0,1.744,0,w,3.489,d,walnut)
    B(0,1.743,.288,w-.226,2.016,.063,creamVein)
    for(let y of [.834,1.401,1.973,2.554]){
       B(0,y,.411,w-.173,.063,.296,bronze)
       B(0,y-.047,.47,w-.226,.022,.081,luminous)
       if(y<2.5)for(let j=-3;j<=3;j++)watch(.432*j,y+.031,.398,j%2?pewter:ink)
    }
    for(let j of S)B(j*(w*.5-.076),1.756,.35,.071,3.457,.491,gilt)
    return
 }
 const col=k==='watch'?0x234939:walnut
 B(0,.393,0,w-.126,.727,d-.092,col)
 B(0,.108,0,w-.059,.11,d-.088,bronze)
 B(0,.807,0,w,.145,d,gilt)
 B(0,.89,0,w-.046,.051,d-.041,wool)
 for(let s of S)for(let j of S)B(s*(w*.5-.035),1.082,j*(d*.5-.031),.032,.413,.03,gilt)
 B(0,1.298,0,w,.043,d,a.clear)
 for(let i=0,n=round(w/.267);i<n;i++)watch(w*((i+.5)/n-.5),.918,.014,i%3?pewter:ebony)
 if(k==='watch'){
    B(0,1.409,-d*.47,w,.983,.146,0x134a39)
    B(0,1.816,-d*.323,w-.125,.083,.166,gilt)
    B(0,1.769,-d*.306,w-.186,.023,.133,luminous)
    for(let s of S)B(s*.784,1.262,-d*.155,.224,.461,.196,wool)
 }else{
    for(let j of S){
       B(j*(w*.5-.022),1.292,0,.063,.032,d,bronze)
       B(0,1.292,j*(d*.5-.022),w,.032,.06,bronze)
    }
 }
}
function furniture(d,it,f){
 const {c,a}=d,{B,R,band,O,G,jewel,text}=c
 const {x,y,z,n,w,d:depth,rot,kind:k}=it
 c.use(f)
 G(x,y,z,rot,()=>{
    if(k==='book'||k==='case'||k==='watch'||k==='time')return displays(c,a,k,w,depth)
    if(k==='chair')return chiavari(c,true)
    if(k==='chandelier')return chandelier(c,HGT[f],n===0,n===0)
    if(k==='velvet'||k==='supper'||k==='fawn'||k==='deck')return upholstery(c,k==='velvet'?blue:k==='deck'?taupe:wool,w)
    if(k==='seat'||k==='banquette'||k==='patio')return sofa(c,w,depth,k==='patio'?taupe:wool,k==='patio'?park:k==='seat'?blue:velour)
    if(k==='board'||k==='meal'||k==='linen')return dining(c,k)
    if(k==='tree')return tree(c)
    if(k==='stool'){
       band(0,.057,0,.266,.061,bronze)
       band(0,.384,0,.049,.634,gilt)
       band(0,.305,0,.218,.024,bronze,13)
       band(0,.712,0,.243,.121,taupe,14)
       B(0,.861,-.207,.473,.231,.085,taupe)
       B(0,.984,-.207,.466,.028,.103,gilt)
       return
    }
    if(k==='chaise'){
       for(let s of S){
          B(0,.181,s*.351,1.968,.128,.064,oak)
          for(let j of S)B(.812*j,.126,s*.351,.074,.265,.071,walnut)
       }
       B(.336,.275,0,1.298,.133,.791,wool)
       B(-.594,.469,0,.791,.132,.791,wool,0,0,-.551)
       B(-.712,.648,0,.338,.09,.615,white,0,0,-.551)
       B(.694,.374,0,.311,.051,.792,ivory)
       B(.684,.408,0,.081,.019,.796,taupe)
       return
    }
    if(k==='spray'||k==='urn'||k==='service'||k==='flake'){
       const size=k==='service'?.574:k==='flake'?.627:1.042
       band(0,.342*size,0,.232*size,.669*size,k==='urn'?rosso:ebony,13)
       band(0,.667*size,0,.27*size,.066*size,gilt)
       band(0,.054*size,0,.256*size,.072*size,bronze)
       if(k==='flake'){
          O(0,.611,0,.192,.191,.198,park);return
       }
       G(0,.701*size,0,0,()=>blooms(c,size,k==='urn'?2:n))
       if(k==='urn')G(0,1.008*size,0,0,()=>blooms(c,.844*size))
       return
    }
    if(k==='orchid'){
       band(0,.471,0,.281,.816,ebony,16)
       band(0,.057,0,.349,.109,bronze,16)
       band(0,.924,0,.637,.095,char,25)
       band(0,.976,0,.642,.016,gilt,25)
       G(0,.997,0,0,()=>blooms(c,1.087))
       return
    }
    if(k==='side'||k==='bistro'){
       band(0,.043,0,w*.414,.081,bronze,13)
       band(0,.234,0,.041,.421,gilt)
       band(0,.492,0,w*.517,.067,marble,16)
       if(k==='bistro')G(0,.516,0,0,()=>blooms(c,.309,1))
       return
    }
    if(k==='cocktail'||k==='table'){
       B(0,.487,0,w,.058,depth,k==='cocktail'?char:marble)
       B(0,.446,0,w-.021,.037,depth-.031,gilt)
       for(let s of S)for(let j of S)B((w*.5-.056)*s,.211,(depth*.5-.059)*j,.041,.408,.042,ebony)
       band(.143,.579,-.091,.049,.111,ivory)
       band(.143,.531,-.091,.074,.02,gilt)
       return
    }
    if(k==='rack'){
       B(0,1.463,0,w,2.896,depth*.431,ebony)
       for(let s of S)for(let i=0;i<6;i++){
          B(.74*s,.293+i*.413,.265,w*.483,.057,.369,gilt)
          for(let j=0;j<4;j++)band(.74*s-.48+.313*j,.435+i*.413,.25,.077,.31,i%2?0x3a3024:0x545d3a,6)
       }
       return
    }
    const bar=k==='pen'||k==='console'||k==='clement'
    if(bar){
       cabinet(c,w*.823,-1.635,0,k==='pen')
       B(0,.475,0,w-.12,.906,depth-.144,k==='pen'?creamVein:ebony)
       B(0,1.013,0,w,.162,depth,k==='pen'?char:marble)
       B(0,.842,.5*depth,w-.098,.149,.074,gilt)
       B(0,1.186,-.289,w-.126,.252,.284,k==='pen'?creamVein:bronze)
       for(let j=0;j<9;j++){
          let x=(j-4)*w*.091
          band(x,1.419,-.271,.047,.227,j%2?glass:ice)
       }
       return
    }
    B(0,.481,0,w-.078,.913,depth-.094,walnut)
    B(0,.142,0,w,.092,depth,bronze)
    B(0,.967,0,w+.073,.133,depth+.036,marble)
    for(let i=0,n=ceil(w/.111);i<n;i++)B(w*((i+.5)/n-.5),.548,depth*.471,.046,.736,.039,oak)
    for(let i of w>3.9?[-1,1]:[0]){
       const x=i*w*.322
       B(x,1.218,-.176,.359,.278,.039,coal,0,-.168)
       B(x,1.062,-.218,.193,.046,.131,bronze)
       B(x+.236,1.059,.081,.113,.049,.191,ebony)
    }
    G(-w*.395,1.039,.023,0,()=>blooms(c,.48,n%2))
 })
}
function upholstery(c,col,w=.721){
 const {B,R,G,O,band}=c,r=w*.488
 band(0,.339,0,r,.306,col)
 band(0,.176,0,r*.911,.041,bronze)
 band(0,.503,0,r*.977,.089,col)
 const P=[],I=[],segments=16
 for(let j=0;j<=segments;j++){
    const t=(j/segments-.5)*3.889,yy=.764+.196*cos(t),x=sin(t),z=-cos(t)
    for(let [q,h]of [[.938,.395],[.928,yy-.054],[1.012,yy+.034],[1.139,yy-.041],[1.119,.394]])P.push(x*r*q,h,z*r*q)
    if(!j)continue
    for(let v=0;v<4;v++){
       const a=(j-1)*5+v
       I.push(a,a+1,a+6,a,a+6,a+5)
    }
 }
 for(let j of [0,segments*5])I.push(j,j+1,j+2,j,j+2,j+3,j,j+3,j+4)
 const g=new c.T.BufferGeometry()
 g.setAttribute('position',new c.T.Float32BufferAttribute(P,3))
 g.setIndex(I);g.computeVertexNormals();c.add(g,col,c.mat.identity())
 for(let s of S)for(let t of S)R(s*r*.596,.251,t*r*.61,s*r*.693,0,t*r*.655,.027,walnut,6)
}
function chiavari(c,small=false){
 const {B,R,band}=c
 const q=small?.227:.244
 B(0,.498,0,2*q,.121,2*q,wool)
 for(let s of S){
    R(s*q,.019,q,s*q*.911,.474,q*.886,.021,bronze,6)
    R(s*q,.019,-q,s*q,1.034,-q-.041,.022,gilt,6)
    B(s*q,.231,0,.037,.035,q*2,gilt)
 }
 for(let y of [.612,.921,1.007])B(0,y,-q-.033,q*2,.031,.032,gilt)
 for(let i=-1;i<=1;i++)B(i*.113,.781,-q-.033,.029,.319,.028,bronze,0,-.037)
 B(0,.219,q,2*q,.034,.034,gilt)
}
function chandelier(c,h,classic,grand=false){
 const {B,R,O,G,band,jewel}=c
 const metal=classic?bronze:gilt,arms=grand?12:8
 const drop=min(grand?1.956:classic?1.374:1.1,h-(grand?3.046:2.494))
 const radius=grand?.863:classic?.681:.502,y=h-drop
 band(0,h-.122,0,radius*.424,.223,metal,16)
 band(0,avg(h,y),0,.039,drop,metal,8)
 for(let i=0;i<4;i++){
    const u=y+i*.187,r=radius*(.34-.056*i)
    band(0,u,0,r,.031,gilt,15)
    O(0,u+.072,0,r*.78,.103,r*.78,i%2?ice:luminous)
 }
 for(let j=0;j<arms;j++){
    G(0,y,0,tau*j/arms,()=>{
       const x=radius
       R(.063,.067,0,x*.546,-.089,0,.018,metal,5)
       R(x*.546,-.089,0,x*.94,.103,0,.021,metal,5)
       R(x*.94,.103,0,x*.944,.305,0,.017,metal,5)
       band(x*.944,.281,0,.077,.038,metal,7)
       band(x*.944,.376,0,.028,.164,luminous,6)
       jewel(x*.944,.504,0,.033,.082,.033,light)
       for(let i=0;i<5;i++){
          const t=i*.2,Y=.234+.368*(1-t)-.171*sin(t*PI)
          jewel((.227+.623*t)*x,Y,.012,.034,.052,.034,i%3?luminous:ice)
       }
       for(let i=0;i<3;i++){
          const v=.429+.181*i
          jewel(x*v,.047-.146*sin(v*PI),0,.046,.159,.042,i%2?ice:cool)
       }
    })
 }
 if(grand){
    const r=radius*.556
    band(0,y-.051,0,r,.079,gilt,28)
    for(let j=0;j<28;j++){
       const t=tau*j/28,u=r*cos(t),v=r*sin(t)
       jewel(u,y-.204,v,.057,.167,.057,j%3?luminous:ice)
       jewel(u*.73,y-.391,v*.73,.064,.157,.064,j%2?luminous:ice)
    }
    O(0,y-.467,0,.259,.092,.259,gilt)
    jewel(0,y-.625,0,.119,.179,.119,cool)
 }
}
function blooms(c,q=1,kind=0){
 const {B,R,G,O,band,jewel}=c,white=kind===0
 band(0,.159*q,0,.137*q,.301*q,glass,12)
 band(0,.027*q,0,.152*q,.033*q,gilt)
 for(let i=0,n=kind===2?12:7;i<n;i++){
    let t=i*2.399,r=.327*sqrt((i+.5)/n),x=r*cos(t)*q,z=r*sin(t)*q,y=(.914-.876*r)*q
    R(.013,.163*q,.023,x,y,z,.013*q,0x475e31,5)
    jewel(.927*x,y-.077*q,.933*z,.107*q,.133*q,.124*q,park)
    const color=white?[0xf2e3d3,0xf6f2dc,0xeaddc7][i%3]:kind===1?[0xbc857e,0x6c3551,0xac6a91][i%3]:[0x77619b,0x8457a1,0x976eaf][i%3]
    O(x,y,z,.108*q,.125*q,.116*q,color)
    for(let j=0;j<4;j++){
       const a=j*H+t
       jewel(x+.096*cos(a)*q,y+.039*q,z+.091*sin(a)*q,.078*q,.064*q,.07*q,color)
    }
    jewel(x,y+.118*q,z,.048*q,.048*q,.037*q,0xd5b16c)
 }
}
function tree(c,q=1){
 const {B,R,O,band,jewel}=c
 band(0,.331*q,0,.274*q,.63*q,ebony,13)
 band(0,.636*q,0,.311*q,.087*q,bronze)
 band(0,.874*q,0,.045*q,.651*q,walnut)
 for(let j=0;j<58;j++){
    const t=j*2.4,r=.426*q*sqrt((j+.5)/58),h=q*(1.164+.641*sin(j*7.713))
    const x=r*cos(t),z=r*sin(t)
    jewel(x,h+q*.21,z,.167*q,.314*q,.151*q,j%3?0x4e672a:0x697d39)
    if(j%4===0)R(0,.664*q,0,x,h+.109,z,.014*q,0x565236,5)
 }
}
function sofa(c,w,d,col,cushion){
 const {B,O,R,band}=c
 for(let s of S){
    for(let j of S)B(s*(w*.5-.147),.126,j*(d*.5-.124),.076,.235,.071,walnut)
    B(s*(w*.5-.086),.493,.021,.181,.424,d-.016,col)
    B(s*(w*.5-.292),.639,-.084,.326,.342,.239,cushion,.11*s,-.246,s*.169)
 }
 const n=ceil(w/.954)
 B(0,.29,0,w-.033,.191,d-.012,col)
 B(0,.664,-d*.421,w-.023,.713,.171,col,0,-.081)
 B(0,.197,0,w-.087,.047,d-.055,bronze)
 for(let j=0;j<n;j++)B((j+.5)*w/n-w*.5,.426,.059,w/n-.017,.144,d-.172,col)
}
function settings(c,x,z,rot=0){
 const {B,R,G,band,jewel}=c
 G(x,0,z,rot,()=>{
   band(0,.826,0,.132,.022,gilt,10)
   band(0,.845,0,.126,.021,white,11)
   B(-.172,.831,0,.021,.016,.202,silver)
   B(.197,.831,0,.017,.013,.199,silver)
   B(.02,.864,0,.104,.022,.194,wool,0,0,.031)
   band(.131,.916,-.131,.009,.174,silver,5)
   jewel(.131,1.026,-.131,.058,.069,.057,glass,false)
 })
}
function dining(c,type){
 const {B,G,band}=c
 if(type==='board'){
    B(0,.438,0,2.541,.727,1.113,ebony)
    B(0,.796,0,2.879,.052,1.268,[0x4c3327,12])
    for(let s of S)for(let j=-1;j<=1;j++)settings(c,j*.939,s*.421,s<0?PI:0)
 }else{
    let r=type==='meal'?.652:.813,n=type==='meal'?2:7
    if(type==='meal'){
       B(0,.437,0,1.218,.683,1.241,wool)
       B(0,.787,0,1.35,.06,1.343,ivory)
       B(0,.211,0,1.244,.043,1.266,cream)
    }else{
       band(0,.448,0,r-.047,.693,wool,20)
       band(0,.788,0,r,.063,ivory,22)
       band(0,.213,0,r-.03,.043,cream,20)
    }
    for(let j=0;j<n;j++){
       let t=tau*j/n
       settings(c,(r-.202)*sin(t),(r-.202)*cos(t),t)
    }
 }
 G(0,.825,0,0,()=>blooms(c,.442,1))
}
function cabinet(c,w,z,y=0,pen=false){
 const {B,R,O,G,band,jewel}=c
 B(0,y+1.667,z,w,3.217,.271,pen?creamVein:ebony)
 for(let h of [1.128,1.557,2.002,2.448]){
    B(0,y+h,z+.176,w-.113,.079,.392,gilt)
    B(0,y+h-.044,z+.312,w-.197,.018,.084,light)
    let n=round(w/.232)
    for(let j=0;j<n;j++){
       const x=w*.953*((j+.5)/n-.5),a=.142+.091*abs(sin(2.37*j+h*3.31)),t=y+h+.047
       const col=[0x5d3623,0x2e3c22,0x925536,0x678072,0x613328,0x432f2b][(j+round(h*3))%6]
       band(x,t+a*.5,z+.224,.056,a,col,6)
       band(x,t+.638*a,z+.224,.06,.077,ivory,6)
       B(x,t+a+.043,z+.223,.039,.099,.041,col)
       B(x,t+a+.098,z+.224,.056,.018,.047,gilt)
    }
 }
 for(let s of S)B(s*(w*.5-.047),y+1.803,z+.116,.054,2.841,.561,bronze)
}
function prepareView(group,view,site){
 if(site.current!==0)return
 const [x,z]=site.toLocal(view.x,view.z),y=view.y-site.Y-eye
 const inside=inFoot(x,z,.571)&&y<88.4,close=inside||x> -74.83&&x<18.38&&z> -62.84&&z<13.57
 const f=level(y),landing=x>M-9.359&&x<M+9.131&&z< -23.095
 let mask=0,detail=0
 if(close){
    if(inside){
       mask=1<<f
       if(f<2&&landing)mask|=3
       detail=mask
    }else{
       // Cross-street glass retains all reveal linings and floor slabs.
       // Deep banquet tables and the pool furniture are ceiling-occluded.
       if(y<13.09)mask|=1
       if(y<22.41&&y> -5.97)mask|=2
       if(y<35.31&&y> -7.93)mask|=4
       if(y>43)mask|=24
       detail=mask
       if(y<5.181)detail&=3
    }
 }
 const portico=y<53.412&&x> -77.673&&x<24.635&&z> -87.038&&z<12.929&&(!inside||f<2)
 const entrance=inside?landing:portico&&x< -5.021&&z< -25.797
 const wempe=inside?f===0&&x> -26.825:x> -18.684&&y<8.551
 const table=inside?f===1&&x> -27.515:x> -23.713&&y>3.175
 const lounge=inside?f===1&&x< -35.161:x< -24.775&&y>1.946
 const flags=mask+32*detail+1024*portico+2048*entrance+4096*wempe+8192*table+16384*lounge
 if(group.phVisible===flags)return
 group.phVisible=flags
 for(let child of group.children){
    const tags=child.material?.userData
    if(tags?.phSpot){child.visible=portico;continue}
    const code=tags?.phDeck
    if(!code)continue
    let show=!!((code[1]===0?mask:detail)&(1<<code[0]))
    if(show&&code[1]===3)show=entrance
    if(show&&!inside&&code[1]===1&&code[0]===0&&!entrance&&!wempe)show=false
    if(show&&child.isInstancedMesh){
       if(!code[0])show=wempe||child.name.endsWith('watch')&&!inside
       if(code[0]===1)show=child.name.endsWith('supper')||child.name.endsWith('meal')?table:lounge
    }
    child.visible=show
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.fifthPeninsula||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(b.x,0,b.z,b.ry,()=>{
   if(d.near)k.phases(function prints(){assets(k,d.a)},function roomsPalette(){palette(d)})
   for(let east of [false,true]){
      for(let i=0;i<(east?5:6);i++)k.phases(function ashlarBay(){bay(d,east,i)})
      for(let j=0;j<(east?5:7);j++)k.phases(function front(){shaftFace(d,east,j)})
      k.phases(function entablatures(){bands(d,east)})
   }
   k.phases(function portico(){portal(d)})
   if(!d.far)k.phases(function sculpture(){carving(d)})
   k.phases(function courts(){rear(d)},function skyline(){crown(d)})
   if(!d.near)return
   for(let f=0;f<L.length;f++){
      k.phases(function floors(){floorsAt(d,f)},function partitionsAt(){partitions(d,f)},function lift(){liftDoors(d,f)})
      if(!f)k.phases(function grandStair(){stair(d)},function halo(){lobbyDetail(d)},function watches(){jewelry(d)})
      if(f===1)k.phases(function palmCourt(){salon(d)},function diningRoom(){clement(d)})
      if(f===2)k.phases(function gramercy(){suites(d)})
      if(f===3)k.phases(function swimming(){natatorium(d)})
      if(f===4)k.phases(function roofBar(){terraces(d)})
      fillRoom(d,f)
   }
 })
}
const bins=['1034801']
;(window.Landmarks||={}).fifthPeninsula={
 bins,ignoreBins:bins,north:29,lon:-73.975160928,lat:40.76136437,w:111,depth:66,h:93.311,
 label:'The Peninsula',nearRange:42,midRange:326,phased:true,phaseMid:true,phaseFar:true,
 build,block,walk,lifts,prepareView,diners
}
})()
