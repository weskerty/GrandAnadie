'use strict'
// The Christopher Street bend, Sheridan Square, and Bleecker up to Perry.
// Archive outlines in cm relative to each anchor. [BIN, number, metres,
// stories, year, material, [street edge, businesses, apron cm][], outline].
;(()=>{
 const L=window.Landmarks||={},cache=new WeakMap()
 const {sin,cos,PI,hypot,atan2,round,max,min,floor,abs}=Math,H=PI/2,S=[-1,1]
 const sites=[
  ['christopher','Stonewall Inn',-719,-998,-74.00215760467002,40.733701997787286,100,124],
  ['christopherWest','Christopher Street',-810,-911,-74.00361940093302,40.73348337701211,205,154],
  ['bleeckerNorth','Bleecker Street',-941,-948,-74.00468958648975,40.73439951676444,201,195]
 ]
 const survey=[
[
[1010699,45,60.35,17,1930,7,[[9,null,190]],[1979,-4532,1157,-5394,130,-4415,71,-4477,-701,-3742,-641,-3679,-935,-3399,-113,-2537,-290,-2368,393,-1652,2865,-4010,2182,-4726]],
[1079183,51,7.44,2,1843,6,[[5,"Stonewall National Monument Visitor Center",155]],[-751,-2746,-1639,-3677,-2204,-3138,-1827,-2742,-1764,-2802,-162,-1123,393,-1652,-290,-2368,-113,-2537,-521,-2965]],
[1082221,53,7.18,2,1843,4,[[2,"THE STONEWALL INN",145]],[-1764,-2802,-2362,-2231,-760,-552,-162,-1123]],
[1082222,55,13.06,3,1853,3,[[3,null,140]],[-1918,-1256,-2123,-1471,-2358,-1246,-1251,-84,-760,-552,-1664,-1499]],
[1082223,57,13.97,3,1853,3,[[2,null,135]],[-2358,-1246,-2882,-746,-1774,415,-1251,-84]],
[1082220,59,17.02,3,1853,4,[[3,"KETTLE OF FISH",130]],[-2882,-746,-3252,-393,-3236,-249,-2208,829,-1774,415]],
[1082224,61,16.91,3,1922,2,[[0,null,150],[1,"THE DUPLEX",130]],[-3236,-249,-2944,1531,-2208,829]],
[1010234,88,11.61,3,1827,27,[[0,null,0]],[2281,1118,1943,1620,2984,2320,3322,1818,3117,1681]],
[1010233,84,20.5,5,1882,24,[[1,null,0]],[3630,2755,1943,1620,1257,2639,2943,3774,3546,2879]],
[1010232,80,54.5,14,1928,4,[[0,"THE MONSTER",35],[2,null,170]],[1367,2713,328,4256,423,4400,3451,4423,3593,4212,2943,3774]]
],
[
[1011168,226,9.11,2,1932,1,[[0,null,120],[1,"BANK OF AMERICA",95],[4,"DUNKIN",0]],[3486,-4704,3259,-5927,1716,-7518,-1042,-4846,1222,-2510]],
[1078174,77,16.57,5,1837,7,[[6,"BROOKIEZ",0]],[-511,-4298,-946,-3876,-471,-3386,-375,-3404,-227,-3251,-354,-3127,718,-2021,1222,-2510]],
[1011169,79,13.04,3,1868,25,[[2,"",0]],[-354,-3127,-677,-2815,396,-1709,718,-2021]],
[1011170,81,14.23,3,1821,16,[[2,"",0]],[-1526,-3692,-2680,-2574,-857,-694,296,-1812,-677,-2815]],
[1011171,83,12.13,3,1886,0,[[2,"",0]],[-2680,-2574,-3447,-1830,-1624,50,-1074,-484,-2263,-1710,-2124,-1845,-2546,-2281,-2469,-2356]],
[1011172,85,18.52,6,1872,7,[[2,"",250]],[-3074,-1445,-3615,-921,-2079,664,-1538,139,-1624,50]],
[1011173,87,19.04,6,1872,7,[[2,"MATCHAFUL",175]],[-3615,-921,-4175,-379,-2588,1258,-2029,716,-2079,664]],
[1011174,89,18.54,6,1872,6,[[2,"",175]],[-4175,-379,-4702,132,-3115,1769,-2588,1258]],
[1011175,91,18.78,6,1872,6,[[2,"WOOFTOWN",180]],[-4702,132,-5247,661,-3661,2298,-3115,1769]],
[1010202,70,3.85,1,1921,20,[[1,"MAMALI",0],[3,null,240]],[3819,-2663,3677,-2750,3277,-2375,3931,-2009]],
[1010201,72,9.1,3,1925,5,[[0,"",0],[2,"WILLOW SALON",260]],[3277,-2375,2624,-1762,4117,-924,3931,-2009]],
[1010200,74,4.24,1,1921,21,[[0,"MILK BAR",0],[2,"STILL DELI & GRILL",0]],[2624,-1762,2026,-1201,4287,68,4117,-924]],
[1010199,76,18.24,5,1890,6,[[0,"",0],[8,"GROVE STREET SOCIAL",170]],[2026,-1201,1535,-729,2123,-128,2207,-230,2533,-43,2456,66,3219,604,3083,796,3734,1316,4327,471,4287,68,3831,-188,3736,-54,3137,-476,3079,-394,2733,-588,2773,-782]],
[1010198,78,18.24,5,1889,6,[[0,"",0]],[1535,-729,443,339,1511,1431,2603,362,2123,-128]],
[1010197,82,18.24,5,1892,7,[[0,"",0]],[443,339,-108,878,938,1946,1489,1407]],
[1010196,84,12.97,3,1836,7,[[0,"",0]],[-108,878,-565,1326,331,2240,788,1793]],
[1010195,86,12.36,3,1836,0,[[0,"",0]],[-565,1326,-1026,1762,-122,2684,331,2240]],
[1011152,329,8.84,3,1802,10,[[1,"",155],[2,"",105]],[-4404,1531,-4837,2110,-3992,2742,-3599,2361,-3661,2298]],
[1010043,328,14.46,4,1854,0,[[0,"CADDIS",0],[3,"",30]],[-3975,4570,-5334,5884,-4491,6444,-3469,4907]],
[1010193,323,20.33,6,1902,1,[[7,"BAYA BAR",135]],[-954,4042,-1141,3912,-467,2946,-964,2432,-1178,2584,-1790,3461,-1920,3371,-2280,3887,-1299,4538,-965,4058]],
[1011145,330,54.18,16,1930,5,[[11,"",170],[13,"",0],[15,"",200],[16,"MADMAN ESPRESSO|WAY FORWARD",90]],[-8788,3130,-8358,3565,-9096,4295,-9524,3863,-9980,4315,-9922,4374,-10093,4543,-9400,5243,-9562,5404,-9108,5863,-9239,5992,-8408,6831,-7457,5890,-7524,5822,-6956,5260,-6889,5328,-5951,4399,-7990,2340]],
[1010042,94,13.74,4,1854,0,[[0,"",0]],[-5334,5884,-5744,6280,-3832,7551,-3572,7159,-3938,6915,-3890,6844,-4491,6444]],
[1010041,96,14.73,4,1874,1,[[0,"",0]],[-5744,6280,-6162,6684,-4147,8024,-3832,7551]],
[1010040,98,19.65,6,1856,1,[[0,"MARTIN FOOD MARKET",0]],[-6162,6684,-6712,7215,-5269,8174,-4855,7553]]
],
[
[1084958,329,8.54,3,1830,24,[[1,"",120]],[8176,4694,7650,5351,8263,5810,8696,5231]],
[1011153,335,10.06,3,1861,1,[[3,"DO NOT FEED ALLIGATORS|JULIETTA GELATO",90]],[7543,4423,7694,4277,7400,3973,6707,4644,7650,5351,8049,4852]],
[1011154,341,10.02,3,1820,25,[[1,"",90]],[6749,3735,6202,4266,6707,4644,7183,4183]],
[1011155,343,10.7,3,1830,8,[[1,"",95]],[6535,3147,5738,3918,6202,4266,6933,3558]],
[1011156,345,10.57,3,1830,0,[[1,"BOMBAS",100]],[5885,2476,4981,3352,5738,3918,6535,3147,5936,2529]],
[1011157,347,15.34,4,1883,7,[[0,null,0],[1,"",110]],[5369,1944,4381,2902,4981,3352,5885,2476]],
[1011144,340,19.66,6,1928,6,[[5,"",60],[6,null,15]],[3005,5522,3452,5973,3431,6142,3199,6371,3775,6952,4905,5833,3177,4087,2105,5148,2738,5787]],
[1011195,353,21.07,6,1903,3,[[1,"ISALIS|NAKED CASHMERE|BAG-ALL|BALLOO",60],[2,null,150]],[2431,-1011,1303,80,3181,2023,4309,933,3736,339,3438,627,3444,699,3283,720,2735,152,2781,19,2865,36,3164,-253,2729,-703]],
[1011189,350,19.75,7,1963,6,[[2,null,145],[3,"|WYLD BLUE|||SARAH PACINI||",150],[4,null,20]],[-981,4237,-687,3955,167,4843,1973,3108,-2145,-1007,-3919,698,-3095,1555,-2529,1012,-1338,2251,-2145,3026,-1455,3743]],
[1011196,355,10.91,3,1829,3,[[5,"",45]],[2727,-1297,2594,-1435,2783,-1533,3242,-1976,2986,-2241,956,-279,1303,80,2089,-680,1971,-803,2137,-964,2255,-841,2431,-1011]],
[1011197,357,11.22,3,1829,2,[[1,"",40]],[2104,-2105,598,-649,956,-279,2462,-1734]],
[1011198,359,10.92,3,1829,2,[[1,"",35]],[999,-1803,215,-1045,598,-649,1382,-1407]],
[1011199,361,12.14,3,1829,1,[[1,"RAINS",30]],[1392,-2857,-122,-1394,215,-1045,1344,-2136,1250,-2233,1636,-2605,1430,-2818]],
[1011200,363,13.99,4,1829,1,[[1,"ZURI",25]],[276,-2523,-494,-1779,-122,-1394,648,-2138]],
[1011201,365,11.06,3,1829,0,[[0,null,0],[1,"SET",35]],[85,-3222,-936,-2236,-494,-1779,527,-2765]],
[1011242,367,17.07,5,1868,3,[[1,"",65],[2,null,170]],[-1616,-4698,-2571,-3782,-2025,-3214,-1070,-4130]],
[1011243,369,17.37,5,1868,2,[[2,"",75]],[-1897,-4767,-2229,-5114,-3072,-4305,-2571,-3782,-1616,-4698,-1785,-4875]],
[1011244,371,17.37,5,1867,1,[[2,"REDVANLY|",85]],[-1964,-5368,-2773,-6211,-3882,-5146,-3073,-4304,-2230,-5113]],
[1011245,375,16.12,5,1867,1,[[1,"GOODLIFE",75]],[-3173,-6627,-4282,-5563,-3882,-5146,-2773,-6211]],
[1011246,377,16.76,5,1867,0,[[1,"FRANKIES BIKINIS|",65]],[-3326,-8078,-5080,-6394,-4282,-5563,-3173,-6627,-3565,-7036,-2920,-7655]],
[1011236,368,17.27,5,1847,6,[[0,"",105],[3,null,165]],[-3075,-2242,-3524,-2714,-5118,-1201,-4669,-728]],
[1084961,370,14.17,5,1848,6,[[5,"",165]],[-4045,-3121,-4977,-2236,-4913,-2167,-5503,-1606,-5118,-1201,-3594,-2647]],
[1084962,372,14.12,5,1852,6,[[5,"ASTRID & MIYU",125]],[-4484,-3584,-6007,-2137,-5503,-1606,-4913,-2167,-4977,-2236,-4045,-3121]],
[1084963,374,14.45,5,1852,5,[[5,"LITTLE WORDS PROJECT",90]],[-4944,-4068,-5912,-3149,-5867,-3101,-6422,-2574,-6007,-2137,-4484,-3584]],
[1011235,376,14.09,4,1852,6,[[9,"STONEY CLOVER LANE",50]],[-5389,-4537,-6357,-3617,-6319,-3578,-6909,-3018,-6681,-2779,-6319,-3122,-6323,-3200,-6133,-3381,-5912,-3149,-4944,-4068]],
[1011234,378,13.78,4,1852,7,[[3,"MARIA CHER",30]],[-5838,-5010,-6755,-4139,-6306,-3666,-5389,-4537]],
[1011233,380,13.34,4,1852,7,[[2,"LESET",10]],[-7666,-4165,-7221,-3697,-5838,-5010,-6283,-5478,-7311,-4503]]
]
 ]
 const buff=0xd1be9f,limestone=0xd0bca3,olive=0x403526,iron=0x252323,coal=0x191c1f,gold=0xb79054,chalk=0xe7ddc6,brass=0xcfa366,paper=0xffefcd,black=0x19191c
 const paints=[0x2d403b,0x333c39,0x44332d,0x384344,0x1c2927,0x5c4140,0x29292b,0x283443]
 const brick=[0x97442c,0xb56747,0x9b503c,0xa95639,0x8c4a3e,0x9e6950,0xa95335,0x975433]
 const rainbow=[0xe02c32,0xf97c21,0xffd13c,0x12844e,0x184eb5,0x63216b]
 const palette={
  'THE DUPLEX':0x9d2528,'KETTLE OF FISH':0x4f2625,'MATCHAFUL':0x516c54,'THE MONSTER':0x292625,
  'DUNKIN':0xbe5527,'MILK BAR':0xba4c62,'ISALIS':0xede4d6,'BOMBAS':0x315985,'JULIETTA GELATO':0xc4937f,
  'BAYA BAR':0x4c2447,'SET':0xb0a39a,'BANK OF AMERICA':0x1a4e90,'ZURI':0x0e5e4a,'RAINS':0x343637,
  'LESET':0xebe8dc,'STONEY CLOVER LANE':0xe79d9f,'FRANKIES BIKINIS':0xf0d9b9,'LITTLE WORDS PROJECT':0xd29b80
 }
 const marks=['P','R','I','D','E','PRIDE','STONEWALL','INN','OPEN','SOLD OUT','EXIT','ATM','COCKTAILS','COFFEE','Christopher St','Bleecker St','Christopher Park','1969','PARK','Christopher Street','Stonewall']
 for(const block of survey)for(let [,num,,,,,edges] of block){
    marks.push(String(num))
    for(let [,names] of edges)if(names)marks.push(...names.split('|').filter(Boolean))
 }
 const words=[...new Set(marks)]
 function edge(p,i){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],ry=atan2(z-Z,X-x)
   const c=cos(ry),s=sin(ry),w=hypot(x-X,z-Z),X0=(x+X)/2,Z0=(z+Z)/2
   return {i,x:X0,z:Z0,w,ry,c,s,at:(u,v)=>[X0+u*c+v*s,Z0-u*s+v*c],local:(u,v)=>[(u-X0)*c-(v-Z0)*s,(u-X0)*s+(v-Z0)*c]}
 }
 // Christopher Park. Mapped NYC interior path, in the Inn's frontage
 // frame. Keep both entrances open and match ironwork to the curve.
 const plaza=[[-39.64,24.14],[-40.3,22.63],[-41.12,20.74],[-34.68,19.69],[-33.91,19.13],[-33.1,18.64],[-32.25,18.21],[-31.37,17.86],[-20.78,17.68],[-20.76,14.08],[-18.24,14.1],[-18.73,16.83],[-18.27,16.94],[-17.83,17.12],[-17.42,17.35],[-17.04,17.64],[-16.71,17.98],[-16.43,18.37],[-16.2,18.79],[-16.04,19.23],[-15.94,19.7],[-15.91,20.17],[-15.95,20.65],[-16.05,21.11],[-16.22,21.56],[-16.44,21.97],[-16.73,22.35],[-17.06,22.69],[-17.44,22.98],[-17.86,23.21],[-18.3,23.38],[-28.62,25.14],[-29.23,25.18],[-29.86,25.15],[-30.47,25.05],[-31.07,24.89],[-31.65,24.67],[-32.2,24.38],[-32.72,24.03],[-33.19,23.63],[-33.62,23.18],[-34,22.69]]
 const gates=[[[-41.37,20.35],[-43.51,15.55],[-21.02,15.55]],[[-18.19,15.55],[18.91,15.55],[8.3,18.55],[-37.71,29.91],[-39.12,29.21],[-40.024,24.417]]]
 const borders=[[[-41.37,20.35],[-34.79,19.549],[-33.15,18.47],[-31.4,17.692],[-20.971,17.518],[-21.02,15.55]],
  [[-18.19,15.55],[-18.49,16.69],[-17.33,17.19],[-16.35,18.122],[-15.815,19.449],[-15.752,20.52],[-16.145,21.797],[-17.015,22.931],[-18.199,23.538],[-28.608,25.343],[-29.895,25.331],[-31.749,24.783],[-33.262,23.838],[-34.094,22.878],[-40.024,24.417]]]
 const northSeats=[-30.111,-27.778,-25.445,-23.112]
 const stoneSites=[[-25.204,19.527],[-24.403,19.538]]
 const southSeats=[[-29.052,24.745,PI],[-26.756,24.476,PI+.171],[-24.474,24.085,PI+.171],[-22.164,23.684,PI+.171],[-19.834,23.282,PI+.171]]
 const litterBins=[[-38.187,20.884],[-37.898,22.993],[-17.628,22.093]]
 
 function register(j){
   const [name,label,X,Z,lon,lat,w,depth]=sites[j],walls=[],rooms=[],walks=[]
   const lots=survey[j].map(([id,no,h,n,year,v,faces,flat])=>{
     let p=[]
     for(let i=0;i<flat.length;i+=2)p.push([X+flat[i]/100,Z+flat[i+1]/100])
     let f=faces.map(([i,title,v])=>({...edge(p,i),title,apron:v/100}))
     const tone=id===1082224?0xb9a082:id===1082220?0x9a5a40:id===1011189?0xa08b6a:
         id===1010699?0xa8775f:id===1011145?0x895239:[1011154,1011200,1011198,1011199,1084963].includes(id)?0xd7c6ae:brick[v%8]
     return {id,no,h,n,year,p,f,tone}
   })
   let grade=()=>0
   function obstacle(p){walls.push(p.map(([x,z])=>[x-X,z-Z]))}
   const inn=lots.find(o=>o.id===1082221)?.f[0]
   const slot=(face,x,z,w,d)=>obstacle([face.at(x-w*.5,z-d*.5),face.at(x+w*.5,z-d*.5),face.at(x+w*.5,z+d*.5),face.at(x-w*.5,z+d*.5)])
   if(inn){
     for(const [j,paths] of [gates,borders].entries())for(const path of paths)for(let i=1;i<path.length;i++){
       let f=edge([inn.at(...path[i-1]),inn.at(...path[i])],0);slot(f,0,0,f.w,j?.071:.189)
     }
     for(let x of northSeats)slot(inn,x,18.146,2.219,.612)
     for(let [x,z,t] of southSeats){
       const [ax,az]=inn.at(x,z)
       slot({at:(u,v)=>[ax+u*cos(inn.ry+t)+v*sin(inn.ry+t),az-u*sin(inn.ry+t)+v*cos(inn.ry+t)]},0,0,2.228,.604)
     }
     for(let [x,z] of stoneSites)slot(inn,x,z,.564,.469)
     for(let [x,z] of litterBins)slot(inn,x,z,.46,.46)
     slot(inn,-22.902,18.665,1.275,.578)
   }
   for(let q of lots)for(let f of q.f){
     if(f.apron)walks.push(f)
     if(q.id===1082224){
       if(f!==q.f[1])continue
       // The wedge pinches to a point behind the bar. Keep the full flank
       // on Seventh, while the Christopher Street door leads into the wider
       // public half of the triangle.
       const u=f.w/8,left=-f.w*.5,right=-left,D=7.762,[x,z]=f.at(u,0)
       const corner=f.local(...q.p[0]),slope=(corner[0]-left)/(-corner[1])
       obstacle([f.at(left+D*slope,-D),q.p[0],f.at(right,-D)])
       const p=f.room=q.room={id:String(q.id),x,z,u,left,right,landmark:true,ry:f.ry,s:f.s,c:f.c,sign:0,j:42,
         num:q.no,street:'Christopher Street',seed:q.id%65536,depth:D,name:'The Duplex',label:'The Duplex',kind:'bar',
         gap:1.523,w:f.w,head:2.649,h:3.764,manual:true,staff:[],slope}
       p.walls=[[2.449,-6.879,right,-.774],[-.11,-7.683,1.961,-4.011],[-3.994,-1.438,-2.525,-.332],
         [-2.852,-2.995,-1.418,-1.886],[-1.667,-4.53,-.389,-3.397]].map(([x,a,X,b])=>[x-u,a,X-u,b])
       rooms.push(p)
       continue
     }
     const stone=q.id===1082221,center=q.id===1079183
     if(!stone&&!center&&q.id!==1011173)continue
     const u=stone?2.943:center?1.535:-.735,left=stone?-3.914:center?-3.616:u-2.978
     const right=stone?3.915:center?2.74:u+2.978,D=stone?13.2:center?25.58:9.8
     let shape=q.p.slice()
     shape.splice(f.i+1,0,f.at(left,0),f.at(left,-D),f.at(right,-D),f.at(right,0))
     obstacle(shape)
     const [x,z]=f.at(u,0),id=String(q.id)
     let p=f.room=q.room={id,x,z,u,left,right,landmark:true,ry:f.ry,s:f.s,c:f.c,sign:stone?7243:center?0:4199,j:stone?42:center?0:9,
       num:q.no,street:'Christopher Street',seed:q.id%65536,depth:D,name:f.title,label:f.title,kind:stone?'bar':center?'museum':'coffee',
       gap:stone||center?1.523:1.75,w:stone?13.717:center?right-left:5.956,head:stone||center?2.676:2.918,h:stone?3.146:center?3.048:3.561}
     if(stone||center)p.manual=true
     if(stone){
      p.walls=[[-3.93,-10.43,-1.355,-1.71],[-1.367,-9.98,-.853,-1.781],
        ...[3.048,5.708,8.368].map(z=>[-.094,-z-.074,.05,-z+.074]),
        [.13,-10.51,1.477,-7.85],[2.276,-6.93,3.92,-3.65],[-3.92,-13.2,3.92,-12.54],
        [3.92,-13.2,10,.01]].map(([x,a,X,b])=>[x-u,a,X-u,b])
      p.staff=[]
     }
     if(center){
      // Visitors can follow the wall past the juke, walk around the desk
      // and reach both aisles of the screening room through the curtain.
      p.walls=[[-3.608,-11.031,-2.846,-9.837],[.275,-10.34,1.021,-6.139],[2.382,-10.83,2.766,-5.834],
        [-.794,-16.118,2.821,-15.34],[-3.62,-16.018,-3.189,-15.535],
        ...[18.913,19.984,21.055,22.126].map(v=>[-2.131,-v-.247,1.235,-v+.274])]
        .map(([x,a,X,b])=>[x-u,a,X-u,b])
      p.staff=[]
     }
     rooms.push(p)
   }
   const roomAt=(p,x,z)=>[(x-p.x)*p.c-(z-p.z)*p.s,(x-p.x)*p.s+(z-p.z)*p.c]
   L[name]={label,phased:true,phaseMid:true,phaseFar:true,north:32.595113819782924,lon,lat,w,depth,h:j===2?22:61,absoluteY:true,walls,
    bins:lots.map(q=>String(q.id)),ignoreBins:rooms.map(p=>p.id),
    init(k){
     grade=k.height||(()=>0)
     for(let p of rooms){
      p.base=grade(p.x,p.z);p.y=p.base+.064
      for(let j=0;j<=6;j++)for(let i=0;i<=6;i++){
       const u=p.left+(p.right-p.left)*i/6-p.u,v=-p.depth*j/6
       p.y=max(p.y,grade(p.x+u*p.c+v*p.s,p.z-u*p.s+v*p.c)+.026)
      }
      if(p.manual)p.rise=p.y-grade(p.x+p.s*(p.gap+.17),p.z+p.c*(p.gap+.17))-.007
      if(!k.height||!window.CityShopRooms)continue
      p.walls??=CityShopRooms.walls(p)
      ;(k.landmarkRetail??=[]).push(p)
     }
    },
    walk(a,b){
     if(abs(a)>w*.5+22||abs(b)>depth*.5+22)return null
     const x=a+X,z=b+Z
     for(let p of rooms)if(p.active){
       let [u,v]=roomAt(p,x,z)
       if(u+p.u>p.right||u+p.u<p.left+max(0,-v)*(p.slope||0)||v< -p.depth)continue
       if(v<=.047)return p.y
       if(abs(u)<.879&&v<p.gap+.17)return p.manual?p.y-p.rise*v/(p.gap+.17):p.y-.008
     }
     for(let f of walks){
       if(abs(x-f.x)>f.w*.5+4||abs(z-f.z)>f.w*.5+4)continue
       let [u,v]=f.local(x,z)
       if(abs(u)<=f.w*.5&&v>-.017&&v<f.apron+.064)return grade(x,z)-.008
     }
     return null
    },
    block(a,b){
     if(abs(a)>w*.5+15||abs(b)>depth*.5+15)return false
     for(let p of rooms){
      const [u,v]=roomAt(p,a+X,b+Z)
      const left=p.left+max(0,-v)*(p.slope||0)
      if(u+p.u>p.right||u+p.u<left||v< -p.depth||v>.177)continue
      if(!p.active||v>-.22&&abs(u)>.535)return true
      if(v>=0)continue
      if(u+p.u<left+.214||u+p.u>p.right-.214||v<.218-p.depth)return true
      for(let [x,z,U,V] of p.walls)if(u>x-.164&&u<U+.164&&v>z-.164&&v<V+.164)return true
     }
     return false
    },
    build(k,b,lod){draw(k,j,lots,grade,lod||0)}
   }
 }
 // Original tileable brick, painted doors, recessed displays and panel
 // lighting. Lettering, venue lights and interiors share the same sheet.
 function phase(k,...jobs){
   if(k.phases)k.phases(...jobs)
   else for(const job of jobs)job()
 }
  function surfaces(k){
   if(cache.has(k.shared))return cache.get(k.shared)
   const {T}=k,r=k.rng(71383),m={}
   if(typeof document==='undefined')return m
   // A street load may end before its sheet has finished painting. Share a
   // single completed set and leave abandoned canvases collectible.
   const ready=()=>cache.get(k.shared)
   let wall,tile,c
   function mortar(){
    if(ready())return
    wall=k.tex(512,512,c=>{
    c.fillStyle='#ffe6c8';c.fillRect(0,0,512,512)
    for(let y=0;y<48;y++)for(let j=-1;j<16;j++){
      let x=j*32+(y%2)*16,a=y*512/48,v=floor(147+82*r())
      c.fillStyle='rgb('+v+','+(v-r()*18)+','+(v-r()*19)+')';c.fillRect(x+.669,a+.43,30.83,9.688)
      c.fillStyle='#20180f43';c.fillRect(x+1,a+9.08,30,1.04)
      for(let l=0;l<10;l++){c.fillStyle=r()<.5?'#6a453e28':'#fff9';c.fillRect(x+r()*31,a+r()*9,.54+r()*.7,.66)}
    }
   })
   wall.wrapS=wall.wrapT=T.RepeatWrapping;wall.anisotropy=4
   }
   function prepare(){
    if(!ready())tile=k.tex(2048,2048,ctx=>{c=ctx})
   }
   function paint(lo,hi,shop=false){
    if(ready())return
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function line(name,x,y,size,w,col,face='bold @px Arial'){
     c.font=face.replace('@',size);c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(name,x,y,w)
    }
    function fade(x,y,w,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)}
    if(!shop)for(let i=lo;i<hi;i++){
      let s=words[i],x=i%8*256,y=floor(i/8)*64
      const number=/^\d+$/.test(s)
      const col=palette[s]||0x232523
      rect(x,y,256,64,'#'+col.toString(16).padStart(6,'0'))
      const bright=col>0xb9a19e&&col!==0xbe5527
      if(s.length===1){
       line(s,x+128,y+34,54,58,'#fff0cb','bold @px Georgia')
       continue
      }
      if(number||i%6===0){
       c.lineWidth=2;c.strokeStyle='#dcbc81'
       c.strokeRect(x+5,y+5,246,54)
      }
      line(s,x+128,y+34,s.length>17?30:43,236,bright?'#382c26':'#fff0cb',i%4===0?'italic bold @px Georgia':i%4===1?'bold @px Georgia':i%4===2?'bold @px Arial':'@px Arial')
    }
    if(shop)for(let i=lo;i<hi;i++){
     c.save();c.translate(i%8*256,1024+floor(i/8)*256);c.beginPath();c.rect(0,0,256,256);c.clip()
     let cream='#fcecca'
     if(i<9){
      fade(0,0,256,256,['#6b8390','#645646','#373c3e','#647682'][i%4],'#171e22')
      for(let x of [15,103,191])rect(x,16,64,154,'#15171d55')
      if(i%3){
       const end=39+r()*132;rect(0,0,256,end,i%3===2?'#928b75':'#aaa28c')
       for(let y=0;y<end;y+=6)rect(0,y,256,1.25,'#27252262')
      }else for(let j=0;j<16;j++)rect(j*6+(j<8?0:162),0,6,256,j%3?'#f9efcd35':'#d6cdb244')
      for(let x of [0,222])rect(x,180,34,76,'#473e2c49')
      c.fillStyle='#cdecff15';c.beginPath();c.moveTo(0,64);c.lineTo(256,8);c.lineTo(256,123);c.lineTo(0,195);c.fill()
      fade(0,0,256,42,'#100f10c9','#100f1000')
     }else if(i===9||i===10){
      rect(0,0,256,256,i===9?'#583429':'#2c3935')
      for(let x of [13,133])for(let y of [12,136]){
       rect(x,y,111,111,'#161718');rect(x+6,y+7,98,96,y<40?'#3c5055':i===9?'#724532':'#3a453d')
       rect(x+12,y+94,83,3,'#ffe9ce28')
      }
      rect(205,140,16,51,'#c9a46c')
     }else if(i===15){
      fade(0,0,256,256,'#272554','#3d121f')
      for(let u=0;u<24;u++){
       const x=r()*256,y=12+r()*184
       let g=c.createRadialGradient(x,y,2,x,y,54)
       g.addColorStop(0,u%2?'#ff63bc94':'#248dffd4');g.addColorStop(1,'#3434ff00')
       rect(x-57,y-57,114,114,g)
      }
      for(let x=0;x<270;x+=16){
       let y=157+r()*71
       rect(x-6,y,19,256-y,'#20142a')
       c.beginPath();c.arc(x+3,y-8,9,0,PI*2);c.fill()
      }
      line('Stonewall',128,80,45,235,'#fff5de','italic bold @px Georgia')
      line('C H R I S T O P H E R    S T',128,120,15,221,'#fff2ca')
     }else if(i<=18){
      fade(0,0,256,256,i%2?'#efd6a7':'#574633','#2b241f')
      for(let j=0;j<4;j++){
       let x=12+j*67
       rect(x,0,2,34,'#151819');rect(x-9,32,20,7,'#fff2d5')
       let g=c.createRadialGradient(x,41,1,x,41,62)
       g.addColorStop(0,'#ffcd7d94');g.addColorStop(1,'#ffc47800')
       rect(x-67,0,134,112,g)
      }
      if(i<16){
       rect(8,75,242,4,'#674938')
       for(let x=15;x<252;x+=15){
        let q=['#866a49','#1f2a35','#ceb998','#d2af88','#4d4442','#3d4f40','#c99169'][floor(r()*7)]
        rect(x,77,2,9,'#444')
        rect(x-5,86,12+r()*6,48+r()*48,q)
        rect(x-4,88,2,44,'#ffffff32')
       }
       for(let x of [63,168]){
        let t=i%2?'#dfcfb9':'#c2916d'
        rect(x+12,54,12,14,t);rect(x-6,68,46,78,i%2?'#f1cd94':'#2e3742')
        rect(x-1,146,16,62,'#33333a');rect(x+20,146,16,62,'#3d3c3a')
       }
       rect(21,185,61,42,'#8c7051');rect(169,204,72,31,'#c79167')
      }else for(let y=82;y<206;y+=34){
       rect(3,y,250,4,'#ab7752')
       for(let x=6;x<245;x+=11){
        const t=['#926a2a','#937a66','#78291b','#444927'][floor(r()*4)]
        rect(x,y-21,8,21,t);rect(x+2,y-28,4,10,t);rect(x,y-13,8,7,cream)
       }
      }
      c.fillStyle='#aac0d01f';c.beginPath();c.moveTo(0,19);c.lineTo(256,0);c.lineTo(256,84);c.lineTo(0,153);c.fill()
      rect(0,231,256,25,'#201e1c');fade(0,0,256,58,'#201717a2','#20171700')
     }else if(i===19||i===20){
       rect(0,0,256,256,'#150f13')
       for(let n=0;n<230;n++)rect(r()*256,r()*214,1,r()*7,'#edb67466')
       for(let j=0;j<6;j++){
         let x=7+42*j,y=188+r()*14
         rect(x,y,35,51,cream);rect(x+3,y+6,29,19,['#712647','#357697','#b86e38'][j%3])
         for(let q=0;q<4;q++)rect(x+2,y+28+q*4,29,1,'#464031')
       }
       c.shadowColor=i===19?'#ff180b':'#da45ff';c.shadowBlur=12
       const lines=i===19?['The','Stonewall','Inn']:['STONEWALL','NATIONAL MONUMENT','VISITOR CENTER']
       lines.forEach((s,q)=>{for(let a=0;a<2;a++)line(s,128,52+49*q,q===1?51:35,216,i===19?'#ff8066':'#f7b6fe','@px Arial')})
     }else if(i===21||i===22||i===23){
       let d=i===22?'#502b1c':i===23?'#7d543e':'#392116'
       rect(0,0,256,256,d)
       for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
         rect(x+1,y+1,62,62,i===22?'#643925':i===21?'#553425':'#946046')
         rect(x+5,y+5,54,54,d)
         if(i===23)for(let n=0;n<4;n++)rect(x+10+9*n,y+10+9*n,5,5,'#c99363')
       }
       for(let a=0;a<600;a++)rect(r()*256,r()*256,r()*38,1,r()>.5?'#f5d8b51d':'#130f0b3a')
       if(i===22){
        let g=c.createRadialGradient(128,73,8,128,73,159);g.addColorStop(0,'#ffb34c91');g.addColorStop(1,'#34100b11');rect(0,0,256,256,g)
       }
     }else if(i===24){
       rect(0,0,256,256,'#230e16')
       for(let j=0;j<4;j++){
        const y=j*61+58;rect(0,y,256,6,'#a6704f');rect(0,y-57,256,3,'#fa885c')
        for(let x=3;x<255;x+=17){
         const t=['#db8352','#8b381d','#a68860','#4d7649','#ad4822'][floor(r()*5)]
         const b=8+floor(6*r()),h=22+floor(17*r())
         rect(x,y-h,b,h,t);rect(x+b*.5-2,y-h-9,4,12,t);rect(x+b*.5-2,y-h-12,4,4,r()>.6?cream:'#ce4738')
         rect(x+1,y-h*.79,b-2,h*.39,['#a04621','#596746','#2f1921','#d8bc98','#edd285'][floor(r()*5)])
         rect(x+3,y-h*.67,b-5,2,'#ffd4b3');rect(x+2,y-h+1,1.6,h-4,'#fef8dd80')
        }
       }
     }else if(i===25){
       rect(0,0,256,256,'#571c22')
       for(let x=0;x<256;x++)rect(x,0,1,256,'rgba(17,5,19,'+(.44+.42*sin(x*.233))+')')
       c.shadowColor='#e4373f';c.shadowBlur=11
       line('STONEWALL',128,120,39,212,'#ffcdc6');line('INN',128,154,24,113,cream)
     }else if(i===26||i===27){
       rect(0,0,256,256,'#e3d2ad')
       line(i===26?'STONEWALL':'CHRISTOPHER',128,33,27,235,'#271b24')
       line(i===26?'1969':'STREET',128,192,48,227,'#8d2237')
       rect(17,56,222,97,'#1d1c21')
       for(let a=0;a<80;a++)rect(20+208*r(),62+86*r(),4+r()*10,4+r()*17,'#d3c7ad88')
       for(let q=0;q<4;q++)rect(19,221+6*q,190+21*r(),2,'#352527')
     }else if(i===28){
       rect(0,0,256,256,'#201b1d')
       line('THE',128,51,24,112,cream);line('STONEWALL',128,98,42,234,cream)
       line('INN',128,132,29,181,cream);line('53',128,191,58,136,'#ffb746')
     }else if(i===29){
       for(let x=0;x<256;x+=16){
        let g=c.createLinearGradient(x,0,x+16,0)
        g.addColorStop(0,'#492317');g.addColorStop(.065,'#815039');g.addColorStop(1,'#71462f')
        rect(x,0,16,256,g);rect(x,r()*256,16,1,'#47291a')
        rect(x,0,16,256,r()>.45?'#431b1224':'#c8a17a22')
       }
       for(let a=0;a<700;a++)rect(r()*256,r()*256,.65,1+r()*88,'#140e1246')
     }else if(i===30){
       rect(0,0,256,256,'#fff5cb');line('EXIT',128,135,107,220,'#c93425')
     }else{
       fade(0,0,256,256,'#e8d7ab','#d4c5a4')
       for(let i=0;i<5000;i++)rect(r()*256,r()*256,r()*6,r()*3,'#59453812')
       for(let i=0;i<90;i++)rect(r()*256,r()*38,1,3+r()*119,'#544c3814')
     }
     c.restore()
    }
   }
   const jobs=[mortar,prepare]
   for(let i=0;i<words.length;i+=24)jobs.push(function lettering(){paint(i,min(words.length,i+24))})
   for(let i=0;i<32;i+=4)jobs.push(function fittings(){paint(i,i+4,true)})
   phase(k,...jobs,function publish(){
     if(ready()){Object.assign(m,ready());return}
     tile.needsUpdate=true
     m.wall=new T.MeshStandardMaterial({map:wall,vertexColors:true,roughness:.86})
     m.art=new T.MeshBasicMaterial({map:tile,vertexColors:true})
     m.art.userData.noShadow=true
     cache.set(k.shared,m)
   })
   return m
 }
 function draw(k,j,lots,grade,lod){
  const detail=lod?null:window.UptownDetail(k)
  const {T,box:B,rod:R,plane:P,group:G}=k,m=lod?{}:surfaces(k),r=k.rng(4107+j)
  const M=new T.Matrix4(),V=new T.Vector3(),panel=new T.PlaneGeometry(),tone=new T.Color(),rot=new T.Euler()
  panel.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  function art(x,y,z,w,h,l,t,d,b,col=0xffffff,a=0,pitch=0){
    tone.set(col)
    for(let i=0;i<4;i++){
     panel.attributes.color.setXYZ(i,tone.r,tone.g,tone.b)
     panel.attributes.uv.setXY(i,(l+(i%2?d-2:2))/2048,1-(t+(i<2?2:b-2))/2048)
    }
    k.add(panel,m.art||iron,M.makeRotationFromEuler(rot.set(pitch,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
  }
  const tile=(q,x,y,z,w,h,a=0,col=0xffffff,pitch=0)=>art(x,y,z,w,h,q%8*256,1024+floor(q/8)*256,256,256,col,a,pitch)
  function write(label,x,y,z,w,h,a=0,col=0xffffff){
   const i=words.indexOf(String(label))
   if(i>=0){
    const inset=String(label).length===1?96:0
    art(x,y,z,w,h,i%8*256+inset,floor(i/8)*64,256-2*inset,64,col,a)
   }
  }
  function masonry(x,y,z,w,h,tint,u=0){
    if(!m.wall)return P(x,y,z,w,h,tint)
    tone.set(tint)
    for(let i=0;i<4;i++){
      panel.attributes.color.setXYZ(i,tone.r,tone.g,tone.b)
      panel.attributes.uv.setXY(i,(x+u+(i%2?.5:-.5)*w)/3.418,(y+(i<2?.5:-.5)*h)/3.419)
    }
    k.add(panel,m.wall,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  function duplexRidge(q,y){
    const depth=3.246,h=q.h-depth,p=q.p,n=p.length
    const X=p.reduce((s,t)=>s+t[0]/n,0),Z=p.reduce((s,t)=>s+t[1]/n,0)
    const up=p.map(([x,z])=>new T.Vector3(.758*x+.242*X,y+q.h,.758*z+.242*Z))
    const lo=p.map(([x,z])=>new T.Vector3(x,y+h,z))
    const g=new T.BufferGeometry(),pos=[]
    function tri(a,b,c){pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)}
    for(let j=0;j<n;j++){
      const i=(j+1)%n
      tri(lo[j],lo[i],up[i]);tri(lo[j],up[i],up[j])
      for(let a=0;a<21;a++){
        const l=lo[j].clone().lerp(lo[i],a/21),u=up[j].clone().lerp(up[i],a/21)
        R(l.x,l.y,l.z,u.x,u.y,u.z,.015,0xa7a7a3,4)
      }
    }
    tri(...up)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    k.add(g,0x979693);g.dispose()
  }
  function shell(q,y){
   const duplex=q.id===1082224&&!lod
   if(duplex)duplexRidge(q,y)
   const geo=new T.ExtrudeGeometry(new T.Shape(q.p.map(([x,z])=>new T.Vector2(x,-z))),{depth:q.h+1.311-(duplex?3.246:0),bevelEnabled:false})
   geo.rotateX(-H);geo.translate(0,y-1.311,0)
   if(lod){k.add(geo,q.tone);geo.dispose();return}
   const {position:v,normal:n,uv}=geo.attributes,colors=[],ix=[]
   const amber=new T.Color(q.tone),roof=new T.Color(q.id%2?0x827d72:0x655d53)
   const live=q.room?.active?q.f:null
   for(let i=0;i<v.count;i++){
    let x=v.getX(i),z=v.getZ(i),h=v.getY(i)-y,flat=abs(n.getY(i))>.9
    let c=flat?roof:amber,s=flat?1.02:h<0?.85:1.54
    uv.setXY(i,(flat?x:x*n.getZ(i)-z*n.getX(i))/3.418,(flat?z:h)/3.419)
    colors.push(c.r*s,c.g*s,c.b*s)
    if(i%3===0&&(!live||!live.some(f=>n.getX(i)*f.s+n.getZ(i)*f.c>.998&&abs(f.local(x,z)[1])<.005)))ix.push(i,i+1,i+2)
   }
   if(live)geo.setIndex(ix)
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   k.add(geo,m.wall||q.tone);geo.dispose()
  }
  function apron(f){
    if(!f.apron)return
    const d=f.apron+.083
    let geo=new T.PlaneGeometry(f.w-.013,d,Math.ceil(f.w/2),2)
    geo.rotateX(-H);geo.translate(0,0,d*.5)
    let v=geo.attributes.position
    for(let i=0;i<v.count;i++)v.setY(i,grade(...f.at(v.getX(i),v.getZ(i)))-.008)
    geo.computeVertexNormals()
    G(f.x,0,f.z,f.ry,()=>k.add(geo,k.shared.cityFlags||0xb1aba2))
    geo.dispose()
  }
  function arc(x,y,z,rise,W,d,c,thick=.123,count=16){
   let prev
   for(let i=0;i<=count;i++){
     let a=PI*i/count,u=cos(a)*W/2,h=sin(a)*rise
     if(prev){
      let [p,q]=prev
      B(x+.5*(p+u),y+.5*(q+h),z,hypot(p-u,q-h)+.006,thick,d,c,0,0,atan2(q-h,p-u))
     }
     prev=[u,h]
   }
  }
  function sash(x,y,w,h,c,sill,i,rich,multi=false){
   detail.glass(x,y,.069,w,h,i+Math.round(x*17+y*5),!multi&&i%2===1)
   if(multi)for(let s of S)P(x,y+s*h*.25,.091,w,.022,c)
   P(x,y,.084,w,.076,c)
   if(i%5===2||multi)P(x,y,.089,.057,h,c)
   detail.block(x,y-h*.5-.065,.204,w+.225,.144,.193,sill)
   if(rich){
    for(let s of S)B(x+s*w*.5,y,.078,.094,h,.126,c)
    detail.block(x,y+h*.5+.052,.173,w+.204,.149,.172,sill)
    P(x,y+h*.5-.105,.083,w,.146,0x312c28)
   }else P(x,y+h*.5+.036,.065,w+.172,.132,sill)
   if(i%13===0){
    B(x+.09,y-h*.316,.237,.654,.336,.408,0xb8b1a2)
    for(let v=0;v<6;v++)P(x+.09,y-h*.316-.102+v*.039,.448,.516,.018,iron)
   }
  }
  function escape(w,lo,g,n){
   const a=min(w-.5,3.46)
   for(let j=0;j<n;j++){
    let y=lo+j*g+.058
    B(0,y,.678,a,.09,1.159,iron)
    for(let d of S){
     B(d*a*.49,y+.439,.675,.032,.895,.03,iron)
     B(d*a*.49,y+.869,.675,.037,.043,1.119,iron)
     P(0,y+.466+.401*d,1.268,a,.039,iron)
     B(d*a*.42,y-.249,.644,.051,.043,1.074,iron,0,-.48)
    }
    for(let i=0;i<17;i++)P((i-8)*a/16,y+.457,1.273,.024,.854,iron)
    if(j){
     let s=j%2?1:-1
     for(let i=0;i<11;i++)B(s*(i-5)*.182,y-g*(i+.5)/11,.746,.221,.038,.46,iron)
     B(0,y-g*.5,.984,.074,hypot(g,2),.056,iron,0,0,s*atan2(2,g))
    }
   }
   for(let s of S)B(-a*.29+s*.288,lo-.349,1.329,.041,1.82,.045,iron)
   for(let j=0;j<7;j++)P(-a*.29,lo-1.18+j*.259,1.337,.594,.034,iron)
  }
  const glazing=!lod&&window.CityShopDepth?.(k)
  function display(x,z,lo,hi,w,room,fallback){
   if(!glazing?.userData.encode)return tile(fallback,x,(lo+hi)/2,z,w,hi-lo,0,0xddd6be)
   glazing.userData.encode(panel,x,lo,hi,w,room.display,room)
   k.add(panel,glazing,M.makeScale(w,hi-lo,1).setPosition(x,(hi+lo)/2,z))
  }
  function storefront(q,f,x,w,name,lo,variant=0){
   const id=q.id,alt=(q.id+variant*5)%8,fashion=j===2&&![1011153,1011145].includes(id)
   const c=palette[name]||paints[alt],cream=c===0xebe8dc||c===0xede4d6||c===0xe79d9f
   const t=cream?chalk:alt%2?iron:c,head=min(lo-.676,3.085),sign=min(.51,lo-head-.158)
   const d=min(1.161,w*.35),s=alt%3?-1:1,a=w-d-.266,dx=x+s*(w*.5-d*.5-.101)
   B(x,lo*.5-.207,.037,w-.03,lo+.3,.109,c)
   B(x,head+sign*.5,.163,w-.022,sign,.221,c)
   if(name)write(name,x,head+sign*.5,.282,min(w-.194,1+name.length*.265),sign-.084)
   else if(q.no)write(q.no,x,head+sign*.5,.284,.41,.199)
   B(x,head+sign,.205,w,.067,.295,t)
   B(x,head,.175,w,.069,.227,t)
   // A single world-space room and matching reflection run behind each bay,
   // even when a shop is subdivided by several painted timber mullions.
   const kit=/DUPLEX|SOCIAL|KETTLE|MONSTER/.test(name)?42:/ESPRESSO|GELATO|ALLIGATORS|DUNKIN|MILK BAR|BROOKIEZ/.test(name)?9:
    /MART|WOOFTOWN|DELI/.test(name)?0:/SPA|BANK/.test(name)?8:/BAYA BAR|MAMALI/.test(name)?15:undefined
   const room={seed:(id+147*variant)>>>0,j:kit,x,w,h:head,display:fashion?14:[2,5,14,3,17,18,15,11][alt],entrySide:s>0?2:1}
   if(name.includes('SPA'))room.salon=19
   if(a>.515){
    let n=max(1,round(a/1.991)),span=a/n,base=alt%2?.452:.294
    for(let i=0;i<n;i++){
     const X=x-s*(d-.017)*.5+span*(i+.5-n*.5)
     display(X,.115,base,head,span-.071,room,fashion?11+(alt+i)%4:16+(alt+i)%3)
     B(X,base,.163,span,.072,.227,t)
     if(i)B(X-span*.5,head*.5,.129,.075,head,.198,t)
     P(X,base*.5,.109,span-.182,base-.133,cream?buff:iron)
     if(i===0&&alt%2)P(X,1.573,.127,.16,.209,paper)
    }
   }
   if(alt===3||alt===5)tile(9+alt%2,dx,1.196,.132,d,2.396)
   else{
    display(dx,.132,.235,2.36,d-.062,room,9+alt%2)
    B(dx,.142,.141,d,.226,.158,t)
    P(dx,.137,.23,d-.148,.116,alt%3?gold:0x8c8983)
    P(dx,1.012,.184,d,.055,t)
    if(alt%2)write('OPEN',dx,1.535,.161,.331,.13)
   }
   if(head>2.434){
    P(dx,(head+2.356)*.5,.117,d,head-2.356,0x282729)
    write(q.no,dx,(head+2.365)*.5,.133,.396,.146)
   }
   for(let v of S){
    B(dx+v*d*.5,head*.5,.152,.093,head,.212,t)
    B(x+v*(w*.5-.073),head*.5,.126,.132,head,.288,t)
   }
   B(dx,2.366,.163,d+.02,.102,.198,t)
   B(dx+.27,1.095,.202,.035,.373,.095,gold)
   B(dx,-.004,.286,d+.181,.103,.551,0x938b82)
   if((alt%2===0||name==='KETTLE OF FISH')&&head>2.565){
    const D=.714+alt*.038
    B(x,head-.137,.16+D*.5,w-.038,.051,hypot(.28,D),c,0,atan2(.28,D))
    B(x,head-.364,.156+D,w-.046,.201,.065,c)
    P(x,head-.435,.198+D,w-.065,.015,cream?iron:chalk)
    if(name)write(name,x,head-.347,.201+D,min(w-.276,2.318),.128)
    for(let u of S)B(x+u*(w*.5-.126),head-.401,.147+D*.5,.029,.036,D,iron)
   }
   if(name&&w>4&&alt%3!==2){
    let X=x+w*.5-.311
    B(X,lo-.384,.699,.089,.342,1.158,c)
    B(X,lo-.183,.613,.081,.063,1.213,iron)
    for(let a of S)write(name,X+a*.054,lo-.384,.693,1.098,.322,H*a)
   }
   if(q.id===1082224||q.id===1082220)flag(x-w*.302,lo-.147,.311,1.112,.761)
  }
  function matcha(f,q){
   const p=q.room,x=p.u,half=p.w*.5,t=0x4c6552
   let l=x-half,r=x+half,h=p.head
   B((r+f.w*.5)*.5,h*.5,.044,f.w*.5-r,h,.089,t)
   tile(10,(r+f.w*.5)*.5,1.101,.129,f.w*.5-r-.183,2.245)
   B(0,h+.248,.167,f.w,.49,.273,t)
   write('MATCHAFUL',x,h+.247,.31,2.84,.344)
   write(87,x,2.46,.084,.396,.181)
   for(let s of S){
    B(x+half*s,h*.5,.116,.163,h,.271,t)
    B(x+s*.752,1.168,.143,.08,2.346,.115,t)
    P(x+s*.752,1.166,.204,.014,2.105,gold)
    let m=x+s*(.789+half)*.5
    B(m,.176,.152,half-.833,.235,.092,t)
    B(m,.335,.171,half-.82,.042,.195,buff)
   }
   B(-f.w*.5+.074,h*.5,.098,.144,h,.247,t)
  }
  // Folded blades and flower heads, built once into the shared foliage
  // batch. Window boxes stay local to the street construction job.
  function foliage(x,y,z,w,d,h,seed,flowers=false,amount=15){
    const rand=k.rng(61943+seed),pos=[],color=[],ix=[]
    function path(x,y,z,angle,lift,len,width,c){
      const c0=cos(angle),s0=sin(angle),dx=c0*len,dz=s0*len
      let i=pos.length/3
      pos.push(x,y,z,x+dx*.47-width*s0,y+lift*.68,z+dz*.47+width*c0,x+dx,y+lift,z+dz,
        x+dx*.4+width*s0,y+lift*.67,z+dz*.4-width*c0,x+.47*dx,y+lift*.78,z+.47*dz)
      tone.set(c)
      for(let t of [.68,.94,1.241,1.02,1.164])color.push(tone.r*t,tone.g*t,tone.b*t)
      ix.push(i,i+1,i+4,i+4,i+1,i+2,i+4,i+2,i+3,i,i+4,i+3)
    }
    for(let i=0;i<amount;i++){
      const u=x+(rand()-.5)*w,v=z+(rand()-.5)*d,hi=h*(.37+.63*rand()),a=rand()*PI*2
      for(let j=0;j<6;j++){
        const r=a+j*2.39,mul=j===0?1:(.47+.433*rand())
        const leaf=[0x3b5622,0x5d792d,0x455622,0x355627,0x243d12,0x809247][floor(rand()*6)]
        path(u,y,v,r,hi*mul,(.12+rand()*.31)*h,h*(.064+.051*rand()),leaf)
      }
      if(flowers&&rand()<.45){
        let hue=[0xe4bea2,0xffefb1,0xc53965,0xbd4a33,0xe13f57][floor(rand()*5)]
        path(u,y,v,a,hi*1.09,.014,.006,0x557832)
        for(let j=0;j<4;j++)path(u,y+hi*1.075,v,a+j*H,.014+rand()*.032,.039,.027,hue)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(ix)
    const leaf=m.leaf??=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
    k.add(g,leaf);g.dispose()
  }
  function elevation(q,f,y,i){
   const {id,h,n,tone:c}=q,{w}=f,wide=n>7,town=n<5&&q.year<1890,inn=id===1082221||id===1079183
   if(inn&&!lod)return landmark(f,q,y)
   if(id===1082224&&!lod)return duplex(f,q,i===1)
   if(id===1082220&&!lod)return kettle(f,q)
   const trim=town||wide?0xc9ad86:paints[id%8],frame=id%3===2?0xd1c5af:iron
   const lo=n===1?h-.13:min(4.416,max(3.233,h/n+.473)),floorH=(h-lo-.424)/max(n-1,1)
   const cols=max(2,round(w/(wide?2.7:town?2.299:2.408))),span=w/cols
   const wh=min(2.086,floorH*.638),ww=min(1.478,span*.567),rich=!wide
   const p=q.room
   if(p?.active&&!lod){
    masonry(0,(h+p.head)*.5,.001,w,h-p.head,c)
    masonry(0,-.64,-.004,w,1.228,c)
    if(p.left> -w*.5)masonry((p.left-w*.5)*.5,p.head*.5,0,p.left+w*.5,p.head,c)
    masonry((p.right+w*.5)*.5,p.head*.5,0,w*.5-p.right,p.head,c)
   }
   B(0,h-.18,.104,w+.036,.357,.382,trim)
   if(!lod){
    B(0,h+.032,.167,w+.109,.084,.485,frame)
    B(0,h-.404,.142,w+.043,.093,.323,trim)
    if(town||n===5)for(let i=0;i<=cols*3;i++)B((i/(cols*3)-.5)*(w-.24),h-.312,.249,.092,.243,.161,trim)
    B(0,lo-.069,.149,w+.032,.139,.292,trim)
    if(wide)for(let j=0;j<=cols;j++)B((j/cols-.5)*(w-.259),h*.5+1.691,.101,.24,h-4.154,.227,trim)
   }
   const size=lod?n:cols>8?2:4
   for(let a0=1;a0<n;a0+=size)phase(k,function upperWindows(){
   for(let j=a0;j<min(n,a0+size);j++)for(let a=0;a<cols;a++){
    const X=(a+.5-cols*.5)*span,Y=lo+(j-.517)*floorH
    if(lod)P(X,Y,.041,ww,wh,0x34414a)
    else{
      sash(X,Y,ww,wh,frame,trim,id+a+j*5,rich,town&&id%2===1)
      if(j===1&&(town&&q.year<1850||id===1010198))arc(X,Y+wh*.5+.14,.101,.281,ww+.193,.123,trim,.092,8)
      if(!lod&&(a+j+id)%29===2){
        B(X,Y-wh*.5+.068,.199,ww*.524,.226,.282,0x424839)
        foliage(X,Y-wh*.5+.154,.204,ww*.503,.126,.283,id+a+j,true,6)
      }
    }
   }
   })
   phase(k,function sidewalkFront(){
   if(lod){P(0,lo*.465,.048,w-.206,lo*.894,0x35332d);return}
   if(!wide&&!i&&n>3&&w>5.481&&(id%3!==1||id===1011173))escape(w,lo+(id===1011173?.734:0),floorH,n-1)
   if(p?.active)return matcha(f,q)
   if(f.title===null){
    const k=max(1,round(w/8.194)),step=w/k
    for(let a=0;a<k;a++){
      const x=(a+.5-k*.5)*step,W=min(1.644,step*.29)
      tile(9+id%2,x,1.364,.087,W,2.682)
      for(let s of S){
       detail.block(x+s*W*.5,1.347,.244,.122,2.698,.238,trim)
       if(step>4.81)sash(x+s*step*.299,1.758,1.161,1.791,iron,trim,id%9,true,true)
      }
      detail.block(x,2.716,.385,W+.345,.188,.383,trim)
      detail.block(x,2.837,.452,W+.412,.074,.426,trim)
      detail.hardware(x,.119,.105,W,2.479,id+a)
      P(x,2.486,.113,.422,.191,iron)
      write(q.no,x,2.486,.122,.37,.147)
      for(let v=0;v<2;v++){
        B(x,.027-v*.091,.45+v*.269,W+.22,.159,.288,0x826f59)
        detail.step(x,.125-v*.091,.601+v*.269,W+.24,.091,v?.269:.591,0x8b7864,id+v,v?.178:0)
      }
    }
   }else{
    let names=f.title.split('|'),N=max(names.length,round(w/7.814)),part=w/N
    for(let a=0;a<N;a++)storefront(q,f,(a+.5-N*.5)*part,part,names[a]||'',lo,a)
   }
   })
  }
  function flag(x,y,z,w,h,inside=false){
    if(!inside)R(x,y,z,x+.12*w,y+.364*w,z+w,.013,iron,5)
    // Six sewn bands share shaped edges as the cloth turns away from the pole.
    const point=(t,v)=>inside?[x+(t-.5)*w,y-v*h+.044*sin(t*PI*2),z+.042*sin(t*8+v)]:
      [x+.12*w*t+.138*w*sin(t*4+v*.7)+.23*v*h,y+.364*w*t-v*h-.11*w*sin(t*PI),z+w*t]
    for(let j=0;j<6;j++){
      let g=new T.BufferGeometry(),pos=[],ix=[]
      for(let q=0;q<=5;q++){
       const t=.15+.85*q/5
       pos.push(...point(t,j/6),...point(t,(j+1)/6))
       if(q){let a=q*2;ix.push(a-2,a-1,a,a-1,a+1,a,a,a-1,a-2,a,a+1,a-1)}
      }
      // Independently lit front and back cloth normals.
      const positions=[]
      for(const v of ix)positions.push(...pos.slice(v*3,v*3+3))
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      k.add(g,rainbow[j]);g.dispose()
    }
  }
  // 51 and 53 share one small sheet. Reserve the large top row for the
  // exhibit, so the lettering remains legible at arm's length.
  function stonewallMaterials(){
   if(typeof document==='undefined'){m.city={glass:0x344044,lamp:0xffdc8a,white:0xfff3cd};return}
   if(m.city)return
   if(cache.get(k.shared)?.city){m.city=cache.get(k.shared).city;return}
   let g,tex
   const random=k.rng(19690628),white='#fffdf3',ink='#18171b',hues=['#f16535','#edcb3e','#89c94e','#3fb4db','#f0557c','#d1c6de']
   function cell(x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn();g.restore()
   }
   function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function dot(x,y,w,h,c,t=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,t,0,2*PI);g.fill()}
   function frame(x,y,w,h,c,t=1){g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
   function type(s,x,y,w,font,c=white,align='center'){
     g.font=font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,w)
   }
   function grad(x,y,w,h,tones,side=false){
     const v=g.createLinearGradient(x,y,x+(side?w:0),y+(side?0:h))
     tones.forEach((c,i)=>v.addColorStop(i/(tones.length-1),c));rect(x,y,w,h,v)
   }
   function scraps(x,y,w,h,n,c='#d4d0bc'){
    for(let i=0;i<n;i++)rect(x,y+h*i/n,w*(i===n-1?.53:.82+random()*.18),.6+random(),c)
   }
   function procession(w,h,col,scale=1){
    for(let u=0;u<w;u+=(6+random()*6)*scale){
      let y=h-(20+random()*25)*scale
      if(random()<.25){
       rect(u,y-27*scale,1*scale,42*scale,col)
       rect(u-scale*13,y-33*scale,scale*26,scale*16,col)
       for(let j=0;j<3;j++)rect(u-scale*11,y-scale*(29-4*j),scale*(12+random()*8),1.9*scale,'#1914206c')
      }
      dot(u,y,4*scale,5*scale,col);dot(u,y+25*scale,7*scale,21*scale,col)
    }
   }
   const stories=[
    ['THE STONEWALL INN','51 + 53','Two stables on Christopher Street|became one bar. A doorway tied|the rooms together. You can still|see its outline in the brick.', 'CHRISTOPHER STREET'],
    ['GREENWICH VILLAGE','1837','The triangle across the street|became Christopher Park. Young|LGBTQ+ New Yorkers gathered|there to meet friends.', 'GREENWICH  /  NEW YORK'],
    ['A PLACE TO DANCE','1967','Music drew people to the Inn.|A jukebox set the rhythm for the|crowds on two dance floors.|The rooms filled after dark.', 'NIGHTS IN THE VILLAGE'],
    ['THE UPRISING','1969','Early on June 28, police raided|the Stonewall Inn. Patrons and|neighbors resisted. Protests|continued for several nights.', 'JUNE  28    /    1969'],
    ['ON THE MARCH','1970','A year later, marchers set out|from the Village for Central Park.|The annual Pride march grew|out of that first anniversary.', 'CHRISTOPHER STREET LIBERATION DAY'],
    ['THE MONUMENT','2016','Stonewall became a national|monument. Christopher Park,|the Inn and nearby streets tell|the story of the uprising.', 'STONEWALL  /  NEW YORK']
   ]
   function exhibit(i){
    cell(i*232,0,232,448,()=>{
      const [head,date,body,cap]=stories[i],c=hues[i]
      grad(0,0,232,448,['#100f10','#272328','#141316'])
      rect(5,69,3,365,c)
      type(head,14,85,209,'bold 17px Arial',c,'left')
      body.split('|').forEach((s,j)=>type(s,14,112+14*j,210,'12.3px Arial',white,'left'))
      cell(15,181,126,77,()=>{
        if(i===1){
          rect(0,0,126,77,'#f7e5c0')
          for(let j=-3;j<10;j++)for(let k=-4;k<9;k++){
            g.save();g.translate(54,47);g.rotate(-.601)
            rect(24*j,9*k,22.2,7.4,(j+k)%7?'#d69885':'#90a56e');g.restore()
          }
          dot(69,42,4,4,ink);dot(69,42,2,2,white)
        }else if(i===2){
          rect(0,0,126,77,'#b5d9e4')
          for(let j=0;j<6;j++)dot(63,39,37-j*4,37-j*4,j%2?'#121218':'#343339')
          dot(63,39,13,13,'#e3b444');dot(63,39,1.3,1.3,ink)
        }else if(i===3||i===4){
          grad(0,0,126,77,['#eee5d4','#806b6d'])
          for(let q=0;q<4;q++)rect(q*31,4+random()*8,30,62,'#19192140')
          procession(126,77,'#201c22',.79)
        }else{
          rect(0,0,126,77,i?'#c8beb2':'#945531')
          for(let j=0;j<5;j++)rect(j*27,8,14,24,ink)
          rect(0,39,126,37,i?'#5c5959':'#71341f')
          for(let j=0;j<2;j++){
            rect(7+j*61,50,29,18,ink);rect(40+j*61,47,14,29,ink);dot(47+j*61,47,7,5,ink)
          }
          for(let j=0;j<80;j++)rect(random()*126,random()*77,3,1,'#fffef350')
        }
      })
      type(cap,15,266,132,'bold 7px Arial',c,'left')
      scraps(151,183,69,51,12);scraps(151,239,67,20,5)
      frame(15,280,113,54,c)
      type(date,71,308,103,'bold 31px Georgia',c)
      scraps(141,281,80,22,5);scraps(141,309,77,26,6,c)
      grad(0,351,232,97,[c+'00',c+'40'])
      g.globalAlpha=.62
      if(i>1&&i<5)procession(232,449,c,1.12)
      else for(let j=-1;j<=8;j++){
       const hi=28+42*random()
       rect(32*j,447-hi,31,hi,c);rect(32*j-1,444-hi,33,4,c)
       for(let n=0;n<3;n++)for(let a=0;a<4;a++)rect(32*j+4+9*n,452-hi+13*a,5,9,'#17141ce0')
      }
    })
   }
   function title(){
    cell(0,0,1392,64,()=>{
      type('THE',169,20,96,'bold 18px Arial');type('STORIES OF',169,39,108,'bold 18px Arial')
      rect(114,50,111,2,white);type('STONEWALL',438,33,414,'bold 60px Arial')
      type('STONEWALL NATIONAL MONUMENT',1367,29,278,'bold 14px Arial',white,'right')
      type('NEW YORK CITY',1367,46,226,'12px Arial',white,'right')
    })
    cell(1392,0,656,448,()=>{
      grad(0,0,656,448,['#192139','#673368','#e55153'])
      for(let n=0;n<19;n++){
        const X=318+74*sin(n*.416),Y=234+53*sin(n*.538)
        g.strokeStyle=hues[n%6];g.lineWidth=9
        g.beginPath();g.ellipse(X,Y,n*24+10,n*15+3,n*.179,0,PI*2);g.stroke()
      }
      for(let j=0;j<3;j++){
        const color=['#331536','#69213d','#171327'][j]
        g.save();g.translate(-50,24*j)
        procession(798,468,color,3.22+j*.76);g.restore()
      }
      rect(0,0,656,448,'#160e2443')
      type('STONEWALL',328,200,554,'bold 84px Arial')
      type('NEW  YORK     /     JUNE  1969',328,271,424,'bold 25px Arial')
      type('CHRISTOPHER STREET',328,394,484,'bold 15px Arial')
    })
   }
   function neon(){
    cell(0,448,640,320,()=>{
      // Tubes float inside glazing. The clear areas are open to the bar.
      for(const [s,y,h] of [['The',53,59],['Stonewall',150,109],['Inn',245,73]]){
        g.font=h+'px Arial';g.textAlign='center';g.textBaseline='middle'
        g.shadowBlur=24;g.shadowColor='#fc1415';g.strokeStyle='#e01719';g.lineWidth=7
        g.strokeText(s,320,y,560);g.shadowBlur=9
        type(s,320,y,558,h+'px Arial','#ff6553')
        g.strokeStyle='#ffcdc0';g.lineWidth=1.5;g.strokeText(s,320,y,558)
      }
    })
    cell(640,448,512,144,()=>{
      grad(0,0,512,144,['#202125','#151519'])
      type('STONEWALL NATIONAL MONUMENT',256,49,438,'26px Arial')
      type('VISITOR CENTER',256,90,362,'26px Arial')
    })
    cell(640,592,512,176,()=>{
      g.shadowBlur=11;g.shadowColor='#b060f9'
      type('51 CHRISTOPHER STREET',256,42,420,'bold 19px Arial','#d8bbfb')
      type('STONEWALL',256,91,459,'45px Arial','#f1d8ff')
      type('1969     /     NEW YORK CITY',256,138,456,'20px Arial','#e4c5fd')
    })
    cell(1152,448,256,320,()=>{
      // Original monochrome house bills, masthead, hanging stencil.
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
       let X=i*85+4,Y=j*116+4,bg=[white,'#d8c6cd','#efd1b4','#dec8a6','#ceb4e6','#b2c6c8'][i+j*3]
       rect(X,Y,78,108,bg)
       type(['PRIDE','LIVE','STONEWALL','NEW YORK','THE INN','1969'][i+j*3],X+39,Y+15,69,'bold 19px Arial',ink)
       rect(X+4,Y+31,70,42,ink)
       for(let n=0;n<4;n++)dot(X+38,Y+52,18-n*4,18-n*4,n%2?ink:hues[i+j*3])
       scraps(X+5,Y+80,68,21,5,ink)
      }
      type('STONEWALL',128,261,231,'bold 36px Arial');type('NEW YORK',128,298,175,'bold 21px Arial')
    })
    cell(1408,448,352,320,()=>{
      grad(0,0,352,320,['#482513','#b47141','#5b2817','#8b4124','#9d532f'],true)
      for(let i=0;i<250;i++)rect(random()*352,0,random()*2,320,'#2a100f28')
      rect(17,15,318,292,'#d4a864');rect(22,19,308,282,'#493127')
      grad(31,28,290,264,['#5f3561','#e68764','#f2c465','#e07956','#71384a'])
      for(let i=0;i<29;i++){
       let a=PI*2*i/29
       rect(175+119*cos(a),157+102*sin(a),3,3,white)
       dot(175+90*cos(a),157+77*sin(a),8,62,'#f6efd647',a)
      }
      dot(175,157,57,57,'#391a30');dot(175,157,45,45,'#f2bb68')
      type('AMI',175,153,81,'bold 31px Arial',ink)
      for(let j=0;j<85;j++)rect(31,29+j*3.1,290,1,'#59271996')
    })
    cell(1760,448,288,320,()=>{
      grad(0,0,288,320,['#f7c963','#d61548','#55307b'])
      type('STONEWALL',144,44,258,'bold 41px Arial',ink)
      type('WALL OF SOLIDARITY',144,93,260,'bold 21px Arial')
      procession(288,326,'#251a2d',1.98)
      for(let j=0;j<6;j++)rect(0,129+6*j,288,4,hues[j])
    })
   }
   function tilework(i){
     cell(i*256,768,256,256,()=>{
      if(i===0){
        rect(0,0,256,256,'#f8f5ed')
        for(let q=0;q<3700;q++)rect(random()*256,random()*256,.25+random()*1.3,random()*2,q%4?'#7666592e':'#332e2440')
        frame(1.7,1.7,252.6,252.6,'#998e835a',2.3)
      }
      if(i===1){
        rect(0,0,256,256,'#e7dfcb')
        for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
         grad(x+1,y+1,62,62,['#c6bba8','#fffbed','#ede6d7','#cfbea9'])
         frame(x+5,y+5,54,54,'#baa88d');frame(x+8,y+8,48,48,'#fdf5d8',1.5)
         for(let j=0;j<8;j++){
           let a=j*PI/4
           dot(x+32+13*sin(a),y+32+13*cos(a),4,11,'#fffef4',-a)
           dot(x+32+12*sin(a),y+31+12*cos(a),2.4,9,'#b09d817a',-a)
         }
         dot(x+32,y+32,6,6,'#f8ebd2')
        }
      }
      if(i===2){
        grad(0,0,256,256,['#d9d6cc','#f2f2ef','#e6e5d9'])
        for(let n=0;n<1531;n++)rect(random()*256,random()*256,2+random()*11,.31+random()*2,'#6a60470f')
        for(let n=0;n<47;n++)rect(random()*256,random()*61,random()*3,9+random()*76,'#645d3d09')
        frame(1.67,1.69,252.68,252.7,'#766e5f96',2.09)
      }
      if(i===3||i===4){
        rect(0,0,256,256,i===3?'#e7d2bd':'#644a3e')
        const count=i===3?16:9,H=256/count,W=256/6
        for(let j=0;j<count;j++)for(let n=-1;n<6;n++){
          const x=(n+.5*(j%2))*W,y=j*H
          const red=i===3?111+56*random():147+41*random()
          rect(x+.82,y+.89,W-1.54,H-1.71,'rgb('+red+','+round((i===3?.43:.62)*red)+','+round((i===3?.29:.46)*red)+')')
          rect(x+.3,y+H-2,W-.9,1.1,'#5121126b')
          for(let l=0;l<28;l++)rect(x+random()*(W-3),y+random()*(H-1),.8+random()*2,.81+random()*1.31,random()>.5?'#ffce856d':'#43151a3c')
        }
      }
      if(i===5){
        grad(0,0,256,256,['#52372d','#6e5241'])
        frame(3,3,250,250,'#b8a995',1.6)
        type('National Park Service',12,21,231,'bold 15px Arial',white,'left')
        type('U.S. Department of the Interior',12,41,231,'12px Arial',white,'left')
        rect(10,55,236,2,white)
        for(const [j,s] of ['Stonewall','National','Monument'].entries())type(s,239,96+55*j,225,'bold 42px Georgia',white,'right')
      }
      if(i===6){
        // A small number of lantern halos and floor contacts share UVs.
        let r=g.createRadialGradient(128,128,2,128,128,124)
        for(let [t,col] of [[0,'#fff'],[.25,'#ffffffac'],[.57,'#ffffff43'],[1,'#ffffff00']])r.addColorStop(t,col)
        rect(0,0,256,256,r)
      }
      if(i===7){
        grad(0,0,256,256,['#331c1c','#774237','#321922'],true)
        const q=['#f6ce91','#7d4b27','#fee09e']
        frame(7,7,242,242,q[0],3);frame(12,12,232,232,q[0])
        type('HISTORIC',128,48,186,'bold 24px Georgia',q[0])
        type('STONEWALL',128,86,214,'bold 31px Georgia',q[0])
        type('INN',128,118,98,'bold 25px Georgia',q[0])
        rect(25,137,206,2,q[0])
        type('NEW YORK CITY',128,155,203,'15px Georgia',q[0])
        type('1969',128,201,190,'bold 53px Georgia',q[0])
      }
     })
   }
   const jobs=[function startSheet(){tex=k.tex(2048,1024,ctx=>{g=ctx})}]
   for(let i=0;i<6;i++)jobs.push(function wallStory(){exhibit(i)})
   jobs.push(title,neon)
   for(let i=0;i<8;i++)jobs.push(function texture(){tilework(i)})
   phase(k,...jobs,function bind(){
     if(cache.get(k.shared)?.city){m.city=cache.get(k.shared).city;return}
     tex.needsUpdate=true;tex.anisotropy=4
     const base={map:tex,vertexColors:true}
     const ink=new T.MeshBasicMaterial({...base,alphaTest:.235,side:T.DoubleSide})
     ink.userData.noShadow=true;ink.name='Stonewall · graphics'
     const lit=new T.MeshStandardMaterial({...base,roughness:.78})
     const smoke=new T.MeshBasicMaterial({...base,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.51})
     const glass=new T.MeshStandardMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.17,color:0xa9c4d1,roughness:.17})
     const lamp=new T.MeshBasicMaterial({color:0xffe6b8})
     const white=new T.MeshBasicMaterial({color:0xfffcf3})
     m.city=cache.get(k.shared).city={ink,lit,smoke,glass,lamp,white}
   })
  }
  function insert(l,t,d,b,x,y,z,w,h,col=0xffffff,a=0,pitch=0,mat=m.city?.ink){
    tone.set(col)
    for(let i=0;i<4;i++){
      panel.attributes.color.setXYZ(i,tone.r,tone.g,tone.b)
      panel.attributes.uv.setXY(i,(l+(i%2?d-1.8:1.8))/2048,1-(t+(i<2?1.8:b-1.8))/1024)
    }
    k.add(panel,mat||col,M.makeRotationFromEuler(rot.set(pitch,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
  }
  function patch(i,...v){insert(i*256,768,256,256,...v)}
  function halo(x,y,z,w,h,col,a=0,pitch=0){patch(6,x,y,z,w,h,col,a,pitch,m.city?.smoke)}
  function contact(x,z,w,d,y=.012){halo(x,y,z,w,d,0x190c0d,0,-H)}
  function person(x,y,z,yaw,role,seat=0,gaze=0){
    const e=k.frame?.().elements
    if(!e||k.parent===k.scene)return
    const list=k.parent.userData.diners??=[]
    list.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,atan2(e[8],e[10])+yaw,e[13]+y,seat,seat>0&&role!=='view',gaze,role==='diner'||role==='clerk',role])
  }
  function musicBoards(){
    if(m.city.boards||typeof document==='undefined')return
    const tex=k.tex(1024,512,c=>{
      c.textAlign='center';c.textBaseline='middle'
      const colors=['#e0a0ca','#ef8e7c','#ffeac6','#bee38c','#b1c1f0','#f19b91']
      for(let i=0;i<6;i++){
        const x=64+128*i
        c.shadowBlur=9;c.shadowColor=colors[i]
        c.fillStyle=colors[i];c.font='bold 99px Arial';c.fillText('DUPLEX'[i],x,66,112)
        c.shadowBlur=0;c.lineWidth=2;c.strokeStyle='#fffcd9'
        c.setLineDash([2,5]);c.strokeText('DUPLEX'[i],x,66,112)
        c.fillStyle='#151014';c.fillRect(x-64,129,128,127)
        c.shadowBlur=12;c.shadowColor=colors[i];c.fillStyle='#ffd99c'
        c.font='italic bold 96px Arial';c.fillText('DUPLEX'[i],x,197,108);c.shadowBlur=0
      }
      c.fillStyle='#2b2729';c.fillRect(768,0,256,178);c.fillStyle='#f3d5a4'
      for(let [s,y,w,fs] of [['KETTLE',38,208,49],['of',84,62,31],['‹ FISH ›',132,189,44]]){
       c.font=fs+'px Georgia';c.fillText(s,896,y,w)
      }
      c.fillStyle='#1c302c';c.fillRect(768,178,256,80)
      c.fillStyle='#e3e5e0';c.font='bold 31px Arial';c.fillText('DUPLEX   61',896,221,226)
      c.fillStyle='#211823';c.fillRect(0,256,1024,256)
      for(let i=0;i<108;i++){
        let t=i*2*PI/108
        c.fillStyle=colors[i%6];c.beginPath();c.arc(256+233*cos(t),384+106*sin(t),2,0,PI*2);c.fill()
      }
      c.shadowColor='#ee2e40';c.shadowBlur=10;c.fillStyle='#ffe9cc'
      c.font='italic bold 80px Arial';c.fillText('DUPLEX',256,368,414)
      c.font='bold 24px Arial';c.fillText('P I A N O   B A R',256,433,338)
      c.shadowBlur=0;c.fillStyle='#386053';c.fillRect(512,256,256,256)
      c.fillStyle='#ffeac6';c.font='italic bold 50px Georgia';c.fillText('The Duplex',640,337,232)
      c.font='bold 29px Arial';c.fillText('PIANO BAR',640,402,200);c.font='20px Arial';c.fillText('61 CHRISTOPHER',640,449,224)
      c.fillStyle='#232721';c.fillRect(768,256,256,256);c.fillStyle='#ffe6c2';c.font='bold 28px Arial'
      c.fillText('TONIGHT',896,291,212);c.font='italic bold 57px Georgia'
      c.fillText('Piano',896,364,217);c.fillText('Bar',896,425,212)
      c.font='20px Arial';c.fillText('WEST VILLAGE',896,489,209)
    })
    const mat=m.city.boards=new T.MeshBasicMaterial({map:tex,alphaTest:.318,vertexColors:true,side:T.DoubleSide})
    mat.userData.noShadow=true
  }
  function board(l,t,w,h,x,y,z,width,height,yaw=0,tilt=0){
    tone.set(0xffffff)
    for(let i=0;i<4;i++){
      panel.attributes.color.setXYZ(i,1,1,1)
      panel.attributes.uv.setXY(i,(l+(i%2?w-1.8:1.8))/1024,1-(t+(i<2?1.8:h-1.8))/512)
    }
    k.add(panel,m.city.boards||0xcba56d,M.makeRotationFromEuler(rot.set(0,yaw,tilt,'YXZ')).scale(V.set(width,height,1)).setPosition(x,y,z))
  }
  function kettle(f,q){
   const w=f.w,terra=0xd18d66,yellow=0xddcfa9,tail=0xb59b80
   // Pale peach stucco, black cellar surround and paired sconces.
   B(0,1.784,.048,w,4.151,.086,terra)
   for(let d of S){
      const x=d*2.073
      B(x,1.364,.129,1.327,2.731,.115,0x201e20)
      if(d===1){
        detail.glass(x,1.336,.204,1.217,2.494,11)
        for(let a=-4;a<=4;a++)B(x+a*.117,1.311,.236,.028,2.54,.042,iron)
        for(let t of [.264,1.366,2.495])B(x,t,.237,1.219,.059,.056,iron)
      }else{
        tile(10,x,1.251,.201,1.161,2.434)
        for(let t of S)B(x+.745*t,1.477,.184,.121,2.951,.233,tail)
        B(x,2.919,.208,1.618,.122,.283,tail)
      }
      lampAt(d*.569,2.435,.264)
    }
    function lampAt(x,y,z){
      R(x,y,z-.131,x,y,z,.019,iron)
      B(x,y-.085,z,.101,.17,.096,m.city.lamp)
      B(x,y,z,.157,.039,.138,iron)
      halo(x,y-.071,z+.066,.469,.493,0xffb042)
    }
    B(0,1.065,.123,1.272,2.168,.11,0x271c1a)
    tile(10,0,.967,.19,1.108,1.922,0,0x564335)
    board(768,0,256,178,0,2.421,.221,.675,.437)
    B(0,3.034,.603,1.432,.092,1.111,0x281b1b,0,.113)
    B(0,2.897,1.144,1.422,.236,.057,black)
    write('KETTLE OF FISH',0,2.893,1.179,1.392,.214)
    write('59',.927,2.214,.167,.284,.187)
    for(let d of S){
      R(d*.724,-.181,.817,d*.724,.747,.817,.019,iron)
      R(d*.724,.747,.817,d*.724,.773,.102,.019,iron)
      R(d*.724,.734,.118,d*.724,.351,.193,.021,iron)
    }
    tile(31,0,(q.h+3.843)/2,.103,w,q.h-3.843,0,0xf8eedb)
    for(let i=0;i<4;i++)for(let a=-1;a<=1;a++){
      const X=a*2.054,Y=5.28+i*3.154
      detail.glass(X,Y,.119,1.147,1.944,12+i*7+a,true)
      for(let d of S)B(X+d*.586,Y,.154,.093,2.027,.138,iron)
      for(let y of [Y-.965,Y+.959])B(X,y,.159,1.236,.088,.15,iron)
      B(X,Y-.993,.21,1.344,.136,.229,tail)
      P(X,Y,.181,1.076,.052,iron)
      if(i===0&&a>=0)for(let j=-4;j<=4;j++)B(X+j*.133,Y-.754,.501,.017,.304,.029,iron)
      if(i===0&&a>=0)for(let h of [.617,.93])B(X,Y-h,.49,1.281,.034,.051,iron)
    }
    B(0,q.h-.141,.226,w,.152,.329,yellow)
  }
  function duplex(f,q,side){
    const w=f.w,half=w*.5,N=side?4:7,step=w/N,plaster=0xd6cdbc,letters=0xf1e6d4
    const h=q.h-3.246,H0=5.819,cream=0xe1dccf,forest=0x274432
    function upstairs(){
      masonry(0,(h+H0)*.5,.034,w,h-H0,0xc17051)
      B(0,H0-.073,.128,w,.178,.222,0xb8ab95)
      for(let j=0;j<3;j++)for(let i=0;i<N;i++){
        const x=(i+.5-N*.5)*step,y=7.068+j*2.465,W=1.074
        detail.glass(x,y,.072,W,1.677,151+i+j*9,true)
        for(let a of S)P(x+.27*a,y,.096,.024,1.677,cream)
        for(let a of [-2,-1,0,1,2])P(x,y+a*.287,.099,W,.028,cream)
        for(let a of S)B(x+a*.542,y,.094,.061,1.745,.126,cream)
        B(x,y-.895,.139,1.256,.107,.194,plaster)
        B(x,y+.899,.122,1.312,.142,.143,plaster)
        if((j*3+i)%8===6)B(x+.039,y-.668,.258,.615,.329,.414,0xb3ad97)
      }
      B(0,h-.291,.142,w,.342,.26,plaster)
      B(0,h-.109,.268,w+.037,.124,.375,cream)
      for(let i=0;i<N*5;i++)B(((i+.5)/(N*5)-.5)*w,h-.293,.284,.133,.22,.132,plaster)
      if(side){
        for(let j=0;j<3;j++){
          const x=step*1.5,y=6.149+2.475*j
          B(x,y,.641,2.009,.098,1.166,0x74533d)
          for(let t=0;t<12;t++)B(x+(t-5.5)*.16,y+.438,1.187,.021,.825,.032,iron)
          B(x,y+.876,1.184,2.021,.046,.049,iron)
          if(j!==2)for(let t=0;t<8;t++)B(x+.884-t*.219,y+.104+.305*t,.651,.248,.045,.541,iron)
        }
      }
    }
    function arches(){
      B(0,-.496,.029,w,1.006,.133,0x7f6f62)
      B(0,4.18,.017,w,3.16,.128,plaster)
      for(let Y of [5.381,5.556])B(0,Y,.128,w,.067,.212,cream)
      for(let i=0;i<N;i++){
        const x=(i+.5-N*.5)*step,door=side&&i===2,W=1.44
        for(let s of S){
          const span=(step-W)*.5
          B(x+(W+span)*.5*s,1.303,.017,span,2.609,.131,plaster)
          B(x+.806*s,1.284,.123,.149,2.554,.123,cream)
          B(x+.807*s,2.515,.139,.21,.084,.168,cream)
        }
        arc(x,2.54,.113,.855,1.749,.131,cream,.137,12)
        const S1=new T.Shape()
        S1.moveTo(-.754,0);S1.absellipse(0,0,.754,.749,0,PI,false)
        const g=new T.ShapeGeometry(S1)
        k.add(g,0x34363a,M.makeTranslation(x,2.537,.117));g.dispose()
        for(let i=1;i<5;i++){
          const a=i*PI/5
          R(x,2.524,.146,x+.74*cos(a),2.532+.731*sin(a),.146,.021,letters,4)
        }
        B(x,2.527,.125,1.453,.084,.143,letters)
        B(x,3.341,.189,.234,.349,.149,cream)
        if(door){
          for(let s of S){
            const X=x+s*.712
            B(X,1.243,-.306,.059,2.478,.709,cream)
            B(X-s*.036,1.391,-.296,.027,1.981,.533,black)
            B(X-s*.057,1.071,-.538,.038,.194,.037,brass)
          }
          const p=q.room,len=p.gap+.17,rise=p.rise
          B(x,-.078-rise*.5,len*.5,1.496,.148,hypot(len,rise),0xb9b1a4,0,atan2(rise,len))
          B(x,.012,.067,1.462,.028,.133,0x817b74)
        }else{
          P(x,1.267,.024,W,2.504,m.city.glass)
          for(let j=0;j<=4;j++)B(x+(j-2)*W/4,1.275,.076,j%2?.027:.086,2.47,.048,letters)
          for(let j=0;j<6;j++)B(x,.341+j*.365,.071,W,.029,.043,letters)
          B(x,.131,.071,W,.277,.067,cream)
          for(let d of S)B(x+.099*d,1.112,.137,.045,.214,.037,brass)
        }
        if(i&&i<N){
          const X=x-step*.5
          B(X,2.262,.207,.119,.233,.151,black)
          R(X,2.278,.283,X,2.278,.308,.086,m.city.lamp,7)
          halo(X,2.281,.312,.601,.54,0xffb36d)
        }
        const upper=side||i>0
        if(upper){
          const t=4.493
          B(x,t,.109,.948,.955,.151,cream)
          if(side)detail.glass(x,t,.195,.839,.848,i+147,false)
          else board((i-1)*128,129,128,127,x,t,.197,.863,.866)
        }
        if(!side){
          B(x,3.601,.882,step-.037,.091,1.774,0xbab5aa,0,.087)
          R(x-.739,3.626,.119,x-.737,3.462,1.639,.017,steel,5)
          R(x-step*.5,3.461,1.768,x+step*.5,3.461,1.768,.015,steel,5)
          for(let a=-2;a<=2;a++)B(x+.452*a,3.416,1.768,.038,.061,.037,m.city.lamp)
        }
      }
      if(side){
        // The working entrance is the arch to the left of the green dome.
        const x=step*.5
        for(let j=0;j<6;j++){
          const a=(j-2.5)*.422,wide=j===0||j===5
          board(j*128,0,128,128,x+1.243*sin(a),2.607+1.179*cos(a),.267,wide?.626:.475,wide?.669:.509,0,-a)
          R(x+1.238*sin(a),2.619+1.177*cos(a),.077,x+1.238*sin(a),2.619+1.177*cos(a),.251,.027,iron,5)
        }
        const g=new T.SphereGeometry(.837,14,8,0,PI,0,H)
        k.add(g,forest,M.makeTranslation(x+step,2.587,.146));g.dispose()
        board(768,178,256,80,x+step,2.677,.99,1.113,.227)
        B(x+step-.847,1.217,.217,.151,2.164,.032,iron)
        board(768,256,256,256,x+step-.847,1.938,.249,.397,.891)
      }
    }
    const steel=0x222628
    phase(k,upstairs,arches)
    if(side&&q.room?.active)phase(k,function downstairs(){pianoBar(q.room)})
  }
  function pianoBar(p){
    const varnish=0x151319,oak=0xa66335,gold=0xc28d46,paint=0x44573c,h=p.h
    function boards(){
      // The west doors look diagonally across the entire room.
      const wedge=[[-5.085,0],[5.085,0],[5.085,-8.086],[.438,-8.086]]
      const g=new T.ShapeGeometry(new T.Shape(wedge.map(([x,z])=>new T.Vector2(x,-z))))
      g.rotateX(-H)
      const v=g.attributes.position,u=g.attributes.uv
      for(let i=0;i<u.count;i++)u.setXY(i,v.getX(i)/1.98,v.getZ(i)/2.551)
      if(!m.city.wood&&m.art){
        const map=k.tex(256,256,c=>c.drawImage(m.art.map.image,1280,1792,256,256,0,0,256,256))
        map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
        m.city.wood=new T.MeshBasicMaterial({map,color:0xd1ad8e})
      }
      k.add(g,m.city.wood||oak)
      g.index.array.reverse();g.computeVertexNormals()
      k.add(g,0x343136,M.makeTranslation(0,h,0))
      g.dispose()
      B(2.679,h*.5,-p.depth,4.888,h,.145,paint)
      B(4.916,h*.5,-p.depth*.5,.187,h,p.depth,paint)
      B(2.685,1.001,-p.depth+.088,4.852,.089,.129,oak)
      B(2.693,.471,-p.depth+.078,4.757,.938,.053,0x272228)
      for(let j=0;j<3;j++)tile(22,1.02+1.565*j,.492,-p.depth+.114,1.563,.851,0,0x664b4b)
      for(let j=0;j<4;j++){
        const z=-1.042-j*1.899,A=-5.019-z*p.slope
        B((A+4.941)*.5,h-.093,z,4.941-A,.155,.119,0x302c28)
        for(let x=A+.497;x<4.784;x+=1.621){
          R(x,h-.223,z,x,h-.107,z,.057,black,7)
          R(x,h-.244,z,x,h-.225,z,.049,m.city.lamp,6)
          halo(x,h-.239,z,.778,.799,0xe69549,0,H)
        }
      }
      for(let j=0;j<4;j++){
         const z=-1.849-1.54*j
         G(4.777,0,z,-H,()=>{
           B(0,1.641,0,1.322,2.886,.146,0x202122)
           tile(24,0,1.636,.079,1.236,1.961)
           for(let i=0;i<4;i++){
             B(0,.639+i*.492,.143,1.238,.033,.181,oak)
             B(0,.677+i*.496,.162,1.198,.013,.029,m.city.lamp)
           }
           if(j%2){
             B(0,2.614,.266,.913,.632,.106,0x151417)
             if(j===1)board(512,256,256,256,0,2.614,.331,.863,.571)
             else board(0,256,512,256,0,2.614,.331,.863,.571)
           }
           halo(0,1.485,.265,1.476,2.393,0xf6a643)
         })
      }
      B(3.494,.537,-3.879,.671,1.064,5.682,0x1e1c21)
      B(3.494,1.093,-3.879,.916,.091,5.719,oak)
      B(3.075,1.074,-3.879,.111,.084,5.741,0x743413)
      B(4.281,.522,-6.437,1.169,1.039,.531,0x231d20)
      B(4.281,1.083,-6.498,1.386,.093,.518,oak)
      R(2.977,.195,-1.164,2.977,.195,-6.453,.025,gold)
      for(let j=0;j<7;j++){
        const z=-1.434-.747*j
        B(3.482,1.158,z,.279,.033,.251,black)
        R(3.471,1.172,z,3.471,1.297,z,.045,j%2?0x9a5624:0xc3833a)
        R(3.471,1.297,z,3.471,1.309,z,.046,m.city.lamp)
        R(2.763,.014,z,2.763,.684,z,.051,black)
        R(2.763,.699,z,2.763,.767,z,.218,black,10)
        R(2.763,.016,z,2.763,.037,z,.195,iron,8)
        contact(2.763,z,1.097,.689)
        if(j!==0&&j!==4)person(2.763,0,z,H,'diner',.759)
      }
      for(let j=0;j<4;j++){
        let z=-4.673-.114*j
        R(3.641,1.143,z,3.615,1.453,z,.023,gold,7)
        R(3.563,1.414,z,3.741,1.414,z,.032,iron,7)
        R(3.613,1.439,z,3.577,1.589,z,.027,j%2?chalk:0xbe6438)
      }
      person(4.116,0,-3.57,-H,'clerk')
    }
    function keyboard(){
      G(.913,0,-5.479,PI+.068,()=>{
        const contour=[[-.804,.91],[.819,.91],[.792,.273],[.698,.037],[.473,-.094],[.229,-.306],[.16,-.79],[-.153,-.977],[-.438,-.926],[-.681,-.777],[-.817,-.548]]
        const g=new T.ExtrudeGeometry(new T.Shape(contour.map(([x,z])=>new T.Vector2(x,-z))),{depth:.291,bevelEnabled:false})
        g.rotateX(-H);g.translate(0,.668,0)
        k.add(g,varnish);g.dispose()
        const lid=new T.ShapeGeometry(new T.Shape(contour.map(([x,z])=>new T.Vector2(x,-z))))
        lid.rotateX(-H);lid.translate(0,.967,0)
        k.add(lid,0x242228);lid.dispose()
        for(let i=0;i<contour.length;i++){
          const [x,z]=contour[i],[u,v]=contour[(i+1)%contour.length]
          R(x,.971,z,u,.971,v,.012,0x643f31,5)
        }
        R(-.706,.981,.132,.629,.981,.138,.009,gold,6)
        for(let [x,z] of [[-.713,.759],[.726,.744],[-.416,-.646]]){
          B(x,.374,z,.089,.621,.088,varnish)
          B(x,.084,z,.102,.037,.103,brass)
          R(x-.043,.042,z,x+.043,.042,z,.042,brass)
        }
        B(0,.715,1.016,1.644,.083,.293,varnish)
        B(0,.917,.928,1.511,.211,.046,varnish)
        for(let i=0;i<52;i++){
          const X=(i-25.5)*.0284
          B(X,.766,1.017,.027,.024,.245,chalk)
          if(i<51&&[0,2,3,5,6].includes(i%7))B(X+.014,.792,.964,.017,.033,.138,black)
        }
        B(0,.444,1.636,.739,.106,.354,varnish)
        for(let d of S)for(let a of S)B(.32*d,.211,1.636+.124*a,.043,.433,.042,black)
        R(.778,.064,1.537,.778,1.332,1.537,.018,iron)
        R(.778,1.32,1.537,.229,1.112,1.338,.014,iron)
        R(.229,1.112,1.338,.09,1.087,1.412,.022,black)
        k.sphere(.101,1.092,1.398,.036,.035,.034,0x7c7973)
        contact(0,.099,2.963,3.944)
        person(0,0,1.636,PI,'keys',.492)
      })
      B(1.354,2.25,-7.546,2.083,1.216,.146,black)
      board(0,256,512,256,1.354,2.249,-7.463,1.997,1.136)
      halo(1.231,2.191,-7.442,3.03,1.877,0xc22468)
      for(let j=0;j<24;j++){
        let x=(j+.5)*.186+.329,y=3.326-.236*abs(sin(j*.273))
        B(x,y,-7.185,.048,.061,.055,j%3===0?0x982542:m.city.lamp)
        if(j%4===1)halo(x,y,-7.143,.751,.584,j%3?0xe77839:0x8659df)
      }
      R(.299,2.998,-5.596,3.312,2.998,-5.596,.023,black,7)
      for(let j=0;j<4;j++){
        const x=.601+.744*j
        R(x,2.772,-5.618,x,3,-5.593,.077,black,8)
        R(x,2.758,-5.621,x,2.775,-5.618,.063,m.city.lamp,8)
        halo(x,2.749,-5.502,.848,.751,j%2?0xf33c80:0xb375fb)
      }
      for(let [x,z] of [[-3.246,-.891],[-2.173,-2.455],[-1.016,-3.986]]){
        contact(x,z,1.963,1.174)
        R(x,.013,z,x,.755,z,.057,iron,6)
        R(x,.691,z,x,.759,z,.333,0x2d2827,13)
        R(x,.767,z,x,.931,z,.049,m.city.lamp,7)
        halo(x,.897,z+.046,.43,.433,0xf69939)
        for(let d of S){
          R(x+d*.184,.768,z,x+d*.184,.871,z,.042,0xe79a4c,6)
          G(x+.477*d,0,z+.163,-H*d,()=>{
            B(0,.437,0,.464,.082,.462,0x23191e)
            B(0,.728,-.214,.442,.288,.037,0x1d171b)
            for(let a of S)for(let b of S)B(a*.174,b>0?.19:.37,b*.17,.029,b>0?.391:.766,.029,iron)
            person(0,0,0,0,'diner',.472)
          })
        }
      }
    }
    phase(k,boards,keyboard)
  }
  function stableBrick(x,y,w,h){
    // Anchor the courses to real coordinates. Each fragment of either
    // side of the opening then lines up with the stretch above the lintel.
    if(w<.001||h<.001)return
    const l=x-w*.5,b=y-h*.5,u=l+w,t=b+h,d=1.337,e=1.101
    for(let i=floor(l/d);i*d<u;i++)for(let j=floor(b/e);j*e<t;j++){
      const a=max(i*d,l),c=min((i+1)*d,u),lo=max(j*e,b),hi=min((j+1)*e,t)
      if(c-a<.001||hi-lo<.001)continue
      insert(768+256*(a/d-i),768+256*(1+j-hi/e),256*(c-a)/d,256*(hi-lo)/e,(a+c)*.5,(lo+hi)*.5,.082,c-a,hi-lo,0xffffff,0,0,m.city.lit)
    }
  }
  function landmark(f,q,y){
    const inn=q.id===1082221,w=f.w,A=w/2,h=q.h,deck=inn?3.295:3.328
    const door=inn?2.943:1.535,p=q.room,win=inn?-.293:-1.446,W=inn?3.349:3.228,live=p?.active
    const L=door-.885,U=door+.885,face=inn?A:A-1.109,top=inn?2.666:2.53,bottom=inn?.911:.89
    const black=0x18171b,mort=0xe2c7b9,body=inn?0x8e3d29:0x9d5039
    function opening(){
      stableBrick((win-W*.5-A)/2,deck*.5,win-W*.5+A,deck)
      stableBrick((win+W*.5+L)/2,deck*.5,L-win-W*.5,deck)
      stableBrick(win,bottom*.5,W,bottom)
      stableBrick(win,(deck+top)/2,W,deck-top)
      stableBrick((U+face)/2,deck*.5,face-U,deck)
      stableBrick(door,(deck+2.34)*.5,1.77,deck-2.34)
      if(!inn){
        const X=A-.5545
        B(X,deck*.5,.029,1.109,deck,.119,0xc5bbb0)
        tile(10,X,1.294,.096,.915,2.588)
        B(X,2.605,.135,1.012,.125,.286,black)
        B(X-.317,1.15,.143,.126,.062,.075,0xa38351)
        write(51,X,2.327,.112,.28,.144)
        B(X,-.111,.178,1.102,.333,.316,0xbfae94)
      }
      B(0,-.546,.008,w,1.018,.136,0x9c7560)
      for(let [x,t,span] of [[(-A+face)*.5,deck-.117,face+A],[(L-A)*.5,.149,L+A],[(U+face)*.5,.149,face-U],[win,bottom-.139,W+.17]]){
        let n=round(span/.086)
        P(x,t,.086,span,.222,body)
        for(let i=0;i<=n;i++)P(x+(i/n-.5)*span,t,.089,.008,.222,mort)
        for(let s of S)P(x,t+s*.115,.091,span,.011,mort)
      }
      // Splayed brick fanlight with eight spokes and separate radial joints.
      for(let d of S){
        B(door+.863*d,1.166,.053,.128,2.332,.204,black)
        B(door+.821*d,1.176,.172,.038,2.301,.045,0x343432)
      }
      arc(door,2.329,.134,.457,1.939,.125,body,.217,24)
      arc(door,2.326,.147,.403,1.695,.171,black,.069,18)
      for(let i=0;i<=24;i++){
        let a=i*PI/24
        R(door+.882*cos(a),2.329+.409*sin(a),.201,door+1.079*cos(a),2.329+.568*sin(a),.203,.0054,mort,4)
      }
      const F=new T.Shape()
      F.moveTo(-.883,0);F.absellipse(0,0,.883,.427,0,PI,false)
      const g=new T.ShapeGeometry(F)
      k.add(g,0x0b1115,M.makeTranslation(door,2.325,.127));g.dispose()
      for(let i=1;i<8;i++){
       const a=PI*i/8
       R(door,2.329,.163,door+.842*cos(a),2.329+.417*sin(a),.159,.013,0x4c4a48,5)
      }
      B(door,2.31,.132,1.722,.096,.139,black)
      if(!live){
        for(let s of S)tile(10,door+s*.406,1.154,.129,.792,2.283)
        B(door,.023,.221,1.837,.099,.641,limestone)
      }else{
        for(let s of S){
          G(door+s*.763,0,-.34,-s*H,()=>{
            for(let d of S)B(d*.379,1.135,0,.073,2.27,.068,black)
            for(let t of [.046,.753,2.233])B(0,t,0,.69,.081,.068,black)
            B(0,.382,0,.711,.629,.063,black)
            B(0,.383,.035,.589,.51,.021,0x292a2c)
            P(0,1.487,0,.699,1.399,m.city.glass)
            if(inn){
              B(0,1.477,0,.032,1.416,.039,black)
              for(let j=0;j<3;j++)B(0,1.134+j*.358,0,.684,.026,.038,black)
              insert(1156,452,78,108,-.176,1.64,.033,.182,.25)
            }
            R(-s*.313,.889,.067,-s*.313,1.353,.067,.014,inn?gold:0xb0ad9a,7)
            for(let a of [.89,1.353])R(-s*.313,a,.032,-s*.313,a,.077,.013,iron)
          })
        }
        // Follow the surveyed sidewalk up to a flush threshold. The inner
        // end is level with the finished floor at both sites.
        const len=p.gap+.17,rise=p.rise,theta=atan2(rise,len)
        B(door,-.079-rise*.5,len*.5,1.768,.151,hypot(len,rise),inn?0xb19888:0xbbb2ac,0,theta)
        for(let z of [.051,.143,1.548])B(door,-z*rise/len,z,1.759,.011,.041,0x908474,0,theta)
      }
      for(let d of S){
        const x=door+d*1.058
        B(x,2.624,.124,.098,.294,.118,black)
        R(x,2.653,.113,x,2.787,.265,.022,iron)
        R(x,2.815,.266,x,2.857,.266,.082,black,8)
        R(x,2.716,.266,x,2.816,.266,.061,m.city.lamp,8)
        R(x,2.698,.266,x,2.716,.266,.074,iron,8)
        halo(x,2.738,.351,.37,.458,0xffac51)
      }
    }
    function showcase(){
      const Y=(top+bottom)*.5,D=top-bottom
      for(let s of S){
        B(win+s*W*.5,Y,.052,.074,D,.177,black)
        B(win,Y+s*D*.5,.047,W+.147,.082,.187,black)
      }
      B(win,bottom-.015,.091,W+.165,.097,.271,0x514846)
      P(win,Y,.121,W-.051,D-.05,m.city.glass)
      if(inn){
        // Flyers stand on the interior sill, in front of the occupied room.
        insert(0,448,640,320,win,Y+.137,-.041,2.032,.95)
        for(let i=0;i<6;i++){
          let x=win+(i-2.5)*.389
          B(x,1.197,-.024,.35,.471,.038,iron)
          insert(1156+i%3*85,452+floor(i/3)*116,78,108,x,1.198,.001,.313,.426)
        }
        const n=32
        for(let i=0;i<=n;i++){
         const x=win+(i/n-.5)*(W-.107)
         R(x,top-.044,-.118,x,2.247,-.118,.004,0x473d37,4)
         for(let j=0;j<3;j++)B(x,top-.119-j*.154,-.118,.012,.019,.016,i%3?0xecc092:m.city.lamp)
        }
        for(let i=0;i<4;i++)R(win+(i-1.5)*.483,2.44,-.059,win+(i-1.5)*.483,top-.011,-.052,.007,iron,4)
        const x=-2.924
        B(x,1.143,.075,1.166,2.286,.145,black)
        arc(x,2.258,.107,.424,1.333,.139,body,.176)
        for(let i=0;i<=13;i++){
          const t=i*PI/13
          R(x+.577*cos(t),2.257+.354*sin(t),.181,x+.753*cos(t),2.257+.511*sin(t),.185,.0056,mort,4)
        }
        R(x-.531,2.264,.15,x+.531,2.264,.15,.041,iron)
        for(let i=0;i<5;i++){
          const y=2.037-i*.396
          write('PRIDE'[i],x-.157,y,.156,.298,.35)
          P(x-.309,y,.159,.048,.129,rainbow[i])
        }
        B(x+.401,1.153,.165,.121,.394,.047,0xb29668)
        B(x,-.085,.261,1.226,.305,.611,0x958274)
        for(let j=0;j<2;j++){
         let Y=1.487+j*.661
         B(1.762,Y,.13,.385,.49,.102,iron);patch(7,1.762,Y,.187,.354,.419)
        }
        B(1.181,.489,.172,.387,.207,.181,0x237b62)
        for(let d of S){
          R(1.181+d*.12,.469,.237,1.181+d*.12,.031,.237,.018,iron)
          R(1.181+d*.12,.501,.24,1.181+d*.12,.501,.309,.044,brass,7)
          const X=door+d*.963
          R(X,-.201,1.36,X,.978,1.36,.023,brass)
          R(X,-.134,1.36,X,-.086,1.36,.119,iron)
          R(X,.949,1.36,X,.782,.765,.023,0xbf1733)
          R(X,.782,.765,X,.981,.214,.023,0xbf1733)
          k.sphere(X,.983,1.36,.044,.044,.044,brass)
        }
        G(.391,-.091,1.089,.087,()=>{
         for(let s of S)B(0,.512,s*.135,.669,1.098,.042,0x895426,0,-s*.243)
         insert(1760,448,288,320,0,.572,.169,.593,.906,0xffffff,0,-.243)
        })
      }else{
        B(win,2.746,.126,W+.093,.447,.108,black)
        insert(640,448,512,144,win,2.756,.186,W+.085,.423)
        insert(640,592,512,176,win,2.089,-.056,2.574,.671)
        B(win,1.012,-.157,W-.212,.083,.437,0x3d4140)
        for(let j=0;j<5;j++){
          const x=win+(j-2)*.643
          B(x,1.197,-.103,.196,.278,.028,0x81756b)
          insert(1156+j%3*85,452+floor(j/3)*116,78,108,x,1.197,-.081,.185,.254)
        }
        for(let j=0;j<3;j++){
          const X=win-.385+j*.328
          B(X,.326,.147,.233,.218,.097,0xa09586)
          R(X,.285,.201,X,.285,.233,.043,0xd6cfbf)
          R(X,.169,.151,X,.001,.151,.022,iron)
        }
      }
    }
    function windows(){
      const cols=inn?3:4
      if(inn)tile(31,0,(h+deck)*.5,.046,w,h-deck,0,0xfffbf2)
      else{
        for(let i=0;i<5;i++)for(let j=0;j<7;j++){
          const l=w/5,t=(h-deck)/7
          patch(2,(i-2)*l,deck+(j+.5)*t,.046,l,t,0xffffff,0,0,m.city.lit)
        }
      }
      B(0,h,.093,w+.016,.094,.197,0xefe7d3)
      B(0,h+.058,.115,w+.023,.041,.25,0xaaa398)
      B(0,deck,.084,w,.044,.14,0x9c8670)
      for(let j=0;j<cols;j++){
        const x=(j+.5-cols*.5)*w/cols,y=inn?5.063:5.711,W=inn?1.015:.988,hi=inn?1.775:1.683,low=y-hi*.5
        detail.glass(x,y,.073,W,hi,182+j+cols,false)
        for(let s of S){
          B(x+s*W*.5,y,.125,.089,hi+.117,.196,black)
          B(x,y+s*hi*.5,.126,W-.061,.071,.191,black)
        }
        for(let a=-1;a<=1;a++)P(x+W*a*.25,y,.188,a?.026:.073,hi-.028,iron)
        for(let a=1;a<5;a++)P(x,y+(a/5-.5)*hi,.192,W-.078,.031,iron)
        B(x,low-.089,.188,W+.163,.11,.356,inn?0xbca57d:0x8e9088)
        for(let s of S)R(x+s*W*.473,low-.445,.101,x+s*W*.473,low-.234,.601,.021,iron,5)
        for(let a of [-.23,.118])B(x,low+a,.59,W+.313,.026,.047,iron)
        for(let i=0;i<=13;i++){
          const X=x+(i/13-.5)*(W+.303)
          R(X,low-.22,.579,X,low+.117,.597,.0098,iron,4)
          R(X,low-.22,.58,X,low-.22,.272,.008,iron,4)
        }
        if(inn)for(let i=-3;i<=3;i++){
          const X=x+i*.166,Y=low+.065+.098*cos(i*2.8),a=.34*i+.111
          G(X,Y,.497,a,()=>flag(0,0,0,.444,.294))
          R(X,low-.17,.341,X,Y,.505,.009,iron,5)
        }
      }
      if(inn){
        for(let n=0;n<6;n++)P(0,6.421-n*.269,.305,3.237,.269,rainbow[n])
        for(let d of S){
         R(d*1.614,6.559,.313,d*(A-.381),h-.116,.098,.011,iron,4)
         R(d*1.614,4.954,.313,d*(A-.224),deck+.168,.108,.008,iron,4)
        }
      }
    }
    phase(k,opening,showcase,windows)
    if(live)phase(k,function publicRoom(){if(inn)bar(p);else visitorCenter(p)})
  }
  function visitorCenter(p){
    const D=p.depth,h=p.h,L=p.left,U=p.right,width=U-L,X=(U+L)*.5
    const white=0xfffcf3,ash=0xcbc8c3,stone=0xf5efe6,black=0x231f23
    function casing(){
      B(X,-.088,-D*.5,width,.15,D+.043,ash)
      B(X,h+.105,-D*.5,width,.147,D+.01,stone)
      // Poured terrazzo and pressed metal give way to a light slot over the
      // history panels. The aisle is open into the former rear rooms.
      const count=16,depth=D/count
      for(let i=0;i<count;i++)for(let j=0;j<4;j++){
        const x=L+(j+.5)*width/4,z=-(i+.5)*depth,lit=1-.113*(j===0||j===3)-.13*(i>9)
        const floor=i>=10?0x9c9897:j===0?0xe7e2db:j===3?0xf4e9de:0xf4f1e9
        patch(0,x,0,z,width/4,depth,floor,0,-H)
        if(i<4)patch(1,x,h,z,width/4,depth,0xfffdf8,0,H)
        else patch(0,x,h,z,width/4,depth,lit>.91?0xf7f3eb:0xe0dbd4,0,H)
      }
      for(let s of S){
        const x=s<0?L:U
        B(x+s*.046,h*.5,-D*.5,.089,h,D,stone)
        for(let j=0;j<8;j++){
          let z=-(j+.5)*D/8
          if(s>0||j===0||j>=4)patch(0,x-s*.003,h*.5,z,D/8,h,j<5?0xeae5de:0xdad4cd,-H*s)
        }
        B(x-s*.014,.056,-D*.5,.031,.105,D,0xbfbcb9)
      }
      B(X,h*.5,-D,width,h,.097,0xbab3ac)
      patch(0,X,h*.5,-D+.054,width,h,0xddd9d4)
      for(let [a,b] of [[L,-3.062],[.169,.713],[2.355,U]])
       patch(0,(a+b)*.5,h*.5,-.052,b-a,h,0xd9d1c7,PI)
      for(let [a,b] of [[0,.891],[2.534,h]])patch(0,-1.446,(a+b)*.5,-.056,3.227,b-a,0xe8e4da,PI)
      patch(0,p.u,(2.33+h)*.5,-.053,1.67,h-2.33,0xece9e5,PI)
      tile(30,p.u,2.587,-.063,.415,.183,PI)
      B(L+.469,h-.013,-10.787,.041,.026,8.662,m.city.white)
      for(let j=0;j<12;j++)for(let x of [-2.441,-.502,1.832]){
        const z=-1.438-j*2.064
        R(x,h-.022,z,x,h-.014,z,.072,m.city.white,9)
        halo(x,h-.031,z,.716,.719,white,0,H)
      }
    }
    function vestibule(){
      G(U-.017,0,-2.76,-H,()=>{
       B(0,1.568,.056,3.358,2.174,.115,black)
       // Moving daylight and silhouettes in the glass stand in for the
       // site's multi-screen display. The illustration is original.
       insert(1392,0,656,448,0,1.568,.118,3.296,2.099)
       P(0,1.568,.131,3.294,2.099,m.city.glass)
       for(let i of S)B(i*.549,1.567,.125,.011,2.096,.012,black)
       B(0,1.567,.126,3.297,.009,.011,black)
       halo(0,.012,.432,4.389,1.853,0xdf7b91,0,-H)
      })
      G(L+.021,0,-3.577,H,()=>{
        // A sealed doorway survives in the west party wall.
        B(0,1.48,-.001,3.075,2.939,.024,black)
        for(let j=0;j<2;j++)patch(3,0,.716+j*1.415,.02,1.477,1.415,0xffffff)
        arc(0,2.19,.054,.409,1.626,.078,0x87492e,.167)
        for(let j=0;j<=14;j++){
          let a=j*PI/14
          R(.721*cos(a),2.194+.335*sin(a),.1,.897*cos(a),2.194+.49*sin(a),.102,.0054,0xe5d2b4,4)
        }
        for(let s of S){
          B(s*.798,1.099,.047,.181,2.197,.081,0x9f5e3b)
          for(let n=0;n<21;n++)P(s*.799,(n+.32)*.103,.091,.18,.009,0xc99e81)
          B(s*1.216,1.467,.019,.546,2.893,.021,black)
          patch(7,s*1.215,1.584,.046,.414,.467)
        }
        P(0,1.468,.134,1.792,2.854,m.city.glass)
      })
      G(L+.052,0,-1.084,H,()=>{
        B(0,1.51,0,1.706,2.906,.078,black)
        insert(1760,448,288,320,0,1.643,.048,1.377,1.557)
      })
    }
    function stories(){
      for(let i=0;i<6;i++){
        const z=-5.952-i*1.682
        B(L+.034,1.497,z,.061,2.988,1.682,black)
        insert(i*232,0,232,448,L+.068,1.497,z,1.682,2.958,0xffffff,H)
        halo(L+.073,2.797,z,2.634,1.028,0x78634a,H)
      }
      // 1967-style selector, veneer case, grille and angled song cards.
      G(-3.261,0,-10.434,H,()=>{
       const chrome=0xccbb98,wood=0x74371e
       contact(0,0,1.619,1.451)
       B(0,.092,0,1.016,.183,.657,black)
       B(0,.59,0,1.116,.96,.741,wood)
       for(let s of S){
        B(.539*s,.669,.358,.052,1.032,.053,chrome)
        B(.554*s,.666,.083,.031,1.064,.467,chrome)
       }
       B(0,.683,.373,1.088,.969,.042,chrome)
       insert(1408,448,352,320,0,.653,.404,1.004,.826)
       B(0,1.205,.147,1.091,.196,.547,wood,0,.229)
       B(0,1.314,.162,1.111,.017,.59,chrome,0,.229)
       B(0,1.477,-.139,1.067,.326,.27,chrome,0,-.353)
       for(let j=0;j<5;j++){
         const x=(j-2)*.192
         B(x,1.482,.027,.174,.21,.026,black,0,-.353)
         insert(1156+j%3*85,452+floor(j/3)*116,78,108,x,1.482,.044,.144,.192,0xffffff,0,-.353)
       }
       for(let j=0;j<20;j++){
         const x=(j-9.5)*.047
         B(x,1.302,.275,.036,.03,.113,j%4?black:0xb52d28,0,.229)
         B(x,1.337,.112,.034,.019,.122,j%4?m.city.lamp:0x9c4025,0,.229)
       }
       B(0,1.232,.424,1.032,.042,.06,black)
       halo(0,.637,.426,1.423,1.352,0xe2682d)
      })
      person(-2.253,0,-6.961,-1.644,'view')
      person(-1.974,0,-11.383,-1.012,'photo')
      person(-2.318,0,-13.676,-1.93,'view')
    }
    function reception(){
      const desk=.646,z=-8.237
      contact(desk,z,2.312,6.079)
      G(desk,0,z,-H,()=>{
        B(0,.53,0,4.196,1.041,.729,stone)
        B(0,.524,.369,4.032,.832,.017,m.city.white)
        B(0,1.063,0,4.233,.047,.747,white)
        for(let x of [-1.316,.912]){
          B(x,1.104,-.111,.264,.028,.218,0xbcbcbc)
          B(x,1.216,-.111,.047,.201,.053,0x8c949b)
          B(x,1.392,-.087,.503,.336,.043,0x64666b,0,-.157)
          B(x,1.392,-.116,.472,.308,.011,black,0,-.157)
        }
        for(let x of [-1.911,-.308,1.737]){
          B(x,1.211,.236,.173,.216,.039,ash,0,-.084)
          insert(1156+(x<0?85:170),452,78,108,x,1.218,.264,.163,.211,0xffffff,0,-.084)
        }
        halo(0,.015,.365,5.399,1.68,0xffeed8,0,-H)
        person(-1.13,0,-.94,.04,'clerk')
        person(1.054,0,-.98,-.217,'clerk')
        person(.948,0,1.195,3.111,'browse')
      })
      G(2.712,0,z,-H,()=>{
        const cols=[0xfaa9a6,0xffc390,0xffdc9a,0xd5f597,0xa3ffe6,0x8adcf9,0xb3a2ff,0xee9fe1]
        B(0,.33,.158,4.897,.661,.316,ash)
        for(let i=0;i<8;i++){
          const x=(i-3.5)*.603
          for(let y of [1.32,2.298])patch(0,x,y,.028,.603,1.015,cols[i])
          B(x-.302,1.65,.159,.022,2.22,.296,ash)
          for(let j=0;j<5;j++){
            const y=.713+.412*j,off=x+.069*sin(i+j*7)
            if((i+j)%3>0)for(let n=0;n<3;n++){
              B(off,y+.032+n*.05,.199,.291,.046,.208,[black,0x4f424d,0x253346][(i+j+n)%3])
              B(off,y+.056+n*.05,.269,.208,.008,.077,ash)
            }else{
              k.sphere(off,y+.103,.157,.121,.097,.117,black)
              k.sphere(off,y+.027,.25,.114,.017,.119,0x171319)
            }
          }
          halo(x,1.582,.318,.751,2.867,cols[i])
        }
        for(let j=0;j<6;j++)B(0,.697+j*.412,.153,4.806,.027,.301,white)
        B(2.419,1.675,.159,.032,2.181,.311,ash)
      })
      G(U-.096,0,-13.047,-H,()=>{
        B(0,1.515,.012,3.395,2.906,.089,white)
        for(let n=0;n<8;n++)for(let j=0;j<5;j++){
         insert(1156+((n+j)%3)*85,452+((n*3+j)%2)*116,78,108,(n-3.5)*.402,.475+j*.517,.066,.341,.478)
        }
      })
    }
    function screening(){
      B(1.001,h*.5,-15.861,3.473,h,.462,ash)
      for(let j=0;j<2;j++){
        const x=j?-.022:-3.36,n=j?17:6
        for(let i=0;i<n;i++)B(x+(i-(n-1)*.5)*.092,1.485,-15.573+.057*sin(2.9*i),.129,2.965,.124,i%2?0x8a8887:0x726963,.28*sin(i*2.9))
      }
      B(1.584,1.238,-15.612,.976,2.476,.05,stone)
      B(1.227,1.013,-15.532,.182,.054,.127,iron)
      B(X,1.637,-D+.12,4.647,2.58,.094,black)
      insert(1392,0,656,448,X,1.637,-D+.176,4.511,2.455)
      halo(X,.035,-D+1.201,4.72,3.313,0xd67e77,0,-H)
      for(let i=0;i<4;i++){
        const z=-18.913-i*1.071
        for(let j=0;j<6;j++){
          const x=(j-2.5)*.56+X
          B(x,.455,z,.532,.087,.455,black)
          B(x,.693,z+.219,.528,.508,.073,0x29252a,.001,.113)
          for(let s of S)B(x+s*.212,.208,z,.036,.417,.39,black)
          contact(x,z,.957,.899)
          if((i===1&&j===4)||(i===2&&j<3)||(i===3&&j===4))person(x,0,z,PI,'view',.499)
        }
      }
      for(let s of S)for(let j=0;j<4;j++){
        let z=-17.762-j*1.879
        G((s>0?U:L)-s*.04,0,z,-s*H,()=>{
          B(0,1.617,.021,1.054,1.312,.046,black)
          insert(j%2?1760:1392,j%2?448:0,j%2?288:656,j%2?320:448,0,1.618,.051,.949,1.214)
          B(0,2.465,.137,.466,.049,.161,0xb5853e)
          halo(0,2.327,.182,1.062,.965,0xf9bf66)
        })
      }
    }
    phase(k,casing,vestibule,stories,reception,screening)
  }
  function turned(x,y,z,profile,mat,n=10){
    let pos=[],ix=[]
    for(let [radius,level] of profile){
      let j=pos.length/3
      for(let i=0;i<n;i++){
        const a=i*2*PI/n
        pos.push(x+radius*sin(a),y+level,z+radius*cos(a))
        if(j>0){
          const lo=j-n+i,next=j-n+(i+1)%n
          ix.push(lo,next,lo+n,next,next+n,lo+n)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
    k.add(g,mat);g.dispose()
  }
  function bar(p){
    const D=p.depth,A=3.914,h=p.h,oak=0x7d452c,wine=0x772a2d,bronze=0xad6a30
    function woodwork(){
      for(let j=0;j<11;j++){
        const z=-1.996-j*.79
        const x=-1.11
        contact(x,z,.917,.923)
        G(x,0,z,0,()=>{
          // Curved wood shell, padded rail and backrest around each stool.
          R(.177,.702,.133,.234,1.021,.149,.021,oak,6)
          R(.177,.702,-.133,.234,1.021,-.149,.021,oak,6)
          B(.218,.947,0,.054,.186,.325,0x5a2921,0,0,-.113)
          B(.187,.949,0,.038,.162,.286,wine,0,0,-.113)
          for(let s of S)R(.151,.036,s*.119,.12,.696,s*.112,.019,0x71412b,5)
        })
        for(let i=0;i<2;i++)B(-1.483,.488,z+(i?-.341:.341),.068,.922,.04,0x603222)
        if(j%2)R(-1.205,.178,z,-1.499,.165,z,.019,brass,6)
      }
      for(let a of [-1.483,-2.203]){
        B(a,.958,-5.981,.095,.037,8.683,0x8a4622)
        B(a,.144,-5.981,.093,.158,8.69,0x382015)
      }
      B(-1.392,1.058,-5.981,.082,.104,8.797,0x652415)
      B(-1.351,1.074,-5.981,.017,.017,8.781,0xa37744)
      for(let i=0;i<6;i++){
        let z=-2.329-i*1.463
        tile(29,-1.84,1.107,z,.882,1.463,0,0xfacbaf,-H)
        halo(-1.856,1.109,z,.713,1.03,0xf5ac5a,0,-H)
      }
      for(let z of [-3.048,-5.708,-8.368]){
        for(let a of [.151,.37,2.676,2.774,2.983]){
          const wide=a>2?.334:.271
          B(-.022,a,z,wide,a===.151?.299:.056,wide,0x683820)
          B(-.022,a+.037,z,wide+.033,.022,wide+.032,0x432315)
        }
        for(let s of S){
          P(-.022,.995,z+.105*s,.137,1.009,0x35231b,s>0?0:PI)
          P(-.022+.111*s,1.46,z,.137,1.927,0x532b23,H*s)
        }
      }
      for(let x of [-3.287,-2.417,-.013]){
        B(x,h-.106,-6.551,.227,.202,12.981,0x693421)
        B(x,h-.201,-6.55,.256,.027,12.983,0x945d38)
      }
      for(let x of [.411,.511,2.312])R(x,h-.095,-.148,x,h-.095,-D+.132,.018,iron,5)
      for(let j=0;j<7;j++){
       const z=-1.254-j*1.829
       halo(-2.321,h-.024,z,3.178,3.264,0xf9ab48,0,H)
       halo(2.232,h-.024,z,3.309,3.281,j%3?0xd94343:0x6034ba,0,H)
      }
    }
    function taproom(){
      const rand=k.rng(532974)
      const glazes=[0x796429,0x774424,0x8d4424,0x304531,0x693d25,0x876033,0x2e3d26,0x51371e]
      function bottle(x,y,z,a,j){
        const hi=.254+.09*rand(),width=.032+.012*rand()
        const shade=glazes[floor(rand()*glazes.length)]
        turned(x,y,z,[[width,0],[width,hi*.613],[.015,hi*.747],[.014,hi]],shade,6)
        R(x,y+hi-.032,z,x,y+hi+.003,z,.016,j%3?0x99523e:0xd8ae62,5)
        P(x+width*sin(a),y+.083,z+width*cos(a),width*1.38,.075+rand()*.038,[0xe6cda0,0x9f4e31,0xddd6b4,0x4a3d28][j%4],a)
      }
      for(let j=0;j<6;j++){
        const z=-2.571-j*1.33
        for(let i=0;i<11;i++){
          const Z=z+(i-5)*.115
          bottle(-3.562,1.069,Z,H,i+j)
          if(i%2===0&&j!==2)bottle(-3.677,1.536,Z-.032,H,i+j+1)
        }
        R(-3.328,2.738,z-.184,-3.328,2.571,z-.184,.028,bronze,5)
        turned(-3.328,2.394,z-.184,[[.128,0],[.081,.129],[.021,.184]],0xd7a865,8)
        R(-3.328,2.365,z-.184,-3.328,2.39,z-.184,.114,m.city.lamp,8)
        halo(-3.184,2.382,z-.184,.639,.61,0xffb858,H)
        halo(-3.431,1.732,z,1.631,2.28,0xff921f,H)
        halo(-3.431,1.493,z,.948,.784,0xffd98c,H)
      }
      for(let j=0;j<3;j++){
        let z=-5.2-j*.625
        G(-3.592,2.125,z,H,()=>{
          const col=j===1?0x913030:coal
          R(-.197,.226,.04,0,.313,.04,.012,brass);R(0,.313,.04,.197,.226,.04,.012,brass)
          R(0,.308,.04,0,.571,.04,.011,brass)
          B(0,-.051,.035,.396,.595,.046,col)
          for(let s of S)B(s*.217,.132,.034,.148,.224,.042,col,0,0,s*.43)
          insert(1152,683,256,85,0,.081,.062,.32,.126)
        })
      }
      for(let j=0;j<8;j++){
        const z=-1.587-j*.618
        const cy=h-.348
        B(-3.029,cy+.011,z,.071,.131,.581,0x462212)
        for(let i=0;i<6;i++)P(-2.99,cy,z+(i-2.5)*.081,.079,.199,rainbow[i],H)
      }
      for(let i of [1,3,4,7,9]){
        const z=-1.988-i*.79
        R(-1.626,1.112,z,-1.626,1.249,z,.046,0xbb8341,8)
        R(-1.626,1.248,z,-1.626,1.268,z,.046,m.city.lamp,8)
        R(-1.626,1.113,z,-1.626,1.124,z,.073,0x8d6f56,8)
      }
    }
    function shellAndLights(){
    // Run the bar down the west wall. Long straight grain, punched tin
    // ceiling, shaded perimeter panels and warm light behind bottles.
    B(0,-.073,-D*.5,2*A,.123,D+.011,0x4d3024)
    for(let q=0;q<5;q++)for(let d=0;d<5;d++){
      let x=(q-2)*A*.4,z=-(d+.5)*D/5
      tile(29,x,-.001,z,A*.4+.001,D/5+.001,0,0xc4a38d,-H)
      patch(1,x,h,z,A*.4,D/5,q===0?0xdd9554:q===1?0xb47249:q===2?0xaa7043:q===3?0x894932:0x803e3a,0,H)
    }
    for(let q=0;q<6;q++){
      const z=-q*D/5
      B(0,h-.07,z,2*A,.124,.091,0x322422)
    }
    for(let s of S){
      B(s*(A+.041),h*.5,-D*.5,.081,h,D,oak)
      B(s*(A-.057),1.005,-D*.5,.135,.091,D,oak)
      for(let j=0;j<7;j++){
        const z=-(j+.5)*D/7
        tile(22,s*(A-.007),h*.5,z,D/7,h,-H*s)
        if(s===1||j===0){
          G(s*(A-.026),1.813,z,-H*s,()=>{
            B(0,0,.021,.699,.863,.095,0x241918)
            if(j%3===1)insert(1760,448,288,320,0,.005,.079,.601,.765,0xe6c0a9)
            else tile(26+j%2,0,.005,.079,.601,.765,0,0xe3bda1)
            B(0,.706,.119,.264,.127,.248,0x925933)
            P(0,.637,.247,.246,.097,m.city.lamp);halo(0,.574,.252,.945,.874,0xf2963e)
          })
        }
      }
    }
    B(0,h*.5,-D,2*A,h,.125,0x351814)
    for(let i=0;i<3;i++)tile(i===1?25:21,(i-1)*2.562,h*.5,-D+.076,2.561,h)
    for(let d of S){
      B(1.517*d,1.682,-D+.245,.426,.867,.309,coal)
      for(let a of S)R(1.517*d,1.674+a*.193,-D+.392,1.517*d,1.674+a*.193,-D+.417,.159,iron,12)
      R(1.517*d,.013,-D+.245,1.517*d,1.42,-D+.245,.038,iron)
    }
    for(let [lo,hi] of [[-A,-1.943],[1.364,p.u-.809],[p.u+.809,A]])if(hi>lo)tile(21,(lo+hi)*.5,h*.5,-.076,hi-lo,h,PI)
    for(let [lo,hi] of [[0,.943],[2.636,h]])tile(21,-.29,(lo+hi)*.5,-.076,3.307,hi-lo,PI)
    B(-.29,.902,-.128,3.383,.078,.29,oak)
    tile(21,p.u,(2.32+h)*.5,-.091,1.717,h-2.32,PI)
    tile(30,p.u,2.575,-.108,.424,.207,PI)
    }
    function counter(){
    for(let i=0;i<6;i++){
      const z=-2.571-i*1.33
      tile(24,-A+.067,1.886,z,1.329,1.563,H)
      tile(21,-A+.08,.54,z,1.329,1.08,H)
      tile(22,-1.46,.511,z,1.329,.951,H)
      for(let i=0;i<4;i++)B(-A+.147,1.131+i*.372,z,.228,.055,1.329,0x653822)
      B(-A+.153,1.826,z-.644,.246,1.795,.057,0x603224)
      if(i===1||i===4){
       B(-A+.397,2.36,z,.138,.688,1.19,coal)
       tile(15,-A+.473,2.36,z,1.117,.607,H)
      }
      if(i%2===0)B(-.022,h*.5,z-.477,.207,h,.191,oak)
    }
    B(-3.672,.533,-5.977,.431,1.067,8.349,0x55382a)
    B(-1.838,.481,-5.981,.698,.961,8.658,0x482b21)
    B(-1.838,1.031,-5.981,.891,.149,8.787,oak)
    R(-1.211,.173,-1.672,-1.211,.173,-10.228,.026,brass)
    for(let i=0;i<11;i++){
      let z=-1.988-i*.79
      B(-1.785,1.134,z,.25,.042,.243,0x251b17)
      if(i%3===0)R(-1.772,1.137,z,-1.772,1.271,z,.041,0x8b6e38)
      if(i%2===0){
       R(-1.847,h-.051,z,-1.847,2.397,z,.012,iron)
       turned(-1.847,2.134,z,[[.015,.013],[.054,.107],[.082,.255],[.068,.38],[.019,.464]],m.city.lamp,9)
       R(-1.847,2.501,z,-1.847,2.627,z,.039,bronze,7)
       halo(-1.747,2.379,z,.813,1.162,0xffb758,H)
       halo(-1.847,2.379,z+.083,.838,1.156,0xffb758)
      }
      R(-1.093,.014,z,-1.093,.759,z,.047,iron,6)
      R(-1.093,.017,z,-1.093,.039,z,.185,iron,7)
      R(-1.093,.683,z,-1.093,.761,z,.213,wine)
    }
    // Draft pulls, register and old timber foot rail.
    B(-1.868,1.236,-3.321,.168,.254,.628,bronze)
    for(let j=0;j<5;j++){
      let z=-3.553+.119*j
      R(-1.868,1.297,z,-1.799,1.586,z,.023,j%2?chalk:gold,5)
      R(-1.868,1.373,z,-1.951,1.369,z,.028,iron,5)
    }
    B(-1.792,1.145,-4.756,.412,.107,.443,coal)
    B(-1.751,1.335,-4.756,.079,.315,.426,iron,0,0,-.219)
    // Matched high tables and red stools on the long wall.
    for(let v of [-4.752,-6.318]){
      R(2.975,.041,v,2.975,1.083,v,.069,iron)
      R(2.975,1.057,v,2.975,1.129,v,.446,oak,16)
      for(let d of S){
        const z=v+.56*d
        R(2.96,.005,z,2.96,.683,z,.072,iron)
        R(2.96,.683,z,2.96,.766,z,.212,wine)
      }
      for(let i=0;i<3;i++)R(2.916+i*.09,1.116,v,2.916+i*.09,1.258+(.03*i),v,.041,0xfcd990)
    }
    }
    function billiards(){
    G(.807,0,-9.18,0,()=>{
      for(let s of S)for(let d of S)B(.48*s,.414,1.098*d,.161,.827,.161,oak)
      B(0,.773,0,1.357,.182,2.637,0x552d22)
      contact(0,0,2.934,4.219)
      B(0,.874,0,1.271,.036,2.551,0xb1192a)
      patch(0,0,.894,0,1.203,2.454,0xbc1c33,0,-H)
      halo(0,.896,0,1.752,3.368,0xfa6e4c,0,-H)
      for(let s of S){
        B(s*.645,.914,0,.081,.079,2.512,oak)
        B(0,.914,s*1.272,1.221,.079,.079,oak)
        for(let d of [-1,0,1])R(s*.602,.901,1.192*d,s*.602,.957,1.192*d,.057,coal,10)
        for(let j of [-3,-2,-1,1,2,3])R(s*.643,.953,j*.286,s*.643,.958,j*.286,.0092,brass,6)
      }
      const balls=[
        [.243,.839,0xfaf3dd],[-.356,.136,0x983d20],[.148,.337,0x384d93],[-.066,-.864,0xe9ae1f],
        [-.418,.483,0xe9c23b],[.092,-.317,0x171722],[.377,-.65,0x105238],[-.117,-.185,0xe42d35],
        [.178,-.535,0xd78a30],[-.153,-.441,0x4046ae],[.351,.247,0x95412a]]
      balls.forEach(([a,b,c],i)=>{
        contact(a,b,.119,.121,.898)
        k.sphere(a,.928,b,.031,.031,.031,c)
        if(i>5)R(a,.922,b,a,.933,b,.0318,0xf8eed5,9)
      })
      R(.516,.933,.914,-.081,.966,-.434,.008,0xe3bc76,6)
      R(.516,.933,.914,.336,.943,.506,.013,0x3f281e,6)
      for(let z of [-.667,.672]){
        R(0,2.424,z,0,h,z,.016,bronze)
        R(0,2.417,z,0,2.518,z,.037,bronze)
        turned(0,2.216,z,[[.221,.016],[.214,.058],[.087,.163],[.04,.219]],0x255047,14)
        R(0,2.225,z,0,2.243,z,.211,m.city.lamp,14)
        halo(0,2.2,z+.23,.871,.548,0xffcb84)
        halo(0,2.2,z-.231,.871,.548,0xffcb84,PI)
      }
      R(0,2.479,-.709,0,2.479,.707,.018,bronze,8)
    })
    const a=-2.744
    R(a,h-.207,-.226,a,h-.207,-10.657,.009,iron,4)
    for(let i=0;i<32;i++){
      const z=-.417-.321*i
      G(a,h-.219,z,H,()=>flag(0,0,0,.314,.167,true))
    }
    for(let s of S)for(let i=0;i<27;i++){
      let u=i/26
      B(s*3.35,h-.202-.139*abs(sin(u*2*PI)),-.216-12.693*u,.042,.046,.038,i%2?0xf52f31:0xff803c)
    }
    }
    function patrons(){
    for(let z of [-5.118,-8.69])person(-2.466,0,z,H,'clerk')
    for(let i of [1,3,4,7,9])person(-1.093,0,-1.988-i*.79,-H,'diner',.752)
    for(let z of [-4.752,-6.318])for(let s of S)person(2.96,0,z+s*.56,s>0?PI:0,'diner',.764)
    person(-.418,0,-9.763,H,'view')
    }
    phase(k,shellAndLights,counter,woodwork,taproom,billiards,patrons)
  }
  function park(f){
    const steel=0x1e2524,green=0x233729
    function position(u,v,t,fn,dy=0){
      const [x,z]=f.at(u,v)
      G(x,grade(x,z)+dy,z,f.ry+t,fn)
    }
    function paving(){
      // Boundary from the city's interior-path polygon. Intersect it with
      // the same height triangles as the base path, so the bricks never
      // disappear into a sloping corner or float clear of the curb.
      const geo=new T.ShapeGeometry(new T.Shape(plaza.map(([u,v])=>new T.Vector2(u,-v))))
      const p=geo.attributes.position,ix=geo.index.array
      const pos=[],uv=[],idx=[]
      function submit(ring){
        if(ring.length<3)return
        const n=pos.length/3
        for(let [x,z] of ring){
          const [u,v]=f.local(x,z)
          pos.push(x,grade(x,z)+.012,z)
          uv.push((u+28.27)/1.269,(v-16.03)/.994)
        }
        for(let j=1;j+1<ring.length;j++)idx.push(n,n+j,n+j+1)
      }
      for(let j=0;j<ix.length;j+=3){
        const tri=[ix[j],ix[j+1],ix[j+2]].map(i=>f.at(p.getX(i),-p.getY(i)))
        if(grade.polygon)grade.polygon(tri,submit)
        else submit(tri)
      }
      geo.dispose()
      if(!m.city.pavers&&m.city.ink){
        const tex=k.tex(256,256,c=>c.drawImage(m.city.ink.map.image,1024,768,256,256,0,0,256,256))
        tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
        m.city.pavers=new T.MeshStandardMaterial({map:tex,roughness:.954,color:0xffe6d9})
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
      k.add(g,m.city.pavers||0x914c36);g.dispose()
    }
    function pales(a,b,outer){
      const e=edge([f.at(...a),f.at(...b)],0),N=Math.ceil(e.w/2.234)
      for(let n=0;n<N;n++){
        const span=e.w/N,[x,z]=e.at(span*(n+.5-N*.5),0)
        G(x,grade(x,z),z,e.ry,()=>{
          B(0,outer?-.031:-.138,0,span,outer?.384:.312,outer?.219:.107,outer?0x827970:0x675b5b)
          const top=outer?1.606:.823,hi=outer?1.466:.809,count=Math.ceil(span/(outer?.139:.117))
          for(let i=0;i<count;i++){
            const u=(i+.5-count*.5)*span/count
            for(let t of [0,PI])P(u,top-hi*.5,0,.024,hi,steel,t)
            if(outer&&i%2===0){
              for(let t of [0,PI])P(u,top+.018,0,.043,.043,0x171d1e,t,0,PI/4)
            }
          }
          for(let a of (outer?[.254,1.306,1.454]:[.12,.721]))B(0,a,0,span,.036,.041,steel)
          B(span*.5,top*.5,0,.056,top+.038,.054,steel)
          if(outer)B(span*.5,top-.072,0,.085,.059,.082,steel)
        })
      }
    }
    function gate(A,B1,main){
      const e=edge([f.at(...A),f.at(...B1)],0),x=e.x,z=e.z,h=main?2.347:2.102,W=e.w,a=W*.5
      const rise=main?.879:.589
      G(x,grade(x,z),z,e.ry,()=>{
        for(let d of S){
          const X=d*a
          B(X,-.037,0,.357,.405,.352,0x827d76)
          for(let s of S)for(let v of S)B(X+.106*s,h*.5,.108*v,.041,h,.038,steel)
          for(let Y of [.216,h-.395,h-.153,h+.022])B(X,Y,0,.304,.067,.317,steel)
          for(let i=0;i<9;i++){
            const t=.278+.178*i
            R(X-.107,t,.1,X+.107,t+.184,.1,.009,steel,4)
            R(X-.107,t,-.1,X+.107,t+.184,-.1,.009,steel,4)
          }
          for(let v of S){
            const j=h-.269
            for(let i=0;i<8;i++){
              let t=PI*i/4,T=t+PI/4
              R(X+.076*cos(t),j+.063*sin(t),v*.107,X+.076*cos(T),j+.063*sin(T),v*.107,.012,steel,5)
            }
          }
          turned(X,h+.045,0,[[.073,0],[.041,.082],[.073,.136],[.031,.182],[0,.227]],steel,7)
        }
        function sample(u){return h+rise*(1-u*u/(a*a))}
        for(let i=0;i<26;i++){
          const u=(i/26-.5)*W,U=((i+1)/26-.5)*W,Y=sample(u),H1=sample(U)
          for(let d of [-.129,.024])R(u,Y+d,0,U,H1+d,0,.021,steel,6)
          R(u,Y-.117,0,U,H1+.015,0,.011,steel,4)
          if(i%2===0)R(u,Y+.014,0,U,H1-.115,0,.011,steel,4)
        }
        for(let i=-3;i<=3;i++){
          const u=W*i/7.32,Y=sample(u)
          G(u,Y,0,.235*sin(1.6*i),()=>{
            R(0,0,0,0,.422,.047,.01,steel,5)
            flag(.163,.417,.046,.426,.254,true)
          })
        }
        for(let d of S){
          G(d*(a+.977),1.155,main?.362:-.209,d<0?0:PI,()=>{
            B(0,0,0,.877,.739,.072,0x493532)
            for(let s of S)R(s*.284,-1.359,0,s*.284,-.361,0,.023,steel,6)
            patch(5,0,0,.042,.862,.726)
            patch(5,0,0,-.042,.862,.726,0xffffff,PI)
          })
        }
      })
    }
    function bench(x,z,a,n){
      position(x,z,a,()=>{
        const wood=0x364839
        for(let i=0;i<7;i++)B(0,.424-.031*sin(i*PI/6),(i-3)*.068,2.247,.038,.059,wood,0,.135*cos(i*PI/6))
        for(let i=0;i<3;i++)B(0,.557+i*.159,-.247-i*.038,2.247,.102,.038,wood,0,-.225)
        B(0,.963,-.342,2.238,.051,.049,wood,0,-.195)
        for(let s of S){
          const X=s*.944
          for(let d of S){
            R(X,.01,d*.216,X,.258,d*.102,.022,steel,6)
            R(X,.258,d*.102,X,.37,d*.199,.022,steel,6)
            B(X,.012,d*.216,.096,.062,.079,steel)
          }
          R(X,.369,-.215,X,.359,.231,.025,steel)
          R(X,.348,-.239,X,.98,-.382,.021,steel)
          for(let j=0;j<9;j++){
            const t=j*PI/9,T=t+PI/9
            R(X,.373+.32*sin(t),-.023+.217*cos(t),X,.373+.32*sin(T),-.023+.217*cos(T),.019,steel,6)
          }
        }
        contact(0,.04,2.863,1.322,.032)
        if(n===0||n===1||n===5||n===7)person(n===0?-.488:.246,.012,0,n===0?.117:-.143,n%2?'reader':'view',.427)
        if(n===5)person(-.558,.012,0,.095,'view',.427)
      })
    }
    function lamp(x,z){
      position(x,z,0,()=>{
        turned(0,-.168,0,[[.218,0],[.218,.228],[.152,.246],[.133,.883],[.082,.982],[.062,2.785],[.11,2.885],[.211,2.978]],steel)
        turned(0,2.796,0,[[.095,0],[.146,.129],[.149,.334],[.073,.452]],0xe7e1cc,8)
        for(let j=0;j<6;j++){
          const t=PI*j/3
          R(.094*sin(t),2.803,.094*cos(t),.179*sin(t),3.108,.179*cos(t),.014,steel,5)
        }
        turned(0,3.11,0,[[.229,0],[.211,.056],[.125,.077],[.082,.163],[.023,.178],[0,.261]],steel)
      })
    }
    function bin(x,z){
      position(x,z,0,()=>{
       turned(0,0,0,[[.202,0],[.236,.096],[.259,.762],[.272,.817],[.198,.824],[.189,.754]],0x1a211e,14)
       R(0,.691,0,0,.701,0,.211,0x0e1514,14)
       for(let j=0;j<14;j++){
        const a=j*PI/7
        R(.223*sin(a),.074,.223*cos(a),.269*sin(a),.79,.269*cos(a),.011,0x364637,5)
       }
       contact(0,0,.952,1.011,.027)
      })
    }
    function planting(u,v,w,d,h,n,mulch){
      position(u,v,0,()=>{
       if(mulch){
         // Low masses below the planting, behind the visible fence.
         const bush=new T.IcosahedronGeometry(1,1)
         const p=bush.attributes.position
         for(let i=0;i<p.count;i++){
           const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.163*sin(x*17.52+z*23.764+n)
           p.setXYZ(i,x*f,y*f,z*f)
         }
         bush.computeVertexNormals()
         for(let j=-1;j<=1;j++)k.add(bush,[0x273e1c,0x384b23,0x2c3a1a][j+1],M.makeScale(w*.274,h*(.294+.048*j),d*.41).setPosition(j*w*.264,.127,.063*sin(n+j)))
         bush.dispose()
       }
       foliage(0,mulch?h*.168:0,0,w,d,h*(mulch?.842:1),n*197,true,mulch?23:15)
      },-.173)
    }
    // Small-scale studies of the two monuments. The pale figures are
    // fixed casts. The bench angles and body contacts are independent of
    // the live seated population.
    function figure(mode,side){
      const seated=mode==='bench',general=mode==='memorial'
      const col=general?0x416359:0xf6f5ee,shade=general?0x304e45:0xdddcd2
      function form(rows,color=col,n=10){
        const pos=[],ix=[]
        for(let [y,x,z,rx,rz] of rows){
          const j=pos.length/3
          for(let i=0;i<n;i++){
            const a=i*2*PI/n
            const k=1+.025*sin(a*3+j*.313)
            pos.push(x+rx*sin(a)*k,y,z+rz*cos(a)*k)
            if(j){
              let l=j-n+i,r=j-n+(i+1)%n
              ix.push(l,r,l+n,r,r+n,l+n)
            }
          }
        }
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
        k.add(g,color);g.dispose()
      }
      function limb(a,b,r,s,material=col){
        const start=new T.Vector3(...a),axis=new T.Vector3(...b).sub(start),len=axis.length()
        axis.normalize()
        const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis)
        const g=new T.CylinderGeometry(s,r,len,8,1,false)
        g.applyQuaternion(rotation)
        g.translate(...start.addScaledVector(axis,len*.5).toArray())
        k.add(g,material);g.dispose()
      }
      const hip=seated?.519:general?1.041:.915,pitch=seated?-.028:side*.012
      const shoulder=hip+(general?.682:seated?.532:.571)
      const front=seated?.021:-.011
      form([[hip-.072,0,0,.069,.071],[hip-.031,0,0,.166,.117],[hip+.127,.012,0,.159,.123],
       [hip+.204,0,.018,.157,.107],[shoulder-.139,pitch,front,.224,.142],
       [shoulder-.027,pitch,front,.221,.109],[shoulder+.045,pitch,front,.117,.095],[shoulder+.064,pitch,front,.031,.056]])
      if(general){
        form([[.668,0,0,.242,.177],[.708,0,0,.248,.176],[1.099,0,0,.177,.126],[1.174,0,0,.158,.113]],col,12)
        for(let i=-2;i<=2;i++){
          R(i*.073,.689,.139-.011*i*i,i*.033,1.079,.126-.007*i*i,.011,shade,5)
          R(-.054,1.324+i*.079,.129,-.054,1.324+i*.079,.149,.018,shade,7)
        }
        for(let d of S)limb([d*.146,1.641,.078],[d*.03,1.381,.119],.046,.011,shade)
        R(-.197,1.134,.016,-.364,.332,-.131,.014,shade,6)
      }
      if(!seated)form([[hip+.084,0,.004,.159,.12],[hip+.116,.002,.014,.167,.126],[hip+.138,.002,.012,.159,.119]],shade)
      if(!general){
        // Rolled hems and a turned collar distinguish the two shirts.
        const hem=hip+(side===1?.045:.118)
        form([[hem-.022,0,.004,.185,.133],[hem,0,.014,.189,.142],[hem+.032,.002,.012,.176,.131]],shade,12)
        for(let d of S){
          limb([pitch+d*.083,shoulder+.033,.057],[pitch+d*.077,shoulder-.078,.139],.042,.016,shade)
          R(pitch+d*.173,hip+.089,.054,pitch+d*.157,hip+.184,.06,.008,shade,5)
        }
        if(!seated&&side<0)for(let j=0;j<4;j++)R(.005,hip+.197+.079*j,.148,.005,hip+.197+.079*j,.159,.009,shade,6)
        if(!seated&&side>0){
          limb([-.136,shoulder+.026,-.058],[.134,shoulder+.026,-.058],.074,.076,shade)
          form([[shoulder-.14,0,-.094,.059,.048],[shoulder-.044,0,-.091,.153,.095],[shoulder+.055,0,-.074,.131,.064]],shade)
        }
      }
      const head=shoulder+.204,turn=general?.06:side*(seated?-.516:.174)
      limb([pitch,shoulder-.044,front],[pitch,head,.027],.072,.059)
      G(pitch,head,front+.033,turn,()=>{
        form([[-.128,0,.034,.034,.037],[-.094,0,.028,.069,.061],[-.027,0,.009,.078,.092],[.048,0,.006,.084,.097],[.096,0,-.006,.069,.078],[.126,0,-.019,.003,.006]])
        form([[-.041,0,.09,.02,.011],[-.026,0,.103,.017,.022],[.027,0,.097,.006,.007]],col,6)
        for(let d of S){
          R(.074*d,-.033,.006,.083*d,.008,.013,.017,shade,6)
          R(.011*d,.011,.095,.06*d,.014,.069,.009,shade,5)
          R(.016*d,.002,.096,.044*d,.002,.089,.004,shade,5)
        }
        R(-.024,-.063,.089,.025,-.062,.089,.004,shade,5)
        if(general){
          turned(0,.065,0,[[.177,0],[.181,.017],[.102,.026],[.086,.123],[.033,.133],[0,.134]],shade,13)
          limb([-.041,-.061,.093],[.039,-.061,.093],.014,.015,shade)
        }else{
          form([[seated?-.219:-.06,0,-.061,.063,.043],[seated?-.123:.012,0,-.049,.095,.077],
            [.068,0,-.023,.099,.104],[.113,.011,.004,.079,.091],[.142,0,-.03,.003,.009]],shade)
          if(seated)for(let d of S)limb([d*.081,.046,-.016],[d*.111,-.222,.032],.044,.029,shade)
        }
      })
      for(let d of S){
        const knee=[d*.12+(seated?side*.07:side*.026),seated?.523:general?.566:.489,seated?.417:.044+d*side*.072]
        const ankle=[d*(seated?.102:.166)+(seated?side*.123:side*.028),.096,seated?.467+d*.088:.051+d*side*.183]
        limb([d*.097,hip,.001],knee,.102,.081)
        const calf=knee.map((v,i)=>v*.61+ankle[i]*.39)
        limb(knee,calf,.081,.079)
        limb(calf,ankle,.079,.06)
        limb(ankle,ankle.map((v,i)=>v*.875+knee[i]*.125),.071,.072,shade)
        k.sphere(...knee,.072,.081,.073,col)
        k.sphere(ankle[0],.061,ankle[2]+.06,.069,.054,.134,col)
        k.sphere(ankle[0],.034,ankle[2]+.062,.071,.022,.133,shade)
        if(general)limb(ankle,[ankle[0]*.85,.478,ankle[2]*.71],.061,.092,shade)
        let elbow=[d*.255,shoulder-.271,.043],hand=[d*.236,hip+.018,.131]
        if(seated){
          elbow=[d*.221,hip+.252,.219]
          hand=[d*.119-side*.094,hip+.105,.349]
          if(d!==side&&side>0){
            elbow=[-.236,hip+.39,.138]
            hand=[-.421,shoulder+.038,.103]
          }
        }else if(!general&&side<0&&d>0){
          elbow=[.252,shoulder-.011,.342]
          hand=[.312,shoulder+.013,.686]
        }else if(!general&&side>0){
          elbow=[d*.264,hip+.291,.094]
          hand=[d*.113,hip+.17,.143]
        }else if(general&&d<0){
          elbow=[d*.294,hip+.278,-.049]
          hand=[d*.183,hip+.067,.069]
        }
        const arm=[pitch+d*.174,shoulder-.033,front]
        limb(arm,elbow,.079,.059)
        if(!seated&&side<0)limb(arm.map((v,i)=>v*.354+elbow[i]*.646),elbow,.072,.068,shade)
        if(!general&&side>0)limb(elbow,hand.map((v,i)=>v*.881+elbow[i]*.119),.062,.054)
        limb(elbow,hand,.055,.039)
        k.sphere(...elbow,.055,.057,.056,col)
        k.sphere(...hand,.045,.066,.045,shade)
        for(let j=-1;j<=1;j++)R(hand[0]-.022*d,hand[1]-.031,hand[2]+j*.018,hand[0]-.02*d,hand[1]-.084,hand[2]+j*.018,.011,shade,4)
      }
      if(!general)contact(0,seated?.341:0,.824,.78,.031)
    }
    function artwork(){
      position(stoneSites[0][0],stoneSites[0][1],1.356,()=>figure('standing',-1),.012)
      position(stoneSites[1][0],stoneSites[1][1],-1.368,()=>figure('standing',1),.012)
      for(let d of S)position(-23.026+d*.313,18.166,-d*.154,()=>figure('bench',d),.012)
      position(-23.224,17.211,0,()=>{
        B(0,.553,0,.059,1.364,.058,steel)
        B(0,1.335,0,.657,.757,.069,green)
        const label=m.city.statue??=new T.MeshBasicMaterial({map:k.tex(192,224,c=>{
          c.fillStyle='#344637';c.fillRect(0,0,192,224);c.textAlign='center';c.fillStyle='#f1e9d0'
          c.font='bold 22px Georgia';c.fillText('GAY LIBERATION',96,48,172)
          c.font='18px Georgia';c.fillText('George Segal',96,86,157);c.fillText('1992',96,136)
          c.font='14px Arial';c.fillText('CHRISTOPHER PARK',96,194,168)
          c.strokeStyle='#dfdfc5';c.strokeRect(5,5,182,214)
        })})
        P(0,1.341,.039,.602,.687,label)
      })
    }
    function monument(){
      position(2.832,17.066,-.348,()=>{
        B(0,.034,0,1.382,.35,1.178,0x8a7d71)
        B(0,.874,0,1.267,1.349,1.038,0xbaa992)
        B(0,1.557,0,.977,.051,.831,0x37564a)
        // Raised lettering on the plinth.
        const tex=m.city.memorial??=new T.MeshBasicMaterial({map:k.tex(256,112,c=>{
          c.textAlign='center';c.fillStyle='#352c23'
          c.font='bold 14px Georgia';c.fillText('GENERAL PHILIP HENRY',128,26,219)
          c.font='bold 39px Georgia';c.fillText('SHERIDAN',128,69,238)
          c.font='14px Georgia';c.fillText('1831    —    1888',128,98,180)
        }),alphaTest:.312})
        P(0,1.173,.524,1.131,.458,tex)
        G(0,1.577,0,0,()=>figure('memorial',1))
      },-.127)
      position(-13.322,19.632,0,()=>{
       B(0,.128,0,.743,.639,.747,0x827969)
       turned(0,.398,0,[[.169,0],[.132,.272],[.076,.346],[.039,8.713],[.011,8.739]],0xbfb7aa)
       R(.089,.172,0,.048,9.039,0,.006,steel,4)
       k.sphere(0,9.117,0,.082,.082,.082,gold)
       flag(.701,8.979,0,2.151,1.147,true)
      },-.133)
    }
    const jobs=[paving]
    for(let [i,collection] of [gates,borders].entries())for(let row of collection)
      for(let j=1;j<row.length;j++)jobs.push(function ironwork(){pales(row[j-1],row[j],!i)})
    jobs.push(function westernGate(){gate(gates[0][0],gates[1].at(-1),true)},function northGate(){gate(gates[0].at(-1),gates[1][0],false)})
    for(let [i,x] of northSeats.entries())jobs.push(function seatNorth(){bench(x,18.146,0,i)})
    for(let [i,a] of southSeats.entries())jobs.push(function seatSouth(){bench(...a,i+4)})
    jobs.push(function fixtures(){
      for(let v of [[-32.933,18.101],[-30.682,25.656],[-16.161,17.743],[-37.07,19.498]])lamp(...v)
      for(let v of litterBins)bin(...v)
      position(-31.473,19.13,0,()=>{
        person(0,.012,0,1.59,'photo')
        person(-.849,.012,.14,1.425,'view')
      })
    },artwork,monument)
    const beds=[
      [-39.191,16.92,4.264,1.62,.967],[-39.47,19.013,3.218,.84,.842],
      [-35.79,17.479,3.122,2.226,1.072],[-32.721,16.824,3.219,1.533,.877],
      [-29.854,16.711,2.864,1.145,.971],[-26.78,16.647,3.167,1.146,.819],
      [-23.172,16.684,3.23,1.277,.728],[-37.673,24.449,2.899,1.054,.872],
      [-36.676,26.663,3.143,2.406,.912],[-33.532,25.528,2.783,2.066,.958],
      [-32.653,27.552,3.419,1.218,.59],[-29.854,26.617,3.241,1.495,.865],
      [-26.307,25.98,3.446,1.258,.734],[-22.866,25.339,3.222,1.076,.793],
      [-19.569,24.533,3.124,1.036,.683],[-16.83,23.847,2.014,.963,.883],
      [-16.091,16.693,2.148,1.212,.8],[-14.584,18.382,1.714,2.627,.989],
      [-14.422,21.664,2.026,2.824,1.101],[-12.217,20.683,3.462,3.382,1.063],
      [-10.857,16.854,4.811,1.481,.982],[-8.969,20.066,4.017,2.317,.814],
      [-5.989,17.499,3.99,2.702,1.239],[-2.475,18.632,2.808,2.484,.919],
      [.727,17.429,2.459,2.462,1.018],[2.798,18.247,3.92,.847,.703],
      [5.252,17.012,2.452,1.734,.952],[8.663,16.714,3.816,1.616,.871],
      [12.151,16.496,3.744,1.297,.746],[15.007,16.109,2.144,.635,.598]
    ]
    for(let i=0;i<beds.length;i+=3)jobs.push(function bedsAndFlowers(){
      for(let j=i;j<min(i+3,beds.length);j++)planting(...beds[j],j+1,true)
    })
    phase(k,...jobs)
  }
  if(!lod&&j===0)phase(k,stonewallMaterials,musicBoards)
  phase(k,...lots.map(q=>function building(){
   const f=q.f[0],y=q.room?.active?q.room.y:f?grade(f.x,f.z):grade(...q.p[0])
   shell(q,y)
   if(lod===2)return
   phase(k,...q.f.map((face,i)=>function street(){
     G(face.x,y,face.z,face.ry,()=>elevation(q,face,y,i))
     if(!lod)phase(k,function pavement(){apron(face)})
   }))
   if(!lod&&q.room?.active&&!q.room.manual&&k.portals?.build)phase(k,function tenant(){k.portals.build({room:q.room})})
   if(!lod&&f&&q.n>2&&q.id!==1082224)phase(k,function parapet(){
    const [x,z]=f.at(-.211*f.w,-2.831)
    B(x,y+q.h+.421,z,.812,1.041,.682,q.tone,f.ry)
    B(x,y+q.h+.962,z,.919,.122,.796,0x8f7b67,f.ry)
   })
  }))
  if(!lod&&j===0)phase(k,function landscape(){park(lots.find(o=>o.id===1082221).f[0])})
  phase(k,function release(){panel.dispose()})
 }
 for(let j=0;j<sites.length;j++)register(j)
})()
