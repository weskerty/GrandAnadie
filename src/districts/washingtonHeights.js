'use strict'
// Broadway 155th–181st and adjacent Washington Heights streets.
// Sources, measured limits and route conventions in research/washingtonHeights.md.
;(()=>{
const {max,min,floor,round,ceil,hypot,cos,sin,atan2,abs,sqrt,PI}=Math
const S=[-1,1],half=PI/2,Tau=PI*2
const L=window.Landmarks||={},cache=new WeakMap()
const sandstone=0xbc9367,terra=0xab7144,ochre=0xca9356,brick=0x8c513c,clay=0xa3563a,
  light=0xf3dba9,ivory=0xddd4c1,parchment=0xd6b18a,moss=0x48766e,patina=0x315c55,
  walnut=0x472a22,claret=0x7e2927,silk=0x641f24,plum=0x391623,coal=0x221c19,
  cast=0x282d2c,slate=0x45494a,brass=0xb58a4e,gold=0xd7a352,emery=0x88694e,
  limestone=0xccc0a9,ash=0xa69d8e,glass=0x243235,basalt=0x53504d,bronze=0x365046
// Non-replacement frontage work, identified by the last six digits of
// the BIN. Kept out of the shared site replacement registry deliberately.
const lots=new Set([
 62482,62483,62484,62485,62486,62487,62488,62489,62491,62492,62493,62495,62496,62497,62498,62499,62500,62501,
 62502,62504,62506,62508,62509,62510,62512,62513,62515,62516,62517,62518,62519,62520,62522,62526,62527,62528,
 62529,62530,62531,62533,62534,62535,62536,62537,62539,62540,62541,62542,62543,62544,62545,62546,62551,62563,
 62575,62576,62577,62578,62579,62580,62581,62582,62583,62584,62585,62586,62588,62589,62592,62593,62594,62595,
 62596,62598,62599,62600,62601,62602,62603,62604,62605,62606,62607,62608,62609,62610,62611,62612,62616,62617,
 62619,62620,62621,62622,62623,62624,62625,62626,62627,62633,62634,62635,62636,62637,62639,62640,62641,62642,
 62643,62644,62647,62653,62654,62660,62662,62676,62678,62679,62694,62699,62700,62703,62704,62713,62716,62717,
 62718,62730,62735,62743,62744,62746,62747,62765,62766,62782,62783,62784,62785,62786,62787,62788,62789,62790,
 62791,62797,62798,62822,62823,62824,62825,62826,62827,62828,62829,62830,62831,62832,62833,62834,62835,62837,
 62838,62839,62840,62841,62842,62843,62844,62845,62846,62847,62848,62849,62850,62852,62853,62854,62856,62857,
 62858,62859,62860,62861,62862,62864,62865,62867,62870,62871,62872,62873,62875,62876,62877,62878,62880,62881,
 62882,62883,62884,62885,62888,62889,62890,62893,62894,62895,62897,62900,62901,62902,62908,62910,62912,62913,
 62914,62915,62916,62917,62918,62919,62920,62921,62922,62923,62924,62925,62926,62927,62928,62929,62930,62931,
 62933,62934,62935,62936,62937,62938,62939,62940,62941,62942,62943,62944,62946,62947,62948,62949,62950,62951,
 62952,62953,62954,62957,62958,62984,62995,62996,62997,63013,63014,63018,63020,63021,63022,63023,63024,63031,
 63035,63036,63042,63043,63046,63047,63048,63056,63061,63062,63063,63066,63068,63071,63072,63073,63081,63086,
 63088,63089,63096,63097,63098,63099,63100,63119,63120,63122,63123,63124,63129,63130,63131,63132,63133,63134,
 63135,63136,63150,63151,63152,63153,63154,63155,63156,63157,63158,63159,63160,63161,63162,63163,63164,63165,
 63166,63167,63168,63169,63170,63173,63174,63175,63176,63177,63178,63179,63180,63181,63182,63183,63184,63194,
 63196,63197,63198,63199,63200,63201,63202,63203,63204,63205,63206,63207,63209,63218,63219,63220,63221,63222,
 63223,63224,63225,63226,63227,63228,63229,63230,63231,63232,63233,63234,63235,63238,63239,63247,63248,63251,
 63252,63253,63254,63255,63256,63257,63258,63259,63271,63272,63273,63274,63275,63276,63277,63279,63303,63304,
 63306,63308,63311,63312,63313,63314,63315,63316,63317,63319,63320,63321,63322,63323,63324,63325,63328,63329,
 63330,63332,63333,63334,63337,63338,63339,63340,63341,63342,63344,63345,63349,63350,63351,63354,63355,63356,
 63357,63358,63359,63360,63362,63364,63365,63366,63367,63368,63369,63370,63371,63372,63373,63374,63375,63376,
 63377,63378,63379,63380,63381,63382,63383,63385,63386,63391,63392,63393,63396,63397,63398,63407,63408,63415,
 63421,63422,63435,63442,63445,63449,63450,63452,63455,63456,63460,63463,63467,63468,63469,63474,63475,63480,
 63481,63485,63486,63491,63492,63495,63496,63499,63500,63501,63502,63504,63505,63506,63507,63510,63511,63512,
 63513,63514,63515,63516,63517,63518,63519,63520,63521,63522,63523,63524,63525,63531,63532,63533,63534,63535,
 63536,63537,63538,63539,63540,63541,63543,63546,63550,63551,63553,63554,63555,63558,63561,63566,63567,63568,
 63569,63570,63572,63573,64255,64257,64262,64271,64272,64312,76743,76745,79859,79867,79873,79880,79883,79885,
 79886,79890,79891,81835,81857,81858,81859,84191,84192,84193,84194,84315,84385,84387,84388,84539,84570,85381,
 85743,85868,87017,88667
])
// The skyline needs the roof solids and cones only. Defer the 1024px
// panel sheet until a street-level window or clay inset actually uses it.
function ornaments(k,phase,texture,raster){
 const T=k.T,geo=new T.PlaneGeometry(),mat=new T.Matrix4(),u=new T.Vector3()
 const rnd=k.rng(154624),panels=[]
 const sheet=texture(1024,1024,c=>{
   function item(x,y,w,h,fn){
     const g=geo.clone(),uv=g.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,(x+2+(w-4)*uv.getX(i))/1024,1-(y+2+(h-4)*(1-uv.getY(i)))/1024)
     panels.push(g)
     phase(function inset(){
       c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h)
       phase(function border(){c.restore();raster(c)})
     })
   }
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function line(x,y,X,Y,d,col){
    c.lineWidth=d;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   }
   function oval(x,y,w,h,col,a=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,Tau);c.fill()
   }
   function ring(x,y,r,d,col){c.lineWidth=d;c.strokeStyle=col;c.beginPath();c.arc(x,y,r,0,Tau);c.stroke()}
   function text(msg,x,y,width,f,col){
     c.textAlign='center';c.font=f;c.fillStyle=col;c.fillText(msg,x,y,width)
   }
   function grad(a,b,c1,w=256){
     let g=c.createLinearGradient(0,0,w,w*.24)
     g.addColorStop(0,a);g.addColorStop(.37,b);g.addColorStop(1,c1)
     return g
   }
   function relief(x,y,w,h,d,lit,shade){
     line(x,y,x+w,y,d,lit);line(x,y,x,y+h,d,lit);line(x+w,y,x+w,y+h,d,shade);line(x,y+h,x+w,y+h,d,shade)
   }
   function arch(cx,Y,r,d,color,cusps=false){
     c.beginPath()
     for(let i=0;i<=64;i++){
       let x=(i-32)/32
       const y=cusps?1.05-Math.abs(x)**1.59+.045*cos(x*8*PI):sqrt(max(0,1-x*x))
       c.lineTo(cx+x*r,Y-y*r)
     }
     c.strokeStyle=color;c.lineWidth=d;c.stroke()
   }
   const gild='#fbd895',honey='#bb7b3d',red='#834c2b',ink='#392017',linen='#fff3d1'
   function flower(x,y,r,bright,shadow){
     for(let i=0;i<12;i++){
       const a=i*Tau/12,m=x+cos(a)*r*.66,n=y+sin(a)*r*.66
       oval(m-1,n+1,r*.391,r*.172,shadow,a);oval(m,n-1,r*.327,r*.115,bright,a)
     }
     oval(x,y,r*.293,r*.293,shadow);oval(x,y-1,r*.173,r*.173,bright)
   }
   function grit(w,h,n){
    for(let first=0;first<n;first+=1280)phase(function wear(){
      for(let i=first;i<Math.min(n,first+1280);i++)rect(rnd()*w,rnd()*h,rnd()*4+.43,rnd()*3+.53,rnd()>.47?'#fbebc71a':'#180e081f')
      raster(c)
    })
   }
   // Incised fired-clay ziggurat and theatre ogee panels.
   for(let p=0;p<2;p++)item(p*256,0,256,440,(w,h)=>{
     const inside=p===1
     rect(0,0,w,h,inside?grad('#23141a','#612825','#1e161d'):grad('#825139','#ce9b68','#b77d4f'))
     for(let k=0;k<5;k++){
      const x=6+k*5
      relief(x,x,w-2*x,h-2*x,3,k%2?honey:gild,k%2?gild:red)
     }
     for(let y=33;y<h-39;y+=31)for(let x of [16,240])flower(x,y,11,gild,inside?ink:red)
     for(let i=0;i<6;i++){
       let a=39+i*8,r=128-a
       for(let s of S){
         const x=128+s*r
         line(x,410,x,180+i*2,6,ink);line(x-1,407,x-1,180+i*2,3,i%2?honey:gild)
       }
       arch(128,182+i*2,r,6,inside?ink:red,inside);arch(128,180+i*2,r,3,gild,inside)
     }
     for(let j=0;j<3;j++){
      const y=219+j*74
      for(let i=0;i<6;i++){
        let a=i*PI/3,t=a+PI/3
        line(128+cos(a)*43,y+sin(a)*41,128+cos(t)*43,y+sin(t)*41,5,red)
        line(128+cos(a)*43,y+sin(a)*41-1,128+cos(t)*43,y+sin(t)*41-1,2,gild)
      }
      flower(128,y,31,gild,ink);ring(128,y,23,2.5,honey)
     }
     for(let s of S)for(let j=0;j<5;j++){
       let x=128+s*(16+j*15),y=37+j*12
       rect(x-7,y,14,23,inside?honey:'#9f653d');relief(x-7,y,14,23,2,gild,ink)
       oval(x,y+12,4,6,gild)
     }
     flower(128,127,23,gild,red);grit(w,h,4200)
   })
   for(let p=0;p<2;p++)item(512+p*256,0,256,440,(w,h)=>{
     const cap=p===0
     if(cap){c.beginPath();c.arc(128,130,126,PI,Tau);c.lineTo(254,440);c.lineTo(2,440);c.closePath();c.clip()}
     const g=c.createLinearGradient(0,0,0,h)
     g.addColorStop(0,'#96a7ad');g.addColorStop(.45,'#455666');g.addColorStop(1,'#1d272a')
     rect(0,0,w,h,g)
     for(let j=0;j<6;j++){
       const x=j*w/6
       if(rnd()>.63)rect(x,0,42,112+146*rnd(),'#b8b5a681')
       rect(x,223+rnd()*69,43,240,'#0d161b73')
       for(let y=0;y<8;y++)rect(x+1,y*55,39,53,rnd()>.5?'#252b311e':'#eae7ca08')
     }
     for(let x=0;x<w;x+=43)line(x,cap?126:0,x,h,4,'#2d2721')
     for(let y=cap?128:0;y<h;y+=52)line(0,y,w,y,4,'#252521')
     const edge=cap?'#d9ccb4':'#bfb5a6'
     for(let x of [0,84,170,255])for(let j of [0,3])line(x+j,cap?128:0,x+j,h,j?5:9,j?edge:'#272218')
     if(cap){
       for(let a=0;a<PI;a+=PI/9)line(128,130,128+128*cos(a),130-128*sin(a),4,'#372a1c')
       for(let r of [43,91,125])arch(128,130,r,6,edge)
       line(0,131,w,131,8,edge)
     }
     line(0,284,w,284,7,edge);relief(4,4,247,430,8,edge,'#796c5d')
     grit(w,h,2000)
   })
   // Backlit porcelain marquee, lobby light and ornamental bands.
   item(0,440,640,114,(w,h)=>{
     rect(0,0,w,h,'#f4e6bc')
     for(let j=5;j<h;j+=12)line(0,j,w,j,1,'#a7905c99')
     text('UNITED  PALACE',320,87,597,'bold 83px Arial','#201b18')
   })
   item(640,440,384,114,(w,h)=>{
     rect(0,0,w,h,'#24211e');relief(5,4,w-10,h-8,3,gild,honey)
     text('U N I T E D   P A L A C E',192,52,347,'bold 27px Georgia',linen)
     text('W A S H I N G T O N   H E I G H T S',192,85,322,'17px Georgia',gild)
   })
   for(let n=0;n<2;n++)item(n*512,554,512,92,(w,h)=>{
     let l=n?'#efe3c6':gild,s=n?'#786451':ink
     rect(0,0,w,h,n?'#b7a68b':'#8f461d')
     for(let y of [4,12,77,86]){
       line(0,y,w,y,3.6,l);line(0,y+4,w,y+4,3,s)
     }
     for(let i=0;i<8;i++){
       let x=32+i*64
       ring(x,45,27,4,s);ring(x,44,25,3,l)
       flower(x,45,21,l,s)
       for(let j of [23,65])oval(x-32,j,7,6,l)
     }
     grit(w,h,2500)
   })
   item(0,646,512,79,(w,h)=>{
     rect(0,0,w,h,'#bbae95')
     for(let x of [255,257])text('THE   HISPANIC   SOCIETY   OF   AMERICA',x,x===255?48:50,492,'bold 24px Georgia',x===255?'#f8efdc':'#61523c')
     grit(w,h,2300)
   })
   item(512,646,512,79,(w,h)=>{
     rect(0,0,w,h,grad('#27151a','#46261c','#211c1b'))
     text('L I V E   •   O N   S T A G E',256,54,485,'bold 39px Georgia',gild)
   })
   for(let i=0;i<4;i++)item(256*i,725,256,299,(w,h)=>{
    if(i===0){
      rect(0,0,w,h,grad('#2c171f','#73372d','#321722'))
      for(let n=0;n<4;n++)relief(5+4*n,5+4*n,w-10-8*n,h-10-8*n,2,n%2?gild:honey,n%2?honey:gild)
      for(let a=0;a<40;a++){
        const f=Tau*a/40
        line(128+cos(f)*39,111+sin(f)*39,128+cos(f)*87,111+sin(f)*81,2,gild)
      }
      flower(128,111,49,gild,ink)
      text('PALACE',128,222,195,'bold 43px Georgia',linen)
      text('L I V E    M U S I C',128,259,182,'bold 19px Georgia',gild)
    }else{
      // Original painted landscape studies, independent of the collection.
      const pal=[['#d8d7ba','#aebec5','#75808e','#736657','#464b33'],['#cc9363','#e0bf89','#9a694c','#794f35','#382a25'],['#8b96a0','#c6c3ac','#656b6d','#4d4635','#322b27']][i-1]
      rect(0,0,w,h,pal[0])
      for(let j=0;j<4;j++)for(let x=-5;x<w;x+=3){
        const y=66+j*51+27*cos(x*.018+j+i)+9*sin(x*.056-j)-6*rnd()
        rect(x,y,5,h-y,pal[j+1])
      }
      for(let j=0;j<17;j++){
        const x=38+rnd()*151,y=154+rnd()*37
        rect(x,y,21,24,'#d8b38c');rect(x+3,y+5,16,11,'#d6cbac')
        rect(x+4,y+7,4,5,pal[3]);rect(x+8,y+3,14,4,'#9d5837')
      }
      for(let j=0;j<16;j++){
        let x=rnd()*245,y=201+rnd()*49
        oval(x,y,8+rnd()*12,16+rnd()*42,j%3===0?pal[3]:pal[4],rnd()*.26)
      }
      grit(w,h,12800)
      phase(function frame(){
        for(let j=0;j<6;j++)relief(2+j*3,2+j*3,w-4-j*6,h-4-j*6,4,j%2?gild:honey,j%2?red:ink)
      })
    }
   })
 },true)
 const decor=new T.MeshStandardMaterial({map:sheet,roughness:.73,side:T.DoubleSide,alphaTest:.45})
 const shade=new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide,alphaTest:.45})
 const glazed=new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide,alphaTest:.45,color:0xb39375})
 for(const m of [shade,glazed])m.userData.noShadow=true
 return function panel(i,x,y,z,w,h,type=0,a=0){
   mat.makeRotationY(a);mat.scale(u.set(w,h,1));mat.setPosition(x,y,z)
   k.add(panels[i],type===1?shade:type===2?glazed:decor,mat)
 }
}
function kit(k){
 const owner=k.shared||k
 if(cache.has(owner))return cache.get(owner)
 const T=k.T,mat=new T.Matrix4()
 const amber=new T.MeshBasicMaterial({color:0xffd994})
 const lit=new T.MeshBasicMaterial({color:0xffedb9})
 amber.userData.noShadow=lit.userData.noShadow=true
 // A synchronous survey front can arrive while a landmark is painting.
 function panel(...args){
   if(!k.shared.heightsArt)k.sharedSheets('heightsArt',ornaments,()=>{},false)
   k.shared.heightsArt(...args)
 }
 const cones=new Map()
 const cone=(x,y,z,r,h,t,m,n=12)=>{
    const code=n+'/'+t
    if(!cones.has(code))cones.set(code,new T.CylinderGeometry(t,1,1,n))
    k.add(cones.get(code),m,mat.makeScale(r,h,r).setPosition(x,y+.5*h,z),Tau*r,h)
 }
 const lib={panel,lit,amber,cone}
 cache.set(owner,lib)
 return lib
}
function frontage(k,lod,draw){
 if(lod>1||k.shared.heightsArt)return draw()
 return k.sharedSheets('heightsArt',ornaments,draw)
}


