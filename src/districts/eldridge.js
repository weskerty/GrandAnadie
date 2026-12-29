'use strict'
// Eldridge Street and East Broadway, south of Canal Street.
// NYC BIN, floors, roof height, surveyed polygon (cm), street-facing edges
;(()=>{
const L=window.Landmarks||={},cache=new WeakMap()
const {PI,sin,cos,atan2,hypot,sqrt,abs,min,max,floor,round}=Math,H=PI/2,a=.19800959016872255
const rows=[
 [1088640,8,26.21,[-847,-3677,-3205,-3663,-3204,-3062,-4667,-3059,-4671,-5296,-850,-5304],[0,5,5,4,3,4]],
 [1003784,5,17.75,[2609,-5258,2599,-4491,695,-4514,705,-5282],[3,2,0,3]],
 [1003783,5,16.55,[2274,-4495,2265,-3747,685,-3767,695,-4514],[3,2]],
 [1003782,5,16.62,[2265,-3747,2255,-2977,675,-2997,685,-3767],[3,2]],
 [1003765,4,16.75,[-840,-3019,-2310,-3016,-2311,-3673,-842,-3677],[0,3]],
 [1003766,5,18.11,[-1496,-3018,-840,-3019,-839,-2243,-1494,-2242,-1608,-2310,-2183,-2309,-2183,-2419,-2474,-2418,-2474,-2308,-2783,-2307,-2887,-2239,-3513,-2238,-3515,-3014,-2888,-3015,-2784,-2948,-2475,-2949,-2474,-2786,-2176,-2786,-2176,-2949,-1609,-2951],[2,1]],
 [1003781,4,15.06,[3381,-2963,3371,-2185,666,-2219,675,-2997],[3,2]],
 [1003767,5,18.02,[-2887,-2239,-2782,-2172,-2473,-2173,-2473,-2025,-2174,-2026,-2175,-2173,-1608,-2175,-1494,-2242,-839,-2243,-838,-1467,-1493,-1466,-1607,-1563,-2181,-1562,-2181,-1666,-2472,-1666,-2472,-1563,-2781,-1562,-2885,-1463,-3512,-1462,-3513,-2238],[9,8]],
 [1003780,3,10.09,[3371,-2185,3361,-1455,656,-1489,666,-2219],[3,2]],
 [1087758,6,21.99,[3296,-1454,3289,-695,646,-727,656,-1489],[3,2]],
 [1003768,5,18.25,[-2885,-1463,-2781,-1430,-2472,-1431,-2472,-1264,-2181,-1264,-2181,-1419,-1606,-1421,-1493,-1466,-838,-1467,-836,-756,-1491,-755,-1607,-796,-2180,-794,-2180,-894,-2471,-893,-2471,-794,-2780,-793,-2884,-752,-3510,-750,-3512,-1462],[9,8]],
 [1003769,5,18.37,[-2884,-752,-2780,-661,-2469,-662,-2468,-495,-2179,-495,-2179,-665,-1607,-666,-1491,-755,-836,-756,-835,60,-1490,61,-1617,-33,-2178,-32,-2178,-127,-2468,-127,-2467,-31,-2778,-30,-2882,64,-3509,66,-3510,-750],[9,8]],
 [1003778,2,21.3,[3154,1057,767,1036,781,-598,3168,-578],[2,1]],
 [1003770,6,18.9,[-2341,63,-2340,150,-2264,98,-1819,97,-1767,149,-1767,62,-835,60,-833,813,-3745,819,-3745,671,-3845,671,-3846,66],[7,6]],
 [1003771,6,18.62,[-833,813,-832,1598,-2484,1601,-2484,1550,-3232,1551,-3234,818],[1,0]],
 [1003777,1,6.53,[2608,1754,643,1737,649,1138,2613,1154],[2,1]],
 [1003772,6,17.91,[-832,1598,-830,2349,-2483,2353,-2484,1601],[1,0]],
 [1003776,1,3.78,[2608,1754,2602,2421,638,2405,643,1737],[3,2]],
 [1003773,6,17.53,[-830,2349,-829,3123,-2481,3126,-2483,2353],[1,0]],
 [1085941,1,5.7,[2602,2421,2587,4145,1272,4814,1293,2410],[2,1]],
 [1003793,6,22.7,[1292,2536,1287,3106,1190,3188,1186,3569,1282,3670,1280,3913,1183,3974,1181,4225,1276,4350,1272,4814,702,5103,628,5071,637,2531],[12,11,10,9]],
 [1003774,6,17.9,[-829,3123,-827,3909,-2861,3913,-3091,3723,-3092,3128],[1,0]],
 [1003775,5,18.51,[-827,3909,-824,5828,-931,5911,-988,5905,-2861,3913],[1,0,4,3]],
 [1003549,15,54.86,[6282,8525,4420,4946,6144,4034,6154,4059,6436,3915,8313,7479],[0,5,2,1]],
 [1003548,4,14.02,[4254,4993,4269,5020,4420,4946,6254,8474,5565,8829,4715,7179,4478,6776,3713,5257],[4,3,2,7]],
 [1003550,4,17.14,[4456,6666,3772,7017,3028,5604,3713,5257],[3,2]],
 [1003551,3,12.04,[3825,7113,3133,7468,2362,5970,3037,5623],[3,2]],
 [1003547,5,19.31,[4995,7726,4958,7850,5139,8202,5252,8225,5563,8830,4894,9174,4583,8570,4606,8476,4425,8125,4325,8070,4045,7524,4714,7180],[5,4]],
 [1003545,5,18.26,[4190,9536,3521,9880,2603,8097,3272,7752],[1,0]],
 [1003544,2,8.04,[3521,9880,2859,10221,1941,8437,2603,8097],[1,0]],
 [1066526,2,7.67,[-2728,12913,-5605,9925,-2366,8316,431,11261],[0,3,2,1,3,2]],
 [1003537,6,18.51,[9390,12906,8699,13263,7317,10593,8007,10235],[3,2]],
 [1003538,6,18.97,[7628,11194,7620,11382,7858,11842,7732,11907,7850,12137,7977,12072,8116,12342,8247,12390,8563,13000,7892,13348,7576,12737,7570,12624,7445,12383,7603,12302,7461,12029,7345,12089,7114,11643,6957,11542,6646,10940,7317,10593],[19,18]],
 [1003539,4,17.54,[7421,12439,6744,12789,5969,11290,6646,10940],[3,2]],
 [1003540,6,21.99,[6271,11874,6238,12003,6516,12540,6433,12583,6523,12758,6607,12715,6706,12908,6785,12867,7179,13628,6508,13975,6155,13293,6234,13252,6111,13014,6171,12983,6041,12732,5981,12763,5725,12268,5600,12221,5298,11637,5969,11290],[19,18]],
 [1003541,7,23.92,[5574,12171,5467,12226,5915,13092,6022,13037,7740,16357,6983,16749,5467,15195,5295,14862,5927,14534,4612,11992,5298,11637],[10,9]],
 [1003543,4,17.36,[5142,14686,5045,14736,4661,14375,3514,13204,3251,12696,3930,12345],[5,4]],
 [1003507,3,11.43,[-4865,14231,-5699,12629,-5598,12577,-4281,13927],[0,3]],
 [1003505,5,16.04,[-5540,14582,-6219,14936,-7152,13143,-6473,12790],[1,0]],
 [1081960,2,8.66,[3034,18909,-781,14900,2538,13141,6417,17120],[2,1]]
]
const shops=[
 ['金行','JEWELRY',0xd2b077],
 ['雜貨','GROCERY',0x8e2b20],
 ['手拉麵','SUPER TASTE',0xbc3424],
 ['新鮮蔬果','FRESH PRODUCE',0x28573d],
 ['麵包西餅','BAKERY',0xbc6538],
 ['海味參茸','DRIED GOODS',0x97352b],
 ['洗衣店','LAUNDRY',0x285886],
 ['四川麵館','LIU JI SZECHUAN NOODLE HOUSE',0xac2b24],
 ['服裝批發','WHOLESALE',0x195356],
 ['18','ELDRIDGE',0x282421],
 ['餃子','DUMPLINGS',0xf2b833],
 ['粥粉麵飯','NOODLES',0xad211e],
 ['','MUSEUM AT ELDRIDGE STREET',0x196b9c],
 ['蔬菜水果','FRESH FRUIT',0x1c6250],
 ['豆漿油條','BREAKFAST',0xb93128],
 ['食品批發','FOOD SUPPLY',0x3f4463],
 ['茶莊','TEA',0x892527],
 ['倉庫','DELIVERIES',0x766251],
 ['美髮','HAIR SALON',0x214a75],
 ['新鮮海產','SEAFOOD',0x144d7c],
 ['連江','LIAN JIANG',0xbd241d],
 ['修鞋','SHOE REPAIR',0x285039],
 ['漢堡','KO BURGER',0x392c24],
 ['餐廳','100 FEAST & LOUNGE',0x212426],
 ['鮮果','FRUIT MARKET',0x2b5836],
 ['雜貨','GROCERY',0xb43423],
 ['文具','STATIONERY',0x315377],
 ['肉食','MEAT MARKET',0x9b261b],
 ['小廚','KING’S KITCHEN',0xa4211b],
 ['麵包','DA BAO BAKERY',0xa53f26],
 ['怡東商場','EAST BROADWAY MALL',0xb59164],
 ['海味','DRIED SEAFOOD',0x17463f],
 ['雜貨','XIN XIN SHOP',0xb03d29],
 ['旅遊','TRAVEL',0x2b4d80],
 ['髮廊','HAIR STUDIO',0x633738],
 ['珠寶','JEWELRY',0x9c2b20],
 ['參茸','LIME & DUSK',0x8d291e],
 ['雜誌','NEWS',0x214567],
 ['麵店','NOODLES',0x8b281e],
 ['東百老匯','75 EAST BROADWAY',0xc2915a],
 ['白天鵝餅屋','WHITE SWAN BAKERY',0xeae3cf],
 ['怡東大酒樓','EAST BROADWAY RESTAURANT',0xb59164],
 ['早點','BREAKFAST',0xb22e29],
 ['海鮮','SEAFOOD',0x285773],
 ['鮮果','FRESH FRUIT',0x257045],
 ['營業中','OPEN',0xcd3328],
 ['今日特價','SPECIAL',0xf1c442],
 ['快餐','TAKE OUT',0xb32823],
 ['地下商場','MARKET',0x293a2b],
 ['超級市場','SUPERMARKET',0x9a3021]
]
const navy=0x196b9c,black=0x242222,iron=0x363839,cream=0xe4d3b4,trim=0xc0a181,marble=0xd2b894,ochre=0xb08c64,coal=0x23262a,gold=0xc49448
const wall=[0x9b4535,0xae533a,0xc07054,0xb9704c,0xa53f2f,0xb9694e,0xc38962,0xaf5b43]
const world=(x,z)=>[1015+x*cos(a)+z*sin(a),382-x*sin(a)+z*cos(a)]
const point=(e,u,v)=>[e.x+u*cos(e.yaw)+v*sin(e.yaw),e.z-u*sin(e.yaw)+v*cos(e.yaw)]
const data=rows.map(([bin,n,h,A,B],i)=>{
 let p=[],faces=[]
 for(let j=0;j<A.length;j+=2)p.push([A[j]/100,A[j+1]/100])
 for(let j=0;j<B.length;j+=2){
    let [x,z]=p[B[j]],[u,v]=p[B[j+1]]
    faces.push({x,z,w:hypot(u-x,v-z),yaw:atan2(z-v,u-x)})
 }
 const c=i===0||i===9||i===23?0xb79a77:i===30||i===39?0xd1a570:wall[(i*5+1)%8]
 return {bin:String(bin),n,h,p,faces,i,c}
})
const paths=[
 [[[-5.13,-51],[-5.09,-27],[-5.13,1],[-5.47,25],[-5.62,54]],[[4.976,-48],[4.628,-14],[4.17,4],[4.27,27],[4.11,49]]],
 [[[-23.2,129.9],[2.25,116.56]],[[31.2,104.5],[75.1,81.76]],[[31.82,125.24],[76.65,102.01]]]
]
const flags=[
 [[-8.65,-53,-5.69,58],[5.21,-53,8.22,11],[5.07,11,6.66,50]],
 []
]
const heights=[()=>0,()=>0]
const projected=(j,x,z)=>heights[j](...world(x,z))
// Isolate the sanctuary and its surveyed lot from the shopping street.
// Local +v faces the street, v=0 is the masonry at the top of the stairs.
const hallLot=data[12],frame=hallLot.faces[0],origin=point(frame,frame.w*.5,0)
const toHall=(x,z)=>[(x-origin[0])*cos(frame.yaw)-(z-origin[1])*sin(frame.yaw),(x-origin[0])*sin(frame.yaw)+(z-origin[1])*cos(frame.yaw)]
const fromHall=(u,v)=>point(frame,frame.w*.5+u,v)
const rowsPews=[-4.16,-5.12,-6.08,-7.04,-8,-8.96,-9.92,-13.56,-14.52,-15.48,-16.44,-17.4,-18.36]
const bays=[-3.041,-6.998,-10.955,-14.912,-18.869,-22.826]
const sides=[-1,1],floorY=1.559
function registerHall(){
 const walls=[],roomWalls=[]
 function solid(x,z,w,d){
   walls.push([[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>fromHall(x+u*w*.5,z+v*d*.5)))
   if(z<0)roomWalls.push([x+.976-w/2,z-d/2,x+.976+w/2,z+d/2])
 }
 for(let s of sides){
   solid(4.989*s,1.357,6.165,3.606)
   solid(7.907*s,-11.952,.676,23.951)
   solid(.976*s+.713*s,-.241,.167,1.193)
   solid(5.991*s,-1.28,4.012,2.51)
   for(let z of rowsPews){
     solid(2.191*s,z,1.972,.567)
     solid(6.118*s,z,2.282,.567)
   }
   for(let z of bays)solid(4.079*s,z,.55,.55)
 }
 solid(0,-.233,.71,1.421)
 solid(0,-22.85,15.835,2.021)
 solid(0,-21.391,4.752,3.328)
 solid(0,-11.746,2.178,2.139)
 const ry=frame.yaw+a,[x,z]=world(...fromHall(-.976,0)),room={id:hallLot.bin,name:'Museum at Eldridge Street',title:'Eldridge Street Synagogue',
   num:12,street:'Eldridge Street',kind:'museum',manual:true,landmark:true,sign:0,j:13,seed:3778,x,z,w:13.144,depth:21.69,h:13.44,head:2.518,ry,c:cos(ry),s:sin(ry),gap:2.937,walls:roomWalls}
 let base=0
 L.eldridgeHall={label:'Museum at Eldridge Street',bins:[hallLot.bin],ignoreBins:[hallLot.bin],absoluteY:true,walls,
   lon:-73.99366953959446,lat:40.71482087144582,north:21.25,w:66,depth:32,h:23,nearRange:101,midRange:487,
   init(k){
     base=k.height?.(...world(...origin))??0
     room.base=base;room.entryY=room.y=base+floorY
     ;(k.landmarkRetail??=[]).push(room)
   },
   walk(x,z){
     if(x<4.142||x>32.07||abs(z)>11)return null
     const [u,v]=toHall(x,z)
     if(abs(u)>7.737||v< -23.348)return null
     if(v<=.786)return base+floorY
     if(v<=2.664&&abs(u)<2.21)return base+floorY-.154*min(9,Math.ceil((v-.786)/.205))
     if(v<=3.329&&abs(u)<2.21)return kGateHeight(x,z)
     return null
   },
   build:(k,b,lod=0)=>build(k,b,lod,0,[hallLot],true)
 }
 function kGateHeight(x,z){return projected(0,x,z)-.006}
}
function register(j,id){
 const lots=data.filter(q=>q.i!==12&&(q.i<23)===!j)
 const walls=[]
 L[id]={label:j?'East Broadway · Chinatown':'Eldridge Street Synagogue',bins:lots.map(q=>q.bin),
   lon:-73.99366953959446,lat:40.71482087144582,north:21.25,w:j?188:98,depth:j?376:124,h:j?55:27,absoluteY:true,
   aisles:paths[j],walls,
   init(k,b){
     heights[j]=k.height||(()=>0)
     if(j)window.ManhattanBridge?.clearance?.(this,b)
   },
   walk(x,z){
     for(let [l,t,r,b] of flags[j])if(x>=l&&x<=r&&z>=t&&z<=b)return projected(j,x,z)-.006
     return null
   },
   build:(k,b,lod=0)=>build(k,b,lod,j,lots)
 }
}
// Loading the system CJK font for the shopping street is the dominant
// cold cost. Let normal approaches stage these two sheets separately.
const priming=new WeakSet()
function primeDistrict(k,hall){
 if(typeof requestIdleCallback!=='function'||priming.has(k.shared))return
 if(hall&&cache.get(k.shared)?.hall||!hall&&cache.has(k.shared))return
 priming.add(k.shared)
 requestIdleCallback(budget=>{
    priming.delete(k.shared)
    if(budget.timeRemaining()<4)return
    const m=palette(k)
    if(hall&&!m.hall)requestIdleCallback(b=>{if(b.timeRemaining()>=6)hallFinishes(k,m)})
 })
}
function palette(k){
 if(cache.has(k.shared))return cache.get(k.shared)
 if(typeof document==='undefined')return {}
 const {T}=k,r=k.rng(121103),m={}
 const paint=k.tex(2048,2048,C=>{
    for(let i=0;i<shops.length;i++){
      C.save();C.translate(i%4*512,floor(i/4)*128)
      const [ch,en,c]=shops[i],bold=i===10||i===40||i===46||i===0
      const bg='#'+c.toString(16).padStart(6,'0')
      const cast=i===30||i===41
      if(!cast){C.fillStyle=bg;C.fillRect(0,0,512,128)}
      let letters=bold?'#b32b1f':i%4===2?'#fff4d5':'#ffe09d'
      C.strokeStyle=letters;C.lineWidth=2;if(!cast)C.strokeRect(6,6,500,116)
      C.textAlign='center';C.textBaseline='middle'
      const face=i%2?'SimSun':'Microsoft YaHei'
      C.font='bold 68px '+face
      if(i===30||i===41||i===39)letters='#372a1e'
      let cn=i===9?ch:[...ch].join(' ')
      C.fillStyle=cast?'#241408':'#21171058';C.fillText(cn,258,54,458)
      if(cast){C.fillStyle='#f9d493';C.fillText(cn,255,49,458)}
      C.fillStyle=letters;C.fillText(cn,256,51,458)
      C.font='bold '+(i===12?'38px Georgia':'29px Arial')
      C.fillText(en,256,i===12?64:103,466)
      C.restore()
    }
    for(let i=0;i<40;i++){
      C.save();C.translate(i*50,1664)
      const [ch,,c]=shops[i]
      C.fillStyle=i%2?'#ffebc1':'#'+c.toString(16).padStart(6,'0');C.fillRect(0,0,50,384)
      C.strokeStyle=i%2?'#90241f':'#f3d38d';C.lineWidth=1.5;C.strokeRect(3,4,44,376)
      C.font='bold 39px Microsoft YaHei';C.textAlign='center';C.textBaseline='middle'
      C.fillStyle=i%2?'#ae1917':'#ffe2a4'
      let s=[...ch]
      s.forEach((letter,j)=>C.fillText(letter,25,192+(j-(s.length-1)*.5)*min(71,318/s.length),41))
      C.restore()
    }
 })
 m.letters=new T.MeshStandardMaterial({map:paint,roughness:.61,alphaTest:.34,emissiveMap:paint,emissive:0x685e50})
 const brick=k.tex(512,512,C=>{
   C.fillStyle='#e8decd';C.fillRect(0,0,512,512)
   for(let i=0;i<42;i++)for(let j=-1;j<16;j++){
     const v=186+65*r(),x=32*(j+i%2*.5),y=512*i/42
     C.fillStyle='rgb('+v+','+(v-r()*8)+','+(v-r()*11)+')';C.fillRect(x+.5,y+.6,31,11.2)
     C.fillStyle='#130d084e';C.fillRect(x,y+10.87,31.4,1.21)
     C.fillStyle='#49413220';C.fillRect(x+r()*18,y+1,r()*11,r()*8)
     C.fillStyle='#fff4';C.fillRect(x,y+.8,29,.48)
   }
   for(let j=0;j<1100;j++){C.fillStyle='#30262009';C.fillRect(512*r(),512*r(),16*r(),67*r())}
 })
 brick.wrapS=brick.wrapT=T.RepeatWrapping
 m.brick=new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.94})
 const windows=k.tex(1024,1024,C=>{
   function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
   function fade(x,y,w,h,a,b){let g=C.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)}
   function words(q,x,y,s,c){C.fillStyle=c;C.font='bold '+s+'px Microsoft YaHei';C.textAlign='center';C.textBaseline='middle';C.fillText(q,x,y,111)}
   for(let i=0;i<32;i++){
     C.save();C.translate(i%8*128,floor(i/8)*256)
     rect(0,0,128,256,'#242526')
     if(i<12){
       let c=i%3===1?'#373933':i%3===2?'#d7d1c2':'#988c74'
       rect(4,6,120,244,c);fade(10,13,108,230,['#657378','#7c7770','#4b5353','#465154'][i%4],'#21292a')
       if(i%3===0){
         rect(10,12,23,222,'#c3b38772');rect(98,12,20,222,'#c5b99d75')
         for(let j=0;j<9;j++)rect(10+2.22*j,16,1,215,'#fdf5ea55')
       }
       if(i%2===0){
         let h=18+r()*124
         rect(10,12,108,h,'#9f947d')
         for(let j=16;j<h+11;j+=5)rect(10,j,108,1,'#28231f9b')
       }
       C.beginPath();C.moveTo(10,118+r()*88);C.lineTo(118,34+r()*87);C.lineTo(118,240);C.lineTo(10,240)
       C.fillStyle='#16130d55';C.fill()
       rect(8,119,112,9,c);rect(10,128,108,3,'#1f2222')
       if(i%3===2)rect(62,9,4,231,c)
       fade(0,0,128,41,'#050503bb','#0c080400')
     }else if(i<20){
       fade(2,1,124,252,'#584436','#302419')
       if(i%2===0){
         for(let j=0;j<4;j++){
           let y=89+j*36
           for(let x=1;x<126;x+=11){
             let h=13+r()*19,v=['#9c3029','#c78243','#c79748','#2d593b','#a69d7d'][floor(r()*5)]
             rect(x,y-h,9,h,v);rect(x,y-h+2,9,4,'#e7d5a9');rect(x+2,y-h+7,5,4,'#2b2118')
           }
           rect(0,y,128,4,'#2d2620');rect(1,y,124,1,'#b48158')
         }
       }else{
         rect(7,76,114,112,'#8f795a')
         for(let y=79;y<188;y+=13)for(let x=-4;x<122;x+=24)rect(x,y,23,12,'#ccbc91')
         fade(2,103,59,87,'#857f70','#4f4a40');rect(7,115,49,37,'#2b261f')
         rect(78,111,15,56,'#62513a');rect(103,132,14,42,'#493b31')
         for(let j=0;j<6;j++)rect(68+j*7,150+r()*11,7,17,'#ab8348')
       }
       rect(4,25,120,45,'#6b231c')
       words(['雜貨','今日特價','新鮮蔬果','早點','海味','麵食','冷飲','外賣'][i-12],64,47,22,'#ffe3ac')
       for(let j=0;j<3;j++)rect(8+j*42,11,28,4,'#ffe4b6')
       C.beginPath();C.moveTo(2,2);C.lineTo(126,2);C.lineTo(126,93);C.lineTo(2,163);C.fillStyle='#82969b47';C.fill()
       fade(0,147,128,99,'#25191000','#231b16')
     }else if(i===20||i===21){
       fade(1,1,126,254,'#383939','#8c8b85')
       for(let y=4;y<256;y+=6){rect(2,y,124,2,'#272824');rect(2,y+2,124,1,'#bcb8a0')}
       if(i===21){
         for(let j=0;j<19;j++){C.beginPath();C.strokeStyle=['#232126','#564536','#dbd6d0','#66342b'][j%4];C.lineWidth=r()*4;C.moveTo(r()*128,135);C.bezierCurveTo(r()*128,192,r()*129,220,r()*128,93);C.stroke()}
       }
     }else if(i<28){
       let q=i-22
       rect(0,0,128,256,q%2?'#a4231b':'#f0ce80')
       rect(5,5,118,246,q%2?'#f6e7c6':'#ad2b23')
       let c=q%2?'#a32818':'#efc975'
       words(['蔬果','今日特價','麵食','餃子','外賣','糕點'][q],64,36,24,c)
       C.fillStyle='#e1d2a8';C.beginPath();C.ellipse(64,112,52,48,0,0,PI*2);C.fill()
       for(let j=0;j<28;j++){
         C.fillStyle=['#995c29','#ddb464','#627339','#ae552e','#78422d'][j%5]
         C.beginPath();C.ellipse(29+71*r(),87+54*r(),7+r()*7,3+r()*5,r()*PI,0,PI*2);C.fill()
       }
       words(['新鮮','歡迎光臨','熱湯','鮮肉','即叫即做','新鮮出爐'][q],64,182,16,c)
       for(let j=0;j<5;j++)rect(18,201+j*8,61+r()*32,2,c)
     }else if(i===28){
       rect(3,3,122,250,'#6d4329')
       for(let a=0;a<2;a++)for(let b=0;b<3;b++){
         rect(9+a*58,10+b*81,51,74,'#362316')
         rect(12+a*58,13+b*81,45,68,'#51331f')
         rect(15+a*58,16+b*81,39,63,'#69452e')
       }
       rect(91,121,8,31,'#bf9054')
     }else if(i===29){
       fade(0,0,128,256,'#28434d','#131d2f')
       for(let x=-256;x<150;x+=15)for(let f of [-1,1]){
         C.beginPath();C.lineWidth=1.6;C.strokeStyle='#888479'
         C.moveTo(x+108,0);C.lineTo(x+108+f*192,256);C.stroke()
       }
     }else{
       const c=i===30?'#076899':'#174d43'
       rect(0,0,128,256,c);rect(6,7,116,239,'#efe8cb');rect(9,10,110,232,c)
       for(let [n,q] of (i===30?['MUSEUM','AT','ELDRIDGE','STREET']:['市場','MARKET','新鮮','蔬果']).entries())words(q,64,46+n*32,18,'#fff0d6')
       words(i===30?'12':'OPEN',64,202,31,'#fff5d5')
     }
     C.restore()
   }
 })
 m.sheet=new T.MeshStandardMaterial({map:windows,emissiveMap:windows,emissive:0x404042,roughness:.53})
 const shadow=k.tex(64,128,C=>{
   let top=C.createLinearGradient(0,0,0,128);top.addColorStop(0,'#150e07ac');top.addColorStop(.42,'#2719133a');top.addColorStop(1,'#09050100')
   C.fillStyle=top;C.fillRect(0,0,64,128)
 })
 m.dark=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false});m.dark.userData.noShadow=true
 cache.set(k.shared,m);return m
}
// Original painted finishes for the upper sanctuary. A small number of
// measured patches are also bent around the vaulted spans and columns.
function hallFinishes(k,m){
 if(m.hall)return m.hall
 const T=k.T,r=k.rng(188712),uv={}
 const map=k.tex(2048,1024,c=>{
   function slot(id,x,y,w,h,draw){
      uv[id]=[(x+1)/2048,(y+1)/1024,(x+w-1)/2048,(y+h-1)/1024]
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
   }
   function box(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
   function circle(x,y,r,t,w){
      c.beginPath();c.arc(x,y,r,0,2*PI)
      if(w){c.strokeStyle=t;c.lineWidth=w;c.stroke()}else{c.fillStyle=t;c.fill()}
   }
   function ray(x,y,R,t){
      const g=c.createRadialGradient(x,y,0,x,y,R)
      t.forEach((p,i)=>g.addColorStop(i/(t.length-1),p));return g
   }
   function star(x,y,R,t){
     c.beginPath()
     for(let i=0;i<12;i++){
       const u=PI*i/6,j=R*(i%2?.471:1)
       c.lineTo(x+j*sin(u),y+j*cos(u))
     }
     c.closePath();c.fillStyle=t;c.fill()
   }
   function relief(x,y,w,h){
     for(let [j,t] of ['#30180c','#e0ab6b','#6d3b1f','#452114','#ad6e3b','#4c2113','#985828','#68351b'].entries()){
       const a=1.82*j
       box(x+a,y+a,w-2*a,h-2*a,t)
     }
   }
   function ribbon(x,y,w,h){
     for(let i=0;i<7;i++)box(x,y+h*i/7,w,h/7+.4,['#392317','#dea866','#80542e','#e6ab52','#7f421c','#d69d56','#3d2112'][i])
   }
   function aged(w,h,n){
     for(let i=0;i<n;i++)box(r()*w,r()*h,r()*6,1+r()*7,r()>.5?'#fffcd734':'#3111042e')
   }
   function rosette(x,y,R){
     c.save();c.translate(x,y)
     circle(0,0,R,'#5f3923')
     for(let j=0;j<12;j++){
       c.rotate(PI/6);circle(0,R*.663,R*.162,j%2?'#d18638':'#3c7877');circle(0,R*.663,R*.152,'#f7d998',R*.045)
     }
     star(0,0,R*.538,'#fae0a2');circle(0,0,R*.222,'#a2412e');circle(0,0,R*.96,'#dfb66f',R*.052)
     c.restore()
   }
   function jewel(x,y,R){
     circle(x,y,R,'#473327');circle(x,y,R*.89,'#f4deaa')
     c.save();c.translate(x,y)
     for(let i=0;i<12;i++){
        c.rotate(PI/6)
        circle(0,R*.691,R*.185,'#87442d')
        circle(0,R*.691,R*.143,i%2?'#7cc3c4':'#ec8a49')
        circle(0,R*.691,R*.081,'#fbfeeb')
     }
     circle(0,0,R*.523,'#113f66');circle(0,0,R*.42,'#c2533b')
     star(0,0,R*.417,'#fff9d1');circle(0,0,R*.18,'#81caec')
     c.restore()
   }
   slot('east',0,0,512,512,(w,h)=>{
     circle(256,256,254,ray(248,224,262,['#d8fbff','#7eecfc','#0dacda','#137ebe','#103977']))
     for(let i=0;i<4200;i++){
       const a=r()*PI*2,R=sqrt(r())*248,x=256+R*sin(a),y=256+R*cos(a)
       circle(x,y,r()*4+1,['#5cfffb54','#1643a049','#e0ffff5a','#2d50ee49'][i%4])
       if(i%13===0)star(x,y,r()*7+2,'#cdfcfecc')
     }
     for(let i=0;i<6;i++){
       c.save();c.translate(256,256);c.rotate((i+.16)*PI/3)
       c.fillStyle='#1b2536';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(38,-58,107,-85,8,-255)
       c.bezierCurveTo(55,-157,57,-93,0,-25);c.fill();c.restore()
     }
     for(let i=0;i<2;i++){
       c.save();c.translate(256,256);c.rotate(PI*i)
       c.beginPath();c.moveTo(0,-39);c.lineTo(34,20);c.lineTo(-34,20);c.closePath();c.lineWidth=6;c.strokeStyle='#202a39';c.stroke()
       c.restore()
     }
     for(let [R,t,s]of [[251,'#352e2f',8],[244,'#8bbad5',3],[239,'#254473',4]])circle(256,256,R,t,s)
   })
   slot('light',512,0,341,512,(w,h)=>{
     const grad=ray(170,285,360,['#fffbea','#d9ddd4','#d6c8a6','#b78d5c'])
     circle(170,162,162,grad);box(0,162,w,h-162,grad)
     for(let n=0;n<3;n++){
       let x=62+n*108
       circle(x,245,55,'#4b281a');box(x-55,245,110,269,'#482b22')
       box(x-44,235,88,277,'#fffde4')
       for(let j=0;j<8;j++){
          let y=247+34*j
          for(let s of sides){
            box(x+s*39-4,y-6,9,39,'#ae744a');circle(x+s*38,y,5,'#3c84ac')
            circle(x+s*35,y+15,4,'#d8fbff')
          }
          c.save();c.translate(x,y);c.rotate(PI/4);box(-15,-15,30,30,'#795e54');box(-13,-13,26,26,'#fffddd')
          circle(0,0,5,j%2?'#67b2cf':'#c5614f');c.restore()
       }
       jewel(x,232,42)
     }
     circle(170,162,162,'#533827');circle(170,162,151,'#251c17')
     for(let j=0;j<3;j++){
       const a=j*2*PI/3
       jewel(170+sin(a)*78,161-cos(a)*78,68)
     }
     rosette(170,160,21);circle(170,163,156,'#a16834',7)
     box(0,314,341,5,'#392118');box(0,426,341,5,'#392118')
     aged(w,h,1558)
   })
   slot('damask',856,0,340,512,(w,h)=>{
     box(0,0,w,h,ray(170,285,380,['#f6dbac','#deaf73','#a46035']))
     for(let i=0;i<8;i++)for(let j=0;j<12;j++){
        const x=21+i*42.5,y=21+j*42.67
        c.save();c.translate(x,y);c.rotate(PI/4);c.lineWidth=1.56;c.strokeStyle='#915c3580';c.strokeRect(-15,-15,30,30);c.restore()
        star(x,y,7,i%2?'#924d3578':'#78583576')
     }
     for(let i=0;i<5;i++){
        let x=34+i*68;rosette(x,42,26);rosette(x,473,26)
     }
     ribbon(0,0,340,18);ribbon(0,493,340,19)
     for(let x of [0,333])box(x,0,7,h,'#975017')
     aged(w,h,2159)
   })
   slot('oak',1200,0,324,512,(w,h)=>{
      box(0,0,w,h,'#8e4d2c')
      for(let i=0;i<2;i++){
         const x=6+161*i
         relief(x,16,151,108);relief(x,136,151,219);relief(x,371,151,121)
         rosette(x+76,69,36)
         for(let j=0;j<8;j++)box(x+21+j*14,155,7,183,'#5c250d')
      }
      for(let i=0;i<400;i++)box(r()*w,r()*h,1,r()*97,r()>.5?'#230f0a31':'#f1b47023')
      ribbon(0,0,w,13)
   })
   slot('stars',1536,0,512,512,(w,h)=>{
     box(0,0,w,h,ray(256,256,354,['#134559','#376b71','#734121','#aa7242']))
     for(let j=0;j<18;j++)for(let i=0;i<18;i++){
       const x=14.22+i*28.44,y=14.22+j*28.44
       star(x,y,i%2===j%2?5.71:3.46,'#f0c26e')
     }
     for(let i=0;i<48;i++){
       let a=i*PI/24
       rosette(256+224*cos(a),256+224*sin(a),15)
     }
     for(let d of [206,241,251])circle(256,256,d,'#ebbf79',4)
     jewel(256,256,84);aged(w,h,2829)
   })
   slot('floor',0,518,1024,503,(w,h)=>{
     box(0,0,w,h,'#422319')
     for(let j=0;j<22;j++)for(let i=-1;i<=4;i++){
       let x=i*256+(j%3)*85,y=j*h/22
       box(x,y,254,h/22-1,['#bc834e','#a47148','#c58e58','#b9783c'][floor(r()*4)])
       for(let n=0;n<31;n++)box(x+169*r(),y+22*r(),87*r(),1.02,r()>.6?'#e8c6a82f':'#21090524')
       for(let v of [3,249])circle(x+v,y+5,1.45,'#30150b')
     }
   })
   slot('blue',1024,518,366,501,(w,h)=>{
     box(0,0,w,h,ray(177,87,472,['#0d4765','#456166','#aa6e3f']))
     for(let i=0;i<11;i++)for(let j=0;j<16;j++)star(i*33.25+16,j*32+12,j%2?2.418:4.831,'#ffd48d')
     for(let i=0;i<4;i++){
       let x=(i+.5)*w/4
       rosette(x,471,39);star(x,416,17,'#b98339')
       for(let s of sides)circle(x+s*28,428,10,'#e9933b',4)
     }
     aged(w,h,1007)
   })
   slot('marble',1394,518,181,501,(w,h)=>{
     box(0,0,w,h,'#cf9961')
     for(let i=0;i<66;i++){
       let x=r()*w,y=r()*h,X=x+r()*72-36,Y=y+r()*193
       c.lineWidth=.69+r()*3;c.strokeStyle=['#77452bcf','#f6e2baad','#591b118c'][i%3]
       c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+28,y+53,X-49,Y-38,X,Y);c.stroke()
     }
     ribbon(0,0,w,24);ribbon(0,h-24,w,24)
   })
   slot('rail',1580,518,192,501,(w,h)=>{
     box(0,0,w,h,'#a66130')
     for(let z of [0,57,442,473])ribbon(0,z,w,29)
     relief(8,91,176,346)
     rosette(96,221,61);rosette(96,346,51)
     aged(w,h,1765)
   })
   slot('sun',1778,518,239,236,()=>jewel(119,118,117))
   slot('west',1778,761,239,239,()=>{
     circle(119,119,117,'#f8c889')
     for(let n=0;n<12;n++){
       let a=n*PI/6
       jewel(119+88*cos(a),119+88*sin(a),25)
     }
     jewel(119,119,61)
   })
 })
 const paint=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xaba499,color:0x8f8880,side:T.DoubleSide,roughness:.8,alphaTest:.45})
 const glass=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.35,color:0xffffff})
 const bulb=new T.MeshBasicMaterial({color:0xffe4be,toneMapped:false}),wood=k.mat(0x663015),brass=k.mat(0xc58b46),amber=k.mat(0xac5f26)
 const lamp=k.tex(64,64,c=>{
    const g=c.createRadialGradient(32,32,1,32,32,32)
    g.addColorStop(0,'#fff9e3f5');g.addColorStop(.125,'#ffdda8c3');g.addColorStop(.38,'#ffae583f');g.addColorStop(1,'#ff621000')
    c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const glow=new T.MeshBasicMaterial({map:lamp,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide})
 glow.userData.noShadow=glass.userData.noShadow=true
 return m.hall={paint,glass,bulb,glow,uv,wood,brass,amber}
}
function build(k,b,lod,j,lots,hallOnly=false){
 const {T,box:B,rod:R,plane:P,group:G}=k,r=k.rng(971+j),near=lod===0,m=near?palette(k):{}
 if(lod===1)primeDistrict(k,hallOnly)
 const plane=new T.PlaneGeometry(),V=new T.Vector3(),M=new T.Matrix4(),sphere=new T.SphereGeometry(1,6,4),disc=new T.CircleGeometry(1,24)
 function patch(x,y,z,w,h,mat,A,U,C,Z,rot=0){
   let uv=plane.attributes.uv;uv.setXY(0,A,1-U);uv.setXY(1,C,1-U);uv.setXY(2,A,1-Z);uv.setXY(3,C,1-Z)
   k.add(plane,mat||coal,M.makeRotationY(rot).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function tile(i,x,y,z,w,h){
   let u=i%8*.125,v=floor(i/8)*.25
   patch(x,y,z,w,h,m.sheet,u+.001,v+.001,u+.124,v+.249)
 }
 function label(i,x,y,z,w,h,rot=0){
   let u=i%4*.25,v=floor(i/4)/16
   patch(x,y,z,w,h,m.letters,u+.001,v+.001,u+.249,v+.0615,rot)
 }
 function shade(x,y,z,w,h){patch(x,y-h*.5,z,w,h,m.dark,0,0,1,1)}
 function roundel(x,y,z,w,h,c){k.add(disc,c,M.makeScale(w,h,1).setPosition(x,y,z))}
 function globe(x,y,z,w,h,c){k.add(sphere,c,M.makeScale(w,h,w).setPosition(x,y,z))}
 function body(poly,h,y,c){
   const mesh=new T.ExtrudeGeometry(new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z))),{depth:h+1,bevelEnabled:false})
   mesh.rotateX(-H);mesh.translate(0,y-1,0)
   if(near){
     const {position:v,normal:n,uv}=mesh.attributes,colors=[],wall=new T.Color(c),roof=new T.Color(r()<.4?0x897965:0xaaa39b)
     for(let i=0;i<v.count;i++){
        let x=v.getX(i),z=v.getZ(i),up=n.getY(i)>.8,f=up?.98:v.getY(i)<y?.75:1.27
        let color=up?roof:wall
        uv.setXY(i,(up?x:x*n.getZ(i)-z*n.getX(i))/3.41,(up?z:v.getY(i)-y)/3.41)
        colors.push(color.r*f,color.g*f,color.b*f)
     }
     mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   }
   k.add(mesh,m.brick||c);mesh.dispose()
 }
 function ring(x,y,z,radius,t,c,start=0,end=2*PI,n=32){
    const shape=new T.RingGeometry(max(.008,radius-t*.5),radius+t*.5,n,1,start,end-start)
    shape.translate(x,y,z);k.add(shape,c);shape.dispose()
 }
 function roofGable(w,h,d,y,c){
   const shape=new T.Shape([new T.Vector2(-w*.5,0),new T.Vector2(w*.5,0),new T.Vector2(0,h)])
   const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});g.translate(0,y,-d+.024);k.add(g,c);g.dispose()
 }
 // The west elevation. The four doors, horseshoes and window clusters use
 // a single proportional grid so the tracery stays aligned with the piers.
 function synagogue(f){
   const half=f.w*.5
   G(half,0,0,0,()=>{
    const stone=0xd8c19b,shadeStone=0x917b5e,midStone=0xbca47c,lightStone=0xead7ae
    const blue=0x28323e,glass=0x1e2633,lead=0x4b4a4b
    if(near){
      const body=0xc8a773
      B(0,.473,-11.88,f.w,2.153,23.861,body)
      B(0,14.882,-11.879,f.w,1.047,23.861,body)
      B(0,7.729,-23.43,f.w,13.263,.623,body)
      for(let s of sides){
         B(s*(half-.226),7.682,-11.868,.45,13.68,23.554,body)
         B(s*(half*.5+.877),7.762,-.123,half-1.752,13.736,.35,body)
      }
      B(0,9.338,-.116,3.561,10.496,.344,body)
      G(0,floorY,0,0,()=>sanctuary(k,m))
    }else B(0,7.499,-11.879,f.w,15.813,23.861,0xc8a773)
    B(0,15.984,-11.819,8.19,1.232,23.745,stone)
    roofGable(8.764,4.106,23.708,16.493,midStone)
    const theta=atan2(4.106,4.382)
    for(let d of [-1,1])B(2.211*d,18.62,-11.758,6.227,.126,23.821,0x57585a,0,0,-theta*d)
    for(let d of [-1,1])B(d*6.237,15.581,-11.717,3.414,.082,23.541,0x66584c)
    if(lod===2)return
    // Unusually low adjacent building at No. 10 leaves the south wall in view.
    if(near){
      G(half+.016,0,.029,H,()=>{
        let side=new T.PlaneGeometry(23.73,15.32)
        side.translate(11.865,7.706,0)
        let tint=new T.Color(0xe4ad77),uv=side.attributes.uv,colors=[]
        for(let j=0;j<4;j++){
          uv.setXY(j,uv.getX(j)*7.11,uv.getY(j)*4.58)
          colors.push(tint.r,tint.g,tint.b)
        }
        side.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        k.add(side,m.brick||midStone);side.dispose()
        B(2.325,11.417,.063,4.615,7.83,.126,stone)
        for(let x of [.227,2.312,4.4]){
          B(x,11.346,.187,.334,8.154,.199,midStone)
          for(let y=7.401;y<15.171;y+=.309)P(x,y,.294,.321,.016,lightStone)
          for(let y of [9.261,13.643,15.093])B(x,y,.216,.473,.148,.217,cream)
        }
        for(let y of [7.56,9.326,13.561,15.372])B(2.347,y,.171,4.721,.141,.149,trim)
        for(let x of [1.27,3.326]){
          roundel(x,11.992,.147,.327,.327,shadeStone)
          B(x,11.483,.154,.655,.984,.034,shadeStone)
          ring(x,11.992,.19,.359,.113,marble,0,PI)
          for(let d of [-1,1])B(x+d*.342,11.483,.202,.098,1.046,.117,marble)
        }
        B(11.97,15.409,.094,23.788,.219,.277,trim)
        for(let x of [4.789,16.829])R(x,6.417,.144,x,15.348,.144,.072,0x5d4d3f,6)
      })
    }
    // Brownstone courses with darker shadow bands
    if(near){
      B(0,9.767,.11,f.w,11.36,.139,stone)
      for(let s of sides)B(s*(half*.5+.877),2.279,.11,half-1.752,3.591,.139,stone)
      B(0,2.771,.158,.451,2.805,.315,midStone)
      B(0,1.494,.245,3.541,.13,.866,shadeStone)
    }else B(0,7.964,.11,f.w,14.966,.139,stone)
    for(let [y,height,depth] of [[.79,.261,.294],[1.77,.12,.315],[5.953,.175,.348],[6.135,.116,.283],[9.145,.187,.352],[15.37,.133,.281]]){
      if(near&&y<4){
        for(let s of sides)B(s*(half*.5+.896),y,.204,half-1.731,height,depth,midStone)
        continue
      }
      B(0,y,.204,f.w+.094,height,depth,midStone)
      if(near){B(0,y+.073,.26,f.w+.137,.049,depth+.065,lightStone);shade(0,y-.089,.208,f.w,.371)}
    }
    if(near)for(let y=1.044;y<15.3;y+=.245){
      if(y<4.1){for(let s of sides)P(s*(half*.5+.877),y,.189,half-1.752,.01,0xbfa887)}
      else P(0,y,.189,f.w,.01,0xbfa887)
    }
    B(0,11.028,.236,7.65,11.739,.224,stone)
    for(let d of [-1,1]){
      B(6.088*d,9.01,.187,3.65,.117,.286,ochre)
      B(6.088*d,15.282,.184,3.65,.222,.326,midStone)
      B(6.088*d,15.56,.188,3.65,.164,.401,cream)
      for(let x of [d*4.157,d*7.832]){
        B(x,10.88,.264,.648,9.57,.36,midStone)
        B(x,11.988,.421,.481,5.98,.194,stone)
        if(near){
          B(x,15.33,.304,.838,.29,.531,lightStone)
          for(let y of [6.2,8.946,9.246,11.88,14.557,15.601])B(x,y,.393,.726,.129,.376,trim)
          for(let y=6.41;y<15.38;y+=.332)P(x,y,.523,.481,.014,trim)
          roundel(x,15.091,.543,.176,.176,shadeStone)
          ring(x,15.091,.564,.174,.049,cream)
        }
      }
    }
    const cap=(x,y,s)=>{
      B(x,y,.231,.841*s,.223*s,.839*s,marble)
      for(let a of [-1,1])for(let b of [-1,1]){
         if(!near&&b===-1)continue
         R(x+.235*a*s,y,.247+.227*b*s,x+.235*a*s,y+1.135*s,.247+.227*b*s,.049*s,stone,6)
         if(near)B(x+.235*a*s,y+.996*s,.247+.227*b*s,.155*s,.146*s,.144*s,cream)
      }
      B(x,y+1.146*s,.231,.751*s,.135*s,.768*s,cream)
      R(x,y+1.162*s,.231,x,y+1.437*s,.231,.314*s,midStone,8)
      globe(x,y+1.434*s,.231,.321*s,.278*s,stone)
      R(x,y+1.57*s,.231,x,y+1.947*s,.231,.027*s,ochre,6)
      if(near)for(let a=0;a<6;a++){
        const u=a*PI/3,v=u+2*PI/3
        R(x+sin(u)*.136*s,y+(1.959+cos(u)*.136)*s,.281,x+sin(v)*.136*s,y+(1.959+cos(v)*.136)*s,.281,.011*s,midStone,4)
      }
    }
    for(let d of [-1,1]){cap(d*7.832,15.775,.926);cap(d*4.157,16.466,.989)}
    cap(0,20.717,1.048)
    for(let d of [-1,1]){
       B(d*2.123,18.547,.225,6.092,.199,.397,cream,0,0,-theta*d)
       if(near)for(let z=0;z<8;z++){
         let x=(.366+z*.51)*d,y=20.259-abs(x)*.938
         B(x,y,.356,.182,.696,.255,midStone)
         B(x,y-.254,.49,.254,.121,.171,cream)
         roundel(x,y+.147,.497,.081,.081,shadeStone)
       }
    }
    // Gable oculus and broad recessed arch
    roundel(0,18.224,.393,.468,.468,blue)
    for(let [rad,c] of [[.556,cream],[.731,trim]])ring(0,18.224,.471,rad,.126,c)
    for(let d of [-1,1])B(d*1.799,17.742,.373,4.786,.128,.258,midStone,0,0,-theta*d)
    const centre=12.194
    for(let [rad,t,c,z] of [[3.957,.327,lightStone,.426],[3.715,.166,midStone,.453],[3.548,.208,shadeStone,.431],[3.347,.164,stone,.478],[3.14,.194,midStone,.504]])
      ring(0,centre,z,rad,t,c,0,PI,48)
    roundel(0,centre,.382,2.982,2.982,glass)
    ring(0,centre,.423,2.958,.159,midStone,0,PI*2,60)
    ring(0,centre,.468,2.825,.093,lightStone,0,PI*2,60)
    if(near){
      // Twelve radial lobes, raised joining collars, mullions and colored leaded lights.
      for(let j=0;j<12;j++){
        let a=PI*j/6,x=sin(a),v=cos(a)
        let radius=2.168
        roundel(radius*x,centre+radius*v,.401,.519,.519,j%2?0x293953:0x25354a)
        ring(radius*x,centre+radius*v,.476,.571,.103,midStone,0,2*PI,22)
        ring(radius*x,centre+radius*v,.495,.472,.028,ochre,0,2*PI,22)
        for(let k=0;k<5;k++){
          let u=a+PI*2*k/5
          roundel(radius*x+sin(u)*.308,centre+radius*v+cos(u)*.308,.415,.157,.157,[0x263854,0x582832,0x514844,0x30485d,0x613435][(k+j)%5])
        }
        let angle=a+PI/12,X=sin(angle),Y=cos(angle)
        R(.397*X,centre+.397*Y,.464,2.158*X,centre+2.158*Y,.464,.051,midStone,6)
        R(.61*x,centre+.61*v,.419,2.655*x,centre+2.655*v,.419,.0145,lead,4)
        for(let s of [.469,1.52,2.086])globe(X*s,centre+Y*s,.481,.076,.076,cream)
        let u=2.682*X,w=centre+2.682*Y
        roundel(u,w,.426,.154,.154,0x755c3e);ring(u,w,.461,.116,.04,cream,0,2*PI,12)
      }
      ring(0,centre,.473,.481,.123,cream)
      ring(0,centre,.411,1.52,.041,lead,0,PI*2,48)
      ring(0,centre,.416,.894,.029,lead)
      roundel(0,centre,.423,.239,.239,0x62423b)
      for(let j=0;j<6;j++){
         let a=PI*j/3,v=a+2*PI/3
         R(.327*sin(a),centre+.327*cos(a),.479,.327*sin(v),centre+.327*cos(v),.479,.023,gold,5)
      }
    }
    // Keyhole portals and high lancets
    function portal(x,y,w,h,z,door=false,ornate=false){
       const rad=w*.5,cy=y+h
       if(near){
         if(!door)tile(29,x,y+h*.413,z+.048,w*.769,h*.827)
         else if(abs(x)>2)for(let s of sides)patch(x+.194*s*w,y+h*.413,z+.048,w*.386,h*.827,m.hall.paint,...m.hall.uv.oak)
       }
       else P(x,y+h*.441,z,w*.769,h*.887,coal)
       roundel(x,cy,z+.027,rad,rad,glass)
       ring(x,cy,z+.067,rad,.142,midStone,-.55,PI+.55,26)
       if(!near)return
       ring(x,cy,z+.081,rad+.131,.105,cream,-.55,PI+.55,30)
       ring(x,cy,z+.103,rad-.068,.044,ochre,-.55,PI+.55,30)
       for(let f of [-1,1]){
         let X=x+f*w*.417
         B(X,y+h*.436,z,.086,h*.873,.132,midStone)
         R(X,y+.022,z+.057,X,y+h*.83,z+.057,ornate?.079:.045,ornate?0xb39878:0xd6bf96,8)
         B(X,y+h*.839,z+.084,ornate?.301:.182,.142,.205,cream)
         B(X,y+.099,z+.057,ornate?.237:.168,.204,.201,trim)
       }
       B(x,y+h*.823,z+.078,w+.105,.108,.185,midStone)
       if(ornate){
          for(let j=0;j<16;j++){
            let a=PI*j/8
            if(sin(a)>-.672)R(x,cy,z+.061,x+cos(a)*(rad-.121),cy+sin(a)*(rad-.121),z+.061,.019,lead,4)
          }
          ring(x,cy,z+.08,rad*.461,.037,lead)
          if(door&&abs(x)<2)for(let f of sides){
            const X=x+f*.673
            B(X,2.836,-.095,.103,2.571,.973,0x47231a)
            for(let t of sides)patch(X+t*.061,2.837,-.096,.911,2.486,m.hall.paint,...m.hall.uv.oak,t*H)
            B(X-f*.091,2.599,-.469,.073,.511,.039,gold)
            B(X-f*.086,2.231,-.429,.084,.195,.086,trim)
          }
          else if(door)for(let f of sides){
            globe(x+f*.134,y+1.04,z+.167,.041,.045,gold)
            R(x+f*.134,y+.914,z+.111,x+f*.134,y+1.268,z+.111,.019,coal,6)
          }
          B(x,cy+rad+.142,z+.077,.183,.23,.232,cream)
       }
    }
    for(let d of [-1,1]){
       portal(d*6.021,1.609,2.089,3.116,.292,true,true)
       portal(d*6.021,9.346,2.013,2.784,.278,false,true)
       for(let a of [-1,1])portal(d*6.037+a*.61,6.327,.908,1.574,.299)
       portal(d*.976,1.609,1.811,3.048,.421,true,true)
       portal(d*2.702,2.699,.706,1.678,.421)
       if(near){
          B(d*4.12,3.508,.218,.487,4.865,.493,midStone)
          for(let y=1.43;y<5.87;y+=.234)P(d*4.12,y,.469,.475,.021,stone)
          for(let y of [1.275,5.753,6.316])B(d*4.12,y,.316,.785,.16,.494,cream)
       }
    }
    for(let j=-2;j<=2;j++)portal(j*1.051,6.394,.792,1.492,.407)
    if(!near)return
    for(let x of [-6.02,0,6.02]){
      const width=x?2.1:4.142
      for(let j=0;j<10;j++){
        let y=(j+1)*.154,z=2.53-.205*j
        B(x,y*.5-.025,z,width,y+.05,.214,0x948573)
        B(x,y,z+.085,width+.01,.031,.078,0xc1b2a0)
      }
      for(let f of [-1,1]){
        let X=x+width*.487*f
        for(let j=0;j<11;j++)B(X,1.974-j*.144,.552+j*.202,.033,.964,.035,iron)
        R(X,2.468,.531,X,1.028,2.607,.036,coal,6)
        B(X,.563,2.607,.079,1.104,.078,iron)
        globe(X,1.127,2.607,.081,.081,black)
      }
    }
    for(let d of [-1,1]){
       for(let x of [d*2.716,d*4.737,d*7.821]){
          for(let h=0;h<5;h++)B(x+h*.107*d,.566,.497,.032,1.366,.034,iron)
       }
       B(d*3.6,.76,.441,2.801,1.588,.237,trim)
       for(let j=0;j<3;j++)P(d*3.605,.173+j*.351,.564,2.797,.067,stone)
    }
    for(let [x,z,s,w] of [[-5.104,3.063,0,6.149],[5.104,3.063,0,6.149],[-8.131,1.646,H,2.8],[8.131,1.646,H,2.8]]){
      G(x,0,z,s,()=>{
       let n=round(w/.135)
       for(let i=0;i<=n;i++){
         let u=(i/n-.5)*w
         B(u,.553,0,.022,1.318,.028,iron)
         if(i%8===0){B(u,.686,0,.052,1.476,.053,coal);globe(u,1.438,0,.053,.062,iron)}
       }
       for(let y of [.154,1.005,1.157])B(0,y,0,w,.036,.038,iron)
      })
    }
    for(let s of sides){
      B(s*1.981,.749,3.063,.092,1.532,.094,iron)
      globe(s*1.981,1.571,3.063,.09,.097,black)
      R(s*1.981,1.161,3.063,s*1.981,1.047,2.593,.035,coal,6)
    }
    B(-3.612,1.681,3.107,.976,1.85,.073,navy)
    tile(30,-3.612,1.681,3.148,.938,1.783)
   })
 }
 function sanctuary(k,m){
   const {paint,glass,glow,bulb,uv,wood,amber,brass}=hallFinishes(k,m)
   const walnut=0x4b2514,mahogany=0x773219,pale=0xd7af74,faience=0xb8753e,burgundy=0x6b1421
   const ankle=new T.OctahedronGeometry(1,0)
   function stamp(key,x,y,z,w,h,mat=paint){patch(x,y,z,w,h,mat,...uv[key])}
   function finish(g,key,mat=paint){
     const [l,t,r,b]=uv[key],q=g.attributes.uv
     for(let i=0;i<q.count;i++)q.setXY(i,l+(r-l)*q.getX(i),1-b+(b-t)*q.getY(i))
     k.add(g,mat);g.dispose()
   }
   const decal=new T.PlaneGeometry()
   function horizontal(key,x,y,z,w,d,up=true,mat=paint){
     const [l,t,r,b]=key?uv[key]:[0,0,1,1]
     const U=decal.attributes.uv
     U.setXY(0,l,1-t);U.setXY(1,r,1-t);U.setXY(2,l,1-b);U.setXY(3,r,1-b)
     k.add(decal,mat,M.makeRotationX(up?-H:H).scale(V.set(w,d,1)).setPosition(x,y,z))
   }
   const column=(x,y,z,h)=>{
     const barrel=new T.CylinderGeometry(.158,.201,h,10,1,true)
     barrel.translate(x,y+h/2,z);finish(barrel,'marble')
     for(let [v,r,t,col]of [[0,.26,.21,walnut],[.21,.229,.071,brass],[h-.132,.283,.132,amber],[h-.244,.22,.072,brass]])R(x,y+v,z,x,y+v+t,z,r,col,8)
   }
   function lamp(x,y,z,r=.063){
     k.add(ankle,bulb,M.makeScale(r,r*1.43,r).setPosition(x,y,z))
     P(x,y,z,r*7.2,r*7.2,glow)
     P(x,y,z,r*6.4,r*6.4,glow,H)
   }
   function bench(x,y,z,w,upstairs=false){
     B(x,y+.519,z+.228,w,.738,.074,wood,0,.117)
     B(x,y+.928,z+.264,w+.062,.108,.139,amber)
     B(x,y+.464,z-.052,w,.091,.519,mahogany)
     if(!upstairs){
       horizontal(null,x,y+.012,z+.182,w+.22,.826,true,m.dark)
       B(x,y+.23,z+.211,w-.032,.146,.097,walnut)
     }
     for(let s of sides){
       const X=x+s*(w*.5-.048)
       B(X,y+.361,z,.094,.724,.571,mahogany)
       if(!upstairs){
         B(X,y+.738,z-.03,.124,.066,.632,amber)
         roundel(X,y+.912,z+.347,.044,.044,gold)
       }
     }
   }
   // Split-level chamber. Keep a clear aisle between each bank of seats.
   B(0,-.128,-11.528,15.73,.218,23.014,walnut)
   for(let j=0;j<6;j++)for(let s of sides)horizontal('floor',s*3.892,.002,-1.919-j*3.838,7.784,3.838)
   B(0,12.765,-11.537,15.677,.14,23.118,pale)
   for(let j=0;j<3;j++){
     const vault=new T.CylinderGeometry(4.084,4.084,7.679,24,1,true,-H,PI)
     vault.rotateX(-H);vault.scale(1,.429,1);vault.translate(0,10.907,-3.842-j*7.68)
     finish(vault,'stars')
   }
   for(let s of sides){
     for(let z of rowsPews){
        bench(s*2.191,0,z,1.972)
        bench(s*6.118,0,z,2.282)
     }
     // Rear lobby returns and the U-shaped upper gallery.
     B(s*5.872,2.001,-1.276,3.734,4.026,2.566,walnut)
     B(s*5.882,3.933,-12.836,3.913,.321,20.512,mahogany)
     for(let i=0;i<5;i++){
       const z=bays[i]-1.979
       horizontal('stars',s*5.87,3.757,z,3.744,3.951,false)
       horizontal('stars',s*5.872,10.926,z,3.802,3.953,false)
       B(s*5.912,10.998,z,3.821,.13,3.957,pale)
       for(let j=0;j<3;j++)bench(s*6.016,4.094,z+(j-1)*1.223,2.427,true)
     }
     G(s*7.606,0,-12.935,-s*H,()=>{
       for(let i=-2;i<=2;i++){
         const x=i*3.957
         stamp('oak',x,.646,.01,3.957,1.292)
         stamp('damask',x,2.529,.006,3.957,2.476)
         stamp('damask',x,7.554,.011,3.957,6.924)
         for(let j=0;j<2;j++){
            const y=j?7.176:2.208,w=j?2.06:1.76,h=j?3.831:2.382
            B(x,y-h*.149,.039,w+.171,h*.708,.086,walnut)
            stamp('light',x,y,.091,w,h,glass)
            B(x,y-h/2-.051,.11,w+.245,.169,.218,amber)
            if(j){
              ring(x,y+.885,.156,1.091,.092,brass,0,PI,20)
              for(let t of sides)B(x+t*1.081,y-.55,.142,.097,2.847,.101,pale)
            }
         }
         for(let Y of [1.241,3.669,4.109,10.72])B(x,Y,.064,3.957,.121,.168,wood)
       }
     })
     for(let z of bays){
       column(s*4.079,.024,z,3.941);column(s*4.079,4.083,z,4.841)
       for(let y of [3.677,8.901])B(s*4.079,y,z,.65,.137,.69,faience)
       B(s*4.079,8.644,z,.542,.213,.543,walnut)
       B(s*4.079,8.778,z,.642,.077,.624,brass)
       for(let y of [2.399,6.907]){
          R(s*4.019,y-.199,z,s*3.723,y-.119,z,.036,brass,4)
          for(let t of sides){
            R(s*3.784,y-.131,z,s*3.681,y,z+t*.21,.021,amber,4)
            lamp(s*3.681,y+.042,z+t*.21,.071)
          }
       }
     }
     G(s*4.079,0,-12.935,-s*H,()=>{
        B(0,3.97,.171,19.947,.362,.226,wood)
        for(let y of [3.779,4.061,4.953])B(0,y,.261,19.986,.088,.124,y>4.8?amber:brass)
        for(let i=-2;i<=2;i++){
           const u=i*3.957,R=1.9785
           for(let n=-5;n<=5;n++){
             let X=u+n*.3597
             stamp('rail',X,4.505,.228,.345,.834)
             B(X-.168,4.497,.229,.036,.906,.073,wood)
           }
           // A spandrel plate with a true semicircular cut beneath it.
           const t=new T.Shape();t.moveTo(-R,10.931);t.lineTo(R,10.931)
           for(let j=0;j<=20;j++)t.lineTo(R*cos(PI*j/20),8.892+R*sin(PI*j/20))
           t.closePath()
           const g=new T.ShapeGeometry(t),tex=g.attributes.uv
           for(let j=0;j<tex.count;j++)tex.setXY(j,(tex.getX(j)+R)/(2*R),(tex.getY(j)-8.892)/2.042)
           g.translate(u,0,.061);finish(g,'damask')
           for(let [r,w,c,d]of [[1.951,.142,walnut,.116],[1.889,.083,brass,.131],[1.819,.071,amber,.141]])ring(u,8.892,d,r,w,c,0,PI,22)
           for(let j=1;j<18;j++){
              let a=PI*j/18
              stamp('sun',u+1.933*cos(a),8.891+1.933*sin(a),.154,.127,.127)
           }
           B(u,10.83,.117,3.953,.103,.139,mahogany)
           stamp('sun',u,10.431,.177,.516,.516,glass)
        }
     })
   }
   // Gallery above entrance, original radial window and relief paneling.
   B(0,3.971,-1.627,8.165,.369,3.147,wood)
   horizontal('damask',0,3.755,-1.672,8.154,3.087,false)
   for(let i=-11;i<=11;i++){
     G(i*.354,0,-3.234,PI,()=>stamp('rail',0,4.532,0,.35,.87))
   }
   for(let y of [3.821,4.09,4.976])B(0,y,-3.265,8.32,.119,.191,amber)
   G(0,0,-.401,PI,()=>{
      for(let s of sides){
         stamp('oak',s*2.803,1.785,0,2.066,3.573)
         stamp('oak',s*5.951,2.014,2.189,3.821,3.917)
         B(s*1.856,1.341,.034,.163,2.776,.207,brass)
      }
      stamp('oak',0,3.151,.033,3.637,1.287)
      stamp('blue',0,8.34,.003,7.976,8.347)
      stamp('west',0,9.025,.025,5.354,5.354,glass)
      ring(0,9.025,.047,2.675,.208,brass)
      ring(0,9.025,.064,2.808,.127,walnut)
      for(let j=-2;j<3;j++)stamp('light',j*1.111,5.39,.031,.742,1.227,glass)
   })

   // East end. A blue and gold light above the carved and gilded ark.
   G(0,0,-22.898,0,()=>{
     for(let i=-1;i<=1;i++){
       stamp('oak',i*5.111,1.238,0,5.115,2.501)
       stamp('damask',i*5.111,3.641,0,5.115,2.329)
       stamp('blue',i*5.111,8.753,0,5.115,7.894)
     }
     for(let i=-2;i<=2;i++){
       stamp('blue',i*1.553,9.314,.018,1.554,6.642)
       stamp('oak',i*1.553,2.212,.033,1.553,4.397)
     }
     stamp('east',0,9.806,.059,5.397,5.397,glass)
     for(let [r,t,c]of [[2.667,.11,brass],[2.823,.176,walnut],[2.977,.126,faience]])ring(0,9.806,.133,r,t,c,0,PI*2,56)
     ring(0,9.756,.195,3.232,.194,pale,0,PI,32)
     for(let s of sides){
       B(s*3.543,7.517,.135,.67,6.398,.322,amber)
       stamp('damask',s*3.543,7.519,.311,.631,6.347)
       for(let i=0;i<2;i++){
          const u=s*(1.277+i*1.117)
          B(u,5.577,.059,.796,2.472,.112,walnut)
          stamp('light',u,5.577,.132,.607,2.321,glass)
          ring(u,6.448,.157,.364,.061,brass,0,PI,15)
       }
       for(let y of [1.232,2.439,4.36])B(s*3.972,y,.111,7.221,.126,.28,wood)
       for(let i=0;i<4;i++){
         const x=s*(1.068+i*.572)
         B(x,2.351,.327,.523,4.64,.49,mahogany)
         stamp('oak',x,2.313,.583,.497,4.484)
       }
     }
     // Reading platform and a freestanding lectern.
     for(let j=0;j<4;j++){
       const radius=2.206-j*.164
       R(0,.172*j,1.09,0,.172*j+.17,1.09,radius,burgundy,20)
       R(0,.172*j+.116,1.09,0,.172*j+.138,1.09,radius+.008,amber,20)
     }
     B(0,2.527,.533,2.061,3.734,.855,wood)
     B(0,2.425,.982,1.726,3.208,.066,burgundy)
     for(let n=-8;n<=8;n++)B(n*.094,2.397,1.044,.046,3.088,.065,n%2?0x8d1e20:0x701019)
     stamp('sun',0,2.979,1.081,.625,.625)
     for(let s of sides){
       for(let i=0;i<2;i++)column(s*(1.04+i*.36),.717,1.016,3.454)
       B(s*1.214,4.261,1.024,.934,.211,.801,mahogany)
       globe(s*1.214,4.512,1.051,.161,.212,brass)
     }
     for(let [y,w,d,c]of [[.824,3.254,.111,amber],[3.952,3.267,.152,brass],[4.109,3.585,.178,wood]])B(0,y,1.074,w,d,.723,c)
     roundel(0,4.711,1.016,.978,.981,walnut)
     stamp('sun',0,4.711,1.027,1.77,1.77)
     ring(0,4.711,1.081,1.014,.137,brass)
     for(let i=0;i<20;i++){
       let a=i*PI/10
       lamp(1.046*cos(a),4.711+1.046*sin(a),1.149,.046)
     }
     B(0,1.226,2.157,1.16,1.068,.439,wood)
     stamp('rail',0,1.232,2.399,.883,.958)
     B(0,1.781,2.204,1.391,.106,.669,mahogany,0,.166)
   })
   // Timber bimah, lamps and an open volume, clear of both aisles.
   B(0,.164,-11.75,2.203,.318,2.15,wood)
   B(0,.328,-11.75,2.124,.042,2.059,burgundy)
   B(0,.857,-12.112,1.132,1.027,.867,walnut)
   B(0,1.382,-12.087,1.449,.122,.872,amber,0,.218)
   for(let s of sides){
     B(.249*s,1.499,-12.054,.497,.063,.628,0xd5bc91,0,.221,s*.071)
     for(let i=0;i<10;i++)P(.264*s,1.59-.014*i,-12.281+i*.055,.347,.006,wood,0,-H+.22,s*.071)
     for(let t of sides){
       const x=s*1.033,z=t*.99-11.753
       R(x,.285,z,x,1.599,z,.078,wood,8)
       globe(x,1.614,z,.117,.101,brass)
       R(x,1.638,z,x,2.058,z,.038,amber,6)
       lamp(x,2.138,z,.1)
     }
     B(s*1.041,1.174,-11.75,.089,.118,2.035,wood)
     for(let i=0;i<10;i++)B(s*1.037,.75,-12.634+i*.195,.046,.777,.046,mahogany)
     B(s*.779,1.144,-10.747,.563,.087,.095,amber)
   }
   // Layered chandelier with individual arms, rim, drops, and emissive lights.
   function chandelier(X,Y,Z,s){
     const rod=(x,y,z,u,v,d,r,c=brass)=>R(X+x*s,Y+y*s,Z+z*s,X+u*s,Y+v*s,Z+d*s,r*s,c,5)
     R(X,Y,Z,X,12.595,Z,.033,brass,5)
     for(let i=0;i<5;i++)globe(X,Y+s*(i*.537+.147),Z,(.121+i*.011)*s,.19*s,i%2?brass:amber)
     for(let t=0;t<3;t++){
       const y=.194+t*.842,r=[1.401,.921,.483][t],n=t===0?16:t===1?12:8
       for(let j=0;j<n;j++){
         const a=2*PI*j/n,x=r*cos(a),z=r*sin(a),b=2*PI*(j+1)/n
         rod(x,y,z,r*cos(b),y,r*sin(b),.043)
         rod(x,y,z,x*1.131,y+.161,z*1.131,.027)
         rod(x*1.131,y+.161,z*1.131,x*1.131,y+.31,z*1.131,.052)
         lamp(X+x*1.131*s,Y+(y+.383)*s,Z+z*1.131*s,.078*s)
         if(j%2===0){
           rod(x,y,z,0,y+.766,0,.029)
           rod(x,y,z,x,y-.198,z,.014)
           k.add(ankle,brass,M.makeScale(.061*s,.131*s,.061*s).setPosition(X+x*s,Y+(y-.231)*s,Z+z*s))
         }
       }
     }
     lamp(X,Y-.094*s,Z,.207*s)
   }
   chandelier(0,4.188,-11.798,1)
   chandelier(0,3.221,-18.923,.441)
   decal.dispose();ankle.dispose()
 }
 function escape(x,y,w,n,step,t){
   for(let j=0;j<n;j++){
     let Y=y+j*step,s=j%2?1:-1
     B(x,Y,.563,w,.067,.897,t)
     for(let h of [.095,.795])B(x,Y+h,1.021,w,.035,.045,t)
     for(let i=0;i<17;i++)P(x+w*(i/16-.5),Y+.422,1.032,.029,.788,t)
     for(let d of [-1,1]){
        B(x+d*w/2,Y+.382,1.022,.032,.852,.032,t)
        B(x+d*w/2,Y+.794,.543,.037,.035,.961,t)
        B(x+d*w/2,Y-.279,.478,.045,.049,.988,t,0,-.618)
     }
     if(j>=n-1)continue
     let u=w*.64
     for(let z of [.273,.657])B(x,Y+step*.5,z,hypot(u,step),.081,.051,t,0,0,atan2(step,s*u))
     for(let j=1;j<11;j++)B(x+s*(j/11-.5)*u,Y+j*step/11,.462,.138,.029,.398,t)
   }
 }
 function blade(i,x,y,c){
   const tall=[2,5,6,7,10,11,13,14,16,18,20,24,26,28,29,32,34,35,36].includes(i)
   if(!tall)return
   let s=i%3===0?2.874:2.188,w=i%3===0?.944:.708,u=i*.0244140625
   B(x,y,.785,.141,s+.085,w+.087,iron)
   for(let f of [-1,1]){
     B(x,y+s*.39*f,.37,.098,.088,.861,iron)
     patch(x+f*.077,y,.785,w,s,m.letters,u+.0007,.8133,u+.02372,.999,H*f)
   }
   if(i===7||i===14||i===20||i===26){
     B(x,y-1.748,.716,.095,.91,1.135,c)
     for(let f of [-1,1])label(i===7?47:42,x+f*.055,y-1.748,.716,1.091,.854,H*f)
   }
 }
 function goods(x,n,depth){
   for(let i=0;i<n;i++){
      let X=x+(i-(n-1)*.5)*.624
      B(X,.369,depth,.599,.676,.557,0xb78d56)
      B(X,.612,depth+.296,.579,.104,.031,0xe0c58e)
      for(let h of [.259,.422])B(X,h,depth+.285,.548,.049,.011,0x735137)
      let c=[0x648335,0xd9822b,0xb12e1d,0x476f34,0xddb23b][(i+n)%5]
      for(let j=0;j<13;j++)globe(X+(j%4-1.5)*.122,.746+floor(j/12)*.097,depth+(floor(j/4)%3-1)*.157,.076,.089,c)
      if(i%2===0)label(46,X,.54,depth+.319,.372,.142)
   }
 }
 function storefront(i,w,t,lo,variation=0){
   const c=shops[i][2],bright=i%3===1,base=i===30?.891:.614
   const top=min(lo-.275,i===30?3.097:3.727),sg=min(.846,top*.23),h=top-sg
   const n=max(2,round(w/1.841)),a=w/n,door=(i+variation)%n
   B(w/2,h*.5-.029,.043,w-.042,h+.211,.101,black)
   for(let j=0;j<n;j++){
     let X=a*(j+.5),u=a-.087,open=j===door,s=bright?0xb1aca0:iron
     if(i===17||i===15||!open&&i%7===4&&j%2===0){
       tile(20+(i+j)%2,X,h*.5,.108,u,h)
     }else{
       let y=open?.048:base
       tile(12+(i*j+variation+j)%8,X,(y+h)/2,.116,u,h-y)
       B(X,h-.361,.141,u,.044,.086,s)
       if(open){
         for(let f of [-1,1]){
           B(X+f*min(.477,u*.39),1.195,.159,.054,2.391,.091,s)
           B(X+f*.101,1.025,.219,.025,.401,.033,0xb19c6b)
         }
         B(X,.044,.281,u,.133,.529,0x83786e)
         if(i%3!==0)label(45,X,1.743,.142,.537,.261)
       }else{
         B(X,base*.5-.048,.14,u,base+.113,.099,t)
         B(X,base,.154,u+.047,.082,.159,s)
         if(j===0||j===n-1||i%2===0)tile(22+(i+j)%6,X,1.642,.143,.623,.943)
         if(j%3===1)for(let d of [-1,1])B(X+.344*d,1.816,.178,.046,1.487,.041,s)
       }
     }
     B(j*a+.069,h*.5,.169,.14,h,.274,s)
   }
   B(w-.078,h*.5,.169,.131,h,.274,iron)
   B(w*.5,top-sg*.5,.192,w-.031,sg,.377,c)
   label(i,w*.5,top-sg*.5,.389,w-.127,sg-.044)
   if((i%4!==3&&i!==30||i===7)&&i!==40){
     B(w*.5,top+.007,.672,w-.077,.043,1.161,c,0,.209)
     B(w*.5,top-.141,1.204,w-.071,.127,.069,c)
     if(i%2===0)for(let j=0;j<9;j++)P((j+.54)*w/9,top-.141,1.242,.173,.111,cream)
     label(i,w*.5,top-.426,1.249,w-.126,.637)
     B(w*.5,top-.425,1.206,w-.097,.669,.057,c)
   }
   if(i===3||i===13||i===24||i===32||i===44)goods(door>=n*.5?w*.286:w*.678,min(5,floor(w*.48/.624)),.783)
   if((i===7||i===11||i===28||i===29)&&w>4.8){
     let x=door===0?w-.789:.779
     B(x,.714,.623,.625,1.411,.122,0x985143)
     tile(i%2?24:25,x,.72,.693,.562,1.293)
   }
   if(i%3===0||[2,5,7,10,11,28,29].includes(i)){
     for(let d of [.194,.803]){
       R(w*d,top+.164,.149,w*d,top+.294,.783,.024,iron,5)
       B(w*d,top+.211,.776,.216,.091,.142,iron,0,-.721)
       P(w*d,top+.193,.854,.177,.073,0xffd590)
     }
   }
 }
 function mall(i,w,h,side){
   if(i===30&&!side){
     let width=5.348,half=(w-width)*.5
     for(let f of [-1,1]){
       let start=f<0?0:half+width
       G(start,0,0,0,()=>{
         for(let u=0;u<3;u++)G(u*half/3,0,0,0,()=>storefront(f<0?[48,43,44][u]:[46,40,40][u],half/3,ochre,3.286,u))
         label(f<0?30:41,half*.5,5.127,.176,half-.794,2.029)
         for(let j=0;j<5;j++)B((j+.5)*half/5,6.537,.104,.891,.106,.207,ochre)
       })
     }
     B(w*.5,1.87,.071,width,3.87,.181,black)
     roundel(w*.5,3.787,.166,width*.5,width*.5,black)
     ring(w*.5,3.787,.194,width*.5,.22,ochre,0,PI,40)
     for(let f of [-1,1]){
       B(w*.5+f*width*.5,1.871,.12,.227,3.828,.329,ochre)
       tile(13,w*.5+f*.667,1.47,.189,1.285,2.94)
       B(w*.5+f*.667,1.47,.212,.042,2.94,.071,iron)
       label(48,w*.5+f*1.975,1.186,.208,.837,1.32)
     }
     label(30,w*.5,3.39,.189,2.706,.782)
     for(let v=0;v<3;v++)B(w*.5,4.195+.297*v,.19,1.94-.37*v,.069,.083,0xb9b774)
   }else{
     const n=max(3,round(w/6))
     for(let p=0;p<n;p++)G(p*w/n,0,0,0,()=>storefront(i===39?[44,49,32,39,40,45,44][p%7]:[43,44,16,46][p%4],w/n,ochre,3.471,p))
     B(w*.5,5.16,.087,w-.098,2.71,.186,0x9a734a)
     for(let p=0;p<n*2;p++){
       const dx=w/(n*2)
       tile(8+p%3,(p+.5)*dx,5.14,.203,dx-.234,2.1)
     }
     label(i,w*.5,5.243,.237,min(10,w-.17),1.614)
   }
   B(w*.5,h-.146,.109,w,.252,.266,0x966949)
 }
 function street(q,f,side){
   const {i,h,n}=q,{w}=f,lo=n===1?h-.116:min(4.418,max(3.644,h/n+.317)),t=i%3===0?0x643b2d:i%3===1?0xc9b299:iron
   if(near&&(i===30||i===39)){mall(i,w,h,side);return}
   if(n>1){
     const modern=i===0||i===9||i===23,period=[4,5,7,10,11,13,14,16,18,21,22,27,28,31,32,34].includes(i)
     let cols=max(2,round(w/(modern?2.371:2.12))),a=w/cols,g=(h-lo-.68)/(n-1),ww=min(1.729,a*(modern?.692:.579)),wh=g*(modern?.712:.638)
     B(w*.5,h-.33,.134,w+.05,.398,.31,t)
     if(near){
       B(w*.5,h-.073,.183,w+.14,.147,.446,t)
       B(w*.5,h-.601,.128,w,.134,.293,t)
       shade(w*.5,h-.634,.162,w,.789)
       if(period)for(let j=0;j<cols*2;j++)B(a*(j+.5)*.5,h-.352,.293,.191,.424,.134,trim)
     }
     for(let j=1;j<n;j++){
       let y=lo+g*(j-.509),bottom=y-wh*.5
       if(near&&(i===5||i===13||i===14||j===1&&i%2))B(w*.5,bottom-.225,.107,w-.045,.112,.16,t)
       for(let p=0;p<cols;p++){
          let x=(p+.5)*a
          if(!near){P(x,y,.079,ww,wh,0x303536);continue}
          tile((i*3+p+4*j)%12,x,y,.046,ww,wh)
          B(x,bottom-.044,.08,ww+.19,.119,.187,t)
          if(period){
             B(x,bottom+wh+.077,.082,ww+.312,.142,.172,t)
             if(j===1||j===n-1)B(x,bottom+wh+.181,.097,ww+.168,.081,.188,0xc4a37d)
             for(let d of [-1,1])P(x+d*ww*.523,y,.081,.056,wh,t)
          }
          if(r()<.228){
             B(x+.121,bottom+.148,.212,.546,.329,.311,0xacaa9f)
             tile(20,x+.149,bottom+.12,.377,.358,.193)
          }
       }
       if(i===9&&!side){
         B(w*.5,bottom-.126,.664,w*.57,.143,1.287,0x998576)
         for(let y of [.031,.839])B(w*.5,bottom+y,1.272,w*.56,.035,.034,0x989288)
         for(let u=0;u<20;u++)B(w*(.22+.56*u/19),bottom+.39,1.272,.023,.844,.023,0xaca898)
       }
     }
     if(near&&period&&w>5.2){
       let N=max(1,round(w/9))
       for(let j=0;j<N;j++)escape((j+.5)*w/N,lo+.229,min(3.286,.473*w/N),n-1,g,i%3===0?0x693f31:iron)
     }
   }
   if(!near){
      B(w*.5,lo*.44,.062,w-.16,lo*.891,.131,shops[i][2]);return
   }
   let N=max(1,round(w/7.736))
   for(let j=0;j<N;j++){
      const labelId=i===20?(side?20:[20,43,44,48][j%4]):i===0?[0,23,45,35,18][j%5]:j===0?i:[25,4,6,18][(i+j)%4]
      G(j*w/N,0,0,0,()=>storefront(labelId,w/N,t,lo,j))
   }
   if(!side)blade(i,w-.448,lo+.449,shops[i][2])
   B(w*.5,lo-.098,.146,w-.046,.137,.248,t)
   B(.128,lo*.496,.213,.181,lo-.074,.332,iron)
   if(i%2===1){
     R(w-.193,.34,.248,w-.193,h-.391,.248,.048,iron,6)
     for(let j=0;j<n;j++)B(w-.193,.671+j*h/n,.153,.151,.066,.279,iron)
     B(w-.239,.691,.304,.356,.139,.234,0x96291c)
     for(let f of [-1,1])R(w-.239+f*.118,.691,.347,w-.239+f*.149,.691,.51,.057,gold,6)
   }
 }
 function lot(q){
    const f=q.faces[0],base=projected(j,...point(f,f.w*.5,0))
    if(q.i===12){G(f.x,base,f.z,f.yaw,()=>synagogue(f));return}
    body(q.p,q.h,base,q.c)
    if(lod===2)return
    q.faces.forEach((e,index)=>G(e.x,base,e.z,e.yaw,()=>street(q,e,index)))
    if(!near||q.n<3)return
    let [x,z]=point(f,f.w*.5,-4.55)
    B(x,base+q.h+.492,z,2.91,1.018,2.123,0x874737,f.yaw)
    B(x,base+q.h+1.08,z,3.016,.162,2.257,0x635c53,f.yaw)
    B(x,base+q.h+1.31,z,.568,.435,.631,0x87877e,f.yaw)
 }
 G(b.x,0,b.z,b.ry,()=>{
    for(let q of lots)lot(q)
    if(near&&!hallOnly)for(let [x,z,u,v] of flags[j]){
       const plane=new T.PlaneGeometry(u-x,v-z,1,max(1,Math.ceil((v-z)/3)))
       plane.rotateX(-H);plane.translate((x+u)/2,0,(z+v)/2)
       let a=plane.attributes.position
       for(let i=0;i<a.count;i++)a.setY(i,projected(j,a.getX(i),a.getZ(i))-.006)
       plane.computeVertexNormals();k.add(plane,k.shared.cityFlags||0x999387);plane.dispose()
    }
 })
 for(let g of [plane,sphere,disc])g.dispose()
}
registerHall()
register(0,'eldridge')
register(1,'eastBroadway')
})()

