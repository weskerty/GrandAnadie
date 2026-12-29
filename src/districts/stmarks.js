'use strict'
// St. Marks Place between Third and Second Avenues, East Village.
// BIN coverage, surveyed local footprint in centimetres (street edge first),
// height, story count and elevation-specific masonry, trim and openings.
;(()=>{
const L=window.Landmarks||={},cache=new WeakMap()
const {sin,cos,atan2,hypot,min,max,floor,PI}=Math,H=PI/2
const lots=[
 [2,1006657,17.23,4,0xd1c6ac,0x774442,9,[-7160,1102,-9357,1123,-9335,3454,-7137,3432]],
 [4,1006661,20.1,3.5,0xac5d47,0xe0d5bf,3,[-6316,1093,-7160,1102,-7127,4484,-6284,4476]],
 [6,1006662,17.51,5,0x3b383c,0x292729,3,[-5569,1086,-6316,1093,-6284,4476,-5537,4468]],
 [8,1006663,18.35,5,0xaf4c38,0xd6cbb8,4,[-4721,1078,-5569,1086,-5563,1757,-5435,1888,-5429,2484,-5348,2483,-5345,2844,-5426,2844,-5420,3429,-5546,3578,-5540,4206,-4691,4198,-4697,3569,-4810,3423,-4816,2838,-4923,2839,-4927,2479,-4819,2478,-4825,1882,-4715,1748]],
 [10,1006664,18.06,5,0xa68262,0x716254,4,[-3939,1070,-4721,1078,-4707,2615,-4630,2614,-4625,3137,-4731,3206,-4728,3489,-4697,3569,-4693,3998,-3980,3991,-3984,3589,-3916,3487,-3919,3198,-4046,3131,-4051,2608,-3924,2607]],
 [12,1006665,22.07,5,0xc6a478,0x877461,3,[-3181,1062,-3939,1070,-3907,4368,-3150,4360,-3166,2632,-3323,2634,-3326,2344,-3169,2342]],
 [14,1006666,18.25,5,0xc58162,0xe7d1ab,3,[-2379,1054,-3181,1062,-3151,4250,-2349,4242]],
 [16,1006667,18.27,5,0x99553d,0x4e4537,3,[-1583,1047,-2379,1054,-2363,2754,-2218,2752,-2215,3079,-2359,3187,-2351,3991,-1555,3983,-1562,3179,-1664,3073,-1667,2747,-1567,2746]],
 [18,1006668,20.63,4,0xdbc7a7,0x987052,3,[-791,1039,-1583,1047,-1561,3353,-769,3345]],
 [20,1006669,20.29,3,0xad6348,0xdbccb5,3,[20,1031,-791,1039,-769,3345,42,3337]],
 [22,1006670,18.7,5,0xb57353,0x6a5950,3,[800,1023,20,1031,28,1846,132,1957,137,2498,232,2497,235,2793,140,2794,146,3347,43,3477,50,4194,830,4187,823,3469,707,3342,701,2789,617,2790,614,2493,698,2492,693,1952,808,1838]],
 [24,1006671,20.37,6,0xbe7b56,0xd4c1a2,3,[1600,1112,801,1120,829,4089,1416,4083,1411,3577,1215,3578,1213,3443,1293,3348,1621,3345,1616,2758,1395,2760,1289,2691,1287,2459,1204,2368,1199,1757,1285,1660,1605,1657]],
 [26,1083489,19.54,5,0xb0947b,0x4d463f,3,[2397,1105,1600,1112,1622,3414,2419,3406]],
 [28,1006672,18.4,4,0xac6548,0xdac6ae,3,[3199,1097,2397,1105,2412,2735,3215,2727]],
 [30,1006673,22.6,6,0x9d613e,0x704d3b,3,[3925,1089,3199,1097,3205,1719,3322,1856,3338,3435,3223,3601,3229,4201,3954,4194,3949,3594,3859,3497,3843,1797,3930,1667]],
 [32,1006674,17.77,5,0xaf7750,0xd4bb95,3,[4758,1081,3925,1089,3930,1667,4104,1958,4110,2521,4192,2520,4195,2816,4058,2818,4064,3380,3948,3465,3954,4194,4787,4186,4780,3457,4674,3374,4669,2812,4591,2812,4588,2516,4666,2515,4661,1953,4765,1843]],
 [34,1006675,18.02,5,0x97583c,0x774636,3,[5532,1074,4758,1081,4765,1843,4847,1951,4853,2513,4964,2512,4967,2809,4851,2810,4857,3373,4780,3457,4787,4186,5562,4178,5555,3449,5484,3366,5478,2804,5392,2804,5389,2508,5475,2507,5470,1945,5540,1836]],
 [34.5,1006676,20.38,6,0xdac9ac,0x68574c,3,[6164,1067,5532,1074,5538,1637,5686,1718,5696,2687,5549,2773,5554,3341,6186,3335]],
 [36,1006677,19.98,6,0xbf754b,0x5f5550,13,[9263,1042,6370,1071,6379,2080,7036,2073,7035,1975,7681,1969,7680,1858,7918,1856,7919,1967,8554,1960,8555,2058,9272,2051]],
 [1,1091823,43.66,9,0xaa8162,0x634d40,7,[-9455,-919,-6430,-892,-6410,-3299,-7159,-3298,-7159,-3139,-9435,-3159]],
 [5,1006761,18.72,5,0xa47659,0x584739,3,[-6377,-1211,-5667,-1209,-5661,-2690,-5830,-2690,-5829,-2978,-5660,-2977,-5656,-4015,-5947,-3824,-5948,-3629,-6278,-3630,-6279,-3250,-6369,-3251]],
 [7,1006760,19.14,5,0xb96144,0xdcb694,3,[-5667,-1209,-4962,-1206,-4959,-1924,-5022,-2075,-5020,-2571,-5107,-2572,-5106,-2946,-5019,-2945,-5017,-3505,-4953,-3561,-4950,-4221,-5107,-4327,-5301,-4222,-5302,-4014,-5656,-4015,-5659,-3294,-5573,-3219,-5574,-2953,-5454,-2952,-5455,-2546,-5575,-2547,-5577,-2077,-5664,-1927]],
 [9,1006759,18.1,4,0xa15d45,0x51372e,4,[-4962,-1206,-3946,-1203,-3934,-4346,-4950,-4349]],
 [11,1006758,20.05,5,0xac603c,0x805545,3,[-3946,-1203,-3146,-1200,-3139,-3106,-3257,-3170,-3256,-3503,-3137,-3502,-3135,-3978,-3935,-3981,-3938,-3240,-3862,-3165,-3863,-2923,-3939,-2923]],
 [13,1075651,18.96,5,0xd6ba8c,0x8e6a56,3,[-3146,-1200,-2361,-1197,-2355,-2940,-2476,-2988,-2475,-3279,-2353,-3395,-2350,-4108,-3135,-4111,-3138,-3398,-3030,-3281,-3031,-2990,-3139,-2942]],
 [15,1006756,19.51,5,0xb36d50,0xe2cead,3,[-2362,-1148,-1561,-1145,-1549,-4405,-2349,-4408]],
 [17,1006755,20.49,6,0xbeaa97,0x7a675a,3,[-1561,-1249,-780,-1246,-778,-1890,-865,-2003,-859,-3337,-771,-3470,-769,-4093,-1550,-4096,-1552,-3473,-1470,-3339,-1472,-2816,-1370,-2815,-1371,-2552,-1473,-2553,-1475,-2006,-1558,-1892]],
 [19,1006754,28.24,7,0xac704a,0xc7c6b7,9,[-780,-1246,1610,-1238,1616,-2855,1509,-2855,1515,-4331,791,-4334,791,-4412,-768,-4417,-770,-3869,-545,-3869,-548,-2868,-774,-2869]],
 [25,1006753,18.82,4,0xa56653,0x352d2d,3,[1610,-1238,2404,-1235,2415,-4142,1755,-4144,1752,-3250,1929,-3249,1927,-2854,1616,-2855]],
 [27,1006752,19.49,6,0xb76a44,0xc8ad8d,3,[2404,-1235,3182,-1232,3185,-1895,3106,-2036,3108,-2539,2979,-2539,2979,-2623,3010,-2623,3011,-2754,2979,-2754,2980,-2865,3109,-2865,3111,-3359,3191,-3483,3193,-4095,2415,-4098,2412,-3486,2484,-3361,2482,-2867,2595,-2867,2594,-2541,2481,-2541,2479,-2038,2406,-1897]],
 [29,1006751,18.26,4,0xc67858,0xd2b794,3,[3182,-1232,3995,-1229,4001,-2866,3189,-2869]],
 [31,1006750,18.87,4,0x985039,0x87402f,3,[3995,-1229,4787,-1226,4796,-3499,4003,-3502]],
 [33,1006749,18.77,5,0xb87158,0xbda18d,3,[4787,-1226,5581,-1224,5589,-3241,4795,-3244]],
 [35,1006748,17.76,5,0xa16447,0x604433,15,[5580,-933,9215,-993,9221,-2436,7143,-2443,7143,-2408,5586,-2413]]
].map(([n,id,h,f,brick,trim,bays,t])=>{
 const poly=[]
 for(let i=0;i<t.length;i+=2)poly.push([t[i]*.01,t[i+1]*.01])
 const [[x,z],[u,v]]=poly
 return {n,id:String(id),h,f,brick,trim,bays,x,z,w:hypot(u-x,v-z),a:atan2(z-v,u-x),poly}
})
const black=0x252425,iron=0x33312e,stone=0xc8bca7,ash=0x867d70,gold=0xbb8b53,ivory=0xeae0c9,
  red=0xb3281e,blue=0x244960,yellow=0xf1b147,green=0x215246,wood=0x765039,walnut=0x432e25
// address, front sign, color, type of storefront, secondary legend
const shop={
 1:['ONE ST MARKS',0x59473b,0,'THIRD AVENUE'],2:["RAY’S PIZZA",0x84221e,1,'BAGEL CAFE'],
 4:['4   ST MARKS',iron,2,'STUDIO'],6:['BARCADE',0x8d3425,3,'JIU JITSU'],
 8:['8',walnut,2,'FOR LEASE'],10:['VINTAGE',green,2,'CLOTHING'],
 12:['DEUTSCH-AMERIKANISCHE SCHÜTZEN-GESELLSCHAFT',walnut,3,'12'],
 14:['ST. MARKS',0x722730,1,'TATTOO'],16:['PIERCING',0x383339,0,'16'],18:['ELITE',black,0,'JEWELRY AND PIERCING'],
 20:['20',black,2,'ST MARKS PLACE'],22:["MOLLY’S",0x424651,1,'COFFEE HOUSE'],24:['NEW YORK',0x701e23,1,'GIFTS'],
 26:['26',0x373b38,2,'STUDIO'],28:['LOONG NOODLE',red,1,'NOODLES'],30:["MAMOUN’S",0x39522f,1,'FALAFEL'],
 32:['2 BROS PIZZA',0xb6221b,0,'PIZZA'],34:['ANYTIME STREET',0x2c333b,0,'34'],
 34.5:['34½',green,2,'ST MARKS'],36:['POETICA COFFEE',0x77564a,4,'131 SECOND AVE'],
 5:['DUMPLING N’ DIPS',0x9d422e,0,'DUMPLING'],7:['K L O N G',0x453230,2,'THAI'],
 9:['SING SING',0x6a2034,2,'KARAOKE'],11:['UDON ST MARKS',0x3c3331,2,'うどん'],
 13:['THE BAO',0x852222,0,'小籠包'],15:['NAN XIANG',0x283c4e,0,'XIAO LONG BAO'],
 17:['BUTTER',0x8b1521,1,'SMASHBURGERS'],19:['MANGO MANGO',0x903b1c,2,'SZECHUAN MOUNTAIN HOUSE'],
 25:['SEARCH & DESTROY',black,2,'ケンカ'],27:['N25',0x7f3f2a,2,'27'],
 29:["BULL McCABE’S",0x214437,1,'PUBLIC HOUSE'],31:['KIMURA',walnut,2,'居酒屋'],
 33:['JOJU',blue,0,'VIETNAMESE'],35:['CHEF TAN',0x9d251d,0,'XING FU TANG']
}
const legends=['ST. MARKS HOTEL','OPEN','POETICA COFFEE','NEW YORK CITY','i-vape','CHAHALO','PIZZA','RED BEAN','R A M E N',
 'ST MARKS PL','ITALIAN ICES','BOOKS','LIVE MUSIC','COFFEE  ·  TEA','JEWELRY','EGG CREAM','KENKA','TATTOO','KARAOKE','HOT DOGS','MATCHA','ESPRESSO','BREAKFAST','COFFEE','FRESH  DAILY','ORDER HERE','TEA HOUSE','STUDIO','KITCHEN','SAKE']
for(const [t,,,s] of Object.values(shop))legends.push(t,s)
legends.push('25')
const cafe=lots.find(t=>t.n===36)
// Full-width ground floor restaurants sit well inside the flag line.
// Bind only when a checked doorbank record is installed. Far views and
// builds using an older bank continue to use these shops' closed displays.
const restaurants=lots.filter(t=>[5,13,15,17,22,28,30,32,33].includes(t.n))
function point(b,u,v){return [b.x+cos(b.a)*u+sin(b.a)*v,b.z-sin(b.a)*u+cos(b.a)*v]}
const walls=[]
function obstacle(b,x,z,w,d){
 walls.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>point(b,x+s*w/2,z+t*d/2)))
}
// Two clear 1.6 m doorways at the corner and a walk-through seating aisle.
// The map has a low residual strip between the municipal sidewalk and
// these four stoops. The flags close it at the same level as the landing.
const aproned=lots.filter(o=>[19,25,27,29,31].includes(o.n))
function frontWalk(x,z){
 if(z< -12.53||z> -7.61||x< -7.82||x>47.93)return null
 for(let q of aproned){
    const u=(x-q.x)*cos(q.a)-(z-q.z)*sin(q.a),v=(x-q.x)*sin(q.a)+(z-q.z)*cos(q.a)
    if(u>=0&&u<q.w&&v>=0&&v<(q.n===19?4.705:4.277))return .009
 }
 return null
}
const tables=[3.455,5.236,6.98,8.76]
for(const p of [[19.44,-4.92,19.23,10.06],[4.95,-9.91,9.92,.26],[.06,-.22,.23,.44],[.06,-6.1,.23,7.84],
 [ .69,0,1.38,.26],[6.38,0,6.85,.26],[4.78,-7.95,7.04,3.85],[9.56,-4.78,.54,9.65],
 [8.86,-1.63,1.32,1.13],[8.86,-3.97,1.34,1.2]])obstacle(cafe,...p)
for(const z of tables)obstacle(cafe,.94,-z,1.75,1.15)
const bull=lots.find(q=>q.n===29)
for(let s of [-1,1])obstacle(bull,bull.w*.5+2.346*s,1.793+s*.067,2.11,.913)
function walk(x,z){
 const u=(x-cafe.x)*cos(cafe.a)-(z-cafe.z)*sin(cafe.a)
 const v=(x-cafe.x)*sin(cafe.a)+(z-cafe.z)*cos(cafe.a)
 if(u>=0&&u<=9.86&&v>=-10&&v<=.19)return .046
 for(const q of steps){
   if(Math.abs(x-q.x)>5||Math.abs(z-q.z)>5)continue
   const dx=x-q.x,dz=z-q.z,d=dx*q.s+dz*q.c
   if(d<.02||d>q.run+q.apron||Math.abs(dx*q.c-dz*q.s)>q.w/2)continue
   if(d>q.run)return .014
   const level=d<=q.land?0:min(q.count-1,1+floor((d-q.land)/q.tread))
   return q.y*(1-level/q.count)
 }
 return frontWalk(x,z)
}
const steps=[]
// Granite flags between each first riser and the municipal sidewalk.
// Lengths include ~10 cm of overlap with the irregular curb-side polygons.
const aprons={4:.87,8:1.46,10:1.21,26:1.39,34.5:1.23,7:2.34,9:2.4,11:2.46,25:1.84,27:2.43,31:2.4}
function stair(b,u,y,num,w){
 const [x,z]=point(b,u,0),tread=.235,land=.54,run=land+(num-1)*tread
 const apron=b.n===19?(u<5?2.03:1.73):aprons[b.n]||0
 const q={b,u,x,z,tread,land,run,w,y,count:num,apron,c:cos(b.a),s:sin(b.a)}
 steps.push(q)
 for(let side of [-1,1])obstacle(b,u+side*(w*.5+.025),run*.5,.15,run)
}
for(const b of lots){
 const {n,w}=b
 if(shop[n][2]!==2)continue
 if(n===19){stair(b,3.61,1.66,10,2.33);stair(b,w-4.01,1.66,10,2.33)}
 else stair(b,n===20?w-1.35:n===8?w-1.44:1.28,n===4||n===20?1.72:n===25?1.48:1.07,n===4||n===20?10:n===25?9:6,n===4||n===20?1.98:1.82)
}