// Enhancement layer only. Entry thresholds, transoms, stairs and shop doors are
// inherited from the actual lot, with their original heights on sloping streets.
const blades=new Map([[63510,0],[62926,1],[63495,2],[62922,3],[84192,4]])
function signs(k){
 const lib=kit(k)
 if(lib.blade)return lib.blade
 const T=k.T
 lib.blade=['MANOLO','ALEGRÍA','HAVANA','FRUTERA','FIVE FLIES'].map((t,i)=>{
   const map=k.tex(256,148,c=>{
    c.fillStyle=['#6e2722','#712640','#19615e','#465b25','#283538'][i];c.fillRect(0,0,256,148)
    c.strokeStyle=c.fillStyle='#f6dba3';c.lineWidth=5;c.strokeRect(5,5,246,138)
    c.textAlign='center';c.font='bold 43px Georgia';c.fillText(t,128,76,222)
    c.font='22px Georgia';c.fillText(['T A P A S','D O M I N I C A N A','H E I G H T','EL BUEN CAMINO','C O F F E E'][i],128,111,200)
   })
   return new T.MeshStandardMaterial({map})
 })
 return lib.blade
}
window.WashingtonHeights=function(k,b){
 if(b.w<4.24||b.upperOnly||!lots.has(+b.id-1e6))return
 const B=k.box,{panel}=kit(k),id=+b.id-1e6,{seed,w,h,ground:g,address='',style=''}=b
 const n=window.CityBays(b.type,w,seed),d=w/n,nf=max(1,b.floors-1),f=(h-g)/nf
 const row=b.type===2&&w<9.2,rough=/Rough/.test(b.mat),rom=/Romanesque/.test(style)
 const river=/Riverside/.test(address),med=/Medieval|Gothic/.test(style)
 const tone=window.CityStyle?.trim(b.id,window.CityStyle?.lookup(b.id),b.variant)
 const body=window.CityPalette[b.variant]||brick
 const motif=rom?(rough?0:1):river?(med?2:3):seed%8
 const trim=tone||(row?(rom?0x945f46:0xb89077):[0xbfae94,0x9e6e53,0xbaa386,0xcebea5,0xc69b76,0xb89c7f,0x887868,0xb9ac97][motif])
 const deep=rom?0x64402f:[slate,walnut,0x545448,0x67503d,bronze][seed%5]
 k.front(b,()=>{
   if(b.room){
    const p=b.room,H=max(2.89,p.head+p.y-b.base+.13),sign=blades.get(id)
    if(sign!==undefined){
      // The portal already has a projecting sign. The second identity
      // belongs inside the right reveal, legible when entering on foot.
      const X=p.offset+p.w*.5-.145,Y=p.y-b.base+1.97
      B(X,Y,-1.81,.118,.731,1.292,brass)
      k.plane(X-.065,Y,-1.81,1.249,.688,signs(k)[sign],-half)
      if(!k.eco)for(let j=0;j<3;j++)panel(11+j,p.offset-p.w*.5+.15,p.y-b.base+2.17,-1.61-1.71*j,1.12,.83,2,half)
    }else if(/CAFE|PIZZA|RESTAUR|COFFEE|DELI|BARBER|BAKER|GRILL|SALON|SUPERM/.test(p.label)){
      const x=p.offset+.35*p.w
      B(x,H+.34,.64,.046,.05,1.29,cast)
      for(let i=0;i<5;i++)B(x,H-.027,.395+i*.178,.066,.674,.178,
        i%2?ivory:[brick,moss,0x3b6292,0x962e28][seed%4])
    }
   }
   if(f<1.42||h<g+1.73){
     B(0,h-.214,.26,w,.122,.19,trim)
     return
   }
   const y=g+.138
   B(0,y,.292,w-.07,.137,.234,trim)
   if(row){
     const door=(seed%2?1:-1)*(w-d)*.5
     if(!b.room&&g>3.3){
       B(door,g-.284,.313,min(d-.02,1.84),.162,.242,trim)
       for(let s of S){
         let x=door+s*min(d/2-.16,.784)
         B(x,g-.52,.314,.159,.372,.195,trim)
         B(x,g-.384,.398,.193,.112,.128,deep)
       }
     }
     for(let s of S){
       const x=s*(w*.5-.136)
       B(x,.5*(g+h)-.12,.299,.188,h-g-.28,.18,rom?trim:body)
       for(let j=0;j<nf;j++)B(x,g+f*j+.203,.36,.24,.312,.19,trim)
     }
     if(rom){
       // Alternating rusticated south row and smoother opposite row.
       const H=g+f*(nf-1)+f*.804
       for(let i=0;i<n;i++){
         const x=d*(i+.5)-w*.5,r=min(.759,d*.445)
         for(let j=0;j<5;j++){
           const a=PI*(j+.5)/5
           B(x+r*cos(a),H+.375*sin(a),.369,.61*hypot(r*sin(a),.375*cos(a)),.203,.245,
             j===2&&rough?0xb59e87:trim,0,0,atan2(-.375*cos(a),r*sin(a)))
         }
         if(i&&nf>1){
           B(x-.5*d,H-f*.41,.317,.172,f*.846,.228,trim)
           B(x-.5*d,H-.066,.393,.263,.152,.173,trim)
         }
       }
     }else for(let i=0;i<n;i++)B(d*(i+.5)-w*.5,g+.275,.329,.278,.211,.126,trim,0,0,.785)
   }else{
     // End bays and the stringcourse distinguish the upper attic, without
     // covering fire escape platforms or cutting across opening heads.
     const p=n>3?w*.5-d:w*.5-.21
     if(nf>1){
       const H=h-f+.13
       if(motif!==4)B(0,H,.31,w-.082,.151,.272,trim)
       if(motif%3===0||river)B(0,H-.131,.308,w-.06,.057,.233,deep)
       if(nf>=4&&motif%2)B(0,g+f+.201,.273,w-.083,.081,.19,trim)
     }
     for(let s of S){
       const x=s*p,opp=motif===7
       if(med||river||motif===1||opp){
         const ht=h-y-.46
         B(x,y+.5*ht,.288,.18,ht,.164,opp?trim:body)
         B(x,h-.55,.342,.34,.366,.26,trim)
         if(!k.eco&&med){
           B(x,h-.292,.313,.354,.695,.304,trim)
           B(x,h+.007,.358,.465,.146,.397,deep)
         }
       }
       if(n>=3)for(let j=1;j<min(nf,k.eco?3:5);j++){
         if(j%2===1||med||river){
           const Y=g+f*j+.157
           B(x,Y,.377,.366,.323,.157,trim)
           B(x,Y,.462,.178,.178,.05,med?deep:body,0,0,.785)
         }
       }
     }
     if(!k.eco&&n>=4&&(river||motif===3||motif===4)){
       for(let i=0;i<n;i+=max(1,ceil(n/12))){
         const X=d*(i+.5)-w*.5
         B(X,y+.096,.337,.631,.264,.215,trim)
         B(X,y+.092,.455,.453,.154,.036,deep)
       }
     }
   }
   if(!b.skipCrown){
     const ht=row?.23:.32
     B(0,h-.25,.319,w-.043,.093,.306,deep)
     const count=min(11,max(1,round(w/4.88)))
     if(rom||river||med||motif<4)for(let i=0;i<count;i++)
       panel(rom&&!rough||motif===1?6:7,(i+.5)*w/count-w*.5,h-.412,.477,w/count-.02,ht)
   }
 })
}
window.WashingtonHeights.bins=Array.from(lots,v=>String(v+1e6))

