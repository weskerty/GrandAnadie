'use strict'
// Union Square Greenmarket. Seasonal composite of the Saturday layout,
// using the GrowNYC producer map and two public elevated photographs.
// The park retains the paving. This module owns stands, trucks, tables,
// staffed positions and a small, optional walk-up shopping activity.
;(()=>{
const L=window.Landmarks||={},S=[-1,1]
const {PI:pi,min,max,abs,hypot,sqrt,round,floor,sin,cos,atan2}=Math,half=pi/2
const F=.035,supplies=new WeakMap(),groups=new WeakMap(),visits=new WeakMap()
const metal=0xb8b4a9,dark=0x202327,oak=0xb78957,ply=0x94704a,steel=0x61635f,
      cream=0xf3efe0,paper=0xfff8e7,bark=0x533b2d,coal=0x363735,red=0xb23028,
      green=0x255446,slate=0x344c55,gold=0xeeb736,iron=0x46504a,linen=0xefe0b6
const phase=(k,...fns)=>{if(k.phases)k.phases(...fns);else for(let f of fns)f()}
const column=['Produce','Flowers','Bakery','Pantry']
// [display name, headline price (illustrative only), item, category,
//  colour family, container] for every individual agricultural display.
const goods={
  apple:['Apples','$3 / lb','Apple',0,[0x991e1f,0xbd3533,0xdab93f,0x9ba329,0x981624,0xcf6a32],'fruit'],
  pear:['Pears','$4 / lb','Pear',0,[0xb8ae42,0xc8aa4a,0xa1a739,0x9fac44],'fruit'],
  tomato:['Tomatoes','$5 / lb','Tomato',0,[0xe9481e,0xdb3b1a,0x812618,0xf69011,0x9a201c,0xffb421],'fruit'],
  radish:['Radishes','$3 / bunch','Radishes',0,[0xba123c,0xde2335,0xd24c60,0x972766],'roots'],
  carrot:['Carrots','$4 / bunch','Carrots',0,[0xf0771d,0xf58917,0xe1610a,0xf0aa23],'roots'],
  greens:['Chard','$4 / bunch','Chard',0,[0x387533,0x668c39,0x79a039,0x498439],'roots'],
  kale:['Kale','$4 / bunch','Kale',0,[0x30503a,0x456642,0x679334,0x43804a],'roots'],
  mushroom:['Mushrooms','$6 / box','Mushrooms',0,[0xd3bba4,0xe8dac5,0x875d43,0xc99760],'caps'],
  wheat:['Sprouts','$5 / box','Sprouts',0,[0x6daf38,0x89b72d,0x578a27,0x89ba30],'herbs'],
  herb:['Fresh herbs','$3 / bunch','Herbs',0,[0x67962b,0x598d35,0x8c9932,0x34774d],'herbs'],
  rose:['Roses','$4 / stem','Rose',1,[0xd62d4d,0xfaf1cf,0xf1a98a,0xe3303e,0xe7cb3e,0xec8358],'flowers'],
  lavender:['Lavender','$8 / bunch','Lavender',1,[0xa7a3cc,0x8872ba,0x6d69a7,0x725ab0],'flowers'],
  flower:['Bouquets','$9 / bunch','Bouquet',1,[0xffd62d,0xe75771,0x8d69b1,0xfff9e5,0xc63841,0xff9637],'flowers'],
  stalk:['Sunflowers','$3 / stem','Sunflower',1,[0xffce18,0xe99d15,0xe3b824,0xf6c24a],'flowers'],
  bread:['Sourdough','$7 / loaf','Sourdough',2,[0xbd702c,0x985220,0xbf7a35,0xdba460],'bread'],
  baton:['Baguettes','$4 each','Baguette',2,[0xc48a42,0xa96b34,0xe1a654,0xbc6b23],'bread'],
  pastry:['Cider donuts','$2 each','Cider donut',2,[0xc48241,0xa56523,0xba6b1e,0xc99055],'bread'],
  twist:['Pretzels','$3 each','Pretzel',2,[0xa44c18,0x964e24,0xb56618,0xb46c21],'bread'],
  jam:['Preserves','$8 / jar','Preserves',3,[0x761f1f,0x59253a,0xad452a,0x9d2219],'jar'],
  kimchi:['Kimchi','$9 / jar','Kimchi',3,[0x9d3017,0xd64f21,0xb54315,0xc93f21],'jar'],
  honey:['Raw honey','$9 / jar','Honey',3,[0xbb5c07,0xe39505,0xb45d0a,0xb2750a],'jar'],
  maple:['Maple syrup','$12 each','Maple syrup',3,[0x783415,0xa04117,0xbc5912,0x6f2e14],'bottle'],
  sauce:['Tomato sauce','$8 / jar','Tomato sauce',3,[0x942d20,0x9e2c17,0xc3361b,0xb4321c],'jar'],
  cider:['Apple cider','$6 / quart','Cider',3,[0xd87e17,0xb66615,0xe7961d,0xbd811a],'bottle'],
  cheese:['Farm cheese','$8 / wedge','Cheese',3,[0xffdd8b,0xd4a154,0xf3eac7,0xfed060],'wheel'],
  milk:['Dairy','$6 each','Milk',3,[0xf9efda,0xe8dbc0,0xece2c9,0xdcd4bb],'bottle'],
  eggs:['Farm eggs','$8 / dozen','Eggs',3,[0xb8865a,0xe9d4b3,0xb47c43,0xf7f2d6],'caps'],
  meat:['Pasture raised','See board','',-1,[0xe8dccc,0xa14949,0xbf5a5a,0x933f36],'cooler'],
  fish:['Fresh fish','See board','',-1,[0x819494,0x96a1a4,0x637376,0x9a9c94],'cooler'],
  poultry:['Poultry','See board','',-1,[0xe4bca6,0xe3ddca,0xb84435,0xe1c4b8],'cooler'],
  wine:['Wine','See board','',-1,[0x3b4b19,0x3b3040,0x697043,0x392325],'bottle'],
  spirit:['Distillery','Small batch','',-1,[0x944a14,0xd07e20,0x75765a,0x66442b],'bottle'],
  yarn:['Wool','$14 / skein','',-1,[0x903d2b,0xc0a27c,0xd7c7ab,0x79756c,0x745065,0x23283b],'yarn'],
  info:['Information','Ask us','',-1,[0xf6f2ea,0x6e8c43,0xdcedb7,0xe3e2db],'leaflet']
}
const ids=Object.keys(goods),farms=[],bays=[],trucks=[],jobs=[],tables=[]
const at=(b,u=0,v=0)=>[b.x+b.c*u+b.s*v,b.z-b.s*u+b.c*v]
const pose=(x,z,yaw)=>({x,z,yaw,c:cos(yaw),s:sin(yaw)})
// Each contiguous run leaves a full break at stairs, gates and wayfinding.
// Counts are tent modules, not aisles or guessed copies of neighbouring farms.
function strip(a,edge,lo,hi,...list){
   const n=list.reduce((r,[,,count])=>r+(count||1),0),dx=(hi-lo)/n
   const loc=u=>abs(sin(a))>.5?pose(edge,u,a):pose(u,edge,a)
   let pos=lo
   for(let [name,crop,count=1,canopy,staffed] of list){
      const id=farms.length,category=crop.split(' '),main=category[0]
      const p={...loc(pos+count*dx*.5),name,crop:category,main,cat:goods[main][3],id,w:dx*count-.104,canopy}
      farms.push(p)
      for(let j=0;j<count;j++){
         const q={...loc(pos+dx*(j+.5)),p,w:dx-.081,j,id:bays.length,
            crop:category[j%category.length],primary:j===floor((count-1)*.5)}
         bays.push(q)
         if(q.primary){
            if(q.crop!==main){bays[bays.length-1-j].crop=q.crop;q.crop=main}
            p.counter=q
            if(staffed??(count>2||main==='info'||id%10===1||id%3===0&&count===2)){
               let [x,z]=at(q,-.326,-.081)
               jobs.push({x,z,y:F,yaw:a,role:'market'})
            }
         }
      }
      pos+=count*dx
   }
}
strip(half,-57.813,-106.684,-78.807,
  ['Tweefontein','herb'],["Gail’s","bread pastry"],['Berkshire Berries','jam honey'],
  ['Hawthorne Valley','apple cheese kale',3],['Catskill Merino','yarn'],['Grandpa Farm','carrot radish greens',2,0x385043])
strip(half,-57.815,-75.638,-54.643,
  ['Walnut Hill','meat'],['Orange County','spirit'],['Knead Love Bakery','bread pastry',1,0xe4acaf],
  ['Roaming Acres','meat'],['Lucky Dog','greens carrot',2],['Union Square Grassman','wheat'])
strip(half,-57.817,-51.687,-38.979,
  ['Lost Bread Co.','baton bread',2,0xe4d7b7],['Violet Hill','eggs poultry'],['Windfall','herb greens'])
strip(half,-57.816,-36.138,-16.283,
  ['City Saucery','sauce',1,0xa4382e],['Kimchee Harvest','kimchi'],['Furnace Creek','herb'],
  ['Deep Mountain Maple','maple',1,0x304637],['Our Daily Bread','bread baton',2])
strip(half,-57.814,-13.713,3.822,
  ['Millbrook','wine'],['Francesca’s Bakery','pastry bread',2],['Eckerton Hill','tomato',2,0x762b2e])
strip(half,-57.821,7.279,33.845,
  ['Lynnhaven','cheese milk',2],['Chateau Renaissance','wine'],['American Pride','fish',2,0x254974],
  ['Lucky Dog Farm','carrot greens kale',3])
strip(-half,-46.375,-89.928,-76.927,
  ['Rose Meadow','rose',2],['Union Square Pretzel Co.','twist'],['Lavender by the Bay','lavender',1,0x675688])
strip(-half,-46.412,-72.088,-63.071,
  ['Rosehaven Alpacas','yarn'],['Breezy Hill Orchard','cider apple pastry',2,0xc1bba1])
strip(-half,-46.473,-57.679,-44.17,
  ['Knoll Krest','eggs'],['Rooted Family Farm','carrot radish',2],['Tonjes','milk cheese'])
strip(-half,-46.473,-42.179,-30.973,
  ['Off the Wheat','pastry'],['Andrew’s Honey','honey',1,0xf1bc3e,true],['East Hollow Cider','cider'])
strip(-half,-46.677,-25.431,-8.734,
  ['Gorzynski','kale greens',2],['Market information','info',1,0x315943],
  ['Beth’s Farm Kitchen','jam'],['Locust Grove','apple pear'])
strip(-half,-46.663,2.238,14.962,
  ['Mushroom Queens','mushroom',1,0x333335],['Valley Shepherd','cheese milk'],['Bread Alone','bread baton',2])
strip(-half,-46.669,17.793,29.868,
  ['Luna Family Farm','flower stalk rose flower',4])
strip(0,-100.159,-47.613,-21.091,
  ['Caradonna Farms','apple pear apple',3,0x31533f],['Bulich Mushroom Co.','mushroom'],
  ['Hudson Valley Organic','radish carrot greens',3],['Ardith Mae','cheese'])
strip(0,-100.179,-18.732,1.193,
  ['Oak Grove','tomato greens',2],['Tremblay','honey maple'],['Seatuck','fish'],['Hudson Valley Duck','poultry'],['Shushan Valley','tomato'])
strip(0,-100.174,3.364,36.337,
  ['Migliorelli Farm','apple carrot radish pear',4,0xd6b23b],['The River Garden','flower stalk',2],
  ['Cato Corner','cheese'],['Terhune Orchards','apple cider pastry',3,0x344833])
strip(pi,-88.113,-37.547,-18.872,
  ['Lani’s Farm','greens radish eggs',3],['Ox Hollow','meat'],['Riverine Ranch','cheese milk',2])
strip(pi,-88.127,-15.977,12.947,
  ['Norwich Meadows','radish greens carrot kale',4,0xd0d5ce],['Quarton','apple pear',2],['Fantastic Gardens','flower herb stalk',3])
strip(pi,-88.122,15.165,34.734,
  ['Phillips','apple pear',2],['Big Yellow Sun','kale tomato'],['Quattro’s','poultry eggs'],['Van Houten','greens carrot',2,0x486849])
strip(-half,42.126,-97.773,-84.967,
  ['Hillrock','spirit'],['Stokes Farm','carrot herb',2],['James Durr','flower'])
strip(0,-100.547,-54.681,-51.087,['Union Square • Greenmarket','info',1,0x265844])
for(let x of [-42.473,-27.53,-13.782,-2.497,11.184,30.422])trucks.push(pose(x,-104.216,x<0?-half:half))
for(let z of [-102.967,-93.195,-82.621,-72.586,-56.386,-44.625,-34.682,-20.391,-9.166,2.495,14.874,27.669]){
   trucks.push(pose(z< -50?-61.631:-61.443,z,z%5>0?pi:0))
}
tables.push(pose(-47.014,-3.241,-half),pose(25.672,-79.441,pi))

// Match only occupied counters, posts and stacks of crates. The aisles and
// vendor space behind the tables stay open up to the delivery vehicles.
const cells=new Map(),key=(x,z)=>floor(x/7)*256+floor(z/7)
function register(o,u,v,w,d,offer){
   const [x,z]=at(o,u,v)
   if(abs(o.s)>.5)[w,d]=[d,w]
   const r={x,z,w,d,offer}
   for(let i=floor((x-w)/7);i<=floor((x+w)/7);i++){
      for(let j=floor((z-d)/7);j<=floor((z+d)/7);j++){
         const id=i*256+j
         if(!cells.has(id))cells.set(id,{solids:[],offers:[]})
         const cell=cells.get(id)
         if(offer)cell.offers.push(r)
         else cell.solids.push(r)
      }
   }
}
for(let t of tables){
   register(t,0,0,1.149,.936)
   register(t,0,0,2.327,2.096,t)
}
for(let q of bays){
   register(q,0,.863,q.w*.5-.047,.562)
   if(q.primary&&q.p.cat>=0)register(q,0,1.439,.286,.242)
   register(q,0,2.036,q.w*.5-.029,.972,q)
   register(q,q.w*.281,-.937,.477,.471)
   for(let i of S)register(q,i*(q.w*.5-.102),-1.211,.177,.177)
}
for(let t of trucks)register(t,0,0,1.142,2.946)
function block(x,z,eye){
   if(x< -64||x>45||z>35||z< -110||eye>4.232)return false
   const cell=cells.get(key(x,z))
   if(cell)for(let {x:a,z:b,w,d} of cell.solids)if(abs(a-x)<w&&abs(b-z)<d)return true
   return false
}
function basket(k){
   let s=visits.get(k.shared)
   if(!s){
      s={version:0,items:[null,null,null,null],count:0,menu:null,current:null,table:null}
      s.menu={label:'',trigger:()=>{
         const q=s.current
         if(!q)return
         let p=q.p
         if(!p||p.cat<0){
            if(s.table){
               s.table=null;s.count=0
               s.items.fill(null)
            }else if(!p&&s.count===4)s.table=q
            else return
         }else if(s.table)return
         else if(s.items[p.cat]===p){
            s.items[p.cat]=null;s.count--
         }else{
            if(!s.items[p.cat])s.count++
            s.items[p.cat]=p
         }
         s.version++
      }}
      visits.set(k.shared,s)
   }
   return s
}
function stop(k,x,z,eye){
   if(x< -84||x>43||z< -1856||z> -1692)return null
   if(window.UnionPavilion&&z< -1814&&z> -1825){
      const game=window.UnionPavilion.stop(k,x,z,eye)
      if(game)return game
   }
   let s=basket(k)
   if(!s.site)s.site=k.world?.marks?.places?.find(o=>o.name==='unionMarket')
   if(!s.site||abs(eye-s.site.Y-F-1.655)>.38)return null
   ;[x,z]=s.site.toLocal(x,z)
   const cell=cells.get(key(x,z))
   if(!cell){s.current=null;return null}
   let best,distance=Infinity
   for(let r of cell.offers){
      const dx=abs(x-r.x),dz=abs(z-r.z),d=dx*dx+dz*dz
      if(dx<r.w&&dz<r.d&&d<distance){best=r.offer;distance=d}
   }
   if(!best){s.current=null;return null}
   if(s.current===best&&s.lastVersion===s.version)return s.menu
   s.current=best;s.lastVersion=s.version
   const p=best.p,b=s.menu,count=s.count+' / 4'
   if(s.table){
      b.label=p?'Clear picnic here':'Pack up picnic'
      if(p&&p.main!=='info'){s.current=null;return null}
   }else if(!p||p.cat<0){
      if(p&&p.main!=='info'){s.current=null;return null}
      if(s.count===4)b.label=p?'Find a picnic table':'Set out picnic'
      else b.label='Basket • '+column.filter((_,i)=>!s.items[i]).join(' + ')
   }else{
      const a=s.items[p.cat],what=goods[p.main][2]
      b.label=(a===p?'Return ':a?'Swap for ':'Take ')+what.toLowerCase()+'  ·  '+count
      if(s.count===4&&a===p)b.label+='  ·  Picnic by fountain'
   }
   return b
}
function attach(site){
   if(!site||site.jobs===jobs)return
   window.UnionStalls=[]
   if(site.marketWalls)site.walls=site.walls.filter(w=>!site.marketWalls.includes(w))
   site.jobs=jobs
   site.exteriorVendors=[...(site.exteriorVendors||[]),...sellers]
}

// A single small sheet for hand-painted boards, clothes-line prices and
// the market pennants. No source photographs, lettering or logos embedded.
const extra=['picnic','a','b']
const tiles=new Map()
for(let id=0;id<farms.length+extra.length;id++){
   tiles.set(farms[id]||extra[id-farms.length],[id%4*512,floor(id/4)*84,512,84])
}
ids.forEach((id,j)=>tiles.set(id,[j%12*170,1596+floor(j/12)*112,170,112]))
const slogans=['LOCAL HONEY','FRESH CUT','FROM THE FARM','HUDSON VALLEY','MARKET FRESH']
slogans.forEach((id,j)=>tiles.set(id,[j*408,1941,408,105]))

// Hand lettering shares the producers' canvas. Slimmer bands on ten
// farm signs make room for the smaller cards used on slats below them.
const cultivars=[
 ['Cortland','sweet · tart',0xa81b1d],['Mutsu','crisp & juicy',0xb8be46],
 ['Fuji','sweet',0xbd4d28],['Gala','snacking',0xda682f],
 ['Winesap','very tart',0x8f1825],['Honeycrisp','extra crisp',0xcb4720],
 ['Bartlett','ripe',0xb1ae40],['Bosc','baking',0xb58140],
 ['Anjou','sweet',0x8caa41]
]
const signBands=['Caradonna Farms','The River Garden','Cato Corner','Terhune Orchards',
   'Migliorelli Farm','Phillips','Quarton','Hawthorne Valley','Breezy Hill Orchard','Locust Grove']
const tags=new Map()
for(let [i,name] of signBands.entries()){
   const farm=farms.find(p=>p.name===name)
   const [x,y]=tiles.get(farm)
   tiles.set(farm,[x,y,376,84])
   const tag=i===9?'cut':cultivars[i][0]
   tiles.set(tag,[x+376,y,136,84]);tags.set(tag,i)
}
// The information tent has no item price. Its price cell and two
// formerly empty cells complete the row at the right of the stock sheet.
for(let [i,id] of ['stems','ripe','board'].entries()){
   tiles.set(id,[1530+i*170,1820,170,112]);tags.set(id,10+i)
}
function counterCard(c,i,w,h){
   const card=i===1||i===4||i===5||i===7||i>8
   const chalk=card?'#fcf5d8':'#2b221c'
   const chalkboard=i===9?'#753749':i===10?'#305445':i===12?'#35443c':'#222923'
   c.fillStyle=card?chalkboard:i===3?'#ebd5a2':'#c29660';c.fillRect(0,0,w,h)
   c.strokeStyle=card?'#eee5c777':'#92714c';c.lineWidth=1.1
   if(card)c.strokeRect(6,6,w-12,h-12)
   else for(let y=0;y<h;y+=6){
      c.beginPath();c.moveTo(0,y);c.lineTo(w,y+1.37);c.stroke()
   }
   const lines=i<9?cultivars[i]:[
      ['Bouquets','$9 • mixed'],['Sunflowers','$3 a stem'],['Orchard','$3 / lb'],['Farmstead','cheese • $8']
   ][i-9]
   c.save();c.translate(w*.5,h*.5);c.rotate(.037*sin(i*5))
   c.fillStyle=chalk;c.font='bold italic '+(h>90?25:22)+'px "Comic Sans MS", cursive'
   c.fillText(lines[0],0,-h*.154,w-24)
   c.fillStyle=card?'#ffc864':'#372711'
   c.font='bold '+(h>90?22:15)+'px Georgia';c.fillText(lines[1],0,h*.181,w-22)
   c.restore()
}
function farmBanner(c,p,w,h){
   const river=p.name==='The River Garden',dairy=p.name==='Cato Corner'
   const redInk=p.name==='Caradonna Farms'||p.name==='Quarton'
   const dark=river||p.name==='Terhune Orchards'||p.name==='Phillips'
   const ink=dairy?'#123f48':dark?'#fff2bb':redInk?'#85282a':'#1e4b34'
   c.fillStyle=dairy?'#f2b847':river?'#235846':dark?'#324d30':redInk?'#f6e5c7':'#e5dcb1'
   c.fillRect(0,0,w,h)
   c.strokeStyle=ink;c.lineWidth=2.1;c.strokeRect(7,6,w-14,h-12)
   c.font=(river?'italic bold 31px Georgia':dairy?'bold 32px Arial':'bold 30px Georgia')
   c.fillStyle=ink;c.fillText(dairy?'CATO CORNER FARM':p.name,w/2,33,w-115)
   c.font='bold 13px Arial'
   c.fillText(river?'FRESH  •  DRIED  •  CUT FLOWERS':dairy?'FARMSTEAD CHEESE   /   CONNECTICUT':'FARM  FRESH   •   NEW YORK',w/2,58,w-107)
   for(let x of [33,w-33]){
      c.save();c.translate(x,42)
      const oval=(x,y,w,h,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
      if(river){
         for(let i=0;i<12;i++){
            c.rotate(pi/6);oval(0,11.5,3.67,9.1,i%3?'#f2be41':'#e78912',.126)
         }
         oval(0,0,8,8,'#6d3622')
      }else if(dairy){
         oval(0,0,17,17,ink);oval(0,-5,15,13,'#fff3cf')
         oval(0,-5,9,7,ink);oval(0,-5,7,5,'#fff3cf')
      }else{
         oval(-5,4,10,15,'#bc311c',-.211);oval(5,4,10,14,'#be3e21',.328)
         oval(0,-9,1.58,7,'#65342d',-.163);oval(6,-14,8,3.96,dark?'#b8c766':'#538542',-.422)
      }
      c.restore()
   }
}
// The two sellers use the existing animated register reach. Their dry
// working areas are clear from 0.37 to 0.67 m in front of each apron.
const counters=[
   {farm:'The River Garden',bay:1,x:-.201,z:.005,apron:'canvas',counter:.986,reach:.382},
   {farm:'Cato Corner',bay:0,x:.172,z:.021,apron:'forest',counter:1.038,reach:.378}
]
const sellers=counters.map(o=>{
   const q=bays.find(b=>b.p.name===o.farm&&b.j===o.bay)
   q.service=o
   const [x,z]=at(q,o.x,o.z)
   return {x,z,y:F,yaw:q.yaw,apron:o.apron,counter:o.counter,reach:o.reach}
})
function marketSurface(a,q){
   const {B,box,pieces}=a
   const {x,z,counter:h,reach}=q.service,u=z+reach+.226
   B(x,(.779+h)*.5,u,.813,h-.827,.462,ply)
   B(x,h-.014,u,.867,.028,.484,0xb28b61)
   pieces(q,13.425,()=>{
      box(x,h+.0035,u,.811,.006,.442,paper,CLOTH)
      for(let j=0;j<3;j++)box(x+.191-j*.09,h+.01,u+.136,.066,.006,.129,linen,CLOTH,.06*j)
      box(x-.157,h+.014,u+.144,.162,.016,.012,bark,WOOD,.066)
   })
}

// Thirteen creased petals share one instanced draw instead of thirteen
// independently transformed solids. The centre disk remains separate.
function corolla(T,eco){
   const xyz=[],uv=[],ix=[],n=eco?9:13
   for(let i=0;i<n;i++){
      const a=pi*2*i/n,c=cos(a),s=sin(a),b=i*5
      const w=1.215/n,l=.464+.032*sin(i*5.651),t=.079+.062*cos(i*4.27)
      for(const [x,y,z] of [[.105,0,.017],[.337,-w,.042],[.329,0,-.042],[l,.019,t],[.332,w,.056]]){
         xyz.push(x*c-y*s,x*s+y*c,z);uv.push(.5+.489*y/w,x*2)
      }
      ix.push(b,b+1,b+2,b+2,b+1,b+3,b+2,b+3,b+4,b,b+2,b+4)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ix);g.computeVertexNormals()
   return g
}
// Dimpled, slightly lobed fruit, with the broad shoulder above the equator.
function pome(T,eco){
   const w=eco?6:8,h=4,g=new T.SphereGeometry(.5,w,h),p=g.attributes.position
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const ix=i+(w+1)*j,phase=cos(i*pi*10/w)
      const r=[1,1.067,1.008,.949,1][j]*(1+.026*phase)
      p.setXYZ(ix,p.getX(ix)*r,[.315,.404,.032,-.312,-.427][j]+(j===1||j===3?.016*phase:0),p.getZ(ix)*r)
   }
   g.computeVertexNormals()
   const a=g.attributes.normal,v=new T.Vector3(),s=v.clone()
   for(let j=1;j<h;j++){
      const m=(w+1)*j
      v.fromBufferAttribute(a,m).add(s.fromBufferAttribute(a,m+w)).normalize()
      a.setXYZ(m,v.x,v.y,v.z);a.setXYZ(m+w,v.x,v.y,v.z)
   }
   for(let i=0;i<=w;i++){
      a.setXYZ(i,0,1,0);a.setXYZ(i+(w+1)*h,0,-1,0)
   }
   return g
}
// Folded kraft paper opens towards the visitor. Separate peaks and
// troughs in its top edge break the otherwise regular line of sleeves.
function wrapBunch(a,x,y,z,r,h,seed,c){
   const p=[],col=[],uv=[],ix=[],color=new a.T.Color(c),n=12
   for(let i=0;i<=n;i++){
      const t=i*pi*2/n,u=sin(t),d=cos(t),w=.972+.097*cos(t*5+seed)
      for(let j=0;j<=1;j++){
         const k=j?r*w:r*.491,light=j?.924+.087*u:.677
         p.push(x+k*u,y+j*(h+.061*cos(t*3+seed)-.083*d),z+k*d)
         col.push(color.r*light,color.g*light,color.b*light)
         uv.push(i/n,j)
      }
      const b=2*i
      if(i)ix.push(b-2,b,b+1,b-2,b+1,b-1)
   }
   a.cloth(p,uv,col,ix)
}
function flowerHead(a,x,y,z,w,c,az,tilt,seed,blackEye){
   const {item,ball}=a
   const depth=w*.094,dx=sin(az)*cos(tilt),dy=-sin(tilt),dz=cos(az)*cos(tilt)
   item('petals',x,y,z,w,w,w,c,PETAL,az,tilt,seed*1.736)
   const rad=blackEye?.369:.283
   ball(x+dx*depth*.35,y+dy*depth*.35,z+dz*depth*.35,w*rad,w*rad,w*.203,
      blackEye?0x603118:0xea972b,blackEye?CRUST:WAX,az,tilt)
   if(blackEye&&!a.eco)ball(x+dx*depth,y+dy*depth,z+dz*depth,w*.259,w*.259,w*.118,0x432718,PILE,az,tilt)
}
function gardenCard(a,q,key,x,y,z,w,tilt,roll){
   const h=w*.62
   a.board(key,x,y,z,w,h,0,tilt,roll)
   a.pieces(q,18,()=>{
      a.box(x,y,z-.019,w+.019,h+.016,.022,bark,WOOD,0,tilt,roll)
      a.box(x,y+h*.49,z+tilt*h*.48,.021,.047,.036,metal,METAL,0,tilt,roll)
   })
}

function flowerStand(a,q){
   const {k,B,pieces,item,pill,ball,box,bar,eco}=a
   const r=k.rng(q.id*781+3521),sun=q.crop==='stalk'
   const zinc=0x869390,band=0xb8c2b6,navy=0x233943
   if(sun)marketSurface(a,q)
   B(0,.799,.844,2.769,.038,.899,0x6d442e)
   B(0,.719,1.313,2.744,.166,.063,0x553921)
   // Tiered florist's bench, cut stems in zinc and black florist pails.
   const pails=sun?[
      [-1.207,.626,.224,1],[-.843,.623,.172,1],[.79,.623,.018,1],[1.164,.671,.207,1],
      [-1.176,1.068,0,0],[-.818,1.018,0,1],[.645,1.082,0,0],[1.064,1.035,0,1]
   ]:[
      [-1.139,.596,.116,2],[-.701,.601,.16,3],[-.254,.595,.226,2],[.194,.607,.216,3],[.641,.599,.234,2],[1.121,.611,.148,3],
      [-1.012,1.019,.001,3],[-.563,1.028,.033,2],[-.081,1.077,.016,0],[.391,1.031,.009,2],[.926,1.029,.011,0]
   ]
   const palette=[[0xeda936,0xffe89b,0xe25523,0xe14d61,0xffcb44],
      [0xffbc05,0xeaa411,0xffcf1d,0xffac0a,0xe7b629],
      [0xd03c4e,0xf99393,0x8e4283,0xf8f5cd,0xf09b34],
      [0xad587b,0xe05755,0xce2930,0xffb042,0xefa15e]]
   const herbs=[0x3c6532,0x718b41,0x366443,0x506e2b,0x516e43,0x6f7f42]
   for(const [j,[x,z,base,kind]] of pails.entries()){
      const y=.818+base,w=sun?.317:.366,h=.241+.049*r()
      const flower=kind===1,wrap=kind>=2||!sun&&j===10,o=palette[kind]
      const bg=j%3===1?zinc:j%4===0?navy:0x3f4c46
      if(base>.012)B(x,.817+base*.5,z,w+.016,base,.337,j%2?ply:0x886141)
      if(wrap)wrapBunch(a,x,y+.092,z,w*.651,h+.089,j,j%3===0?0xe1d7bc:0xc59e70)
      pieces(q,32,()=>{
         item('tub',x,y+h*.5,z,w,h,w,bg,METAL)
         pill(x,y+h-.014,z,w+.015,.025,w+.015,j%3?band:iron,METAL)
         pill(x,y+h+.003,z,w*.92,.011,w*.92,0x20392e)
         if(base>.035)box(x,y-.046,z+.174,w+.018,.036,.026,oak,WOOD)
         if(!eco){
            box(x,y+.106,z+w*.457,.082,.061,.019,shade(cream,.75+r()*.19),CLOTH,0,0,.13)
            const u=w*.46
            for(const s of S)bar(x+s*u,y+h-.043,z,x+s*u*.511,y+.105,z+w*.476,.006,steel,METAL,true)
            bar(x-u*.527,y+.105,z+w*.476,x+u*.527,y+.105,z+w*.476,.011,bark,WOOD,true)
         }
         // Low, irregular envelope stays readable down the aisle.
         ball(x,y+h+.043,z,w*.92,.175,w*.914,herbs[(j+3)%6],LEAF)
         if(wrap)ball(x,y+h+.164,z,w*.86,.147,w*.906,herbs[j%6],LEAF)
      })
      const foot=y+h+.016,top=foot+(flower?.368:wrap?.318:.225)
      const swatch=shade(o[(j*3)%5],.988)
      pieces(q,23.118,()=>{
         const n=flower?5:7,trim=eco?1:0
         for(let i=0;i<n-trim;i++){
            const a0=i*2.39996+j*1.431,u=cos(a0),v=sin(a0)
            const rad=i===0?.037:(flower?.151:.157)+.052*r()
            const X=x+u*rad,Y=top+.076*r()-.111*v+(i===0?.077:-.037),Z=z+v*rad
            const c=shade(o[(i+j*3)%5],.903+r()*.146)
            const az=.263+u*.819,tilt=-.319-.241*r()+v*.254
            const d=flower?.193+.032*r():.102+.056*r()
            bar(x+.047*u,foot-.031,z+.047*v,X,Y,Z,flower?.0068:.0045,herbs[(j+i+1)%6],STEM,true)
            item('leaf',x+u*rad*.71,(foot+Y)*.5,z+v*rad*.72,.123,.219,.071,
               shade(herbs[(j+i)%6],.861+.231*r()),LEAF,half-a0,.464,u*.613)
            flowerHead(a,X,Y,Z,d,c,az,tilt,i+j,flower)
         }
      })
      pieces(q,11.59,()=>{
         for(let i=0;i<(eco?5:11);i++){
            const a0=j*1.742+i*2.4+.173*r(),u=cos(a0),v=sin(a0)
            const X=x+u*.185,Z=z+v*.201,Y=foot+.104-.058*v+(wrap?.124:0)
            item('leaf',X,Y,Z,.093+.027*r(),.239+.092*r(),.083,herbs[(j+i*5)%6],LEAF,
               half-a0,.734+.474*r(),u*.361)
            if(!flower&&i%3===0){
               const len=.031+.045*r()
               bar(X,Y,Z,X+u*.057,Y+len,Z+.041*v,.0038,0x669248,STEM,true)
               ball(X+u*.056,Y+len,Z+.041*v,.068,.064,.065,i===3?swatch:0xffebd0,PETAL,a0)
            }
         }
      })
   }
   // Wrap counter and a tied bunch lying on the roll. The blades and
   // twine are on the customer side, outside the florist's reaching arc.
   if(sun)pieces(q,17.609,()=>{
      const X=q.service.x,z=1.04
      item('tin',X,.894,z,.131,1.004,.131,0xc89c66,CLOTH,0,0,half)
      item('tin',X,.894,z,.089,1.022,.089,0x6b4327,WOOD,0,0,half)
      box(X,.835,z+.115,.931,.015,.251,0xd4b482,CLOTH)
      for(let i=0;i<7;i++){
         const v=(i-3)*.026
         bar(X-.334,.992,z+v,X+.316,1.025+v*.248,z+v*.38,.007,herbs[i%6],STEM,true)
         item('leaf',X-.126,.999,z+.037+v,.063,.193,.041,herbs[(i+1)%6],LEAF,0,.366,.917)
      }
      for(let i=-1;i<=1;i++)flowerHead(a,X-.284+.088*i,1.052-.028*i,z+.112*i,.188,palette[1][i+2],-.23,-.527,i,true)
      item('tin',X+.194,1.02,z,.115,.037,.09,0x9c4225,TWINE,0,0,half)
      for(const x of [.199,.269])item('ring',x,.882,1.184,.076,.031,.102,0x7c241c,METAL,.101)
      for(const s of S)bar(.233,.877,1.113,.233+.022*s,.88,1.018,.007,metal,METAL,true)
   })
   const X=sun?1.031:-.888
   gardenCard(a,q,sun?'stems':'cut',X,.679,1.382,sun?.416:.368,-.108,sun?.041:-.079)
   pieces(q,23.143,()=>{
      // Open slatted crates below the raised bench. Keep the display
      // inside the original footprint and leave the sampling ledge clear.
      for(let i of S){
         const x=i*.944
         for(let j=0;j<4;j++)box(x,.124+.129*j,1.297,.767,.101,.047,j%2?0xb18454:oak,WOOD)
         for(let u of S)box(x+.31*u,.316,1.322,.061,.586,.031,0x906944,WOOD)
         box(x,.503,1.331,.193,.029,.022,bark)
         for(let j=0;j<5;j++)item('leaf',x+.118*(j-2),.583,1.303,.129,.206,.081,
            herbs[(j+i+6)%6],LEAF,j*.126,.709,(j-2)*.428)
      }
      // Dried statice and strawflowers suspended by tied stems, above
      // both apron and bench. Different drop and colour in each bundle.
      const col=[0x9f739f,0xe4ac40,0xbb6847,0xaf515b,0xca9352]
      const n=sun?3:5
      bar(-1.445,2.014,.639,1.446,2.062,.637,.0075,linen,TWINE,true)
      for(let j=0;j<n;j++){
         const x=sun?-1.276+j*.281:-1.241+j*.531
         const y=1.843+.081*sin(j*4.718)
         bar(x,y-.066,.645,x,2.053,.637,.017,0x78904c,STEM,true)
         box(x,1.998,.641,.073,.043,.045,0x9f7b4e,TWINE)
         for(let i=-2;i<=2;i++){
            const X=x+.035*i,z=.646+.067*cos(i*2.4),H=y-.035+.033*i*sin(j)
            bar(X,H,z,x,1.978,.636,.006,0x938447,STEM,true)
            ball(X,H,z,.079,.116,.067,shade(col[j],.95+.084*sin(i)),PETAL,.273,.107,i*.131)
         }
      }
   })
}

// The exposed interior and rind are separate solids in the existing
// pigment batch. A missing sector makes the cuts readable from across
// the aisle, even when the accents and labels have receded.
function cutCheese(a,x,y,z,r,h,from,arc,rind,curd){
   const p=[],skin=[],n=max(1,round(arc*3.61))
   const point=(th,Y,d)=>[x+d*sin(th),y+Y,z+d*cos(th)]
   const tri=(m,A,B,C)=>m.push(...A,...B,...C)
   const quad=(m,A,B,C,D)=>{tri(m,A,B,C);tri(m,A,C,D)}
   const origin=[x,y,z],top=[x,y+h,z]
   for(let i=0;i<n;i++){
      const l=from+i*arc/n,t=l+arc/n
      const A=point(l,h,r),B=point(t,h,r),U=point(l,0,r),V=point(t,0,r)
      quad(skin,U,V,B,A);tri(p,top,A,B);tri(skin,origin,V,U)
      if(arc<6.28){
         if(i===0)quad(p,origin,U,A,top)
         if(i===n-1)quad(p,V,origin,top,B)
      }
   }
   for(const [pos,col]of [[p,curd],[skin,rind]]){
      const g=new a.T.BufferGeometry()
      g.setAttribute('position',new a.T.Float32BufferAttribute(pos,3))
      g.computeVertexNormals();a.k.add(g,col);g.dispose()
   }
}
function creamery(a,q){
   const {B,box,bar,pill,pieces,eco}=a
   const white=0xffefd5,blue=0x365464,brown=0x975b25
   marketSurface(a,q)
   B(0,.812,.846,2.741,.031,.923,linen)
   B(-.81,.927,.642,.934,.196,.422,ply)
   B(.992,.898,.648,.737,.143,.44,bark)
   B(-.811,1.028,.649,.982,.041,.497,oak)
   B(.974,.982,.643,.842,.043,.484,oak)
   // Flat wheels on tiers and a broken wheel turned towards the buyer.
   cutCheese(a,-.904,.838,1.067,.198,.112,.643,4.526,0xcd8834,0xffe292)
   cutCheese(a,-.419,.838,1.029,.171,.099,1.561,4.781,0x805128,0xffefc3)
   cutCheese(a,-1.012,1.052,.653,.211,.108,.535,5.164,0xbca572,0xf9e2ac)
   cutCheese(a,.739,.834,1.067,.092,.143,.922,2*pi,brown,0xd8b66e)
   for(let i=0;i<6;i++){
      const theta=i*.812
      cutCheese(a,-.184+.171*i,.852,1.117,.152,.075,2.711+.333*sin(theta*2),.802,
         i%2?0xcaac71:0xb58045,i%2?0xfce8b3:0xffcf61)
   }
   pieces(q,26.491,()=>{
      box(.241,.837,1.046,1.029,.026,.371,0xb68b58,WOOD)
      for(let j=0;j<4;j++){
         const x=[-1.01,-.593,.796,1.182][j],r=[.351,.323,.307,.296][j],y=j<2?1.052:1.008
         const base=y+(j===0?.111:0),h=j===2?3:j===0?1:2
         for(let i=0;i<h;i++){
            const u=x+.011*sin(i*3),v=base+.109*i
            pill(u,v+.054,.644,r,.105,r,[0xb58450,0xeac777,0x8a4f22,0xe2ca9d][j],WAX,.342*i)
            pill(u,v+.042,.644,r+.006,.018,r+.006,j%2?blue:0x914238,CLOTH)
            pill(u,v+.109,.644,r*.621,.004,r*.621,white,WAX)
            box(u,v+.058,.644+r*.467,.114,.072,.024,white,CLOTH,0,0,.025*i)
            box(u,v+.064,.644+r*.512,.081,.009,.017,dark,WOOD)
         }
      }
      // Small tasting cups, paper stack, insulated boxes and cash scale.
      for(let j=0;j<3;j++){
         const x=.932+j*.139,z=1.128-.039*j
         pill(x,.861,z,.139,.069,.139,0xb8b29a,METAL)
         pill(x,.896,z,.134,.018,.134,white,WAX)
         for(let i=0;i<(eco?3:7);i++){
            const th=i*2.4031
            box(x+.038*cos(th),.919+.009*sin(i*4),z+.046*sin(th),.037,.032,.041,i%2?white:0xfcd978,WAX,th,.133,.167)
         }
         bar(x,.931,z,x+.031,1.02,z,.003,cream,WOOD,true)
      }
      for(let j=0;j<2;j++){
         const y=.127+.264*j
         box(-.824,y,-.721,.672,.238,.543,j===0?blue:0x415f5e,CLOTH)
         box(-.824,y+.113,-.721,.69,.049,.566,white)
         box(-.824,y+.053,-.437,.156,.037,.038,metal,METAL)
      }
      const x=.416
      box(x,1.094,.703,.323,.081,.228,steel,METAL)
      box(x,1.128,.731,.251,.046,.211,metal,METAL)
      box(x,1.092,.823,.147,.042,.016,0x244a46)
      for(let i=0;i<4;i++)box(x-.046+i*.029,1.092,.835,.011,.021,.008,0xd1e9a7)
      box(-.169,1.067,.728,.131,.043,.174,paper,CLOTH,.04)
      for(const x of [-1.333,1.331]){
         bar(x,1.047,.538,x,1.836,.521,.016,metal,METAL)
         bar(x,1.836,.521,x,1.815,.891,.014,metal,METAL)
      }
      bar(-1.334,1.814,.892,1.334,1.814,.892,.0157,metal,METAL)
      for(let j=-1;j<=1;j++)box(j*.816,1.808,.852,.469,.042,.112,0xe6e5d8,METAL)
   })
   gardenCard(a,q,'board',-.89,.829,1.36,.391,-.094,.043)
   gardenCard(a,q,'cheese',.998,.741,1.353,.309,-.061,-.081)
}

// Shallow centre at the scale for the operator. Long side bins at the
// edges, random voids, alternating rows and an uneven top to the pile.
function orchardStand(a,q){
   const {k,B,pieces,box,ball,bar,pill,item,eco}=a
   const p=q.p,cara=p.name==='Caradonna Farms',pear=q.crop==='pear'
   const r=k.rng(358211+q.id*733),h=q.w*.5
   const n=pear||!q.primary&&q.id%2?4:3,d=(q.w-.543)/n
   const picking=(q.j*3+p.id*2+(q.primary?2:0))%(pear?3:6)
   const slats=[0x9b7149,0x986640,0x835835,0xc29254,0x7c573a]
   if(cara){
      // Open slatted bushel boxes beneath the trestle. Both support
      // and sticker board are behind the original collision rectangle.
      pieces(q,22.648,()=>{
         for(let j=-1;j<=1;j++){
            const x=j*.844
            for(let i=0;i<5;i++){
               const c=slats[(i+2*j+q.id)%5]
               box(x,.091+i*.128,1.24,.814,.102,.041,c,WOOD)
            }
            for(let s of S){
               box(x+.344*s,.337,1.276,.082,.653,.041,0xb48656,WOOD)
               for(let y of [.108,.586])box(x+.344*s,y,1.303,.018,.018,.011,iron,METAL)
            }
            box(x,.558,1.266,.244,.033,.018,0x54381f,WOOD)
            box(x,.298,1.276,.211,.092,.012,0x976543,WOOD)
         }
      })
   }
   for(let i=0;i<n;i++){
      const v=pear?6+(picking+i)%3:(picking+(cara&&!q.primary?i*5:i))%6
      const [tag,,color]=cultivars[v]
      const x=d*(i-(n-1)*.5),w=d-.028
      const m=slats[(i+q.id)%5]
      const hand=q.primary&&abs(x)<.371
      const pitch=hand?.109:.244+.119*r(),b=.887+.359*pitch
      const angle=Math.atan(pitch)
      // y is the top of the tilted floor at any given z.
      const y=z=>b+(.844-z)*pitch
      B(x,b-.061,.844,w-.04,.119,.733,shade(color,.457),0,angle)
      B(x,.829+.146*pitch,.523,w-.117,.063+.413*pitch,.094,m)
      B(x,.872,1.241,w-.024,.114,.053,m)
      B(x,.943,1.238,w,.037,.052,shade(m,1.111))
      for(const s of S)B(x+s*(w-.021)*.5,b+.013,.833,.024,.178,.794,m,0,angle)
      pieces(q,27.226,()=>{
         // Side cleats, dark hand hole, nail heads and the rear stop.
         box(x,y(.474)+.023,.464,w-.021,.146,.038,m,WOOD)
         box(x,.841,1.292,w-.042,.069,.041,shade(m,.917),WOOD)
         box(x,.913,1.276,w-.037,.054,.043,shade(m,1.282),WOOD)
         box(x,.886,1.293,w*.292,.042,.014,bark,WOOD)
         for(const s of S){
            box(x+s*(w-.111)*.5,.888,1.309,.056,.161,.028,shade(m,1.139),WOOD)
            box(x+s*(w-.111)*.5,.927,1.329,.012,.012,.015,steel,METAL)
         }
      })
      const front=i===2&&q.primary||i===1&&!q.primary&&q.id%2
      const u=x+(hand?.23:front?.073-.136*r():.184-.302*r())
      const depth=front?1.354:.573,Y=front?.739:y(depth)+.299
      if(!front)B(u,Y-.181,depth-.019,.023,.379,.021,ply,0,.053)
      gardenCard(a,q,tag,u,Y,depth,front?.326:.349,front?-.144:-.234,.108*r()-.063)
      const nx=eco?n===3?6:4:n===3?7:5,nz=eco?5:6,dx=(w-.069)/nx,dz=.684/nz
      const spacing=min(eco?.132:.117,dx)
      // Hold the front rows longer. Extra stems, occasional leaves,
      // inner rows and the crest enter the high-detail range together.
      for(let near=0;near<2;near++)pieces(q,near?12.83:22.8,()=>{
         const show=(X,Z,crest,index)=>{
            const size=spacing*(.908+.111*r()),ang=.72*sin(index+q.id),roll=(.5-r())*.432
            const H=pear?size*.88:size*1.014
            const Y=y(Z)+H*.423+(crest?.761*spacing:.003)
            let tint=shade(color,.842+.239*r())
            if(!pear&&r()<.153)tint=shade(v===1?0xb8aa31:v===4?0xc82c22:0xda5a21,.922+.161*r())
            item('pome',X,Y,Z,size,H,size*.993,tint,SKIN,ang,pitch*.66,roll)
            if(pear)ball(X-.018*roll,Y+size*.386,Z+.008,size*.659,size*.764,size*.651,tint,SKIN,ang,.137,roll)
            if(!eco&&(crest||index%4===q.id%4)){
               const high=Y+(pear?size*.789:H*.416)
               box(X-.006,high,Z+.004,.006,.036,.008,bark,STEM,.325,.289,roll+.277)
               if(index%7===2)item('leaf',X+.023,high+.004,Z+.027,.038,.075,.014,0x577035,LEAF,ang,1.131,-.916)
            }
         }
         for(let row=0;row<nz;row++)for(let col=0;col<nx;col++){
            const index=row*nx+col
            if(near!==+(row<4&&(index+row)%3!==0))continue
            const X=x+(col-(nx-1)*.5+(row%2?.082:-.069))*dx+.013*(r()-.5)
            const Z=.506+dz*(.5+row)+.015*(r()-.5)
            show(X,Z,false,index)
         }
         if(!near||eco)return
         const crest=hand?2:3
         for(let row=0;row<crest;row++)for(let col=0;col<nx-1;col++){
            if(r()<.297||hand&&col===1)continue
            const X=x+(col-(nx-2)*.5)*dx+.014*(r()-.5)
            const Z=.544+dz*(row+1.5)+.021*(r()-.5)
            show(X,Z,true,row*11+col)
         }
      })
   }
   if(cara||q.primary){
      if(!pear)gardenCard(a,q,'ripe',q.primary?1.026:-1.031,.519,1.351,.411,-.06,.074)
      else gardenCard(a,q,'pear',.871,.513,1.351,.37,-.058,-.036)
   }
   if(!cara||!q.primary)return
   pieces(q,19.291,()=>{
      // Spring scale with a dial, spindle, two suspension chains and
      // a suspended pan. The ledge beneath remains free for tasting.
      const x=-1.151
      bar(x,2.228,1.155,x,1.882,1.121,.008,steel,METAL,true)
      item('tin',x,1.798,1.126,.228,.114,.228,0x354842,METAL,0,half)
      item('tin',x,1.798,1.194,.197,.026,.197,paper,WAX,0,half)
      for(let i=-4;i<=4;i++){
         const t=i*.527
         box(x+.082*sin(t),1.798+.082*cos(t),1.213,.007,.018,.009,dark,METAL,0,0,-t)
      }
      bar(x,1.798,1.215,x+.02,1.868,1.217,.005,red,METAL,true)
      for(const s of S)bar(x,1.705,1.116,x+.123*s,1.351,1.138,.005,metal,METAL,true)
      item('tub',x,1.32,1.135,.331,.058,.321,iron,METAL)
      pill(x,1.357,1.135,.347,.025,.341,metal,METAL)
      for(let i=0;i<3;i++)item('pome',x+.084*cos(i*2.094),1.419,1.135+.078*sin(i*2.094),.102,.106,.104,i===1?0xbbb544:0xb4311c,SKIN)
   })
}


for(const q of bays){
   if(q.p.name==='The River Garden')q.layout=flowerStand
   else if(q.p.name==='Cato Corner')q.layout=creamery
   else if(q.crop==='apple'||q.crop==='pear')q.layout=orchardStand
}

function print(k){
   if(typeof document==='undefined')return null
   const map=k.tex(2048,2048,(c,W,H)=>{
      c.fillStyle='#ebe1c6';c.fillRect(0,0,W,H)
      c.textBaseline='middle';c.textAlign='center'
      const r=k.rng(18133)
      function text(value,x,y,f,w,col){
         c.font=f;c.fillStyle=col;c.fillText(value,x,y,w)
      }
      for(let [name,[x,y,w,h]] of tiles)phase(k,function marketLettering(){
         c.save();c.translate(x,y)
         const price=typeof name==='string'&&goods[name],p=typeof name==='object'?name:null
         const dark=p?p.id%7<2||p.main==='info':name==='b'||name==='picnic'
         const colour=p?p.id%4:2
         let bg=dark?['#174433','#17252a','#673333','#325049'][colour]:['#fff6dc','#eee9dd','#e9deb9','#f9f6ee'][colour],
            ink=dark?'#fff7d9':['#205140','#233239','#642420','#2b4332'][colour],
            line=dark?'#f6d074':'#ad2e20'
         if(p?.main==='honey'){bg='#ffd338';ink='#502d20';line='#ac291a'}
         if(p?.main==='lavender'){bg='#f4e8fa';ink='#4c3c6d';line='#514178'}
         if(price&&ids.indexOf(name)%3===2){bg='#242a27';ink='#f7f4de';line='#fadc80'}
         c.fillStyle=bg;c.fillRect(0,0,w,h)
         c.strokeStyle=ink;c.lineWidth=1.6;c.strokeRect(6,6,w-12,h-12)
         if(tags.has(name))counterCard(c,tags.get(name),w,h)
         else if(p&&signBands.includes(p.name))farmBanner(c,p,w,h)
         else if(price){
            text(price[0],w*.5,32,'bold italic 30px Georgia',w-27,ink)
            text(price[1],w*.51,77,'bold 38px "Comic Sans MS", sans-serif',w-26,line)
         }else if(p){
            const big=p.id%5===0||p.id%5===3
            const face=['bold 48px Georgia','bold italic 47px Georgia','bold 48px "Trebuchet MS"','bold 44px "Arial Narrow", sans-serif','bold 50px "Palatino Linotype"'][p.id%5]
            text(big?p.name.toUpperCase():p.name,w*.5,42,face,w-118,ink)
            for(let u of [33,w-33]){
               // Stylised pair of wheat ears.
               c.save();c.translate(u,39)
               c.beginPath();c.moveTo(-7,27);c.lineTo(6,-22);c.stroke()
               for(let i=0;i<4;i++)for(let s of S){
                  c.beginPath();c.ellipse(i*2.1-4+5*s,12.5-i*9.2,2.9,7,-.58*s+.31,0,pi*2)
                  c.fillStyle=i<2?ink:line;c.fill()
               }
               c.restore()
            }
         }else{
            if(slogans.includes(name)){
               text(name,w*.5,51,'bold 45px "Trebuchet MS"',w-28,ink)
            }else{
            const t=name==='a'?'GREENMARKET':name==='b'?'GROW • COOK • SHARE':'GREENMARKET PICNIC'
            text(t,w*.5,32,'bold 38px Georgia',w-32,ink)
            text(name==='picnic'?'Produce  +  flowers  +  bread  +  pantry':'U N I O N   S Q U A R E    •    N E W  Y O R K',w*.5,63,'bold 18px Arial',w-38,line)
            }
         }
         c.globalAlpha=.178
         for(let h0=0;h0<368;h0++){
            c.fillStyle=h0%2?ink:bg;c.fillRect(w*r(),h*r(),1+r()*2,1+r())
         }
         c.restore()
      })
   })
   return map
}
function mist(k){
   if(typeof document==='undefined')return null
   const map=k.tex(128,128,(c,w,h)=>{
      const line=c.createImageData(w,h),r=k.rng(521684)
      for(let j=0;j<w*h;j++){
         line.data[j*4]=floor(255*r())
         line.data[j*4+1]=floor(176+77*r())
         line.data[j*4+2]=floor(115+115*r())
         line.data[j*4+3]=255
      }
      c.putImageData(line,0,0)
   })
   map.wrapS=map.wrapT=k.T.RepeatWrapping
   map.colorSpace=k.T.NoColorSpace
   return map
}

// Match sun and sky inherited from the city. Surface detail and paint
// are evaluated in object space, independently of camera and tile origins.
const WOOD=1,CLOTH=2,METAL=3,SKIN=4,STEM=5,LEAF=6,PETAL=7,CRUST=8,
      GLASS=9,WAX=10,TWINE=11,PILE=12,STRIPE=13,LABEL=14,VEHICLE=15
function material(k){
   let m=supplies.get(k.shared)
   if(m)return m
   const T=k.T,grain=mist(k)
   const paint=new T.MeshStandardMaterial({map:print(k),roughness:.937,side:T.DoubleSide})
   paint.name='Greenmarket · letterpress';paint.userData.noShadow=true
   const sail=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.943})
   sail.name='Union Square · tensioned canvas'
   sail.customProgramCacheKey=()=> 'Market cloth 1'
   sail.onBeforeCompile=g=>{
      g.uniforms.greenGrain={value:grain}
      const s='varying vec2 pitchV;\n'
      g.vertexShader=s+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pitchV=uv;')
      g.fragmentShader=s+'uniform sampler2D greenGrain;\n'+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 p=pitchV;
         vec3 grain=texture2D(greenGrain,p*vec2(4.2,6.4)).rgb;
         float weave=.97+.086*grain.r+.18*(grain.g-.85);
         float w=sin(81.*p.x-2.4*sin(p.y*8.+p.x))+cos(53.*p.x+1.87*sin(p.y*8.));
         float seam=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
         float hem=1.-smoothstep(.0,.013,seam);
         diffuseColor.rgb*=weave*(.941+.031*w-.172*hem+.082*abs(sin(p.x*4.73)));
         diffuseColor.rgb+=.006;
      `).replace('#include <opaque_fragment>',`
         outgoingLight+=diffuseColor.rgb*.181;
         #include <opaque_fragment>`)
   }
   const stock=new T.MeshStandardMaterial({roughness:.787})
   stock.name='Union Square · market goods'
   stock.customProgramCacheKey=()=> 'Greenmarket stock 2'
   stock.onBeforeCompile=g=>{
      g.uniforms.greenGrain={value:grain}
      const s=`
       varying vec3 gmLocal;
       varying vec2 gmCoord;
       varying vec2 gmInfo;
      `
      g.vertexShader=s+'attribute vec2 gmItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         gmInfo=gmItem;gmLocal=position;gmCoord=uv;
      `)
      g.fragmentShader=s+'uniform sampler2D greenGrain;\n'+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 p=gmCoord;
         vec3 q=gmLocal;
         float type=floor(gmInfo.x+.5),seed=gmInfo.y;
         vec3 grain=texture2D(greenGrain,p*vec2(.77,.51)+seed).rgb;
         float fleck=grain.r;
         float back=.75+.31*smoothstep(-.51,.451,q.y);
         float ridge=smoothstep(.491,.499,max(abs(p.x-.5),abs(p.y-.5)));
         diffuseColor.rgb*=1.+.108*(grain.r-.5)+.049*seed;
         if(type==1.){
           float crossgrain=sin(73.*p.y+1.27*cos(6.8*p.x+seed*12.1)+.48*fleck);
           float scratch=texture2D(greenGrain,p*vec2(.089,3.11)+seed).r;
           diffuseColor.rgb*=.81+.071*crossgrain+.189*scratch+.076*fleck+.093*ridge;
         }else if(type==2.||type==13.){
           float wave=sin(p.x*71.+sin(p.y*4.8+seed))+cos(p.x*45.-p.y*2.3+seed);
           float border=1.-smoothstep(.005,.014,abs(p.y-.062));
           diffuseColor.rgb*=.849+.083*wave+.17*fleck-.119*border;
           if(type==13.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.832,.663),.81*step(.42,fract(p.x*15.)));
         }else if(type==4.||type==5.){
           float hue=cos(16.*p.x+seed*7.+2.2*sin(.51+q.y*4.))+ .47*sin(8.*p.y+p.x);
           float sun=1.-smoothstep(.002,.16,abs(q.y-.197));
           float scar=1.-smoothstep(.031,.133,length(q.xz));
           float speck=step(.962,fleck);
           diffuseColor.rgb*=back*(.926+.133*hue+.116*fleck-.32*scar+.21*speck);
           diffuseColor.rgb+=vec3(.024,.009,.002)*sun;
         }else if(type==6.||type==7.){
           float vein=1.-smoothstep(.02,.13,abs(p.x-.5));
           diffuseColor.rgb*=back*(1.+.16*vein+.117*sin(23.9*p.y));
         }else if(type==8.){
           float grain=texture2D(greenGrain,p*vec2(1.37,1.19)).r;
           float score=1.-smoothstep(.038,.116,abs(fract(p.x*4.+p.y*1.17)-.5));
           float flour=smoothstep(.879,.977,grain+.147*score);
           diffuseColor.rgb*=back*(.76+.361*fleck+.34*score);
           diffuseColor.rgb+=vec3(.113,.084,.06)*flour;
         }else if(type==9.){
           float band=smoothstep(.37,.39,p.y)-smoothstep(.55,.568,p.y);
           diffuseColor.rgb*=back;
           diffuseColor.rgb+=.12*band*vec3(1.,.792,.448);
         }else if(type==11.){
           diffuseColor.rgb*=back*(.87+.23*abs(sin(49.*q.x+19.*q.z)));
         }else if(type==12.){
           diffuseColor.rgb*=.69+.36*fleck;
         }else if(type==15.){
           diffuseColor.rgb*=.875+.143*smoothstep(-.45,-.027,q.y)+.027*fleck;
         }
      `).replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         float spec=floor(gmInfo.x+.5);
         if(spec==3.||spec==9.||spec==15.)roughnessFactor=.239;
         if(spec==4.||spec==7.||spec==10.)roughnessFactor=.39;
      `).replace('#include <metalnessmap_fragment>',`
         #include <metalnessmap_fragment>
         if(floor(gmInfo.x+.5)==3.)metalnessFactor=.518;
      `)
   }
   const spot=new T.MeshBasicMaterial({color:0x241909,depthWrite:false,transparent:true,opacity:.493})
   spot.name='Greenmarket · contact shade'
   spot.userData.noShadow=true
   spot.customProgramCacheKey=()=> 'Market spot 1'
   spot.onBeforeCompile=g=>{
      g.vertexShader='varying vec2 gmUV;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gmUV=uv;')
      g.fragmentShader='varying vec2 gmUV;\n'+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 m=abs(gmUV*2.-1.);
         float edge=pow(pow(m.x,4.)+pow(m.y,4.),.25);
         diffuseColor.a*=1.-smoothstep(.31,1.,edge);
      `)
   }
   m={stock,sail,paint,spot}
   phase(k,function finishLettering(){supplies.set(k.shared,m)})
   return m
}

