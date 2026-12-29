// MacDougal Street. Metres relative to Minetta Lane, positive Z toward Bleecker.
;(()=>{
'use strict'
const {PI:pi,abs,max,min,sin,cos,atan2,hypot,floor}=Math,H=pi/2,S=[-1,1]
const red=0x933e32,ochre=0xbd8d53,clay=0xaf593c,cream=0xe2d1af,limestone=0xbdae99,chalk=0xffe6bf,
   buff=0xd2b789,stone=0x847668,beige=0xd6cbb0,green=0x1b4c3b,bottle=0x0c3e29,
   mint=0x609581,mahogany=0x713822,maroon=0x70232a,ruby=0xa22a27,black=0x17191a,ink=0x292b29,
   iron=0x28272a,brown=0x533329,bronze=0x956438,gold=0xd8a45b,slate=0x48464a,roof=0x514c4a,
   navy=0x152c45,blue=0x264e73,steel=0x898e8e,yellow=0xe4b04d,teal=0x24605e
// BIN, address key, surveyed edge (left to right as seen from street), roof height,
// floors, window bays, masonry, street tenants, upper treatment. W 3rd, park and
// Bleecker returns get their own edges in returns below.
const lots=[
 [1008759,141,0,10,17.53,5,3,0x9d533e,'141','arch'],
 [1008760,139,7,6,21,5,10,0x9b483c,'wilf','wilf'],
 [1008761,131,1,0,12.42,3,3,0x9d5545,'131','federal'],
 [1008762,129,2,0,12.42,3,3,0x895647,'lanterna','federal'],
 [1008763,127,2,0,12.72,3,3,slate,'tokyo','federal'],
 [1008764,125,2,1,14.4,4,3,red,'groove','mansard'],
 [1008746,121,13,10,23.6,7,12,0xd7c49b,'mamoun reggio 119 deli grill ben','palazzo'],
 [1008747,117,0,5,14.61,4,5,0x923530,'olive','olive'],
 [1008748,115,3,2,11.32,3,3,0xbb793e,'wha','wha'],
 [1008728,113,0,5,20.5,6,6,0xae4332,'artichoke minetta','rustic'],
 [1008729,109,3,2,14.32,3,3,0xa5543c,'wagon','plain'],
 [1077802,107,1,0,13.6,4,4,0x957154,'pear','craft'],
 [1008730,105,17,16,23.73,7,4,buff,'tacos','palazzo'],
 [1008731,103,15,14,24.71,7,4,buff,'margs','palazzo'],
 [1008732,101,7,6,18.04,5,4,limestone,'dip chopped','plain'],
 [1008733,99,4,2,18.03,5,4,clay,'gyro gv','queen'],
 [1008734,97,2,1,17.11,4,3,red,'monte','plain'],
 [1008735,95,1,0,18.3,5,4,ochre,'bora','queen'],
 [1084932,93,6,5,20.09,5,7,red,'denino 93','arch'],
 [1008716,140,10,7,24.1,5,20,0xa45342,'vanderbilt','law'],
 [1087045,134,8,7,19.6,6,4,0x875142,'dag','university'],
 [1008701,130,5,3,11.24,3,5,0xb2593f,'130','georgian'],
 [1008700,128,21,20,17.93,5,4,0xc79d79,'pommes','queen'],
 [1008699,126,21,20,18.24,5,4,0xc9aa84,'creamery burger','queen'],
 [1008698,124,19,18,17.5,5,4,0xac613f,'meskerem rabbit pasta','queen'],
 [1008697,122,22,20,17.61,5,4,0xa65e3d,'ale 122','queen'],
 [1008696,120,21,20,22.72,7,4,0xc19267,'taqueria vanilla','palazzo'],
 [1008695,118,21,20,18.13,5,4,0xb3663e,'antares','queen'],
 [1008694,116,23,22,17.31,5,4,0xb45538,'up matcha','classic'],
 [1008693,114,20,19,20.61,6,4,0xc69466,'saigon','palazzo'],
 [1008692,112,4,3,17.93,5,3,0xa45339,'thelewala crepes','classic'],
 [1077112,110,6,5,19.76,6,3,buff,'seventh','plain'],
 [1008691,108,14,13,17.54,5,4,red,'playa','plain'],
 [1008690,106,20,19,20.51,6,4,buff,'butter','palazzo'],
 [1008689,104,19,18,20.53,6,4,clay,'berlin','palazzo'],
 [1008715,102,11,10,20.51,6,8,red,'maestro donut chloe','palazzo']
]
const returns={
 141:[[9,7,9]],125:[[4,2,7]],121:[[10,9,3,'ben']],115:[[5,3,11,'whaLane']],113:[[5,3,8,'minettaLane']],
 93:[[0,6,4,'figo']],140:[[11,10,5,'vanderbilt'],[2,0,10,'vanderbilt'],[4,3,5,'vanderbilt'],[7,5,20,'vanderbilt']],134:[[13,12,5],[16,14,10]],
 102:[[10,9,6,'donut chloe']]
}
// Names taken from city food service inspections. Sign styles and bylines are illustrative.
// negative cloth codes denote an additional low stair or grille to the club beneath.
const tenant={
 wilf:['WILF HALL','N E W   Y O R K   U N I V E R S I T Y',ink,0],
 lanterna:['La Lanterna','di Vittorio    •    Caffè   &   Giardino',maroon,-1],
 tokyo:['TOKYO RECORD BAR','127    •    RECORDS    &    DINNER',black,-1],
 groove:['GROOVE','LIVE   MUSIC    •    BAR    &    GRILL',ink,1],
 mamoun:['MAMOUN’S   FALAFEL','Est. 1971     •     MIDDLE EASTERN FOOD',0x572b27,1],
 reggio:['CAFFÈ REGGIO','ORIGINAL CAPPUCCINO',0x116246,1],
 deli:['VILLAGE DELI','C O F F E E     •     B A G E L S',navy,1],
 grill:['GRILL','P I Z Z A     &     G R I L L',ruby,0],
 ben:['B E N ’ S   P I Z Z A','P I Z Z E R I A     •     E S T .   1 9 5 6',teal,1],
 olive:['OLIVE TREE CAFE   &   BAR','C O M E D Y    C E L L A R',0x783739,1],
 cellar:['COMEDY CELLAR','S H O W S    E V E R Y   N I G H T',black,0],
 wha:['CAFE   WHA?','V I L L A G E    L A N D M A R K',ink,0],
 whaLane:['CAFE   WHA?','M I N E T T A    L A N E',ink,0],
 artichoke:['ARTICHOKE','B A S I L L E ’ S    P I Z Z A',green,1],
 minetta:['Minetta Tavern','1 1 3     M A C D O U G A L',brown,0],
 minettaLane:['Minetta Tavern','M I N E T T A    L A N E',brown,0],
 wagon:['OFF THE WAGON','G R E E N W I C H   V I L L A G E',black,0],
 pear:['The Grisly Pear','C O M E D Y     C L U B',navy,-1],
 tacos:['TACOS','TAQUERIA    •    OPEN LATE',0x305048,1],
 margs:['TACOS   &   MARGS','M E X I C A N    K I T C H E N',0xad5d32,1],
 dip:['Chocolate Dip','STRAWBERRIES    •    DESSERTS',0x5a3132,0],
 chopped:['CHOPPED','S A N D W I C H E S',ruby,0],
 gyro:['GYRO CITY','G Y R O S     •     G R I L L',blue,1],
 gv:['GREENWICH VILLAGE','C O M E D Y     C L U B',maroon,-1],
 monte:['Monte’s Trattoria','I T A L I A N     R E S T A U R A N T',0x732125,-2],
 bora:['BORA BORA','B A R     &     K I T C H E N',teal,1],
 denino:['DENINO’S','P I Z Z E R I A    &    T A V E R N',red,2],
 figo:['FIGO','I L     G E L A T O     I T A L I A N O',bottle,1],
 vanderbilt:['VANDERBILT HALL','S C H O O L    O F    L A W',navy,0],
 dag:['D’AGOSTINO HALL','N E W   Y O R K   U N I V E R S I T Y',navy,0],
 pommes:['POMMES  FRITES','B E L G I A N   •   F R I E S',0x5a351f,1],
 creamery:['SURREAL','C R E A M E R Y',0x476480,0],
 burger:['BURGER','M A C D O U G A L   S T',black,0],
 meskerem:['MESKEREM','E T H I O P I A N',red,0],
 rabbit:['124','O L D    R A B B I T    C L U B',black,-1],
 pasta:['PASTA','F R E S H     P A S T A',green,1],
 ale:['MacDougal Street','A L E   H O U S E',bottle,-1],
 taqueria:['EL CHATO','T A Q U E R I A',ruby,1],
 vanilla:['Van Leeuwen','I C E     C R E A M',0xbd8836,0],
 antares:['ANTARES','K I T C H E N     &     B A R',slate,1],
 up:['THE UP & UP','C O C K T A I L S',bottle,-1],
 matcha:['MATCHA 116','M A T C H A    &    T E A',0x526143,0],
 saigon:['SAIGON SHACK','V I E T N A M E S E     K I T C H E N',0x71352a,1],
 thelewala:['THELEWALA','I N D I A N    S T R E E T    F O O D',red,0],
 crepes:['CRÊPERIE','S W E E T   &   S A V O R Y',0x66322d,1],
 seventh:['7th STREET BURGER','N E W     Y O R K     C I T Y',black,0],
 playa:['PLAYA BOWLS','A C A I    •    S M O O T H I E S',blue,1],
 butter:['BUTTER','S M A S H B U R G E R S',maroon,1],
 berlin:['BERLIN DÖNER','D Ö N E R     K E B A B',red,1],
 maestro:['MAESTRO','R I S T O R A N T E',ink,2],
 donut:['RANDY’S DONUTS','F R E S H     D O N U T S',0xa4492b,1],
 chloe:['Chloe’s','DESSERTS    •    BLEECKER ST',navy,1],
 atm:['A T M','24   H O U R S',blue,0],
 music:['TONIGHT','L I V E    •    O N   S T A G E',maroon,0],
 jazz:['SUNDAY JAZZ','D O O R S     7    P M',navy,0],
 menu:['SPECIALS','C O F F E E    &    P A S T R I E S',black,0],
 espresso:['CAFFÈ REGGIO','S I N C E    1 9 2 7',bottle,0],
 buzz:['MINETTA','TAVERN    •    RESTAURANT',black,0]
}
const titles=Object.keys(tenant),ids=lots.map(r=>String(r[0]))
const hex=v=>'#'+v.toString(16).padStart(6,'0')
const corners=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,-atan2(b[1]-a[1],b[0]-a[0]),hypot(b[0]-a[0],b[1]-a[1])]
const local=(p,x,z)=>[(x-p[0])*cos(p[2])-(z-p[1])*sin(p[2]),(x-p[0])*sin(p[2])+(z-p[1])*cos(p[2])]
function rings(b){
 return Object.fromEntries(ids.filter(id=>b.members[id]).map(id=>[id,b.members[id].map(([x,z])=>local([b.x,b.z,b.ry],x,z))]))
}
function phase(k,...steps){
 if(k.phases)k.phases(...steps)
 else for(const f of steps)f()
}
function materials(k,near){
 const cache=k.shared.macdougal||={},T=k.T
 const tex=(n,w,h,f,o={})=>cache[n]??=new T.MeshStandardMaterial({map:k.tex(w,h,f),roughness:.65,...o})
 // Never publish partially painted sheets. If the district unloads during
 // a lettering pass, its canvas is private to the abandoned build.
 function sheet(id,w,h,n,step,paint,options){
   if(cache[id])return
   let map,ctx
   const jobs=[function stock(){map=k.tex(w,h,g=>{ctx=g})}]
   for(let i=0;i<n;i+=step)jobs.push(function shopArtwork(){
     paint(ctx,i,min(i+step,n))
   })
   jobs.push(function ready(){
     map.needsUpdate=true
     cache[id]??=new T.MeshStandardMaterial({map,...options})
   })
   phase(k,...jobs)
 }
 sheet('sign',1536,1536,titles.length,8,(g,start,end)=>{
   for(let i=start;i<end;i++){
     const key=titles[i]
     const [name,line,col]=tenant[key]
     const f=key==='reggio'||key==='espresso'||key==='minetta'||key==='minettaLane'||key==='lanterna'||key==='monte'
     g.save();g.translate(i%4*384,floor(i/4)*96)
     g.fillStyle=hex(col);g.fillRect(0,0,384,96)
     const shade=g.createLinearGradient(0,0,0,96)
     shade.addColorStop(0,'#120902c2');shade.addColorStop(.34,'#e1c18b19');shade.addColorStop(1,'#0c090931')
     g.fillStyle=shade;g.fillRect(0,0,384,96,96)
     g.strokeStyle='#e5bd8171';g.lineWidth=1.5;g.strokeRect(4,4,376,88)
     g.textAlign='center';g.font=(f?'italic bold 45px Georgia':'bold 42px Arial')
     if(key==='wha')g.font='italic 900 51px Arial Black,Arial'
     g.fillStyle='#10090698';g.fillText(name,194,56,356)
     g.fillStyle=key==='buzz'?'#fc3a1f':f||key==='olive'?'#ffd994':'#fff1ce'
     if(key==='wha'){
        const color=g.createLinearGradient(0,8,0,61)
        ;['#54ceda','#faffb9','#f9c998','#eb5049'].forEach((c,j)=>color.addColorStop(j/3,c))
        g.fillStyle=color
     }
     g.fillText(name,192,53,356)
     g.font=key==='buzz'?'bold 21px Arial':'bold 16px Georgia'
     g.fillStyle=key==='buzz'?'#fe552e':'#fbdfb1';g.fillText(line,192,80,351)
     g.restore()
   }
 },{roughness:.51})
 const curtain=k.rng(934)
 sheet('sash',768,512,12,6,(g,start,end)=>{
   const r=curtain
   for(let i=start;i<end;i++){
     g.save();g.translate(i%6*128,floor(i/6)*256)
     const rect=(x,y,a,b,m)=>{g.fillStyle=m;g.fillRect(x,y,a,b)}
     const grad=g.createLinearGradient(0,0,33,256)
     grad.addColorStop(0,i<4?'#989890':'#82919a');grad.addColorStop(.75,'#2b3640');grad.addColorStop(1,'#141b20')
     rect(0,0,128,256,grad)
     for(let j=0;j<4;j++){
        const x=31*j,y=51+r()*168
        rect(x,y,32,183,'#241a1b77')
        for(let k=0;k<7;k++)rect(x+7,y+9+k*24,12,13,'#9ba0a846')
     }
     if(i%4===2){
       const n=44+r()*145
       rect(0,0,128,n,'#d2c4aeae')
       for(let y=9;y<n;y+=6)rect(0,y,128,2,'#41382f41')
     }
     if(i%4===3)for(let q=0;q<4;q++){let x=12+q*25;rect(x,0,18,249,'#ffe6c03d')}
     const f=i<4?'#cec8b7':i<8?'#25201d':'#eee6cf'
     rect(0,122,128,10,f)
     if(i>=8){for(let x of [44,83])rect(x,0,4,250,f);for(let y of [61,188])rect(0,y,128,4,f)}
     if(i===6||i===1)rect(60,0,7,256,f)
     g.lineWidth=15;g.strokeStyle=f;g.strokeRect(5,5,118,246)
     g.lineWidth=9;g.strokeStyle='#170e0d91';g.strokeRect(3,3,122,250)
     g.restore()
   }
 },{roughness:.27})
 if(!near)return cache
 if(!cache.brick){
   const r=k.rng(788),shades=Array.from({length:19*54},()=>r()*37)
   const drip=Array.from({length:512},(_,x)=>sin(x*.025)*6+9*r())
   const texture=(rgba,start)=>{
     for(let p=0,y=start;p<rgba.length;y++){
       const yy=y/512*54,row=floor(yy),stripe=.6+.4*cos(y*.01227)
       for(let x=0;x<512;x++){
         const xx=x/512*19+row%2*.5,t=min(yy%1*9.48,xx%1*26.947)
         const q=(t<.83?169:t<1.37?254:250-shades[(floor(xx)%19)+row*19])+16*(r()-.5)-drip[x]*stripe
         rgba[p]=rgba[p+1]=rgba[p+2]=q;rgba[p+3]=255;p+=4
       }
     }
   }
   if(k.paintedSurface)k.paintedSurface(cache,'brick',512,512,()=>{},texture,.65)
   else tex('brick',512,512,(g,w,h)=>{
     const v=g.createImageData(w,h)
     texture(v.data,0);g.putImageData(v,0,0)
   })
   phase(k,function masonry(){
      cache.brick.vertexColors=true
      cache.brick.map.wrapS=cache.brick.map.wrapT=T.RepeatWrapping
   })
 }
 phase(k,function railings(){
 const bars=tex('bars',256,256,g=>{
   g.fillStyle='#201f1e'
   for(let j=0;j<8;j++)g.fillRect(3+j*32,0,5,256)
   g.fillRect(0,23,256,5);g.fillRect(0,206,256,6)
 },{side:T.DoubleSide,alphaTest:.39})
 bars.map.wrapS=bars.map.wrapT=T.RepeatWrapping
 })
 const shelfRng=k.rng(417)
 sheet('display',1024,1024,16,4,(g,start,end)=>{
    const r=shelfRng
    for(let i=start;i<end;i++){
      g.save();g.translate(i%4*256,floor(i/4)*256)
      g.beginPath();g.rect(0,0,256,256);g.clip()
      const rect=(x,y,a,b,m)=>{g.fillStyle=m;g.fillRect(x,y,a,b)}
      rect(0,0,256,256,'#1c100c')
      const shelf=(x,y)=>{
        for(let j=0;j<10;j++){
          let h=12+r()*14,c=['#653724','#bd8e51','#945131','#9c5f35','#223929'][floor(5*r())]
          rect(x+j*12,y-h,9,h,c);rect(x+j*12+3,y-h-5,3,6,c)
          rect(x+j*12+1,y-h*.78,7,h*.55,'#ead2a895')
        }
        rect(x,y,123,7,'#5c3a2a');rect(x,y,123,1,'#ffe2ae')
      }
      for(let y of [81,121,161])for(let x of [6,132])shelf(x,y)
      for(let j=0;j<3;j++){
         const x=35+83*j,y=22+r()*44
         let light=g.createRadialGradient(x,y,0,x,y,44)
         light.addColorStop(0,'#ffaf58d1');light.addColorStop(1,'#e1772600')
         rect(x-44,y-44,88,88,light);rect(x,0,2,y,'#281d17');rect(x-8,y,16,5,'#fff7ac')
      }
      if(i%4===1||i===14){
         for(let j=0;j<2;j++){
           let x=26+j*114
           rect(x,67,92,78,'#694929');rect(x+4,71,84,70,'#1c1a19')
           for(let q=0;q<9;q++)rect(x+10,77+q*7,25+r()*48,2,'#ccb784')
         }
      }
      if(i%4===2){
         for(let j=0;j<5;j++){
           rect(13+j*52,80,47,146,'#61341d');rect(16+j*52,84,40,76,'#bc7548')
           rect(16+j*52,165,40,55,'#352319')
         }
      }
      rect(0,168,256,11,'#a36837');rect(0,174,256,75,'#261a14')
      for(let j=0;j<4;j++){
        let x=j*72
        rect(x+12,193,37,9,'#883119');rect(x+17,202,4,52,'#0d100f');rect(x+40,202,4,54,'#0d100f')
      }
      if(i===15){
        for(let y=0;y<256;y+=6){rect(0,y,256,6,'#49484a');rect(0,y,256,2,'#272729');rect(0,y+2,256,1,'#676767')}
      }
      if(i<12){
        g.save();g.transform(1,i%2?.12:-.17,0,1,0,4)
        for(let a=0;a<3;a++){
          let x=a*95,y=14*r()
          rect(x,y-58,96,212,['#74665564','#51443779','#af855565'][a])
          for(let j=0;j<4;j++){
            rect(x,y+47*j,96,4,'#d8c7ae60')
            for(let k=0;k<3;k++)rect(x+8+k*33,y+47*j+10,18,28,'#18232972')
          }
        }
        rect(0,172,288,105,'#9c9c9664')
        rect(35,183,154,24,'#10151daa');rect(54,166,84,20,'#26292b90')
        g.restore()
      }
      g.restore()
    }
 },{roughness:.33})
 phase(k,function finishes(){
 cache.ao??=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:k.tex(8,128,(g,w,h)=>{
    let fill=g.createLinearGradient(0,0,0,h)
    ;[.58,.24,.07,0].forEach((a,i)=>fill.addColorStop(i/3,'rgba(21,16,12,'+a+')'))
    g.fillStyle=fill;g.fillRect(0,0,w,h)
 })})
 cache.glow??=new T.MeshBasicMaterial({color:0xffd092})
 cache.hot??=new T.MeshBasicMaterial({color:0xff4929})
 cache.blue??=new T.MeshBasicMaterial({color:0x6cabff})
 cache.glass??=new T.MeshStandardMaterial({color:0x81a3a2,roughness:.17,transparent:true,depthWrite:false,opacity:.23,side:T.DoubleSide})
 if(!cache.letter)cache.letter=new T.MeshBasicMaterial({map:cache.sign.map})
 if(!cache.shelves)cache.shelves=new T.MeshBasicMaterial({map:cache.display.map})
 })
 return cache
}
function build(k,b,lod=0){
 const near=lod===0,far=lod===2,{box:B,group:G,plane:P,rod:R,T}=k,r=k.rng(1927),polys=rings(b)
 const m=far?{}:materials(k,near),tint=new T.Color()
 function quad(vertices,material,u=0,v=0,U=1,V=1,color){
   const g=new T.BufferGeometry()
   g.setIndex([0,1,2,0,2,3]);g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
   g.setAttribute('uv',new T.Float32BufferAttribute([u,v,U,v,U,V,u,V],2))
   if(color){
     tint.setHex(color);g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:4},()=>[tint.r,tint.g,tint.b]).flat(),3))
   }
   k.add(g,material)
 }
 function crop(x,y,z,w,h,material,u=0,v=0,U=1,V=1,color){
   quad([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],material,u,v,U,V,color)
 }
 function grid(x,y,z,w,h,material,id,cols=4,rows=4){
   const u=id%cols/cols,v=1-(floor(id/cols)+1)/rows
   crop(x,y,z,w,h,material,u+.002,v+.002,u+1/cols-.002,v+1/rows-.002)
 }
 function text(key,x,y,z,w,h,lit=false,main=false){
   const id=titles.indexOf(key)
   if(id<0||far)return
   const u=id%4*.25,v=1-(floor(id/4)+1)/16
   crop(x,y,z,w,h,lit&&near?m.letter:m.sign,u+.002,v+(main?.023:.001),u+.248,v+.061)
 }
 const sill=(x,y,z,w,h,d,c)=>{
    // Projecting trim with front, soffit and end returns.
    P(x,y,z,w,h,c);P(x,y-h/2,z-d/2,w,d,c,0,H)
    for(let s of S)P(x+s*w/2,y,z-d/2,d,h,c,s*H)
 }
 function frame(a,d,f){
   const [x,z,yaw,w]=corners(a,d)
   G(x,0,z,yaw,()=>f(w))
 }
 function wall(p,base,h,col,open=[],lo=0){
    const area=p.reduce((n,a,j)=>n+a[0]*p[(j+1)%p.length][1]-a[1]*p[(j+1)%p.length][0],0)
    k.add(new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-H).translate(0,h,0),roof)
    for(let i=0;i<p.length;i++){
      const a=p[i],d=p[(i+1)%p.length],c=corners(a,d)
      if(c[3]<.025)continue
      const y=!far&&open.some(e=>{const [X,Z]=local(e,c[0],c[1]);return abs(X)<e[3]*.5+.02&&abs(Z)<.098})?lo:base
      frame(area>0?d:a,area>0?a:d,w=>{
        if(!near)P(0,(y+h)*.5,0,w,h-y,col)
        else crop(0,(y+h)*.5,0,w,h-y,m.brick,0,y/4,w/4,h/4,col)
      })
    }
 }
 function escape(x,w,low,dh,count){
    const a=min(4.13,w*.79)
    for(let i=0;i<count;i++){
      const y=low+dh*i+.278
      B(x,y,.593,a,.103,1.062,iron)
      P(x,y+.103,1.136,a,.089,ink)
      B(x,y+1.033,1.101,a,.052,.055,iron)
      P(x,y+.55,1.112,a,.984,m.bars)
      for(let s of S){
         const q=x+s*(a/2-.034)
         P(q,y+.56,.582,1.067,.979,m.bars,s*H)
         P(q,y+.523,1.133,.075,1.102,black)
         B(q,y+1.022,.591,.063,.065,1.109,iron)
         quad([[q-.025,y-.77,.025],[q+.045,y-.75,.025],[q+.045,y,1.083],[q-.025,y,1.083]],iron)
      }
      const j=x-.34*a,b=x+.34*a,l=hypot(a*.68,dh),angle=atan2(dh,.68*a)
      if(i<count-1){
        for(let dz of [.25,.94])B(x,y+dh*.5,dz,l,.116,.059,iron,0,0,angle)
        for(let t=0;t<11;t++){
          const Q=j+(b-j)*t/11,Y=y+t*dh/11
          P(Q,Y,.924,.277,.065,ink)
          P(Q,Y-.03,.594,.275,.673,iron,0,H)
        }
        P(x,y+dh*.5+.74,.927,l,.053,black,0,0,angle)
      }
    }
    // Retracted bottom ladder clears the awning and approaching guests.
    for(let t of S)B(x+t*.331,low+.379,1.073,.05,1.99,.064,iron)
    for(let j=0;j<7;j++)P(x,low-.526+j*.301,1.121,.661,.067,iron)
 }
 function arch(x,y,z,width,rise,border,c){
    for(let i=0;i<7;i++){
       const xy=(j,d)=>[x+cos(j*pi/7)*(width/2+d),y+sin(j*pi/7)*(rise+d),z]
       quad([xy(i,border),xy(i+1,border),xy(i+1,0),xy(i,0)],c)
    }
 }
 function upper(w,n,N,lo,h,id,kind,ret=false){
    const law=kind==='law',edu=law||kind==='university',wilf=kind==='wilf',fed=kind==='federal',quoins=kind==='palazzo'||kind==='rustic',ol=kind==='olive'
    const main=kind==='arch'||kind==='queen'||quoins
    const width=w/N,dh=(h-lo-(fed?.21:.682))/(n-1),textured=kind==='plain'?limestone:main?cream:kind==='queen'?stone:kind==='wha'?brown:beige
    const cap=kind==='wha'?brown:quoins||kind==='classic'?ink:fed?cream:law?beige:stone
    const WW=min(edu?1.42:wilf?1.91:1.34,width*(wilf?.57:edu?.51:ol?.629:.529))
    if(far){P(0,lo/2,.068,w,lo,ink);return}
    for(let j=0;j<n-1;j++){
       const Y=lo+dh*(j+.49),wh=dh*(ol&&j===2?.71:wilf?.592:edu?.62:.643)
       const pair=quoins&&j===n-2||kind==='queen'&&j===0
       if(near&&(quoins||law&&j===0||fed&&j===1))sill(0,Y-dh*.491,.142,w-.046,.103,.153,law?cream:limestone)
       for(let i=0;i<N;i++){
          const x=width*(i+.5-N*.5)
          const ci=(edu||fed||law||id===130?8:ol||id===121?0:4)+floor(r()*4)
          grid(x,Y,.077,WW,wh,m.sash,ci,6,2)
          if(!near)continue
          if(ret||law||wilf){
             P(x,Y-wh*.5-.037,.151,WW+.192,.145,textured)
             if(!wilf)P(x,Y+wh*.5+.064,.16,WW+.21,.164,textured)
          }else{
             sill(x,Y-wh*.5-.047,.207,WW+.216,.123,.212,textured)
             P(x,Y+wh*.5+.037,.123,WW+.22,.139,textured)
             for(let s of S)P(x+s*(WW/2+.012),Y,.119,.067,wh+.083,kind==='wha'?brown:stone)
             if(pair||ol||kind==='arch')arch(x,Y+wh/2+.036,.183,WW+.079,.178,.109,textured)
             if(pair)P(x,Y+wh/2+.254,.208,.154,.241,limestone)
             if(r()<.146&&!fed){
                B(x,Y-wh*.5+.18,.233,WW*.66,.381,.411,stone)
                for(let y of [.091,.172,.253])P(x,Y-wh/2+y,.452,WW*.593,.042,slate)
             }
          }
       }
    }
    if(!near){P(0,h-.293,.2,w,.39,cap);return}
    if(wilf||edu){
       for(let j=0;j<=N;j+=wilf?3:5)B((j-N/2)*width,h*.5,.041,.391,h,.24,law?cream:red)
       B(0,lo+.105,.132,w,.26,.331,limestone)
    }
    if(id===117&&!ret){
      B(0,h-dh*.539,.067,w,dh+.23,.151,beige)
      for(let i=-2;i<=2;i++)grid(i*width,h-dh*.498,.163,width-.079,dh-.54,m.sash,4,6,2)
      B(0,h-dh-.169,.171,w,.254,.473,iron)
    }
    B(0,h-.201,.129,w+.064,.216,.566,cap)
    B(0,h-.412,.108,w,.267,.322,textured)
    B(0,h-.629,.17,w,.088,.384,cap)
    if(!ret)for(let j=0;j<N*3;j++)P((j+.5-N*1.5)*width/3,h-.416,.284,.173,.239,cap)
    if(!ret&&[141,125,121,113,109,107,105,103,99,95,93,128,126,124,122,120,118,116,114,112,108,106,104,102].includes(id)){
       if(id===121||id===102||id===93){
          for(const s of S)escape(s*w*.274,w,lo,dh,n-1)
       }else escape(width*(N%2?0:(id%3===1?.366:-.37)),w,lo,dh,n-1)
    }
    if(!ret&&fed){
      const x=0,y=h+.101
      B(x,y+.807,-2.215,w,.157,4.904,slate,0,.399)
      for(let t of S){
        const X=1.33*t
        B(X,y+.687,-.792,1.217,1.438,1.213,cream)
        grid(X,y+.689,-.171,.967,1.094,m.sash,8,6,2)
        for(let q of S)B(X+q*.331,y+1.512,-.772,.84,.157,1.524,slate,0,0,-q*.429)
      }
    }
 }
 function plaque(key,x,y,z,w,h) {
    B(x,y,z,w,h,.11,iron)
    text(key,x,y,z+.063,w-.04,h-.045,true)
 }
 function blade(key,x,y,z,w,h,metal=iron){
    B(x,y,z,.166,h,w,metal)
    for(let s of S){
      G(x+.091*s,y,z,s*H,()=>text(key,0,0,.01,w-.048,h-.052,true))
      B(x,y+(h/2-.11)*s,z/2,.071,.061,z,iron)
    }
 }
 function awning(key,x,width,top,depth,mul=1){
    const col=tenant[key][2],a=.292,D=depth/cos(a),Y=top-depth*Math.tan(a),z=.144
    B(x,(top+Y)*.5,z+depth*.5,width,.059,D,col,0,a)
    B(x,Y-.14,z+depth,width,.286,.047,col)
    if(mul===2)for(let j=-5;j<=5;j++){
       const q=x+j*width/11
       B(q,(top+Y)*.5+.031,z+depth*.5,width/26,.01,D,cream,0,a)
       P(q,Y-.139,z+depth+.027,width/26,.274,cream)
    }
    text(key,x,Y-.141,z+depth+.045,min(3.79,width*.829),.251,false,true)
    for(let s of S)R(x+s*(width*.5-.073),top-.927,.168,x+s*(width*.5-.073),Y-.073,z+depth,.023,iron,4)
 }
 function shade(x,w){
    quad([[x-w/2,.022,1.294],[x+w/2,.022,1.294],[x+w/2,.022,0],[x-w/2,.022,0]],m.ao)
 }
 function post(x,h,z,c,rich){
    B(x,h/2,z,.166,h,.227,c)
    if(rich){B(x,.329,z+.033,.227,.614,.297,c);B(x,h-.341,z+.037,.229,.228,.289,c)}
 }
 function board(x,z,key){
    G(x,0,z,.217,()=>{
      for(let s of S)B(0,.529,.199*s,.664,1.073,.069,brown,0,-s*.25)
      G(0,0,0,0,()=>{
        for(let j=0;j<5;j++)P(0,.348+j*.089,.306-.023*j,.363-.041*(j%3),.02,cream,0,-.25)
        text(key,0,.807,.197,.579,.183,true)
      })
    })
 }
 function panel(key,w,h,id){
    const [name,line,col,awningType]=tenant[key]||['','',ink,0],low=awningType<0
    const panelH=min(2.991,h-.7)
    const left=key==='minetta'||key==='ale'||key==='pear'||key==='seventh'||key==='lanterna'||key==='pommes'||(!['saigon','wagon'].includes(key)&&r()<.41)
    const f=left?-1:1,dw=min(w*.521,1.323),door=f*(w*.5-dw*.5-.187),front=col
    const N=max(1,Math.round((w-dw)/1.42)),a=(w-dw-.374)/N
    const glassL=left?-w*.5+.187+dw:-w*.5+.187
    B(0,h*.5,-.463,w-.056,h+.011,.116,black)
    B(0,.271,-.114,w-.025,.529,.451,front)
    for(let i=0;i<N;i++){
       const x=glassL+a*(i+.5)
       grid(x,panelH*.573,-.118,a-.04,panelH*.787,m.display,low?15:floor(r()*12))
       P(x,panelH*.791,-.022,a,.073,front)
       if(i>0)B(x-a*.5,panelH*.519,-.043,.086,panelH*.931,.153,front)
       if(!i&&a>.741){
          P(x,1.414,-.029,.364,.267,cream)
          text(key,x,1.45,-.023,.352,.067)
          for(let j=0;j<3;j++)P(x,1.404-.032*j,-.021,.229,.013,iron)
       }
    }
    if(dw){
       grid(door,panelH*.468,-.353,dw-.03,panelH*.836,m.display,low?15:14)
       for(let s of S)B(door+s*(dw*.5-.03),panelH*.487,-.145,.096,panelH,.52,front)
       B(door,.997,-.312,dw,.111,.082,front)
       B(door+.34,.963,-.247,.041,.469,.042,bronze)
       B(door,.076,.195,dw+.094,.156,.636,stone)
       B(door,.181,.074,dw,.091,.487,limestone)
    }
    B(0,h-.376,.042,w-.021,.762,.279,front)
    B(0,panelH+.041,.01,w-.072,.223,.322,front)
    if(panelH<h-.82)B(0,(panelH+h-.75)/2,-.064,w,h-panelH-.748,.234,black)
    text(key,0,h-.38,.188,w-.179,.702,key==='seventh'||key==='saigon'||key==='wagon')
    for(let s of S)post(s*(w/2-.09),panelH+.17,.04,front,w>4)
    if(awningType)awning(key,0,w-.083,h-.618,min(1.13,.416+w*.174),abs(awningType))
    if(low){
       for(let s of S){
          const x=door+s*dw*.5
          B(x,.512,.664,.057,1.012,.064,iron)
          B(x,.988,.338,.052,.072,.825,iron)
       }
       plaque(key,door,2.22,.053,dw+.084,.33)
    }
    if(['groove','pear','monte','denino','pommes','up','rabbit','saigon','ben','lanterna','wagon','gv'].includes(key))blade(key,-w*.5+.25,h+.593,.836,1.294,.792)
    if(['lanterna','monte','seventh','artichoke'].includes(key))board(w*.275,.873,key)
 }
 function tavern(w,h,side){
    B(0,h/2,-.196,w,h,.432,0x352a26)
    const n=side?8:4,W=(w-1.425)/n
    for(let i=0;i<n;i++){
      let x=side?-w/2+1.425+W*(.5+i):-w/2+W*(i+.5)
      grid(x,1.819,.051,W-.087,2.07,m.display,12+i%2)
      for(let j=0;j<20;j++)P(x,.931+.097*j,.061,W-.103,.066,0x9b5232)
      B(x-W/2,1.849,.081,.123,2.367,.138,brown)
      P(x,2.519,.153,W,.082,brown)
    }
    for(let y of [.731,2.99,3.31,h-.116])B(0,y,.181,w+.126,.142,.425,0x352a26)
    const x=side?-w*.5+.715:w*.5-.715
    grid(x,1.344,.031,1.079,2.493,m.display,14)
    for(let s of S)post(x+s*.613,3.219,.131,brown,true)
    B(x,1.137,.126,.057,.318,.132,bronze)
    B(x,.069,.26,1.25,.116,.611,limestone)
    B(x,2.811,.319,.28,.186,.296,m.glow)
    text('minetta',side?x+3:x-2.114,1.819,.156,1.349,.294,true)
    if(side)return
    blade('buzz',w/2-.53,4.303,1.438,2.206,1.077)
    for(let s of S)R(w/2-.634,5.26,.016,w/2-.634,4.888,1.461+s*.927,.024,iron,4)
    for(let j=0;j<9;j++)B(w/2-.518,3.717,.49+j*.243,.201,.084,.051,m.hot)
 }
 const whaRegions={
   house:[2,2,502,406],players:[512,2,510,108],neon:[512,116,510,98],
   doorway:[512,219,510,73],club:[512,296,510,115],
   stone:[2,417,508,339],bills:[516,417,506,339],
   silk:[2,764,300,258],table:[308,764,224,258],music:[538,764,256,258],
   blade:[801,764,221,258]
 }
 function whaUV(key,u=0,v=0,U=1,V=1){
    const [x,y,w,h]=whaRegions[key]
    return [(x+1+(w-2)*u)/1024,1-(y+h-1-(h-2)*v)/1024,
       (x+1+(w-2)*U)/1024,1-(y+h-1-(h-2)*V)/1024]
 }
 function whaBoard(key,x,y,z,w,h,u,v,U,V){crop(x,y,z,w,h,m.wha,...whaUV(key,u,v,U,V))}
 function whaTop(key,x,y,z,w,d,u,v,U,V){
    quad([[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]],m.wha,...whaUV(key,u,v,U,V))
 }
 function whaSheet(){
    if(m.wha)return
    let map,g
    const rng=k.rng(1959)
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    const ink=(text,x,y,w,font,c)=>{g.fillStyle=c;g.font=font;g.fillText(text,x,y,w)}
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()}
    const region=(key,draw)=>{
       const [x,y,w,h]=whaRegions[key]
       g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
       g.textAlign='center';g.textBaseline='middle'
       draw(w,h);g.restore()
    }
    function guitar(x,y,a,s){
       g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
       const shell='#ce3527',light='#ff8456'
       for(let [v,r] of [[7,47],[64,61]]){
          dot(0,v,r+7,'#661123');dot(0,v,r+3,light);dot(0,v,r,shell)
       }
       dot(-8,61,36,'#ffb361');dot(0,26,21,'#151327');dot(0,27,14,'#411828')
       rect(-9,-126,18,145,'#723920');rect(-6,-112,13,136,'#edb257')
       for(let j=0;j<3;j++){
          rect(-15,-122+j*12,31,5,'#f5ca80')
          rect(-13,-128,25,34,'#ac3d24')
       }
       for(let i=-1;i<=1;i++)rect(i*4,-93,1,166,'#fcde9e')
       rect(-26,72,52,6,'#4b1821');g.restore()
    }
    function signs(){
       map=k.tex(1024,1024,c=>{g=c})
       region('house',(w,h)=>{
          rect(0,0,w,h,'#111219')
          const aura=g.createRadialGradient(257,222,11,257,222,211)
          aura.addColorStop(0,'#472b57');aura.addColorStop(1,'#111219')
          rect(0,0,w,h,aura)
          dot(247,237,112,'#5468b4');dot(247,237,106,'#17182a')
          dot(284,218,94,'#efb52b');dot(267,207,83,'#191528')
          for(let i=0;i<7;i++)dot(168+rng()*141,162+rng()*149,1+rng()*3,'#f5d394')
          guitar(233,233,.273,.72)
          const title='CAFE WHA?'
          for(let [i,c] of [...title].entries()){
             g.save();g.translate(251,251);g.rotate((i/(title.length-1)-.5)*2.571)
             ink(c,0,-184,51,'900 64px Arial Black,Arial','#a3263c')
             ink(c,0,-188,51,'900 59px Arial Black,Arial','#ffdb9f')
             g.restore()
          }
          ink('LIVE',83,323,109,'bold 33px Arial','#82c985')
          ink('MUSIC',421,323,131,'bold 33px Arial','#82c985')
          ink('1 1 5    M A C D O U G A L',252,378,284,'bold 15px Georgia','#c0ad76')
       })
       region('players',(w,h)=>{
          rect(0,0,w,h,'#dddbc6');g.lineWidth=3;g.strokeStyle='#957a54';g.strokeRect(5,5,w-10,h-10)
          ink('PLAYERS THEATRE',w/2,57,468,'52px Georgia','#252022')
       })
       region('neon',(w,h)=>{
          rect(0,0,w,h,'#292321')
          g.shadowBlur=8;g.shadowColor='#fa2816'
          for(let i=0;i<3;i++)ink('Players Theatre',205,50,366,'italic bold 52px Georgia',i===2?'#ffd9ba':'#ff6c31')
          ink('NYC',442,52,77,'bold 31px Arial','#f7a07d')
       })
       region('doorway',(w,h)=>{
          rect(0,0,w,h,'#161618')
          ink('PLAYERS THEATRE',w/2,41,481,'bold 46px Georgia','#edc165')
       })
       region('club',(w,h)=>{
          rect(0,0,w,h,'#231620')
          g.shadowBlur=14;g.shadowColor='#ff7234'
          for(let i=0;i<3;i++)ink('CAFÉ   WHA?',255,59,407,'900 77px Arial Black,Arial',i===2?'#fff3d3':'#efa54f')
          for(let x of [22,488])for(let i=0;i<3;i++)dot(x,29+29*i,6,'#ffbb54')
       })
    }
    function bills(){
       region('bills',(w,h)=>{
          for(let i=0;i<3;i++){
            const X=169*i,bg=['#ded3b7','#20181d','#ebbf48'][i],fg=['#37242a','#f1ddae','#6b1e1e'][i]
            rect(X,0,170,h,bg);g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(X+5,6,158,326)
            ink(['WH A T ’ S  O N','CAFÉ WHA?','LIVE MUSIC'][i],X+84,34,146,'bold 24px Arial',fg)
            if(i===0){
              for(let j=0;j<4;j++){
                 const y=72+j*61
                 ink(['Late Show','Original Soul','Live Band','Under the City'][j],X+84,y,136,'bold 16px Georgia',fg)
                 for(let n=0;n<3;n++)rect(X+17,y+12+n*5,119+15*rng(),2,'#592a297e')
              }
            }else if(i===1){
              for(let j=0;j<4;j++)for(let k=0;k<3;k++){
                 const x=X+13+k*49,y=72+j*53
                 rect(x,y,44,49,['#813531','#36414c','#38191c','#a05732'][floor(rng()*4)])
                 dot(x+21,y+23,14,j%2?'#a15430':'#70624a');dot(x+21,y+23,7,'#221c1c')
                 rect(x+5,y+43,33,1,'#c38948')
              }
              ink('Greenwich Village',X+84,307,148,'italic 16px Georgia',fg)
            }else{
              ink('EVERY NIGHT',X+84,64,139,'bold 17px Georgia',fg)
              for(let i=0;i<35;i++)dot(X+18+rng()*130,82+rng()*199,rng()*6,'#ae6b2f')
              guitar(X+84,181,.32,.728)
              ink('SINCE 1959',X+84,307,143,'bold 20px Arial',fg)
            }
            grain(g,258,.174,i)
          }
       })
       region('music',(w,h)=>{
          rect(0,0,w,h,'#21172c')
          for(let i=0;i<28;i++){
             g.save();g.translate(128,115);g.rotate(i*pi/14)
             g.beginPath();g.moveTo(0,0);g.lineTo(0,-204);g.lineTo(19+rng()*21,-188)
             g.fillStyle=['#4a2e5c','#963c32','#d17e43','#5e4278'][i%4];g.fill();g.restore()
          }
          dot(128,120,91,'#221528');guitar(131,108,-.636,.71)
          ink('LIVE    ON    MACDOUGAL',128,224,211,'bold 15px Georgia','#ffe5bc')
          grain(g,254,.131,2)
       })
       region('blade',(w,h)=>{
          rect(0,0,w,h,'#1b1c22')
          g.lineWidth=3;g.strokeStyle='#d2c49f';g.strokeRect(6,7,209,244)
          for(let line=0;line<2;line++){
            const title=line?'WHA?':'CAFE'
            for(let i=0;i<4;i++){
              g.save();g.translate(34+i*51,79+line*104);g.rotate((i-1.5)*.118)
              ink(title[i],0,0,53,'900 92px Arial','#efdabe')
              const tint=g.createLinearGradient(0,-39,0,43)
              ;['#29569c','#efaa2a','#e3562a','#c52f21'].forEach((a,i)=>tint.addColorStop(i/3,a))
              ink(title[i],0,0,49,'900 86px Arial',tint)
              g.restore()
            }
          }
       })
    }
    function mosaic(){
       region('stone',(w,h)=>{
          // Random split marble and limestone in dark grout, recycled stone
          // in the long gangway between the booths and tiny stage.
          rect(0,0,w,h,'#27252b')
          const pts=[]
          for(let j=0;j<10;j++){
            pts[j]=[]
            for(let i=0;i<12;i++)pts[j].push([-28+i*54+rng()*37,-39+j*48+rng()*31])
          }
          for(let i=0;i<11;i++)for(let j=0;j<9;j++){
            const a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i+1],d=pts[j+1][i]
            for(let tri of rng()<.359?[[a,b,c,d]]:rng()<.5?[[a,b,c],[c,d,a]]:[[a,b,d],[b,c,d]]){
              const X=tri.reduce((sum,p)=>sum+p[0],0)/tri.length,Y=tri.reduce((sum,p)=>sum+p[1],0)/tri.length
              const t=.692+rng()*.217
              g.beginPath()
              tri.forEach(([x,y])=>g.lineTo(X+t*(x-X),Y+t*(y-Y)))
              g.fillStyle=['#4b453f','#574d49','#686257','#655145','#756c5e','#888477','#423e3e'][floor(rng()*7)]
              g.fill();g.lineWidth=2;g.strokeStyle='#2b2827';g.stroke()
            }
          }
          for(let u of [0,1]){g.save();g.translate(u*236,0);grain(g,319,.263,u);g.restore()}
       })
       region('table',(w,h)=>{
          rect(0,0,w,h,'#321b1a')
          for(let y=0;y<h;y++){
             rect(0,y,w,1,y%43?'#93504218':'#100e0d')
             rect(rng()*w,y,rng()*68,1,rng()<.5?'#c384522e':'#160e113b')
          }
          const gleam=g.createLinearGradient(0,0,w,0)
          for(let [x,c] of [[0,'#5e383012'],[.27,'#905b4f59'],[.36,'#fce8c660'],[.5,'#7c304827'],[.772,'#26326b62'],[1,'#170e0c55']])gleam.addColorStop(x,c)
          rect(0,0,w,h,gleam);grain(g,240,.172,2)
       })
       region('silk',(w,h)=>{
          for(let x=0;x<w;x++){
            const f=.72+.273*sin(.351*x)+.168*cos(.272*x)
            const r=36+41*Math.sin(x/27)**2,b=90+84*Math.cos(x/90)**2
            rect(x,0,1,h,'rgb('+r*f+','+(44*f)+','+b*f+')')
          }
          const shade=g.createLinearGradient(0,0,0,h)
          ;['#2b1049a5','#cfbdf72c','#ffaaef42','#5f357d69','#1a0a1fad'].forEach((c,i)=>shade.addColorStop(i/4,c))
          rect(0,0,w,h,shade)
       })
       map.needsUpdate=true
       const material=m.wha=new T.MeshBasicMaterial({map})
       material.name='Wha | stage and programme'
       material.onBeforeCompile=s=>{
          s.uniforms.whaTime=k.time||{value:0}
          s.fragmentShader='uniform float whaTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
             #include <map_fragment>
             if(vMapUv.x<.298 && vMapUv.y<.256){
                float beam=cos(whaTime*.54+vMapUv.x*21.);
                float edge=smoothstep(.04,.23,vMapUv.y);
                diffuseColor.rgb*=1.+vec3(.56,.32,-.22)*beam*edge;
             }
          `)
       }
    }
    phase(k,signs,bills,mosaic)
 }
 function whaExterior(w,h,side){
    const W=w*.5,trim=0x302929,brick=0x9e573e,purple=0x572633,iron=0x19181b
    function light(x,y,z){
       B(x,y,z,.071,.143,.063,iron)
       R(x,y,z,x,y+.071,z+.297,.017,iron,5)
       B(x,y+.045,z+.346,.127,.09,.19,iron,0,-.333)
       P(x,y-.011,z+.343,.093,.146,m.glow,0,H-.33)
       wash(x,y-.106,z+.397,.41,.387,0xf9be64)
    }
    function casework(x,y,z,w,h,id){
       B(x,y,z,w,h,.117,trim)
       B(x,y,z+.064,w-.066,h-.067,.021,black)
       whaBoard('bills',x,y,z+.086,w-.147,h-.138,id/3,0,(id+1)/3,1)
       P(x,y,z+.097,w-.069,h-.061,m.glass)
       light(x,y+h*.5+.131,z+.066)
    }
    function utilityDoor(x){
       B(x,1.321,.016,1.551,2.721,.103,trim)
       B(x,1.256,.094,1.336,2.49,.096,purple)
       for(let i=-5;i<=5;i++)B(x+i*.118,1.266,.143,.012,2.447,.019,0x39131b)
       B(x+.491,.943,.192,.042,.278,.084,bronze)
       B(x,1.611,.17,.439,.506,.033,iron)
       whaBoard('bills',x,1.611,.194,.37,.462,.005,0,.327,1)
       B(x,.06,.201,1.394,.124,.537,stone)
       light(x,2.742,.092)
    }
    if(side){
       B(0,h/2,-.17,w,h,.372,0x714634)
       crop(0,h*.5,.034,w-.041,h,m.brick,0,0,w/4.169,h/4.127,0x955834)
       B(0,.269,.041,w-.026,.536,.12,0x5a4032)
       B(0,.553,.043,w-.018,.081,.179,0x735c48)
       const edge=W-1.072
       B(edge,3.421,.135,1.942,1.556,.191,iron)
       whaBoard('blade',edge,3.414,.244,1.881,1.482)
       for(let x of [edge-.618,edge+.627])light(x,4.243,.158)
       casework(W-.638,1.499,.129,.994,1.672,2)
       casework(W-1.761,1.499,.127,1.091,1.672,0)
       B(W-2.434,1.896,.124,.073,3.803,.091,trim)
       B(W-5.578,1.773,.145,5.921,2.166,.183,iron)
       for(let i=0;i<4;i++){
          const x=W-3.422-i*1.441
          if(i%2)whaBoard('music',x,1.748,.267,1.382,1.976)
          else whaBoard(i?'house':'club',x,1.744,.273,1.381,i?1.942:.58)
          B(x-.711,1.774,.258,.046,2.055,.061,iron)
          light(x,2.947,.201)
       }
       utilityDoor(-W+2.313)
       for(let x of [-W+4.09,-W+8.221,W-9.167]){
          R(x,.061,.171,x,4.111,.171,.041,black,6)
          for(let y of [.441,1.835,3.27])B(x,y,.119,.137,.068,.181,trim)
       }
       B(-W+5.646,1.227,.119,1.905,1.446,.105,iron)
       for(let j=0;j<17;j++)B(-W+5.646,.667+.071*j,.184,1.782,.042,.066,0x474442,0,.29)
       for(let i=0;i<4;i++){
          const x=-W+9.556+i*2.55
          B(x,2.233,.105,1.417,1.51,.163,trim)
          grid(x,2.233,.196,1.288,1.382,m.sash,4+i,6,2)
          P(x,2.226,.268,1.36,1.468,m.bars)
          B(x,1.427,.131,1.599,.118,.413,0x947462)
       }
       return
    }
    B(-3.358,h*.5,-.062,.648,h,.139,0x54362c)
    B(-1.904,3.137,-.049,2.317,1.855,.152,trim)
    B(1.469,1.941,-.286,4.394,3.888,.477,0x633725)
    B(1.407,3.381,-.007,4.501,1.098,.184,brick)
    for(let x of [-3.455,-.681,3.532])post(x,3.076,.077,trim,true)
    for(let x of [-2.978,-.84])B(x,1.106,.036,.065,2.212,.228,0x531f34)
    B(-1.91,2.313,-.114,2.223,.209,.769,black)
    B(-1.941,2.46,.067,2.461,.051,.765,stone)
    B(-1.952,3.472,.559,3.258,1.974,1.209,iron)
    whaBoard('house',-1.948,3.47,1.179,3.184,1.923)
    G(-3.597,0,.416,-H,()=>{
       B(0,3.472,-.013,1.491,1.968,.111,iron)
       whaBoard('house',0,3.47,.057,1.452,1.908)
    })
    for(let j=0;j<2;j++)B(-2.91+j*1.88,2.476,.916,.377,.028,.132,m.glow)
    casework(-3.348,1.331,.167,.568,1.424,1)
    B(-.603,1.262,.098,.201,2.408,.163,trim)
    // The pocket theatre has its own marquee and paired aluminium doors,
    // immediately north of the much darker basement entrance.
    B(1.669,3.458,.309,3.954,.873,.844,trim)
    whaBoard('players',1.669,3.458,.745,3.856,.785)
    B(1.501,2.676,.132,3.332,.613,.253,iron)
    whaBoard('doorway',1.505,2.691,.271,3.024,.362)
    for(let s of S){
       const x=1.497+s*.617
       B(x,1.223,.011,1.209,2.359,.152,black)
       B(x,1.546,.075,1.142,1.471,.061,0x181819)
       P(x,1.535,.124,1.091,1.427,streetGlass())
       for(let t of S)B(x+t*.583,1.214,.139,.045,2.317,.054,steel)
       for(let y of [.179,1.023,2.331])B(x,y,.143,1.161,.091,.069,steel)
       B(x,1.011,.218,.801,.05,.062,iron)
       B(x+s*.269,1.681,.144,.327,.41,.027,cream)
       whaBoard('bills',x+s*.269,1.682,.164,.314,.396,0,0,.332,1)
       casework(1.477+s*1.671,1.392,.16,.634,1.72,s>0?2:0)
    }
    for(let y of [2.428,3.011])B(1.558,y,.185,3.807,.059,.143,steel)
    B(1.517,.05,.173,2.651,.111,.57,0x766255)
    B(.238,8.098,.363,5.778,.704,.556,0x232124)
    whaBoard('neon',.238,8.092,.652,5.691,.623)
    for(let x of [-2.013,-.45,1.117,2.455])R(x,7.794,.47,x,7.372,.053,.027,iron,5)
    for(let x of [-3.672,3.591]){
       R(x,2.851,.19,x,8.376,.19,.028,0x59473d,6)
       for(let y of [3.365,6.16,7.563])B(x,y,.099,.086,.044,.257,trim)
    }
 }
 function academic(w,h,key,id,side){
    const law=id===140,wilf=id===139,stoop=law||id===130,wide=law||wilf
    const f=law?cream:wilf?slate:brown,C=law?0xa45342:wilf?red:0xb4583d
    crop(0,h/2,.017,w,h,m.brick,0,0,w/4,h/4,C)
    const n=max(2,Math.round(w/(law?3.16:2.91))),u=w/n,X=wilf?w*.26:0
    let door=!(side&&w<19)||id===130
    for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*u
       if(door&&abs(x-X)<(wide?3.1:1.72))continue
       grid(x,h*.537,.081,min(u*.52,1.72),h*.557,m.sash,law||id===130?8:4,6,2)
       B(x,h*.254,.139,u*.617,.153,.316,stone)
       if(wide)B(x,h*.816,.137,u*.614,.191,.258,beige)
    }
    B(0,.311,.066,w,.641,.266,law?stone:limestone)
    if(!door)return
    const d=wide?3.35:2.329
    B(X,h*.482,.133,d,h*.97,.331,black)
    for(let s of S){
      grid(X+s*d*.205,h*.452,.307,d*.393,h*.812,m.display,14)
      B(X+s*.153,1.614,.38,.043,.568,.068,bronze)
      B(X+s*d*.516,h*.459,.281,d*.119,h*.932,.561,f)
    }
    B(X,h-.228,.368,d+.847,.448,.682,f)
    if(law){
       arch(X,h-.013,.329,d*.896,.789,.228,cream)
       B(X,h+.812,.283,d+.821,.204,.711,cream)
       for(let s of S)B(X+s*1.023,h+1.215,.333,2.411,.212,.722,cream,0,0,-.347*s)
    }
    if(wilf)B(X,h-.597,.839,d+4.713,.21,2.057,slate)
    text(key,X,h-.313,wilf?1.881:.726,d+.261,.428)
    if(law&&side&&w>24){
       // The park-facing facade meets the rising grade 0.65 m above
       // MacDougal. Keep the gate apron within the surveyed setback.
       B(0,.211,.687,w,1.028,1.403,0x7a7168)
       B(0,.707,.689,w,.094,1.395,limestone)
       for(const s of S){
          const x=s*2.274
          B(x,2.521,1.045,.729,3.611,.798,0x954730)
          crop(x,2.521,1.449,.72,3.58,m.brick,0,0,.182,.896,0x984033)
          for(const [y,h,d] of [[.86,.26,.847],[3.94,.116,.827],[4.22,.251,.947],[4.413,.113,.793]])B(x,y,1.055,d,h,d+.06,cream)
          B(x,2.224,1.488,.582,.834,.104,bronze)
          B(x,2.224,1.547,.54,.791,.023,ink)
          const badge=m.lawBadge??=new T.MeshBasicMaterial({map:k.tex(128,192,g=>{
             g.fillStyle='#211d1a';g.fillRect(0,0,128,192)
             g.fillStyle='#efca84';g.textAlign='center';g.font='24px Georgia'
             ;['New York','University','School','of Law'].forEach((word,j)=>g.fillText(word,64,43+j*34,116))
          })})
          crop(x,2.224,1.562,.501,.752,badge)
          cylinder(x,4.549,1.044,.196,.146,black,8)
          B(x,4.851,1.044,.288,.439,.288,m.glow)
          for(const u of S)for(const v of S)B(x+u*.156,4.854,1.044+v*.156,.038,.48,.038,iron)
          k.add(new T.ConeGeometry(.344,.223,4).rotateY(pi/4).translate(x,5.198,1.044),ink)
          cylinder(x,5.379,1.044,.044,.141,iron,6)
          const span=w*.5-2.63,X=s*(2.63+span*.5)
          crop(X,1.671,1.279,span,1.916,m.bars,0,0,span/1.927,1)
          for(const y of [.911,2.396])B(X,y,1.263,span,.053,.058,iron)
          for(let i=3.9;i<w*.5-.3;i+=2.53)B(s*i,1.702,1.262,.092,1.986,.093,iron)
       }
       for(let j=-15;j<=15;j++){
          const x=j*.124,h=3.35+.37*cos(x*.863)
          cylinder(x,.723+h*.5,1.342,.022,h,ink,5)
          cylinder(x,h+.675,1.342,.041,.054,bronze,6)
          if(j<15)R(x,h+.536,1.342,x+.124,3.886+.37*cos((x+.124)*.863),1.342,.042,ink,6)
       }
       for(let y of [1.041,1.496,3.641])B(0,y,1.341,3.882,.076,.065,ink)
       return
    }
    if(stoop){
       for(let j=0;j<5;j++)B(X,.079+j*.154,.253+(4-j)*.13,d+.278,.158,.527+(4-j)*.26,limestone)
       for(let t of S){
         const x=X+t*d*.48
         R(x,1.07,1.563,x,1.7,.127,.043,iron,5)
         for(let j=0;j<=4;j++)B(x,.68+j*.142,1.527-j*.315,.043,.991,.047,iron)
       }
    }
    if(wide&&!side)for(let t of S){
       const a=t<0?-w/2:X+d*.5+.441,c=t<0?X-d*.5-.441:w/2
       const mid=(a+c)/2
       B(mid,.311,1.362,c-a,.664,.269,slate)
       P(mid,1.104,1.371,c-a,1.041,m.bars)
       B(mid,1.594,1.368,c-a,.069,.071,iron)
       for(let j=a+.245;j<c-.341;j+=2.51)B(j,1.119,1.384,.112,1.212,.116,iron)
       const x=X+t*(d*.5+.781)
       B(x,2.126,.271,.591,.881,.159,bronze)
       B(x,2.126,.362,.55,.84,.041,ink)
       for(let j=0;j<5;j++)B(x,2.316-j*.097,.386,j%2?.271:.392,.026,.014,gold)
       const y=h+.62
       R(x,y+.131,.175,x,y+1.616,1.917,.038,steel,7)
       cylinder(x,y+1.616,1.917,.061,.139,gold,8)
       const flag=m.violet??=new T.MeshBasicMaterial({side:T.DoubleSide,map:k.tex(172,256,g=>{
          g.fillStyle='#632897';g.fillRect(0,0,172,256)
          g.textAlign='center';g.fillStyle='#f8eeff';g.font='bold 59px Arial';g.fillText('NYU',86,117,146)
          g.font='23px Georgia';g.fillText('School of Law',86,151,153)
       })})
       for(let j=0;j<6;j++){
          const pt=(v,q)=>[x+.117*sin(v*6.2)+q*.122,y+.416+v*1.128-q*1.729,.519+v*1.324]
          const a=j/6,c=(j+1)/6
          quad([pt(a,1),pt(c,1),pt(c,0),pt(a,0)],flag,a,0,c,1)
       }
       for(let j=a+.34;j<c-.28;j+=.58){
          const y=.74+r()*.281
          gem(j,y,.831,.375,.511,.411,r()>.47?0x475932:0x384b29)
          gem(j+.184,y+.281,.814,.28,.321,.309,r()>.47?0x65723e:0x576633)
       }
    }
 }
 // Shared small-detail vocabulary for the cafe, basement music room and terraces.
 function cylinder(x,y,z,radius,h,c,n=12){R(x,y-h*.5,z,x,y+h*.5,z,radius,c,n)}
 const facets=new T.Matrix4()
 function gem(x,y,z,w,h,d,c){
   k.add(m.facet??=new T.IcosahedronGeometry(1,0),c,facets.makeScale(w,h,d).setPosition(x,y,z))
 }
 function lamp(x,y,z,d=.324,c=m.glow){
   B(x,y+d/2,z,.024,d,.024,bronze)
   k.add(new T.CylinderGeometry(.102,.201,.194,12).translate(x,y-.077,z),c)
   cylinder(x,y-.199,z,.068,.079,c,8)
 }
 function chair(x,z,angle,col=iron){
   G(x,0,z,angle,()=>{
     B(0,.438,0,.397,.055,.391,col)
     for(let s of S){
       B(.166*s,.242,-.142,.036,.462,.036,col)
       B(.166*s,.44,.171,.039,.869,.041,col)
     }
     B(0,.811,.184,.381,.104,.045,col)
     B(0,.679,.184,.381,.062,.045,col)
   })
 }
 function table(x,z,angle=0,stools=true,shade=mahogany){
    G(x,0,z,angle,()=>{
       if(shade===mahogany)B(0,.751,0,.803,.063,.611,shade)
       else cylinder(0,.752,0,.352,.057,shade,10)
       B(0,.381,0,.081,.704,.078,ink)
       B(0,.055,0,.411,.073,.294,iron)
       wash(0,.016,0,2.03,1.073,0x060504,true)
       if(stools)for(let s of S)chair(s*.594,0,s*H,shade===mahogany?brown:iron)
       wash(-.148,.79,-.091,.468,.444,0xd88546,true)
       cylinder(.11,.801,.069,.103,.024,cream,7)
       cylinder(.11,.862,.069,.065,.099,chalk,7)
       cylinder(.11,.916,.069,.049,.011,mahogany,7)
       cylinder(-.148,.878,-.091,.052,.183,m.glow,6)
    })
 }
 function patron(x,z,yaw,role=null){
    const e=k.frame?.().elements
    if(!e||k.parent===k.scene)return
    const guests=k.parent.userData.diners??=[],server=role==='clerk'
    guests.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,Math.atan2(e[8],e[10])+yaw,
      e[13]+(server?.121:0),server?0:.4655,!server,0,true,role])
 }
 function seats(x,w,people){
    for(let j=0;j<2;j++){
       const X=x+(j-.5)*1.871
       table(X,1.028,.05*(j-1),true,green)
       if(people){
          const s=j?-1:1
          patron(X+.594*s,1.028,-s*H+.05*(j-1))
       }
    }
    for(let s of S){
       const X=x+s*w/2
       B(X,.248,1.157,.322,.476,.781,green)
       B(X,.491,1.157,.369,.073,.817,bottle)
       for(let j=0;j<11;j++)gem(X+.247*(r()-.5),.537+r()*.271,1.145+.744*(r()-.5),.121,.171,.128,j%3?0x364331:0x50713a)
    }
 }
 // Compact print plates for the stairwell and cellar. Each one has
 // a different image, stock colour, headline and overprinted lower bill.
 let printId=0,artIndex=2
 // Build a single tile of semi-transparent flecks once. Reuse the same
 // batch for all painted canvases, poster stock and exposed concrete.
 function grain(g,size,fade,i){
    if(!m.grain){
       const paper=document.createElement('canvas'),rand=k.rng(9136)
       paper.width=paper.height=256
       const brush=paper.getContext('2d',{willReadFrequently:true})
       for(let j=0;j<5600;j++){
          brush.fillStyle=j%2?'#fff3bd61':'#120c0b55'
          brush.fillRect(rand()*256,rand()*256,1+rand()*4,1+rand()*3)
       }
       m.grain=paper
    }
    g.save();g.translate(size*.5,size*.5);g.rotate((i%4)*H);g.globalAlpha=fade
    g.drawImage(m.grain,-size*.5,-size*.5,size,size);g.restore()
 }
 function flyers(){
    return m.bills??=new T.MeshBasicMaterial({map:k.tex(1024,512,g=>{
       for(let i=0;i<8;i++){
         const paper=['#382d31','#b95831','#dad6b8','#2d7270','#aa4137','#2b263a','#cc973a','#334561'][i]
         const light=['#efa34c','#d6caa1','#1d242b','#e9bf82','#e8ceaa','#ed8274','#2a2534','#e7d0a6'][i]
         const title=['SOUL','OPEN MIC','BLUE NOTE','FOLK','RHYTHM','NIGHT SHIFT','JAZZ TRIO','FUNK'][i]
         g.save();g.translate(i%4*256,floor(i/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip()
         g.fillStyle=paper;g.fillRect(0,0,256,256)
         const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,pi*2);g.fillStyle=c;g.fill()}
         g.save();g.translate(i%2?82:168,119);g.rotate((i-2)*.17)
         if(i%3===0){
            disk(0,0,97,'#201c20')
            for(let j=35;j<97;j+=6){
              g.strokeStyle='#fff5dc42';g.beginPath();g.arc(0,0,j,-1,.9);g.stroke();g.beginPath();g.arc(0,0,j,pi-1,pi+.9);g.stroke()
            }
            disk(0,0,31,light);disk(0,0,5,paper)
         }else if(i%3===1){
            g.fillStyle='#201c20';g.fillRect(-8,0,16,130)
            disk(0,-24,42,light);disk(0,17,42,light);g.fillRect(-42,-24,84,41)
            for(let n=-31;n<31;n+=11)for(let s of S){
              g.fillStyle='#251e1e';g.fillRect(s<0?-42:5,n,37,6)
            }
            g.fillStyle=light;g.fillRect(-18,58,36,11)
         }else{
            for(let n=0;n<4;n++){
               let x=(n-2)*49
               g.fillStyle=light;g.fillRect(x,-68,44,153)
               if(n!==2){g.fillStyle='#201c20';g.fillRect(x+34,-68,23,102)}
            }
         }
         g.restore()
         g.textAlign='center';g.font='900 49px Arial';g.lineWidth=6;g.strokeStyle=paper;g.fillStyle=light
         g.strokeText(title,128,52,232);g.fillText(title,128,52,232)
         g.fillStyle='#231c1b';g.fillRect(0,197,256,59);g.fillStyle='#efd9ab'
         g.font='bold 21px Georgia';g.fillText('CAFÉ  WHA?   •   LIVE',128,222,230)
         g.font='bold 14px Arial';g.fillText('1 1 5    M A C D O U G A L     S T',128,244,222)
         grain(g,256,.322,i)
         g.restore()
       }
    })})
 }
 function gallery(w,h,y,key){
    B(0,y,.069,w,h,.121,bronze)
    B(0,y,.132,w-.088,h-.081,.058,brown)
    B(0,y,.168,w-.147,h-.144,.036,cream)
    if(key)grid(0,y,.195,w-.211,h-.232,flyers(),printId++%8,4,2)
    else{
       const mat=m.portraits??=new T.MeshBasicMaterial({map:k.tex(768,384,g=>{
          const rand=k.rng(1941)
          for(let i=0;i<8;i++){
             g.save();g.translate(i%4*192,floor(i/4)*192)
             g.fillStyle='#3d2619';g.fillRect(0,0,192,192)
             const blob=(x,y,w,h,col)=>{
                g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()
             }
             g.beginPath();g.rect(0,0,192,192);g.clip()
             if(i===1||i===5){
                // Candlelit still life in the darker wall panels.
                const tone=g.createRadialGradient(72,87,4,100,84,121)
                tone.addColorStop(0,'#93683c');tone.addColorStop(1,'#1d1411')
                g.fillStyle=tone;g.fillRect(0,0,192,192)
                g.fillStyle='#6a3f26';g.fillRect(0,139,192,53)
                blob(89,156,74,11,'#2c2019');blob(123,103,33,48,'#1c241c')
                blob(122,110,29,44,'#44402a');blob(109,91,12,26,'#8f6c39')
                g.fillStyle='#302818';g.fillRect(113,16,21,56);g.fillStyle='#b58947';g.fillRect(116,21,3,41)
                blob(123,17,15,6,'#a7783f');blob(124,16,12,3,'#281e18')
                for(let j=0;j<7;j++){
                   let x=22+j*23,y=136+18*sin(2*j)
                   blob(x,y,21,16,'#402715');blob(x-4,y-3,15,13,j%2?'#9c3825':'#b8782b')
                   blob(x-7,y-8,9,7,j%2?'#bf6432':'#d9ac57');blob(x-9,y-10,4,2,'#efd394')
                }
                for(let j=0;j<57;j++){
                   const x=47+rand()*49,y=94+rand()*42
                   blob(x,y,7,7,'#33321a');blob(x-1,y-2,5,4,'#747031');blob(x-2,y-3,2,2,'#c4aa59')
                }
             }else{
                g.fillStyle=['#ba9872','#af9878','#918b81','#545d65'][i%4];g.fillRect(0,0,192,112)
                blob(63+14*i,46,21,21,'#ebcc94')
                for(let j=0;j<11;j++)blob(rand()*192,103+rand()*32,43,29,j%2?'#3a4334':'#414c37')
                if(i<4){
                  for(let j=0;j<4;j++)blob(rand()*192,55+rand()*94,15,49,'#222e23')
                }else{
                  for(let j=0;j<15;j++){
                     const x=j*14,h=14+rand()*59
                     g.fillStyle=['#7d573b','#645244','#87593c'][j%3];g.fillRect(x,144-h,14,h)
                     for(let y=148-h;y<130;y+=10){
                        g.fillStyle=rand()<.4?'#c39958':'#3c3329'
                        g.fillRect(x+4,y,4,5)
                     }
                  }
                  blob(93,177,191,35,'#475246')
                  for(let j=0;j<117;j++)blob(rand()*192,145+rand()*46,14,1,'#d2ba844d')
                }
             }
             const wash=g.createRadialGradient(77,72,11,91,89,143)
             wash.addColorStop(0,'#eda55319');wash.addColorStop(.56,'#391a0736');wash.addColorStop(1,'#1a0d08cf')
             g.fillStyle=wash;g.fillRect(0,0,192,192)
             grain(g,192,.417,i)
             g.restore()
          }
       })})
       grid(0,y,.201,w-.208,h-.204,mat,artIndex++%8,4,2)
    }
 }
 // MacDougal at 119. The painted-tin and plaster rooms share a sheet with
 // the green windbreaks, domed entrance, pastry shop and table settings.
 // Reflected brick, sash and sky track the eye on the east-facing storefront
 // glazing. Project onto an approximate opposite frontage one street away.
 // Only the exterior face receives the projected street, leaving an open
 // sightline from the interior seats.
 function streetGlass(){
    if(m.shopfront)return m.shopfront
    if(!k.frame)return m.glass
    const frame=k.frame().elements
    const center=new T.Vector3(frame[12],frame[13],frame[14])
    const along=new T.Vector3(frame[0],0,frame[2]),normal=new T.Vector3(frame[8],0,frame[10])
    const glass=m.shopfront=new T.MeshBasicMaterial({map:m.sash.map,transparent:true,depthWrite:false,side:T.DoubleSide})
    glass.name='MacDougal | opposite row reflection'
    glass.onBeforeCompile=s=>{
       s.uniforms.glassCenter={value:center};s.uniforms.glassAlong={value:along};s.uniforms.glassNormal={value:normal}
       const vars='uniform vec3 glassCenter,glassAlong,glassNormal; varying vec3 pane;\n'
       s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          pane=position;
       `)
       s.fragmentShader=vars+s.fragmentShader.replace('#include <map_fragment>',`
          vec3 ray=normalize(cameraPosition-pane);
          float face=dot(glassNormal,ray);
          vec3 p=pane-glassCenter;
          vec2 q=vec2(dot(p,glassAlong),p.y)-14.72*vec2(dot(ray,glassAlong),ray.y)/max(.064,face);
          float sig=1.-max(0.,face);
          vec2 u=fract((q+vec2(1.12,1.28))/vec2(2.72,3.56))-.5;
          vec2 wind=clamp(.5+u*vec2(2.03,1.58),.0,1.);
          vec3 sash=texture2D(map,(wind+vec2(2.,0.))/vec2(6.,2.)).rgb;
          vec2 d=abs(u)*vec2(4.06,3.16);
          vec3 brick=mix(vec3(.315,.128,.082),vec3(.278,.113,.094),step(.3,fract(q.x*.096)));
          vec3 facade=mix(sash*.59+.029,brick,smoothstep(.934,1.024,max(d.x,d.y)));
          if(q.y<.49)facade=vec3(.162,.157,.142);
          if(q.y>18.5)facade=vec3(.464,.587,.707);
          if(q.y<0.)facade=vec3(.083,.085,.093);
          float visibility=.137+sig*sig*.247;
          diffuseColor=face>0.?vec4(facade+vec3(.014,.019,.024),visibility):vec4(.083,.138,.154,.054);
       `)
    }
    return glass
 }
 // MacDougal at 119. The painted-tin and plaster rooms share a sheet with
 // the green windbreaks, domed entrance, pastry shop and table settings.
 function reggio(w,h){
    const d=1.297,W=w*.5,spruce=0x155833,leaf=0x19743a,light=0x34834b,slat=0x34201a,
      dark=0x1a1412,brass=0xbb8448,biscuit=0xe1ccb1,glaze=0xeedec2
    const atlas={
      band:[2,1,1020,138],awning:[2,144,741,84],year:[747,144,275,84],
      canvas:[2,236,486,210],menu:[496,236,168,210],light:[672,236,348,210],
      tile:[2,456,252,252],square:[258,456,252,252],marble:[514,456,252,252],floor:[770,456,252,252],
      wall:[2,720,508,300],shelf:[514,720,252,300],nickel:[770,720,126,300],
      dial:[904,720,116,116],slip:[904,850,116,170]
    }
    function dress(g,which,f){
      const [x,y,w,h]=atlas[which]
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();f(g,w,h)
      g.restore()
    }
    const gradient=(g,w,h,colors)=>{
      const v=g.createLinearGradient(0,0,w,h)
      colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
      return v
    }
    function outside(g){
      const r=k.rng(1927)
      for(const key of ['band','awning','year','canvas','menu'])dress(g,key,(g,w,h)=>{
         const valance=key==='band',rail=key==='canvas',board=key==='menu'
         g.fillStyle=board?'#262120':gradient(g,0,h,rail?['#0a3425','#205039','#163c2f']:
            ['#10332e','#174342','#194541','#1d4945','#1b403e','#113a37'])
         g.fillRect(0,0,w,h)
         for(let i=0;i<w;i++){
           g.fillStyle=i%2?'#2d111010':'#bcdaa606'
           g.fillRect(i,0,.71,h)
           if(i%17===4){
              const y=r()*h
              g.fillStyle='#05111418'
              g.beginPath();g.moveTo(i,y);g.lineTo(i+r()*5,h);g.lineTo(i-2,h);g.fill()
           }
         }
         if(valance){
            g.fillStyle=gradient(g,w,0,['#0408093c','#ffd88d10','#f7fdff0b','#0c231a37'])
            g.fillRect(0,0,w,h)
         }
         g.fillStyle='#e4dcc1'
         g.font='bold 48px Arial';g.textAlign='center'
         function type(t,x,y,len){
            g.fillStyle='#0c1412aa';g.fillText(t,x+2,y+4,len)
            g.fillStyle='#fcf2dc';g.fillText(t,x,y,len)
         }
         if(valance){
           for(let x of [165,855]){type('CAFFE',x,61,219);type('REGGIO',x,115,224)}
           type('ORIGINAL',510,61,331);type('CAPPUCCINO',510,115,360)
         }else if(rail){
           g.strokeStyle='#c8dfaa59';g.lineWidth=2;g.strokeRect(7,7,w-14,h-14)
           g.font='italic bold 78px Georgia'
           type('Caffè',151,86,197);type('Reggio',124,154,219)
           g.font='italic 36px Georgia';type('Original',353,86,174);type('Cappuccino',353,124,204)
           g.font='bold 14px Georgia';type('S I N C E   1 9 2 7',362,152,152)
           g.strokeStyle='#eadbba';g.beginPath();g.moveTo(57,163);g.bezierCurveTo(163,136,178,214,211,178);g.stroke()
         }else if(board){
           g.font='italic bold 25px Georgia';type('Caffè Reggio',84,28,149)
           g.font='15px Georgia'
           ;['Cappuccino','Espresso • Latte','Cioccolata','Cannoli','Fresh pastries','Tiramisù'].forEach((t,i)=>{
              g.fillStyle=i%2?'#edd594':'#eeeece';g.fillText(t,84,62+24*i,151)
           })
           g.strokeStyle='#dec6a1';g.strokeRect(4,4,w-8,h-8)
           g.fillStyle='#e0866d';g.fillRect(21,36,125,2)
         }else type(key==='year'?'SINCE 1927':'CAFFE REGGIO    •    ORIGINAL CAPPUCCINO',w/2,59,w-24)
         for(let v of [1,h-4]){g.fillStyle='#b5c9bc66';g.fillRect(0,v,w,2)}
      })
      dress(g,'light',(g,w,h)=>{
        g.fillStyle='#111317';g.fillRect(0,0,w,h)
        function prism(x,y,r,a,c){
           g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-a);g.lineTo(x+r,y);g.lineTo(x,y+a);g.closePath()
           g.fillStyle=c;g.fill();g.stroke()
        }
        g.lineWidth=3;g.strokeStyle='#17171b'
        for(let j=-1;j<6;j++)for(let i=0;i<8;i++){
           prism(45*i+(j%2)*22.5,39*j,22.5,39,['#56a093','#8ab49e','#729090','#346c70'][floor(r()*4)])
        }
        for(let s of S){
           g.save();g.translate(w/2,h/2);g.scale(s,1)
           for(let t of S){
             g.save();g.scale(1,t)
             g.beginPath();g.moveTo(4,0);g.bezierCurveTo(67,23,33,95,92,55);g.bezierCurveTo(112,38,90,12,63,44)
             g.bezierCurveTo(68,-6,135,11,112,63);g.bezierCurveTo(93,101,53,93,28,57);g.closePath()
             g.lineWidth=5;g.fillStyle='#23413e';g.fill();g.stroke();g.restore()
           }
           prism(138,0,21,34,'#b63516');prism(50,0,16,18,'#809d42');g.restore()
        }
        prism(174,105,22,38,'#e05a1e')
        g.lineWidth=8;g.strokeRect(4,4,w-8,h-8)
      })
    }
    function ceilingAndFloor(g){
      const rng=k.rng(119)
      for(let key of ['square','tile'])dress(g,key,(g,w,h)=>{
         const leaf=key==='tile'
         g.fillStyle=gradient(g,w,h,leaf?['#bd9e70','#c2a477','#a88e65']:['#b89e80','#c9b599','#99866d'])
         g.fillRect(0,0,w,h)
         for(let i=0;i<4;i++){
           g.save();g.translate(i%2*126,floor(i/2)*126)
           g.lineWidth=2
           for(let j of [2,7,10,leaf?27:19]){
             g.strokeStyle='#53402b99';g.strokeRect(j,j,125-2*j,125-2*j)
             g.strokeStyle='#ffecd8a9';g.strokeRect(j+2,j+2,125-2*j,125-2*j)
           }
           if(leaf){
             g.translate(63,63)
             for(let n=0;n<8;n++){
               g.rotate(pi/4)
               for(let q of S){
                 g.beginPath();g.ellipse(2*q,22+2*q,6,17,-.2,0,pi*2)
                 g.strokeStyle=q<0?'#78613e':'#ecd4a0';g.stroke()
               }
               if(n%2===0){
                 g.fillStyle='#ead1a3';g.beginPath();g.arc(0,47,5,0,pi*2);g.fill()
                 g.fillStyle='#83633a';g.beginPath();g.arc(-1,45,4,0,pi*2);g.fill()
               }
             }
           }
           g.restore()
         }
         grain(g,252,.099,leaf?2:1)
      })
      dress(g,'floor',(g,w,h)=>{
         g.fillStyle='#211b19';g.fillRect(0,0,w,h)
         for(let i=0;i<9;i++){
           const x=i%3*84,y=floor(i/3)*84
           g.fillStyle='#827564';g.fillRect(x+1,y+1,83,83)
           g.fillStyle=gradient(g,84,84,['#524d48',['#494440','#393330','#4a4640'][floor(rng()*3)]])
           g.fillRect(x+2,y+2,81,81)
         }
         grain(g,w,.112,0);grain(g,w,.084,2)
         for(let i=0;i<299;i++){
           const x=rng()*w,y=rng()*h
           g.fillStyle=i%2?'#ede4ce0b':'#1313120c';g.fillRect(x,y,1+rng()*15,rng()*4)
         }
      })
      dress(g,'marble',(g,w,h)=>{
         g.fillStyle='#dbd1bd';g.fillRect(0,0,w,h)
         for(let i=0;i<49;i++){
           let x=-2,y=rng()*386-65
           g.beginPath();g.moveTo(x,y)
           for(;x<w;x+=5)g.lineTo(x,y+=rng()*11-7)
           g.strokeStyle=i%2?'#fbf5e732':'#60585224';g.lineWidth=rng()*3;g.stroke()
         }
         grain(g,w,.105,0);grain(g,w,.101,3)
      })
    }
    function plasterAndMetal(g){
      const rng=k.rng(1902)
      dress(g,'wall',(g,w,h)=>{
         g.fillStyle=gradient(g,0,h,['#472319','#84402a','#945232','#98543a','#703321','#50221b'])
         g.fillRect(0,0,w,h)
         for(let i=0;i<370;i++){
            g.save();g.translate(rng()*w,rng()*h);g.rotate(rng()*pi*.32)
            g.fillStyle=i%2?'#e8a0640c':'#180c0c0c'
            g.fillRect(0,0,4+rng()*52,4+rng()*23);g.restore()
         }
         for(let j=0;j<2;j++){g.save();g.translate(j*250,0);grain(g,300,.098,j);g.restore()}
         g.lineWidth=.84
         for(let i=0;i<11;i++){
           let x=rng()*w,y=rng()*h
           g.beginPath();g.moveTo(x,y)
           for(let j=0;j<12;j++)g.lineTo(x+=rng()*6-2.9,y+=rng()*9-2)
           g.strokeStyle='#4b261945';g.stroke()
         }
      })
      dress(g,'shelf',(g,w,h)=>{
         g.fillStyle='#181312';g.fillRect(0,0,w,h)
         for(let row=0;row<4;row++){
           for(let i=0;i<11;i++){
             const x=i*23+2,y=74*row+68,height=21+rng()*27
             g.fillStyle=['#56281a','#251714','#1c211c','#65534b','#423d31'][floor(5*rng())]
             g.fillRect(x,y-height,18,height)
             g.fillRect(x+5,y-height-10,7,11)
             g.fillStyle='#e6cea0';g.fillRect(x+5,y-height-11,7,4)
             g.fillStyle=['#eee0c1','#a75939','#a58959','#78745f'][floor(4*rng())]
             g.fillRect(x+1,y-height*.65,15,height*.39)
             g.fillStyle='#301816ad';g.fillRect(x+4,y-height*.51,9,2)
             g.fillStyle='#f3dbae66';g.fillRect(x+2,y-height,2,height-5)
           }
           g.fillStyle='#66432d';g.fillRect(0,74*row+69,w,6)
           g.fillStyle='#b57d52';g.fillRect(0,74*row+69,w,2)
         }
      })
      dress(g,'nickel',(g,w,h)=>{
         g.fillStyle=gradient(g,w,0,['#382921','#e2d2ba','#7e746e','#615143','#9a8d7f','#fff7e4',
          '#a38d79','#5b4838','#836e57','#cfbb9a','#33271f','#af9a84','#352923'])
         g.fillRect(0,0,w,h)
         for(let i=0;i<500;i++){
           g.fillStyle=i%2?'#fff7e308':'#190c0c0b'
           g.fillRect(rng()*w,rng()*h,rng()*44+8,1)
         }
         g.fillStyle=gradient(g,0,h,['#2b130d6a','#fff7db4a','#fafff875','#fcc79a4a','#2c201887','#24130d84','#fff7c42b','#100c0b90'])
         g.fillRect(0,0,w,h)
         g.fillStyle='#2520169c';g.fillRect(0,145,w,5)
         g.fillStyle='#f4e0c990';g.fillRect(0,150,w,2)
      })
      dress(g,'dial',(g,w,h)=>{
         g.translate(58,58);g.fillStyle='#eddbab';g.fillRect(-58,-58,w,h)
         g.fillStyle='#2a1d19';g.font='bold 16px Georgia';g.textAlign='center'
         for(let i=0;i<60;i++){
           g.fillRect(-1,-54,1.7,i%5?3:6)
           if(i%5===0)g.fillText(i?String(i/5):'12',0,-32)
           g.rotate(pi/30)
         }
         for(let a of [.58,-1.05]){g.save();g.rotate(a);g.fillRect(-2,-(a>0?41:33),4,49);g.restore()}
         g.fillStyle='#90561f';g.beginPath();g.arc(0,0,5,0,pi*2);g.fill()
      })
      dress(g,'slip',(g,w,h)=>{
        g.fillStyle='#ed914a';g.fillRect(0,0,w,h)
        g.font='italic bold 23px Georgia';g.fillStyle='#612310';g.textAlign='center'
        g.fillText('Caffè',58,33,93);g.fillText('Reggio',58,53,93)
        g.font='bold 13px Georgia'
        ;['Menu','Cappuccino','Espresso','Dolci','Cannoli'].forEach((label,i)=>g.fillText(label,58,81+i*17,98))
        g.strokeStyle='#a35123';g.strokeRect(4,4,w-8,h-8)
      })
    }
    // The oils are period stand-ins from the Met Open Access sheet already
    // used uptown. Keep the smaller copy local to this block and paint a
    // dark undercoat before the optional asynchronous source has decoded.
    const pictures={
      aristotle:[13,4,357,376],self:[421,4,310,376],flora:[787,4,345,376],maid:[1180,4,328,376],
      young:[408,388,336,376],lute:[1180,388,328,376],pareja:[29,772,325,376],
      socrates:[772,835,376,250],venice:[1156,844,376,232],baker:[4,1197,376,293],
      chess:[388,1186,376,316],esther:[1156,1200,376,288]
    }
    function oils(){
       if(m.oils)return
       let c
       const map=k.tex(768,768,g=>{c=g;g.fillStyle='#2f1a13';g.fillRect(0,0,768,768)})
       m.oils=new T.MeshBasicMaterial({map,color:0xffe2c8})
       if(typeof Image==='undefined')return
       const picture=new Image()
       picture.decoding='async'
       picture.onload=()=>{c.drawImage(picture,0,0,768,768);map.needsUpdate=true}
       picture.src='./data/met-art.webp'
    }
    function uv(key,u=0,v=0,U=1,V=1){
       const [x,y,w,h]=atlas[key]
       return [(x+.94+(w-1.88)*u)/1024,1-(y+h-.94-(h-1.88)*v)/1024,
         (x+.94+(w-1.88)*U)/1024,1-(y+h-.94-(h-1.88)*V)/1024]
    }
    function print(x,y,z,w,h,key){crop(x,y,z,w,h,m.reggio,...uv(key))}
    function textile(p,key,u,v,U,V){quad(p,m.reggio,...uv(key,u,v,U,V))}
    function framed(x,y,z,name,h,sketch=false){
       const [u,v,W,H]=pictures[name],w=h*W/H,edge=sketch?.05:.079
       B(x,y,z+.028,w+edge*2.5,h+edge*2.5,.056,slat)
       B(x,y,z+.049,w+edge*2.1,h+edge*2.1,.047,sketch?biscuit:0x6e452c)
       for(let s of S){
          B(x,y+s*(h+edge*1.6)/2,z+.081,w+edge*2.29,.021,.034,brass)
          B(x+s*(w+edge*1.6)/2,y,z+.079,.02,h+edge*1.66,.029,brass)
          if(sketch)continue
          B(x,y+s*(h+.032)/2,z+.094,w+.081,.018,.016,0xe1bc79)
          B(x+s*(w+.037)/2,y,z+.091,.019,h+.018,.016,0xd2aa66)
          for(let t of S)gem(x+s*(w+edge*1.5)/2,y+t*(h+edge*1.5)/2,z+.113,.046,.046,.033,brass)
       }
       crop(x,y,z+.079,w,h,m.oils,(u+2)/1536,1-(v+H-2)/1536,(u+W-2)/1536,1-(v+2)/1536)
       if(!sketch){
          const len=min(.419,w*.57)
          B(x,y+h*.5+.104,z+.127,.024,.029,.24,bronze)
          B(x,y+h*.5+.117,z+.246,len,.046,.067,bronze)
          P(x,y+h*.5+.086,z+.245,len-.035,.047,m.glow,0,H)
          wash(x,y+h*.38,z+.154,w*.94,h*.54,0xa85e2e)
       }
    }
    function line(points,r,c,n=4){
      for(let i=1;i<points.length;i++)R(...points[i-1],...points[i],r,c,n)
    }
    // A folded tube in the local XY plane. Shared sections and open ends
    // keep the fine bentwood, bent wire and leaf scrolls inexpensive.
    function loop(points,z,r,c){
       const p=[],ix=[]
       for(let j=0;j<points.length;j++){
          const [x,y]=points[j],a=points[j?j-1:j],b=points[j+1]||points[j]
          const h=r/hypot(b[0]-a[0],b[1]-a[1]),l=(a[1]-b[1])*h,d=(b[0]-a[0])*h
          p.push(x+l,y+d,z,x,y,z+r,x-l,y-d,z,x,y,z-r)
          if(j===0)continue
          for(let i=0;i<4;i++){
            const f=j*4+i,g=j*4+(i+1)%4
            ix.push(f-4,g-4,f,g-4,g,f)
          }
       }
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix)
       k.add(geo,c)
    }
    function faceRing(x,y,z,r,c,points=12){
      R(x,y,z,x,y,z+.026,r,c,points)
    }
    function tile(x,y,z,w,d,key,down=false){
       const t=down?-1:1
       textile([[x-w/2,y,z+t*d/2],[x+w/2,y,z+t*d/2],[x+w/2,y,z-t*d/2],[x-w/2,y,z-t*d/2]],key)
    }
    function awnings(){
       // Six sewn gores over a bowed metal leading hoop. Carry the three
       // legends around the valance rather than placing a slab across it.
       const point=(a,e)=>[d+.833*sin(a)*cos(e),2.693+.799*sin(e),.236+.821*cos(a)*cos(e)]
       const base=(a,y)=>[d+.831*sin(a),y,.236+.819*cos(a)]
       const sea=0x194a48
       for(let j=0;j<36;j++){
          const a=j*pi/36-H,b=(j+1)*pi/36-H
          for(let i=0;i<7;i++){
             const lo=i*H/7,hi=(i+1)*H/7
             const shade=[0x19403f,0x214e4e,0x204e50,0x1b4850,0x225454,0x1e504b][floor(j/6)]
             quad([point(a,lo),point(b,lo),point(b,hi),point(a,hi)],shade)
             if(!(j%6))R(...point(a,lo),...point(a,hi),.008,0x335e58,3)
          }
          textile([base(a,2.382),base(b,2.382),base(b,2.692),base(a,2.692)],'band',j/36,0,(j+1)/36,1)
          if(!(j%2)){
            const c=b+pi/36
            for(let y of [2.381,2.697])R(...base(a,y),...base(c,y),.008,y>2.5?0xc3bda1:0x637767,4)
            const low=t=>base(a+t*pi/18,2.367-.057*sin(t*pi))
            for(let i=0;i<4;i++){
               const u=i/4,v=(i+1)/4
               quad([low(u),low(v),base(a+v*pi/18,2.383),base(a+u*pi/18,2.383)],sea)
               R(...low(u),...low(v),.004,0xbdb690,3)
            }
            quad([[d+.831*sin(a),2.414,.238],[d+.831*sin(c),2.414,.238],base(c,2.387),base(a,2.387)],0x0a2321)
          }
       }
       for(let [x,w,key] of [[-1.359,3.62,'awning'],[2.759,.956,'year']]){
          B(x,3.193,.521,w,.045,.644,sea,0,.193)
          B(x,2.994,.806,w,.281,.033,sea)
          print(x,2.993,.833,w-.017,.257,key)
          const n=Math.round(w/.151)
          for(let i=0;i<n;i++)for(let j=0;j<4;j++){
            const p=t=>[x-w*.5+(i+t)*w/n,2.845-.052*sin(pi*t),.821]
            const a=p(j/4),b=p((j+1)/4)
            quad([a,b,[b[0],2.855,.821],[a[0],2.855,.821]],sea)
          }
          for(let s of S){
             const u=x+s*(w/2-.062)
             R(u,2.521,.206,u,3.078,.792,.014,bronze,4)
          }
       }
    }
    function front(){
       B(0,h-.245,-.144,w,.489,.614,spruce)
       B(0,3.484,.163,w,.242,.263,leaf)
       B(0,3.633,.191,w,.083,.436,spruce)
       B(0,3.339,.151,w,.081,.337,light)
       for(let [x,width] of [[-1.341,3.758],[2.703,1.111]]){
          B(x,.392,-.047,width,.799,.286,spruce)
          B(x,3.034,-.061,width,.731,.329,spruce)
          B(x,.816,.061,width,.116,.324,leaf)
       }
       for(let x of [-W+.089,-2.012,-.771,.511,2.083,W-.104]){
          post(x,3.324,.041,leaf,true)
          B(x,1.753,.194,.051,2.309,.044,spruce)
          for(let y of [.752,.876,2.632,2.691,3.163])B(x,y,.123,.218,.042,.254,light)
       }
       for(let [x,l] of [[-2.603,1.104],[-1.391,1.125],[-.121,1.151],[2.62,.963]]){
          P(x,1.751,-.051,l+.114,1.865,streetGlass())
          B(x,.431,.111,l-.032,.467,.045,leaf)
          B(x,.426,.139,l-.13,.383,.03,spruce)
          B(x,.421,.156,l-.164,.332,.025,leaf)
          B(x,.884,.106,l+.043,.044,.314,bronze)
          B(x,2.614,-.039,l+.043,.11,.221,spruce)
          B(x,2.64,.111,l-.012,.042,.104,leaf)
          // Pleated half curtains on rings behind the windows.
          R(x-l*.53,1.128,-.204,x+l*.53,1.128,-.204,.012,brass,5)
          for(let j=0;j<22;j++){
             const p=i=>[x+l*(i/22-.5),1.105-.032*sin(i*pi/22),-.194+(i%2?.029:0)]
             const a=p(j),b=p(j+1),aa=[a[0],.783,a[2]],bb=[b[0],.783,b[2]]
             quad([aa,bb,b,a],j%2?0x481b20:0x62202b)
             quad([bb,aa,a,b],j%2?0x531821:0x6d1824)
             if(j%4===0)B(a[0],1.112,-.201,.016,.069,.037,brass)
          }
       }
       B(d,2.627,.019,1.591,.113,.238,leaf)
       B(d,.041,.118,1.534,.082,.771,stone)
       print(d,2.989,.034,1.448,.666,'light')
       G(d,0,-.031,pi,()=>print(0,2.989,0,1.448,.666,'light'))
       G(1.938,0,-.642,-H,()=>{
          for(let s of S){
             B(s*.516,1.318,0,.101,2.431,.076,leaf)
             B(s*.439,1.546,0,.036,1.722,.082,brass)
          }
          B(0,.386,0,1.107,.592,.093,leaf)
          B(0,2.454,0,1.107,.128,.092,leaf)
          B(0,.678,0,.884,.033,.081,brass)
          B(0,2.386,0,.884,.03,.081,brass)
          P(0,1.54,.013,.854,1.723,m.glass)
          for(let s of S){
             for(let j of S){
               B(j*.223,.397,s*.043,.343,.442,.025,brass)
               B(j*.223,.397,s*.057,.311,.399,.011,spruce)
             }
             B(-.513,1.287,s*.049,.078,.218,.027,brass)
             R(-.509,.807,s*.13,-.509,1.152,s*.13,.023,brass,8)
             for(let y of [.808,1.149])R(-.509,y,s*.048,-.509,y,s*.14,.024,bronze,6)
          }
       })
       for(let s of S)R(d+s*.697,2.112,.166,d+s*.697,2.522,.723,.025,bronze,5)
       awnings()
    }
    function patio(){
       for(let i=0;i<2;i++){
          const x=-2.221+i*1.872
          marbleTable(x,1.012,0,0,i,true)
          const s=i?-1:1
          patron(x+s*.594,1.012,-s*H)
       }
       for(let i=0;i<3;i++){
          const x=-3.182+i*1.872
          cylinder(x,.406,1.531,.018,.778,leaf,6)
          cylinder(x,.795,1.531,.033,.031,brass,8)
          B(x,.026,1.531,.091,.029,.303,leaf)
          if(i===2)continue
          const X=x+.936
          for(let y of [.126,.728])B(X,y,1.532,1.847,.029,.027,leaf)
          print(X,.427,1.539,1.817,.58,'canvas')
          G(X,0,1.522,pi,()=>print(0,.427,0,1.817,.58,'canvas'))
          for(let s of S){
             const u=X+.889*s
             for(let y of [.177,.658])faceRing(u,y,1.54,.014,brass,6)
             for(let i=0;i<3;i++){
                const dx=.289*i
                loop([[.04,.728],[.091,.787],[.159,.808],[.214,.786],[.208,.756],[.184,.752]].map(([x,y])=>[X+s*(dx+x),y]),1.529,.009,light)
             }
          }
       }
       G(2.644,0,.807,-.163,()=>{
          for(let s of S){
             B(0,.559,s*.156,.576,.961,.041,brown,0,-s*.254)
             for(let t of S)B(t*.294,.519,s*.171,.048,1.063,.056,0xc49867,0,-s*.254)
          }
          B(0,1.028,.009,.618,.041,.094,0xbd8754)
          textile([[-.274,.125,.314],[.274,.125,.314],[.274,1.004,.084],[-.274,1.004,.084]],'menu')
          wash(0,.023,.159,1.162,.914,0x1e140d,true)
       })
    }
    function bentwood(x,s){
       G(x,0,0,s*H,()=>{
         const mahogany=0x281d19
         cylinder(0,.422,0,.2,.036,mahogany,14)
         cylinder(0,.448,0,.186,.037,0x772833,14)
         for(let t of S){
           R(t*.142,.019,-.177,t*.109,.431,-.13,.014,mahogany,5)
           R(t*.151,.024,.187,t*.123,.443,.139,.014,mahogany,5)
           R(t*.116,.19,-.142,t*.127,.19,.157,.009,mahogany,4)
           const crest=[[.122,.426],[.161,.625],[.202,.767],[.192,.841],[.138,.882],
             [.084,.879],[.046,.841],[.061,.794],[.099,.795],[.103,.822]]
           loop(crest.map(([x,y])=>[x*t,y]),.163,.012,mahogany)
           loop([[0,.49],[.031*t,.661],[.097*t,.724],[.144*t,.681],[.097*t,.62]],.166,.008,mahogany)
         }
         R(-.115,.224,-.011,.115,.224,-.011,.009,mahogany,4)
       })
    }
    function cup(x,y,z,a=0){
       G(x,y,z,a,()=>{
          cylinder(0,.011,0,.092,.017,biscuit,12)
          cylinder(0,.018,0,.082,.012,glaze,12)
          k.add(new T.CylinderGeometry(.059,.037,.073,12).translate(0,.061,0),glaze)
          cylinder(0,.081,0,.056,.009,green,12)
          cylinder(0,.099,0,.051,.005,0x884419,12)
          cylinder(0,.102,0,.038,.002,0xbd8041,12)
          gem(-.006,.104,.008,.021,.002,.011,0xecc188)
          loop([[.053,.082],[.074,.083],[.083,.072],[.079,.056],[.043,.043]],0,.007,glaze)
          B(-.068,.025,.033,.008,.005,.101,steel,-.197)
          gem(-.076,.027,-.025,.013,.005,.022,steel)
       })
    }
    function marbleTable(x,z,y,a,index,outside=false){
       G(x,y,z,a,()=>{
          const base=0x2f2420
          cylinder(0,.372,0,.056,.698,base,8)
          for(let [y,r] of [[.09,.081],[.179,.077],[.583,.074],[.664,.095]])cylinder(0,y,0,r,.042,base,8)
          for(let s of S)for(let t of S){
            R(0,.122,0,s*.183,.033,t*.189,.022,base,5)
            R(s*.186,.031,t*.19,s*.218,.018,t*.205,.023,base,5)
            R(0,.518,0,s*.181,.701,t*.162,.017,base,4)
          }
          B(0,.716,0,.643,.048,.566,slat)
          B(0,.749,0,.672,.034,.603,biscuit)
          tile(0,.768,0,.671,.601,'marble')
          for(let s of S)bentwood(s*.594,s)
          cup(-.191,.771,.041,.31)
          if(index!==1)cup(.174,.771,-.086,-2.991)
          const X=.024,Z=.169
          cylinder(X,.797,Z,.039,.051,bronze,7)
          cylinder(X,.853,Z,.006,.133,bronze,5)
          G(X,.939,Z,index%2?-.352:.24,()=>{
             print(0,0,.009,.109,.151,'slip')
             G(0,0,-.009,pi,()=>print(0,0,0,.109,.151,'slip'))
          })
          cylinder(-.031,.818,-.118,.051,.095,glaze,8)
          cylinder(-.031,.849,-.118,.055,.01,spruce,8)
          cylinder(-.031,.876,-.118,.026,.028,biscuit,6)
          wash(0,outside?.031:.017,0,2.114,1.233,0x140907,true)
          for(let s of S)wash(s*.588,outside?.03:.016,.048,.794,.71,0x150e0a,true)
       })
    }
    function room(){
       B(0,.059,-2.835,w,.119,5.693,0x3d3430)
       B(0,3.396,-2.816,w,.171,5.691,brown)
       for(let i=0;i<5;i++)for(let j=0;j<5;j++){
          tile((i-2)*(w/5),.121,-.548-j*1.108,w/5,1.108,'floor')
       }
       for(let s of S){
          for(let i=0;i<4;i++)for(let j=0;j<6;j++){
             tile(s*(i+.5)*w/8,3.298,-.473-j*.94,w/8,.94,s<0?'square':'tile',true)
          }
          B(s*(W-.054),1.677,-2.818,.121,3.461,5.62,slat)
          G(s*(W-.128),0,-2.789,-s*H,()=>{
             for(let i of S)print(1.393*i,1.967,.003,2.786,2.55,'wall')
             B(0,.426,.005,5.53,.597,.114,s<0?slat:leaf)
             B(0,.741,.021,5.533,.048,.137,s<0?0x261817:light)
             B(0,.202,.032,5.533,.125,.137,0x30241b)
             B(0,3.212,.019,5.583,.155,.182,0x9c805f)
             B(0,3.122,.071,5.583,.041,.129,0xad906f)
             for(let i of S){
                wash(i*1.275,1.939,.067,2.56,2.626,0x9a4e2b)
                wash(i*1.916,.138,.111,3.196,.963,0x140c07,true)
             }
          })
          G(s*1.619,0,-5.462,0,()=>{
             B(0,1.647,-.147,3.31,3.3,.28,dark)
             print(0,1.972,.026,3.238,2.578,'wall')
             B(0,3.201,.011,3.239,.149,.151,0x9c805f)
          })
          wash(s*1.651,.139,-2.554,2.63,5.198,0xa97447,true)
       }
       // Wide plaster opening where the two storefronts meet. All jambs
       // stop behind the glass or service counter, leaving a walkable aisle.
       G(-.252,0,-2.369,H+.342,()=>{
          B(0,3.23,0,4.88,.136,.212,mahogany)
          for(let s of S){
            const x=s*2.336
            B(x,1.643,0,.227,3.219,.227,mahogany)
            B(x,.421,0,.289,.594,.298,spruce)
            for(let t of S){
               const a=[x-s*.113,3.161,t*.106]
               for(let j=0;j<9;j++){
                 const pt=i=>[x-s*(.113+.512*(1-cos(i*H/9))),3.161-.534*(1-sin(i*H/9)),t*.106]
                 const b=pt(j),c=pt(j+1),p=[a,b,c,c]
                 quad(t*s<0?p:p.reverse(),mahogany)
                 if(t>0){
                   quad([b,c,[c[0],c[1],-.106],[b[0],b[1],-.106]],brown)
                   R(...b,...c,.018,bronze,5)
                 }
               }
            }
          }
       })
       marbleTable(-1.634,-1.363,.121,0,0)
       marbleTable(-1.634,-3.139,.121,0,1)
       marbleTable(2.708,-2.173,.121,H,2)
    }
    function bust(x,y,z,c){
       B(x,y+.018,z,.152,.039,.117,slat)
       gem(x,y+.092,z,.113,.061,.081,c)
       cylinder(x,y+.146,z,.041,.07,c,6)
       gem(x,y+.211,z,.076,.09,.084,c)
       gem(x,y+.258,z-.02,.088,.061,.083,c)
       for(let s of S)gem(x+s*.068,y+.209,z-.042,.039,.065,.053,c)
       gem(x,y+.198,z+.071,.017,.026,.023,c)
    }
    function ornaments(){
       G(-W+.144,0,-2.786,H,()=>{
          framed(1.513,2.022,.026,'socrates',1.272)
          framed(-1.198,2.061,.031,'esther',1.311)
          B(.058,1.611,.149,.483,.046,.292,brown)
          B(.058,1.802,.147,.291,.36,.159,bronze)
          B(.058,1.795,.234,.186,.18,.019,slat)
          for(let s of S){
             B(.058+.16*s,1.659,.162,.062,.062,.167,brass)
             loop([[.058+s*.159,1.67],[.058+s*.203,1.728],[.058+s*.146,1.789],[.058+s*.136,2.024],[.058+s*.059,2.132]],.209,.013,brass)
          }
          faceRing(.058,2.032,.203,.153,brass,16)
          faceRing(.058,2.032,.232,.125,biscuit,16)
          print(.058,2.032,.263,.184,.184,'dial')
          gem(.058,2.211,.167,.041,.082,.048,brass)
          framed(.046,2.637,.021,'self',.418,true)
          for(let x of [-.691,-1.22,-1.715,1.1,1.678]){
             B(x,1.211,.161,.251,.039,.206,slat)
             bust(x,1.229,.17,x>0?0x956850:0x694733)
          }
       })
       G(W-.141,0,-2.767,-H,()=>{
          framed(.521,2.172,.019,'lute',1.268)
          framed(1.969,2.177,.026,'flora',1.231)
          framed(-.761,2.48,.019,'young',.88)
          framed(-1.914,2.328,.029,'pareja',1.228)
          framed(1.872,1.062,.026,'venice',.471,true)
          for(let j=0;j<14;j++){
             const x=-1.12+.297*(j%7),y=1.107+floor(j/7)*.291
             faceRing(x,y,.047,.112,biscuit,11)
             faceRing(x,y,.083,.089,j%3?teal:bronze,10)
             faceRing(x,y,.111,.077,0xeee1c1,10)
             faceRing(x,y,.137,.041,j%3?0x97502e:blue,7)
          }
       })
       for(let x of [-2.641,-2.259,-1.821,2.578]){
         G(x,0,-.258,pi,()=>{
            B(0,1.105,0,.273,.027,.145,slat)
            bust(0,1.122,.014,x>0?brass:biscuit)
         })
       }
    }
    function lampGlass(x,y,z,red=false){
       G(x,y,z,.306,()=>{
          const glass=red?m.hot:m.glow
          cylinder(0,(3.29-y)/2,0,.011,3.29-y,bronze,5)
          cylinder(0,.168,0,.059,.156,bronze,7)
          k.add(new T.CylinderGeometry(.106,.181,.103,6).translate(0,.102,0),bronze)
          k.add(new T.CylinderGeometry(.172,.162,.233,6).translate(0,-.057,0),glass)
          k.add(new T.CylinderGeometry(.161,.058,.123,6).translate(0,-.232,0),glass)
          for(let i=0;i<6;i++){
            const a=i*pi/3,X=sin(a),Z=cos(a)
            line([[.168*X,.081,.168*Z],[.161*X,-.161,.161*Z],[.04*X,-.313,.04*Z]],.012,slat)
          }
          for(let [y,r] of [[.046,.191],[-.169,.182],[-.29,.071]])cylinder(0,y,0,r,.016,bronze,6)
          gem(0,-.311,0,.036,.059,.036,brass)
          wash(0,-.117,.162,.796,.961,red?0xd42815:0xffc070)
          wash(0,3.274-y,0,1.911,1.732,red?0xda5639:0xfab456,true)
       })
    }
    function starLamp(x,y,z){
       G(x,y,z,.388,()=>{
          cylinder(0,(3.282-y)/2,0,.011,3.282-y,bronze,6)
          const faces=new T.IcosahedronGeometry(.144,0).attributes.position
          for(let i=0;i<faces.count;i+=3){
             const a=new T.Vector3().fromBufferAttribute(faces,i),b=new T.Vector3().fromBufferAttribute(faces,i+1),c=new T.Vector3().fromBufferAttribute(faces,i+2)
             const tip=a.clone().add(b).add(c).normalize().multiplyScalar(.269).toArray()
             for(let [l,t] of [[a,b],[b,c],[c,a]]){
                quad([l.toArray(),t.toArray(),tip,tip],i%4===0?m.hot:m.glow)
                R(...l.toArray(),...tip,.006,bronze,3)
             }
          }
          wash(0,0,.16,.924,.931,0xff882b)
          wash(0,3.274-y,0,1.793,1.632,0xe7ac65,true)
       })
    }
    function fan(){
       const x=-.204,z=-2.236,y=2.75
       const spin=m.vanes??=new T.MeshBasicMaterial({vertexColors:true})
       if(!spin.userData.noShadow){
         const pole=new T.Vector3(x,y,z)
         if(k.frame)pole.applyMatrix4(k.frame())
         spin.userData.noShadow=true
         spin.onBeforeCompile=s=>{
            s.uniforms.reggioFan={value:pole}
            s.uniforms.reggioTime=k.time||{value:0}
            s.vertexShader='uniform vec3 reggioFan; uniform float reggioTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                float a=reggioTime*2.37;
                mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
                transformed.xz=reggioFan.xz+turn*(transformed.xz-reggioFan.xz);
            `)
         }
       }
       cylinder(x,3.023,z,.021,.523,bronze,7)
       cylinder(x,y+.037,z,.137,.13,slat,14)
       cylinder(x,y-.035,z,.145,.024,brass,14)
       cylinder(x,y-.059,z,.086,.053,bronze,12)
       for(let j=0;j<4;j++)G(x,y,z,j*H,()=>{
          const wing=(a,b,l,r,y,col)=>quad([[a,y,-l],[b,y,-r],[b,y,r],[a,y,l]],spin,0,0,1,1,col)
          wing(.074,.212,.025,.059,.001,brass)
          wing(.201,.727,.068,.093,-.002,0x281814)
          wing(.71,.782,.084,.052,.001,0x3c2015)
          wing(.211,.704,.041,.071,-.009,0x512c1d)
       })
    }
    function historicMachine(){
       // Idle upright boiler on its own dark carved cupboard. The stainless
       // group head and pastry case at right serve today's customers.
       G(-1.959,0,-4.81,0,()=>{
          B(0,.617,0,1.614,1.024,.929,slat)
          B(0,1.071,0,1.727,.087,1.054,0x47251b)
          for(let s of S){
             B(s*.336,.62,.477,.596,.748,.062,0x4a281c)
             B(s*.336,.621,.516,.533,.674,.041,slat)
             B(s*.336,.626,.552,.404,.554,.051,0x402418)
             for(let y of [.226,1.006])B(s*.336,y,.522,.658,.049,.152,0x6f3e25)
             faceRing(s*.136,.739,.597,.029,brass,7)
             loop([[s*.048,.714],[s*.112,.863],[s*.234,.923],[s*.404,.926],[s*.519,.871],[s*.569,.771],[s*.579,.398]],.581,.019,bronze)
             cylinder(s*.711,.628,.514,.041,.693,0x5b3222,7)
             for(let y of [.319,.886])cylinder(s*.711,y,.514,.065,.073,bronze,7)
          }
          for(let [y,r,h] of [[1.152,.338,.074],[1.237,.303,.139],[1.309,.318,.034],[1.375,.253,.104],[1.452,.269,.038]]){
             cylinder(0,y,0,r,h,y<1.4?bronze:brass,20)
          }
          for(let i=0;i<13;i++){
             const a=(i-6)*pi*.071
             B(.308*sin(a),1.239,.308*cos(a),.016,.087,.018,dark,a)
          }
          const barrel=new T.CylinderGeometry(.214,.214,.618,30,1,true)
          const tex=barrel.attributes.uv,[u,v,U,V]=uv('nickel')
          for(let i=0;i<tex.count;i++)tex.setXY(i,u+tex.getX(i)*(U-u),v+tex.getY(i)*(V-v))
          barrel.rotateY(pi).translate(0,1.781,0)
          k.add(barrel,m.reggio)
          for(let [y,r] of [[1.493,.224],[1.564,.222],[1.922,.218],[2.047,.226],[2.088,.235]])
             cylinder(0,y,0,r,.021,y>2.05?brass:0x97846b,20)
          k.add(new T.SphereGeometry(.212,16,6,0,2*pi,0,H).scale(1,.49,1).translate(0,2.093,0),0x90704d)
          for(let s of S){
             R(s*.143,1.781,.14,s*.306,1.781,.15,.035,0xb69369,7)
             cylinder(s*.29,1.759,.143,.092,.203,0x967859,9)
             for(let y of [1.662,1.814])cylinder(s*.29,y,.143,.103,.027,0xcfbb98,9)
             line([[s*.29,1.728,.127],[s*.391,1.74,.127],[s*.506,1.71,.124],[s*.506,1.524,.116]],.016,brass,5)
             line([[s*.291,1.659,.143],[s*.297,1.52,.151],[s*.232,1.492,.152]],.014,0xbfb5a6,5)
             R(s*.276,1.886,.142,s*.489,1.921,.127,.024,slat,7)
             cylinder(s*.29,1.884,.143,.041,.073,bronze,8)
             R(s*.18,1.961,.068,s*.234,1.94,.112,.022,bronze,6)
             gem(s*.41,1.816,.126,.044,.041,.043,slat)
          }
          faceRing(0,1.853,.217,.095,bronze,12)
          faceRing(0,1.853,.244,.077,glaze,12)
          R(0,1.844,.273,-.042,1.881,.273,.005,iron,4)
          for(let j=0;j<9;j++){
             const a=j*pi/8
             R(.052*cos(a),1.852+.052*sin(a),.274,.069*cos(a),1.852+.069*sin(a),.274,.003,slat,3)
          }
          cylinder(0,2.191,0,.044,.061,brass,8)
          gem(0,2.277,0,.063,.084,.077,bronze)
          gem(-.031,2.358,.017,.047,.041,.043,brass)
          gem(-.074,2.354,.034,.023,.016,.033,bronze)
          for(let s of S){
            for(let n=0;n<4;n++)R(.032*s,2.261,.007,s*(.166+n*.028),2.237+.069*n,-.023,.018,bronze,5)
          }
          wash(0,1.157,.036,1.056,.851,0xba8850,true)
       })
       framed(-1.91,2.63,-5.402,'aristotle',.706)
       framed(-.989,2.032,-5.385,'baker',.43,true)
       framed(-2.801,2.012,-5.393,'maid',.406,true)
       wash(-1.864,2.362,-5.241,1.703,1.378,0xcd8145)
    }
    function counter(){
       B(1.133,.647,-4.649,3.939,1.03,.691,0x4e2418)
       for(let i=0;i<8;i++){
          const x=-.603+.495*i
          B(x,.641,-4.29,.421,.832,.056,mahogany)
          B(x,.642,-4.251,.37,.758,.027,brown)
          B(x,.641,-4.229,.319,.706,.026,0x613020)
          faceRing(x+.084,.937,-4.218,.017,bronze,7)
       }
       B(1.105,1.164,-4.631,4.077,.074,.789,0x2a2018)
       B(1.103,1.206,-4.631,4.079,.028,.832,biscuit)
       B(1.083,.261,-4.216,4.004,.042,.093,bronze)
       for(let i=0;i<2;i++){
          const x=.794+1.571*i
          print(x,1.891,-5.377,1.572,1.892,'shelf')
          for(let n=0;n<4;n++)B(x,.963+n*.464,-5.304,1.569,.039,.146,slat)
          B(x-.783,1.902,-5.302,.066,1.943,.164,slat)
       }
       B(1.558,2.928,-5.259,3.151,.576,.22,spruce)
       framed(1.599,2.88,-5.14,'chess',.472,true)
       for(let x of [.264,.693,2.381,2.867])bust(x,2.647,-5.082,x<1?bronze:biscuit)
       G(.231,0,-4.639,0,()=>{
          const chrome=0x999285
          for(let s of S){
             for(let t of S)B(s*.469,1.634,t*.267,.034,.821,.047,chrome)
             P(s*.467,1.647,0,.507,.758,m.glass,s*H)
          }
          B(0,2.041,0,.997,.092,.591,steel)
          print(0,2.041,.303,.994,.085,'nickel')
          B(0,1.994,.182,.881,.018,.067,m.glow)
          for(let i=0;i<3;i++){
             const y=1.243+i*.249
             B(0,y,0,.964,.026,.533,chrome)
             B(0,y+.019,.264,.956,.017,.021,m.glow)
             for(let j=0;j<3;j++){
               const x=(j-1)*.292,z=i===1?.063:-.036
               cylinder(x,y+.026,z,.122,.025,glaze,10)
               if(i===0){
                  cylinder(x,y+.091,z,.112,.106,j===1?glaze:0x86452b,11)
                  cylinder(x,y+.149,z,.114,.022,j===1?0x834525:glaze,12)
                  gem(x,y+.173,z,.029,.031,.031,0xa73123)
               }else{
                  const color=j%2?biscuit:i===1?0xc36b2b:0xb17749
                  for(let t of [-1,0,1]){
                     gem(x,y+.071,z+t*.068,.103,.049,.047,color)
                     k.add(new T.SphereGeometry(.04,8,4).scale(1.36,.81,.89).translate(x+.017,y+.09,z+t*.068),j===1?0xad5a23:0xdc9e50)
                  }
               }
             }
          }
          P(0,1.617,.283,.939,.735,m.glass)
          wash(0,1.938,.231,.887,.177,0xfed995)
       })
       G(2.294,0,-4.658,0,()=>{
          B(0,1.467,0,1.154,.469,.514,slate)
          print(0,1.494,.261,1.149,.328,'nickel')
          B(0,1.713,0,1.179,.036,.536,0x78674d)
          B(0,1.291,.223,1.162,.065,.118,dark)
          for(let j=0;j<5;j++){
             const x=-.454+.226*j
             cylinder(x,1.739,-.097,.085,.017,biscuit,9)
             for(let t=0;t<j%3+1;t++)cylinder(x,1.791+t*.074,-.097,.059,.081,glaze,9)
             cylinder(x,1.793,.106,.065,.124,j%3?glaze:bronze,8)
          }
          faceRing(.381,1.486,.269,.072,bronze,9)
          for(let t of S){
             B(t*.554,1.486,.257,.027,.383,.036,steel)
             for(let j=0;j<5;j++)B(t*.454,1.346+j*.011,.269,.136,.005,.01,black)
             line([[t*.576,1.536,-.087],[t*.648,1.536,-.087],[t*.671,1.279,-.108]],.013,steel,6)
          }
          for(let j=0;j<4;j++)B(-.433+j*.052,1.593,.271,.035,.027,.01,j===0?m.hot:ink)
       })
       cup(1.041,1.221,-4.406,.47);cup(1.413,1.221,-4.585,.12)
       wash(.684,1.242,-4.583,2.348,.908,0xffc074,true)
       patron(1.036,-5.147,-.628,'clerk')
    }
    if(!m.reggio){
       let ctx,map
       phase(k,function reggioLettering(){
          map=k.tex(1024,1024,g=>{ctx=g;outside(g)})
       },function tin(){ceilingAndFloor(ctx)},function finishes(){
          plasterAndMetal(ctx)
          map.needsUpdate=true
          m.reggio=new T.MeshBasicMaterial({map})
       })
    }
    phase(k,oils,front,patio,room,ornaments,historicMachine,counter,function lanterns(){
       lampGlass(-2.697,2.554,-.866)
       lampGlass(1.816,2.677,-2.502)
       lampGlass(2.567,2.473,-.532,true)
       starLamp(-1.659,2.671,-3.217)
       fan()
    })
 }
 // 117 MacDougal is a former stable. The street door enters Olive Tree,
 // the right stair lands beside the stage along the long wall downstairs.
 function olive(w,h){
    const W=w/2,F=-3.27,C=2.765,walnut=0x41221c,oak=0x633121,burl=0x76351f,
      velvet=0x682025,dark=0x1b1213,wine=0x43171c,amber=0xc9954b,lead=0x262023
    const pieces={
       fringe:[2,2,1020,93],bulbs:[2,100,1020,146],
       banner:[2,250,351,296],blade:[358,250,92,296],art:[455,250,567,296],
       photos:[2,551,510,218],slate:[518,551,239,218],tin:[762,551,260,218],
       board:[2,774,245,248],curtain:[253,774,161,248],oak:[419,774,218,248],
       valet:[642,774,156,248],lattice:[805,774,217,248]
    }
    function inkFace(g,key,draw){
       const [x,y,w,h]=pieces[key]
       g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
       g.textAlign='center';g.textBaseline='middle'
       draw(w,h);g.restore()
    }
    function rect(g,x,y,w,h,c){
       g.fillStyle=c;g.fillRect(x,y,w,h)
    }
    function spot(g,x,y,r,c){
       g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()
    }
    function face(g,label,x,y,w,font,color){
       g.font=font;g.fillStyle=color;g.fillText(label,x,y,w)
    }
    function placards(g){
       const rng=k.rng(117)
       inkFace(g,'fringe',(w,h)=>{
          const v=g.createLinearGradient(0,0,0,h)
          ;['#3e1815','#723025','#843d31','#71291e','#551f1e'].forEach((c,i)=>v.addColorStop(i/4,c))
          rect(g,0,0,w,h,v)
          for(let x=0;x<w;x++)rect(g,x,0,.65,h,x%3?'#39151019':'#d59b7315')
          for(let a of [3,89])rect(g,0,a,w,1,'#c9795b63')
          for(let [t,x,y,width] of [['MENACHEM',107,31,179],['DWORMAN’S',107,62,179],
             ['OLIVE TREE CAFE  &  BAR',498,50,479],['COMEDY CELLAR',885,49,245]]){
             const font='900 '+(width>250?41:32)+'px Georgia'
             face(g,t,x+1,y+3,width,font,'#341212');face(g,t,x,y,width,font,'#f6e6c7')
          }
          for(let x of [222,754])spot(g,x,50,4,'#ecd0a6')
       })
       inkFace(g,'bulbs',(w,h)=>{
          const v=g.createLinearGradient(0,0,0,h)
          ;['#cf7a30','#ffdda0','#ffedc4','#ffd593','#e69750'].forEach((c,i)=>v.addColorStop(i/4,c))
          rect(g,0,0,w,h,v)
          face(g,'COMEDY CELLAR',w/2,h*.55,982,'900 140px Arial Black,Arial','#381d1a')
          // Rows of warm pin lights clipped to the heavy type.
          const ink=document.createElement('canvas')
          ink.width=w;ink.height=h
          const c=ink.getContext('2d',{willReadFrequently:true})
          c.textBaseline='middle';c.textAlign='center'
          face(c,'COMEDY CELLAR',w/2,h*.55,982,'900 140px Arial Black,Arial','#401e17')
          c.globalCompositeOperation='source-atop'
          for(let i=0;i<52;i++)for(let j=0;j<6;j++){
            const x=i*19.36+10,y=j*16.72+34
            spot(c,x,y,4.38,'#cf682a');spot(c,x,y,3.72,'#ffe498');spot(c,x,y,1.81,'#fff5c4')
          }
          g.drawImage(ink,0,0)
       })
       inkFace(g,'banner',(w,h)=>{
          rect(g,0,0,w,h,'#113c34')
          for(let i=4;i<16;i+=8){g.strokeStyle='#e1b770';g.lineWidth=2;g.strokeRect(i,i,w-2*i,h-2*i)}
          for(let x of [16,w-16])for(let y of [16,h-16])spot(g,x,y,7,'#e5bf7a')
          g.font='bold 40px Georgia';g.fillStyle='#ffdb91'
          const name='OLIVE TREE'
          for(let i=0;i<10;i++){
            const t=i/9-.5
            g.save();g.translate(w*.5+263*t,41+78*t*t);g.rotate(.678*t)
            g.fillText(name[i],0,0,33);g.restore()
          }
          face(g,'CAFE  &  BAR',w/2,253,291,'900 39px Georgia','#e8bf77')
          g.strokeStyle='#d4b474';g.lineCap='round'
          for(let i=0;i<16;i++){
            const x=78+rng()*188,y=96+rng()*39
            g.beginPath();g.moveTo(159,221);g.bezierCurveTo(201,199,117,184,x,y);g.lineWidth=2.2;g.stroke()
            for(let j=0;j<35;j++){
               const a=rng()*pi*2,r=31*rng()
               g.fillStyle=j%2?'#e0bd82':'#b6a068'
               g.beginPath();g.ellipse(x+cos(a)*r*1.22,y+sin(a)*r,3.1,1.3,a,0,pi*2);g.fill()
            }
          }
          for(let i=0;i<5;i++)rect(g,119+i*5,222-i%2,65+i*8,1,'#f2ca84')
       })
       inkFace(g,'blade',(w,h)=>{
          rect(g,0,0,w,h,'#211b1a');g.strokeStyle='#b07d46';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6)
          ;['OLIVE','TREE','CAFE','&','COMEDY','CELLAR'].forEach((name,i)=>face(g,name,w*.5,31+i*47,w-14,'bold 30px Arial','#ebddca'))
       })
       inkFace(g,'art',(w,h)=>{
          rect(g,0,0,w,h,'#ead7b6')
          for(let j=0;j<3;j++){
             g.strokeStyle=['#9a2920','#213045','#932e26'][j]
             g.lineWidth=[14,6,3][j];g.strokeRect(10+j*9,10+j*9,w-20-j*18,h-20-j*18)
          }
          for(let j=0;j<12;j++){
             g.strokeStyle=['#88211c','#454998','#954627'][j%3];g.lineWidth=1.75
             g.beginPath();g.moveTo(36+rng()*489,30);g.lineTo(33+rng()*505,263);g.lineTo(32,71+rng()*163);g.stroke()
          }
          for(let [i,c] of [...'COMEDYCELLAR'].entries()){
             const x=90+i%6*76,y=i<6?95:197
             g.save();g.translate(x,y);g.rotate(rng()*.29-.145)
             face(g,c,2,2,82,'900 114px Arial','#211e27')
             face(g,c,0,0,82,'900 113px Arial',['#b52a39','#1d304e','#b65423','#76285a','#23826e'][i%5])
             g.restore()
          }
          grain(g,256,.254,2)
       })
    }
    function entrancePhotos(g){
       inkFace(g,'photos',(w,h)=>{
          const rng=k.rng(1981)
          rect(g,0,0,w,h,'#302024')
          for(let i=0;i<14;i++){
             g.save();g.translate(i%7*73,109*floor(i/7));g.beginPath();g.rect(2,2,69,105);g.clip()
             // Imagined studio portraits. Use a dark silver print, a modest
             // side light and slight changes in profile for each sitting.
             const face=['#b19b82','#b38f75','#7b604e','#a97e61','#cfb494'][i%5]
             const hair=['#1c1615','#836a4e','#392d28','#141415'][i%4]
             const ellipse=(x,y,w,h,c,a=0)=>{
                g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,2*pi);g.fill()
             }
             const grad=(x,y,X,Y,colors)=>{
                const v=g.createLinearGradient(x,y,X,Y)
                colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
                return v
             }
             rect(g,2,2,69,105,'#856f56')
             rect(g,4,4,65,87,grad(0,61,66,26,['#211f1d','#534941','#a39481']))
             const x=26+rng()*16,y=31+rng()*14,s=i%2?1:-1
             g.save();g.translate(x,y);g.rotate(rng()*.33-.16);g.scale(s,1)
             const long=i%4===1||i%4===3
             ellipse(-2,1,long?21:18,long?26:23,hair)
             if(long){
                ellipse(-14,17,9,21,hair)
                ellipse(13,12,7,21,hair)
             }
             ellipse(-1,57,37,28,grad(-7,26,8,74,['#131213','#37302b','#121113']))
             rect(g,-6,13,13,23,grad(-5,21,9,31,['#43362d','#a58c72']))
             g.fillStyle='#ae9780';g.beginPath();g.moveTo(-13,28);g.lineTo(1,40);g.lineTo(13,27)
             g.lineTo(6,44);g.lineTo(-8,44);g.fill()
             g.fillStyle='#191717';g.beginPath();g.moveTo(-15,29);g.lineTo(-2,49);g.lineTo(16,30);g.lineTo(10,54);g.lineTo(-11,54);g.fill()
             ellipse(-12,3,3.4,6.2,'#745d4b')
             ellipse(1,0,15,20,grad(-9,5,15,0,['#422f24','#836651',face,'#cebca1']))
             ellipse(4,10,11,11,grad(-7,9,14,5,['#412f25','#795942',face,'#cfb597']))
             ellipse(-3,-16,15,6,hair,-.21)
             ellipse(-12,-9,4,11,hair,.35)
             for(let i=0;i<19;i++)ellipse(rng()*26-14,-21+9*rng(),4,2.5,hair)
             for(let [x,t] of [[-.8,1],[11,.76]]){
                ellipse(x,-3.7,4.8*t,1.1,hair,.083)
                ellipse(x,-1.1,4.6*t,2.4,'#36251d87',-.118)
                ellipse(x+.4,-.6,3.1*t,.74,'#c5af97')
                ellipse(x+.8,-.8,1.19,1.2,'#201a19')
                ellipse(x+1.3,-1.3,.36,.34,'#ddd1b7')
                if(i%5===4){
                   g.strokeStyle='#2e2722';g.lineWidth=1;g.beginPath();g.ellipse(x,-.5,5*t,4,0,0,2*pi);g.stroke()
                }
             }
             ellipse(5.7,3.7,1.7,4.8,'#634330a1',-.3)
             ellipse(7.9,3.1,1.43,5,'#dfc6a6ad',-.218)
             ellipse(5.9,7,2.4,.82,'#523727')
             if(i%3===0)ellipse(4.2,13.6,9,6,'#33251f7d')
             ellipse(5.3,11.9,4.2,.85,'#512e24')
             ellipse(5.6,12.8,3.4,.67,'#c38b73')
             g.restore()
             rect(g,3,91,67,16,'#927a60')
             g.strokeStyle='#342723';g.lineWidth=1;g.beginPath();g.moveTo(12,100)
             for(let i=0;i<8;i++)g.lineTo(12+i*7,94+rng()*11)
             g.stroke();grain(g,109,.235,i);g.restore()
          }
       })
       inkFace(g,'slate',(w,h)=>{
          rect(g,0,0,w,h,'#282729');grain(g,w,.291,2)
          g.lineWidth=2;g.strokeStyle='#d1c2948f';g.lineCap='round'
          for(let i=0;i<3;i++){
             g.save();g.translate(37+82*i,151);g.rotate(.235)
             g.beginPath();g.moveTo(-17,0);g.lineTo(17,0);g.lineTo(0,23);g.closePath();g.moveTo(0,23);g.lineTo(0,38)
             g.moveTo(-13,39);g.lineTo(12,39);g.moveTo(5,12);g.lineTo(17,-9);g.stroke();g.restore()
          }
          face(g,'New York',114,48,183,'italic 34px Georgia','#a8bda9')
          face(g,'after  dark',126,84,159,'italic 28px Georgia','#d7af82')
          for(let i=1;i<=2;i++){rect(g,35+i*20,106,119,2,'#d0ae856c');rect(g,35+i*20,114,119,1,'#bea38998')}
       })
       inkFace(g,'tin',(w,h)=>{
          rect(g,0,0,w,h,'#34201a')
          for(let i=0;i<4;i++){
             g.save();g.translate(65+(i%2)*130,54+109*floor(i/2))
             for(let j=0;j<3;j++){
                g.lineWidth=2;g.strokeStyle=['#251915','#77432a','#312019'][j];g.strokeRect(-61+j*3,-52+j*3,122-6*j,104-6*j)
             }
             for(let j=0;j<8;j++){
                g.rotate(pi/4);g.beginPath();g.ellipse(0,26,8,19,.17,0,pi*2)
                g.strokeStyle='#6e3d25';g.stroke();spot(g,16,37,4,'#5d3221')
             }
             spot(g,0,0,11,'#693920');spot(g,0,1,7,'#351d19');g.restore()
          }
          grain(g,w,.127,0)
       })
    }
    function finishes(g){
       const rng=k.rng(482)
       inkFace(g,'board',(w,h)=>{
          rect(g,0,0,w,h,'#1a1110')
          for(let i=0;i<8;i++){
             let x=-rng()*155
             for(let j=0;j<3;j++){
                const len=111+rng()*74
                rect(g,x+1,i*31+1,len-1,30,['#5a3222','#6f3f2c','#552e1f','#67341f'][floor(rng()*4)])
                for(let t=0;t<13;t++)rect(g,x+rng()*len,i*31+rng()*28,rng()*55,.6,'#d5985b23')
                x+=len
             }
          }
          grain(g,w,.16,2)
       })
       inkFace(g,'curtain',(w,h)=>{
          for(let x=0;x<w;x++){
            const f=.56+.26*sin(.418*x)+.16*sin(.283*x)+.18*rng(),r=112*f
            rect(g,x,0,1,h,'rgb('+r+','+r*.236+','+r*.247+')')
          }
          const red=g.createLinearGradient(0,0,0,h)
          red.addColorStop(0,'#1c090eac');red.addColorStop(.54,'#cf3a2227');red.addColorStop(1,'#17070bad')
          rect(g,0,0,w,h,red)
       })
       inkFace(g,'oak',(w,h)=>{
          rect(g,0,0,w,h,'#61311f')
          for(let y=0;y<h;y++)for(let j=0;j<3;j++){
            rect(g,rng()*w-51,y,rng()*165,.88,j===2?'#210d082c':'#cb85461c')
          }
          for(let v of [0,1,6,10,19,23,26])for(let s of [0,1]){
             const j=v%2?'#311811':'#a25936'
             rect(g,v,s?h-v: v,w-2*v,v===19?4:2,j)
             rect(g,s?w-v:v,v,v===19?4:2,h-2*v,j)
          }
          grain(g,233,.156,1)
       })
       inkFace(g,'valet',(w,h)=>{
          rect(g,0,0,w,h,'#ded2b4')
          face(g,'OLIVE TREE',78,29,137,'bold 20px Georgia','#4d2115')
          face(g,'Cafe & Bar',78,51,135,'italic 17px Georgia','#734737')
          for(let i=0;i<12;i++){
             rect(g,16,72+13*i,57+rng()*39,2,'#625349')
             rect(g,124,72+13*i,15,2,'#6c544a')
          }
          g.strokeStyle='#5e291b';g.strokeRect(4,4,w-8,h-8)
       })
       inkFace(g,'lattice',(w,h)=>{
          rect(g,0,0,w,h,'#341918')
          for(let i=0;i<3;i++)for(let j=0;j<3;j++){
             const x=37+i*72,y=42+82*j
             rect(g,x-32,y-38,64,75,(i+j)%2?'#926d2d':'#8a3923')
             spot(g,x,y,29,'#31241d');spot(g,x,y,24,(i+j)%2?'#9e3820':'#9c7131')
             spot(g,x,y,18,'#552e18');spot(g,x,y,10,'#cfa341')
          }
       })
    }
    function texCoords(key,u=0,v=0,U=1,V=1){
       const [x,y,w,h]=pieces[key]
       return [(x+1+(w-2)*u)/1024,1-(y+h-1-(h-2)*v)/1024,
         (x+1+(w-2)*U)/1024,1-(y+h-1-(h-2)*V)/1024]
    }
    function print(key,x,y,z,w,h,u,v,U,V){crop(x,y,z,w,h,m.cellar,...texCoords(key,u,v,U,V))}
    function tile(key,x,y,z,w,h,up=true){
       const s=up?1:-1
       quad([[x-w/2,y,z+h*s/2],[x+w/2,y,z+h*s/2],[x+w/2,y,z-h*s/2],[x-w/2,y,z-h*s/2]],m.cellar,...texCoords(key))
    }
    function person(x,y,z,yaw,role,seat=0,gaze=0){
       const e=k.frame?.().elements
       if(!e||k.parent===k.scene)return
       const diners=k.parent.userData.diners??=[]
       diners.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,
         Math.atan2(e[8],e[10])+yaw,e[13]+y,seat,seat>0&&role!=='view',gaze,role==='vocal'||role==='diner'||role==='clerk',role])
    }
    function baluster(x,y,z,r,h,col){
       cylinder(x,y+h*.5,z,r*.574,h,col,6)
       for(let u of [.131,.711])cylinder(x,y+h*u,z,r,h*.064,col,7)
       gem(x,y+h*.544,z,r*1.02,h*.144,r*1.02,col)
    }
    function wallPhoto(x,y,z,w,h,index){
       const i=index%7,j=floor(index/7)%2
       B(x,y,z,w+.049,h+.042,.039,index%4?dark:bronze)
       print('photos',x,y,z+.023,w,h,i/7,(1-j)*.5,(i+1)/7,(2-j)*.5)
    }
    function stairsSign(){
       B(.546,1.148,.144,2.497,.542,.199,walnut)
       B(.546,1.143,.253,2.446,.491,.053,lead)
       print('bulbs',.546,1.141,.288,2.267,.331)
       for(let s of S){
          for(let j=0;j<17;j++){
             const x=.546+(j-8)*.144
             gem(x,1.143+s*.207,.323,.029,.029,.021,m.glow)
          }
          for(let j=0;j<3;j++)gem(.546+s*1.189,1.144+(j-1)*.117,.322,.026,.026,.027,m.glow)
          wash(.546+s*.519,1.149,.351,1.71,.81,0xffb864)
       }
       B(.54,.474,-.058,2.479,.941,.191,0x2d1d17)
       for(let i=-8;i<=8;i++){
          const x=.541+i*.148
          B(x,.446,.768,.025,.792,.026,lead)
          if(i%4===0)baluster(x,.046,.779,.025,.759,iron)
       }
       for(let y of [.048,.806])B(.54,y,.772,2.506,.038,.044,lead)
       for(let s of S){
          const x=.541+.619*s
          B(x,.427,.794,1.123,.662,.017,green)
          print('banner',x,.428,.813,1.104,.635)
          for(let i of S)for(let j of S)B(x+.542*i,.435+.306*j,.824,.024,.025,.014,amber)
          for(let y of [.068,.781])R(.541+1.237*s,y,.745,.541+1.237*s,y,.099,.022,lead,6)
       }
       baluster(.545,.066,.795,.061,1.283,iron)
       for(let s of S){
          const X=.545+s*.039
          for(let i=0;i<6;i++){
             let a=i*pi/3
             R(X,.902,.797,X+s*.036+.038*cos(a),.984+.043*sin(a),.797,.009,iron,4)
          }
       }
       gem(.545,1.411,.795,.079,.122,.076,iron)
       cylinder(.545,1.521,.795,.021,.084,amber,7)
    }
    function street(){
       const plaster=0x8e4129
       B(0,3.267,-.081,w,1.01,.293,plaster)
       for(let [x,width] of [[-W+.098,.193],[-2.089,.137],[-.739,.241],[1.882,.148],[3.683,.159]]){
          B(x,1.537,-.053,width,3.061,.249,plaster)
          B(x,.244,.031,width+.036,.437,.183,walnut)
          B(x,2.635,.043,width+.072,.164,.199,burl)
       }
       for(let [x,width,low] of [[-2.853,1.415,.538],[.566,2.48,1.419]]){
          const high=2.786
          B(x,low-.045,-.067,width,.124,.294,burl)
          if(x<0)B(x,.237,-.063,width,.483,.252,walnut)
          P(x,(low+high)*.5,.004,width,high-low,streetGlass())
          B(x,high-.019,.046,width,.091,.239,burl)
          for(let s of S){
             B(x+s*(width/2-.021),(low+high)*.5,.006,.067,high-low,.136,walnut)
             const t=(u,h,q)=>[x+s*(width/2-u),h,-.117-q]
             for(let side of S)for(let i=0;i<9;i++){
                const edge=(v,u)=>t(.04+u*(v?width*.277:.125),v?high:low+.259,(i%2)*.027)
                const a=i/9,b=(i+1)/9
                const verts=[edge(0,a),edge(0,b),edge(1,b),edge(1,a)]
                quad(side<0?verts.reverse():verts,m.cellar,...texCoords('curtain',a,0,b,1))
             }
             B(x+s*(width/2-.089),low+.252,-.135,.16,.048,.125,bronze)
          }
       }
       B(-1.437,.079,.117,1.261,.158,.734,stone)
       B(-1.432,.039,.574,1.449,.077,.276,0xa49c8f)
       B(-1.441,2.604,-.013,1.313,.316,.267,walnut)
       B(-1.449,2.561,.128,1.14,.186,.024,iron)
       for(let j=0;j<3;j++)B(-1.516+j*.073,2.563,.153,.029,.119,.018,amber)
       G(-2.017,0,-.607,-H,()=>{
          for(let s of S){
             B(s*.521,1.274,0,.092,2.212,.102,burl)
             B(0,.218+(s+1)*1.064,0,1.14,.121,.094,walnut)
          }
          B(0,.641,0,1.027,.739,.111,walnut)
          P(0,1.651,0,.972,1.361,m.glass)
          print('valet',0,1.323,.082,.278,.392)
          B(-.429,1.289,.114,.039,.402,.052,bronze)
       })
       B(-.737,1.996,.129,.336,1.324,.067,lead)
       print('blade',-.737,1.993,.169,.323,1.309)
       print('valet',-.738,1.099,.089,.215,.318)
       B(.579,2.507,.089,1.437,.476,.154,walnut)
       print('banner',.579,2.512,.173,1.351,.416)
       for(let i=0;i<3;i++)R(.156+.425*i,2.131,.051,.156+.425*i,2.262,.049,.009,bronze,5)
       for(let s of S){
          const x=C+s*.797
          B(x,1.346,.049,.088,2.67,.216,walnut)
          baluster(x,.022,.487,.053,.947,iron)
          R(x,.982,.49,x,.979,-.49,.028,lead,7)
       }
       B(C,2.541,-.031,1.683,.604,.307,plaster)
       B(C,2.622,.132,1.136,.099,.166,walnut)
       for(let i=-1;i<=1;i++)gem(C+i*.184,2.53,.179,.041,.041,.033,m.glow)
       stairsSign()
       B(0,3.214,.711,w-.032,.082,1.271,0x702c26,0,.297)
       B(0,2.881,1.311,w-.02,.329,.062,0x61211e)
       print('fringe',0,2.88,1.347,w-.052,.319)
       for(let s of S){
          const x=s*(W-.051)
          const p=[[x,3.406,.122],[x,3.033,1.321],[x,2.731,1.323],[x,2.727,.126]]
          quad(s<0?p.reverse():p,0x64251e)
          R(x,2.204,.086,x,2.795,1.282,.021,iron,5)
       }
       for(let x of [-3.182,-1.974,-.689,.695,2.521,3.274]){
          R(x,3.531,.101,x,3.721,.581,.022,iron,5)
          B(x,3.694,.627,.192,.137,.237,iron,0,-.369)
          B(x,3.625,.611,.157,.014,.193,m.glow,0,-.369)
       }
       for(let x of [-2.634,-.83,.431,1.67,2.696]){
          cylinder(x,2.879,.819,.019,.516,bronze,5)
          cylinder(x,2.628,.819,.071,.09,bronze,8)
          gem(x,2.575,.817,.064,.067,.061,m.glow)
          wash(x,2.557,.918,.591,.643,0xffbf6a)
          wash(x,.033,.896,1.928,1.314,0xa96c3f,true)
       }
    }
    function movie(){
       if(!m.silent){
         let map=k.tex(512,128,g=>{
           // Original monochrome panorama. At the far end of the cafe
           // the projection follows a steam train past a village station.
           const rng=k.rng(1934)
           rect(g,0,0,512,128,'#b8afa5')
           for(let i=0;i<11;i++)spot(g,rng()*512,18+rng()*48,14+rng()*27,'#d4cdc0')
           for(let i=0;i<28;i++){
              const x=i*19,y=43+rng()*34
              rect(g,x,y,24,106,'#645f59');rect(g,x+2,y-4,22,6,'#463f3b')
              for(let j=0;j<3;j++)rect(g,x+3+j*5,y+5,3,7,'#282322')
           }
           rect(g,0,79,512,49,'#423d39')
           for(let x=0;x<512;x+=11)rect(g,x,105,4,17,'#171615')
           for(let y of [107,115])rect(g,0,y,512,2,'#9f998d')
           for(let j=0;j<3;j++){
             const x=252+j*78
             rect(g,x,60,76,39,'#342f2c');rect(g,x,58,75,4,'#191718')
             for(let i=0;i<7;i++)rect(g,x+6+i*9,66,7,12,i%4?'#afa99f':'#807067')
             for(let v of [6,19,56,68])spot(g,x+v,103,7,'#191919')
           }
           for(let i=0;i<10;i++)spot(g,167+i*13,48-Math.min(24,i*5),6+i,'#ebe5d8')
           rect(g,201,53,48,48,'#1f1f1e');rect(g,213,57,19,17,'#958e89')
           rect(g,143,71,78,27,'#1c1a1a')
           rect(g,158,47,14,36,'#201e1c');rect(g,153,45,23,9,'#11110f')
           for(let x of [211,181,150]){
             spot(g,x,96,15,'#161616');spot(g,x,96,11,'#938c82');spot(g,x,96,9,'#292824')
           }
           rect(g,144,94,78,3,'#c2b5a4');grain(g,256,.381,0)
         })
         const film=m.silent=new T.MeshBasicMaterial({map})
         film.name='Olive Tree | silent film'
         film.onBeforeCompile=s=>{
           s.uniforms.oliveTime=k.time||{value:0}
           s.fragmentShader='uniform float oliveTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
              float t=floor(oliveTime*16.)/16.;
              vec2 q=vec2(fract(vMapUv.x*.486+.076*t),vMapUv.y+.004*cos(t*41.));
              float edge=1.-.49*pow(length(vMapUv-.5)*1.38,2.);
              diffuseColor.rgb=texture2D(map,q).rgb*(.842+.087*sin(t*29.))*edge;
           `)
         }
       }
       G(1.723,0,-2.391,-H,()=>{
          B(0,2.137,0,2.641,1.54,.092,dark)
          B(0,2.913,.052,2.664,.066,.097,walnut)
          P(0,2.137,.053,2.479,1.405,m.silent)
          wash(0,2.172,.075,2.646,1.677,0xc3aa89)
       })
    }
    function shadeLamp(x,z,t){
       cylinder(x,2.691,z,.013,.942,bronze,6)
       cylinder(x,2.248,z,.065,.101,bronze,7)
       const point=(i,h)=>[x+sin(i*pi/4)*(h?.063:.214),h?2.219:1.917,z+cos(i*pi/4)*(h?.063:.214)]
       for(let i=0;i<8;i++){
          quad([point(i,0),point(i+1,0),point(i+1,1),point(i,1)],(i+t)%3===0?m.hot:(i+t)%3===1?m.glow:m.blue)
          R(...point(i,0),...point(i,1),.009,dark,4)
          R(...point(i,0),...point(i+1,0),.009,bronze,4)
       }
       gem(x,1.928,z,.098,.067,.084,m.glow)
       wash(x,1.946,z+.089,.824,.917,0xffad64)
    }
    function bistro(x,z,n){
       const side=n<3?-1:1,y=.155
       G(x,y,z,0,()=>{
          B(0,.388,0,.102,.723,.11,oak)
          B(0,.731,0,.768,.072,.867,walnut)
          tile('slate',0,.769,0,.725,.832)
          B(.131,.775,.179,.052,.009,.012,cream)
          B(.203,.779,.171,.047,.008,.014,cream,-.329)
          B(.181,.779,.134,.061,.007,.013,0xd48e8d,.093)
          for(let s of S){
             cylinder(s*.196,.792,-.081,.137,.016,cream,12)
             gem(s*.191,.819,-.077,.092,.043,.09,n%2?0x9e5b2b:0xad6e37)
             cylinder(s*.19,.873,-.302,.039,.205,m.glass,9)
             cylinder(s*.19,.843,-.302,.036,.129,n%2?0x8c3d15:0x985329,9)
          }
          cylinder(-.067,.822,.238,.041,.105,bronze,6)
          gem(-.067,.885,.238,.031,.059,.029,m.glow)
          wash(0,.782,.159,.465,.448,0xd98034,true)
          chair(-side*.59,0,-side*H,walnut)
          if(n===1||n===3)person(-side*.59,0,0,side*H,'diner',.4655)
          person(side*.525,0,0,-side*H+(n%2?.238:-.197),'diner',.466)
          wash(0,.012,0,1.944,1.632,0x100806,true)
       })
       shadeLamp(x,z,n)
    }
    function dining(){
       B(-.912,.09,-3.27,5.463,.124,6.47,walnut)
       B(-.912,3.153,-3.253,5.48,.104,6.52,walnut)
       for(let i=0;i<4;i++)for(let j=0;j<5;j++){
          const x=-2.937+i*1.355,z=-.704-j*1.282
          tile('board',x,.155,z,1.355,1.282)
          tile('tin',x,3.095,z,1.355,1.282,false)
       }
       B(-.925,1.633,-6.505,5.594,3.13,.153,walnut)
       for(let s of S){
          const x=s<0?-3.62:1.821
          B(x,1.634,-3.318,.141,3.168,6.554,walnut)
          G(x-s*.082,0,-3.196,-s*H,()=>{
             for(let j=0;j<6;j++){
                const x=(j-2.5)*1.044
                print('oak',x,1.92,.004,1.038,2.129)
                print('lattice',x,2.872,.032,.972,.336,0,0,1,.338)
                if(s<0)wallPhoto(x,1.974,.078,.641,.889,j+3)
             }
             for(let y of [1.113,2.688,3.012])B(0,y,.043,6.46,.064,.172,burl)
             if(s>0)return
             for(let x of [-1.701,.185,2.007]){
                B(x,2.46,.159,.072,.123,.232,bronze)
                P(x,2.393,.197,.329,.132,m.glow,0,H)
                wash(x,2.231,.175,1.168,1.07,0xd68a3e)
             }
          })
          const d=s<0?5.493:3.611
          B(x-s*.341,.398,-.478-d/2,.609,.441,d,wine)
          B(x-s*.311,.587,-.478-d/2,.594,.063,d,velvet)
          B(x-s*.131,.854,-.478-d/2,.197,.733,d,velvet)
       }
       movie()
       for(let j=0;j<4;j++){
          const z=-.613-j*1.689
          B(-.918,2.996,z,5.29,.205,.146,dark)
          B(-.919,2.934,z,5.27,.037,.193,oak)
       }
       for(let s of S){
          B(-.919+s*.487,2.911,-3.231,.132,.181,6.13,walnut)
          for(let t of [-.911,-3.093,-5.16])B(-.919+s*.487,2.82,t,.081,.027,.317,m.glow)
       }
       for(let [i,z] of [-1.441,-3.295,-5.147].entries())bistro(-2.653,z,i)
       for(let [i,z] of [-1.444,-3.082].entries())bistro(.819,z,i+3)
       B(.474,.629,-4.768,2.472,1.019,.761,walnut)
       B(.473,1.164,-4.763,2.627,.089,.866,burl)
       for(let j=0;j<5;j++){
          const x=-.502+.481*j
          print('oak',x,.632,-4.379,.469,.906)
          if(j%2)continue
          cylinder(x,1.258,-4.534,.051,.143,bronze,6)
          gem(x,1.362,-4.535,.042,.071,.047,m.glow)
       }
       for(let i=0;i<2;i++){
          const x=-.388+i*1.432
          grid(x,1.631,-6.374,1.426,2.672,m.shelves,12+i)
          for(let y of [1.094,1.575,2.059])B(x,y,-6.263,1.434,.043,.324,walnut)
          wash(x,1.998,-6.055,1.422,1.31,0xbc652d)
       }
       for(let i=0;i<7;i++)wallPhoto(-3.279+(i%4)*.541,1.487+.827*floor(i/4),-6.365,.41,.591,i)
       person(.316,.155,-5.478,-.502,'clerk')
    }
    function flight(){
       const top=.065,D=6.305/20,Y=(top-F)/20,A=step=>top-step*Y
       B(C,.007,-.114,1.713,.116,.83,walnut)
       B(C,F-.074,-7.241,1.716,.148,.858,walnut)
       B(C,-.374,-7.236,1.746,.091,.891,walnut)
       for(let s of S)B(C+s*.907,F+1.47,-7.181,.117,3.012,.747,walnut)
       for(let j=0;j<20;j++){
          const y=A(j+1),z=-.518-D*(j+.5)
          B(C,y-.117,z,1.728,.23,D+.008,walnut)
          B(C,y-.012,z,1.681,.023,D-.017,j%2?0x5b302a:0x5f352d)
          B(C,y+.004,z+D*.451,1.705,.017,.038,amber)
          if(j%4===0)for(let s of S){
             B(C+s*.818,y+.066,z-.086,.021,.024,.145,m.glow)
             wash(C+s*.712,y+.012,z,.561,.491,0xea7934,true)
          }
       }
       // A sloping plaster soffit meets the dark pressed metal at the foot.
       const finish=[[1.891,2.552,-.521],[3.644,2.552,-.521],[3.644,-.36,-6.833],[1.891,-.36,-6.833]]
       quad(finish.reverse(),0x392421)
       B(C,2.563,-.273,1.75,.177,.539,walnut)
       for(let s of S){
          const x=C+.907*s
          B(x,-1.566,-3.362,.117,3.717,6.876,walnut)
          if(s>0)B(x,1.479,-3.384,.121,2.926,6.86,walnut)
          const rail=C+s*.706
          R(rail,1.061,-.511,rail,F+.996,-6.842,.036,0x966137,8)
          R(rail,F+.993,-6.841,rail,F+.994,-6.997,.037,0x81532f,7)
          for(let j=0;j<6;j++)R(rail,A(4*j)+.967,-.554-j*1.246,x,A(4*j)+.928,-.549-j*1.246,.016,bronze,5)
          for(let j=0;j<13;j++){
             const z=-.776-.477*j,y=top-(.258+.477*j)/D*Y
             G(C+s*.823,0,z,-s*H,()=>{
                for(let n=0;n<3;n++){
                   const level=y+.693+n*.612
                   if(level>2.424)continue
                   wallPhoto(0,level,.019,.362,.53,(j*3+n+(s>0?4:0))%14)
                }
                if(j%3===0){
                   B(0,y+2.044,.064,.357,.064,.171,bronze)
                   P(0,y+2.009,.104,.286,.107,m.glow,0,H)
                   wash(0,y+1.764,.121,1.035,1.236,0xde7e41)
                }
             })
          }
       }
       for(let j=0;j<4;j++){
          const y=1.965-j*.743,z=-1.212-j*1.465
          cylinder(C,y+.209,z,.012,.352,bronze,5)
          cylinder(C,y,z,.104,.139,m.glow,7)
          for(let n of S)cylinder(C,y+n*.076,z,.119,.019,bronze,7)
          wash(C,y,z+.063,.629,.638,0xeea658)
          wash(C,top+(z+.518)/D*Y+.027,z,1.49,.627,0xa66b36,true)
       }
    }
    function upholstery(){
       // +Z here points from the long-wall stage towards the rear aisle.
       B(0,-.078,3.486,11.676,.152,7.284,0x2a1917)
       B(0,2.874,3.501,11.676,.127,7.271,0x291715)
       B(0,1.413,-.055,11.681,2.93,.121,dark)
       B(0,1.413,7.064,11.681,2.93,.136,walnut)
       B(5.736,1.413,3.51,.154,2.93,7.291,dark)
       B(-5.851,1.413,2.603,.174,2.93,5.278,dark)
       B(-5.86,2.573,6.111,.214,.522,1.901,dark)
       for(let i=0;i<8;i++)for(let j=0;j<6;j++){
          const x=(i-3.5)*1.441,z=.592+j*1.171
          tile('board',x,.003,z,1.441,1.171)
          tile('tin',x,2.795,z,1.441,1.171,false)
       }
       for(let i=0;i<9;i++){
          const x=(i-4)*1.262
          B(x,2.717,3.472,.115,.141,6.987,walnut)
          G(x,0,6.974,pi,()=>{
            print('oak',0,.527,.014,1.261,1.049)
            print('curtain',0,1.864,.007,1.27,1.66)
            wallPhoto(0,1.781,.039,.579,.761,i)
            B(0,2.303,.148,.518,.046,.136,bronze)
            P(0,2.276,.153,.416,.099,m.glow,0,H)
            wash(0,2.047,.167,.813,.75,0xab6d3e)
          })
       }
       G(5.649,0,3.46,-H,()=>{
          for(let i=0;i<5;i++){
            let x=(i-2)*1.384
            print('oak',x,.529,.017,1.381,1.052)
            print('curtain',x,1.882,.02,1.38,1.645)
            wallPhoto(x,1.852,.079,.811,1.104,i+5)
          }
       })
       G(-5.733,0,2.596,H,()=>{
          for(let x of [-1.236,1.236])grid(x,1.554,.013,2.471,2.334,m.shelves,12)
          B(0,.513,.611,4.991,1.024,.687,walnut)
          B(0,1.061,.636,5.057,.074,.803,oak)
          for(let i=0;i<8;i++)print('oak',.61*(i-3.5),.511,.965,.577,.924)
          for(let i=0;i<12;i++){
             const x=.378*(i-5.5)
             cylinder(x,1.193,.346,.051,.21,i%3?green:bronze,7)
             cylinder(x,1.338,.346,.023,.137,brown,6)
          }
          for(let i of [-1.972,-.413,1.043,2.021]){
             cylinder(i,1.143,.834,.047,.099,m.glow,6)
             wash(i,1.118,.756,.613,.501,0xffbd62,true)
          }
       })
       for(let i of [-4.59,-1.204,2.24,4.912]){
          B(i,2.57,4.312,.137,.123,.511,dark)
          P(i,2.501,4.312,.089,.476,m.glow,0,H)
          wash(i,.021,4.345,1.71,2.501,0x86432a,true)
       }
       for(let z of [1.859,4.28,5.84])R(-5.711,2.586,z,5.638,2.586,z,.051,iron,7)
    }
    function stage(){
       const brick=m.spotwall??=new T.MeshBasicMaterial({map:m.brick.map,vertexColors:true})
       const spot=(x,y)=>{
          const key=.9*Math.exp(-.243*(x-.7)**2-.14*(y-1.712)**2)
          const rim=.416*Math.exp(-.551*(x+1.861)**2)
          return [new T.Color(0x251617),new T.Color(0xda6646),new T.Color(0xbc3454)]
             .reduce((c,v,i)=>i?c.lerp(v,i===1?key:rim):v)
       }
       const positions=[],texture=[],colors=[],indices=[]
       for(let j=0;j<=6;j++)for(let i=0;i<=36;i++){
          const x=(i-18)*.319,y=.279+j*.407,c=spot(x,y)
          positions.push(x,y,.049)
          texture.push(x*.256+2,y*.257)
          colors.push(c.r,c.g,c.b)
          if(!i||!j)continue
          const n=i+j*37;indices.push(n-38,n-37,n,n-38,n,n-1)
       }
       const wall=new T.BufferGeometry()
       for(let [name,v,size] of [['position',positions,3],['uv',texture,2],['color',colors,3]])wall.setAttribute(name,new T.Float32BufferAttribute(v,size))
       wall.setIndex(indices);k.add(wall,brick)
       for(let i=-5;i<=5;i++){
          print('oak',i*1.043,.504,.079,1.043,.948)
          if(abs(i)>2){
            wallPhoto(i*1.043,1.758,.131,.621,.822,abs(i)+(i<0?0:7))
            wash(i*1.043,1.923,.169,.868,1.111,0xc6472c)
          }
       }
       B(0,1.024,.093,11.461,.066,.135,burl)
       B(0,.772,.096,11.461,.039,.091,bronze)
       B(0,2.616,.084,11.46,.067,.161,oak)
       B(0,2.571,.129,11.46,.04,.064,bronze)
       B(0,.126,.857,4.593,.252,1.599,wine)
       B(0,.251,.867,4.638,.023,1.609,0x712027)
       B(0,.237,1.681,4.618,.042,.034,amber)
       print('oak',0,.119,1.663,4.597,.165)
       B(-.84,1.853,.121,1.633,.893,.094,walnut)
       B(-.84,1.851,.159,1.603,.86,.066,bronze)
       print('art',-.84,1.855,.203,1.519,.804)
       B(-1.431,.566,.372,1.673,.632,.477,0x211a19)
       B(-1.43,.894,.374,1.738,.053,.504,0x583723)
       B(-1.43,.663,.623,1.561,.347,.019,dark)
       for(let x of [-1.321,.43,1.936]){
          R(x,2.562,1.861,x,2.364,1.561,.112,iron,8)
          R(x,2.37,1.579,x,2.331,1.505,.107,m.glow,8)
          wash(x,2.336,1.652,.391,.421,x<0?0xda5241:0xffb277)
          wash(x,.268,.732,1.725,1.578,x<0?0xcf5234:0xea7d48,true)
       }
       person(.491,.265,.819,-.08,'vocal')
       cylinder(.633,.291,1.138,.132,.049,iron,11)
       cylinder(.633,.949,1.138,.014,1.328,lead,7)
       R(.635,1.605,1.138,.546,1.699,.983,.019,lead,6)
       R(.602,1.635,1.072,.528,1.721,.978,.026,dark,7)
       gem(.522,1.723,.964,.036,.037,.041,steel)
       for(let i=0;i<9;i++){
          const pt=j=>[.635+j*.173,.275,1.141+.154*sin(j*.77)]
          R(...pt(i),...pt(i+1),.008,dark,4)
       }
       for(let x of [1.493,1.817])for(let z of [.471,.762])R(x,.281,z,x,.951,z,.021,walnut,6)
       cylinder(1.653,.966,.617,.237,.081,oak,12)
       B(-2.412,.943,.528,.191,1.863,.581,lead)
       for(let y of [1.118,1.532])R(-2.421,y,.778,-2.421,y,.822,.123,black,9)
       for(let s of S){
          const x=s*2.671
          B(x,2.164,.341,.418,.719,.377,lead)
          for(let y of [2.016,2.33])R(x,y,.526,x,y,.564,.126,black,10)
          B(x,.52,.513,.454,1.039,.64,oak)
          cylinder(x,1.203,.538,.099,.344,bronze,8)
          for(let n=0;n<11;n++){
             const a=n*2.391,X=x+.169*sin(a),Z=.524+.111*cos(a),Y=1.504+.069*cos(a)
             R(x,1.279,.535,X,Y,Z,.009,bottle,4)
             gem(X,Y,Z,.068,.05,.051,[0xb43b41,0xcf9a65,0xd3763c][n%3])
          }
       }
    }
    function audience(){
       for(let s of S)for(let i=0;i<3;i++){
          const x=s*(1.088+1.409*i)
          for(let j=0;j<3;j++){
             const z=2.368+j*1.339
             B(x,.362,z,.068,.706,.068,lead)
             B(x,.713,z,1.219,.065,.513,walnut)
             B(x,.747,z,1.198,.016,.499,0x342322)
             B(x,.092,z,.644,.073,.316,lead)
             wash(x,.012,z,1.737,1.444,0x100807,true)
             if(i===1||j!==2){
                B(x,.821,z-.104,.137,.151,.055,bronze)
                print('valet',x,.817,z-.072,.126,.141)
             }
             cylinder(x,.831,z+.083,.056,.149,0x8f5935,7)
             gem(x,.913,z+.088,.041,.023,.039,m.glow)
             wash(x,.762,z+.05,.493,.501,0xf1964b,true)
             for(let t of S){
                const u=x+t*.306
                chair(u,z+.509,0,walnut)
                cylinder(u,.839,z+.011,.044,.17,j%2?0x743417:0x996440,7)
                cylinder(u,.921,z+.011,.042,.013,buff,7)
                if((j+3*i+t+s+1)%3===0)continue
                person(u,.006,z+.509,pi+max(-.562,min(.562,(u-.47)*.161)),'view',.4655,-.041)
             }
          }
       }
    }
    if(!m.cellar){
       let context,map
       phase(k,function marquees(){map=k.tex(1024,1024,g=>{context=g;placards(g)})},
          function headshots(){entrancePhotos(context)},function woodwork(){
             finishes(context);map.needsUpdate=true
             m.cellar=new T.MeshBasicMaterial({map})
          })
    }
    phase(k,street,dining,flight)
    G(-3.507,F,-13.431,H,()=>phase(k,upholstery,stage,audience))
 }
 function club(){
    G(-7.68,0,-8.66,H,()=>{
       const U=-1.905,A=-2.97,C=-.84,F=-3.77,D=6.84/22,DY=3.829/22
       phase(k,flyers,function stairway(){
          const dark=0x241c24,burgundy=0x5c253d
          B(U,.008,-.287,2.152,.102,.838,dark)
          for(let j=0;j<22;j++){
             const y=.059-DY*(j+1),z=-.68-(j+.5)*D
             B(U,y-.146,z,2.164,.297,D+.012,0x5c5045)
             B(U,y+.005,z+D*.42,2.135,.014,.051,j%5===0?m.glow:0x9c9689)
             for(let i=0;i<3;i++)B(U,y+.003,z-.079+.047*i,2.123,.005,.016,iron)
          }
          for(const s of S){
             const x=s<0?A-.061:C+.061
             B(x,-.693,-3.771,.142,6.236,7.57,dark)
             const a=U+s*.893
             R(a,1,-.519,a,F+1.009,-7.461,.029,0xb28753,7)
             for(let j=0;j<6;j++){
               const y=.997-j*.757,z=-.619-j*1.335
               R(a,y-.037,z,x,y-.112,z,.015,0x8c6049,5)
               G(x-s*.088,0,z,-s*H,()=>{
                  wash(0,y+.541,.031,2.427,2.219,j%2?0x4639a1:0x782946)
                  if(j===0||j===5||s===1&&j%2===0)return
                  gallery(.638,.76,y+.616,j%2?'music':'jazz')
               })
             }
             B(a,2.203,-.253,.061,.166,.721,burgundy)
          }
          quad([[A,2.311,-.537],[A,F+2.535,-7.535],[C,F+2.535,-7.535],[C,2.311,-.537]],black)
          for(let i=0;i<5;i++){
             const z=-.889-i*1.388,y=2.051-i*.724
             R(A,y,z,C,y,z,.047,iron,7)
             cylinder(U,y-.078,z,.122,.114,black,7)
             cylinder(U,y-.134,z,.112,.016,m.glow,8)
             wash(U,y-.136,z+.051,.78,.579,0xf4d89b)
             wash(U,.129+(z+.68)*DY/D,z,1.96,.461,0x9a6846,true)
          }
          B(U,1.191,-7.589,2.242,3.986,.192,black)
          whaBoard('house',U,.062,-7.481,1.961,1.576)
          B(U,2.369,-.327,2.151,.174,.671,black)
          B(1.19,F+1.478,-7.461,4.117,3.194,.182,dark)
          whaBoard('club',1.244,F+2.138,-7.361,1.651,.461)
       })
       const oak=0x552c25,blackwood=0x251919,upholstery=0x1a1821,carbon=0x19171b
       function hall(){
          B(0,-.091,-17.783,6.741,.176,20.967,0x2b2320)
          B(0,3.083,-17.858,6.773,.203,20.846,0x20181a)
          B(0,1.506,-28.296,6.777,3.156,.143,blackwood)
          for(let s of S){
             const x=s<0?-3.391:3.324
             B(x,1.492,-17.892,.167,3.088,20.919,blackwood)
             G(x-s*.095,0,-17.878,-s*H,()=>{
                crop(0,1.492,0,20.739,2.982,m.brick,0,0,5.257,.804,0x97462c)
                B(0,.496,.071,20.671,.969,.119,0x3b241f)
                B(0,.981,.105,20.687,.069,.11,0x673527)
                for(let j=0;j<11;j++){
                   if(s<0&&j>=3&&j<=7||s>0&&j<3)continue
                   G((j-5)*1.889,0,0,0,()=>gallery(.589,.729,1.863,'jazz'))
                }
             })
          }
          // The gangway follows the right-hand edge of the stage. Mixed
          // marble chips continue into the foyer and around the far bar.
          for(let i=0;i<11;i++)for(let j=0;j<3;j++){
             const v=i%2===0?0:1,u=(j+i)%2===0?0:1
             whaTop('stone',-2.216+j*2.206,.006,-8.461-i*1.881,2.206,1.881,u,v,1-u,1-v)
          }
          for(let z of [-8.089,-10.463,-12.875,-15.533,-22.277,-24.82,-27.542]){
             B(-.125,2.901,z,6.43,.106,.192,iron)
             for(let x of [-2.336,.768]){
                cylinder(x,2.785,z,.017,.253,black,5)
                k.add(new T.CylinderGeometry(.086,.199,.115,12).translate(x,2.648,z),0x433022)
                cylinder(x,2.594,z,.183,.018,m.glow,12)
                gem(x,2.56,z,.059,.057,.059,m.glow)
                wash(x,2.529,z+.089,.471,.501,0xffb852)
                wash(x,.023,z,2.616,2.132,0xae6035,true)
             }
          }
          for(let [x,y,r,col] of [[2.986,2.566,.081,0x9d2722],[2.662,2.818,.057,iron],[2.457,2.817,.043,steel],
             [1.521,2.663,.178,carbon],[.176,2.833,.067,iron],[-.136,2.827,.041,slate]]){
             R(x,y,-7.643,x,y,-28.134,r,col,10)
             for(let j=0;j<8;j++){
               const z=-8.434-j*2.683
               R(x,y,z,x,y,z+.074,r+.014,0x322b2c,8)
               if(r>.075)B(x,2.838,z,.024,.392,.031,iron)
             }
          }
          for(let z of [-8.139,-11.612,-15.241,-19.961,-24.074,-27.275]){
             R(2.986,2.566,z,3.218,2.194,z,.031,0x82211c,6)
             G(3.041,0,z,-H,()=>wash(0,1.978,0,1.71,1.765,0xd06135))
          }
          for(let x of [-.761,2.039])for(let t of [-1,1]){
             B(x+.357*t,2.121,-28.176,.153,.095,.161,iron)
          }
          B(.526,1.132,-28.121,1.413,2.27,.147,0x3d2e2b)
          B(1.012,1.031,-28.011,.051,.319,.083,bronze)
          B(.491,2.426,-28.124,.502,.193,.131,m.hot)
          B(.489,1.633,-28.035,.293,.244,.013,cream)
          for(let i=0;i<3;i++)P(.491,1.702-.058*i,-28.021,.162,.024,maroon)
          wash(.483,2.373,-27.967,.726,.544,0xef452d)
       }
       function foyer(){
          // Ticket case with glass return at the base of the stair.
          B(-2.41,.556,-10.69,1.591,1.078,.891,blackwood)
          B(-2.409,1.128,-10.691,1.728,.089,.992,carbon)
          B(-2.413,.584,-10.238,1.532,.89,.047,iron)
          for(let i=0;i<3;i++)grid(-2.901+i*.499,.677,-10.199,.419,.659,flyers(),5-i,4,2)
          P(-2.415,.614,-10.178,1.526,.911,m.glass)
          for(let t of S)B(-2.417+t*.727,1.862,-10.65,.043,1.396,.043,carbon)
          P(-2.417,1.882,-10.641,1.451,1.431,m.glass)
          whaBoard('music',-2.047,1.797,-11.054,1.889,2.213)
          for(let s of S)B(-2.414+s*.673,1.279,-10.455,.043,.271,.081,bronze)
          B(-2.391,1.295,-10.262,.486,.241,.034,black,.153)
          G(-3.267,0,-9.841,H,()=>{
            B(0,1.444,0,3.737,2.827,.106,carbon)
            whaBoard('music',0,1.623,.069,2.842,2.404)
          })
          // Small drinks counter and stools, clear of the gangway.
          B(2.151,.557,-11.159,.744,1.098,6.147,blackwood)
          B(2.151,1.115,-11.159,.942,.076,6.237,oak)
          R(1.627,.191,-8.182,1.627,.191,-14.152,.027,bronze,6)
          G(3.117,0,-11.115,-H,()=>{
             for(let j=-1;j<=1;j++)grid(2.057*j,1.941,.114,2.051,1.903,m.shelves,j===0?13:12)
             for(let y of [1.221,1.659,2.093])B(0,y,.206,6.073,.058,.192,blackwood)
             for(let i=0;i<25;i++){
                const x=(i-12)*.222
                cylinder(x,1.821,.217,.057,.266,i%2?green:0x592822,6)
                cylinder(x,1.992,.217,.031,.097,bronze,6)
                cylinder(x,1.826,.217,.059,.094,i%3?buff:stone,6)
             }
          })
          for(let j=0;j<5;j++){
             const z=-8.773-j*1.174
             whaTop('table',2.136,1.155,z-.042,.921,1.174)
             cylinder(1.372,.393,z,.044,.762,steel,7)
             cylinder(1.372,.747,z,.203,.103,0x582327,11)
             cylinder(1.372,.051,z,.241,.053,iron,9)
             cylinder(1.817,1.241,z,.044,.164,j%2?bottle:bronze,7)
             cylinder(1.817,1.335,z,.029,.051,bronze,7)
          }
          for(let j=0;j<7;j++){
             const a=j*2*pi/7,x=-1.874+.37*sin(a),z=-9.382+.37*cos(a)
             R(-1.874,2.827,-9.382,x,2.429,z,.016,0x876341,5)
             gem(x,2.411,z,.039,.043,.044,m.glow)
          }
          wash(-1.857,2.389,-8.974,1.302,1.247,0xffbc75)
       }
       function drinks(x,y,z,n){
          cylinder(x,y+.078,z,.047,.157,n%2?0x6a391c:0xa47631,7)
          cylinder(x,y+.152,z,.048,.021,cream,7)
          cylinder(x,y+.164,z,.044,.004,0xc58b59,7)
          if(n%3===0){
             cylinder(x+.156,y+.073,z+.138,.048,.115,bronze,7)
             cylinder(x+.156,y+.142,z+.138,.046,.024,m.glow,7)
             wash(x+.156,y+.027,z+.113,.367,.276,0xf2af59,true)
          }
       }
       function booths(){
          B(2.233,.074,-20.887,1.946,.139,12.487,oak)
          B(1.226,.136,-20.881,.039,.047,12.43,0xad7443)
          for(let i=0;i<6;i++){
             const z=-15.738-2.053*i
             const cushion=0x282329
             for(let s of S){
                B(2.234,.353,z+s*.638,1.706,.417,.571,upholstery)
                B(2.234,.544,z+s*.614,1.705,.112,.569,cushion)
                B(2.236,.737,z+s*.875,1.711,.839,.142,cushion)
                B(2.234,1.151,z+s*.884,1.746,.059,.163,blackwood)
                for(let j=0;j<7;j++){
                   B(1.539+j*.227,.898,z+s*.79,.014,.35,.034,0x151218)
                }
             }
             for(let x of [1.409,3.043])B(x,1.371,z+.878,.034,.478,.039,steel)
             B(2.236,1.629,z+.879,1.675,.032,.034,iron)
             P(2.236,1.379,z+.884,1.614,.477,m.glass)
             B(2.296,.873,z,1.564,.071,.571,oak)
             whaTop('table',2.297,.911,z,1.567,.562)
             cylinder(2.331,.533,z,.052,.783,iron,7)
             drinks(1.918,.913,z-.059,i)
             drinks(2.573,.913,z+.053,i+2)
             if(i===1||i===3||i===5)wash(2.203,.929,z,1.671,.584,0x854588,true)
          }
          for(let i=0;i<4;i++){
             const z=[-12.269,-14.327,-23.486,-25.874][i]
             B(-1.732,.744,z,2.911,.072,.632,oak)
             for(let t of S){
                B(-1.732+t*1.143,.367,z,.093,.732,.081,blackwood)
                B(-1.732+t*1.03,.537,z,.462,.052,.067,blackwood)
                B(-1.726,.213,z+t*.593,2.83,.394,.444,upholstery)
                B(-1.726,.425,z+t*.557,2.839,.097,.461,0x33252a)
                B(-1.726,.614,z+t*.813,2.84,.796,.141,upholstery)
                B(-1.726,1.019,z+t*.806,2.893,.043,.149,oak)
             }
             whaTop('table',-1.732,.782,z,2.882,.616)
             for(let j=0;j<3;j++)drinks(-2.761+j*.941,.783,z+.101*(j%2),j+i)
             wash(-1.739,.799,z,2.756,.571,i<2?0xb35c23:0x4f54b8,true)
          }
          for(let z of [-15.411,-22.167]){
             R(-3.174,1.119,z,-.472,1.119,z,.034,0xad7550,6)
             for(let x of [-.447,-1.855,-3.143])R(x,.134,z,x,1.118,z,.024,bronze,6)
          }
       }
       function kit(){
          const trim=0xaa9e93,lacquer=0x7e2737
          R(.233,.919,.566,.233,.919,1.249,.441,lacquer,24)
          R(.233,.919,1.228,.233,.919,1.272,.451,trim,24)
          R(.233,.919,1.268,.233,.919,1.283,.404,black,24)
          whaBoard('club',.233,.919,1.291,.557,.163)
          for(let i=0;i<8;i++){
             const a=i*pi/4,x=.233+.424*sin(a),y=.919+.424*cos(a)
             R(x,y,1.041,x,y,1.248,.013,steel,5)
          }
          for(let s of S){
             const X=.246+s*.406
             cylinder(X,1.336,1.014,.196,.294,lacquer,12)
             cylinder(X,1.486,1.014,.199,.026,cream,12)
             cylinder(X,1.197,1.014,.203,.029,trim,12)
             const x=.237+s*.807
             cylinder(x,1.054,.662,.014,1.199,trim,6)
             cylinder(x,1.698,.662,.317,.013,0xc69749,16)
             cylinder(x,1.725,.662,.067,.033,0xc69749,10)
             for(let t of S)R(x,.73,.662,x+.22*t,.456,.694,.014,steel,5)
          }
          cylinder(.264,.79,.332,.121,.119,black,8)
          for(let s of S)R(-1.893+s*.527,.461,1.754,-1.893-s*.391,1.444,1.754,.029,iron,6)
          B(-1.893,1.465,1.754,1.375,.119,.364,0x9a1826)
          for(let j=0;j<38;j++){
             const X=-2.499+j*.0325
             B(X,1.536,1.693,.03,.019,.151,cream)
             if(j%7!==2&&j%7!==5)B(X+.013,1.557,1.738,.016,.023,.076,iron)
          }
          for(let j=0;j<11;j++)B(-2.491+.113*j,1.54,1.851,.023,.029,.023,j%3?iron:m.hot)
          R(-1.318,.457,1.071,-1.318,1.756,1.071,.014,iron,6)
          R(-1.318,1.734,1.071,-1.851,1.855,1.258,.011,steel,5)
          R(-1.781,1.833,1.222,-1.89,1.858,1.273,.033,black,7)
       }
       function guitarStand(){
          B(2.003,.854,.817,.744,.817,.473,black)
          B(2.004,.792,1.064,.677,.588,.044,0x383238)
          R(2.003,.826,1.091,2.003,.826,1.103,.211,0x151318,16)
          for(let i=0;i<7;i++)gem(1.736+i*.087,1.177,1.063,.021,.022,.019,i%2?gold:steel)
          for(let s of S)R(1.704,.791,1.632,1.704+.317*s,.451,1.776,.019,ink,6)
          R(1.704,.458,1.634,1.941,1.638,1.479,.017,iron,5)
          for(let [x,y,r] of [[1.716,.714,.189],[1.792,.927,.149]]){
             R(x,y,1.616,x,y,1.72,r,0x9a3122,14)
             R(x,y,1.715,x,y,1.731,r*.91,0xbf5523,14)
          }
          R(1.749,.862,1.721,2.064,1.861,1.719,.04,0x9b6036,6)
          R(1.761,.846,1.764,2.041,1.791,1.759,.024,0x3a211b,5)
          B(1.734,.736,1.736,.137,.048,.024,steel,0,0,-.3)
          R(1.725,.719,1.789,2.089,1.926,1.781,.004,cream,4)
          for(let i=0;i<6;i++){
             const x=2.029+.013*i,y=1.76+.035*i
             R(x-.038,y,1.703,x+.038,y,1.712,.009,steel,5)
          }
       }
       function performance(){
          // The stage sits across the long side, facing booths on the
          // raised north platform. Keep its entire eastern gangway clear.
          B(0,.218,1.527,6.296,.436,3.021,0x201e26)
          B(0,.417,3.014,6.286,.046,.077,bronze)
          B(0,.253,3.042,6.119,.028,.024,iron)
          for(let j=0;j<39;j++){
             const pt=(i,y)=>[(i-19.5)*.156,y,.153+.029*cos(i*.964)]
             quad([pt(j,.367),pt(j+1,.367),pt(j+1,2.881),pt(j,2.881)],m.wha,...whaUV('silk',j/39,0,(j+1)/39,1))
          }
          for(let x of [-2.898,2.815]){
             whaBoard('silk',x,1.66,.217,.521,2.505)
             B(x,1.563,.189,.529,2.379,.047,blackwood)
          }
          B(.026,2.514,.292,2.511,.523,.126,iron)
          whaBoard('club',.026,2.514,.366,2.434,.452)
          wash(.017,2.516,.402,2.289,.539,0xffa356)
          for(let y of [2.717,2.865])R(-2.839,y,2.457,2.841,y,2.457,.031,steel,6)
          for(let i=0;i<19;i++){
             const x=-2.835+i*.298
             R(x,2.856,2.457,x+.148,2.711,2.457,.013,slate,4)
             R(x+.298,2.856,2.457,x+.148,2.711,2.457,.013,slate,4)
          }
          for(let s of S){
             B(s*2.702,.946,.519,.559,1.008,.476,ink)
             for(let y of [.759,1.167])R(s*2.702,y,.768,s*2.702,y,.819,.188,black,12)
             B(s*1.287,.579,2.713,.607,.321,.363,0x141521,0,-.418)
             B(s*2.493,2.531,2.283,.491,.52,.508,black)
             for(let j=0;j<3;j++){
                const x=s*(.47+j*.622)
                R(x,2.734,2.473,x,2.492,2.262,.099,iron,8)
                R(x,2.519,2.288,x,2.481,2.249,.089,j%2?m.hot:m.blue,8)
                wash(x,2.444,2.494,.418,.546,j%2?0xda263b:0x435efa)
             }
             wash(s*1.484,.441,1.603,3.289,2.94,s>0?0x9347c7:0x4555c6,true)
             wash(s*1.612,1.608,.259,2.272,2.347,s>0?0xe585c6:0x8f79ff)
          }
          kit();guitarStand()
          cylinder(.323,.468,2.666,.128,.038,iron,10)
          cylinder(.323,1.147,2.667,.017,1.348,steel,6)
          R(.323,1.792,2.667,.156,1.921,2.416,.019,iron,7)
          R(.224,1.877,2.521,.156,1.929,2.376,.034,black,7)
          gem(.149,1.934,2.358,.038,.039,.044,steel)
          for(let i=0;i<16;i++){
             const pt=j=>[.325-.157*j,.449,2.691-.341*sin(j*.479)]
             R(...pt(i),...pt(i+1),.008,iron,4)
          }
       }
       G(0,F,0,0,()=>{
          phase(k,hall,foyer,booths)
          G(-3.312,0,-18.798,H,()=>phase(k,performance))
       })
    })
 }
 // Static spill lighting shares a single radial opacity map. Directional shadows
 // remain live, while indoor pools and contact marks require no additional lights.
 function wash(x,y,z,w,h,c,flat=false){
    const glow=m.halo??=new T.MeshBasicMaterial({map:k.tex(96,96,(g,w,h)=>{
       const gr=g.createRadialGradient(48,48,0,48,48,48)
       ;[.49,.223,.109,.031,0].forEach((alpha,i)=>gr.addColorStop(i*.25,'rgba(255,255,255,'+alpha+')'))
       g.fillStyle=gr;g.fillRect(0,0,w,h)
    }),vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
    if(flat)quad([[x-w/2,y,z+h/2],[x+w/2,y,z+h/2],[x+w/2,y,z-h/2],[x-w/2,y,z-h/2]],glow,0,0,1,1,c)
    else crop(x,y,z,w,h,glow,0,0,1,1,c)
 }
 function tables(w,id){
    const people=id!==128,x=terraces[id]
    seats(x,4.024,people)
    for(let j=0;j<3;j++){
       let X=x+(j-1)*1.37
       B(X,.494,1.564,.046,.987,.044,iron)
       if(j<2){
         B(X+.684,.873,1.567,1.373,.05,.064,iron)
         P(X+.684,.486,1.565,1.29,.631,green)
         text(id===114?'saigon':id===93?'denino':id===109?'wagon':id===128?'pommes':'groove',X+.684,.517,1.588,1.151,.221)
       }
    }
    wash(x,.018,.851,5.7,2.145,0x0e0d0c,true)
 }
 function conduit(w,kind,id){
    if(kind==='law'||kind==='georgian'||kind==='wilf')return
    const s=id%3===2?-1:1,X=s*(w/2-.253)
    if(id!==115&&id!==117){
       B(X,1.41,.234,.21,.276,.144,steel)
       B(X,1.418,.304,.182,.148,.056,slate)
       B(X,2.698,.214,.043,2.451,.041,stone)
       B(X,.636,.266,.204,.204,.232,ruby)
       R(X,.636,.403,X,.636,.578,.064,bronze,7)
       B(X,.893,.173,.252,.127,.092,red)
    }
    const A=-s*(w/2-.228)
    R(A,3.67,.133,A,4.33,.133,.03,iron,4)
    R(A,3.873,.069,A,3.932,.496,.024,iron,5)
    B(A,3.898,.493,.193,.094,.242,ink)
    P(A,3.843,.493,.145,.189,m.glow,0,H)
    if([113,125,128,109,107,114,93].includes(id)){
       const L=min(w,7.638),x=id===113?3:0
       for(let j=0;j<11;j++){
          const X=x+L*(j/11-.5),bend=i=>2.681+.263*(2*i/11-1)**2
          R(X,bend(j),1.236,X+L/11,bend(j+1),1.236,.011,iron,3)
          B(X,bend(j)-.048,1.236,.079,.108,.079,m.glow)
          wash(X,bend(j)-.057,1.301,.327,.372,0xffc96e)
       }
    }
 }
 // Slim shopfronts on the old tenement lots. Keep adjacent tenants intact.
 function counterRoom(key,{w,h,depth:D}){
    const club=key==='gv',F=club?maroon:green,A=club?ink:cream,t=w/2
    B(0,.007,-D/2,w,.063,D,brown)
    for(let j=0;j<26;j++)B(0,.032,-D*(j+.5)/26,w,.016,D/26-.004,[0x89533a,0x855439,0x7a4831,0x8c593d][j%4])
    B(0,h+.061,-D/2,w,.059,D,club?black:limestone)
    B(0,h/2,-D+.067,w,h+.091,.133,A)
    for(const s of S){
       B(s*(t-.059),h/2,-D/2,.118,h+.091,D,A)
       B(s*(t-.132),.481,-D/2,.062,.91,D,club?brown:teal)
       B(s*(t-.169),.912,-D/2,.05,.061,D,bronze)
       B(s*(t-.139),.112,-D/2,.104,.143,D,ink)
       for(let j=0;j<3;j++)G(s*(t-.121),0,-.79-j*1.05,-s*H,()=>gallery(.89,.94,1.652))
       const x=s*(t+.738)*.5
       P(x,1.46,-.058,t-.744,1.823,m.glass)
       B(x,.29,-.046,t-.74,.561,.183,F)
       B(x,2.653,-.045,t-.74,.59,.155,F)
       B(s*.746,1.378,-.041,.088,2.78,.19,F)
       B(s*.763,1.08,.084,.024,.482,.082,bronze)
       B(s*((t-.742)*.5+.742),1.275,-.039,t-.789,.027,.054,bronze)
       P(x,1.351,.009,.309,.192,cream)
       for(let j=0;j<4;j++)P(x,1.406-.036*j,.019,.224-.009*j,.012,ink)
    }
    B(0,2.621,0,w-.031,.711,.17,F)
    B(0,2.289,.11,w-.052,.037,.059,bronze)
    B(0,1.742,-D+.16,w-.268,2.66,.092,club?brown:limestone)
    text(key,0,2.597,-D+.224,w-.453,.674,true)
    B(0,.531,-3.823,w-.339,1.01,.684,F)
    B(0,1.066,-3.811,w-.214,.095,.78,club?mahogany:chalk)
    for(let i=-8;i<=8;i++)B(i*(w-.512)/16,.553,-3.464,.043,.898,.029,club?0x813d35:0x557465)
    B(0,.188,-3.411,w-.287,.024,.026,bronze)
    B(.551,1.152,-3.85,.326,.078,.19,iron)
    B(.551,1.258,-3.85,.078,.183,.059,black)
    B(.551,1.365,-3.849,.403,.236,.067,black)
    for(const side of S)for(let j=0;j<3;j++){
       const x=side*(t-.742),z=-.759-j*1.347
       lamp(x,2.668,z,h-2.63,club?m.hot:m.glow)
       wash(x,2.509,z+.151,.825,.662,club?0xfa954b:0xffdb9a)
       wash(x,.049,z,1.461,1.426,club?0x94522f:0xe7b06a,true)
    }
    wash(0,.053,-3.344,w,1.045,0x100c07,true)
    wash(.529,1.116,-3.825,.808,.39,0x160b06,true)
    wash(-.533,1.118,-3.791,.917,.516,0x26120b,true)
    if(club){
       for(let j=-10;j<=10;j++)B(j*.136,1.301,-D+.296,.128,1.918,.085,j%2?0x772128:0x922a31)
       for(let s of S)for(let j=0;j<9;j++)cylinder(s*1.355,.761+.24*j,-D+.312,.049,.088,m.glow,7)
       for(let side of S){
          B(1.291*side,1.622,-3.77,.036,1.04,.037,bronze)
          cylinder(1.291*side,1.124,-3.77,.128,.026,gold,10)
          cylinder(1.291*side,2.102,-3.77,.204,.252,m.hot,10)
          for(let y of [1.97,2.23])cylinder(1.291*side,y,-3.77,.208,.019,bronze,10)
          wash(1.291*side,2.102,-3.534,.868,.792,0xe5b765)
       }
       for(let j=0;j<12;j++)B(-.461+j*.002,1.117+j*.008,-3.729,.371,.007,.237,j%2?buff:cream)
       P(-.431,1.217,-3.719,.337,.16,maroon,0,-H)
    }else{
       for(let j=0;j<3;j++){
          B(0,1.126+j*.394,-D+.344,w-.431,.047,.241,bronze)
          for(let i=-7;i<=7;i++){
             const y=1.152+j*.394,d=.141+((i*i+j)%6)*.023
             cylinder(i*.2,y+d*.5,-D+.348,.071,d,[ochre,brown,red,cream,green][(i+10+j)%5],7)
             cylinder(i*.2,y+d,-D+.348,.073,.024,bronze,7)
             P(i*.2,y+d*.453,-D+.271,.092,d*.315,chalk)
             P(i*.2,y+d*.451,-D+.266,.057,.009,brown)
          }
       }
       for(let i=0;i<4;i++){
          cylinder(-1.11+i*.295,1.173,-3.696,.132,.112,steel,10)
          for(let j=0;j<7;j++)gem(-1.11+i*.295+r()*.143-.071,1.219+r()*.065,-3.76+r()*.116,.045,.051,.052,[ochre,green,clay,red][i])
       }
    }
 }
 function entryPanel(key,W,lo,{room,shift}){
    const stamp=key==='93'?'denino':key,[,,col,cloth]=tenant[stamp]
    const top=room.head+.04
    for(let side of S){
       const w=(W-room.w)/2-side*shift
       // Return the jamb 26 mm over the room reveal. A flush side here
       // flickered through the glass when looking up the block from 117.
       B(side*((W-w)*.5-.013),lo/2,-.12,w+.026,lo,.28,col)
       B(side*(W/2-.064),lo/2,.023,.119,lo,.181,col)
    }
    if(room.manual)counterRoom(key,room)
    B(0,(lo+top)/2,-.082,W-.022,lo-top+.032,.252,col)
    B(0,lo-.376,.054,W-.021,.762,.284,col)
    text(stamp,0,lo-.38,.209,W-.182,.701,true)
    if(['pear','denino','ben','gv'].includes(stamp))blade(stamp,-W*.5+.25,lo+.593,.836,1.294,.792)
    if(cloth)awning(stamp,0,W-.083,lo-.618,min(1.13,.416+W*.174),abs(cloth))
 }
 function frontage(a,d,h,n,count,shops,kind,id,lo,ret,venues){
    frame(a,d,w=>{
       upper(w,n,count,lo,h,id,kind,ret)
       if(far)return
       if(!shops)return
       const keys=shops.split(' '),widths=widthsFor(id,ret,w,keys)
       let left=-w*.5
       if(near)shade(0,w)
       for(let [i,key] of keys.entries()){
          const W=widths[i]
          G(left+W/2,0,0,0,()=>{
             if(!near){
               P(0,lo/2,.073,W,lo,ink)
               text(key,0,lo-.46,.184,W-.067,.747)
             }else if(key==='minetta'||key==='minettaLane')tavern(W,lo,ret)
             else if(key==='wha'||key==='whaLane')whaExterior(W,lo,ret)
             else if(key==='reggio'||key==='olive'){
                // Queue long interiors after this lot's masonry has finished.
                // Atomic previews and cancellable builds then emit the same
                // draw order and cross material page boundaries identically.
                const x=left+W/2,fit=key==='reggio'?reggio:olive
                venues.push(()=>frame(a,d,()=>G(x,0,0,0,()=>fit(W,lo))))
             }
             else if(['law','wilf','georgian','university'].includes(kind)||key==='131')academic(W,lo,key,id,ret)
             else if(!ret&&rooms.has(key))entryPanel(key,W,lo,rooms.get(key))
             else panel(key,W,lo,id)
          })
          left+=W
       }
       if(near&&!ret){
          if([109,114,128,93].includes(id))tables(w,id)
          conduit(w,kind,id)
       }
       if(near)B(0,lo-.016,.131,w+.039,.174,.438,kind==='law'?cream:kind==='wilf'?red:ink)
    })
 }
 function lot(row){
    const [bin,id,i,j,h,n,N,c,shop,kind]=row,p=polys[bin]
    if(!p)return
    const lo=floorHeight(id)
    const sides=[[i,j,N,shop],...returns[id]||[]]
    const open=sides.filter(e=>e[3]).map(([a,b])=>corners(p[a],p[b]))
    if(id===139){
       wall(p,-.25,7.6,c,open,lo)
       wall([p[6],p[7],p[10],[-31.89,-97],[-25.08,-97],[-25.02,-120.64]],7.601,21,c)
       wall([[-14.22,-90.61],p[10],[-31.89,-97],[-25.08,-97],[-25.02,-120.64],[-14.18,-120.08]],21.01,24.5,c)
       B(-20.48,26.15,-117.58,9.11,3.3,5.21,red)
    }else if(id===134){
       wall(p,-.251,6.42,c,open,lo)
       wall([p[3],p[4],...p.slice(5,23),[60.76,-31.11],[51.85,-31.09],[51.82,-29.16],[35.9,-27.86],[35.88,-22.99]],6.425,h,c)
       const q=[[13.44,-44.4],[13.42,-35.68],[24.56,-35.67],[24.56,-23.28],[35.89,-23],[35.9,-27.86],[44.96,-26.85],[44.96,-29.17],[51.82,-29.16],[51.85,-31.09],[60.76,-31.11],[60.76,-42.2],[57.43,-42.18],[57.44,-43.03],[50.79,-43.04],[50.79,-44.33]]
       wall(q,h+.002,33.3,c)
       wall([[24.58,-38.36],[24.56,-29.08],[30.34,-29.07],[30.34,-26.09],[35.89,-26.07],...q.slice(5,12),[57.43,-42.18],[57.44,-39.92],[50.79,-39.94],[50.79,-38.71]],33.31,42,c)
       B(32.72,44.75,-35.912,16.22,5.508,4.369,red)
       if(!far){
          frame(q[0],q[1],w=>{for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)grid(i*2.81,21.34+3.42*j,.184,1.47,1.805,m.sash,5,6,2)})
          frame(q[15],q[0],w=>{for(let j=0;j<4;j++)for(let i=-6;i<=6;i++)grid(i*2.795,21.34+3.42*j,.184,1.47,1.805,m.sash,5,6,2)})
       }
    }else wall(p,-.255,h,c,open,lo)
    const venues=[]
    for(let [a,d,N,key] of sides)frontage(p[a],p[d],h,n,N,key,kind,id,lo,a!==i,venues)
    if(!near||id===139||id===134)return
    const [x,z,yaw,w]=corners(p[i],p[j])
    G(x,h,z,yaw,()=>{
       if(id===121)B(1.251,1.196,-5.09,4.05,2.4,3.077,ochre)
       if(n>3){
         B(w*.293,.763,-4.252,1.028,1.521,1.821,c)
         B(w*.293,1.536,-4.252,1.164,.132,1.926,stone)
         if(id%2)B(-w*.268,.462,-4.298,1.655,.938,2.21,steel)
       }
       if([121,113,103,114,126,140].includes(id)){
         const X=id===121?-6:0,z=id===121?-3.78:-9.633
         for(let s of S)for(let t of S)B(X+s,1.051,z+t,.146,2.156,.146,iron)
         R(X,2.086,z,X,5.718,z,1.648,brown,16)
         for(let j=0;j<6;j++)R(X,2.38+j*.604,z,X,2.435+j*.604,z,1.692,iron,16)
         k.add(new T.ConeGeometry(1.763,1.057,16).translate(X,6.213,z),roof)
       }
    })
    for(const build of venues)build()
 }
 function stoopAprons(){
    const slab=m.stoop??=new T.MeshStandardMaterial({roughness:.914,vertexColors:true,map:k.tex(256,256,g=>{
      const rng=k.rng(29374)
      g.fillStyle='#aaa39a';g.fillRect(0,0,256,256)
      for(let i=0;i<300;i++){
        const x=rng()*256,y=rng()*256,a=14+rng()*16
        g.fillStyle=i%2?'#33251f06':'#fff9e806'
        g.fillRect(x,y,a,a*.714)
      }
      grain(g,256,.45,0);grain(g,256,.36,1)
      g.fillStyle='#4935295e';g.fillRect(0,0,1.8,256);g.fillRect(0,0,256,1.9)
      g.fillStyle='#fcf8f02f';g.fillRect(0,2,256,1);g.fillRect(2,0,1,256)
    })})
    slab.map.wrapT=T.RepeatWrapping
    const rng=k.rng(88)
    for(let [a,d,lo,hi] of aprons){
       const h=.012
       for(const s of S){
         P(s<0?a:d,h-.132,(lo+hi)*.5,hi-lo,.264,0x807971,s*H)
         P((a+d)*.5,h-.132,s<0?lo:hi,d-a,.264,0x807971,s<0?pi:0)
       }
       const n=Math.round((hi-lo)/1.58),step=(hi-lo)/n
       for(let j=0;j<n;j++){
         const v=lo+step*j,U=v+step
         quad([[a,h,U],[d,h,U],[d,h,v],[a,h,v]],slab,0,0,1,1,[0xeeeeec,0xe1e0dc,0xdbdad6,0xf2f2f3,0xe7e7e5][floor(rng()*5)])
       }
    }
 }
 G(b.x,0,b.z,b.ry,()=>{
    if(!far)phase(k,stoopAprons)
    if(near&&polys[1008748])phase(k,whaSheet)
    phase(k,...lots.map(row=>function premises(){lot(row)}))
    if(near)phase(k,club,function alley(){
       // Alley between the former stable and the Roman brick corner building.
       G(-7.772,0,-20.868,H,()=>{
          B(0,1.67,-.691,2.166,3.367,.144,ink)
          B(0,3.032,-.212,2.12,.149,.998,iron)
          for(let j=-6;j<=6;j++)B(j*.157,1.506,-.174,.048,3.05,.067,iron)
          for(let y of [.32,1.442,2.81])B(0,y,-.151,2.062,.093,.084,stone)
          B(.358,.789,.194,.677,1.614,.611,slate)
          B(.359,1.237,.484,.57,.588,.139,iron)
          P(.359,1.279,.562,.389,.274,blue)
          B(.358,.763,.517,.512,.122,.169,black)
          B(.358,.901,.48,.463,.068,.081,stone)
          plaque('atm',.292,2.183,.111,1.252,.434)
          B(.328,2.495,-.076,.081,.601,.067,black)
       })
    })
 })
 if(near&&k.portals?.build)G(0,-grade,0,0,()=>{
   for(const {room} of rooms.values())if(!room.manual)phase(k,function shop(){k.portals.build({room})})
 })
}
const shopsByBin={1008695:'antares',1008733:'gv',1008690:'butter',1008746:'ben',1008748:'wha',
  1008692:'thelewala',1008691:'playa',1077802:'pear',1084932:'93',1008715:'maestro'}