// Wall, staircase and interior all share a single surveyed frame. Broadway
// runs obliquely to the theatre, hence the second, rotated door coordinate.
const doorX=-21.97,doorZ=22.52,axis=-1.29546,c=cos(axis),s=sin(axis),base=61.8
const broad=z=>doorX+(z-doorZ)*c/-s
function palaceFloor(x,z){
 if(z< -20.37||z>30.9||x>19.28||x< -36.3)return null
 const u=(x-doorX)*c-(z-doorZ)*s,v=(x-doorX)*s+(z-doorZ)*c
 if(abs(abs(u)-3)<1.52&&v>0&&v<=1.65)return base-(5-floor((1.65-v)/.33))*(u<0?.158:.137)
 return v<=0?base:null
}
function palaceBlock(x,z){
 if(z< -30.96||z>31.33||x>19.84||x< -36.32)return false
 const u=(x-doorX)*c-(z-doorZ)*s,v=(x-doorX)*s+(z-doorZ)*c
 if(v>.34)return v<1.29&&abs(u)<1.31
 if(v>-.38)return abs(abs(u)-3)>1.229
 if(z>30.61||x>19.05)return true
 if(z>=16.24)return false
 if(z>=15.51)return abs(x)>1.87&&abs(abs(x)-9.13)>1.023
 if(abs(x)>17.41||z< -20.14)return true
 if(abs(x)>1.41&&abs(x)<8.29||abs(x)>9.94&&abs(x)<15.58)
  for(let i=0;i<24;i++)if(i!==11&&i!==19&&abs(z+16.87-i*1.188)<.544)return true
 return false
}
L.unitedPalace={label:'United Palace',bins:['1063557'],ignoreBins:[1063557],lon:-73.93786702,lat:40.84645748,north:29,absoluteY:true,w:76,depth:67,h:90,nearRange:128,midRange:520,walk:palaceFloor,block:palaceBlock,
 phased:true,phaseMid:true,build(k,b,lod=0){
   frontage(k,lod,()=>k.group(b.x,0,b.z,b.ry,()=>palace(k,lod)))
 }}

function arch(B,x,y,z,r,h,d,t,m,n=12,ogee=false){
 let X=x-r,Y=y
 for(let i=1;i<=n;i++){
   const a=PI*i/n,v=-cos(a),u=x+v*r
   const w=y+h*(ogee?1-abs(v)**1.6+.045*cos(v*PI*8):sin(a))
   B((X+u)*.5,(Y+w)*.5,z,hypot(X-u,Y-w)+.056,t,d,m,0,0,atan2(w-Y,u-X))
   X=u;Y=w
 }
}


function vents(k,x,y,z,w,d,near){
 const B=k.box,{cone}=kit(k)
 const length=min(d*.61,18)
 B(x+w*.17,y+.204,z,w*.077,.394,length,ash)
 B(x+w*.17,y+.435,z,w*.083,.112,length+.233,limestone)
 for(let s of S){
   const X=x+.216*w+s*1.007,Z=z+length*.358
   B(X,y+.831,Z,1.94,1.377,2.12,basalt)
   if(near){
     cone(X,y+1.503,Z,.788,.082,1,cast)
     for(let i=-3;i<=3;i++)B(X,y+1.594,Z+i*.203,1.381,.035,.037,ash)
   }
   B(x-w*.28,y+.218,z+s*length*.369,1.024,.383,1.293,ash)
   B(x-w*.28,y+.421,z+s*length*.369,1.117,.098,1.379,slate)
 }
 for(let s of S)B(x+s*w*.491,y+.204,z,.215,.406,d,basalt)
 if(near)for(let j=-6;j<=6;j++)B(x,y+.009,z+d*.075*j,w-.093,.014,.041,0x454648)
}
function plate(k,x,z,X,Z,w,y,m,under=false){
 // Right triangle filling the tapered Broadway end of a horizontal cap.
 const g=new k.T.BufferGeometry()
 g.setAttribute('position',new k.T.Float32BufferAttribute([x,y,z,X,y,Z,w,y,z],3))
 g.setAttribute('uv',new k.T.Float32BufferAttribute([0,0,X-x,Z-z,w-x,0],2))
 g.setIndex(((Z-z)*(w-x)>0)!==under?[0,1,2]:[0,2,1])
 g.computeVertexNormals();k.add(g,m);g.dispose()
}
function palace(k,lod){
 const B=k.box,R=k.rod,near=!lod,fine=near&&!k.eco,far=lod>1
 const {panel,lit,amber,cone}=kit(k)
 const wall=(x,z,w,a,top,col=brick)=>k.group(x,0,z,a,()=>{
   B(0,(58+top)*.5,-.272,w,top-58,.544,near&&col===brick?k.finish('redbrick'):col)
   if(!far){
     B(0,top-.803,.024,w,.474,.179,terra)
     B(0,top-.28,.063,w,.214,.39,sandstone)
     B(0,top,.098,w+.047,.13,.576,patina)
   }
 })
 B(0,79.78,0,39.31,.44,62.24,slate)
 B(0,85.9,-24.83,36.22,2.23,12.17,slate)
 B(0,82.31,-24.83,36.02,5.38,11.94,0x925844)
 for(let j=-3;j<=3;j++){
   B(j*5.48,83.14,-18.81,.57,6.96,.39,terra)
   if(!far)B(j*5.48,83.16,-30.9,.49,6.8,.367,sandstone)
 }
 B(-4,80.31,-4.17,13,.86,19,basalt)
 for(let x of [-12.5,10.2,14])B(x,80.6,-10.89,2.64,1.3,3.94,ash)
 B(14.55,80.39,23.52,4,.91,4.15,basalt)
 cone(15,80,-21.2,2.45,2.43,.54,moss)
 cone(15,82.43,-21.2,1.33,.69,.12,patina)
 const end=22.52-8.7*-s,len=(end+31.12)/-s
 const left=broad(-31.12),seam=broad(end)
 plate(k,left,-31.12,seam,end,seam,71.61,basalt)
 B((seam-19.65)*.5,71.38,(end-31.12)*.5,-19.65-seam,.46,end+31.12,basalt)
 plate(k,seam,end,-19.59,31.18,-19.59,80,slate)
 wall(-19.58,(end-31.12)*.5,end+31.12,-half,80)
 wall((seam-19.61)*.5,end,-19.61-seam,PI,80,clay)
 wall((19.65+left)*.5,-31.05,19.65-left,PI,71.61)
 wall(0,-30.77,39.25,PI,80)
 wall(19.61,0,62.26,half,80)
 wall(.034,31.095,39.27,0,80)
 wall((left+seam)*.5,(end-31.12)*.5,len,axis,71.61,0xa75f3f)
 if(far){
   wall(doorX,doorZ,17.44,axis,80,terra)
   k.group(doorX,0,doorZ,axis,()=>B(0,66.68,1.42,16.9,1.53,3.4,light))
   return
 }
 vents(k,0,80.011,0,37,42,near)
 // Long side elevations and service entrance on W 176 St
 function flanks(x,z,w,a,n,top,loading=false){
   k.group(x,0,z,a,()=>{
    B(0,64.104,.07,w,.525,.236,sandstone)
    B(0,64.521,.12,w,.14,.363,parchment)
    B(0,top-2.643,.061,w,.185,.263,ochre)
    B(0,60.74,.084,w,.81,.214,emery)
    for(let i=0;i<n;i++){
     let dx=(i+.5)*w/n-w*.5,r=.58*w/n
     B(dx+w/n*.46,(top+61.26)*.5,.15,.398,top-61.76,.34,terra)
     B(dx+w/n*.46,top-1.786,.214,.675,1.03,.373,sandstone)
     if(i%4!==1)panel(3,dx,66.804,.046,r,2.633)
     if(i%3||loading)panel(3,dx,top-5.11,.044,r*.74,2.45)
     if(near){
       B(dx,65.41,.146,r+.3,.16,.357,limestone)
       for(let s of S)B(dx+s*r*.5,66.834,.088,.12,2.766,.254,sandstone)
       if(i%4===1||loading&&i===3){
        B(dx,62.194,.17,r+.47,3.62,.22,cast)
        for(let m=1;m<=7;m++)B(dx,60.47+.46*m,.288,r+.38,.057,.044,slate)
       }
     }
    }
   })
 }
 flanks(19.61,0,62.22,half,15,80)
 flanks(-.05,-31.073,39.1,PI,9,80,true)
 flanks(7.815,31.108,23.55,0,6,80)
 // Broad lower street arcade along Broadway. Fitted glazed bays and transoms.
 k.group((left+seam)*.5,0,(end-31.12)*.5,axis,()=>{
   B(0,64.83,.029,len,.52,.396,sandstone)
   B(0,65.203,.151,len,.16,.423,parchment)
   B(0,60.736,.064,len,.58,.24,emery)
   const d=len/11
   for(let i=0;i<11;i++){
     let x=(i-5)*d
     panel(3,x,67.58,.093,d-.821,2.94)
     B(x,66.016,.176,d-.65,.196,.46,sandstone)
     B(x,62.77,.096,d-.459,3.48,.25,glass)
     B(x+d*.5-.11,62.68,.165,.342,4.18,.343,terra)
     if(!near)continue
     const mat=[claret,0x345449,cast,0x836049][floor(i/2)%4]
     B(x,64.198,.425,d-.12,.129,1.065,mat,0,.227)
     B(x,63.965,.928,d-.11,.251,.075,mat)
     for(let u of [-1,0,1])B(x+u*(d-.61)*.325,62.42,.246,.065,3.29,.069,brass)
     B(x,63.439,.227,d-.464,.065,.107,brass)
     B(x,61.194,.256,d-.413,.347,.138,walnut)
     B(x,69.129,.119,d-.587,.208,.314,terra)
     if(i%2===1)panel(10,x-.26*d,62.265,.276,.683,1.3)
   }
 })
 // Stepped 1920s glazed architectural terra cotta. Broad fluted piers
 // interleave with thinner, repeated high-relief panels.
 function crown(w,h){
   const d=w/5
   B(0,73.76,.072,w,12.44,.176,terra)
   for(let i=-2;i<=2;i++){
    const X=i*d,Y=i===0?73.55:73.06
    panel(0,X,Y,.297,d-.52,i===0?9.27:8.66)
    B(X,Y-4.62,.243,d-.25,.441,.547,ochre)
    if(near)for(let s of S){
     B(X+s*(d*.5-.305),Y,.33,.124,9.38,.217,parchment)
     B(X+s*.695,Y-4.907,.431,.342,.615,.338,sandstone)
    }
   }
   for(let i=0;i<6;i++){
     const X=(i-2.5)*d,z=i===0||i===5?.568:.426
     B(X,73.297,.16,.616,12.832,z+.359,ochre)
     B(X,78.546,.323,.89,.659,z+.247,terra)
     B(X,79.051,.325,1.054,.305,z+.345,sandstone)
     B(X,79.534,.343,.787,.689,z+.21,parchment)
     if(near){
       B(X,68.453,.322,.915,.437,z+.391,terra)
       B(X,68.149,.374,1.051,.192,z+.482,parchment)
       for(let j=-1;j<=1;j++)B(X+.197*j,73.456,.4+z*.5,.101,9.484,.133,j?parchment:sandstone)
       for(let s of S)B(X+s*.227,79.744,.425,.243,.674,.549,sandstone)
     }
   }
   B(0,h-.37,.475,w+.175,.271,.728,parchment)
   B(0,h-.144,.51,w+.354,.148,.916,patina)
   for(let i=-1;i<=1;i++)panel(6,i*w/3,67.851,.784,w/3,.615)
 }
 function marquee(w,d){
   B(0,66.464,d*.48,w,1.495,d*1.072,walnut)
   const front=d*1.016
   for(let u of S){
     B(0,66.467+u*.701,d*.489,w+.267,.114,d*1.157,brass)
     B(0,66.467+u*.529,d*.51,w+.112,.105,d*1.066,claret)
     panel(4,u*w*.5+u*.008,66.464,d*.488,d*.983,.873,1,u*half)
     if(near){
       for(let i=0;i<39;i++)B((i-19)*(w-.25)/38,66.467+u*.531,front+.061,.092,.083,.063,amber)
       B(0,65.689,d*.516+u*.521,w-.4,.059,.095,amber)
       B(u*(w*.5-.309),67.249,d*.979,.167,.291,.167,brass)
       R(u*(w*.5-.303),67.239,d*.962,u*(w*.48-.312),69.333,.151,.047,brass,5)
     }
   }
   panel(4,0,66.467,front+.018,w-.29,.929,1)
 }
 k.group(-11.795,0,31.116,0,()=>{
   crown(15.239,80)
   marquee(14.55,2.56)
   B(0,63.507,.054,15.24,4.511,.514,sandstone)
   for(let j=-2;j<=2;j++){
    B(j*2.893,63.148,.394,2.455,3.183,.282,walnut)
    if(near)for(let m of S){
      B(j*2.893+m*.579,63.32,.546,1.073,2.481,.076,glass)
      B(j*2.893+m*.229,62.73,.624,.057,.616,.054,brass)
    }
   }
   panel(9,0,65.183,.478,12.729,.716,1)
 })
 k.group(doorX,0,doorZ,axis,()=>{
   B(0,72.106,-.241,17.479,15.810,.489,terra)
   B(0,60.403,-.225,17.482,2.777,.463,emery)
   crown(17.079,80)
   marquee(16.58,3.31)
   for(let u of S){
     B(u*6.599,63.107,-.117,4.365,2.869,.388,walnut)
     B(u*1.047,63.107,-.145,.931,2.831,.368,walnut)
     for(let i=0;i<5;i++){
      const length=1.65-.33*i,step=base-(5-i)*(u<0?.158:.137)
      B(u*3,step-.432,length*.5,3.033,.864,length,ash)
      B(u*3,step-.041,length-.025,3.066,.082,.053,limestone)
     }
     if(!near){B(u*3,63.056,-.116,2.953,2.743,.28,glass);continue}
     for(let x of [1.573,4.431,6.627,8.406]){
       B(u*x,63.09,.061,.191,3.192,.434,sandstone)
       B(u*x,64.517,.121,.339,.295,.607,brass)
     }
     for(let x of [5.49,7.505]){
       B(u*x,63.046,.123,1.39,2.45,.175,brass)
       panel(10,u*x,63.046,.226,1.25,2.302,1)
     }
     B(u*3,64.479,.173,2.79,.253,.482,brass)
     // Open brass doors swing back into the vestibule
     for(let t of S){
       const X=u*3+t*1.354
       B(X,63.067,-.718,.104,2.551,1.325,walnut)
       B(X-t*.067,63.157,-.697,.038,1.726,1.087,glass)
       B(X-t*.127,62.874,-1.134,.048,.672,.059,brass)
     }
   }
   B(0,63.042,.293,2.371,3.291,1.548,emery)
   B(0,62.139,.633,2.287,1.124,1.078,walnut)
   B(0,63.436,.829,2.292,1.316,.691,glass)
   B(0,62.733,.821,2.44,.126,.999,brass)
   if(near){
     panel(6,0,62.204,1.194,2.191,.512)
     arch(B,0,63.116,1.24,.271,.238,.068,.044,brass,9)
     for(let x of [-.27,.27])B(x,62.97,1.24,.048,.33,.062,brass)
   }
   for(let x of [-1.116,-.564,.564,1.116])B(x,63.371,1.178,.065,1.311,.102,brass)
   panel(5,0,64.257,1.149,2.463,.553,1)
   B(0,65.071,.216,16.695,.954,.589,claret)
   panel(9,0,65.112,.525,10.414,.732,1)
 })
 if(near)palaceInside(k,fine)
}


