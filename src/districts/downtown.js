// South of Chambers Street • courtyard, street elevations and setbacks.
// The BIN deltas below index the existing streamed city, including retail.
// Castle Clinton, Liberty Park and Delmonico’s have independent walkable geometry.
;(()=>{
'use strict'
const {sin,cos,abs,min,max,sqrt,atan2,round,ceil,floor,hypot,PI}=Math,S=[-1,1],H=PI/2
const sand=0xc1b19b,beige=0xd0c2ab,pale=0xe3d7bf,white=0xeae9de,iron=0x35393a,coal=0x202329,brass=0x956e41,gilt=0xd2a562,
      red=0x8c4737,ox=0x69352d,tan=0xb48766,wood=0x6b4936,chestnut=0x633d29,slate=0x495057,dust=0x79746b,
      steel=0x767e80,tin=0xaeb4b4,light=0xffe3af,ink=0x19232c,moss=0x344337,teal=0x2b4945,rust=0x915641
const bins=[84587,85486,3,4,7,8,9,10,11,12,16,18,19,21,22,23,24,25,26,27,28,29,30,31,32,34,35,36,37,38,39,40,41,53,55,61,301,436,544,792,793,794,796,798,799,800,801,802,804,805,806,807,808,812,813,814,817,818,820,821,823,824,825,826,829,831,832,834,835,850,851,854,855,856,857,858,859,860,862,863,864,865,866,867,868,872,873,874,875,876,877,879,880,881,884,1003,1006,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1031,1033,1035,1037,1038,1039,1040,1041,1042,1043,1045,1046,1047,1050,1051,1052,1053,1054,1056,1057,1058,1060,1061,1063,1069,1070,1075,1076,1077,1078,1079,1080,1081,1082,1083,1085,1086,1087,1088,1091,1092,1093,1094,1095,1096,1097,1098,1099,1100,1102,1103,1104,1105,1106,1108,1109,1110,1111,1112,1113,1115,1116,1126,1127,1131,1133,1134,1135,1136,1137,1139,1141,1142,1143,1162,1163,1164,1165,1167,1168,1169,1170,1172,1173,1176,1178,1179,1184,1185,1186,1188,1189,1192,1193,1195,1196,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1208,1212,1215,1216,1217,1223,1226,1232,1233,1234,1235,1236,1237,1238,1242,1243,1244,1245,1258,1260,1261,1262,1263,1264,1265,1266,1267,1268,1269,1272,1273,1274,1275,1276,1277,1278,1279,1280,1281,1282,1283,1284,1285,1286,1287,1288,1289,1290,1291,1292,1322,1331,1341,1352,1354,1355,1356,1357,1358,1359,1360,1361,1362,1363,1364,1365,1375,1378,1379,1380,1381,1382,1383,1384,1385,1386,1395,1397,1399,1400,1403,1404,1405,1406,1407,1408,1409,1410,1412,1415,1416,1417,1418,1419,1420,1421,1422,1423,1424,1427,1428,1429,1430,1431,1432,1433,1434,1435,1436,1437,1438,1439,1440,1442,1443,1444,1445,1446,1447,1448,1449,1451,1453,1456,1457,1458,1461,1462,1463,1464,1466,1467,1468,1469,1470,1471,1472,1473,1474,1475,1476,1477,1478,1479,1480,1482,1483,1484,1485,1486,1487,1488,1490,1491,1492,1493,1494,1495,1496,1497,1498,1499,65089,65199,65321,65475,66184,66187,75618,75697,75698,75700,75701,75702,77220,77241,77396,77398,77403,77426,77807,78966,78968,78977,78979,78984,78985,78986,78991,78992,78993,78997,78998,79001,79002,79030,79032,79033,79037,79039,79040,79043,79058,79063,79064,79072,79088,79094,79095,79138,79141,79150,79153,79154,79156,79160,79161,79162,79214,80815,81076,82029,82031,82032,82033,82487,82756,82757,82759,82813,83347,83348,83349,83350,83353,83354,83355,83356,83373,83375,83376,83377,83378,84390,84397,84594,84849,84937,85459,85492,85568,85600,85774,85778,85789,85815,85816,85867,85929,85931,85938,85946,85948,85949,85950,85953,86078,86174,86177,86256,86507,86547,86561,86562,86584,87080,87146,87170,87238,87239,87245,87430,87449,87484,87518,87577,87583,87618,87700,87716,87755,87756,87760,87761,87832,87842,87847,87848,87867,87868,87916,87945,87947,87954,88224,88292,88311,88312,88313,88314,88316,88317,88318,88403,88442,88478,88490,88675,88750,88815,88913,88967,89243,89248,89252,89308,89326,89612,89623,89698,89745,89746,89767,89790,89791,89805,89814,89833,89956,90000,90001,90087,90115,90140,90148,90248,90257,90416,90417,90472,90475,90476,90588,90683,90744,90791,90830,90860,90875,90880,90952,90954,90972,90983,91002,91024,91025,91031,91042,91048,91086,91693,91694,91784,91799,91849,91905].map(n=>String(1e6+n))
const binsSet=new Set(bins)
const loading=new Map([[89248,[-1774,176729]],[1050,[-3822,184064]],[1051,[-4017,184911]],[1061,[-12855,184429]],[88442,[-6545,182857]],[1060,[-9571,186980]],[91905,[-6787,185047]],[794,[-5086,196556]],[1069,[7416,152329]],[807,[8313,201023]],[808,[7988,197682]],[804,[8504,204948]],[802,[8759,210195]],[1245,[21998,140377]],[812,[22391,206725]],[78985,[23395,203142]],[820,[23903,207948]],[814,[21039,200747]],[813,[21707,203823]],[29,[30694,224570]],[817,[25531,214646]],[35,[30321,216605]],[1280,[50640,143862]],[1265,[33758,140903]],[1269,[39935,139922]],[79094,[32824,139752]],[1116,[44260,162119]],[1112,[47840,165630]],[1115,[47563,162505]],[1111,[48884,169254]],[1015,[45494,174071]],[38,[33941,217357]],[25,[38064,226160]],[22,[37537,227731]],[23,[35621,232316]],[16,[40113,229346]],[1169,[59661,151860]],[87867,[55529,156335]],[1167,[56750,157019]],[88815,[57486,165361]],[1014,[53117,177491]],[1016,[50051,177106]],[87146,[51853,165606]],[1127,[49608,160927]],[1135,[59536,167773]],[91784,[54771,163659]],[1003,[54845,185594]],[877,[55913,187931]],[829,[52753,192995]],[864,[64754,197250]],[855,[49239,214243]],[1290,[66362,144904]],[876,[69288,179203]],[874,[71606,182137]],[875,[67067,187651]],[868,[68854,200958]]])
const labels=['CASTLE CLINTON','TICKETS','PARK STORE','LIBERTY    •    ELLIS','NATIONAL MONUMENT','EXHIBITS   →','←   FERRIES','INFORMATION','DELIVERIES','NO PARKING','KEEP CLEAR','FIRE STANDPIPE','SERVICE','FREIGHT','PRIVATE','OPEN','116 JOHN','DELMONICO’S','THE BEEKMAN','56 BEAVER','5 BEEKMAN STREET','THEATRE ALLEY','NEW STREET','MURRAY STREET','MARKETFIELD ST','PECK SLIP','FRONT STREET','NEW YORK','SHIPPING','RECEIVING','PINE STREET','NASSAU STREET']
const rooms=new Map([[1432,"OL'DAYS"],[1430,"WARRENPEACE"],[1495,"POPPY & PARK"],[1497,"JAY'S PIZZA"],[82031,"JR SUSHI 2"],[1484,"CHINA RED EXPRESS"],[1480,"LE PAIN QUOTIDIEN"],[1444,"BIRCH COFFEE"],[1445,"BOSS TWEEDS"],[1438,"WHITE BROOK HAIR"],[1435,"BENARES"],[1041,"PRONTO PIZZA"],[1038,"O'HARA'S"],[1470,"ARTESANO"],[1407,"TAKEDA"],[1451,"TAKAHACHI BAKERY"],[1453,"INSOMNIA COOKIES"],[1076,"PRET A MANGER"],[807,"JUST SALAD"],[1355,"ALDER GROCERY"],[89790,"DA CLAUDIO"],[79072,"TEMPLE COURT"],[1096,"SUBWAY"],[1106,"HEALTHY GREEN JUICE BAR"],[32,"PIZZA ETALIA"],[30,"BURGER KING"],[1263,"JERSEY MIKE'S"],[1266,"POKE BOWL"],[1196,"LUCKIN COFFEE"],[88478,"REED PROVISIONS"],[85948,"FELICE"],[1013,"SANMIWAGO"],[40,"TORO LOCO"],[77403,"SIFT CAKES & COOKIES"],[90416,"XI'AN FAMOUS FOODS"],[1184,"SOPHIE'S CUBAN CUISINE"],[1016,"GRISTEDE'S"],[1143,"OLD MATES"],[1341,"JEREMY'S ALE HOUSE"],[1381,"MARK JOSEPH STEAKHOUSE"],[87577,"SUTEISHI"],[1331,"KINSHIP COFFEE ROASTERS"],[86562,"IL BRIGANTE"],[1322,"THE PARIS CAFE"],[86561,"VAN LEEUWEN ICE CREAM"]].map(([id,name])=>[id,labels.push(name)-1]))
const muted=[ox,teal,ink,iron,chestnut,0x49322a,0x1d4145,0x722d2b]
const school=labels.push('STUYVESANT HIGH SCHOOL','TRIBECA POINTE','41 RIVER TERRACE')-3
labels.push('GOVERNORS ISLAND','BATTERY MARITIME BUILDING')
function graphics(k){
 if(k.shared.downtownInk)return k.shared.downtownInk
 const T=k.T,M=new T.Matrix4(),V=new T.Vector3(),panels=[]
 const map=k.tex(1536,1664,c=>{
   c.textAlign='center';c.textBaseline='middle'
   for(let [i,text] of labels.entries()){
     const x=i%4*384,y=floor(i/4)*48
     c.fillStyle=i===school?'#193759':i===0?'#876b57':i<8?'#3a372e':i<15?'#ddd7c8':i<21?'#282927':i<32?'#305744':['#142d30','#302725','#562f25','#272936'][i%4]
     c.fillRect(x,y,384,48)
     c.fillStyle=i===0?'#261f1a':i>=8&&i<15?(i%3===1?'#282623':'#9a2526'):i>=21&&i<32?'#fffaf3':'#efd9ae'
     c.font=i===0?'bold 36px Georgia':i<16||i>=21&&i<32?'bold 32px Arial':'bold 33px Georgia'
     c.fillText(text,x+192,y+26,352)
     if(i>0&&i!==15){c.fillRect(x+5,y+3,374,1.5);c.fillRect(x+5,y+43,374,1.5)}
   }
   // Small hanging cards, dark chalk and enamel with ruled rows. Stored
   // below the facade letters in the same atlas, never one map per room.
   const names=['ESPRESSO','PASTRIES','PASTA','BY THE SLICE','LUNCH','TAP ROOM','MARKET','STUDIO',
                'COFFEE','DESSERT','DINNER','PIZZA','TODAY','BAR','GROCERY','SALON']
   const items=['Cappuccino / Macchiato / Cortado / Latte','Butter croissant / Pain au chocolat / Brioche / Fruit tart',
     'Spaghetti / Tagliatelle / Ravioli / Gnocchi','Margherita / Pepperoni / White / Sicilian',
     'Soups / Salads / Specials / Sandwiches','Pilsner / Pale Ale / Porter / Lager','Fresh / Local / Organic / Produce',
     'Welcome / Bookings / Services / Consultations','Americano / Cold brew / Espresso / Tea',
     'Brownie / Gelato / Cheesecake / Cookies','Starters / Entrees / Sides / Sweets',
     'Whole pies / Slices / Salads / Specials','Starters / Specials / Drinks / Sweets',
     'Cocktails / Wine / Spirits / Beer','Drinks / Snacks / Fruit / Dairy','Services / Appointment / Walk in / Reception']
   for(let j=0;j<16;j++){
     let x=192*(j%8),y=1152+256*floor(j/8),a=j%3===0?'#eed9a9':'#faf4e3',d=['#213331','#5b2321','#262626','#164238'][j%4]
     c.fillStyle=j>7?a:d;c.fillRect(x,y,192,256)
     c.strokeStyle=c.fillStyle=j>7?d:a;c.lineWidth=2;c.strokeRect(x+10,y+10,172,236)
     c.font='bold 22px Georgia';c.fillText(names[j],x+96,y+40,146)
     c.fillRect(x+26,y+62,140,2)
     c.font='italic 17px Georgia'
     items[j].split(' / ').forEach((v,i)=>{
       const Y=y+86+32*i
       c.fillText(v,x+96,Y,155)
       c.fillRect(x+64,Y+12,64,1)
     })
     c.font='bold 12px Arial';c.fillText('N E W   Y O R K',x+96,y+225,147)
   }
 })
 const mat=new T.MeshStandardMaterial({map,roughness:.49,emissive:0x392f26,emissiveMap:map})
 return k.shared.downtownInk=function(i,x,y,z,w,h,a=0){
   if(!panels[i]){
     const g=panels[i]=new T.PlaneGeometry(),uv=g.getAttribute('uv')
     const card=i>=96,u=card?(i-96)%8*192:i%4*384,v=card?1152+floor((i-96)/8)*256:floor(i/4)*48
     for(let j=0;j<4;j++)uv.setXY(j,(u+2+uv.getX(j)*(card?188:380))/1536,1-(v+2+(1-uv.getY(j))*(card?252:44))/1664)
   }
   k.add(panels[i],mat,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
}

// Buildings keep their native roof caps, holes, entry doors and office shaders.
// Thin returns along visible plates share one indexed batch per survey tile.
// One narrow linear-light relief sheet. U wraps at a moulding repeat. The
// first two fields tile across faceted brick / ashlar returns, all other
// bands occupy their own padded row. No facade photos are downloaded.
function castings(k){
 if(k.shared.dtCastings)return k.shared.dtCastings
 const T=k.T,R=k.rng(38493)
 const map=k.tex(512,1024,c=>{
   const gray=v=>'rgb('+v+','+v+','+v+')'
   function rect(x,y,w,h,v){c.fillStyle=gray(v);c.fillRect(x,y,w,h)}
   function disc(x,y,r,v){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=gray(v);c.fill()}
   rect(0,0,512,1024,219)
   for(let j=0;j<32;j++){
     const y=8*j
     for(let i=0;i<=22;i++){
       const x=(i-.5*(j%2))*512/22
       rect(x,y,512/22,8,167+79*R());rect(x,y,512/22,1,168)
       rect(x,y+1,512/22,1,233);rect(x,y,1,8,149)
     }
   }
   for(let j=0;j<6;j++){
     const y=256+j*256/6
     for(let i=0;i<6;i++){
       const x=(i-.5*(j%2))*102.4
       rect(x,y,102.4,43,201+31*R());rect(x,y,102.4,2,91)
       rect(x,y+2,102.4,2,249);rect(x,y,1.6,42,114);rect(x,y,.63,42,77)
     }
   }
   for(let j=0;j<8;j++){
     const y=512+64*j
     c.save();c.translate(0,y)
     rect(0,0,512,64,219)
     if(j===0){ // beaded limestone face
       for(let [t,h,v] of [[0,9,140],[9,3,247],[12,4,209],[16,2,123],[18,2,235],[45,3,251],[48,7,108],[55,3,220],[58,6,129]])rect(0,t,512,h,v)
       for(let i=0;i<4;i++)rect(i*128,9,1.7,46,146)
     }else if(j===1){ // block modillions
       rect(0,3,512,58,94)
       for(let i=0;i<16;i++){
         rect(i*32,9,21,41,167);rect(i*32,9,16,35,226);rect(i*32,9,3,32,248)
       }
       rect(0,5,512,8,248);rect(0,51,512,2,238);rect(0,54,512,3,121)
     }else if(j===2){ // fluted shaft, rotated onto the vertical
        for(let x=0;x<512;x++)rect(x,3,1,58,204+17*cos(x*PI/128))
        for(let t=7;t<57;t+=6){rect(0,t,512,2,127);rect(0,t+2,512,2,243)}
        for(let i=0;i<3;i++){rect(i*171,3,1,57,112);rect(1+i*171,3,1,57,243)}
     }else if(j===3){ // floral strap
       rect(0,9,512,46,144)
       for(let i=32;i<512;i+=64){
         rect(i-30,10,61,44,222);rect(i-28,12,56,40,181)
         for(let a=0;a<8;a++){
           const x=12*cos(a*PI/4),y=12*sin(a*PI/4)
           disc(i+x,33+y,6,86);disc(i+x,31+y,5,234)
         }
         disc(i,32,9,114);disc(i,30,7,249)
       }
     }else if(j===4){
       rect(0,3,512,58,94)
       for(let t=7;t<58;t+=5){rect(0,t,512,1,225);rect(0,t+1,512,2,144)}
       for(let j=0;j<4;j++){rect(j*128,5,5,56,108);rect(j*128,5,2,56,218)}
     }else if(j===5){
       rect(0,6,512,52,108)
       for(let x=1;x<512;x+=64){
         rect(x,6,57,52,222);rect(x+1,6,2,51,254);rect(x+55,6,3,52,156)
       }
       rect(0,51,512,2,149);rect(0,53,512,1,246)
     }else if(j===6){
       for(let x=0;x<512;x+=2)rect(x,0,1,64,196+39*R())
       rect(0,8,512,8,248);rect(0,15,512,2,121);rect(0,45,512,2,243);rect(0,48,512,7,159)
       for(let x=20;x<512;x+=126){disc(x,32,3,111);disc(x,31,2,229)}
     }else{
        for(let i=0;i<10;i++)rect(i*51.2,7,34,50,234)
        rect(0,8,512,1,162);rect(0,46,512,4,144);rect(0,55,512,3,129)
     }
     c.restore()
   }
   for(let i=0;i<9200;i++){
     const x=512*R(),y=1024*R()
     c.fillStyle=i%3?'rgba(29,22,11,.076)':'rgba(255,249,238,.17)'
     c.fillRect(x,y,.65+R()*2.8,.65+R()**3*12)
   }
 })
 map.colorSpace=T.NoColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=k.eco?1:4
 const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.723})
 m.name='Downtown · mouldings, panels and masonry'
 return k.shared.dtCastings=m
}

const batches=new WeakMap()
function batch(k){
 const T=k.T,P=[],N=[],C=[],I=[],U=[],paint=new T.Color()
 function quad(a,b,c,d,col,course=-1,run=0,depth=1){
   const A=b[0]-a[0],B=b[1]-a[1],D=b[2]-a[2],E=d[0]-a[0],F=d[1]-a[1],G=d[2]-a[2]
   let x=B*G-D*F,y=D*E-A*G,z=A*F-B*E,n=1/(sqrt(x*x+y*y+z*z)||1),p=P.length/3
   paint.setHex(col)
   if(course<0){
     // Short blank sampling area on the neutral metal roll.
     U.push(.096,.092,.12,.092,.12,.103,.096,.103)
   }else{
     const v=course>=8?(course===8?.998:.748):.4921875-course/16,low=v-(course>=8?.244*min(depth,1):.046875)
     if(course===2)U.push(0,v,0,low,run,low,run,v)
     else U.push(0,low,run,low,run,v,0,v)
   }
   P.push(...a,...b,...c,...d)
   for(let i=0;i<4;i++){
     N.push(x*n,y*n,z*n)
     C.push(paint.r,paint.g,paint.b)
   }
   I.push(p,p+1,p+2,p,p+2,p+3)
 }
 // Local horizontal and outward unit vectors (c,-s) and (s,c).
 function beam(x,y,z,w,h,d,color,c,s,ends=31,course=-1,pitch=0){
   let u=c*w*.5,v=s*w*.5,a=s*d*.5,b=c*d*.5,t=y+h*.5,l=y-h*.5
   const p=[x-u+a,l,z+v+b],q=[x+u+a,l,z-v+b],r=[q[0],t,q[2]],o=[p[0],t,p[2]]
   if(ends&1)quad(p,q,r,o,color,course,pitch||(course===2?h*.273:w*(course===8?.218:course===4?.212:.269)),h*(course===8?.444:.36))
   const A=[x-u-a,t,z+v-b],B=[x+u-a,t,z-v-b]
   if(ends&2)quad(o,r,B,A,color)
   if(ends<4)return
   const D=[A[0],l,A[2]],E=[B[0],l,B[2]]
   if(ends&4)quad(q,E,B,r,color)
   if(ends&8)quad(D,p,o,A,color)
   if(ends&16)quad(E,D,A,B,color)
   if(ends&32)quad(p,D,E,q,color)
 }
 function end(cell,near=false){
   if(!I.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
   if(near)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   else g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(C,c=>round(c*255)),3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setIndex(I)
   if(near){k.add(g,castings(k));return}
   g.computeBoundingSphere()
   const m=new T.Mesh(g,castings(k))
   m.name='Downtown · street walls & rooflines';m.receiveShadow=true;m.castShadow=true
   m.matrixAutoUpdate=false;cell.group.add(m)
 }
 return {quad,beam,end}
}
function finish(k,c){
 const b=batches.get(c)
 if(b){b.end(c);batches.delete(c)}
}
function style(id,year,type,z,x,mat){
 // Nassau’s printing district around the Potter, Morse and Temple Court buildings.
 if(id===79072||id===1355||id===1354||id===1242||id===1009)return [id===1354?0x533727:0x88402e,id===1242?0xbfc6c0:0xc68965,0x5d4135,3]
 if(id===84587||id===85486)return [0x99634e,0xdec8a8,0x4d4b4b,1]
 if(id===3)return [0x486d65,0x88a89c,0x283d39,4]
 if(id===1356||id===87756||id===1233||id===866)return [0x96928b,0xd3c6ad,0x606561,2]
 if(id===87239||id===874||id===867||id===75702||id===876)return [0x768388,0xabb9bc,0x344350,1]
 if(type===7||year>1980)return [steel,tin,id%3?ink:0x3a4953,1]
 if(type===6||year>=1946)return [id%3?dust:steel,id%2?0xc4bcb1:tin,slate,1]
 if(type===4&&year>1922)return [id%2?0xa28e74:0xad9f90,beige,0x685743,2]
 if(mat&&/iron|marble|limestone|granite/i.test(mat))return [0xa19583,pale,0x5c534c,2]
 if(x>750&&z<1700||z>2200&&x>398||year&&year<1880)return [id%3?red:ox,id%3?sand:tan,iron,3]
 return [id%2?0x9f8265:0x946b51,sand,0x564738,0]
}

// Two missing surveys. Retain the city footprint, curb elevation, entrance
// logic and low-level glazing, changing the tower plates above the podium.
function murray(k,cell,lot,stages,{quad:Q,beam:B}){
 const c=.99452189,s=.10452846,x=-380.52,z=1191.347,base=lot.base
 lot.dedicatedRoof=true
 const lower=stages[0]
 lower.b=9.163;lower.count=2;stages.length=1
 const skin={position:[],normal:[],uv:[],profile:[],style:[]},I=[]
 function panel(a,b,d,e,courses,tint){
   const dx=b[0]-a[0],dz=b[2]-a[2],w=hypot(dx,dz),height=e[1]-a[1]
   const i=skin.position.length/3
   skin.position.push(...a,...b,...d,...e)
   skin.uv.push(0,0,w,0,w,height,0,height)
   const slope=((e[0]-a[0])*dz-(e[2]-a[2])*dx)/(w*height)
   for(let j=0;j<4;j++){
      skin.normal.push(-dz/w,slope,dx/w)
      skin.profile.push(7,w,height,courses+1)
      skin.style.push(76,tint,1,0)
   }
   I.push(i,i+1,i+2,i,i+2,i+3)
 }
 function pt(u,v,h){return [x+u*c+v*s,base+h,z-u*s+v*c]}
 function rise(u,v){return 233.81-u*.287+v*.063}
 // The two half-shells have broad curved corners at opposite ends.
 let ring=[]
 for(let i=0;i<4;i++){
    const r=i%2?1.135:8.849,n=i%2?2:7
    for(let j=0;j<=n;j++){
       const a=H*(i+j/n)
       ring.push([(i<2?1:-1)*(14.324-r)+sin(a)*r,(i===0||i===3?1:-1)*(13.764-r)+cos(a)*r])
    }
 }
 function point(i,y,inset=0){
   const [u,v]=ring[i%ring.length],scale=1+.139*Math.pow(max(0,(y-151)/88),2)+inset
   return pt(scale*u,scale*v,y)
 }
 for(let i=0;i<ring.length;i++){
    let j=(i+1)%ring.length
    const A=rise(...ring[i]),D=rise(...ring[j])
    let y=9.132
    for(let [h,n] of [[150.102,37],[179.229,8],[198.674,5],[219.268,5],[227.51,2]]){
       panel(point(i,y),point(j,y),point(j,h),point(i,h),n,30)
       y=h
    }
    panel(point(i,y),point(j,y),point(j,D),point(i,A),1,28)
    Q(point(i,A-.254,.006),point(j,D-.254,.006),point(j,D+.125,.006),point(i,A+.125,.006),tin)
    Q(point(i,A+.11,.006),point(j,D+.11,.006),point(j,D+.11,-.054),point(i,A+.11,-.054),steel)
    Q(point(j,227.426,-.019),point(i,227.426,-.019),point(i,A+.11,-.019),point(j,D+.11,-.019),slate)
    Q(point(i,227.505),point(j,227.505),pt(0,0,227.505),pt(0,0,227.505),dust)
    for(let h of [11.558,91.603,149.935,227.482]){
      Q(point(i,h-.371,.0034),point(j,h-.371,.0034),point(j,h+.192,.0034),point(i,h+.192,.0034),h===227.482?tin:0x46575f)
    }
 }
 if(k.shared.cityAssets?.walls){
    const T=k.T,g=new T.BufferGeometry()
    for(let [name,data] of Object.entries(skin))g.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:name==='profile'||name==='style'?4:3))
    g.setIndex(I);g.computeBoundingSphere()
    let wall=new T.Mesh(g,k.shared.cityAssets.walls)
    wall.name='Downtown · 111 Murray curved glass';wall.castShadow=wall.receiveShadow=true;wall.matrixAutoUpdate=false
    cell.group.add(wall)
 }
 B(...pt(-1.63,-.886,229.136),15.224,3.248,12.68,slate,c,s,63)
 for(let i=-4;i<=4;i++)B(...pt(-1.63,-.886+i*1.326,230.852),14.159,.207,.432,steel,c,s)
}
function parkRow(k,lot,stages,{beam:B},copper){
 const [x,z]=copper?[253.415,1298.275]:[233.72,1322.755]
 const side=copper?3:5,front=lot.shape[side],end=lot.shape[(side+1)%lot.shape.length]
 const w=hypot(end[0]-front[0],end[1]-front[1]),c=(end[0]-front[0])/w,s=(front[1]-end[1])/w
 const point=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
 stages.length=1
 let y=copper?21.538:27.195
 stages[0].b=y;stages[0].count=copper?5:6
 // Progressive terrace setbacks and the smaller copper loggia block at Beekman.
 const steps=copper?[[72.251,12,0,17.806,.482,15.552],[89.069,4,.222,15.066,1.651,15.318],[lot.h,3,.686,12.934,3.261,14.69]]:
 [[64.428,10,0,44.135,.825,25.801],[112.758,13,.131,40.698,2.842,25.947],[143.659,8,.116,36.61,4.767,25.192],[159.078,4,.424,32.685,6.68,24.478],[175.541,4,.71,28.825,8.703,23.791],[188.474,3,.929,24.646,10.81,23.473],[197.055,2,.953,20.777,12.51,23.295],[lot.h,2,1.149,15.82,14.732,22.88]]
 for(let [h,n,u,width,d,D] of steps){
   let X=u-width*.5,U=u+width*.5
   const ring=[point(X,-d),point(U,-d),point(U,-D),point(X,-D)]
   stages.push({a:y,b:h,count:n,rings:[ring]});y=h
 }
 const stone=copper?0x343334:0xd6cabc,lip=copper?0xb78561:0xebddcb,metal=copper?0xa16242:0x423c37
 for(let j=0;j<stages.length;j++){
    const {a,b,rings,count}=stages[j],p=rings[0]
    const low=j?a:5.13,height=b-low,stories=j?count:count-1
    for(let i=0;i<p.length;i++){
       if(!j&&i!==side&&!(copper&&i===2))continue
       const [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=hypot(x-u,z-v),c=(u-x)/w,s=(z-v)/w
       const beam=(X,Y,Z,W,H,D,col,mask=15)=>B((x+u)*.5+c*X+s*Z,lot.base+Y,(z+v)*.5-s*X+c*Z,W,H,D,col,c,s,mask)
       const facade=i===(j?0:side),balcony=facade&&j>0&&b<(copper?98:185)
       let n=max(2,round(w/(copper?5.988:3.679)))
       const step=w/n
       for(let l=0;l<=n;l++){
          const e=!l||l===n,O=(l/n-.5)*(w-(e?.402:0))
          let depth=e?.721:.588,width=copper?.366:e?.924:.727
          beam(O,low+height*.5,.179,width,height,depth,stone)
          if(facade||i===1||i===3){
            for(let s of S)beam(O+s*width*.419,low+height*.5,.483,.102,height-.072,.189,lip)
            if(copper)beam(O,low+height*.5,.506,.182,height,.113,metal)
          }
       }
       for(let l=0;l<=stories;l++){
          const h=low+height*l/stories
          const accent=copper?l%2===0:l===0||l===stories
          beam(0,h-.073,.198,w+.185,accent?.823:.58,accent?.86:.619,stone,47)
          if(accent)beam(0,h+.221,.609,w+.202,.191,.181,lip)
          if(l===stories)continue
          if(balcony){
            for(let s of S){
               let X=s*(w*.5-step*.5),D=copper?2.17:1.686
               beam(X,h,.211+D*.5,step+.18,.288,D,stone,63)
               beam(X,h+.596,D+.112,step+.054,.873,.076,metal)
               beam(X,h+1.096,D+.124,step+.097,.072,.092,lip)
               for(let j=-2;j<=2;j++)beam(X+j*step*.174,h+.626,D+.176,.073,.891,.078,lip,1)
               if(copper&&l%2===0){
                 for(let j=0;j<7;j++)beam(X+s*step*.44,h+height/stories,.641+j*.244,.164,2*height/stories,.164,metal)
               }
            }
          }
       }
    }
 }
}

// North Battery Park residential blocks. Red & buff masonry spandrels
// wrap the survey setbacks. The underlying parallax glass stays visible in
// paired bays and at the narrow all-glass corners.
const river=new Map([
  [86507,[0xa35139,0xd6cfc1,0x9badac]],[86547,[0xb46549,0xddd2b8,0x838d89]],
  [85815,[0xc39a72,0xe1d4be,0x625449]],[85459,[0xbb7952,0xede1ca,0x787069]],
  [85774,[0xb96a4e,0xdcc4a6,0x8b8c84]],[85929,[0xa96450,0xdac6aa,0x697d7e]],
  [86174,[0x99452f,0xc6b8a1,0x526263]],[87848,[0xe1d3c0,0xf5eada,0x829090]],
  [87518,[0x974939,0xbfb8a5,0x878f89]],[87847,[0x9e523b,0xd6c7b4,0x8a9088]]
])
function riverWalls(id,j,reach,count,head,w,outer,edge,beam){
 const [brick,stone,sash]=river.get(id),base=j?0:head,height=reach-base
 const floors=j?max(1,min(floor(reach/2.4),max(round(reach/4.8),count))):count-1
 if(w<3.231||height<2.6||!floors)return
 const span=height/floors,bays=max(1,window.CityBays?.(7,w,(id+1e6)%65536,outer?2:1)||round(w/1.55))
 const pairs=bays>=5?2:1,dx=w/bays,A=w*.5
 const cap=id===85815,white=id===87848,narrow=id===86507||id===86547
 const start=narrow&&w>12&&bays%2===0?2:1
 const ends=narrow&&w>12,marker=ends?start*dx:0
 for(let i=0;i<=bays;i++){
    const left=i===0,right=i===bays
    if(!left&&!right&&(i-start)%pairs!==0)continue
    const corner=left||right,glaze=ends&&corner
    const W=glaze?.17:corner?.403:white?.437:cap?.83:.632
    const u=left?-A+W*.5:right?A-W*.5:i*dx-A
    beam(u,-height*.5,.204,W,height-.021,.203,glaze?sash:brick,13,glaze?2:-1)
    if(!glaze&&height>9.1){
      if(!j&&outer)for(let s of S)
         beam(u+s*(W*.5-.043),-height*.5,.305,.069,height-.037,.084,sash,1)
      if(edge)beam(u,-.521,.287,W+.066,.708,.182,stone,33,0)
    }
 }
 for(let n=0;n<=floors;n++){
    const border=n===0||n===floors,Y=-n*span,d=border?0:marker
    const ht=border?.439:(white?.246:min(1.15,span*.314))
    const y=Y+(n===0?-.291:n===floors?.236:-.034)
    beam(0,y,.211,w-.039-d*2,ht,.237,border?stone:brick,35,border?0:8)
    if(!border&&marker>.2)for(let a of S)
       beam(a*(A-d*.5),Y,.244,d-.021,.388,.219,sash,1,6)
    if(span>2.44&&!border)
       beam(0,y+ht*.5,.322,w-.074-d*2,.095,.188,sash,35,6)
    if(!n&&edge)beam(0,.218,.289,w+.182,.178,.842,stone,47,0)
 }
}

function profile(k,cell,lot,row,stages){
 const id=+lot.id-1e6,{x0,x1,z0,z1,year,mat,type,h,base:y}=lot
 let b=batches.get(cell)
 if(!b){b=batch(k);batches.set(cell,b)}
 // Pier A and the L-shaped passenger shelter have their own roof,
 // street and distant elevations. Keep the municipal lots for address
 // lookup and collisions, replacing the office skin at all distances.
 if(id===85492||id===89252){
   stages.length=0;lot.dedicatedRoof=true
   // Only the foundation remains in the generic tile. Suppress inferred rooftop equipment.
   if(id===85492)lot.h=4.70
   const pier=id===85492,a=pier?.72598:-.5271
   b.beam(pier?-89.045:19,pier?.193:.514,pier?2460.14:2544,pier?98.81:25.321,1.484,pier?12.78:15.61,0x494741,cos(a),sin(a))
   return
 }
 if(id===89698&&k.shared.cityAssets?.walls)return murray(k,cell,lot,stages,b)
 if(id===90475||id===90476)return parkRow(k,lot,stages,b,id===90476)
 const {quad:Q,beam:B}=b
 const cx=(x0+x1)/2,cz=(z0+z1)/2,[body,edging,shadow,order]=style(id,year,type,cz,cx,mat)
 const modern=order===1,deco=order===2,clay=order===3,high=h>60
 let largest=0,m=0
 const sizes=stages.map(({rings})=>{
   let a=0,p=rings[0]
   for(let j=p.length-1,i=0;i<p.length;j=i++)a+=p[i][0]*p[j][1]-p[j][0]*p[i][1]
   largest=max(abs(a),largest);return abs(a)
 })
 for(let j=0;j<stages.length;j++){
   const {a,b:end,rings,count}=stages[j],top=y+end,reach=end-a,Qp=rings[0]
   const last=end>=h-.05
   if(j&&!last&&(sizes[j]<largest*.18||reach<2.65))continue
   // Avoid an added edge halfway up a continuous wall at a survey seam.
   const lip=modern?.26:deco?.47:.36
   for(let i=0;i<Qp.length;i++){
     let [x,z]=Qp[i],[u,v]=Qp[(i+1)%Qp.length]
     const w=hypot(u-x,v-z)
     if(w<1.05||j>0&&w<2.7||!last&&j!==0&&m>47)continue
     const c=(u-x)/w,s=(z-v)/w,X=(u+x)/2,Z=(v+z)/2
     let outer=!j&&row[11][i]>=0
     const beam=(U,Y,D,W,H,L,K,f=15,mode=-1,pitch=0)=>B(X+c*U+s*D,top+Y,Z-s*U+c*D,W,H,L,K,c,s,f,mode,pitch)
     // The shared tops layer places a parapet on the inside. These profiles
     // return down the outside, with a shadow rebate under the lip.
     let edge=last||!stages.some(q=>q!==stages[j]&&q.a<=end+.16&&q.b>end+.2&&CityGeo.contains(q.rings[0],X-.132*s,Z-.132*c))
     if(edge){
       const lipw=max(.33,w-.054)
       beam(0,-.092,lip*.41,lipw,.338,lip,body,47,modern?6:clay?1:deco?5:0)
       if(w>4.2&&(outer||last||high))beam(0,-.348,.04,w-.134,.191,lip*.72,shadow,1,modern?4:1)
       if(high&&w>6.12||clay&&w>3){
         beam(0,-.036,lip*.93,w-.166,.104,.134,edging,47,modern?6:0)
       }
       m++
     }
     if(river.has(id)){riverWalls(id,j,reach,count,row[6]*.01,w,outer,edge,beam);continue}
     // Setback and return articulation. Keep party walls (flag -2) solid.
     // The rear apartment pass already handles small tenement fire escapes.
     const flag=j?-1:row[11][i]
     if(edge&&w>3.25&&reach>2.48){
        const crown=last&&h>11.1,roof=modern?tin:deco?edging:clay&&id%3?0x57544c:body
        if((crown||outer||high&&w>11.4)&&!(j&&w<9.8&&!last)&&(!k.eco||outer||w>14)){
           beam(0,.104,lip*.73,w-.088,.096,lip*.978,roof,3,modern?6:0)
           if(!modern&&w>5.08&&(outer||crown&&w>13))
             beam(0,-.311,lip*.85,w-.209,.176,.141,roof,33,id%4===0?3:1)
        }
     }
     if(w>4.48&&reach>10.31&&!outer&&(flag===-1||j&&w>7.2)&&(!j||reach>11.2||w>17)){
       const base=j?0:row[6]*.01,levels=j?max(1,min(floor(reach/2.4),max(round(reach/4.8),count))):count-1
       const pitch=(reach-base)/levels,run=reach-base
       if(levels>=2&&pitch>1.96){
         // Recessed brick returns, shadowed stone lintel courses, and seam
         // rails on taller glazed walls. Align to the exact storey grid.
         const bay=max(1,window.CityBays?.(type,w,+lot.id%65536,1)||round(w/2.65))
         const dx=w/bay,spacing=(type===7?4:type===6?3:2)
         if(w>=13.2&&!k.eco){
           for(let t=spacing;t<bay&&t<spacing*4;t+=spacing){
             const u=dx*t-w*.5
             beam(u,-run*.5-.11,.026,modern?.112:.287,run-.731,.17,modern?body:edging,1,modern?-1:2)
           }
         }
         let stride=max(1,ceil(levels/(k.eco?2:w>18?7:4)))
         for(let u=1;u<levels;u+=stride)
           beam(0,-u*pitch+.063,.075,w-.199,modern?.169:.207,.141,modern?edging:body,k.eco?1:3,modern?6:0)
         if(!j&&!k.eco&&modern&&w>=12.66&&w<49){
           const U=(id%2?-1:1)*(w*.5-.538)
           beam(U,-run*.5-.27,.121,.166,run-.638,.245,slate,13,2)
           beam(0,-run+.129,.042,w-.107,.374,.319,body,35,4)
         }
       }
     }
     if(reach<6||w<3.38||h<9.8||!j&&outer&&(id===1432||id===1445||id===1091))continue
     if(high&&reach>12.8&&w>6.2&&(outer||j>0||w>=20)){
       // Preserve the street level, only reaching down to the upper podium.
       const ht=reach-(j?1.696:7.19)
       if(ht>4.8){
         const ribs=max(1,window.CityBays?.(type,w,+lot.id%65536,outer?2:1)||round(w/2.45))
         for(let n=0;n<=ribs;n++){
           const U=(n/ribs-.5)*(n===0||n===ribs?w-.361:w)
           if(!n||n===ribs||n%3===0&&(id===1126||id===87239||id===874||id===876||id===813||deco&&j>0)){
             beam(U,-ht*.5-.56,.083,min(w*.04,modern?.251:.465),ht,.22,!modern?body:edging,15,modern?-1:2)
             if(deco&&edge){
               beam(U,-.25,.137,.624,1.71,.319,edging,15)
               beam(U,.404,.092,.348,1.282,.303,body,15)
             }
           }
         }
         if(w>9&&edge&&reach>19)beam(0,-3.18,.074,w-.284,modern?.474:.327,.218,shadow,3)
       }
     }else if(!j&&outer&&w>4.61&&edge&&clay){
       // Brick attic, decorative eaves and boxed corbels on the older lofts.
       const n=min(21,round(w/1.44))
       for(let l=0;l<n;l++)beam((l+.5-n*.5)*w/n,-.523,.175,.232,.491,.411,body,45)
       beam(0,-.89,.139,w-.132,.114,.39,edging,35,0)
     }
     if(!j&&outer&&reach>15&&(clay||id===87756||id===1356||id===1126)&&w>7.2){
       const levels=max(3,count)
       const n=max(2,window.CityBays?.(type,w,+lot.id%65536,2)||round(w/2.35)),head=row[6]*.01
       for(let m=1;m<n;m+=w/n<3?2:1){
         let u=(m/n-.5)*w,ht=reach-head-1.59
         beam(u,-ht*.5-1.24,.117,.379,ht,.284,body,15,2)
         if(!k.eco){
           beam(u,-.98,.177,.671,.433,.418,edging)
           beam(u,-ht-.936,.161,.587,.689,.337,edging)
         }
       }
       for(let n=0;n<min(8,levels-2);n++){
         let at=(reach-head)*(n+1)/(levels-1)
         beam(0,-at,.162,w-.108,.145,.414,n%3===1?body:edging,35,0)
       }
     }
   }
 }
 if(id===85486){
   // Tribeca Pointe. A darker curved bay facing the river wraps the
   // northwestern corner. Seven-story masonry base, horizontal spandrels.
   for(let a of stages){
      if(a.b<110||a.b>123)continue
      const q=a.rings[0],h=a.b-a.a
      for(let i=0;i<q.length;i++){
         let [x,z]=q[i],[u,v]=q[(i+1)%q.length],w=hypot(u-x,v-z)
         if(w<1.66)continue
         const c=(u-x)/w,s=(z-v)/w,M=(x+u)*.5,N=(z+v)*.5,curve=N<1007&&M< -679
         function line(o,h0,b,W,t,d,color,f){
            B(M+c*o+s*b,y+h0,N-s*o+c*b,W,t,d,color,c,s,f)
         }
         if(curve){
           line(0,119.32,.164,w+.07,5.602,.346,0x38525a,15)
           line(0,122.178,.127,w+.088,.42,.739,tin,31)
           for(let j of S)line(j*.249*w,119.427,.387,.088,5.807,.131,tin,15)
         }else{
           const n=max(1,window.CityBays?.(type,w,+lot.id%65536,2)||round(w/3.64))
           for(let j=0;j<=n;j+=2){
              const t=(j/n-.5)*(w-.293)
              line(t,70.801,.137,.405,101.054,.35,body,15)
              line(t,118.751,.213,.482,6.313,.514,tan,15)
           }
         }
         if(w>3.9)for(let n=1;n<13;n++)line(0,19.814+n*7.873,.109,w-.065,.318,.214,curve?steel:body,3)
      }
   }
 }
 if(id===84587){
   // Stuyvesant's broad brick screen follows the actual Chambers Street edge.
   const a=.030799,c=cos(a),s=sin(a)
   const band=(u,h,d,w,t,l,col,f=31)=>B(-610.9+u*c+d*s,y+h,1026.855-u*s+d*c,w,t,l,col,c,s,f)
   for(let n=-8;n<=8;n++){
      const u=n*6.6667
      if(abs(u)>53.8)continue
      const height=u>16?27.8:u< -24?27.8:40.31
      band(u,height*.5+2,.129,.712,height-4.25,.32,body)
      band(u,height-.416,.271,.913,.632,.621,beige)
   }
   for(let v of [6.511,13.111,19.415,23.201,27.91]){
     band(0,v,.251,111.856,.248,.572,edging)
     band(0,v-.217,.182,111.868,.186,.416,body,3)
   }
   band(-8.06,28.171,.089,32.38,1.367,.391,body)
   band(-8.06,28.906,.244,32.781,.371,.523,beige)
   for(let j=-5;j<=5;j++){
      const u=-8.06+j*2.843
      band(u,32.565,.184,2.714,6.822,.227,0x34474d)
      band(u,32.589,.326,.073,6.875,.092,tin)
      for(let r of S)band(u,32.565+r*1.154,.303,2.811,.108,.164,0x8f9da5)
   }
   band(-8.06,36.138,.035,33.174,.494,.743,beige)
 }
 if(id===79072){
   // Temple Court • two brick corner pavilions, high pyramids, ribbed skylight.
   lot.dedicatedRoof=true
   const c=.96751231,s=-.2528239
   function pt(x,z,h){return [295.175+x*c+z*s,y+46.4+h,1301.69-x*s+z*c]}
   function beam(x,z,h,w,d,t,color,a=0){
      const p=pt(x,z,h);B(...p,w,t,d,color,c*cos(a)-s*sin(a),s*cos(a)+c*sin(a),31)
   }
   function hip(x,z,w,d,base,height,r,color){
     let q=[[1,1],[-1,1],[-1,-1],[1,-1]]
     for(let i=0;i<4;i++){
       const [a,b]=q[i],[u,v]=q[(i+1)%4]
       Q(pt(x+u*w,z+v*d,base),pt(x+a*w,z+b*d,base),pt(x+a*w*r,z+b*d*r,base+height),pt(x+u*w*r,z+v*d*r,base+height),color)
     }
   }
   for(let side of S){
     const x=side*11.28
     beam(x,4.029,.426,7.746,7.84,1.064,red)
     beam(x,4.029,1.018,8.076,8.16,.291,ox)
     beam(x,4.029,1.24,8.204,8.282,.223,tan)
     hip(x,4.029,4.09,4.131,1.336,1.46,.812,0x444744)
     hip(x,4.029,3.326,3.358,2.795,8.66,.04,0x555754)
     beam(x,4.029,11.462,.527,.527,.299,brass)
     beam(x,4.029,12.342,.107,.107,1.68,brass)
     for(let n=0;n<4;n++){
       const q=n*H,c=cos(q),s=sin(q)
       beam(x+3.27*s,4.029+3.27*c,2.307,1.47,.89,1.819,red,q)
       beam(x+3.746*s,4.029+3.746*c,2.417,.866,.094,1.133,ink,q)
       beam(x+3.181*s,4.029+3.181*c,3.246,1.77,1.426,.204,tan,q)
     }
   }
   beam(0,15,0,11.52,13.62,.89,iron)
   hip(0,15,5.54,6.61,.39,3.5,.71,0x73949b)
   hip(0,15,3.95,4.71,3.878,3.41,.016,0x91aab0)
   for(let s of S)for(let i=-4;i<=4;i++)beam(i*1.19,15+s*6.03,.76,.105,1.33,.27,slate)
 }
 if(id===3){
   // Copper gallery roof above the former ferry slips at the Battery Maritime Building.
   lot.dedicatedRoof=true
   const c=.652669,s=.757642
   const pt=(x,h,z)=>[528.88+x*c+z*s,y+h,2470.845-x*s+z*c]
   const beam=(x,h,z,w,t,d,col,m=31)=>B(...pt(x,h,z),w,t,d,col,c,s,m)
   const green=0x488072,bronze=0x31584d,ice=0x7faba6,shadow=0x172322
   // Roof light, penthouse rail and glazed south addition.
   beam(0,14.731,22.13,40.538,1.127,6.58,bronze)
   for(let n=-9;n<=9;n++)beam(n*2.079,15.373,22.13,1.956,.181,6.019,ice)
   for(let n=-1;n<=1;n++)beam(0,15.486,22.13+n*1.726,40.452,.109,.074,green)
   beam(0,19.972,50.95,81.32,2.33,15.712,0x425b61)
   beam(0,21.211,50.95,82.451,.211,16.776,sand)
   for(let n=-16;n<=16;n++)beam(2.503*n,20.004,58.847,.132,2.41,.167,tin)
   // Three ferry entrances. Set the dark reveal behind the historic
   // ironwork, preserve quay clearances and keep ferry course unchanged.
   for(let [x,w] of [[-30.915,26.741],[.294,26.632],[30.786,25.51]]){
      beam(x,6.27,61.081,w,13.269,.246,shadow)
      beam(x,13.821,61.051,w,4.294,.443,green)
      beam(x,16.36,61.193,w,1.692,.763,0xa9c7ad)
      beam(x,17.206,61.531,w,.431,1.131,bronze)
      beam(x,15.489,61.228,w,.331,.855,ice)
      for(let n=-6;n<=6;n++){
         const m=w/13
         beam(x+n*m,14.275,61.312,m-.283,1.863,.281,0x364850)
         beam(x+n*m,14.127,61.489,m-.269,.097,.125,green)
      }
      for(let n=-10;n<=10;n++){
         const angle=PI*n/21,ang=PI*(n-.507)/21,ang2=PI*(n+.507)/21
         const a=(t,h,u)=>pt(x+sin(t)*(w*.5+u),5.327+cos(t)*h,61.567-u*.76)
         Q(a(ang,6.919,-.098),a(ang2,6.919,-.098),a(ang2,7.618,-.098),a(ang,7.618,-.098),green)
         Q(a(ang,6.934,-.118),a(ang2,6.934,-.118),a(ang2,7.093,-.118),a(ang,7.093,-.118),bronze)
         if(!(n%2))beam(x+sin(angle)*w*.487,5.394+cos(angle)*7.367,61.693,.282,.632,.474,ice)
      }
      for(let j of S){
         beam(x+j*(w*.5-.464),3.26,61.534,.723,7.583,.683,bronze)
         beam(x+j*(w*.5-1.351),1.126,61.628,.466,3.512,.849,wood)
      }
   }
   for(let x of [-46.37,-15.242,15.798,46.29]){
      beam(x,8.823,62.205,4.071,18.494,.409,green)
      beam(x,18.513,60.253,4.765,.751,5.141,bronze)
      beam(x,19.83,60.253,3.627,2.151,3.567,ice)
      beam(x,21.002,60.253,3.977,.323,3.919,green)
      for(let j of S){
         beam(x+j*1.072,9.373,62.57,.217,16.831,.433,ice)
         beam(x+j*1.253,19.839,62.047,.223,2.217,.327,bronze)
      }
   }
   // The iron and copper loggia across the city approach.
   beam(0,9.717,-.168,81.853,8.937,.492,bronze)
   for(let n=-9;n<=9;n++){
     const x=n*4.254
     beam(x,9.62,-.429,3.816,7.352,.267,0x32444a)
     for(let j of S)beam(x+j*.72,9.63,-.627,.117,7.527,.179,green)
     for(let j=0;j<3;j++)beam(x,8.04+j*1.815,-.63,3.85,.126,.206,ice)
     beam(x,7.79,-.804,4.19,.319,.764,green)
     beam(x,11.18,-.798,4.199,.278,.737,bronze)
     for(let j of S)beam(x+j*1.964,9.53,-.765,.316,8.774,.672,green)
   }
   beam(0,13.939,-.962,82.423,.48,2.134,green,63)
   beam(0,14.377,-.787,82.807,.438,2.447,ice,63)
   for(let n=-6;n<=6;n++){
      beam(n*6.648,15.394,-.427,.269,1.751,.314,green)
      beam(n*6.648,16.483,-.398,.45,.441,.495,bronze)
      beam(n*6.648,16.42,1.691,.206,.25,5.558,green)
   }
   for(let n=0;n<=4;n++)beam(0,16.557,n*.938,80.377,.133,.238,wood)

 }
}

// Service doors on secondary elevations. The list is edge-specific, screened
// against both the shop atlas and door table. Model the slope under each bay.
function weathered(k){
 if(k.shared.downtownPatina)return k.shared.downtownPatina
 const R=k.rng(2178235),T=k.T
 const map=k.tex(512,512,c=>{
    const im=c.createImageData(512,512),d=im.data
    const streaks=Array.from({length:512},()=>R()**3)
    for(let j=0;j<512;j++)for(let i=0;i<512;i++){
      let o=(j*512+i)*4
      const rust=max(0,1-(512-j)/131)*max(0,.411+.25*cos(i*.126)+.37*sin(i*.159+j*.119)+.33*cos(i*.56-j*.26))
      const w=sin(i*.078+sin(j*.042))*.19+.34*sin(i*.021)*cos(j*.042)+.28*cos((i+j)*.096)+.14*cos((i-j)*.157)
      const a=160+24*w+35*(R()-.5)-16*streaks[i]-18*max(0,1-j/81)-51*rust
      d[o]=a+15*rust;d[o+1]=a+3-11*rust;d[o+2]=a+4-31*rust;d[o+3]=255
    }
    c.putImageData(im,0,0)
 })
 return k.shared.downtownPatina=new T.MeshStandardMaterial({map,roughness:.83,color:0xb9bbb4})
}
function service(k,b,id,base,trim,metal){
 const {box:B,plane:P,rod:R}=k,w=b.w,g=b.ground,A=w*.5,SIGN=graphics(k)
 const c=cos(b.ry),s=sin(b.ry),bed=u=>(k.height?.(b.x+c*u+s*.218,b.z-s*u+c*.218)??b.base)-b.base
 k.front(b,()=>{
    const panel=ceil(w/4.021),l=w/panel
    const doors=panel>=7&&id%3?2:1
    const idx=min(panel-doors,max(0,floor(panel*(id%2?.32:.61))-1))
    for(let i=0;i<panel;i++){
       const x=(i+.5)*l-A,lo=bed(x),y=bed(x-l*.5),Y=bed(x+l*.5)
       const start=min(lo,y,Y)-.34,top=min(g-.46,4.51+lo)
       const h=top-lo
       B(x,(g+start)/2,.077,l-.016,g-start,.154,base)
       if(i>=idx&&i<idx+doors&&h>2.116){
          // Scuffed galvanized roll-down shutters, corrugation, weather seal.
          const W=l-.44
          const ht=min(h,3.827)
          B(x,lo+ht*.5,.166,W+.23,ht+.245,.172,coal)
          B(x,lo+ht*.5-.027,.229,W,ht,.087,id%2?0x808583:0x646867)
          if(!k.eco)P(x,lo+ht*.5-.027,.274,W,ht,weathered(k))
          B(x,lo+ht+.09,.293,W+.384,.28,.386,metal)
          for(let t=.12;t<ht-.1;t+=k.eco?.217:.148)P(x,lo+t,.279,W-.04,.023,slate)
          if(!k.eco)for(let t=.159;t<ht-.1;t+=.148)P(x,lo+t,.278,W-.051,.009,tin)
          for(let side of S){
            const u=x+side*(W*.5+.043)
            B(u,lo+ht*.5,.243,.108,ht,.184,iron)
            const f=bed(u)
            B(u,f+.413,.406,.146,1.006,.101,id%2?gilt:dust)
            B(u,f+.741,.461,.149,.095,.024,iron)
          }
          B(x,lo+.082,.268,W,.173,.081,coal)
          SIGN(9,x,lo+1.485,.292,min(1.315,W*.69),.284)
          SIGN(10,x,lo+1.209,.293,min(1.315,W*.69),.256)
          if(h>2.864){
            B(x,lo+ht-.302,.282,1.806,.365,.065,slate)
            SIGN(i===idx?8:13,x,lo+ht-.302,.334,1.734,.283)
          }
       }else if(i===(idx+doors)%panel&&h>2.07){
          B(x,lo+1.123,.217,1.517,2.373,.16,coal)
          B(x,lo+1.109,.271,1.359,2.249,.088,metal)
          SIGN(12,x,lo+1.464,.318,.687,.124)
          if(!k.eco){
            B(x,lo+1.937,.342,.716,.352,.057,coal)
            for(let j=-2;j<=2;j++)B(x+j*.128,lo+1.937,.379,.109,.313,.027,0x485654)
            B(x,lo+.155,.341,1.282,.244,.074,steel)
            B(x+.82,lo+1.169,.211,.213,.326,.133,iron)
            P(x+.82,lo+1.186,.291,.161,.145,ink)
            P(x+.82,lo+1.067,.295,.045,.018,0x94c77c)
            R(x+.82,lo+1.327,.212,x+.82,g-.104,.212,.025,steel,6)
          }
          for(let side of S)B(x+.521*side,lo+.995,.371,.108,.202,.123,tin)
          B(x,lo+1.704,.339,1.29,.098,.033,dust)
          if(l>2.43){
            B(x-1.057,lo+1.18,.279,.325,.424,.222,rust)
            SIGN(11,x-1.057,lo+1.596,.329,.583,.117)
            if(!k.eco){
              R(x-1.057,lo+.073,.257,x-1.057,lo+1.12,.257,.069,red,8)
              for(let t of S){
                const u=x-1.057+t*.073
                R(u,lo+1.187,.374,u,lo+1.187,.494,.061,brass,8)
                R(u,lo+1.187,.493,u,lo+1.187,.517,.069,0xb59969,8)
              }
            }
          }
       }else if(h>1.72){
          const W=l-.48,H=min(2.01,h*.65)
          B(x,top-H*.5-.09,.203,W,H,.156,coal)
          for(let r=.11;r<H;r+=.148)P(x,top-r-.078,.289,W-.024,.076,metal)
          for(let side of S)B(x+side*.33*W,top-H*.5-.079,.281,.047,H,.057,iron)
          B(x,lo+.204,.228,l-.047,.291,.316,trim)
          if(lo+.676<top-H-.44&&!k.eco){
             const u=x+.41,t=lo+.641
             B(u,t,.192,1.572,.299,.123,slate)
             B(u,t+.163,.246,1.722,.079,.179,dust)
             for(let r=0;r<15;r++)P(u-.701+r*.101,t,.267,.046,.236,iron)
          }
       }
       if(!k.eco&&h>2.74&&i%2===idx%2){
         B(x,top+.281,.418,.844,.117,.603,iron)
         B(x,top+.217,.556,.729,.062,.263,light)
       }
    }
    B(0,g-.058,.264,w-.101,.154,.539,metal)
    for(let j of S){
      const x=j*(A-.112),lo=bed(x)
      R(x,lo,.331,x,g-.145,.331,.071,slate,7)
      for(let i=.183;i<g-lo-.091;i+=1.174)B(x,i+lo,.308,.195,.062,.255,iron)
    }
 })
 if([4,6,7].includes(b.type))window.CityOffices?.(k,b)
 else window.CityUpper?.(k,b)
 return true
}
// The window shelf belongs in the existing furniture footprint. Its back
// sits behind the door glass, away from the staff and customer route.
function windowDress(k,p,metal,id,label){
 const {box:B,plane:P}=k,A=p.w*.5,W=A-.789,style=(id+(p.j||0))%5
 const cafe=/COFFEE|ESPRESSO|PRET|DAYS/.test(p.name),bake=/BAK|COOKIE|CREAM|CAKES/.test(p.name)
 const pizza=/PIZZA/.test(p.name),bar=/TWEEDS|HARA|MATES|ALE HOUSE|TORO|PEACE/.test(p.name)
 const slot=cafe?0:bake?1:/CLAUDIO|FELICE|BRIGANTE/.test(p.name)?2:pizza?3:bar?5:p.kind==='market'?6:p.kind==='salon'?7:4
 const y=min(p.head-.183,2.233),shade=style%2?0xd7bc91:style===4?0x6e3931:0x384440
 const cloth=slot===5||slot===2||style===2
 const side=(p.seed*2654435761^p.sign)&1?1:-1
 let valance=batch(k)
 for(let s of S){
   const x=s*(A-W*.5),wide=W-.37
   if(wide<1.1)continue
   const open=s===side
   const over=p.head-y
   if(over>.415){
     // Woven holland blinds hang from the inner face of each side light.
     const drop=min(over-.079,.234+(id%7)*.067+(s>0?.086:0))
     valance.beam(x,p.head-.023-drop*.5,-.048,wide,drop,.053,shade,1,0,63,style===3?4:7)
     B(x,p.head-.037-drop,-.038,wide+.033,.036,.067,metal)
   }
   if((cloth&&open||style===0)&&!k.eco){
     // Ribbed cafe curtains and a brass bottom wire.
     const rise=.365+(id%3)*.074
     valance.beam(x,.413+rise*.5,-.046,wide,rise,.052,0xffe1af,1,0,63,7)
     B(x,.436+rise,-.046,wide+.092,.028,.032,brass)
   }
   if(!open){
      const u=s*(A-.723),cy=min(1.618,y-.425)
      B(u,cy,-.08,.456,.609,.041,metal)
      label(96+slot+(style>2?8:0),u,cy,-.051,.43,.574)
      if(!k.eco)for(let m of S)B(u+m*.167,(cy+.308+y)*.5,-.085,.011,y-cy-.307,.014,brass)
   }else if(!k.eco){
      // Front stock sits on a slim shelf on the inside of the glass.
      const u=s*(A-.928),v=cloth?1.167:.911
      B(u,v,-.067,1.218,.033,.157,metal)
      B(u,v-.011,.016,1.239,.064,.019,brass)
      const num=slot===0?5:slot===5?7:4
      for(let i=0;i<num;i++){
         const q=u+(i-(num-1)*.5)*.957/num
         const H=.098+((id+3*i)%5)*.031,paint=slot===0?white:[0x964633,0xcc974a,0x39594a,0x725643,0x959d87][(i+id)%5]
         const h=slot===5?.194:H,d=slot===5?.067:.108
         B(q,v+.017+h*.5,-.062,d,h,d,paint)
         P(q,v+.019+h*.52,-.061+d*.5,d*.826,h*.483,slot===0?metal:beige)
         B(q,v+h+(slot===5?.052:.029),-.062,slot===5?.037:d+.013,slot===5?.079:.026,slot===5?.04:d+.013,slot===5?paint:brass)
      }
      for(let m of S)B(u+m*.568,(v+y)*.5,-.122,.018,y-v,.019,metal)
   }
   // Polished projecting stone stools under each side of the window.
   valance.beam(x,.346,.227,W-.082,.071,.223,metal,1,0,47,6)
   if(id===1432){
      // Pale stone springing around the three Ol'Days storefront lights.
      const d=W*.733
      for(let q of S){
        const u=x+q*d*.5
        valance.beam(u,1.275,.181,.128,1.927,.181,beige,1,0,13,2)
        valance.beam(u,2.211,.184,.204,.106,.246,pale,1,0,47,0)
        valance.beam(u,.467,.183,.176,.203,.232,sand,1,0,47,0)
      }
      for(let i=0;i<13;i++){
        const a=(i+.5)*PI/13
        B(x+.5*d*cos(a),2.236+.518*sin(a),.181,.207,.143,.225,beige,0,0,a+H)
      }
   }
 }
 valance.end(null,true)
}
function threshold(k,b,id){
 const p=b.room,sign=rooms.get(id)
 if(sign===undefined)return
 const {box:B,plane:P,rod:R,group:G}=k,label=graphics(k),A=p.w*.5
 const lo=p.y-b.base,top=p.head,D=p.depth
 const temple=id===79072
 const paris=id===1322,irish=id===1038
 const metal=temple?brass:paris?teal:irish?moss:muted[id%8]
 // Door guards and wall lighting stand outside the 1.07 m entrance.
 G(p.offset,lo,0,0,()=>{
    windowDress(k,p,metal,id,label)
    const w=min(p.w-.7,4.75)
    const y=top-.124
    for(let s of S){
       const u=s*(A-.154)
       B(u,y*.5,.217,.219,y,.322,metal)
       B(u,.214,.252,.254,.548,.391,iron)
       B(u,y-.112,.259,.272,.166,.49,metal)
       if(!k.eco||temple||paris){
         const h=min(y-.454,2.146)
         B(u,h,.49,.131,.538,.315,coal)
         B(u,h,.655,.185,.32,.137,light)
         for(let a of S){
           B(u+a*.094,h,.719,.023,.333,.072,metal)
           B(u,h+a*.205,.657,.269,.065,.226,metal)
         }
       }
    }
    // A brass push plate and a small illuminated trade sign over the sidewalk.
    if(!k.eco){
       const x=A-.154,yy=max(2.745,min(3.571,y+.43)),d=temple?1.452:1.137
       B(x,yy+.21,.931,.094,.112,1.712,iron)
       B(x,yy+.202,.331,.116,.628,.328,metal)
       R(x,yy+.264,1.635,x,yy+.657,.164,.025,iron,5)
       B(x,yy,1.131,.109,.321,d,metal)
       for(let s of S)label(sign,x+s*.064,yy,1.131,d-.055,.264,s*H)
    }
    // Interior details are above the navigable area and keep the shop
    // furniture, sight lines, staff positions and door clear.
    if(temple||paris||irish||id===1435||id===1381){
       const y=min(p.h-.169,top+.11)
       const span=D-1.534
       for(let i=0;i<4;i++){
         let z=-.645-i*span/3
         B(0,y,z,p.w-.18,.126,.184,metal)
         for(let s of S){
            B((A-.238)*s,y-.171,z,.298,.357,.35,brass)
            if(i!==0)B((A-.259)*s,y-.372,z,.331,.048,.408,metal)
         }
       }
       for(let s of S)B(s*1.14,y+.064,-D*.5,.102,.168,D-.41,metal)
       if(temple||paris){
         // Glazed ceiling coffers with bronze crossbars.
         for(let j=0;j<3;j++){
            const z=-.645-(j+.5)*span/3,l=span/3-.21
            B(0,y+.068,z,2.112,.041,l,light)
            for(let i=-3;i<=3;i++)B(i*.303,y+.022,z,.037,.051,l,brass)
            for(let i of S)B(0,y-.012,z+i*l*.194,2.116,.048,.045,brass)
         }
       }
       if(temple||paris||irish){
         const y=top+.828
         B(0,y,.905,w,.116,1.803,metal)
         B(0,y-.086,1.768,w,.295,.124,metal)
         label(temple?18:sign,0,y-.082,1.838,w*.825,.242)
         for(let s of S){
           R(w*.411*s,y+.064,1.659,w*.411*s,y+1.125,.188,.036,brass,6)
           B(s*w*.39,y-.088,1.042,.253,.094,.384,light)
         }
       }
    }
 })
}
// Street storeys. Keep the normal storefront, tenant choice, escape,
// shop-floor datum and passage through the display backing. This pass uses
// the measured edge, including the local grade, rather than the lot center.
function finishStreet(k,b,id,body,trim,shadow,kind){
 const {box:B,plane:P}=k,{type,w,h,seed,ground:g,room,year}=b
 const A=w*.5,lit=!!room,blade=muted[id%8]
 const modern=kind===1,tower=type===7||type===6,old=type===4
 const shop=lit||b.landuse===4||/^K|^S/.test(b.kind||'')||type===3&&!b.landuse||b.landuse===5&&type<4
 const clay=kind===3||/brick/i.test(b.mat),metal=modern?steel:kind===2?brass:iron
 const r=river.get(id),large=w>13.18,ht=min(g,h-.223),low=ht<2.68
 if(w<2.1||ht<1.966)return
 const c=cos(b.ry),s=sin(b.ry),sill=u=>(k.height?.(b.x+c*u+s*.196,b.z-s*u+c*.196)??b.base)-b.base
 const sheet=batch(k)
 function beam(x,y,z,W,H,D,col,mask=45,t=-1,run=0){
    if(W>.008&&H>.007&&D>.006)sheet.beam(x,y,z,W,H,D,col,1,0,mask,t,run)
 }
 // The rear face of the lintel returns to the shared shop wall. Each
 // continuous frieze terminates short of its neighbouring parcel.
 const depth=r?.685:modern?.473:.598,wide=w-.092
 const finish=r?r[1]:modern?id%3?steel:tin:clay&&id%2?blade:trim
 beam(0,ht-.038,depth*.5,wide,.114,depth,finish,47,modern?6:0)
 if(!modern&&id%4!==1)beam(0,ht+.111,.589,w-.16,.138,.173,body,47,id%2?3:1)
 if(w<3.26){sheet.end(null,true);return}
 const pier=r?.423:old?.343:shop?.147:modern?.233:.279
 for(let m of S){
   const u=m*(A-pier*.5-.024),lo=sill(u),L=max(-1.4,min(lo-.147,-.09)),H=ht-.16-L
   if(H<1.78||room&&abs(room.offset-u)<room.w*.5+.047+pier*.5)continue
   // Slim pilasters, a harder granite foot and water-stained capital. On
   // retail bays keep stock out of the threshold of a narrow upper door.
   const D=shop?.247:old?.32:r?.485:.314,stone=r?r[1]:shop?blade:old?trim:body
   beam(u,L+H*.5,D*.5,pier,H,D,stone,13,modern?5:2)
   beam(u,lo+.137,D*.581,pier+.057,.512,D*1.118,modern?slate:shadow,15,modern?6:9)
   beam(u,ht-.217,D*.708,pier+.083,.237,D*1.445,finish,45,old||clay?1:0)
   if(!k.eco&&H>3.13){
      if(!shop&&pier>.24)beam(u,lo+.599,D+.029,pier*.648,.298,.079,metal,47,4)
      else beam(u,ht-.411,D*.532,pier*.92,.106,D*1.21,metal,33,6)
   }
 }
 if(!low&&w>6.2&&h>ht+.714){
   // A thin cast grille in the transom course, between the upper sashes
   // and projecting shade, with returns which read from down the block.
   if(old||!modern&&type!==3&&seed%3===0)
     beam(0,ht+.282,.321,w-.513,.181,.257,old?shadow:trim,35,old?4:0)
   else if(modern&&large&&!r)
     beam(0,ht+.233,.164,w-.425,.171,.264,body,35,6)
 }
 if(r&&!low){
   // North End limestone plinths, twin lobby lights and framed bays.
   // Leave the glass at the centre, and the named retail end, intact.
   const signed=id===86507&&/End/.test(b.street)&&w<21||id===85459&&w>52
   const slots=max(1,round(w/(id===85815?4.92:5.61)))
   if(!signed&&slots>=3){
      const dx=w/slots
      for(let i=1;i<slots;i++){
        const x=i*dx-A
        if(abs(x)<3.35||id===85815&&abs(x)<7.08)continue
        const lo=sill(x)-.207,H=ht-lo
        beam(x,lo+H*.5,.257,.544,H,.549,r[1],13,2)
        beam(x,lo+.443,.311,.652,.97,.619,slate,15,9)
        beam(x,ht-.334,.33,.689,.457,.676,r[1],45,0)
        if(!k.eco){
          beam(x,lo+2.346,.618,.174,.838,.189,r[2],47,6)
          beam(x,lo+2.364,.739,.118,.672,.145,0xffe8bb,15)
        }
      }
      if(w>16&&/End/.test(b.street)){
        const Y=min(g-.527,3.733),W=min(w*.63,7.565),D=id===85815?2.714:1.956
        beam(0,Y,.5*D,W,.142,D,r[2],63,6)
        beam(0,Y-.112,D,W+.072,.268,.178,ink,63,6)
        for(let a of S){
          B(a*W*.422,Y-.107,.5*D,.142,.159,D-.013,slate)
          for(let i=1;i<=2;i++)P(a*W*.315,Y-.084,D*i*.31,.336,.147,light,0,H)
        }
        if(id===86507||id===86547||id===85815)graphics(k)(id===86507?sign0+11:id===86547?sign0+12:sign0+13,0,Y-.106,D+.098,W*.586,.185)
      }
   }
 }
 // Dense second and third storey details. Align the skin to the existing
 // sash pitch rather than adding another grid over the store entrance.
 const levels=b.floors-1,F=(h-g)/max(1,levels)
 if(levels>0&&F>2.14&&F<6.5&&w>4.8&&type!==9&&!r){
   const N=window.CityBays?.(type,w,seed,2)||round(w/2.45),dx=w/N
   const oldLoft=type===2||type===3,floral=/Beaux|Renaissance|Italian/i.test(b.style)
   const rows=min(levels,k.eco?1:oldLoft&&w<16?3:2)
   if(tower||old){
     const pitch=tower?3+(seed%3):2+(id%2)
     for(let i=pitch;i<N&&i<pitch*8;i+=pitch){
       const x=i*dx-A,towerH=F*rows-.364
       if(tower){
          beam(x,g+.213+towerH*.5,.167,.114,towerH,.261,seed%2?tin:body,47,2)
          if(!k.eco)beam(x,g+.213+towerH*.5,.328,.056,towerH-.032,.143,shadow,13)
       }else{
          beam(x,g+.156+towerH*.5,.31,min(.384,.17*dx),towerH,.173,trim,13,2)
          beam(x,g+.389+towerH,.263,.54,.467,.492,trim,47,floral?3:5)
       }
     }
     if(levels>2&&w>8){
       const y=g+F*rows
       beam(0,y-.036,.233,w-.189,tower?.153:.286,.411,finish,47,tower?6:0)
       if(!tower&&!k.eco)beam(0,y-.227,.138,w-.386,.165,.353,body,35,kind===2?5:3)
     }
   }else if(N>=2&&N<17&&id!==1432&&id!==1445&&id!==1091&&!window.CityStyle?.verified?.(b.id,w,2,b.ry)){
     const rich=oldLoft&&!k.eco&&N<=7
     // Attic panels, rosette blocks, flush shoulder voussoirs and cast
     // panel fronts. At the openings the original glass stays unoccluded.
     for(let j=1;j<=rows;j++){
        if(j===levels&&!b.skipCrown)break
        const y=g+j*F
        if(!rich&&j>1)continue
        if(floral||oldLoft||id%3===0)
          beam(0,y-.058,.316,w-.167,.233,.271,finish,45,floral?1:modern?6:0)
        for(let i=0;i<N;i++){
           const x=(i+.5)*dx-A
           const span=dx*(oldLoft?.558:.379),dx1=rich?.436:.303
           if(rich||!modern&&id%3===1)beam(x,y+.129,dx1,span,.187,.155,floral?trim:body,47,floral?3:0,max(1,round(span/.33))*.125)
           if(rich&&i)beam(x-dx*.5,y-.023,.391,.298,.414,.318,trim,47,5,.125)
        }
     }
   }
 }
 sheet.end(null,true)
}
// Three elevations with identifiable masonry patterns replace the normal
// upper-window schedule only. Their original door plane stays exactly put.
function landmarkFront(k,b,id){
 const {box:B,plane:P}=k,{h,w,ground:g,seed}=b
 if(h-g<8.5)return false
 const west=id===1432,murray=id===1445,maiden=id===1091
 if(!west&&!murray&&!maiden)return false
 const frame=west?0x594536:murray?0x31342f:0x604a39
 const brick=west?0xa25137:murray?0xd6cebd:0x8d4f39,cap=west?0xc68961:murray?0xf1e9d6:0x9a6a47
 const A=w*.5,N=3,n=maiden?8:west?5:4,F=(h-g)/n,dx=w/N
 const pane=window.CityOfficePane?.(k)
 k.front(b,()=>{
   const sheet=batch(k)
   const beam=(x,y,z,w,h,d,c,t=-1,run=0,ends=47)=>sheet.beam(x,y,z,w,h,d,c,1,0,ends,t,run)
   const style=murray?9:8
   function arch(x,y,r,rise,H,T,col,n){
      for(let i=0;i<n;i++){
        let a=(i+.5)*PI/n,t=hypot(r*sin(a),rise*cos(a))
        // A split centre key, thin dark joints and a second projecting lip.
        const X=x+r*cos(a),Y=y+rise*sin(a),angle=atan2(rise*cos(a),-r*sin(a))
        const center=i===(n-1)/2
        B(X,Y,.387,t*PI/n*1.034,H,.213,col,0,0,angle)
        B(X,Y,.511,t*PI/n*(center?.893:.948),H*(center?1.33:.833),T,center?cap:brick,0,0,angle)
      }
   }
   if(west){
     // Three arcades over the store, the two-storey round arch and brick
     // diaper between the projecting lintels distinguish No. 73.
     const cy=g+F*2.965
     arch(0,cy,A-.444,F*.917,.446,.129,0x643e2b,k.eco?19:35)
     for(let a of S)beam(a*(A-.435),g+F*1.509,.434,.409,F*2.932,.239,brick,8)
   }
   for(let i=0;i<=N;i++){
     const edge=!i||i===N
     const real=edge?dx*(west?.178:murray?.165:.144):dx*(west?.263:murray?.383:.173)
     const x=i*dx-A+(edge?(i?-.5:.5)*real:0)
     const bottom=maiden?g+F*1.81:g
     const depth=maiden&&!edge?.617:.333
     beam(x,(h+bottom)*.5,.172,real,h-bottom,.336,brick,style)
     if(maiden){
       beam(x,(h+bottom)*.5,.381,real*.874,h-bottom,.514,cap,2)
       beam(x,(h+bottom)*.5,.626,real*.268,h-bottom,.228,brick,2)
     }
     if(!edge||murray)for(let j=maiden?2:0;j<n;j++){
       const y=g+F*j
       if(!maiden)beam(x,y+F*.52,.329,real*(murray?.726:.694),F*.792,.157,brick,2)
       beam(x,y+F*.867,depth+.083,real+.075,.242,.223,cap,murray?1:3,.25)
       beam(x,y+F*.137,depth+.09,real+.038,.148,.232,cap,0)
     }
   }
   const glass=(x,y,W,H)=>{
     if(pane)pane(x,y,.109,W,H,w,H,y,seed+round(y*3),2)
     else P(x,y,.109,W,H,0x364246)
     const mid=y+(maiden?.18:.033)*H
     beam(x,mid,.168,W,.091,.119,frame,6)
     for(let t of S){
       beam(x+t*W*.475,y,.184,.091,H,.152,frame)
       beam(x,y+t*H*.472,.186,W,.101,.159,frame)
     }
     if(W>1.11)beam(x,y,.177,.055,H,.091,frame)
     if(!k.eco&&W>1.44)for(let t of S)P(x+t*W*.226,y,.146,.029,H,frame)
   }
   if(maiden){
      glass(0,g+F*.941,w-.17,F*1.876)
      for(let i=-2;i<=2;i++)beam(i*dx*.454,g+F*.943,.204,.054,F*1.875,.122,steel)
   }
   for(let j=maiden?2:0;j<n;j++){
      const y=g+j*F,high=y+F,lo=y+F*.169,top=y+F*(murray?.804:.866)
      for(let i=0;i<N;i++){
        const x=(i-1)*dx,WW=dx*(west?.807:murray?.682:.88)
        glass(x,(y+high)*.5,WW,F*.895)
        beam(x,lo-.075,.28,WW+.123,.158,.446,cap,0)
        if(murray){
           arch(x,top-.151,WW*.533,.341,.174,.117,0x85755e,k.eco?7:11)
           for(let t of S)beam(x+t*(WW*.5-.029),(lo+top)*.5,.344,.122,top-lo,.262,cap,2)
        }
        if(west&&!k.eco&&j===3&&i!==1){
          for(let t=0;t<4;t++)beam(x+(i-1)*(.275+t*.173),top-t*.117,.319,.218,.298+t*.289,.182,brick,8)
        }
        beam(x,top+.103,.206,dx-.025,.167,.197,brick,style)
        if(west||maiden)beam(x,y+.048,.372,dx-.128,.414,.182,brick,3,.75)
      }
      beam(0,y+.017,.207,w-.015,.289,.292,brick,style)
      beam(0,y-.165,.267,w-.115,.139,.477,cap,0)
      beam(0,high-.393,.178,w-.139,.183,.318,brick,style)
   }
   beam(0,h-.299,.338,w-.073,.51,.711,murray?cap:brick,1)
   beam(0,h-.057,.437,w+.218,.113,.996,cap,0)
   beam(0,h-.661,.298,w-.111,.214,.698,maiden?cap:brick,3)
   for(let j=0;j<12;j++)beam((j-5.5)*w/12,h-.352,.588,.244,.397,.409,murray?cap:brick,2)
   if(maiden)for(let i=-1;i<=1;i++){
      B(i*dx,h-.83,.547,dx-.294,.295,.384,brick)
      for(let t of S)B(i*dx+t*dx*.194,h-.735,.681,dx*.474,.157,.283,cap,0,0,-t*.438)
   }
   sheet.end(null,true)
 })
 return true
}
function decorate(k,b){
 const id=+b.id-1e6,{w,ground:g,h,type,year,seed}=b
 if(b.front!==2||b.upperOnly||w<1.748||g<2.3)return false
 const {box:B,rod:R,plane:P}=k
 const [body,trim,shadow,kind]=style(id,year,type,b.z,b.x,b.mat)
 const modern=kind===1,cast=kind===3||/cast iron/i.test(b.mat),deco=kind===2,metal=modern?slate:deco?brass:iron
 if(id===84587&&w>110&&!b.room){
   const c=cos(b.ry),s=sin(b.ry),paint=0x2e393f,brick=0x9e5e49,sign=graphics(k)
   const bed=u=>(k.height?.(b.x+c*u+s*.218,b.z-s*u+c*.218)??b.base)-b.base
   k.front(b,()=>{
     const step=w/19
     for(let i=-9;i<=9;i++){
       const x=i*step,lo=bed(x),e=bed(x-step*.5),d=bed(x+step*.5)
       const start=min(lo,e,d)-.52,U=g-start
       B(x,(g+start)*.5,.072,step-.009,U,.158,brick)
       const high=min(g-.542,lo+4.352)
       if(i>=-3&&i<=0){
          B(x,(high+lo)*.5,.176,step-.294,high-lo,.127,paint)
          for(let t=-1;t<=1;t++){
            const u=x+t*1.792
            B(u,lo+1.404,.322,1.68,2.884,.219,steel)
            for(let a of S){
               B(u+a*.397,lo+1.668,.45,.717,2.079,.061,ink)
               B(u+a*.071,lo+1.226,.534,.049,.711,.079,tin)
            }
            B(u,(high+lo+2.928)*.5,.35,1.673,max(.211,high-lo-2.928),.108,0x344350)
          }
       }else{
          B(x,lo+.473,.202,step-.083,1.688,.314,0xb49e89)
          B(x,(high+lo+1.188)*.5,.224,4.836,high-lo-1.188,.281,paint)
          for(let t=-2;t<=2;t++)B(x+t*.921,(high+lo+1.222)*.5,.38,.844,high-lo-1.499,.089,0x415159)
          B(x,high-.938,.446,4.827,.128,.13,tin)
          B(x,lo+1.119,.353,5.003,.225,.658,beige)
       }
       for(let a of S){
         B(x+a*(step*.5-.181),(g+start)*.5,.321,.346,U,.616,brick)
         B(x+a*(step*.5-.181),g-.42,.422,.356,.317,.893,beige)
       }
     }
     const u=-1.5*step
     B(u,4.53,1.691,24.28,.238,3.327,paint)
     B(u,4.644,3.323,24.43,.391,.17,tin)
     B(u,4.947,3.419,15.31,1.139,.196,0x21395c)
     sign(school,u,4.944,3.525,14.991,1.018)
     for(let j=-2;j<=2;j++){
        R(u+step*j,4.738,3.219,u+step*j,6.573,.414,.054,steel,6)
        B(u+step*j,4.373,1.827,.204,.196,3.169,tin)
     }
   })
   window.CityUpper?.(k,b)
   return true
 }
 if(id===85486&&/Chambers/.test(b.street)&&w>11&&!b.room){
    const sign=graphics(k)
    k.front(b,()=>{
      const Y=min(g-.392,3.16)
      B(0,Y,.693,w-.353,.128,1.419,iron)
      B(0,Y+.08,1.464,w-.445,.379,.148,teal)
      sign(w>14?school+1:school+2,0,Y+.079,1.546,4.739,.291)
      for(let s of S)R(w*.365*s,Y+.102,1.283,w*.365*s,Y+1.239,.162,.033,tin,6)
    })
 }
 if(id===3&&w>81&&!b.room){
   const paint=0x36675d,verdigris=0x5f9386,brass=0xe0c592,label=graphics(k)
   k.front(b,()=>{
     B(0,2.421,.173,w-.027,6.403,.349,paint)
     for(let i=-9;i<=9;i++){
       const x=i*4.254,ferry=abs(i)<=1||abs(i)>=8
       B(x,2.739,.393,3.816,5.116,.204,ink)
       for(let j of S){
         B(x+j*1.951,2.38,.54,.391,6.31,.816,verdigris)
         B(x+j*1.951,.398,.57,.529,1.416,.819,paint)
         B(x+j*1.951,5.028,.573,.539,.292,.952,paint)
         B(x+j*.787,1.587,.549,1.559,3.231,.144,verdigris)
         B(x+j*.787,1.718,.664,1.322,2.618,.117,ferry?0x243737:0x33444b)
         B(x+j*.141,1.286,.763,.068,.886,.081,brass)
         for(let u of S)B(x+j*.787+u*.213,1.733,.752,.038,2.581,.106,paint)
       }
       B(x,3.232,.715,3.83,.134,.324,verdigris)
       for(let j=-5;j<=5;j++)B(x+j*.293,4.218,.609,.074,1.983,.238,paint)
       for(let n=-6;n<=6;n++){
         let a=n*PI/13
         B(x+1.746*sin(a),3.427+1.663*cos(a),.855,.451,.184,.487,verdigris,0,0,-a)
       }
     }
     B(0,5.319,.908,81.73,.378,1.147,verdigris)
     B(0,5.364,1.51,11.79,.897,.346,paint)
     label(sign0-1,0,5.384,1.706,11.262,.662)
     B(-33.917,3.476,1.22,7.786,.313,2.364,paint)
     label(sign0-2,-33.917,3.466,2.421,6.039,.277)
   })
   return true
 }
 const pickup=loading.get(id)
 if(!b.room&&pickup&&round(b.x*100+.0001)===pickup[0]&&round(b.z*100+.0001)===pickup[1]&&g>=2.688)return service(k,b,id,body,trim,metal)
 const tower=[4,6,7].includes(type),A=w*.5
 k.front(b,()=>{
    finishStreet(k,b,id,body,trim,shadow,kind)
    if(b.room)threshold(k,b,id)
    const y=min(h-.14,g+.085)
    B(0,y,.264,w-.092,.132,.538,shadow)
    if(w<3||river.has(id))return
    if(!modern){
      B(0,y+.122,.426,w-.153,.116,.427,trim)
      if(cast){
        const n=min(21,round(w/1.26))
        for(let j=0;j<n;j++){
          const u=(j+.5-n*.5)*w/n
          B(u,y-.128,.361,.172,.369,.369,body)
          if(!k.eco)B(u,y-.307,.348,.197,.071,.254,shadow)
        }
      }
    }
    if(!b.room){
      const edge=A-.263
      for(let s of S){
         const u=s*edge
         B(u,y-.235,.32,.246,.452,.411,metal)
         B(u,y-.461,.279,.294,.108,.366,trim)
         if(cast&&w>5.3&&g>2.77){
            B(u,g*.458,.17,.211,g*.823,.321,shadow)
            B(u,g*.465,.339,.125,g*.754,.083,metal)
            B(u,.248,.226,.33,.726,.445,shadow)
         }
      }
      if(w>7.16&&tower){
        const inset=min(w*.395,modern?4.71:3.81)
        const Y=min(g-.716,3.017)
        for(let s of S){
           const x=inset*s
           B(x,Y,.293,.303,1.041,.428,metal)
           B(x,Y,.562,.203,.743,.196,light)
           for(let j of S){
             B(x+j*.106,Y,.628,.035,.826,.118,metal)
             B(x,Y+j*.439,.525,.347,.125,.361,metal)
           }
           if(deco&&h>g+2.8)for(let j of [-1,0,1]){
             const u=(inset+.197*j)*s
             B(u,g+1.027,.299,.168,2.267-abs(j)*.681,.319,j?brass:gilt)
             if(!k.eco)B(u,g+1.21,.47,.067,1.422-abs(j)*.619,.069,metal)
           }
        }
      }
      if(w>9&&modern&&h>g+.91){
        const W=min(11.4,w*.849)
        B(0,g+.301,.66,W,.118,1.286,slate)
        B(0,g+.274,1.31,W-.02,.105,.088,tin)
        if(!k.eco)for(let s of S)R(s*.377*W,g+.382,1.244,s*.377*W,g+1.227,.097,.027,tin,5)
      }
    }
    if(h<g+2.51||id===1432||id===1445||id===1091)return
    if(id===90475&&w>40||id===89698&&w>14){
       const x=id===89698?-3.85:0,y=g+.76
       B(x,y,1.326,5.381,.665,.199,ink)
       B(x,y+.332,1.345,5.433,.058,.207,brass)
       graphics(k)(id===89698?sign0+10:sign0+9,x,y,1.442,5.328,.612)
       for(let s of S)B(x+s*2.625,y-.358,1.328,.098,.41,.124,steel)
    }
    if(id===1126&&/John|Platt/.test(b.street)){
       const sig=16,wide=min(5.927,w*.659)
       const color=brass
       B(0,g+.166,.589,wide,.29,1.217,color)
       B(0,g+.106,1.198,wide,.553,.267,shadow)
       graphics(k)(sig,0,g+.106,1.344,wide*.911,.402)
       for(let s of S){
          B(s*wide*.45,g+.561,.318,.589,1.176,.543,trim)
          B(s*wide*.45,g+1.154,.348,.408,.528,.528,body)
       }
    }
    if(!k.eco&&cast&&w>6.81&&h>g+4.16){
       const dx=A-.491
       for(let s of S){
          const u=s*dx
          B(u,g+1.112,.257,.631,1.616,.183,body)
          B(u,g+1.057,.392,.508,1.282,.107,trim)
          B(u,g+1.081,.485,.349,.349,.145,shadow,0,0,PI/4)
       }
    }
    if(id===79072||id===1354||id===1355||id===87756){
      const rows=min(3,b.floors-2),levels=b.floors
      const n=max(2,window.CityBays?.(type,w,seed,2)||round(w/2.4))
      for(let i=0;i<n;i++){
         const width=w/n,X=(i+.5)*width-A,rad=width*.323
         for(let l=0;l<rows;l++){
            const Y=g+(l+.674)*(h-g)/(levels-1)
            for(let q=0;q<9;q++){
               const a=(q+.5)*PI/9
               B(X+cos(a)*rad,Y+sin(a)*rad,.267,rad*.359,q===4?.26:.16,.312,q===4?trim:body,0,0,a+H)
            }
            for(let s of S)B(X+s*rad,Y-.04,.282,.347,.19,.372,trim)
         }
      }
    }
 })
 if(landmarkFront(k,b,id)){
   window.CityShops?.(k,b)
   return true
 }
 return false
}

// Castle Clinton. The municipal exterior is a circular segment facing
// the harbor and a straight gorge facing the Battery. Local +Z seaward.
const X=49.19,Z=2496.12,A=-.5465,R=31.02,gate=.0625,end=2.32,span=(end-gate)/14
const [lon,lat]=CityGeo.inverse(X,Z)
const L=window.Landmarks||={}
// The Battery shoreline. Survey points are in the same metre grid as
// CityGeo. See BPCA Pier A and https://nylandmarks.org/celebrate-50-at-50/pier-a/
// for the pressed metal exterior, landward pediment and memorial clock.
function waterfront(x,z,a,w,d,h){
 const [lon,lat]=CityGeo.inverse(x,z)
 return {lon,lat,w,depth:d,h,bins:[],north:(CityGeo.theta-a)/CityGeo.radians,
    absoluteY:true,phased:true,phaseMid:true,nearRange:136,midRange:531}
}
function harborStudio(k){
 if(k.shared.harborStudio)return k.shared.harborStudio
 const {T}=k
 const atlas=k.tex(512,1024,c=>{
    const rows=['PIER A  ·  NORTH RIVER','NORTH   RIVER','PIER   A','1919','ISLAND CRUISE',
       'STATUE OF LIBERTY   •   ELLIS ISLAND','TICKET HOLDERS','BOARDING    →','EXIT','THE BATTERY',
       'PIER A    ←','CASTLE CLINTON','FERRIES    →','Liberty Island','Ellis Island','TOURS & INFORMATION']
    c.textAlign='center';c.textBaseline='middle'
    rows.forEach((str,j)=>{
      c.font='bold '+(str.length>24?30:42)+'px '+(j<4?'Georgia':'Arial')
      c.fillStyle=j<4?'#645c50':'#f6ebd7'
      c.fillText(str,256,j*48+26,496)
    })
    c.translate(128,896);c.fillStyle='#242a29'
    c.beginPath();c.arc(0,0,123,0,2*PI);c.fill()
    c.strokeStyle='#e4d6a8';c.lineWidth=3
    for(let r of [82,106,119]){
       c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
    }
    c.fillStyle='#e4d6a8';c.font='bold 20px Georgia'
    const dial=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    for(let j=0;j<60;j++){
       c.fillRect(-1,-119,2,j%5?5:12)
       if(!(j%5))c.fillText(dial[j/5],0,-94)
       c.rotate(PI/30)
    }
    for(let [r,a] of [[72,-.774],[95,1.082]]){
       c.save();c.rotate(a);c.fillRect(-3,-r,6,r+18);c.restore()
    }
    c.fillRect(-6,-6,12,12)
 },true)
 const label=new T.MeshStandardMaterial({map:atlas,alphaTest:.45,roughness:.684,side:T.DoubleSide})
 label.userData.noShadow=true
 const letters=[],M=new T.Matrix4(),V=new T.Vector3()
 function sign(i,x,y,z,w,h,a=0){
   if(!letters[i]){
      const g=letters[i]=new T.PlaneGeometry(),uv=g.attributes.uv,dial=i===16
      for(let j=0;j<4;j++)uv.setXY(j,(1+(dial?254:510)*uv.getX(j))/512,
       1-((dial?768:i*48)+1+(dial?254:46)*(1-uv.getY(j)))/1024)
   }
   k.add(letters[i],label,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 const panes=k.tex(128,256,c=>{
    const a=c.createLinearGradient(0,0,0,256)
    for(let [t,f] of [[0,'#61798a'],[.29,'#4a6575'],[.4,'#272d30'],[.63,'#675541'],[.93,'#23272b'],[1,'#233441']])a.addColorStop(t,f)
    c.fillStyle=a;c.fillRect(0,0,128,256)
    for(let j=0;j<6;j++){
      c.fillStyle='#26241e87';c.fillRect(23*j,9,13,222)
      c.fillStyle='#ddb780';c.fillRect(23*j,109+(j%3)*8,17,3)
    }
 },true)
 panes.wrapT=panes.wrapS=T.RepeatWrapping;panes.repeat.set(.299,.238)
 const glass=new T.MeshStandardMaterial({map:panes,roughness:.239,metalness:.212,emissive:0x070808})
 if(panes.repeat)window.CityTowerGlazing?.(k,glass,[1,1,.501,.502],[.155,.217,.229,.249],1)
 const rng=k.rng(21047),board=k.tex(384,384,(c,w,h)=>{
   for(let j=0;j<16;j++){
      const x=j*24,n=floor(26*rng())
      c.fillStyle='rgb('+(136+n)+','+(112+n)+','+(88+n)+')';c.fillRect(x,0,24,h)
      c.fillStyle='#493929';c.fillRect(x,0,1.22,h)
      c.fillStyle='#e8e1ce';c.fillRect(x+1.22,0,.69,h)
      for(let i=0;i<86;i++){
         c.fillStyle=i%3?'#32271a2c':'#fff9e01d'
         c.fillRect(x+rng()*24,rng()*h,.3+rng(),rng()*67+14)
      }
      const y=13+floor(rng()*5)*72
      c.fillStyle='#43372c';c.fillRect(x,y,24,1.3)
      for(let d of S)for(let u of S)c.fillRect(x+11+u*6,y+d*4,1.8,1.7)
   }
 },true)
 board.wrapT=board.wrapS=T.RepeatWrapping;board.repeat.set(.226,.202);board.anisotropy=8
 const timber=new T.MeshStandardMaterial({map:board,roughness:.78,bumpMap:board,bumpScale:.0029})
 const flag=k.tex(256,256,(c,w,h)=>{
   const p=c.createImageData(w,h),d=p.data
   for(let t=0;t<d.length;t+=4){
     const a=172+37*(rng()+rng()-1)-(rng()<.055?61:0)
     d[t]=a+5;d[t+1]=a;d[t+2]=a-9;d[t+3]=255
   }
   c.putImageData(p,0,0)
   for(let j=0;j<31;j++){
     c.fillStyle=j%3?'#3a291213':'#fffddd15'
     c.beginPath();c.ellipse(rng()*256,rng()*256,8+rng()*21,5+rng()*25,rng(),0,2*PI);c.fill()
   }
   for(let h=0;h<256;h+=64){
      c.fillStyle='#463f39';c.fillRect(0,h,256,.87)
      c.fillRect(h%128,h,1.196,64);c.fillStyle='#ddd7cc';c.fillRect(0,h+1,256,.65)
   }
 },true)
 flag.wrapS=flag.wrapT=T.RepeatWrapping;flag.repeat.set(.429,.418);flag.anisotropy=8
 const stone=new T.MeshStandardMaterial({map:flag,roughness:.844,bumpMap:flag,bumpScale:.0021})
 const light=new T.MeshBasicMaterial({color:0xffe1ae})
 return k.shared.harborStudio={sign,glass,light,stone,timber}
}
// Battery concrete and granite. The UVs on the promenade follow the actual
// shoreline in metres so the courses continue around bends. The fort apron
// uses its own local survey axes and wider poured slabs.
function batteryMasonry(k){
 const cache=k.shared,stone=cache.citySlabMap
 if(!stone)return null
 if(cache.batteryMasonry)return cache.batteryMasonry
 const m=new k.T.MeshStandardMaterial({map:stone,roughness:.837,side:k.T.DoubleSide})
 m.userData.noShadow=true
 m.customProgramCacheKey=()=>'Battery · dressed granite, hex paving and cast aprons'
 m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 batteryUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbatteryUV=uv;')
    s.fragmentShader='varying vec2 batteryUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 bp=batteryUV;
      vec2 bz=max(fwidth(bp),vec2(.0008));
      float bpx=min(max(bz.x,bz.y),.64);
      float bg=texture2D(map,bp*.7172).g;
      float clouds=texture2D(map,bp*.0931).g;
      float ash=texture2D(map,bp*vec2(.2084,.3817)).g;
      float coarse=texture2D(map,bp*.02784).g;
      vec2 bq,cell;
      float bed=.0,rough=.824,shift=.0,age=1.;
      vec3 concrete;
      if(bp.y<0.){
        // Broad pour panels, with debris and hairline splits in the footway.
        vec2 joints=vec2(1.879,1.654);
        bq=(bp-vec2(.942,-23.81))/joints;
        cell=floor(bq);
        vec2 d=abs(fract(bq+.5)-.5)*joints;
        float j=min(d.x,d.y);
        float e=clamp(.316+.93*ash,.358,.767);
        bed=e*(1.-smoothstep(.003-bpx*.412,.005+bpx*.412,j))*min(1.,.01/bpx);
        bed+=.152*(1.-smoothstep(.002,.041+bpx*.516,j));
        float hair=bp.x+.278*(bp.y+26.)-sin(bp.y*6.309)*.057+(.264-ash)*.227+(.26-bg)*.061;
        float fork=min(abs(hair-1.377),abs(hair+4.135));
        bed+=.341*(1.-smoothstep(.002,.005+bpx,fork))*min(1.,.015/bpx);
        float gorge=length(vec2(max(.0,abs(bp.x)-7.688)+max(.0,2.742-abs(bp.x)),abs(bp.y+26.239)));
        age-=.188*(1.-smoothstep(.083,.821,gorge));
        age-=.266*(1.-smoothstep(.119,1.076,abs(bp.y+23.81)));
        concrete=vec3(.285,.278,.255);
        shift=.121;
      }else if(bp.y<1.113){
        // Narrow dressed-granite edge, parallel to the pier noses.
        bq=bp/vec2(.927,.371);
        bq.x+=mod(floor(bq.y),2.)*.5;cell=floor(bq);
        vec2 d=abs(fract(bq+.5)-.5)*vec2(.927,.371);
        float j=min(d.x,d.y);
        bed=.718*(1.-smoothstep(.005-bpx*.48,.005+bpx*.46,j))*min(1.,.009/bpx);
        age-=.287*(1.-smoothstep(.056,.761,bp.y+ash*.263));
        concrete=vec3(.125,.148,.13);
        rough=.767;shift=.199;
      }else{
        vec2 box=vec2(1.,1.73205081);
        bq=(bp-vec2(0.,1.113))/.2032;
        vec2 h1=mod(bq,box)-box*.5,h2=mod(bq-box*.5,box)-box*.5;
        vec2 hex=dot(h1,h1)<dot(h2,h2)?h1:h2;
        cell=floor(1.1547*(bq-hex+.19));
        vec2 edge=abs(hex);
        float j=.2032*(.5-max(edge.x,dot(edge,vec2(.5,.8660254))));
        bed=.552*(1.-smoothstep(.0026-bpx*.55,.0026+bpx*.55,j))*min(1.,.005/bpx);
        bed+=.212*(1.-smoothstep(.001,.016,abs(bp.y-1.113)));
        age-=.229*(1.-smoothstep(.001,.411,bp.y-1.113));
        age-=.171*smoothstep(7.128,10.111,bp.y)*(.686+.783*clouds);
        concrete=vec3(.227,.216,.198);
        shift=.227*(1.-smoothstep(.042,.241,bpx));
      }
      float salt=fract(sin(dot(cell,vec2(22.614,41.115)))*6739.081);
      float toneLift=clamp(.681+.611*bg+.302*clouds+.458*ash+.281*coarse,.541,1.429);
      vec3 stoneTone=mix(vec3(.944,.986,1.031),vec3(1.057,1.007,.939),smoothstep(.141,.352,clouds));
      diffuseColor.rgb*=concrete*stoneTone*toneLift*(1.+shift*(salt-.5))*age*(1.-min(.779,bed));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(rough+.13*bed-.201*coarse,.616,.983);
    `)
    k.weather?.bind(s,'stone');k.night?.ground(s)
 }
 return cache.batteryMasonry=m
}
function batteryPlane(k){
 const g=new k.T.BufferGeometry(),pos=new k.T.Float32BufferAttribute(new Float32Array(12),3),uv=new k.T.Float32BufferAttribute(new Float32Array(8),2)
 g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setIndex([0,1,2,0,2,3])
 return (a,b,c,d,mat,flat=false)=>{
    pos.array.set([...a,...b,...c,...d])
    const w=hypot(...a.map((n,i)=>b[i]-n)),h=hypot(...a.map((n,i)=>d[i]-n))
    uv.array.set(Array.isArray(flat)?flat:flat?[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]]:[0,0,w,0,w,h,0,h])
    g.computeVertexNormals();k.add(g,mat)
 }
}
const work=(k,...fn)=>k.phases?k.phases(...fn):fn.forEach(f=>f())
// The Battery's paired art panels and infill balusters. Hand-drawn river
// scenes use the proportions of the sea rail. These are original vignettes,
// not casts of the commissioned panels. All spans share a cutout atlas.
const artPairs=[3,11,18,26,33,54,72,81,87,94,101,110,119,127,134,143,151,159]
const panelSlots=new Map(artPairs.flatMap((t,j)=>[[t-1,j*2],[t,j*2+1]]).concat([[43,36]]))
function seaScreens(k){
 const cache=k.shared
 if(cache.quayScreens)return cache.quayScreens
 const rand=k.rng(746408)
 function* paint(c){
   const iron='#272f30',black='#1c2223',lip='#61625a',edge='#6e6455'
   c.clearRect(0,0,1792,768)
   for(let i=0;i<41;i++){
     if(i&&i%6===0)yield
     const x=i%7*256,y=floor(i/7)*128
     const bar=(u,v,w,h,col=iron)=>{c.fillStyle=col;c.fillRect(x+u,y+v,w,h)}
     const line=(col,width,...pts)=>{
       c.strokeStyle=col;c.lineWidth=width;c.beginPath()
       for(let [u,v]of pts)c.lineTo(x+u,y+v)
       c.stroke()
     }
     const cast=(col,...pts)=>{
       c.beginPath();c.fillStyle=col
       for(let [u,v]of pts)c.lineTo(x+u,y+v)
       c.closePath();c.fill()
     }
     const disk=(u,v,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x+u,y+v,r,0,PI*2);c.fill()}
     bar(0,2,256,6,black);bar(0,119,256,7);bar(0,3,256,1,lip)
     if(i>=37){
        const n=13+2*(i-37)
        for(let j=0;j<n;j++){
           const u=(j+.5)*256/n
           bar(u-1.51,8,3.41,113);bar(u-1.46,8,.92,112,lip)
        }
        continue
     }
     const mode=i%7,off=i*17%127
     for(let x of [1,250])bar(x,4,5,119)
     // Hudson ripples wind into the bottom rail.
     for(let j=0;j<3;j++){
       const pts=[]
       for(let a=2;a<=254;a+=4)pts.push([a,89.6+j*12.7+6*sin(a*.068+i*.97+j*1.666)+2.32*cos(a*.136)])
       line(j===1?iron:black,5.54,...pts)
       line(j===1?lip:edge,1.21,...pts.map(([u,v])=>[u,v-1.171]))
     }
     if(mode===0||mode===1||mode===3){
       // A caped headland and a beacon.
       let bx=28+rand()*35,bh=22+rand()*18
       cast(black,[1,64],[34,66],[52,74],[87,78],[106,87],[3,97])
       cast(iron,[bx-10,75],[bx-6,bh],[bx+5,bh],[bx+11,78])
       bar(bx-9,bh,18,4,lip)
       bar(bx-5,bh-8,10,8);cast(black,[bx-10,bh-6],[bx,bh-15],[bx+10,bh-6])
       line(lip,2,[bx-3,bh+5],[bx-8,71])
       for(let j=0;j<4;j++)line(iron,2.2,[6,22+9*j],[bx-4,bh-1],[112,14+j*11])
     }
     if(mode===1||mode===2||mode===4||mode===6){
       const a=mode===1?119:6,n=mode===1?11:18
       for(let j=0;j<n;j++){
         let u=a+(j+.5)*(244-a)/n,h=37+rand()*39
         bar(u,7,1.24,h,black)
         bar(u-4,h,8,97-h,iron)
         bar(u-6,h-2,12,4,black)
         bar(u-3,h+3,1.3,89-h,lip)
       }
     }
     if(mode===0||mode===2||mode===5||mode===6){
       // Working boat and tug. Vary pilot-house height and waterline.
       const u=mode===0?114:17+off*.187,a=mode===0?1:1.432
       cast(black,[u,71],[u+129*a,73],[u+119*a,91],[u+13*a,94])
       bar(u+21*a,57,84*a,21)
       bar(u+37*a,44,47*a,13,iron)
       bar(u+62*a,31,12*a,18,black)
       bar(u+59*a,29,17*a,4,edge)
       bar(u+48*a,8,2.4,39)
       for(let i=0;i<7;i++)bar(u+(26+i*10)*a,61,5*a,7,lip)
       for(let i=0;i<3;i++)bar(u+(41+i*11)*a,46,6*a,6,edge)
       for(let i=0;i<5;i++)disk(u+(13+i*25)*a,80,4.8,iron)
       line(lip,2.3,[u+1,72],[u+121*a,74])
       line(black,2.1,[u+61*a,32],[u+49*a,19],[u+24*a,58])
     }
     if(mode===3||mode===5){
       const u=mode===3?166+rand()*26:204
       bar(u,7,3.6,78)
       cast(iron,[u-53,66],[u-4,15],[u-3,70])
       cast(black,[u+5,14],[u+35,68],[u+5,67])
       cast(black,[u-55,75],[u+40,74],[u+23,91],[u-38,91])
       line(lip,1.8,[u-51,67],[u-4,19],[u-4,70])
     }
     if(mode===4||mode===1){
        // Fish-shaped sweeps below the pier.
        for(let j=0;j<3;j++){
          const u=22+61*j+rand()*8,v=79+rand()*11
          cast(black,[u,v],[u+14,v-10],[u+39,v-5],[u+51,v-11],[u+51,v+11],[u+38,v+4],[u+21,v+10])
          disk(u+12,v-1,2.77,lip)
          line(edge,1.68,[u+15,v-8],[u+35,v-2])
        }
     }
     for(let j=0;j<3;j++){
       const u=26+rand()*194
       line(iron,2.8,[u,7],[u+9,16+j*4],[u+17,7])
     }
   }
 }
 const map=k.paintSteps(1792,768,paint)
 map.anisotropy=5
 const mat=new k.T.MeshStandardMaterial({map,roughness:.627,metalness:.194,side:k.T.DoubleSide,alphaTest:.359})
 mat.userData.noShadow=true
 return cache.quayScreens=mat
}
function seaPanel(k,F,m,t,p,q){
 const [x,y,z]=p,[X,Y,Z]=q,L=hypot(X-x,Z-z)
 const art=panelSlots.has(t),i=art?panelSlots.get(t):37+max(0,min(3,round((L-1.438)*3.7)))
 const a=(i%7*256+2)/1792,b=1-(floor(i/7)*128+2)/768,W=252/1792,H=124/768
 const pt=(u,v)=>[x+(X-x)*u,y+(Y-y)*u+v,z+(Z-z)*u]
 const near=artPairs.includes(t)?.127:.043,far=artPairs.includes(t+1)?.873:.957
 F(pt(near,.157),pt(far,.157),pt(far,1.045),pt(near,1.045),m,[a,b-H,a+W,b-H,a+W,b,a,b])
 if(art){
   for(let u of [near,far])k.rod(...pt(u,.163),...pt(u,1.047),.023,0x303736,5)
   for(let h of [.171,1.011])k.rod(...pt(near,h),...pt(far,h),.026,0x252b2d,5)
 }
 if(artPairs.includes(t)){
    for(let [a,b,w,c]of [[-.047,.133,.232,0x252d2e],[.108,.971,.179,0x222c2e],[.943,1.073,.214,0x242e30],[1.061,1.099,.19,0x46433e]])
       k.rod(x,y+a,z,x,y+b,z,w,c,12)
    for(let j=0;j<4;j++){
       const u=x+.169*cos(j*PI*.5),v=z+.169*sin(j*PI*.5)
       k.rod(u,y+.116,v,u,y+.159,v,.027,0x544739,5)
    }
 }
}
function batteryRail(k,p,q,near,paint=0x265048,screen=false){
 const R=k.rod,B=k.box,[x,y,z]=p,[X,Y,Z]=q,w=hypot(X-x,Z-z)
 const n=ceil(w/2.46),t=atan2(z-Z,X-x)
 for(let i=0;i<n;i++){
   const f=i/n,u=x+f*(X-x),v=y+f*(Y-y),s=z+f*(Z-z)
   B(u,v+.528,s,.103,1.116,.103,paint,t)
   if(near)B(u,v+.091,s,.164,.172,.164,iron,t)
 }
 for(let h of near?screen?[.172,1.086]:[.227,.642,1.086]:[1.086])
    R(x,y+h,z,X,Y+h,Z,h>1?.066:.029,paint,h>1&&near?6:4)
}
const pierApron=[[-61.89,-11.964],[-48.74,20.034],[2.86,19.231],[24.873,14.96],[52.42,12.31],[52.42,-12.98],[36.147,-13.523]]
// Cast ends and naturally weathered hardwood slats. The benches face
// the harbor, with a clear path between them and the mooring posts.
function quaySeat(k,fine,high){
 const B=k.box,R=k.rod,dark=0x203535
 if(!high){
   B(0,.462,0,2.448,.112,.498,wood)
   B(0,.783,-.244,2.439,.38,.088,wood,0,-.176)
 }else{
   for(let j=-2;j<=2;j++)B(0,.477+.004*j*j,.098*j,2.413,.057,.087,j%2?0x936144:0x98684d)
   for(let j=0;j<4;j++)B(0,.623+j*.108,-.221-j*.021,2.413,.083,.063,j%2?0xa16e50:0x8b583b,0,-.191)
 }
 for(let s of S){
   B(s*.947,.193,0,.164,.517,.447,dark)
   B(s*.947,.021,0,.251,.102,.566,dark)
   R(s*.947,.239,-.167,s*.947,.996,-.338,.054,dark,5)
   if(fine){
     B(s*1.094,.672,.021,.076,.056,.524,dark)
     B(s*1.094,.571,.242,.074,.176,.071,dark)
     B(s*1.094,.576,-.221,.076,.273,.071,dark)
   }
 }
}
function quayLight(k,fine,light){
 const R=k.rod,iron=0x263735
 for(let [a,b,w,m] of [[-.079,.224,.237,iron],[.214,.889,.148,iron],[.889,4.216,.079,iron],[.874,.954,.174,iron],[4.008,4.192,.209,iron],[4.163,4.739,.225,light],[4.728,4.847,.312,iron],[4.78,4.94,.197,iron],[4.89,5.093,.059,brass]])R(0,a,0,0,b,0,w,m,fine?8:5)
 if(fine)for(let i of S)for(let j of S)R(i*.161,4.147,j*.161,i*.161,4.748,j*.161,.021,iron,4)
}
const pierSeats=[[-41,16],[-34,16],[-22,16],[-15,16],[1,15],[12,14],[21,13]]
const pierFloor=x=>1.947+.0035*max(0,x-34)
L.pierA={...waterfront(-89.045,2460.14,.72598,128,49,30),label:'Pier A · North River',
 walk(x,z){if(CityGeo.contains(pierApron,x,z))return pierFloor(x)},
 block(x,z){
   if(abs(x)<49.641&&abs(z)<6.862)return true
   if(x< -65||x>54||z< -15||z>22)return false
   for(let [u,v] of pierSeats)if(abs(x-u)<1.332&&abs(z-v)<.441)return true
   for(let u of [-32,-13,14])if((x-u-1.93)**2+(z-(u<0?16:14))**2<.091)return true
   for(let d of S)if((x-50.079)**2+(z-3.446*d)**2<.377)return true
   for(let j=0;j<pierApron.length;j++){
     if(j===4)continue
     const [u,v]=pierApron[j],[U,V]=pierApron[(j+1)%pierApron.length]
     let t=max(0,min(1,((x-u)*(U-u)+(z-v)*(V-v))/((U-u)**2+(V-v)**2)))
     if((u+t*(U-u)-x)**2+(v+t*(V-v)-z)**2<.22**2)return true
   }
   return false
 },
 build(k,b,lod){
   const B=k.box,P=k.plane,R=k.rod,G=k.group,near=!lod,far=lod===2,fine=near&&!k.eco,F=batteryPlane(k)
   const {glass=0x37464c,light=beige,sign=()=>{}}=far?{}:harborStudio(k)
   const white=0xe2ded1,shade=0xb2afa5,grey=0x6b7773,green=0x50877d,roof=0x789089,lead=0x414747
   G(b.x,0,b.z,b.ry,()=>{
     work(k,function northRiverDeck(){
       const at=([x,z])=>[x,pierFloor(x),z]
       const rim=[]
       for(let i=0;i<pierApron.length;i++){
         const p=pierApron[i],q=pierApron[(i+1)%pierApron.length]
         rim.push(p)
         if((p[0]-34)*(q[0]-34)<0)rim.push([34,p[1]+(34-p[0])*(q[1]-p[1])/(q[0]-p[0])])
       }
       for(let i=0;i<rim.length;i++){
         const p=at(rim[i]),q=at(rim[(i+1)%rim.length]),[x,y,z]=p,[X,Y,Z]=q
         const l=hypot(x-X,z-Z),point=[34,pierFloor(34),0]
         F(p,q,point,point,far?0x877464:harborStudio(k).timber,true)
         F(q,p,[x,-.96,z],[X,-.96,Z],0x545252)
         if(x===52.42&&X===52.42)continue
         if(!far){
           batteryRail(k,p,q,near)
           const count=ceil(l/2.93)
           for(let j=0;j<count;j++){
              const u=x+(X-x)*j/count,v=z+(Z-z)*j/count
              B(u, .41,v,.265,2.987,.302,chestnut,atan2(z-Z,X-x))
              if(near)B(u,1.537,v,.316,.226,.35,iron,atan2(z-Z,X-x))
           }
           R(x,y-.153,z,X,Y-.153,Z,.178,wood,6)
         }
       }
       B(0,7.697,0,98.914,11.536,13.326,white)
       B(34.833,15.559,0,29.249,4.274,13.332,white)
       for(let s of S){
          B(-13.45,14.187,s*3.347,69.453,.197,7.053,green,0,s*.243)
          B(34.896,18.702,s*3.422,29.657,.227,7.257,roof,0,s*.293)
          for(let [x,y,w] of [[0,6.78,99.12],[0,13.477,99.22],[34.81,17.827,29.817]])B(x,y,s*6.68,w,.352,.423,shade)
          if(!far)for(let j=0;j<39;j++){
            let x=-46.22+j*2.51,high=x>20
            B(x,high?18.829:14.304,s*3.347,.07,.077,high?7.257:7.053,lead,0,s*(high?.293:.243))
          }
       }
       for(let x of [-29.13,6.261]){
         B(x,15.31,.287,1.214,2.81,1.04,0x8b5143)
         B(x,16.702,.287,1.367,.21,1.197,0x6e5750)
       }
     })
     
     function longFace(s){
       G(0,0,0,s>0?0:PI,()=>{
         for(let j=0;j<24;j++){
           let x=(j-11.5)*4.109,high=x*s>20.1
           B(x,4.23,6.684,3.376,4.398,.103,glass)
           B(x,10.1,6.692,2.284,4.802,.113,glass)
           if(high)B(x,15.634,6.682,2.338,3.11,.103,glass)
           if(far)continue
           // Round-topped transoms, two tall upper lights and the
           // riveted cover strips on the white iron cladding.
           B(x,5.179,6.796,3.382,.224,.231,white)
           B(x,10.17,6.783,.17,5.261,.192,white)
           for(let d of S){
             B(x+d*1.026,4.076,6.779,.113,4.031,.191,white)
             B(x+d*1.681,4.198,6.769,.132,4.12,.219,shade)
             B(x+d*1.165,10.128,6.756,.133,4.987,.155,shade)
             B(x+d*1.458,5.939,6.794,.502,.923,.138,white,0,0,d*.492)
           }
           if(near){
             for(let h of [7.637,12.555])B(x,h,6.82,2.705,.173,.334,white)
             for(let h of [9.721,11.792])P(x,h,6.779,2.291,.091,white)
             for(let j=-4;j<=4;j++){
               const a=j*PI/8
               R(x,5.243,6.912,x+sin(a)*1.701,5.243+cos(a)*1.117,6.912,.025,shade,4)
               if(j<4)R(x+sin(a)*1.701,5.243+cos(a)*1.117,6.918,x+sin(a+PI/8)*1.701,5.243+cos(a+PI/8)*1.117,6.918,.067,white,4)
             }
             B(x,3.643,6.839,.091,3.123,.087,white)
             B(x+2.053,10.017,6.784,.201,6.604,.209,white)
             B(x+2.053,7.013,6.904,.317,.224,.224,shade)
             if(high){
               B(x,15.637,6.792,.172,3.312,.141,white)
               P(x,15.734,6.754,2.33,.117,white)
             }
           }
         }
       })
     }
     if(!far)work(k,function pierSeatsAndLights(){
        for(let [x,z] of pierSeats)G(x,pierFloor(x),z,0,()=>quaySeat(k,fine,near))
        for(let u of [-32,-13,14])G(u+1.93,pierFloor(u),u<0?16:14,0,()=>quayLight(k,fine,light))
     })
     work(k,()=>longFace(-1),()=>longFace(1),function northRiverFront(){
       for(let d of S)G(d*49.462,0,0,d*H,()=>{
          const tall=d>0
          for(let [h,w] of [[6.824,13.875],[13.405,13.921],...(tall?[[17.716,14.048]]:[])]){
            B(0,h,.152,w,.367,.483,shade)
            B(0,h+.246,.206,w+.085,.117,.486,white)
          }
          for(let x of [-4.855,0,4.855]){
            const main=x===0
            for(let [h,height] of [[4.112,3.863],[10.096,4.327],...(tall?[[15.472,2.711]]:[])]){
              const W=main?3.571:1.682
              B(x,h,.108,W,height,.229,glass)
              B(x,h-.5*height,.19,W+.313,.188,.481,white)
              if(!far){
                for(let s of S){
                  B(x+s*W*.52,h,.251,.144,height,.172,white)
                  if(main)B(x+s*.61,h,.236,.158,height,.202,white)
                }
                B(x,h+.181*height,.284,W,.138,.133,white)
              }
            }
            if(!main&&!far)for(let s of S)B(x+s*.619,6.198,.335,1.361,.142,.483,white,0,0,-s*.342)
          }
          for(let s of S){
            B(s*2.94,10.032,.255,.381,6.63,.521,white)
            B(s*6.315,10.032,.204,.448,6.685,.471,white)
            if(fine){
              B(s*2.251,4.734,.536,.372,.728,.415,iron)
              P(s*2.251,4.734,.751,.258,.568,light)
            }
            if(tall)B(s*1.86,18.852,.356,4.121,.251,.606,white,0,0,-s*.414)
          }
          if(tall&&!far){
             // Recess and panelled double doors under the land-side
             // balcony, with sidelights, brass pulls and a fanlight.
             B(0,4.155,.295,3.869,4.496,.232,0x2d2c29)
             B(0,6.569,.587,4.938,.336,1.691,white)
             for(let j=-8;j<=8;j++)B(j*.274,6.922,1.323,.059,.522,.073,shade)
             B(0,7.191,1.326,4.673,.082,.104,white)
             for(let side of S){
               const x=side*.622
               B(x,3.47,.421,1.219,2.995,.142,wood)
               P(x,3.657,.506,1.074,2.335,glass)
               B(side*.171,3.233,.601,.053,.737,.116,brass)
               B(side*1.61,3.532,.412,.113,3.123,.22,white)
               P(side*1.427,3.629,.509,.322,2.616,glass)
               R(side*1.886,2.039,.557,side*1.886,5.742,.557,.113,shade,6)
               R(side*3.446,2.029,.664,side*3.446,2.736,.664,.526,0x65645a,10)
               R(side*3.446,2.743,.664,side*3.446,3.573,.664,.446,0x43533a,8)
               R(side*3.446,3.498,.664,side*3.446,4.034,.664,.311,0x374b34,8)
             }
             for(let j=-6;j<6;j++){
               const x=j*.287,y=5.854-.108*x*x
               B(x+.144,y,.513,.311,.19,.343,white,0,0,-.216*x)
             }
             sign(2,0,5.399,.449,1.923,.297)
          }
          if(tall){
             B(0,18.328,.231,7.26,1.046,.352,white)
             sign(0,0,18.348,.42,6.821,.72)
          }
        })
     },function greatWarClock(){
       // The clock at the water end is above the cornice on every side.
       G(-45.605,0,4.247,0,()=>{
         B(0,17.37,0,4.62,8.891,4.62,white)
         B(0,17.332,0,5.07,.336,5.07,shade)
         B(0,21.721,0,5.176,.415,5.176,white)
         for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
           R(0,19.492,2.281,0,19.492,2.462,1.76,lead,24)
           if(!far){
             sign(16,0,19.492,2.481,3.411,3.411)
             B(0,15.817,2.397,1.937,1.849,.226,glass)
             B(0,15.849,2.531,.139,1.952,.152,white)
           }
           for(let d of S)B(d*2.094,17.705,2.347,.337,7.487,.31,shade)
         })
         const peak=new k.T.ConeGeometry(3.796,5.887,4)
         peak.rotateY(PI/4)
         k.add(peak,0x7ab09f,new k.T.Matrix4().makeTranslation(0,24.87,0));peak.dispose()
         R(0,27.094,0,0,29.114,0,.109,brass,6)
         for(let s of S)for(let d of S)R(s*2.654,21.945,d*2.654,0,27.873,0,.064,green,6)
       })
     })
   })
 }
}
// BIN 1089252. White passenger shelter joining the Battery gate to the
// harbour. The footprints of the long hall and the two returns come
// from the survey. Interior counters, rows and fabrics are interpretive.
// https://www.statueofliberty.org/wp-content/uploads/2022/03/Battery-Park-map-Press-check-in-2022.pdf
const tent=[[-21.19,-14.10],[9.19,-14.10],[9.19,-3.76],[19.67,-3.76],[19.67,1.06],[29.98,1.06],[29.98,6.90],[-21.19,6.90]]
const shelter=z=>1.752-.027*z
L.batteryLanding={...waterfront(24,2550,-.5271,64,37,10),label:'Liberty and Ellis Island ferries',
 walk(x,z){
    if(x> -21.21&&x<30.02&&z> -14.12&&z<6.92&&CityGeo.contains(tent,x,z))return shelter(z)
    if(z> -15.25&&z< -14.08&&abs(x+6)<2.67)return shelter(z)
    if(x>29.9&&x<36.61&&z>1.3&&z<6.7)return shelter(z)-.018*(x-29.95)
 },
 block(x,z){
    if(z< -14.36||x< -21.45||x>30.2||z>7.12)return false
    if(z< -13.88&&abs(x+6)>2.263&&x<9.369)return true
    if(abs(x+21.19)<.214||abs(z-6.9)<.214)return true
    if(abs(x-9.19)<.208&&z< -3.67||abs(z+3.76)<.222&&x>=9&&x<19.87)return true
    if(abs(x-19.67)<.199&&z> -3.976&&z<1.1||abs(z-1.06)<.232&&x>19.5||x>29.75&&z>.865&&abs(z-3.981)>1.82)return true
    if(x< -13.19&&z> -4.53&&z<1.48)return true
    for(let u of [-13.5,-10,-8,-4,-2,1.5,5])if(abs(x-u)<.185&&z> -10.57&&z< -1.551)return true
    if(z< -1.89&&z> -3.181&&x>10&&x<18)return true
    return false
 },
 build(k,b,lod){
   const {box:B,group:G,rod:R,plane:P}=k,near=!lod,far=lod===2,F=batteryPlane(k)
   const {sign=()=>{},light=beige,glass=teal}=far?{}:harborStudio(k)
   const canvas=0xdcded9,navy=0x153f51,trim=0xa9aaa4
   const floor=(x,z)=>[x,shelter(z),z]
   G(b.x,0,b.z,b.ry,()=>{
     work(k,function shedFloor(){
       for(let [x,X,z,Z] of [[-21.19,9.19,-14.10,6.90],[9.19,19.67,-3.76,6.90],[19.67,29.98,1.06,6.90],[-8.67,-3.33,-15.25,-14.10]]){
          F(floor(x,z),floor(x,Z),floor(X,Z),floor(X,z),0x888781)
          if(near)for(let u=x+.476;u<X;u+=1.21)
             B(u,shelter((Z+z)/2)+.005,(Z+z)/2,.016,.006,Z-z-.014,0x67635d,0,.027)
       }
       F(floor(29.98,1.3),floor(29.98,6.7),[36.61,shelter(6.7)-.12,6.7],[36.61,shelter(1.3)-.12,1.3],0x888781)
       if(!far){
          for(let u of [-13.5,-10,-8,-4,-2,1.5,5]){
            for(let i=0;i<=4;i++){
              let z=-10.311+i*2.13,y=shelter(z)
              R(u,y,z,u,y+1.003,z,.043,steel,6)
              R(u,y-.003,z,u,y+.054,z,.173,iron,8)
              if(i)B(u,y+.961,z-1.066,.06,.072,2.11,navy,0,.027)
            }
          }
          B(-17,2.717,-1.554,6.631,1.887,5.393,navy)
          B(-17,4.264,-1.554,6.532,1.259,5.344,glass)
          B(-17,5.037,-1.554,6.773,.272,5.57,white)
          B(14,2.394,-2.59,7.754,1.251,1.05,navy)
          B(14,3.055,-2.59,7.898,.131,1.139,trim)
          for(let i=-1;i<=1;i++){
             B(14+i*2.29,3.431,-2.549,.659,.442,.12,ink)
             B(14+i*2.29,3.312,-2.549,.1,.441,.194,steel)
          }
       }
     })

     function roof(x,X,z,Z,top,high,n){
        const centre=(Z+z)/2,t=(X-x)/n
        for(let s of S){
          const side=s>0?Z:z
          // Both sides meet at a ridge, divided into canvas bays.
          for(let j=0;j<n;j++){
            const u=x+t*j,a=s>0?u:u+t,b=s>0?u+t:u
            F([a,top,side],[b,top,side],[b,high,centre],[a,high,centre],j%3?canvas:0xe4e3de)
            if(!far)F([b,top-.043,side],[a,top-.043,side],[a,high-.043,centre],[b,high-.043,centre],0xc7c6b8)
            if(!far){
               R(u,top,side,u,high,centre,.076,white,5)
               R(u,top-.089,side,u,high-.143,centre,.097,steel,5)
            }
            if(near){
               R((a+b)/2,top+.526,(side+centre)/2,(a+b)/2,high-.191,centre,.041,tin,5)
               B(u+t*.5,high-.571,centre+s*.663,1.687,.147,.125,light)
               R(u+t*.5,high-.516,centre+s*.663,u+t*.5,high-.15,centre+s*.663,.018,steel,4)
            }
          }
          B((x+X)/2,top,side,X-x,.224,.213,white)
          const end=s>0?X:x
          F([end,top,side],[end,top,s>0?z:Z],[end,high,centre],[end,high,centre],canvas)
        }
        B((x+X)/2,high,centre,X-x,.126,.153,white)
     }
     work(k,function canopy(){
        roof(-21.24,9.254,-14.143,6.934,5.694,8.465,7)
        roof(9.19,19.741,-3.789,6.93,5.183,6.709,3)
        roof(19.67,30.016,1.048,6.931,4.573,5.501,3)
     })
     function wall(x,X,z,Z,h,n,gap=-1){
        const l=hypot(X-x,Z-z),w=l/n
        G((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>{
           for(let j=0;j<n;j++){
             const u=w*(j+.5-n*.5),pane=near&&(j%2===1||z===Z&&n>=7)
             if(j!==gap){
               B(u,(h+.686)/2,0,w,h-.686,.138,j%3===1?canvas:0xdededa)
               if(pane){
                  for(let d of S){
                    P(u,3.468,d*.084,w*.754,1.478,glass,d<0?PI:0)
                    B(u,3.472,d*.106,.066,1.516,.034,white)
                    B(u,3.435,d*.114,w*.795,.057,.041,white)
                  }
               }
               B(u,1.586,0,w-.025,.552,.181,trim)
             }
             B(u-w*.5,(h+1)/2,0,.171,h-1,.191,steel)
             if(near)B(u-w*.5,h-.442,.033,.239,.717,.198,white)
           }
        })
     }
     work(k,function passengerSides(){
       wall(9.19,-21.19,-14.1,-14.1,5.687,7,3)
       wall(-21.19,-21.19,-14.1,6.9,5.687,5)
       wall(9.19,9.19,-3.76,-14.1,5.687,3)
       wall(-21.19,9.19,6.9,6.9,5.687,7)
       wall(9.19,19.67,6.9,6.9,5.181,3);wall(19.67,9.19,-3.76,-3.76,5.181,3)
       wall(19.67,19.67,1.06,-3.76,5.181,2)
       wall(19.67,29.98,6.9,6.9,4.57,3);wall(29.98,19.67,1.06,1.06,4.57,3)
       for(let s of S)B(29.98,2.964,3.977+s*2.496,.201,3.234,.897,canvas)
       if(far)return
       B(-6,5.377,-14.263,9.687,1.378,.166,navy)
       sign(4,-6,5.642,-14.363,6.388,.621,PI)
       sign(5,-6,5.084,-14.363,7.633,.421,PI)
       B(-6,4.673,-14.764,6.121,.187,1.688,0x247486)
       for(let s of S){
         B(-6+s*2.226,3.239,-14.259,.244,3.019,.351,navy)
         B(-6+s*4.21,3.618,-14.198,2.831,1.611,.097,navy)
         sign(6,-6+s*4.21,4.058,-14.263,2.601,.286,PI)
         for(let i=0;i<6;i++)P(-6+s*4.21,3.753-i*.133,-14.263,i%3===0?1.529:2.195,.043,white,PI)
       }
       B(-6,4.923,4.664,5.714,.798,.191,navy)
       sign(7,-6,4.929,4.555,5.243,.572,PI)
       for(let s of S)R(-6+s*2.317,5.246,4.664,-6+s*2.317,6.334,4.664,.029,steel,5)
       B(29.99,4.376,3.983,.264,.621,4.288,navy)
       sign(8,29.84,4.379,3.983,2.209,.429,-H)
     })
   })
 }
}
// Surveyed The Battery waterline, simplified across the service
// landings. Widths define the rebuilt esplanade, tapering to the strip
// beside the ferry shelter. A shared triangulation controls feet and deck.
const quay=[[-51.07,2465.61,7.74],[-45.48,2483.18,8.21],[-42.28,2493.1,8.49],
 [-37.57,2503.05,8.18],[-33.94,2509.14,8.21],[-30.12,2514.44,8.24],
 [-23.73,2524.24,8.62],[-19.58,2529.03,8.2],[-15.38,2533.64,7.51],[-8.89,2538.9,6.622],
 [-3.74,2543.76,4.041],[.98,2547.85,2.721],[7.74,2552.93,2.421],[15.93,2558.41,2.341],
 [24.38,2563.2,2.29],[30.84,2566.77,2.021],[42.54,2572.51,1.687],[46.19,2574.31,1.722],
 [52.52,2576.72,7.765],[67.86,2583.67,9.45],[86.72,2592.28,10.5],[102.31,2599.8,10.11],
 [112.84,2604.05,11.45],[151.28,2619.29,12.61],[169.6,2625.88,12.26],[188.78,2632.73,10.515],
 [202.69,2637.9,11.211],[230.04,2644.81,10.851]]
function promenade(k,b){
 const left=[],grid=new Map(),units=[],guards=[],stops=[],seats=[]
 const key=(x,z)=>floor(x/8)+floor(z/8)*256
 const bed=(x,z)=>(k.height?.(x,z)??1.3)+.061
 for(let i=0;i<quay.length;i++){
    const [x,z,w]=quay[i],[u,v]=quay[max(0,i-1)],[X,Z]=quay[min(quay.length-1,i+1)]
    const ax=(Z-v)/hypot(X-u,Z-v),az=-(X-u)/hypot(X-u,Z-v)
    left.push([x+ax*w,z+az*w])
 }
 function cell(a,b,c){
    const [x,y,z]=a,u=b[0]-x,v=b[2]-z,h=c[0]-x,t=c[2]-z,det=u*t-v*h
    if(abs(det)<.0001)return
    const test={x,y,z,u:u/det,v:v/det,h:h/det,t:t/det,L:b[1]-y,R:c[1]-y}
    for(let i=floor(min(x,x+u,x+h)/8);i<=floor(max(x,x+u,x+h)/8);i++)
    for(let j=floor(min(z,z+v,z+t)/8);j<=floor(max(z,z+v,z+t)/8);j++){
       const id=i+256*j
       if(!grid.has(id))grid.set(id,[])
       grid.get(id).push(test)
    }
 }
 for(let i=0;i<quay.length-1;i++){
   const [x,z]=quay[i],[X,Z]=quay[i+1],[u,v]=left[i],[U,V]=left[i+1]
   const length=hypot(X-x,Z-z),n=ceil(length/2.347),steps=ceil(max(quay[i][2],quay[i+1][2])/2.213)
   function point(t,q=0){
     const a=x+t*(X-x),d=z+t*(Z-z),A=a+q*(u+t*(U-u)-a),D=d+q*(v+t*(V-v)-d)
     return [A,bed(A,D),D]
   }
   guards.push([x,z,(X-x)/length,(Z-z)/length,length])
   for(let j=0;j<n;j++){
     const p=[],q=[]
     for(let a=0;a<=steps;a++){
        p.push(point(j/n,a/steps));q.push(point((j+1)/n,a/steps))
        if(a) {
          cell(p[a-1],q[a-1],q[a]);cell(p[a-1],q[a],p[a])
        }
     }
     const s=i>=19&&j%5===2||i<=5&&j===1
     if(i>=19&&j%5===1||[0,2,5,7].includes(i)&&j===1){
        let [u,y,v]=point((j+.5)/n,.843),a=atan2(z-Z,X-x)
        seats.push([u,y,v,a,cos(a),sin(a)])
     }
     if((i>=19||i<=8)&&j===0&&i%2===0){
        let [u,y,v]=point((j+.57)/n,.831)
        stops.push([u,v,.318,y])
     }
     if(s){
        const [X,,Z]=point((j+.5)/n,.169)
        stops.push([X,Z,.274])
     }
     units.push({i,j,p,q,s})
   }
 }
 b.deck={units,grid,guards,stops,seats}
 return {
   height(x,z){
     const row=grid.get(key(x,z))
     if(row)for(let r of row){
       const a=x-r.x,d=z-r.z,U=a*r.t-d*r.h,V=d*r.u-a*r.v
       if(U>=-1e-6&&V>=-1e-6&&U+V<=1.000001)return r.y+U*r.L+V*r.R
     }
   },
   blocked(x,z){
     if(x< -52||x>237||z<2463||z>2647)return false
     for(let [u,,v,,c,s] of seats)if(abs(c*(x-u)-s*(z-v))<1.317&&abs(s*(x-u)+c*(z-v))<.441)return true
     for(let [u,v,r] of stops)if((x-u)**2+(z-v)**2<r*r)return true
     for(let [u,v,c,s,l] of guards){
       const a=x-u,d=z-v,m=a*c+d*s
       if(m>=-.094&&m<=l+.094&&abs(a*s-d*c)<.186)return true
     }
     return false
   }
 }
}
// Stable groups at the rail and on the backed benches. Keep the middle
// promenade, shelter and cross paths open for pedestrians and cyclists.
// The narrow tongue of perennial planting behind the park benches.
// Salt-tolerant blades, seed sprays, old stems, violet and pink cones.
function batteryEdge(k){
 if(k.shared.batteryEdge)return k.shared.batteryEdge
 const {T}=k,r=k.rng(18478)
 const leaf=k.paintSteps(1024,512,function* bank(c){
   for(let n=0;n<8;n++){
      if(n)yield
      c.save();c.translate(n%4*256,n>3?256:0)
      const colors=n<3?['#414b22','#969345','#6a8534','#617435','#aab054']:['#315132','#678a46','#375e31','#568145','#7d9a50']
      const dot=(x,y,u,v,a,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,u,v,a,0,2*PI);c.fill()}
      for(let j=0;j<72;j++){
         const x=128+(r()-.5)*93,u=18+r()*219,v=62+r()*157,h=3+r()*(n<3?5:10)
         const col=colors[floor(r()*colors.length)]
         c.fillStyle=col;c.beginPath();c.moveTo(x,256);c.quadraticCurveTo((x+u)*.5,v-64,u,v)
         c.quadraticCurveTo((x+u)*.5+h,v-45,x+h,256);c.fill()
         if(n>=3){
           for(let i=0;i<3;i++)dot(.715*u+.285*x,v+17*i+15,12+r()*9,4+r()*4,r()-.5+(i%2?.374:-.371),col)
         }
      }
      for(let j=0;j<18;j++){
         const x=96+r()*67,u=17+r()*223,v=17+104*r(),f=n===1||n>3
         c.beginPath();c.moveTo(x,253);c.lineTo(u,v)
         c.lineWidth=1.53+r();c.strokeStyle=n>2?'#577943':'#9a9b53';c.stroke()
         if(n===4||n===6){
            for(let d=0;d<5;d++)dot(u+(d-2)*3,v+4,2.81,6.48,(2-d)*.355,n===4?'#dd7a91':'#dfc584')
            dot(u,v,5.322,4,.13,'#693f24')
         }else if(n===5||n===7){
            for(let d=0;d<8;d++)dot(u+3*(r()-.5),v+3*d,r()*2+1.966,4,r()-.5,n===5?'#9e79b2':'#ddd4bf')
         }else for(let d=0;d<8;d++)dot(u+5*(r()-.5),v+2*d,r()*1.5+.87,3.44,r()-.5,f?'#bd8657':'#bfad68')
      }
      const shade=c.createLinearGradient(0,0,0,255)
      shade.addColorStop(0,'#181f0900');shade.addColorStop(.644,'#18280d08');shade.addColorStop(1,'#142009bd')
      c.globalCompositeOperation='source-atop';c.fillStyle=shade;c.fillRect(0,0,256,256)
      c.restore()
   }
 })
 const m=new T.MeshStandardMaterial({map:leaf,side:T.DoubleSide,roughness:.94,alphaTest:.357,emissive:0x111407})
 m.customProgramCacheKey=()=>'Battery · seeded edge'
 m.onBeforeCompile=s=>{
    s.uniforms.batTime=k.time||{value:0}
    s.uniforms.batBreeze=k.wind||{value:1}
    s.uniforms.batA=k.autumn||{value:0}
    s.uniforms.batS=k.spring||{value:0}
    s.vertexShader='uniform float batTime,batBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float weight=smoothstep(.08,.936,fract(uv.y*2.));
       float sway=sin(batTime*.832+dot(position.xz,vec2(.176,.288)))+.462*cos(1.741*batTime+position.z*.358);
       transformed.xz+=sway*clamp(batBreeze,0.,2.)*weight*vec2(.026,.012);
    `)
    s.fragmentShader='uniform float batA,batS;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
       #include <alphatest_fragment>
       float tone=dot(diffuseColor.rgb,vec3(.24,.67,.09));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.416,.834,.379)*tone,.813*batA);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.919,1.114,1.049),batS);
    `)
 }
 return k.shared.batteryEdge=m
}
function seedBed(k,F,p,q,t,mat){
 if((t>34&&t<79)||[5,6,15,23,24,86,87,95,110,111,120,121,135,136,151,153,161].includes(t))return
 const r=k.rng(t*317+15372),a=p.at(-1),b=q.at(-1),L=hypot(a[0]-b[0],a[2]-b[2]),ang=atan2(a[2]-b[2],b[0]-a[0])
 if(L<.248||L>3.884)return
 const c=cos(ang),s=sin(ang),pt=(edge,f)=>[edge[0]+f*s,edge[1]+.017,edge[2]+f*c]
 F(pt(a,.467),pt(b,.467),pt(b,-.183),pt(a,-.183),0x514737)
 k.rod(...pt(a,.477),...pt(b,.477),.037,0x837e69,4)
 const n=ceil(L*(k.eco?2.11:3.817))
 for(let i=0;i<n;i++){
    const q=(i+.1+.823*r())/n,d=.143+r()*.47-.241
    const x=a[0]+q*(b[0]-a[0])+s*d,z=a[2]+q*(b[2]-a[2])+c*d,y=a[1]+q*(b[1]-a[1])-.028
    const size=.436+.341*r()+.098*sin(.21*t),h=size*(.632+.582*r())
    const kind=r()>.36?t%8:floor(r()*8)
    const u=kind%4*.25+.004,v=kind>=4?.006:.506
    for(let j=0;j<(k.eco?2:3);j++){
       const a=ang+.59*r()+j*1.086,X=.5*size*cos(a),Z=.5*size*sin(a)
       F([x-X,y,z+Z],[x+X,y,z-Z],[x+X+.031,y+h,z-Z-.015],[x-X+.031,y+h,z+Z-.015],mat,[u,v,u+.242,v,u+.242,v+.488,u,v+.488])
    }
 }
}
function harborVisitors(k,b){
 const data=k.parent?.userData
 if(!data||k.parent===k.scene)return
 const {units,seats}=b.deck
 const seated=data.diners??=[]
 for(let i=0;i<seats.length;i++){
   if([0,2,5,9,12,15,17,20].includes(i))continue
   const [x,y,z,a,c,s]=seats[i],pair=[1,7,11,14,19].includes(i)
   for(let d of pair?S:[1]){
      const u=pair?.417*d:.369*cos(i*5.31),v=.035
      seated.push([x+u*c+v*s,z-u*s+v*c,a+(pair?-.15*d:.044),y,.503,false,pair?-.139*d:sin(i)*.237,pair])
   }
 }
 function watchHarbor({watch,talk}){
    const activities=[[2,'photo'],[9,'pair'],[15,'phone'],[22,'pair'],[31,'view'],
      [80,'photo'],[91,'view'],[97,'phone'],[102,'pair'],[107,'photo'],[116,'talk'],[121,'view'],
      [130,'pair'],[140,'phone'],[149,'pair'],[157,'photo']]
    for(let [t,kind]of activities){
       const {p,q}=units[t],x=p[0][0],z=p[0][2],X=q[0][0],Z=q[0][2]
       const l=hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l
       const d=kind==='photo'?1.386:kind==='talk'?1.156:.718
       const a=(x+X)*.5-b.x+v*d,h=(z+Z)*.5-b.z-u*d
       if(kind==='talk')talk(a,h,atan2(-v,u),2)
       else watch(a,h,a-11*v+sin(t)*3.7,h+11*u,kind,kind==='photo'?-.087:.039)
    }
    for(let t of [4,17,87,110,126,146]){
       const {p,q}=units[t],P=p.at(-1),Q=q.at(-1),x=P[0],z=P[2],X=Q[0],Z=Q[2],l=hypot(X-x,Z-z)
       const u=(X-x)/l,v=(Z-z)/l
       talk((x+X)*.5-b.x-v*1.249,(z+Z)*.5-b.z+u*1.249,atan2(-v,u)+.298,2)
    }
 }
 ;(data.parties??=[]).push(['park',watchHarbor])
}
// Quayside furniture from the promenade palette. Place it on the
// landward strip between the existing bench and lamp stations.
function shoreFittings(k,units,fine){
 const {box:B,rod:R,group:G}=k,cast=0x25302e,lip=0x53595a,bright=0xafb2b2
 for(let t of [6,19,32,83,96,101,103,114,129,138,152,159]){
   const {p,q}=units[t],a=p.at(-1),d=q.at(-1)
   const offset=j=>.068*(p[0][j]+q[0][j])+.432*(a[j]+d[j])
   const x=offset(0),z=offset(2),y=offset(1),angle=atan2(p[0][2]-q[0][2],q[0][0]-p[0][0])
   G(x,y,z,angle,()=>{
     if([19,101,138].includes(t)){
       // Two-height stainless drinking basins on a fluted iron standard.
       for(let [a,b,r,m]of [[-.093,.076,.292,cast],[.052,.117,.233,iron],[.113,.729,.14,cast],[.703,.875,.153,cast],[.872,.923,.18,lip]])R(0,a,0,0,b,0,r,m,10)
       for(let side of S){
          const x=side*(side>0?.388:.319),h=side>0?.921:.737
          B(.48*x,h-.134,0,abs(x)+.056,.129,.151,cast)
          R(0,.339,0,x,h-.096,0,.078,cast,5)
          R(x,h-.157,0,x,h-.049,0,.182,cast,9)
          R(x,h-.092,0,x,h+.008,0,.203,bright,12)
          R(x,h,0,x,h+.023,0,.139,lip,12)
          R(x,h+.018,0,x,h+.028,0,.049,ink,8)
          R(x,h,-.146,x,h+.092,-.143,.031,bright,7)
          B(x,h+.099,-.122,.054,.049,.084,bright,-.036)
          R(x,h-.094,.174,x,h-.094,.21,.044,bright,7)
       }
     }else{
       R(0,-.029,0,0,.843,0,.292,0x161e20,12)
       R(0,.031,0,0,.137,0,.332,cast,12)
       R(0,.831,0,0,.937,0,.363,cast,14)
       R(0,.922,0,0,.961,0,.373,lip,14)
       R(0,.958,0,0,.979,0,.325,0x0c1112,14)
       if(fine)for(let j=0;j<17;j++){
         const a=j*2*PI/17
         B(.314*cos(a),.482,.314*sin(a),.058,.741,.049,j%4?cast:iron,H-a,.054)
       }
     }
   })
 }
 // Stowed throw rings on brackets at the inboard face of the railing.
 for(let t of [13,35,80,104,122,137,155]){
   const {p,q}=units[t],x=(p[0][0]+q[0][0])*.5,y=(p[0][1]+q[0][1])*.5,z=(p[0][2]+q[0][2])*.5
   G(x,y,z,atan2(p[0][2]-q[0][2],q[0][0]-p[0][0])+PI,()=>{
     B(0,.856,.094,.165,1.262,.102,0x464d4c)
     B(0,1.151,.132,.679,.057,.121,cast)
     for(let s of S){
       B(.173*s,.859,.163,.042,.342,.085,steel)
       B(.173*s,.739,.225,.053,.059,.213,lip)
     }
     const r=.309
     for(let i=0;i<20;i++){
       const a=i*PI/10,b=(i+1)*PI/10
       R(r*cos(a),.995+r*sin(a),.227,r*cos(b),.995+r*sin(b),.227,.071,i%5===2?white:0xc74d29,6)
       if(fine)R(.395*cos(a),.995+.395*sin(a),.231,.395*cos(b),.995+.395*sin(b),.231,.011,0xc3b096,4)
     }
   })
 }
}
function worldsFairSeat(k,fine,n){
 const {box:B,rod:R}=k,cast=0x222e2d,bolt=0x857b65
 const palette=[0x775239,0x714831,0x60412f,0x754f3e,0x7e5339,0x654433]
 for(let j=-2;j<=2;j++)B(0,.477+.004*j*j,.098*j,2.413,.054,.086,palette[(2+j+n)%6])
 for(let j=0;j<5;j++){
   const y=.598+.089*j,z=-.225-.009*j-.004*j*j
   B(0,y,z,2.413,.079,.057,palette[(5+j+n)%6],0,-.094-.076*j)
 }
 for(let u of S){
   const x=u*.943
   const tube=(h,z,H,Z,r=.034)=>R(x,h,z,x,H,Z,r,cast,5)
   for(let s of S){
     B(x,.037,s*.231,.135,.089,.182,0x2c3330)
     tube(.077,s*.243,.467,s*.112,.047)
     if(fine)B(x,.091,s*.263,.043,.043,.05,bolt)
   }
   tube(.453,-.246,.446,.218,.048)
   tube(.425,-.175,.936,-.364,.041)
   tube(.381,-.097,.115,.189)
   const arc=[[-.29,.667],[-.136,.731],[.148,.746],[.232,.712],[.259,.621],[.214,.536],[.111,.491]]
   for(let j=1;j<arc.length;j++)tube(arc[j-1][1],arc[j-1][0],arc[j][1],arc[j][0],.032)
   if(fine){
      for(let j=0;j<5;j++)B(x,.603+.089*j,-.195-.009*j-.004*j*j,.025,.026,.012,bolt)
   }
 }
}
function riversidePost(k,light){
 const {rod:R,box:B}=k,cast=0x203030,band=0x39423f
 for(let [y,t,r,c]of [[-.118,.118,.269,cast],[.103,.243,.237,band],[.221,.897,.173,cast],[.859,1.051,.194,band],[1.039,1.146,.137,cast],[1.117,4.374,.093,cast],[3.974,4.158,.117,band],[4.213,4.327,.171,cast],[4.293,4.51,.212,band],[4.463,4.911,.252,light],[4.87,5.274,.224,light],[5.232,5.333,.29,cast],[5.291,5.466,.211,cast],[5.443,5.567,.092,band],[5.536,5.733,.046,cast]]){
   R(0,y,0,0,t,0,r,c,10)
 }
 for(let j=0;j<8;j++){
    const x=sin(j*PI/4),z=cos(j*PI/4)
    R(x*.16,.233,z*.16,x*.16,.873,z*.16,.031,band,4)
    R(x*.201,4.486,z*.201,x*.269,4.885,z*.269,.02,cast,4)
    R(x*.269,4.885,z*.269,x*.235,5.292,z*.235,.021,cast,4)
 }
 R(0,4.843,0,0,4.936,0,.276,cast,10)
 B(0,.583,.139,.238,.279,.129,cast)
 B(0,.574,.213,.158,.187,.039,band)
}
L.batteryEsplanade={...waterfront(89,2555,0,303,191,9),label:'The Battery · Esplanade',nearRange:97,midRange:358,
 init(k,b){const o=promenade(k,b);this.walk=(x,z)=>o.height(x+b.x,z+b.z);this.block=(x,z)=>o.blocked(x+b.x,z+b.z)},
 build(k,b,lod){
   const {box:B,rod:R,group:G,plane:P}=k,near=!lod,far=lod===2,fine=near&&!k.eco
   const F=batteryPlane(k),{units}=b.deck,stone=near&&batteryMasonry(k)
   const station=[0]
   for(let i=1;i<quay.length;i++)station.push(station[i-1]+hypot(quay[i][0]-quay[i-1][0],quay[i][1]-quay[i-1][1]))
   const rng=k.rng(41242),{sign=()=>{}}=far?{}:harborStudio(k)
   const basalt=0x695f53,cast=0x263436,screens=near&&seaScreens(k),tufts=near&&batteryEdge(k)
   if(near)harborVisitors(k,b)
   const parts=[]
   for(let h=0;h<units.length;h+=19)parts.push(function quayFront(){
     for(let t=h;t<min(units.length,h+19);t++){
       const {p,q,i,j,s}=units[t],[x,y,z]=p[0],[X,Y,Z]=q[0],l=hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l
       const angle=atan2(-v,u),centre=(x+X)/2,zc=(z+Z)/2
       for(let a=1;a<p.length;a++){
          const col=a===1?0xab9d89:[0xb4ada0,0xaba69a,0xb1a99e,0xb2a99a][floor(rng()*4)]
          if(stone){
            const x0=station[i]+j*l,x1=x0+l
            const wid=(r,n)=>hypot(r[n][0]-r[0][0],r[n][2]-r[0][2])
            F(p[a-1],q[a-1],q[a],p[a],stone,[x0,wid(p,a-1),x1,wid(q,a-1),x1,wid(q,a),x0,wid(p,a)])
          }else F(p[a-1],q[a-1],q[a],p[a],far?col:harborStudio(k).stone,true)
       }
       F(p[0], [x,-1.158,z],[X,-1.158,Z],q[0],basalt)
       const a=p.at(-1),d=q.at(-1)
       F(d,[d[0],d[1]-.506,d[2]],[a[0],a[1]-.506,a[2]],a,greyLip)
       if(!far){
         batteryRail(k,p[0],q[0],near,cast,near)
         if(near){seaPanel(k,F,screens,t,p[0],q[0]);seedBed(k,F,p,q,t,tufts)}
         R(x,y-.118,z,X,Y-.118,Z,.189,0x827d72,5)
         if(near){
           R(x,y+.009,z,X,Y+.009,Z,.031,0xd5c4aa,5)
           R(...p.at(-1),...q.at(-1),.041,greyLip,4)
         }
       }
       if(t%2===0||i>17){
         G(centre-v*.217,(y+Y)*.5,zc+u*.217,angle,()=>{
          B(0,-1.221,0,.346,2.756,.399,chestnut)
          if(!far){
             B(0,-.124,0,.384,.177,.437,iron)
             B(0,-1.26,0,.378,.19,.425,iron)
             B(0,-1.964,0,.361,1.271,.413,0x303532)
             for(let d of S)B(d*.102,-.137,.222,.057,.058,.044,tin)
          }
         })
       }
       if(s&&!far){
         const a=.169*(p.length-1),d=floor(a),n=a-d
         const m=[0,1,2].map(i=>((p[d][i]+q[d][i])*(1-n)+(p[d+1][i]+q[d+1][i])*n)*.5)
         G(...m,angle,()=>{
            R(0,-.113,0,0,.147,0,.24,cast,9)
            R(0,.122,0,0,.453,0,.163,cast,9)
            R(0,.436,0,0,.548,0,.212,cast,10)
            if(fine)for(let s of S)for(let t of S)B(s*.119,.157,t*.135,.048,.064,.048,tin)
         })
       }
       if(near&&j===2&&[1,6,20,23,25].includes(i)){
         G(centre,(y+Y)*.5,zc,angle+PI,()=>{
            R(0,0,0,0,2.65,0,.054,steel,7)
            B(0,2.361,0,2.869,.522,.121,teal)
            sign(9,0,2.361,.074,2.518,.399)
            B(0,1.889,0,2.869,.369,.124,ink)
            sign(i<=6?12:11,0,1.889,.074,2.217,.281)
         })
       }
     }
   })
   if(!far)parts.push(function promenadeSeating(){
      for(let [n,[u,y,v,a]] of b.deck.seats.entries())G(u,y,v,a,()=>near?worldsFairSeat(k,fine,n):quaySeat(k,false,false))
      })
   if(!far)parts.push(function promenadeLights(){
      const {light}=harborStudio(k)
      for(let [u,v,,y] of b.deck.stops)if(y!==undefined)G(u,y,v,0,()=>near?riversidePost(k,light):quayLight(k,false,light))
   })
   if(near)parts.push(function promenadeFixtures(){shoreFittings(k,units,fine)})
   const greyLip=0x837d73
   work(k,...parts)
 }
}
const ramp=(x,z)=>z< -23.81?deck(x,z)+.023*(z+23.81):z>31.94?deck(x,z)-.019*(z-31.94):deck(x,z)
const fort=L.castleClinton={
 bins:['1077335'],ignoreBins:['1077335'],label:'Castle Clinton',lon,lat,w:64,depth:61,h:9.3,
 north:(CityGeo.theta-A)/CityGeo.radians,nearRange:119,midRange:377,phased:true,phaseMid:true,
 maskTree(x,z){return (x-X)**2+(z-Z)**2<32.2**2},
 walk(x,z){
   const r=hypot(x,z)
   if(z>=-34&&z< -23.81&&abs(x)<9.922||z>31.94&&z<=44.2&&abs(x)<3.284)return ramp(x,z)
   if(abs(x)<2.2&&(z>=-23.81&&z< -20||z>=28&&z<=31.94))return deck(x,z)
   if(z>=-21.55&&r<29.32){
     const dr=hypot(abs(x)-7.742,z+4.712)
     if(dr<2.037)return deck(x<0?-7.742:7.742,-4.712)+(dr<1.853?.151:.126)
     return deck(x,z)
   }
 },
 block(x,z){
   const r=hypot(x,z),a=abs(x)
   if(z< -23&&z> -27.15&&a>2.73&&a<7.69&&abs(z+26.24)<.424)return true
   if(a>5.94&&a<13.36&&z>-.349&&z<.11)return true
   if(r>33)return false
   if(z< -21.81)return a>1.218&&a<3.992&&z> -22.91||a<23&&a>1.218&&z> -22.13
   if(r>28.42&&r<31.385&&!(z>25&&a<1.433))return true
   if(z< -18.862&&z>=-21.81&&a>1.218&&a<24.58)return true
   if(a>4.324&&z< -11.64&&r<29)return true
   if(hypot(a-9.51,z-6.12)<3.81)return true
   const t=gate+4.5*span
   if(x*cos(t)-z*sin(t)<1.069&&x*cos(t)-z*sin(t)>-1.069&&abs(x*sin(t)+z*cos(t)-25.69)<2.18)return true
   for(let q of pillars)if((x-q[0])**2+(z-q[1])**2<.465)return true
   return false
 },
 build:castle
}
const deck=(x,z)=>.119-.012*z+.0021*x
const pillars=[]
for(let i=0;i<=13;i++){
   let a=(i/13-.5)*4.194
   pillars.push([21.886*sin(a),21.886*cos(a)])
}
// Weathered red sandstone, built by hand in irregular lifts. A broken
// bed line spans multiple blocks. Jagged arrises catch light across the
// face while the darker arrises on the lower beds project a shallow lip.
function castleBed(c,w,h,rng){
 const stones=[[121,79,63],[133,86,65],[113,77,68],[128,94,83],[143,102,81],[123,92,75],[95,78,73],[134,99,78],[121,83,72],[142,95,75],[116,82,71],[113,77,65],[103,78,73],[107,83,79]]
 const heights=[34,28,47,31,27,52,36,43,32,31,44,26,39,42],scale=h/heights.reduce((a,b)=>a+b,0)
 let y=0
 c.fillStyle='#8b7a65';c.fillRect(0,0,w,h)
 for(let row=0;row<heights.length;row++){
   const high=heights[row]*scale
   const n=8+floor(7*rng()),start=-rng()*w/n
   const points=[start]
   for(let i=1;i<n;i++)points.push(start+w*(i+.62*rng()-.31)/n)
   points.push(start+w)
   for(let i=0;i<n;i++){
     let a=points[i]+.68,b=points[i+1]-.68
     const half=b-a>61&&high>40&&rng()>.726
     for(let section=0;section<(half?2:1);section++){
       const d=half?high*.5:high,Y=y+section*d+1.15,Z=y+(section+1)*d-.85
       const [r,g,l]=stones[floor(rng()*stones.length)],shift=(rng()-.42)*16
       const crack=1.4+rng()*3.74,chip=()=>rng()*crack
       const contour=[[a+.8,Y+chip()],[a+chip()+1.84,Y+.287],[(a+b)*.5-8,Y-chip()*.17],[b-chip()-2,Y],[b,Y+chip()+1.26],[b+rng()*.342,Z-chip()-1.8],[b-chip()-1.97,Z],[(a+b)*.5-3,Z-chip()*.27],[a+chip(),Z],[a,Z-chip()]]
       const q=c.createLinearGradient(0,Y,0,Z)
       for(let [loc,dp]of [[0,16],[.05,5],[.45,1],[.892,-2],[1,-18]]){
          const v=round(shift+dp)
          q.addColorStop(loc,'rgb('+(r+v)+','+(g+v)+','+(l+v)+')')
       }
       for(let off of [0,w]){
         if(a+off>w)break
         c.fillStyle=q;c.beginPath();for(let [u,v]of contour)c.lineTo(u+off,v);c.closePath();c.fill()
         c.strokeStyle='#331d185c';c.lineWidth=.89;c.stroke()
         // Mineral veins, weathered edges and dressing marks on each face.
         for(let r=0;r<(half?3:7);r++){
           const x=a+off+rng()*(b-a)*.732,t=Y+rng()*(d-4.2)+.732
           c.fillStyle=rng()>.5?'#fff1c71e':'#1e0d1323';c.fillRect(x,t,rng()*(b-a)*.212,.5+rng()*1.82)
         }
       }
     }
   }
   y+=high
 }
}
function fortMat(k,mat){
 const patina=k.shared.citySlabMap
 if(!patina)return mat
 mat.customProgramCacheKey=()=>'Castle Clinton · salt bloom and exposed beds'
 mat.onBeforeCompile=s=>{
   s.uniforms.fortWeather={value:patina}
   s.vertexShader='varying vec3 fortPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfortPos=position;')
   s.fragmentShader='varying vec3 fortPos;uniform sampler2D fortWeather;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 cell=vec2(fortPos.x+fortPos.z*.62,fortPos.y);
     float fine=texture2D(fortWeather,cell*.574).g;
     float albedo=texture2D(fortWeather,cell*.148).g;
     float runs=texture2D(fortWeather,cell*vec2(.243,.049)).g;
     float toe=1.-smoothstep(.26,1.493,fortPos.y-.291*albedo);
     float cornice=smoothstep(5.11,6.227,fortPos.y);
     float runoff=clamp((.412-runs)*2.78,.0,1.);
     float salt=smoothstep(.347,.541,albedo)*smoothstep(.275,.421,fine);
     diffuseColor.rgb*=vec3(1.08,.965,.919)*clamp(.774+.472*fine+.412*albedo,.688,1.282);
     diffuseColor.rgb*=1.-.313*toe-(.139+.173*cornice)*runoff;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.398,.346,.267),salt*(.069+.143*toe));
   `)
 }
 return mat
}
function textures(k){
 if(k.shared.castleStone)return k.shared.castleStone
 const rng=k.rng(9239)
 const result=[0,1,2].map(t=>{
   const [w,h]=t===0?[1024,512]:[512,512]
   const tex=k.tex(w,h,c=>{
    work(k,function masonryCourses(){
     const rows=t===0?14:t===1?22:16,dh=h/rows
     if(!t)castleBed(c,w,h,rng)
     else{
       c.fillStyle=t===1?'#292727':'#948679'
       c.fillRect(0,0,w,h)
       for(let j=0;j<rows;j++){
         let x=t===2?-(j%2)*24.5:-rng()*86
         while(x<w){
           const len=t===2?49:round((.66+rng()*.75)*45),m=t===1?1.6:.85
           const n=round(rng()*23-12),y=j*dh
           const fill=t===1?'rgb('+(74+n)+','+(67+n)+','+(60+n)+')':'rgb('+(157+n)+','+(128+n)+','+(105+n)+')'
           for(let u of [x,x+w]){
             c.fillStyle=fill
             c.fillRect(u,y,len-m,dh-m)
             c.fillStyle='rgba(255,247,217,.13)';c.fillRect(u,y,len-m,1.46)
             c.fillStyle='rgba(6,7,5,.18)';c.fillRect(u,y+dh-m-1.7,len-m,1.92)
           }
           x+=len
         }
       }
     }
     if(!t)for(let j=0;j<68;j++){
       const x=rng()*w,b=floor(rng()*rows)*dh,u=3+rng()*38,v=4+rng()*182
       const a=c.createLinearGradient(x,b,x,b+v)
       a.addColorStop(0,'#30261f27');a.addColorStop(1,'#32251c00');c.fillStyle=a
       c.fillRect(x,b,u,v)
     }
     const image=c.getImageData(0,0,w,h),d=image.data
     // Precompute the short periodic grain fields. A per-pixel sine
     // in a nested loop was the slowest part of an initial fort visit.
     const noise=new Float32Array(1024)
     for(let i=0;i<1024;i++)noise[i]=sin(i*PI/512)
     let r=12357+t
     work(k,...Array.from({length:h/32},(_,band)=>function sandstoneGrain(){
       for(let j=band*32;j<(band+1)*32;j++){
         const twist=round(338*noise[(14*j)&1023]),stripe=round(121*noise[(10*j)&1023])
         const bleed=t===0?max(0,1-(j%103)/77)*18:0
         for(let i=0,o=j*w*4;i<w;i++,o+=4){
           r=Math.imul(1664525,r)+1013904223|0
           let v=max(0,noise[(256+12*i+stripe)&1023]);v*=v;v*=v
           const n=(r>>24)*.149+noise[(11*i+twist)&1023]*noise[(256+21*j+6*i)&1023]*7-v*v*bleed
           d[o]+=n;d[o+1]+=n;d[o+2]+=n
         }
       }
     }),function sandstoneFinish(){c.putImageData(image,0,0)})
    })
   },true)
   tex.wrapS=tex.wrapT=k.T.RepeatWrapping
   const q=t===0?9.74:t===1?3.75:2.95
   tex.repeat.set(1/q,1/(q*h/w))
   const mat=new k.T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:t===0?.016:.004,roughness:.839,side:k.T.DoubleSide})
   return !t?fortMat(k,mat):mat
 })
 work(k,function sandstoneReady(){k.shared.castleStone=result})
 return result
}
function castlePanels(k){
 if(k.shared.castlePanels)return k.shared.castlePanels
 const T=k.T,rng=k.rng(31139),umber='#272724',paper='#efe8d7',lime='#dcc78f',warm='#947363'
 const atlas=k.tex(1024,512,c=>{
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    const label=(x,y,t,w,h,col,bold=true,face='Arial')=>{
      c.font=(bold?'bold ':'')+h+'px '+face;c.fillStyle=col;c.fillText(t,x,y,w)
    }
    c.textAlign='center';c.textBaseline='middle'
    box(0,0,1024,512,umber);box(0,0,1024,144,warm)
    for(let j=0;j<7821;j++){
       const v=rng()
       c.fillStyle=v<.3?'#361e1759':v<.71?'#5c402824':'#e9d4b42e'
       c.fillRect(1023*rng(),141*rng(),rng()*4.41+.58,rng()*1.78+.57)
    }
    for(let [d,col]of [[4,'#d8b489'],[0,'#443126'],[-2,'#1e1614']])
       label(512,77+d,'CASTLE CLINTON',967,93,col,true,'Georgia')
    box(4,152,248,348,paper);box(11,161,234,219,'#23312d')
    label(129,207,'OPEN',201,63,paper)
    label(129,272,'7:45 am',211,61,paper)
    label(129,339,'– 5 pm',211,52,paper)
    label(129,413,'Castle Clinton',217,34,umber,true,'Georgia')
    label(129,458,'National Monument',215,25,umber)
    for(let i=0;i<2;i++){
      const x=384+i*256
      box(x-118,161,236,331,'#a89873');box(x-114,165,228,323,'#352e28')
      label(x,193,i?'CASTLE CLINTON':'NATIONAL',201,24,lime,true,'Georgia')
      label(x,226,i?'1811':'MONUMENT',201,26,lime,true,'Georgia')
      box(x-89,250,178,2,lime)
      let lines=i?['Fortification','Castle Garden','Immigration station','New York Aquarium']:['Castle Clinton','The Battery','New York City','National Park Service']
      for(let [j,text]of lines.entries())label(x,277+j*37,text,198,20,paper,false,'Georgia')
      box(x-89,415,178,2,lime)
      label(x,455,'UNITED STATES',181,19,lime)
    }
    box(770,151,252,167,'#123946')
    label(896,193,'STATUE',222,43,paper)
    label(896,236,'CRUISES',221,38,paper)
    label(896,286,'TICKETS   ↑',225,32,'#eee495')
    box(770,328,252,177,'#1f2424')
    label(896,367,'INFORMATION',222,27,paper)
    label(896,414,'Castle Clinton',217,34,paper,true,'Georgia')
    label(896,457,'National Monument',216,26,paper)
 })
 const printed=new T.MeshStandardMaterial({map:atlas,roughness:.788,side:T.DoubleSide})
 const cuts=k.tex(256,256,(c,w,h)=>{
    const a=c.createImageData(w,h),v=a.data
    const field=new Float32Array(384)
    for(let j=0;j<384;j++)field[j]=4.891*sin(j*.159)*sin(j*.662)+3.86*sin(j*.344)
    let n=0
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       const p=(rng()+rng()-1)*27+field[j+(i>>2)]+field[(i+7*j)%287]+(rng()>.987?24:0)
       v[n++]=154+p;v[n++]=111+p;v[n++]=89+p;v[n++]=255
    }
    c.putImageData(a,0,0)
    for(let j=0;j<172;j++){
       c.fillStyle=j%3?'#ac8c735a':'#34201532'
       c.fillRect(rng()*255,rng()*255,rng()*14+.6,rng()+.65)
    }
 },true)
 cuts.wrapS=cuts.wrapT=T.RepeatWrapping;cuts.repeat.set(.634,.631)
 const trim=new T.MeshStandardMaterial({map:cuts,bumpMap:cuts,bumpScale:.0075,roughness:.889})
 function panel(i,x,y,z,w,h,ry=0){
   const [u,v,W,H]=[[0,0,1024,144],[0,147,256,363],[256,147,256,363],[512,147,256,363],[768,147,256,174],[768,325,256,185]][i]
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(u+(j%2?W-2:2))/1024,1-(v+(j<2?2:H-2))/512)
   k.add(g,printed,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
 }
 return k.shared.castlePanels={panel,trim}
}
// Temporary park rails sit over the existing two barricade footprints.
function sallyPortRails(k,side,panel,fine){
 const {group:G,box:B,rod:R}=k,pipe=0x8b9291,foot=0x5a605f,steel=0x6e797c
 for(let j of S){
   const x=side*(5.211+1.214*j)
   G(x,ramp(x,-26.24),-26.24,PI,()=>{
     for(let s of S){
       const u=s*1.094
       R(u,.042,0,u,.989,0,.029,pipe,6)
       R(u,.964,0,u-s*.089,1.075,0,.029,pipe,6)
       R(u,.039,-.284,u,.039,.284,.028,foot,5)
       for(let t of S){
         B(u,.038,t*.279,.119,.068,.089,iron)
         R(u,.24,0,u,.04,.247*t,.016,steel,4)
       }
       for(let y of [.334,.936])B(u+s*.067,y,.014,.133,.059,.069,foot)
     }
     R(-1.018,1.075,0,1.018,1.075,0,.032,pipe,7)
     R(-1.102,.231,0,1.102,.231,0,.024,steel,6)
     for(let i=-6;i<=6;i++){
       const u=i*.1527
       R(u,.225,0,u,1.074,0,.014,i%3?pipe:steel,4)
     }
     if(j<0&&side>0){
       B(.028,.671,.041,.743,.552,.042,ink)
       panel(4,.028,.674,.074,.707,.492)
       for(let s of S)B(s*.275,.951,.037,.028,.156,.021,0xd9dcda)
     }
     if(j===1&&side<0&&fine){
       // Spare interlocked barriers stacked against the active rail.
       for(let n=0;n<2;n++){
          const x=.04*(n+1),z=.107*(n+1)
          B(x,1.067,z,2.196,.053,.052,pipe)
          B(x,.241,z,2.217,.047,.053,foot)
          for(let i=-5;i<=5;i++)B(x+i*.2155,.546,z,.028,.999,.031,steel)
       }
     }
   })
 }
}
function castleParty({line,talk,watch}){
    // Keep the full 2.4 m axis of the historic passage unobstructed.
    watch(-3.418,-30.212,-.16,-21.764,'photo',-.21)
    watch(3.387,-31.005,.194,-21.466,'pair',-.246)
    talk(-6.143,-28.512,.317,3)
    watch(4.164,-27.691,4.19,-26.231,'phone')
    watch(6.182,-24.757,5.344,-21.429,'pair',-.099)
    watch(-5.811,-24.698,-5.431,-21.366,'view',-.051)
    watch(-8.337,-25.493,-2.769,-21.81,'phone')
    talk(3.304,-24.641,.264,2)
    talk(-2.532,-10.102,.573,2)
    watch(2.891,-7.942,4.034,-11.51,'photo',-.09)
    watch(-2.681,-2.011,-9.521,6.113,'pair',-.039)
    line(-7.627,1.93,-9.488,6.127,3,.819)
    line(8.124,2.014,9.496,6.101,2,.757)
    talk(6.283,11.188,-2.72,3)
    watch(-15.186,5.115,-10.113,6.171,'view')
    watch(19.682,8.12,25.77,8.131,'photo',-.03)
    talk(-8.67,16.41,1.192,2)
}
function castleThreshold(k,panel,fine){
 const {box:B,rod:R,group:G}=k,stud=0x776452
 // The NPS photograph of the entrance passage shows planking, exposed
 // timbers, rows of gate studs and a freestanding hours board on the left.
 const {timber}=harborStudio(k)
 const t=deck(0,-17.531)
 B(0,t-.051,-17.531,3.284,.139,12.571,timber,0,.012,.0021)
 for(let j=0;j<14;j++){
   const z=-23.446+j*.888,h=deck(0,z)
   B(0,h+.031,z,3.119,.016,.023,0x504038,0,.012,.0021)
   for(let u of S){
      B(u*1.116,h+.044,z+.039,.049,.026,.049,stud)
      B(u*1.116,h+.044,z-.039,.049,.026,.049,stud)
   }
 }
 for(let z of [-23.745,-21.962,-19.517,-11.325])B(0,deck(0,z)+.049,z,2.685,.043,.117,steel,0,.012,.0021)
 for(let s of S){
    const x=s*1.261
    B(x,2.064,-20.02,.071,3.221,2.594,0x302a29)
    for(let j=0;j<9;j++)B(s*1.224,2.047,-21.276+j*.308,.047,3.231,.061,0x1e2220)
    for(let i=0;i<4;i++){
       const y=.674+i*.914
       B(s*1.199,y,-20.02,.072,.115,2.675,0x272424)
       for(let j=0;j<9;j++){
         const z=-21.256+j*.31
         R(s*1.164,y,z,s*1.127,y,z,.034,j%4?stud:iron,5)
       }
       B(s*1.273,y,-21.362,.138,.257,.124,iron)
    }
    B(s*1.387,4.648,-15.542,.154,.251,7.192,chestnut,0,.25)
    B(s*2.978,4.598,-15.498,.174,.326,7.461,wood,0,.25)
    for(let j=0;j<5;j++){
       const z=-18.121+j*1.555,x=4.169*s
       B(x,1.879,z,.163,3.336,.18,0x503626)
       B(x,3.408,z,.259,.23,.325,wood)
    }
 }
 for(let j=0;j<7;j++){
    const z=-20.735+1.388*j,h=4.936-.255*(z+15.931)
    if(j>1){
       B(0,h,z,8.514,.225,.197,0x4f3728)
       B(0,h-.136,z,8.481,.053,.237,wood)
       for(let s of S)R(4.159*s,3.278,z,3.141*s,h-.142,z,.101,0x4a382b,5)
       if(j%2){
         B(0,h-.237,z,.944,.152,.263,iron)
         B(0,h-.322,z,.776,.053,.186,harborStudio(k).light)
       }
    }else B(0,3.702,z,2.616,.199,.174,0x4d392d)
 }
 // Warm stone on the approach and a metal-framed board against the left wall.
 G(1.862,ramp(1.862,-23.238),-23.238,PI+.155,()=>{
    B(0,.749,0,.823,1.181,.123,iron)
    B(0,.748,.071,.763,1.129,.031,0x24322c)
    panel(1,0,.749,.095,.716,1.086)
    for(let s of S){
       B(s*.385,.634,-.163,.074,1.331,.058,iron,0,.231)
       B(s*.385,.647,.101,.061,1.315,.038,iron,0,-.097)
       B(s*.382,.095,-.041,.087,.068,.567,0x202523)
    }
    B(0,1.326,-.016,.865,.059,.146,0x263332)
 })
 // Weathered iron utility lid and apron cracks visible at eye height.
 G(-1.788,ramp(-1.788,-31.061)-.033,-31.061,0,()=>{
    R(0,-.018,0,0,.019,0,.405,0x64584a,36)
    R(0,.012,0,0,.036,0,.361,0x292926,36)
    R(0,.029,0,0,.043,0,.327,0x4a453d,32)
    for(let j=-6;j<=6;j++){
       let u=j*.048,w=2*sqrt(.101-u*u)
       B(u,.049,0,.012,.015,w,0x706756)
       if(!(j%2))B(0,.049,u,w,.015,.012,0x655e51)
    }
    for(let j=0;j<6;j++){
       const a=j*PI/3
       R(.381*cos(a),.012,.381*sin(a),.381*cos(a),.028,.381*sin(a),.015,ink,6)
    }
 })
 for(let [x,z]of [[-4.197,-11.371],[4.456,-11.255],[-6.101,.066],[13.267,-.054]]){
    const y=deck(x,z)
    B(x,y+.049,z,.392,.096,.394,0x38332d,.073*x)
    for(let i=0;i<4;i++){
       const q=.107+.161*i
       const cone=new k.T.CylinderGeometry(.123-.026*i,.149-.026*i,.168,9,1,true)
       k.add(cone,i===2?white:0xd25a26,new k.T.Matrix4().makeTranslation(x,y+q+.081,z))
    }
 }
 if(fine){
   R(6.154,4.472,-16.052,6.154,13.936,-16.052,.068,0xbfb7a5,10)
   R(6.154,13.919,-16.052,6.154,14.087,-16.052,.105,gilt,10)
   R(6.237,5.621,-16.052,6.237,13.875,-16.052,.009,0xd6cbb3,4)
   window.CityParkFlag?.(k,6.229,13.848,-16.052,3.719,0,.281)
 }
}
function castle(k,site,lod){
 const {T,box:B,plane:P,rod,group:G}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 const [stone,shake,paver]=far?[0x805c49,0x4d443a,0xae876a]:textures(k)
 const base=0x825e4b,rim=0x60483c,cap=0x93755c,frame=0x392722,eave=0xc5b8a2
 const title=far?()=>{}:graphics(k),rng=k.rng(1080)
 const {panel,trim}=near?castlePanels(k):{trim:base}
 if(near&&k.parent?.userData&&k.parent!==k.scene)(k.parent.userData.parties??=[]).push(['park',castleParty])
 const {glass=ink,light:lamp=white,sign=()=>{}}=far?{}:harborStudio(k)
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,mat,flat=false){
   pos.array.set([...a,...b,...c,...d])
   if(flat)uv.array.set([a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]])
   else{
     const w=hypot(a[0]-b[0],a[2]-b[2]),h=hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])
     uv.array.set([0,0,w,0,w,h,0,h])
   }
   g.computeVertexNormals();k.add(g,mat)
 }
 function cylinder(x,z,y,h,r,col,n){
   const m=new T.Matrix4(),a=new T.CylinderGeometry(r,r,h,n)
   k.add(a,col,m.makeTranslation(x,y+h*.5,z))
 }
 const circle=(a,r,y)=>[r*sin(a),y,r*cos(a)]
 G(site.x,0,site.z,A,()=>{
   work(k,function marchingGround(){
   // The original circular courtyard slopes gently down to the harbor.
   const start=Math.acos(-20.982/29.74)
   const pt=(x,z)=>[x,deck(x,z),z]
   const marks=[]
   for(let i=0;i<=64;i++){
      let a=start*(i/32-1)
      marks.push(pt(sin(a)*29.74,cos(a)*29.74))
   }
   for(let i=1;i<marks.length;i++)face(marks[i-1],marks[i],pt(0,0),pt(0,0),paver,true)
   face(marks.at(-1),marks[0],pt(0,0),pt(0,0),paver,true)
   for(let d of [-1,1]){
      const z=d<0?-22:30,len=d<0?3.68:3.97
      B(0,deck(0,z)-.167,z,3.842,.329,len,0xa39789,0,.012,.0021)
      if(!far)for(let i=-1;i<=1;i++){
         let u=z+len*i*.22;B(0,deck(0,u)-.005,u,3.781,.01,.025,rim,0,.012,.0021)
      }
   }
   // Pale plazas link each gate directly to surveyed park footpaths.
   for(let [a,b,W] of [[-34,-23.81,9.922],[31.94,44.2,3.284]]){
     const slope=(ramp(0,b)-ramp(0,a))/(b-a),v=(a+b)*.5,h=ramp(0,v)
     const pavement=near&&a<0&&batteryMasonry(k)
     B(0,h-.193-(pavement?.031:0),v,W*2,.384,b-a+.006,0xb5aaa0,0,-slope,.0021)
     if(pavement){
       const at=(x,z)=>[x,ramp(x,z),z]
       face(at(-W,a),at(-W,b),at(W,b),at(W,a),pavement,true)
       for(let s of S)B(s*(W-.129),h+.004+s*W*.0021,v,.257,.019,b-a,0x867d72,0,-slope,.0021)
     }else if(!far){
       for(let s of S){
         B(s*(W-.214),h+.002+s*W*.0021,v,.427,.021,b-a,0x93897c,0,-slope,.0021)
         B(s*1.937,h+.003+s*.0041,v,.036,.014,b-a,dust,0,-slope,.0021)
       }
       for(let j=0;j<6;j++){
          const zz=a+(j+.5)*(b-a)/6
          B(0,ramp(0,zz)+.001,zz,W*2-.862,.012,.029,dust,0,-slope,.0021)
       }
     }
   }
   if(!far)for(let s of S){
     // Entrance barriers, freestanding park information and roped queues.
     const u=5.211*s,y=ramp(u,-26.24)
     if(near)sallyPortRails(k,s,panel,fine)
     else{
        for(let h of [.242,1.061])B(u,y+h,-26.24,4.704,.061,.064,steel,0,0,.0021)
        for(let d=-3;d<=3;d++)B(u+d*.775,y+.54,-26.24,.061,1.077,.065,steel)
     }
     if(near){
       const x=s*9.645
       for(let i=-2;i<=2;i++){
         const q=x+i*1.726,t=deck(q,0)
         rod(q,t-.048,0,q,t+.967,0,.044,steel,7)
         rod(q,t-.041,0,q,t+.026,0,.178,iron,9)
         rod(q,t+.874,0,q,t+.99,0,.067,iron,7)
         if(i> -2)B(q-.863,t+.914,0,1.66,.064,.028,0x773728,0,0,.0021)
       }
     }
   }
   })
   for(let s of S)for(let first=0;first<14;first+=4)work(k,function casemates(){
    for(let i=first;i<min(14,first+4);i++){
     const a=s*(gate+span*(i+.5)),r=R*cos(span*.5),l=R*sin(span*.5)*2
     G(sin(a)*r,0,cos(a)*r,a,()=>{
       const depth=2.362,w=l+.026
       // Paired gunports with grilles, thick returns and relieving arches.
       const bar=(u,y,h,W,m=stone)=>B(u,y,-depth*.5,W,h,depth,m)
       if(far)bar(0,2.656,6.748,w)
       else{
         const opening=1.088,side=(w-opening)*.5
         bar(0,.647,2.736,w)
         bar(0,4.935,2.265,w)
         for(let d of S)bar(d*(w+opening)*.25,2.909,1.793,side)
         B(0,2.012,-1.139,1.286,.112,2.593,cap)
         B(0,3.824,-1.092,1.453,.192,2.674,rim)
         for(let j=-3;j<=3;j++)B(j*.143,2.912,-.254,.043,1.757,.046,iron)
         for(let j of S)B(0,2.917+j*.433,-.286,1.148,.051,.055,coal)
         if(fine){
           for(let j=-4;j<=4;j++){
             const t=j*.196
             B(.778*sin(t),3.518+.694*cos(t),-2.38,.162,.235,.103,j%3?rust:red,0,0,-t)
           }
           for(let j=0;j<4;j++)B((rng()-.5)*(w-.47),5.967-rng()*.427,.016,.036+rng()*.138,rng()*.927,.044,rim)
         }
       }
       if(!far){
         // Coping, coursed battered base and timber arches under the
         // pitched casemate roof. Exterior stones project at each jamb.
         B(0,.487,-1.051,w+.023,.277,2.442,rim)
         for(let d of S){
           for(let j=0;j<4;j++){
             const u=d*(.677+.028*(j%2))
             B(u,2.273+j*.432,.048,.264+(j%2)*.079,.423,.196,j%3?base:cap)
           }
           B(d*.931,1.411,-2.427,.246,2.512,.281,wood)
           B(d*1.153,2.587,-2.571,.669,.126,.198,frame)
         }
         if(fine)for(let j=-3;j<=3;j++){
           const t=j*.239
           B(.753*sin(t),3.485+.692*cos(t),.122,.184,.264,.177,j%2?rim:cap,0,0,-t)
         }
         // Representative historic gun carriage, one of the artillery
         // positions now interpreted as an exhibit under the gallery.
         if(s===1&&i===4){
           const y=deck(sin(a)*25.69,cos(a)*25.69)
           G(0,y,-5.166,0,()=>{
              for(let side of S){
                for(let j=0;j<3;j++)B(.559*side,.581+.26*j,-j*.121,.277,.286,3.092-j*.458,0x74392b)
                for(let q of S){
                  if(side===1)rod(-.976,.388,q*1.121,.976,.388,q*1.121,.119,wood,9)
                  rod(side*.722,.388,q*1.121,side*.941,.388,q*1.121,.362,0x342d29,14)
                  rod(side*.943,.388,q*1.121,side*.999,.388,q*1.121,.286,chestnut,12)
                  B(.72*side,.859,q*.705,.061,.721,.131,iron)
                }
              }
              rod(0,1.332,-1.37,0,1.688,1.97,.321,0x292c2a,16)
              for(let u of [-1.29,-1.114,-.488,.714,.793,1.839]){
                const h=1.479+u*.107
                rod(0,h,u,0,h+.011,u+.095,.362,iron,16)
              }
              rod(0,1.69,1.976,0,1.691,2.019,.192,0x101516,12)
              rod(0,1.318,-1.382,0,1.298,-1.691,.143,iron,10)
           })
         }
       }
       B(0,6.105,-1.025,w+.088,.144,2.414,rim)
       B(0,6.218,-1.107,w+.109,.096,2.756,cap)
       const reach=21.331
       if(near){
         B(0,3.812,reach-r+.147,w*reach/R+.063,.282,.412,frame)
         B(0,3.915,reach-r-.11,w*reach/R+.085,.361,.193,eave)
         for(let d of S){
           B(d*.967,4.924,-5.381,.156,.196,7.732,frame,0,-.317)
           B(d*1.526,3.548,-6.983,.161,.171,3.731,wood,0,-.511)
         }
       }
     })
     const from=a-span*.5-.00035,to=a+span*.5+.00035
     const roof=(lo,hi,r,R)=>face(circle(from,R,hi),circle(to,R,hi),circle(to,r,lo),circle(from,r,lo),shake)
     roof(4.117,6.277,21.182,29.612)
     if(!far)roof(4.028,6.194,21.182,29.612)
   }
   })
   work(k,function galleryColumns(){
   for(let [x,z] of pillars){
     const y=deck(x,z)
     rod(x,y-.182,z,x,3.781,z,.451,ox,14)
     if(!far){
       rod(x,y-.119,z,x,y+.467,z,.519,base,14)
       rod(x,3.459,z,x,3.698,z,.537,cap,14)
       if(fine)for(let j=0;j<10;j++)rod(x,.699+j*.275,z,x,.728+j*.275,z,.46,rust,14)
     }
   }
   })
   if(near)work(k,function entryPassage(){castleThreshold(k,panel,fine)})
   work(k,function sallyPort(){
   // Gatehouse and the shorter water-side gate, doors folded into the bore.
   for(let d of S){
      const main=d<0,z=main?-21.564:31.046
      G(0,0,z,main?PI:0,()=>{
        const h=main?3.88:3.791,W=main?1.478:1.743
        if(main){
           for(let s of S){
             B(s*(11.83+W*.5),2.706,-1.224,23.66-W,6.679,2.452,stone)
             B(s*12.607,6.067,-1.056,22.886,.233,2.544,rim)
             B(s*12.575,6.20,-1.124,22.892,.109,2.942,cap)
             B(s*9.309,6.171,-1.057,1.423,3.306,1.598,stone)
             B(s*9.309,7.807,-1.057,1.613,.219,1.721,rim)
             // Former magazines. Outward and court elevations are both finished.
             B(s*13.079,2.197,-5.78,17.271,5.311,7.601,stone)
             B(s*11.237,5.353,-5.61,13.882,.328,9.561,shake,0,-.245)
             B(s*11.237,4.166,-10.218,13.544,.267,.286,eave)
             B(s*20.472,4.824,-8.776,6.329,1.283,6.727,shake)
             if(!far){
               for(let i=0;i<3;i++){
                 let x=s*(6.056+i*4.523)
                 B(x,1.541,-9.681,2.231,2.698,.307,frame)
                 B(x,1.852,-9.861,1.983,1.871,.098,ink)
                 B(x,1.875,-9.931,.112,1.98,.104,wood)
                 B(x,.844,-9.876,2.299,.152,.683,cap)
                 title(i===0?5:7,x,3.06,-9.936,2.137,.323,PI)
               }
             }
           }
           B(0,5.258,-5.633,9.608,.311,9.734,shake,0,-.25)
           B(0,4.134,-10.286,9.727,.212,.263,eave)
        }
        B(0,(6.196+h)/2,-1.183,2*W+.178,6.196-h,2.44,stone)
        for(let s of S){
          B(s*(W+.167),1.703,-1.246,.367,4.695,2.704,rim)
          B(s*(W-.071),1.784,-1.52,.202,4.131,2.627,wood)
          if(near){
            for(let i=0;i<=7;i++)B(s*(W-.18),1.871,-.276-i*.352,.049,3.873,.032,frame)
            for(let i=0;i<4;i++){
              let u=.611+i*.919
              B(s*(W-.197),u,-1.499,.067,.121,2.666,iron)
              if(fine)for(let j=0;j<6;j++)B(s*(W-.249),u,-.45-j*.414,.061,.059,.059,brass)
            }
          }
          if(main){
            B(s*5.273,2.265,.124,1.107,1.517,.296,rim)
            B(s*5.273,2.275,.293,.923,1.341,.066,iron)
            if(near)panel(s>0?3:2,s*5.273,2.275,.347,.928,1.35)
             else title(4,s*5.273,2.654,.333,.853,.119)
             if(fine){
                for(let d of S)for(let u of S){
                   rod(s*5.273+u*.395,2.27+d*.589,.34,s*5.273+u*.395,2.27+d*.589,.376,.024,brass,6)
                }
             }
            for(let a of [2.014,3.128]){
               const u=s*a
               B(u,.318,.499,1.171,1.217,1.017,rim)
               B(u,.923,.533,1.084,.219,1.137,cap)
               for(let i=0;i<9;i++){
                  const y=1.276+i*.536
                  B(u,y,.531,.954,.503,1.063,near?trim:i%2?base:0x896752)
                  if(fine){
                     B(u,y+.256,.513,.944,.046,1.009,0x604233)
                     B(u,y+.213,1.057,.924,.047,.043,0xa57559)
                     B(u,y-.211,1.068,.931,.041,.036,0x704936)
                  }
                }
               B(u,5.846,.51,1.048,.204,1.131,rim)
               B(u,6.014,.543,1.124,.189,1.172,cap)
            }
          }
        }
        B(0,h+.053,.112,W*2+.287,.217,.299,frame)
        if(main){
           if(near){
              for(let s of S){
                B(8.839*s,1.838,.083,.127,4.766,.173,0x3a3028)
                B(8.839*s,4.34,.127,.243,.34,.274,iron)
                B(8.839*s,4.727,.171,.187,.432,.168,0xbda786)
                B(s*3.893,2.111,.529,.136,2.685,.191,rim)
                B(s*3.893,.817,.498,.376,.443,.41,cap)
              }
              // Segmental timber fan above the lintel and raised
              // sandstone voussoirs immediately in front of it.
              for(let i=-8;i<=8;i++){
                 const x=i*.153,h=sqrt(1.795-x*x)
                 B(x,3.974+h*.5,.209,.146,h,.219,i%3?0x746052:0x705a47)
              }
           }
           B(0,6.475,.349,7.716,.791,1.131,trim)
           B(0,6.489,.927,4.016,.771,.516,cap)
           if(near)panel(0,0,6.483,1.197,3.973,.733)
           else title(0,0,6.485,1.193,3.916,.621)
           B(0,6.997,.342,8.038,.253,1.451,rim)
           B(0,7.157,.313,8.206,.176,1.679,cap)
           B(0,7.507,.273,7.317,.517,1.315,stone)
           B(0,7.869,.241,3.912,.248,1.236,rim)
           for(let i=-9;i<=9;i++){
             let a=PI*i/19
             B(1.397*sin(a),h+.169+1.385*cos(a),.337,.233,.378,.601,i===0?cap:near?trim:rim,0,0,-a)
             B(.71*sin(a),h+.138+.694*cos(a),.216,.037,1.405,.209,i%3?wood:frame,0,0,-a)
           }
        }else{
          B(0,5.056,-4.795,3.982,.274,9.817,shake,0,-.254)
          B(0,3.863,-9.661,4.24,.362,.477,eave)
        }
      })
   }
   })
   work(k,function ticketBooths(){
   // Two modest wood pavilions and the cistern lids. Leave the central
   // approach wide and the colonnade traversable all the way round.
   for(let s of S){
      const x=s*9.51,z=6.12,y=deck(x,z)
      G(x,y,z,0,()=>{
        cylinder(0,0,-.265,3.211,3.554,chestnut,8)
        cylinder(0,0,2.758,.239,3.808,frame,8)
        k.add(new T.ConeGeometry(4.018,2.051,8),shake,new T.Matrix4().makeTranslation(0,3.941,0))
        if(!far)for(let i=0;i<8;i++){
           const a=(i+.5)*PI/4
           G(sin(a)*3.287,0,cos(a)*3.287,a,()=>{
             B(0,1.716,.061,2.181,1.663,.157,frame)
             B(0,1.661,.174,1.995,1.376,.086,glass)
             B(0,.933,.316,2.359,.134,.699,wood)
             B(0,1.711,.25,.072,1.415,.162,iron)
             B(0,2.629,.093,2.412,.32,.224,frame)
             title(s>0?2:1,0,2.643,.213,2.274,.243)
             B(0,2.454,.293,2.543,.113,.588,chestnut)
             B(0,2.388,.415,1.621,.034,.075,lamp)
             for(let d of S){
               B(d*1.212,1.379,.036,.103,2.713,.128,wood)
               B(d*.839,.777,.412,.114,.361,.137,frame,0,-.786)
             }
             if(s<0){
               B(.539,1.202,.258,.731,.377,.057,0x164450)
               sign(i%2?13:14,.539,1.237,.293,.663,.137)
             }
             if(fine){
               B(-.551,1.319,.271,.621,.57,.081,beige)
               for(let j=0;j<6;j++)P(-.551,1.454-.055*j,.321,.498,.018,frame)
               B(.454,2.207,.219,.91,.053,.023,light)
               for(let j=-7;j<=7;j++)B(j*.167,.362,.066,.024,.867,.069,wood)
             }
           })
        }
      })
      cylinder(s*7.742,-4.712,deck(s*7.742,-4.712)-.126,.252,2.037,base,28)
      cylinder(s*7.742,-4.712,deck(s*7.742,-4.712)+.109,.042,1.853,cap,28)
   }
   })
 })
}

