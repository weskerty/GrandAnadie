'use strict'
// West Tribeca. Building Footprints (NYC), centimetres at 8° east of north.
// BIN, roof, floors, face, trim, local xz ring, [edge start/end, bays].
;(()=>{
const L=window.Landmarks||={},cache=new WeakMap()
const {sin,cos,hypot,atan2,min,max,PI,floor,sqrt,abs}=Math,H=PI/2
const lots=[
 [1083366,47.1,11,0xbc7755,0x523f34,[-47,-8596,-4,-6314,-2974,-6257,-3003,-7764,-1388,-7795,-1673,-8059,-2621,-8041,-2631,-8547],'107 218'],
 [1075728,68.28,17,0xdbbf95,0x4f5a54,[139,-1169,-2879,-1124,-2924,-4215,93,-4259],'039 329'],
 [1066447,44.5,10,0xb76e50,0x30413e,[139,-1169,149,-451,185,-451,199,490,163,491,174,1227,-766,1241,-767,1182,-2845,1213,-2879,-1124],'102 323 542 653 876'],
 [1002066,19.51,5,0xa5573c,0x374d48,[-2881,-1276,-2845,1213,-3610,1224,-3647,-1265],'212'],
 [1002067,24.43,6,0x99513b,0x23443b,[-3647,-1265,-3610,1224,-4388,1236,-4425,-1253],'212'],
 [1002037,30.11,8,0xb66646,0x455c55,[-3403,6184,-4216,6174,-4212,5820,-4929,5811,-4894,3114,-3365,3133],'545 059'],
 [1085818,23.16,6,0xa85742,0x262f32,[-1439,3131,-1436,3709,-1752,3711,-1746,4900,-2498,4904,-2507,3137],'545 054'],
 [1002023,14.77,3,0xb27156,0x364535,[178,3701,-1436,3709,-1439,3055,175,3047],'326 032'],
 [1002022,24.99,6,0x995240,0x254741,[178,3701,184,4889,-1429,4898,-1436,3709],'104'],
 [1002021,20.93,5,0x995a41,0x36494a,[184,4889,182,5666,-2684,5681,-2688,4905],'103 323'],
 [1002020,24.35,5,0xae7057,0x4a5049,[193,6489,-2680,6504,-2684,5681,182,5666],'033 213'],
 [1002038,10.85,2,0x8b4d3e,0x3d4745,[-3403,6184,-3418,7361,-4231,7351,-4216,6174],'103'],
 [1002039,26.82,6,0xa96247,0x254c44,[193,6489,196,7154,-2677,7169,-2680,6504],'103 322'],
 [1002045,24.69,6,0xb77555,0x313834,[-666,7514,-104,7524,-101,7338,292,7346,258,9165,-2869,9106,-2836,7350,-2495,7356,-2497,7446,-665,7480],'436 549 655'],
 [1077216,15.99,3,0xa75337,0x55665e,[-3418,7361,-3439,8968,-4252,8957,-4231,7351],'104 212'],
 [1066433,21.03,5,0xbb8160,0x304943,[-4221,6567,-4252,8957,-5006,8948,-4976,6557],'213'],
 [1001544,41.23,10,0xc8946d,0x334741,[180,14111,-2840,14061,-2787,10912,233,10962],'329 039'],
 [1001556,27.13,6,0xbc6444,0x47554b,[-3604,13683,-4861,13654,-4850,13189,-5166,13182,-5114,10937,-3541,10974],'545'],
 [1795001,2.13,0,0x56605e,0x263431,[-3418,7427,-2836,7424,-2835,7614,-3422,7617],''],
 [1066469,45.11,10,0xb67953,0x31463f,[4197,-8342,4201,-7948,5111,-7958,5129,-6348,2809,-6322,2785,-8325],'437 546'],
 [1002134,22.99,6,0x974939,0x37504b,[5857,-8660,5883,-6356,5129,-6348,5103,-8652],'212'],
 [1002133,22.86,6,0xb65c40,0x293835,[6597,-8669,6623,-6365,5883,-6356,5857,-8660],'212'],
 [1002132,25.74,7,0xd2ac80,0x2c3635,[7370,-8859,7398,-6374,6623,-6365,6595,-8850],'213'],
 [1002131,26.21,6,0xb26643,0x345348,[8906,-8876,8934,-6391,7398,-6374,7370,-8859],'212'],
 [1002130,25.76,7,0xbf795d,0x474341,[10142,-8890,10170,-6405,8934,-6391,8906,-8876],'214'],
 [1002129,26.26,7,0xc07158,0x273930,[11420,-6419,10170,-6405,10142,-8890,11392,-8904],'104'],
 [1002012,43.18,10,0xd4b898,0x324f49,[5537,-4297,5328,-3503,5304,-3186,4953,-3213,4936,-2981,5782,-2621,5318,-1535,2922,-2557,2894,-4253],'088 875'],
 [1002013,27.74,6,0xa4563b,0x233831,[8122,-4340,6677,-956,5318,-1535,5912,-2927,5728,-3005,5278,-3015,5304,-3186,5328,-3503,5537,-4297],'087'],
 [1002014,10.06,3,0xb26344,0x473834,[8091,-2362,7403,-2655,8122,-4340,8938,-4354],'324'],
 [1002015,27.13,6,0xa2523e,0x333b36,[10772,-2599,10653,-2323,9793,-2690,9767,-2631,9918,-2567,9718,-2098,9028,-2392,9228,-2861,8444,-3195,8938,-4354,10742,-4383],'a96']
].map(([bin,h,n,c,t,p,edge],i)=>({bin:String(bin),i,h,n,c,t,
  p:p.reduce((a,x,k)=>{if(!(k%2))a.push([x*.01,p[k+1]*.01]);return a},[]),
  faces:edge?edge.split(' ').map(([a,b,N])=>[parseInt(a,16),parseInt(b,16),+N]):[]}))
// Bridge the short gaps from mapped sidewalk end to building line. Kept
// below existing flags. Rectangles share at most one edge and stop at curb.
const aprons=[
 [[-30,-65,4,-59.54],[-.6,-86,4,-65],[-29.26,-45.38,4.32,-41.4],
  [1,-41.4,4.32,11.67],[-43.86,11.67,4.32,14.83],
  [-49,27.65,-33.36,32],[-25.26,27.65,5,32],[1.2,32,5,91.2],
  [-50.2,89.23,-34.28,92.56],[-28.89,90.61,1.2,93.93],[1.2,91.2,5,93.93],
  [-51.22,106.1,-35.3,109.97],[-28.48,106.1,4.62,109.97],[1.51,109.97,4.62,141.1]],
 [[25.82,-83.24,28.57,-64.4],[25.82,-64.4,114.22,-59.41],
  [26.18,-44.41,107.68,-42],[26.18,-42,29.72,-25.8]]
]
function flags(site,x,z){
 for(const [a,b,c,d] of aprons[site])if(x>=a&&x<=c&&z>=b&&z<=d)return -.005
 return null
}
const black=0x202423,iron=0x343838,coal=0x212523,brass=0xb09763,cream=0xdfc9a9,stone=0xb1987b
const address=['105','99','97','8','10','7','5','81','77','75','73','4','71','67','9','11','55','10','','108','160','158','156','152','148','144','100','155','153','149']
const lettering=[
 ["PUFFY’S  TAVERN","#e4d2a8","#29392f"],['NO  PARKING','#f6f1dc','#a1281e'],['ONE WAY   ➜','#fff','#191b1b'],
 ['NO STANDING','#ebf1eb','#ad241b'],['STAPLE  ST','#fcf8ea','#274f3e'],['JAY  ST','#fcf8ea','#274f3e'],
 ['F.D.N.Y.   /   SIAMESE','#edebd2','#963528'],['H U D S O N','#deceac','#314a44'],['DELIVERIES','#e0d6bd','#423f36'],
 ['F R A N K L I N','#f3d7ac','#2d3933'],['RECEIVING   1','#f1ebda','#274038'],['FREIGHT','#312a24','#c3a679'],
 ['STANDPIPE','#eeeddb','#b4271a'],['T A V E R N','#e0ce9c','#243625'],['STUDIO','#fbefe0','#242424'],['PRIVATE','#ecddc5','#2a3836']]
function surfaces(k){
 if(cache.has(k.shared))return cache.get(k.shared)
 const {T}=k,m={},rand=k.rng(1712)
 if(typeof document==='undefined')return m
 // Keep the brick, asphalt and sign atlas in generation order.
 // A cancelled build must not publish a partial sheet to the other block.
 const jobs=[]
 const paint=(w,h,draw)=>k.tex(w,h,(...args)=>{jobs.push(()=>draw(...args))})
 const tile=(N,draw)=>{let tex=paint(N,N,draw);tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex}
 const noise=document.createElement('canvas')
 noise.width=noise.height=128
 const ctx=noise.getContext('2d',{willReadFrequently:true}),pixels=ctx.createImageData(128,128)
 for(let i=0,d=pixels.data;i<d.length;i+=4){
   d[i]=d[i+1]=d[i+2]=rand()*255;d[i+3]=255
 }
 ctx.putImageData(pixels,0,0)
 function grain(C,w,s){
   C.save();C.globalAlpha=s/255
   C.fillStyle=C.createPattern(noise,'repeat')
   C.fillRect(0,0,w,w);C.restore()
 }
 const brick=tile(512,(C,w)=>{
   C.fillStyle='#ededdf';C.fillRect(0,0,w,w)
   for(let i=0;i<40;i++)for(let j=-1;j<16;j++){
     const a=183+rand()*61,x=(j+(i%2)/2)*32,y=i*12.8
     C.fillStyle='rgb('+a+','+(a-rand()*8)+','+(a-rand()*10)+')'
     C.fillRect(x+.6,y+.7,30.9,11.7)
     C.fillStyle='rgba(40,27,18,.2)';C.fillRect(x,y+12,31.3,1)
   }
   for(let i=0;i<850;i++){
     const x=rand()*w,y=rand()*w
     C.fillStyle='rgba(63,47,38,.03)';C.fillRect(x,y,rand()*15,rand()*74)
   }
   grain(C,w,22)
 })
 m.brick=new T.MeshStandardMaterial({vertexColors:true,map:brick,roughness:.89})
 // Staple Street’s asphalt remains a separate, stepped alley surface.
 const asphalt=tile(512,(C,w)=>{
   C.fillStyle='#514d46';C.fillRect(0,0,w,w)
   for(let i=0;i<1250;i++){
     const x=rand()*w,y=rand()*w,v=56+rand()*93
     C.fillStyle='rgba('+v+','+v+','+v+',.18)';C.fillRect(x,y,rand()*5,rand()*4)
   }
   for(let j=0;j<7;j++){
     C.strokeStyle='rgba(34,24,17,.45)';C.lineWidth=.35+rand()
     C.beginPath();let x=rand()*w,y=rand()*w
     for(let f=0;f<25;f++){C.lineTo(x,y);x+=rand()*7-2;y+=rand()*13-5}C.stroke()
   }
   grain(C,w,35)
 })
 m.asphalt=new T.MeshStandardMaterial({map:asphalt,roughness:.96})

 const sheet=paint(1024,1024,C=>{
   function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
   function fade(x,y,w,h,...cols){let q=C.createLinearGradient(x,y,x,y+h);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));rect(x,y,w,h,q)}
   // 16 variations on sash and steel casements, with partial shade, reflected blocks, interior lights and frame shadows.
   for(let i=0;i<16;i++){
     C.save();C.translate((i%8)*128,floor(i/8)*208)
     rect(0,0,128,208,'#252625')
     const c=['#43575b','#524e47','#47555a','#6c8186','#3c4d51','#535855','#414a4e','#403736'][i%8]
     fade(4,5,120,199,c,'#2e393b','#1a2023')
     if(i%3===1||i===6){
       rect(6,52,116,142,'#262526');for(let j=0;j<3;j++)rect(10+j*40,107,28,84,'#373432')
       rect(48,102,36,4,'#b5a477');rect(91,69,24,1,'#c3ab8a')
     }
     C.beginPath();C.moveTo(6,48+rand()*76);C.lineTo(82,rand()*36+9);C.lineTo(122,15)
     C.lineTo(122,198);C.lineTo(6,198);C.fillStyle='rgba(24,22,20,.33)';C.fill()
     if(i%3===0){let v=24+rand()*93;rect(6,7,116,v,'rgba(178,160,131,.6)')
       for(let u=8;u<v;u+=5)rect(7,u,115,1,'rgba(35,35,35,.3)')}
     for(let x=8;x<127;x+=9)rect(x,6,rand()*5,196,'rgba(220,238,230,.027)')
     if(i<8){
       for(let j=1;j<4;j++)rect(5,j*50,118,3,'#252b29')
       for(let j=1;j<3;j++)rect(j*41,6,3,195,'#222928')
     }else if(i<13)rect(62,4,5,192,'#2b302d')
     rect(4,100,120,4,'#242623');rect(5,104,118,1,'#75726a')
     fade(4,4,119,28,'#101212bd','#11111100')
     rect(4,200,120,3,'#8c8577');C.restore()
   }
   for(let i=0;i<16;i++){
     const [msg,ink,bg]=lettering[i],x=i%4*256,y=416+floor(i/4)*64
     rect(x,y,256,64,bg);C.strokeStyle=ink;C.lineWidth=1;C.strokeRect(x+5,y+5,246,54)
     C.font=(i===0||i===9?'bold 31px Georgia':'bold 38px Arial');C.fillStyle=ink;C.textAlign='center';C.textBaseline='middle';C.fillText(msg,x+128,y+33,230)
   }
   for(let i=0;i<address.length;i++) {
     let x=i%16*64,y=672+floor(i/16)*52
     rect(x,y,64,52,'#24282a');C.fillStyle='#e4d8b6';C.font='bold 29px Georgia';C.fillText(address[i],x+32,y+26,56)
   }
   // Roll gate, louvered screen, service board and oversize iron ground panes
   for(let i=0;i<4;i++){
     C.save();C.translate(i*256,776)
     fade(0,0,256,248,'#151d1f',['#5b5c53','#2c3534','#454840','#273237'][i],'#222522')
     if(i===0||i===1){for(let y=9;y<248;y+=i?12:5){rect(0,y,256,2,'#1d201fb2');rect(0,y+2,256,1,'#7e827b')}}
     else{
       for(let j=0;j<6;j++){
         rect(9+j*42,23,30,189,j%2?'#34312e':'#2b2825')
         rect(12+j*42,41,26,4,i===2?'#bda16f':'#716757')
         for(let n=0;n<4;n++)rect(12+j*42,87+n*37,28,4,'#635649')
       }
       for(let j=0;j<4;j++){for(let g=0;g<19;g++)rect(6+rand()*229,111+j*37-rand()*13,3+rand()*5,3+rand()*11,['#8e5a37','#876e46','#614839','#46403b'][g%4])}
       fade(0,0,256,248,'#77919a66','#39505836','#1c211f75')
       for(let x=0;x<257;x+=64)rect(x,0,6,248,'#202420')
       for(let y=0;y<248;y+=61)rect(0,y,256,5,'#222425')
     }
     C.restore()
   }
 })
 m.sheet=new T.MeshStandardMaterial({map:sheet,roughness:.59,metalness:.06})
 // Splashback and fine seams on ground-height masonry. Reuse a narrow
 // 3.36 m run of painted brick instead of filling the block with decals.
 const clinker=tile(256,C=>{
   for(let j=0;j<21;j++)for(let i=-1;i<16;i++){
      const x=(i+j%2*.5)*16,y=j*12
      C.fillStyle='rgba(76,48,31,'+(.035+rand()*.16)+')'
      C.fillRect(x,y,15,11)
      C.fillStyle='rgba(40,30,22,.27)';C.fillRect(x,y,15,1)
      C.fillStyle='rgba(249,218,176,.23)';C.fillRect(x,y+1,15,.6)
   }
   for(let i=0;i<2750;i++){
     let a=rand(),x=rand()*256,y=256*(1-a*a)
     C.fillStyle=i%6?'rgba(30,21,15,.08)':'rgba(237,226,196,.19)'
     C.fillRect(x,y,rand()*4,rand()*4)
   }
   for(let i=0;i<240;i++){
     let x=rand()*256,y=256-rand()*92
     C.fillStyle='rgba(21,16,12,.048)';C.fillRect(x,y,rand()*9,256-y)
   }
 })
 m.grime=new T.MeshBasicMaterial({map:clinker,transparent:true,depthWrite:false})
 m.grime.userData.noShadow=true
 const shade=paint(128,128,C=>{
   let q=C.createLinearGradient(0,0,0,128)
   q.addColorStop(0,'rgba(27,18,10,.77)');q.addColorStop(.28,'rgba(39,30,22,.38)');q.addColorStop(1,'rgba(46,33,21,0)')
   C.fillStyle=q;C.fillRect(0,0,128,128)
 })
 m.shade=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 m.shade.userData.noShadow=true
 jobs.push(()=>cache.set(k.shared,m))
 if(k.phases)k.phases(...jobs)
 else for(const job of jobs)job()
 return m
}
// Franklin Street storefronts. The bay order runs left to right as seen
// from the sidewalk. Heights are relative to the measured local apron.
const fronts={
 // bays, doors, iron or timber, accents, step count, step bounds in bays
 19:[7,[1,5],0x465962,0xbcb4a0],
 20:[3,[0,1],0x146460,0x31938b],
 21:[3,[2],0x383734,0x766856],
 22:[3,[2],0x677568,0x9f9a89,5,2,3],
 23:[6,[1,4],0x49847a,0x82af97,3,0,6],
 24:[4,[2],0x68463b,0x986845,2,0,1],
 25:[4,[1,3],0x506269,0x898676],
 26:[6,[4],0x364446,0xb7a893],
 27:[9,[1,4,7],0x2b5148,0x4b7367,4,0,9],
 28:[3,[2],0x65483c,0xaaa5a0],
 29:[7,[0,4],0x6c3937,0x9e7666,3,0,7]
}
// Raised loading platforms and street steps share the exact same nosing
// and width calculation in geometry and in the player's grade query.
const stoops={}
for(let lot of lots.slice(19)){
 const [n,,,,count,l,r]=fronts[lot.i]
 if(!count)continue
 const [a,b]=lot.faces[0],[x,z]=lot.p[a],[u,v]=lot.p[b],w=hypot(u-x,v-z)
 stoops[lot.i]={x,z,c:(u-x)/w,s:(v-z)/w,left:l*w/n+.065,right:r*w/n-.065,count,
   tread:lot.i===22?.261:.296,landing:lot.i===22?.345:.551,rise:lot.i===23?.156:.158}
}
const stairs=Object.values(stoops)
const sugarPiers=[.753,3.034,5.111,7.482,10.878,13.945,16.873,19.816,22.59,25.353]
const dockL=7.101,dockR=14.21
for(const [id,t] of Object.entries(stoops)){
   const i=+id
   t.extent=t.landing+t.tread*(t.count-1)
   t.rails=[t.left+.131,t.right-.131]
   if(i===23)t.rails.push((t.left+t.right)/2,(t.left+t.right)*5/6)
   if(i===27){
      t.dock=true
      t.rails.push(dockL-.091,dockR+.084)
   }
}
function franklinEdges(x,z){
   for(const t of stairs){
      const d=(z-t.z)*t.c-(x-t.x)*t.s
      if(d<0||d>t.extent+.12)continue
      const u=(x-t.x)*t.c+(z-t.z)*t.s
      if(u<t.left-.142||u>t.right+.142)continue
      // End rails sit on the last centimetres of each loading apron.
      // Keep an approach in front of every individual run of steps.
      for(const q of t.rails)if(abs(u-q)<.201)return true
      if(t.dock&&u>dockL&&u<dockR){
         if(d>t.extent-.144||abs(u-10.503)<.85)return true
      }
   }
   return false
}
function atFranklin(x,z){
 for(const t of stairs){
   const d=(z-t.z)*t.c-(x-t.x)*t.s
   if(d<0||d>t.landing+t.tread*(t.count-1))continue
   const u=(x-t.x)*t.c+(z-t.z)*t.s
   if(t.dock&&u>=dockL&&u<=dockR)return t.rise*t.count
   if(u>=t.left&&u<=t.right)return t.rise*(t.count-max(0,Math.ceil((d-t.landing)/t.tread)))
 }
 return flags(1,x,z)
}
function showroomSurfaces(k,m){
 if(m.rooms||typeof document==='undefined')return
 const {T}=k,r=k.rng(509657)
 const map=k.tex(1024,512,c=>{
   function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   const tones=[['#544536','#b99872'],['#7d7369','#ddcfbd'],['#523821','#f2b852'],['#1c1a26','#372735'],
     ['#886b58','#cfb79e'],['#302b2b','#625447'],['#5c4f46','#af9574'],['#43444a','#99938b']]
   for(let j=0;j<8;j++){
     const [dark,light]=tones[j],x=j*128
     const field=c.createLinearGradient(0,0,0,254)
     field.addColorStop(0,dark);field.addColorStop(.34,light);field.addColorStop(1,dark)
     fill(x,0,128,256,field)
     for(let t=0;t<128;t++)fill(x+t,0,.65,255,'rgba(20,11,8,'+(.07*r())+')')
     if(j===2||j===3||j===5){
       for(let t=0;t<17;t++)fill(x+7.4*t,0,1.51,256,'#23181c31')
     }
     const spot=c.createRadialGradient(x+64,61,4,x+64,61,68)
     spot.addColorStop(0,j===3?'#db173968':'#ffebbe70');spot.addColorStop(1,'#fff5de00')
     fill(x,0,128,182,spot)
     if(j===0||j===6)for(let t=0;t<4;t++){
       fill(x+t*32,0,1.25,256,'#513a2f8e');fill(x+t*32+1,0,.95,256,'#fff4d64c')
     }
     const bevel=c.createLinearGradient(x,0,x+128,0)
     for(let [v,a]of [[0,.21],[.11,.07],[.4,0],[.915,.03],[1,.19]])bevel.addColorStop(v,'rgba(18,10,21,'+a+')')
     fill(x,0,128,256,bevel)
     fill(x,238,128,14,'#180e1239')
   }
   for(let j=0;j<8;j++){
     const x=j*128
     fill(x,256,128,128,['#e9e6d9','#a7704b','#f3cd76','#e7dac6','#f7ede6','#2d5650','#a2a6ad','#edb98a'][j])
     if(j===2){
       for(let a=0;a<32;a++)fill(x+4*a,256,2,128,'#ffea9b2e')
       for(let i=0;i<96;i++)fill(x+r()*126,256+r()*126,2,2,'#61420d1c')
     }else if(j===6){
       for(let a=0;a<32;a++){
          const y=256+a*4
          fill(x,y,128,1.4,'#46423952');fill(x,y+2,128,.8,'#fff6ee96')
       }
     }else{
       fill(x+9,264,110,112,['#c69d66','#744442','#d5a246','#263a43','#7e6058','#ad8547','#878481','#be583c'][j])
       for(let a=0;a<8;a++){
         const b=11+r()*70
         fill(x+b,266+r()*46,8+r()*29,25+r()*37,['#17242e95','#bd4933b5','#f8df9ae4','#e5e7dea2'][a%4])
       }
     }
   }
   c.textAlign='center';c.textBaseline='middle'
   const names=[['GURHAN','#271d17','#f6ce84','32px Georgia'],['GURHAN','#241915','#edc679','bold 34px Georgia'],
     ['ACTION  BLACK','#211f25','#f9e4e6','bold 30px Arial'],['PATRON OF THE NEW','#1a1716','#eee1d1','19px Arial'],
     ['160','#1f4546','#f5d596','26px Georgia'],['100   HUDSON','#484034','#e1ccaa','28px Georgia'],
     ['F R A N K L I N','#c6c2b6','#34312d','22px Georgia'],['1 5 5','#294138','#e7d7ac','32px Georgia']]
   names.forEach(([t,bg,color,f],j)=>{
     let x=j%4*256,y=384+64*floor(j/4)
     fill(x,y,256,64,bg);c.font=f;c.fillStyle=color
     c.fillText(t,x+128,y+(j===1?23:33),232)
     if(j===1){c.font='bold 17px Georgia';c.fillText('A T E L I E R',x+128,y+50,205)}
   })
 })
 m.rooms=new T.MeshBasicMaterial({map})
 m.rooms.userData.noShadow=true
 m.warm=new T.MeshBasicMaterial({color:0xffebba})
 m.milk=new T.MeshBasicMaterial({color:0xf6f1eb})
 m.redLight=new T.MeshBasicMaterial({color:0xff465a})
 m.reflection=new T.MeshStandardMaterial({color:0x68787c,roughness:.31,metalness:.14,
    transparent:true,opacity:.21,depthWrite:false})
 m.reflection.userData.noShadow=true
 m.reflection.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 view=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 p=cameraPosition-view*length(vViewPosition);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     float facing=clamp(dot(view,n),.024,1.);
     vec2 slope=-vec2(dot(view,vec3(n.z,0.,-n.x)),view.y)/facing;
     vec3 sky=vec3(.56,.65,.72);
     vec3 mirror=mix(vec3(.128,.116,.105),sky,smoothstep(.35,.47,slope.y));
     #ifdef CITY_LOCAL_GLASS
       mirror=mirrorVista(p,n,slope,mirror,sky,.89);
     #endif
     outgoingLight=.32*outgoingLight+1.022*mirror*vec3(.89,.975,1.05);
     diffuseColor.a=.294+.476*pow(1.-facing,2.);
     #include <opaque_fragment>`)
 }
 m.reflection.customProgramCacheKey=()=>'FranklinDisplay'
 m.upper=new T.MeshStandardMaterial({map:m.sheet.map,emissiveMap:m.sheet.map,emissive:0x9ca5ab,
   roughness:.485,metalness:.076})
 window.CityCasement?.(k,m.upper,'Tribeca loft',`
   vec2 atlas=vec2(uvSash.x,1.-uvSash.y)*1024.;
   vec2 slotSize=vec2(128.,208.);
   vec2 within=mod(atlas,slotSize);
   vec2 typ=floor(atlas/slotSize);
   batchSash=typ.x+typ.y*8.;
   vec2 pix=max(fwidth(atlas),vec2(.75));
   vec2 frame=min(within,slotSize-within);
   float factory=1.-step(1.,typ.y);
   vec2 base=vec2(20.-abs(mod(within.x-1.,41.)-20.5),25.-abs(mod(within.y-1.,50.)-25.));
   vec2 loft=vec2(typ.x<=4.?abs(within.x-64.):128.,abs(within.y-102.));
   vec2 edge=min(frame-vec2(5.5,6.5),mix(loft-2.35,base-1.45,factory));
   vec2 openGlass=smoothstep(-.54*pix,.62*pix,edge);
   clearSash=openGlass.x*openGlass.y*(1.-.39*smoothstep(4.,24.,max(pix.x,pix.y)));
   cellSash=mix((within-vec2(1.,2.))/vec2(63.,100.),(within-1.)/vec2(41.,50.),factory);`)
}
function build(k,b,lod,alley){
 const {T,box:B,group:G,plane:P,rod:R}=k,near=lod===0,r=k.rng(782),m=near?surfaces(k):{}
 if(near&&!alley){
   if(k.phases)k.phases(()=>showroomSurfaces(k,m),()=>window.CityVaultLights?.(k))
   else showroomSurfaces(k,m)
 }
 const mat=new T.Matrix4(),vec=new T.Vector3(),panel=new T.PlaneGeometry()
 function patch(x,y,z,w,h,material,u=0,v=0,U=1,V=1,angle=0,flat=false){
   let uv=panel.attributes.uv;uv.setXY(0,u,V);uv.setXY(1,U,V);uv.setXY(2,u,v);uv.setXY(3,U,v)
   if(flat)mat.makeRotationX(-H);else mat.makeRotationY(angle)
   k.add(panel,material||iron,mat.scale(vec.set(w,h,1)).setPosition(x,y,z))
 }
 function decal(x,y,z,w,h,u,v,a,d,angle){patch(x,y,z,w,h,m.sheet,(u+1.5)/1024,1-(v+d-1.5)/1024,(u+a-1.5)/1024,1-(v+1.5)/1024,angle)}
 const sign=(i,x,y,z,w,h,angle)=>decal(x,y,z,w,h,i%4*256,416+floor(i/4)*64,256,64,angle)
 const no=(i,x,y,z,w=.24)=>decal(x,y,z,w,w*.79,i%16*64,672+floor(i/16)*52,64,52)
 const gate=(i,x,y,z,w,h)=>decal(x,y,z,w,h,i*256,776,256,248)
 function shade(x,y,z,w,h){if(near)patch(x,y-h/2,z,w,h,m.shade||black)}
 function shell({p,h,c,i:id,faces}){
   const mesh=new T.ExtrudeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))),{bevelEnabled:false,depth:h+.38})
   mesh.rotateX(-H);mesh.translate(0,-.38,0)
   const {position:v,normal:n,uv}=mesh.attributes,colors=[],wall=new T.Color(c),roof=new T.Color(r()<.43?0x86847e:0xaba89e)
   if(near&&id>=19){
     // Open the actual surveyed edges only. Keep the back walls, roof,
     // underside and loft storeys of this extrusion intact.
     const y=id===27?h-.117:id===28?3.042:h>40?4.872:4.252
     const match=(j,[x,z])=>abs(v.getX(j)-x)<.001&&abs(v.getZ(j)-z)<.001
     for(let j=0;j<v.count;j+=3){
       if(abs(n.getY(j))>.1)continue
       if(!faces.some(([a,b])=>[j,j+1,j+2].every(q=>match(q,p[a])||match(q,p[b]))))continue
       for(let q=j;q<j+3;q++)if(v.getY(q)<0)v.setY(q,y)
     }
   }
   for(let i=0;i<v.count;i++){
     let x=v.getX(i),y=v.getY(i),z=v.getZ(i),up=n.getY(i)>.8
     uv.setXY(i,(up?x:(x*n.getZ(i)-z*n.getX(i)))/3.36,(up?z:y)/3.36)
     const col=up?roof:wall,a=up?.87:y<0?.66:1.23
     colors.push(col.r*a,col.g*a,col.b*a)
   }
   mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   k.add(mesh,m.brick||c)
   mesh.dispose()
 }
 // Corbelled voussoirs, arched spandrels and fittings
 function arch(x,y,z,w,h,c,d=.13,o=.14,count=14,fill=true){
   if(fill){
    const s=new T.Shape();s.moveTo(-w/2,-.002);s.lineTo(w/2,-.002);s.absellipse(0,0,w/2,h,0,PI,false)
    const g=new T.ShapeGeometry(s,12);g.translate(x,y,z-.014);k.add(g,coal);g.dispose()
   }
   for(let j=0;j<count;j++){
    let a=PI*j/count,b=PI*(j+1)/count,u=x+w/2*cos(a),v=x+w/2*cos(b),f=y+h*sin(a),g=y+h*sin(b)
    B((u+v)/2,(f+g)/2,z,hypot(u-v,f-g)+d*.15,d,o,j===floor(count/2)&&count%2?cream:c,0,0,atan2(g-f,v-u))
   }
 }
 const lamp=new T.SphereGeometry(1,6,4)
 function fixture(x,y,z) {
    B(x,y,z,.108,.15,.12,iron);B(x,y+.084,z+.083,.164,.062,.24,iron)
    k.add(lamp,0xf0dfbd,mat.makeScale(.074,.08,.074).setPosition(x,y-.028,z+.14))
 }
 function pipe(x,h,t,start=.2){
   R(x,start,.225,x,h-.28,.225,.052,t,6);R(x,h-.28,.225,x,h,.06,.056,t,6)
   for(let y=start+.25;y<h-.23;y+=2.7){B(x,y,.13,.076,.048,.17,t);R(x,y,.225,x,y+.085,.225,.069,iron,6)}
 }
 function siamese(x){
   const red=0x982b24
   R(x,.61,.07,x,.61,.325,.069,red)
   R(x-.124,.61,.328,x+.124,.61,.328,.05,red)
   for(let f of [-1,1])R(x+f*.095,.61,.31,x+f*.141,.61,.426,.056,brass,7)
   sign(6,x,.836,.216,.45,.116)
 }
 function escape(x,w,lo,step,n){
   for(let j=1;j<n;j++){
     let y=lo+(j-1)*step+.29
     B(x,y,.603,w,.081,1.06,iron)
     for(let yy of [y+.14,y+.83])B(x,yy,1.12,w,.036,.04,black)
     for(let u=-w/2;u<=w/2+.001;u+=w/13)P(x+u,y+.47,1.125,.029,.82,black)
     for(let f of [-1,1]){
       let q=x+f*w/2
       B(q,y+.83,.586,.026,.04,1.06,black);B(q,y+.42,1.123,.031,.86,.033,iron)
       B(q,y-.346,.52,.041,.043,1.08,black,0,-.73)
     }
     if(j===n-1)break
     let side=j%2===1?1:-1,run=w*.63
     for(let d of [.36,.82]){
       B(x,y+step*.5,d,hypot(step,run),.081,.055,black,0,0,atan2(step,side*run))
       if(d>.7)B(x,y+step*.5+.65,d,hypot(step,run),.032,.03,iron,0,0,atan2(step,side*run))
     }
     for(let v=1;v<12;v++){
       let a=v/12;B(x+side*(a-.5)*run,y+a*step,.59,.15,.027,.464,iron)
     }
   }
 }
 function stable(w,t){ // 9 Jay folding motor door
   const span=w-.98
   B(w*.5,2.39,.086,span+.1,4.85,.186,coal)
   for(let j=0;j<3;j++){
     let x=w*.5+(j-1)*span/3,u=span/3-.05
     B(x,2.4,.192,u,4.6,.07,t)
     for(let f of [-1,1]){
       B(x+f*u*.229,2.81,.246,u*.39,2.68,.044,0x3e4b47)
       for(let i=0;i<4;i++)B(x+f*u*.229,1.85+i*.648,.271,u*.345,.601,.014,[0x64665a,0x898d81,0x929386,0x818575][(i+j)%4])
       B(x+f*u*.229,.78,.24,u*.38,.89,.028,0x45524d)
       B(x+f*u*.229,.78,.263,u*.32,.76,.028,t)
       for(let y of [.51,2.36,4.06])B(x+f*(u*.5-.04),y,.252,.098,.159,.062,iron)
     }
     if(!j){R(x+.76,.92,.315,x+.76,1.33,.315,.019,brass,6);no(14,x+.76,1.59,.31)}
   }
   B(w/2,4.88,.14,span+.16,.238,.29,t)
   for(let j=0;j<14;j++)B((w-span)/2+(j+.5)*span/14,4.879,.307,.095,.101,.047,iron)
   for(let x of [.25,w-.25]){
     B(x,.247,.132,.474,.49,.295,0xba8d25);fixture(x,4.011,.281)
   }
   B(w/2,.034,.315,span,.06,.642,0x89877d)
 }
 function franklin(i,w,count,lo,side){
   const [N,entries,paint,accent]=fronts[i],n=side?count:N,a=w/n,st=side?null:stoops[i],rise=st?st.rise*st.count:0
   const ht=lo-.538,jamb=i===23?.325:i===26?.328:i===29?.343:.249,bronze=0xa77b4d
   const r=k.rng(i*721997+113),S=[-1,1],shop=i===20,art=i===21,club=i===23,clothes=i===29,canopy=i===27
   const rear=side?3.15:art?4.52:canopy||clothes||club?5.56:shop?3.64:3.17
   const base=st&&st.left<.1&&st.right>w-.11?rise:0
   const light=(club?m.redLight:art||canopy?m.milk:m.warm)||cream
   const metal=shop?brass:accent
   function image(j,x,y,z,W,H,angle=0){
      const t=j<8?0:j<16?256:384+floor((j-16)/4)*64,X=j<16?128*(j%8):256*(j%4),U=j<16?128:256,V=j<8?256:j<16?128:64
      patch(x,y,z,W,H,m.rooms,(X+1.5)/1024,1-(t+V-1.5)/512,(X+U-1.5)/1024,1-(t+1.5)/512,angle)
   }
   function frame(x,y,z,W,H,p,j){
      B(x,y,z,W+.093,H+.093,.061,p);image(j,x,y,z+.035,W,H)
   }
   function lightBox(x,y,z,W,H){
      B(x,y,z,W,H,.111,shop?0x88663e:iron)
      B(x,y-H*.401,z,W-.06,.053,.115,light)
   }
   function leaves(x,y,z){
     B(x,y+.229,z,.45,.471,.47,0x715443)
     B(x,y+.451,z,.481,.057,.49,0x9f8371)
     for(let q=0;q<11;q++){
       const d=q*2.41,L=.27+r()*.44,a=x+sin(d)*L*.38,b=y+.583+L*.715,v=z+cos(d)*L*.38
       R(x,y+.45,z,a,b,v,.016,0x415039,4)
       mat.makeRotationFromEuler(new T.Euler(.51+q*.013,d,0,'YXZ'))
       k.add(lamp,q%2?0x667d42:0x42643c,mat.scale(vec.set(.092,L*.42,.074)).setPosition(a,b,v))
     }
   }
   function consoleTable(u,H,D,len,hue){
     B(u,H,D,len,.105,.66,hue)
     for(const s of S)B(u+s*(len*.44),H*.5,D,.061,H,.529,bronze)
     for(let q=0;q<6;q++){
       const y=.185+r()*.16
       B(u+q*.087-len*.287,H+.051+y*.5,D,.074,y,.213,[0x8f4736,0xd6b99b,0x2a3d45][q%3])
     }
     R(u+len*.317,H+.04,D,u+len*.317,H+.61,D,.021,brass,6)
     R(u+len*.317,H+.424,D,u+len*.317,H+.613,D,.164,light,10)
   }
   // Deep, lit display rooms behind the street glass. The two corner
   // returns have independent end bays to avoid clipping the neighbour.
   B(w/2,base-.198,-rear/2,w-.028,.422,rear+.098,i===22?stone:0x947b63)
   B(w/2,ht-.057,-rear/2,w-.039,.098,rear+.036,0xa5987d)
   B(w/2,ht+.254,.016,w-.035,.592,.371,paint)
   const wall=shop?2:club?3:clothes?5:art||canopy?1:i===25?4:i===28?7:i===19?0:6
   for(const s of S){
     const x=(s<0?.064:w-.064)
     B(x,ht/2,-rear*.5,.081,ht,rear,i===22?0xa49370:0x876b5a)
     image(wall,x-.046*s,ht/2,-rear*.5,rear-.055,ht,-H*s)
   }
   for(let j=0;j<n;j++){
     const l=canopy?sugarPiers[j]:j*w/n,a=canopy?sugarPiers[j+1]-l:w/n
     const x=l+a*.5,A=a-jamb-.068,front=side?j===floor(n*.5):entries.includes(j)
     const y0=st&&x>st.left&&x<st.right?rise:.038
     const header=ht-(i===26?1.12:shop?.788:club?.83:i===22?.65:.72),kick=y0+(front?.054:i===22?.705:i===25?.71:club?.54:shop?.774:.39)
     image(wall,x,ht/2,-rear,a+.001,ht)
     if((j+1)%2===0||w<10){
       B(x,ht-.191,-1.93,.065,.268,.085,coal)
       lightBox(x,ht-.347,-1.93,min(a-.46,club?1.47:canopy?2.16:.793),.128)
     }
     if(i===19||i===26){
       const inner=i===26?0x533833:0x454039
       if(!front&&(j+side)%3===0){
         // Letterboxes and a narrow lobby directory under a picture light.
         B(x,1.608,-rear+.113,A*.79,2.371,.179,inner)
         for(let col of [-1,0,1])for(let row=0;row<8;row++){
           const y=.738+.25*row,u=x+col*A*.24
           B(u,y,-rear+.236,A*.229,.226,.095,0x876f54)
           B(u,y+.021,-rear+.291,.166,.062,.018,0xcbbb96)
         }
         lightBox(x,2.976,-rear+.413,1.378,.102)
       }else if(front){
         B(x,1.596,-rear+.164,1.91,3.19,.231,inner)
         for(let s of S){
           B(x+s*.431,1.507,-rear+.291,.839,2.99,.058,0x6a6962)
           B(x+s*.129,1.631,-rear+.352,.034,.827,.076,brass)
         }
         B(x,3.477,-rear+.26,.589,.094,.105,light)
       }else{
         if(j%3===2)consoleTable(x,.86,-1.996,A*.763,inner)
         else leaves(x,.066,-1.189)
         frame(x,2.082,-rear+.096,.905,1.327,brass,j%2?9:13)
       }
       if(i===19&&!front)image(14,x,header-.388,-.241,A-.04,.792)
       B(x,.163,-rear+.069,a-.02,.316,.113,inner)
     }else if(art||i===24||i===25||canopy){
       if(!front&&!(canopy&&j%2))frame(x,base+1.934,-rear+.134,min(1.75,A*.818),1.55,0x43362f,8+[0,1,3,4,5,7][floor(6*r())])
       else{
         B(x,base+1.304,-rear+.084,1.102,2.56,.086,0x564632)
         B(x,base+1.985,-rear+.154,.921,.957,.095,0x726f65)
       }
       if(i===24&&!front){
         B(x,.743,-1.684,A-.35,1.417,.598,0x473732)
         for(let q=0;q<11;q++){
           const h=.134+r()*.316
           B(x+(q-5)*.153,1.459+h/2,-1.621,.105,h,.186,[0xbfb5a7,0x9d5137,0x978768][q%3])
         }
       }else if(i===25&&!front){
         consoleTable(x,.873,-2.122,A*.815,0x7c553c)
         if(j===2)leaves(x-.915,.071,-.891)
       }else if(!front&&!canopy){
         B(x,base+.692,-1.957,.914,1.33,.867,art?0xcac4b7:canopy?0x816950:0xae9782)
         B(x,base+1.37,-1.957,1.05,.068,.981,light)
         if(j%2||art){
           const stone=art?0xa37858:j===0?0x414443:0xceb08c
           k.add(lamp,stone,mat.makeScale(.207,.397,.225).setPosition(x,base+1.794,-1.962))
           R(x,base+2.041,-1.962,x,base+2.303,-1.962,.084,bronze,8)
         }else for(let f of S)B(x+f*.147,base+1.71,-1.957,.258,.59,.36,iron,0,0,.25*f)
       }
       if(canopy){
         if(j===3||j===5)B(x,.948,-2.67,1.852,.629,.87,0x75624c)
         B(x,ht-.184,-3.775,a-.037,.252,.288,cream)
         if(j%2)R(x,base,-3.775,x,ht-.191,-3.775,.159,iron,8)
       }
     }else if(shop){
       for(let g=0;g<4;g++){
         const sy=.72+g*.48
         B(x,sy,-rear+.228,a-.21,.093,.429,0x573921)
         B(x,sy+.026,-rear+.457,a-.214,.036,.035,light)
       }
       if(j===0)image(5,x,1.782,-.188,A,2.779)
       if(j===2){
         // A gilded shop-window niche with jewellery busts under warm spots.
         B(x,1.996,-.592,A,2.159,.127,0x754c2c)
         image(10,x,2.05,-.516,A-.28,1.694)
         B(x,1.163,-.274,A-.104,.14,.61,cream)
         for(let d of [-1,0,1]){
           let v=x+d*.32,z=-.241,y=1.46+(d?0:.136)
           B(v,1.272,z,.221,.082,.222,0xc69957)
           k.add(lamp,0xeee1ba,mat.makeScale(.143,d?.237:.36,.109).setPosition(v,y,z))
           for(let s of S)R(v+.121*s,y+.086,z+.081,v,y-.104,z+.117,.012,light,4)
         }
         B(x,2.899,-.133,A-.303,.059,.153,light)
       }
     }else if(club){
       if(j>=3){
         B(x,base+.426,-3.21,.797,.276,2.123,coal)
         for(let f of S){
           B(x+f*.349,base+.615,-3.21,.043,.062,2.014,light)
           R(x+f*.296,base+.481,-3.915,x+f*.296,base+1.533,-3.671,.052,iron,5)
         }
         B(x,base+1.51,-3.65,.681,.234,.152,0x402c3a)
         B(x,ht-.294,-3.854,a-.34,.059,.08,light)
         for(let q=1;q<4;q++){
           B(x,base+.66+q*.623,-rear+.261,a-.24,.054,.289,0x232129)
           for(let l of S)B(x+l*.468,base+.794+q*.623,-rear+.238,.436,.202,.241,0x883443)
         }
       }else if(j===0){
         B(x+1.146,base+.547,-2.627,3.5,1.087,.72,0x473040)
         B(x+1.146,base+1.106,-2.627,3.614,.073,.821,0xbcaa97)
         image(18,x+1.18,base+2.372,-rear+.03,2.63,.631)
       }else if(j===2){
         leaves(x,base,-1.213)
         for(let l=0;l<4;l++)B(x+(l-1.5)*.161,base+1.733,-2.249,.043,2.659,.042,light)
       }
     }else if(clothes&&j>0){
       if(!front){
         B(x,base+2.168,-1.823,A-.238,.052,.06,bronze)
         for(const s of S)B(x+(A/2-.133)*s,base+1.146,-1.823,.04,2.099,.049,iron)
         for(let q=0;q<7;q++){
           const u=x+(q-3)*(A-.49)/7,col=[0xb5ac9d,0x4e403c,0x262424,0x814733,0x655b51,0xccc1a7][floor(r()*6)]
           B(u,base+1.959,-1.818,.026,.374,.044,brass)
           B(u,base+1.32,-1.819,.156,.94+r()*.46,.451,col,.15+r()*.31)
         }
       }
       B(x,base+.21,-3.741,a-.38,.372,.729,0x5d4234)
       if(j%2)image(12,x,base+2.276,-rear+.039,1.228,1.742)
     }
     // Individual treatments for the pair of closed carriage doors,
     // steel freight gate, timber blinds and the arched Lipton entry.
     if(i===28){
       const c=j===0?0x83818a:0xaca6a7
       B(x,1.485,.078,a-.028,3.02,.175,c)
       for(let s of S){
         const u=x+s*A*.248
         B(u,1.362,.177,A*.428,2.329,.041,0x888386)
         if(j!==2)for(const d of S)B(u,1.368,.208,.081,2.498,.044,c,0,0,d*.418)
         else B(u,1.866,.213,A*.365,1.169,.038,0x728086)
         B(x+s*.102,1.171,.257,.043,.463,.06,brass)
       }
       B(x,2.93,.151,a-.12,.267,.117,accent)
       if(j===2)no(i,x,2.989,.216,.284)
       continue
     }
     if(i===24&&j===0){
       gate(0,x,ht*.5,.067,A,ht-.09)
       B(x,ht-.119,.239,A+.086,.241,.372,iron)
       sign(10,x,1.671,.116,1.002,.217);continue
     }
     if(clothes&&j===0){
       B(x,ht/2,.047,a-.071,ht,.18,stone)
       arch(x,2.726,.206,A*.835,A*.411,accent,.22,.181,15)
       B(x,1.552,.151,A*.827,2.33,.125,0x8d4e2d)
       for(let s of S){
         B(x+s*A*.191,2.167,.221,A*.329,.831,.063,0x302320)
         B(x+s*A*.189,1.039,.22,A*.333,.651,.041,0x673225)
         B(x+s*.097,1.557,.315,.035,.396,.09,brass)
       }
       no(i,x,2.891,.276,.256);continue
     }
     if(i===22&&!front||i===25&&j===0||i===26&&j%2===1&&!front){
       const shadeH=header-kick-(i===22?.182:.561)
       image(14,x,header-shadeH/2,-.178,A-.068,shadeH)
       B(x,header-shadeH,-.162,A,.076,.067,accent)
     }
     if(canopy&&[2,3,5,6].includes(j)){
        B(x,2.253,-.249,A-.03,2.603,.059,0x827b6a)
        for(let q=0;q<31;q++)B(x,1.047+q*.079,-.211,A-.057,.011,.032,0xafa795)
     }
     const trans=ht-header-.083
     patch(x,header+trans/2+.06,.036,A,trans,m.reflection)
     B(x,header,.083,A+.074,.104,.192,paint)
     if(club||canopy||shop||i===26)B(x,header+trans/2+.03,.081,.054,trans,.106,paint)
     if(canopy){
        const N=Math.ceil(A/.197)
        for(let q=1;q<N;q++)B(x-A*.5+q*A/N,header+trans*.5+.011,.071,.016,trans,.041,paint)
        for(let q=1;q<4;q++)B(x,header+trans*q/4,.094,A,.013,.031,paint)
     }
     const door=min(1.677,A-.044),recess=front?-.168:.028
     if(front){
       const D=min(2.663,header-kick-.083)
       B(x,kick-.056,.056,A+.02,.136,.393,0xbcb6a9)
       B(x,kick+D,recess+.038,door,.128,.119,paint)
       for(let s of S){
         const u=x+door*.5*s
         B(u,(kick+header)/2,-.007,.122,header-kick,.43,paint)
         const q=(A-door)/2
         if(q>.087)patch(u+s*q/2,(header+kick)/2,.033,q,header-kick,m.reflection)
         B(x+s*.122,kick+1.173,recess+.124,.032,.659,.045,metal)
         for(let h of [kick+.871,kick+1.421])B(x+s*.122,h,recess+.066,.037,.036,.136,brass)
       }
       B(x,kick+D*.5,recess+.015,.084,D,.101,paint)
       B(x,kick+.148,recess+.036,door-.06,.305,.079,paint)
       patch(x,(kick+header)*.5,recess,door,header-kick,m.reflection)
       if(j===entries[0]&&i!==26||side)no(i,x,header+.241,.118,.321)
       if(shop&&j===1)image(20,x,header+.251,.132,.437,.187)
       if(canopy&&j===4)image(23,x,header+.283,.135,.684,.224)
       if(i===26&&!side)image(21,x,header+.521,.164,1.402,.302)
     }else{
       B(x,kick*.5,.023,a-.167,kick,.217,paint)
       B(x,kick-.038,.079,A+.079,.095,.196,accent)
       patch(x,(kick+header)/2,.034,A,header-kick,m.reflection)
       if(shop)image(16,x,1.012,.057,A-.098,.327)
       if(i===25||i===19||i===26||i===24)B(x,(kick+header)/2,.057,.064,header-kick,.124,paint)
       if(i===23)for(let s of S)B(x+s*A*.377,(kick+header)*.5,.075,.059,header-kick,.099,accent)
       if(clothes&&j===2)image(19,x,1.711,.057,A*.913,.281)
     }
     for(let s of S)B(x+s*A*.5,ht/2,.094,.085,ht,.204,paint)
   }
   // Pressed capitals and bases vary by material and the scale of the bay.
   for(let j=0;j<=n;j++){
     // At the club's east lot line two full plinths projected into
     // one another. Keep the broadest cap on its own side of the join.
     if(canopy&&[0,3,5,7,9].includes(j))continue
     const jambInset=(i===23&&j===n||i===24&&!j)?.231:.136
     const x=canopy?sugarPiers[j]:j===0?jambInset:j===n?w-jambInset:a*j,centre=club&&j===3,flat=i===19||i===26||clothes&&[1,4].includes(j)
     const d=centre?.702:i===26?.513:flat?.483:i===28?.186:.247,finish=centre?0xb96248:flat?0xb9a993:paint
     B(x,ht*.5,.103,d,ht,.397,finish)
     B(x,.323,.13,d+.132,.673,.516,flat||centre?stone:paint)
     B(x,.68,.168,d+.182,.101,.541,flat?cream:accent)
     B(x,ht-.199,.167,d+.123,.38,.498,finish)
     B(x,ht-.351,.176,d+.198,.075,.552,accent)
     if(centre){
       for(let l=0;l<10;l++)B(x,.933+l*.321,.314,d-.036,.016,.025,0x925332)
       for(let s of S)B(x+s*.262,ht+.178,.343,.07,.418,.13,metal)
     }else if(shop||i===22||club||canopy){
       R(x,.69,.311,x,ht-.32,.311,i===22?.15:.126,paint,10)
       for(let y of [.714,.816,ht-.456,ht-.399])R(x,y,.311,x,y+.048,.311,.158,accent,8)
       if(shop||i===22)for(let s of S)B(x+s*.061,ht*.544,.443,.017,ht-1.349,.034,accent)
     }else if(i!==28)for(let s of S)B(x+s*d*.281,ht*.54,.296,.039,ht-1.17,.047,flat?cream:accent)
     if(entries.includes(j)&&i!==28)fixture(x,ht-.599,.419)
   }
   for(let [y,c,d,v]of [[ht+.021,paint,.401,.152],[ht+.349,accent,.419,.114],[ht+.441,paint,.524,.101]])
      B(w/2,y,d*.45,w+.041,v,d,c)
   shade(w/2,ht+.388,.378,w,.531)
   if(shop){
     B(.99,3.608,.941,.048,.634,1.436,0x312524)
     for(let s of S){
       image(17,.99+s*.028,3.616,.941,1.351,.583,s*H)
       B(.99,3.602+s*.303,.941,.079,.037,1.46,brass)
     }
     B(.99,3.998,.894,.066,.083,1.669,coal)
     for(let z of [.641,1.327])B(.99,3.942,z,.037,.178,.044,brass)
   }else if(club){
     image(18,w*.748,ht+.188,.427,3.195,.228)
     for(let x of [a*.5,2.5*a,3.5*a,5.5*a]){
       for(let j=0;j<4;j++)B(x+(j-1.5)*.229,ht-.394,.139,.043,.474,.044,cream,0,0,(j%2?-.52:.52))
     }
   }
   if(st){
      for(const [l,r] of canopy?[[st.left,dockL],[dockR,st.right]]:[[st.left,st.right]]){
         const mid=(l+r)*.5,span=r-l
         for(let j=0;j<st.count;j++){
           const z=j===0?0:st.landing+(j-1)*st.tread,d=j===0?st.landing:st.tread,top=rise-st.rise*j
           B(mid,top/2-.065,z+d/2,span,top+.105,d+.004,i===22?stone:0x4a4544)
           B(mid,top-.024,z+d/2,span+.023,.048,d+.022,i===22?0xbca892:0x555452)
           B(mid,top-.056,z+d+.013,span+.063,.017,.033,0x928b80)
           if(canopy){
              for(let k=0;k<3;k++)B(mid,top+.003,z+d-.022-k*.022,span-.026,.009,.008,k%2?iron:0x97958e)
              for(let x=l+1.243;x<r-.064;x+=1.251)B(x,top+.002,z+d*.414,.011,.006,d*.756,coal)
           }
         }
      }
      if(canopy){
         // The vault lights at 155 are set into a vertical loading dock.
         // Keep the two adjacent stair flights in plain cast iron.
         const x=(dockL+dockR)*.5,W=dockR-dockL,z=st.extent
         B(x,rise*.5-.047,z*.5,W,rise+.09,z,0x494340)
         B(x,rise-.036,z*.5,W-.019,.072,z+.052,0x69645e)
         const plate=window.CityVaultLights?.(k)
         for(let [l,r] of [[dockL+.053,9.735],[11.194,dockR-.038]]){
            plate?.run('pane',(l+r)*.5,rise*.5-.016,z+.018,r-l,.492)
            B((l+r)*.5,rise-.085,z+.019,r-l,.047,.052,iron)
            B((l+r)*.5,.048,z+.018,r-l,.066,.047,coal)
            for(let q of [l,r])B(q,rise*.5,z+.023,.049,rise,.039,0x838586)
         }
         for(let u of [9.744,11.21]){
            B(u,1.011,z*.573,.083,.784,z*.773,0x38413e)
            R(u,1.422,.346,u,1.422,z,.033,iron,6)
         }
         B(10.477,.691,z+.05,1.416,1.438,.114,0x404443)
         B(10.477,.779,z+.127,1.296,1.16,.071,0x2c3331)
         for(let j=0;j<17;j++)B(9.886+j*.074,.789,z+.17,.022,1.139,.019,0x525b55)
         B(10.477,1.406,z+.081,1.573,.066,.254,iron)
         B(10.977,.781,z+.214,.084,.19,.046,0x8e7d63)
      }
      for(const x of st.rails){
        const z=st.extent-.094
        B(x,rise+.464,st.landing,.049,.926,.05,iron)
        B(x,st.rise+.465,z,.05,.933,.051,iron)
        R(x,rise+.915,.294,x,rise+.915,st.landing,.028,iron,6)
        R(x,rise+.915,st.landing,x,st.rise+.915,z,.027,iron,6)
        for(let j=1;j<st.count-1;j++){
           const a=j/(st.count-1)
           B(x,rise+.449-(rise-st.rise)*a,st.landing+a*(z-st.landing),.023,.94,.023,iron)
        }
      }
   }
   if(canopy){
     const len=w-6.709,mid=w-len/2+.184
     G(mid,3.628,.249,0,()=>{
       B(0,-.298,2.661,len+.074,.19,.133,paint)
       B(0,.046,0,len+.15,.226,.152,paint)
       for(let s=0;s<=15;s++){
         const x=len*(s/15-.5)
         R(x,.046,0,x,-.247,2.694,.044,accent,6)
         if(s<15)P(x+len/30,-.111,1.345,len/15,2.67,m.reflection||accent,0,-H+.111)
         if(s%3===0){
            const source=[8.684,13.472,14.469,19.862,19.862,25.327][s/3]-mid
            R(source,8.116,-.072,x,-.269,2.543,.018,iron,5)
           R(x,.647,1.047,x,.514,1.242,.069,coal,6)
         }
       }
       for(let z of [.83,1.75])B(0,.04-.115*z,z,len,.059,.084,iron)
     })
   }
   if([20,22,25,27,29].includes(i))siamese(i===27?w-.29:.293)
 }
 function frontage(i,w,t,n,lo,side,rear){
   if(i>=19)return franklin(i,w,n,lo,side)
   const d=w/n,pub=i===7,hospital=i===13,service=rear||i===11
   if(i===14&&side===1){stable(w,t);return}
   if(i===14){
     B(w/2,1.076,.09,w-.039,2.2,.168,0x894433)
     patch(w/2,1.088,.178,w,2.177,m.grime,0,0,w/3.36,1)
     for(let j=0;j<9;j++){
       let x=(j+.5)*w/9
       if(j===2||j===7){
         gate(0,x,1.52,.183,1.36,2.94);B(x,3.03,.176,1.56,.133,.21,t)
         for(let f of [-1,1])B(x+f*.706,1.52,.17,.084,3,.17,t)
         sign(j===2?8:15,x,1.94,.204,.68,.195);fixture(x,3.3,.188)
       }else{
         B(x,1.337,.185,.13,.94,.036,0x56382c);B(x,1.337,.212,.056,.86,.036,iron)
       }
     }
     for(let y=2.21;y<4.94;y+=.237)B(w/2,y,.066,w,.032,.146,0x7e3e30)
     B(w/2,4.962,.082,w-.029,.136,.159,0xb96c50)
     pipe(1.83,8.88,t);return
   }
   B(w/2,.256,.086,w-.042,.56,.156,hospital?0x908373:0x5a534b)
   if(service||hospital){
     const c=hospital?0xc8bda3:0x6c5446
     if(hospital){
       B(w/2,lo*.5,.062,w-.017,lo,.114,c)
       patch(w/2,lo*.5,.123,w,lo,m.grime,0,0,w/3.36,1)
       for(let y=.21;y<lo;y+=.46)P(w/2,y,.125,w,.009,0xa79f88)
     }
     for(let j=0;j<n;j++){
       let x=d*(j+.5),entry=hospital?j===1:j===0,span=d*(entry?.795:.582),base=entry?.07:.781,top=lo-.98
       if(i===11&&j>0||!hospital&&service&&!entry&&j%2===0){
         if(j===2){
           let z=.114
           B(x,1.52,z,.818,1.179,.23,0x524e45)
           gate(1,x,1.439,.238,.724,.814)
           sign(12,x,1.986,.24,.58,.142)
           R(x-.31,2.05,.14,x-.31,lo-.212,.14,.029,iron,6)
           R(x-.19,2.05,.14,x-.19,lo-.212,.14,.032,iron,6)
         }
         continue
       }
       gate(entry?0:1,x,(top+base)/2,.174,span,top-base)
       if(hospital)arch(x,top,.187,span,.622,c,.19,.127,11)
       else B(x,top,.155,span+.19,.155,.234,t)
       for(let f of [-1,1])B(x+f*span/2,(top+base)/2,.145,.164,top-base,.182,entry?t:c)
       if(entry){sign(1,x,top-.211,.214,1.07,.223);fixture(x,top-.522,.185)}
       else {
         B(x,base,.17,span+.288,.163,.314,stone)
         for(let g=-4;g<=4;g++)B(x+g*span*.096,(top+base)/2,.215,.027,top-base,.032,black)
         for(let g of [.18,.52,.787])B(x,base+(top-base)*g,.232,span,.026,.04,black)
       }
     }
     B(w/2,lo-.21,.139,w,.227,.297,hospital?0x93503e:t)
     pipe(w-.172,lo+.16,iron)
     if(hospital&&side===2)siamese(1.75)
     return
   }
   // Recessed steel-and-timber fronts between iron pilasters
   const shopN=n,door=pub?shopN-1:floor(shopN*.51)
   const a=w/shopN,frame=t,top=min(4.12,lo-.47)
   B(w/2,top/2,.037,w-.15,top,.1,black)
   for(let j=0;j<shopN;j++){
      let x=(j+.5)*a,A=a-.31,enter=j===door||a>4,base=enter?.07:pub?.82:.47
      const u=min(1.68,A-.19)
      const screened=!enter&&i===8&&!j
      gate(pub?2:screened?0:3,x,(base+top)/2,.113,A,top-base)
      if(!enter&&i===6)sign(15,x,1.832,.198,.864,.198)
      B(x,top-.68,.163,A,.066,.125,frame)
      for(let q of [-1,1])B(x+q*(A-.03)/2,top*.5,.16,.089,top,.155,frame)
      if(enter){
        let h=min(top-.73,2.81)
        gate(3,x,h*.5+.036,.126,u,h-.072)
        for(let q of [-1,0,1])B(x+q*u/2,h*.5,.155,.066,h,.087,frame)
        B(x,h,.172,u+.12,.098,.12,frame);no(i,x,h+.297,.193,.28)
        for(let q of [-1,1]){
          let x0=x+.112*q
          R(x0,.826,.264,x0,1.278,.264,.021,brass,6)
          B(x0,.864,.221,.026,.026,.098,brass)
          B(x0,1.246,.221,.026,.026,.098,brass)
        }
        B(x,.064,.318,u+.14,.129,.62,0x958e81)
        B(x-u/2-.119,1.384,.24,.164,.29,.092,iron)
      }else{
        B(x,base/2,.127,A,base,.174,frame)
        B(x,base,.162,A+.124,.114,.236,pub?brass:stone)
        if(pub)B(x,base*.53,.219,A-.26,base-.199,.054,iron)
        if(!screened)for(let l=1;l<=2;l++)B(x+A*(l/3-.5),(base+top)/2,.153,.044,top-base,.091,frame)
      }
   }
   for(let j=0;j<=shopN;j++){
      const x=j===0?.123:j===shopN?w-.123:j*a
      B(x,top*.5,.171,.239,top,.34,frame)
      B(x,top*.5,.356,.089,top-.31,.024,iron)
      for(let y of [.181,top-.186]){B(x,y,.19,.321,.331,.398,frame);B(x,y+.122,.204,.362,.061,.441,frame)}
      if(j===door||j===door+1||pub)fixture(x,top-.47,.384)
   }
   B(w/2,top+.148,.144,w,.395,.368,frame)
   B(w/2,top+.364,.197,w+.023,.099,.512,frame);shade(w/2,top+.35,.403,w,.81)
   if(pub){
      for(let j=0;j<(side?1:2);j++){
        let x=side?w/2:w*(j?.75:.25)
        sign(0,x,top+.168,.34,min(4.94,w-.32),.33)
      }
      B(w/2,3.384,.721,w, .084,1.26,0x284235,0,.33)
      B(w/2,3.02,1.29,w,.34,.071,0x273d31)
      sign(0,w/2,3.024,1.335,4.8,.286)
   }else if(i===0||i===1)sign(7,w/2,top+.161,.343,3.62,.304)
   if(i===5){
     siamese(.29)
     // Loading apron with steel nosing and cellar grating
     let a=w*.21
     B(a,.184,.603,a*1.76,.367,1.22,0x877b6e)
     B(a,.381,.642,a*1.78,.063,1.29,iron)
     for(let l=0;l<9;l++)B(a,.42,.42+l*.094,a*1.67,.03,.031,black)
     B(2*a,.087,.71,.56,.175,1.179,0x928779)
   }
 }
 // 155 Franklin. The mezzanine follows nine unequal openings. Above
 // the first cornice the sash are grouped three, two, four around the
 // narrow central pier. Each reveal is recessed into the brick skin.
 function sugarLoaf(w,h){
    const buff=0xe5d4bc,terra=0xbf6140,oxide=0x9e462e,green=0x2e5348,light=0xe1d6c7
    const mid=w*.5,ink=new T.Color(),points=[],uv=[],colors=[],idx=[]
    const vertex=(x,y,z,c,shade)=>{
       const j=points.length/3
       points.push(x,y,z);uv.push((x+z)/3.36,(y-z)/3.36)
       ink.set(c);colors.push(ink.r*shade,ink.g*shade,ink.b*shade)
       return j
    }
    function quad(a,b,c,d,t=terra,k=1,v=k){
       const A=vertex(...a,t,k),B=vertex(...b,t,k),C=vertex(...c,t,v),D=vertex(...d,t,v)
       idx.push(A,B,D,D,B,C)
    }
    function brick(l,b,r,t,z=0,c=terra,a=1,v=a){
       if(l<r&&b<t)quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],c,a,v)
    }
    function row(lo,hi,sill,height,list,second=false){
       const top=sill+height
       let last=0
       for(let j=0;j<list.length;j++){
          const [x,d]=list[j],a=x-d*.5,b=x+d*.5,z=second?-.167:-.222
          brick(last,lo,a,hi,0,terra,.982,1.023)
          brick(a,lo,b,sill,0,terra,.984,.842)
          brick(a,top,b,hi,0,terra,.89,1.02)
          quad([a,sill,0],[a,sill,z],[a,top,z],[a,top,0],oxide,.736,.58)
          quad([b,sill,z],[b,sill,0],[b,top,0],[b,top,z],oxide,.639,.821)
          quad([a,sill,0],[b,sill,0],[b,sill,z],[a,sill,z],oxide,.819,.634)
          quad([a,top,z],[b,top,z],[b,top,0],[a,top,0],oxide,.486,.672)
          const V=second?5+(2*j+1)%3:5+(j+floor(hi*.21))%3
          patch(x,(sill+top)*.5,z+.002,d+.009,height+.009,m.upper,
            (128*V+1.5)/1024,1-414.5/1024,(128*V+126.5)/1024,1-209.5/1024)
          if(!second){
             const lintel=j===3||j===4?1.098:d+.372
             B(x,top+.176,.047,lintel,.361,.201,buff)
             B(x,sill-.074,.057,d+.346,.149,.237,0xb1a392)
             B(x,sill+height*.511,z+.035,d,.062,.067,coal)
          }else{
             for(const side of [-1,1])B(x+side*(d*.5-.067),sill+height*.5,z+.09,.13,height,.193,green)
             B(x,top-.069,-.068,d,.136,.191,green)
             B(x,sill+.049,-.069,d,.115,.181,green)
          }
          last=b
       }
       brick(last,lo,w,hi)
    }
    const lower=sugarPiers.slice(1).map((p,i)=>{
       const x=sugarPiers[i],a=[0,3,5,7].includes(i)?.558:.173,b=[3,5,7,9].includes(i+1)?.556:.174
       return [(p+x+a-b)*.5,p-x-a-b]
    })
    row(4.335,8.519,5.621,2.408,lower,true)
    const upper=[[1.649,1.053],[3.914,1.047],[6.192,1.059],[10.622,.902],[11.931,.903],
       [15.918,1.171],[18.596,1.173],[21.239,1.177],[23.866,1.169]]
    for(let j=0;j<4;j++){
       const y=8.519+j*4.177,sill=y+.699
       row(y,j===3?h-.193:y+4.177,sill,2.568,upper)
       B(mid,sill+2.638,.014,w,.118,.113,buff)
       if(j===1||j===3){
          B(mid,y+.356,.092,w,.127,.237,buff)
          B(mid,y+.267,.061,w,.059,.158,0x9e8872)
       }
       for(let u of [8.153,13.986]){
          brick(u-.158,y,u+.158,y+4.177,.055,0xa6533c,.88,1.07)
          B(u+.148,y+2.069,.048,.028,4.132,.081,oxide)
       }
    }
    // Bonded piers continue from the entrance up to the limestone belt.
    for(let j of [0,3,5,7,9]){
       const x=sugarPiers[j],first=!j||j===9,d=first?.911:.748
       const u=!j?.479:j===9?w-.474:x
       brick(u-d*.5,-.24,u+d*.5,8.373,.348,0xad573a,.852,1.069)
       for(let t of [-1,1]){
          const a=u+t*d*.5
          quad([a,-.24,t>0?.348:-.171],[a,-.24,t>0?-.171:.348],[a,8.371,t>0?-.171:.348],[a,8.371,t>0?.348:-.171],oxide,.803,.612)
       }
       B(u,.361,.217,d+.063,1.277,.377,0xb8aea1)
       B(u,1.027,.242,d+.086,.144,.423,buff)
       for(let i=0;i<6;i++)B(u,2.078+i*.962,.239,d+.041,.14,.347,light)
       B(u,7.871,.238,d+.072,.518,.419,buff)
       B(u,8.109,.295,d+.167,.138,.496,light)
    }
    for(let j of [1,2,4,6,8]){
       const x=sugarPiers[j]
       R(x,5.636,.021,x,8.054,.021,.172,green,11)
       for(let y of [5.742,7.807,7.944])R(x,y,.021,x,y+.071,.021,.219,0x447060,9)
    }
    const g=new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals();k.add(g,m.brick);g.dispose()
    for(let [y,c,v,z,d] of [[5.512,0x7f402e,.174,.094,.227],[5.573,0xb55b3b,.109,.117,.331],
      [8.072,0xa59787,.139,.241,.512],[8.215,buff,.156,.28,.571],[8.411,0xc2b29c,.289,.293,.621],
      [8.567,light,.09,.361,.782],[8.671,buff,.121,.344,.723]])B(mid,y,z,w-.019,v,d,c)
    for(let [v,y,z,c] of [[.133,.067,.933,0x716e68],[.126,.192,.786,iron],[.573,.533,.531,0x544f4d],
       [.361,1.009,.316,0x625858],[.117,1.249,.425,0x534b44],[.218,1.416,.267,0x776b5f],
       [.108,1.566,.342,0x8c7767]])B(mid,h-y,z*.419,w-.034,v,z,c)
    for(let j=0;j<47;j++){
       const x=w*(j+.5)/47
       B(x,h-.482,.486,.157,.48,.423,0x4b4848)
       B(x,h-.272,.579,.228,.124,.369,0x756962)
       B(x,h-.734,.337,.158,.163,.252,0x534d48)
    }
    B(11.101,h+.153,-.191,5.852,.314,.715,oxide)
    B(11.101,h+.338,-.153,5.961,.116,.771,buff)
    for(let x of [8.684,13.472,14.469,19.862,25.327]){
       const v=11.744
       for(let j=0;j<3;j++)B(x,v,.121,.051,.432,.092,iron,0,0,PI*j/3)
       R(x,v,.207,x,v,.046,.077,iron,7)
    }
 }
 function elevation({i,c,t,n,h},w,N,side){
   if(i===27&&!side&&near){
      franklin(i,w,N,4.79,side)
      sugarLoaf(w,h)
      return
   }
   const alleyEnd=(i===13&&side===2||i===14&&!side),rear=i===6&&!side||i===5&&side||[9,10,12].includes(i)&&side||alleyEnd
   const rich=near&&(rear||i>=20||i===14||i===7||i===5||i===11)
   const loft=i===23,stable=i===14,hall=i===13,monument=loft||i===5||i===20||i===3
   const lo=i===28?3.58:stable?5.17:h<18?4.64:h>40?5.41:4.79
   const step=(h-lo-(loft?2.57:.87))/(n-1),bay=w/N,mid=w/2,trim=i===22||i===27||i===28||i===1?cream:stable?0x713f33:t
   B(mid,h-.496,.145,w+.058,.48,.306,t)
   if(near){
     for(let [y,d,a] of [[-.02,.553,.111],[-.23,.462,.114],[-.721,.347,.081],[-.873,.188,.112]])
       B(mid,h+y,d/2-.02,w+.037,a,d,t)
     shade(mid,h-.527,.176,w,.94)
     if(rich||i===6)for(let x=.217;x<w-.15;x+=.445)B(x,h-.543,.247,.113,.36,.222,trim)
     frontage(i,w,t,N,lo,side,rear&&i!==5)
     B(mid,lo-.084,.11,w,.12,.237,trim);shade(mid,lo-.143,.184,w,.52)
   }else B(mid,lo*.45,.097,w-.46,lo*.84,.198,t)
   if(monument){
     for(let q=0;q<N;q++){
       let x=(q+.5)*bay,ww=bay*(loft?.87:.795),ar=ww*(loft?.5:.431),top=h-(loft?2.17:1.07)-ar
       B(x,(top+lo)/2,.042,ww,top-lo,.115,t)
       if(near){
         arch(x,top,.126,ww,ar,loft?0x95452c:c,loft?.39:.217,.164,loft?25:13)
         for(let g=1;g<11;g++){
           let a=PI*g/11,u=x+cos(a)*ww*.48,v=top+sin(a)*ar*.96
           B((u+x)*.5,(v+top)*.5,.146,hypot(u-x,v-top),.051,.052,t,0,0,atan2(v-top,u-x))
         }
         for(let side of [-1,1])B(x+side*ww*.5,(lo+top)/2,.139,loft?.427:.226,top-lo,.241,c)
         if(loft){
           for(let j=0;j<7;j++){
             let a=(j/6-.5)*ww*.92,hh=sqrt(1-(a/(ww*.5))**2)*ar*.91
             B(x+a,top+hh*.5,.147,.066,hh,.09,t)
           }
           for(let j=0;j<4;j++)B(x+(j-1.5)*1.513,h-1.476,.083,.93,.773,.195,coal)
         }
       }
     }
   }
   for(let j=1;j<n;j++){
     let row=lo+(j-1)*step,cols=loft?6:stable&&side&&j===2?3:N
     const w0=w/cols,factory=stable||loft||monument||i===27||i===4||i===21
     const ww=w0*(loft?.75:stable?.71:factory?.76:h>40?.717:rear?.534:.61)
     let ht=step*(stable?.72:factory?.708:.64),sill=row+step*.14
     if(monument&&j===n-1){ht-=loft?1.39:.542}
     if(!near&&h>36&&j%2===0&&j<n-1)continue
     if(i===27||i===22||i===1||loft||hall||stable||h>40&&j%4===0)B(mid,row+.218,.089,w,.188,.22,trim)
     for(let q=0;q<cols;q++){
       let x=w0*(q+.5)
       if(alleyEnd&&(i===14?q===3:q===4)&&j===3)continue
       if(!near){
         P(x,sill+ht*.5,.142,ww,ht,0x303739)
         if(h>36&&j+1<n-1)P(x,sill+ht*.5+step,.142,ww,ht,0x3f4647)
         continue
       }
       let z=monument?.124:.042,v=floor(r()*8)+(factory?0:8)
       if(i>=19)patch(x,sill+ht*.5,z,ww,ht,m.upper,(v%8*128+1.5)/1024,1-(floor(v/8)*208+206.5)/1024,(v%8*128+126.5)/1024,1-(floor(v/8)*208+1.5)/1024)
       else decal(x,sill+ht*.5,z,ww,ht,v%8*128,floor(v/8)*208,128,208)
       if(rich||j<=2||j===n-1){
         B(x,sill-.056,z+.01,ww+.238,.12,.231,stable?0xa27459:trim)
         if(rich){
           const lintel=stable?.177:.139
           B(x,sill+ht+lintel*.5,z+.011,ww+.227,lintel,.153,trim)
           for(let side of [-1,1]){
             B(x+side*ww*.5,sill+ht*.5,z,loft?.059:.071,ht,.097,t)
             if(stable)B(x+side*ww*.54,sill+ht+.214,z+.082,.183,.438,.14,trim,0,0,-.22*side)
           }
           if(factory){
              B(x,sill+ht*.5,z+.056,ww,.066,.058,t)
              for(let f of [-1,1])B(x+f*ww*.1667,sill+ht*.5,z+.042,.048,ht,.051,t)
           }
           shade(x,sill+ht,z+.069,ww,.357)
         }
         if(!stable&&!loft&&r()<.118){
           B(x+.185,sill+.141,z+.16,.706,.361,.429,0xb0ab99)
           gate(1,x+.226,sill+.141,z+.389,.502,.259)
         }
       }
     }
   }
   if(!near)return
   if(stable||loft||i===22||i===27||i===5||h>37){
     for(let j=0;j<=N;j++){
       let x=j?j===N?w-.18:j*bay:.18
       B(x,(lo+h-.853)*.5,.081,.366,h-.853-lo,.207,c)
       if(stable||i===22){
         for(let y=lo+.131;y<h-.921;y+=.521)B(x,y,.171,.439,.304,.079,c)
       }
     }
   }
   if(rear||i===11||i===24||i===29){
     pipe(w-.247,h-.86,t,lo-.217)
     if(!stable)pipe(.189,h-.78,0x574e44,.51)
   }
   if(rear&&![5,14].includes(i)||[21,22,24,25,29].includes(i))escape(w*(hall?.437:i===29?.792:i===25?.314:.5),min(w*.49,3.419),lo,step,min(7,n))
 }
 function tank(x,y,z){
   const c=0x795943
   R(x,y+1,z,x,y+5.24,z,2.067,c,16)
   for(let j=0;j<8;j++){
     let a=j*PI/4,X=x+1.66*cos(a),Z=z+1.66*sin(a)
     B(X,y+.54,Z,.126,1.09,.133,iron)
     if(near)R(x,y+1.194+.526*j,z,x,y+1.241+.526*j,z,2.129,iron,16)
   }
   const roof=new T.ConeGeometry(2.19,1.228,16)
   roof.translate(x,y+5.83,z);k.add(roof,0x4d5050);roof.dispose()
 }
 function facade(t){
   const {i,h,p,faces}=t
   shell(t)
   if(lod===2)return
   faces.forEach(([a,b,n],side)=>{
      const [x,z]=p[a],[u,v]=p[b]
      G(x,0,z,atan2(z-v,u-x),()=>elevation(t,hypot(u-x,v-z),n,side))
   })
   if(!near)return
   let x=0,z=0
   for(let [u,v] of p){x+=u/p.length;z+=v/p.length}
   if(i===2||i===16||i===19||i===23||i===27)tank(x,h,z)
   else if(h>18){
     B(x,h+.744,z,2.64,1.493,3.17,t.c)
     B(x,h+1.513,z,2.743,.091,3.237,0x68665e)
     B(x,h+1.713,z,.73,.334,.625,0x77766e)
   }
 }
 function bridge(){
   const tube=0x50615d,trim=0x78877c,deep=0x344642
   G(-31.275,0,75.205,.005,()=>{
     B(0,10.712,0,5.959,2.426,1.921,tube)
     B(0,11.941,0,6,.108,2.095,deep)
     for(let f of [0,PI])G(0,0,0,f,()=>{
       B(0,11.822,.996,5.893,.092,.139,trim)
       for(let i=-3;i<=3;i++){
         let x=i*.787
         B(x,11.08,.983,.702,1.245,.073,i===0?0x819295:i%2===0?0x536863:0x445250)
         if(near){
          B(x,10.042,.985,.672,.546,.056,deep);B(x,10.042,1.018,.585,.463,.049,tube)
          for(let y of [10.878,11.289])B(x,y,1.044,.691,.031,.054,trim)
          B(x,11.08,1.044,.027,1.236,.045,trim)
          for(let y of [10.45,11.728])B(x,y,1.029,.752,.053,.112,trim)
          for(let y of [9.836,10.262])B(x,y,1.045,.501,.022,.019,trim)
         }
       }
       if(near){
         for(let y of [9.648,9.734,10.341,11.755])B(0,y,1.024,5.94,.057,.164,trim)
         for(let j=-3.5;j<=3.5;j++){
           let x=j*.787;B(x,10.738,1.061,.082,2.192,.1,tube)
           for(let y of [9.884,10.191,10.308,11.596])B(x,y,1.116,.032,.031,.014,trim)
         }
       }
     })
     // Steel haunches and transverse joists leave a continuous clear soffit.
     for(let j=-6;j<6;j++){
       const x=(j+.5)*.5,y=9.497-.537*(x*x/9),rot=-.119*x
       B(x,(y+9.534)*.5,0,.51,9.565-y,1.927,deep)
       B(x,y,0,.511,.089,2.021,deep,0,0,rot)
       if(near){
         for(let f of [-1,1])B(x,y+.04,f*1.006,.514,.074,.071,trim,0,0,rot)
         B(x,y-.078,0,.054,.101,1.97,iron)
       }
     }
   })
 }
 function road(){
   if(!near)return
   for(let [x,z,u,v] of aprons[alley?0:1]){
     P((x+u)/2,-.005,(z+v)/2,u-x,v-z,k.shared.cityFlags||0x9c9386,0,-H)
   }
   // Franklin uses the surveyed CityPavement stone course at street grade.
   if(!alley)return
   // Alley falls slightly back from the east edge twice along its length
   const strips=[[30.95,49.037,-25.012,-24.91],[49.037,73.492,-26.881,-26.743],[73.492,91.088,-28.34,-28.715]]
   for(let [z,v,x,u] of strips){
     let a=-33.669-(z-31)*.01255,d=-33.669-(v-31)*.01255
     const q=new T.PlaneGeometry(),p=q.attributes.position,t=q.attributes.uv
     for(let [i,X,Z] of [[0,a,z],[1,x,z],[2,d,v],[3,u,v]]){
       p.setXYZ(i,X,.024,Z);t.setXY(i,X/4,Z/4)
     }
     q.computeVertexNormals();k.add(q,m.asphalt||iron);q.dispose()
     for(let dir of [0,1]){
       let X=dir?x:a,Y=dir?u:d,l=hypot(Y-X,v-z),f=dir?1:-1,w=dir?.481:.776
       G(X,0,z,atan2(Y-X,v-z),()=>{
          for(let j=0;j<l;j+=1.581){
             let len=min(l-j,1.581)
             B(-f*w*.5,.036,j+len*.5,w,.071,len-.011,[0x878078,0x7a756c,0x817b73][floor(r()*3)])
             B(-f*w,.049,j+len*.5,.11,.064,len-.015,0x696458)
          }
          G(-f*(w+.53),0,l*.5,-f*H,()=>patch(0,.032,0,l,.946,m.shade,0,0,1,.81,0,true))
       })
     }
   }
   G(-34.84,0,90.954,.013,()=>{
     R(0,0,0,0,3.71,0,.036,iron)
     for(let [y,a,u,v,i] of [[3.57,0,.971,.228,5],[3.27,H,1.086,.213,4],[2.963,0,.963,.263,2],[2.45,0,.435,.318,3]]){
        G(0,y,0,a,()=>{B(0,0,0,u,.007+v,.036,iron);sign(i,0,0,.021,u,v);sign(i,0,0,-.021,u,v,PI)})
     }
   })
   for(let z of [38.42,62.84,78.12,87.27]){
     let x=-32.591-(z-31)*.01255
     B(x,.044,z,.451,.033,.727,black)
     for(let i=-4;i<=4;i++)B(x,.067,z+i*.067,.427,.029,.022,iron)
   }
 }
 G(b.x,0,b.z,b.ry,()=>{
   if(!alley&&near&&k.phases){
     k.phases(...lots.slice(19).map(t=>()=>facade(t)),road)
     return
   }
   for(let t of lots)if((t.i<19)===alley&&t.i!==18)facade(t)
   if(alley&&lod!==2)bridge()
   road()
 })
 const finish=()=>{panel.dispose();lamp.dispose()}
 if(!alley&&near&&k.phases)k.phases(finish)
 else finish()
}
const anchor={lon:-74.00895854060606,lat:40.71885242889869,north:8}
L.staple={...anchor,label:'Staple Street Skybridge',w:108,depth:284,h:69,bins:lots.slice(0,19).map(t=>t.bin),
 init(k,b){window.CityDoorCut?.(k,b,this,[{id:1066447,trim:0x1a2024,num:2,address:'2 Harrison Street'}])},
 ignoreBins:['1795001'],walk:(x,z)=>x>-34.57&&x< -24.86&&z>=30.95&&z<=91.09 ? .035 : flags(0,x,z),
 build:(k,b,lod=0)=>build(k,b,lod,true)}
L.franklin={...anchor,label:'Franklin Street',w:228,depth:179,h:46,phased:true,bins:lots.slice(19).map(t=>t.bin),walk:atFranklin,block:franklinEdges,build:(k,b,lod=0)=>build(k,b,lod,false)}
})()