function palaceInside(k,fine){
 const B=k.box,R=k.rod,P=k.plane,{panel,cone,lit,amber}=kit(k)
 const lib=kit(k),T=k.T
 if(!lib.carpet){
   const map=k.tex(256,256,(c,w,h)=>{
     c.fillStyle='#8a2323';c.fillRect(0,0,w,h)
     for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
       const x=i*64,y=j*64
       c.save();c.translate(x,y);c.rotate(PI/4)
       c.lineWidth=3;c.strokeStyle='#612121';c.strokeRect(-22,-22,44,44)
       c.lineWidth=1;c.strokeStyle='#ce863b';c.strokeRect(-20,-20,40,40)
       for(let m=0;m<8;m++){
        c.rotate(PI/4);c.fillStyle='#ad5235';c.beginPath()
        c.ellipse(0,9,2.7,7,0,0,Tau);c.fill()
       }
       c.restore()
     }
   })
   map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(.39,.39)
   lib.carpet=new T.MeshStandardMaterial({map,roughness:1})
 }
 B(-.102,61.669,22.94,38.983,.262,16.43,lib.carpet)
 plate(k,broad(14.725),14.725,-19.593,31.141,-19.593,base,lib.carpet)
 B(0,61.711,-2.822,36.56,.178,35.662,lib.carpet)
 B(0,72.241,23.067,39,.51,15.815,0x78472d)
 plate(k,broad(14.72),14.72,-19.51,31.03,-19.51,67.292,walnut,true)
 B(0,70.701,30.855,39.32,18,.37,0x713720)
 B(19.276,70.7,23.323,.384,18,15.868,0x713720)
 // Ticket lobby, door bank, floor-to-ceiling mirrored panels and chandeliers.
 function pendant(x,y,z,d){
   const Y=y-1.573
   R(x,y+.27,z,x,Y,z,.048,brass,6)
   cone(x,Y-.326,z,.361*d,.461,d*1.48,brass)
   cone(x,Y-.342,z,.312*d,.418,d*1.503,amber)
   cone(x,Y-.573,z,.123*d,.243,1.645,lit)
   for(let i=0;i<8;i++){
     const a=i*PI*.25,X=x+.677*cos(a)*d,Z=z+.677*sin(a)*d
     R(x,Y-.205,z,X,Y-.021,Z,.029,brass,4)
     B(X,Y+.061,Z,.092,.302,.092,amber)
     if(fine)B(X,Y-.247,Z,.049,.195,.049,brass)
   }
 }
 for(let i=-3;i<=3;i++){
   const x=i*5.478
   B(x,71.86,23.05,.361,.775,15.77,brass)
   if(i%2===0)pendant(x,71.545,23.11,1.267)
   for(let j=0;j<3;j++){
     const X=x+j*1.78-1.78
     if(j!==1)panel(0,X,65.628,30.493,1.514,5.84,2,PI)
     if(j===1)panel(10,X+.911,63.309,30.386,.873,1.59,1,PI)
   }
   B(x,66.295,30.501,.332,9.238,.398,brass)
   B(x,62.463,30.283,.632,1.292,.631,sandstone)
   B(x,69.46,30.321,.896,.461,.733,brass)
   panel(6,x,69.973,30.241,5.476,.661,1,PI)
   if(i<3){
    arch(B,x+2.739,68.756,30.219,2.647,1.765,.418,.193,brass,12,true)
    B(x+2.739,70.934,30.269,5.492,.083,.094,amber)
   }
 }
 for(let j=0;j<5;j++)panel(j%2,19.04,66.612,17.771+j*2.885,2.47,8.389,2,-half)
 for(let z of [16.744,20.531,25.646,29.429]){
   B(0,71.464,z,37.332,.521,.347,walnut)
   B(0,71.111,z,37.338,.171,.461,brass)
   B(0,71.041,z,37.292,.069,.115,amber)
 }
 B(0,73.864,15.935,38.87,11.513,.924,plum)
 for(let s of S){
   B(s*5.058,65.14,15.881,5.943,6.677,.492,silk)
   B(s*14.981,65.14,15.882,9.335,6.677,.492,silk)
   panel(1,s*5.07,65.126,16.168,5.24,6.156,2)
   panel(1,s*13.874,65.126,16.169,5.762,6.156,2)
   for(let x of [2.186,7.886,10.441,17.175]){
     B(s*x,65.76,16.166,.375,7.921,.684,brass)
     B(s*x,62.463,16.326,.593,1.318,.752,walnut)
     B(s*x,67.786,16.388,.85,.451,.755,gold)
     B(s*x,64.212,16.6,.126,.872,.193,amber)
   }
   B(s*9.14,67.079,15.875,2.574,2.224,.59,walnut)
   arch(B,s*9.14,64.877,16.271,1.195,.96,.537,.207,gold)
 }
 B(0,67.924,15.917,4.451,1.019,.612,walnut)
 arch(B,0,65.318,16.268,2.135,1.957,.552,.349,gold,18,true)
 panel(5,0,68.313,16.517,6.338,1.159,1)
 for(let i=-2;i<=2;i++)panel(6,7.218*i,69.415,16.486,7.212,.899,1)

 // Aisles run continuously through the staggered raked seating banks.
 B(0,79.136,-2.885,36.372,.518,37.191,0x492229)
 for(let s of S){
   B(s*18.238,70.498,-2.555,.396,17.41,37.402,plum)
   B(s*1.026,61.812,-2.551,.086,.016,36.193,brass)
   B(s*9.108,61.812,-2.551,.077,.016,36.196,brass)
   B(s*17.378,68.413,-2.515,1.973,.948,36.514,0x67291b)
   B(s*17.214,68.859,-2.515,2.196,.167,36.514,gold)
   B(s*17.217,67.979,-2.515,2.191,.127,36.514,brass)
   for(let j=0;j<7;j++){
     const z=-17.723+j*5.117
     panel(1,s*18.017,73.686,z,4.148,8.159,1,-s*half)
     panel(0,s*18.017,64.821,z,4.14,5.532,2,-s*half)
     panel(6,s*16.372,68.376,z,5.111,.741,1,-s*half)
     const Z=z+2.515
     B(s*17.619,70.599,Z,.637,17.317,.585,brass)
     for(let y of [63.07,67.225,69.503,76.556]){
       B(s*17.532,y,Z,.974,.536,.983,brass)
       B(s*17.184,y+.337,Z,.573,.137,.641,gold)
     }
     B(s*17.118,73.253,Z,.226,5.718,.102,amber)
     B(s*17.03,65.263,Z,.211,.854,.225,lit)
     if(j<6){
      B(0,78.472,Z,35.907,.661,.824,0x8a4a2b)
      B(0,78.118,Z,34.973,.149,.497,brass)
      B(0,78.022,Z,34.973,.057,.064,amber)
     }
   }
   for(let i=0;i<24;i++)if(i!==11&&i!==19){
     const z=-16.87+i*1.188
     for(let side=0;side<2;side++){
       let n=side?9:11,start=side?10.114:1.55
       const length=n*.602
       B(s*(start+length*.5),62.049,z,length,.455,.497,0x501820)
       if(k.eco)B(s*(start+length*.5),62.493,z+.161,length,.55,.154,silk,-0,-.087)
       else for(let j=0;j<n;j++){
         const x=s*(start+(.5+j)*.602)
         B(x,62.445,z+.156,.561,.707,.17,(j+i)%9===2?0x8b2f2f:silk,0,.108)
         B(x+s*.291,62.316,z,.057,.158,.461,0x411d1b)
       }
     }
   }
 }
 for(let j=-1;j<=1;j++)pendant(j*7.961,78.71,-4.41,1.78)
 B(0,68.011,11.56,35.023,1.653,8.238,plum)
 for(let i=0;i<6;i++)B(0,69.012+.371*i,8.053+1.341*i,34.831,.903,1.343,silk)
 for(let y of [67.297,68.569])B(0,y,7.421,35.093,.189,.341,gold)
 for(let i=-3;i<=3;i++)panel(6,5*i,67.944,7.387,4.996,1.071,1,PI)
 // Measured stage proscenium. Nested gilt cusps, pierced anteproscenium
 // walls, theatre-red curtain returns and raised stage deck.
 B(0,62.282,-24.99,36.34,.976,9.013,walnut)
 B(0,62.647,-20.462,35.983,.121,.176,brass)
 B(0,71.217,-29.61,36.49,18.95,.543,plum)
 B(0,75.731,-20.883,36.029,8.113,1.095,0x613125)
 for(let i=-24;i<=24;i++){
   const X=.329*i,Z=-21.582+.047*cos(i*5.1)
   B(X,67.174,Z,.449,8.971,.294,[0x9a2023,0x7a1721,0x571525][(i+24)%3],.432)
   B(X,63.016,Z+.216,.374,.147,.246,brass,.432)
 }
 for(let i=-5;i<=5;i++)B(i*1.404,62.843,-20.562,.223,.073,.119,amber)
 for(let s of S){
   B(s*12.917,70.576,-21.147,10.327,17.639,1.634,0x693520)
   panel(1,s*13.797,70.253,-20.159,6.573,13.939,1)
   for(let x of [8.223,9.729,17.434]){
     cone(s*x,62.636,-20.063,.46,10.952,.742,brass)
     for(let y of [62.031,63.126,72.959,73.661])B(s*x,y,-20.019,1.216,.576,1.242,gold)
     B(s*x,68.151,-19.626,.167,8.989,.083,amber)
   }
   panel(0,s*8.983,68.049,-19.794,.813,9.916,1)
   B(s*13.872,66.676,-19.559,5.394,.925,1.484,brass)
   panel(6,s*13.872,66.673,-18.794,5.396,.842,1)
 }
 for(let i=0;i<6;i++){
   arch(B,0,70.048+.429*i,-20.121+.068*i,7.741+.339*i,4.836,.312,.342,i%2?gold:brass,32,true)
 }
 arch(B,0,70.361,-19.928,7.881,4.718,.108,.077,amber,32,true)
}


