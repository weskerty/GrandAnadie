// Manhattan biscuit factory and the old market district. Coordinates in the
// shared High Line station frame, before its southward anchor shift.
;(()=>{
'use strict'
const {PI:pi,sin,cos,atan2,max,min,abs,hypot,floor,ceil}=Math,H=pi/2,S=[-1,1]
const bins=[1012541,1090217,1012535,1012237,1012238,1012214,1012215,1012193,1012194,1012195,1084973,1012196,1080263,1012197,1012198,1012183,1012157,1080258,1080257,1011691,1087054,1080222].map(String)
const Ox=395,Oz=1464,X=439.35,Z=1251.46
// Floor tile termination and full-depth granite sill under the 9th Ave
// canopy. The lot falls away before the surveyed sidewalk begins.
const tiledEdge=X-36.851+74.393/2,sillDepth=1.58
const iron=0x323233,black=0x201e20,stone=0xaaa298,cream=0xe6d9b9,bronze=0x996646,wood=0x765039,patina=0x648281,
      amber=0xe8b773,red=0xb53125,brick=0x914735,brown=0x684035,soot=0x484848,ivory=0xeadfca
const arches=[12.54,31.4,51.26]
// Looking west from Ninth Avenue, x runs right toward W 16th and d runs
// into the market. The last bay fits between two viaduct columns.
const end=X-195.75,exit=-5.38,fountain=[-1.64,113.31]
const rooms=[
 [72.477,92.5,0,3.57],[92.5,102.7,-.82,4.96],[102.7,121.6,.21,6.39],
 [121.6,151.8,.65,3.68],[151.8,175.6,-.67,6.35],[175.6,191.6,-3.4,4.28],
 [191.6,214.3,exit,3.66],[214.3,end,exit,3.59]
]
const hallFloor=.108
// Each row runs from east to west, W 15th side followed by W 16th.
const tenants=[
 [[[79.45,0],[86.21,1],[92.5,2]],[[83.9,8],[92.5,6]]],
 [[[102.7,3]],[[102.7,7]]],
 [[[111.2,4],[121.6,5]],[[112.94,9],[121.6,10]]],
 [[[131.8,14],[140.41,15],[151.8,16]],[[130.43,11],[140.12,12],[151.8,13]]],
 [[[164.1,18],[175.6,19]],[[175.6,17]]],
 [[[191.6,20]],[[183.1,21],[191.6,22]]],
 [[[202.32,23],[214.3,24]],[[203.5,25],[214.3,26]]],
 [[[end-1.63,27]],[[end-1.63,27]]]
]
// Name, small type, enamel ground, painted letters and inventory family
// (hot kitchen, drinks, bakery, seafood, books, clothing, home, ice cream).
const counters=[
 ["Amy’s Bread","BAKERY   •   NEW YORK 1992",0x25587b,0xfff8df,2],
 ["CORKBUZZ","WINE STUDIO",0x392329,0xf7debb,1],
 ["MŌKBAR","KOREAN   •   RAMEN",0x262324,0xf8e6bd,0],
 ["LOS TACOS No. 1","TAQUERÍA    /    HECHO A MANO",0xf2e8c6,0xa82c18,0],
 ["PULLEY","COLLECTIVE   •   COFFEE",0x28332e,0xfcd99a,1],
 ["LOS MARISCOS","CEVICHE   •   TOSTADAS",0x145663,0xffeece,3],
 ["Chote Miya","INDIAN   STREET   FOOD",0xb7451f,0xffdf9f,0],
 ["Creamline","ALL  AMERICAN   •   DAIRY",0xddeae4,0x265d73,7],
 ["PRIVÉ","SAMPLE  SALE",0x17151a,0xf2ede4,5],
 ["La Devozione","PASTA   •   GRAGNANO",0x12363e,0xd9b773,0],
 ["CULL & PISTOL","OYSTER BAR",0xf2ede4,0x24363c,3],
 ["THE LOBSTER PLACE","SEAFOOD  MARKET  •  EST. 1974",0x182633,0xfffcf0,3],
 ["AYADA","THAI   •   NEW YORK",0x604023,0xffdf99,0],
 ["FRIEDMANS","LUNCH    /    DINNER",0x2c302e,0xedd3a6,0],
 ["Takumi Taco","JAPANESE   +   MEXICAN",0xf1e5ce,0x2c343d,0],
 ["T I N G S","KITCHEN",0x994633,0xfef0d4,0],
 ["MIZNON","MEDITERRANEAN   STREET   FOOD",0xcab47c,0x1c4231,0],
 ["PEARL RIVER MART","NEW YORK CITY   •   1971",0xce382b,0xffefe0,6],
 ["ARTECHOUSE","DIGITAL ART   •   NYC",0x262332,0xdcddff,6],
 ["Fat Witch","BROWNIES  •  BAKERY",0x312324,0xfff6de,2],
 ["Sarabeth’s","BAKERY   •   PRESERVES",0x274747,0xfff3dc,2],
 ["MARRAKESH","IMPORTS   •   HANDMADE",0xb0532b,0xffeaad,6],
 ["Eat Offbeat","FOOD   •   STORIES",0xe3ac47,0x242527,0],
 ["MAKI A MANO","SUSHI   •   HAND ROLLS",0x262422,0xffeee5,3],
 ["Chelsea Market Baskets","GIFTS   •   SPECIALTY FOOD",0x4d5633,0xfff3c6,6],
 ["POSMAN BOOKS","BOOKS   •   CARDS   •   GIFTS",0x73261d,0xfff6d2,4],
 ["L’Arte del Gelato","GELATO   •   SORBETTO",0xffeed7,0x882a2b,7],
 ["ARTISTS & FLEAS","FASHION    /    DESIGN    /    VINTAGE",0xb72d27,0xffd397,5],
 ["10th Avenue  →","EXIT    •    WEST 15TH STREET",0x282728,0xf7dfa9],
 ["←  9th Avenue","EXIT    •    WEST 16TH STREET",0x282728,0xf7dfa9],
 ["CHELSEA MARKET","NEW YORK CITY    /    75 NINTH AVENUE",0x252528,0xefd296],
 ["M A R K E T","C H E L S E A     /     N E W   Y O R K",0x262326,0xefd296]
]
const css=n=>'#'+n.toString(16).padStart(6,'0')
const browse=new Set([11,16,17,20,25,27])
const beds=[
 [463.82,1414.81,2.412,6.433],[463.82,1426.398,2.412,6.228],[463.82,1437.782,2.412,6.221],[463.82,1449.59,2.412,6.822],
 [463.72,1486.714,2.496,7.11],[463.72,1505.422,2.496,7.14],[463.72,1526.163,2.496,7.18],
 [464.15,1543.822,1.629,4.907],[470.959,1551.921,1.43,5.652],[479.212,1549.116,2.311,3.659]
]
const tables=[]
for(let j=0;j<4;j++)for(let i=0;i<(j===3?5:4);i++)tables.push([456.82+i*3.826+(j%2)*.69+(j===2&&i===0?.689:0),1391.559+j*4.439])
for(let i=0;i<4;i++)tables.push([460.148+(i%2)*.568,1419.464+i*8.851])
for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)tables.push([460.468+i*6.65+(j%2)*.631,1542.552+j*5.691])
function aisle(x,d){
 if(d>end-1.63)return abs(x-exit)<2.017
 if(d<72.477)return abs(x)<3.174
 for(let i=0;i<rooms.length;i++){
   const [a,b,c,w]=rooms[i]
   if(d<a-.25||d>b+.25)continue
   if(abs(x-c)>w-.354){
     if(abs(x-c)>w+1.911)return false
     let start=a
     for(const [stop,id] of tenants[i][+(x>c)]){
       if(d>start+.677&&d<stop-.677&&browse.has(id))return true
       start=stop
     }
     return false
   }
 }
 if(abs(x-fountain[0])<1.908&&abs(d-fountain[1])<1.917)return false
 return true
}
function walk(u,v,y){
 const x=u+Ox,z=v+Oz
 if(y>6)return null
 if(x>=439.52&&x<X+sillDepth&&abs(z-Z)<9.2965)return x<tiledEdge?.108:.024
 if(x>195.46&&x<tiledEdge&&abs(z-Z)<13.49)return hallFloor
 return null
}
function block(u,v,y){
 const x=u+Ox,z=v+Oz
 if(x>453.94&&x<482.31&&z>1388.14&&z<1562.92&&y<3.5){
   for(const [a,b,w,d] of beds)if(abs(x-a)<w*.5+.107&&abs(z-b)<d*.5+.107)return true
   for(const [a,b] of tables)if((x-a)**2+(z-b)**2<.302)return true
 }
 // The shallow trough is entirely outside the two entrance lanes.
 if(x>=439.52&&x<440.664&&z>Z-6.787&&z<Z-3.463&&y<1.01)return true
 if(x<=195.61||x>=439.52||z<=1219.81||z>=1282.27||y>14.11)return false
 if(y>7.11)return x>=213.86
 const d=X-x,a=Z-z,t=abs(a)
 if(d<1.35)return !(a>-.567&&a<.731||a> -4.424&&a< -3.104)
 if(d<6.08){
    const left=d<=3.5?-4.764:-4.764+1.59*min(1,(d-3.5)/1.895)
    return a<left||a>3.187
 }
 if(d>=66.99)return !aisle(a,d)
 if(d<67&&t<3.174){
    for(let h of arches)if(abs(h-d)<.412&&t>2.122)return true
    if(a< -2.841&&d>24.644&&d<30.546)return true
    if(a>2.711&&d>25.032&&d<30.102)return true
    return false
 }
 if(a<0&&d>15.26&&d<23.92)return t>6.81||t>4.48&&d>21.55
 if(a>0&&d>34.02&&d<42.94)return t>6.92||t>5.41&&d>41.155
 return true
}
const labels=[
 ['CHELSEA MARKET','#eacd8c',null],['75','#f8f4d1','#27211e'],['M O S C O T','#201d1a','#f6bf34'],
 ['FAT WITCH','#f4e7cf','#3e2723'],['BAKERY','#fff3dc','#4c2c21'],['LI-LAC  CHOCOLATES','#efd28e','#4b2626'],
 ['VERY FRESH NOODLES','#fff5e5','#bf3121'],['ANTHROPOLOGIE','#eae1d8','#343331'],['B U D D A K A N','#f1e8cb','#242122'],
 ['Chelsea Market','#efe5c9','#282523'],['FRESH  BREAD','#392317','#f3e0ba'],['N I N T H   A V E N U E','#f7d994','#202121'],
 ['STARBUCKS  RESERVE  ROASTERY','#e3c4a6','#282627'],['61','#f9efe7','#323136'],['A P P L E','#fffdf3','#2d2928'],
 ['CATCH','#f7df9a','#2f2625'],['RH','#f8f4e5','#212120'],['KOBRICK  COFFEE','#efebce','#312723'],
 ['G A N S E V O O R T','#f8dcb5','#2a2524'],['PASTIS','#ffe1bd','#ad3428'],['B R A S S E R I E','#9f3a2c','#e0ccac'],
 ['DINING  ROOM','#d6bb8c','#332726'],['R H   G U E S T H O U S E','#f3eadc','#252323'],['K R E W E','#f5ead9','#212224'],
 ['F R A M E','#fff7ed','#242324'],['B E L S T A F F','#1b1b1c','#d9d3c7'],['H E R M È S','#212120','#dfd0ac'],
 ['S O H O   H O U S E','#e3d3b1','#291e1b'],['SEPHORA','#f9f4ee','#161618'],['LOS  TACOS  No. 1','#f9e7bc','#873b23'],
 ['F I L A G A','#2b2d21','#eadaba'],['PIZZERIA','#efd5a1','#863b2a'],['Market   •   New York','#623222','#cbb68a'],
 ['HUDSON   STREET','#fff9e9','#243e3e'],['W 14 ST','#fff9e9','#243e3e'],['GANSEVOORT  ST','#fff9e9','#243e3e'],
 ['C H E L S E A   M A R K E T','#c8bd99','#242321'],['S E E D   +   M I L L','#2d2723','#e6dfce'],
 ['B R O W N I E S','#4d2c21','#f3e6c5'],['FINE   EYEWEAR','#f8d267','#342820'],
 ['DAMSELFLY    FLOWERS','#eddabe','#18322b'],['MARKET  POP-UP','#fefaf0','#6b3c2f'],['BAKERY  •  FRESH DAILY','#543426','#f2cc92'],['COFFEE  •  TEA','#e1ebde','#314137'],
 ["69   R & L   RESTAURANT   69","#f3e6ce","#265046"],
 ["KREWE","#171515","#f1ecdd"],
 ["E Y E W E A R","#23201d","#f1ecdd"],
 ["63","#db9058","#432620"],
 ["MOORER","#e8decd","#262325"],
 ["R H     G U E S T H O U S E","#e4bf78",null],
 ["Aēsop","#e6ddbe","#514233"],
 ["SAINT LAURENT","#f4f2eb","#242322"],
 ["BOTTEGA   VENETA","#ead9be","#442b20"],
 ["52   OUVERT  TOUS  LES  JOURS","#92271b","#e5bc88"],
 ["DÉJEUNER   •   DÎNER  52","#96291e","#e5bf95"],
 ["P A S T I S","#fbe4b9","#a33427"],
 ["DINING   ROOM","#e2d1ac",null],
 ["LE  MENU","#43291f","#eae1cc"],
 ["S P É C I A L I T É S","#30251c","#ebdfc7"],
 ["N E W    Y O R K","#f4e7cd","#343031"],
 ["63     GANSEVOORT","#dabf95","#181917"],
 ["B E L S T A F F","#f7efe2","#252322"],
 ["F R A M E","#302415","#f2ead1"],
 ["Z E G N A","#f0eadb","#262321"]
]
const signRows=ceil(labels.length/4)
function mats(k,near,ry){
 const m={...k.shared.chelseaMarket},T=k.T,steps=[]
 // Reuse a tiny independent opaque noise tile. Reading all nine canvases
 // back with getImageData would synchronise the graphics queue at arrival.
 let grain
 function surfaceGrain(g,w,h,strength){
   if(!grain){
     const stamp=document.createElement('canvas')
     stamp.width=127;stamp.height=113
     const ctx=stamp.getContext('2d',{willReadFrequently:true})
     const d=ctx.createImageData(stamp.width,stamp.height),rng=k.rng(429)
     for(let i=0;i<d.data.length;i+=4){
        const v=rng()*255
        d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=255
     }
     ctx.putImageData(d,0,0)
     grain=stamp
   }
   g.save();g.globalAlpha=strength/255;g.globalCompositeOperation='overlay'
   g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);g.restore()
 }
 function tex(id,w,h,draw,opts={},scale=1){
   if(m[id])return m[id]
   steps.push(function marketSurface(){
     const r=k.rng(371+id.charCodeAt(0)),map=k.tex(w,h,(g,w,h)=>{
       const fill=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
       draw(g,w,h,fill,r,n=>surfaceGrain(g,w,h,n))
     })
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scale,1/scale)
     m[id]=new T.MeshStandardMaterial({map,roughness:.81,...opts})
   })
 }
 function finish(){
   steps.push(function marketLighting(){
     if(m.granite)m.granite.color.set(0xaaa39c)
     if(m.floor&&!m.floor.userData.hall)hallLight(k,m,ry)
     Object.assign(k.shared.chelseaMarket??={},m)
   })
   k.phases(...steps)
   return m
 }
 tex('sash',1024,1152,(g,w,h,f,r,noise)=>{
    for(let i=0;i<24;i++){
       const type=i>>2,j=i%4,shop=type===4||type===5,plate=type===3
       g.save();g.translate(j*256,128*type);g.beginPath();g.rect(0,0,256,128);g.clip()
       const ramp=g.createLinearGradient(0,0,9,128)
       ramp.addColorStop(0,shop?'#645047':plate?'#9ab0bf':'#758792')
       ramp.addColorStop(.71,shop?'#362924':plate?'#3b505a':'#45474a')
       ramp.addColorStop(1,shop?'#503a2e':'#2d2b29')
       f(0,0,256,128,ramp)
       for(let a=0;a<7;a++){
         const x=a*47-12,y=r()*43+14
         f(x,y,46,125,'#2b21213d');f(x,y,47,5,'#76564572')
         for(let b=0;b<3;b++)for(let t of [4,27])f(x+t,y+7+25*b,13,17,r()<.1?'#f5ca8173':'#17222e6e')
       }
       if(shop){
         f(0,14,256,107,'#201e1ca3')
         for(let x=0;x<260;x+=48){
           f(x+10,17,1,16,'#171418')
           f(x+6,33,8,3,'#ffe3aa')
           for(let i=0;i<3;i++){
             f(x,105-i*21,47,3,'#936343')
             for(let a=0;a<5;a++){
               let h=4+r()*13
               f(x+a*9,105-i*21-h,7,h,['#916445','#b4895e','#726455','#d0a76f','#675945'][floor(r()*5)])
             }
           }
         }
         if(type===5)for(let x of [32,119,196]){
            f(x,16,2,44,'#5e3923')
            const v=g.createRadialGradient(x,59,3,x,59,23);v.addColorStop(0,'#ffe5ac');v.addColorStop(.32,'#fbb971a8');v.addColorStop(1,'#efad5d00');f(x-24,34,48,48,v)
         }
       }else if(j){
          for(let x=0;x<254;x+=64)if(r()>.42){
            const b=15+r()*86
            f(x,0,63,b,plate?'#adaca95e':'#aea99aab')
            for(let y=1;y<b;y+=5)f(x,y,63,1,'#48454052')
          }
       }
       f(0,0,256,9,'#10131464');f(0,0,8,128,'#0d121542')
       let n=type===0?4:type===1?2:plate?2:3
       for(let x=0;x<=n;x++)f(x*256/n-2,0,4,128,'#211f1e')
       for(let y of type===2?[2,30,63,95,125]:plate?[1,125]:[1,type===1?58:36,125])f(0,y,256,3,'#1c1a19')
       if(!shop&&type===0)f(0,84,256,2,'#241e1f')
       for(let i=0;i<3;i++){f(0,5+i,256,1,'#d6d9dc1a');f(4+i,0,1,128,'#ccd4dd22')}
       g.restore()
    }
    // Last two rows of the sash sheet are deep workrooms. Pendant strips,
    // steel shop partitions and sunshades are seen behind the lower glass.
    const pic=k.rng(88126)
    for(let n=0;n<6;n++){
      g.save();g.translate((n%3)*340,768+192*floor(n/3));g.beginPath();g.rect(0,0,340,192);g.clip()
      const ceiling=g.createLinearGradient(0,9,0,180)
      ceiling.addColorStop(0,['#322a25','#393533','#473324','#1c2024','#b49876','#2d3033'][n])
      ceiling.addColorStop(.51,['#91715b','#585659','#785643','#322f29','#c0a384','#625a48'][n])
      ceiling.addColorStop(1,'#201f1f')
      f(0,0,340,192,ceiling)
      const vp=pic()*180+95
      for(let i=-2;i<8;i++){
        const x=i*65
        g.fillStyle=['#352c24','#271d17','#3d372e'][floor(pic()*3)]
        g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(.51*(x+8)+.49*vp,112);g.lineTo(.51*x+.49*vp,112);g.fill()
        if(i%3===1){
          g.strokeStyle='#b0a89b';g.lineWidth=3
          g.beginPath();g.moveTo(x+19,-5);g.lineTo(.51*(x+19)+.49*vp,112);g.stroke()
        }
      }
      for(let i=0;i<3;i++){
        const y=78+i*19,r=42+41*pic(),a=27+pic()*112
        f(0,y-4,340,4,'#241e1c')
        f(0,y+3,340,2,'#837664')
        for(let x=a;x<350;x+=r+36)f(x,y,r,3.4,'#ffdfb6')
      }
      for(let x=-20;x<380;x+=57){
        const y=121+pic()*19
        f(x+2,y,54,41,'#75878b')
        f(x+7,y,38,34,'#a39d8d')
        f(x-1,y+5,3,67,'#252626')
        f(x+17,y-2,3,44,'#515155')
        if(pic()>.31){
          f(x+6,y+19,26,19,'#252628');f(x+18,y+33,2,8,'#1a1917')
          f(x-3,y+39,56,9,'#5f4935')
        }
      }
      for(const x of [17,172,232]){
        const y=19+pic()*43
        f(x,0,1.9,y,'#191b1c')
        f(x+61,0,1.9,y,'#191b1c')
        f(x-7,y,75,8,'#45352a')
        if(n!==3){
          f(x-8,y+7,77,4.9,'#fff4cc')
          f(x-10,y+6,80,8,'#ffdea651')
        }
      }
      f(0,171,340,21,'#37322c')
      f(0,0,340,10,'#13151960')
      for(const [i,a,b] of [[0,0,85],[1,87,166],[2,255,85]]){
        const y=[.035,.87,.38,.02,.015,.058][n]+(i===0?.31:i===2?.184:0)*pic()
        if(y<.09)continue
        const tint=g.createLinearGradient(0,0,0,y*192)
        tint.addColorStop(0,'#594f45dc');tint.addColorStop(.21,'#b4afa7e7');tint.addColorStop(1,'#c5c4bce9')
        f(a,0,b,192*y,tint)
        f(a,192*y,b,4,'#847c72')
        for(let j=0;j<y*192;j+=3.7)f(a,j,b,.58,'#605c536c')
      }
      f(0,0,340,192,'#93b2cd25')
      g.restore()
    }
    noise(10)
 },{roughness:.353,emissive:0x585654})
 if(!m.sash)steps.push(function workLight(){m.sash.emissiveMap=m.sash.map})
 if(!near)return finish()
 const walls=window.CityRetailWalls?.(k),fashion=window.CityFashionStrip?.(k),cafe=window.CityCafeStrip?.(k)
 // Transparent cut-outs above y = 304, opaque tenant prints below it.
 // All lettering and close displays share one draw.
 const needPrint=!m.entrance
 tex('entrance',1536,1024,(g,w,h,f,r)=>{
   g.textAlign='center';g.textBaseline='middle'
   const write=(s,x,y,font,c,w)=>{g.font=font;g.fillStyle=c;g.fillText(s,x,y,w)}
   g.font='bold 108px Georgia'
   for(let i=8;i>0;i--){
     g.fillStyle=i===1?'#896437':'#4e361f'
     g.fillText('CHELSEA  MARKET',507+i,59+i,1003)
   }
   const gold=g.createLinearGradient(0,9,0,106)
   gold.addColorStop(0,'#fdf4cd');gold.addColorStop(.23,'#fff2b2')
   gold.addColorStop(.53,'#e3a651');gold.addColorStop(.61,'#ffdc80')
   gold.addColorStop(1,'#c38846')
   g.fillStyle=gold;g.fillText('CHELSEA  MARKET',507,59,1003)
   // Cast iron fanlights over the display windows.
   f(1,133,767,155,'#141613')
   g.lineWidth=3;g.strokeStyle='#4f4a41'
   for(let j=0;j<8;j++)for(let s=0;s<2;s++){
     const x=49+j*96,y=174+s*73
     g.beginPath();g.ellipse(x,y,44,33,0,0,2*pi);g.stroke()
     for(const side of S){
       g.beginPath();g.moveTo(x,y+31)
       g.bezierCurveTo(x-20*side,y+8,x+37*side,y+28,x+30*side,y-7)
       g.bezierCurveTo(x+25*side,y-29,x+8*side,y-11,x+18*side,y-7)
       g.stroke()
     }
   }
   write('7',865,201,'bold 158px Georgia','#3b352b',105)
   write('5',948,233,'bold 150px Georgia','#2d2923',102)
   write('7',862,198,'bold 158px Georgia','#837c64',105)
   write('5',945,230,'bold 150px Georgia','#686254',102)
   const leaf='#fbe2a9'
   g.strokeStyle=leaf;g.lineWidth=1.6;g.strokeRect(1032,8,196,284)
   write('S H O P',1129,32,'italic 15px Georgia',leaf,143)
   write('CHELSEA',1130,69,'500 39px Georgia',leaf,178)
   write('MARKET',1130,106,'500 39px Georgia',leaf,178)
   f(1049,130,167,1.6,leaf)
   for(const [i,s] of ['FRUIT & VEGETABLES','MEAT & SEAFOOD','BAKED GOODS','CHEESE & MILK','GELATO & ICE CREAM','COFFEE & TEA','WINE & SPIRITS','OILS, SALTS & SPICES'].entries())
     write(s,1130,149+i*17,'500 12px Arial',leaf,162)
   f(1240,3,290,293,'#241e18')
   g.strokeRect(1247,10,276,278)
   write('CHELSEA MARKET',1385,44,'bold 25px Georgia',leaf,251)
   write('N I N T H   A V E N U E',1385,89,'500 16px Arial',leaf,243)
   write('7 5',1385,152,'500 95px Georgia',leaf,218)
   write('N E W   Y O R K   C I T Y',1385,218,'500 14px Arial',leaf,257)
   write('F O O D   /   S H O P S',1385,256,'500 12px Arial',leaf,246)
   for(let j=0;j<12;j++){
     const x=j<6?512*(j%3):256*(j-6),y=j<6?304+240*floor(j/3):784,W=j<6?512:256
     f(x,y,W,240,['#683a22','#624b3b','#56372b'][j%3])
     for(let i=0;i<4;i++){
       f(x,y+54+i*56,W,6,'#e5c792')
       for(let u=0;u<W/19-1;u++){
         const b=12+r()*32
         f(x+8+19*u,y+54+i*56-b,14,b,['#a5734a','#d5b687','#402716','#788077'][floor(4*r())])
       }
     }
   }
 },{alphaTest:.37,roughness:.433,metalness:.056,emissive:0x707273,side:T.DoubleSide})
 if(needPrint)steps.push(function marketPhotos(){
   const m0=m.entrance
   m0.emissiveMap=m0.map
   m0.map.anisotropy=k.eco?2:6
   walls?.print(m0.map,[8,5,4,11,1,0].map((i,j)=>[i,512*(j%3),304+240*floor(j/3),512,240]))
   fashion?.print(m0.map,[5,3,2].map((i,j)=>[i,j*256,784,256,240]))
   cafe?.print(m0.map,[1,0,2].map((i,j)=>[i,768+j*256,784,256,240]))
 })
 tex('grasses',512,256,(g,w,h,f,r,grain)=>{
   g.lineCap='round'
   for(let j=0;j<2;j++){
     g.save();g.translate(j*256,0)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     for(let i=0;i<186;i++){
       const x=22+r()*212,dx=(x-128)*.54+r()*45-22
       const y=13+r()*126+abs(dx)*.62
       const hue=j?['#8e9e53','#607933','#aac071','#54662e','#799245']:['#c8be6d','#9f9658','#667042','#92a457','#a4a354']
       g.strokeStyle=i<77?'#44572d':hue[floor(r()*5)]
       g.lineWidth=j?1.13+r()*.9:1.41+r()*1.74
       g.beginPath();g.moveTo(128+(x-128)*.61,263);g.quadraticCurveTo(x-dx*.26,y+56,x+dx*.177,y);g.stroke()
       if(j)for(let k=0;k<8;k++){
         const u=k/8,v=x+dx*(.177-.34*u)
         g.beginPath();g.ellipse(v+6*(k%2?1:-1),y+u*97,12,4.41,k%2?-.713:.714,0,2*pi)
         g.fillStyle=hue[floor(r()*5)];g.fill()
       }
       if(i>145&&i%3===0){
         for(let n=0;n<6;n++){
           g.beginPath();g.ellipse(x+dx*.177+r()*6-3,y-n*4,2.27,4.41,dx*.008,0,2*pi)
           g.fillStyle=j?['#b099c1','#956393','#cfbacc'][n%3]:'#d1c886'
           g.fill()
         }
       }
     }
     g.restore()
   }
 },{alphaTest:.48,side:T.DoubleSide,vertexColors:true})
 tex('silk',256,256,(g,w,h,f,r,grain)=>{
   f(0,0,w,h,'#ededed')
   for(let x=0;x<w;x++){
     f(x,0,1,h,'rgba(55,32,19,'+(.22*(1-sin(x*pi/w))**2)+')')
     if(x%6===2)f(x,0,1,h,'#7539250b')
   }
   grain(12)
 },{roughness:.714,side:T.DoubleSide,vertexColors:true})
 tex('glaze',256,256,(g,w,h,f,r,grain)=>{
    f(0,0,256,256,'#938579')
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=i*64+32*(j%2),y=j*32
      f(x+1,y+1,62.5,30.6,['#eef0e6','#ecebe7','#fffcf2','#f2f4f3'][floor(4*r())])
      f(x+1,y+2,62,2,'#fffdf748')
      f(x+1,y+29,62,2,'#716e5b28')
    }
    grain(6)
 },{roughness:.227,vertexColors:true},1.189)
 tex('board',1024,640,(g,w,h,f,r,grain)=>{
   const menus=[
     ['TACOS','Carne asada','Adobada','Pollo asado','Nopal','Quesadillas','Mulitas','Agua fresca'],
     ['MARISCOS','Baja fish','Shrimp taco','Ceviche','Aguachile','Ostiones','Tostada','Bebidas'],
     ['MIZNON','Cauliflower','Lamb pita','Chickpeas','Eggplant','Tomato','Tahini','Lemonade'],
     ['WINE','Sparkling','Blanc','Orange','Rosé','Pinot noir','Syrah','Riesling'],
     ['LUNCH','Caesar','Grilled cheese','Pastrami','Burger','Fries','Soup','Pickles'],
     ['COFFEE','Espresso','Americano','Flat white','Latte','Cappuccino','Cold brew','Mocha'],
     ['BAKERY','Sourdough','Semolina','Baguette','Focaccia','Whole grain','Rye','Brioche'],
     ['MARKET','Bread','Seafood','Specialty food','Books','Home','Artists & Fleas','10th Avenue']
   ]
   for(let i=0;i<8;i++){
     const x=i%4*256,y=floor(i/4)*320,menu=menus[i]
     g.save();g.translate(x,y)
     const pale=i===0||i===1||i===7,ground=pale?'#f4e8c8':'#202425',ink=pale?'#3d2c2d':'#e9e2ca',accent=pale?'#b52718':'#edb768'
     f(0,0,256,320,ground)
     for(const e of [9,12]){
       f(e,e,256-e*2,1,ink);f(e,319-e,256-e*2,1,ink)
       f(e,e,1,320-e*2,ink);f(255-e,e,1,320-e*2,ink)
     }
     g.textAlign='center';g.fillStyle=accent;g.font='bold 38px Georgia';g.fillText(menu[0],128,57,194)
     f(35,68,186,3,accent)
     for(let j=0;j<7;j++){
       const y=98+j*27
       g.textAlign='left';g.fillStyle=ink;g.font='bold 19px Arial'
       g.fillText(menu[j+1],31,y,151)
       f(29,y+6,199,1,'#9e927966')
       g.textAlign='right';g.fillStyle=accent;g.font='bold 18px Georgia'
       g.fillText(i===7?'→':('0'+(j+1)),226,y)
     }
     g.textAlign='center';g.font='bold 14px Georgia';g.fillText('N E W    Y O R K',128,292)
     g.restore()
   }
   grain(15)
 },{emissive:0x120e08,roughness:.651})
 tex('corner',768,512,(g,w,h,f,r,grain)=>{
   // Hand-lettered corner windows, individual sign cans and a shutter.
   const path=(a,b,X,Y,U,V,u,v,color,d)=>{
     g.beginPath();g.moveTo(a,b);g.bezierCurveTo(X,Y,U,V,u,v)
     g.strokeStyle=color;g.lineWidth=d;g.stroke()
   }
   for(let i=0;i<6;i++){
     g.save()
     g.translate(i%3*256,floor(i/3)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     f(0,0,256,256,['#362437','#17324c','#392235','#202842','#1b1d20','#403b37'][i])
     if(i<3){
       const ink=i===2?'#d44b33':'#efc172'
       g.lineCap='round'
       for(let j=0;j<24;j++){
         const x=r()*256,y=r()*256
         f(x-3,y,6,1,'#dbc491');f(x,y-3,1,6,'#dbc491')
       }
       for(let j=0;j<3;j++){
         const z=j*67
         path(-4,48+z,318,103+z,122,-19+z,23,19+z,ink,9)
         path(23,19+z,4,32+z,144,99+z,259,89+z,'#f5ddb0',4.4)
       }
       g.font='italic bold '+(i===1?149:208)+'px Georgia';g.textAlign='center'
       g.lineWidth=12;g.strokeStyle='#422739';g.fillStyle='#ecb560'
       g.strokeText(['A','&','F'][i],126,184,196);g.fillText(['A','&','F'][i],126,184,196)
       for(let u=0;u<16;u++)f(16*u,239,12,7,u%2?'#e6c287':'#ae492e')
     }else if(i===3){
       for(let v=9;v<256;v+=15)for(const x of [10,243])f(x,v,3,3,'#f5ce88')
       f(22,21,212,2,'#ebb15d');f(22,229,212,2,'#ebb15d')
       g.textAlign='center'
       for(const [word,n,y] of [['ARTISTS',55,92],['&',45,144],['FLEAS',61,205]]){
         g.fillStyle='#f2c479'
         g.font='italic bold '+n+'px Georgia';g.fillText(word,128,y,199)
       }
     }else if(i===4){
       for(let j=0;j<6;j++){
         g.font='bold 36px Georgia';g.fillStyle='#fbd979';g.textAlign='center'
         g.fillText('MARKET'[j],32,36+j*38,45)
       }
       g.fillStyle='#deba73';g.font='bold 67px Georgia'
       g.fillText('88',152,142,93)
     }else{
       for(let j=0;j<42;j++){
         f(0,j*6,256,1,'#6f706c');f(0,j*6+2,256,3,'#363634')
       }
       for(let j=0;j<183;j++)f(r()*256,r()*256,1+r()*8,r()*31,j%2?'#fff1cc08':'#0a08090d')
     }
     g.restore()
   }
   grain(19)
 },{emissive:0x130d08,roughness:.604})
 tex('tenant',1536,1024,(g,w,h,f,r,grain)=>{
   for(const [i,[name,small,bg,fg]] of counters.entries()){
     const x=i%4*384,y=floor(i/4)*128,c=css(fg)
     f(x,y,384,128,css(bg))
     const serif=[0,1,3,4,5,7,9,10,11,16,19,20,21,24,25,26,30,31].includes(i)
     if(serif){
       f(x+12,y+12,360,1,c);f(x+12,y+115,360,1,c)
       f(x+12,y+12,1,104,c);f(x+371,y+12,1,104,c)
     }
     for(let k=0;k<23;k++)f(x+r()*377,y+3,1+r()*3,r()*110,'#dccab207')
     g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
     const italic=[0,7,9,19,20,26].includes(i)
     g.font=(italic?'italic ':'')+(i===1||i===8?'500 ':'900 ')+(name.length>13?41:63)+'px '+(serif?'Georgia':'Arial')
     g.fillText(name,x+192,y+55,342)
     g.font='600 15px Arial';g.fillText(small,x+192,y+95,318)
     for(const j of [-1,1])for(const k of [-1,1]){
       const u=x+192+j*173,v=y+64+k*45
       f(u-2,v-2,5,5,'#12111378');f(u-2,v-2,4,3,'#fffaea6d')
     }
   }
   grain(12)
 },{emissive:0x100c07,roughness:.49})
 // Repeatable recessed shelves painted at table height. Eight inventories
 // let the produce, paperbacks and wheel-thrown bowls share one draw call.
 tex('cases',1024,512,(g,w,h,f,r,grain)=>{
   const ellipse=(x,y,w,h,c,t=0)=>{g.beginPath();g.ellipse(x,y,w,h,t,0,pi*2);g.fillStyle=c;g.fill()}
   const jackets=['#605948','#8f3729','#b6a48d','#2e4348','#844e41','#e4ab58','#6c8362','#283749']
   const issues=['#efd6ae','#c34d30','#518389','#d19837','#7e251f','#eae7dc','#2e3a3a','#5094a3','#83542e']
   const pick=a=>a[floor(r()*a.length)]
   for(let t=0;t<8;t++){
     g.save();g.translate(t%4*256,floor(t/4)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     f(0,0,256,256,t===3?'#c0b7a8':'#201d1b')
     const rows=t===5?1:t===2||t===3?3:4
     for(let j=0;j<rows;j++){
       const H=250/rows,y=4+(j+1)*H
       f(0,y-H+6,256,8,'#130f0f')
       if(t===1||t===4||t===6){
         for(let x=3;x<251;){
           const W=(t===4?5:t===1?14:23)*(1+r()*.48),h=H*(.65+.25*r()),c=pick(issues)
           if(t===4){
             f(x,y-h,W,h,c);f(x+1,y-h+4,W-1,1,'#ffe0b7')
             for(let y0=y-h+8;y0<y-12;y0+=3)f(x+2,y0,W-3,1,'#281f22b0')
             f(x+1,y-7,W-2,4,'#ede4ce')
           }else if(t===1){
             const glass=pick(['#716023','#445032','#47221b','#80421e','#30402c'])
             f(x+1,y-h*.71,W-3,h*.71,glass)
             ellipse(x+W*.5-1,y-h*.71,W*.43,h*.12,glass)
             f(x+W*.3,y-h,W*.33,h*.34,glass)
             f(x+W*.28,y-h,W*.41,4,c)
             f(x+1,y-h*.48,W-3,h*.31,'#d4bb91')
             f(x+3,y-h*.32,W-7,2,c)
             f(x+2,y-h*.74,W*.14,h*.66,'#fff7da44')
           }else{
             for(let k=0;k<4;k++){
               const cy=y-9-8*k
               ellipse(x+W*.5,cy,W*.49,9,c)
               ellipse(x+W*.5,cy-2,W*.49,4,'#fff2d3')
               ellipse(x+W*.5,cy-3,W*.46,3,'#52473b')
             }
           }
           x+=W+1
         }
       }else if(t===5){
         f(0,21,256,4,'#c3936a')
         for(let x=-2;x<256;x+=28){
           const y0=y-H*(.53+.31*r()),c=pick(jackets)
           f(x+14,21,2,22,'#bbad91')
           ellipse(x+16,55,22,17,c)
           f(x+2,51,28,y0-12,c);f(x+5,63,5,y0-34,'#e9cfad1d')
           f(x+15,47,3,y0-14,'#211f223a')
           f(x+18,87,8,14,'#cfbd98')
         }
       }else{
         for(let x=0;x<256;x+=42){
           f(x+1,y-H+15,40,H-13,t===3?'#dfe3dc':'#715038')
           for(let q=0;q<12;q++){
             const u=x+8+26*r(),v=y-8-r()*(H-29)
             const c=t===2?pick(['#b36c2a','#d88b37','#b99051','#f3bd6e']):t===3?pick(['#af5234','#bfbeb0','#575c5a','#ea9465']):
              t===7?issues[(x/42+j)%9]:['#b44a23','#c5a657','#883c31','#698148','#db8b58','#9d652b'][x/42]
             ellipse(u,v,t===2?11:7,t===3?4:6,c,r()*pi)
             ellipse(u-2,v-2,4,2,'#fff5c547')
           }
           f(x+7,y-8,24,8,'#eee6ca');f(x+10,y-5,18,1,'#221f1d')
         }
       }
       f(0,y-2,256,6,'#62442e');f(0,y-2,256,2,'#c7a984')
       f(5,y-H+5,246,2,'#f4d698')
     }
     g.restore()
   }
   grain(18)
 },{emissive:0x211207,roughness:.6})
 tex('signs',1536,96*signRows,(g,w,h,f)=>{
   for(let [i,[txt,c,b]] of labels.entries()){
      let x=i%4*384,y=floor(i/4)*96
      if(b)f(x,y,384,96,b)
      g.textAlign='center';g.textBaseline='middle'
      g.font=(i%3===2?'600 ':'bold ')+(txt.length>12?'43':'68')+'px '+([0,1,4,9,16,18,19,21,22,26,33,34,44,47,48,49,50,52,53,54,55,56,57].includes(i)?'Georgia':'Arial')
      g.fillStyle=c;g.fillText(txt,x+192,y+51,363)
   }
 },{alphaTest:.45})
 tex('brick',512,512,(g,w,h,f,r,noise)=>{
   f(0,0,w,h,'#a5a5a5')
   const tones=Array.from({length:24},(_,i)=>'#'+(169+3*i).toString(16).repeat(3))
   for(let j=0;j<48;j++){
     const y=j*512/48
     for(let x=j%2?-14.222:0;x<512;x+=512/18){
       f(x,y,27.6,9.9,tones[floor(r()*24)])
       f(x,y,27.6,.9,'#1a181634')
       f(x,y+8,27.5,1,'#fff8e935')
     }
   }
   for(let n=0;n<690;n++)f(r()*w,r()*h,1+r()*4,r()*105,n%2?'#1c130c0c':'#fff5cf10')
   noise(44)
 },{vertexColors:true},3.817)
 tex('floor',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#605c56')
    for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
      f(x,y,127,127,['#8a8278','#847a71','#867c71','#7b756b'][floor(4*r())])
      for(let i=0;i<112;i++)f(x+r()*126,y+r()*124,r()*4,r()*3,i%2?'#1c0f1126':'#ffe7bf21')
    }
    noise(29)
 },{roughness:.412,emissive:0x2f1d10},4.594)
 tex('retail',1024,768,(g,w,h,f,r,noise)=>{
   for(let j=0;j<12;j++){
      const t=j>>1,odd=j%2
      g.save();g.translate((j%4)*256,floor(j/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip()
      const gradient=g.createLinearGradient(0,23,0,252)
      let mid=['#765336','#78634b','#bbab8b','#6e4830','#7d6447','#463d32'][t]
      gradient.addColorStop(0,'#252725');gradient.addColorStop(.71,mid);gradient.addColorStop(1,'#322d2a')
      f(0,0,256,256,gradient)
      for(let x=8;x<256;x+=62){
         f(x,14,53,163,'#211e1f8c')
         for(let p=0;p<4;p++)f(x,49+p*34,53,1,'#77614e')
      }
      for(let i=0;i<13;i++){
         const x=4+r()*240,y=19+r()*56
         const a=g.createRadialGradient(x,y,1,x,y,17)
         a.addColorStop(0,'#ffeab2');a.addColorStop(.2,'#edbc7a99');a.addColorStop(1,'#edaf5300')
         f(x-18,y-18,36,36,a)
      }
      if(t===0||t===3){
         for(let i=0;i<34;i++){
            const x=11+r()*229,y=45+r()*61
            f(x,y-17,1,17,'#d2a36690');f(x-2,y,4,7,'#ffdca0')
         }
         for(let i=0;i<4;i++){
            const x=i*82-22,y=151+r()*43
            if(t===3){
               f(x+4,y,68,24,'#45291e');f(x,y-6,78,7,'#e2cfaa')
               for(let n=0;n<5;n++)f(x+12*n,y-15,7,9,'#faf5d4')
               for(let s of [6,58])f(x+s,y+9,7,39,'#402913')
            }else{
               f(x,y,78,35,'#ba9f86');f(x+4,y+32,71,14,'#584537')
               for(let q=0;q<3;q++){f(x+4+q*24,y+6,21,21,q===1&&odd?'#6c4b3f':'#dfc7ae')}
               f(x+1,y+28,74,5,'#c8b79c')
            }
         }
      }else if(t===1){
         f(0,90,256,2,'#b39063')
         f(0,207,256,14,'#3c2d27')
         for(let p=0;p<11;p++){
            let x=p*26,h=59+r()*59
            f(x+5,90,1,14,'#dfc1a0')
            g.fillStyle=['#c7bda2','#362e22','#834132','#46342f','#756f5e'][floor(r()*5)]
            g.beginPath();g.moveTo(x+5,101);g.lineTo(x+16,105);g.lineTo(x+20,126);g.lineTo(x+14,131)
            g.lineTo(x+16,100+h);g.lineTo(x-2,100+h-.2);g.lineTo(x,131);g.lineTo(x-7,125);g.lineTo(x-3,104);g.fill()
            f(x+3,106,2,h-8,'#efcf9e44')
         }
         if(odd)for(let x of [59,192]){
            const v=g.createLinearGradient(x-14,90,x+18,98)
            v.addColorStop(0,'#7d7165');v.addColorStop(.5,'#ecd8bc');v.addColorStop(1,'#998677')
            g.fillStyle=v;g.beginPath();g.ellipse(x,92,7,10,0,0,pi*2);g.fill()
            f(x-4,100,8,9,v)
            for(let s of S){
               f(x+s*6-4,158,7,62,v)
               f(x+s*6-4,218,10,3,'#30281c')
               f(x+s*16-3,115,5,40,v)
            }
            let y=x>100?'#a0643f':'#d4bc98'
            g.fillStyle=y;g.beginPath();g.moveTo(x-11,106);g.lineTo(x-17,109);g.lineTo(x-20,129);g.lineTo(x-11,131);g.lineTo(x-21,181);g.lineTo(x+24,182);g.lineTo(x+12,131);g.lineTo(x+20,129);g.lineTo(x+15,109);g.lineTo(x+9,106);g.lineTo(x,121);g.fill()
            f(x-10,136,21,2,'#45341d');f(x-13,178,33,1,'#c9a477')
         }
      }else if(t===2){
         f(5,54,245,82,'#b1b6b1')
         for(let x=11;x<230;x+=54){f(x,65,46,52,odd?'#45525b':'#d5c9b9');f(x+6,69,35,32,'#deede5')}
         for(let x=16;x<239;x+=121){
            f(x,168,104,7,'#dab384')
            for(let a of [0,91])f(x+a,175,13,51,'#b88a58')
            for(let a of [6,44,72]){f(x+a,149,24,17,'#343c41');f(x+a-5,166,29,3,'#bdc7cb')}
         }
      }else if(t===4){
         for(let i=0;i<3;i++){
            const x=20+83*i
            let a=g.createLinearGradient(x,0,x+55,0)
            a.addColorStop(0,'#653721');a.addColorStop(.46,'#d7a16a');a.addColorStop(1,'#532f21')
            f(x,66,54,117,a);f(x+19,24,18,47,a);f(x-4,78,62,6,'#563529')
         }
         f(0,183,256,28,'#473025');f(0,178,256,5,'#c69367')
      }else{
         for(let i=0;i<18;i++)f(i*15,28,7,198,i%2?'#413829':'#635444')
         f(113,46,30,20,'#f1d4a7')
      }
      for(let i=-1;i<6;i++){
        let x=i*61-7,y=50+r()*78
        f(x,y,59,258-y,'#a7bdcd22')
        for(let n=0;n<4;n++)f(x+14,y+8+n*37,24,21,'#22344a38')
      }
      for(let x of [0,121,250])f(x,0,6,256,'#211f1f')
      for(let y of [0,46,249])f(0,y,256,6,'#212223')
      f(6,0,2,249,'#d0d2c573');f(128,0,1,249,'#d0d2c573')
      if(j%3===2){f(114,126,2,42,'#cabc94');f(133,126,2,42,'#cabc94')}
      g.restore()
   }
   noise(9)
 },{roughness:.329})
 tex('granite',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#64605c')
    for(let y=0;y<512;y+=16)for(let x=y%32?-16:0;x<512;x+=32){
       const a=103+r()*53
       f(x,y,31,15,'rgb('+a+','+(a-3)+','+(a-9)+')')
       f(x+1,y,30,1,'#dad1ba');f(x+1,y+14,30,1,'#655f52')
    }
    noise(67)
 },{},4.92)
 tex('stock',768,512,(g,w,h,f,r,noise)=>{
    // Half-height open shelves of frames, opposite glass cases of baked goods.
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
       let x=i*192,y=j*256
       f(x,y,192,256,j?'#60412b':'#7d5533')
       for(let t=0;t<5;t++){
          const z=y+49*t
          if(j)f(x,z,192,44,'#432615')
          else{
             const glow=g.createLinearGradient(x,z+2,x,z+48)
             glow.addColorStop(0,'#fff3b8');glow.addColorStop(.29,t<2?'#dea964':'#bea073')
             glow.addColorStop(.79,t>1?'#845735':'#996739')
             glow.addColorStop(.85,'#291808');glow.addColorStop(.9,'#b19967')
             glow.addColorStop(1,'#fceeba')
             f(x,z,192,49,glow);f(x,z+4,6,45,'#64371985');f(x+186,z+4,6,45,'#58301785')
          }
          f(x,z,192,4,'#583724');f(x,z+4,192,2,'#f9d18d')
          for(let u=0;u<4;u++){
             const a=x+24+u*47,b=z+25
             if(!j){
                const tint=['#171713','#512011','#241416','#7d3821','#301516','#6e491d','#181515','#3f2623']
                const sample=floor(r()*8),shade=r()<.28+i*.113
                const lens=shade?['#49302d','#191c1b','#1b2b24','#2a1f17'][floor(r()*4)]:['#cebc94','#b69e7a','#bdbc9a'][floor(r()*3)]
                f(a-18,b+6,36,5,'#2c100860');f(a-15,b+8,29,3,'#25120d8a')
                f(a-4,b-2,9,2,tint[sample])
                for(let s of S){
                   const l=a+10*s,d=sample%3===2?5.2:6.63
                   g.fillStyle=lens;g.strokeStyle=tint[sample];g.lineWidth=sample%3===0?1.644:3
                   g.beginPath();g.ellipse(l,b,7.78,d,-s*.082,0,2*pi);g.fill();g.stroke()
                   f(l+7*s-(s<0?4:0),b-4,5,2.41,tint[sample]);f(l-4,b-3,5,1.4,'#fffdcfac')
                }
                if((u+t+i)%3===0)f(a-8,b+15,15,4,'#fff0ca')
             }else{
                f(a-19,b+14,38,3,'#f8dcb1')
                f(a-14,b,28,13,'#9b5934')
                f(a-14,b,28,4,'#e5a061')
                for(let q=0;q<14;q++)f(a-14+r()*26,b+r()*12,2,2,'#583420')
             }
          }
       }
    }
    noise(13)
 },{emissive:0x361e0b})
 tex('clock',384,384,(g,w,h,f)=>{
    g.translate(192,192)
    for(let [R,c] of [[191,'#181513'],[181,'#796047'],[174,'#242222'],[162,'#f5e6bf']]){
      g.beginPath();g.arc(0,0,R,0,pi*2);g.fillStyle=c;g.fill()
    }
    for(let i=0;i<60;i++){
      g.save();g.rotate(i*pi/30);f(-1.4,-157,3,i%5===0?14:8,'#25231c');g.restore()
    }
    g.font='bold 43px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#23211c'
    for(let i=1;i<=12;i++)g.fillText(i,117*sin(i*pi/6),-117*cos(i*pi/6))
    for(let [a,b] of [[-1.058,83],[.971,143]]){g.save();g.rotate(a);f(-4,-b,8,b+19,'#29201c');g.restore()}
 },{alphaTest:.51,emissive:0xaaa28f})
 if(!m.clock)steps.push(function faceLight(){m.clock.emissiveMap=m.clock.map})
 const printPosters=!m.poster
 tex('poster',768,512,(g,w,h,f,r,noise)=>{
    for(let i=0;i<8;i++){
       const x=i%4*192,y=floor(i/4)*256,C=['#6c2c20','#d19a23','#244447','#f2e4c3','#382e2c','#b14727','#4c5d4f','#bd7431'][i]
       const d=i===3?'#5a2722':'#f7e6c5'
       f(x,y,192,256,C);f(x+14,y+15,164,3,d);f(x+14,y+233,164,2,d)
       g.font='bold 31px Georgia';g.textAlign='center';g.fillStyle=d
       g.fillText(['MARKET','PASTRY','NEW YORK','BREAD','COFFEE','BRUNCH','ORANGES','FRESH'][i],x+96,y+56,158)
       for(let j=0;j<9;j++){
          g.beginPath();g.arc(x+96+34*sin(j*pi/4),y+128+35*cos(j*pi/4),9+12*r(),0,pi*2)
          g.fillStyle=j%3?d:'#d19458';g.fill()
       }
       for(let j=0;j<4;j++)f(x+20,y+200+j*6,76+r()*75,2,d)
    }
    noise(18)
 },{emissive:0x665d59})
 if(printPosters)steps.push(function hallPosters(){
    m.poster.emissiveMap=m.poster.map
    cafe?.print(m.poster.map,[[2,13,69,166,121],[1,205,69,166,121],[3,205,325,166,121],[0,13,325,166,121],[5,397,325,166,121],[4,589,325,166,121]])
    walls?.print(m.poster.map,[[10,397,69,166,121],[1,589,69,166,121]])
 })
 m.bulb??=new T.MeshBasicMaterial({color:0xffe1a4})
 m.light??=new T.MeshBasicMaterial({color:0xfff1d7})
 return finish()
}