// The booths are always present. Close-up stock is paged by display,
// packed into a handful of draw calls and only repacked as the visitor
// enters a range or changes their order. No Three objects per apple.
function kit(k,lod){
   const T=k.T,eco=k.eco,near=lod===0
   // Beyond the market roofs there are no signs or produce. Avoid a
   // cold 2048 px lettering pass and textile maps for those 116 peaks.
   const mat=lod>1?{sail:k.shared.marketRoof||=new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,roughness:.943
   })}:material(k)
   const pos=new T.Vector3(),size=pos.clone(),up=new T.Vector3(0,1,0),delta=pos.clone()
   const euler=new T.Euler(),rotation=new T.Quaternion(),frame=new T.Matrix4(),M=new T.Matrix4(),tint=new T.Color()
   const shape=(x,y,z,w,h,d,yaw,rx,rz,q)=>M.compose(pos.set(x,y,z),q||rotation.setFromEuler(euler.set(rx, yaw,rz,'YXZ')),size.set(w,h,d))
   const plane=new T.PlaneGeometry(),bands=new Map()
   const bucket=basket(k),collection={bucket,arrays:[]}
   const item=(form,x,y,z,w,h,d,c,type=0,yaw=0,rx=0,rz=0,q=null)=>{
      let a=active.get(form)
      if(!a)active.set(form,a={m:[],c:[],i:[]})
      const i=a.i.length/2
      frame.multiplyMatrices(k.frame(),shape(x,y,z,w,h,d,yaw,rx,rz,q)).toArray(a.m,i*16)
      tint.set(c).toArray(a.c,i*3)
      a.i.push(type,abs((19.77*x+y*4.71+z*17.94+h*2.11)%1))
   }
   let active
   const box=(...args)=>item('box',...args),ball=(...args)=>item('oval',...args),pill=(...args)=>item('tin',...args)
   function bar(x,y,z,X,Y,Z,r,c,type=0,thin=false){
      delta.set(X-x,Y-y,Z-z)
      let l=delta.length()
      if(l>.001)item(thin?'box':'tin',(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r*2,l,r*2,c,type,0,0,0,rotation.setFromUnitVectors(up,delta.normalize()))
   }
   function pieces(q,reach,fn,sample,table){
      if(!near)return
      const last=active
      active=new Map()
      fn()
      const r2=(reach*(eco?.714:1))**2
      for(let [form,a] of active){
         let list=bands.get(form)
         if(!list)bands.set(form,list=[])
         list.push({q,r2,sample,table,m:new Float32Array(a.m),c:new Float32Array(a.c),i:new Float32Array(a.i),n:a.i.length*.5})
      }
      active=last
   }
   function board(id,x,y,z,w,h,yaw=0,rx=0,rz=0){
      const [u,v,W,H]=tiles.get(id),a=plane.attributes.uv
      for(let i=0;i<4;i++)a.setXY(i,(u+(i%2===0?3:W-3))/2048,1-(v+(i<2?3:H-3))/2048)
      k.add(plane,mat.paint,shape(x,y,z,w,h,1,yaw,rx,rz))
   }
   function spot(x,z,w,d,y=.015){
      if(!near)return
      const a=plane.attributes.uv
      for(let i=0;i<4;i++)a.setXY(i,i%2,i<2?1:0)
      k.add(plane,mat.spot,shape(x,y,z,w,d,1,0,-half,0))
   }
   function cloth(p,uv,c,ix){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(c,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix)
      k.add(g,mat.sail)
      g.dispose()
   }
   function install(){
      groups.set(k.parent,collection)
      for(let [form,list] of bands)phase(k,function marketBatch(){
         const n=list.reduce((sum,b)=>sum+b.n,0)
         let g
         if(form==='petals')g=corolla(T,eco)
         else if(form==='pome')g=pome(T,eco)
         else if(form==='oval')g=new T.SphereGeometry(.5,eco?6:7,eco?3:4)
         else if(form==='tin')g=new T.CylinderGeometry(.5,.5,1,eco?6:8)
         else if(form==='tub')g=new T.CylinderGeometry(.5,.337,1,eco?6:8)
         else if(form==='root')g=new T.CylinderGeometry(.484,.083,1,6)
         else if(form==='bottle')g=new T.LatheGeometry([[0,-.5],[.471,-.5],[.479,.092],[.186,.212],[.172,.5],[0,.5]].map(a=>new T.Vector2(...a)),eco?6:8)
         else if(form==='ring')g=new T.TorusGeometry(.328,.164,5,eco?8:11).rotateX(half)
         else if(form==='leaf'){
            g=new T.BufferGeometry()
            g.setAttribute('position',new T.Float32BufferAttribute([0,-.5,0,-.49,-.16,.32,0,.5,.43,.49,-.16,.32,0,.053,-.319],3))
            g.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,.42,.5,1,1,.42,.5,.56],2))
            g.setIndex([0,3,4,3,2,4,2,1,4,1,0,4,0,1,2,2,3,0]);g.computeVertexNormals()
         }else g=new T.BoxGeometry()
         // The active matrices are completely overwritten on first view. Avoid
         // writing thousands of identity transforms into a culled buffer.
         const mesh=new T.InstancedMesh(g,mat.stock,0)
         mesh.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(n*16),16)
         mesh.name='Greenmarket stock · '+form
         mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
         const attr=new T.InstancedBufferAttribute(new Float32Array(n*2),2)
         g.setAttribute('gmItem',attr)
         for(let a of [mesh.instanceMatrix,mesh.instanceColor,attr])a.setUsage(T.DynamicDrawUsage)
         mesh.receiveShadow=true;mesh.castShadow=false
         mesh.frustumCulled=false;mesh.count=0
         g.addEventListener('dispose',()=>mesh.dispose())
         k.parent.add(mesh)
         collection.arrays.push({mesh,list,attr})
      })
      phase(k,function marketCleanup(){bands.clear();plane.dispose()})
   }
   return {k,T,B:k.box,G:k.group,P:k.plane,box,ball,pill,bar,item,pieces,board,spot,cloth,install,near,eco,lod}
}
function gaze(collection,x,z,y){
   const {bucket,arrays}=collection
   if(bucket.version===collection.version&&(x-collection.x)**2+(z-collection.z)**2+(y-collection.y)**2<.27)return
   collection.version=bucket.version;collection.x=x;collection.z=z;collection.y=y
   let off=(y-1.48)**2
   for(let {mesh,list,attr} of arrays){
      let dirty=false
      for(let a of list){
         const {q,r2,sample:p,table:t}=a
         let show=(q.x-x)**2+(q.z-z)**2+off<r2
         if(show&&p)show=t?bucket.table===t&&bucket.items[p.cat]===p:bucket.items[p.cat]!==p
         if(show!==a.visible){a.visible=show;dirty=true}
      }
      if(!dirty)continue
      let n=0
      const m=mesh.instanceMatrix,c=mesh.instanceColor
      for(let a of list){
         if(!a.visible)continue
         m.array.set(a.m,n*16);c.array.set(a.c,n*3);attr.array.set(a.i,n*2)
         n+=a.n
      }
      mesh.count=n;mesh.visible=!!n
      if(n)for(let a of [m,c,attr]){
         a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*a.itemSize)
         a.needsUpdate=true
      }
   }
}