// Trace the short entrance down to Kenka through the narrow slot
// between the above-ground rails. The landing is a visual detail.
function cellarFlight(T){
 const material=new T.MeshBasicMaterial({color:0xffffff})
 material.name='St Marks • restaurant cellar'
 material.userData.noShadow=true
 material.customProgramCacheKey=()=>'St Marks cellar 1'
 material.onBeforeCompile=g=>{
   const head='varying vec2 stUv;varying vec3 stPoint;\n'
   g.vertexShader=head+g.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     stUv=uv;stPoint=(modelMatrix*vec4(position,1.)).xyz;
   `)
   g.fragmentShader=head+g.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     const float angle=.05896821;
     const float rise=.174, tread=.268, lengthZ=1.876, halfX=.977;
     vec2 axis=vec2(cos(angle),sin(angle));
     vec3 a=normalize(cameraPosition-stPoint);
     vec3 p=vec3((stUv.x-.5)*2.*halfX,0.,stUv.y*lengthZ);
     vec3 v=vec3(dot(vec2(-axis.x,axis.y),a.xz),max(.0001,a.y),dot(axis.yx,a.xz));
     float side=(halfX-p.x*sign(v.x))/max(.00001,abs(v.x));
     float back=(v.z>0.?lengthZ-p.z:p.z)/max(.00001,abs(v.z));
     float slope=v.y-(rise/tread)*v.z;
     float index=1.+floor(p.z*v.y/(tread*max(.00001,slope)));
     float dist=slope>.00001?index*rise/v.y:1e5;
     float faceZ=(index-1.)*tread;
     float riser=v.z<-.0001?max(.0,(p.z-faceZ)/-v.z):1e5;
     float t=min(min(side,back),min(dist,riser));
     vec3 hit=p+t*v;
     float px=clamp(length(fwidth(p.xz))*(1.+t*.34),.002,.081);
     vec3 c=vec3(.166,.127,.087);
     if(t==side||t==back){
       vec2 uv=vec2((t==side?hit.z:hit.x),hit.y)/vec2(.152,.116);
       uv.x+=.5*mod(floor(uv.y),2.);
       vec2 tile=.5-abs(fract(uv)-.5);
       c*=.532+.368*smoothstep(.018,.059,min(tile.x,tile.y));
       c+=vec3(.196,.121,.051)*exp(-29.*abs(.359-hit.y));
       if(t==back&&v.z>0.){
         float entrance=1.-smoothstep(.724,.786,abs(hit.x));
         c=mix(c,vec3(.039,.019,.014),entrance);
         c+=vec3(.471,.203,.048)*(1.-smoothstep(.011,.042,abs(abs(hit.x)-.576)));
         c+=vec3(.405,.166,.095)*(1.-smoothstep(.019,.072,abs(hit.y-.792)));
       }
     }else{
       float along=hit.z-faceZ;
       float strip=1.-smoothstep(.012,.017+px,abs(along-.031));
       c=(t==riser?vec3(.064,.051,.042):vec3(.137,.116,.101)+vec3(.26,.184,.06)*strip);
     }
     float fall=1.-.738*smoothstep(.061,1.141,hit.y);
     diffuseColor.rgb=c*fall;
   `)
 }
 return material
}
// 25 and 27 St Marks. Six rows for shop type, notices, patched
// leather, wheatpaste, lantern faces and handwritten menu strips.
// UV rectangles leave an inset so mipmaps cannot bleed between bands.
const eastInk=new WeakMap()
const prints={
 title:[0,0,1024,128],revival:[1024,0,512,128],
 cellar:[0,128,1024,160],tea:[1024,128,512,160],
 stickers:[0,288,512,512],bills:[512,288,512,512],
 lantern:[1024,288,192,256],ale:[1216,288,128,256],board:[1344,288,192,256],
 hours:[1024,544,192,256],club:[1216,544,128,256],pearl:[1344,544,192,256],
 flag:[0,800,512,112],brook:[512,800,512,112],market:[1024,800,512,112],
 tap:[0,912,512,112],house:[512,912,512,112],stone:[1024,912,512,112],
 teaDoor:[0,1024,384,128],cheli:[384,1024,384,128],house23:[768,1024,384,128],mango:[1152,1024,384,128],
 st21:[0,1152,384,128],halo:[384,1152,384,128],PubLabel:[768,1152,384,128],aleMenu:[1152,1152,384,128]
}
function streetPaper(k,phases){
 const {T}=k
 if(eastInk.has(k.shared))return eastInk.get(k.shared)
 const o={},r=k.rng(202425)
 let plate
 const colors=['#fcf7da','#ceaf61','#1e2022','#be2725','#749da2','#f7d68f','#d37839','#342527']
 const cream='#fff1d7',milk='#f9f4e8',white='#fffaf1',ink='#131213',claret='#aa1823',pink='#e84663'
 phases(function paper(){
  if(typeof document==='undefined')return
  plate=k.tex(1536,1280,g=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   function type(s,x,y,h,w,c=cream,weight='bold',font='Arial'){
    g.textAlign='center';g.textBaseline='middle'
    g.font=weight+' '+h+'px '+font
    g.fillStyle=c;g.fillText(s,x,y,w)
   }
   function disk(x,y,R,c,sy=1){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,R,R*sy,0,0,PI*2);g.fill()
   }
   function draw(id,c,fn){
    const [x,y,w,h]=prints[id]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    rect(0,0,w,h,c);fn(w,h);g.restore()
   }
   function dust(n,w,h){
    for(let j=0;j<n;j++)rect(w*r(),h*r(),r()*4+.7,r()*4+.3,j%3?'#0c05044c':'#dbc8986e')
   }
   function bolt(x,y,h,c){
    g.fillStyle=c;g.beginPath();g.moveTo(x,y-h*.5);g.lineTo(x+h*.21,y-h*.5)
    g.lineTo(x+h*.025,y-h*.069);g.lineTo(x+h*.221,y-h*.077)
    g.lineTo(x-h*.148,y+h*.521);g.lineTo(x-h*.031,y+h*.093);g.lineTo(x-h*.216,y+h*.117);g.fill()
   }
   function skull(x,y,R,c,b){
    disk(x,y,R,c,.899);rect(x-R*.527,y+.507*R,R*1.054,R*.635,c)
    for(let j of [-1,1])disk(x+j*R*.445,y+.142*R,R*.284,b,.983)
    disk(x,y+.51*R,R*.115,b,1.504)
    for(let i=-1;i<=1;i++)rect(x+(i*.29-.038)*R,y+.879*R,.078*R,.364*R,b)
   }
   phases(function punkType(){
    draw('title',ink,(w,h)=>{
     rect(0,7,w,3,'#60595b');rect(0,117,w,2,'#665448')
     const word='SEARCH & DESTROY'
     let x=30
     for(let i=0;i<word.length;i++){
       const char=word[i],wid=char===' '?32:char==='&'?74:63
       g.save();g.translate(x+wid*.5,65+r()*5);g.rotate((r()-.5)*.066)
       type(char,2,2,97,wid+2,'#937458','900')
       type(char,0,0,98,wid+2,char==='&'?'#fff5c8':white,'900')
       g.restore();x+=wid
     }
     dust(2706,w,h)
    })
    draw('revival','#1d1e1c',(w,h)=>{
     type('V I N T A G E     C L O T H I N G',256,32,27,469,'#ffdd66')
     type('BUY   •   SELL   •   TRADE',256,78,43,467,white,'900')
     rect(15,107,w-30,5,claret);dust(570,w,h)
    })
    draw('cellar','#132a3c',(w,h)=>{
     disk(103,78,69,'#c8915a',.978);disk(103,82,61,'#e3b261')
     disk(76,73,6,ink);disk(129,73,6,ink);disk(102,98,14,ink,.356)
     for(let i of [-1,1])for(let j=0;j<3;j++)rect(83+35*i,106+j*6,37,3,ink)
     type('大 衆 居 酒 屋',471,36,52,479,white,'900','serif')
     type('ケ ン カ',493,105,94,572,'#8e1718','900','serif')
     type('ケ ン カ',489,101,94,572,'#ff4137','900','serif')
     for(let j=0;j<3;j++)type(['うまい !','やすい !','早い !'][j],911,36+45*j,43,176,milk,'bold','serif')
     dust(1287,w,h)
    })
    draw('tea','#f9eddb',()=>{
     rect(49,12,98,105,claret)
     type('貢',97,42,47,62,white,'bold','serif');type('茶',97,91,44,63,white,'bold','serif')
     type('Gong cha',310,71,79,301,'#741c19','bold','Georgia')
    })
   })
   for(let part=0;part<4;part++)phases(function handbills(){
     const [X,Y]=prints.stickers
     g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,512,512);g.clip()
     if(!part)rect(0,0,512,512,'#191718')
     const slogans=['ST MARKS','PUNK','NIGHT','1983','EAST','D.I.Y.','25','HELLO','NYC','E.V.','BASS','SUB CULT','RADIO','LIVE']
     for(let j=0;j<46;j++){
        const a=colors[floor(r()*8)],b=r()<.5?'#e1d8be':'#161615',w=35+r()*76,h=21+r()*34
        g.save();g.translate(r()*536-12,r()*536-12);g.rotate((r()-.5)*1.537)
        if(j%5){
          rect(-w*.5,-h*.5,w,h,b);rect(-w*.485,-h*.46,w*.97,h*.92,a)
          const textColor=['#1e2022','#be2725','#342527'].includes(a)?milk:ink
          if(j%6===1)rect(-w*.46,-h*.389,w*.924,h*.233,pink)
          type(slogans[floor(r()*slogans.length)],0,h*.081,h*.687,w*.898,textColor,j%2?'900':'bold italic')
          if(j%3===1)rect(-w*.456,h*.339,w*.895,2,textColor)
        }else{
          disk(0,0,h*.63,b);disk(0,0,h*.568,ink)
          if(j%2)bolt(0,0,h*.849,a)
          else skull(0,-.13*h,h*.361,milk,ink)
        }
        g.restore()
     }
     dust(702,512,512);g.restore()
   })
   phases(function posterWall(){
     draw('bills',ink,(w,h)=>{
       const events=['VOLTAGE','GUTTER','THE  8th','ASTOR','STATIC','TRAX','RATTLE','VISITOR','AVE. A','BONES','BANG','STREET']
       for(let i=0;i<12;i++){
          const a=colors[(i*3+3)%8],b=colors[(i*3+5)%8]
          g.save();g.translate(i%4*128,floor(i/4)*171)
          rect(2,1,124,167,i%2?milk:ink);rect(5,4,118,162,a)
          rect(7,8,114,37,ink)
          type(events[i],64,29,29,109,milk,'900')
          if(i%3===0)skull(64,82,32,milk,ink)
          else if(i%3===1)bolt(65,86,72,white)
          else for(let n=0;n<18;n++)rect(11+6*n,84+23*sin(n),4,30,n%2?b:ink)
          rect(9,124,111,38,ink)
          type(i%2?'EAST VILLAGE':'8 PM  •  LIVE',64,139,19,101,milk)
          type(['FRIDAY','SATURDAY','SUNDAY'][i%3],64,154,11,88,b);g.restore()
       }
       dust(1940,w,h)
     })
   })
   phases(function restaurantType(){
     draw('teaDoor',white,()=>{
       type('貢 茶',192,48,59,302,'#982321','bold','serif')
       type('F R E S H   T E A',192,95,23,296,'#47161c')
     })
     draw('cheli','#30251e',()=>{
       type('浙   里',86,64,53,137,'#e4bf88','bold','serif')
       type('CheLi',249,64,69,162,'#f8e7c2','bold','Georgia')
     })
     draw('house23','#725335',(w,h)=>{
       for(let i=0;i<74;i++)rect(0,h*r(),w,1,'#321c1022')
       type('川山甲',194,46,54,226,cream,'bold','serif')
       type('SZECHUAN MOUNTAIN HOUSE',192,93,26,351,cream)
     })
     draw('mango','#ede7d9',()=>{
       type('MANGO MANGO',192,53,61,355,ink,'900')
       type('A R T I S A N   L A B',192,98,26,267,ink)
     })
     draw('st21','#241d18',()=>{
       type('21',192,54,67,131,'#eac077','500','Georgia')
       type('S T   M A R K S   P L A C E',192,97,21,282,cream)
     })
     draw('halo','#e37340',()=>{
       type('C H A H A L O',192,58,58,349,white,'bold')
       type('T E A     H O U S E',192,98,21,263,cream)
     })
     draw('PubLabel','#152821',(w,h)=>{
       for(let j of [5,121])rect(0,j,w,2,'#bea56c')
       type('EST.    1 9 9 6',192,29,18,221,'#bea56c')
       type('BULL   McCABE’S',192,62,42,348,milk,'bold','Georgia')
       type('2 9   S T   M A R K S',192,99,18,233,'#bea56c')
     })
     draw('aleMenu','#1a201f',(w,h)=>{
       type('T O D A Y   O N   T A P',192,29,25,329,cream)
       type('ALE   •   LAGER   •   STOUT',192,75,39,331,white,'bold italic','Georgia')
       type('P U B L I C   H O U S E',192,106,19,263,'#aaa36e')
       dust(527,w,h)
     })
   })
   phases(function menus(){
     for(const [id,t,col] of [['lantern','喧嘩','#e7c28c'],['ale','酒場','#e23a24']]){
       draw(id,col,(w,h)=>{
         for(let j=0;j<32;j++){rect(0,j*8,w,1,'#52251977');rect(0,1+j*8,w,2,'#ffe4aa48')}
         for(let j=0;j<2;j++)type(t[j],w*.5,77+99*j,87,w*.731,id==='ale'?white:ink,'bold','serif')
         rect(0,7,w,4,claret);rect(0,244,w,4,claret)
       })
     }
     draw('board','#eadece',()=>{
        rect(6,7,180,242,'#6d2222')
        type('お品書き',96,29,31,158,milk,'bold','serif')
        for(let j=0;j<6;j++){
           let x=51+91*(j%2),y=73+65*floor(j/2)
           disk(x,y,33,'#ebe1c4',.744);disk(x,y,29,'#49301e',.69)
           for(let u=0;u<26;u++)disk(x+r()*37-18,y+r()*22-11,2+r()*4,['#6d8934','#ca833f','#ffbd52','#bc3e25','#eee5ae'][u%5])
           type(['串焼','焼鳥','うどん','枝豆','餃子','居酒屋'][j],x,y+27,14,73,milk)
        }
     })
     draw('hours',ink,(w,h)=>{
       rect(8,9,176,236,white);rect(12,13,168,228,ink)
       type('OPEN',96,57,48,147,white,'900')
       type('DAILY',96,96,26,111,cream);type('1PM – 9PM',96,138,31,149,white)
       type('EAST VILLAGE',96,184,19,133,cream);type('N.Y.C.',96,213,25,114,pink)
       dust(937,w,h)
     })
     draw('club','#af2425',()=>{
       type('LIVE',64,44,52,114);skull(63,130,46,cream,ink)
       type('T O N I G H T',64,220,22,116)
     })
     draw('pearl','#ebd7b5',()=>{
       type('BROWN SUGAR',96,25,29,162,'#6d331f');type('MILK TEA',96,52,22,129,'#6d331f')
       rect(49,80,97,123,'#d2a669');rect(42,71,111,14,'#fff8eb')
       for(let i=0;i<35;i++)disk(r()*79+54,199-r()*23,6,'#522a1f')
       type('Gong cha',96,227,32,145,claret,'bold','Georgia')
     })
     for(let [id,bg,fg,words] of [
       ['flag',ink,milk,'S T .   M A R K S   •   2 5'],['brook',pink,ink,'EAST SIDE VINTAGE'],
       ['market','#302d2e','#ffdc94','2 7   S T.   M A R K S'],['tap','#102e21',cream,'BULL McCABE’S'],
       ['house','#241816','#edd298','P U B L I C   H O U S E'],['stone','#3b2821',white,'K I M U R A   居 酒 屋']
     ])draw(id,bg,(w,h)=>{
       rect(6,6,w-12,3,fg);rect(6,h-9,w-12,3,fg)
       type(words,w*.5,h*.52,66,w-29,fg,id==='tap'?'bold':'900',id==='tap'||id==='house'?'Georgia':'Arial')
       dust(447,w,h)
     })
   })
  })
 })
 phases(function inkMaterial(){
   if(plate){plate.anisotropy=4;plate.needsUpdate=true}
   o.labels=new T.MeshStandardMaterial({map:plate,roughness:.746,emissiveMap:plate,emissive:0x706457})
   o.cellar=cellarFlight(T)
   o.labels.name='St Marks • handbills and lanterns'
   eastInk.set(k.shared,o)
 })
 return o
}
function mats(k,phases){
 if(cache.has(k.shared))return cache.get(k.shared)
 const {T}=k,r=k.rng(819)
 const tx=(w,h,fn)=>typeof document==='undefined'?null:k.tex(w,h,fn)
 // Preserve the random sequence across paint jobs. Publish only after all
 // four display rows have finished so an interrupted visit is safe to retry.
 const set={}
 let brick,floorMap,map
 phases(masonry,coffeeFloor,signage,shopFinishes)
 return set
 function masonry(){
   // A small shared mortar and weathering tile. Tint lives in vertex colours.
   brick=tx(512,512,c=>{
     c.fillStyle='#c6c4be';c.fillRect(0,0,512,512)
     for(let y=0;y<40;y++)for(let i=-1;i<14;i++){
       let x=(i+(y%2)*.5)*512/14,v=175+floor(78*r())
       c.fillStyle='rgb('+v+','+(v-floor(11*r()))+','+(v-floor(17*r()))+')'
       c.fillRect(x,12.8*y,35.8,11.85)
       c.fillStyle='#43190059';c.fillRect(x,y*12.8,36,.96)
     }
     for(let i=0;i<15400;i++){
       c.fillStyle=r()<.4?'#fff2':'#1104001b';c.fillRect(r()*512,r()*512,r()*4,1+r())
     }
     for(let i=0;i<107;i++){
       const x=r()*512,y=r()*512
       c.fillStyle='#30221109';c.fillRect(x,y,5+11*r(),6+117*r())
     }
   })
   if(brick)brick.wrapS=brick.wrapT=T.RepeatWrapping
 }
 function coffeeFloor(){
   floorMap=tx(512,512,c=>{
     c.fillStyle='#817466';c.fillRect(0,0,512,512)
     for(let y=0;y<16;y++)for(let x=0;x<16;x++){
       c.fillStyle=(x+y)%2?'#ece3d3':'#403a36';c.fillRect(32*x,32*y,31.5,31.5)
       c.fillStyle='rgba(107,85,63,'+(r()*.153)+')';c.fillRect(32*x,32*y,31,31)
     }
     for(let i=0;i<3000;i++){c.fillStyle='#71654d2e';c.fillRect(r()*512,r()*512,5*r(),1)}
   })
   if(floorMap){
     floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping
     floorMap.repeat.set(.32,.32)
     floorMap.anisotropy=4
   }
 }
 function signage(){
   map=tx(1536,1536,c=>{
     c.scale(.75,.75)
     function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
     function circ(x,y,R,col){c.fillStyle=col;c.beginPath();c.arc(x,y,R,0,PI*2);c.fill()}
     function words(t,x,y,w,size,col,font='bold',family='Arial'){
       c.font=font+' '+size+'px '+family;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,w)
     }
     function grad(x,y,w,h,colors){
       const g=c.createLinearGradient(0,y,0,y+h)
       colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));rect(x,y,w,h,g)
     }
     phases(...Array.from({length:Math.ceil(legends.length/12)},(_,r)=>function lettering(){
       for(let i=r*12;i<Math.min((r+1)*12,legends.length);i++)paintLegend(legends[i],i)
     }))
     function paintLegend(t,i){
       const x=i%8*256,y=floor(i/8)*78
       const serif=/HOTEL|POETICA|MOLLY|BULL|MAMOUN|MOUNTAIN/.test(t)
       words(t,x+128,y+42,248,64,'#fff5dd',serif?'bold':/DESTROY|PIZZA|BARCADE/.test(t)?'900':'600',serif?'Georgia':'Arial')
     }
     phases(...[0,8,12,16,20,24,26,27,28].map((start,i,starts)=>function stMarksDisplays(){
       const end=starts[i+1]??32
       for(let j=start;j<end;j++)paintDisplay(j)
     }))
     function paintDisplay(j){
       c.save();c.translate(j%8*256,1024+floor(j/8)*256)
       const ink='#f8efda',night='#1b1e1f',orange='#ef5030'
       rect(0,0,256,256,night)
       if(j<8){
         grad(0,0,256,256,j%3?['#182428','#50616a','#28343a']:['#1f2422','#56554a','#282827'])
         for(let i=0;i<6;i++){
           let y=42+r()*93
           rect(i*47,y,48,256,'#25191842');rect(i*47-1,y,48,2,'#e1c39e49')
           for(let q=0;q<4;q++)rect(i*47+8,y+9+38*q,13,22,'#17232242')
         }
         if(j===3||j===5||j===2){
           const h=j===5?172:j===2?222:76;rect(0,0,256,h,j===2?'#999584':'#c5bda9')
           for(let a=1;a<h;a+=4)rect(0,a,256,2,'#513e2b77')
         }
         if(j===4||j===6){
           for(let x=0;x<256;x+=7)if(x<84||x>144)rect(x,0,7,256,'rgba(230,208,179,'+r()*.37+')')
         }
         if(j===1)grad(0,156,256,100,['#5e502f25','#dda55565'])
         for(let x of [0,250])rect(x,0,6,256,'#161718')
         rect(0,128,256,8,'#211f1b');rect(0,127,256,2,'#aea194')
         rect(0,0,256,14,'#100d098e')
       }else if(j<16){
         // Food shelves, stacks of books, glass cabinets and pendant lamps.
         grad(0,0,256,256,['#131416','#493022','#140f0b'])
         for(let i=0;i<5;i++){
           rect(0,49+i*41,256,4,'#896044');rect(0,52+i*41,256,3,'#160d0a')
           for(let x=0;x<256;x+=9){
             const h=r()*20+5
             rect(x,49+i*41-h,8,h,['#694a2a','#6b271e','#30473c','#654532','#ac795c','#aaa085'][floor(r()*6)])
             rect(x+1,47+i*41-h/2,6,3,ink+'88')
           }
         }
         for(let x of [48,193]){
           rect(x,0,2,47,'#151311');circ(x,49,14,'#b88049');circ(x,53,9,'#ffffc2')
         }
         rect(2,0,251,254,j%2?'#161d2359':'#131b206e')
         for(let i=0;i<4;i++)rect(i*62,95+37*r(),60,160,'#5c6c724f')
         if(j===8||j===11||j===13)words(j===11?'OPEN':j===8?'SALE':'営業中',128,88,196,53,'#ff704f')
         if(j===10||j===14){
           rect(0,90,256,166,'#282522')
           for(let i=0;i<11;i++){
             const x=i*24-4,y=113+12*r()
             const col=['#313333','#76332b','#84816c','#475444','#1c2022'][i%5]
             rect(x,y,29,102,col);rect(x+4,y+8,6,89,'#17191159')
             rect(x,y,29,3,'#888273');rect(x,y+37,26,3,'#fff1bd7a')
           }
           for(let i=0;i<5;i++){
             c.save();c.translate(i*53+14,104+r()*14);c.rotate(-.1+.21*r())
             rect(-21,0,45,61,[night,orange,'#b7985b'][i%3])
             words(['NY','★','LIVE','GIG','NY'][i],2,24,38,28,ink,'900')
             for(let j=0;j<4;j++)rect(-17,44+j*3,34,1,ink)
             c.restore()
           }
           rect(0,220,256,36,'#27241e')
         }
       }else if(j===16||j===17||j===18){
         const col=j===16?'#ba3635':j===17?'#194f59':'#cf9632'
         rect(6,6,244,244,col);rect(14,16,228,226,night)
         circ(128,126,65,col)
         for(let i=0;i<26;i++)rect(44+r()*130,76+r()*91,17+16*r(),2,ink+'9c')
         words(['WILD SOUND','BOWERY','AFTER DARK'][j-16],128,44,218,32,ink,'900')
         words(['FRI   8PM','SATURDAY','JAZZ   CLUB'][j-16],128,211,200,27,ink)
       }else if(j===19||j===20){
         rect(6,6,244,244,'#ebdcc0');rect(9,9,238,238,'#212523')
         words(j===19?'POETICA   •   COFFEE':'TODAY’S MENU',128,34,198,23,ink,'bold','Georgia')
         const rows=j===19?['Espresso     3.50','Americano    4.50','Cortado      4.75','Flat white   5.25','Latte        5.75','Mocha        6.50']:['Egg cream     6','Cold brew     5','Earl Grey     4','Croissant     5','Banana loaf   5','Matcha        6']
         rows.forEach((s,i)=>words(s,128,70+i*27,205,18,ink,'normal','monospace'))
       }else if(j<25){
         let bg=['#5c786c','#788da1','#967d68','#9f7960'][j-21]
         rect(0,0,256,256,ink);rect(15,16,226,223,bg)
         circ(76+j*2,66,27,'#ffe3b4')
         for(let i=0;i<11;i++){
           let y=r()*75+116
           rect(16+20*i,y,23,239-y,i%2?'#493932':'#554239')
           for(let a=0;a<4;a++)rect(20+20*i,y+5+11*a,6,5,i%3?'#97714f':'#ebcb8f')
         }
         words(['BOWERY','GEM SPA','SECOND AVE','VILLAGE'][j-21],128,218,175,23,ink,'bold','Georgia')
       }else if(j===25){
         grad(0,0,256,256,['#354e64','#5b819d','#27425a','#24313e'])
         for(let x=0;x<260;x+=41){
           const y=140+64*sin(2+x*.011)
           rect(x,y,42,256,'#241c204a');rect(x,y,42,4,'#b481654d')
           for(let p=0;p<6;p++){
             rect(x+5,y+7+19*p,12,16,'#1d252e8f');rect(x+24,y+7+19*p,12,16,'#1e232983')
           }
         }
         for(let x of [0,84,168,253]){
           rect(x,0,4,256,'#342621');rect(x+4,0,1,256,'#8f755e')
         }
         rect(0,61,256,4,'#1d2024');rect(0,0,256,14,'#0d162661')
         rect(4,236,247,5,'#1d2024')
       }else if(j===26){
         rect(0,0,256,256,'#192e3b');words('大衆居酒屋',141,64,136,52,ink)
         c.save();c.translate(34,128);c.scale(.36,1)
         circ(0,0,90,'#dca769');circ(-28,-15,7,night);circ(28,-15,7,night)
         rect(-46,4,93,6,night);rect(-28,28,55,4,night);c.restore()
         words('ケンカ',143,170,128,105,'#ea4b38')
         words('うまい',231,58,39,37,ink);words('安い',231,124,37,45,ink);words('早い',231,191,37,43,ink)
       }else if(j===27){
         rect(0,0,256,256,'#57504b')
         for(let i=0;i<63;i++){
           c.save();c.translate(r()*256,r()*256);c.rotate(r()-.5)
           rect(-29,-10,61,23,[orange,night,ink,'#eba13c'][i%4])
           words(['NY','EAST','PUNK','LIVE'][i%4],0,2,58,19,i%4>=2?night:ink);c.restore()
         }
       }else if(j===28){
         rect(0,0,256,256,'#322820');rect(4,3,248,245,ink);words('OPEN',128,33,196,45,night)
         for(let i=0;i<6;i++){
           circ(63+(i%2)*126,86+floor(i/2)*58,23,'#ba622f')
           circ(63+(i%2)*126,86+floor(i/2)*58,16,'#dca239')
           rect(19+(i%2)*126,111+floor(i/2)*58,88,2,night)
         }
       }else if(j===29){
         // Painted depth for a cellar flight, beyond the pavement cut.
         grad(0,0,256,256,['#281e1b','#070808','#191512'])
         for(let s of [0,1]){
           c.save();c.translate(s*256,0);c.scale(s?-1:1,1)
           c.beginPath();c.moveTo(0,0);c.lineTo(69,0);c.lineTo(69,125);c.lineTo(0,245);c.closePath()
           c.fillStyle='#534033';c.fill()
           for(let i=0;i<7;i++){rect(i*10,20,2,112,'#191411');rect(i*10,15,7,4,'#b48c5d')}
           c.restore()
         }
         rect(72,0,11,128,'#866743');rect(174,0,11,128,'#866743')
         for(let i=0;i<5;i++)rect(83,11+22*i,91,3,'#553723')
         for(let i=0;i<6;i++){
           rect(59-i*12,131+20*i,138+i*24,15,i%2?'#57483e':'#484038')
           rect(59-i*12,131+20*i,138+i*24,3,'#977d63')
         }
       }else{
         c.clearRect(0,0,256,256)
         for(let i=0;i<6;i++){
           c.save();c.translate(i*38+30,145+sin(i*8)*19);c.rotate(-.25+i*.066)
           c.font='italic 900 133px Arial';c.strokeStyle='#1b1715';c.lineWidth=15
           c.strokeText('EASTNY'[i],-23,25,66)
           words('EASTNY'[i],8,-15,66,133,[ink,'#bea856','#acacab'][j-29],'italic 900');c.restore()
         }
       }
       c.restore()
     }
   })
 }
 function shopFinishes(){
   if(map)map.needsUpdate=true
   const labels=new T.MeshStandardMaterial({map,alphaTest:.36,roughness:.63,side:T.DoubleSide,emissiveMap:map,emissive:0x5e5951})
   const pool=tx(96,96,c=>{
     const g=c.createRadialGradient(48,48,1,48,48,47)
     g.addColorStop(0,'rgba(29,17,11,.69)');g.addColorStop(.56,'rgba(32,19,13,.35)');g.addColorStop(1,'rgba(22,16,12,0)')
     c.fillStyle=g;c.fillRect(0,0,96,96)
   })
   Object.assign(set,{labels,brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.97}),
     contact:new T.MeshBasicMaterial({map:pool,depthWrite:false,transparent:true}),
     floor:new T.MeshStandardMaterial({map:floorMap,roughness:.81}),pane:new T.MeshStandardMaterial({
     color:0x82969d,roughness:.19,transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false}),
     glow:new T.MeshBasicMaterial({color:0xffdf9d}),tube:new T.MeshBasicMaterial({color:0xff563d})})
   cache.set(k.shared,set)
 }
}