// Audubon Terrace. North is -Z, Broadway at the east edge. The central
// court, west terrace, depressed sculpture garden and museum are discrete
// surfaces on the hillside, all measured in the relief datum.
const M=6.85,G=-21.53,K=35.26
function terraceFloor(x,z){
 if(x>75.8||x< -54.2||z< -44||z>8.2)return null
 if(x>73.24)return abs(z-G)<=2.57?34.06+.15*floor((75.8-x)/.32):null
 if(x< -22){
   if(z< -25.29||z> -11.08)return null
   return x>=-24.1?35.4+.14*floor((-22-x)/.35):36.24
 }
 if(z>=-13.25&&abs(x-M)<1.64||z>=-10.99&&abs(x-M)<12.66)return 36.16
 if(z>=-15.45&&z< -13.25&&abs(x-M)<2.482)return 35.41+.15*floor((z+15.45)/.44)
 if(z> -10.94)return null
 if(z< -28.5&&abs(x-M)<16.28)return z< -30.74?34.06:35.11-.15*floor((-28.5-z)/.32)
 if(z>=-31.83)return K
 return null
}
function terraceBlock(x,z){
 if(x>75.87||x< -54.4||z< -44||z>8.97)return false
 const X=abs(x-M)
 if(x>=-24.138&&x<=37.406&&z>=-11.29){
   if(z< -10.47)return X>1.265
   return X>12.19||z>7.69||X>8.793&&X<9.665&&abs(z+1.147)<7.489&&abs((z+1.147)-3.583*round((z+1.147)/3.583))<.424||
    abs(X-5.091)<.706&&abs(z+1.147)<6.2&&abs((z+1.147)-5.536*round((z+1.147)/5.536))<.706||
    X<2.447&&abs(z-2.529)<.561
 }
 if(X<4.574&&z> -13.648)return X>1.226
 if(X<2.796&&X>2.196&&z> -15.722)return true
 if(x>71.07&&abs(z-G)>2.291&&z> -32.132&&z< -10.766)return true
 if(x> -22&&x<73.51&&z> -32.19&&z< -31.235&&X>15.98)return true
 if(x< -21.885&&z> -26.221&&z< -24.919)return true
 if(x< -21.885&&z>=-25.54&&z< -11.07&&x> -24.24&&abs(z+18.409)>3.01)return true
 if(X>15.77&&X<16.796&&z< -28.5)return true
 if(X<1.748&&abs(z+36.273)<2.489)return true
 return false
}
L.audubonTerrace={label:'Audubon Terrace · Hispanic Society',bins:['1081863','1081864','1063245','1063249','1063246','1063250','1063244'],ignoreBins:[1081864],lon:-73.94671,lat:40.83339,north:29,absoluteY:true,w:173,depth:108,h:65,nearRange:142,midRange:505,walk:terraceFloor,block:terraceBlock,
 phased:true,phaseMid:true,build(k,b,lod=0){
   frontage(k,lod,()=>k.group(b.x,0,b.z,b.ry,()=>terrace(k,lod)))
 }}

function terrace(k,lod){
 const B=k.box,R=k.rod,P=k.plane,{panel,lit,amber,cone}=kit(k)
 const near=!lod,fine=near&&!k.eco,far=lod>1
 const lime=near?k.finish('limestone'):limestone
 const shell=(x,z,X,Z,y,m=limestone,base=23)=>{
   const W=X-x,D=Z-z,u=(X+x)*.5,v=(Z+z)*.5
   B(u,(base+y)*.5,v,W,y-base,D,m)
   if(W>4&&D>4){
     B(u,y+.072,v,W+.54,.214,D+.54,ivory)
     B(u,y+.295,v,W-1.027,.259,D-1.027,slate)
     if(!far){
      B(u,y-.832,v,W+.445,.319,D+.445,ash)
      B(u,y-1.079,v,W+.693,.195,D+.693,ivory)
      B(u,y-.123,v,W+.221,.251,D+.221,limestone)
     }
   }
 }
 // Three wings of the Hispanic Society, east court buildings, Trinity
 // church apse, stepped Academy profile and western museum.
 shell(-9.83,-52.36,23.4,-43.93,50.03,lime)
 shell(-54.36,-11.23,-24.159,8.89,49.477,lime)
 shell(-54.16,-52.52,-38.96,-25.34,47.985,lime)
 cone(-46.93,25,-25.45,4,17.88,1,limestone,16)
 cone(-46.93,42.879,-25.45,4.239,2.142,.14,moss,16)
 cone(-46.93,45.02,-25.45,.087,1.494,1,brass,6)
 B(-46.93,46.106,-25.45,.741,.102,.121,brass)
 for(let s of S)B(-46.565+s*3.825,49.086,-38.93,8.093,.25,27.693,patina,0,0,-s*.314)
 B(-46.565,49.068,-39.13,.273,2.663,27.325,moss)
 shell(-84.62,-52.44,-54.42,8.65,36.12,lime)
 shell(-84.21,-51.82,-54.793,-19.08,40.608,ash,36.08)
 shell(-83.231,-47.162,-57.23,-25.333,54.445,limestone,40.41)
 shell(37.11,-52.73,75.69,-31.91,50.483,lime)
 shell(37.42,-10.72,75.43,8.13,49.58,lime)
 shell(-24.14,-10.99,37.41,8.94,49.42,lime,near?47.944:23)
 B(M,50.641,-1.264,19.726,1.938,14.531,ash)
 for(let s of S)B(M+s*4.913,52.484,-1.264,10.111,.193,14.557,0x899f9f,0,0,-s*.19)
 B(M,52.471,-1.264,.276,2.075,14.551,slate)
 for(let j=-3;j<=3;j++)for(let s of S)B(M+s*4.945,52.622,j*2.08-1.264,10.16,.103,.151,slate,0,0,-s*.19)
 if(near){
   B(M,29.569,-1.11,61.528,12.992,19.734,ash)
   B(-15.246,40.771,-1.035,17.777,14.423,19.87,lime)
   B(28.451,40.791,-1.035,17.885,14.419,19.87,lime)
   B(M,40.74,8.539,25.719,14.466,.748,limestone)
   for(let s of S)B(M+s*7.232,41.757,-10.576,11.46,12.438,.831,limestone)
   B(M,43.996,-10.541,3.147,7.937,.913,limestone)
 }
 // Slabs share boundaries with the step profiles, never with each other.
 function slab(x,z,X,Z,h){
   B((x+X)*.5,(23+h)*.5,(z+Z)*.5,X-x,h-23,Z-z,lime)
 }
 slab(-22,-31.89,-9.43,-10.921,K)
 slab(23.13,-31.89,73.24,-10.921,K)
 slab(-9.43,-28.5,23.13,-10.921,K)
 slab(-9.43,-43.95,23.13,-30.74,34.06)
 slab(-54.39,-25.472,-24.1,-11.071,36.24)
 B(71.677,36.208,-16.224,2.913,1.926,6.076,limestone)
 B(71.677,36.208,-26.837,2.913,1.926,6.076,limestone)
 if(far){
   B(74.52,34.218,G,2.56,.72,5.222,ash)
   B(M,42.105,-11.96,8.657,12.41,2.119,limestone)
   B(M,36.574,-36.274,2.58,5.073,3.233,ash)
   return
 }
 vents(k,56.4,50.908,-42.29,35.697,18.51,near)
 vents(k,56.4,50.005,-1.29,35.369,16.161,near)
 vents(k,-39.26,49.902,-1.13,26.721,16.578,near)
 // Ionic shafts with raised annulets and projecting volutes. Near faces
 // use physical arch voussoirs over the shared fanlight atlas.
 function shaft(x,y,z,h,r){
   B(x,y+.466,z,r*2.6,.944,r*2.57,limestone)
   cone(x,y+.898,z,r*1.222,.233,1,ivory,10)
   cone(x,y+1.131,z,r,h-2.05,.816,limestone,12)
   B(x,y+h-.527,z,r*2.622,.917,r*2.584,ivory)
   B(x,y+h-.765,z,r*2.679,.152,r*2.728,ash)
   if(fine){
     for(let e of S)R(x+r*.92*e,y+h-.45,z+r*1.156,x+r*.92*e,y+h-.45,z+r*1.481,r*.486,limestone,10)
     cone(x,y+h-1.017,z,r*1.116,.203,1,ivory,10)
     B(x,y+.189,z,r*2.801,.163,r*2.789,ash)
   }
 }
 function face(x,z,a,w,n,bottom,top,kind=0){
   const d=w/n,H=top-bottom
   const cap=kind===1||kind===2,main=kind===2,restrained=kind===3
   k.group(x,0,z,a,()=>{
    const course=(y,h,d,m)=>{
      if(main&&y<40.29)for(let s of S)B(s*(w+8.623)*.25,y,d*.49,(w-8.623)*.5,h,d,m)
      else B(0,y,d*.49,w,h,d,m)
    }
    course(bottom+.477,.891,.214,ash)
    course(bottom+.994,.173,.34,ivory)
    course(bottom+1.408,.337,.283,limestone)
    course(top-2.731,.277,.374,ivory)
    course(top-2.472,.171,.53,ash)
    const floor=bottom+2.053,ht=H-5.471
    const windowWidth=min(2.644,d*.588)
    for(let j=0;j<n;j++){
      const X=(j+.5)*d-w*.5,hero=main&&abs(j-8)<4
      if(main&&abs(j-8)<2)continue
      if(cap){
        panel(2,X,floor+ht*.472,.079,windowWidth,ht*.964)
        if(near||hero){
          B(X,floor-.093,.131,windowWidth+.474,.267,.517,ivory)
          if(!restrained){
            for(let s of S)B(X+s*(windowWidth+.153)*.5,floor+ht*.325,.111,.176,ht*.721,.243,limestone)
            if(fine||hero)arch(B,X,floor+ht*.686,.143,windowWidth*.546,ht*.263,.291,.202,ivory,9)
            B(X,floor+ht*.947,.152,.343,.551,.449,ivory)
          }
        }
      }else{
        const levels=H>17?3:2
        for(let i=0;i<levels;i++){
          const y=floor+(i+.499)*ht/levels
          panel(3,X,y,.063,windowWidth*.89,ht*.794/levels)
          if(near&&!restrained)B(X,y-.411*ht/levels,.131,windowWidth*.971,.174,.358,ivory)
        }
      }
      if(!restrained&&(hero||j%2===0&&kind===1||j===0||j===n-1)){
        const xx=X+(j===n-1?-1:1)*d*.457
        B(xx,floor+.51*ht,.132,.472,ht+1.21,.448,limestone)
        B(xx,top-3.056,.199,.703,.396,.56,ivory)
        B(xx,bottom+1.743,.204,.729,.326,.555,ivory)
      }
      if(near&&!restrained)for(let i=0;i<3;i++)B(X+d*.295*(i-1),top-1.319,.254,.321,.297,.462,limestone)
    }
    if(near&&!restrained)for(let i=0;i<ceil(w/7.58);i++){
      const width=w/ceil(w/7.58)
      panel(7,(i+.5)*width-w*.5,top-1.833,.11,width,.685)
    }
   })
 }
 face(M,-10.996,PI,61.476,17,35.26,49.42,2)
 face(6.75,8.961,0,61.512,16,32,49.42,3)
 face(-39.251,-11.25,PI,30.15,7,36.24,49.477,1)
 face(-39.25,8.91,0,30.129,8,29.26,49.47,3)
 face(6.785,-43.903,0,33.196,9,34.06,50.033,1)
 face(6.785,-52.38,PI,33.196,9,30.21,50.033,3)
 face(56.404,-31.894,0,38.416,9,K,50.483,1)
 face(56.441,-52.754,PI,38.368,10,31.34,50.483,3)
 face(75.708,-42.291,half,20.691,5,33.168,50.483,1)
 face(56.401,-10.733,PI,37.846,9,K,49.58,1)
 face(56.502,8.15,0,37.857,9,34,49.58,3)
 face(75.461,-1.295,half,18.66,5,34.723,49.58,1)
 face(-38.939,-39.003,half,26.91,6,31.973,47.985,1)
 face(-84.654,-21.891,-half,60.856,14,26.43,36.12,3)
 face(-57.21,-36.239,half,21.805,6,40.808,54.445)
 face(-70.24,-47.182,PI,25.873,7,40.808,54.445)
 face(-69.542,8.686,0,29.989,8,26.727,36.12)
 face(-54.405,-15.286,half,20.837,5,25.63,36.12)
 // Projecting central portico including the deep door reveal.
 for(let s of S){
   B(M+s*2.913,38.267,-12.107,2.826,6.034,2.301,lime)
   B(M+s*1.456,38.063,-13.348,.221,3.994,.386,bronze)
   B(M+s*1.431,38.015,-12.001,.108,3.73,1.956,walnut)
   shaft(M+s*3.436,K,-13.607,10.612,.534)
   shaft(M+s*2.107,K,-13.514,10.612,.485)
   B(M+s*2.518,35.985,-14.339,.499,1.451,2.699,limestone)
   B(M+s*2.518,36.75,-14.339,.629,.164,2.752,ivory)
   B(M+s*2.356,36.989,-14.218,.065,.053,2.562,cast,-0,.269)
 }
 B(M,43.585,-12.141,8.625,7.52,2.237,lime)
 B(M,40.131,-13.317,3.426,.347,.579,bronze)
 panel(2,M,42.964,-13.317,3.156,4.944)
 arch(B,M,43.981,-13.416,1.797,1.688,.391,.31,ivory)
 B(M,45.989,-12.742,9.216,.493,3.418,ivory)
 B(M,46.711,-12.51,9.359,1.081,3.739,ash)
 panel(8,M,46.734,-14.397,9.308,1.082,0,PI)
 B(M,47.399,-12.628,9.857,.413,3.995,ivory)
 for(let s of S)B(M+s*2.334,48.349,-14.084,5.134,.324,1.015,limestone,0,0,-s*.338)
 for(let j=-3;j<=3;j++)B(M+j,47.999,-13.67,.987,1.782-.439*abs(j),1.311,limestone)
 for(let j=0;j<8;j++){
   B(75.64-.32*j,33.06+.15*j,G,.32,2,5.196,limestone)
   B(M,34.11-.15*j,-28.66-.32*j,32.56,2,.32,limestone)
 }
 for(let j=0;j<6;j++)B(-22.175-.35*j,34.4+.14*j,-18.338,.35,2,14.544,limestone)
 for(let j=0;j<5;j++)B(M,35.067+.15*j,-15.23+.44*j,4.679,.686,.44,limestone)
 B(M,35.56,-12.147,3.029,1.2,2.215,limestone)
 B(M,36.109,-1.387,25.456,.102,19.208,limestone)
 yard(k,near,fine)
 if(near)gallery(k,fine)
}


