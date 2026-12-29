// South Street Seaport's landward historic blocks. Metres in the Pier 17 frame.
// Survey and documented interpretation in research/seaportWalk.md
;(()=>{
const {sin,cos,PI,hypot,atan2,abs,min,max,floor,ceil,round}=Math,H=PI/2,S=[-1,1],X=1004.831945961801,Z=1610.5439579143783,A=1.2691181521176427,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C],local=(x,z)=>[(x-X)*C-(z-Z)*D,(x-X)*D+(z-Z)*C]
const lm=window.Landmarks||={}
const lots=[
 [1001318],
 [1082000,1081998,1082005,1081997,1083713,1082004,1088320,1082001,1081996,1082003,1082002,1081995,1085801,1085800,1085799,1085798,1081994],
 [1082017,1085601,1001320,1082006,1082007,1082014,1082008,1082015,1082009,1001319,1082010,1082016,1082013,1082012,1082011],
 [1079103,1078978,1001334,1001343,1086052,1086053,1001344,1001330,1001345,1001329,1001328,1001346,1001327,1087524,1001326,1001325,1001336,1001324,1001337],
 [1001342,1078980,1001323,1079112,1001347,1079113,1001338,1079116,1079115,1079114,1001340,1001348,1001349,1078990,1082019,1082018,1082022,1001376,1082020,1082021]
]
for(let [j,id,label] of [
 [0,'fultonMarket','Fulton Market'],[1,'schermerhorn','Schermerhorn Row'],[2,'waterFulton','Water and Fulton streets'],
 [3,'frontStreet','Historic Front Street'],[4,'peckSlip','Peck Slip']
]){
 lm[id]={label,phased:true,phaseMid:j===0,north:-40.12,combine:true,absoluteY:true,bins:lots[j].map(String),h:[24,23,22,31,29][j],
   build(k,b,lod=0){
      if(lod||!k.phases)return draw(k,b,lod,j)
      window.CityOfficeLobby?.prepare?.(k)
      k.phases(function streetPanels(){k.shared.seaportWalk??=art(k)},function seaportBlock(){draw(k,b,lod,j)})
   }}
}
const heights={1001318:21.29,1001319:14.74,1001320:18.39,1001323:17.75,1001324:17.8,1001325:17.79,1001326:18.43,1001327:8.27,1001328:17.98,1001329:18.03,1001330:16.71,1001334:19.35,1001336:19.31,1001337:19.85,1001338:13.28,1001340:14.02,1001342:14.69,1001343:12.45,1001344:13.65,1001345:23.77,1001346:8.96,1001347:19.29,1001348:17.37,1001349:15.94,1001376:14.61,1078978:15.43,1078980:27.1,1078990:16.5,1079103:15.09,1079112:19.26,1079113:17.03,1079114:15.09,1079115:17.31,1079116:14.43,1081994:19.61,1081995:19.76,1081996:17.95,1081997:17.57,1081998:18.39,1082000:19.8,1082001:19.83,1082002:19.65,1082003:17.51,1082004:18.73,1082005:18.6,1082006:16.85,1082007:16.42,1082008:17.7,1082009:18.01,1082010:18,1082011:18.47,1082012:16.23,1082013:16.68,1082014:13.64,1082015:13.62,1082016:14.76,1082017:16.29,1082018:19.5,1082019:19.8,1082020:19.17,1082021:25.24,1082022:19.05,1083713:18.06,1085601:12.82,1085798:19.78,1085799:19.58,1085800:19.57,1085801:19.77,1086052:12.7,1086053:12.76,1087524:26.58,1088320:12.5}

const tables=[
 [-29.23,-224.86],[-28.75,-228.21],[-27.52,-231.62],[-27.025,-235.1],[-26.57,-238.33],[-26.16,-241.69],
 [-33.6,-237.74],[-33.044,-241.26],[-32.51,-244.78],[-25.56,-245.24],
 [-38.274,-166.64],[-37.739,-169.814],[-37.24,-172.855],[-36.78,-175.876],
 [-17.144,-215.56],[-13.911,-215.189],[-10.69,-214.873]
]
const pots=[[-28.96,-222.7],[-26.406,-233.185],[-24.467,-241.3],[-31.276,-247.03],[-36.214,-228.532],[-37.382,-222.821],
 [-46.816,-157.862],[-44.931,-168.244],[-47.201,-179.818],[-47.817,-187.941],[-44.534,-198.28],[-41.47,-208.76],
 [-18.875,-216.753],[-8.62,-215.6],[1.67,-206.633],[15.387,-204.918],[29.282,-203.371]]
const fixtures=[[-42.67,-165.41,.173,1],[-39.206,-188.125,.16,0],[-48.744,-207.113,.183,2],[-51.183,-178.428,.107,1],
 [-51.349,-189.91,.149,0],[-27.163,-215.856,.001,['FULTON ST','FRONT ST']],[-39.348,-225.017,.137,3],[-9.81,-208.145,-.102,2],
 [12.04,-205.928,-.103,0],[32.357,-203.704,-.105,1],[-47.208,-232.18,.094,['FRONT ST','FULTON ST']],[-79.42,-233.6,0,0],
 [-21.412,-267.73,-.121,['WATER ST','FULTON ST']]]
const lightXY=[-13.74,-280.213]
for(let j of ['fultonMarket','waterFulton']){
 const main=j==='fultonMarket'
 lm[j].init=(k,b)=>{
    const xn=(b.x-X)*C-(b.z-Z)*D,zn=(b.x-X)*D+(b.z-Z)*C
    lm[j].block=(u,v)=>{
       const x=u+xn,z=v+zn
       if(!main)return hypot(x-lightXY[0],z-lightXY[1])<2.372
       if(x< -90||x>39||z< -271||z> -152)return false
       return tables.some(([a,c])=>abs(x-a)<1.169&&abs(z-c)<.611)||
         pots.some(([a,c])=>hypot(a-x,c-z)<.723)||fixtures.some(([a,c])=>hypot(a-x,c-z)<.249)
    }
 }
}
// Profile, frontage start/end vertex in NYC order, bay count,
// tenant lettering slots, fire iron. Profiles: pitched Row, iron, granite,
// painted shopfront, hotel and modern infill.
const runs={
 1082000:['iron',2,3,3,'176',1, 1,2,6,'SEAPORT'],
 1081998:['red',2,3,2,'178'],1081997:['red',2,3,2,'180'],
 1081996:['cream',4,5,2,'CORK'],1081995:['red',3,4,2,'184'],
 1081994:['row',3,0,6,'16 FULTON|18 FULTON',0,2,3,4,'186 FRONT'],
 1085798:['row',8,0,4,'14 FULTON'],1085799:['row',4,0,4,'SOUTH STREET SEAPORT MUSEUM'],
 1085800:['row',3,0,3,'FUNNY FACE BAKERY'],1085801:['row',6,0,3,'8 FULTON'],
 1082003:['red',4,5,7,'4 FULTON|6 FULTON',1,5,0,2,'90'],
 1082002:['red',0,1,2,'89 SOUTH'],1082001:['iron',1,2,2,'HARBOR & JUNIPER',0,3,4,6,'HARBOR & JUNIPER'],
 1082005:['iron',1,2,3,'19'],1082004:['red',3,4,3,'21'],1083713:['red',1,2,4,'23'],
 1001320:['cream',15,16,8,'SADIE’S|19 FULTON',0,8,9,5,'SADIE’S'],
 1082017:['red',0,1,2,'21'],1082006:['red',3,5,2,'23'],1082007:['red',1,2,2,'25',0,2,3,5,'203 WATER'],
 1082014:['red',1,2,3,'203 FRONT'],1082015:['cream',1,2,3,'MARKET'],1001319:['red',1,2,2,'205'],
 1082016:['red',0,1,2,'FRONT ST'],1082013:['red',0,1,2,'207'],
 1082012:['red',7,0,4,'209 FRONT',1,4,5,5,'215 WATER',0,5,7,15,'135 BEEKMAN'],
 1082008:['print',7,8,3,'207 WATER ST'],1082009:['print',3,4,3,'BOWNE PRINTING OFFICE'],1082010:['print',4,5,3,'BOWNE & CO. STATIONERS'],
 1082011:['thomson',4,5,4,'MARITIME CITY'],
 1079103:['cream',1,2,4,'150 BEEKMAN'],1078978:['cream',2,3,4,'FRESH SALT',1],
 1001334:['red',1,3,4,'BEEKMAN ST',0,3,4,3,'211 FRONT ST'],
 1001343:['red',0,1,3,'OSTERIA DEL PORTO',1,1,3,4,'212 FRONT'],
 1086052:['cream',4,5,2,'138'],1086053:['red',2,3,2,'136'],1001344:['red',1,3,2,'134'],
 1001345:['iron',6,7,5,'132 BEEKMAN',0,7,8,6,'231 WATER ST'],1001346:['cream',5,6,3,'233 WATER'],
 1001330:['iron',0,1,3,'107 SOUTH'],1001329:['cream',0,1,2,'108'],1001328:['red',0,1,2,'109'],
 1001327:['iron',1,3,2,'110 SOUTH'],1001326:['red',0,1,2,'FISH MARKET'],1001325:['red',0,1,2,'112 SOUTH'],
 1001324:['red',0,1,2,'113 SOUTH'],1001323:['cream',2,3,4,'115 SOUTH'],
 1087524:['modern',14,15,11,'DORLAN’S TAVERN|213 FRONT|CAFÉ PATORO|221 FRONT'],
 1001336:['red',4,5,3,'223 FRONT'],1001337:['iron',4,5,2,'225 FRONT'],1079112:['cream',4,5,4,'229 FRONT',1],
 1001342:['red',1,2,3,'226 FRONT'],1001340:['red',0,2,4,'234 FRONT',1],
 1078980:['modern',7,10,9,'241 WATER STREET|243 WATER'],1001347:['red',4,5,4,'245 WATER'],
 1001348:['iron',4,6,4,'249 WATER'],1001349:['red',4,5,2,'251 WATER',0,5,0,5,'QUICK ETERNITY'],
 1079113:['cream',2,3,3,'FRONT ST'],1079114:['red',4,5,3,'SEAPORT',0,5,0,4,'34 PECK SLIP'],
 1079115:['red',6,0,2,'PECK SLIP SOCIAL'],1079116:['cream',6,0,2,'38 PECK SLIP'],1001338:['red',3,0,2,'40'],
 1078990:['iron',1,2,4,'25 PECK SLIP',1],1082022:['hotel',1,3,2,'29 PECK SLIP'],
 1082018:['hotel',1,2,2,'33 HOTEL'],1082019:['hotel',1,2,2,'URBAN COVE',0,0,1,3,'URBAN COVE'],
 1082020:['hotel',0,1,4,'33 SEAPORT'],1082021:['hotel',1,3,3,'FRONT STREET'],
 1001376:['red',0,2,4,'45 PECK SLIP',0,2,5,2,'45']
}
const cream=0xe5dac1,white=0xf3ece0,sand=0xc4b69f,smoke=0x49606a,teal=0x23473f,slate=0x434747,red=0xae3c32,
 rust=0x723a2c,cedar=0x704938,ink=0x161d1d,iron=0x273334,brass=0xb68c4f,steel=0x818b89,dark=0x202528,
 coal=0x151918,pewter=0x63625d,blue=0x22465f,brick=0x8f4637,stone=0xb8a98e,pale=0xb4ad9f
const heads=['FULTON MARKET','LAWN CLUB','THE CINEMAS','11 FULTON STREET','THE TUCK ROOM','FULTON ST','FRONT ST','SOUTH ST','WATER ST',
 'PECK SLIP','BEEKMAN ST','ONE WAY   ➜','SEAPORT','MUSEUM','SOUTH STREET','TITANIC','1913','MARKET','P I E R  1 7','OPEN','RIVER','PRINTING']
// The sheets at the street and on the buoy are different: viewed together,
// one reads as wayfinding, the other as a museum exhibition poster.
function watersideBills(k,m){
 if(m.bills)return
 const {T}=k,tiles=new Map(),rnd=k.rng(11947)
 const map=k.tex(1024,1024,c=>{
   function panel(id,x,y,w,h,col,draw){
     c.save();c.translate(x,y)
     c.beginPath();c.rect(0,0,w,h);c.clip()
     c.fillStyle=col;c.fillRect(0,0,w,h)
     tiles.set(id,[x+1,y+1,w-2,h-2])
     draw(w,h)
     c.restore()
   }
   function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   function words(str,x,y,w,h,ink,font='bold 44px Arial'){
     c.save();c.translate(x,y);c.font=font
     c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink
     c.scale(w/max(.01,c.measureText(str).width),h/33)
     c.fillText(str,0,2);c.restore()
   }
   const nav='#212828',milk='#f9ede0',wash='#fefffb',burg='#af1e2f',green='#18392b'
   const names=[
     ['museum','SOUTH STREET SEAPORT MUSEUM','#d6d1bc',nav,491,37],
     ['bay','SOUTH STREET SEAPORT MUSEUM','#145a77',wash,478,39],
     ['boxing','HIIT THE DECK BOXING','#ece9dd','#292929',341,34],
     ['baker','Funny Face Bakery','#eee1b7','#61428d',354,34,'italic bold 45px Georgia'],
     ['books','McNALLY JACKSON BOOKS','#183141','#dbb674',462,29,'42px Georgia'],
     ['dock','F U L T O N   M A R K E T','#e1d6c1','#59483b',450,25,'42px Georgia'],
     ['screen','iPic     T H E A T E R S','#202324','#ef9c5c',447,35,'italic bold 42px Georgia'],
     ['club','L A W N    C L U B',green,milk,326,32],
     ['eat','T H E   T U C K   R O O M','#28241d','#e5c696',412,27,'41px Georgia'],
     ['house','S A D I E ’ S','#f9ecdc','#39554c',267,28,'bold 42px Georgia'],
     ['lobster','H A R B O R    &    J U N I P E R','#173938',wash,472,28],
     ['market','F R O N T   S T R E E T','#232c2c','#e1dbb8',349,24],
     ['basin','P I E R   1 7        ↑      E A S T   R I V E R','#1a252a',wash,457,23],
     ['entrance','E N T R A N C E    1 2','#202321',milk,357,26],
     ['stage','M A R I T I M E   C I T Y','#122e47',wash,409,31],
     ['south','THE   SEAPORT','#263438','#fff2d7',334,26],
     ['address','8   F U L T O N   S T R E E T','#ebe8db',nav,236,20],
     ['front','F R O N T    S T','#251d18','#fff8ea',396,31],
     ['fulton','F U L T O N    S T','#251d18','#fff8ea',402,31],
     ['clubDoor','L A W N','#143629',wash,296,32,'italic bold 46px Arial']
   ]
   for(const [i,[id,str,bg,fg,w,h,font]]of names.entries())panel(id,(i%2)*512,floor(i/2)*64,512,64,bg,()=>{
     if(id==='bay'||id==='dock')for(let j=0;j<250;j++)
        box(rnd()*512,rnd()*64,rnd()*16,rnd()*4,j%2?'#15212815':'#f8f2de20')
     if(i===17||i===18){
        c.strokeStyle='#efeadc';c.lineWidth=2.4;c.strokeRect(8,6,496,52)
     }
     words(str,256,32,w,h,fg,font)
   })
   // A ship running before the wind. Fine lines at both scales break up
   // the simple blocks of colour from further across the pedestrian mall.
   function fleet(){
      const sky=c.createLinearGradient(0,4,0,375)
      sky.addColorStop(0,'#498cb8');sky.addColorStop(.574,'#cce6e4');sky.addColorStop(.575,'#428596');sky.addColorStop(1,'#11293e')
      box(0,0,384,384,sky)
      for(let i=0;i<190;i++)box(384*rnd(),225+rnd()*151,4+rnd()*31,.67+rnd()*3,'#d2eeee47')
      function path(fill,...q){
        c.beginPath()
        for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
        c.closePath();c.fillStyle=fill;c.fill()
      }
      path('#292932',23,216,346,210,319,251,121,258,53,247)
      path('#923738',55,245,332,235,319,252,124,259)
      for(const [x,h]of [[100,136],[185,179],[266,154]]){
        box(x,219-h,3,h+12,'#362b29')
        for(let j=0;j<4;j++){
          const y=225-h+j*h/4,w=22+j*4
          path(j%2?'#dce3cc':'#fff2ce',x-w,y,x+w-6,y,x+w,y+h*.213,x-w-4,y+h*.205)
          box(x-w-4,y,2*w+8,2,'#484a47')
        }
        path('#cf362f',x,217-h,x+35,224-h,x,231-h)
      }
      path('#fcefc7',273,105,360,202,316,198)
      path('#ffebc8',98,141,37,208,68,198)
      words('MARITIME CITY',192,308,341,48,milk)
      words('S O U T H   S T R E E T   S E A P O R T',192,355,299,13,'#bee2e0')
   }
   panel('fleet',0,640,384,384,nav,fleet)
   panel('buoy',384,640,160,244,burg,()=>{
      words('S E A P O R T',80,28,123,12,wash)
      c.save();c.translate(12,53);c.scale(136/384,136/384);fleet();c.restore()
      words('EXHIBITIONS',80,211,127,18,milk)
   })
   panel('open',544,640,128,173,'#ea2c3b',()=>{
      box(54,22,20,90,nav)
      c.fillStyle=nav;c.beginPath()
      for(const [u,v]of [[13,65],[64,12],[115,65],[98,78],[64,42],[29,78]])c.lineTo(u,v)
      c.closePath();c.fill();words('OPEN',64,136,106,26,wash)
   })
   panel('paper',672,640,128,172,'#e9e8d9',()=>{
      words('MUSEUM',64,19,96,13,nav)
      words('HOURS',64,39,68,10,nav)
      for(let j=0;j<7;j++)box(16,57+j*11,91-12*(j%3),3,nav)
      box(11,142,106,16,burg)
   })
   panel('green',800,640,224,245,green,()=>{
      for(let j=0;j<2700;j++)box(rnd()*224,rnd()*245,1.84,rnd()*5,j%3?'#82be524c':'#09130992')
      for(let i=0;i<3;i++)for(const s of S)box(112+s*68-29,110+i*6,58,2.9,wash)
      words('Lawn',112,114,77,57,wash,'italic bold 48px Georgia')
      words('C L U B',122,152,48,11,wash)
   })
   panel('banner',384,884,240,140,'#bd243b',()=>{
      for(let i=0;i<3;i++)words(['SOUTH STREET','SEAPORT','MUSEUM'][i],120,26+31*i,211,28,wash)
      words('N E W   Y O R K',120,118,103,9,wash)
   })
   panel('cover',624,812,176,212,'#edcb81',()=>{
      box(7,7,162,198,'#28425e')
      words('THE  CITY',88,41,129,24,milk,'bold 40px Georgia')
      for(let j=0;j<13;j++){
        const h=32+rnd()*72
        box(15+j*11.31,170-h,9.4,h,j%2?'#a48f61':'#f1bb64')
      }
      words('NEW YORK',88,187,97,11,milk)
   })
   panel('dine',800,885,224,139,'#e7dcbc',()=>{
      words('TO D A Y',112,23,102,14,nav)
      for(let i=0;i<5;i++){
         const d=119+rnd()*29
         box(27,47+15*i,d,3,'#626257');box(183,47+15*i,15,3,nav)
      }
   })
   panel('stamp',544,813,80,71,'#f3ecd4',()=>{
      c.strokeStyle='#203a46';c.lineWidth=4;c.strokeRect(6,6,68,59)
      words('A',40,35,34,37,'#2d608c')
   })
 },true)
 map.anisotropy=4
 const print=new T.MeshStandardMaterial({map,roughness:.657,metalness:.025,side:T.DoubleSide})
 print.userData.noShadow=true
 m.bills={tiles,print}
}
function art(k){
 const tiles=new Map(),T=k.T
 const names=new Set(heads)
 for(let list of Object.values(runs))for(let i=4;i<list.length;i+=5)for(let s of list[i].split('|'))names.add(s)
 const canvas=k.tex(1024,1024,(c)=>{
   let cursor=0
   function label(x,y,t,w,h,font,color){
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=font+' 30px Georgia'
     let width=c.measureText(t).width
     c.save();c.translate(x,y);c.scale(w/width,h/22);c.fillText(t,0,2);c.restore()
   }
   function frame(key,w,h,x,y,bg){
     c.fillStyle=bg;c.fillRect(x,y,w,h);tiles.set(key,[x+1.5,y+1.5,w-3,h-3])
   }
   for(let t of names){
     let i=cursor++,x=i%4*256,y=floor(i/4)*31
     if(y+32>850)throw Error('Seaport atlas lettering')
     const way=i>=5&&i<=10,gold=/CORK|SADIE|DEL PORTO|SALT|BOWNE|TU[C]|HOTEL|PRINTING|SOCIAL/.test(t)
     const dark=t.includes('SEAPORT MUSEUM')||i===0||i===11||i===16||t==='MARITIME CITY'||t==='SEAPORT MUSEUM'
     const bg=way?'#214d3d':dark?'#e7deca':gold?'#202b28':i===1?'#105743':i===19||t.includes('BAKERY')?'#9a3237':'#192123'
     frame(t,256,31,x,y,bg)
     if(gold||way){
       c.strokeStyle=gold?'#b59856':'#f0f0e9';c.lineWidth=1.1;c.strokeRect(x+4,y+3,248,26)
     }
     label(x+128,y+15,t,231,19.5,gold?'normal':'bold',dark?'#20211e':gold?'#edd1a0':'#fffbef')
   }
   // Maritime broadside, theatre bill, chalkboards and field guide.
   const rand=k.rng(75493)
   for(let i=0;i<8;i++){
     let x=i*128
     frame(i,128,171,x,851,['#303d46','#a5372b','#164660','#e1bd72','#183e38','#212425','#e3d7be','#b65139'][i])
     c.save();c.translate(x,851)
     let paper=i===6||i===3?'#342b26':'#f2e4c5'
     c.strokeStyle=paper;c.lineWidth=1.3;c.strokeRect(5,6,118,158)
     label(64,20,['SEAPORT','MARITIME','NEW YORK','BOWNE','MENU','TODAY','PRINTS','THE CINEMA'][i],99,13,'bold',paper)
     if(i===4||i===5||i===6){
       for(let j=0;j<6;j++){
         label(54,45+j*17,['Espresso','Market salad','Oysters','Crab cake','Lobster roll','Daily catch'][j],59,7,'italic',paper)
         label(100,45+j*17,String(8+j*3),11,6,'bold',paper)
       }
     }else{
       c.fillStyle=paper
       c.beginPath();c.moveTo(15,112);c.lineTo(111,112);c.lineTo(93,126);c.lineTo(33,126);c.fill()
       for(let j=0;j<3;j++){
         let u=34+j*30,h=42+abs(j-1)*12
         c.fillRect(u,h,2,71-(h-42))
         for(let t=0;t<3;t++){
           let v=h+t*18
           c.beginPath();c.moveTo(u+2,v);c.lineTo(u+15+rand()*3,v+16);c.lineTo(u-9,v+16);c.fill()
         }
       }
     }
     label(64,147,['MUSEUM','CITY','HARBOR','& CO.','FRESH DAILY','SPECIALS','LETTERPRESS','11 FULTON'][i],92,10,'bold',paper)
     c.restore()
   }
 })
 const print=new T.MeshBasicMaterial({map:canvas,toneMapped:false})
 print.userData.noShadow=true
 const warm=new T.MeshBasicMaterial({color:0xffdea3,toneMapped:false});warm.userData.noShadow=true
 const leaves=k.tex(384,256,c=>{
   const rand=k.rng(8937)
   for(let i=0;i<350;i++){
     const x=rand()*368+8,y=249-Math.sqrt(rand())*222*(1-((x-192)/193)**2*.4),b=(1-y/256)*.56+.44
     c.strokeStyle='#524b2b';c.lineWidth=.88;c.beginPath();c.moveTo(189+(x-188)*.72,256);c.lineTo(x,y);c.stroke()
     const t=rand()
     for(let s of [-1,1]){
       c.fillStyle='rgb('+[71+68*t,103+57*t,39+27*t].map(v=>floor(v*b)).join(',')+')'
       c.beginPath();c.ellipse(x+s*5,y,8.7,4.4,s*-.684,0,PI*2);c.fill()
     }
   }
 })
const plants=new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.37,roughness:.89})
 return {tiles,print,warm,plants}
}
function draw(k,b,lod,j){
 const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 const m=far?null:(k.shared.seaportWalk||=art(k))
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const ash=k.finish('ashlar'),rock=k.finish('limestone'),pane=k.finish('glass'),display=k.finish('shopglass')
 const clearGlass=near&&window.CityOfficePane?.(k),garden=fine&&window.Downtown?.gardenAssets(k)
 const thinGlass=near&&(m.thinGlass??=new T.MeshStandardMaterial({color:0x647579,roughness:.167,metalness:.23,transparent:true,opacity:.148,depthWrite:false}))
 if(near)thinGlass.userData.noShadow=true
 const mass=k.finish('redbrick'),soot=k.finish('brownbrick'),brickDark=k.finish('sootbrick')
 const whiteStone=k.finish('whitebrick')
  if(!far&&!m.clay){
    // Keep the existing city masonry, with a brighter, kiln-fired base
    // for the older warehouses and the restored market.
    m.clay=mass.clone()
    m.clay.color.setHex(0xb0634d)
    m.clay.onBeforeCompile=mass.onBeforeCompile
    m.clay.customProgramCacheKey=mass.customProgramCacheKey
    m.tint=new T.MeshStandardMaterial({color:0x172025,roughness:.17,metalness:.23,transparent:true,opacity:.447,depthWrite:false})
    m.tint.userData.noShadow=true
    m.canopy=new T.MeshStandardMaterial({color:0x95adaf,side:T.DoubleSide,roughness:.174,metalness:.26,transparent:true,opacity:.443,depthWrite:false})
    m.canopy.userData.noShadow=true
  }
 const memo=new Map(),M=new T.Matrix4(),V=new T.Vector3(),plane=new T.PlaneGeometry()
 // Pleated panels catch the light through the crest of each fold.
 function ensign(x,phase){
   if(!m.ensign){
     const map=k.tex(256,128,c=>{
       c.fillStyle='#f0eada';c.fillRect(0,0,256,128)
       c.fillStyle='#b52430'
       for(let i=0;i<13;i+=2)c.fillRect(0,128*i/13,256,128/13)
       c.fillStyle='#1b3355';c.fillRect(0,0,102,128*7/13)
       c.fillStyle='#f9f7f3'
       for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++){
         c.beginPath()
         for(let a=0;a<10;a++){
           let v=a*PI/5,r=a%2?1.041:2.866
           c.lineTo(8.5+j*17+(i%2)*8.5+sin(v)*r,6.5+i*7.017-cos(v)*r)
         }
         c.fill()
       }
     })
     m.ensign=new T.MeshStandardMaterial({map,roughness:.926,side:T.DoubleSide})
   }
   const g=new T.PlaneGeometry(1,1,12,3),p=g.attributes.position
   for(let i=0;i<p.count;i++){
      const f=p.getX(i)+.5,v=p.getY(i),a=f*10.116+phase
      p.setXYZ(i,2.839*f,1.522*v-.132*f+f*.091*sin(a+v),.194*f*sin(a+v*.65)+.139*sin(f*PI))
   }
   g.computeVertexNormals()
   k.add(g,m.ensign,M.makeTranslation(x,19.415,.215))
 }
 function image(i,x,y,z,w,h,a=0,sheet=m){
   if(far)return
   let g=memo.get(i)
   if(!g){
     let [l,t,w,h]=sheet.tiles.get(i)
     g=plane.clone()
     const uv=g.attributes.uv
     for(let n=0;n<4;n++)uv.setXY(n,(l+1.32+(w-2.64)*uv.getX(n))/1024,1-(t+1.32+(h-2.64)*(1-uv.getY(n)))/1024)
     memo.set(i,g)
   }
   k.add(g,sheet.print,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 // Railings share a reduced cross-section.
 const slat=new T.BoxGeometry()
 slat.setIndex([...slat.index.array.slice(0,12),...slat.index.array.slice(24,36)])
 const upright=(x,y,z,w,h,d,c,a=0)=>k.add(slat,c,M.makeRotationY(a).scale(V.set(w,h,d)).setPosition(x,y,z))
 const col=(x,z,y,Y,r,c,n=7)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 const geom=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',points);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,material){
   points.array.set([...a,...b,...c,...d])
   const w=hypot(a[0]-b[0],a[2]-b[2]),h=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])
   uv.array.set([0,0,w,0,w,h,0,h])
   geom.computeVertexNormals()
   k.add(geom,material)
 }
 function arch(x,y,z,w,h,t,c,n=12){
   const pt=(j,d)=>[x+(w+d)*cos(PI*j/n),y+(h+d)*sin(PI*j/n),z]
   for(let i=0;i<n;i++)face(pt(i,0),pt(i,t),pt(i+1,t),pt(i+1,0),c)
 }

 const rand=k.rng(9023+j)
 const side=(a,c,fn)=>edge(c,a,fn)
 const wall=(a,b,y,Y,mat)=>face([b[0],y,b[1]],[a[0],y,a[1]],[a[0],Y,a[1]],[b[0],Y,b[1]],mat)
 const slope=(x,y,z,u,v,w,d,c)=>B((x+u)/2,(y+v)/2,z,hypot(u-x,v-y),w,d,c,0,0,atan2(v-y,u-x))
 function lid(p,y,col){
   const tri=T.ShapeUtils.triangulateShape(p.map(([u,v])=>new T.Vector2(u,v)),[])
   for(let [a,b,c] of tri)face([p[a][0],y,p[a][1]],[p[c][0],y,p[c][1]],[p[b][0],y,p[b][1]],[p[b][0],y,p[b][1]],col)
 }
  // Cable and parasol joints hide the tube ends.
  const tubes=[],axisY=new T.Vector3(0,1,0),Q=new T.Quaternion()
  function tube(x,y,z,u,v,w,r,c,n=4){
     const len=V.set(u-x,v-y,w-z).length()
     if(len<.0001)return
     const g=tubes[n]??=new T.CylinderGeometry(1,1,1,n,1,true)
     M.makeRotationFromQuaternion(Q.setFromUnitVectors(axisY,V.multiplyScalar(1/len)))
     M.scale(V.set(r,len,r));M.setPosition((x+u)*.5,(y+v)*.5,(z+w)*.5)
     k.add(g,c,M)
  }
  function bill(key,x,y,z,w,h,a=0){
    watersideBills(k,m)
    image(key,x,y,z,w,h,a,m.bills)
  }
  const step=(...jobs)=>k.phases?k.phases(...jobs):jobs.forEach(job=>job())
  const frame=(x,y,z,w,h,d,c,t=.038)=>{
     for(const s of S){
        B(x+s*(w-t)*.5,y,z,t,h,d,c)
        B(x,y+s*(h-t)*.5,z,w-t*2,t,d,c)
     }
  }
  const inset=(x,y,z,w,h,tone,rim=tone)=>{
     B(x,y,z,w,h,.036,tone)
     frame(x,y,z+.029,w-.052,h-.052,.041,rim)
     P(x,y,z+.037,w-.151,h-.151,tone)
  }
  // Store windows have physical reveals and a back wall lit independently
  // of the glass. The aisle stays in front of the cadastral edge.
  function windowBay(x,y,z,w,h,tone,code=3,tag=''){
     if(w<.2||h<.2)return
     const sales=!!tag
     if(clearGlass)clearGlass(x,y,z-(sales?1.175:.151),w,h,max(3.2,w),h,0,code,sales?2:1,1)
     else P(x,y,z-(sales?1.175:.151),w,h,pane)
     const lip=sales?.592:.075
     for(const s of S)P(x+s*w*.495,y,z-lip,lip*2,h,tone,-s*H)
     if(sales){
       B(x,y-h*.5+.008,z-.524,w,.074,1.137,cedar)
       B(x,y+h*.5-.028,z-.562,w,.065,1.152,iron)
       P(x,y+h*.5-.075,z-.584,w*.835,.082,m.warm,0,H)
     }
     P(x,y,z,w,h,m.tint)
  }
  function doorPair(x,y,z,w,h,tone,opt=''){
     const glass=opt!=='gym'
     const join=opt==='books'?0x2f4d59:opt==='museum'?0xb32830:tone
     const gap=.042,r=w*.5-gap
     B(x,y+h*.5,z-.32,w,h,.062,0x1c1a18)
     frame(x,y+h*.5,z-.132,w+.212,h+.121,.377,join,.107)
     for(const s of S){
       const xx=x+s*(r+gap)*.5
       const low=h*.233,glaze=h-low-.193,gy=y+low+glaze*.5
       frame(xx,y+h*.5,z+.039,r,h,.082,tone,.148)
       inset(xx,y+low*.5,z+.034,r-.064,low-.038,tone,join)
       windowBay(xx,gy,z+.01,r-.221,glaze,tone,108+s)
       const a=xx-s*(r*.5-.085)
       if(glass){
         B(a,y+1.033,z+.094,.069,.286,.025,iron)
         col(a,z+.153,y+.922,y+1.14,.021,brass,6)
         for(const u of [-1,1])tube(a,1.03+y+.086*u,z+.107,a,1.03+y+.086*u,z+.151,.023,brass,5)
       }else{
         B(a,y+1.141,z+.173,.059,.461,.036,iron)
         for(const u of S)B(a,y+1.141+u*.181,z+.114,.044,.035,.125,iron)
       }
       if(opt==='museum'||opt==='books'){
         bill(s<0?'paper':'stamp',xx,1.571,z+.032,s<0?.271:.186,s<0?.347:.167)
         if(opt==='museum')bill('fleet',xx,1.132,z+.031,.259,.261)
       }else if(s===1&&opt!=='club')bill('paper',xx,1.523,z+.034,.271,.341)
       if(fine)for(const v of [y+.322,y+h*.5,y+h-.337])col(xx+s*(r/2-.025),z+.084,v,v+.104,.018,pewter,5)
     }
     B(x,y+.023,z+.082,w+.166,.048,.309,pewter)
  }
  function sidewalkFittings(x,w){
     // Paired water connections, a small legend and an adjacent sill.
     for(let i=0;i<2;i++){
        const u=x+(i-.5)*.184
        B(u,.313,.168,.142,.208,.292,0x19615d)
        R(u,.321,.274,u,.321,.462,.061,0x266965,10)
        R(u,.321,.432,u,.321,.476,.081,0xb4985a,10)
        B(u,.317,.483,.068,.067,.033,0x756344)
     }
     B(x,.792,.137,w,.281,.034,0x90221d)
     for(let j=-1;j<2;j++)B(x,.792+j*.063,.159,w*(j===1?.52:.83),.019,.012,white)
  }
  function yardSign(x,y,z,w,h,tag,phase=0){
    watersideBills(k,m)
    const g=new T.PlaneGeometry(1,1,10,5),a=g.attributes.position,uv=g.attributes.uv
    const [l,t,u,v]=m.bills.tiles.get(tag)
    for(let i=0;i<a.count;i++){
      const q=uv.getX(i),r=uv.getY(i)
      a.setXYZ(i,x+(q-.5)*w+.032*sin(r*5+phase),y+(r-.5)*h-.145*sin(q*PI),
        z+.096*sin(q*12+.819*r+phase)+.176*(1-r)*sin(q*PI))
      uv.setXY(i,(l+q*u)/1024,1-(t+(1-r)*v)/1024)
    }
    g.computeVertexNormals()
    k.add(g,m.bills.print)
  }
  function museum(w,h){
    const redDoor=0xa7222c,beige=0xc3bba6
    const d=(w-.75)/3
    B(0,(h+3.148)*.5,-.094,w-.014,h-3.138,.464,m.clay)
    B(0,3.508,.133,w-.134,.619,.329,ash)
    bill('museum',0,3.514,.304,w-.472,.512)
    for(let i=0;i<4;i++){
       const u=(i-1.5)*d
       B(u,1.515,-.072,.558,3.404,.691,ash)
       B(u,3.211,-.051,.609,.113,.749,rock)
       if(i<3){
          const door=u+d*.5
          doorPair(door,.031,-.086,d-.601,3.127,redDoor,'museum')
          B(door,3.215,-.054,d-.537,.136,.646,beige)
          B(door,.023,-.154,d-.51,.063,.687,pewter)
       }
    }
    for(const s of S){
       B(s*(w/2-.057),1.46,-.118,.135,3.566,.421,m.clay)
       P(s*d*.5,1.39,.283,.257,.242,dark)
       for(let j=0;j<3;j++)P(s*d*.5,1.433-.033*j,.286,.195,.009,brass)
    }
    // Cantilevered glass canopy with blackened U-channels and crossed
    // tension rods under the field of panes. A line of task lights
    // illuminates the three red double doors.
    const width=w-.871,depth=3.552
    for(let i=0;i<=4;i++){
       const x=(i-2)*width/4
       B(x,4.248,depth/2,.104,.157,depth,iron)
       B(x,4.142,depth/2,.146,.055,depth,ink)
       if(i%2===0)for(const z of [1.772,3.473]){
          tube(x,5.263,.061,x,4.352,z,.019,iron,5)
          B(x,5.263,.095,.136,.216,.183,iron)
       }
       if(i===4)continue
       const u=x+width/8
       P(u,4.269,depth*.5,width*.25-.094,depth-.032,m.canopy,0,-H)
       for(let a=0;a<2;a++)for(const s of S){
          tube(u+s*width*.125,4.196,depth*.5*a,u-s*width*.125,4.196,depth*.5*(a+1),.012,pewter,3)
       }
       B(u,4.158,.435,.21,.069,.189,slate)
       B(u,4.113,.436,.161,.026,.156,m.warm)
    }
    for(let i=0;i<=2;i++){
       B(0,4.241,depth*i*.5,width+.146,.214,.078,iron)
       B(0,4.341,depth*i*.5,width+.18,.032,.123,slate)
    }
    k.night?.canopy(0,4.153,1.322,w*.878,2.427,0xffdaa8,.46)
    // White mast and red museum pennant. Keep it clear of the existing
    // lamppost and the lead line to the buoy.
    const pole=-2.321,Z=3.612
    col(pole,Z,-.11,9.574,.091,0xe7dfcd,10)
    for(const y of [.129,4.17,4.361,6.641,8.889])col(pole,Z,y,y+.068,.107,beige,10)
    R(pole-2.115,6.698,Z,pole,6.698,Z,.052,white,8)
    for(const s of [0,1]){
       const x=pole-.183-1.713*s
       R(x,6.713,Z,pole,7.289,Z,.009,iron,3)
       tube(x,6.709,Z,x,6.467,Z,.012,ink,4)
    }
    yardSign(pole-1.054,5.734,Z,1.834,1.526,'banner')
    const P0=[pole,6.685,Z]
    face(P0,[pole-2.334,7.029,Z+.234],[pole,9.145,Z],[pole,9.145,Z],0xb52f3e)
    R(pole,9.554,Z,pole,9.751,Z,.097,brass,7)
    // Riveted buoy and A-board. All feet sit in the sidewalk furnishing
    // strip, outside the exchange between the two pedestrian routes.
    G(-3.19,0,3.269,-.19,()=>{
       const bay=0xa41e28
       col(0,0,-.04,.138,.632,bay,16)
       k.add(new T.CylinderGeometry(.347,.587,.299,16),bay,M.makeTranslation(0,.276,0))
       for(const side of S){
          col(.424*side,0,.217,2.143,.041,bay,7)
          const x=.424*side
          for(let i=0;i<3;i++)B(x,.438+i*.787,0,.088,.065,.136,redDoor)
          tube(x,.448,0,-x,1.031,0,.024,bay,5)
          for(const a of S)tube(x,.416,a*.31,x,1.04,0,.022,bay,5)
          k.add(new T.TorusGeometry(.087,.021,5,12),bay,M.makeTranslation(x,.118,.291))
       }
       B(0,1.43,0,.806,1.239,.173,bay)
       bill('buoy',0,1.43,.092,.788,1.207)
       B(0,2.082,0,.947,.053,.293,bay)
       for(const y of [2.146,2.399])B(0,y,0,.865,.041,.085,bay)
       for(let j=-5;j<=5;j++)upright(j*.081,2.251,0,.021,.256,.022,bay)
       k.add(new T.TorusGeometry(.16,.033,6,14),bay,M.makeTranslation(-.276,2.147,.043))
       col(.221,.007,2.102,2.36,.137,bay,10)
       for(let y of [2.157,2.224,2.294])col(.221,.007,y,y+.038,.149,redDoor,10)
    })
    G(-1.097,0,.88,.24,()=>{
       for(let s of S){
         B(0,.497,.146*s,.587,.933,.044,ink,0,-s*.293)
         B(.262*s,.036,0,.043,.087,.591,iron)
       }
       const p=new T.PlaneGeometry(.519,.83)
       const [l,t,a,b]=m.bills.tiles.get('open'),uv=p.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(l+uv.getX(j)*a)/1024,1-(t+(1-uv.getY(j))*b)/1024)
       k.add(p,m.bills.print,M.makeRotationX(-.293).setPosition(0,.493,.178))
    })
    G(1.926,0,3.254,.11,()=>{
       for(const side of S){
          const x=side*.856
          col(x,0,-.074,.829,.074,iron,10)
          for(let y of [.061,.741,.805])col(x,0,y,y+.021,.096,dark,10)
          col(x,0,.837,.877,.068,iron,8)
       }
       B(0,.043,-.92,1.783,.039,.839,iron)
       for(let i=0;i<26;i++)P((i-12.5)*.066,.066,-.92,.019,.798,pewter,0,-H)
       const r=y=>.359-.058*((y-.455)/.427)**2
       const p=(a,y)=>[sin(a*PI/8)*r(y),y,cos(a*PI/8)*r(y)]
       for(let j=0;j<16;j++){
          const timber=[0x695039,0x866848,0x785d47,0x795640,0x81614c][j%5]
          for(let l=0;l<4;l++){
             const y=.028+l*.2135,Y=y+.2135
             face(p(j,y),p(j+1,y),p(j+1,Y),p(j,Y),timber)
          }
       }
       col(0,0,.861,.884,.307,0x614833,16)
       for(const s of S)for(const j of [.168,.354]){
          const y=.455+j*s
          k.add(new T.CylinderGeometry(r(y+.028)+.009,r(y-.028)+.009,.056,16,1,true),
            0x3d3030,M.makeTranslation(0,y,0))
       }
    })
    if(garden){
       for(const [x,z,w]of [[2.027,3.136,1.473],[-3.19,3.269,2.189],[-1.097,.88,1.18]])P(x,.071,z,w,w,garden.occlusion,0,-H)
    }
  }
  function shopWindow(x,w,tone,type,seed,y=.498,h=2.612){
     const n=max(2,round(w/(type==='books'?.954:.806)))
     B(x,y*.5-.136,-.099,w,y+.269,.317,tone)
     frame(x,y+h*.5,.019,w,h,.151,tone,.091)
     B(x,y,.111,w+.088,.114,.278,tone)
     windowBay(x,y+h*.5,-.018,w-.119,h-.101,tone,seed,type)
     for(let i=1;i<n;i++)upright(x+w*(i/n-.5),y+h*.5,.04,.051,h-.111,.093,tone)
     B(x,y+h-.512,.063,w,.067,.082,tone)
     if(type==='mural'){
        bill('fleet',x,y+.988,-.102,w-.185,2.001)
        B(x,y+.978,.058,w,.065,.094,tone)
        B(x,y+h-.892,.056,w,.047,.082,tone)
        sidewalkFittings(x-w*.302,.417)
        return
     }
     const count=min(15,round(2.71*w))
     if(type==='baker'){
        B(x,y+.511,-.167,w-.213,.962,.234,0xd4b5a1)
        for(let j=0;j<4;j++){
          B(x,y+.098+.222*j,-.196,w-.261,.039,.274,0x9f6042)
          for(let i=0;i<min(7,count);i++){
            const u=x+w*(i+.5-count/2)/count*.897
            R(u,y+.186+.222*j,-.149,u,y+.18+.222*j,-.092,.081,0xd6a45e,8)
            R(u,y+.183+.222*j,-.093,u,y+.176+.222*j,-.078,.073,[0xe8ceb8,0xcb6b57,0x8e90b7,0xf7eddb,0xbdd5d8][(i+j)%5],8)
          }
        }
     }else if(type==='books'){
        for(let j=0;j<2;j++){
           const y0=y+j*.271
           B(x,y0+.043,-.37,w-.162,.046,.384,0x75513a)
           for(let i=0;i<count;i++){
              const u=x+w*(i+.5-count/2)/count*.949
              let j0=.162+((i*37+j)%11)*.008
              B(u,y0+.071+j0*.5,-.301,.161,j0,.052,[0xf8e8bd,0xce644d,0xb29955,0x456564,0x445176][(i+2*j)%5])
              if(i%3===0)bill('cover',u,y0+.071+j0*.5,-.268,.154,j0)
           }
        }
     }else if(type==='gym'){
        for(const sign of S){
           const u=x+w*.254*sign
           col(u,-.614,y+.267,y+1.653,.196,0x282827,10)
           col(u,-.614,y+1.338,y+1.524,.2,0x6f342b,10)
           for(let s of S)tube(u+.133*s,y+1.641,-.609,u,y+h-.071,-.586,.013,slate,4)
        }
     }else if(type==='club'){
        B(x,y+.37,-.703,w-.137,.71,.462,0x2c4e3e)
        B(x,y+.758,-.693,w-.141,.046,.496,brass)
        for(let i=0;i<max(1,n-1);i++){
           const u=x+w*((i+.5)/(n-1)-.5)
           col(u,-.335,y+.033,y+.432,.039,iron,6)
           col(u,-.335,y+.432,y+.502,.151,0x9b7045,8)
           B(u,y+1.202,-.88,.462,.852,i%2?.126:.071,i%2?teal:cream)
           bill('clubDoor',u,y+1.286,-.811,.427,.129)
        }
     }else{
        const blocks=min(10,round(w/.585))
        B(x,y+.219,-.796,w-.197,.428,.549,0x4b3328)
        B(x,y+.454,-.788,w-.191,.067,.574,0xb58758)
        for(let i=0;i<blocks;i++){
           const u=x+w*((i+.5)/blocks-.5)*.912
           const menu=i%3===1
           if(menu){
             B(u,y+.698,-.652,.277,.443,.057,iron)
             bill('dine',u,y+.693,-.616,.252,.368)
           }else if(fine){
             B(u,y+.627,-.723,.077,.276,.091,[0x714335,0x557361,0x7e6746][i%3])
             B(u,y+.781,-.723,.046,.084,.044,brass)
             B(u,y+.619,-.671,.073,.087,.013,cream)
           }
        }
        if(w>2.71){
           // Suspended menu and copper rail in front of the counter.
           const u=x+.196*w
           B(u,y+1.193,-.341,.672,.765,.07,0x4d3422)
           bill('cover',u,y+1.191,-.29,.639,.729)
           for(let s of S)upright(u+s*.221,y+h*.5+.779,-.347,.013,h-1.547,.024,brass)
        }
     }
     if(fine){
       for(let i=0;i<n;i++){
         const u=x+w*((i+.5)/n-.5)
         B(u,y+h-.399,-.375,.017,.657,.019,iron)
         col(u,-.375,y+h-.855,y+h-.728,.092,brass,7)
         col(u,-.375,y+h-.891,y+h-.855,.073,m.warm,6)
       }
     }
  }
  function rowFront(w,h,id,front){
     k.night?.shop(0,2.431,.387,w,id===1085799?0xffe4b7:0xffd598,.56)
     if(id===1085799)return museum(w,h)
     if(id===1085798){
        const d=w*.57,u=-w*.215
        B(0,1.701,-.979,w,4.325,.189,m.clay)
        B(0,3.831,-.088,w,.761,.22,m.clay)
        B(u,3.357,.112,d,.633,.377,iron)
        bill('bay',u,3.348,.309,d-.146,.519)
        const pad=d*.497
        shopWindow(u-d*.193,d*.547,ink,'mural',74,.488,2.603)
        doorPair(u+d*.281,.065,.036,d*.304,3,ink,'books')
        for(const x of [u-pad+.112,u+pad-.082,u+d*.108])B(x,1.454,-.092,.308,3.258,.384,m.clay)
        B(u+d*.103,2.647,.122,.373,.424,.059,iron)
        bill('paper',u+d*.103,2.661,.158,.286,.313)
        const q=w-d
        G(d*.5,0,0,0,()=>{
          allBay(q,h,0x304339,'stage','counter',61,.219)
        })
        return
     }
     if(id===1082003){
        const bakery=min(7.205,w*.369),shelf=w-bakery
        G(-bakery*.5,0,0,0,()=>allBay(shelf,h,0x264151,'books','books',13,.056))
        G(shelf*.5,0,0,0,()=>{
           const yellow=0xe1c17e,trim=0xf2dda8
           B(0,(h+3.146)*.5,-.01,bakery,h-3.15,.23,trim)
           bill('baker',0,3.602,.114,bakery-.156,.712)
           for(const t of [0,1,2,3]){
             const x=(t-1.5)*(bakery-.343)/3
             B(x,1.441,-.076,.296,3.423,.382,yellow)
             B(x,3.143,.125,.372,.137,.141,trim)
             if(t===3)continue
             const u=x+(bakery-.343)/6,d=(bakery-.343)/3-.308
             if(t===2)shopWindow(u,d,yellow,'baker',21,.534,2.568)
             else{
               doorPair(u,.027,.006,d,2.527,yellow)
               windowBay(u,2.872,-.026,d,.597,yellow,21+t)
               frame(u,2.872,.071,d,.597,.13,yellow)
             }
           }
        })
        return
     }
     if(id===1085800||id===1085801){
       allBay(w,h,0xebe8dc,id===1085800?'boxing':'address','gym',72,.268)
       return
     }
     if(id===1081994){
       if(front===1){
         allBay(w*.5,h,0x294342,'market','counter',35,-w*.25,'center')
         allBay(w*.5,h,0xe6e1ce,'south','counter',55,w*.25,'center')
       }else allBay(w,h,0xebe8dc,'front','counter',89,-.274)
     }
  }
  function allBay(w,h,tone,tag,mode,seed,x,center){
    if(center)return G(x,0,0,0,()=>allBay(w,h,tone,tag,mode,seed,0))
    const q=min(2.136,w*.39),y=3.198,mid=x*(w-q-.671)
    B(0,1.518,-1.268,w,4.521,.147,dark)
    B(0,(y+h)*.5,-.074,w,h-y+.096,.341,tone)
    bill(tag,0,(y+h)*.5,.109,w-.327,min(.687,h-y-.123))
    B(0,h-.048,.137,w,.147,.373,tone)
    for(const s of S){
      B(s*(w*.5-.135),1.403,-.065,.236,3.733,.411,tone)
      B(s*(w*.5-.135),.159,.157,.284,.312,.119,tone)
      let W=w*.5-q*.5-s*mid-.527
      if(W>.224)shopWindow(mid+s*(q*.5+W*.5+.19),W,tone,mode,seed,.483,2.688)
    }
    doorPair(mid,.03,.024,q,2.54,tone,mode)
    windowBay(mid,2.884,-.072,q,.588,tone,seed)
    frame(mid,2.884,.052,q,.588,.21,tone)
  }
  function lantern(x,y,z,angle,sign){
    G(x,y,z,angle,()=>{
      col(0,0,-.09,.17,.175,ink)
      col(0,0,.156,1.17,.103,ink)
      col(0,0,1.158,4.393,.062,iron)
      if(!near)return
      for(const [h,r]of [[.206,.141],[.922,.115],[1.018,.123],[1.129,.114],[1.208,.092],[4.14,.092],[4.301,.096]])
         col(0,0,h,h+.068,r,iron,8)
      if(fine)for(let i=0;i<8;i++)col(sin(i*PI/4)*.094,cos(i*PI/4)*.094,.275,.913,.017,slate,4)
      // Bent neck and spun shade over a frosted globe.
      const pt=i=>[.459*cos(i*PI/10)-.459,4.391+.422*sin(i*PI/10),0]
      for(let i=0;i<10;i++)tube(...pt(i),...pt(i+1),.031,ink,5)
      col(-.918,0,4.179,4.421,.08,iron)
      k.add(new T.CylinderGeometry(.087,.286,.253,12),iron,M.makeTranslation(-.918,4.184,0))
      col(-.918,0,4.039,4.069,.302,ink,12)
      k.add(new T.SphereGeometry(.144,10,6),m.warm,M.makeScale(1,1.391,1).setPosition(-.918,3.947,0))
      k.night?.light(-.918,3.945,0,0xffdeab,.603,'globe')
      if(typeof sign==='number'){
         if(sign===3||sign===0)return
         for(const h of [2.381,3.625]){
            B(.418,h,0,.927,.047,.056,iron)
            col(0,0,h-.047,h+.047,.086,ink)
         }
         yardSign(.461,3.041,0,.737,1.148,sign===1?'buoy':'fleet',x)
      }else if(sign){
         for(let i=0;i<2;i++){
            B(0,3.653-i*.328,0,1.203,.306,.052,ink,i*H)
            for(let s of S)G(0,3.653-i*.328,0,i*H+(s<0?PI:0),()=>{
               const key=sign[i].startsWith('FRONT')?'front':sign[i].startsWith('FULTON')?'fulton':''
               if(key)bill(key,0,0,.031,1.183,.251)
               else image(sign[i],0,0,.031,1.183,.25)
            })
         }
      }
      if(garden)P(0,.054,0,1.18,1.17,garden.occlusion,0,-H)
    })
  }
  // Local station and offset in metres. The two routes turn just inside
  // Front Street. The north end of the narrow lane meets the west edge of
  // the broader one, so none of the underlying stone faces are coplanar.
  function graniteStreet(){
    if(!k.shared.citySettMap||!window.FinancialSetts)return
    const stone=window.FinancialSetts(k)
    if(!m.slab){
       m.slab=new T.MeshStandardMaterial({roughness:.827})
       m.slab.name='Seaport · sawn bluestone flags'
       m.slab.customProgramCacheKey=()=>'seaport-flags-25'
       m.slab.onBeforeCompile=s=>{
          s.uniforms.portGrit={value:k.shared.citySlabMap||k.shared.citySettMap}
          s.vertexShader='varying vec2 portUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            portUv=uv;
          `)
          s.fragmentShader=`
            varying vec2 portUv;
            uniform sampler2D portGrit;
            float portGrain(vec2 p){
               vec3 c=fract(p.xyy*vec3(.1013,.3871,.39));
               c+=dot(c.zxy,c.xzy+33.39);
               return fract((c.x+c.y)*c.z);
            }
          `+s.fragmentShader.replace('#include <map_fragment>',`
             vec2 p=portUv,px=fwidth(p);
             float edge=step(80.,p.x);
             vec2 d=mix(vec2(.79,1.053),vec2(.294,1.832),edge);
             p.x-=100.0*edge;
             vec2 id=floor(p/d);
             vec2 smoothGap=min(fract(p/d),1.-fract(p/d))*d;
             float h=min(smoothGap.x,smoothGap.y);
             vec2 aa=clamp(px,vec2(.0016),vec2(.062));
             float j=1.-min(smoothstep(.003-aa.x*.5,.003+aa.x*.5,smoothGap.x),
                            smoothstep(.004-aa.y*.5,.004+aa.y*.5,smoothGap.y));
             float show=1.-smoothstep(.017,.08,max(px.x,px.y));
             float tone=portGrain(id),wear=portGrain(id+8.);
             vec3 grit=texture2D(portGrit,p*.39).rgb;
             float grain=texture2D(portGrit,p*.123).r;
             float band=texture2D(portGrit,p*vec2(.281,1.667)).r;
             vec3 raw=mix(vec3(.268,.269,.249),vec3(.224,.239,.245),tone)+vec3(.08*(wear-.5));
             raw+=vec3(.094*edge+.093*(grain-.221)+.281*(grit.g-.247)+.063*(band-.268));
             raw*=1.-.114*(1.-smoothstep(.012,.068,h))*show;
             diffuseColor.rgb=max(vec3(.052),raw*(1.-.627*j*show));
          `).replace('#include <roughnessmap_fragment>',`
             #include <roughnessmap_fragment>
             roughnessFactor=clamp(.675+.222*grit.g+.133*wear+.063*j,.35,.989);
          `)
          k.weather?.bind(s,'stone')
          k.night?.ground(s)
       }
    }
    const deck=(x,z,a,b,w,index)=>{
       const inv=1/hypot(a,b)
       a*=inv;b*=inv
       const station=(u,v)=>[x+a*v-b*u,z+b*v+a*u]
       const front=index===300
       const half=w*.5,maxV=front?57.4:31.316,start=front?-12.8366:-66.01
       function sheet(v0,v1,n0,n1,y,kind){
          const N=ceil((v1-v0)/1.85),M=kind?2:ceil(w/2)
          const points=[],uv=[],indices=[]
          for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
             const t=j/N,v=v0+(v1-v0)*t
             const l=n0(v),r=n1(v),u=l+(r-l)*i/M
             const [X,Z]=station(u,front&&!kind?v-.019704*u*(1-t):v)
             points.push(X,grade(X,Z)+y,Z)
             if(!kind)uv.push(index+half+u,v-v0)
             else if(kind===1)uv.push(100.003+.288*i/M,v)
             else uv.push(u<0?r-u:u-l,v)
             if(j&&i){
               const q=j*(M+1)+i
               indices.push(q-M-2,q-M-1,q,q-M-2,q,q-1)
             }
          }
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(points,3))
          g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
          g.setIndex(indices);g.computeVertexNormals()
          k.add(g,kind?m.slab:stone)
       }
       sheet(start,maxV,()=>-half,()=>half,.019,0)
       for(const s of S){
          const offset=s<0?-1:1
          const lip=()=>offset*half,sill=()=>offset*(half+.294)
          const edge=front?v=>s<0?-4.62-.011*v:6.133:
                       v=>s<0?-10.296+.017*v:10.741-.035*v
          const low=front?-2.396:s<0?-20.33:-25.412,high=maxV-.023
          sheet(low,high,s<0?sill:lip,s<0?lip:sill,.033,1)
          sheet(low,high,s<0?edge:sill,s<0?sill:edge,.032,2)
          // Catch basins and cover plates just below the granite curb.
          const intervals=front?[3.96,23.43,42.51]:s<0?[-15.072,5.11,23.241]:[-12.691,4.392,22.703]
          for(const v of intervals){
             const [U,V]=station(s*(half-.194),v)
             G(U,grade(U,V),V,atan2(a,b),()=>{
                B(0,.024,0,.325,.036,.673,0x34312a)
                for(let j=0;j<9;j++)B(0,.044,(j-4)*.071,.306,.011,.023,0x65584a)
                for(let s of S)B(s*.143,.043,0,.026,.014,.684,0x776555)
             })
          }
       }
       for(const [u,v] of front?[[-.58,8.451],[1.44,38.118]]:[[1.96,-34.39],[-2.021,-14.48],[1.21,12.826]]){
          const [U,V]=station(u,v)
          G(U,grade(U,V),V,atan2(a,b),()=>{
             col(0,0,.014,.038,.386,0x534339,24)
             col(0,0,.037,.046,.347,0x67594e,24)
             for(let i=-4;i<=4;i++)for(const s of S){
                B(0,.048+s*.0017,i*.052,.397-(i*i)*.008,.006,.012,s>0?0x887462:0x3e392f,s*.664)
             }
          })
       }
    }
    step(function frontSetts(){deck(-22,-214.94,1,.113,6.7,300)},
         function fultonSetts(){deck(-45.69,-184.23,-.133,1,13.2,400)},marketCurb)
    function marketCurb(){
    // Arch in plan under the cantilevered market marquee. The inner
    // survey bends through the masonry. The outer sweep meets each lip
    // and leaves a triangular apron for a pedestrian crossing the corner.
    const inner=[[-32.461,-202.98],[-31.312,-205.847],[-27.653,-208.34],[-25.07,-209.11]]
    const outer=[[-36.47,-203.51],[-35.817,-208.97],[-30.926,-212.609],[-24.76,-211.88]]
    const curve=(p,t)=>[0,1].map(i=>p[0][i]*(1-t)**3+p[1][i]*3*(1-t)**2*t+p[2][i]*3*(1-t)*t*t+p[3][i]*t**3)
    const quad=(a,b,c,d,l=0)=>{
       const g=new T.BufferGeometry()
       const p=[a,b,c,d]
       const uv=l?[100.003,l-.69,100.003,l,100.29,l,100.29,l-.69]:p.flat()
       g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,grade(x,z)+(l?.033:.029),z]),3))
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.setIndex([0,1,2,2,3,0])
       g.computeVertexNormals()
       if(g.attributes.normal.getY(0)<0){g.setIndex([0,2,1,2,0,3]);g.computeVertexNormals()}
       k.add(g,m.slab)
    }
    let left,lip,right
    const cut=[-35.192,-213.06]
    for(let i=0;i<=22;i++){
       const a=curve(inner,i/22),b=curve(outer,i/22),n=.294/hypot(a[0]-b[0],a[1]-b[1])
       const v=[b[0]*(1-n)+a[0]*n,b[1]*(1-n)+a[1]*n]
       if(i){
          quad(left,a,v,lip)
          quad(lip,v,b,right,.69*i)
          quad(right,b,cut,cut)
       }
       left=a;lip=v;right=b
    }
    }
  }
  function summerFoliage(){
     if(m.hardy)return
     const map=k.tex(512,384,c=>{
        const rnd=k.rng(73034)
        function petal(x,y,a,l,w,t){
           c.fillStyle=t
           c.beginPath();c.ellipse(x,y,l,w,a,0,2*PI);c.fill()
        }
        for(let v=0;v<2;v++)for(let t=0;t<2;t++){
           c.save();c.translate(t*256,v*192)
           c.beginPath();c.rect(3,3,250,186);c.clip()
           const reeds=v&&t
           for(let i=0;i<(reeds?112:49);i++){
              const x=25+rnd()*203,y=18+rnd()*71,start=128+(x-128)*.423
              const a=atan2(y-193,x-start)
              c.strokeStyle=i%2?'#41482c':'#617344'
              c.lineWidth=1.36;c.beginPath();c.moveTo(start,193)
              c.quadraticCurveTo(x-7,y+28,x,y);c.stroke()
              for(let j=0;j<7;j++){
                const u=(j+rnd())*.142,k=1-u*u,o=x+(start-x)*u*u
                const b=a+(j%2?.671:-.697)*(reeds?.26:1)
                const blend=rnd()*.391+.62-.354*u
                const rgb=reeds?[139,161,62]:t?[89,116,69]:[112,141,76]
                const color='rgb('+rgb.map(n=>floor(n*blend)).join(',')+')'
                petal(o+cos(b)*9,188+(y-188)*k+sin(b)*8,b,8+rnd()*10,reeds?1.34:2.938,color)
              }
              if(reeds||i%5===1||!t&&!v)continue
              for(let j=0;j<(v?6:3);j++){
                 const u=x+rnd()*12-6,r=y+rnd()*11-6
                 for(let b=0;b<6;b++)petal(u+2.112*cos(b),r+2.112*sin(b),b,2.384,1.966,
                    v?j%2?'#d06072':'#f49399':j%2?'#ece3c5':'#fff9eb')
                 petal(u,r,0,1.373,1.533,'#d7ad4d')
              }
           }
           c.restore()
        }
     },true)
     m.hardy=new T.MeshStandardMaterial({map,alphaTest:.365,side:T.DoubleSide,roughness:.917})
  }
  const leaves=[]
  function spray(x,y,z,w,h,style=0){
     summerFoliage()
     if(!leaves[style]){
       let g=plane.clone(),uv=g.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,(style%2+.018+.964*uv.getX(i))*.5,(1-(style>>1)+.018+.964*uv.getY(i))*.5)
       leaves[style]=g
     }
     for(let i=0;i<3;i++){
       M.makeRotationFromEuler(new T.Euler((rand()-.5)*.503,PI*i/3+rand()*.48,(rand()-.5)*.374))
       M.scale(V.set(w,h,1))
       k.add(leaves[style],m.hardy,M.setPosition(x,y+h*.419,z))
     }
  }
  function trough(x,z,w=1.184,d=1.033,type=0){
     const y=grade(x,z)+.027
     G(x,y,z,.132,()=>{
       const height=type===2?.438:type===1?.598:.677
       const paint=type===2?0x444742:type===1?0x797e7a:0x525454
       B(0,.052,0,w-.146,.088,d-.148,ink)
       B(0,height*.5+.033,0,w,height-.064,d,paint)
       B(0,height-.02,0,w+.031,.037,d+.033,pewter)
       B(0,height-.002,0,w-.102,.046,d-.101,0x393326)
       if(!near)return
       if(garden)P(0,.052,0,w*1.98,d*2.139,garden.occlusion,0,-H)
       if(!fine){
          for(let i=0;i<4;i++)P(0,height+.314,0,w*1.532,1.162,m.plants,i*PI/4)
          return
       }
       for(const s of S){
          B(0,.118,d*s*.5,w,.014,.011,slate)
          for(const t of S)B(w*.5*t,height*.5+.031,d*.5*s,.027,height-.082,.029,slate)
       }
       for(let i=0;i<5;i++){
          const a=2*PI*i/5
          spray(sin(a)*w*.344,height,cos(a)*d*.364,w*(.421+.129*rand()),.438+.251*rand(),i%2?3:0)
       }
       spray(0,height,0,w*1.148,.951+rand()*.492,type===1?3:type===2?1:2)
       if(type===0&&w>1){
         spray(-w*.233,height+.179,-.058,w*.784,.773+rand()*.403,0)
         spray(w*.25,height+.128,.081,w*.728,.829+rand()*.308,2)
       }
     })
  }
  function cafeTable(x,z){
     const y=grade(x,z)+.024,front=x> -22
     G(x,y,z,-.14+rand()*.14,()=>{
       const sea=front?0xc5bca7:0x467460
       col(0,0,0,2.978,.028,iron,6)
       B(0,.745,0,.791,.046,.754,cream)
       if(near){
         if(garden)P(0,.049,0,2.886,1.974,garden.occlusion,0,-H)
         B(0,.017,0,.437,.041,.432,iron)
         col(0,0,.032,.745,.066,iron,8)
         for(let j=0;j<8;j++)B(0,.776,(j-3.5)*.094,.782,.024,.089,front?0xd0c5ad:0x9d724f)
         const chair=front?0x4d807d:0x405747
         for(const s of S){
           const t=s*.723
           k.diningSeat?.(t,0,-s*H,.468,0)
           B(t,.436,0,.424,.058,.412,chair)
           for(const a of S){
              const d=a*.184
              upright(t+s*.178,.397,d,.031,.791,.031,iron)
              upright(t-s*.164,.216,d,.029,.464,.028,iron)
              B(t+s*.175,.756+a*.047,0,.026,.079,.412,chair)
              if(fine){
                tube(t+.147,.442,d,t-.147,.074,d,.012,iron,4)
                tube(t-.147,.442,d,t+.147,.074,d,.012,iron,4)
              }
           }
           if(fine){
              const u=.221*s
              B(u,.793,0,.238,.012,.362,0x976d4a)
              col(u,.021,.802,.834,.115,white,12)
              B(u,.84,.011,.09,.021,.177,0xe2d0ae,0)
              col(u,-.24,.795,.927,.046,0x91a6a2,8)
              col(u,-.24,.924,.933,.047,white,8)
              if(s===1||!front)B(u+s*.141,.808,.017,.014,.012,.184,steel)
           }
         }
         col(.051,.201,.802,1.034,.052,0x34584d,8)
         col(.051,.201,1.02,1.113,.026,0x416654,8)
         B(-.073,.943,-.149,.155,.266,.061,0x704b32)
         bill('dine',-.073,.949,-.11,.144,.239)
       }
       const sections=8
       for(let i=0;i<sections;i++)G(0,0,0,i*PI/4,()=>{
          const material=i%2?sea:0xe9dfc5
          const p=(u,v)=>[u*v*.512,2.965-v*.445-.047*v*(1-u*u),1.234*v]
          for(let j=0;j<(fine?3:1);j++){
             const a=fine?2*j/3-1:-1,b=fine?2*(j+1)/3-1:1
             face(p(a,1),p(b,1),p(b,.031),p(a,.031),material)
             if(!near)continue
             face(p(b,1),p(a,1),p(a,.031),p(b,.031),material)
             const hem=u=>[u*.512,2.39-.054*(1-u*u),1.237]
             face(hem(a),hem(b),p(b,1),p(a,1),material)
             if(fine)tube(...hem(a),...hem(b),.009,cream,3)
          }
          if(!fine)return
          tube(0,2.871,0,.504,2.481,1.223,.014,slate,4)
          tube(0,2.412,0,.27,2.672,.657,.013,slate,4)
       })
       if(near){
          col(0,0,2.408,2.519,.057,brass)
          col(0,0,2.939,3.034,.076,brass,8)
       }
     })
  }
 G(X,0,Z,A,()=>{
    if(near&&j<3)step(function portPosters(){watersideBills(k,m)})
    for(const id of lots[j]){
      const p=b.members[id]?.map(q=>local(...q))
      if(!p)continue
      const h=heights[id],e=p.reduce((t,v)=>t+grade(...v),0)/p.length
      if(!j)market(p,e)
      else step(function warehouse(){house(p,id,h,e)})
    }
    if(j===0&&!far){
       if(near)step(graniteStreet)
       if(fine)step(summerFoliage)
       step(plaza)
    }
    if(j===2)step(lighthouse)
 })
 function store(w,h,names,tone,trim,type,addr){
   const labels=names.split('|'),n=labels.length
   const signH=type==='market'?1.012:.635
   const clear=h-signH-.224
   const shopw=w/n
   for(let i=0;i<n;i++)G((i+.5-n*.5)*shopw,0,0,0,()=>{
     const d=shopw,tag=labels[i],main=tag.length>4
     if(near&&/SADIE|19 FULTON/.test(tag)){
        allBay(d,h,0xe5dec9,'house','counter',28,.174)
        B(0,h-.519,.923,d-.072,.068,1.987,0xded5ba,0,.243)
        B(0,h-.748,1.834,d-.093,.123,.087,0xebe5d8)
        for(let j=-3;j<=3;j++){
           const x=j*d/7
           B(x,h-.614,.935,.057,.068,1.966,pewter,0,.238)
           tube(x,h+.329,.047,x,h-.749,1.846,.016,pewter,4)
        }
        k.night?.shop(0,2.476,.587,d,0xffdaaa,.619)
        return
     }
     if(near&&main)k.night?.shop(0,2.274,.387,d,0xffdeb1,.477)
     const t=(addr+i)%2?1:-1
     const l=d*.5-.257,door=min(1.716,l*.684),x=t*(l-door/2-.166),xb=-t*(door*.5+.17),W=d-door-.899
     const bg=type==='market'?ink:tone
     const poster=/BOWNE/.test(tag)?3:/CINEMA/.test(tag)?7:/MUSEUM|MARITIME/.test(tag)?1:/FULTON/.test(tag)?0:addr%3+4
     P(0,h*.5-.393,-1.075,d,h+1.126,0x2b241e)
     B(0,clear+.08+signH*.5,-.226,d-.034,signH+.182,.836,bg)
     B(0,h-.056,.172,d+.016,.117,.449,trim)
     if(!near){
       P(0,clear*.5,-.021,d-.344,clear,smoke)
       B(-d/2,clear*.5-.117,-.22,.349,clear+.386,.741,trim)
       return
     }
     const printW=min(d-.624,max(.66,tag.length*(main?.319:.183)))
     const masonry=type==='thomson'||type==='print'
     if(masonry)B(0,clear+signH*.534,.343,d-.137,signH+.017,.283,tone)
     if(tag!=='SOUTH STREET SEAPORT MUSEUM'||addr!==1085800)
        image(tag,0,clear+signH*.551,masonry?.497:.203,printW,min(signH*.881,printW*.319))
     const mh=clear+.451
     for(let s of S){
       B(s*(d*.5-.149),clear*.5-.265,-.362,.28,mh+.106,1.115,trim)
       B(s*(d*.5-.152),.078,.16,.296,.489,.178,trim)
       B(s*(d*.5-.156),clear-.13,.129,.307,.141,.25,trim)
     }
     const dh=min(2.427,clear-.413)
     B(x,dh*.5-.037,-.492,door,dh+.142,.144,tone)
     if(clearGlass)clearGlass(x,dh*.58,-.412,door-.232,dh*.709,4.66,dh*.709,0,(addr%119)+i,1)
     else P(x,dh*.58,-.412,door-.232,dh*.709,pane)
     for(let s of S)B(x+s*(door/2+.063),clear*.5,-.232,.121,clear+.128,.77,tone)
     B(x,dh+.051,-.193,door,.11,.618,tone)
     B(x,.033,-.021,door+.06,.086,.848,pewter)
     B(x+.273*t,1.031,-.304,.043,.478,.051,brass)
     P(x,dh+(clear-dh)*.5,-.069,door,clear-dh-.076,pane)
     P(x,dh*.199,-.415,door-.195,.188,trim)
     if(main)image('OPEN',x,dh*.705,-.401,.503,.132)
     B(xb,.036,-.275,W,.824,.781,tone)
     B(xb,.445,.082,W+.081,.097,.248,trim)
     const glazingH=clear-.461
     if(clearGlass&&W>.153){
        clearGlass(xb,glazingH*.5+.46,-1.028,W,glazingH,max(W,5),glazingH,0,addr%113+i,/BAKERY|FISH|SALT|DEL PORTO/.test(tag)?2:1,1)
        P(xb,glazingH*.5+.46,.023,W,glazingH,thinGlass)
        for(let s of S)P(xb+s*W*.496,.453+glazingH*.5,-.523,1.046,glazingH,tone,-s*H)
     }else P(xb,glazingH*.5+.46,.023,W,glazingH,display)
     const cols=max(2,round(W/(type==='market'?1.781:1.353)))
     for(let i=0;i<=cols;i++)upright(xb+W*(i/cols-.5),clear*.5+.201,.039,.066,glazingH,.096,tone)
     B(xb,dh+.048,.049,W,.084,.116,tone)
     if(fine&&main&&W>.379){
       B(0,clear-.013,-.86,d,.058,.814,ink)
       P(xb,clear-.549,-1.024,W*.753,.074,m.warm)
       B(xb,1.064,-.709,W,.087,.486,cedar)
       B(xb,1.724,-.736,W,.059,.453,cedar)
       for(let j=0;j<min(12,W*2.51);j++){
         let u=xb+(rand()-.5)*W*.811,y=j%2?1.757:1.114,l=.112+rand()*.337
         B(u,y+l/2,-.769+rand()*.18,.078+rand()*.176,l,.145,[cream,brass,teal,red,blue,stone,cedar][j%7])
       }
       for(let i=0;i<2;i++){
         let u=xb+W*(i-.5)*.56
         B(u,clear-.291,-.262,.048,.561,.04,iron)
         B(u,clear-.552,-.279,.32,.192,.276,ink)
         P(u,clear-.69,-.232,.249,.086,m.warm)
       }
     }
     image(poster,xb+.161*W*t,1.772,-.142,min(.853,W*.268),min(1.135,W*.355))
     if(W>1.8&&fine&&/BOWNE|MUSEUM|BAKERY|MARITIME|MARKET/.test(tag)){
        const displayType=/BOWNE/.test(tag)?0:/BAKERY/.test(tag)?1:2
        const n=min(7,round(W*.722))
        for(let i=0;i<n;i++){
           const u=xb+W*((i+.5)/n-.5),v=W/n-.118
           B(u,.633,-.309,v,.308,.495,cedar)
           B(u,.819,-.308,v+.018,.069,.524,brass)
           if(displayType===1){
              col(u,-.295,.854,.9,.255,white,8)
              for(let j=0;j<3;j++)col(u,-.287,.911+.096*j,1.007+.096*j,.216-j*.049,j%2?0xe5b88f:white,9)
           }else{
              B(u-.072,1.205,-.259,.414,.689,.056,ink)
              image(displayType===2?i%2:3,u-.072,1.207,-.224,.376,.632)
              for(let j=0;j<3;j++)B(u+.316,.912+.068*j,-.263,.287,.063,.378,[red,teal,cream][j])
           }
        }
        B(xb,2.695,-.384,W-.082,.073,.421,tone)
        P(xb,2.623,-.173,W*.901,.043,m.warm)
     }
     if(type==='print'||type==='row'){
       for(let j=0;j<3;j++)P(xb,.877+j*.452,.062,W,.041,trim)
       for(let j=0;j<cols;j++)P(xb+W*((j+.5)/cols-.5),clear*.5+.243,.064,.035,glazingH,trim)
     }
     if(main&&type!=='row'&&type!=='print'&&type!=='market'&&addr%4!==1){
       const u=d-.353,shade=[0x823e35,teal,0x243442,0x582526,0x354744][addr%5]
       B(0,clear-.193,.759,u,.068,1.458,shade,0,.319)
       B(0,clear-.524,1.439,u,.223,.086,shade)
       B(0,clear-.632,1.441,u,.027,.094,cream)
       if(fine)for(let t of S)tube(t*(u*.5-.056),clear-.896,.103,t*u*.492,clear-.512,1.403,.019,ink,5)
     }
     if(main&&type!=='market'&&d>4.8&&addr%4!==2&&fine){
       let xx=-t*(l-.107)
       B(xx,3.07,.704,.057,.959,.712,ink)
       for(let s of S)image(poster,xx+s*.034,3.07,.704,.688,.916,s*H)
       B(xx,3.608,.544,.067,.068,1.119,dark)
     }
   })
 }
 function upper(w,h,e,count,cols,type,trim,escape){
   const dx=w/cols,dy=(h-e-.501)/count
   const old=type==='row'||type==='print',finework=old||type==='iron'||type==='thomson'
   const archTop=type==='thomson'||type==='cream'
   const thin=type==='modern'||type==='hotel'
   const sw=dx*(thin?.705:.497)
   if(!near){
     for(let j=0;j<cols;j++)P((j+.5)*dx-w/2,(h+e)/2-.157,.056,sw,h-e-.891,smoke)
     for(let j=0;j<count;j++)B(0,e+dy*j,.058,w,.489,.16,trim)
     return
   }
   for(let i=0;i<count;i++)for(let a=0;a<cols;a++){
      const x=(a+.5)*dx-w/2,y=e+(i+.5)*dy
      const hh=dy*(old&&i===count-1?.493:thin?.733:.606)
      const casing=type==='print'?teal:old?0xc9b68f:type==='cream'?cream:iron
      P(x,y,-.158,sw+.293,hh+.302,ink)
      P(x,y,-.145,sw+.093,hh+.093,casing)
      if(clearGlass&&(old||i<3))clearGlass(x,y,-.131,sw-.023,hh-.031,w,hh,y,round(x*4+y*7+1024),2)
      else P(x,y,-.131,sw-.023,hh-.031,pane)
      if(old)P(x,y,-.112,sw-.024,hh-.032,m.tint)
       if(fine&&rand()<(old?.123:.31)){
        const down=.143+.51*rand()
        P(x,y+hh*(.5-.5*down),-.12,sw*.974,hh*down,rand()<.56?0x897c6c:0xa29887)
      }
      P(x,y+.011,-.092,sw,.065,casing)
      if(!old)P(x,y,-.085,.04,hh,casing)
      if(fine&&finework){
         for(let s of S){
           P(x,y+s*hh*.26,-.099,sw,.032,casing)
           P(x+s*sw*(old?.167:.249),y,-.104,.028,hh,casing)
         }
      }
      if(fine||old){
        for(let s of S)P(x+s*(sw/2+.047),y,-.039,.226,hh+.135,slate,-s*H)
        B(x,y-hh/2-.104,-.014,sw+.377,old?.094:.147,old?.26:.372,old?0x735342:trim)
        if(archTop&&i===count-1)arch(x,y+hh/2-.018,.093,sw*.5+.076,.182,.197,trim,8)
        else B(x,y+hh/2+.097,old?-.107:-.024,sw+.334,.181,.268,old?0x9b6146:trim)
      }else P(x,y-hh/2-.089,.051,sw+.311,.131,trim)
      if(thin&&i<count-1&&a%3===0)P(x,y+dy*.5,-.119,sw+.198,.654,slate)
   }
   B(0,h-.313,.048,w+.127,.239,.399,trim)
   B(0,h-.083,.076,w+.131,.177,.563,old?cream:iron)
   if(fine&&!thin){
     for(let i=0;i<cols*2;i++)B(w*((i+.5)/(cols*2)-.5),h-.484,.118,.183,.209,.259,trim)
   }
   if(fine)for(let a of S){
     const u=(w*.5-.117)*a
     B(u,(e+h)*.5,.108,.109,h-e-.146,.109,pewter)
     for(let y=e+.543;y<h-.438;y+=dy)B(u,y,.099,.136,.078,.128,iron)
   }
   if(escape)for(let i=0;i<count;i++){
     const y=e+(i+.176)*dy,l=min(4.38,w*.731)
     B(0,y,.61,l,.112,1.303,iron)
     B(0,y+.879,1.244,l+.134,.071,.074,iron)
     for(let s of S)B(l*s*.501,y+.879,.644,.061,.071,1.203,iron)
     for(let j=0;j<=16;j++)upright(l*(j/16-.5),y+.422,1.219,.043,.867,.037,iron)
     if(i===count-1)continue
     for(let v of [.238,.94])slope(-l*.422,y,v,l*.422,y+dy,.115,.084,iron)
     if(fine)for(let a=0;a<14;a++)B((a/14-.5)*l*.844,y+a*dy/14,.571,.274,.065,.787,iron)
   }
 }
 function house(p,id,height,e){
   const data=runs[id]||['red'],type=data[0],row=type==='row',hotel=type==='hotel'
   const h=height-(row?3.689:0),base=type==='print'?4.073:height<14?3.678:4.161
   const cols=max(1,round((h-base-.382)/(hotel?3.114:3.449)))
   const mat=!far&&(row||id===1082003||type==='print')?m.clay:type==='thomson'?rock:type==='modern'?whiteStone:row||id%7<4?mass:id%5?soot:brickDark
   const trim=type==='print'||type==='iron'?pale:row?cream:type==='modern'?slate:sand
   const tone=row?cream:type==='print'?teal:type==='hotel'?iron:[iron,teal,slate,ink,0x622c25,0x283d49][id%6]
   G(0,e,0,0,()=>{
     const flag=new Set(),n=p.length
     if(!far)for(let j=1;j<data.length;j+=5){
       const start=data[j],end=data[j+1]
       for(let u=start;u!==end;u=(u+1)%n)flag.add(u)
       side(p[start],p[end],w=>{
         const y=grade((p[start][0]+p[end][0])/2,(p[start][1]+p[end][1])/2)-e
         const front=base-y,pier=data[j+2]
         G(0,y,0,0,()=>{
             if(near&&(row||id===1082003&&j===1))rowFront(w,front,id,j)
             else store(w,front,data[j+3],tone,trim,type,id+j)
          })
         upper(w,h,base,cols,pier,type,trim,data[j+4])
         if(near&&type==='row'){
            for(let i=0;i<pier;i++){
               const u=(i+.5-pier*.5)*w/pier
               B(u,base+.602,.054,.049,.307,.141,iron)
               P(u,base+.62,.14,.374,.067,iron)
            }
         }
         if(row&&near){
           B(0,4.13,.062,w-.029,.081,.182,0x6b564c)
           if(id===1085799){
             for(const i of S){
               const x=i*(w*.5-.077)
               tube(x,3.611,.111,x,4.038,.285,.067,pewter,8)
               col(x,.278,4.03,4.741,.067,pewter,8)
               tube(x,4.741,.274,x,5.162,.105,.067,pewter,8)
             }
           }
         }
         if(!near){
           P(0,h/2+base/2,-.025,w,h-base,mat)
           B(0,h-.147,.017,w,.294,.438,trim)
           return
         }
         // Masonry reveals frame the shadowed panes. Adjacent floors share a lintel.
         const dy=(h-base-.501)/cols,dx=w/pier
         const thin=type==='modern'||type==='hotel',old=type==='row'||type==='print'
         const sw=dx*(thin?.705:.497)
         for(let i=0;i<cols;i++){
            const Y=base+(i+.5)*dy
            const hh=dy*(old&&i===cols-1?.493:thin?.733:.606)
            const fill=(dy-hh)*.5-.08
            for(let t of S)P(0,Y+t*(dy-fill)*.5,0,w,fill+.0001,mat)
            for(let j=0;j<=pier;j++){
              const m=(dx-sw-.138)*.5
              P(j*dx-w/2+(j===0?m/2:j===pier?-m/2:0),Y,0,(j===0||j===pier)?m:m*2,hh+.16,mat)
            }
         }
         P(0,h-.251,0,w,.502,mat)
         P(0,base+(h-base)/2,-.252,w,h-base,mat)
         B(0,base-.083,.022,w+.041,old?.095:.167,old?.214:.521,old?0x826453:trim)
         if(type==='thomson'||type==='print')for(let a=0;a<=pier;a++){
           const x=dx*(a-pier*.5)
           B(x,base*.5,.198,.293,base,.392,ash)
           B(x,base-.247,.161,.476,.209,.56,cream)
         }
       })
     }
     for(let u=0;u<n;u++){
       if(flag.has(u))continue
       const a=p[u],q=p[(u+1)%n]
       wall(a,q,-1.02,h,far?type==='thomson'?cream:brick:mat)
       if(near&&hypot(q[0]-a[0],q[1]-a[1])>4.876)side(a,q,w=>B(0,h-.089,-.068,w,.162,.178,slate))
     }
     lid(p,h-.013,row?slate:pewter)
     if(row){
       const l=p[data[1]],r=p[data[2]]
       side(l,r,w=>{
         const d=17.151
         for(let s of S){
            B(0,h+1.758,-d/2+s*d*.25,w-.068,.171,9.317,slate,0,s*.389)
            if(fine){
              const n=round(w/1.116)
              for(let q=1;q<n;q++)B(w*(q/n-.5),h+1.875,-d/2+s*d*.25,.043,.071,9.274,iron,0,s*.389)
            }
            for(let t of S)B(t*w*.49,h+1.813,-d/2+s*d*.25,.142,.269,9.382,stone,0,s*.389)
         }
         B(0,h+3.548,-d/2,w,.17,.223,iron)
         for(let s of S){
           const x=s*w*.492
           if(s<0)face([x,h,.022],[x,h,-d],[x,h+3.632,-d/2],[x,h+3.632,-d/2],far?rust:mat)
           else face([x,h,-d],[x,h,.022],[x,h+3.632,-d/2],[x,h+3.632,-d/2],far?rust:mat)
         }
         B(w*.396,h+3.211,-6.22,.749,2.32,.876,far?rust:mass)
         if(far)return
         B(w*.396,h+4.361,-6.22,.821,.176,.944,cream)
         for(let i=0;i<2;i++){
           const x=w*(i-.5)*.449
           B(x,h+.932,-2.936,1.405,1.921,2.967,cream)
           P(x,h+1.257,-1.444,.94,1.078,pane)
           for(let t of S)B(x+t*.423,h+2.052,-2.889,.977,.119,3.111,slate,0,0,-t*.362)
           if(near){
             P(x,h+1.257,-1.431,.041,1.067,white)
             P(x,h+1.254,-1.426,.934,.049,white)
           }
         }
       })
     }else if(!far){
       const x=p.reduce((s,q)=>s+q[0],0)/n,z=p.reduce((s,q)=>s+q[1],0)/n
       if(!CityGeo.contains(p,x,z))return
       B(x,h+.486,z,1.736,1.081,2.411,slate,-.105)
       B(x,h+1.034,z,1.811,.107,2.491,pewter,-.105)
       if(near){
         B(x,h+.668,z+1.189,1.31,.482,.091,iron,-.105)
         for(let s of S)B(x+s*.427,h+1.115,z,.623,.074,.624,slate)
       }
     }
   })
 }
  function marketWing(w,i,y,h){
    const front=i===20,hero=i===1||front
    // The recessed openings follow the break in the roof instead of a
    // continuous belt of plate glass. The end bays are paired, with a
    // larger mullioned opening between jambs under each shallow gable.
    const widths=[.146,.229,.25,.229,.146]
    const shell=near?m.clay:mass
    B(0,10.462,-.217,w-.03,8.893,.222,shell)
    B(0,6.209,-.023,w-.019,.243,.423,iron)
    B(0,h-.084,-.018,w+.015,.168,.324,ash)
    if(near)B(0,h+.49,-.031,w-.04,.076,.078,iron)
    let run=-w/2
    for(let j=0;j<5;j++){
       const width=w*widths[j],u=run+width*.5
       run+=width
       G(u,0,0,0,()=>{
          const pavilion=hero&&(j===1||j===3),n=pavilion?3:j===2?4:2
          let first=-width/2
          for(let t=0;t<n;t++){
             const d=width*(pavilion?t===1?.53:.235:1/n)
             const x=first+d*.5
             first+=d
             const ph=pavilion&&t===1?4.235:3.733
             const c=d-(pavilion?.828:.727),edge=8.161
             B(x,edge+ph*.5,-.032,c+.016,ph,.116,iron)
             if(!near){P(x,edge+ph*.5,.036,c-.1,ph-.076,smoke);continue}
             if(clearGlass)clearGlass(x,edge+ph*.5,.035,c-.088,ph-.083,max(5.127,d),ph,edge,31+i+t+j*3,1)
             else P(x,edge+ph*.5,.036,c-.088,ph-.083,pane)
             P(x,edge+ph*.5,.045,c-.1,ph-.092,m.tint)
             const cols=max(2,round(c/1.206))
             for(let q=0;q<=cols;q++)upright(x+c*(q/cols-.5),edge+ph*.5,.092,.063,ph,.123,iron)
             for(const s of S)B(x+s*(c*.5+.129),edge+ph*.5,.046,.191,ph+.433,.364,m.clay)
             B(x,edge+ph-.697,.087,c,.086,.149,iron)
             B(x,edge-.282,.033,c+.241,.549,.246,ash)
             B(x,edge-.029,.111,c+.214,.132,.199,pale)
             B(x,edge+ph+.117,-.021,c+.414,.227,.481,m.clay)
          }
          if(pavilion){
             B(0,13.589,.023,width-.491,1.721,.323,ash)
             if(!near)return
             bill('dock',0,13.59,.192,width-.726,1.589)
             const roof=width*.497,peak=h+2.47,y=h+.693
             face([-roof,y,-.103],[roof,y,-.103],[0,peak,-.103],[0,peak,-.103],0x836247)
             B(0,y-.044,.032,width+.212,.143,.431,iron)
             for(let t of S){
                const x=t*roof
                B(x,10.586,.092,.457,8.938,.566,m.clay)
                slope(0,peak,.047,x,y,.193,.322,iron)
                slope(0,peak+.158,-3.42,x,y+.132,.164,7.466,slate)
                slope(0,y,.034,x*.488,peak-.874,.104,.157,iron)
                for(let q of [0,1]){
                   const xx=x*(q?.532:.816)
                   upright(xx,y+(1-abs(xx/roof))*.826,.083,.074,(1-abs(xx/roof))*1.616,.147,iron)
                }
                B(x,13.527,.453,.573,.273,.47,ink)
                B(x,14.122,.499,.271,.473,.272,iron)
                col(x,.347,h-.467,h+5.579,.056,steel,7)
                col(x,.347,h+5.577,h+5.723,.088,brass)
                ensign(x,(i+j*2+t)*1.875)
             }
             B(0,(peak+y)*.5,.035,.136,peak-y,.234,iron)
          }else if(near){
             for(let q=0;q<round(width/.198);q++)upright(-width*.5+q*.198,h+.253,-.081,.029,.515,.043,iron)
             if((i===1&&j===0)||(i===20&&j===4)){
                B(0,13.535,.017,width*.9,.993,.233,0x392e28)
                bill(i===1?'screen':'eat',0,13.535,.142,width*.882,.964)
             }
          }
       })
    }
    const tracks=[-w*.5,-w*.366,-w*.139,w*.121,w*.362,w*.5]
    for(let j=0;j<5;j++){
      const d=tracks[j+1]-tracks[j],x=tracks[j]+d*.5
      const cinema=i===1&&j===1,club=front&&j===3
      const label=!hero?null:cinema?'screen':club?'club':j===1?'eat':j===3?'market':null
      step(function marketShop(){
        G(x,y,0,0,()=>{
          const tall=6.112-y
          if(near&&!hero){
            store(d,tall,['FULTON MARKET','MARKET','11 FULTON STREET','THE TUCK ROOM','FULTON MARKET'][j],iron,slate,'market',i+j)
            return
          }
          if(!near){
             P(0,3-y*.5,-.051,d-.061,6.277-y,smoke)
             B(-d*.5,2.87-y*.5,-.062,.718,6.663-y,.64,shell)
             return
          }
          const mid=tall-1.413,stage=cinema||club
          B(0,tall*.5,-1.377,d-.026,tall+.094,.097,0x312a21)
          B(-d/2,2.819-y*.5,-.127,.738,6.84-y,.723,m.clay)
          B(-d/2,.206,-.118,.795,.939,.785,ash)
          B(0,tall-.06,-.021,d,.883,.292,0x252f32)
          B(0,mid+.22,.053,d-.714,.952,.241,0x242c2d)
          B(0,mid-.341,.162,d-.667,.163,.337,ink)
          B(0,.041,-.084,d-.563,.562,.493,0x33363a)
          if(!label){
            const u=(j===4?-1:1)*d*.29
            B(u,3.142,.348,.137,.878,.624,iron)
            for(const s of S)bill(j===2?'cover':'fleet',u+s*.076,3.142,.353,.607,.834,s*H)
            B(u,3.621,.292,.127,.089,.851,ink)
          }
          if(label){
            const width=min(d*.666,cinema?6.383:5.239)
            B(0,mid-.016,.223,width+.119,.691,.227,0x222826)
            bill(label,0,mid-.017,.349,width,.639)
          }
          const p=stage?3.617:2.288
          if(stage){
             for(const j of S)doorPair(j*p*.25,.039,.031,p*.484,2.537,ink,'club')
          }else doorPair(0,.039,.031,p,2.537,iron,'club')
          const upper=mid-2.967
          windowBay(0,2.641+.5*upper,-.143,p,upper,iron,52)
          frame(0,2.641+.5*upper,.032,p+.143,upper+.061,.183,ink)
          for(let t of S){
             const width=(d-p)*.5-.647,at=t*(p*.5+width*.5+.139)
             shopWindow(at,width,0x222c2b,club?'club':'counter',63+i+j+t,.258,mid-.61)
             if(width>2.753){
                bill(cinema?'cover':club?'clubDoor':'dine',at+t*width*.284,1.705,.135,.527,cinema?.833:.334)
                B(at+t*width*.284,1.708,.101,.583,cinema?.896:.392,.051,0x263432)
             }
          }
          B(d*.5-.442,3.776,.273,.204,.413,.127,brass)
          B(d*.5-.442,3.771,.343,.117,.344,.06,m.warm)
          k.night?.shop(0,2.818,.454,d-.819,cinema?0xffcc8b:0xffe1bb,.618)
        })
      })
    }
  }
  function marketCorner(p,e,h){
    const width=17
    const sheet=m.bills
    for(let i=3;i<20;i++){
       const a=p[i],b=p[i+1]
       side(a,b,w=>{
         const y=grade((a[0]+b[0])*.5,(a[1]+b[1])*.5)-e
         B(0,13.587,-.119,w+.022,2.521,.389,ash)
         B(0,7.114,-.213,w+.043,2.251,.433,m.clay)
         B(0,h-.071,.077,w+.043,.149,.184,iron)
         B(0,10.209,-.129,w+.052,4.227,.153,smoke)
         if(near){
           if(clearGlass)clearGlass(0,10.201,-.026,w+.008,4.17,4.646,4.17,8.088,74,2)
           else P(0,10.204,-.024,w+.008,4.163,pane)
           B(0,11.617,.026,w+.016,.088,.126,iron)
           B(0,8.043,.008,w+.039,.254,.322,rock)
           if(i%2===0)B(w*.5,10.166,.029,.081,4.373,.213,iron)
           const g=plane.clone(),uv=g.attributes.uv
           const [l,t,W,Y]=sheet.tiles.get('dock')
           for(let j=0;j<4;j++)uv.setXY(j,(l+(19-i+uv.getX(j))*W/width)/1024,1-(t+(1-uv.getY(j))*Y)/1024)
           k.add(g,sheet.print,M.makeScale(w+.017,1.718,1).setPosition(0,13.562,.09))
           B(0,h+.423,.031,w+.017,.073,.104,iron)
           for(let q=-1;q<=1;q++)upright(w*.339*q,h+.194,.023,.036,.43,.051,iron)
         }
         if(i>=8&&i<14)return
         if(i===7||i===14){
           B(0,3.043,-.129,w+.039,6.392,.751,m.clay)
           B(0,.388+y,-.064,w+.084,1.114,.743,ash)
         }else{
           B(0,2.747,-.19,w+.038,6.693,.216,smoke)
           if(!near)return
           windowBay(0,3+y*.5,-.013,w+.019,6.137-y,iron,48)
           B(w*.5,2.991,.035,.061,6.194,.131,iron)
           B(0,2.78+y,.037,w+.049,.111,.155,iron)
           B(0,.054+y,.043,w+.051,.346,.176,iron)
         }
       })
    }
    // A shop portal follows the chord between the two brick piers.
    side(p[8],p[14],w=>{
       const y=grade((p[8][0]+p[14][0])*.5,(p[8][1]+p[14][1])*.5)-e
       G(0,y,0,0,()=>{
         B(0,2.794,-.641,w+.177,6.677,.683,0x132d23)
         if(!near)return
         B(0,4.233,-.218,w+.019,3.61,.266,0x263d26)
         bill('green',0,4.249,-.072,w-.124,3.411)
         for(let t of S){
            doorPair(w*.237*t,.039,-.15,w*.458,2.463,ink,'club')
            B(t*(w*.5-.128),2.938,.058,.265,6.12,.664,m.clay)
            B(t*(w*.5-.13),.274,.051,.311,.717,.696,ash)
            R(.252*t,1.21,-.039,.252*t,1.21,.044,.051,brass,8)
         }
         B(0,2.546,-.029,w-.244,.137,.197,iron)
         B(0,5.989,.171,w+.29,.437,1.323,m.clay)
         for(let j=-1;j<=1;j++)col(j*1.04,.342,5.758,5.78,.092,m.warm,7)
         k.night?.shop(0,2.714,.077,w,0xffdea1,.867)
       })
    })
  }
  // Fit the support cables to the survey curve. Adjacent canopy panels
  // share exactly the same eave at each change of direction.
  function suspendedRoof(p,h){
    const data=[],N=p.length
    for(let i=0;i<N;i++){
       const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N]
       const normal=([x,z],[u,v])=>[(v-z)/hypot(v-z,u-x),(x-u)/hypot(v-z,u-x)]
       const [a1,a2]=normal(a,b),[b1,b2]=normal(b,c),w=1+a1*b1+a2*b2
       const offset=i>=3&&i<=20?3.978:3.168
       data.push([b[0]+(a1+b1)*offset/w,b[1]+(a2+b2)*offset/w])
    }
    const mixed=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
    for(let i=0;i<N;i++){
       const n=(i+1)%N,a=p[i],b=p[n],arc=i>=3&&i<20
       const mag=hypot(b[0]-a[0],b[1]-a[1])
       const steps=arc?1:max(1,ceil(mag/(near?2.054:7.16)))
       function station(t,v){
         const u=mixed(a,b,t),w=mixed(data[i],data[n],t)
         const [x,z]=mixed(u,w,v)
         const round=arc?sin((i-3+t)*PI/17):0
         const y=6.237+(.182*round-.834)*v-.374*sin(PI*v)+.849*round*v
         return [x,y,z]
       }
       for(let j=0;j<steps;j++){
         const t=j/steps,r=(j+1)/steps
         const n=near?3:1
         for(let k=0;k<n;k++){
            const a=station(t,k/n),b=station(r,k/n),c=station(r,(k+1)/n),d=station(t,(k+1)/n)
            face(a,b,c,d,0xaba99f)
            face(d,c,b,a,0x6f6d66)
            if(near)tube(...a,...d,.052,slate,5)
         }
         const edge=station(t,1),end=station(r,1)
         const bottom=p=>[p[0],p[1]-.114,p[2]]
         face(bottom(end),bottom(edge),edge,end,pewter)
         if(!near)continue
         tube(...edge,...end,.081,0xb6b3a8,7)
         tube(...bottom(edge),...bottom(end),.046,iron,5)
         if((arc&&(i===4||i===10||i===16))||!arc&&j%3===1){
           const [x,y,z]=station(t,.046),v=station(t,.938)
           const strut=[x,h-.922,z]
           tube(...strut,...v,.031,iron,6)
           tube(x-.021,h-.918,z+.013,x+.207*(v[0]-x),h-2.349,z+.207*(v[2]-z),.061,pewter,6)
           B(x,h-.909,z,.292,.411,.303,iron)
           B(v[0],v[1]+.075,v[2],.219,.23,.257,iron)
           B(v[0],v[1]-.092,v[2],.175,.056,.191,m.warm)
         }
         const p0=station((t+r)/2,.588)
         col(p0[0],p0[2],p0[1]-.133,p0[1]-.037,.092,iron,7)
         col(p0[0],p0[2],p0[1]-.151,p0[1]-.129,.078,m.warm,7)
         if(j%2===0&&(!arc||i%4===0))k.night?.light(p0[0],p0[1]-.157,p0[2],0xffdaaf,.489,'canopy')
       }
    }
  }
 function market(p,e){
   // The convex masonry corner is a 17-segment survey arc. Steel hangers,
   // glazing, flags and the canopy all follow the arc tangent.
   G(0,e,0,0,()=>{
     const h=14.943
     if(far){
       for(let i=0;i<p.length;i++)wall(p[i],p[(i+1)%p.length],-1,h,brick)
     }else{
       for(const [i,end] of [[1,3],[20,22],[22,0],[0,1]])step(function marketSide(){
         const a=p[i],q=p[end]
         side(a,q,w=>{
           const y=grade((a[0]+q[0])*.5,(a[1]+q[1])*.5)-e
           marketWing(w,i,y,h)
         })
       })
       step(function entrance(){marketCorner(p,e,h)},function portCanopy(){suspendedRoof(p,h)})
     }
     step(roofPlant)
     function roofPlant(){
     lid(p,h-.038,slate)
     G(0,0,-176.6,-.098,()=>{
       B(-.69,17.31,-1.093,54.15,4.35,39.941,far?pale:rock)
       B(-.69,19.492,-1.093,54.442,.351,40.164,pewter)
       B(-.85,20.24,-.291,35.36,1.468,22.314,slate)
       if(far)return
       if(near){
         // Break up the main mechanical enclosure with folded duct
         // caps, raised clerestory glazing, service rails and louvers.
         for(let t of S){
           B(-.85,21.058,t*10.912-.291,35.386,.182,.151,pewter)
           B(-.85,20.276,t*11.182-.291,34.771,1.061,.081,iron)
           for(let j=0;j<4;j++)B(-.85,19.853+j*.255,t*11.286-.291,34.714,.077,.176,pewter)
           for(let i=-2;i<=2;i++){
             const x=6.673*i-.85,z=t*6.225-.226
             B(x,21.181,z,5.939,.415,5.377,steel)
             B(x,21.478,z,5.823,.191,5.136,smoke)
             for(let n=-2;n<=2;n++)B(x+n*1.426,21.576,z,.089,.081,5.274,pewter)
           }
         }
         B(-.85,21.164,0,33.589,.389,1.173,steel)
         for(let i=-3;i<=3;i++)B(-.85+i*4.764,21.048,0,1.047,.142,7.319,pewter)
       }
       for(let t of S)for(let i=-4;i<5;i++){
         B(5.781*i,20.306,t*15.343-1.139,4.713,1.439,2.844,steel)
         B(5.781*i,21.086,t*15.343-1.139,4.472,.126,2.562,slate)
         if(near)for(let r of S)B(5.781*i+r*1.133,21.168,t*15.343-1.139,1.59,.097,1.705,iron)
       }
     })
     }
   })
 }
 function plaza(){
   const thick=new T.IcosahedronGeometry(1,0)
   const plant=(x,y,z,w,h,c)=>k.add(thick,c,M.makeScale(w,h,w).setPosition(x,y,z))
   for(let [x,z,t,v] of fixtures)lantern(x,grade(x,z),z,t,v)
   for(let j=0;j<tables.length;j+=4)step(function cafe(){
      for(let i=j;i<min(tables.length,j+4);i++)cafeTable(...tables[i])
   })
   for(let j=0;j<pots.length;j+=5)step(function planter(){
      for(let i=j;i<min(pots.length,j+5);i++)trough(...pots[i],1.192,1.079,i%4===1?1:i%3===0?2:0)
   })
   if(fine)step(function frontage(){
      // The narrow boxes sit against the line of market mullions.
      for(const x of [-20.72,-13.294,-6.944,7.691,20.54,34.633])
         trough(x,-209.891+(x+22)*.112,1.084,.634,x>0?1:2)
   })
   if(near)step(lamps)
   function lamps(){
   // Historic district identity boards and museum wayfinding.
   for(let [x,z,a,t] of [[-52.074,-204.132,.927,0],[-50.047,-184.592,.815,5],[-28.813,-219.71,2.51,4],[-37.762,-154.67,4.128,7],
    [-38.262,-251.285,.614,2],[21.613,-212.61,.213,1],[-22.06,-279.34,-.736,0]]){
     G(x,grade(x,z),z,a,()=>{
       for(let s of S){
         B(.412*s,.636,0,.069,1.519,.076,iron)
         B(.412*s,1.476,0,.076,.121,.139,brass)
       }
       B(0,.923,0,.85,1.159,.071,iron)
       for(let s of S)bill(t===5?'paper':t===4?'dine':t===0?'fleet':t===1?'buoy':'cover',0,.923,.042*s,.804,1.103,s<0?PI:0)
     })
   }
   // Warehouse loading bollards along the entry from South Street.
   for(let i=0;i<7;i++){
      if(i===3)continue
      const x=-57.52+2.51*i,z=-151.715+i*.166,y=grade(x,z)
      col(x,z,y-.17,y+.804,.098,iron)
      col(x,z,y+.647,y+.711,.099,brass)
   }
   for(let z of [-166.68,-173.57,-180.43,-187.34,-195.39,-204.06]){
     // Surveyed row and market frontages are not parallel. Interpolate
     // between each pair of attachment eyes rather than a nominal width.
     const x=-55.80-.0985*(z+189.6),end=z+2.751
     const X=-40.734-.1465*(end+147.77)
     let prior
     for(let j=0;j<=20;j++){
       const t=j/20,v=2*t-1
       const a=x+t*(X-x),b=grade(x,z)+6.638+.881*v*v,c=z+t*(end-z)
       if(j===0||j===20)B(a,b,c,.292,.203,.14,iron,-.119)
       if(prior)tube(...prior,a,b,c,.014,iron,4)
       prior=[a,b,c]
       if(j%2===0)continue
       B(a,b-.095,c,.039,.196,.034,iron)
       plant(a,b-.243,c,.062,.086,m.warm)
       if(j%4===1)k.night?.light(a,b-.243,c,0xffdc9c,.468,'festoon')
     }
   }
   }
 }
 function lighthouse(){
   const [x,z]=lightXY,y=grade(x,z)
   G(x,y,z,.117,()=>{
     function band(a,h,r,d,c,n=24){
       k.add(new T.CylinderGeometry(d,r,h,far?9:n),c,M.makeTranslation(0,a+h/2,0),2*PI*r,h)
     }
     band(-.668,.991,2.476,2.41,far?stone:ash)
     band(.316,4.117,2.293,2.039,white)
     band(.527,.872,2.322,2.275,red)
     band(2.416,.793,2.201,2.149,dark)
     band(3.982,.461,2.074,2.066,red)
     band(4.433,.218,2.206,2.206,ink)
     band(4.649,6.642,1.643,1.369,white)
     band(11.291,.794,1.369,1.818,white)
     band(12.085,.148,1.929,1.929,slate)
     band(12.233,2.20,1.167,1.167,far?teal:pane,12)
     band(14.433,.164,1.481,1.481,ink)
     band(14.597,.989,1.502,.446,iron,12)
     band(15.58,.621,.422,.397,iron)
     col(0,0,16.186,21.54,.078,steel,8)
     if(far)return
     for(let i=0;i<12;i++)G(0,0,0,i*PI/6,()=>{
       B(0,12.718,1.829,.056,1.172,.063,iron)
       B(0,13.255,1.781,1.012,.069,.073,iron)
       B(0,12.774,1.781,.984,.051,.059,iron)
       B(0,13.37,1.136,.071,2.198,.063,iron)
       if(i%4===0){
         B(0,13.524,1.158,.328,.579,.117,0x418454)
         B(0,13.52,1.237,.194,.303,.049,m.warm)
         B(0,9.617,1.467,.468,.838,.132,dark)
       }
       if(near)for(let y=5.2;y<11;y+=1.374)B(0,y,1.408+(11-y)*.041,.779,.033,.042,pale)
     })
     for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
        B(0,2.854,2.143,2.465,.643,.153,ink)
        image(['SEAPORT','MUSEUM','SOUTH STREET','TITANIC'][i],0,2.858,2.231,2.436,.567)
        image('1913',0,1.814,2.294,.725,.313)
     })
     if(!near)return
     for(let s of S)tube(.61*s,15.166,0,0,21.283,0,.018,steel,5)
     B(0,21.494,0,.139,.126,.141,brass)
   })
 }
}
})()
