'use strict'
// West/east street elevations ordered from Canal down to Pell. Each front
// follows a pair of vertices in the original NYC building footprint ring.
;(()=>{
const PI=Math.PI,H=PI/2,bone=0xd4c6ae,limestone=0xb89c82,clay=0x9f4935,crimson=0xa52327,
 amber=0xd8ac64,iron=0x262424,jade=0x1d503e,slate=0x343935,oak=0x6f4026,red=0x9c4d3d
const north=[
 [1002392,15.07,4,0xa34132,[0,2,4,'81',iron]],
 [1002393,17.60,5,0xa0513c,[1,2,4,'79',jade]],
 [1002394,14.94,4,0x995a45,[1,2,4,'77',0x506047]],
 [1002395,16.44,5,0xa14232,[0,1,5,'73 75',jade]],
 [1002396,20.47,6,0xa24c40,[6,7,6,'69 71',iron]],
 [1002397,18.34,5,0xa74b3d,[2,4,4,'67',0x943e34]],
 [1077165,22.04,7,0x9c472d,[0,1,4,'65',iron]],
 [1002398,19.07,6,0xa85a40,[9,10,4,'63',jade]],
 [1002399,19.30,6,0xa35638,[8,9,4,'61',jade]],
 [1079420,18.28,5,0xcb9973,[1,2,4,'59',iron]],
 [1077578,17.83,5,0xa26047,[4,5,4,'57',iron]],
 [1002400,13.78,4,0xb07158,[0,1,7,'55a 55',jade],[1,2,2,'76b']],
 [1002409,15.29,4,0xb06a47,[3,4,4,'76',jade]],
 [1002408,17.11,5,red,[5,6,4,'74',jade]],
 [1002407,16.82,5,0xa2503c,[6,8,4,'72',iron]],
 [1002406,16.39,5,red,[4,5,4,'70',jade]],
 [1002405,16.39,5,0x994734,[4,5,4,'68',jade]],
 [1002404,12.29,4,0xaa714a,[7,8,4,'66']],
 [1002403,21.19,5,0xede5d4,[17,19,9,'64 62 60']],
 [1079425,15.08,5,0xb1a38f,[6,8,4,'58',iron]],
 [1002402,21.31,6,0xa34434,[13,14,9,'56 54 52',jade],[10,13,6,'74b 72b',jade]]
]
const south=[
 [1001813,7.27,2,0xbcad97,[1,4,6,'53s 53a'],[0,1,5,'77b 79b']],
 [1001814,16.91,5,0xab6447,[1,3,4,'51',iron]],
 [1001815,20.13,6,0xbb9678,[2,3,6,'47 49',jade]],
 [1079238,18,5,0xb4684e,[2,3,4,'45',jade]],
 [1001816,20.62,6,0x9a462c,[3,4,4,'43',jade]],
 [1001817,28.21,6,0xe7d8bd,[4,5,3,'41']],
 [1001789,22.92,7,0x99583d,[14,15,5,'50 yarn',jade],[15,0,8,'69b 71b',iron]],
 [1001788,10.64,3,0xb89d76,[2,3,3,'48']],
 [1001787,10.34,3,0xb34b43,[6,7,3,'46']],
 [1001786,28.58,6,0xc39168,[2,3,8,'44 42',iron]]
]
// Shop lettering, palette, fit-out, projecting blade text. Cross street
// returns (b) and adjoining storefronts share buildings.
const paint={
 v:['#e8e6df','#415844',0xf4eee6,0x797263],r:['#b02123','#ffe9ba',0xa42225,0x802121],c:['#fbeacf','#b12c29',bone,0x67332c],
 g:['#1c6141','#f8eec2',0x1e7643,jade],j:['#174a3a','#e5bd65',jade,0x553521],
 b:['#264c81','#ffdfb2',0x1f4987,0x233758],w:['#eeebe2','#195063',0xcccaba,slate],
 y:['#f0c641','#912027',0xdab043,crimson],a:['#672220','#f3ca6b',0x582421,oak],
 k:['#312924','#edc17f',0x242221,iron],p:['#ce5360','#fff6dd',0xc84764,crimson]
}
const shops={
 81:['喜喜飯店','HOY WONG RESTAURANT','y','noodle'],
 79:['天仁茗茶','TenRen’s TEA TIME','g','tea','TEA TIME'],
 77:['仁安西藥房','PEOPLES PHARMACY','a','med','仁安西藥房'],
 75:['天仁茗茶','TenRen’s TEA & GINSENG','g','tea','天仁茗茶'],
 73:['','CONFORD SHOES','b','shoes'],
 71:['','71   •   MOTT STREET','c','gift'],
 69:['','456 NEW SHANGHAI','b','noodle','456'],
 67:['大旺飯店','BIG WONG RESTAURANT','y','roast','大旺飯店'],
 65:['','CHUNG WAH PHARMACY','w','med','PHARMACY'],
 63:['百利寶公司','Bok Lei Po Trading Inc.','p','gift'],
 61:['文華閣酒家','NEW MANDARIN COURT','c','noodle','文華閣酒家'],
 59:['','MALAYSIA BEEF JERKY','r','gift','JERKY'],
 57:['','57   •   MOTT STREET','k','gift'],
 55:['','CHINATOWN GIFTS','r','gift','GIFTS'],
 '55a':['','NEW YORK','b','shoes'],
 '76b':['','BAYARD STREET','c','gift'],
 76:['蛋撻王','EGG CUSTARD KING','y','cake'],
 74:['','GOOD FIELD TRADING CO., INC.','r','gift','書報雜誌'],
 72:['','MAO CHANG VISION CENTER','k','optic','眼鏡'],
 70:['杏福西餐','HON CAFE','c','cake','杏福西餐'],
 68:['','VEGETARIAN','g','veg','素食'],
 66:['篁上篁海鮮酒家','AMAZING 66','c','noodle','海鮮酒家'],
 64:['美東佛教研究總會','EASTERN STATES BUDDHIST TEMPLE','a','temple'],
 62:['紐約中華公所','CHINESE CONSOLIDATED BENEVOLENT ASSOCIATION','k','civic'],
 60:['','FU HUA TRADING','r','gift'],
 58:['','KING’S KITCHEN','y','roast','BBQ'],
 56:['點心    餃子    麵','WONTON NOODLE 1978','c','noodle','NOODLE'],
 54:['','H.K. WONTON GARDEN','y','veg','WONTON'],
 52:['','MOTT STREET OPTICAL','w','optic'],
 '72b':['吃茶三千','CHICHA San Chen','v','tea'],
 '74b':['','MOTT STREET OPTICAL','w','optic'],
 '53a':['','MARK’S WINE & SPIRITS','a','wine','WINES'],
 '53s':['','HÄAGEN-DAZS','c','cake'],
 '77b':['','ICE CREAM','p','cake'],
 '79b':['','WINES & SPIRITS','a','wine'],
 51:['','TEARIFFIC','g','tea','TEA'],
 49:['','49 MOTT ST','r','noodle'],
 47:['美東聯成公所','LIN SING ASSOCIATION','a','civic'],
 45:['','GREEN TEA CAFÉ','g','tea','GREEN TEA'],
 43:['','CHA KEE','r','noodle','CHA KEE'],
 41:['美麗華','MEI LAI WAH BAKERY','c','cake'],
 50:['','YUNHONG CHOPSTICKS','r','gift','CHOPSTICKS'],
 yarn:['','OLD SHANGHAI','a','gift'],
 '71b':['回春藥材行','WUI CHEUN','g','med'],
 '69b':['','WEST NEW MALAYSIA','r','noodle','69'],
 48:['','FA GUO SAN','p','gift'],
 46:['','46 MOTT STREET','b','gift','四十六'],
 44:['明輝圖書公司','MING FAY BOOK STORE','y','book'],
 42:['阿旺餅屋','AH WONG BAKERY','r','cake','餅屋'],
 crown:['','GROSSMAN & FELDMAN','k'],
 lin:['美東聯成公所','LIN SING ASSOCIATION','c'],
 rackCloth:['','LEE FAMILY ASSOCIATION','j'],
 ccba:['紐約中華公所','62 MOTT STREET','a'],
 hok:['','HOK SHAN BUILDING','a'],
 soo:['','SOO YUEN','j'],
 street:['勿街','MOTT ST','g'],
 bay:['','BAYARD ST','g'],
 rackGoods:['麵    餃子','NOODLES    •    DUMPLINGS','r'],
 beauty:['美 容','BEAUTY','w'],
 news:['','LOU YOUNG','r']
}
const open=new Set('79 75 69 67 64 61 76 56 51 45 41 50 42 44 69b 58 59 43'.split(' '))
const fronts=Object.fromEntries(Object.entries(shops).map(([key,[han,en,p]])=>[key,[han,en,...paint[p],open.has(key)]]))
const stallKeys=new Set('81 74 68 57 55 55a 53s 50 46 44'.split(' '))
const exhibits=new Set('81 77 73 65 74 72 70 68 66'.split(' '))
const stallSide=key=>['81','43','68','53s'].includes(key)?-1:1
const phase=(k,jobs)=>{if(k.phases)k.phases(...jobs);else for(const job of jobs)job()}

// Locally drawn lightboxes. Column, centre height, depth of the face,
// height, extension to the outermost edge, ground, letters and cap.
// The bilingual trade descriptions are interpretive. See research/mott.md.
const projections={
  77:[ .418,5.09, .91,2.91,2.196,'#f3e3be','#355143','PHARMACY'],
  75:[ .409,5.57,1.08,3.28,2.411,'#106043','#fff2c2','TEA'],
  74:[-.424,4.81, .855,2.27,2.078,'#9d161a','#ffe7a9','LOU YOUNG'],
  72:[ .423,4.69,1.21,2.12,2.333,'#102d34','#efd79e','OPTICAL'],
  70:[ .41, 5.72,1.04,3.06,2.362,'#f5ead5','#9e211f','HON CAFE'],
  69:[ .413,4.67,1.08,2.19,2.209,'#243b73','#ffede0','SHANGHAI'],
  68:[-.387,4.72, .913,1.98,1.994,'#f1edca','#116138','VEGETARIAN'],
  67:[-.427,5.33, .97,2.98,2.163,'#f0c83b','#a41724','BIG WONG'],
  66:[ .421,5.31, .942,2.79,2.294,'#fff3d6','#9f161b','66'],
  61:[-.431,5.223,.961,2.82,2.143,'#a01720','#ffd888','MANDARIN'],
  56:[ .418,5.201,.906,2.84,2.075,'#1c4c39','#fff1b1','1978'],
  46:[-.414,5.16, .932,2.63,2.25,'#ae3223','#ffdc99','MOTT ST']
}

function materials(k){
 const {T}=k,r=k.rng(451222),jobs=[]
 const tex=(w,h,draw)=>k.tex(w,h,(...args)=>{jobs.push(()=>draw(...args))})
 const signs={},panes=[]
 const text=(c,label,x,y,width,height,color,font='Georgia',weight='bold')=>{
   c.font=weight+' '+height+'px '+font;c.textBaseline='middle';c.textAlign='center'
   c.fillStyle=color;c.fillText(label,x,y,width)
 }

 const cjk='"Microsoft YaHei", SimSun, "Noto Sans CJK TC", serif'
 // The two superseded stock fascia cells above the interior sheet
 // are shared by the folded goods and sportswear on the Bayard corner.
 const repaint=new Set(['rackCloth','rackGoods','55','55a','76b','52','74b','54','56'])
 function cornerLettering(c,id,x,y){
   const rect=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(u,v,w,h)}
   const label=(t,u,v,w,h,f,font='Arial',weight='bold')=>text(c,t,u,v,w,h,f,font,weight)
   const wine='#a91f1e',blue='#162747',milk='#f9f2e3'
   c.save();c.shadowColor='transparent';c.shadowBlur=0
   c.beginPath();c.rect(0,0,384,128);c.clip()
   if(id==='rackCloth'||id==='rackGoods'){
      for(let j=0;j<4;j++){
        const shirt=id==='rackCloth',key=(shirt?'nycT':'nycB')+j
        signs[key]=[x+96*j+2,y+2,92,124]
        c.save();c.translate(96*j,0)
        const fill=[blue,'#efece5','#a82420','#373f46'][j],letter=j===1?blue:milk
        const bg=shirt?fill:['#70321a','#6c1323','#213030','#123e6f'][j]
        rect(0,0,96,128,bg)
        if(shirt){
           for(let t=0;t<4;t++){
              const u=11+t*23
              c.fillStyle=t%2?'#150a1438':'#feebbf24';c.beginPath()
              c.moveTo(u,4);c.lineTo(u-10,121);c.lineTo(u+6,113);c.fill()
           }
           c.strokeStyle='#080a1159';c.lineWidth=5
           c.beginPath();c.arc(48,-5,18,0,PI);c.stroke()
           for(const s of [-1,1]){
             rect(44,118+2*s,37,1,'#05060c39');rect(11,118+2*s,39,1,'#ffdfd224')
           }
           label(['NEW YORK','MANHATTAN','CHINATOWN','NEW YORK'][j],48,34,83,15,letter,'Georgia')
           label(['NYC','212','紐約','NY'][j],48,58,74,j===2?26:39,letter,j===2?cjk:'Georgia')
           for(let i=0;i<14;i++){
             const h=5+(i*7)%11+(i===6?11:0)
             rect(11+i*5,88-h,4,h,letter)
           }
           rect(9,89,76,2,letter)
           label('M A N H A T T A N',48,98,73,7,letter)
        }else if(j===0){
           // Slanted strips of printed scarves hang in the shadowed return.
           for(let i=0;i<8;i++){
             const u=i*12
             rect(u,0,11.5,128,['#5f3628','#976f28','#91a7b1','#9b3932','#153c57','#e7cdba','#276256','#ab6e51'][i])
             rect(u+1,3,2.5,123,'#ffe0c447')
             for(let l=0;l<6;l++){
               const y=12+18*l-i%4
               c.strokeStyle=l%2?'#e9ce8d8f':'#281712b0';c.lineWidth=1
               c.beginPath();c.ellipse(u+6,y,4,7,.2,0,PI*2);c.stroke()
             }
             rect(u,92+i%3,12,2,'#f4bb56')
           }
        }else if(j===1){
           label('NYC',48,40,78,42,'#faf4de','Georgia')
           label('SOUVENIRS',48,76,84,16,'#f7cf77')
           label('唐 人 街',48,103,78,21,milk,cjk)
        }else{
           const palette=['#a82523','#f2e7cf','#1f4b6a','#66888f','#bec1b8','#324351','#df9a43']
           for(let row=0;row<5;row++)for(let i=0;i<3;i++){
             const u=1+i*32,v=2+row*25,k=(row*7+i*3+j)%palette.length
             rect(u,v,30,21,palette[k])
             rect(u+1,v+1,28,3,'#ffffff40');rect(u+2,v+18,27,4,'#08091680')
             label(i===2?'N Y':'NYC',u+15,v+11,24,10,k%2?blue:milk,'Georgia')
           }
        }
        c.restore()
      }
   }else if(id==='52'||id==='74b'){
      const g=c.createLinearGradient(0,0,0,128)
      for(let [u,f] of [[0,'#988a78'],[.12,'#dccfbf'],[.37,'#fffdf5'],[.85,'#e6dacc'],[1,'#897866']])g.addColorStop(u,f)
      rect(0,0,384,128,g)
      for(let j=0;j<384;j+=64){
        rect(j+2,0,1,128,'#8e8171');rect(j+3,0,1,128,'#d4c6af')
      }
      for(let [u,v,f] of [[2,6,'#49271d'],[0,0,'#a51814']]){
        label('Mott Street Optical',151+u,69+v,201,46,f,'Georgia','bold italic')
        label('永昌眼鏡',322+u,66+v,113,44,f,cjk)
      }
      c.save();c.translate(27,66);c.scale(1,1.41)
      for(let t of [-1,1]){
         c.fillStyle=t<0?'#176296':'#e3ab3b'
         c.beginPath();c.ellipse(t*9,0,11,10,0,0,PI*2);c.fill()
      }
      c.strokeStyle=milk;c.lineWidth=2.3;c.beginPath();c.moveTo(-18,-5)
      c.bezierCurveTo(-18,11,-5,10,-1,-2);c.bezierCurveTo(9,-9,15,-7,17,4);c.stroke()
      c.restore()
   }else if(id==='56'||id==='54'){
      const g=c.createLinearGradient(0,0,0,128)
      for(let [u,f] of [[0,'#733326'],[.13,'#cc1c14'],[.53,'#c32016'],[.9,'#991b13'],[1,'#732019']])g.addColorStop(u,f)
      rect(0,0,384,128,g)
      if(id==='56'){
         label('WONTON NOODLE GARDEN',191,38,349,41,milk)
         label('雲  吞  麵',193,86,169,38,milk,cjk)
         label('56',36,94,37,27,'#ffdf96')
         label('MOTT ST',324,94,66,19,'#ffdf96')
      }else{
         label('香 港 雲 吞 麵',191,43,319,57,'#ffdf85',cjk)
         label('H.K. WONTON GARDEN',191,93,325,32,milk,'Georgia')
      }
   }else{
      const g=c.createLinearGradient(0,0,0,128)
      for(let [u,f] of [[0,'#89755f'],[.14,'#f3ead8'],[.74,'#e6d8bf'],[1,'#d0bd9d']])g.addColorStop(u,f)
      rect(0,0,384,128,g)
      const title=id==='55a'?'GIFT SHOP':id==='55'?'SOUVENIRS':'NEW YORK'
      const words=id==='55a'?'紐 約 禮 品':id==='55'?'ALL KINDS OF SOUVENIRS':'NYC    •   GIFT SHOP'
      label(title,192,51,355,61,'#552714','Georgia')
      label(title,192,48,355,61,wine,'Georgia')
      rect(15,82,355,2,'#ae9276')
      label(words,192,103,304,id==='55a'?26:23,blue,id==='55a'?cjk:'Arial')
   }
   c.restore()
 }
 const fascia=k.tex(2048,2048,c=>{
    let i=0,j=0
    const names=Object.entries(fronts)
    for(let a=0;a<names.length;a+=9)jobs.push(function lettering(){
    for(let [id,[han,en,bg,fg]] of names.slice(a,a+9)){
      const x=i%4*384,y=Math.floor(i/4)*128;i++
      signs[id]=[x+2,y+2,380,124]
      c.save();c.translate(x,y)
      const g=c.createLinearGradient(0,0,0,128)
      g.addColorStop(0,'#ffdda926');g.addColorStop(.32,'#ffffff04');g.addColorStop(1,'#1605073a')
      c.fillStyle=bg;c.fillRect(0,0,384,128);c.fillStyle=g;c.fillRect(0,0,384,128)
      c.lineWidth=2.1;c.strokeStyle=fg
      if(!['63','61','79','75','67','69','72b','74b','65','66','56','62','53s','41'].includes(id))c.strokeRect(6,6,372,116)
      c.shadowColor='#10080652';c.shadowOffsetY=2;c.shadowBlur=3
      if(repaint.has(id))cornerLettering(c,id,x,y)
      else if(id==='77'){
         c.fillStyle='#643536';c.fillRect(0,0,384,128)
         c.shadowColor='#180913';c.shadowOffsetY=6;c.shadowBlur=4
         text(c,'PEOPLES',71,40,111,41,'#f9d593','Arial')
         text(c,'PHARMACY',73,82,108,31,'#f9d593','Arial')
         text(c,han,252,62,229,81,'#ebc382',cjk)
      }else if(id==='81'||id==='70'||id==='67'){
         const hon=id==='70',wong=id==='67'
         c.fillStyle=hon?'#e9eaf3':'#f4cf56';c.fillRect(0,0,384,128)
         text(c,wong?'大 旺':han,113,65,198,76,'#b82723',cjk)
         text(c,hon?en:wong?'BIG WONG':'HOY WONG',298,42,146,44,hon?'#c33139':wong?'#281b1e':'#24574c','Arial')
         text(c,hon?'咖啡西餅蛋糕':'RESTAURANT',298,80,137,26,hon?'#c33139':wong?'#281b1e':'#24574c','Arial')
         if(hon)text(c,'SEVENTY MOTT ST',298,107,115,12,'#2e6762','Arial')
      }else if(id==='76'){
         c.fillStyle='#e98519';c.fillRect(0,0,384,128)
         c.shadowColor='#ffedbc';c.shadowBlur=9
         text(c,han,192,48,156,68,'#53282b',cjk)
         text(c,en,192,100,254,31,'#fff6d7')
      }else if(id==='74'||id==='news'){
         c.fillStyle='#93342d';c.fillRect(0,0,384,128)
         text(c,en,192,69,361,id==='74'?49:57,'#fbdfa2')
      }else if(id==='beauty'){
         c.fillStyle='#157172';c.fillRect(0,0,384,128)
         text(c,han,192,66,243,71,'#f2b077',cjk)
      }else if(id==='72b'){
         c.fillStyle='#eceae1';c.fillRect(0,0,384,128)
         text(c,'CHICHA',72,36,82,21,'#3b4328','Arial')
         text(c,'San Chen',102,85,149,55,'#485438','Arial')
         const colors=['#384239','#7eab30','#414435','#424138']
         for(let j=0;j<4;j++)text(c,han[j],227+36*j,61,59,32,colors[j],cjk)
         text(c,'TAIWAN TEA',278,102,75,15,'#2c3024','Arial')
      }else if(id==='63'){
        c.fillStyle='#a94b55';c.fillRect(0,0,384,128)
        text(c,en,198,33,256,45,'#f8e9da','Georgia')
        text(c,han,192,92,166,56,'#f8e9dc',cjk)
      }else if(id==='61'){
        text(c,han,192,39,165,48,'#a22a23',cjk)
        text(c,en,192,96,289,43,'#196340','Georgia')
      }else if(id==='75'||id==='79'){
        text(c,'天 仁',127,44,90,61,'#f9efcf',cjk)
        text(c,'茗 茶',256,44,91,61,'#f9efcf',cjk)
        c.fillStyle='#f5edce';c.save();c.translate(192,44);c.rotate(.785);c.fillRect(-14,-14,28,28)
        c.fillStyle='#1f6043';c.beginPath();c.ellipse(0,0,6,14,0,0,2*PI);c.fill();c.restore()
        text(c,en,192,98,272,34,'#f5eed5','Georgia','italic bold')
      }else if(han)text(c,han,192,46,Math.min(301,han.length*39),62,fg,cjk)
      if(id==='69'){
        text(c,'456',101,65,159,88,'#eb6045','Arial')
        text(c,'SHANGHAI',266,43,169,35,'#fff4c5')
        text(c,'CUISINE',266,87,169,38,'#fff4c5')
      }else if(!repaint.has(id)&&!['52','74b','72b','61','63','67','75','79','77','81','70','76','74','beauty','news'].includes(id)){
        const serif=['41','45','51','53a','72b','74b','69b','76','50'].includes(id)
        const span=Math.min(340,en.length*(han?15:19))
        text(c,en,192,han?98:67,span,han?32:58,fg,serif?'Georgia':'Arial',id==='53s'||id==='45'?'bold italic':'bold')
      }
      c.restore()
      const blade=shops[id][4]
      if(!blade)continue
      const u=1536+j%4*128,v=Math.floor(j/4)*291;j++
      signs[id+'B']=[u+2,v+2,124,287]
      const p=projections[id],ground=p?.[5]||bg,paint=p?.[6]||fg
      c.save();c.translate(u,v);c.scale(1,291/326)
      c.beginPath();c.rect(0,0,128,326);c.clip()
      c.fillStyle=ground;c.fillRect(0,0,128,326)
      c.lineWidth=p?1.5:2.9;c.strokeStyle=paint;c.strokeRect(6,6,116,314)
      if(p){
        const cap=id==='77'?'#9c2723':id==='69'?'#c54432':paint
        const fasciaInk=id==='77'?'#fff3d4':id==='69'?'#fff7ea':ground
        const head=id==='72'?79:id==='66'?67:40
        c.fillStyle=cap;c.fillRect(9,9,110,head-9)
        if(id==='72'){
          c.strokeStyle=fasciaInk;c.lineWidth=5.4
          for(let t of [-1,1]){
             c.beginPath();c.ellipse(64+t*22,33,19,13.6,0,0,2*PI);c.stroke()
          }
          c.fillStyle=fasciaInk;c.fillRect(60,30,8,4.3)
        }
        text(c,p[7],64,id==='72'?62:head*.5+5,101,id==='66'?58:21,fasciaInk,'Arial')
        c.shadowOffsetX=1.8;c.shadowOffsetY=2;c.shadowColor='#1709066e';c.shadowBlur=1.5
        const top=head+5,total=307-top,pitch=total/blade.length
        Array.from(blade).forEach((ch,t)=>text(c,ch,64,top+pitch*(t+.52),id==='69'?74:95,
             Math.min(93,pitch*(id==='69'?1.13:1.01)),id==='69'?'#ffebc6':paint,id==='69'?'Georgia':cjk))
        c.shadowColor='transparent'
        c.fillStyle=paint;c.fillRect(13,310,102,3)
      }else if(/[A-Z]/.test(blade)){
        c.translate(64,163);c.rotate(-PI/2)
        text(c,blade,0,0,291,72,fg,'Arial')
      }else Array.from(blade).forEach((ch,t)=>text(c,ch,64,14+299*(t+.5)/blade.length,101,Math.min(96,289/blade.length),fg,cjk))
      // A little grime at the metal channels and a highlight where the
      // convex acrylic returns into the frame. Reuse the fascia texture.
      if(p){
         const edge=c.createLinearGradient(0,0,128,0)
         for(const [s,ink] of [[0,'#1b0a056a'],[.08,'#ffdbb838'],[.31,'#fff3cc00'],[.86,'#ffc5900f'],[1,'#1e0e0052']])edge.addColorStop(s,ink)
         c.fillStyle=edge;c.fillRect(0,0,128,326)
         for(let n=0;n<4;n++){
            c.fillStyle='#16091330';c.fillRect(6+n*37,3,1.38,13+n*8)
         }
      }
      c.restore()
    }
    })
    jobs.push(function bayardLettering(){
    // Four reserved cells in the same atlas serve the two Bayard displays.
    for(let id of ['frames','rim0','rim1','teaWall']){
       const x=i%4*384,y=Math.floor(i/4)*128;i++
       signs[id]=[x+2,y+2,380,124]
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,384,128);c.clip()
       if(id==='teaWall'){
          c.fillStyle='#d8caaf';c.fillRect(0,0,384,128)
          for(let i=0;i<3;i++){
             c.fillStyle=['#879473','#617037','#354331'][i]
             c.beginPath();c.moveTo(0,53+i*19)
             c.bezierCurveTo(133,120+i*18,212,8+i*28,384,40+i*21)
             c.lineTo(384,128);c.lineTo(0,128);c.fill()
          }
          text(c,'TAIWAN TEA',187,38,154,18,'#32472a','Georgia')
       }else{
          const back=id==='frames'
          c.fillStyle=back?'#928774':id==='rim1'?'#c89665':'#af9983'
          c.fillRect(0,0,384,128)
          for(let j=0;j<(back?4:1);j++)for(let t=0;t<5;t++){
             const u=37+77*t,v=back?20+29*j:71
             c.save();c.translate(u,v);c.scale(1,back?.52:2.35)
             c.lineWidth=3;c.strokeStyle=['#1d1d1d','#341815','#6f3226','#0f1b26','#ab6529'][(j+t)%5]
             for(let s of [-1,1]){
               c.fillStyle=(t+j)%3?'#f2e8dca8':'#201d21'
               c.beginPath();c.ellipse(13*s,0,11.8,t%2?11:8,0,0,2*PI)
               c.fill();c.stroke()
               c.beginPath();c.moveTo(s*23,-3);c.lineTo(s*29,-8);c.stroke()
             }
             c.beginPath();c.moveTo(-3,-2);c.lineTo(3,-2);c.stroke()
             c.restore()
          }
       }
       c.restore()
    }
    })
    // The projection sheet has three unoccupied blade cells after its
    // last valance. Fit the pavement menu and small enamel pieces here.
    jobs.push(function cookshopBills(){
       const rng=k.rng(67145),ink='#201714',paper='#f3dfaf',ruby='#ab2017',honey='#e9b13f'
       function part(name,x,y,w,h,fill,draw){
         signs[name]=[x+2,y+2,w-4,h-4]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=fill;c.fillRect(0,0,w,h);draw(w,h);c.restore()
       }
       const label=(s,x,y,w,h,color,font=cjk)=>text(c,s,x,y,w,h,color,font)
       function dish(x,y,j){
         c.save();c.translate(x,y);c.rotate(.06*Math.sin(j))
         const oval=(a,b,n,m,f,r=0)=>{
           c.fillStyle=f;c.beginPath();c.ellipse(a,b,n,m,r,0,2*PI);c.fill()
         }
         oval(1,1.3,29,21,ink)
         oval(0,0,29,19,'#e9e1ca');oval(0,-1,26,17,'#b2a98e');oval(0,-1.6,24,16,'#f8edd7')
         if(j%3===1)oval(0,-1,22,15,'#b77736')
         for(let i=0;i<17;i++){
           const a=rng()*2*PI,u=17*Math.cos(a),v=10*Math.sin(a)
           oval(u,v,5+rng()*3,1+rng()*2,['#4c6510','#96a23d','#314319','#c2c15b'][i%4],a+.5)
         }
         if(j%3===1){
           for(let i=0;i<5;i++){
              const u=-13+i*5.6,v=6*Math.sin(1.68*i)
              oval(u,v,6.2,4.3,'#915626',.4*i);oval(u,v-2,6.6,4,'#f1c981',.73*i)
              oval(u+.6,v-4,4.2,1.7,'#fff1b3',.63*i)
           }
         }else if(j===2||j===6){
           for(let i=0;i<7;i++){
             const u=-16+4.5*i,v=-5+1.3*i
             oval(u+.7,v+.6,8,5,'#6a1a0c',-1.21)
             oval(u,v-1,7.3,3.4,'#d5783e',-1.21);oval(u-.5,v-3,5.4,1.4,'#fbdfad',-1.21)
           }
         }else for(let i=0;i<18;i++){
           const u=rng()*27-13,v=rng()*13-7,a=1.2*rng()
           oval(u,v,8,4.3,'#451c0c',a)
           oval(u,v-1.6,7,3.4,i%3?'#ac3612':'#cb6913',a)
           oval(u+.1,v-2.7,4,.93,'#f1a747',a)
         }
         c.restore()
       }
       part('streetMenu',1664,1746,228,301,'#681911',(w,h)=>{
         c.fillStyle=paper;c.fillRect(3,3,w-6,h-6)
         c.fillStyle='#a52b1a';c.fillRect(6,6,w-12,32)
         label('大 旺 飯 店',112,22,134,22,'#ffda78')
         c.fillStyle='#461615';c.fillRect(5,40,w-10,247)
         const list=['燒鴨','雲吞','叉燒','油雞','牛腩麵','乳豬','燒肉','餃子','排骨','三寶飯','鮮蝦雲吞','燒味']
         for(let [i,t] of list.entries()){
           const x=42+72*(i%3),y=65+61*Math.floor(i/3)
           dish(x,y,i);label(t,x,y+26,59,12,'#f7df94')
         }
         c.fillStyle=honey;c.fillRect(5,289,218,6)
       })
       part('cashPoint',1892,1746,156,66,'#1f1521',()=>{
          for(const [col,size]of [['#303081',8],['#618afb',3]]){
            c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.ellipse(78,33,69,25,0,0,2*PI);c.stroke()
          }
          c.shadowColor='#fb1f1a';c.shadowBlur=6;label('ATM',78,35,95,34,'#fc6143','Arial')
       })
       part('orderDesk',1892,1812,156,62,'#b01b14',()=>{
          c.strokeStyle=paper;c.lineWidth=1.5;c.strokeRect(5,5,146,52)
          label('外 賣',78,23,99,27,paper)
          label('TAKE OUT',78,46,109,15,'#fff4da','Arial')
       })
       part('glazed',1892,1874,156,50,'#371910',()=>{
          label('明 爐 燒 味',78,25,137,28,'#f9c34a')
       })
       part('noodleArt',1892,1924,156,123,'#d9c6a9',()=>{
          c.fillStyle='#a91e1f';c.fillRect(5,5,146,111)
          label('雲 吞 麵',78,24,135,28,paper)
          c.save();c.translate(78,79);c.scale(1.98,1.57);dish(0,0,1);c.restore()
       })
    })
 })
 // Interior window atlas. Keep the top row for blind and sash variants.
 const panesTex=tex(1024,1536,(c,W,h)=>{
  for(let n=0;n<24;n++){
    const x=n%4*256,y=Math.floor(n/4)*256
    panes.push([x+2,y+2,252,252]);c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,256,256);c.clip()
    const g=c.createLinearGradient(0,0,0,256)
    g.addColorStop(0,n<8?'#77848a':'#4b2f21');g.addColorStop(.63,n<8?'#273035':'#241812');g.addColorStop(1,'#151b1f');c.fillStyle=g;c.fillRect(0,0,256,256)
    if(n<8){
      let end=30+r()*175
      if(n<4){
        c.fillStyle=['#b9b29e','#7e786c','#998475','#b7947b'][n];c.fillRect(0,0,256,end)
        c.fillStyle='#1513115f'
        for(let i=0;i<end;i+=6)c.fillRect(0,i,256,2)
      }else if(n<7){
        for(let x=0;x<250;x+=5){
          const t=Math.abs(x-128)/128
          c.fillStyle='rgba(210,205,192,'+(.45+.17*Math.cos(x*.47))+')'
          c.fillRect(x,0,5,(1.2*t**2+.12)*256)
        }
      }
      c.save();c.transform(1,-.14,0,1,0,0)
      c.fillStyle='#cb987227';c.fillRect(0,31,256,200)
      c.fillStyle='#1b171949';for(let x=-20;x<252;x+=86)for(let y=50;y<220;y+=92)c.fillRect(x,y,41,58)
      c.restore()
      c.fillStyle='#141c1c';c.fillRect(0,127,256,9);c.fillRect(0,0,256,11)
      c.fillStyle='#cbb49b';c.fillRect(0,127,256,2);c.fillRect(0,251,256,5)
    }else if(n<14){
      const colors=['#ca573c','#8d301f','#39624a','#b08847','#d9bc67','#adbaab','#f7edc8']
      for(let i=0;i<4;i++){
        const y=18+i*62
        c.fillStyle='#e5be83';c.fillRect(0,y,256,4)
        c.fillStyle='#946031';c.fillRect(0,y+52,256,5)
        if(n===8){
          for(let u=0;u<249;){
            const w=4+8*r(),h=28+19*r()
            c.fillStyle=colors[7*r()|0];c.fillRect(u,y+52-h,w-1,h)
            c.fillStyle='#e3d4aa';c.fillRect(u+1,y+56-h,w-2,6)
            c.fillStyle='#3c211c';c.fillRect(u+2,y+60-h,2,h/2)
            u+=w
          }
        }else if(n===11||n===13)for(let i=0;i<4;i++){
          const x=9+i*62
          c.fillStyle='#f1debb';c.fillRect(x,y+6,51,44)
          c.fillStyle='#bfa37a';c.beginPath();c.ellipse(x+25,y+23,21,15,0,0,2*PI);c.fill()
          for(let f=0;f<17;f++){
            c.fillStyle=colors[(i+f)%4];c.fillRect(x+9+29*r(),y+14+13*r(),6,6)
          }
          c.fillStyle='#931820';c.fillRect(x+10,y+41,30,4)
        }else for(let j=0;j<10;j++){
          let u=j*26,w=19,h=24+18*r()
          if(n===12){
            for(let a=0;a<4;a++){
              c.fillStyle=colors[(i+Math.floor(j/5))%5];c.beginPath()
              c.ellipse(u+11+r()*6,y+11+36*r(),11,10,0,0,2*PI);c.fill()
            }
          }else{
            c.fillStyle=n===10?'#c89a5f':colors[(j%3+i)%7];c.fillRect(u,y+52-h,w,h)
            c.fillStyle='#c59464';c.fillRect(u-1,y+48-h,w+2,5)
            c.fillStyle='#f9dfbb';c.fillRect(u+1,y+52-h*.71,w-2,h*.47)
            c.fillStyle='#951f18';c.fillRect(u+7,y+52-h*.65,5,h*.34)
          }
        }
      }
    }else if(n===14){
      c.fillStyle='#232b27';c.fillRect(0,0,256,256)
      text(c,'Menu',128,42,218,46,'#ffe8ba','Georgia','italic')
      for(let [i,t] of ['TEA     •     BUNS','Roast Pork','Sesame','Custard'].entries()){
        text(c,t,128,88+39*i,218,21,i%2?'#e6a08a':'#fbf3cd')
      }
      c.strokeStyle='#f1e5b4';c.lineWidth=2;c.strokeRect(9,10,238,236)
    }else if(n===15){
      c.fillStyle='#eedebd';c.fillRect(0,0,256,256)
      text(c,'MENU',128,24,124,24,'#642d22')
      for(let i=0;i<2;i++)for(let j=44;j<244;j+=8){
        c.fillStyle=j%40===4?'#8d3025':'#544335';c.fillRect(14+i*122,j,46+49*r(),j%40===4?4:2)
        c.fillRect(107+i*122,j,10,2)
      }
    }else if(n===16||n===17){
      c.fillStyle='#2a211d';c.fillRect(0,0,256,256)
      text(c,n===16?'Mooncakes':'Custard',128,64,202,44,'#eba953','Georgia','italic')
      for(let j=0;j<3;j++){
        c.fillStyle='#eed8a0';c.fillRect(0,105+j*54,256,3)
        c.fillStyle='#846b50';c.fillRect(0,146+j*54,256,7)
        for(let i=0;i<6;i++){
          c.fillStyle='#c5b291';c.fillRect(i*44,143+j*54,39,3)
          for(let k=0;k<6;k++){
            c.beginPath();c.ellipse(i*44+r()*19+11,135+j*54-r()*10,7,5,r()-.5,0,2*PI)
            c.fillStyle=['#f6da95','#c88951','#e2c497','#915132','#a05231','#d3bb79'][i%2+2*j];c.fill()
          }
          c.fillStyle='#eddfb9';c.fillRect(i*44+14,140+j*54,12,6)
        }
      }
    }else if(n===18||n===19){
      c.fillStyle='#6f523e';c.fillRect(0,0,256,256)
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const x=15+i*85,y=25+j*84
        c.fillStyle='#dbaf87';c.fillRect(x-14,y-4,82,3)
        c.fillStyle=['#abaea3','#bd4d2f','#30313b','#dccbab','#a89871'][r()*5|0]
        if(n===18){
          c.fillRect(x,y,48,56);c.fillRect(x-13,y,74,13)
          text(c,'NYC',x+24,y+22,40,17,'#fff8de')
        }else{
          c.fillRect(x-5,y,61,68)
          c.fillStyle='#bd4235';c.fillRect(x,y+4,52,55)
          c.fillStyle='#f6d788'
          for(let t=0;t<7;t++)c.fillRect(x+7+t*6,y+7,2,49)
          c.fillStyle='#651b15';c.fillRect(x,y+24,52,14)
          c.fillStyle='#f6d788';c.fillRect(x+9,y+28,32,4)
        }
      }
    }else if(n===21){
      c.fillStyle='#180f0b';c.fillRect(0,0,256,256)
      c.save();c.lineWidth=7;c.strokeStyle='#327ca7';c.shadowColor='#479fff';c.shadowBlur=14
      c.beginPath();c.ellipse(128,129,117,86,0,0,2*PI);c.stroke()
      c.shadowColor='#ef3c17';text(c,'OPEN',128,135,196,96,'#f3633b','Arial')
      c.restore()
    }else if(n===22){
      c.fillStyle='#ded8c5';c.fillRect(0,0,256,256)
      for(let i=0;i<117;i++){
        c.fillStyle=['#363539','#b55637','#369c8c','#dfaf67','#dccab2'][i%5]
        let x=250*r(),y=190*r(),d=4+r()*43
        c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y-d);c.lineTo(x+7,y+d);c.fill()
      }
      text(c,'Hong Kong',128,211,201,68,'#251d19','Georgia','italic')
    }else{
      // Mural panels and framed prints are original hill-town landscapes.
      c.fillStyle=n===20?'#dac7ac':'#99b6c5';c.fillRect(0,0,256,256)
      c.beginPath();c.arc(62,69,26,0,2*PI);c.fillStyle='#e6bd84';c.fill()
      for(let i=0;i<4;i++){
        c.beginPath();c.moveTo(0,132+32*i);c.bezierCurveTo(80,100+i*62,190,36+i*45,256,104+i*41);c.lineTo(256,256);c.lineTo(0,256)
        c.fillStyle=n===20?['#be9d81','#b49070','#8e765d','#89715b'][i]:['#8d966a','#9c9056','#76804f','#55663f'][i];c.fill()
      }
      for(let j=0;j<31;j++){
        let x=11+r()*234,y=116+r()*91-x*.25,w=9+22*r()
        c.fillStyle='#e7cb9e';c.fillRect(x,y,w,w*.75)
        c.fillStyle=n===20?'#876044':'#a24a2b';c.fillRect(x-1,y,w+2,4)
        c.fillStyle='#48352e';c.fillRect(x+4,y+6,5,5)
      }
    }
    if((n>7&&n<14&&n!==9)||n>=16&&n<=19){
      c.save()
      c.transform(1,-.087,0,1,0,7)
      c.fillStyle='#b7e3ef30';c.fillRect(0,0,256,268)
      c.fillStyle='#d8a08230';c.fillRect(0,0,256,112)
      c.fillStyle='#1f171d66';c.fillRect(0,115,256,58)
      c.fillStyle='#e2d5ad24';c.fillRect(0,93,256,6)
      c.fillStyle='#14141361';for(let i=0;i<256;i+=72)c.fillRect(i+12,10,33,73)
      c.fillStyle='#d7bf9f27';for(let i=0;i<256;i+=77)c.fillRect(i+8,110,8,59)
      c.fillStyle='#36281f54';for(let i=0;i<256;i+=20)c.fillRect(i+7,33,2,46)
      c.fillStyle='#ecdcc136';c.fillRect(0,191,256,34)
      c.restore()
    }
    c.restore()
  }
 })
 const tile=(s,fn)=>{
   const t=tex(s,s,fn);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 const masonry=tile(512,(c,w,h)=>{
    let data=c.createImageData(w,h),d=data.data
    const bricks=Array.from({length:32*12},()=>202+51*r())
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
      const u=(12*x/w+((y&16)?.5:0))%12
      const b=(y%16===1||u%1<.03?166:y%16===0?231:bricks[(y>>4)*12+Math.floor(u)])+(r()-.5)*28
      d[i++]=b;d[i++]=b-5;d[i++]=b-11;d[i++]=255
    }
    c.putImageData(data,0,0)
 })
 const fret=tile(256,c=>{
    c.fillStyle='#fff'
    for(let i=0;i<256;i+=26)c.fillRect(i,0,4,256)
    for(let y of [0,42,208,245])c.fillRect(0,y,256,9)
 })
 // Sidewalk under each frontage is the measured gap from the doorway
 // to city terrain. Break the patch into varied flags, keep the joints
 // readable at grazing angles and share the rain/night material.
 const flags=tile(384,c=>{
    const rand=k.rng(942154),n=384
    const slab=['#a0927d','#928777','#938a7d','#a39b8e','#a1998a','#8e8372','#9e917e','#989183','#a29a90']
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
       const x=i*128,y=j*128
       c.fillStyle=slab[i+j*3];c.fillRect(x,y,128,128)
       const g=c.createLinearGradient(x,y,x+8,y+129)
       g.addColorStop(0,'#33251a51');g.addColorStop(.055,'#715f4f19')
       g.addColorStop(.81,'#d8ccac18');g.addColorStop(1,'#36261637')
       c.fillStyle=g;c.fillRect(x,y,128,128)
       c.fillStyle='#332e2a';c.fillRect(x,y,128,1.21);c.fillRect(x,y,1.26,128)
       c.fillStyle='#d4cabd';c.fillRect(x+1.33,y+1.7,126,.73);c.fillRect(x+1.61,y,.86,126)
       for(let u=0;u<37;u++){
          c.fillStyle=rand()>.5?'#281d1735':'#ebe4cd29'
          c.fillRect(x+128*rand(),y,1+2*rand(),2+2*rand())
          c.fillRect(x,y+128*rand(),1+2*rand(),1+4*rand())
       }
    }
    for(let j=0;j<23;j++){
       const x=rand()*384,y=rand()*384,r=3+rand()*18
       c.fillStyle=j%2?'#2f291943':'#3c31253a'
       for(let i=0;i<79;i++)c.fillRect(x+r*(rand()+rand()-1),y+r*(rand()+rand()-1),rand()*3,rand()*3)
    }
    for(let i=0;i<4795;i++){
       const v=rand()
       c.fillStyle=v<.075?'#1a151484':v<.48?'#21191348':v<.93?'#e3d7bb3f':'#faeadc75'
       c.fillRect(rand()*n,rand()*n,.75+1.81*rand()**4,.65+2*rand()**4)
    }
 })
 flags.repeat.set(.241,.241);flags.anisotropy=8
 const boards=tile(512,c=>{
    c.fillStyle='#4d3325';c.fillRect(0,0,512,512)
    for(let j=0;j<16;j++)for(let i=-1;i<2;i++){
      const x=256*i+Math.floor(256*((j*.335)%1)),y=j*32
      c.fillStyle=['#946753','#996748','#976448','#956344','#896044'][r()*5|0]
      c.fillRect(x,y,255,31)
      for(let u=0;u<64;u++){
        c.fillStyle=r()<.58?'#351f1319':'#ffc28523';c.fillRect(x+r()*156,y+30*r(),18+r()*83,.89)
      }
    }
 })
 const halo=tex(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,2,64,64,64)
   g.addColorStop(0,'#fff1acba');g.addColorStop(.5,'#ffbb4c6a');g.addColorStop(1,'#ffc38200')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const glow=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.71,blending:T.AdditiveBlending})
 const contact=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x130e0a,opacity:.82})
 const cafeTile=tile(256,c=>{
   c.fillStyle='#9a8975';c.fillRect(0,0,256,256)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     c.fillStyle=(i+j)%2?'#625749':'#d8caaa'
     c.fillRect(64*i,64*j,63,63)
     for(let x=0;x<120;x++){
       c.fillStyle=x%2?'#39272728':'#f8f0dc18'
       c.fillRect(64*i+64*r(),64*j+64*r(),2,2)
     }
   }
 })
 // Soft reflections of the neighboring windows over the three-dimensional
 // dining rooms. UVs span a whole storefront, not one street image per pane.
 const reflection=tex(512,256,c=>{
   let sky=c.createLinearGradient(0,0,0,256)
   sky.addColorStop(0,'#acc9dc9f');sky.addColorStop(.43,'#cea98160')
   sky.addColorStop(.64,'#39271c6f');sky.addColorStop(1,'#9f96805f')
   c.fillStyle=sky;c.fillRect(0,0,512,256)
   c.transform(1,-.068,0,1,0,20)
   c.fillStyle='#301c1291'
   for(let i=0;i<512;i+=68){
     c.fillRect(i,-25,36,64);c.fillRect(i,62,36,51)
     c.fillRect(i,141,57,52)
   }
   c.fillStyle='#f2d1a35f'
   for(let i=0;i<512;i+=68)c.fillRect(i+6,62,30,9)
   for(let j of [33,56,104,129,199])c.fillRect(0,j,512,3)
 })
 const pane=new T.MeshBasicMaterial({map:reflection,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const mat=(map,opts)=>new T.MeshStandardMaterial({map,roughness:.85,...opts})
 const m={signs,panes,contact,pane,cafeTile:mat(cafeTile),lettering:mat(fascia,{emissiveMap:fascia,emissive:0x655944}),glass:mat(panesTex,{roughness:.38,emissiveMap:panesTex,emissive:0x594d3e}),
    brick:mat(masonry,{vertexColors:true}),rail:mat(fret,{side:T.DoubleSide,alphaTest:.38,color:0x262824}),
    flags:mat(flags),boards:mat(boards),glow,light:new T.MeshBasicMaterial({color:0xffde93})}
 m.flags.onBeforeCompile=s=>{k.weather?.bind(s,'walk');k.night?.ground(s)}
 m.flags.customProgramCacheKey=()=> 'Mott · sidewalk flags'+(k.weather?'w':'')+(k.night?'n':'')
 // A cancelled stream must never hand its partly painted atlases to Bayard.
 jobs.push(()=>{k.shared.mottFinish=m})
 phase(k,jobs)
 return m
}


// Paper stock: tins, printed cartons and an assortment of covers. Small
// labels deliberately use trade names and products rather than fictitious
// prices, hygiene grades, newspapers, prescriptions or opening hours.
function merchandise(k,m){
 if(m.print)return
 const {T}=k
 const t=k.tex(1024,512,c=>{
   const words=['茶','參','龍 井','烏 龍','茉 莉','紅 茶','銀 針','普 洱',
      'C','BALM','SKIN','Rx','B','ALOE','SOAP','D',
      '藝術','美食','旅行','香港','花','生活','紐約','時裝',
      '招牌','西餅','早 餐','藥房','茶','眼鏡','美 容','禮 品']
   const fill=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
   const text=(s,x,y,h,w,col)=>{c.font='bold '+h+'px Georgia, "Microsoft YaHei", serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
   const oval=(x,y,a,b,t,rot=0)=>{c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);c.fill()}
   const r=k.rng(1343)
   // Eight original travel, art, home and culture covers. Mastheads are
   // generic subjects. No copied publication artwork or dated news items.
   function jacket(i,hue,paper){
      const n=i-16,dark='#142835',gold='#e7ac57',red='#ab362d'
      const lit=['#f8cf92','#f4de9e','#79a8b2','#617b9d','#eed2bc','#a0ad7a','#dbc28e','#b65a5c'][n]
      fill(0,0,128,128,lit)
      if(n===0){
        oval(59,77,34,42,dark,-.67);oval(89,86,19,31,red,.6);oval(39,94,23,19,paper)
        for(let j=0;j<3;j++)fill(15+9*j,36,4,47,gold)
      }else if(n===1){
        oval(63,85,54,35,dark);oval(63,80,52,32,paper);oval(63,79,41,22,red)
        for(let j=0;j<32;j++)oval(34+r()*59,66+r()*26,5+r()*5,3,[gold,'#5b773a','#f2d58f'][j%3],r()*PI)
        for(let j=0;j<2;j++){c.save();c.translate(88+j*6,48);c.rotate(.58);fill(-2,0,4,59,'#421d1c');c.restore()}
      }else if(n===2||n===3||n===6){
        oval(87,57,18,18,'#f9d78c')
        for(let j=0;j<10;j++){
          const h=43+r()*27,q=j*13
          fill(q,h,11,102-h,j%2?dark:'#384658')
          for(let y=h+3;y<97;y+=7)if(r()>.33)fill(q+3,y,4,3,gold)
        }
        if(n===6){fill(30,40,16,61,dark);fill(35,28,5,21,dark)}
        if(n===2){oval(62,110,76,28,'#436f58');oval(11,85,44,35,'#5c9448')}
        if(n===3){fill(0,96,128,32,'#446778');for(let j=0;j<26;j++)fill(r()*112,97+r()*19,4+r()*16,2,r()>.6?gold:'#a4b9c4')}
      }else if(n===4||n===5){
        for(let j=0;j<6;j++){
          const x=15+r()*89,y=38+r()*61,a=r()*PI
          oval(x+5,y+17,8,24,'#335539',a)
          for(let p=0;p<6;p++)oval(x+12*Math.cos(p*PI/3),y+12*Math.sin(p*PI/3),10,8,j%2?red:paper,p)
          oval(x,y,7,7,gold)
        }
      }else{
        oval(77,51,22,25,dark);oval(72,58,14,19,paper)
        oval(67,115,43,42,dark);oval(73,90,10,19,gold,.34);oval(54,61,6,9,gold)
        fill(63,53,25,6,dark)
      }
      fill(0,0,128,31,n%3===1?paper:hue)
      text(words[i],64,17,29,107,n%3===1?red:paper)
      fill(0,110,128,18,n%2?dark:hue)
      text(['ART','FOOD','TRAVEL','HONG KONG','GARDEN','HOME','NEW YORK','STYLE'][n],66,119,12,84,paper)
      fill(7,99,23,20,paper)
      for(let j=0;j<6;j++)fill(9+j*3,102,1+j%2,14,dark)
   }
   for(let i=0;i<32;i++){
     const hue=['#a71b1b','#354b33','#b07123','#164e57','#a54939','#a52343','#786b35','#483c6a'][i%8]
     const paper=i<8?'#f6e4b9':'#fff4e5',bg=i>=24?['#fc6d75','#fbdd38','#a1d7be','#ffaf80'][i%4]:paper
     c.save();c.translate(i%8*128,(i>>3)*128);fill(0,0,128,128,bg)
      c.beginPath();c.rect(0,0,128,128);c.clip()
     if(i<8){
        const bright=i===2||i===4||i===7,base=bright?paper:hue,ink=bright?hue:paper
        fill(0,0,128,128,base)
        for(let y of [6,117])fill(6,y,116,4,'#e4b661')
        if(i%2){
          for(let j=0;j<5;j++)oval(64+19*Math.cos(j*1.257),41+17*Math.sin(j*1.257),13,11,ink)
          oval(64,41,15,14,'#d5a34b')
        }else{
          oval(64,42,28,27,ink);oval(64,42,25,24,base)
          text('茶',64,45,32,42,ink)
        }
        text(words[i],64,88,29,103,ink)
        fill(19,106,93,2,'#e4b661')
     }else if(i<16){
        const bright=i%4===1||i===14,blue=['#235393','#116b65','#439594','#1b445e'][i%4]
        fill(0,0,128,128,bright?hue:paper)
        if(i%4===0){
          fill(0,71,128,62,blue)
          oval(54,47,41,40,i===8?'#e9a039':hue);text(words[i],54,51,59,64,paper)
        }else if(bright){
          fill(8,8,112,4,paper);fill(10,76,108,9,'#fac864')
          text(words[i],64,48,34,107,paper)
        }else{
          fill(0,0,128,18,blue)
          fill(0,91,128,37,blue)
          oval(95,69,31,8,'#c1dfd9',-.43)
          text(words[i],64,53,35,116,blue)
        }
        for(let j=0;j<3;j++)fill(10,96+j*8,32+44*r(),3,paper)
        for(let j=0;j<8;j++)fill(89+3*j,98,1+j%2,18,'#e7e4d1')
     }else if(i<24){
        jacket(i,hue,paper)
      }else if(i===27){
        fill(0,0,128,128,'#2b7561');fill(6,6,116,116,paper)
        fill(53,11,22,47,'#2b7561');fill(37,24,54,21,'#2b7561')
        text(words[i],64,77,30,95,'#225245');text('PHARMACY',64,104,17,112,'#225245')
     }else{
       fill(6,6,116,116,'#692314');fill(8,8,112,112,bg)
       text(words[i],64,47,44,94,'#67201d')
       text(['SPECIAL','CAKES','BREAKFAST','TO GO','TEA','OPTICAL','BEAUTY','GIFTS'][i%8],64,92,20,101,'#451710')
     }
      const shade=c.createLinearGradient(0,0,116,29)
      shade.addColorStop(0,'#1f0a056d');shade.addColorStop(.13,'#31140410')
      shade.addColorStop(.63,'#ffffff09');shade.addColorStop(1,'#27190a39')
      fill(0,0,128,128,shade)
     c.restore()
   }
 })
 m.print=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0x988369,roughness:.74})
 k.night?.tint(m.print,'store',.46)
 const canvas=k.tex(256,128,c=>{
    const r=k.rng(105307)
    c.fillStyle='#9b322a';c.fillRect(0,0,256,128)
    for(let i=0;i<128;i++){
       c.fillStyle=r()<.5?'#fbb67c19':'#44160e29';c.fillRect(0,i,256,1)
    }
    for(let i=0;i<680;i++){
       c.fillStyle=r()<.6?'#c7594229':'#240e0a2e';c.fillRect(256*r(),128*r(),r()*2,1+r()*12)
    }
    c.fillStyle='#56130f99';c.fillRect(0,0,2,128)
    c.fillStyle='#ff986a69';c.fillRect(3,0,1,128)
    for(let j=0;j<2;j++)for(let i=0;i<128;i+=5)c.fillRect(5+j*3,i,1,2)
 })
 canvas.wrapS=canvas.wrapT=T.RepeatWrapping
 canvas.anisotropy=4
 m.hood=new T.MeshStandardMaterial({map:canvas,roughness:.93})
 m.reflection=new T.MeshStandardMaterial({color:0x718893,roughness:.31,metalness:.14,transparent:true,opacity:.21,depthWrite:false})
 m.reflection.userData.noShadow=true
 m.reflection.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   k.night?.emission?.(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 view=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 p=cameraPosition-view*length(vViewPosition);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     float facing=clamp(dot(view,n),.024,1.);
     vec2 slope=-vec2(dot(view,vec3(n.z,0.,-n.x)),view.y)/facing;
     vec3 sky=vec3(.56,.65,.72);
     vec3 mirror=mix(vec3(.116,.106,.095),sky,smoothstep(.48,.67,slope.y));
     #ifdef CITY_LOCAL_GLASS
       mirror=mirrorVista(p,n,slope,mirror,sky,.9);
     #endif
     #ifdef CITY_INTERIOR
       mirror=nxOutside(mirror);
     #endif
     outgoingLight=.32*outgoingLight+mirror*vec3(.89,.975,1.05);
     diffuseColor.a=.242+.535*pow(1.-facing,2.);
     #include <opaque_fragment>`)
 }
 m.reflection.customProgramCacheKey=()=>'MottShowcase'+(k.night?'n':'')
}
// These rooms have independent counters and routes beyond the original
// shared 5.84 m shop depth. U is measured in the surveyed front, not
// from the entrance. Angled doors and furniture use the same local frame.
const counters={
 '67':{id:1002397,name:'Big Wong',door:1.387,left:-3.208,right:2.742,depth:17.76,kind:'dining'},
 '64':{id:1002403,name:'Eastern States Buddhist Temple',door:-2.909,left:-3.584,right:.361,depth:14.837,kind:'temple'},
 '41':{id:1001817,name:'Mei Lai Wah Bakery',door:.611,left:-.362,right:3.496,depth:10.367,kind:'bakery'}
}
const mottInteriors=new Set(Object.values(counters).map(v=>v.id))
function register(k,b){
 const y=k.height(b.x,b.z)+.023
 for(const [bin,,,,...faces] of [...north,...south]){
    const poly=b.members[bin]
    if(!poly||!mottInteriors.has(bin))continue
    for(let [a,t,,names] of faces){
      let keys=names.split(' ')
      for(let [i,key] of keys.entries()){
        const q=counters[key]
        if(!q)continue
        let [x,z]=poly[a],[u,v]=poly[t],length=Math.hypot(x-u,z-v)
        const c=(x-u)/length,s=(v-z)/length,ry=Math.atan2(s,c),off=length*(i+.5)/keys.length+q.door
        const p={...q,id:String(q.id),x:u+c*off,z:v-s*off,ry,c,s,u:q.door,label:q.name,title:q.name,
          y,base:y-.023,entryY:y,w:q.right-q.left,street:'Mott Street',num:+key,seed:q.id%65536,
          gap:.42,head:2.322,h:3.392,j:29,sign:0,staff:[],walls:[],manual:true,landmark:true}
        ;(k.landmarkRetail??=[]).push(p)
      }
    }
 }
}
function blocked(key,u,v){
 const p=counters[key]
 if(v>-.788)return Math.abs(u-p.door)>.461
 if(u<p.left+.237||u>p.right-.244||v<.333-p.depth)return true
 if(key==='67'){
    if(v> -2.217&&u>2.042)return true
    if(v> -4.124)return u<.518
    if(v> -5.152)return u<-.94
    if(v> -15.027)return u< -1.013||u>.802
    return v< -15.726||u>2.151
 }
 if(key==='64'){
    if(v> -1.423)return u> -2.496
    if(v> -2.721)return false
    if(v> -7.866){
       const edge=v> -4.616?-2.51:-2.422
       return u< -2.748||(u>edge&&u< -.638)
    }
    if(v< -11.936)return true
    return v< -8.222&&v> -11.655&&Math.abs(u+1.638)<.648
 }
 // Narrow takeout counter, queue rail and a waiting ledge.
 if(v< -8.427)return true
 if(v> -2.611)return u>1.702
 if(v> -7.478&&u>1.764)return true
 return v< -3.443&&u<.244
}