function yard(k,near,fine){
 const B=k.box,R=k.rod,E=k.sphere,{panel,lit,amber,cone}=kit(k)
 // Equestrian bronze on a limestone pedestal in the lower court.
 k.group(M,34.06,-36.273,0,()=>{
   for(let [y,w,h,d,m] of [[.193,3.287,.386,4.511,ash],[.491,2.901,.235,4.016,ivory],[1.905,2.239,2.727,3.622,limestone],[3.261,2.664,.295,3.962,ash],[3.471,2.268,.176,3.766,bronze]])
     B(0,y,0,w,h,d,m)
   B(0,1.98,1.829,1.353,.98,.083,bronze)
   E(0,5.148,-.071,.519,.631,1.173,bronze)
   E(0,5.042,.618,.512,.689,.565,bronze)
   E(0,5.06,-.795,.539,.659,.598,bronze)
   R(0,5.226,.679,0,5.904,1.041,.346,bronze)
   E(0,6.071,1.138,.263,.424,.404,bronze)
   R(0,6.138,1.196,0,5.794,1.674,.217,bronze)
   E(0,5.773,1.668,.204,.182,.155,patina)
   R(0,5.243,-1.201,0,4.732,-1.59,.144,patina)
   R(0,4.796,-1.57,0,3.864,-1.862,.156,bronze)
   for(let s of S){
     R(s*.274,5.037,-.813,s*.318,4.347,-1.083+s*.154,.159,bronze)
     R(s*.318,4.347,-1.083+s*.154,s*.309,3.501,-1.272+s*.193,.101,bronze)
     const y=s<0?4.122:3.526
     R(s*.27,4.981,.723,s*.349,4.443,.774+s*.487,.138,bronze)
     R(s*.349,4.443,.774+s*.487,s*.349,y,.507+s*.531,.093,bronze)
     R(s*.136,6.262,1.027,s*.169,6.605,1.078,.059,patina,5)
     R(s*.055,5.819,-.244,s*.488,5.255,.246,.169,bronze)
     R(s*.488,5.255,.246,s*.543,4.692,.062,.116,bronze)
   }
   E(0,6.067,-.205,.438,.722,.318,patina)
   E(0,6.924,-.132,.216,.307,.238,bronze)
   cone(0,7.043,-.137,.268,.313,.286,patina,8)
   R(-.265,6.436,-.207,-.548,6.114,.412,.123,bronze)
   R(.24,6.469,-.223,.715,6.832,.028,.133,bronze)
   R(.715,6.832,.028,1.019,7.362,.233,.095,bronze)
   R(.953,7.043,.127,1.521,9.144,.58,.046,patina)
   B(1.216,8.693,-.054,.067,.816,1.219,bronze,.206,-.08,-.24)
   if(near)for(let s of S){
     R(-.554,6.12,.402,s*.199,5.749,1.531,.022,patina,5)
     E(s*.382,5.667,-.458,.153,.537,.778,bronze)
   }
 })
 function wall(x,z,w,a,y,rail){
   k.group(x,0,z,a,()=>{
     B(0,(23+y)*.5,0,w,y-23,.541,ash)
     B(0,y+.116,0,w+.036,.242,.682,ivory)
     if(rail){
       B(0,y+.807,0,w,.128,.473,limestone)
       if(near)for(let i=0;i<floor(w/.316);i++)B((i+.5)*w/floor(w/.316)-w*.5,y+.513,0,.119,.561,.141,limestone)
       const N=ceil(w/3.482)
       for(let j=0;j<=N;j++){
         const X=w*(j/N-.5)
         B(X,y+.545,0,.38,.858,.527,ash)
         B(X,y+.965,0,.579,.169,.649,ivory)
       }
     }
   })
 }
 wall(-15.693,-31.643,12.59,0,K,true)
 wall(30.284,-31.643,14.305,0,K,true)
 wall(-37.894,-25.18,31.812,0,36.244,true)
 wall(-23.118,-23.436,3.694,half,36.148,true)
 wall(-23.118,-13.269,4.174,half,36.148,true)
 for(let s of S){
   wall(M+16.189*s,-36.211,15.228,half,K,true)
   wall(74.011,G+s*6.619,8.302,half,35.664,true)
   B(74.531,32.139,G+s*6.614,2.653,5.706,8.154,ash)
   B(74.531,35.186,G+s*6.614,2.63,.441,8.171,limestone)
   B(73.22,36.662,G+s*2.99,1.306,3.449,1.218,limestone)
   B(73.22,38.317,G+s*2.99,1.617,.29,1.416,ivory)
   B(73.22,38.578,G+s*2.99,1.399,.232,1.318,ash)
   const Z=G+s*2.428
   for(let y of [35.624,37.851,38.17])B(71.057,y,Z,3.917,.095,.097,cast)
   for(let j=0;j<23;j++){
     const x=69.187+j*.172
     B(x,36.951,Z,.043,3.127,.054,cast)
     if(fine)B(x,38.492,Z,.097,.097,.097,brass,0,0,.785)
   }
   for(let x of [73.22,40.62,26.982,-12.539]){
     const z=x===73.22?G+s*2.99:G+s*7.682
     const y=x===73.22?38.683:K
     if(x!==73.22){
      cone(x,K,z,.355,.55,.653,cast,8)
      cone(x,K+.54,z,.118,2.487,.61,bronze,8)
     }
     cone(x,y+(x===73.22?0:2.981),z,.238,.334,1.051,bronze,8)
     E(x,y+(x===73.22?.634:3.615),z,.354,.414,.354,lit)
     if(near)cone(x,y+(x===73.22?1.003:3.984),z,.249,.187,.287,bronze,8)
   }
 }
 if(!near)return
 // Sandstone pavers and inset metal drains.
 for(let i=0;i<48;i++)B(-21.04+i*1.946,35.264,-20.941,.031,.011,14.561,ash)
 for(let z of [-28.205,-27.697,-15.77,-15.217])B(24.961,35.267,z,93.909,.015,.147,ash)
 for(let x of [45.105,61.457,-6.853])for(let s of S){
   const z=G+s*6.644
   B(x,K+.486,z,3.139,.145,.676,limestone)
   for(let n of S)B(x+n*1.144,K+.211,z,.321,.474,.463,ash)
   B(x,K+.21,z,.093,.419,.442,ash)
 }
 for(let x of [27.118,-13.406]){
   const z=-29.178
   R(x,K,z,x,49.068,z,.051,ash,6)
   cone(x,K,z,.44,.762,.472,bronze,8)
   B(x+.876,47.328,z,1.56,2.094,.06,claret)
   panel(0,x+.876,47.328,z+.057,1.39,1.908)
 }
}
function gallery(k,fine){
 const B=k.box,R=k.rod,P=k.plane,{panel,lit,amber,cone}=kit(k)
 const floor=36.16,C=-1.147
 B(M,47.31,C,25.321,.176,18.793,0x874d30)
 B(M,47.122,C,17.902,.164,13.323,lit)
 for(let j=-6;j<=6;j++)B(M+j*1.463,46.948,C,.107,.297,13.641,brass)
 for(let j=-4;j<=4;j++)B(M,46.919,C+j*1.641,18.047,.376,.129,brass)
 for(let j=-2;j<=2;j++)B(M,46.673,C+j*3.29,18.547,.252,.275,walnut)
 for(let s of S){
   B(M+s*12.552,41.904,C,.309,11.615,18.949,silk)
   B(M+s*10.615,41.196,C,3.518,.439,19.088,walnut)
   B(M+s*8.812,41.362,C,.21,.299,19.033,brass)
   B(M+s*8.812,42.366,C,.18,.133,19.051,walnut)
   if(fine)for(let i=0;i<=74;i++)B(M+s*8.812,41.869,C-9.046+i*.245,.059,1.041,.062,walnut)
   for(let j=-2;j<=2;j++){
     const z=C+j*3.583,x=M+s*9.199
     B(x,38.571,z,.528,4.835,.528,0xa65d39)
     B(x,36.477,z,.76,.642,.751,ivory)
     B(x,39.587,z,.933,.402,.967,sandstone)
     B(x,39.892,z,1.035,.209,1.037,ivory)
     B(x,44.413,z,.341,4.329,.359,walnut)
     if(j<2)k.group(x,0,z+1.7915,-s*half,()=>{
       arch(B,0,39.782,0,1.715,1.161,.476,.291,brick,11)
       arch(B,0,39.718,.173,1.664,1.121,.237,.115,light,11)
     })
     panel(11+(j+2+(s>0?2:0))%3,M+s*12.344,38.395,z,2.989,2.177,1,-s*half)
     panel(11+(j+4+(s>0?1:0))%3,M+s*12.344,43.789,z,2.699,1.941,2,-s*half)
     B(M+s*12.129,39.664,z,.241,.073,1.371,amber)
   }
   for(let j=-1;j<=1;j++){
     const x=M+s*5.091,z=C+j*5.536
     B(x,36.709,z,1.174,1.088,1.176,0x926044)
     B(x,37.246,z,1.249,.092,1.252,brass)
     cone(x,37.281,z,.208,.502,1.877,j?moss:0x486888,12)
     cone(x,37.783,z,.391,.366,.349,j?moss:0x486888,12)
     cone(x,38.142,z,.136,.138,1.155,brass)
     cone(x,37.749,z,.397,.089,1,brass)
     B(x-s*.594,37.153,z,.06,.103,.227,ivory)
   }
   B(M+s*7.638,36.174,C,.163,.025,18.415,brick)
   B(M+s*7.821,36.174,C,.049,.025,18.415,brass)
   for(let j=0;j<3;j++){
      const X=M+s*(2.528+j*2.579)
      panel(11+(j+(s>0?1:0))%3,X,38.697,-10.077,2.19,1.714,1)
   }
 }
 B(M,41.731,8.112,24.815,11.145,.19,silk)
 for(let j=-1;j<=1;j++){
   panel(12+j,M+j*7.567,39.673,7.891,6.825,4.917,1,PI)
   B(M+j*7.567,42.419,7.718,4.843,.094,.327,amber)
   panel(6,M+j*7.567,43.209,7.826,7.546,.864,1,PI)
 }
 B(M,41.142,-10.119,24.942,.276,.339,walnut)
 B(M,36.598,2.529,4.678,.184,.911,walnut)
 for(let x of [-1.846,1.846])B(M+x,36.412,2.529,.268,.491,.789,walnut)
}