// Liberty Park • park and shrine on their own datum above the sidewalk.
// Keep the grades of the through streets and surveyed gate heights independent.
const iconPanels=['LIBERTY PARK','SAINT NICHOLAS','GREEK ORTHODOX CHURCH','NATIONAL SHRINE','WEST STREET','THE SPHERE','1837','BEAVER STREET','FINE DINING','25 PARK ROW','111 MURRAY']
const sign0=labels.length
labels.push(...iconPanels,'TRIBECA GREEN','211   NORTH END','THE CAPSTONE')
function localTools(k,lod){
 const {T,box:B,rod:R,plane:P,group:G}=k
 const near=!lod,far=lod===2,fine=near&&!k.eco
 const label=far?()=>{}:graphics(k)
 const M=new T.Matrix4(),V=new T.Vector3(),U=new T.Vector3(),ball=new T.SphereGeometry(1,10,6),ico=new T.IcosahedronGeometry(1,0)
 function oval(x,y,z,w,h,d,col,rough=false,angle=0){
   k.add(rough?ico:ball,col,M.makeRotationY(angle).scale(V.set(w,h,d)).setPosition(x,y,z))
 }
 function col(x,z,y,Y,r,m,n=9){R(x,y,z,x,Y,z,r,m,n)}
 function disc(x,z,y,w,h,col,n=16,ratio=1){
   k.add(new T.CylinderGeometry(w*ratio,w,h,n),col,M.makeTranslation(x,y+h/2,z))
 }
 const p=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 p.setAttribute('position',pos);p.setAttribute('uv',uv);p.setIndex([0,1,2,0,2,3])
 function quad(a,b,c,d,m,flat=false){
   pos.array.set([...a,...b,...c,...d]);p.computeVertexNormals()
   let l=hypot(...a.map((v,i)=>v-b[i])),h=hypot(...a.map((v,i)=>v-d[i]))
   uv.array.set(flat?[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]]:[0,0,l,0,l,h,0,h])
   k.add(p,m)
 }
 function slab(poly,y,col,under=false){
   let v=poly.map(([x,z])=>new T.Vector2(x,z))
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(poly.flatMap(([x,z])=>[x,y,z]),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(poly.flat(),2))
   g.setIndex(T.ShapeUtils.triangulateShape(v,[]).flatMap(([a,b,c])=>under?[a,b,c]:[c,b,a]))
   g.computeVertexNormals();k.add(g,col)
 }
 function arch(x,y,z,r,col,span=PI,depth=.142,thickness=.126,n=24){
   for(let i=0;i<n;i++){
     let a=(i+.5-n/2)*span/n
     B(x+sin(a)*r,y+cos(a)*r,z,2*(r+thickness*.5)*Math.tan(span/(n*2)),thickness,depth,col,0,0,-a)
   }
 }
 return {k,B,R,P,T,G,oval,col,disc,label,near,far,fine,quad,slab,arch}
}
const terrace=10.987,cxPark=-140,czPark=1711
const avenue=[[-208,1695],[-76,1695],[-76,1726.25],[-66,1726.25],[-66,1735],[-102,1735],[-125,1727],[-196,1727]]
const stairRuns=[[-176.8,1697.761,1,21.4,5.425,3.118],[-58.95,1713.092,-1,17.19,5.72,3.53]]
// Nominal 16.6 cm rise with a landing halfway up the flight.
function stepY(t,start,height){
 const a=min(1,max(0,t)),j=a<.446?a/.892:a<.554?.5:.5+(a-.554)/.892
 return start+(height-start)*Math.ceil(j*46-.0000001)/46
}
const courtyard=[[-143,1699.61,16.8,4.28],[-128.1,1699.62,8.945,4.24],
 [-141.55,1718.464,24.105,8.2],[-164.31,1718.71,11.024,8.92],
 [-184.88,1719.903,16.776,5.564],[-192.942,1701.83,20.42,4.947]]