function hallLight(k,m,ry){
 const T=k.T,scans=k.shared.wallScans?.uniforms
 // Read the same packed fired-clay scan used on the opposite block.
 // Only apply the fine bed joints near a visitor. Far views retain the
 // continuous patch color and filtered variation of the original map.
 if(scans?.cwClinker&&scans.cwReady){
   m.brick.customProgramCacheKey=()=>'BiscuitMasonry1'
   m.brick.onBeforeCompile=s=>{
     s.uniforms.chClay=scans.cwClinker
     s.uniforms.chLoaded=scans.cwReady
     s.fragmentShader='uniform sampler2D chClay; uniform vec3 chLoaded;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       vec2 cmMetres=vMapUv*3.817;
       vec2 cmStepX=dFdx(cmMetres), cmStepY=dFdy(cmMetres);
       float cmScale=max(length(cmStepX),length(cmStepY));
       vec3 cmDx=dFdx(-vViewPosition),cmDy=dFdy(-vViewPosition);
       float cmAlpha=chLoaded.x*(1.-smoothstep(.048,.18,cmScale));
       if(cmAlpha>.001){
         vec2 cmRate=vec2(1./2.761,1./2.68);
         vec2 cmUv=cmMetres*cmRate;
         float course=floor(cmUv.y*39.);
         cmUv.x+=floor(fract(course*.381966)*4.)*.186;
         vec4 clay=textureGrad(chClay,cmUv,cmStepX*cmRate,cmStepY*cmRate);
         float cmValue=dot(clay.rgb,vec3(.299,.587,.114));
         float mid=clamp(1.+(cmValue-.5)*1.84,.365,1.735);
         vec3 cmBase=vColor.rgb*vec3(.77,.807,.888)*mid;
         vec3 cmSeam=vec3(.255,.221,.181)*(.627+.755*cmValue);
         vec3 cmTone=mix(cmBase,cmSeam,(1.-clay.a)*.84);
         float cmVeil=1.-.22*(1.-smoothstep(.0,.71,cmMetres.y))+.038*sin(7.13*cmMetres.x);
         diffuseColor.rgb=mix(diffuseColor.rgb,cmTone*cmVeil,cmAlpha*.908);
         vec3 tangent=cmDx*cmStepY.y-cmDy*cmStepX.y;
         vec3 bitang=cmDy*cmStepX.x-cmDx*cmStepY.x;
         float winding=sign(cmStepX.x*cmStepY.y-cmStepY.x*cmStepX.y);
         vec2 relief=clamp((clay.rb-cmValue)*1.82,-.47,.47);
         vec3 dn=(tangent*relief.x+bitang*relief.y)/max(1.0e-7,max(length(tangent),length(bitang)));
         normal=normalize(normal+dn*cmAlpha*winding);
       }
     `)
   }
 }
 const film=m.doorFilm=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,color:0xffffff})
 film.forceSinglePass=true
 film.userData.noShadow=true
 film.customProgramCacheKey=()=>'ChelseaSidelight2'
 film.onBeforeCompile=s=>{
   const vary='varying vec3 doorPos; varying vec3 doorFace; varying vec2 surfaceCoord;\n'
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     surfaceCoord=uv;doorPos=(modelMatrix*vec4(position,1.)).xyz;
     doorFace=mat3(modelMatrix)*normal;
   `)
   s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 look=normalize(doorPos-cameraPosition),wall=normalize(doorFace);
     vec3 direction=reflect(look,wall);
     float angle=abs(dot(look,wall));
     vec3 projected=doorPos+direction*(21./max(.172,angle));
     vec2 across=vec2(dot(projected.xz,vec2(wall.z,-wall.x)),projected.y);
     vec2 glass=vec2(across.x*.262,across.y*.245);
     float high=19.+4.*sin(across.x*.164);
     vec2 slot=abs(fract(glass)-.5);
     float md=clamp(.56*length(fwidth(glass)),.01,.372);
     float wins=1.-smoothstep(.346-md,.346+md,max(slot.x,slot.y));
     vec3 site=mix(vec3(.193,.14,.11),vec3(.073,.097,.139),wins);
     site=mix(vec3(.146,.164,.179),site,smoothstep(1.61,3.81,projected.y));
     site=mix(site,vec3(.471,.656,.807),smoothstep(high-1.1,high+1.1,projected.y));
     float facing=1.-angle;
     float grain=1.-smoothstep(0.,.035,min(surfaceCoord.x,1.-surfaceCoord.x));
     // Indoor glass passes local height + 2 in V. Reflect the opposite
     // counter, illuminated lintels and the ribbon lights above the aisle.
     // This also keeps the outdoor skyline out of the pastry cases.
     if(surfaceCoord.y>1.5){
       vec2 travel=vec2(dot(direction.xz,vec2(wall.z,-wall.x)),direction.y);
       vec2 local=vec2(dot(doorPos.xz,vec2(wall.z,-wall.x)),surfaceCoord.y-2.);
       vec2 remote=local+travel*7.09/max(.15,angle);
       vec2 bay=abs(fract(remote*vec2(.249,.489))-.5);
       float soft=clamp(length(fwidth(remote))*.55,.051,.363);
       float trim=1.-smoothstep(.35-soft*.3,.427+soft*.3,max(bay.x,bay.y));
       vec3 tint=mix(vec3(.064,.045,.032),vec3(.298,.173,.097),trim);
       tint*=mix(.48,1.,smoothstep(.4,2.15,remote.y));
       float shelf=abs(remote.y-3.246)+.9*max(0.,bay.x-.254);
       tint+=vec3(.762,.589,.368)*(1.-smoothstep(.021,.11+soft,shelf));
       float reach=(5.05-local.y)/max(.019,direction.y);
       float roof=angle*reach;
       vec2 span=abs(fract(vec2((local.x+travel.x*reach)*.215,(roof-1.034)*.391))-.5);
       float top=1.-smoothstep(6.083,7.15,roof);
       float strip=1.-smoothstep(.019,.107+soft*.11,max(span.y,span.x-.371));
       site=mix(tint,vec3(.157,.116,.073)+vec3(.94,.824,.694)*strip,top);
       facing*=.856;
     }
     outgoingLight=site;
     diffuseColor.a=.158+.484*facing*facing+.073*grain;
     #include <opaque_fragment>
   `)
 }
 // Fresnel reflection of a second, distant elevation. The projected bays
 // move across the panes as the player walks, independent of the window
 // displays, and fade towards the end of the view down the street.
 m.retail.customProgramCacheKey=()=>'MeatpackingGlass1'
 m.retail.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 rayCM=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
     vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
     vec3 unitCM=normalize(rayCM),ref=reflect(unitCM,wn);
     float facing=abs(dot(wn,unitCM));
     vec3 posCM=cameraPosition+rayCM;
     vec3 projected=posCM+ref*(16.7/max(.157,facing));
     vec2 uvCM=vec2(dot(projected.xz,vec2(wn.z,-wn.x))/3.17,projected.y/3.88);
     vec2 slot=abs(fract(uvCM)-.5);
     float blur=clamp(length(fwidth(uvCM))*.5,.019,.28);
     float glass=1.-smoothstep(.305-blur,.305+blur,max(slot.x,slot.y));
     float lit=fract(dot(floor(uvCM),vec2(.2119,.4187)));
     vec3 shopWall=mix(vec3(.15,.079,.057),vec3(.083,.076,.068),step(.72,lit));
     vec3 opposite=mix(shopWall,mix(vec3(.032,.046,.058),vec3(.31,.218,.133),step(.847,lit)),glass);
     opposite=mix(vec3(.114,.143,.153),opposite,smoothstep(2.75,4.42,projected.y));
     opposite=mix(opposite,vec3(.437,.659,.832),smoothstep(17.,19.,projected.y+2.1*sin(uvCM.x*.391)));
     float contrast=smoothstep(.13,.55,facing);
     float edge=.11+.56*pow(1.-facing,3.);
     vec3 shop=outgoingLight+diffuseColor.rgb*vec3(.211,.165,.126);
     outgoingLight=mix(shop,opposite,edge)+vec3(.004,.006,.007)*contrast;
     #include <opaque_fragment>
   `)
 }
 m.water=new k.T.MeshBasicMaterial({color:0xffffff})
 m.water.userData.noShadow=true
 m.water.customProgramCacheKey=()=>'ChelseaCurrent1'
 m.water.onBeforeCompile=s=>{
   s.uniforms.wellTick=k.time||{value:0}
   s.vertexShader='varying vec2 wellUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     wellUV=uv;
   `)
   s.fragmentShader='uniform float wellTick;varying vec2 wellUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float a=wellUV.x*6.283185;
     float g=wellUV.y+wellTick*2.93;
     float x=sin(19.*a+2.4*sin(1.6*g+4.5*a));
     float glints=pow(abs(sin(23.*g+8.*a)*sin(16.*g-3.*x)),6.);
     float tint=.5+.5*sin(7.32*g+11.*a);
     outgoingLight=mix(vec3(.054,.23,.69),vec3(.47,.825,1.),tint*.66+x*.17+.12);
     outgoingLight+=vec3(.59,.66,.68)*glints;
     #include <opaque_fragment>
   `)
 }
 m.ice=new k.T.MeshBasicMaterial({color:0xc5f1ff})
 m.floor.userData.hall=true
 m.floor.customProgramCacheKey=()=>k.eco?'ChelseaOak3e':'ChelseaOak3'
 m.floor.onBeforeCompile=s=>{
   const oak=window.CityParquet?.(k)
   if(!oak)return
   Object.assign(s.uniforms,oak.uniforms)
   s.uniforms.marketForward={value:new T.Vector2(-cos(ry),sin(ry))}
   s.fragmentShader=`uniform vec2 marketForward, oakReady;
     uniform sampler2D oakColor;
     ${k.eco?'':'uniform sampler2D oakNormal;'}
   `+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 st=vMapUv*4.594;
     vec2 rightCM=vec2(-marketForward.y,marketForward.x);
     vec2 board=st.yx*vec2(1.,-1.)/2.29;
     float cmFloor=1.-smoothstep(70.2,72.4,st.y);
     vec2 reliefCM=vec2(0.);
     if(cmFloor>.001){
       vec2 gradS=dFdx(board),gradT=dFdy(board);
       vec2 cells=vec2(1.,35.);
       float shift=floor(.5*board.y);
       vec2 at=board+vec2(fract(shift*.371),0.);
       vec3 grain=textureGrad(oakColor,at,gradS,gradT).rgb;
       float value=dot(grain,vec3(.294,.587,.119));
       grain=mix(grain,vec3(value),.47)*vec3(.771,.829,1.025);
       vec2 rib=abs(fract(board*cells)-.5);
       float joint=1.-.28*smoothstep(.421,.512,rib.y)*(1.-smoothstep(.002,.018,length(gradT)));
       diffuseColor.rgb=mix(diffuseColor.rgb*.54,grain*joint,oakReady.x);
       ${k.eco?'':`reliefCM=(textureGrad(oakNormal,at,gradS,gradT).xy-.5)*2.*oakReady.y;`}
     }
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 ripple=marketForward*reliefCM.x-rightCM*reliefCM.y;
     normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.68);
   `).replace('#include <opaque_fragment>',`
     float x=st.x,d=st.y;
     float c=d<92.5?0.:d<102.7?-.82:d<121.6?.21:d<151.8?.65:d<175.6?-.67:d<191.6?-3.4:-5.38;
     float w=d<92.5?3.57:d<102.7?4.96:d<121.6?6.39:d<151.8?3.68:d<175.6?6.35:d<191.6?4.28:3.64;
     float rail=abs(x-c);
     float lamp=1.-smoothstep(.12,2.85,length(vec2(rail,mod(d-.671,3.993)-1.9965)));
     float shop=1.-smoothstep(.3,2.4,length(vec2(rail-w+.61,mod(d+.08,3.64)-1.82)));
     float bay=smoothstep(0.,.92,w-rail);
     float pool=1.-smoothstep(1.55,3.1,distance(st,vec2(-1.64,113.31)));
     float door=1.-smoothstep(.2,8.2,min(d,243.6-d));
     vec3 rayCM=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
     float angle=1.-abs(normalize(rayCM).y);
     float sheen=angle*angle*angle;
     vec3 ambientCM=.213*vec3(1.,.77,.54)+.814*lamp*vec3(1.,.819,.59)+.637*shop*vec3(1.,.675,.399);
     float sun=1.-smoothstep(.0,.183,max(rail-2.356,abs(d-31.59)-.786));
     ambientCM+=.93*door*vec3(.86,.95,1.)+.69*pool*vec3(.14,.43,1.);
     ambientCM+=vec3(4.35,3.271,1.959)*sun;
     outgoingLight=outgoingLight*(.54-.289*bay*(1.-door))+diffuseColor.rgb*ambientCM*(.398+.583*sheen)*(.67+.443*bay);
     outgoingLight+=sheen*vec3(.038,.031,.024)*(.49+lamp+shop+1.4*door);
     if(cmFloor>.001){
       // Reflect the real pendant spacing and the clerestory above
       // the clock. Scratch direction follows the photographed grain.
       vec2 look=vec2(dot(rayCM.xz,rightCM),dot(rayCM.xz,marketForward))/max(.28,abs(rayCM.y));
       float spread=.045+min(.36,length(look)*.019);
       vec2 tangent=clamp(reliefCM.yx*vec2(-.93,.71),vec2(-.193),vec2(.193));
       vec2 ceiling=st+look*4.524+tangent*vec2(1.36,4.72);
       float kernel=length(vec2(ceiling.x,.53*(mod(ceiling.y-.674,3.993)-1.997)));
       float width=.212+spread;
       float mirror=1.-smoothstep(.074,width*1.39,kernel);
       float ring=1.-smoothstep(.06,width*4.65,kernel);
       float aisle=1.-smoothstep(2.28,3.677,abs(st.x));
       float heightMask=smoothstep(.13,3.,ceiling.y)*(1.-smoothstep(69.,75.,ceiling.y));
       float above=step(.5,abs(floor((ceiling.y-.674)/3.993)-7.));
       float spanGlow=.55+.42*sin(floor((ceiling.y-.674)/3.993)*4.52);
       vec3 lightPath=vec3(1.,.797,.496)*(.26*ring+.816*mirror)*heightMask*above*spanGlow;
       float planeDist=(31.369-st.y)/(abs(look.y)>.02?look.y:.02);
       float clockX=st.x+planeDist*look.x;
       float glass=1.-smoothstep(.29,1.04,abs(abs(clockX)-2.047));
       float bounce=1.-smoothstep(.45,1.21,abs(planeDist-5.53+tangent.x*2.4));
       lightPath+=vec3(.47,.524,.601)*bounce*(.11+.85*glass);
       float side=look.x<0.?-1.:1.;
       float gap=(3.48-side*x)/max(.026,abs(look.x));
       float along=st.y+look.y*gap;
       float shelves=1.-smoothstep(.08,.57,abs(gap-2.777+tangent.y*3.1));
       float hot=1.-smoothstep(.1,.48,abs(fract(along*.643+3.83*tangent.y)-.5));
       float counter=(1.-smoothstep(.96,2.,abs(along-39.)))*.58+.09;
       if(along>7.&&along<22.||along>40.&&along<63.)counter+=.41;
       lightPath+=vec3(.452,.246,.083)*shelves*counter*(.16+.68*hot);
       // Low grazes pick up warm streaks, while the brick piers darken
       // the varnish at each threshold.
       float distanceCM=min(abs(d-12.54),min(abs(d-31.4),abs(d-51.26)));
       float under=1.-smoothstep(.08,1.26,length(vec2(max(2.418-rail,0.),distanceCM)));
       float edge=smoothstep(2.26,3.793,rail);
       float gloss=clamp(.718+dot(tangent,vec2(1.946,-.667)),.35,1.);
       outgoingLight+=lightPath*gloss*(.113+.627*sheen)*cmFloor;
       float stile=1.-smoothstep(.038,.067,abs(abs(mod(x+.571,1.142)-.571)-.221));
       outgoingLight+=vec3(.352,.267,.121)*sun*(1.-stile*.693)+vec3(.014,.012,.014)*aisle*sheen;
       outgoingLight*=1.-cmFloor*max(.54*under,.46*edge);
     }
     #include <opaque_fragment>
   `)
 }
}

function build(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>1,r=k.rng(1913)
 const m=far?{}:mats(k,near,b.ry),Y=(lo,hi)=>(lo+hi)*.5
 const unit=new T.BufferGeometry(),pts=new T.Float32BufferAttribute(new Float32Array(12),3),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
 const colors=new T.Float32BufferAttribute(new Float32Array(12),3),color=new T.Color()
 const normal=new T.BufferAttribute(new Float32Array(12),3)
 unit.setAttribute('normal',normal);unit.setAttribute('position',pts);unit.setAttribute('uv',uv);unit.setAttribute('color',colors);unit.setIndex([0,1,2,0,2,3])
 function quad(c,a,b,d,e,u=0,v=0,w=1,h=1,tint=0xffffff){
   pts.setXYZ(0,...a);pts.setXYZ(1,...b);pts.setXYZ(2,...d);pts.setXYZ(3,...e)
   uv.setXY(0,u,v);uv.setXY(1,u+w,v);uv.setXY(2,u+w,v+h);uv.setXY(3,u,v+h)
   if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=e[0]-a[0],Y=e[1]-a[1],Z=e[2]-a[2]
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,f=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
   for(let i=0;i<4;i++)normal.setXYZ(i,nx*f,ny*f,nz*f)
   k.add(unit,c)
 }
 function face(c,x,y,z,w,h,u=0,v=0,du=1,dv=1,tint=0xffffff){
    const left=x-w*.5,right=x+w*.5,lo=y-h*.5,hi=y+h*.5
    pts.setXYZ(0,left,lo,z);pts.setXYZ(1,right,lo,z);pts.setXYZ(2,right,hi,z);pts.setXYZ(3,left,hi,z)
    uv.setXY(0,u,v);uv.setXY(1,u+du,v);uv.setXY(2,u+du,v+dv);uv.setXY(3,u,v+dv)
    for(let i=0;i<4;i++)normal.setXYZ(i,0,0,1)
    if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
    k.add(unit,c)
 }
 // Reuse the same small planting stones and planter foliage prototypes.
 const stones=new Map()
 function stoneMesh(size,detail){
   if(!stones.has(size))stones.set(size,new T.IcosahedronGeometry(size,detail))
   return stones.get(size)
 }
 function shrubs(x,y,z,width,depth,height,n){
    for(let j=0;j<n;j++){
      const t=2.39996*j,u=x+width*((j+.5)/n-.5),v=z+depth*sin(t)*.26
      const h=height*(.77+.22*(.5+.5*sin(t*2.19))),size=Math.max(.283,width/n*.88)
      for(let l=0;l<3;l++){
        const a=t+l*pi/3,dx=size*cos(a),dz=size*sin(a)
        quad(m.grasses,[u-dx,y,v-dz],[u+dx,y,v+dz],[u+dx,y+h,v+dz],[u-dx,y+h,v-dz],.501,.003,.498,.994,
          [0x9eb970,0xdbcc83,0x91aa67,0x829e79][(l+j)%4])
      }
    }
 }
 const brickface=(x,y,z,w,h,c)=>near?face(m.brick,x,y,z,w,h,0,0,w,h,c):face(c,x,y,z,w,h)
 function glass(x,y,z,w,h,t=0,j=floor(r()*4)){
   face(m.sash,x,y,z,w,h,j*.25+.001,1-(t+1)/9+.001,.248,1/9-.002)
 }
 const sign=(i,x,y,z,w,h)=>{if(near)face(m.signs,x,y,z,w,h,i%4*.25+.001,1.001-(1+floor(i/4))/signRows,.248,1/signRows-.002)}
 function beam(x,y,X,Y,z,h,d,c){B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x))}
 function range(x,z,X,Z,top,c,bot=-.21){B(Y(x,X),Y(top,bot),Y(z,Z),X-x,top-bot,Z-z,c)}
 const seg=(x,z,X,Z,fn)=>G(Y(x,X),0,Y(z,Z),-atan2(Z-z,X-x),()=>fn(hypot(X-x,Z-z)))
 
 function prism(id,top,c,bot=-.22){
    const p=b.members[id]?.map(([x,z])=>[(x-b.x)*cos(b.ry)-(z-b.z)*sin(b.ry)+Ox,(x-b.x)*sin(b.ry)+(z-b.z)*cos(b.ry)+Oz])
    if(!p?.length)return
    if(T.ShapeUtils.isClockWise(p.map(v=>new T.Vector2(...v))))p.reverse()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,top,z]),3))
    g.setIndex(T.ShapeUtils.triangulateShape(p.map(t=>new T.Vector2(...t)),[]).flatMap(([a,b,d])=>[a,d,b]))
    k.add(g,0x706d66)
    for(let j=0;j<p.length;j++){
       const [x,z]=p[j],[u,v]=p[(j+1)%p.length],l=hypot(x-u,z-v)
       if(l<.002)continue
       // Only replace the wall at the loading-bay datum. The exact
       // footprint still owns the storey above and the return walls.
       const a=x*sin(.5125)+z*cos(.5125),b=u*sin(.5125)+v*cos(.5125)
       const line=(id===1080257||id===1080258||id===1012157)?1607.436:
          (id===1012183||id===1012196||id===1012197||id===1012198||id===1080263)?1585.646:0
       // Keep the short return beside the restaurant. Only the long
       // faces (all within 53 mm of the datum) open onto shop floors.
       const sill=near&&line&&abs(a-line)<.08&&abs(b-line)<.08?3.819:bot
       quad(near?m.brick:c,[u,sill,v],[x,sill,z],[x,top,z],[u,top,v],0,0,l,top-sill,c)
    }
 }
 function display(x,w,h,y=.08,z=.084,t=4){
    if(near){
      B(x,y+h*.5,z,w,h,.144,iron)
      face(black,x,y+.192,z+.08,w,.34)
      face(soot,x,y+h-.042,z+.111,w,.071)
    }
    if(near&&t>5){
      const i=(t-6)*2+floor(r()*2)
      face(m.retail,x,y+h*.5+.152,z+.087,w-.148,h-.361,(i%4)*.25+.001,.668-floor(i/4)/3,.248,.331)
    }else glass(x,y+h*.5+.152,z+.087,w-.148,h-.361,t>5?4:t)
 }
 function canopy(w,h,d,c=iron){
   B(0,h,.5*d,w,.164,d,c)
   if(!near)return
   B(0,h-.126,d,w,.102,.086,black)
   let n=ceil(w/3.597)
   for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      B(x,h-.161,d*.5,.061,.206,d,c)
      R(x,h+.024,d-.133,x,h+1.231,.023,.028,c,4)
      B(x,h-.193,d*.819,.238,.043,.124,m.bulb)
   }
 }
 function industrial(w,h,n,N,c,ground=4.7,base=0){
   brickface(0,Y(base,h),.006,w,h-base,c)
   const f=(h-ground-.581)/N,u=w/n
   B(0,h-.111,.129,w+.08,.23,.38,soot)
   B(0,max(base,ground)-.03,.096,w,.247,.269,stone)
   for(let i=0;i<n;i++){
      let x=u*(i+.5)-w/2
      if(near&&i&&w<110)B(x-u*.5,Y(max(ground,base),h),.081,.389,h-max(ground,base),.164,c)
      for(let j=0;j<N;j++){
        let y=ground+f*(j+.5)
        if(y-f*.305<=base)continue
        glass(x,y,.054,u*.784,f*.645)
        if(near&&w<110){
           // Exposed sill front and cap. The hidden rear and end caps of
           // these stone ledges are flush against the masonry.
           const sill=y-f*.328,dx=u*.404
           face(stone,x,sill,.19,dx*2,.112)
           quad(stone,[x-dx,sill+.056,.19],[x+dx,sill+.056,.19],[x+dx,sill+.056,.001],[x-dx,sill+.056,.001])
           face(0xb9997e,x,y+f*.326,.13,u*.803,.096)
        }
      }
   }
 }
 // Two asymmetrical sets of doors share a continuous transom line. The
 // centerline of the playing route falls inside the right pair.
 function card(u,v,w,h,x,y,z,W,H){
   face(m.entrance,x,y,z,W,H,(u+1)/1536,1-(v+h-1)/1024,(w-2)/1536,(h-2)/1024)
 }
 function plate(i,x,y,z,W,H){
   if(i<6)card(512*(i%3),304+240*floor(i/3),512,240,x,y,z,W,H)
   else card(256*(i-6),784,256,240,x,y,z,W,H)
 }
 function entranceBrick(a,b,y0=-.208,y1=3.798,depth=1.126){
   const x=Y(a,b),y=Y(y0,y1),w=b-a,h=y1-y0
   B(x,y,.275-depth*.5,w,h,depth,brick)
   quad(m.brick,[a,y0,.288],[b,y0,.288],[b,y1,.288],[a,y1,.288],a,y0,w,h,0x9b5640)
   for(const s of S){
     const u=x+s*(w*.5+.004),p=s>0?.279:.274-depth,q=s>0?.274-depth:.279
     quad(m.brick,[u,y0,p],[u,y0,q],[u,y1,q],[u,y1,p],s>0?b:-a,y0,depth,h,0x8d513f)
   }
   if(y0<0){
     B(x,.113,.307,w+.029,.164,.097,0x968f85)
     B(x,.208,.31,w+.035,.036,.112,0x58473e)
   }
 }
 function marketPortal(){
   const cap=0x33302f,deep=0x292927,rail=0x524b44
   // Head, sash and fanlight, plus open bronze-trimmed leaves folded
   // against the reveals. The south return widens behind the pier.
   function pair(a,b,l,r,n){
     const c=Y(a,b),w=b-a,u=Y(l,r)
     B(c,2.728,-.047,w,.157,.242,cap)
     B(c,3.729,-.071,w,.117,.216,cap)
     B(c,.134,-.046,w,.056,.584,0x6e6862)
     for(let j=0;j<=n;j++)B(a+w*j/n,3.24,-.028,.051,.877,.099,deep)
     face(m.doorFilm,c,3.241,-.086,w,.882)
     B(c,3.266,-.087,w,.044,.085,deep)
     for(const s of S){
       const x=s<0?l:r
       B(x,1.404,-.063,.106,2.59,.269,deep)
       B(x-.076*s,2.556,-.104,.196,.121,.171,rail)
       const len=(r-l)*.49
       G(x,0,-.174-len*.5,.05*s,()=>{
         // Door glass is transverse to the wall. Folded handles and
         // hinge knuckles are visible when approaching from inside.
         for(const f of S){
           B(0,1.42,len*.46*f,.086,2.513,.076,cap)
           B(0,1.418+f*1.176,0,.085,f>0?.113:.162,len,cap)
           B(0,1.388,len*.445*f,.099,.071,.07,rail)
         }
         G(0,0,0,-s*H,()=>face(m.doorFilm,0,1.431,0,len-.083,2.284))
         B(-.112*s,1.064,-len*.34,.034,.621,.038,bronze)
         B(-s*.081,1.089,0,.042,.063,len-.146,rail)
         for(const y of [.801,1.331])B(-.069*s,y,-len*.34,.107,.027,.032,bronze)
       })
     }
     if(b-r>.42){
       const left=r+.064,right=b-.068,split=b-1.014,W=split-left
       B(split,1.401,-.073,.125,2.544,.153,cap)
       B(b-.037,1.42,-.065,.099,2.566,.237,deep)
       B(Y(left,right),.296,-.056,right-left,.29,.165,deep)
       face(m.doorFilm,Y(left,right),1.564,-.127,right-left,2.313)
       card(1024,0,212,300,Y(left,split),1.539,-.081,W-.104,2.116)
       B(Y(split,right),1.415,-.043,right-split-.06,.041,.062,rail)
       B(split+.174,1.025,.064,.035,.525,.036,bronze)
     }
     B(u,.132,-1.867,(r-l)+.225,.041,1.291,0x373434)
     face(0x584b3e,u,.149,-1.216,r-l,.016)
   }
   entranceBrick(-2.704,-.968)
   entranceBrick(-5.392,-4.817)
   entranceBrick(3.627,5.548)
   B(-1.836,1.914,-.874,1.737,3.774,.054,brown)
   G(-1.836,0,-.909,pi,()=>brickface(0,1.947,.014,1.752,3.798,0xb57959))
   card(774,120,245,184,-1.834,2.762,.352,.694,.51)
   B(-2.047,1.073,.311,.127,.178,.108,rail)
   B(-2.052,1.077,.379,.079,.082,.031,0x857968)
   pair(-4.817,-2.704,-4.716,-2.81,3)
   pair(-.968,3.627,-.852,1.029,7)
   card(1237,0,298,300,4.217,2.341,.351,.462,.469)
   // Wide silvery limestone bands continue across the wall beyond the canopy.
   B(.083,3.951,.063,61.416,.304,.663,0xc4b7a4)
   B(.068,4.027,.366,61.434,.092,.255,0xd3c6b4)
   B(.043,3.809,.366,61.447,.049,.197,0xb8ad99)
   B(.122,4.572,.023,61.518,.976,.479,brown)
   quad(m.brick,[-30.637,4.078,.279],[30.881,4.078,.279],[30.881,5.066,.279],[-30.637,5.066,.279],-30.637,4.078,61.518,.988,0x90503c)
   B(.153,5.088,.224,61.588,.168,.376,0xcdbda4)
   B(.134,5.174,.215,61.64,.044,.51,0xeee2c9)
   B(0,5.858,-.141,26.99,1.424,.25,brick)
   G(0,0,-.281,pi,()=>brickface(0,5.947,0,11.092,1.53,0x9c7359))
   B(-.63,3.769,-1.226,8.623,.151,2.576,0x544337)
   for(let i=-2;i<=1;i++){
     const x=i*2+.294
     B(x,3.674,-1.28,.653,.082,.373,iron)
     B(x,3.625,-1.28,.604,.037,.326,m.light)
   }
   // Aged galvanized grille, projecting lattice supports, exposed
   // suspension pins and bulbs around the cut-out letters.
   const a=-11.067,b=4.402,u=(b-a)/5,c=Y(a,b),z=2.627
   B(c,5.024,z,b-a+.224,.249,.127,0x372e2c)
   B(c,5.124,z+.031,b-a+.24,.059,.177,0x48403d)
   B(c,5.042,1.437,b-a,.045,2.278,0x889b99)
   for(let i=0;i<=5;i++){
     const x=a+u*i
     B(x,4.568,.433,.157,.84,.159,0x352f2e)
     B(x,4.953,1.492,.12,.147,2.306,deep)
     B(x,4.838,1.447,.079,.077,2.276,deep)
     R(x,4.292,.482,x,4.796,2.568,.055,deep,5)
     R(x,4.354,.403,x,4.861,1.009,.04,cap,5)
     for(let j=0;j<5;j++){
       const depth=.508+j*.408,base=4.309+.093*j
       R(x,base,depth,x,4.874,depth,.024,deep,4)
       if(j<4)R(x,base,depth,x,4.868,depth+.411,.026,deep,4)
     }
     if(i<5)for(let j=1;j<3;j++)B(x+.333*j*u,4.986,1.447,.052,.077,2.282,iron)
     if(i>0&&i<5)R(x,5.092,2.545,x,8.61,.394,.016,0x574f46,4)
     for(const y of [4.287,4.588])B(x,y,.514,.067,.069,.061,rail)
   }
   for(let j=0;j<6;j++)B(c,4.998,.478+j*.391,b-a,.046,.021,0x41403d)
   B(-2.138,5.218,2.628,11.754,.066,.181,iron)
   for(let i=0;i<13;i++){
     B(-7.706+i*.939,5.284,2.592,.041,.287,.089,0x352c24)
     B(-7.639+i*.936,5.215,2.74,.067,.055,.043,m.bulb)
   }
   card(0,0,1022,122,-2.138,5.662,2.727,11.981,1.156)
   // Planted troughs on the Buddakan return. Keep both doors clear.
   for(const [i,x] of [4.002,4.821,5.596,6.256].entries()){
     const depth=.693+.116*(i%2),h=[.491,.639,.534,.415][i]
     const stain=[0x735438,0x91472a,0x814938,0x71422c][i]
     R(x,.026,depth,x,h,depth,.369,stain,11)
     R(x,h-.112,depth,x,h+.014,depth,.396,0x885134,11)
     R(x,h+.014,depth,x,h+.027,depth,.371,0x332a21,11)
     R(x,.034,depth,x,.108,depth,.374,0x513221,11)
     const p=window.CityBotanicals?.(k)
     const tall=[1.06,1.52,1.219,.967][i]
     if(p){
       p.spray(4,x,h-.154,depth,.958,tall,i*.283,3,[0xc6dfa3,0xfbffba,0xaecd81,0xacc99c][i])
       p.spray(3,x-.102,h-.132,depth+.117,.97,.642,i*.642,2,0x8dbe74)
       if(i!==1)p.spray(5,x,h+.287,depth+.394,.828,.481,.047*i,1,0xc1d9a9)
     }else shrubs(x,h-.147,depth,.72,.62,tall,7)
   }
   // Small groups beside the entrances.
   guest(2.568,1.019,-1.02,'browse',.024)
   guest(1.799,1.692,2.583,'phone',.024)
   guest(-1.799,1.208,.762,'phone',.024)
   guest(-6.464,1.478,.687,'browse',.024)
   guest(-5.603,1.719,-1.813,'browse',.005)
 }
 function ninthUpper(){
   const c=0x98513d,frame=0x211f1d
   const x0=-30.647,x1=30.98,y0=5.179
   quad(m.brick,[x0,y0,.206],[x1,y0,.206],[x1,15.94,.206],[x0,15.94,.206],
     x0,y0,x1-x0,15.94-y0,c)
   G(-14.637,0,.017,0,()=>industrial(32.1,38,5,7,0x984735,5.05,15.948))
   B(16.231,15.904,.168,29.731,.172,.498,soot)
   for(let i=-4;i<=4;i++){
     const x=1.36+6.317*i,w=4.807
     B(x-w*.5-.697,10.361,.243,.218,10.262,.131,0x995e43)
     for(let j=0;j<2;j++){
       const lo=j?9.805:5.232,hi=j?13.209:8.338,h=hi-lo,y=Y(lo,hi)
       const n=(i*5+j*8+42)%6
       face(m.sash,x,y,.229,w,h,((n%3)*340+3)/1024,1-(768+floor(n/3)*192+189)/1152,334/1024,186/1152)
       B(x,hi+.078,.219,w+.124,.164,.317,0xc1b7aa)
       B(x,lo-.044,.284,w+.123,.082,.336,j?0xab9783:0xe6d8c3)
       face(m.doorFilm,x,y,.304,w-.064,h-.041)
       for(const s of S){
         B(x,lo+(h-.076)*(.5+s*.5)+.035,.331,w-.031,.094,.155,frame)
         B(x+s*(w-.048)*.5,y,.293,.118,h+.034,.183,frame)
         B(x+s*w*.249,y,.317,.106,h-.032,.142,frame)
         for(let u=1;u<=3;u++)
           B(x+s*w*.376,lo+h*.25*u,.32,w*.244,.081,.099,frame)
       }
       if(!j){
         B(x,lo+h*.492,.309,w*.504,.064,.116,frame)
         for(const s of S)B(x+s*(w*.511),8.654,.331,.179,.221,.126,0x615845)
       }else B(x,lo+h*.691,.325,w*.501,.063,.113,frame)
       if((i+j)%3!==0){
         const t=x+w*.5+.352
         B(t,y,.218,.106,h+.802,.22,0x78685a)
         B(t,hi+.229,.317,.14,.153,.283,frame)
       }
     }
   }
 }
 function displayWindows(){
   const spans=[
      [-24.2,-19.35,0,2],[-17.621,-12.841,3,1],[-11.315,-7.562,0,0],[-6.957,-5.392,6,2],
      [5.548,9.616,2,4],[11.54,16.317,1,3],[17.872,22.877,2,3],[24.272,29.17,1,4]
   ]
   for(let i=0;i<spans.length;i++){
     const [a,b,id,kind]=spans[i],x=Y(a,b),w=b-a,right=x>0,n=ceil(w/2.037)
     const frame=right?0x615e59:black
     if(i&&i!==4)entranceBrick(spans[i-1][1],a)
     else if(!i)entranceBrick(-30.638,a)
     if(i===spans.length-1)entranceBrick(b,30.823)
     const h=right?3.127:3.041
     B(x,1.951,-2.461,w+.144,3.921,.178,right?0x261b19:0x694635)
     B(x,3.619,-1.16,w+.134,.209,2.576,0x432f21)
     B(x,.154,-1.104,w+.068,.288,2.62,right?0x423421:0xac957d)
     B(x,.314,-1.079,w-.077,.062,2.638,right?0x735132:cream)
     B(x,.221,.137,w-.024,.253,.264,right?0xafaca4:black)
     for(const s of S)B(x+s*(w*.5-.042),1.923,-1.775,.113,3.361,1.424,right?0x41271e:0xa28a6d)
     if(id===6)plate(6,x,1.932,-2.353,w,3.139)
     else plate(id,x,1.929,-2.356,w-.051,3.16)
     if(i!==3&&i!==4)for(let p=0;p<3;p++){
       const X=x+(p-1)*.258*w
       const y=2.732+.295*sin(1.982*p+i)
       R(X,3.578,-.958,X,y,-.958,.013,black,4)
       R(X,y-.082,-.958,X,y+.052,-.958,right?.165:.237,right?bronze:ivory,8)
       R(X,y-.088,-.958,X,y-.149,-.958,right?.136:.204,m.bulb,8)
     }
     const frameTop=h+.2
     B(x,frameTop,.105,w,.159,.187,frame)
     B(x,3.741,.122,w,.122,.241,frame)
     face(m.doorFilm,x,1.791,.063,w-.042,2.977)
     for(let j=0;j<=n;j++)B(a+j*w/n,1.795,.124,.064,2.979,.175,frame)
     B(x,3.504,-.073,w,.469,.162,black)
     if(!right)card(0,131,770,159,x,3.532,.143,w-.038,.437)
     else{
       face(0x73665a,x,3.535,.088,w-.059,.442)
       for(let j=0;j<=n*2;j++)B(a+j*w/(n*2),3.512,.156,.046,.519,.149,0x958a81)
     }
     if(kind===1){
       // A shop-in-shop florist beneath the warm pool of pendant light.
       B(x,.517,-.647,w-.313,.291,1.014,wood)
       const bunch=window.CityBotanicals?.(k)
       for(let j=0;j<6;j++){
         const u=x+(j-2.5)*w*.143,H=.818+.243*sin(j*2.197)
         B(u,H,-.742,w*.107,.32,.356,0xaa7252)
         if(bunch)bunch.spray(j%5,u,H+.117,-.731,w*.157,.785+.1*sin(j),.51*j,2)
         else shrubs(u,H+.121,-.731,w*.1,.273,.466,3)
       }
     }else if(kind===0||kind===2){
       if(i===3){
         B(x,.638,-.475,w-.335,.574,.864,wood)
         B(x,.953,-.475,w-.245,.041,.914,stone)
         B(x,1.236,-.444,.511,.509,.334,0xc7794a)
         continue
       }
       const a=kind===0?6:7
       B(x-.784,1.977,-1.722,1.944,2.696,.115,0x86543a)
       plate(a,x-.784,1.978,-1.652,1.816,2.562)
       B(x+.66,.519,-.829,1.972,.348,1.052,0xb7a488)
       for(let j=0;j<3;j++){
         const u=x+.701+(j-1)*.532,dy=.378+j*.323
         B(u,.703+dy/2,-.856,.482,dy,.551,[0xa66a43,0x847364,0xcfbb9d][j])
         const tint=[0x7f4927,0xb46845,0x6c3923][j]
         B(u,.877+dy,-.854,.418,.331,.199,tint)
         B(u,.961+dy,-.739,.409,.112,.037,0x773f26)
         for(const s of S)B(u+s*.103,1.088+dy,-.842,.026,.135,.038,0x9b7433)
         B(u,1.149+dy,-.842,.222,.036,.037,0x825a2a)
       }
     }else if(kind===3){
       B(x,1.004,-1.188,w-.442,.126,1.101,wood)
       B(x,.643,-1.147,.321,.814,.629,black)
       for(let j=-1;j<=1;j++){
         const u=x+j*.982
         B(u,1.094,-1.188,.341,.058,.38,ivory)
         R(u+.261,1.058,-1.273,u+.261,1.301,-1.273,.061,m.bulb,8)
         B(u-.296,.597,-.461,.672,.455,.402,0x6b3129)
         B(u-.297,.841,-.279,.696,.816,.097,0x73433b)
       }
     }else{
       for(let j=0;j<=8;j++){
          const X=x+(j/8-.5)*(w-.231)
          B(X,1.771,-.77,.061,2.946,.063,0x856955)
          B(X,1.079,-.769,.241,.041,.072,0xb7a487)
       }
       for(const y of [.68,2.26,2.93])B(x,y,-.773,w,.048,.083,0x6b533d)
       if(i===4){
         for(const s of S){
           B(x+.181*s,1.476,-.703,.054,.933,.057,bronze)
           B(x+.181*s,1.948,-.768,.052,.052,.143,bronze)
         }
       }
     }
   }
   sign(7,-16.353,3.328,.296,5.612,.392)
   sign(8,13.987,3.557,.291,3.531,.303)
 }
 function factory(){
   // Keep the complete elevated track clearance. The viaduct owns the posts,
   // underside and steel support beams here, including the west fascia.
   range(195.75,1219.91,439.35,1282.27,14.72,brick,14.1)
   range(213.86,1219.92,439.35,1282.27,14.1,brick,near?6.649:-.21)
   if(near){
     range(195.75,1219.92,X-2.477,Z-13.5,6.649,brick)
     range(195.75,Z+13.5,X-2.477,1282.27,6.649,brick)
   }else range(195.75,1219.92,213.86,1282.27,6.649,brown)
   range(195.75,1219.91,439.35,1282.27,15.94,brick,14.72)
   range(195.75,1219.91,400.8,1282.27,25.5,brick,15.94)
   range(400.8,1249.72,439.35,1282.27,25.5,brick,15.94)
   for(let [x,z,u,v,h] of [[195.75,1219.91,226,1282.27,29.4],[226,1254.2,269.9,1282.27,29.4],
    [250.35,1219.91,325.07,1247.45,34.6],[325.07,1219.91,350.79,1282.27,34.6],[350.79,1219.91,370.54,1252.94,29.4],
    [350.79,1257.44,408.79,1282.27,29.4],[408.79,1249.72,439.35,1282.27,38]]){
      range(x,z,u,v,h,brown,25.5)
      range(x-.024,z-.038,u+.024,v+.043,h+.151,soot,h)
   }
   range(432.46,1275.22,439.35,1282.27,42.9,brick,38)
   range(408.79,1251.03,427.22,1282.27,40.4,brown,38)
   B(X+sillDepth/2,-.106,Z,sillDepth,.26,18.593,0x918982)
   if(far)return
   for(let [x,u,h,n] of [[195.75,226,29.4,7],[226,269.9,29.4,9],[269.9,325.07,25.5,11],[325.07,350.79,34.6,6],[350.79,408.79,29.4,12],[408.79,439.35,38,6]]){
      seg(x,1282.29,u,1282.29,w=>{
         industrial(w,h,n,Math.round((h-4.75)/4.303),0x994931,4.75,x===195.75?14.1:0)
         if(x>195.75)for(let i=0;i<n;i++)display((i+.5-n/2)*w/n,w/n-.568,4.312,.09,.075,i%4?7:11)
         if(near&&x>195.75&&u<431)canopy(w-.18,4.303,1.54)
      })
   }
   for(let [x,u,h,n] of [[195.75,226,29.4,7],[226,250.35,25.5,5],[250.35,350.79,34.6,21],[350.79,370.54,29.4,4],[370.54,400.81,25.5,6],[400.81,439.35,15.94,8]]){
      seg(u,1219.906,x,1219.906,w=>{
         industrial(w,h,n,Math.round((h-4.72)/4.22),0x994c36,4.72,x===195.75?14.1:0)
         if(x>195.75)for(let i=0;i<n;i++)display((i+.5-n/2)*w/n,w/n-.593,4.184,.09,.075,i%3?11:9)
      })
   }
   seg(195.743,1219.91,195.743,1282.27,w=>industrial(w,29.4,13,6,0x904737,4.83,14.1))
   seg(400.83,1249.72,400.83,1219.91,w=>industrial(w,25.5,7,5,0x804737,4.71,15.94))
   // Preserve clear running width in the viaduct shed. Views from the deck
   // look in through the old factory clerestory above the loading doors.
   seg(213.847,1220.08,213.847,1282.21,w=>{
      industrial(w,14.04,12,2,0x8f4c38,5.019,6.699)
      for(let i=0;i<12;i++){
         const x=(i-5.5)*w/12
         if(!near)continue
         B(x,9.187,.271,5.002,.206,.381,iron)
         B(x,9.424,.194,5.002,.059,.263,stone)
         B(x,12.998,.238,5.167,.226,.279,iron)
         if(i%3===0)B(x-2.298,10.348,.291,.131,7.254,.129,black)
      }
      sign(36,7.747,12.44,.314,8.366,.562)
   })
   range(226.23,1219.97,250.3,1254.21,25.628,0x696563,25.505)
   range(269.92,1247.6,325.061,1282.23,25.621,0x696563,25.505)
   range(370.56,1219.94,400.73,1257.27,25.621,0x696563,25.505)
   range(400.85,1219.94,439.33,1249.66,16.064,0x696563,15.944)
   for(let i=0;i<22;i++){
      let x=227+r()*136,z=i%2?1267.3:1234.87,y=25.55
      if(x<270&&i%2)y=29.47
      if(x>250&&x<350.79&&(!(i%2)||x>325))y=34.79
      if(x>350.79)y=29.53
      B(x,y+.892,z,3+r()*2.7,1.765,2.33,stone)
      if(near)B(x,y+1.722,z,4.46,.204,1.92,soot)
   }
   G(X,0,Z,H,()=>{
      if(near)ninthUpper()
      else for(let [x,w,h,n,N] of [[-14.637,32.1,38,5,7],[16.713,30.574,15.94,5,2]]){
         G(x,0,.016,0,()=>industrial(w,h,n,N,0x984735,5.05,5.03))
      }
      B(-27.41,20.642,.467,6.338,40.271,.939,brick)
      brickface(-27.41,21.69,.957,6.338,42.291,0x924536)
      B(-27.45,42.861,.512,7.119,.37,1.645,stone)
      for(let x of [-30.43,-24.47])B(x,22.991,1.026,.291,39.102,.177,cream)
      for(let [i,h] of [16.08,20.793,25.51,30.23].entries())for(let x of i%2?[-18.114,-5.456]:[-23.64,-11.68,.299]){
         const w=x>0?5.712:11.093
         B(x,h,.432,w,1.348,.336,patina)
         B(x,h+.624,.586,w+.036,.079,.196,0x889d99)
         B(x,h-.641,.561,w+.033,.077,.183,0x364544)
         if(near)for(let u=1;u<8;u++)B(x+(u/8-.5)*w,h,.604,.02,1.233,.024,0x4d5c5a)
      }
      if(!near){
         B(.067,2.071,.136,61.606,4.293,.251,brick)
         for(let s of S)for(let i=0;i<5;i++)glass(s*(3.22+i*6.023),1.933,.29,4.569,3.692,4)
         B(-3.301,5.024,1.409,15.621,.202,2.612,iron)
         B(0,4.398,.073,61.807,1.271,.391,brick)
         B(0,3.975,.229,61.811,.214,.291,stone)
         sign(7,-16.353,3.328,.296,5.612,.392)
      }else{
         G(-27.443,0,.99,0,()=>{
            B(0,10.187,.129,3.947,9.527,.163,black)
            sign(9,0,10.501,.225,3.645,.839)
            sign(1,0,7.271,.221,1.368,.871)
         })
      }
      if(near)k.phases(marketPortal,displayWindows,hallSteel,hall,hallGuests,concourse)
   })
 }

 // Northlights and rolled ironwork through the biscuit factory.
 // Vases, low crates and hanging sprays follow the recessed footprint
 // already reserved in the collision model for the eastern shop.
 function florist(x,w){
   const p=window.CityBotanicals?.(k),flower=(...a)=>p?.spray(...a),rand=k.rng(9241)
   B(x,3.529,-2.747,w-.33,.159,5.442,0x5f4533)
   B(x,.121,-2.776,w-.452,.029,5.49,0x6e5949)
   for(const s of S)G(x+s*(w*.5-.368),0,-2.717,-s*H,()=>{
     brickface(0,1.846,.028,5.437,3.362,0xa96a48)
     for(const y of [.837,1.623,2.497]){
       B(0,y,.262,4.738,.087,.456,0x8a5837)
       B(0,y-.057,.46,4.623,.024,.035,m.bulb)
       for(let i=-3;i<=3;i++){
         const X=i*.65,h=.139+rand()*.126
         R(X,y+.037,.267,X,y+h,.267,.124,i%2?0xad7041:0xd4cfc1,7)
         flower((i+8+Number(y>1))%5,X,y+h-.059,.271,.54,.49,rand()*.37,2)
       }
     }
     for(let i of [-1,0,1])B(i*2.138,1.833,.053,.084,3.162,.157,black)
   })
   // Airy floral installation with trailing greenery suspended from rods.
   for(let j=-3;j<=3;j++){
     const u=x+j*1.108
     R(u,2.855,-1.302,u,3.471,-1.302,.021,0x30251c,5)
     R(u-.564,2.946,-1.302,u+.567,2.946,-1.302,.156,0x273725,6)
     for(let a=0;a<2;a++){
        const xx=u+(a-.5)*.491
        flower((j+3+a)%3,xx,2.78,-1.18,.592,.62+rand()*.184,(a-.5)*.762,2)
        flower(j%2?3:4,xx,2.597,-1.396,.862,.759,.385,2,0xe8f1bf)
     }
     flower(5,u,3.052,-.951,1.277,.589+rand()*.443,rand()*.18,1)
     R(u+.213,3.438,-.612,u+.213,2.594,-.612,.012,black,4)
     R(u+.213,2.541,-.612,u+.213,2.624,-.612,.045,0xa38a55,6)
     k.add(stoneMesh(.071,1),m.bulb,new T.Matrix4().makeTranslation(u+.213,2.479,-.612))
   }
   for(let j=-2;j<3;j++){
     const u=x+j*1.547
     B(u,.518,-4.609,1.493,.729,.762,wood)
     B(u,.927,-4.608,1.534,.09,.781,0x996e55)
     B(u,.754,-4.219,1.437,.149,.064,0x65452d)
     for(let a=-1;a<=1;a++){
       const xx=u+.479*a
       R(xx,.953,-4.53,xx,1.358,-4.53,.166,0x5b6463,9)
       flower((a+j+6)%5,xx,1.281,-4.536,.696,.739+rand()*.246,rand()*1.8,2)
     }
   }
   for(const [X,Z] of [[x-3.436,-2.604],[x-3.794,-.898],[x+3.952,-1.271]]){
     B(X,.521,Z,.783,.805,.915,0x573821)
     B(X,.952,Z,.83,.071,.966,0xbf9263)
     for(const t of S){
       R(X,.971,Z+t*.202,X,1.257,Z+t*.202,.183,0x9c968a,9)
       flower(t<0?0:1,X,1.207,Z+t*.213,.71,.786,.224,2)
     }
   }
   guest(x+.057,-3.743,-.361,'clerk')
   guest(x+2.351,-.578,1.883,'browse')
 }
 // Rosewood glasses cases and opal rings. Rings are built from flat
 // facets, with a different tint on the underside of the shade.
 function spectacleRoom(x,w){
   for(let i=-1;i<=1;i++){
     const d=-1.096-1.467*(i+1)
     const Y=3.059
     R(x,3.049,d,x,3.627,d,.023,0x423322,5)
     for(const r of [.486,.949]){
       const side=(i,t,y)=>[x+sin(i*pi/10)*t,y,d+cos(i*pi/10)*t]
       const y=Y+.124*(r>.7?1:0)
       const rad=r*(r>.7?.733:1)
       for(let j=0;j<20;j++){
         const wall=(low,high,k)=>quad(k,side(j,rad,low),side(j+1,rad,low),side(j+1,rad,high),side(j,rad,high))
         wall(y-.139,y+.089,m.light)
         wall(y+.089,y+.118,0x39251b)
         wall(y-.162,y-.139,0x473023)
         quad(m.bulb,side(j+1,rad,y-.159),side(j,rad,y-.159),side(j,.11,y-.159),side(j+1,.11,y-.159))
         if(j%5===0)R(...side(j,rad+.003,y-.153),...side(j,rad+.003,y+.101),.021,0x573321,4)
       }
     }
   }
   B(x,1.887,-5.035,w-.751,2.971,.197,0x392519)
   // The rear doorway is framed by the lit cabinets. Vintage cases
   // sit over shallow banks of sample drawers with brass finger pulls.
   B(x,1.665,-4.83,3.735,2.98,.136,0x231916)
   plate(8,x,1.835,-4.741,1.734,2.357)
   for(const s of S){
     const u=x+s*1.345
     B(u,1.432,-4.706,.839,2.344,.132,0x55321c)
     face(m.stock,u,1.948,-4.631,.746,1.217,s<0?.001:.752,.501,.247,.497)
     B(u,1.247,-4.707,.851,.074,.496,0xebc78c)
     B(u,2.619,-4.555,.869,.046,.104,m.light)
   }
   B(x,3.015,-4.508,2.739,.577,.137,0x352217)
   sign(2,x,3.027,-4.428,2.636,.489)
   for(let t of [-3,-2,2,3]){
     const u=x+t*1.248
     B(u,.642,-4.732,1.214,.982,.455,0x553322)
     B(u,1.168,-4.726,1.233,.074,.494,0xffeed5)
     for(let j=-2;j<=2;j++)for(let r=0;r<3;r++)B(u+j*.206,.411+r*.275,-4.479,.081,.026,.067,0xf4d68e)
     B(u,2.004,-4.782,1.157,1.567,.203,0x8d5c31)
     face(m.stock,u,2.004,-4.666,1.088,1.453,((t+4)%4)*.25+.001,.501,.248,.497)
     B(u,2.791,-4.745,1.161,.039,.291,m.bulb)
     B(u,2.888,-4.748,1.242,.126,.38,0x8c633c)
   }
   const xx=x+3.36
   B(xx,.648,-2.624,1.585,1.02,1.924,0x462718)
   B(xx,1.189,-2.624,1.626,.068,2.026,0xecdab7)
   B(xx,.679,-1.648,1.46,.817,.063,0xe4ca98)
   sign(2,xx,.669,-1.601,1.395,.518)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const u=xx+i*.413,d=-2.684+.451*j
     B(u,1.236,d,.364,.03,.338,0x6e3b25)
     B(u,1.262,d,.279,.032,.224,0xd1c2aa)
     for(const s of S)R(u+s*.061,1.283,d,u+s*.061,1.309,d,.051,0x432a23,7)
     B(u,1.297,d,.056,.014,.018,0x473329)
   }
   face(m.doorFilm,xx,1.372,-1.627,1.581,.357,0,3.1935,1,.357)
   for(let a of S)B(xx+a*.79,1.372,-1.612,.025,.367,.038,0x604734)
   B(xx,1.559,-1.627,1.62,.034,.047,0x604734)
   guest(x-.751,-3.826,.176,'clerk')
   guest(x+2.158,-1.194,2.594,'browse')
 }
 // Yellow café chairs and the standing ledge seen opposite the supply
 // pipe. Seats face into the aisle. Their round tables alternate with
 // them, avoiding both the entry from the east and the clock opening.
 function hallGuests(){
   const ochre=0xd59e18,dark=0x513617
   for(let i=0;i<4;i++){
     const d=25.393+i*1.447
     G(3.137,0,-d,-H+(i%2?.066:-.117),()=>{
       B(0,.561,0,.419,.045,.422,ochre)
       for(const s of S){
         R(s*.193,.125,.156,s*.193,.573,-.132,.023,ochre,5)
         R(s*.193,.125,-.174,s*.193,.555,.142,.023,ochre,5)
         R(s*.193,.546,-.139,s*.193,.959,-.201,.022,ochre,5)
         R(s*.186,.147,.151,s*.186,.147,-.166,.021,dark,5)
         B(s*.191,.538,0,.038,.048,.409,0xaf7314)
       }
       B(0,.977,-.211,.403,.059,.042,ochre)
       B(0,.859,-.184,.39,.117,.056,ochre,.0,.15)
       R(-.196,.29,.067,.196,.29,.067,.023,ochre,5)
       if(i!==2)guest(0,.028,-.028,'diner',.108,.477,i%2?.128:-.127)
     })
     if(i===3)break
     const z=-d-.726
     R(3.149,.105,z,3.149,.162,z,.239,0x342823,9)
     R(3.149,.157,z,3.149,.876,z,.035,0x3c332e,6)
     R(3.149,.838,z,3.149,.88,z,.312,0xa1642c,12)
     R(3.149,.879,z,3.149,.897,z,.311,0xc6934c,12)
     R(3.133,.892,z+.049,3.133,1.032,z+.049,.053,ivory,7)
     R(3.133,1.024,z+.049,3.133,1.047,z+.049,.057,iron,7)
     if(i!==1)B(3.048,.917,z-.092,.19,.031,.145,0xe5cba2,1.1)
   }
   for(const [x,d,yaw,kind] of [
     [2.023,4.627,1.84,'phone'],[-2.896,8.581,-1.873,'browse'],
     [2.364,10.657,-1.203,'browse'],[1.517,10.214,1.805,'phone'],
     [1.833,15.645,-.599,'photo'],[-2.363,17.311,-1.539,'browse'],
     [2.686,19.526,1.395,'order'],[2.147,20.101,1.611,'order'],
     [-2.227,28.921,-.844,'photo'],[1.819,33.479,-.666,'phone'],
     [2.058,36.382,1.534,'browse'],[-2.889,38.171,-1.853,'order'],
     [-2.237,37.281,-1.514,'order'],[-1.639,44.082,-.767,'browse'],
     [1.973,47.358,.747,'photo'],[2.751,55.395,1.311,'order'],
     [-2.86,66.651,-1.68,'browse'],[2.524,68.511,1.022,'order']
   ])guest(x,-d,yaw,kind)
 }
 function hallSteel(){
   for(const s of S){
      const x=s*3.263
      for(const y of [3.662,4.082]){
        B(x,y,-36.83,.287,.069,73.49,0x3b3230)
        B(x-.092*s,y+.047,-36.81,.041,.031,73.486,0x93775c)
      }
      B(x+.039*s,3.876,-36.821,.076,.401,73.525,0x51413a)
      R(1.839*s,5.51,-.399,1.839*s,5.51,-72.543,.107,s>0?0x745332:0x4d3b31,7)
      for(let j=0;j<25;j++){
        const z=-1.957-2.875*j
        B(x,3.845,z,.26,.53,.098,0x413635)
        B(x,3.773,z,.27,.227,.192,0x57483f)
        B(x,3.61,z,.213,.093,.394,0x3c322a)
        B(x-.135*s,3.818,z,.036,.054,.064,bronze)
        if(k.eco&&j%2)continue
        R(1.839*s,5.511,z-.079,1.839*s,5.511,z+.094,.139,0x403530,6)
        R(2.933*s,4.362,z,2.933*s,5.483,z,.034,0x694639,5)
        B(2.944*s,4.572,z,.651,.064,.067,0x693f24)
        B(x-.115*s,4.271,z,.154,.18,.161,0x382d29)
        B(2.053*s,5.642,z,.553,.091,.092,0x83532d)
        if(j%2===0)R(2.933*s,4.881,z,3.393*s,5.624,z,.039,0x564436,5)
      }
      // Ribbed silver sheeting, with clerestory bars visible from below.
      for(let i=0;i<24;i++){
        const z=-1.659-i*3.019
        B(s*3.44,5.06,z,.081,.747,.077,0x352b29)
        B(s*3.42,5.34,z,.086,.091,2.923,0x3e3330)
        if(!k.eco){
          B(s*3.438,5.087,z+.91,.047,.682,.037,0x45362b)
          B(s*3.438,5.087,z-.911,.047,.683,.037,0x45362b)
        }
      }
      for(let j=0;j<7;j++)B((.741+j*.396)*s,6.35-(.74+j*.396)*.243,-36.8,
        .073,.055,73.113,0x796f60,0,0,-s*.237)
   }
   for(let j=0;j<17;j++){
     const z=-2.671-3.993*j
     for(const s of S){
       B(s*2.54,5.525,z,.298,.241,.156,0x312e2b)
       B(s*1.451,5.734,z,.054,.373,.055,0x453d33)
       B(s*3.319,5.478,z,.192,.289,.178,0x5d4430)
     }
     B(0,5.596,z,.39,.242,.152,0x423930)
     if(j===7)continue
     R(0,5.418,z,0,5.277,z,.095,0x715b4e,7)
     R(0,4.863,z,0,4.956,z,.091,0x272724,8)
     R(0,4.647,z,0,4.676,z,.341,0x705e4c,12)
     if(j%3===1||j===7)R(-3.429,4.821,z-.32,3.417,4.821,z-.32,.052,0x932c1d,7)
   }
 }
 function hall(){
   let cone
   const first=-.345,last=end+.29
   B(0,-.014,-Y(first,last),26.989,.165,last-first,soot)
   quad(m.floor,[-13.495,.108,-first],[13.495,.108,-first],[13.495,.108,-last],[-13.495,.108,-last],
     -13.495,first,26.99,last-first)
   B(0,6.523,-36.895,18.55,.242,73.845,0x9e866e)
   for(let s of S){
      if(s>0)B(3.752,2.453,-3.033,.317,4.835,6.075,brick)
      else{
        B(-5.194,2.425,-1.782,.254,4.731,3.605,brick)
        seg(-5.067,-3.585,-3.563,-5.471,w=>{
           B(0,2.418,-.089,w+.084,4.714,.164,brick)
           brickface(0,2.221,.011,w+.021,4.352,0xa66742)
           B(0,.29,.099,w+.023,.356,.187,soot)
           B(0,1.914,.091,1.272,1.353,.128,iron)
           card(1237,0,298,300,0,1.921,.17,1.213,1.287)
        })
        B(-3.711,2.345,-5.727,.242,4.511,.605,brick)
      }
      B(s*9.16,3.285,-38.064,.36,6.577,71.41,brown)
      B(s*4.719,5.938,-36.885,3.013,.271,73.737,soot,0,0,-s*.311)
      B(s*2.174,5.978,-36.901,3.221,.121,73.811,stone,0,0,-s*.237)
      B(s*1.413,6.063,-36.915,.17,.043,73.713,0xb5b7a8,0,0,-s*.237)
      for(const d of [7.854,21.571,30.673,39.798,58.323]){
         const span=d===30.673?6.317:2.372
         B(s*1.397,6.019,-d,.267,.052,span,d===30.673?m.light:0xbebdaa,0,0,-s*.237)
      }
      B(s*3.404,4.348,-36.887,.242,.357,73.701,brown)
      B(s*3.332,4.221,-36.887,.288,.074,73.689,black)
      B(s*3.321,4.624,-36.901,.072,.076,73.685,iron)
      for(let i=0;i<3;i++){
         const t=s*(2.759+i*.207)
         R(t,4.732,-.113,t,4.732,-72.691,.082,i===2?red:soot,6)
      }
      G(s*3.545,0,-36.707,-s*H,()=>{
         brickface(0,5.369,0,73.29,2.21,0xb7895e)
         for(let i=0;i<24;i++){
            const x=(i-11.5)*3.031
            glass(x,5.024,.019,2.893,.653,3)
            B(x,4.583,.057,.078,.572,.138,iron)
         }
      })
   }
   for(let i=0;i<18;i++){
      let z=-2.671-i*3.993
      B(0,5.554,z,7.081,.081,.088,iron)
      for(let s of S){
         beam(0,6.372,s*3.486,5.548,z,.129,.137,soot)
         beam(0,5.559,s*1.546,5.981,z,.043,.058,soot)
         B(s*2.98,4.528,z,.812,.063,.061,iron)
      }
      B(0,5.977,z,.056,.854,.063,iron)
      if(i===7)continue
      R(0,5.463,z,0,4.783,z,.018,iron,4)
      k.add(cone??=new T.CylinderGeometry(.102,.323,.188,10),soot,new T.Matrix4().makeTranslation(0,4.736,z))
      R(0,4.607,z,0,4.65,z,.263,m.bulb,10)
   }
   for(let [j,d] of arches.entries())G(0,0,-d,0,()=>{
      // The clock wall was opened an irregular course at a time. The brick
      // bond stays in register across both jambs and the narrow keystone.
      if(j===1){
        const span=3.721,courses=48,dy=5.21/courses
        for(const s of S){
          for(let i=0;i<courses;i++){
            const t=(i+.5)/courses,y=.105+i*dy
            const radius=2.425*(1-t**2.275)**.563+.047
            const cut=Math.round(radius*19)/19+.047*sin(i*12.33+s*44)
            const a=s===1?cut:-span,b=s===1?span:-cut,u=.323+.015*sin(i*33.01+s*61.72)
            for(const f of S){
              const A=f>0?a:b,B=f>0?b:a
              quad(m.brick,[A,y,f*.312],[B,y,f*.312],[B,y+dy,f*.312],[A,y+dy,f*.312],
               A,y,B-A,dy,0xac7851)
            }
            B(s*(cut+.074),y+dy*.51,0,.151,dy*.936,2*u,[0xa46b45,0xa97b53,0x996b51,0xac7148,0x8a543d][i%5])
          }
          for(let f of S)G(0,0,.313*f,f<0?pi:0,()=>{
            B(2.811*s,3.213,.063,.226,.272,.105,bronze)
            B(2.811*s,3.218,.134,.193,.249,.059,m.bulb)
            B(2.812*s,3.343,.156,.264,.046,.281,black)
            B(2.811*s,3.067,.134,.244,.066,.226,0x473322)
          })
        }
        B(0,5.84,0,7.441,1.05,.593,brown)
        for(const f of S)G(0,0,.312*f,f<0?pi:0,()=>{
          quad(m.brick,[-span,5.315,0],[span,5.315,0],[span,6.387,0],[-span,6.387,0],-span,5.315,2*span,1.072,0xac7851)
        })
        const u=.324,y=4.047,h=.673
        B(2.678,4.561,.426,.13,1.114,.174,iron)
        B(1.457,4.733,h,2.739,.096,.128,0x2f2927)
        beam(1.013,4.721,2.705,4.089,h,.088,.081,iron)
        beam(1.165,4.741,2.69,5.313,h,.047,.054,0x332e2b)
        for(const s of S)R(u+.116*s,4.51,h,u+.116*s,4.747,h,.021,bronze,5)
        R(u,y,h-.144,u,y,h+.146,.579,0x28221d,32)
        R(u,y,h-.12,u,y,h+.115,.603,0x55442c,32)
        for(const s of S)G(u,y,h+s*.164,s<0?pi:0,()=>face(m.clock,0,0,0,1.178,1.178))
        return
      }
      for(let s of S){
         B(s*3.203,1.279,0,1.69,2.517,.543,0x9c6b4e)
         brickface(s*3.203,1.266,.284,1.69,2.491,0xc68658)
         B(s*3.125,.211,0,1.756,.33,.613,brown)
         for(let i=0;i<13;i++){
            const x0=2.355*Math.sqrt(1-i*i/169),x1=2.355*Math.sqrt(1-(i+1)**2/169)
            const u=max(.381,(x0+x1)*.5),y=2.512+i*.216
            B(s*(u+4.064)/2,y+.111,0,4.064-u,.223,.547,0x9a6548)
            brickface(s*(u+4.064)/2,y+.111,.283,4.064-u,.217,0xbd7c4d)
            B(s*(u+.091),y+.108,0,.222,.196,.621,i%3?0x975e3f:0x78492f)
         }
      }
      B(0,5.954,0,8.068,1.291,.542,brown)
      brickface(0,5.953,.281,8.07,1.29,0xbe8352)
   })
   function poster(x,y,z,i){
      B(x,y,z,1.176,1.463,.043,black)
      B(x,y,z+.028,1.097,1.394,.039,ivory)
      face(m.poster,x,y,z+.059,.896,1.138,(i%4)*.25+.001,.501-floor(i/4)*.5,.248,.498)
   }
   function closeDisplay(x,w,id){
     const apparel=id===7,bar=id===8,popup=id===41,cookies=id===3||id===5
     const glass=0x564435,dark=0x34251d
     if(apparel||bar){
       // The south window is apparel. On the north side the illuminated
       // bottle wall, stools and host station belong to a restaurant.
       const glassW=w-.441
       B(x,.22,-1.637,glassW,.194,3.462,0x583a27)
       B(x,3.519,-1.643,glassW,.126,3.341,dark)
       for(const s of S)B(x+(w*.5-.353)*s,1.916,-1.623,.174,3.246,3.291,0x4b3124)
       if(bar){
         B(x,.798,-.709,w-.555,1.112,.667,0x352522)
         B(x,1.351,-.691,w-.522,.101,.753,0x735d45)
         B(x,1.395,-.68,w-.464,.037,.776,0x453b31)
         for(let j=0;j<4;j++){
            const u=x+(j-1.5)*1.271
            B(u,.839,-.336,1.049,.853,.033,0x4f3325)
            B(u,.814,-.312,.918,.702,.022,0x67412c)
            R(u,3.511,-1.211,u,2.501,-1.211,.014,0x743e28,5)
            R(u,2.371,-1.211,u,2.618,-1.211,.131,0x7e3321,9)
            R(u,2.338,-1.211,u,2.432,-1.211,.126,m.bulb,9)
            B(u,2.938,-3.062,1.268,.061,.22,0xad8662)
            B(u,2.919,-3.061,1.189,.042,.227,m.bulb)
            R(u-.192,1.414,-.647,u-.192,1.446,-.647,.126,ivory,8)
            for(let r=0;r<2;r++){
              const Z=-.828+r*.159
              R(u+.213,1.424,Z,u+.213,1.742,Z,.068,[0x61361c,0x294337][r],6)
              R(u+.213,1.729,Z,u+.213,1.875,Z,.033,0x345035,6)
              B(u+.213,1.571,Z+.069,.102,.127,.017,0xdbbd88)
            }
         }
         guest(x-.816,-1.751,.187,'clerk')
         B(x+1.746,1.608,-.647,.421,.36,.064,iron,0,-.079)
         B(x+1.746,1.582,-.59,.354,.284,.051,0x524137)
       }else{
         for(let i=-1;i<=1;i++){
           const u=x+i*1.72
           if(!i)continue
           B(u,1.682,-2.212,1.446,2.218,.078,0x77503b)
           plate(i<0?7:6,u,1.681,-2.16,1.353,2.078)
         }
         B(x,.407,-.875,w-.512,.192,1.124,0xf1dbad)
         for(let j=0;j<5;j++){
           const u=x+.859*(j-2),h=.387+.274*(j%3)
           B(u,.495+h*.5,-.821,.716,h,.711,0xa57451)
           if(j%3===2){
              window.CityBotanicals?.(k)?.spray(3,u,.419+h,-.714,.938,.675,.339,2)
              R(u,.488+h,-.794,u,.714+h,-.794,.179,0xb86337,8)
           }else{
              for(let p=0;p<4;p++)B(u,.573+h+.11*p,-.772,.456+p*.038,.109,.343,
                [0x432522,0xac8b61,0x6e5e55,0xdac89e][(p+j)%4],.122*(j-p))
           }
         }
         face(m.doorFilm,x,1.911,.015,glassW,3.204,0,2.309,1,3.204)
         for(let i=-2;i<=2;i++)B(x+i*glassW*.25,1.923,.075,.058,3.434,.115,0x493832)
       }
       return
     }
     const casing=cookies?0x642d20:popup?0x30443a:0x5d3723
     B(x,.643,-.495,w-.521,.919,.872,casing)
     B(x,1.141,-.441,w-.447,.083,1.093,stone)
     const n=ceil((w-.541)/1.529),span=(w-.632)/n
     for(let j=0;j<n;j++){
       const u=x+(j+.5-n/2)*span
       B(u,.662,-.028,span-.136,.646,.087,dark)
       B(u,.63,.023,span-.248,.537,.038,casing)
       B(u,2.182,-1.131,.05,2.966,.056,iron)
       B(u,3.348,-.483,.719,.069,.151,m.bulb)
       if(cookies||id===10||id===4){
         B(u,1.237,-.35,span-.055,.115,.697,wood)
         face(m.stock,u,1.561,-.391,span-.094,.543,((j+1)%4)*.25+.001,.034,.248,.237)
         B(u,1.883,-.356,span-.054,.081,.753,bronze)
         B(u,1.828,-.111,span-.102,.024,.119,m.bulb)
         face(m.doorFilm,u,1.585,.038,span-.032,.601,0,3.2845,1,.601)
         B(u+span*.487,1.584,.065,.032,.681,.042,glass)
         B(u,1.496,-.137,.248,.152,.02,0xe3c895)
       }else{
         R(u,3.447,-.641,u,2.961,-.641,.014,0x322b23,4)
         R(u,2.759,-.641,u,2.981,-.641,.135,m.bulb,10)
         B(u-.248,1.333,-.316,.67,.311,.36,wood)
         B(u-.219,1.523,-.263,.722,.071,.431,cream)
         for(let p=0;p<4;p++)B(u-.465+.168*p,1.697,-.282,.151,.267,.236,
           [0x97632a,0xc34d32,0x5b4534,0x6b6129][(p+j)%4])
         if(j%2)window.CityBotanicals?.(k)?.spray(1+j%4,u+.455,1.25,-.318,.54,.626,.13,2)
         R(u+.455,1.172,-.321,u+.455,1.388,-.321,.117,0xad723e,7)
       }
     }
     B(x-w*.283,1.516,-.416,.57,.786,.051,dark)
     plate(cookies?9:popup?8:id===6?11:10,x-w*.283,1.522,-.38,.542,.745)
     guest(x+1.04,-1.38,.13,'clerk')
   }
   function shop(x,w,id,open,n=0){
      const depth=open?5.444:id===7||id===8?3.529:2.316
      B(x,2.137,-depth,w,4.298,.346,brown)
      if(open&&id===2)brickface(x,1.897,-depth+.206,w-.375,3.611,0x8d5037)
      else{
        const page=({7:0,8:1,40:3,41:3,3:4,5:4,6:2,30:2,37:4,4:4,31:2,10:4})[id]??5
        plate(page,x,1.926,-depth+.211,w-.381,3.592)
      }
      for(let s of S){
        const u=x+s*(w/2-.183)
        B(u,2.03,-depth*.5,.364,4.203,depth+.102,0x955135)
        brickface(u,2.081,.06,.363,4.102,0xab7149)
        B(u,.302,.041,.411,.417,.16,black)
      }
      B(x,3.825,.369,min(w-.437,5.546),.548,.183,0x302720)
      sign(id,x,3.825,.474,min(5.299,w-.531),.446)
      const lead=x+n*(w*.5-.789),np=id===7||id===8
      B(lead,3.422,.598,.049,.069,1.254,iron)
      G(lead,0,.803,H,()=>{
        const l=np?1.127:1.417
        for(const s of S)B(s*l*.359,3.289,0,.034,.25,.049,bronze)
        B(0,3.018,0,l,.489,.104,0x653826)
        sign(id,0,3.017,.058,l-.069,.41)
        G(0,3.017,-.058,pi,()=>sign(id,0,0,0,l-.069,.41))
      })
      for(let i=0;i<4;i++)B(x+(i-1.5)*w/4,3.459,-.531,.621,.049,.128,m.bulb)
      if(open&&id===40)return florist(x,w)
      if(open){
        B(x,3.572,-depth/2,w,.122,depth,0x90654d)
        B(x,.126,-depth/2,w,.034,depth,0x433027)
        spectacleRoom(x,w)
        for(let s of S)G(x+s*(w/2-.378),0,-2.747,-s*H,()=>{
           brickface(0,1.83,.01,5.34,3.466,0xad6d43)
           B(0,.646,.147,4.466,1.014,.299,wood)
           B(0,1.182,.218,4.57,.114,.422,cream)
           for(let i=-1;i<=1;i++){
              let X=i*1.426
              B(X,2.083,.143,1.378,1.738,.264,0x512d1f)
              face(m.stock,X,2.083,.29,1.232,1.573,(i+1)*.25,id===2?.501:.002,.248,.496)
              B(X,2.976,.223,1.162,.039,.182,m.bulb)
              for(let j=-2;j<=2;j++)for(let r=0;r<3;r++)B(X+j*.247,.411+r*.275,.329,.072,.031,.062,0xe1c989)
              for(let h=0;h<=4;h++)B(X,1.343+h*.302,.316,1.249,.02,.048,0xaf8250)
              face(m.doorFilm,X,2.091,.358,1.276,1.565,0,3.3085,1,1.565)
           }
           B(0,3.176,.16,4.373,.36,.253,black)
           sign(id===2?39:38,0,3.171,.302,3.622,.281)
        })
        for(const s of S)sign(39,x+s*3.019,3.138,-4.802,2.18,.237)
        for(let i=-1;i<=1;i++){
           B(x+i*.541,.149,-1.466,.539,.007,2.418,0x8e7b61)
           B(x+i*.541,.153,-1.466,.474,.009,2.371,0x927f62)
        }
      }else{
        closeDisplay(x,w,id)
      }
   }
   for(let s of S)G(3.567*s,0,0,-s*H,()=>{
      const unit=(a,b,id,open=false)=>shop(-s*(a+b)/2,b-a,id,open,s)
      const wall=(a,b)=>{
         let w=b-a,x=-s*(a+b)/2
         B(x,2.038,-.14,w,4.076,.248,brown)
         brickface(x,2.086,0,w,4.128,0xb5825b)
         B(x,.267,.049,w,.382,.129,soot)
         if(a===24.422&&s<0){
           // A section of the old factory supply, opposite the clock.
           const steel=0x665b4a,feed=0x913522,fillet=0x393435
           for(const [u,y,r,tint] of [[25.326,4.41,.074,feed],[27.344,2.118,.121,steel],[29.931,4.338,.222,fillet]]){
             R(u,.195,.363,u,y,.363,r,tint,10)
             for(let v=.628;v<y;v+=1.017){
               R(u,v-.038,.363,u,v+.035,.363,r+.044,0x49423c,10)
               B(u,v,.156,.169,.092,.284,iron)
             }
           }
           R(25.324,2.002,.317,27.344,2.002,.317,.089,feed)
           R(27.313,2.128,.36,29.881,2.128,.36,.114,steel)
           R(27.372,.938,.352,29.922,.938,.352,.145,0x514438)
           for(let j=0;j<6;j++){
             const u=27.53+j*.448
             R(u,2.128,.36,u+.06,2.128,.36,.147,iron,8)
           }
           for(const [u,y,size] of [[27.344,1.414,.222],[29.938,2.316,.292]]){
             R(u,y,.388,u,y,.653,.072,0x645043)
             const point=j=>[u+size*cos(pi*j/9),y+size*sin(pi*j/9),.665]
             for(let j=0;j<18;j++){
               R(...point(j),...point(j+1),.02,0x82311b,5)
               if(j%3===0)R(u,y,.664,...point(j),.016,iron,4)
             }
           }
           poster(26.256,1.264,.097,1)
           poster(28.611,3.081,.097,0)
         }else if(a===24.422){
           for(const [d,j] of [[25.57,7],[27.448,6],[29.346,2]]){
             poster(-d,2.052,.085,j)
             B(-d,2.741,.156,1.153,.078,.315,0x44362c)
             B(-d,2.693,.247,.869,.043,.071,m.bulb)
           }
         }else{
           const n=floor(w/2.398)
           for(let j=0;j<n;j++)poster(x+w*((j+.5)/n-.5),2.068,.087,(j+floor(a)+(s===1?4:0))%8)
         }
      }
      if(s>0)wall(0,6.001)
      else{
        wall(5.47,6.001)
        G(0,0,-1.497,0,()=>wall(.107,3.585))
      }
      unit(6.001,12.327,s===-1?7:8)
      wall(12.327,14.745)
      unit(14.745,24.422,s===-1?2:41,s===-1)
      wall(24.422,33.53)
      unit(33.53,43.401,s===1?40:3,s===1)
      unit(43.401,51.17,s===1?4:5)
      unit(51.17,60.647,s===1?30:6)
      unit(60.647,72.477,s===1?31:10)
   })
 }

 function concourse(){
   B(0,6.523,-Y(73.818,end),26.99,.242,end-73.818,0x726052)
   for(const [i,[a,b,c,w]] of rooms.entries()){
     k.phases(function marketRoom(){
       const z=-Y(a,b),jobs=[]
       for(const [side,s] of S.entries()){
         const x=c+s*w
         G(x,0,z,-s*H,()=>{
           brickface(0,5.19,0,b-a,2.447,0xb77850)
           B(0,4.052,.047,b-a,.253,.27,0x432e28)
           B(0,4.169,.052,b-a,.063,.367,0x201f20)
           B(0,4.247,.133,b-a,.049,.148,0xa2866a)
         })
         for(const [off,y,r,tint] of [[.21,4.546,.072,red],[.38,4.85,.067,iron],[.34,5.076,.11,0x8a8276]]){
           const u=x-s*off
           R(u,y,-a,u,y,-b,r,tint,7)
         }
         const n=ceil((b-a)/2.76)
         for(let j=0;j<n;j++){
           const u=x-s*.24,d=a+(j+.5)*(b-a)/n
           G(u,0,-d,-s*H,()=>{
             B(0,5.764,-.093,(b-a)/n-.028,1.016,.093,0x342e2c)
             const width=(b-a)/n
             for(let k=0;k<4;k++)face(k%2?0xcbbfa4:0xfce3b4,(k-1.5)*width*.236,5.772,-.033,width*.224,.887)
             B(0,5.284,.038,width-.038,.093,.26,0xb19477)
             B(0,4.885,-.108,.051,.655,.462,0x372a27)
           })
         }
         let l=a
         for(const [h,id] of tenants[i][side]){
           const start=l
           jobs.push(function counterBay(){
             G(x,0,-Y(start,h),-s*H,()=>stall(h-start,id,s,i))
           })
           l=h
         }
       }
       for(let d=74.545;d<end-1.2;d+=3.993){
         if(d<a||d>=b)continue
         G(c,0,-d,0,()=>{
            for(const s of S){
              beam(0,6.348,s*w,5.172,0,.156,.144,0x896848)
              beam(s*w*.52,5.188,s*w*.72,5.512,0,.061,.068,iron)
              B(s*w*.788,5.362,0,.057,.368,.064,iron)
            }
            B(0,5.194,0,2*w-.332,.065,.082,0x413934)
            B(0,5.856,0,.062,1.137,.079,0x413934)
            R(0,5.231,0,0,4.582,0,.018,iron,4)
            R(0,4.513,0,0,4.664,0,.151,0x66523a)
            R(0,4.48,0,0,4.562,0,.321,soot,10)
            R(0,4.441,0,0,4.486,0,.288,m.light,10)
            if(w>4.8&&!k.eco){
              for(let j=0;j<9;j++){
                const t=j*pi/4.5,dx=.517*sin(t),dz=.517*cos(t)
                R(.087*dx,4.86,.087*dz,dx,4.221,dz,.014,0x8a602a,4)
                R(dx,4.223,dz,.463*dx,3.759,.463*dz,.013,0xad803d,4)
              }
            }
         })
       }
       const [,,prev,W]=rooms[i-1]||[0,0,0,3.56]
       const left=max(prev-W,c-w),right=min(prev+W,c+w)
       for(const [l,h] of [[-13.454,left],[right,13.454]]){
         B(Y(l,h),3.196,-a,h-l,6.393,.397,0x533b30)
         for(const s of S)G(Y(l,h),0,-a+s*.207,s<0?pi:0,()=>{
            brickface(0,3.194,0,h-l,6.389,0xbb8966)
            B(0,.322,.027,h-l,.424,.061,0x433a33)
         })
       }
       for(const x of [left,right]){
         B(x,2.4,-a,.263,4.634,.468,0x353739)
         B(x,.411,-a,.348,.644,.525,0x453c36)
       }
       B(Y(left,right),4.61,-a,right-left+.48,.274,.477,black)
       if(i===2||i===4||i===6)G(Y(left,right),0,-a,0,()=>{
         B(0,3.772,0,2.417,.576,.111,0x292727)
         for(const s of S){
           R(.84*s,4.677,0,.84*s,4.022,0,.018,iron,4)
           G(0,3.772,s*.062,s<0?pi:0,()=>merchant(s===1?28:29,0,0,.001,2.389,.532))
         }
       })
       k.phases(...jobs)
     })
   }
   k.phases(waterWell,westEntrance)
 }
 function guest(x,z,yaw,role='browse',height=.108,seat=0,turn=0,pair=false){
   const a=k.frame().elements,spots=k.parent.userData.diners??=[]
   spots.push([a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z,atan2(a[8],a[10])+yaw,a[13]+height,seat,seat>0&&role==='diner',turn,pair,role])
 }
 function merchant(i,x,y,z,w,h){
   face(m.tenant,x,y,z,w,h,i%4*.25+.001,.876-floor(i/4)*.125,.248,.123)
 }
 function stock(i,x,y,z,w,h){
   face(m.cases,x,y,z,w,h,i%4*.25+.001,.502-floor(i/4)*.5,.248,.496)
 }
 function menu(i,x,y,z,h=.966){
   B(x,y,z,h*.822,h+.053,.079,0x523921)
   face(m.board,x,y,z+.048,h*.794,h,i%4*.25+.001,.502-floor(i/4)*.5,.248,.496)
 }
 function tiles(x,y,z,w,h,c=0xfff9ee){face(m.glaze,x,y,z,w,h,0,0,w,h,c)}
 function taqueria(W,id){
   const pork=id===3,accent=pork?0xa92813:0x14536c,dark=0x343132,steel=0xa09b90
   const left=.5*W-1.071,right=-left
   // The kitchen runs behind the service hatch, with a tiled return
   // and a separate till and cooler to the left of the cooking line.
   B(0,2.081,-2.909,W+.123,4.071,.211,0xa69574)
   tiles(0,2.131,-2.792,W,4.082)
   B(0,3.788,-1.397,W+.079,.148,2.818,0xa3896b)
   for(let s of S){
     const x=s*(W+.17)*.5
     B(x,2.054,-1.467,.314,4.137,3.091,0x843c2e)
     tiles(x,2.113,.092,.314,4.06)
     B(x,.293,.127,.342,.354,.076,accent)
     G(x-s*.165,0,-1.352,-s*H,()=>tiles(0,2.071,.018,2.783,4.042))
   }
   B(0,3.452,-.048,W+.185,1.032,.214,accent)
   B(0,3.398,.078,W+.161,.791,.073,pork?0xefe2bf:accent)
   merchant(id,0,3.417,.129,5.047,.763)
   for(let s of S){
     B(s*3.54,3.413,.142,1.442,.048,.043,pork?accent:cream)
     B(s*3.54,3.265,.142,1.442,.026,.041,pork?accent:cream)
     B(s*3.54,3.561,.142,1.442,.026,.041,pork?accent:cream)
     R(s*.953,2.813,-1.821,s*.953,3.781,-1.821,.018,dark,5)
     R(s*.953,2.792,-1.821,s*.953,2.887,-1.821,.224,dark,8)
     R(s*.953,2.783,-1.821,s*.953,2.814,-1.821,.17,m.light,8)
   }
   for(const x of [left,right]){
      menu(pork?0:1,x,2.411,.112,.936)
      B(x,2.924,.227,.979,.09,.243,dark)
      B(x,2.866,.221,.827,.042,.107,m.light)
   }
   B(0,.635,-.411,W-.055,1.076,.827,0xa9a08e)
   tiles(0,.641,.018,W-.067,1.062,0xfffaf2)
   B(0,.216,.036,W,.189,.041,accent)
   B(0,1.041,.041,W,.071,.028,accent)
   B(0,1.165,-.329,W+.069,.097,.886,0xabada7)
   B(0,1.222,-.318,W+.077,.029,.921,0xc9cece)
   B(0,1.181,.135,W,.084,.023,0x66615b)
   B(0,.587,-2.409,W-.064,1.052,.758,0x5c5956)
   B(0,1.139,-2.388,W-.039,.108,.817,0x9d9a93)
   for(let i=0;i<4;i++)B((i-1.5)*2.184,1.102,-2.014,2.046,.052,.085,0x383633)
   B(-.556,2.734,-2.264,4.021,.313,1.048,0x8b8881)
   B(-.556,3.329,-2.456,3.914,.991,.574,0x6d6b69)
   B(-.556,2.598,-1.733,4.05,.124,.115,0x5c5b58)
   B(-.556,2.524,-1.844,3.737,.048,.13,m.light)
   for(let j=-8;j<=8;j++)B(-.558+j*.211,2.951,-2.139,.023,.199,.074,0x303133)
   B(-.717,1.243,-2.376,3.737,.116,.685,0x44423e)
   for(let i=0;i<8;i++){
     const x=-2.156+i*.412
     R(x,1.286,-2.359,x,1.342,-2.359,.175,0x28231e,9)
     R(x,1.342,-2.359,x,1.38,-2.359,.137,i%5?0xdfad69:0xb87749,9)
   }
   const skewer=2.218
   if(pork){
     B(skewer,1.964,-2.409,1.124,1.61,.408,0x414246)
     R(skewer,1.179,-1.884,skewer,2.709,-1.884,.029,dark)
     R(skewer,1.189,-1.884,skewer,1.296,-1.884,.404,steel,12)
     const count=k.eco?8:19
     for(let i=0;i<count;i++){
        const t=i/count,y=1.399+t*.839
        R(skewer+(r()-.5)*.023,y,-1.884,skewer,y+.908/count,-1.884,.143+.166*t+.012*sin(i*3.621),
          [0x913716,0x9f3e18,0xb65820,0x7c3216][i%4],11)
     }
     R(skewer,2.25,-1.884,skewer,2.433,-1.884,.124,0xdea547,8)
     B(skewer,2.737,-2.407,1.323,.141,.921,steel)
     B(skewer,2.66,-2.064,.917,.039,.145,m.bulb)
   }else{
     B(skewer,1.616,-2.265,1.476,.864,.688,0x595c58)
     tiles(skewer,1.633,-1.904,1.453,.858,0xa3c6c9)
     stock(3,skewer,1.686,-1.893,1.36,.668)
   }
   const cooler=right+.101
   B(cooler,1.498,-2.35,1.228,2.59,.85,0x313c42)
   stock(1,cooler,1.503,-1.906,1.131,2.373)
   B(cooler,1.492,-1.891,.065,2.391,.051,steel)
   B(cooler,2.723,-1.902,1.206,.184,.073,accent)
   B(cooler,2.619,-1.851,1.143,.035,.042,m.bulb)
   for(let i=0;i<8;i++){
     const x=-1.86+i*.483
     R(x,1.231,-.279,x,1.339,-.279,.199,steel,10)
     R(x,1.338,-.279,x,1.351,-.279,.173,[0x913420,0x739140,0x539052,0xe7bd92,0xdacd73,0xbd6f39,0x9a4a26,0x71863b][i],10)
     if(i%3)R(x,1.357,-.279,x+.066,1.469,-.359,.012,steel,4)
   }
   for(let x of [-2.074,1.742])B(x,1.469,-.148,.038,.547,.064,steel)
   B(-.173,1.756,-.24,3.994,.052,.421,steel)
   B(-.173,1.712,-.157,3.872,.021,.061,m.light)
   for(const x of [left,right]){
     B(x,1.29,-.242,.446,.09,.374,iron)
     B(x,1.463,-.199,.523,.353,.078,black,0,-.221)
     B(x,1.479,-.143,.471,.267,.017,0x747c79,0,-.221)
   }
   for(let j=0;j<6;j++){
     const x=2.103+j*.135
     R(x,1.227,-.233,x,1.473,-.233,.047,j%2?red:ivory,7)
     R(x,1.452,-.233,x,1.528,-.233,.017,cream,5)
   }
   for(const [x,t,role] of [[right,.02,'clerk'],[-1.24,-.11,'market'],[1.698,.076,'clerk']])
      guest(x,-1.435,t,role)
   guest(right+.2,.916,pi+.22,'order')
   guest(left-.1,.672,pi+.14,'order')
 }
 function vendors(W,s){
   const n=7,w=W/n
   B(0,2.173,-4.339,W+.369,4.332,.247,0x493027)
   B(0,3.563,-2.169,W+.362,.186,4.416,0x644c39)
   B(0,3.817,.022,W+.337,.381,.224,0x352b28)
   const bright=[0xb64026,0x2c4661,0x40584d,0x763931,0x9b6440,0x624848,0x594b75]
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*w,t=(i+(s>0?2:0))%7
     const cloth=t===0||t===3||t===5,c=bright[t]
     G(x,0,0,0,()=>{
       B(0,1.99,-4.181,w-.037,3.765,.188,c)
       B(0,.642,-2.737,w-.333,1.067,.732,t%2?c:0x724829)
       B(0,1.188,-2.677,w-.241,.064,.832,0xbfa176)
       B(0,.511,-2.32,w-.387,.669,.073,c)
       for(let s of S){
         B(s*(w/2-.069),1.951,-2.662,.071,3.676,.073,0x302f2b)
         B(s*(w/2-.069),3.428,-1.539,.073,.102,2.252,0x333330)
         B(s*(w/2-.069),3.096,-1.011,.024,.548,.024,0x282323)
       }
       B(0,2.858,-1.02,w-.101,.472,.049,c)
       if(i>1&&i<5)merchant(27,0,2.852,-.981,2.378,.433)
       else for(let p=-2;p<=2;p++)face(m.poster,p*.431,2.837,-.989,.272,.389,
        ((t+p+8)%4)*.25+.001,.501-floor(((t+p+8)%8)/4)*.5,.248,.498)
       B(0,3.287,-2.576,w-.102,.113,.083,0x302827)
       for(let j=-1;j<=1;j++){
         const a=j*.873
         R(a,3.263,-2.576,a,2.968,-2.576,.015,black,4)
         R(a,2.935,-2.576,a,3.015,-2.576,.109,m.bulb,7)
       }
       if(cloth){
         stock(5,0,1.926,-4.062,w-.312,2.396)
         B(0,2.298,-2.691,w-.236,.048,.047,bronze)
         const n=k.eco?5:8
         for(let j=0;j<n;j++){
           const u=(j+.5-n*.5)*(w-.443)/n,z=-2.69+r()*.142
           const y=1.366+r()*.116,h=2.026-y,d=bright[(j+2*t)%7]
           B(u,2.218,z,.017,.126,.017,bronze)
           beam(u-.141,2.053,u,2.183,z,.019,.023,wood)
           beam(u,2.183,u+.141,2.053,z,.019,.023,wood)
           B(u,y+h*.5,z,.263,h,.218,d,.065*j-.22)
           B(u-.012,2.001,z+.013,.353,.136,.243,d,.065*j-.22)
           B(u+.061,1.939,z+.155,.057,.107,.016,cream)
         }
       }else{
         const inventory=t===4?4:6
         for(let j=0;j<2;j++){
           const u=(j-.5)*w*.483
           stock(inventory,u,1.871,-4.074,w*.47,2.227)
           for(let q=0;q<2;q++){
             const z=-2.62-q*.34,a=t+q+j
             B(u,1.293+q*.163,z,w*.406,.128,.34,0x765d48)
             for(let l=0;l<4;l++){
               const x=u+(l-1.5)*.307
               if(inventory===4){
                 B(x,1.523+q*.164,z,.253,.343,.065,black)
                 face(m.poster,x,1.522+q*.164,z+.049,.242,.333,((a+l)%4)*.25+.001,.501-floor(((a+l)%8)/4)*.5,.248,.498)
               }else{
                 R(x,1.322+q*.163,z,x,1.383+q*.163,z,.082,bright[(a+l)%7],6)
                 R(x,1.38+q*.163,z,x,1.461+q*.163,z,.108,bright[(a+l)%7],6)
                 R(x,1.459+q*.163,z,x,1.467+q*.163,z,.081,0xd3b198,6)
               }
             }
           }
         }
       }
       if((i+s)%2===0)guest(.47,-3.594,-.13,'clerk')
       if(t<4)guest(-.38,-1.711,pi+.234,'browse')
     })
   }
 }
 function stall(w,id,s,i){
   const [,,tint,,type]=counters[id],open=browse.has(id),Z=open?-2.33:-.185
   const W=w-.399,depth=open?4.056:2.048
   if(id===3||id===5)return taqueria(W,id)
   if(id===27)return vendors(W,s)
   B(0,2.198,-depth,W+.441,4.375,.183,0x462f23)
   B(0,3.921,-depth*.5,W+.266,.166,depth,0x765843)
   for(const r of S){
     B(r*(W+.174)*.5,2.156,-depth*.5,.221,4.157,depth+.173,0x864c33)
     brickface(r*(W+.174)*.5,2.089,.108,.215,4.062,0xb07652)
     B(r*(W+.174)*.5,.3,.067,.258,.391,.135,black)
   }
   const n=ceil((W-.21)/2.366),span=(W-.21)/n
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*span
     if(type===0&&j%3===1||type===3&&j%2){
       tiles(x,1.76,-depth+.111,span-.046,2.584,type===3?0x87b1b9:0xd3c5a8)
       menu(type===3?1:id===16?2:4,x,2.083,-depth+.191,1.359)
     }else stock(type,x,1.765,-depth+.108,span-.042,2.631)
     B(x,3.174,-depth+.153,span-.01,.084,.263,wood)
     B(x,3.113,-depth+.241,span*.92,.04,.062,m.bulb)
     if(j)B(x-span*.5,1.696,-depth+.263,.057,2.936,.256,iron)
     if(type!==5&&type!==0&&type!==3)for(let row=0;row<3;row++)
        B(x,.477+row*.69,-depth+.24,span-.024,.043,.235,0x523627)
     B(x,.33,-depth+.26,span,.458,.35,0x503222)
   }
   B(0,3.677,-.048,W+.113,.505,.248,tint)
   const width=min(5.147,W-.326)
   B(0,3.486,.124,width+.088,.938,.124,black)
   merchant(id,0,3.486,.195,width,.894)
   if(type===3||type===7||type===1||type===2||id===16){
     const x=-(W*.5-.769)
     menu(type===3?1:id===1?3:id===16?2:type===2?6:5,x,2.329,.124,1.106)
     B(x,2.947,.138,1.112,.077,.251,iron)
     B(x,2.898,.216,.911,.024,.082,m.light)
   }
   if(w>8){
     const x=s*(w*.5-.868)
     R(x,4.028,-.081,x,4.028,1.439,.028,black,5)
     for(const u of [.29,1.193])R(x,4.021,u,x,3.776,u,.013,iron,4)
     B(x,3.52,.765,.078,.609,1.313,tint)
     for(const dir of S)G(x,3.52,.765,H*dir,()=>merchant(id,0,0,.046,1.286,.58))
   }
   const sale=type<4||type===7
   B(0,.598,Z-.25,W-.043,.98,.723,sale?0x70462d:0x534035)
   B(0,.216,Z+.14,W-.062,.208,.096,0x3b3328)
   B(0,1.121,Z-.202,W+.078,.082,.88,type===3?0xc9ced2:0xc2a17c)
   if(type===3||type===7)tiles(0,.657,Z+.231,W-.063,.839,type===3?0x97bec3:0xe0e1de)
   const mP=ceil(W/2.79)
   for(let j=0;j<mP;j++){
     const portion=W/mP,x=(j+.5-mP*.5)*portion
     B(x,.632,Z+.163,portion-.114,.634,.073,j%3===1?0x463633:tint)
     if(j%3===1&&type!==3&&type!==7)merchant(id,x,.631,Z+.206,portion-.196,.546)
     R(x,3.697,-1.214,x,2.634,-1.214,.014,iron,4)
     R(x,2.582,-1.214,x,2.655,-1.214,.204,0x36291f,8)
     R(x,2.537,-1.214,x,2.591,-1.214,.146,m.bulb,7)
     if(j===0&&sale){
       B(x,1.194,Z-.135,.393,.064,.273,0x36383a)
       B(x,1.386,Z-.188,.413,.31,.068,iron,0,-.237)
       G(x,1.386,Z-.188,0,()=>B(0,.011,.036,.355,.264,.021,0x789094,0,-.237))
     }else if(type===5||type===4||type===6){
       stock(type,x,1.63,Z-.087,portion-.126,.945)
       B(x,1.233,Z-.084,portion-.094,.134,.466,wood)
     }else{
       const bay=portion-.191
       B(x,1.205,Z-.123,bay,.088,.53,type===3?0xf0f2ef:0xa06c46)
       const p=k.eco?3:6
       for(let j=0;j<p;j++){
         const u=x+bay*((j+.5)/p-.5),h=.061+.064*r(),v=Z-.143+.171*(r()-.5)
         const color=type===3?[0xe5ae91,0x815040,0xa1b4ad,0xc14a2a][j%4]:type===2||type===1?[0xac5423,0xc8803d,0xd7a157][j%3]:
          [0x7a8636,0x9d3d20,0xbf6f3b,0xf4cf82,0x804f29,0x365329][j%6]
         if(type===1||type===7){
           R(u,1.21,v,u,1.376+h,v,.077,j%3===1?cream:tint,7)
           if(type===1)R(u,1.361+h,v,u,1.503+h,v,.033,tint,6)
           else R(u,1.392+h,v,u,1.401+h,v,.084,ivory,7)
         }else if(type===2){
           const bread=j%2?0xd79249:0xb6652d
           k.add(stoneMesh(.119,1),bread,new T.Matrix4().makeScale(1.104,.818,1.621).setPosition(u,1.303,v))
           if(!k.eco)for(let q=-1;q<=1;q++)R(u-.042,1.384,v+.054*q+.039,u+.046,1.389,v+.054*q-.021,.013,0xf3cb7c,4)
           B(u,1.248,Z+.151,.136,.068,.016,cream)
         }else if(type===3){
           k.add(stoneMesh(.153,1),j%3?0x9ca6ab:0xc95b39,new T.Matrix4().makeScale(.498,.39,1.712).setPosition(u,1.292,v))
           R(u,1.324,v+.166,u,1.339,v+.166,.013,black,4)
           R(u-.066,1.323,v-.265,u+.066,1.323,v-.265,.031,0x644a3e,4)
         }else k.add(stoneMesh(.148,0),color,new T.Matrix4().makeScale(.89,h/.095,1.32).setPosition(u,1.244+h*.577,v))
       }
       if(type===3||type===2){
         B(x,1.634,Z-.14,bay,.041,.585,ivory)
         B(x,1.606,Z+.092,bay-.05,.023,.058,m.light)
         for(const s of S)B(x+s*(bay*.5-.035),1.362,Z+.131,.032,.541,.045,iron)
       }
     }
   }
   if(id%3!==1)guest(-W*.197,Z-.944,.09,'clerk')
   if(id%3!==2)guest(W*.29,Z+.912,pi+.216,sale?'order':'browse')
 }
 function waterWell(){
   G(fountain[0],0,-fountain[1],H,()=>{
     const rust=0x5a3827,blue=0x293545,cap=0x525663
     // The open pipe discharges through a circular hole in the grating.
     // The annulus and its wall are separate, so the coins catch the light.
     const n=32
     const rim=(j,y,d)=>[d*sin(2*pi*j/n),y,d*cos(2*pi*j/n)]
     const edge=(j,y)=>{
        const [u,,v]=rim(j,y,1),scale=1.579/max(abs(u),abs(v))
        return [u*scale,y,v*scale]
     }
     for(let j=0;j<n;j++){
       const tone=[0x4c332b,0x493229,0x473530,0x514241][j%4]
       quad(tone,rim(j,.362,.677),edge(j,.362),edge(j+1,.362),rim(j+1,.362,.677))
       quad(j%4===2?0x36476c:0x252332,rim(j+1,.119,.657),rim(j,.119,.657),rim(j,.361,.677),rim(j+1,.361,.677))
       quad(0x312524,edge(j,.103),edge(j+1,.103),edge(j+1,.36),edge(j,.36))
     }
     R(0,.108,0,0,.121,0,.66,0x15182a,20)
     const coin=k.rng(311),count=k.eco?66:170
     for(let i=0;i<count;i++){
       let u=2.96*(coin()-.5),v=2.96*(coin()-.5)
       if(hypot(u,v)<.706||v< -1.32)continue
       const size=.011+coin()*.017,y=.365+coin()*.003
       quad([0xab7150,0x727377,0xac977c,0xadb2ca][i%4],[u-size,y,v],[u,y,v+size],[u+size,y,v],[u,y,v-size])
     }
     // The fluted stone forms a U. A gap behind the elbows leaves a view
     // across the market instead of a freestanding fountain in open space.
     for(const s of S){
       B(1.52*s,2.296,-1.401,.419,4.458,.537,0x584b48)
       B(1.53*s,4.606,-1.277,.591,.271,.812,0x655c53)
       B(1.52*s,.582,-1.401,.516,.639,.672,cap)
       for(let i=0;i<6;i++){
         B(1.52*s+(i-2.5)*.072,2.711,-1.121,.057,3.549,.052,i%2?0x615854:0x70615f)
       }
       B(1.53*s,1.196,-1.396,.463,.111,.633,0x483d38)
     }
     B(0,4.869,-1.393,3.682,.49,.716,0x66534a)
     for(let j=0;j<8;j++)B(0,5.158+.159*j,-1.404,3.481,.15,.516,j%2?0x60463d:0x5a443c)
     B(0,.646,-1.514,2.696,.734,.19,0x272335)
     B(0,3.876,-1.493,2.797,1.514,.28,0x4f474e)
     for(let j=0;j<18;j++)B((j-8.5)*.141,3.895,-1.324,.106,1.432,.084,0x4e536a)
     const main=0x373845
     R(0,4.137,-1.83,0,4.137,-.264,.147,main,12)
     for(let j=0;j<6;j++){
       const a=H*j/6,b=H*(j+1)/6
       R(0,3.865+.272*cos(a),-.272+.272*sin(a),0,3.865+.272*cos(b),-.272+.272*sin(b),.156,0x503941,10)
     }
     R(0,3.677,0,0,3.892,0,.113,main,12)
     for(const [z,color] of [[-.316,rust],[-1.075,0x7b6860],[-1.244,rust]])
       R(0,4.137,z,0,4.137,z+.072,.19,color,12)
     R(0,3.742,0,0,3.821,0,.157,0x927058,12)
     R(0,3.707,0,0,3.743,0,.152,m.ice,12)
     const stream=(j,y,d)=>[d*sin(2*pi*j/12),y,d*cos(2*pi*j/12)]
     for(let j=0;j<12;j++){
       quad(m.water,stream(j,.125,.063),stream(j+1,.125,.063),stream(j+1,3.705,.098),stream(j,3.705,.098),
        j/12,0,1/12,3.58)
       if(j%2)R(...stream(j,.127,.089),...stream(j,3.715,.097),.004,m.ice,4)
     }
     for(const yaw of [0,H,-H])G(0,0,0,yaw,()=>{
       B(0,.412,1.581,3.365,.104,.136,blue)
       B(0,1.189,1.58,3.351,.07,.099,0x3a312c)
       for(let j=-11;j<=11;j++)B(j*.145,.809,1.579,.022,.742,.038,0x372927)
       if(!yaw)for(const s of S){
         R(s*1.581,.143,1.581,s*1.581,1.243,1.581,.047,black)
         R(s*1.581,1.211,1.581,s*1.581,1.274,1.581,.069,bronze)
       }
     })
     G(0,0,-1.584,pi,()=>{
       B(0,1.877,0,2.762,.066,.108,0x332722)
       for(let j=-9;j<=9;j++)B(j*.141,1.387,.003,.026,.934,.033,black)
       merchant(30,0,3.857,.111,2.261,.737)
     })
     // One six-spoke hand wheel and two valves on the feed riser.
     const x=-1.172,z=-1.082
     R(x,.274,z,x,4.167,z,.114,0x413d3d,9)
     R(x,4.167,z,0,4.167,z,.108,0x4f413d,9)
     for(const y of [.458,1.166,2.245,2.788,3.873])R(x,y,z,x,y+.077,z,.167,rust,9)
     R(x,2.577,z,x,2.577,z+.299,.11,cap,9)
     const hand=j=>[x+.266*sin(j*pi/9),2.577+.266*cos(j*pi/9),z+.29]
     for(let j=0;j<18;j++){
       R(...hand(j),...hand(j+1),.026,iron,5)
       if(j%3===0)R(x,2.577,z+.29,...hand(j),.016,iron,4)
     }
     guest(-2.28,1.349,2.07,'photo')
     guest(1.852,-2.516,-.644,'view')
   })
 }
 function westEntrance(){
   const w=4.582
   for(const [l,h] of [[-30.762,exit-w/2],[exit+w/2,31.496]]){
     B(Y(l,h),3.157,-end+.216,h-l,6.637,.477,0x853b30)
   }
   B(exit,5.167,-end+.241,w,2.937,.421,iron)
   G(exit,0,-end,pi,()=>{
     glass(0,4.385,.112,4.297,.922,3,2)
     for(let j=-2;j<=2;j++)B(j*.68,4.38,.174,.069,.969,.096,black)
     B(0,3.461,-.079,w,.704,.116,0x27201d)
     glass(0,3.526,-.009,w-.16,.543,3,2)
     B(0,3.119,-.015,w+.131,.129,.234,bronze)
     for(const s of S){
       B(2.213*s,1.589,-.576,.103,3.169,1.577,0x343234)
       B(2.129*s,1.063,-.449,.052,1.074,.061,bronze)
       B(.727*s,3.491,.05,.051,.722,.11,black)
       B(2.216*s,3.954,.112,.147,1.686,.141,iron)
     }
     B(0,2.917,-.78,4.281,.043,.089,m.light)
   })
 }
 function westBuildings(){
   if(far)return
   const red=0xb83421,navy=0x282a3b,trim=0xecd699
   const panel=(i,x,y,z,w,h)=>face(m.corner,x,y,z,w,h,i%3/3+.001,.502-floor(i/3)*.5,.331,.496)
   function bay(w,type,i){
     const isArt=type===1,c=isArt?red:type===0?0x454549:0x6a443a
     if(!near){
       B(0,2.403,.117,w,4.832,.222,c)
       if(type!==0)glass(0,2.029,.236,w-.513,3.38,4)
       return
     }
     brickface(0,5.251,.124,w-.01,2.357,isArt?0xb73425:0x8b4b36)
     B(0,.417,.113,w,.852,.241,c)
     B(0,4.457,.206,w,.202,.266,0x282b2c)
     B(0,4.621,.218,w,.142,.264,c)
     for(const s of S)B(s*(w*.5-.176),2.297,.123,.347,4.497,.284,c)
     if(type===0){
       panel(5,0,2.189,.268,w-.418,4.197)
       B(0,.192,.284,w-.427,.105,.123,0x252727)
       B(0,4.46,.332,w-.411,.357,.348,iron)
       B(0,4.233,.422,.798,.081,.271,m.light)
       return
     }
     const n=isArt?3:4,pitch=(w-.548)/n
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*pitch
       B(x,2.489,.126,pitch-.022,3.702,.168,c)
       if(isArt)panel(j,x,2.414,.224,pitch-.108,3.336)
       else display(x,pitch-.08,3.609,.543,.182,i%2?8:11)
       if(isArt){
         B(x,1.251,.24,pitch-.085,.059,.044,trim)
         B(x,1.06,.277,pitch-.121,.269,.041,0xf4dd9d)
         B(x,3.872,.243,pitch-.059,.043,.078,bronze)
       }
     }
     B(0,.768,.284,w-.37,.096,.171,isArt?red:stone)
     B(0,.123,.224,w-.051,.168,.167,isArt?0x812e27:soot)
     if(isArt&&i%2===1||type===2&&i%3===2){
       B(0,4.224,.284,w-.469,.659,.252,0x38292b)
       merchant(isArt?27:i%2?24:25,0,4.23,.423,w-.581,.612)
     }
     for(let s of S){
       const x=s*w*.346
       R(x,4.893,.178,x,5.022,.734,.031,black,5)
       R(x,5.022,.734,x,4.921,.875,.031,black,5)
       R(x,4.835,.875,x,4.927,.875,.111,0x26282a)
       R(x,4.803,.875,x,4.843,.875,.104,m.bulb)
     }
   }
   B(196.829,6.973,1251.22,2.318,.824,62.072,0x3b3530)
   B(196.401,7.427,1251.144,1.735,.214,62.174,0x353537)
   B(205.171,-.077,1282.879,18.516,.113,1.297,0xa8a299)
   for(let j=0;j<11;j++){
     const z=1220.2+(j+.5)*62/11
     G(195.651,0,z,-H,()=>{
       if(j!==6)bay(5.534,j>6?1:j===1||j===3||j===4?0:2,j)
       if(near){
         B(0,5.876,.103,5.628,.168,.46,0x26262a)
         B(0,6.61,.12,5.602,.139,.242,0x333436)
         for(let s of S){
           B(s*2.49,4.901,.124,.122,3.867,.343,0x393b3d)
           beam(s*2.496,5.24,s*1.882,5.802,.127,.181,.148,0x32373c)
         }
       }
     })
   }
   for(let j=0;j<6;j++){
     const x=195.863+(j+.5)*5.007
     G(x,0,1282.361,0,()=>bay(4.998,j<3?1:0,j))
     G(x,0,1219.836,pi,()=>bay(4.998,j%4===1?0:2,j))
   }
   if(!near)return
   // W 15th wraps around the red Artists & Fleas wall. The oblique
   // illuminated blade reads down Tenth and across the intersection.
   G(195.411,0,1282.734,-.792,()=>{
     B(0,2.983,0,1.553,6.114,1.012,red)
     panel(3,0,4.672,.514,1.428,1.96)
     B(0,9.8,.159,1.328,7.867,.624,black)
     B(0,9.8,.483,1.264,7.637,.072,navy)
     face(m.corner,0,9.797,.532,1.169,7.614,.335,.002,.079,.496)
     for(let s of S){
       B(.644*s,9.829,.509,.051,7.84,.068,0x735838)
       R(.475*s,13.469,.092,.475*s,14.51,-.892,.047,0x4d453c,5)
       for(let i=0;i<18;i++)B(.633*s,6.183+.424*i,.561,.041,.041,.037,m.bulb)
     }
     B(0,5.883,.385,1.602,.137,.612,0x623321)
   })
   for(const [x,z,a] of [[195.43,1279.478,-H],[198.943,1282.71,0]]){
     G(x,0,z,a,()=>{
       B(0,5.305,.119,4.641,1.023,.226,0x39252b)
       merchant(27,0,5.292,.249,4.57,.929)
     })
   }
   G(195.297,0,1256.835,-H,()=>{
     B(0,4.976,.437,4.667,.107,.983,0x35383b)
     B(0,4.942,.913,4.666,.224,.114,black)
     B(0,4.873,.538,2.251,.084,.116,m.bulb)
     B(0,5.384,.11,4.336,.735,.117,black)
     merchant(30,0,5.393,.186,4.249,.668)
     for(let s of S){
       B(s*2.193,1.955,.107,.188,3.831,.174,black)
       B(s*2.195,2.187,.234,.483,.561,.088,bronze)
       face(m.corner,s*2.193,2.186,.288,.471,.546,.465,.129,.131,.245)
       R(s*2.017,4.97,.841,s*2.017,5.822,.124,.024,iron,4)
     }
   })
 }
 function places(){
   // Ninth Avenue to the fork with Hudson, then west on Gansevoort. Keep
   // party-wall setbacks, angled returns and chamfers from each survey polygon.
   const lots=[
    [1012535,16.19,0x793e31],[1012237,19.7,0x894932],[1012238,24.5,0x754d40],
    [1012214,14.93,0x8d5038],[1012215,10.671,0x976045],[1012193,12.411,0x713b31],
    [1012194,12.4,0xa05a43],[1012195,12.72,0xb89473],[1084973,4.209,0x743a31],
    [1012196,18.55,0x864b37],[1080263,4.433,0xad7b53],[1012197,11.787,0xa55035],
    [1012198,4.722,0x9d513c],[1012183,11.414,0x8b533c],[1012157,9.651,0xecd5aa],
    [1080258,8.231,0x8f513f],[1080257,8.58,0x905139],[1011691,15,0xc4a989],
    [1087054,8.49,0x7a5448],[1080222,21.991,0x9f6141]
   ]
   for(let [id,h,c] of lots)prism(id,h,c)
   range(401.26,1300.811,439.29,1330.826,5.982,iron)
   
   for(let [i,a,b] of [[0,1300.82,1330.82],[1,1304.83,1330.82],[2,1304.83,1326.16],[3,1300.82,1326.16],[4,1300.82,1330.82],[5,1305.34,1330.82],[6,1300.84,1326.146],[7,1304.92,1326.14]]){
      const y=5.976+i*4.393
      range(401.26,a,439.29,b,y+4.395,0x697f87,y)
      if(far)continue
      for(let [x,z,X,Z] of [[439.29,b,439.29,a],[439.29,a,401.26,a],[401.26,b,439.29,b],[401.26,a,401.26,b]]){
          seg(x,z,X,Z,w=>{
            const n=Math.round(w/4.49)
            B(0,y+.244,.091,w+.12,.494,.236,ivory)
            B(0,y+4.306,.068,w+.11,.214,.216,cream)
            for(let j=0;j<n;j++){
               let u=w*((j+.5)/n-.5)
               glass(u,y+2.324,.131,w/n-.156,3.743,3)
               if(near)B(u+.5*w/n,y+2.324,.186,.168,3.862,.212,ivory)
            }
          })
      }
   }
   range(470.08,1423.63,478.38,1457.61,19.66,0xc6ad90,15)
   range(473.72,1480.75,495.31,1513.94,48.491,0x744c41,8.49)
   range(482.31,1488.13,504.924,1514.02,44.711,0x634940,8.49)
   range(481.74,1485.11,493.29,1512.81,51.379,iron,48.491)
   range(402.12,1499.83,439.13,1537.952,19.42,0x323232,10.671)
   range(409.273,1505,430.371,1531.521,23.8,iron,19.42)
   range(412.631,1430.27,435,1455.66,27.135,iron,24.5)
   range(421,1477.64,437.61,1497.191,17.683,iron,14.92)
   G(383.229,0,1640.71,.5125,()=>B(0,14.605,0,50.77,12.24,14.628,0x88503c))
   if(far)return
   k.phases(fronts,...(near?[plazas]:[]))
 }
 function fronts(){
   function frontage(w,h,rows,n,label,opts={}){
      const {cap=4.423,wide=false,glassWall=false,awning=0,ironwork=0,sill=0xbaa98d,t=1,frames=0,base=0}=opts
      const l=w/n,D=(h-cap-.346)/rows
      if(!glassWall&&rows){
         B(0,h-.157,.162,w+.17,.294,.43,iron)
         B(0,h-.436,.114,w+.11,.191,.321,sill)
      }
      for(let j=0;j<n;j++){
         let x=(j+.5-n*.5)*l
         if(base===0)display(x,l-(glassWall?.114:.301),cap-.318,.123,.145,label===16?6:label===14?8:label===12?10:label===19||label===15||label===21||label===17||label===27?9:label===22?6:label===null&&j%4===0?11:label===null&&j%5===0?9:7)
         if(near&&base===0&&(!k.eco||j%4===1)){
           const edge=label===19||label===22?0x815337:label===14?0x828787:0x222223
           B(x,cap-.419,.273,l-.204,.113,.136,edge)
           B(x,.181,.331,l-.244,.168,.161,0x635d53)
           B(x-l*.482,2.122,.244,.173,4.229,.242,edge)
           const entry=n<4?j===floor(n*.5):j%4===1
           if(entry){
             const width=min(2.35,l-.38)
             B(x,1.563,.293,.059,2.786,.093,edge)
             B(x,2.938,.305,l-.203,.131,.082,edge)
             for(const s of S){
               B(x+s*width*.496,1.505,.318,.079,2.726,.102,edge)
               B(x+s*.147,1.31,.421,.032,.61,.052,0xa28f69)
               for(const u of [-.275,.275])B(x+s*.147,1.31+u,.364,.032,.032,.121,bronze)
             }
           }else if(l>3.4)B(x,cap*.482,.294,.044,cap-.624,.119,edge)
           if(j%3===0&&l>2.2){
             const a=x-l*.45
             B(a,2.713,.414,.156,.553,.222,0x242527)
             B(a,2.69,.531,.118,.343,.088,m.bulb)
             B(a,2.935,.504,.184,.071,.198,edge)
           }
         }
         if(near&&j&&frames)B(x-l/2,(h+cap)*.5,.133,.194,h-cap,.249,frames)
         for(let i=0;i<rows;i++){
            const y=cap+(i+.5)*D,a=l*(glassWall?.978:wide?.835:.537),d=D*(glassWall?.982:wide?.729:.61)
            glass(x,y,.121,a,d,t)
            if(near&&!glassWall){
               B(x,y-d/2-.043,.161,a+.196,.113,.184,sill)
               if(rows<5&&wide)B(x,y+d*.5+.07,.128,a+.248,.135,.13,sill)
            }
         }
      }
      if(base>0)return
      if(awning){B(0,cap-.113,.702,w-.323,.07,1.41,awning,0,.176);B(0,cap-.452,1.38,w-.337,.427,.096,awning)}
      if(ironwork)canopy(w-.213,cap-.091,ironwork)
      if(label!==null&&!opts.omit){
          const wd=min(w-.228,label===12?14.309:label===16?2.392:label===18?8.249:6.491)
          const h=label===16?1.142:.634
          sign(label,0,cap-(awning?.459:.52),awning?1.451:.352,wd,awning?.388:h)
      }
   }
   function facade(x,z,u,v,h,n,N,id,opts){seg(x,z,u,v,w=>frontage(w,h,N,n,id,opts))}
   const east=(x,z,v,...more)=>facade(x,v,x,z,...more)
   const west=(x,z,v,...more)=>facade(x,z,x,v,...more)
   const south=(z,x,u,...more)=>facade(x,z,u,z,...more)
   const north=(z,x,u,...more)=>facade(u,z,x,z,...more)
   east(439.361,1300.71,1330.91,5.82,7,0,12,{cap:5.662,ironwork:1.275})
   north(1300.67,401.233,439.31,5.82,9,0,13,{cap:5.668})
   const store={wide:true,t:0,frames:0x914633,cap:4.968}
   east(439.428,1330.88,1363.393,16.19,7,3,14,store)
   south(1363.91,401.786,439.362,16.19,8,3,14,store)
   east(439.668,1394.271,1426.313,19.7,9,4,null,{sill:cream,awning:iron})
   north(1394.229,424.57,439.612,19.7,4,4,null,{sill:cream,awning:iron})
   east(439.593,1426.326,1456.889,24.5,8,5,27,{t:2,ironwork:2.136,wide:true,sill:0x886e55})
   south(1456.845,410.282,439.559,24.5,7,5,27,{t:2,ironwork:1.98,wide:true,sill:0x886e55})
   north(1475.269,420.967,439.394,14.93,5,3,15,{ironwork:2.114})
   east(439.499,1475.348,1499.079,14.93,6,3,28,{ironwork:2.03,wide:true})
   east(439.57,1499.072,1538.313,10.671,13,1,16,{cap:5.722,sill:0x82604d,ironwork:2.32})
   south(1538.388,401.707,439.49,10.671,13,1,16,{cap:5.722,sill:0x82604d,ironwork:2.32})
   // The restored low warehouses now support a steel and glass gallery.
   for(let [x,z,u,v] of [[439.14,1537.92,439.14,1499.809],[402.103,1538.01,439.127,1538.01],[402.085,1499.81,402.09,1537.95]]){
      seg(x,z,u,v,w=>{
         frontage(w,19.401,1,9,null,{base:1,cap:10.734,t:3,glassWall:true,frames:black})
         B(0,19.37,.288,w,.347,.721,iron)
         B(0,11.372,.299,w,.348,.638,black)
         if(near)for(let j=0;j<9;j++){
             const X=(j*.111111-.5)*w,d=w/9
             beam(X,12.121,X+d,18.968,.296,.092,.086,iron)
             beam(X+d,12.121,X,18.968,.308,.092,.086,iron)
             B(X+.5*d,19.631,-.437,1.276,.437,1.141,0x534f42)
             shrubs(X+.5*d,19.691,-.437,1.23,1.13,1.637,6)
         }
      })
   }
   for(let [j,z,h,id] of [[0,1556.773,12.413,17],[1,1562.561,12.412,null],[2,1568.671,12.713,null]]){
      east(439.111,z,j===2?1572.05:z+5.921,h,j===2?1:2,2,id,{awning:0x45302a})
   }
   north(1556.723,427.18,439.107,12.41,4,2,17,{awning:0x45302a})
   if(near)G(439.212,0,1558.681,H,()=>{
     R(0,3.863,.21,0,3.863,1.776,.037,iron,6)
     B(0,3.037,1.271,.118,.917,1.171,0x211d19)
     for(let s of S){
       B(0,3.69,1.27+s*.376,.023,.473,.031,black)
       G(.078*s,0,1.27,H*s,()=>{
         sign(17,0,3.076,.008,1.127,.246)
         sign(32,0,2.822,.011,.677,.137)
         B(0,3.389,.018,.964,.031,.041,bronze)
       })
     }
     B(1.871,.352,.681,1.296,.648,.607,0x49372d)
     shrubs(1.871,.573,.681,1.19,.51,.816,7)
   })
   // Street edge of the old triangular Hudson Street warehouse.
   north(1409.126,470.055,472.65,15,1,3,null,{sill:stone,ironwork:2.13})
   west(470.023,1409.213,1457.721,15,14,3,null,{sill:0xa7866e,ironwork:1.884})
   facade(492.222,1457.714,472.649,1409.137,14.983,15,3,null,{sill:0xa7866e,ironwork:1.832})
   south(1457.8,470.086,492.14,15,6,3,null,{sill:0xa7866e,ironwork:1.863})
   west(470.047,1423.667,1457.569,19.671,9,1,null,{base:1,cap:15})
   for(let [x,z,u,v] of [[473.684,1480.743,473.687,1514.02],[495.327,1480.727,473.724,1480.727],[473.706,1514.069,495.315,1514.069]]){
      seg(x,z,u,v,w=>frontage(w,48.473,11,Math.round(w/3.118),null,{base:1,t:1,cap:8.641,frames:0x674736}))
   }
   west(473.301,1480.138,1514.467,8.543,8,1,18,{t:3,wide:true,ironwork:2.118})
   north(1480.111,473.344,495.58,8.548,6,1,18,{wide:true})
   west(470.113,1514.451,1538.2,22.032,7,5,null,{t:2,ironwork:1.554})
   south(1538.239,470.174,485.339,22.031,4,5,null,{t:2,ironwork:1.554})
   k.phases(gansevoort)
   // Exhibition rooms in the former loading bays. At this distance a
   // repeated elevation has no useful parallax. The glass stays on the
   // lot boundary. Everything behind it, including the far wall, is inset.
   function rowBoutique(w,n,id,variant=0){
      const rh=id===22,brasserie=id===19,restaurant=rh||brasserie||id===44||id===47
      const linen=id===26,white=id===45,skin=id===50,jade=id===52
      const blackSteel=0x242322,gilt=0xbe8d4f
      const trim=white?0xede3d1:id===44?0xa59d90:rh?0x2d3130:linen?0x3d352a:skin?0x574a36:id===63?0x665042:blackSteel
      const inside=rh?0x594430:brasserie?0x88462f:white?0xf5e9d2:skin?0xc9ae86:jade?0x7b4f31:id===63?0xaf8f68:0x82664a
      const lx=w/n,depth=restaurant?2.67:skin?1.84:1.964
      const door=n===2?0:floor((n-1)*.5),apron=rh?.675:linen?.314:id===44?.478:.197
      const lintel=white?2.791:brasserie?3.006:rh?3.612:3.214
      const nudge=(id%8)*.013
      B(0,1.884,-depth-.07,w-.055,4.238,.182,inside)
      B(0,.14,-depth*.46,w-.053,.214,depth+.155,0x70523d)
      B(0,3.926,-depth*.461,w-.049,.452,depth+.18,trim)
      B(0,3.907,.094,w-.011,.39,.232,trim)
      for(const s of S){
        const x=s*(w*.5-.083)
        B(x,1.91,-depth*.49,.143,4.28,depth+.077,inside)
        B(x,1.979,.091+s*.009,.171,4.212,.313,trim)
      }
      // Wide spans use the neighbouring retail wall as one continuous
      // photograph. Counters, clothes, leaves and people interrupt it.
      const bays=ceil(w/6.631)
      for(let i=0;i<bays;i++){
         const x=w*((i+.5)/bays-.5),step=w/bays
         const cell=restaurant?[1,5,1,2][(i+variant)%4]:skin?5:white?8:0
         if(!skin&&!white)plate(cell,x,1.989,-depth+.034,step-.008,3.439)
         if(i)B(x-step*.5,1.963,-depth+.103,.113,3.552,.215,trim)
         if(i===0&&w>8.7||rh&&i===3||brasserie&&i===2)guest(x+.148,-depth+.641,i%2?-.33:.319,restaurant?'clerk':'browse',.251)
      }
      const panes=brasserie?3:rh?3:1
      for(let j=0;j<n;j++){
         const u=(j+.5-n*.5)*lx
         const entry=j===door||(rh&&j===n-2)
         const pier=linen||brasserie?.497:rh?.349:id===44?.126:.198
         const span=lx-pier
         const at=entry?-.084:.039
         if(j){
           const x=u-.5*lx
           B(x,1.937,.043,pier,4.09,.341,trim)
           if(linen||brasserie)brickface(x,2.093,.235,pier+.108,4.186,linen?0xd6c296:0xa6694a)
           if(rh){
              B(x,1.992,.23,.433,4.01,.082,0x343638)
              for(let d=-1;d<=1;d++)B(x+d*.102,2.017,.288,.028,3.93,.056,0x292c2b)
              for(let y of [.4,1.864,3.674])B(x,y,.327,.493,.071,.139,trim)
           }
         }
         B(u,apron*.5+.078,at,span+.027,apron+.157,.325,entry?0x6f604e:trim)
         B(u,.119,at+.061,span-.01,.202,.427,rh?0x191b1a:0x8e8272)
         if(!entry)B(u,apron+.123,at+.061,span+.054,.078,.393,trim)
         face(m.doorFilm,u,2.003+nudge*.4,at+.123,span-.003,3.536-nudge)
         B(u,lintel,at+.153,span+.061,.072,.115,trim)
         B(u,3.666,at+.157,span+.028,.089,.115,trim)
         // Under-canopy pin lights and transom.
         const e=brasserie?5:rh?3:2
         for(let q=1;q<e;q++)B(u+span*(q/e-.5),Y(lintel,3.675),at+.144,.039,3.68-lintel,.118,trim)
         B(u,3.628,-.732,span*.618,.062,.162,m.bulb)
         if(entry){
           const wd=min(span-.236,1.963)
           B(u,2.829,at+.214,span+.102,.091,.189,trim)
           for(const x of [u-wd*.5,u,u+wd*.5])B(x,1.507,at+.206,.064,2.669,.113,trim)
           for(const s of S){
             const x=u+s*.126
             B(x,1.374,at+.347,.034,.746,.039,white?bronze:gilt)
             for(const y of [1.055,1.695])B(x,y,at+.267,.042,.04,.157,trim)
             B(u+s*(wd*.25),.346,at+.193,wd*.498,.185,.072,trim)
           }
         }else if(panes>1){
           for(let q=1;q<panes;q++)B(u+span*(q/panes-.5),Y(lintel,apron),at+.167,.061,lintel-apron,.101,trim)
           if(rh)B(u,1.786,at+.163,span+.056,.048,.107,trim)
         }
         if(restaurant)barRoom(u,span,entry,j,id)
         else if(skin||white)smallGoods(u,span,entry,j,id)
         else garmentRoom(u,span,entry,j,id)
         if(rh&&j%3===0||linen&&j>0||brasserie&&j>0&&j%2===1){
           const x=u-lx*.5+.065
           B(x,2.713,.302,.168,.327,.124,blackSteel)
           R(x,2.738,.34,x,2.738,.619,.025,trim,5)
           R(x,2.768,.591,x,2.602,.591,.041,trim,5)
           if(rh){
              B(x,2.484,.511,.205,.628,.201,0x9c856a)
              B(x,2.471,.551,.16,.518,.153,m.light)
              for(let a of S)B(x+a*.047,2.475,.635,.017,.534,.026,0x51483e)
           }else{
              k.add(stoneMesh(.153,1),m.light,new T.Matrix4().makeTranslation(x,2.569,.592))
              R(x,2.684,.592,x,2.722,.592,.096,trim,8)
           }
         }
      }
   }
   function barRoom(x,w,entry,j,id){
     const rh=id===22,bistro=id===19
     const wood=rh?0x4e3729:0x773c27
     if(entry){
       B(x-w*.39,.637,-.772,.182,1.126,.224,0x57412d)
       B(x-w*.39,1.198,-.738,.434,.124,.467,0x805636,.0,.181)
       return
     }
     R(x,3.67,-.847,x,2.573,-.847,.016,0x7f572f,4)
     if(bistro){
       k.add(stoneMesh(.213,1),m.bulb,new T.Matrix4().makeTranslation(x,2.46,-.847))
       R(x,2.591,-.847,x,2.694,-.847,.107,bronze,8)
     }else{
       R(x,2.339,-.847,x,2.656,-.847,.258,m.bulb,8)
       R(x,2.671,-.847,x,2.692,-.847,.261,wood,8)
     }
     B(x,.694,-.891,w-.076,.859,.677,wood)
     B(x,1.154,-.916,w-.041,.112,.78,0xc69c6c)
     for(let s of S){
       const u=x+s*w*.253
       R(u,1.203,-.776,u,1.239,-.776,.131,ivory,9)
       B(u,1.283,-.712,.188,.115,.107,cream,.113)
       const bottle=s<0?0x3a2514:0x244632
       R(u+.172,1.23,-.927,u+.172,1.512,-.927,.059,bottle,5)
       R(u+.172,1.499,-.927,u+.172,1.634,-.927,.028,bottle,5)
       B(u+.172,1.368,-.867,.079,.092,.016,0xe5ca94)
     }
     if((j+id)%2){
       const u=x-w*.177
       R(u,1.181,-.934,u,1.46,-.934,.111,0x634327,7)
       window.CityBotanicals?.(k)?.spray(rh?1:0,u,1.391,-.934,.593,.516,-.132,2)
     }
   }
   function smallGoods(x,w,entry,j,id){
     const opt=id===45
     const shade=opt?0xe1d0aa:0xc6a368
     B(x,1.992,-1.731,w+.064,3.422,.192,shade)
     if(opt){
        B(x,2.149,-1.556,w*.781,2.057,.158,0x66523d)
        face(m.stock,x,2.143,-1.459,w*.727,1.941,.251,.501,.248,.497)
     }else{
        for(let i=0;i<5;i++){
          const y=1.135+i*.423
          B(x,y,-1.476,w,.072,.381,0xa27342)
          B(x,y-.042,-1.351,w-.063,.021,.074,m.bulb)
          const n=floor(w/.157)
          for(let q=0;q<n;q++){
            const h=[.147,.249,.204,.264][(i+floor(q/4))%4],u=x+w*((q+.5)/n-.5)
            B(u,y+h*.5+.036,-1.437,.111,h,.121,(i+floor(q/4))%3?0x4c2416:0x7b5237)
            B(u,y+.036+h*.524,-1.368,.094,h*.471,.021,0xe9dab5)
            B(u,y+.055+h,-1.437,.056,.049,.06,black)
          }
        }
     }
     if(entry)return
     B(x,.643,-.616,w-.161,.737,.742,shade)
     B(x,1.044,-.61,w-.143,.066,.768,opt?ivory:0xe5cb98)
     for(let q=0;q<4;q++){
       const u=x+w*(q-1.5)*.187
       if(opt){
          B(u,1.137,-.656,.214,.133,.247,0xf4e4bc)
          for(let s of S)R(u+s*.035,1.259,-.596,u+s*.035,1.259,-.557,.032,0x342420,6)
          B(u,1.265,-.572,.076,.012,.016,0x77542d)
       }else{
          for(let t=0;t<q+1;t++)B(u,1.128+.084*t,-.617,.292,.083,.342,q%2?0x7e8b67:0xbcb499)
       }
     }
     if(j%2&&opt)window.CityBotanicals?.(k)?.spray(3,x+w*.276,.91,-.933,.658,.771,.081)
   }
   function garmentRoom(x,w,entry,j,id){
     const dark=id===51||id===61,leather=id===26||id===52
     const ecru=0xe0cda9,trim=dark?0x28211d:0x8e765c
     const mode=(j+id)%4
     if(entry){
       B(x+w*.348,.82,-.524,.173,1.16,.191,trim)
       B(x+w*.348,1.418,-.522,.483,.659,.078,dark?0x282322:0x94714f)
       plate(leather?7:mode%2?8:6,x+w*.348,1.414,-.469,.428,.599)
       return
     }
     if(mode===2||mode===0&&leather){
       // A taller offset campaign stretches past the nearest plinth.
       const z=-1.337,u=x+(mode===2?1:-1)*w*.109,a=Math.min(w*.795,2.173)
       B(u,2.006,z,a,2.981,.166,trim)
       const p=window.CityFashionStrip?.(k)
       let page=leather?3:dark?4:id===48?1:(j+id)%3===1?0:5
       if(p){
          const [i,l,I,L]=p.uv(page,(a-.061)/2.888)
          face(p.lightbox(),u,2.008,z+.101,a-.061,2.888,i,l,I-i,L-l)
       }else plate(leather?7:6,u,2.008,z+.101,a-.061,2.888)
     }else if(!leather){
       // Curved rails are just behind the mullions. Different sleeve,
       // body and cuff lengths keep the hanging stock from reading as boxes.
       const count=k.eco?5:7
       R(x-w*.406,2.353,-1.132,x+w*.406,2.353,-1.132,.033,bronze,6)
       for(let s of S)B(x+s*w*.394,1.349,-1.132,.047,2.236,.044,trim)
       const color=[0xb78753,0xcab08e,0x533224,0x38312e,0xd4bd9f,0x586373,0x231f1b,0x354048]
       for(let i=0;i<count;i++){
          const u=x+w*.716*((i+.5)/count-.5),h=.662+.116*((i+j)%4)
          const tint=color[(j*2+floor(i/2)+(dark?4:0))%8]
          B(u,2.311,-1.129,.021,.123,.039,bronze)
          B(u,2.199-h*.5,-1.093,.166,h,.364,tint,.655+j*.12)
          B(u+.097,2.087-h*.344,-.962,.113,h*.774,.185,tint,.692,-.105,.137)
          B(u-.041,2.193,-1.053,.161,.087,.193,tint,.641)
       }
     }
     const shade=dark?0x3f332e:leather?0xceab80:0xb99772
     B(x,.391,-.551,w-.181,.277,.789,shade)
     const count=leather?3:2
     for(let i=0;i<count;i++){
       const u=x+w*(i+.5-count*.5)*.772/count
       const h=[.218,.653,.387,.476][(j+i)%4],y=h+.524
       const b=min(w*.702/count,.801)
       B(u,h*.5+.514,-.551,b,h,.548,shade)
       B(u,y,-.551,b+.025,.042,.581,dark?0x7a6754:ecru)
       if(leather){
         const tint=[0x965230,0xd58439,0x3b2822,0x876f4b,0x26352f][(j+i+id)%5]
         B(u,y+.157,-.541,.326,.269,.157,tint,.176)
         for(let s of S)B(u+s*.09,y+.299,-.539,.019,.142,.036,tint)
         B(u,y+.379,-.539,.188,.026,.037,tint)
         B(u+.006,y+.18,-.462,.057,.039,.021,0xdec384)
       }else{
         for(let a=0;a<2+(i+j)%3;a++)B(u,y+.059+a*.082,-.527,.424+.017*a,.082,.347,
           [0xdfb482,0x4f4233,0xd8d0bf,0x414752][(a+j)%4],.098*(i-a))
       }
     }
   }
   // Repeated anchors and exposed trusses under the retained industrial
   // canopies. The open version at 67 admits daylight through the frame.
   function dock(w,h=4.163,d=2.248,open=false){
     const iron=0x272728,edge=0x3a3935
     if(!open)B(0,h-.043,.493*d,w-.064,.106,d-.082,0x34302b)
     B(0,h+.056,d,w-.012,.224,.128,iron)
     B(0,h-.059,d+.006,w+.018,.018,.186,edge)
     const n=max(2,Math.round(w/3.035))
     for(let j=0;j<=n;j++){
        const x=(j/n-.5)*(w-.141)
        B(x,h-.123,d*.5,.061,.229,d,iron)
        B(x,h-.254,d*.487,.14,.035,d-.033,edge)
        if(open||j%2===0||j===n){
          R(x,h+.046,d-.118,x,h+1.241,.092,.024,iron,5)
          B(x,h+1.214,.107,.167,.181,.154,iron)
        }
        if(j<n)B(x+w/n*.493,h-.157,d-.088,.262,.054,.078,m.bulb)
     }
     if(open)for(let q=1;q<6;q++)B(0,h-.06,q*d/6,w-.091,.079,.039,edge)
   }
   function boxSign(x,h,d,wd,ht,i,bg,by=0){
     B(x,h,d,wd,.096+ht,.112,bg)
     sign(i,x,h+by,d+.067,wd-.063,ht)
   }
   function flag(x,h,depth,i,c=0x151615,w=1.065,height=.719,sub){
     R(x,h+.54,.111,x,h+.54,depth+w*.533,.028,black,6)
     for(const s of S)R(x,h+.533,depth+w*.344*s,x,h+.41*height,depth+w*.344*s,.019,bronze,4)
     B(x,h,depth,.099,height+.064,w+.064,c)
     for(const s of S)G(x+s*.062,h,depth,s*H,()=>{
        sign(i,0,sub?.09:0,.004,w,sub?height*.623:height)
        if(sub)sign(sub,0,-.261*height,.007,w*.82,height*.238)
     })
   }
   function shrubBox(x,z,w,d,h,dark,green,j){
      B(x,.121+h*.5,z,w,h,d,dark)
      B(x,.128+h,z,w+.033,.057,d+.031,green)
      B(x,.121+h+.024,z,w-.063,.044,d-.07,0x493624)
      const flora=window.CityBotanicals?.(k)
      const n=max(1,ceil(w/.584))
      for(let i=0;i<n;i++){
         const u=x+w*((i+.5)/n-.5),t=(i+j)%3
         flora?.spray(j===4?4:t===1?3:4,u,h+.086,z,.846+.086*t,.544+.142*t,-.09+t*.156,2,
           t===0?0xb3bf8e:0xdfe4c1)
         if(j!==4&&i%3===0)flora?.spray(j%2,u,h+.133,z+.122,.541,.578,.157,1)
      }
   }
   function northGans(){
     // The very low restaurant at 69 sits next to a white storefront
     // and narrow black residents' door. Four black shades per row at 67.
     seg(367.65,1612.61,374.546,1608.736,w=>{
        rowBoutique(w,3,44)
        B(0,3.717,.371,w-.064,.873,.321,0x506a5a)
        sign(44,0,3.788,.548,w-.243,.663)
        B(0,3.241,.419,w-.067,.083,.341,0xc7c5b3)
        B(0,3.149,.426,w-.205,.113,.228,0x94867d)
        for(let y of [3.286,4.164])B(0,y,.467,w-.042,.04,.228,0xbaa289)
        const n=ceil(w/.119)
        for(let i=0;i<n;i++)B(w*((i+.5)/n-.5),.378,.23,.037,.444,.021,0x877d70)
        B(0,4.718,.086,w,.095,.284,0x795542)
     })
     seg(374.541,1608.745,381.221,1604.99,w=>{
        G(.734,0,0,0,()=>rowBoutique(w-1.468,3,45))
        const door=-w*.5+.732
        B(door,1.914,-.138,1.486,4.193,.561,0x282426)
        B(door,1.466,.163,1.184,2.604,.104,0x181a1b)
        glass(door,3.26,.218,1.039,.647,2,2)
        for(let a of S){
           B(door+a*.611,1.943,.288,.11,3.822,.135,0x38312c)
           B(door+a*.223,1.488,.233,.396,1.921,.036,0x282429)
        }
        B(door+.421,1.279,.297,.054,.371,.053,0x917357)
        dock(w+.242,4.241,2.434,true)
        flag(.691,3.231,1.802,45,0xe1dacf,.839,.936,46)
        for(let i=0;i<2;i++)for(let a=-3;a<=3;a+=2){
          const x=a*.922,y=5.837+3.043*i
          glass(x,y,.088,1.067,1.928,2,(i+(a+3)/2)%4)
          for(let s of S)B(x+s*.554,y,.133,.067,2.027,.122,0x453a36)
          B(x,y+.99,.124,1.257,.177,.186,0xd3b994)
          B(x,y-.993,.136,1.249,.104,.203,0xb29876)
          B(x,y+.608,.452,1.167,.058,.972,0x302e28,.0,.634)
          for(let s of S)R(x+s*.547,y+.006,.172,x+s*.547,y+.343,.812,.015,0x423c33,4)
        }
        for(let [y,h,d,c] of [[10.923,.104,.466,iron],[11.357,.785,.326,0x43362d],[11.724,.123,.683,0x4c433b],[11.859,.179,.832,black]])
          B(0,y,.067,w+.114*d,h,d,c)
        for(let j=-2;j<=2;j++)B(j*1.809,11.319,.279,.16,.661,.38,0x726653)
        // Folding seats in the eyewear shop's reveal.
        for(let s of S){
           const x=-.414+.563*s
           B(x,.523,.714,.426,.05,.395,0xaa3626)
           B(x,.819,.546,.393,.208,.048,0xb8432c)
           for(let q of S){
             const u=x+q*.161
             R(u,.123,.919,u,.912,.53,.017,0x923222,4)
             R(u,.123,.57,u,.534,.916,.017,0x923222,4)
           }
        }
        R(-.418,.125,.677,-.418,.791,.677,.041,iron,5)
        R(-.418,.777,.677,-.418,.824,.677,.302,0xeee2c9,12)
        shrubBox(3.403,.682,.578,.689,.644,0x785340,0x876552,2)
     })
     seg(381.215,1604.988,394.519,1597.497,w=>{
        rowBoutique(w,5,47,1)
        const a=0x422c20
        B(0,3.814,.528,w-.022,.383,.951,a)
        const n=48
        for(let j=0;j<n;j++){
           const x=w*((j+.5)/n-.5),c=j%2?0xc8b89a:0x241c19
           B(x,3.856,.553,w/n-.003,.064,1.151,c,.0,.374)
           B(x,3.514,1.07,w/n-.007,.333,.062,c)
        }
        for(let s of S){
           const x=4.566*s
           shrubBox(x,.57,5.008,.651,.649,0x513825,0x694332,s<0?0:1)
           for(let q of [-2.11,2.11])B(x+q,1.736,.426,.12,3.202,.115,0x523825)
           const f=window.CityBotanicals?.(k)
           for(let j=0;j<7;j++)f?.spray(5,x+(j-3)*.664,3.446,.754,.997,.677+.191*(j%4),.105*(j-2),1)
        }
        boxSign(0,3.299,1.189,1.751,.689,47,a)
        flag(-6.494,2.766,1.288,47,0x382d25,.817,.613)
        B(-1.57,.722,1.334,.68,1.207,.111,0x30241e,.17,.125)
        sign(60,-1.519,1.078,1.479,.617,.187)
        sign(57,-1.525,.631,1.509,.538,.371)
     })
   }
   function gansTailor(){
     seg(345.125,1625.301,367.654,1612.615,w=>{
       rowBoutique(w,7,48)
       frontage(w,11.417,2,8,null,{base:1,cap:4.262,t:1,sill:0xab8567})
       dock(w,4.218,2.263)
       for(let i=0;i<2;i++)boxSign((i-.5)*13.822,3.355,.371,4.183,.511,48,black)
       flag(-8.969,3.003,1.387,48,0x272728,1.476,.551)
       for(const x of [8.487,-6.849])shrubBox(x,.826,.862,.712,.683,0x32302a,0x312c27,4)
       guest(2.553,1.008,-.321,'phone',.127)
     })
     seg(394.516,1597.495,422.286,1581.865,w=>{
       G(.011,0,0,0,()=>rowBoutique(w+.022,9,22,1))
       frontage(w,18.547,4,11,null,{base:1,cap:4.496,t:1,sill:0x654e3e})
       dock(w,4.324,2.439,true)
       for(let s of S)boxSign(s*9.476,3.337,.374,3.279,.359,49,0x222626)
       for(let x of [-13.438,-9.8,4.333,10.232]){
          const flora=window.CityBotanicals?.(k)
          R(x,.104,.743,x,.802,.743,.344,0x353635,10)
          R(x,.712,.743,x,.811,.743,.367,0x514438,10)
          R(x,.812,.743,x,1.57,.743,.057,wood,5)
          flora?.spray(4,x,1.076,.743,1.064,1.276,.11,3,0x8da87e)
       }
       const x=-1.787
       B(x,1.071,.847,.213,1.882,.136,0x2b2c2b)
       R(x,1.026,.811,x,1.648,.811,.039,bronze,6)
       boxSign(x,1.605,.89,.676,.432,56,0x332823)
       guest(x+1.051,.876,.141,'phone',.124)
       guest(x+1.817,1.358,-1.973,'browse',.124)
       for(let j=0;j<11;j++){
          const x=w*((j+.5)/11-.5)
          for(let i=0;i<4;i++){
            const y=4.496+(i+.5)*3.426
            B(x,y,.165,.05,2.122,.099,0x382f2a)
            B(x,y+.231,.173,1.582,.053,.059,0x423530)
            B(x,y+1.129,.144,1.847,.172,.143,0x614736)
          }
       }
     })
   }
   function gansStores(){
     seg(456.618,1587.465,431.92,1601.349,w=>{
        rowBoutique(w,7,26)
        frontage(w,9.657,1,7,null,{base:1,cap:4.872,t:1,sill:0xccb787})
        for(const s of S)G(6.079*s,0,0,0,()=>dock(11.863,4.062,1.583,true))
        boxSign(0,3.392,.377,2.993,.384,26,0x927c5c)
        for(let i=0;i<7;i++){
          const x=w*((i+.5)/7-.5)
          B(x,7.084,.153,.056,2.761,.064,0x423330)
          B(x,7.079,.171,2.217,.033,.048,0x443730)
        }
        // Ridge lights and two blank end gables on the old corner.
        for(let a of S){
           B(-7.518,10.332,-3.26+1.21*a,8.48,.112,2.967,0x556366,0,a*.598)
           for(let i=-4;i<=4;i++)B(-7.518+i*.938,10.37,-3.26+1.21*a,.091,.126,2.991,0x40342b,0,a*.598)
        }
        B(-7.518,11.185,-3.26,8.687,.124,.19,0x313536)
        for(let i=0;i<3;i++)guest(1.063+i*.676,1.113+(i%2)*.445,1.724+.85*i,i%2?'phone':'browse',.117)
     })
     const d=.5125
     G(381.176,0,1629.756,d+pi,()=>{
       frontage(61.376,8.629,1,17,null,{cap:4.533,base:1,t:1,sill:0x765748})
       // Store lines follow the breaks in the surveyed base. Zegna at
       // 66, neutral window for the rotating tenant at 68, and the
       // larger 70–74 Saint Laurent plot fronting number 72.
       const sections=[[-30.688,-22.994,50,2],[-22.994,-15.604,61,2],[-15.604,-8.216,62,2],
         [-8.216,.334,63,3],[.334,7.674,59,2],[7.674,30.755,51,6]]
       for(let [a,b,id,n] of sections)G(Y(a,b),0,0,0,()=>{
          rowBoutique(b-a,n,id)
          dock(b-a,4.242,2.143)
          const width=id===50?2.014:id===51?5.766:id===63?2.129:3.164
          boxSign(n%2?0:-(b-a)/n*.5,3.408,.314,width,.457,id,id===62?0xb49c7e:0x231f1b)
          if(id===61||id===51||id===50)flag(-(b-a)/2+.408,3.121,1.535,id,0x23201f,1.373,.488)
          if(id===51||id===62||id===50){
            shrubBox((b-a)*.419,.729,.821,.691,.783,0x272826,0x30332e,4)
            guest((b-a)*.178,.917,-2.873,'browse',.135)
          }
       })
       for(let i=0;i<17;i++){
          const x=61.376*((i+.5)/17-.5)
          B(x,6.397,.151,.082,2.463,.097,0x252629)
          B(x,6.359,.182,1.981,.056,.068,0x292622)
          B(x,7.624,.159,2.078,.173,.124,0x634634)
       }
     })
   }
   function pastisTrim(w){
      const n=18.32
      G(-.281,0,0,0,()=>rowBoutique(n,5,19))
      for(let s of S){
         const start=-.281+s*n*.5,u=.5*w*s
         G(Y(start,u),0,0,0,()=>rowBoutique(abs(u-start),1,s>0?52:62))
      }
      for(let i=0;i<9;i++){
        const x=w*((i+.5)/9-.5)
        B(x,6.141,.157,.073,2.246,.066,0x322b23)
        B(x,6.282,.173,1.684,.052,.057,0x292621)
        B(x,7.251,.165,1.824,.172,.183,0x875638)
      }
      // Box-pressed edge of the enamel lettering over the covered terrace.
      B(0,4.523,1.921,15.692,.714,.083,0x9a3024)
      B(0,4.566,1.984,3.742,1.123,.081,0x98271b)
      for(let s of S)sign(s>0?54:53,s*4.782,4.519,1.979,5.876,.573)
      sign(55,0,4.572,2.04,3.586,1.031)
      for(let s of S){
        B(s*8.619,1.679,2.433,.077,3.158,1.759,0x24332b)
        B(s*4.975,3.239,3.184,7.18,.214,.116,0x234633)
        for(let t=0;t<4;t++){
          const x=(1.341+2.409*t)*s
          B(x,1.856,3.232,.048,2.646,.075,0x283629)
          R(x,3.186,2.618,x,2.562,2.618,.017,bronze,5)
          k.add(stoneMesh(.144,1),m.bulb,new T.Matrix4().makeTranslation(x,2.569,2.618))
        }
        for(let t=0;t<11;t++)window.CityBotanicals?.(k)?.spray(t%3===0?0:4,s*(1.62+t*.647),.832,3.098,.934,.574+.279*(t%3),.19*t,2,t%3?0x91a379:0xeae6da)
      }
      for(let s of S){
        R(s*1.231,.163,2.868,s*1.231,1.572,2.868,.044,0x58422c,6)
        boxSign(s*1.231,1.441,2.967,.572,.638,s>0?57:58,0x473227)
      }
   }
   function gansevoort(){
   const row={ironwork:1.861,t:1,sill:0x704e3a}
   facade(434.94,1574.325,439.091,1572.095,12.725,2,2,null,row)
   facade(425.434,1580.049,434.945,1574.324,4.274,3,0,null,{cap:4.196,ironwork:1.713})
   if(!near){
   facade(394.516,1597.495,422.286,1581.865,18.547,10,4,22,{...row,sill:0x5d3c31,awning:0x36312e,ironwork:0})
   facade(381.215,1604.988,394.519,1597.497,4.434,4,0,47,{...row,cap:4.181})
   facade(374.541,1608.745,381.221,1604.99,11.79,4,2,45,row)
   facade(367.65,1612.61,374.546,1608.736,4.727,2,0,44,{cap:4.183})
   facade(345.125,1625.301,367.654,1612.615,11.417,7,2,null,row)
   }
   facade(334.82,1603.682,345.047,1625.262,11.413,6,2,null,row)
   // Gansevoort Row, including the restored two-storey brick fronts under
   // the more recent setbacks. Track the sidewalk angle to the nearest pier.
   if(!near)facade(456.618,1587.465,431.92,1601.349,9.657,7,1,26,{wide:true,ironwork:1.74})
   seg(431.925,1601.332,407.938,1614.812,w=>{
      frontage(w,8.22,1,9,19,{...row,cap:4.419,sill:0x785742,omit:true,base:near?1:0})
      if(near){
         dock(w,4.094,1.862)
         pastisTrim(w)
         B(0,3.421,2.236,17.241,.086,1.861,0x23332e,0,.189)
         for(let i=-13;i<=13;i++)R(i*.623,3.859,1.633,i*.623,4.039,1.633,.053,m.bulb,5)
         for(let s of S){
            B(s*4.878,.441,3.157,7.289,.876,.691,0x273f33)
            shrubs(s*4.878,.786,3.158,7.19,.492,.724,19)
            B(s*8.61,1.591,3.132,.097,3.214,.084,iron)
            for(let j=0;j<3;j++){
              const x=s*(2.17+j*2.318)
              R(x,.104,1.682,x,.803,1.682,.048,bronze,6)
              R(x,.051,1.682,x,.115,1.682,.272,iron,8)
              R(x,.771,1.682,x,.817,1.682,.434,cream,14)
              for(let side of S){
                const u=x+.664*side
                B(u,.477,1.681,.417,.041,.421,0x896242)
                B(u+.232*side,.762,1.681,.042,.454,.402,0x8b6448)
                for(const z of [1.512,1.818])B(u,.264,z,.253,.461,.037,0x664630)
                R(x+.148*side,.811,1.622,x+.148*side,.983,1.622,.044,0xad9a7c,6)
                guest(u,1.681,-side*H,'diner',.026,.471,.096,true)
              }
            }
         }
      }
   })
   const d=.5125
   if(!near)G(381.176,0,1629.756,d+pi,()=>{
      frontage(61.376,8.629,1,15,null,{wide:true,t:2,ironwork:1.89})
      sign(24,-12.918,3.758,.396,6.982,.521)
      sign(25,12.176,3.661,.391,6.811,.517)
   })
   G(383.229,0,1640.71,d,()=>{
      for(let s of S)G(0,0,s*7.344,s===1?0:pi,()=>{
         frontage(50.776,20.767,3,14,null,{cap:8.579,base:1,t:0,frames:iron,wide:true})
      })
   })
   if(near)k.phases(northGans,gansTailor,gansStores)
   }
 }
 function plazas(){
   // The three pedestrian islands line the fork of Ninth and Hudson. Stay on
   // surveyed paving and leave a clear promenade along the storefronts.
   function pavers(ring){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(ring.flatMap(([x,z])=>[x,.034,z]),3))
      g.setAttribute('uv',new T.Float32BufferAttribute(ring.flat(),2))
      g.setIndex(T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]).flatMap(([a,b,c])=>[a,c,b]))
      k.add(g,m.granite)
   }
   pavers([[453.91,1391.89],[456.812,1388.04],[471.34,1388.41],[476.95,1405.43],[478.17,1408.26],[469.427,1408.26],[469.427,1456.998],[460.443,1456.411],[457.216,1455.26],[456.53,1399.46],[453.94,1395.77]])
   pavers([[456.84,1475.321],[459.45,1472.677],[472.561,1472.431],[472.561,1513.823],[469.86,1513.823],[469.86,1539.24],[500.211,1539.24],[497.46,1545.728],[466.326,1564.56],[459.432,1563.664],[454.249,1559.32]])
   // The streaming ground now carries Gansevoort's granite and iron.
   if(!k.shared?.streetSetts)P(395.86,-.128,1609.788,8.81,108.664,m.granite,.5125+H,-H)
   function picnic(x,z,angle,id){
      G(x,.039,z,angle,()=>{
         R(0,0,0,0,2.681,0,.021,0x594638,7)
         R(0,.709,0,0,.759,0,.459,0x383936,14)
         R(0,.756,0,0,.781,0,.454,0x535650,14)
         R(0,.019,0,0,.081,0,.314,soot,8)
         B(0,.371,0,.085,.674,.086,iron)
         const furled=id%9===5,N=8
         const canvas=furled?0xac2425:id%3===1?0xc5161f:0xd8232c
         const canopy=(a,d,y)=>[d*sin(a),y,d*cos(a)]
         for(let i=0;i<N;i++){
            const a=i*pi/4,b=a+pi/4
            if(furled){
              quad(m.silk,canopy(a,.187,1.21),canopy(b,.187,1.21),canopy(b,.038,2.714),canopy(a,.038,2.714),
                0,0,1,1,i%2?red:canvas)
              continue
            }
            const u=canopy(a,1.597,2.173),v=canopy(b,1.597,2.173),mid=canopy((a+b)*.5,1.452,2.11)
            const f=canopy(a,.098,2.695),g=canopy(b,.098,2.695),c=canopy((a+b)*.5,.094,2.69)
            const drop=p=>[p[0],p[1]-.071,p[2]]
            quad(m.silk,f,u,mid,c,0,0,.5,.931,canvas)
            quad(m.silk,c,mid,v,g,.5,0,.5,.931,canvas)
            quad(m.silk,u,drop(u),drop(mid),mid,0,.931,.5,.068,canvas)
            quad(m.silk,mid,drop(mid),drop(v),v,.5,.931,.5,.068,canvas)
            R(0,2.622,0,...drop(u),.012,0x765745,4)
            if(!k.eco)R(0,2.237,0,...canopy(a,.631,2.406),.008,0x44382b,4)
         }
         if(furled)R(0,1.895,0,0,1.952,0,.147,0xe44946,8)
         R(0,2.664,0,0,2.716,0,.099,canvas,8)
         R(0,2.707,0,0,2.769,0,.038,bronze,7)
         R(0,2.123,0,0,2.268,0,.068,0x4e3527,7)
         for(let s of S){
            const c=r()>.5?0x8e8376:0x554f49
            for(let j=0;j<4;j++)B(s*.789,.461,(j-1.5)*.109,.447,.027,.092,c)
            for(let d of S){
              const z=d*.171
              R(s*.589,.01,z,s*.996,.858,z,.019,iron,4)
              R(s*.974,.014,z,s*.606,.433,z,.019,iron,4)
            }
            for(let y of [.636,.714,.792,.87])B(s*(.96+(y-.72)*.157),y,0,.027,.054,.418,c)
            const meal=id%7===0||id%5===2
            if(id%3!==2||s>0){
              R(s*.104,.782,.233,s*.104,.921,.233,.039,id%2?0xa17d58:ivory,6)
              R(s*.104,.923,.233,s*.104,.942,.233,.046,id%2?cream:0x37343a,6)
              if(meal){
                 R(s*.266,.781,-.057,s*.266,.804,-.057,.136,0xc5c2b6,10)
                 k.add(stoneMesh(.099,0),0xbb7536,new T.Matrix4().makeScale(.836,.634,1.204).setPosition(s*.26,.829,-.059))
              }
            }
            if(!furled&&id%5!==4&&(id%3!==2||s>0))guest(s*.789,0,-s*H,'diner',0,.474,s*.08,id%3!==2)
         }
      })
   }
   function bed(x,z,w,d,index){
     const trim=index%2?0x4a4037:0x3a3a39
     const y=.033
     B(x,y+.316,z,w,.632,d,trim)
     B(x,y+.643,z,w-.031,.023,d-.031,0x352622)
     for(const s of S){
       B(x+s*(w*.5-.017),y+.655,z,.094,.09,d+.074,0x64645e)
       B(x,y+.655,z+s*(d*.5-.012),w,.09,.097,0x64645e)
       B(x+s*(w*.5+.035),y+.153,z,.058,.072,d,black)
       const count=ceil(d/1.516)
       for(let j=1;j<count;j++)B(x+s*(w*.5+.027),y+.351,z+d*(j/count-.5),.046,.55,.071,0x73685c)
     }
     // Back-to-back grasses and lavender break the hard rim at changing
     // heights. Keep every root and the bench returns inside the island.
     let rows=ceil(d/.612)
     for(let i=0;i<rows;i++)for(let j=0;j<3;j++){
        const a=x+(j-1)*w*.313+.086*(r()-.5),b=z+d*((i+.55)/rows-.5)
        const h=.513+r()*.579+(j===1?.336:0),w0=.493+.218*r()
        const angle=r()*pi,t=(j===1||r()>.54)?1:0
        const tint=[0xc8db9b,0xfffee9,0xd3ccaa,0xe4e7c1][(i+2*j)%4]
        for(let n=0;n<(k.eco?2:3);n++){
           const t0=angle+n*pi/3,dx=w0*sin(t0),dz=w0*cos(t0)
           quad(m.grasses,[a-dx,.624,b-dz],[a+dx,.624,b+dz],[a+dx+.085,.624+h,b+dz],[a-dx+.085,.624+h,b-dz],
             .001+.5*t,.002,.498,.995,tint)
        }
     }
     if(index<7){
       B(x,.341,z+d/2+.361,w-.022,.293,.606,0x9d9383)
       for(let j=0;j<5;j++)B(x,.527,z+d/2+.108+.117*j,w+.063,.061,.108,j%2?0x916342:0xa66d4a)
       guest(x+.31,z+d/2+.462,0,null,.034,.514)
     }
   }
   for(let j=0;j<tables.length;j+=6)k.phases(function terraceTables(){
     for(let i=j;i<min(j+6,tables.length);i++)picnic(...tables[i],r()*pi,i)
   })
   k.phases(function plazaBeds(){
     for(const [i,box] of beds.entries())bed(...box,i)
   },bollards)
   function bollards(){
   for(let [x,z,n,dx,dz] of [[455.962,1389.219,6,2.61,0],[456.367,1398.411,6,.175,2.357],[457.172,1559.951,5,2.357,.331],[457.623,1538.256,5,0,3.574]]){
      for(let j=0;j<n;j++){
         const X=x+j*dx,Z=z+j*dz
         const h=.423+r()*.088
         B(X,.012+h*.5,Z,1.232,h,.619,m.granite,dz>dx?H:0)
         B(X,.021+h,Z,1.211,.036,.605,stone,dz>dx?H:0)
         if(j===2){
           R(X+.743,.039,Z+.417,X+.743,.886,Z+.417,.216,0x252522,10)
           R(X+.743,.818,Z+.417,X+.743,.914,Z+.417,.241,0x413832,10)
           R(X+.743,.899,Z+.417,X+.743,.926,Z+.417,.176,black,10)
         }
      }
   }
   for(let [x,z] of [[468.031,1410.776],[457.581,1416.641],[459.11,1454.92],[468.79,1538.617],[470.42,1559.417]]){
      B(x,.559,z,1.352,1.056,1.352,0x686f71)
      B(x,1.012,z,1.422,.147,1.422,soot)
      shrubs(x,.982,z,.998,1.182,1.052,12)
   }
   for(let [x,z,angle,id] of [[446.47,1389.47,H,34],[447.48,1569.46,pi*.21,35],[462.876,1388.117,-.742,33]]){
      G(x,0,z,angle,()=>{
         R(0,0,0,0,3.784,0,.041,iron)
         B(0,3.284,0,1.262,.309,.064,0x243e3e)
         sign(id,0,3.287,.037,1.244,.294)
         G(0,3.284,0,pi,()=>sign(id,0,0,.038,1.244,.294))
      })
   }
   }
 }

 G(b.x,0,b.z,b.ry,()=>G(-Ox,0,-Oz,0,()=>k.phases(factory,westBuildings,places)))
}
window.Landmarks||={}
window.Landmarks.chelseaMarket={bins,ignoreBins:['1012541'],lon:-74.00647103937152,lat:40.74054828566624,north:29,w:404,depth:496,h:53,build,walk,block,phased:true,phaseMid:true,
   init(k,b){window.CityDoorCut?.(k,b,this,[
      {id:1012214,trim:0x372d27},
      {id:1012215,head:3.812,h:4.722,trim:0x242222,fascia:'RH'},
      {id:1012238,head:3.146,trim:0x28221e}
   ])}}
})()