// The compact rows are safe planting cells. Each was sampled against the
// archived roads, pedestrian paths and building footprints at a 0.98 m
// interval with 2.93 m clearance. Indices are not real graves.
const lawnRows=[
 [0,1,2,3,4,8,9,10,11,12,13,14,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34],
 [0,1,2,3,4,8,9,10,11,12,13,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,54,55,56,57,58,59,62,63,64,65,66,67,68],
 [0,1,2,3,6,8,9,10,11,12,13,16,17,19,20,21,22,23,24,32,33,34,54,55,56,57,58,59,62,63,64,65,66,67,68,69],
 [0,1,2,3,5,6,8,9,10,11,12,13,15,16,17,22,23,26,27,28,29,30,34,54,55,56,57,58,59,60,63,64,65,66,67,68,69],
 [1,2,3,5,6,8,9,10,11,12,15,16,17,22,23,26,27,28,29,30,31,34,54,55,56,57,58,59,60,63,64,65,66,67,68],
 [9,10,11,12,15,16,17,22,23,26,27,28,29,30,31,32,41,42,46,47,54,55,56,57,58,59,60,63,64,65,66,67,68],
 [9,10,11,12,14,15,16,22,26,27,28,29,30,31,32,41,44,45,46,47,48,50,51,52,53,54,55,56,57,58,59,62,63,64,65,66,67,68],
 [9,10,11,14,15,16,17,19,20,21,22,24,26,27,28,29,30,31,32,41,43,44,45,46,47,48,57,58,59,61,62,63,64,65,66,67,68],
 [9,10,11,13,14,15,16,17,19,20,21,22,24,27,28,29,30,34,41,43,44,45,46,47,48],
 [9,10,11,13,14,15,16,17,19,20,21,24,33,34,41,45,46,47,48,51,52,53,54,55,56,57,62,63,64,65,66,67,68],
 [9,10,11,14,15,16,17,19,20,21,24,27,28,29,30,31,34,41,42,43,47,48,50,51,52,53,54,55,59,63,64,65,66,67,68],
 [9,10,11,12,14,15,16,17,19,20,21,23,24,25,28,29,30,31,34,41,42,43,44,45,50,51,52,53,54,57,58,59,60,63,64,65,66,67,68],
 [9,10,11,12,15,16,17,19,20,21,23,24,25,26,28,29,30,31,32,33,34,41,42,43,44,45,46,50,51,52,53,54,57,58,59,60,61,64,65,66,67,68],
 [9,10,11,12,13,15,16,17,19,20,23,24,25,26,29,30,31,32,33,34,41,42,43,44,45,46,47,48,50,51,52,53,56,57,58,59,60,61,62,64,65,66,67,68],
 [10,11,12,15,16,17,19,20,23,24,25,26,27,30,31,32,33,34,41,42,43,44,45,46,47,48,51,52,53,57,58,59,60,61,62,64,65,66,67,68],
 [11,12,15,16,22,23,24,25,26,27,28,30,31,32,33,34,41,42,43,44,45,46,47,48,49,57,58,59,60,61,62],
 [9,14,15,16,22,23,24,25,26,27,28,29,30,31,32,33,34,41,42,43,44,45,46,47,48,49,50,51,57,58,59,60,61,62,63,67]
]
for(let east of [false,true]){
 const center=east?240:-65
 const boundaries=east?[[120.3,40,120.3,56.5],[120.3,64.5,120.3,77],[120.3,92,120.3,180.8],[120.3,180.8,208,180.8],[228,180.8,358.24,180.8],
    [358.24,180.8,358.24,117],[358.24,102.8,358.24,40],[358.24,40,230,40],[219,40,126,40]]:[
    [-196,40,-164,40],[-150,40,77.6,40],[77.6,40,77.6,153],[77.6,164,77.6,181.4],[77.6,181.4,-28,181.4],[-70,181.4,-158,181.4]]

 L[east?'trinityEast':'trinityWest']={
   label:'Trinity Church Cemetery · '+(east?'Easterly':'Westerly'),bins:[],north:29,absoluteY:true,w:east?242:302,depth:146,h:62,nearRange:62,midRange:484,
   lon:east?-73.94485025786877:-73.9480104350005,lat:east?40.83148293187754:40.832815919394164,
   block(x,z){
     x+=center;z+=109
     if(z<39.6||z>181.85||x< -196.47||x>358.7)return false
     for(let [u,v,w,d] of boundaries)if(x>=min(u,w)-.36&&x<=max(u,w)+.36&&z>=min(v,d)-.36&&z<=max(v,d)+.36)return true
     return false
   },
   phased:true,phaseMid:true,phaseFar:true,
   build(k,b,lod=0){
     k.sharedSheets('trinityTrees',leaves,()=>{
       k.group(b.x,0,b.z,b.ry,()=>k.group(-center,0,-109,0,()=>grounds(k,b,lod,east,center,boundaries)))
     })
   }
 }
}
function leaves(k,phase,texture,raster){
 const T=k.T
 const r=k.rng(2085),map=texture(256,256,c=>{
   c.lineCap='round'
   for(let i=0;i<21;i++){
      const a=2.39*i,rho=.47+.422*r(),x=128+106*rho*cos(a),y=123+112*rho*sin(a)
      c.strokeStyle='#544832';c.lineWidth=.86
      c.beginPath();c.moveTo(123,219);c.quadraticCurveTo(125,152,x,y);c.stroke()
   }
   for(let start=0;start<178;start+=16)phase(function foliage(){
     for(let j=start;j<Math.min(start+16,178);j++){
       const a=j*2.4,t=.91+.097*sin(a*11)+.108*sin(a*7),d=sqrt(r())*t,x=126+cos(a)*d*98,y=120+sin(a)*d*102
       const v=.27+.405*r()+.318*(1-y/256)
       for(let i=0;i<15;i++){
          const m=i*2.339,h=17*sqrt(r()),X=x+h*cos(m),Y=y+h*sin(m)
          const q=min(1,max(.075,v+.27*r()-(Y-y)*.025-.178))
          c.fillStyle='rgb('+floor(22+q*q*123)+','+floor(36+q*142)+','+floor(14+q*63)+')'
          c.beginPath()
          for(let n=0;n<5;n++){
             const h=1.218*n+.39*m,C=cos(h),S=sin(h),u=6.278+r()*3.735
             c.moveTo(X,Y);c.lineTo(X+C*u*.377-S*2.174,Y+S*u*.377+C*2.174)
             c.lineTo(X+C*u,Y+S*u);c.lineTo(X+C*u*.434+S*1.988,Y+S*u*.434-C*1.988)
          }
          c.fill()
       }
     }
     raster(c)
   })
 },true)
 const pickets=texture(256,128,c=>{
   for(let i=0;i<19;i++){
     const x=6+i*13.5
     c.fillStyle='#232724';c.fillRect(x-2,13,3.25,122)
     c.fillStyle='#676b60';c.fillRect(x-2,11,1,126)
     c.fillStyle='#232724';c.beginPath()
     c.moveTo(x,2);c.lineTo(x+3.57,14);c.lineTo(x-4.012,14);c.fill()
   }
   for(let y of [22,99]){c.fillStyle='#383b33';c.fillRect(0,y,256,3.5)}
 })
 // Dappled ground and softly broken crown edges. No alpha blending.
 const grass=texture(256,256,c=>{
   c.fillStyle='#687738';c.fillRect(0,0,256,256)
   for(let start=0;start<11987;start+=1200)phase(function grassBlade(){
     for(let i=start;i<Math.min(start+1200,11987);i++){
        const u=r()*255,v=r()*255
        c.fillStyle=['#7e832733','#bcb6606b','#21372442','#a7b7593b'][i%4]
        c.fillRect(u,v,2.44*r()+.46,3.057*r()+.61)
     }
     raster(c)
   })
 },true)
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(.281,.281)
 return {canopy:new T.MeshLambertMaterial({map,alphaTest:.352,side:T.DoubleSide,vertexColors:true}),
    ironwork:new T.MeshLambertMaterial({map:pickets,alphaTest:.34,side:T.DoubleSide}),
    turf:new T.MeshLambertMaterial({map:grass,vertexColors:true})}
}
function grounds(k,b,lod,east,center,boundaries){
 const B=k.box,T=k.T,R=k.rod,P=k.plane,{cone}=kit(k),{canopy,turf,ironwork}=k.shared.trinityTrees
 const near=lod===0,fine=near&&!k.eco,far=lod===2
 const c=cos(b.ry),s=sin(b.ry),ox=b.x-c*center-s*109,oz=b.z+s*center-c*109
 const at=([x,z])=>[ox+c*x+s*z,oz-s*x+c*z]
 const h=(x,z)=>k.height(ox+c*x+s*z,oz-s*x+c*z)
 const shape=east?[[119.91,39.61],[119.91,181.72],[358.583,181.72],[358.583,39.61]]:
      [[-214.01,38.449],[-175.78,181.75],[78.115,181.75],[78.115,37.706],[-172.1,37.78]]
 // Split against the exact city elevation triangles. A lawn is 21 mm above
 // bare lots but below the paved paths, which remain walkable and visible.
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[],colors=[]
 function lawn(poly){
   const j=pos.length/3
   for(let i=0;i<poly.length;i++){
     const [X,Z]=poly[i],x=(X-ox)*c-(Z-oz)*s,z=(X-ox)*s+(Z-oz)*c
     pos.push(x,k.height(X,Z)-.169,z)
     uv.push(x,z)
     const f=.85+.09*sin(x*.73+z*.676)+.114*sin(x*.099-.024*z)
     colors.push(f+.017,f,f-.056)
     if(i>=2)idx.push(j,j+i-1,j+i)
   }
 }
 if(k.height.polygon)k.height.polygon(shape.map(at),lawn)
 else lawn(shape.map(at))
 for(let [key,list,d] of [['position',pos,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,d))
 geo.setIndex(idx);geo.computeVertexNormals();k.add(geo,turf);geo.dispose()
 // Build foliage directly in the terrain frame to give each spray a shared
 // crown normal, independent of its card orientation.
 const pp=[],nn=[],uvs=[],C=[],I=[]
 function spray(x,y,z,w,h,a,b,bright,warm){
   const start=pp.length/3,A=cos(a),S=sin(a),u=cos(b),v=sin(b)
   for(let j=0;j<4;j++){
     const dx=(j%2-.5)*w,dy=(j>=2?.5:-.5)*h
     pp.push(x+dx*A+dy*S*v,y+dy*u,z-dx*S+dy*A*v)
     uvs.push(j%2,j>=2?1:0)
     const flat=j>=2?.32:.85
     nn.push(S*flat,j>=2?.91:.44,A*flat)
     let t=bright*(j>=2?.849:.481)
     C.push(t*warm,t*.757,t*.694)
   }
   I.push(start,start+1,start+2,start+1,start+3,start+2)
 }
 for(let j=0;j<lawnRows.length;j++)for(let col of lawnRows[j]){
   if(east!==(col>=40))continue
   const x=col*8-204,z=j*8+46,r=k.rng(11189+j*799+col*13)
   const a=r()*Tau,u=r()
   if(u<.312){
     const X=x+1.31*cos(a),Z=z+1.31*sin(a),Y=h(X,Z)-.169,w=6.2+r()*6.462,H=w*(.79+r()*.467)
     // A few tree canopies on the curved lawns. Visible crowns are
     // independent of distance and therefore stay put during LOD changes.
     if(!far){
       cone(X,Y-.25,Z,w*.029,H*.611,.53,0x503d2e,6)
       if(near)for(let i=0;i<3;i++){
          let t=i*2.092+a
          R(X,Y+H*.26,Z,X+cos(t)*w*.218,Y+H*.591,Z+sin(t)*w*.218,w*.01,0x56412f,4)
       }
     }
     const warm=1.15+.209*cos(a*4),outer=fine?10:near?8:far?3:5
     for(let i=0;i<outer;i++){
       const t=a+i*2.4,o=i<5?.246:.336,low=i>=5?.084:0
       const Y0=Y+H*(.657+.093*cos(i*3.466+a)-low)
       const d=w*(far?.937:.651+.114*cos(4*t))
       spray(X+sin(t)*o*w,Y0,Z+cos(t)*o*w,d,d*.96,t,-.356-.238*cos(t*7),.832+.123*sin(a*6+i),warm)
     }
     spray(X,Y+H*.824,Z,w*.841,H*.765,a,-.676,1,warm)
     spray(X,Y+H*.922,Z,w*.891,w*.798,a+1.322,-half+.362,.925,warm)
     if(near)spray(X,Y+H*.782,Z,w*.771,H*.732,a+.487,-.328,1.07,warm)
   }
   if(far)continue
   const count=near?(k.eco?2:4):1
   for(let i=0;i<count;i++){
     const q=r(),w=.48+.64*r(),height=.435+r()*.799
     const dx=(i%2?1:-1)*(1.114+r()*.543),dz=(i>=2?-1:1)*(1.061+r()*.79)
     const X=x+dx*cos(a*.111)-dz*sin(a*.111),Z=z+dz*cos(a*.111)+dx*sin(a*.111)
     const y=h(X,Z)-.169,t=a*.116+r()*.093
     const m=[0x9c9587,0x77736b,0x827e77,0xd7cdb6,0xadaea4,0xc6bca7][floor(r()*6)]
     if(q<.045){
       B(X,y+.236,Z,1.103,.723,.98,m,t)
       cone(X,y+.575,Z,.449,1.63+height,.627,m,4)
       cone(X,y+2.205+height,Z,.28,.448,.012,m,4)
     }else if(q>.953){
       B(X,y+.216,Z,1.309,.857,.886,m,t)
       B(X,y+1.362,Z,.207,1.495,.191,m,t)
       B(X,y+1.65,Z,1.139,.212,.203,m,t)
     }else{
       B(X,y+height*.436,Z,w,height+.193,.229,m,t)
       if(near&&q<.475)B(X,y+.069,Z,w+.216,.31,.519,m,t)
       if(fine&&q<.184)B(X,y+height+.039,Z,w+.044,.078,.266,m,t)
     }
   }
 }
 const g=new T.BufferGeometry()
 for(let [key,list,d] of [['position',pp,3],['normal',nn,3],['color',C,3],['uv',uvs,2]])g.setAttribute(key,new T.Float32BufferAttribute(list,d))
 g.setIndex(I);k.add(g,canopy);g.dispose()
 if(!near)return
 for(let [x,z,X,Z] of boundaries){
   const n=ceil(hypot(X-x,Z-z)/3.316),a=atan2(z-Z,X-x),d=hypot(X-x,Z-z)/n
   for(let i=0;i<n;i++){
     const x0=x+(X-x)*i/n,z0=z+(Z-z)*i/n
     const U=x0+.5*d*cos(a),V=z0-.5*d*sin(a),y=h(U,V)
     B(U,y-.153,V,d+.007,1.223,.423,0x685f52,a)
     B(U,y+.507,V,d+.024,.142,.511,ash,a)
     B(U,y+1.541,V,d,.043,.054,cast,a)
     B(x0,y+.43,z0,.467,2.373,.471,basalt)
     B(x0,y+1.688,z0,.571,.143,.56,limestone)
     P(U,y+1.151,V,d,1.229,ironwork,a)
   }
 }
}

// Church of the Intercession. Nave, transverse arms and parish ranges frame
// the actual cloister void. The projecting belfry sets the local skyline.
L.intercession={label:'Church of the Intercession',bins:['1084180'],lon:-73.94527296864334,lat:40.83216590123041,north:29,w:86,depth:38,h:78,absoluteY:true,nearRange:114,midRange:530,
 phased:true,phaseMid:true,build(k,b,lod=0){
   const draw=()=>frontage(k,lod,()=>k.group(b.x,0,b.z,b.ry,()=>k.group(-172,0,-60,0,()=>chapel(k,lod))))
   if(!lod&&window.HamiltonHeights?.prepare)window.HamiltonHeights.prepare(k,draw)
   else draw()
 }}
function chapel(k,lod){
 const B=k.box,P=k.plane,R=k.rod,near=!lod,far=lod>1,fine=near&&!k.eco
 const {panel,cone}=kit(k),lib=near?window.HamiltonHeights?.gothic?.(k):null
 const rock=lib?.stone||0x867764,stone=0x8e7f6b,trim=0xbba889,lead=0x404343
 function ridge(x,z,w,d,h,r,a=0){
   k.group(x,0,z,a,()=>{
     B(0,(35+h)*.5,0,w,h-35,d,rock)
     for(let s of S){
       B(s*w*.25,h+r*.5,0,hypot(w*.5,r)+.416,.194,d+.472,lead,0,0,-s*atan2(r,w*.5))
       B(s*w*.497,h-.151,0,.449,.473,d+.312,trim)
     }
     B(0,h+r+.082,0,.241,.219,d+.331,slate)
     if(!far)for(let s of S)k.group(0,0,s*d*.5,s===1?0:PI,()=>{
       if(lib)lib.face([-w/2,h,0],[w/2,h,0],[0,h+r,0],[0,h+r,0],stone)
       else for(let j=-2;j<=2;j++)B(w*.2*j,(1-abs(j)*.4)*r*.5+h,0,w*.2,r*(1-abs(j)*.4),.161,stone)
       for(let u of S)B(u*w*.25,h+r*.5,.038,hypot(w*.5,r)+.421,.274,.48,trim,0,0,-u*atan2(r,w*.5))
     })
   })
 }
 function lancet(x,y,w,h){
   if(lib)lib.paint(12,x,y+h*.5,.105,w,h)
   else panel(2,x,y+h*.5,.116,w,h)
   B(x,y-.136,.168,w+.554,.23,.481,trim)
   if(!near)return
   for(let s of S){
     B(x+s*w*.52,y+h*.371,.139,.146,h*.75,.35,trim)
     B(x+s*w*.255,y+h*.382,.172,.1,h*.789,.134,trim)
     B(x+s*w*.257,y+h*.863,.163,hypot(.525*w,.278*h),.201,.331,trim,0,0,-s*atan2(.278*h,w*.525))
   }
   B(x,y+h*.409,.163,.126,h*.824,.146,trim)
   B(x,y+h*.554,.166,w,.132,.151,trim)
 }
 function buttress(x,w,h,d){
    B(x,(h+35)*.5,.246,w,h-35,d,rock)
    B(x,h+.11,.261,w+.134,.23,d+.149,trim)
    if(near){
      B(x,42.177,.412,w+.198,7.166,d+.204,rock)
      B(x,45.806,.427,w+.234,.299,d+.254,trim,0,.191)
      B(x,h-.511,.249,w+.122,.19,d+.234,trim)
    }
 }
 ridge(157.959,60.303,13.87,57.243,55.391,5.842,half)
 ridge(164.491,61.629,13.821,27.579,55.607,5.961)
 ridge(178.844,58.291,16.883,29.481,50.723,5.411)
 ridge(193.453,46.84,4.787,12.872,46.123,1.774,half)
 ridge(204.453,69.253,16.099,19.284,48.537,3.218,half)
 ridge(191.93,69.94,15.471,15.93,47.621,3.078,half)
 for(let s of S){
   const z=60.28+s*8.095
   B(146.94,41.74,z,27.61,10.416,3.229,rock)
   B(146.94,47.445,z,28.285,.284,4.023,lead,0,s*.548)
 }
 const tx=179.794,tz=45.513
 B(tx,55.057,tz,7.752,36.743,7.984,rock)
 for(let s of S)for(let t of S){
   const x=tx+s*3.688,z=tz+t*3.836
   B(x,56.031,z,.921,36.934,.885,rock)
   B(x,74.383,z,1.134,.39,1.133,trim)
   cone(x,74.575,z,.494,.831,.069,trim,4)
 }
 const X=tx+3.91,Z=tz+3.992
 cone(X,51.561,Z,1.11,22.792,1,rock,8)
 cone(X,74.331,Z,1.201,3.313,.027,lead,8)
 for(let y of [58.27,64.497,71.459,72.013])B(tx,y,tz,8.361,.275,8.617,trim)
 B(129.414,61.874,60.295,.161,1.859,.163,trim)
 B(129.414,62.216,60.295,.171,.182,1.199,trim)
 if(far)return
 for(let i=0;i<4;i++)k.group(tx,0,tz,half*i,()=>k.group(0,0,i%2?3.907:4.011,0,()=>{
    for(let u of [-1,0,1]){
      const x=1.797*u
      B(x,68.014,.107,1.468,4.988,.137,cast)
      B(x+.771,68.136,.228,.207,5.511,.357,trim)
      if(near)for(let j=0;j<12;j++)B(x,65.849+j*.392,.174,1.466,.221,.16,slate,.001,.441)
      if(u!==0)lancet(x,59.506,.961,3.872)
    }
    for(let j=-3;j<=3;j++){
      B(j,73.54,.126,.516,1.714,.354,stone)
      B(j,74.426,.129,.616,.105,.432,trim)
      if(fine)B(j+.429,73.041,.178,.123,1.174,.154,trim)
    }
 }))
 k.group(129.322,0,60.411,-half,()=>{
    for(let s of S){
      buttress(s*6.158,1.109,56.404,1.69)
      B(s*6.13,56.799,.351,1.097,1.359,1.515,rock)
      cone(s*6.13,57.478,.35,.844,1.895,.096,trim,4)
      buttress(s*3.291,.739,54.419,.916)
      lancet(s*4.637,42.671,1.371,6.431)
    }
    lancet(0,45.659,5.191,11.782)
    B(0,41.983,.145,5.967,5.109,.714,rock)
    for(let i=-1;i<=1;i++){
      B(i*1.704,41.104,.537,1.357,2.824,.225,walnut)
      if(near){
        arch(B,i*1.704,42.412,.683,.836,1.093,.239,.223,trim,10)
        for(let t of S)B(i*1.704+t*.813,41.132,.764,.245,2.854,.398,trim)
        for(let j=-3;j<=3;j++)B(i*1.704+j*.185,41.181,.664,.022,2.683,.03,coal)
      }
    }
    B(0,44.121,.577,5.918,.26,.664,trim)
    for(let j=0;j<7;j++)B(0,39.609-j*.165,.643+.329*j,5.854,.185,.333,limestone)
 })
 for(let s of S){
   k.group(145.095,0,60.28+9.727*s,s<0?PI:0,()=>{
     const d=4.275
     for(let j=-2;j<=2;j++)lancet(j*d,40.933,2.899,5.249)
     for(let j=0;j<6;j++)buttress((j-2.5)*d,.619,47.625,1.343)
   })
   k.group(145.095,0,60.303+6.962*s,s<0?PI:0,()=>{
     for(let j=-2;j<=2;j++)lancet(j*4.275,49.41,2.523,5.028)
   })
   k.group(164.491,0,61.629+13.814*s,s<0?PI:0,()=>{
     for(let u of S)buttress(u*6.011,.822,55.884,1.624)
     for(let j=-1;j<=1;j++)lancet(j*3.27,42.693,2.831,j?10.996:13.41)
   })
 }
 for(let [x,z,n,d,a] of [[194.16,44.405,3,3.578,PI],[200.664,77.765,7,3.511,0],[214.157,69.349,4,3.193,half],[178.839,73.083,3,3.615,0]]){
   k.group(x,0,z,a,()=>{
     for(let i=0;i<n;i++)for(let j=0;j<(x===194.16?1:2);j++){
       const u=(i+.5-n*.5)*d,y=42.592+3.481*j
       panel(3,u,y,.103,2.047,2.463)
       if(near)B(u,y-1.299,.119,2.24,.19,.367,trim)
     }
   })
 }
}
})()