const seats=[[-166.575,1702.12,1],[-136.779,1713.579,-1],[-150.46,1713.58,-1],[-121.07,1702.27,1],[-119.878,1713.452,-1]]
const shrineX=-89.89,shrineZ=1707.56
const LP=L.stNicholas={
 phased:true,phaseMid:true,
 bins:['1090245','1090246','1090247','1089707'],ignoreBins:['1090245','1090246','1090247','1089707'],
 label:'Liberty Park · Saint Nicholas',combine:true,absoluteY:true,north:CityGeo.theta/CityGeo.radians,w:163,depth:44,h:36.8,
 lon:CityGeo.inverse(cxPark,czPark)[0],lat:CityGeo.inverse(cxPark,czPark)[1],nearRange:159,midRange:473,
 maskTree(x,z){return x> -209&&x< -65&&z>1693&&z<1735},
 walk(u,v){
   const x=u+cxPark,z=v+czPark
   if(x< -212||x> -56||z<1690||z>1737)return
   for(let [X,Z,D,W,H,Y] of stairRuns){
     let t=(x-X)*D/W
     if(abs(z-Z)<H/2+.12&&t>=0&&t<1)return stepY(t,Y,terrace)
   }
   if(x>=-181.03&&x<=-176.8&&z>=1695&&z<=1700.501)return 3.118
   if(CityGeo.contains(avenue,x,z))return terrace
 },
 block(u,v){
   const x=u+cxPark,z=v+czPark
   if(x< -212||x> -56||z<1692||z>1737)return false
   for(let [X,Z,D,W,H] of stairRuns){
     let t=(x-X)*D/W
     const d=abs(z-Z)-H*.5
     if(t>=0&&t<1&&d<.452)return d>-.172
   }
   if(!CityGeo.contains(avenue,x,z))return false
   const a=abs(z-shrineZ),b=shrineX-x
   if(b> -11.169&&b<10.296&&a<11.467||b>=10.296&&b<21.56&&a<8.613){
      if(a>7.753||b< -5.982||b<7.541&&a*a+b*b>59.93&&!(a<3.71&&b>0))return true
      if(b>7.579&&a>3.92)return true
      if(abs(b-9.64)<.361&&a>1.71)return true
      if(b>19.33&&a>1.363)return true
      if(b>15.727&&a>2.238)return true
   }
   if(hypot(x+180.75,z-1708.918)<4.28)return true
   for(let [a,b,w,h] of courtyard)if(abs(x-a)<w*.5+.27&&abs(z-b)<h*.5+.26)return true
   for(let [X,Z,d] of seats)if(abs(z-Z)<.501&&(abs(x-X)<1.353||abs(x-X-1.94*d)<.423))return true
   if(x> -76&&z>1725)return true
   if(abs(x+181.03)<.24&&z<1700.55&&z>=1695)return true
   if(x> -181&&x< -155.5&&abs(z-1700.595)<.275)return true
   if(x< -76&&z<1695.327&&(x< -181.03||x> -176.8)||x< -76&&x> -197&&z>1726.693&&z<1727&&x< -125)return true
   return false
 },
 build(k,b,lod){
   const t=localTools(k,lod)
   const stage=(!t.far&&k.phases)||((...jobs)=>jobs.forEach(fn=>fn()))
   stage(function parkSurfaces(){if(!t.far)gardenAssets(k)},function libertyPark(){park(t)},function shrine(){
      k.group(shrineX,terrace,shrineZ,-H,()=>church(t))
   })
 }
}

