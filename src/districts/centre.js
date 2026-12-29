;(()=>{
'use strict'
// Centre Street, Grand to Canal. Street axes: +X toward Baxter, +Z toward Walker.
const {PI:pi,sin,cos,abs,min,max,hypot,floor,sqrt}=Math,tau=pi*2
const ox=0x934432,rust=0x803c2a,terra=0xa25239,buff=0xb69b72,cream=0xd8cbb0,plaster=0xbeb7a7,
      stone=0xa6a397,dark=0x252626,oil=0x323431,blue=0x203440,bronze=0x917551,pale=0xdad7c8,
      evergreen=0x224136,sage=0x446158,jade=0x396b55,red=0x91191c,gold=0xdfae4f,soot=0x3a3938,tar=0x535351
const ids=[1003057,1003058,1079573,1002675,1003064,1003063,1003062,1003061,1079580,1079577,1003060,1003059,1003070,1090743,1002663,1002362]
// [BIN, wall, courses, finish, ground, treatment, [street segment start/end, bays, tenants, escape fractions]]
// Edge indices are in the unsimplified NYC rings as published in b.members.
const scheme=[
 [ids[0],28.6,8,terra,4.52,'loft',[2,1,6,'clean mail lobby',[-.038]]],
 [ids[1],23.07,6,buff,4.83,'pier',[2,0,9,'gallery lobby offices art',[-.328,.328]]],
 [ids[2],6.98,1,plaster,5.45,'garage',[0,11,6,'garage parking service'],[3,0,5,'delivery service']],
 [ids[3],9.3,2,buff,4.49,'bank'],
 [ids[4],15.43,5,rust,3.88,'tenement',[2,3,6,'floral petals',[-.204]]],
 [ids[5],17.03,5,ox,4.16,'hood',[2,3,4,'foot',[.063]]],
 [ids[6],18.39,5,terra,4.13,'hood',[3,4,4,'taiwan',[-.09]]],
 [ids[7],17.66,5,plaster,3.92,'plain',[5,7,4,'society',[.113]]],
 [ids[8],21.71,6,ox,4.42,'iron',[3,4,4,'salon',[.109]]],
 [ids[9],10.24,3,0xc29b60,4.01,'yellow',[3,4,4,'oriental']],
 [ids[10],24.46,6,terra,4.46,'iron',[7,8,3,'fish']],
 [ids[11],24.61,6,ox,4.74,'loft',[7,9,4,'jing'],[4,3,6,'wholesale office']],
 [ids[12],12.49,3,0xc2aa83,4.12,'plain',[2,5,7,'herb bakery noodle',[.241]],[0,2,4,'dumpling']],
 [ids[13],2.74,1,stone,2.74,'shed',[3,0,1,'park'],[0,1,3,'park']],
 [ids[14],22.5,5,0xd6d7d3,4.62,'ribbon',[8,9,10,'traders market gem dental'],[5,8,8,'jewels silk']],
 [ids[15],12.12,3,0xa1917d,4.38,'subway',[3,0,10,'tailor textile metro tea gifts'],[0,7,3,'gifts']]
]
// Painted ground signs, matching fascia and awning cloth, showroom index.
const signs={
 clean:['PETE’S  CLEANERS','DRY CLEANING   •   ALTERATIONS',0x24494f,1,3],
 mail:['PACK & SHIP','217   CENTRE STREET',0x3a2821,0,5],
 lobby:['CENTRE','COMMERCIAL    •    LOFTS',0x192322,0,6],
 gallery:['G A L L E R Y','211 CENTRE STREET',0x222625,0,6],
 offices:['211   CENTRE','S T U D I O S',evergreen,0,7],
 art:['S T U D I O','ART    +    DESIGN',0x464339,1,6],
 garage:['AUTO SERVICE','CENTRE STREET',sage,0,8],
 parking:['P A R K','2    H O W A R D    S T',evergreen,0,8],
 service:['GARAGE','SERVICE   ENTRANCE',evergreen,0,8],
 delivery:['RECEIVING','H O W A R D   S T',oil,0,8],
 floral:['GOLDEN CITY','金城花藝   •   FLORAL ARTS',0x375342,2,0],
 petals:['FLORAL  ARTS','鮮花    •    FLOWERS',0x714346,1,0],
 foot:['LUCKY  FOOT  SPA','足  浴   •   218  CENTRE',0x793d37,1,2],
 taiwan:['TAIWAN  PRODUCE','臺 灣 蔬 果   •   216',0x395b31,1,1],
 society:['佛 學 研 究 會','AMERICAN SOCIETY OF BUDDHIST STUDIES',0x621a19,0,7],
 salon:['DeCode','S A L O N      •      S O H O',0x1d1e22,1,6],
 oriental:['東 方 之 星','ORIENTAL STAR     •     208',0x9e2114,1,5],
 fish:['CENTRE SEAFOOD','中 華 海 鮮   •   WHOLESALE',0x214559,2,4],
 jing:['金 豐 酒 樓','J I N G   F O N G    R E S T A U R A N T',0x8f1618,0,2],
 office:['2 0 2','C E N T R E   S T R E E T',0x232c29,0,7],
 herb:['永 康 參 茸','GINSENG    •    HERBS',0x963420,1,5],
 bakery:['BAKERY','餅  家    •    BREAD & CAKES',0x812b1f,2,2],
 noodle:['NOODLE HOUSE','麵   家     •    217 HESTER',0x1a4440,1,2],
 dumpling:['手 工 水 餃','H E S T E R    •    D U M P L I N G',0xa12a21,1,2],
 park:['P • PARKING','H E S T E R    S T',0x1d3857,0,7],
 traders:['TRADING','服 裝 批 發   •   235',red,2,3],
 market:['CANAL MARKET','商 場   •   CENTRE STREET',0x623324,1,3],
 gem:['FINE  JEWELRY','珠 寶 金 行',0x1c332a,1,5],
 dental:['DENTAL','牙 科 診 所    •   235',0x395363,0,7],
 jewels:['珠 寶 中 心','CANAL STREET  •  JEWELRY',0x55242a,1,5],
 silk:['SILK  &  GIFTS','禮 品    •    CANAL STREET',red,1,3],
 tailor:['ALTERATIONS','T A I L O R',blue,1,3],
 textile:['C E N T R E','TEXTILES    •    ACCESSORIES',0x86261d,2,3],
 metro:['Canal Street','Subway Station',0x111211,0,6],
 tea:['TEA  HOUSE','茶   飲',evergreen,1,2],
 gifts:['NEW YORK','SOUVENIRS   •   GIFTS',0x76261c,1,3],
 coffee:['COFFEE','手 工 咖 啡',0x1f4033,0,2],
 bank:['SHANGHAI COMMERCIAL BANK','上 海 商 業 銀 行',red,1,7],
 center:['華 埠 商 場','CENTRE STREET SHOPS',0x9a261e,1,3],
 clinic:['中 醫 診 所','MEDICAL  CENTRE',0x355350,0,7],
 wholesale:['WHOLESALE','海 味   •   進 出 口',0x31536b,0,8]
}
const keys=Object.keys(signs)
const hex=n=>'#'+n.toString(16).padStart(6,'0')
// The Canal end reuses the old tailor strip and seven free cells of the sign
// sheet. The existing sign and fabric material remains one batch.
const counterRects=[
 [0,1008,280],[280,1008,370],[650,1008,288],[938,1008,344],
 [1282,1008,132],[1414,1008,72],[1486,1008,50],
 [0,1080,288],[288,1080,72],[360,1080,128],[488,1080,78],[566,1080,184],
 [750,1080,72],[822,1080,72],[894,1080,72],[966,1080,80],[1046,1080,232],
 [1278,1080,86],[1364,1080,86],[1450,1080,86],
 [1024,936,66],[1090,936,66],[1156,936,66],[1222,936,66],
 [1288,936,66],[1354,936,66],[1420,936,116],
 [512,720,97],[609,720,256],[865,720,78],[943,720,81]
]
function* centreCounterCards(g,r){
 const ink='#15202d',paper='#fff7dc',coral='#c01e2d',leaf='#70ee42',gold='#f2bb58'
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function type(s,x,y,w,h,c,font='bold @px Arial'){
    g.fillStyle=c;g.font=font.replace('@',h);g.fillText(s,x,y,w)
 }
 function oval(x,y,w,h,c,a=0){
    g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=c;g.fill()
 }
 function tile(i,top,bottom,fn){
    const [x,y,w]=counterRects[i]
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,w,72);g.clip()
    g.textAlign='center';g.textBaseline='middle'
    const l=g.createLinearGradient(0,0,w*.08,72)
    l.addColorStop(0,top);l.addColorStop(1,bottom)
    box(0,0,w,72,l);fn(w,w*.5)
    g.restore()
 }
 function drink(x,y,c){
    box(x-2,y-21,3,12,ink);box(x-10,y-13,20,29,c)
    box(x-12,y-14,24,4,paper);box(x+6,y-8,2,23,'#ffffffa9')
    for(let i=0;i<5;i++)oval(x-7+i*3.4,y+12-3*r(),1.65,1.65,'#4b2616')
    oval(x,y,5,6,'#539a4b')
 }
 function bao(x,y,a){
    g.save();g.translate(x,y);g.rotate(a)
    oval(1,10,19,4,'#33281b88');oval(0,3,19,10,'#eccd88')
    for(let j=0;j<9;j++)oval(-16+4*j,2+sin(j)*3,4,4,j%3?'#728630':'#40631c')
    for(let j=0;j<7;j++)oval(-13+4*j,1+r()*2,4,6,j%2?'#963c16':'#d67921')
    oval(0,-4,19,9,'#fff4d4');oval(-2,-6,15,6,'#fffcf1')
    for(let i=0;i<8;i++)oval(-12+i*3,r()*7-8,1,.67,'#b68857',i)
    g.restore()
 }
 tile(0,'#8c2035','#cf2133',(w,x)=>{
    box(6,5,w-12,2,'#f5d59b');box(6,65,w-12,2,'#f5d59b')
    type('D. F.  S C A R F',x+2,29,w-30,34,'#5e1320','bold @px Georgia')
    type('D. F.  S C A R F',x,27,w-30,34,paper,'bold @px Georgia')
    type('絲 巾   •   WHOLESALE  &  RETAIL',x,53,w-26,16,'#ffe3a6')
 })
 tile(1,'#170f0c','#3a2821',(w,x)=>{
    for(let i=0;i<13;i++){
       box(i*31,0,1,72,'#11100d')
       for(let j=0;j<8;j++)box(i*31+30*r(),r()*36,.6,20+16*r(),'#ab82552b')
    }
    type('153D',35,39,58,24,paper)
    type('Spring Cafe',x+8,37,232,45,'#061008')
    type('Spring Cafe',x+6,34,232,45,leaf)
    type('VEGAN',337,39,50,14,paper)
 })
 tile(2,'#132636','#274664',(w,x)=>{
    type('LUGGAGE  &  BAGS',x,28,w-14,33,paper)
    type('旅行箱包    •    TRAVEL GOODS',x,55,w-36,16,gold)
 })
 tile(3,'#981a1a','#b92522',(w,x)=>{
    for(let s of [-1,1])type('★',x+148*s,31,31,31,gold)
    type('NEW  YORK',x+2,29,254,38,'#64120d','bold @px Georgia')
    type('NEW  YORK',x,27,254,38,paper,'bold @px Georgia')
    type('G I F T S   •   S O U V E N I R S',x,55,277,17,gold)
 })
 tile(4,'#ee262a','#a41419',(w,x)=>{
    type('ATM',x,32,w-10,51,'#fff')
    box(13,58,w-26,4,'#fcf5e5')
 })
 tile(5,'#fffdf1','#f5eeda',(w,x)=>{
    type('NYC   HEALTH',x,10,61,8,ink);type('A',x,40,63,59,'#095398')
 })
 tile(6,'#2e241a','#171613',(w,x)=>{
    type('153 D',x,13,42,13,paper);type('CENTRE ST',x,27,42,9,paper)
    box(5,36,w-10,1,'#b89976')
    type('HOURS',x,45,39,10,paper);type('MON – SUN',x,59,38,8,'#c4b783')
 })
 yield
 tile(7,'#fffdf1','#eadcba',(w,x)=>{
    for(let i=0;i<4;i++){
       const u=36+i*72
       type(['VEGAN BAO','RICE BOWLS','SMOOTHIES','FRESH JUICE'][i],u,12,63,11,'#356530')
       if(i===0)bao(u,35,-.12)
       if(i===1){
          oval(u,38,20,14,'#bfcea3');oval(u,34,20,10,paper)
          for(let j=0;j<21;j++)oval(u+24*r()-12,30+8*r(),3,3,[coral,'#754624','#3e751e'][j%3])
       }
       if(i>1)drink(u,36,i===2?'#c98677':'#e8b83e')
       box(u-26,58,52,2,'#806445');box(u-14,64,28,1,'#907a61')
       box(u+34,8,1,58,'#c9b18f')
    }
 })
 tile(8,'#231f19','#15191a',(w,x)=>{
    g.beginPath();g.arc(x,38,24,.81,pi*2.55)
    g.lineWidth=3;g.strokeStyle='#ff9664';g.stroke()
    oval(41,11,10,4,leaf,-.49);oval(29,12,6,3,leaf,.63)
    type('Spring',x,33,60,18,'#ffe0a8','italic bold @px Georgia')
    type('Cafe',x,48,44,15,'#cbff92')
 })
 tile(9,'#456039','#214529',(w,x)=>{
    type('PLANT-BASED  BAO',x,13,116,13,paper)
    oval(55,44,43,21,'#d4b880')
    bao(38,45,.22);bao(71,36,-.12);bao(72,54,.08)
    drink(104,42,'#e7a24f')
 })
 tile(10,'#fff4da','#ecdfb2',(w,x)=>{
    type('♥',x,34,71,65,coral)
    type('CHINATOWN',x,33,48,9,paper)
    type('LOVES YOU',x,43,37,6,paper)
 })
 tile(11,'#6aa6d8','#ffcf98',(w,x)=>{
    oval(46,23,15,15,'#ffe694')
    for(let i=0;i<27;i++){
       const u=i*7,y=18+17*r()
       box(u,y,7,36,i%2?'#443e53':'#1c2a42')
       box(u+1,y-5,5,7,ink);box(u+3,y-(i===14?24:8),1,26,ink)
       for(let j=0;j<3;j++)box(u+1,y+3+5*j,4,2,gold)
    }
    box(0,46,w,26,ink);type('N E W   Y O R K',x,57,w-10,21,paper,'bold @px Georgia')
 })
 for(let i=0;i<3;i++)tile(i+12,[paper,ink,'#a6161b'][i],['#dfdac5','#222a40','#731c25'][i],(w,x)=>{
    if(!i){
       type('I',20,21,27,32,ink,'bold @px Georgia');type('♥',47,22,33,38,coral)
       type('NY',x,51,58,34,ink,'bold @px Georgia')
    }else{
       type(i===1?'NEW YORK':'BROOKLYN',x,16,w-8,15,paper)
       type(i===1?'NY':'86',x,43,61,43,paper,'italic bold @px Georgia')
       box(9,63,w-18,2,paper)
    }
 })
 tile(15,'#ffe146','#ffc015',(w,x)=>{
    type('SALE',x,16,67,24,coral)
    type('$ 5',x,46,62,38,ink)
 })
 tile(16,'#817e76','#43413d',w=>{
    for(let i=0;i<9;i++){
       box(0,i*8,w,2,'#282a2b');box(0,i*8+2,w,1,'#d8d0c4')
       for(let j=0;j<5;j++)box(200*r(),i*8+6*r(),16*r(),1,'#4c4d49')
    }
    for(let i=0;i<40;i++)box(w*r(),72*r(),3*r(),23*r(),i%3?'#18171544':'#b5926133')
 })
 for(let i=0;i<3;i++)tile(17+i,['#405366','#963f3d','#a8977e'][i],['#182331','#612025','#60513e'][i],(w,x)=>{
    for(let j=-3;j<=3;j++){
       box(x+j*10-3,6,6,60,'#13192161');box(x+j*10-3,6,2,60,'#d4d7db56')
    }
    box(x-10,14,20,9,ink);box(x-7,17,14,2,paper)
    box(w-15,48,10,16,'#f7ead1');box(w-14,51,8,3,coral)
 })
 yield
 for(let i=0;i<6;i++)tile(20+i,['#8e2131','#b16d49','#8e8a82','#29606b','#453359','#ecba91'][i],
       ['#591c25','#894e21','#ada292','#172e4a','#35152f','#b15a41'][i],w=>{
    const col=['#f2b485','#cbbbb0','#373532','#7ac3b0','#d293bb','#b4352f'][i]
    if(i===2||i===4){
       for(let j=-1;j<4;j++){
          box(j*22+6,0,6,72,'#141e2b77');box(0,j*22+6,w,6,'#141e2b77')
          box(j*22,0,1,72,col);box(0,j*22,w,1,col)
       }
    }else for(let j=0;j<12;j++){
       const a=(j%3)*21+7+8*(floor(j/3)%2),b=floor(j/3)*18+8
       for(let t=0;t<5;t++){
          const u=t*tau/5
          oval(a+cos(u)*4,b+sin(u)*4,i===1?2:4,1.7,col,u)
       }
       oval(a,b,2,2,i===5?paper:'#dcb877')
    }
    for(let j=0;j<7;j++)box(11*j,0,4,72,'#1511182b')
    box(0,3,w,2,col);box(0,64,w,2,col)
 })
 tile(26,'#fbf5dc','#e9d4a9',(w,x)=>{
    type('PASHMINA',x,17,104,18,'#731727','bold @px Georgia')
    box(7,30,w-14,1,coral)
    type('3  for  $10',x,48,99,23,'#1e2326')
 })
 yield
 tile(27,'#142521','#202522',(w,x)=>{
    box(4,4,w-8,1,'#f2e3af');box(4,67,w-8,1,'#f2e3af')
    type('Fresh',x,16,76,19,paper,'italic bold @px Georgia')
    type('VEGAN',x,33,81,21,'#cbe084')
    type('BENTO BOXES',x,50,78,10,paper)
    type('TO GO',x,60,60,9,gold)
 })
 tile(28,'#faecd0','#ffdb8e',(w,x)=>{
    for(let i=0;i<3;i++){
       const a=145+i*37
       oval(a,59,18,3,'#88552e44');drink(a,41-i%2*7,['#bf5985','#769d34','#ee9522'][i])
       oval(a+9,17-i%2*5,7,3,'#4d6e25',-.64)
       oval(a+13,54,7,8,['#b51b2d','#9ebb4c','#eb7a14'][i])
    }
    type('FRESH',69,21,101,24,'#30622c','italic bold @px Georgia')
    type('JUICES',69,42,108,24,'#32672a')
    type('AND SMOOTHIES',69,59,106,10,'#7d4324')
 })
 tile(29,'#16201a','#25261d',(w,x)=>{
    type('BAO',x,19,64,24,paper)
    type('BUNS',x,39,63,18,'#faac58')
    type('ORDER INSIDE',x,58,64,9,paper)
 })
 tile(30,'#61242d','#481a20',(w,x)=>{
    type('153 A',x,18,w-10,20,paper)
    box(6,31,w-12,1,gold)
    type('OPEN',x,48,w-12,23,paper)
 })
}
function resources(k,lod){
 const {T}=k,near=!lod,far=lod===2,cache=k.shared.centre||={}
 function tex(name,w,h,fn,opts={}){
   if(cache[name])return cache[name]
   const sheet=new T.MeshStandardMaterial({map:k.paintSteps(w,h,fn),roughness:.66,...opts})
   k.phases(function publishCentre(){cache[name]=sheet})
   return sheet
 }
 function coursed(name,shape){
   const mat=tex(name,384,384,function* brickwork(g,w,h){
      const a=g.createImageData(w,h),r=k.rng(1919),grid=shape?[6,10]:[21,56],cols=grid[0],rows=grid[1]
      const blocks=Array.from({length:cols*rows},()=>Math.pow(r(),1.31)*(shape?22:62))
      const stain=Array.from({length:w},(_,i)=>sin(.157*i)*5+cos(i*.035)*9+r()*4)
      for(let y=0;y<h;y++){
        if(y&&y%24===0)yield
        for(let x=0;x<w;x++){
         const u=cols*x/w+floor(rows*y/h)%2*.5,v=rows*y/h
         let seam=min(u%1*w/cols,v%1*h/rows),block=blocks[(floor(u)%cols)+floor(v)*cols]
         const t=stain[x]*(.62+.41*sin(.016*y))
         const val=(seam<.79?(shape?153:183):seam<1.31?251:248-block)+t+(r()-.5)*22
         const i=(x+w*y)*4
         a.data[i]=a.data[i+1]=a.data[i+2]=val;a.data[i+3]=255
        }
      }
      g.putImageData(a,0,0)
   },{vertexColors:true})
   mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
   return mat
 }
 const brick=near?coursed('brick',false):null,stonework=near?coursed('stone',true):null
 const atlas=far?null:tex('signs',1536,1152,function* lettering(g){
    for(let i=0;i<keys.length;i++){
       const key=keys[i],[title,sub,ink]=signs[key],x=i%3*512,y=floor(i/3)*72
       if(key==='tailor')continue // Now the four sandwich-board and decal crops.
       g.save();g.translate(x,y)
       g.fillStyle=hex(ink);g.fillRect(0,0,512,72)
       const tint=g.createLinearGradient(0,0,0,72)
       tint.addColorStop(0,'#07070858');tint.addColorStop(.24,'#ffffff10');tint.addColorStop(1,'#05070814')
       g.fillStyle=tint;g.fillRect(0,0,512,72)
       g.strokeStyle='#edddb56a';g.lineWidth=1;g.strokeRect(4,4,504,64)
       g.textAlign='center';g.font=(key==='jing'||key==='society'?'bold 39px Georgia,serif':'bold 36px Arial,sans-serif')
       g.fillStyle='#110d0a99';g.fillText(title,258,40,478)
       g.fillStyle=/[\u3400-\u9fff]/.test(title)||key==='bank'?'#ffd78a':'#fff5e0'
       g.fillText(title,256,38,477)
       g.fillStyle='#fff4db';g.font='600 18px Arial,sans-serif';g.fillText(sub,256,61,470)
       g.restore()
       yield
    }
    yield* centreCounterCards(g,k.rng(728))
 },{roughness:.59})
 const windows=far?null:tex('upper',768,512,function* upperWindows(g){
    const r=k.rng(241)
    for(let i=0;i<12;i++){
       g.save();g.translate(i%6*128,floor(i/6)*256)
       const grad=g.createLinearGradient(0,0,67,249)
       grad.addColorStop(0,i%3?'#63808d':'#919a95');grad.addColorStop(.69,'#34434a');grad.addColorStop(1,'#192528')
       g.fillStyle=grad;g.fillRect(0,0,128,256)
       for(let j=0;j<4;j++){
          const y=44+137*r(),x=j*32
          g.fillStyle='#17191774';g.fillRect(x,y,34,205)
          for(let u=0;u<6;u++){g.fillStyle='#83909a5a';g.fillRect(x+4,y+12+22*u,15,12)}
       }
       if(i===1||i===4||i===9){g.fillStyle='#eac98881';g.fillRect(5,2,117,243)}
       const Y=floor(r()*148)
       if(i%2){
          g.fillStyle='#dad5c6b3';g.fillRect(0,0,128,Y)
          for(let y=5;y<Y;y+=5){g.fillStyle='#2f312e79';g.fillRect(0,y,128,2)}
       }
       const f=i>=6?'#b8b7ab':'#292b29'
       g.fillStyle=f;g.fillRect(0,122,128,9);g.fillRect(61,5,5,246)
       if(i%3===2)for(let y=61;y<256;y+=64)g.fillRect(0,y,128,4)
       g.strokeStyle=f;g.lineWidth=9;g.strokeRect(6,7,116,242)
       g.strokeStyle='#181a1d';g.lineWidth=6;g.strokeRect(2,2,124,252)
       g.fillStyle='#0e0d115c';g.fillRect(0,0,128,18);g.fillRect(0,0,14,256)
       g.restore()
       yield
    }
 },{roughness:.31})
 const displays=near?tex('goods',1152,1152,function* shops(g){
    const r=k.rng(1912)
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
    const colors=['#beba9f','#b7b295','#603628','#815042','#a88e50','#a49d70','#789444','#594628','#834023','#9c4a32','#9f9d8f','#447382']
    for(let i=0;i<9;i++){
       g.save();g.translate(i%3*384,floor(i/3)*384)
       g.beginPath();g.rect(0,0,384,384);g.clip()
       const grad=g.createLinearGradient(0,0,0,384);grad.addColorStop(0,'#182222');grad.addColorStop(1,'#48372a')
       rect(0,0,384,384,grad)
       for(let j=0;j<4;j++){
          const X=48+j*93
          rect(X,20,39,4,'#fedc91');rect(X-2,16,44,13,'#ffe09936')
       }
       if(i<6)for(let j=0;j<4;j++){
          const y=116+74*j,columns=i===3?9:20
          for(let t=0;t<columns;t++){
             const X=6+t*372/columns,H=27+26*r(),C=colors[floor(r()*colors.length)]
             if(i===3){
                rect(X,y-H,31,H,C);rect(X-4,y-H,40,16,C);rect(X+10,y-H,8,12,'#2023257a')
                g.fillStyle='#e8ecde';g.font='bold 8px Arial';g.fillText('NYC',X+7,y-H+22)
             }else if(i===0||i===1||i===2){
                rect(X,y-11,20,12,'#845638')
                for(let q=0;q<5;q++){
                   g.beginPath();g.arc(X+r()*15,y-10-r()*33,3+9*r(),0,tau)
                   g.fillStyle=i===0?(q%2?'#47623a':q===2?'#e1798e':'#ffdb89'):i===1?(j%2?'#8c9b44':'#dda036'):'#d3a572';g.fill()
                }
             }else{
                rect(X,y-H,13,H,C);rect(X+1,y-H*.71,11,H*.42,'#f7e8c29a');rect(X+2,y-H-4,9,5,'#aba491')
             }
          }
          rect(0,y,384,9,'#1c201d');rect(0,y,384,2,'#aea98c')
          rect(38,y,29,11,'#d5c48f');rect(241,y,32,11,'#d2be91')
       }
       if(i===6||i===7){
          for(let j=0;j<6;j++){
             const x=11+j*64
             rect(x,52,38,214,'#24292b');rect(x+5,81,24,85,i===6?'#a79d7e':'#7d836f')
             rect(x,216,35,36,'#583d29');rect(x+9,242,11,17,'#4b2e20')
          }
          rect(0,268,384,9,'#8e7656');rect(0,277,384,106,'#231e1c')
       }
       if(i===8){
          rect(0,0,384,384,'#777974')
          for(let y=0;y<384;y+=9){
             rect(0,y,384,3,'#525551');rect(0,y+3,384,1,'#b9b9ae')
             rect(r()*248,y+5,r()*108,1,'#38393939')
          }
          for(let x of [4,374])rect(x,0,5,384,'#303433')
       }
       if(i<8){
          rect(0,0,384,384,'#09111472')
          g.save();g.transform(1,-.129,.036,1,-14,15)
          for(let q=0;q<3;q++){
             const x=q*139,y=-68+56*r()
             rect(x,y,138,301,q===0?'#9c746846':q===1?'#81888337':'#97746942')
             for(let f=0;f<5;f++){
                rect(x,y+f*48,138,5,'#ded1b423')
                for(let t=0;t<4;t++){
                   rect(x+8+32*t,y+9+f*48,19,29,'#0b15235a')
                   rect(x+8+32*t,y+9+f*48,19,2,'#f3e4cc42')
                }
             }
          }
          rect(0,303,421,67,'#c4ceb944')
          rect(0,297,421,6,'#e2d8c352')
          for(let j=0;j<2;j++){
             const x=21+r()*206
             rect(x,277,115,18,'#15232974');rect(x+17,264,69,14,'#5f666878')
             rect(x+21,266,56,10,'#0d1c2b64')
          }
          g.restore()
       }
       const refl=g.createLinearGradient(0,12,260,371)
       refl.addColorStop(0,'#adc7d451');refl.addColorStop(.53,'#d0ded620');refl.addColorStop(.62,'#64788242');refl.addColorStop(1,'#13151754')
       rect(0,0,384,384,refl)
       for(let j=0;j<2;j++){
          rect(j*192,0,16,384,'#1d1c2050');rect(16+j*192,0,4,384,'#dfedec35')
       }
       g.restore()
       yield
    }
 },{roughness:.28}):null
 const grate=near?tex('grate',128,128,function* grating(g){
    g.strokeStyle='#222624';g.lineWidth=6
    for(let s of [-1,1])for(let j=-2;j<5;j++){
       g.beginPath();g.moveTo(j*64,0);g.lineTo(j*64+s*128,128);g.stroke()
    }
 },{side:T.DoubleSide,alphaTest:.432}):null
 if(grate){grate.map.wrapS=grate.map.wrapT=T.RepeatWrapping;grate.map.repeat.setScalar(3.41)}
 const light=cache.light??=new T.MeshBasicMaterial({color:0xffe8b8})
 if(near)cache.contact??=new T.MeshBasicMaterial({
    map:k.tex(16,64,(g,w,h)=>{
       const shade=g.createLinearGradient(0,0,0,h)
       for(let [t,a] of [[0,.47],[.24,.37],[.46,.14],[1,0]])shade.addColorStop(t,'rgba(28,26,24,'+a+')')
       g.fillStyle=shade;g.fillRect(0,0,w,h)
    }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 })
 return {near,far,T,rand:k.rng(235),brick,stonework,windows,atlas,displays,grate,light,cache}
}


function build(k,b,lod=0){
 const {box:B,plane:P,rod:R}=k
 const {T,near,far,rand,brick,stonework,windows,atlas,displays,grate,light,cache}=resources(k,lod)
 const tint=new T.Color()
 function patch(p,m,uv,color){
    const g=new T.BufferGeometry(),i=[]
    for(let j=1;j<p.length-1;j++)i.push(0,j,j+1)
    g.setIndex(i);g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
    if(color){
       tint.setHex(color)
       g.setAttribute('color',new T.Float32BufferAttribute(p.flatMap(()=>[tint.r,tint.g,tint.b]),3))
    }
    k.add(g,m)
 }
 function card(x,y,z,w,h,m,u=0,v=0,U=1,V=1,col){
    patch([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],m,[[u,v],[U,v],[U,V],[u,V]],col)
 }
 function glyph(key,x,y,z,w,h){
    const n=keys.indexOf(key)
    if(far||n<0)return
    const u=n%3/3,v=1-(floor(n/3)+1)/16
    card(x,y,z,w,h,atlas,u+.001,v+.001,u+.332,v+.0617)
 }
 function paint(x,y,z,w,h,idx){
    if(!near){P(x,y,z,w,h,blue);return}
    const u=idx%3/3,v=1-(floor(idx/3)+1)/3
    const A=u+.002+rand()*.078,D=u+.327-rand()*.061,flip=rand()<.4
    card(x,y,z,w,h,displays,flip?A:D,v+.002+rand()*.054,flip?D:A,v+.327)
 }
 const mid=([x,z],[X,Z],f=.5)=>[x+(X-x)*f,z+(Z-z)*f]
 const lerp=(p,q,z)=>mid(p,q,(z-p[1])/(q[1]-p[1]))
 function run(a,d,fn){
    const dx=d[0]-a[0],dz=d[1]-a[1],w=hypot(dx,dz)
    if(w<.013)return
    const [x,z]=mid(a,d)
    k.group(x,0,z,-Math.atan2(dz,dx),()=>fn(w))
 }
 function shell(p,y,h,finish,cut=[],lo=0){
    const cleaned=p.filter((a,i)=>hypot(a[0]-p[(i+1)%p.length][0],a[1]-p[(i+1)%p.length][1])>.005)
    const shape=cleaned.map(([x,z])=>new T.Vector2(x,-z))
    const top=new T.ShapeGeometry(new T.Shape(shape)).rotateX(-pi/2).translate(0,h,0)
    k.add(top,tar)
    const area=p.reduce((n,[x,z],i)=>n+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
    const m=finish===stone||finish===plaster||finish===pale||finish===cream?stonework:brick
    for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length],s=mid(a,d)
       const skip=!far&&cut.some(([A,D])=>{
          const dx=D[0]-A[0],dz=D[1]-A[1],X=s[0]-A[0],Z=s[1]-A[1],den=dx*dx+dz*dz,t=(X*dx+Z*dz)/den
          return t>=-.001&&t<=1.001&&abs(X*dz-Z*dx)<.22*sqrt(den)
       })
       const bottom=skip?lo:y
       run(area>0?d:a,area>0?a:d,w=>{
          if(!near){P(0,(bottom+h)*.5,0,w,h-bottom,finish);return}
          card(0,(bottom+h)*.5,0,w,h-bottom,m,0,bottom/4.8,w/4.8,h/4.8,finish)
          if(w>2.06)B(0,h+.146,-.071,w,.298,.26,stone)
       })
    }
 }
 function trimArch(x,y,z,r,m){
    for(let i=0;i<7;i++){
       const xy=(a,b)=>[x+cos(pi*a/7)*b,y+sin(pi*a/7)*b*.623,z]
       patch([xy(i,r),xy(i,r+.196),xy(i+1,r+.196),xy(i+1,r)],m)
    }
 }
 const pane=near&&window.CityOfficePane?.(k)
 function sash(x,y,z,w,h,silver=false){
    if(pane&&y<14.6){
      pane(x,y,z,w,h,max(w*1.683,2.871),h,y-h*.5,floor(rand()*121),silver?3:1)
      P(x,y+.074,z+.031,w,.062,silver?plaster:oil)
      if(w>1.179)P(x,y,z+.035,.057,h,silver?plaster:oil)
      return
    }
    const u=floor(rand()*6)/6,v=silver?.0:.5
    card(x,y,z,w,h,windows,u+.001,v+.001,u+.165,v+.498)
 }
 function upper(w,h,lo,n,count,finish,style){
    if(far||n<2)return
    const bay=w/count,dh=(h-lo-.619)/(n-1)
    const ornate=style==='hood',arcade=style==='iron'||style==='pier'||style==='loft'
    const m=style==='pier'?evergreen:style==='iron'?bronze:style==='loft'?dark:stone
    if(style==='ribbon'){
       if(near){
          B(0,4.658,.593,w,.236,1.226,pale)
          B(0,4.531,.947,w,.093,.573,shadeTone)
          B(0,h+.518,.01,w,.071,.081,stone)
          for(let j=0;j<=count;j++)B((j-count/2)*bay,h+.322,.018,.045,.441,.062,stone)
       }
       for(let j=1;j<n;j++){
          const y=lo+dh*(j-.5)
          P(0,y,.126,w,dh*.552,blue)
          for(let i=0;i<count;i++){
             const x=(i+.5-count/2)*bay
             sash(x,y,.164,bay*.98,dh*.504)
             if(near)B(x+bay*.5,y,.217,.085,dh*.536,.088,0x475667)
          }
          B(0,y-dh*.29,.21,w,.158,.435,pale)
       }
       B(0,h-.434,.116,w,.348,.352,pale)
       return
    }
    const body=arcade?min(2.05,bay*.738):min(1.36,.627*bay),band=arcade?m:cream
    for(let i=0;i<count;i++){
       const x=(i+.5-count/2)*bay
       for(let j=0;j<n-1;j++){
          const y=lo+(j+.494)*dh,wh=min(dh*.67,2.577),a=y+wh*.5,b=y-wh*.5
          P(x,y,.059,body+.167,wh+.148,0x332d29)
          sash(x,y,.083,body,wh,j%2===0&&(style==='plain'||style==='tenement'))
          if(!near)continue
          B(x,b-.112,.097,body+.317,.148,.397,band)
          if(ornate||style==='iron'&&j===n-2){
             trimArch(x,a-.2,.14,body*.61,cream)
             B(x,a+.245,.13,.153,.304,.29,stone)
          }else if(style!=='plain'){
             B(x,a+.103,.119,body+.28,.129,.241,arcade?band:clayTone)
          }
          if(arcade){
             for(let s of [-1,1])P(x+s*(body/2+.088),y,.143,.108,wh+.088,stone)
             if(style==='pier')B(x,y,.143,.104,wh,.153,evergreen)
          }
          if(rand()<.109){
             const X=x+.063
             B(X,b+.17,.23,.652,.392,.462,0xcac6b9)
             P(X,b+.17,.467,.592,.311,0x464945)
             for(let d of [-1,0,1])P(X,b+.17+d*.078,.476,.535,.024,stone)
          }
       }
       if(near&&arcade&&i<count-1){
          const X=x+bay*.5
          B(X,(lo+h)*.5,.083,.247,h-lo,.318,style==='pier'?buff:finish)
          for(let Y of [lo+.33,h-1.21])B(X,Y,.138,.47,.325,.529,style==='pier'?evergreen:cream)
       }
    }
    if(style==='plain'||style==='yellow'||style==='shed')return
    B(0,h-.548,.118,w,.314,.491,m)
    if(near){
       B(0,h-.238,.218,w+.061,.158,.618,band)
       B(0,h-.843,.124,w,.138,.429,m)
       for(let j=0;j<2*count;j++){
          const X=(j+.5-count)*bay*.5
          B(X,h-.671,.213,.185,.522,.478,m)
       }
       if(arcade)B(0,h-1.069,.156,w,.153,.416,clayTone)
    }
 }
 const clayTone=0xb69d87,shadeTone=0x78796f
 function escape(x,w,h,lo,n,color){
    if(!near)return
    const dh=(h-lo-.619)/(n-1),pad=min(w*.78,4.22)
    for(let i=0;i<n-1;i++){
       const y=lo+dh*(i+.158)
       B(x,y,1.082,pad,.171,.122,color)
       B(x,y+.982,1.082,pad,.063,.058,color)
       B(x,y+.312,1.082,pad,.037,.061,color)
       P(x,y+.534,1.087,pad,.761,grate)
       for(let s of [-1,1]){
          const X=x+s*pad*.492
          B(X,y,.555,.092,.139,1.12,color)
          B(X,y+.99,.555,.072,.064,1.12,color)
          B(X,y+.484,1.092,.077,1.003,.082,color)
          R(X,y-.811,.082,X,y,1.072,.052,color,4)
          P(X,y+.527,.581,.918,.743,grate,pi*.5)
          B(x+s*.24*pad,y,.563,pad*.41,.071,.888,color)
       }
       for(let j=0;j<10;j++)P(x+(j/9-.5)*pad,y+.54,1.117,.033,.883,color)
       const a=x-pad*.362,b=x+pad*.362,H=i<n-2?dh:h-y+1.325
       for(let z of [.213,.858])R(a,y,z,b,y+H,z,.058,color,4)
       for(let j=0;j<13;j++)B(a+(b-a)*j/13,y+H*j/13,.533,.271,.041,.741,color)
       R(a,y+.81,.90,b,y+H+.813,.90,.032,color,4)
    }
    for(let t of [-1,1])B(x+t*.328,lo-.65,.977,.077,2.26,.073,color)
    for(let j=0;j<8;j++)B(x,lo-1.632+j*.306,.977,.72,.039,.078,color)
 }
 // A recessed, closed entrance until the separately streamed station is enabled.
 function vestibule(x,w,lo){
    k.group(x,0,0,0,()=>{
       B(0,2.143,-3.193,w,4.665,.173,dark)
       B(0,4.128,-1.571,w,.584,3.297,stone)
       B(0,3.807,-1.511,w,.113,3.072,cream)
       B(0,3.438,.047,w,.926,.275,0x121517)
       glyph('metro',-.766,3.422,.196,4.318,.753)
       if(near){
          const routes=cache.route??=new T.MeshBasicMaterial({map:k.tex(320,128,(g,w,h)=>{
             g.fillStyle='#111211';g.fillRect(0,0,w,h)
             for(let [i,label] of ['J','Z'].entries()){
                const x=93+i*133
                g.fillStyle='#a05d31';g.beginPath();g.arc(x,64,58,0,tau);g.fill()
                g.fillStyle='#f5f1eb';g.font='bold 82px Arial';g.textAlign='center';g.fillText(label,x,94)
             }
          })})
          card(2.154,3.438,.198,1.472,.707,routes)
       }
       for(let s of [-1,1]){
          B(s*2.868,1.891,-1.484,.344,3.806,3.281,plaster)
          B(s*2.717,.361,-1.534,.116,.741,3.145,oil)
          B(s*2.851,1.498,.162,.389,3.013,.114,evergreen)
          B(s*2.177,3.712,-1.491,.172,.052,2.451,light)
       }
       if(!near)return
       for(let i=-2;i<=2;i++){
          B(i*1.068,1.685,-3.053,1.05,3.323,.121,ironTone)
          B(i*1.068,1.78,-2.955,.934,2.871,.095,0x555955)
          for(let j=0;j<22;j++)P(i*1.068,.432+.129*j,-2.902,.932,.032,oil)
          B(i*1.068,.401,-2.852,.756,.074,.096,ironTone)
       }
       for(let j=0;j<3;j++)B(0,.041+.089*j,-1.788-.324*j,5.396,.095,2.393-.648*j,stone)
       for(let x of [-2.44,0,2.44]){
          for(let z of [-.52,-2.735])R(x,.072,z,x,z< -1?1.224:.932,z,.034,stone,6)
          R(x,.929,-.496,x,1.225,-2.767,.047,stone,6)
       }
    })
 }
 // The west side of Centre at the BMT entrance. All low-level stock
 // stays behind the face of the projecting piers. The staircase, arch,
 // rails and MTA header belong entirely to the subway district.
 function centreGlass(){
    const m=cache.glaze??=new T.MeshStandardMaterial({color:0x627981,roughness:.18,metalness:.39,transparent:true,opacity:.131,depthWrite:false})
    m.userData.noShadow=true
    return m
 }
 function counterTag(i,x,y,z,w,h){
    const [u,v,W]=counterRects[i]
    card(x,y,z,w,h,atlas,(u+1.6)/1536,1-(v+70.5)/1152,(u+W-1.6)/1536,1-(v+1.5)/1152)
 }
 function arcadeWindow(x,w,key,corner,index){
    // Upper sashes and the rest of the block share a seeded stream.
    // Advance past the old glass paint, merchandise and hanging rail.
    // Give new drapery its own seed so later façades stay identical.
    const span=w-min(w*.38,1.682)-.29,n=max(1,Math.round(span/1.69)),ww=span/n
    const units=ww>.76?min(5,max(2,floor(ww/.342))):0
    const samples=n*(units+(pane&&index===2?0:4))+(pane?0:4)+
       (key==='gifts'||key==='textile'?16:0)
    for(let i=0;i<samples;i++)rand()
    if(key==='tea'){
       const cafeW=3.944
       k.group(x-(w-cafeW)*.5,0,0,0,()=>counter(cafeW,'spring'))
       k.group(x+cafeW*.5,0,0,0,()=>counter(w-cafeW,'cash'))
    }else k.group(x,0,0,0,()=>counter(w,corner?'return':key))
 }
 function counter(w,key){
    const scarf=key==='textile',cafe=key==='spring',cash=key==='cash',
       bags=key==='tailor',side=key==='return',corner=side||key==='gifts',
       W=w*.5,back=corner?1.96:cafe?3.875:2.492,
       face=corner?3:cash||bags?2:scarf?0:1,door=side?-.358:cafe?.943:scarf?-1.13:
          cash?.671:bags?.643:-.834,
       D=cafe?.559:cash?.543:scarf?.601:.703,
       H=cafe?3.021:scarf?2.884:cash?2.955:2.932,
       nearL=-W+.131,nearR=W-.131,L=door-D,U=door+D,
       inset=1.599,left=nearL+(side?inset:0),right=nearR-(key==='gifts'?inset:0),
       black=0x171c21,cast=0x3d4043,tin=0x919493,bright=0xccc8b9,
       chestnut=0x69492f,cloth=0xefe6ce,ember=0xb82a25,jute=0xc69253,
       trim=cafe?0x35251d:scarf?0x542c27:bags?0x233647:0x302b2b,
       metal=cafe?brassTone:tin,glaze=centreGlass(),extra=!k.eco,
       r=k.rng(1532+floor(w*77)),S=[-1,1]
    const Q=k.section,tag=counterTag
    const rail=(x,y,z,W,h,d,c)=>Q(x,y,z,W,h,d,c,28)
    const post=(x,y,z,W,h,d,c)=>Q(x,y,z,W,h,d,c,19)
    const strip=(x,y,z,W,d,c)=>P(x,y,z,W,d,c,0,-pi*.5)
    function tray(){
       // Two mitred rooms meet at Canal. Line their side cheeks,
       // floor and soffit separately to avoid overlapping trays.
       patch([[nearL,.036,.003],[nearR,.036,.003],[right,.036,-back],[left,.036,-back]],0x634f41)
       patch([[nearL,H,-.012],[left,H,-back],[right,H,-back],[nearR,H,-.012]],cafe?chestnut:0x48423b)
       for(let s of S){
          const n=s<0?nearL:nearR,d=s<0?left:right
          const points=[[n,0,.013],[d,0,-back],[d,H,-back],[n,H,.013]]
          patch(s===1?points.reverse():points,cafe?0x966443:0x837366)
       }
       const u=(left+right)*.5,t=right-left
       P(u,H*.5,-back,t+.012,H+.03,black)
       if(pane&&(cafe||cash))pane(u,H*.5,-back+.024,t,H-.024,4.169,H,0,62,cafe?2:1,1)
       else{
          const n=max(1,Math.round(t/2.46))
          for(let j=0;j<n;j++){
             const x=left+t*(j+.5)/n
             card(x,H*.5,-back+.024,t/n-.032,H-.06,displays,.003,.337,.326,.659)
             for(let y of [.796,1.374,1.948,2.498])
                rail(x,y,-back+.147,t/n-.116,.035,.213,j%2?oil:chestnut)
          }
       }
       const line=cafe?-.842:-.649
       rail(0,H-.129,line,w-.306,.066,.095,cast)
       for(let i=0;i<(w>5?3:2);i++){
          const n=w>5?3:2,x=(i+.5-n*.5)*(w-.156)/n
          P(x,H-.143,line+.061,(w-.491)/n-.186,.044,light)
       }
       Q(0,.013,-.105,w-.029,.051,.278,stone,20)
    }
    function frame(){
       for(let s of S){
          const x=s*(W-.083)
          post(x,2.17,-.083,.149,4.423,.339,trim)
          post(x,.221,-.036,.157,.453,.283,ironTone)
          P(x,1.63,.098,.071,2.318,cast)
          if(extra){
             P(x-.031,1.529,.103,.009,2.109,tin)
             for(let j=0;j<6;j++)P(x,1.94-.139*j,.109,.042+r()*.025,.034+r()*.032,
                  [bronze,red,0x897564,plaster,sage,0x9d987e][j],0,0,r()-.5)
          }
       }
       const d=cafe?-.374:-.512
       for(let s of S){
          post(door+s*D,H*.5,-.213,.071,H,.551,trim)
          P(door+s*D,H*.5,.073,.024,H-.069,metal)
          post(door+s*(D-.075),1.337,d+.067,.093,2.622,.134,cast)
       }
       P(door,1.366,d,2*D-.073,2.681,glaze)
       rail(door,.183,d+.081,2*D-.082,.231,.161,trim)
       P(door,.184,d+.17,2*D-.124,.123,tin)
       rail(door,2.56,d+.078,D*2-.051,.167,.191,trim)
       rail(door,1.035,d+.068,D*2-.156,.045,.094,bright)
       const hand=door+(scarf?1:-1)*(D-.215)
       Q(hand,1.219,d+.22,.038,.622,.04,metal,31)
       for(let s of S)post(hand,1.221+s*.251,d+.148,.03,.033,.14,metal)
       P(door,(H+2.624)*.5,-.199,D*2-.077,H-2.614,glaze)
       Q(door,.043,-.136,2*D-.036,.086,.489,baseTone,20)
       strip(door,.093,-.145,D*2-.097,.296,cast)
       if(extra)for(let j=0;j<5;j++)strip(door,.099,-.26+.054*j,D*2-.158,.013,plaster)
       for(let [a,b] of [[nearL,L],[U,nearR]]){
          const span=b-a
          if(span<.085)continue
          const x=(a+b)*.5
          Q(x,.137,-.121,span-.008,.305,.393,baseTone,20)
          rail(x,.315,-.146,span-.009,.057,.435,metal)
          P(x,(H+.305)*.5,cafe?-.133:-.623,span-.023,H-.301,glaze)
          rail(x,2.512,-.081,span-.023,.077,.187,cast)
          if(extra)P(x,2.479,.025,span-.059,.013,metal)
       }
       if(cafe){
          tag(6,door+.201,1.685,d+.023,.314,.413)
          tag(5,door-.127,1.574,d+.017,.217,.228)
          tag(10,door,1.243,d+.019,.247,.224)
       }else{
          if(!cash)tag(scarf?30:15,door+.011,1.547,d+.01,.322,.263)
          if(extra)P(door,1.283,d+.012,.37,.018,cream)
       }
    }
    function header(){
       const t=4.376-H
       Q(0,H+t*.5,-.043,w-.016,t+.019,.297,cast,24)
       const c=cafe?chestnut:scarf?0x922938:corner?0x812520:0x172a41
       Q(0,3.762,.116,w-.171,.983,.171,c,31)
       if(cafe){
          tag(1,0,3.756,.209,w-.199,.831)
          for(let s of S)rail(0,3.752+s*.434,.221,w-.184,.042,.061,0x432e23)
       }else{
          tag(face,0,3.775,.219,w-.248,.902)
          rail(0,4.24,.139,w-.158,.032,.212,metal)
       }
       const hh=3.266-H
       P(0,H+hh*.5,.186,w-.122,hh,tin)
       tag(16,0,H+hh*.49,.198,w-.182,hh-.016)
       rail(0,4.319,.113,w-.032,.111,.378,black)
       rail(0,H-.018,.093,w-.109,.083,.283,trim)
       P(0,H-.038,.243,w-.127,.02,metal)
       if(!cafe&&!cash){
          // Sloped roman cloth and straight stitched drop with piping.
          const shade=scarf?0x95202d:bags?0x1b3452:0x8b2221
          Q(0,3.123,.623,w-.167,.059,1.048,shade,31,0,.217)
          Q(0,2.924,1.133,w-.161,.223,.063,shade,27)
          rail(0,2.814,1.131,w-.142,.022,.071,cream)
          const n=keys.indexOf(scarf?'textile':corner?'gifts':'tailor'),u=n%3/3,v=1-(floor(n/3)+1)/16
          if(!bags)card(0,2.917,1.173,min(3.157,w-.262),.143,atlas,u+.026,v+.005,u+.309,v+.026)
          else tag(2,0,2.918,1.173,1.443,.192)
          for(let s of S){
             const x=(W-.124)*s
             Q(x,2.844,.652,.024,.036,1.028,metal,31,0,-.173)
             if(extra)post(x,2.831,.154,.047,.278,.039,tin)
          }
       }
    }
    const baseTone=0x6d6963
    tray();frame();header()
    if(scarf){
       // Double rack, folded over the hanging bar. Give each scarf a
       // pleat in depth and a separate, uneven fringed edge.
       const a=U+.118,b=nearR-.079,T=b-a,x=(b+a)*.5
       const colors=[0x7f242a,0x99522e,0x8b8a8d,0x1d495d,0x523049,0xdeab77]
       for(let s of S){
          post(x+s*(T*.5-.021),1.343,-.124,.036,2.532,.042,tin)
          Q(x+s*(T*.5-.021),.15,-.148,.107,.199,.377,cast,23)
       }
       for(let j=0;j<2;j++){
          const n=j?8:10,d=T/n,y=j?2.556:1.539,z=j?-.239:-.017
          rail(x,y,z-.059,T+.071,.043,.047,metal)
          for(let i=0;i<n;i++){
             const u=a+d*(i+.51),v=(i*5+j*2+floor(r()*3))%6,c=colors[v],
                end=y-(j?.873:.986)-.127*r(),drift=.068*r()-.034
             const [tx,ty,tw]=counterRects[20+v]
             const pts=[],f=extra?3:2
             for(let t=0;t<=f;t++){
                const X=u+(t/f-.5)*d*1.093,Z=z+(t%2?.062:.013)+.037*r()
                pts.push([[X+drift,end+.019*r(),Z+.077],[X,y-.013,Z],(tx+1+t/f*(tw-2))/1536])
             }
             for(let t=0;t<f;t++){
                const [l,h,I]=pts[t],[L,H,J]=pts[t+1],q=1-(ty+70)/1152,p=1-(ty+2)/1152
                patch([l,L,H,h],atlas,[[I,q],[J,q],[J,p],[I,p]])
                if(extra)patch([l,[(l[0]+L[0])*.5,end-r()*.03-.015,l[2]],L],c)
             }
             P(u,y+.03,z-.031,d*.67,.079,c)
             if(extra)P(u,y+.059,z-.022,d*.71,.009,plaster)
          }
       }
       // Upper rack is high enough to leave the lower price strip
       // clear. Mount the placard directly beneath the edge rail.
       rail(x,2.712,-.113,T+.042,.192,.152,trim)
       P(x,2.674,-.027,T-.127,.027,light)
       Q(x+.193,1.595,.067,.609,.253,.025,cast,31)
       tag(26,x+.193,1.595,.091,.594,.238)
       for(let i=0;i<2;i++){
          const u=nearL+.222
          tag(20+i,u,1.178+.921*i,-.021,.384,.907)
          rail(u,.715+.927*i,-.137,.382,.028,.31,tin)
       }
       Q(door,1.641,-1.877,1.21,1.839,.195,chestnut,19)
       for(let j=0;j<4;j++){
          tag(22+j,door-.41+j*.276,1.62,-1.768,.266,1.762)
          P(door-.343+j*.276,1.501,-1.761,.074,.112,cloth)
       }
    }
    if(bags||cash){
       // Molded shells, zipped canvas sides and nested handles. The
       // foremost luggage sits inside the line of the old kickplates.
       const a=nearL+.062,b=L-.065,x=.5*(a+b),span=b-a
       function caseAt(u,y,z,W,h,n,raised){
          const col=[0x30465d,0x772f34,0x98866f][n]
          Q(u,y+h*.5+.046,z-.139,W,h,.292,col,23)
          tag(17+n,u,y+h*.5+.049,z+.017,W-.044,h-.06)
          for(let s of S){
             const q=u+s*W*.344
             if(extra){
                post(q,y+.052,z-.017,.058,.083,.074,black)
                Q(q,y+h+.034,z-.036,.071,.043,.11,black,23)
             }
             if(raised)post(u+.075*s,y+h+.168,z-.087,.016,.279,.018,tin)
          }
          rail(u,y+h+(raised?.294:.063),z-.083,.184,.037,.051,black)
          if(extra)P(u,y+h-.042,z+.024,W-.086,.009,bright)
       }
       const count=cash?4:6
       for(let j=0;j<2;j++){
          const y=.326+.981*j,n=count-j,d=span/n,z=.063-.36*j
          Q(x,y-.037,z-.201,span+.05,.096,.403,cast,23)
          rail(x,y+.019,z+.011,span+.018,.029,.041,metal)
          for(let i=0;i<n;i++){
             const u=a+(i+.5)*d,h=.623+r()*.154
             caseAt(u,y+.028,z-.008-.037*r(),d-.031,h,(i+j+1)%3,i%3===0)
          }
       }
       if(bags)for(let j=0;j<2;j++){
          const X=(U+nearR)*.5
          caseAt(X,.331+j*1.043,-.124,.615,.742,j,true)
          if(!j)rail(X,1.346,-.333,nearR-U-.043,.042,.569,chestnut)
       }
       if(cash){
          // Vertical red blade above the opening. No post in the walk.
          Q(-.882,3.833,.644,.139,.714,1.173,ironTone,31)
          for(let s of S){
             k.group(-.882+s*.078,0,.644,s*pi*.5,()=>tag(4,0,3.83,.008,1.123,.648))
             rail(-.882,3.824+.368*s,.644,.185,.037,1.251,tin)
          }
          P(-.882,3.83,1.241,.083,.627,ember)
          Q(door,.859,-1.252,.754,1.637,.621,0x3f4646,23)
          Q(door,1.357,-.941,.682,.671,.187,black,31)
          P(door,1.353,-.836,.478,.313,0x558196)
          P(door,1.411,-.827,.412,.035,cream)
          Q(door,.929,-.885,.618,.154,.299,tin,23)
          rail(door,.747,-.923,.332,.063,.108,black)
          Q(door,1.969,-.937,.747,.398,.12,black,31)
          post(door,1.737,-.977,.081,.163,.089,cast)
          tag(4,door,1.971,-.861,.679,.34)
          tag(15,x,2.283,-.092,.471,.269)
       }else{
          Q(x,2.267,-.43,span,.288,.143,trim,19)
          tag(2,x,2.269,-.344,span-.112,.243)
          for(let s of S)post(x+s*span*.433,1.317,-.512,.044,1.931,.059,tin)
       }
    }
    if(corner){
       // The stand wraps the angled Canal return. Two banks of cut
       // tees under a continuous channel, skyline cards and tags below.
       for(const [a,b] of [[nearL+.071,L-.053],[U+.054,nearR-.073]]){
          const x=(a+b)*.5,span=b-a,n=max(2,Math.round(span/.617)),d=span/n
          rail(x,2.717,-.114,span+.083,.261,.113,trim)
          P(x,2.604,-.045,span-.021,.026,light)
          tag(11,x,2.748,-.041,min(2.38,span-.107),.194)
          for(let j=0;j<2;j++){
             const y=1.706+j*.791,z=-.078-.163*j
             rail(x,y+.021,z-.137,span,.039,.041,tin)
             for(let i=0;i<n;i++){
                const t=(i+j*2+(side?1:0))%3
                const c=[0xd7d1b5,0x222c41,0x8f2123][t],X=a+d*(i+.5)
                const Y=y-r()*.077,wide=d*.364,height=.55+.092*r(),Z=z+.029*(i%2)+.009*r()
                // Each chest print follows its hanging shirt. Position
                // the collar and price tickets on the same raked plane.
                const pt=(u,v,a=0)=>[X+u,Y+v,Z+.034-.038*u-.19*(height+v)+a]
                patch([pt(-wide,-height),pt(wide,-height),pt(wide*.946,-.109),
                   pt(0,-.021),pt(-wide*.919,-.109)],c)
                for(let s of S)P(X+s*d*.347,Y-.214,Z-.043,d*.247,.25,c,0,0,s*.55)
                P(...pt(0,-.079,.01),.133,.047,t===0?blue:cloth)
                const [sx,sy]=counterRects[12+t],l=(sx+1.6)/1536,h=(sx+70.4)/1536,
                   v=1-(sy+70.5)/1152,V=1-(sy+1.5)/1152
                patch([pt(-.128,-.435,.006),pt(.128,-.435,.006),
                   pt(.128,-.172,.006),pt(-.128,-.172,.006)],atlas,[[l,v],[h,v],[h,V],[l,V]])
                if(extra){
                   P(...pt(wide*.747,-height+.057,.017),.047,.086,cream)
                   patch([pt(-.009,-.063),pt(.009,-.063),
                      [X+.009,y+.023,z-.115],[X-.009,y+.023,z-.115]],metal)
                }
             }
          }
          Q(x,.568,-.213,span,.426,.363,0x65412a,19)
          rail(x,.802,-.19,span+.042,.071,.476,chestnut)
          for(let i=0;i<n;i++){
             const u=a+(i+.5)*d
             tag(11,u,.559,-.02,d-.029,.241)
             if(extra)tag(12+i%3,u,.938,-.083,d-.13,.239)
          }
          if(!side||x>0)tag(15,x+.133,1.741,.031,.486,.276)
       }
    }
    if(cafe){
       // 153D Spring Cafe. Timber rails, a narrow window bar, stools,
       // overhead menu and the neon fruit mark just inside the glass.
       const oak=0x895125,honey=0xbf8550,spring=0x568839
       for(let i=0;i<9;i++){
          const x=(i-4)*.419
          Q(x,2.968,-1.839,.129,.077,3.396,i%3?chestnut:oak,27)
       }
       for(let s of S){
          Q(s*1.803,1.551,-1.56,.074,2.987,2.684,oak,19)
          for(let j=0;j<4;j++)Q(s*1.741,.81+j*.407,-1.603,.209,.041,2.397,honey,23)
       }
       post(-.943,1.615,-.138,.058,2.573,.153,chestnut)
       rail(-.741,.943,-.443,2.201,.088,.503,honey)
       rail(-.741,.883,-.241,2.189,.069,.079,oak)
       for(let s of S)post(-.746+s*.899,.532,-.54,.075,.827,.091,cast)
       for(let j=0;j<3;j++){
          const u=-1.469+.749*j,z=-.941
          Q(u,.102,z,.347,.048,.34,cast,23)
          post(u,.372,z,.059,.522,.06,tin)
          R(u,.613,z,u,.685,z,.19,oak,8)
          rail(u,.268,z+.096,.257,.032,.037,tin)
          for(let s of S)post(u+s*.131,.833,z-.182,.026,.414,.03,cast)
          rail(u,.972,z-.191,.367,.127,.048,chestnut)
       }
       for(let u of [-1.382,-.268,.813]){
          post(u,2.644,-1.019,.017,.629,.02,ironTone)
          Q(u,2.341,-1.019,.126,.133,.131,black,27)
          R(u,2.153,-1.019,u,2.285,-1.019,.101,light,7)
          Q(u,2.127,-1.019,.082,.043,.081,metal,27)
       }
       Q(0,2.112,-3.017,3.237,.923,.181,black,27)
       tag(7,0,2.109,-2.912,3.16,.862)
       P(-.198,1.699,-2.891,2.616,.024,light)
       Q(0,.548,-2.558,3.176,.997,.719,oak,23)
       Q(0,1.083,-2.524,3.263,.106,.864,honey,31)
       for(let i=0;i<21;i++)P((i-10)*.149,.572,-2.189,.017,.844,chestnut)
       Q(.827,1.202,-2.364,.264,.126,.161,cast,23)
       Q(.827,1.347,-2.372,.457,.244,.075,ironTone,31)
       P(.827,1.346,-2.327,.371,.192,0x9fb092)
       P(.827,1.371,-2.316,.304,.042,cloth)
       // Sleeved fruit drinks, stacked takeaway boxes and straws.
       for(let i=0;i<5;i++){
          const u=i<3?-.844+.214*i:-.214+.192*(i-3)
          const y=i<3?1.144:.989,z=i<3?-2.351:-.423
          Q(u,y+.103,z,.118,.207,.118,[0x997448,0xcc815a,spring,0xbed371,honey][i],23)
          Q(u,y+.214,z,.128,.023,.128,pale,23)
          if(extra){
             tag(8,u,y+.118,z+.067,.083,.089)
             post(u+.018,y+.269,z,.011,.095,.011,ember)
          }
       }
       for(let i=0;i<3;i++){
          Q(-1.204,1.189+.097*i,-2.379,.218,.088,.188,cloth,23)
          P(-1.204,1.193+.097*i,-2.277,.098,.026,spring)
       }
       // Wood cladding continues down to the low curb plinth.
       Q(-.717,.627,-.042,2.121,.571,.136,chestnut,19)
       for(let j=0;j<16;j++){
          const x=-1.693+j*.131
          post(x,.625,.025,.114,.523,.051,j%3?oak:honey)
       }
       rail(-.718,.917,.034,2.17,.049,.124,metal)
       const x=-1.424
       Q(x,2.006,-.181,.732,.756,.051,black,31)
       tag(8,x,2.006,-.147,.708,.733)
       for(let s of S)post(x+s*.224,2.603,-.19,.011,.456,.014,cast)
       Q(x,1.279,-.189,.734,.481,.057,trim,31)
       tag(9,x,1.279,-.149,.707,.451)
       tag(28,-.327,.638,.061,1.156,.334)
       Q(-1.437,.392,-.611,.662,.622,.476,cast,23)
       // Potted trailing foliage beside the sill, below the order board.
       Q(-.733,1.077,-.472,.179,.191,.181,0xaf6141,23)
       if(extra)for(let i=0;i<13;i++){
          const a=i*2.377,u=-.731+.134*cos(a),v=-.433+.108*sin(a),y=1.191+.208*r()
          patch([[-.725,1.134,-.434],[u+.071,y-.066,v],[u,y,v],[u-.022,y-.077,v]],
             [0x497333,0x6c903b,0x375d35][i%3])
       }
    }
    // Tread strip, drained threshold, shutter chain, conduit and worn
    // jamb. Loose paper and scuffs lie flat, outside the door swing.
    const SW=2*D-.068,mx=door,mat=cafe?0x3f3125:scarf?0x762525:0x292b2d
    strip(mx,.019,.489,SW+.03,.634,mat)
    if(extra){
       for(let j=0;j<7;j++)strip(mx,.024,.231+.081*j,SW-.093,.013,0x4d4942)
       strip(mx,.027,.775,SW+.028,.029,black)
       const s=scarf||side?-1:1,x=s*(W-.066)
       post(x,1.662,.115,.023,2.481,.029,tin)
       for(let j=0;j<3;j++)post(x,1.135+j*.654,.121,.033,.035,.045,black)
       Q(x,.868,.087,.127,.217,.127,cast,31)
       P(x,.887,.158,.077,.104,metal)
       P(x,.826,.158,.061,.017,ember)
       for(let i=0;i<(corner?9:5);i++){
          const u=(r()-.5)*(w-.423)
          if(abs(u-door)<D+.034)continue
          const v=.177+r()*.395
          P(u,.017,v,.029+r()*.064,.017+.034*r(),i%3?0x695f50:plaster,r()*2,-pi*.5)
       }
       for(let j=0;j<3;j++)P(door-D,1.456+.091*j,.082,.05,.061,[gold,metal,red][j],0,0,.066*j)
    }
    if(cafe){
       // Printed board in a narrow standing frame, inside the jamb.
       const x=-1.431
       Q(x,.551,.087,.574,.746,.044,black,31)
       tag(27,x,.716,.118,.515,.342)
       tag(29,x,.401,.119,.362,.205)
       P(x,.28,.12,.394,.021,cream)
       for(let s of S)post(x+s*.251,.13,.084,.039,.22,.04,trim)
    }
    if(scarf){
       const u=nearR-.252
       // A narrow projecting double-sided sale blade, wholly within
       // the shop bay. The lowest edge is above the old awning drop.
       for(let s of S)Q(u,3.598+s*.209,.231,.074,.039,.207,cast,31)
       Q(u,3.598,.672,.103,.638,.809,bronze,31)
       for(let s of S)k.group(u+.06*s,0,.671,s*pi*.5,()=>tag(26,0,3.598,.002,.781,.583))
       P(u,3.599,1.085,.081,.61,red)
    }
 }
 function storefront(x,w,lo,key,post,arcade=false,corner=false){
    // Explicit portal for the separate, walkable Canal Street subway.
    if(key==='metro')return window.Landmarks.subway?undefined:vestibule(x,w,lo)
    const [title,sub,m,awning,index]=signs[key]
    const H=lo-.05,h=min(3.071,H*.754),sy=(H+h)*.5,sh=H-h
    if(!near){
       P(x,h*.5,.145,w-.104,h,blue)
       if(arcade)counterTag(key==='tailor'?2:key==='textile'?0:key==='tea'?1:3,x,sy,.228,w-.112,sh-.066)
       else glyph(key,x,sy,.228,w-.112,sh-.066)
       return
    }
    const left=x-w*.5,right=x+w*.5
    patch([[left,.014,1.38],[right,.014,1.38],[right,.014,0],[left,.014,0]],cache.contact,[[0,0],[1,0],[1,1],[0,1]])
    if(arcade)return arcadeWindow(x,w,key,corner,index)
    if(key==='jing'){jing(x,w,lo);return}
    k.group(x,0,0,0,()=>{
       const metal=post||dark,frame=metal
       const d=.414
       B(0,H*.5,-d,w,H+.261,.081,ironTone)
       B(0,.192,-.046,w,.376,.818,stone)
       const door=key==='parking'||key==='garage'||key==='delivery'?0:min(w*.38,1.682)
       const display=w-door-.29
       let nx=door?max(1,Math.round(display/1.69)):1,ww=display/nx
       const left=-w*.5+.151
       const doorLeft=key==='lobby'||key==='office'||key==='bank'
       const X=doorLeft?left+door*.5:w*.5-.151-door*.5
       for(let i=0;i<nx;i++){
          const u=left+ww*(i+.5)+(doorLeft?door:0)
          const live=pane&&(index===6||index===7||index===2)
          if(live)pane(u,h*.47,-.296,ww-.023,h*.784,4.71,h*.784,0,keys.indexOf(key)*2,index===2?2:1,1)
          else paint(u,h*.47,-.173,ww-.026,h*.784,index)
          // Shallow, lit counters, distinct display stock by window use.
          // Reserve the space between the rear plane and grille for stock.
          if(index<6&&ww>.76){
             const n=min(5,max(2,floor(ww/.342)))
             const band=index===5?brassTone:index===2?bronze:frame
             B(u,.79,-.087,ww-.126,.125,.156,band)
             B(u,h*.781,-.092,(ww-.124)*.793,.033,.062,light)
             for(let a=0;a<n;a++){
               const X=u+(a-(n-1)*.5)*(ww-.165)/n,H=.117+.153*rand()
               if(index===2){
                  let t=1+(i+a)%3
                  for(let j=0;j<t;j++){
                     B(X,.905+.116*j,-.061,.231,.102,.144,j%2?pale:0xb38352)
                     P(X,.9+.116*j,.019,.128,.052,red)
                  }
               }else if(index===5&&/gem|jewel/.test(key)){
                  B(X,.931,-.083,.221,.157,.136,dark)
                  for(let t of [-1,1])P(X+t*.047,.967,.002,.014,.113,gold,0,0,t*.813)
                  P(X,.917,.004,.039,.036,pale,0,0,.648)
               }else{
                  B(X,.846+H*.5,-.074,.219,H,.164,[sage,terra,cream,blue,plaster,0xb79259,red][(i+a*2+index)%7])
                  P(X,.839+H*.57,.014,.139,H*.437,cream)
                  P(X,.845+H*.61,.016,.091,.019,soot)
               }
             }
          }
          B(u,2*h*.426,-.135,ww,.092,.192,frame)
          B(u+ww*.5,h*.5,-.091,.107,h,.221,frame)
          if(index===8||key==='office'||key==='society')P(u,h*.523,-.021,ww-.061,h*.721,grate)
          if(index!==8)B(u,.47,-.12,ww-.033,.103,.39,frame)
          if(i===0&&index!==8){
             B(u,1.711,-.081,.567,.261,.041,0xeee1c7)
             glyph(key,u,1.717,-.056,.547,.197)
          }
       }
       if(door){
          if(pane)pane(X,h*.443,-.357,door-.063,h*.884,4.184,h*.884,0,keys.indexOf(key)*2,2)
          else paint(X,h*.443,-.357,door-.063,h*.884,7)
          for(let s of [-1,1]){
             B(X+s*door*.451,h*.422,-.293,.073,h*.844,.102,frame)
             B(X+s*door*.452,1.433,-.098,.079,2.812,.354,frame)
          }
          if(door>1.23)B(X,1.222,-.273,.079,2.419,.083,frame)
          B(X,1.073,-.231,door-.124,.062,.069,frame)
          B(X,.183,-.273,door-.101,.322,.083,frame)
          R(X+.148,.93,-.159,X+.148,1.47,-.159,.026,brassTone,5)
          B(X,.111,.074,door,.192,.826,plaster)
          B(X,.213,.144,door-.13,.042,.59,ironTone)
       }
       B(0,h*.913,-.157,w-.174,h*.206,.157,blue)
       B(0,h*.825,-.046,w-.166,.107,.232,frame)
       B(0,sy,.035,w,sh+.112,.391,m)
       glyph(key,0,sy,.244,w-.121,sh-.063)
       B(0,H+.066,.113,w,.127,.487,metal)
       B(0,h-.011,.115,w,.067,.479,frame)
       B(0,h-.112,.135,w*.694,.041,.072,light)
       for(let s of [-1,1]){
          const u=s*(w*.5-.108)
          B(u,h*.5,-.033,.227,h,.814,metal)
          B(u,.317,.054,.311,.643,.717,ironTone)
          B(u,h-.263,.061,.314,.158,.744,metal)
          R(u,.59,.354,u,h-.177,.354,.081,metal,5)
       }
       if(awning){
          const z=.83,a=awning===2?.311:.231
          B(0,h+.056,z,w-.038,.072,1.242,m,0,a)
          B(0,h-.223,1.431,w-.052,.282,.047,m)
          const n=keys.indexOf(key),u=n%3/3,v=1-(floor(n/3)+1)/16
          card(0,h-.222,1.468,min(3.15,w-.16),.176,atlas,u+.015,v+.006,u+.319,v+.026)
          for(let t of [-1,1])R((w*.5-.108)*t,h-.61,.231,(w*.5-.108)*t,h-.168,1.429,.023,stone,5)
          if(awning===2)for(let j=0;j<9;j++){
             const a=(j-4)*w/9
             B(a,h+.097,z,w/25,.014,1.24,pale,0,.311)
             B(a,h-.223,1.459,w/25,.264,.016,pale)
          }
       }
       if(['floral','taiwan','market','fish','oriental','gifts','textile','petals','center','silk'].includes(key))stock(k,{rand,paint,light,patch,glyph},key,w,display)
       if(['salon','foot','clinic','herb','clean','gem','park'].includes(key)){
          const u=-w*.5+.344,y=H+.976
          B(u,y,1.033,.227,1.612,1.021,m)
          for(let s of [-1,1]){
             B(u,y+s*.732,.616,.127,.091,1.477,ironTone)
             k.group(u+s*.129,0,1.016,s*pi/2,()=>glyph(key,0,y,.017,.968,1.293))
          }
       }
    })
 }
 const ironTone=0x242424,brassTone=0xc6a460
 function jing(x,w,lo){
    k.group(x,0,0,0,()=>{
       const stoneRed=cache.rosso??=new T.MeshStandardMaterial({map:k.tex(256,256,(g,w,h)=>{
          const r=k.rng(203)
          g.fillStyle='#503535';g.fillRect(0,0,w,h)
          for(let i=0;i<410;i++){
             let x=276*r()-20,y=276*r()-20
             g.beginPath();g.moveTo(x,y)
             for(let j=0;j<12;j++)g.lineTo(x+=r()*9-3,y+=r()*11-4)
             g.strokeStyle=i%3?'#d2b2ac54':'#36222466';g.lineWidth=.44+r()*1.5;g.stroke()
          }
       }),roughness:.32})
       stoneRed.map.wrapS=stoneRed.map.wrapT=T.RepeatWrapping;stoneRed.map.repeat.setScalar(.65)
       // Marble walls wrap the deep door & display reveals. The centre pair
       // of shops is deliberately closed, keeping public entrances unchanged.
       B(0,2.338,-.716,w,4.882,.166,dark)
       const pane=window.CityOfficePane?.(k)
       const stoneCream=0xe7d9b8
       const garden=window.Downtown?.gardenAssets(k)
       const pot=(x,z,y,index)=>{
          const potTone=index?0xe4d4ae:0x386945
          for(let i=0;i<5;i++){
             const a=y+i*.117
             R(x,a,z,x,a+.115,z,[.156,.214,.232,.164,.15][i],i===3?brassTone:potTone,10)
          }
          for(let i=0;i<6;i++){
             const ang=i*pi/3,stem=y+.87+.092*(i%4),X=x+.273*sin(ang),Z=z+.14*cos(ang)
             R(x,y+.553,z,X,stem,Z,.014,0x4c5223,4)
             if(garden)P(X,stem,Z,.634,.724,i%2?garden.dark:garden.leaves,ang*.38,-.21,ang)
             if(index&&i%2===1)k.add(new T.IcosahedronGeometry(.081).translate(X,stem+.234,Z),i===1?red:gold)
          }
       }
       for(let s of [-1,1]){
          const X=s*3.602
          B(2.41*s,2.301,-.209,.542,4.759,.529,stoneRed)
          B(s*(w*.5+4.551)*.5,2.287,-.236,max(.118,w*.5-4.551),4.807,.574,stoneRed)
          B(X,4.189,-.256,2.105,1.068,.597,stoneRed)
          if(pane)pane(X,1.835,-.563,1.879,3.668,4.24,3.664,0,121,2)
          else paint(X,1.835,-.563,1.879,3.668,7)
          for(let t of [-1,1]){
             B(X+t*.902,1.849,-.146,.164,3.706,.912,cream)
             for(let h of [.145,3.19,3.425])B(X+t*.902,h,.255,.238,.116,.189,stoneCream)
          }
          B(X,3.648,.142,2.07,.323,.396,cream)
          for(let j=0;j<3;j++)B(X,3.597+.1*j,.326,2.171+.064*j,.07,.171,stoneCream)
          trimArch(X,3.83,.176,1.069,cream)
          trimArch(X,3.83,.184,.826,stone)
          for(let j=-5;j<=5;j++){
             const a=j*pi/14
             B(X+.958*sin(a),3.816+.593*cos(a),.215,.083,.123,.13,stoneCream,0,0,-a)
          }
          for(let j of [0,1,2]){
             const r=.267-.073*j
             R(X,4.107,.221+j*.081,X,4.107,.295+j*.081,r,j===1?stone:stoneCream,15)
          }
          B(X,2.644,-.111,1.728,.145,.636,oil)
          B(X,1.878,.115,.072,3.571,.114,dark)
          B(X,.107,-.154,1.739,.192,.641,oil)
          B(X,3.715,-.216,1.721,.521,.831,cream)
          B(X,3.421,-.206,1.269,.074,.217,light)
          pot(X-.315,-.211,.182,1)
          pot(X+.335,-.183,.191,1)
          const A=s*2.311
          B(A,.122,.458,.526,.251,.534,stoneCream)
          for(let j=0;j<3;j++)B(A,.224+j*.106,.458,.572-.092*(j%2),.081,.533,cream)
          const lion=(x,y,z,r,c,a=1,t=1)=>k.add(
            new T.IcosahedronGeometry(r).scale(a,t,1).translate(A+x,y,z),c)
          lion(0,.607,.458,.221,plaster,1,1.31)
          lion(0,.875,.536,.221,cream,1,1.061)
          lion(0,.847,.698,.121,stoneCream,1.26,.778)
          lion(0,.91,.802,.042,stone,1.58)
          B(A,.821,.793,.143,.031,.041,bronze)
          for(let j=-4;j<=4;j++)lion(.197*sin(j*.54),.889+.21*cos(j*.54),.54,.067,j%2?cream:stoneCream)
          for(let u of [-1,1]){
             lion(u*.089,.937,.729,.024,bronze)
             lion(u*.076,.978,.723,.035,stoneCream,1.71)
             B(A+.094*u,.587,.655,.081,.249,.124,cream)
             lion(u*.102,.472,.704,.079,stoneCream,1.118,.835)
          }
          R(A,4.931,.032,A,5.18,.782,.027,dark,5)
          B(A,5.15,.772,.266,.17,.321,oil)
          B(A,5.058,.793,.233,.025,.275,light)
       }
       if(pane)for(let i=0;i<4;i++)pane((i-1.5)*1.053,1.853,-.548,1.088,3.779,4.251,3.779,0,53,2,1)
       else paint(0,1.829,-.542,4.28,3.61,6)
       P(0,1.832,.114,4.203,3.656,centreGlass())
       for(let i of [-2,-1,0,2])B(i*1.058,1.854,.157,.102,3.703,.162,dark)
       for(let i of [-1,0,1])B(i*1.058,3.394,.159,.046,.649,.169,dark)
       for(let t of [-1,1]){
          R(-1.06+t*.081,.837,.284,-1.06+t*.081,1.94,.284,.025,bronze,6)
          B(-1.06+t*.081,1.128,.25,.044,.613,.043,bronze)
          B(t*1.044,.089,-.131,2.063,.177,.721,oil)
          B(t*1.044,3.74,-.164,2.082,.184,.816,oil)
          B(t*1.044,3.639,-.199,1.41,.032,.081,light)
       }
       pot(.629,-.222,.178,0)
       pot(1.611,-.229,.178,1)
       B(1.131,.497,-.194,.562,.619,.338,stoneCream)
       B(1.131,.831,-.187,.659,.068,.383,gold)
       pot(1.125,-.185,.872,1)
       B(-1.01,.037,.822,1.864,.056,1.533,0x7b2421)
       const logo=cache.logo??=new T.MeshStandardMaterial({map:k.tex(768,216,(g,w,h)=>{
          g.fillStyle='#9a1714';g.fillRect(0,0,w,h)
          g.fillStyle='#211f21';g.fillRect(0,146,w,h-146)
          g.textAlign='center';g.textBaseline='middle'
          g.font='bold 110px "Microsoft Yahei",serif'
          for(const [x,y,m] of [[1,6,'#550e02'],[-1,-1,'#ffde75'],[0,1,'#f2ae3c']]){
             g.fillStyle=m
             Array.from('金豐酒樓').forEach((c,i)=>g.fillText(c,96+192*i+x,79+y))
          }
          g.font='bold 42px Arial,sans-serif'
          g.fillStyle='#ed6b43';g.fillText('J I N G   F O N G   R E S T A U R A N T',384,182,734)
       }),roughness:.421})
       B(0,2.866,.172,4.43,.452,.37,oil)
       card(0,2.854,.368,4.313,.422,logo,0,.008,1,.311)
       B(0,4.243,.261,4.924,.888,.632,red)
       card(0,4.243,.589,4.809,.858,logo,0,.34,1,.997)
       for(let s of [-1,1])B(0,4.243+s*.451,.503,4.956,.042,.21,bronze)
    })
 }


 function frontage(a,d,h,n,finish,lo,style,count,stores,pads=[]){
    run(a,d,w=>{
       const post=style==='pier'?evergreen:style==='garage'?sage:style==='iron'?0x333527:dark
       if(far){
          P(0,lo*.5,.071,w,lo,post)
          P(0,h-.416,.073,w,.462,post)
          return
       }
       const items=stores.split(' '),width=w/items.length
       if(style==='subway'&&items.length===5){
          const widths=[5.41,4.49,6.02,7.04,w-22.96]
          let X=-w*.5
          for(let j=0;j<items.length;j++){storefront(X+widths[j]*.5,widths[j],lo,items[j],post,true);X+=widths[j]}
       }else for(let i=0;i<items.length;i++)storefront((i+.5-items.length*.5)*width,width,lo,items[i],post,style==='subway',true)
       if(near&&style==='garage'){
          B(0,lo+.163,.056,w,.511,.61,evergreen)
          for(let j=0;j<=items.length;j++){
             const x=width*(j-items.length*.5)
             B(x,3.528,.168,.417,7.12,.416,sage)
             B(x,6.943,.128,.701,.439,.593,cream)
          }
          B(0,6.439,.072,6.18,1.263,.48,cream)
          B(0,7.263,.061,3.428,.872,.421,sage)
          B(0,7.575,.061,1.682,.541,.416,cream)
          B(0,6.142,.274,4.98,.871,.137,evergreen)
          glyph('parking',0,6.163,.355,4.79,.735)
          for(let s of [-1,1])B(s*2.558,6.607,.133,.239,.981,.631,sage)
       }
       upper(w,h,lo,n,count,finish,style)
       for(let f of pads)escape(w*f,w,h,lo,n,style==='pier'?jade:oil)
    })
 }
 function pagoda(a,d,h,lo,count,shops,high){
    run(a,d,w=>{
       if(far){
          P(0,h*.46,.095,w,h*.86,0x49505a)
          for(let y of high?[13.56,18.07,23.26]:[9.13])P(0,y,.123,w,.701,red)
          return
       }
       const keys=shops.split(' '),cell=w/keys.length
       for(let i=0;i<keys.length;i++)storefront((i+.5-keys.length*.5)*cell,cell,lo,keys[i],red)
       const n=high?5:1,bay=w/count,dh=(h-lo-.228)/n
       for(let j=0;j<n;j++){
          const y=lo+(j+.5)*dh
          P(0,y,.09,w,dh,0x364149)
          for(let i=0;i<count;i++){
             const x=(i+.5-count/2)*bay
             for(let t of [-1,1])sash(x+t*bay*.228,y+.12,.164,bay*.451,dh-.659)
             if(near){
                B(x,y+.113,.213,.069,dh-.58,.104,bronze)
                B(x,y+.741,.215,bay,.069,.109,ironTone)
             }
          }
          if(j===0||j===1||j===3){
             B(0,y+dh*.5-.093,.168,w,.418,.469,bronze)
             if(near)for(let i=0;i<count*3;i++)P((i+.5-count*1.5)*bay/3,y+dh*.5-.072,.414,.222,.192,clayTone)
          }
       }
       for(let j=0;j<=count;j++){
          const x=bay*(j-count/2)
          if(near)R(x,lo-.011,.241,x,h+.191,.241,.198,red,8)
          else P(x,(lo+h)/2,.331,.34,h-lo,red)
       }
       for(let y of high?[lo+dh*2.5,lo+dh*3.64,h]:[h]){
          if(near)for(let i=0;i<=count;i++){
             const x=(i-count/2)*bay
             const rise=.71*Math.pow(abs(2*x/(w+1.664)),7)
             // Stacked dougong brackets below the swept tile eaves.
             B(x,y-.57+rise,.412,.511,.147,.741,bronze)
             B(x,y-.438+rise,.492,.637,.139,1.062,red)
             B(x,y-.319+rise,.621,.792,.124,1.232,evergreen)
             B(x,y-.153+rise,.676,.297,.263,1.189,red)
             for(let t of [-1,1]){
                B(x+t*.363,y-.213+rise,.657,.161,.131,.732,red)
                B(x+t*.191,y-.431+rise,.983,.094,.088,.154,gold)
             }
          }
          const pieces=near?min(24,count*4):3
          const lift=t=>.71*Math.pow(abs(2*t-1),7)
          for(let j=0;j<pieces;j++){
             const u=j/pieces,v=(j+1)/pieces,r=lift(u),s=lift(v),L=(w+1.664)/pieces
             const X=(w+1.664)*((u+v)*.5-.5),Y=y+(r+s)*.5
             const a=Math.atan2(s-r,L)
             B(X,Y,.789,L+.034,.217,1.719,0x345348,0,.325,a)
             if(near){
                B(X,Y-.238,1.536,L+.059,.148,.154,0x66251b,0,0,a)
                B(X,Y-.338,1.274,L+.063,.155,.378,bronze,0,0,a)
                for(let t of [-1,1])B(X+t*L*.24,Y+.12,.762,.057,.11,1.734,0x416452,0,.323,a)
             }
          }
       }
    })
 }
 function bank(p){
    const a=lerp(p[12],p[13],61.81)
    shell(p,-.25,9.3,buff,[[p[10],p[11]],[p[11],p[15]],[p[15],p[0]]],4.49)
    const q=[[-16.68,61.54],p[3],p[0],p[15],a]
    shell(q,9.29,23.4,buff)
    if(!far)shell([[-16.68,61.54],p[3],[-21.13,73.67],[-17.24,73.85]],23.42,27.31,stone)
    pagoda(p[11],p[10],9.28,4.49,3,'office',false)
    pagoda(a,p[11],9.28,4.49,13,'clinic wholesale center clinic market tea center lobby',false)
    pagoda(p[15],a,23.39,4.49,9,'coffee bank bank center gem',true)
    pagoda(p[0],p[15],23.39,4.49,3,'bank coffee',true)
 }
 function roof(p,h,bin){
    if(far||bin===ids[13])return
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),x=(min(...xs)+max(...xs))*.5,z=(min(...zs)+max(...zs))*.5
    const top=bin===ids[11]?32:bin===ids[14]?26.49:h
    if(bin===ids[0])B(-17.14,30.651,-77.68,2.681,4.102,5.13,terra)
    if(bin===ids[11]){
       shell([[15.28,-12.8],[15.88,-2.95],[21.72,-3.31],[22.68,12.4],[37.6,11.5],[36.64,-4.57],[31.97,-4.3],[31.39,-13.76]],24.611,28.2,terra)
       shell([[19.01,-7.47],[19.27,-3.16],[21.72,-3.31],[22.26,5.75],[34.66,5],[34.82,7.63],[33.61,7.7],[33.68,9.15],[32.31,9.25],[32.47,11.83],[37.6,11.5],[36.64,-4.57],[31.97,-4.3],[31.39,-13.76],[18.7,-13.01]],28.21,32,ox)
       B(20.45,34.15,-10.41,2.977,4.32,5.12,terra)
       B(35.07,34.15,9.46,4.842,4.32,4.382,terra)
    }
    if(bin===ids[14]){
       shell([[29.28,75.68],[28.89,72.51],[17.17,73.95],[20.03,97.26],[29.9,96.03],[28.01,80.65],[29.86,80.41]],22.51,26.5,stone)
       B(22.34,28.35,75.63,9.54,3.68,3.61,stone)
    }
    if(!near)return
    if(bin===ids[1]||bin===ids[0]){
       const X=bin===ids[1]?-24.44:-32.47,Y=bin===ids[1]?h:25.8
       for(let a of [-1,1])for(let d of [-1,1]){
          R(X+a,Y,z+d,X+a,Y+2.84,z+d,.097,ironTone,5)
          R(X+a,Y,z+d,X-a,Y+2.84,z+d,.034,ironTone,4)
       }
       R(X,Y+2.53,z,X,Y+6.63,z,1.839,0x695748,28)
       k.add(new T.ConeGeometry(2.01,1.146,20).translate(X,Y+7.19,z),tar)
       for(let j=0;j<9;j++)R(X,Y+2.751+j*.425,z,X,Y+2.81+j*.425,z,1.874,ironTone,16)
    }
    if(bin===ids[14]){
       const X=24.15,Z=84.24
       for(let s of [-1,1])for(let d of [-1,1]){
          R(X+1.21*s,26.47,Z+1.21*d,X+1.21*s,28.09,Z+1.21*d,.073,oil,4)
          R(X+1.21*s,26.47,Z+1.21*d,X-1.21*s,28.09,Z+1.21*d,.036,oil,4)
       }
       R(X,28.03,Z,X,31.85,Z,1.517,0x8d7962,22)
       for(let j=0;j<6;j++)R(X,28.18+j*.67,Z,X,28.233+j*.67,Z,1.565,oil,16)
       k.add(new T.ConeGeometry(1.696,.75,22).translate(X,32.187,Z),tar)
    }
    for(let j=0;j<(bin%3===1?1:2);j++){
       const X=(bin===ids[0]?-21.5:x)+(j?1.43:-1.429)
       const Z=bin===ids[11]?1:z+(bin%4-2)*.355+j*.372
       const H=.811+((bin+j)%5)*.121
       B(X,top+H*.5,Z,2.081,H,1.73,stone)
       B(X,top+H+.022,Z,2.189,.094,1.843,plaster)
       R(X,top+H+.07,Z,X,top+H+.148,Z,.641,dark,10)
       for(let q=-3;q<=3;q++)P(X,top+H*(.55+q*.109),Z+.871,1.784,.081,soot)
    }
 }
 function lot([bin,h,n,finish,lo,style,...runs]){
    const ring=b.members[bin]
    if(!ring?.length)return
    const cs=cos(b.ry),sn=sin(b.ry)
    const p=ring.map(([x,z])=>[cs*(x-b.x)-sn*(z-b.z),sn*(x-b.x)+cs*(z-b.z)])
    if(style==='bank'){bank(p);return}
    const edges=runs.map(([a,d])=>[p[a],p[d]])
    shell(p,-.194,bin===ids[0]?25.8:h,finish,edges,lo)
    if(bin===ids[0])shell([p[0],p[1],p[2],[-27.78,-65.16]],25.802,h,finish)
    for(let [a,d,count,stores,pads] of runs){
       let start=p[a],end=p[d]
       const [dx,dz]=[end[0]-start[0],end[1]-start[1]]
       const reverse=abs(dz)>abs(dx)?start[0]*dz<0:((bin===ids[15]||bin===ids[13])?dx>0:dx<0)
       if(reverse)[start,end]=[end,start]
       frontage(start,end,h,n,finish,lo,style,count,stores,pads)
    }
    roof(p,h,bin)
 }
 k.group(b.x,0,b.z,b.ry,()=>{
    if(far)scheme.forEach(lot)
    else k.phases(...scheme.map(row=>function centreFront(){lot(row)}),yard)
 })
 function yard(){
    if(!far)parking(k,{near,grate,rand,patch,glyph,light,T})
    if(!near)return
    // Narrow service yard at the break between 210 and 214.
    k.group(11.684,0,-38.432,-pi/2,()=>{
       B(0,1.418,-.157,7.661,2.831,.172,0x404440)
       for(let j=0;j<37;j++)B((j-18)*.202,1.436,-.048,.062,2.679,.068,0x555953)
       for(let x of [-3.692,.021,3.692])B(x,1.459,.015,.14,2.921,.157,oil)
       for(let y of [.176,1.406,2.711])B(0,y,.032,7.589,.091,.168,oil)
       glyph('service',1.815,1.922,.123,1.731,.356)
       B(-.08,1.237,.123,.39,.237,.081,bronze)
       B(0,2.874,.091,7.688,.111,.271,soot)
    })
    // Rear drain line, parking sign and ventilation grilles above Hester.
    k.group(22.889,0,73.255,-pi+.122,()=>{
       B(0,5.919,.251,11.185,2.241,.22,blue)
       glyph('park',0,5.958,.391,10.911,2.038)
       for(let s of [-1,1]){
          R(8.761*s,.161,.191,8.761*s,22.213,.191,.091,plaster,6)
          for(let y of [4.566,8.534,12.711,16.732]){
             B(7.257*s,y,.248,1.283,1.603,.111,dark)
             for(let j=-4;j<=4;j++)B(s*7.257,y+.162*j,.338,1.253,.078,.081,stone)
          }
       }
    })
    for(let [x,z,d] of [[-11.41,-79.2,1],[-11.41,-64.53,1],[-11.35,-43.26,1],[11.27,-68.04,-1],[11.31,-51.02,-1],[11.35,-34.18,-1],[11.66,-20.84,-1],[11.89,18.95,-1],[-10.49,72.31,1]]){
       k.group(x,0,z,d*pi/2,()=>{
          B(0,1.17,.228,.316,.484,.207,soot)
          B(0,1.164,.348,.268,.419,.051,shadeTone)
          R(0,1.391,.274,0,4.799,.274,.038,clayTone,5)
          R(0,4.79,.274,0,5.101,-.198,.035,clayTone,5)
          R(.094,.706,.034,.094,.706,.476,.101,red,6)
          R(-.035,.706,.461,.253,.706,.461,.087,brassTone,6)
          B(0,.891,.138,.334,.188,.053,red)
       })
    }
 }
}
function stock(k,c,key,w,span){
 const {patch,glyph,paint,rand}=c,{box:B,rod:R,plane:P}=k
 const W=min(span*.923,3.61),X=-w*.5+W*.5+.294
 if(['gifts','market','silk','center','textile'].includes(key)){
    const cloth=[0x5f8290,0x404548,0xd1b395,0x742125,0x29384d,0x585764,0x2b3a51]
    for(let s of [-1,1]){
       R(X+s*W*.469,.066,1.06,X+s*W*.469,1.923,1.06,.026,stone,5)
       B(X+s*W*.469,.084,1.06,.078,.092,.613,dark)
    }
    R(X-W*.481,1.879,1.06,X+W*.481,1.879,1.06,.027,stone,5)
    for(let j=0;j<8;j++){
       const a=X+(j-3.5)*W/8,col=cloth[floor(rand()*cloth.length)],d=.935+rand()*.21
       B(a,1.722,1.06,.017,.295,.027,stone)
       k.group(a,0,1.06,(j===7?.101:.576),()=>{
          B(0,1.188,d-1,.41,.731,.11,col)
          for(let s of [-1,1])B(s*.232,1.48,d-1,.203,.291,.117,col,0,0,.471*s)
          B(0,1.559,d-1,.192,.074,.121,dark)
          P(0,1.311,d-.934,.161,.076,j%2?stone:cream)
       })
    }
    glyph(key,X,1.991,1.094,.839,.172)
    return
 }
 const flower=key==='petals'||key==='floral'
 const length=W/3
 for(let i=0;i<3;i++){
    const x=X+(i-1)*length,y=.621+(i%2)*.07
    B(x,y*.5,.921,length*.941,y,.761,flower?0x353d35:key==='fish'?pale:0x987648)
    B(x,y-.147,1.328,length*.92,.041,.039,bronze)
    B(x,y+.034,.921,length*.981,.107,.796,flower?0x48604b:key==='fish'?cream:0xb38c59)
    B(x,y+.08,.94,length*.864,.056,.65,0x405128)
    P(x,y-.213,1.362,length*.53,.185,pale)
    for(let j=0;j<(flower?10:12);j++){
       const a=x+(rand()-.5)*length*.76,b=.94+(rand()-.5)*.529,H=y+.129+(flower?rand()*.494:0)
       if(flower){
          patch([[a-.021,y,b],[a+.023,y,b],[a+.006,H+.042,b]],0x46653a)
          patch([[a,H-.106,b],[a+.132,H-.06,b],[a+.028,H,b]],0x557437)
       }
       const m=flower?[0xcc8b89,0xdab54a,0xac252a,pale][j%4]:key==='fish'?0xb5c4b6:[0x739036,0xbc841d,0x9a3429][i]
       k.add(new k.T.OctahedronGeometry(.092,0).scale(key==='fish'?1.749:1,.94,1).translate(a,H,b),m)
    }
 }
}
const spaces=[[15.81,43.86],[15.81,46.64],[15.81,49.42],[15.81,60.54],[15.81,63.32],[15.81,66.1],[15.81,68.88],[15.81,71.66],[29.26,43.86],[29.26,46.64],[29.26,49.42],[29.26,54.98],[29.26,57.76],[29.26,60.54],[29.26,66.1],[29.26,68.88]]
function parking(k,c){
 const {near,grate,rand,patch,glyph,light,T}=c,{box:B,plane:P,rod:R}=k
 B(24.77,.017,56.347,25.31,.062,31.693,0x424245)
 for(let s of [-1,1]){
    const z=s<0?45.772:65.112,w=s<0?10.26:17.24
    B(12.19,.195,z,.248,.289,w,stone)
    if(!near)continue
    P(12.211,1.132,z,w,1.744,grate,-pi/2)
    B(12.21,2.022,z,.078,.08,w,oil)
    for(let j=0;j<=w;j+=2.316)B(12.18,1.063,z-w*.5+j,.079,2.098,.092,oil)
    k.group(12.18,0,z,-pi/2,()=>glyph('park',0,1.29,.141,2.907,.768))
 }
 if(!near)return
 for(let i=0;i<=11;i++)for(let X of [15.81,29.26])B(X,.057,42.47+i*2.78,5.947,.012,.083,0xb8b5a2)
 const mats=[0x4e5356,0x1f3037,0x636669,0x282927,0x792827,0xcac8bf,0x24252a,0x858e90]
 for(let [i,[x,z]] of spaces.entries()){
    const m=mats[i%8],h=1.473+(i%3===0?.294:0)
    k.group(x,0,z,(x>20?1:-1)*pi*.5+(rand()-.5)*.09,()=>{
       B(0,.594,0,1.794,.657,4.47,m)
       B(0,.237,0,1.744,.131,4.451,dark)
       B(0,.961,.117,1.792,.18,3.93,m)
       B(0,h,-.178,1.46,.143,1.706,m)
       for(let s of [-1,1]){
          const pos=(X,z)=>[X,.999,z],top=(X,z)=>[X,h,z]
          const ends=[pos(-s*.878,s*1.674),pos(s*.878,s*1.674),top(s*.731,-.178+s*.872),top(-s*.731,-.178+s*.872)]
          const side=[pos(s*.881,s*1.674),pos(s*.881,-s*1.674),top(s*.731,-.178-s*.872),top(s*.731,-.178+s*.872)]
          patch(ends,0x273740);patch(side,0x2a373d)
          R(...pos(s*.891,s*1.673),...top(s*.735,-.178+s*.874),.048,m,4)
          B(0,.52,2.241*s,.342,.166,.035,pale)
          for(let t of [-1,1]){
             R(s*.767,.391,t*1.377,s*.987,.391,t*1.377,.323,0x181a1b,8)
             R(s*.974,.391,t*1.377,s*.998,.391,t*1.377,.182,stone,7)
             B(t*.632,.793,s*2.217,.404,.178,.094,s>0?pale:0x93262a)
          }
       }
    })
 }
}
let stationRing
function init(k,b){
 const cs=cos(b.ry),sn=sin(b.ry)
 stationRing=b.members['1002362']?.map(([x,z])=>[cs*(x-b.x)-sn*(z-b.z),sn*(x-b.x)+cs*(z-b.z)])
}
function block(x,z,y){
 if(y<-.5)return false
 if(x> -25&&x< -10.7&&z>127.8&&z<161&&stationRing){
    const X=x+10.7914674867,Z=z-147.6821195711
    const sx=-.002928239*X-.999995713*Z,sz=.999995713*X-.002928239*Z
    if(abs(sx)<=3.01&&sz>=(window.Landmarks.subway?-10.001:-2.83))return false
    return CityGeo.contains(stationRing,x,z)
 }
 if(x>11.51&&x<11.963&&z> -42.296&&z< -34.571)return true
 if(x<11.93||x>31.63||z<40.49||z>74.03)return false
 if(x<12.39&&!(z>51&&z<56.34))return true
 for(let [X,Z] of spaces)if(abs(x-X)<2.297&&abs(z-Z)<.933)return true
 return false
}
window.Landmarks ||= {}
window.Landmarks.centre={phased:true,phaseMid:true,bins:ids.map(String),ignoreBins:['1002362'],h:36.3,north:31.7,w:103,depth:322,lon:-73.99924130148,lat:40.71891411592,init,block,build}

})()