// A compact sheet of drawn food labels, light boxes and wall panels.
// Keep the brushes shared across both ends of the street. Lighting, food,
// cups and the window shelves themselves are independent geometry.
function storePrints(k){
 if(k.shared.mottShop)return
 const T=k.T,r=k.rng(88451),cells={},jobs=[]
 let c
 const page=k.tex(1536,1536,g=>{c=g})
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,u,v,color)=>{
   c.beginPath();c.ellipse(x,y,u,v,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 const text=(s,x,y,w,h,color,font='Arial',style='bold')=>{
   c.fillStyle=color;c.font=style+' '+h+'px '+font;c.textBaseline='middle';c.textAlign='center';c.fillText(s,x,y,w)
 }
 const fade=(w,h,row,hor=false)=>{
   let g=c.createLinearGradient(0,0,hor?w:0,hor?0:h)
   for(let [t,col] of row)g.addColorStop(t,col)
   rect(0,0,w,h,g)
 }
 const tile=(id,x,y,w,h,draw)=>{
   cells[id]=[x,y,w,h]
   jobs.push(function stockArt(){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
   })
 }
 const han='"Microsoft YaHei",SimSun,serif'
 const dirt=(w,h,n,alpha=true)=>{
   for(let i=0;i<n;i++)rect(w*r(),h*r(),r()*2.5,r()*3.4,r()>.5?'#ffffec36':alpha?'#2b19122b':'#301e1012')
 }
 tile('wong',0,0,768,152,(w,h)=>{
   fade(w,h,[[0,'#b27814'],[.094,'#edb20c'],[.44,'#ffd122'],[.876,'#f8bd18'],[1,'#c69113']])
   // Thick black returns, separate metal characters and weathering at
   // the track. No light printed inside the drop shadow.
   for(const [u,v,f] of [[-4,8,'#462714'],[-2,5,'#633615'],[0,0,'#b6150d']]){
      for(let j=0;j<2;j++)text(j?'旺':'大',92+j*164+u,75+v,151,131,f,han)
   }
   for(const [u,v,f] of [[-2,4,'#a86324'],[0,0,'#181616']]){
      text('BIG WONG',541+u,52+v,394,76,f,'Arial')
      text('RESTAURANT',540+u,114+v,397,54,f,'Arial')
   }
   rect(0,4,768,3,'#ffec9377');rect(0,145,768,3,'#9f661f6b')
   for(let j=0;j<10;j++)rect(j*81+19,3,1.8,6+((j*17)%18),'#85400527')
   dirt(w,h,555)
 })
 tile('roast',0,152,384,192,(w,h)=>{
   rect(0,0,w,h,'#f3e3bb');rect(4,4,w-8,39,'#891a18')
   text('大旺   B I G   W O N G',192,22,336,24,'#ffdb88',han)
   const items=['燒鴨   Roasted Duck','叉燒   Barbecued Pork','油雞   Soy Sauce Chicken','雲吞麵   Wonton Noodles','皮蛋瘦肉粥   Pork Congee']
   for(let [i,t] of items.entries()){
     text(t,192,61+i*27,342,20,'#532614',han)
     rect(18,74+i*27,w-36,1,'#bc985a')
   }
 })
 tile('calligraphy',384,152,384,116,(w,h)=>{
   rect(0,0,w,h,'#291c12');rect(5,5,w-10,h-10,'#b38947');rect(11,9,w-22,h-18,'#f2e0b3')
   text('大   旺   飯   店',w/2,60,310,55,'#271712',han,'normal')
   rect(324,72,18,18,'#b6331f')
 })
 tile('beverage',384,268,384,76,(w,h)=>{
   rect(0,0,w,h,'#a52a1b')
   text('DRINKS   ·   飲 品',w/2,39,343,42,'#f5d39c',han)
 })
 tile('wbrick',0,344,512,328,(w,h)=>{
   rect(0,0,w,h,'#a58476')
   for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
      let x=(i+(j%2)*.5)*w/10,y=j*h/20
      rect(x+1,y+1,w/10-1.74,h/20-1.39,['#63322e','#75352f','#753b32','#663128','#70322c'][r()*5|0])
      rect(x+1,y+.6,w/10-1.5,1.3,'#442522')
   }
   dirt(w,h,1878)
 })
 tile('clay',0,672,352,352,(w,h)=>{
   rect(0,0,w,h,'#664934')
   for(let j=0;j<12;j++)for(let i=0;i<12;i++){
      let x=i*w/12,y=j*h/12
      rect(x+.8,y+.8,w/12-1.3,h/12-1.37,['#a95935','#9d502e','#b76239','#a9512e','#a65834'][r()*5|0])
      rect(x+.8,y+.87,27,1.1,'#de8f5b')
   }
   dirt(w,h,1127)
 })
 tile('ceiling',352,672,352,352,(w,h)=>{
   rect(0,0,w,h,'#5b5143')
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*w/4,y=j*h/4
     rect(x+2,y+2,85,85,'#b7aa8a');rect(x+3,y+3,83,83,'#e1d4b5')
   }
   dirt(w,h,1408)
 })
 tile('plate',512,344,256,328,(w,h)=>{
   rect(0,0,w,h,'#80241c')
   rect(7,8,w-14,h-16,'#dfb879')
   rect(12,13,w-24,h-26,'#91301d')
   text('大  旺  飯  店',127,47,189,28,'#fce499',han)
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
     let x=73+i*108,y=124+j*89
     dot(x,y,49,39,'#fff3df');dot(x,y,41,31,'#cf944b')
     for(let t=0;t<39;t++){
       let a=t*.94,q=r()*31
       dot(x+Math.sin(a)*q,y+.69*Math.cos(a)*q,7+r()*8,3+r()*5,['#c87c38','#79331c','#dc8739','#6a8329','#fdebad'][r()*5|0])
     }
   }
   text('R O A S T S',128,284,191,24,'#f6d998')
 })
 tile('lobby',704,672,256,352,(w,h)=>{
   fade(w,h,[[0,'#95805d'],[.13,'#cdb067'],[.41,'#edcd7a'],[.68,'#e6b86d'],[1,'#b26c38']])
   dirt(w,h,715,false)
 })
 tile('mei',768,0,384,143,(w,h)=>{
   fade(w,h,[[0,'#c2b6a7'],[.534,'#fff3dd'],[1,'#e3d2ae']])
   text('41  MOTT  ST.',104,118,166,19,'#302924')
   text('Since 1968',323,117,172,19,'#a71d24')
 })
 for(let i=0;i<5;i++)tile('lee'+i,1152+76*i,0,76,76,(w,h)=>{
   fade(w,h,[[0,'#515646'],[.5,'#5c6655'],[1,'#46504c']])
   text('李氏總分所'[i],39,41,61,59,'#34291b',han)
   text('李氏總分所'[i],37,39,61,59,'#e8ce8e',han)
 })
 tile('medallion',1152,76,70,67,(w,h)=>{
   rect(0,0,w,h,'#dbbc58')
   dot(35,34,31,30,'#b42117');dot(35,34,24,23,'#e6aa34');dot(35,34,22,21,'#b12916')
   text('福',35,34,39,36,'#f1c877',han)
 })
 tile('bunLabel',1222,76,314,67,(w,h)=>{
   rect(0,0,w,h,'#6d1c25')
   text('美麗華      M E I   L A I   W A H',157,32,294,23,'#fff6dd',han)
 })
 for(let i=0;i<3;i++)tile('mei'+i,768+i*134,143,134,134,(w,h)=>{
   rect(0,0,w,h,'#631e23')
   dot(68,68,59,59,'#f9f5ef')
   text('美麗華'[i],67,68,96,90,'#ad1319',han)
 })
 tile('bakery',1170,143,366,134,(w,h)=>{
    rect(0,0,w,h,'#7c1721')
    rect(3,4,360,58,'#f6f3ef');rect(3,72,360,57,'#fbf4ed')
    text('MEI LAI WAH',182,33,327,45,'#ae181b')
    text('BAKERY  美麗華',182,103,318,38,'#b3242a',han)
 })
 tile('fung',768,277,768,67,(w,h)=>{
   rect(0,0,w,h,'#c8bfb4')
   for(let j=0;j<2;j++)text('GOLDEN FUNG WONG BAKERY INC.    鳳 凰 餅 家',384+j*2,35-j*2,736,47,j?'#79726c':'#332b26',han)
   dirt(w,h,309,false)
 })
 tile('menu',768,344,384,328,(w,h)=>{
   rect(0,0,w,h,'#efdbb3')
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
     const x=i*128,y=j*109,u=x+64,v=y+47
     rect(x+1,y+1,126,107,(i+j)%2?'#f8eabe':'#d5cd9d')
     dot(u,v,54,36,'#fbf9f0')
     for(let l=0;l<=i;l++){
       const t=(l-i*.5)*29
       dot(u+t,v-l*4,28,20,j===2?'#fff0d9':'#ce7033')
       dot(u+t,v-l*4-4,26,15,j===2?'#fff7de':'#f2a847')
       dot(u+t-8,v-l*4-11,7,3,'#fff0ae')
     }
     text(['叉燒包    ROAST PORK','菠蘿包    PINEAPPLE','蝦餃    SHRIMP'][j],u,v+44,110,11,'#711d1b',han)
   }
 })
 tile('menuBoard',1152,344,384,246,(w,h)=>{
   rect(0,0,w,h,'#eee5cb')
   text('Baked Buns    /    烘 焙',192,37,355,25,'#411f1a',han)
   for(let [j,t] of ['叉燒包     Baked Pork Bun','椰絲包     Coconut Bun','奶黃包     Custard Bun','菠蘿包     Pineapple Bun','雞尾包     Cocktail Bun','蛋撻       Egg Tart'].entries()){
      rect(22,59+j*28,w-44,1,'#bfa776')
      text(t,188,74+j*28,349,18,'#4b3830',han)
   }
 })
 tile('facade',960,672,288,352,(w,h)=>{
   fade(w,h,[[0,'#afa798'],[.311,'#d9d6cc'],[.731,'#d8c9b8'],[1,'#a79989']])
   for(let i=0;i<22;i++){
     let x=r()*w
     c.beginPath();c.moveTo(x,0);c.lineTo(x+104,168);c.lineTo(x+83,202);c.lineTo(x+159,h)
     c.strokeStyle=i%2===0?'#76513d18':'#fffdec39';c.lineWidth=.48+r()*1.8;c.stroke()
   }
   dirt(w,h,648,false)
 })
 tile('redSlip',1152,590,384,82,(w,h)=>{
   rect(0,0,w,h,'#f5ede1');text('P I C K   U P   H E R E',w/2,43,337,34,'#a11219')
 })
 tile('cherry',1248,672,288,352,(w,h)=>{
   for(let i=0;i<18;i++){
     let y=h*i/18
     rect(0,y,w,19.7,'#3e1d14');rect(0,y+.5,w,16.3,'#894622');rect(0,y+.44,w,2,'#c18852')
     for(let j=0;j<16;j++)rect(w*r(),y+15*r(),42*r(),.77,r()<.5?'#34140e40':'#ffe7c02c')
   }
 })
 // Zhonghua Dalou. The black meander is behind the silver pressure
 // bars. Keep the pattern and the nearby temple carving on one sheet.
 tile('screen',0,1024,352,352,(w,h)=>{
   fade(w,h,[[0,'#161814'],[.264,'#354046'],[.435,'#393934'],[.78,'#514d47'],[1,'#211e1b']])
   for(let j=0;j<8;j++){
     const x=11+(j%4)*83,y=11+Math.floor(j/4)*93
     rect(x,y,81,90,j%3===0?'#343e41':'#252e33')
     rect(x+4,y+3,73,5,'#455154')
   }
   for(let j=0;j<33;j++)rect(0,191+j*5,w,2,'#322d28')
   rect(18,162,311,9,'#dfcf9c')
   rect(0,18,w,7,'#0e1113')
   rect(0,186,w,8,'#121312')
   c.lineWidth=5;c.strokeStyle='#1a1512'
   for(let a of [-1,1])for(let b of [-1,1]){
     c.save();c.translate(176,175);c.scale(a,b)
     for(let t of [0,83]){
       c.beginPath()
       for(let [x,y] of [[0,18],[39,18],[39,62],[122,62],[122,18],[85,18],[85,39],[59,39],[59,0],[154,0],[154,40],[176,40]])
         c.lineTo(x,y+t)
       c.stroke()
     }
     c.restore()
   }
   dirt(w,h,833)
 })
 tile('esbt',352,1024,640,143,(w,h)=>{
   fade(w,h,[[0,'#531015'],[.318,'#a0221d'],[1,'#670f16']])
   rect(7,4,w-14,3,'#b67637')
   text('美 東 佛 教 研 究 總 會',322,61,576,60,'#541914',han)
   text('美 東 佛 教 研 究 總 會',318,56,576,60,'#f7cc82',han)
   text('EASTERN STATES BUDDHIST TEMPLE OF AMERICA',320,112,603,22,'#ffd49c')
   dirt(w,h,628,false)
 })
 tile('carving',352,1167,640,129,(w,h)=>{
   rect(0,0,w,h,'#3c1d16')
   rect(4,5,w-8,h-10,'#be7732')
   rect(8,9,w-16,h-18,'#5d2015')
   dot(320,64,237,59,'#d29640');dot(320,64,203,48,'#991a0e')
   for(let i=0;i<19;i++){
     let x=34+i*31.6,y=h/2+Math.sin(i*1.413)*21
     dot(x,y,16,17,'#eab76d');dot(x+.5,y+.4,13,13,i<3||i>15?'#522112':'#9e2a1d')
     dot(x+5,y-5,6,5,'#d8a45a')
   }
   for(let x of [57,w-57,320]){
      for(let i=0;i<12;i++)dot(x+Math.sin(i*PI/6)*26,65+Math.cos(i*PI/6)*34,8,9,'#efc564')
      dot(x,65,16,16,'#eac680')
      dot(x,65,10,10,'#86200a')
   }
 })
 tile('candles',672,1296,160,240,(w,h)=>{
   fade(w,h,[[0,'#310f08'],[.45,'#912313'],[.8,'#6d1b12'],[1,'#482914']])
   for(let j=0;j<5;j++){
     const y=37+j*46
     for(let i=0;i<5;i++){
       const x=18+i*31.72
       dot(x,y-14,12,21,r()<.6?'#cc4816':'#d9962f')
       dot(x,y-11,10,18,'#752419')
       dot(x,y-19,6,7,'#ffce58')
       dot(x,y-8,6,9,'#efb33d')
       dot(x,y-3,9,3,'#eda43f')
       dot(x,y-24,2,5,'#fff4b6')
     }
     rect(0,y+4,w,4,'#38150d')
     rect(0,y+3,w,2,'#e1ac61')
   }
 })
 tile('lotus',832,1296,160,240,(w,h)=>{
   fade(w,h,[[0,'#773023'],[.316,'#ede2af'],[1,'#a84021']])
   dot(80,107,63,82,'#622119')
   dot(80,107,58,77,'#e1b258')
   dot(80,107,53,69,'#4c5942')
   for(let j=0;j<3;j++){
     const n=9-j*2
     for(let i=0;i<n;i++){
       let a=i*2*PI/n+j*.22,r=46-j*13
       c.save();c.translate(81+Math.sin(a)*r*.787,106+Math.cos(a)*r);c.rotate(-a)
       dot(0,0,11,18,j%2===0?'#c46554':'#d1b688');dot(0,-1,8,13,j%2?'#aa3640':'#f1d995')
       c.restore()
     }
   }
   dot(81,106,12,15,'#d07228')
   for(let j=0;j<17;j++){
     dot(7+8.8*j,195+Math.sin(j*1.78)*6,9,11,'#405c44')
     dot(7+8.8*j,193+Math.sin(j*1.78)*6,6,7,'#d7b55c')
   }
   rect(11,221,139,3,'#f6c88a')
   dirt(w,h,419)
 })
 tile('community',992,1024,544,144,(w,h)=>{
   fade(w,h,[[0,'#30251e'],[1,'#100f0c']])
   rect(8,6,w-16,2,'#b88d56')
   text('CHINESE  COMMUNITY  CENTER',272,32,498,25,'#d7b586','Georgia','normal')
   text('所   公   華   中',273,82,393,59,'#f4c885',han)
   text('CHINESE  CONSOLIDATED  BENEVOLENT  ASSOCIATION',272,128,503,15,'#d7bb78')
 })
 for(let i=0;i<4;i++)tile('dalou'+i,992+85*i,1168,85,85,(w,h)=>{
   rect(0,0,w,h,'#ccbfae')
   for(let j=0;j<10;j++)for(let k=-1;k<6;k++){
      rect((k+(j%2)*.5)*18,j*9,17,8,'#dfd7c9')
   }
   text('樓大華中'[i],44,48,76,69,'#626052',han)
   text('樓大華中'[i],42,44,76,69,'#3e372d',han)
 })
 tile('look',1332,1168,204,85,(w,h)=>{
   rect(0,0,w,h,'#e6e6e1')
   text('iLOOK',103,33,178,47,'#15151c')
   text('E Y E W E A R',104,68,148,15,'#161713')
 })
 tile('fqny',992,1253,544,128,(w,h)=>{
   fade(w,h,[[0,'#741519'],[.34,'#c6343a'],[1,'#981728']])
   rect(4,8,w-8,3,'#dc5d58')
   text('富   源',276,47,233,52,'#f5ddaa',han)
   text('60 B     FQNY GIFT PLAZA',265,99,414,31,'#faedc6','Georgia')
 })
 tile('gifts',992,1381,544,155,(w,h)=>{
   rect(0,0,w,h,'#252322')
   for(let i=0;i<13;i++)for(let j=0;j<3;j++){
      const x=i*41.5+20,y=j*47+31
      rect(x-18,y-20,35,38,['#443530','#765038','#875f48','#685748','#606061'][r()*5|0])
      rect(x-17,y-13,34,28,'#201f1d')
      rect(x-11,y-12,22,15,['#8a2021','#c49f82','#354758','#f39737'][r()*4|0])
      text('NY',x,y-4,18,12,'#e2ca8a','Georgia')
      rect(x-11,y+7,21,4,'#c8afa3')
   }
   dirt(w,h,468)
 })
 tile('gable',0,1376,352,160,(w,h)=>{
   rect(0,0,w,h,'#a59074')
   for(let j=0;j<19;j++)for(let i=0;i<18;i++){
     const x=i*20,y=j*8.42
     rect(x,y,19.2,7.78,['#dfd9cd','#dacfc1','#cfc6b8','#d4c9b9'][r()*4|0])
   }
   dirt(w,h,603,false)
 })
 for(let i=0;i<2;i++)tile('standard'+i,352,1296+i*120,320,120,(w,h)=>{
   const blue=i?'#152963':'#243355'
   rect(0,0,w,h,i?'#c3251b':'#a31d29')
   if(i===0)for(let j=0;j<6;j++)rect(0,h/13*(2*j+1),w,h/13,'#fbf5e5')
   rect(0,0,i?w*.5:w*.415,i?h*.5:h*7/13,blue)
   if(i===1){
     for(let j=0;j<12;j++){
       c.save();c.translate(79,30);c.scale(1.75,1);c.rotate(j*PI/6)
       c.fillStyle='#fff9e8';c.beginPath();c.moveTo(-3,9);c.lineTo(0,23);c.lineTo(3,9);c.fill();c.restore()
     }
     dot(79,30,18,11,'#fff9e8')
   }else for(let j=0;j<9;j++)for(let a=0;a<6-j%2;a++)dot(9+(a+j%2*.5)*22,5+j*6.86,3,2.55,'#f5eee2')
 })
 phase(k,[...jobs,function shopMarks(){
   if(k.shared.mottShop){page.dispose();return}
   const ink=new T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0x745133,roughness:.652})
   const neon=new T.MeshBasicMaterial({map:page})
   // The two bands beside the votive lights share their map with the
   // signs. Flagstaff vertices remain fixed, free corners flex in wind.
   ink.onBeforeCompile=shader=>{
     shader.uniforms.mottClock=k.time||{value:0}
     shader.vertexShader='uniform float mottClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       if(uv.x>.229&&uv.x<.4375&&uv.y<.15625){
          float u=(uv.x-.231)*4.89;
          float t=mottClock*2.68+position.y*.826+u*7.31;
          transformed.x+=u*(.103*sin(t)+.057*cos(t*1.223));
          transformed.y+=u*.056*cos(t*.712);
          transformed.z+=u*.041*sin(t*1.432);
       }`)
   }
   ink.customProgramCacheKey=()=>'mott-cloth-v1'
   k.night?.tint(ink,'store',.55)
   k.shared.mottShop={ink,neon,cells}
 }])
}
function cooking(k){
 const T=k.T,{ink,neon,cells}=k.shared.mottShop
 const M=new T.Matrix4(),E=new T.Euler(),v=new T.Vector3(),page=new T.PlaneGeometry(1,1)
 const inside=window.ChinatownCraft.interior(k)
 function sign(name,x,y,z,w,h,a=0,bright=false,pitch=0,columns=1,rows=1){
   const [u,t,W,H]=cells[name]
   for(let i=0;i<4;i++)page.attributes.uv.setXY(i,(u+(i%2?W*columns-1.89:1.89))/1536,1-(t+(i<2?1.89:H*rows-1.89))/1536)
   k.add(page,bright?neon:ink,M.makeRotationFromEuler(E.set(pitch,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
 }
 function surface(name,x,z,y,w,d,n,m,up=false){
   const u=w/n,t=d/m
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)sign(name,x+(i+.5-n/2)*u,y,z+(j+.5-m/2)*t,u,t,0,false,up?H:-H)
 }
 return {...inside,sign,surface,done(){inside.done();page.dispose()}}
}

// Address-specific lettering and notices shrink into one mipmapped sheet.
// Transparent cells leave the raised text, mortar silhouette and neon open.
function mottTrade(k){
 if(k.shared.mottTrade)return
 const {T}=k,jobs=[],cells={}
 const map=k.tex(1024,512,c=>{
   const ruby='#bb141f',milk='#fff5df',gold='#dab475',cjk='"Microsoft YaHei",SimSun,serif'
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const text=(s,x,y,w,t,col,font='Arial',style='bold')=>{
      c.font=style+' '+t+'px '+font;c.fillStyle=col
      c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
   }
   function piece(key,x,y,w,h,bg,paint){
      cells[key]=[x+2,y+2,w-4,h-4]
      jobs.push(function mottEnamel(){
         c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
         if(bg)rect(0,0,w,h,bg)
         paint()
         c.restore()
      })
   }
   piece('gold',0,0,1024,136,null,()=>{
      // A darker returned edge below the raised lettering.
      for(let [dx,dy,color]of [[-3,7,'#421c0a'],[0,4,'#997139'],[0,0,'#d9b573']]){
         text('PEOPLES',149+dx,44+dy,269,53,color)
         text('PHARMACY',154+dx,95+dy,242,39,color)
         ;[...'仁安西藥房'].forEach((ch,i)=>text(ch,377+i*145+dx,66+dy,123,102,color,cjk))
      }
   })
   piece('rx',0,136,254,192,null,()=>{
      c.fillStyle=ruby;c.beginPath()
      c.moveTo(28,56);c.lineTo(226,56);c.lineTo(184,133);c.lineTo(182,153)
      c.lineTo(205,166);c.lineTo(205,183);c.lineTo(49,183)
      c.lineTo(49,166);c.lineTo(72,153);c.lineTo(70,133);c.closePath();c.fill()
      c.save();c.translate(33,13);c.rotate(-.645)
      rect(-6,0,22,89,ruby);rect(-11,0,34,37,ruby);c.restore()
      text('仁 安 西 藥 房',127,74,161,22,milk,cjk)
      text('Rx',127,102,78,27,milk,'Georgia')
      text('PEOPLES',127,132,113,24,milk)
      text('PHARMACY',127,163,135,23,milk)
   })
   piece('lottery',254,136,146,106,'#ffe8af',()=>{
      rect(5,5,136,96,'#bc180e')
      rect(10,9,126,85,'#f8e792')
      rect(11,8,55,87,'#174889')
      rect(14,13,48,18,ruby);rect(15,34,47,13,'#0c9a58')
      text('NY',39,65,47,30,milk);text('LOTTO',39,86,45,11,milk)
      text('PLAY',98,38,63,21,ruby);text('HERE',98,63,63,21,ruby)
   })
   piece('neon',400,136,320,80,null,()=>{
      c.shadowColor='#ff1d24';c.shadowBlur=15
      text('專 業  藥 房',160,40,301,59,'#ff5234',cjk,'normal')
      c.shadowBlur=4;text('專 業  藥 房',160,40,301,59,'#ff8157',cjk,'normal')
   })
   piece('health',400,216,624,40,'#312021',()=>{
      text('HEALTHY LIFE PHARMACY INC.',312,22,549,26,'#c8a582','Georgia')
   })
   piece('number',723,136,83,80,'#b48258',()=>{
      text('77',41,42,64,53,'#341713','Georgia')
   })
   piece('notice',807,136,148,80,'#f4ede2',()=>{
      text('營 業 時 間',74,22,112,18,'#6c1723',cjk)
      text('10 AM   —   8 PM',74,44,120,14,'#161925')
      text('OPEN 7 DAYS',74,63,128,12,'#17406b')
   })
   piece('seal',955,136,69,80,'#ad170e',()=>{
      text('福',34,40,57,55,gold,cjk)
   })
   piece('tea',254,256,566,118,'#075238',()=>{
      text('天 仁',163,44,155,66,milk,cjk)
      text('茗 茶',388,44,165,67,milk,cjk)
      text('TENREN TEA AND GINSENG CO., INC.',282,94,391,20,milk,'Georgia')
      c.fillStyle='#c9202b';c.beginPath();c.arc(273,39,32,0,PI*2);c.fill()
      c.save();c.translate(273,38);c.rotate(.785)
      rect(-17,-17,34,34,milk);c.fillStyle='#0d6a41'
      c.beginPath();c.ellipse(0,0,7,17,0,0,PI*2);c.fill();c.restore()
      for(let x of [44,509]){
         c.beginPath();c.ellipse(x,56,15,41,.139,0,2*PI)
         c.lineWidth=6;c.strokeStyle=gold;c.stroke()
         rect(x-1,9,3,88,'#f1d18c')
      }
   })
   piece('top',820,256,204,118,'#105337',()=>{
      text('天 仁',102,33,167,49,milk,cjk)
      text('茗 茶',102,84,167,49,milk,cjk)
   })
   piece('mail',0,328,126,108,'#2266ad',()=>{
      text('POST',63,27,102,27,milk)
      text('郵 政',63,58,108,27,milk,cjk)
      rect(16,87,94,8,milk)
   })
   piece('ticket',126,328,128,108,'#ffe180',()=>{
      text('特 價',64,25,98,30,ruby,cjk)
      text('SALE',64,68,103,41,ruby)
      rect(16,97,96,4,ruby)
   })
   piece('news',0,436,254,76,'#841d14',()=>{
      text('中 文 書 報  •  NEWS',127,41,214,32,milk,cjk)
   })
   for(let [i,[a,b]]of [['茗 茶','TEA'],['天 然','HERBS'],['春 捲','ROLLS'],['新 鮮','FRESH'],['香 梨','PEARS'],['蘋 果','APPLES']].entries()){
      piece('card'+i,256+i*128,374,128,138,i%2?'#ffe6ad':'#e6e6d8',()=>{
         rect(3,3,122,6,i%2?ruby:'#14293c')
         text(a,64,34,104,35,'#104634',cjk)
         text(b,64,72,99,21,ruby)
         rect(24,88,81,3,'#151d29')
         text(i===0?'$8':i===1?'$5':i<4?'$3':'$2 LB',64,115,99,28,'#1a243d')
      })
   }
 },true)
 phase(k,[...jobs,function publishEnamel(){
    if(k.shared.mottTrade){map.dispose();return}
    map.needsUpdate=true;map.anisotropy=8
    const plaque=new T.MeshStandardMaterial({map,roughness:.448,alphaTest:.46,emissiveMap:map,emissive:0x8e7b61})
    const neon=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xffffff})
    k.night?.tint(plaque,'sign',.61)
    neon.userData.noShadow=true
    k.shared.mottTrade={plaque,neon,cells}
 }])
}
function district(lots,northSection){
 const walk=[]
 let cycleOwner
 const standX=-3.74007,standZ=-36.9464,heading=1.569239
 const cycleC=Math.cos(heading),cycleS=Math.sin(heading)
 const dz=northSection?-27:71
function build(k,b,lod=0){
 const {T,box:B,group:G,plane:P,rod:R}=k,near=!lod,D=H,r=k.rng(northSection?6912:59380),roofs=k.rng(5144)
 const skin=lod<2?(k.shared.mottFinish||materials(k)):null,V=T.Vector3
 if(near&&northSection)phase(k,[()=>merchandise(k,skin),()=>mottTrade(k)])
 if(near)phase(k,[function fixtures(){window.ChinatownCraft.prepare(k)},function shops(){storePrints(k)}])
 let card,ticket,silk,wire,pipe,plate,band,post,raised
 if(lod<2)phase(k,[function paperAndIron(){
   ;({card,ticket,silk,wire,pipe,plate,rail:band,post,raised}=window.ChinatownCraft(k,skin,near))
 }])
 // Only the exposed faces of stock sections are needed where the ends
 // run into a masonry bed, a steel joint or another course.
 const cutBox=k.section
 function pole(x,y,z,X,Y,Z,a,m,mask=63){
   const l=Math.hypot(X-x,Y-y,Z-z)
   if(l>.0001)cutBox((x+X)/2,(y+Y)/2,(z+Z)/2,a,a,l,m,mask,Math.atan2(X-x,Z-z),-Math.asin((Y-y)/l))
 }
 function rooftop(points,h,c){
   const xmin=Math.min(...points.map(p=>p[0])),xmax=Math.max(...points.map(p=>p[0]))
   const zmin=Math.min(...points.map(p=>p[1])),zmax=Math.max(...points.map(p=>p[1]))
   function contains(x,z){
     let inside=false
     for(let i=0,j=points.length-1;i<points.length;j=i++){
       const [a,b]=points[i],[u,v]=points[j]
       if((z>b)!==(z>v)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
     }
     return inside
   }
   const used=[]
   for(let i=0;i<16&&used.length<3;i++){
     let x=xmin+(xmax-xmin)*roofs(),z=zmin+(zmax-zmin)*roofs(),radius=used.length?.94:1.52
     if(used.some(([a,b])=>Math.hypot(a-x,b-z)<3.34))continue
     if(![[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].every(([u,v])=>contains(x+u*radius,z+v*radius)))continue
     G(x,h,z,0,()=>{
       if(!used.length){
         B(0,.86,0,2.17,1.74,2.53,c)
         B(0,1.78,0,2.32,.12,2.71,0x635e53)
         P(0,.767,1.273,.86,1.535,0x534d42)
       }else if(used.length===1){
         B(0,.42,0,1.44,.8,.97,0x95938c)
         P(0,.824,0,1.15,.75,0x444340,0,-D)
         B(0,.18,.59,1.34,.19,.41,0x656964)
       }else{
         B(0,.62,0,.79,1.26,.67,c)
         B(0,1.25,0,.89,.115,.73,limestone)
         B(.16,1.44,0,.25,.38,.35,clay)
       }
     })
     used.push([x,z])
   }
 }
 function shell(points,h,c,cut,noPlant){
   const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-D).translate(0,h,0)
   k.add(g,[0x575452,0x676661,0x706a66,0x85827b][points.length%4])
   if(near&&!noPlant)rooftop(points,h,c)
   const vertexColor=new T.Color(c)
   for(let i=0;i<points.length;i++){
     const [x,z]=points[i],[u,v]=points[(i+1)%points.length],l=Math.hypot(u-x,v-z)
     if(l<.004)continue
     let yaw=-Math.atan2(z-v,x-u)
     if(lod===2){P((x+u)/2,h/2-.7,(z+v)/2,l,h+1.4,c,yaw);continue}
     const bottom=near&&cut.has(i)?3.42:-1.4
     const wall=new T.PlaneGeometry(l,h-bottom).rotateY(yaw).translate((x+u)/2,(h+bottom)/2,(z+v)/2),uv=wall.attributes.uv,col=[]
     for(let j=0;j<4;j++){
        uv.setXY(j,uv.getX(j)*l/2.59,uv.getY(j)*(h-bottom)/2.59)
        const tint=j<2?1.03:.74
        col.push(vertexColor.r*tint,vertexColor.g*tint,vertexColor.b*tint)
     }
     wall.setAttribute('color',new T.Float32BufferAttribute(col,3))
     k.add(wall,skin.brick)
   }
 }




 // Hip roofs with upturned apron, stepped glazed ridges, and shadow battens.
 function hip(x,y,z,w,d,h){
   const vertex=(q,s,t)=>[x+s*w*(1-.79*q)*.5,y+h*(q*q*.34+q*.66)+.312*s*s*t*t*(1-q)**4,z+t*d*(1-q)*.5]
   for(let sk of [-1,1])for(let side of [0,1]){
     const v=[],idx=[],point=(i,j)=>side?vertex(j/4,sk,i):vertex(j/4,i,sk)
     for(let i=-5;i<=5;i++){
       for(let j=0;j<=4;j++){
         if(side&&i===5&&j===4)continue
         v.push(...point(i/5,j))
         if(i===5||j===4)continue
         let a=(i+5)*5+j
         const quad=sk*(side?-1:1)>0?[a,a+5,a+1,a+5,a+6,a+1]:[a+1,a+5,a,a+1,a+6,a+5]
         if(side&&j===3)idx.push(...quad.slice(0,3))
         else idx.push(...quad)
       }
       if(i<5) {
         pole(...point(i/5,0),...point((i+1)/5,0),.17,0x205440)
         if(near)pole(...point(i/5,.02).map((u,j)=>u-(j===1?.141:0)),...point((i+1)/5,.02).map((u,j)=>u-(j===1?.141:0)),.107,0xa02e25)
       }
       if(near)for(let j=0;j<4;j++)pole(...point(i/5,j),...point(i/5,j+1),i===5?.126:.055,0x327657)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx)
     g.computeVertexNormals();k.add(g,0x305844)
   }
   B(x,y+h,z,w*.322,.161,.197,jade)
 }
 function lamp(x,y,z,a,m=crimson){
   if(!near){B(x,y,z,a*1.57,a*1.42,a*1.54,m);return}
   const i=m===0xe8b138||m===0xe59f21?1:m===0x188191?2:m===0xcb4a78?3:m===0xdc4627?4:m===0x865286?5:0
   silk(i,x,y,z,a,.932)
   wire([x,y-a*.91,z],[x,y-a*1.343,z],a*.123)
 }
 function balcony(x,y,w,key){
   B(x,y,.61,w,.176,1.26,bone)
   B(x,y+.921,1.252,w,.095,.129,jade)
   P(x,y+.527,1.243,w,.83,skin.rail)
   B(x,y+2.675,.645,w+.088,.19,1.461,crimson)
   const n=w<7?2:4
   for(let i=0;i<=n;i++){
     const u=x+w*(i/n-.5)*.974
     R(u,y,1.13,u,y+2.633,1.13,.108,crimson,8)
     if(near){
       B(u,y+2.427,1.083,.321,.231,.318,amber)
       B(u,y+.19,1.117,.271,.426,.263,limestone)
       if(i<n)lamp(u+w*.48/n,y+2.204,1.134,.235)
     }
   }
   B(x,y+2.812,.729,w+.484,.129,1.867,jade,0,.17)
   card(key,x,y+1.965,1.369,Math.min(3.76,w*.549),.771)
 }
 function civic(w,h){
   // Five deep screened slots, with the centre three open to a lantern
   // gallery on the first floor. Octagonal ends flank the classroom sash.
   const layer=near?cooking(k):null,bay=3.582,span=2.784
   const ivory=0xd5ccba,steel=0x635d53,ink=0x282823,wall=0x995940,stone=0xbbb8ac
   const base=3.813,top=16.808,cap=17.864,step=(top-base)/4
   function sash(x,y,u,v){
     if(near)layer.sign('screen',x,y,.237,u,v)
     else card(6,x,y,.117,u,v)
     if(near){
       for(let j of [-1,0,1])B(x+u*.497*j,y,.294,.039,v,.072,steel)
       for(let j of [-1,1])B(x,y+v*.25*j,.288,u,.047,.054,steel)
       B(x,y,.302,u,.048,.061,ink)
     }
   }
   function field(x,y,u,v,n,m){
      B(x,y,.047,u,v,.119,ivory)
      if(near)for(let i=0;i<n;i++)for(let j=0;j<m;j++){
         const a=x+u*((i+.5)/n-.5),b=y+v*((j+.5)/m-.5)
         layer.sign('gable',a,b,.118,u/n,v/m)
      }
   }
   function cloth(x,y,z,u,v,style,tiny=false){
      if(!near){B(x+u*.5,y,z,u,v,.034,crimson);return}
      const {ink,cells}=k.shared.mottShop,[sx,sy,U,V]=cells['standard'+style]
      const g=new T.PlaneGeometry(1,1,tiny?5:13,tiny?2:5)
      const pos=g.attributes.position,uv=g.attributes.uv
      for(let j=0;j<pos.count;j++){
        const a=uv.getX(j),b=uv.getY(j)
        const X=x+u*(a*.86+.063*(b-1))
        const Y=y+v*(b-.5-.315*a+.039*Math.sin(a*9.7))
        const Z=z+u*(.224*a+.082*Math.sin(a*10.57)*a+(b-1)*.24)
        pos.setXYZ(j,X,Y,Z)
        uv.setXY(j,(sx+2.5+(U-5)*a)/1536,1-(sy+2.5+(V-5)*(1-b))/1536)
      }
      g.computeVertexNormals();k.add(g,ink)
      const a=g.index.array
      for(let i=0;i<a.length;i+=3){const v=a[i];a[i]=a[i+1];a[i+1]=v}
      g.computeVertexNormals();k.add(g,ink);g.dispose()
   }
   function opening(i){
      const x=i*bay
      const room=Math.abs(i)<2
      B(x,(top+base)*.5,.083,span,top-base,.115,ink)
      for(let j=room?1:0;j<4;j++){
        const y=base+step*(j+.5)
        sash(x,y,span-.046,step-.047)
        B(x,y-step*.5,.241,span,.075,.139,steel)
      }
      if(room){
         card(4,x,base+step*.502,.157,span-.191,step-.236)
         B(x,base+step-.119,.37,span,.228,.641,0x50493f)
         B(x,base+.37,.37,span,.772,.583,0xb0aa94)
         if(near){
           B(x,base+step-.246,.473,1.462,.045,.116,layer.bulb)
           layer.light(x,base+step-.317,.478,2.023,.616)
           for(let s of [-1,1]){
             const u=x+s*.622
             B(u,6.256,.398,.013,.974,.015,iron)
             lamp(u,5.784,.411,.243,0xdc4627)
             layer.light(u,5.827,.67,.721,.756)
           }
         }
      }
      for(let s of [-1,1])B(x+s*(span/2+.014),(top+base)*.5,.218,.068,top-base,.271,stone)
      if(i===2)return
      const u=x+bay/2
      B(u,(top+base)*.5,.167,bay-span-.035,top-base,.261,wall)
      if(near){
        for(let j=0;j<7;j++)layer.sign('wbrick',u,base+(j+.5)*(top-base)/7,.311,bay-span-.064,(top-base)/7)
        for(let s of [-1,1])B(u+s*.378,(top+base)*.5,.342,.044,top-base,.085,ivory)
        layer.sign('dalou'+(i+2),u,17.32,.179,.781,.776)
      }
   }
   function parapet(){
     field(0,(top+h)*.5,w,h-top,6,2)
     B(0,cap,.202,w+.069,.138,.381,steel)
     B(0,h-.128,.171,w+.153,.269,.446,steel)
     B(0,h+.014,.198,w+.226,.076,.602,stone)
     for(let i of [-1,0,1]){
       const x=i*3.745
       B(x,h-1.731,.188,2.872,1.725,.124,iron)
       sash(x,h-1.731,2.789,1.622)
       B(x,h-2.55,.29,2.904,.089,.366,steel)
     }
     for(let s of [-1,1]){
       const edge=2*bay+span*.5
       field((w*.5+edge)*.5*s,(base+top)*.5,w/2-edge,top-base,1,7)
       const x=s*7.277,y=h-1.751
       B(x,y,.182,1.757,1.737,.118,steel)
       if(!near)continue
       const points=[],uv=[],idx=[]
       const {ink,cells}=k.shared.mottShop,[a,b,U,V]=cells.screen
       for(let j=0;j<8;j++){
         const t=(j+.5)*PI/4,u=Math.cos(t),v=Math.sin(t)
         points.push(x+u*.876,y+v*.876,.254)
         uv.push((a+(.5+u*.49)*U)/1536,1-(b+(.5+v*.49)*V)/1536)
         if(j>=2)idx.push(0,j-1,j)
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.setIndex(idx);k.add(g,ink);g.dispose()
       for(let j=0;j<8;j++){
          const u=(j+.5)*PI/4,v=(j+1.5)*PI/4
          pole(x+.989*Math.cos(u),y+.989*Math.sin(u),.275,x+.989*Math.cos(v),y+.989*Math.sin(v),.275,.146,stone)
       }
     }
     if(near){
       for(let i=-7;i<=7;i++){
         const x=i*1.413
         if(!i)continue
         B(x,h+.535,-.353,.033,1.451,.03,steel)
         cloth(x,h+.836,-.356,.99,.596,1,true)
       }
       B(0,h+1.62,-.176,.045,3.64,.047,steel)
       cloth(0,h+2.711,-.182,1.74,1.057,1)
     }
   }
   function trim(){
     B(0,3.986,.573,w+.103,.921,1.231,0xb3aa99)
     B(0,4.485,.601,w+.192,.089,1.329,steel)
     B(0,3.502,.571,w+.122,.063,1.26,steel)
     for(let j=0;j<14;j++){
       const x=((j+.5)/14-.5)*w
       if(near)layer.sign('facade',x,3.985,1.205,w/14-.015,.879)
     }
     for(let i of [-1,1]){
       const x=bay*i*1.519
       pole(x,5.083,.312,x,9.917,2.943,.061,iron)
       cloth(x,9.177,2.803,2.426,1.392,i===1?1:0)
       if(near){
         k.sphere(x,9.933,2.944,.077,.084,.077,amber)
         B(x,5.161,.317,.246,.452,.18,0x3a322e)
         for(let t of [.71,.89])pole(x,5.112+4.8*t,.339+2.55*t,x,5.12+4.8*t,.661+2.55*t,.037,bone)
       }
     }
   }
   if(!near){parapet();[-2,-1,0,1,2].forEach(opening);trim();return}
   phase(k,[parapet,...[-2,-1,0,1,2].map(i=>function screen(){opening(i)}),trim,()=>layer?.done()])
 }
 function exterior(id,w,h,n,bays,key,rail,c){
   if(id===1002403){civic(w,h);return}
   const lee=id===1001817,lin=id===1001815,hok=id===1001786
   const pitch=w/bays,step=(h-4.57)/(n-1),factory=hok||id===1002394||id===1001813
   const hood=[1002405,1002406,1002407,1002408,1002397,1001814].includes(id)
   const paired=[1002398,1002399,1002396,1079420].includes(id)
   const rim=lee||paired?bone:factory?slate:hood?limestone:[limestone,bone,0x715342,0xa78868,0x534236][r()*5|0]
   const start=3.91
   if(near&&!lee&&id%3!==1)pipe(w*.5-.139,h-.335,id%2?slate:0x503832)
   if(id===1002392){
     B(0,h+.224,.1,w*.783,.719,.512,bone)
     card('crown',0,h+.239,.37,w*.75,.519)
   }
   if(lee){
     B(0,h+1.515,-2.89,w*.661,3.18,4.934,bone)
     for(let i of [-1,0,1]){
       card(6,i*1.418,h+1.643,-.398,1.134,2.019)
       B(i*1.413,h+.376,-.283,1.218,.171,.387,crimson)
     }
     hip(0,h+3.086,-2.855,w*.963,6.75,2.62)
     // The Lee family association uses a light stone face under the
     // rooftop pavilion, with five separate gilded seals left of the
     // window bands. The nearby Lin building has a balcony instead.
     const marks=near?cooking(k):null
     const pale=0xc2bfaf,pier=0x6b6a5e
     B(0,(h+3.33)/2,.036,w-.019,h-3.33,.094,pale)
     for(let i=0;i<5;i++){
        const y=5.855+i*3.524
        if(near){
          for(let t=0;t<3;t++)marks.sign('facade',(t-1)*w/3,y-.047,.094,w/3,3.522)
          for(let t of [-1,1])B(t*w/6,y-.047,.099,.008,3.519,.011,0x9c9d8f)
          B(0,y+1.718,.095,w,.015,.012,pier)
        }
        const x=1.021,z=.142
        B(x,y+.145,z,4.627,1.861,.072,iron)
        for(let j=0;j<5;j++){
          const u=x+(j-2)*.893
          card(3+(j+i)%5,u,y+.141,z+.049,.884,1.756)
          if(near){
            marks.pane(u,y+.132,z+.062,.879,1.749)
            if(j>0)B(u-.445,y+.136,z+.065,.042,1.802,.094,0x393839)
          }
        }
        B(x,y-.794,z+.044,4.748,.083,.241,pier)
        const lx=-2.532
        B(lx,y,.138,1.184,1.387,.087,0x50594f)
        B(lx,y,.147,1.376,1.113,.085,0x50594f)
        if(near)marks.sign('lee'+(4-i),lx,y,.204,1.179,1.111)
     }
     for(let s of [-1,0,1]){
        B(1.264+s*1.084,h+.193,.397,.043,2.395,.067,slate)
        B(1.264+s*1.084,h-.418,.221,.059,.082,.393,iron)
     }
     B(0,h,.066,w+.079,.149,.338,bone)
     if(near)marks.done()
     return
   }
   if(lin)balcony(0,3.985,w*.874,'lin')
   if(hok)card('hok',0,h-.852,.281,5.454,.855)
   if(id===1002405){
     hip(0,h-.13,-1.04,w+.191,3.45,1.034)
     B(0,h-.4,.131,3.321,.828,.518,jade)
     card('soo',0,h-.4,.405,3.146,.651)
   }
   if(![1077165,1079425,1077578,1002405].includes(id)){
     B(0,h-.151,.18,w,.341,.41,rim)
     if(near){
       band(0,h-.389,.102,w,.08,.42,iron)
       band(0,h+.04,.14,w+.088,.082,paired?1.182:.89,rim)
       for(let i=0;i<bays*2;i++)raised((i+.5-bays)*pitch/2,h-.399,.239,.15,.452,.311,rim)
     }
   }
   for(let j=0;j<n-1;j++){
      const y=start+step*(j+.49),s=Math.min(2.5,step*.672)
     if(near&&(paired||factory||hood||j===0)){
       band(0,y-s*.5-.124,.043,w,.093,.117,factory?0xaf795e:bone)
     }
     for(let i=0;i<bays;i++){
       const x=(i+.5-bays*.5)*pitch,a=hood&&j%2===0
       const width=Math.min(a?2.41:1.33,pitch*(factory?.56:a?.815:.536))
       const off=0
       const image=r()*8|0
       const sash=factory||hood?iron:r()<.52?0x3c3530:bone

       P(x,y,off+.018,width+.234,s+.129,0x422f27)
       card(image,x,y,off+.037,width,s)
       if(!near)continue
       for(let side of [-1,1])P(x+side*(width/2+.018),y,off+.057,.068,s+.114,sash)
       if(factory||a||width>1.21)P(x,y,off+.061,.045,s,sash)
       raised(x,y-s*.5-.047,.117+off,width+.314,.124,.29,rim)
       P(x,y-s*.5-.139,.021,width+.331,.071,0x493d37)
       P(x,y+.007,.068,width,.046,sash)
       if(a||[1001816,1002392,1002393].includes(id)){
         const rise=a?.56:.141
         for(let k=-1;k<=1;k++){
           B(x+k*width*.386,y+s/2+.121+(k===0?rise*.52:0),.112,width*.404,.161,.267,rim,0,0,-k*(a?.53:.157))
         }
         if(a){
           B(x,y+s/2+.384,.198,.231,.316,.19,bone)
           P(x,y+s/2+.08,.028,width,.24,0x39312c)
         }
       }else raised(x,y+s*.5+.087,.085+off,width+.276,.14,.23,rim)
       if(paired&&j===2)B(x,y+s*.5+.17,.179,.264,.307,.092,bone)
       if(r()<.163&&width>1){
          raised(x,y-s/2+.184,off+.202,.653,.381,.487,0xb4b09f)
          P(x,y-s/2+.18,off+.454,.574,.298,slate)
          for(let a=-2;a<=2;a++)P(x,y-s/2+.18+.053*a,off+.463,.552,.013,0xc6c5ba)
       }
     }
   }
   if(near&&[1002398,1002399,1002393,1002402].includes(id)){
     for(let sign of [-1,1])for(let j=0;j<(h-4)/.581;j++)
       raised(sign*(w/2-.174),4+j*.581,.07,j%2?.323:.485,.452,.172,paired?0xb89575:0x9e684f)
   }
   if(rail){
     const rx=id===1002394
     const locations=bays>=8?[-w*.261,w*.267]:rx?[.962]:[0]
     for(let x of locations)G(x,0,0,0,()=>{
       const W=rx?5.966:Math.min(w*.745,4.97,pitch*2.23)
       if(rx&&near){
          for(let u of [-.241,.241]){
             B(1.982+u,3.743,1.07,.043,2.214,.047,rail)
             B(1.982+u,4.046,.973,.051,.073,.172,rail)
          }
          for(let i=0;i<8;i++)B(1.982,2.698+i*.298,1.09,.517,.032,.036,rail)
       }
       for(let j=lin?1:0;j<n-1;j++){
         const y=start+j*step+.155
         B(0,y,.469,W,.081,.929,rail)
         if(!near)continue
         band(0,y+.928,.928,W,.055,.051,rail)
         P(0,y+.474,.943,W,.923,skin.rail)
          P(0,y-.029,.942,W,.066,0x191818)
         for(let k of [-1,1]){
           cutBox(k*W/2,y+.468,.943,.057,.921,.056,rail,northSection?51:63)
           cutBox(k*W/2,y+.928,.473,.051,.051,.938,rail,northSection?15:63)
            P(k*W/2,y+.477,.472,.907,.894,skin.rail,k*H)
           pole(k*W/2,y-.535,.02,k*W/2,y,.904,.045,rail,northSection?15:63)
         }
         if(j===n-2)continue
         const dx=rx?1.571:Math.min(W*.35,1.26)*(j%2?1:-1)
         for(let z of [.302,.835])pole(-dx,y,z,dx,y+step,z,.083,rail,northSection?15:63)
         pole(-dx,y+.83,.86,dx,y+step+.83,.86,.042,rail)
         for(let k=1;k<10;k++){
           const x=dx*(k*.2-1),h=y+k*.1*step
           P(x,h,.569,.205,.594,rail,0,H)
           P(x,h+.028,.569,.205,.594,rail,0,-H)
           P(x,h+.014,.865,.205,.034,rail)
           if(k===3||k===7)cutBox(x,h+.435,.849,.036,.817,.038,rail,northSection?51:63)
         }
       }
     })
   }
 }

 function shadow(x,y,z,w,d){
   k.add(new T.PlaneGeometry(w,d).rotateX(-H).translate(x,y,z),skin.contact)
 }
 const shopPanel={gift:19,tea:9,med:10,optic:5,shoes:18,wine:9,veg:12,temple:8,civic:4,noodle:11,roast:13,cake:16,book:8}
 function diner(x,z,m){
   shadow(x,.029,z,2.28,1.23)
   B(x,.75,z,.82,.06,.748,m)
   B(x,.396,z,.14,.745,.121,iron)
   B(x,.062,z,.557,.084,.468,iron)
   for(let i of [-1,1]){
     B(x+i*.592,.432,z,.429,.128,.404,crimson)
     B(x+i*.592,.215,z,.235,.334,.211,oak)
     const u=x+i*.229
     k.add(new T.CylinderGeometry(.119,.066,.079,8).translate(u,.822,z+.039),bone)
     k.add(new T.CircleGeometry(.106,9).rotateX(-H).translate(u,.864,z+.039),0x99522d)
     for(let k=0;k<2;k++)P(u,.788,z+.201+k*.018,.241,.009,0xb45526,0,-H)
   }
   B(x,.848,z-.251,.133,.138,.103,0xb33119)
   P(x,.888,z-.191,.114,.074,bone)
   for(let i=-2;i<=2;i++)B(x+.025*i,.939,z-.253,.018,.169,.015,0xd5ac6d,0,0,-i*.098)
 }
 function cabinet(x,d,sz,kind){
   const buns=kind==='cake',wood=buns?0xaf7743:0x634028
   B(x,1.422,d,sz,2.761,.13,wood)
   for(let i=-1;i<=1;i++)card(shopPanel[kind],x+i*sz*.316,1.61,d+.083,sz*.307,2.122)
   for(let i=0;i<5;i++)band(x,.568+.507*i,d+.149,sz,.063,.267,wood)
   for(let i of [-1.5,-.5,.5,1.5])post(x+i*sz*.316,1.593,d+.173,.058,2.306,.246,wood)
   if(kind==='book'){
     for(let row=0;row<4;row++)for(let j=-8;j<=8;j++){
       const u=x+sz*.053*j,y=.605+row*.507,h=.266+r()*.154
       B(u,y+h/2,d+.212,.047+r()*.079,h,.239,[bone,amber,red,iron,jade][r()*5|0],0,0,j%7===0?.176:0)
       P(u,y+.076,d+.336,.04,.043,bone)
     }
     return
   }
   if(kind==='gift'){
     for(let j=-5;j<=5;j++)for(let row=0;row<4;row++){
       const u=x+sz*.083*j,y=.605+row*.507
       raised(u,y+.093,d+.172,sz*.074,.177,.185,j%2?oak:red)
       P(u,y+.094,d+.269,.112,.063,amber)
       for(let a=-3;a<=3;a++){
         const m=[bone,amber,oak,slate,jade][(j+a+9)%5]
         P(u+a*.028,y+.298,d+.213+a*.009,.023,.253,m,0,0,-a*.029)
       }
     }
     return
   }
   if(!buns)for(let t=0;t<3;t++){
     let y=.598+t*.507
     for(let i=-6;i<=6;i++){
       const u=x+i*sz*.069,h=t===1?.269:.344
       const tint=kind==='gift'?[red,jade,amber,bone,slate]:[0xae2521,0x325b3f,0xce9d37,0xa65334,0x243c3f]
       const w=sz*.057
       raised(u,y+h*.5,d+.176,w,h,.187,tint[(i+t+6)%5])
       P(u,y+h*.49,d+.274,w*.77,h*.48,bone)
       P(u,y+h*.53,d+.278,w*.192,h*.316,crimson)
       P(u,y+h*.935,d+.273,w+.009,h*.125,amber)
     }
   }
 }
 function pastries(x,y,z,w){
   B(x,y,z,w,.042,.52,0xb49c73)
   for(let i=-3;i<=3;i++)for(let j of [-1,1]){
     let u=x+w*.129*i,d=z+.121*j
     const tint=[0xd29244,0xaa5430,0xdfbc7b,0xaf6e47,0xeabc77][(i+j+5)%5]
     k.add(skin.buns??=new T.CylinderGeometry(.098,.106,.088,7),tint,fruitPose.makeTranslation(u,y+.069,d))
     k.add(skin.glaze??=new T.CircleGeometry(.07,7).rotateX(-H),amber,fruitPose.makeTranslation(u,y+.115,d))
   }
   for(let i=-1;i<=1;i++)P(x+i*w*.28,y+.046,z+.268,.123,.111,bone)
 }
 function duck(x,y,z){
   B(x,y+.324,z,.021,.253,.024,iron)
   const body=[[.026,-.331],[.093,-.297],[.134,-.173],[.127,-.033],[.041,.115],[.033,.211],[.073,.245],[.032,.275]].map(a=>new T.Vector2(...a))
   k.add(skin.duck??=new T.LatheGeometry(body,8),0x95411f,fruitPose.makeTranslation(x,y,z))
   for(let i of [-1,1])pole(x+i*.073,y-.134,z+.056,x+i*.085,y-.394,z+.091,.052,0xae4d21)
 }
 function inside(key,width,depth){
   const kind=shops[key][3],buns=kind==='cake',soups=kind==='noodle'||kind==='roast'
   const gift=kind==='gift'||kind==='book',tea=kind==='tea',shelf=tea||gift
   const wood=tea?0x663f29:buns?0xb68e6a:soups?0x672521:0x573327
   const w=width-1.42,hw=w*.5,off=depth-.153
   const desk=kind==='roast'?0x998a73:gift?0x633a27:tea?jade:buns?0xb99c74:0x884331
   const wall=tea?0xbabd9b:buns?0xc9b098:key==='67'?0xccaf72:0xbd997c
   B(0,-.04,-depth/2,w,.119,depth+.114,shelf?skin.boards:skin.cafeTile)
   B(0,3.402,-depth/2,w,.131,depth,0x837867)
   B(0,1.715,-depth,w,3.445,.148,wall)
   for(let x of [-1,1])B(x*hw*.727,3.192,-depth/2,.183,.261,depth,wood)
   if(shelf)cabinet(0,-off,w*.88,kind)
   else for(let i=-1;i<=1;i++){
     let x=i*w*.292
     B(x,1.841,-off,w*.282,1.617,.162,wood)
     card(buns?16+Math.abs(i):i===0?11:key==='67'?13:23,x,1.841,-off+.091,w*.265,1.484)
   }
   card(key,0,2.918,-off+.421,w*.662,.621)
   B(0,.603,1.12-depth,w*.824,1.148,.581,desk)
   B(0,1.17,1.12-depth,w*.848,.077,.728,buns?bone:wood)
   for(let j=-4;j<=4;j++)P(j*w*.089,.66,1.419-depth,.028,.857,amber)
   for(let h of [.16,1.056])P(0,h,1.421-depth,w*.805,.049,amber)
   shadow(0,.029,1.42-depth,w*1.467,2.53)
   const cash=-.28*w
   B(cash,1.302,1.077-depth,.561,.173,.4,slate)
   B(cash,1.508,1.216-depth,.451,.258,.11,iron,0,.224)
   P(cash,1.507,1.28-depth,.352,.147,jade,0,.224)
   B(cash,1.456,1.428-depth,.31,.44,.04,crimson,0,-.174)
   card(15,cash,1.479,1.486-depth,.278,.362)
   if(key==='43'){
     // Short suspension lengths vary across the coloured ceiling canopy.
     const lanternColors=[0xb73625,0xefa049,0xf3d4ac,0xc85830,0x843e40]
     for(let i=-2;i<=2;i++)for(let j=0;j<7;j++){
        const x=i*w*.144,z=-.56-j*.681,h=2.666+.145*Math.sin(i*3+j*.96)
        B(x,(3.36+h)*.5,z,.012,3.36-h,.012,iron)
        lamp(x,h,z,.157,lanternColors[(i*7+j*3+15)%5])
     }
     for(let i of [-1,1]){
        B(.185*w+i*.42,1.324,-4.638,.147,.217,.144,jade)
        P(.185*w+i*.42,1.325,-4.561,.114,.104,amber)
     }
   }else if(key==='59'){
     // Parallel rows of trays below the case glass.
     for(let j=0;j<2;j++){
        B(w*.086,1.233+j*.283,-4.672,.525*w,.044,.64,slate)
        for(let i=-2;i<=2;i++){
          const x=w*.086+i*w*.101
          B(x,1.274+j*.283,-4.664,w*.096,.065,.586,bone)
          for(let h=-2;h<=2;h++)B(x,1.317+j*.283,-4.673+h*.097,w*.092,.039,.09,((i+j+h)%2?0x873520:0x773121),h*.016)
          P(x,1.333+j*.283,-4.364,.127,.09,amber)
        }
     }
     k.add(new T.PlaneGeometry(w*.548,.703).translate(w*.086,1.548,-4.335),skin.pane)
     for(let s of [-1,1])B(w*(.086+s*.272),1.55,-4.331,.038,.744,.049,jade)
     B(w*.086,1.921,-4.646,w*.552,.071,.689,jade)
   }else if(buns){
     for(let i=0;i<2;i++)pastries(.103*w,1.241+i*.319,1.134-depth,.504*w)
     const g=new T.PlaneGeometry(.51*w,.69).translate(w*.103,1.533,1.43-depth)
     k.add(g,skin.pane)
     for(let i of [-1,1])B(w*(.103+i*.25),1.579,1.438-depth,.048,.744,.041,slate)
     B(w*.103,1.912,1.13-depth,w*.534,.065,.646,bone)
   }else if(kind==='gift'){
     for(let i=-1;i<=1;i++){
       let x=w*.184+i*.418
       B(x,1.412,1.11-depth,.361,.373,.134,0x58251b)
       P(x,1.412,1.188-depth,.331,.314,bone)
       for(let q=0;q<5;q++)for(let t=0;t<2;t++){
          const u=x+(q-2)*.061+.017*t
          B(u,1.403,1.192-depth,.014,.266,.014,[red,jade,oak,amber,iron][q])
       }
     }
   }else if(kind==='book'){
     for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
        const x=(.32-i*.121)*w
        B(x,1.23+j*.047,1.166-depth,.352,.047,.431,[iron,jade,crimson,amber][j],j*.053)
        P(x,1.23+j*.047,1.412-depth,.325,.036,bone)
     }
   }else if(kind==='roast'){
     B(.12*w,2.247,1.169-depth,.48*w,.168,.641,slate)
     for(let i=-2;i<=2;i++)duck(.12*w+i*.405,1.726,1.275-depth)
   }else if(tea||soups){
     for(let j of [-1,0,1])for(let i=0;i<=j+1;i++){
       const x=w*.222+j*.191
       R(x,1.212+.132*i,1.255-depth,x,1.343+.132*i,1.255-depth,.086,tea?0x406446:bone,7)
       P(x,1.267+.132*i,1.344-depth,.1,.079,tea?amber:crimson)
     }
   }
   for(let s of [-1,1]){
     B(s*(hw-.067),1.704,-depth*.5,.129,3.414,depth,wall)
     B(s*(hw-.124),.597,-depth*.5,.062,1.168,depth,wood)
     B(s*(hw-.164),1.208,-depth*.5,.081,.067,depth,amber)
     const rack=shelf&&(key!=='45'||s>0)||buns
     if(rack)G(s*(hw-.188),0,-2.508,-s*H,()=>cabinet(0,0,3.591,kind))
     for(let i=0;i<2;i++){
       const x=s*hw*.594,z=-1.427-i*1.863
       if(!rack){
         B(s*(hw-.143),2.067,z,.102,1.216,1.59,wood)
         card(i===0?20:23,s*(hw-.209),2.067,z,1.462,1.101,-s*H)
         diner(x,z,key==='67'?0xceb397:wood)
       }
       B(x,3.09,z,.027,.412,.027,iron)
       if(key!=='43'&&(soups||gift))lamp(x,2.669,z,.277,i%2?crimson:0xb8411d)
       else{
         k.add(new T.CylinderGeometry(.113,.253,.195,8).translate(x,2.842,z),tea?jade:amber)
         B(x,2.715,z,.141,.124,.144,skin.light)
       }
       k.add(new T.PlaneGeometry(1.785,2.461).rotateY(-s*H).translate(s*(hw-.459),1.973,z),skin.glow)
       k.add(new T.PlaneGeometry(2.205,2.142).rotateX(-H).translate(x,.028,z),skin.glow)
     }
   }
 }

 const fruitPose=new T.Matrix4()
 function stall(key,w){
   const sale=['68','60','52','53s'].includes(key)
   const side=stallSide(key)
   const x=w*.291*side
   G(x,0,.731,0,()=>{
     shadow(0,.015,0,3.01,1.592)
     if(key==='74'||key==='81'){streetRack(key);return}
     if(sale){
       for(let i=-1;i<=1;i++){
         const t=i*.649,y=.74-.103*(i%2)
         B(t,y*.5,0,.634,y,.753,0xa6764c)
         for(let sign of [-1,1]){
           B(t,y+.075,sign*.366,.642,.157,.031,0xc89961)
           B(t+sign*.298,y+.064,0,.043,.145,.718,0x996f45)
         }
         for(let a=-1;a<=1;a++)for(let j=-1;j<=1;j++){
           let x=t+.189*a,z=.203*j,c=[0xc85e1a,0x789754,0xc9a92b,0x96291c][(i+(key==='60'?2:1))%4]
           k.add(skin.fruit??=new T.IcosahedronGeometry(.119),c,fruitPose.makeTranslation(x,y+.123+r()*.039,z))
         }
         B(t,y+.008,.394,.323,.189,.012,bone)
         P(t,y+.024,.404,.229,.033,crimson)
         P(t,y-.016,.404,.161,.027,iron)
       }
     }else{
       B(0,.383,0,1.634,.611,.682,0x765445)
       for(let t of [-1,1]){
         B(t*.721,.077,0,.104,.148,.475,iron)
         B(t*.782,1.28,0,.054,1.873,.057,slate)
         B(0,1.712+t*.484,0,1.624,.047,.049,slate)
       }
       for(let j=-4;j<=4;j++)for(let t=0;t<2;t++){
         let x=j*.167,y=t===0?.954:1.689,m=[red,jade,crimson,0xe98e78,0x34436d,bone,amber][(j+4+t)%7]
         B(x,y,0,.157,t?.689:.434,.344,m,0,-.034,.058)
         B(x,y-.028,.179,.13,.054,.022,bone)
         B(x,y+(t?.392:.234),0,.026,.124,.029,iron)
       }
       for(let j=-1;j<=1;j++)card(key==='44'?8:key==='55'?18:19,j*.521,.392,.362,.511,.558)
     }
   })
 }
 // Bayard corner. Folded stock sits behind two ranks of hanging shirts.
 // The hanging racks keep the same footprint as the pavement displays.
 let jersey,capTop
 function shirt(id,x,y,z,width){
    if(!jersey){
       const V=[],F=[]
       for(let [row,h] of [0,.269,.356,1].entries()){
          for(let j=-2;j<=2;j++){
             const tip=Math.abs(j)===2,i=V.length/3
             const u=tip?[.345,.685,.459,.478][row]*Math.sign(j):j*.209
             const v=row===0?(tip?.073:j?0:.087):h+(row===3?.017*Math.sin(j*4):0)
             V.push(u,.5-v,(.023+.013*row)*Math.cos(j*3))
             if(row&&j>-2)F.push(i-6,i-1,i,i,i-5,i-6)
          }
       }
       jersey=new T.BufferGeometry()
       jersey.setAttribute('position',new T.Float32BufferAttribute(V,3))
       jersey.setAttribute('uv',new T.BufferAttribute(new Float32Array(V.length/3*2),2))
       jersey.setIndex(F);jersey.computeVertexNormals()
    }
    const [u,v,U,V]=skin.signs['nycT'+id],{uv,position:q}=jersey.attributes
    for(let j=0;j<q.count;j++){
       const s=Math.max(.015,Math.min(.985,.5+q.getX(j)))
       uv.setXY(j,(u+s*U)/2048,1-(v+Math.min(.985,.5-q.getY(j))*V)/2048)
    }
    k.add(jersey,skin.lettering,fruitPose.makeScale(width,width*1.28,width).setPosition(x,y,z))
 }
 function giftRack(x,offset){
   G(x,0,.731,offset?.065:-.043,()=>{
      shadow(0,.016,0,2.61,1.68)
      B(0,.382,0,1.697,.604,.786,0x49332b)
      for(let s of [-1,1]){
         cutBox(.766*s,.08,0,.089,.138,.767,iron,51)
         cutBox(.822*s,1.442,0,.044,1.583,.045,0x6a6054,51)
         card('nycB0',s*.853,.388,0,.732,.551,s*H)
         band(0,1.512+.699*s,0,1.716,.045,.047,0xb9b4a5)
      }
      B(0,.684,0,1.776,.043,.845,0x7f8077)
      for(let j=-1;j<=1;j++){
         card('nycB'+(j?2+offset:1),j*.548,.383,.406,.529,.555)
         card('nycB0',j*.531,1.559,-.076,.527,1.228)
         const u=j*.536
         for(let t=0;t<2;t++){
            const h=1.214+.636*t
            shirt((j+1+t+offset*2)%4,u,h,.072+t*.046,.418)
            P(u,h+.328,.046,.023,.135,0xb2a796)
         }
      }
      // Small crowns and flat bills project beyond the display case.
      capTop??=new T.LatheGeometry([[.12,0],[.113,.082],[.074,.124],[.002,.135]].map(p=>new T.Vector2(...p)),8)
      for(let j=0;j<6;j++){
         const color=[0x183554,0xc63022,0xded9c1,0x313b3e,0xa44f34,0x183354][(j+2*offset)%6],u=(j-2.5)*.268
         k.add(capTop,color,fruitPose.makeTranslation(u,.706,.229))
         cutBox(u,.723,.365,.173,.019,.151,color,31,0,.134)
         P(u,.778,.351,.041,.036,j===2?0x373022:0xe8dbbc)
      }
   })
 }
 function cornerGifts(key,w,pad){
   const ret=key==='76b',wrap=key==='55a',steel=0x746556,trim=0x342a25
   // Keep return cases out of the perpendicular window reveal.
   const half=w/2,cut=ret?.944:0,span=w-cut,cx=-cut/2,front=span/2
   B(0,-.094,pad/2,w,.205,pad,skin.flags)
   if(ret){
      post(half-cut/2,1.267,.041,cut,2.563,.139,trim)
      card('nycB1',half-cut/2,1.443,.122,cut*.842,1.476)
   }
   G(cx,0,0,0,()=>{
      P(0,1.359,-.912,span,2.812,0x36221c)
      band(0,.089,-.378,span,.184,1.005,trim)
      band(0,2.434,-.374,span,.134,1.117,trim)
      card(19,0,1.267,-.846,1.584,2.158)
      for(const s of [-1,1]){
         const width=front-.863,u=s*(.79+width/2),n=ret?2:4
         post(s*(front-.053),1.227,-.369,.102,2.476,1.059,steel)
         post(s*.784,1.241,-.368,.082,2.48,1.063,steel)
         band(u,.26,-.349,width,.257,1.031,trim)
         band(u,.398,-.262,width,.052,.881,0x9f927b)
         for(let i=0;i<n;i++){
            const a=u+width*((i+.5)/n-.5)
            card('nycB'+(i%2?3:0),a,1.348,-.783,width/n-.009,1.85)
            card('nycB'+(i%2?0:2),a,.795,-.248,width/n-.027,.735)
            if(!ret)shirt((i+(s<0?1:0)+(wrap?0:2))%4,a,1.678,-.174,.513)
            else card('nycB'+(i+1),a,1.721,-.244,width/n-.018,.939)
            if(!ret)P(a,2.132,-.187,.022,.292,steel)
         }
         band(u,2.267,-.191,width,.05,.114,0x9b998a)
         P(u,2.211,-.155,width-.154,.049,skin.light)
         band(u,1.196,-.218,width,.043,.467,0x806f54)
         P(u,1.374,.048,width-.041,1.918,skin.reflection)
         post(u,1.387,.072,.039,1.978,.057,steel)
         post(s*.079,1.056,-.302,.029,.594,.076,0xbdb3a3)
         P(s*.377,1.308,-.361,.729,2.136,skin.reflection)
         band(s*.377,.266,-.359,.743,.184,.084,steel)
         post(s*.033,1.211,-.362,.056,2.317,.066,trim)
      }
      if(!ret)runner(0,.556,1.32)
      plate(0,2.348,-.229,ret?76:55)
   })
   const extent=wrap?1.239:0,joint=ret?.102:0,c=-(extent+joint)*.5,W=w+extent-.014-joint
   raised(c,3.033,.568,W,1.015,1.326,0xd6c7ae)
   card(key,c,3.037,1.247,W-.116,.937)
   band(c,2.498,.653,W,.095,1.244,trim)
   band(c,3.578,.633,W,.079,1.344,steel)
   if(wrap)card('76b',-half-1.244,3.03,.611,1.16,.897,-H)
   for(let s of [-1,1]){
      pole(s*(half-.15),2.174,.083,s*(half-.15),2.489,1.182,.031,steel,15)
      band(s*w*.241,2.421,.875,w*.402,.041,.074,skin.light)
   }
   if(!ret)giftRack(w*.291,wrap?0:1)
   if(skin.signs[key+'B'])blade(key,w)
 }
 // Both faces of the optical showroom use recessed display cases. The
 // neighboring tea window has a deeper painted return with pendant lamps.
 function bayard(key,w,pad){
   const tea=key==='72b',left=key==='52',frame=tea?0xdcd5c6:0x243345,bronze=0x956d39
   const concrete=0xdcd8cb,back=tea?.967:.659
   B(0,-.094,pad/2,w,.205,pad,skin.flags)
   B(0,1.76,-back,w,3.582,.089,tea?0xcebf9e:0x352e26)
   B(0,2.392,-back*.5,w,.135,back,0x4f4840)
   B(0,.163,-back*.5,w,.413,back,0x66574c)
   B(0,2.987,.04,w,1.172,.491,concrete)
   B(0,3.603,.137,w,.093,.623,frame)
   card(key,0,3.013,.297,w*.946,1.046)
   B(0,2.437,.161,w,.088,.32,0xbcb7b1)
   for(let s of [-1,1]){
     B(s*(w*.5-.131),1.273,-back*.5+.106,.248,2.551,back+.217,concrete)
     B(s*(w*.5-.142),.188,.213,.264,.422,.067,slate)
   }
   const width=(w-.524)/2
   for(let side of [-1,1]){
     const x=side*width*.5,span=width-.22
     const entry=tea?side<0:left&&side>0
     G(x,0,0,0,()=>{
       if(entry){
         B(0,1.259,-back+.079,width,2.547,.071,frame)
         for(let s of [-1,1]){
            card(5,s*span*.252,1.212,-back+.121,span*.45,1.896)
            B(s*.099,1.131,-back+.231,.035,.492,.081,bronze)
            B(s*span*.225,.318,-back+.166,span*.441,.115,.052,bronze)
         }
         plate(0,2.276,-back+.193,tea?72:52)
         ticket(tea?'m2':'plaque1',-.721,1.413,-back+.186,.37,tea?.505:.231)
         B(0,.207,-back*.5+.045,span,.071,back+.178,0x645443)
         if(tea)B(0,.136,.177,width-.14,.176,.226,concrete)
         return
       }
       B(0,.317,-back*.5+.063,width,.62,back+.141,concrete)
       B(0,.625,-back*.5+.122,width,.061,back+.252,tea?oak:bronze)
       if(tea){
         card('teaWall',0,1.47,-back+.054,span,1.743)
         B(0,.878,-back*.5,width-.15,.46,.558,oak)
         B(0,1.115,-back*.5,width-.12,.057,.653,bone)
         for(let i=-2;i<=2;i++){
            const u=i*.41
            B(u,1.215,-.298,.104,.179,.097,i%2?bone:amber)
            B(u,1.312,-.298,.117,.022,.12,0xefe7d5)
            B(u,1.352,-.298,.013,.096,.014,0x385134,0,0,.112)
         }
         for(let u of [-.823,0,.823]){
            B(u,2.164,-.377,.013,.439,.016,bronze)
            k.add(skin.globe??=new T.IcosahedronGeometry(.096),skin.light,fruitPose.makeTranslation(u,1.928,-.377))
         }
       }else{
         card('frames',0,1.47,-back+.061,span,1.732)
         for(let i=0;i<4;i++){
            const y=.77+i*.377
            B(0,y,-.318,span,.038,.404,bronze)
            P(0,y-.026,-.097,span,.016,skin.light)
            card('rim'+(i%2),0,y+.109,-.136,span-.132,.21)
         }
         if(side===1)ticket('plaque1',.884,1.824,-.074,.449,.216)
       }
       P(0,1.524,.031,width-.073,1.811,skin.pane)
       for(let s of [-1,1])B(s*width*.489,1.375,.029,tea?.163:.061,2.15,.081,frame)
     })
   }
   B(0,1.207,-.216,tea?.32:.104,2.486,back+.286,frame)
   for(let j of [-1,0,1]){
     pole(j*w*.34,3.566,.273,j*w*.34,3.744,.794,.041,slate)
     B(j*w*.34,3.713,.823,.335,.105,.245,concrete,0,.413)
     B(j*w*.34,3.642,.799,.284,.044,.19,skin.light,0,.413)
   }
 }
 // 63 Mott. The trading company occupies the awning bay beside a short
 // recessed stair, with a separate front case of uniforms and shoes.
 function trading(w,pad){
    const hat=0x983440,surround=0x8c7660,frame=0xa3a39a
    B(0,-.094,pad*.5,w,.205,pad,skin.flags)
    B(0,1.773,-1.46,w,3.593,.125,0x36221f)
    B(0,3.056,-.631,w,1.014,1.473,hat)
    for(let x of [-w*.5+.122,-1.86,w*.5-.115])B(x,1.438,-.617,.236,2.871,1.535,surround)
    for(let i=0;i<6;i++){
       const t=-i*.229
       B(-2.719,.094+i*.183,t,1.432,.173,.239,0x6e392f)
       B(-2.719,.184+i*.183,t+.076,1.44,.031,.074,0x9e846d)
    }
    pole(-2.043,.88,.11,-2.043,1.939,-1.241,.041,frame)
    B(-2.714,2.56,.132,1.441,.377,.053,0x231f1c)
    card(5,-2.713,1.614,-1.375,1.193,1.758)
    plate(-2.714,2.634,.199,63)
    // A clear stair guard keeps the treads visible without offering a route.
    P(-2.715,1.332,.228,1.41,2.337,skin.pane)
    B(.909,2.827,.308,5.483,1.251,.565,hat,0,.194)
    B(.909,3.526,.069,5.514,.162,.498,0xb96568)
    card('63',.909,2.934,.736,5.32,1.125)
    B(.909,2.329,.682,5.544,.123,.173,hat)
    B(.909,2.241,.47,5.154,.05,.116,skin.light)
    B(.905,.14,-.617,5.211,.275,1.558,0x514138)
    for(let n=-1;n<=1;n++){
      const x=.898+n*1.712
      card(n===0?8:n===1?18:19,x,1.212,-1.387,1.708,2.077)
      B(x-.837,1.298,.118,.068,2.193,.104,frame)
      if(!n){
        B(x+.626,1.203,.179,.046,.594,.083,frame)
        B(x,.331,.121,1.614,.208,.093,frame)
        ticket('plaque1',x+.404,1.771,.143,.428,.217)
      }else{
        for(let j=0;j<3;j++){
           const y=.442+j*.264
           B(x,y,-.123,1.635,.045,.412,oak)
           for(let s of [-1,1]){
             const u=x+.383*s,col=j%2===0?0xe1dac4:0x242323
             B(u,y+.082,-.153,.34,.084,.153,col)
             B(u+s*.11,y+.149,-.166,.134,.066,.154,col)
             B(u,y+.038,-.13,.361,.03,.178,0x92806b)
           }
        }
        B(x,2.007,-.188,1.513,.036,.051,frame)
        for(let s of [-1,1]){
           const u=x+.345*s,col=s*n<0?bone:slate,trim=s*n<0?slate:amber
           B(u,1.578,-.204,.357,.656,.156,col)
           for(let side of [-1,1]){
             B(u+side*.242,1.688,-.203,.143,.384,.14,col,0,0,side*.235)
             B(u+side*.043,1.793,-.111,.036,.244,.034,trim,0,0,-side*.424)
           }
           B(u,1.519,-.113,.403,.064,.044,trim)
           B(u,1.942,-.194,.031,.127,.031,frame)
        }
      }
      P(x,1.244,.083,1.688,1.985,skin.pane)
    }
 }
 // Facades use coordinates along the surveyed Mott edge. The display
 // cases sit inside the lot. Only the two paper and apparel racks touch
 // the sidewalk, using the same bounds as block().
 const inkPanel=new T.PlaneGeometry(),inkScale=new T.Vector3()
 function print(id,x,y,z,w,h,tilt=0){
   const uv=inkPanel.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,((id%8)*128+2+124*(i&1))/1024,1-((id>>3)*128+2+124*(i>>1))/512)
   k.add(inkPanel,skin.print,fruitPose.makeRotationX(tilt).scale(inkScale.set(w,h,1)).setPosition(x,y,z))
 }
 // Press the label to the front of a cylindrical jar. The sign atlas is
 // shared with cartons but the UV and returned edges follow the glass.
 function wrap(id,x,y,z,w,h){
   const film=skin.label??=new T.CylinderGeometry(.511,.511,1,4,1,true,-.973,1.946)
   const uv=film.attributes.uv
   for(let i=0;i<10;i++)uv.setXY(i,((id%8)*128+2+31*(i%5))/1024,1-((id>>3)*128+2+(i<5?0:124))/512)
   k.add(film,skin.print,fruitPose.makeScale(w,h,w).setPosition(x,y,z))
 }
 function stock(x,y,z,w,rows,item,seed){
   const random=k.rng(67341+seed),news=item==='news',rx=item==='rx',tea=item==='tea'
   const rim=news?oak:rx?0xbbc6c3:0xc89759
   const space=news?.345:tea?.296:.237
   const colors=[0x934637,0x484125,0xe29d35,0x996540,0xebd4a3,0xd3c077,0x583625,0x56333d]
   for(let j=0;j<rows;j++){
     let Y=y+j*space
     const n=Math.max(3,Math.round(w/((news?.236:tea?.171:.139)*[1.15,.91,1.076,.857,1.02][j%5])))
     const pitch=(w-.044)/n
     band(x,Y,z,w,.033,.295,rim)
     P(x,Y+.021,z+.152,w-.03,.009,j%2?rim:skin.light)
     if(news){
        // The lower retaining strip is in front of the leaned covers.
        band(x,Y+.061,z+.145,w,.024,.016,0x826a4a)
        for(let s of [-1,1])post(x+s*(w*.5-.01),Y+.128,z,.025,.251,.296,oak)
     }
     for(let i=0;i<n;i++){
       const X=x+(i-(n-1)/2)*pitch
       const h=space*(news?.654+random()*.204:.486+random()*.298)
       const u=pitch*(news?.927:.731+.218*random())
       const index=news?(i*(j%2?3:5)+j*2+seed)%8:(random()*8)|0
       const top=Y+.016+h/2,d=z+random()*.029
       if(news){
         const angle=-.084-.136*random(),q=z+.088+random()*.014
         B(X,top,q-.026,u,h,.052,i%2?bone:0xbcb096,0,angle)
         print(index+16,X,top,q+.004,u*.98,h*.978,angle)
         if(i%3===0)P(X,Y+.062,z+.158,u*.33,.03,i%2?0x821e1a:0xebe1b8)
         continue
       }
       if((tea&&(i+j)%3===0)||(rx&&(i+j)%5===1)){
          const tin=skin.can??=new T.CylinderGeometry(.5,.5,1,7,1,true,-H,PI)
          k.add(tin,rx?(index%2?0xe8e5ce:0x8d4336):colors[index],fruitPose.makeScale(u,h,u).setPosition(X,top,d))
          const lid=skin.lid??=new T.CylinderGeometry(.488,.508,1,7)
          const cap=rx?.022:.017,metal=rx?(index%3?0xeee9cf:0x9f4136):amber
          k.add(lid,metal,fruitPose.makeScale(u,cap,u).setPosition(X,top+h*.5+cap*.479,d))
          wrap(index+(rx?8:0),X,top,d,u,h*(rx?.683:.803))
       }else{
          const deep=Math.min(.179,u*1.02)
          raised(X,top,d,u,h,deep,tea?colors[index]:[0xe1e6e5,0xf2dbbf,0x6eac92,0x98abb8][index%4])
          print(index+(rx?8:0),X,top,d+deep*.5+.003,u*.916,h*.897)
       }
       if(i%4===2)P(X,Y-.009,z+.159,.078,.038,index%2?0xfad463:bone)
     }
   }
 }
 function clothes(x,y,z,s,color){
   const shirt=skin.shirt??=(()=>{
     const pts=[[0,.258],[.078,.293],[.269,.21],[.34,.023],[.209,-.028],[.173,.089],[.184,-.314],[-.184,-.314],[-.173,.089],[-.209,-.028],[-.34,.023],[-.269,.21],[-.078,.293]]
     return new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:.063,bevelEnabled:false})
   })()
   k.add(shirt,color,fruitPose.makeScale(s,s,s).setPosition(x,y,z))
   P(x,y+.069*s,z+.068*s,.184*s,.129*s,0xe4caa6)
   P(x,y+.079*s,z+.071*s,.158*s,.036*s,jade)
   B(x,y+.31*s,z+.04*s,.016,.13*s,.016,slate)
 }
 function streetRack(key){
   if(key==='74'){
     for(let j=-1;j<=1;j++){
       let x=j*.608,y=.375+.062*(j%2)
       B(x,y/2,.137,.59,y,.618,0x837053)
       B(x,y-.043,.137,.604,.082,.645,0x46594a)
       B(x,y+.131,.138,.531,.264,.536,bone)
       print(16+j+2,x,y+.125,.414,.478,.235)
       for(let t=0;t<5;t++)P(x,y+t*.043,.411,.51,.009,0xa69677)
       print(20+j,x,y+.273,.161,.476,.443,-H)
     }
     B(0,.726,-.157,1.765,1.221,.163,0x554237)
     stock(0,.66,-.067,1.688,2,'news',25)
     return
   }
   for(let s of [-1,1]){
      B(.84*s,1.025,-.036,.036,1.939,.036,slate)
      B(.84*s,.084,-.036,.074,.06,.825,slate)
   }
   for(let j=0;j<2;j++){
     const y=1.217+j*.702,d=j?-.093:.054
     B(0,y,d,1.752,.042,.041,iron)
     for(let i=-3;i<=3;i++)clothes(i*.229,y-.235,d+.062+(i+3)*.042,.732,[0xdc7273,0x984738,jade,0x293349,bone,0x4e7a8e,amber][(i+3+j*5)%7])
   }
   for(let j=-1;j<=1;j++){
     B(j*.547,.276,.045,.521,.476,.554,0xa17c55)
     for(let i=0;i<4;i++)B(j*.547,.522+i*.057,.062,.423,.056,.414,[0x9d463c,0xb9bfc6,0x35515a,0xc58970][(i+j+4)%4],.1*Math.sin(i+j))
   }
   print(31,.609,1.531,.441,.243,.279,.096)
 }
 const signAngle=new T.Euler(),signPage=near?new T.PlaneGeometry():null
 function badge(key,x,y,z,w,h,a=0,rx=0,rz=0){
    const {cells,neon,plaque}=k.shared.mottTrade
    const [u,v,du,dv]=cells[key],uv=signPage.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(u+du*(i%2))/1024,1-(v+dv*(i>>1))/512)
    k.add(signPage,key==='neon'?neon:plaque,fruitPose.makeRotationFromEuler(signAngle.set(rx,a,rz,'YXZ')).scale(inkScale.set(w,h,1)).setPosition(x,y,z))
 }
 // Distinct red mortar-and-pestle blade beside the taller Ten Ren blade.
 function mortar(w){
    const x=-w*.434,y=4.078,z=1.334
    for(let dy of [-.357,.218])B(x,y+dy,.406,.064,.041,.917,iron)
    B(x,y-.029,z,.101,.272,1.078,crimson)
    B(x,y-.163,z,.109,.317,.823,0x90121b)
    B(x,y-.468,z,.103,.131,.988,red)
    for(let s of [-1,1])badge('rx',x+s*.068,y,z,1.749,1.277,s*H)
    for(let c of [-1,1])B(x,y-.045,z+c*.538,.141,.091,.033,0xe32219)
    k.night?.light(x,y-.14,z+.319,0xff462a,.49,'sign')
 }
 function pharmacy(w){
    const hx=w*.5,wall=0x773c34,returning=0x512527,brass=0xad8055,grille=0x6b6a65
    const {person,bulb,done}=window.ChinatownCraft.interior(k)
    // A high maroon fascia, individually masked gold letters, two strip
    // lights above, civic numbers on the returns below the lettering.
    B(0,2.91,.057,w,1.188,.361,wall)
    badge('gold',-.026,2.962,.304,w-.397,1.081)
    for(let s of [-1,1]){
       const x=s*w*.254
       B(x,3.527,.345,w*.431,.086,.346,0x675e4f)
       B(x,3.487,.532,w*.422,.057,.071,bulb)
       for(let t of [-1,1])B(x+t*w*.191,3.568,.251,.079,.064,.504,iron)
       badge('number',s*(hx-.334),2.424,.254,.276,.213)
    }
    mortar(w)
    // A separately recessed stair and service door under the shared sign.
    const riser=-hx+.744,mail=-hx+2.153
    for(let [u,span]of [[riser,.947],[mail,1.133]]){
       for(let s of [-1,1]){
          B(u+s*(span*.5+.082),1.19,-.403,.184,2.34,1.213,wall)
          B(u+s*(span*.5+.082),.173,.204,.191,.309,.041,returning)
       }
       B(u,.038,-.366,span,.132,1.143,0x625b4e)
       B(u,1.205,-.931,span+.096,2.36,.191,0x342925)
       B(u,.165,-.279,span,.213,.749,grille)
       if(u===riser){
          B(u,.316,-.374,span,.169,.323,0x736759)
          B(u,.481,-.617,span,.159,.293,0x857962)
          B(u,.64,-.822,span,.167,.254,0x756759)
          B(u,1.398,-.771,span-.116,1.38,.11,0x2d2421)
          P(u,1.526,-.709,span-.235,.963,0x201d1a)
          B(u-.284,1.292,-.644,.034,.168,.061,brass)
       }else{
          B(u,1.081,-.038,span-.026,2.033,.155,0x545861)
          B(u,.227,.054,span-.097,.211,.046,grille)
          B(u-.388,1.051,.108,.054,.367,.086,0x332822)
          B(u-.343,1.508,.049,.066,.097,.019,brass)
          B(u,1.739,.048,.241,.128,.012,0x926449)
          B(u,2.189,.086,span,.461,.171,grille)
          for(let i=0;i<9;i++)P(u,1.987+i*.046,.177,span-.039,.013,0x3a3530)
       }
    }
    const start=-1.359,end=3.632,doorW=1.346,center=start+doorW*.5
    const a=end-start-doorW,x=end-a*.5
    for(let [u,width]of [[-1.627,.461],[3.995,.748]]){
       B(u,1.151,.062,width,2.317,.346,wall)
       B(u,.137,.103,width+.019,.246,.309,returning)
    }
    B((start+end)/2,2.236,.142,end-start,.19,.216,0x342225)
    badge('health',(start+end)/2,2.241,.26,end-start-.416,.176)
    B(center,.056,.065,doorW,.096,.526,0x7e6957)
    B(center,.109,.072,doorW-.039,.02,.32,brass)
    P(center,1.123,.034,doorW,2.009,skin.reflection)
    for(let s of [-1,1]){
       B(center+s*(doorW*.5-.033),1.119,.059,.074,2.093,.189,brass)
       B(center,1.147+s*.959,.069,doorW,.119,.12,brass)
    }
    B(center,.927,.084,doorW-.029,.052,.129,brass)
    B(center+.446,1.098,.213,.039,.593,.061,brass)
    for(let dy of [-.243,.242])B(center+.446,1.098+dy,.127,.048,.035,.171,brass)
    badge('notice',center-.122,1.526,.057,.326,.191)
    B(center-.388,2.049,.175,.361,.053,.092,iron)
    // Four rows, a deep sill and a broken upper row behind the neon.
    B(x,.401,-.092,a,.807,.594,wall)
    B(x,.769,-.163,a,.073,.795,brass)
    B(x,1.473,-.615,a,1.372,.082,0x625031)
    stock(x,.837,-.225,a-.084,4,'rx',979)
    for(let j=0;j<5;j++){
       const u=x+(j-2)*.671
       B(u,1.758,-.297,.604,.183,.236,[0xc89643,0x4a8e89,0x6bab9b,0xc0725b,0xd9c48c][j])
       for(let k=0;k<4;k++)print(8+(4*j+k)%8,u+(k-1.5)*.142,1.758,-.172,.128,.167)
    }
    B(x,2.063,-.297,a-.188,.037,.341,bulb)
    P(x,1.457,.094,a,1.357,skin.reflection)
    for(let u of [x-a*.492,x+a*.492])B(u,1.473,.103,.038,1.31,.111,brass)
    for(let j of [1.221,2.659])P(x-a/2+j,1.474,.104,.014,1.317,0xc5c0ad)
    badge('lottery',.493,1.871,.117,.723,.478)
    badge('neon',1.831,1.982,-.037,1.759,.368)
    for(let u of [1.066,2.575])B(u,2.052,-.086,.028,.367,.028,iron)
    k.night?.light(1.831,1.912,.116,0xff3f26,.316,'sign')
    B(-4.262,1.366,.245,.417,.741,.043,0x594637)
    for(let j=0;j<4;j++){
       badge(j===2?'ticket':'notice',-4.272+.042*Math.sin(j),1.151+.159*j,.288+.012*j,.326,.157,.019,0,.115*Math.cos(j*2))
    }
    B(3.993,.971,.277,.371,.557,.108,0x653832)
    badge('notice',3.993,1.084,.338,.282,.159)
    for(let i=0;i<4;i++)P(3.993,.797+.039*i,.336,.272,.011,0xbc9271)
    for(let s of [-1,1]){
       R(4.083+.116*s,.073,.263,4.083+.116*s,.397,.263,.041,returning,7)
       R(4.083+.116*s,.401,.273,4.083+.116*s,.404,.441,.059,brass,8)
    }
    B(.637,.461,-2.441,5.273,.915,.591,0x76523a)
    B(.637,.947,-2.441,5.362,.079,.666,0xc2b996)
    B(-.914,1.133,-2.235,.414,.229,.131,0x242420)
    P(-.914,1.133,-2.157,.339,.136,0x818673)
    for(let j of [-1,0,1]){
       const u=.534+j*1.931
       card(10,u,2.034,-3.337,1.913,2.213)
       B(u,2.868,-2.938,1.833,.063,.149,skin.light)
    }
    if(!k.eco)person(-.598,.019,-2.937,.268,'clerk')
    for(let u of [-hx+.098,hx-.09]){
       B(u,1.356,.238,.057,2.581,.068,returning)
       B(u,.219,.251,.083,.192,.087,iron)
    }
    done()
 }
 // Black steel cellar leaves, folding grip and stops sit just above
 // the finished flags. The short center gap is part of the casting.
 function hatch(x,z,w,d,angle=0){
    G(x,.014,z,angle,()=>{
       const edge=0x504d48,body=0x484644
       B(0,.004,0,w,.012,d,edge)
       for(let s of [-1,1]){
          const u=w*.241*s
          B(u,.013,0,w*.458,.009,d-.068,body)
          B(u,.021,0,w*.429,.008,d-.105,0x5b5652)
          for(let v of [-.381,.384]){
             B(s*w*.45,.033,v*d,.092,.014,.081,edge)
             R(s*w*.471,.041,v*d-.06,s*w*.471,.041,v*d+.057,.019,iron,6)
          }
          B(s*.078,.027,.051,.085,.01,.149,edge)
          B(s*.074,.033,.051,.053,.012,.087,iron)
          B(s*.075,.037,.051,.026,.013,.102,0x8b8375)
          const n=Math.round(w*.447/.139)
          for(let i=0;i<n;i++){
             const t=u+((i+.5)/n-.5)*w*.412
             B(t,.027,0,.012,.003,d-.168,body)
             if(!k.eco)for(let j=0;j<8;j++){
               const h=((j+.5)/8-.5)*(d-.163)
               P(t+.023,.032,h,.015,.054,(i+j)%3?0x746960:0x3f3f39,(i+j)%2?.61:-.61,-H)
             }
          }
       }
    })
 }
 function runner(x,z,w){
    B(x,.019,z,w,.017,.523,0x373430)
    B(x,.029,z,w-.066,.007,.47,0x403d37)
    for(let j=0;j<8;j++)P(x,.034,z+(j-3.5)*.053,w-.124,.026,0x25251f,0,-H)
    shadow(x,.016,z,w*1.376,.836)
 }
 function stonework(key,w,pad){
    const seed=parseInt(key),r=k.rng(2337+seed)
    for(let s of [-1,1])shadow(s*w*.246,.014,.143,w*.67,.754)
    if(key==='77'){
       hatch(2.223,1.148,2.193,1.118)
       runner(-.718,.628,1.23)
       runner(-3.774,.512,.979)
       const x=-1.597,z=2.802
       R(x,.001,z,x,.016,z,.293,0x726854,19)
       R(x,.015,z,x,.021,z,.272,0x35332e,19)
       R(x,.019,z,x,.023,z,.246,0x585249,19)
       for(let i=-2;i<3;i++){
          const v=.384-i*i*.033
          B(x,.026,z+.079*i,v,.007,.034,0x343536)
          B(x+i*.074,.031,z,.017,.006,v,0x645b56)
       }
       B(x,.036,z,.186,.004,.061,0x494742)
       B(x,.039,z,.108,.005,.021,0x92896c)
    }else if(key==='74'){
       hatch(-1.722,1.165,1.487,1.071,.038)
       runner(0,.553,1.417)
    }else if(key==='72'||key==='73'||key==='70')runner(0,.657,1.352)
    else if(key==='75'||key==='79'||key==='76')runner(.037,.493,1.544)
    else if(key==='69')hatch(1.762,1.106,1.684,1.16)
    else if(key==='66'||key==='65')hatch(-1.656,1.02,1.54,1.093,-.021)
    if(k.eco)return
    // Washed-out paper and tiny leaves collect along the hinges and jambs.
    for(let i=0;i<13;i++){
       const x=(r()-.5)*(w-.377),z=.193+(pad-.233)*r()**3
       const paper=i<2
       if(z>.4)continue
       P(x,.0175,z,paper?.133:.065,paper?.072:.034,
         [0xb1a48c,0x7e715e,0xa48e63,0x835a38,0x594639][i%5],PI*r(),-H)
    }
    if(seed%3===1){
       const x=(seed%2?1:-1)*(w*.5-.213)
       B(x,.311,.27,.117,.54,.101,0x62554d)
       B(x,.083,.301,.139,.149,.098,0x4b4a43)
       B(x,.447,.333,.047,.093,.034,0x988572)
       shadow(x,.019,.298,.484,.479)
    }
 }
 // Deep green return panels and the red-rimmed leaf mark read on the
 // same line as the two-storey blade at the corner of the tea company.
 function teaCanopy(w){
    const front=w-.096,green=0x155039
    B(0,3.065,.645,front,.806,1.172,green)
    badge('tea',0,3.073,1.242,front-.029,.782)
    B(0,3.501,.638,front+.039,.061,1.268,0x363d35)
    B(0,2.624,.694,front,.052,1.174,iron)
    for(let s of [-1,1]){
       const x=s*(front*.5-.244)
       badge('top',s*(front*.5+.012),3.076,.697,1.022,.734,s*H)
       pole(x,2.158,.128,x,2.613,1.208,.047,slate)
       B(x*.611,2.58,.902,front*.368,.032,.084,skin.light)
       B(s*(front*.5-.042),3.051,1.234,.037,.797,.047,0x958458)
       B(s*(front*.5-.445),1.75,.195,.322,.826,.041,green)
       badge('card0',s*(front*.5-.445),1.762,.221,.266,.427)
    }
    // Cylindrical jars and bamboo lids on the inner tier behind the window.
    for(let t of [-1,1]){
       B(t*1.496,1.559,-.309,.948,.063,.401,0xcbb179)
       for(let i=0;i<5;i++){
          const v=t*(1.151+.173*i),h=1.844+.038*Math.cos(i)
          R(v,1.595,-.281,v,h,-.281,.068,0x897352,8)
          R(v,h,-.281,v,h+.042,-.281,.071,0xc6ae76,8)
          wrap(i,v,1.724,-.281,.138,.152)
       }
    }
 }
 function stallExtras(key,w){
    if(key==='74'){
       const x=w*.291
       // Secondary rack below the paper awning. The handcart and crates
       // remain in the clearance of the existing pavement display.
       B(x,1.436,.411,1.737,.278,.129,0x6b281e)
       badge('news',x,1.443,.483,1.669,.229)
       for(let s of [-1,1]){
          B(x+s*.819,.933,.42,.047,1.292,.052,0x684335)
          B(x+s*.819,.062,.586,.097,.121,.541,0x282723)
       }
       B(x+.563,.786,1.086,.039,.326,.028,0x604335)
       badge('ticket',x+.563,.918,1.114,.289,.249,.035,-.103,.044)
       for(let j=0;j<4;j++){
          const u=-w*.341+.335*j
          B(u,2.331,.225,.026,.127,.023,amber)
          badge(j<2?'card0':'card1',u,2.123,.235,.258,.277,0,.012,.019*Math.sin(j))
       }
       for(let s of [-1,1]){
          const dx=s*(w*.5-.319)
          B(dx,.421,.316,.381,.854,.28,0x68503c)
          B(dx,.427,.467,.321,.693,.037,0xa09272)
          for(let j of [-1,0,1])P(dx,.454+.218*j,.491,.233,.079,0x76532c)
       }
    }
    if(key==='72'){
       B(0,2.244,.217,1.758,.37,.12,0x382417)
       for(let t of [-1,1]){
          const x=.369*t
          for(let i=0;i<14;i++){
             const pt=j=>[x+.324*Math.cos(PI*j/7),2.243+.138*Math.sin(PI*j/7),.304]
             R(...pt(i),...pt(i+1),.016,amber,5)
          }
          B(.719*t,2.278,.304,.107,.034,.027,amber)
       }
       B(0,2.282,.306,.143,.029,.036,amber)
    }
    if(key==='73'){
       // Footwear boxes and a recessed glazed sale ticket.
       B(w*.33,1.923,.077,.552,.537,.028,crimson)
       badge('ticket',w*.33,1.923,.107,.495,.496)
       shadow(-w*.416,.018,.309,.691,.627)
       for(let i=0;i<4;i++)B(-w*.416,.116+.213*i,.303,.471,.209,.29,[slate,oak,iron,crimson][i],.078*i)
    }
    if(key==='69'){
       for(let i=0;i<7;i++){
          const x=w*((i+.5)/7-.5)*.834
          wire([x,2.583,.901],[x,2.288,.901],.012)
          silk(i%2?7:0,x,2.209,.901,.161,1.081)
       }
    }
 }
 // Street-spanning wire decorations alternate with the lanterns. Keep
 // the central knot and the three linked hoops above the truck envelope.
 function emblems(){
    if(!northSection||k.eco)return
    const porcelain=0xc49b66,bamboo=0x558b74
    for(let [n,v]of [-25.463,-1.56,24.866].entries()){
       const shade=n===1?bamboo:porcelain
       const y=n===1?7.01:6.638
       for(let [h,z]of [[y+.397,v],[y+.541,v+.061]]){
          let last=[-7.413,h+.501,z-.307]
          for(let j=1;j<=10;j++){
             const q=j/10
             const pt=[q*14.971-7.413,h+.501-4*q*(1-q)*.503,z+(q-.5)*.614]
             wire(last,pt,.016);last=pt
          }
       }
       function span(x1,y1,x2,y2,col,a=.029){
          const dx=x2-x1,dy=y2-y1
          B((x1+x2)/2,(y1+y2)/2,0,Math.hypot(dx,dy)+.008,a,a,col,0,0,Math.atan2(dy,dx))
       }
       G(.646,y,v,.035,()=>{
          for(let [x,h,r]of [[0,.329,.392],[-.567,.052,.261],[.567,.052,.261]]){
             for(let j=0;j<16;j++){
                const u=j*PI/8,t=u+PI/8
                span(x+r*Math.cos(u),h+r*Math.sin(u),x+r*Math.cos(t),h+r*Math.sin(t),shade)
             }
             for(let u of [-1,1])span(x-.622*r,h+.622*r*u,x+.622*r,h-.622*r*u,shade,.024)
          }
          span(0,-.025,0,-.378,iron)
          // Woven diamond with eight small bends and a short tassel.
          for(let j=0;j<4;j++){
             const p=j*PI/2
             const xy=(x,z)=>[x*Math.cos(p)-z*Math.sin(p),-.791+x*Math.sin(p)+z*Math.cos(p)]
             for(let [x,z,X,Z]of [[.112,.418,-.454,-.142],[.112,.418,.186,.444],[.186,.444,.256,.401],[.256,.401,.264,.318],[.264,.318,.248,.252]])
               span(...xy(x,z),...xy(X,Z),0xbfb698,.041)
          }
          span(0,-1.204,0,-1.361,0xc34029,.081)
          k.night?.light(0,-.254,0,0xffca83,.249,'lantern')
       })
    }
 }
 function display(key,w,pad){
   const half=w*.5,frame=fronts[key][5],s=0x928a7b,brass=0xb48a53
   const rx=key==='65',mag=key==='74',cafe=key==='70',wong=key==='81',diner=key==='66'||key==='68'
   const trim=key==='77'?0x683939:mag?0x694436:cafe?0x877262:wong?0x908d82:frame
   const back=rx?0x887766:cafe?0x704334:mag?0x644331:0x684631
   const d=3.416
   B(0,-.094,pad*.5,w,.204,pad,skin.flags)
   B(0,-.04,-d*.5,w,.116,d,skin.cafeTile)
   B(0,1.678,-d,w,3.48,.1,back)
   B(0,3.35,-d*.5,w,.216,d,0x594d3e)
   for(let sign of [-1,1]){
     B(sign*(half-.066),1.687,-d/2,.113,3.466,d,back)
     post(sign*(half-.102),1.697,.067,.216,3.515,.223,trim)
     B(sign*(half-.104),.233,.091,.221,.411,.234,slate)
     B(sign*w*.231,3.183,-1.718,.124,.043,2.164,skin.light)
   }
   band(0,3.526,.116,w,.108,.421,slate)
   if(key==='77')return pharmacy(w)
   function pane(x,a,y,h,m=trim,z=.063){
     P(x,y,z,a,h,skin.reflection)
     for(let sign of [-1,1]){
        B(x+sign*a*.5,y,z+.008,.062,h+.062,.128,m)
        B(x,y+sign*h*.5,z+.008,a,.062,.128,m)
     }
   }
   function door(x,a,y=0,z=.043,m=brass){
     const h=2.306-y
     pane(x,y? a-.112:a,y+h/2,h,m,z)
     B(x,y+.119,z+.051,a-.043,.209,.065,m)
     B(x,y+h*.418,z+.035,a,.062,.106,m)
     B(x+a*.396,y+h*.533,z+.118,.043,.349,.061,brass)
     for(let dir of [-1,1])B(x+a*.396,y+h*.533+dir*.154,z+.07,.041,.031,.106,brass)
     if(!y){
       P(x-a*.159,1.719,z+.032,.173,.089,bone)
       P(x-a*.159,1.719,z+.036,.113,.021,iron)
       B(x-a*.32,2.255,z+.045,.381,.077,.114,m)
     }
   }
   // Two half-level shops straddle the central apartment stair at 81.
   // The restaurant is visible through the low serving window. Its stairs
   // remain behind a guard because the sidewalk grade follows city terrain.
   if(wong){
     const edge=.687,a=half-edge-.181,x=edge+a*.5
     for(let j=0;j<8;j++){
       let h=(j+1)*.159,z=-.118-j*.246
       B(0,h*.5,z,1.301,h,.247,0x837d72)
       B(0,h,z+.103,1.308,.037,.069,0xb9b6aa)
     }
     B(0,1.794,-2.067,1.399,3.328,.089,0x292420)
     door(0,1.064,1.28,-1.991,iron)
     B(0,2.828,-1.985,1.16,1.13,.034,0x1c1716)
     B(0,3.219,-.927,.41,.071,.596,skin.light)
     B(0,2.799,-1.938,.899,.782,.033,0x4a4640)
     for(let j of [-1,0,1])P(0,2.761+j*.186,-1.918,.688,.034,0xb0a285)
     plate(0,3.092,.126,81)
     for(let sign of [-1,1]){
       B(sign*.677,1.691,-1.227,.107,3.436,2.665,s)
       pole(sign*.594,.881,.089,sign*.594,2.165,-1.939,.043,brass)
     }
     B(0,3.171,-.079,1.297,.661,.459,0xbeb39e)
     B(-x,3.093,.066,a,.731,.234,0x225253)
     card('beauty',-x,3.091,.191,a-.09,.638)
     B(-x,.833,-.141,a,1.67,.291,0x60201b)
     pane(-x,a,2.228,1.087,s)
     stock(-x,1.721,-.269,a-.125,4,'rx',882)
     for(let j of [-1,1]){
       B(-x+j*a*.312,1.064,.045,.054,1.281,.062,brass)
       P(-x+j*a*.312,.985,.098,.359,.58,0x282125)
     }
     B(-x,1.204,-.205,a,.917,.273,0x201e1a)
     print(30,-x,1.366,.071,.482,.453)
     B(x,1.396,.076,a+.051,.426,.224,0xe2b446)
     card('81',x,1.395,.198,a-.021,.405)
     pane(x,a,2.54,1.848,s)
     B(x,1.693,-.65,a,.156,1.15,0x91775f)
     B(x,2.628,-1.375,a,1.967,.102,0x413137)
     for(let j of [-1,1]){
       let u=x+j*.489
       B(u,1.97,-.529,.367,.588,.199,iron)
       clothes(u,2.746,-.396,1.283,j===1?0x272932:0xb63229)
       k.add(skin.head??=new T.IcosahedronGeometry(.141,1),0xdab591,fruitPose.makeTranslation(u,3.213,-.373))
       B(u,2.332,-.442,.445,.356,.183,j===1?0x272932:0xb63229)
     }
     pane(x,a,.622,1.114,s)
     B(x,.021,-.224,a,.192,.453,0x817163)
     B(x,.984,-.245,a,.026,.158,skin.light)
     B(x,.596,-.769,a,1.165,.193,0x573423)
     for(let j=-2;j<=2;j++)duck(x+j*.326+.296,.638,-.368)
     ticket('m1',x-.931,.713,.109,.508,.738)
     for(let j=0;j<13;j++)B(edge+.057+j*(a-.114)/12,.424,.307,.03,.835,.03,s)
     B(x,.856,.306,a,.051,.058,s)
     stall(key,w)
     return
   }
   const signH=mag?.671:key==='70'?.937:.816,y0=3.514-signH
   B(0,y0+signH/2,.055,w,signH,.361,trim)
   if(mag){
     // Continuous faded canvas hood spanning the two businesses.
     const slope=.41,z=1.433,dy=(z-.229)*Math.tan(slope),low=y0+.191-dy
     B(0,y0+.191-dy*.5,(z+.229)/2,w-.092,.067,(z-.229)/Math.cos(slope),skin.hood,0,slope)
     B(0,low-.091,z,w-.096,.237,.074,0x7e231d)
     P(0,low-.186,z+.041,w-.105,.019,brass)
     for(let sign of [-1,1]){
       card(sign===-1?key:'news',w*sign*.247,3.189,.247,w*.479,.576)
       ticket(74,sign*(half-.323),low-.081,z+.045,.288,.16)
       pole(sign*(half-.17),2.04,.096,sign*(half-.17),low,z,.046,slate)
     }
     for(let j=0;j<=8;j++)B((j-4)*(w-.11)/8,y0+.144-dy*.5,(z+.229)/2,.021,.034,(z-.229)/Math.cos(slope),0x604131,0,slope)
   }else card(key,0,y0+signH/2,.243,w-.159,signH-.066)
   if(cafe||rx||key==='72'){
      B(0,y0-.053,.311,w-.133,.102,.592,s)
      for(let i of [-1,1])B(i*w*.249,y0-.101,.377,w*.408,.039,.129,skin.light)
   }
   const E=.681,a=half-E-.177,x=E+a*.5
   door(0,1.259,0,.036,rx?brass:s)
   B(0,(2.328+y0)*.5,.041,1.358,y0-2.328,.197,trim)
   plate(0,2.335+(y0-2.328)/2,.117,Number(key))
   for(let dir of [-1,1]){
     const u=x*dir
     B(dir*E,1.252,.005,.137,2.513,.285,trim)

     if(cafe&&dir>0){
       const v=u-.684
       B(u,1.241,-.123,a,2.69,.288,0xa5917f)
       B(v,1.098,.057,1.079,2.169,.103,0x322420)
       B(v,1.267,.124,.897,1.434,.057,0x1e1a1a)
       B(v,.371,.126,.894,.468,.061,0x453129)
       B(u+.569,1.672,.093,.797,.797,.167,0x614331,0,0,PI/4)
       P(u+.569,1.672,.186,.62,.62,0x1f2826,0,0,PI/4)
       print(25,u+.426,.719,.156,.319,.289)
       continue
     }
     let base=rx?.863:diner?.63:.413
     B(u,base/2,.029,a,base,.263,trim)
     B(u,base,.047,a,.055,.401,rx?brass:s)
     pane(u,a,(base+y0)*.5,y0-base-.022,rx?brass:s,.031)
     if(!rx)B(u,2.221,.063,a,.04,.072,trim)
     if(rx||mag||key==='73'||key==='72'){
       B(u,1.467,-.742,a,2.507,.091,rx?0xd1c8ad:mag?0x583323:0xa18968)
       B(u,base*.5,-.333,a,base,.66,trim)
       B(u,y0-.103,-.221,a-.131,.049,.205,skin.light)
     }
     if(rx){
       stock(u,base+.094,-.239,a-.125,5,'rx',dir+parseInt(key))
       B(u,2.232,-.311,a,.172,.23,brass)
       P(u,2.229,-.19,a-.144,.084,skin.light)
       for(let j=0;j<2;j++)B(u+(j-.5)*.233,.413,.286,.124,.137,.312,slate)
     }else if(mag){
       stock(u,.553,-.38,a-.18,5,dir===1?'news':'tea',dir+392)
       if(dir<0){
         const railY=y0+.191-(.446-.229)*Math.tan(.41)-.05
         B(u,railY,.446,2.53,.037,.039,slate)
         for(let j=-2;j<=2;j++){
           const v=u+j*.523,Y=2.141+.049*Math.sin(j*3.73),radius=j===0?.222:.183
           wire([v,railY,.446],[v,Y+.774*radius,.446],.01)
           lamp(v,Y,.446,radius,j===1||j===-2?0xdc4627:crimson)
         }
       }
     }else if(key==='72'){
       for(let j=0;j<3;j++){
         let y=.592+j*.514
         B(u,y,-.33,a-.11,.062,.544,brass)
         card('rim'+((j+(dir>0?1:0))%2),u,y+.227,-.261,a*.825,.341)
         P(u,y-.016,-.051,a-.271,.021,skin.light)
       }
       if(dir>0)print(29,u,2.004,.091,.297,.293)
     }else if(key==='73'){
       for(let j=0;j<4;j++){
         let y=.601+j*.409
         B(u,y,-.338,a-.119,.057,.477,oak)
         for(let i=-1;i<=1;i++){
           let v=u+i*a*.305,m=[red,iron,bone,oak,slate][(i+1+j+(dir>0?1:0))%5]
           B(v,y+.062,-.269,.386,.052,.169,bone)
           B(v,y+.116,-.269,.372,.084,.156,m)
           B(v-.093,y+.172,-.269,.184,.118,.158,m,0,0,-.163)
           P(v-.053,y+.155,-.181,.122,.019,amber)
         }
       }
     }else if(cafe){
       B(u,.611,-.406,a-.097,1.071,.68,0x703529)
       B(u,1.039,-.424,a,.109,.797,s)
       pastries(u,1.136,-.383,a-.206)
       pastries(u,1.456,-.383,a-.206)
       for(let j=-1;j<=1;j++)print(25+j,u+j*.61,1.746,.087,.374,.444)
       B(u,2.174,-.134,a,.357,.088,jade)
       card('70',u,2.164,-.083,a-.155,.296)
     }else if(diner){
       B(u,1.329,-1.697,a-.323,1.323,.193,0x753927)
       card(key==='66'?20:23,u,1.323,-1.591,a-.392,1.213)
       B(u,.833,-.874,a*.628,.09,.694,0xe7cd9e)
       B(u,.444,-.854,a*.519,.747,.274,oak)
       lamp(u,2.043,-.7,.251,key==='66'?0xe59f21:crimson)
       B(u,2.686,-.7,.03,1.161,.02,iron)
       if(dir===1)ticket('m'+(key==='66'?0:5),u,1.492,.099,.51,.669)
     }
   }
   B(0,.629,-2.538,w-.489,1.237,.694,rx?0x6d5139:0x854938)
   B(0,1.279,-2.538,w-.27,.066,.826,s)
   B(0,1.493,-2.313,.472,.299,.101,slate,0,.165)
   P(0,1.493,-2.245,.437,.243,0x171914,0,.165)
   if(rx||mag){
     for(let j of [-1,1])card(rx?10:8,j*.821,1.849,-3.278,1.637,1.556)
   }else ticket(cafe?'m3':diner?'m0':'plaque0',0,2.29,-3.286,.929,.844)
   if(skin.signs[key+'B'])blade(key,w)
   if(stallKeys.has(key))stall(key,w)
 }
 function blade(key,w){
   const design=projections[key]
   const [anchor,y,width,h,tip]=design||[.409,4.956,.836,2.258,2.107]
   const x=w*anchor,z=tip-width/2,reach=tip-width,metal=key==='77'||key==='70'?0x786653:slate
   const edge=key==='75'?0x255d41:key==='74'||key==='69'||key==='67'?0xa13c31:metal
   const gauge=design?.136:.106
   B(x,y,z,2*gauge,h,width,edge)
   for(let s of [-1,1]){
      const y0=y+s*h*.362
      B(x,y0,reach*.5,.061,.077,reach+.173,iron)
      card(key+'B',x+s*(gauge+.009),y,z,width-.066,h-.063,s*H)
      if(!design||k.eco)continue
      B(x,y0,.118,.157,.296,.26,metal)
      B(x,y+s*(h*.5-.045),z,2*gauge+.077,.096,width+.051,metal)
      B(x+s*(gauge-.01),y,tip+.011,.043,h-.074,.043,0x9c927d)
   }
   if(design){
      pole(x,y+h*.36,.122,x,y+h*.143,reach-.017,.036,iron,northSection?15:63)
      B(x,y,tip+.012,gauge*1.16,h-.179,.026,metal)
      if(!k.eco)for(let j of [-1,0,1])B(x,y+j*h*.326,tip+.03,.062,.079,.018,0x938a76)
   }
   k.night?.light(x,y-.513,tip+.044,key==='75'?0xaef6c3:key==='77'?0xffe7c2:key==='74'?0xff6842:0xffb253,.62,'sign')
 }
 function bigWong(w,pad){
   const {art,shade,light,pane,metal,bulb,person,sign,surface,done}=cooking(k),p=counters['67']
   const dark=0x2d2120,stain=0x633426,cream=0xf4deae,red=0xa92517,
     yellow=0xd6952b,cherry=0x812719,steel=0x877a6b,black=0x26211f,white=0xfaf1de
   const L=p.left,U=p.right,X=(L+U)/2,W=U-L,d=p.depth
   function facade(){
     // Restaurant and residential entrances share a low brick front,
     // but the yellow fascia stops short of the tenement stair.
     B(0,-.094,pad/2,w,.205,pad,skin.flags)
     const reveal=0x231d1b,gilt=0xa58656,nickel=0xb4a897
     B(-.57,3.072,.144,w-1.158,1.032,.332,reveal)
     sign('wong',-.561,3.073,.322,w-1.207,.964,0,true)
     band(-.563,3.587,.159,w-1.111,.084,.429,0x514033)
     band(-.563,2.551,.187,w-1.117,.069,.443,reveal)
     for(const s of [-1,1]){
       band(-.57,3.072+s*.496,.324,w-1.127,.028,.042,gilt)
       post(-.57+s*(w-1.158)/2,3.071,.315,.036,1.034,.079,0x6a4931)
     }
     for(let x of [-2.726,-.688,1.446]){
       pole(x,3.55,.067,x,3.785,.64,.029,iron,15)
       B(x,3.732,.62,.242,.073,.149,iron,0,.196)
       B(x,3.691,.619,.214,.032,.12,bulb,0,.196)
       if(!k.eco)for(let s of [-1,1]){
         const u=x+s*.858
         P(u,3.512,.333,.015,.015,gilt)
         P(u,2.612,.333,.015,.015,gilt)
       }
     }
     // Preserve the bond around the narrow jambs. The old texture
     // squeezed twenty courses into each lintel and another twenty below.
     function courses(a,b,y,h){
       const rows=Math.ceil(h/1.438),columns=Math.ceil((b-a)/2.153)
       const U=(b-a)/columns,V=h/rows
       B((a+b)/2,y,.059,b-a,h,.17,0x592c23)
       for(let j=0;j<columns;j++)for(let i=0;i<rows;i++)
         sign('wbrick',a+(j+.5)*U,y-h/2+(i+.5)*V,.155,U,V,0,false,0,U/2.153,V/1.438)
     }
     courses(-3.443,.694,.448,.883)
     courses(-3.443,.694,2.285,.48)
     courses(-3.441,-3.101,1.465,1.164)
     courses(.438,.694,1.465,1.164)
     courses(2.061,2.234,1.258,2.517)
     band(-1.366,.092,.183,4.162,.151,.094,0x342e29)
     band(-1.376,.19,.165,4.131,.046,.061,0x936b59)
     // Pavement-side rear entry. Transom, fluted grille, returned trim,
     // call panel and paired arms beneath the two fixture boxes.
     B(2.82,1.711,.019,1.268,3.492,.236,0x402920)
     B(2.792,1.386,.159,1.131,2.681,.17,0x262527)
     P(2.786,1.693,.251,.848,1.468,0x3f423b)
     P(2.786,1.696,.263,.841,1.451,skin.reflection)
     for(let h of [.211,.958,2.433,2.584,3.036]){
       band(2.792,h,.277,1.071,.058,.063,0x503a27)
       P(2.792,h+.016,.312,1.016,.009,gilt)
     }
     for(let j=-4;j<=4;j++){
       const x=2.788+j*.092
       post(x,1.694,.298,.019,1.447,.027,iron)
       if(j%2===0)P(x,1.761,.315,.045,.05,gilt)
     }
     for(let s of [-1,1])post(2.792+s*.467,1.386,.248,.092,2.531,.086,0x574536)
     raised(2.793,.587,.255,.864,.65,.078,0x423326)
     raised(2.793,.589,.296,.781,.551,.042,0x4c4035)
     B(2.452,1.107,.332,.047,.355,.058,gilt)
     raised(2.215,1.254,.202,.117,.452,.144,metal)
     for(let i=0;i<6;i++)P(2.219,1.107+i*.061,.279,.064,.027,iron)
     B(2.792,.058,.291,1.237,.148,.484,0x807369)
     plate(2.782,2.802,.135,67)
     for(let x of [.722,2.042]){
        B(x,1.292,.113,.085,2.568,.19,reveal)
        post(x,1.29,.218,.038,2.505,.035,nickel)
     }
     B(1.387,2.402,.115,1.311,.321,.239,dark)
     plate(1.39,2.396,.224,67)
     B(1.382,.021,.061,1.288,.04,.386,0x645647)
     runner(1.387,.545,1.206)
     for(let s of [-1,1]){
       G(1.387+s*.623,0,.114,s*1.493,()=>{
         for(let x of [0,.674])B(x*s,1.13,0,.063,2.225,.068,nickel)
         for(let y of [.164,1.031,2.211])B(s*.339,y,.009,.661,y<.5?.251:.06,.088,0x827363)
         pane(s*.338,1.236,.036,.61,1.903)
         B(s*.552,1.158,.108,.047,.417,.068,metal)
         if(s===1)ticket('plaque1',s*.327,1.623,.053,.416,.212)
       })
     }
     for(let x of [-3.094,-2.393,-.365,.453]){
       B(x,1.457,.167,.066,1.171,.162,black)
       post(x-.019,1.461,.248,.016,1.115,.017,0x775f4e)
     }
     for(let y of [.898,2.025]){
       band(-1.319,y,.174,3.625,.077,.166,dark)
       band(-1.318,y+.028,.254,3.581,.019,.024,steel)
     }
     // A narrow land of glass deliberately shows beyond the placards.
     P(-1.318,1.463,.194,3.563,1.082,skin.reflection)
     band(-1.324,.839,.187,3.707,.066,.284,0x968775)
     band(-1.324,.797,.261,3.727,.028,.162,0x62594c)
     sign('roast',.041,1.731,.226,.574,.464)
     card('noodleArt',.039,1.227,.223,.545,.403)
     for(let t of [-1,1])P(.04+t*.231,1.956,.232,.037,.061,0xf0d9a4,0,0,t*.277)
     B(-2.704,2.305,.209,.629,.348,.213,0x70736c)
     art('grille',-2.756,2.306,.323,.467,.291)
     for(let i=0;i<6;i++)P(-2.46,2.211+i*.036,.324,.056,.017,0x464e4b)
     band(-2.696,2.106,.213,.756,.043,.289,metal)
     raised(-1.926,2.274,.196,.694,.292,.13,reveal)
     card('cashPoint',-1.926,2.274,.271,.648,.262)
     raised(-.692,2.269,.177,1.103,.213,.134,0x432015)
     card('glazed',-.692,2.269,.253,1.044,.201)
     card('orderDesk',.586,1.612,.193,.197,.334)
     for(let i=0;i<2;i++)pole(-2.463+i*.14,2.443,.172,-2.369+i*.161,2.539,.185,.018,iron,15)
     // Recessed cellar grate, stone cheeks and glazed picture menus.
     // Both stands stay within the existing cellar exclusion footprint.
     B(-2.196,.049,.534,1.588,.094,.846,dark)
     B(-2.19,.441,.925,1.631,.086,.053,iron)
     for(let s of [-1,1]){
        B(-2.19+s*.792,.368,.539,.157,.74,.916,limestone)
        B(-2.19+s*.792,.764,.539,.193,.061,.94,bone)
        B(-2.19+s*.792,.429,.552,.163,.008,.901,oak)
     }
     for(let j=0;j<12;j++)cutBox(-2.872+j*.123,.262,.927,.025,.446,.031,iron,51)
     shade(-2.193,.641,2.121,1.358,.034)
     G(-2.694,.776,.485,.152,()=>{
        B(0,.551,0,.675,1.116,.046,0x34241a)
        card('streetMenu',0,.603,.029,.626,.879)
        card('orderDesk',0,.089,.033,.615,.119)
        for(const t of [-1,1])post(t*.337,.541,.019,.014,1.073,.027,nickel)
        band(0,1.111,.019,.691,.037,.083,0x5b4634)
     })
     G(-1.776,0,.946,-.042,()=>{
        for(const s of [-1,1]){
          cutBox(s*.331,.596,-.127,.035,1.147,.036,nickel,51,0,.19)
          B(s*.324,.423,.019,.038,.815,.043,0x785141)
        }
        B(0,.785,0,.688,.819,.057,0x60180e)
        sign('plate',0,.785,.038,.627,.779)
        B(0,.259,.019,.674,.217,.047,0xead9aa)
        card('glazed',0,.26,.049,.631,.192)
        band(0,1.198,.015,.704,.034,.069,0x5f2a1c)
     })
     shade(-1.758,.994,1.23,.371,.019)
     if(skin.signs['67B'])blade('67',w)
   }
   function diningRoom(){
     B(X,-.044,-d/2,W,.128,d,0x8e492f)
     surface('clay',X,-d/2,.024,W,d,3,8)
     B(X,3.117,-d/2,W,.123,d,0x9c927e)
     surface('ceiling',X,-d/2,3.041,W,d,3,8,true)
     B(X,3.253,-.138,W,.631,.213,stain)
     B(2.432,1.596,-.692,.651,3.211,1.407,0x704532)
     for(let s of [-1,1]){
       const x=s===-1?L:U
       B(x+s*.05,1.544,-d/2,.116,3.126,d,0xa2704a)
       B(x-.039*s,.471,-d/2,.068,.889,d,0x845437)
       B(x-.089*s,.941,-d/2,.084,.062,d,0x73402c)
       B(x-.051*s,.101,-d/2,.092,.163,d,dark)
       B(x-s*.042,3.001,-d/2,.091,.199,d,stain)
       for(let j=0;j<7;j++){
         const v=-d*(j+.5)/7
         sign('lobby',x-s*.016,1.917,v,d/7,2.006,-s*D)
         for(let u of [-1.14,-.777,-.391,0,.383,.771,1.155])cutBox(x-.074*s,.486,v+u,.014,.806,.017,0x4d291e,s<0?49:50)
         if(j>1&&j<6){
            const width=j%2?.446:.783,y=j%2?1.843:1.668
            B(x-s*.062,y,v,.091,width*1.25,width,0x593025)
            if(j%2)art('print'+(j+s)%4,x-s*.124,y,v,width-.038,width*1.23-.036,-s*D)
            else sign('plate',x-s*.119,y,v,width-.042,width*1.216,-s*D)
         }
       }
     }
     B(X,1.565,-d,W+.053,3.163,.126,0x945437)
     B(-1.316,1.56,-17.591,3.205,2.984,.211,0x8f5e3b)
     for(let i=0;i<22;i++)cutBox(-2.799+i*.141,1.419,-17.469,.012,2.564,.022,0x5b331e,19)
     sign('calligraphy',-1.358,2.358,-17.444,2.067,.64)
     B(.836,1.189,-17.53,1.311,2.401,.252,stain)
     B(.843,1.16,-17.381,1.173,2.265,.073,0x242320)
     art('bottles',.826,1.297,-17.332,1.08,1.813)
     sign('plate',2.056,1.564,-17.593,.818,1.107)
     for(let z of [-4.617,-11.592]){
       B(X,2.915,z,W,.275,.238,oak)
       B(X,2.76,z,W,.064,.243,0x652f1d)
     }
     for(let j=0;j<7;j++){
       const z=-1.24-2.352*j
       for(let i of [-1,0,1]){
         const x=X+i*1.774
         if(i===0&&j%3===1){
           art('grille',x,3.022,z,.561,.454,0,false,D)
           continue
         }
         R(x,3.029,z,x,2.993,z,.116,0x84613e)
         R(x,3.005,z,x,2.979,z,.082,bulb)
         light(x,2.974,z,.646,.648,0,D)
         light(x,2.968,z,.426,.416)
       }
     }
   }
   function barbecues(){
     // Hand-cut figures for the roast counter. The rings run from the
     // bottom toward the hook. Darkened folds, clean fat edges and a
     // narrow glaze catch the warm tube reflected in each irregular cut.
     const pos=[],rgb=[],idx=[],tint=new T.Color(),tau=PI*2
     const toasted=0x9b3210,mahogany=0x732014,copper=0xb54b13
     function cut(x,y,z,path,color,seed,n=8){
        let start=pos.length/3
        for(let j=0;j<path.length;j++){
           const [h,w,d,u=0,v=0,power=1,skin=color]=path[j]
           tint.setHex(skin)
           for(let i=0;i<n;i++){
              const a=i*tau/n,f=Math.cos(a),l=Math.sin(a)
              const ripple=Math.sin(i*41.17+j*3.257+seed)*.057
              const g=.47*f-.883*l+.078*Math.sin(1.711*j+seed)
              const shine=g>.674?.586*Math.pow((g-.67)*2.39,3.4):0
              const b=power*(1.129+.41*f+ripple*2)
              pos.push(x+u+w*l*(1+ripple),y+h,z+v+d*f*(1-ripple))
              rgb.push(tint.r*b+shine*.69,tint.g*b+shine*.371,tint.b*b+shine*.142)
              if(!j)continue
              const k=start+i,q=start+(i+1)%n
              idx.push(k-n,q-n,k,q-n,q,k)
           }
           start+=n
        }
     }
     function bird(x,z,i){
       const c=[toasted,copper,mahogany,copper][i%4],bulky=i%3===1
       const h=1.356+.029*Math.sin(i*7.6)-(bulky?.028:0),w=bulky?.143:.127
       const s=i%2?1:-1,S=.087*s
       cut(x,h,z,[
         [-.047,.008,.011,.014,-.012,.57],[-.009,w*.626,.078,.004,-.02,.843],
         [.071,w,.101,0,.011,1.24],[.167,w*.919,.117,.01*s,.013,1.08],
         [.252,w*.941,.122,.021*s,.003,1.115],[.302,w*.861,.093,.029*s,-.016,1.021],
         [.355,w*.581,.059,.034*s,-.032,.879],[.389,w*.314,.046,.039*s,-.041,.776],
         [.402,.006,.013,.04*s,-.041,.622]],c,i,10)
       // Folded wings and the tensed legs on either side of the breast.
       for(let t of [-1,1]){
         cut(x+t*w*.76,h,z+.043,[
           [-.002,.009,.006,.023*t,.007,.575],[.051,.028,.029,.024*t,.012,.875],
           [.148,.041,.043,-.01*t,.017,.92],[.208,.053,.047,-.019*t,.033,.878],
           [.272,.036,.041,-.003*t,.024,1.12],[.3,.009,.009,-.012*t,.01,.486]],c,i+t,5)
         cut(x+t*.057,h,z-.023,[[-.136,.006,.008,.04*t,.063,.538],[-.103,.025,.021,.046*t,.045,.83],
           [-.036,.029,.035,.037*t,0,.889],[.051,.047,.043,.011*t,-.009,.617],
           [.102,.026,.032,.005*t,-.004,.51]],toasted,i-t,5)
       }
       cut(x,h,z,[[.316,.053,.05,.041*s,-.047,.887],[.393,.045,.051,.049*s,-.04,.784],
         [.451,.037,.042,S,-.051,1.21],[.518,.032,.043,S*.95,-.028,.831],
         [.535,.026,.028,S*.79,-.002,.532],[.546,.006,.016,S*.78,.006,.67]],mahogany,i,7)
       return [x+S*.8,h+.519,z]
     }
     function pork(x,z,i){
        const length=.451+.11*Math.sin(4.56*i)
        const profile=[]
        for(let j=0;j<=8;j++){
           const u=j/8,a=Math.sin(j*1.3+i*7.81),w=.061+.014*a
           const l=j===0?.099:j===8?.326:1
           profile.push([u*length,w*l,w*.746*l,.023*a,.019*Math.cos(j*.87+i),
             j===0||j===8?.46:1.175+.193*a,j%3?0xa0210c:0x8b1d0c])
        }
        cut(x,1.941-length,z,profile,0x991506,i,7)
        return [x+.013,1.921,z+.009]
     }
     R(-3.038,1.989,-.281,.202,1.989,-.281,.017,metal)
     R(-3.026,2.007,-.071,.259,2.007,-.071,.012,metal,6)
     const hook=([x,y,z])=>{
       pole(x-.022,1.989,-.28,x,1.966,-.255,.01,metal,15)
       pole(x,1.966,-.255,x,y-.017,z,.009,metal,15)
       pole(x,y-.015,z,x+.027,y+.004,z+.023,.009,metal,15)
     }
     for(let i=0;i<9;i++){
       const x=-2.868+i*.317,z=-.312+.058*Math.sin(i*4.013)
       if(i===2||i===5||i===6){
          for(const s of [-1,1])hook(pork(x+s*.073,z+.047*s,2*i+s))
       }else hook(bird(x,z,i))
     }
     // Folded rims of the steam trays. Cut faces of the char siu and
     // five-spice pork are set at changing angles on the metal inserts.
     for(let j=0;j<6;j++){
        const x=-2.783+j*.491,z=-.175
        cutBox(x,1.104,z,.474,.044,.424,0x625c50,51)
        P(x,1.129,z,.473,.419,0x37332c,0,-H)
        for(let s of [-1,1]){
          band(x,1.145,z+s*.205,.469,.041,.014,metal)
          cutBox(x+s*.226,1.144,z,.014,.041,.417,metal,7)
        }
        G(x,1.128,z,.203*Math.sin(j*2),()=>{
          for(let i=0;i<5;i++){
            const t=(i-2)*.075,a=.263+.15*Math.cos(i+2*j)
            const h=.063+.012*Math.sin(i*.887+j)
            cutBox(t,h/2,0,.076,h,.238,j%3===1?0x6b2716:0x9b431c,55,.019,0,-a)
            P(t+.007,.033,.122,.061,.037,j%3===1?0xe0aa6b:0xb56835,0,0,-a)
            if(!k.eco)P(t+.011,h+.003,-.008,.018,.169,0xcd8140,0,-H)
          }
        })
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     g.setIndex(idx);k.add(g,k.pigments);g.dispose()
   }
   function roasts(){
     // Stainless cook line. The dishes can be seen from the sidewalk
     // and through the small glazed partition beside the order counter.
     B(-1.44,.512,-.327,3.278,1.008,.903,0x8e8b7e)
     B(-1.414,1.038,-.338,3.392,.089,.948,metal)
     B(-1.449,2.534,-.403,3.359,.85,1.039,cherry)
     B(-1.44,2.124,-.346,3.269,.112,.861,metal)
     B(-1.423,2.053,-.204,3.132,.039,.168,bulb)
     for(let i=0;i<3;i++)light(-2.446+i*1.029,1.941,-.114,1.494,1.061)
     band(-1.42,1.045,.116,3.258,.052,.066,0x574f45)
     band(-1.432,1.074,.139,3.266,.014,.054,metal)
     for(let i=-3;i<4;i++){
       const x=-1.453+.452*i
       cutBox(x,1.964,-.701,.416,.035,.41,steel,28,0,-.283)
       B(x,1.866,-.721,.039,.143,.037,metal)
     }
     cutBox(-1.368,1.915,-.731,3.142,.052,.066,metal,60)
     barbecues()
     for(let x of [-2.939,-2.28,-.772]){
       B(x,.548,-2.617,.628,1.066,.655,steel)
       B(x,1.083,-2.616,.637,.062,.654,metal)
       R(x,1.106,-2.673,x,1.452,-2.673,.239,0x413730,10)
       R(x,1.37,-2.673,x,1.401,-2.673,.249,metal,10)
     }
     B(-1.485,.492,-3.375,3.221,.981,.642,red)
     B(-1.49,.12,-3.717,3.169,.167,.067,dark)
     for(let j=0;j<9;j++)B(-2.81+.331*j,.519,-3.71,.021,.629,.037,0x6e1f17)
     B(-1.486,1.027,-3.377,3.283,.099,.733,0xd1c19c)
     B(.006,.461,-1.943,.381,.918,2.694,0x818073)
     B(-.071,.972,-1.966,.559,.115,2.783,steel)
     B(-.789,2.647,-1.928,1.978,.625,2.957,red)
     B(.163,2.27,-1.943,.123,.136,2.801,0x6d1b14)
     B(.207,1.641,-.806,.122,1.308,.113,red)
     pane(.185,1.595,-.414,.679,1.128,D)
     B(.191,1.456,-2.833,.083,.873,.097,red)
     for(let v of [-3.604,-3.162,-2.804,-2.23,-1.532]){
       if(v< -3.4)continue
       B(-.144,1.093,v,.43,.128,.253,white)
       for(let j=0;j<3;j++)B(-.099,1.188+j*.065,v,.402,.063,.24,0xede1bf)
     }
     B(-.082,1.332,-2.101,.197,.358,.384,black,0,0,.174)
     sign('roast',.068,1.364,-2.092,.353,.289,D,true)
     sign('calligraphy',.213,2.581,-1.753,1.511,.427,D)
     sign('redSlip',.211,2.545,-2.904,.608,.181,D)
     const v=-3.944
     B(-2.566,1.21,v,1.091,2.39,.751,red)
     art('bottles',-2.569,1.194,v-.402,.971,1.807,PI)
     art('bottles',-1.996,1.194,v,.677,1.872,D)
     for(let j=0;j<5;j++)B(-2.562,.479+j*.348,v-.409,.942,.034,.061,metal)
     sign('beverage',-2.554,2.238,v-.398,.997,.218,PI,true)
     sign('beverage',-1.991,2.241,v,.637,.209,D,true)
     pane(-1.96,1.121,v,.621,1.811,D)
     pane(-2.546,1.117,v-.459,.957,1.831,PI)
     light(-1.953,1.898,v,.815,1.052,D)
     shade(-1.568,-3.744,4.602,2.364,.029)
     person(-.706,.023,-1.617,D+.331,'clerk')
     person(-1.437,.023,-2.211,PI-.302,'view')
     person(-.938,.023,-4.171,-.233,'browse')
   }
   // One continuous thrown profile instead of closed cylinders on
   // top of closed cylinders. Cups and bowls share the same setting
   // geometry across the room, including a recessed tea or soup surface.
   const wheel=(profile,n)=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
   const china=wheel([[.069,0],[.131,.012],[.126,.027],[.059,.019],
      [.058,.036],[.091,.066],[.104,.102],[.095,.108]],8)
   const cupShape=wheel([[.034,0],[.044,.071],[.037,.077]],7)
   const soup=new T.CircleGeometry(.098,8).rotateX(-H),tea=new T.CircleGeometry(.039,7).rotateX(-H)
   const soy=wheel([[.036,0],[.04,.111],[.027,.139]],7)
   const bottle=wheel([[.036,0],[.039,.111],[.019,.143],[.001,.143]],7)
   function bentwood(x,v,s,taken){
     G(x,0,v,s===1?PI:0,()=>{
       R(0,.436,0,0,.487,0,.216,dark,9)
       for(let i of [-1,1]){
         for(let j of [-1,1])pole(.139*i,.453,.129*j,.171*i,.031,.159*j,.028,black,15)
         pole(.151*i,.428,-.143,.202*i,.852,-.226,.023,black,15)
       }
       for(let i=0;i<6;i++){
         const point=t=>[.202*Math.cos(t),.853+.169*Math.sin(t),-.226-.036*Math.sin(t)]
         pole(...point(i*PI/6),...point((i+1)*PI/6),.028,black,15)
       }
       for(let i of [-1,0,1])pole(i*.078,.451,-.154,i*.121,1.021-Math.abs(i)*.041,-.239,.013,dark,15)
       if(taken)person(0,.023,.012,s*.066,'diner',.469)
     })
   }
   function dining(j){
     for(let s of [-1,1]){
       const x=X+s*1.711,v=-6.008-j*2.008+(s===1?.096:0)
       shade(x,v,2.339,2.606,.028)
       B(x,.745,v,1.372,.073,.916,stain)
       B(x,.793,v,1.411,.039,.947,j%3===0?0x47392d:0xe8dbb8)
       for(let a of [-1,1]){
         for(let b of [-1,1]){
           const u=x+.527*a,z=v+.328*b
           pole(u,.045,z,u,.725,z,.052,black,15)
         }
         bentwood(x-s*.154,v+.684*a,a,(j*7+s*3+a*17+49)%4<=1&&j!==3)
         if(j%2===0) bentwood(x+s*.395,v+.682*a,a,j===2&&a===1)
         const u=x-s*.215,z=v+.271*a
         k.add(china,white,fruitPose.makeTranslation(u,.812,z))
         k.add(soup,(j+a)%3===1?0xedddae:0x8d4519,fruitPose.makeTranslation(u,.917,z))
         for(let b of [-1,1])pole(u+.136*s,.819,z+.094+b*.008,u+.174*s,.822,z-.114+b*.006,.009,stain)
         const cup=x-.493*s
         k.add(cupShape,white,fruitPose.makeTranslation(cup,.812,z))
         k.add(tea,0x72462d,fruitPose.makeTranslation(cup,.887,z))
       }
       const u=x+s*.467
       k.add(soy,0x311c14,fruitPose.makeTranslation(u,.812,v))
       R(u,.941,v,u,.997,v,.029,red,7)
       k.add(bottle,0xe5b248,fruitPose.makeTranslation(u-s*.107,.812,v))
       B(u,.892,v+.162,.14,.154,.092,white)
       B(u,.973,v+.161,.102,.063,.011,0xf4eae0,.017,.036)
       G(x+.073*s,0,v+.02,-s*D,()=>{
         B(0,.924,0,.189,.227,.068,red)
         sign(j%2?'roast':'plate',0,.921,.043,.179,.211)
       })
     }
   }
   phase(k,[facade,diningRoom,roasts,...Array.from({length:5},(_,j)=>()=>dining(j)),done])
 }
 function mei(w,pad){
   const {art,shade,light,pane,metal,bulb,person,sign,surface,tileRoom,done}=cooking(k)
   const {left:L,right:U,depth:d}=counters['41'],W=U-L,X=(U+L)/2
   const pale=0xded8c8,chestnut=0x6b3721,mahogany=0x3c251f,black=0x232525,white=0xf9efe1,
      gold=0xd0a33d,berry=0x7f1a1a,smoke=0x706863,blond=0xda8753
   function entry(){
     B(0,-.094,pad/2,w,.205,pad,skin.flags)
     function marble(a,b,h=2.31,y=h*.5){
       const n=Math.ceil((b-a)/1.019)
       B((a+b)/2,y,.026,b-a,h,.132,pale)
       for(let i=0;i<n;i++)for(let j of [-1,1]){
         sign('facade',a+(i+.5)*(b-a)/n,y+j*h*.25,.108,(b-a)/n-.011,h*.5-.012)
       }
     }
     marble(-3.765,-2.948)
     marble(-1.795,-1.446)
     marble(-.306,.01)
     marble(3.104,3.766)
     marble(-3.764,3.763,1.371,3.019)
     // Silver letters from the former bakery remain above the light box.
     B(0,3.648,.144,w-.326,.572,.104,0xc7beb1)
     sign('fung',-.022,3.618,.206,w-.534,.524)
     B(0,2.832,.23,w-.061,1.14,.348,0xe6dcc9)
     sign('mei',-1.716,2.832,.413,3.721,1.094)
     for(let i=0;i<3;i++){
       const x=-2.817+i*.999
       B(x,2.985,.534,.823,.786,.227,0x3d2223)
       sign('mei'+i,x,2.974,.663,.799,.756,0,true)
     }
     B(1.751,2.919,.474,2.67,.859,.151,0x6d151f)
     sign('bakery',1.757,2.92,.56,2.63,.821,0,true)
     B(0,3.407,.327,w+.009,.054,.256,smoke)
     B(0,2.26,.256,w+.013,.062,.409,smoke)
     for(let i=0;i<7;i++){
       const x=(i-3)*.998
       pole(x,3.917,.163,x,3.911,.753,.029,black)
       B(x,3.835,.728,.18,.106,.191,black,0,.538)
       B(x,3.783,.69,.147,.038,.132,bulb,0,.538)
     }
     for(let i=0;i<4;i++){
       const x=(i-1.5)*1.409
       R(x,2.259,.325,x,2.219,.325,.063,bulb)
       light(x,2.19,.312,.591,.501)
     }
     // The left door serves the upper floors. Its shadowed return is
     // visible next to the independent red-framed bakery door.
     B(-.874,1.164,-.913,1.242,2.371,.23,0x17191a)
     for(let s of [-1,1])B(-.871+s*.617,1.182,-.39,.156,2.411,.992,0x676456)
     B(-.843,.021,-.328,1.148,.048,1.032,smoke)
     B(-.884,2.23,-.319,1.151,.215,1.132,black)
     G(-1.411,0,.135,1.129,()=>{
       for(let x of [0,.854])B(x,1.128,0,.05,2.219,.056,iron)
       for(let y of [.076,.956,2.209])B(.427,y,0,.865,.058,.063,iron)
       pane(.419,1.181,.013,.796,2.079)
     })
     for(let x of [.046,1.213,3.135])B(x,1.184,.111,.111,2.334,.18,0x482426)
     for(let y of [.15,2.129])B(2.152,y,.1,1.961,.281,.16,0x492923)
     B(.627,.019,.062,1.202,.045,.331,0x8b7865)
     B(.628,2.178,.117,1.133,.174,.181,0x472826)
     G(1.203,0,.111,-1.489,()=>{
       for(let x of [0,-1.053])B(x,1.086,0,.073,2.113,.081,0x652f30)
       for(let y of [.123,.93,2.093])B(-.515,y,0,1.087,y<.24?.182:.066,.097,0x652f30)
       B(-.939,1.073,.094,.067,.363,.108,metal)
       pane(-.532,1.112,.004,.978,1.899)
       ticket('plaque1',-.528,1.741,.045,.377,.166)
     })
     sign('menu',2.133,1.114,.133,1.748,1.693)
     pane(2.152,1.114,.161,1.789,1.753)
     B(2.111,.212,.149,1.942,.192,.097,pale)
     B(1.623,1.871,.179,.457,.184,.057,0xf6e6d6)
     sign('bunLabel',1.623,1.864,.211,.451,.161)
     B(-2.389,1.124,.023,1.264,2.293,.161,chestnut)
     sign('menuBoard',-2.364,1.754,.144,1.011,.753)
     sign('menu',-2.365,.993,.143,1.017,.728)
     G(-2.47,0,.604,-.151,()=>{
       for(let s of [-1,1])B(.361*s,.563,0,.039,1.166,.055,iron,0,-.307)
       for(let s of [-1,1])B(.351*s,.572,-.319,.046,1.154,.052,iron,0,.287)
       B(0,.642,.017,.779,.998,.052,0x335485,0,-.313)
       sign('menuBoard',0,.651,.069,.712,.897,0,false,-.313)
     })
     shade(-2.433,.682,1.573,1.224,.014)
     // Three buns on the sidewalk display. Small folded seams and
     // reflective borders distinguish them from the boxes behind glass.
     G(2.789,0,.538,.045,()=>{
       for(let x of [-.408,.406])for(let z of [-.306,.291])B(x,.084,z,.091,.164,.079,black)
       B(0,.351,0,.965,.433,.744,white)
       B(0,.572,0,1.022,.064,.79,pale)
       for(let i=0;i<3;i++){
         sign('mei'+i,(i-1)*.302,.394,.381,.242,.251)
         const x=i===1?-.031:.01,y=.758+i*.324
         k.sphere(x,y,0,.321,.182,.274,[blond,0xe9ab53,white][i])
         for(let s of [-1,1])k.sphere(x+s*.079,y,.268,.016,.012,.009,mahogany)
         if(i===2)for(let j=0;j<6;j++){
           let a=PI*j/3
           R(x+.097*Math.sin(a),y+.128,.113*Math.cos(a),x,y+.188,.016,.027,0xede2d2,6)
         }
       }
       sign('bunLabel',0,.226,.386,.881,.091)
     })
     shade(2.787,.538,1.79,1.517,.017)
     shade(.625,-.424,1.459,.889,.036)
   }
   function room(){
     B(X,-.069,-d/2,W,.176,d,0x756b5c)
     tileRoom('penny',X,-d/2,.024,W,d,2,6)
     B(X,2.787,-d/2,W,.167,d,0xc3b9a7)
     B(X,3.2,-.169,W,.946,.411,0x675149)
     for(let x of [L,U]){
       B(x,1.41,-d/2,.112,2.816,d,0xc4b598)
       B(x+(x===L?.072:-.073),.109,-d/2,.056,.171,d,chestnut)
     }
     B(X,1.321,-d,W,2.921,.26,0x774927)
     B(X,2.419,-9.991,W,.576,.819,chestnut)
     B(.706,1.069,-10.166,1.718,2.211,.132,mahogany)
     sign('bakery',.745,1.42,-10.088,1.184,.556,0,true)
     B(.716,1.012,-9.931,1.657,.055,.387,pale)
     for(let i=0;i<4;i++){
        const z=-1.369-i*2.526
        B(L+.069,1.341,z,.048,2.524,2.536,pale)
        sign('facade',L+.101,1.381,z,2.517,2.57,D)
        if(i!==0){
           B(L+.134,.911,z,.183,.117,2.494,mahogany)
           B(L+.166,1.64,z,.083,.819,1.051,0xa68555)
           sign(i===2?'menu':'menuBoard',L+.224,1.64,z,1.013,.78,D)
           B(L+.386,.041,z,.416,.041,2.293,chestnut)
           B(L+.191,.466,z,.156,.843,2.433,0x714329)
           for(let j=-1;j<=1;j++)sign('cherry',L+.293,.518,z+j*.783,.781,.815,D)
        }
        for(let x of [.613,2.687]){
           R(x,2.711,z,x,2.664,z,.109,0xb0a798,10)
           R(x,2.664,z,x,2.652,z,.078,bulb,10)
           light(x,2.644,z,.779,.76,0,H)
           light(x,2.646,z,.501,.612)
        }
        if(i%2===0){
           B(1.526,2.509,z,.014,.45,.013,berry)
           lamp(1.52,2.301,z,.194,0xdc4627)
        }
     }
     for(let j=0;j<5;j++){
       const z=-1.275-j*1.988
       B(U-.099,1.485,z,.137,2.593,1.982,0x66513b)
       B(U-.188,1.183,z,.059,1.867,1.955,0x8b8a79)
       for(let i=0;i<4;i++){
         const y=.338+i*.47
         B(U-.221,y,z,.247,.048,1.958,0x776e63)
         if((j+i)%2===0){
           for(let q=-1;q<2;q++){
             const v=z+.577*q
             B(U-.281,y+.154,v,.119,.217,.534,i%2?0xeacbb8:0xf2e4c9)
             sign('bunLabel',U-.354,y+.174,v,.386,.112,-D)
           }
         }else{
            B(U-.252,y+.18,z,.14,.311,1.922,0x676258)
            B(U-.344,y+.168,z,.093,.073,.493,metal)
         }
       }
     }
   }
   function counter(){
     B(2.289,1.367,-1.145,.331,2.728,2.223,0x703517)
     B(2.13,1.367,-1.145,.158,2.731,2.188,mahogany)
     for(let i=0;i<2;i++){
       const z=-.608-i*1.036
       sign('cherry',2.032,1.335,z,1.031,2.668,-D)
       B(1.969,1.177,z,.112,1.316,.889,0x171719)
       sign(i?'menuBoard':'menu',1.901,1.242,z,.834,1.039,-D,true)
       B(1.902,.746,z,.135,.093,.347,black)
       B(1.957,.32,z,.27,.613,.276,black)
       sign('bunLabel',1.979,2.164,z,.901,.244,-D,true)
     }
     // Pickup case is offset from the entrance. Small printed menus
     // sit above clear guards, with the staff aisle behind the opening.
     B(2.431,.484,-4.892,.688,.942,4.797,0x6f361b)
     B(2.408,.966,-4.894,.813,.079,4.822,pale)
     B(2.211,2.423,-4.892,.48,.556,4.853,0x6f3016)
     for(let j=0;j<4;j++){
       const z=-3.095-j*1.198
       sign('cherry',2.069,.475,z,1.175,.913,-D)
       sign('cherry',1.959,2.413,z,1.192,.527,-D)
       B(2.246,1.913,z,.099,.466,1.165,black)
       sign(j===2?'menu':'menuBoard',2.18,1.913,z,1.117,.414,-D,true)
       B(1.958,2.435,z,.302,.301,.076,berry,-D,0,.785)
       sign('medallion',1.901,2.435,z,.229,.229,-D)
       pane(2.119,1.335,z,1.193,.678,-D)
       light(2.023,1.676,z,.893,.795,-D)
       for(let i=0;i<6;i++){
         const v=z+(i-2.5)*.172
         if(j===1||j===3){
           B(2.348,1.025,v,.217,.036,.16,white)
           k.sphere(2.353,1.089,v,.09,.057,.072,i%3===0?0xf5b868:0xb9692e)
         }else{
           const color=[0xd68d23,0xd7b43c,0xb62918,0x477e27,0xb88846,0x65a080][i]
           R(2.218,1.017,v,2.218,1.146,v,.041,color,7)
           R(2.218,1.142,v,2.218,1.151,v,.04,metal,7)
           B(2.174,1.096,v,.008,.045,.052,white)
         }
       }
       B(2.131,1.556,z+.598,.073,1.217,.031,0x765741)
       if(j===1||j===2){
         B(2.083,1.457,z+.391,.059,.296,.403,white)
         sign('redSlip',2.044,1.473,z+.391,.387,.162,-D)
       }
     }
     B(2.15,1.553,-7.294,.073,1.188,.036,0x6f3d2a)
     B(2.58,1.026,-7.986,1.789,2.061,.968,0x6b4b36)
     for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        const x=1.996+j*.548,y=1.067+i*.191
        B(x,y,-7.448,.507,.171,.234,i%2===0?0xe7b2a2:0xe9d8c0)
        sign('bunLabel',x,y,-7.319,.402,.118)
     }
     B(2.544,.588,-7.481,1.651,.724,.107,mahogany)
     sign('bakery',2.527,.613,-7.409,1.238,.585)
     B(X,.519,-8.789,W,.999,.178,0x6e391e)
     B(X,1.048,-8.796,W,.085,.288,smoke)
     shade(2.037,-5.115,.781,6.919,.03)
     person(2.977,.023,-4.174,-D+.299,'clerk')
     person(2.932,.023,-5.615,-D-.261,'clerk')
     person(1.432,.023,-4.325,D-.162,'browse')
   }
   phase(k,[entry,room,counter,done])
 }
 function civicGround(key,w,pad){
   const {sign,art,pane,light,bulb,shade,person,metal,done}=cooking(k)
   const trim=0xa77e4b,almond=0xd6c5b3,black=0x252322,red=0x953034
   function landing(){B(0,-.094,pad*.5,w,.205,pad,skin.flags)}
   function vestibule(){
     B(0,1.765,-2.643,w,3.539,.114,0x362b26)
     B(0,.043,-1.264,w,.108,2.758,0x877969)
     B(0,3.263,-1.261,w,.45,2.755,0x816343)
     for(let s of [-1,1]){
       B(s*3.53,1.714,-1.201,.482,3.519,2.91,0x633623)
       B(s*3.109,1.739,-.874,.124,3.494,1.896,black)
       B(s*3.057,1.744,.021,.094,3.458,.136,trim)
       B(s*3.263,1.486,-.121,.517,2.911,.141,black)
       B(s*3.327,.471,-.039,.47,.853,.061,0x423e36)
       sign('community',s*3.24,1.664,.023,.36,.308)
       B(s*2.633,1.649,-.224,.749,3.327,.406,0x652e1f)
       B(s*2.61,1.695,.037,.541,3.338,.119,trim)
       B(s*2.618,1.626,.115,.497,3.163,.061,0x532420)
       for(let j=0;j<5;j++)sign('medallion',s*2.621,.72+j*.459,.16,.345,.343)
       card(3,s*1.808,1.607,-1.718,1.306,2.671)
       B(s*1.762,.466,-1.633,1.395,.759,.156,0x706351)
       B(s*1.741,1.618,-1.568,1.123,1.269,.113,0x31241c)
       sign('community',s*1.749,1.856,-1.49,1.056,.35)
       for(let j=0;j<5;j++)B(s*1.741,1.273+j*.097,-1.483,.866,.038,.038,0xa88353)
       B(s*1.127,1.177,-.133,.215,2.393,.422,0x342d29)
       B(s*.977,1.17,-.013,.062,2.321,.127,trim)
       B(s*.489,1.154,-.124,.966,2.281,.039,0x4a3724)
       for(let t of [-1,1]){
         const x=s*.491+t*.214
         card(5,x,1.312,-.084,.413,1.668)
         pane(x,1.307,-.054,.409,1.662)
       }
       for(let y of [.163,.408,1.039,2.172])B(s*.498,y,-.011,.934,.05,.065,trim)
       B(s*.072,1.101,.034,.048,.429,.105,metal)
       B(s*.487,.999,.014,.887,.077,.08,trim)
       B(s*1.836,1.251,-.067,1.24,2.452,.073,black)
       B(s*1.834,1.389,-.006,1.13,1.492,.099,0x867669)
       for(let j=-1;j<2;j++){
         B(s*1.829+.33*j,1.272,.06,.261,.871,.019,0xc4bba0)
         B(s*1.829+.328*j,1.844,.057,.243,.208,.026,0x87604a)
       }
       pane(s*1.827,1.386,.102,1.11,1.472)
     }
     B(0,2.803,.096,5.001,1.085,.262,0x31241c)
     sign('community',0,2.815,.243,4.865,1.026,0,true)
     B(0,3.389,.32,6.216,.353,.932,red)
     B(0,3.206,.646,6.169,.087,.323,0x742024)
     for(let x of [-2.867,2.867]){
       B(x,3.387,.72,.636,.445,.264,red)
       sign('medallion',x,3.384,.864,.359,.391)
     }
     for(let i=-2;i<3;i++){
       const x=i*1.058
       B(x,3.141,.653,.206,.032,.115,bulb)
       light(x,3.095,.66,.853,.683)
     }
     plate(0,2.135,.133,62)
     shade(0,.157,6.68,1.06,.029)
   }
   function giftShops(){
     B(0,1.747,-2.671,w,3.596,.152,0x3b271d)
     B(0,3.138,-1.192,w,.748,2.794,0x4f3e2c)
     B(0,.062,-1.201,w,.154,2.937,0x846b4f)
     for(let s of [-1,1]){
       const x=s*1.898
       B(x+1.821*s,1.765,-1.209,.142,3.477,2.815,0x42352b)
       B(x,3.053,.205,3.788,.956,.258,s<0?red:0x76271d)
       if(s<0)sign('fqny',x,3.046,.346,3.724,.899,0,true)
       else card('60',x,3.039,.353,3.718,.852)
       B(x,2.547,.325,3.754,.108,.872,0x5a332a)
       for(let j=0;j<3;j++){
         const u=x+(j-1)*1.186
         B(u,2.461,.624,.712,.057,.123,bulb)
         light(u,2.364,.619,1.074,.891)
         sign('gifts',x,.572+j*.715,-2.484,3.471,.672)
       }
       for(let t of [-1,1]){
         const u=x+t*1.299
         B(u,1.389,-.19,.866,2.435,.771,0x4c3627)
         B(u,.281,.343,1.063,.553,.644,0x554438)
         B(u,.581,.361,1.129,.064,.668,metal)
         for(let j=0;j<3;j++)sign('gifts',u,.956+j*.592,.203,.817,.576)
         // The sidewalk display has three levels of canvas totes,
         // shoulder straps, caps, and calico tags.
         for(let j=0;j<3;j++)for(let q=-1;q<=1;q++){
           const a=u+q*.32,v=.453+.086*q*t,y=.821+j*.542
           const m=[0x40525b,0x9c2736,0x514031,0xdbc996,0x283746,0x171719][(j+q+s*3+t+13)%6]
           B(a,y,v,.264,.307,.119,m,0,.161)
           B(a,y+.028,v+.084,.204,.168,.047,m)
           B(a,y+.123,v+.124,.058,.075,.019,0xe5d5ac)
           for(let g of [-1,1])pole(a+g*.093,y+.129,v-.019,a+g*.043,y+.274,v-.07,.018,m)
           B(a,y+.271,v-.074,.092,.016,.019,m)
         }
         shade(u,.283,1.749,1.293,.029)
       }
       B(x,1.293,-1.831,.973,2.339,.155,black)
       card(s<0?18:8,x,1.349,-1.736,.947,1.912)
       B(x,1.179,-.257,1.445,2.347,.064,0x272725)
       card(s<0?5:15,x,1.267,-.183,1.312,1.931)
       B(x+.504,1.141,-.104,.053,.331,.082,metal)
       pane(x,1.259,-.137,1.28,1.924)
       B(x,2.394,-.046,1.549,.183,.201,black)
       B(x-.739,1.184,-.034,.043,2.344,.095,metal)
       B(x+.731,1.185,-.02,.059,2.369,.086,metal)
       B(x,.082,.039,1.529,.156,.665,0x8c7354)
       if(s===-1)person(x-1.173,.011,1.068,PI+.149,'browse')
     }
     B(0,1.706,-1.212,.149,3.562,2.718,iron)
     B(0,1.379,.157,.111,2.763,.113,metal)
   }
   phase(k,[landing,key==='62'?vestibule:giftShops,done])
 }
 function easternStates(w,pad){
   const {sign,art,pane,light,shade,surface,tileRoom,metal,bulb,done}=cooking(k)
   const {door,left:L,right:U,depth:d}=counters['64'],X=(L+U)*.5,W=U-L
   const lacquer=0x9b281c,red=0x771914,gold=0xd69b43,pale=0xe5c786,umber=0x5f3220,alabaster=0xe6d8b7,
     moss=0x1a4837,coral=0xc95458,black=0x261e19,ivory=0xf2e2bb
   const gilt=k.shared.mottGold??=new T.MeshStandardMaterial({color:0xf6b852,emissive:0x74401a,roughness:.343,metalness:.421})
   const colors=[gilt,alabaster,moss,0xad4232,0x377f7b]
   // Original small sculpted figures. Build successive elliptical
   // sections so a turned profile can still have a forward lean.
   function section(x,y,z,sz,m,profile,n=10){
      const verts=[],ix=[]
      for(let j=0;j<profile.length;j++){
         const [dy,a,b,o=0]=profile[j]
         for(let i=0;i<n;i++){
           const t=PI*2*i/n
           verts.push(x+sz*a*Math.sin(t),y+sz*dy,z+sz*(o+b*Math.cos(t)))
           if(!j)continue
           const u=j*n+i,v=j*n+(i+1)%n
           ix.push(u-n,v-n,u,v-n,v,u)
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix)
      k.add(g,m);g.dispose()
   }
   function figure(x,y,z,sz,m,crown=false,detail=false){
     const face=m===alabaster?alabaster:gilt,dark=m===alabaster?0x796955:0x381e12
     const bead=(u,h,v,a,b,c,col)=>k.sphere(x+u*sz,y+h*sz,z+v*sz,a*sz,b*sz,c*sz,col)
     const line=(u,h,v,a,b,c,q,col)=>R(x+u*sz,y+h*sz,z+v*sz,x+a*sz,y+b*sz,z+c*sz,q*sz,col,6)
     section(x,y,z,sz,m,[[0,.296,.235],[.043,.352,.268],[.128,.339,.281],[.217,.264,.229],[.351,.236,.181],[.504,.265,.151],[.606,.214,.116],[.639,.113,.096],[.702,.079,.078,.008]],detail?18:9)
     section(x,y,z,sz,face,[[.619,.066,.068,.046],[.649,.094,.093,.058],[.693,.122,.112,.056],[.748,.139,.123,.046],[.811,.146,.124,.043],[.855,.142,.114,.041],[.908,.102,.083,.03]],detail?20:10)
     const hair=crown?gold:m===alabaster?0xece2cd:0x312520
     section(x,y,z,sz,hair,[[.837,.151,.125,.037],[.901,.14,.131,.016],[.943,.086,.084,.017],[.955,.062,.064,.017],[.983,.052,.052,.019],[1,.001,.001,.019]],detail?15:8)
     for(let s of [-1,1]){
        line(.231*s,.552,.062,.239*s,.328,.127,.069,m)
        line(.239*s,.328,.134,.047*s,.267,.212,.059,m)
        line(.037*s,.281,.214,.118*s,.294,.198,.036,face)
        line(.131*s,.774,.058,.141*s,.661,.071,.021,face)
        line(.021*s,.752,.168,.047*s,.749,.161,.0046,dark)
        line(.047*s,.749,.161,.085*s,.758,.14,.0046,dark)
        line(.11*s,.622,.108,.015*s,.511,.159,.012,gold)
        if(detail){
          line(.026*s,.782,.167,.058*s,.798,.157,.0049,dark)
          line(.058*s,.798,.157,.098*s,.795,.136,.0042,dark)
          line(.032*s,.686,.161,.002,.68,.163,.005,0x92331c)
          bead(.199*s,.131,.181,.175,.104,.113,m)
          for(let i=0;i<3;i++)line((.054+i*.043)*s,.502,.145,(.174+i*.036)*s,.22,.157,.011,pale)
          for(let i=0;i<4;i++)bead((.031+i*.028)*s,.531+.018*i,.151,.012,.012,.012,pale)
        }
     }
     line(0,.784,.162,0,.713,.179,.011,face)
     if(detail)bead(0,.808,.169,.007,.008,.006,0xb8361b)
   }
   function street(){
     B(0,-.094,pad/2,w,.205,pad,skin.flags)
     B(-1.661,3.059,.061,4.261,.919,.154,0x5f1f1d)
     for(let u of [-3.649,.284]){
       B(u,1.715,.047,.214,3.572,.241,0x433732)
       B(u,1.371,.212,.054,2.701,.046,gold)
     }
     for(let u of [-2.233,.111]){
       R(u,.372,-.159,u,2.704,-.159,.122,lacquer,12)
       R(u,.343,-.159,u,.588,-.159,.127,gilt,12)
       R(u,2.338,-.159,u,2.529,-.159,.132,gilt,12)
     }
     B(-1.059,.236,-.41,2.543,.482,1.172,0x67261f)
     B(-1.049,.483,-.411,2.563,.059,1.201,0x97694d)
     B(-1.05,.984,-1.066,2.581,1.448,.123,0x79503a)
     B(-1.048,1.051,-.97,2.448,1.202,.062,0xb46f30)
     B(-1.079,2.617,-.339,2.471,.263,.956,red)
     sign('carving',-1.062,2.387,-.836,2.393,.489)
     sign('esbt',-1.039,2.788,.153,2.697,.599,0,true)
     B(-1.048,3.269,.153,2.711,.339,.179,0x483025)
     for(let i=0;i<9;i++)B(-1.048,3.147+i*.035,.254,2.684,.018,.038,0x776344)
     B(-1.038,2.431,.179,2.652,.068,.111,gold)
     B(-1.031,2.497,.137,2.611,.044,.076,bulb)
     light(-1.011,2.376,-.277,2.945,.845)
     pane(-1.036,1.434,.144,2.516,1.9)
     for(let i=0;i<5;i++){
       const x=-1.042+(i-2)*.369,level=[.114,.288,.14,.261,.082][i]
       B(x,.512+level/2,-.279,.33,level,.312,i%2===0?gold:umber)
       B(x,.517+level,-.279,.354,.04,.336,gold)
       figure(x,.536+level,-.26,.438+.083*(i%2),colors[[2,0,1,4,3][i]],i===3)
       light(x,.894,-.615,.938,1.259)
     }
     for(let s of [-1,1]){
       const x=-1.067+.662*s
       B(x,2.053,-.207,.315,.451,.04,0xf6deb1)
       sign(s===1?'medallion':'carving',x,2.14,-.171,.281,.233)
       for(let i=0;i<5;i++)B(x,1.866+i*.026,-.178,.226,.008,.012,umber)
     }
     for(let s of [-1,1])B(door+s*.622,1.263,.09,.085,2.751,.128,0x5f3c2c)
     B(door,2.911,.051,1.295,1.312,.196,0x5a4b3c)
     for(let i=0;i<9;i++)B(door,2.871+i*.063,.164,1.236,.034,.062,0x8b7150)
     B(door,2.379,.148,1.211,.267,.117,red)
     plate(door,2.36,.207,64)
     G(door-.564,0,.105,1.509,()=>{
        for(let u of [0,1.036])B(u,1.108,0,.036,2.184,.061,umber)
        for(let y of [.158,.907,2.187])B(.521,y,0,1.06,y<.249?.207:.045,.058,umber)
        pane(.518,1.15,.01,.998,1.863)
        B(.908,.998,.083,.057,.381,.089,metal)
        ticket('plaque1',.521,1.366,.063,.471,.228)
     })
     B(door,.021,.014,1.244,.041,.294,0x7f7766)
     shade(door,.072,1.364,.779,.033)
   }
   function eyewear(){
     const x=2.064,u=3.349
     B(x,1.732,-1.749,u,3.519,.184,0x303235)
     B(x,.046,-.831,u,.187,1.885,0x494345)
     B(x,2.943,-.796,u,1.063,1.959,0xddd8ca)
     B(x,3.027,.215,u,.915,.122,0xece4d9)
     sign('look',x,3.047,.289,2.017,.827,0,true)
     for(let s of [-1,1]){
       B(x+s*1.623,1.326,-.705,.106,2.693,1.721,0x413336)
       B(x+s*1.638,1.767,.206,.076,3.506,.122,0x807667)
     }
     for(let i=0;i<3;i++)card('frames',x+.975*(i-1),1.528,-1.635,.949,1.649)
     B(x-.491,.327,-.392,1.876,.679,.864,0xc2a77f)
     B(x-.487,.727,-.399,1.937,.145,.937,0xeddbae)
     for(let i=0;i<4;i++){
       const y=.935+i*.302
       B(x-.486,y,-.402,1.861,.04,.735,0xf1dfb9)
       for(let j=0;j<5;j++){
         const a=x-.489+(j-2)*.331
         B(a,y+.044,-.186,.219,.04,.122,0x8e7f6b)
         for(let s of [-1,1])B(a+s*.048,y+.089,-.139,.074,.044,.032,i%2?0x33271c:0x453934,0,0,-s*.112)
         B(a,y+.099,-.129,.061,.012,.031,black)
       }
     }
     B(x+.458,1.232,.081,.085,2.441,.165,metal)
     B(x+.963,1.221,-.105,.981,2.417,.09,0x2b2724)
     card(4,x+.963,1.327,-.049,.911,1.974)
     B(x+.617,1.117,.073,.052,.31,.09,metal)
     pane(x,1.368,.069,3.026,2.11)
     B(x,2.461,.095,3.237,.198,.253,black)
     B(x,2.331,.104,2.824,.061,.074,bulb)
     light(x,2.201,.037,2.686,.613)
   }
   function chamber(){
      B(X,-.062,-d/2,W,.166,d,0x795339)
      tileRoom('oak',X,-d/2,.024,W,d,3,6)
      B(X,2.87,-d/2,W,.16,d,0x9f8d71)
      surface('ceiling',X,-d/2,2.771,W,d,2,7,true)
      B(X,3.124,-.288,W,.902,.532,0x613229)
      for(let s of [-1,1]){
         const x=s===1?U:L
         B(x,1.423,-d/2,.091,2.967,d,0xd1bc92)
         B(x-.053*s,.426,-d/2,.105,.861,d,0x976034)
         B(x-.102*s,.906,-d/2,.142,.111,d,0x492719)
         B(x-.112*s,.093,-d/2,.103,.148,d,0x49271b)
         B(x-.064*s,2.715,-d/2,.159,.13,d,red)
         for(let j=0;j<5;j++){
           const v=-d*(j+.5)/5
           if(s===-1&&j<=2)continue
           sign('facade',x-.053*s,1.858,v,d/5,1.808,-D*s)
           B(x-.114*s,1.714,v,.104,.741,.566,umber)
           sign('lotus',x-.182*s,1.714,v,.513,.686,-D*s)
           sign('carving',x-.188*s,2.116,v,.649,.135,-D*s)
         }
      }
      B(X,1.307,-d,W,2.853,.082,0x5a2118)
      for(let i=0;i<6;i++){
        const z=-1.242-i*2.365
        for(let x of [-2.663,-.684]){
          B(x,2.742,z,.651,.035,.424,0x82674e)
          B(x,2.713,z,.607,.038,.373,bulb)
          light(x,2.68,z,1.376,.918,0,H)
          light(x,2.634,z,.986,.438)
        }
        if(i%2===1)art('grille',X,2.747,z,.356,.508,0,false,H)
      }
      for(let j=0;j<3;j++){
        const v=-3.493-j*1.844
        B(L+.194,1.324,v,.366,2.633,1.806,umber)
        sign('candles',L+.397,1.544,v,1.757,1.835,D)
        for(let a of [-1,1]){
           B(L+.461,1.424,v+a*.887,.127,2.371,.032,gold)
           B(L+.421,1.364,v+a*.897,.101,2.516,.037,lacquer)
        }
        for(let i=0;i<5;i++){
           const y=.612+i*.356
           B(L+.496,y,v,.23,.043,1.783,0x622119)
           B(L+.611,y,v,.027,.018,1.782,gold)
        }
        B(L+.348,.321,v,.425,.641,1.786,0x894222)
        sign('carving',L+.572,.37,v,1.731,.459,D)
        pane(L+.625,1.539,v,1.763,1.801,D)
        light(L+.684,1.865,v,.864,1.587,D)
      }
   }
   function vase(x,y,z,s,m,petals=false){
      section(x,y,z,s,m,[[0,.132,.132],[.041,.146,.146],[.255,.2,.2],[.413,.177,.177],[.476,.131,.131],[.526,.158,.158],[.549,.158,.158]],9)
      R(x,y+.544*s,z,x,y+.565*s,z,.158*s,gold,9)
      const p=[],rgb=[]
      function leaf(X,Y,Z,u,h,v,w,q,col){
         const a=new T.Color(col)
         const J=p.length
         p.push(X,Y,Z,X+u*.521+w,Y+h*.666,Z+v*.521+q,X+u,Y+h,Z+v,
           X+u,Y+h,Z+v,X+u*.612-w,Y+h*.71,Z+v*.612-q,X,Y,Z)
         for(let j=0;j<6;j++)rgb.push(a.r,a.g,a.b)
         for(let i=0;i<6;i++){const k=J+15-i*3;p.push(p[k],p[k+1],p[k+2]);rgb.push(a.r*.754,a.g*.776,a.b*.687)}
      }
      for(let i=0;i<11;i++){
         const t=i*2.4,a=Math.sin(t)*s,b=Math.cos(t)*s
         const u=x+a*(.206+i*.011),v=z+b*.25,h=y+s*((petals?.826:1.044)+.146*Math.cos(i*4.741))
         pole(x,y+.497*s,z,u,h,v,.017*s,moss)
         leaf(u,h,v,a*.115,.284*s,b*.143,b*.071,-a*.069,i%2?0x426835:0x35612a)
         leaf(u,h-.064*s,v,a*.137+.058*s,.134*s,b*.171,-b*.083,a*.072,0x698134)
         if(petals&&i%3!==1)for(let j=0;j<7;j++){
            const a=Math.sin(j*.898)*s,b=Math.cos(j*.898)*s
            const p=i%3===0?0xc34851:0xdc8778
            leaf(u,h,v,a*.144,.096*s,b*.153,b*.069,-a*.069,j%2===0?p:0xf1abc1)
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      k.add(g,k.pigments);g.dispose()
   }
   function casework(){
      const v=-3.846
      B(X,.245,v,1.253,.445,.911,red)
      B(X,.472,v,1.307,.067,.961,gold)
      figure(X,.505,v,1.236,gilt,true,true)
      for(let s of [-1,1]){
        for(let t of [-1,1])B(X+s*.684,1.147,v+t*.507,.031,1.973,.026,metal)
        pane(X+s*.686,1.306,v,1.017,1.621,D*s)
        pane(X,1.305,v+s*.507,1.347,1.634,s===1?0:PI)
        vase(X+s*.494,.524,v-.064,.756,alabaster)
      }
      B(X,2.131,v,1.391,.044,1.056,0x433935)
      B(X,2.084,v,.59,.051,.569,bulb)
      light(X,1.783,v-.409,1.543,1.628)
      B(X,.397,v+.69,.944,.771,.412,lacquer)
      B(X,.807,v+.698,1.026,.118,.444,0xb32523)
      B(X,.876,v+.701,.842,.035,.296,pale)
      for(let j=0;j<29;j++){
         const x=X+.363*Math.cos(11.18*j),z=v+.702+.121*Math.sin(7.613*j)
         B(x,.898+.018*Math.sin(3.317*j),z,.083,.021,.061,0xede1b2,j*1.13,.27)
      }
      shade(X,v+.32,2.12,2.332,.032)
      for(let j=0;j<2;j++){
        const z=-5.565-j*1.391
        B(X,.468,z,1.14,.92,1.361,red)
        B(X,.967,z,1.198,.103,1.367,gold)
        R(X,1.003,z,X,1.078,z,.378,0x542316,11)
        for(let i=0;i<9;i++){
           const x=X+.245*Math.sin(i*.698),u=z+.245*Math.cos(i*.698)
           R(x,1.063,u,x,1.131,u,.065,red,7)
           section(x,1.132,u,.07,bulb,[[0,.182,.182],[.273,.197,.197],[.721,.147,.147],[1,.003,.003,.067]],6)
           light(x,1.17,u,.213,.224)
        }
        for(let s of [-1,1])sign('carving',X+s*.582,.516,z,1.209,.412,D*s)
        shade(X,z,2.104,2.031,.03)
      }
   }
   function altar(){
      const z=-13.446
      B(X,.164,z,W,.298,2.535,red)
      B(X,.326,z+.694,W,.052,1.228,0xa32c23)
      B(X,1.448,z-1.064,W,2.646,.206,0x924c2b)
      B(X,1.588,z-.919,2.565,2.259,.116,0xe7b354)
      for(let s of [-1,1]){
        B(X+s*1.647,1.48,z-.912,.666,2.228,.243,red)
        sign('candles',X+s*1.643,1.514,z-.78,.593,2.18,0,true)
        R(X+s*1.27,.343,z+.261,X+s*1.27,2.546,z+.261,.124,red,12)
        R(X+s*1.27,.336,z+.261,X+s*1.27,.463,z+.261,.156,gilt,10)
        R(X+s*1.27,2.241,z+.261,X+s*1.27,2.294,z+.261,.14,gilt,10)
        vase(X+s*.865,.736,z-.393,1.032,alabaster)
        vase(X+s*.713,.424,z+.513,.857,red,true)
        light(X+s*.933,1.691,z-.815,2.305,2.107)
      }
      B(X,.571,z-.333,2.677,.395,1.081,0x8e1819)
      B(X,.779,z-.354,2.464,.069,1.059,gold)
      figure(X,.811,z-.375,1.46,coral,false,true)
      B(X,.629,z+.532,1.117,.584,.682,red)
      B(X,.939,z+.521,1.21,.067,.751,gilt)
      figure(X,.976,z+.515,.824,lacquer,true,true)
      B(X,2.548,z+.292,3.707,.461,.85,lacquer)
      sign('carving',X,2.549,z+.736,3.693,.421,0,true)
      for(let i=-1;i<2;i++){
         const x=X+.698*i
         R(x,2.334,z+.341,x,2.287,z+.341,.074,bulb,9)
         light(x,2.221,z+.315,.813,.662)
      }
      for(let i=0;i<3;i++){
         const v=-8.712-i*1.236
         B(X-.023,.103,v,.793,.173,.559,0x8a1d23)
         B(X-.023,.136,v,.814,.023,.575,gold)
         shade(X,v,1.356,1.126,.031)
      }
   }
   phase(k,[street,eyewear,chamber,casework,altar,done])
 }
 function shop(key,w,pad){
   if(near){
      const kind=shops[key][3],cool=kind==='med'||kind==='optic',food=['cake','roast','noodle'].includes(kind)
      const bulb=cool?0xe9f6ff:food?0xffb069:kind==='tea'?0xffdda4:0xffc37d
      k.night?.light(0,2.31,.86,bulb,food?1.13:.87,'store')
      if(fronts[key][6]||exhibits.has(key)){
         k.night?.light(0,2.41,exhibits.has(key)?-1.62:-2.69,bulb,cool?1.34:1.16,'store')
         const depth=counters[key]?.depth||0
         for(let d=6.89;d<depth-.48;d+=4.36)k.night?.light(0,2.57,-d,bulb,1.24,'store')
      }
   }
   if(near&&key==='64'){easternStates(w,pad);return}
   if(near&&(key==='62'||key==='60')){civicGround(key,w,pad);return}
   if(near&&key==='67'){bigWong(w,pad);return}
   if(near&&key==='41'){mei(w,pad);return}
   const [han,en,bg,fg,cloth,frame,open]=fronts[key],kind=shops[key][3]
   const cafe=kind==='cake',traditional=kind==='temple'||kind==='civic',modern=kind==='optic'||kind==='med'
   const tea=key==='75'||key==='79',brick=key==='67',retail=tea||brick||key==='76'
   const front=w-.177,awning=traditional?.64:modern?.693:stallKeys.has(key)?1.57:cafe?1.388:brick?.982:1.152
   const flat=key==='75'||key==='76'||brick
   if(!near){
     P(0,1.608,.044,w,3.19,frame)
     card(key,0,key==='81'?1.387:3.18,.152,key==='81'?w*.417:w*.955,key==='81'?.422:.685)
     if(key==='81')card('beauty',-w*.281,3.141,.154,w*.379,.657)
     if(!flat&&(!exhibits.has(key)||key==='74'))B(0,2.607,awning*.5,front,.095,awning,cloth,0,.201)
     return
   }
   // Shop front over a raised concrete apron spanning the survey/setback gap.
   if(northSection){stonework(key,w,pad);stallExtras(key,w)}
   if(key==='55'||key==='55a'||key==='76b'){cornerGifts(key,w,pad);return}
   if(key==='63'){trading(w,pad);return}
   if(key==='52'||key==='74b'||key==='72b'){bayard(key,w,pad);return}
   if(exhibits.has(key)){display(key,w,pad);return}
   if(!open)P(0,1.746,-.011,w,3.54,frame)
   B(0,-.094,pad/2,w,.205,pad,skin.flags)
   const depth=5.84
   const faceFrame=open?B:raised,jamb=open?B:post,transom=open?B:band
   if(open)inside(key,w,depth)
   faceFrame(0,3.126,.044,w,.746,.286,frame)
   band(0,3.531,.11,w,.107,.428,modern?slate:iron)
   const count=w>8?3:2,door=1.693,bay=(w-door)/(2*count)
   for(let side of [-1,1]){
    for(let j=0;j<count;j++){
      const x=side*(door*.5+bay*(j+.5))
      faceFrame(x,.248,.087,bay,.487,.203,frame)
      transom(x,.493,.211,bay+.026,.088,.201,modern?iron:limestone)
      const display=shopPanel[kind]
      if(open){
        const glass=new T.PlaneGeometry(bay,2.25).translate(x,1.642,.056),uv=glass.attributes.uv
        for(let i=0;i<4;i++)uv.setX(i,.5+(x+(uv.getX(i)-.5)*bay)/w)
        k.add(glass,retail?skin.reflection:skin.pane)
        // Filler where the room narrows just inside the shopfront.
        if(j===count-1){
          const u=side*(w*.5-.512)
          B(u,1.388,-.071,.948,2.766,.134,retail?(brick?0x9f4533:tea?0x424932:0xac6d33):frame)
          if(!retail)card(display,side*(w*.5-.51),1.64,.014,.838,2.247)
          else{
            for(let k=-3;k<=3;k++)P(u+k*.118,1.646,.013,.015,2.247,brick?0x792e23:tea?0x696a4d:0x864526)
            if(!brick)print(tea?28:25,u,1.563,.099,.416,.486)
          }
        }
      }else card(display,x,1.642,.056,bay,2.25)
      jamb(x+side*bay/2,1.427,.094,traditional?.158:.079,2.847,.218,frame)
      transom(x,2.242,.122,bay,.079,.122,frame)
      if(modern||cafe)jamb(x,1.654,.096,.04,2.23,.112,frame)
      if(j===0&&side===1&&(kind==='book'||key==='50'))ticket('plaque0',x,1.502,.123,.439,.203)
      if(j===1&&side===1&&!traditional&&r()>.4&&!retail)card(21,x,1.858,.081,.577,.277)
    }
    jamb(side*(w/2-.07),1.727,.091,.159,3.423,.242,frame)
    jamb(side*door/2,1.407,.043,.105,2.816,.241,frame)
    if(traditional||['69','61','56','45','47','42'].includes(key)){
      const x=side*w*.344
      if(traditional)B(x,2.674,.535,.044,.053,1.062,slate)
      B(x,2.471,1.031,.025,.421,.026,iron)
      lamp(x,2.267,1.03,.269,key==='67'||key==='61'?0xe59f21:crimson)
    }
   }
   transom(0,2.526,.024,door,.51,.187,frame)
   plate(0,2.435,.143,parseInt(key))
   const menu=kind==='tea'?2:cafe?3:kind==='roast'?1:kind==='noodle'?5:key==='55'?7:null
   if(menu!==null){
      const center=door*.5+bay*.504
      ticket('m'+menu,center,retail?1.816:1.459,.16,.411,retail?.446:.648)
      if(open||key==='72b')ticket('plaque1',brick?center:-center,brick?1.334:1.88,.171,.533,.242)
   }
   // A run of bronze sign trays and pressure bars, with no material across the opening.
   const cap=kind==='optic'?0xc7c2b3:traditional?amber:0x544941
   for(let side of [-1,1]){
      B(side*(w*.5-.095),3.137,.224,.069,.784,.137,cap)
      P(side*.819,1.072,.184,.027,2.152,cap)
      B(side*(w*.5-.071),.295,.214,.161,.493,.107,0x5a554f)
   }
   if(key==='61'||key==='67'||key==='75'||key==='43'||key==='56'){
     for(let q of [-1,0,1]){
       const x=q*front*.308
       pole(x,3.513,.115,x,3.77,.523,.037,iron)
       B(x,3.707,.526,.356,.103,.224,slate,0,.199)
       B(x,3.638,.49,.312,.043,.163,skin.light,0,.199)
     }
   }
   for(let side of [-1,1]){
     // The outer pair swings fully inward at the restaurants with rooms.
     G(side*door*.5,0,0,open?-side*1.46:0,()=>{
       const x=-side*door*.25
       B(x,1.134,.08,door/2-.028,2.239,.062,frame)
       const doorPanel=open?15:shopPanel[kind]
       card(doorPanel,x,1.315,.116,door/2-.157,open?.93:1.649)
       B(x-side*.281,1.108,.193,.042,.317,.111,amber)
     })
   }
   const tall=han||key==='69'||key==='56'||key==='41'
   if(key!=='79')card(key,0,tall?3.126:3.14,.206,w*.957,tall?.768:.655)
   if(key==='75')teaCanopy(w)
   else if(flat){
     B(0,2.713,.315,front,.102,.597,brick?0x542321:slate)
     for(let s of [-1,1])B(s*w*.249,2.662,.432,w*.422,.037,.179,skin.light)
   }else if(!traditional){
     const slope=modern?.073:key==='69'?.14:tea?.645:.232,high=tea?3.376:2.749,h=high-awning*Math.tan(slope)
     B(0,(h+high)/2,awning*.5+.184,front,.072,awning/Math.cos(slope),cloth,0,slope)
     if(tea){
       const [u,v,U,V]=skin.signs[key],uv=inkPanel.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,(u+U*(i&1))/2048,1-(v+V*(i>>1))/2048)
       k.add(inkPanel,skin.lettering,fruitPose.makeRotationX(slope-H).scale(inkScale.set(front*.899,1.192,1)).setPosition(0,(h+high)/2+.042,awning*.5+.216))
       for(let j=-2;j<=2;j++)B(front*j*.236,(h+high)/2-.046,awning*.5+.17,.054,.04,awning/Math.cos(slope),iron,0,slope)
     }
     B(0,h-.108,awning+.173,front,.268,.061,cloth)
     if(!tall&&['76','41','66','65','68','53s','72b','74b','70','57'].includes(key))card(key,0,h-.097,awning+.214,Math.min(front*.817,3.06),.242)
     else{
       P(0,h-.207,awning+.214,front*.975,.021,bone)
       P(0,h-.039,awning+.214,front*.975,.013,bone)
     }
     if(cafe||key==='61'||key==='43'){
        const d=awning/Math.cos(slope),n=Math.round(w/.476)
        for(let j=0;j<n;j++){
           const x=front*((j+.5)/n-.5)
           P(x,h-.103,awning+.213,.069,.191,bone)
           P(x,(h+2.749)/2+.041,awning*.5+.184,.074,d-.022,bone,0,-H+slope)
        }
      }
      for(let s of [-1,1])pole(s*(w*.5-.216),2.14,.095,s*(w*.5-.216),h,awning+.147,.031,slate,northSection?15:63)
   }
   if(brick){
     for(let side of [-1,1]){
       const width=w*.5-.951,u=side*(.869+.5*width)
       B(u,.475,.146,width,.944,.347,0x9f4533)
       for(let j=0;j<13;j++){
         P(u,j*.071+.039,.325,width,.009,0xbe8770)
         for(let k=0;k<9;k++)P(u+width*((k+.224+(j%2)*.52)/9-.5),j*.071+.074,.326,.009,.064,0xcca28d)
       }
       B(u,.963,.151,width,.064,.394,0x714133)
     }
     const x=-w*.285
     B(x,2.132,.297,1.811,.097,.416,slate)
     B(x,1.056,.297,1.811,.116,.416,slate)
     B(x,2.07,.291,1.715,.041,.226,skin.light)
     for(let j=-2;j<=2;j++)duck(x+j*.332,1.627,.349)
     k.add(new T.PlaneGeometry(1.811,1.08).translate(x,1.594,.561),skin.reflection)
     for(let t of [-1,1])B(x+t*.889,1.573,.559,.047,1.107,.048,iron)
   }else if(tea||key==='76'){
     for(let side of [-1,1]){
       const width=w*.5-1.976,u=side*(.988+.5*width)
       B(u,.411,-.282,width,.815,.474,tea?0x5c412d:oak)
       B(u,.837,-.272,width+.019,.062,.528,tea?0xc2a872:bone)
       if(tea)stock(u,.882,-.205,width-.021,key==='75'?2:1,'tea',side+Number(key))
       else pastries(u,.901,-.287,width-.041)
     }
   }
   if(skin.signs[key+'B'])blade(key,w)
   if(stallKeys.has(key))stall(key,w)
   if(open){
     let x=-w*.348
     G(x,0,.914,-.196,()=>{
       B(0,.584,0,.558,1.154,.062,frame,0,-.17)
       B(0,.568,-.19,.535,1.106,.044,frame,0,.175)
       let n=kind==='cake'?16:kind==='tea'?9:11
       if(menu!==null)ticket('m'+menu,0,.779,.138,.472,.547)
       else card(n,0,.779,.138,.472,.547)
       ticket(key.endsWith('b')?'plaque2':'plaque0',0,.294,.146,.486,.255)
     })
   }
 }

 // Parked delivery bicycle on the wide west sidewalk at 77 Mott.
 // The rack follows the surveyed curb. The short return at the north end
 // keeps the wire basket and half-turned front wheel out of the footway.
 function parkedCycle(){
   const tyre=0x1c1b1a,grey=0x9b9e96,frame=0x256357,seat=0x40281e
   const hub=0x494842,dye=0x892319
   shadow(0,.007,0,2.14,.74)
   const spokes=k.eco?10:17,rim=k.eco?20:28
   const rubber=new T.TorusGeometry(.306,.024,5,rim)
   const metal=new T.TorusGeometry(.281,.008,4,rim)
   const at=new T.Matrix4()
   function wheel(front){
     k.add(rubber,tyre,at.makeTranslation(0,.331,0))
     k.add(metal,grey,at)
     R(0,.331,-.054,0,.331,.054,.036,hub)
     for(let i=0;i<spokes;i++){
       const a=2*PI*i/spokes
       pole(0,.331,i%2?.028:-.028,.281*Math.sin(a),.331+.281*Math.cos(a),0,.004,grey)
     }
     if(!front)B(-.196,.259,.012,.058,.032,.019,amber,0,0,.309)
   }
   G(-.529,0,0,0,()=>wheel(false))
   G(.534,0,0,-.126,()=>wheel(true))
   for(let q of [-1,1]){
     R(-.529,.331,.047*q,-.139,.731,.025*q,.012,frame,6)
     R(-.529,.331,.047*q,-.028,.296,.04*q,.013,frame,6)
     R(.534,.331,.046*q,.398,.756,.021*q,.015,frame,6)
   }
   R(-.029,.296,0,-.149,.776,0,.021,frame)
   R(-.029,.296,0,.398,.744,0,.024,frame)
   R(-.142,.73,0,.367,.817,0,.019,frame)
   R(.403,.724,0,.358,.876,0,.027,frame)
   R(.161,.494,0,.277,.615,0,.025,0xe2c891)
   R(-.044,.295,-.101,-.044,.295,.101,.025,iron)
   k.add(new T.TorusGeometry(.097,.009,4,17),grey,at.makeTranslation(-.044,.295,.078))
   for(let q of [-1,1]){
     pole(-.529,.331+q*.047,.056,-.042,.296+q*.097,.076,.011,tyre)
     pole(-.044,.295,.091*q,-.044+.084*q,.295+.132*q,.096*q,.022,grey)
     B(-.044+.084*q,.295+.132*q,.134*q,.081,.021,.081,iron)
     B(-.044+.084*q,.295+.132*q,.178*q,.054,.01,.011,amber)
   }
   R(-.137,.703,0,-.175,.877,0,.014,grey)
   k.sphere(-.193,.889,0,.119,.034,.079,seat)
   k.sphere(-.095,.896,0,.082,.023,.037,seat)
   R(.388,.782,0,.321,1.04,0,.013,grey)
   R(.325,1.027,-.169,.325,1.027,.169,.014,grey)
   for(let q of [-1,1]){
     R(.324,1.027,.129*q,.235,1.074,.219*q,.012,grey)
     R(.271,1.055,.182*q,.176,1.084,.243*q,.019,tyre)
     pole(.273,1.03,.169*q,.214,1.026,.238*q,.012,grey)
     pole(.262,1.038,.183*q,.465,.907,.102*q,.007,iron)
     pole(.465,.907,.102*q,.404,.729,.032*q,.007,iron)
     // Rear carrier, bungee cords and insulated delivery bag.
     pole(-.529,.331,q*.052,-.669,.708,q*.113,.014,iron)
     pole(-.529,.331,q*.052,-.388,.708,q*.113,.012,grey)
   }
   B(-.531,.71,0,.466,.036,.263,slate)
   B(-.551,.857,0,.38,.263,.294,dye)
   B(-.551,.99,0,.397,.039,.308,0xb73e2a)
   for(let q of [-1,1]){
     B(-.551,.901,.148*q,.377,.024,.009,0xeac681)
     B(-.551+q*.143,.871,0,.029,.292,.316,iron)
   }
   B(-.76,.728,0,.022,.053,.136,0xc91f17)
   // Tapered mesh basket above the fork and road lamp underneath.
   B(.573,.732,0,.282,.018,.323,slate)
   for(const q of [-1,1]){
     pole(.535,.336,.043*q,.578,.728,.143*q,.013,grey)
     for(let j=0;j<3;j++){
       const y=.778+.079*j,u=.149+.012*j
       B(.573,y,.176*q,u*2,.013,.012,iron)
       B(.573+q*u,y,0,.01,.012,.352,iron)
     }
     for(let j=-2;j<=2;j++){
       pole(.573+j*.067,.736,.16*q,.573+j*.081,.941,.176*q,.008,iron)
       pole(.573+q*.142,.736,j*.078,.573+q*.174,.938,j*.086,.008,iron)
     }
   }
   B(.726,.706,0,.068,.042,.076,slate)
   B(.762,.706,0,.009,.032,.061,0xe9d69f)
   // Galvanized staple rack and a lock around the seat stay.
   for(const q of [-1,1]){
     R(q*.264,-.042,-.169,q*.264,.792,-.169,.027,0x676a68)
     R(q*.264,-.018,-.169,q*.264,.019,-.169,.068,0x575656)
   }
   R(-.264,.792,-.169,.264,.792,-.169,.027,0x7c7b74)
   k.add(new T.TorusGeometry(.13,.014,5,15).rotateX(H),tyre,at.makeTranslation(-.245,.621,-.068))
   B(-.254,.621,.067,.136,.039,.034,0xbf851b)
   const owner=cycleOwner=k.parent
   function release(){
     owner.removeEventListener('removed',release)
     if(cycleOwner===owner)cycleOwner=null
   }
   owner.addEventListener('removed',release)
   k.onStageCancel?.(release)
 }
 function festive(){
   // A succession of diagonals tied to the tenement piers. Measured
   // wall offsets change again at 59 Mott and south of Bayard. The
   // different attachment heights leave the truck envelope open.
   const ropes=northSection?[
      [-48.9,-47.12,7.82],[-39.57,-37.92,7.36],[-34.76,-33.57,7.51],[-29.56,-30.55,7.47],
      [-18.72,-21.88,7.91],[-8.19,-5.77,7.26],[1.48,-.94,7.69],
      [10.12,12.71,7.51],[21.84,20.42,8.16],[30.62,32.32,7.42],
      [39.03,37.21,7.77],[49.15,51.21,7.28]
   ]:[[-24.58,-22.11,7.64],[-15.04,-17.03,7.4],[-6.53,-4.12,7.66],[3.87,1.54,7.21],[13.19,14.81,7.56]]
   const palette=[0,7,0,1,7,4,0,7,3,1,0,2,7,0,4,7,5]
   const colors=[0xe3261a,0xffbc22,0x16878b,0xd63657,0xe94921,0x82518c,0xc7b927,0xd41419]
   const rng=k.rng(northSection?7874:1846)
   const octa=near?null:new T.OctahedronGeometry(1)
   for(let [j,[z,Z,y]] of ropes.entries()){
     const landing=northSection&&j===2
     const west=landing?-6.583:northSection?(z>22.72?-8.09:-7.5): -7.471+.0314*z
     const east=landing?6.841:northSection?7.469-.0078*Z:6.771
     const sag=1.117+rng()*.297,rise=(j%2?1:-1)*(.117+.193*rng())
     const pt=t=>[west+t*(east-west),y+rise*t-4*sag*t*(1-t),z+(Z-z)*t]
     let prior=pt(0)
     const n=northSection?(j%3===1?10:11):10
     for(let i=0;i<n;i++){
       const clip=pt((i+1)/(n+1)),[x,h,u]=clip,a=.225+rng()*.082
       const which=palette[(i+j*5)%palette.length],len=.11+rng()*.104
       const tall=which===7?1.064:.932
       wire(prior,clip);prior=clip
       if(near){
          const Y=h-len-a*tall
          silk(which,x,Y,u,a,tall)
          wire(clip,[x,h-len-.028,u],.018)
          if(which===7||which===0){
             wire([x,Y-a*tall*.9,u],[x,Y-a*tall-.17,u],.022)
             if(!k.eco)B(x,Y-a*tall-.115,u,.053,.147,.044,0x9e2417)
          }
       }else k.add(octa,colors[which],fruitPose.makeScale(a*1.13,a*1.16,a*1.13).setPosition(x,h-len-a*tall,u))
     }
     wire(prior,pt(1))
   }
   if(!near)return
   let x=northSection?4.823:-4.648,z=(northSection?28.644:38.981)-dz
   R(x,-.13,z,x,4.44,z,.061,slate)
   B(x,3.52,z,1.247,.422,.14,jade)
   B(x,3.94,z,.14,.396,1.212,jade)
   for(let s of [-1,1]){
     card('street',x,3.52,z+s*.079,1.203,.389,s<0?PI:0)
     card('bay',x+s*.079,3.94,z,1.164,.338,s*H)
   }
 }
 G(b.x,0,b.z,b.ry,()=>{
   const cs=Math.cos(b.ry),sn=Math.sin(b.ry)
   const draft=[]
   function lot([bin,h,n,c,...faces]){
     if(!b.members[bin])return
     const points=b.members[bin].map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
     if(points.at(-1)[0]===points[0][0]&&points.at(-1)[1]===points[0][1])points.pop()
     const cut=new Set()
     for(let [start,end,,keys] of faces)if(bin===1002400||keys.split(' ').some(q=>fronts[q][6]||exhibits.has(q)||q==='72b'||q==='74b'||q==='63')){
       for(let i=start;i!==end;i=(i+1)%points.length)cut.add(i)
     }
     const facadeH=bin===1001817&&lod<2?h-5.706:h
     shell(points,facadeH,c,cut,bin===1001817)
     if(lod===2)return
     for(let [start,end,bays,names,rail] of faces){
       const [x,z]=points[start],[u,v]=points[end],w=Math.hypot(u-x,v-z),yaw=-Math.atan2(z-v,x-u)
       const X=(x+u)*.5,Z=(z+v)*.5
       G(X,0,Z,yaw,()=>{
         const list=names.split(' '),span=w/list.length
         const pad=Math.abs(x-u)>Math.abs(z-v)?1.372:northSection?1.921:X>0?1.68:2.13
         exterior(bin,w,facadeH,n,bays,list[0],rail,c)
         for(let i=0;i<list.length;i++){
           const key=list[i],off=(i+.5-list.length/2)*span
           G(off,0,0,0,()=>shop(key,span,pad))
           if(near){
             const cs=Math.cos(yaw),sn=Math.sin(yaw)
             draft.push({X:X+off*cs,Z:Z-off*sn,cs,sn,span,key,pad,ring:fronts[key][6]?points:null})
           }
         }
       })
     }
   }
   if(lod===2){lots.forEach(lot);return}
   const jobs=[],step=near?1:6
   for(let i=0;i<lots.length;i+=step)jobs.push(function storefronts(){lots.slice(i,i+step).forEach(lot)})
    if(near&&northSection)jobs.push(function curbside(){G(standX,0,standZ,heading,parkedCycle)})
   if(near&&northSection)jobs.push(emblems)
   jobs.push(()=>{festive();signPage?.dispose();if(near)walk.splice(0,walk.length,...draft)})
   phase(k,jobs)
 })
}
function block(x,z,y){
 if(y>3.5||Math.abs(z)>64||Math.abs(x)>42)return false
  if(northSection&&cycleOwner?.visible&&cycleOwner.parent){
    const dx=x-standX,dz=z-standZ
    if(Math.abs(dx*cycleC-dz*cycleS)<.923&&Math.abs(dx*cycleS+dz*cycleC)<.254)return true
  }
 let solid=false
 for(let {X,Z,cs,sn,span,key,ring} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn,a=Math.abs(u)
   const fixture=counters[key]
   if(fixture&&v>=0&&v<.218&&a<span*.5)return Math.abs(u-fixture.door)>.461
   if(fixture&&v>0){
      if(key==='67'&&Math.abs(u+2.164)<.947&&v<1.093)return true
      if(key==='41'&&Math.abs(u-2.789)<.749&&v<1.276)return true
      if(key==='41'&&Math.abs(u+2.47)<.574&&v<1.216)return true
      continue
   }
   if(v>0&&v<1.312){
     if(key==='60'&&Math.abs(Math.abs(u)-1.898)<1.878&&Math.abs(Math.abs(u)-1.898)>.472&&v<.915)return true
     if(stallKeys.has(key)){
       const side=stallSide(key)
       if(Math.abs(u-span*.291*side)<.981&&v>.117)return true
     }
     if(ring&&Math.abs(u+span*.348)<.327&&Math.abs(v-.881)<.27)return true
   }
   if(!ring||v>.17||v< -42||a>41||!CityGeo.contains(ring,x,z))continue
   solid=true
   // A single BIN can have two doors at right angles. Only claim the
   // walkable slice of this room before considering a second frontage.
   if(fixture&&a<span*.5)return blocked(key,u,v)
   if(a>span*.5||v< -4.236)continue
   if(v>-.923)return a>.648
   if(a>span/2-1.233)continue
   const kind=shops[key][3]
   if(kind==='noodle'||kind==='roast'||key==='45'&&u<0)
     return Math.abs(a-(span-1.42)*.297)<.805&&(Math.abs(v+1.427)<.393||Math.abs(v+3.29)<.393)
   return false
 }
 return solid
}
function walkHeight(x,z){
 if(Math.abs(z)>64||Math.abs(x)>31)return
 for(let {X,Z,cs,sn,span,key,ring,pad} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn
   if(Math.abs(u)>span*.5)continue
   // A centerline exactly on the survey edge may transform a few ulps
   // inside it, yet fail the polygon winding test. Keep this on the sill.
   if(v>=-.001&&v<=pad)return .009
   if(ring&&v<0&&v>=-(counters[key]?.depth||5.84)&&CityGeo.contains(ring,x,z))return counters[key] ? .023 : .02
 }
}
const ignoreBins=lots.filter(row=>row.slice(4).some(f=>f[3].split(' ').some(key=>fronts[key][6]))).map(row=>String(row[0]))
return {
 mottInteriors,
 init(k,b){register(k,b);window.MulberryDining?.register(k,b,lots,{
   1001789:'69b',1079425:'58',1079420:'59',1001816:'43',1002402:'56',1002396:'69'
 },true)},
 bins:lots.map(row=>String(row[0])),ignoreBins,block,walk:walkHeight,phased:true,phaseMid:true,
 lon:northSection?-73.9981878986195:-73.99867394531638,lat:northSection?40.71613605972613:40.7153348842551,
 north:24.7850718797184,w:79,depth:northSection?111:76,h:29,build
}
}
window.Landmarks||={}
window.Landmarks.mottCanal=district(north,true)
window.Landmarks.mottBayard=district(south,false)
})()
