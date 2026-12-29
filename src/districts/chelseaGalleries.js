'use strict'
// Survey outlines are centimetre offsets from (-1700,-2200) in the city
// frame. Each record is BIN, number, height, floors, year, style, public
// edge indices, address-matched retail, and the perimeter in survey order.
;(()=>{
 const {abs,max,min,round,ceil,floor,PI,atan2,hypot,sin,cos}=Math,half=PI/2,both=[-1,1]
 const sites=[[-1770,-2260,-74.00459159575284,40.748374424707286],[-1800,-2397,-74.00401729334399,40.7495593198661],[-1791,-2552,-74.00293929058542,40.75069159430018]]
 const keys=['chelseaSouth','chelseaArt','chelseaNorth']
 const lots=[
[
[1067979,0,62.79,18,1932,0,[0,1,2],[[2,"CAFE AMBROSIA",9,465,49],[2,"CHASE",43,475,10]],[4900,-9427,1109,-9185,1488,-3211,5280,-3453,4940,-8802]],
[1088202,501,13.11,4,1995,4,[1,2,4],[],[-2888,-4583,-2784,-2966,-2166,-3006,-2221,-3862,-1613,-4155,-1645,-4663]],
[1012353,505,12.81,4,1946,0,[1],[[1,"WILDFLOWER",45,505,74]],[-4064,-4083,-3988,-2888,-2784,-2966,-2861,-4161]],
[1012352,509,12.69,4,1910,0,[0,1],[],[-4707,-4042,-4630,-2847,-3988,-2888,-4064,-4083]],
[1012354,225,12.92,4,1920,0,[2],[],[-2926,-5177,-2888,-4583,-1645,-4663,-1683,-5257]],
[1012355,0,15.85,4,1920,0,[0,2],[[2,"THE MERMAID INN",17,227,78]],[-3327,-5913,-3279,-5154,-1683,-5257,-1732,-6016]],
[1012356,229,8.34,2,1938,0,[2],[],[-4820,-6582,-4772,-5819,-1732,-6016,-1781,-6778]],
[1083568,0,50.9,14,2004,4,[2],[],[-4915,-8057,-4820,-6582,-1781,-6778,-1876,-8253]],
[1012357,235,5.43,1,1953,0,[0,3],[],[-1925,-9013,-4964,-8817,-4915,-8057,-1876,-8253]],
[1090212,0,41.76,14,2020,4,[0,2,7],[],[-2044,-10844,-2200,-13240,-3211,-13173,-3174,-12529,-3982,-12461,-3964,-12193,-4296,-12168,-4201,-10703]],
[1088748,0,39.01,13,2007,4,[3,6],[],[-4524,-14290,-4465,-13363,-5202,-13316,-5033,-10660,-4200,-10703,-4356,-13105,-2198,-13240,-2271,-14431]],
[1012371,249,23.67,5,1946,0,[1,4],[],[-4674,-15496,-4748,-16688,-5469,-16642,-5320,-14240,-2272,-14431,-2348,-15642]],
[1090571,0,42.06,14,2019,4,[0,3],[[0,"CAFE AROMA",9,500,40]],[-2430,-16859,-4739,-16711,-4664,-15515,-2340,-15667]],
[1076125,242,14.94,4,1910,0,[0,1],[[0,"THE ORCHARD TOWNHOUSE",17,242,45]],[891,-11768,937,-11033,2031,-11102,1984,-11837]],
[1012781,244,18.42,5,1910,0,[0],[[0,"SPRUCE DELICATESSEN",0,244,43]],[843,-12521,891,-11768,2479,-11869,2431,-12622]],
[1012782,246,18.46,6,1910,0,[0],[],[796,-13275,843,-12521,3936,-12717,3889,-13471,3640,-13455]],
[1012783,248,18.18,6,1900,0,[0],[[0,"BOTTINO",31,248,45]],[750,-14010,796,-13275,3640,-13455,3614,-13873,2999,-13834,2979,-14151,2244,-14104]],
[1012825,250,12.13,4,1910,0,[0],[[0,"SUBWAY",17,250,41]],[711,-14626,750,-14010,2244,-14104,2205,-14721]],
[1012824,252,12.27,4,1910,0,[0],[[0,"LONDON GROCERY",2,252,45]],[672,-15237,711,-14626,2205,-14721,2167,-15332]],
[1012823,254,12.27,4,1910,0,[0],[[0,"CHOP-SHOP",10,254,48]],[635,-15826,672,-15237,2167,-15332,2130,-15921]],
[1012822,256,12.27,4,1910,0,[0],[[0,"10TH AVENUE PIZZA & CAFE",9,256,49]],[598,-16414,635,-15826,2436,-15940,2399,-16528]],
[1012821,258,12.27,3,1910,0,[0,3],[],[560,-17025,598,-16414,2399,-16528,2361,-17139]],
[1012820,462,18.82,5,1970,0,[3],[],[2361,-17139,2436,-15940,3000,-15976,2924,-17175]],
[1012819,460,13.03,4,1910,0,[3],[],[2924,-17175,3025,-15583,3604,-15619,3504,-17211]],
[1012368,513,16.27,3,1930,0,[1],[],[-12859,-12869,-12692,-10175,-8160,-10459,-8328,-13153]],
[1012367,0,9.14,2,1947,0,[1],[],[-15958,-12988,-15771,-9982,-12692,-10175,-12878,-13177,-15194,-13036]],
[1012366,533,27.08,6,1926,0,[1],[],[-17638,-12883,-17451,-9877,-15771,-9982,-15958,-12988,-16706,-12942]],
[1012365,537,9.61,3,1946,0,[1],[],[-19995,-12736,-19808,-9729,-17451,-9877,-17638,-12883,-18252,-12845]],
[1012364,202,9.35,2,1938,0,[0,1],[],[-26582,-12323,-26392,-9317,-19808,-9729,-19995,-12736,-23601,-12510]],
[1090213,0,36.58,10,0,0,[0],[],[-8799,-8570,-11084,-8422,-10891,-5424,-8607,-5571]],
[1012347,527,51.21,14,2001,4,[1,5],[[1,"CAFE BY THE GIRLS",9,537,16]],[-16429,-8077,-16046,-2110,-9928,-2505,-10119,-5474,-10891,-5424,-11084,-8422]],
[1012345,0,40.23,13,2005,4,[1,3],[],[-22493,-7686,-22110,-1719,-16046,-2110,-16429,-8077]]
],
[
[1080311,516,27.72,7,1958,0,[0],[],[-8517,-16452,-14674,-16055,-14437,-13084,-9370,-13396,-9385,-13638,-8346,-13703,-8440,-15209]],
[1012375,514,14.71,4,1900,0,[3],[],[-8517,-16452,-8346,-13703,-7716,-13743,-7887,-16491]],
[1012376,532,12.12,3,1900,0,[0],[],[-14674,-16055,-15429,-16019,-15206,-13025,-14449,-13072]],
[1090390,534,40.23,8,2018,4,[0,1,2,3],[],[-15211,-13017,-15429,-16019,-18501,-15826,-18252,-12845]],
[1012377,550,12.3,2,1910,0,[0],[],[-18501,-15826,-23787,-15495,-23601,-12510,-18252,-12845]],
[1012384,259,48.36,10,1927,2,[0,1,2,4],[],[-2945,-24690,-5939,-24497,-5555,-18523,-2562,-18716,-2562,-18728]],
[1012382,511,38.1,9,1915,3,[0,1],[],[-10350,-21495,-10140,-18227,-7141,-18420,-7310,-21052,-7311,-21675]],
[1080314,521,17.38,4,1900,3,[3],[],[-13411,-21412,-13217,-18398,-12784,-18426,-12760,-18058,-10139,-18227,-10349,-21496,-11110,-21451,-11117,-21560,-11149,-21558]],
[1080315,521,17.72,4,1900,3,[1],[],[-16399,-21219,-16228,-17834,-12760,-18058,-12784,-18426,-13217,-18398,-13411,-21412]],
[1080316,521,23.16,4,1900,3,[3],[[3,"LAVAN 541",17,541,49]],[-17355,-21157,-17322,-20636,-17935,-20597,-17751,-17736,-16228,-17834,-16399,-21219]],
[1087496,543,78.64,22,2006,4,[5,7],[],[-19901,-20597,-19867,-20054,-19734,-20063,-19723,-19893,-19899,-19882,-19753,-17606,-18320,-17699,-18362,-18355,-17794,-18392,-17944,-20723]],
[1012380,547,9.14,2,1926,0,[1],[],[-21722,-20479,-21530,-17492,-19753,-17606,-19899,-19882,-20067,-19871,-20113,-20583,-20847,-20536]],
[1012379,553,25.25,6,1891,0,[1],[],[-23999,-20055,-23825,-17344,-21530,-17492,-21705,-20203]],
[1012385,508,54.85,9,1926,3,[0,1],[],[-7470,-24378,-11318,-24150,-11150,-21557,-11118,-21559,-11111,-21450,-7311,-21675]],
[1012386,518,41.79,10,1909,0,[5],[],[-18136,-23710,-17955,-20901,-17756,-20914,-17770,-21130,-11150,-21557,-11318,-24150]],
[1089424,536,41.15,9,2018,4,[3],[],[-24205,-23319,-24016,-20375,-17947,-20767,-18136,-23710]],
[1080319,519,12.25,4,1921,3,[1,2],[],[-9202,-28954,-9014,-26200,-8249,-26253,-8436,-29006,-8462,-29004]],
[1080320,519,26.71,8,1911,1,[1],[],[-11107,-28823,-10919,-26069,-9014,-26200,-9202,-28954]],
[1080321,519,36.36,10,1913,1,[1],[],[-12394,-28734,-12206,-25981,-10919,-26069,-11107,-28823]],
[1080322,519,20.77,4,1904,3,[1],[],[-14944,-28559,-14756,-25806,-12206,-25981,-12394,-28734]],
[1012391,533,6.64,1,1946,3,[1],[],[-16538,-28676,-16334,-25680,-14755,-25789,-14960,-28784,-16365,-28688]],
[1012390,537,8.13,2,1912,3,[1],[],[-20725,-28388,-20520,-25393,-16334,-25680,-16538,-28676,-19265,-28489]],
[1080317,549,5.43,1,1900,3,[2],[],[-20725,-28388,-23779,-28178,-23574,-25183,-20520,-25393,-20558,-25952]]
],
[
[1012392,285,8.2,2,1930,0,[0,2],[],[-4923,-29418,-4853,-28169,-3168,-28264,-3238,-29513]],
[1012393,289,8.59,2,1946,0,[0,2],[[2,"MARQUEE",17,289,66]],[-6341,-30823,-6258,-29342,-3238,-29513,-3321,-30993]],
[1012394,293,5.09,1,1938,0,[0,2,3,5],[],[-3407,-32521,-5212,-32419,-5168,-31639,-6383,-31570,-6341,-30823,-3321,-30993]],
[1012402,502,8.91,3,1920,0,[0,3],[],[-5694,-32392,-5650,-31611,-5168,-31639,-5212,-32419]],
[1012412,0,21.95,6,1910,0,[0,3],[],[-3515,-34351,-3567,-35093,-6353,-34896,-6301,-34154]],
[1012413,299,17.66,5,1930,0,[2],[[2,"PORTENO",31,299,49]],[-6282,-35654,-6230,-34905,-3567,-35093,-3620,-35846,-4358,-35794,-4354,-35741,-4416,-35717,-4974,-35678,-4967,-35589,-5210,-35572,-5217,-35659,-5537,-35636,-5550,-35706]],
[1012414,301,19.62,5,1930,0,[10],[[10,"CHELSEA DELI",0,301,50]],[-3672,-36580,-4423,-36526,-4420,-36493,-6333,-36374,-6282,-35654,-5550,-35706,-5555,-35769,-5508,-35821,-4437,-35896,-4358,-35794,-3620,-35846]],
[1090448,303,46.62,13,2012,4,[0,1,2,3,4],[[2,"HUDSON MARKET",2,303,32]],[-6855,-39421,-6666,-36354,-3672,-36580,-3818,-39616,-5709,-39492]],
[1012421,313,19,5,1901,0,[0,1,2],[[1,"HIGHLINE PIZZERIA",5,503,34]],[-7005,-42723,-6961,-41975,-4077,-42145,-4121,-42893,-5691,-42800]],
[1012422,315,17.53,5,1905,0,[5],[[5,"DEATH AVENUE BAR & GRIL",42,315,58]],[-5821,-43445,-6093,-43429,-6062,-42899,-5786,-42915,-5691,-42800,-4121,-42893,-4166,-43659,-5730,-43567]],
[1012423,317,17.41,5,1905,0,[5],[],[-5860,-44184,-6149,-44167,-6119,-43653,-5830,-43670,-5730,-43567,-4166,-43659,-4209,-44400,-5754,-44309]],
[1090201,509,44.81,15,2017,4,[1,2,3],[],[-8851,-44898,-11075,-44723,-10839,-41715,-8615,-41890]],
[1089968,0,41.15,13,2017,4,[0,1,2,3,4,5],[],[-11942,-33825,-12085,-36820,-8258,-37003,-8408,-40158,-13789,-39900,-13394,-33755]],
[1090205,0,41.15,13,2017,4,[0,2],[],[-16304,-33553,-13392,-33756,-13783,-39825,-16861,-39554]],
[1088900,508,4.27,1,2018,4,[1,3],[[3,"SOGNO TOSCANO",31,508,56]],[-8338,-39998,-7975,-34104,-6609,-34189,-6972,-40082]],
[1012395,510,22.35,6,1909,3,[5,6,8],[],[-10066,-29370,-8377,-29486,-8358,-29205,-8065,-29225,-8082,-29480,-7810,-29498,-7996,-32223,-10251,-32069,-10237,-31868]],
[1090271,509,8.23,2,2019,4,[1],[],[-9787,-36930,-9571,-33987,-8045,-34099,-8258,-37003]],
[1012408,513,8.15,2,1940,0,[2],[[2,"OVEST PIZZOTECA",5,513,38]],[-9790,-36965,-10511,-36909,-10282,-33935,-9571,-33986,-9722,-36043]],
[1012407,515,5.23,1,1935,0,[1],[],[-11341,-36847,-11112,-33871,-10282,-33935,-10511,-36912,-11157,-36862]],
[1012406,517,10.09,3,1940,0,[1],[],[-12089,-36434,-11887,-33811,-11112,-33871,-11314,-36494]],
[1088519,518,34.01,9,2011,4,[3],[],[-11778,-31776,-11632,-29885,-10124,-29976,-10237,-31868]],
[1012397,0,46.02,15,2006,4,[0],[],[-11794,-32007,-14749,-31788,-14519,-28818,-11580,-29036,-11778,-31776]],
[1012398,530,26.03,6,1920,0,[0],[],[-14750,-31801,-15973,-31718,-15768,-28729,-14546,-28813,-14749,-31788]],
[1012399,534,26.32,6,1920,0,[3],[],[-16570,-31684,-16365,-28688,-15768,-28729,-15973,-31718]],
[1012400,542,26.41,6,1906,3,[0],[],[-16571,-31696,-19471,-31497,-19265,-28489,-16365,-28688,-16570,-31684]],
[1012401,544,27.44,6,1901,3,[0,2],[],[-19480,-31625,-21084,-31515,-21081,-31461,-21455,-31435,-21418,-30891,-20898,-30927,-20725,-28388,-19265,-28489,-19471,-31497]],
[1012405,533,17.74,3,1917,0,[1,5],[],[-18348,-39460,-17975,-33432,-16357,-33540,-16541,-36516,-16661,-36509,-16850,-39554]],
[1088520,537,18.35,5,2011,4,[2],[],[-18115,-35695,-21951,-35372,-21816,-33193,-17975,-33432,-18084,-35194]]
]
 ]
 // Retained openings from the address-eligible retail index. Also open the
 // modest restaurant at 227 and a takeaway immediately off West 25th.
 const food={
   1012421:[1,-.735,8.78002,6.8,3.94,3.16768,.75,5646,'pizza'],
   1012422:[5,.735,5.8432,9.8,3.637,2.90784,.63,5647,'bar'],
   1012353:[1,-.735,10.2352,9.8,3.727,2.98092,.75,6652,'shop'],
   1012355:[2,0,6.57,9.45,3.719,2.97,.84,0,'dining'],
   1012822:[0,.042,5.26,9.36,3.157,2.55,.43,0,'coffee'],
   1012414:[10,0,6.255,8.94,3.293,2.661,.42,0,'deli']
 }
 // Door inset, room midpoint and width refer to the same surveyed face.
 // The 27th–28th Street arcade is passable end to end under the viaduct.
 const spaces={
   1012368:[1,10.075,8.375,15.414,20.6,5.16,515,24,'Gladstone Gallery'],
   1012364:[1,0,0,25.29,23.58,6.81,555,24,'Gagosian'],
   1090390:[1,7.4,.19,18.78,17.78,5.4864,540,25,'Pace Gallery'],
   1088900:[1,.08,0,13.224,59.046,3.96,507,27,'High Line Nine']
 }
 const iron=0x292c2c,dark=0x171a1c,bronze=0xa78658,silver=0xa6a8a6,brick=0x9b4a36,cream=0xd3c4aa,chalk=0xe2ded5
 const warm=[0xbe7153,0xb55a39,0x904331,0xb46d52,0x9d6447,0xad593d]
 const paint=[0x2c3938,0x332c27,0x322322,0x373838,0x20383c,0x624531,0x403938,0x47483b]
 const ink={'THE MERMAID INN':0x193241,'CHELSEA DELI':0x295544,'BOTTINO':0x3e3829,'CHOP-SHOP':0x9e4028,
    'SUBWAY':0x18643b,'THE ORCHARD TOWNHOUSE':0x24352c,'LONDON GROCERY':0x972f27,'SPRUCE DELICATESSEN':0x9d391d,
    'CAFE AMBROSIA':0x445243,'MARQUEE':0x171418,'10TH AVENUE PIZZA & CAFE':0x913025,'CAFE AROMA':0x603a2d,
    'HIGHLINE PIZZERIA':0xbd3024,'HUDSON MARKET':0x243028,'PIZZERIA':0xb43228,'HIGHLINE':0xb43228,
    'DEATH AVENUE BAR & GRIL':0x242527,'CHASE':0x245588}
 const words=['PACE','540','G A G O S I A N','555','GLADSTONE GALLERY','515','HIGH LINE NINE','GALLERIES','OPEN','EXIT','W 27 ST','W 28 ST',
    'W 26 ST','W 25 ST','W 24 ST','W 23 ST','10 AV','HIGHLINE','PIZZERIA','503 W','PIZZA  •  HEROES  •  SALADS  •  ROLLS',
    'DEATH AVENUE','W 28','520','R. C. WILLIAMS','259','HOLLIS TAGGART','521','SKARSTEDT','547','WEST 26TH STREET',
    'LOADING','RECEIVING','F.D.N.Y.','PLEASE USE OTHER DOOR','WEST CHELSEA','W 24','THE LIBRARY','STUDIO','CAFÉ','EXHIBITION','W 25','SOGNO TOSCANO']
 for(const [,n,,,,,,labels] of lots.flat()){
   if(n)words.push(String(n))
   for(let [,label,,num] of labels)words.push(label,String(num))
 }
 const text=[...new Set([...words,'OLNEY GLEASON'])],cache=new WeakMap()
 function edge(p,i){
   const [a,b]=p[i],[A,B]=p[(i+1)%p.length],w=hypot(A-a,b-B),ry=atan2(b-B,A-a)
   const c=cos(ry),s=sin(ry),x=(a+A)*.5,z=(b+B)*.5
   return {x,z,ry,w,i,c,s,at:(u,v)=>[x+u*c+v*s,z-u*s+v*c],uv:(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]}
 }
 // Cover the narrow survey gaps between the tax lot and the curb slabs.
 const paving={
  1088202:{1:83,4:82},1012353:{1:85},1012352:{1:83},1012354:{2:83},1012355:{2:84},1012356:{2:84},
  1083568:{2:89},1012357:{3:89},1090212:{0:123,7:90},1088748:{3:96,6:112},1012371:{4:112},1090571:{3:108},
  1076125:{0:30,1:243},1012781:{0:29},1012782:{0:33},1012783:{0:41},1012825:{0:41},1012824:{0:36},1012823:{0:27},
  1012822:{0:22},1012821:{0:22},1012368:{1:128},1012367:{1:155},1012366:{1:148},1012365:{1:144},1012364:{1:153},
  1012347:{1:91},1012345:{1:92},1012384:{2:169,4:145},1012382:{1:162},1080314:{3:149},1080315:{1:139},
  1080316:{3:119},1087496:{5:113},1012380:{1:119},1012379:{1:89},1080319:{1:89},1080320:{1:89},1080321:{1:89},
  1080322:{1:89},1012391:{1:89},1012390:{1:89},1080317:{2:89},1012392:{2:111},1012393:{2:73},1012394:{5:73},
  1012412:{0:73,3:90},1012413:{2:73},1012414:{10:73},1090448:{2:73},1012421:{1:88,2:73},1012422:{5:73},
  1012423:{5:73},1090201:{2:92},1089968:{5:124},1090205:{0:128},1088900:{1:157,3:58},1090271:{1:92},
  1012408:{2:92},1012407:{1:92},1012406:{1:92},1088519:{3:151},1012397:{0:124},1012405:{1:92},1088520:{2:91}
 }
 function register(index){
   const [X,Z,lon,lat]=sites[index],rooms=[],walls=[],ignored=[]
   const list=lots[index].map(([id,num,h,n,year,style,sides,names,outline])=>{
     const p=[]
     for(let i=0;i<outline.length;i+=2)p.push([-1700+outline[i]*.01,-2200+outline[i+1]*.01])
     let faces=sides.map(i=>({...edge(p,i),names:names.filter(s=>s[0]===i)}))
     for(let f of faces)f.apron=(paving[id]?.[f.i]||0)/100
     const b={id,num,h,n,year,style,p,faces}
     const def=spaces[id]||food[id]
     if(!def)return b
     const f=faces.find(q=>q.i===def[0]),[x,z]=f.at(def[1],0)
     const room=b.room=f.room={x,z,ry:f.ry,s:f.s,c:f.c,id:String(id),seed:id%65536,u:def[1],landmark:true}
     if(food[id]){
       const [,u,w,depth,h,head,gap,sign,kind]=def,[,label,j,num]=f.names[0]
       const street=id===1012421?'West 28th Street':id===1012353?'West 23rd Street':'10th Avenue'
       Object.assign(room,{w,depth,h,head,gap,sign,kind,label,name:label,j,num,street,left:u-w/2,right:u+w/2})
     }else{
       const [,u,center,w,depth,h,num,st,title]=def,arcade=id===1088900
       const left=center-w/2,right=center+w/2
       const blocks=arcade?[]:[[left+1,-4.508,left+3.816,-3.401],[center-1.204,-depth*.46-1.013,center+1.204,-depth*.46+1.013],
        [right-4.517,-depth*.75-.511,right-2.13,-depth*.75+.491]].map(([x,z,X,Z])=>[x-u,z,X-u,Z])
       if(arcade)for(let i=1;i<5;i++)for(let s of both)blocks.push([s*4.085-2.504-u,-depth*i/5-.093,s*4.085+2.504-u,-depth*i/5+.093])
       const staff=arcade?[-5,-15,-25,-39,-45,-56].map((z,i)=>({x:i%2?-3.11:3.44,z,ry:i%2?-half:half,role:'browse'})):
        [{x:left+2.454-u,z:-5.196,ry:0},{x:right-1.636-u,z:-depth*.321,ry:half,role:'browse'},{x:center-1.784-u,z:-depth+2.472,ry:PI,role:'browse'}]
       Object.assign(room,{title,name:title,label:title,kind:'gallery',manual:true,street:'West '+st+'th Street',num,
        sign:0,j:45,depth,w,h,head:h-.28,gap:.44,center,left,right,arcade,walls:blocks,staff})
     }
     if(!room.arcade){
       const cut=[...p],{left,right,depth}=room
       cut.splice(f.i+1,0,f.at(left,0),f.at(left,-depth),f.at(right,-depth),f.at(right,0))
       walls.push(cut.map(([x,z])=>[x-X,z-Z]))
     }
     ignored.push(room.id)
     rooms.push(room)
     return b
   })
   const patches=list.flatMap(q=>q.faces.filter(f=>f.apron))
   let grade=()=>0
   const L=window.Landmarks||={}
   L[keys[index]]={lon,lat,label:['West 24th Street','Chelsea galleries','West 28th Street'][index],
    w:[405,302,258][index],depth:[237,206,253][index],north:32.595113819782924,h:81,absoluteY:true,
    bins:list.map(o=>String(o.id)),walls,ignoreBins:ignored,
    init(k){
      grade=k.height||(()=>0)
      for(const p of rooms){
       p.base=grade(p.x,p.z);p.y=p.base+.04
       if(!k.height||!window.CityShopRooms)continue
       if(!p.manual)p.walls=CityShopRooms.walls(p)
       ;(k.landmarkRetail??=[]).push(p)
      }
    },
    walk(x,z,y){
      x+=X;z+=Z
      for(const p of rooms)if(p.active&&y<p.y+5&&abs(x-p.x)<65&&abs(z-p.z)<65){
        let a=x-p.x,b=z-p.z,u=a*p.c-b*p.s,v=a*p.s+b*p.c
        if(u+p.u<p.left||u+p.u>p.right||v< -p.depth)continue
        if(v<.056)return p.y
        if(v<p.gap+.183&&abs(u)<.85)return p.y-.008
      }
      if(abs(x-X)<223&&abs(z-Z)<159&&y<8.66)for(const f of patches){
        if(abs(x-f.x)>f.w*.5+3||abs(z-f.z)>f.w*.5+3)continue
        const [u,v]=f.uv(x,z)
        if(v>=0&&v<=f.apron&&abs(u)<f.w/2)return grade(x,z)-.012
      }
      return null
    },
    block(x,z,y){
      x+=X;z+=Z
      for(const p of rooms)if(y<p.y+5&&abs(x-p.x)<65&&abs(z-p.z)<65){
        let a=x-p.x,b=z-p.z,u=a*p.c-b*p.s,v=a*p.s+b*p.c
        if(v>.169||v< -p.depth-(p.arcade?.17:0)||u+p.u<p.left-.327||u+p.u>p.right+.327)continue
        if(!p.active||u+p.u<p.left+.205||u+p.u>p.right-.205)return true
        if(v>-.214||p.arcade&&v<.214-p.depth){if(abs(u)>(p.manual?.873:.535))return true;continue}
        if(v<.213-p.depth)return true
        for(const [lo,z,hi,Z] of p.walls)if(u>lo-.185&&u<hi+.185&&v>z-.185&&v<Z+.185)return true
      }
      return false
    },
    build(k,b,lod){build(k,list,grade,lod||0)}
   }
 }
 function palette(k){
  if(cache.has(k.shared))return cache.get(k.shared)
  if(typeof document==='undefined')return {}
  const {T}=k,r=k.rng(391848)
  const map=k.tex(2048,2048,c=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const stroke=(x,y,X,Y,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
   const type=(s,x,y,font,col,w)=>{c.fillStyle=col;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
   function grad(x,y,w,h,a,b,hor=false){
    let g=c.createLinearGradient(x,y,x+(hor?w:0),y+(hor?0:h));g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
   }
   for(let i=0;i<text.length;i++){
    const s=text[i],x=i%8*256,y=floor(i/8)*48
    const white=['G A G O S I A N','GLADSTONE GALLERY','555','515','HOLLIS TAGGART','SKARSTEDT','THE LIBRARY','EXHIBITION'].includes(s)
    rect(x,y,256,48,white?'#eae7db':ink[s]?'#'+ink[s].toString(16).padStart(6,'0'):'#212423')
    const size=s.length>21?25:s.length>14?30:38
    const style=s==='PIZZERIA'||s==='HIGHLINE'?'bold 41px Georgia':i<14?'bold '+size+'px Arial':i%4===2?'bold '+size+'px Georgia':size+'px Arial'
    type(s,x+128,y+26,style,white?'#1f2225':'#fff4db',237)
   }
   for(let i=0;i<32;i++){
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
     for(let a=0;a<19000;a++)rect(r()*256,r()*256,.5+r()*1.8,1.14,r()>.45?'#100e082c':'#fff4db37')
    }else if(i<16){
     rect(0,0,256,256,i===12?'#d9d5c8':i===13?'#a69a89':i===14?'#353336':'#eee9df')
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
      type('WEST CHELSEA',120,34,'bold 24px Arial','#171b20',197)
      for(let j=0;j<13;j++)rect(19,61+j*13,101+r()*115,4,'#544b41')
    }else{
      grad(0,0,256,256,'#e5ddc7','#aea998')
      for(let j=0;j<3600;j++)rect(r()*256,r()*256,2,1,r()>.5?'#fff4':'#1b222516')
      rect(0,0,256,2,'#38383261');rect(0,0,2,256,'#38383261')
    }
    c.restore()
   }
  })
  map.anisotropy=4
  const canvas=k.tex(512,512,c=>{
    c.fillStyle='#efd9b9';c.fillRect(0,0,512,512)
    for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
     const x=i*32+j%2*16,y=j*512/48,v=floor(147+r()*93)
     c.fillStyle='rgb('+v+','+(v-9)+','+(v-12)+')';c.fillRect(x,y,30.69,9.53)
     c.fillStyle='#271f1b40';c.fillRect(x,y+8.42,30.4,1.075)
     for(let a=0;a<9;a++){c.fillStyle=r()>.5?'#fff4':'#291e203d';c.fillRect(x+r()*30,y+r()*9,1.21,1)}
    }
  })
  canvas.wrapS=canvas.wrapT=T.RepeatWrapping;canvas.anisotropy=4
  const art=new T.MeshBasicMaterial({vertexColors:true,map}),wall=new T.MeshStandardMaterial({vertexColors:true,map:canvas,roughness:.84})
  art.userData.noShadow=true
  const result={art,wall,glazing:window.CityShopDepth?.(k)}
  cache.set(k.shared,result);return result
 }
 function build(k,list,grade,lod){
  const {T,box:B,plane:P,group:G,rod:R}=k,m=lod?{}:palette(k)
  const deck=window.CityLandmarkRoofs?.(k,lod,true)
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
  function residence(x,y,w,h,seed,z=.071){
    if(!m.glazing)return panel(x,y,z,w,h,20,0,0xb5c4ca)
    m.glazing.userData.encode(p,x,y-h/2,y+h/2,w,0,null,seed)
    k.add(p,m.glazing,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  // The studio glazing shares CityShopDepth's lit interiors. Choose
  // open rooms, roller shades and venetians rather than tied drapes.
  const studioSeeds=[4,18,34,50,64,94,110,116,140,154,14,20,30,36,74,8,24,68]
  const studio=(x,y,w,h,seed,z)=>residence(x,y,w,h,studioSeeds[seed%studioSeeds.length],z)
  function shell(q,color,height){
    const id=q.id,bespoke=id===1090390||id===1090271||id===1088900
    // Project an actual membrane over each survey polygon. Reserve the
    // High Line Nine arcade, Pace terrace and Olney skylight garden.
    const measured=deck?.plate(q.p,height,id,{type:q.style===4?7:3,year:q.year,plant:!bespoke})
    const g=new T.ExtrudeGeometry(new T.Shape(q.p.map(([x,z])=>new T.Vector2(x,-z))),{depth:height+.891,bevelEnabled:false})
    g.rotateX(-half);g.translate(0,-.891,0)
    const {position:a,normal:n,uv}=g.attributes,ix=[],vc=[]
    const live=!lod&&q.room?.active?q.faces.find(o=>o.room):null
    const roof=new T.Color(0x776f66),body=new T.Color(color)
    for(let i=0;i<a.count;i++){
      let x=a.getX(i),z=a.getZ(i),y=a.getY(i),flat=abs(n.getY(i))>.8
      let c=flat?roof:body
      uv.setXY(i,(flat?x:x*n.getZ(i)-z*n.getX(i))/3.52,(flat?z:y)/3.52)
      vc.push(c.r*1.45,c.g*1.45,c.b*1.45)
      if(!(i%3)&&!(measured&&n.getY(i)>.9)&&(!live||n.getX(i)*live.s+n.getZ(i)*live.c<.997||abs(live.uv(x,z)[1])>.005))ix.push(i,i+1,i+2)
    }
    if(live||measured)g.setIndex(ix)
    if(m.wall)g.setAttribute('color',new T.Float32BufferAttribute(vc,3))
    k.add(g,m.wall||color);g.dispose()
    if(!measured||bespoke||height<10||q.n<3)return
    if(id===1012382){
      const f=edge(q.p,2)
      G(f.x,0,f.z,f.ry,()=>factory(f,q))
      return
    }
    // Keep the backs of warehouses blind where they abut a neighbour.
    // At the High Line many otherwise unlisted returns are in full view.
    if(!q.backs){
      q.backs=[]
      for(let i=0;i<q.p.length;i++){
        if(q.faces.some(f=>f.i===i))continue
        const f=edge(q.p,i)
        if(f.w<5.2)continue
        let sill=0
        for(let t of [-.34,0,.34]){
          const [x,z]=f.at(t*f.w,.39)
          for(let b of list)if(b!==q&&b.h>sill&&window.CityGeo?.contains(b.p,x,z))sill=b.h
        }
        const step=(height-4.6)/(q.n-1)
        const start=4.6+max(0,ceil((sill+.35-4.6)/step))*step
        if(height-start<2.17)continue
        q.backs.push({f,start,stories:round((height-start)/step)})
      }
    }
    for(let {f,start,stories} of q.backs)G(f.x,0,f.z,f.ry,()=>{
      const historic=q.year&&q.year<1980
      const type=q.style===4?7:f.w>19?3:2
      const tint=q.style===4?20:q.style===2?19:historic?[0,3,5,15,24,4][id%6]:21
      deck.panel(0,(start+height)*.5,.089,f.w-.364,height-start-.142,stories,id,type,tint)
      if(!lod&&height>21&&f.w>10){
        B(0,start+.064,.101,f.w-.083,.159,.253,iron)
        B(0,height-.109,.125,f.w-.039,.236,.337,q.style===4?silver:iron)
      }
    })
  }
  function painting(id,x,y,z,w,h,angle){
   G(x,y,z,angle,()=>{
    B(.024,-.038,.012,w+.11,h+.1,.029,0x857f70)
    B(0,0,.046,w+.069,h+.062,.098,id%2?0x544630:0x2c2a27)
    panel(0,0,.104,w,h,id%12)
    panel(w*.5+.236,-h*.388,.024,.167,.133,30)
   })
  }
  function sculpture(x,y,z,h,idx){
   // Folded powder-coated blades lean around an open core. Each blade
   // has its own back, returns and a narrow contrasting edge.
   const pal=[[0xb03924,0xe29545,0x682b1b],[0x7a4635,0xa67948,0x904c2e],[0x2b4141,0x547877,0x937d4a]][idx%3]
   G(x,y,z,idx*.741,()=>{
     B(0,.054,0,1.835,.109,1.744,0xbfb9ac)
     for(let i=0;i<6;i++){
      const a=i*PI/3,H=h*(.7+.258*cos(i+idx*.29)),pitch=-.111*cos(i+.55),tilt=.19*sin(i+.61)
      G(sin(a)*.584,.104,cos(a)*.584,a,()=>{
       B(-H*.5*sin(tilt),H*.5*cos(tilt)-.046,H*.5*sin(pitch),.555,H,.137,pal[i%3],0,pitch,tilt)
      })
     }
   })
  }
  function gallery(t){
   const {depth:D,center:C,w:W,h:H,u}=t,A=W/2,L=C-A,U=C+A,r=t.num%12
   B(C,-.068,-D*.5,W,.116,D+.07,0x989282)
   const nx=ceil(W/3.8),nz=ceil(D/3.82)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    let x=C+W*((i+.5)/nx-.5),z=-D*(j+.5)/nz
    panel(x,.001,z,W/nx,D/nz,31,0,(i+2*j)%7?0xd3cec7:0xc6c2bf,-half)
   }
   B(C,H+.081,-D*.5,W,.142,D,0xe1dbd2)
   for(let j=0;j<5;j++){
     const z=-D*(j+.5)/5
     B(C,H-.14,z,W,.212,.123,0xe4ddd3)
     for(let s of both){
       B(C+s*(A-2.68),H-.254,z,.141,.068,.479,0xf8efcf)
       R(C+s*(A-2.68),H-.228,z,C+s*(A-2.498),H-.437,z,.081,0x454746,6)
     }
   }
   for(let j=0;j<4;j++){
     const x=C+(j-1.5)*A*.497
     B(x,H-.32,-D/2,.076,.074,D-.611,0x595952)
     for(let i=0;i<5;i++){
       let z=-D*(i+.5)/5
       R(x,H-.313,z,x,H-.513,z,.059,iron,5)
       panel(x,H-.528,z,.128,.139,15,0,0xffffff,half)
     }
   }
   if(t.num===555){
    for(let i=0;i<6;i++)panel(C-7.83+i*3.13,H-.042,-D*.536,2.331,12.48,15,0,0xffffff,half)
   }else for(let s of both)panel(C+s*A*.49,H-.057,-D*.51,2.13,D-2.2,15,0,0xfff7e7,half)
   for(let s of both){
    const x=C+s*A
    B(x+s*.056,H*.5,-D*.5,.105,H,D,0xddd6c7)
    B(x,H-.353,-D*.5,.139,.101,D,0xe6e0d7)
    B(x,.073,-D*.5,.079,.14,D,0xb7b2a6)
    for(let i=0;i<5;i++){
      let z=-D*(i+.5)/5
      panel(x-s*.008,H*.5,z,D/5,H,15,-s*half)
      if(i===0&&s<0)continue
      let w=min(2.942,D/5-.786)*(i%3===2?.683:1)
      painting(i+r+(s<0?5:0),x-s*.024,1.818,z,w,i%2?2.611:1.84,-s*half)
    }
   }
   B(C,H*.5,-D-.078,W,H,.145,cream)
   for(let a=-1;a<=1;a++){
    const x=C+a*W/3
    panel(x,H*.5,-D+.007,W/3,H,15)
    if(t.num===515&&a===0)sign('GLADSTONE GALLERY',x,2.01,-D+.021,3.093,.225)
    else painting(r+8+a,x,H*.407,-D+.024,W/3-1.265,H*.546,0)
   }
   for(let [a,b] of [[L,u-1.113],[u+1.113,U]])if(a<b)panel((a+b)/2,H*.5,-.106,b-a,H,15,PI)
   panel(u,(H+2.751)*.5,-.099,2.342,H-2.751,15,PI)
   sign('EXIT',u,2.965,-.138,.45,.168,PI)
    if(t.num===540){
    // A suspended cobalt mobile hangs just clear of its floor plinth.
    G(C,0,-D*.46,0,()=>{
     B(0,.062,0,2.182,.123,1.904,0xa79d8a)
     for(let i=0;i<13;i++){
       const a=i*2.399,x=.688*sin(a),z=.619*cos(a),y=.731+i*.284
       B(x,y,z,.93,.126,.277,[0x163950,0x3f7e91,0x2f4263,0x914928][i%4],a,.344*cos(a),.393*sin(a))
       R(x,y,z,x,H,z,.008,0x544743,4)
     }
    })
   }else if(t.num===555){
     G(C,0,-D*.46,.197,()=>{
      B(0,.055,0,2.334,.109,1.753,iron)
      for(let i=-3;i<=3;i++){
       const ring=new T.TorusGeometry(1.473,.094,6,40)
       k.add(ring,i%2?0x86472e:0xbd7938,M.makeRotationY(i*.138).setPosition(0,1.627,-i*.16))
       ring.dispose()
      }
     })
   }else sculpture(C,0,-D*.46,H*.61,r)
   B(U-3.324,.406,-D*.75,2.391,.805,.997,0xd8d6cc)
   if(t.num===555){
     for(let i=0;i<4;i++)R(U-4.169+i*.55,.817,-D*.75,U-4.291+i*.55,.958+i*.317,-D*.75,.143,0x8f5232,12)
   }else for(let j=0;j<11;j++)B(U-3.325,.889+j*.113,-D*.75,.844,.097,.604,j%2?bronze:0x775132,j*.418)
   const x=L+2.418
   B(x,.51,-3.936,2.82,1.022,1.034,0xaca498)
   B(x,1.052,-3.936,2.877,.076,1.069,0xd1b791)
   panel(x,.548,-3.413,2.804,.996,13)
   B(x,1.281,-3.955,.641,.384,.065,iron)
   R(x,1.071,-3.945,x,1.216,-3.945,.028,iron)
   for(let a=0;a<8;a++)B(x+.845,1.109+a*.035,-3.824,.275,.032,.394,a%2?cream:0x874428,.023*a)
   if(t.num===540){
    for(let i=0;i<3;i++)G(L+1.042+1.31*i,0,-.222,PI,()=>{
      B(0,1.603,0,1.303,3.21,.397,0x803e25)
      for(let j=0;j<8;j++){
        B(0,j*.38+.094,.267,1.31,.038,.28,0xb48861)
        for(let a=0;a<13;a++)B((a-6)*.092,j*.38+.219,.243,.081,.246+.043*cos(a+j),.226,[brick,cream,0xab7341,0x454651][(a+j)%4])
      }
    })
   }
  }
  function door(x,H){
   for(let s of both){
     B(x+s*1.115,1.414,.113,.116,2.841,.241,iron)
     B(x+s*1.074,1.359,-.501,.061,2.712,1.103,silver)
     B(x+s*1.025,1.105,-.803,.043,.498,.052,bronze)
   }
   B(x,2.764,.121,2.335,.079,.221,iron)
   if(H>2.831)panel(x,(H+2.798)*.5,.096,2.164,H-2.808,22)
   B(x,-.073,.399,2.411,.132,.858,0xafa99e)
  }
  function arcade(t){
    const D=t.depth,A=t.w*.5,H=t.h,z=-D/2
    B(0,-.061,z,2*A,.118,D,0x9c978f)
    B(0,H+.16,z,2*A+.339,.295,D+.027,0x635f56)
    for(let s of both){
      B(s*(A+.094),H*.5,z,.174,H,D,0xb8b2a8)
      B(s*1.636,H-.239,z,.154,.261,D,0x383936)
      panel(s*1.312,H-.247,z,.123,D-.385,15,0,0xfff3cb,half)
    }
    for(let n=0;n<5;n++){
     const z=-(n+.5)*D/5
     for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)panel(i*A*2/3,0,z+(j-1)*D/15,A*2/3,D/15,31,0,0xd2cfc3,-half)
     B(0,H-.188,z,2*A,.214,.143,iron)
     for(let s of both){
      const x=s*A
      panel(x,H/2,z,D/5,H,15,-s*half)
      for(let j=-1;j<=1;j++){
       painting(n*2+j+(s<0?1:3),x-s*.047,1.681,z+j*3.696,2.287,1.972,-s*half)
       panel(s*4.312,H-.351,z+j*3.697,2.44,.119,15,0,0xffedcd,half)
      }
      if(n>0){
       B(s*4.085,H/2,z+D/10,5.008,H,.183,0xd8d1c6)
       for(let b of both)painting(n*2+(s<0?5:2),s*4.083,1.729,z+D/10+.113*b,2.115,1.831,b<0?PI:0)
      }
      B(s*1.779,H/2,z+D/10,.096,H,.21,iron)
     }
    }
    for(let s of both)G(0,0,s<0?-D:0,s<0?PI:0,()=>{
     door(s*t.u,3.33)
     B(0,3.728,.083,A*2,.797,.217,iron)
     sign('HIGH LINE NINE',0,3.717,.202,4.118,.401)
     for(let a of both){
      panel(a*3.905,1.681,.097,5.454,3.34,23)
      if(s<0&&a<0)sign('SOGNO TOSCANO',a*3.905,2.548,.154,3.263,.304)
      B(a*6.609,1.72,.083,.231,3.468,.228,iron)
     }
    })
  }
  function special(f,q){
   const {id,h}=q,{room:t,w}=f
   const A=w/2,X=t.u,H=t.h
   if(t.arcade)return arcade(t)
   door(X,H-.368)
   gallery(t)
   if(id===1012364){
     // West 24th, red brick, four lights between capped pilasters.
     const pitch=w/9
     wall(0,H+(h-H)*.5,.008,w,h-H,0x994531)
     for(let i=-4;i<=4;i++){
       let x=i*pitch
       if(i)wall(x,H/2,.013,pitch,H,0x964531)
       else for(let s of both)wall(x+s*(pitch/2+1.12)/2,H/2,.013,pitch/2-1.12,H,0x964531)
       if(!i){
        for(let s of both){
         panel(s*2.019,3.118,.091,1.677,6.215,22)
         sign(s<0?'G A G O S I A N':'555',s*pitch*.5,1.81,.665,1.033,.241)
        }
       }else panel(x,3.104,.057,pitch-1.376,6.196,22)
       if(i<4){
         let u=x+pitch/2
         B(u,3.421,.354,1.314,6.864,.592,0x6a392a)
         wall(u,3.413,.655,1.298,6.656,0x954935)
         for(let y of [.278,6.998])B(u,y,.398,1.36,.644,.663,cream)
       }
     }
     for(let z of [7.931,8.413,h-.089])B(0,z,.108,w,.126,.214,0x743929)
     for(let i=0;i<201;i++)P((i-100)*w/202,8.189,.044,.075,.298,0xba9880)
     R(3.236,.346,.691,3.236,.959,.775,.055,0x9d2e1f,7)
     sign('F.D.N.Y.',3.466,1.126,.678,.528,.18)
   }else if(id===1012368){
     wall(0,(h+H)*.5,.015,w,h-H,0x51443e)
     for(let [l,r] of [[-A,X-1.185],[X+1.185,A]])wall((l+r)*.5,H*.5,.014,r-l,H,0x51443e)
     for(let i=0;i<7;i++){
       let x=w*((i+.5)/7-.5)
       for(let j=0;j<2;j++)panel(x,7.884+4.914*j,.056,w/7-.777,3.53,17)
       if(abs(x-X)>5.4)panel(x,2.226,.057,w/7-.924,4.35,23)
       B(x,5.131,.088,w/7,.166,.218,iron)
     }
     for(let s of both)panel(X+s*2.427,2.213,.103,2.396,4.426,22)
     sign('GLADSTONE GALLERY',X,3.04,.145,2.107,.228)
     sign('515',X-1.686,1.558,.146,.311,.162)
   }else{
    // Oversized pivot on the right, library to the left.
    for(let [l,r] of [[-A,X-1.171],[X+1.171,A]]){
      B((l+r)*.5,H*.5,.017,r-l,H,.121,0x534f4b)
      const n=ceil((r-l)/2.451)
      for(let i=0;i<n;i++){
        const x=l+(i+.5)*(r-l)/n
        if(abs(x)>9)panel(x,2.219,.089,(r-l)/n-.059,4.394,28)
        else {
          studio(x,2.219,(r-l)/n-.067,4.394,1411+i,.094)
          B(x,4.3,.118,(r-l)/n-.023,.059,.086,iron)
          B(x,.13,.115,(r-l)/n-.02,.143,.083,bronze)
        }
      }
    }
    B(0,H-.426,.191,w,1.606,.39,0x29282a)
    for(let s of both)panel(s*11.837,4.184,.429,5.635,.079,15)
    sign('PACE',X-1.693,1.67,.168,.939,.229)
    sign('540',X+1.567,1.718,.166,.464,.184)
   }
  }
  // Bonetti / Kozerski, Pace Gallery. Sides use the foam cassette
  // pattern, the north street frontage basalt and black aluminium.
  // https://www.studionyl.com/project-library/pace-galleries
  // https://www.archpaper.com/2019/10/bonetti-kozerski-pace-gallery-chelsea-scene-volcanic-stone-and-foamed-aluminum/
  function pace(f,q){
    const h=q.h,w=f.w
    if(f.i!==1){
      for(let i=0,n=ceil(w/3.8);i<n;i++)for(let j=0;j<6;j++){
       const x=(i+.5-n*.5)*w/n,y=(j+.5)*5
       panel(x,y,.024,w/n-.031,4.953,28,0,0x9b9895)
      }
      return
    }
    const dy=5.525
    // Close the joint lines behind the 12 prefabricated stacks above
    // the entry. The shell has a genuine opening all the way up here.
    P(0,(29.957+5.499)*.5,.079,w,29.957-5.499,0x18191a)
    for(let i=0;i<12;i++){
       const x=(i-5.5)*(w-1.09)/12
       const slab=(w-1.09)/12-.028
       B(x,17.01,.104,slab,25.756,.361,[0x3c3c3d,0x454343,0x404141,0x484747][i%4])
       for(let j=0;j<4;j++){
         let y=9.389+j*dy
         studio(x,y,1.672,4.344,6173+i*7+j*11,.308)
         for(let s of both){
           B(x+s*.895,y,.371,.113,4.447,.255,0x262528)
           P(x+s*.834,y,.398,.019,4.363,0x686564)
         }
         B(x,y+2.181,.346,1.811,.098,.223,iron)
         B(x,y-2.19,.363,1.816,.113,.246,iron)
         B(x,y+2.734,.293,slab,.028,.025,0x242629)
       }
    }
    for(let s of both)B(s*(w/2-.286),17.065,.101,.539,25.899,.417,0x322f30)
    sign('PACE',5.731,5.399,.398,1.944,.435)
   }
   function paceRoof(f,q){
    const w=f.w,d=27.21,t=q.h-29.982
    B(0,29.978,-d*.5-.47,w-.324,.221,d,0x908e83)
    if(deck)deck.box(0,-d*.5-.71,w-3.144,d-2.47,q.h-.5495,q.h-.0065,0x878688,q.id,{zinc:true,plant:false})
    else B(0,q.h-.278,-d*.5-.71,w-3.144,.543,d-2.47,0x878688)
    if(lod<2)for(let s of both){
       B(s*(w*.5-1.685),q.h+.101,-d*.5-.71,.188,.24,d-2.47,0x6f7372)
       B(0,q.h+.094,-d*.5-.71+s*(d*.5-1.338),w-3.516,.222,.193,0x6f7372)
       for(let j=0;j<4;j++)B(s*4.43,q.h+.021,-d*.5-.71+(j-1.5)*5.65,8.851,.038,.078,0x6d6d68)
    }
    B(0,q.h-.511-t*.271,-d*.5-.71,w-4.14,t*.55,d-3.87,0x555353)
    for(let s of both){
      G(0,q.h-t*.319-.018,-d*.5-.71+s*(d*.5-1.828),s>0?0:PI,()=>{
       if(!lod){
         const W=(w-5.482)/16
         for(let j=0;j<16;j++)studio((j-7.5)*W,0,W-.032,5.396,3890+j*7,.088)
       }else deck?.panel(0,0,.087,w-5.476,5.401,1,q.id,7,28)
       for(let j=0;j<=16;j++)B((j-8)*(w-5.482)/16,0,.155,.077,t*.532,.091,silver)
      })
      for(let x of both){
       B(s*(w*.5-2.071),34.855,-d*.5-.585+x*10.94,.694,10.013,.724,0xc5bfb2)
       B(s*(w*.5-.391),30.615,-d*.5-.421,.064,1.272,d-.18,iron)
      }
      B(0,31.266,-d*.5-.421+s*(d*.5-.213),w-.627,.071,.071,dark)
      if(!lod)for(let i=-12;i<=12;i++)B(i*(w-.627)/24,30.688,-d*.5-.421+s*(d*.5-.213),.046,1.221,.053,dark)
    }
    B(1.677,32.284,-14.35,6.77,4.625,8.118,0x585957)
    if(!lod)G(-8.317,30.116,-3.842,.314,()=>sculpture(0,0,0,3.074,2))
   }
   // One closed sweep follows both wings of 520 from the inner courtyard.
   // Bend the glass around each outside corner as well as the balcony rim.
   function wave(q){
    const path=[],lo=4.776,N=11,step=(q.h-lo)/N
    const point=(x,z,nx,nz,w,d)=>path.push({x,z,nx,nz,w,d})
    const corners=q.faces.map((f,i)=>{
      let prev=q.faces[(i+5)%6],r=i===1?2.631:i===2?2.559:1.832
      let [a,b]=prev.at(prev.w/2-r,0),[c,d]=f.at(r-f.w/2,0)
      return [a,b,...q.p[i],c,d,r]
    })
    for(let i=0;i<6;i++){
      const f=q.faces[i],next=corners[(i+1)%6]
      const [a,b,x,z,c,d,r]=corners[i]
      for(let j=0;j<7;j++){
        const t=j/7,g=1-t,dx=(x-a)*g+(c-x)*t,dz=(z-b)*g+(d-z)*t,D=hypot(dx,dz)
        point(a*g*g+2*x*g*t+c*t*t,b*g*g+2*z*g*t+d*t*t,-dz/D,dx/D,0,0)
      }
      const n=ceil(f.w/1.33)
      for(let j=0;j<n;j++){
        const u=j/n,[x,z]=f.at(-f.w/2+r+u*(f.w-r-next[6]),0)
        const a=sin(PI*u),w=a*Math.tanh((u-.5)*9)*.971
        point(x,z,f.s,f.c,w,0.5-.5*cos(u*PI*4))
      }
    }
    path.push(path[0])
    const body=new T.Shape(path.map(({x,z})=>new T.Vector2(x,-z)))
    const g=new T.ExtrudeGeometry(body,{depth:q.h+.782,bevelEnabled:false})
    g.rotateX(-half);g.translate(0,-.782,0);k.add(g,0x3a4348);g.dispose()
    const colors=[0x4c4541,0x908379,0xe6dace,0xbeaea0,0x615c53].map(t=>new T.Color(t))
    let pos=[],vc=[],ix=[]
    for(let l=0;l<=N;l++){
      const y=lo+l*step
      for(let i=0;i<path.length;i++){
       const {x,z,nx,nz,w,d}=path[i]
       const h=y+w*(l%2===0?.51:1.228),lip=.374+.173*d
       const width=.436+.251*d+.278*(1+(l%2?1:-1)*d)
       const start=pos.length/3
       for(let [a,b,c] of [[.036,-.137,0],[width-.078,-.137,1],[width,-.014,2],[width-.056,lip,3],[.043,lip+.012,4]]){
        pos.push(x+a*nx,h+b,z+a*nz)
        const t=colors[c];vc.push(t.r,t.g,t.b)
       }
       if(i)for(let j=0;j<4;j++){
         let b=start+j;ix.push(b-5,b,b+1,b-5,b+1,b-4)
       }
      }
    }
    const rim=new T.BufferGeometry()
    rim.setAttribute('position',new T.Float32BufferAttribute(pos,3));rim.setAttribute('color',new T.Float32BufferAttribute(vc,3));rim.setIndex(ix);rim.computeVertexNormals()
    m.metal??=new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.206})
    k.add(rim,m.metal);rim.dispose()
    pos=[];vc=[];ix=[];let uv=[]
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      for(let j=-1;j<N;j++){
       const idx=pos.length/3,tile=j<0?23:20+((floor(i/5)+j)&1)
       const rand=.5+.5*sin(i*91+j*27)
       const bl=.391+rand*.171+.31*max(j,0)/N
       for(let u of [0,1])for(let v of [0,1]){
         const r=u?b:a,l=j+v,y=l<0?-.081:lo+l*step+r.w*(l%2?.51:1.228)
         let x=r.x+r.nx*.065,z=r.z+r.nz*.065
         pos.push(x,y,z);vc.push(bl*.78,bl*.935,bl)
         uv.push((tile%8+((i-1)%5+u)*.182+.046)/8,1-(floor(tile/8)+(v?.024:.976))/8-.5)
       }
       ix.push(idx,idx+2,idx+3,idx,idx+3,idx+1)
      }
      R(b.x+b.nx*.071,.066,b.z+b.nz*.071,b.x+b.nx*.071,q.h,b.z+b.nz*.071,.034,0x544d48,4)
    }
    const glass=new T.BufferGeometry()
    glass.setAttribute('position',new T.Float32BufferAttribute(pos,3));glass.setAttribute('color',new T.Float32BufferAttribute(vc,3))
    glass.setAttribute('uv',new T.Float32BufferAttribute(uv,2));glass.setIndex(ix);glass.computeVertexNormals()
    k.add(glass,m.art||0x525a5d);glass.dispose()
    const f=q.faces[3]
    for(let i of [1,3,5]){
      let a=q.faces[i]
      G(a.x,q.h+.104,a.z,a.ry,()=>{
       const n=floor(a.w/7.5)
       for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*7
        B(x,.129,-3.477,6.7,.224,4.226,0xa19582)
        B(x,.44,-1.766,6.657,.397,.493,0x574f45)
        B(x,.735,-1.766,6.321,.351,.436,0x4e5835)
        B(x+1.832,.326,-3.245,1.743,.176,.51,cream)
        B(x+1.832,.599,-3.266,1.749,.12,.489,0x9f8e78)
       }
       if(i===3){
        B(0,1.676,-10.455,21.92,3.214,8.326,0x655f56)
        B(0,3.36,-10.455,22.43,.249,8.73,silver)
        panel(0,1.737,-6.221,21.715,2.912,20)
       }
      })
    }
    G(f.x,0,f.z,f.ry,()=>{
     B(0,3.549,.392,9.274,.224,1.614,iron)
     sign('520',.044,3.551,1.219,.727,.211)
     for(let s of both)B(s*3.962,1.786,.15,.198,3.577,.285,bronze)
    })
   }
  // Francisco & Jacobus, 511–519 W 25th. LPC West Chelsea report, p 30.
  // https://s-media.nyc.gov/agencies/lpc/lp/2302.pdf#page=35
  // Three-five-five-five-three lights to the street. Only two recessed
  // four-light banks face east and west. Keep the exposed brick ends.
  function factory(f,q){
    const front=f.i===1,H=q.h,w=f.w,head=5.291,step=(H-head-.531)/8
    const spans=front?[3,5,5,5,3]:[4,4]
    const module=front?(w-.572)/21:1.553
    const tone=0xb7ac99,shadow=0x928b7e,red=0x845343
    const W=(front?21:8)*module,A=W/2
    let left=-A
    if(front){
      for(let s of both){
        const D=3*module+.411,x=s*(A-1.5*module)
        deck?.reserve(x,-2.729,D+.225,5.683,H+3.499)
        B(x,H+1.271,-.282,D,2.622,.866,red)
        B(x,H+2.626,-.245,D+.211,.276,.985,tone)
        for(let side of both){
          B(x+side*(D*.5-.103),H+1.359,.198,.265,2.646,.283,tone)
          B(x+side*D*.25,H+2.961,-.216,.54*D,.267,.982,tone,0,0,-side*.295)
        }
        if(!lod){
          P(x,H+1.413,.177,D-.753,1.697,0x6d4237)
          P(x,H+1.417,.182,D-.908,1.565,0x965f4b)
        }
      }
    }
    if(lod){
      if(deck)deck.panel(0,(H+head)*.5,.082,W,H-head,8,q.id,3,24)
      return
    }
    if(front)storefront(f,q,head,false)
    const pier=x=>{
      B(x,H*.5,.172,.493,H,.473,tone)
      if(!front)return
      for(let j of [2,6]){
        const y=head+j*step
        B(x,y-.393,.436,.557,.629,.323,shadow)
        B(x,y-.114,.502,.719,.335,.427,tone)
        P(x,y-.423,.612,.289,.268,tone,0,0,.7854)
      }
      B(x,H-.374,.212,.798,1.048,.568,tone)
      B(x,H+.171,.221,.942,.184,.646,shadow)
    }
    pier(-A)
    for(let n of spans){
      const pitch=(module*n-.457)/n,X=left+n*module*.5
      for(let j=0;j<8;j++){
        const y=head+(j+.5)*step,h=step-1.04
        B(X,y-step*.5+.192,.103,module*n-.356,.306,.342,tone)
        B(X,y+step*.5-.24,.088,module*n-.369,.492,.207,shadow)
        for(let i=0;i<n;i++){
           const x=X+(i+.5-n/2)*pitch
           studio(x,y,pitch-.144,h,q.id+i*73+j*29+n,.083)
           if(i)B(x-pitch/2,y,.121,.148,h+.297,.223,tone)
           P(x,y,.098,pitch-.113,.059,iron)
           if(!front)for(let s of both)P(x+s*pitch*.152,y,.109,.031,h,iron)
        }
      }
      left+=n*module
      pier(left)
    }
    B(0,H-.136,.225,w,.355,.573,tone)
    if(front){
      B(0,head+step*2+.111,.297,w,.274,.889,tone)
      B(0,head+step*6+.119,.313,module*15+.636,.258,.906,tone)
      for(let i=-28;i<=28;i++)B(i*module*.258,head+step*6-.069,.57,.147,.214,.237,shadow)
      B(0,head-.111,.26,w,.458,.656,tone)
    }
  }
   function williams(f,q){
     const {w}=f,H=q.h,step=(H-6.414)/9.5,n=round(w/5.93)
     const pale=0xc3b9a6
     B(0,2.977,.106,w,6.21,.237,0x837b6e)
     for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*w/n
       panel(x,2.48,.259,w/n-.755,4.966,i%3===0?25:17)
       B(x,5.282,.396,w/n,.436,.684,pale)
       for(let y=0;y<9;y++){
        const Y=6.414+(y+.5)*step
        studio(x,Y,w/n-.66,step-.785,i*31+y*23,.074)
        P(x,Y,.089,w/n-.66,.059,iron)
        for(let s of both)P(x+w/n*s*.15,Y,.091,.146,step-.78,pale)
       }
     }
     for(let j=0;j<10;j++)B(0,6.414+j*step,.108,w,.878,.346,pale)
     for(let i=0;i<=n;i++){
        const x=(i/n-.5)*(w-.514)
        B(x,H*.5,.203,.579,H,.526,pale)
        B(x,H-1.284,.221,.927,1.982,.562,0xc7bdac)
        B(x,3.061,.237,.91,6.231,.639,pale)
     }
     B(0,H-.241,.243,w,.543,.625,pale)
     if(f.i===4)sign('259',.328,3.611,.42,1.664,.663)
   }
   function fascia(s,x,w,h,j){
    const color=ink[s]||paint[j%8]
    B(x,h,.16,w-.027,.54,.236,color)
    if(s)sign(s,x,h,.292,min(w-.252,1.549+s.length*.194),.36)
    B(x,h+.27,.206,w-.014,.085,.268,iron)
   }
   function foodFront(f,q,lo,c){
    const p=f.room,t=ink[p.label]||0x292525,w=f.w,x=p.u,A=p.w/2,h=p.head
    wall(0,(q.h+h)/2,.007,w,q.h-h,c)
    for(let [l,r] of [[-w/2,x-A],[x+A,w/2]]){
     wall((l+r)/2,h/2,.005,r-l,h,c)
     if(r-l>3.477){
       const m=(l+r)*.5
       pane(m,.271,.164,r-l-.478,h-.28,{x:m,w:r-l,h,seed:q.id,j:31})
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
    if(q.id===1012421){
      B(x,3.571,.248,p.w+.16,.936,.366,0xbc3021)
      sign('PIZZERIA',x,3.409,.458,4.846,.539)
      sign('HIGHLINE',x,3.829,.452,2.056,.223)
      sign('503 W',x-A+.518,3.769,.461,.7,.193)
      for(let s of both)for(let a=0;a<12;a++)B(x+s*(A-.074),3.182+.07*a,.462,.055,.044,.042,0xffdd9e)
      const green=0x234532
      B(x,2.827,.646,p.w-.306,.073,1.25,green,0,.411)
      B(x,2.434,1.22,p.w-.278,.261,.057,green)
      sign('PIZZA  •  HEROES  •  SALADS  •  ROLLS',x,2.444,1.258,4.292,.19)
      for(let s of both){
       for(let j=0;j<=11;j++)B(x+s*(1.429+(A-1.529)*j/11),.493,.851,.028,.929,.028,iron)
       B(x+s*(A+1.329)*.5,.931,.851,A-1.365,.042,.043,iron)
      }
    }else{
      fascia(q.id===1012422?'DEATH AVENUE':p.label,x,p.w,h+.287,q.id)
      if(h>2.727){
       B(x,h-.178,.518,p.w,.046,.896,t,0,.303)
       B(x,h-.389,.957,p.w,.183,.041,t)
       P(x,h-.441,.982,p.w-.027,.014,cream)
      }
    }
   }
   function storefront(f,q,lo,tenement){
    const {w,names}=f,n=max(1,round(w/(tenement?7.2:8.11)),names.length),W=w/n
    const labels={}
    for(let a of names)labels[min(n-1,floor(n*a[4]/100))]=a
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*W,seed=q.id+31*j,head=min(lo-.746,3.54),tag=labels[j],name=tag?.[1]||''
      if(!tenement&&!tag&&seed%3===1&&q.style!==4){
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
  function facade(f,q,c){
    const {id,n,h,style,num}=q,{room,w}=f
    const tenement=(w<10||id===1012421||id===1012353||id===1012412)&&n<8
    const modern=style===4||id===1090213,wide=id===1067979
    const casement=!tenement&&!modern&&!wide
    const ground=n<2?h-.274:max(3.124,min(5.265,h/n+.66))
    const lo=room?.h?room.h+.215:ground,step=(h-lo-.527)/max(1,n-1)
    const trim=modern?0x897f72:tenement?0x796757:id%2?0xbfa588:iron
    if(id===1012382&&deck)return factory(f,q)
    if(lod&&deck){
      if(id===1090390&&f.i!==1)return
      const curtain=modern||id===1089968
      const rise=id===1090390?29.968:h
      const count=id===1090390?5:n-1
      const head=id===1090390?6.25:min(ground,rise-.21)
      const tint=id===1090390?30:id===1012384?19:curtain?20:id===1012368?26:[0,1,3,10,15,21][id%6]
      deck.panel(0,head/2,.067,w-.354,head-.22,1,id,7,28)
      if(count>0)deck.panel(0,(rise+head)/2,.072,w-.135,rise-head-.11,count,id,
        id===1090390?4:curtain?7:tenement?2:3,tint)
      return
    }
    if(lod){
      P(0,ground*.462,.051,w-.318,.877*ground,0x343b3d)
      const floors=id===1090390?5:n
      for(let i=1;i<floors;i++)P(0,ground+(i-.5)*step,.051,w-.531,step*.511,0x435054)
      return
    }
    if(id===1012384)return williams(f,q)
    if(id===1090271){
      // StudioMDA's light court. Four by seven skylights puncture the
      // planted sculpture roof seen directly from the High Line.
      panel(0,h/2,.029,w,h,28)
      for(let i=0;i<5;i++)panel(-1.153+(i-2)*1.897,2.981,.084,1.838,5.981,i===4?23:20)
      sign('OLNEY GLEASON',5.386,1.641,.112,2.411,.218)
      B(0,h+.082,-14.49,w-.617,.211,28.392,0x626742)
      for(let i=0;i<4;i++)for(let j=0;j<7;j++){
       const x=3.327*(i-1.5),z=-2.723-j*3.917
       B(x,h+.253,z,1.916,.173,2.229,0x777870)
       B(x,h+.356,z,1.771,.063,2.041,0x9cbbb9)
      }
      for(let i=0;i<4;i++)for(let s of both){
       B(s*7.149,h+.475,-3.855-7.093*i,.68,.636,6.919,0x455030)
       B(s*7.146,h+.837,-3.827-7.092*i,.87,.248,6.807,i%2?0x717447:0x696b3e)
      }
      for(let j=0;j<3;j++){
       const x=j%2?-2.434:2.472,z=-4.731-j*7.71
       B(x,h+.217,z,2.487,.137,1.44,cream)
       R(x,h+.268,z,x,h+2.373,z,.06,iron)
       for(let i=0;i<4;i++)B(x,h+1.4+i*.519,z,.179,.273,3.036,[bronze,brick,iron][j],i*.768+j,.42)
      }
      return
    }
    if(room?.manual){
      if(room.active)special(f,q)
      if(id===1090390)return pace(f,q)
      if(id===1012364||id===1012368||id===1088900)return
    }
    if(id===1090390)return pace(f,q)
    const back=abs(f.ry+1.51)<.17&&f.x< -1720&&id!==1012364
    if(room?.active)foodFront(f,q,lo,c)
    else if(id===1090448&&f.i===1){
      B(0,lo/2,.173,w,lo,.289,iron)
    }else if(id===1012364){
     for(let n=0;n<4;n++)panel((n-1.5)*w/4,3.188,.053,w/4-1.08,6.11,22)
     return
    }else if(!back)storefront(f,q,lo,tenement)
    else for(let a=0;a<round(w/7);a++)panel((a+.5-round(w/7)/2)*w/round(w/7),lo*.5,.081,6,lo*.734,16)
    const N=max(1,round(w/(tenement?2.242:wide?2.94:modern?5.026:4.885))),pitch=w/N
    const W=tenement?pitch*.539:wide?pitch*.596:pitch-(modern?.1:.622)
    const H=step*(modern?.925:casement?.699:.614)
    B(0,lo-.093,.169,w,.184,.356,trim)
    B(0,h-.214,.152,w,.461,.353,trim)
    B(0,h+.038,.174,w+.057,.084,.428,modern?silver:0x53514a)
    if(casement||modern){
     for(let i=0;i<=N;i++){
       let x=(i/N-.5)*(w-.256)
       B(x,(h+lo)/2,.179,modern?.103:.361,h-lo,.196,modern?0x676662:c)
     }
    }
    if(tenement&&n>2)for(let i=0;i<round(w/.361);i++)B(-w/2+.169+i*.361,h-.341,.312,.13,.34,.19,trim)
    for(let l=1;l<n;l++){
     const y=lo+(l-.515)*step
     if(modern||casement)B(0,lo+l*step-.086,.139,w,.158,.327,modern?0xb5b0a6:trim)
     for(let i=0;i<N;i++){
      const x=(i+.5-N/2)*pitch
      const seed=(i+l*19+id)%97
      if(tenement||wide){
       if(l<6)residence(x,y,W,H,id+l*211+i*51)
       else panel(x,y,.037,W,H,20+seed%2,0,0x9c9b93)
       P(x,y,.062,W,.066,iron)
       B(x,y-H/2-.063,.113,W+.187,.124,.242,cream)
       if(tenement||l<4)B(x,y+H/2+.078,.127,W+.236,.161,.27,trim)
       if(seed%11===3)B(x,y-H*.389,.226,.613,.363,.442,0xaca397)
      }else{
       if(modern){
        const parts=max(2,round(W/1.807))
        for(let j=0;j<parts;j++){
         const X=x+W*((j+.5)/parts-.5)
         residence(X,y,W/parts-.023,H,id+l*431+i*63+j)
         P(X+W/parts*.5,y,.084,.063,H,id%2?iron:silver)
        }
        if(seed%9===2)P(x,y-.187,.091,W,.089,iron)
       }else{
         studio(x,y,W,H,seed,.071)
         for(let n=-1;n<=1;n++)P(x+n*W*.248,y,.083,.047,H,iron)
         for(let s of both)P(x,y+s*H*.166,.097,W,.042,iron)
       }
      }
     }
     if(tenement&&n>=4&&w>6.3&&f.i===q.faces[0].i&&id%3!==0){
       const W=min(3.452,w*.694),Y=y-H*.5-.175
       B(0,Y,.713,W,.083,1.139,iron)
       B(0,Y+.831,1.266,W,.047,.053,iron)
       for(let b=0;b<=17;b++)P(W*(b/17-.5),Y+.416,1.271,.024,.821,iron)
       for(let s of both)B(s*(W/2-.031),Y+.838,.697,.052,.044,1.188,iron)
       if(l>1){
        let sign=l%2?-1:1
        for(let i=0;i<10;i++)B(sign*(i-4.5)*.196,Y-step*(i+.5)/10,.767,.201,.044,.48,iron)
        B(0,Y-.5*step,.977,.068,hypot(step,1.96),.071,iron,0,0,sign*atan2(1.96,step))
       }
     }
    }
    if(id===1080320)sign('HOLLIS TAGGART',-.417,4.271,.414,3.729,.441)
    if(id===1012380)sign('SKARSTEDT',0,4.601,.431,2.756,.369)
  }
  function roof(q){
    const {id,h,p}=q
    if(id===1090390||id===1088900||id===1090271)return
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
  for(let q of list){
    const {id,style,h,p,room}=q
    const c=id===1012384?0xb1ab97:id===1012364?0x83402a:id===1012368?0x51433f:id===1090390?0x393839:
      id===1067979?0x813b2a:id===1012421?0x91502f:id===1089968?0x3c484e:style===4?0x958e84:style===1?0xad7e56:warm[id%6]
    const y=room?.active?room.y:grade(...p[0])
    if(!lod)for(let f of q.faces)if(f.apron)G(f.x,grade(f.x,f.z)-.091,f.z,f.ry,()=>{
      B(0,0,f.apron*.5,f.w-.013,.158,f.apron+.016,0xa39e96)
    })
    G(0,y,0,0,()=>{
     if(!lod&&id===1089968)return wave(q)
     if(lod||!room?.active||!room.arcade)shell(q,c,id===1090390?29.968:h)
     for(let f of q.faces){
       if(lod===2&&!deck&&id!==1090390)break
       G(f.x,0,f.z,f.ry,()=>{
        if(id===1090390&&f.i===1)paceRoof(f,q)
        if((lod!==2||deck)&&!(id===1088900&&f.i===3))facade(f,q,c)
       })
     }
     if(!lod&&!deck)roof(q)
    })
    if(!lod&&room?.active&&!room.manual)k.portals.build({room})
  }
  deck?.finish()
  p.dispose()
 }
 for(let i=0;i<3;i++)register(i)
})()
