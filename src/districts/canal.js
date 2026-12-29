'use strict'
// Canal Street · Centre to Mott. Original storefront study. Local survey
// ring indices, roof records and image references in research/canal.md.
;(()=>{
const {sin,cos,PI,abs,max,min,hypot,atan2,round,ceil,floor}=Math,S=[-1,1]
const iron=0x28282a,bronze=0x73523e,gilt=0xc19956,slate=0x4c5458,frank=0x22262a,
 bone=0xe1d4be,cream=0xf4ecdb,stone=0xb5a28b,brick=0x944332,sand=0xb2916a,
 rust=0x9f5640,durham=0x6f392a,chalk=0xd3c9b7,gray=0x777674,glaze=0x304450,
 red=0xb3211f,ox=0x691c1d,jade=0x1d593d,ink=0x172b39,navy=0x213d62,blue=0x126280,
 sky=0x9aaeb1,silver=0xb0afa5,pink=0x8d3143,orange=0xea7826
// A-Z display codes. J jewelry, G clothing & souvenirs, F groceries,
// H pharmacy, T bakery, L lobby. Last column is the awning canvas.
const storefront={
 'gifts':['紐約禮品','NEW YORK GIFTS',jade,'G',red],
 'kungfu':['功夫茶','KUNG FU TEA',0x2d2827,'T',0],
 'souvenir':['華埠紀念品','CHINATOWN  •  GIFTS',0x285141,'G',red],
 'dollar':['百貨精品','A DOLLAR STORE',jade,'G',jade],
 'cell':['手機維修','MOBILE REPAIR',0x115d89,'H',0],
 'dumpling':['手工水餃','DUMPLING HOUSE',red,'T',ox],
 'doctor':['醫務中心','232 CANAL   •   MEDICAL',blue,'L',0],
 'studio':['美容護膚','BEAUTY STUDIO',pink,'H',0],
 'market':['東方商場','CANAL  •  GIFTS',0x334a43,'G',0x671b26],
 'bags':['旅行用品','LUGGAGE & BAGS',navy,'G',navy],
 'diamond':['鑽石珠寶','DIAMOND JEWELRY',ox,'J',0],
 'perfume':['香水批發','PERFUMES',red,'H',red],
 'trading':['貿易公司','BAXTER TRADING',0x174b60,'G',0],
 'optical':['光明眼鏡','OPTICAL CENTER',blue,'J',0],
 'travel':['華埠旅行社','CHINATOWN TRAVEL',0x255592,'L',0],
 'tea':['茗茶茶莊','TEA & GINSENG',jade,'F',jade],
 'watch':['鐘錶行','WATCH REPAIR',ink,'J',0],
 'plaza':['購物中心','CANAL  •  PLAZA',0x99222b,'G',red],
 'bakery':['西餅麵包','CHINESE BAKERY',ox,'T',0x80271d],
 'jade':['翡翠玉器','JADE & PEARLS',0x164939,'J',0],
 'food':['劉氏食品公司','WIN SEA FOOD MARKET INC.',0xf7c637,'F',red],
 'sun':['新世界茶餐廳','SUN SAI GAI RESTAURANT',0x8f201a,'T',0xa82117],
 'exclusive':['珠寶金行','EXCLUSIVE JEWELERS',0x9a1614,'J',0],
 'fish':['海味參茸','DRIED SEAFOOD',0x82241b,'F',0xc02d21],
 'herbs':['博愛西藥房','BAC AI PHARMACY',0x125941,'F',jade],
 'import':['華僑百貨','IMPORTS & GIFTS',red,'G',0x883536],
 'canal':['堅尼路二一零號','210 CANAL STREET',ink,'L',0],
 'skin':['護膚中心','SKIN CARE',0x544639,'H',0],
 'fashion':['時裝精品','MULBERRY FASHION',iron,'G',0],
 'jewels':['珠寶金行','FINE JEWELRY',0x68332b,'J',0],
 'design':['金銀首飾','CANAL GOLDSMITH',0x463126,'J',0],
 'flowers':['鮮花禮品','FLOWERS & GIFTS',0x3e6041,'G',0x2b5035],
 'hung':['雄記超級市場','HUNG KEE MEAT FOOD MARKET, INC.',0x9f2219,'F',0xaf221a],
 'bank':['金融中心','FINANCIAL SERVICES',0x265072,'L',0],
 'jewelry':['金玉滿堂','GOLD & JADE',ox,'J',0],
 'fine':['精品首飾','198  •  JEWELERS',0x1d593d,'J',0],
 'kamman':['金門食品公司','NEW KAM MAN',0xeeb520,'F',0xbb2818],
 'pharmacy':['中西藥房','CANAL PHARMACY',0x267045,'H',0],
 'dragon':['龍珠寶金行','195 DRAGON JEWELRY',ox,'J',0],
 'bright':['金鑽首飾','DIAMONDS & GOLD',ink,'J',0],
 'goldjade':['金玉珠寶','GOLDEN JADE JEWELRY INC.',0xfbc628,'J',0],
 'fook':['六福珠寶','LUKFOOK JEWELLERY',0x511e24,'J',0],
 'mott':['勿街八十三號','83 MOTT STREET',slate,'L',0],
 'noodle':['粥粉麵飯','CANTONESE NOODLES',red,'T',0xc02421],
 'rice':['港式燒臘','BARBECUE & RICE',0x773327,'T',0x943328],
 'health':['參茸海味','GINSENG & HERBS',0x8a2525,'F',red],
 'eyewear':['眼鏡專門店','MOTT OPTICAL',0x305a5e,'J',0],
 'pearl':['珍珠鑽石','PEARL JEWELRY',ox,'J',0],
 'info':['紐約華埠','CHINATOWN  •  INFORMATION',red,'L',0],
 'repair':['修理鐘錶','WATCH   &   JEWELRY   REPAIR',0x142c38,'J',0],
 'dentist':['牙科診所','DENTAL OFFICE',0x1e6490,'H',0],
 'law':['律師事務所','LAW OFFICES',0x862327,'L',0],
 'spa':['美容美髮','HAIR & BEAUTY',0xad3e58,'H',0]
}
const keys=Object.keys(storefront)
// The last horizontal label and counter cards use two spare display
// backs. Without this the last shop label overlaps the sash UVs.
const slots=id=>retailArt[id]||(id==='spa'?[1152,1404,384,60]:
   typeof id==='number'&&id>=92?[960,1404+(id-92)*34,192,34]:
   typeof id==='number'&&id>=80?[1152+(id-80)%4*96,1464+floor((id-80)/4)*48,96,48]:null)
// [BIN, wall, floors, masonry, ground height, [A,B,bays,shop IDs,escape,secondary panel]]
const lots=[
 [1079010,8.02,2,chalk,4.31,[0,5,6,'kungfu gifts dollar',null,'souvenir'],[5,3,7,'dollar souvenir dumpling']],
 [1002365,27.79,8,brick,4.42,[0,4,3,'doctor',.13,'dentist']],
 [1002366,27.31,7,sand,4.75,[5,2,13,'perfume bags gifts studio diamond',.26,'spa'],[8,5,3,'cell']],
 [1002670,24.31,6,sand,4.51,[9,6,13,'market watch optical travel tea',-.28,'law'],[5,3,8,'bags trading import',.06]],
 [1002662,16.9,4,chalk,4.55,[6,3,3,'diamond',null,'travel'],[7,6,4,'trading cell']],
 [1002661,6.18,1,iron,5.98,[8,6,5,'plaza bags perfume']],
 [1002660,17.56,4,0xa08a77,4.31,[3,2,6,'watch jade',-.1,'law']],
 [1002659,17.17,4,rust,4.25,[4,2,3,'bakery',null,'spa']],
 [1079404,15.33,5,0xf1d6c9,3.77,[0,5,4,'sun'],[5,3,5,'sun sun',-.13]],
 [1079405,15.4,5,0xa8694d,3.78,[0,4,3,'food',.11]],
 [1002371,15.09,5,durham,3.76,[0,7,3,'herbs',.041,'law']],
 [1002372,23.55,7,rust,4.37,[0,7,3,'hung',-.07]],
 [1085449,22.74,6,0xb0966b,4.67,[7,4,13,'skin canal optical fashion jewelry',.24,'dentist'],[0,7,9,'flowers fashion cell',-.12]],
 [1082488,26.2,7,silver,4.64,[0,7,5,'bank design',null,'law'],[7,4,10,'bank optical jewels']],
 [1080816,25.38,6,0x885441,4.59,[0,7,6,'kamman']],
 [1002647,9.36,2,0xb5b3a5,4.64,[7,5,5,'exclusive dragon']],
 [1002646,21.71,6,0x714637,4.29,[3,1,6,'repair goldjade',.206,'spa']],
 [1002645,24,6,0x785044,4.55,[6,4,6,'bright fook',null,'law'],[4,3,12,'fook design pharmacy skin',.21]],
 [1002390,22.17,6,brick,4.49,[0,5,3,'jade',.05,'dentist']],
 [1002391,13.1,3,0xada397,4.42,[5,4,8,'rice mott noodle',null,'travel'],[0,5,5,'health rice']],
 [1002628,18.7,5,brick,4.11,[3,2,3,'pearl',null,'dentist'],[4,3,8,'fish gifts tea',.18]],
 [1002410,12.03,3,chalk,4.44,[0,6,5,'eyewear jewels'],[6,4,8,'bakery watch optical']],
 [1089861,3.05,1,red,3.05]
]
const ids=lots.map(v=>String(v[0]))
// Only odd-numbered bays have perpendicular blades, identified once
// from the same schedule as commerce(). Keep both blade rows at the
// original resolution. The last five cells and the unused third row
// pay for the display windows, hanging scale and counter tickets.
const blades=[]
for(const [id,,,,,...runs] of lots)if(![1079010,1079404,1079405,1080816,1082488].includes(id)){
 for(const [,,,shops] of runs)shops.split(' ').forEach((key,i)=>{
   if(i%2===0&&!blades.includes(key))blades.push(key)
 })
}
const retailArt={
 repairNeon:[1092,1754,236,78],medicine:[1092,1832,236,68],
 watchDial:[1328,1754,96,146],dial:[1424,1754,112,112],hours:[1424,1866,112,34],
 ringTray:[0,1900,296,74],jadeTray:[0,1974,296,74],
 chain:[296,1900,126,148],collar:[422,1900,126,148],
 links:[548,1900,273,148],catchDay:[821,1900,208,94],fruitBox:[821,1994,208,54],
 marketCase:[1029,1900,200,100],greenBox:[1029,2000,200,48],
 appraisal:[1229,1900,307,37],jadeService:[1229,1937,307,37],
 practice:[1229,1974,307,37],butcher:[1229,2011,307,37]
}
const resources=new WeakMap()
const span=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const seam=(a,b)=>{
 let w=span(a,b),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,c=(b[0]-a[0])/w,s=(b[1]-a[1])/w
 return {x,z,w,c,s,angle:atan2(-s,c)}
}
function entry(g,shops,fn){
 const keys=shops.split(' '),w=g.w/keys.length
 keys.forEach((key,i)=>{
  const center=(i+.5-keys.length/2)*w,door=min(1.92,w*.354),u=center+(i%2?1:-1)*min(w*.237,2.05)
  fn(center,w,key,u,door,i)
 })
}
 // The New Kam Man curb cart leaves the trading floor, the entrance
 // and the clear route along the façade on the building side.
 const cart={x:6.04,w:2.792,back:2.522}
const surveys=[]
const stands=[]
// Choose only the broad pane clear of the entrance and the pedestrian
// through-route. One fruit stand at Mulberry and a rack at 218 Canal.
function rack(key,x,w,u,W){
 if(key!=='skin'&&key!=='food')return
 const a=u+W*.5+.28,b=x+w*.5-.333
 return [a+(b-a)*.5,min(3.38,b-a),key==='skin'?0:2]
}
// Shops at 200, 218 and 220 Canal. Facade-centered floor plans in metres.
// [type, centre, setback, width, depth, face rotation, stock]. Every obstacle
// below is built from its hit rectangle, including the small end displays.
const stores=new Map([
 [1080816,{key:'kam',num:200,label:'NEW KAM MAN',door:-2.783,gap:2.034,depth:29.515,h:3.268}],
 [1079404,{key:'sun',num:220,label:'SUN SAI GAI RESTAURANT',door:.533,gap:1.471,depth:12.763,h:2.773}],
 [1079405,{key:'win',num:218,label:'WIN SEA FOOD MARKET INC.',door:-1.817,gap:1.9,depth:11.206,h:2.918}]
])
const H=PI*.5
function layout(key){
 const parts=[]
 const put=(...item)=>parts.push(item)
 if(key==='kam'){
   // Front windows, hot counter and the three tills flank the entrance.
   put('duck',-5.773,-.607,3.519,.966,0)
   put('kitchen',-7.126,-3.164,.818,4.102,H)
   put('butcher',-4.512,-3.376,.842,4.559,H)
   put('gifts',2.967,-.704,8.882,1.097,0)
   for(let i=0;i<3;i++)put('till',-.719+3.12*i,-3.523,1.382,3.066,0,i)
   put('stack',-1.547,-1.728,.453,.633,0)
   for(let i=0;i<5;i++){
     const u=(i-2)*2.603
     for(let j=0;j<2;j++)put('gondola',u,-10.546-8.844*j,1.062,6.813,0,i+j*5)
   }
   for(let side of S){
     for(let j=0;j<2;j++)put('fridge',side*7.194,-10.61-j*8.677,.769,8.375,-side*H,j+(side===1?2:0))
   }
   put('departments',-.036,-29.217,14.877,.447,0)
   put('cooler',-4.476,-25.546,4.196,1.476,0)
   put('cooler',2.173,-25.546,4.196,1.476,0)
   put('crate',6.413,-25.532,1.801,1.52,0)
 }else if(key==='sun'){
   put('oven',-3.116,-2.839,.843,5.216,H)
   put('bakery',-1.061,-2.289,1.036,4.083,H)
   put('duck',2.464,-.762,2.182,1.201,0)
   put('kitchen',3.171,-3.521,.768,4.047,-H)
   put('butcher',1.803,-3.372,.719,3.884,-H)
   put('wall',-1.979,-.331,1.219,.482,0)
   put('pantry',-.026,-12.262,6.836,.792,0)
   for(let j=0;j<2;j++)for(let s of S){
      put('table',s*2.051,-7.084-j*2.654,1.814,1.937,0,2*j+(s===1))
   }
 }else{
   put('fresh',-.014,-1.121,1.351,2.014,0)
   put('fish',2.946,-3.353,1.156,6.354,-H)
   put('tank',2.934,-8.357,1.18,3.004,-H)
   put('gondola',-.032,-5.421,1.047,4.421,0,11)
   put('till',-3.091,-1.938,1.058,2.751,0,3)
   put('fridge',-3.251,-6.671,.792,5.96,H,2)
   put('departments',0,-10.93,7.13,.361,0)
 }
 return parts
}
function registerStore(k,b,id,g,shop){
 const old=k.originalPortals?.byBin(String(id))
 const u=old?(old.x-g.x)*g.c+(old.z-g.z)*g.s:shop.door
 const x=old?.x??(g.x+g.c*u),z=old?.z??(g.z+g.s*u),ry=old?.ry??g.angle
 const ground=k.height?.(x,z)??0,y=old?.y??(ground+.046)
 Object.assign(shop,{g,u,dy:y-(k.height?.(b.x,b.z)??0),fixtures:layout(shop.key)})
 ;(k.landmarkRetail??=[]).push({
    ...old,id:String(id),name:shop.label,label:shop.label,x,z,ry,c:cos(ry),s:sin(ry),u,
    y,base:old?.base??ground,entryY:y,street:'Canal Street',num:shop.num,sign:old?.sign??0,
    left:-g.w*.5,right:g.w*.5,w:g.w-.17,depth:shop.depth,head:2.35,h:shop.h,j:45,gap:.297,
    kind:id===1079404?'cafe':'shop',manual:true,landmark:true,staff:[],walls:[],seed:id
 })
}
function shopHit(shop,x,z,floor){
 const {g,u,depth,dy,fixtures,gap}=shop
 const a=x-g.x,b=z-g.z,r=a*g.c+b*g.s,v=-a*g.s+b*g.c
 if(!floor&&shop.key==='sun'&&r>g.w*.5-.194&&r<g.w*.5+.386&&v<-.045&&v> -13.07)return true
 if(v>.683||abs(r)>g.w*.5+.018)return null
 if(floor){
    if(shop.key!=='kam'&&v>.349&&abs(r-u)<gap*.51)return dy-.082
    return v>=-depth&&(v<.037||abs(r-u)<gap*.51)?dy:null
 }
 if(v>-.213)return abs(r-u)>gap*.5-.181&&v<.183
 if(v<.253-depth||abs(r)>g.w*.5-.271)return true
 for(let [,X,Z,w,d] of fixtures)if(abs(X-r)<w*.5+.144&&abs(Z-v)<d*.5+.144)return true
 return false
}
let frame=[]
function init(k,b){
 surveys.length=0;stands.length=0;frame=[b.x,b.z,cos(b.ry),sin(b.ry)]
 for(let [id,h,n,c,F,...runs] of lots){
  const p=b.members[id];if(!p)continue
  let doors=[],shop=stores.get(id)
  surveys.push({p,box:CityGeo.bbox(p),doors,shop})
  for(let [a,d,N,shops] of runs){
    let g=seam(p[a],p[d])
    if(shop){
      if(a===0){
        registerStore(k,b,id,g,shop)
        if(id===1080816)stands.push([g,cart.x,cart.w,cart.back])
       if(id===1079405)stands.push([g,...rack('food',0,g.w,shop.u,shop.gap)])
      }
      continue
    }
    entry(g,shops,(x,w,key,u,W)=>{
     doors.push([g,u,W*.5-.073])
     if(id===1085449){
       const rackPos=rack(key,x,w,u,W)
       if(rackPos)stands.push([g,...rackPos])
     }
    })
  }
 }
}
const world=(u,v)=>[frame[0]+u*frame[2]+v*frame[3],frame[1]-u*frame[3]+v*frame[2]]
function recess(doors,x,z){
 for(let [g,u,d] of doors){
   let dx=x-g.x,dz=z-g.z,t=-dx*g.s+dz*g.c
   if(t>-.764&&t<.15&&abs(dx*g.c+dz*g.s-u)<d)return true
 }
 return false
}
function lookup(u,v,floor){
 if(abs(u)>128||abs(v)>55)return floor?null:false
 let [x,z]=world(u,v)
 if(!floor)for(const [g,mid,w,back=0] of stands){
   const a=x-g.x,b=z-g.z,r=-a*g.s+b*g.c
   if(r>back&&r<back+.741&&abs(a*g.c+b*g.s-mid)<w*.5-.023)return true
 }
 for(let {p,box,doors,shop} of surveys){
  if(x<box[0]-.731||z<box[1]-.731||x>box[2]+.731||z>box[3]+.731)continue
  if(shop){
    const value=shopHit(shop,x,z,floor)
    if(value!==null)return value
    continue
  }
  if(recess(doors,x,z))return floor ? .048 : false
  if(!floor&&CityGeo.contains(p,x,z))return true
 }
 return floor?null:false
}
function phase(k,...tasks){
 if(k.phases)k.phases(...tasks)
 else for(const job of tasks)job()
}
// Original labels and packaging. The same stocking strips fit freezer
// doors, shelf returns, the tea counter and the small side-window shop.
function drawMarket(k){
 if(k.shared.canalMarket)return
 const {T}=k,W=1792,Q=2048,slots={},jobs=[],r=k.rng(1992200)
 let c
 const map=k.tex(W,Q,g=>{c=g})
 const CJK='Arial,"Microsoft JhengHei","Noto Sans TC",sans-serif'
 function cell(key,x,y,w,h,draw){
   slots[key]=[x,y,w,h]
   jobs.push(function labels(){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     c.textAlign='center';c.textBaseline='middle'
     draw(w,h);c.restore()
   })
 }
 const box=(x,y,w,h,p)=>{c.fillStyle=p;c.fillRect(x,y,w,h)}
 const txt=(s,x,y,w,h,p,font=CJK,weight=700)=>{
    c.font=weight+' '+h+'px '+font;c.fillStyle=p;c.fillText(s,x,y,w)
 }
 function dot(x,y,w,h,p,angle=0){
   c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fillStyle=p;c.fill()
 }
 function gradient(x0,y0,x1,y1,...tones){
   const grad=c.createLinearGradient(x0,y0,x1,y1)
   tones.forEach((color,i)=>grad.addColorStop(i/(tones.length-1),color))
   return grad
 }
 function foil(w,h){
    box(0,0,w,h,gradient(0,0,0,h,'#25180032','#ffffff09','#ffefca06','#221f2029'))
    for(let i=0;i<78;i++)box(r()*w,0,1+r(),h,r()>.5?'#00000008':'#ffffff0a')
 }
 cell('kam',0,0,1256,148,(w,h)=>{
   box(0,0,w,h,'#ffcf16')
   const title=(s,x,y,W,H,p,f)=>{
     txt(s,x+1,y+4,W,H,'#4d3013a2',f);txt(s,x,y,W,H,p,f)
   }
   for(let [s,y] of [['N E W',42],['K A M  M A N',108]])title(s,138,y,237,57,'#191f21','Cambria,Georgia,serif')
   ;[...'司公品食門金'].forEach((s,j)=>title(s,536+j*126,77,110,106,'#b5201f'))
   foil(w,h)
 })
 cell('neon',1260,0,532,148,(w,h)=>{
   box(0,0,w,h,'#0c1216')
   c.lineJoin='round';c.lineCap='round';c.shadowBlur=8
   c.shadowColor=c.strokeStyle='#b440ff';c.lineWidth=4;c.strokeRect(8,9,w-16,h-18)
   c.shadowColor='#ff3929';txt('明 爐 燒 臘',w/2,93,411,56,'#ff5f37')
   c.shadowColor='#2cffba';txt('Peking',106,41,160,38,'#59fbbe','Georgia');txt('Duck',427,41,148,38,'#59fbbe','Georgia')
   c.shadowColor=c.strokeStyle='#ff3326'
   c.beginPath();c.moveTo(252,25);c.bezierCurveTo(224,8,216,36,239,32)
   c.bezierCurveTo(248,50,300,38,323,51);c.bezierCurveTo(312,70,204,67,225,48)
   c.lineTo(242,44);c.moveTo(244,23);c.lineTo(267,22);c.stroke()
 })
 cell('sun',0,152,992,138,(w,h)=>{
   box(0,0,w,h,'#e4efe8')
   txt('NHÀ HÀNG',99,41,164,32,'#8c2d21','Arial')
   txt('TÂN THẾ GIỚI',99,96,169,32,'#8c2d21','Arial')
   ;[...'新世界茶餐廳'].forEach((s,j)=>txt(s,260+j*130,40,107,59,'#9c1b17'))
   txt('SUN  SAI  GAI  RESTAURANT',583,104,770,57,'#1f5a42','Georgia,serif')
   foil(w,h)
 })
 cell('win',996,152,796,138,(w,h)=>{
   box(0,0,w,h,gradient(0,0,0,h,'#e4a921','#ffdc53','#f9c535'))
   box(9,10,127,118,'#af1b14')
   txt('218',73,55,110,53,'#fff8da')
   txt('CANAL ST.',73,96,106,21,'#ffdf81')
   txt('劉  氏  食  品  公  司',461,42,596,61,'#b0170d')
   txt('WIN SEA FOOD MARKET INC.',437,105,559,47,'#211d20','Georgia,serif')
   foil(w,h)
 })
 const menu=[
  ['叉燒飯','BBQ pork'],['燒鴨飯','Roast duck'],['白切雞','Chicken'],['叉燒包','Roast pork bun'],
  ['鮮蝦雲吞','Wonton soup'],['牛腩麵','Beef noodles'],['蛋撻','Egg tart'],['豆漿','Soy milk'],
  ['鴛鴦','Tea & coffee'],['什錦炒飯','Fried rice'],['蝦餃','Shrimp dumplings'],['菜心','Chinese greens']
 ]
 function plate(x,y,i){
    dot(x+2,y+4,52,32,'#110d0a75')
    dot(x,y,51,32,'#f5ebcf')
    dot(x,y,45,27,'#ecdab9')
    for(let n=0;n<43;n++){
       const t=r()*2*PI,a=Math.sqrt(r()),u=x+a*cos(t)*35,v=y+a*sin(t)*21
       dot(u,v,1+7*r(),1+2*r(),(u<x-14?['#8ea630','#34953d','#badb51']:i===3||i===6||i===10||u>x+13?
           ['#ffefce','#dca05e','#fae79c']:['#b44717','#783114','#feb45f','#d67132'])[floor(r()*(u>x+13||u<x-14||[3,6,10].includes(i)?3:4))],r()*PI-1.5)
    }
 }
 cell('dishes',0,294,862,230,(w,h)=>{
   box(0,0,w,h,'#1b2520')
   menu.forEach(([zh,en],i)=>{
      const x=72+i%6*144,y=18+floor(i/6)*113
      box(x-69,y-14,136,108,'#35482e')
      plate(x,y+34,i)
      box(x-64,y-12,128,18,'#761e11')
      txt((i+1)+'  '+zh,x,y-2,113,16,'#ffef86')
      txt(en,x,y+77,133,15,'#fff4c9')
   })
 })
 cell('bakery',866,294,926,230,(w,h)=>{
   box(0,0,w,h,'#f6f3e8')
   for(let col=0;col<3;col++){
     const x=col*306+155
     box(x-145,8,292,33,'#82281e')
     txt(['港式西餅    BAKERY','粥粉麵飯    NOODLES','特式飲品    DRINKS'][col],x,26,265,21,'#fff6d5')
     for(let j=0;j<6;j++){
       const [zh,en]=menu[(j+col*3+3)%12],y=62+j*28
       txt(zh,x-94,y,91,18,'#20252b')
       txt(en,x+19,y,126,17,'#363436')
       txt(((j*11+9*col)%12+2.5).toFixed(2),x+109,y,48,16,'#a6241b')
       box(x-141,y+13,280,1,'#5751404f')
     }
   }
 })
 const flags=[
    ['雜貨','GROCERY'],['醬料','SAUCES'],['茶葉','TEA'],['湯麵','NOODLES'],['零食','SNACKS'],['冷藏','CHILLED'],['生鮮','FRESH'],['餅乾','BISCUITS'],
    ['收銀','CHECKOUT'],['冷凍','FROZEN'],['小食','HOT FOOD'],['燒臘','ROAST MEATS'],['海鮮','SEAFOOD'],['麵包','BAKERY'],['飲品','BEVERAGES'],['家品','HOUSEWARES']
 ]
 flags.forEach(([zh,en],i)=>cell('aisle'+i,i%8*224,528+floor(i/8)*74,224,74,(w,h)=>{
    box(0,0,w,h,i<8?'#a61a14':'#28583a')
    box(3,3,w-6,2,'#e9cf72');box(3,h-6,w-6,2,'#e9cf72')
    txt(zh,112,24,172,28,'#ffdf7b')
    txt(en,112,51,205,23,'#fff3d6')
 }))
 cell('side',0,681,684,147,(w,h)=>{
   box(0,0,w,h,'#e6e7ce');box(0,135,w,8,'#6b241c')
   txt('點 心   ·   燒 臘   ·    粥 麵',342,43,629,57,'#842921')
   txt('ROAST MEATS  ·  NOODLES',342,104,617,47,'#275340')
 })
 cell('bistro',688,681,634,147,(w,h)=>{
   box(0,0,w,h,'#481d19')
   txt('NHÀ HÀNG TÂN THẾ GIỚI',317,39,590,47,'#f7d7b1')
   txt('ĐẶC BIỆT PHỞ BÒ   ·   SUN SAI GAI',317,105,595,30,'#f6cea7')
 })
 cell('address',1326,681,229,147,(w,h)=>{
   box(0,0,w,h,'#3d3835')
   txt('200',114,66,190,105,'#ece4ca','Georgia')
   txt('CANAL STREET',114,124,189,19,'#efe4cf')
 })
 cell('pay',1559,681,233,147,(w,h)=>{
   box(0,0,w,h,'#253534');box(12,14,209,120,'#44676d')
   txt('歡迎光臨',116,55,184,32,'#f3ffe1')
   txt('WELCOME',116,98,184,29,'#cfdbcf')
 })
 // Dining room murals, tiny opening-time cards, seafood boards and
 // a covered-wall clock all share the bottom strip of the pack sheet.
 // A final 256px strip on the existing sheet for the bank elevation, the
 // pharmacy handbills on either side of 200 and the kitchen under Mott.
 const ink='#1d1b1d',berry='#b2191d',cream='#f7f1e9'
 function stamp(sign,x,y,w,h,font,face=ink){
    txt(sign,x+2,y+3,w,h,'#170f1355',font);txt(sign,x,y,w,h,face,font)
 }
 function bankSeal(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   c.strokeStyle=berry;c.lineWidth=7;c.beginPath();c.arc(0,0,41,0,2*PI);c.stroke()
   for(let j of S){box(-30,j*22-4,60,8,berry);box(-5,j*33-10,10,16,berry)}
   box(-5,-13,10,26,berry);c.restore()
 }
 cell('icbc',0,1792,640,120,(w,h)=>{
    box(0,0,w,h,cream);bankSeal(60,60,1)
    stamp('中 国 工 商 银 行 （美 国）',372,40,496,47,CJK)
    stamp('INDUSTRIAL AND COMMERCIAL BANK OF CHINA    (USA) NA',372,87,496,22,'Arial')
    foil(w,h)
 })
 cell('bankAddress',642,1792,631,120,(w,h)=>{
    box(0,0,w,h,'#d0cdc3')
    stamp('中国工商银行（美国）大厦',315,39,362,33,CJK)
    stamp('INDUSTRIAL AND COMMERCIAL BANK OF CHINA (USA) NA BUILDING',315,85,592,28,'Arial')
    foil(w,h)
 })
 cell('seal',1276,1792,121,120,()=>bankSeal(60,60,1.26))
 cell('two',1400,1792,69,120,()=>stamp('2',34,64,62,115,'Cambria,serif','#292624'))
 cell('zero',1470,1792,69,120,()=>stamp('0',34,64,62,115,'Cambria,serif','#292624'))
 cell('bays',1542,1792,250,120,(w,h)=>{
    box(0,0,w,h,'#832b4e');txt('198',125,61,156,74,cream,'Cambria,serif')
    foil(w,h)
 })
 cell('plates',0,1914,541,134,(w,h)=>{
    box(0,0,w,h,'#f8ebcb')
    for(let j=0;j<4;j++){
       const X=67+j*135
       box(X-62,4,124,h-8,'#4f251e')
       dot(X,49,54,37,'#ccaa89')
       dot(X,47,52,36,'#fce6bb')
       dot(X-9,46,30,26,'#fff6d3')
       for(let i=0;i<13;i++)dot(X+25+r()*15,34+23*r(),3,8,i%2?'#69953b':'#477712',r()*2)
       for(let i=0;i<6;i++){
          dot(X+21-i*10,53-.46*i*i,8,15,j===2?'#b36632':'#912b10',.34-i*.09)
          dot(X+21-i*10,49-.46*i*i,5.8,11,j===2?'#f4c581':'#d4722a',.34-i*.09)
       }
       txt(['燒鴨飯','雙拼飯','油雞飯','叉燒飯'][j],X,105,115,30,'#ffd989')
    }
 })
 cell('cutting',544,1914,412,134,(w,h)=>{
    box(0,0,w,h,'#b82216')
    txt('明 爐 燒 臘',206,41,371,55,'#ffe0a5')
    txt('R O A S T   •   B A R B E C U E',206,101,372,28,'#fff1c2')
    foil(w,h)
 })
 cell('canalNumber',959,1914,175,134,()=>{
    stamp('202',87,58,153,76,'Georgia',ink)
    stamp('CANAL STREET',87,103,159,23,'Arial','#ec3214')
 })
 for(let j=0;j<5;j++)cell('leaflet'+j,1136+100*j,1914,99,134,(w,h)=>{
    const background=['#fbf7ee','#ebcf8e','#fffdf0','#f5f4ff','#ffeff6'][j]
    box(0,0,w,h,background);box(4,4,w-8,4,j===2?ink:berry)
    txt(['通 知','今日特價','營業時間','新金門','紅利優惠'][j],49,25,90,20,berry)
    txt(['NOTICE','SPECIAL','OPEN','MARKET','COUPON'][j],49,45,91,13,ink)
    if(j%2===0){
       for(let t=0;t<7;t++)box(9,59+t*8,50+r()*30,3+r(),t===3?berry:'#424649')
    }else{
       dot(50,82,36,23,'#be6037')
       for(let i=0;i<7;i++)dot(30+26*r(),68+r()*22,7,9,i%2?'#fce5ab':'#ffeab1',.412)
    }
    txt('新金門食品公司',49,121,90,10,'#911015')
 })
 cell('icbcPoster',1638,1914,154,134,(w,h)=>{
    box(0,0,w,h,'#fcf4ea');bankSeal(34,30,.419)
    txt('ICBC',97,31,79,27,ink)
    box(0,58,w,h-58,'#921219')
    txt('ATM',77,98,108,46,cream)
 })
 cell('hills',0,1536,736,255,(w,h)=>{
    box(0,0,w,h,gradient(0,0,0,h,'#fac784','#f7e1b9','#c0b596'))
    dot(191,65,29,29,'#d56c45')
    for(let layer=0;layer<4;layer++){
       let level=94+layer*28,offset=r()*31
       const tones=['#a7a192','#7b9084','#3e645a','#213c35']
       for(let i=0;i<w;i+=2){
          const x=i*.018+offset
          const y=level+(layer===2?28:16)*sin(x)+13*sin(2.4*x)+4*r()-11*cos(x*.4)
          box(i,y,2.2,h-y,tones[layer])
          if(r()<.213){
             let q=3+13*r()
             box(i,y-q,1.68,q+5,tones[layer])
             for(let j=0;j<3;j++)dot(i+2*r(),y-j*q*.217-q*.51,3+r()*4,2+r()*2,tones[layer])
          }
       }
    }
    for(let j=0;j<5;j++){
       const x=553,y=115-j*15,w=39-j*4
       box(x-w*.5,y-16,w,19,'#af5b38')
       for(let i=-1;i<=1;i++)box(x+i*w*.301-2.5,y-12,5,11,'#4c3022')
       c.fillStyle='#332f2b';c.beginPath();c.moveTo(x-w,y-14);c.lineTo(x,y-25)
       c.lineTo(x+w,y-14);c.quadraticCurveTo(x,y-8,x-w,y-14);c.fill()
    }
    for(let j=0;j<290;j++)box(r()*w,166+r()*91,5+31*r(),1+r(),j%2?'#cfc8a353':'#c2ac7e47')
    box(40,24,20,22,'#994733');txt('春',50,35,16,16,'#f5d693')
 })
 cell('service',739,1536,233,255,(w,h)=>{
    box(0,0,w,h,'#efeee1');box(6,6,w-12,h-12,'#8d2721')
    txt('營 業 時 間',116,48,208,36,'#fff3c5')
    txt('OPEN DAILY',116,97,204,34,'#f9f1dc')
    txt('10 AM  –  6 PM',116,149,219,27,'#fff3b7')
    txt('歡迎光臨',116,208,208,38,'#fdf3dc')
 })
 cell('catch',975,1536,454,255,(w,h)=>{
    box(0,0,w,h,'#154e51')
    txt('今 日 鮮 魚',227,38,314,47,'#feefc9')
    for(let [j,pair] of [
       ['新鮮龍蝦','LIVE LOBSTER'],['鱸魚','STRIPED BASS'],['生蠔','OYSTERS'],['大蝦','SHRIMP'],['花蟹','BLUE CRABS']
    ].entries()){
       const y=85+j*36
       txt(pair[0],96,y,143,25,'#ffdc66')
       txt(pair[1],296,y,237,22,'#ece8d5')
       box(16,y+17,421,1,'#efd89966')
    }
 })
 cell('clock',1432,1536,207,207,(w,h)=>{
    dot(103,103,99,99,'#373632')
    dot(103,103,91,91,'#e8e5ce')
    for(let j=1;j<=12;j++){
       const x=103+sin(j*PI/6)*76,y=103-cos(j*PI/6)*76
       txt(j,x,y,27,16,'#23231f')
    }
    c.fillStyle='#2a2620'
    c.translate(103,103);c.rotate(-1.17);c.fillRect(-4,-53,8,63)
    c.rotate(2.473);c.fillRect(-2,-68,4,78)
    dot(0,0,5,5,'#a4280e')
 })
 cell('price',1642,1536,150,106,(w,h)=>{
    box(0,0,w,h,'#f2de43')
    txt('特價',75,24,132,33,'#97220e')
    txt('2 / $5',75,71,131,44,'#321918')
 })
 cell('222',1642,1645,150,100,(w,h)=>{
    box(0,0,w,h,'#6f271e')
    txt('222',75,50,137,67,'#f2debe','Georgia')
 })
 const labels=['茶','龍井','大米','米粉','豉油','餅','麻油','香菇','豆豉','奶茶','麵','辣椒','花生','紅茶','蒜','甜酸','湯','新鮮']
 const color=['#ea5331','#f4e4bb','#25866a','#f9d55a','#be2d12','#f0801c','#5098af','#db9f86','#ecd9a1','#1e6745','#a82c1f','#9fc85b']
 for(let i=0;i<28;i++)cell('packs'+i,(i%4)*448,833+floor(i/4)*100,448,100,(w,h)=>{
   const can=i%3===1,bottle=i%3===2,n=bottle?10:can?8:6
   box(0,0,w,h,'#322a21')
   let cur=0
   for(let j=0;j<n;j++){
      if(j%2===0)cur=(i+j*2)%color.length
      const p=color[cur],a=color[(cur+3)%color.length],q=['#f6ede0','#372523','#762716','#d58931'][(i+j)%4]
      const L=448/n,X=j*L+L*.5,Y=bottle?31:can?16:6,D=L-3
      if(bottle){
        box(X-D*.24,8,D*.48,29,q);dot(X,31,D*.48,12,q)
        box(X-D*.275,4,D*.55,10,p)
      }
      box(X-D*.5,Y,D,95-Y,bottle?q:p)
      if(can)box(X-D*.5,10,D,8,i%2?'#d2ab62':'#c7c6be')
      if(bottle)box(X-D*.5,Y+5,D,44,p)
      box(X-D*.5,Y+8,D,6,a)
      box(X-D*.5,81,D,5,a)
      dot(X,Y+21,D*.43,12,'#f8eccb')
      txt(labels[(i+floor(j/2))%labels.length],X,Y+22,D*.72,16,'#6b2416')
      if(!bottle){
        for(let k=0;k<18;k++)dot(X+(r()-.5)*D*.64,63+(r()-.5)*21,5,2,k%3?'#cd7b20':'#fce393',r()*PI)
        box(X-D*.32,86,D*.61,2,'#211d1754')
      }
      box(X-D*.5,Y,D,96-Y,gradient(X-D*.5,Y,X+D*.5,Y,'#150f1c6a','#fdfff558','#fffccd10','#32202519','#06060877'))
      box(X-D*.37,Y+5,1,86-Y,'#ffffff8c')
      box(X-D*.5,92,D,6,'#39231c56')
   }
 })
 jobs.push(function finishes(){
   const gravel=k.tex(384,384,g=>{
     const slab=g.createImageData(384,384),a=slab.data
     for(let j=0;j<a.length;j+=4){
       const t=54+131*r()+64*r()
       a[j]=t;a[j+1]=t*.98;a[j+2]=t*.914;a[j+3]=255
     }
     g.putImageData(slab,0,0)
   })
   const linoleum=k.tex(512,512,g=>{
     g.fillStyle='#a6a49a';g.fillRect(0,0,512,512)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       let x=i*64,y=j*64
       g.fillStyle=['#ccd1bc','#d2d3c2','#cdd3bb','#d1d1bb','#d7d7c8'][floor(r()*5)]
       g.fillRect(x,y,63.3,63.2)
       g.fillStyle='#ffffff32';g.fillRect(x,y,63,.89)
       g.fillStyle='#2125230d'
       for(let l=0;l<89;l++)g.fillRect(x+r()*60,y+r()*63,r()*3,r()*2)
     }
   })
   const shadow=k.tex(128,128,g=>{
      let gl=g.createRadialGradient(64,64,4,64,64,64)
      gl.addColorStop(0,'#231714dd');gl.addColorStop(.6,'#251e16a3');gl.addColorStop(1,'#04050a00')
      g.fillStyle=gl;g.fillRect(0,0,128,128)
   })
   gravel.wrapS=gravel.wrapT=linoleum.wrapS=linoleum.wrapT=T.RepeatWrapping
   gravel.repeat.set(.756,.756);linoleum.repeat.set(.289,.289)
   map.needsUpdate=true
   const light=new T.MeshBasicMaterial({map,alphaTest:.44})
   const paint=new T.MeshStandardMaterial({map,roughness:.71,emissiveMap:map,emissive:0x69675f,alphaTest:.46})
   const stone=new T.MeshStandardMaterial({map:gravel,roughness:.517})
   const tile=new T.MeshStandardMaterial({map:linoleum,roughness:.385})
   // Stainless window frames and the curved projecting canopy catch a light
   // stripe that sweeps across the metal as the viewer passes the doorway.
   const stainless=new T.MeshStandardMaterial({color:0xf0ece4,roughness:.266,metalness:.41})
   stainless.customProgramCacheKey=()=>'canal polished frames v1'
   stainless.onBeforeCompile=s=>{
     const code='varying vec3 reflectedEye,wallNormal;\n'
     s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       reflectedEye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
       wallNormal=mat3(modelMatrix)*normal;
     `)
     s.fragmentShader=code+s.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 rr=reflect(normalize(reflectedEye),normalize(wallNormal));
       float stripe=sin(rr.x*12.2+rr.z*5.4+rr.y*7.);
       float silver=.051+.212*pow(.5+.5*stripe,3.)+.087*smoothstep(-.426,.234,rr.y);
       totalEmissiveRadiance+=vec3(.99,.978,.94)*silver;
     `)
   }
   const glass=new T.MeshBasicMaterial({color:0xb9dbe3,transparent:true,depthWrite:false,opacity:.078,side:T.DoubleSide})
   const occlude=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.729})
   for(let material of [light,paint,glass,occlude])material.userData.noShadow=true
   k.shared.canalMarket={W,Q,slots,light,paint,stone,floor:tile,glass,occlude,stainless}
 })
 phase(k,...jobs)
}
// Small art used at arm's length. All artwork below belongs to the existing
// shop sheet. Each panel paints in a separate fixed-size task, without
// decoding a photo, dynamic reflections or a new transparent pass.
function tradeCards(k,c,steps,fill,cn){
  const q=k.rng(218195),gold=['#77411e','#de9839','#fffbd3','#f3c468','#9d5826','#ffda8c']
  const metal=['#455562','#ddd5b9','#fbffff','#aabdc4','#47505f','#e7daca']
  const grad=(x,y,X,Y,stops)=>{
    const g=c.createLinearGradient(x,y,X,Y)
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
    return g
  }
  function mark(key,draw){
    steps.push(function showcaseArt(){
      const [x,y,w,h]=retailArt[key]
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
      c.textAlign='center';c.textBaseline='middle'
      draw(w,h);c.restore()
    })
  }
  function type(s,x,y,w,h,col,f='Arial',weight=700){
    c.font=weight+' '+h+'px '+f;c.fillStyle=col;c.fillText(s,x,y,w)
  }
  function egg(x,y,a,b,p,tilt=0){
    c.beginPath();c.ellipse(x,y,a,b,tilt,0,2*PI);c.fillStyle=p;c.fill()
  }
  function line(x,y,X,Y,w,t){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=t;c.lineWidth=w;c.stroke()
  }
  // Gold/princess-cut rings set into velvet combs and padded bangle rolls.
  for(const dark of [0,1])mark(dark?'jadeTray':'ringTray',(w,h)=>{
    fill(0,0,w,h,grad(0,0,0,h,dark?metal:gold))
    const n=dark?7:11,t=dark?2:3,a=(w-8)/n,b=(h-7)/t
    fill(4,3,w-8,h-7,dark?'#111e1f':'#d8c6a1')
    for(let i=0;i<n;i++)for(let j=0;j<t;j++){
      const x=4+a*(i+.5),y=3+b*(j+.5),r=j===0&&i%4===0
      const stone=dark?['#2b7253','#eacb80','#6aa98f','#83bea3','#367657'][i%5]:r?'#ad382a':'#d8eaf0'
      const sh=grad(0,y-b*.5,0,y+b*.5,dark?['#161916','#5c4c47','#1d1316']:['#be9569','#fff4d9','#b5977c'])
      fill(x-a*.5+1,y-b*.5+1,a-2,b-2,sh)
      egg(x+.5,y+3,a*.33,b*.27,'#1a0e0d75',.24)
      egg(x,y,a*.325,b*.33,grad(x-a*.32,y,x+a*.31,y,dark?[stone,'#daefca',stone,'#174c39',stone]:(i+j)%3?gold:metal),.24)
      egg(x,y+1,a*(dark?.215:.227),b*.201,dark?'#3a332e':'#bf9871',.24)
      if(!dark)egg(x+2,y-5,3.4,3.6,stone)
      egg(x+1,y-b*.25,1.4,1.6,'#fff')
    }
    for(const i of [2,7,9]){
      const x=i*26+5
      fill(x,h-11,22,9,'#f9f8ea')
      for(let j=0;j<5;j++)fill(x+2+j*3,h-8,j%2?2:1,4,'#453834')
    }
  })
  for(const dark of [0,1])mark(dark?'collar':'chain',(w,h)=>{
    // Sculpted leather form with a turned-back neck and softly rolled sides.
    c.beginPath();c.moveTo(17,136);c.quadraticCurveTo(14,98,3,63)
    c.quadraticCurveTo(2,49,27,42);c.bezierCurveTo(42,33,35,18,41,11)
    c.quadraticCurveTo(63,3,85,11);c.bezierCurveTo(91,18,84,33,99,42)
    c.quadraticCurveTo(124,49,123,63);c.quadraticCurveTo(112,98,109,136)
    c.quadraticCurveTo(64,145,17,136)
    c.fillStyle=grad(5,0,121,0,dark?['#131217','#343235','#473a39','#292326','#1e191a','#0e0c0c']:
      ['#ad8258','#ede2c6','#fff6d7','#fdf4df','#dcc3a5','#b98b66']);c.fill()
    egg(63,12,22,5,dark?'#59494a':'#dfc5a3')
    for(let j=0;j<3;j++){
       const w=26+j*2.55,y0=23+j*6.7,d=52+j*9.1
       for(let i=0;i<=44;i++){
          const t=i/22-1,x=63+w*sin(t*1.574),y=y0+d*cos(t*1.36)
          const rr=dark&&j===2?2.9:j===0?1.24:1.76
          if(i%2===0)egg(x+.74,y+1.7,rr*1.28,rr*1.14,'#30120d8c')
          const p=dark&&j===2?['#87c098','#468664','#9cd3a7'][i%3]:gold[(i+2*j)%gold.length]
          egg(x,y,rr,rr*1.19,p)
          if(i%5===2)egg(x-.7,y-.7,.93,.96,'#fff')
       }
    }
    egg(64,119,9,11,'#41251b77')
    egg(63,117,9,10,grad(55,0,70,0,gold))
    egg(63,117,6.8,7.8,dark?'#50a277':'#c72223')
    egg(61,114,2.2,2.6,'#ffebd5')
    fill(15,138,96,4,dark?'#120f13':'#ece1c8');fill(13,142,100,4,grad(13,0,113,0,gold))
  })
  mark('links',(w,h)=>{
    fill(0,0,w,h,grad(0,0,w,h,['#150f19','#583d60','#241525','#3e2c45']))
    for(let j=0;j<12;j++){
       const a=j*22.5+13,b=53+6*(j%3)+q()*54
       const finish=grad(a-10,0,a+10,0,j%3?gold:metal)
       fill(a-4,7,8,4,'#c79754')
       c.beginPath();c.moveTo(a-8,9);c.quadraticCurveTo(a-8,b-24,a,b)
       c.quadraticCurveTo(a+8,b-24,a+8,9)
       c.strokeStyle=finish;c.lineWidth=2+j%3;c.stroke()
       egg(a,b+4,6.2,7.5,finish)
       egg(a,b+3.5,3.9,4.1,j%2?'#eae0d2':'#749fc0')
       for(let g=0;g<5;g++)egg(a+6+(g%2)*-13,13+q()*(b-35),1,2,'#fff5cf')
    }
    fill(5,h-6,w-10,4,'#130e13');fill(5,3,w-10,2,'#cfab77')
  })
  mark('watchDial',(w,h)=>{
    for(let i=0;i<10;i++){
       const y=4+i*14.1
       fill(25,y,46,13,grad(25,y,71,y,metal))
       fill(38,y,20,13,grad(38,y,58,y,gold))
    }
    egg(48,73,43,43,grad(8,32,86,106,metal));egg(48,73,39,39,grad(12,60,80,90,gold))
    egg(48,73,33,33,grad(20,38,64,97,['#0b171c','#326678','#193237']))
    for(let i=0;i<12;i++){
       let a=i*PI/6
       line(48+27*sin(a),73+27*cos(a),48+31*sin(a),73+31*cos(a),2.3,'#fff4c9')
    }
    line(48,73,31,62,3,'#fce7b6');line(48,73,70,59,2,'#fff')
    line(48,73,43,100,1,'#ed7040')
    egg(48,73,3.4,3.4,'#ede2be')
  })
  mark('repairNeon',(w,h)=>{
    fill(0,0,w,h,grad(0,0,w,0,['#0d1837','#451d2f','#0b1530']))
    c.shadowColor='#348dff';c.shadowBlur=6;c.strokeStyle='#779eff';c.lineWidth=2.7;c.strokeRect(5,5,w-10,h-10)
    type('WATCH  &  JEWELRY',118,22,214,20,'#84ceff')
    c.shadowColor='#ff3b1d';c.shadowBlur=6
    type('R E P A I R',119,53,212,34,'#ff684f','Arial')
  })
  mark('medicine',(w,h)=>{
    fill(0,0,w,h,'#123a2a');fill(13,25,46,15,'#94fdc2');fill(28,10,15,46,'#94fdc2')
    type('PRESCRIPTIONS',149,22,155,18,'#fdf4d2')
    type('配  方  取  藥',147,48,142,20,'#b4ffd7',cn)
  })
  mark('hours',(w,h)=>{fill(0,0,w,h,'#6d1510');type('O P E N',56,18,91,20,'#fffbd6')})
  for(let [name,s,p] of [
    ['appraisal','DIAMONDS   •   WATCHES   •   GOLD','#921911'],
    ['jadeService','189   •   JADE   &   FINE   JEWELRY   •   189','#641d32'],
    ['practice','FEI YANG   •   TRAVEL   飛揚旅行社','#164585'],
    ['butcher','214 CANAL ST.     雄 記     FRESH MEATS','#931e15']
  ])mark(name,(w,h)=>{
    fill(0,0,w,h,p);fill(4,2,w-8,1.3,'#ffdb8d')
    type(s,153.5,20,294,20,'#ffeaba','Arial, '+cn)
  })
  mark('dial',(w,h)=>{
    egg(56,56,54,54,grad(13,20,64,92,metal));egg(56,56,49,49,'#302929');egg(56,56,44,44,'#dbcba9')
    for(let i=0;i<50;i++){
       const a=i*PI/25,t=i%5?41:36
       line(56+t*sin(a),56-t*cos(a),56+45*sin(a),56-45*cos(a),i%5?1:2,'#292323')
       if(i%5===0)type(i/5,56+29*sin(a),56-29*cos(a),10,10,'#272421')
    }
    type('LB',56,70,16,9,'#5d3530')
    line(56,56,89,31,5,'#a4170e');egg(56,56,7,7,'#2d2727')
  })
  for(const meat of [0,1])mark(meat?'marketCase':'catchDay',(w,h)=>{
    fill(0,0,w,h,meat?'#e7b398':'#b4ccd1')
    if(!meat)for(let i=0;i<180;i++)egg(q()*w,q()*h,2+5*q(),2+q(),i%3?'#e6f4f6':'#fdf8df',q()*4)
    for(let i=0;i<9;i++){
       const x=(i+.5)*w/9
       if(meat){
          for(let j=0;j<4;j++){
             const y=j*22+15
             egg(x,y,11,12,'#923025',.194)
             egg(x,y-3,10,11,'#ffd6b3',.253)
             egg(x-1,y-5,7,8,i%3?'#cb5145':'#f99773',.17)
             egg(x+3,y-9,4,2,'#ffd7ad',.83)
          }
       }else{
          const y=49+4*sin(i*2)
          egg(x,y,10,33,'#2a464b9c',.15)
          egg(x,y,9,32,grad(x-9,y,x+10,y,['#284657','#91a8ac','#eff0db','#799a99']),.14)
          egg(x-3,y+26,7.4,7.2,'#9eb7ba');egg(x-5,y+26,2.7,3,'#132b31')
          egg(x-6,y+25,1,1,'#eef1db')
          for(let t of S)egg(x+4+t*4,y-33,3,10,'#476974',-t*.45)
       }
    }
  })
  for(const greens of [0,1])mark(greens?'greenBox':'fruitBox',(w,h)=>{
    fill(0,0,w,h,greens?'#336240':'#c58e4b')
    for(let j=0;j<120;j++)fill(q()*w,q()*h,q()*6,1,'#241f1135')
    fill(5,5,w-10,h-10,greens?'#e6e2be':'#f1cb77');fill(11,8,w-22,4,greens?'#256840':'#a5311c')
    egg(33,31,15,12,greens?'#517844':'#d8601b');egg(38,19,9,4,'#426b30',-.31)
    type(greens?'FRESH OKRA':'MANDARINS',119,30,117,20,greens?'#2b542d':'#86291d')
    for(let j=0;j<4;j++)fill(179+j*3,22,1+(j%2),15,'#372622')
  })
}
function materials(k,lod){
 const key=k.shared||k,T=k.T,r=k.rng(93017)
 if(!resources.has(key))resources.set(key,{base:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76})})
 const old=resources.get(key)
 if(lod===2||old.ready)return old
 const m={base:old.base},steps=[]
 // Each stage paints a few adjacent signs. The cache is published only
 // after the last pass, so canceling an approach cannot leave blank panes.
 const brickmap=k.tex(384,384,c=>{
  c.fillStyle='#e5d8bf';c.fillRect(0,0,384,384)
  for(let i=0;i<36;i++)for(let j=-1;j<12;j++){
   let x=(j+(i%2)*.5)*32,y=i*384/36,v=177+r()*75
   c.fillStyle='rgb('+v+','+(v-6)+','+(v-12)+')';c.fillRect(x,y,31.04,9.89)
   c.fillStyle='#35271962';c.fillRect(x,y,31.22,.861)
   if(r()<.33){c.fillStyle='#f8f2d83f';c.fillRect(x+5,y+2,19,2.18)}
  }
  for(let j=0;j<4800;j++){c.fillStyle=j%3?'#4a322325':'#efdbc132';c.fillRect(r()*384,r()*384,1+r()*2.6,.774+r())}
 })
 brickmap.wrapS=brickmap.wrapT=T.RepeatWrapping;brickmap.repeat.setScalar(.361)
 m.bricks=new T.MeshStandardMaterial({vertexColors:true,map:brickmap,side:T.DoubleSide})
 const glyph=(c,font,size=1)=>{c.font=font;c.textBaseline='middle';c.textAlign='center'}
 const cn='"Microsoft JhengHei", "Noto Sans CJK TC", "PingFang TC", sans-serif'
 const fillHex=(v)=>'#'+v.toString(16).padStart(6,'0')
 const canvas=k.tex(1536,2048,c=>{
  function eachSign(fn){
    for(let j=0;j<keys.length;j+=5)steps.push(function shopSigns(){
       for(let i=j;i<min(j+5,keys.length);i++)fn(keys[i],i)
    })
  }
  const fill=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(x,y,w,h)}
  eachSign((key,i)=>{
    let [zh,en,col,,awn]=storefront[key]
    c.save();c.translate(...(slots(key)||[i%4*384,(i>>2)*72]).slice(0,2))
    if(key==='spa')c.scale(1,60/72)
    let gold=storefront[key][3]==='J',light=['market','design','canal','fine','bright','bank','mott','watch','jade'].includes(key)
    const yellow=key==='goldjade'||key==='food'
    let line=key==='kamman'||yellow?'#a41812':key==='sun'?'#ffe697':gold?'#ffdf8a':light?'#efe9d9':'#fff6e9'
    fill(0,0,384,72,fillHex(col));fill(0,1,384,2,'#fbead450');fill(0,69,384,3,'#191a1c9e')
    if(['exclusive','dragon','goldjade','fook','bright','repair','hung','herbs'].includes(key)){
       let gl=c.createLinearGradient(0,0,0,72)
       gl.addColorStop(0,'#220e175c');gl.addColorStop(.34,'#ffecd820');gl.addColorStop(1,'#2008113f')
       fill(0,0,384,72,gl)
       const upper=key==='exclusive'||key==='repair'||key==='fook'
       const enCol=key==='goldjade'?'#482029':key==='hung'||key==='dragon'?'#ffe8ab':'#fff7df'
       const y=upper?23:51,Y=upper?53:21
       const face=key==='exclusive'||key==='herbs'||key==='hung'?'Arial':'Georgia,serif'
       glyph(c,'bold '+(upper?31:25)+'px '+face)
       c.fillStyle='#240f1b77';c.fillText(en,193,y+1.8,360)
       c.fillStyle=enCol;c.fillText(en,192,y,360)
       glyph(c,'bold '+(upper?24:31)+'px '+cn)
       for(let [j,ch] of [...zh].entries()){
          const x=192+(j+.5-zh.length/2)*(upper?33:41)
          c.fillStyle='#2e191538';c.fillText(ch,x+1,Y+1.7)
          c.fillStyle=line;c.fillText(ch,x,Y)
       }
       for(let y of [3,68]){
          fill(5,y,374,1.5,line)
          if(key==='fook'||key==='bright')for(let i=0;i<15;i++)fill(20+i*25,y===3?5:63,9,3,'#ffd88488')
       }
       c.restore();return
    }
    if(gold)for(let x of [12,370])for(let y of [13,55])fill(x,y,3,3,line)
    if(key==='kamman'){
      fill(0,1,384,4,'#bc2517');fill(0,67,384,4,'#bc2517')
      for(const x of [27,357]){
        c.beginPath();c.arc(x,35,19,0,PI*2);c.fillStyle='#b61e0e';c.fill()
        glyph(c,'bold 16px Arial');c.fillStyle='#fff2c4';c.fillText('200',x,36)
      }
    }
    glyph(c,'bold 37px '+cn)
    let spacing=min(42,321/zh.length)
    Array.from(zh).forEach((ch,j)=>{
     let x=192+(j-(zh.length-1)*.5)*spacing
     c.fillStyle='#17171796';c.fillText(ch,x+1.54,24.45)
     c.fillStyle=line;c.fillText(ch,x,22.53)
    })
    glyph(c,(light?'500 ':'bold ')+(gold?'21px Georgia':'22px Arial'))
    c.fillStyle=line;c.fillText(en,192,55,key==='kamman'?270:362)
    c.restore()
  })
  // Narrow projecting signs face the sidewalk in both directions.
  eachSign((key,i)=>{
    i=blades.indexOf(key);if(i<0)return
    let [zh,en,col,type]=storefront[key],bling=type==='J',gold=key==='kamman'?'#96180d':bling?'#ffd780':'#fbf1d8'
    c.save();c.translate(i%18*84,1608+floor(i/18)*146);c.scale(1,.66)
    fill(0,0,84,222,fillHex(col));fill(1,0,7,222,'#57241555')
    for(let x of [5,78])fill(x,6,1.1,210,gold)
    for(let y of [6,216])fill(5,y,74,1.3,gold)
    const line=min(59,193/zh.length)
    glyph(c,'bold '+line+'px '+cn)
    Array.from(zh).forEach((ch,j)=>{
      let y=111+line*(j+.5-zh.length/2)
      c.fillStyle='#180f0fa8';c.fillText(ch,44,y+2)
      c.fillStyle=gold;c.fillText(ch,42,y)
    })
    c.restore()
  })
  tradeCards(k,c,steps,fill,cn)
  for(let i=0;i<16;i++)steps.push(function sash(){
    c.save();c.translate(i%8*192,936+(i>>3)*234)
    const arch=i>=12
    if(arch){c.beginPath();c.arc(96,95,93,PI,0);c.lineTo(189,233);c.lineTo(3,233);c.closePath();c.clip()}
    fill(0,0,192,234,'#1f1717')
    const g=c.createLinearGradient(0,0,48,223)
    g.addColorStop(0,['#557580','#6d8185','#44525f','#8e9d9b'][i%4]);g.addColorStop(.71,'#303a3f');g.addColorStop(1,'#1c2020')
    c.fillStyle=g;c.fillRect(6,5,180,222)
    for(let x=8;x<180;x+=32){
      let y=46+r()*89
      fill(x,y,30,228-y,'#14181983')
      for(let z=y+4;z<217;z+=25)fill(x+5,z,18,14,r()<.03?'#ffcc7461':'#0d121778')
    }
    let blind=i%5?r()*154:0
    fill(9,5,173,blind,i%3?'#e6e1cd76':'#a593775e')
    for(let y=9;y<blind;y+=5)fill(9,y,174,1.49,'#2c262465')
    const paint=['#302c28','#3c4547','#6c6361','#d8d4c7'][i%4]
    for(let x of [6,182,...(i%3===2?[65,129]:i%3===1?[95]:[])]){fill(x-2,5,7,221,paint);fill(x-1,5,2,221,'#f6f5db47')}
    for(let y of [6,arch?91:113,225]){fill(5,y-3,181,8,paint);fill(6,y-3,178,2,'#ffe4b76f')}
    c.restore()
  })
  // Original display backs. The front cabinets, racks and lamps are meshes.
  for(let i=0;i<5;i++)steps.push(function displayBack(){
    c.save();c.translate(i*192,1404);c.beginPath();c.rect(0,0,192,204);c.clip()
    let g=c.createLinearGradient(0,0,0,204)
    g.addColorStop(0,i===0?'#9e8051':'#484038');g.addColorStop(.42,'#83624a');g.addColorStop(1,'#241d19')
    c.fillStyle=g;c.fillRect(0,0,192,204)
    for(let j=0;j<5;j++){
     const y=35+j*36
     fill(0,y+23,192,5,'#231c19')
     fill(0,y+21,192,2,'#dac4a3')
     if(i===0||i===6){
       for(let n=0;n<6;n++){
         const x=16+n*32
         c.fillStyle=(n+j)%4?'#fbebd2':'#4b3d31'
         c.beginPath();c.moveTo(x-9,y+21);c.lineTo(x-12,y+6);c.lineTo(x-5,y+3);c.lineTo(x-5,y-2);c.lineTo(x+5,y-2);c.lineTo(x+5,y+3);c.lineTo(x+12,y+6);c.lineTo(x+9,y+21);c.fill()
         c.beginPath();c.arc(x,y+4,8,0,PI);c.strokeStyle='#d99c3d';c.lineWidth=1.67;c.stroke();fill(x-2,y+11,4,4,'#c67925')
       }
     }else if(i===1){
       for(let n=0;n<7;n++){
        const x=n*27.5
        fill(x+1,y,25,22,['#323e4e','#892328','#eddbc5','#292525','#274f44'][(j+n)%5])
        glyph(c,'bold 8px Arial');c.fillStyle='#e6e6d6';c.fillText(n%2?'NY':'NYC',x+14,y+9)
       }
     }else if(i===2||i===4){
      for(let n=0;n<17;n++){
        const h=11+r()*10,x=n*11.25,y1=y+21-h
        const colors=i===2?['#7d3115','#9b6733','#e6b84d','#f6dcb8','#265a40']:['#784227','#85532f','#4c271b','#aa612e']
        fill(x+.5,y1,9.5,h,colors[floor(r()*colors.length)])
        fill(x+1,y1+2,8,1.8,'#f9c266')
        fill(x+1,y1+h*.46,8,h*.34,i===2?'#edd1ae':'#b13b14')
        fill(x+3,y1+h*.52,4.5,1.8,i===2?'#a83218':'#ffc364')
        fill(x+1,y1,.8,h,'#fff7d951')
      }
     }else{
       for(let n=0;n<13;n++){
        const h=13+r()*16,x=n*15
        fill(x+1,y+21-h,13,h,['#e8e3d1','#c75e3a','#d4b969','#e9d4aa','#388067'][floor(r()*5)])
        fill(x+4,y+21-h,7,4,'#612d23');fill(x+1,y+12,13,2,'#732d1f')
       }
     }
    }
    fill(8,6,172,4,'#edd9ae')
    c.restore()
  })
  steps.push(function prices(){
  // Lettered cards and enamel counter labels use spare display backs.
  // The smaller Vietnamese service line is appropriate to Sun Sai Gai.
  ;['CƠM  •  MÌ  •  ĐIỂM TÂM','VỊT QUAY  •  XÁ XÍU','海味  乾貨  •  218 CANAL',
    '新鮮蔬果  •  FRESH FRUIT','港式燒臘  •  BBQ','新金門  •  200 CANAL'].forEach((s,j)=>{
     const [x,y]=slots(92+j)
     fill(x,y,192,34,j===3?'#164530':j===5?'#911314':'#97180f')
     glyph(c,'bold 20px Arial, '+cn);c.fillStyle=j>1?'#fff0c3':'#ffdb7b'
     c.fillText(s,x+96,y+18,182)
  })
  ;[['甜橙','3 / $2'],['火龍果','$3 EA'],['柿子','2 / $3'],['香梨','$2 / LB'],
    ['燒鴨','ROAST DUCK'],['叉燒','BBQ PORK'],['西餅','BAKERY'],['手工水餃','DUMPLINGS'],
    ['花旗參','GINSENG'],['茶葉','TEA'],['海味','SEAFOOD'],['藥材','HERBS']].forEach(([zh,en],j)=>{
    const [x,y]=slots(80+j)
    c.save();c.translate(x,y)
    fill(0,0,96,48,j<4?'#ffeb84':j<8?'#8c140e':'#fbe5ba')
    c.strokeStyle=j<4?'#3d241a':j<8?'#ffd577':'#a83716';c.strokeRect(3,3,90,42)
    glyph(c,'bold 21px '+cn);c.fillStyle=j<4?'#202124':j<8?'#fff7a6':'#78150a'
    c.fillText(zh,48,15,86)
    glyph(c,'bold '+(j<4?19:13)+'px Arial')
    c.fillStyle=j<4?'#bd1207':j<8?'#fff8d1':'#432816'
    c.fillText(en,48,34,84)
    c.restore()
  })
  })
 })
 m.ink=new T.MeshBasicMaterial({map:canvas,alphaTest:.33})
 m.ink.userData.noShadow=true
 m.lamp=new T.MeshBasicMaterial({color:0xffdeaa})
 // Behind each film is a second, opaque plane. The silvered float
 // glass high on Canal has a darker, cooler coating than the clear
 // trading floor. One programme and one pass for the two thicknesses.
 m.optical=new T.MeshStandardMaterial({transparent:true,opacity:.26,depthWrite:false,roughness:.218,color:0x657784,defines:{USE_UV:''}})
 m.optical.userData.noShadow=true
 m.optical.customProgramCacheKey=()=>'Canal street glass v1'+(k.night?'n':'')+(k.eco?'e':'')
 m.optical.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   k.night?.emission?.(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 pos=cameraPosition-V*length(vViewPosition);
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     float facing=clamp(dot(V,N),.021,1.);
     vec2 slope=-vec2(dot(V,vec3(N.z,0.,-N.x)),V.y)/facing;
     float coat=step(1.99,vUv.x),office=step(3.99,vUv.x);
     float edge=1.-facing;
     vec3 sky=vec3(.51,.622,.724);
     vec3 image=mix(vec3(.123,.106,.093),sky,smoothstep(.38,.71,slope.y));
     #ifdef CITY_LOCAL_GLASS
       image=mirrorVista(pos,N,slope,image,sky,.978);
     #endif
     #ifdef CITY_INTERIOR
       image=nxOutside(image);
     #endif
     vec2 span=fwidth(vUv);
     outgoingLight=outgoingLight*.32+image*mix(vec3(.92,.99,1.02),vec3(.63,.766,.918),coat);
     diffuseColor.a=mix(.146,.51,coat)+edge*edge*mix(.532,.326,coat);
     if(office>.5){
       vec2 tenant=floor(vUv*.25);
       vec2 uv=vUv-4.*tenant;
       float choice=fract(dot(tenant,vec2(.321,.713)));
       // Some rooms have a pale roller blind or visible ceiling. Use
       // the city occupancy schedule once the offices switch on.
       vec3 finish=mix(vec3(.048,.053,.061),vec3(.147,.137,.126),choice);
       float floorLine=uv.y+slope.y*.123;
       finish*=.73+.38*smoothstep(.26,.66,floorLine);
       float valance=1.-smoothstep(.065,.158,1.-uv.y);
       finish+=valance*vec3(.034,.027,.008);
       finish+=.038*smoothstep(.03,.24,fract(uv.x+slope.x*.25));
       finish*=.874-.273*smoothstep(.097,.31,max(span.x,span.y));
       #ifdef CITY_INTERIOR
         finish=nxInterior(finish,uv,tenant,202.,1.,span,edge);
       #endif
       outgoingLight=outgoingLight*(.44+.34*choice)+finish*.883;
       diffuseColor.a=.469+.114*choice+.284*edge*edge;
     }
     #include <opaque_fragment>`)
 }
 m.caramel=new T.MeshStandardMaterial({vertexColors:true,roughness:.241})
 m.caramel.customProgramCacheKey=()=>'Canal hot case 1'
 m.caramel.onBeforeCompile=s=>{
   // Small warm heat lamps sit above the cutting board even during
   // daylight. Crown and rim catch more light than the lower folds.
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float ny=inverseTransformDirection(normal,viewMatrix).y;
      float roll=pow(clamp(dir.y*.694+.292,0.,1.),14.);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.822,.507)*(.29+.262*ny)+roll*vec3(.61,.42,.269);
      #include <opaque_fragment>`)
 }
 m.panes=new T.MeshBasicMaterial({transparent:true,opacity:.319,depthWrite:false})
 m.panes.customProgramCacheKey=()=>'Canal reflected bays 2'
 m.panes.onBeforeCompile=s=>{
  const str='varying vec3 shopVec,shopN;\n'
  s.vertexShader=str+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   shopVec=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
   shopN=mat3(modelMatrix)*normal;
  `)
  s.fragmentShader=str+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 viewRay=normalize(shopVec),N=normalize(shopN),R=reflect(viewRay,N);
    float edge=1.-abs(dot(viewRay,N));
    vec3 pos=cameraPosition+shopVec;
    vec3 hit=pos+R*29./max(.18,abs(dot(R,N)));
    vec2 uv=vec2(dot(hit.xz,N.zx*vec2(1.,-1.))/2.5,hit.y/3.89);
    float random=fract(sin(dot(floor(uv),vec2(15.1,51.6)))*40321.51);
    float sash=step(.224,fract(uv.x))*step(fract(uv.x),.83)*step(.29,fract(uv.y))*step(fract(uv.y),.82);
    vec3 brick=mix(vec3(.291,.159,.094),vec3(.061,.082,.091),sash)*(.91+.21*random);
    vec3 sky=vec3(.51,.644,.718);
    vec3 road=mix(vec3(.143,.15,.16),brick,smoothstep(.01,1.,hit.y));
    float sign=step(.99,uv.y)*step(uv.y,1.26);
    road=mix(road,vec3(.41,.038,.025),sign);
    diffuseColor.rgb=mix(road,sky,step(4.85+sin(floor(uv.x/5.))*1.8,uv.y));
    diffuseColor.a=.194+.526*edge*edge;
  `)
 }
 phase(k,...steps,function finishedSigns(){canvas.needsUpdate=true;m.ready=true;resources.set(key,m)})
 return m
}
function build(k,b,lod=0){
 const {T,box:B,group:G,plane:P,rod:R}=k,rng=k.rng(20142),m=materials(k,lod),near=lod===0,far=lod===2
 const mat=new T.Matrix4(),col=new T.Color(),cards=new Map(),plane=new T.PlaneGeometry()
 // Reuse the kit's compact three-face channel. The old template kept
 // all 24 vertices of a box, with only the +Y, -Y and +Z faces indexed.
 const section=k.section
 function cap(x,y,z,w,h,d,c){section(x,y,z,w,h,d,c,28)}
 function flat(x,y,z,w,h,c){k.add(plane,c,mat.makeScale(w,h,1).setPosition(x,y,z))}
 function card(id,x,y,z,w,h,yaw=0,pitch=0,roll=0){
  let g=cards.get(id)
  if(!g){
   let [u,v,W,H]=slots(id)||(typeof id==='string'?[keys.indexOf(id)%4*384,(keys.indexOf(id)>>2)*72,384,72]:
      id<16?[id%8*192,936+(id>>3)*234,192,234]:id<24?[(id-16)*192,1404,192,204]:[(id-24)%18*84,1608+floor((id-24)/18)*146,84,146])
   g=new T.PlaneGeometry()
   let uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(u+1.1+(W-2.2)*uv.getX(j))/1536,1-(v+1.12+(H-2.24)*(1-uv.getY(j)))/2048)
   cards.set(id,g)
  }
  if(pitch||roll)mat.makeRotationFromEuler(turn.set(pitch,yaw,roll,'YXZ'))
  else mat.makeRotationY(yaw)
  mat.scale(size.set(w,h,1));mat.setPosition(x,y,z);k.add(g,m.ink,mat)
 }
 function shape(p,indices,c,uv,surface=m.base){
  let g=new T.BufferGeometry(),a=col.setHex(c).toArray()
  for(let [key,v,n] of [['position',p.flat(),3],['color',p.flatMap(()=>a),3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(v,n))
  g.setIndex(indices);g.computeVertexNormals();k.add(g,surface)
 }
 const quad=(a,d,e,f,c)=>shape([a,d,e,f],[0,1,2,0,2,3],c,[0,0,1,0,1,1,0,1])
 function wall(a,d,y,h,c,brickwork=true){
  let w=span(a,d)
  if(w<.009||h<=y)return
  const [x,z]=a,[u,v]=d
  shape([[x,y,z],[u,y,v],[u,h,v],[x,h,z]],[0,1,2,0,2,3],c,[0,y,w,y,w,h,0,h],!far&&brickwork?m.bricks:m.base)
 }
 function mass(p,y,h,c,holes=[],back=false){
  shape(p.map(([x,z])=>[x,h,z]),T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse(),c===red?ox:0x928f88,p.flat())
  p.forEach((a,j)=>{
   let d=p[(j+1)%p.length],w=span(a,d)
   if(w<.012)return
   wall(a,d,holes[j]??y,h,c,c!==chalk&&c!==silver&&c!==red)
   if(far)return
   let g=seam(d,a)
   if(near&&w>1.5)B(g.x,h+.089,g.z,w,.206,.201,c,g.angle)
   if(back&&w>4.8&&!holes[j])G(g.x,0,g.z,g.angle,()=>{
    let n=max(1,round(w/2.666))
    for(let i=0;i<n;i++){
     let x=(i+.5-n*.5)*w/n
     for(let v=y+1.718;v<h-.776;v+=3.69)card(7,x,v,.025,1.311,1.918)
    }
   })
  })
 }
 function escape(x,F,H,N){
  let step=(H-F)/(N-1),w=3.263
  for(let j=0;j<N-1;j++){
    let y=F+j*step+.29
    cap(x,y,.683,w,.128,1.172,iron)
    flat(x,y+.936,1.27,w,.063,iron)
    if(!near)continue
    flat(x,y+.29,1.27,w,.054,iron)
    for(let t=-7;t<=7;t++)flat(x+t*.224,y+.48,1.278,.029,.952,iron)
    for(let s of S){
     B(x+s*1.593,y+.938,.713,.048,.064,1.156,iron)
     B(x+s*1.308,y-.266,.635,.065,.068,1.091,iron,0,-.502)
    }
    if(j===N-2)continue
    const dir=j%2?1:-1
    for(let u of [0,.787])B(x,y+step/2+u,.859,hypot(2.14,step),u?.048:.115,.052,iron,0,0,dir*atan2(step,2.14))
    for(let i=1;i<9;i++)cap(x+(i/9-.5)*dir*2.14,y+step*i/9,.758,.263,.056,.586,iron)
  }
 }
 // Glazier, engraver and letterpress share the time-sliced market atlas.
 const signPose=new T.Matrix4(),turn=new T.Euler(),size=new T.Vector3(),prints=new Map()
 function lettering(name,x,y,z,w,h,yaw=0,pitch=0,roll=0){
    if(!near)return
    const M=k.shared.canalMarket
    let q=prints.get(name)
    if(!q){
      q=new T.PlaneGeometry()
      const uv=q.attributes.uv,[u,v,W,H]=M.slots[name]
      for(let i=0;i<4;i++)uv.setXY(i,(u+1.33+uv.getX(i)*(W-2.66))/M.W,1-(v+1.33+(1-uv.getY(i))*(H-2.66))/M.Q)
      prints.set(name,q)
    }
    k.add(q,M.paint,signPose.makeRotationFromEuler(turn.set(pitch,yaw,roll,'YXZ')).scale(size.set(w,h,1)).setPosition(x,y,z))
 }
 function clearLite(x,y,z,w,h,coated=true,i=-1,row=0){
    let glass=prints.get('coated')
    if(!glass){
       glass=new T.PlaneGeometry()
       prints.set('coated',glass)
    }
    if(coated){
       const uv=glass.attributes.uv,base=i<0?2:(i+1)*4
       for(let j=0;j<4;j++)uv.setXY(j,base+(j%2),row*4+1-(j>>1))
    }
    k.add(coated?glass:plane,m.optical,mat.makeScale(w,h,1).setPosition(x,y,z))
 }
 function broadGlass(w,top,base){
    const r=k.rng(200776),columns=13,W=w/columns,H=(top-base)/10
    B(0,(top+base)*.5,.017,w-.034,top-base,.107,0x181e22)
    for(let i=0;i<columns;i++){
       const x=(i+.5-columns*.5)*W
       for(let j=0;j<10;j++){
         const y=base+(j+.5)*H,vent=(i===1||i===columns-2)&&(j===3||j===6),u=W-.064,h=H-.064
         const tint=[0x465c68,0x445960,0x47616f,0x445561,0x426173][r()*5|0]
         flat(x,y,.079,u,h,vent?0x192226:tint)
         if(!near)continue
         clearLite(x,y,.121,u,h)
         if(vent){
            for(let t of S){
               cap(x+t*u*.482,y,.14,.057,h,.069,iron)
               cap(x,y+t*h*.481,.144,u,.059,.093,iron)
            }
            if(j===3&&i>3)lettering('leaflet1',x,y-.241,.143,.527,.741)
            else flat(x,y+.255,.133,u-.128,h-.684,0x2c4754)
         }else if((j===0||j===4)&&r()<.679)flat(x,y+.564,.087,u*.787,.07,0xa4aba6)
       }
       if(near)cap(x-W*.5+.015,(top+base)*.5,.119,.046,top-base-.088,.11,0x211f20)
    }
    if(near)for(let j=1;j<10;j++)cap(0,base+j*H,.12,w-.041,.052,.089,0x202124)
 }
 function bank(g,top,front,shops){
   const w=g.w,half=w*.5,N=front?9:18,bay=w/N,r=k.rng(front?60404:68712)
   const enamel=0xd4cbc2,panel=0xaaa5a1,cut=0x6a6968,edge=0x302f2d,cream=0xe7e4dd
   const steel=near?k.shared.canalMarket.stainless:silver
   // Pale stone courses wrap both elevations. The first floor and all
   // door returns retain the same recess positions as the survey.
   B(0,(top+4.12)*.5,.083,w,top-4.12,.201,panel)
   cap(0,top-.01,.141,w+.082,.093,.208,0x77746e)
   for(let j=0;j<5;j++){
      const y=7.425+j*3.928,h=1.946
      if(near)for(let s of S){
          flat(0,y+s*h*.513,.192,w,.016,cut)
          flat(0,y+s*h*.246,.193,w,.015,cut)
      }
      for(let i=1;i<N-1;i++){
         const x=(i+.5-N*.5)*bay
         if(j===0&&(i===2||!front&&(i===4||i===7||i===11||i===15)))continue
         const recess=j===0?front&&i===3:i===2||i===N-3||!front&&i%5===2
         flat(x,y,.199,bay+.013,h+.102,edge)
         flat(x,y,.208,bay-.093,h-.067,recess?0x1e2427:[0x494c4c,0x65696a,0x32393e,0x685f50][r()*4|0])
         if(!near)continue
         if(recess){
            cap(x,y+h*.453,.251,bay,.168,.121,0x191a19)
            if(i===2||!front)R(x+bay*.28,y-.956,.209,x+bay*.28,y+.954,.209,.201,steel,10)
         }else{
            if(r()<.397){
               const H=.25+r()*1.08
               flat(x,y+.935-H*.5,.217,bay-.137,H,0xb6b4aa)
               flat(x,y+.925-H,.223,bay-.127,.027,0x695c4a)
            }else if(r()<.45)flat(x,y+.369,.219,bay*.814,.073,0xe1d5b5)
         }
         clearLite(x,y,.246,bay-.094,h-.065,true,i,j)
         cap(x-bay*.5,y,.258,.047,h+.096,.105,iron)
         cap(x,y-h*.518,.244,bay-.028,.052,.129,0x67645f)
      }
   }
   if(near)for(let j=1;j<N;j++)flat((j-N*.5)*bay,top*.583,.191,.018,top*.814,cut)
   B(0,5.31,.221,w+.053,1.946,.127,cream)
   flat(0,5.308,.289,w,.034,0x9c796a)
   for(let s of S)cap(0,5.31+s*.992,.204,w,.063,.198,0x626264)
   lettering('icbc',front?-.035:-half+4.449,5.302,.315,7.113,1.291)
   entry(g,shops,(x,d,key,u,D,index)=>{
     const a=x-d*.5,b=x+d*.5
     const visible=front?index===0:index===2
     const framed=visible?steel:slate
     cap(x,3.913,-.103,d,.771,.391,panel)
     flat(x,3.98,.13,d,.021,cut)
     cap(x,1.89,-1.179,d-.029,4.114,.065,0x252825)
     cap(x,-.092,-.437,d,.222,1.193,0x847d77)
     for(let [a1,b1] of [[a,u-D*.5],[u+D*.5,b]]){
       const width=b1-a1,X=(a1+b1)*.5
       B(X,1.884,-.011,width,3.977,.369,panel)
       if(width>.931){
          const n=max(1,round(width/1.56)),W=(width-.271)/n
          for(let j=0;j<n;j++){
             const x=X+(j+.5-n*.5)*W,corner=abs(x)>half-2.34
             const y=corner?2.874:2.029,h=corner?1.205:2.909
             flat(x,y,.184,W+.004,h+.109,edge)
             flat(x,y,.191,W-.074,h-.065,0x2a2c2c)
             if(!near)continue
             clearLite(x,y,.24,W-.085,h-.078)
             for(let s of S)cap(x,y+.476*s,.228,W-.026,.038,.084,iron)
             cap(x-W*.5,y,.242,.049,h+.111,.101,edge)
             if(corner&&j===0&&x>0)lettering('icbcPoster',x,1.311,.188,.758,.65)
          }
       }
       if(!near)continue
       for(let y of [.897,1.792,2.731,3.683])flat(X,y,.179,width,.015,cut)
       cap(X,.109,.09,width,.226,.211,0x645e59)
       flat(a1+.026,2.01,.182,.024,3.711,cut)
     }
     // Recessed double doors, sidelight beads and canopy underside.
     cap(u,1.709,-.839,D,3.583,.124,0x222324)
     cap(u,3.406,-.323,D+.038,1.399,1.024,0x484949)
     cap(u,2.663,-.327,D+.036,.116,1.029,framed)
     if(!near)return
     for(let s of S){
        B(u+s*D*.51,1.31,-.336,.067,2.62,1.088,framed)
        const p=u+s*D*.247
        flat(p,1.381,-.766,D*.459,2.363,0x474238)
        clearLite(p,1.391,-.749,D*.443,2.342,false)
        for(let y of [.129,.502,1.188,2.268,2.547])cap(p,y,-.715,D*.481,.059,.088,framed)
        cap(u+s*.043,1.357,-.732,.055,2.521,.073,framed)
        const X=u+s*.157
        R(X,.995,-.636,X,1.44,-.636,.017,steel,8)
        for(let y of [.995,1.44])B(X,y,-.675,.031,.031,.094,steel)
        lettering('canalNumber',p,1.637,-.704,.364,.277)
     }
     B(u,.024,-.499,D-.149,.014,.501,iron)
     B(u,2.891,.443,D+.636,.396,.91,framed)
     lettering('bankAddress',u,2.889,.908,D+.519,.362)
     R(u,2.693,.533,u,2.653,.533,.128,iron,14)
     R(u,2.66,.533,u,2.646,.533,.084,m.lamp,12)
     if(visible){
       for(let t of S)R(u+t*(D*.5+.357),.038,.069,u+t*(D*.5+.357),4.303,.069,.185,steel,12)
       const A=u+D*.5+.738
       lettering('icbcPoster',A,1.591,.279,.467,.398)
     }
   })
 }
 function crown(){
   // Two stepped volumes above ICBC. The slit, open maintenance level
   // and inset plant screen follow the bounding roof survey at 42.2 m.
   G(549.592,26.2,421.921,.134,()=>{
     const w=9.088,d=25.431,t=0xa39d98,stone=0xb9b4af
     B(0,2.151,0,w,4.302,d,t)
     B(0,5.317,3.1,w-.031,2.087,d-6.233,t)
     B(0,11.148,0,w-.097,9.704,d,stone)
     if(far)return
     for(let s of S)for(let face of [true,false]){
       const width=face?w:d
       G(face?0:s*w*.5,0,face?s*d*.5:0,face?s<0?PI:0:s*H,()=>{
         const n=round(width/1.64)
         flat(0,2.306,.02,width-2.698,1.381,iron)
         for(let i=0;i<n-2;i++)flat((i+.5-(n-2)*.5)*(width-2.71)/(n-2),2.306,.042,(width-2.71)/(n-2)-.067,1.236,0x33434a)
         if(face&&s<0){
            cap(0,10.497,.08,width-.034,.115,.194,gray)
            flat(0,12.447,.032,3.717,1.983,0x212121)
            if(near)for(let x of S)R(x*width*.425,4.222,-.511,x*width*.425,6.392,-.511,.191,k.shared.canalMarket.stainless,8)
         }
         if(!face){
            flat(s*8.225,13.476,.02,5.969,1.917,0x312e2b)
            flat(s*8.225,14.311,.044,5.927,.206,0x17181a)
            lettering('seal',s*3.175,13.246,.031,2.835,2.835)
         }
         if(near){
            for(let j=1;j<n;j++)flat((j-n*.5)*width/n,11.123,.013,.023,9.574,0x746d67)
            for(let j=0;j<7;j++)flat(0,6.375+j*1.583,.016,width-.157,.023,0x726b64)
         }
       })
     }
   })
 }
 function upper(w,H,N,F,id,c,n,esc,promo){
  if(N===1)return
  const band=(h,t,d,color)=>cap(0,h,.09,w+.107,t,d,color)
  const modern=id===1082488||id===1002391||id===1002410||id===1002647,classic=id===1085449||id===1002670||id===1002366
  const step=(H-F)/(N-1),W=w/n
  band(H-.107,.196,.499,modern?silver:iron)
  band(F+.066,.202,.375,classic?stone:iron)
  if(id===1080816){barrow();return broadGlass(w,H,F)}
  if(id===1079010){
   B(0,F+(H-F)/2,.025,w,H-F,.148,jade)
   for(let j=0;j<round(w/1.68);j++)flat((j+.5-round(w/1.68)/2)*w/round(w/1.68),F+(H-F)/2,.118,.039,H-F,0x285e47)
   band(H-.46,.502,.361,cream)
   card('gifts',0,F+1.52,.139,min(6.5,w*.681),1.259)
   return
  }
  if(near&&!modern){
   band(H-.294,.151,.39,iron)
   band(H-.473,.093,.275,gray)
   let n=Math.ceil(w/.523)
   for(let i=0;i<n;i++)cap((i+.5-n*.5)*w/n,H-.445,.125,.136,.326,.285,iron)
  }
  if(classic&&N>4)band(H-step-.079,.214,.311,stone)
  for(let i=0;i<n;i++){
   let x=(i+.5-n*.5)*W
   if(near&&classic&&i%2===0){
     cap(max(-w/2+.161,x-W/2),F+(H-F)*.47,.027,.31,(H-F)*.934,.267,c)
     cap(max(-w/2+.161,x-W/2),H-step-.277,.142,.471,.269,.29,stone)
   }
   for(let j=1;j<N;j++){
    const y=F+step*(j-.5),W1=min(modern?2.417:1.843,W*(modern?.856:.596)),H1=step*(modern?.604:.626)
    let arch=classic&&j===N-1,style=modern?2:arch?12+(i%4):(i*5+j*7+id)%12
    if(near){
      flat(x,y,.016,W1+.09,H1+.092,iron)
      cap(x,y-H1*.5-.051,.089,W1+.231,.116,.246,modern?silver:stone)
      if(!arch){
       if(modern)flat(x,y+H1*.5+.064,.06,W1+.174,.152,gray)
       else quad([x-W1*.5-.048,y+H1*.5,.076],[x+W1*.5+.048,y+H1*.5,.076],[x+W1*.5+.189,y+H1*.5+.22,.076],[x-W1*.5-.189,y+H1*.5+.22,.076],classic?stone:bronze)
      }else{
        for(let t=0;t<7;t++){
         const point=(i,r)=>[x+cos(PI*i/7)*(W1*.5+r),y+H1*.114+sin(PI*i/7)*(H1*.389+r),.059]
         quad(point(t,0),point(t+1,0),point(t+1,.139),point(t,.139),stone)
        }
      }
      if(!modern&&rng()<.108){
       const v=y-H1*.5+.21
       B(x,v,.234,.728,.418,.481,0x9b9789)
       flat(x,v,.481,.597,.261,slate)
       for(let t=-1;t<=1;t++)flat(x,v+t*.068,.487,.578,.019,silver)
      }
    }
    card(style,x,y,.05,W1,H1)
   }
  }
  if(promo){
    const x=esc>0?-.226*w:esc<0?.226*w:0,a=min(esc?w*.472:w*.864,7.68)
    B(x,F+.566,.314,a,1.083,.301,gray)
    card(promo,x,F+.552,.482,a-.037,1.046)
  }
  if(esc!=null)escape(w*esc,F,H,N)
 }
 // Street-facing cases, not playable inventory. Keep tiny detail in the
 // closest level and share the normal vertex-colour and ink batches.
 const low=k.eco,grain=k.rng(42138),mesh={}
 function oval(x,y,z,w,h,d,color){
   k.add(mesh.food??=new T.IcosahedronGeometry(1),color,mat.makeScale(w,h,d).setPosition(x,y,z))
 }
 // Shared across the New Kam Man and Sun Sai Gai counters and the two
 // Mott windows. No baked highlights: roughness, colour and radius vary
 // along the glaze so the light moves independently of the hooks.
 function lacquer(which){
   const name='cut'+which
   if(mesh[name])return mesh[name]
   const rnd=k.rng(765+which*118),p=which===2?
     [[.024,-.24],[.045,-.189],[.041,-.131],[.055,-.034],[.049,.063],[.035,.118],[.05,.171],[.026,.216]]:
     [[.012,-.218],[.048,-.193],[.079,-.128],[.104,-.026],[.091,.087],[.058,.146],[.031,.184],[.02,.296],[.026,.321]]
   const geo=mesh[name]=new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),low?6:9)
   const points=geo.attributes.position,colour=[]
   for(let i=0;i<points.count;i++){
     const j=i%p.length,r=.937+.131*rnd()
     const y=points.getY(i)
     points.setXYZ(i,points.getX(i)*r*(which===2?1.113:1.),y,
        points.getZ(i)*r*(which===2?.658:1.)+max(.0,y-.193)*.384-min(.0,y+.082)*.27)
     const tint=which===2?[0x822209,0xd5591c,0x7c1704,0xba330b,0x651008,0xe9671c,0xb43a10,0x892206][j]:
       [0x601105,0x882307,0xb93a07,0xe36613,0xcf440a,0xed8126,0xb63b02,0xa22c0a,0x87220a][j]
     colour.push(...col.setHex(tint).multiplyScalar((which===1?.748:1.156)*(.667+.588*rnd())).toArray())
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colour,3));geo.computeVertexNormals()
   return geo
 }
 function hanging(x,y,z,i,rail,dir){
   const steel=k.shared.canalMarket.stainless
   const loop=mesh.hook??=new T.TorusGeometry(.032,.004,3,9,PI*1.644)
   const type=i%7===0||i%7===3?2:i%2
   G(x,y,z,dir,()=>{
      k.add(loop,steel,mat.makeTranslation(0,rail-y,.003))
      if(type===2){
         R(0,rail-y,.008,0,.228,.013,.005,steel,5)
         B(0,.225,.004,.131,.013,.015,steel)
         for(let s of S){
           mat.makeRotationZ(.043*s)
           mat.scale(size.set(.893,1+.034*s,.987));mat.setPosition(s*.046,-.004,0)
           k.add(lacquer(type),m.caramel,mat)
           for(let j=0;j<4;j++)B(s*.046,.163-j*.093,.027,.051,.011,.011,j%2?0x702009:0xed9448,0,.027,.186*s)
         }
         return
      }
      const glaze=type?0x872202:0xb03a0e
      k.add(lacquer(type),m.caramel,mat.makeScale(.973,1,.986))
      R(0,rail-y,.005,0,.293,.043,.005,steel,5)
      oval(0,.321,.052,.033,.031,.043,glaze)
      R(0,.322,.076,0,.309,.141,.016,0x903b0c,5)
      for(let s of S){
        R(s*.068,.086,.017,s*.111,-.052,.05,.028,glaze,6)
        R(s*.11,-.046,.051,s*.063,-.097,.088,.021,0x832201,6)
        oval(s*.055,-.117,.046,.048,.069,.051,glaze)
        R(s*.046,-.111,.051,s*.074,-.219,-.007,.02,glaze,6)
        if(!low){
           R(s*.061,.087,.075,s*.042,.019,.085,.006,0xe77616,5)
           oval(s*.067,-.083,.084,.013,.017,.014,0xff9638)
        }
      }
   })
 }
 function passThrough(x,w,z,H,seq,turnBay){
    const steel=k.shared.canalMarket.stainless
    if(!turnBay){
       // Stainless backsplash, order chits and the pass behind the glass.
       B(x,1.882,z,w-.031,1.947,.119,0x969187)
       for(let j=0;j<8;j++)flat(x,1.063+.191*j,z+.062,w,.016,0x71675b)
       for(let j=-2;j<=2;j++)flat(x+j*w*.194,1.782,z+.063,.008,1.522,0x71675b)
       cap(x,1.081,z+.213,w-.045,.137,.543,0xbdbbb1)
       cap(x,1.878,z+.213,w-.021,.064,.511,steel)
       cap(x,2.743,z+.251,w-.011,.383,.597,0x4b4b4a)
       if(w>1.632){
         for(let i=0;i<3;i++){
            const u=x+(i-1)*.516
            lettering('leaflet'+(seq+i)%5,u,1.678,z+.092,.193,.277,0,0,.016*i)
            B(u,2.017,z+.168,.173,.236,.136,i%2?0xbd3218:0xd69343)
            B(u,2.142,z+.168,.18,.026,.139,slate)
            flat(u,2.031,z+.243,.136,.065,i%2?cream:ox)
            B(u,1.252,-.923,.251,.128,.184,steel)
         }
         if(!seq&&k.parent!==k.scene&&!k.eco){
            const e=k.frame().elements,X=x+.201,Z=z+.966
            ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*X+e[8]*Z,e[14]+e[2]*X+e[10]*Z,atan2(e[8],e[10])+.304,e[13]+.051,0,false,0,false,'market'])
         }
       }
    }
    cap(x,.754,-.637,w,.783,.834,0x8d4028)
    cap(x,1.153,-.637,w,.081,.897,steel)
    for(let j=0;j<2;j++){
       const u=x+(j-.5)*w*.742
       R(u,2.492,-.477,u,2.304,-.477,.077,steel,12)
       R(u,2.321,-.477,u,2.293,-.477,.066,m.lamp,9)
    }
    cap(x,2.489,-.377,w,.049,.352,0xbbbcb0)
    if(w>1.412){
       lettering(seq?'plates':'cutting',x,2.484,-.161,seq?1.63:1.393,.224)
       cap(x,2.485,-.218,seq?1.645:1.416,.241,.084,0x23221f)
       if(seq)lettering('leaflet1',x+.719,1.889,-.381,.199,.26,0,0,.049)
    }
 }
 function ducks(x,w,y,lo,hi){
    const n=max(1,min(7,floor(w/.291))),step=(w-.139)/n,steel=k.shared.canalMarket.stainless,rail=y-.023
    R(lo+.042,rail,-.377,hi-.042,rail,-.377,.019,steel,8)
    cap(x,1.226,-.303,w-.085,.052,.369,steel)
    for(let i=0;i<n;i++){
       const u=lo+.069+(i+.5)*step,v=rail-.361-grain()*.069
       hanging(u,v,-.371-(i%2)*.058,i,rail,(grain()-.5)*1.178)
       cap(u,1.272,-.285,step-.018,.033,.337,steel)
       oval(u,1.315,-.287,.111,.041,.129,i%2?0x813721:0xb6662f)
       if(!low)for(let j=-2;j<=2;j++)B(u+j*.037,1.328,-.294,.025,.027,.204,0xf0a76c,.022*j,.019,-.153)
    }
 }
 function goods(key,x,w,H,sequence){
   const roast=key==='sun'||key==='rice',cake=['bakery','dumpling','noodle'].includes(key)
   const open=key==='food'||key==='grocery',drink=key==='kungfu'
   const type=roast?84:cake?key==='bakery'?86:87:drink||key==='tea'?89:key==='fish'?90:key==='herbs'?91:88
   // Inward lip, fluorescent strip and clerestory glazing.
   const y=min(2.213,H-.173),finish=roast?0x92201a:open?0x22684b:cake?0x964222:0x654525
   const z=-.163
   cap(x,1.016,z,w-.026,.282,.059,finish)
   cap(x,1.187,z,w-.012,.04,.104,silver)
   flat(x,.903,-.126,w-.039,.024,gilt)
   cap(x,y-.04,-.354,w-.062,.055,.457,0x676860)
   flat(x,y-.057,-.118,w*.88,.022,m.lamp)
   if(w<.462)return
   const lo=x-w*.5,hi=x+w*.5
   for(let p of [lo+.039,hi-.039])cap(p,(1.204+y)*.5,-.144,.022,y-1.194,.04,silver)
   const steam=roast&&sequence%2&&w>1.46
   if(steam){
     // Three bamboo steamers in the adjacent window. Steam vents,
     // bound rims and open dumpling trays break up the hanging cuts.
     for(let j=0;j<3;j++){
       const u=x+(j-1)*(w-.18)/3,n=[2,4,3][j]
       for(let i=0;i<n;i++){
         const h=1.216+i*.117
         R(u,h,-.397,u,h+.108,-.397,.198,i%2?0xae703b:0xbd8442,10)
         R(u,h+.094,-.397,u,h+.12,-.397,.206,0xf4c282,10)
         if(!low)for(let t of S)flat(u+t*.075,h+.042,-.211,.013,.076,0x644432)
       }
       const h=1.216+n*.117
       for(let i=-1;i<2;i++)oval(u+i*.093,h+.034,-.32-.029*i*i,.06,.059,.055,j===2?0xffbd4a:cream)
     }
   }else if(roast){
     ducks(x,w,y,lo,hi)
   }else if(cake){
     const n=max(2,min(low?6:9,floor(w/.187)))
     for(let j=0;j<3;j++){
       const a=1.23+j*.254
       cap(x,a,-.315,w-.119,.045,.356,j%2?bone:silver)
       for(let t=0;t<n;t++){
         const u=x+(t+.5-n*.5)*(w-.198)/n
         oval(u,a+.084,-.242,.088,.058,.082,[0xe7a44b,0xffe3ad,0xc6833d][j])
         if(!low&&j===2)oval(u,a+.121,-.212,.064,.018,.066,0xffce52)
       }
     }
   }else{
     // Stacked glass jars of dried goods, tea tins or bottled sauces.
     const n=max(1,min(low?5:8,floor(w/.22)))
     for(let j=0;j<2;j++){
       let h=1.215+j*.392
       if(j)cap(x,h,-.325,w-.068,.045,.407,finish)
       for(let i=0;i<n;i++){
         const u=x+(i+.5-n/2)*(w-.149)/n,t=(grain()*4|0)
         const c=(open?[0x302319,0x87321e,0xa5250e,0xd59823]:drink?[0xe4c5a2,0xc1a380,0xaf7c48,0x965838]:[0xbb793b,0xa5682e,0xddab62,0x704229])[t]
         const y=h+.029,height=.211+.048*(i%2)
         // Open cylinder walls meet the shelf and their own closed
         // lid. Share a single prototype rather than baking end caps.
         k.add(mesh.jar??=new T.CylinderGeometry(.084,.084,1,6,1,true),c,mat.makeScale(1,height,1).setPosition(u,y+height*.5,-.295))
         k.add(mesh.lid??=new T.CylinderGeometry(.086,.086,.043,6),open?red:gilt,mat.makeTranslation(u,y+height+.021,-.295))
         flat(u,y+.096,-.209,.125,.099,i%2?cream:0xead188)
         flat(u,y+.103,-.204,.093,.03,open?jade:ox)
         if(!low)flat(u-.041,y+.153,-.211,.009,height*.777,0xf7d994)
       }
     }
   }
   const code=steam?87:open?89:type
   if(!open||key==='grocery'){
     card(code,x,1.044,-.116,min(.416,w*.59),min(.201,w*.26))
     if(roast&&!steam&&w>1.72)card(85,x+.556,1.044,-.115,.37,.186)
   }
 }
 // Double-sided curb table. Its old "2" denoted both order of the fruit
 // and the start of the hit rectangle, but was only applied to the fruit.
 // Keep the aisle behind the table and the existing physical route intact.
 function handcart(x,w){
    const steel=k.shared.canalMarket.stainless,hw=w*.5
    const canvas=0x922019
    P(x,.011,.501,w+.611,1.4,k.shared.canalMarket.occlude,0,-H)
    section(x,.035,.496,w-.036,.083,.61,0x413529,55)
    for(let t of S){
       const u=x+t*(hw-.042)
       section(u,1.127,.46,.033,2.264,.047,steel,51)
       section(u,2.227,.463,.062,.054,.794,steel,59,0,.147)
       section(u,2.321,.481,.029,.258,.032,iron,27)
       // End grain, folded cartons and an offer showing along the sidewalk.
       G(x+t*(hw+.004),0,.486,t*H,()=>{
         for(let j=0;j<3;j++){
            const y=.176+j*.224
            section(0,y,.004,.52,.214,.047,j%2?jade:sand,31)
            card((t===1)===(j%2===0)?'greenBox':'fruitBox',0,y,.035,.476,.186)
         }
         card(80+(t===1?3:1),0,.783,.042,.363,.153,0,0,.038*t)
       })
    }
    // Cloth roof, turned ends, one hanging dial and a three-wire pan.
    const n=low?4:8
    for(let j=0;j<n;j++){
       const a=x+(j+.5-n*.5)*(w+.126)/n
       const tone=j===1||j===n-2?0xd9b37c:j%2?0x972721:canvas
       section(a,2.303,.472,(w+.126)/n,.027,1.203,tone,12|(j===0?2:j===n-1?1:0),0,.172)
    }
    section(x,2.328,-.107,w+.143,.159,.052,canvas,59)
    section(x,2.119,1.058,w+.135,.169,.061,canvas,59)
    card(95,x,2.108,1.097,1.502,.153)
    card(95,x,2.327,-.147,1.499,.151,PI)
    for(let t of S){
       const u=x+t*(hw+.045)
       G(u,2.217,.47,t*H,()=>{
          section(0,0,.006,1.16,.199,.044,canvas,59,0,0,t*.172)
          card(94,0,-.009,.036,1.1,.151,0,0,t*.172)
       })
       G(x,0,.469+t*.311,t===1?0:PI,()=>{
          for(let j=0;j<4;j++){
             const a=(j-1.5)*w*.25
             if(t<0){
                section(a,.391,.002,w*.237,.517,.015,j%2?jade:sand,19)
                card(80+(5-j)%4,a,.839,.023,.269,.142,0,0,.012*j)
             }
             card((j+t+1)%2?'greenBox':'fruitBox',a,.469,.018,w*.211,.186)
             card((j+t+1)%2?'fruitBox':'greenBox',a,.207,.018,w*.2,.172)
          }
       })
    }
    G(x+hw-.458,0,.517,1.169,()=>{
       section(0,2.102,0,.017,.396,.018,steel,51)
       R(0,1.876,-.056,0,1.876,.056,.174,0x982314,low?10:16)
       for(let t of S)card('dial',0,1.876,.06*t,.338,.338,t===1?0:PI)
       for(let i=0;i<3;i++){
          const a=i*PI*2/3
          R(0,1.724,0,.19*sin(a),1.322,.19*cos(a),.006,steel,4)
       }
       R(0,1.288,0,0,1.325,0,.203,steel,low?8:12)
       R(0,1.27,0,0,1.289,0,.155,slate,8)
    })
    for(let j=0;j<3;j++){
       const u=x-hw+.218+.161*j,Y=1.641-j*.059
       section(u,Y+.349,.498,.016,.692,.019,iron,51)
       oval(u,Y,.479,.102,.218,.094,j?red:0xffbc36)
       if(!low){
          oval(u,Y+.165,.487,.063,.08,.064,0xe15620)
          flat(u,Y+.104,.563,.054,.014,cream)
       }
    }
    for(let t of S){
       B(x+t*.802,2.184,.692,.886,.048,.106,iron)
       section(x+t*.802,2.154,.689,.81,.021,.098,m.lamp,24)
       if(!low)for(let j of S)section(x+t*.802+j*.279,2.218,.68,.012,.091,.018,steel,51)
    }
 }
 function fishWindow(w){
    const steel=k.shared.canalMarket.stainless
    // Fresh counter on the free strip between the glass and the ends of
    // the fish and crab cabinets. Nothing intrudes into the customer aisle.
    for(let j=0;j<4;j++){
       const x=1.481+(j-1.5)*1.084
       section(x,.642,-.083,1.038,.411,.14,0x305866,23)
       card('catchDay',x,.987,-.081,1.04,.366,0,-.269)
       cap(x,.829,-.032,1.044,.045,.084,steel)
       cap(x,1.168,-.097,1.049,.03,.12,steel)
       lettering('price',x+(j%2?-.276:.21),1.186,-.017,.209,.145,0,0,.087*(j-1))
    }
    // The flag on the Baxter approach sits beyond the fire balcony.
    const u=w*.5-.226
    B(u,3.614,.834,.131,.948,1.266,0x172326)
    for(let t of S){
       G(u+t*.075,0,.834,t*H,()=>{
          lettering('catch',0,3.618,.01,1.219,.88)
       })
       section(u,3.613+t*.481,.755,.184,.052,1.493,steel,59)
    }
    k.night?.shop?.(0,2.285,.71,w-.205,0xffeac9,.913)
 }
 function marketTable(center,width,base){
   // Fruit boxes on a narrow trestle. Paper shelf cards are separate
   // from the stack and turn toward customers on the sidewalk.
   const peel=[0xf3911b,0xd93f75,0xe4570e,0xc5b746]
   const left=center-width*.5,step=width/4
   if(!base){
     // Independent green sunshade at the Mulberry fruit stand. Keep
     // its paired legs behind the tray edge, clear of the pickup aisle.
     const g=0x1d563d
     for(let t of S){
       const u=center+t*(width*.5-.05)
       R(u,.052,.344,u,2.446,.344,.024,silver,6)
       R(u,1.761,.344,u,2.276,.854,.014,iron,5)
       R(u,2.441,.245,u,2.278,.941,.019,silver,5)
       B(u,.114,.344,.086,.092,.086,iron)
     }
     const top=new T.PlaneGeometry(width+.11,.724,14,3),p=top.attributes.position
     for(let j=0;j<p.count;j++)p.setZ(j,.013*cos(j%15*PI)-.058*(1-(p.getX(j)/width*2)**2))
     top.rotateX(.233-PI/2);top.computeVertexNormals()
     const rgb=[]
     for(let i=0;i<p.count;i++)rgb.push(...col.setHex(g).toArray())
     top.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     k.add(top,m.base,mat.makeTranslation(center,2.382,.593))
     B(center,2.238,.939,width+.117,.193,.038,g)
     card(95,center,2.234,.962,1.634,.15)
     for(let s of S)flat(center+s*(width*.25+.441),2.24,.962,width*.5-.856,.016,cream)
     B(center,2.141,.936,width+.124,.026,.046,silver)
     if(!low)for(let t of S){
       B(center+t*.85,2.116,.673,.478,.049,.078,iron)
       flat(center+t*.85,2.111,.717,.451,.024,m.lamp)
       B(center+t*.85,2.21,.674,.012,.193,.014,iron)
     }
   }
   B(center,.328,.499,width-.024,.637,.468,0x553b29)
   B(center,.669,.497,width,.057,.519,0xc18e55)
   B(center,.115,.738,width-.039,.036,.021,0x261e16)
   for(let j=0;j<4;j++){
     const u=left+(j+.5)*step,i=(j+base)%4
     B(u,.748,.501,step-.018,.123,.49,sand)
     for(let s of S){
       B(u+s*(step*.5-.025),.836,.5,.027,.196,.495,bone)
       B(u,.809,.501+s*.232,step-.055,.155,.022,i===1?cream:0xca9b5f)
     }
     for(let t=0;t<2;t++){
       const v=.24+t*.279,q=.749-.019*t
       B(u,v,q,step-.027,.266,.022,i%2?0x995632:0x48593b)
       flat(u,v+.081,q+.013,step*.76,.007,0xe2b777)
       flat(u,v+.055,q+.014,.118,.036,0x382519)
       if(!low){
         B(u,v-.108,q+.016,step-.045,.019,.019,i%2?0xc49a62:0x59746a)
         for(let s of S)flat(u+s*(step*.5-.054),v,q+.015,.028,.229,i%2?0xb17a48:0x334a40)
         flat(u+.143,v-.039,q+.016,.121,.047,cream)
         for(let h=0;h<4;h++)flat(u+.107+h*.021,v-.038,q+.019,.011,.025,iron)
       }
     }
     const n=low?3:4
     for(let l=0;l<(low?2:3);l++)for(let t=0;t<n;t++){
       const a=u+(t+.5-n*.5)*(step-.1)/n+.012*grain(),v=.374+l*.142
       const y=.897+.059*(l===1)+.021*grain(),h=i===1?.109:i===3?.099:.084
       k.add(mesh.peel??=new T.SphereGeometry(1,low?5:7,low?3:5),grain()>.36?peel[i]:[0xffb21d,0xef518b,0xf2701c,0xb8cc48][i],mat.makeScale(.088,h,.084).setPosition(a,y,v))
       if(!low||l===1)oval(a+.018,y+h*.793,v+.01,.047,.018,.027,i===1?0xa8c046:0x52622b)
     }
     const shift=(j%2?.056:-.045),dy=grain()*.058
     B(u+shift,.943,.716,.011,.262,.017,0x9f6735)
     card(80+i,u+shift,1.085+dy,.73,.316,.158,.036*(j-2))
   }
 }
 // Every front uses the same local +Z as its door. Keep the stock clear
 // of the threshold and inside the window film, even on the short returns.
 function goldsmith(key,x,w,z,h,turn){
    if(turn&&key==='fook'){
       // One diagonal corner fixture serves both streets at 185 Canal.
       // Keep both the sight line and the original random stream intact.
       if(x>0)G(x+w*.5-.167,0,-.257,PI*.25,()=>goldsmith(key,0,.652,-.728,h,false))
       else for(let j=0;j<max(1,round(w/.567));j++)rng()
       return
    }
    const time=key==='watch'||key==='repair',jade=key==='goldjade'||key==='jade'||key==='jewelry'
    const silk=key==='fook'||key==='exclusive',steel=k.shared.canalMarket.stainless
    const velvet=time?0x21363b:jade?0x183f38:silk?0x491316:0x391b20
    const frame=jade?0xb99650:silk?0xbe8850:time?steel:0xb48748
    const n=min(4,max(1,round(w/.567))),W=(w-.046)/n
    // The small accent cases have two glass returns at the Mott corner.
    // End the chain wall behind them, leaving the corner post in view.
    const trim=turn?min(w-.134,.772):0,breadth=w-trim,X=x-Math.sign(x)*trim*.5
    if(breadth>.135){
       card(16,X,1.571,z,breadth-.013,1.918)
       if(breadth>.515){
          card('links',X,1.757,z+.083,breadth-.094,.962)
          cap(X,1.262,z+.123,breadth,.061,.229,frame)
          cap(X,2.276,z+.102,breadth-.021,.047,.213,steel)
          flat(X,2.259,z+.218,breadth-.117,.021,m.lamp)
       }
       // Oak sales plinth, glass bench lip, illuminated ceiling return.
       cap(X,.582,-.665,breadth,.741,1.012,velvet)
       cap(X,.986,-.731,breadth,.095,.829,frame)
       cap(X,2.452,-.489,breadth-.013,.122,.622,velvet)
       flat(X,2.408,-.168,breadth-.024,.037,frame)
       flat(X,2.389,-.162,breadth*.914,.012,m.lamp)
    }
    const shelf=w-.034
    // Small rolls, velvet and a different lower tray in each light.
    cap(x,.491,-.102,shelf,.174,.205,frame)
    cap(x,.666,-.097,shelf,.227,.183,velvet)
    const roll=jade||time?'jadeTray':'ringTray'
    card(roll,x,.897,-.107,shelf-.014,.34,0,-.538)
    cap(x,.754,-.067,shelf,.043,.145,frame)
    cap(x,1.021,-.241,shelf,.045,.134,frame)
    cap(x,1.526,-.458,shelf,.017,.572,steel)
    flat(x,1.513,-.162,shelf*.975,.013,m.lamp)
    card(roll==='ringTray'?'jadeTray':'ringTray',x,1.143,-.337,shelf-.035,.211,0,-.347)
    for(let i=0;i<n;i++){
       let u=x+(i+.5-n*.5)*W,h=.323+rng()*.109
       const watch=time||(!jade&&i===n-1&&n>2),head=watch?'watchDial':(i+Number(jade))%3===1?'collar':'chain'
       let w1=min(.377,W*.791),d=.376+.047*(i%2)
       // Each silhouette turns into its light and has a separate riser.
       // Centres alternate fore and aft to give genuine movement parallax.
       const yaw=(i+.5-n*.5)*-.183
       card(head,u,1.557+h*.5,-d,w1*(watch?.742:1),h,yaw,-.106)
       cap(u,1.546,-d,w1+.023,.031,.238,i%2?velvet:bronze)
       flat(u+w1*.248,1.538,-d+.137,.075,.024,cream)
       if(!low){
          card(i%2?'chain':'collar',u,1.369,-.522,min(.184,W*.544),.227,-yaw)
          if(w1>.25)flat(u-.101,1.552,-d+.131,.078,.019,frame)
       }
    }
    // The blue/red repair tube belongs to Golden Jade, not every shop.
    const neon=key==='goldjade'&&x>0&&x<2.6&&w>1.2
    if(neon){
       const W=min(1.565,w-.107)
       B(x,2.162,-.159,W+.067,.516,.047,iron)
       card('repairNeon',x,2.162,-.126,W,.493)
       for(let t of S)flat(x+t*W*.38,2.534,-.156,.015,.239,iron)
    }
 }
 function butcherCase(x,w,z){
   const steel=k.shared.canalMarket.stainless
   cap(x,.457,-.423,w,.56,.774,0x851918)
   cap(x,.742,-.402,w,.076,.775,steel)
   card('marketCase',x,.994,-.238,w-.051,.617,0,-.743)
   cap(x,1.226,-.422,w-.016,.085,.371,steel)
   card('marketCase',x,1.502,-.556,w-.034,.483,0,-.202)
   card(20,x,1.778,z,w-.043,1.958)
   cap(x,2.378,-.515,w,.216,.697,0x81211c)
   flat(x,2.321,-.151,w*.898,.051,m.lamp)
   cap(x,1.196,-.089,w,.049,.119,steel)
   P(x,.979,-.083,w-.011,.439,k.shared.canalMarket.glass)
   const W=min(.432,w*.49)
   lettering('price',x-w*.177,1.309,-.122,W,W*.677,0,0,-.049)
   if(w>1.27){
      cap(x+.224,1.798,-.712,w*.399,.026,.441,steel)
      card('butcher',x,2.053,-.517,w*.824,.193)
   }
 }
 // A glass threshold with paired lock rails, kick strips and the display
 // backs visible through the door panes. Neither jamb enters the recess.
 function shopDoor(key,x,D,h,metal,jewels){
    const steel=k.shared.canalMarket.stainless
    const stock=key==='hung'?'marketCase':jewels?'links':19
    const trim=jewels?metal:steel
    for(let t of S){
       const u=x+t*D*.242
       if(jewels){
          card(16,u,h*.529,-.81,D*.431,h*.662)
          card(t>0?'links':'ringTray',u,t>0?1.725:.942,-.804,D*.417,t>0?.437:.251)
       }else card(stock,u,h*.52,-.809,D*.431,h*.756)
       clearLite(u,h*.52,-.794,D*.426,h*.773,false)
       section(u,h*.2,-.772,D*.445,.049,.046,trim,28)
       section(u,h*.819,-.766,D*.443,.053,.063,trim,28)
       cap(u,.146,-.784,D*.453,.158,.082,trim)
       section(x+t*.044,h*.5,-.781,.046,h*.958,.088,trim,19)
       for(let y of [.983,1.539])section(x+t*.112,y,-.765,.035,.028,.125,trim,28)
       // Side panel faces across the doorway and cannot fill it.
       const jamb=x+t*(D*.5-.061)
       if(jewels){
          card('links',jamb,1.556,-.37,.677,.631,-H*t)
          section(jamb,1.216,-.37,.018,.057,.722,trim,t===1?6:5)
       }
    }
    section(x,2.286,-.741,D-.105,.162,.071,0x24201c,24)
    section(x,h-.048,-.429,D*.491,.035,.109,m.lamp,24)
    card('hours',x+D*.238,1.719,-.747,.348,.108)
    section(x,.053,-.291,D-.165,.01,.492,iron,20)
    for(let j=0;j<4;j++)section(x,.062,-.476+j*.111,D-.208,.008,.011,0x595248,4)
    cap(x,.036,.021,D+.022,.052,.073,steel)
    const bell=x+(D*.5+.003)
    B(bell,1.367,.137,.088,.178,.053,iron)
    flat(bell,1.399,.169,.055,.038,silver)
    flat(bell,1.345,.169,.027,.022,m.lamp)
 }
 // Formed box awnings face the street at different pitches. The canvas
 // starts forward of the old panel. Its lower lip sits below the last
 // line of letters so the two no longer cross in perspective.
 function dealerCanopy(key,x,w,h,color){
    const jade=key==='goldjade',wine=key==='dragon',meat=key==='hung'
    const reach=jade?.917:wine?.372:meat?.802:.666,drop=jade?.92:.891
    const pitch=-atan2(reach,drop),run=hypot(reach,drop),wide=w-.051
    const y=h-drop*.5-.013,z=.299+.5*reach
    const hem=jade?0x5b1930:meat?0x99211a:color
    const trim=wine?gilt:jade?0xf0ca74:cream
    section(x,y,z,wide,run,.091,color,63,0,pitch)
    card(key,x,y-sin(pitch)*.061,z+cos(pitch)*.061,wide-.044,run-.055,0,pitch)
    const v=.31+reach,Y=h-drop-.02
    section(x,Y-.139,v,wide,.273,.102,hem,59)
    cap(x,Y-.284,v-.014,wide+.015,.041,.147,trim)
    section(x,Y-.246,.19+v*.5,wide-.019,.072,v-.368,0x46292a,11)
    const title=jade?'jadeService':meat?'butcher':key==='exclusive'?'appraisal':null
    if(title){
      card(title,x,Y-.134,v+.062,min(w*.774,3.44),.235)
      for(let t of S)flat(x+t*w*.381,Y-.13,v+.061,w*.188,.017,trim)
    }else for(let t of S)flat(x,Y-.13+t*.071,v+.061,w-.113,.021,trim)
    for(let s of S){
       const u=x+s*(wide*.5-.028)
       // Coloured canvas closure at the ends, visible along the street.
       const A=[u,h-.044,.225],B=[u,Y-.147,.226],C=[u,Y-.116,v-.025]
       shape([A,B,C],[0,1,2],hem,[0,0,1,0,1,1])
       section(x+s*w*.294,Y-.294,.159+v*.5,w*.319,.032,.093,m.lamp,24)
       if(!low)section(u,Y-.236,.217+v*.5,.044,.071,v-.337,iron,11)
    }
 }
 function crossing(x,w,key){
    // The framed travel and law offices between 195 and 197 sit in
    // the shallow band just below the first line of office sashes.
    const sign=key==='exclusive'?'practice':'law'
    const mid=x+(key==='exclusive'?-.196:.079)
    const width=w-(key==='exclusive'?1.031:.386)
    const y=5.144
    B(mid,y,.252,width,.724,.229,iron)
    card(sign,mid,y,.383,width-.044,.655)
    cap(mid,y+.384,.271,width+.088,.047,.298,silver)
    cap(mid,y-.381,.271,width+.083,.043,.292,0x393332)
 }
 function showcase(theme,x,w,z,H,key,sequence,turn){
  const display={J:0,G:1,F:2,H:3,T:4,L:5}[theme],counter=theme==='J',food=theme==='F'||theme==='T'
  if(counter&&key!=='optical'&&key!=='eyewear')return goldsmith(key,x,w,z,H,turn)
  if(key==='hung')return butcherCase(x,w,z)
  if(key==='rice'){
     passThrough(x,w,z,H,sequence,turn)
     return goods(key,x,w,H,sequence)
  }
  card(16+(display===5?3:display),x,H*.5,z,w,H-.11)
  cap(x,.774,-.636,w,.76,.831,counter?ox:food?0x7d4c2b:bronze)
  // The jewelry lip sits higher where perpendicular cases join.
  cap(x,counter?1.162:1.15,-.635,w,.083,.898,counter?gilt:stone)
  if(theme==='L')return
  if(counter){
    // Roughly half-metre display busts inside the showcase.
    let count=min(4,max(1,round(w/.567)))
    for(let i=0;i<count;i++){
      let u=x+(i+.5-count*.5)*w/count,h=.307+rng()*.119,c=i%3?cream:ink
      let X=min(.189,w/count*.4)
      quad([u-X,1.21,-.336],[u+X,1.21,-.336],[u+X*.651,1.21+h,-.379],[u-X*.651,1.21+h,-.379],c)
      flat(u,1.2+h,-.366,.131,.146,c)
      for(let t of S)quad([u-.009,1.254,-.313],[u+.009,1.254,-.313],[u+t*.117+.009,1.2+h,-.313],[u+t*.117-.009,1.2+h,-.313],0xe89f39)
      flat(u,1.264,-.301,.047,.056,0xf3b847)
      cap(u,1.183,-.246,X*2,.093,.126,c===cream?0xefe1c5:iron)
      flat(u+X*.6,1.181,-.171,.093,.04,cream)
      for(let t of [-1,0,1])flat(u+X*t*.34-X*.31,1.205,-.174,.022,.021,0xe8a336)
    }
    flat(x,1.816,-.195,w,.043,gilt)
    const trim=turn?min(w-.034,.772):0
    if(w>trim+.066)cap(x-Math.sign(x)*trim*.5,2.44,-.467,w-trim,.059,.683,m.lamp)
   }else if(food){
    if(key!=='kamman')goods(key,x,w,H,sequence)
   }else if(theme==='G'){
    let n=min(4,max(1,round(w/.49)))
    for(let j=0;j<n;j++){
      let u=x+(j+.5-n/2)*w/n,W=w/n*.4
      let c=[navy,0x76392e,0x60362b,iron,bone,jade][floor(rng()*6)]
      cap(u,1.373,-.344,W*1.95,.344,.262,c)
      flat(u,1.388,-.203,.091,.067,gilt)
      flat(u,1.463,-.206,W*1.8,.025,sand)
      for(let t of S)quad([u+t*W*.636,1.529,-.343],[u+t*W*.487,1.529,-.343],[u+t*.008,1.704,-.343],[u+t*.043,1.704,-.343],iron)
    }
   }else{
    card(19,x,1.782,-.551,w*.875,1.19)
   }
 }
 function pharmacy198(w){
    const roof=0x9b355d
    // Ribbed half-cylinder over the entry to 198. The end cap and
    // projecting practice signs along the escape are seen from Canal.
    G(.391,2.674,.136,0,()=>{
      for(let j=0;j<16;j++){
         const point=(s,z)=>[cos(PI*s/16)*1.746,sin(PI*s/16)*1.071,z]
         quad(point(j,0),point(j,1.527),point(j+1,1.527),point(j+1,0),roof)
         const [x,y]=point(j)
         shape([[0,-.002,1.527],[x,y,1.527],point(j+1,1.527)],[0,1,2],roof,[0,0,1,0,1,1])
         if(j%2===0)R(x,y,0,x,y,1.527,.013,j%4?0xb6587c:0x7c3255,5)
         R(x,y,1.531,...point(j+1,1.531),.015,0x833249,5)
      }
      B(0,-.084,.799,3.529,.178,1.513,roof)
      B(0,-.163,1.551,3.533,.033,.037,0xcf92a3)
      lettering('bays',0,.232,1.543,1.237,.539)
      B(0,-.169,.844,.896,.039,.197,m.lamp)
      for(let t of S)R(t*1.609,-.121,1.531,t*1.609,-.359,.006,.023,gray,5)
    })
    for(let j=0;j<4;j++){
       const x=.421,y=4.465+j*3.441
       B(x,y,1.343,3.993,.729,.186,0x22292a)
       card(j%2?'law':'dentist',x,y,1.44,3.917,.693)
       if(!low)for(let t of S)R(x+t*1.865,y-.363,1.422,x+t*1.865,y-.861,.098,.022,iron,5)
    }
 }
 function commerce(w,h,shops,id,corner){
   const hh=h-.163,H=min(2.693,hh-1.07)
   entry({w},shops,(x,d,key,u,D,i)=>{
     let [zh,en,c,theme,awn]=storefront[key],gold=theme==='J',metal=gold?gilt:theme==='L'?iron:silver
     let a=x-d*.5,b=x+d*.5
     const sy=hh-.56,depth=min(2.6,d*.42)
     const shop=gold&&key!=='optical'&&key!=='eyewear',provisions=key==='hung'||key==='herbs'
     const slant=key==='goldjade'||key==='exclusive'||key==='dragon'||key==='hung'
     const honed=near&&(provisions||shop)
     if(key==='herbs')awn=0
     if(near&&id===1002390)pharmacy198(w)
     cap(x,sy,.085,d,1.108,.321,id===1002390?0x67371d:c)
     if(near&&slant)dealerCanopy(key,x,d,hh,c)
     else card(id===1002390?'fine':key,x,sy+(awn?.081:0),.258,d-.058,awn?.922:1.039)
     const address=id===1079405||id===1085449?rack(key,x,d,u,D):null
     if(address){
       if(near)marketTable(...address)
       else B(address[0],.441,.503,address[1],.87,.46,0x9c5928)
     }
     if(!near){
       cap(x,(hh-1)/2,-.107,d-.061,hh-1,.135,glaze)
       if(awn)section(x,H+.146,.595,d-.15,.181,1.155,awn,31)
       return
     }
     const inside=d-.105
     if(honed){
       const lamp=key==='hung'?0xff9b87:key==='herbs'||key==='repair'?0xd7faf0:0xffdfa1
       k.night?.shop?.(x,2.347,.421,d-.346,lamp,shop?.82:.76)
       P(x,.009,.234,d+.187,1.534,k.shared.canalMarket.occlude,0,-PI*.5)
       if(id===1002647)crossing(x,d,key)
     }
     section(x,hh*.433,-depth,inside,hh*.911,.09,theme==='T'?0x914722:bronze,19)
     section(x,.002,-depth*.5,inside,.092,depth+.029,gray,20)
     cap(x,hh-.49,-depth*.5,inside,.186,depth+.034,iron)
     // One mullion per adjoining pair of stores. At a surveyed lot
     // boundary each tenant wraps just its own half of the common pier.
     for(let l of i?[b]:[a,b]){
      const end=abs(l)>w*.5-.001,dir=end?Math.sign(l):0,fraction=end?.5:1
      // Full-depth returns at a glazed corner run across the adjacent
      // windows, blanking out the first door. A shared corner post is enough.
      if(!end||!corner)section(l-dir*.04125,hh*.439,-depth*.5,.105*fraction,hh*.88,depth+.175,iron,19)
      cap(l-dir*.0425,hh*.449,.068,.17*fraction,hh*.918,.221,metal)
      flat(l-dir*.01025,hh*.447,.187,.041*fraction,hh*.892,iron)
     }
     cap(x,hh+.034,.108,d,.102,.429,metal)
     const Z=-.918
     cap(u,H/2,Z,D,H,.171,iron)
     cap(u,H+.038,-.415,D,.139,1.149,metal)
     for(let t of S){
      section(u+t*D*.5,H*.5,-.427,.112,H,1.091,metal,19)
      flat(u+t*D*.242,H*.526,-.817,D*.443,H*.87,glaze)
      if(!honed)clearLite(u+t*D*.242,H*.526,-.801,D*.428,H*.855,false)
      if((theme==='F'||theme==='T')&&key!=='kamman'&&!honed){
       card(theme==='F'?19:20,u+t*D*.242,H*.542,-.811,D*.415,H*.705)
       cap(u+t*D*.242,H*.171,-.792,D*.423,.067,.037,metal)
       cap(u+t*D*.242,H*.887,-.792,D*.423,.053,.037,metal)
       if(t>0){
         const code={sun:84,rice:85,bakery:86,dumpling:87,tea:89,health:88,herbs:91,fish:90,kungfu:89}[key]
         if(code)card(code,u+t*D*.245,1.618,-.781,.343,.17)
       }
      }
      cap(u+t*.112,1.26,-.75,.029,.577,.052,gilt)
     }
     if(honed)shopDoor(key,u,D,H,metal,shop)
     if(H<hh-1.082)flat(u,(H+hh-1.063)*.5,.003,D,hh-1.06-H,glaze)
     for(let [l,r] of [[a+.085,u-D/2-.055],[u+D/2+.055,b-.087]]){
      if(l+.024>=r)continue
      const length=r-l,n=max(1,round(length/2.338)),W=length/n
      for(let j=0;j<n;j++){
       let v=l+W*(j+.5)
       const turn=corner&&abs(v)+W*.5>w*.5-.197
       showcase(theme,v,W,-depth+.086,hh-1.08,key,j,turn)
       clearLite(v,(hh-.711)*.5,.027,W,hh-1.387,false)
       cap(v,.22,.079,W,.363,.26,key==='goldjade'?0x641d39:c)
       flat(v,.412,.221,W,.056,metal)
       if(honed){
          section(v,.059,.143,W,.143,.191,iron,20)
          flat(v,.166,.216,W-.037,.016,metal)
          section(v-W*.5,hh*.396,.127,.024,hh*.778,.031,k.shared.canalMarket.stainless,19)
          if(key==='herbs'&&j===0&&l>u&&W>1.2)card('medicine',v,1.963,-.039,1.141,.365)
       }
       cap(v,H-.031,.063,W,.072,.154,metal)
       cap(v-W*.5,hh*.397,.055,.052,hh*.788,.147,metal)
       cap(v-(turn?Math.sign(v)*max(0,.951-W*.5):0),H-.178,-.565,.471,.083,.247,m.lamp)
      }
     }
     if(awn&&!slant){
       let Y=hh-.946
       B(x,Y-.257,.729,d-.211,.068,1.371,awn,0,.346)
       cap(x,Y-.594,1.371,d-.213,.24,.046,awn)
       flat(x,Y-.695,1.404,d-.22,.034,cream)
       for(let t of S){
         let v=x+t*(d/2-.136)
         B(v,Y-.418,.751,.034,.048,1.252,iron,0,.143)
       }
       if(theme==='F'||theme==='T'){
        if(key==='sun'||key==='food'||key==='rice'||key==='kamman'){
          let h=Y-.586,wide=key==='sun'
          if(wide){
            card(92,x-d*.215,h,1.399,d*.391,.171)
            card(93,x+d*.215,h,1.399,d*.391,.171)
          }else card(key==='food'?94:key==='kamman'?97:96,x,h,1.399,min(3.09,d*.63),.176)
          if(!low)for(let j=-1;j<=1;j++){
            const u=x+j*d*.314
            B(u,Y-.418,.866,.023,.094,.028,iron)
            B(u,Y-.462,.866,.631,.034,.069,iron)
            flat(u,Y-.463,.902,.58,.028,m.lamp)
          }
        }
        let y=Y-.65
        if(y<2.51)return
        for(let s of S){
          let u=x+s*(d*.5-.65)
          R(u,y+.498,.91,u,y+.312,.91,.018,iron,5)
          R(u,y+.345,.91,u,y+.25,.91,.122,gilt,7)
          k.sphere(u,y,.91,.235,.281,.235,0xd72c14)
          R(u,y-.264,.91,u,y-.305,.91,.1,gilt,7)
          flat(u,y-.377,.913,.027,.165,0xf0b152)
        }
       }
     }else if(!slant){
       cap(x,hh-1.145,.396,d-.123,.094,.326,metal)
       flat(x,hh-1.174,.573,d-.182,.027,cream)
     }
     if((d>5.9||key==='fook'||key==='food')&&id!==1079010&&i%2===0){
       let X=b-.251,Y=hh+1.79
       // Blade face fits between the rolled metal caps.
       B(X,Y,.746,.166,2.741,1.195,c)
       for(let s of S){
         B(X,Y+s*1.41,.699,.182,.079,1.423,iron)
         G(X+s*.091,Y,.746,s*PI/2,()=>card(24+blades.indexOf(key),0,0,.006,1.122,2.702))
       }
     }
   })
 }
 // The adjoining lots share surveyed party walls. One double-sided face
 // extends up to the higher cap. Returning piers stay inside their own bay.
 const shared=new Map()
 const edge=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<b[1]?a+'|'+b:b+'|'+a
 for(let [id,h] of lots){
   const p=b.members[id];if(!p)continue
   for(let i=0;i<p.length;i++){
      const q=edge(p[i],p[(i+1)%p.length]),other=shared.get(q)
      if(!other||h>other.h)shared.set(q,{id,h})
   }
 }
 function building(id,h,n,c,F,...runs){
  let p=b.members[id];if(!p)return
  if(id===1089861)return kiosk(p)
  const mask=[]
  for(let [a,d] of runs){
    for(let i=d;i!==a;i=(i+1)%p.length)mask[i]=F-.37
  }
  for(let i=0;i<p.length;i++){
    if(shared.get(edge(p[i],p[(i+1)%p.length])).id!==id&&!mask[i])mask[i]=h
  }
  mass(p,-.442,h,c,mask)
  if(far)return
  for(let [a,d,N,shops,esc,promo] of runs){
    let g=seam(p[a],p[d])
    G(g.x,0,g.z,g.angle,()=>{
     if(id===1082488)return bank(g,h,a===0,shops)
     upper(g.w,h,n,F,id,c,N,esc,promo)
     if(!stores.has(id))commerce(g.w,F,shops,id,runs.length>1)
    })
  }
  for(let i=0;i<p.length;i++){
    let g=seam(p[(i+1)%p.length],p[i])
    if(mask[i]||g.w<5.8)continue
    G(g.x,0,g.z,g.angle,()=>{
      const n=max(1,round(g.w/2.761))
      for(let j=0;j<n;j++)for(let t=F+1.798;t<h-1.07;t+=3.621)card((j+i)%6,(j+.5-n*.5)*g.w/n,t,.033,1.466,1.847)
    })
  }
 }
 function kiosk(p){
   mass(p,-.15,3.04,red)
   let x=p.reduce((a,t)=>a+t[0],0)/p.length,z=p.reduce((a,t)=>a+t[1],0)/p.length
   if(!far)for(let j=0;j<p.length;j++){
     const g=seam(p[(j+1)%p.length],p[j])
     G(g.x,0,g.z,g.angle,()=>{
       let w=g.w-.27
       cap(0,1.71,.055,w,1.764,.11,iron)
       cap(0,1.712,.123,w-.101,1.531,.061,glaze)
       if(j%2===0){
         cap(0,1.706,.193,.051,1.69,.083,iron)
         B(0,.901,.248,w+.073,.103,.421,iron)
       }else{
         flat(0,1.694,.165,1.626,1.422,cream)
         for(let i=-3;i<=3;i++){
           flat(i*.218,1.691,.17,.019,1.31,sand)
           flat(0,1.704+i*.179,.17,1.58,.022,sand)
         }
         B(0,1.728,.181,1.627,.052,.019,red,0,0,.31)
       }
       card('info',0,2.78,.137,w,.47)
     })
   }
   G(x,0,z,-.318,()=>{
    B(0,3.13,0,4.35,.161,4.34,iron)
    if(far)return
    for(let s of S){
     for(let i=0;i<3;i++){
       let x=s*1.936,z=s*1.898
       if(i===0)for(let t of S)R(x,3.179,t*z,x,4.03,t*z,.039,iron,6)
       B(0,3.23+.348*i,z,4.884+i*.626,.074,.079,red)
       B(x,3.23+.348*i,0,.077,.073,4.808+i*.626,red)
     }
    }
    for(let s of S)for(let t of S){
      let Y=(u)=>3.23+.32*u+.718*u*u
      for(let j=0;j<6;j++){
       let v=(j+1)/6,u=j/6
       R(s*(2.07+u*1.12),Y(u),t*(2.07+u*1.12),s*(2.07+v*1.12),Y(v),t*(2.07+v*1.12),.052,red,6)
      }
      R(s*2.41,3.23,t*1.898,s*3.21,4.281,t*3.21,.05,red,6)
      R(s*1.936,3.23,t*2.41,s*3.21,4.281,t*3.21,.05,red,6)
    }
    if(!near)return
    // Coiled gilded dragon on the open frame above the information kiosk.
    const path=t=>[1.686*sin(t*PI*2),4.236+.654*t+.225*sin(t*PI*4),-1.272*cos(t*PI*2)]
    for(let i=0;i<28;i++){
      let a=path(i/28),d=path((i+1)/28)
      R(...a,...d,.083+.142*i/28,0xb87929,7)
      R(a[0],a[1]+.086,a[2],a[0]-.139,a[1]+.287,a[2],.056,0xdeae4f,5)
    }
    const [u,v,w]=path(1)
    k.sphere(u,v,w,.439,.349,.371,0xd19a3e)
    k.sphere(u+.341,v-.08,w,.332,.182,.249,0xc78229)
    for(let s of S){
      k.sphere(u+.242,v+.086,w+.247*s,.076,.068,.071,iron)
      R(u,v+.183,w+s*.144,u-.357,v+.644,w+s*.341,.055,gilt)
      R(u+.443,v-.041,w+.157*s,u+.852,v+.124,w+.525*s,.021,gilt,5)
    }
   })
 }
 function rooftop(){
  const upper=[
    [27.31,31.5,rust,[[428,395],[429,399],[437.84,398.33],[437.34,396.05]]],
    [27.31,31.5,rust,[[413.1,405.13],[413.4,407.91],[417.31,407.38],[416.6,404.7]]],
    [24.31,29.1,rust,[[426,345],[427,354.05],[437.99,352.72],[436.94,343.32]]],
    [24.31,29.1,rust,[[407.11,354.11],[407.85,359.27],[412,359.91],[411.19,354.24]]],
    [17.56,20.6,rust,[[478.18,368.45],[478.6,372.84],[481.73,373.15],[481.26,368.13]]],
    [23.55,26.4,rust,[[486.61,426.14],[487.01,429.75],[491.89,429.03],[491.43,425.6]]],
    [22.74,27.4,rust,[[492.2,416.46],[494.12,431.9],[499.11,431.16],[497.08,415.85]]],

    [25.38,28.7,rust,[[565.7,413],[568.6,412.6],[567.6,405.2],[562,405.9],[562.3,408.2],[565,407.8]]],
    [24,27.3,brick,[[566.3,340.3],[567.4,348.1],[579.9,346.3],[580.5,350.6],[586.6,349.7],[586.4,348.2],[590.9,347.5],[589.5,337]]],
    [27.3,31.5,durham,[[586,345.5],[579.9,346.3],[580.5,350.6],[586.6,349.7]]],
    [22.17,25.8,brick,[[573.13,408.11],[574.41,417.47],[576.87,417.16],[575.63,407.79]]],
    [13.1,23,0xb0997f,[[591.1,411.3],[599.6,410.2],[598.2,399.9],[589.7,401]]],
    [13.1,15.7,slate,[[578.9,406.7],[575.5,407.2],[576.8,416.3],[580.2,415.9]]],
    [18.7,21.7,brick,[[607.69,342.17],[608.11,345.32],[612.22,344.72],[611.68,341.62]]]
  ]
  crown()
  for(let [y,h,c,p] of upper)mass(p,y,h,c,[],h-y>5.2)
  if(far)return
  for(let [x,z,y] of [[441.48,400.17,27.31],[508,419,22.74]]){
    for(let s of S)for(let t of S)B(x+s*.819,y+1.17,z+t*.819,.113,2.34,.113,iron)
    R(x,y+2.32,z,x,y+5.95,z,1.543,0x79533c,12)
    k.add(new T.ConeGeometry(1.711,1.362,12),gray,mat.makeTranslation(x,y+6.61,z))
    if(near)for(let j=0;j<5;j++)R(x,y+2.542+j*.762,z,x,y+2.592+j*.762,z,1.563,iron,12)
  }
  if(near)for(let [x,z,y,n,d] of [[396,403,8.02,3,.132],[420,401,27.31,2,0],[417,350,24.31,3,.132],[472,364,6.18,2,.132],[511,426,22.74,3,.132],[458,361,16.9,1,.132],[488,365,17.56,2,.132],[545,418,42.2,1,.132],[563,418,25.38,2,.132],[556,365,9.36,2,.132],[581,359,24,2,.132],[584,408,13.1,2,.132],[619,410,12.03,2,.132]]){
    G(x,y,z,d,()=>{
      for(let j=0;j<n;j++){
        let u=(j+.5-n*.5)*2.71
        B(u,.531,0,2.245,1.064,1.871,0xa49f93)
        B(u,1.092,0,2.33,.097,1.894,silver)
        R(u,1.14,0,u,1.17,0,.721,slate,9)
        for(let t of S)flat(u,.61,t*.943,1.844,.496,gray)
      }
    })
  }
 }
 function barrow(){
   const {x,w,back}=cart,z=back+.369
   const steel=near?k.shared.canalMarket.stainless:silver
   G(x,0,z,PI,()=>{
     B(0,.489,0,w,.638,.707,0x87847e)
     B(0,.796,0,w+.019,.094,.732,steel)
     for(let s of S)for(let t of S){
        const p=s*(w*.5-.174),q=t*.272
        R(p-.043,.101,q,p+.043,.101,q,.105,iron,9)
        B(p,.168,q,.092,.117,.119,slate)
     }
     if(!near)return
     P(0,.008,0,w+.483,.958,k.shared.canalMarket.occlude,0,-H)
     for(let side of S){
        G(0,.017,side*.355,side===1?0:PI,()=>{
           for(let j=-1;j<=1;j++){
              const p=j*w/3
              B(p,.473,.009,w/3-.019,.563,.02,0x9e9d99)
              flat(p,.211,.021,w/3-.049,.018,0x676763)
              for(let t of S)B(p+t*w*.12,.644,.027,.029,.048,.021,0x85807b)
           }
           B(0,.147,-.037,w+.043,.056,.106,steel)
           for(let j=0;j<5;j++){
              const p=(j-2)*w*.194
              if((j+side+1)%3===0)continue
              B(p,.893,.031,.016,.231,.017,0xc2964f)
              card(80+(j%4),p,1.007,.037,.231,.137,-.033)
           }
        })
     }
     const r=k.rng(204768)
     // Five trays, small seasonal red packets and a tabletop scale.
     for(let j=0;j<5;j++){
        const n=low?3:4,W=w*.197,p=(j-2)*W
        B(p,.881,0,W-.016,.093,.639,j===1?0x954427:0xc09049)
        for(let s of S){
           B(p,.931,s*.315,W-.019,.129,.016,j===1?ox:sand)
           B(p+s*W*.46,.93,0,.027,.137,.634,0xb08459)
        }
        for(let i=0;i<n;i++)for(let m=0;m<n;m++){
           const u=p+(i+.5-n*.5)*.417/n,v=(m+.5-n*.5)*.488/n
           const y=.995+r()*.029+.066*(i>0&&i<n-1&&m>0&&m<n-1)
           if(j===1){
              B(u,y+.041,v,.083,.216,.096,r()>.5?0xbe1a0d:0xe33612,0,.103+(r()-.5)*.207,.021)
              flat(u,y+.072,v+.048,.052,.059,gilt)
           }else{
              const hue=[0xe74d14,0xb42418,0xe5941c,0xcb3341,0x8f9e2d][j]
              oval(u,y,v,.069,j===3?.087:.071,.071,r()<.29?0xf7a32a:hue)
              if(!low&&r()<.36)oval(u+.014,y+.056,v+.009,.038,.019,.021,j===3?0x869239:0x617334)
           }
        }
     }
     B(-w*.378,.632,.368,.399,.326,.011,0xd8d3bd)
     lettering('leaflet1',-w*.378,.644,.379,.264,.295,0,0,.023)
     const p=w*.462
     R(p,.723,-.339,p,1.537,-.339,.019,slate,5)
     B(p,1.524,-.304,.243,.137,.089,iron)
     flat(p,1.535,-.256,.199,.061,0xa6b784)
     B(p,1.429,-.117,.261,.039,.347,steel)
     if(!low&&k.parent!==k.scene){
        const e=k.frame().elements,X=w*.5+.418
        ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*X,e[14]+e[2]*X,atan2(e[8],e[10])-1.085,e[13],0,false,0,false,'market'])
     }
   })
 }
 function distantMarket(shop){
    const {g,dy,key,u,gap}=shop,kmm=key==='kam',sun=key==='sun',w=g.w
    G(g.x,dy,g.z,g.angle,()=>{
      cap(0,1.323,-.069,w-.063,2.849,.197,glaze)
      B(u,1.189,.039,gap,2.343,.029,0x24272b)
      const y=kmm?3.426:3.036,h=kmm?1.61:1.14
      B(0,y,.129,w-.045,h,.369,kmm?slate:iron)
      card(kmm?'kamman':sun?'sun':'food',0,y,.328,w-.231,h-.194)
      if(sun)G(w*.5,0,-6.533,H,()=>{
         B(0,1.651,.022,13.019,3.547,.094,0x653124)
         card('sun',-2.66,2.961,.098,7.614,1.061)
         card('sun',3.904,2.961,.098,5.217,1.061)
      })
      if(shop.key==='win'){
         const [x,W,z]=rack('food',0,w,u,shop.gap)
         section(x,.46-dy,z+.37,W,.938,.653,0x79503a,55)
         section(x,2.199-dy,z+.35,W+.125,.15,1.204,red,63,0,.172)
      }
    })
 }
 function shops(shop){
   const {g,u,depth:d,dy,gap,h,key,fixtures}=shop,w=g.w,E=w*.5
   const M=k.shared.canalMarket,{light,paint,glass,stainless:steel}=M
   const kam=key==='kam',sun=key==='sun',win=key==='win',r=k.rng(kam?200:sun?220:218)
   const ink=new Map(),size=new T.Vector3(),turn=new T.Euler()
   function art(id,x,y,z,w,h,yaw=0,m=paint,pitch=0){
     let q=ink.get(id)
     if(!q){
       const [a,b,U,V]=M.slots[id]
       q=new T.PlaneGeometry()
       const uv=q.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(a+1.108+(U-2.216)*uv.getX(j))/M.W,1-(b+1.1+(V-2.2)*(1-uv.getY(j)))/M.Q)
       ink.set(id,q)
     }
     mat.makeRotationFromEuler(turn.set(pitch,yaw,0,'YXZ'));mat.scale(size.set(w,h,1));mat.setPosition(x,y,z)
     k.add(q,m,mat)
   }
   const shade=(x,z,w,d,y=.008)=>P(x,y,z,w,d,M.occlude,0,-H)
   function actor(x,z,yaw,role='clerk',seat=0){
     if(k.parent===k.scene)return
     const e=k.frame().elements
     ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,atan2(e[8],e[10])+yaw,e[13],seat,false,0,false,role])
     shade(x,z,.813,.606,.012)
   }
   function shell(){
     B(0,-.153,-d*.5,w-.116,.296,d+.101,slate)
     P(0,.001,-d*.5,w-.182,d-.037,M.floor,0,-H)
     const wall=sun?0xe6dccf:kam?0xd9dcbc:0xd0e1d7
     for(let t of S){
       B(t*(E-.091),h*.5,-d*.5,.105,h+.212,d,wall)
       B(t*(E-.167),.156,-d*.5,.081,.309,d-.186,sun?ox:slate)
       B(t*(E-.153),h-.359,-d*.5,.087,.711,d-.201,sun?0x7e4439:jade)
     }
     B(0,h*.5,-d+.048,w-.11,h+.15,.112,wall)
     B(0,h+.076,-d*.5,w-.102,.166,d+.131,0xe6e4d6)
     // The room liner conceals the backs of the grid and fluorescents.
     for(let v=1.212;v<d-.15;v+=1.116)section(0,h-.015,-v,w-.178,.023,.012,0xbebeb3,56)
     for(let i=1;i<ceil(w/.752);i++){
       const x=(i/ceil(w/.752)-.5)*w
       section(x,h-.008,-d*.5,.009,.031,d-.362,0xb6b9b1,11)
     }
     const n=kam?5:3
     for(let i=0;i<n;i++)for(let v=1.805;v<d-.637;v+=2.232){
       const x=(i+.5-n*.5)*w/n
       section(x,h-.037,-v,1.247,.071,.542,0xadafa1,59)
       section(x,h-.069,-v,1.189,.026,.481,m.lamp,59)
       if(!low)for(let f of S)section(x,h-.085,-v+f*.099,1.202,.013,.007,0xece7d5,56)
     }
     if(kam)for(let side of S){
       for(let v=3.553;v<d-.542;v+=6.696){
          const x=side*5.016
          R(x,h-.141,-v+2.616,x,h-.141,-v-4.051,.038,0xa84125,7)
          B(x,h-.077,-v,.091,.181,.033,slate)
          B(x,h-.211,-v,.063,.033,.059,steel)
       }
     }
     shade(0,-.622,w,2.029)
   }
   function panel(x,width,y0,y1,face=.012,count=1){
     const y=.5*(y0+y1),height=y1-y0,W=width/count
     B(x,y0*.5-.093,face,width,y0+.182,.173,sun?0x723834:kam?M.stone:slate)
     B(x,y0,face+.033,width,.067,.172,steel)
     B(x,y1,face+.061,width,.071,.137,steel)
     for(let i=0;i<count;i++){
       const u=x+(i+.5-.5*count)*W
       clearLite(u,y,face+.033,W-.021,height-.021,false)
       P(u,y,face+.028,W-.021,height-.023,glass,PI)
       if(i>0)B(u-W*.5,y,face+.035,.052,height,.094,steel)
       B(u,y1-.082,face-.123,.886,.04,.102,m.lamp)
     }
   }
   function threshold(top){
     const side=gap*.5
     B(u,-.108,.139,gap+.064,.209,.464,M.stone)
     if(!kam)B(u,-.178,.519,gap+.105,.192,.341,M.stone)
     B(u,.001,.058,gap+.118,.019,.218,steel)
     B(u,.002,.232,gap+.057,.007,.036,gray)
     B(u,.005,-.817,gap+.162,.007,1.145,sun?0x52302a:0x4a4942)
     for(let j=-5;j<=5;j++)B(u,.01,-.831+j*.091,gap-.029,.005,.018,0x615952)
     for(let s of S){
        const a=u+s*side
        B(a,top*.5,.013,.107,top,.292,steel)
        B(a-s*.061,top*.5,.041,.024,top,.101,iron)
        const x=a+s*(side*.461+.081)
        B(x,1.188,-.078,side*.912,2.343,.043,glass)
        for(let y of [.126,2.256])B(x,y,-.085,side*.917,.07,.065,steel)
        B(x+s*side*.437,1.185,-.089,.043,2.29,.071,steel)
        B(x-s*side*.291,1.121,-.031,.031,.569,.041,gilt)
     }
     B(u,2.355,.031,gap+.197,.141,.248,slate)
     B(u,2.369,.149,.312,.073,.062,iron)
     B(u,2.373,.184,.026,.023,.013,jade)
     if(top>2.467)P(u,(top+2.425)*.5,.039,gap-.094,top-2.414,m.panes)
     B(u,top,.015,gap+.111,.106,.237,steel)
   }
   function marquee(){
     const XX=u+.015,radius=1.467,z=.12
     // The narrow lower fascia carries three individually pinned numerals.
     // A black gasket and brighter swept stainless lip separate the two hoops.
     const hoop=(rad,y0,y1,finish,open=true)=>{
        const shape=new T.CylinderGeometry(rad,rad,y1-y0,36,1,open,-H,PI)
        k.add(shape,finish,mat.makeTranslation(XX,.5*(y0+y1),z))
     }
     hoop(radius-.121,2.56,2.701,steel)
     hoop(radius-.132,2.542,2.576,iron,false)
     hoop(radius-.113,2.692,2.775,0x242425,false)
     hoop(radius-.009,2.751,2.779,0x202123,false)
     hoop(radius,2.762,3.067,steel)
     hoop(radius+.011,3.057,3.096,0x333437,false)
     hoop(radius+.005,2.743,2.781,0x4f4f50)
     for(let j=-1;j<=1;j++){
        const a=j*.087
        lettering(j===-1?'two':'zero',XX+sin(a)*(radius-.114),2.635,z+cos(a)*(radius-.114),.101,.133,a)
     }
     for(let j of S){
        B(XX+j*1.352,2.662,.205,.043,.15,.415,steel)
        B(XX+j*.821,3.08,.612,.057,.059,1.281,slate,0,-.031)
        R(XX+j*.884,2.55,.652,XX+j*.884,2.53,.652,.081,steel,10)
        R(XX+j*.884,2.542,.652,XX+j*.884,2.527,.652,.064,m.lamp,10)
     }
     for(let j=-3;j<=3;j++){
        const a=j*.435
        R(XX+sin(a)*radius,2.789,z+cos(a)*radius,XX+sin(a)*radius,3.035,z+cos(a)*radius,.006,gray,5)
     }
     // Granite jambs are punctuated by small market notices and a standpipe.
     for(let [j,x] of [u-gap*.5-.237,u+gap*.5+.239].entries()){
        for(let i=0;i<5;i++){
           const y=.471+i*.34+j*.139
           lettering('leaflet'+(i+j*3)%5,x+.014*(i%2),y,.212,.201,.255,0,0,(r()-.5)*.098)
        }
        flat(x,2.277,.207,.118,.074,gray)
     }
     for(let j of S){
        const x=-4.973+j*.097
        R(x,.293,.095,x,.293,.221,.055,gilt,9)
        R(x,.293,.214,x,.293,.249,.049,iron,9)
     }
     flat(-5.365,.303,.111,.313,.146,0xa21f1b)
     for(let y of [.274,.315])flat(-5.365,y,.116,.224,.012,cream)
     lettering('plates',-5.031,.792,.085,1.24,.317)
     lettering('leaflet1',-4.643,1.102,.081,.273,.252,0,0,-.051)
     lettering('leaflet4',-5.359,1.097,.079,.213,.265,0,0,.02)
     for(let i=0;i<5;i++){
        const x=4.448+i*.485
        lettering('leaflet'+i,x,.995,.092,.359,.448,0,0,(r()-.5)*.082)
        for(let t of S)flat(x+t*.104,1.218,.095,.059,.022,0xdaccb2)
     }
   }
   function front(){
     const top=kam?2.665:sun?2.444:2.493,Y=kam?3.437:sun?3.016:3.051
     const face=kam?.264:sun?.863:.314,wide=kam?w-.529:w-.091,high=kam?1.483:sun?1.011:1.108
     B(0,Y,-.063,w-.043,high+.21,.338,iron)
     B(0,Y,face*.51,w-.075,high+.074,face-.033,kam?slate:sun?0x8a805e:ox)
     art(key,0,Y,face+.031,wide,high-.057,0,light)
     for(let s of S)B(0,Y+s*(high*.5+.003),face+.032,wide+.062,.049,.056,steel)
     const posts=kam?[-E+.142,-5.948,u-gap*.5-.237,u+gap*.5+.239,2.966,E-.146]
       :sun?[-E+.109,-2.273,u-gap*.5-.137,u+gap*.5+.154,E-.157]:[-E+.141,u-gap*.5-.148,u+gap*.5+.121,E-.143]
     for(let x of posts){
        const W=kam?.314:sun?.192:.158
        B(x,top*.5-.041,.045,W,top+.342,.316,kam?M.stone:sun?0x693832:slate)
        B(x,.111,.076,W+.037,.216,.278,kam?slate:sun?0x572e2c:iron)
     }
     threshold(top)
     if(kam){
        panel(-6.852,1.646,.447,top)
        panel(-4.987,1.832,.521,top)
        panel(2.963,8.948,.483,top,.017,4)
        marquee()
        art('neon',-4.994,1.833,.085,1.421,.603,0,light)
        for(let i of S)B(-4.994+.487*i,2.367,-.159,.014,.513,.013,iron)
        B(0,4.327,.126,w-.012,.327,.447,slate)
        for(let j=-3;j<=3;j++){
           const x=j*2.343
           B(x,4.508,.201,.051,.061,.427,gray)
           B(x,4.481,.403,1.024,.058,.069,steel)
           B(x,4.444,.408,.893,.027,.034,m.lamp)
        }
     }else if(sun){
        panel(-1.266,1.93,.776,top,.018)
        panel(2.473,2.17,.868,top,.022)
        B(-2.965,1.213,.015,1.202,2.475,.136,0x713334)
        B(-2.574,1.029,.127,.057,.223,.079,gilt)
        art('222',-2.935,1.634,.094,.234,.141,0,light)
        for(let x of [-1.265,2.461]){
           const breadth=x<0?1.926:2.161
           for(let j=0;j<3;j++)B(x,.168+.174*j,.108,breadth,.012,.016,0x563333)
           for(let i=-2;i<=2;i++)B(x+i*.383,.421,.107,.011,.773,.013,0x5c3532)
        }
        for(let t of S)art('dishes',t<0?-1.262:2.464,.923,.096,1.733,.314,0,light)
        B(.507,2.408,.621,5.931,.197,.046,0x542421)
        art('bistro',.507,2.412,.652,5.826,.184,0,light)
        for(let x of [-1.034,1.477])B(x,2.471,.547,.693,.034,.201,m.lamp)
        // The side display around the corner is outside the dining room.
        G(E-.008,0,-6.539,H,sideCases)
     }else{
        panel(-3.247,.836,.651,top)
        panel(1.481,4.393,.462,top,.015,2)
        B(0,2.375,.631,w-.27,.062,1.139,red,0,.173)
        B(0,2.211,1.187,w-.273,.176,.057,red)
        B(0,2.131,1.221,w-.269,.028,.031,cream)
        card(94,-1.436,2.222,1.224,2.638,.139)
        for(let t of S)section(t*1.994,2.262,.658,2.613,.028,.104,m.lamp,24)
        fishWindow(w)
        const [x,W,back]=rack('food',0,w,u,gap)
        G(0,-dy,back-.13,0,()=>{
            marketTable(x,W,back)
            handcart(x,W)
        })
     }
   }
   function sideCases(){
     const w=13.049
     B(0,1.758,.03,w-.037,3.526,.119,0x733c30)
     for(let [x,width,title] of [[-2.645,7.704,'sun'],[3.912,5.242,'side']]){
       B(x,2.996,.173,width,1.019,.369,iron)
       art(title,x,2.997,.369,width-.031,.923,0,light)
       B(x,1.464,.082,width-.276,1.874,.102,iron)
       const N=title==='sun'?3:2,W=(width-.331)/N
       for(let j=0;j<N;j++){
          const a=x+(j+.5-N*.5)*W
          B(a,1.409,.156,W-.049,1.821,.063,0x332d25)
          art(j===1?'bakery':'dishes',a,1.082,.198,W-.334,.681,0,light)
          for(let v=0;v<12;v++)B(a,1.551+v*.054,.211,W-.115,.035,.032,0x8e7560,0,.17)
          B(a,2.243,.198,W-.138,.028,.089,m.lamp)
          P(a,1.432,.262,W-.071,1.806,m.panes)
          B(a,.51,.223,W-.043,.12,.146,steel)
          B(a-W*.5,1.469,.172,.071,1.878,.196,steel)
       }
     }
   }
   function packets(x,y,z,w,h,i){
     art('packs'+((i*9+1)%28),x,y,z,w,h)
   }
   function shelf(w,d,i,N=5){
     const step=.304,n=max(1,round(w/1.154)),W=(w-.041)/n,Y=N*step+.159
     section(0,Y*.5,-d*.386,w-.066,Y,d*.216,0x494538,55)
     section(0,.076,0,w-.049,.126,d-.033,0x3a3734,51)
     for(let j=0;j<N;j++){
       const y=.152+j*step
       section(0,y,.018,w,.043,d-.062,0xebe6d6,31)
       for(let b=0;b<n;b++){
         const x=(b+.5-n*.5)*W
         packets(x,y+.158,d*.5-.077-.013*(b%2),W-.011,.302,i+j*3+b*5)
         if(!low&&(j+b)%3===0){
            const a=x+W*.236
            section(a,y+.027,d*.5+.002,.147,.071,.012,0xf3e5c7,55)
            flat(a,y+.028,d*.5+.0135,.081,.025,0x53261a)
         }
       }
     }
     for(let j=0;j<=n;j++){
       const x=W*(j-n*.5)
       section(x,Y*.5,-d*.312,.031,Y,.114,silver,23)
       if(j===0||j===n)section(x,Y*.5,.027,.035,Y-.044,d-.104,bone,23)
     }
   }
   function bottleBank(w,z,i,N){
     const ceil=N*.304+.196,n=low?3:6,tone=[0x784321,0x757a21,0xed9131,0x8f421c][i%4]
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*(w-.233)/n,y=ceil-.023
       const bottle=mesh.sauce??=new T.LatheGeometry([
           [.049,0],[.056,.027],[.056,.172],[.028,.204],[.024,.243],[.001,.249]
       ].map(([r,h])=>new T.Vector2(r,h)),low?6:8)
       k.add(bottle,tone,mat.makeTranslation(x,y,z))
       // A paper band has no solid end caps through the bottle.
       k.add(mesh.wrap??=new T.CylinderGeometry(.0586,.0586,.118,8,1,true),(i+j)%3?0xffdf8e:0xbe3b1b,mat.makeTranslation(x,y+.102,z))
       R(x,y+.231,z,x,y+.259,z,.031,i%3?red:jade,6)
       flat(x,y+.109,z+.0625,.068,.045,i%2?red:jade)
     }
   }
   function gondola(w,d,i){
     const length=d-1.013,W=w*.485,N=i%3===1?6:5
     for(let t of S){
        G(t*w*.25,0,0,t*H,()=>shelf(length,W,i+(t===1?3:0),N))
        G(0,0,t*(d-.505)*.5,t===1?0:PI,()=>{
           shelf(w-.058,.456,i+8,N)
           const top=N*.304+.143
           B(0,top-.034,.134,w-.031,.108,.118,0xeeeecc)
           if(i%2===0)bottleBank(w,.021,i,N)
           else{
             if(!low)for(let j=-2;j<=2;j++){
                const x=j*.184
                B(x,top+.137,.014,.162,.286,.166,[0xa72212,0xea9d20,0x387a5d][(i+2+j)%3])
             }
             packets(0,top+.137,.101,.966,.279,i+5)
           }
           if(i<10){
              B(0,h-.573,0,1.248,.453,.033,i<5?ox:jade)
              for(let a of S){
                 B(a*.445,h-.172,0,.009,.355,.016,gray)
                 art('aisle'+(i%8),0,h-.568,a*.025,1.225,.422,a===1?0:PI,light)
              }
           }
        })
     }
   }
   function fridge(w,d,i){
     shelf(w-.055,d-.143,i+7,6)
     const n=round(w/.923),W=(w-.046)/n
     B(0,2.177,0,w,.357,d,0xe0e2d6)
     B(0,2.192,d*.485,w-.063,.261,.083,0x386c5c)
     for(let j=0;j<n;j++){
        const u=(j+.5-n*.5)*W
        P(u,1.061,d*.5-.03,W-.033,1.833,glass)
        B(u-W*.5,1.077,d*.5-.024,.044,1.873,.082,steel)
        B(u+W*.42,1.147,d*.5+.031,.023,.571,.044,iron)
        B(u,1.986,d*.465,W-.107,.023,.051,m.lamp)
        if(j%3===1)art('aisle'+(i%2?5:14),u,2.198,d*.5+.048,.823,.218,0,light)
        if(j%2===0)B(u-W*.41,1.121,d*.425,.017,1.786,.023,m.lamp)
     }
     B(w*.5-.032,1.072,d*.5-.024,.052,1.832,.083,steel)
   }
   function cabinet(w,d){
      B(0,.362,0,w-.037,.718,d-.035,0xf1ebdb)
      B(0,.557,d*.5-.009,w-.061,.183,.036,silver)
      B(0,.765,0,w-.12,.279,d-.159,0x4b4444)
      for(let t of S){
         B(0,.944,t*d*.47,w,.131,.096,steel)
         B(t*w*.485,.932,0,.154,.158,d,0xe4d8c8)
         for(let j=0;j<3;j++)B(0,.516+j*.037,t*d*.5,w-.095,.01,.027,gray)
         G(0,0,t*d*.212,t>0?0:PI,()=>{
           for(let j=0;j<3;j++)art('packs'+((j*7+4)%28),(j-1)*w*.297,.954,.012,w*.292,d*.389,0,paint,-H)
         })
      }
      B(0,.987,0,w-.224,.018,d-.076,glass)
      B(0,1.004,0,.039,.026,d-.163,steel)
   }
   function basket(){
     for(let j=0;j<13;j++){
       const y=.125+j*.044
       B(0,y,0,.413,.051,.412,[red,red,jade,blue][j%4])
       B(0,y+.022,0,.437,.017,.458,j===12?red:j%3?0xdf5a2f:0x437564)
     }
     B(0,.689,0,.373,.016,.385,0x621e13)
     for(let t of S)B(0,.731,t*.161,.372,.023,.022,iron)
   }
   function register(w,d,i){
     B(0,.458,0,w-.107,.882,d-.052,0x495a4a)
     B(0,.919,0,w,.076,d,steel)
     B(0,.957,-.357,w-.169,.019,d*.579,0x323131)
     B(.042,.974,.902,.418,.04,.359,iron)
     B(.043,1,.862,.341,.031,.217,0x6f6d68)
     R(-.219,.964,.537,-.219,1.287,.537,.038,iron)
     B(-.216,1.372,.537,.511,.375,.081,frank,0,-.108)
     art('pay',-.216,1.374,.584,.456,.312,0,light,-.108)
     B(.226,1.023,.685,.228,.137,.229,iron,0,.141)
     B(.224,1.097,.698,.183,.025,.162,slate,0,.141)
     for(let t of S)B(t*(w*.5-.053),1.006,-.359,.031,.082,d*.562,steel)
     G(0,0,d*.5-.091,0,()=>{
        B(0,.549,.074,w-.123,.685,.042,0x4d3528)
        for(let j=0;j<3;j++){
           packets(0,.352+j*.182,.104,w-.155,.181,i+5+j*3)
           B(0,.265+j*.182,.095,w-.124,.019,.048,cream)
        }
     })
     if(!win){
        R(.471,.962,-1.21,.471,1.408,-1.21,.023,slate,6)
        for(let t of S){
           art('aisle8',.469,1.532,-1.21+t*.008,.612,.257,t===1?0:PI,light)
        }
        if(i!==1)actor(-w*.5-.361,-.265,H)
     }
   }
   function departments(w,d){
     shelf(w-.063,d,19,6)
     B(.012,2.228,-.054,w-.064,.473,d-.023,jade)
     const n=kam?5:3
     for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*(w-.255)/n
        art('aisle'+[2,7,4,6,15][j],x,2.239,d*.5,1.4,.43,0,light)
     }
   }
   function roast(w,d){
     B(0,.479,0,w-.015,.954,d-.021,M.stone)
     B(0,.992,0,w,.084,d,steel)
     const z=d*.137,n=kam?9:6
     for(let t of S)B((w*.5-.061)*t,1.632,z,.037,1.307,.044,steel)
     R(-w*.49,2.119,z,w*.49,2.119,z,.023,gilt,8)
     R(-w*.49,1.24,z,w*.49,1.24,z,.017,steel,7)
     B(0,2.268,z-.024,w-.063,.094,.411,gray)
     B(0,2.21,z+.065,w-.186,.028,.096,m.lamp)
      for(let i=0;i<n;i++){
        const x=(i+.5-n*.5)*(w-.187)/n,y=1.732-r()*.088
        hanging(x,y,z,i,2.119,.984*(r()-.5))
        const x1=x+.011
        oval(x1,1.105,z,.146,.074,.149,i%2?0x8f3517:0xc9702b)
        if(!low){
           for(let j=-2;j<=2;j++)B(x1+j*.039,1.128,z+.012,.032,.056,.26,0xd69b6c,0,.055)
        }
     }
     if(kam){
        art('aisle11',0,.783,d*.5+.011,1.083,.322,0,light)
        art('aisle11',0,2.417,-d*.35,.933,.319,PI,light)
     }
   }
   function backline(w,d){
     B(0,1.078,0,w,2.131,d-.079,M.stone)
     B(0,.974,d*.48,w-.033,.071,.168,steel)
     B(0,1.476,d*.472,w-.052,.822,.09,0x8e8d82)
     B(0,1.927,d*.446,w-.025,.173,.155,steel)
     for(let j=-1;j<=1;j++){
        const x=j*w*.307
        R(x,1.024,d*.483,x,1.297,d*.483,.159,steel,8)
        R(x,1.277,d*.483,x,1.298,d*.483,.172,gray,8)
        B(x,1.31,d*.483,.091,.041,.039,iron)
        B(x,1.624,d*.509,.344,.042,.145,gray)
     }
     art(kam?'dishes':'bakery',0,2.229,d*.5+.056,w-.093,.58,0,light)
   }
   function butcher(w,d){
     B(0,.496,0,w-.037,.873,d-.042,0x49504a)
     B(0,.951,0,w,.079,d,M.stone)
     for(let j=-2;j<=2;j++){
        const x=j*w*.185
        B(x,1,-.024,w*.172,.057,d*.706,steel)
        B(x,1.029,-.024,w*.162,.029,d*.647,[0xbd6420,0xecbb63,0x8a5f28,0x699637,0xa65b24][j+2])
        for(let a=0;a<8;a++)oval(x+(r()-.5)*w*.11,1.058,-.022+(r()-.5)*d*.443,.062,.043,.04,[0xe0a34b,0x857440,0xbd5827][(a+j+3)%3])
     }
     B(0,1.231,d*.434,w-.039,.556,.016,glass,0,-.191)
     B(0,1.492,d*.385,w-.031,.057,.212,steel)
     for(let s of S)B(s*w*.486,1.235,d*.44,.023,.569,.037,gray,0,-.191)
     art('dishes',0,.661,d*.5+.003,2.455,.372,0,light)
   }
   function ovens(w,d){
     B(0,1.046,0,w-.047,2.093,d-.063,steel)
     for(let i=-1;i<=1;i++){
        const x=i*w*.32
        B(x,1.276,d*.475,w*.289,1.394,.049,0x1c2124)
        for(let j=0;j<5;j++){
           const y=.688+j*.246
           B(x,y,d*.51,w*.286,.029,.111,steel)
           for(let l=-2;l<=2;l++)oval(x+l*w*.052,y+.086,d*.507,.102,.046,.071,j%2?0xde953e:0xbe7825)
        }
        B(x,1.216,d*.569,w*.286,1.391,.023,glass)
        B(x+.571,1.362,d*.613,.031,.464,.049,steel)
     }
     art('bakery',0,2.332,d*.498,w-.073,.487,0,light)
   }
   function buns(w,d){
     B(0,.456,0,w-.036,.844,d-.036,0x9e5332)
     for(let j=0;j<3;j++){
        const y=.872+j*.224,D=d*(.67-j*.114)
        B(0,y,-.014,w,.043,D,steel)
        for(let b=0;b<4;b++){
           const x=(b-1.5)*w*.238
           B(x,y+.026,-.015,w*.228,.031,D-.035,cream)
           for(let a=-2;a<=2;a++){
              const u=x+a*w*.041,z=(b%2?.051:-.012)
              if((b+j)%3===1){
                 R(u,y+.047,z,u,y+.115,z,.061,0xd2933d,8)
                 R(u,y+.113,z,u,y+.12,z,.05,0xffdb49,8)
              }else{
                 oval(u,y+.087,z,.075,.057,.071,(j+b)%2?0xe2ad55:0xe7c489)
                 if(!low)oval(u,y+.128,z,.036,.008,.026,0x814019)
              }
           }
        }
     }
     B(0,1.236,.336,w-.042,.773,.026,glass,0,-.281)
     B(0,1.593,.017,w,.03,.457,glass)
     B(0,1.576,.221,w,.029,.074,steel)
     for(let s of S)B(w*.492*s,1.247,.336,.029,.783,.025,gray,0,-.281)
     art('aisle13',0,.568,d*.5,.922,.334,0,light)
   }
   function diner(i){
     B(0,.777,0,1.521,.077,.721,0xbd6c43)
     B(0,.822,0,1.493,.024,.686,cream)
     R(0,.038,0,0,.741,0,.048,slate)
     B(0,.021,0,.592,.041,.482,iron)
     for(let s of S)for(let a of S){
       const x=.4*s,z=.663*a
       B(x,.452,z,.406,.077,.431,0xa62c1c)
       B(x,.676,z+.203*a,.414,.447,.052,0x7c3321)
       for(let u of S)for(let t of S)B(x+.154*u,.234,z+.161*t,.031,.468,.031,gray)
       const v=.189*a
       R(x,.828,v,x,.892,v,.087,cream,8)
       R(x,.885,v,x,.938,v,.119,cream,9)
       R(x,.931,v,x,.947,v,.099,0xb27442,8)
       if(!low){
          for(let t of S)R(x+.146*s+.009*t,.837,v-.114,x+.146*s+.009*t,.847,v+.128,.005,bronze,4)
          R(x-.163*s,.835,v,x-.163*s,.956,v,.044,cream,7)
       }
       if((a<0&&i===1||a>0&&i===2)&&s===1||s===-1&&i===0)actor(x,z-.024*a,a>0?PI:0,'diner',.481)
     }
     B(0,.951,0,.161,.23,.114,0xb6603c)
     B(0,1.084,0,.094,.041,.061,cream)
   }
   function service(w,d){
     B(0,1.318,0,w,2.657,d-.122,0xb57c5c)
     B(0,.979,d*.457,w-.058,.068,.311,steel)
     B(.043,1.481,d*.418,w*.637,.904,.038,0x31251b)
     B(.046,1.869,d*.459,w*.632,.074,.137,m.lamp)
     art('bakery',0,2.234,d*.447,w*.724,.568,0,light)
     for(let i=-4;i<=4;i++){
       const x=i*.461
       R(x,1.021,.415,x,1.141+(i%3)*.023,.415,.126,cream,9)
     }
     for(let t of S)art('aisle13',t*w*.404,1.523,d*.45,1.037,.349)
   }
   function gifts(w,d){
     // A display of red cartons, jars and knotted hanging ornaments.
     B(0,.387,0,w-.037,.777,d-.042,0xa72018)
     for(let j=0;j<3;j++){
        const D=d*(.958-.313*j),y=.819+.287*j
        B(0,y,0,w-.079,.068,D,steel)
        for(let i=0;i<9;i++){
           const x=(i-4)*(w-.091)/9
           B(x,y+.156,0,w*.104,.284,D*.872,[red,orange,jade,gilt][(i+j)%4])
           for(let t of S)art('packs'+((i+j)%6),x,y+.169,t*D*.441,w*.102,.283,t>0?0:PI)
        }
     }
     for(let i=0;i<10;i++){
       const x=(i-4.5)*w/10,red=i%2?0xb11e12:0xc22a17
       R(x,2.024,.114,x,2.675,.114,.007,red,5)
       B(x,2.141,.114,.259,.259,.039,red,0,0,.7854)
       B(x,2.138,.114,.169,.169,.045,gilt,0,0,.7854)
       R(x,1.842,.114,x,2.043,.114,.024,red,5)
       R(x,1.989,.114,x,2.009,.114,.033,gilt,5)
     }
   }
   function produce(w,d){
     B(0,.459,0,w-.041,.963,d-.041,0x7b572d)
     for(let i of S)for(let j=-1;j<=1;j++){
        const x=i*w*.236,z=j*d*.303
        B(x,.994,z,w*.446,.128,d*.281,[sand,jade,rust][j+1])
        for(let a=-1;a<=1;a++)for(let t=-1;t<=1;t++){
           const X=x+a*w*.127,Z=z+t*d*.072
           oval(X,1.094+.05*(a===0),Z,.084,.083,.079,[0xf09e28,0x80af42,0xc72d18][j+1])
        }
        if(j===1)card(80+(i===1),x,1.19,z+.161,.311,.154)
     }
   }
   function seafood(w,d){
     B(0,.498,0,w-.073,.973,d-.038,blue)
     B(0,.927,0,w,.138,d,steel)
     const n=5
     for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*w/n
       G(x,0,0,0,()=>{
          B(0,1.104,.029,w/n-.052,.162,d*.813,0xe0dbcb,0,.154)
          for(let j=-2;j<=2;j++){
             const u=j*w/n*.176,y=1.23+.041*r()
             if(i%2){
               oval(u,y,.121,.087,.041,.096,0xb95634)
               for(let t of S){
                  R(u+t*.053,y,.173,u+t*.112,y,.259,.012,0xd36c3d,5)
                  oval(u+t*.092,y,.276,.026,.019,.066,0xba5728)
               }
             }else{
               oval(u,y,.013,.083,.077,.286,0x799096)
               oval(u,y-.017,-.266,.073,.023,.094,0x48687c)
               oval(u+.038,y+.019,.208,.017,.017,.018,iron)
               R(u-.026,y+.041,.209,u-.031,y+.054,-.221,.017,bone,5)
             }
             if(!low)for(let a=0;a<3;a++)oval(u+.087,y-.071,r()*.692-.414,.062,.051,.083,0xd9e8df)
          }
          B(.161,1.394,-.279,.237,.126,.036,steel)
          card(80+i%4,.161,1.398,-.255,.221,.122)
       })
     }
     B(0,1.231,d*.467,w-.074,.527,.032,glass)
     B(0,1.503,d*.469,w-.081,.032,.074,steel)
     art('aisle12',0,.678,d*.5+.016,1.657,.413,0,light)
   }
   function tanks(w,d){
      B(0,1.047,0,w,2.113,d*.576,0x205864)
      for(let y of [.814,1.491]){
         B(0,y,.391,w-.073,.589,.243,glass)
         B(0,y-.339,.413,w,.083,.369,steel)
         for(let i=-1;i<=1;i++){
           const x=i*w*.321
           B(x+w*.158,y,.528,.034,.687,.079,steel)
           B(x,y+.286,.42,w*.281,.029,.131,m.lamp)
           for(let j=0;j<4;j++){
              oval(x+(r()-.5)*.581,y-.217,.39,.152,.076,.056,0x774823)
              if(!low)for(let q=0;q<4;q++)oval(x+.287+(r()-.5)*.063,y+r()*.498-.233,.372,.01,.011,.009,0x8eb8b3)
           }
         }
      }
   }
   function fixture(item){
      const [type,x,z,w,d,a,i]=item,side=abs(a)>.78
      const build={duck:roast,kitchen:backline,butcher,gifts,till:register,stack:basket,gondola,fridge,
         departments,cooler:cabinet,crate:produce,oven:ovens,bakery:buns,wall:(w,d)=>B(0,.487,0,w,.835,d,0x803820),
         pantry:service,table:()=>diner(i),fresh:produce,fish:seafood,tank:tanks}[type]
      G(x,0,z,a,()=>{
         const W=side?d:w,D=side?w:d
         build(W,D,i)
         shade(0,0,W*1.407+.471,D*1.419+.471)
      })
   }
   function interiors(){
     if(sun){
        for(let t of S){
           // Recessed prints and the low stained timber chair rail run
           // continuously past the two banks of tables.
           G(t*(E-.164),0,-8.578,-t*H,()=>{
              B(0,.529,.026,5.954,1.053,.048,0x6b392b)
              B(0,1.042,.063,6.051,.079,.081,0xb28054)
              for(let i=-6;i<=6;i++)B(i*.436,.598,.056,.037,.768,.031,0x97674a)
              B(0,1.672,.052,3.432,1.131,.089,0x562c20)
              B(0,1.676,.101,3.326,1.038,.039,gilt)
              art('hills',0,1.678,.127,3.256,.982)
              for(let a of S){
                 const x=2.246*a
                 B(x,1.712,.039,.3,.74,.097,iron)
                 B(x,1.724,.098,.246,.63,.081,m.lamp)
                 for(let j of [-1,0,1])B(x,1.723+j*.225,.151,.264,.021,.025,bronze)
              }
           })
        }
        art('clock',2.741,2.16,-11.843,.493,.493)
        art('clock',-3.469,2.342,-5.937,.419,.419,H)
        // Stainless pass, warming rack, wok lids and ladle hooks.
        for(let i=0;i<5;i++){
           const x=(i-2)*.809
           B(x,1.323,-11.873,.649,.538,.095,0x62594c)
           B(x,1.599,-11.847,.684,.071,.192,steel)
           for(let t of S){
              R(x+.145*t,1.622,-11.832,x+.145*t,1.727,-11.832,.119,bronze,9)
              R(x+.145*t,1.728,-11.832,x+.145*t,1.763,-11.832,.123,bone,9)
           }
           if(i!==4){
              R(x-.246,1.83,-11.717,x-.246,1.48,-11.731,.012,steel,6)
              oval(x-.246,1.428,-11.71,.061,.069,.048,silver)
           }
        }
        for(let j of S)B(2.03*j,1.422,-11.839,.06,.866,.163,steel)
     }else if(win){
        for(let x of [-3.309,-7.59]){
           B(3.532,2.012,x,.092,1.008,1.849,gilt)
           art('catch',3.48,2.012,x,1.799,.958,-H,light)
        }
        art('clock',3.512,1.943,-5.406,.466,.466,-H)
     }else{
        art('service',u-gap*.5-.195,1.632,.209,.256,.339,0,light)
        art('clock',-5.819,2.694,-.251,.353,.353,PI)
        for(let x of [-5.198,5.198]){
           B(x,2.191,-7.293,.039,.583,.042,steel)
           art('price',x,2.197,-7.228,.397,.326,0,light)
        }
     }
   }
   function staff(){
     if(kam){
        actor(-5.613,-1.906,H)
        actor(-6.113,-4.55,.45)
        actor(3.97,-10.317,-H,'browse')
        actor(-1.244,-17.824,H,'browse')
        actor(-4.525,-6.279,-2.743,'browse')
        actor(1.273,-21.035,-H,'browse')
     }else if(sun){
        actor(2.479,-2.415,-H)
        actor(-2.057,-1.424,H)
        actor(-2.166,-3.382,H)
     }else{
        actor(-2.198,-1.485,-H)
        actor(1.816,-5.154,H,'browse')
     }
   }
   G(g.x,dy,g.z,g.angle,()=>phase(k,shell,front,interiors,
      ...fixtures.map(item=>function inventory(){fixture(item)}),staff))
 }
 phase(k,...(near?[function marketArt(){drawMarket(k)}]:[]),
    ...lots.map(lot=>function streetwall(){building(...lot)}),rooftop,
    ...(!far?[...stores.values()].filter(s=>s.g).map(s=>function market(){near?shops(s):distantMarket(s)}):[]))
}
const lm=window.Landmarks||={}
lm.canal={label:'Canal Street',bins:ids,ignoreBins:ids,combine:true,phased:true,phaseMid:true,north:32.6,h:42.2,init,
 walk(u,v){return lookup(u,v,true)},block(u,v){return lookup(u,v,false)},build}
})()