const rooms=new Map()
const floorHeight=id=>id===140?5.28:id===139?4.35:id===115?3.963:id===117?3.777:id===130?4.18:id===121?3.714:id===113?3.621:3.641+(id%4)*.117
const widthsFor=(id,ret,w,keys)=>id===121&&!ret?[3.311,6.538,2.44,4.163,4.032,w-20.484]:keys.map(()=>w/keys.length)
let grade=0
function register(k,b,site){
 rooms.clear()
 grade=k.height?.(b.x,b.z)||0
 const ignored=new Set(['1008746','1008747','1008748'])
 for(let [bin,id,i,j,,,,,names] of lots){
    const key=shopsByBin[bin],src=key&&k.originalPortals?.byBin(String(bin)),p=survey[bin]
    if(!src||!p||!window.CityShopRooms)continue
    const [a,t,angle,width]=corners(p[i],p[j]),keys=names.split(' '),at=keys.indexOf(key)
    const widths=widthsFor(id,false,width,keys),W=widths[at]
    const narrow=key==='gv'||key==='thelewala',club=key==='wha'
    const w=club?2.02:min(src.w,W-(key==='ben'?1.29:.253)),slack=(W-w)/2-.113
    const center=widths.slice(0,at).reduce((v,n)=>v+n,0)+(W-width)*.5
    const ry=club?b.ry+H:angle+b.ry,c=cos(ry),s=sin(ry)
    // Keep the surveyed position within the correct tenant and off the jambs.
    const [U]=local([b.x,b.z,ry],src.x,src.z)
    const shift=narrow||club?0:max(-slack,min(slack,U-a*cos(angle)+t*sin(angle)-center))
    const q=club?[-7.68,-6.755,H]:[a+cos(angle)*(center+shift),t-sin(angle)*(center+shift),angle]
    const x=b.x+q[0]*cos(b.ry)+q[1]*sin(b.ry),z=b.z+q[1]*cos(b.ry)-q[0]*sin(b.ry)
    const floor=club?-3.77:.04,h=club?3.76:floorHeight(id)-.105
    const room={...src,x,z,ry,c,s,w,h,y:grade+floor,head:club?2.21:min(src.head,h-.715),
       depth:club?23:narrow?5.42:src.depth,landmark:true,manual:narrow||club}
    if(club)Object.assign(room,{entryY:grade+.059,gap:.41,staff:[],walls:[]})
    else if(narrow)Object.assign(room,{staff:[{x:.44,z:-4.64,y:0,ry:0}],walls:[[-w/2,-5.42,w/2,-3.47]]})
    else room.walls=CityShopRooms.walls(room)
    ignored.add(src.id)
    rooms.set(key,{room,shift,q,floor})
    ;(k.landmarkRetail??=[]).push(room)
 }
 site.ignoreBins=[...ignored]
}
function roomHit(x,z,block){
 if(abs(x)<5.1||abs(x)>20||z< -54||z>99)return
 for(let [key,{room:p,q,floor}] of rooms){
    if(key==='wha'||abs(z-q[1])>p.w)continue
    const [u,v]=local(q,x,z)
    if(abs(u)<p.w*.5&&v>=-p.depth&&v<.18){
       if(!block)return floor
       if(v>-.221)return abs(u)>.535
       return abs(u)>p.w*.5-.19||v<.21-p.depth||p.walls.some(([l,t,r,b])=>u>l-.164&&u<r+.164&&v>t-.164&&v<b+.164)
    }
 }
}
const terraces={109:-1.076,114:-.82,128:.98,93:-4.317}
let survey,door,patios,cellar
function init(k,b){
 survey=rings(b)
 cellar=survey[1008747]&&corners(survey[1008747][0],survey[1008747][5])
 register(k,b,this)
 patios=[]
 for(let [bin,id,i,j] of lots)if(id in terraces&&survey[bin]){
    const p=survey[bin],q=corners(p[i],p[j])
    patios.push([q,terraces[id]])
 }
 const p=survey[1008746]
 if(!p)return
 const [x,z,angle,w]=corners(p[13],p[10]),u=3.311+6.538*.5-w*.5
 door=[x+u*cos(angle),z-u*sin(angle),angle]
}
const inside=(v,a,b)=>a<=v&&v<=b
// Repair short voids left by road and path polygons along the surveyed
// building line. Stop before each crossing, the terrain climb and Wha's steps.
const aprons=[
 [-7.39,-5.09,-120,-68],[-7.18,-5.13,-50.51,-22.21],[-7.51,-5.41,-21.908,-7.86],
 [-6.995,-5.41,-7.86,-5.494],[-7.41,-5.44,5,98.54],
 [6.27,8.792,-120,-67.2],[6.29,7.652,-44.42,99]
]
// One source of truth for visible floors and collisions. The upstairs cafe
// ends just shy of the downstairs room so a jump into either room also
// resolves from a standing position elsewhere in the city.
function atOlive(x,z){
 if(!cellar||x< -27.21||x> -6.19||z< -20.45||z> -11.996)return
 const [u,v]=local(cellar,x,z),C=2.765
 if(abs(u)>cellar[3]*.5||v>1.181||v< -19.269)return
 if(v>=0){
    if(abs(u-C)<.612)return v<.283?.065:.012
    if(abs(u+1.441)<.595&&v<.697)return v>.437?.078:.158
    if(inside(u,-.744,1.967)&&v<.926)return false
    if(v<.483&&(abs(u-C)<.984||abs(u+1.432)<.791))return false
    return
 }
 if(v>=-8.183&&abs(u-C)<.596){
    if(v>=-.518)return .065
    return .065-3.335*min(1,(-v-.518)/6.305)
 }
 if(v> -6.382){
    if(v> -1.388)return inside(u,-1.746,-.946)?.155:false
    if(u>1.482||u< -3.014||v< -6.117)return false
    if(v< -4.161&&u>-.997)return false
    for(let z of [-1.441,-3.295,-5.147])if(u< -1.659&&abs(v-z)<.649)return false
    for(let z of [-1.444,-3.082])if(u>-.164&&abs(v-z)<.657)return false
    return .155
 }
 if(v< -7.853)return lowerRoom(u,v)
 return false
}
function lowerRoom(u,v){
 const x=-13.431-v,z=u+3.507
 if(x< -5.454||x>5.352||z>6.665||z<.983)return false
 if(z>5.988||abs(x)<.294&&z>1.915||x>4.761&&z>1.029)return -3.27
 return false
}
function walk(x,z){
 const at=atOlive(x,z)
 if(Number.isFinite(at))return at
 const floor=roomHit(x,z,false)
 if(floor!==undefined)return floor
 if(abs(x)>5&&abs(x)<9)for(const [a,b,lo,hi] of aprons)if(inside(x,a,b)&&inside(z,lo,hi))return .012
 if(x> -6.77||x< -36.23||z< -36||z> -5.01)return null
 // Carry the top landing to the pavement, including the address hit box.
 if(inside(z,-7.82,-5.69)&&inside(x,-7.49,-7.029))return -.016
 if(inside(z,-7.82,-5.69)&&inside(x,-15.2,-7.49))return .059-3.829*max(0,(-x-8.36)/6.84)
 if(inside(z,-11.756,-5.423)&&inside(x,-35.884,-15.2))return -3.77
 if(door&&z< -23){
   const [u,v]=local(door,x,z)
   if(abs(u)<3.23&&inside(v,-5.62,.33))return v>-.24?.082:.121
 }
 return null
}
function block(x,z){
 const at=atOlive(x,z)
 if(at!==undefined)return at===false
 const hit=roomHit(x,z,true)
 if(hit!==undefined)return hit
 if(survey&&abs(x)>5.44&&abs(x)<42&&z>=-56&&z<=99){
    for(let [key,{room}] of rooms)if(key!=='wha'&&key!=='ben'&&CityGeo.contains(survey[room.id],x,z))return true
 }
 if(!survey||x>8.47||x< -39||z< -51.3||z>99)return false
 if(abs(x)>5.49&&abs(x)<8.47){
    for(let [q,X] of patios){
       const [u,v]=local(q,x,z)
       if(abs(u-X)<2.18&&v>.391&&v<1.711)return true
    }
    if(x< -7.06&&z> -21.912&&z< -19.84)return true
 }
 if(x> -5.87||z> -4.8)return false
 if(inside(z,-7.626,-5.896)&&inside(x,-15.564,-7.394))return false
 const wha=inside(z,-11.627,-5.581)&&inside(x,-35.654,-15.443)
 if(wha){
   const u=-z-8.66,v=-x-7.68
   if(v<9.645)return u> .964||u< -2.708
   if(v<11.408)return u> .948||u< -1.407
   if(v<14.477)return u> .935||u<-.087
   if(v<22.086)return u>1.002||u<-.087
   if(v<26.992)return u>1.005||u<-.087
   return u> .927||u<-.103
 }
 if(door&&z< -23){
   const [u,v]=local(door,x,z)
   if(inside(v,-1.338,.417)&&inside(u,.719,1.737))return false
   if(inside(v,-3.987,-.295)&&inside(u,-2.867,2.864)){
     if(v> -1.352&&abs(u-1.99)<.201)return true
     if(v< -1.283&&v> -3.139&&u>2.186)return true
     if(u<-.618&&u> -2.651&&(abs(v+1.363)<.508||abs(v+3.139)<.502))return true
     return false
   }
   if(v>.448&&v<1.581&&inside(u,-3.224,.596))return true
 }
 return !!(survey[1008746]&&CityGeo.contains(survey[1008746],x,z)||survey[1008748]&&CityGeo.contains(survey[1008748],x,z))
}
window.Landmarks||={}
window.Landmarks.macdougal={phased:true,phaseMid:true,phaseFar:true,bins:ids,lon:-74.000499776242,lat:40.729996220104,north:32.77,w:136,depth:262,h:47.5,ignoreBins:['1008746','1008747','1008748'],init,walk,block,build}
})()
