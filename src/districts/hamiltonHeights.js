'use strict'
// Hamilton Heights and Sugar Hill. Provenance and survey conventions in
// research/hamiltonHeights.md. No geometry in this file is taken from photos.
;(()=>{
const {abs,sin,cos,min,max,hypot,atan2,PI,round,floor,ceil}=Math
const S=[-1,1],half=PI/2,Tau=2*PI,clamp=(n,a,b)=>max(a,min(b,n))
const chalk=0xe6ddc8,cream=0xcabda7,ash=0x9d9483,stone=0x696460,
  charcoal=0x332e29,iron=0x262425,oak=0x56352a,walnut=0x372320,brass=0xaf8555,
  moss=0x38504b,pewter=0x51575b,tile=0x3c4248,glass=0x253136,wine=0x543950
// BIN offset by one million, height in decimetres from the primary parapet
// to the highest surveyed rooftop plate. The streamed shell stays in place.
const lots=new Map([
 [59794,18],[59795,26],[59796,23],[59797,27],[59798,27],[59799,24],[59810,0],[59958,0],[60927,37],[60928,40],
 [60929,42],[60930,28],[60931,25],[60932,27],[60933,26],[60934,25],[60935,29],[60936,18],[60937,23],[60938,26],
 [60939,33],[60940,20],[60941,19],[60942,20],[60943,62],[60944,71],[60945,43],[60946,35],[60947,0],[60950,29],
 [60951,36],[60952,70],[60953,101],[60954,32],[60955,33],[60956,34],[60957,32],[60958,27],[60959,29],[60960,30],
 [60962,71],[60963,69],[60964,71],[60965,68],[60966,78],[60967,72],[60968,70],[60969,68],[60970,69],[60971,71],
 [60972,66],[60973,75],[60974,36],[60975,73],[60976,75],[60977,72],[60978,71],[60979,73],[60980,72],[60981,72],
 [60982,0],[60983,0],[60984,62],[60985,0],[60986,0],[60988,0],[60989,0],[60990,106],[60991,0],[60992,0],
 [60993,106],[60994,0],[60995,0],[60996,0],[60997,0],[60998,0],[60999,68],[61000,24],[61001,27],[61005,33],
 [61006,103],[61008,105],[61009,100],[61010,103],[61011,32],[61012,0],[61015,31],[61016,32],[61017,0],[61018,70],
 [61019,69],[61020,67],[61021,73],[61022,73],[61023,70],[61024,73],[61025,72],[61026,71],[61027,0],[61028,0],
 [61029,0],[61030,0],[61031,95],[61032,0],[61033,0],[61034,0],[61035,0],[61036,0],[61037,0],[61193,43],
 [61203,31],[61204,40],[61214,31],[61221,36],[61231,0],[61232,35],[61233,34],[61234,34],[61235,33],[61236,35],
 [61237,65],[61238,34],[61239,34],[61240,34],[61241,38],[61242,35],[61243,33],[61244,33],[61246,18],[61248,0],
 [61249,0],[61251,27],[61252,0],[61253,0],[61254,28],[61256,56],[61258,25],[61262,38],[61263,0],[61264,34],
 [61265,35],[61266,36],[61267,0],[61268,52],[61269,0],[61270,28],[61271,31],[61272,32],[61275,0],[61276,0],
 [61277,0],[61279,74],[61280,0],[61281,0],[61282,66],[61283,26],[61285,27],[61286,0],[61287,41],[61288,0],
 [61289,0],[61290,0],[61291,0],[61292,0],[61293,0],[61294,0],[61295,34],[61296,28],[61297,32],[61298,31],
 [61299,0],[61300,23],[61304,0],[61305,0],[61306,42],[61307,0],[61308,0],[61309,41],[61310,0],[61311,0],
 [61312,78],[61317,0],[61318,0],[61319,101],[61321,0],[61326,0],[61327,22],[61328,28],[61329,0],[61331,68],
 [61334,0],[61335,0],[61336,0],[61340,0],[61341,0],[61342,0],[61343,0],[61344,0],[61345,0],[61346,0],
 [61347,29],[61348,25],[61353,40],[61354,39],[61355,36],[61356,35],[61357,39],[61358,38],[61359,35],[61360,27],
 [61361,27],[61362,0],[61364,28],[61366,0],[61367,0],[61368,26],[61369,21],[61370,0],[61371,0],[61373,0],
 [61374,37],[61375,0],[61376,0],[61377,0],[61378,0],[61379,0],[61381,0],[61382,0],[61383,0],[61384,0],
 [61385,0],[61386,56],[61387,21],[61388,20],[61389,24],[61390,0],[61391,0],[61394,29],[61400,0],[61406,0],
 [61407,0],[61408,0],[61409,108],[61410,0],[61411,0],[61412,0],[61414,30],[61415,28],[61416,31],[61417,30],
 [61418,26],[61419,0],[61420,22],[61421,23],[61422,23],[61424,0],[61428,0],[61430,0],[61431,0],[61434,0],
 [61435,0],[61436,0],[61437,0],[61438,38],[61440,0],[61445,0],[61446,0],[61447,0],[61449,0],[61455,29],
 [61456,30],[61457,31],[61458,32],[61459,37],[61460,0],[61461,0],[61462,0],[61463,0],[61464,0],[61465,0],
 [61466,25],[61468,0],[61469,33],[61470,38],[61471,0],[61472,0],[61474,37],[61475,0],[61477,0],[61478,0],
 [61481,36],[61482,35],[61486,0],[61487,0],[61488,32],[61489,29],[61490,78],[61491,80],[61492,107],[61493,0],
 [61494,0],[61496,0],[61497,0],[61498,0],[61499,0],[61500,0],[61501,32],[61502,0],[61503,0],[61504,0],
 [61505,74],[61518,68],[61519,71],[61520,66],[61521,66],[61522,67],[61523,64],[61524,0],[61525,0],[61526,0],
 [61527,31],[61528,28],[61529,165],[61530,136],[61531,160],[61532,79],[61533,0],[61534,0],[61535,0],[61536,74],
 [61540,68],[61551,0],[61552,0],[61553,0],[61554,0],[61555,0],[61558,61],[61559,80],[61560,70],[61561,27],
 [61562,25],[61563,27],[61564,23],[61565,0],[61566,0],[61569,70],[61570,0],[61572,43],[61574,38],[61575,0],
 [61577,0],[61584,20],[61585,65],[61586,0],[61587,33],[61588,0],[61591,29],[61592,28],[61598,30],[61599,0],
 [61600,30],[61601,27],[61602,0],[61603,0],[61604,25],[61606,0],[61608,30],[61611,25],[61612,27],[61614,26],
 [61631,0],[61632,30],[61633,70],[61634,65],[61635,65],[61636,65],[61637,0],[61638,70],[61639,0],[61640,111],
 [61641,24],[61642,0],[61646,69],[61647,65],[61648,0],[61656,27],[61657,0],[61659,28],[61660,36],[61666,35],
 [61667,34],[61668,34],[61669,40],[61670,36],[61671,36],[61672,34],[61673,34],[61674,0],[61682,27],[61683,0],
 [61684,0],[61685,0],[61686,0],[61687,0],[61688,0],[61689,0],[61690,0],[61691,0],[61721,26],[61722,27],
 [61726,0],[61735,195],[61736,24],[61738,0],[61740,31],[61742,34],[61744,0],[61745,0],[61749,0],[61751,24],
 [61752,58],[61753,34],[61754,0],[61755,0],[61766,28],[61768,46],[61769,32],[61770,27],[61776,0],[61777,42],
 [61779,75],[61782,73],[61783,75],[61784,71],[61785,0],[61786,0],[61795,37],[61796,24],[61797,21],[61798,27],
 [61799,19],[61800,24],[61801,20],[61803,0],[61805,0],[61812,0],[61814,0],[61816,0],[61817,0],[61818,0],
 [61819,0],[61823,0],[61824,0],[61829,76],[61831,0],[61834,0],[61837,0],[61843,0],[61846,0],[61851,0],
 [61853,0],[61854,0],[61859,27],[61861,29],[61867,0],[61868,0],[61870,0],[61873,0],[61875,0],[61876,0],
 [61877,0],[61878,0],[61879,0],[61887,0],[61888,0],[61895,0],[61896,0],[61907,0],[61910,0],[61911,26],
 [61912,30],[61913,0],[61914,0],[61915,42],[61918,40],[61919,0],[61920,172],[61921,0],[61925,0],[61926,0],
 [61927,0],[61928,0],[61935,0],[61940,0],[61941,0],[61942,0],[61943,0],[61944,0],[61945,28],[61946,132],
 [61947,25],[61958,0],[61971,0],[61972,0],[61982,22],[61983,19],[61984,0],[61985,0],[61986,32],[61987,0],
 [61988,0],[61989,144],[61990,23],[61996,36],[61999,35],[62006,0],[62009,33],[62010,0],[62012,0],[62014,27],
 [62015,0],[62024,0],[62026,0],[62027,0],[62028,0],[62031,31],[62032,26],[62033,23],[62034,21],[62035,0],
 [62036,0],[62037,0],[62038,19],[62039,27],[62047,0],[62049,62],[62061,0],[62064,0],[62068,0],[62070,0],
 [62072,68],[62077,0],[62083,26],[62086,0],[62087,0],[62088,0],[62096,41],[62097,24],[62098,0],[62099,0],
 [62100,29],[62101,26],[62102,25],[62103,30],[62104,30],[62105,0],[62108,0],[62109,0],[62110,0],[62112,108],
 [62113,0],[62115,0],[62123,0],[62127,0],[62128,34],[62130,0],[62131,0],[62133,0],[62134,0],[62135,109],
 [62136,36],[62137,0],[62154,0],[62168,95],[62176,28],[62184,0],[62185,27],[62187,0],[62205,0],[62206,0],
 [62207,0],[62210,0],[62211,0],[62213,0],[62214,0],[62216,0],[62217,0],[62219,0],[62220,0],[62222,38],
 [62223,38],[62224,34],[62225,31],[62229,42],[62231,0],[62232,0],[62245,29],[62251,23],[62254,0],[62255,0],
 [62257,0],[62258,0],[62259,0],[62260,0],[62261,0],[62262,0],[62272,61],[62273,27],[62275,56],[62276,0],
 [62277,0],[62284,74],[62293,0],[62295,0],[62296,0],[62301,26],[62302,26],[62311,189],[62315,0],[62316,95],
 [62317,0],[62321,0],[62330,198],[62331,187],[62339,0],[62342,0],[62343,0],[62347,25],[62361,32],[62377,0],
 [62381,0],[62383,0],[62388,39],[62389,0],[62390,0],[62394,0],[62395,0],[62396,0],[62399,30],[62400,0],
 [62401,0],[62403,0],[62404,0],[62406,0],[62407,0],[62408,96],[62409,0],[62410,0],[62411,26],[62412,0],
 [62413,0],[62414,0],[62415,0],[62416,0],[62420,0],[62421,0],[62422,0],[62424,0],[62425,0],[62426,0],
 [62428,0],[62429,0],[62430,0],[62432,0],[62433,103],[62438,0],[62439,0],[62444,0],[75501,0],[75502,74],
 [75505,35],[79809,0],[79817,0],[79824,0],[79827,0],[79830,0],[79831,24],[79851,29],[79852,34],[79853,38],
 [79854,171],[81827,0],[83669,34],[83674,34],[84177,0],[84344,29],[84345,46],[84346,0],[84347,0]
])
const cache=new WeakMap()
function casements(k,phase,texture,raster){
 const T=k.T,prng=k.rng(22691)
 const frames=[],geo=new T.PlaneGeometry(),matrix=new T.Matrix4(),u=new T.Vector3()
 // Twelve casements, four lancets and a narrow strip of reliefs in one
 // masked, mipmapped sheet. The metal and stone below are physical profiles.
 const tex=texture(1024,1024,c=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const line=(x,y,u,v,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
   const oval=(x,y,r,t,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,t,0,0,Tau);c.fill()}
   const ring=(x,y,r,col,w)=>{c.beginPath();c.arc(x,y,r,0,Tau);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
   const shape=(x,y,w,h,func)=>phase(function casementPanel(){
     c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
     const g=geo.clone(),uv=g.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,(x+2+uv.getX(i)*(w-4))/1024,1-(y+2+(1-uv.getY(i))*(h-4))/1024)
     frames.push(g);func(w,h);c.restore()
     raster(c)
   })
   function point(x,y,w,h){
    c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.33)
    c.quadraticCurveTo(x,y+h*.147,x+w*.5,y)
    c.quadraticCurveTo(x+w,y+h*.147,x+w,y+h*.33)
    c.lineTo(x+w,y+h);c.closePath()
   }
   function casement(w,h,i){
     const cut=i>=6,n=i%3+2,rows=i%2?3:2
     if(cut){point(1,1,w-2,h-2);c.clip()}
     const bright=i===9||i===10
     const g=c.createLinearGradient(0,0,0,h)
     g.addColorStop(0,bright?'#fcf6c3':'#607b8c');g.addColorStop(.52,bright?'#fed890':'#374756');g.addColorStop(1,bright?'#e5b466':'#192125')
     rect(0,0,w,h,g)
     for(let j=0;j<n;j++){
       const a=w/n*j,b=w/n
       rect(a,0,b,h,prng()>.58?'#16141433':'#a1adac18')
       if(prng()>.67&&!bright)rect(a,0,b,h*(.23+.46*prng()),'#a6a59d86')
       rect(a,h*.51+b*prng(),b,h*.39,'#0e10132e')
       for(let u=0;u<3;u++)rect(a+u*b*.35,0,1,h,'#11141366')
       if(cut){
         point(a+2,h*.162,b-4,h*.84);c.strokeStyle='#ded7c7';c.lineWidth=3;c.stroke()
       }
       rect(a-.5,0,2,h,'#191b1c');rect(a+1,0,2.7,h,'#bdb7a9');rect(a+3,0,1,h,'#e3daca')
     }
     for(let y=0;y<h;y+=h/(rows*3))rect(0,y,w,1,'#25262685')
     for(let y=0;y<h;y+=h/rows){
       rect(0,y,w,5,'#252525');rect(0,y,w,3,'#ccc4b2')
       rect(0,y+5,w,5,'#19140f59')
     }
     if(cut){
       point(2,2,w-4,h-4);c.lineWidth=6;c.strokeStyle='#ded8cb';c.stroke()
       ring(w*.5,h*.125,w*.087,'#d9d1be',4)
     }
     rect(w-5,0,5,h,'#d6cebc');rect(0,h-5,w,5,'#c4bba7')
   }
   for(let i=0;i<12;i++)shape(i%6*164,floor(i/6)*210,164,210,(w,h)=>casement(w,h,i))
   for(let i=0;i<4;i++)shape(i*176,420,176,432,(w,h)=>{
     point(1,1,w-2,h-2);c.clip()
     const pale=['#ffe7b0','#f2e9db','#b8ced1','#bdd5df','#f8e7d0','#a0bccb','#ffdf9f']
     const vivid=['#ba602f','#8c4d4d','#2e6491','#d99757','#cfbb78','#58668b','#663134']
     rect(0,0,w,h,'#5b4e40')
     for(let x=2;x<w;x+=10)for(let y=2;y<h;y+=16){
       const band=y>237&&y<310||x%40===2||y<120
       rect(x,y,9,15,(band?vivid:pale)[floor(prng()*7)])
     }
     for(let n=0;n<4;n++){
       let a=n*w*.25
       point(a+4,122,w*.25-8,h-122);c.lineWidth=6;c.strokeStyle='#c3b49c';c.stroke()
       for(let y=158;y<h;y+=64)rect(a,y,w*.25,3,'#302a28')
       ring(a+22,263,18,'#e3cb80',3);ring(a+22,263,11,'#4f342e',3)
     }
     for(let x of [46,130]){point(x-38,58,76,h-58);c.lineWidth=7;c.strokeStyle='#c3b9aa';c.stroke()}
     for(let [x,y,r] of [[88,61,24],[45,106,20],[131,106,20],[88,126,15]]){
       ring(x,y,r,'#e9d5a8',6)
       for(let a=0;a<Tau;a+=PI/2)ring(x+cos(a)*r*.45,y+sin(a)*r*.45,r*.36,'#ffeda0',2)
     }
     point(3,3,w-6,h-6);c.lineWidth=12;c.strokeStyle='#d5c5b0';c.stroke()
   })
   for(let i=0;i<4;i++)shape(704+i%2*160,420+floor(i/2)*212,160,212,(w,h)=>{
     const tan=['#efdbbe','#a97957','#795848','#cfb498'][i]
     rect(0,0,w,h,tan)
     for(let n=0;n<3200;n++)rect(prng()*w,prng()*h,1+prng()*3,prng()*3,prng()>.5?'#e0d9c217':'#321f121d')
     for(let n of [4,9,14]){
      line(n,n,w-n,n,3,'#331b1177');line(n,n,n,h-n,3,'#382a2177')
      line(n,h-n,w-n,h-n,4,'#fffad66f');line(w-n,n,w-n,h-n,4,'#fffad66f')
     }
     c.translate(80,106);c.scale(.87,1.14)
     for(let j=0;j<8;j++){
       c.rotate(PI/4);oval(0,42,15,33,'#321a0fb3');oval(3,44,14,31,'#ffffeb66');oval(0,41,11,26,tan)
       line(1,36,1,57,3,'#39281799')
     }
     ring(0,0,18,'#241403a7',6);oval(1,-2,16,16,tan);oval(-3,-5,10,7,'#fffad88f')
   })
   const text=(msg,x,y,w,font,fg)=>{c.textAlign='center';c.font=font;c.fillStyle=fg;c.fillText(msg,x,y,w)}
   shape(0,852,512,172,(w,h)=>{
     rect(0,0,w,h,'#3c2922');rect(6,6,w-12,h-12,'#bb8d53');rect(10,10,w-20,h-20,'#493125')
     text('SHEPARD  HALL',256,80,470,'bold 54px Georgia','#fff2cc')
     text('THE   CITY   COLLEGE   OF   NEW   YORK',256,121,451,'23px Georgia','#ddbc80')
   })
   shape(512,852,256,172,(w,h)=>{
     rect(1,1,w-2,h-2,'#555038');rect(6,6,w-12,h-12,'#2d403b')
     text('COFFEE',128,44,222,'bold 34px Georgia','#f4e8c7')
     oval(165,91,25,17,'#fbf1c8');oval(165,91,18,11,'#263734');oval(130,119,65,5,'#eddec0')
     oval(126,81,40,36,'#f3e2bd');rect(80,45,100,26,'#2d403b');oval(126,73,39,7,'#f2e4c7');oval(126,73,36,5,'#562715')
     text('ESPRESSO    &    TEA',128,151,202,'bold 17px Georgia','#f0dfb3')
   })
   shape(768,852,256,172,(w,h)=>{
    rect(1,1,w-2,h-2,'#c0995c');rect(8,8,w-16,h-16,'#552f22');rect(11,11,w-22,h-22,'#ddcaa6');rect(22,22,w-44,h-44,'#799093')
    for(let n=0;n<15;n++){let x=n*15+20,y=58+prng()*43;rect(x,y,16,147-y,['#8a684d','#a76b44','#926858','#554c46'][n%4]);for(let j=y+7;j<144;j+=12)rect(x+4,j,6,7,'#392e27')}
    oval(146,54,17,17,'#fbb97d')
   })
 },true)
 const skin=new T.MeshStandardMaterial({map:tex,alphaTest:.42,roughness:.52,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({map:tex,alphaTest:.42,side:T.DoubleSide})
 light.userData.noShadow=true
 return (i,x,y,z,w,h,a=0,lit=false)=>{
   matrix.makeRotationY(a);matrix.scale(u.set(w,h,1));matrix.setPosition(x,y,z)
   k.add(frames[i],lit?light:skin,matrix)
 }
}
function library(k){
 const key=k.shared||k
 if(cache.has(key))return cache.get(key)
 const T=k.T,matrix=new T.Matrix4()
 function paint(...args){
   if(!k.shared.hamiltonWindows)k.sharedSheets('hamiltonWindows',casements,()=>{},false)
   k.shared.hamiltonWindows(...args)
 }
 const form=new T.BufferGeometry()
 const vert=new T.Float32BufferAttribute(new Float32Array(12),3)
 form.setAttribute('position',vert);form.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,col){
   vert.array.set(a);vert.array.set(b,3);vert.array.set(c,6);vert.array.set(d,9);form.computeVertexNormals()
   k.add(form,col)
 }
 const cones=new Map()
 function cone(x,y,z,r,h,top,col,n=8){
   let code=n+':'+top,mesh=cones.get(code)
   if(!mesh)cones.set(code,mesh=new T.CylinderGeometry(top,1,1,n))
   k.add(mesh,col,matrix.makeScale(r,h,r).setPosition(x,y+h*.5,z),Tau*r,h)
 }
 const lib={paint,face,cone}
 cache.set(key,lib);return lib
}
function pediment(k,x,y,z,w,rise,depth,c,t,profile=0){
 const {face}=library(k),B=k.box,a=w*.5,L=x-a,R=x+a
 if(profile===1){
   let scale=w/5
   for(let j=0;j<5;j++){
    const h=rise*(3-Math.abs(j-2))/3,p=L+(j+.5)*scale
    B(p,y+h*.5,z-depth*.5,scale-.001,h,depth,c)
    B(p,y+h,z-depth*.5,scale+.066,.107,depth+.097,t)
   }
 }else{
   face([L,y,z],[R,y,z],[x+.006,y+rise,z],[x-.006,y+rise,z],c)
   face([R,y,z-depth],[L,y,z-depth],[x-.006,y+rise,z-depth],[x+.006,y+rise,z-depth],c)
   for(const s of S){
    const len=hypot(a,rise),th=profile===2?.195:.123
    B(x+s*a*.5,y+rise*.5,z-depth*.5,len+.083,th,depth+.094,t,0,0,-s*atan2(rise,a))
   }
 }
}
// A repeating cast panel under the cap at the top landing and on the
// short flower-box guards. Build once and share across the street tiles.
function conventGrille(k){
 const stock=k.shared
 if(stock.conventGrille)return stock.conventGrille
 const {T}=k
 const map=k.tex(256,128,g=>{
    const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Tau);g.stroke()}
    for(let pass=0;pass<2;pass++){
       g.save()
       g.translate(pass?-1:0,pass?-1:0)
       g.fillStyle=g.strokeStyle=pass?'#454340':'#211f20';g.lineWidth=pass?2:5
       for(let i=0;i<256;i+=64){
          g.fillRect(i,0,pass?2:6,128)
          ring(i+32,65,11)
          for(let s of S){
             const v=64+s*37
             ring(i+32,v,13)
             g.beginPath();g.moveTo(i+5,64+s*12)
             g.bezierCurveTo(i+16,v,i+52,v,i+66,64+s*12);g.stroke()
          }
          for(let y of [4,120])g.fillRect(i,y,64,pass?2:5)
       }
       g.restore()
    }
 },true)
 return stock.conventGrille=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.51,alphaTest:.39})
}
// The street renderer chooses each flight to leave a clear route past
// its toe. Query that installed flight after CityShops has registered
// it, including the grade adjustment on sloping Convent Avenue.
function conventEntry(k,b,x,d,pitch,n,trim,relief,craft){
 if(!k.stoop||b.front!==2||b.room||b.upperOnly||b.year>=1970)return
 const {paint,cone}=library(k),P=k.plane
 const c=cos(b.ry),s=sin(b.ry),seed=b.seed
 const code=(seed^(seed>>>6)^round(b.ry*31))>>>0
 const step=.257+.009*(code%3),rise=.151+.006*(code%4),landing=.852
 const z0=b.z-s*x,x0=b.x+c*x
 const floorAt=z=>k.stoop(x0+s*z,z0+c*z)
 const top=floorAt(.592)
 if(!Number.isFinite(top))return
 let count=1
 while(count<8&&Number.isFinite(floorAt(landing+step*(count-.5))))count++
 const toe=landing+(count-1)*step,first=floorAt(toe-.094)
 if(!Number.isFinite(first)||abs((top-first)-(count-1)*rise)>.004)return
 const high=top-b.base,low=first-b.base
 const w=min(pitch-.042,d+.397),slab=code%2===1
 const color=slab?trim:0x373431,lip=slab?0x987361:0x5b5045
 const head=b.ground-.404,parlor=head-high
 if(count>=2){
    for(let a of S){
       const X=x+a*(w*.5-.058),Z=toe-.074
       // Square piers with inset relief and a projecting cap below a
       // small urn. Less massive houses keep the narrow iron standard.
       const e=slab?.219:.129
       if(slab){
          craft.block(X,low+.373,Z+.104,e,.744,.208,trim)
          craft.block(X,low+.089,Z+.13,e+.053,.18,.261,trim)
          craft.block(X,low+.815,Z+.137,e+.058,.126,.27,trim)
          paint(relief,X,low+.592,Z+.109,.163,.211)
          P(X,low+.329,Z+.108,.14,.218,0x6e5040)
          P(X,low+.332,Z+.114,.118,.186,trim)
       }else{
          craft.block(X,low+.109,Z+.079,e+.024,.218,.15,color)
          P(X,low+.467,Z+.047,.02,.414,0x665953)
          for(let v of [.263,.679])craft.block(X,low+v,Z+.057,e-.019,.038,.11,color)
       }
       cone(X,low+.967,Z,e*.391,.046,.66,lip,6)
       cone(X,low+1.013,Z,e*.326,.082,.145,iron,6)
       const dz=toe-landing,dy=high-low
       P(X,high+.907,(landing+.016)*.5,.036,landing-.157,0x574e48,0,-half)
       P(X,(high+low)*.5+.907,Z-dz*.5,.036,hypot(dz,dy),0x504841,0,atan2(-dz,dy))
       if(k.eco)for(let j=1;j<=4;j++)P(X,high+.452,.116+j*.126,.025,.828,iron,half)
       else{
          P(X,high+.496,.467,.609,.716,conventGrille(k),half)
          P(X,high+.129,.468,.622,.034,iron,half)
       }
    }
    if(!k.eco&&code%3!==1){
       const color=[0x594434,0x625340,0x43382d,0x3b4036][code%4]
       P(x,high+.004,.527,.795,.411,color,0,-half)
       for(let t of S)P(x,high+.007,.527+t*.138,.746,.021,0xb09770,0,-half)
    }
 }
 if(parlor<1.99||parlor>3.96)return
 // Recessed portal with a carved capital and a second projecting rail.
 for(let a of S){
    const X=x+a*(d*.5+.101)
    craft.face(X,(head+high)*.5,.24,.142,parlor-.121,trim,.63,1.17)
    P(X+a*.069,(head+high)*.5,.157,.166,parlor-.121,trim,a*half)
    P(X-a*.032,(head+high)*.5,.247,.019,parlor-.3,0x614536)
    craft.block(X,high+.153,.314,.219,.279,.245,trim)
    if(!k.eco){
       P(X+a*.026,(head+high)*.5,.246,.011,parlor-.35,0x634836)
       P(X,(head+high)*.5,.254,.023,parlor-.371,trim)
       craft.block(X,high+.302,.294,.176,.051,.184,trim)
       paint(relief,X,head-.27,.248,.124,.165)
    }
 }
 // Keep the existing door leaf and street number. A shadowed top
 // reveal and frosted glazing lighten the otherwise plain flush doors.
 const ht=min(parlor,2.404)
 if(d>1.29&&code%3!==2){
    const wd=d*.321
    for(let a of S){
       const X=x+a*d*.249
       craft.glass(X,high+ht*.652,.086,wd,ht*.441,seed+a*37,false)
       P(X,high+ht*.428,.102,wd+.066,.038,walnut)
       P(X,high+ht*.878,.102,wd+.066,.039,walnut)
       if(!k.eco){
          P(X,high+ht*.653,.095,.018,ht*.44,0x40362d)
          P(X,high+ht*.225,.088,wd+.027,ht*.301,0x48342a)
          P(X,high+ht*.225,.094,wd-.033,ht*.283,0x6a4834)
          P(X,high+ht*.225,.098,wd-.064,ht*.26,walnut)
       }
    }
 }
 if(!k.eco&&parlor>2.86){
    const cy=high+ht
    // Period fan transom fits entirely below the lintel and house number.
    const h=min(.407,parlor-ht-.06)
    P(x,cy+h*.5+.029,.106,d-.061,h,glass)
    craft.radial(x,cy+.056,.122,d*.439,h-.047,0xb48b53,8)
    P(x,cy+h+.044,.13,d-.023,.032,walnut)
    P(x,cy+.047,.135,d-.026,.028,oak)
 }
 // Short window boxes sit within the shallow ground-floor recess and
 // leave both the stair and the through route open.
 for(let j=0;j<n;j++){
    const X=(j+.5-n*.5)*pitch
    if(abs(x-X)<.5)continue
    const u=x0+(X-x)*c+.16*s,v=z0-(X-x)*s+.16*c
    const base=k.height(u,v)-b.base,ledge=max(base+.849+.038*(code%4),head-2.451)
    const ww=min(pitch*.557,1.776)
    if(head-ledge<1.26||ww<.72)continue
    for(let t of S){
       const a=X+t*(ww*.5+.082)
       craft.face(a,(head+ledge)*.5,.158,.092,head-ledge,trim)
       P(a,(head+ledge)*.5,.165,.018,head-ledge-.078,0x735341)
    }
    if(!k.eco&&(j+seed)%3===0){
       craft.block(X,ledge+.097,.449,ww+.057,.199,.291,seed%2?0x5b3c2c:0x30302b)
       P(X,ledge+.17,.456,ww+.077,.034,0x937b5b)
       porchAtlas(k).stamp(k,X,ledge+.301,.377,ww+.179,.468,32+(((seed>>>4)+j)%4))
    }else if(!k.eco&&(seed+j)%3===1){
       P(X,ledge+.245,.305,ww+.051,.431,conventGrille(k))
       craft.block(X,ledge+.479,.346,ww+.088,.043,.071,iron)
       for(let a of S)P(X+a*(ww*.5+.026),ledge+.245,.212,.213,.431,iron,a*half)
    }
 }
}
window.HamiltonHeights=function(k,b){
 if(b.z> -10900||b.z< -13060||b.x> -1810||b.x< -2910||b.w<3.18)return
 const id=+b.id-1e6,step=lots.get(id)
 // The sloping lot at 1 Hamilton Terrace has its entire low plate below
 // the minimum street-wall height. Its main frontage is on the next tier.
 if(step===undefined||b.upperOnly&&id!==61031)return
 const {paint,cone}=library(k),B=k.box,P=k.plane
 const {ground:g,h,w,seed,address='',style=''}=b
 const count=max(1,b.floors-1),n=window.CityBays(b.type,w,seed),pitch=w/n,fh=(h-g)/count
 const W=w*.5,row=b.type===2&&w<10.2,brown=b.variant>=24&&b.variant<=27
 const lot=window.CityStyle?.lookup(b.id),rhythm=lot?.suite?lot.motif:seed
 const no=parseInt(address,10),avenue=/Convent Avenue/.test(address)
 const east=avenue&&no>=311&&no<=339&&abs(b.ry+1.51)<.15
 const tudor=/Tudor/.test(style),mowbray=/West 144th/.test(address)&&no>=452&&no<=467
 const hauser=avenue&&no%2===0&&no>=408&&no<=430
 const ogee=/Romanesque|Queen Anne|Gothic/.test(style)||hauser
 const trim=window.CityStyle?.trim(b.id,lot,b.variant)
 const body=window.CityPalette[b.variant]||0x8e513a,c=tudor?0xc4a37d:body
 const t=tudor?0xead6b5:hauser&&no>=420?0xb58970:trim||(brown?0xa88068:rhythm%3?0xc6ac91:0x8c6353)
 const band=[0x5a4236,0x574a43,0x424641,0x494342,0x645046][rhythm%5]
 const relief=hauser&&no>=420?17:brown?18:tudor?16:19
 const raised=(east||mowbray||tudor||hauser||/Hamilton Terrace/.test(address))&&row
 k.front(b,()=>{
  if(b.room&&/CAFE|CAFFE|CHIPPED CUP|ESPRESSO|RED KUP/.test(b.room.label)){
    const p=b.room,H=p.head+p.y-b.base,X=p.offset+p.w*.38
    // Enamel shingle above walking height, mounted beside the awning.
    const y=max(2.75,H+.18)
    B(X,y+.45,.79,.054,.071,1.57,iron)
    B(X,y,1.06,.076,.648,.948,moss)
    for(let s of S){
      B(X,y+.353,1.06+s*.354,.043,.23,.042,brass)
      paint(21,X+s*.045,y,1.06,.912,.61,half*s)
    }
    if(!k.eco&&id===62061){
     // Narrow gallery of mismatched, original framed streetscapes.
     for(let j=0;j<5;j++){
       const x=p.offset-p.w*.5+.123,z=-1.21-j*1.37,h=j%2?.51:.68
       paint(22,x,p.y-b.base+2.54+.2*sin(j*4),z,h*1.39,h,half,true)
     }
    }
  }
  if(h<g+.86||n<2||fh<1.51){
    B(0,h-.117,.38,w-.05,.094,.383,band)
    return
  }
  // Carved spandrels, moulded string courses and shallow brick pilasters.
  if(row){
    const door=(seed%2?1:-1)*(w-pitch)*.5,d=min(pitch-.49,1.41)
    const joinery=raised?window.UptownDetail(k):null
    const craft=k.eco?null:joinery
    if(joinery&&g>3.15&&pitch>1.701)conventEntry(k,b,door,d,pitch,n,t,relief,joinery)
    if(craft&&!b.room&&g>3.15&&pitch>1.701&&!b.upperOnly){
       const X=door+(seed%2?-1:1)*(d*.5+.177)
       // A low brass bell plate and a dark bracket under the porch light.
       B(X,g-1.015,.37,.079,.064,.266,iron)
       B(X,g-1.079,.523,.188,.353,.169,tudor?0xd6bf99:0xe6dcca)
       B(X,g-.877,.52,.221,.084,.252,iron)
       for(let a of S)P(X+a*.081,g-1.076,.612,.021,.344,iron)
       craft.block(X,g-1.294,.623,.189,.073,.186,iron)
       for(let a of S){
          craft.block(door+a*(d*.5+.134),g-.393,.476,.216,.071,.271,t)
       }
       if((hauser||/Hamilton Terrace/.test(address))&&n>=3){
          const x=-door
          craft.block(x,g-2.102,.595,min(1.224,pitch*.589),.195,.377,seed%2?iron:0x79402f)
          porchAtlas(k).stamp(k,x,g-1.939,.496,min(1.394,pitch*.662),.656,32+seed%4)
       }
    }
    if(!b.room&&g>3.12){
      for(let s of S){
        let x=door+s*(d*.5+.134)
        B(x,g-.58,.245,.164,.288,.219,t)
        if(!k.eco)paint(relief,x,g-.58,.359,.151,.237)
      }
      B(door,g-.308,.294,d+.464,.096,.255,t)
      B(door,g-.225,.322,d+.516,.062,.324,t)
      if(raised&&g>3.72)B(door,g-.185,.418,.21,.245,.139,t,0,0,PI*.25)
    }
    for(let s of S){
      const x=s*(W-.136),ht=h-g-.486
      if(ht>1.5)B(x,g+ht*.5,.269,.205,ht,.134,raised&&tudor?t:c)
      for(let j=0;j<min(count,4);j++){
        const y=g+fh*j
        B(x,y+.021,.33,.264,.17,.183,t)
        if(!k.eco&&raised)paint(relief,x,y+.255,.353,.189,.279)
      }
    }
    const idx=hauser?1:seed%n
    for(let j=0;j<n;j++){
      const x=-W+(j+.5)*pitch
      if(!k.eco&&j!==idx&&raised)paint(relief,x,g+.196,.348,min(.647,pitch*.39),.245)
      if(j!==idx||fh<2.79)continue
      if(!ogee&&!tudor&&rhythm%4===0)pediment(k,x,g+.864*fh+.21,.491,pitch*.718,.26,.21,t,t)
    }
    if((hauser||east||tudor||/Hamilton Terrace/.test(address))&&count>1&&pitch>1.45){
     // Projecting stone breast, including the shallow bay at 325 Convent.
     const index=east&&no===325?1:rhythm%n
     const x=-W+(index+.5)*pitch
     const wide=pitch*.78,faceY=g+fh
     B(x,faceY-.096,.408,wide,.236,.415,t)
     B(x,faceY+.059,.456,wide+.103,.112,.472,t)
     if(!k.eco){
       paint(relief,x,faceY-.098,.626,wide*.84,.168)
       for(let s of S)B(x+s*wide*.352,faceY-.231,.391,.14,.196,.318,t)
     }
     if((no===325&&east||hauser&&seed%2)&&!k.eco){
       // The projecting oriel clears the existing arched lights beneath it.
       const Y=g+.15*fh,H=fh*.728
       B(x,Y+H*.5,.579,wide,H,.716,c)
       if(craft)craft.boxwood(x,Y+H*.5,.947,wide-.15,H-.085,seed,walnut)
       else paint(1,x,Y+H*.5,.946,wide-.15,H-.085)
       for(let s of S){
         B(x+s*(wide*.5-.032),Y+H*.5,.921,.092,H,.19,t)
         if(craft)k.group(x+s*(wide*.5+.009),Y+H*.5,.654,s*half,()=>craft.glass(0,0,.006,.481,H-.111,seed+s*7))
         else paint(0,x+s*(wide*.5+.009),Y+H*.5,.654,.481,H-.111,s*half)
       }
       B(x,Y,.617,wide+.188,.134,.886,t);B(x,Y+H,.617,wide+.17,.166,.886,t)
     }
    }
    if(raised&&count>=2){
     B(0,g+fh-.073,.3,w-.013,.097,.158,t)
     if(tudor||hauser)B(0,g+fh+.061,.294,w-.036,.064,.163,t)
    }
  }else{
    // Apartment houses and commercial blocks use broader projecting
    // end piers. Leave fire ladders, glazing and all fascia slots clear.
    const ht=h-g-.442
    for(let s of S){
      const x=s*(W-.176)
      B(x,g+ht*.5,.304,.24,ht,.182,c)
      for(let j=0;j<min(count,5);j++){
       const y=g+j*fh
       B(x,y+.095,.34,.313,.18,.236,t)
       if(!k.eco)paint(relief,x,y+.096,.465,.29,.164)
      }
    }
    const y=g+min(2,count-1)*fh
    // Carry the projecting belt clear of the upper masonry drip at z=.387.
    B(0,y+.064,.309,w-.01,.112,.192,t)
    if(n>3&&fh>2.28&&!k.eco)for(let j=0;j<n;j++){
      const x=-W+(j+.5)*pitch
      if(j>0&&j<n-1&&j%2===(rhythm%2))continue
      paint(relief,x,y+.296,.272,min(1.18,pitch*.52),min(.326,.18*fh))
    }
  }
  const top=h+(b.upperOnly?0:step*.1)
  // The 1880s Butler row alternates stepped Dutch fronts and Tudor
  // half timber. Adjacent lots share a rhythm without sharing a silhouette.
  const crest=row&&w>4&&(east&&no!==339||tudor||mowbray&&(no%3!==1)||/Queen Anne/.test(style)&&seed%3===0)
  if(crest){
    const stepped=east&&[311,321,325,329,337].includes(no)||!tudor&&rhythm%2===0
    const height=clamp(.42*w,1.79,3.41),width=w*(tudor?.92:.847)
    const y=max(h+.057,top-.12)
    B(0,y-.09,.216,width+.18,.268,.687,t)
    B(0,y-.198,.284,width+.296,.094,.792,band)
    pediment(k,0,y,.422,width,height,.639,c,t,stepped?1:0)
    const n=tudor||no===325?2:1
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*.827
      B(x,y+.689,.462,.777,1.157,.112,t)
      if(raised&&!k.eco)window.UptownDetail(k).glass(x,y+.686,.529,.612,1.015,seed+i)
      else paint(seed%3,x,y+.686,.529,.612,1.015)
    }
    B(0,y+.143,.52,n*.827+.17,.103,.241,t)
    if(tudor){
      B(0,y+height*.42,.459,.084,height*.78,.091,oak)
      for(const s of S)B(s*width*.272,y+height*.171,.466,.11,height*.31,.097,oak)
    }
    if(!k.eco&&stepped)cone(0,y+height,.251,.111,.508,.21,moss)
  }else if(row&&rhythm%3===0&&w>4.3){
    const x=(seed%2?1:-1)*(W-.53)
    B(x,top+.457,-1.69,.677,1.91,.921,c)
    B(x,top+1.289,-1.69,.796,.163,1.013,t)
    if(!k.eco)for(let s of S)cone(x,top+1.357,-1.69+s*.196,.139,.412,.73,0x904934)
  }else if(!row&&w>7&&step<15){
    B(0,h+.193,.23,min(.51*w,7),.309,.43,c)
    B(0,h+.362,.238,min(.51*w,7)+.143,.098,.488,t)
    if(!k.eco)for(let s of S)paint(relief,s*min(.21*w,2.83),h+.206,.463,.36,.248)
  }
  const corner=east&&no===339||avenue&&no===320&&abs(b.ry)<.14
  if(corner){
    // Corner turrets seen along W 143rd and W 144th Streets.
    const x=(no===339?-1:1)*(W-1.072),z=-.721
    const r=no===339?2.03:1.744,y=top+.411
    cone(x,g-.13,z,r,y-g+.13,1,c,14)
    for(let j=0;j<3;j++){
      const pitch=(y-g-.29)/3,Y=g+j*pitch
      cone(x,Y,z,r+.105,.164,1,t,14)
      for(let i=-5;i<=5;i++){
        const angle=(i+.5)*Tau/14
        if(i<-2&&no!==339||i>1&&no===339)continue
        const a=r*.983
        paint(j===2?7:1,x+a*sin(angle),Y+pitch*.499,z+a*cos(angle),.739,pitch*.672,angle)
        if(!k.eco){
          B(x+a*sin(angle),Y+pitch*.158,z+a*cos(angle),.797,.099,.15,t,angle)
          paint(relief,x+a*sin(angle),Y+pitch*.078,z+a*cos(angle),.691,.206,angle)
        }
      }
    }
    cone(x,y-.31,z,r+.194,.321,1,t,14)
    cone(x,y,z,r+.227,4.639,.029,tile,14)
    cone(x,y+4.574,z,.088,.979,.36,moss)
  }
 })
}
window.HamiltonHeights.bins=Array.from(lots.keys(),v=>String(v+1e6))