// Paired twiglets and leaf pairs are drawn once and repeated in small
// overlapping sprays on the branch skeletons, also used as trailing vines.
const gardenPaint=new WeakMap()
function gardenShadow(k){
 if(k.shared.gardenShadow)return k.shared.gardenShadow
 const shadow=k.tex(128,128,c=>{
   let g=c.createRadialGradient(64,64,5,64,64,63)
   g.addColorStop(0,'#0a0a08b8');g.addColorStop(.48,'#1e1a1682');g.addColorStop(1,'#1c201200')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 return k.shared.gardenShadow=new k.T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.64,depthWrite:false})
}
function gardenAssets(k){
 const cache=k.shared
 if(cache.libertyGarden)return cache.libertyGarden
 // More than one district can request the same maps during an incremental
 // build. Let all of them advance the same paint queue. On cancellation
 // the next request resumes at the first unfinished stroke.
 const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 let work=gardenPaint.get(cache)
 if(!work){
    work=prepareGarden(k)
    gardenPaint.set(cache,work)
 }
 for(let i=work.pos;i<work.tasks.length;i++)stage(function gardenSlice(){
    if(work.pos>=work.tasks.length)return
    work.tasks[work.pos]()
    if(++work.pos===work.tasks.length){
       gardenPaint.delete(cache)
       cache.libertyGarden=work.files
    }
 })
 return work.files
}
function prepareGarden(k){
 const T=k.T,rng=k.rng(3914),work={pos:0,tasks:[]}
 function paint(draw){work.tasks.push(draw)}
 const foliage=k.tex(384,384,c=>{
    c.fillStyle='#44502d00';c.fillRect(0,0,384,384)
    const colors=['#5b7938','#486329','#6e9243','#5a772f','#96ab55','#758e36','#526e2e','#748743']
    for(let base=0;base<23;base+=6)paint(()=>{
       for(let n=base;n<min(23,base+6);n++){
          c.save()
          c.translate(192,330);c.rotate((n%2?1:-1)*(.6*rng()+.529*n/23))
          const l=135+rng()*135+(n<8?51:0)
          c.strokeStyle='#554833';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);c.stroke()
          for(let j=1;j<12;j++){
             const x=(j%2?1:-1)*(11+rng()*21),y=-l*(.19+j/13)
             c.strokeStyle='#58502c';c.lineWidth=1.35;c.beginPath();c.moveTo(0,y+16);c.lineTo(x,y);c.stroke()
             for(let g=0;g<6;g++){
                let X=x+(rng()-.5)*48,Y=y+18*rng()-21
                let light=min(1,-Y/l*.52+rng()*.46)
                c.fillStyle=colors[light<.46?(rng()*3|0):1+(rng()*7|0)]
                c.beginPath();c.ellipse(X,Y,2.4+rng()*3.79,5.3+rng()*6.95,2.33*rng()-1.14,0,PI*2);c.fill()
             }
          }
          c.restore()
       }
    })
 })
 const leafy=color=>new T.MeshStandardMaterial({map:foliage,color,side:T.DoubleSide,alphaTest:.47,roughness:.8,emissive:0x29250f,emissiveMap:foliage})
 const stone=k.tex(768,512,c=>{
    paint(()=>{
       c.fillStyle='#827c77';c.fillRect(0,0,768,512)
       for(let j=0;j<10;j++)for(let i=0;i<9;i++){
          let v=164+rng()*28|0
          const x=96*i-48*(j%2),y=j*51.2
          c.fillStyle='rgb('+v+','+(v-5)+','+(v-9)+')';c.fillRect(x+1,y+1,94.8,50)
          c.fillStyle='#e4dbd395';c.fillRect(x+1.2,y+1.2,94.3,.76)
       }
    })
    paint(()=>{for(let i=0;i<700;i++){
       const x=rng()*768,y=rng()*512,r=3+rng()*30
       let a=c.createRadialGradient(x,y,0,x,y,r)
       a.addColorStop(0,i%2?'#ffeec317':'#50443116');a.addColorStop(1,'#35333100')
       c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
    }})
    for(let n=0;n<43000;n+=3900)paint(()=>{
       for(let i=n;i<min(n+3900,43000);i++){c.fillStyle=i%3?'#22161222':'#eeedde3c';c.fillRect(rng()*768,rng()*512,1.4,1.23)}
    })
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(1/7.62,1/5.08)
 const hedge=k.tex(256,256,c=>{
    c.fillStyle='#344325';c.fillRect(0,0,256,256)
    for(let n=0;n<6200;n+=770)paint(()=>{
       for(let i=n;i<min(n+770,6200);i++){
          const x=rng()*256,y=rng()*256
          c.fillStyle=['#4a702b','#283a24','#3d5326','#5a7024','#202e24','#6c7b31','#47632f'][floor(rng()*7)]
          c.beginPath();c.ellipse(x,y,1+rng()*3,1+rng()*5,rng()*3,0,PI*2);c.fill()
          c.fillStyle='#4e5727';c.fillRect(x,y,1,2.34)
       }
    })
 })
 hedge.wrapS=hedge.wrapT=T.RepeatWrapping;hedge.repeat.set(.457,.457)
 work.files={leaves:leafy(0xf6ffe2),dark:leafy(0xa0c687),
   wall:new T.MeshStandardMaterial({map:hedge}),
   pavement:new T.MeshStandardMaterial({map:stone,roughness:.87}),
   occlusion:gardenShadow(k)
 }
 paint(()=>{foliage.needsUpdate=true;stone.needsUpdate=true;hedge.needsUpdate=true})
 return work
}
function branches(t,files,x,z,lo,w,high,seed){
 const {k,R,P,near,fine}=t
 const r=k.rng(seed)
 const x1=x+(r()-.5)*.57,z1=z+(r()-.5)*.52
 const bark=0x564131,tip=0x735939
 R(x,lo,z,x1,high*.449,z1,.12,bark,7)
 R(x1,high*.445,z1,x,high*.826,z,.084,bark,6)
 const n=fine?12:8
 for(let j=0;j<n;j++){
    const a=j*2.399+seed,h=high*(.521+.467*j/n),d=w*(.415+r()*.386)*(1-.638*(j/n)**4)
    const X=x+cos(a)*d,Z=z+sin(a)*d
    R(x1+(x-x1)*j/n,h-.12*high,z1+(z-z1)*j/n,X,h,Z,j>5?.033:.059,bark,5)
    const m=fine?4:near?3:2
    for(let q=0;q<m;q++){
       const b=a+q*2.28+r()*.55,spread=w*(.132+r()*.22)
       const U=X+sin(b)*spread,V=Z+cos(b)*spread,Y=h+r()*.663
       if(fine&&q<2)R(X,h,Z,U,Y,V,.024,tip,5)
       const scale=w*(.826+.398*r())*(near?1:1.417)
       P(U,Y+.152,V,scale*1.265,scale,(q+j)%3||!near?files.leaves:files.dark,b,.237+r()*.913,r()*.895-.45)
       if(fine||q===0)P(U,Y+.329,V,scale*1.28,scale,files.leaves,b+1.486,.08-r()*.62,.274-r()*.62)
    }
 }
}
function park(t){
 const {k,B,R,P,G,T,disc,col,oval,slab,label,near,far,fine}=t
 const granite=far?dust:k.finish('granite'),cement=far?beige:k.finish('limestone'),steel=0x7a8589,green=0x4c6535
 const files=far?{}:gardenAssets(k),pave=far?cement:files.pavement
 const height=terrace,stone=0xb8ad9d,tile=0xada69b
 slab([...avenue.slice(0,1),[-181.03,1695],[-181.03,1700.501],[-155.39,1700.501],[-155.39,1695],...avenue.slice(1)],height,pave)
 for(let i=0;i<avenue.length;i++){
   const [x,z]=avenue[i],[a,b]=avenue[(i+1)%avenue.length],len=hypot(x-a,z-b)
   G((x+a)*.5,0,(z+b)*.5,atan2(z-b,a-x)+PI,()=>{
     // North and Greenwich faces are split around the stair flights.
     // Liberty Street Bridge lands flush with this terrace. Keep the
     // granite abutment below the slot continuous at every distance.
     const linked=i===7&&window.Landmarks?.libertyBridge
     const sides=linked?[[-len/2,-5.001],[2.021,len/2]]:i===0?[[-66,13.397],[39.051,66]]:i===1?[[-15.61,-5.48],[.553,15.625]]:[[-len/2,len/2]]
     if(linked)B(0,6.21,-.219,len,9.52,.434,granite)
     for(let [l,r] of sides){
        const w=r-l,u=(l+r)/2
        if(!linked)B(u,6.21,-.219,w,9.52,.434,granite)
        if(far)continue
        B(u,height+.086,-.166,w,.245,.373,stone)
        B(u,height+1.09,-.161,w,.078,.108,steel)
        for(let j=0,n=ceil(w/1.644);j<=n;j++)B(l+.037+j*(w-.074)/n,height+.643,-.14,.058,.948,.072,steel)
        if(i===0){
           B(u,7.526,.073,w-.059,6.24,.178,0x374332)
           const n=ceil(w/1.645)
           for(let j=0;j<n;j++){
              const a=l+w*(j+.5)/n
              for(let d=0;d<(near?5:2);d++){
                const N=near?5:2,y=4.392+6.24*(d+.5)/N
                let m=[0x334e30,0x405b31,0x5b6a36,0x354830,0x697447][abs(round(2.48+2.11*sin(d+j*.56)+cos(j*.893)))%5]
                B(a,y,.214,w/n-.034,6.24/N-.035,.178,files.wall)
                if(near){P(a,y,.36,2.15,2.172,(j+d)%3===0?files.dark:files.leaves,0,.046,PI+.257*sin(j+d));if(fine)P(a-.28,y+.148,.411,1.579,1.948,files.leaves,.188,.114,.239*sin(d-j))}
              }
           }
        }else for(let j=0,n=ceil(w/3.17);j<=n;j++)P(l+.038+j*(w-.08)/n,6.892,.012,.032,7.595,slate)
     }
   })
 }
 // Side return against the west stair and a public path to its foot.
 B(-168.176,6.148,1700.594,25.67,9.548,.259,granite)
 B(-181.117,6.198,1697.744,.294,9.571,5.513,granite)
 B(-178.896,2.636,1697.741,4.287,.964,5.517,granite)
 B(-155.581,6.199,1697.749,.313,9.491,5.417,granite)
 B(-71.31,6.129,1732.91,9.469,9.401,.292,granite)
 B(-71.73,6.393,1726.09,8.446,9.189,.387,granite)
 B(-71.962,12.143,1729.139,8.143,3.549,6.036,slate)
 B(-71.962,13.979,1729.139,8.566,.194,6.552,steel)
 for(let [x,z,d,w,h,y] of stairRuns){
   // Follow the same piecewise function for the treads and camera.
   for(let i=0;i<46;i++){
      const a=i/46*.892+(i>23?.108:0),b=(i+1)/46*.892+(i>=23?.108:0)
      const Y=y+(i+1)*(height-y)/46
      B(x+w*d*(a+b)/2,Y-.317,z,w*(b-a)+.006,.634,h,granite)
      if(!far)B(x+w*d*a+.036*d,Y+.002,z,.057,.024,h-.147,tile)
   }
   for(let side of S){
      let Z=z+side*(h*.5+.051),x2=x+w*d
      for(let i=0;i<14;i++){
        const X=x+(i+.5)*w*d/14,Y=stepY((i+.5)/14,y,height)
        B(X,(Y+1.535)*.5,Z,w/14,Y-.785,.29,stone)
        if(!far)col(X,Z,Y+.27,Y+1.121,.038,steel,6)
      }
      if(!far){
        R(x,y+1.21,Z,x+.446*w*d,y+(height-y)*.5+1.211,Z,.049,slate,6)
        R(x+.446*w*d,y+(height-y)*.5+1.211,Z,x+.554*w*d,y+(height-y)*.5+1.211,Z,.049,slate,6)
        R(x+.554*w*d,y+(height-y)*.5+1.211,Z,x2,height+1.21,Z,.049,slate,6)
      }
   }
 }
 G(0,height,0,0,()=>{
    // Grey strip paving, the double white processional line and crosswalk.
    for(let [x,z,w,d] of [[-144,1707.56,62.15,9.267],[-111.966,1707.56,8.27,21.244],[-159.7,1718.33,6.36,10.58],[-138.775,1724.97,24.556,3.159]]){
      B(x,-.066,z,w,.167+(x===-144?.004:0),d,pave)
      if(!far)for(let j of S)B(x,.023,z+j*(d*.5-.348),w-.045,.02,.301,white)
    }
    if(near){
       for(let s of S)B(-142.911,.026,1707.56+s*.684,64.038,.028,.27,white)
       for(let j=0;j<36;j++)B(-174.076+j*1.75,.023,1707.56,.028,.007,8.372,dust)
    }
    const rnd=k.rng(1101)
    for(let [x,z,w,h] of courtyard){
       B(x,.149,z,w,.34,h,0x858273)
       B(x,.347,z,w-.314,.128,h-.314,files.wall||green)
       const n=max(2,round(w/5.9))
       for(let i=0;i<n;i++){
         let X=x+(i+.5-n*.5)*w/n,Z=z+(rnd()-.5)*h*.56,a=3.342+rnd()*2.76
         if(far){
            col(X,Z,.29,a,.137,wood,5)
            oval(X,a+.935,Z,2.268,2.424,2.224,0x5a7436,true,i)
         }else{
            branches(t,files,X,Z,.28,2.988,a+2.02,136614+round(X*74))
            P(X,.462,Z,5.71,4.841,files.occlusion,0,-H)
         }
       }
       if(!far){
         const D=z>1707?-1:1
         B(x,.393,z+D*h*.5,w-.074,.254,.51,wood)
         for(let j=0;j<6;j++)B(x,.545,z+D*h*.5+(j-2.5)*.09,w-.121,.082,.072,j%2?0xa77550:0x9b6c4c)
         if(near)for(let i=0;i<w*2;i++){
            let X=x+(rnd()-.5)*(w-1),Z=z+(rnd()-.5)*(h-1)
            P(X,.681,Z,1.717,1.419,files.leaves,i*.543,.479,.188)
            P(X,.784,Z,1.463,1.258,files.dark,i*.543+1.531,.846,-.198)
         }
       }
    }
    if(!far){
       P(-180.75,.041,1708.918,11.96,11.96,files.occlusion,0,-H)
       for(let [x,z,w,h] of courtyard){
          for(let side of S){
             let off=z+side*(h*.5-.544)
             for(let i=.994;i<w;i+=2.588)P(x+i-w*.5,.03,off,6.402,3.976,files.occlusion,0,-H)
          }
       }
       // Timber bench returns, drainage grates and small herbaceous planters.
       for(let [x,z,d] of seats){
          G(x,0,z,d===1?0:PI,()=>{
             for(let s of S){
                B(s*.813,.213,0,.129,.421,.573,iron)
                B(s*.882,.511,-.316,.078,.897,.062,steel)
                if(near){
                   B(s*1.083,.541,.033,.061,.293,.084,steel)
                   B(s*1.083,.677,.066,.068,.047,.513,iron)
                }
             }
             for(let i=-3;i<=3;i++)B(0,.428,i*.09,2.414,.068,.084,i%2?0x885738:0xb37b51)
             for(let i=0;i<4;i++)B(0,.579+i*.103,-.283-i*.014,2.44,.096,.057,i%2?0x825133:0xb57948,0,-.127)
             P(0,.037,0,4.267,2.023,files.occlusion,0,-H)
             disc(1.94,0,.014,.242,.672,slate,10,1.327)
             P(1.94,.029,0,1.573,1.573,files.occlusion,0,-H)
             for(let i=0;i<7;i++)P(1.941+.095*sin(i),.819,.095*cos(i),1.166,.906,files.leaves,i*.914,i*.199,i*.134)
             if(fine)for(let i=0;i<17;i++){
                const a=i*2.399
                oval(1.94+.299*sin(a),.905+rnd()*.229,.287*cos(a),.059,.085,.05,i%2?0xcdb4ad:0xb991be,true,i)
             }
          })
       }
       if(near)for(let s of S){
          for(let j=0;j<12;j++){
             let x=-171.9+j*5.17,z=1707.56+s*4.06
             B(x,.026,z,4.996,.016,.097,iron)
             for(let i=-10;i<=10;i++)B(x+i*.226,.037,z,.037,.008,.114,steel)
          }
       }
    }
    // Irregular bronze facets and an open torn crown, original geometry.
    G(-180.75,0,1708.918,.366,()=>{
      disc(0,0,.016,4.178,.301,slate,40)
      disc(0,0,.316,2.147,.743,iron,32)
      const n=far?10:30
      for(let i=0;i<n;i++){
        const a=(i+.5)*2*PI/n
        for(let j=-4;j<=4;j++){
           if(j>=3&&i%9<4||j>1&&i>9&&i<13||i>5&&i<9&&j>0||i===5&&j>1)continue
           const v=j*.279,y=3.839+3.327*sin(v),r=(3.421-(j>1?.14:0))*cos(v)+rnd()*.079
           B(sin(a)*r,y,cos(a)*r,2*PI*r/n+.043,.949,.263,[0x786043,0x6d5134,0x775535,0x624a32,0x725338][(i+j*j)%5],a,-v,j>2?.369*rnd():0)
        }
      }
      if(!far){
        oval(0,3.218,0,3.028,2.362,3.001,iron,true)
        for(let i=0;i<8;i++)B(-1.5+rnd()*3,6.233,rnd()*1.96-1,.146+rnd()*.651,2.31+rnd()*1.594,.201,brass,rnd(),rnd()*.48,rnd()*.701)
        label(sign0+5,0,.554,2.16,1.771,.267)
      }
    })
 })
}

// Hand-drawn mosaic surfaces for the dome and apse. These small stylized
// studies are independent of any photograph of the commissioned iconography.
function sanctuary(k){
 if(k.shared.nicholas)return k.shared.nicholas
 const T=k.T,rng=k.rng(6182)
 const paint=[],stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 function icon(roundel){
   let map=k.tex(512,512,c=>{
    paint.push(function portraitGround(){
    c.fillStyle=roundel?'#475a79':'#dfc580';c.fillRect(0,0,512,512)
    const ell=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill()}
    const gold='#f4d572',sienna='#793d29',wine='#722521',ink='#2c2730',ocher='#bd7540'
    const stroke=(arr,color,w=2,fill=false)=>{
      c.beginPath()
      for(let [x,y] of arr)c.lineTo(x,y)
      if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
    }
    for(let i=0;i<140;i++)ell(rng()*512,rng()*512,1.89,1.86,gold)
    if(roundel)for(let [r,m] of [[256,gold],[249,wine],[245,gold],[241,ink],[236,'#344b79']])ell(256,256,r,r,m)
    function portrait(X,Y,scale,mode){
       c.save();c.translate(X,Y);c.scale(scale,scale)
       if(roundel){
         c.beginPath();c.arc(0,0,231,0,PI*2);c.clip()
       }
       for(let [r,col] of [[151,sienna],[148,gold],[141,ocher],[138,gold]])ell(0,-28,r,r,col)
       for(let i=0;i<60;i++)ell(144*cos(i*PI/30),-28+144*sin(i*PI/30),1.86,1.86,wine)
       if(mode)for(let j of [-1,0,1])for(let x of S){
          c.save();c.translate(0,-28);c.rotate(j*H);stroke([[x*26,-135],[x*26,-62]],sienna,3);c.restore()
       }
       ell(0,68,95,167,mode?'#4a302b':wine)
       ell(0,242,225,148,mode?'#71372a':wine)
       ell(103,239,131,146,'#283958')
       for(let j=0;j<6;j++){
          stroke([[-153+j*14,141],[-49+j*15,232],[2+j*16,301]],'#a45438',4)
          stroke([[80+j*13,117],[66+j*13,208],[27+j*14,266]],'#486180',6)
       }
       ell(0,3,77,113,mode?'#422724':wine)
       ell(0,-9,68,87,'#ac6434')
       ell(0,-13,60,76,'#dc9357')
       ell(0,-32,53,45,'#ecc58a')
       ell(0,66,mode?49:32,mode?40:11,mode?'#482b24':'#d08852')
       for(let d of S){
          ell(27*d,-7,17,9,'#733f28')
          ell(27*d,-6,14,6,'#f4d8a9')
          ell(25*d,-6,5,7,ink)
          ell(25*d,-7,1.65,1.65,'#fff2ba')
          stroke([[d*5,-18],[d*25,-28],[d*45,-24],[d*51,-18]],ink,4)
          stroke([[d*19,10],[d*36,9],[d*42,4]],ocher,2)
          stroke([[d*6,21],[d*18,36],[d*27,38]],sienna,2)
          stroke([[d*46,17],[d*36,23],[d*28,23]],'#fcdb9c',3)
          stroke([[0,-97],[d*38,-88],[d*66,-46],[d*74,13],[d*84,70],[d*91,109]],mode?'#6d422d':gold,6)
          stroke([[0,109],[d*33,139],[d*47,143]],gold,3)
       }
       stroke([[4,-21],[8,19],[2,26],[-12,23]],sienna,3)
       ell(0,48,19,6,wine);stroke([[-13,50],[12,50]],'#ffc184',1.6)
       if(mode){
         for(let j=-2;j<=2;j++)stroke([[0,59],[j*9,82],[j*6,99]],'#744534',2)
         c.rotate(-.08);c.fillStyle=gold;c.fillRect(48,109,119,146)
         c.fillStyle=wine;c.fillRect(52,113,111,138)
         for(let j of [-1,1])for(let i of [-1,1])ell(108+j*41,180+i*52,8,9,gold)
         c.fillStyle=gold;c.fillRect(104,129,8,93);c.fillRect(74,160,65,9)
       }
       c.restore()
    }
    portrait(256,roundel?236:171,roundel?1.04:.915,roundel)
    if(!roundel){
      portrait(256,362,.422,true)
      for(let i=0;i<26;i++){
        const x=i*20,y=390+rng()*85
        c.fillStyle=i%3?'#84633e':'#b78145';c.fillRect(x,y,18,512-y)
        for(let j=0;j<4;j++)for(let v=0;v<2;v++)ell(x+4+v*8,y+8+j*14,2.6,4,'#f3d8a7')
      }
    }
    })
    // Finish the apse before starting the dome so both preserve the
    // original tesserae sequence, including on a cancelled and retried build.
    for(let i=0;i<53000;i+=4800)paint.push(function tesserae(){
       for(let m=i;m<min(i+4800,53000);m++){
          c.fillStyle=m%3?'#eedea620':'#2b13132e'
          c.fillRect(floor(rng()*170)*3,floor(rng()*170)*3,rng()*3.2,rng()*3.1)
       }
    })
   })
   return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xb1a28e,roughness:.58,side:T.DoubleSide})
 }
 let marble=k.tex(512,512,c=>{
    c.fillStyle='#ebe9e3';c.fillRect(0,0,512,512)
    for(let i=0;i<450;i++){
      let x=rng()*700-140,y=rng()*520
      c.strokeStyle=i%6?'#87877709':'#82858418';c.lineWidth=rng()*3;c.beginPath();c.moveTo(x,y)
      for(let j=0;j<62;j++){x+=rng()*7;y+=rng()*4-1.35;c.lineTo(x,y)}
      c.stroke()
    }
    c.fillStyle='#aaa89d88'
    for(let i=0;i<4;i++){c.fillRect(i*128,0,.83,512);c.fillRect(0,i*128,512,.87)}
 })
 marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(.25,.25)
 const files={
   marble:new T.MeshStandardMaterial({map:marble,emissiveMap:marble,emissive:0x696767,roughness:.36}),
   glow:new T.MeshBasicMaterial({color:0xfff8e4}),
   cream:new T.MeshStandardMaterial({color:0xf4f0e8,emissive:0x787267,roughness:.48}),
   apse:icon(false),dome:icon(true)
 }
 stage(...paint,function shrineMosaics(){
    files.apse.map.needsUpdate=true
    files.dome.map.needsUpdate=true
    k.shared.nicholas=files
 })
 return files
}
function church(t){
 const {k,B,R,P,T,G,disc,col,label,near,fine,far,arch,quad,oval}=t
 const {marble,glow,cream,apse,dome}=far?{marble:white,cream:white,glow:beige}:sanctuary(k)
 const silver=0xabc2cf,shadow=0x727980,cross=0xb18033,glass=0x577081,rib=0xd5d4d1,strip=0x9e9d97
 B(0,.027,10.816,21.992,.026,19.798,marble)
 B(0,.026,-.287,21.312,.033,20.726,marble)
 for(let s of S){
    for(let v of [s*.682,s*2.976])B(v,.052,6.957,.137,.014,27.567,strip)
    B(0,.053,s*2.948,14.688,.013,.127,strip)
 }
 // Foreshortened upper dome on a translucent, fluted drum.
 const nf=far?20:40,panel=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
 for(let i=0;i<nf;i++){
   const a=i*2*PI/nf,b=(i+1)*2*PI/nf,q=(a+b)*.5
   const r=8.495
   const height=13.201
   const pt=(angle,v)=>panel(angle,r*cos(v),height+4.661*sin(v))
   for(let j=0;j<(far?4:9);j++){
     let n=far?4:9,m=j/n*H,l=(j+1)/n*H
     quad(pt(a,m),pt(b,m),pt(b,l),pt(a,l),marble)
     if(near)R(...pt(a,m),...pt(a,l),.069,rib,5)
     if(near){
       const point=(ang,v)=>panel(ang,7.841*cos(v),12.994+4.396*sin(v))
       quad(point(b,m),point(a,m),point(a,l),point(b,l),j<2?glow:cream)
       R(...point(a,m),...point(a,l),.109,rib,6)
     }
   }
   G(0,0,0,q,()=>{
     B(0,10.507,8.258,far?2.719:1.365,5.396,.442,marble)
     B(0,10.83,8.49,far?1.467:.73,4.73,.04,silver)
     if(!far)B(.621,10.51,8.485,.164,5.371,.337,rib)
     if(near){
       B(0,10.492,7.931,1.314,5.257,.239,cream)
       B(0,10.537,7.797,.793,4.73,.051,glow)
       B(.605,10.408,7.77,.12,5.334,.21,rib)
     }
   })
 }
 B(0,18.84,0,.116,2.381,.115,cross)
 B(0,19.291,0,1.284,.124,.126,cross)
 if(near){
   let image=new T.CircleGeometry(2.822,48)
   k.add(image,dome,new T.Matrix4().makeRotationX(H).setPosition(0,16.933,0))
   disc(0,0,16.952,2.946,.097,gilt,48)
 }
 // Cylinder and corner towers. Each facet leaves the sanctuary clear.
 for(let i=0;i<32;i++){
    const a=(i+.5)*PI/16
    if(abs(sin(a))<.535&&cos(a)>0)continue
    G(0,0,0,a,()=>{
       B(0,4.027,8.351,1.792,8.198,.895,marble)
       if(near){
         B(0,4.086,7.896,1.603,8.146,.131,cream)
         if(abs(cos(a))<.78){
           P(0,5.057,7.802,1.463,2.201,apse,PI)
           B(0,3.931,7.77,1.547,.06,.098,gilt)
         }
       }
    })
 }
 for(let side of S)for(let end of S){
    const x=side*8.471,z=end*7.967
    G(x,0,z,0,()=>{
      disc(0,0,-.083,2.507,13.608,marble,far?9:24)
      if(!far)for(let n=0;n<10;n++)disc(0,0,1.179+n*1.284,2.538,.117,strip,near?24:14)
      const roof=new T.SphereGeometry(2.486,far?9:24,far?4:7,0,PI*2,0,H)
      k.add(roof,marble,new T.Matrix4().makeTranslation(0,13.427,0))
      if(!far)disc(0,0,13.36,2.612,.253,strip,24)
    })
 }
 for(let s of S){
   B(9.891*s,4.115,0,1.868,8.298,12.607,marble)
   B(s*7.913,4.584,-7.361,4.68,9.229,5.691,marble)
   B(s*7.333,4.379,6.947,4.498,8.797,4.996,marble)
   for(let n=1;n<7;n++)B(s*10.849,1.15*n,0,.109,.102,11.97,strip)
   B(s*5.838,4.568,9.487,3.97,9.162,1.371,marble)
   B(s*2.82,2.222,9.38,2.374,4.506,.697,marble)
 }
 B(0,4.761,-9.359,13.197,9.566,1.866,marble)
 B(0,8.952,-7.658,20.264,.524,5.173,marble)
 B(0,6.483,9.398,8.711,4.493,.864,marble)
 B(0,4.258,14.805,9.961,.311,11.216,cream)
 for(let s of S){
   B(s*5.622,3.981,14.63,3.765,8.226,11.012,marble)
   B(s*2.928,2.143,17.804,1.699,4.366,5.044,marble)
   B(s*2.601,1.671,20.375,2.216,3.326,.374,glass)
   B(s*1.49,1.663,20.539,.123,3.327,.223,rib)
   B(s*2.626,1.663,20.567,.102,3.327,.228,rib)
   B(s*2.578,1.479,20.584,2.32,.113,.164,rib)
   B(s*1.811,1.693,18.949,.185,3.326,2.743,silver)
 }
 B(0,3.776,20.409,8.121,.908,.384,marble)
 for(let n=0;n<11;n++){
   let u=n-5
   B(u*1.132,9.618,20.188,1.021,10.577,.356,marble)
   B(u*1.132,9.618,20.384,.614,8.218,.051,glass)
   if(!far){
      B(u*1.132,9.618,20.428,.073,8.392,.066,rib)
      B(u*1.132,8.127,20.443,.739,.106,.086,rib)
   }
 }
 B(0,9.367,15.248,12.914,9.739,9.563,marble)
 B(0,14.391,15.029,12.836,.547,10.714,cream)
 for(let s of S){
    const u=s*7.636
    disc(u,17.802,-.017,2.983,13.397,marble,far?10:24)
    if(!far)for(let n=1;n<=10;n++)disc(u,17.802,n*1.296,3.021,.126,strip,near?24:14)
    k.add(new T.SphereGeometry(2.953,far?10:24,far?4:8,0,2*PI,0,H),marble,new T.Matrix4().makeTranslation(u,13.373,17.802))
    B(u,6.656,12.343,4.152,13.486,5.989,marble)
    for(let n=1;n<=10;n++)B(s*9.738,n*1.283,12.513,.111,.121,5.896,strip)
 }
 // White arch shelter over three entrance doors.
 for(let j=-15;j<=15;j++){
   const u=j*.612,top=4.678-u*u*.03356
   B(u,top,21.183,.674,.291,2.149-abs(u)*.112,marble,0,0,-u*.061)
 }
 if(far)return
 label(sign0+1,0,3.631,20.652,3.214,.311)
 if(!near)return
 // Icon screen, marble thresholds and bronze halo accents.
 arch(0,8.015,9.013,5.367,cream,2.749,.501,.479)
 for(let s of S){
    B(s*3.54,3.126,-6.315,3.936,6.193,.503,cream)
    for(let i=0;i<3;i++){
      const u=s*(2.287+i*1.255)
      P(u,1.983,-5.985,1.044,1.664,apse)
      arch(u,2.835,-6.017,.573,gilt,PI,.094,.084,12)
      col(u-.537,-5.947,.177,3.452,.079,beige,8)
    }
    B(s*3.481,.608,-6.057,4.022,.801,.228,marble)
    B(s*3.473,3.482,-6.124,4.195,.164,.537,gilt)
    P(s*3.444,4.951,-5.994,3.737,2.541,apse)
    col(2.02*s,-5.8,.08,1.056,.065,brass,8)
    disc(2.02*s,-5.8,1.048,.232,.052,brass)
    col(2.02*s,-5.8,1.113,1.531,.035,cream)
    oval(2.02*s,1.553,-5.8,.038,.111,.038,glow)
    B(s*3.89,2.191,13.127,.041,3.541,4.649,glow)
 }
 arch(0,2.775,-5.953,1.533,gilt,PI,.169,.154,22)
 B(0,.123,-6.212,11.053,.214,1.35,white)
 B(0,3.582,-6.493,3.969,6.841,.239,marble)
 P(0,4.935,-6.347,3.776,3.682,apse)
 B(0,1.382,-6.202,2.668,2.452,.157,cream)
 for(let s of S){
    B(s*.618,1.315,-6.079,.878,1.953,.129,brass)
    P(s*.618,1.316,-5.99,.784,1.849,apse)
 }
 for(let n=0;n<9;n++)B(0,4.071,10.313+n*.872,4.483,.048,.073,rib)
}

