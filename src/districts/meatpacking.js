'use strict'
// Western end of Gansevoort and the loading sheds leading to 14th Street.
// District coordinates are in metres, with the street outlines stored in
// centimetres from (-1500,-1300). The Whitney grid follows the south wall.
;(()=>{
 const {abs,max,min,round,ceil,floor,PI,atan2,hypot,sin,cos}=Math,half=PI/2,both=[-1,1]
 const sites=[[-1498,-1354,-74.00765510508018,40.74018146145088],[-1490,-1517,-74.00653628897948,40.741379316748635]]
 const keys=['meatpacking','meatpackingNorth']
 // BIN / tax number / roof / floors / construction / finish / exposed
 // edges / sign records / perimeter.
 const lots=[
[
[1012154,521,37.36,10,1897,1,[0,1,2,3,7],[[1,"SIMO PIZZA",5,90,48],[3,"BAR TIZIO",42,107,51],[3,"BARBUTO",31,113,27]],[4433,9592,1966,5093,-7402,11199,-5028,15566,135,12306,-1200,10191,1299,8613,2634,10728]],
[1012181,555,10.06,2,1949,0,[5,8,10,11,12,14,15,16],[],[-6085,2058,-5848,1928,-6429,875,-3778,-589,-3265,340,-2631,-2,-4735,-3862,-4940,-3752,-4990,-3829,-10012,-3586,-10025,-3859,-10605,-3820,-10541,-3057,-9947,-1774,-9553,-1940,-8423,433,-8488,3593,-7951,4566,-6184,3590,-6293,3393,-5569,2993]],
[1012206,55,11.35,3,1900,0,[1],[[1,"BRASS MONKEY",17,55,47]],[-9391,-8896,-9192,-5794,-8428,-5844,-8627,-8945]],
[1012205,53,11.23,3,1910,0,[2],[],[-7847,-8995,-8627,-8945,-8428,-5844,-7648,-5894,-7834,-8786]],
[1012184,823,8.46,2,1880,1,[1],[],[3066,-1643,1071,-344,1312,92,3339,-1223]],
[1012185,829,7.85,2,1880,1,[0],[[0,"EMPRESA",45,829,43]],[179,-1960,463,-1445,1631,-2184,1341,-2694]],
[1012186,831,7.85,2,1880,1,[0],[],[-188,-2625,179,-1960,1380,-2719,1007,-3370]],
[1012187,833,8.16,2,1880,1,[0,3],[[3,"K’AB JUUN",45,38,26]],[-1190,-4442,-188,-2625,1350,-3583,1286,-4599]],
[1080261,32,8.53,2,1880,1,[0],[[0,"LiLi The First",45,825,72]],[463,-1445,1071,-344,3066,-1643,3017,-1718,2040,-1656,1979,-1749,1906,-1702,1631,-2184]],
[1080262,32,5.43,1,1880,1,[0],[],[1896,-3059,1979,-1749,2040,-1656,3048,-1720,2959,-3126]],
[1012188,36,8,2,1880,1,[3],[[3,"AUBI & RAMSA",17,36,56]],[1286,-4599,1385,-3027,1896,-3059,1797,-4631]],
[1080260,32,8.16,2,1880,1,[3],[[3,"MAIDEN HOME",45,34,22]],[1797,-4631,1896,-3059,2959,-3126,2860,-4698]],
[1080265,63,12.28,3,1908,1,[4],[[4,"STK STEAKHOUSE DOWNTOWN",17,28,79]],[2860,-4698,3048,-1720,4160,-1790,4594,-2144,4427,-4798]],
[1080264,63,27.16,6,1911,1,[6],[],[4427,-4798,4588,-2242,4983,-2267,5408,-2530,5403,-2605,6198,-2655,6056,-4901]],
[1012189,14,4.64,1,1928,1,[5],[],[6056,-4901,6195,-2692,7205,-2766,7165,-3306,7791,-3352,7687,-5004]],
[1012190,12,10.97,3,1852,1,[0],[],[9539,-5121,7687,-5004,7765,-3772,9616,-3889,9612,-3953]],
[1012217,835,7.22,2,1926,1,[1,2],[],[-1031,-9440,-1747,-9393,-1543,-6247,-827,-6294,-1025,-9344]],
[1012207,837,8.07,2,1938,0,[0,5],[],[-1951,-12529,-1747,-9393,-1031,-9440,-1025,-9344,1237,-9491,1027,-12723]],
[1080266,416,15.34,3,1901,0,[3,7],[[7,"SILENT H",17,420,71]],[1027,-12723,1237,-9491,-1025,-9344,-827,-6294,6008,-6739,5812,-9756,5093,-9709,4881,-12974]],
[1012208,410,15.09,5,1929,0,[0],[],[5448,-13011,4881,-12974,5093,-9709,5659,-9746]],
[1082469,410,22.25,5,1941,1,[3,5],[],[5448,-13011,5651,-9889,5803,-9898,6008,-6739,7569,-6841,7162,-13123]],
[1012209,406,9.67,2,1846,1,[0],[[0,"Leica",45,406,54]],[7732,-13160,7162,-13123,7367,-9953,7936,-9989,7889,-10724]],
[1088644,402,23.16,5,1846,1,[5],[],[7732,-13160,7846,-11405,8105,-11422,8146,-10788,9039,-10846,8884,-13235,7845,-13167]]
],
[
[1089295,860,53.04,10,2015,4,[0,1,3],[],[-7020,-14036,-4364,-14212,-4570,-17344,-8350,-17094]],
[1012227,440,22.86,5,1923,1,[2,3],[],[-7035,-20365,-6840,-17269,-4523,-17416,-4718,-20511]],
[1012224,446,13.81,3,1936,0,[3],[],[-8568,-20267,-8373,-17172,-6840,-17269,-7035,-20365]],
[1012229,428,19.93,5,1887,1,[0,1,3],[],[-2452,-20662,-2070,-14419,-550,-14513,-933,-20756]],
[1012230,426,23.03,6,1908,1,[3],[],[-933,-20756,-740,-17609,25,-17656,-168,-20803]],
[1012231,420,27.12,6,1903,1,[5],[[5,"FELLINI COFFEE",9,420,51]],[-168,-20803,25,-17656,157,-17664,150,-17777,1481,-17858,1295,-20893]],
[1088856,418,23.77,6,1887,1,[5],[],[1295,-20893,1486,-17776,2980,-17868,2942,-18495,3722,-18543,3570,-21033]],
[1086105,411,36.58,10,1900,0,[3,5],[],[3570,-21033,3805,-17183,2319,-17092,2466,-14699,5490,-14885,5108,-21128]],
[1012235,410,12.35,3,1909,1,[3],[],[5108,-21128,5311,-17821,6136,-17871,5934,-21179]],
[1012236,408,17.22,4,1891,1,[7],[],[5934,-21179,6115,-18211,7010,-18266,6948,-19272,7240,-19290,7302,-18284,9132,-18397,8951,-21364]],
[1012239,405,12.13,3,1909,1,[1],[[1,"maje",45,405,58]],[5311,-17821,5490,-14885,7915,-15034,7735,-17970,6136,-17871]],
[1012240,419,23.18,6,1900,1,[2],[[2,"VALE SKY GOURMET",2,419,47]],[2295,-17486,1496,-17437,1666,-14649,2466,-14699,2319,-17092]],
[1012241,421,24.33,6,1901,0,[1],[],[-740,-17609,-550,-14513,1666,-14649,1496,-17437,748,-17391,729,-17699,25,-17656]],
[1080355,444,34.92,8,1936,0,[0,2],[],[-11065,-23193,-6504,-23469,-6874,-29633,-11385,-29361]],
[1012530,439,21.11,6,1892,1,[5,7],[],[-6879,-29726,-6708,-26873,-6424,-26890,-6396,-26427,-6680,-26410,-6504,-23469,-4240,-23605,-4616,-29863]],
[1084974,421,14.03,3,1914,1,[1],[[1,"SCARLETT GASQUE",45,429,69],[1,"alice + olivia",45,431,32]],[-4420,-26628,-4239,-23606,-1674,-23761,-1855,-26783,-3606,-26678]],
[1012531,421,14.29,3,1914,1,[1],[],[-1855,-26783,-1674,-23761,881,-23915,700,-26938,119,-26903]],
[1080357,413,17.5,4,1914,1,[1],[[1,"BAGATELLE NYC",17,413,21]],[699,-26937,880,-23914,3392,-24066,3211,-27089]],
[1012532,409,17.39,4,1876,1,[1],[[1,"ARTXNYC",9,409,55]],[3198,-27292,3392,-24066,4920,-24158,4727,-27384]],
[1012533,407,17,4,1876,1,[1],[],[4708,-27691,4920,-24158,5616,-24200,5404,-27733,4837,-27699]],
[1012534,405,15.77,4,1878,1,[1],[],[5404,-27733,5616,-24200,6486,-24253,6274,-27785]],
[1013041,58,12.53,3,1841,1,[0],[],[13041,-28854,13070,-28394,16100,-28588,16071,-29048]],
[1013042,56,13.4,3,1841,1,[0],[[0,"OLD HOMESTEAD",17,56,53]],[13070,-28394,13103,-27872,16133,-28065,16100,-28588]],
[1013006,54,18.52,5,1845,1,[0,1],[],[13104,-27872,14539,-24781,16336,-24896,16134,-28066]],
[1090681,40,60.66,12,2020,4,[0,4,6,9,11,12],[],[-9217,-13949,-10410,-16960,-11392,-16888,-11518,-16999,-11689,-19574,-12275,-19545,-12310,-20103,-13671,-20007,-13659,-19896,-13866,-19882,-13857,-19498,-13899,-19495,-13490,-13637]]
]
 ]
 const doors={
   // edge, inset, width, depth, height, head, paved gap, SGN1, template, street
   1012206:[1,0,7.29634,9.8,4.756,4.556,1.38,5374,'dining','Little West 12th Street'],
   1080265:[4,2.822969,6.75594,9.8,4.216,4.016,1.69,5369,'dining','Little West 12th Street'],
   1012240:[2,0,7.6556,9.8,4.866,4.666,.75,7668,'market','West 13th Street'],
   1012231:[5,.18,7.905,9.66,4.111,3.528,1.22,0,'coffee','West 14th Street'],
   1080357:[1,-6.501,9.619,10.47,4.077,3.442,1.053,0,'dining','West 14th Street'],
   1080266:[7,7.672,8.912,10.74,4.456,3.617,1.15,0,'dining','West 13th Street'],
   1013042:[0,.031,4.741,9.712,3.941,3.483,1.2,0,'dining','9th Avenue']
 }
 const iron=0x303233,dark=0x1e2022,bronze=0xad8459,silver=0xa6a7a3,brick=0x91422d,cream=0xdacbb7,chalk=0xe9e5df
 const warm=[0x9e573f,0xb45e47,0x784335,0x9c5a41,0x8b4d3d,0xa46442]
 const paint=[0x303e3a,0x403633,0x372722,0x373738,0x294446,0x664230,0x402e26,0x47483b]
 const ink={'FELLINI COFFEE':0x89491e,'VALE SKY GOURMET':0x0e3949,'SILENT H':0x24221f,
  'STK STEAKHOUSE DOWNTOWN':0x272326,'BRASS MONKEY':0xd1ba68,'OLD HOMESTEAD':0x772521,
  'STK':0x382f2c,'ARTXNYC':0x7e3b1a,'BAGATELLE NYC':0x343127,'AUBI & RAMSA':0x464137,'FRENCHETTE':0xae5630}
 const words=['WHITNEY','WHITNEY MUSEUM OF AMERICAN ART','LEONARD A. LAUDER BUILDING','Whitney Shop','FRENCHETTE','Bakery',
  'ART   /   BOOKS','TICKETS','WHAT’S ON','LOBBY','EXHIBITIONS','99 GANSEVOORT','ENTRANCE','EXIT','GANSEVOORT ST','LITTLE W 12 ST',
  'W 13 ST','W 14 ST','WASHINGTON ST','9 AV','BRASS MONKEY','STK','OLD HOMESTEAD','STEAKHOUSE','BAR','HOTEL','837','837 WASHINGTON',
  'MARKET','LOADING','WEST STREET','NO PARKING','GARAGE','DAIRY','MEAT MARKET','WAREHOUSE','OFFICE','F.D.N.Y.','OPEN','COFFEE',
  'W 14','W 13','MEATPACKING','DINNER','LUNCH','CAVIAR','RECEIVING','WHITNEY SHOP','Café','99','14','10','555','WEST CHELSEA',
  'PAIN','CROISSANT','BAGUETTE','VIENNOISERIES','CROISSANT AUX AMANDES','PAIN AU CHOCOLAT','ESPRESSO','CAFÉ AU LAIT','THÉ']
 for(const [,n,,,,,,labels] of lots.flat()){
   if(n)words.push(String(n))
   for(let [,label,,num] of labels)words.push(label,String(num))
 }
 const text=[...new Set(words)],cache=new WeakMap(),L=window.Landmarks||={}
 function edge(p,i){
   const [a,b]=p[i],[A,B]=p[(i+1)%p.length],w=hypot(A-a,b-B),ry=atan2(b-B,A-a)
   const c=cos(ry),s=sin(ry),x=(a+A)*.5,z=(b+B)*.5
   return {x,z,ry,w,i,c,s,at:(u,v)=>[x+u*c+v*s,z-u*s+v*c],uv:(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]}
 }

 const paving={"1012184":{"1":210},"1012185":{"0":177},"1012186":{"0":171},"1012187":{"0":151,"3":158},"1012188":{"3":164},"1012189":{"5":164},"1012190":{"0":138},"1012205":{"2":158},"1012206":{"1":151},"1012207":{"5":93},"1012208":{"0":54},"1012217":{"2":281},"1012224":{"3":60},"1012227":{"2":229,"3":54},"1012229":{"1":86},"1012230":{"3":190},"1012231":{"5":184},"1012235":{"3":132},"1012236":{"7":119},"1012239":{"1":86},"1012240":{"2":86},"1012241":{"1":86},"1012530":{"5":86},"1012531":{"1":93},"1012532":{"1":86},"1012533":{"1":86},"1012534":{"1":86},"1013006":{"0":197},"1013041":{"0":223},"1013042":{"0":229},"1080260":{"3":177},"1080261":{"0":197},"1080264":{"6":184},"1080265":{"4":184},"1080266":{"3":268,"7":99},"1080355":{"0":86,"2":93},"1080357":{"1":86},"1082469":{"3":158,"5":34},"1084974":{"1":93},"1086105":{"3":86,"5":145},"1088856":{"5":164},"1089295":{"0":132,"1":242},"1090681":{"9":210,"11":164,"12":171}}
 function register(index){
   const [X,Z,lon,lat]=sites[index],rooms=[],walls=[],ignored=[]
   const list=lots[index].map(([id,num,h,n,year,style,sides,names,outline])=>{
     const p=[]
     for(let i=0;i<outline.length;i+=2)p.push([-1500+outline[i]*.01,-1300+outline[i+1]*.01])
     const faces=sides.map(i=>({...edge(p,i),names:names.filter(s=>s[0]===i),apron:(paving[id]?.[i]||0)/100}))
     const b={id,num,h,n,year,style,p,faces},def=doors[id]
     if(!def)return b
     const [i,u,w,depth,H,head,gap,sign,kind,street]=def,f=faces.find(q=>q.i===i),[x,z]=f.at(u,0)
     const [,label,j,no]=f.names[0],left=u-w*.5,right=u+w*.5
     const room=b.room=f.room={x,z,ry:f.ry,s:f.s,c:f.c,id:String(id),seed:id%65536,u,landmark:true,w,depth,h:H,head,gap,sign,kind,label,name:label,j,num:no,street,left,right}
     const cut=p.slice()
     cut.splice(i+1,0,f.at(left,0),f.at(left,-depth),f.at(right,-depth),f.at(right,0))
     walls.push(cut.map(([x,z])=>[x-X,z-Z]))
     ignored.push(room.id);rooms.push(room)
     return b
   })
   const patches=list.flatMap(q=>q.faces.filter(f=>f.apron))
   let grade=()=>0
   L[keys[index]]={phased:true,phaseMid:true,lon,lat,label:['Little West 12th','West 14th Street'][index],w:372,depth:index?211:428,
    north:32.595113819782924,h:68,absoluteY:true,bins:list.map(o=>String(o.id)),walls,ignoreBins:ignored,
    init(k){
      grade=k.height||(()=>0)
      for(const p of rooms){
       p.base=grade(p.x,p.z);p.y=p.base+.042
       if(!k.height||!window.CityShopRooms)continue
       p.walls=CityShopRooms.walls(p)
       ;(k.landmarkRetail??=[]).push(p)
      }
    },
    walk(x,z,y){
     x+=X;z+=Z
     if(abs(x-X)>193||abs(z-Z)>220||y>8.925)return null
     for(const p of rooms)if(p.active&&abs(x-p.x)<15&&abs(z-p.z)<15){
       const a=x-p.x,b=z-p.z,u=a*p.c-b*p.s,v=a*p.s+b*p.c
       if(abs(u)>p.w*.5||v< -p.depth)continue
       if(v<=.032)return p.y
       if(v<p.gap+.189&&abs(u)<.856)return p.y-.007
     }
     for(const f of patches)if(abs(x-f.x)<f.w*.5+3&&abs(z-f.z)<f.w*.5+3){
       let [u,v]=f.uv(x,z)
       if(v>-.019&&v<f.apron&&abs(u)<f.w/2)return grade(x,z)-.011
     }
     return null
    },
    block(x,z,y){
     if(y>9)return false
     x+=X;z+=Z
     for(const p of rooms)if(abs(x-p.x)<15&&abs(z-p.z)<15){
       const a=x-p.x,b=z-p.z,u=a*p.c-b*p.s,v=a*p.s+b*p.c
       if(abs(u)>p.w*.5||v< -p.depth||v>.18)continue
       if(!p.active||v>-.22&&abs(u)>.535)return true
       if(abs(u)>p.w*.5-.21||v<.21-p.depth)return true
       for(const [l,a,r,b] of p.walls)if(u>l-.17&&u<r+.17&&v>a-.17&&v<b+.17)return true
     }
     return false
    },
    build(k,b,lod){build(k,list,grade,lod||0)}
   }
 }
 // All six visitor stops share one lift bank and the same landing.
 // Each plate carries its own width, public north/south limits and ceiling.
 const liftX=-48.416,liftZ=-16.038,liftWall=-17.836
 const wings=[
   {floor:1,y:.002,title:'Lobby'},
   {floor:3,y:7.411,title:'Hess Theater',lo:-82.271,hi:-16.386,N:-19.218,S:-1.372,H:14.692},
   {floor:5,y:15.151,title:'Bluhm galleries',lo:-82.477,hi:9.692,N:-19.294,S:-.173,H:24.182},
   {floor:6,y:24.573,title:'Outdoor gallery',lo:-81.847,hi:-4.916,N:-22.319,S:-6.364,H:31.59,door:-13.564,east:9.723,south:.051},
   {floor:7,y:31.876,title:'Wilson galleries',lo:-81.847,hi:-17.916,N:-22.319,S:-8.552,H:38.784,door:-15.42,east:-4.916,south:-5.938},
   {floor:8,y:39.057,title:'Studio Bar & terrace',lo:-81.847,hi:-30.816,N:-22.319,S:-10.921,H:46.442,door:-15.746,east:-17.916,south:-8.143}
 ]
 const museumCalls=wings.flatMap(f=>wings.filter(g=>g!==f).map(g=>({
   bank:'Whitney Museum',building:'Whitney Museum',x:liftX,z:liftZ,y:f.y,r:1.431,
   fromFloor:f.floor,toFloor:g.floor,name:g.title,duration:1.72+.315*abs(f.floor-g.floor),
   landingLabel:'Whitney · '+f.title,deckLabel:'Whitney · '+f.title,
   to:{x:liftX,z:liftZ,y:g.y,yaw:g.floor===1?PI-.358:2.224,pitch:.011,fov:71}
 })))
 const hallEnds=[-50.796,-41.357],towerZ=-21.924
 const crossings=[3,4].map(i=>{
   const a=wings[i].hi+2.857
   return {i,y:wings[i].y,Y:wings[i+1].y,a,b:a+6.24,low:a-.96,high:wings[i].hi-1.672,turn:a+7.24}
 })
 const firstZ=-22.977,lastZ=-25.053
 const furniture={
   3:[[-60.196,-12.434,.233,13.392,'theater'],[-60.196,-2.155,.233,1.555,'theater'],
      [-34.748,-5.937,.248,9.094,'wall',2],[-30.14,-14.647,7.166,.993,'desk'],
      [-23.654,-5.498,5.879,.978,'desk'],[-22.544,-10.188,5.879,.978,'desk'],
      [-48.601,-7.837,5.032,.686,'seat'],[-54.635,-15.877,2.856,2.56,'fold',1]],
   5:[[-69.127,-14.11,.249,9.979,'wall',3],[-53.676,-6.348,16.361,.228,'wall',1],
      [-33.684,-16.927,.236,4.684,'wall',2],[-26.823,-5.418,.234,10.052,'wall',2],
      [-14.487,-16.712,.259,4.949,'wall',1],[-9.815,-6.934,7.394,.237,'wall',2],
      [-74.611,-10.581,.706,4.738,'seat'],[-53.628,-10.108,5.538,.718,'seat'],
      [-35.431,-6.888,3.944,3.219,'ring',2],[2.06,-7.715,4.154,3.753,'fold',2],
      [-62.222,-11.663,3.256,3.143,'stack',1],[3.855,-15.961,.684,4.25,'seat'],
      [.843,-29.715,.691,4.576,'seat'],[6.717,-30.52,3.521,3.59,'ring',1]],
   6:[[-68.49,-10.44,.218,8.014,'wall',2],[-56.92,-18.795,.219,6.832,'wall',2],
      [-32.616,-18.928,.236,6.696,'wall',1],[-21.317,-10.513,.248,8.31,'wall',3],
      [-75.615,-13.63,.721,4.997,'seat'],[-62.525,-11.137,3.483,3.391,'fold',2],
      [-42.23,-10.457,5.159,.727,'seat'],[-14.133,-16.71,3.44,3.535,'stack',2],
      [3.115,-8.21,4.62,4.29,'ring',3],[-1.024,-3.737,5.096,.776,'seat'],
      [7.083,-15.647,.793,4.061,'seat']],
   7:[[-72.351,-18.64,.233,7.03,'wall',2],[-62.71,-11.692,.227,6.291,'wall',2],
      [-34.736,-12.315,.249,7.456,'wall',1],[-43.189,-11.254,4.94,.722,'seat'],
      [-53.656,-16.461,.726,4.63,'seat'],[-25.582,-18.524,3.081,3.245,'fold',0],
      [-10.874,-11.81,3.348,3.91,'stack',4],[-7.66,-16.664,.633,4.284,'seat']],
   8:[[-73.918,-18.717,.259,6.884,'wall',3],[-66.322,-13.963,.243,5.937,'wall',1],
      [-59.57,-19.53,3.142,3.346,'ring',0],[-55.779,-13.283,3.349,.678,'seat'],
      [-35.855,-19.756,7.566,.995,'bar'],[-26.893,-12.39,2.162,2.254,'table'],
      [-21.721,-12.39,2.162,2.254,'table'],[-26.893,-18.791,2.162,2.254,'table'],
      [-21.721,-18.791,2.162,2.254,'table'],[-35.855,-21.867,8.713,.817,'service'],
      [-37.64,-12.51,2.196,2.128,'table',1],[-33.812,-12.51,2.196,2.128,'table',1]]
 }
 // Short flight to a north return and back to the upper gallery. At each
 // end of a flight, select the nearest surface to the player's feet.
 function outdoorStair(x,z,y){
    if(z>towerZ+.38||z<lastZ-1.232)return null
    for(const f of crossings){
       if(y<f.y-.87||y>f.Y+.87||x<f.high-1.098||x>f.turn+1.048)continue
       const mid=(f.y+f.Y)/2
       if(x>f.b-.05&&x<f.turn+.706&&z<firstZ+.719&&z>lastZ-.739&&abs(y-mid)<.84)return mid
       if(abs(x-f.low)<.717&&z>firstZ-.719&&abs(y-f.y)<.84)return f.y
       if(abs(x-f.high)<.728&&z>lastZ-.721&&abs(y-f.Y)<.84)return f.Y
       if(abs(z-firstZ)<.711&&x>f.low-.72&&x<f.b+.042){
         const h=f.y+(mid-f.y)*max(0,min(1,(x-f.a)/(f.b-f.a)))
         if(abs(y-h)<.838)return h
       }
       if(abs(z-lastZ)<.716&&x>f.high-.728&&x<f.b+.042){
         const h=f.Y+(mid-f.Y)*max(0,min(1,(x-f.a)/(f.b-f.a)))
         if(abs(y-h)<.838)return h
       }
    }
    return null
 }
 function galleryFloor(x,z,y){
   if(x< -83||x>11.32||z>1.068||z< -35.51||y<6.48)return null
   const stair=outdoorStair(x,z,y)
   if(stair!==null)return stair
   for(const f of wings){
     if(f.floor===1||abs(f.y-y)>(f.floor===3?2.741:.93))continue
     let inside=x>f.lo+.226&&x<f.hi-.224&&z>f.N+.228&&z<f.S-.242
     if(inside&&x>hallEnds[0]-.168&&x<hallEnds[1]+.168&&z<liftWall+.296)return null
     if(f.floor===5&&x> -7.27&&x<9.501){
       if(x< -3.758&&z> -25.13&&z< -18.82)inside=true
       if(z< -24.579&&z> -34.486){
         if(abs(x-2.856)<.267&&abs(z+28.176)>1.202)return null
         inside=true
       }
     }
     if(f.floor>=6){
       if(x>=f.hi-.27&&x<f.east-.249&&z>towerZ+.106&&z<f.south-.234){
         if(x<f.hi+.34&&abs(z-f.door)>1.175)return null
         inside=true
       }
     }
     if(!inside)return null
     for(const [a,b,w,d] of furniture[f.floor])if(abs(x-a)<w*.5+.162&&abs(z-b)<d*.5+.162)return null
     if(f.floor===3&&x< -65.279){
       if(x> -79.984&&x< -66.458&&z> -17.41&&z< -3.28&&abs(z+10.342)>.942)return null
       return f.y+min(1.773,max(0,(-x-71.164)*.205))
     }
     if(f.floor===3&&x> -64.151&&x< -60.189&&abs(z+10.342)<6.169)return null
     return f.y
   }
   return null
 }
 function palette(k){
  if(cache.has(k.shared))return cache.get(k.shared)
  if(typeof document==='undefined')return {}
  const {T}=k,r=k.rng(485143)
  const map=k.tex(2048,2048,c=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const stroke=(x,y,X,Y,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
   const type=(s,x,y,font,col,w)=>{c.fillStyle=col;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
   function grad(x,y,w,h,a,b,hor=false){
    let g=c.createLinearGradient(x,y,x+(hor?w:0),y+(hor?0:h));g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
   }
   // A single dense grain pass used to queue 228,000 separate subpixel
   // rectangles. Paint one transparent 256px layer per canvas instead,
   // keeping the seeded colour, coverage and all later random choices.
   const grit=document.createElement('canvas')
   grit.width=grit.height=256
   const gc=grit.getContext('2d',{willReadFrequently:true}),pigment=gc.createImageData(256,256)
   function flecks(){
     const data=pigment.data
     data.fill(0)
     for(let j=0;j<19000;j++){
       const x=floor(r()*256),y=floor(r()*256),w=.5+r()*1.8,dark=r()>.45
       const i=(y*256+x)*4
       data[i]=dark?16:255;data[i+1]=dark?14:244;data[i+2]=dark?8:219
       data[i+3]=(dark?44:55)*min(1.16,w)
       if(w>1.5&&x<255){
         data[i+4]=data[i];data[i+5]=data[i+1];data[i+6]=data[i+2];data[i+7]=data[i+3]*.71
       }
     }
     gc.putImageData(pigment,0,0)
     c.drawImage(grit,0,0)
   }
   for(let n=0;n<text.length;n+=16)k.phases(function signage(){
   for(let i=n;i<min(text.length,n+16);i++){
    const s=text[i],x=i%8*256,y=floor(i/8)*48
    const white=['BRASS MONKEY','WHITNEY','LEONARD A. LAUDER BUILDING','WHITNEY MUSEUM OF AMERICAN ART','WHITNEY SHOP','TICKETS','STUDIO','EXHIBITIONS','Leica'].includes(s)
    rect(x,y,256,48,s==='BRASS MONKEY'?'#d1ba68':white?'#d6d6d3':ink[s]?'#'+ink[s].toString(16).padStart(6,'0'):'#212423')
    const size=s.length>21?25:s.length>14?30:38
    const style=s==='BRASS MONKEY'||s==='OLD HOMESTEAD'?'bold 41px Georgia':i<14?'bold '+size+'px Arial':i%4===2?'bold '+size+'px Georgia':size+'px Arial'
    type(s,x+128,y+26,style,white?'#1f2225':'#fff4db',237)
   }
   })
   for(let i=0;i<32;i++)k.phases(function artwork(){
    c.save();c.translate(i%8*256,1024+floor(i/8)*256)
    c.beginPath();c.rect(0,0,256,256);c.clip()
    if(i<12){
     // Original paintings. Generative washes, mineral fragments, folded
     // translucent paper, and dense fields of brushed pigment.
     const colors=[['#e2c5a1','#bf4831','#252322','#a98555','#342c2b'],['#172e37','#709caa','#dcb395','#ddca9f','#d09350'],
      ['#dddcd8','#11171b','#404849','#aba791','#b85a1d'],['#253743','#d77142','#868966','#a89d7c','#192f38']][i%4]
     rect(0,0,256,256,colors[0])
     const mode=i%3
     if(mode===0){
      for(let a=0;a<28;a++){
       let x=r()*236-10,y=r()*258-50,w=12+r()*94,h=8+r()*177
       grad(x,y,w,h,colors[a%5]+'f2',colors[(a+1)%5]+'82',a%2)
       stroke(x,y,x+.36,y+h,1,colors[3]+'88')
      }
     }else if(mode===1){
      for(let i=0;i<5;i++){
       const x=r()*200,y=r()*180
       let g=c.createRadialGradient(x,y,1,x,y,186)
       g.addColorStop(0,colors[i]);g.addColorStop(1,colors[(i+1)%5]+'00');rect(0,0,256,256,g)
      }
      for(let a=0;a<2400;a++){
       const t=r()*PI*5,u=r()*137,v=.7+1.5*r(),x=128+u*cos(t+.012*u),y=128+u*sin(t+.012*u)
       stroke(x,y,x+cos(t+u*.012+half)*7,y+sin(t+u*.012+half)*7,v,colors[floor(t)%5]+'9a')
      }
     }else{
      for(let a=0;a<50;a++){
       let x=r()*240,y=r()*256
       c.beginPath();c.moveTo(x,y);c.lineTo(x+42-r()*102,y+107*r())
       c.lineTo(x+167*r()-57,y-63);c.closePath()
       c.fillStyle=colors[a%5]+'aa';c.fill()
      }
     }
     flecks()
    }else if(i<16){
     rect(0,0,256,256,i===12?'#dad9d8':i===13?'#a69a89':i===14?'#353336':'#eee9df')
     for(let a=0;a<7200;a++)rect(r()*256,r()*256,r()*3,r()*2,r()>.5?'#fff5dc18':'#17140f1c')
     for(let n=0;n<(i===15?2:5);n++){
      let g=c.createRadialGradient(32+48*n,47,0,32+48*n,47,117)
      g.addColorStop(0,'#fff9dc71');g.addColorStop(1,'#fff9dc00');rect(0,0,256,256,g)
     }
     grad(0,213,256,43,'#241f1b00','#241f1b39')
     grad(0,0,256,29,'#19181348','#19181300')
    }else if(i<22){
     const steel=i===20||i===21
     grad(0,0,256,256,steel?'#abd0da':i===18?'#bfae93':'#8399a6',steel?'#253447':'#1a2026')
     const n=steel?9:4
     for(let j=0;j<n;j++){
       let x=j*256/n
       rect(x+1,2,256/n-2,251,r()>.5?'#151b201b':'#0002')
       if(r()<.46)rect(x,2,256/n,32+r()*132,r()>.4?'#b9b19cb0':'#474039a6')
       rect(x+4,227-r()*24,256/n-9,54,'#21212163')
     }
     for(let a=0;a<8;a++)rect(11+a*32,22,16,2,r()>.42?'#ffd7a266':'#fff1')
     if(!steel){
       for(let j=0;j<=4;j++)rect(64*j-2,0,4,256,'#252925')
       for(let j=0;j<=3;j++)rect(0,85.3*j-1.43,256,3,'#202327')
     }
     c.fillStyle='#bed4d926';c.beginPath();c.moveTo(0,22);c.lineTo(256,127);c.lineTo(256,179);c.lineTo(0,84);c.fill()
     grad(0,0,256,40,'#0e101588','#0e101500')
     grad(0,211,256,45,'#0e101500','#0e10154b')
    }else if(i<25){
      grad(0,0,256,256,i===22?'#afb8b9':'#71808b',i===23?'#18252d':'#9a9e92')
      for(let j=0;j<=4;j++)rect(j*64-2,0,3,256,'#6d6b64')
      for(let j=0;j<=8;j++)rect(0,j*32-1,256,2,'#64625d')
      if(i===24)for(let j=0;j<6;j++)rect(0,j*33+5,256,2,'#d7d1be')
    }else if(i===25){
     grad(0,0,256,256,'#3e3d3c','#676767')
     for(let y=1;y<256;y+=6){rect(0,y,256,2,'#1e2021');rect(0,y+2,256,1,'#9b9b9b')}
     for(let q=0;q<6;q++)rect(r()*256,72,1,153,'#fff2')
    }else if(i<30){
      rect(0,0,256,256,i===26?'#776f61':i===27?'#cbbba2':i===28?'#c5c8c4':'#404a4f')
      for(let j=0;j<2500;j++)rect(r()*256,r()*256,1+r()*5,r()*2,r()>.5?'#13191928':'#fff6e513')
      for(let j=0;j<16;j++)rect(r()*256,0,.79,r()*126,'#141b2321')
      rect(0,0,256,2,'#18181272');rect(0,0,2,256,'#18181272')
    }else if(i===30){
      rect(0,0,256,256,'#f3efe4')
      type('WHITNEY',120,34,'bold 24px Arial','#171b20',197)
      for(let j=0;j<13;j++)rect(19,61+j*13,101+r()*115,4,'#544b41')
    }else{
      grad(0,0,256,256,'#e5ddc7','#aea998')
      for(let j=0;j<3600;j++)rect(r()*256,r()*256,2,1,r()>.5?'#fff4':'#1b222516')
      rect(0,0,256,2,'#38383261');rect(0,0,2,256,'#38383261')
    }
    c.restore()
   })
  })
  map.anisotropy=4
  const canvas=k.tex(512,512,c=>{
    c.fillStyle='#efd9b9';c.fillRect(0,0,512,512)
    for(let first=0;first<48;first+=8)k.phases(function courses(){
    for(let j=first;j<first+8;j++)for(let i=-1;i<16;i++){
     const x=i*32+j%2*16,y=j*512/48,v=floor(147+r()*93)
     c.fillStyle='rgb('+v+','+(v-9)+','+(v-12)+')';c.fillRect(x,y,30.69,9.53)
     c.fillStyle='#271f1b40';c.fillRect(x,y+8.42,30.4,1.075)
     for(let a=0;a<9;a++){c.fillStyle=r()>.5?'#fff4':'#291e203d';c.fillRect(x+r()*30,y+r()*9,1.21,1)}
    }
    })
  })
  canvas.wrapS=canvas.wrapT=T.RepeatWrapping;canvas.anisotropy=4
  const art=new T.MeshBasicMaterial({vertexColors:true,map}),wall=new T.MeshStandardMaterial({vertexColors:true,map:canvas,roughness:.84})
  art.userData.noShadow=true
  const result={art,wall,glazing:window.CityShopDepth?.(k)}
  k.phases(()=>cache.set(k.shared,result))
  return result
 }
 // Original graphics and artwork. One canvas per collection and one oak
 // swatch, shared across the five upper floors. The source photographs are
 // used only to check interior proportions, light and construction.
 const museumCache=new WeakMap()
 function museumMaterials(k){
   if(museumCache.has(k.shared))return museumCache.get(k.shared)
   if(typeof document==='undefined')return {}
   const {T}=k,r=k.rng(18973)
   const art=k.tex(1536,1536,c=>{
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
      const dot=(x,y,rad,col)=>{c.beginPath();c.fillStyle=col;c.arc(x,y,rad,0,2*PI);c.fill()}
      const swatches=[
       ['#eadcc2','#bad2cc','#0f414c','#e85c32','#bd944f','#201b1d'],
       ['#e4d5b6','#edf3e3','#191d20','#3d5151','#1a1c1f','#d6b679'],
       ['#142640','#b94431','#fcce5b','#274e58','#aa9949','#f5eace'],
       ['#d4aa81','#6b342d','#8a966e','#23372f','#f1cb7a','#1e242b'],
       ['#c6cecc','#8fabc0','#414a62','#795852','#453633','#c88f6a'],
       ['#eae3d4','#ef7827','#a51c32','#27467e','#222b42','#152631']
      ]
      for(let row=0;row<6;row++)k.phases(function paintings(){
        for(let j=0;j<6;j++){
          const p=swatches[(j+row)%6]
          c.save();c.translate(256*j,256*row);c.beginPath();c.rect(0,0,256,256);c.clip()
          rect(0,0,256,256,p[0])
          if(row===0){
            // Structures seen from a moving ferry, ink and washed pigment.
            for(let q=0;q<4;q++){
              const l=73+q*28+r()*21
              for(let x=-4;x<255;){
                const w=4+r()*31,h=9+r()*79
                rect(x,l-h,w,h,p[q+1])
                if(w>11)for(let u=0;u<w;u+=4)for(let y=5;y<h;y+=6)
                  if(r()>.5)rect(x+u,l-y,2,3,p[5]+'66')
                x+=w
              }
              rect(0,l,256,2,p[0])
            }
            for(let q=0;q<220;q++){
              const y=182+r()*78
              rect(r()*245,y,r()*34,r()*4,p[q%6]+'90')
            }
            dot(31+j*38,47,18,p[3])
          }else if(row===1){
            for(let a=0;a<29;a++){
              const x=r()*251,y=r()*272-41,u=(r()-.5)*93
              for(let j=0;j<13;j++){
                c.strokeStyle=p[1+a%5]+'78';c.lineWidth=r()*7
                c.beginPath();c.moveTo(x+j*.583,y)
                c.bezierCurveTo(x+u,y-21,x-u*.7,y+47+j,x+u*1.1,y+114);c.stroke()
              }
            }
          }else if(row===2){
            const horizon=83+r()*64
            for(let l=0;l<6;l++){
              const z=horizon+l*19
              c.fillStyle=p[5-l]+'b1';c.beginPath();c.moveTo(-10,279)
              const a=r()*125
              for(let i=0;i<=260;i+=3)c.lineTo(i,z+16*sin(i*.014+l)+24*cos(i*.034+a)+r()*6)
              c.lineTo(276,279);c.closePath();c.fill()
            }
            for(let i=0;i<132;i++){
              const x=r()*256,y=r()*60+193
              line(x,y,x-r()*2,y-r()*41,r()*1.2,p[i%6]+'86')
            }
          }else if(row===3){
            for(let q=0;q<17;q++){
              const a=r()*PI,b=17+r()*71
              c.save();c.translate(r()*231,r()*227);c.rotate(a)
              rect(-b,-b*.24,b*1.5,b*.34,p[q%6])
              if(q%4===2)dot(b*.12,b*.5,.41*b,p[(q+3)%6]+'b7')
              c.restore()
            }
          }else if(row===4){
            const a=1+j%3,u=49+r()*157,v=41+r()*148
            for(let q=0;q<210;q++){
              const t=q*PI/106
              line(129+134*cos(t),128+145*sin(t),u+42*cos(a*t),v+59*sin(a*t),.4+.56*r(),p[1+q%5]+'d9')
            }
          }else{
            for(let i=0;i<29;i++)for(let j=0;j<15;j++){
               const x=i*11-19+sin(j*.467+i*.208)*12,y=j*19-9
               const t=(sin(i*.631+j*.313)+1)*.5
               rect(x,y,7,t*13+4,p[1+floor(t*4.86)])
            }
          }
          for(let i=0;i<538;i++)rect(r()*256,r()*256,.8+r()*2,r()*4,i%2?'#fff1d42b':'#16131720')
          c.restore()
        }
      })
   })
   const plank=k.tex(768,512,c=>{
     c.fillStyle='#664126';c.fillRect(0,0,768,512)
     for(let a=0;a<16;a+=4)k.phases(function reclaimedBoards(){
      for(let j=a;j<a+4;j++){
        const y=j*32
        for(let x=-29-r()*319;x<768;){
          const w=234+r()*280
          c.fillStyle=['#c6966a','#ce9c74','#d9b187','#c3906c','#d4aa82'][floor(r()*5)]
          c.fillRect(x+.7,y+.74,w-1.5,30.79)
          for(let q=0;q<64;q++){
            const z=y+2+r()*27,a=x+2+r()*w*.619
            c.beginPath();c.moveTo(a,z)
            c.bezierCurveTo(a+w*.13,z+2,a+w*.28,z-2,a+w*(.12+r()*.249),z)
            c.lineWidth=.24+r()*.875;c.strokeStyle=q%2?'#fceed239':'#481a0c2a';c.stroke()
          }
          c.fillStyle='#fce2b993';c.fillRect(x+1,y+1,w-2,1)
          if(r()>.58){
            const u=x+16+r()*(w-32)
            c.beginPath();c.ellipse(u,y+17,5,2,0,0,2*PI);c.fillStyle='#6e462fcf';c.fill()
            for(let l=0;l<3;l++){c.beginPath();c.ellipse(u,y+17,9+7*l,3+l,0,0,2*PI);c.strokeStyle='#854e3262';c.stroke()}
          }
          x+=w
        }
      }
     })
   })
   plank.wrapS=plank.wrapT=T.RepeatWrapping;plank.repeat.set(1/4.12,1/2.748);plank.anisotropy=4
   const signs=k.tex(1024,512,c=>{
     const lines=[...wings.map(f=>f.floor+'    '+f.title.toUpperCase()),
       'ELEVATORS    ↑','OUTDOOR GALLERY    →','STUDIO BAR','←    GALLERIES','EDUCATION CENTER','THEATER',
       'KAUFMAN GALLERY','TERRACE    →','EXHIBITIONS','WHITNEY']
     for(let [i,label] of lines.entries()){
       const x=i%2*512,y=floor(i/2)*64
       c.fillStyle=i<6?'#16191c':'#f4f2ea';c.fillRect(x,y,512,64)
       c.fillStyle=i<6?'#f6f3ea':'#171918';c.font='bold 36px Arial';c.textAlign='center';c.textBaseline='middle'
       c.fillText(label,x+256,y+34,476)
     }
   })
   const deck=k.tex(512,512,c=>{
     c.fillStyle='#6c767c';c.fillRect(0,0,512,512)
     for(let j=0;j<4;j++)for(let i=0;i<4;i++){
       c.fillStyle=['#c8c8c6','#c2c2be','#b5b5b4','#cbccc9'][floor(4*r())]
       c.fillRect(i*128+1,j*128+1,126,126)
       c.fillStyle='#f4f5ef';c.fillRect(i*128+1,j*128+1,125,1)
     }
     for(let j=0;j<2300;j++){
       c.fillStyle=j%2?'#4b48442b':'#fcfbfa53'
       c.fillRect(r()*512,r()*512,r()*3,r()*2)
     }
   })
   deck.wrapS=deck.wrapT=T.RepeatWrapping;deck.repeat.setScalar(1/3.401)
   // Bake soft object contacts once. World-space addressing lets every
   // wall, alcove and bench share the oak and stone surface materials.
   const ao=k.tex(1536,912,c=>{
     c.fillStyle='#ffffff';c.fillRect(0,0,1536,912)
     for(let [i,f] of wings.entries())if(i)k.phases(function contactLight(){
       c.save()
       c.translate((i%2)*768,floor(i/2)*304)
       c.beginPath();c.rect(0,0,768,304);c.clip()
       const shadow=(x,z,w,d,bias=.976)=>{
         const l=(x+84-w*.5)*8,t=(z+36-d*.5)*8
         for(let j of [7,4.5,2.6,1.37,.36]){
           c.fillStyle='rgba(0,0,0,'+(.207*bias/(j*.169+1))+')'
           c.fillRect(l-j,t-j,w*8+j*2,d*8+j*2)
         }
       }
       for(let [x,z,w,d,t] of furniture[f.floor]){
         const h=t==='seat'?.744:t==='table'?.551:t==='desk'?.521:1.029
         shadow(x,z,w,d,h)
       }
       const {lo:l,hi:r,N:a,S:b}=f
       shadow((l+r)/2,b+.146,r-l,.291)
       if(i===2){
         shadow((l-7.433)/2,a-.143,-7.433-l,.286)
         shadow((-3.588+r)/2,a-.143,3.588+r,.286)
         shadow(-7.521,-26.997,.249,15.47)
         shadow(-2.359,-34.811,10.313,.289)
       }else shadow((l+r)/2,a-.143,r-l,.286)
       shadow(l-.079,(a+b)/2,.186,b-a,.792)
       shadow(r+.077,(a+b)/2,.175,b-a,.743)
       shadow((hallEnds[0]+hallEnds[1])/2,(liftWall+a)/2,hallEnds[1]-hallEnds[0],liftWall-a)
       if(i===1){
         for(const s of both)shadow(-73.515,-10.342+s*3.926,13.526,5.921,.88)
         shadow(-62.231,-10.342,3.461,12.306,.803)
       }
       c.restore()
     })
   })
   ao.colorSpace=T.NoColorSpace;ao.minFilter=T.LinearFilter;ao.generateMipmaps=false
   const mat=(o={})=>new T.MeshStandardMaterial({roughness:.655,...o})
   const result={
      art:mat({map:art,roughness:.643,emissive:0x222222,emissiveMap:art}),
      signs:new T.MeshBasicMaterial({map:signs}),wall:mat({color:0xdeddd7,roughness:.84}),
      maple:mat({map:plank,roughness:.337}),stone:mat({map:deck,roughness:.663}),
      lamp:new T.MeshBasicMaterial({color:0xfff5df}),
      pane:mat({color:0xa6bec6,metalness:.223,roughness:.093,transparent:true,opacity:.181,depthWrite:false,side:T.DoubleSide}),
      metal:mat({color:0xacb1b4,metalness:.42,roughness:.381}),
      seats:mat({color:0x3c3c64,roughness:.942}),
      projector:new T.MeshBasicMaterial({color:0x96dafa}),
      bronze:mat({color:0x784b31,metalness:.56,roughness:.367}),
      film:new T.MeshBasicMaterial({color:0xeee3cc})
   }
   for(const name of ['signs','lamp','pane','film'])result[name].userData.noShadow=true
   for(const name of ['wall','maple','stone','metal','bronze','art','pane','seats']){
     const material=result[name]
     material.customProgramCacheKey=()=> 'WhitneyHall2'+(name==='bronze'?'metal':name)
     material.onBeforeCompile=s=>{
       s.uniforms.Worigin={value:new T.Vector3(-1512.6,k.height?.(-1512.6,-1247.3)||0,-1247.3)}
       s.vertexShader='varying vec3 posMuseum;uniform vec3 Worigin;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vec3 p0=(modelMatrix*vec4(transformed,1.)).xyz-Worigin;
         posMuseum=vec3(dot(p0.xz,vec2(.875174,-.483807)),p0.y,dot(p0.xz,vec2(.483807,.875174)));
       `)
       s.uniforms.Wcontacts={value:ao}
       s.fragmentShader='uniform sampler2D Wcontacts;varying vec3 posMuseum;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         float h=posMuseum.y;
         float Y=h<6.7?0.:h<14.92?7.411:h<24.4?15.151:h<31.765?24.573:h<38.91?31.876:39.057;
         float east=h<14.92?-16.386:h<24.4?9.692:h<31.765?-4.916:h<38.91?-17.916:-30.816;
         vec2 q=posMuseum.xz;
         float day=1.-smoothstep(.3,11.4,min(abs(q.x-east),abs(q.x+82.12)));
         float t=h-Y;
         float lamp=1.-smoothstep(.0,2.696,length(vec2(mod(q.x+2.49,4.28)-2.14,mod(q.y+1.6,4.46)-2.23)));
         float graz=1.-min(1.,abs(dot(normal,normalize(vViewPosition))));
         float level=h<6.7?0.:h<14.92?1.:h<24.4?2.:h<31.765?3.:h<38.91?4.:5.;
         vec2 uvAO=(vec2(mod(level,2.),floor(level/2.))+(q+vec2(84.,36.))/vec2(96.,38.))/vec2(2.,3.);
         float contact=texture2D(Wcontacts,vec2(uvAO.x,1.-uvAO.y)).r;
         contact=mix(contact,1.,smoothstep(.016,.177,abs(t)));
         float edge=min(1.,smoothstep(0.,.67,t));
         vec3 spill=vec3(1.,.953,.871)*(.286+.18*lamp)+vec3(.311,.377,.456)*day;
         ${name==='maple'?`
           vec3 rayW=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
           float fall=1.-smoothstep(.01,2.28,abs(mod(q.y+3.24,4.46)-2.23));
           float specW=pow(graz,3.2);
           float rails=1.-smoothstep(.05,.41,abs(mod(q.x+rayW.x*3.14,4.28)-2.14));
           outgoingLight=outgoingLight*.731+diffuseColor.rgb*spill*(.738+.182*fall);
           outgoingLight+=specW*(vec3(.082,.063,.044)*(1.+rails)+vec3(.242,.301,.356)*day);
           outgoingLight*=.17+.83*contact;
           if(level==1.&&q.x< -60.3)outgoingLight*=vec3(.664,.542,.729);
         `:name==='stone'?`
           outgoingLight*=.29+.71*contact;
         `:name==='seats'?`
           float edgeW=abs(dot(normalize(vViewPosition),normal));
           float aisle=1.-smoothstep(1.,6.,abs(q.y+10.342));
           float stage=smoothstep(-81.,-66.,q.x);
           float sidelight=1.-smoothstep(.08,1.98,abs(mod(q.x+3.44,3.304)-1.652));
           outgoingLight*=.981;
           outgoingLight+=vec3(.118,.058,.141)*(.283+.563*sidelight+.579*aisle)*(.191+.77*stage);
           outgoingLight+=vec3(.091,.067,.128)*pow(1.-min(1.,edgeW),2.);
         `:name==='pane'?`
           float f=pow(graz,2.);
           vec3 direction=reflect(normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz),normalize((vec4(normal,0.)*viewMatrix).xyz));
           float sky=smoothstep(.03,.334,direction.y);
           outgoingLight=mix(vec3(.066,.094,.12),vec3(.44,.681,.86),sky)+.06*f;
           diffuseColor.a=.11+.192*f;
         `:name==='metal'||name==='bronze'?`
           float ripple=abs(sin(163.*posMuseum.y))*.464+abs(sin(173.*q.x+2.61*h))*.214;
           float polish=pow(abs(dot(normalize(vViewPosition),normal)),5.);
           outgoingLight=outgoingLight+diffuseColor.rgb*(.184+.026*ripple+.228*polish);
           outgoingLight+=vec3(.127,.161,.188)*(1.-graz)*day;
         `:name==='art'?`
           outgoingLight=outgoingLight*.772+diffuseColor.rgb*(.451+.147*lamp)*vec3(1.,.961,.944);
         `:`
           float glare=1.-smoothstep(.02,2.831,abs(mod(q.x+1.7,3.04)-1.52)+abs(t-2.21)*.529);
           float focus=1.-smoothstep(.027,1.337,abs(mod(q.x+1.7,3.04)-1.52)+abs(t-3.71)*.286);
           outgoingLight=(outgoingLight*.711+diffuseColor.rgb*(spill*.728+.211*glare+.102*focus))*(.548+.452*edge);
         `}
         #include <opaque_fragment>
       `)
     }
   }
   result.film.customProgramCacheKey=()=> 'WhitneyScreen2'
   result.film.onBeforeCompile=s=>{
     s.uniforms.loopTime=k.time||{value:0}
     s.vertexShader='varying vec2 sceneUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        sceneUV=uv;
     `)
     s.fragmentShader='uniform float loopTime;varying vec2 sceneUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=sceneUV;
       float time=loopTime*.024;
       vec3 poster=mix(vec3(.821,.536,.272),vec3(.046,.162,.289),p.y);
       poster+=vec3(.862,.593,.314)*(1.-smoothstep(.071,.081,length((p-vec2(.67,.632))*vec2(1.88,1.))));
       for(int i=0;i<4;i++){
         float n=float(i);
         float coord=(p.x+time*(1.+n*.47))*(35.-n*4.);
         float top=.35+.255*fract(sin(floor(coord)*7.148+n*.79)*397.47)-n*.061;
         vec3 paint=mix(vec3(.263,.171,.177),vec3(.017,.032,.051),n/3.);
         if(p.y<top&&p.y>.174)poster=paint;
         if(p.y>top-.137&&p.y<top&&abs(fract(coord*4.)-.5)<.23&&abs(fract(p.y*47.)-.5)<.21&&sin(coord*.4)>0.)poster+=vec3(.46,.253,.102);
       }
       if(p.y<.179){
         float wake=sin(p.x*147.+sin(p.y*126.)+time*9.)*.066+sin(p.y*184.+time*17.)*.077;
         poster=vec3(.09,.125,.154)+vec3(.58,.244,.11)*(.5+.5*cos(p.x*16.+wake*9.))*smoothstep(.0,.14,p.y);
       }
       outgoingLight=poster;
       #include <opaque_fragment>
     `)
   }
   k.phases(()=>museumCache.set(k.shared,result))
   return result
 }
 function build(k,list,grade,lod){
  const {T,box:B,plane:P,group:G,rod:R}=k,m=lod?{}:palette(k)
  const M=new T.Matrix4(),p=new T.PlaneGeometry(),col=new T.Color(),e=new T.Euler(),v=new T.Vector3()
  p.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  function panel(x,y,z,w,h,id,rot=0,tint=0xffffff,pitch=0,word=false){
    if(w<=0||h<=0)return
    let left=id%8*256,base=word?floor(id/8)*48:1024+floor(id/8)*256,H=word?48:256
    col.set(tint)
    for(let i=0;i<4;i++){
      p.attributes.color.setXYZ(i,col.r,col.g,col.b)
      p.attributes.uv.setXY(i,(left+(i%2?254:2))/2048,1-(base+(i<2?2:H-2))/2048)
    }
    k.add(p,m.art||0x575552,M.makeRotationFromEuler(e.set(pitch,rot,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
  }
  function sign(s,x,y,z,w,h,ry=0){
    let n=text.indexOf(String(s))
    if(n>=0)panel(x,y,z,w,h,n,ry,0xffffff,0,true)
  }
  function wall(x,y,z,w,h,color){
    if(w<=0||h<=0)return
    if(!m.wall)return P(x,y,z,w,h,color)
    col.set(color)
    for(let i=0;i<4;i++){
      p.attributes.color.setXYZ(i,col.r,col.g,col.b)
      p.attributes.uv.setXY(i,(x+w*((i%2)-.5))/3.52,(y+h*(i<2?.5:-.5))/3.52)
    }
    k.add(p,m.wall,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  function pane(x,lo,z,w,h,state){
    if(!m.glazing)return panel(x,lo+h*.5,z,w,h,20)
    m.glazing.userData.encode(p,x,lo,lo+h,w,state?.display||0,state)
    k.add(p,m.glazing,M.makeScale(w,h,1).setPosition(x,lo+h*.5,z))
  }
  function shell(q,color,height){
    const g=new T.ExtrudeGeometry(new T.Shape(q.p.map(([x,z])=>new T.Vector2(x,-z))),{depth:height+.891,bevelEnabled:false})
    g.rotateX(-half);g.translate(0,-.891,0)
    if(lod||!m.wall){k.add(g,color);g.dispose();return}
    const {position:a,normal:n,uv}=g.attributes,ix=[],vc=[]
    const live=q.room?.active?q.faces.find(o=>o.room):null
    const roof=new T.Color(0x776f66),body=new T.Color(color)
    for(let i=0;i<a.count;i++){
      let x=a.getX(i),z=a.getZ(i),y=a.getY(i),flat=abs(n.getY(i))>.8
      let c=flat?roof:body
      uv.setXY(i,(flat?x:x*n.getZ(i)-z*n.getX(i))/3.52,(flat?z:y)/3.52)
      vc.push(c.r*1.45,c.g*1.45,c.b*1.45)
      if(!(i%3)&&(!live||n.getX(i)*live.s+n.getZ(i)*live.c<.997||abs(live.uv(x,z)[1])>.005))ix.push(i,i+1,i+2)
    }
    if(live)g.setIndex(ix)
    g.setAttribute('color',new T.Float32BufferAttribute(vc,3));k.add(g,m.wall);g.dispose()
  }
  function painting(id,x,y,z,w,h,angle){
   G(x,y,z,angle,()=>{
    B(.024,-.038,.012,w+.11,h+.1,.029,0x857f70)
    B(0,0,.046,w+.069,h+.062,.098,id%2?0x544630:0x2c2a27)
    panel(0,0,.104,w,h,id%12)
    panel(w*.5+.236,-h*.388,.024,.167,.133,30)
   })
  }

  function framePane(x,y,z,w,h,seed){
   if(lod||!m.glazing)return P(x,y,z,w,h,0x3b454a)
   m.glazing.userData.encode(p,x,y-h*.5,y+h*.5,w,0,null,seed)
   k.add(p,m.glazing,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  function arch(x,y,z,w,h,depth,c){
    let x0=x+w/2,y0=y
    for(let i=1;i<=10;i++){
     const a=i*PI/10,X=x+w*.5*cos(a),Y=y+h*sin(a)
     B((x0+X)*.5,(y0+Y)*.5,z,hypot(X-x0,Y-y0)+.011,.128,depth,c,0,0,atan2(Y-y0,X-x0))
     x0=X;y0=Y
    }
  }
  // The floors are physically open at both short elevations. We keep
  // the lobby, terraces and upstairs rooms on one shared local datum.
  const mm=list===null&&!lod?museumMaterials(k):{}
  function canvas(x,y,z,w,h,rot,mat,u=0,t=0,du=1,dt=1,pitch=0){
    for(let i=0;i<4;i++)p.attributes.uv.setXY(i,u+(i%2)*du,t+(i<2?dt:0))
    k.add(p,mat??silver,M.makeRotationFromEuler(e.set(pitch,rot,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
  }
  function word(id,x,y,z,w,rot=0,height=w*.125){
    canvas(x,y,z,w,height,rot,mm.signs,id%2*.5+.001,.876-floor(id/2)*.125,.498,.123)
  }
  function guest(x,z,angle,role='view',seat=0,y=0,turn=0){
    const t=k.frame().elements,seats=k.parent.userData.diners??=[]
    seats.push([t[12]+t[0]*x+t[8]*z,t[14]+t[2]*x+t[10]*z,atan2(t[8],t[10])+angle,t[13]+y,seat,false,turn,false,role])
  }
  function bank(i){
    const f=wings[i],h=i?f.H-f.y:5.93,back=i?f.N-.091:-18.633,l=hallEnds[0],r=hallEnds[1]
    B((l+r)/2,h/2,(back+liftWall)/2,r-l,h+.036,liftWall-back,mm.wall??chalk)
    for(let j=0;j<3;j++){
      const x=liftX+2.735*j,Z=liftWall+.067
      B(x,1.564,Z,2.198,3.124,.161,0x414549)
      for(const s of both){
        B(x+s*1.037,1.511,Z+.062,.129,3.023,.124,mm.metal??silver)
        B(x+s*.482,1.467,Z+.087,.947,2.871,.035,mm.metal??silver)
        B(x+s*.942,1.467,Z+.114,.016,2.767,.021,0x727e81)
        B(x+s*.453,.035,Z+.074,.898,.047,.211,0x878889)
      }
      B(x,2.996,Z+.091,2.121,.197,.101,mm.metal??silver)
      B(x,3.327,Z-.007,.396,.168,.086,iron)
      for(const s of both)B(x+s*.031,3.314,Z+.057,.085,.032,.027,j===0?mm.lamp??cream:0x8f8a83,0,0,s*-.722)
      if(j!==2){
        B(x+1.366,1.211,Z,.156,.528,.127,0x565d64)
        for(const y of [1.131,1.286])R(x+1.366,y,Z+.062,x+1.366,y,Z+.097,.046,y>1.211?mm.lamp??chalk:silver,10)
      }
    }
    word(i,liftX+2.713,4.275,liftWall+.049,5.211)
    word(6,liftX,3.808,liftWall+.056,1.912)
    for(const s of both){
      B((s<0?l:r)-s*.055,1.294,liftWall+.016,.051,2.574,.046,0xbfb9aa)
    }
  }
  function framed(n,x,y,z,w,h,a){
    const id=((n%36)+36)%36
    G(x,y,z,a,()=>{
      const mat=id%3===0?mm.bronze??bronze:id%3===1?0x2a2823:0xb59060
      B(.042,-.061,.011,w+.186,h+.204,.021,0x8c8e86)
      B(0,0,.061,w+.122,h+.122,.108,mat)
      B(0,0,.124,w+.066,h+.066,.027,0xe4decd)
      canvas(0,0,.145,w,h,0,mm.art,id%6/6+.001,1-(floor(id/6)+1)/6+.001,1/6-.002,1/6-.002)
      panel(w*.5+.244,-h*.379,.035,.198,.142,30)
    })
  }
  // Three-sided frameless vestibules and the fluted mullions of the
  // river and city windows. Clear glass takes on a higher Fresnel tint
  // at grazing angles without obscuring pedestrians on the terraces.
  function pictureWindow(x,a,b,h,door,north=false,fins=false){
    const frame=0x455159,c=(a+b)*.5,span=b-a
    G(x,0,c,north?-half:half,()=>{
      function part(left,right,bottom=0,top=h){
        if(right-left<.05)return
        const n=ceil((right-left)/1.793),W=(right-left)/n,d=top-bottom,H=(top+bottom)*.5
        P((left+right)/2,H,0,right-left-.012,d,mm.pane??0x8da1ab)
        for(let j=0;j<=n;j++){
          const u=left+j*W
          B(u,H,.012,.069,d+.014,.181,frame)
          if(j===n||!fins||bottom)continue
          B(u+.5*W,h-.478,1.249,.094,.116,2.342,silver)
          B(u+.5*W,h-.287,2.327,W-.019,.179,.198,0xa6b4ba)
          R(u+.5*W,h-.437,.51,u+.5*W,h-.142,2.291,.021,frame,5)
        }
        for(const y of bottom?[h-.189]:[.122,1.188,3.522,h-.187]){
          B((left+right)/2,y,.047,right-left,.068,.133,frame)
        }
      }
      if(door!==undefined){
        const u=c-door,w=1.326
        part(-span/2,u-w);part(u+w,span/2);part(u-w,u+w,3.111)
        B(u,3.126,0,2*w+.134,.228,.346,frame)
        for(const s of both){
          B(u+s*w,1.541,0,.118,3.128,.241,frame)
          G(u+s*(w-.031),0,.064,s*1.422,()=>{
            const t=-s*.644
            P(t,1.473,0,1.264,2.819,mm.pane??silver)
            for(let h of [.149,1.045,2.927])B(t,h,0,1.296,.055,.051,silver)
            B(t*2,1.511,0,.051,2.921,.063,frame)
            B(t*1.713,1.14,.075,.028,.578,.126,0x858379)
          })
        }
        word(9,u,3.71,.145,2.217)
        word(13,u,3.71,-.145,2.217,PI)
      }else part(-span/2,span/2)
      B(0,.048,0,span,.081,.183,iron)
    })
  }
  function barrier(x,z,X,Z,y=0,rise=0){
    const d=hypot(X-x,Z-z),n=ceil(d/1.723)
    if(!d)return
    const yaw=atan2(z-Z,X-x),slope=atan2(rise,d)
    for(let h of [.126,.269,.416,.565,.713,.862,.998,1.169]){
      let r=h>1.16?.067:.015
      B((x+X)*.5,y+h+rise*.5,(z+Z)*.5,hypot(d,rise),r,r, h>1.16?mm.metal??silver:0x57646b,yaw,0,slope)
    }
    for(let j=0;j<=n;j++){
      const t=j/n
      B(x+(X-x)*t,y+.584+rise*t,z+(Z-z)*t,.057,1.169,.054,0x53636a,yaw)
    }
  }
  function flights(f){
    const h=(f.Y-f.y)/2,count=21,pitch=atan2(h,f.b-f.a)
    function landing(l,r,z,Z,y){
      B((l+r)/2,y-.145,(z+Z)/2,r-l,.263,Z-z,0x636e75)
      P((l+r)/2,y,(z+Z)/2,r-l,Z-z,mm.stone??silver,0,-half)
    }
    landing(f.low-.961,f.a,firstZ-.961,towerZ,f.y)
    landing(f.b,f.turn+.96,lastZ-.96,firstZ+.96,f.y+h)
    landing(f.high-.96,f.a,lastZ-.96,lastZ+.96,f.Y)
    landing(f.high-.96,f.high+.96,lastZ+.96,towerZ,f.Y)
    for(let j=0;j<2;j++){
      const z=j?lastZ:firstZ,sign=j?-1:1,t=(f.b-f.a)/count,y=j?f.Y:f.y
      for(let n=0;n<count;n++){
        const x=f.a+(n+.5)*t,H=y+(n+.5)*sign*h/count
        B(x,H-.074,z,t-.004,.126,1.889,0x71808a)
        B(x-sign*(t*.5-.024),H-.01,z,.044,.031,1.914,mm.metal??silver)
      }
      for(let s of both){
        const Z=z+s*.938
        B((f.b+f.a)/2,y+h*sign/2-.211,Z,hypot(f.b-f.a,h),.251,.164,0x515e68,0,0,pitch*sign)
        barrier(f.a,Z,f.b,Z,y,h*sign)
      }
    }
    const lo=f.low-.96,hi=f.high-.96,t=f.turn+.96
    barrier(lo,towerZ,lo,firstZ-.96,f.y)
    barrier(lo,firstZ-.96,f.a,firstZ-.96,f.y)
    barrier(f.b,firstZ+.96,t,firstZ+.96,f.y+h)
    barrier(t,firstZ+.96,t,lastZ-.96,f.y+h)
    barrier(t,lastZ-.96,f.b,lastZ-.96,f.y+h)
    barrier(hi,towerZ,hi,lastZ-.96,f.Y)
    barrier(hi,lastZ-.96,f.a,lastZ-.96,f.Y)
    barrier(f.high+.96,towerZ,f.high+.96,lastZ+.96,f.Y)
    barrier(f.high+.96,lastZ+.96,f.a,lastZ+.96,f.Y)
    for(const z of [lastZ-.788,firstZ+.79]){
      const y=f.y-2.839
      R(f.turn+.513,y,z,f.turn+.513,f.y+h-.262,z,.116,0x4c5961)
      R(f.b-1.311,f.y-.527,z,f.turn+.513,f.y+h-.262,z,.061,silver)
    }
    R(lo-.521,f.y-.487,lastZ,lo-.521,f.Y-.13,lastZ,.136,0x54636a)
  }
  function museumSlab(i){
    const f=wings[i],H=f.H-f.y,{lo:l,hi:r,N:a,S:b}=f,w=r-l,d=b-a,x=(l+r)/2,z=(a+b)/2
    const stucco=mm.wall??chalk
    const made=(l,r,a,b,mat=mm.maple??bronze)=>{
      if(r<=l||b<=a)return
      B((l+r)/2,-.118,(a+b)/2,r-l+.034,.187,b-a+.036,0x8f9696)
      P((l+r)/2,0,(a+b)/2,r-l,b-a,mat,0,-half)
    }
    const north=(l,r,z=a)=>{
      if(r-l<.01)return
      B((l+r)/2,H*.5,z-.098,r-l,H+.14,.196,stucco)
      B((l+r)/2,.079,z+.029,r-l,.153,.053,0x88867f)
    }
    const room=(l,r,a,b)=>{
      made(l,r,a,b)
      B((l+r)/2,H+.041,(a+b)/2,r-l,.085,b-a,stucco)
    }
    room(l,r,a,b)
    const south=f.floor<=5?b+.083:b+.03
    B(x,H/2,south,w,H+.143,.171,stucco)
    B(x,.074,b-.062,w,.146,.044,0x88867f)
    if(i===1){
      B(-49.347,H*.5,-1.242,66.298,H+.192,.138,0x9ba9b1)
      B(l-.066,H*.5,z,.138,H+.108,d,0x46505a)
    }else{
      pictureWindow(l,a,b,H,undefined,true)
      if(i===2)B(-36.338,H*.5,-.022,92.169,H+.147,.111,0x9aabb0)
    }
    north(l,hallEnds[0]);north(hallEnds[1],i===2?-7.433:r)
    if(i===2)north(-3.588,r)
    bank(i)
    pictureWindow(r,a,b,H,f.door,false,i>=4)
    if(i===2){
      // The detached Kaufman Gallery at the north-east corner is reached
      // from the main wing through a short bridge, glazed toward the city.
      const L=-7.433,R=-3.588,A=-34.676,Z=-24.39,D=2.856
      room(L,R,Z,a)
      B(L-.099,H*.5,(a+Z)/2,.207,H+.139,a-Z,stucco)
      pictureWindow(R,Z,a,H)
      room(L,D,A,Z)
      north(L,R,A)
      pictureWindow(D,A,Z,H,-28.176)
      B(L-.094,H*.5,(A+Z)/2,.184,H+.095,Z-A,stucco)
      B((R+D)/2,H*.5,Z+.085,D-R,H+.046,.178,stucco)
      B((D+R)/2,H*.5,A-.088,D-R,H+.048,.171,stucco)
      made(D,9.691,A,Z,mm.stone??silver)
      barrier(D,A,9.671,A);barrier(9.671,A,9.671,Z);barrier(9.671,Z,D,Z)
      B(-2.284,-.161,-29.459,10.728,.267,10.711,0x96a6ad)
      B(1.095,-2.171,-29.502,16.927,3.963,10.193,0x95a1a6)
      B(-5.512,-2.16,(Z+a)/2,3.977,3.857,a-Z,0x98a6ad)
      word(12,(L+R)/2,3.167,a+.184,3.219)
      B((L+R)/2,3.162,a+.155,R-L,.522,.037,stucco)
      for(let j=0;j<3;j++)framed(22+j,L+.023,2.197,A+1.738+3.385*j,2.293,2.552,half)
      framed(31,-1.227,2.321,A+.022,4.77,3.179,0)
      framed(9,-.319,2.072,Z-.022,4.327,2.763,PI)
      guest(-4.083,-31.286,-half,'browse')
    }
    if(i>2){
      const E=f.east,S=f.south
      made(r,E,towerZ,S,mm.stone??silver)
      if(i===3)B(-36.463,-.384,-.286,92.462,.641,.697,0x9baeb8)
      barrier(i===3?-82.538:r,S,E,S)
      barrier(E,S,E,towerZ)
      let from=r
      const breaks=[]
      for(let q of crossings){
        if(i===q.i)breaks.push(q.low)
        if(i===q.i+1)breaks.push(q.high)
      }
      for(let x0 of breaks.sort((a,b)=>a-b)){
        if(x0-.95>from)barrier(from,towerZ,x0-.95,towerZ)
        from=x0+.95
      }
      if(E>from)barrier(from,towerZ,E,towerZ)
      // This small deck return closes the gap under the sloping skin.
      B(r-.079,H*.5,(b+S)*.5,.156,H+.021,S-b,0x9faeb5)
    }
  }
  function museumLights(i){
    const f=wings[i],h=f.H-f.y,d=f.S-f.N,w=f.hi-f.lo,z=(f.S+f.N)*.5
    const L=i===1?-59.953:f.lo,r=f.hi,len=r-L,n=ceil(len/4.752),m=ceil(d/4.653)
    for(let j=0;j<m;j++){
      const u=f.N+(j+.5)*d/m
      B((L+r)/2,h-.363,u,len-.155,.076,.134,0x4a5154)
      for(let k=0;k<n;k++){
        const X=L+(k+.5)*len/n
        B(X,h-.174,u,.049,.376,.045,0x888884)
        B(X,h-.429,u,1.673,.071,.342,0x6d706c)
        P(X,h-.467,u,1.602,.281,mm.lamp??chalk,0,half)
      }
    }
    for(let j=0;j<n;j++){
      const x=L+(j+.5)*len/n
      B(x,h-.127,z,.147,.252,d-.187,0x9d9f9d)
      if(j%2===0)B(x+.731,h-.063,z,.083,.127,d-.209,0x797b76)
      for(let s of both){
        const u=z+s*(d/2-1.304)
        B(x,h-.271,u,.171,.117,.213,0x777c7d)
        R(x,h-.296,u,x,h-.619,u+s*.234,.11,0x35393b,6)
        R(x,h-.609,u+s*.237,x,h-.643,u+s*.253,.091,mm.lamp??chalk,6)
      }
    }
    if(i===2){
      for(let j=0;j<4;j++){
        const x=-6.511+j*2.709
        B(x,h-.217,-29.451,.143,.437,10.106,0x737d80)
        P(x,h-.438,-29.451,.127,8.766,mm.lamp??chalk,0,half)
      }
    }
  }
  function wallShows(i){
    const f=wings[i],h=f.H-f.y
    // Vary dimensions and rhythm from room to room. The fifth floor is
    // the large temporary exhibition space, the eighth has low prints.
    function row(l,r,z,ang,first,span=4.895){
      const n=max(1,floor((r-l)/span)),W=(r-l)/n
      for(let j=0;j<n;j++){
        const u=l+(j+.5)*W,jj=j+first
        const w=min(W*.729,1.629+.612*((jj*7)%5)),h=1.622+((jj*11)%4)*.521
        framed(jj,u,1.982+.239*(h-2),z,w,h,ang)
      }
    }
    if(i===1){
      row(-59.8,-35.035,f.S-.01,PI,23)
      row(-34.492,-16.766,f.S-.01,PI,7,3.425)
      row(-59.564,-51.129,f.N+.019,0,19)
      row(-40.67,-17.023,f.N+.019,0,2)
      word(11,-60.037,2.934,-7.791,2.134,half)
      word(10,-34.511,2.667,-2.902,2.534,half)
      guest(-31.59,-13.67,PI,'browse')
      guest(-21.113,-6.363,0,'browse')
    }
    if(i===2){
      row(-82.036,-27.477,f.S-.016,PI,4,6.5)
      row(-26.441,8.981,f.S-.016,PI,16,5.869)
      row(-81.82,-69.295,f.N+.021,0,29)
      row(-68.766,-51.081,f.N+.021,0,31)
      row(-40.794,-34.031,f.N+.021,0,20)
      row(-33.33,-15.092,f.N+.021,0,27)
      row(-13.984,-7.793,f.N+.021,0,19)
      row(-3.213,9.125,f.N+.021,0,26)
      guest(-56.771,-3.312,0,'browse')
      guest(-31.574,-16.169,-half,'photo')
      guest(-7.315,-9.151,0,'browse')
      guest(8.527,-26.085,.344,'view')
    }
    if(i>=3){
      row(f.lo+.587,hallEnds[0]-.615,f.N+.022,0,6*i,5.606)
      if(i!==5)row(hallEnds[1]+.456,f.hi-.871,f.N+.022,0,1+5*i,5.46)
      row(f.lo+.521,f.hi-.841,f.S-.062,PI,7*i+6,i===5?3.631:6.329)
      if(i===3){
        guest(-26.74,-19.768,PI,'browse')
        guest(8.719,-8.956,half,'view')
      }else if(i===4){
        guest(-78.664,-14.466,-half,'view')
        guest(-13.531,-10.424,2.554,'photo')
      }else{
        guest(-35.931,-18.578,PI,'order')
        guest(-61.714,-17.826,2.324,'browse')
      }
    }
  }
  // Studio Bar has side-light from both the terrace and the north
  // monitors. A small original ceramic relief turns the corner at the
  // counter. The individual colored tiles are a single vertex-color batch.
  function studioBar(w,d,h){
    const oak=mm.maple??bronze
    B(0,.521,0,w-.241,1.034,d-.228,oak)
    B(0,.129,d/2-.052,w-.16,.204,.074,0x886543)
    for(let i=-22;i<=22;i++){
      B(i*.161,.577,d/2-.095,.157,.898,.091,[0xb68d68,0xc09570,0xc69e79,0xbc9871][(i+24)%4])
    }
    for(let s of both){
      B(s*3.721,h/2,0,.108,h,d,0xc1976f)
      B(s*3.288,.204,.534,.049,.293,.047,0x8e694a)
    }
    R(-3.277,.284,.554,3.276,.284,.554,.027,mm.bronze??bronze,8)
    B(0,1.676,-2.168,w+.703,3.427,.149,0xd7cbbd)
    B(0,2.536,-2.055,3.794,.528,.061,0xf1f1e8)
    word(8,0,2.539,-2.009,3.713)
    B(0,.611,-1.979,7.706,1.178,.481,0x937258)
    for(let j=0;j<2;j++){
      const y=1.254+j*.429
      B(0,y,-1.957,w-.364,.064,.42,0x8b7052)
      for(let n=0;n<16;n++){
        const X=(n-7.5)*.369,h=.162+.049*((n+j)%3),c=[0x624833,0x395144,0x79473c,0xd8c8b1][(n+j)%4]
        R(X,y+.039,-1.95,X,y+h,-1.95,.072,c,6)
        R(X,y+h,-1.95,X,y+h+.091,-1.95,.034,c,5)
        B(X,y+h*.63,-1.866,.099,.068,.017,0xeee1c2)
      }
    }
    guest(1.404,-1.11,0,'clerk')
    for(let s of both){
      const X=2.261*s
      B(X,1.278,0,.631,.272,.428,0x343334)
      B(X,1.422,.23,.606,.038,.042,silver)
      for(let j=0;j<8;j++){
        const x=s*(.502+.174*j)
        R(x,1.141,.239,x,1.245,.239,.061,0xe6dfd7,7)
        B(x+.054,1.198,.249,.073,.05,.036,0xf6f2ea)
      }
      // Bouquet of thin stems, in a porcelain urn.
      const X0=3.181*s,r=k.rng(s===1?94731:16793)
      R(X0,1.138,0,X0,1.601,0,.194,mm.wall??chalk,11)
      R(X0,1.552,0,X0,1.651,0,.223,0xb1aaa1,11)
      R(X0,1.625,0,X0,1.666,0,.182,0x413726,12)
      for(let i=0;i<13;i++){
        const a=i*2.37,b=.218+.452*r(),u=X0+b*sin(a),v=b*cos(a),y=2.246+.494*r()
        R(X0,1.644,0,u,y,v,.016,0x51442b,4)
        for(let j=0;j<3;j++){
          let A=a+j*1.717,x=u+sin(A)*.34,z=v+cos(A)*.312,Y=y+.341*r()
          R(u,y,v,x,Y,z,.009,0x5b5b34,4)
          for(let n=0;n<12;n++){
            const t=r(),color=[0x598039,0x779344,0x395431,0x55733a,0x406535][floor(r()*5)]
            const U=x*t+u*(1-t)+(r()-.5)*.254,V=z*t+v*(1-t)+(r()-.5)*.24,T=y*(1-t)+Y*t+(r()-.5)*.242
            P(U,T,V,.044+r()*.057,.073+r()*.124,color,r()*2*PI,.632*r()-.24,2*PI*r())
          }
        }
      }
    }
    B(-4.185,1.989,-1.352,.059,3.835,2.171,0x252425)
    for(let j=0;j<23;j++)for(let n=0;n<13;n++){
      const q=Math.floor(5.5+2.637*sin(n*.438+j*.264)+1.986*sin(n*.604-j*.552))
      const c=[0x192628,0xa63b28,0xd08c33,0xdbc698,0xeee9da,0x1a1b1d,0x2c5749,0xbaa36d,0xabc8b4,0x384649,0xb25e30][q]
      P(-4.149,.202+j*.159,-2.304+n*.159,.147,.147,c,half)
    }
    for(let i=0;i<3;i++){
      B(-.047,6.213-i*.039,-.639-i*1.169,8.096,.14,.921,mm.lamp??chalk)
      for(let j=0;j<25;j++)B(-3.989+.328*j,6.116-i*.039,-.639-i*1.169,.039,.116,1.126,0xb3b0ac)
    }
    for(let i=0;i<6;i++){
      let x=-3.087+i*1.246
      R(x,3.138,-.23,x,6.344,-.23,.017,0x605e57,4)
      R(x,3.078,-.23,x,3.266,-.23,.114,0x706452,7)
      R(x,3.033,-.23,x,3.079,-.23,.105,mm.lamp??chalk,7)
    }
  }
  function floorObjects(i){
    const f=wings[i],H=f.H-f.y
    for(const [j,[x,z,w,d,type,id]] of furniture[f.floor].entries()){
      G(x,0,z,0,()=>{
        if(type==='wall'||type==='theater'){
          const h=type==='theater'?H:Math.min(5.423,H-.422)
          B(0,h*.5,0,w,h,d,mm.wall??chalk)
          if(type==='theater')return
          const W=max(w,d),D=min(w,d)
          G(0,0,0,w>d?0:half,()=>{
            for(const s of both){
              B(0,.042,s*(.016+D/2),W,.083,.034,0xa2a39b)
              for(let q=0;q<id;q++){
                const u=((q+.5)/id-.5)*W
                framed(j*5+q*2+i*3+s,u,2.058,s*(.009+D/2),min(4.001,(W/id)*.683),2.194+.276*((q+j)%3),s>0?0:PI)
              }
            }
          })
        }else if(type==='seat'){
          G(0,0,0,w>d?0:half,()=>{
            const W=max(w,d),D=min(w,d),outside=f.floor>=6&&x>f.hi
            for(let s of both){
              B(s*(W/2-.348),.217,0,.141,.394,D-.093,0x565149)
              B(s*(W/2-.348),.058,0,.258,.114,D-.023,0x5a5346)
            }
            const planks=outside?6:3
            for(let u=0;u<planks;u++)B(0,.408,D*((u+.5)/planks-.5),W,.112,D/planks-.012,mm.maple??bronze)
            if(i!==1||j%2===0)guest(-W*.241,0,outside||w<d?0:PI,'view',.467,0,.071)
          })
        }else if(type==='desk'||type==='bar'){
          const bar=type==='bar',h=bar?1.083:.791,oak=mm.maple??bronze
          B(0,h,0,w,.096,d,oak)
          if(bar){
            studioBar(w,d,h)
          }else{
            for(let s of both)for(let t of both)B(s*(w/2-.245),h*.5,t*(d/2-.166),.067,h,.083,0x5b5750)
            for(let n=0;n<6;n++){
              const u=(n-2.49)*.797
              B(u,h+.062,.054,.482,.021,.369,0xeee9de,.165*cos(n*3.4))
              canvas(u,h+.078,.034,.255,.265,.132,mm.art,n/6+.002,.335,.161,.161,-half)
              R(u+.27,h+.048,-.183,u+.27,h+.202,-.183,.072,0xa7201f,5)
              for(let j=0;j<4;j++)B(u+.27+.025*(j-1),h+.234,-.183,.015,.219,.015,0xd4a643,0,.141*j,.27*(j-1))
            }
          }
        }else if(type==='ring'||type==='stack'||type==='fold'){
          const W=min(w,d),plinth=type==='stack'?.174:.122
          B(0,plinth/2,0,w-.112,plinth,d-.115,0xbdbab0)
          if(type==='ring'){
            const g=new T.TorusGeometry(1,.116,9,46)
            const radius=.416*W
            for(let j=0;j<3;j++){
              const a=(.427+j*1.051)+id*.728,r=radius*(1-j*.132),y=plinth+radius*(1.065+.183*j)
              M.makeRotationFromEuler(e.set(.456+j*.277,a,.128,'YXZ')).scale(v.set(r,r,r)).setPosition(0,y,0)
              k.add(g,j===1?mm.metal??silver:mm.bronze??bronze,M)
            }
            R(0,.08,0,0,.652,0,.188,iron,8);g.dispose()
          }else if(type==='stack'){
            for(let j=0;j<11;j++){
              const v=(j%4)*.059
              B(.114*sin(j),.339+.319*j,.171*cos(j),W*(.64+v),.263,W*.332,j%3===1?mm.bronze??bronze:0x823817,j*.221)
              B(0,.416+.317*j,0,.673,.331,.486,0x633f25)
            }
          }else{
            for(let j=0;j<6;j++){
              const a=j*1.047+.429*id,t=W*.233,y=1.111+.327*(j%3)
              B(sin(a)*t,y,cos(a)*t,.712,.251+y*1.779,.097,[0x9d321e,0xe5582f,0x7b221b,0xc5451a,0x953f2b,0xdc6538][j],a,.249-.136*j,.139*j-.25)
            }
          }
          B(w*.364,.225,d*.448,.334,.249,.038,0xd6d6c9)
          panel(w*.364,.228,d*.421+.124,.274,.201,30)
        }else if(type==='table'){
          const frame=0x939284
          R(0,.018,0,0,.762,0,.058,iron)
          R(0,.757,0,0,.807,0,.465,mm.wall??chalk,16)
          R(0,.031,0,0,.078,0,.326,iron,12)
          for(let s of both){
            G(s*.767,0,0,-s*half+.093*s,()=>{
              for(let t of both){
                R(.205*t,.027,-.247,.205*t,.483,.219,.014,frame,5)
                R(.205*t,.027,.245,.205*t,.927,-.313,.014,frame,5)
              }
              for(let n=0;n<4;n++){
                B(0,.451,n*.115-.178,.493,.027,.101,0xdcd9cf)
                B(0,.644+n*.075,-.241-n*.028,.497,.061,.024,0xf5eee3,0,-.191)
              }
              if((j%2===0&&s===1)||(j===7&&s===-1))guest(0,0,0,'diner',.461)
            })
            R(s*.257,.816,.091,s*.257,.943,.091,.061,0xe4e3da,7)
            R(s*.257,.81,.091,s*.257,.824,.091,.097,0xd2cab9,9)
          }
          if(!id){
            R(0,.81,0,0,3.165,0,.033,0x7a624e)
            for(let n=0;n<9;n++){
              const a=n*2*PI/9
              R(.044*sin(a),3.121,.044*cos(a),.113*sin(a),1.927,.113*cos(a),.047,mm.wall??chalk,6)
              R(.113*sin(a),1.936,.113*cos(a),.202*sin(a),1.266+.173*cos(a*3),.202*cos(a),.064,mm.wall??chalk,6)
            }
            R(0,1.864,0,0,1.934,0,.178,0xb9aea0,11)
          }
        }
      })
    }
  }
  function hessTheater(){
    const z=-10.342,b=-60.346,a=-82.137,h=7.177,rise=x=>min(1.773,max(0,(-x-71.164)*.205))
    const plum=mm.seats??0x3c3c64
    // The black cyclorama wraps around the screen, leaving the south
    // entrance behind a short masking valance. The route to row one is
    // level with the studio so visitors never clip the front stage.
    B(b,3.563,-12.428,.129,7.191,13.448,0x131419)
    B(b,3.563,-2.153,.137,7.191,1.639,0x141519)
    B(b,4.942,-4.382,.143,4.537,2.901,0x101218)
    B(b-.157,3.548,z,.243,5.984,10.704,0x141414)
    canvas(b-.313,3.564,z,10.262,5.531,-half,mm.film)
    B(-62.231,.154,z,3.462,.277,12.26,0x34333b)
    B(-63.939,.304,z,.098,.064,12.269,0x8e7d6a)
    for(let k=0;k<8;k++){
      const x=-60.601-.172*k
      B(x,1.352,-5.731-.033*k,.156,2.726,.093,0x151420)
      B(x,1.352,-2.931+.033*k,.156,2.726,.093,0x171729)
    }
    sign('EXIT',b-.112,2.948,-4.41,.495,.177,-half)
    B(-71.189,h,z,21.721,.131,17.876,0x232631)
    B(-71.175,.024,z,21.634,.025,17.692,mm.maple??0x725554)
    B(a,3.669,z,.217,7.311,17.733,0x272941)
    for(let j=-5;j<=5;j++){
      const Z=z+1.296*j
      B(a+.114,5.515,Z,.168,.722,1.268,0x080a0e)
      B(a+.137,5.925,Z,.209,.069,1.272,0x2b3039)
    }
    R(a+.178,5.471,z,a+.491,5.471,z,.239,iron,9)
    R(a+.402,5.471,z,a+.533,5.471,z,.139,mm.projector??chalk,10)
    for(let s of both){
      const Z=z+s*8.758
      B(-71.188,3.551,Z,21.634,7.122,.164,0x433f5c)
      for(let j=0;j<11;j++){
        const x=a+1.041+j*1.962
        B(x,3.613,Z-s*.076,.084,6.964,.153,0x27263d)
        for(let v=0;v<3;v++)B(x+.968,1.157+2.306*v,Z-s*.128,1.847,2.265,.063,plum)
        if(j%2===1){
          B(x,4.168,Z-s*.437,.827,.762,.578,0x0e0d13,0,-.203*s)
          B(x,4.169,Z-s*.721,.648,.657,.049,0x19191d,0,-.203*s)
          B(x,2.493,Z-s*.167,.272,.094,.087,mm.lamp??chalk)
        }
      }
      for(let i=0;i<5;i++){
        const x=-79.748+2.491*i,H=rise(x)+.117
        B(x,H,Z-s*.205,.214,.079,.033,0x524e62)
        P(x,H,Z-s*.241,.153,.034,mm.lamp??chalk,s>0?PI:0)
      }
    }
    for(let j=0;j<9;j++){
      const x=a+1.301+j*2.452
      B(x,6.993,z,.232,.236,17.548,0x484056)
      for(let t=0;t<7;t++){
        const z1=z+2.463*(t-3)
        R(x,6.591,z1,x,6.963,z1,.13,iron,6)
        R(x,6.557,z1,x,6.594,z1,.102,mm.lamp??chalk,6)
        if(t%3===0)B(x,6.756,z1+.213,.611,.264,.174,0x292839)
      }
    }
    const gh=1.773
    B(-81.03,gh/2,z,2.008,gh,17.674,0x745d56)
    for(let n=0;n<16;n++){
      const x=-71.164-(n+.5)*.554,h=rise(x)
      B(x,h/2,z,.551,h,17.627,0x8d7365)
      for(let s of both){
        B(x+.221,h+.015,z+s*.918,.039,.023,.184,mm.lamp??chalk)
        B(x+.219,h+.014,z+s*7.826,.044,.022,.273,0xf1ca87)
        B(x+.245,h+.012,z+s*8.135,.043,.025,1.148,0x3a3234)
      }
    }
    for(let n=0;n<12;n++){
      const x=-66.951-1.106*n,h=rise(x)
      for(let s of both){
        for(let j=0;j<7;j++){
          const Z=z+s*(1.431+j*.884)
          for(let t of both){
            B(x-.051,h+.248,Z+t*.295,.066,.433,.055,0x9d9c93,0,0,.071*t)
            B(x-.138,h+.061,Z+t*.296,.579,.042,.066,0xaca799)
            B(x,h+.611,Z+t*.361,.514,.031,.041,0xbdb7ab)
            B(x+.225,h+.517,Z+t*.361,.041,.214,.041,0xa69984)
          }
          B(x,h+.439,Z,.528,.122,.698,plum)
          B(x-.251,h+.663,Z,.106,.692,.691,plum,0,0,.136)
          B(x-.295,h+1.018,Z,.091,.088,.655,plum,0,0,.139)
          B(x-.309,h+.768,Z,.028,.053,.106,0xbda789)
          if(n%4===2&&j===(s>0?5:3))guest(x,Z,half,'view',.49,h)
        }
      }
    }
  }
  function museumGalleries(){
    if(lod)return
    const jobs=[]
    for(let i=1;i<wings.length;i++){
      const f=wings[i]
      jobs.push(function galleries(){
        G(0,f.y,0,0,()=>k.phases(
          function galleryEnvelope(){museumSlab(i)},
          function galleryExhibition(){wallShows(i)},
          function displayFurniture(){floorObjects(i)},
          function galleryCeiling(){museumLights(i)},
          ...i===1?[hessTheater]:[]
        ))
      })
    }
    for(let q of crossings)jobs.push(function eastStairs(){flights(q)})
    k.phases(...jobs)
  }
  // The Whitney is rotated off the avenue grid. Its main southern datum
  // is the Gansevoort curb. The exposed northern lift bank backs the piazza.
  function whitney(){
   const zinc=0x9aabb6,frost=0xc1c8cb,mull=0x4b5861,white=0xe2e0da
   const lod0=!lod
   // North service spine and mechanical towers, with the publicly
   // accessible floor left open below the cantilever.
   if(lod)B(-34.592,10.249,-23.473,74.987,22.083,6.248,zinc)
   else{
     B(-34.592,7.035,-23.473,74.987,15.682,6.248,zinc)
     B(-39.842,19.583,-23.473,64.491,9.429,6.248,zinc)
   }
   B(-51.636,19.51,-32.614,27.182,40.923,11.151,zinc)
   B(-18.972,10.422,-33.481,14.646,22.638,14.642,0x87949b)
   B(-3.716,5.058,-33.573,15.844,11.803,14.486,0x8a969d)
   B(-32.283,25.346,-31.715,13.736,52.04,17.909,0x88969f)
   if(lod)B(-5.788,13.88,-23.71,27.796,28.832,5.319,0x9fa6ac)
   else B(-5.788,7.176,-23.71,27.796,15.382,5.319,0x9fa6ac)
   B(-69.843,9.123,-21.73,21.485,19.239,4.228,0x939ea9)
   if(lod){
     B(-49.195,10.451,-10.64,66.606,8.956,18.849,zinc)
     B(-36.34,19.55,-11.195,92.178,9.583,22.478,zinc)
     B(-49.46,21.315,-17.742,66.134,5.783,15.762,zinc)
   }else{
     B(-49.195,6.651,-10.64,66.606,1.356,18.849,zinc)
     B(-36.34,14.856,-11.195,92.178,.331,22.478,zinc)
     B(-44.921,19.637,-22.182,74.947,9.129,5.419,zinc)
   }
   B(-36.503,24.443,-11.159,92.538,.201,22.714,0xc4c8c8)
   const level=[24.573,31.876,39.057,46.716]
   // Staggered gallery floors with a folded, continuous west end.
   const cliffs=[-4.916,-17.916,-30.816]
   const front=y=>-3.942-(y-24.573)*.306
   for(let j=0;j<3;j++){
     const x=cliffs[j],y=level[j],Y=level[j+1],z=front(y),Z=front(Y),h=Y-y
     const w=x+81.946
     if(lod)B(x-w/2,y+h/2,(Z-26.217)/2,w,h,26.217+Z,zinc)
     else B(x-w/2,y+h/2,-24.377,w,h-.042,3.68,zinc)
     B(x-w/2,y+h/2,(z+Z)/2,w+.093,hypot(h,z-Z),.276,frost,0,atan2(Z-z,h))
     B(x-w/2,Y-.104,(Z-26.35)/2,w+.211,.124,26.35+Z,0xc6c8c8)
     if(lod===2)continue
     // Mechanical standing seams on the inclined metal skin.
     const count=lod===1?15:floor(w/1.036)
     for(let i=0;i<=count;i++){
      const u=x-i*w/count
      B(u,y+h/2,(z+Z)/2+.132,.049,hypot(h,z-Z),.103,silver,0,atan2(Z-z,h))
     }
     if(lod)G(x,y,-25.671,half,()=>{
      const w=z+25.671-h*.306
      B(-w/2,h/2,.019,w,h-.329,.256,iron)
      let n=round(w/1.593)
      panel(-w/2,h*.499,.157,w-.046,h-.481,20,0,0xb2cbd4)
      for(let i=0;i<n;i++){
        B(-i*w/n,h/2,.266,.061,h-.24,.197,mull)
      }
      B(-w/2,1.348,.278,w,.082,.073,mull)
      B(-w/2,h-.36,.225,w,.203,.211,silver)
     })
   }
   // Roof monitors tilted toward the north above the uppermost rooms.
   for(let i=0;i<8;i++){
     const x=-77.944+i*5.998
     B(x,47.223,-18.765,6.192,.199,14.095,silver,0,0,.189)
     B(x+2.944,47.222,-18.765,.116,1.249,14.131,0x485661)
     if(!lod){
       for(let k=0;k<6;k++)B(x,47.35,-12.196-k*2.46,6.209,.082,.043,0x71828d,0,0,.189)
       R(x+2.97,47.921,-11.72,x+2.97,47.921,-25.789,.03,iron)
     }
   }
   B(-58.623,42.137,-31.197,32.182,5.327,9.732,zinc)
   for(let i=0;i<9;i++){
    B(-70.613+3.423*i,45.734,-32.234,3.203,2.002,4.534,mull)
    B(-70.613+3.423*i,46.823,-32.234,3.298,.279,4.627,frost)
    if(!lod)R(-70.613+3.423*i,46.899,-32.234,-70.613+3.423*i,47.524,-32.234,.906,iron,10)
   }
   if(lod===2){
     B(-48.986,2.492,-12.502,64.294,7.143,14.064,mull)
     return
   }
   // Ribbon of floor-to-ceiling glazing on the short elevations.
   function curtain(x,y,z,w,h,a,n){
    if(!lod)return
    G(x,y,z,a,()=>{
      B(0,0,0,w+.11,h+.129,.122,0x253442)
      panel(0,0,.084,w-.046,h-.16,20,0,0xc4d6df)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        B(u+.5*w/n,0,.09,.06,h,.131,mull)
      }
      B(0,-h*.37,.127,w,.087,.137,mull)
    })
   }
   curtain(9.826,19.62,-11.037,21.931,8.961,half,13)
   curtain(-82.645,19.702,-10.817,20.995,8.743,-half,12)
   curtain(-82.115,32.14,-14.82,17.82,11.682,-half,11)
   // Two interrupted bands of small windows disappear around the corner.
   for(let i=0;i<57;i++){
     const x=-81.877+1.15*i,y=10.595+(x+82)*.043
     B(x,10.512,-1.16,.029,8.778,.111,0x6b7780)
     if((i>7&&i<23)||(i>36&&i<52))P(x+.571,y,-1.088,.905,1.216,0x384956)
     if(i>24&&i<34)P(x+.571,13.842,-1.08,.933,.78,0x444f54)
   }
   for(let j=0;j<78;j++)B(-81.919+j*1.175,19.589,.074,.018,9.363,.063,0x74828c)
   if(lod)B(-16.21,10.386,-11.426,.479,8.971,19.241,frost)
   curtain(-16.033,10.271,-10.936,17.394,7.922,half,11)
   // Distant wire guards follow the same terrace perimeters.
   function rail(x,z,X,Z,y,rise=0){
     const d=hypot(x-X,z-Z),n=ceil(d/1.718)
     for(let h of lod?[1.138]:[.129,.381,.635,.873,1.138])
      R(x,y+h,z,X,y+rise+h,Z,h===1.138?.037:.013,mull,4)
     for(let i=0;i<=n;i++){
      const t=i/n
      B(x+(X-x)*t,y+.574+rise*t,z+(Z-z)*t,.052,1.148,.052,iron)
     }
   }
   if(lod)for(let j=0;j<3;j++){
    const x=cliffs[j],y=level[j],e=j?cliffs[j-1]:9.723,z=front(y)+.24
    rail(j?x:-82.538,j?z:.051,e,j?z:.051,y)
    rail(e,j?z:.05,e,-21.934,y)
   }
   for(let i=0;i<19;i++)B(-25.331,25.427,-40.338+i*.753,.068,51.093,.061,0x646d71)
   for(let i=0;i<26;i++)B(-69.106+i*1.357,5.721,-1.988,.052,.517,.083,0x83909b)
   for(let x of [-75.128,-64.46,-43.741,-31.848,-19.213,8.022]){
     const top=x>0?14.77:6.108
     R(x,.024,-3.027,x,top,-3.027,.267,frost,10)
     B(x,top-.091,-3.027,.775,.173,.771,mull)
   }
   if(lod){B(-47.961,2.997,-9.596,66.988,6.022,10.736,mull);return}
   // Sheet soffit and exposed downlights over the south doors.
   for(let k=-13;k<=2;k++){
     const x=-11.521+k*5.015
     for(let j=0;j<3;j++){
       const z=-2.034-j*4.802,y=x< -16?5.926:14.631
       B(x,y,z,4.994,.087,4.764,0xb7bcb8)
       R(x,y-.239,z,x,y-.051,z,.076,0x637070,6)
       panel(x,y-.242,z,.119,.119,15,0,0xfff7ed,half)
     }
   }
   B(-53.011,6.028,-.376,20.608,.103,1.664,0x73848e)
   for(let i=0;i<17;i++)B(-62.841+1.224*i,6.076,.128,.079,.111,1.752,silver)
   sign('WHITNEY MUSEUM OF AMERICAN ART',-52.905,7.236,-1.005,13.481,.941)
   sign('LEONARD A. LAUDER BUILDING',-56.919,6.463,-1.004,5.419,.288)
   // The museum lobby, the bookshop and Frenchette share one level.
   const high=6.019,frame=0x6a736f
   B(-47.496,-.321,-10.954,70.174,.636,21.968,0x9b9891)
   B(-6.157,-.321,-10.949,15.898,.624,21.878,0x9c9994)
   B(-68.293,2.751,-18.736,28.265,6.911,2.415,white)
   B(-47.696,2.872,-19.159,14.671,6.828,1.528,white)
   B(-55.811,2.934,-15.336,9.993,5.864,.178,0xadb2ad)
   B(-48.121,6.041,-12.119,68.515,.211,15.234,white)
   for(let i=0;i<23;i++)for(let j=0;j<7;j++){
     const x=-80.965+i*3.052,z=-1.487-j*3.031
     panel(x,.002,z,3.049,3.027,31,0,j%4===0?0xccc7bc:0xd2cdc5,-half)
   }
   for(let j=0;j<6;j++)for(let i=0;i<7;i++){
     const x=-11.671+j*2.314,z=-1.485-i*3.034
     panel(x,.002,z,2.312,3.029,31,0,0xccc7bc,-half)
   }
   // Seamless link from the paved sidewalk down to the street.
   B(-51.903,-.048,.353,8.48,.104,.728,0xb2aba1)
   B(-51.903,-.087,.967,8.483,.114,.507,0xaaa496)
   for(let s of both){
     R(-51.9+s*4.099,.768,1.261,-51.9+s*4.099,.982,-1.524,.024,silver)
     for(let z of [1.247,-1.524])R(-51.9+s*4.099,-.05,z,-51.9+s*4.099,z>0?.775:.953,z,.018,silver)
   }
   const paneGlass=k.finish('shopglass')
   function glass(a,b,z,top=5.63,frameTint=frame){
     const n=ceil((b-a)/1.892)
     for(let i=0;i<=n;i++){
       const x=a+i*(b-a)/n
       B(x,top/2,z,.061,top,.09,frameTint)
       B(x,top-.119,z,.132,.227,.139,frameTint)
       if(i<n)P(x+(b-a)*.5/n,top/2,z,(b-a)/n-.063,top-.113,paneGlass)
     }
     for(let y of [.092,top-.286,top*.685])B((a+b)*.5,y,z,b-a,.063,.079,frameTint)
   }
   function opening(x,z,w){
    for(let s of both){
     B(x+s*w/2,1.803,z,.119,3.664,.182,frame)
     B(x+s*(w/2-.088),1.79,z-.645,.07,3.58,1.269,frame)
     B(x+s*(w/2-.191),1.181,z-1.107,.054,.851,.071,silver)
    }
    B(x,3.669,z,w+.132,.163,.258,frost)
    B(x,4.652,z,w+.087,1.795,.135,0x99a19e)
    sign('EXIT',x,3.89,z-.088,.632,.205,PI)
   }
   const entry=-52.11,zDoor=-4.854,bakery=-23.343
   glass(-82.34,-61.821,-.117)
   G(-82.176,0,-8.741,-half,()=>glass(-8.692,8.692,0))
   G(-61.731,0,-2.387,half,()=>glass(-2.379,2.379,0))
   opening(entry,zDoor,2.862)
   glass(-61.706,entry-1.441,zDoor)
   glass(entry+1.441,-41.438,zDoor)
   for(let s of both){
    let x=entry+s*3.421
    R(x,3.15,zDoor-.557,x,3.345,zDoor-.557,1.364,frame,20)
    R(x,.045,zDoor-.557,x,3.149,zDoor-.557,.038,silver,8)
    for(let i=0;i<4;i++){
      let a=(i+.19)*half
      for(let h of [.055,1.07,3.034])B(x+.617*sin(a),h,zDoor-.557+.617*cos(a),.046,.057,1.217,silver,a)
      B(x+1.22*sin(a),1.54,zDoor-.557+1.22*cos(a),.037,3.08,.037,silver)
      P(x+.62*sin(a),1.54,zDoor-.557+.62*cos(a),1.174,3.04,paneGlass,a+half)
    }
   }
   sign('WHITNEY',entry,4.199,zDoor+.12,2.433,.424)
   sign('WHITNEY SHOP',-72.491,3.883,-.037,3.637,.481)
   // Light oak display tables, rows of colored books seen through the glazing.
   const oak=0xc59b69,binding=[0xb94e34,0x874159,0xd7ac36,0xede4cb,0x305377,0x294546,0xc7d4db]
   k.phases(function bookshop(){
   function books(x,y,z,seed,n){
    for(let i=0;i<n;i++){
      let a=x+.241*(i-.5*(n-1))
      const h=.102+.06*cos(7.52*i+seed)
      B(a,y+h*.5,z,.216,h,.292,binding[(seed+i)%7],.075*sin(i))
      B(a,y+h+.009,z,.182,.016,.277,binding[(seed+i*2)%7],.033)
       panel(a,y+h+.018,z,.177,.259,(i+seed)%12,0,0xffffff,-half)
    }
   }
   for(let i=0;i<5;i++){
     const x=-79.682+i*3.779
     for(let z of [-3.72,-8.461]){
      B(x,.537,z,1.754,.822,.945,oak)
      for(let s of both)B(x,.397,z+s*.46,1.588,.349,.035,0x493e2d)
      B(x,.973,z,1.918,.086,1.111,0xdab88c)
      books(x,1.018,z-.285,i+3,7);books(x,1.018,z+.199,i*2,6)
      panel(x+.401,.729,z+.481,.55,.283,(i+2)%12)
     }
   }
   for(let j=0;j<6;j++){
     let x=-80.272+3.264*j
     for(let s of both)B(x+1.571*s,1.829,-13.184,.053,3.677,.402,silver)
     for(let l=0;l<6;l++){
       let y=.427+l*.541
       B(x,y,-13.174,3.215,.039,.471,oak)
       for(let i=0;i<8;i++)panel(x+(i-3.5)*.364,y+.219,-12.931,.327,.367,(l*7+i+j)%12)
     }
   }
   // A long information counter sits just in front of the lift doors.
   B(-55.716,.574,-12.999,9.865,1.153,1.358,0x9a9a93)
   B(-55.716,1.167,-12.999,9.926,.082,1.417,white)
   panel(-55.716,.593,-12.301,9.799,1.038,12)
   for(let i=0;i<4;i++){
     let x=-59.522+2.431*i
     B(x,1.411,-12.831,.583,.342,.061,dark)
     B(x,1.261,-12.864,.11,.181,.064,frame)
     panel(x,2.276,-15.223,1.564,2.058,30)
   }
   sign('TICKETS',-55.66,.762,-12.277,2.113,.341)
   bank(0)
   for(let j=0;j<7;j++){
     let x=-79.812+j*5.632
     B(x,5.797,-10.429,.079,.161,11.592,frame)
     for(let i=0;i<5;i++){
       const z=-5.332-i*2.377
       R(x,5.616,z,x,5.774,z,.063,0x5f6061,5)
       panel(x,5.592,z,.111,.111,15,0,0xfff8d9,half)
     }
   }
   // Lobby gallery and a small display outside the education wing.
   G(-38.562,0,-30.945,0,()=>{
     B(0,3.074,0,8.117,6.001,9.376,0xb0ac9e)
     painting(9,0,2.16,4.722,4.172,2.718,0)
   })
   B(-41.414,2.886,-12.379,.181,6.098,15.462,white)
   painting(2,-41.683,2.133,-10.395,5.694,3.364,-half)
   painting(8,-41.681,2.01,-15.833,3.482,3.011,-half)
   B(-45.758,.241,-10.123,.874,.467,3.977,0xae8251)
   B(-49.371,.565,-8.438,.621,1.122,.776,iron)
   panel(-49.371,1.315,-8.028,.718,1.363,30)
   },function bakeryCounter(){
   // Copper-toned Frenchette bar and seating run along the eastern court.
   const mahogany=0x793a31
   B(-27.071,3.05,-20.271,28.226,6.342,.342,0x896748)
   painting(5,-41.254,2.671,-14.404,6.871,3.884,half)
   painting(7,-18.081,2.91,-20.074,7.618,2.477,0)
   // Oak bistro tables and upholstered banquette in the eastern bay.
   B(-18.817,.238,-19.385,9.717,.501,.943,mahogany)
   B(-18.817,.511,-19.294,9.693,.103,.839,0xc7834d)
   for(let i=0;i<18;i++)B(-23.401+i*.54,.868,-19.736,.53,.981,.249,0xa75731,0,-.115)
   for(let i=0;i<4;i++){
     let x=-22.664+i*2.483
     B(x,.791,-18.225,1.681,.061,.798,oak)
     for(let s of both){
       let a=x+.445*s
       R(a,.011,-18.225,a,.784,-18.225,.044,iron,6)
       R(a,.823,-18.225,a,.848,-18.225,.162,cream,11)
       R(a+.17,.824,-18.052,a+.17,.978,-18.052,.043,0xaeb0a6,7)
       B(a,.466,-17.361,.494,.081,.473,mahogany)
       for(let l of both)for(let j of both)B(a+l*.194,.221,-17.361+j*.194,.031,.452,.031,iron)
       B(a,.753,-17.115,.497,.502,.063,mahogany)
     }
   }
   // Queue menu. No invented prices or hours.
   B(-24.133,2.653,-20.02,2.085,2.467,.115,0x302f29)
   ;['FRENCHETTE','PAIN','BAGUETTE','VIENNOISERIES','PAIN AU CHOCOLAT','ESPRESSO','CAFÉ AU LAIT','THÉ'].forEach((s,i)=>{
     sign(s,-24.133,3.684-i*.29,-19.949,1.756,i===0?.258:.159)
   })
   B(-27.029,5.932,-14.881,28.283,.135,11.637,0xb48b60)
   glass(-41.289,bakery-1.338,-9.509,5.752,0x7b5a3f)
   glass(bakery+1.338,-12.894,-9.509,5.752,0x7b5a3f)
   G(-12.938,0,-14.788,half,()=>glass(-5.297,5.29,0,5.744,bronze))
   opening(bakery,-9.509,2.654)
   sign('FRENCHETTE',bakery,4.31,-9.38,2.556,.45)
   sign('Bakery',bakery,3.916,-9.38,1.513,.309)
   for(let i=0;i<6;i++){
     const z=-14.107-i*.891
     B(-25.587,5.817,z,22.884,.132,.087,bronze)
     if(i%2)continue
     for(let j=0;j<4;j++){
       let x=-35.773+6.416*j
       R(x,3.494,z,x,5.803,z,.019,iron,4)
       R(x,3.364,z,x,3.618,z,.341,bronze,9)
       panel(x,3.336,z,.63,.63,15,0,0xffdda5,half)
     }
   }
   for(let i=0;i<6;i++){
    let x=-37.35+2.318*i
    B(x,1.967,-19.739,2.164,3.735,.172,0x583923)
    for(let y of [.941,1.453,1.965,2.477,2.989,3.501]){
      B(x,y,-19.542,2.287,.081,.482,oak)
      for(let a=0;a<6;a++){
       const X=x+(a-2.5)*.342
       B(X,y+.197,-19.563,.24,.307,.217,i%2===1?cream:0xaf784f)
       P(X,y+.207,-19.441,.21,.115,0x9c4b2a)
      }
    }
   }
   B(-32.224,.576,-16.671,13.076,1.121,1.297,mahogany)
   B(-32.224,1.145,-16.671,13.216,.089,1.429,cream)
   for(let i=0;i<6;i++){
    let x=-37.76+2.201*i
    B(x,1.231,-16.544,1.915,.069,1.046,bronze)
    for(let n=0;n<6;n++)for(let r=0;r<(i%2?2:1);r++){
     let u=x+(n-2.5)*.299,z=-16.694+(i%2?r*.381:.161)
     R(u,1.373,z-.157,u,1.373,z+.149,.103,i%2?0xb56023:0xd89145,7)
     for(let h of both)B(u+h*.084,1.378,z+.035,.062,.104,.225,0xe1a057,h*.119)
    }
    sign(['CROISSANT','CROISSANT AUX AMANDES','PAIN','PAIN AU CHOCOLAT','BAGUETTE','VIENNOISERIES'][i],x,1.23,-15.809,.655,.116)
   }
   for(let s of both){
     const z=s===1?-13.946:-4.513
     for(let j=0;j<6;j++){
      if(s===1&&j<4)continue
      const x=[-37.261,-33.731,-30.201,-18.967,-15.437,-8.595][j]
      if(s===1&&x> -13)continue
      R(x,.751,z,x,.811,z,.554,s<0?iron:cream,11)
      R(x,.052,z,x,.751,z,.052,iron,5)
      for(let t of both)G(x,0,z+t*.863,t<0?PI:0,()=>{
        B(0,.468,0,.487,.069,.43,dark)
        for(let a of both)for(let b of both)B(a*.203,.234,b*.167,.031,.463,.031,iron)
        B(0,.728,.181,.448,.393,.046,dark)
      })
     }
   }
   for(let x of [-36.227,-28.674,-19.115,-12.224]){
     B(x,.336,-1.334,4.883,.673,.671,0x69675e)
     for(let i=0;i<9;i++){
      const X=x+(i-4)*.486
      B(X,.787+.143*sin(i),-1.357,.58,.438,.589,i%3?0x536743:0x45583d,.156*i)
     }
   }
   for(let i=0;i<9;i++)B(-40.63+i*3.712,.419,-.111,.084,.866,.084,silver)
   })
  }
   function fascia(s,x,w,h,j){
    const color=ink[s]||paint[j%8]
    B(x,h,.16,w-.027,.54,.236,color)
    if(s)sign(s,x,h,.292,min(w-.252,1.549+s.length*.194),.36)
    B(x,h+.27,.206,w-.014,.085,.268,iron)
   }
   function foodFront(f,q,lo,c){
    const p=f.room,t=q.id===1012206?0x8b281f:ink[p.label]||0x292525,w=f.w,x=p.u,A=p.w/2,h=p.head
    wall(0,(q.h+h)/2,.007,w,q.h-h,c)
    B(0,-.496,-.013,w,.941,.089,0x665244)
    for(let [l,r] of [[-w/2,x-A],[x+A,w/2]]){
     wall((l+r)/2,h/2,.005,r-l,h,c)
     if(r-l>3.477){
       const m=(l+r)*.5
       pane(m,.271,.164,r-l-.478,h-.28,{x:m,w:r-l,h,seed:q.id,display:14})
       fascia('',m,r-l,h+.299,q.id)
       for(let s of both)B(m+s*((r-l)*.5-.178),h/2,.152,.231,h,.255,iron)
     }
    }
    for(let s of both){
     B(x+A*s,h*.5,.125,.172,h,.302,t)
     B(x+.739*s,h*.5,.106,.086,h,.171,t)
     const mid=x+s*(A+.777)*.5
     B(mid,.17,.133,A-.825,.238,.126,t)
     B(mid,.319,.164,A-.78,.064,.268,iron)
     if(A>3.2)B(mid,h*.5,.131,.063,h,.144,iron)
    }
    sign(p.num,x,2.468,.148,.384,.149)
    const brass=q.id===1012206
    const label=q.id===1080265?'STK':p.label
    fascia(label,x,p.w,h+.282,q.id)
    sign('OPEN',x+1.242,1.804,.202,.401,.156)
    if(brass){
     const olive=0xc7b46c
     for(let s of both){
       B(x+s*(A-.181),h*.5,.203,.341,h,.254,olive)
       B(x+s*(A+.853)*.5,.184,.202,A-.93,.286,.232,olive)
       B(x+s*(A+.853)*.5,h-.21,.16,A-.93,.31,.232,olive)
       B(x+s*(A+.853)*.5,2.681,.276,A-.93,.057,.068,t)
     }
    }else if(q.id===1013042){
      B(0,2.734,1.188,3.622,.179,2.33,t)
      B(0,2.539,2.349,3.614,.306,.078,t)
      sign('STEAKHOUSE',0,2.56,2.402,2.341,.236)
      for(let s of both)B(1.716*s,1.258,2.144,.074,2.516,.073,bronze)
    }else if(q.id===1012240){
      B(x,h-.554,.65,p.w,.07,1.462,t,0,.528)
      B(x,h-.966,1.271,p.w,.21,.059,t)
      sign('CAVIAR',x,h-.942,1.316,1.296,.158)
    }
   }
   function storefront(f,q,lo,tenement){
    const {w,names}=f,n=max(1,round(w/(tenement?7.2:8.11)),names.length),W=w/n
    const labels={}
    for(let a of names)labels[min(n-1,floor(n*a[4]/100))]=a
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*W,seed=q.id+31*j,head=min(lo-.746,3.54),tag=labels[j],name=tag?.[1]||''
      if(!tenement&&!tag&&seed%4===1&&q.style!==4){
        panel(x,lo*.432,.071,W-.551,lo*.864,25)
        B(x,lo*.873,.246,W-.117,.389,.526,0x59534e)
        sign(seed%2?'LOADING':'RECEIVING',x,lo*.877,.529,1.71,.201)
        for(let s of both)B(x+s*W*.454,.452,.416,.119,.91,.129,0xc79938)
        continue
      }
      const t=ink[name]||paint[seed%8],d=seed%2?1:-1,room={x,w:W,h:head,j:tag?.[2],display:tenement?[15,2,11,14,17][seed%5]:14,seed}
      B(x,lo*.451,.046,W-.026,lo*.987,.171,t)
      const m=ceil(W/2.281),step=(W-.196)/m
      for(let i=0;i<m;i++){
       let a=x+step*(i+.5-m/2),base=(i===0&&d<0||i===m-1&&d>0)?.072:.364
       pane(a,base,.147,step-.083,head-base,room)
       B(a-step/2,head/2,.152,.079,head,.182,t)
       if(base<.1){
         B(a,2.364,.181,step,.084,.142,t)
         B(a-.23,1.218,.213,.048,.447,.061,bronze)
         if(name)sign(tag[3],a,2.472,.231,.354,.128)
       }else B(a,base,.181,step,.079,.248,iron)
      }
      fascia(name,x,W,head+.266,seed)
      if(tag&&head>2.731){
       B(x,head-.174,.638,W-.099,.069,1.066,t,0,.294)
       B(x,head-.384,1.147,W-.087,.206,.049,t)
       sign(name,x,head-.369,1.183,min(2.456,W-.334),.148)
       B(x+W/2-.364,lo-.437,.688,.099,.311,1.22,t)
       for(let s of both)sign(name,x+W/2-.364+s*.061,lo-.437,.687,1.144,.267,s*half)
      }
    }
   }
  function canopy(f,q,y){
   const {w}=f
   if(w<4||y<3.24)return
   const p=q.id===1012206,red=p?0x841d1f:q.id%3===0?0x54473b:0x363738
   const length=p?2.97:q.id===1012181?2.815:1.88+min(.917,f.apron*.7),a=y-.124
   const n=max(1,round(w/3.105)),step=(w-.253)/n
   B(0,a-.112,length-.024,w-.106,.271,.094,red)
   B(0,a-.217,length-.014,w-.094,.053,.138,red)
   if(lod)return
   for(let j=0;j<=n;j++){
    const u=(j-n*.5)*step
    B(u,a-.112,length*.5,.084,.207,length,red)
    B(u,a-.247,length*.5,.121,.051,length,red)
    R(u,a+.928,.034,u,a+.025,length*.898,.022,0x483d35,5)
    R(u,a+.831,.131,u,a+.965,.131,.068,red,6)
    if(j===n)continue
    const x=u+.5*step
    B(x,a+.027,length*.5,step-.027,.057,length-.052,p?0xbcb59c:0x57534b)
    if(p||q.id%3===1)for(let i=0;i<9;i++)B(u+step*(i+.5)/9,a-.016,length*.5,.034,.032,length-.047,p?0xa9997f:0x4b4843)
    const l=length*.853
    R(x,a-.374,l,x,a,l,.02,iron,5)
    R(x,a-.429,l,x,a-.339,l,.105,red,6)
    panel(x,a-.45,l,.139,.087,15,0,0xffd18a)
    P(x,a-.192,length+.041,step-.053,.016,j%2?0x866751:0x755a41)
    if(p||j%2===0){
     for(let k=0;k<5;k++)B(u+step*(k+.5)/5,a-.158,length-.253,.038,.301,.044,red,0,0,(k%2?-1:1)*1.18)
    }
   }
   if(n>3)for(let s of both){
    const X=(w/2-.378)*s
    B(X,.741,.27,.112,1.482,.136,red)
    B(X,1.561,.216,.259,.228,.376,0x6b6756)
    sign('F.D.N.Y.',X,1.577,.414,.208,.092)
   }
  }
  // Milk Building, W 15th and the High Line. The western extension has
  // eight concrete spans, with solid stair / service bays 1 and 5.
  // https://www.costar.com/article/1754272909/google-expands-again-in-new-york-with-milk-building-purchase
  function milk(q,y){
    const {h,id}=q,deck=window.CityLandmarkRoofs?.(k,lod,true)
    const lo=4.849,top=h-.553,rows=7,dy=(top-lo)/rows
    const concrete=0x9f9584,clay=0x815046,cap=0x574f47
    for(let i of [3,0,2]){
      const f=edge(q.p,i),west=i===3,pass=west?1:i===0?1:-1
      const count=west?8:3,w=west?f.w:f.w*.526,step=w/count
      G(f.x,0,f.z,f.ry,()=>{
        if(!lod&&!west){
          const apron=paving[id][i]/100
          B(0,grade(f.x,f.z)-y-.091,apron*.5,f.w-.013,.16,apron+.006,0x999690)
        }
        if(!west){
          // The original loft at the eastern end is distinctly narrower
          // and taller in the clear, with individual industrial sashes.
          const a=f.w-w,X=pass*w*.5
          if(!deck?.panel(X,(lo+top)*.5,.064,a-.183,top-lo,rows,id,3,4))
            P(X,(lo+top)*.5,.064,a-.183,top-lo,0x59483e)
          if(lod<2){
            B(X,top+.095,.093,a,.346,.258,0x5b4438)
            B(X,lo+.05,.185,a,.249,.493,cap)
            const n=window.CityBays?.(3,a-.183,id&65535)??8
            for(let l=2;l<n;l+=2)B(X+(a-.183)*(l/n-.5),(lo+top)*.5,.092,.351,top-lo,.149,0x774738)
          }
          if(!lod)G(X,0,0,0,()=>storefront({w:a,names:[]},q,lo,false))
        }
        G(-pass*(f.w-w)*.5,0,0,0,()=>{
          const open=(j)=>west?j%4!==0:i===0?j!==0:j!==2
          for(let j=0;j<count;j++){
            const x=(j+.5-count*.5)*step
            if(open(j)){
              if(!deck?.panel(x,(top+lo)*.5,.073,step-.434,top-lo,rows,id,6,4))
                for(let l=0;l<rows;l++)P(x,lo+(l+.53)*dy,.082,step-.542,dy*.588,0x344146)
              if(lod<2)for(let l=0;l<rows;l++){
                const a=lo+l*dy
                // Brick under the sill and over the lintel. Narrow relief
                // profiles stay outside the city shader's clear glazing.
                wall(x,a+.572,.108,step-.377,.755,clay)
                wall(x,a+dy-.416,.11,step-.377,.472,0x784438)
                if(lod)continue
                B(x,a+.962,.157,step-.428,.082,.122,0x6f6658)
                P(x,a+dy-.707,.128,step-.48,.129,0x302d29)
                if((l+3*j+i)%4===1){
                  const v=x+.358*step
                  P(v,a+1.289,.165,.713,.409,0x3e3c39)
                  for(let r=0;r<4;r++)P(v,a+1.137+.093*r,.178,.681,.043,0xa69d8f)
                }
              }
            }
            if(lod===2)continue
            if(lod||!open(j))P(x,lo*.485,.079,step-.425,lo*.931,open(j)?0x394141:0x693c32)
            else{
              const dw=(step-.435)/4
              for(let t=0;t<4;t++){
                const u=x+(t-1.5)*dw
                pane(u,.339,.154,dw-.071,lo-.741,{seed:id+j*4+t,display:14})
                B(u-dw*.5,lo*.5,.194,.079,lo-.421,.127,iron)
                P(u,3.391,.203,dw-.039,.108,0x565554)
              }
              B(x,.211,.152,step-.4,.334,.317,cap)
            }
          }
          for(let j=0;j<=count;j++){
            const x=(j-count*.5)*step
            if(lod)P(x,h*.5,.146,.417,h,concrete)
            else B(x,h*.5,.066,.424,h,.248,concrete)
          }
          for(let j=0;j<=rows;j++){
            const H=lo+j*dy
            if(lod)P(0,H,.207,w,.462,concrete)
            else{
              B(0,H,.129,w,.437,.166,concrete)
              P(0,H-.201,.238,w,.041,0x625d53)
              for(let j=0;j<count;j++)P((j+.25-count*.5)*step,H,.241,.03,.382,0x645d54)
            }
          }
          B(0,h-.049,.086,w,.134,.375,cap)
        })
        if(west){
          B(-13.215,h+2.112,-4.617,12.587,4.388,5.478,0xcac7b7)
          B(-13.215,h+4.347,-4.617,12.777,.122,5.695,0x8d877e)
          if(lod<2){
            B(1.731,h+.912,-7.129,6.527,1.947,3.877,0x8b4c3b)
            B(1.731,h+1.956,-7.129,6.823,.168,4.121,cap)
            for(let j=-1;j<=1;j++)B(1.731+j*1.954,h+1.015,-5.131,1.439,.98,.143,0x5c5050)
          }
        }
      })
    }
    deck?.plate(q.p,h+.065,id,{plant:false})
    deck?.finish(true)
    if(!lod)roof(q)
  }
  function elevation(q,f,c){
   const {id,n,h,style}=q,{w,i,room}=f
   const civic=id===1012154,modern=style===4||id===1089295||id===1090681,warehouse=id===1012181
   const lo=room?room.head+.743:n<=1?h-.233:min(5.112,max(3.827,h/n+.461)),step=(h-lo-.426)/max(n-1,1)
   const small=w<16.38,casement=modern||!small&&!civic
   const count=max(2,round(w/(modern?3.441:casement?4.017:2.658))),pitch=w/count
   let trim=modern?0x87929b:id%3?0x9c7357:0xbda888
   const shed=!modern&&!civic&&id!==1013042&&id!==1013041&&id!==1013006&&(id!==1012181||i===8)
   if(shed)canopy(f,q,lo)
   if(lod){
    P(0,lo*.484,.05,w-.153,lo*.897,0x494543)
    for(let j=1;j<n;j++)P(0,lo+(j-.5)*step,.047,w-.293,step*.557,modern?0x566b7a:0x3e4547)
    return
   }
   if(warehouse){
    const N=max(1,round(w/5.182))
    for(let j=0;j<N;j++){
      const x=w*((j+.5)/N-.5)
      panel(x,2.011,.093,w/N-.575,3.961,25)
      B(x,4.128,.177,w/N-.262,.281,.489,iron)
      sign(j%2?'LOADING':'RECEIVING',x,4.14,.442,1.472,.182)
      B(x,.319,.228,w/N-.234,.694,.429,0x5c5453)
    }
   }else if(room?.active)foodFront(f,q,lo,c)
   else storefront(f,q,lo,!modern&&n<5)
   B(0,h-.145,.118,w+.025,.258,.328,trim)
   B(0,h+.053,.144,w+.061,.101,.399,modern?silver:dark)
   B(0,lo+.014,.113,w,.143,.248,trim)
   if(!modern&&n>2){
    const d=ceil(w/.414)
    for(let j=0;j<d;j++)B(w*((j+.5)/d-.5),h-.296,.199,.097,.211,.209,trim)
   }
   for(let j=1;j<n;j++){
    const y=lo+(j-.48)*step
    for(let i=0;i<count;i++){
     const x=pitch*(i+.5-count*.5),H=step*(modern?.892:casement?.669:.622)
     const seed=q.id+i*391+j*47
     if(casement){
       const W=pitch-(modern?.119:.574)
       if(modern)framePane(x,y,.064,W,H,seed)
       else panel(x,y,.056,W,H,16+seed%4,0,seed%5?0xbfc4c8:0xdabfaa)
       if(!modern){
         B(x,y-H*.5-.056,.095,W+.172,.139,.247,trim)
         P(x,y+H*.5+.116,.061,W+.285,.159,trim)
       }else P(x,y,.077,W,.036,iron)
       if(seed%7===2&&!modern){
        B(x+.134,y-H*.373,.239,.724,.431,.437,0xaaada4)
        for(let a=-3;a<=3;a++)P(x+.134,y-H*.373+a*.042,.471,.613,.026,iron)
       }
     }else{
       let W=pitch*.561
       framePane(x,y,.048,W,H,seed)
       for(let d of both)B(x+W*d*.5,y,.071,.073,H,.137,0x312e2c)
       B(x,y-H*.5-.061,.139,W+.238,.112,.258,trim)
       P(x,y,.092,W,.064,dark)
       if(civic&&j>=n-2||!civic&&n===4&&j===3)arch(x,y+H*.5+.063,.109,W+.142,.237,.177,trim)
       else B(x,y+H*.5+.047,.088,W+.233,.157,.174,trim)
     }
    }
    if(civic||modern)B(0,lo+j*step,.129,w,.079,.172,modern?dark:trim)
   }
   if(w>13||id%3===2){
    const x=w/2-.166
    R(x,.116,.273,x,h,.273,.067,id%2?0x59362c:0x696362,6)
    for(let j=0;j<n;j++)B(x,1.764+j*h/n,.266,.172,.038,.178,iron)
   }
   if(n>=4&&!modern&&id%3&&w<24&&w>5.331&&q.faces[0]===f){
     for(let j=1;j<n;j++){
       const Y=lo+(j-.354)*step
       B(0,Y,.629,3.373,.073,1.042,iron)
       for(let k=-9;k<=9;k++)P(k*.174,Y+.434,1.148,.028,.868,iron)
       B(0,Y+.891,1.149,3.399,.039,.043,iron)
       if(j>1){
        for(let i=0;i<12;i++)B((j%2?-1:1)*(i-5.5)*.184,Y-(i+.5)*step/12,.719,.196,.037,.402,iron)
       }
     }
   }
   if(id===1012207&&i===0)sign('837 WASHINGTON',-4.128,2.958,.421,4.473,.529)
   if(id===1013042){
     // Sculptural steer suspended above the narrow Old Homestead canopy.
     G(.019,4.785,.631,-.222,()=>{
       const white=0xd9cdbb
       k.sphere(0,0,0,.811,.356,.276,white)
       k.sphere(.529,.024,0,.282,.349,.238,white)
       k.sphere(-.513,-.013,0,.273,.329,.238,white)
       k.sphere(.827,.145,0,.218,.248,.216,white)
       k.sphere(1.012,.014,0,.186,.119,.143,0xb0a293)
       R(-.623,.177,0,-.913,-.132,0,.032,white,5)
       R(-.913,-.132,0,-.965,-.469,.035,.024,white,5)
       B(-.962,-.463,.046,.071,.126,.043,0x665349)
       for(let d of both){
         k.sphere(.944,.179,.182*d,.031,.031,.031,0x171615)
         R(.846,.287,0,.903,.416,.452*d,.046,white,6)
         R(.903,.416,.452*d,1.112,.564,.564*d,.026,white,6)
         for(let a of both){
          const u=a*.526+d*.075
          R(a*.47,-.045,.126*d,u,-.411,.154*d,.073,white,5)
          R(u,-.411,.154*d,u+.034,-.551,.162*d,.052,white,5)
          B(u+.052,-.558,.162*d,.127,.076,.107,0x413832)
         }
       }
       B(0,-.623,0,2.244,.111,.789,iron)
     })
   }
  }
  function tower(q){
    // The 1938 market outline at 837 does not record the rotated office
    // addition. Four steel levels turn slightly around the central core.
    const a=q.faces[0],p=a.at(0,-15.057)
    G(p[0],0,p[1],a.ry,()=>{
     const dims=t=>[26.41-.773*t,24.111-.717*t,.087*t]
     for(let j=0;j<4;j++){
       let y=8.234+4.112*j,[w,d,angle]=dims(j)
       G(0,y,0,angle,()=>{
        B(0,2.02,0,w,4.123,d,0x39474d)
        B(0,.063,0,w+.689,.164,d+.633,0x4f3f31)
        B(0,4.121,0,w+.732,.316,d+.718,0x5c473b)
        if(lod)return
        for(let s of both)for(let a of [false,true]){
          const width=a?d:w
          G(a?s*w*.5:0,0,a?0:s*d*.5,a?s*half:s===1?0:PI,()=>{
           for(let i=0;i<11;i++){
             const x=width*((i+.5)/11-.5)
             framePane(x,2.071,.041,width/11-.063,3.805,i*1547+j*1261)
             B(x+width/22,2.042,.107,.07,4.067,.159,iron)
           }
           B(0,2.951,.124,width,.071,.121,iron)
          })
        }
       })
     }
     function at(i,s,t){
       let [w,d,ry]=dims(i)
       const x=s*(w/2+.257),z=t*(d/2+.257)
       return [x*cos(ry)+z*sin(ry),8.377+i*4.112,z*cos(ry)-x*sin(ry)]
     }
     for(let s of [-1,-.5,0,.5,1])for(let t of both){
       R(...at(0,s,t),...at(4,s,t),.224,0x644737,5)
       if(abs(s)<1)R(...at(0,t,s),...at(4,t,s),.229,0x634333,5)
     }
     B(0,25.02,0,12.108,1.149,10.413,iron,.274)
    })
  }
  function roof(q){
    const {id,h,p}=q
    if(id===1012207)return
    let a=q.faces.filter(x=>x.w>5.17).sort((a,b)=>b.w-a.w)[0]
    if(!a)return
    for(let i=0;i<p.length;i++){
      let f=edge(p,i)
      if(f.w>1.536)G(f.x,h,f.z,f.ry,()=>B(0,.232,-.149,f.w,.446,.248,0x66605b))
    }
    G(a.x,h,a.z,a.ry,()=>{
     B(0,.778,-3.275,2.161,1.623,2.94,0x837769)
     B(0,1.623,-3.275,2.327,.117,3.12,0x5b5750)
     const inside=(x,z)=>{
       const [X,Z]=a.at(x,z)
       return window.CityGeo?.contains(q.p,X,Z)
     }
     if(a.w>20&&inside(-5,-14)&&inside(5,-14)){
      const W=min(10.2,a.w*.36)
      B(0,1.344,-11.038,W,2.69,5.52,0x797771)
      B(0,2.761,-11.038,W+.261,.15,5.755,0xaaa699)
      B(0,.29,-7.7,.591,.28,2.087,0xa59e90)
      for(let d of both){
       B(d*W*.272,1.549,-8.221,W*.384,1.477,.16,0x343535)
       for(let i=0;i<8;i++)P(d*W*.272,.931+i*.179,-8.126,W*.384,.068,0x929087)
       B(d*W*.214,2.879,-11.738,W*.356,.106,2.361,0x6e766f)
      }
      if(a.w>25&&inside(0,-18)){
       const h=1.414+id%5*.13
       B(0,h/2,-16.342,W*.957,h,2.737,0x686969)
       for(let j=-2;j<=2;j++)R(W*.172*j,h,-16.45,W*.172*j,h+.078,-16.45,.674,iron,8)
      }
      for(let i=0,N=min(4,floor(a.w/9));i<N;i++){
       let x=(i+.5-N*.5)*(a.w-3)/N,z=-20-id%8
       if(inside(x,z-2)&&inside(x,z+2)){
        B(x,.289,z,4.237,.526,3.884,0x595c61)
        for(let d of both)B(x+d*.939,.673,z,1.866,.086,3.477,0x7f9394,0,0,-d*.215)
       }
      }
     }
     for(let i=0,N=min(4,floor(a.w/7));i<N;i++){
       const x=(i+.5-N*.5)*a.w/N,z=-5.497-.174*((i+id)%5)
       if(!inside(x,z-.779))continue
       B(x,.291,z,1.363,.584,1.414,0x9e9c94)
       R(x,.525,z,x,.66,z,.441,iron,8)
       B(x,.639,z,1.133,.053,.083,silver)
       B(x,.289,z+.716,.386,.274,.045,iron)
     }
     if(a.w>18&&q.year<1950&&h>15&&id%2===0){
       G(a.w*.221,0,-6.271,0,()=>{
        for(let s of both)for(let t of both)B(s*1.335,1.414,t*1.335,.182,2.842,.18,iron)
        R(0,2.819,0,0,6.695,0,2.207,0x79553a,18)
        for(let i=0;i<5;i++)R(0,2.98+i*.868,0,0,3.031+i*.868,0,2.237,iron,18)
        const cone=new T.ConeGeometry(2.347,1.25,18)
        k.add(cone,0x595752,M.makeTranslation(0,7.31,0));cone.dispose()
       })
     }
    })
  }

  if(list===null){k.phases(whitney,museumGalleries,()=>p.dispose());return}
  for(let q of list)k.phases(function premises(){
    const {id,room,h}=q
    const y=room?.active?room.y:id===1012154?2.734:grade(...q.p[0])
    const c=id===1080355?0x79493b:id===1012207?0xbf8959:id===1012181?0x805b47:id===1012206?0x796e54:
      id===1012154?0xa8824f:id===1080266?0xb08f6f:id===1012240?0x84452c:
      id===1080357?0xa65e43:id===1012217?0x886545:q.style===4?0x817872:warm[id%6]
    G(0,y,0,0,()=>{
      shell(q,c,h)
      if(id===1080355){milk(q,y);return}
      if(id===1012207)tower(q)
      if(lod===2)return
      for(let f of q.faces){
       G(f.x,0,f.z,f.ry,()=>{
        if(!lod&&f.apron)B(0,grade(f.x,f.z)-y-.091,f.apron*.5,f.w-.013,.16,f.apron+.006,0x999690)
        elevation(q,f,c)
       })
      }
      if(!lod)roof(q)
    })
    if(!lod&&room?.active)k.portals.build({room})
  })
  k.phases(()=>p.dispose())
 }
 // One public level. Walkable areas conform to the glass line even where
 // the structure projects several metres beyond the entrance.
 function registerWhitney(){
  const X=-1512.6,Z=-1247.3,A=.505,c=cos(A),s=sin(A),world=(u,v)=>[X+u*c+v*s,Z-u*s+v*c]
  let level=0
  const fixtures=[[-60.65,-13.72,-50.661,-12.273],[-60.834,-15.455,-50.809,-15.236],[hallEnds[0],-18.61,hallEnds[1],liftWall],[-46.161,-12.11,-45.313,-8.084],
     [-49.697,-8.871,-49.042,-8.043],[-38.885,-17.333,-25.616,-15.884],[-38.17,-20.195,-24.433,-19.309]]
  for(let i=0;i<5;i++){
    const x=-79.682+i*3.779
    for(let z of [-3.72,-8.461])fixtures.push([x-.952,z-.559,x+.952,z+.559])
  }
  fixtures.push([-81.931,-13.437,-62.403,-12.89])
  for(let x of [-37.261,-33.731,-30.201,-18.967,-15.437,-8.595])fixtures.push([x-.559,-5.594,x+.559,-3.433])
  fixtures.push([-15.995,-15.029,-14.879,-12.875])
  fixtures.push([-23.715,-19.994,-13.891,-17.055])
  for(let x of [-36.227,-28.674,-19.115,-12.224])fixtures.push([x-2.456,-1.686,x+2.456,-.994])
  for(let x of [-75.128,-64.46,-43.741,-31.848,-19.213,8.022])fixtures.push([x-.297,-3.32,x+.297,-2.733])
  const doors=[
    ['1089239','Whitney Museum of American Art',-52.11,-4.854,20.54,13.3,'gallery',[
      [-56.079,-14.299,0],[-55.76,-11.378,PI],[-61.294,-10.712,half],[-58.445,-7.027,-half],[-52.149,-10.23,PI],[-44.236,-13.217,half]]],
    ['1089240','Frenchette Bakery at the Whitney',-23.343,-9.509,20.5,10.43,'bakery',[
      [-30.491,-17.811,0],[-28.812,-15.036,PI],[-26.582,-14.586,PI],[-33.655,-18.07,0],[-19.471,-12.632,-half]]]
  ]
  L.whitney={phased:true,label:'Whitney Museum of American Art',north:3.6607451656763494,lon:-74.00848082056743,lat:40.73944275169516,
   w:172,depth:92,h:52.1,lifts:museumCalls,bins:doors.map(a=>a[0]),ignoreBins:doors.map(a=>a[0]),
   init(k){
    level=k.height?.(X,Z)||0
    if(!k.height||!window.CityShopRooms)return
    for(const [id,title,u,v,w,depth,kind,staff] of doors){
     const [x,z]=world(u,v)
     ;(k.landmarkRetail??=[]).push({x,z,id,title,kind,num:99,street:'Gansevoort Street',name:title,label:title,landmark:true,
        manual:true,c,s,ry:A,seed:+id%65536,sign:0,j:kind==='bakery'?3:45,h:5.92,head:3.581,w,depth,gap:.71,
        base:level,y:level+.002,walls:fixtures.map(([a,b,c,d])=>[a-u,b-v,c-u,d-v]),
        staff:staff.map(([X,Z,ry],i)=>({x:X-u,z:Z-v,ry,role:(kind==='gallery'?i>0:i===1||i===2||i===4)?'browse':'staff'}))})
    }
   },
   walk(x,z,y){
     if(y>7)return galleryFloor(x,z,y-1.655)
     if(x< -82.284||x>1.008||z>0||z< -20.073||y>7)return null
     return .002
   },
   block(x,z,y){
     if(y>7&&x> -83.2&&x<11.45&&z> -35.66&&z<1.12)return galleryFloor(x,z,y-1.655)===null
     if(y>7||x< -82.65||x>8.92||z>0||z< -40.643)return false
     if(z< -20.03){
       if(x< -72.21&&z< -22.581)return false
       if(x< -64.834&&z< -27.033)return false
       if(x>3.923&&z< -26.609)return false
       return true
     }
     if(x>=-12.876&&z< -9.661)return x< -12.632
     if(x< -82.002||x< -61.71&&(z>-.294||z< -17.386))return true
     if(x>=-61.917&&x<=-61.521&&z> -5)return true
     if(x>=-61.917&&x<=-41.319){
       if(z< -18.187||abs(z+4.854)<.275&&abs(x+52.11)>1.131)return true
       if(abs(abs(x+52.11)-3.421)<1.29&&abs(z+5.411)<1.272)return true
     }
     if(abs(x+41.414)<.284&&z< -4.657)return true
     if(x> -41.505&&x< -12.721&&abs(z+9.509)<.265&&abs(x+23.343)>1.099)return true
     for(const [a,b,c,d] of fixtures)if(x>a-.147&&x<c+.147&&z>b-.147&&z<d+.147)return true
     return false
   },
   build(k,b,lod){k.group(X,0,Z,A,()=>build(k,null,null,lod||0))}
  }
 }
 registerWhitney()
 for(let i=0;i<2;i++)register(i)
})()

// Hudson River Park, Gansevoort Peninsula. East is +X, south is +Z.
// This district has a different elevation model to the loading sheds
// and the Whitney. Shore, pitch and beach share one surface function.
;(()=>{
 const {min,max,abs,floor,ceil,sin,cos,PI,atan2,hypot}=Math,half=PI/2,side=[-1,1]
 const X=-1704.74,Z=-1189.72,angle=.505,cs=cos(angle),sn=sin(angle)
 const world=(x,z)=>[X+x*cs+z*sn,Z-x*sn+z*cs]
 const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>min(1,max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const field=[[-54.628,-47.785],[40.636,-47.785],[40.636,14.443],[35.215,19.864],[-54.628,19.864]]
 const west=-64.718,leftPost=-64.329,eastPost=34.731,frontPost=76.383,backPost=96.195
 // Fold the east apron down to the west edge of the surveyed cycleway.
 // Keep both the pedestrian entries and the 14th Street bend open.
 const north=-79.357,south=76.743
 function east(z){
   if(z< -47)return 84.031
   if(z< -35)return 84.031-(z+47)*.544
   if(z< -16)return 77.503-(z+35)*.367
   if(z< -5)return 70.53-(z+16)*.357
   if(z<23)return 66.603-(z+5)*.32754
   if(z<49)return 57.432-(z-23)*.224
   return 51.608-(z-49)*.078
 }
 const centerZ=-13.961,goal=[-50.834,36.927]
 // A path through each of the four fences. On the pavilion side the
 // cut-through comes directly off the first covered breezeway.
 const openings=[[0,23.874,2.667],[1,-8.503,3.436],[3,30.441,3.156],[4,-26.718,2.888]]
 const lines=[],rigid=[],trunks=[],chairs=[],trees=[],beds=[]
 const solid=(x,z,w,d)=>rigid.push([x,z,w*.5,d*.5])
 const fixture=(x,z,r=.213)=>trunks.push([x,z,r])
 const segment=(x,z,X,Z,r=.152)=>{
   const dx=X-x,dz=Z-z,l=hypot(dx,dz)
   if(l>.001)lines.push([x,z,dx,dz,1/(l*l),r])
 }
 const palettes=[
   [-46.138,65.915,-.164],[-32.131,66.493,.079],[-17.961,66.103,-.183],[-5.719,66.134,.137],
   [7.217,65.396,.061],[-38.668,56.911,-.053],[-24.115,57.754,.077],[-11.288,56.377,-.097],
   [1.674,57.309,.118],[13.342,56.419,.291]
 ]
 const fences=[]
 for(let [j,[x,z]] of field.entries()){
   const [X,Z]=field[(j+1)%field.length],gap=openings.find(q=>q[0]===j)
   const add=(a,b,A,B)=>{fences.push([a,b,A,B]);segment(a,b,A,B,.184)}
   if(!gap)add(x,z,X,Z)
   else{
     const c=x===X?[x,gap[1]]:[gap[1],z]
     const a=Math.sign(X-x)*gap[2]/2,b=Math.sign(Z-z)*gap[2]/2
     add(x,z,c[0]-a,c[1]-b);add(c[0]+a,c[1]+b,X,Z)
   }
 }
 for(let [i,x] of goal.entries()){
   const X=x+(i?2.134:-2.134)
   segment(X,centerZ-3.733,X,centerZ+3.733)
   for(let s of side)segment(x,centerZ+s*3.664,X,centerZ+s*3.664)
 }
 // Southern umbrellas and Adirondack chairs. Register the solid part of
 // each chair, keeping the gaps and the entire foreshore accessible.
 for(let [i,[x,z,rot]] of palettes.entries()){
   fixture(x,z,.178)
   for(let s of side){
     const u=x+s*(1.331+.45*sin(i*3.45+s)),v=z+.516+.823*cos(i*1.19+s)
     if(i===1&&s===1||i===6&&s===-1)continue
     chairs.push([u,v,rot-s*.159+.263*sin(i+s),i])
     solid(u,v,1.004,1.006)
   }
 }
 for(let [x,z,a] of [[-41.452,71.287,-.194],[-27.251,71.518,.423],[-25.743,71.513,-.074],[12.835,70.127,-.193]]){
   chairs.push([x,z,a,0]);solid(x,z,1.004,1.007)
 }
 const slabSeats=[[-29.515,25.212,34.694],[-2.317,25.212,16.727],[21.427,25.212,14.339],
    [-29.314,49.586,14.267],[-12.311,49.586,9.794],[4.213,49.586,9.827],
    [-37.635,-51.364,17.062],[-15.876,-51.364,15.581],[4.154,-51.364,10.841]]
 for(let [x,z,w] of slabSeats)solid(x,z,w,.856)
 const benches=[[-60.074,33.378,half],[-60.074,38.081,half],[-60.074,42.669,half],
      [-60.074,53.462,-half],[-60.074,57.921,-half],[-60.074,62.45,-half],[-30.061,-72.781,PI],
      [-21.196,-72.781,PI],[-11.894,-72.781,PI],[12.707,-72.781,PI],[22.411,-72.781,PI]]
 for(let [x,z,a] of benches)solid(x,z,abs(cos(a))>.5?3.427:.936,abs(cos(a))>.5?.936:3.427)
 const lightRows=[[-52.194,27.189],[-36.285,27.716],[-18.834,27.716],[2.699,27.716],[22.269,27.716],
   [46.278,23.71],[44.77,12.73],[60.512,-11.623],[63.418,-36.231],[65.991,-53.781],
   [-59.583,46.547],[-59.553,20.25],[-59.553,-3.308],[-59.553,-21.761],[-59.553,-42.952],
   [-43.108,-49.741],[-21.724,-49.741],[-1.831,-49.741],[16.779,-49.741],[39.119,-49.741],
   [28.171,-66.838],[8.517,-66.838],[-10.812,-66.838],[-27.064,-66.838],[-45.54,-66.838]]
 const floods=[[-53.896,-49.379],[-9.967,-49.433],[39.953,-49.416],[-53.943,21.232],[-9.71,21.266],[35.62,21.182]]
 for(let [x,z] of lightRows.concat(floods))fixture(x,z,.261)
 const addTree=(x,z,h,r,type=3)=>{trees.push([x,z,h,r,type]);fixture(x,z,.258)}
 for(let i=0;i<7;i++)addTree(-42.056+i*8.408,27.897,6.421+sin(i),1.711+.22*cos(i))
 for(let i=0;i<5;i++)addTree(41.736+i*.522,11.914+i*3.694,5.761+sin(i),1.282)
 for(let i=0;i<6;i++)addTree(-45.24+9.227*i,48.474,5.614+.574*sin(i),1.683+.364*cos(i))
 for(let i=0;i<5;i++)addTree(-28.078+12.877*i,-65.972,5.654+sin(i),1.539+.211*cos(i))
 for(let [x,z] of [[14.125,29.11],[18.693,37.359],[25.648,46.875],[37.893,46.387],[36.774,36.211],[29.344,29.318],
      [-54.332,31.092],[-55.883,39.751],[-56.23,68.283],[-52.831,51.226],[-45.363,54.721],
      [48.669,19.345],[69.881,-47.947],[63.965,-39.813],[-36.346,-61.683],[31.554,-61.536]]){
    addTree(x,z,5.821+.871*sin(1.751*x),1.942+.29*cos(1.52*z))
 }
 const pineRows=[[16.69,28.841,4.271],[16.59,36.517,4.896],[17.48,45.846,4.794],[27.823,45.657,4.213],
  [40.23,45.717,4.946],[39.441,36.363,4.183],[25.888,28.437,3.562],[39.362,28.054,4.626],
  [26.311,36.879,3.866],[30.141,37.206,4.731],
  [-54.226,36.674,4.951],[-55.583,42.871,4.114],[-56.063,56.437,4.838],[-56.623,64.372,3.77],
  [18.65,56.664,3.317],[25.461,59.137,4.394],[32.216,65.274,4.151],[-40.217,-57.18,4.119]]
 for(let [x,z] of pineRows)fixture(x,z,.32)
 const blocks=[
   [[45.477,-53.92],[49.021,-55.032],[55.792,-55.611],[55.388,-45.636],[52.513,-44.323],[47.84,-42.781],[45.81,-42.388]],
   [[45.918,-36.202],[50.797,-35.351],[57.446,-33.194],[57.921,-18.828],[56.882,-12.43],[50.184,-14.626],[46.19,-15.245]],
   [[47.302,-1.839],[49.184,-4.225],[53.982,-5.192],[54.362,2.167],[52.473,7.71],[46.877,7.258]]
 ]
 // Parts of the roof bridge the gaps. Keep the breezeways open at grade.
 for(let row of blocks)for(let i=0;i<row.length;i++)segment(...row[i],...row[(i+1)%row.length],.146)
 const deckSign=[[39.471,20.764,-.749],[-55.637,-24.952,-half],[43.834,-6.644,half],
   [-54.617,47.805,PI],[17.772,53.641,0],[31.45,-70.843,PI],[-57.447,72.613,0]]
 for(let [x,z] of deckSign)fixture(x,z,.471)
 for(let x of [-64.329,-44.517,-24.705,-4.893,14.919,34.731])fixture(x,frontPost,.24)
 // The raised picnic grove, seasonal plantings and marsh paths use the
 // same bounds for shading and placement.
 for(let u of [16.294,27.945,39.036])for(let v of [28.392,36.784,45.956])beds.push([u,v,8.138,5.68])
 beds.push([-55.19,35.811,6.614,13.85],[-56.387,59.395,4.68,17.822],
  [-45.886,52.738,8.144,3.564],[26.253,59.765,16.49,14.554],
  [-37.628,-59.588,8.545,10.78],[32.381,-61.141,6.375,8.069],
  [66.618,-45.31,5.71,14.977],[61.43,-18.287,4.571,12.163])
 for(const [x,z,w,d] of beds)solid(x,z,w-.163,d-.163)
 const groveSeats=[[20.043,36.752,half],[24.171,45.881,-half],[31.699,28.415,half],[35.26,36.664,-half]]
 const stumps=[[-40.871,35.671],[-36.928,33.741],[-26.883,45.592],[-8.358,42.588],[-6.349,43.282],[1.147,39.652],
   [44.624,15.266],[47.482,14.455],[46.753,17.827],[43.144,17.926],[47.001,25.44]]
 for(let [x,z] of stumps)fixture(x,z,.774)
 for(let x of [-51.911,-46.79])for(let z of [30.915,36.211,41.034])solid(x,z,3.942,2.416)
 for(let x of [-54.73,-36.85,-25.06,7.16,20.467])solid(x,74.772,6.451,.542)
 for(let i=0;i<3;i++)for(let s of side)fixture(-48.811+4.57*s,29.587+i*5.921,.237)
 for(let i=0;i<4;i++)solid(-57.567+i*1.038,48.319,.088,.823)
 for(let [x,z] of [[-45.217,18.692],[-34.46,18.692],[-2.74,18.692],[5.11,18.692],[-18.61,-46.58]])solid(x,z,2.072,1.353)
 const columns=[
    [43.831,-40.914],[44.114,-54.219],[51.887,-57.929],[56.856,-46.632],
    [43.937,-38.677],[43.937,-30.226],[43.937,-20.034],[43.937,-12.878],
    [46.378,-11.877],[53.936,-9.534],[56.441,-7.296],[47.184,-5.629],
    [60.119,-33.266],[58.353,-9.171],[45.054,1.73],[44.818,9.721],[53.878,8.926]]
 for(let [x,z] of columns)fixture(x,z,.259)
 const parkBenches=[[44.944,-48.243],[45.289,-24.117],[45.306,-27.929]]
 for(let [x,z] of parkBenches)solid(x,z,.762,3.712)
 fixture(49.136,-14.226,.641)
 fixture(50.114,-14.079,.283)
 fixture(58.808,-6.211,.286)
 fixture(19.263,69.131,.254)
 fixture(-21.182,75.121,.395)
 fixture(4.121,74.802,.395)
 segment(-37.102,-65.344,30.754,-65.344,.18)
 const play=[[-28.626,-58.77],[-22.437,-58.77],[-12.127,-58.77],[-6.287,-58.77]]
 for(let [x,z] of play)solid(x,z,3.76,2.482)
 const pipes=[[-58.184,49.273],[-59.695,-4.804],[49.338,11.222],[10.344,26.589],[30.976,48.426],[43.062,-37.081]]
 for(let [x,z] of pipes)fixture(x,z,.547)
 // The existing borough terrain falls as it reaches the piers. A small
 // apron ties the park surface into the Greenway on the east side.
 const pad=3.969
 let terrain=()=>0
 function ground(x,z){
   const t=smooth((z-20.449)/51.971)
   const y=pad-t*1.828
   const lawn=smooth((z-24.56)/8.2)*smooth((47.22-z)/8.01)*smooth((x+47)/13)*smooth((11-x)/9)
   const berm=.689*lawn*(.841+.231*cos((x+24)*.156)+.171*sin(z*.588))
   const edge=east(z),factor=smooth((x-edge+11.305)/11.305)
   if(x<15&&!factor)return y+berm
   const floor=terrain(...world(x,z))+.104-.092*smooth((x-edge+4.84)/4.84)
   return mix(max(floor+.044,y+berm),floor,factor)
 }
 function saltBed(x,z){
   return 3.767-3.581*smooth((-z-84.401)/3.717)+.053*cos(.65*x+.83*z)+.041*sin(2.11*z-.47*x)
 }
 function steps(x,z){
   if(x> -19.516&&x<3.122&&z>south-.01&&z<83.515)return ground(x,south)-min(1.351,(z-south)*.213)
   return null
 }
 function walk(x,z){
   if(x<west||z<north||x>east(z))return null
   if(z>south)return steps(x,z)
   return ground(x,z)
 }
 function block(x,z,eye){
   if(x< -68||x>85||z< -85||z>85||eye>9)return false
   if(x<west+.415)return true
   if(x>east(z))return false
   if(z<north+.331)return x<72.563
   if(z>south-.206){
      if(z>83.248&&x<35.251)return true
      if(x>35.251)return false
      return x< -19.319||x>2.924
   }
   if(z< -55.371&&x< -42.914)return true
   if(x> -43.53&&x<28.94&&z> -45.977&&z<17.461)return false
   if(x>42&&x<60&&z<12&&z> -57)for(let row of blocks)if(window.CityGeo?.contains?.(row,x,z))return true
   for(let [a,b,u,v] of rigid)if(abs(x-a)<u+.127&&abs(z-b)<v+.127)return true
   for(let [a,b,r] of trunks)if(abs(x-a)<r&&abs(z-b)<r&&hypot(x-a,z-b)<r)return true
   for(let [a,b,u,v,g,t] of lines){
     const f=clamp(((x-a)*u+(z-b)*v)*g)
     if(abs(x-a-u*f)<t&&abs(z-b-v*f)<t)return true
   }
   return false
 }
 // Thirty-two stitched panels around a truncated icosahedron. The seam
 // recesses, shell and inlaid orange strips all resolve in the same draw.
 const ballRadius=.112,spotX=-6.9535
 function matchBall(T){
   const g=new T.BufferGeometry(),xyz=[],normals=[],col=[],indices=[],c=new T.Color()
   const source=new T.IcosahedronGeometry(1,0),attr=source.attributes.position
   const V=()=>new T.Vector3(),dirs=[],hex=[],contacts=new Map()
   for(let i=0;i<attr.count;i+=3){
     const face=[]
     for(let j=i;j<i+3;j++){
       const d=V().fromBufferAttribute(attr,j)
       let dir=dirs.find(p=>p.distanceToSquared(d)<1e-7)
       if(!dir){dirs.push(dir=d);contacts.set(dir,new Set())}
       face.push(dir)
     }
     const t=[]
     for(let j=0;j<3;j++){
       const a=face[j],b=face[(j+1)%3]
       contacts.get(a).add(b)
       contacts.get(b).add(a)
       t.push(a.clone().lerp(b,1/3).normalize(),b.clone().lerp(a,1/3).normalize())
     }
     hex.push(t)
   }
   source.dispose()
   function panel(row,paint,stripe){
     const p=V()
     for(const q of row)p.add(q)
     p.normalize()
     const offset=xyz.length/3,points=[]
     function vert(d,y,color){
       const l=ballRadius*y
       c.set(color);col.push(c.r,c.g,c.b)
       xyz.push(l*d.x,l*d.y,l*d.z);normals.push(d.x,d.y,d.z)
     }
     vert(p,1,paint)
     for(let i=0;i<row.length;i++){
       points.push(row[i],row[i].clone().lerp(row[(i+1)%row.length],.5).normalize())
     }
     for(let [j,[f,r,color]] of [[.657,1,paint],[.736,1,stripe||paint],[.917,.999,paint],[.988,.994,paint],[1,.975,0x29292d]].entries()){
       for(let q of points)vert(p.clone().lerp(q,f).normalize(),r,color)
       for(let i=0;i<points.length;i++){
         const a=offset+1+j*points.length+i,b=offset+1+j*points.length+(i+1)%points.length
         if(!j)indices.push(offset,a,b)
         else indices.push(a-points.length,a,b,b,b-points.length,a-points.length)
       }
     }
   }
   for(let [i,d] of dirs.entries()){
     const p=[...contacts.get(d)],a=d.clone().cross(p[0]).normalize(),b=d.clone().cross(a)
     p.sort((u,v)=>atan2(u.dot(b),u.dot(a))-atan2(v.dot(b),v.dot(a)))
     panel(p.map(q=>d.clone().lerp(q,1/3).normalize()),i===3||i===9?0xdf5925:0x172138,0x394251)
   }
   for(let [j,row] of hex.entries())panel(row,j%2?0xeceadf:0xf6f4ee,j%3===0?0xe88148:0xdbdcd4)
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(indices);g.computeBoundingSphere()
   return g
 }
 function ballPhysics(commit,pulse){
   const q={x:spotX,z:centerZ,h:0,vx:0,vz:0,vy:0,kicks:0,goals:0,posts:0,rebounds:0}
   let ox=null,oz=null,cool=0,pocket=0,netTime=0,netPower=0
   function pause(){ox=null;oz=null}
   function restart(){
     q.x=spotX;q.z=centerZ;q.h=q.vx=q.vz=q.vy=0
     cool=pocket=netTime=netPower=0;pause();pulse.set(0,0,0,0);commit(q,0,0)
   }
   function substep(dt){
     const s=hypot(q.vx,q.vz)
     q.x+=q.vx*dt;q.z+=q.vz*dt
     q.h+=q.vy*dt-4.905*dt*dt;q.vy-=9.81*dt
     if(q.h<=0){
       q.h=0
       if(q.vy<-.43){q.vy=-.375*q.vy;q.vx*=.947;q.vz*=.947}
       else q.vy=0
     }
     if(s>.0001){
       const factor=max(0,1-dt*(q.h>.001?.071:.063+.938/s))
       q.vx*=factor;q.vz*=factor
     }else q.vx=q.vz=0
     const side=q.x<spotX?-1:1,line=side<0?goal[0]:goal[1]
     let u=(q.x-line)*side,w=(q.z-centerZ),a=abs(w),y=q.h+ballRadius
     // Pad the side lines and the training goals at both ends. A ball
     // in a corner still comes far enough back out to be played.
     if(a>31.327){
       q.z=centerZ+Math.sign(w)*31.317
       q.vz=-Math.sign(w)*max(.989,abs(q.vz)*.573);q.vx*=.852
       q.rebounds++
     }
     // Test the two round uprights and the bar. An oblique shot can
     // glance off the tube and go either into the net or back into play.
     if(abs(u)<.182&&a<3.872&&y<2.624){
       const bar=abs(y-2.422)<abs(a-3.664)
       const U=q.x-line,V=bar?y-2.422:w-Math.sign(w)*3.664
       const d=hypot(U,V),r=ballRadius+.063
       if(d<r&&d>.0001){
         const nx=U/d,nv=V/d,v=(q.vx*nx+(bar?q.vy:q.vz)*nv)
         if(v<0){
           q.x+=nx*(r-d);q.vx-=1.703*v*nx
           if(bar){q.h+=nv*(r-d);q.vy-=1.703*v*nv}
           else{q.z+=nv*(r-d);q.vz-=1.703*v*nv}
           q.posts++
         }
       }
     }
     if(!pocket&&u>ballRadius&&a<3.551&&y<2.31){
       pocket=side;q.goals++
     }
     if(pocket){
       if(a>3.51){
         q.z=centerZ+3.501*Math.sign(w)
         q.vz=-Math.sign(w)*abs(q.vz)*.41
       }
       const back=2.012-.54*y
       if(u>back&&q.vx*side>0){
         netTime=.864;netPower=min(.461,.085+.04*abs(q.vx))
         pulse.set(side,w,y,netPower)
         q.x=line+side*back
         q.vx=-side*max(2.793,.281*abs(q.vx));q.vz*=.323;q.vy*=.24
       }else if(q.vx*side>=0&&s<2.429){
         q.vx=-side*2.616
       }
       if(u<-.041)pocket=0
     }else if(u>.721){
       q.x=line+side*.706;q.vx=-side*max(1.126,.529*abs(q.vx))
       q.vz*=.827;q.rebounds++
     }
   }
   function update(x,z,dt){
     if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(x+z)){pause();return}
     dt=min(.08,dt)
     const a=ox??x,b=oz??z,dx=x-a,dz=z-b,step=hypot(dx,dz)
     if((ox===null||step>7.4*dt+.102)&&hypot(x+10.345,z-centerZ)<.092)restart()
     ox=x;oz=z
     cool=max(0,cool-dt)
     if(!cool&&step>.00014&&step<dt*7.4+.102&&q.h<.447){
       const u=dx/step,v=dz/step,w=q.x-x,y=q.z-z,d=hypot(w,y)
       const ahead=u*w+v*y,lateral=u*y-v*w
       if(d<.523&&ahead>-.098&&abs(lateral)<.467){
         const bias=.678*lateral,power=min(15.87,1.971+2.229*step/dt)/hypot(1,bias)
         q.vx=power*(u-bias*v)
         q.vz=power*(v+bias*u)
         q.vy=.341+.114*power
         cool=.277;q.kicks++
       }
     }
     if(netTime>0){
       netTime=max(0,netTime-dt)
       const t=.864-netTime
       pulse.w=netPower*(netTime/.864)**2*cos(t*19.68)
     }
     if(q.vx||q.vz||q.vy||q.h){
       const x=q.x,z=q.z,n=ceil(dt/.005)
       for(let i=0;i<n;i++)substep(dt/n)
       commit(q,q.x-x,q.z-z)
     }
   }
   restart()
   return Object.assign(q,{update,pause,restart})
 }
 // One callback per world. Groups are pruned when the district streams
 // out, so the callback looks up only the currently visible instance.
 function connectField(k){
   if(!k.animate||k.shared.peninsulaPractice)return
   k.shared.peninsulaPractice=true
   let site
   k.animate(function peninsulaPractice(time,dt){
      if(!site)site=k.world?.marks?.places.find(o=>o.name==='gansevoortPeninsula')
      const play=site?.group?.userData?.fieldPlay
      if(!play)return
      if(!site.group.visible||k.flying||abs(k.eye.y-1.655-pad)>.477){play.pause();return}
      const x=k.eye.x-X,z=k.eye.z-Z,u=x*cs-z*sn,v=x*sn+z*cs
      if(u< -65||u>46||v< -52||v>26){play.pause();return}
      play.update(u,v,dt)
   })
 }
 const surfaceLibrary=new WeakMap()
 function materials(k){
   if(surfaceLibrary.has(k.shared))return surfaceLibrary.get(k.shared)
   const {T}=k,r=k.rng(1039261)
   if(typeof document==='undefined')return {surface:0x999385,sign:0x104758,wire:0x343940,silver:0xacb4be,azure:0x218ab8,green:0x446238,rock:0x67635e,skin:0x959591,pane:0x182c37}
   const mat=(color,roughness=.774,more={})=>new T.MeshStandardMaterial({color,roughness,...more})
   // Five periodic bands sampled separately into one linear texture.
   // Write contiguous bytes instead of repeatedly synchronizing a canvas.
   const N=k.eco?256:384
   const pixels=new Uint8Array(N*N*4),grit=new T.DataTexture(pixels,N,N,T.RGBAFormat)
   grit.magFilter=T.LinearFilter;grit.minFilter=T.LinearMipmapLinearFilter
   grit.generateMipmaps=true;grit.anisotropy=4
   grit.wrapS=grit.wrapT=T.RepeatWrapping
   const levels=[4,13,32,61,124].map(w=>{
     const values=new Float32Array((w+1)*(w+1)),low=new Uint16Array(N),weight=new Float32Array(N)
     for(let y=0;y<w;y++){
       const j=y*(w+1)
       for(let x=0;x<w;x++)values[j+x]=r()
       values[j+w]=values[j]
     }
     values.set(values.subarray(0,w+1),w*(w+1))
     for(let x=0;x<N;x++){const q=x*w/N,i=floor(q);low[x]=i;weight[x]=smooth(q-i)}
     return {w,values,low,weight,out:new Float32Array(N)}
   })
   for(let n=0;n<N;n+=16)k.phases(function siltGrain(){
      const [a,b,c,d,e]=levels.map(v=>v.out)
      for(let y=n;y<n+16;y++){
        for(let j=0;j<5;j++){
           const {w,values,low,weight,out}=levels[j]
           const row=low[y]*(w+1),t=weight[y]
           for(let i=0;i<N;i++){
             const u=row+low[i],v=u+w+1,f=weight[i]
             out[i]=mix(mix(values[u],values[u+1],f),mix(values[v],values[v+1],f),t)
           }
        }
        for(let x=0,i=y*N*4;x<N;x++,i+=4){
           pixels[i]=255*(.391*a[x]+.284*b[x]+.221*c[x]+.104*r())
           pixels[i+1]=255*(.277*c[x]+.239*d[x]+.194*e[x]+.29*r())
           pixels[i+2]=255*(.554*r()+.313*e[x]+.133*d[x])
           pixels[i+3]=255
        }
      }
      if(n+16===N)grit.needsUpdate=true
   })
   // A single-channel depression field over this particular stretch of
   // sand. Vary gait, cadence and toe angle, then let waves soften the lip.
   const binsX=k.eco?1024:2048,binsZ=k.eco?320:640
   const footfalls=new Uint8Array(binsX*binsZ).fill(128)
   const prints=new T.DataTexture(footfalls,binsX,binsZ,T.RedFormat,T.UnsignedByteType)
   prints.magFilter=T.LinearFilter;prints.minFilter=T.LinearMipmapLinearFilter
   prints.generateMipmaps=true;prints.anisotropy=4
   const gait=k.rng(1027601)
   function press(x,z,a,s,depth){
     const density=binsX/75.08,u=(x+56.78)*density,v=(z-51.065)*binsZ/23.82
     const l=ceil(density*.194*s),c=cos(a),t=sin(a)
     const hi=min(binsZ-1,ceil(v+l)),right=min(binsX-1,ceil(u+l))
     for(let j=max(0,floor(v-l));j<=hi;j++)for(let i=max(0,floor(u-l));i<=right;i++){
       const X=(c*(i-u)-t*(j-v))/(density*s),Z=(t*(i-u)+c*(j-v))/(density*s)
       const front=18*X,rear=23*(X+.006)
       const D=min(front*front+160*(Z-.057)**2,rear*rear+431*(Z+.068)**2)
       if(D>2.136)continue
       const mark=D<.72?-.941+.347*D:D<1.237?-.38+.887*(D-.72):.27*(2.136-D)
       const k=j*binsX+i
       footfalls[k]=max(34,min(195,footfalls[k]+(mark+.295*(gait()-.5))*depth))
     }
   }
   function trail(x,z,X,Z){
     const d=hypot(X-x,Z-z),t=atan2(X-x,Z-z),n=ceil(d/(.521+.211*gait()))
     let side=1,s=.814+gait()*.32,sway=gait()-.5,depth=32+61*gait()
     for(let j=0;j<n;j++){
        const f=(j+gait()*.149)/n
        const shift=side*.112+sway*sin(6.28*f)+.044*(gait()-.5)
        press(mix(x,X,f)+cos(t)*shift,mix(z,Z,f)-sin(t)*shift,t+side*.164+.227*(gait()-.5),s,depth)
        side=-side
     }
   }
   for(let i=0;i<5;i++)k.phases(function rakeSand(){
     for(let j=0;j<2;j++){
       const [x,z]=palettes[i*2+j]
       trail(x+(gait()-.5)*7.128,51.089,x+1.18,z)
       trail(x-.772,z,x-2.348,74.729)
       trail(x+.341,z-1.342,x+10.154,z+.383)
       for(let w=0;w<18;w++)press(x+4.345*(gait()-.5),z+2.813*(gait()-.5),gait()*PI*2,1,46+33*gait())
     }
     trail(-53.413,52.183+i*5.021,19.411,54.524+i*4.625)
     trail(18.016,62.667,-12.291-i*8.731,54.169+i*4.584)
     if(i===4)prints.needsUpdate=true
   })
   const mask=k.tex(868,912,c=>{
     c.fillStyle='#ffffff';c.fillRect(0,0,868,912)
     c.scale(5,5);c.translate(77,91)
     function blur(x,z,w,d,value){
       for(let n of [.06,.18,.384,.76,1.31]){
         c.fillStyle='rgba(0,0,0,'+(value/(5+12*n))+')'
         c.fillRect(x-w/2-n,z-d/2-n,w+n*2,d+n*2)
       }
     }
     k.phases(function shadowRows(){
       for(let [x,z,a,b] of rigid)blur(x,z,a*2,b*2,.867)
       for(let [x,z] of palettes)blur(x,z,1.734,1.691,.551)
       for(let row of blocks){
         c.fillStyle='rgba(0,0,0,.34)'
         c.beginPath();c.moveTo(...row[0]);for(let p of row)c.lineTo(...p);c.fill()
       }
       for(let [x,z,r] of trunks)blur(x,z,r*2,r*2,.7)
     },function plazaGrain(){
       for(let [x,z,h,r] of trees.concat(pineRows)){
         const R=r||1.772
         for(let j=0;j<4;j++){
           c.beginPath();c.ellipse(x,z,R*(1.136-j*.228),R*(1.049-j*.233),.226,0,2*PI)
           c.fillStyle='rgba(0,0,0,.079)';c.fill()
         }
       }
       for(let [x,z,X,Z] of fences){
         c.lineWidth=.484;c.strokeStyle='rgba(0,0,0,.23)';c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke()
       }
     })
   })
   mask.colorSpace=T.NoColorSpace
   const signs=k.tex(1024,1024,c=>{
     const labels=['GANSEVOORT','ATHLETIC FIELD','THIRTEENTH AVENUE','UPLAND BEACH','DAY’S END','PINE GROVE','HUDSON RIVER PARK','SALT MARSH','PAVILION','PICNIC AREA','DOG RUN','THREE FORTY THREE','WATERFRONT','MARINE   1','FACILITIES','F D N Y']
     for(let [i,t] of labels.entries()){
       const x=i%2*512,y=floor(i/2)*64
       c.fillStyle=i===13||i===11||i===15?'#832418':i===14?'#cd5b2c':'#136488'
       c.fillRect(x,y,512,64);c.fillStyle='#76bb48';if(i!==13&&i!==11&&i!==15)c.fillRect(x+497,y,15,64)
       c.textAlign='left';c.textBaseline='middle';c.fillStyle='#f7f7ee'
       c.font=i===15?'bold 53px Georgia':'bold 39px Arial'
       c.save();c.translate(x+14,y+34);c.scale((i===13||i===11||i===15?484:462)/c.measureText(t).width,1)
       c.fillText(t,0,0);c.restore()
     }
     k.phases(function exhibitMaps(){
       const seed=k.rng(4187414)
       for(let j=0;j<4;j++){
         c.save();c.translate(j*256,512)
         c.fillStyle='#f2f1e7';c.fillRect(0,0,256,321)
         c.fillStyle=['#193e4d','#564438','#2f596a','#79a0b7'][j];c.fillRect(4,4,248,197)
         if(j<2){
            c.fillStyle=j?'#cbbb98':'#385231'
            c.beginPath()
            c.moveTo(4,4);c.lineTo(202,4);c.lineTo(142,114);c.lineTo(196,201);c.lineTo(4,201);c.fill()
            for(let i=0;i<500;i++){
              const y=9+182*seed(),x=9+(113+abs(y-116)*.503)*seed()
              c.fillStyle=seed()<.5?'rgba(251,236,191,.22)':'rgba(12,16,9,.27)'
              c.fillRect(x,y,4+10*seed(),1+7*seed())
            }
            c.strokeStyle=j?'#334c52':'#accccb';c.lineWidth=16;c.beginPath()
            c.moveTo(177,6);c.lineTo(154,63);c.lineTo(142,81);c.lineTo(92,126);c.lineTo(44,198);c.stroke()
            c.fillStyle='#ba501e';c.beginPath();c.arc(73,154,9,0,2*PI);c.fill()
         }else if(j===2){
           c.fillStyle='#81a7b1';c.fillRect(4,4,248,88)
           c.fillStyle='#627f67';c.fillRect(4,81,248,27)
           for(let i=0;i<950;i++){
             const y=132+66*seed(),x=6+239*seed()
             c.fillStyle=['#bdaf67','#80844a','#a1b47c','#465832','#5e804b'][i%5]
             c.fillRect(x,y,2,-14*seed()-12*seed())
           }
         }else{
            c.fillStyle='#27506b';c.fillRect(4,114,248,87)
            c.strokeStyle='#d6dbd9';c.lineWidth=2.4;c.beginPath()
            for(let n=0;n<6;n++){
              const u=19+36*n,h=131-.081*n*36
              c.moveTo(u,h);c.lineTo(u,57+n*3);c.lineTo(u+9,49+n*3)
              c.lineTo(u+9,43+n*3);c.lineTo(u+18,37+n*3)
              c.lineTo(u+27,46+n*3);c.lineTo(u+27,52+n*3);c.lineTo(u+39,61+n*3);c.lineTo(u+39,h+8)
            }
            for(let [u,h] of [[19,57],[37,37],[58,61]]){c.moveTo(u,h);c.lineTo(u+180,h+15)}
            c.stroke()
         }
         c.fillStyle='#212426';c.font='bold 16px Georgia';c.textAlign='left';c.textBaseline='alphabetic'
         c.fillText(['The Hudson River','Thirteenth Avenue','Tidal Habitat','Day’s End'][j],9,223,240)
         c.font='12px Arial'
         const info=[['Gansevoort Peninsula','West Side of Manhattan'],['A former city street','along the water’s edge'],['Salt marsh at the north side','of Gansevoort Peninsula'],['David Hammons','On the site of Pier 52']][j]
         for(let i=0;i<2;i++)c.fillText(info[i],9,248+i*16,231)
         c.fillStyle='#375e6c';c.font='bold 11px Arial';c.fillText('HUDSON RIVER PARK',8,303)
         c.restore()
       }
       for(let j=0;j<4;j++){
          c.save();c.translate(j*256,832);c.fillStyle=['#adadac','#adadac','#176ba6','#c45627'][j];c.fillRect(0,0,256,192)
          c.fillStyle=j>1?'#f9f9f6':'#242323';c.textAlign='center';c.textBaseline='middle'
          c.font=j<2?'151px Arial':j===2?'bold 57px Arial':'bold 36px Arial'
          c.fillText(['M','W','ACCESS','DISMOUNT'][j],128,j<3?96:47,231)
          if(j===3){
            c.font='20px Arial';c.fillText('BICYCLES',128,86);c.fillText('AND SCOOTERS',128,112)
            c.fillText('WALK THIS WAY',128,166)
          }
          c.restore()
       }
     })
   })
   const needles=k.tex(256,256,c=>{
     const r=k.rng(7304489)
     const branch=(a,x,z,X,Z,l,v)=>{
        c.strokeStyle=v;c.lineWidth=l;c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke()
     }
     branch(0,122,256,131,19,5.92,'#866443')
     for(let j=0;j<38;j++){
        const t=(j+.5)/38,y=246-214*t,s=j%2?1:-1,w=(.37+r()*.37)*(128-63*t),v=24+34*r()
        const x=125+4*t
        branch(0,x,y,x+w*s,y-v,1.82,'#686037')
        for(let n=0;n<42;n++){
           const a=(n+.5)/42,u=x+w*s*a,z=y-v*a
         const c=['#395333','#618044','#184428','#628b47','#829e4a'][floor(r()*5)]
           branch(0,u,z,u+(r()*21-4)*s,z-19*r(),1.3+r()*.65,c)
           branch(0,u,z,u+(r()*18-3)*s,z+7*r(),1.06+r(),c)
        }
     }
   })
   const m={surface:mat(0xffffff),sign:mat(0xffffff,.876,{map:signs,emissiveMap:signs,emissive:0x393937}),
      trail:new T.Vector4(0,0,0,0),pulse:new T.Vector4(0,0,0,0),
      net:mat(0xf1eee6,.677,{side:T.DoubleSide,transparent:true,depthWrite:false}),
      wire:mat(0x1f2b32,.664,{side:T.DoubleSide,transparent:true,opacity:.71,depthWrite:false}),
      silver:mat(0xb8c2c7,.39,{metalness:.42}),
      azure:mat(0x1597c8,.651,{side:T.DoubleSide}),
      green:mat(0xffffff,.868,{map:needles,alphaTest:.418,side:T.DoubleSide}),
      rock:mat(0xffffff,.937,{vertexColors:true,flatShading:true}),
      pane:mat(0x273439,.117,{metalness:.327,side:T.DoubleSide}),
      skin:mat(0xbdc0be,.497,{metalness:.246,side:T.DoubleSide})}
   m.sign.userData.noShadow=true;m.wire.userData.noShadow=true;m.net.userData.noShadow=true
   for(let name of ['surface','rock','skin','wire','azure','silver','net','pane']){
     const shader=m[name]
     shader.customProgramCacheKey=()=> 'Gansevoort10'+name
     shader.onBeforeCompile=s=>{
       if(name==='pane')window.CityLocalGlass?.(k,s,true)
       s.uniforms.gm={value:mask};s.uniforms.gn={value:grit}
       s.uniforms.gPrint={value:prints}
       s.uniforms.gBall={value:m.trail};s.uniforms.gNet={value:m.pulse}
       s.vertexShader='varying vec3 gPosition;varying vec2 gUV;uniform vec4 gNet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         ${name==='net'?`
           float d=abs(uv.x)-32.;
           if(sign(uv.x)==gNet.x){
             vec2 dp=vec2(d,uv.y)-gNet.yz;
             float hit=exp(-.48*dot(dp,dp))*(1.-pow(abs(d)/3.65,2.))*(.27+.73*sin(uv.y*1.292));
             transformed.xz+=gNet.x*gNet.w*hit*vec2(.875175,-.483807);
           }
         `:''}
         gPosition=(modelMatrix*vec4(transformed,1.)).xyz;
         gUV=uv;
       `)
       s.fragmentShader=`
         uniform sampler2D gm;
         uniform sampler2D gn;
         uniform sampler2D gPrint;
         uniform vec4 gBall;
         varying vec3 gPosition;
         varying vec2 gUV;
         float gHash(vec2 a){
           vec3 p=fract(vec3(a.xyx)*vec3(.1381,.1137,.1739));
           p+=dot(p,p.yzx+21.871);
           return fract((p.x+p.y)*p.z);
         }
         float gStroke(float d,float w,float px){
           return (1.-smoothstep(w-.46*px,w+px,d))*min(1.,w*2./px);
         }
         float gBox(vec2 q,vec2 h){
           vec2 d=abs(q)-h;
           return max(d.x,d.y);
         }
       `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         {
         ${name==='surface'?`
           vec2 v=gUV;
           bool mulch=v.x>150.;
           if(mulch)v.x-=256.;
           vec3 n=texture2D(gn,v*.117).rgb-.5;
           vec3 f=texture2D(gn,v*.956).rgb-.5;
           vec3 b=texture2D(gn,v*.026).rgb-.5;
           vec3 stones=texture2D(gn,v*.249+n.yx*.0071).rgb-.5;
           float chip=clamp(.47+1.271*stones.b+.439*n.g+.286*f.r,0.,1.);
           float occlusion=texture2D(gm,vec2((v.x+77.)/173.6,1.-(v.y+91.)/182.4)).r;
           float px=max(.001,max(fwidth(v).x,fwidth(v).y));
           float ripples=n.r*.167+stones.b*.059;
           bool beach=v.x> -56.78&&v.x<18.24+ripples&&v.y>51.116+ripples&&v.y<74.851+ripples;
           bool green=v.x> -46.513&&v.x<10.623&&v.y>26.381+ripples&&v.y<47.26+ripples;
           bool grove=v.x>12.031&&v.x<43.131&&v.y>25.731&&v.y<48.741;
           bool walkWest=v.x< -57.557&&v.y>22.41;
           bool crossing=v.x> -57.56&&v.x< -19.171&&v.y>46.971&&v.y<50.971;
           bool pier=walkWest||crossing||grove||(v.y< -67.621&&v.x> -43.55);
           bool passage=(v.y> -15.791&&v.y< -2.11)||(v.y> -44.493&&v.y< -35.841);
           bool paved=(v.y<9.701&&v.x>(passage?40.631:45.43))||(v.x>50.062+min(2.,(v.y-9.701)*.145)&&v.y>=9.701&&v.y<47.93)||(v.x>44.273&&v.y>=47.93&&v.y<68.092);
           bool court=v.x> -54.628&&v.x<40.636&&v.y> -47.785&&v.y<19.864&&v.x+v.y<55.08;
           vec3 color=mix(vec3(.269,.162,.083),vec3(.467,.333,.214),.673+.65*n.r+.43*b.r);
           color*=.791+.421*chip+.389*stones.g+.632*f.b+.132*b.r;
           color*=1.-.412*smoothstep(.746,.971,chip)+.32*(1.-smoothstep(.042,.077,chip));
           if(mulch){
             vec3 bark=texture2D(gn,v*vec2(.163,.691)+b.y*.151).rgb-.5;
             color=mix(vec3(.045,.025,.012),vec3(.171,.091,.031),.48+.774*n.r+.917*stones.g);
             color*=.738+.494*chip+.865*bark.g+.393*stones.r;
           }else if(beach){
             float tread=abs(sin(v.y*23.+v.x*.91+3.*n.r+7.*b.r));
             float shoe=texture2D(gPrint,(v+vec2(56.78,-51.065))/vec2(75.08,23.82)).r-.502;
             color=mix(vec3(.371,.269,.157),vec3(.708,.591,.428),.649+n.r*.957+b.r*.414);
             color*=.953+.348*f.g+.235*n.g+.218*f.b+.106*chip+.155*stones.r;
             color*=1.-.087*tread*(1.-smoothstep(.01,.099,px));
             color*=1.-.238*smoothstep(68.,75.1,v.y+n.r*2.);
             color*=1.-.431*smoothstep(.747,.942,chip);
             color*=1.+.811*shoe;
           }else if(court||green){
             vec2 t=v-vec2(-6.9535,-13.961);
             float trim=step(.5,fract((t.x+43.88)/13.49));
             color=court?vec3(.031,.141,.053)*(.941+.129*trim):vec3(.082,.166,.031)*(1.+.731*b.r+.861*n.r);
             color*=1.+.972*f.g+.704*f.b+.242*b.b+.297*n.g+.493*stones.g;
             color=mix(color,color*vec3(1.364,1.126,.917),smoothstep(.132,.261,stones.r+.619*n.r));
             if(court){
               vec2 a=abs(t);
               float box=abs(gBox(t,vec2(43.881,30.183)));
               float lines=min(box,min(abs(length(t)-9.147),abs(t.x)));
               float areaX=43.881-a.x;
               float penalty=abs(gBox(vec2(areaX-8.23,a.y),vec2(8.23,20.129)));
               float goal=abs(gBox(vec2(areaX-2.75,a.y),vec2(2.75,9.144)));
               if(areaX>=0.){
                 lines=min(lines,min(penalty,goal));
                 if(areaX>16.45)lines=min(lines,abs(length(vec2(areaX-11.,a.y))-9.147));
                 if(a.y<30.171)lines=min(lines,abs(length(vec2(areaX,a.y-30.183))-1.09));
               }
               float dotMark=min(length(t),length(vec2(areaX-11.,a.y)));
               float wide=max(gStroke(lines,.068,px),gStroke(dotMark,.166,px));
               color=mix(color,vec3(.846,.819,.691),wide*.923);
               float second=min(abs(length(vec2(a.x-30.28,t.y))-2.149),abs(length(vec2(a.x-30.28,t.y))-12.972));
               second=min(second,abs(gBox(t,vec2(38.47,24.022))));
               color=mix(color,vec3(.084,.282,.514),.752*gStroke(second,.061,px));
               vec2 foot=v-gBall.xy;
               vec2 castOffset=foot-vec2(.637,-.461)*(.112+gBall.z);
               float shade=1.-smoothstep(.078-px,.143+px+gBall.z*.051,length(castOffset));
               float touch=(1.-smoothstep(.017-px,.213+px,length(foot)))*exp(-11.*gBall.z);
               color*=1.-gBall.w*min(.812,.49*shade+.411*touch);
             }
           }else if(pier){
             bool vertical=grove&&(abs(v.x-22.12)<1.807||abs(v.x-33.53)<1.607);
             vec2 t=(walkWest||vertical)?v:v.yx;
             vec2 plank=vec2((t.x+.477*floor(t.y*6.311))/3.783,t.y*6.311);
             vec2 joint=.5-abs(fract(plank)-.5);
             float tone=gHash(floor(plank));
             float grain=texture2D(gn,t*vec2(.127,1.973)).g-.5;
             float split=texture2D(gn,t*vec2(.393,4.317)+grain*.02).r-.5;
             color=mix(vec3(.118,.089,.063),vec3(.357,.318,.271),.43+.68*tone+.479*n.r+.84*b.r);
             color*=.931+.557*grain+.514*split+.284*f.g+.153*n.r;
             color*=1.-.768*gStroke(min(joint.y/6.311,joint.x*3.783),.0045,px);
             vec2 bolt=joint*vec2(3.783,.15846)-vec2(.072,.028);
             color*=1.-.61*gStroke(length(bolt),.0087,px);
           }else if(paved){
             vec2 t=v/vec2(.317,.131);
             t.x+=.49*mod(floor(t.y),2.);
             vec2 seam=abs(fract(t)-.5)*vec2(.317,.131);
             float r=gHash(floor(t));
             color=r<.264?vec3(.068,.069,.071):r<.49?vec3(.16,.183,.166):r<.759?vec3(.281,.308,.313):vec3(.557,.466,.312);
             color=mix(color,vec3(.203,.186,.152),smoothstep(.066,.212,px));
             color*=1.-.637*gStroke(min(.1585-seam.x,.0655-seam.y),.0041,px);
             color*=1.+.318*f.b+.318*n.r+.375*stones.g;
           }else if(v.y< -55.212&&v.x< -42.901){
             vec2 t=.5-abs(fract(v*.317)-.5);
             color=vec3(.178,.169,.164)*(1.+.491*f.b+.297*n.r+.291*stones.g);
             color*=1.-.539*gStroke(min(t.x,t.y),.0039,.317*px);
             if(v.y> -63.8&&v.x< -46.)color=mix(color,vec3(.716,.668,.571),.813*gStroke(abs(fract((v.x+.083)/3.143)-.5)*3.143,.051,px));
           }
           float dapple=smoothstep(.319,.393,f.b);
           diffuseColor.rgb=color*(.295+.705*occlusion)*(1.-.102*dapple);
         `:name==='wire'||name==='net'?`
           vec2 t=gUV*vec2(9.72,9.66);
           vec2 d=abs(fract(t)-.5);
           vec2 width=max(vec2(.001),fwidth(t));
           vec2 q=(1.-smoothstep(vec2(.025)-width*.5,vec2(.025)+width*.5,d))*min(vec2(1.),.094/width);
           float wire=clamp(q.x+q.y,0.,1.);
           if(wire<.008)discard;
           diffuseColor.a=wire*${name==='net'?'.659':'.946'};
           ${name==='net'?'':'diffuseColor.rgb=mix(vec3(.01,.016,.018),vec3(.067,.102,.143),smoothstep(.12,.55,wire));'}
         `:name==='skin'?`
           vec2 t=gUV*17.281;
           if(gUV.x>150.){
             vec2 tile=gUV*vec2(.308,1.613);
             tile.x+=.5*mod(floor(tile.y),2.);
             float px=max(.001,max(fwidth(gUV).x,fwidth(gUV).y));
             vec2 span=(.5-abs(fract(tile)-.5))*vec2(3.25,.62);
             float joint=gStroke(min(span.x,span.y),.008,px);
             float mottled=texture2D(gn,gUV*vec2(.126,.229)).r-.5;
             diffuseColor.rgb*=.824+.123*gHash(floor(tile))+.184*mottled-.572*joint;
           }else{
             t.x+=.5*mod(floor(t.y),2.);
             float d=length(fract(t)-.5);
             float px=max(fwidth(t.x),fwidth(t.y));
             float hole=(1.-smoothstep(.219-px*.4,.249+px*.4,d))*min(1.,.44/max(.001,px));
             diffuseColor.rgb*=1.-.831*hole;
           }
         `:name==='rock'?`
           vec2 t=gPosition.xz+gPosition.y*vec2(.721,-.828);
           vec3 g=texture2D(gn,t*.989).rgb;
           vec3 d=texture2D(gn,t*.169).rgb;
           float vein=abs(sin(27.*gPosition.y+11.*t.x+5.3*t.y+4.*d.g+1.735*g.y));
           diffuseColor.rgb*=.213+.477*g.y+.339*g.z+.552*d.x;
           diffuseColor.rgb*=.889+.097*vein+.329*smoothstep(.977,.998,vein);
           diffuseColor.rgb*=.49+.51*smoothstep(-.21,.997,gPosition.y+.23*d.y);
         `:name==='azure'?`
           float w=texture2D(gn,gPosition.xz*2.131).b;
           diffuseColor.rgb*=.871+.212*w;
         `:''}
         }
       `).replace('#include <opaque_fragment>',`
          ${name==='pane'?`
           vec3 Vgp=normalize(vViewPosition)*mat3(viewMatrix);
           vec3 Ngp=normal*mat3(viewMatrix);
           float incident=max(.013,dot(Vgp,Ngp));
           vec3 dirGP=reflect(-Vgp,Ngp);
           vec3 skyGP=mix(vec3(.9,1.1,1.28),vec3(.271,.463,.74),sqrt(max(0.,dirGP.y)));
           float darken=smoothstep(-.081,.341,dirGP.y);
           vec3 roomGP=mix(vec3(.073,.084,.069),skyGP,darken);
           #ifdef CITY_LOCAL_GLASS
             vec3 TanGP=vec3(Ngp.z,0.,-Ngp.x);
             vec2 slopeGP=vec2(dot(dirGP,TanGP),dirGP.y)/incident;
             roomGP=mirrorVista(gPosition,Ngp,slopeGP,roomGP,skyGP,.961);
           #endif
           float coat=.11+.427*pow(1.-clamp(incident,0.,1.),4.);
           outgoingLight=outgoingLight*.714+roomGP*vec3(.793,.947,.968)*coat;
          `:name==='silver'||name==='skin'?`
           vec3 ray=inverseTransformDirection(reflect(normalize(-vViewPosition),normal),viewMatrix);
           float sky=smoothstep(.017,.321,ray.y);
           vec3 ambient=mix(vec3(.082,.091,.099),vec3(.549,.643,.723),sky);
           float gleam=pow(1.-min(1.,abs(dot(normalize(vViewPosition),normal))),2.);
           outgoingLight=outgoingLight*.811+ambient*(.198+.27*gleam);
          `:''}
          #include <opaque_fragment>
       `)
     }
   }
   k.phases(()=>surfaceLibrary.set(k.shared,m))
   return m
 }
 function build(k,b,lod=0){
   const {T,box:B,plane:P,group:G,rod:R}=k,near=lod===0,far=lod===2
   terrain=k.height||terrain
   const m=far?{surface:0xbab0a0,silver:0xa8b3c1,skin:0xa0a6a7}:materials(k),iron=0x2e3336,wood=0x997758,metal=0x858682,white=0xe6e0d5,r=k.rng(1091665)
   const plane=new T.PlaneGeometry(),M=new T.Matrix4(),v=new T.Vector3()
   function guest(x,z,rot,role='view',seat=0,y=0,turn=0){
     if(!near)return
     const s=k.frame().elements
     ;(k.parent.userData.diners??=[]).push([s[12]+s[0]*x+s[8]*z,s[14]+s[2]*x+s[10]*z,atan2(s[8],s[10])+rot,s[13]+y,seat,false,turn,false,role])
   }
   function lettering(x,y,z,id,w,h,a=0){
     if(far)return
     const h0=id<16?floor(id/2)*64:id<20?512:832,x0=id<16?id%2*512:id%4*256
     const W=id<16?512:256,H=id<16?64:id<20?320:192
     for(let i=0;i<4;i++)plane.attributes.uv.setXY(i,(x0+1+i%2*(W-2))/1024,1-(h0+1+(i<2?0:H-2))/1024)
     k.add(plane,m.sign,M.makeRotationY(a).scale(v.set(w,h,1)).setPosition(x,y,z))
   }
   function segmentBox(x,y,z,X,Y,Z,w,h,color){
     const u=X-x,d=Z-z,q=Y-y
     B((x+X)/2,(y+Y)/2,(z+Z)/2,hypot(u,d,q),h,w,color,atan2(-d,u),0,atan2(q,hypot(u,d)))
   }
   const post=(x,z,top,r,c=iron,y=ground(x,z))=>R(x,y-.068,z,x,y+top,z,r,c,near?9:5)
   function planeSpan(x,z,X,Z,y,h,mat){
     P((x+X)/2,y+h/2,(z+Z)/2,hypot(X-x,Z-z),h,mat,atan2(z-Z,X-x))
   }
   function mesh(vertices,uv,index,material,color=null){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     if(color)g.setAttribute('color',new T.Float32BufferAttribute(color,3))
     g.setIndex(index);g.computeVertexNormals();k.add(g,material);g.dispose()
   }
   function apron(){
     // The graded apron masks defunct service lanes still present in
     // the street survey. Fold its east edge down to the Greenway.
     const n=near?67:far?18:36,kz=near?75:far?18:38,a=[],u=[],idx=[]
     for(let j=0;j<=kz;j++){
       const z=mix(north,south,j/kz)
       for(let i=0;i<=n;i++){
         const x=mix(west,east(z),i/n)
         a.push(x,ground(x,z),z);u.push(x,z)
         if(!i||!j)continue
         const v=j*(n+1)+i
         idx.push(v-n-2,v-1,v,v-n-2,v,v-n-1)
       }
     }
     mesh(a,u,idx,m.surface)
     function skirt(x,z,X,Z){
       const n=ceil(hypot(x-X,z-Z)/(near?1.732:5.21))
       for(let j=0;j<n;j++){
         const u=mix(x,X,j/n),v=mix(z,Z,j/n),U=mix(x,X,(j+1)/n),V=mix(z,Z,(j+1)/n)
         const y=ground(u,v),Y=ground(U,V),h=(y+Y)/2+1.438
         B((u+U)/2,h/2-1.451,(v+V)/2,hypot(U-u,V-v)-.002,h,.207,j%3===1?0x66635e:0x74716b,atan2(v-V,U-u))
       }
     }
     skirt(west,north,west,south);skirt(west,north,east(north),north)
     skirt(west,south,east(south),south)
     // Avoid exposing a thin edge over the previous path.
     for(let j=0;j<38;j++){
       const z=mix(north,south,j/38),Z=mix(north,south,(j+1)/38)
       const x=east(z),X=east(Z)
       segmentBox(x,ground(x,z)-.31,z,X,ground(X,Z)-.31,Z,.148,.604,0x837d71)
     }
   }
   function guard(x,z,X,Z,flat=false){
     const n=ceil(hypot(X-x,Z-z)/2.51)
     for(let j=0;j<=n;j++){
       const t=j/n,u=mix(x,X,t),v=mix(z,Z,t),y=ground(u,v)
       B(u,y+.572,v,.08,1.197,.085,0x57666a)
       if(j>=n)continue
       const U=mix(x,X,(j+1)/n),V=mix(z,Z,(j+1)/n),Y=ground(U,V)
       for(let h of near?[.182,.346,.552,.757,.958,1.173]:[.52,1.173]){
         let w=h>1.157?.08:.029
         segmentBox(u,y+h,v,U,Y+h,V,w,w,h>1.157?m.silver:0x667375)
       }
       if(near){
         B(u,y+.062,v,.167,.138,.155,0x404745,.109)
         if(flat)B(u,y+1.123,v,.105,.069,.203,m.silver)
       }
     }
   }
   function practice(){
      if(!near||!k.pigments||!m.net)return
      const ball=new T.Mesh(matchBall(T),k.pigments)
      ball.name='Gansevoort Peninsula · practice ball'
      ball.castShadow=false;ball.receiveShadow=true
      ball.matrixAutoUpdate=false
      const axis=new T.Vector3(),turn=new T.Quaternion()
      function commit(q,dx,dz){
        const d=hypot(dx,dz)
        if(d>.00001){
          axis.set((-sn*dx+cs*dz)/d,0,-(cs*dx+sn*dz)/d)
          ball.quaternion.premultiply(turn.setFromAxisAngle(axis,d/ballRadius)).normalize()
        }
        ball.position.set(X+q.x*cs+q.z*sn,pad+q.h+ballRadius,Z-q.x*sn+q.z*cs)
        ball.updateMatrix()
        m.trail.set(q.x,q.z,q.h,1)
      }
      k.parent.add(ball)
      k.parent.userData.fieldPlay=ballPhysics(commit,m.pulse)
   }
   function goalMesh(side){
      const points=[],uv=[],index=[],n=19,h=11
      for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
         const u=7.298*(i/n-.5),y=.038+2.383*j/h
         points.push(u,y,-2.132+.548*y)
         uv.push(side*32+u,y)
         if(j&&i){
           const p=j*(n+1)+i
           index.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
         }
      }
      mesh(points,uv,index,m.net)
      for(let s of [-1,1]){
        const u=s*3.656
        mesh([u,.051,.001,u,.051,-2.102,u,2.422,-.808,u,2.422,.001],[0,0,2.101,0,.808,2.381,0,2.381],[0,1,2,0,2,3],m.wire)
      }
   }
   function athletic(){
     if(far)P(-6.996,pad+.065,-13.961,95.214,67.599,0x476d43,0,-half)
     for(let [x,z,X,Z] of fences){
       const span=hypot(X-x,Z-z),n=max(1,ceil(span/6.143)),h=5.734
       if(far){
         segmentBox(x,pad+h,z,X,pad+h,Z,.092,.079,0x27333b)
         continue
       }
       const wallEast=x===40.636&&X===40.636,ht=wallEast?.095:.868,w=atan2(z-Z,X-x)
       planeSpan(x,z,X,Z,pad+ht,h-ht,m.wire)
       for(let j=0;j<=n;j++){
         const u=mix(x,X,j/n),v=mix(z,Z,j/n)
         post(u,v,h+.191,.072,0x52626c,pad)
         if(near){
           R(u,pad+ht-.023,v,u,pad+ht+.139,v,.104,0x51595d,7)
           R(u,pad+h-.029,v,u,pad+h+.075,v,.096,0x2c383f,7)
           if(j<n&&j%2===0){
             const a=1.718/span
             segmentBox(u,pad+h-.922,v,u+(X-x)*a,pad+h-.094,v+(Z-z)*a,.06,.083,0x49545b)
           }
         }
       }
       const nPanels=near?ceil(span/2.413):1
       for(let j=0;j<nPanels;j++){
         const f=(j+.5)/nPanels
         B(mix(x,X,f),pad+.5*ht-.045,mix(z,Z,f),span/nPanels-.009,ht+.025,.244,[0x8f8c85,0x918e87,0x93928e][j%3],w)
         B(mix(x,X,f),pad+ht-.014,mix(z,Z,f),span/nPanels-.006,.054,.273,0xb6b2a8,w)
       }
       segmentBox(x,pad+h-.017,z,X,pad+h-.017,Z,.104,.131,0x39474c)
       for(let y of [h-.397,1.07])segmentBox(x,pad+y,z,X,pad+y,Z,.023,.022,0x2a363a)
     }
     // White aluminum goal frames with slanted side panels and returns.
     for(let [i,x] of goal.entries()){
       G(x,pad,centerZ,i?-half:half,()=>{
         for(let t of side){
           const U=t*3.664
           post(U,0,2.442,.059,white,0)
           segmentBox(U,.041,-2.132,U,.041,0,.072,.072,white)
           segmentBox(U,2.422,-.799,U,2.422,0,.063,.061,white)
           segmentBox(U,.041,-2.132,U,2.418,-.799,.055,.062,white)
           if(near){
             for(let j=1;j<7;j++){
               const y=j*.347
               B(U,y,-1.055+y*.277,.016,.014,2.102-y*.547,0x968d82)
             }
           }
         }
         R(-3.695,2.422,0,3.695,2.422,0,.067,white,8)
         if(!far){
           if(near&&m.net)goalMesh(i?1:-1)
           else P(0,1.235,-1.455,7.298,2.713,m.wire,0,.507)
           P(0,2.431,-.412,7.307,.813,m.wire,0,-half)
         }
       })
     }
     for(const [x,z] of floods){
       const y=ground(x,z)
       post(x,z,17.924,.127,0x747978)
       B(x,y+17.728,z,2.841,.244,.127,iron)
       if(far)continue
       const t=z<0?1:-1
       for(let j=0;j<8;j++){
         const u=x+(j%4-1.5)*.726,v=y+17.241+.808*floor(j/4)
         B(u,v,z,.634,.559,.387,0x494d4d,0,.534*t)
         B(u,v-.121,z+.171*t,.556,.441,.065,0xe0ddc9,0,.541*t)
         B(u,v+.089,z-.192*t,.427,.246,.125,0x282a29)
       }
       for(let k of [.51,.826])R(x,y+k,z,x,y+k+.046,z,.147,iron,8)
     }
     if(!near)return
     for(let [x,z,a] of [[30.071,21.465,PI],[-57.381,-25.252,half],[32.438,-49.386,0]]){
       G(x,ground(x,z),z,a,()=>guest(0,0,0,'view'))
     }
     for(let [x,z,u] of [[-45.217,18.692,0],[-34.46,18.692,0],[-2.74,18.692,0],[5.11,18.692,0],[-18.61,-46.58,PI]]){
       G(x,pad,z,u,()=>{
         for(let s of side){
           B(s*.992,.518,0,.044,1.074,.044,white)
           B(s*.992,.049,-.329,.043,.052,.699,white)
           segmentBox(s*.992,.033,-.644,s*.992,1.054,0,.034,.037,white)
         }
         B(0,1.044,0,2.023,.044,.041,white)
         P(0,.529,-.326,1.954,1.153,m.wire,0,.545)
       })
     }
   }
   function daysEnd(){
     const low=10.916,hi=15.85,len=eastPost-leftPost,d=backPost-frontPost,bar=m.silver,tube=far?.139:.1095375
     // The six transverse outlines rise in two stages. The fine profile
     // continues at river level on a set of exposed concrete caissons.
     for(let i=0;i<6;i++){
       const x=leftPost+len*i/5
       const line=[[frontPost,low],[frontPost+d*.307,low+1.549],[frontPost+d*.307,hi-.978],
         [frontPost+d*.5,hi],[frontPost+d*.693,hi-.978],[frontPost+d*.693,low+1.549],[backPost,low]]
       for(let [z,y] of [line[0],line[6]]){
         const base=z===frontPost?ground(x,z)-.173:-1.983
         R(x,base,z,x,y,z,tube,bar,near?9:5)
         R(x,-1.834,z,x,1.143,z,.433,0x39454d,9)
         R(x,1.03,z,x,1.693,z,.472,0x9fa6ac,10)
         if(near)R(x,1.691,z,x,1.829,z,.183,0x6a7f84,8)
       }
       for(let j=0;j<6;j++)R(x,line[j][1],line[j][0],x,line[j+1][1],line[j+1][0],tube,bar,near?8:5)
       if(!i||i===5)R(x,6.427,frontPost,x,6.427,backPost,tube,bar,8)
       for(let [z,y] of [line[0],line[3],line[6]]){
         if(!i)R(x,y,z,eastPost,y,z,tube,bar,8)
         if(near)R(x-(i?.218:.026),y,z,x+(i===5?.026:.218),y,z,.118,bar,9)
       }
     }
     // The public kayak edge has wide steps, with a continuous walk
     // height across the treads. Shore blocks guard the remaining edge.
     const x=-8.197,w=22.655
     for(let i=0;i<8;i++){
       const z=south+.422+i*.846,h=steps(x,z)
       B(x,h-.328,z,w,.634,.844,[0x969690,0x93897f,0x8d8781][i%3])
       if(near)for(let j=0;j<6;j++)B(x-10.711+j*3.651,h+.002,z,.021,.016,.817,0x5f605e)
     }
     if(far)return
     for(let x of [-54.73,-36.85,-25.06,7.16,20.467]){
       const z=74.772,y=ground(x,z)
       B(x,y+.189,z,6.406,.391,.503,0x908a82)
       B(x,y+.394,z,6.451,.042,.542,0xaaa6a0)
     }
     for(let i=0;i<17;i++){
       const x=-95.164+4.094*i,z=115.933+sin(i*1.239)*3.012
       R(x,-1.831,z,x,.382+.381*cos(i*.57),z,.177,0x443a2e,6)
     }
   }
   function shoreline(){
     const colors=[0x999786,0xb4aa9c,0x8c918f,0x8d8a84,0x777675,0x6b6a6a]
     const c=new T.Color(),arr=[],ix=[],rgb=[],r=k.rng(164073)
     // Shared irregular boulders have a pronounced lower ledge, a
     // chipped upper rim and a broad face to catch the sky.
     function blockRock(x,y,z,w,h,d,shade,turn=0,full=near){
       const n=full?7:5,start=arr.length/3,shape=[],C=cos(turn),S=sin(turn)
       c.set(shade)
       for(let i=0;i<n;i++){
          const a=i*PI*2/n+.18*(r()-.5),q=.782+.293*r()
          shape.push([cos(a)*q,sin(a)*q])
       }
       const rings=full?3:2
       for(let j=0;j<rings;j++)for(let i=0;i<n;i++){
         let [u,v]=shape[i]
         const f=(j===0?.897:j===rings-1?.731:.962)*(.838+.241*r()),l=u*w*f,p=v*d*f,q=(j?.828+.225*r():.515)
         const Y=y+h*(j===0?-.604:j===rings-1?.472+.209*r():-.036+.172*r())
         arr.push(x+l*C+p*S,Y,z-l*S+p*C)
         rgb.push(c.r*q,c.g*q,c.b*q)
         if(j){
           const a=start+(j-1)*n+i,b=start+(j-1)*n+(i+1)%n
           ix.push(a,a+n,b,b,a+n,b+n)
         }
       }
       const p=start+n*(rings-1)
       for(let i=1;i<n-1;i++)ix.push(p,p+i+1,p+i)
     }
     k.phases(southRevetment,northRevetment,finishRocks)
     function southRevetment(){
       for(let lane=0;lane<(near?5:3);lane++)for(let x=west+.104;x<39;){
         const z=77.347+lane*(near?1.884:3.328)+.884*(r()-.5),w=.741+.886*r(),h=.52+.448*r()
         const y=ground(x,south)-max(.116,(z-78.163)*.218)+.211*(r()-.5)
         if(x< -20.206||x>4.741)blockRock(x,y,z,w,h,near?1.232+r()*.481:2.552,colors[floor(colors.length*r())],r()*.422,near&&lane<3)
         x+=w*1.034
       }
       for(let s of side){
         for(let i=0;i<8;i++){
            const x=s<0?-20.322:4.042,z=south+i*.986-.013
            blockRock(x,ground(x,south)-i*.183+.31,z,1.016,.948,1.058,colors[i%5])
         }
       }
     }
     function northRevetment(){
       // An older quay projects a further four metres into the water in
       // the city surface. Cap its flat edge and grade out to the marsh.
       const n=near?74:39,d=near?24:13,start=arr.length/3
       for(let j=0;j<=d;j++)for(let i=0;i<=n;i++){
         const x=mix(-43.079,71.934,i/n),z=north-j/d*15.44,y=saltBed(x,z)
         const tone=.854+.28*r()
         c.set(z> -83.93?0x5a513e:z> -87.396?0x595853:0x3c4436)
         arr.push(x,y,z);rgb.push(c.r*tone,c.g*tone,c.b*tone)
         if(j&&i){
           const p=start+j*(n+1)+i
           ix.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
         }
       }
       for(let [lane,target] of [-80.007,-83.848,-85.721,-87.184,-93.978].entries()){
         if(!near&&(lane===0||lane===2))continue
         for(let x=-43.186;x<72.174;){
           const z=target+.761*(r()-.5),h=lane===0?.363:.651+r()*.536
           const y=saltBed(x,z)+h*(lane===0?.07:-.214)
           const w=near?.377+r()*.618:1.251+r()*.627
           blockRock(x,y,z,w,h,lane===0?.53:.91+r()*.31,colors[floor(r()*6)],r()*.527,false)
           x+=w*1.483
         }
       }
       if(!near)return
       // Low perimeter net, orange floating boom and identification
       // plates. Posts descend into the water between the stones.
       for(let x=-41.614;x<69.07;x+=3.527){
         const z=-92.541
         R(x,-1.356,z,x,1.774,z,.033,0x654834,6)
         B(x+1.757,.428,z,3.49,.334,.225,0x9b4f2a,0,.101*sin(x))
         B(x+1.755,1.689,z,3.527,.024,.024,0x665c4c)
         for(let i=0;i<2;i++)B(x+1.755,.769+i*.411,z,3.525,.019,.016,0x756b5b)
       }
       for(let x=-41.639;x<71.019;x+=2.983){
         const z=-83.818
         R(x,3.361,z,x,4.277,z,.042,0x625246,6)
         B(x+1.49,4.219,z,2.99,.019,.031,0x73634d)
       }
       for(let x of [-35.85,-4.341,29.262,61.433]){
         B(x,4.551,-79.315,1.051,.431,.032,0x22627a)
         lettering(x,4.627,-79.291,7,.946,.183)
         lettering(x,4.461,-79.29,6,.917,.105)
       }
     }
     function finishRocks(){
       for(let [x,z] of stumps){
         const y=ground(x,z),t=(r()-.5)*.389,S=sin(t),C=cos(t),p=arr.length/3
         c.set([0x55504a,0x413d39,0x504b46,0x474746][floor(r()*4)])
         const shape=[[-.613,-.322],[-.413,-.441],[.401,-.439],[.648,-.393],[.667,.298],[.592,.438],[-.374,.456],[-.641,.382]]
         for(let j=0;j<3;j++)for(let [i,[a,b]] of shape.entries()){
           const f=1-.097*r()-(j===2?.053:0),v=.734+.47*r()
           arr.push(x+f*(a*C+b*S),y+[-.099,.338,.463][j]+.067*r(),z+f*(-a*S+b*C))
           rgb.push(c.r*v,c.g*v,c.b*v)
           if(j){
             const u=p+i+(j-1)*8,v=p+(i+1)%8+(j-1)*8
             ix.push(u,u+8,v,v,u+8,v+8)
           }
         }
         for(let i=1;i<7;i++)ix.push(p+16,p+17+i,p+16+i)
       }
       mesh(arr,null,ix,m.rock,rgb)
       for(let x of [-62.634,-44.415,-23.206,12.137,30.012]){
         if(!near)break
         const z=75.441,y=ground(x,z)
         post(x,z,1.071,.033,m.silver,y)
         B(x,y+1.08,z,.342,.234,.027,0xb3442d)
         B(x,y+1.084,z-.017,.241,.032,.015,white)
       }
     }
   }
   function umbrella(x,z,turn,i){
     const y=ground(x,z)
     post(x,z,2.989,.049,m.silver,y)
     R(x,y-.024,z,x,y+.306,z,.079,iron,7)
     const count=8,k=near?3:1,n=count*k,a=[],u=[],ix=[]
     const top=2.944+.081*sin(i)
     for(let j=0;j<n;j++){
       const t=j*2*PI/n+turn,fold=sin(j*PI/k)**2,s=sin(t),c=cos(t)
       const wind=.043*sin(t+.412*i)
       for(let [w,h] of [[.051,top],[.421,top-.047],[1.195,top-.251-.036*fold+wind*.67],
          [1.758-.109*fold,top-.452-.108*fold+wind],[1.74-.104*fold,top-.523-.109*fold+wind]]){
          a.push(x+s*w,y+h,z+c*w);u.push(j*k,h)
       }
       if(near&&j%k===0){
          R(x,y+top-.07,z,x+s*1.736,y+top-.503+wind,z+c*1.736,.014,m.silver,5)
          R(x,y+top-.747,z,x+s*.954,y+top-.314+wind,z+c*.954,.011,m.silver,4)
       }
       for(let t=0;t<4;t++){
          const p=j*5+t,g=((j+1)%n)*5+t
          ix.push(p,p+1,g,g,p+1,g+1)
       }
     }
     mesh(a,u,ix,m.azure)
     R(x,y+top-.096,z,x,y+top+.091,z,.082,0x215f80,7)
   }
   function chairTowel(j){
      const tone=[0x596977,0x328181,0xb57857,0x697651,0x97463d][j%5]
      const points=[[.599,-.262],[.701,-.306],[.816,-.34],[.994,-.424],[1.073,-.486],[1.111,-.534],[1.104,-.589],[1.062,-.622],[.963,-.596],[.763,-.548],[.714,-.532],[.563,-.503]]
      for(let n=1;n<points.length;n++){
        const [a,b]=points[n-1],[A,D]=points[n],d=hypot(A-a,D-b)
        const angle=atan2(D-b,A-a),x=.028*sin(j+.031*n)
        B(x,(a+A)/2,(b+D)/2,.433,d+.002,.016,n===2||n===10?0xeadfc7:tone,0,angle)
      }
      for(let s of side)for(let i=0;i<9;i++){
         const [y,z]=s<0?points[0]:points[points.length-1]
         B((i-4)*.044,y-.016,z,.022,.042+.014*sin(i),.011,0xddd4c2,0,.109)
      }
   }
   function canvasBag(j){
      const c=j%2?0xa38460:0xb8aca2,strap=j%2?0x5a402c:0x345467
      const d=j%3===0?-1:1
      G(.474*d,.006,-.042,-1.383*d,()=>{
        B(0,.162,0,.337,.345,.193,c)
        B(0,.069,0,.344,.163,.197,strap)
        B(0,.331,0,.337,.019,.185,0x514133)
        B(0,.339,0,.249,.013,.118,0x322f28)
        for(let s of side){
          B(0,.333,.095*s,.349,.036,.017,c)
          for(let x of [-.102,.102])B(x,.221,.1*s,.02,.251,.013,strap)
          for(let i=0;i<7;i++){
            const t=i*PI/7,T=(i+1)*PI/7
            segmentBox(.1*cos(t),.333+.149*sin(t),.103*s,.1*cos(T),.333+.149*sin(T),.103*s,.009,.017,strap)
          }
        }
        const X=.243
        R(X,-.016,0,X,.201,0,.041,j%2?0x244d63:0x828982,8)
        R(X,.199,0,X,.229,0,.032,m.silver,8)
        R(X,.226,0,X,.252,0,.03,iron,8)
      })
   }
   function buoy(x,z,y){
      const p=0x9b3520
      B(x,y+.673,z,.083,1.421,.091,m.silver)
      B(x,y+1.219,z,.105,.304,.306,metal)
      for(let i=0;i<20;i++){
        const a=i*PI/10,t=(i+1)*PI/10,u=x+.336*sin(a),U=x+.336*sin(t),v=y+1.07+.336*cos(a),V=y+1.07+.336*cos(t)
        R(u,v,z-.213,U,V,z-.213,.073,i%5===1?white:p,6)
        R(x+.423*sin(a),y+1.07+.423*cos(a),z-.184,x+.423*sin(t),y+1.07+.423*cos(t),z-.184,.009,0xb8a880,4)
      }
      B(x,y+.472,z-.081,.417,.223,.034,0xce4724)
      B(x,y+.471,z-.101,.257,.023,.018,white)
   }
   function beach(){
     for(let [i,[x,z,a]] of palettes.entries())umbrella(x,z,a,i)
     if(far)return
     for(let [j,[x,z,rot,id]] of chairs.entries()){
       const y=ground(x,z),blue=id%3?0x278fbe:0x267faa
       G(x,y,z,rot,()=>{
         if(!near){
           B(0,.346,0,.642,.089,.668,blue,0,-.222)
           B(0,.684,-.329,.615,.838,.089,blue,0,-.319)
           return
         }
         for(let s of side){
           B(s*.348,.524,.001,.162,.058,.836,blue)
           B(s*.352,.231,.271,.096,.617,.097,blue)
           B(s*.283,.191,-.078,.077,.157,.892,blue,0,-.382)
           B(s*.292,.621,-.389,.054,.723,.062,blue,0,-.292)
           for(let d of [-.251,.236])R(s*.345,.552,d,s*.345,.562,d,.013,m.silver,5)
         }
         for(let n=0;n<6;n++){
           B(0,.356+.019*n,-.236+n*.094,.638,.051,.085,blue,0,-.203)
           const X=(n-2.5)*.101,h=.774-.157*(X/.304)**2
           B(X,.341+h*.46,-.289-.153*h+.071*(X/.304)**2,.091,h,.057,blue,0,-.327)
         }
         B(0,.682,-.437,.702,.083,.062,0x206589)
         if([1,4,8,15,20].includes(j))chairTowel(j)
         if([2,5,7,14,18].includes(j))canvasBag(j)
         if([0,2,5,7,10,14,18].includes(j))guest(0,.038,0,j%3===2?'photo':'view',.421,0,.081*cos(id))
       })
     }
     if(!near)return
     // Shower stand, slotted drain and sand ramp at the east end.
     buoy(-21.182,75.121,ground(-21.182,75.121))
     buoy(4.121,74.802,ground(4.121,74.802))
     const x=19.263,z=69.131,y=ground(x,z)
     R(x,y-.059,z,x,y+.026,z,1.281,0xc4b6a3,20)
     R(x,y+.018,z,x,y+.051,z,.704,0x797571,20)
     for(let i=-5;i<=5;i++)B(x+i*.116,y+.058,z,.039,.016,1.212-abs(i)*.065,0x424341)
     post(x,z,2.428,.104,m.silver)
     for(let s of side){
       R(x,y+2.209,z,x+.561*s,y+2.411,z,.041,m.silver)
       R(x+.546*s,y+2.32,z,x+.57*s,y+2.407,z,.093,m.silver)
       B(x+s*.114,y+1.137,z,.073,.102,.09,0x4bafc9)
     }
     for(let i=0;i<15;i++){
       const u=15.325+i*.354,v=62.311
       B(u,ground(u,v)+.032,v,.34,.063,2.819,0xc7aca0)
     }
     guest(-51.134,72.637,.733,'photo',0,ground(-51.134,72.637))
     guest(-36.809,74.723,0,'view',.428,ground(-36.809,74.723))
     guest(-26.287,74.812,.083,'view',.433,ground(-26.287,74.812))
     guest(-16.197,80.027,.127,'photo',0,steps(-16.197,80.027))
     guest(25.429,72.562,-.728,'view',0,ground(25.429,72.562))
   }
   function promenade(){
     guard(west+.19,-55.217,west+.19,72.878)
     guard(-42.526,north+.163,71.331,north+.163,true)
     guard(west+.178,-55.218,-42.871,-55.218)
     guard(-42.862,-55.218,-42.862,north+.124)
     for(let i=0;i<33;i++){
       const z=-54.223+3.849*i,h=ground(west,z),x=west-.228
       R(x,-1.824,z,x,h-.284,z,.249,0x51483e,7)
       if(near)B(x-.068,h-.558,z,.308,.179,.927,0x867568)
     }
     // Ramped granite seating ribbons along the approaches.
     for(let [i,[x,z,w]] of slabSeats.entries()){
       const n=ceil(w/2.46)
       for(let j=0;j<n;j++){
         const u=x+(j+.5)*w/n-w*.5,y=ground(u,z)
         B(u,y+.121,z,w/n-.012,.528,.808,0x9a9188)
         B(u,y+.411,z,w/n-.008,.073,.849,0xbdb5a5)
         if(near&&j%3===1)B(u,y+.156,z+.414,.236,.063,.024,0x77756c)
       }
       if(near&&i%2===0)guest(x+.17,z,i<3?PI:0,'view',.449,ground(x,z))
     }
     for(let [i,[x,z,a]] of benches.entries()){
       G(x,ground(x,z),z,a,()=>{
         for(let s of side)B(1.272*s,.186,-.117,.159,.644,.573,0x7b7769)
         if(near){
           for(let j=0;j<6;j++)B(0,.411,(j-2.5)*.084,3.411,.081,.079,0x837668)
           for(let j=0;j<5;j++)B(0,.587+j*.079,-.299-.028*j,3.41,.067,.063,0x8c806f,0,-.293)
           for(let s of side){
             B(s*1.277,.619,-.312,.049,.647,.049,iron,0,-.351)
             B(s*1.277,.562,.213,.033,.228,.042,iron)
             B(s*1.277,.662,-.066,.045,.052,.595,iron)
           }
           if(i%3===1)guest(.974,0,0,'view',.455)
         }else B(0,.416,0,3.396,.106,.552,wood)
       })
     }
     if(!near)return
     // Stainless litter bins and curved steel loops beside the boardwalk.
     for(let [x,z] of pipes){
       G(x,ground(x,z),z,0,()=>{
         R(0,.019,0,0,.933,0,.356,0x474d4d,14)
         for(let j=0;j<18;j++){
           const a=j*PI/9,s=sin(a),c=cos(a)
           B(.347*s,.499,.347*c,.073,.867,.034,0x979a93,a)
         }
         R(0,.918,0,0,.989,0,.384,0xb0ae9f,15)
         R(0,.976,0,0,1,0,.251,0x334044,13)
       })
     }
     for(let i=0;i<4;i++){
       const x=-57.567+i*1.038,z=48.319,y=ground(x,z)
       for(let j=0;j<10;j++){
         const t=j*PI/10,T=(j+1)*PI/10
         R(x,y+.774*sin(t),z+.409*cos(t),x,y+.774*sin(T),z+.409*cos(T),.024,m.silver,6)
       }
     }
   }
   function pavilion(){
     // nARCHITECTS three canopy lobes. Surface coordinates follow the
     // survey ring. A separate center cutout in each one admits sky
     // through the changing roof section, above the shorter louvers.
     const petals=[
       [[42.061,-39.562],[43.031,-54.947],[45.783,-56.819],[48.569,-58.025],[51.573,-58.981],
         [55.496,-59.103],[57.646,-58.605],[57.354,-45.218],[56.293,-43.769],[54.493,-42.446],[52.841,-41.463],[48.27,-39.343]],
       [[42.061,-39.551],[48.269,-39.333],[51.518,-38.567],[54.286,-37.634],[58.438,-36.061],[61.383,-34.531],
         [58.832,-6.944],[54.431,-8.391],[51.339,-8.941],[45.497,-10.56],[41.978,-12.639]],
       [[44.179,-2.51],[46.652,-6.44],[47.746,-6.902],[49.871,-7.448],[53.583,-8.208],[54.426,-8.377],[58.821,-6.929],
         [54.444,8.943],[50.772,10.095],[48.299,10.591],[46.082,10.677],[44.043,10.526],[44.361,1.257]]
     ]
     const cutouts=[[[48.38,-51.348],[53.97,-53.024],[53.36,-47.631],[48.37,-45.028]],
       [[45.874,-34.456],[55.842,-31.492],[54.654,-15.071],[45.735,-17.515]],
       [[47.721,-.165],[53.727,-3.156],[51.832,6.649],[47.071,5.762]]]
     const roofY=(x,z)=>pad+5.194+.037*min(15,abs(z+40.254),abs(z+8.093))+.027*(x-48)
     const zinc=0xb7b9b2,orange=0xd75d23
     function canopy(row,opening){
       const n=row.length,shape=row.concat(opening),points=shape.map(q=>new T.Vector2(...q)),tri=T.ShapeUtils.triangulateShape(points.slice(0,n),[points.slice(n)])
       const top=[],uv=[],ix=[],L=shape.length
       for(let q of [0,-.277])for(let [x,z] of shape){top.push(x,roofY(x,z)+q,z);uv.push(x,z)}
       for(let [a,b,c] of tri)ix.push(a,c,b,L+a,L+b,L+c)
       for(let i=0;i<L;i++){
         const j=i===n-1?0:i===L-1?n:i+1
         if(i<n)ix.push(i,j,i+L,j,j+L,i+L)
         else ix.push(i,i+L,j,j,i+L,j+L)
       }
       mesh(top,uv,ix,m.skin)
       if(!near)return
       for(let j=0;j<n;j++){
         let [x,z]=row[j],[X,Z]=row[(j+1)%n]
         segmentBox(x,roofY(x,z),z,X,roofY(X,Z),Z,.084,.087,m.silver)
       }
     }
     function door(x,w,picto=-1){
       const two=w>1.752
       B(x,pad+1.424,.048,w+.149,2.922,.084,0x6c361f)
       B(x,pad+1.45,.121,w,2.783,.063,orange)
       if(!near)return
       const n=two?2:1
       for(let j=0;j<n;j++){
         const a=x+w*((j+.5)/n-.5),t=n===1?1:j===0?1:-1,u=a+t*(w/n*.5-.113)
         B(a,pad+1.153,.168,w/n-.013,2.286,.049,0xcf5113)
         B(a,pad+2.539,.179,w/n-.076,.427,.064,0x602916)
         for(let h=0;h<8;h++)B(a,pad+2.371+h*.049,.219,w/n-.062,.021,.057,0xb54916,0,.361)
         B(u,pad+1.088,.223,.049,.301,.048,iron)
         B(u-.063*t,pad+1.069,.261,.177,.024,.037,0x151c1e)
         if(picto>=0){
           R(a,pad+1.739,.188,a,pad+1.739,.212,.267,0x642612,19)
           R(a,pad+1.739,.209,a,pad+1.739,.227,.247,m.silver,19)
           lettering(a,pad+1.741,.233,picto,.269,.276)
         }
       }
       for(let s of side)B(x+s*w*.5,pad+1.44,.163,.036,2.882,.264,0xb64818)
       if(picto>=0){
          B(x+w*.5+.207,pad+1.672,.079,.281,.287,.051,0xded9c8)
          lettering(x+w*.5+.207,pad+1.671,.112,22,.245,.241)
       }
     }
     function faucet(){
       // Orange bottle filler with high and low drinking bowls.
       const x=.917,z=.511
       R(x,pad-.027,z,x,pad+1.392,z,.172,0xe7690a,12)
       B(x,pad+1.103,z+.153,.176,.34,.077,0x613323)
       B(x,pad+1.109,z+.206,.139,.309,.049,0x969a90)
       B(x,pad+1.373,z+.144,.256,.084,.251,orange)
       B(x,pad+1.338,z+.234,.054,.039,.069,0x191f22)
       for(let s of side){
         const h=pad+.901+.103*s,a=x+.441*s
         B(x+s*.249,h-.074,z,.371,.111,.293,0xdf6110)
         R(a,h-.136,z,a,h,z,.211,0xf06a0d,14)
         R(a,h-.013,z,a,h+.008,z,.187,m.silver,14)
         R(a+s*.143,h,z,a+s*.146,h+.078,z,.027,metal,6)
         R(a+s*.146,h+.076,z,a+s*.082,h+.049,z,.014,m.silver,5)
         R(a,h+.007,z,a,h+.011,z,.048,iron,7)
       }
       const u=x+.892
       B(u,pad+.052,z,.394,.049,.388,iron,.158)
       for(let j=0;j<4;j++){
          const q=new T.CylinderGeometry(.152-.033*(j+1),.152-.033*j,.166,9)
          k.add(q,j===2?0xd0cabe:0xb94321,M.makeTranslation(u,pad+.15+j*.166,z))
          q.dispose()
       }
     }
     for(let [i,row] of petals.entries()){
       canopy(row,cutouts[i])
       const p=blocks[i]
       const floor0=pad-.351,ht=pad+3.644
       floorCap(p,ht,.169,0x616453)
       for(let j=0;j<p.length;j++){
         const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],d=hypot(X-x,Z-z),U=(x+X)/2,V=(z+Z)/2
         const a=PI-atan2(Z-z,X-x)
         G(U,0,V,a,()=>{
           B(0,(ht+floor0)*.5,-.121,d+.033,ht-floor0,.214,0x6e706b)
           if(far)return
           const kiosk=i===2&&j===4
           const utility=i===1&&(j===4||j===5||j===0)||i===0&&j===4||i===2&&(j===0||j===1)
           if(kiosk||utility){
             // Fluted concrete extends to the door reveals. The service
             // windows face the plaza, away from the covered passage.
             if(near){
               const folds=ceil(d/.048)
               for(let l=0;l<folds;l++)B((l+.5)*d/folds-d/2,pad+1.759,-.002,.016,3.627,.029,0x797a72)
             }
             if(kiosk){
               const w=3.936
               B(0,pad+1.439,.073,w+.166,2.947,.147,0x6d3620)
               for(let g=0;g<4;g++){
                 const x=(g-1.5)*w/4
                 B(x,pad+1.399,.156,w/4-.008,2.806,.104,orange)
                 B(x,pad+1.782,.206,w/4-.092,1.793,.056,0x302e2c)
                 P(x,pad+1.788,.242,w/4-.151,1.732,m.pane)
                 if(near){
                   B(x,pad+.474,.206,w/4-.092,.701,.025,0xc05622)
                   B(x,pad+.878,.237,w/4-.019,.046,.095,0x77381b)
                   B(x+.342,pad+.848,.285,.017,.084,.034,iron)
                 }
               }
               B(0,pad+2.857,.213,w+.228,.166,.194,0x773219)
               if(near)for(let s of side)B(s*(w/2+.114),pad+1.402,.163,.047,2.947,.369,0x944420)
             }else if(i===1&&j===4){
               door(2.768,.936,21)
               if(near)for(let l=0;l<4;l++){
                 const a=-2.696+1.196*l
                 B(a,pad+1.473,.081,.972,1.182,.151,0xaa531e)
                 B(a,pad+1.461,.147,.931,1.124,.073,0x392b25)
                 lettering(a,pad+1.465,.191,19-l,.896,1.073)
                 B(a,pad+2.063,.187,.994,.035,.199,0x91461f,0,.147)
                 B(a,pad+.866,.198,.971,.034,.197,0x964b25)
               }
             }else if(i===1&&j===5){
               door(-1.141,1.03,20)
               if(near)faucet()
             }else if(i===2&&j===1){
               door(-.476,2.549)
             }else if(i===0&&j===4||i===1&&j===0)door(.264,2.32)
             else door(.246,1.134)
           }else if(near){
             const cols=max(1,ceil(d/2.669))
             for(let l=0;l<8;l++){
               const h=pad+.163+l*.461
               P(0,h,.083,d,.466,m.skin,0,.127)
               B(0,h+.23,.089,d+.003,.023,.087,0x565a57)
               for(let n=1;n<cols;n++)B(n*d/cols-d*.5,h,.087,.012,.441,.016,0x777d7a,0,.127)
             }
             B(0,pad+.068,.079,d,.095,.102,0x383e40)
           }
         })
       }
     }
     for(let [x,z] of columns){
       const q=roofY(x,z)
       R(x,pad-.425,z,x,q-.184,z,.074,zinc,near?10:6)
       if(near){
         R(x,q-.318,z,x,q-.19,z,.141,0x989e99,9)
         R(x,pad-.055,z,x,pad+.056,z,.105,0x494e4b,9)
       }
     }
     if(!near)return
     for(let [x,z] of parkBenches){
       G(x,ground(x,z),z,-half,()=>{
          for(let s of side){
            B(s*1.351,.194,0,.195,.384,.535,0x5d5d58)
            B(s*1.351,.511,-.336,.063,.837,.072,0x434849,0,-.163)
          }
          for(let i=0;i<8;i++)B(0,.447,(i-3.5)*.078,3.656,.076,.069,0x816b54)
          for(let i=0;i<5;i++)B(0,.628+i*.068,-.292-i*.013,3.643,.058,.053,0x896e58,0,-.213)
          for(let s of side){
            B(.934*s,.66,-.041,.039,.043,.649,iron)
            B(.934*s,.563,.245,.039,.198,.032,iron)
          }
       })
     }
     G(58.808,pad,-6.211,1.467,()=>{
       R(0,-.021,0,0,.15,0,.312,iron,9)
       post(0,0,1.393,.025,iron,0)
       B(0,1.281,0,.511,.833,.054,orange)
       lettering(0,1.361,.034,23,.475,.516)
       B(0,1.069,.034,.337,.021,.015,0xe8ebe0)
     })
     guest(51.748,-12.583,-.329+PI,'browse',0,ground(51.748,-12.583))
     guest(48.158,9.233,PI,'order',0,ground(48.158,9.233))
   }
   function floorCap(row,y,depth,color){
      const q=row.map(p=>new T.Vector2(...p))
      const g=new T.ExtrudeGeometry(new T.Shape(q),{depth,bevelEnabled:false})
      g.rotateX(half);g.translate(0,y,0)
      k.add(g,color);g.dispose()
   }
   function marineHouse(){
     // Bloomfield Street pier, Marine Company One. Preserve the skewed
     // BIN 1086681 ring. The high crease is on the south facade.
     const pier=[[-150.468,-79.641],[-64.802,-79.641],[-64.802,-68.626],[-102.111,-68.626],
       [-109.23,-68.095],[-109.281,-73.342],[-150.468,-73.342]]
     const deck=3.912
     floorCap(pier,deck,.641,0x898684)
     const face=[[-102.65,-79.67,13.437],[-78.43,-79.67,13.812],[-77.89,-71.15,18.904],
       [-102.23,-65.68,18.571],[-103.13,-68.6,17.424]]
     const ring=face.map(([x,z])=>[x,z])
     const cap=8.142
     floorCap(ring,cap+.046,.381,0x7e807e)
     B(-90.763,6.002,-74.067,19.554,4.203,8.108,0xb5b1ab)
     for(let s of side){
       B(-79.993,6.016,-75.124+s*2.727,1.374,4.376,1.424,0xaca8a1)
       B(-101.647,5.957,-75.258+s*3.621,.832,4.207,.867,0xbcbbb7)
     }
     for(let [i,[x,z,h]] of face.entries()){
       const [X,Z,H]=face[(i+1)%face.length],d=hypot(X-x,Z-z)
       mesh([x,cap,z,X,cap,Z,X,H,Z,x,h,z],[256,cap,256+d,cap,256+d,H,256,h],[0,1,2,0,2,3],m.skin)
       if(far)continue
       segmentBox(x,h,z,X,H,Z,.096,.111,0x797e80)
       segmentBox(x,cap,z,X,cap,Z,.122,.097,0x72797d)
       G((x+X)*.5,0,(z+Z)*.5,PI-atan2(Z-z,X-x),()=>{
         function pane(u,y,w,h,n){
           B(u,y,.04,w+.117,h+.143,.086,0x686e70)
           P(u,y,.091,w,h,m.pane)
           if(!near)return
           B(u,y-h*.5-.029,.109,w+.19,.059,.187,m.silver)
           for(let j=1;j<n;j++)B(u+w*(j/n-.5),y,.117,.054,h+.042,.077,m.silver)
         }
         if(i===2){
           const t=[[-8.716,10.132,1.768],[-6.293,16.296,1.693],[-2.963,12.515,1.917],
              [-2.542,14.962,1.945],[.471,10.138,1.932],[1.616,13.737,1.762],
              [2.383,16.589,1.667],[5.114,12.137,1.941],[8.259,14.237,1.964],[11.454,15.892,1.758]]
           for(let [u,y,w] of t)pane(u,y,w,.426,2)
           pane(9.656,10.097,5.116,1.83,5)
           pane(-9.349,12.338,3.118,1.457,4)
           if(near){
              // West return. Part of the sloping shell cantilevers
              // across the outer balcony and boarding gangway.
              const a=-d/2+.036
              mesh([a,18.591,.075,a+4.097,14.208,.075,a,14.012,-2.988],[256,4,260,0,256,0],[0,1,2],m.skin)
              segmentBox(a,18.591,.082,a+4.097,14.208,.082,.146,.112,0x8b8b88)
           }
         }else if(i===1){
           pane(-1.698,10.082,4.77,1.957,4)
           pane(1.956,12.746,3.198,.559,3)
           pane(-3.449,15.913,1.529,.424,1)
         }else if(!i){
           pane(5.88,9.693,11.692,1.963,8)
           pane(-4.793,10.092,6.378,1.685,5)
           for(let j=0;j<4;j++)pane(-7.561+4.378*j,12.129,2.137,.463,2)
         }else if(i===4){
           pane(.924,10.143,6.996,1.759,6)
           pane(-4.328,10.14,.592,.511,1)
           pane(3.573,13.575,2.064,.51,2)
         }
       })
     }
     mesh(face.flatMap(([x,z,h])=>[x,h,z]),face.flatMap(([x,z])=>[380+x,z]),[0,2,1,0,3,2,0,4,3],m.skin)
     for(let [x,z,a] of [[-80.121,-75.138,half],[-100.678,-75.226,-half]]){
       G(x,deck,z,a,()=>{
         B(0,1.895,0,4.727,3.824,.173,0x363738)
         B(0,1.898,.093,4.531,3.753,.049,0xb51c1c)
         if(far)return
         for(let n=0;n<12;n++)B(0,.27+n*.285,.131,4.517,.014,.021,0x6e1815)
         for(let u of [-1.158,1.171]){
           B(u,1.681,.138,.541,.203,.044,0x461914)
           P(u,1.68,.165,.491,.167,m.pane)
         }
         B(0,3.701,.613,1.271,.142,.322,0xeee8da)
       })
     }
     if(far)return
     // Ground-level window, hydrants, exhaust grille and elevation band.
     for(let j=0;j<3;j++)P(-96.642+j*1.475,5.891,-69.99,1.358,1.873,m.pane)
     for(let j=0;j<4;j++)B(-90.537+.517*j,6.698,-69.984,.436,.463,.093,iron)
     lettering(-85.641,7.157,-69.969,13,3.884,.432)
     B(-86.014,5.748,-69.948,2.128,3.715,.211,0x762924)
     for(let j=0;j<12;j++){
       const x=-149.767+j*7.488
       for(let z of [-79.482,x< -111?-73.526:-68.758]){
         R(x,-2.413,z,x,deck-.341,z,.408,0x554b41,7)
         if(near){
            R(x,.073,z,x,.438,z,.458,0x343e3f,7)
            B(x,2.97,z,.877,.38,.863,0x68635c)
         }
       }
     }
     // The service bridge finishes at the fenced parking court.
     for(let [z,x,X] of [[-79.441,-149.944,-103.21],[-79.441,-77.878,-64.696],[-68.819,-91.132,-64.941],[-73.49,-150.117,-109.652]]){
       const n=ceil((X-x)/2.721)
       for(let j=0;j<=n;j++)post(mix(x,X,j/n),z,1.025,.036,metal,deck)
       for(let y of [4.243,4.598,4.936])B((x+X)*.5,y,z,X-x,.038,.038,m.silver)
     }
     if(!near)return
     for(let i=0;i<6;i++){
       const x=-75.317+1.817*i,z=-69.558
       R(x,deck,z,x,deck+.779,z,.114,0xaf3d25,7)
       R(x,deck+.649,z,x,deck+.743,z,.117,0xccc9c0,7)
     }
     for(let x of [-103.566,-123.021,-67.37]){
       B(x,4.338,-75.924,.519,1.046,.433,0x959791)
       B(x,4.713,-75.926,.619,.183,.514,0xd6dcda)
       B(x,4.568,-75.69,.277,.153,.051,0x386a84)
     }
     for(let i=0;i<5;i++){
       const x=-108.729-i*.458
       R(x,-1.689,-71.347,x,5.58,-71.347,.203,0x524235,8)
       for(let y of [2.851,3.192,4.148])R(x,y,-71.347,x,y+.084,-71.347,.228,0x36414a,8)
     }
     for(let [a,b,A,B] of [[-116.619,-67.611,-116.619,-48.968],[-116.619,-48.968,-93.491,-48.968]]){
       segmentBox(a,.144,b,A,.144,B,.559,.431,0x433c37)
       for(let j=0;j<7;j++)R(mix(a,A,j/7),-2.591,mix(b,B,j/7),mix(a,A,j/7),1.375,mix(b,B,j/7),.314,0x423e3c,7)
     }
     B(-86.363,.632,-66.466,18.618,.79,2.981,0x75706a)
     for(let z of [-66.768,-65.411]){
       segmentBox(-95.776,3.962,-68.504,-86.523,1.209,z,.083,.123,metal)
       segmentBox(-95.776,5.021,-68.504,-86.523,2.23,z,.047,.052,m.silver)
       for(let j=0;j<9;j++){
         const t=j/8,x=mix(-95.776,-86.523,t),v=mix(-68.504,z,t),y=mix(3.962,1.209,t)
         R(x,y,v,x,y+1.013,v,.033,m.silver,6)
       }
     }
     segmentBox(-95.776,3.95,-68.504,-86.523,1.133,-66.093,1.457,.145,metal)
   }
   function fireboats(){
     // Three Forty Three, beside the western pier. The raised foredeck,
     // black rubbing strake and two sweep changes at the bow share rings.
     const red=0x8f251e,deep=0x67201b,trim=0xb73a25,pale=0xe2e1d9,black=0x23282c
     const glass=far?0x30424d:m.pane
     function panel(a,b,c,d,color,back){
        mesh([...a,...b,...c,...d],[0,0,1,0,1,1,0,1],back?[0,2,1,0,3,2]:[0,1,2,0,2,3],color)
     }
     function hull(l,w,H,small){
       const rows=[[-.5,.012,1],[-.478,.253,.99],[-.416,.597,.963],[-.345,.841,.899],[-.194,.976,.823],[.037,1,.718],[.288,.98,.616],[.467,.867,.592],[.5,.819,.602]]
       const rings=rows.map(([x,b,y],j)=>{
         const X=x*l,h=H*y,p=w*.5*b,a=max(0,-x-.286)*l
         return [[X+.37*a,-1.13,p*.614],[X+.258*a,.188,p*.828],[X,h-.281,p],
              [X-.027,h-.254,p+.086],[X-.027,h-.051,p+.086],[X,h,p],[X,h+.064,p*.977]]
       })
       const p=(j,i,s)=>{const [x,y,z]=rings[j][i];return [x,y,s*z]}
       const n=rings.length-1
       for(let j=0;j<n;j++){
         for(let s of side)for(let k=0;k<6;k++){
           panel(p(j,k,s),p(j+1,k,s),p(j+1,k+1,s),p(j,k+1,s),[deep,red,black,black,black,pale][k],s<0)
         }
         panel(p(j,6,-1),p(j,6,1),p(j+1,6,1),p(j+1,6,-1),j<3?pale:0x706c63)
       }
       for(let j of [0,n])for(let i=0;i<6;i++)panel(p(j,i,-1),p(j,i,1),p(j,i+1,1),p(j,i+1,-1),i>=2?black:deep,j===n)
       if(!near)return
       for(let s of side)for(let j=1;j<n;j++){
         const a=p(j,6,s),b=p(j+1,6,s),d=hypot(a[0]-b[0],a[2]-b[2]),l=ceil(d/1.721)
         const raise=small?.58:.933
         for(let h of [raise*.47,raise])segmentBox(a[0],a[1]+h,a[2],b[0],b[1]+h,b[2],.029,.041,pale)
         for(let i=0;i<l;i++){
            const x=mix(a[0],b[0],i/l),y=mix(a[1],b[1],i/l),z=mix(a[2],b[2],i/l)
            R(x,y,z,x,y+raise,z,.027,pale,5)
         }
       }
     }
     function pump(x,y,z,d){
       R(x,y-.164,z,x,y+.608,z,.251,trim,7)
       R(x,y+.411,z,x+d*.276,y+.987,z,.161,trim,7)
       R(x+d*.276,y+.987,z,x+d*1.113,y+1.144,z,.138,0xa52318,7)
       R(x+d*1.039,y+1.133,z,x+d*1.274,y+1.179,z,.176,black,7)
       R(x,y+.274,z,x,y+.387,z,.332,pale,8)
     }
     G(-138.783,0,-67.491,0,()=>{
       hull(42.672,10.9728,4.832,false)
       // White deckhouses, sloping bridge and the red paired funnels.
       B(-1.834,4.658,0,25.731,2.383,7.862,pale)
       B(-2.132,6.999,0,14.221,2.171,6.541,white)
       B(-4.083,8.34,0,9.771,.698,5.113,pale)
       B(-4.59,9.646,0,8.889,2.029,5.266,0x314959)
       B(-4.739,10.652,0,10.127,.286,6.328,pale)
       B(-4.713,10.886,0,10.283,.293,6.449,0x99221c)
       B(11.977,3.664,0,9.623,1.616,7.143,white)
       for(let s of side){
         B(3.721,6.343,s*3.696,4.327,4.265,1.701,red)
         B(3.628,8.546,s*3.747,4.72,.238,1.925,black)
         for(let j=0;j<3;j++)R(2.112+1.334*j,8.44,s*3.774,2.66+1.334*j,10.617,s*3.774,.251,black,7)
         if(far)continue
         B(-6.237,4.589,s*3.969,14.948,.126,.085,trim)
         B(-6.237,4.353,s*3.969,14.94,.066,.085,0xe9ab42)
         B(8.611,4.424,s*3.96,4.683,.098,.091,trim)
         for(let i=0;i<5;i++){
           const a=-8.239+1.759*i
           P(a,9.61,s*2.819,1.651,1.674,glass,s>0?0:PI,s>0?.158:-.158)
           B(a+.823,9.639,s*2.851,.078,1.749,.11,black,0,s*.158)
         }
         for(let i=0;i<6;i++)P(-8.098+i*1.483,7.26,s*3.297,1.087,.664,glass,s>0?0:PI)
         for(let i=0;i<5;i++)P(-12.986+i*1.254,5.246,s*3.993,.788,.476,glass,s>0?0:PI)
         lettering(3.713,6.791,s*4.561,15,3.58,1.013,s>0?0:PI)
         lettering(3.692,5.988,s*4.562,13,3.19,.362,s>0?0:PI)
         lettering(-11.453,3.411,s*5.028,11,4.634,.418,s>0?0:PI)
         for(let j=0;j<=10;j++)B(-9.492+j*.984,8.522,s*3.217,.051,1.071,.061,white)
         for(let h of [8.518,9.036])B(-4.549,h,s*3.222,9.867,.039,.037,pale)
         pump(-11.919,5.833,2.412*s,-1);pump(13.812,4.49,2.961*s,1)
       }
       for(let i=0;i<5;i++){
         const z=(i-2)*1.062
         B(-9.258,9.682,z,.112,1.918,.994,glass,0,0,.254)
         B(-9.277,9.676,z+.513,.116,1.961,.077,black,0,0,.254)
       }
       B(-14.886,4.884,0,1.115,1.637,7.21,pale,0,0,.231)
       B(-14.976,5.145,0,1.186,.814,6.093,glass,0,0,.236)
       pump(-17.32,4.647,0,-1)
       const mast=-3.871
       R(mast,10.915,0,mast,16.452,0,.097,pale,6)
       if(far)return
       for(let s of side){
         R(mast,10.944,2.018*s,mast,14.529,0,.058,metal,6)
         R(mast+.873,10.968,.391*s,mast,13.384,.062*s,.071,metal,6)
         R(-1.798,10.76,2.311*s,-1.798,13.939,2.311*s,.035,white,5)
         R(-5.373,10.753,1.656*s,-5.373,12.049,1.656*s,.269,white,7)
         R(16.871,3.125,s*2.484,17.544,3.756,s*2.484,.246,0xcb4c24,7)
       }
       for(let j=0;j<3;j++)B(mast,12.846+1.394*j,0,.099,.117,4.899-j*.961,metal)
       B(-3.016,12.231,0,.54,.447,2.018,pale)
       R(-3.016,11.081,0,-3.016,12.176,0,.113,pale,7)
       R(18.798,3.015,0,19.681,7.676,0,.041,iron,5)
       for(let j=0;j<9;j++)B(20.341,7.486-.109*j,0,1.431,.111,.031,j%2?white:0xa13531)
       B(19.953,7.276,.024,.754,.523,.038,0x29394d)
     })
     G(-85.811,0,-62.979,.038,()=>{
       hull(11.614,3.714,1.904,true)
       B(-.221,2.059,0,4.886,1.506,2.493,0xdddfd6)
       B(-.563,3.272,0,3.46,.914,2.442,glass)
       B(-.498,3.783,0,3.818,.174,2.673,0xbe331c)
       for(let s of side){
         B(0,2.102,s*1.259,4.612,.141,.058,trim)
         B(-.478,3.226,s*1.238,.093,1.017,.109,pale)
         B(4.771,1.89,1.118*s,.819,.915,.602,iron,0,0,.179)
       }
       if(near){
         pump(-3.714,1.759,0,-1)
         R(-.641,3.807,0,-.641,6.032,0,.062,pale,6)
         B(-.63,5.016,0,.207,.163,1.932,iron)
       }
     })
   }
   function polesAndSigns(){
     if(far)return
     for(let [i,[x,z]] of lightRows.entries()){
       const y=ground(x,z),h=4.773+.213*cos(i)
       post(x,z,h,.061,iron)
       if(!near)continue
       R(x,y-.09,z,x,y+.741,z,.084,0x212223,7)
       for(let t of side){
         const s=h-.833-.267*t
         R(x,y+s,z,x+.211*t,y+s,z,.051,iron,6)
         R(x+.21*t,y+s+.019,z,x+.324*t,y+s-.073,z,.106,iron,7)
         R(x+.324*t,y+s-.071,z,x+.343*t,y+s-.088,z,.083,0xf2e4ce,7)
       }
     }
     for(let [i,[x,z,rot]] of deckSign.entries()){
       const y=ground(x,z)
       G(x,y,z,rot,()=>{
         B(0,1.073,0,.8,2.226,.131,0x176484)
         B(.399,1.069,0,.054,2.223,.177,0x85aa43)
         B(-.432,1.116,0,.056,2.339,.153,0x454b4c)
         lettering(0,2.071,.075,6,.772,.135)
         lettering(0,1.874,.081,[1,1,8,5,3,7,4][i],.76,.176)
         lettering(0,1.681,.094,0,.759,.122)
         if(!near)return
         for(let j=0;j<13;j++)B(-.039+.026*sin(j),1.466-j*.043,.071,.427+.153*sin(j),.009,.013,0xb8c9cb)
         B(-.031,.559,.073,.479,.362,.016,0x83a6a6)
         for(let j=0;j<3;j++)B(j*.122-.166,.57,.089,.077,.268,.014,0x356660,.08*j)
         for(let s of side)B(s*.326,.093,0,.094,.192,.286,0x414548)
       })
     }
     // Picnic shade structures near the grove. Blades point north, with
     // staggered chair rails outside the central pedestrian passage.
     for(let [j,z] of [30.915,36.211,41.034].entries())for(let x of [-51.911,-46.79]){
       const y=ground(x,z)
       G(x,y,z,0,()=>{
         B(0,.797,0,3.694,.089,.811,0x8e826f)
         for(let s of side){
           B(0,.434,.784*s,3.706,.074,.419,0x988c71)
           B(s*1.283,.263,0,.115,.845,.663,0x555b58)
           B(s*1.283,.351,0,.343,.073,1.922,0x575b53)
         }
         if(!near)return
         for(let n=0;n<7;n++)B(0,.845,(n-3)*.112,3.63,.017,.011,0x6f695d)
         if(j===1){
           guest(.614,.727,PI,'diner',.473)
           guest(-.133,-.722,0,'diner',.473)
         }
       })
     }
     for(let j=0;j<3;j++){
       const z=29.587+j*5.921
       for(let s of side)post(-48.811+4.57*s,z,3.46,.097,metal)
     }
     for(let j=0;j<31;j++)B(-48.818,6.712,28.063+j*.508,9.316,.079,.378,0xa2a19a,0,-.184)
     for(let x of [-53.391,-44.245])B(x,6.643,35.682,.164,.197,15.622,0x757570)
     // The low orange rails of the dog run and outdoor exercise area.
     for(let [i,[x,z]] of play.entries()){
       G(x,ground(x,z),z,0,()=>{
          const t=0xe58418
          for(let s of side){
            const Z=.652*s,H=i<2?1.117:2.141
            post(-1.423,Z,H,.042,t,0);post(1.423,Z,H,.042,t,0)
            B(0,H,Z,2.944,.073,.068,t)
          }
          if(i>1)for(let j=0;j<7;j++)B((j-3)*.383,2.139,0,.052,.056,1.303,t)
          else{
            B(0,.262,0,2.548,.343,1.094,0x786a57)
            B(0,.432,0,2.614,.106,1.214,0xb19c79)
          }
       })
     }
     if(!near)return
     for(let u=-37.1;u<31;u+=2.825){
       R(u,pad-.027,-65.344,u,pad+1.186,-65.344,.034,0xa95b19,6)
       B(u+1.411,pad+1.178,-65.344,2.821,.044,.041,0xd2711c)
     }
     planeSpan(-37.102,-65.354,30.754,-65.354,pad+.017,1.157,m.wire)
   }
   function shadeTrees(){
     if(far)return
     const planted=k.world?.motion?.t?.planted
     if(near&&planted){
       planted(trees.map(([x,z,h,radius,s],i)=>[x,ground(x,z)-.087,z,h,radius,.139,i%3===1?1:s,.27*i]),{name:'Gansevoort Peninsula · shade trees'})
     }else{
       for(let [x,z,h,radius,s] of trees){
         post(x,z,h*.763,.092,0x5f5541)
         const y=ground(x,z)+h*.654
         for(let j=0;j<3;j++)P(x,y,z,radius*1.95,h*.82,m.green,j*PI/3,.064)
       }
     }
     for(let [n,[x,z,H]] of pineRows.entries()){
       const y=ground(x,z)
       post(x,z,H*.96,.091,0x64523c)
       const count=near?(k.eco?24:37):11
       for(let j=0;j<count;j++){
         const h=(j+.5)/count,t=j*2.39996+1.819*n,L=(.39+.26*r())*H*(1-h*.876)
         const u=sin(t)*L,v=cos(t)*L,s=y+(.225+.683*h)*H
         if(near&&j%2===0)R(x,s,z,x+u*.68,s+.117,z+v*.68,.024,0x4c462d,4)
         P(x+u*.471,s+.181,z+v*.471,L*.752+.361,L+.699,m.green,t,.941-h*.45,.133*sin(j))
         P(x+u*.516,s+.219,z+v*.516,L*.71+.214,L+.351,m.green,t+1.09,.617-h*.27,-.671)
       }
       P(x,y+H-.294,z,.894,1.656,m.green,n*2.332,.05)
     }
   }
   function planting(){
     if(!near)return
     const garden=window.CityBotanical?.(k,{name:'Gansevoort Peninsula',seed:11987,fine:!k.eco})
     const flowers=[0xd7c675,0xb89cce,0xf2e6dd,0xd69b76]
     for(let [x,z,a] of groveSeats){
       G(x,ground(x,z),z,a,()=>{
         for(let s of side)B(s*1.134,.231,0,.144,.597,.531,0x948c79)
         for(let j=0;j<7;j++)B(0,.512,(j-3)*.082,3.218,.093,.074,[0x817563,0x9e9080,0x827766][j%3])
         for(let s of side){
           B(0,.422,s*.222,3.163,.084,.061,0x4e4d44)
           for(let t of side)B(s*1.127,.557,t*.241,.019,.012,.024,0x504332)
         }
       })
     }
     for(let [j,[x,z,w,d]] of beds.entries()){
       const close=j<9
       for(let s of side){
         segmentBox(x-w*.5,ground(x-w*.5,z+s*d*.5)+.061,z+s*d*.5,x+w*.5,ground(x+w*.5,z+s*d*.5)+.061,z+s*d*.5,.067,.152,0x706958)
         segmentBox(x+s*w*.5,ground(x+s*w*.5,z-d*.5)+.063,z-d*.5,x+s*w*.5,ground(x+s*w*.5,z+d*.5)+.063,z+d*.5,.079,.15,0x706958)
       }
       const n=ceil(w/1.13),nz=ceil(d/1.095)
       const src=[],uv=[],ix=[]
       for(let a=0;a<=n;a++)for(let b=0;b<=nz;b++){
         const u=x+w*(a/n-.5),v=z+d*(b/nz-.5)
         src.push(u,ground(u,v)+.071,v)
         uv.push(u+256,v)
         if(a&&b){const i=a*(nz+1)+b;ix.push(i-nz-2,i,i-1,i-nz-2,i-nz-1,i)}
       }
       mesh(src,uv,ix,m.surface)
       const spacing=k.eco?1.778:close?1.414:1.635,nx=ceil(w/spacing),ns=ceil(d/spacing)
       for(let i=0;i<nx*ns;i++){
         const tx=i%nx/(nx-1),tz=floor(i/nx)/(ns-1),sample=floor(r()*15)
         const u=x+(tx-.5)*(w-1.784)+.392*(r()-.5),v=z+(tz-.5)*(d-1.553)+.411*(r()-.5)
         const type=sample===0?'hydrangea':sample<5?'laurel':sample%4===2?'perennial':'grass'
         const dist=min(x+w/2-u,u-x+w/2,z+d/2-v,v-z+d/2)
         const width=min(dist*1.73,1.418+.532*r())
         const h=(.683+.419*r())*(.717+.427*clamp(dist-1))
         if(!groveSeats.some(([X,Z])=>abs(u-X)<.871&&abs(v-Z)<1.897))
           garden?.add(type,u,ground(u,v)+.063,v,width,h,flowers[(i+j)%4],{yaw:r()*PI*2})
       }
       if(close){
         const u=x-(w/2-.221),v=z-1.868,y=ground(u,v)
         B(u,y+.463,v,.172,.989,.182,0x41484b)
         B(u,y+.818,v,.177,.148,.189,0xe3e1cd)
         for(let s of side)for(let t of side)B(u+s*.078,y+.822,v+t*.087,.024,.159,.026,0x373d3d)
         B(u,y+.971,v,.191,.036,.193,0x434648)
       }
     }
     const reeds=k.eco?65:93
     for(let lane=0;lane<4;lane++)for(let i=0;i<reeds;i++){
       const x=-42.068+(i+.127+.57*r())/reeds*112.183,z=[-80.883,-82.438,-89.097,-90.955][lane]+.911*(r()-.5)
       const h=(lane<2?.73:1.011)+.12*sin(x*.373)+.47*r()
       if(lane===0&&i%7===0)garden?.add('perennial',x,saltBed(x,z)-.048,z,1.279,h*.661,0xbbb0e2)
       else garden?.add('grass',x,saltBed(x,z)-.062,z,(k.eco?1.552:1.384)+.679*r(),h,0x9eaa72,{foliage:i%8===0?'gold':undefined})
     }
     garden?.flush()
   }
   G(b.x,0,b.z,b.ry,()=>k.phases(apron,athletic,practice,daysEnd,pavilion,marineHouse,fireboats,
       ...far?[]:[shoreline,beach,promenade,polesAndSigns,shadeTrees,planting],()=>plane.dispose()))
 }
 // The fenced forecourt and pier sit higher than the surveyed roadbed.
 // Park the crew vehicles through the existing city fleet so their tires
 // sit on the authored deck, and the renderer still owns all LOD changes.
 const pierFleet=new WeakMap()
 const vehiclePlan=[
   [-62.933,-59.748,.014,0,0x182225],[-59.735,-59.614,PI-.043,1,0xc2c4c2],
   [-56.543,-59.497,-.046,0,0xdededa],[-50.255,-59.229,PI-.027,1,0x2a343f],
   [-62.423,-76.284,half+.018,5,0x992018],[-71.073,-75.881,half-.054,5,0xd7d8d4]]
 window.GansevoortDrive={
   drawTraffic(k,time,fr,make,fleet,draw){
     if(!k.eye||abs(k.eye.x-X)>304||abs(k.eye.z-Z)>264)return
     let garage=pierFleet.get(k)
     if(!garage){
       const site=k.world?.marks?.places.find(o=>o.name==='gansevoortPeninsula')
       if(!site)return
       const r=k.rng(185384),vehicles=[]
       for(let [u,v,a,id,tint] of vehiclePlan){
         let q
         for(let i=0;i<21;i++){
           q=make(r,false,true,id===5)
           if(q.model===id)break
         }
         const [x,z]=world(u,v)
         q.x=x;q.z=z;q.dx=-sin(a+angle);q.dz=-cos(a+angle)
         q.y=(u<west?3.912:ground(u,v))+.145
         q.dirty=false;q.tint.setHex(tint)
         q.matrix.makeRotationY(a+angle).setPosition(q.x,q.y,q.z)
         q.bed={matrix:q.matrix,x,z,dx:q.dx,dz:q.dz,valid:true,load:new Float32Array(4)}
         vehicles.push(q)
       }
       garage={site,vehicles}
       pierFleet.set(k,garage)
     }
     if(garage.site.group?.visible&&garage.site.current!==2)for(let q of garage.vehicles)draw(q)
   }
 }
 window.Landmarks.gansevoortPeninsula={
   label:'Gansevoort Peninsula',lon:-74.01076366375075,lat:40.73993779917301,north:3.6607451656763494,
   w:153.4,depth:183.1,h:22,bins:['1091665','1086681'],ignoreBins:['1091665','1086681'],
   phased:true,phaseMid:true,phaseFar:true,absoluteY:true,nearRange:156,midRange:521,
   paths:{
     west:[[-61.71,20.643],[-61.71,-41.134],[-61.112,-51.546],[-59.027,-52.811],[-50.877,-52.817],[-48.625,-52.923],[-46.526,-53.527],[-46.513,-54.362],[-48.527,-54.614],[-59.117,-54.301],[-62.317,-53.144],[-63.125,-47.716],[-63.127,48.671],[-62.723,65.042],[-61.993,66.446],[-61.224,64.579],[-61.574,44.315],[-61.71,20.643]],
     north:[[-37.414,-70.119],[39.714,-70.119],[44.201,-71.812],[45.081,-74.391],[42.231,-75.633],[13.115,-76.969],[-35.241,-76.861],[-38.827,-74.728],[-38.741,-71.377],[-37.414,-70.119]],
     south:[[29.415,22.801],[34.695,23.129],[39.126,23.891],[43.781,24.412],[45.359,26.461],[45.127,35.119],[44.911,47.791],[43.123,50.916],[37.231,51.826],[35.121,50.484],[32.126,50.029],[19.975,50.275],[9.419,52.221],[-39.546,52.419],[-40.616,50.12],[-40.412,47.763],[-38.821,42.897],[-39.312,36.726],[-39.871,29.918],[-40.771,26.747],[-47.453,26.615],[-48.826,24.491],[-47.867,22.183],[29.415,22.801]]
   },
   init(k){terrain=k.height||terrain;connectField(k)},walk,block,build
 }
})()
