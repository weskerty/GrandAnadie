// Eataly Flatiron and the former Toy Center at 200 Fifth Avenue.
// Interpreted early market plan. Public photographs, plans and limits in
// research/eataly.md. The stone envelope belongs to the Madison Square
// model. The grocery hall has an independent, much shorter detail radius.
;(()=>{
'use strict'
const {cos,sin,abs,max,min,PI,sqrt,floor,hypot,ceil,atan2}=Math,tau=PI*2
const pair=[-1,1]
const cache=new WeakMap()
const cream=0xe9dfc9,bone=0xfff5dc,limestone=0xd8ccba,tan=0xbc9a76,tile=0xf5ead8,
      bronze=0x7e5534,gold=0xc69a56,bright=0xe3c287,brown=0x62412e,oak=0xad7747,walnut=0x73432d,
      steel=0xc5c1b7,zinc=0x908a82,ash=0x726e65,white=0xfffbeb,iron=0x333435,ink=0x191a1d,
      rust=0xa54328,red=0xb03926,olive=0x63704b,pine=0x2e493b,sky=0x445978,creamLight=0xffdea6
const normal=0,stone=1,wood=2,metal=3,ceramic=4,light=5,flooring=6,fabric=7,ceiling=8,stripe=9,timber=10,screen=11
const reach=.173,deck=.062
// Orthogonal station frame in metres with the origin immediately beyond
// the back corner of the envelope. +X toward Fifth, +Z toward 23rd.
const X=132,Z=122
const shell=[[16.1,60.8],[88.9,60.6],[88.85,19.4],[81.6,.1],[4.5,.2],[4.5,.7],[.4,.7],[.5,30.5],[6.1,30.4],[6,28.4],[16.1,28.4]]
const counts=[11,6,3,12]
function bay(side,i){
   const [x,z]=shell[side],[u,v]=shell[side+1],n=counts[side]
   const a=atan2(z-v,u-x),w=hypot(u-x,v-z)/n,c=cos(a),s=sin(a)
   const cx=x+(u-x)*(i+.5)/n,cz=z+(v-z)*(i+.5)/n
   return {x:cx,z:cz,a,c,s,w,pt:(q,d=0)=>[cx+q*c+d*s,cz-q*s+d*c]}
}
const doors=[
  {...bay(0,4),id:'market',r:1.316},
  {...bay(1,5),id:'gelato',r:1.01},
  {...bay(2,0),id:'caffe',r:1.01},
  {...bay(0,2),id:'checkout',r:1.015},
  {...bay(0,3),id:'vino',r:1.015}
]
const frontage=(side,i)=>side===0?({2:'checkout',3:'vino',4:'market'})[i]:
     side===1?({4:'office',5:'gelato'})[i]:side===2&&i===0?'caffe':null
const [south,gelato,caffe,checkout,vino]=doors
const aprons=counts.map((count,i)=>({...bay(i,(count-1)/2),count}))
// The sidewalk survey ends .8 to 1.33 m in front of the building on
// 23rd and Fifth. Miter the joint at each turn to meet both city slabs.
const flagEdge=d=>shell.slice(0,4).map(([x,z],i)=>{
   const a=aprons[max(0,i-1)],b=aprons[min(2,i)]
   const scale=d/(1+a.s*b.s+a.c*b.c)
   return [x+(a.s+b.s)*scale,z+(a.c+b.c)*scale]
})
const outerEdge=flagEdge(1.526),innerEdge=flagEdge(-.084)
const cornerBand=outerEdge.concat(innerEdge.slice().reverse())
const boxes=[[checkout,-2.368,.998,0],[vino,2.375,.977,0],
    [south,2.312,1.019,1],[gelato,-2.21,1.083,1],[caffe,2.193,1.034,1]]
    .map(([o,u,v,kind])=>[...o.pt(u,v),o.a,kind])
// At the eastern market doors the sidewalk broadens from 7.6 to
// almost 10 metres. Leave both thresholds and the two pedestrian lanes
// uninterrupted. Store furniture centres in Madison's street coordinates.
// The small guest list below uses the independent Eataly landmark frame.
const terrace=[
 [-41.683,-101.61,.5*PI,1],[-42.443,-104.095,.5*PI+.239,0],
 [-34.39,-106.346,-.5*PI,1],[-34.403,-103.049,-.5*PI+.035,0],
 [-34.337,-99.928,-.5*PI-.029,0]
].map(([x,z,a,occupied],table)=>{
   const chairs=pair.map((s,i)=>{
      const yaw=a+s*(occupied?1.35:1.419+(i?.124:0))
      const dist=occupied?.84:i?.684:.742
      return {x:x-dist*sin(yaw),z:z-dist*cos(yaw),yaw}
   })
   return {x,z,chairs,table,occupied}
})
const terraceGuests=terrace.flatMap(({table,chairs,occupied})=>occupied?
   chairs.map(({x,z,yaw},side)=>({x:x+X-45,z:z+Z-30,y:0,yaw,seat:.461,table,side,paired:true})):[])
const post=[-34.501,-110.637]
const menuBoards=[[-41.999,-95.275,1.197,1],[-44.974,-110.431,2.421,0]]
function terraceBlock(x,z){
   if(x< -45.6||x> -33.55||z< -111.3||z> -94.8)return false
   for(let [u,v] of menuBoards)if((x-u)**2+(z-v)**2<.427**2)return true
   if(abs(x-post[0])<.456&&abs(z-post[1])<.469)return true
   for(const t of terrace){
      if(abs(x-t.x)>1.02||abs(z-t.z)>1.271)continue
      if((x-t.x)**2+(z-t.z)**2<.483*.483)return true
      for(const c of t.chairs)if((x-c.x)**2+(z-c.z)**2<.327*.327)return true
   }
   return false
}
const eastStart=caffe.pt(caffe.w*.5),eastEnd=gelato.pt(-gelato.w*.5)
const southStart=south.pt(south.w*1.5),southEnd=checkout.pt(-checkout.w*.5)
const plan=[[1.351,1.64],[40.4,1.64],[40.4,7.907],[47.63,7.907],[47.63,13.868],
   [76.027,13.868],[76.027,13.234],[84.24,13.234],eastStart,shell[2],eastEnd,
   [77.041,26.259],[77.041,24.592],[73.612,24.592],[73.612,22.907],[63.074,22.907],
   [63.074,24.193],[54.014,24.193],[54.014,46.493],[southStart[0],46.493],southStart,
   southEnd,[southEnd[0],46.507],[20.063,46.507],[20.063,30.222],[17.481,30.222],[17.481,27.631],[5.423,27.631],[1.351,23.604]]
const stations=[],index=new Map()
const key=(x,z)=>floor(x/4)*32+floor(z/4)
function solid(x,z,w,d,a=0){
   const r=hypot(w,d)/2+.38
   const box=[x,z,w/2+reach,d/2+reach,cos(a),sin(a)]
   for(let i=floor((x-r)/4);i<=floor((x+r)/4);i++)for(let j=floor((z-r)/4);j<=floor((z+r)/4);j++){
      const code=i*32+j
      if(!index.has(code))index.set(code,[])
      index.get(code).push(box)
   }
}
function item(name,x,z,w,d,a=0,style=0,label='',free=false){
   stations.push({name,x,z,w,d,a,style,label})
   if(!free)solid(x,z,w,d,a)
}
function opening(x,z){
   for(const o of doors){
      const dx=x-o.x,dz=z-o.z
      if(abs(dx)>3.727||abs(dz)>3.727)continue
      const u=dx*o.c-dz*o.s
      if(abs(u)>o.r-.171)continue
      const v=dx*o.s+dz*o.c
      if(v> -1.173&&v<.773)return v
   }
   return null
}
function block(u,v){
   const x=u+45,z=v+30
   if(z>60||x>86)for(const [a,b] of boxes)if(abs(a-x)<.553&&abs(b-z)<.563)return true
   if(x<.153||x>89.232||z<-.175||z>61.07)return false
   if(opening(x,z)!==null)return false
   if(!CityGeo.contains(plan,x,z))return CityGeo.contains(shell,x,z)
   const list=index.get(key(x,z))
   if(list)for(const [a,b,w,d,c,s] of list){
      const i=x-a,j=z-b
      if(abs(i*c-j*s)<w&&abs(i*s+j*c)<d)return true
   }
   return false
}
function walk(u,v){
   const x=u+45,z=v+30
   if(x<1||x>91.114||z< -2||z>62.939)return null
   const d=opening(x,z)
   if(d!==null)return deck*min(1,max(0,1-d/.776))
   // The ground raster still sees the former building polygon for
   // 1.3 m in front of the piers. The visible pavement there is at 0.
   // Keep the whole approach flush across the entrance and both jambs.
   for(const o of aprons){
      const a=x-o.x,b=z-o.z,p=a*o.s+b*o.c
      if(p>=0&&p<1.844&&abs(a*o.c-b*o.s)<o.w*o.count*.5+.244)return 0
   }
   if(x>88.7&&z>60&&CityGeo.contains(cornerBand,x,z))return 0
   return CityGeo.contains(plan,x,z)?deck:null
}
for(let i=0;i<plan.length;i++){
   const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length]
   const a=atan2(z-Z,X-x),length=hypot(x-X,z-Z)
   solid((x+X)/2,(z+Z)/2,length+.071,i===8||i===9||i===20?.972:.132,a)
}
// The three aisles in the 23rd Street neck open into a common room.
const main=south.x
item('guide',main+2.606,54.789,3.821,1.107,-PI/2,0,'INFORMAZIONI')
item('cart',main-1.964,52.664,1.186,1.893)
item('classroom',50.885,53.247,6.717,2.706,-PI/2,0,'LA SCUOLA')
item('classSign',50.8,58.93,2.801,1.61,0,0,'LA SCUOLA')
for(let i=0;i<4;i++)item('till',checkout.x+1.698,57.812-i*2.323,2.901,1.034,0,i+1)
for(let z of [48.178,53.061,57.85])for(let t of pair)
 item('wine',vino.x+t*2.132,z,4.349,.853,-t*PI/2,t>0?1:2)
// Produce, tableware and cookbooks flank the two approaches to La Piazza.
for(let i=0;i<3;i++)item('produce',50.922,44.78-2.531*i,2.322,2.234,-PI/2,i)
item('produce',44.02,41.461,2.446,1.532,PI/2,3)
item('fixture',52.939,32.387,5.947,1.334,-PI/2,4,'FORMAGGI')
item('fixture',20.912,34.81,7.579,1.243,PI/2,6,'LIBRI')
item('fixture',20.912,42.509,6.292,1.201,PI/2,7,'BIRRA')
item('fixture',25.448,34.381,5.437,1.117,PI/2,6,'LIBRI')
item('fixture',28.563,43.881,8.394,1.314,0,5,'CASA')
item('fixture',36.479,44.159,4.311,1.043,0,5,'CASA')
for(let t of [-1,1])item('counter',43.911+t*5.898,34.054,4.63,1.613,t*PI*.714,t>0?2:1,t>0?'LA MOZZARELLA':'I SALUMI')
item('counter',37.664,23.79,4.951,1.607,-.721,3,'IL CRUDO')
item('counter',50.768,23.777,4.947,1.821,.702,4,'I FORMAGGI')
item('island',44.378,28.607,4.795,2.416,PI/2,0,'LA PIAZZA')
item('counter',36.389,39.118,6.055,1.365,0,9,'LE VERDURE')
// The long sweet hall, with the gelato cases in the bay next to the
// office entrance and a coffee bar behind the diagonally glazed front.
item('counter',78.746,23.732,5.095,1.34,PI,5,'IL GELATO')
item('coffee',81.391,14.746,6.239,1.734,0,1,'IL CAFFÈ')
item('counter',71.445,21.871,4.725,1.205,PI,6,'IL CIOCCOLATO')
item('counter',65.643,21.921,5.826,1.342,PI,7,'I PANINI')
item('counter',66.419,15.764,6.756,1.529,0,8,'LA PASTICCERIA')
item('fixture',74.133,14.571,5.891,1.309,0,2,'DOLCI')
item('fixture',58.893,14.532,7.612,1.137,0,2,'BISCOTTI')
item('fixture',51.179,14.534,5.469,1.264,0,4,'IL LATTE')
item('fixture',57.014,21.621,5.355,1.113,PI,3,'ECCELLENZE')
for(let x of [54.537,58.172])item('fixture',x,18.452,2.229,1.157,0,2,'')
// North market, bakery and dining hall.
item('counter',21.601,28.758,7.18,1.177,PI,10,'LA PASTA FRESCA')
item('bakery',14.91,24.971,10.83,2.549,PI,1,'LA PANETTERIA')
item('counter',21.133,15.531,6.772,2.822,PI/2,11,'LA MACELLERIA')
item('counter',29.1,13.539,10.047,2.362,PI/2,12,'IL PESCE')
item('coffee',38.27,12.91,8.135,1.803,-PI/2,2,'MANZO')
item('fixture',44.953,8.667,4.689,1.436,0,3,'OLIO')
item('fixture',18.712,2.54,10.989,1.534,0,3,'OLIO E ACETO')
for(let x of [9.273,13.667,18.008,22.417])item('fixture',x,7.603,5.924,1.365,-PI/2,0,'LA PASTA')
for(let x of [25.363,28.088,31.132])item('fixture',x,3.143,2.2,1.295,0,1,'')
item('pizza',3.243,13.762,13.64,2.721,PI/2,1,'LA PIZZA & LA PASTA')
item('fixture',4.695,2.693,5.114,1.166,0,1,'IL MERCATO')
item('counter',6.441,24.771,4.246,1.51,PI-.828,13,'LA PIZZA')
item('counter',31.306,22.419,5.533,1.599,PI/2,14,'IL PESCE')
for(const [x,z,n,m] of [[9.243,14.788,4,2],[30.101,29.181,2,4],[34.219,4.378,1,4]]){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const u=x+i*2.552,v=z+j*2.881
     item('table',u,v,1.214,1.936,0,i+j)
   }
}
for(let [x,z] of [[37.226,28.629],[49.235,28.558],[80.489,18.044],[61.156,17.461],[34.66,19.875]])item('high',x,z,1.307,1.308)
const columns=[[18.213,21.497],[26.654,21.497],[35.631,21.497],[44.455,21.497],[53.411,21.497],[62.019,21.497],[74.981,21.497],
  [27.322,12.055],[35.631,12.055],[44.455,12.055],[36.075,36.531],[44.455,36.531],[52.981,36.531],[36.075,45.979],[44.455,45.979],
  [10.655,12.055],[18.213,12.055],[26.633,27.781],[26.633,36.531],[36.322,53.617]]
for(let [x,z] of columns)item('post',x,z,.765,.765)
// Visual materials are generated when a section streams into view. Paint
// work is sliced into phases and a cancelled build cannot publish a half
// drawn map. Both the market and its shell may be under construction.
const bank=k=>{if(!cache.has(k))cache.set(k,{});return cache.get(k)}
function stages(k,...work){if(k.phases)k.phases(...work);else for(const f of work)f()}
function sheet(k,width,height,paint){
   const map=k.tex(width,height,(ctx,w,h)=>stages(k,function printArt(){paint(ctx,w,h)}),true)
   map.anisotropy=k.eco?2:4
   return map
}
function artist(g){
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const disk=(x,y,r,c,h=r,a=0)=>{g.beginPath();g.ellipse(x,y,r,h,a,0,tau);g.fillStyle=c;g.fill()}
   function line(x,y,X,Y,w,c){
     g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()
   }
   function type(t,x,y,w,h,color='#fdf1d9',font='Georgia',weight=400){
     g.fillStyle=color;g.textBaseline='middle';g.textAlign='center'
     g.font=weight+' '+h+'px '+font;g.fillText(t,x,y,w)
   }
   function clip(x,y,w,h,fn){
     g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);fn();g.restore()
   }
   function frame(x,y,w,h,t,c){g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
   return {rect,disk,line,type,clip,frame}
}
const names=['E A T A L Y','E A T A L Y   V I N O','E A T A L Y   C A F F È','E A T A L Y   G E L A T O',
 'F I N E   I T A L I A N   F O O D','F I N E   I T A L I A N   W I N E','C U C I N A   &   M E R C A T O',
 '2 0 0','JOHNSTON & MURPHY','L E G O','L A   S C U O L A','marimekko']