const delX=422.147,delZ=2048.32,delA=2.71
const delPoly=[[-13.373,-23.126],[-3.158,1.685],[-2.312,2.804],[-1.104,3.514],[.285,3.711],[1.644,3.361],[2.426,2.835],[3.293,1.731],[10.145,-13.249],[-.199,-16.753],[-.981,-25.861],[3.286,-26.23],[2.976,-35.412],[-16.109,-34.946]]
const tables=[]
for(let x of [-2.72,2.72])for(let z of [-1.427,-5.326,-9.826])tables.push([x,z,.903])
for(let x of [-5.433,5.433])tables.push([x,-10.685,.802])
const dl=L.delmonicos={
 phased:true,phaseMid:true,
 bins:['1078999'],ignoreBins:['1078999'],label:'Delmonico’s',north:(CityGeo.theta-delA)/CityGeo.radians,
 lon:CityGeo.inverse(delX,delZ)[0],lat:CityGeo.inverse(delX,delZ)[1],w:32,depth:72,h:39.1,nearRange:132,midRange:480,
 walk(u,v){
   if(abs(u)>17||v>5.683||v< -14)return
   if(v>2.901&&abs(u)<2.547&&hypot(u,v)<5.633){
      let r=hypot(u,v)
      return r>5.207?.153:r>4.801?.306:r>4.399?.459:.612
   }
   if(CityGeo.contains(delPoly,u,v))return .612
 },
 block(u,v){
   if(abs(u)>17||v>5.77||v< -36)return false
   const a=abs(u)
   if(hypot(a-2.351,v-3.869)<.177||hypot(u-3.874,v-3.561)<.093||hypot(u+5.548,v-4.131)<.093)return true
   if(v>2.423&&a<2.176&&hypot(u,v)<5.53){
      if(v<3.934&&a>1.012)return true
      if(hypot(a-1.824,v-3.932)<.417||hypot(a-1.359,v-4.31)<.371)return true
      return false
   }
   const inside=CityGeo.contains(delPoly,u,v)
   if(!inside)return false
   if(v< -13.081||v>2.534)return true
   if(v>1.43&&a>1.293||a>min(7.27,3.318-.39*v))return true
   for(let [x,z,r] of tables)if(hypot(x-u,z-v)<r+.641)return true
   return false
 },
 build(k,b,lod){
    const stage=(lod!==2&&k.phases)||((...jobs)=>jobs.forEach(fn=>fn()))
    stage(function diningSurfaces(){if(lod!==2)diningFinishes(k)},function diningBlock(){restaurant(localTools(k,lod),b)})
 }
}