// West 130th, Astor Row. A 2020s reconstruction of the 27 surveyed
// survivors. No. 28 was demolished in 2021. The lot line still has a break.
// LPC 1141 pp. 6–8, MAS "A Stitch in Time Saves Nine", and photographs
// of the porch restorations informed the pairings and Eastlake profiles.
const astorLots=new Map([[1088608,62],[1088607,60],[1083983,16],[1075694,18]])
for(let i=1053739;i<=1053762;i++)if(i!==1053747)astorLots.set(i,i<=1053742?8+2*(i-1053739):20+2*(i-1053743))
const astorKits=new WeakMap()
function porchAtlas(k){
 const {T}=k,key=k.shared||k
 let seen=astorKits.get(key)
 if(seen)return seen
 const atlas=k.tex(1024,512,g=>{
    const rand=k.rng(1883)
    function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function ring(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Tau);g.fillStyle=c;g.fill()}
    g.textAlign='center';g.textBaseline='middle';g.font='bold 25px Georgia'
    for(let j=0;j<28;j++){
       const x=j%8*128,y=floor(j/8)*32
       fill(x,y,128,32,'#33271f')
       fill(x+6,y+4,116,24,'#181c1c')
       g.fillStyle='#ebd4a3';g.fillText(String(j*2+8),x+64,y+17)
    }
    for(let h=0;h<2;h++){
       const H=128+h*128
       for(let s=0;s<2;s++){
          const x0=s*512
          const light=s?'#dfccaf':'#a8b495',tone=s?'#b39d75':'#758774',deep=s?'#6e5d40':'#394639'
          for(let i=0;i<15;i++){
             const x=x0+17+i*34.1
             fill(x-5,H,10,128,deep);fill(x-3,H,6,128,tone);fill(x-3,H,2,128,light)
             for(let y of [19,41,79,107]){
                ring(x,H+y,h?6.4:7.9,deep);ring(x,H+y-1,6,tone);ring(x-2,H+y-2,3.4,light)
             }
             if(h){
                g.beginPath();g.moveTo(x-17,H+16);g.quadraticCurveTo(x-16,H+81,x,H+106);g.quadraticCurveTo(x+17,H+72,x+17,H+16)
                g.lineWidth=5;g.strokeStyle=light;g.stroke()
             }
          }
          for(let y of [1,111]){fill(x0,y+H,512,16,deep);fill(x0,y+H+2,512,9,tone);fill(x0,y+H+2,512,2.6,light)}
       }
    }
    for(let j=0;j<4;j++){
       const x0=256*j
       for(let i=0;i<1040;i++){
          let x=3+rand()*250,y=499-Math.sqrt(1-((x-128)/130)**2)*106*rand()
          const q=(502-y)/120
          g.save();g.translate(x+x0,y);g.rotate((rand()-.5)*2.51)
          g.beginPath();g.ellipse(0,0,3+rand()*3,5+rand()*8,0,0,Tau)
          g.fillStyle='hsl('+floor(68+rand()*52)+',34%,'+floor(13+rand()*24+q*14)+'%)';g.fill();g.restore()
       }
       if(j>0)for(let i=0;i<17;i++){
          let x=x0+10+232*rand(),y=436+rand()*45
          for(let q=0;q<5;q++)ring(x+cos(q*1.26)*4,y+sin(q*1.26)*4,3.5,['','#c35542','#e5d2ac','#df7c98'][j])
          ring(x,y,2,'#fcdfa2')
       }
    }
 })
 const mat=new T.MeshStandardMaterial({map:atlas,roughness:.755,alphaTest:.36,side:T.DoubleSide})
 const panel=new T.PlaneGeometry(),uv=panel.attributes.uv,matrix=new T.Matrix4(),scale=new T.Vector3()
 function stamp(k,x,y,z,w,h,j,yaw=0){
    const u=j<28?j%8*128:j<32?(j%2)*512:(j-32)*256
    const v=j<28?floor(j/8)*32:j<32?128+floor((j-28)*.5)*128:384
    for(let i=0;i<4;i++)uv.setXY(i,(u+(i%2?(j<28?127:j<32?510:254):1))/1024,1-(v+(i>1?(j<28?31:127):1))/512)
    matrix.makeRotationY(yaw);matrix.scale(scale.set(w,h,1));matrix.setPosition(x,y,z)
    k.add(panel,mat,matrix)
 }
 seen={stamp}
 astorKits.set(key,seen)
 return seen
}
function porchFrame(k,id,shape){
 const n=astorLots.get(+id),ry=PI+.0649,c=cos(ry),s=sin(ry)
 const p=shape.map(([x,z])=>[x*c-z*s,x*s+z*c]),z=max(...p.map(v=>v[1]))
 const a=p.filter(q=>q[1]>z-1.41).map(q=>q[0]),l=min(...a),r=max(...a)
 const X=(l+r)*.5,x=X*c+z*s,Z=z*c-X*s
 const w=clamp(r-l-.044,4.731,6.561),side=n%4===0?-1:1
 const door=side*w*.239,deckZ=1.647,depth=3.011,landing=.954
 const y=k.height(x,Z)-.133
 return {n,x,z:Z,s,c,ry,w,door,deckZ,depth,landing,y,side,
    front:(a,b)=>(a-x)*s+(b-Z)*c> -2.124}
}
window.HarlemWindowBox=(k,x,y,z,w,index)=>{
   porchAtlas(k).stamp(k,x,y,z,w,w*.492,32+Math.abs(index)%4)
}
window.AstorRow={
 has:id=>astorLots.has(+id),
 attach(k,site,b,id,shape,treads){
    const f=porchFrame(k,id,shape),{x,z,s,c,w,door,depth,deckZ,landing,y}=f
    const at=(u,v)=>[x+u*c+v*s-b.x,z+v*c-u*s-b.z]
    // The existing rear and side polygons are still authoritative.
    treads(at(door,0),at(door,depth),1.451,landing,y,6,deckZ)
    for(let a of S){
       const end=a*w*.499,i=door+a*.67
       site.walls.push([at(i,.044),at(end,.044),at(end,3.351),at(i,3.351)])
    }
    site.walls.push([at(-w*.5,-.918),at(-w*.5,.161),at(w*.5,.161),at(w*.5,-.918)])
 },
 draw(k,lot,lod){
    const f=porchFrame(k,lot.id,lot.shape)
    const {n,x,z,ry,w,door,deckZ,depth,landing,y,side}=f
    const {box:B,plane:P,group:G,rod:R}=k,near=lod===0,T=k.T
    const paint=n%12===0||n===8,patina=n===46||n===48
    const trim=patina?0x495a4f:paint?0xc2ae87:0x87977e,pale=paint?0xe1cfae:0xbfc3ad
    const dark=paint?0x614732:0x3a4e42,head=4.187,hi=clamp(lot.base+lot.h-y,10.971,13.501)
    const stonework=n%6===0?0xc4b39a:0xd8c9b2,front=.128,W=w*.5
    const brick=k.finish('redbrick'),D=near?window.UptownDetail(k):null,atlas=near?porchAtlas(k):null
    const stamp=(...a)=>atlas.stamp(k,...a)
    G(x,y,z,ry,()=>{
       // The jog in the survey line represents the projecting brick pier,
       // not separate buildings or doors for each small span.
       B(0,hi*.5-.339,front-.583,w,hi+.675,1.159,brick)
       const lintel=(X,Y,W,H,idx)=>{
          if(!near){P(X,Y,.192,W,H,glass);return}
          D.boxwood(X,Y,.189,W,H,n+idx,0x453328)
          D.block(X,Y-H*.5-.073,.296,W+.231,.138,.144,stonework)
          D.block(X,Y+H*.5+.137,.279,W+.343,.237,.146,stonework)
          for(let s of S)D.face(X+s*(W*.5+.107),Y+H*.5+.015,.286,.143,.166,stonework)
          D.face(X,Y+H*.5+.153,.284,W+.159,.047,0x826e57)
          P(X,Y+H*.5+.157,.291,W+.141,.023,stonework)
       }
       for(let j=0;j<2;j++){
          const H=(hi-head-.537)*.5,Y=head+(j+.5)*H
          for(let a of S)lintel(a*w*.244,Y,1.331,H*.61,j*7+a*3+11)
          B(0,Y-H*.314-.143,.178,w,.139,.138,0x8c4737)
       }
       B(0,hi-.374,.215,w,.611,.18,0x864837)
       B(0,hi-.057,.261,w+.019,.174,.392,stonework)
       B(-side*(W-.127),hi*.5,.191,.248,hi,.192,0x9c543c)
       B(-side*(W-.139),hi-.378,.357,.276,.51,.17,stonework)
       if(near){
          const leaf=library(k).paint
          for(let a of S)for(let i=-1;i<=1;i++)leaf(17,a*w*.244+i*.391,hi-.381,.317,.283,.32)
          for(let i=-1;i<=1;i++)P(-side*(W-.136)+i*.061,hi-.361,.446,.021,.299,0x827260)
       }
       B(0,landing*.5-.233,deckZ*.5,w-.139,landing+.451,deckZ,0x63382a)
       B(0,landing-.073,.927,w-.033,.143,1.53,trim)
       B(0,head-.161,.928,w,.314,1.829,dark)
       B(0,head+.019,.981,w+.014,.098,1.959,pale)
       // Shallow deck and tall glazed parlor light beside the double door.
       lintel(-door,landing+1.493,1.578,2.434,7)
       B(door,landing+1.34,.213,1.634,2.744,.142,walnut)
       if(!near){
          for(let a of S)B(a*(W-.208),2.233,deckZ,.17,3.62,.184,trim)
          return
       }

       for(let a of S){
          const X=door+a*.362
          D.face(X,landing+1.22,.308,.686,2.324,n%8?0x583626:0x283333)
          D.glass(X,landing+1.628,.316,.498,1.351,n+a+4,false)
          for(let j of S){
             P(X+j*.145,landing+.49,.319,.245,.682,0x312723)
             P(X+j*.145,landing+.49,.325,.193,.61,0x6f4532)
          }
          P(X-a*.274,landing+1.091,.352,.038,.286,brass)
          D.block(door+a*.762,landing+1.331,.361,.113,2.72,.147,stonework)
       }
       stamp(door,landing+2.522,.329,1.354,.331,(n-8)/2)
       const X=door-side*.937
       B(X,landing+2.111,.341,.146,.324,.207,iron)
       P(X,landing+2.112,.447,.092,.245,0xdebd8c)
       for(let j=0;j<6;j++){
          const Z=depth-j*(depth-deckZ)/5
          D.step(door,landing*(j+1)/6,Z,1.394,landing/6,j===5?.151:(depth-deckZ)/5,0xb4a996,n+j,j===0?.459:0)
       }
       for(let a of S){
          const x0=door+a*.726
          B(x0,.907,2.326,.081,.139,1.607,trim,0,.522)
          R(x0,.953,depth,x0,landing+.815,deckZ,.044,pale,5)
          for(let i=1;i<6;i++){
             const z=deckZ+(depth-deckZ)*i/6
             P(x0,landing+.406-i*.133,z,.048,.753,trim,half)
             P(x0,landing+.406-i*.133,z,.051,.751,trim)
          }
          B(x0,.511,depth,.145,1.122,.145,trim)
          D.block(x0,1.098,depth+.113,.211,.091,.214,pale)
       }
       for(let u of [-W+.166,W-.166,door-.793,door+.793]){
          B(u,2.175,deckZ,.144,3.567,.15,trim)
          D.block(u,1.227,deckZ+.136,.249,.55,.257,trim)
          for(let q of [1.516,1.819,3.229,3.652]){
             D.block(u,q,deckZ+.129,.226,.092,.254,pale,false)
          }
          for(let a of S)if(abs(u+a*.414)<W-.097){
             P(u+a*.208,3.548,deckZ+.026,.064,.664,pale,0,0,-a*.734)
          }
       }
       for(let a of S){
          const u=a*(W-.186),v=door+a*.798,len=abs(u-v),mid=.5*(u+v)
          stamp(mid,landing+.414,deckZ,len,.847,28+Number(paint))
          B(mid,landing+.871,deckZ,len,.064,.167,pale)
          stamp(u,landing+.406,.926,1.36,.826,28+Number(paint),a*half)
       }
       for(let j of S)stamp(j*w*.247,3.759,deckZ+.037,w*.492,.422,30+Number(paint))
       B(0,3.926,deckZ+.086,w,.126,.208,trim)
       B(0,4.071,deckZ+.212,w,.092,.079,pale)
       // Low planted court, iron perimeter with an open walk to the flight.
       const L=door-side*.857,U=-side*(W-.129),mid=(L+U)*.5,len=abs(U-L)
       B(mid,.04,2.516,len,.213,1.534,0x443622)
       for(let i of S){
          const q=mid+i*len*.213
          stamp(q,.542,2.575,len*.621,1.067,32+(n+i+11)%4)
          stamp(q,.54,2.641,1.134,1.158,32+(n+i+7)%4,half)
       }
       const count=ceil(len/.158)
       for(let i=0;i<=count;i++)P(mid+len*(i/count-.5),.544,3.282,.027,.994,iron)
       for(let h of [.155,.882,.983])B(mid,h,3.278,len,.044,.047,iron)
       for(let a of S){
          D.block(mid+len*a*.5,.469,3.352,.107,1.228,.114,iron)
          D.block(mid+len*a*.5,1.083,3.381,.155,.081,.166,0x52493c,false)
       }
       P(door,.834,deckZ-.043,1.33,.166,dark)
    })
    return f
 }
}