// Four original fabric repeats and a small family of printed boxes.
// These share the stitched canopy page, with no extra texture binding.
function printWindows(g){
   const {rect,disk,line,frame,type,clip}=artist(g)
   const cream='#fff3d9',cobalt='#2451a9',punch='#df322e',sun='#fbb622',pine='#174c47'
   for(let i=0;i<4;i++)clip(i*128,256,128,256,()=>{
      rect(0,0,128,256,[cream,punch,cobalt,'#f9ce62'][i])
      if(i===0){
         // Twisting stems and two red-orange leaves.
         for(let j=-1;j<4;j++){
            const y=j*76
            for(let n=0;n<2;n++){
               const x=n*92+8-(j%2)*37
               line(x,y+9,x+42,y+82,4.8,pine)
               disk(x+40,y+27,26,punch,16,-.589)
               disk(x+11,y+54,29,'#e8862b',14,.434)
               disk(x+5,y+17,12,pine,7,.249)
            }
         }
      }else if(i===1){
         for(let j=-1;j<5;j++)for(let k=-1;k<4;k++){
            const x=k*57+(j%2)*28,y=60*j+13
            for(let [d,c] of [[27,cream],[20,'#f27425'],[14,punch],[7,pine]])disk(x,y,d,c,d*.741,.452)
         }
      }else if(i===2){
         for(let j=-1;j<6;j++)for(let k=-1;k<5;k++){
            let x=k*49+(j%2)*25,y=51*j
            for(let [d,t,c] of [[24,0,cream],[17,-5,'#2e679f'],[9,0,sun]])
               disk(x,y+t,d,c,d*.667,-.345)
         }
      }else{
         for(let x=0;x<136;x+=17)rect(x+3,0,5,256,'#1c4637')
         for(let y=0;y<256;y+=32)rect(0,y,128,8,cream)
         for(let x=0;x<136;x+=34)for(let y=0;y<256;y+=32)disk(x+14,y+20,6,punch)
      }
      for(let x=0;x<128;x+=5)rect(x,0,.7,256,'#27133736')
      for(let y=0;y<256;y+=3)rect(0,y,128,.5,'#fffce449')
   })
   for(let j=0;j<4;j++)clip(j*128,512,128,128,()=>{
      const panel=[cobalt,'#a52226',pine,'#4b2d7e'][j]
      rect(0,0,128,128,panel)
      disk(64,53,40,[sun,'#7eb3c9','#eab837','#e67629'][j])
      if(j===0){
         rect(57,31,16,54,cream);rect(59,24,11,16,cream);line(64,13,64,34,2,panel)
         rect(36,55,17,30,panel);rect(75,45,14,40,panel)
         for(let i=0;i<6;i++)rect(61,36+i*8,9,4,panel)
      }else if(j===1){
         disk(64,54,33,panel)
         disk(64,54,30,cream)
         for(let i=0;i<8;i++){
            const x=64+33*cos(PI*i/4),y=54+33*sin(PI*i/4)
            line(64,54,x,y,2,panel);rect(x-5,y,10,9,sun)
         }
         for(let q of pair)line(64,50,64+q*17,95,5,panel)
      }else if(j===2){
         rect(58,22,12,40,punch);rect(48,36,31,24,cream)
         for(let i=0;i<3;i++)rect(51+9*i,40,6,8,panel)
         rect(32,57,63,9,punch);rect(37,66,52,9,panel)
         for(let i=0;i<4;i++)disk(34+i*21,77,12,cream,4)
      }else{
         disk(56,60,35,cream,10,-.477)
         for(let s of pair)line(53,46,64+s*34,52+s*19,7,cream)
         line(83,47,80,24,5,cream)
      }
      type(['TOWERS','MIDWAY','TUGBOAT','AIR MAIL'][j],64,109,102,16,cream,'Arial',800)
      frame(4,4,120,120,1.75,cream)
   })
   for(let j=0;j<4;j++)clip(j*128,640,128,128,()=>{
      const base=['#722925','#214e3d','#175077','#763817'][j]
      rect(0,0,128,128,base)
      frame(5,6,118,116,2.1,cream)
      type(['ROMA','CAFFÈ','GELATO','CACAO'][j],64,31,101,25,cream,'Georgia',700)
      disk(64,71,27,cream)
      for(let s of pair){
         disk(64+s*7,72,13,base,7,-1.07)
         line(58+s*7,82,70+s*7,62,1.55,cream)
      }
      type(['ESPRESSO','ARABICA','TORINO','FONDENTE'][j],64,110,101,14,cream,'Arial',600)
   })
}
// The final band shares the canopy and window print material. Small
// graphics remain original drawings, including the mail collection plate.
function streetLabels(g){
   const {rect,line,disk,frame,type,clip}=artist(g)
   const navy='#124279',cream='#f5ebd4',ink='#252320',ruby='#a52d23'
   clip(0,768,168,220,()=>{
      rect(0,0,168,220,'#efebdc')
      frame(4,4,160,212,4,navy)
      rect(12,12,144,47,navy)
      type('COLLECTION',84,28,137,19,cream,'Arial',700)
      type('TIMES',84,47,131,18,cream,'Arial',700)
      for(let i=0;i<3;i++){
         const y=77+33*i
         type(['MONDAY – FRIDAY','SATURDAY','SUNDAY'][i],84,y,130,12,ink,'Arial',600)
         rect(19,y+11,79,3,navy);rect(114,y+11,36,3,navy)
         rect(17,y+19,134,1,ink)
      }
      rect(16,171,136,3,ruby)
      type('NEW YORK',84,188,126,15,navy,'Arial',600)
      type('10010',84,204,130,13,ink,'Arial')
   })
   clip(168,768,344,112,()=>{
      rect(0,0,344,112,navy);frame(3,3,338,106,3,cream)
      type('U. S.   M A I L',169,44,308,49,'#fff','Arial',700)
      rect(21,73,302,6,'#b73629');rect(21,84,302,6,cream)
   })
   clip(168,880,176,144,()=>{
      rect(0,0,176,144,'#e6dac4');frame(5,5,166,134,2,'#986d3f')
      type('EATALY',88,32,148,23,ink,'Georgia',700)
      type('C A F F È',88,58,148,14,ruby,'Arial',700)
      rect(18,69,139,1,ink)
      for(let j=0;j<5;j++){
         rect(18,80+j*10,j%2?93:70,2,ink)
         rect(129,80+j*10,26,2,ruby)
      }
   })
   clip(344,880,168,144,()=>{
      rect(0,0,168,144,'#251d1b')
      frame(3,4,162,136,4,'#b49154')
      type('OPEN',84,32,147,28,cream,'Georgia',500)
      line(12,53,156,53,2,'#967853')
      type('MON – SAT',84,72,127,14,cream,'Arial',500)
      rect(39,81,88,3,'#ad9567')
      type('SUNDAY',84,103,127,14,cream,'Arial',500)
      rect(43,114,80,3,'#ad9567')
   })
   rect(0,988,168,36,'#1b2c30')
   type('LETTERS    ONLY',84,1007,149,18,cream,'Arial',700)
}
function outside(k){
 const b=bank(k)
 if(b.outside)return b.outside
 const {T}=k
 const map=sheet(k,1024,512,(g,w,h)=>{
   const {rect,disk,line,frame,type}=artist(g)
   for(let i=0;i<names.length;i++){
     const x=239,y=21+i*42
     if(i===9||i===11)type(names[i],x,y,452,i===9?35:37,'#fff7ee',i===9?'Arial':'Georgia',700)
     else type(names[i],x,y,454,i===0?37:i===7?39:30,i===7?'#604527':i<4?'#fff7e6':'#efd59e')
   }
   // Custom citrus, olive and wheat motifs in the 23rd Street fanlight.
   const paper='#f4eee2',umber='#793922',lime='#77873e'
   rect(480,0,340,512,paper);frame(491,10,317,492,2,'#c79767')
   for(let i=0;i<1000;i++){
     const q=i*.487
     disk(652+166*sin(q),246+237*cos(i*.403),1.1,'#752b100d')
   }
   type('I T A L Y',650,78,298,72,umber)
   type('I S',650,168,112,41,umber)
   type('E A T A L Y',650,253,306,61,umber)
   type('F O O D   •   C U L T U R E',650,466,287,24,umber)
   for(let i of pair){
     const x=650+103*i
     line(x-15,420,x+18,319,4,lime)
     for(let j=0;j<5;j++){
        let u=x+12-j*6,y=334+j*16
        for(let s of pair)disk(u+11*s,y-11,17,i>0?'#e5a039':lime,5,s*.83)
     }
   }
   disk(650,373,43,'#d17434');disk(650,373,38,'#fff3cb');disk(650,373,34,'#e6a339')
   for(let j=0;j<9;j++)line(650,373,650+35*cos(j*tau/9),373+35*sin(j*tau/9),2,'#ffefbd')
   for(let j=0;j<2;j++){
     let y=j*256
     rect(822,y,202,256,j?'#6d2924':'#234738')
     frame(832,y+11,181,232,2,'#f5d290')
     type(j?'GELATO':'CAFFÈ',923,y+49,161,37)
     type('E A T A L Y',923,y+209,153,23)
     if(j){
       for(let i=0;i<14;i++)line(894+i*4,y+113,922,y+184,5,i%2?'#d99f52':'#eac87b')
       for(let i of [-1,0,1])disk(921+19*i,y+104+11*abs(i),22,['#98a249','#f2d599','#c27252'][i+1])
     }else{
       disk(923,y+164,57,'#dfd2af',11)
       disk(966,y+134,15,'#dbbc8c');disk(966,y+134,10,'#234738')
       disk(923,y+131,34,'#ece0bc',30)
       rect(885,y+105,76,30,'#ece0bc');disk(923,y+105,39,'#f7ebce',11)
       disk(923,y+106,33,'#5d3824',8)
       for(let j=0;j<3;j++)line(914+j*10,y+92,913+j*10,y+78+j*2,2,'#f5d290')
     }
   }
 })
 const text=new T.MeshBasicMaterial({map,alphaTest:.219});text.userData.noShadow=true
 const pennants=sheet(k,512,256,(g,w,h)=>{
   const {rect,line,disk}=artist(g)
   rect(0,0,w,h,'#fbf3dc')
   for(let row=0;row<7;row++)rect(0,2*row*128/13,512,128/13+.3,'#a21d33')
   rect(0,0,213,69,'#203051')
   for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
      disk(17+j*35+17*(i%2),5+i*7.391,2.748,'#f3e9d1',2.381)
   }
   rect(0,128,171,128,'#387148');rect(341,128,171,128,'#a83329')
   for(let i=4;i<512;i+=7)line(i,0,i,256,.65,'#84382221')
 })
 const flags=new T.MeshStandardMaterial({map:pennants,side:T.DoubleSide,roughness:.914})
 // The canopy and all the printed merchandise occupy a single page.
 // One fabric repeat covers each of the six sewn fabric panels.
 const fabric=sheet(k,512,1024,g=>{
   const {rect,disk,line,frame,type,clip}=artist(g),rng=k.rng(175200)
   clip(0,0,256,256,()=>{
      const dye=g.createLinearGradient(0,0,0,256)
      for(let [v,c] of [[0,'#153c30'],[.249,'#2f7254'],[.624,'#317758'],[.739,'#245339'],
                 [.761,'#317452'],[.87,'#307451'],[1,'#266242']])dye.addColorStop(v,c)
      rect(0,0,256,256,dye)
      for(let i=0;i<256;i+=2){
         rect(0,i,256,.54,i%4?'#f4f2c534':'#00282238')
         rect(i,0,.77,256,i%4?'#fff7d61a':'#000c172e')
      }
      for(let i=0;i<92;i++)rect(rng()*256,rng()*112,.4+rng()*4,42+144*rng(),i%2?'#f7eaca18':'#031c250c')
      rect(0,0,8,256,'#061a1a43');rect(8,0,1.5,256,'#ede2b94e')
      rect(247,0,9,256,'#1730203c')
      for(let i=0;i<256;i+=5)rect(4,i,1.55,3,'#e8e1b189')
      rect(0,242,256,4,'#e1d39d');rect(0,248,256,1,'#fff1ce')
   })
   for(let j of [0,1])clip(256+j*128,0,128,256,()=>{
      const pale='#f6e2bc',burnish='#bc7440',ink=j?'#b97042':'#233c39'
      rect(0,0,128,256,ink);frame(6,6,116,244,1.55,pale)
      type(j?'L E A T H E R':'F I F T H',64,34,98,16,pale,'Georgia',600)
      type(j?'G O O D S':'A V E N U E',64,55,98,15,pale)
      line(20,71,108,71,1.3,pale)
      disk(64,136,47,j?'#683c28':burnish)
      if(j){
         disk(64,122,13,pale,19);disk(64,124,10,'#683c28',18)
         rect(30,119,68,42,pale);rect(34,123,60,14,'#b47343');rect(60,131,8,11,'#683c28')
      }else{
         for(let s of [-1,1])for(let i=0;i<5;i++)disk(64+s*(22-i*3),117+10*i,12,pale,3.8,s*(.42+.23*i))
         type('NY',64,135,31,24,pale)
      }
      line(21,201,107,201,1.2,pale)
      type('NEW YORK',64,222,92,13,pale,'Georgia',600)
   })
   printWindows(g)
   streetLabels(g)
 })
 const cloth=new T.MeshStandardMaterial({map:fabric,emissiveMap:fabric,emissive:0x756653,
      roughness:.951,side:T.DoubleSide})
 cloth.name='200 Fifth · woven canopy'
 const glass=k.finish('glass'),pane=glass.clone()
 pane.name='Fifth Avenue Building sash'
 pane.userData.nightPanes=false
 pane.customProgramCacheKey=()=>glass.customProgramCacheKey()+'ToyCenter2'+(k.night?'n':'')
 pane.onBeforeCompile=(s,r)=>{
   s.fragmentShader='#define NYC_LOCAL_TENANCY\n'+s.fragmentShader
   glass.onBeforeCompile(s,r)
   if(!s.fragmentShader.includes('vec3 gaReflectDistrict'))return
   window.CityLocalGlass?.(k,s,true)
   k.night?.emission?.(s)
   s.vertexShader='varying vec2 toyUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n toyUV=uv;')
   s.fragmentShader='varying vec2 toyUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float lot=floor(toyUV.x*.5);
      vec2 st=toyUV-vec2(2.*lot,.0),edge=min(st,1.-st);
      vec2 tangent=vec2(N.z,-N.x);
      vec3 spec=mix(reflect(-V,N),R,.307);
      vec2 shift=vec2(dot(spec.xz,tangent),spec.y)/max(.124,dot(spec,N));
      float a=fract(lot*.293731),b=fract(lot*.85331);
      #ifdef CITY_LOCAL_GLASS
        vec3 street=mirrorVista(gaPos,N,shift,outgoingLight,outgoingLight,.675);
        #ifdef CITY_INTERIOR
          street=nxOutside(street);
        #endif
        outgoingLight=mix(outgoingLight,street,.652);
      #endif
      float shade=1.-smoothstep(.015,.165,min(edge.x,1.-st.y));
      vec2 uvBlind=st+shift*vec2(.067,.041);
      float slat=1.-smoothstep(.004,.037,fwidth(st.y));
      float drape=step(.527,b)*smoothstep(.069+.616*a,.091+.616*a,uvBlind.y)
             *(1.-smoothstep(.484,.612,max(abs(uvBlind.x-.5),abs(uvBlind.y-.5))));
      float lightShelf=1.-smoothstep(.0,.052,abs(st.y+shift.y*.717-.971));
      float width=1.-smoothstep(.23,.33,abs(st.x+shift.x*1.035-.5));
      vec3 shadeCloth=mix(vec3(.112,.126,.135),vec3(.282,.249,.182),a)
           *(.918+.117*sin(uvBlind.y*371.)*slat);
      vec3 inside=vec3(.009,.013,.014)+vec3(.289,.248,.181)*lightShelf*width*step(.317,b);
      vec3 room=mix(inside,shadeCloth*.78,drape);
      #ifdef CITY_INTERIOR
        // The high bits of lot are the storey and the low bits select
        // a bay. All four vertices belong to the same tenancy at night.
        vec2 officeID=vec2(mod(lot,64.),floor(lot/64.));
        room=nxInterior(room,st,officeID,200.,.94,fwidth(st),fres);
      #endif
      float gray=dot(outgoingLight,vec3(.27,.64,.09));
      outgoingLight=mix(outgoingLight,vec3(1.021,1.003,.994)*gray,.315);
      outgoingLight=(outgoingLight*(.373+.543*a)*(1.-.648*drape)+room)*(1.-.688*shade);
      #include <opaque_fragment>`)
 }
 const shop=k.finish('shopglass'),glaze=shop.clone()
 glaze.onBeforeCompile=shop.onBeforeCompile;glaze.customProgramCacheKey=shop.customProgramCacheKey
 glaze.transparent=true;glaze.depthWrite=false;glaze.opacity=.253;glaze.userData.noShadow=true
 const glow=new T.MeshStandardMaterial({color:creamLight,emissive:0xffcf8e,emissiveIntensity:1.42})
 const m={text,pane,glaze,glow,flags,cloth}
 stages(k,function finishShops(){b.outside=m})
 return m
}
// Shared four-corner buffer, copied by the kit before its next use.
function geometry(k){
 const {T}=k
 const geo=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(12),3),n=p.clone()
 const uv=new T.BufferAttribute(new Float32Array(8),2)
 geo.setAttribute('position',p);geo.setAttribute('normal',n);geo.setAttribute('uv',uv);geo.setIndex([0,1,2,0,2,3])
 const v=new T.Vector3(),u=v.clone(),full=geo.index,tri=new T.Uint16BufferAttribute([0,1,2],1)
 function quad(a,b,c,d,mat,l=0,r=1,lo=0,hi=1){
    p.setXYZ(0,...a);p.setXYZ(1,...b);p.setXYZ(2,...c);p.setXYZ(3,...d)
    geo.setIndex(c===d?tri:full)
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);u.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
    v.cross(u).normalize()
    for(let i=0;i<4;i++)n.setXYZ(i,v.x,v.y,v.z)
    uv.setXY(0,l,lo);uv.setXY(1,r,lo);uv.setXY(2,r,hi);uv.setXY(3,l,hi)
    k.add(geo,mat)
 }
 function plane(x,y,z,w,h,m,...uv){
    const L=x-w/2,R=x+w/2,B=y-h/2,U=y+h/2
    quad([L,B,z],[R,B,z],[R,U,z],[L,U,z],m,...uv)
 }
 return {geo,quad,plane}
}
// Double-height Fifth and 23rd Street portals. Six bays on the straight
// Fifth Avenue face, three around the canted return. Ground-floor names
// reflect the market's early years and later adjacent storefronts.
function exterior(ctx){
 const {k,B,R,G,phases,fine,sign}=ctx,T=k.T
 const stone=k.finish('limestone'),ivory=k.finish('cream'),glass=k.finish('glass')
 const m=outside(k),{geo,quad:Q,plane:P}=geometry(k)
 const random=k.rng(1015583)
 function title(i,x,y,z,w,h){
   P(x,y,z,w,h,m.text,.001,.466,1-(i*42+41)/512,1-(i*42+1)/512)
 }
 function panel(x,y,z,w,h,d,c,back=true){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2
    P(x,y,z,w,h,c)
    Q([l,b,z-d],[l,b,z],[l,t,z],[l,t,z-d],c)
    Q([r,b,z],[r,b,z-d],[r,t,z-d],[r,t,z],c)
    Q([l,b,z-d],[r,b,z-d],[r,b,z],[l,b,z],c)
    if(back)Q([l,t,z],[r,t,z],[r,t,z-d],[l,t,z-d],c)
 }
 function arch(x,y,z,r,W,d,n,lights=false){
    const pt=(a,r,p)=>[x+r*cos(a),y+r*sin(a),p]
    for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       Q(pt(a,r+W,z),pt(b,r+W,z),pt(b,r,z),pt(a,r,z),j%2?stone:ivory)
       Q(pt(a,r,z),pt(b,r,z),pt(b,r,z-d),pt(a,r,z-d),limestone)
       if(lights&&j%3===1){
         const t=(a+b)/2
         R(...pt(t,r+.03,z-d*.41),...pt(t,r-.023,z-d*.41),.058,m.glow,8)
       }
    }
 }
 function office(x,y,w,h,rail=true,rim=true){
    const tag=2*(64*floor(y+.5)+floor(random()*64)),d=.119
    const l=x-w/2,r=x+w/2
    P(x,y,.018,w,h,iron)
    P(x,y,.034,w-.115,h-.106,m.pane,tag,tag+1)
    if(rail)P(x,y+h*(random()*.07+.038),.052,w-.085,.071,ink)
    if(!rim)return
    Q([l,y-h/2,d],[l,y-h/2,.015],[l,y+h/2,.015],[l,y+h/2,d],ash)
    Q([r,y-h/2,.015],[r,y-h/2,d],[r,y+h/2,d],[r,y+h/2,.015],tan)
    Q([l,y+h/2,.016],[r,y+h/2,.016],[r,y+h/2,d],[l,y+h/2,d],ash)
    panel(x,y-h/2-.046,d+.083,w+.16,.094,.216,ivory)
 }
 function upper(w,i,count){
   const corner=i===0||i===count-1
   const width=w*.251
   for(let j=0;j<9;j++){
      const y=j===0?12.301:16.121+(j-1)*3.636,H=j===0?2.234:2.441
      for(let s of pair)office(s*w*.168,y,width,H)
   }
   if(corner||i%3===0){
      const x=-w/2+.341
      panel(x,28.607,.176,.609,28.39,.221,stone)
      if(fine)for(let j=0;j<42;j++)P(x,14.743+j*.66,.182,.619,.018,0x958473)
   }
   for(let s of pair){
      panel(s*w*.443,12.28,.112,w*.108,2.203,.124,limestone)
      panel(s*w*.443,12.301,.149,w*.094,2.069,.057,ivory)
   }
   const r=.309*w
   for(let j=0;j<3;j++){
      const y=45.211+j*3.398
      if(j===2){
         const center=y+.087,pt=t=>[r*cos(t),center+r*sin(t),.132]
         const pivot=[0,center,.132]
         for(let a=0;a<14;a++)Q(pt(a*PI/14),pt((a+1)*PI/14),pivot,pivot,glass)
         arch(0,center,.364,r,.301,.266,14)
         for(let s of pair)P(s*r/3,center+r*.458,.167,.084,r*.932,ink)
         P(0,center,.172,r*2,.091,iron)
         panel(0,center+r+.064,.552,.348,.592,.348,ivory)
      }
      const h=j===2?1.041:2.179
      for(let i=-1;i<2;i++)office(i*r*.6667,j===2?y-.449:y,r*.668,h,false,false)
      panel(0,y-1.178,.281,2*r+.392,.174,.294,ivory)
      if(j<2)panel(0,y+1.176,.254,2*r+.134,.108,.238,stone)
   }
   for(let s of pair){
      const x=s*(r+.256)
      panel(x,47.981,.346,.468,8.086,.361,stone)
      panel(x,51.934,.457,.636,.296,.413,ivory)
      panel(x,51.658,.416,.56,.132,.361,stone)
      panel(x,44.025,.469,.677,.308,.498,ivory)
   }
   if(fine)for(let q=0;q<6;q++){
      const x=w*((q+.5)/6-.5)
      panel(x,55.68,.958,.36,.45,.983,stone)
      panel(x,55.263,.614,.293,.362,.642,ivory)
   }
   if(i%2===0)panel(0,57.839,.328,w-.07,1.353,.593,stone)
   else{
      for(let j=0;j<13;j++)panel((j-6)*w/13,57.799,.206,.178,1.135,.249,limestone)
      panel(0,58.414,.419,w,.142,.763,ivory)
   }
 }
 function capital(x,y,z,r,top){
    const h=top-y
    R(x,y+.314,z,x,top-.141,z,r,stone,r>.2?12:7)
    for(let [level,d,f,c] of [[0,.631,1.612,limestone],[.628,.666,1.686,cream],[.664,.711,1.287,ivory],[h-.526,h-.37,1.189,stone],[h-.369,h-.239,1.292,ivory]]){
       if(level>=h-.12)continue
       R(x,y+level,z,x,y+d,z,r*f,c,r>.2?12:7)
    }
    B(x,top-.117,z,r*2.957,.235,r*2.653,ivory)
    if(fine&&r>.235)for(let j=0;j<8;j++){
       const a=(j/7-.5)*PI
       R(x+.844*r*sin(a),top-.674,z+.841*r*cos(a),x+1.326*r*sin(a),top-.294,z+1.293*r*cos(a),.047,cream,4)
    }
 }
 function archPortal(w,isMarket){
    const r=w*.357,y=7.153
    // Portal vault returns with recessed glazed frame. At 200 the
    // office lobby remains an enclosed display behind the brass doors.
    arch(0,y,.224,r,.362,1.411,22,true)
    arch(0,y,.306,r+.064,.078,.105,22)
    panel(0,y+r+.221,.414,.381,.464,.292,ivory)
    for(let i=0;i<18;i++){
       const a=i*PI/18,b=a+PI/18
       const p=(t,z)=>[r*cos(t),y+r*sin(t),z],hub=[0,y,-1.148]
       Q(p(a,-1.148),p(b,-1.148),hub,hub,glass)
       Q(p(b,.013),p(a,.013),[r*cos(a),10.427,.013],[r*cos(b),10.427,.013],stone)
    }
    for(let s of pair){
       panel(s*(w*.5+r)*.5,5.144,.071,w/2-r,10.526,.972,stone)
       B(s*(r+.155),y,.134,.551,.179,.591,ivory)
       B(s*(r+.155),y-.17,.124,.484,.158,.492,stone)
       capital(s*(r+.627),.003,.293,.312,10.131)
       if(fine)for(let j=0;j<6;j++)P(s*(r+.347),.431+j*1.027,.091,.673,.024,0xa18d77)
    }
    if(!isMarket){
       P(0,3.493,-1.812,2*r,7.35,0x302521)
       // Pale elevator vestibule through the brass lobby doors. The
       // directory and desk sit entirely behind the outer glazing.
       B(0,.021,-1.104,r*2,.102,1.32,0xa48a62)
       P(0,1.332,-1.759,2*r,2.762,ivory)
       for(let s of pair){
          const u=s*.741
          B(u,1.246,-1.661,1.315,2.38,.161,bronze)
          for(let t of pair)B(u+t*.294,1.193,-1.557,.579,2.225,.063,t===s?0xaa926d:0x857053)
          B(u,2.384,-1.515,.186,.066,.091,m.glow)
          B(s*1.881,1.499,-1.569,.653,.961,.082,0x302822)
          for(let j=0;j<9;j++)B(s*1.881,1.858-j*.091,-1.523,.534-.035*(j%4),.016,.023,cream)
          B(s*(r-.095),1.341,-1.092,.156,2.698,1.236,ivory)
          B(s*(r-.216),1.651,-1.06,.049,1.119,.091,m.glow)
       }
       B(-1.764,.509,-1.122,.892,.912,.65,walnut)
       B(-1.764,.976,-1.122,.984,.089,.678,cream)
       for(let j=0;j<11;j++)B(-2.143+j*.077,.51,-.784,.024,.864,.026,bright)
       B(-1.835,1.166,-1.156,.419,.284,.043,iron,.126)
       B(-1.835,1.074,-1.156,.083,.171,.066,bronze)
       B(0,2.551,-1.161,r*2,.071,1.157,ivory)
       B(0,2.47,-1.228,r*1.825,.041,.081,m.glow)
       B(0,2.965,-1.523,2*r+.029,.466,.476,iron)
       B(0,6.607,-1.516,2*r,.961,.423,ink)
       B(0,5.861,-1.459,2*r,.294,.519,bronze)
       for(let i=0;i<9;i++){
         const x=r*2*((i+.5)/9-.5)
         P(x,4.446,-1.371,r*.214,2.647,i%3?0x734427:0x825733)
         P(x,5.611,-1.333,r*.209,.154,m.glow)
         R(x,3.754,-1.239,x,4.433,-1.239,.039,m.glow,6)
         P(x,2.942,-1.261,r*.178,.027,bright)
       }
       for(let s of pair){
          B(1.217*s,1.249,-.895,.297,2.482,.538,bronze)
          B(1.226*s,2.137,-.826,.976,.076,.357,gold)
       }
       P(0,3.5,-.526,2*r,7.16,m.glaze)
       B(0,5.769,-.433,r*2,.368,.114,0x403931)
       B(0,5.987,-.379,r*2,.046,.183,bright)
       for(let i=-16;i<=16;i++)B(r*.059*i,5.769,-.365,.014,.331,.033,bronze)
       for(let s of [-2,-1,0,1,2]){
          const x=r*s*.48
          B(x,1.419,-.501,.047,2.819,.061,gold)
          if(abs(s)===1)R(x*.15,.774,-.398,x*.15,1.7,-.398,.032,bright,8)
       }
       B(0,2.694,-.417,r*2,.334,.217,bright)
       title(7,0,2.696,-.29,1.441,.297)
       for(let s of pair){
          B(s*r*.492,1.454,-.418,.078,2.734,.129,bright)
          B(s*r*.711,.148,-.413,r*.52,.254,.171,gold)
          R(s*r*.713,6.953,-.345,s*r*.713,7.931,-.346,.021,bronze,7)
          k.sphere(s*r*.713,6.938,-.346,.067,.124,.067,gold)
       }
       B(0,5.037,-.477,.054,4.254,.081,bronze)
       B(0,7.143,-.54,2*r,.074,.13,bright)
    }else{
       P(0,5.118,-.342,r*2,4.198,m.text,.471,.797,.002,.998)
       for(let j of [-1,1]){
          B(j*r/3,6.204,-.296,.054,6.001,.071,bronze)
       }
       for(let Y of [4.433,5.804,7.178])B(0,Y,-.278,r*2,.048,.099,bronze)
    }
 }
 // Retractable canvas over the three angled bays opposite the north
 // plaza. The roller, folding arms and rear bar are separate solids.
 // A shallow catenary in each sewn panel catches the light differently.
 function shade(w,bayIndex,titleIndex){
    const width=w+.262,reach=[2.154,2.279,2.087][bayIndex]
    const head=4.102,lip=[3.117,3.172,3.084][bayIndex],low=lip-.341
    const pitch=width/6,project=reach-.244,n=fine?4:2,depthSteps=fine?3:1
    const pos=(p,u,v)=>{
       const belly=sin(PI*u),sag=sin(PI*v)*(.021+.044*belly)
       return [pitch*(p+u-3),head+(lip-head)*v-sag,.244+project*v]
    }
    for(let p=0;p<6;p++)for(let j=0;j<n;j++){
       const u=j/n,U=(j+1)/n,a=(3+u*250)/512,b=(3+U*250)/512
       for(let t=0;t<depthSteps;t++){
          const v=t/depthSteps,V=(t+1)/depthSteps
           Q(pos(p,u,V),pos(p,U,V),pos(p,U,v),pos(p,u,v),m.cloth,a,b,1-(3+V*186)/1024,1-(3+v*186)/1024)
       }
       const edge=u=>[pitch*(p+u-3),low-.017*sin(u*PI),reach+.018*sin(u*PI)]
       Q(edge(u),edge(U),pos(p,U,1),pos(p,u,1),m.cloth,a,b,1-253/1024,1-195/1024)
    }
    // The solid bar sits behind the soft skirt. Leave the two ends
    // open to the sidewalk instead of filling a triangular side wall.
    B(0,head,.219,width+.071,.137,.169,iron)
    B(0,lip-.037,reach-.073,width-.038,.121,.112,pine)
    B(0,head-.113,.259,width-.101,.032,.079,steel)
    const stay=(x,y,z,Y,Z,g,c)=>B(x,(y+Y)/2,(z+Z)/2,g,g,hypot(y-Y,z-Z),c,0,atan2(y-Y,Z-z))
    for(let s of pair){
       const x=s*(width*.5-.093),elbow=.281+project*.42
       B(x,3.666,.223,.137,.566,.21,ink)
       stay(x,3.701,.292,lip+.132,elbow,.052,zinc)
       stay(x,lip+.132,elbow,lip-.053,reach-.097,.062,iron)
       B(x,lip+.132,elbow,.079,.086,.18,steel,0,.93)
       stay(x,head-.053,.259,lip-.073,reach-.034,.039,pine)
       if(fine){
          R(x-.061,lip+.131,elbow,x+.061,lip+.131,elbow,.042,zinc,6)
          R(x-s*.046,head-.128,.244,x-s*.046,lip-.036,reach-.087,.009,bone,5)
       }
    }
    for(let j of [-1,1]){
       const x=j*width*.217
       B(x,3.632,.375,width*.35,.064,.177,ink,0,.344)
       P(x,3.611,.476,width*.31,.026,m.glow)
    }
    if(titleIndex!==null)title(titleIndex,0,lip-.149,reach+.035,width*.541,.203)
 }
 // Cargo stands between the shallow metal sill and the interior
 // surfaces of each café poster. Leave all five portal cuts open.
 function printFace(x,y,z,w,h,slot,py=512){
    const px=128*(slot%4)
    P(x,y,z,w,h,m.cloth,(px+4)/512,(px+124)/512,1-(py+124)/1024,1-(py+4)/1024)
 }
 function offer(id,x,w,s){
    const cafe=id==='caffe',boxW=w-.074
    const height=cafe?.716:.848
    B(x,(height+.371)/2,-.297,boxW,height-.371,.231,cafe?walnut:cream)
    B(x,height,-.293,boxW+.027,.061,.246,cafe?ivory:bright)
    B(x,height-.143,-.177,boxW-.093,.039,.023,m.glow)
    const supply=cafe?s>0:s<0
    const n=supply?5:4,d=(boxW-.094)/n
    if(supply){
       for(let j=0;j<n;j++){
          const u=x+d*(j-(n-1)/2),H=cafe?.312+j%2*.069:.235+j%2*.018
          const v=height+.031,tint=[0x872a20,0x185244,0x224e73,0x783013][j%4]
          if(cafe){
             B(u,v+H*.49,-.306,d*.84,H*.98,.156,tint)
             B(u,v+H,-.308,d*.836,.034,.127,tan)
             B(u,v+H+.027,-.311,d*.881,.019,.072,gold)
          }else{
             R(u,v,-.311,u,v+H,-.311,d*.453,tint,9)
             R(u,v+H,-.311,u,v+H+.023,-.311,d*.464,bright,9)
          }
          printFace(u,v+H*.521,-.311+(cafe?.089:d*.473),d*.716,H*.561,cafe?j:(2+j%2),640)
       }
    }else{
       // Tiered trays and squat jars catch light below the canopy.
       const ink=[0x8f4622,0xb82618,0xa67434,0x3c5b39]
       for(let row=0;row<2;row++){
          const y=height+.054+row*.292
          B(x,y,-.288,boxW-.045,.028,.216,row?bright:steel)
          if(row)for(let t of pair)B(x+t*(boxW*.5-.041),y-.132,-.349,.024,.293,.036,bronze)
          for(let j=0;j<n;j++){
             const u=x+d*(j-(n-1)*.5)
             if(cafe){
                R(u,y+.013,-.289,u,y+.18,-.289,.076,ink[(j+row)%4],8)
                R(u,y+.18,-.289,u,y+.203,-.289,.081,bright,8)
                B(u,y+.1,-.212,.091,.068,.017,cream)
                P(u,y+.102,-.198,.059,.016,red)
             }else{
                B(u,y+.061,-.291,d-.017,.094,.168,cream)
                const c=[0xc9503a,0xffc240,0x85a862,0xf8e6b3,0x764332][j+row]
                k.sphere(u,y+.116,-.292,d*.434,.061,.079,c)
             }
          }
       }
    }
    const h=supply?1.348:1.176,v=2.678-h/2
    P(x,v,-.436,w*.803,h,m.text,.805,.998,cafe?.501:.002,cafe?.998:.498)
    for(let t of pair)R(x+t*.37,2.659,-.45,x+t*.37,3.662,-.45,.008,bronze,5)
    B(x,2.648,-.297,boxW-.077,.048,.086,m.glow)
 }
 // The folded cloth valance projects beyond the end of the pitched
 // sheet. Keep the stepped binding and lettering clear of the sheet at
 // the lowest viewing angles, including the dark awning over Gelato.
 function valance(w,h,small,id,name){
    const half=w*.5+.058,reach=small?.769:1.369,lip=h-.236
    const outside=reach+.048,cloth=0x212125,metal=0x494139
    const length=small?.916:1.476,z0=small?.298:.574
    B(0,h+.126,z0,w+.069,.082,length,ink,0,small?0:.294)
    B(0,h-.038,reach-.024,2*half,.352,.119,ink)
    B(0,h+.127,reach+.014,2*half+.027,.046,.093,cloth)
    // Narrow double welt and a small dip across each fabric panel.
    const count=6,steps=fine?3:2
    for(let i=0;i<count;i++){
       const x=t=>(2*(i+t)/count-1)*half
       const edge=(t,dy=0)=>[x(t),lip+dy-.029*sin(PI*t),outside+.012*sin(PI*t)+(dy>0?.009:0)]
       for(let j=0;j<steps;j++){
          const u=j/steps,v=(j+1)/steps
          Q(edge(u),edge(v),[x(v),lip+.091,outside],[x(u),lip+.091,outside],cloth)
          Q(edge(u,.025),edge(v,.025),edge(v,.041),edge(u,.041),id?bright:metal)
       }
       if(i>0)B(x(0),h+(small?.167:.257),z0-.294,.016,.028,small?.417:.621,metal,0,small?0:.294)
    }
    if(id||name===11||name===9)title(name,0,h-.054,outside+.043,w*(id?.776:.858),id?.247:.266)
    for(let s of pair){
       const x=half*s
       B(x,h-.032,reach-.018,.047,.353,.145,metal)
       B(x-s*.066,h-.065,outside+.012,.037,.117,.034,bronze)
       R(s*half*.833,h+(small?.214:.447),-.036,s*half*.834,h+.034,reach-.108,.019,zinc,6)
       B(s*half*.832,h-.184,reach-.221,.267,.034,.371,iron)
      if(id||name===11||name===9)B(s*half*.832,h-.207,reach-.214,.182,.027,.262,m.glow)
    }
 }
 function front(w,id,side,i){
   const archway=id==='market'||id==='office'
   const name=id==='caffe'?2:id==='gelato'?3:id==='vino'?1:id?0:
      side===1?i<2?9:11:side===0&&i===5?10:side===0&&i>7?9:side===2?8:-1
   const shopfront=id||name>=0
   const w0=archway?w*.723:w*.739
   const r=w0/2,pier=(w-w0)*.5
    if(id||side===1||side===2||(side===0&&i>=7)){
       k.night?.light(0,2.96,side===2?1.341:.917,id==='office'?0xffe0ac:0xffbf7a,1.256,'store')
       k.night?.light(0,2.49,id===undefined?-1.078:-1.86,0xffce83,1.42,'store')
    }
   if(archway){
      archPortal(w,id==='market')
      if(id==='office')return
   }else{
      P(0,8.282,-.212,w-.013,4.431,stone)
      for(let j=-1;j<2;j++){
        const x=j*r*.641
        office(x,8.231,r*.583,2.572,false,false)
      }
      for(let s of pair){
         const x=s*(r+pier*.5)
         // Each half of a shared pier owns its projecting mouldings
         // up to the centre joint. Extend only toward this bay.
         function trim(y,z,over,h,d,tone){
            const joint=.003+over*.116
            panel(x-s*(over*.25+joint*.5),y,z,pier+over*.5-joint,h,d,tone)
         }
         trim(5.06,.164,0,10.726,.629,stone)
         trim(.327,.349,.093,.752,.916,0xab9d8b)
         trim(.803,.39,.161,.218,.916,ivory)
         if(shopfront&&fine){
            const edge=x-s*.041,L=pier-.091
            for(let j=0;j<8;j++){
               const y=.914+.683*(j+1)
               P(edge,y,.171,L,.014,0xa2937f)
               P(edge,y-.014,.174,L,.009,0xe2d7c6)
            }
            P(x-s*(pier*.5-.039),3.684,.179,.031,5.469,0xb0a08e)
            P(x-s*(pier*.5-.089),3.697,.181,.025,5.483,0xe6d7c4)
            panel(x,.929,.332,pier-.018,.047,.225,0x8a7b6a)
         }
         trim(6.674,.346,.123,.263,.729,stone)
         trim(9.756,.356,.187,.252,.743,ivory)
         trim(9.996,.476,.283,.227,.92,stone)
         capital(s*r*.328,6.86,.164,.093,9.633)
      }
      panel(0,6.58,.371,2*r+.221,.271,.586,stone)
      panel(0,9.802,.271,2*r+.134,.266,.476,stone)
      B(0,5.018,-.067,w0,2.787,.149,iron)
      P(0,3.373,-.116,w0,.694,glass)
      if(!id)for(let s of pair)B(s*w0*.208,3.341,-.057,.054,.698,.143,iron)
      if(shopfront){
         // Glazing shares the surrounding street reflection with the
         // upstairs sash. Soft bands under the lintel light the transom.
         const seed=2*(64*5+side*13+i)
         P(0,4.741,.031,w0-.223,1.85,m.pane,seed,seed+1)
         if(fine){
            for(let j=-1;j<=1;j++){
               const u=w0*j*.326
               P(u,5.584,.079,w0*.297,.029,0xb3a084)
               P(u,3.931,.071,w0*.295,.032,0x71604c)
            }
            for(let j of pair)panel(j*(r-.097),4.753,.145,.09,1.812,.116,0x2e2923)
         }
      }else P(0,4.741,.031,w0-.223,1.85,glass)
      for(let j of [-1,1])B(j*w0*.167,4.757,.099,.069,1.817,.14,iron)
      for(let y of [3.817,5.698,6.302])B(0,y,.183,w0+.17,.083,.389,iron)
      B(0,6.452,.158,w0+.228,.18,.476,iron)
   }
   if(!archway&&name>=0){
      const signNo=id==='gelato'?6:id==='vino'?5:id?4:name
      panel(0,5.998,.224,w0-.013,.471,.249,0x211f20)
      for(let s of pair){
         panel(0,5.998+s*.226,.252,w0-.038,.019,.046,0x514939)
         if(fine)for(let j of pair)P(s*(r-.146),5.998+.127*j,.247,.022,.021,zinc)
      }
      title(signNo,0,5.998,.244,w0*(name===9?.923:.911),id?.461:.42)
   }
   const door=doors.find(d=>d.id===id),h=archway?3.07:3.162
   const q=door?.r||.968
   if(side===2)shade(w0,i,id?name:i===1?8:null)
   else if(id||name===9||name===8||name===11)valance(w0,h,archway,id,name)
   for(let s of pair){
      B(s*(r-.101),h*.5,-.138,.179,h,.43,iron)
      B(s*(q+.061),h*.5,-.066,.079,h,.211,iron)
      const W=r-q-.164,x=s*(q+r)*.5
      B(x,.196,-.091,W,.328,.211,iron)
      P(x,1.688,-.132,W,2.703,m.glaze)
      if(id==='gelato'||id==='caffe')offer(id,x,W,s)
      if(id){
        B(q*s,1.386,-.578,.042,2.626,1.128,m.glaze)
        for(let d of [-.055,-1.147])B(s*q,1.371,d,.069,2.661,.058,iron)
        for(let y of [.133,1.06,2.687])B(s*q,y,-.597,.077,.069,1.174,iron)
        R((q-.082)*s,.818,-1.084,(q-.082)*s,1.568,-1.084,.023,gold,7)
      }
   }
   B(0,h-.227,-.181,w0,.136,.317,iron)
   B(0,2.782,-.128,w0,.116,.146,ink)
   P(0,2.955,-.201,2*q,.212,m.glaze)
   if(id){
      // Short anti-slip ramp to the market's terrazzo.
      Q([-q,.008,.781],[q,.008,.781],[q,deck,-.019],[-q,deck,-.019],0x5c5146)
      for(let t of pair){
         const u=t*q
         Q([u,.001,-.019],[u,.001,.781],[u,.008,.781],[u,deck,-.019],zinc)
         B(u,.034,.387,.025,.014,.803,steel,0,.071)
      }
      for(let j=0;j<8;j++)B(0,.062-j*.00613,.044+j*.091,q*2-.043,.009,.017,0x544c44,0,.069)
      return
   }
   showcases(w0,side,i,id,name)
 }
 // The north windows use two related arrangements of dress shoes and
 // small leather goods. The uppers, heels, welt and laces are separate
 // profiles, so their silhouettes stay visible across Fifth Avenue.
 function leather(w,index){
    const leather=[0xa3552e,0x822a19,0x48342a,0x322d25,0xb76a38],lining=0xe6b45e
    const last=[[0,.038,.083],[.051,.057,.09],[.119,.047,.116],
       [.186,.057,.075],[.26,.063,.052],[.309,.042,.044],[.326,.004,.024]]
    function shoe(x,y,z,yaw,c){
       G(x,y,z,yaw,()=>{
          const ring=([u,r,h])=>[[u-.16,.013,r],[u-.16,.024,r],[u-.16,h*.86,r*.826],
              [u-.16,h,.018*r],[u-.16,h*.86,-r*.826],[u-.16,.024,-r],[u-.16,.013,-r]]
          let prior
          for(let j=0;j<last.length;j++){
             const row=ring(last[j])
             if(prior)for(let a=0;a<6;a++)Q(prior[a],row[a],row[a+1],prior[a+1],a===0||a===5?0x30261f:c)
             else Q(row[0],row[2],row[4],row[6],c)
             prior=row
          }
          B(-.112,.011,0,.091,.026,.112,0x2f211b)
          B(.081,.008,0,.143,.017,.107,0x33221d)
          if(fine){
             B(-.093,.094,0,.078,.013,.064,0x241b16,0,0,.119)
             for(let j=0;j<4;j++)B(-.024+j*.012,.111-j*.007,0,.004,.004,.067,lining,.102*(j%2?1:-1))
          }
       })
    }
    function satchel(x,y,z,c){
       B(x,y+.144,z,.412,.282,.152,c)
       B(x,y+.209,z+.074,.416,.139,.033,0x763e25)
       B(x,y+.151,z+.096,.057,.078,.016,gold)
       B(x,y+.164,z+.107,.039,.039,.011,bronze)
       for(let s of pair){
          B(x+.138*s,y+.145,z+.092,.027,.279,.017,0x56251a)
          B(x+.081*s,y+.317,z,.021,.111,.025,c,0,0,.193*s)
       }
       B(x,y+.367,z,.163,.021,.025,c)
    }
    for(let s of pair){
       const x=s*w*.324,a=w*.274
       const c=index===1?0xc68751:0x8b4e28
       B(x,1.385,-.924,a,2.258,.085,c)
       B(x,2.553,-.681,a,.096,.483,gold)
       B(x,2.486,-.619,a-.079,.031,.152,m.glow)
       for(let t of pair){
          B(x+t*(a*.5-.042),1.485,-.795,.061,1.989,.211,bronze)
          B(x+t*(a*.5-.041),1.482,-.683,.025,1.94,.024,m.glow)
       }
       for(let j=-2;j<=2;j++){
          B(x+j*a*.191,1.426,-.871,.01,2.19,.026,0x946947)
       }
       const bag=Boolean((s>0)===(index===1))
       for(let j=0;j<3;j++){
          const y=.535+j*.492
          B(x,y,-.609,a-.029,.043,.57,j===0?tan:0xc19e7b)
          B(x,y-.041,-.459,a-.068,.029,.053,m.glow)
          if((!fine||j===2)&&bag){
             satchel(x-.302,y+.021,-.563,leather[(j+index)%5])
             satchel(x+.256,y+.021,-.58,leather[(j+index+2)%5])
          }else{
             for(let i=-1;i<=1;i++){
                const u=x+i*.409
                shoe(u,y+.022,-.534,(s<0?PI:0)-s*(.28+.264*i),leather[(index+j+i+1)%5])
                if(i!==0){
                   B(u,y+.066,-.365,.079,.064,.021,cream,0,-.164)
                   P(u,y+.073,-.343,.044,.008,bronze)
                }
             }
          }
       }
       const u=bag?.756:.506
       P(x,2.116,-.695,.453,.744,m.cloth,u,u+.237,1-252/1024,1-4/1024)
       for(let q of pair){
          B(x+.135*q,2.647,-.702,.005,.561,.005,bronze)
          B(x+q*.433,2.012,-.689,.274,.029,.362,0x956646)
          B(x+q*.433,1.963,-.828,.026,.087,.089,bronze)
          B(x+q*.433,2.074,-.684,.228,.095,.263,0x9c6245)
          B(x+q*.433,2.121,-.68,.236,.014,.276,0xe1cbb3)
       }
    }
 }
 // Printed cotton over the sloping shoulders of a dress form. The
 // wide hems have actual pleats and sleeves, visible from both sides.
 function textile(w,i){
    const swatches=[0xc43827,0x254a9a,0xf7bd25,0x205443]
    function cotton(rings,pattern,count){
       let lower
       for(const [y,x,width,depth,t] of rings){
          const row=[]
          for(let j=0;j<=count;j++){
             const a=j*tau/count,fold=(j%2?.91:1)*(.96+.045*cos(a*3+.3))
             row.push([x+width*sin(a)*fold,y,depth*cos(a)*fold])
          }
          if(lower)for(let j=0;j<count;j++){
             const x=(j%(count/2))*2/count,to=u=>(128*pattern+4+120*u)/512
             Q(lower.p[j],lower.p[j+1],row[j+1],row[j],m.cloth,
                 to(x),to(x+2/count),1-(508-lower.t*248)/1024,1-(508-t*248)/1024)
          }
          lower={p:row,t}
       }
    }
    function dress(x,style){
       const midi=style%2===0,hem=midi?.787:1.09,arm=midi?1.643:1.87
       const n=fine?16:10,tone=swatches[(style+2)%4]
       G(x,0,-.602,style%2?.406:-.223,()=>{
          R(0,.618,0,0,1.72,0,.018,bright,7)
          B(0,.638,0,.245,.062,.225,bronze)
          R(0,2.002,0,0,2.238,0,.058,cream,8)
          k.sphere(0,2.251,0,.044,.038,.044,bronze)
          cotton([[hem,0,.323,.233,0],[hem+.046,0,.317,.228,.041],
             [1.471,0,.218,.16,.497],[1.674,0,.163,.116,.642],
             [1.961,0,.21,.151,.859],[2.076,0,.238,.101,.963],
             [2.142,0,.062,.062,1]],style,n)
          for(let s of pair){
             cotton([[arm,s*.342,.094,.079,.28],[arm+.036,s*.337,.096,.081,.361],
                     [2.013,s*.241,.082,.083,.746],[2.071,s*.202,.037,.052,.814]],style,6)
             R(s*.342,arm-.012,0,s*.337,arm+.008,0,.087,tone,7)
          }
          if(midi){
             for(let j=0;j<10;j++){
                const p=(i,h)=>[.174*sin(i*tau/10),h,.129*cos(i*tau/10)]
                Q(p(j,1.642),p(j+1,1.642),p(j+1,1.698),p(j,1.698),tone)
             }
             B(.037,1.668,.137,.074,.059,.019,gold)
          }
       })
    }
    function bolts(x,style){
       const a=1.216
       R(x-.624,2.502,-.676,x+.624,2.502,-.676,.019,bright,7)
       for(let s of pair)R(x+s*.527,2.503,-.676,x+s*.527,2.965,-.676,.012,bronze,6)
       const N=5
       for(let j=0;j<N;j++){
          const u=x+a*(j+.5-N*.5)/N,c=(j+style)%4,H=1.229+.093*(j%3)
          G(u,2.495,-.684,(j-2)*.104,()=>{
             B(0,-H*.5,-.07,.214,H,.14,swatches[(c+3)%4])
             P(0,-H*.5,.007,.218,H,m.cloth,(128*c+3)/512,(128*c+125)/512,1-509/1024,1-259/1024)
             B(0,-H+.017,.018,.216,.031,.017,cream)
             B(0,-.046,.013,.112,.064,.029,bright)
          })
       }
       for(let j=0;j<3;j++){
          const u=x+(j-1)*.369
          for(let p=0;p<3+j%2;p++){
             const y=.726+p*.079,c=(style+j+3*p)%4
             B(u,y,-.611,.347,.074,.391,swatches[c],p*.035)
             P(u,y,-.395,.338,.069,m.cloth,(c*128+4)/512,(c*128+124)/512,
                   1-(384+p*22)/1024,1-(364+p*22)/1024)
          }
       }
    }
    for(let s of pair){
       const x=s*w*.329,style=((i===2?0:2)+(s<0?0:1))
       B(x,.514,-.606,1.309,.307,.74,cream)
       B(x,.411,-.234,1.24,.029,.023,gold)
       B(x,2.671,-.604,1.327,.071,.666,0xbe7b35)
       B(x,2.622,-.411,1.238,.035,.063,m.glow)
       if(style===1)bolts(x,style)
       else{
          dress(x-s*.134,style)
          B(x+s*.452,1.464,-.807,.264,1.62,.081,swatches[(style+2)%4])
          B(x+s*.452,.819,-.43,.281,.312,.372,cream)
          B(x+s*.452,1.083,-.424,.247,.201,.168,swatches[style])
          for(let t of pair)B(x+s*.452+t*.084,1.201,-.398,.015,.114,.016,bronze)
          B(x+s*.452,1.248,-.398,.178,.018,.016,bronze)
          B(x+s*.452,1.124,-.338,.236,.087,.031,swatches[(style+2)%4])
          B(x+s*.452,1.096,-.316,.041,.041,.011,bright)
       }
    }
 }
 // Original tabletop scenes in the corner shop, with cartons printed
 // to match each model. Alternate bright back panels and open displays.
 function toyShelf(w,side,index){
    const cherry=0xd63922,yellow=0xf6b622,blue=0x21499f,navy=0x1c3553,jade=0x147358
    const colors=[blue,cherry,jade,0x693b88]
    function skyline(){
       const heights=[.464,.617,.881,.491,.312]
       for(let i=0;i<5;i++){
          const x=(i-2)*.222,y=heights[i],r=.195,d=-.131+(i%2)*.092
          B(x,y*.5,d,r,y,.267,i%2?0xd07b34:i===2?ivory:blue)
          B(x,y+.017,d,r+.029,.041,.284,i%2?cream:yellow)
          for(let j=1;j<floor(y/.11);j++)for(let s of pair)
             B(x+s*.047,.112*j,d+.136,.052,.058,.016,i===2?blue:(i*2+j)%5===1?m.glow:cream)
       }
       B(0,.979,-.131,.12,.164,.17,tan)
       R(0,1.06,-.131,0,1.214,-.131,.018,yellow,6)
       for(let i=0;i<3;i++){
          const x=(i-1)*.348
          B(x,.091,.196,.274,.122,.131,i%2?blue:yellow)
          B(x,.171,.196,.162,.069,.109,navy)
          for(let s of pair)R(x+s*.087,.06,.252,x+s*.087,.06,.28,.044,ink,7)
       }
    }
    function midway(){
       const z=.018,r=.411,n=fine?24:16
       const ring=new T.TorusGeometry(r,.025,4,n)
       for(let s of pair){
          R(0,.677,z+s*.097,s*.343,0,z+s*.116,.032,navy,6)
          R(0,.677,z+s*.097,-s*.343,0,z+s*.116,.032,navy,6)
          k.add(ring,s>0?cherry:cream,new T.Matrix4().makeTranslation(0,.677,z+s*.07))
       }
       for(let j=0;j<8;j++){
          const a=tau*j/8,x=r*cos(a),y=.677+r*sin(a)
          R(0,.677,z,x,y,z,.013,cream,5)
          R(x,y,z-.098,x,y,z+.098,.017,blue,6)
          for(let s of pair)B(x+s*.057,y-.069,z+.086,.014,.134,.014,colors[j%4])
          B(x,y-.113,z,.137,.082,.213,j%2?yellow:cherry)
       }
       R(0,.677,z-.14,0,.677,z+.131,.077,blue,8)
       R(0,.677,z+.131,0,.677,z+.146,.051,yellow,8)
    }
    function tug(){
       B(0,.074,0,1.061,.148,.442,blue)
       B(-.012,.191,0,1.158,.135,.432,cherry)
       B(0,.278,0,1.145,.051,.456,cream)
       for(let s of pair){
          R(s*.427,.164,.173,s*.427,.164,.248,.078,ink,8)
          R(s*.427,.164,.241,s*.427,.164,.257,.045,cream,8)
       }
       B(.097,.431,0,.571,.283,.321,cream)
       for(let j=-1;j<2;j++)B(.097+j*.173,.477,.164,.132,.103,.023,navy)
       B(.097,.591,0,.631,.042,.387,blue)
       R(-.297,.28,0,-.297,.707,0,.084,cherry,8)
       R(-.297,.591,0,-.297,.653,0,.092,cream,8)
       R(-.297,.707,0,-.297,.746,0,.099,navy,8)
       R(.182,.604,0,.182,1.122,0,.014,bronze,6)
       B(.069,1.022,0,.215,.137,.032,yellow)
    }
    function air(){
       R(-.43,.667,.013,.374,.716,.013,.105,cherry,9)
       R(.369,.715,.013,.45,.724,.013,.081,yellow,9)
       B(-.333,.781,.01,.134,.264,.039,blue,0,0,.182)
       B(-.333,.713,.013,.165,.032,.461,cream)
       B(.107,.688,.006,.244,.04,.607,blue)
       B(.111,.924,.004,.242,.038,.618,yellow)
       for(let s of pair){
          R(.152,.685,s*.271,.152,.921,s*.271,.013,iron,5)
          R(.059,.692,s*.272,.059,.919,s*.272,.012,iron,5)
          R(.168,.557,s*.095,.204,.425,s*.115,.023,iron,6)
          R(.205,.43,s*.081,.205,.43,s*.153,.071,ink,8)
       }
       B(.46,.721,.014,.031,.462,.049,cream,0,.372)
       R(.45,.716,.013,.521,.716,.013,.046,yellow,6)
       for(let q of [-.318,.25])R(q,.694,.004,q,1.491,.004,.005,bronze,4)
    }
    for(const s of pair){
       const x=s*w*.328,a=w*.263,slot=(index*2+side+(s===1?1:0))%4
       const model=[skyline,midway,tug,air][slot]
       const hue=slot%2?0x2888ad:0xe5a427
       B(x,1.504,-1.055,a,2.313,.119,hue)
       B(x,.527,-.646,a,.285,.718,slot%2?yellow:red)
       B(x,1.117,-.646,a-.006,.066,.726,cream)
       B(x,1.064,-.381,a-.064,.037,.068,m.glow)
       B(x,2.649,-.653,a,.087,.718,slot%2?blue:cherry)
       B(x,2.585,-.554,a-.051,.026,.121,m.glow)
       for(let j=0;j<4;j++){
          const u=x+(j-1.5)*a*.234,code=(slot+j)%4,height=code===slot?.382:.318
          B(u,.681+height*.5,-.59,.269,height,.322,colors[code],.057)
          printFace(u,.682+height*.5,-.412,.257,height-.027,code)
       }
       G(x,1.153,-.654,s*.134,model)
    }
 }
 function showcases(w,side,i,id,name){
   if(id)return
   const fashion=name===11,blocks=name===9,retail=fashion||blocks||name===8
   if(!retail){
      // Service doors, dark grilles and broad warehouse returns on 24th.
      B(0,1.564,-.883,w,3.562,.145,i%3===0?0x362f29:0x545454)
      P(0,1.861,-.793,w-.165,2.328,glass)
      for(let j=-2;j<=2;j++)B(.181*w*j,1.614,-.269,.079,3.045,.198,ink)
      B(0,.316,-.216,w,.528,.234,iron)
      B(0,2.777,-.229,w,.143,.196,iron)
      if(side===3&&i%3===0)for(let j=0;j<24;j++)B(0,.628+j*.092,-.164,w-.155,.033,.039,iron)
      return
   }
   // Closed doors look through the actual foreground cases to a recessed
   // shop floor. The shared retail shader carries the room past the shell.
   const warm=blocks?0xe2a22c:fashion?0xe5c8a2:0xb9804b
   const room={x:0,w,h:2.996,seed:1015583+24*side+i,salon:blocks?32:8,entrySide:0}
   if(!window.CityShopDepth?.bay?.(k,0,1.615,-1.483,w,room.h,room)){
      B(0,1.724,-1.615,w,3.624,.206,warm)
   }
   for(let s of pair)B(s*(w*.5-.058),1.556,-.899,.126,3.093,1.537,warm)
   B(0,2.937,-.846,w,.119,1.417,cream)
   for(let i=-2;i<=2;i++){
      const u=i*w*.178
      B(u,2.855,-.762,.202,.097,.291,bronze)
      B(u,2.798,-.756,.158,.039,.231,m.glow)
   }
   P(0,1.427,-.216,1.943,2.713,m.glaze)
   B(0,1.368,-.207,.043,2.735,.056,iron)
   for(let s of pair){
      R(s*.121,.882,-.133,s*.121,1.592,-.133,.019,gold,7)
      B(s*.513,.132,-.147,.992,.198,.087,ink)
      B(s*.512,2.493,-.161,.989,.078,.093,iron)
   }
   if(fine){
      label([344,880,168,144],.631,1.563,-.121,.298,.226)
      for(let j of pair){
         panel(j*.859,1.186,-.095,.073,.421,.094,bronze)
         B(j*.793,2.582,-.073,.277,.071,.09,zinc)
      }
   }
   B(0,.083,-.721,w,.111,1.743,bronze)
   if(name===8)leather(w,i)
   else if(fashion)textile(w,i)
   else toyShelf(w,side,i)
 }
 function flags(){
   const side=1,o=bay(side,4)
   G(o.x,0,o.z,o.a,()=>{
      for(let t of pair){
         const p=h=>[3.16*t+h*.133*t,10.19+h*3.933,.486+h*3.21]
         B(t*3.16,10.191,.653,.327,.451,.419,bronze)
         R(...p(0),...p(1.017),.049,bright,8)
         k.sphere(...p(1.023),.089,.093,.089,gold)
         const pt=(u,v)=>{
            const [x,y,z]=p(.974-v*.411)
            const swell=u*1.561+v*.716
            return [x-1.397*u-.186*sin(swell*5.2)*u,
               y-2.467*u+.193*sin(9.62*u+v)*u,
               z+.932*u+.237*sin(swell*7.1)*(.19+u)]
         }
         const start=t===1?.502:.002
         const n=fine?13:7
         for(let i=0;i<n;i++)for(let j=0;j<6;j++){
            const u=i/n,U=(i+1)/n,v=j/6,V=(j+1)/6
            Q(pt(u,V),pt(U,V),pt(U,v),pt(u,v),m.flags,u,U,start+.496*(1-V),start+.496*(1-v))
         }
      }
   })
 }
 function flowerBoxes(){
   const beds=window.CityBotanical?.(k,{name:'200 Fifth · annuals',seed:512031})
   for(const [x,z,a,kind] of boxes){
      G(x,0,z,a,()=>{
         B(0,.041,0,.754,.111,.743,ash)
         B(0,.294,0,.793,.451,.767,kind?0x665d50:0x4e4a48)
         B(0,.548,0,.873,.119,.829,kind?0xb4aa98:0x565450)
         B(0,.611,0,.796,.041,.758,0x47332b)
         if(beds){
            beds.add('laurel',0,.604,0,.806,kind?.853:.611)
            for(let t of pair)beds.add('annual',.194*t,.62,.197,.399,kind?.533:.493,t>0?0xffc45f:0xe8e0c2)
         }else k.sphere(0,.812,0,.381,.342,.379,olive)
      })
   }
   if(beds)beds.flush()
 }
 function label(region,x,y,z,w,h){
    const [u,v,W,H]=region
    P(x,y,z,w,h,m.cloth,(u+1.7)/512,(u+W-1.7)/512,1-(v+H-1.7)/1024,1-(v+1.7)/1024)
 }
 function menus(){
    for(let [x,z,a,redBoard] of menuBoards)G(x,0,z,a,()=>{
       const color=redBoard?0x67221e:0x224533
       B(0,1.235,0,.723,.062,.094,walnut)
       for(let side of pair)G(0,0,0,side<0?PI:0,()=>{
          const plate=redBoard?.002:.501,top=redBoard?.498:.998
          B(0,.711,.099,.633,1.012,.039,color,0,-.17)
          Q([-.278,.276,.207],[.278,.276,.207],[.278,1.147,.058],[-.278,1.147,.058],m.text,.805,.998,plate,top)
          for(let s of pair){
             B(.31*s,.621,.106,.043,1.249,.043,oak,0,-.17)
             B(.309*s,.032,.21,.053,.058,.062,ink)
          }
          for(let y of [.218,1.164])B(0,y,.124-(y-.708)*.17,.637,.046,.041,walnut,0,-.17)
       })
       for(let s of pair)B(s*.313,.393,0,.017,.019,.343,steel)
    })
 }
 function collection(){
    // Steel collection box with a rolled roof, inset door and chute.
    const blue=0x134681,dark=0x103365,cobalt=0x215290
    G(post[0],0,post[1],-PI*.5,()=>{
       const W=.286,r=.3,H=.947
       for(let s of pair)for(let t of pair){
          const x=s*.248,z=t*.261
          B(x,.191,z,.062,.393,.057,dark)
          B(x,.035,z,.093,.043,.087,blue)
       }
       B(0,.638,0,W*2,.643,2*r,blue)
       for(let s of pair)B(s*W,.659,0,.033,.607,.616,cobalt)
       for(let y of [.384,.932])B(0,y,0,W*2+.034,.026,2*r+.023,dark)
       const q=(x,i,r=.3)=>[x,H+r*sin(i*PI/12),r*cos(i*PI/12)]
       for(let j=0;j<12;j++){
          Q(q(-W-.015,j),q(W+.015,j),q(W+.015,j+1),q(-W-.015,j+1),blue)
          for(let s of pair){
             const x=s*(W+.015)
             const a=j+(s>0?1:0),b=j+(s<0?1:0),end=q(x,b,.282)
             Q([x,H,0],q(x,a,.282),end,end,cobalt)
             Q(q(x,a),q(x,b),end,q(x,a,.282),dark)
          }
       }
       for(let s of pair)G(s*.306,0,0,s*PI*.5,()=>{
          label([168,768,344,112],0,.747,0,.486,.153)
          if(fine)for(let i=0;i<4;i++)for(let j of pair)
             B(j*.267,.4+.17*i,-.001,.013,.013,.018,steel)
       })
       B(0,.654,.302,.51,.498,.051,dark)
       B(0,.663,.325,.466,.451,.037,cobalt)
       label([0,768,168,220],0,.682,.351,.23,.302)
       B(.17,.557,.348,.027,.04,.023,steel)
       B(0,.983,.286,.497,.128,.116,blue)
       B(0,.972,.346,.424,.043,.028,ink)
       B(0,.946,.368,.444,.019,.055,steel)
       label([0,988,168,36],0,1.023,.353,.214,.043)
       B(0,1.052,.31,.514,.042,.137,dark,0,.134)
       G(0,0,0,PI,()=>label([168,768,344,112],0,.722,.312,.481,.159))
    })
 }
 function bistro(t){
    const wood=t.table===1||t.table===3,paint=wood?0x9b6940:0xaf3122
    const rim=wood?0x635342:0x713127,matte=0x363435
    // A pressed-steel table, slab wood or lacquered seats and folding
    // frames. The active chairs share their transforms with terraceGuests.
    G(t.x,0,t.z,.217*t.table,()=>{
       R(0,.717,0,0,.761,0,.438,rim,18)
       R(0,.755,0,0,.777,0,.432,wood?0xb58758:0x923328,18)
       R(0,.088,0,0,.724,0,.043,matte,7)
       R(0,.053,0,0,.143,0,.071,matte,7)
       for(let a of [0,PI*.5]){
          B(0,.091,0,.681,.058,.049,matte,a)
          for(let s of pair)B(s*.319*cos(a),.039,-s*.319*sin(a),.06,.078,.06,matte)
       }
       if(!fine&&!t.occupied)return
       G(.129,.782,-.141,.239,()=>{
          Q([-.09,0,.073],[.09,0,.073],[.09,0,-.073],[-.09,0,-.073],
             m.cloth,.334,.665,.003,.139)
       })
       if(t.occupied){
          for(let i of pair){
             const x=i*.167,z=i===1?.096:-.047
             R(x,.779,z,x,.791,z,.083,bone,10)
             R(x,.79,z,x,.884,z,.048,cream,10)
             R(x,.879,z,x,.887,z,.043,0x4e2615,10)
             R(x+.039,.83,z,x+.068,.859,z,.009,bone,4)
             R(x+.067,.857,z,x+.042,.872,z,.009,bone,4)
          }
       }else if(t.table===3){
          R(-.063,.78,.051,-.063,.907,.051,.047,cream,8)
          for(let i=-2;i<=2;i++){
             B(-.063+i*.008,.962,.051,.023,.158,.026,olive,0,0,-.187*i)
             B(-.063+i*.019,1.033-.017*abs(i),.053,.035,.05,.04,i%2?0xdd7931:bone,0,.112*i,-.1*i)
          }
       }
    })
    for(const chair of t.chairs)G(chair.x,0,chair.z,chair.yaw,()=>{
       for(let s of pair){
          const x=s*.188
          R(x,.016,-.192,x,.443,.168,.016,rim,5)
          R(s*.213,.013,.199,s*.213,.445,-.181,.016,rim,5)
          R(s*.213,.427,-.174,s*.213,.881,-.251,.017,rim,5)
          B(s*.197,.254,-.012,.054,.029,.036,steel)
          B(s*.177,.419,0,.028,.042,.431,rim)
       }
       if(fine){
          for(let j=-3;j<=3;j++)B(0,.447,j*.057,.442,.028,.052,j===2&&wood?oak:paint)
          for(let j=0;j<3;j++)B(0,.685+j*.082,-.224-j*.014,.472,.069,.034,paint,0,-.143)
          R(-.214,.218,.026,.214,.218,.026,.013,rim,5)
       }else{
          B(0,.443,0,.446,.036,.392,paint)
          B(0,.747,-.226,.472,.218,.037,paint,0,-.143)
       }
    })
 }
 function sidewalk(){
    // Slightly below the adjoining city triangles wherever they overlap.
    // The pavement shader uses world metres so every joint continues
    // from the neighbouring flagstone through the miter to the wall.
    const m=k.frame().elements,slab=k.shared.cityFlags||0xa59d8e
    const p=[],uv=[],idx=[],g=new T.BufferGeometry()
    for(let i=0;i<4;i++){
       const a=2*i
       for(const [x,z] of [outerEdge[i],innerEdge[i]]){
          p.push(x,-.007,z)
          uv.push(m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z)
       }
       if(i)idx.push(a-2,a,a+1,a-2,a+1,a-1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    k.add(g,slab);g.dispose()
 }
 stages(k,collection,menus,...terrace.map(t=>function streetCafe(){bistro(t)}))
 G(-X,0,-Z,0,()=>{
    stages(k,sidewalk,flags,flowerBoxes)
    for(let side=0;side<4;side++){
       const n=counts[side]
       const origin=bay(side,(n-1)*.5),W=origin.w*n
       stages(k,function cornice(){
          G(origin.x,0,origin.z,origin.a,()=>{
             for(let [y,h,d,c] of [[10.29,.419,.714,ivory],[10.53,.087,.927,limestone],
                [10.63,.118,.963,stone],[13.941,.26,.369,stone],[14.107,.16,.496,ivory],
                [43.366,.263,.458,stone],[43.578,.195,.563,ivory],[54.676,.331,.547,ivory],
                [54.944,.091,.651,stone],[55.862,.18,.94,ivory],[56.231,.467,1.218,stone],[56.586,.284,1.365,ivory],
                [56.819,.149,1.021,stone],[57.093,.236,.737,ivory]]){
                panel(0,y,d,W+.04,h,d+.119,c)
             }
             if(fine)for(let j=0;j<n*7;j++){
                const x=W*((j+.5)/(n*7)-.5)
                panel(x,9.988,.676,.229,.227,.43,ivory)
             }
          })
       })
       for(let i=0;i<n;i++){
          const o=bay(side,i),id=frontage(side,i)
          stages(k,function toyStorefront(){G(o.x,0,o.z,o.a,()=>front(o.w,id,side,i))},
             function toyStoreys(){G(o.x,0,o.z,o.a,()=>upper(o.w,i,n))})
       }
    }
    stages(k,function finishEnvelope(){geo.dispose()})
 })
}
const namesInside=[...new Set(stations.map(o=>o.label).filter(Boolean)),
   'EATALY','PRODOTTI FRESCHI','VINO','FRUTTA E VERDURA','CASSA','PASTA DI GRAGNANO','23rd STREET   →','←   FIFTH AVENUE']
const packNames=['Penne','Spaghetti','Rigatoni','Trofie','Fusilli','Orzo','Tagliatelle','Paccheri',
   'Barbera','Chianti','Rosso','Barolo','Bianco','Vino','Soave','Brunello',
   'Limone','Basilico','Oliva','Pesto','Piccante','Sale','Alloro','Olio',
   'Amaretti','Torino','Roma','Milano','Caffè','Biscotti','Agrumi','Latte']
function marketGraphics(k){
   const T=k.T,random=k.rng(23200)
   const words=sheet(k,1536,1664,g=>{
      const {rect,disk,line,frame,type,clip}=artist(g)
      const paper='#efe4ca',black='#372b24',gold='#be8d45',umber='#6d3224'
      for(let row=0;row<10;row++)stages(k,function printAisles(){
         for(let j=0;j<4;j++){
            const i=4*row+j,label=namesInside[i]||'EATALY'
            clip(j*384,row*76,384,76,()=>{
               rect(0,0,384,76,paper)
               frame(4,4,376,68,3,black);frame(8,8,368,60,1,gold)
               const arrow=label.includes('→')?1:label.includes('←')?-1:0
               const words=arrow?label.replace(/[→←]/g,'').trim():label
               type(words,192-arrow*24,29,arrow?261:336,label.length>13?25:31,black,'Georgia',600)
               if(arrow){
                  const x=192+arrow*153
                  line(x,29,x-arrow*31,29,4,black)
                  line(x,29,x-arrow*11,20,4,black)
                  line(x,29,x-arrow*11,38,4,black)
               }
               for(let s of pair){
                  line(192+s*66,54,192+s*122,54,1,umber)
                  disk(192+s*63,54,2,umber)
               }
               type('E A T A L Y    •    N Y C',192,54,119,12,umber,'Georgia',600)
            })
         }
      })
      function stillLife(i){
         const pink='#b63a24',green='#3c7350',leaf='#92a050',chalk='#f4eddc'
         const x=(i%3)*512,y=768+floor(i/3)*256
         clip(x,y,512,256,()=>{
            rect(0,0,512,256,i===1?'#512b1c':i===2?'#1f2926':i===3?'#353d37':i===4?'#a83822':paper)
            if(i===0){
               // Original illustrated market directory with the geography
               // of a few classic Italian growing regions.
               const coast=[[37,42],[82,19],[124,33],[166,13],[202,34],[154,63],[166,92],[213,126],[276,146],[306,169],[264,165],[240,208],[228,192],[234,158],[176,146],[133,103],[94,61],[52,79]]
               g.fillStyle=green;g.beginPath();for(let [x,y] of coast)g.lineTo(x,y);g.closePath();g.fill()
               disk(82,162,14,leaf,29);disk(191,217,33,leaf,11,.34)
               for(let [x,y,label] of [[62,52,'Torino'],[121,44,'Milano'],[151,77,'Bologna'],[152,113,'Firenze'],[192,142,'Roma'],[216,176,'Napoli'],[186,208,'Palermo']]){
                  disk(x,y,4.3,pink);line(x,y,x+28,y-6,1.3,black);type(label,x+50,y-8,52,11,black)
               }
               type('DISCOVER',386,62,197,29,umber)
               type('THE FLAVORS OF',386,105,189,15,umber)
               type('ITALY',386,152,209,53,umber)
               type('F R O M   N O R T H   T O   S O U T H',386,205,196,10,black)
            }else if(i===1){
               disk(362,132,116,'#e4d8be',79,.188)
               disk(391,91,53,'#e4d8be',32);disk(391,94,36,'#764733',19)
               disk(318,128,84,'#cbb698',90)
               disk(318,112,88,'#fdf4e3',71)
               disk(318,112,76,'#ae6b35',61);disk(318,116,73,'#49261d',56)
               for(let t=0;t<80;t++)disk(318+68*sin(t*.883),116+55*cos(t*.883),1.861,'#e8c995')
               type('Caffè',121,85,198,61,'#f5dfae','Georgia')
               type('T O R I N O',122,159,158,26,paper);type('ITALIANO',122,191,113,17,gold)
            }else if(i===2||i===3){
               const items=i===2?['Espresso','Cappuccino','Caffè latte','Americano','Macchiato','Cioccolata','Pistacchio','Nocciola','Fior di latte','Fragola']:['Burrata','Salumi','Prosciutto','Parmigiano','Pecorino','Lasagne','Pomodoro','Pesto','Focaccia','Tiramisù']
               type(i===2?'IL CAFFÈ   &   I GELATI':'MENU  DEL  GIORNO',256,31,376,26,chalk,'Georgia',600)
               line(32,56,480,56,2,gold)
               for(let j=0;j<items.length;j++){
                  const x=42+232*floor(j/5),y=83+33*(j%5)
                  type(items[j],x+64,y,136,19,chalk)
                  type((i*2+j%4+1)+'.50',x+164,y,49,17,'#deb876')
                  line(x-4,y+15,x+193,y+15,1,'#948871')
               }
            }else if(i===4){
               for(let j=0;j<7;j++){
                  const x=303+83*sin(j),y=135+72*cos(j*1.117)
                  disk(x,y,34,random()>.5?'#bf7039':'#f9a936');disk(x-6,y-5,26,'#e1bd60')
                  disk(x+17,y-28,19,green,8,j)
               }
               type('LA',107,66,133,42,paper);type('FRUTTA',122,131,212,53,paper)
               type('F R E S C A',121,189,173,27,paper)
            }else{
               for(let j=0;j<21;j++){
                  const x=366+91*sin(j*2.108),y=127+91*cos(j*1.684)
                  disk(x,y,29,gold,17,j);disk(x,y-3,23,'#f7d271',12,j);disk(x,y,10,'#ae672f',7,j)
               }
               type('PASTA',132,76,212,62,umber);type('F R E S C A',132,141,173,26,black)
               type('FATTA A MANO',133,192,180,15,gold)
            }
            frame(7,7,498,242,1.88,gold)
         })
      }
      for(let i=0;i<6;i++)stages(k,function marketPosters(){stillLife(i)})
      stages(k,function counterCards(){
         const cards=['Pomodori','Pere','Arance','Prugne','Mortadella','Mozzarella','Prosciutto','Pecorino','Gelato','Pasticcini','Pasta fresca','Specialità']
         for(let [i,name] of cards.entries()){
            clip(i*128,1536,128,128,()=>{
               rect(0,0,128,128,'#272821')
               frame(4,4,120,120,2,'#d9c092')
               type('E A T A L Y',64,21,93,11,'#d1c5a7','Arial',700)
               type(name,64,49,111,22,'#efe8d8','Georgia',600)
               line(16,67,112,67,.9,'#dddabc')
               type('$'+(2+i*7%9)+'.90',64,89,78,24,'#fbebcf')
               type(i===8?'PICCOLO':i<8?'PER  LB':'FATTO  A  MANO',64,111,96,10,'#c9b288','Arial')
            })
         }
      })
      // Secondary merchandising. A dark vineyard poster for the reverse of
      // the wine racks, a restrained wine list and a fresh-market price board.
      stages(k,function vintage(){
         clip(0,1280,512,256,()=>{
            rect(0,0,512,256,'#352a22');frame(6,6,500,244,2,'#b88743')
            type('VINI  D’ITALIA',203,58,319,42,'#f4dfaf','Georgia',600)
            type('TOSCANA    •    VENETO    •    SICILIA',203,95,314,14,'#cfac71')
            disk(242,161,44,'#d8b880')
            for(let y=0;y<4;y++){
               for(let x=9;x<503;x++){
                  const v=128+y*24+(13+y*2)*sin(x*.016+y*3.245)
                  rect(x,v,1,244-v,['#c3a97c','#ad7648','#8b4b2c','#673d30'][y])
               }
            }
            for(let i=0;i<11;i++){
               const x=61+i*14,v=149+15*sin(x*.016+3.245)
               disk(x,v-13,4.1,'#3b432f',17,-.017)
            }
            rect(363,81,56,118,'#1c201a')
            disk(391,82,28,'#1c201a',19)
            rect(379,31,24,38,'#1c201a');rect(378,24,26,25,'#8b3224')
            rect(366,106,50,62,'#e7d0a2')
            type('VINO',391,129,43,15,umber);disk(391,150,8,'#902f22')
            for(let i=0;i<33;i++)disk(430+sin(1.78*i)*27,175+cos(i*.754)*27+i*.774,10,i%2?'#582c46':'#814353',11)
            disk(438,152,27,'#698035',10,.53)
         })
      })
      stages(k,function bottlePrices(){
         clip(512,1280,512,256,()=>{
            rect(0,0,512,256,'#24302e')
            frame(7,7,498,242,2,'#947943')
            type('AL CALICE  /  BY THE GLASS',256,39,436,24,'#ffe7af')
            type('ROSSI',117,79,130,17,'#c49372')
            type('BIANCHI',385,79,131,17,'#c49372')
            line(253,69,253,228,1,'#8b8159')
            const wines=['Barbera d’Alba','Etna Rosso','Bardolino','Montepulciano','Sangiovese','Orvieto','Arneis','Pecorino','Lugana','Passerina']
            for(let i=0;i<wines.length;i++){
               const x=i<5?100:344,y=105+i%5*26
               type(wines[i],x,y,137,16,paper)
               line(x+79,y,x+92,y,1,'#ada577')
               type(String(11+(i*13)%7),x+111,y,26,15,'#ead69a')
            }
         })
         clip(1024,1280,512,256,()=>{
            rect(0,0,512,256,'#f1ecd8')
            frame(6,6,500,244,2,'#566c44')
            type('IL  MERCATO',256,42,335,32,'#8e3228')
            type('FRESH   •   LOCAL   •   SEASONAL',256,79,326,16,'#524229')
            for(let i=0;i<4;i++){
               const x=76+i*119
               const fruit=['Pomodori','Limoni','Basilico','Arance']
               disk(x,147,37,['#aa3923','#e8bc42','#778c36','#df8020'][i],i===1?42:36,-.258)
               disk(x+16,114,18,'#587135',8,-.372)
               type(fruit[i],x,210,105,17,'#50421f')
            }
         })
      })
   })
   const goods=sheet(k,1024,512,g=>{
      const {rect,disk,line,frame,type,clip}=artist(g)
      const tones=['#99352b','#3a593c','#a47333','#23425b','#753a35','#6a6840','#7b6547','#422e28']
      for(let row=0;row<4;row++)stages(k,function printGroceries(){
         for(let j=0;j<8;j++){
            const i=j+row*8,dark=tones[(i*3+row)%8],paper=i%3?'#f0e7cf':'#fcf5de'
            clip(j*128,row*128,128,128,()=>{
               const invert=(j+row)%3===1&&row!==1
               rect(0,0,128,128,invert?dark:paper)
               if(invert){
                  rect(22,27,84,76,paper)
                  frame(25,30,78,70,1,'#bb914b')
               }
               rect(0,0,128,24,dark);rect(0,105,128,23,dark)
               frame(5,5,118,118,1,'#cc9e4e')
               if(!invert)frame(9,29,110,71,1,dark)
               type('I T A L I A',64,15,82,11,paper)
               disk(64,46,12,dark);disk(64,46,8,'#dba553')
               for(let y of [-1,1]){
                  line(64+y*14,46,64+y*42,46,1,dark)
                  disk(64+y*19,44,7,dark,2,.23*y)
               }
               type(packNames[i],64,73,102,24,dark,'Georgia',600)
               type('S E L E Z I O N E',64,91,78,9,dark)
               type(row===1?'750 ML':row===2?'250 ML':'500 G',64,116,77,11,paper)
               for(let i=0;i<79;i++)disk(random()*128,random()*128,.544,'#51321437')
            })
         }
      })
   })
   const noise=sheet(k,256,256,g=>{
      const field=Float32Array.from({length:256*256},random)
      const img=g.createImageData(256,256)
      function n(x,y,s){
         const j=floor(y),i=floor(x),a=(j&(s-1))*256,b=((j+1)&(s-1))*256,c=i&(s-1),d=(i+1)&(s-1)
         x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
         return (1-y)*(field[a+c]*(1-x)+field[a+d]*x)+y*(field[b+c]*(1-x)+field[b+d]*x)
      }
      for(let start=0;start<256;start+=16)stages(k,function terrestrialGrain(){
         for(let y=start;y<start+16;y++)for(let x=0;x<256;x++){
            const u=x/256,v=y/256,j=4*(x+y*256)
            const large=n(u*4,v*4,4),waves=n(u*8,v*8,8),small=n(u*32,v*32,32)
            const f=large*.361+waves*.12+small*.026
            const vein=n((u+f)*8,(v-f)*8,8)
            const chips=n(u*128,v*128,128)
            img.data[j]=114+54*(large-.5)+47*(waves-.5)+61*(vein-.5)+40*(small-.5)+24*(random()-.5)+57*max(0,1-abs(vein-.55)*16)
            img.data[j+1]=138+39*sin((u*6+v*12+f*2.731)*tau)+44*(large-.5)+34*(small-.5)+21*(random()-.5)
            img.data[j+2]=119+65*(chips-.5)+41*(small-.5)+48*(random()-.5)+(chips>.823?74:chips<.178?-54:0)
            img.data[j+3]=255
         }
         if(start===240)g.putImageData(img,0,0)
      })
   })
   noise.colorSpace=T.NoColorSpace;noise.wrapS=noise.wrapT=T.RepeatWrapping
   return {words,goods,noise}
}
// Diffuse light and contact at floor level. This small room-space map
// is built once with the same transforms as the counters. It also holds
// the warm pools reflected in the polished aggregate.
function illumination(k){
   const map=sheet(k,768,512,g=>{
      g.scale(8,8);g.fillStyle='#4b4136';g.fillRect(0,0,96,64)
      function pool(x,z,w,d,color){
         g.save();g.translate(x,z);g.scale(w,d)
         const glow=g.createRadialGradient(0,0,.133,0,0,1)
         glow.addColorStop(0,color);glow.addColorStop(1,'rgba(0,0,0,0)')
         g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
      }
      stages(k,function daylight(){
         g.globalCompositeOperation='lighter'
         pool(44.1,27.93,14,15,'#514c49')
         pool(16.76,10.76,19,12,'#20414d')
         pool(40.17,49.51,13,9,'#232826')
         for(let q of doors)pool(q.x,q.z,6.87,9.42,'#7a99d5')
         g.globalCompositeOperation='source-over'
      })
      for(let j=0;j<stations.length;j+=16)stages(k,function spotlights(){
         g.globalCompositeOperation='lighter'
         for(let s of stations.slice(j,j+16)){
            if(s.name==='post')continue
            g.save();g.translate(s.x,s.z);g.rotate(-s.a)
            const fresh=s.name==='counter'||s.name==='coffee'||s.name==='produce'
            pool(0,0,s.w*.6+1.891,s.d*.77+1.97,fresh?'#805331':'#422818')
            if(fresh)pool(0,.731,s.w*.653,2.754,'#3c2617')
            g.restore()
         }
         g.globalCompositeOperation='source-over'
      })
      stages(k,function contactWalls(){
         g.strokeStyle='#180e0a33'
         g.beginPath();for(let p of plan)g.lineTo(...p);g.closePath()
         for(let width of [.267,.687,1.19]){g.lineWidth=width;g.stroke()}
      })
      for(let j=0;j<stations.length;j+=16)stages(k,function contactStock(){
         for(let s of stations.slice(j,j+16)){
            g.save();g.translate(s.x,s.z);g.rotate(-s.a)
            const W=s.w,D=s.d
            if(s.name==='high'||s.name==='table'){
               pool(0,0,W*.974,D*.771,'#160e08cc')
            }else{
               g.fillStyle='#0f0d0c22'
               for(let pad of [1.185,.744,.458,.26,.131,.074,.0]){
                  g.fillRect(-.5*(W+pad),-.5*(D+pad),W+pad,D+pad)
               }
            }
            g.restore()
         }
      })
   })
   map.colorSpace=k.T.NoColorSpace
   return map
}
function fitMaterials(k){
   const b=bank(k)
   if(b.hall)return b.hall
   const {T}=k,inv=k.frame().clone().invert(),maps=marketGraphics(k),field=illumination(k)
   function finish(instanced){
      const m=new T.MeshBasicMaterial({map:maps.noise,vertexColors:!instanced})
      m.name=instanced?'Mercato · groceries':'Mercato · finishes';m.userData.noShadow=true
      m.customProgramCacheKey=()=>instanced?'Grocery-v1':'Counter-v1'
      m.onBeforeCompile=p=>{
         p.uniforms.eatLocal={value:inv}
         p.uniforms.eatLight={value:field}
         p.uniforms.eatStock={value:maps.goods}
         const head='uniform mat4 eatLocal; varying vec3 eatP; varying vec3 eatN; varying vec2 eatKind; varying vec2 packUV;\n'
         p.vertexShader=head+'#ifdef USE_INSTANCING\n attribute vec2 aisleLabel;\n#endif\n'+p.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            vec4 room=vec4(position,1.);
            vec3 axis=normal;
            packUV=uv;
            #ifdef USE_INSTANCING
             room=instanceMatrix*room;
             mat3 scaleDir=mat3(instanceMatrix);
             axis=scaleDir*(normal/max(vec3(.000001),vec3(dot(scaleDir[0],scaleDir[0]),dot(scaleDir[1],scaleDir[1]),dot(scaleDir[2],scaleDir[2]))));
             eatKind=aisleLabel;
             if(aisleLabel.x==13.)packUV.y=position.y+.5;
            #else
             eatKind=vec2(uv.x,-1.);
            #endif
            eatN=mat3(eatLocal*modelMatrix)*axis;
            eatP=(eatLocal*modelMatrix*room).xyz;`)
         p.fragmentShader=head+'uniform sampler2D eatLight; uniform sampler2D eatStock;\n'+p.fragmentShader
           .replace('#include <map_fragment>','').replace('#include <opaque_fragment>',`
            vec3 p=eatP,n=normalize(eatN),eye=(eatLocal*vec4(cameraPosition,1.)).xyz;
            vec3 view=normalize(p-eye),r=reflect(view,n);
            float mode=floor(eatKind.x+.5);
            vec3 tint=outgoingLight;
            // Labelled packaging, laid out in rows by department.
            if(eatKind.y>=-.1){
               float style=floor(eatKind.y+.5);
               vec2 offset=vec2(mod(style,8.),3.-floor(style*.125));
               vec2 faceUV=packUV;
               float whiteInk=1.;
               if(mode==13.){
                  float foot=.094+.032*mod(style,3.);
                  faceUV=vec2(fract(2.*packUV.x),(packUV.y-foot)*2.547);
                  whiteInk=step(.014,faceUV.y)*step(faceUV.y,.978);
                  vec3 capsule=mod(style,2.)>.5?vec3(.303,.031,.016):vec3(.493,.309,.116);
                  tint=mix(tint,capsule,smoothstep(.821,.842,packUV.y));
               }
               faceUV=offset+clamp(faceUV,.015,.985);
               vec3 pack=texture2D(eatStock,faceUV*vec2(.125,.25)).rgb;
               tint=mix(tint,pack,whiteInk*.985);
            }
            vec2 st=abs(n.y)>.674?p.xz:vec2(abs(n.x)>.7?p.z:p.x,p.y);
            vec2 macroUV=st*.283;
            vec3 grain=texture2D(map,st*.629).rgb;
            vec3 cloud=texture2D(map,macroUV).rgb;
            vec3 pigment=texture2D(map,st*vec2(.54,2.047)).rgb;
            vec3 field=texture2D(eatLight,vec2(p.x/96.,1.-p.z/64.)).rgb;
            float contact=smoothstep(.017,.851,p.y);
            vec3 spill=mix(field,vec3(.491,.427,.36),.747*contact);
            vec2 poolOffset=abs(fract((p.xz+vec2(2.,1.971))/vec2(4.,3.942))-.5);
            float cone=1.-smoothstep(.04,.634,length(poolOffset));
            float spots=(.172+.357*cone)*contact;
            vec3 fill=spill*(.791+.442*n.y)+vec3(1.,.832,.635)*spots;
            fill*=.951+.103*n.x-.082*n.z;
            float glint=1.-smoothstep(.008,.151,abs(dot(r,normalize(vec3(-.163,.914,-.477)))-1.));
            float edge=pow(1.-min(1.,abs(dot(n,view))),4.);
            vec3 lightColor=vec3(1.,.854,.641);
            float sheen=.0;
            if(mode==1.){ // Veined marble and travertine.
               float vein=1.-smoothstep(.013,.039,abs(.527-cloud.g*.414-grain.r*.586));
               tint*=.318+.684*grain.r+.748*cloud.r+.119*pigment.b-.073*vein;
               sheen=.061;
            }else if(mode==2.||mode==10.){ // Timber, with the grain turned on vertical elements.
               vec2 u=mode==10.?st.yx:st;
               float fibers=texture2D(map,u*vec2(.226,3.461)).g;
               tint*=.587+.32*cloud.r+.427*fibers+.201*grain.g;
               sheen=.031;
            }else if(mode==3.||mode==13.){ // Satin and bottle glass.
               float brush=texture2D(map,st*vec2(.313,6.751)).g;
               float streak=1.-smoothstep(.014,.138,abs(fract((r.x-r.z)*1.34+.189)-.5));
               float horizon=1.-smoothstep(.0,.118,abs(r.y-.254));
               tint*=.631+.43*brush+.644*streak+.521*horizon+.438*edge;
               sheen=mode==3.?.343:.225;
            }else if(mode==4.){ // Small glazed tiles.
               vec2 u=st*vec2(9.607,19.214);
               u.x+=.5*mod(floor(u.y),2.);
               vec2 gaps=abs(fract(u+.5)-.5);
               float seam=1.-smoothstep(.011,.062,min(gaps.x,gaps.y));
               tint*=1.-.312*seam*(1.-smoothstep(8.,21.,length(eye-p)));
               sheen=.107;
            }else if(mode==5.){
               fill=vec3(2.527,2.134,1.734);
            }else if(mode==6.){ // Aggregate floor and fine expansion strips.
               vec2 seam=abs(fract(p.xz/2.114+.5)-.5)*2.114;
               float joint=1.-smoothstep(.001,.011,min(seam.x,seam.y));
               float closeUp=1.-smoothstep(9.,19.,length(p-eye));
               tint*=.461+.817*grain.b+.242*cloud.r+.086*grain.g;
               tint=mix(tint,vec3(.158,.146,.131),joint*.574*closeUp);
               vec2 broad=p.xz+r.xz*4.011/max(.041,r.y);
               vec2 oblique=p.xz+r.xz*1.296/max(.041,r.y);
               vec3 image=texture2D(eatLight,clamp(vec2(oblique.x/96.,1.-oblique.y/64.),.002,.998)).rgb;
               vec2 bulb=abs(fract((broad+vec2(2.,1.971))/vec2(4.,3.942))-.5);
               float pool=1.-smoothstep(.0,.143,length(bulb));
               vec2 piazza=p.xz+r.xz*2.211/max(.06,r.y)-vec2(44.378,28.607);
               piazza.y-=clamp(floor(piazza.y/1.566+.5),-1.,1.)*1.566;
               float lights=1.-smoothstep(.187,.825,length(piazza));
               float ceilingRim=1.-smoothstep(.003,.138,abs(fract((broad.y-.392)/4.816)-.5));
               float polish=(.046+.179*edge)*smoothstep(.0,.19,r.y);
               tint+=polish*(image+(.674*pool+1.934*lights+.154*ceilingRim)*lightColor)*(.57+.71*grain.b);
               sheen=.099;
            }else if(mode==7.){
               tint*=.87+.221*pigment.g;
            }else if(mode==8.){ // White roof structure and suspended rails.
               fill*=.68+.263*cone+.107*n.y;
               tint*=.889+.226*grain.r;
            }else if(mode==9.){
               float stripe=smoothstep(.48,.52,fract((p.x+p.z)*8.09));
               tint=mix(tint,vec3(.776,.747,.63),stripe*.938);
            }else if(mode==11.){
               fill=vec3(1.608,1.352,1.123);
            }else if(mode==12.){
               fill*=1.071+.37*n.y;
               tint*=.738+.457*grain.b+.134*cloud.r;
               sheen=.087;
            }else tint*=.973+.057*grain.b;
            if(mode<8.||mode>9.)fill+=vec3(.351,.267,.161)*contact*(1.-smoothstep(.36,1.237,abs(p.y-1.212)));
            float bulb=1.-smoothstep(.0,.057,min(abs(r.y-.338),abs(r.y-.45)));
            outgoingLight=tint*fill+lightColor*(.043+.654*glint+.467*edge+.148*bulb)*sheen;
            #include <opaque_fragment>`)
      }
      return m
   }
   const ice=new T.MeshBasicMaterial({color:0xe7fcff,transparent:true,depthWrite:false,opacity:.123,side:T.DoubleSide})
   ice.forceSinglePass=true;ice.userData.noShadow=true
   ice.customProgramCacheKey=()=>'Eataly-ice1'
   ice.onBeforeCompile=p=>{
      const head='varying vec3 iceLoc; varying vec3 iceN;\n'
      p.vertexShader=head+p.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         iceLoc=(modelMatrix*vec4(position,1.)).xyz;
         iceN=mat3(modelMatrix)*normal;`)
      p.fragmentShader=head+p.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 e=normalize(iceLoc-cameraPosition),n=normalize(iceN);
         vec3 r=reflect(e,n);
         float rim=pow(1.-min(1.,abs(dot(e,n))),4.);
         float flare=1.-smoothstep(.0,.05,abs(fract((r.x+r.y+r.z)*1.783)-.5));
         diffuseColor.a=.067+.41*rim+.096*flare;
         outgoingLight=vec3(.474,.514,.526)+vec3(.951,.829,.642)*flare;
         #include <opaque_fragment>`)
   }
   const print=new T.MeshBasicMaterial({map:maps.words});print.userData.noShadow=true
   const m={mat:finish(false),stock:finish(true),ice,print}
   stages(k,function publishStock(){b.hall=m})
   return m
}
// Static joinery and hardware share one interleaved material. Bottles,
// boxes and loose fruit are instanced by shape. Nothing allocates a mesh
// per article. Instance transforms use the same active frame as k.add.
function kitchen(k,m){
   const {T}=k,G=k.group,M=new T.Matrix4(),color=new T.Color()
   const e=new T.Euler(),q=new T.Quaternion()
   const point=new T.Vector3(),scale=point.clone(),v=point.clone(),up=new T.Vector3(0,1,0)
   const {geo,quad,plane}=geometry(k),unit=new T.BoxGeometry(1,1,1),cyl=new Map()
   const room=k.frame().clone().invert(),goods=new Map(),pose=(x,y,z,w,h,d,yaw,tip,lean)=>{
      if(yaw||tip||lean)return M.compose(point.set(x,y,z),q.setFromEuler(e.set(tip,yaw,lean,'YXZ')),scale.set(w,h,d))
      return M.makeScale(w,h,d).setPosition(x,y,z)
   }
   function pigment(g,c,kind){
      let col=g.attributes.color
      const {uv,position:p}=g.attributes
      if(!col)g.setAttribute('color',col=new T.BufferAttribute(new Float32Array(p.count*3),3))
      color.set(c)
      for(let j=0;j<p.count;j++){
          col.setXYZ(j,color.r,color.g,color.b)
          uv.setX(j,kind)
      }
   }
   function B(x,y,z,w,h,d,c,kind=0,yaw=0,tip=0,lean=0){
      pigment(unit,c,kind)
      k.add(unit,m.mat,pose(x,y,z,w,h,d,yaw,tip,lean))
   }
   function R(x,y,z,X,Y,Z,r,c,kind=0,n=7){
      const l=v.set(X-x,Y-y,Z-z).length()
      if(l<.0001)return
      let g=cyl.get(n)
      if(!g)cyl.set(n,g=new T.CylinderGeometry(1,1,1,n))
      pigment(g,c,kind)
      const mat=M.compose(point.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,v.normalize()),scale.set(r,l,r))
      k.add(g,m.mat,mat)
   }
   function Q(a,b,c,d,t,kind=0){
      pigment(geo,t,kind)
      quad(a,b,c,d,m.mat,kind,kind)
   }
   function sign(label,x,y,z,w,h,a=0){
      const i=namesInside.indexOf(label),j=i%4*384,r=floor(i/4)*76
      if(i<0||i>=40)return
      G(x,y,z,a,()=>plane(0,0,0,w,h,m.print,(j+1)/1536,(j+383)/1536,1-(r+75)/1664,1-(r+1)/1664))
   }
   function poster(i,x,y,z,w,h,a=0){
      const j=i%3*512,r=768+floor(i/3)*256
      G(x,y,z,a,()=>plane(0,0,0,w,h,m.print,(j+1)/1536,(j+511)/1536,1-(r+255)/1664,1-(r+1)/1664))
   }
   function ticket(i,x,y,z,w,h){
      const pt=(u,t)=>[x+u*w/2,y+t*h*cos(.197)/2,z-t*h*sin(.197)/2+.012]
      quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),m.print,(128*i+1)/1536,(128*i+127)/1536,1/1664,127/1664)
   }
   function glass(a,b,c,d){quad(a,b,c,d,m.ice)}
   function stock(form,x,y,z,w,h,d,c,label=-1,yaw=0,tip=0,lean=0,kind=0){
      const mat=k.frame().clone().multiply(pose(x,y,z,w,h,d,yaw,tip,lean))
      const p=point.setFromMatrixPosition(mat).applyMatrix4(room)
      const sector=p.z>43?0:p.x>54?1:p.x>34?2:p.z>18?3:4
      const key=form+sector
      let bin=goods.get(key)
      if(!bin)goods.set(key,bin={form,sector,items:[]})
      bin.items.push([mat,c,kind,label])
   }
   function bottle(x,y,z,h,label,c,w=.254*h,yaw=0){
      stock('bottle',x,y+h*.5,z,w,h,w,c,label,yaw,0,0,13)
   }
   function fruit(x,y,z,w,h,d,c,yaw=0,tilt=0,lean=0,select=false){
      stock(select?'produce':'fruit',x,y,z,w,h,d,c,-1,yaw,tilt,lean,12)
   }
   function ring(x,y,z,w,h,d,c,kind=0,yaw=0,tilt=0,lean=0){
      stock('round',x,y,z,w,h,d,c,-1,yaw,tilt,lean,kind)
   }
   function publish(){
      // Separate sight lines from the two street fronts. A shopper in
      // the café cannot see the till banks or the shelves behind them.
      // Keep the base joinery for distant rows and only submit stock for
      // visible wings, so ordinary street views avoid the bulk of the work.
      const eye=new T.Vector3()
      function visible(camera,id){
         const {x,y,z}=eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(room)
         if(y>6.6||x<0||z<0||y<-.527)return false
         if(z>60.721)return z<82&&x>9&&x<72&&(id===0||id===2&&z<69)
         if(x>88.831||x>86.537&&z<17.44)return id===1&&x<104&&z>2&&z<35
         if(z>29&&(x<15.78||x>54.41)||z<13&&x>48.019)return false
         switch(id){
            case 0:return z>13&&x>8&&x<56
            case 1:return x>28&&z<37
            case 2:return true
            case 3:return x<61&&z<43.218
            case 4:return x<56&&z<38
         }
      }
      for(const {form,sector,items} of goods.values())stages(k,function shelf(){
         let g
         if(form==='round')g=new T.CylinderGeometry(.5,.5,1,k.eco?6:9)
         else if(form==='produce')g=new T.SphereGeometry(.5,k.eco?6:9,k.eco?4:6)
         else if(form==='fruit')g=new T.SphereGeometry(.5,k.eco?5:7,k.eco?3:4)
         else if(form==='bottle'||form==='salame'){
            const profile=form==='bottle'?[[.5,-.5],[.5,.096],[.223,.246],[.223,.5],[0,.5]]:
              [[0,-.5],[.408,-.451],[.50,-.107],[.431,.327],[.108,.49],[0,.5]]
            g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),k.eco?5:7)
         }else g=new T.BoxGeometry(1,1,1)
         const labels=new T.InstancedBufferAttribute(new Float32Array(items.length*2),2)
         g.setAttribute('aisleLabel',labels)
         const mesh=new T.InstancedMesh(g,m.stock,items.length)
         mesh.name='Eataly · '+form+' '+sector
         mesh.onBeforeRender=(_renderer,_scene,camera)=>g.setDrawRange(0,visible(camera,sector)?Infinity:0)
         for(let j=0;j<items.length;j++){
            const [pose,c,kind,label]=items[j]
            mesh.setMatrixAt(j,pose);mesh.setColorAt(j,color.set(c));labels.setXY(j,kind,label)
         }
         items.length=0
         g.addEventListener('dispose',()=>mesh.dispose())
         k.parent.add(mesh)
      })
      goods.clear();geo.dispose();unit.dispose();for(let g of cyl.values())g.dispose()
   }
   return {B,R,G,Q,glass,sign,poster,ticket,stock,bottle,fruit,ring,publish}
}
function architecture(k,j){
   const {B,Q,R,G,sign,poster,ring,glass}=j,{T}=k
   const top=5.722,paint=0xe6dcd0,clay=0xc6925f
   stages(k,function terrazzo(){
      const outline=plan.map(p=>new T.Vector2(...p))
      for(let [a,b,c] of T.ShapeUtils.triangulateShape(outline,[])){
          const p=t=>[plan[t][0],deck,plan[t][1]],q=t=>[plan[t][0],top,plan[t][1]]
          const d=p(a),h=q(a)
          Q(p(c),p(b),d,d,0x989185,flooring)
          Q(q(b),q(c),h,h,0xf4ecdf,ceiling)
      }
   })
   function frame(w,h,style){
      B(0,(h+deck)*.5,-.074,w,h-deck,.146,paint,ceiling)
      B(0,.185,.017,w,.276,.081,0x6b5041,stone)
      B(0,2.947,.043,w,.119,.122,0xad9676,wood)
      B(0,4.588,.071,w,.126,.213,bone,stone)
      if(style){
         B(0,1.535,.011,w,2.474,.038,style===1?tile:0xdac199,style===1?ceramic:stone)
         const n=floor(w/5.671)
         for(let i=0;i<n;i++){
            const x=w*((i+.5)/n-.5)
            B(x,3.742,.121,2.718,1.331,.131,brown,wood)
            poster((style+2*i)%6,x,3.742,.198,2.646,1.267)
         }
      }
   }
   for(let i=0;i<plan.length;i++){
      if(i===8||i===9||i===20)continue
      const [a,b]=plan[i],[c,d]=plan[(i+1)%plan.length]
      const w=hypot(c-a,d-b)
      stages(k,function walls(){
         G((a+c)*.5,0,(b+d)*.5,atan2(b-d,c-a),()=>frame(w,top,w>5?i%2+1:0))
      })
   }
   for(const o of doors.concat(bay(0,5)))stages(k,function doorsInside(){
      G(o.x,0,o.z,o.a,()=>{
         if(!o.id){
            G(0,0,-1.316,PI,()=>frame(o.w,top,1))
            for(let s of pair)B(s*(o.w/2-.059),2.851,-.686,.111,5.689,1.379,paint,ceiling)
            return
         }
         const w=o.w*.728
         B(0,4.283,-.49,o.w,2.949,.264,bone,stone)
         B(0,2.943,-.684,o.w,.176,.287,walnut,wood)
         B(0,3.352,-.663,.641,.269,.118,0x5c2419)
         B(0,3.342,-.732,.566,.167,.023,0xd23b26,light)
         for(let s of pair){
            const u=s*(o.w+w)*.25
            B(u,1.427,-.672,(o.w-w)*.5,2.858,.529,tan,stone)
            B(u,1.491,-.932,(o.w-w)*.457,2.794,.109,limestone,stone)
            B(u,.193,-1.017,(o.w-w)*.479,.278,.107,bronze,metal)
         }
         const L=o.r+.091,W=w*.494
         if(o!==south){
            for(let s of pair){
               const x=s*(W+L)/2
               B(x,.296,-.338,W-L,.182,.28,iron)
               if(o===caffe||o===gelato){
                  B(x,1.708,-.467,(W-L)*.763,1.988,.05,bronze,wood)
                  poster(o===caffe?1:2,x,1.692,-.501,(W-L)*.714,1.811,PI)
               }
            }
         }
         B(0,.067,-1.124,2*o.r+.142,.009,1.854,0x574941,fabric)
         for(let t=0;t<(k.eco?5:18);t++)B(0,.074,-.361-t*(k.eco?.309:.093),2*o.r,.003,.016,ash,metal)
      })
   })
   // Distinct rows laid out across each arm of the market. Long white
   // steelwork against the timber rails and exposed lamp cylinders.
   const bays=[[1.406,40.302,1.78,7.891],[1.421,47.481,7.988,13.824],[1.51,87.16,13.979,22.771],
      [1.471,53.901,22.917,27.516],[20.136,53.952,27.737,46.412],[29.471,55.71,46.608,60.394]]
   for(const [x,X,z,Z] of bays)stages(k,function trusses(){
      const length=X-x,span=Z-z
      for(let v=z+.253;v<Z;v+=4.816){
          B(x+length/2,5.503,v,length,.427,.246,white,ceiling)
          B(x+length/2,5.286,v,length,.072,.316,limestone,ceiling)
          B(x+length/2,5.004,v+.372,length,.056,.073,iron,metal)
          if(!k.eco)R(x,5.373,v+.971,X,5.373,v+.971,.188,zinc,metal,12)
          for(let u=x+.494;u<X;u+=2.221){
             B(u,5.219,v+.372,.043,.369,.043,zinc,metal)
             const t=sin(u*5.79)*.463
             ring(u,4.872,v+.376,.134,.224,.134,ink,metal,0,t)
             ring(u,4.759,v+.376-.109*t,.113,.024,.113,bone,light,0,t)
          }
      }
      for(let u=x+.182;u<X;u+=7.073){
         B(u,5.49,z+span/2,.284,.393,span,cream,ceiling)
         if(!k.eco)B(u+.611,5.211,z+span/2,.081,.086,span,white,metal)
      }
   })
   // Bevelled, veined column casings. The taller rectangular capitals
   // carry the lowered plaster arches above the standing tables.
   for(let [x,z] of columns)stages(k,function columns(){
      const piazza=x>35&&x<54&&z>=21&&z<47
      const c=piazza?0xcda173:0xe2d3bd
      G(x,0,z,0,()=>{
         B(0,2.852,0,.683,5.704,.682,c,stone)
         B(0,.278,0,.785,.454,.787,0x997756,stone)
         B(0,.512,0,.762,.065,.766,bronze,metal)
         B(0,4.394,0,.759,.136,.762,limestone,stone)
         B(0,4.526,0,.867,.143,.869,tile,stone)
         B(0,5.132,0,.981,1.053,.984,paint,ceiling)
         for(let s of pair)for(let t of pair)
            B(s*.332,2.426,t*.331,.044,3.807,.043,piazza?0xc89d63:tan,metal)
      })
   })
   function arcade(x1,x2,z){
      const r=(x2-x1)/2-.346,X=(x1+x2)/2,rise=1.611,n=k.eco?12:23
      const y=3.416,d=.338
      function p(a,t,b=0){return [X+(r+b)*cos(a),y+(rise+b)*sin(a),z+t]}
      for(let i=0;i<n;i++){
         const a=i*PI/n,b=(i+1)*PI/n
         Q(p(a,d),p(b,d),p(b,-d),p(a,-d),cream,stone)
         for(let s of pair){
            const p1=s===1?b:a,p2=s===1?a:b
            const l=p(p1,d*s),r=p(p2,d*s)
            Q(l,r,[r[0],5.688,r[2]],[l[0],5.688,l[2]],tile,stone)
            Q(p(p1,(d+.048)*s),p(p2,(d+.048)*s),p(p2,(d+.048)*s,.128),p(p1,(d+.048)*s,.128),i%2?bone:cream,stone)
         }
      }
      for(let s of pair)B(X+s*(r+.26),3.418,z,.807,.129,.822,cream,stone)
   }
   stages(k,function vaults(){
      for(let [x,X,z] of [[35.631,44.455,21.497],[44.455,53.411,21.497],[36.075,44.455,36.531],[44.455,52.981,36.531]])
          arcade(x,X,z)
      B(48.627,4.171,37.105,7.631,1.844,.071,cream,fabric)
      poster(0,48.626,4.171,37.157,7.535,1.776)
      sign('LA PIAZZA',48.625,4.171,37.058,6.801,1.452,PI)
      for(let t of pair)B(48.627,4.175+t*.913,37.109,7.657,.044,.101,walnut,wood)
      B(44.371,4.706,28.669,10.69,.354,10.552,cream,ceiling)
      for(let t of pair){
         B(44.371+5.082*t,4.568,28.669,.282,.321,10.59,gold,wood)
         B(44.371,4.561,28.669+5.124*t,10.577,.323,.279,gold,wood)
      }
      for(let x=0;x<6;x++)for(let z=0;z<6;z++)ring(40.269+x*1.619,4.497,24.623+z*1.606,.104,.067,.104,bone,light)
      for(let n=0;n<16;n++){
         const a=n*tau/16
         const x=44.371+3.221*cos(a),z=28.669+3.114*sin(a),y=3.641+.412*cos(3*a)
         B(x,(4.578+y)/2,z,.014,4.578-y,.014,bronze,metal)
         ring(x,y,z,.835+n%3*.096,.031,.814,[0x933922,0x3e7890,0x8f9732,0xc29427][n%4],fabric,0,.107*cos(a),.134*sin(a))
      }
   })
   stages(k,function wayfinding(){
      for(let [text,x,y,z,a] of [['23rd STREET   →',40.641,3.372,41.121,PI],['←   FIFTH AVENUE',52.471,3.282,18.322,-PI/2],['IL MERCATO',24.102,3.613,25.316,0],['LA PIAZZA',44.409,3.194,31.376,0],['LA PIAZZA',44.349,3.137,25.768,PI],['EATALY',45.44,3.339,51.058,0]]){
         G(x,y,z,a,()=>{
            B(0,0,0,3.245,.712,.092,brown,wood)
            for(let s of pair)B(s*1.221,(5.32-y)/2,0,.027,5.32-y,.027,iron,metal)
            sign(text,0,0,.053,3.167,.636)
            sign(text.includes('→')||text.includes('←')?'EATALY':text,0,0,-.053,3.167,.636,PI)
         })
      }
   })
}
// One station per call. A shared deterministic stream keeps the racks
// dressed identically when returning to the hall after a long flight.
function furnish(k,j,s,seed){
   const {x,z,w,a,name,style,label}=s,{B,G,R,Q,sign,poster,ticket,glass,stock,fruit,ring,bottle}=j
   const d=name==='island'?1.442:s.d
   const W=w/2,D=d/2,r=k.rng(9417363+seed*3571),eco=k.eco
   const pick=colors=>colors[floor(r()*colors.length)]
   const wineColors=[0x354229,0x49412e,0x432118,0x591f1a,0x363923,0x191f19,0x432c25]
   const relish=[0x97632c,0xc6964d,0x77703a,0xb34226,0x50642b,0x2d4231]
   const porcelain=[0xe6e4d9,bone,0x96a8b1,rust,olive,0x657789,tan]
   const produce=[[0x982b17,0xd24023,0xed6d27,0xb11e15],[0x629027,0xa3a42d,0x7c921f,0x3c5e28],
      [0xe9a529,0xfdc74f,0xe28912,0xeb8522],[0x95352d,0x923128,0x811b22,0x7a2a30],
      [0x3f2331,0x634434,0x501c23,0x632937],[0x477032,0x6b8825,0x778d38,0x53602a]]
   const cheese=[0xe9be68,0xeed597,0xf1deab,0xdaa353,0xe6c38a,0xc3904f]
   const pastries=[0xd9ae68,0xefce86,0x984c28,0xb4733d,0xc8935c,0xcc873f]
   const meat=[0xb84937,0xc98369,0x96251c,0xaa3c2e,0xbd4e42,0xce674b]
   const cold=[0xc69678,0xd58358,0xe6834a,0xd09263,0x8a8481,0xe3cdaf,0x837763,0x78756e]
   const straw=[0xa37442,0x734533,0x835532,0x9d623b,0x71402e]
   function lamp(x,z,y,r=.332,h=.297){
      B(x,(5.158+y)/2,z,.022,5.158-y,.023,iron,metal)
      ring(x,y+h*.517,z,r*.245,.082,r*.245,bronze,metal)
      ring(x,y,z,r*2,h,r*2,bone,screen)
      ring(x,y-h*.49,z,r*1.918,h*.063,r*1.918,creamLight,light)
      ring(x,y-h*.427,z,r*2.018,.017,r*2.018,gold,metal)
   }
   function placard(l,x,y,z,w,h,reverse=false){
      B(x,y,z,w+.08,h+.086,.077,brown,wood)
      sign(l,x,y,z+.047,w,h)
      if(reverse)sign(l,x,y,z-.047,w,h,PI)
      for(let t of pair)B(x+t*w*.411,(5.29+y)*.5,z,.026,5.29-y,.022,iron,metal)
   }
   function tag(u,y,v,w=.142,h=.116,stem=.052,kind=style){
      B(u,y+h*.5+stem,v,w,h,.014,ink,normal,0,-.197)
      const index=name==='produce'?kind:style<6?3+style:style===10?10:style===8||style===6?9:11
      ticket(index,u,y+h*.5+stem,v,w*.952,h*.946)
      B(u,y+stem*.53,v,.016,stem+.014,.016,steel,metal)
   }
   function panel(c,material,y,h,slope=.0){
      B(0,y+h*.5,0,w-.083,h,d-.137,c,material)
      if(!eco){
         const n=ceil(w/.548)
         for(let i=1;i<n;i++)B((i/n-.5)*(w-.091),y+h*.5,D-.065,.019,h,.013,ash,metal)
      }
      B(0,y+.046,0,w-.044,.083,d-.106,zinc,metal)
      B(0,y+h+.038,0,w,.094,d,bone,stone)
      B(0,y+h-.036,D-.026,w-.008,.028,.047,gold,metal,0,slope)
   }
   function smallDrink(x,z,y,style){
      if(style%2){
         ring(x,y+.016,z,.137,.033,.137,bone,stone)
         ring(x,y+.066,z,.079,.081,.079,white)
         ring(x,y+.108,z,.067,.01,.067,0x4d2512)
      }else{
         ring(x,y+.009,z,.073,.017,.073,steel,metal)
         ring(x,y+.068,z,.012,.124,.012,tile,metal)
         fruit(x,y+.137,z,.069,.081,.069,style===0?0x752521:0xe8d39f)
      }
   }
   function stool(x,z,angle){
      G(x,0,z,angle,()=>{
         R(0,.786,0,0,.845,0,.1915,brown,wood,12)
         R(0,.761,0,0,.785,0,.189,steel,metal,12)
         for(let t of pair){
            const h=1.071
            R(.132*t,.096,.132,.116*t,h,.141,.015,steel,metal,5)
            R(.139*t,.074,-.137,.116*t,.755,-.117,.016,steel,metal,5)
            R(.127*t,.376,-.127,.127*t,.376,.13,.014,zinc,metal,5)
         }
         R(-.127,.351,-.126,.127,.351,-.126,.014,steel,metal,5)
         R(-.12,1.019,.142,.12,1.019,.142,.019,steel,metal,6)
         B(0,1.077,.147,.253,.062,.034,walnut,wood)
      })
   }
   function highTable(){
      ring(0,.108,0,.701,.091,.701,iron,metal)
      ring(0,.583,0,.089,1.008,.089,steel,metal)
      ring(0,1.116,0,1.196,.084,1.196,walnut,wood)
      ring(0,1.164,0,1.187,.027,1.187,bone,stone)
      for(let t of pair){
         const x=.336*t,z=.067*t
         ring(x,1.208,z,.278,.037,.278,white)
         ring(x,1.237,z,.191,.033,.191,cheese[floor(r()*6)])
         smallDrink(x+.077*t,z-.231*t,1.183,t>0?1:0)
      }
      bottle(.031,1.181,.033,.309,9,pick(wineColors))
      for(let t of pair)stool(t*.381,.411,t*.787)
      lamp(0,0,2.339,.423,.327)
   }
   function dining(){
      const y=.826,wide=1.175
      B(0,y-.041,0,wide,.083,.842,walnut,wood)
      B(0,y+.008,0,wide-.012,.021,.836,style%3?bone:tile,stone)
      for(let t of pair){
         for(let v of pair)B(.467*t,.414,.344*v,.05,.741,.048,iron,metal)
         G(0,0,t*.654,t<0?PI:0,()=>{
            const c=style%2?walnut:brown
            B(0,.461,0,.418,.063,.419,c,wood)
            B(0,.828,.191,.461,.109,.058,c,wood)
            for(let a of pair){
               B(a*.166,.467,.184,.042,.801,.043,c,timber)
               B(a*.166,.259,-.164,.041,.393,.044,iron,metal)
            }
            B(-.012,y+.026,-.406,.461,.009,.316,0xd9c4ab,fabric)
            ring(-.021,y+.05,-.406,.243,.031,.243,white)
            B(.151,y+.05,-.403,.022,.017,.207,steel,metal)
            smallDrink(-.286,-.503,y+.022,style)
         })
      }
      if(style%2)bottle(.401,y+.022,.017,.254,17,pick(relish))
      else {
         ring(-.427,y+.13,0,.108,.213,.108,olive,metal)
         for(let a=0;a<5;a++)fruit(-.427+r()*.112,y+.289+r()*.081,.099*(r()-.5),.071,.136,.057,leafTone(),a,0,.543-r())
      }
      if(style%2===0)lamp(0,0,2.273,.243,.191)
   }
   function leafTone(){return pick([0x82934c,0x5a773d,0x697a3d,0x647025])}
   function rack(){
      const booze=name==='wine'||style===7,isBox=!booze&&style!==3&&style!==5&&style!==4
      const two=name!=='wine'&&d>1.083&&x>21.67&&x<78.116&&z>3.94&&z<44
      const high=booze?2.346:style===6?1.927:two?1.758:2.106
      const rows=eco?4:5,step=(high-.146)/rows
      const c=booze?walnut:style===4?steel:oak,woodKind=style===4?metal:wood
      B(0,.155,0,w,.181,d,walnut,wood)
      B(0,(high+.238)/2,two?0:-.279,w-.127,high-.234,two?.093:d-.568,booze?0x5d3420:0x926f54,wood)
      const bays=max(1,floor(w/1.167))
      for(let i=0;i<=bays;i++){
         B((w-.063)*(i/bays-.5),high*.5+.112,0,.063,high-.114,d-.041,c,woodKind)
      }
      B(0,high+.077,0,w+.033,.154,d+.032,c,woodKind)
      if(!two){
         // A slatted, framed end panel faces the entrance on the wine
         // run. Smaller freestanding displays have their own return.
         B(0,high*.5+.103,-D+.019,w-.077,high-.234,.052,c,woodKind)
         for(let j=0;j<=bays;j++)B((w-.123)*(j/bays-.5),high*.5+.078,-D-.021,.05,high-.182,.044,bronze,timber)
         if(booze&&w>3.9||x>7&&x<23&&style===0){
            const posterNo=name==='wine'?(z<50?6:style===1&&z<56?7:6):style===7?6:5
            const h=booze?1.239:.846
            B(0,high*.577,-D-.068,2.13*h,h+.117,.076,brown,wood)
            B(0,high*.577,-D-.111,2.064*h,h+.053,.024,bright,metal)
            poster(posterNo,0,high*.577,-D-.133,2*h,h,PI)
            B(0,high*.577+h*.5+.124,-D-.11,h+.082,.041,.282,bronze,metal)
            B(0,high*.577+h*.5+.093,-D-.168,h,.025,.123,bone,light)
         }
      }
      for(let t of pair){
         const a=t*PI/2
         G((W+.012)*t,0,0,a,()=>{
            B(0,high*.514,0,d*.906,high-.347,.021,c,woodKind)
            const short=min(d*.774,.757)
            B(0,high*.683,.026,short+.082,short*.661,.051,brown,wood)
            poster(booze?6:style===2?1:style===4?3:5,0,high*.683,.064,short,short*.593)
         })
      }
      if(label){
         B(0,high+.342,D-.093,min(2.356,w-.102),.461,.126,tan,wood)
         sign(label,0,high+.34,D-.016,min(2.289,w-.148),.396)
      }
      if(name==='wine'&&style===1&&z>52)placard('VINO',0,3.012,.107,2.064,.388,true)
      for(let level=0;level<rows;level++){
         const y=.236+level*step
         B(0,y-.018,0,w-.091,.038,d,c,woodKind)
         for(let t of two?pair:[1])G(0,0,0,t===1?0:PI,()=>{
            B(0,y-.026,D+.008,w-.038,.034,.031,bone,metal)
            if(level%2===0)B(0,y+step-.062,D-.143,w-.083,.022,.038,bone,screen)
            const faceW=w/bays,count=max(2,floor(faceW/(eco?.318:isBox?.219:booze?.153:.204)))
            for(let bay=0;bay<bays;bay++){
               const L=faceW*bay-W,color=pick(booze?wineColors:style===5?porcelain:relish)
               const design=(booze?8:style===0||style===1?0:style===2||style===4||style===6?24:16)+floor(r()*8)
               const height=step*(.589+r()*.211),slot=(faceW-.133)/count
               if(!eco){
                  B(L+faceW*.501,y-.049,D+.029,.154,.062,.016,level%2?bone:0xdec590)
                  B(L+faceW*.487,y-.044,D+.043,.097,.009,.014,iron)
                  B(L+faceW*.516,y-.061,D+.042,.047,.008,.013,red)
               }
               for(let i=0;i<count;i++){
                  if(i>0&&r()<.07)continue
                  const u=L+.067+(i+.5)*slot,v=D-.113-r()*.063
                  if(isBox){
                     const h=height*(1+r()*.113)
                     stock('carton',u,y+h/2+.004,v,max(.054,slot-.011),h,.134+r()*.064,style===6?pick(porcelain):cream,design,r()*.047-.021)
                  }else if(style===5&&!booze){
                     const k=1+floor(3*r())
                     for(let h=0;h<k;h++)ring(u,y+.031+h*.048,v,slot*.933,.06,slot*.932,h%2?bone:color)
                  }else{
                     const h=booze?step*.763:height
                     bottle(u,y+.006,v,h,design,style===4?cream:color,min(slot*.785,h*(booze?.291:.432)),r()*.553-.271)
                  }
               }
            }
         })
      }
   }
   function greengrocer(){
      panel(0x9d632e,timber,.071,.769)
      const n=eco?2:4
      for(let row=0;row<2;row++){
         const center=(row-.5)*D*.942
         for(let i=0;i<2;i++){
            const variety=(style+2*row+i)%produce.length
            const X=(i-.5)*W*.947,tones=produce[variety],price=[0,1,2,0,3,1][variety]
            const tone=pick(straw)
            B(X,.965,center,W*.932,.097,D*.901,tone,wood)
            for(let t of pair){
               B(X,1.061,center+t*D*.436,W*.921,.191,.041,tone,wood)
               B(X+t*W*.446,1.052,center,.039,.172,D*.836,tone,wood)
               if(!eco){
                  for(let h of [.993,1.057,1.121])B(X,h,center+t*D*.454,W*.933,.027,.018,oak,wood)
                  for(let u of pair)B(X+u*W*.416,1.05,center+t*D*.457,.042,.213,.036,tan,timber)
               }
            }
            for(let level=0;level<(eco?1:2);level++){
               const width=n+1-level
               for(let u=0;u<width;u++)for(let v=0;v<width;v++){
                  if(level&&r()<.227)continue
                  const X0=X+(u/width-.5+.5/width)*W*.81
                  const Z0=center+(v/width-.5+.5/width)*D*.813
                  const size=.139+.051*r(),y=1.074+level*.108+r()*.046
                  const h=price===1?size*1.144:size*.951
                  fruit(X0,y,Z0,size,h,size*.967,pick(tones),r()*2,r()*.143,0,true)
                  if(!eco&&r()<.361){
                     fruit(X0+.03,y+.44*h,Z0+.009,.068,.021,.117,leafTone(),r(),-.33)
                     stock('carton',X0,y+.479*h,Z0,.014,.057,.014,walnut,-1,.38,0,.251,2)
                  }
               }
            }
            if(row)tag(X,1.116,center+D*.429,.229,.152,.052,price)
         }
      }
      if(style===3)return
      for(let x of pair)for(let z of pair)B(x*(W-.079),1.73,z*(D-.076),.047,2.687,.047,iron,metal)
      // Deep blue awnings at the produce stand with small scalloped hems.
      for(let t of pair){
         const delta=W+.101,pitch=atan2(.561,delta)
         B(delta*.5*t,2.781,0,hypot(delta,.561)+.02,.061,d+.107,0x172e63,stripe,0,0,-t*pitch)
         B(t*delta,2.419,0,.048,.184,d+.118,0x223a67,stripe)
         for(let u=0;u<(eco?5:11);u++){
            const count=eco?5:11
            ring(delta*t,2.351,(u/count+.5/count-.5)*(d+.093),.204,.055,.137,u%2?bone:0x1b3666,fabric,0,PI/2,PI/2)
         }
         B(t*W*.783,2.253,0,.044,.041,d-.083,creamLight,light)
      }
      if(style===0)placard('FRUTTA E VERDURA',0,3.581,.303,2.091,.459,true)
   }
   function sausageDisplay(){
      R(-W+.173,2.832,0,W-.173,2.832,0,.023,steel,metal)
      for(let t of pair)R(t*(W-.326),2.816,0,t*(W-.326),4.926,0,.019,steel,metal)
      const count=floor(w/(eco?.416:.231))
      for(let i=0;i<count;i++){
         const X=(w-.478)*((i+.5)/count-.5),h=.333+.273*r()
         const offset=i%4===0?.221:.148,mid=i%3?-.021:.124
         const y=2.783-offset-h/2
         B(X,2.902-offset*.5-.115,mid,.009,offset+.073,.01,walnut)
         if(mid!==0)B(X,2.816,mid*.5,.026,.017,abs(mid)+.021,bronze,metal)
         if(i%4===0){
            fruit(X,y-.082,mid,.323,.523,.316,pick(pastries),0,.019,-.211)
            stock('salame',X+.048,y+.155,mid,.184,.438,.175,tan,-1,0,.039,.166,12)
            ring(X,y+.19,mid,.181,.023,.18,wallBrown(),fabric)
         }else if(i%5===0){
            for(let j=0;j<7;j++)fruit(X+r()*.064,y-.173+.059*j,mid,.072,.115,.091,leafTone(),.141*j,.03,r()-.62)
         }else{
            const t=pick([0x693323,0x6a3425,0x814e36,0x9a5e3d,0x984c39,0x854122,0x8f4f29])
            stock('salame',X,y,mid,.143,h,.146,t,-1,r(),.051,0,12)
            for(let j of eco?[0]:[-1,0,1])ring(X,y+.156*h*j,mid,.151,.009,.149,j?tan:cream,fabric)
         }
      }
   }
   function wallBrown(){return pick([bronze,brown,walnut])}
   function cabinet(){
      const from=.719,step=.365,levels=style===5||style===12||style===14?1:2
      const back=style===11||style===12||style===14
      const front=D-.044,rear=front-min(1.027,d-.148)
      panel(style===7||style===8?oak:tile,style===7||style===8?wood:ceramic,.099,.493)
      B(0,.699,(front+rear)/2,w-.122,.092,front-rear,steel,metal)
      const height=levels===2?1.564:1.329
      const mw=W-.071
      const rise=height-(from-.023),inset=back?.17:.098
      for(let t of pair){
         B(t*mw,(height+from)/2,rear,.046,rise,.043,zinc,metal)
         B(t*mw,(height+from)/2,front-inset/2,.033,hypot(rise,inset),.027,steel,metal,0,-atan2(inset,rise))
         B(t*mw,height,(front+rear-inset)/2,.043,.035,front-rear-inset,steel,metal)
         glass([t*mw,from,rear],[t*mw,from,front],[t*mw,height,front-inset],[t*mw,height,rear])
      }
      B(0,height,rear,w-.095,.032,.038,zinc,metal)
      B(0,height-.018,front-inset,w-.086,.036,.046,zinc,metal)
      B(0,height-.053,front-inset-.033,w-.143,.021,.03,creamLight,light)
      glass([-mw,from,front],[mw,from,front],[mw,height,front-inset],[-mw,height,front-inset])
      glass([-mw,height,front-inset],[mw,height,front-inset],[mw,height,rear],[-mw,height,rear])
      if(inside(style,1,2,3,4,11)){
         sausageDisplay()
      }else{
         const count=ceil(w/3.257)
         for(let i=0;i<count;i++)lamp((i/count+.5/count-.5)*w,rear+.134,2.255,.209,.189)
      }
      const nx=max(3,floor(w/(eco?.717:style===5?.304:.516)))
      const bw=(w-.213)/nx,bd=(front-rear-inset)*.427,Z=(rear+front-inset)/2
      for(let level=0;level<levels;level++){
         const y=from+.034+level*step
         if(level){
            B(0,y-.034,Z,w-.193,.029,front-rear-inset,steel,metal)
            B(0,y-.058,front-inset-.131,w-.212,.017,.036,creamLight,light)
         }
         for(let j=0;j<nx;j++){
            const X=(j/nx+.5/nx-.5)*(w-.213)
            if(j%2===0||style===5)tag(X,y+.014,front-inset-.069,.148,.093,.03)
            for(let t of pair){
               const v=Z+t*bd*.503
               B(X,y+.017,v,bw-.012,.037,bd-.013,style%2?steel:ink,metal)
               if(style===4||style===2){
                  const color=pick(cheese)
                  const size=bw*(.415+r()*.177)
                  const cm=min(size,bd-.022)
                  if(j%2||t===-1){
                     ring(X,y+.108,v,cm,.131,cm,color,normal)
                     ring(X,y+.179,v,cm*.943,.012,cm*.943,style===2?bone:pick(cheese))
                     if(!eco&&r()<.347)ring(X+.018,y+.23,v-.031,cm*.736,.098,cm*.731,pick(cheese))
                  }else{
                     stock('carton',X,y+.104,v,bw*.691,.157,bd*.819,color,-1,r()*.14,0,.068,12)
                  }
               }else if(style===5){
                  const color=pick([0xf3e0bb,0x9eb165,0xd78781,0x673a23,0xffc852,0xb5a799,0x955e31,0xeba42f,0xdfdac9])
                  B(X,y+.071,v,bw-.018,.094,bd-.033,steel,metal)
                  for(let p of [-.221,.127])fruit(X+p*bw,y+.11,v,bw*.491,.121+r()*.052,bd*.813,color,r()*.084,.124-.24*r())
               }else{
                  const colors=style===3||back&&style!==11?cold:style===1||style===11?meat:style===9?produce[(level+j)%6]:pastries
                  const count=eco?2:3
                  for(let i=0;i<count;i++){
                     const X0=X+(i/count+.5/count-.5)*bw
                     const w0=(bw-.033)/count
                     if(style===6||style===10||style===13){
                        const color=style===6?pick([0x754129,0x512722,0x96553c]):pick(pastries)
                        stock('carton',X0,y+.078,v,w0*.933,.106,bd*.794,color,-1,.04,0,.024,12)
                        if(style===13)fruit(X0,y+.122,v,.077,.04,.161,pick(produce[0]))
                     }else fruit(X0,y+.102+r()*.04,v,w0,.076+r()*.09,bd*(.6+r()*.338),pick(colors),.153-r()*.231,.12,.129)
                  }
               }
            }
         }
      }
      placard(label,0,3.341,.051,min(w-.125,2.761),.59,true)
   }
   function inside(n,...ids){return ids.includes(n)}
   function terminal(u,v,y){
      B(u,y+.028,v,.361,.051,.228,iron,metal)
      B(u,y+.128,v,.076,.194,.059,zinc,metal)
      B(u,y+.262,v,.382,.256,.071,ink,metal,0,.198)
      B(u,y+.263,v-.036,.343,.213,.012,0x54737a,screen,0,.198)
      B(u,y+.269,v+.044,.168,.054,.023,0x91c48b,screen,0,.198)
      B(u+.285,y+.052,v+.168,.131,.083,.197,iron,metal,0,-.207)
   }
   function cashier(){
      panel(style%2?0xc6b195:walnut,wood,.073,.781)
      B(.51,.944,0,1.811,.043,d-.246,iron)
      for(let t of pair)B(.53,.987,t*.371,1.849,.103,.039,steel,metal)
      terminal(-.923,-.016,.943)
      ring(-1.189,1.817,-.393,.044,1.718,.044,steel,metal)
      B(-1.194,2.598,-.388,.641,.317,.1,greenOrRed(),screen)
      sign('CASSA',-1.194,2.598,-.327,.601,.267)
      for(let i=0;i<3;i++){
         const h=.149+r()*.145
         stock('carton',.097+i*.22,.971+h*.5,.114,.173,h,.143,tan,24+i,r()*.254)
      }
      function greenOrRed(){return style%3?pine:rust}
   }
   function welcome(){
      panel(0xa3784b,timber,.076,.914)
      terminal(.939,.096,1.076)
      placard('INFORMAZIONI',0,2.906,.0,3.211,.581,true)
      B(-.696,1.091,-.067,1.639,.078,.792,cream,stone)
      for(let t of pair){
         const x=-.652+t*.424
         for(let i=0;i<5;i++)B(x,1.136+i*.034,-.073,.613,.033,.341,i%2?cream:tan,normal,r()*.157)
      }
      for(let t of pair)lamp(t*1.262,0,2.248,.183,.202)
   }
   function baskets(){
      for(let v of pair){
         ring(0,.153,.396*v,.755,.181,.755,zinc,metal)
         for(let i=0;i<(eco?3:7);i++){
            const y=.272+.092*i
            B(0,y,.416*v,.759,.096,.621,brown,wood)
            B(0,y+.026,.416*v,.782,.019,.643,tan,wood)
            if(!eco)for(let s of pair)R(s*.191,y+.058,.736*v,s*.291,y+.074,.72*v,.026,iron,metal,6)
         }
      }
   }
   function classroom(){
      if(name==='classSign'){
         B(0,1.973,0,w-.142,3.859,d-.137,bone,ceramic)
         B(0,2.23,D-.043,w-.483,1.438,.116,walnut,wood)
         poster(5,0,2.23,D+.023,w-.54,1.372)
         sign(label,0,3.273,D-.047,w-.297,.462)
         return
      }
      panel(0xa17e59,wood,.067,.829)
      placard(label,0,3.753,.49,3.016,.622,true)
      B(0,1.978,-D+.128,w-.189,3.845,.253,tile,ceramic)
      B(0,2.44,-D+.293,2.759,1.623,.124,walnut,wood)
      poster(3,0,2.44,-D+.369,2.674,1.549)
      for(let t of pair){
         B(t*2.176,1.966,-D+.397,1.239,.043,.693,walnut,wood)
         for(let i=0;i<6;i++)bottle(t*2.176+.151*(i-2.5),1.993,-D+.519,.312,16+i,pick(relish))
      }
      for(let i=0;i<5;i++){
         const u=(i-2)*1.183
         B(u,1.015,D-.459,1.069,.104,.729,ink,metal)
         ring(u,1.117,D-.476,.468,.099,.468,zinc,metal)
         ring(u,1.174,D-.477,.42,.044,.42,pick(produce[i]))
         B(u+.332,1.183,D-.493,.326,.042,.058,iron,metal)
         lamp(u,.234,2.451,.183,.169)
      }
   }
   function piazza(){
      panel(0x52402e,ceramic,.074,1.015)
      const t=1.178
      for(let a of pair){
         const z=a*.969
         for(let i=-1;i<2;i++)stool(i*1.563,z,a===1?0:PI)
      }
      for(let i=-1;i<2;i++){
         const u=i*1.566
         lamp(u,0,2.296,.491,.373)
         ring(u,t+.061,0,.32,.122,.32,steel,metal)
         ring(u,t+.166,0,.257,.113,.257,steel,metal)
         bottle(u,t+.166,0,.31,8+2*(i+1),pick(wineColors))
         for(let a of pair){
            const v=.373*a
            ring(u,t+.031,v,.264,.051,.264,bone)
            ring(u,t+.068,v,.191,.039,.191,pick(cheese))
            smallDrink(u-.283,v,t,i+1)
            B(u+.364,t+.016,v,.224,.024,.31,cream,fabric,0,.026,-.054)
         }
      }
      for(let t of pair){
         const x=t*W*.914
         R(x,1.184,0,x,1.712,0,.045,gold,metal,9)
         R(x,1.642,-.291,x,1.642,.288,.058,gold,metal,9)
         for(let i=-1;i<2;i++){
            R(x,1.789,i*.189,x,1.534,i*.189,.032,bronze,metal,6)
            ring(x,1.783,i*.189,.069,.097,.069,walnut,timber)
         }
      }
   }
   function coffeeBar(){
      const coffee=name==='coffee'&&style===1
      panel(style===1?0x472d22:0x67543a,ceramic,.093,.937)
      placard(label,0,3.279,D-.521,2.822,.542,true)
      const back=style===1||s.d>1.466
      if(back){
         B(0,1.907,-D+.131,w-.121,3.791,.199,0x8e633f,wood)
         if(!coffee){
            for(let t of pair){
               B(t*W*.472,1.974,-D+.006,W*.761,1.657,.061,0x49321f,wood)
               poster(t===1?6:3,t*W*.472,1.974,-D-.034,W*.723,1.549,PI)
               B(t*W*.472,2.829,-D-.047,W*.767,.061,.167,bronze,metal)
               B(t*W*.472,2.787,-D-.071,W*.633,.041,.078,white,light)
            }
            sign(label,0,3.334,-D+.018,2.991,.533,PI)
         }
         for(let t of pair){
            B(t*W*.478,2.611,-D+.253,W*.873,1.209,.094,walnut,wood)
            poster(coffee?t>0?2:1:3,t*W*.478,2.611,-D+.314,W*.834,1.123)
         }
         B(0,1.691,-D+.289,w-.148,.059,.513,brown,wood)
         const count=floor(w/(eco?.428:.206))
         for(let i=0;i<count;i++){
            const u=(w-.437)*((i+.5)/count-.5)
            if(coffee)stock('carton',u,1.845,-D+.309,.154,.241,.168,cream,24+i%8)
            else bottle(u,1.72,-D+.347,.284,8+i%8,pick(wineColors))
         }
      }
      for(let n of [-1,1]){
         const u=n*W*.232
         B(u,1.421,.123,1.199,.586,.606,coffee?0x7c2019:iron,metal)
         B(u,1.398,.431,1.159,.291,.034,steel,metal)
         B(u,1.671,.109,1.247,.139,.688,steel,metal)
         B(u,1.158,.109,1.246,.067,.712,ash,metal)
         for(let i=-2;i<3;i++){
            ring(u+.197*i,1.786,.245,.138,.096,.138,bone,normal)
            ring(u+.197*i,1.423,.466,.147,.042,.147,bronze,metal,0,PI/2)
         }
         for(let t of pair)lamp(u+t*.473,.38,2.503,.161,.157)
      }
      terminal(W-.55,D-.226,1.124)
      for(let i=0;i<4;i++){
         const x=-W+.359+i*.234
         ring(x,1.296,D-.392,.167,.311,.167,coffee?bone:bronze)
         ring(x,1.432,D-.392,.171,.048,.171,coffee?brown:gold)
      }
   }
   function hearth(){
      panel(0x8f5533,timber,.066,.789)
      B(0,1.236,-D+.134,w-.178,2.397,.241,0xb58259,ceramic)
      const oven=name==='pizza',span=W*.56
      for(let t of pair){
         const x=span*t
         if(oven){
            fruit(x,1.482,-.307,3.476,2.611,1.941,rust,0)
            ring(x,3.886,-.339,.813,2.923,.813,steel,metal)
            B(x,1.271,.589,1.479,.652,.13,ink)
            B(x,.976,.613,1.759,.149,.399,0x7c5034,stone)
            B(x,1.128,.661,1.226,.157,.058,0xb63f15,light)
            for(let i=0;i<11;i++){
               const a=PI*(i+.5)/11
               B(x+.789*cos(a),1.471+.423*sin(a),.639,.188,.247,.198,tan,stone,0,0,a)
               const h=.057+r()*.289
               fruit(x-.589+.113*i,1.14+h*.5,.706,.088,h,.038,i%2?0xff8421:0xdf4919,.104,0,r()*.46)
            }
            for(let t of pair)B(x+t*.786,1.236,.629,.196,.534,.211,tan,stone)
         }else{
            const nx=eco?8:14
            for(let row=0;row<3;row++){
               const y=1.224+.41*row
               B(x,y,-D+.466,W-.617,.086,.692,walnut,wood)
               for(let i=0;i<nx;i++){
                  const u=x+(W-.795)*((i+.5)/nx-.5)
                  fruit(u,y+.19,-D+.541,.293,.216,.478,pick(pastries),r()*.336,.144-r()*.287)
               }
            }
         }
      }
      for(let i=0;i<5;i++){
         const u=(w-1.54)*(i/4-.5)
         lamp(u,D-.347,2.359,.293,.218)
         B(u,.963,D-.337,(w-1.884)*.195,.06,.602,bronze,metal)
         if(oven){
            const y=.991
            ring(u,y+.062,D-.369,.533,.078,.533,tan,normal)
            ring(u,y+.109,D-.369,.488,.039,.488,0xb04a21)
            for(let q=0;q<7;q++)fruit(u+.171*cos(q),y+.137,D-.371+.172*sin(q),.073,.043,.087,q%3?cream:olive)
         }else{
            for(let q=0;q<6;q++){
               const X=u+(q-2.5)*.255,h=.413+r()*.093
               fruit(X,1.147,D-.319,.234,h,.273,pick(pastries),0,.84,r()*.414-.181)
            }
         }
      }
      placard(label,0,3.221,.42,3.709,.617,true)
   }
   G(x,0,z,a,()=>{
      switch(name){
        case 'fixture':case 'wine':rack();break
        case 'counter':cabinet();break
        case 'pizza':case 'bakery':hearth();break
        case 'coffee':coffeeBar();break
        case 'island':piazza();break
        case 'classSign':case 'classroom':classroom();break
        case 'guide':welcome();break
        case 'till':cashier();break
        case 'cart':baskets();break
        case 'produce':greengrocer();break
        case 'table':dining();break
        case 'high':highTable();break
      }
   })
}
// The cast-iron clock in front of 200 Fifth is a separate designated
// landmark. The older tower dial survives in the distance model only.
function sidewalkClock({k,T,G,B,R,lathe,fine}){
   const store=bank(k)
   if(!store.clock){
      const dial=sheet(k,512,512,g=>{
         const {disk,line,type,frame}=artist(g)
         const enamel='#172229'
         disk(256,256,256,enamel)
         const milk=g.createRadialGradient(228,149,9,256,256,257)
         milk.addColorStop(0,'#f8faf2');milk.addColorStop(.748,'#dae2dd');milk.addColorStop(1,'#a4b4b3')
         disk(256,256,249,milk)
         g.save();g.translate(256,256)
         const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
         for(let i=0;i<60;i++){
            g.save();g.rotate(i*tau/60)
            line(0,-247,0,-232,i%5?2.67:6,enamel)
            if(i%5===0){
               g.scale(.862,1.581)
               type(numerals[i/5],0,-116,91,i===20?46:56,enamel,'Times New Roman',600)
            }
            g.restore()
         }
         const circle=(r,d)=>{g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=enamel;g.lineWidth=d;g.stroke()}
         circle(244,5);circle(232,7);circle(133,7);circle(128,2)
         for(let [name,radius,step] of [['FIFTH AVENUE',103,.213],['BUILDING',-103,-.241]]){
            for(let [i,letter] of Array.from(name).entries()){
               g.save()
               g.rotate((i-(name.length-1)/2)*step)
               type(letter,0,-radius,24,31,enamel,'Arial',700)
               g.restore()
            }
         }
         disk(0,0,12,enamel);g.restore()
      })
      const face=new T.MeshBasicMaterial({map:dial});face.name='200 Fifth · opal glass'
      face.customProgramCacheKey=()=>'FifthDial1'
      face.onBeforeCompile=p=>{
         p.uniforms.fifthSeconds=k.time||{value:0}
         p.fragmentShader='uniform float fifthSeconds;\n'+p.fragmentShader.replace('#include <opaque_fragment>',`
           vec2 onDial=vMapUv*2.-1.;
           float lum=.847+.093*onDial.y;
           vec3 ivory=outgoingLight*lum;
           float t=606.+mod(fifthSeconds,43200.)/60.;
           for(int j=0;j<2;j++){
              float a=t*(j==0?.008726646:.104719755);
              vec2 pt=mat2(cos(a),sin(a),-sin(a),cos(a))*onDial;
              float width=(j==0?.029:.015)*(.87+.4*(1.-pt.y));
              float h=j==0?.613:.881;
              float edge=max(abs(pt.x)-width,max(pt.y-h,-.176-pt.y));
              float hand=min(edge,length(vec2(pt.x,pt.y+.12))-(j==0?.052:.038));
              ivory=mix(ivory,vec3(.006,.009,.012),1.-smoothstep(-.004,.003,hand));
           }
           float sheen=1.-smoothstep(.054,.362,abs(onDial.x+.359*onDial.y-.521));
           outgoingLight=ivory+.027*sheen;
           #include <opaque_fragment>`)
      }
      const finish=(color,metalness,roughness)=>{
         const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:0x4a2b0e,emissiveIntensity:.214})
         m.customProgramCacheKey=()=>'FifthFashionedBrass'
         m.onBeforeCompile=s=>{
            s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
               vec3 a=reflect(-normalize(vViewPosition),normal);
               float lobe=1.-smoothstep(.041,.417,abs(a.y-.138));
               float sheen=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);
               float sky=smoothstep(-.48,.3,a.y);
               outgoingLight+=diffuseColor.rgb*(.109+.193*sky+.634*lobe+.428*sheen);
               #include <opaque_fragment>`)
         }
         return m
      }
      const materials={face,bright:finish(0xeaba69,.431,.307),coat:finish(0xc88b42,.417,.371),deep:finish(0x7b5126,.331,.509)}
      stages(k,function completedDial(){store.clock=materials})
      construct(materials)
   }else construct(store.clock)
   function construct({face,coat,bright,deep}){
      const oval=new T.SphereGeometry(.5,6,4),m=new T.Matrix4(),n=new T.Matrix4()
      function egg(x,y,z,w,h,d,angle,c){
         m.makeRotationZ(angle).multiply(n.makeScale(w,h,d)).setPosition(x,y,z)
         k.add(oval,c,m)
      }
      function coil(x,y,z,side,size){
         const pt=t=>{
            const r=(1.044-.913*t)*size,a=t*tau*1.101-.41
            return [x+r*side*cos(a),y+r*sin(a),z]
         }
         for(let j=0;j<9;j++)R(...pt(j/9),...pt((j+1)/9),size*.161,bright,5)
         egg(x,y,z,.337*size,.367*size,.571*size,.146,coat)
      }
      G(-37.8,0,-88,0,()=>{
         stages(k,function column(){
            B(0,.703,0,.651,1.37,.657,coat)
            for(let [y,w,h,c] of [[.051,.91,.172,deep],[.147,.864,.091,bright],[.226,.749,.079,coat],
               [1.27,.716,.062,deep],[1.328,.783,.073,coat],[1.402,.824,.082,bright],[1.472,.723,.078,coat]])
               B(0,y,0,w,h,w,c)
            for(let i=0;i<4;i++)G(0,0,0,i*PI*.5,()=>{
               B(0,.772,.334,.543,.901,.031,deep)
               B(0,.774,.365,.508,.871,.038,coat)
               for(let s of pair)B(s*.269,.764,.389,.024,.924,.027,bright)
               egg(0,.826,.386,.219,.243,.044,.0,bright)
               egg(0,.826,.408,.162,.186,.029,.0,coat)
               for(let t of pair)egg(t*.091,.712,.391,.059,.206,.028,.961*t,bright)
            })
            lathe(0,0,[[.346,1.5],[.312,1.561],[.253,1.58],[.241,1.621],[.217,1.639],[.197,1.714],
            [.161,3.317],[.191,3.404],[.213,3.583],[.305,3.664],[.278,3.783],[.363,3.839],[.314,3.918]],18,coat)
            for(let j=0;j<16;j++){
               const a=tau*j/16,p=(r,y)=>[r*sin(a),y,r*cos(a)]
               R(...p(.2,1.682),...p(.163,3.326),.024,bright,5)
               egg(...p(.201,3.471),.068,.226,.076,0,bright)
            }
            for(let [y,r,h] of [[1.512,.364,.052],[1.614,.256,.041],[1.699,.242,.043],
               [3.317,.205,.054],[3.358,.214,.027],[3.589,.252,.052],[3.647,.323,.037],[3.817,.358,.046]])
               R(0,y,0,0,y+h,0,r,bright,16)
            for(let t of pair)for(let s of pair){
               B(t*.229,3.706,s*.229,.193,.191,.187,coat,0,0,.37*t)
               R(t*.236,3.702,s*.201,t*.236,3.702,s*.314,.133,deep,10)
               coil(t*.236,3.702,s*.324,t,.124)
            }
         })
         stages(k,function bezel(){
            R(0,4.953,-.187,0,4.953,.187,1.047,coat,48)
            for(let i=0;i<14;i++){
               const a=(i+.5)*tau/14
               B(1.026*sin(a),4.953+1.026*cos(a),0,.061,.069,.416,bright,0,0,-a)
            }
            B(0,4.984,0,2.198,.065,.495,bright)
            B(0,4.911,0,2.167,.081,.448,coat)
         })
         for(let side of pair)stages(k,function faceWork(){G(0,4.953,0,side===1?0:PI,()=>{
            for(let [r,z,d,c] of [[1.036,.18,.033,bright],[1.018,.21,.029,deep],[.916,.232,.054,coat],[.893,.279,.022,bright],[.867,.297,.037,deep]]){
               R(0,0,z,0,0,z+d,r,c,48)
            }
            const plate=new T.CircleGeometry(.853,52)
            k.add(plate,face,m.makeTranslation(0,0,.339));plate.dispose()
            R(0,0,.341,0,0,.373,.036,ink,9)
            egg(0,0,.369,.045,.045,.033,0,bright)
            const parts=fine?46:27
            for(let i=0;i<parts;i++){
               const a=i*tau/parts
               egg(.963*sin(a),.963*cos(a),.257,.151,.105,.081,-a+.41,coat)
               egg(.972*sin(a),.972*cos(a),.287,.11,.053,.043,-a+.716,bright)
               if(i%2===0)egg(.885*sin(a),.885*cos(a),.313,.021,.022,.022,0,bright)
            }
            for(let s of pair){
               for(let t of pair){
                  const x=.167*s,y=t*1.004
                  coil(x,y,.266,s,.118)
                  egg(x+s*.099,y-t*.119,.267,.117,.265,.107,-s*t*.633,bright)
               }
            }
            egg(0,1.002,.276,.252,.294,.142,0,coat)
            egg(0,1.021,.332,.183,.218,.087,0,bright)
            egg(0,-.986,.292,.153,.164,.091,0,bright)
         })})
         stages(k,function removePattern(){oval.dispose()})
      })
   }
}
function build(k,b,lod=0){
   if(lod>1)return
   const {group:G,box:B}=k
   G(b.x,0,b.z,b.ry,()=>G(-45,0,-30,0,()=>{
      if(lod===1){
         // Behind the opened shop glass at street distance. The real
         // room takes over well before the player reaches a threshold.
         for(let o of doors)G(o.x,0,o.z,o.a,()=>{
            B(0,2.457,-3.012,o.w+.453,5.171,.083,0x584335)
            for(let s of pair)B(s*(o.w*.452),2.457,-1.466,.12,5.171,3.013,0x977049)
            for(let h of [.83,1.372,1.914]){
               B(0,h,-2.786,o.w,.101,.401,0xa2734c)
               B(0,h+.196,-2.761,o.w,.291,.207,h<1?0xc19068:h<1.5?0x977343:0x817456)
            }
         })
         return
      }
      const j=kitchen(k,fitMaterials(k))
      architecture(k,j)
      for(const [i,s] of stations.entries())if(s.name!=='post')
         stages(k,function stockDepartment(){furnish(k,j,s,i)})
      stages(k,function unpack(){j.publish()})
   }))
}
window.CityEataly={exterior,sidewalkClock,doors,plan,stations,boxes,terrace,terraceBlock}
window.Landmarks||={}
window.Landmarks.eataly={
   bins:[],terraceGuests,north:29,lon:-73.98993380719064,lat:40.742170328289596,w:90,depth:62,h:7,
   nearRange:28,midRange:173,phased:true,build,walk,block
}
})()