function build(k,b,lod=0){
 const B=k.box,G=k.group,R=k.rod,{T}=k,near=lod===0,mid=lod<2
 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 const m=mid?mats(k,phases):{},M=new T.Matrix4(),V=new T.Vector3()
 const east=mid&&window.CityEastVillage?.(k)
 const paper=near&&streetPaper(k,phases),rotate=new T.Euler()
 const pool=new T.PlaneGeometry()
 function shade(x,z,w,d,y=.019){
   k.add(pool,m.contact,M.makeRotationX(-H).scale(V.set(w,d,1)).setPosition(x,y,z))
 }
 const ellipse=new T.SphereGeometry(1,k.eco?5:7,k.eco?4:5)
 const S=(x,y,z,w,h,d,c)=>k.add(ellipse,c,M.makeScale(w,h,d).setPosition(x,y,z))
 const panel=new T.PlaneGeometry(),uv=panel.attributes.uv
 function tile(id,x,y,z,w,h,a=0){
   const sign=typeof id==='string',n=sign?legends.indexOf(id):id
   if(n<0)return
   const u=n%8*256,v=(sign?0:1024)+floor(n/8)*(sign?78:256)
   for(let j=0;j<4;j++)uv.setXY(j,(u+(j%2?254:2))/2048,1-(v+(j<2?1:sign?77:255))/2048)
   k.add(panel,m.labels,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 // All patches use one atlas. A clipped rectangle selects an individual
 // handbill, a strip of stickers or a larger area of distressed type.
 function paste(id,x,y,z,w,h,a=0,rx=0,rz=0,cut){
   const [u0,v0,W,D]=prints[id],[p,q,s,d]=cut||[0,0,1,1]
   const u=u0+W*p,v=v0+D*q
   for(let j=0;j<4;j++)uv.setXY(j,(u+(j%2?s*W-2:2))/1536,1-(v+(j<2?2:d*D-2))/1280)
   M.makeRotationFromEuler(rotate.set(rx,a,rz,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z)
   k.add(panel,paper.labels,M)
 }
 function bill(id,x,y,z,w,h,a=0,rz=0){
    paste('bills',x,y,z,w,h,a,0,rz,[id%4*.25,floor(id/4)/3,.25,1/3])
 }
 function flyer(x,y,z,w,h,u=0,v=0,a=0){
   const e=max(w,h),U=max(.085,w/e*.69),D=max(.085,h/e*.69)
   paste('stickers',x,y,z,w,h,a,0,0,[u*(1-U),v*(1-D),U,D])
 }
 function lantern(x,y,z,W,D,red,turn=0){
   const rows=[[-.461,.257],[-.396,.401],[-.287,.476],[0,.508],[.29,.464],[.406,.393],[.459,.259]]
   const g=new T.LatheGeometry(rows.map(([h,r])=>new T.Vector2(r,h)),k.eco?8:10,-PI)
   const [u,v,w,d]=prints[red?'ale':'lantern'],attr=g.attributes.uv
   for(let i=0;i<attr.count;i++){
     const a=(attr.getX(i)-.5)*2+.5
     attr.setXY(i,(u+6+(w-12)*min(1,max(0,a)))/1536,1-(v+6+(d-12)*(1-attr.getY(i)))/1280)
   }
   k.add(g,paper.labels,M.makeRotationY(turn).scale(V.set(W,D,W)).setPosition(x,y,z))
   g.dispose()
   for(let j of [-1,1])R(x,y+j*D*.424,z,x,y+j*D*.5,z,W*.31,black,9)
 }
 function frontFlags(t){
   const w=t.w,d=t.n===19?4.705:4.277,n=t.n===19?15:t.n===29?6:5
   const flags=[0x98948a,0xa39d93,0xb4ab9c,0xa9a69f,0xa9a191,0x898783]
   B(w*.5,-.137,d*.5,w-.009,.278,d-.007,0x524b45)
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
     const edge=j===2,q=i===3&&edge&&t.n!==31
     const x=(i+.5)*w/n,z=(j+.5)*d/3
     const y=q?.004:.009
     B(x,y-.049,z,w/n-.013,.098,d/3-.017,flags[(j*4+i+t.n)%6])
     if(q){
       B(x,.008,z,.91,.026,.797,iron)
       B(x,.025,z,.848,.022,.725,0x584e44)
       B(x,.038,z,.797,.013,.676,ash)
       for(let s of [-1,1]){
         B(x+s*.389,.049,z,.028,.017,.638,iron)
         B(x,.046,z+s*.308,.745,.013,.027,iron)
         B(x+s*.21,.047,z,.063,.013,.121,walnut)
       }
     }
   }
   shade(w*.5,.136,w*1.36,2.763,.017)
 }
 function stairPosters(t){
   const {y,w,count,tread,land,u,run}=t
   for(let i=1;i<count;i++){
     const h=y*(1-i/count),z=land+tread*(i-.5)
     B(u,h+.009,z,w-.025,.016,tread-.051,i%2?0x954b37:0x884535)
     for(let j=0;j<6;j++)k.plane(u-.756+j*.299,h-.079,z+tread*.5+.002,.009,.106,0x603830)
     if(i===3||i===6||i===7)flyer(u+.53*(i%2?1:-1),h-.088,z+tread*.5+.041,.34,.079,i/count,.061)
   }
   for(let s of [-1,1]){
     const x=u+s*(w*.5+.018)
     B(x,1.632,.391,.089,1.431,.089,iron)
     B(x,1.647,land,.067,.074,.895,iron)
     B(x,1.273,run*.5+.193,.087,.073,2.276,black,0,.617)
     B(x,.596,run-.024,.147,.981,.135,iron)
     flyer(x,.521,run+.079,.129,.776,.44,s<0?.16:.72)
     flyer(x+s*.086,.637,run-.024,.167,.775,.729,.32,s*H)
     B(x,.094,run,.237,.15,.206,0x59504a)
     for(let j=0;j<3;j++){
       const v=.607+j*.716,h=y*(1-(v-land)/(run-land))
       B(x+s*.015,.363+h,v,.083,.176,.103,0x4a4240)
       bill(3+j,x+s*.073,.507+h,v,.296,.427,s*H,.073*j)
     }
   }
 }
 // The cellar and upper store have different entrances. The sign
 // projects over the cellar handrails, clear of the brick stair to 25.
 function kenka(){
   const bar=0x1a1b1f,dark=0x261c18,blue=0x203040,oak=0x926033
   const X=5.057,W=.977,D=1.876
   B(5.092,1.317,.071,5.591,.239,.326,black)
   B(X,.581,-2.567,5.413,1.188,.129,walnut)
   B(X,1.164,-1.303,5.46,.163,2.681,dark)
   B(X,.977,-2.477,2.412,.087,.071,m.glow)
   B(X,.031,-1.122,2.104,.049,2.463,bar)
   for(const s of [-1,1]){
     B(X+s*.853,.589,-2.421,.139,1.151,.144,oak)
     B(X+s*1.832,.53,-.133,1.643,1.363,.279,walnut)
     B(X+s*1.817,.46,.084,1.483,.842,.127,iron)
     paste('board',X+s*1.613,.492,.17,.637,.817)
     paste('ale',X+s*2.173,.474,.172,.264,.754)
     const x=X+s*1.011
     B(x,.069,.98,.142,.16,1.966,ash)
     for(let j=0;j<6;j++){
       const z=.152+.342*j
       B(x,.465,z,.054,.932,.049,bar)
       if(!(j%5))B(x,.157,z,.114,.304,.109,bar)
     }
     B(x,.946,.966,.077,.07,1.907,bar)
     B(x,.196,.967,.063,.046,1.916,bar)
     R(x,.948,.023,x,.954,1.968,.033,oak,6)
   }
   const plane=new T.PlaneGeometry(2*W,D)
   plane.rotateX(-H).translate(X,.029,.924)
   k.add(plane,paper.cellar);plane.dispose()
   B(X,.031,1.894,W*2,.049,.08,bar)
   B(X,.057,1.931,W*2,.021,.026,0xe9b361)
   B(X,1.229,.675,4.89,.137,1.262,dark)
   B(X,1.303,1.297,4.727,.99,.164,bar)
   B(X,1.322,1.39,4.557,.863,.063,blue)
   paste('cellar',X,1.328,1.431,4.458,.818)
   B(X,1.812,1.309,4.834,.081,.331,bar)
   B(X,1.876,1.317,4.898,.077,.409,iron)
   B(X,.794,1.305,4.716,.062,.198,walnut)
   B(X,.746,1.309,3.821,.035,.093,m.glow)
   for(let s of [-1,1]){
     const x=X+s*2.237
     B(x,.982,1.229,.122,1.88,.122,bar)
     R(x,1.813,.159,x,1.872,1.34,.041,bar,5)
     R(x,1.907,1.233,x+.274*s,1.884,1.822,.036,iron,5)
     R(x+.274*s,1.879,1.821,x+.274*s,1.564,1.821,.017,iron,5)
     lantern(x+.274*s,1.147,1.821,.431,.838,false,s*.161)
     shade(x,1.188,1.96,2.257,.024)
   }
   // A little glazed tanuki, sake flask and a pile of menus by the well.
   G(3.416,0,1.573,.117,()=>{
     const pot=0x775235,chin=0xcead7f,soot=0x332821
     R(0,.028,0,0,.164,0,.309,0x62412c,10)
     S(.018,.448,0,.281,.367,.216,pot)
     S(.018,.394,.128,.219,.257,.146,chin)
     for(let s of [-1,1]){
       S(s*.133,.176,.139,.111,.086,.127,soot)
       S(s*.228,.454,.119,.094,.157,.102,pot)
       S(s*.156,.801,-.014,.085,.082,.064,soot)
     }
     S(.019,.681,.034,.246,.184,.198,pot)
     S(.017,.603,.21,.114,.067,.079,chin)
     S(.021,.65,.273,.064,.043,.042,soot)
     for(let s of [-1,1]){
       S(s*.105,.703,.21,.101,.077,.037,soot)
       S(s*.105,.712,.239,.046,.044,.028,ivory)
       S(s*.104,.716,.267,.023,.026,.013,black)
     }
     R(.017,.837,.051,.017,.881,.051,.298,oak,12)
     S(.017,.878,.049,.234,.073,.211,oak)
     R(.282,.1,.222,.282,.327,.222,.091,ivory,8)
     R(.282,.304,.221,.282,.398,.221,.047,ivory,7)
     R(.282,.269,.221,.282,.309,.221,.102,red,8)
   })
   G(6.707,0,1.504,-.279,()=>{
     B(0,.601,0,.684,1.151,.066,walnut)
     paste('board',0,.627,.044,.589,.951)
     for(let s of [-1,1])B(s*.291,.548,-.198,.061,1.167,.061,oak,0,.366)
     B(-.131,1.167,.051,.252,.06,.171,ivory)
     B(-.118,1.199,.064,.244,.019,.164,red)
   })
   G(7.537,0,1.021,H,()=>{
     B(0,3.431,0,1.141,1.453,.155,bar)
     for(let s of [-1,1]){
        paste('ale',0,3.602,.089*s,.738,.976,s<0?PI:0)
        tile('KENKA',0,2.924,.093*s,.941,.296,s<0?PI:0)
        B(.51*s,3.423,.003,.043,1.376,.183,gold)
     }
     B(-.031,4.269,.037,1.583,.089,.091,iron)
     B(.788,4.163,.027,.622,.064,.122,iron)
   })
 }
 // Original leather jackets, record sleeves and props in a deep
 // window. Split the display, fitting room and racks into build phases.
 function punkWindow(){
   const black=0x131318,leather=0x221b1e,dye=0xa42e2a,scarf=0xda9722
   const hall=0x611c21,ivory=0xdfcaa7,steel=0x908d85,denim=0x32495a
   function chandelier(x,y,z){
      R(x,y+.414,z,x,4.615,z,.02,gold,6)
      S(x,y+.314,z,.083,.161,.083,gold)
      for(let j=0;j<6;j++){
        const a=j*PI/3+.087,u=x+.364*sin(a),v=z+.364*cos(a)
        R(x,y+.199,z,u,y-.061,v,.021,gold,6)
        R(u,y-.061,v,u,y+.124,v,.032,gold,6)
        S(u,y+.159,v,.061,.104,.061,m.glow)
        R(u,y-.061,v,u,y-.166,v,.011,ivory,4)
        S(u,y-.202,v,.043,.069,.043,ivory)
      }
      S(x,y+.074,z,.066,.169,.066,m.glow)
   }
   function jacket(X,Y,Z,angle,dress,j){
      G(X,Y,Z,angle,()=>{
        const body=j!==1,bone=0xd9c4a4
        // Embossed lapels, straps, belt and the narrow cuffs of the arms.
        if(body){
           const verts=[[-.151,.471],[-.279,.403],[-.214,.183],[-.188,-.23],[-.221,-.371],[.219,-.371],[.182,-.213],[.198,.167],[.281,.399],[.121,.479],[.037,.37],[-.058,.376]]
           const g=new T.ExtrudeGeometry(new T.Shape(verts.map(([x,y])=>new T.Vector2(x,y))),{depth:.256,bevelEnabled:false})
           k.add(g,dress,M.makeTranslation(0,0,-.134));g.dispose()
           B(0,-.272,.128,.429,.091,.033,leather)
           B(.007,-.271,.156,.092,.069,.037,steel)
           R(.061,-.191,.145,.072,.361,.148,.013,steel,5)
           for(let s of [-1,1]){
             B(.094*s,.304,.154,.158,.314,.052,j===2?black:leather,0,0,.41*s)
             B(.122*s,-.066,.151,.096,.018,.022,steel,0,0,.214*s)
             for(let i=0;i<4;i++)S(s*(.11+.032*i),.439-.015*i,.094,.017,.022,.02,steel)
           }
           bill(3+j,-.114,.137,.174,.112,.151,0,-.156)
        }else{
           R(0,-.41,0,0,.5,0,.058,bone,8)
           R(-.243,.373,0,.243,.373,0,.049,bone,6)
           for(let i=0;i<6;i++){
             const y=.281-.081*i,u=.218-.008*i
             for(let s of [-1,1])R(.009*s,y-.032,.112,u*s,y+.032,0,.026,bone,6)
           }
        }
        for(let s of [-1,1]){
          const x=.246*s,u=.324*s,y=j===2&&s===1?.22:.013
          const v=(j===2&&s===1?.518:-.237),a=(j===2&&s===1?.422:.217)*s
          S(x,.351,0,body?.093:.064,body?.116:.064,body?.109:.067,dress)
          R(x,.373,0,u,y,.018,body?.09:.041,dress,7)
          R(u,y,.019,a,v,.158,body?.079:.035,dress,7)
          S(a,v-.03,.168,.063,.078,.064,bone)
          if(body){
            R(a,v,.161,a-.01*s,v+.094,.127,.087,leather,6)
            R(.088*s,-.294,-.013,.119*s,-.642,-.012,.103,j?leather:denim,7)
          }
          R(.101*s,-.467,-.012,.121*s,-.818,.012,body?.078:.039,body?black:bone,7)
          B(.124*s,-.81,.082,.172,.171,.32,leather)
          B(.123*s,-.911,.108,.184,.049,.327,black)
        }
        R(0,.337,.013,0,.518,.015,.069,bone,7)
        S(.011,.598,.012,.13,.168,.14,bone)
        if(body){
          S(.012,.721,-.018,.138,.094,.147,j?0x622930:black)
          B(.011,.611,.147,.258,.058,.027,black)
          B(.011,.603,.171,.119,.036,.023,steel)
          B(.011,.46,.033,.267,.068,.239,scarf)
          if(j===0)for(let i=0;i<6;i++)
             R(.023,.731,.078-.031*i,.017,.82+.043*sin(.655*i),.114-.049*i,.028,dye,4)
        }else{
          S(0,.534,.057,.104,.116,.108,bone)
          for(let s of [-1,1])S(.058*s,.618,.141,.048,.043,.031,black)
          S(.01,.571,.159,.026,.023,.011,black)
          B(.008,.525,.161,.118,.033,.014,black)
          for(let i=-2;i<=2;i++)B(.009+i*.023,.523,.174,.016,.037,.016,ivory)
          R(0,.738,.012,0,.814,.012,.207,black,12)
          R(0,.799,.012,0,.944,.012,.141,leather,10)
          R(0,.804,.012,0,.853,.012,.151,dye,10)
        }
      })
   }
   phases(function shopShell(){
     B(3.918,1.344,-2.508,7.527,.273,5.376,leather)
     B(3.938,4.626,-2.473,7.492,.218,5.301,dye)
     B(3.969,2.741,-5.224,7.594,3.595,.123,hall)
     paste('bills',3.937,3.148,-5.128,7.212,2.693)
     B(2.509,3.088,-.663,.264,3.593,1.647,black)
     for(let j=0;j<7;j++)B(.939+j*.944,4.457,-2.433,.141,.122,4.587,black)
     for(let j=0;j<3;j++){
       const x=1.232+j*2.396
       B(x,4.399,-3.672,1.853,.041,.086,m.glow)
       B(x,4.393,-.372,1.676,.041,.086,m.glow)
     }
     B(4.938,1.623,-.381,4.98,.332,.816,black)
     B(4.934,1.83,-.391,4.929,.093,.84,dye)
     B(4.969,1.913,-.386,4.991,.035,.841,walnut)
     B(5.1,1.716,.207,5.088,.512,.254,black)
     flyer(5.1,1.733,.346,5.032,.432,.031,.72)
     k.plane(5.113,3.186,.225,5.092,2.618,m.pane)
     for(let j=0;j<3;j++)B(2.613+j*2.477,3.03,.252,.081,2.635,.137,black)
     for(let j=0;j<2;j++){
        const x=2.546+5.011*j
        B(x,3.117,.19,.234,2.926,.309,black)
        flyer(x,3.124,.357,.232,2.793,.814*j,.372)
     }
     for(let j=0;j<6;j++)B(2.84+.899*j,4.264,.184,.462,.045,.184,m.glow)
     B(5.044,4.649,.177,5.454,.694,.424,black)
     B(5.062,4.317,.244,5.447,.062,.457,iron)
     paste('title',5.039,4.656,.408,5.338,.633)
     for(let j=0;j<4;j++){
       const x=2.967+j*1.4
       R(x,5.176,.203,x,5.157,.863,.022,iron,5)
       R(x,5.152,.823,x,5.063,.835,.089,black,7)
       S(x,5.041,.824,.066,.026,.062,m.glow)
     }
     chandelier(1.38,3.531,-1.803)
     chandelier(5.126,3.614,-1.942)
     k.night?.light(1.403,3.592,-1.864,0xffb54a,.76,'globe')
     k.night?.light(5.107,3.113,-1.134,0xff7750,.63,'globe')
   })
   phases(function racks(){
     const shades=[denim,dye,black,0x733031,0x365c56,leather,ivory]
     for(let i=0;i<3;i++){
       const x=1.841+i*2.224,z=-3.024-.663*(i%2)
       R(x-1.006,3.35,z,x+1.006,3.35,z,.035,steel,6)
       for(let s of [-1,1])R(x+s*.88,1.38,z,x+s*.88,3.357,z,.041,iron,5)
       for(let j=0;j<12;j++){
         const u=x-.856+j*.154,y=2.698+.081*sin(j*2.387)
         B(u,3.194,z,.022,.311,.022,steel)
         B(u,y,z,.095,.831,.497,shades[(i+j)%7],.231)
         B(u,y+.205,z+.161,.125,.397,.239,shades[(i+j)%7],.038,.21)
       }
       B(x,1.857,z,.93,.657,.571,walnut)
       bill(i+3,x,1.933,z+.311,.279,.394)
     }
     for(let j=0;j<6;j++){
       const x=3.161+j*.731
       if(j%2)bill(j+6,x,3.737,-1.387,.436,.552,.013,-.184)
       else paste('club',x,3.751,-1.426,.341,.628,.061,.018,.144)
       B(x,4.19,-1.439,.018,.614,.018,steel)
     }
   })
   phases(function stylista(){
     jacket(3.346,2.851,-.357,.24,black,0)
     jacket(4.652,2.86,-.291,-.087,ivory,1)
     jacket(6.435,2.848,-.421,-.26,dye,2)
     // Loose boots, records and stacks of denim at the sill.
     for(let i=0;i<3;i++){
        const x=3.889+1.499*i,z=-.152
        for(let j=0;j<4;j++)B(x,1.952+j*.068,z,.387,.057,.319,(j+i)%2?denim:leather,-.267+.106*j)
        bill(1+i,x,2.256,z+.039,.292,.359,.024,i*.107-.063)
     }
     for(let j=0;j<3;j++){
        const x=5.776+j*.183
        B(x,2.078,-.113,.151,.26,.186,leather)
        B(x,1.992,-.031,.171,.134,.296,black)
        B(x,2.108,-.02,.13,.027,.022,gold)
     }
     B(4.866,3.989,-.129,1.667,.319,.052,black)
     paste('revival',4.861,3.988,-.093,1.578,.288)
   })
   phases(function stickerDoor(){
     const x=1.271
     B(x,4.436,.099,2.225,.58,.412,black)
     B(x,3.849,.001,1.986,.788,.138,dye)
     paste('flag',x,3.991,.097,1.871,.357)
     for(let s of [-1,1]){
        const u=x+s*.942
        B(u,2.954,.058,.397,3.069,.314,black)
        flyer(u,2.916,.229,.372,2.928,s<0?.217:.739,s<0?.84:.06)
        B(x+s*.711,2.635,.062,.062,2.31,.19,gold)
        B(x+s*.37,2.582,-.022,.657,2.213,.063,s<0?0x2c1c1d:leather)
        if(s<0)flyer(x-.372,2.558,.027,.595,2.04,.663,.263)
        else paste('bills',x+.374,2.511,.029,.621,2.008,.019,0,0,[.5,0,.5,1])
        B(x+s*.077,2.627,.098,.048,.763,.094,black)
        R(x+s*.097,2.334,.136,x+s*.097,2.923,.136,.023,steel,7)
     }
     B(x,3.684,.087,1.428,.169,.113,leather)
     tile('OPEN',x,3.686,.152,.498,.135)
     arch(x,3.732,.236,.831,black)
     B(x,4.542,.208,2.194,.134,.27,leather)
     paste('hours',.346,2.607,.249,.35,.498,-.017)
     B(.343,3.61,.243,.338,.265,.119,black)
     tile('25',.34,3.613,.313,.288,.198)
     shade(1.282,.433,2.341,1.098,1.513)
   })
 }
 // Side returns are the first walls you see when approaching along the
 // street. Continue the shop lighting into them, behind the real shelving.
 function roomEnd(x,y,z,w,h,j,seed){
    east?.shopPane(x,y,z,w,h,{x,w,h,j,seed})
 }
 function roomSide(x,y,z,a,w,h,j,seed,color){
    G(x,y,z,a,()=>{
       roomEnd(0,0,0,w,h,j,seed)
       for(let s of [-1,1]){
          B(s*w*.49,0,.027,.091,h+.039,.084,color)
          B(0,s*h*.493,.031,w,.075,.089,color)
       }
    })
 }
 function teaShop(w){
    const white=0xe4dbcb,tea=0xa52b26,tin=0x929590,sage=0x41575a,pink=0xe7808c
    const right=w-3.652,split=right+.014,brown=0x865337,black=0x242220
    phases(function teaBar(){
       B(split,2.146,-2.182,.177,4.241,4.735,black)
       B(2.065,.527,-2.238,3.974,1.123,4.564,brown)
       B(2.039,3.809,-2.071,3.948,.394,4.637,white)
       B(2.037,2.841,-4.294,3.911,3.739,.146,pink)
       roomEnd(2.041,2.308,-4.209,3.729,2.483,9,421)
       roomSide(.184,2.366,-2.167,H,3.96,2.464,9,422,tea)
       roomSide(split-.105,2.34,-2.165,-H,3.954,2.527,9,423,tea)
       B(2.971,1.609,-2.102,1.918,.987,.676,brown)
       B(2.959,2.149,-2.087,1.974,.091,.737,white)
       for(let j=0;j<13;j++)B(2.118+j*.14,1.656,-1.747,.069,.817,.073,0xca9e73)
       for(let j=0;j<4;j++){
          const x=.837+j*.78
          paste(j%2?'pearl':'board',x,3.011,-4.181,.693,.796)
          R(x,3.614,-1.095,x,3.309,-1.095,.016,tin,4)
          S(x,3.211,-1.093,.135,.136,.133,m.glow)
          if(j<2)continue
          for(let i=0;i<3;i++){
             const a=x-.237+.216*i
             R(a,2.202,-1.934,a,2.341,-1.934,.067,[pink,brown,ivory][i],6)
             R(a,2.337,-1.934,a,2.363,-1.934,.073,white,6)
             R(a,2.36,-1.934,a+.022,2.434,-1.934,.014,tea,4)
          }
       }
       B(2.071,3.697,.188,3.939,.736,.353,white)
       paste('tea',2.066,3.716,.374,3.721,.684)
       B(1.251,3.229,.063,1.826,.253,.079,white)
       for(let s of [-1,1]){
         const x=1.258+s*.431
         B(x,1.312,.112,.804,.329,.113,black)
         B(x,3.185,.11,.819,.123,.117,black)
         B(x+.36*s,2.232,.115,.045,2.023,.089,black)
         k.plane(x,2.214,.184,.757,2.049,m.pane)
         if(s<0)paste('pearl',x,2.221,.213,.714,1.196)
         else paste('teaDoor',x,2.236,.213,.731,.347)
         R(1.267+s*.096,1.979,.275,1.267+s*.096,2.721,.275,.027,tin,6)
       }
       B(3.106,.652,.104,1.791,1.352,.263,tea)
       B(3.072,1.398,.145,1.775,.183,.293,white)
       k.plane(3.109,2.357,.154,1.744,2.047,m.pane)
       for(let s of [-1,1])B(3.101+s*.85,2.344,.194,.064,2.173,.152,black)
       paste('tea',3.095,.853,.257,1.58,.414)
       B(2.132,2.071,.123,.142,4.181,.252,white)
       G(.249,3.328,.821,H,()=>{
          B(0,0,0,1.389,.784,.122,white)
          for(let s of [-1,1])paste('tea',0,0,s*.072,1.311,.534,s<0?PI:0)
          B(0,.463,0,1.701,.071,.064,iron)
       })
    })
    phases(function annex(){
       const x=right+1.826
       B(x,.011,-2.208,3.487,.161,4.581,walnut)
       B(x,3.685,-2.095,3.478,.517,4.541,sage)
       B(x,1.885,-4.284,3.538,3.742,.106,brown)
       B(x,3.754,.162,3.536,.653,.395,black)
       paste('market',x,3.783,.376,3.31,.615)
       paste('bills',x,2.172,-4.213,3.091,2.373)
       for(let s of [-1,1])roomSide(x+s*1.624,1.713,-2.11,-s*H,3.992,3.096,8,452+s,sage)
       B(x,3.337,.247,3.527,.183,.467,sage)
       B(x,3.196,.31,3.393,.061,.231,m.glow)
       // Narrow independent shop bay on the right of the tea counter.
       for(let j=0;j<3;j++){
         const u=x+(j-1)*1.091
         k.plane(u,1.723,.086,1.036,3.019,m.pane)
         B(u,.148,.119,1.109,.231,.261,sage)
         B(u,2.628,.094,1.113,.101,.224,sage)
         B(u-.546,1.639,.123,.08,3.273,.201,sage)
       }
       B(x+1.643,1.634,.117,.087,3.372,.227,sage)
       R(x+.711,1.019,.267,x+.711,1.661,.267,.036,gold,6)
       paste('hours',x+1.256,1.741,.194,.476,.571)
       B(x-.522,.409,-.383,1.981,.641,.677,brown)
       B(x-.507,.746,-.381,2.071,.086,.716,white)
       for(let j=0;j<3;j++){
         const y=.84+.479*j
         B(x-.539,y,-.633,1.982,.062,.342,brown)
         for(let i=0;i<5;i++){
           const u=x-.553+.366*(i-2)
           B(u,y+.213,-.619,.328,.337,.037,walnut,0,-.186)
           bill((i+4*j)%12,u,y+.209,-.531,.317,.307)
         }
       }
       for(let t of [-1,1])B(x+.473*t,2.991,-2.13,.091,.075,3.877,m.glow)
       G(right+.637,0,.873,-.324,()=>{
         for(let s of [-1,1])B(0,.561,s*.178,.692,1.111,.049,black,0,-s*.29)
         for(let s of [-1,1])paste('bills',0,.571,.217*s,.609,.951,s<0?PI:0,-.29,0,[s<0?.25:.75,1/3,.25,1/3])
         shade(0,.192,1.386,1.217,.025)
       })
    })
 }
 // Dark timber returns, gold panel lettering, red trim and two
 // round tables between the shopfront and the municipal sidewalk.
 function mcCabe(w){
   const mahogany=0x511c15,black=0x181716,green=0x123929,brass=0xc8994e,amber=0xbd7e2f
   const C=w*.5
   phases(function publicHouse(){
      B(C,.012,-2.718,w-.133,.137,5.611,walnut)
      B(C,3.259,-2.729,w-.147,.564,5.631,black)
      B(C,1.864,-5.437,w-.213,3.787,.195,mahogany)
      B(C,3.315,.237,w-.282,.761,.438,black)
      paste('tap',C,3.351,.471,4.824,.653)
      B(C,3.748,.258,w-.099,.114,.516,mahogany)
      B(C,2.929,.286,w-.172,.113,.569,mahogany)
      B(C,2.815,.317,w-.24,.063,.522,brass)
      for(let s of [-1,1]){
        const x=C+2.355*s
        B(x,.547,.092,2.943,1.107,.212,mahogany)
        B(x,1.106,.264,2.976,.112,.333,black)
        B(x,.157,.167,2.96,.289,.277,black)
        k.plane(x,1.982,.143,2.978,1.742,m.pane)
        B(x,2.498,.249,2.893,.093,.165,mahogany)
        for(let i=-1;i<2;i++){
           const u=x+.899*i
           B(u,.644,.242,.781,.583,.067,black)
           B(u,.645,.291,.698,.506,.074,green)
           if(i!==-1)B(u-.452,1.958,.214,.071,1.792,.128,mahogany)
           R(u,2.713,-.851,u,2.362,-.851,.014,black,4)
           S(u,2.347,-.851,.105,.132,.103,m.glow)
        }
        B(C+s*.417,.354,.077,.771,.515,.273,green)
        k.plane(C+s*.419,1.621,.083,.751,2.036,m.pane)
        B(C+s*.404,2.577,.11,.807,.119,.168,black)
        B(C+s*.035,1.404,.166,.046,2.756,.107,mahogany)
        R(C+.142*s,.941,.324,C+.142*s,1.495,.324,.024,brass,7)
        for(let u of [C+s*.839,C+s*(C-.169)]){
          B(u,1.423,.218,.173,2.933,.321,mahogany)
          B(u,1.439,.383,.052,2.742,.096,brass)
          B(u,.241,.297,.281,.511,.414,black)
        }
        B(x,1.449,-4.489,2.976,2.721,.189,black)
        roomEnd(x,1.753,-4.367,2.821,2.076,42,s+434)
        roomSide(C+s*(C-.187),1.741,-2.211,-s*H,4.094,2.398,42,s+437,mahogany)
        for(let j=0;j<3;j++){
           const h=.947+j*.52
           B(x,h,-4.288,2.793,.066,.401,walnut)
           B(x,h-.046,-4.11,2.767,.033,.027,m.glow)
           for(let i=0;i<10;i++){
             const u=x+.249*(i-4.5)
             R(u,h,-4.189,u,h+.216,-4.189,.08,[amber,green,ivory,mahogany][(j+i)%4],5)
             R(u,h+.208,-4.19,u,h+.306,-4.19,.036,green,5)
           }
        }
        B(x,1.022,-2.641,2.753,.853,.743,0x603622)
        B(x,1.477,-2.621,2.837,.116,.856,0xc58d52)
        B(x,1.382,-2.199,2.722,.025,.034,m.glow)
        B(x,2.069,-.089,1.409,.437,.057,black)
        paste(s<0?'aleMenu':'PubLabel',x,2.073,-.047,1.354,.368)
        R(x,2.234,-.123,x,2.998,-.123,.021,iron,5)
      }
      for(let i=0;i<23;i++){
         let x=.231+i*(w-.462)/22,y=2.775-.222*sin(2*PI*i/22)**2
         S(x,y,.503,.051,.062,.052,i%5===3?m.glow:0x75c679)
         if(i)R(x,y+.048,.501,x-(w-.462)/22,2.823-.222*sin(2*PI*(i-1)/22)**2,.501,.013,black,4)
      }
      G(C-.628,.046,1.011,-.461,()=>{
         B(0,.526,.027,.714,1.103,.117,mahogany)
         paste('aleMenu',0,.746,.092,.636,.344);paste('PubLabel',0,.324,.092,.642,.387)
         for(let s of [-1,1])B(s*.291,.563,-.176,.071,1.117,.071,mahogany,0,.352)
      })
   })
   for(let s of [-1,1])phases(function gardenTable(){
      const center=C+2.346*s,depth=1.793+s*.067
      G(center,.009,depth,s*.126,()=>{
         const iron=0x222621,table=0x51402e
         R(0,.012,0,0,.071,0,.266,iron,10)
         R(0,.064,0,0,.752,0,.062,iron,7)
         R(0,.706,0,0,.772,0,.448,table,12)
         R(0,.772,0,0,.783,0,.439,0x8f6241,12)
         for(let j of [-1,1]){
           const x=.243*j,z=.059*s
           R(x,.787,z,x,.904,z,.045,j<0?amber:0x67391d,7)
           R(x,.901,z,x,.929,z,.048,ivory,7)
           G(.806*j,0,.053,-H*j,()=>{
             B(0,.425,0,.451,.066,.448,table)
             for(let a of [-1,1]){
               for(let b of [-1,1])R(.181*a,.018,.177*b,.172*a,.426,.159*b,.019,iron,5)
               R(.18*a,.404,-.188,.185*a,.876,-.243,.022,iron,6)
             }
             for(let h of [.665,.807])B(0,h,-.221,.421,.088,.046,table,0,-.117)
             const m=k.frame().elements,guests=k.parent.userData.diners??=[]
             guests.push([m[12],m[14],atan2(m[8],m[10]),m[13],.458,true,j*.053,true])
           })
         }
         shade(0,0,3.033,1.946,.015)
         const dark=0x18181a,at=(i,r,h)=>[r*cos(i*PI/4),h,r*sin(i*PI/4)]
         R(0,.753,0,0,2.69,0,.023,0xa89171,7)
         const face=(a,b,c,d,tone)=>{
           const g=new T.BufferGeometry()
           g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
           g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
           k.add(g,tone);g.dispose()
         }
         for(let i=0;i<8;i++){
            const a=at(i,1.311,2.211),b=at(i+1,1.311,2.211)
            face(b,a,at(i,.02,2.649),at(i+1,.02,2.649),i%2?black:0x312f2e)
            face(a,b,at(i+1,.021,2.624),at(i,.021,2.624),0x272221)
            face(b,at(i+1,1.311,2.067),at(i,1.311,2.067),a,dark)
            R(0,2.384,0,...a,.014,0x75573b,4)
            if(!(i%2))R(0,2.074,0,...at(i,.793,2.39),.012,iron,4)
         }
         G(0,2.137,0,.393,()=>paste('house',0,0,1.223,.857,.107))
      })
   })
 }
 // A raised central vein and a tapered tip. Thin, closed leaves give
 // both sides visible volume without a separate alpha queue.
 const sprig=near?new T.BufferGeometry():null
 if(near){
    sprig.setAttribute('position',new T.Float32BufferAttribute([
       0,0,0, 0,.94,.22, -.94,.43,.11, 0,.45,.72, .97,.49,.04,
       0,.544,-.16, 0,1.82,-.881
    ],3))
    sprig.setIndex([0,4,3,0,3,2,2,3,1,3,4,1,2,1,6,1,4,6,4,5,6,5,2,6,0,2,5,4,0,5])
    sprig.computeVertexNormals()
 }
 function restaurantRow(t){
    const {w}=t,d=w/3,tea=0xa44826,cherry=0x7d3326,paper=0xe7d9bf,coal=0x221f1e,stone=0xc5b8a6
    const brown19=0x8f5c36,colors=[0x5f3428,0x342923,0x92623e]
    // A single stone envelope with staggered handles and fascia plates,
    // then a separate room behind each of the upper and lower bays.
    B(w*.5,1.477,-2.736,w-.216,.363,5.918,coal)
    B(w*.5,4.936,-2.681,w-.237,.821,5.791,walnut)
    B(w*.5,2.562,-5.415,w-.316,5.436,.147,cherry)
    for(let i=1;i<3;i++)B(i*d,2.511,-2.631,.179,5.201,5.454,walnut)
    for(let i=0;i<3;i++)phases(function diningRoom(){
       G(d*(i+.5),0,0,0,()=>{
         const color=colors[i],name=['cheli','st21','house23'][i]
         const door=i===0?3.61-d*.5:i===1?0:d*.5-4.01
         roomEnd(0,3.078,-5.315,d-.386,2.834,10,541+i)
         for(const s of [-1,1]){
            roomSide(s*(d*.5-.193),3.083,-2.662,-s*H,5.12,2.771,10,591+i*2+s,color)
            G(s*(d*.5-.309),3.165,-1.578,-s*H,()=>{
               B(0,0,0,.846,1.317,.064,walnut)
               paste(i===1?'mango':'board',0,.014,.044,.74,1.21)
            })
         }
         B(0,4.96,.094,d-.047,.804,.349,stone)
         B(-1.003,4.965,.313,i===1?3.787:4.947,.741,.137,color)
         paste(name,-1.02,4.967,.406,i===1?3.433:4.776,.663)
         B(2.337,4.964,.294,1.697,.722,.169,color)
         paste(name,2.334,4.97,.389,1.618,.691)
         B(0,4.539,.257,d-.042,.127,.341,color)
         for(let j=-1;j<=1;j++){
            const x=j*2.6
            R(x,5.304,.262,x,5.408,.678,.024,coal,6)
            R(x,5.411,.662,x,5.294,.771,.044,coal,6)
            S(x,5.21,.779,.151,.064,.163,coal)
            S(x,5.188,.762,.091,.049,.092,m.glow)
         }
         // Reveals and elevated entrance. The mullions at the center
         // follow the two actual stair axes in the existing model.
         B(door,1.682,.017,2.224,.09,.397,stone)
         for(const s of [-1,1]){
            const left=s<0?-d*.5+.145:door+1.009,right=s<0?door-1.009:d*.5-.145
            const x=(left+right)*.5,a=right-left
            B(x,1.883,.055,a,.366,.279,color)
            for(let j=0;j<2;j++){
              const u=x+(j?1:-1)*a*.25
              k.plane(u,3.236,.064,a*.5-.039,2.606,m.pane)
              B(u,4.222,.133,a*.5,.069,.139,color)
            }
            for(let j of [-1,0,1])B(x+.5*a*j,3.186,.116,.093,2.715,.181,color)
            B(x,2.127,.19,a,.111,.137,color)
            const cx=door+s*.483
            k.plane(cx,3.036,.032,.894,2.626,m.pane)
            B(cx,1.791,.057,.982,.194,.127,color)
            B(cx,4.164,.053,.995,.109,.203,color)
            B(door+.029*s,2.917,.042,.039,2.392,.134,color)
            R(door+s*.193,2.605,.186,door+s*.193,3.411,.186,.027,gold,6)
            B(x,2.579,-4.428,a*.869,1.846,.457,color)
            for(let q=0;q<4;q++){
               const h=2.088+.428*q,X=x-.353*a
               B(x,h,-4.12,a*.854,.073,.237,gold)
               for(let k=0;k<4;k++)B(X+k*.234*a,h+.181,-4.115,.27,.281,.175,(k+q)%3?paper:cherry)
            }
            // Paper pendants over tables and the row of window plants.
            R(x,4.549,-1.082,x,3.828,-1.082,.013,iron,4)
            lantern(x,3.621,-1.089,.326,.526,i!==1,s*.291)
            B(x,2.51,-2.94,1.746,.131,.965,brown19)
            for(let n of [-1,1]){
               B(x+n*.65,2.055,-2.936,.109,.791,.744,brown19)
               R(x+n*.437,2.562,-2.908,x+n*.437,2.63,-2.91,.124,ivory,6)
            }
            for(let q=0;q<2;q++){
               const u=x+(q?1:-1)*a*.28
               R(u,1.819,-.383,u,2.243,-.383,.226,q?tea:walnut,7)
               for(let n=0;n<(k.eco?3:5);n++){
                 const phi=n*2.399+q*.982+i*.351,r=.119+.046*sin(n*1.35)
                 const a=u+r*cos(phi),b=-.381+r*sin(phi),h=2.58+.099*n
                 R(u,2.21,-.381,a,h,b,.009,0x49552e,4)
                 for(let j=0;j<(k.eco?3:5);j++){
                    const col=[0x295025,0x54682d,0x70913e,0x426525][(n+j*3+i)%4]
                    const ang=phi+j*2.401,p=.113+.023*sin(phi-j),frac=1-.069*j
                    M.makeRotationFromEuler(rotate.set(.127,ang,.356+.148*j,'YXZ'))
                      .scale(V.set(.031,p,.017)).setPosition(u+(a-u)*frac,2.21+(h-2.21)*frac,-.381+(b+.381)*frac)
                    k.add(sprig,col,M)
                 }
               }
            }
         }
         for(const s of [-1,1]){
            const x=s*(d*.5-.097)
            B(x,2.397,.258,.178,5.977,.319,stone)
            B(x,.246,.288,.24,.66,.397,ash)
            B(x,4.481,.312,.238,.201,.471,ivory)
         }
         const panel=i===2?'halo':i===1?'mango':'cheli'
         B(0,1.351,.216,d-.263,.394,.247,i===2?tea:paper)
         B(0,.096,.107,d-.254,.207,.347,coal)
         for(let j of [-1,1]){
            const x=j*2.514
            paste(panel,x,1.348,.357,2.482,.381)
            B(x,.514,-.238,2.386,.524,.736,i===2?tea:coal)
            B(x,.791,-.213,2.437,.038,.73,paper)
            for(let h=0;h<6;h++){
               const u=x+.353*(h-2.5)
               R(u,.818,-.179,u,1.044,-.179,.091,h%2?ivory:tea,7)
               R(u,1.035,-.181,u,1.078,-.181,.108,stone,7)
            }
            k.plane(x,.661,.183,2.656,.968,m.pane)
            B(x,.229,.277,2.782,.118,.196,paper)
         }
         for(let j=-1;j<=1;j++)B(j*1.216,.676,.209,.076,1.201,.164,color)
         B(0,.599,-3.117,2.547,1.335,.302,tea)
         paste(panel,0,.661,-2.937,2.285,.791)
         if(i!==1)return
         B(0,1.488,.522,2.603,.171,.721,brown19)
         G(0,0,1.192,.294,()=>{
           B(0,.61,-.031,.706,1.233,.066,coal,0,-.075)
           paste('board',0,.627,.032,.642,1.146,0,-.075)
           for(const s of [-1,1])B(s*.267,.57,-.266,.089,1.19,.079,walnut,0,.369)
         })
       })
    })
 }
 function sakeBar(t){
   const {w}=t
   const beam=0x4e3725,honey=0xb28152,black=0x211f1f,paper=0xead8aa
   B(w*.5,3.936,.174,w-.211,.579,.409,beam)
   B(w*.5,.996,-2.294,w-.253,.116,4.722,honey)
   B(w*.5,3.578,-2.253,w-.242,.181,4.445,black)
   B(w*.5,1.841,-4.324,w-.323,3.911,.113,honey)
   roomEnd(w*.5,2.262,-4.243,w-.411,2.351,42,551)
   for(let s of [-1,1])roomSide(w*.5+s*(w*.5-.182),2.243,-2.168,-s*H,3.941,2.368,42,s+531,beam)
   B(w*.5,.454,.048,w-.192,1.013,.147,walnut)
   paste('stone',w*.633,3.95,.405,4.91,.49)
   for(let j=0;j<6;j++){
     const x=.804+j*(w-1.648)/5
     k.plane(x,2.276,.064,1.127,2.313,m.pane)
     B(x-.571,2.301,.174,.069,2.557,.152,beam)
     R(x,3.447,-2.463,x,3.091,-2.463,.016,iron,5)
     lantern(x,2.861,-2.446,.271,.471,false)
     B(x,.501,.19,1.064,.717,.17,beam)
     for(let n=0;n<4;n++)B(x-.356+n*.233,.51,.289,.176,.598,.068,honey)
     if(j===0||j===1)continue
     B(x,1.639,-.192,1.132,1.196,.263,honey)
     B(x,2.268,-.138,1.145,.089,.528,walnut)
     R(x-.277,2.309,-.126,x-.277,2.364,-.125,.109,ivory,8)
     R(x+.19,2.32,-.298,x+.19,2.513,-.298,.082,j%2?blue:green,7)
     R(x+.19,2.511,-.298,x+.19,2.602,-.298,.034,ivory,7)
   }
   B(w-.314,2.208,.154,.117,2.541,.159,beam)
   for(let s of [-1,1]){
     B(1.335+s*.361,1.252,.097,.733,.404,.199,beam)
     B(1.338+s*.361,2.348,.138,.742,.078,.169,beam)
     R(1.351+s*.157,1.811,.284,1.351+s*.157,2.521,.284,.021,gold,6)
     B(1.318+.045*s,2.127,.153,.061,2.236,.173,walnut)
   }
   B(w*.5,3.517,.672,w-.107,.197,1.363,black,0,.159)
   B(w*.5,3.427,1.334,w-.13,.184,.137,beam)
   for(let j=0;j<8;j++){
      const x=.466+j*(w-.91)/7
      R(x,3.381,1.234,x,3.178,1.234,.024,iron,5)
      lantern(x,2.924,1.239,.379,.553,j===0||j===7,.281*sin(j*1.632))
   }
   B(5.102,1.329,.355,4.742,.082,.469,walnut)
   for(let j=0;j<16;j++)B(2.847+j*.302,.789,.584,.067,1.063,.084,beam)
   // Low guard along the restaurant areaway, clear of the first riser.
   for(let s of [-1,1])B(5.113+s*2.441,.677,.606,.184,1.282,.196,beam)
   G(6.875,0,1.287,-.343,()=>{
       B(0,.638,-.037,.684,1.192,.075,black,0,-.068)
       paste('board',0,.638,.013,.628,1.069,0,-.068)
       for(let s of [-1,1])B(s*.251,.576,-.257,.051,1.191,.049,honey,0,.32)
   })
   G(.347,3.32,1.076,H,()=>{
      B(0,0,0,1.812,.727,.126,walnut)
      for(let s of [-1,1])paste('stone',0,0,s*.076,1.701,.566,s<0?PI:0)
      B(.168,.482,0,2.061,.081,.079,black)
   })
 }
 function body(q,y,h,brick){
   const shape=new T.Shape(q.map(([x,z])=>new T.Vector2(x,-z)))
   const g=new T.ExtrudeGeometry(shape,{depth:h-y,bevelEnabled:false})
   g.rotateX(-H);g.translate(0,y,0)
   const {position:p,uv:u,normal:a}=g.attributes,c=new T.Color(brick),roof=new T.Color(0x76726c),cols=[]
   for(let i=0;i<p.count;i++){
     let x=p.getX(i),z=p.getZ(i),v=p.getY(i),top=a.getY(i)>.99
     const w=top?roof:c,shade=top?1.09:min(1.51,1.07+.044*v)
     cols.push(w.r*shade,w.g*shade,w.b*shade)
     u.setXY(i,(top?x:x*a.getZ(i)-z*a.getX(i))/3.03,(top?z:v)/2.935)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
   if(near&&east&&h>7)east.roofDeck(g,0xcac5be)
   k.add(g,mid?m.brick:brick)
 }
 function arch(x,y,z,r,c){
   for(let i=0;i<11;i++){
     let t=(i+.5)/11*PI
     B(x+cos(t)*r,y+sin(t)*r,z,.177,2*r*sin(PI/22)+.012,.158,c,0,0,t)
   }
   B(x,y+r,z+.035,.2,.235,.183,ivory)
 }
 function grille(x,z,y,w,h,n,c=iron){
   B(x,y+h,z,w,.058,.057,c);B(x,y+.07,z,w,.038,.04,c)
   for(let i=0;i<=n;i++){
     for(const a of [0,H,-H])k.plane(x+w*(i/n-.5),y+.5*h,z,.032,h,c,a)
   }
 }
 function landing(x,y,z,w,d,c){
   B(x,y,z+d/2,w,.14,d,c)
   B(x,y-.119,z+d-.034,w+.037,.076,.112,ash)
 }
 function escape(x,y,h,n,w,c,aboveDoor=false){
   const pitch=(h-y)/n,reach=min(w*.71,2.16)
   for(let j=0;j<n;j++){
     const a=y+j*pitch+.24,s=j%2?-1:1
     B(x,a,.553,w,.127,1.046,c)
     grille(x,1.048,a,w,.91,10,c)
     for(let d of [-1,1]){
       B(x+w/2*d,a+.9,.57,.049,.059,.976,c)
       B(x+w/2*d,a-.293,.5,.05,.064,1.2,c,0,-.59)
     }
     if(j===n-1)continue
     for(let dz of [.284,.899])R(x-reach*s*.5,a,dz,x+reach*s*.5,a+pitch,dz,.046,c,4)
     for(let i=0;i<9;i++){
       const u=x+reach*s*((i+.5)/9-.5),v=a+pitch*(i+1)/10
       for(const p of [-H,H])k.plane(u,v,.594,.281,.602,c,0,p)
       k.plane(u,v,.899,.281,.047,c)
     }
   }
   // Retract the moving ladder under the left-hand end of an active
   // storefront balcony. At full extension its stiles reached eye level.
   if(aboveDoor){x-=w*.5-.432;y+=1.271}
   if(house===25){x=2.66;y+=1.79}
   if(house===27){x=4.31;y+=1.997}
   for(let d of [-1,1])B(x+d*.284,y-.49,1.106,.044,3.28,.046,c)
   for(let i=0;i<10;i++){
      k.plane(x,y+.936-i*.298,1.142,.569,.038,c)
      k.plane(x,y+.951-i*.298,1.12,.569,.05,c,0,-H)
   }
 }
 function top(b,w,h,c){
   const {n}=b
   B(w/2,h-.087,.105,w-.061,.228,.524,c)
   if(!near)return
   B(w/2,h-.47,.088,w-.021,.55,.25,c)
   B(w/2,h-.717,.212,w-.041,.111,.22,c)
   const count=Math.round(w/.635)
   for(let j=0;j<count;j++){
     let x=w*(j+.5)/count
     B(x,h-.408,.226,.159,.464,.216,c)
     B(x,h-.226,.283,.199,.169,.218,c)
     if(n===8||n===12||n===17||n===36)B(x,h-.624,.213,.125,.146,.142,c)
   }
 }
 function windows(b,w,y,h,n,cols,side=false,modern=false){
   const {trim,n:id}=b,pitch=(h-y)/n,pad=id===1?.57:.31,dx=(w-2*pad)/cols
   const r=k.rng(b.id*197+floor(w*19)),fed=id===4||id===20
   const ww=modern?dx-.24:fed?1.18:min(1.34,.531*dx)
   const hh=modern?pitch-.67:min(2.32,pitch*.594)
   for(let j=0;j<n;j++){
     let row=y+j*pitch
     if(modern||[2,8,12,17,19,36].includes(id)&&j===n-1)B(w/2,row+.086,.037,w-.046,.184,.213,modern?trim:id===2?0x743e34:trim)
     for(let i=0;i<cols;i++){
       let x=pad+(i+.5)*dx,bot=row+(pitch-hh)*.416
       if(id===36&&!side)x+=.225*sin((i+1)*2.32)
       let v=bot+hh*.5,style=modern?25:floor(r()*8)
       if(east&&!fed&&!modern&&(side||style%3!==1))east.sash(+b.id+137*i+73*j,+b.id%4,x,v,.032,ww,hh)
       else tile(style,x,v,.032,ww,hh)
       if(!near)continue
       const lintel=id===36?0x955637:trim
       if(j>0&&!modern&&!fed){
         k.plane(x,bot-.052,.174,ww+.223,.119,trim)
         for(let s of [-1,1])k.plane(x,bot-.052+s*.059,.087,ww+.223,.173,trim,0,-s*H)
         k.plane(x,bot+hh+.051,.154,ww+.161,.143,lintel)
         k.plane(x,bot+hh-.021,.077,ww+.161,.155,lintel,0,H)
       }else{
         B(x,bot-.052,.087,ww+.223,.119,.178,modern?iron:trim)
         B(x,bot+hh+.051,.077,ww+.161,.143,.15,modern?iron:lintel)
       }
       if(modern){
         B(x-ww*.5-.052,v,.129,.151,pitch-.12,.304,trim)
         B(x,bot-.23,.143,dx-.02,.182,.264,0x9f704d)
       }else if(!side||id===36){
         for(let p of [-1,1])k.plane(x+p*(ww*.5-.018),v,.052,.067,hh,fed?ivory:iron)
         k.plane(x,v,.059,ww,.051,fed?ivory:iron)
       }
       if(fed)B(x,v,.076,.048,hh,.044,ivory)
       if(fed)for(let p of [-1,1])B(x,v+.244*hh*p,.077,ww,.027,.035,ivory)
       if(!side&&[7,8,10,12,13,17,24,26,30,35].includes(id)){
         B(x,bot+hh+.145,.091,ww+.307,.077,.195,trim)
         if(j===n-1||id===12)B(x,bot+hh+.12,.172,.199,.219,.121,stone)
       }
       if(!modern&&r()<.14){
         B(x,bot+.187,.17,.637,.356,.42,0xc7c2b3);B(x,bot+.211,.393,.524,.228,.027,0x4b4e49)
         for(let j=0;j<4;j++)k.plane(x,bot+.124+j*.052,.416,.503,.017,0x958d80)
       }
     }
   }
 }
 let recess=0,house=0
 function roof(b,corn){
   const {n,w,h}=b
   const raised=n===1||n===19,y=raised?h-(n===1?17.71:9.21):[4,20,12].includes(n)?h-(n===12?4.57:5.25):h
   recess=near&&![1,2,4,20,35,36].includes(n)?n===19||n===25?5.57:n===27||n===31?4.51:n===29?5.758:1.06:0
   house=n
   if(recess){
     const height=n===19?5.251:n===25?5.041:shop[n][2]===2?4.23:n===6||n===12?5.6:3.923
     const inset=[point(b,0,-recess),point(b,w,-recess),...b.poly.slice(2)]
     body(b.poly,height,y,b.brick)
     body(inset,-.35,height,b.brick)
     G(b.x,0,b.z,b.a,()=>{
       B(w/2,height/2,-recess+.047,w-.042,height,.09,black)
       for(let x of [.089,w-.089])B(x,height/2,-.5*recess+.023,.146,height,recess+.048,b.trim)
     })
   }else body(b.poly,-.35+(mid&&n===36?4.34:0),y,b.brick)
   G(b.x,0,b.z,b.a,()=>{
     if(raised){
       const inset=n===1?3.32:1.45,d=17.5
       B(w/2,(y+h)/2,-inset-d/2,w-.75,h-y,d,n===1?0xaf8065:0xccc9c3)
       if(mid)G(.375,0,-inset,0,()=>{
         windows(b,w-.75,y,h,n===1?4:3,n===1?7:9,false,true)
         if(n===1)G(0,0,-d,-H,()=>windows(b,d,y,h,4,4,true,true))
         B((w-.75)/2,h-.17,0,w-.44,.338,.239,iron)
       })
     }else if(y<h){
       const roofH=h-y
       B(w/2,y+roofH*.5,-9.89,w-.129,roofH,15.44,0x484845)
       B(w/2,y+roofH*.5,-1.128,w,.195,hypot(roofH,2.1),0x545457,0,1.135)
       if(mid)for(let i=0;i<(n===12?3:2);i++){
         const x=(i+1)*w/(n===12?4:3)
         B(x,y+1.44,-.917,1.394,2.521,1.237,stone)
         tile(3,x,y+1.45,-.276,1,1.94)
         if(near){arch(x,y+2.35,-.279,.683,stone);B(x,y+1.49,-.208,.062,2.02,.06,ivory)}
       }
     }
     if(!mid)return
     top(b,w,y,corn)
     if(near){
       B(w/2,y+.107,-.178,w,.217,.348,corn)
       if(!raised&&h===y){
         B(w*.2,h+.837,-7,1.08,1.68,1.12,0x855242)
         B(w*.2,h+1.629,-7,1.24,.182,1.24,ash)
         B(w*.62,h+.726,-10.022,2.54,1.51,2.58,0x948f84)
       }
     }
   })
   return y
 }

 function shopWindow(x,y,z,w,h,clr,slot=8,door=false){
   const use=house===19?(x>15?9:x<8?3:10):[9,29,31,6].includes(house)?42:[22,35].includes(house)?9:
     [5,7,11,13,15,28,30,33].includes(house)?10:[24,25,10,34].includes(house)?8:[2,32].includes(house)?20:17
   const room={x,w,h,j:use,seed:Math.round(house*1993+x*11)}
   const inside=near&&w>.911&&slot>=8&&slot<=15&&house!==4&&house!==20
   if(recess&&h>1.53&&!door){
     const d=recess
     if(!inside||!east?.shopPane(x,y+h*.5,z-d+.126,w-.098,h-.11,room))tile(slot,x,y+h*.5,z-d+.126,w-.098,h-.11)
     for(let p of [-1,1]){
       B(x+(w*.5-.043)*p,y+h*.5,z-.45,.083,h,1.083,clr)
       B(x,y+h*(p<0?.023:.976),z-.449,w,.094,1.078,clr)
     }
     k.plane(x,y+h*.49,z+.066,w-.131,h-.132,m.pane)
     const count=max(1,Math.round(w/1.47))
     for(let i=0;i<count;i++){
       const u=x+w*((i+.5)/count-.5)
       B(u,y+h-.481,z-.423,.389,.039,.216,m.glow)
       B(u,y+h-.451,z-.423,.457,.061,.255,iron)
       B(u,y+.773,z-.572,w/count-.038,.119,.633,wood)
       const tint=[red,green,stone,yellow][floor((house+i)%4)]
       for(let j=0;j<3;j++){
         let q=u+(j-1)*.232,a=j%2?.223:.341
         B(q,y+.839+.5*a,z-.46,.121,a,.148,j%2?tint:walnut)
         k.plane(q,y+.929,z-.374,.101,.075,ivory)
       }
     }
   }else{
     B(x,y+h*.5,z+.06,w,h,.1,clr)
     if(!inside||!east?.shopPane(x,y+h*.509,z+.121,w-.164,h-.199,room))tile(slot,x,y+h*.509,z+.121,w-.164,h-.199)
   }
   if(!near)return
   for(let p of [-1,1])B(x+p*(w*.5-.051),y+h/2,z+.129,.086,h,.075,clr)
   B(x,y+h-.396,z+.138,w,.048,.071,clr)
   B(x,y+.086,z+.149,w,.14,.106,clr)
   if(door){
     R(x+.321,y+.884,z+.235,x+.321,y+1.41,z+.235,.025,gold,6)
     B(x-.31,y+1.34,z+.148,.178,.201,.024,stone)
   }else if(w>2.2)B(x,y+h/2,z+.137,.065,h,.076,clr)
 }
 function sign(text,x,y,z,w,h,col){
   B(x,y,z,w,h,.145,col)
   tile(text,x,y,z+.079,w*.904,h*.77)
 }
 function awning(text,x,y,z,w,col){
   if(!near){sign(text,x,y,z+.239,w,.61,col);return}
   B(x,y+.241,z+.766,w,.094,1.46,col,0,.386)
   B(x,y-.202,z+1.436,w,.427,.062,col)
   tile(text,x,y-.19,z+1.479,min(w*.88,4.55),.344)
   B(x,y-.414,z+1.46,w,.027,.046,stone)
   for(const s of [-1,1])R(x+w*.456*s,y-.336,z+.079,x+w*.456*s,y-.053,z+1.371,.028,black,5)
 }
 function blade(text,x,y,w,c){
   G(x,y,.851,H,()=>{
     B(0,0,0,w,.876,.121,c)
     B(0,.603,0,w+.675,.073,.068,iron)
     for(let i of [-1,1]){
       tile(text,0,0,i*.068,w*.931,.58,i>0?0:PI)
       B(.34*i,.518,0,.043,.192,.042,iron)
     }
   })
 }
 function stairMesh(t,c){
   const {y,w,count,tread,land,run,u,apron}=t
   if(apron){
     B(u,-.116,run+apron/2,w,.26,apron,0x928a80)
     if(near&&apron>1.16)B(u,.015,run+apron/2,w,.002,.012,0x514d48)
   }
   if(!near){B(u,y*.5,run*.42,w,y,run*.86,c);return}
   B(u,y*.5,land*.5,w,y,land,c)
   shade(u,run*.58,2.21*w,1.587*run)
   for(let i=1;i<count;i++){
     const h=y*(1-i/count),z=land+tread*(i-.5)
     B(u,h*.5,z,w,h,tread,c)
     B(u,h-.021,z+.113,w+.052,.048,.067,stone)
   }
   for(let i of [-1,1]){
     const x=u+i*w*.5
     R(x,y+.856,.02,x,y+.856,land,.034,iron,6)
     R(x,y+.856,land,x,.956,run,.037,iron,6)
     for(let j=0;j<count;j++){
       let v=j/(count-1),z=land+(run-land)*v
       B(x,y*(1-v)+.433,z,.033,.935,.036,iron)
       if(j%2===0)B(x,y*(1-v)+.628,z,.067,.079,.069,iron)
     }
     B(x,.474,run,.098,.941,.116,iron)
     S(x,.977,run,.079,.091,.079,iron)
   }
 }
 function stoopFront(t){
   const {n,w}=t,[name,color,,sub]=shop[n],step=steps.find(q=>q.b===t)
   const {u,y,w:sw}=step,left=u<w/2,s=left?1:-1
   const gap=w-sw-.87,x=left?w-.21-gap/2:.21+gap/2,fed=n===4||n===20
   const btm=y+.034
   for(let q of steps)if(t===q.b)stairMesh(q,n===25?0x8d4b43:0x877264)
   if(n===19&&near){restaurantRow(t);return}
   if(n===31&&near){sakeBar(t);return}
   if(n===27&&near){teaShop(w);return}
   if(n===25&&near){
     stairPosters(step)
     kenka()
     punkWindow()
     return
   }
   if(n===19){
     for(let i=0;i<3;i++){
       const x=w*(i+.5)/3
       shopWindow(x,y,0,w/3-.31,2.95,stone,10+i,i!==1)
       if(near){
          for(let j=0;j<5;j++)B(x+(j-2)*w/15,y+1.477,.169,.068,2.893,.107,i===1?iron:stone)
          B(x,y+.179,.174,w/3-.312,.274,.11,i===1?iron:wood)
          for(let s of [-1,1])B(x+s*.693,y+1.363,.191,.069,2.751,.11,iron)
       }
       sign([name,sub,'CHAHALO'][i],x,5,.182,w/3-.192,.739,i===1?black:color)
       shopWindow(x,0,0,w/3-.42,1.52,iron,11+i)
     }
     if(near)for(let j=0;j<=6;j++)B(w*j/6,2.8,.229,.225,5.5,.227,stone)
     return
   }
   B(u,y+1.18,.103,sw-.167,2.36,.153,fed?0x64392a:walnut)
   if(!fed)tile(11,u,y+1.399,.19,sw-.395,1.683)
   if(near){
     if(fed||n===25){
       B(u,y+2.46,.117,sw-.13,.453,.104,black)
       arch(u,y+2.231,.178,sw*.468,fed?stone:black)
     }
     for(let i of [-1,1]){
       B(u+i*(sw*.5-.028),y+1.144,.164,.125,2.325,.164,fed?stone:iron)
       if(fed)for(let j of [0,1])B(u+i*.384,y+.57+1.003*j,.184,.539,.874,.04,n===4?ivory:0x552822)
     }
     B(u-.045,y+1.221,.246,.048,.343,.04,gold)
       tile(n===25?'OPEN':name.length<4?name:sub,u,y+2.141,.242,sw*.706,.203)
   }
   if(fed){
     for(let i of [-1,1]){
       shopWindow(x+i*gap*.253,y+.18,0,1.322,2.53,ivory,4)
       B(x+i*gap*.253,y+1.44,.167,.033,2.5,.057,ivory)
     }
     shopWindow(x,.028,0,gap,1.439,ash,13)
     if(near)grille(x,1.005,y,gap,.831,15)
     landing(x,y-.137,.01,gap,1,ash)
     return
   }
   const height=n===25?2.94:2.35
   shopWindow(x,btm,0,gap,height,color,n===25?10:n%3+9)
   if(n===25){
     tile(26,x,1.143,.219,gap*.817,.715)
     sign(name,x,y+height+.32,.212,gap,.662,black)
     B(x,.398,.071,gap,.786,.148,iron)
     tile(29,x,.406,.171,2.464,.788)
     for(let p of [-1,1])tile(28,x+p*1.634,.384,.181,.59,.729)

     return
   }
   sign(name,x,btm+height+.291,.17,gap,.621,color)
   shopWindow(x,.041,0,gap,y-.094,iron,8+n%4)
   if(near){
     tile(sub,x,y-.189,.181,gap*.528,.223)
     grille(x,.757,.054,gap,.77,10)
     if([7,9,11,31].includes(n))blade(sub,w-.37,3.68,1.306,color)
     B(x,btm,.282,gap+.088,.083,.481,ash)
   }
 }
 function standard(n,w,name,color,kind,sub,room){
   const stripe=kind===1
   if(n===6||n===12){
     const h=n===6?5.31:4.87
     for(let j=0;j<3;j++){
       let x=w*(j+.5)/3
       shopWindow(x,.08,0,w/3-.22,h-.57,n===6?iron:stone,j===1?12:9,j===1)
       if(near)arch(x,h-.835,.156,w/6-.27,n===6?0x5a5450:stone)
     }
     sign(name,w/2,n===6?2.708:h+.389,.273,n===6?w*.485:w-.074,n===6?.626:.489,n===6?0x732a28:walnut)
     if(n===6){
       sign(sub,w/2,5.91,.194,w*.703,.78,black)
       if(near){landing(w/2,6.361,.013,w,.983,iron);grille(w/2,1.041,6.435,w,.987,19);B(w/2,7.749,.733,w,.193,1.614,iron,0,.124)}
     }
     return
   }
   const tint=n===2?0x61342e:[13,26,35].includes(n)?walnut:iron
   const door=min(1.512,w*.259),dw=(w-door-.341)*.5
   if(!room)for(let j=0;j<2;j++){
     const x=.101+dw*.5+j*(dw+door+.132)
     shopWindow(x,.076,0,dw,2.858,tint,8+floor(n+j*2)%8)
     if(near){
       B(x,.321,.192,dw-.032,.394,.23,color)
       tile(j===1?28:16+floor(n)%3,x-dw*.25,1.25,.205,.567,.772)
     }
   }
   if(!room)shopWindow(w/2,.052,0,door,2.904,tint,15,true)
   if(stripe)awning(name,w/2,3.13,.061,w-.077,color)
   else sign(name,w/2,3.367,room ? .381 : .175,w-.095,.858,color)
   if(near){
     shade(w*.5,.033,1.597*w,1.831)
     if(room){
       const top=room.head+room.floorOffset
       // Existing blades, valances, fixtures and A-boards stay on the
       // building, outside the cut. A clear 1.42 m doorway is supplied
       // by the shared room, including its own head, threshold and leaf.
       for(let s of [-1,1]){
         const x=w*.5+s*(room.w*.5-.04)
         B(x,top*.5,.236,.132,top,.036,color)
         B(x,.218,.206,.18,.431,.208,tint)
         B(x,top-.049,.217,.195,.103,.183,tint)
       }
       B(w/2,top-.042,.272,w-.252,.062,.092,tint)
       const plate=min(1.395,.562+sub.length*.107)
       B(w/2,top-.273,.116,plate,.239,.071,tint)
       tile(sub,w/2,top-.273,.162,plate-.076,.168)
       for(let s of [-1,1])B(w*.5+s*(plate*.5-.063),top-.134,.119,.018,.109,.021,gold)
     }else if(sub)tile(sub,w/2,2.357,.163,door*.85,.192)
     for(let x of [.056,w-.056])B(x,1.925,.111,.138,3.764,.239,tint)
     if([2,5,13,15,18,28,30,32].includes(n))blade(sub,w-.292,3.93,1.272,color)
     if([5,13,30,32].includes(n)){
       for(let s of [-1,1]){
         B(w*.5+s*1.5,3.717,.484,.043,.047,.652,iron)
         S(w*.5+s*1.5,3.64,.788,.112,.113,.143,iron)
         S(w*.5+s*1.5,3.588,.734,.103,.065,.108,m.glow)
       }
     }
     if([15,28,31,35].includes(n))for(let i=0;i<6;i++){
       const x=.613+(w-1.226)*i/5
       S(x,2.66,.439,.154,.227,.168,i%2?red:ivory);B(x,2.893,.445,.044,.186,.039,iron)
     }
     if([13,15,17,28,30,32,34.5].includes(n)){
       shade(w-.921,.95,1.161,1.27)
       G(w-.921,0,.95,-.19,()=>{
         for(let p of [-1,1])B(0,.524,.179*p,.694,1.094,.044,wood,0,-.278*p)
         tile(28,0,.587,.347,.604,.868)
       })
     }
   }
 }

 function poetica(){
   const c=0x6b4d46,plaster=0xb1a893,pearl=0xd9cfba,plum=0x513932
   const edge=(w,start,end,side)=>{
     const a=(x,d)=>B(x,1.985,.035,d,3.986,.249,c)
     B(w/2,3.451,.037,w,1.122,.264,c)
     tile('POETICA COFFEE',w/2,3.513,.182,w*.694,.552)
     if(!near){shopWindow(w/2,0,.036,w,2.934,c,10);return}
     tile('131 SECOND AVE',w/2,3.094,.182,2.89,.184)
     for(let x of [0,w,start,end])a(x,.163)
     B(w/2,2.797,.046,w,.106,.199,plum)
     for(let [x,X] of [[0,start],[end,w]]){
       const n=max(1,Math.round((X-x)/2.28)),pitch=(X-x)/n
       for(let i=0;i<n;i++){
         const t=x+(i+.5)*pitch
         if(i)a(t-pitch*.5,.092)
         B(t,.263,0,pitch,.502,.181,c)
         B(t,.507,.02,pitch,.079,.275,plum)
         k.plane(t,1.637,.004,pitch-.107,2.26,m.pane)
         if(pitch>1.45){
           tile('POETICA COFFEE',t,1.717,.014,pitch*.69,.204)
           tile('NEW YORK CITY',t,1.545,.014,pitch*.43,.093)
         }
       }
     }
     // Door leaf folded against the jamb. The doorway itself remains clear.
     G(start+.11,.053,.006,-1.43,()=>{
       for(let x of [0,.933])B(x,1.303,0,.084,2.627,.088,plum)
       for(let y of [.109,2.591])B(.467,y,0,.94,.125,.094,plum)
       k.plane(.471,1.355,0,.835,2.284,m.pane)
       R(.798,.895,.087,.798,1.45,.087,.021,gold,7)
       tile('OPEN',.48,1.788,.007,.461,.202)
     })
     if(!side)blade('COFFEE',w-.22,3.563,1.39,c)
     for(let x of [w*.28,w*.719]){
       R(x,3.791,.208,x,3.917,.489,.033,iron,6)
       S(x,3.869,.531,.153,.084,.153,iron)
       S(x,3.826,.529,.109,.044,.109,m.glow)
     }
   }
   edge(9.85,1.38,2.954,false)
   G(0,0,-10,-H,()=>edge(10,7.82,9.56,true))
   if(!near)return
   B(4.925,3.874,-5,9.85,.215,10,plum)
   B(9.754,1.92,-5,.195,3.84,10,0x53504b)
   B(4.925,1.936,-9.947,9.79,3.87,.154,plaster)
   k.plane(4.925,.046,-5,9.85,10,m.floor,0,-H)
   B(4.925,.011,-5,9.85,.051,10,ash)
   for(let j=0;j<6;j++)B(4.94,3.741,-.32-j*1.78,9.68,.14,.139,walnut)
   for(const x of [2.59,4.05,5.51,6.97])shade(x,-6.497,4.763,3.28,.056)
   shade(9.19,-4.971,2.461,14.18,.057)
   B(2.174,.061,-.608,1.52,.024,.98,0x493c35)
   function lamp(x,z){
     R(x,2.577,z,x,3.786,z,.013,black,5)
     R(x,2.586,z,x,2.71,z,.086,gold,8)
     S(x,2.484,z,.175,.186,.175,m.glow)
     R(x,2.526,z,x,2.561,z,.209,walnut,12)
     S(x,2.292,z,.023,.039,.023,gold)
   }
   for(const x of [1.11,4.74,8.64])for(const z of [-1.87,-4.37,-7.15,-9.05])lamp(x,z)
   function frame(x,y,z,w,h,id){
     B(x,y,z,w+.119,h+.112,.066,walnut)
     B(x,y,z+.033,w+.06,h+.052,.04,gold)
     tile(id,x,y,z+.061,w,h)
   }
   G(9.608,0,-5,H*-1,()=>{
     B(0,.69,0,9.619,1.28,.094,walnut)
     for(let i=0;i<44;i++)B(-4.71+i*.218,.69,.053,.047,1.23,.061,wood)
     B(0,1.315,.031,9.621,.11,.147,gold)
     for(let i=0;i<8;i++)frame(-4.29+1.17*i,2.151+.19*sin(i),.016,.754,i%2?.787:1.074,21+i%4)
   })
   // Ribbed walnut bar, a stone lip, pastry vitrine and backbar equipment.
   B(5.034,.555,-6.729,6.46,1.009,1.13,wood)
   B(5.034,1.079,-6.729,6.581,.117,1.244,pearl)
   B(5.034,.14,-6.724,6.53,.159,1.175,walnut)
   for(let i=0;i<66;i++)B(1.862+i*.0976,.61,-6.15,.033,.867,.061,walnut)
   R(1.948,.224,-6.048,8.149,.224,-6.048,.027,gold,7)
   B(5.51,.528,-9.373,7.236,1.03,.836,0x6f5141)
   B(5.51,1.075,-9.373,7.292,.089,.866,pearl)
   for(let i=0;i<8;i++)B(2.36+i*.882,.595,-8.931,.779,.66,.043,walnut)
   frame(4.164,2.327,-9.829,1.564,1.477,19)
   frame(5.97,2.327,-9.829,1.564,1.477,20)
   for(let t of [2.164,8.092])for(let h of [1.59,2.278,2.966]){
     B(t,h,-9.643,1.889,.066,.395,wood)
     for(let i=0;i<6;i++){
       const x=t-.723+.286*i
       B(x,h+.198,-9.619,.192,.327,.156,i%3===1?c:i%2?0xb58c51:green)
       B(x,h+.237,-9.524,.138,.109,.017,ivory)
       B(x,h+.306,-9.504,.101,.016,.019,walnut)
     }
   }
   function cup(x,y,z,coffee=false){
     R(x,y,z,x,y+.132,z,.051,ivory,9)
     R(x,y+.129,z,x,y+.139,z,.055,coffee?wood:black,9)
     R(x,y+.053,z,x,y+.097,z,.052,c,8)
   }
   for(let x of [2.64,4.84])for(let z of [-6.188,-7.09])B(x,1.472,z,.046,.678,.043,gold)
   for(let y of [1.171,1.478,1.797])B(3.74,y,-6.639,2.233,.037,.966,pearl)
   for(let j=0;j<2;j++)for(let i=0;i<6;i++){
     let x=2.842+i*.354,y=1.239+j*.31
     B(x,y-.034,-6.514,.291,.022,.579,ivory)
     for(let a of [-1,1]){
       S(x,y+.024,-6.515+a*.132,.119,.074,.082,j?0xb87937:0xd49b54)
       if(!j)S(x,y+.067,-6.515+a*.132,.064,.033,.05,0x976335)
     }
   }
   k.plane(3.736,1.474,-6.161,2.145,.603,m.pane)
   B(6.691,1.399,-6.742,1.416,.524,.622,0xc1bdae)
   B(6.691,1.463,-6.405,1.346,.227,.091,c)
   tile('ESPRESSO',6.691,1.449,-6.351,1,.148)
   for(let j=0;j<6;j++)cup(6.159+j*.203,1.668,-6.611)
   for(let i=0;i<2;i++){
     const x=7.679+.304*i
     R(x,1.171,-6.681,x,1.542,-6.681,.097,black,9)
     R(x,1.525,-6.681,x,1.764,-6.681,.126,walnut,9)
     B(x,1.782,-6.681,.258,.047,.258,iron)
   }
   B(5.486,1.177,-6.416,.364,.069,.348,iron)
   B(5.486,1.39,-6.431,.389,.265,.044,black,0,-.24)
   for(const z of tables){
     shade(.85,-z,3.218,2.39,.055)
     shade(1.688,-z,.92,.77,.058)
     B(.395,.294,-z,.646,.481,1.65,walnut)
     B(.406,.502,-z,.663,.128,1.669,c)
     B(.188,.791,-z,.146,.66,1.668,c)
     for(let i=0;i<7;i++)S(.251,.842,-z-.686+i*.234,.092,.283,.132,plum)
     G(1.097,0,-z,0,()=>{
       B(0,.793,0,.728,.085,.911,wood)
       R(0,.089,0,0,.762,0,.061,iron,6)
       R(0,.06,0,0,.122,0,.264,iron,9)
       cup(-.175,.84,.192,true);cup(.178,.84,-.224)
       B(.594,.479,0,.434,.065,.426,wood)
       B(.777,.775,0,.054,.173,.436,wood)
       for(let s of [-1,1])for(let q of [-1,1])R(.592+.178*s,.055,.164*q,.592+.165*s,s>0?.851:.46,.164*q,.021,walnut,5)
       k.diningSeat?.(-.635,0,H,.566,.046,true)
       k.diningSeat?.(.594,0,-H,.512,.046,true)
     })
   }
   for(let z of [-1.633,-3.97]){
     shade(8.912,z,2.713,2.593,.055)
     B(8.923,.448,z,1.062,.803,.955,wood)
     B(8.923,.893,z,1.154,.09,1.08,pearl)
     for(let j=0;j<3;j++)for(let i=0;i<5;i++){
       B(8.482+i*.217,1.096,z+.304*(j-1),.171,.317,.15,[wood,plum,green][j])
       B(8.384+i*.217,1.092,z+.304*(j-1),.022,.12,.108,ivory)
     }
   }
   B(4.488,3.133,-6.312,4.148,.536,.121,plum)
   tile('POETICA COFFEE',4.488,3.133,-6.244,3.179,.444)
   for(let s of [-1,1])R(4.488+s*1.731,3.374,-6.312,4.488+s*1.731,3.778,-6.312,.026,gold,6)
 }

 function facade(t){
   const {n,w,trim,bays,f}=t,modern=n===1
   const corn=[2,6,8,25,36,35,34,10,27].includes(n)?0x464b47:trim
   const roofY=roof(t,corn)
   if(!mid)return
   const skip=n===1||n===36?[t.poly.length-1]:n===2||n===35?[1]:[]
   if(east&&near)east.rim(t.poly,roofY,t.f,+t.id,skip,near)
   const [name,color,kind,sub]=shop[n]
   const room=near&&restaurants.includes(t)&&k.portals?.byBin(t.id)
   const open=room?.outerRing&&room
   const y=modern?5.37:n===6?7.7:n===12?5.58:n===19?5.49:n===25?5.13:n===4||n===20?5.04:n===36?4.05:kind===2?4.26:3.876
   const rows=modern?4:n===19?3:n===12?3:n===4||n===20||n===6?2:f-1
   G(t.x,0,t.z,t.a,()=>{
     windows(t,w,y,roofY,rows,bays,false,modern)
     B(w/2,y-.081,.136,w-.038,.191,.341,corn)
     if(near&&aproned.includes(t))frontFlags(t)
     if(near&&![1,2,6,12,19,20,29,31,36].includes(n)){
       const base=n===25?5.35:y
       escape(w*(n===4?.684:n%3? .516:.453),base,roofY,rows,min(3.46,w*.477),n===4?black:0x252421,open)
     }
     if(n===19&&near)for(let i=0;i<2;i++)escape(5.16+i*13.62,y,roofY,rows,3.546,iron)
     if(n===36&&near){
       tile(30,2.611,5.265,.053,1.906,1.073)
       tile(31,8.096,5.083,.059,2.147,1.143)
     }
     if(n===1||n===2||n===35||n===36){
       const end=n===2||n===35,d=n===1?22.31:n===2?23.29:n===35?14.46:10.107
       const q=t.poly[end?2:t.poly.length-1],left=end?t.poly[1]:q,right=end?q:t.poly[0]
       G(end?w:cos(t.a)*(q[0]-t.x)-sin(t.a)*(q[1]-t.z),0,end?0:-d,atan2(left[1]-right[1],right[0]-left[0])-t.a,()=>{
         windows(t,d,y,roofY,rows,n===1?5:n===36?4:n===2?8:6,true,modern)
         top(t,d,roofY,corn)
         if(n!==36){
           B(d/2,y-.082,.102,d-.054,.178,.301,corn)
           if(modern){
             for(let i=0;i<5;i++)shopWindow(d*(i+.5)/5,0,0,d/5-.166,y-.15,iron,25,i===2)
           }else if(n===2){
             standard(2,d*.637,'BAGEL CAFE',color,1,'PIZZA')
             G(d*.637,0,0,0,()=>standard(2,d*.363,'PIZZA',color,1,'OPEN'))
             sign('ST. MARKS HOTEL',d*.37,roofY+.448,.122,9.31,.991,green)
           }else standard(35,d,'XING FU TANG',black,0,'MATCHA')
         }else if(near)escape(5.03,y,roofY,rows,3.06,iron)
       })
     }
     if(modern){
       for(let j=0;j<7;j++)shopWindow(w*(j+.5)/7,0,0,w/7-.194,5.212,iron,25,j===2)
       sign(name,w*.356,4.139,.218,4.45,.641,color)
       return
     }
     if(n===35){
       for(let i=0;i<4;i++)G(w*i/4,0,0,0,()=>standard(n,w/4,[name,'RAMEN','STUDIO',sub][i],i%2?iron:color,i%2===0?1:0,i===0?'TEA HOUSE':'OPEN'))
       return
     }
     if(n===36){
       B((w+9.85)/2,1.808,-4.951,w-9.85,4.341,9.888,0x996445)
       poetica()
       G(9.85,0,0,0,()=>{
         for(let i=0;i<3;i++)G(i*(w-9.85)/3,0,0,0,()=>standard(n,(w-9.85)/3,['STUDIO','i-vape','PIZZA'][i],i===2?red:black,i===2?1:0,'OPEN'))
       })
       return
     }
     if(n===2){
       sign('ST. MARKS HOTEL',w*.618,roofY+.449,.134,9.38,1.017,green)
       sign('ST. MARKS HOTEL',w*.642,roofY-4.518,.131,9.08,.68,green)
       standard(2,w*.35,'STUDIO',iron,0,'OPEN')
       G(w*.35,0,0,0,()=>standard(2,w*.65,name,color,1,sub))
       return
     }
     if(n===29&&near){mcCabe(w);return}
     if(kind===2)stoopFront(t)
     else standard(n,w,name,color,kind,sub,open)
   })
 }
 G(b.x,0,b.z,b.ry,()=>{
   const span=near?1:mid?6:lots.length
   phases(...Array.from({length:Math.ceil(lots.length/span)},(_,i)=>function streetFront(){
     for(let j=i*span;j<Math.min((i+1)*span,lots.length);j++)facade(lots[j])
   }))
 })
}
L.stmarks={label:'St Marks Place',lon:-73.98879046183826,lat:40.72906724833484,north:29,w:190,depth:90,h:43.66,
 bins:lots.map(q=>q.id),ignoreBins:[cafe.id],walls,build,walk,phased:true,phaseMid:true,
 init(k,b){
   // The Second Avenue corner is occupied by the modeled cafe. Its
   // original two doors, furniture, guests, walls and walk stay intact.
   const [dx,dz]=point(cafe,2.165,0),c=cos(b.ry),s=sin(b.ry)
   ;(k.landmarkRetail??=[]).push({
     id:cafe.id,manual:true,landmark:true,name:'POETICA COFFEE',label:'Poetica Coffee',
     title:'Poetica Coffee',num:131,street:'Second Avenue',kind:'coffee',w:4.28,depth:5.865,
     x:b.x+dx*c+dz*s,z:b.z-dx*s+dz*c,ry:b.ry+cafe.a,y:(k.height?.(b.x,b.z)??0)+.046,
     gap:.134,head:2.713,h:3.24,walls:[]
   })
   const rooms=[{id:1006748,trim:0x8b271d,cutReach:1.84}]
   const base=k.height?.(b.x,b.z)??0
   for(const t of restaurants){
     const p=k.originalPortals?.byBin(t.id)
     if(!p||p.num!==t.n||p.n!==1||Math.abs(p.w+.36-t.w)>.04)continue
     // Lintel and fascia track the built elevation. Leave the decoded
     // position, height of the floor, setback and approach untouched.
     const dy=p.y-base
     rooms.push({id:t.id,head:2.943-dy,h:3.761-dy,trim:shop[t.n][1],cutReach:.036,fascia:false})
   }
   window.CityDoorCut?.(k,b,this,rooms)
 }} 
})()