// Shepard Hall's frame is the midpoint of the straight 30.73 m eastern
// entrance front. Its X axis runs to the viewer's right, Z out to the street.
const L=window.Landmarks||={},hall=41.24,gate=11.94,stepStart=-2.26
const rowT=[24,26.02,28.04,30.06,32.08,34.10,38.6,40.62,42.64,44.66,46.68,48.7,53,55.02,57.04,59.06,61.08]
function walk(x,z){
 const t=-z,a=abs(x)
 if(t<stepStart||t>72.04||a>13.27)return null
 if(t>=18.79)return hall
 if(abs(a-gate)>1.32)return null
 const lo=x<0?33.116:34.101
 if(t<0)return lo+floor((t-stepStart)/(-stepStart/6))*.166
 const landing=lo+.996
 if(t<1.46)return landing
 const n=min(2,floor((t-1.46)/5.66))
 return landing+(hall-landing)*(14*n+min(14,1+floor((t-1.46-n*5.66)/.315)))/42
}
let outline=[]
function block(x,z){
 const t=-z,a=abs(x)
 if(t<stepStart||t>87.12||a>82)return false
 if(t>=19.29&&t<71.56&&a<13.17){
   if(a>9.19&&a<10.24&&abs((t-19.78)/7.56-round((t-19.78)/7.56))<.08&&t<66)return true
   if(t>64.032)return true
   const group=a>1.53&&a<8.6
   return group&&rowT.some(y=>abs(t-y)<.542)
 }
 if(t<19.38&&abs(a-gate)<.865)return false
 if(t<.19)return t>stepStart&&abs(a-gate)<1.686||t>-.056&&a<15.4
 return CityGeo.contains(outline,x,z)
}
L.ccnyShepard={label:'City College · Shepard Hall',bins:['1084077'],ignoreBins:[1084077],absoluteY:true,
 lon:-73.94782,lat:40.82062428,north:-106.204928,w:166,depth:176,h:91,
 init(k,b){outline=b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))},
 walk,block,
 phased:true,phaseMid:true,
 build(k,b,lod=0){
   const draw=()=>k.group(b.x,0,b.z,b.ry,()=>college(k,b,lod,false))
   if(lod<2)prepare(k,draw);else draw()
 }}