// Four cutting panels run continuously from the pinched crown through
// the eave to a scalloped hem. Tension, corner drop and height vary per
// frame. Folded braces pass to either side of each other at the bolts.
function fabric(a,q,col,H,r,skirt){
   const {T,near,lod,cloth}=a
   const x=q.w*.5,z=1.486,w=.071+r()*.118,peak=H+.536+r()*.324
   const y=H-.268,d=.024+r()*.027,off=(r()-.5)*.061
   const p=[],uv=[],c=[],ix=[],tint=new T.Color(col)
   const steps=near?5:1
   function point(X,Y,Z,u,v,f){
      p.push(X,Y,Z);uv.push(u,v);c.push(tint.r*f,tint.g*f,tint.b*f)
   }
   for(let i=0;i<4;i++){
      const f=i===1||i===2?-1:1,g=i>1?-1:1,b=p.length/3
      const X=x*f,Z=z*g,D=i%2===0?-2*X:0,E=i%2===1?-2*Z:0
      for(let j=0;j<=steps;j++){
         const u=j/steps,U=X+D*u,V=Z+E*u,K=sin(pi*u),y0=H-K*d
         point(U*w/x+off,peak,V*.087/z,u,1,.979)
         if(near)point(U*.571+off*.5,H+(peak-H)*.545-K*d*1.312,V*.554,u,.632,.93)
         point(U,y0,V,u,.221,1)
         if(lod<2)point(U*.996,y-K*d*.783+.006*sin(3*pi*u),V*.989,u,0,.795)
         if(!j)continue
         const m=near?4:lod===1?3:2
         for(let h=0;h<m-1;h++){
            const n=b+(j-1)*m+h
            ix.push(n,n+1,n+m,n+m,n+1,n+m+1)
         }
      }
   }
   const b=p.length/3
   for(let j=0;j<4;j++)point((j%2?-w:w)+off,peak,j>1?-.087:.087,j%2,j>1?0:1,.94)
   ix.push(b,b+1,b+2,b+1,b+3,b+2)
   cloth(p,uv,c,ix)
   if(!near||!skirt)return
   const w0=x-.238
   p.length=uv.length=c.length=ix.length=0
   tint.set(skirt)
   for(let j=0;j<=14;j++){
      const u=j/14,d=j===0||j===14?0:(.032+r()*.056),X=(2*u-1)*w0
      point(X,.777,1.278,u,1,.968)
      point(X,.347,1.238+d,u,.423,.91)
      point(X,.099+r()*.037,1.226+d*1.187,u,0,.751)
      if(j)for(let h=0;h<2;h++){
         const n=(j-1)*3+h
         ix.push(n,n+1,n+3,n+3,n+1,n+4)
      }
   }
   cloth(p,uv,c,ix)
}
function canopy(a,q){
   const {k,B,near,eco,pieces,box,bar,ball,board,spot,lod}=a
   const {p,id}=q,r=k.rng(87271+id*607)
   const h=q.w*.5,x=h-.118,H=2.395+.09*(r()-.5)
   const pal=[0xecece7,0xe8e1d4,0xe5e3db,0xf4efe4,0xe2e1db,0xeae3d1,0xeee9e0,0xcfc7af,0xdedad4]
   const col=p.name==='Cato Corner'?0x1e716b:p.canopy||pal[(p.id*5)%pal.length]
   const cloth=[green,slate,0x6f302b,0x433529,cream,green][p.id%6]
   const skirt=p.name==='Cato Corner'?0x24634f:p.name==='Caradonna Farms'||p.name==='The River Garden'?0:p.main==='info'?green:p.main==='honey'?gold:p.id%4===0?0:cloth
   fabric(a,q,col,H,r,skirt)
   if(lod>1)return
   B(0,.753,.836,2*x-.129,.086,.899,ply)
   for(let s of S)for(let v of S){
      B(s*x,H*.46,1.211*v,.049,H*.92,.049,near?metal:steel)
   }
   if(!near){
      B(0,.376,.861,2*x-.354,.723,.783,skirt||bark)
      B(0,.879,.846,2*x-.271,.186,.68,oak)
      return
   }
   spot(0,.524,q.w+.263,2.694,.016)
   B(0,.409,.738,2*x-.338,.652,.647,skirt?0x443933:bark)
   B(x*.584,.398,-.947,.66,.786,.601,p.id%5?0x895c39:slate)
   if(!eco&&p.id%8===3){
      B(0,1.181,-1.178,q.w-.393,1.997,.027,0xd0c8b6)
   }
   const label=p.main==='info'?'a':q.primary?p:q.layout?null:p.crop.length>2&&q.id%3===0?slogans[2+(id%3)]:null
   if(label){
      const width=min(q.w-.338,label==='a'?2.827:2.473+.159*r())
      board(label,0,H-.137,1.503,width,.285,0,0,(r()-.5)*.013)
   }
   pieces(q,37.8,()=>{
      for(let s of S){
         for(let v of S){
            box(x*s,.216,1.211*v,.137,.39,.129,steel,METAL)
            box(x*s,1.228,1.211*v,.066,.162,.064,dark,METAL)
            box(x*s,.038,1.211*v,.211,.041,.206,iron,METAL)
            box(x*s,H-.433,1.211*v,.071,.093,.079,iron,METAL)
            if(v===1&&!eco){
               ball((x-.087)*s,.131,1.144,.258,.274,.25,0x8a8871,CLOTH,0,.047,.214*s)
               box((x-.064)*s,.29,1.171,.106,.092,.085,0x84826f,CLOTH)
            }
         }
         for(let i of S){
            bar(0,H-.281,1.196*s,x*i,H-.421,1.209*s,.0144,metal,METAL,true)
            bar(.014*i,H-.374,1.161*s,x*i,H-.093,1.164*s,.0167,steel,METAL,true)
            if(!eco){
               bar((x-.013)*s,H-.367,1.18*i,(x-.015)*s,H-.095,-1.21*i,.016,metal,METAL,true)
            }
         }
         box(x*.833*s,.398,.517,.057,.702,.053,steel,METAL)
      }
      box(x*.584,.913,-.947,.672,.258,.564,p.id%3?ply:green,WOOD)
      if(id%3){
         box(-x*.668,.148,-.86,.683,.292,.496,0xb6946a,WOOD,.144)
         box(-x*.668,.353,-.86,.651,.1,.469,0xc6a681,WOOD,.076)
      }
      if(!q.layout&&q.primary&&(p.main==='honey'||p.main==='info'||p.id%11===1)){
         box(0,.414,1.354,2*x-.416,.399,.027,bark,WOOD)
      }
   })
   pieces(q,18.7,()=>{
      for(let j=0;j<4;j++){
         const z=-.629+(j%2)*.035
         box(x*.584,.113+j*.193,z,.675,.104,.023,j%2?0xbc8e53:oak,WOOD)
      }
      for(let s of S)box(x*.584+.262*s,.428,-.579,.065,.769,.023,oak,WOOD)
      // Folding trestle, ties, clamshell scale and cash box.
      for(let s of S)bar(s*x*.715,.014,.415,-s*x*.673,.731,.424+s*.035,.019,metal,METAL,true)
      if(q.primary&&p.id%4){
         const u=x*.59
         box(u,1.094,-.937,.403,.081,.361,metal,METAL)
         box(u,1.221,-.953,.281,.161,.213,slate,METAL)
         box(u,1.164,-.799,.32,.08,.069,cream)
         box(u,1.367,-.929,.41,.036,.384,metal,METAL,0,.124)
      }
      for(let i of S){
         const y=H-.037
         bar(x*i,y,1.221,0,H+.554,.062,.0138,metal,METAL,true)
         box(x*i,H-.361,1.254,.052,.043,.042,coal,METAL)
      }
   })
   if(!q.layout&&q.primary&&(p.main==='honey'||p.main==='info'||p.id%11===1))board(p.main==='honey'?slogans[0]:p.main==='flower'?slogans[1]:p.main==='info'?p:slogans[4],0,.418,1.375,2*x-.425,.374)
   const order=goods[q.crop][5]
   if(!q.layout&&order!=='flowers'&&order!=='leaflet'){
      const n=p.id%5===0||q.id%9===1?3:1
      if(n>1)B(0,1.981,1.127,q.w-.288,.012,.013,metal)
      for(let i=0;i<n;i++){
         const u=n>1?(i-1)*x*.63:x*(q.id%2?.68:-.68)
         const id=n>1?p.crop[(i+q.j)%p.crop.length]:q.crop
         const z=n>1?1.141:1.398,y=n>1?1.883:1.233
         const rz=(r()-.5)*.156
         board(id,u,y,z,.352,.197,0,-.137,rz)
         if(n===1)B(u,1.099,1.351,.017,.353,.024,ply,0,-.102,rz)
         B(u,y+.099,z+.003,.018,.055,.029,oak,0,0,rz)
      }
   }
}