// One painted sheet for the room, the open leaves and the street signs.
// All pixel positions are private to this restaurant. Incremental construction
// must finish this sheet before another detail level can inherit its maps.
const deliRects=[
 [0,0,768,320], [768,0,384,320], [1152,0,384,320], [0,324,1024,136],
 [0,464,1024,112],[0,580,831,180],[0,764,1024,256],[1028,324,504,504],
 [1028,832,504,188],[840,580,180,180]
]
function* restaurantArt(c,rnd){
 const brush=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const oval=(color,x,y,w,h,a=0)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
 }
 function fade(x,y,X,Y,...colors){
   const g=c.createLinearGradient(x,y,X,Y)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   return g
 }
 function keyline(x,y,w,h,m,b=2){c.strokeStyle=m;c.lineWidth=b;c.strokeRect(x,y,w,h)}
 function write(text,x,y,size,color,width,font='Georgia'){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
   c.font='bold '+size+'px '+font;c.fillText(text,x,y,width)
 }
 function room(i){
   const [x,y,w,h]=deliRects[i]
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
 }
 // Warmth and motion in the long salon. Build the painting back to front,
 // then break the outlines into flecks of pigment under the chandeliers.
 room(0)
 brush(fade(0,0,0,316,'#211716','#734331','#724228','#432121'),0,0,768,320)
 for(let j=0;j<10;j++){
   const x=-5+j*91
   oval('#231c22',x,74,39,62)
   brush(fade(x,0,x+76,0,'#383543','#978974','#593936'),x-33,27,66,99)
   for(let i=0;i<4;i++)brush('#382d24',x-31+i*20,28,3,97)
   brush('#553830',x-33,62,68,4)
   brush('#d99e53',x+39,4,6,126)
   brush('#61382a',x+46,6,8,130)
   if(j%3!==0)continue
   brush('#ac8154',x,0,2,42)
   for(let n=0;n<8;n++){
      let X=x+cos(n*PI/4)*34,y=36+14*sin(n*PI/4)
      oval('#f3a53a50',X,y,21,18);oval('#f7ba65',X,y,9,7);oval('#fff5cf',X,y,5,5)
   }
 }
 for(let j=0;j<40;j++){
   let x=rnd()*756,y=85+rnd()*42
   oval(j%4?'#231b1d':'#942826',x,y+21,13,25)
   oval('#362122',x,y,8,11);oval('#de9864',x+2,y+3,5,8)
 }
 for(let j=0;j<5;j++){
   let x=j*182-18,y=172+rnd()*43
   oval('#f0d1b0',x,y,103,24)
   for(let h=0;h<13;h++)oval(h%2?'#452132':'#cca374',x+rnd()*160-80,y-10+rnd()*17,8,4)
 }
 function guest(x,y,s,turn,color,hat){
   c.save();c.translate(x,y);c.scale(s*turn,s)
   oval(color,0,108,54,88,.1);oval('#9f513330',-21,104,24,71,.12)
   oval('#f0baa0',11,45,12,26,.14)
   if(hat){
     oval('#f8dfb5',9,89,11,55,.29)
     oval('#251c20',11,60,12,7);oval('#a87855',19,60,6,3)
   }
   oval('#2c1b19',-3,8,26,34,-.4);oval('#9d5135',7,18,21,27,-.4)
   oval('#e9aa7a',13,22,16,24,-.4);oval('#ffe1b9',22,23,7,12,.15)
   oval('#ffce94',29,25,4,4);oval('#361924',18,19,5,1.8)
   oval('#8f271f',25,34,5,2);oval('#6d4128',-3,7,11,18,.42)
   oval('#e7c577',-7,33,3.6,7.6)
   if(hat){
      oval('#17191f',4,-6,41,7,.11);brush('#1b1c20',-22,-39,50,33)
      brush('#4a3530',-18,-37,5,26)
   }else{
      oval(color,-5,-12,41,23,.21);oval('#b7743b',-14,-14,16,4)
      for(let j=0;j<12;j++)oval('#f5c786',23-j*3,53+j*1.39,1.6,2.1)
   }
   oval(color,23,109,49,14,-.23)
   oval('#dc875b',66,98,19,7,-.29)
   brush('#ffcb93',76,68,1.7,37);oval('#e2c496',76,69,13,7)
   oval('#92292a',76,66,10,4);oval('#f8d9b8',84,65,2,3)
   c.restore()
 }
 for(const g of [[94,101,.8,1,'#192020',1],[244,118,.8,-1,'#235066'],[348,74,.83,1,'#872622'],[503,91,.76,-1,'#221e22',1],[681,84,.85,-1,'#dc9938']])guest(...g)
 oval('#f9dbbe',401,303,335,94)
 for(let j=0;j<28;j++){
   const x=140+rnd()*540,y=246+rnd()*99
   oval(j%2?'#a56935':'#674137',x,y,rnd()*24+6,6)
   oval('#fff3d1',x+3,y-4,10,3)
 }
 for(const g of [[14,172,1.25,1,'#722127'],[158,197,1.18,1,'#17202e',1],[398,181,1.14,-1,'#9c241d'],[555,186,1.17,-1,'#18212a',1],[732,156,1.44,-1,'#345864']])guest(...g)
 yield
 for(let j=0;j<2800;j++){
    oval(['#f6d29457','#6416114a','#fbefd244','#28162050'][j%4],rnd()*768,rnd()*320,rnd()*3.15+.4,1+rnd()*1.1,rnd()*3)
    if(j%240===239)yield
 }
 c.restore()
 // Beaver Street menus in two slim hinged bronze cases.
 for(let i of [1,2]){
   room(i)
   brush(fade(0,0,384,180,'#f8ebd1','#dbc798','#f9edcf'),0,0,384,320)
   for(let u of [6,9,16])keyline(u,u,384-u*2,320-u*2,'#745735',1.22)
   write('DELMONICO’S',192,46,32,'#311d1b',284)
   write('5 6    B E A V E R    S T R E E T',192,72,10,'#61432d',268)
   brush('#775232',52,86,280,1)
   const menu=i===1?['FIRST COURSE','Lobster Newburg','Eastern Oysters','Crab Cocktail','FROM THE SEA','Market Fish','Dover Sole']:['HOUSE SPECIALTIES','Delmonico Steak','Prime Filet Mignon','Lamb Chops','DESSERTS','Baked Alaska','Crème Brûlée']
   for(let j=0;j<menu.length;j++){
     const head=j%4===0,y=106+25*j
     write(menu[j],192,y,head?13:16,head?'#9e5b29':'#312620',319)
     if(!head)for(let u of S)brush('#b39160',187+u*134,y,12,1)
   }
   write('E S T .    1 8 3 7',192,287,10,'#804924',240)
   c.restore()
   yield
 }
 room(3)
 brush(fade(0,0,0,136,'#120c08','#622a13','#74361d','#58220e','#1a0e0c'),0,0,1024,136)
 for(let j=0;j<650;j++){
    brush(j%3?'#19090434':'#ffe28628',rnd()*1020,rnd()*136,5+rnd()*46,.45+rnd())
 }
 for(let u of [3,9,13])keyline(u,u,1024-u*2,136-u*2,u===3?'#653518':'#eaad54',u===9?2:1)
 const gold=fade(0,20,0,108,'#865022','#ffd47c','#ffefb2','#d59645','#db9943','#fff2ae')
 for(let [y,m] of [[76,'#190701'],[73,'#70381b'],[70,gold]])write('DELMONICO’S',512,y,114,m,874)
 for(let u of S){
   let x=512+u*466
   for(let j=-3;j<=3;j++)oval(gold,x+sin(j*.6)*12,68+cos(j*.7)*21,4,14,-j*.6)
 }
 c.restore()
 room(4)
 brush(fade(0,0,0,110,'#4b1119','#872529','#982225','#80161f'),0,0,1024,112)
 for(let j=0;j<32;j++){
    let x=16+32*j
    brush('#f1b15a31',x,0,2,112)
    brush('#33041141',x+2,0,2,112)
 }
 for(let y of [8,94,101])brush('#e8ad6c',0,y,1024,2)
 write('D E L M O N I C O ’ S',512,56,76,'#ffdd9a',724)
 c.restore()
 yield
 room(9)
 brush('#efece1',0,0,180,180)
 oval('#b4231b',90,90,84,84)
 brush('#eeeadd',24,75,132,29)
 write('DO NOT',90,52,24,'#f9f6ee',110,'Arial')
 write('ENTER',90,128,25,'#f9f6ee',108,'Arial')
 c.restore()
 room(5)
 c.scale(.811,1)
 // Mirror backing and the reflections of bottles beyond the shelf rim.
 brush(fade(0,0,0,180,'#ffcf6e','#a88660','#52392c','#211f21'),0,0,1024,180)
 for(let i=0;i<40;i++){
    let x=(i+.5)*25.62,w=rnd()*8+14,h=48+rnd()*53
    let hue=['#1d3021','#4a1709','#652917','#141421','#273b30'][i%5]
    brush(hue,x-4,180-h-39,8,48)
    oval(hue,x,179-h,w*.5,11)
    brush(hue,x-w*.5,179-h,w,h+1)
    brush(i%3?'#dfbf8a':'#7c4b24',x-4.4,180-h-40,9,8)
    brush(i%2?'#ac762a':'#e0bf99',x-7,151-h*.38,14,31)
    brush('#ffcf9951',x-w*.37,180-h,3,h-4)
    for(let j=0;j<4;j++)brush('#38170a',x-4.5,156-h*.38+j*4,10,1.5)
 }
 for(let i=0;i<14;i++){
   let x=rnd()*1024
   brush('#fae38a1b',x,0,4+rnd()*34,180)
   oval('#ffeda246',x,rnd()*140,25,23)
 }
 c.restore()
 room(6)
 // Carved cherry rail, also used on the fold-back entrance leaves.
 brush(fade(0,0,0,256,'#36120c','#733620','#391810','#1f0807'),0,0,1024,256)
 for(let j=0;j<360;j++)brush(j%2?'#26060232':'#e584292d',rnd()*1024,rnd()*256,34+rnd()*280,rnd()+.4)
 for(let n=0;n<3;n++){
   let x=16+n*335
   for(let j=0;j<6;j++)keyline(x+j*4,16+j*4,315-j*8,224-j*8,['#291007','#a96b3b','#421b10','#72381d','#381611','#c28a54'][j],4.5)
   let X=x+157
   for(let a=0;a<PI*2;a+=PI/7)oval('#8f4f25',X+34*cos(a),128+34*sin(a),25,7,a)
   for(let a=0;a<PI*2;a+=PI/7)oval('#461b09',X+34*cos(a),132+34*sin(a),22,4,a)
   oval('#ac6e2f',X,128,11,11)
 }
 c.restore()
 yield
 room(7)
 // Plaster coffer with octagonal bead, leaves, dentils, four florets
 // and overlapping mouldings. Real beams cast shadow across the panel.
 brush('#c4a27b',0,0,504,504)
 for(let i=0;i<7;i++){
    let u=12+i*7
    keyline(u,u,504-u*2,504-u*2,['#836546','#d6bc94','#ead5aa','#ac7b46','#7c5935','#f7dfb4','#b49a74'][i],8)
 }
 brush('#fbecd1',56,56,392,392)
 for(let j=0;j<4;j++){
   c.save();c.translate(252,252);c.rotate(j*H)
   for(let n=-9;n<=9;n++){
     brush('#86623d',n*23-6,201,15,13)
     brush('#fae6b8',n*23-8,198,15,13)
   }
   for(let n=0;n<24;n++){
     let a=n*PI/12,x=144+cos(a)*31,y=144+sin(a)*31
     oval('#965426',x,y,21,8,a)
     oval('#ecbb71',x+2,y-2,19,5,a)
   }
   for(let r of [19,15,9])oval(r===15?'#eec784':'#935c2a',144,144,r,r)
   c.restore()
 }
 for(let r of [178,169,164,152,146,132,118,87,74,64])oval(r%2?'#9f7756':'#ecd3a2',252,252,r,r)
 for(let i=0;i<56;i++){
   let a=i*PI/28,x=252+sin(a)*146,y=252+cos(a)*146
   oval('#9e6334',x,y,12,5,H-a-.39)
   oval('#f9e1a4',x+1,y-1.5,11,4,H-a-.39)
   oval('#b8905c',252+sin(a)*114,252+cos(a)*114,4.6,4.6)
 }
 for(let i=0;i<18;i++){
   let a=i*PI/9
   oval('#ae7132',252+sin(a)*59,252+cos(a)*59,49,10,H-a)
   oval('#e8c692',252+sin(a)*58,252+cos(a)*58,44,6,H-a)
 }
 for(let r of [36,33,27,23,15,9])oval(r%3===0?'#e8bf80':'#916036',252,252,r,r)
 c.restore()
 yield
 room(8)
 brush('#381e1c',0,0,504,188)
 for(let i=0;i<7;i++){
   for(let j=0;j<16;j++){
     const x=j*36+(i%2)*18
     c.save();c.translate(x,28*i);c.rotate(PI*.25)
     keyline(-12,-12,24,24,'#b985433b',1.6);c.restore()
   }
 }
 for(let i of [8,16,19])keyline(i,i,504-i*2,188-i*2,'#ad8657',i===8?4:1)
 write('DELMONICO’S',252,79,57,'#efc88a',423)
 write('N E W   Y O R K   •   1 8 3 7',252,129,17,'#deb273',408)
 c.restore()
}
function diningPrint(t,m){
 const {k,T}=t
 const plane=new T.PlaneGeometry(1,1),uv=plane.attributes.uv.array
 const M=new T.Matrix4(),v=new T.Vector3(),e=new T.Euler()
 return (i,x,y,z,w,h,a=0,r=0,lo=0,hi=1)=>{
   const [X,Y,W,H]=deliRects[i],u=(X+2+(W-4)*lo)/1536,U=(X+2+(W-4)*hi)/1536,s=1-(Y+2)/1024,S=1-(Y+H-2)/1024
   uv.set([u,s,U,s,u,S,U,S])
   k.add(plane,m,M.makeRotationFromEuler(e.set(r,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
 }
}
// Polished plank reception floor. Elliptical warm highlights line up
// with the heights and spacing of the three real chandelier clusters.
function diningFloor(k,map){
 const mat=new k.T.MeshStandardMaterial({map,roughness:.45})
 mat.customProgramCacheKey=()=>k.eco?'BeaverOak1E':'BeaverOak1'
 mat.onBeforeCompile=s=>{
   const oak=window.CityParquet?.(k)
   if(!oak)return
   Object.assign(s.uniforms,oak.uniforms)
   s.fragmentShader=`uniform sampler2D oakColor;
     uniform vec2 oakReady;
     ${k.eco?'':'uniform sampler2D oakNormal;'}
   `+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 dlSite=vMapUv/.541;
     vec2 dlBoard=dlSite.yx*vec2(-1.,1.)/2.03;
     vec2 dlTone=vec2(0.);
     ${k.eco?'':'dlTone=(texture2D(oakNormal,dlBoard).xy-.5)*2.*oakReady.y;'}
     vec3 dlWood=texture2D(oakColor,dlBoard).rgb;
     diffuseColor.rgb=mix(diffuseColor.rgb,dlWood*vec3(.68,.51,.39),oakReady.x);
     vec2 dlToCam=(vec4(vViewPosition,0.)*viewMatrix).xz;
     const vec2 dlNorth=vec2(-.908303,.418318);
     vec2 dlCam=vec2(dot(dlNorth*vec2(1.,-1.),dlToCam),dot(dlNorth.yx,dlToCam));
     float dlDist=(vec4(vViewPosition,0.)*viewMatrix).y;
     vec2 dlRay=dlSite-dlCam*3.074/max(.51,dlDist)+dlTone.yx*.661;
     float dlSpot=0.,dlHull=0.;
     for(int n=0;n<3;n++){
       vec2 lamp=vec2(0.,-1.024-5.334*float(n));
       vec2 d=(dlRay-lamp)*vec2(.84,.35);
       vec2 a=(dlSite-lamp)*vec2(.87,.74);
       dlSpot+=.174/(1.+dot(d,d)*1.47);
       dlHull+=.287/(1.+dot(a,a)*.137);
     }
     float dlGlance=1.-smoothstep(1.36,3.9,abs(dlRay.x));
     vec2 dlWindow=vec2(abs(dlSite.x)-3.88+.415*dlSite.y,fract(dlSite.y/3.4)-.5);
     float dlBleed=.117*exp(-dlWindow.x*dlWindow.x*.215)*(1.027-dlWindow.y*dlWindow.y*1.97);
     totalEmissiveRadiance+=diffuseColor.rgb*(dlHull+dlBleed*vec3(.92,.98,1.19));
     totalEmissiveRadiance+=vec3(.88,.673,.434)*(dlSpot*.78+.018*dlGlance)*oakReady.x;
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 dlRip=dlNorth.yx*vec2(-1.,1.)*dlTone.x+dlNorth*dlTone.y;
     normal=normalize(normal+mat3(viewMatrix)*vec3(dlRip.x,0.,dlRip.y)*.389);
   `)
 }
 return mat
}
function diningFinishes(k){
 if(k.shared.downtownDining)return k.shared.downtownDining
 const rnd=k.rng(4119)
 const T=k.T
 const map=k.tex(256,256,c=>{
   c.fillStyle='#493d38';c.fillRect(0,0,256,256)
   for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
      c.save();c.translate(i*32,j*32);c.rotate(PI/4)
      c.fillStyle='#927356';c.fillRect(-10,-10,20,20)
      c.fillStyle='#222a33';c.fillRect(-8,-8,16,16)
      c.fillStyle='#9e8154';c.fillRect(-4,-4,8,8)
      c.restore()
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.541,.541)
 const art=k.paintSteps(1536,1024,c=>restaurantArt(c,rnd),true)
 const paint=(color,emissive,roughness=.66)=>new T.MeshStandardMaterial({color,emissive,roughness})
 const glass=new T.MeshStandardMaterial({color:0xabc3c7,transparent:true,opacity:.28,roughness:.12,depthWrite:false,side:T.DoubleSide})
 glass.forceSinglePass=true
 const m={
   rug:diningFloor(k,map),
   art:new T.MeshStandardMaterial({map:art,emissiveMap:art,emissive:0xb8976a,roughness:.48}),
   cream:paint(0xe7d9bc,0x7d6755),pane:k.finish('glass'),glass,
   linen:paint(0xf3eee3,0x9e856c),plaster:paint(0xffe6bd,0xb48758),
   light:new T.MeshBasicMaterial({color:0xffeab7}),
   bar:paint(0x85402a,0x4a210e,.38),oak:paint(0x512a1d,0x341507,.33),
   velvet:paint(0x263847,0x121924,.81)
 }
 k.phases(function diningReady(){k.shared.downtownDining=m})
 return m
}
// LP-1944, pp. 5 and 14. The two smaller salvaged columns are
// inside the later Corinthian portico. Keep the paired entry leaves
// open and the spiral topiary either side of the live walking route.
function diningEntry(t,m){
 diningCorner(t,m)
 const {k,T,R,B,P,G,oval,slab,disc,col,near,fine,quad,arch}=t
 const {cursor,glass,light,oak,bar,patina,burnish,brown,shadow,cream,print,stage}=m
 const stain=0x612c20,flame=0xdfa15c,blush=0xb78668,stone=k.finish('brownstone')
 const N=24
 // Construct four finite curved treads, not full cylinders through the
 // dining room. Each tread has its own edge, concave toe and radial joints.
 for(let n=0;n<4;n++){
   const r=[5.633,5.207,4.801,4.399][n],u=[5.205,4.799,4.397,3.24][n]
   const y=.153*(n+1)-(n===3?.004:0),h=n===0?.301:.156
   const p=(i,d,v=y)=>{let x=2.547*(i*2/N-1);return [x,v,n===3&&d===u?2.738:sqrt(d*d-x*x)]}
   for(let j=0;j<N;j++){
     const a=p(j,r),b=p(j+1,r),d=p(j,u),e=p(j+1,u)
     quad(a,b,e,d,brown,true)
     quad(p(j,r,y-h),p(j+1,r,y-h),b,a,n%2?patina:stone)
     if(near){
       quad(p(j,r+.007,y-.039),p(j+1,r+.007,y-.039),p(j+1,r+.007,y-.009),p(j,r+.007,y-.009),blush)
       if(j%4===2)quad(p(j-.029,r,y+.002),p(j+.029,r,y+.002),p(j+.033,u,y+.002),p(j-.033,u,y+.002),shadow)
     }
   }
   for(let s of S){
      const j=s>0?N:0,a=p(j,r),d=p(j,u)
      const b=[a[0],-.198,a[2]],e=[d[0],-.198,d[2]]
      if(s>0)quad(b,e,d,a,stone);else quad(e,b,a,d,stone)
   }
 }
 // Broad frieze with following gilt sign and the balcony's turned stone.
 // The canopy runs around the outside only. Its soffit terminates
 // against the masonry instead of piercing the dining room ceiling.
 for(let i=-16;i<16;i++){
   const p=(j,r,y)=>[sin(.071*j)*r,y,cos(.071*j)*r]
   quad(p(i,4.742,4.663),p(i+1,4.742,4.663),p(i+1,4.742,4.893),p(i,4.742,4.893),brown)
   quad(p(i,3.246,4.663),p(i+1,3.246,4.663),p(i+1,4.742,4.663),p(i,4.742,4.663),brown,true)
 }
 disc(0,0,4.886,4.927,.548,stone,64)
 disc(0,0,5.413,5.037,.133,patina,64)
 disc(0,0,5.523,4.919,.148,brown,64)
 disc(0,0,6.552,4.822,.155,patina,48)
 for(let j=-10;j<10;j++){
    const a=(j+.5)*.052,r=4.966
    print(3,r*sin(a),5.164,r*cos(a),2*r*Math.tan(.026)+.0005,.462,a,0,(j+10)/20,(j+11)/20)
 }
 for(let j=-15;j<=15;j++){
    const a=j*.071,x=4.749*sin(a),z=4.749*cos(a)
    disc(x,z,5.658,.092,.23,patina,7,.77)
    disc(x,z,5.883,.137,.265,brown,8,.55)
    col(x,z,6.142,6.55,.066,brown,7)
    if(near){
      disc(x,z,6.411,.064,.147,patina,7,1.998)
      B(x,5.704,z,.241,.091,.218,blush,a)
      B(x,4.826,z,.108,.116,.284,patina,a)
    }
 }
 if(near){
   disc(0,0,4.778,4.866,.061,patina,64)
   disc(0,0,4.849,4.965,.058,brown,64)
   disc(0,0,5.392,4.982,.04,brown,64)
   disc(0,0,6.495,4.845,.069,brown,58)
   disc(0,0,6.689,4.877,.047,brown,58)
 }
 B(0,4.371,3.073,3.357,1.224,1.251,brown)
 B(0,4.073,3.624,2.651,.458,.378,stone)
 B(0,4.341,3.541,3.11,.119,.698,cream)
 B(0,3.81,3.529,2.884,.091,.597,patina)
 print(3,0,4.084,3.819,2.516,.303)
 B(0,3.64,3.048,2.291,.337,.237,oak)
 P(0,3.649,3.175,2.134,.217,glass)
 B(0,3.434,3.121,2.253,.11,.274,oak)
 B(0,3.49,3.227,2.293,.036,.09,burnish)
 if(near){
   print(8,0,.619,3.597,1.81,.828,0,-H)
   P(0,.617,3.614,2.088,.858,0x281b14,0,-H)
   B(0,.624,3.076,2.011,.022,.072,burnish)
   for(let i=-8;i<=8;i++){
      oval(i*.156,4.267,3.826,.038,.051,.036,cream,true)
      if(i%2===0)oval(i*.118,3.643,3.189,.053,.071,.012,gilt,true)
   }
 }
 for(let s of S)stage(function entranceSide(){
    B(s*2.519,2.345,2.058,1.943,5.582,1.889,brown,-s*.446)
    B(s*1.263,2.473,3.06,.219,3.734,.622,oak)
    B(s*1.119,2.152,3.214,.213,3.133,.341,bar)
    B(s*1.107,2.149,3.397,.053,3.131,.069,burnish)
    if(near){
      G(s*2.519,0,2.058,-s*.446,()=>{
        for(let j=0;j<7;j++)B(-s*.002,.636+j*.571,.952,1.889,.027,.036,shadow)
        B(s*.205,2.163,.996,1.013,1.248,.122,stone)
        B(s*.205,2.163,1.059,.933,1.177,.091,burnish)
        for(let j=0;j<2;j++)print(1+j,s*.205,2.163+(.5-j)*.507,1.114,.803,.488)
        B(s*.205,2.757,1.127,.977,.093,.158,stain)
        B(s*.205,2.704,1.176,.837,.033,.041,light)
        B(s*.205,1.52,1.106,1.131,.093,.282,patina)
      })
      for(let j=0;j<22;j++)oval(s*1.177,.853+.122*j,3.383,.031,.043,.038,gilt,true)
    }
    // Aesthetic-period handles on each leaf. Give the etched center a
    // true opening, and show the wood-panel reveals on the inside too.
    G(s*1.108,0,2.413,-s*H,()=>{
      B(0,.958,0,1.246,.704,.153,bar)
      B(0,3.192,0,1.246,.439,.153,bar)
      for(let q of S){
        B(q*.581,2.062,0,.158,2.788,.156,oak)
        B(q*.498,2.136,0,.043,1.81,.193,burnish)
      }
      if(!near)return
      P(0,2.129,0,1.005,1.776,glass)
      print(6,0,.994,.082,1.012,.488)
      print(3,0,3.166,.084,1.032,.158)
      for(let y of [1.284,2.982])B(0,y,0,1.108,.038,.197,burnish)
      for(let q of S)for(let j=0;j<2;j++){
        let u=q*(.319+j*.052)
        B(u,2.133,.009,.007,1.316,.009,cream)
        B(0,2.133+q*(.624+.04*j),.009,.774,.008,.009,cream)
      }
      const x=-.41*s
      for(let y of [1.586,1.984]){
        R(x,y,.026,x,y,.139,.032,brass,7)
        oval(x,y,.086,.072,.069,.044,burnish,true)
      }
      col(x,.136,1.542,2.031,.027,burnish,9)
      col(x,.136,1.646,1.922,.031,stain,9)
    })
    for(let j=0;j<2;j++){
       const u=s*(j?1.548:1.876),z=j?3.166:4.029,height=j?4.303:4.691,r=j?.138:.21
       col(u,z,.465,height,r,brown,18)
       disc(u,z,.405,r*1.83,.249,stone,16)
       disc(u,z,.649,r*1.526,.091,patina,16)
       disc(u,z,.736,r*1.309,.129,brown,14,.706)
       disc(u,z,height-.452,r*1.203,.229,brown,16,1.35)
       disc(u,z,height-.231,r*1.701,.161,patina,16)
       B(u,height-.044,z,r*3.38,.137,r*3.38,blush)
       if(near){
          for(let y of [.88,height-.543,height-.48])disc(u,z,y,r*1.094,.045,patina,14)
          for(let n=0;n<10;n++){
             const a=n*PI/5
             oval(u+sin(a)*r*1.253,height-.367,z+cos(a)*r*1.253,r*.27,.153,r*.323,patina,true,a)
             oval(u+sin(a)*r*1.504,height-.242,z+cos(a)*r*1.504,r*.253,.081,r*.233,brown,true,a)
          }
          if(!j)for(let n=0;n<14;n++){
            const a=n*PI/7
            col(u+sin(a)*r*.985,z+cos(a)*r*.985,.921,height-.517,.013,blush,4)
          }
       }
    }
    disc(s*1.006,4.224,4.624,.103,.061,light)
    if(!near)return
    entranceLamp(t,m,s*2.351,3.869,.459)
    const x=1.364*s,z=4.072
    disc(x,z,.594,.174,.477,stone,14,1.612)
    disc(x,z,.633,.181,.051,patina,14,1.091)
    disc(x,z,1.042,.299,.119,patina,16)
    disc(x,z,1.145,.284,.029,0x352512,12)
    for(let y of [1.071,1.131])disc(x,z,y,.302,.014,brass,15)
    col(x,z,1.152,2.351,.036,wood)
    topiary(t,m,x,z)
    window.CityBotanicals?.(k)?.spray(4,x,1.132,z,.596,.431,s*.49,3,0xbdd49d)
 })
}
// 30-inch R5-1 plates in the approach photograph. DOT work orders
// report the intersection point for several poles. Set the two posts
// back from their actual curb edges, keeping a clear path by the stoop.
function diningCorner(t,m){
 const {B,P,R,col,disc,G,near,fine}=t
 if(!near)return
 const {print}=m
 for(const [x,z,a] of [[3.874,3.561,-.451],[-5.548,4.131,.41]])G(x,0,z,a,()=>{
   const green=0x384a43
   B(0,1.479,0,.071,3.015,.042,green)
   B(0,1.421,-.029,.029,2.884,.029,iron)
   for(let s of S){
      B(s*.026,1.355,.027,.009,2.805,.013,0x51645b)
      B(0,2.648+.264*s,.054,.096,.044,.071,steel)
   }
   if(fine){
      for(let j=1;j<38;j++)P(0,.056*j,.024,.016,.01,coal)
      B(.002,.172,.025,.075,.024,.02,steel)
      B(.002,.981,.025,.077,.102,.019,0xb1b0a3)
      B(.002,.967,.037,.043,.018,.004,0x515654)
   }
   B(0,2.631,.087,.767,.768,.022,steel)
   print(9,0,2.631,.103,.761,.762)
   for(let s of S)B(0,2.631+s*.322,.11,.026,.027,.009,tin)
   disc(0,0,-.021,.133,.064,slate,8,.82)
 })
 // Flush cellar vent and circular service cover under the entry signs.
 G(-3.974,.002,2.229,-1.187,()=>{
   B(0,-.011,0,.966,.036,.501,iron)
   B(0,.008,0,.909,.006,.426,coal)
   for(let j=-9;j<=9;j++)B(j*.046,.013,0,.011,.008,.39,slate)
 })
 G(-1.813,0,6.487,1.497,()=>{
   disc(0,0,-.027,.349,.037,0x302f2a,24)
   disc(0,0,.007,.311,.009,0x4f4c42,24)
   for(let j=-6;j<=6;j++){
      const x=.044*j,w=sqrt(.078-x*x)*2
      B(x,.016,0,.009,.007,w,0x695e4e)
      if(!(j%2))B(0,.016,x,w,.007,.009,0x514c42)
   }
   for(let s of S)B(0,.018,s*.207,.092,.009,.026,coal)
 })
}
function entranceLamp(t,m,x,z,y){
 const {B,R,col,oval,disc}=t,{burnish,light}=m
 const black=0x242222
 disc(x,z,y-.009,.162,.158,black,10,.84)
 disc(x,z,y+.147,.112,.356,black,9,.685)
 disc(x,z,y+.488,.098,.052,burnish,9,.78)
 col(x,z,y+.529,y+1.932,.042,black)
 for(let h of [.55,.641,1.81,1.929])disc(x,z,y+h,.061,.043,black,8)
 disc(x,z,y+1.933,.064,.117,black,8,2.23)
 disc(x,z,y+2.033,.159,.047,burnish,8)
 disc(x,z,y+2.063,.106,.409,light,6,1.372)
 for(let j=0;j<6;j++){
   let a=j*PI/3,u=sin(a),v=cos(a)
   R(x+u*.127,y+2.061,z+v*.127,x+u*.17,y+2.479,z+v*.17,.014,black,4)
 }
 disc(x,z,y+2.464,.188,.04,black,8,1.117)
 disc(x,z,y+2.496,.222,.177,black,8,.262)
 oval(x,y+2.712,z,.047,.061,.047,burnish,true)
}
function topiary(t,m,x,z){
 const {T,k,oval}=t,rnd=m.cursor
 const p=[],colors=[],ix=[]
 const color=new T.Color()
 // Twisted clipped boxwood. A dark inner mass carries small tinted leaf
 // pairs at varying angles instead of large intersecting green spheres.
 for(let i=0;i<26;i++){
    const f=i/25,a=f*18.236,r=.165*(1-f*.891)
    oval(x+r*sin(a),1.342+1.249*f,z+r*cos(a),.167-f*.051,.139,.167-f*.051,[0x223a17,0x32481a,0x233918][i%3],true,a)
 }
 for(let i=0;i<(t.fine?450:190);i++){
    let f=rnd(),a=f*18.236,r=.165*(1-f*.891)
    let phi=rnd()*PI*2,turn=rnd()*2-1,rad=sqrt(1-turn*turn)
    let nx=sin(phi)*rad,nz=cos(phi)*rad
    let cx=x+sin(a)*r+nx*(.183-f*.051),cz=z+cos(a)*r+nz*(.183-f*.051),y=1.342+1.249*f+.152*turn
    const w=.016+.019*rnd(),h=.027+.03*rnd(),dx=cos(phi)*w,dz=-sin(phi)*w
    const b=p.length/3
    p.push(cx-dx,y,cz-dz,cx+nx*.035,y-h,cz+nz*.035,cx+dx,y,cz+dz,cx+nx*.021,y+h,cz+nz*.021)
    color.set([0x506b26,0x465d21,0x698436,0x34561c,0x5a7627][floor(rnd()*5)])
    color.multiplyScalar(.72+.31*turn+.128*f)
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b)
    ix.push(b,b+1,b+2,b,b+2,b+3)
 }
 const g=new T.BufferGeometry()
 for(const [key,data] of [['position',p],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(ix);g.computeVertexNormals();k.add(g,k.pigments)
}
function restaurant(t,b){
 const {k,T,R,B,P,G,oval,slab,disc,col,arch,label,near,fine,far}=t
 const {rug,cream,pane,linen,plaster,light,bar,oak,velvet,glass,art}=far?{cream:pale,pane:ink,light:gilt}:diningFinishes(k)
 const brick=far?red:k.finish('redbrick'),brown=far?0x926749:k.finish('sandstone'),warm=0xb57c51,shadow=0x613e2d,
   sandstone=0xa16d4a,redClay=0xba8059,oxide=0x82382e,burgundy=0x681722,charcoal=0x2e2725
 const cursor=k.rng(18137),print=far?()=>{}:diningPrint(t,art)
 const patina=far?warm:k.finish('terracotta'),burnish=far?gilt:k.finish('brass'),shop=near?k.finish('shopglass'):pane
 const stage=(!far&&k.phases)||((...jobs)=>jobs.forEach(fn=>fn()))
 G(b.x,0,b.z,delA,()=>{
    slab(delPoly,32.189,slate)
    slab(delPoly,.612,near?rug:dust)
    for(let i=0;i<delPoly.length;i++)stage(function restaurantFace(){
       const [x,z]=delPoly[i],[a,d]=delPoly[(i+1)%delPoly.length],l=hypot(a-x,d-z)
       G((x+a)/2,0,(z+d)/2,atan2(z-d,a-x),()=>{
          const curve=i>=1&&i<=6
          const side=i===0||i===7,wall=!side&&!curve
          if(!far&&!wall){
            B(0,21.068,-.23,l+.151,22.158,.468,brick)
            B(0,7.631,-.231,l+.135,5.015,.474,brown)
            if(near){
              for(let y of [5.853,6.518,7.176,7.847,8.502,9.167])P(0,y,.011,l,.014,shadow)
              if(curve){
                const edge=-l*.5+.024
                B(edge,8.126,.078,.151,3.357,.19,patina)
                B(edge,9.637,.088,.292,.243,.271,brown)
                for(let y of [16.867,23.417]){
                   B(edge,y-3.341,.087,.178,6.618,.146,patina)
                   B(edge,y-.232,.169,.318,.264,.326,patina)
                }
              }
            }
          }else B(0,18.641,-.23,l+.151,27.012,.468,brick)
          if(wall)B(0,2.368,-.226,l+.189,5.662,.469,brick)
          if(far&&!wall)B(0,2.398,-.226,l+.057,5.648,.484,brown)
          if(!curve&&!far){
             // Chamfered restaurant windows behind salmon awnings.
             if(side){
               const n=i===0?8:5,w=l/n
               for(let j=0;j<n;j++){
                 let x=(j+.5-n*.5)*w
                 const office=i===7&&j===n-1
                 B(x,.362,-.186,w-.003,1.516,.47,brown)
                 B(x,4.797,-.184,w-.006,.912,.468,brown)
                 for(let s of S){
                    B(x+s*(w*.5-.157),2.663,-.176,.319,3.986,.549,brown)
                    B(x+s*(w*.5-.164),1.123,-.118,.341,.361,.661,warm)
                 }
                 const lit=near&&!office&&(i===7||j>2)
                 if(lit){
                    P(x,2.718,-.184,w-.544,3.36,shop)
                    P(x,2.718,-.196,w-.544,3.36,glass,PI)
                 }else B(x,2.714,-.251,w-.49,3.371,.099,pane)
                 B(x,3.482,-.128,w-.524,.086,.148,burnish)
                 for(let s of S){
                   B(x+s*w*.135,2.681,-.199,.064,3.493,.138,burnish)
                   B(x+s*(w*.5-.364),2.668,-.146,.085,3.496,.217,oak)
                 }
                 if(office){
                    arch(x,3.129,.25,1.068,brown,PI,.487,.29,16)
                    B(x,3.587,.712,w-.49,.408,1.459,burgundy)
                    label(19,x,3.579,1.456,w-.527,.291)
                 }else{
                    const W=w-.389
                    B(x,3.966,.705,W,.052,1.745,burgundy,0,.707)
                    B(x,3.286,1.356,W+.011,.252,.076,burgundy)
                    if(near){
                       // Stitched oxblood valance and the collapsible rods.
                       if(j%2===1)print(4,x,3.278,1.399,W,.231)
                       for(let s of S){
                         let u=x+s*(W*.5-.039)
                         R(u,2.828,.143,u,3.428,1.358,.021,brass,5)
                         R(u,4.531,.081,u,3.436,1.348,.019,brass,5)
                         B(u,2.837,.046,.071,.162,.239,iron)
                         B(u,3.961,.728,.023,.017,1.726,gilt,0,.707)
                       }
                       B(x,3.178,1.394,W+.014,.016,.022,gilt)
                       B(x,3.151,1.369,W+.016,.044,.058,burgundy)
                       B(x,1.167,-.027,w-.453,.176,.526,patina)
                       B(x,1.059,-.048,w-.501,.049,.382,shadow)
                       for(let n=0;n<6;n++){
                         const X=x+((n+.5)/6-.5)*W
                         B(X,3.87,.823,.009,.026,1.424,sandstone,0,.707)
                       }
                    }else if(j%2===1)label(17,x,3.276,1.421,w-.681,.189)
                 }
                 if(near){
                    B(x,1.094,-.45,w-.043,.968,.254,oak)
                    B(x,1.611,-.508,w-.018,.117,.343,bar)
                    B(x,1.679,-.511,w-.02,.017,.339,burnish)
                    B(x,.732,-.563,w-.017,.176,.184,bar)
                    print(6,x,1.151,-.592,w-.573,.638,PI)
                    for(let s of S){
                        const X=x+s*(w*.5-.187)
                        B(X,2.768,-.504,.315,4.241,.342,oak)
                        B(X,2.84,-.704,.074,3.11,.073,burnish)
                        if(!lit)continue
                        // Five sections gather a pair of velvet curtains at
                        // each gold cord, with enough depth to catch light.
                        const pos=[],ix=[]
                        let row=0
                        for(let [y,spread] of [[1.638,.51],[2.373,.186],[2.545,.202],[3.044,.455],[4.347,.791]]){
                          for(let n=0;n<9;n++){
                             const u=x+s*(w*.5-.224-spread*n/8)
                             pos.push(u,y,-.494-.044*sin(n*2.21)-.09*spread)
                             if(n&&row){
                               let t=row*9+n
                               if(s>0)ix.push(t-10,t-9,t,t-10,t,t-1)
                               else ix.push(t-10,t,t-9,t-10,t-1,t)
                             }
                          }
                          row++
                        }
                        const g=new T.BufferGeometry()
                        g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
                        g.setIndex(ix);g.computeVertexNormals();k.add(g,velvet)
                        B(X-s*.145,2.421,-.573,.281,.081,.133,burnish)
                        R(X-s*.224,2.403,-.594,X-s*.276,2.161,-.601,.012,gilt,5)
                        if(fine)disc(X-s*.276,-.601,2.048,.034,.117,gilt,6,.34)
                    }
                    B(x,4.529,-.423,w-.027,.353,.423,oak)
                    B(x,4.313,-.48,w-.142,.144,.381,bar)
                    B(x,4.204,-.488,w-.394,.076,.289,burnish)
                    if(!lit)print(6,x,2.921,-.486,w-.632,2.414,PI)
                    if(lit){
                       B(x,3.785,-.348,w-.823,.106,.221,oak)
                       for(let s of S)B(x+s*.128*w,3.899,-.309,.048,.678,.167,oak)
                    }
                 }
               }
             }
          }
          const n=curve?1:max(1,round(l/(wall?3.62:2.857)))
          const w=l/n
          for(let [y,h,d,m] of [[5.172,.317,.384,shadow],[5.443,.222,.434,redClay],[9.884,.396,.417,warm],[10.215,.149,.544,redClay],[26.844,.373,.349,warm],[30.84,.508,.534,shadow],[31.279,.384,.714,sandstone],[31.643,.269,.844,redClay],[32.114,.326,.408,shadow]])B(0,y,d*.187,l+(curve?d*.411:.143),h,d,m)
          if(wall&&(far||i!==13&&i!==10&&i!==12))return
          for(let j=0;j<n;j++){
            const u=(j+.5)*w-l*.5,W=curve?w*.684:w*.547
            if(curve&&![2,5].includes(i))continue
            for(let a=0;a<7;a++){
              const Y=a===0?7.694:a===6?28.781:11.879+3.279*(a-1),ht=a===0?3.23:a===6?2.713:2.266
              if(far){P(u,Y,.022,W,ht,pane);continue}
              P(u,Y,.101,W,ht,pane)
              if(!far){
                                   k.section(u,Y-.016,.139,W,.098,.083,iron,28)
                  k.section(u,Y,.137,.074,ht,.069,iron,19)
                  for(let s of S)k.section(u+s*W*.516,Y,.106,.116,ht+.122,.248,redClay,19)
              }
              B(u,Y-ht*.5,.168,W+.388,.166,.396,sandstone)
              B(u,Y+ht*.5+.049,.133,W+.271,.184,.316,warm)
              if(near&&!wall){
                B(u,Y+ht*.5+.255,.173,.279,.368,.34,redClay)
                if(fine&&a<3)for(let s of S)B(u+s*.34*W,Y-ht*.5-.226,.164,.182,.322,.297,shadow)
              }
              if(a===6&&!wall)arch(u,Y+ht*.36,.209,W*.603,sandstone,PI,.246,.172,11)
            }
          }
          if(near&&!wall)for(let j=0,n=ceil(l/.437);j<n;j++)B((j+.5-n/2)*l/n,30.795,.337,.157,.385,.408,warm)
       })
    })
    if(far){
       B(-6.56,33.818,-28.638,13.179,3.33,7.678,brick)
       disc(0,0,4.886,4.927,.548,shadow,20)
       return
    }
    stage(function roundedPortico(){
    diningEntry(t,{cursor,glass,light,oak,bar,patina,burnish,brown,shadow,cream,print,stage})
    stage(function secondStorey(){
    // Double center bay over the balcony, between engaged columns.
    for(let n=0;n<7;n++){
       const y=n===0?7.727:n===6?28.781:11.879+3.279*(n-1),h=n===0?3.043:n===6?2.713:2.266
       P(.061,y,3.743,1.563,h,pane)
       B(.061,y,3.789,.081,h,.117,iron)
       B(.061,y-.064,3.793,1.53,.089,.125,iron)
       for(let s of S)B(.061+s*.842,y,3.647,.126,h+.123,.496,patina)
       B(.061,y+h*.5+.088,3.711,1.907,.217,.423,patina)
       B(.061,y-h*.5,3.696,1.964,.161,.521,brown)
       if(n===0||n===6)for(let j=-5;j<=5;j++)B(.061+j*.169,y+h*.5+.155,3.949,.106,.142,.165,brown)
    }
    if(near){
      const mesh=0x566269
      for(let n=0;n<3;n++){
        const x=-.951+2.428*n,z=-10.736
        B(x,32.367,z,2.021,.314,2.086,tin)
        B(x,32.737,z,1.781,.513,1.918,mesh)
        for(let j=-6;j<=6;j++)B(x+j*.14,33.025,z,.057,.068,1.878,steel)
        R(x,32.706,z-1.392,x,32.706,z+1.266,.092,iron,7)
      }
      for(let j=0;j<2;j++)R(-4.28+j*.232,32.438,-24.995,-4.28+j*.232,32.438,-11.69,.073,steel,7)
      for(let j=0;j<3;j++)disc(-1.15+j*1.25,-6.031,32.198,.388,.852,steel,12)
    }
    // Rear elevator house above the stepped wing.
    B(-6.56,33.818,-28.638,13.179,3.33,7.678,brick)
    B(-6.56,35.521,-28.638,13.535,.216,8.054,slate)
    B(-5.188,37.035,-28.39,3.161,2.817,3.746,slate)
    })
    },function diningRoom(){
    if(!near)return
    const ao=gardenShadow(k)
    const crowd=k.parent?.userData
    if(crowd){
       const f=k.frame().elements
       for(const [u,v,a] of [[-1.776,-3.493,-2.58],[1.891,-7.517,.546]])
         (crowd.bistro??=[]).push([f[12]+u*f[0]+v*f[8],f[14]+u*f[2]+v*f[10],a+delA,f[13]+.612,0,false,.258,true,'desk'])
       ;(crowd.parties??=[]).push(['park',function awaitingDinner({talk,watch}){
          talk(-3.868,4.916,.37,2)
          watch(4.082,1.238,1.596,2.347,'pair',.08)
       }])
    }
    // The floor is continuous from the open doors to the back bar. Put
    // the cabinets behind its edge so the standing aisle remains clear.
    G(0,0,-.56,0,()=>{
    B(0,2.778,-13.539,15.791,5.111,.677,oak)
    slab(delPoly,4.783,plaster,true)
    for(let j=-2;j<=2;j++){
       const x=j*2.867
       B(x,2.851,-13.105,2.858,4.521,.215,bar)
       B(x,1.367,-12.93,2.752,1.475,.112,oak)
       print(6,x,1.447,-12.868,2.613,1.184)
       B(x,.744,-12.864,2.86,.186,.144,oak)
       B(x,2.135,-12.847,2.846,.138,.276,oak)
       B(x,2.203,-12.767,2.846,.033,.148,burnish)
       for(let s of S){
          B(x+s*1.323,2.694,-12.886,.198,4.059,.264,oak)
          B(x+s*1.306,3.21,-12.734,.034,1.855,.051,burnish)
       }
       B(x,4.339,-12.878,2.862,.495,.28,oak)
       B(x,4.15,-12.766,2.862,.067,.238,brass)
       B(x,4.502,-12.773,2.862,.119,.338,bar)
       B(x,4.605,-12.754,2.862,.068,.375,burnish)
       if(j){
          for(let n=0;n<2;n++){
             let y=2.286+n*.866
             print(5,x,y+.397,-12.924,2.386,.791)
             B(x,y,-12.784,2.376,.065,.342,bar)
             B(x,y+.014,-12.596,2.362,.041,.049,burnish)
             B(x,y+.825,-12.766,2.347,.029,.122,light)
          }
       }
    }
    // Central impressionist mural overlaps the two inside uprights.
    B(0,3.157,-12.705,4.618,2.065,.187,oak)
    for(let s of S){
       B(s*2.211,3.169,-12.586,.112,1.985,.164,burnish)
       B(0,3.169+s*.962,-12.573,4.568,.127,.163,burnish)
       B(s*2.095,3.169,-12.583,.028,1.796,.074,gilt)
       B(0,3.169+s*.875,-12.578,4.159,.024,.079,gilt)
    }
    print(0,0,3.169,-12.599,4.193,1.783)
    for(let s of S)R(s*1.354,4.036,-12.528,s*1.354,4.072,-12.162,.022,burnish)
    R(-1.713,4.009,-12.162,1.713,4.009,-12.162,.078,burnish)
    B(0,3.957,-12.167,3.238,.07,.104,light)
    // Keep the load on approach bounded by building each table, the rear
    // cabinets, and the coffered ceiling on independent scheduler slices.
    for(let s of S)stage(function wineService(){
      const bottle=new T.LatheGeometry([[.066,0],[.066,.263],[.058,.284],[.031,.317],[.026,.42]].map(p=>new T.Vector2(...p)),8),M=new T.Matrix4()
      for(let j=1;j<=2;j++)for(let y of [2.321,3.187]){
        const width=j===1?1.674:2.321,x=s*(j===1?3.241:5.734)
        const count=floor(width/.189)
        for(let n=0;n<count;n++){
           if((n*3+j+(y>3?1:0))%11===0)continue
           const u=x+(n+.5-count/2)*.184,z=-12.706-cursor()*.085
           const h=.87+cursor()*.46
           k.add(bottle,[0x4a2412,0x213c27,0x5d2120,0x32242a][(n+j)%4],M.makeScale(1,h,1).setPosition(u,y,z))
           P(u,y+.137*h,z+.071,.115,.131*h,[cream,gilt,sand][(n+j)%3])
           B(u,y+.396*h,z,.058,.087,.061,n%2?burnish:ox)
        }
      }
    })
    })
    for(let index=0;index<tables.length;index++)stage(function supper(){
      const [x,z,r]=tables[index]
      const rim=r+.018,u=rim+.271,Y=1.395
      P(x,.624,z,3.83,3.83,ao,0,-H)
      disc(x,z,.613,.346,.078,oak,14,.76)
      disc(x,z,.689,.189,.518,oak,12,.743)
      disc(x,z,1.198,.197,.122,brass,12,1.627)
      // White damask falls into alternating folds below the rim. Keep the
      // hem above the diners' knees, preserving room under the cloth.
      const N=56,pos=[],ix=[]
      for(let n=0;n<N;n++){
         let a=n*2*PI/N,l=(n+1)%N,i=n*2,j=l*2
         let w=rim+(n%2?.033:-.017)
         pos.push(w*sin(a),Y-.095+.021*sin(a*6),w*cos(a),rim*sin(a),Y-.018,rim*cos(a))
         ix.push(i,j,i+1,j,j+1,i+1)
      }
      const skirt=new T.BufferGeometry()
      skirt.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      skirt.setIndex(ix);skirt.computeVertexNormals()
      k.add(skirt,linen,new T.Matrix4().makeTranslation(x,0,z))
      disc(x,z,Y-.04,rim,.04,linen,32,.996)
      for(let i=0;i<4;i++){
        const a=i*H+PI/4,dish=(index*3+i)%7
        const occupied=[7,15,5,14,11,15,6,13][index]&(1<<i)
        G(x,0,z,a,()=>{
          if(occupied){
            const f=k.frame().elements,list=k.parent?.userData
            if(list)(list.bistro??=[]).push([f[12]+u*f[8],f[14]+u*f[10],atan2(-f[8],-f[10]),
                 f[13]+.612,.45,true,.052,true,'diner',undefined,false,
                 {group:'deli-'+index,style:'chair',plate:true,edge:u-rim,top:Y-.612,hem:.667}])
          }
          // Splayed legs, upholstered cushion and rounded leather crest.
          B(0,.959,u,.496,.078,.456,oak)
          B(0,1.018,u,.513,.088,.486,velvet)
          B(0,1.387,u+.224,.469,.444,.079,velvet,0,.09)
          B(0,1.623,u+.247,.473,.052,.093,oak,0,.09)
          B(0,1.568,u+.292,.406,.011,.009,gilt)
          for(let s of S){
            B(s*.212,.793,u-.196,.042,.358,.046,oak,0,.058,-s*.049)
            B(s*.226,1.115,u+.207,.047,1.002,.055,oak,0,.076,.013*s)
            if(fine)B(s*.184,1.416,u+.279,.009,.297,.01,brass,0,.087)
          }
          // Porcelain, charger and stemware, plus food at occupied seats.
          const z=rim-.249
          P(0,Y+.003,z,.494,.485,ao,0,-H)
          disc(0,z,Y+.003,.165,.011,gilt,14,1.045)
          disc(0,z,Y+.014,.139,.022,linen,14,1.133)
          if(!occupied||dish===6){
            B(.004,Y+.052,z,.16,.033,.237,linen,.379,-.058)
            B(.032,Y+.077,z-.002,.102,.025,.215,cream,.321,.056)
            if(fine)B(.016,Y+.096,z,.119,.007,.036,burnish,.331)
          }else if(dish<4){
            oval(-.014,Y+.054,z+.014,.103,.029,.059,0x713321,true,.463)
            if(fine)for(let n=-2;n<=2;n++)B(.024*n-.013,Y+.076,z+.016,.006,.005,.069,0x371a12,-.423)
            for(let n=0;n<4;n++)oval(.025*n-.018,Y+.06,z-.082+.013*n,.018,.024,.021,[0xa03115,0xe8982d,0x6c8232,0x4f6428][n],true)
          }else{
            disc(0,z,Y+.036,.078,.041,0xb87533,8)
            disc(0,z,Y+.076,.071,.06,cream,9,.59)
            oval(.012,Y+.143,z,.024,.021,.022,0x9e2812,true)
          }
          B(-.204,Y+.011,z,.021,.011,.206,tin,-.051)
          B(.205,Y+.012,z,.024,.014,.236,tin,.053)
          if(fine)B(-.201,Y+.016,z-.091,.039,.012,.052,steel,-.051)
          const X=.151,Z=z-.222
          if(fine){
            disc(X,Z,Y+.002,.039,.008,steel,7)
            col(X,Z,Y+.008,Y+.111,.006,tin,5)
            disc(X,Z,Y+.093,.012,.057,occupied?0x712526:glass,8,3.72)
            disc(X,Z,Y+.148,.046,.069,glass,8,.91)
            R(X-.032,Y+.149,Z+.032,X-.031,Y+.205,Z+.03,.004,cream,4)
          }
        })
      }
      disc(x,z,Y+.003,.079,.021,brass,10)
      const roses=index%3!==2&&window.CityBotanicals?.(k)
      if(roses){
         disc(x,z,Y+.024,.062,.093,burnish,9,1.229)
         disc(x,z,Y+.113,.077,.042,brass,9,.634)
         roses.spray(0,x,Y+.102,z,.317,.268,index*.91,3)
      }else{
         disc(x,z,Y+.024,.027,.134,burnish,8,.64)
         disc(x,z,Y+.153,.071,.109,light,10,.678)
         disc(x,z,Y+.262,.052,.021,burnish,10,.848)
      }
    })
    stage(function ceiling(){
      // Hairline brass trims and fluted returns directly under each rib.
      const rib=(x,z,w,d)=>{
        B(x,4.699,z,w+.091,.137,d+.091,cream)
        B(x,4.608,z,w+.032,.077,d+.032,bar)
        B(x,4.563,z,w,.028,d,burnish)
      }
      for(let j=0;j<5;j++){
         const count=j===0?0:j>=3?2:1,z=-1.024-j*2.667
         for(let i=-count;i<=count;i++){
            let x=i*2.476
            print(7,x,4.768,z,2.467,2.664,0,H)
            if(j===0||j===1&&!i)for(let s of S)rib(s*1.235,z,.11,2.519)
            if(j===1&&i||j>=3&&abs(i)===2)rib(x+(i>0?1:-1)*1.235,z,.11,2.519)
         }
         rib(0,z-1.333,(2*count+1)*2.476,.167)
      }
      for(let j of S){
        rib(j*1.235,-9.025,.11,7.902)
        rib(j*3.708,-9.025,.116,7.902)
      }
      for(let s of S){
         print(7,s*2.31,4.757,-1.052,2.112,2.562,0,H)
         for(let i=0;i<2;i++){
           const gap=i===0?0:.45,x=s*(3.746+.648+gap)
           print(7,x,4.759,-3.571-2.666*i,1.257,2.513,0,H)
         }
         G(s*7.138,0,-12.634,-s*.721,()=>{
           B(s*.832,2.621,-.283,2.154,4.179,.362,bar)
           print(6,s*.872,1.27,-.083,2.039,1.209)
           B(s*.818,2.008,-.044,2.152,.143,.224,oak)
           B(s*.827,3.142,-.046,1.645,1.56,.191,burnish)
           print(0,s*.827,3.142,.063,1.517,1.413,0,0,s>0?.079:.491,s>0?.496:.909)
         })
      }
      B(0,1.587,-13.279,13.813,.094,.505,coal)
      B(0,1.673,-13.244,13.842,.086,.483,slate)
      B(0,1.633,-13.017,13.877,.031,.06,burnish)
      for(let x=-6;x<=6;x+=1.5)B(x,.829,-13.182,.074,.079,.263,burnish)
      R(-6.833,.856,-13.053,6.833,.856,-13.053,.032,burnish,9)
    })
    for(let j=0;j<=4;j+=2)stage(function chandeliers(){
       const z=-1.024-j*2.667
       disc(0,z,4.689,.157,.065,burnish,16,1.433)
       disc(0,z,4.614,.067,.081,brass,10,2.297)
       col(0,z,3.476,4.66,.032,burnish)
       for(let y of [4.373,4.28,3.721,3.488])disc(0,z,y,.074,.061,brass,8,.93)
       oval(0,3.252,z,.209,.216,.209,light)
       for(let i=0;i<16;i++){
          const a=i*PI/8,r=i%2?.412:.797,y=i%2?3.545:3.814
          const x=sin(a)*r,u=cos(a)*r
          R(0,3.62,z,x,y+.174,z+u,.018,burnish,5)
          col(x,z+u,y+.098,y+.207,.035,burnish,6)
          disc(x,z+u,y+.096,.078,.055,brass,7,.634)
          oval(x,y,z+u,.143,.143,.143,light)
       }
       if(j)for(let s of S){
          const x=s*2.476
          col(x,z,3.916,4.779,.027,burnish)
          disc(x,z,3.994,.091,.085,brass,8,.627)
          oval(x,3.848,z,.19,.19,.19,light)
       }
    })
    })
 })
}
// Older manifests lack the playable piers and still need their municipal
// buildings. In a pier-enabled build the landmark registry owns both
// completely, even while a new detail level is still being prepared.
// The Battery passenger shelter keeps its city foundation in both modes.
const baseBins=bins.slice()
function bindPiers(){
   binsSet.clear()
   bins.length=0
   for(const id of baseBins){
      const pier=id==='1087583'?L.pier15:id==='1087760'?L.pier11:null
      if(pier?.build&&pier.bins?.includes(id))continue
      bins.push(id)
      binsSet.add(id)
   }
}
bindPiers()
window.Downtown={bins,binsSet,profile,finish,decorate,gardenAssets,branches,bindPiers}
})()