L.ccnyQuad={label:'City College · North Campus',bins:['1084082','1084083','1084084','1084085'],
 init(k,b){
   const [dx,dz]=CityGeo.rotate(b.x+2093.89645,b.z+11437.6498,-b.ry)
   this.block=(x,z)=>plazaBlock(x+dx,z+dz)
 },
 combine:true,north:29,h:76,absoluteY:true,phased:true,phaseMid:true,
 build(k,b,lod=0){
   if(lod<2)prepare(k,()=>college(k,b,lod,true));else college(k,b,lod,true)
 }}
function courses(k,phase,texture,raster){
 const rng=k.rng(4180),T=k.T
 const tex=texture(512,512,c=>{
  c.fillStyle='#92897c';c.fillRect(0,0,512,512)
  for(let y=0;y<512;){
   const h=min(512-y,[16,24,32][floor(rng()*3)])
   for(let x=-43;x<512;){
    const w=22+floor(rng()*64),u=73+floor(41*rng())
    for(let p of [x,x+512,x-512]){
     c.fillStyle='rgb('+(u+2)+','+u+','+(u-1)+')';c.fillRect(p+1,y+1,w-1,h-1)
     c.fillStyle='#10111666';c.fillRect(p+1,y+1,w-1,2);c.fillRect(p+1,y+1,1,h-1)
     c.fillStyle='#f9ece930';c.fillRect(p+1,y+h-2,w-1,1)
    }
    x+=w
   }
   y+=h
  }
  for(let start=0;start<32000;start+=1600)phase(function stoneFlecks(){
    for(let i=start;i<start+1600;i++){
      c.fillStyle=i%3?'#12120e18':'#efeccf29'
      c.fillRect(rng()*512,rng()*512,1+rng()*9,1+rng()*2)
    }
    raster(c)
  })
 },true)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.203,.203)
 return new T.MeshStandardMaterial({map:tex,roughness:.91})
}
function schist(k){
 if(!k.shared.hamiltonStone)k.sharedSheets('hamiltonStone',courses,()=>{},false)
 return k.shared.hamiltonStone
}
function prepare(k,draw,{glass=true,stone=true}={}){
 if(glass&&!k.shared.hamiltonWindows)return k.sharedSheets('hamiltonWindows',casements,()=>prepare(k,draw,{glass:false,stone}))
 if(stone&&!k.shared.hamiltonStone)return k.sharedSheets('hamiltonStone',courses,draw)
 return draw()
}
window.HamiltonHeights.prepare=prepare
// Share the Cram-era stone and Gothic glazing with the nearby church.
// The skyline silhouettes only need their own finials. Registering the
// Gothic ornament kit must not paint a 1 MP glazing sheet and sandstone
// texture before the first aperture or block actually calls for them.
window.HamiltonHeights.gothic=k=>({
 get paint(){return library(k).paint},
 get face(){return library(k).face},
 get cone(){return library(k).cone},
 get stone(){return schist(k)}
})
function college(k,b,lod,quad){
 const B=k.box,P=k.plane,R=k.rod,T=k.T
 const far=lod===2,near=lod===0,fine=near&&!k.eco
 const {paint,face,cone}=library(k),rock=far?stone:schist(k)
 const glassWindow=(x,y,z,w,h,i=0)=>paint(i,x,y,z,w,h,0,i>=12&&i<=15)
 function cap(points,y,c){
   // Wall and cap share their exact, non-convex survey boundary.
   const verts=points.map(([x,z])=>new T.Vector2(x,z))
   const tris=T.ShapeUtils.triangulateShape(verts,[])
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,z]),3))
   g.setIndex(tris.flatMap(([a,b,c])=>[c,b,a]));g.computeVertexNormals()
   k.add(g,tile);g.dispose()
 }
 function coursed(x,y,z,w,h,d){
   B(x,y+h*.5,z,w,h,d,rock)
   if(!far)B(x,y+h-.11,z,w+.21,.239,d+.25,chalk)
 }
 function spire(x,y,z,r,h){
   cone(x,y,z,r,h*.73,.317,chalk)
   if(!far){
     cone(x,y+h*.701,z,r*.46,h*.079,.98,cream)
     cone(x,y+h*.78,z,r*.281,h*.22,.08,chalk)
     if(fine&&h>3)for(let j=1;j<=4;j++)cone(x,y+h*j*.144,z,r*(1.14-.132*j),.148,.94,chalk)
   }
 }
 function parapet(y,z,w,n,c=chalk){
   B(0,y,z,w,.334,.481,c)
   let u=w/n
   for(let j=0;j<n;j++)B(-w*.5+(j+.5)*u,y+.423,z,u*.616,.567,.348,c)
 }
 function bay(x,y,z,w,h,i=0,project=0){
   if(far)return
   if(project>.001)B(x,y,z+.5*project,w+.31,h+.349,project+.066,cream)
   z+=project
   glassWindow(x,y,z+.057,w,h,i)
   if(!near)return
   B(x,y-h*.5-.062,z+.095,w+.27,.147,.285,chalk)
   if(i<6)B(x,y+h*.5+.056,z+.066,w+.24,.138,.209,cream)
   if(fine&&w>1.341)for(let s of S)B(x+s*(w*.5+.048),y-(i>=6?h*.145:0),z+.019,.135,h*(i>=6?.71:1),.156,cream)
 }
 function edge(a,d,fn){
   const [x,z]=a,[X,Z]=d,w=hypot(X-x,Z-z)
   k.group(.5*(x+X),0,.5*(z+Z),atan2(z-Z,X-x),()=>fn(w))
 }
 function wall(w,lo,top,count=4,space=3.44,end=false){
   if(far){P(0,(lo+top)*.5,0,w,top-lo,stone);return}
   B(0,(lo+top)*.5,-.245,w,top-lo,.49,rock)
   if(w<1.38)return
   const pitch=(top-lo-3.95)/count,n=max(1,round(w/space)),span=w/n
   B(0,top-.197,.033,w,.247,.342,chalk)
   if(near)B(0,lo+4.76,.015,w,.19,.24,cream)
   for(let j=0;j<n;j++){
     const x=-w*.5+span*(j+.5)
     for(let f=0;f<count;f++){
       const y=top-.813-pitch*(f+.5)
       const kind=end&&f===0?7:((f+j+floor(w))%6)
       if(!near&&f%2!==0)continue
       const paneH=pitch*(near?.592:1.411)
       bay(x,y-(near||f===count-1?0:pitch*.43),.013,min(span*.693,2.49),paneH,kind)
     }
   }
 }
 function roof(x,y,z,w,d,h,a=0){
   k.group(x,y,z,a,()=>{
     const half=w*.5,len=hypot(half,h)
     for(let s of S){
       B(s*w*.25,h*.5,0,len+.094,.159,d+.165,tile,0,0,-s*atan2(h,half))
       k.group(0,0,s*d*.5,s>0?0:PI,()=>pediment(k,0,0,.071,w,h,.261,stone,chalk,2))
     }
     if(!far)B(0,h+.039,0,.192,.178,d+.184,pewter)
   })
 }
 if(quad){
   for(const id of L.ccnyQuad.bins){
     const poly=b.members[id]
     if(!poly)continue
     const o=CityGeo.bounds(poly,29),q=+id-1e6
     const height=k.height?.(o.x,o.z)??41,top=height+({84082:23.9,84083:16.51,84084:17.63,84085:16.7})[q]
     const low=height-3.1,local=poly.map(([x,z])=>CityGeo.rotate(x-o.x,z-o.z,-o.ry))
     if(local.reduce((area,[x,z],i)=>area+x*local[(i+1)%local.length][1]-z*local[(i+1)%local.length][0],0)>0)local.reverse()
     k.group(o.x,0,o.z,o.ry,()=>{
       cap(local,top-.061,tile)
     for(let j=0;j<local.length;j++)edge(local[j],local[(j+1)%local.length],w=>{
         wall(w,low,top,q===84082?5:4,q===84084?4.85:3.95,q===84084)
         if(near&&w>5.64){
           const pitch=q===84082?5:4,span=(top-low-3.95)/pitch
           B(0,top-.61,-.009,w-.08,.14,.483,cream)
           B(0,top-.804,.041,w-.08,.082,.461,ash)
           B(0,top-1.184-span,.084,w-.091,.141,.34,cream)
           const p=max(1,round(w/(q===84084?4.85:3.95)))
           for(let j=0;j<=p;j+=p%2===0?2:1){
             const x=(j/p-.5)*w
             B(x,(top+low)*.5,.173,.354,top-low,.39,rock)
             B(x,top-.419,.241,.525,.864,.565,cream)
             B(x,top-.659-span*2,.174,.538,.257,.558,cream)
             if(fine)paint(16,x,top-.398,.53,.484,.585)
           }
         }
         if(w>21&&!far){
           let n=round(w/11)
           for(let i=0;i<n;i++){
             const x=(i+.5)*w/n-w*.5
             pediment(k,x,top-.14,.126,w/n*.657,3.87,.651,stone,chalk)
             glassWindow(x,top+1.26,.144,1.94,2.08,8)
           }
         }
       })
       if(q===84083){
         // The west projection is the stair bay of an H-shaped plan.
         // Its outer wall cannot be used to centre the entire west ridge.
         // Align each slate slope and gable to its own surveyed wing.
         roof(-9.94,top,.13,15.18,58.48,3.81)
         roof(13.89,top,-.08,15.72,58.5,3.81)
         if(!far){
           for(let side of S){
             B(1.91,top+.109,.17+side*6.197,8.49,.213,.181,pewter)
             B(-9.94,top+.28,.13+side*29.21,15.23,.162,.265,chalk)
             B(13.89,top+.28,-.08+side*29.22,15.77,.162,.265,chalk)
           }
           B(-20.54,top+.049,.171,6.135,.112,11.175,tile)
         }
       }else if(q===84082){
         roof(6.67,top-.07,0,22.43,58.62,6.6)
         roof(-10,top,0,18.4,19.36,3.19,half)
       }else roof(0,top,0,q===84084?20.5:17,44,4.12,half)
       if(near){
         const depth=q===84082?19.9:q===84083?22.72:o.depth*.5-.2
         const angle=q===84082||q===84083?half:q===84084?PI:0
         k.group(sin(angle)*depth,0,cos(angle)*depth,angle,()=>{
           const X=o.x+sin(angle+o.ry)*depth,Z=o.z+cos(angle+o.ry)*depth,y=k.height?.(X,Z)??height
           B(0,y+2.61,.127,5.21,5.72,.729,chalk)
           paint(8,0,y+2.67,.499,4.32,4.89)
           B(0,y+1.41,.547,3.26,3.14,.074,oak)
           for(let s of S){B(s*.82,y+1.62,.628,1.365,2.62,.114,walnut);B(s*.151,y+1.26,.723,.049,.448,.055,brass)}
           B(0,y+5.621,.351,5.71,.353,.844,cream)
           B(0,y-.049,.716,5.26,.317,1.376,ash)
         })
       }
     })
   }
   court(k,lod,rock,arch)
   return
 }
 // Plate levels relative to the eastern tower, in metres.
 const base=36.36,eave=base+22.8,roofY=base+33.1,tower=base+41.8
 // Reduced NYC outline in this aligned frame. The full city outline may
 // change vertex count at export, so only collision uses that dense ring.
 const ring=[
   [51.083,-19.029],[54.376,-21.128],[57.52,-23.442],[61.943,-27.287],[65.967,-31.541],[70.636,-26.83],
   [81.357,-37.478],[59.988,-59.002],[49.268,-48.354],[53.459,-44.128],[51.11,-41.634],[48.583,-39.328],
   [44.493,-36.213],[41.594,-34.393],[38.568,-32.794],[33.824,-30.82],[30.56,-29.796],[27.226,-29.004],
   [22.147,-28.293],[18.72,-28.124],[14.574,-28.229],[14.587,-63.739],[19.796,-63.741],[19.799,-72.103],
   [12.323,-72.11],[12.556,-74.667],[12.295,-77.243],[11.501,-79.698],[10.19,-81.925],[9.072,-83.233],
   [7.061,-84.861],[4.757,-86.021],[2.255,-86.662],[-0.325,-86.755],[-2.864,-86.3],[-4.485,-85.692],
   [-5.992,-84.864],[-8,-83.24],[-9.608,-81.22],[-10.431,-79.702],[-11.027,-78.09],[-11.466,-75.54],
   [-11.269,-72.111],[-18.858,-72.112],[-18.858,-63.792],[-14.011,-63.796],[-14.023,-28.619],[-19.48,-28.507],
   [-22.804,-28.706],[-26.112,-29.16],[-29.376,-29.851],[-32.567,-30.779],[-35.692,-31.95],[-40.183,-34.12],
   [-43.024,-35.832],[-45.731,-37.755],[-48.27,-39.865],[-50.64,-42.163],[-52.822,-44.625],[-48.648,-48.784],
   [-59.263,-59.467],[-80.865,-37.991],[-70.236,-27.307],[-65.767,-31.751],[-59.983,-26.009],[-55.341,-22.285],
   [-50.347,-19.041],[-46.851,-17.158],[-43.248,-15.501],[-37.649,-13.478],[-31.879,-12.003],[-25.993,-11.109],
   [-15.36,-10.197],[-15.364,0],[15.364,0],[15.369,-9.255],[19.397,-10.681],[23.305,-10.726],
   [27.194,-11.035],[31.065,-11.593],[34.875,-12.403],[40.493,-14.077],[45.905,-16.29]
 ]
 // Two curved wings share their measured arc endpoints and end pavilions.
 for(let side of S){
   const path=side===1?[75,76,77,78,79,80,81,82,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]:
     [46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72]
   const polygon=path.map(i=>ring[i])
   const spring=eave-3.2
   cap(polygon,spring-.017,tile)
   for(let i=0;i<path.length-1;i++){
     const j=path[i],end=j===5||j===6||j===7||j===59||j===60||j===61
     const outside=side===1?i<12:i>=17
     edge(polygon[i],polygon[i+1],w=>{
       if(!outside)wall(w,29.8,spring,4,4.27,end)
       else{
         if(far)P(0,(spring+29.8)*.5,0,w,spring-29.8,stone)
         else B(0,(spring+29.8)*.5,-.208,w+.037,spring-29.8,.417,rock)
         if(!far)B(0,spring-.139,0,w+.026,.32,.343,chalk)
       }
     })
   }
   const inner=side>0?[20,18,16,14,12,10,9]:[46,48,50,52,54,56,58]
   const outer=side>0?[75,77,79,81,0,2,4]:[72,71,69,67,65,64,63]
   for(let j=0;j<6;j++){
    const a=ring[outer[j]],d=ring[outer[j+1]],m=ring[inner[j]],n=ring[inner[j+1]]
    const ridge=(a,b)=>[(a[0]+b[0])*.5,eave,(a[1]+b[1])*.5]
    const A=ridge(a,m),D=ridge(d,n)
    const sheet=(a,d,t)=>{
      let p=[a[0],spring,a[1]],q=[d[0],spring,d[1]]
      if(t>0)face(p,q,D,A,tile);else face(q,p,A,D,tile)
    }
    sheet(a,d,side);sheet(m,n,-side)
   }
   const p=side>0?ring[5]:ring[62],q=side>0?ring[8]:ring[59]
   roof((p[0]+q[0])*.5,spring,(p[1]+q[1])*.5,15,30,4.76,-side*PI*.25)
   // Sample the curved outer string course by length. Three pointed
   // dormers alternate with the two double-peaked bays on each wing.
   let points=side>0?polygon.slice(0,13):polygon.slice(17).reverse()
   let lengths=[0]
   for(let j=1;j<points.length;j++)lengths.push(lengths[j-1]+hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]))
   const span=lengths.at(-1)
   for(let j=0;j<5;j++){
     const s=span*(j+.5)/5,i=lengths.findIndex(w=>w>=s)
     const [x,z]=points[i-1],[X,Z]=points[i],f=(s-lengths[i-1])/(lengths[i]-lengths[i-1])
     const a=atan2((z-Z)*side,(X-x)*side)
     k.group(x+f*(X-x),0,z+f*(Z-z),a,()=>{
       const paired=j%2===1
       if(paired){
         for(let s of S)pediment(k,s*2.11,spring-.17,.183,4.21,2.33,.57,stone,chalk)
       }else pediment(k,0,spring-.17,.21,7.84,3.94,.747,stone,chalk)
       if(far)return
       if(!paired)glassWindow(0,spring+1.22,.24,2.4,2.34,7)
       else for(let s of S)glassWindow(s*2.11,spring+.72,.21,1.78,1.48,6)
       for(let f=0;f<4;f++){
         const y=spring-2.56-f*4.44
         if(paired||f===0||f===3){
           for(let s of S)bay(s*2.212,y,.112,2.815,2.713,(j+f)%6)
         }else bay(0,y,.071,6.41,3.37,5,1.063)
       }
       if(near)for(let s of S)B(s*4.47,spring-9.65,-.206,.365,19.17,1.202,cream)
     })
   }
 }
 // Main clock tower, flanking entrances and the four white corner turrets.
 function arch(x,y,z,w,r,c,th=.269,N=10){
   const profile=i=>1-Math.pow(Math.abs(2*i/N-1),1.35)
   for(let i=0;i<N;i++){
     const h=y+profile(i)*r,H=y+profile(i+1)*r
     const l=x+(i/N-.5)*w,d=w/N
     B(l+d*.5,(h+H)*.5,z,hypot(d,H-h)+.064,th,.79*th,c,0,0,atan2(H-h,d))
   }
 }
 coursed(0,29,-9.304,18.979,tower-29,18.57)
 B(0,(59.15+tower)*.5,-20.83,16.992,tower-59.15,4.38,rock)
 for(const s of S){
   const x=gate*s
   // The stone walls frame actual openings. Both stairs are open.
   B(s*14.49,44.281,-10.48,1.824,28.44,20.961,rock)
   B(s*10.006,44.212,-10.52,1.376,28.48,21.08,rock)
   B(x,51.947,-10.682,4.991,12.006,21.39,rock)
   B(x,42.887,-.339,4.998,6.141,.686,rock)
   B(s*13.74,53.42,-24,2.009,20.68,8.71,rock)
   if(!far){
     const landing=walk(x,0),start=landing+3.416
     bay(x,45.58,.087,3.27,5.28,8)
     bay(x,53.37,.189,3.82,6.68,8)
     B(x,41.812,.133,6.23,1.231,.717,chalk)
     B(x,41.179,.141,6.38,.128,.979,cream)
     for(let i=-2;i<=2;i++)paint(16,x+i*1.076,41.879,.498,.811,.906)
     for(let j of S){
       B(x+1.857*j,(start+landing)*.5,.173,.527,start-landing,.983,chalk)
       B(x+1.939*j,start-.237,.206,.848,.314,1.127,cream)
       B(x+2.796*j,45.712,.044,.378,26.327,.615,chalk)
       if(near){
         B(x+j*1.353,landing+1.59,-.25,.417,3.318,.638,oak)
         B(x+j*1.287,landing+1.61,-.24,.25,2.947,.677,walnut)
         B(x+j*1.086,landing+1.711,-.26,.118,3.307,1.129,oak)
         B(x+j*.982,landing+1.092,.163,.04,.571,.029,brass)
         for(let delta of [-.15,.104])B(x+j*(1.81+delta),landing+1.442,.72,.074,3.57,.063,cream)
       }
     }
     arch(x,start,.548,3.572,1.936,chalk,.43)
     if(near){
       arch(x,start+.111,.767,4.163,2.247,cream,.164)
       arch(x,start-.052,.65,3.291,1.853,ash,.107)
       B(x,start+.249,-.17,2.74,.648,.25,walnut)
       B(x,start-.058,.227,2.983,.223,.541,oak)
       paint(20,x,start+.356,.067,2.702,.474,0,true)
       B(x,start+.956,-.092,2.912,.789,.311,glass)
     }
   }
 }
 if(!far){
   for(let i=0;i<4;i++)k.group(0,0,-9.3,half*i,()=>{
     k.group(0,0,9.362,0,()=>{
       if(i===0){
         for(let j of [-1,0,1])bay(4.023*j,37.587,.017,3.209,4.408,7)
         B(0,41.76,.376,14.331,1.143,1.217,chalk)
         if(near)for(let j=-5;j<=5;j++)paint(16,j*1.235,41.75,.994,.874,.873)
         B(0,41.026,.387,14.32,.357,1.331,cream)
       }
       if(i===0||i===2)for(let j=0;j<2;j++)bay(0,45.519+j*5.348,-.096,10.706,4.525,5,1.71)
       if(i===0||i===2)parapet(53.773,1.543,11.138,9)
       bay(0,59.991,.055,9.443,9.878,8)
       B(0,66.695,.171,12.343,.491,.691,chalk)
       for(let s of S)bay(s*2.868,71.743,.045,4.44,7.812,7)
       parapet(tower,.124,13.142,10)
       if(near)for(let j=-4;j<=4;j++)paint(16,j*1.361,tower-.819,.211,1.184,1.121)
     })
   })
 }
 for(let s of S)for(let d of S){
   const x=7.546*s,z=-9.328+d*7.33
   cone(x,30.5,z,2.484,37.917,1,rock)
   cone(x,68.414,z,2.483,12.521,1,chalk)
   if(!far)cone(x,80.8,z,2.792,.521,.93,cream)
   spire(x,81.254,z,2.28,8.989)
   if(!far){
     if(near){
       cone(x,32,z,2.743,3.73,.997,rock)
       cone(x,35.67,z,2.779,.372,.922,ash)
       cone(x,36.041,z,2.595,.123,.983,cream)
       for(let j=0;j<8;j++){
         const a=(j+.5)*PI*.25
         k.group(x,0,z,a,()=>{
           B(0,38.628,2.305,.527,4.874,.194,cream)
           B(0,38.41,2.427,.269,3.98,.047,ash)
           paint(16,0,40.656,2.468,.384,.431)
         })
       }
     }
     for(let y of [41.397,53.891,62.182,68.493,73.749,77.956,79.449])cone(x,y,z,2.69,.262,1,cream)
     for(let j=0;j<8;j++){
       const a=(j+.5)*PI*.25
       k.group(x,0,z,a,()=>{
         if(near){
           for(let i=0;i<2;i++)paint(6,0,71.188+4.567*i,2.301,.833,3.61)
           B(0,80.47,2.32,.421,.271,1.866,cream,.0,-.127)
           B(.752,74.17,2.336,.179,11.472,.179,chalk)
           if(fine)paint(16,0,78.685,2.311,1.071,.86)
         }
         spire(0,80.689,2.261,.309,2.43)
       })
     }
   }
 }
 // Upper auditorium. Six clerestories on either side terminate in a
 // tower. A ring of buttresses follows the circular western rostrum.
 roof(.265,base+27.8,-45.731,28.92,52.329,5.61)
 for(let s of S){
   B(s*13.963,47.431,-46.145,.785,33.458,36.86,rock)
   B(s*14.08,35.401,-25,1.228,12.696,9.127,rock)
   B(s*14.11,58.553,-43.612,.725,11.111,45.62,rock)
   B(s*14.11,63.993,-43.656,1.1,.348,45.6,cream)
   coursed(s*15.673,31,-67.942,8.058,36.82,8.361)
   for(const d of S)spire(s*18.91,67.821,-67.97+d*3.294,.649,3.54)
   if(far)continue
   for(let j=0;j<7;j++){
      const z=-19.776-j*7.56
      k.group(14.22*s,0,z,s*half,()=>{
        B(0,55.832,.357,1.162,19.237,.991,rock)
        B(0,64.787,.451,1.406,.46,1.332,chalk)
        spire(0,65.114,.502,.769,3.837)
        if(j<6&&j>=1){
          bay(3.78*s,55.176,.127,4.674,13.328,8)
          if(near)for(let k=0;k<2;k++)bay(3.78*s,36.677+k*5.234,.139,3.414,3.867,2)
        }
      })
   }
   k.group(s*15.673,0,-72.187,PI,()=>{
     bay(0,55.32,0,4.188,12.14,8);bay(0,42.24,0,3.457,7.428,8)
     parapet(67.79,.127,8,6)
   })
 }
 for(let j=24;j<42;j++){
   edge(ring[j],ring[j+1],w=>{
     B(0,46.093,-.357,w+.069,29.12,.78,rock)
     if(!far){
       B(0,60.419,0,w+.14,.532,.997,chalk)
       if(!(j%2))B(0,47.719,.014,.648,26.692,1.713,rock)
       else if(w>1.64)bay(0,51.288,.078,w*.741,10.616,7)
     }
   })
 }
 cap(ring.slice(24,43),60.521,tile)
 B(.256,62.56,-71.908,22.89,5.63,.61,rock)
 pediment(k,.246,63.971,-72.061,28.52,5.55,.33,stone,chalk)
 if(!near)return
 interior(k,arch)
}
// Grid surveyed along 139th Street. The grass panels fit the gaps between
// mapped quadrangle walks. Sampled triangles follow the non-level terrain.
const campusAngle=.06274657
function campusPoint(x,z){
 const [u,v]=CityGeo.rotate(x,z,campusAngle)
 return [u-2093.89645,v-11437.6498]
}
const gates=[[-51.37,-203],[ -51.37,-64.8]]
const fountain=[-88.135,-137.96]
function plazaBlock(x,z){
 if(hypot(x-fountain[0],z-fountain[1])<1.762)return true
 if(abs(x+169)<1.076&&abs(abs(z+137.74)-4.541)<1.094)return true
 for(let [u,v] of gates)if(abs(z-v)<.79&&abs(abs(abs(x-u)-8.75)-1.832)<.68)return true
 return false
}
function court(k,lod,rock,arch){
 const B=k.box,R=k.rod,{paint,cone}=library(k),{T}=k
 const h=(x,z)=>k.height?.(...campusPoint(x,z))||0
 if(lod===2)return
 const center=campusPoint(0,0)
 k.group(center[0],0,center[1],campusAngle,()=>{
   if(lod===0){
     const plots=[
       [-105.41,-171,-99.61,-141.05],[-105.48,-132.42,-99.95,-101],
       [-76.19,-171,-62.45,-141.12],[-75.96,-132.41,-62.51,-101],
       [-99.61,-171,-90.75,-161.81],[-99.95,-112,-90.75,-101],
       [-85.05,-171,-76.19,-161.82],[-85.15,-112,-75.96,-101],
       [-96.08,-157,-92.61,-142.97],[-83.75,-157,-80.42,-142.97],
       [-96.08,-130,-92.61,-116.43],[-83.47,-130,-80.42,-116.43],
       [-145.94,-168.96,-138.11,-148],[-137.23,-147.6,-121.13,-142.6],
       [-155.4,-145.1,-138.24,-142.55],[-160.16,-132.35,-126.51,-128.96]
     ]
     const rng=k.rng(94137),lib=library(k)
     if(!lib.turf){
       const map=k.tex(256,256,c=>{
         c.fillStyle='#6d7738';c.fillRect(0,0,256,256)
         for(let j=0;j<5200;j++){
           c.fillStyle=['#bbbf7599','#29412199','#75862caa','#364a24ab'][j%4]
           c.fillRect(rng()*256,rng()*256,rng()*4,rng()*9)
         }
       })
       map.wrapS=map.wrapT=T.RepeatWrapping
       lib.turf=new T.MeshStandardMaterial({map,roughness:.99})
     }
     for(let [x,z,X,Z] of plots){
       const N=ceil((X-x)/1.67),M=ceil((Z-z)/1.67)
       const g=new T.BufferGeometry(),pos=[],uv=[],idx=[]
       for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
         const a=x+(X-x)*i/N,b=z+(Z-z)*j/M,n=j*(N+1)+i
         pos.push(a,h(a,b)-.038,b);uv.push(a*.326,b*.326)
         if(i&&j)idx.push(n,n-N-1,n-1,n-1,n-N-1,n-N-2)
       }
       g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.setIndex(idx);g.computeVertexNormals();k.add(g,lib.turf);g.dispose()
     }
     if(!lib.shrub){
       const map=k.tex(256,192,c=>{
         c.strokeStyle='#564534';c.lineWidth=2
         for(let i=0;i<157;i++){
           const a=rng()*PI,q=.23+.71*rng(),x=128+124*cos(a)*q,y=176-163*sin(a)*q
           c.beginPath();c.moveTo(124,187);c.quadraticCurveTo(x,149,x,y);c.stroke()
         }
         for(let i=0;i<3400;i++){
           const a=rng()*PI,q=Math.sqrt(rng()),x=128+119*cos(a)*q,y=178-166*sin(a)*q
           const l=floor((181-y)*.16+rng()*28)
           c.fillStyle='rgb('+(17+l)+','+(29+l*1.26)+','+(10+.39*l)+')'
           c.beginPath();c.ellipse(x,y,2+2*rng(),3+4*rng(),a+rng()*1.786,0,Tau);c.fill()
         }
       })
       lib.shrub=new T.MeshStandardMaterial({map,alphaTest:.44,side:T.DoubleSide,roughness:.86})
     }
     for(let [x,z] of [[-102.68,-145.88],[-102.31,-121.37],[-72.27,-166.72],[-70.88,-144.51],[-71.47,-125.92],[-71.13,-105.1],[-129.3,-145.1],[-145.43,-130.21]]){
       for(let i=0;i<15;i++){
         const a=i*2.479,u=sin(a)*rng()*1.8,v=cos(a)*rng()*1.95
         const tall=1.04+rng()*.729,wide=1.74+.693*rng()
         for(let j=0;j<(k.eco?3:5);j++)k.plane(x+u,h(x+u,z+v)+tall*.419-.191,z+v,wide,tall,lib.shrub,a+j*.612,.137*sin(i))
       }
     }
     for(let x of [-106.26,-77.41])for(let z of [-169.94,-142.11,-131.21,-103.91]){
       let y=h(x,z)
       cone(x,y-.16,z,.187,.541,.736,iron);cone(x,y+.377,z,.076,3.83,.811,iron)
       cone(x,y+4.192,z,.191,.63,1.43,chalk);cone(x,y+4.82,z,.34,.311,.082,iron)
     }
   }
   const [x,z]=fountain,y=h(x,z)
   cone(x,y-.48,z,1.579,.651,1,ash,16)
   cone(x,y+.162,z,1.201,.558,.791,stone,16)
   cone(x,y+.692,z,1.396,.347,1.11,cream,16)
   cone(x,y+1.037,z,1.362,.035,1,0x54706b,16)
   cone(x,y+.979,z,.521,.611,.712,ash)
   cone(x,y+1.534,z,.669,.241,1.23,cream,16)
   for(const [x,z] of gates){
     const y=h(x,z)
     k.group(x,y,z,0,()=>{
       for(const s of S){
         const a=s*8.75
         for(let d of S){
           const u=a+d*1.832
           B(u,2.38,0,1.023,6.41,1.21,rock)
           B(u,5.668,0,1.134,.26,1.31,chalk)
           cone(u,5.79,0,.338,.975,.182,cream)
           if(lod===0)for(let j of S)paint(16,u,4.877,j*.627,.654,.721,j===1?0:PI)
         }
         arch(a,3.57,0,3.611,1.586,cream,.411)
         B(a,5.517,0,4.26,.716,.811,rock)
         if(lod===0){
           for(let i=0;i<8;i++){
             let x1=7*s*(i/8),x2=7*s*((i+1)/8),y1=7.53-.04*x1*x1,y2=7.53-.04*x2*x2
             for(let d of [0,.645])R(x1,y1+d,0,x2,y2+d,0,.056,iron,5)
             R(x2,y2,0,x2,y2+.688,0,.043,iron,5)
             R(x1,y1,0,x2,y2+.645,0,.032,iron,5)
           }
         }
       }
     })
   }
   k.group(-169,h(-169,-137.74),-137.74,-half,()=>{
     for(let s of S){
       const x=s*4.541
       cone(x,-.56,0,1.072,9.16,1,rock)
       for(let y of [1.1,5.29,7.61,8.68])cone(x,y,0,1.186,.236,1,cream)
       for(let a=0;a<8;a++)B(x+sin(a*PI*.25)*.827,8.946,cos(a*PI*.25)*.827,.443,.626,.393,chalk)
     }
     arch(0,4.17,0,7.53,3.22,chalk,.879)
     arch(0,4.07,.427,7.26,3.095,cream,.217)
     B(0,7.992,0,8.49,1.297,1.305,rock)
     B(0,8.609,0,8.611,.253,1.52,cream)
     for(let j=-3;j<=3;j++){
       B(j*1.021,8.982,0,.63,.565,1.09,cream)
       if(lod===0)for(let s of S)paint(16,j*1.021,7.94,s*.666,.631,.696,s>0?0:PI)
     }
   })
 })
}
function interior(k,arch){
 const B=k.box,R=k.rod,P=k.plane,{paint,cone}=library(k),fine=!k.eco
 const lib=library(k)
 if(!lib.glow)lib.glow=new k.T.MeshBasicMaterial({color:0xffdf94})
 const lamp=lib.glow
 const y=hall
 const floors=k.finish('limestone')
 if(!lib.stained&&fine){
   // Broad, low-energy pools of luminous colour on the marble. Keep the
   // projected lights quieter than the actual stained glass above them.
   const map=k.tex(256,256,c=>{
     const palette=['#ffe8ad','#f7e6c5','#a7d7fe','#e0b4a4','#efbd64']
     const draw=(x,y,r,col,alpha)=>{
       const g=c.createRadialGradient(x,y,0,x,y,r)
       g.addColorStop(0,col);g.addColorStop(1,col+'00')
       c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
     }
     draw(129,128,126,palette[0],.19)
     for(let x=0;x<4;x++)for(let j=0;j<6;j++)draw(61+44*x,42+34*j,31,palette[(x+3*j)%5],.36)
   })
   lib.stained=new k.T.MeshBasicMaterial({map,transparent:true,opacity:.24,depthWrite:false,blending:k.T.AdditiveBlending})
   lib.stained.userData.noShadow=true
 }
 function candle(x,h,z,drop,scale){
  const r=scale
  R(x,h,z,x,h+drop,z,.038,iron,4)
  cone(x,h-r*.76,z,r,r*1.46,.981,lamp,8)
  for(let m of [-.84,.707]){
   cone(x,h+m*r,z,r*1.085,.091,.949,walnut,8)
   cone(x,h+m*r+.066,z,r*1.04,.04,.972,brass,8)
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4,x1=x+sin(a)*r,z1=z+cos(a)*r
    B(x1,h,z1,.052,1.69*r,.05,iron)
    if(j%2===0&&fine)R(x1,h+.77*r,z1,x,h+1.77*r,z,.023,brass,4)
  }
  cone(x,h-r*1.368,z,r*.166,.57*r,1.96,brass)
 }
 for(let s of S){
   const x=s*gate,base=walk(x,0)
   function tread(a,d){
     const t=(a+d)*.5,top=walk(x,-t)
     B(x,top-.399,-t,3.243,.798,d-a-.0002,floors)
     B(x,top-.057,-a+.008,3.235,.057,.042,cream)
   }
   for(let i=0;i<6;i++)tread(stepStart*(1-i/6),stepStart*(1-(i+1)/6))
   tread(0,1.46)
   for(let f=0;f<3;f++){
     const t=1.46+f*5.66
     for(let i=0;i<14;i++)tread(t+i*.315,t+(i+1)*.315)
     tread(t+4.41,f===2?18.862:t+5.66)
     const top=walk(x,-t-4.409)
     for(let q of S){
       let u=x+1.241*q
       R(u,walk(x,-t)+.912,-t,u,top+.912,-t-4.41,.046,brass)
       R(u,top+.912,-t-4.41,u,top+.912,-t-5.641,.046,brass)
       for(let i=0;i<=6;i++){
         const d=t+i*.735
         B(u,walk(x,-d)+.409,-d,.048,1.068,.048,iron)
       }
       const dx=x+1.523*q,Y=walk(x,-t)+2.471
       B(dx,Y,-t-2.833,.33,6.827,5.657,floors)
       B(dx,Y-.97,-t-2.783,.393,.172,5.66,ash,0,atan2(top-walk(x,-t),4.41))
       if(q===s)paint(22,x+q*1.344,Y+.475,-t-2.72,2.178,1.46,-q*half,true)
     }
     B(x,base+6.301+f*2.176,-t-2.678,3.267,.13,5.667,cream)
     candle(x,base+4.672+f*2.193,-t-2.678,1.632,.33)
   }
   for(let q of S){
     B(x+1.61*q,base-.253,1.181,.218,.872,2.522,ash)
     B(x+1.61*q,base+.234,1.236,.251,.126,2.614,cream)
   }
   B(x,base+4.3,-.793,3.781,.516,1.967,cream)
   B(x,base+4.002,-1.562,1.81,.084,.146,lamp)
 }
 B(0,y-.221,-45.159,28.18,.442,52.6,floors)
 B(0,y+9.27,-18.842,20.242,19.087,.308,cream)
 B(0,y+11.482,-18.813,28.41,4.29,.57,cream)
 for(let s of S){
  B(s*11.897,y+6.275,-18.795,3.47,5.821,.239,cream)
  B(s*11.929,y+13.223,-42.09,4.451,.375,46.639,walnut)
  B(s*13.566,y+7.023,-42.239,.326,14.82,46.88,floors)
  B(s*13.361,y+1.906,-42.12,.122,3.864,46.942,oak)
  B(s*13.224,y+3.783,-42.12,.23,.261,46.95,walnut)
  for(let i=0;i<6;i++){
    const z=-23.556-7.56*i
    if(fine&&s===-1)P(-9.965,y+.024,z-.318,9.772,6.335,lib.stained,.29,-half)
    paint(12+((s+i+5)%4),s*13.378,y+8.331,z,4.9,8.922,-s*half,true)
    for(let q of S)B(s*13.231,y+7.163,z+q*2.49,.28,6.472,.21,cream)
    B(s*13.277,y+3.852,z,.355,.172,5.286,chalk)
    if(fine)for(let j=0;j<6;j++){
      const zz=z+1.231*(j-2.5)
      B(s*13.208,y+1.936,zz,.183,3.44,.114,walnut)
      B(s*13.269,y+1.934,zz+.576,.143,3.16,.965,0x412920)
    }
    k.group(s*9.739,y,z,-s*half,()=>{
     arch(0,7.138,0,7.56,4.237,chalk,.673,10)
     arch(0,6.939,.287,7.231,4.305,cream,.155,10)
    })
  }
  for(let j=0;j<7;j++){
    const z=-19.776-j*7.56
    cone(s*9.738,y,z,.567,7.322,.731,chalk,10)
    for(let [r,h,d] of [[.782,.28,0],[.667,.259,.26],[.531,.249,6.435],[.659,.238,6.661],[.798,.218,6.872]]){
      cone(s*9.738,y+d,z,r,h,1,cream)
    }
    B(s*9.738,y+10.35,z,.832,6.468,.873,cream)
    B(s*9.62,y+13.236,z,1.768,.847,1.042,oak)
    B(s*9.367,y+8.737,z,.633,3.7,.752,chalk)
    paint(16,s*8.998,y+9.628,z,.572,.75,-s*half)
    if(fine&&j%2===1){
      // Collegiate colours and geometric devices, drawn for this model.
      const fabric=[0x7e3028,0x493b58,0x224146][(j-1)/2],x=s*7.826
      B(x,y+11.803,z,2.234,.074,.074,brass)
      B(x,y+10.013,z,1.755,3.533,.041,fabric)
      for(let d of S)B(x+.788*d,y+10.009,z,.054,3.472,.053,brass)
      B(x,y+8.417,z,1.752,.134,.057,brass)
      B(x,y+10.192,z,.787,.787,.055,brass,0,0,PI*.25)
      B(x,y+10.192,z,.561,.561,.067,fabric,0,0,PI*.25)
      for(let d of S)paint(16,x,y+10.192,z+d*.037,.406,.462,d>0?0:PI)
    }
  }
  // Forest of hammerbeam trusses, arched underbraces, sway braces and purlins.
  const rise=6.546,span=9.917,len=hypot(rise,span),angle=-s*atan2(rise,span)
  B(s*span*.5,y+16.52,-42.233,len+.155,.26,47.876,oak,0,0,angle)
  for(let i=0;i<7;i++){
   const x=(i+.5)*span/7
   B(s*x,y+19.599-rise*x/span,-42.232,.148,.183,47.52,walnut,0,0,angle)
  }
 }
 for(let j=0;j<=6;j++){
   const z=-19.776-j*7.56
   B(0,y+18.188,z,.319,3.438,.391,walnut)
   for(let s of S){
     B(s*4.92,y+16.239,z,12.51,.487,.461,walnut,0,0,-s*.583)
     B(s*7.917,y+13.001,z,4.293,.401,.549,oak)
     B(s*5.91,y+13.899,z,.321,3.595,.387,walnut)
     B(s*7.73,y+11.996,z,3.834,.344,.373,walnut,0,0,-s*.58)
     B(s*3.089,y+15.979,z,6.726,.308,.341,walnut,0,0,-s*.474)
     if(fine)for(let i=0;i<6;i++){
       const x=i*1.54+.79,h=1.153+.076*x
       B(s*x,y+18.878-x*.656-h*.5,z,.133,h,.194,oak)
     }
   }
 }
 for(let i=0;i<3;i++)for(let s of S)candle(s*4.624,y+9.71,-23.56-i*15.121,7.23,.789)
 for(let s of S)for(let x of [1.37,8.981,11.234])B(s*x,y+.009,-43.57,.091,.016,48.74,ash)
 for(let t of rowT)for(let s of S){
   // The two chair banks leave the centre, side aisles and cross-passages clear.
   const z=-t,x=s*5.076
   B(x,y+.451,z,6.927,.134,.441,wine)
   if(fine)for(let j=0;j<11;j++){
    let u=x+(j-5)*.632
    B(u,y+.732,z+.213,.555,.589,.084,0x513041,0,.127)
    B(u,y+1.026,z+.25,.531,.031,.066,brass)
    B(u,y+.281,z,.034,.522,.34,iron)
   }else B(x,y+.723,z+.226,6.813,.61,.11,wine)
 }
 B(0,y+7.292,-66.313,28.249,15.84,.662,cream)
 pediment(k,0,y+14.137,-65.817,20,5.772,.416,oak,walnut)
 B(0,y+.32,-67.939,26.437,.64,7.511,oak)
 B(0,y+.618,-67.921,26.48,.123,7.521,brass)
 B(0,y+3.578,-65.698,14.68,6.032,.458,walnut)
 B(0,y+6.812,-65.574,14.831,.441,.755,oak)
 // A new sunburst composition stands in for the historic figurative mural.
 for(let i=0;i<40;i++){
   let point=(j,r)=>[r*cos(j*PI/40),y+7.188+r*sin(j*PI/40),-65.502]
   library(k).face(point(i,.179),point(i,6.76),point(i+1,6.76),point(i+1,.179),[0x925332,0xd69a52,0xb67938,0xa3653f][i%4])
 }
 for(let s of S){
   B(s*8.597,y+6.232,-65.72,2.782,11.315,.725,walnut)
   for(let i=0;i<13;i++){
    let x=s*(7.505+i*.18),h=7.118+1.705*cos(i*.493)
    cone(x,y+3.213,-65.253,.087,h,1,i%3?0xb9ad93:brass)
   }
   paint(12,s*11.657,y+7.127,-65.899,2.872,10.215,0,true)
 }
 for(let i=0;i<17;i++){
   const x=(i-8)*.836
   B(x,y+3.594,-65.434,.658,5.295,.132,oak)
   B(x,y+3.598,-65.346,.515,5.122,.073,0x492d21)
 }
 B(0,y+1.224,-64.773,1.075,1.339,.798,oak)
 B(0,y+1.916,-64.773,1.32,.111,.978,walnut,0,.146)
 B(0,y+1.31,-64.362,.876,.846,.037,wine)
 paint(16,0,y+1.394,-64.338,.327,.399,0,true)
 R(.327,y+1.96,-64.698,.133,y+2.279,-64.906,.019,iron)
 for(let s of S){
   B(6.536*s,y+.996,-64.828,1.446,.657,.683,walnut)
   B(6.536*s,y+1.358,-64.818,1.529,.106,.791,brass)
   for(let j=0;j<14;j++)cone(6.536*s+.589*cos(j*1.72),y+1.39,-64.818+.18*sin(j*1.719),.127,.307+.189*sin(j*2.16),.561,j%3?0x3d502c:0x763b51,6)
 }
}
})()