const rootType=['radish','carrot','kale','greens']
const metalTins=['herbs','cooler','flowers']
const dims=(id)=>goods[id][5]
function shade(c,a){
   return (min(255,round((c>>16)*a))<<16)|(min(255,round(((c>>8)&255)*a))<<8)|min(255,round((c&255)*a))
}
function bloom(a,r,x,y,z,c,id,j,slant=0){
   const {item,ball,bar,eco}=a
   const ang=j*2.39996
   const flower=id==='stalk',lavender=id==='lavender',rose=id==='rose'
   const dx=x+slant,dz=z+.064*sin(ang),h=y+.031+r()*.107
   const leaf=0x547832
   bar(x,y-.316,z,dx,h,dz,.0064,leaf,STEM,true)
   for(let s of S){
      item('leaf',x+slant*.43+s*.039,y-.091+r()*.14,z+.013*s,.081,.167,.047,shade(leaf,1.11-r()*.42),LEAF,ang+s,.461,s*.735)
   }
   if(lavender){
      ball(dx,h,dz,.041,.172,.038,c,PETAL,ang,.149,slant*1.73)
      return
   }
   const count=flower?(eco?7:10):rose?(eco?5:8):eco?5:7
   const size=(flower?1.37:rose?.82:1)*(.913+r()*.184)
   const tilt=sin(ang)*.218+.505
   for(let i=0;i<count;i++){
      const t=pi*2*i/count+ang,offset=size*(rose?.0194:.031)
      item('leaf',dx+cos(t)*offset,h-sin(t)*offset*sin(tilt),dz+sin(t)*offset*cos(tilt),
         size*.052,size*(rose?.056:.075),size*.032,
         shade(c,1.022+.084*cos(t)),PETAL,half-t,.96-tilt*sin(t),.219)
   }
   ball(dx,h+.009,dz+.015,size*.052,size*.044,size*.057,flower?0x522f1b:rose?shade(c,.79):gold,PETAL,ang,-.28)
}
function bunch(a,r,x,y,z,id,c,n=8){
   const {item,ball,eco}=a
   const radish=id==='radish',carrot=id==='carrot'
   const p=[0x4a7140,0x426937,0x809738,0x629444,0x387534],theta=r()*.183-.091
   const g=radish||carrot?p[(r()*5)|0]:c
   if(radish){
      ball(x,y+.032,z,.096,.082,.093,c,SKIN,0,0,theta)
      item('root',x,y+.021,z+.062,.022,.067,.026,cream,STEM,0,-1.266,theta)
   }else if(carrot){
      item('root',x,y+.031,z+.062,.062,.211,.061,c,STEM,0,-1.336,theta)
   }else{
      item('root',x,y+.037,z+.071,.052,.237,.062,0xabb97a,STEM,.089,-1.183,theta)
   }
   const count=radish||carrot?min(n,eco?1:2):eco?3:6
   for(let j=0;j<count;j++){
      const t=(j-(count-1)/2)*.031
      item('leaf',x+t,y+.081+.035*r(),z-.084+r()*.032,
         (radish||carrot?.071:.113),.227+r()*.056,.077,shade(g,.867+r()*.26),LEAF,
         .224*sin(x*31.3+j),-1.217+r()*.35,-t*4.31)
   }
}
function baker(a,r,x,y,z,c,id,t=0){
   const {ball,box,item,eco}=a
   if(id==='baton'){
      ball(x,y+.044,z,.113,.103,.361,c,CRUST,t,.0317)
      for(let i=-1;i<=1;i++){
         box(x+i*.09*sin(t),y+.089-abs(i)*.009,z+i*.09*cos(t),.072,.012,.011,0xe7b570,CRUST,t+.376,.088)
      }
   }else if(id==='twist'){
      for(let i of S)item('ring',x+.035*i,y+.032,z,.099,.112,.124,c,CRUST,t-.412*i,.067*i,.144)
      box(x,y+.051,z+.009,.031,.025,.101,c,CRUST,t-.829)
   }else if(id==='pastry'){
      item('ring',x,y+.029,z,.119,.134,.117,c,CRUST,t,.071)
   }else{
      ball(x,y+.056,z,.197,.126,.17,c,CRUST,t,.03)
      for(let i=0;i<(eco?1:3);i++){
         box(x+(i-1)*.039,y+.116-abs(i-1)*.008,z,.013,.009,.092,0xf2c68b,CRUST,t+.415)
      }
   }
}
function pantry(a,r,x,y,z,c,id,mode,t=0){
   const {item,box,pill,ball,eco}=a
   if(mode==='bottle'||mode==='jar'){
      const bottle=mode==='bottle',h=bottle?.243:.123,d=bottle?.083:.102
      item(bottle?'bottle':'tin',x,y+h*.5,z,d,h,d,c,id==='milk'?WAX:GLASS,t)
      const band=shade(id==='honey'?gold:id==='kimchi'?red:id==='cider'?0xe8c850:cream,.948)
      pill(x,y+h*.37,z,d+.005,h*.221,d+.005,band,CLOTH)
      pill(x,y+h+.006,z,bottle?.037:.108,.018,bottle?.037:.108,bottle?dark:0xbba57b,METAL)
   }else if(mode==='wheel'){
      pill(x,y+.049,z,.207,.087,.211,c,WAX,t)
      pill(x,y+.065,z,.216,.015,.217,0xb87734,WAX,t)
      pill(x,y+.097,z,.126,.008,.129,0xebe1c0,WAX,t)
   }else if(mode==='caps'){
      if(id==='eggs')ball(x,y+.033,z,.055,.072,.055,c,WAX,t,.183)
      else{
         pill(x,y+.027,z,.032,.047,.033,0xeee3d1,WAX)
         ball(x,y+.057,z,.097,.064,.092,c,WAX,t,.151)
      }
   }else if(mode==='cooler'){
      if(id==='fish'){
         ball(x,y+.029,z,.091,.065,.286,c,GLASS,t,.049)
         item('leaf',x,y+.034,z-.155,.097,.103,.084,shade(c,.73),SKIN,0,-half,.64)
         ball(x+.024,y+.056,z+.093,.015,.013,.018,dark,GLASS)
      }else{
         box(x,y+.017,z,.149,.036,.191,c,SKIN,t)
         box(x,y+.038,z,.069,.009,.055,paper,CLOTH,t)
      }
   }else if(mode==='yarn'){
      ball(x,y+.052,z,.139,.139,.192,c,TWINE,t,.121)
      pill(x,y+.053,z,.144,.063,.146,cream,CLOTH,t,half)
   }else if(mode==='herbs'){
      item('tub',x,y+.045,z,.121,.092,.126,coal)
      for(let j=0;j<(eco?4:9);j++){
         const t=j*2.39+r()*.45
         item('leaf',x+.041*cos(t),y+.117+r()*.049,z+.041*sin(t),.054,.149,.049,shade(c,.85+r()*.31),LEAF,t,.431,.377)
      }
   }
}
function orchard(a,r,x,y,z,c,id,n=0){
   const {ball,box,eco}=a
   const pear=id==='pear',tomato=id==='tomato'
   const d=.092+.014*r(),h=tomato?d*.867:pear?d*.978:d*.937
   const ry=(n+r())*1.137
   if(id==='apple'){
      a.item('pome',x,y+h*.431,z,d,h,d,c,SKIN,ry,.021,-.097)
      box(x,y+h*.86,z,.007,.039,.007,bark,STEM,.13,.117,.153)
      a.item('leaf',x-.026,y+h*.904,z+.008,.029,.059,.018,0x516e39,LEAF,ry,1.236,.562)
      return
   }
   ball(x,y+h*.52,z,d,h,d,c,SKIN,ry,.043,-.097)
   if(pear)ball(x-.008,y+h,z,d*.696,d*.881,d*.691,c,SKIN,ry,.071,.143)
   if(!eco&&(!n||n%3!==1)){
      box(x-.004,y+h*(pear?1.449:.99),z,.007,.037,.006,tomato?0x325327:bark,STEM,0,.053,.217)
      if(tomato||n%5===0){
         box(x+.008,y+h*.979,z+.003,.052,.008,.014,0x62713b,STEM,ry,.027,.099)
      }
   }
}
function single(a,r,x,y,z,id,c,mode,t=0,j=0){
   if(mode==='roots')bunch(a,r,x,y,z,id,c)
   else if(mode==='bread')baker(a,r,x,y,z,c,id,t)
   else if(mode==='fruit')orchard(a,r,x,y,z,c,id,j)
   else pantry(a,r,x,y,z,c,id,mode,t)
}
function produce(a,q){
   const {k,near,eco,B,G,box,pill,item,ball,bar,pieces,board}=a
   if(!near)return
   const p=q.p,r=k.rng(33675+q.id*6991),limit=q.w*.5-.281,slots=q.w>3.561?5:4
   const span=2*limit/slots,display=dims(q.crop),booth=p.id%4
   if(display==='leaflet'){
      B(0,1.22,-.938,2.23,1.044,.074,green)
      board('b',0,1.364,-.891,2.073,.376)
      pieces(q,25,()=>{
         for(let i=-3;i<4;i++){
            const x=i*.326
            box(x,.842,.976,.237,.083,.271,paper,CLOTH,-.122+.034*i)
            box(x,.89,.976,.177,.013,.223,i%2===0?green:0xbfd196,CLOTH,-.122+.034*i)
            box(x,.902,1.023,.133,.009,.012,cream,CLOTH,-.122+.034*i)
         }
         for(let i=-2;i<=2;i++){
            const x=i*.399
            box(x,.994,-.876,.298,.223,.016,0xeddcc4)
            box(x,1.053,-.862,.196,.014,.014,dark)
            box(x,1.034,-.862,.211,.008,.014,green)
         }
         box(.794,.953,.574,.386,.31,.047,slate,0,0,-.171)
         box(.794,.935,.61,.344,.269,.019,0x374242,0,0,-.171)
      })
      return
   }
   if(q.layout)q.layout(a,q)
   else for(let i=0;i<slots;i++){
      const id=slots===5&&i===4&&p.crop.length>1?p.crop[(q.j+1)%p.crop.length]:
         (q.primary&&p.crop.length>1&&p.w<4&&i>1?p.crop[1]:q.crop)
      const mode=dims(id),shades=goods[id][4],color=shades[(i+q.id)%shades.length]
      const u=span*(i-(slots-1)*.5),wid=span-.033,depth=.656,z=.811,y=.799
      const rim=metalTins.includes(mode)?steel:booth===0?coal:booth===1?oak:booth===2?0x87623e:0x355045
      const leaves=mode==='flowers',root=mode==='roots',wood=mode==='fruit'||mode==='caps'
      if(leaves){
         const yj=y+(i%2)*.061
         B(u,y+.072,z,wid-.014,.135,.571,bark)
         board(id,u,y+.104,1.131,.318,.169,0,-.171)
         pieces(q,25.7,()=>{
            for(let l of S){
               const x=u+l*wid*.232
               item('tub',x,yj+.221,z,.281,.378,.291,i%2?slate:steel,METAL)
               pill(x,yj+.406,z,.294,.04,.304,metal,METAL)
               pill(x,yj+.431,z,.27,.013,.28,coal)
               ball(x,yj+.534,z,.272,.241,.241,0x355533,LEAF)
               ball(x,yj+.689,z,.246,.146,.243,color,PETAL)
            }
         })
         pieces(q,14.9,()=>{
            const n=id==='lavender'?13:eco?4:8
            for(let l of S)for(let j=0;j<n;j++){
               const theta=2.39996*j+q.id
               const x=u+l*wid*.232+.099*cos(theta)
               bloom(a,r,x,yj+.692,z+.096*sin(theta),shade(color,.928+r()*.106),id,j,.035*cos(theta))
            }
         })
         continue
      }
      const base=mode==='bottle'||mode==='jar'||mode==='wheel'||mode==='herbs'?.856:wood||root?.922:.898
      B(u,y+.043,z,wid,.084,depth,rim)
      if(wood||root||mode==='cooler')B(u,y+.093,z,wid-.041,.071,.604,shade(color,.659))
      pieces(q,26.41,()=>{
         for(let s of S){
            box(u+s*(wid-.015)*.5,y+.095,z,.019,.181,.649,rim,WOOD)
            if(wood||mode==='cooler'){
               box(u,y+.095,z+.319*s,wid-.051,.094,.035,rim,WOOD)
               box(u,y+.153,z+.319*s,wid-.012,.028,.036,shade(rim,1.19),WOOD)
            }
         }
         if(p.id%3===1&&mode==='fruit'&&i%2===1){
            box(u,1.106,1.113,.02,.382,.015,oak,WOOD,.037,-.069)
         }
         if(mode==='cooler')box(u,y+.103,z,wid-.04,.059,.58,0xd2dcd7,GLASS)
         if(mode==='fruit'||mode==='roots'){
            for(let l=-3;l<=3;l++)box(u+l*.104*wid,y+.083,1.155,.016,.049,.011,dark)
         }
         if(mode==='bottle'||mode==='jar'||mode==='wheel'){
            box(u,y+.131,.614,wid-.047,.131,.265,ply,WOOD)
         }
      })
      if(p.id%3===1&&mode==='fruit'&&i%2===1)board(id,u,1.244,1.145,.239,.129,0,-.191,(r()-.5)*.176)
      const [nx,nz]=mode==='fruit'?[5,5]:root?[id==='carrot'?7:5,2]:
         mode==='bread'?[id==='baton'?4:id==='bread'?2:3,id==='baton'?1:id==='bread'?3:4]:
         mode==='wheel'?[2,2]:mode==='herbs'?[3,3]:mode==='caps'?[6,5]:
         mode==='cooler'?[3,2]:mode==='yarn'?[3,3]:[4,3]
      const dz=.584/nz,dx=(wid-.035)/nx
      // Each display has a back row and a crest. Hide only the lower,
      // less exposed objects as the viewer recedes along the aisle.
      for(let close of [false,true])pieces(q,close?12.8:21.681,()=>{
         for(let n=0;n<nx*nz;n++){
            const j=n%nx,l=floor(n/nx)
            if(close!==(l>0&&l<nz-1&&(n+l)%3!==0))continue
            const x=u+(j-(nx-1)*.5)*dx+(r()-.5)*(wood?.032:.017)
            const v=z+(l-(nz-1)*.5)*dz+(r()-.5)*(wood?.036:.023)
            const c=shade(color,.862+r()*.184)
            let h=base+(wood?r()*.019:0)
            if(l===0&&(mode==='bottle'||mode==='jar'||mode==='wheel'))h+=.141
            if(id==='carrot'&&l===1)h+=.034
            single(a,r,x,h,v,id,c,mode,(r()-.5)*.148,n)
         }
         if(close||eco)return
         if(wood||root||mode==='bread'){
            const nx2=max(1,nx-1),nz2=root||mode==='bread'?1:max(1,nz-2)
            for(let j=0;j<nx2*nz2;j++){
               const x=u+dx*((j%nx2)-(nx2-1)*.5)
               const v=z+dz*(floor(j/nx2)-(nz2-1)*.5)-.038
               const c=shade(color,.874+r()*.183)
               const dh=mode==='bread'?(id==='bread'?.096:.068):mode==='caps'?.052:.079
               single(a,r,x,base+dh,v,id,c,mode,(r()-.5)*.172,j)
            }
         }
      })
   }
   if(q.primary&&p.cat>=0){
      B(0,.753,1.441,.427,.077,.33,oak)
      B(0,.8005,1.446,.419,.018,.316,linen)
      pieces(q,23,()=>{
         for(let s of S)bar(s*.162,.521,1.261,s*.167,.731,1.574,.013,metal,METAL,true)
      })
      pieces(q,24.1,()=>sample(a,p,0,.809,1.439),p)
   }
}
function sample(a,p,x,y,z){
   const id=p.main,mode=dims(id),c=goods[id][4][0],r=a.k.rng(561971+p.id*197)
   if(mode==='flowers'){
      a.item('tub',x,y+.068,z,.143,.134,.148,0xa17b55,WOOD)
      for(let j=0;j<5;j++)bloom(a,r,x+.042*cos(j*2.4),y+.299,z+.041*sin(j*2.4),c,id,j,.031*cos(j*2.4))
      return
   }
   if(mode==='roots'){
      for(let i=-1;i<=1;i++)bunch(a,r,x+i*.081,y,z,id,c)
      return
   }
   if(mode==='caps'){
      a.box(x,y+.028,z,.206,.052,.151,0x898876,CLOTH)
      for(let i=0;i<6;i++)pantry(a,r,x+((i%3)-1)*.067,y+.027,z+floor(i/3)*.055-.028,c,id,mode)
      return
   }
   single(a,r,x,y,z,id,c,mode,.147)
}

// Delivery line along 17th and the west kerb. The cab and windshield
// share one section so even an oblique view reveals the rake of the glass.
function delivery(a,t,i){
   const {k,T,B,G,P,near,eco,lod,board,box,pill,bar,pieces,spot}=a
   const c=[0xe7e5df,0xf0efdf,0xabb0ab,0xdad7cc,0x454d50,0xebe5d7,0xcfdbd9][i%7]
   const cargo=i%3===0||i===4||i===8,r=co=>shade(co,.867)
   const h=cargo?2.871:2.397,W=cargo?2.107:1.987
   const farm=near&&farms.filter(p=>p.cat!==-1).sort((u,v)=>hypot(u.x-t.x,u.z-t.z)-hypot(v.x-t.x,v.z-t.z))[0]
   B(0,(h+.659)*.5,-.998,W,h-.659,3.673,c)
   B(0,.574,-.063,1.963,.452,5.392,r(c))
   B(0,.947,1.718,1.939,.631,2.123,c)
   if(lod>1){
      B(0,1.61,1.442,1.94,1.181,1.231,r(c))
      return
   }
   const top=2.223,glass=0x384b50
   const ext=[[-.977,1.213,.879],[.977,1.213,.879],[.977,1.213,2.478],[-.977,1.213,2.478],
      [-.929,top,.873],[.929,top,.873],[.929,top,1.941],[-.929,top,1.941]]
   const g=new T.BufferGeometry()
   const p=[],ix=[]
   for(let [a,b,c,d] of [[1,0,4,5],[2,1,5,6],[3,2,6,7],[0,3,7,4]]){
      let n=p.length/3
      for(let j of [a,b,c,d])p.push(...ext[j])
      ix.push(n,n+1,n+2,n,n+2,n+3)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
   k.add(g,glass);g.dispose()
   B(0,top,1.421,1.946,.088,1.102,c)
   B(0,.586,2.767,1.977,.207,.161,dark)
   B(0,.57,-2.847,W+.011,.193,.136,dark)
   const geo=new T.CylinderGeometry(.352,.352,.208,near?12:7)
   geo.rotateZ(half)
   const M=new T.Matrix4()
   for(let s of S){
      for(let z of [-1.986,1.986]){
         k.add(geo,0x232322,M.makeTranslation(s*.927,.349,z))
      }
      B(.948*s,1.744,2.221,.071,1.19,.078,c,0,-.47)
      B(.955*s,1.691,.946,.081,1.072,.12,c)
      if(!near)continue
      B(.737*s,1.017,2.791,.387,.184,.042,0xdad9bf)
      B(.736*s,.929,-2.859,.161,.292,.038,0x963129)
      B(W*.502*s,h-.053,-.996,.047,.113,3.732,metal)
      B(W*.502*s,.722,-.997,.041,.097,3.71,steel)
      B(W*.502*s,.871,-.986,.015,.088,3.633,i%2?green:0x904337)
      if(i%2===0)board(farm,W*.5*s+.017,1.675,-.993,2.727,.467,s*half)
   }
   geo.dispose()
   if(!near)return
   spot(0,.043,W+1.179,6.993,.018)
   B(0,1.667,-2.846,1.867,1.816,.041,r(c))
   B(0,.973,2.799,.973,.268,.034,coal)
   pieces(t,38,()=>{
      for(let s of S){
         for(let z of [-1.986,1.986]){
            pill(s*1.043,.349,z,.431,.044,.431,steel,METAL,0,0,half)
            pill(s*1.073,.349,z,.331,.034,.331,metal,METAL,0,0,half)
            pill(s*1.094,.349,z,.132,.036,.132,iron,METAL,0,0,half)
            if(!eco)for(let j=0;j<6;j++){
               const t=j*pi/3
               pill(s*1.096,.349+.113*cos(t),z+.113*sin(t),.05,.016,.05,coal,METAL,0,0,half)
            }
         }
         bar(s*.967,1.494,2.204,s*1.142,1.588,2.061,.023,dark,0,true)
         box(s*1.164,1.676,2.034,.169,.277,.092,coal,VEHICLE,s*.231)
         box(s*1.164,1.676,1.979,.149,.233,.022,slate,GLASS,s*.231)
         box(s*.986,1.182,1.219,.029,.042,.226,dark,METAL)
         box(s*.979,.902,1.37,.024,.417,.856,r(c),VEHICLE)
         box(s*.982,1.31,1.652,.023,.073,1.335,steel,METAL)
         box(s*.912,1.209,-2.899,.047,.667,.073,metal,METAL)
         box(s*.176,1.29,-2.893,.166,.055,.046,dark,METAL)
         for(let y of [1.127,1.817,2.134]){
            box(s*.882,y,-2.919,.115,.061,.051,iron,METAL)
         }
         bar(.473*s,1.296,2.462,.391*s+.339,1.423,2.391,.017,coal,0,true)
         box(s*.867,.954,2.831,.183,.045,.026,0xe08c3c,GLASS)
         box(s*.733,1.041,2.825,.236,.082,.027,0xe6e2cb,GLASS)
      }
      box(0,1.572,-2.879,.043,1.617,.057,dark)
      if(cargo){
         for(let j=0;j<11;j++)box(0,.939+j*.137,-2.892,1.612,.012,.019,0x858783,METAL)
      }else for(let s of S){
         box(s*.438,1.811,-2.874,.67,.561,.047,glass,GLASS)
      }
      for(let j=0;j<4;j++)box(0,.864+j*.063,2.833,.961,.019,.026,metal,METAL)
      for(let s of S){
         box(0,.645,s>0?2.871:-2.937,.333,.151,.025,gold,METAL)
         for(let j=0;j<6;j++)box(-.111+.043*j,.648,s>0?2.893:-2.962,.018,.069,.009,dark)
      }
      if(cargo)box(0,h+.114,-2.061,.943,.226,.617,0xc6c5bb,VEHICLE)
   })
}

function picnic(a,t){
   const {B,G,near,board,box,pill,bar,pieces,spot}=a
   spot(0,0,2.923,2.283)
   for(let i=-2;i<=2;i++)B(0,.748,.146*i,2.062,.066,.137,i%2===0?0x96704f:0xa87b4a)
   for(let s of S){
      B(.729*s,.294,0,.071,.074,1.51,iron)
      for(let d of S){
         B(.771*s,.347,d*.351,.076,.776,.063,iron,0,-d*.453)
         B(0,.43,.636*d+s*.071,2.033,.072,.129,oak)
      }
      B(0,.559,.369*s,1.747,.26,.04,bark)
      if(near)board('picnic',0,.562,.395*s,1.711,.241,s>0?0:pi)
   }
   if(!near)return
   pieces(t,39,()=>{
      box(0,.787,0,1.573,.008,.628,0x963627,STRIPE)
      for(let i=0;i<4;i++){
         const x=(i-1.5)*.381
         pill(x,.798,0,.327,.008,.327,linen,WAX)
         pill(x,.805,0,.273,.007,.272,paper,WAX)
      }
      for(let s of S){
         for(let d of S){
            pill(.917*s,.471,d*.701,.023,.013,.023,metal,METAL)
            for(let y of [.611,.095])box(.771*s,y,d*(y>.4?.212:.496),.096,.064,.081,steel,METAL)
         }
      }
   })
   for(let p of farms)if(p.cat>=0){
      pieces(t,36,()=>sample(a,p,(p.cat-1.5)*.381,.811,0),p,t)
   }
}

function model(k,lod){
   const a=kit(k,lod)
   const put=(q,fn)=>a.G(q.x,0,q.z,q.yaw,fn)
   if(lod>1){
      for(let i=0;i<bays.length;i+=18)phase(k,function peaks(){
         for(let j=i;j<min(i+18,bays.length);j++)put(bays[j],()=>canopy(a,bays[j]))
      })
      phase(k,function vans(){
         for(let i=0;i<trucks.length;i++)put(trucks[i],()=>delivery(a,trucks[i],i))
      },a.install)
      return
   }
   for(let q of bays)phase(k,function marketStand(){put(q,()=>{canopy(a,q);produce(a,q)})})
   for(let i=0;i<trucks.length;i++)phase(k,function marketDelivery(){put(trucks[i],()=>delivery(a,trucks[i],i))})
   if(lod<2)for(let t of tables)phase(k,function marketTable(){put(t,()=>picnic(a,t))})
   phase(k,a.install)
}

L.unionMarket={
   label:'Union Square Greenmarket',bins:[],lon:-73.9903291008273,lat:40.73587687951276,north:29,
   w:132,depth:238,h:7,phased:true,phaseMid:true,phaseFar:true,nearRange:179,midRange:296,block,
   build(k,b,lod=0){k.group(b.x,F,b.z,b.ry,()=>model(k,lod))},
   prepareView(group,eye,site){
      const c=groups.get(group)
      if(!c?.arrays.length)return
      gaze(c,...site.toLocal(eye.x,eye.z),eye.y-site.Y-F)
   }
}
window.UnionMarket={active:true,attach,stop}
if(L.union)attach(L.union)
})()
