'use strict'
// Grand to Hester and Hester to Canal. Vertex numbers refer to the untrimmed
// NYC Building Footprints rings in the city manifest. X faces east on Hester.
;(()=>{
const PI=Math.PI,H=PI/2,bone=0xd4c6ae,limestone=0xb89c82,clay=0x9f4935,crimson=0xa52327,
      amber=0xd8ac64,iron=0x262424,jade=0x1d4c3b,slate=0x343935,oak=0x6f4026
// BIN, roof in metres, floors, base brick color. Facade arcs include bay count,
// shop divisions from left to right seen from outside, and fire escape paint.
const grand=[
 [1003077,12.57,2,0xad543c,[3,4,3,'149']],
 [1003078,20.65,6,0x9b523d,[2,3,5,'145 147',iron]],
 [1087319,28.12,7,0xc78c6c,[0,1,3,'143']],
 [1003079,17.64,5,0x964331,[6,7,4,'141',iron]],
 [1003080,17.64,5,0xbb7758,[9,10,4,'139',iron]],
 [1003081,22.72,6,0xad613f,[1,3,9,'133 135 137',0x493b2f]],
 [1003082,15.11,5,0x9e4b36,[0,1,6,'131 131a',iron]],
 [1003083,16.75,5,0xb35236,[5,7,7,'129 gennaro',0x5d261f],[7,0,4,'193',0x682321]],
 [1077451,20.12,6,0xb35b44,[16,17,10,'148 cannoli dolci',0x4b5c4b],[17,0,6,'191 193g',iron]],
 [1077452,20.40,6,0xb95f47,[3,4,5,'146',iron]],
 [1003088,8.50,2,0xa4523a,[6,8,6,'144 142']],
 [1077173,15.33,5,0x8e4a37,[3,4,4,'140',iron]],
 [1066508,20.12,6,0xb65745,[11,12,20,'138 136 134 132 132a',0x74534d]],
 [1003098,19.15,6,0xd9ae7c,[2,4,8,'napoli 130'],[1,2,4,'191h']]
]
const canal=[
 [1002652,20.70,6,0xca4542,[14,0,8,'bella 127',iron],[11,14,6,'184 182',iron]],
 [1002653,12.68,4,0xbc8056,[5,0,6,'123 125',iron]],
 [1079548,16.56,5,0xb85239,[2,3,4,'121',iron]],
 [1002654,12.32,4,0xb98362,[0,1,3,'119']],
 [1002655,26.41,7,0xd1cab3,[10,11,4,'117',iron]],
 [1079550,14.80,4,0xb49373,[1,2,2,'115']],
 [1002656,16.18,5,0xb75841,[0,1,4,'113',iron]],
 [1002657,22.86,7,0x957769,[2,3,6,'109 111']],
 [1002658,17.88,5,0xa74f43,[2,4,9,'105 105a 107',iron],[4,7,3,'203'],[7,9,4,'205',iron]],
 [1087706,21.64,6,0xb7694b,[4,5,6,'128 pasta'],[5,0,3,'180']],
 [1002636,15.45,5,0x924027,[4,6,3,'126',iron]],
 [1002635,10.88,3,0xa86752,[4,6,3,'124']],
 [1002634,10.45,3,0xb67551,[3,4,3,'122']],
 [1002633,13.98,5,0x884a38,[5,6,4,'120',iron]],
 [1077169,15.49,5,0x774433,[5,8,2,'118']],
 [1090225,22.86,7,0x605e5a,[2,3,4,'116 114']],
 [1002632,17.84,5,0xc9b190,[2,3,4,'112',iron]],
 [1002631,17.01,5,0xb69a80,[8,10,4,'110',0x334236]],
 [1002630,19.73,6,0xaf7150,[14,17,7,'108 106',iron]],
 [1002629,13.86,3,0xbca88e,[7,9,5,'104 102'],[5,7,6,'199 201']]
]
// Name, secondary legend, paint scheme, shop type. A few signs evoke past tenants.
const palette={
 a:['#352d22','#f4d398',0x392e25,oak],b:['#702622','#ffe3a8',0x912e25,0x522520],
 c:['#d8c4a1','#732e22',0x8f3124,0x643024],d:['#18392f','#f0dfb0',jade,0x2b392b],
 e:['#f3ead9','#222729',0x232424,iron],f:['#ac2d26','#fff4dd',crimson,0x802a20],
 g:['#243034','#eedfae',slate,0x323532],h:['#dfb35a','#342426',0xd9942e,0x463028],
 i:['#e6d8b9','#903424',bone,oak],j:['#23211d','#e1bc79',0x201c1c,0x37251f],
 k:['#386050','#fff4c1',0x388067,0x344634],l:['#d4d0c1','#53392c',0x8b2122,0x53504a]
}
const entries={
 148:['Caffè Palermo','DESSERTS   •   EST. 1973','l','cafe'],
 cannoli:['CANNOLI KING','CAFFÈ PALERMO','j','cake'],
 dolci:['PASTICCERIA','CAKES   •   GELATO','l','cake'],
 191:['BABY JOHN’S','PIZZERIA   •   191 GRAND ST','b','room'],
 '193g':['DOLCI','CAFFÈ   •   NEW YORK','i','cake'],
 146:['CASA D’ANGELO','CUCINA ITALIANA','j','room'],
 144:['CHRISTMAS','IN NEW YORK','f','holiday'],
 142:['Christmas in New York','ORNAMENTS    •    GIFTS','d','holiday'],
 140:['MULBERRY ST. CIGAR','HAND ROLLED CIGARS','a','gift'],
 138:['Zia Maria','RISTORANTE','h','room'],
 136:['PAESANO','OF MULBERRY STREET','k','room'],
 134:['La Nonna','RISTORANTE','i','room'],
 132:['UMBERTO’S','CLAM HOUSE','b','room'],
 '132a':['CLAM HOUSE','FRESH  SEAFOOD','a','bar'],
 napoli:['CAFFÈ NAPOLI','RISTORANTE  ITALIANO','j','room'],
 130:['ESPRESSO   •    GELATO','CAFFÈ NAPOLI','j','cake'],
 '191h':['CAFFÈ NAPOLI','191 HESTER STREET','j','bar'],
 129:['Da Gennaro','RISTORANTE ITALIANO','a','room'],
 gennaro:['RISTORANTE','129 MULBERRY STREET','b','room'],
 193:['Da Gennaro','HESTER  STREET','b','bar'],
 131:['SANDY’S','SOUVENIRS    •    N.Y.C.','f','gift'],
 '131a':['ERIKA’S','NEW YORK  GIFTS','g','gift'],
 133:['PIZZERIA','PIZZA    •    CALZONI','e','bar'],
 135:['LITTLE ITALY','GIFTS   •   NEW YORK','f','gift'],
 137:['CAFFÈ','ESPRESSO    •    GELATO','b','cake'],
 139:['BOTTEGA','WINE   •   PASTA','d','bar'],
 141:['Il Piccolo Bufalo','TRATTORIA   •   PIZZERIA','b','room'],
 143:['MULBERRY','143    •    NEW YORK','e','modern'],
 145:['EASY JOY','HOT POT   •   DIM SUM','b','room'],
 147:['PIZZA   •   PASTA','MULBERRY STREET','c','bar'],
 149:['GOOD NEIGHBORS','149 MULBERRY STREET','b','room'],
 127:['CASA BELLA','RISTORANTE    •    BAR','e','room'],
 bella:['RISTORANTE','CASA BELLA','e','bar'],
 182:['CASA BELLA','182 HESTER ST','e','bar'],
 184:['PASTA FRESCA','HESTER STREET','c','bar'],
 125:['IL CORTILE','RISTORANTE   •    EST. 1975','a','room'],
 123:['GIARDINO','IL CORTILE','d','room'],
 121:['RISTORANTE','121 MULBERRY STREET','g','bar'],
 119:['GELATO','PASTICCERIA','l','cake'],
 117:['SOUVENIRS','NEW YORK CITY','f','gift'],
 115:['GIFTS','LITTLE ITALY','e','gift'],
 113:['Cha Cha’s','IN BOCCA AL LUPO','b','room'],
 111:['111 MULBERRY','NEW YORK','e','modern'],
 109:['RISTORANTE','109 MULBERRY','j','bar'],
 107:['LITTLE ITALY','T-SHIRTS   •   SOUVENIRS','b','gift'],
 '105a':['CAFFÈ DE LA VENEZIA','ESPRESSO    •    PIZZA','a','cafe'],
 105:['Sambuca’s Café','105 MULBERRY STREET','a','room'],
 203:['CANAL STREET','NEW YORK  •  GIFTS','d','gift'],
 205:['SOUVENIRS','NEW YORK CITY','f','gift'],
 180:['PASTA','HESTER STREET','b','bar'],
 pasta:['CAFFE','LITTLE ITALY','b','bar'],
 128:['PIZZERIA','MULBERRY STREET','f','bar'],
 126:['MILANO','GIFT SHOP','e','gift'],
 124:['MILANO GIFTS','LITTLE ITALY','d','gift'],
 122:['SALUMERIA','ITALIAN SPECIALTIES','d','bar'],
 120:['Buona Notte','RISTORANTE','b','room'],
 118:['LITTLE ITALY','N.Y.C.    •    GIFTS','f','gift'],
 116:['THE PARIOLI','MULBERRY STREET','g','modern'],
 114:['114','THE PARIOLI','e','modern'],
 112:['GIFT SHOP','GIFTS AND SOUVENIRS','a','gift'],
 110:['NEW YORK CITY','BAGS   •   ACCESSORIES','b','gift'],
 108:['La Bella Ferrara','ITALIAN BAKERY','c','cafe'],
 106:['PASTICCERIA','CANNOLI    •    CAKES','c','cake'],
 104:['NEW YORK','GIFTS   •   TRAVEL','d','gift'],
 102:['SOUVENIRS','102 MULBERRY STREET','k','gift'],
 201:['NEW YORK','GIFTS  AND  SOUVENIRS','d','gift'],
 199:['N.Y.C. MINI MALL','CANAL STREET','g','gift'],
 cap:['ANNA ESPOSITO','1926','g','trim'],
 neon:['CANNOLI KING','CAFFÈ PALERMO','j','trim'],
 little:['LITTLE ITALY','NEW YORK','d','trim']
}
const fronts=Object.fromEntries(Object.entries(entries).map(([id,[name,sub,p,kind]])=>[id,[name,sub,...palette[p],kind==='room'||kind==='cafe']]))
const seatingKeys=new Set(Object.keys(entries).filter(id=>fronts[id][6]||['130','gennaro','bella','123','cannoli'].includes(id)))

function materials(k,phase=fn=>fn(),texture=k.tex){
 const {T}=k,r=k.rng(451222)
 // Keep the Canal and Grand paint in one shared job. Sheet substeps
 // run before the following sheet so seeded window wear stays identical.
 const tex=(w,h,paint)=>texture(w,h,(c,W,H)=>phase(function sheet(){paint(c,W,H)}))
 const signs={},panes=[]
 const text=(c,label,x,y,width,height,color,font='Georgia',weight='bold')=>{
   c.font=weight+' '+height+'px '+font;c.textBaseline='middle';c.textAlign='center'
   c.fillStyle=color;c.fillText(label,x,y,width)
 }

 const fascia=tex(2048,2048,(c,W,h)=>{
   let i=0
   for(let [id,[name,sub,bg,fg]] of Object.entries(fronts))phase(function shopName(){
      const x=i%5*408,y=Math.floor(i/5)*104;i++
      signs[id]=[x+2,y+2,404,100]
      c.save();c.translate(x,y);c.fillStyle=bg;c.fillRect(0,0,408,104)
      if(terrazza(id)){
        const cafe=napoli.has(id),old=gennaro.has(id)
        const label=old?(id==='gennaro'?'Da Gennaro':'Ristorante Italiano'):cafe?'CAFFÈ NAPOLI':id==='127'?'Casa Bella':'RISTORANTE'
        const choice=old?'#8d5936':cafe?'#1f1b19':'#f3eddf',gold=old?'#f8ce82':cafe?'#ddb171':'#141917'
        c.fillStyle=choice;c.fillRect(0,0,408,104)
        const grad=c.createLinearGradient(0,0,36,104)
        grad.addColorStop(0,'#100c0988');grad.addColorStop(.319,'#efd4b015')
        grad.addColorStop(.688,'#100c0919');grad.addColorStop(1,'#20100a65')
        c.fillStyle=grad;c.fillRect(0,0,408,104)
        if(old){
           for(let j=0;j<52;j++){
              c.fillStyle=j%4?'#160e0917':'#b5824356'
              c.fillRect(4+13*cos(j),j*2.06,388+14*sin(j*2),.572+1.03*abs(cos(j*3)))
           }
        }
        c.strokeStyle=gold;c.lineWidth=cafe?2.782:1.624;c.strokeRect(5,5,398,94)
        if(cafe)for(let x of [16,391])for(let y of [15,89]){c.fillStyle=gold;c.fillRect(x-3,y-3,6,6)}
        const script=label==='Da Gennaro'||label==='Casa Bella'
        const font=script?'"Brush Script MT",Georgia':'Georgia'
        const weight=script?'italic':'bold',height=script?76:old?47:58,y=old&&!script?36:54
        const span=cafe?262:377
        text(c,label,206,y+4,span,height,'#1b120e97',font,weight)
        text(c,label,204,y,span,height,gold,font,weight)
        if(cafe)for(let s of [-1,1]){
           text(c,s<0?'Little Italy':'Ristorante',204+165*s,76,58,15,gold,'Georgia','italic')
           c.strokeStyle=gold;c.lineWidth=2;c.beginPath()
           c.moveTo(204+s*165-19,51);c.lineTo(204+s*165,29);c.lineTo(204+s*165+19,51);c.stroke()
        }
        if(old&&!script)text(c,'Seafood',204,78,166,26,gold,'Georgia','italic')
      }else if(id==='neon'){
        c.shadowBlur=7;c.shadowColor='#ff23af'
        text(c,name,204,56,380,70,'#ff6df9','Arial','bold')
      }else{
        c.lineWidth=1.8;c.strokeStyle=fg;c.strokeRect(6,6,396,92)
        const script=/[a-z]/.test(name)
        text(c,name,204,41,379,script?65:51,fg,script?'"Brush Script MT",Georgia':'Georgia',script?'normal':'bold')
        text(c,sub,204,81,365,21,fg,'Arial')
      }
      c.restore()
   })
   for(let [j,id] of ['napoli','129','127','125','113','105','108','148','136','138','132','141','140','142','120','149'].entries())phase(function blade(){
     let x=j*128,y=1456,[name,sub,bg,fg]=fronts[id]
     signs[id+'B']=[x+2,y+2,124,588]
     c.save();c.translate(x,y);c.fillStyle=bg;c.fillRect(0,0,128,592)
     c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(5,4,118,584)
     let label=['NAPOLI','GENNARO','CASA BELLA','IL CORTILE','CHA CHA’S','SAMBUCA’S','FERRARA','PALERMO','PAESANO','ZIA MARIA','UMBERTO’S','BUFALO','CIGARS','NOËL','BUONA NOTTE','PASTA'][j]
      if(id==='napoli'){
         c.strokeStyle='#dcc493';c.lineWidth=4;c.beginPath();c.moveTo(15,75);c.lineTo(63,36);c.lineTo(113,75);c.stroke()
         c.fillStyle='#d8ab69';c.fillRect(57,16,13,21)
         text(c,'CAFFÈ',64,96,105,26,'#e9cf94')
         ;[...label].forEach((ch,l)=>text(c,ch,64,146+l*72,89,72,'#e8bb74','Georgia','normal'))
         text(c,'RISTORANTE',64,563,101,17,'#d9b27b')
      }else Array.from(label).forEach((ch,l)=>text(c,ch,64,20+(l+.5)*559/label.length,99,Math.min(84,542/label.length),fg))
     c.restore()
   })
 })
 const welcome=tex(1536,384,(c,W,h)=>{
    c.shadowColor='#32221c';c.shadowOffsetY=8;c.shadowOffsetX=5
    text(c,'Welcome to',768,62,491,69,'#eeeada','Georgia','italic bold')
    text(c,'Little Italy',764,223,1485,336,'#f8f2e0','"Brush Script MT", "Segoe Script", Georgia','italic')
 })

 // Atlas 0..7 residential sash, 8..13 interiors, 14..15 streetside notices.
 const panesTex=tex(1024,1536,(c,W,h)=>{
  for(let n=0;n<24;n++)phase(function windowPane(){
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
      for(let i=0;i<4;i++){
        let x=14+r()*226,h=12+r()*55
        c.fillStyle='#2f2018';c.fillRect(x,0,3,h+3)
        c.fillStyle='#e8b76b';c.beginPath();c.arc(x,h,7,0,2*PI);c.fill()
        c.fillStyle='#ffecab';c.fillRect(x-3,h-3,6,6)
      }
      if(n<11){
        for(let j=103;j<255;j+=44){
          c.fillStyle='#b58e66';c.fillRect(0,j,256,4)
          for(let i=0;i<245;i+=15){
            const h=15+13*r(),col=['#84633d','#3e4330','#513027','#776350'][r()*4|0]
            c.fillStyle=col;c.fillRect(i,j-h,12,h);c.fillRect(i+4,j-h-7,4,8)
            c.fillStyle='#ddc59d99';c.fillRect(i+2,j-h*.67,9,h/3)
          }
        }
      }else{
        c.fillStyle=['#923e2e','#3c3021','#3c4d39'][n-11];c.fillRect(0,98,256,94)
        for(let i=0;i<256;i+=16){c.fillStyle='#45181d';c.fillRect(i,98,3,95)}
        c.fillStyle='#cda87f';c.fillRect(0,171,256,30)
        for(let i=0;i<260;i+=93){
          c.fillStyle='#35231b';c.fillRect(i,165,62,75)
          c.fillStyle='#782e23';c.fillRect(i+6,172,50,31)
        }
      }
      if(n!==9){
        c.fillStyle='#9cb7b92f';c.fillRect(0,0,256,256)
        c.fillStyle='#dac5a638';c.fillRect(0,183,256,52)
        for(let i=0;i<256;i+=86){c.fillStyle='#1b141632';c.fillRect(i+12,10,48,87)}
      }
    }else if(n===14){
      c.fillStyle='#232b27';c.fillRect(0,0,256,256)
      text(c,'Specialità',128,42,218,46,'#ffe8ba','Georgia','italic')
      for(let [i,t] of ['CAFFÈ E DOLCI','Espresso','Cannoli Siciliani','Tiramisù'].entries()){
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
      text(c,n===16?'Dolci':'Granita',128,64,202,44,'#eba953','Georgia','italic')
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
        c.fillRect(x,y,48,56);c.fillRect(x-13,y,74,13)
        text(c,n===18?'NYC':'NY',x+24,y+22,40,17,'#fff8de')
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
      text(c,'Roma',128,211,201,68,'#251d19','Georgia','italic')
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
  })
 })
 const tile=(s,fn)=>{
   const t=tex(s,s,fn);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 const masonry=tile(512,(c,w,h)=>{
    let data=c.createImageData(w,h),d=data.data
    const bricks=Array.from({length:32*12},()=>202+51*r())
    for(let first=0;first<h;first+=64)phase(function brickRows(){
      let i=4*w*first
      for(let y=first;y<first+64;y++)for(let x=0;x<w;x++){
        const u=(12*x/w+((y&16)?.5:0))%12
        const b=(y%16===1||u%1<.03?166:y%16===0?231:bricks[(y>>4)*12+Math.floor(u)])+(r()-.5)*28
        d[i++]=b;d[i++]=b-5;d[i++]=b-11;d[i++]=255
      }
      if(first+64===h)c.putImageData(data,0,0)
    })
 })
 const fret=tile(256,c=>{
    c.fillStyle='#fff'
    for(let i=0;i<256;i+=26)c.fillRect(i,0,4,256)
    for(let y of [0,42,208,245])c.fillRect(0,y,256,9)
 })
 const flags=tile(384,c=>{
    const rand=k.rng(1643)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const x=i*128,y=j*128
       c.fillStyle=['#958b7d','#a59c8c','#948e86','#948774','#8b867f'][(i+j*3)%5];c.fillRect(x,y,128,128)
       const g=c.createLinearGradient(x,y,x+18,y+138)
       g.addColorStop(0,'#321f1562');g.addColorStop(.14,'#36271704')
       g.addColorStop(.741,'#f0dbbc1b');g.addColorStop(1,'#42281a47')
       c.fillStyle=g;c.fillRect(x,y,128,128)
       c.fillStyle='#463a2f';c.fillRect(x,y,128,1.38);c.fillRect(x,y,1.42,128)
       c.fillStyle='#c5baaf';c.fillRect(x,y+1.73,128,.96);c.fillRect(x+1.84,y,.84,128)
       for(let n=0;n<37;n++){
          c.fillStyle=n%3?'#2418075f':'#faeae966';c.fillRect(x+128*rand(),y,.739+4.793*rand(),1.946+2*rand())
       }
    }
    for(let i=0;i<5071;i++){
       c.fillStyle=i%7===2?'#231d177a':i%2?'#1716133d':'#eee8d946'
       c.fillRect(rand()*384,rand()*384,.84+1.239*rand()**2,.77+2.13*rand()**3)
    }
 })
 flags.repeat.set(.237,.237);flags.anisotropy=8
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
 const mat=(map,opts)=>new T.MeshStandardMaterial({map,roughness:.85,...opts})
 return {signs,panes,contact,cafeTile:mat(cafeTile),lettering:mat(fascia,{emissiveMap:fascia,emissive:0x655944}),glass:mat(panesTex,{roughness:.38,emissiveMap:panesTex,emissive:0x594d3e}),
    brick:mat(masonry,{vertexColors:true}),rail:mat(fret,{side:T.DoubleSide,alphaTest:.38,color:0x262824}),marquee:mat(welcome,{alphaTest:.43,emissive:0x464341}),
    flags:mat(flags),boards:mat(boards),glow,light:new T.MeshBasicMaterial({color:0xffde93})}
}


// Detail rooms use their own surveyed front coordinate system. Fixture
// footprints determine both the meshes and the clearance around each chair.
const pair=[-1,1],{sin,cos,abs,hypot,round,min,max,atan2,floor}=Math
const stages=(k,...tasks)=>k.phases?k.phases(...tasks):tasks.forEach(fn=>fn())
const specialty=new Set(['123','125','108','129','gennaro','132','148'])
const atriumStep=v=>.154*min(3,max(0,Math.ceil((-v-6.517)/.326)),max(0,Math.ceil((v+12.793)/.326)))
function description(key,width){
 const fittings=[]
 const place=(...item)=>fittings.push(item)
 const plan={key,width,lo:-width*.5+.127,hi:width*.5-.127,doors:[0],fittings,rise:()=>0}
 if(key==='125'){
    Object.assign(plan,{lo:-width*1.5+.226,hi:width*.5-.226,depth:22.627,doors:[0,-width],rise:atriumStep})
    place('bar',-3.302,-3.163,2.81,4.186)
    for(let u of [1.68,-8.258]){
       for(let j=0;j<2;j++)place('table',u,-1.662-j*2.219,1.583,.981,0,j)
    }
    place('marble',2.493,-5.476,.621,.658,-.991)
    place('palm',-8.892,-5.378,.741,.734)
    place('piano',-3.361,-9.434,2.032,2.678)
    for(let s of pair){
       const x=-3.278+s*5.559
       place('sofa',x,-9.447,.917,2.421,-s*H)
       place('cocktail',x-s*1.111,-9.419,.662,.842)
       place('palm',x,-11.201,.734,.771)
    }
    for(let x of [-8.031,1.606]){
       for(let j=0;j<3;j++)place('white',x,-14.855-j*2.566,1.94,1.247,0,j)
    }
    for(let x of [-4.793,-1.957]){
       place('white',x,-15.073,1.996,1.37,0,3)
       place('white',x,-20.123,1.996,1.37,0,2)
    }
    place('flowers',-3.337,-17.622,1.437,1.437)
    for(let x of [-5.061,-1.642])place('olive',x,-17.622,.593,.593)
    place('marble',-6.615,-21.94,.674,.59,.34)
    place('palm',2.104,-21.733,1.009,1.017)
 }
 if(key==='148'){
    // Leave the Grand Street frontage and its own entrance free at the back.
    Object.assign(plan,{lo:-3.809,hi:4.121,depth:7.817})
    place('cases',1.839,-3.826,1.019,5.579,-H)
    place('machines',3.649,-4.044,.688,5.726,-H)
    place('cold',2.554,-.819,1.283,.834,-.383)
    for(let j=0;j<3;j++)place('espresso',-2.361,-1.564-j*1.972,1.775,.846,0,j)
    place('gallery',-3.632,-3.784,.262,6.112,H)
    place('palm',-3.181,-7.053,.711,.803)
    place('queue',.667,-6.561,.433,.387,H)
 }
 if(key==='108'){
    Object.assign(plan,{lo:-3.598,hi:3.604,depth:7.45})
    place('cases',-.441,-4.373,5.863,1.028)
    place('machines',-.048,-6.972,6.485,.719)
    place('cold',2.837,-4.681,1.008,1.49,-.172)
    place('cookies',-3.116,-2.267,.594,2.839,H)
    place('cakes',2.943,-2.184,.979,2.666,-H)
    place('queue',-1.598,-3.149,.481,.48,-2.91)
 }
 if(key==='129'){
    Object.assign(plan,{lo:-width*.5+.224,hi:width*1.5-.214,depth:7.353,doors:[0,width]})
    for(let j=0;j<6;j++){
       const x=[-2.394,1.983,4.438,6.819,10.665,12.004][j]
       if(j<5)place('lampTable',x,-1.51,1.688,.784,0,j)
       if(j!==2&&j!==5)place('lampTable',x,-4.283,1.684,.826,0,j+1)
       if(j!==1&&j!==3&&j!==5)place('lampTable',x,-6.219,1.761,.822,0,j+1)
    }
    place('maitre',4.362,-3.927,1.312,1.153,.107)
    place('palm',-3.443,-6.647,.69,.697)
    place('palm',12.204,-1.097,.716,.744)
    place('cellar',12.322,-4.481,.613,4.421,-H)
 }
 if(key==='132'){
    Object.assign(plan,{lo:-3.638,hi:3.479,depth:14.911})
    place('marina',-2.358,-4.168,2.379,6.219,H)
    for(let j=0;j<4;j++)place('stool',-.943,-1.973-j*1.426,.456,.451,-H,j)
    for(let j=0;j<3;j++)place('supper',1.887,-1.556-j*2.177,1.881,.998,0,j+2)
    for(let t of pair)for(let j=0;j<3;j++)place('supper',t*1.874-.041,-8.309-j*2.117,1.923,.921,0,j+(t>0?1:3))
    place('palm',2.746,-14.11,.813,.861)
    place('palm',-2.957,-13.964,.828,.809)
 }
 return plan
}
function dinnerDoor(k,b,bin,key,i,j,n,slot){
   const p=b.members[bin]
   if(!p)return
   const [ax,az]=p[j],[bx,bz]=p[i],length=hypot(bx-ax,bz-az),width=length/n
   const c=(bx-ax)/length,s=(az-bz)/length,ry=atan2(s,c),C=cos(b.ry),S=sin(b.ry)
   const X=ax+c*width*(slot+.5),Z=az-s*width*(slot+.5)
   const x=(X-b.x)*C-(Z-b.z)*S,z=(X-b.x)*S+(Z-b.z)*C,t=ry-b.ry
   const plan=description(key,width)
   if(key==='125'){
      const base=k.height?.(b.x,b.z)??0
      const door={id:String(bin),x:X,z:Z,c,s,ry,label:'IL CORTILE',title:'Il Cortile',num:125,
        street:'Mulberry Street',manual:true,landmark:true,staff:[],walls:[],kind:'cafe',base,y:base+.02,
        entryY:base+.02,sign:0,head:2.223,h:3.32,depth:plan.depth,w:plan.hi-plan.lo,left:plan.lo,right:plan.hi,
        u:0,seed:1975,j:34,gap:.318}
      ;(k.landmarkRetail??=[]).push(door)
   }
   return {...plan,X,Z,ry,x,z,c:cos(t),s:sin(t)}
}
function dinnerHit(p,x,z,ground){
   const u=(x-p.x)*p.c-(z-p.z)*p.s,v=(x-p.x)*p.s+(z-p.z)*p.c
   if(v>.055||u<p.lo-.118||u>p.hi+.118||v< -p.depth-.092)return
   if(ground)return .02+p.rise(v)
   if(v>-.982)return p.doors.every(a=>abs(u-a)>.638)
   if(u<p.lo+.265||u>p.hi-.265||v<.28-p.depth)return true
   if(p.key==='125'&&(abs(v+6.224)<.322||abs(v+13.029)<.359)&&p.doors.every(a=>abs(u-a)>.911))return true
   for(const [,a,b,w,d] of p.fittings)if(abs(a-u)<w*.5+.135&&abs(b-v)<d*.5+.135)return true
   return false
}
function enamel(k){
 if(k.shared.mulberrySupper)return
 const {T}=k,r=k.rng(1251975),m={}
 function tile(key,N,repeat,rough,draw){
   const t=k.tex(N,N,c=>draw(c,N)),settings={map:t,roughness:rough}
   if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat)}
   if(key==='tin')settings.metalness=.316
   if(key==='vine')Object.assign(settings,{side:T.DoubleSide,alphaTest:.484,emissive:0x151d09})
   if(key==='garden')Object.assign(settings,{emissiveMap:t,emissive:0x67462c})
   m[key]=new T.MeshStandardMaterial(settings)
 }
 function penny(){
   tile('penny',384,.837,.567,(c,W)=>{
      c.fillStyle='#674333';c.fillRect(0,0,W,W)
      for(let i=-1;i<24;i++)for(let j=0;j<24;j++){
         const x=i*16+(j%2)*8+8,y=j*16+8
         c.beginPath();c.ellipse(x,y,7.442,7.51,0,0,2*PI)
         c.fillStyle=(i+2*j)%29===7?'#793f30':['#d39c65','#e9bc8c','#c98754','#cb915f','#d8a475'][floor(r()*5)];c.fill()
         c.beginPath();c.arc(x,y,6.5,PI*.995,PI*1.67);c.strokeStyle='#fff1cd73';c.stroke()
      }
   })
 }
 function gesso(){
   tile('tin',256,1.495,.418,(c,W)=>{
      const paint=c.createLinearGradient(0,0,231,253)
      paint.addColorStop(0,'#a18966');paint.addColorStop(.313,'#604634')
      paint.addColorStop(.641,'#8a6e50');paint.addColorStop(1,'#372320')
      c.fillStyle=paint;c.fillRect(0,0,W,W)
      for(let j of [4,9,23,39]){
         c.lineWidth=5;c.strokeStyle='#241d18';c.strokeRect(j,j,256-2*j,256-2*j)
         c.lineWidth=3;c.strokeStyle='#efdbaf';c.strokeRect(j+2,j+2,255-2*j,255-2*j)
      }
      c.translate(128,128)
      for(let j=0;j<12;j++){
        c.rotate(PI/6)
        c.beginPath();c.ellipse(0,43,11,32,0,0,PI*2)
        c.fillStyle='#97805a';c.fill();c.strokeStyle='#c9a06a';c.stroke()
      }
      c.beginPath();c.arc(0,0,22,0,PI*2);c.fillStyle='#4d3829';c.fill()
   })
 }
 function garden(){
   tile('garden',384,.448,.62,(c,W)=>{
     c.fillStyle='#79503c';c.fillRect(0,0,W,W)
     for(let i=0;i<6;i++)for(let j=0;j<6;j++){
       const x=i*64,y=j*64
       c.fillStyle=['#be7652','#c4805c','#ba704a','#c4825a','#c9805b'][floor(r()*5)]
       c.fillRect(x,y,63,63)
       c.fillStyle='#ffddb64e';c.fillRect(x+1,y+1,62,1)
       c.fillStyle='#6d391d33';c.fillRect(x+62,y,1,63)
       for(let q=0;q<64;q++){
          c.fillStyle=q%2?'#78482313':'#f6c78119'
          c.fillRect(x+r()*61,y+r()*61,2*r(),1+r()*2)
       }
     }
   })
 }
 function leaf(){
   tile('vine',256,0,.83,c=>{
     function stem(x,y,X,Y,d){
       c.strokeStyle='#685126';c.lineWidth=d
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
     }
     stem(128,249,133,72,4)
     for(let j=0;j<13;j++){
        const sx=128+r()*7,sy=237-j*14
        const x=sx+(j%2?-1:1)*(28+r()*57),y=sy-56
        stem(sx,sy,x,y,2.5)
        for(let t=0;t<9;t++){
           const u=t*.116,X=x*u+sx*(1-u),Y=y*u+sy*(1-u)
           c.save();c.translate(X,Y);c.rotate((t%2?-1:1)*r()*1.421)
           c.beginPath();c.moveTo(0,0);c.bezierCurveTo(14,-15,11,-25,2,-32);c.bezierCurveTo(-7,-26,-12,-13,0,0)
           c.fillStyle=['#628739','#536f24','#344920','#779e4b','#547942','#86aa4e'][floor(r()*6)];c.fill()
           c.strokeStyle='#adbb757f';c.lineWidth=1;c.beginPath();c.moveTo(0,-2);c.lineTo(1,-28);c.stroke()
           c.restore()
        }
     }
   })
   m.vine.userData.noShadow=true
 }
 function tinPlate(){
   tile('plate',256,1.687,.213,(c,W)=>{
      const foil=c.createLinearGradient(-11,28,198,248)
      for(let [n,s] of [[0,'#91897c'],[.29,'#d5d2c8'],[.41,'#bbc5cc'],[.66,'#d9d3bc'],[1,'#889494']])foil.addColorStop(n,s)
      c.fillStyle=foil;c.fillRect(0,0,W,W)
      for(let j of [3,13,27,35]){
         c.strokeStyle='#6e6c65';c.lineWidth=5;c.strokeRect(j,j,W-j*2,W-j*2)
         c.strokeStyle='#f7f6ef';c.lineWidth=3;c.strokeRect(j-2,j-2,W-2*j,W-2*j)
      }
      for(let x of [51,205])for(let y of [51,205]){
         c.beginPath();c.arc(x,y,7,0,PI*2);c.fillStyle='#72807a';c.fill()
         c.beginPath();c.arc(x-3,y-2,6,0,PI*2);c.fillStyle='#fffbea';c.fill()
      }
      c.translate(128,128)
      for(let j=0;j<8;j++){
         c.rotate(PI*.25);c.lineWidth=3
         c.beginPath();c.ellipse(0,43,12,38,0,0,PI*2)
         c.fillStyle='#bebaaefd';c.fill();c.strokeStyle='#7d827b';c.stroke()
         c.beginPath();c.ellipse(-2,45,11,32,0,.71,PI*1.54)
         c.strokeStyle='#fffdf0';c.stroke()
      }
      c.beginPath();c.arc(0,0,25,0,PI*2)
      c.fillStyle='#9ea99d';c.fill();c.strokeStyle='#eeecdb';c.stroke()
   })
   Object.assign(m.plate,{metalness:.21,emissiveMap:m.plate.map})
   m.plate.emissive.setHex(0x796c54)
 }
 function porcelain(){
   tile('porcelain',256,.531,.289,(c,W)=>{
      c.fillStyle='#9d785b';c.fillRect(0,0,W,W)
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
         c.fillStyle=['#bca381','#d1b997','#d9c8a7','#d7bd9d','#dbc6a1'][floor(r()*5)]
         c.fillRect(i*64,j*64,63,63)
         c.fillStyle='#fcf2d4';c.fillRect(i*64+1,j*64+1,61,.63)
      }
      for(let j=0;j<1024;j++){
         c.fillStyle=j%2?'#784d3024':'#fff3dd28'
         c.fillRect(r()*W,r()*W,r()*4,1+r())
      }
   })
 }
 function pastrySheet(){
   const t=k.tex(1024,512,c=>{
      function spot(x,y,a,b,t){
         c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=t;c.fill()
      }
      function label(x,y,w,h,t,color,font='Georgia',weight='bold'){
         c.font=weight+' '+h+'px '+font;c.fillStyle=color
         c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
      }
      function border(t,j){c.lineWidth=2;c.strokeStyle=t;c.strokeRect(j,j,256-2*j,128-2*j)}
      for(let i=0;i<16;i++){
         c.save();c.translate((i%4)*256,floor(i/4)*128)
         c.beginPath();c.rect(0,0,256,128);c.clip()
         const tint=['#aa6f35','#c34d25','#d1a064','#7c311a','#ffe3be','#6c3922','#e2b372','#71341d'][i]
         c.fillStyle=i<8?'#54331c':['#f6eedb','#cfa86e','#73402a','#292212','#21201c','#112224','#f4e4bf','#314135'][i-8]
         c.fillRect(0,0,256,128)
         if(i<8){
            for(let j=0;j<3;j++)for(let n=0;n<7;n++){
               const x=n*36+19+r()*4,y=j*36+23+r()*4
               const creme=i===1?'#bfda61':i===2?'#59301a':i===5?'#e5381a':i===7?'#bf732b':'#fff2ca'
               spot(x+1,y+6,18,16,'#1c1009')
               spot(x,y+1,17,16,tint)
               spot(x-1,y-3,15,12,creme)
               for(let a=0;a<8;a++){
                  spot(x+(r()-.5)*21,y+6-19*r(),1.7+r(),1.7+r(),a%2?'#fffce8':i===1?'#668519':'#69341a')
               }
               spot(x-2,y-8,9,1.7,'#fff9db8d')
            }
            c.fillStyle='#d0a476';c.fillRect(0,117,256,11)
            c.fillStyle='#fee4a6';c.fillRect(0,117,256,2)
         }else if(i<11){
            const ink=i===10?'#fff7db':'#4e2316'
            border(ink,8)
            label(128,33,201,17,'LITTLE   ITALY',ink)
            label(128,66,226,38,['Pasticceria','Biscotti','Espresso'][i-8],ink,'Georgia','italic bold')
            label(128,99,185,14,'N E W   Y O R K',ink)
         }else if(i===11||i===12){
            border('#e6bd7f',5)
            label(128,18,198,19,i===11?'DOLCI':'CAFFÈ','#f4d495')
            for(let j=0;j<5;j++){
               const t=(i===11?['Cannoli  •  Ricotta','Pistacchio','Sfogliatelle','Tiramisù','Biscotti']:['Espresso','Macchiato','Cappuccino','Caffè Latte','Affogato'])[j]
               label(106,41+j*16,148,13,t,'#fff7dd')
               label(208,41+j*16,52,12,'•  •  •','#edbf73')
            }
         }else if(i===13){
            const paint=c.createLinearGradient(0,0,0,128)
            paint.addColorStop(0,'#ced7de');paint.addColorStop(.36,'#858c8a')
            paint.addColorStop(.61,'#bdb9ae');paint.addColorStop(1,'#828579')
            c.fillStyle=paint;c.fillRect(0,0,256,128)
            label(128,56,228,61,'Caffè Palermo','#312019','Georgia','italic')
            label(128,52,228,61,'Caffè Palermo','#fffcfa','Georgia','italic')
            label(128,104,175,21,'DESSERTS    •    1973','#302822')
         }else if(i===14){
            border('#6a321a',5)
            label(128,38,213,22,'PASTICCERIA','#7a4835')
            label(128,74,222,31,'La Bella Ferrara','#73341e','Georgia','italic bold')
            label(128,107,219,13,'108   MULBERRY  ST.','#864c3a')
         }else{
            c.fillStyle='#774323'
            for(let j=0;j<12;j++)for(let k=-1;k<7;k++)c.fillRect(k*42+(j%2)*21,j*11,41,10)
            spot(125,59,83,49,'#d9b375')
            spot(125,59,78,45,'#2a5354')
            for(let j=-6;j<=6;j++){
               c.lineWidth=4;c.strokeStyle='#f5ddb2'
               c.beginPath();c.moveTo(127,92);c.lineTo(125+j*8.612,24+abs(j)*4.7);c.stroke()
            }
            label(131,111,190,22,'MULBERRY  ST.','#f5e09b')
         }
         c.restore()
      }
   })
   m.sweets=new T.MeshStandardMaterial({map:t,roughness:.621,emissiveMap:t,emissive:0xa48965})
   const sign=k.tex(768,96,c=>{
      c.font='bold 76px Arial';c.textBaseline='middle';c.textAlign='center'
      c.lineWidth=6;c.strokeStyle='#094447';c.strokeText('CANNOLI KING',384,50,731)
      c.fillStyle='#c5fffd';c.fillText('CANNOLI KING',384,50,731)
      c.lineWidth=2;c.strokeStyle='#2bfeef';c.strokeText('CANNOLI KING',384,50,731)
   })
   m.neon=new T.MeshBasicMaterial({map:sign,alphaTest:.333,color:0x31ffff,side:T.DoubleSide})
   m.neon.userData.noShadow=true
 }
 function sheet(){
   m.glass=new T.MeshBasicMaterial({color:0xc9e6ea,opacity:.316,depthWrite:false,transparent:true,side:T.DoubleSide})
   m.glass.userData.noShadow=true
   m.pearl=new T.MeshStandardMaterial({color:0xf7ece1,emissive:0x38342f,roughness:.478})
   m.silver=new T.MeshStandardMaterial({color:0xf4e7d3,emissive:0x37342f,metalness:.486,roughness:.293})
   m.ivory=new T.MeshBasicMaterial({color:0xffedbc})
   m.caseGlass=new T.MeshBasicMaterial({color:0xffdda2,opacity:.083,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
   m.caseGlass.userData.noShadow=true
   m.green=new T.MeshBasicMaterial({color:0x52f561})
   m.fan=new T.MeshBasicMaterial({color:0x201b17,side:T.DoubleSide})
   m.fan.userData.noShadow=true
   m.fan.customProgramCacheKey=()=>'Mulberry cafe fan'
   m.fan.onBeforeCompile=shader=>{
      shader.uniforms.fanTime=k.time||{value:0}
      // Per-vertex UVs store the world-space offset from each hub. All four
      // fans can turn within a single batch without touching scene objects.
      shader.vertexShader='uniform float fanTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfloat rot=fanTime*2.281;\ntransformed.xz+=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*uv-uv;')
   }
   k.shared.mulberrySupper=m
 }
 stages(k,penny,gesso,garden,leaf,tinPlate,porcelain,pastrySheet,sheet)
}
function supper(k,skin,card,dine,plan){
 const {T,box:B,group:G,plane:P,rod:R}=k,low=k.eco
 const {key,width,hi,lo,depth,doors,rise,fittings}=plan,M=k.shared.mulberrySupper
 const r=k.rng(124*512+(+key||0)),m=new T.Matrix4(),matrix=new T.Matrix4(),q=new T.Vector3()
 const half=(lo+hi)*.5,w=hi-lo,mesh={},art=dine.art
 const walnut=0x4c2b1b,wood=0x7d4426,coal=0x281c17,peach=0xe2d3b9,black=0x201917,
       gilt=0xc99747,vino=0x742c20,cloth=M.pearl,knot=0x875222
 function oval(x,y,z,W,h,d,material,rot=0){
    const body=mesh.bud??=new T.SphereGeometry(1,low?5:7,low?3:5)
    k.add(body,material,m.makeRotationZ(rot).scale(q.set(W,h,d)).setPosition(x,y,z))
 }
 function frond(x,y,z,W,h,yaw,rot=0,lean=0){
    const e=mesh.rotation??=new T.Euler()
    k.add(mesh.leaf??=new T.PlaneGeometry(),M.vine,m.makeRotationFromEuler(e.set(lean,yaw,rot,'YXZ')).scale(q.set(W,h,1)).setPosition(x,y,z))
 }
 function actor(x,z,a,role,seat=0,dy=0){
    if(k.parent===k.scene)return
    const e=k.frame().elements
    ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,atan2(e[8],e[10])+a,e[13]+dy,seat,!!seat,0,false,role])
 }
 function lathe(id,profile,x,y,z,finish,n=10){
    const g=mesh[id]??=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n)
    k.add(g,finish,m.makeTranslation(x,y,z))
 }
 function shade(x,z,w,d,y=.008){
    k.add(mesh.shadow??=new T.PlaneGeometry(1,1),skin.contact,m.makeRotationX(-H).scale(q.set(w,d,1)).setPosition(x,y,z))
 }
 function glow(x,y,z,w){
    k.add(mesh.shadow??=new T.PlaneGeometry(1,1),skin.glow,m.makeScale(w,w,1).setPosition(x,y,z))
 }
 function lamp(x,y,z,top,chair=false){
    const stem=chair?.102:.218
    R(x,y+.093,z,x,top,z,.013,chair?gilt:coal,6)
    const cone=chair?mesh.lamp??=new T.CylinderGeometry(.068,.107,.128,10):mesh.chandelier??=new T.CylinderGeometry(.132,.211,.209,12)
    k.add(cone,M.ivory,m.makeTranslation(x,y,z))
    R(x,y-.101,z,x,y-.086,z,stem,gilt,10)
    R(x,y+.093,z,x,y+.124,z,stem*.723,gilt,10)
    if(!low)glow(x,y,z,chair?.471:.764)
 }
 function greenery(width,indoor=false){
    const radius=width*.42
    lathe('urn',[[.141,.006],[.192,.034],[.141,.113],[.168,.197],[.247,.291],[.251,.337],[.264,.354],[.223,.382],[.201,.356]],0,0,0,indoor?0x805333:0xbe8a6d)
    R(0,.348,0,0,.371,0,.21,coal,9)
    for(let i=0;i<7;i++){
       const a=i*2.386,t=.161+r()*.159,y=1.012+i*.157
       R(0,.337,0,t*cos(a),y,t*sin(a),.014,jade,5)
       frond(t*cos(a),y,t*sin(a),.703,.913,a*.711,.268*cos(a),.863*r())
    }
    shade(0,0,radius*3.5,radius*3.5)
 }
 function sculpture(){
    // A small clothed stone figure set on a turned plinth.
    B(0,.067,0,.611,.127,.544,limestone)
    lathe('socle',[[.276,.018],[.27,.069],[.235,.118],[.193,.144],[.194,.493],[.229,.525],[.269,.562],[.269,.617]],0,.097,0,cloth)
    lathe('gown',[[.04,0],[.24,.013],[.205,.127],[.154,.479],[.126,.72],[.168,.87],[.113,1.044],[.163,1.284],[.112,1.321]],0,.671,0,cloth)
    for(let i=-4;i<=4;i++){
       const a=i*.331
       R(sin(a)*.195,.767,cos(a)*.183,sin(a+.66)*.132,1.514,cos(a+.66)*.153,.034,cloth,6)
    }
    R(.002,1.958,0,.022,2.082,0,.069,cloth)
    oval(.022,2.163,.024,.124,.156,.131,cloth,-.212)
    oval(.057,2.214,-.023,.137,.142,.136,cloth,.092)
    oval(.022,2.139,.149,.021,.028,.018,cloth)
    R(-.136,1.916,0,-.271,1.659,.088,.051,cloth)
    R(-.262,1.661,.082,-.161,1.789,.176,.052,cloth)
    oval(-.162,1.811,.171,.047,.066,.049,cloth)
    R(.141,1.929,0,.198,1.665,.026,.061,cloth)
    R(.201,1.671,.03,.071,1.57,.147,.044,cloth)
    oval(.082,1.568,.146,.046,.063,.044,cloth)
    shade(0,0,.911,.942)
 }
 function arch(x,z,W,yh,d,tone,frame=false){
    const R0=W*.5,band=frame?.153:.088,Y=yh-R0*.637
    for(let i=0;i<17;i++){
       const a=PI*i/17,b=PI*(i+1)/17,
         X=x+(R0+band*.5)*cos(a),Z=Y+(R0+band*.5)*sin(a)*.637,
         u=x+(R0+band*.5)*cos(b),v=Y+(R0+band*.5)*sin(b)*.637
       B((X+u)*.5,(Z+v)*.5,z,hypot(X-u,Z-v)+.014,band,d,i===8?gilt:tone,0,0,atan2(v-Z,u-X))
    }
    for(let s of pair){
       const u=x+s*(R0+band*.5)
       B(u,Y*.5,z,band,Y,d,tone)
       B(u,Y-.092,z,band+.107,.143,d+.057,frame?peach:tone)
       B(u,.187,z,band+.102,.37,d+.071,frame?peach:tone)
    }
 }
 function framed(x,y,z,W,h,i){
    B(x,y,z,W+.083,h+.071,.063,walnut)
    B(x,y,z+.038,W+.039,h+.022,.029,gilt)
    art(i,x,y,z+.061,W,h)
 }
 function cellar(w,d){
    B(0,1.447,0,w-.083,2.873,d-.073,walnut)
    for(let j=-1;j<=1;j++){
       const x=j*w*.303
       art(16+(j+1)%3,x,1.926,d*.5,w*.296,1.557)
       for(let i=0;i<4;i++){
          B(x,1.181+i*.477,d*.51,w*.299,.049,.143,wood)
          B(x,1.151+i*.477,d*.52,w*.267,.012,.045,M.ivory)
       }
    }
    B(0,2.844,0,w,.119,d+.03,wood)
    B(0,2.909,.019,w+.079,.049,d+.073,gilt)
 }
 function bar(w,d){
    G(-.994,0,0,H,()=>cellar(d-.273,.433))
    B(.974,.524,0,.641,1.038,d-.149,wood)
    B(.96,1.079,0,.793,.091,d-.054,walnut)
    B(.961,1.137,0,.721,.039,d-.105,0xc6a06d)
    B(1.279,.951,0,.081,.037,d-.14,gilt)
    R(1.441,.189,-d*.429,1.441,.189,d*.429,.018,gilt,6)
    for(let j=-2;j<=2;j++){
       const z=j*d*.183
       art(36,1.302,.542,z,d*.174,.709,H)
       B(1.34,.532,z+.371,.037,.744,.031,gilt)
       if(j!==0)R(1.269,.187,z,1.441,.187,z,.017,gilt,6)
       if(j%2)art(14,1.107,1.263,z,.211,.245,H)
    }
    B(.279,1.266,1.761,.58,.545,.545,iron)
    B(.421,1.482,1.769,.43,.061,.589,M.silver)
    for(let j of [-1,0,1])R(.53,1.18,1.769+j*.137,.53,1.288,1.769+j*.137,.036,cloth)
    actor(.036,.801,H,'clerk')
    actor(.096,-.975,H,'clerk')
    for(let u of pair)lamp(.907,2.359,u*.981,3.272)
 }
 function cup(x,y,z,tone=cloth){
    lathe('glass',[[.036,.002],[.043,.014],[.012,.022],[.008,.096],[.038,.114],[.046,.144],[.038,.191]],x,y,z,tone,7)
 }
 function chair(x,z,angle,garden,occupant){
    G(x,0,z,angle,()=>{
       const timber=key==='129'?0x563424:garden?0x875332:0x713322
       B(0,.45,0,.456,.077,.454,timber)
       B(0,.492,0,.418,.049,.415,key==='132'?0x203854:key==='129'?0x963626:garden?0x9b6d43:0xad7852)
       for(let a of pair)for(let s of pair){
          const x=a*.174,z=s*.177
          B(x,.235,z,.036,.472,.037,timber,.012,-s*.048,a*.037)
       }
       for(let a of pair)B(.184*a,.689,-.214,.036,.566,.038,timber,0,-.038)
       if(garden){
          B(0,.801,-.228,.368,.268,.036,wood)
          B(0,.803,-.25,.298,.191,.017,0x815637)
       }else if(key==='132'||key==='129'){
          const n=key==='129'?1:2
          for(let i=-n;i<=n;i++)B(i*.14/n,.692,-.226,.033,.423,.029,timber,.012,0,-i*.019)
       }else{
          B(0,.715,-.218,.498,.032,.026,timber,0,0,.664)
          B(0,.716,-.236,.481,.037,.026,timber,0,0,-.664)
       }
       B(0,.942,-.225,.414,.065,.052,timber)
       if(occupant)k.diningSeat?.(0,0,.022,.516,0,true)
    })
 }
 function dinner(garden,i){
    const W=garden?1.036:.751,D=garden?.952:.764,linen=garden?cloth:0x855935
    B(0,.412,0,.112,.728,.117,walnut)
    B(0,.061,0,.472,.078,.419,coal)
    B(0,.781,0,W,.064,D,linen)
    for(let s of pair){
       if(garden){
         const cone=.248+i*.012
         B(0,.792-cone*.5,s*D*.485,W+.014,cone,.031,cloth,s*.012,-s*.081)
         B(s*W*.487,.618,0,.027,.39,D,cloth,0,0,s*.061)
         for(let t of pair)B(s*W*.457,.531,t*D*.416,.078,.537,.063,cloth,.772*t*s,-t*.108,s*.13)
       }
       const u=s*(W*.5-.179)
       R(u,.804,.001,u,.839,.001,.132,cloth,10)
       art(6+((s+2+i)%5),u,.844,0,.238,.228,0,-H)
       B(u,.841,s*.228,.174,.027,.078,0xf3e8d9,.072)
       if(!low){
          for(let t of pair)B(u,.823,t*.159,.166,.012,.016,M.silver)
          cup(u-s*.112,.821,-.237*s,i%2?M.glass:0xf9e8be)
       }
       chair(s*(W*.5+.199),0,-s*H,garden,i%3!==0||s===1)
    }
    if(!low){
       for(let t of pair)R(.039*t,.822,.171,.039*t,.933,.171,.03,t===1?cloth:coal,6)
       if(key==='125')art(14,.002,.948,-.223,.179,.27,-.109)
    }
    if(key==='129'){
       lamp(0,1.184,-.189,.811,true)
       R(0,.813,-.189,0,.861,-.189,.069,gilt)
    }
    if(key==='132'){
       for(let s of pair){
          const u=s*.212
          B(u,.906,.022,.188,.124,.137,cloth,0,-.827,.035)
          cup(u,.823,-.209,M.glass)
       }
       if(i%2===0){
          R(0,.83,.211,0,.859,.211,.181,M.silver)
          oysters(0,.864,.223)
       }else{
          R(0,.821,.177,0,1.061,.177,.024,M.glass)
          R(0,.934,.177,.016,1.195,.157,.009,jade)
          oval(.016,1.215,.157,.051,.068,.048,0xc47b3a)
       }
    }
    shade(0,0,2.245,D*1.619)
 }
 function olive(){
    lathe('treeBox',[[.221,.003],[.281,.273],[.302,.349],[.247,.371]],0,.016,0,0x793e21)
    R(0,.357,0,0,.377,0,.243,walnut,8)
    for(let t of pair){
      const p=(a)=>[t*(.083*a+.483*a*a),.332+2.692*a,.07*sin(a*6.1)+t*.031]
      let old=p(0)
      for(let j=1;j<=9;j++){
         const next=p(j/9)
         R(...old,...next,.062-j*.0047,0x6a482a,6)
         if(j>5){
             const [x,y,z]=next
             for(let n of pair){
               const X=x+.145*t+.266*(r()-.5),Y=2.614+.643*(j-5)/4+.416*r(),Z=z+.794*n*r()
               R(x,y,z,X,Y,Z,.016,0x6c512e,5)
               for(let f of pair)frond(X,Y,Z,.766+r()*.441,.814+r()*.403,f*.933+r(),f*r(),.654)
             }
         }
         old=next
      }
      for(let j=0;j<27;j++){
        const [x,y,z]=p(j/27),a=j*.899
        B(x+.067*cos(a),y,z+.064*sin(a),.027,.039,.028,M.ivory)
      }
    }
    shade(0,0,1.131,1.147)
 }
 function flowers(){
    const clothBody=mesh.clothBody??=new T.CylinderGeometry(.622,.713,.537,28,5),pos=clothBody.attributes.position
    if(!clothBody.userData.pleats){
       for(let i=0;i<pos.count;i++){
          let x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
          const f=1+.036*cos(14*atan2(z,x))*(.6-y)
          pos.setXYZ(i,x*f,y,z*f)
       }
       clothBody.computeVertexNormals();clothBody.userData.pleats=true
    }
    k.add(clothBody,cloth,m.makeTranslation(0,.561,0))
    R(0,.003,0,0,.419,0,.145,walnut,9)
    lathe('vase',[[.092,.004],[.147,.096],[.146,.264],[.063,.361],[.067,.419],[.096,.437]],0,.834,0,M.silver,9)
    for(let j=0;j<(low?14:27);j++){
       const a=j*2.393,x=.376*r()*cos(a),z=.379*r()*sin(a),y=1.576+r()*.353
       R(0,1.202,0,x,y,z,.009,jade,5)
       oval(x,y,z,.096,.08,.096,[0xf2d993,0xf6dec6,0xde8c6a,0xded287][j%4])
       if(j%3===0)frond(x*.666,y-.201,z*.663,.423,.511,a,.341,a*.23)
    }
    for(let i=0;i<9;i++){
       const a=i*2*PI/9,X=.436*cos(a),Z=.436*sin(a)
       R(X,.837,Z,X,1.044,Z,.068,bone,7)
       R(X,1.043,Z,X,1.059,Z,.042,M.ivory,7)
    }
    shade(0,0,2.34,2.32)
 }
 function sofa(){
    B(0,.232,0,2.279,.429,.812,0x603727)
    B(0,.621,-.345,2.296,.747,.173,0x754330,0,-.131)
    for(let s of pair){
      B(s*1.054,.542,.024,.176,.293,.755,0x7a442c)
      B(.475*s,.449,.069,.933,.153,.666,0x925433)
      B(.653*s,.733,-.093,.363,.391,.138,0xc7a16b,0,-.26,.244*s)
    }
    shade(0,0,2.751,1.368)
 }
 function cocktails(){
    R(0,.029,0,0,.743,0,.071,walnut,8)
    R(0,.002,0,0,.059,0,.276,black,12)
    R(0,.704,0,0,.757,0,.331,gilt,14)
    for(let s of pair)cup(.139*s,.761,.042*s,M.glass)
    art(14,0,.867,-.151,.182,.239)
 }
 function piano(){
    const lacquer=0x201b17
    const path=new T.Shape()
    path.moveTo(-.781,.462);path.lineTo(-.776,-.941)
    path.bezierCurveTo(-.774,-1.282,-.055,-1.382,.016,-.931)
    path.bezierCurveTo(.171,-.343,.596,-.65,.774,-.153)
    path.lineTo(.781,.462);path.lineTo(-.781,.462)
    const slab=new T.ExtrudeGeometry(path,{bevelEnabled:false,depth:.227,curveSegments:9})
    slab.rotateX(H).translate(0,.941,0);k.add(slab,lacquer)
    const lid=new T.ExtrudeGeometry(path,{bevelEnabled:false,depth:.043,curveSegments:9})
    lid.rotateX(H).translate(.781,0,0).rotateZ(.367).translate(-.781,.984,0)
    k.add(lid,lacquer)
    R(.611,.922,-.176,.628,1.496,-.147,.027,gilt,6)
    B(-.191,.948,-.144,.974,.017,.971,0xb58b53)
    for(let i=-9;i<=9;i++)B(-.213+i*.041,.961,-.139,.007,.009,.917,walnut)
    B(0,.729,.512,1.563,.093,.343,lacquer)
    for(let i=0;i<52;i++){
       const x=(i-25.5)*.0268
       B(x,.786,.566,.0257,.039,.202,cloth)
       if([0,2,3,5,6].includes(i%7))B(x+.0135,.821,.525,.014,.045,.117,black)
    }
    for(let [x,z] of [[-.655,.384],[.655,.384],[-.492,-.973]]){
       B(x,.374,z,.095,.751,.099,lacquer)
       B(x,.091,z,.132,.163,.131,gilt)
    }
    B(0,1.109,.386,.699,.334,.028,black,0,-.296)
    for(let s of pair){
       B(.162*s,1.112,.409,.307,.271,.014,peach,0,-.294)
       for(let i=0;i<8;i++)B(.161*s,1.019+i*.027,.454-i*.008,.249,.006,.004,coal,0,-.297)
    }
    B(0,.442,1.082,.712,.084,.397,walnut)
    for(let a of pair)for(let s of pair)B(a*.297,.212,1.082+s*.128,.053,.43,.059,wood)
    actor(0,1.096,PI,'keys',.471)
    shade(0,0,2.579,3.397)
 }
 function partition(z,raised){
    const X=-width,Y=raised?3.61:3.474
    for(let [a,b] of [[lo,X-1.158],[X+1.158,-1.158],[1.158,hi]]){
       const x=(a+b)*.5,W=b-a
       B(x,Y*.5,z,W,Y,.174,raised?0xc79d71:0xdfcaab)
       for(let t of pair)G(x,0,z+t*.101,t>0?0:PI,()=>{
          for(let j=0;j<max(1,round(W/1.18));j++){
            const count=max(1,round(W/1.18)),u=W*((j+.5)/count-.5)
            art(36,u,.574,.013,W/count,1.122)
          }
          B(0,1.132,.026,W,.079,.101,wood)
          B(0,1.202,.026,W,.044,.081,gilt)
          if(W>2){
             for(let j of pair)framed(j*.882,2.013,.041,1.038,1.108,raised?j===1?26:28:j===1?29:25)
          }else framed(0,1.962,.041,W*.588,1.083,raised?29:27)
          B(0,2.976,.027,W,.227,.127,walnut)
          if(raised)for(let i=0;i<round(W/.394);i++)frond(W*((i+.5)/round(W/.394)-.5),2.909,.196,.788,.723+r()*.338,.068,PI+r()*.431)
       })
    }
    for(let u of [0,X]){
       B(u,3.416,z,2.53,.274,.199,walnut)
       B(u,3.185,z,2.34,.222,.119,peach)
       arch(u,z,2.177,3.047,.272,wood,true)
       for(let i=-4;i<=4;i++){
          const x=u+i*.244,b=3.017-Math.pow(i/4,2)*.409
          B(x,(3.115+b)*.5,z,.255,3.155-b,.096,peach)
       }
    }
 }
 function drapes(x,s,full=false){
    // Tailored fabric gathered at a brass tieback along each window.
    const N=low?9:17
    if(!mesh.drape){
      const cloth=new T.PlaneGeometry(1,1,N,6),p=cloth.attributes.position,tones=[]
      for(let i=0;i<p.count;i++){
        const v=p.getY(i)+.5,a=p.getX(i),f=abs(v-.333333)*1.5,fold=cos((a+.5)*PI*8-.1)
        p.setXYZ(i,a*(.142+f*.301)+.081*f,v*2.533+.181-.112*f*a,.063*fold*(.61+.39*f)+.071*f)
        const tint=new T.Color(0x8d291c).multiplyScalar(.747-.331*fold)
        tones.push(...tint.toArray())
      }
      cloth.setAttribute('color',new T.Float32BufferAttribute(tones,3))
      cloth.computeVertexNormals()
      mesh.drape=cloth
      mesh.velvet=k.shared.mulberryVelvet??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.863})
    }
    k.add(mesh.drape,mesh.velvet,m.makeRotationY(s>0?PI:0).setPosition(x,0,-.323))
    B(x,1.032,-.32,.166,.067,.124,gilt)
    if(full){
       const u=x-s*.593
       R(u,2.093,-.311,u,3.265,-.31,.009,gilt,5)
       for(let j=0;j<3;j++)frond(u,2.102,-.315,.568,.71,j*1.076,PI-.128)
    }
 }
 function courtFloor(){
    B(half,-.124,-depth*.5,w,.232,depth-.105,walnut)
    P(half,.001,-3.26,w-.073,6.499,M.penny,0,-H)
    P(half,.001,-17.71,w-.056,9.827,M.garden,0,-H)
    for(let [l,t,y] of [[6.517,6.843,.154],[6.843,7.169,.308],[7.169,12.141,.462],[12.141,12.467,.308],[12.467,12.793,.154]]){
        const z=-(l+t)*.5
        B(half,y*.5-.039,z,w-.081,y+.059,t-l-.002,walnut)
        P(half,y+.001,z,w-.126,t-l-.005,skin.boards,0,-H)
        for(let s of pair)B(half,y+.002,z+s*((t-l)*.5-.036),w-.152,.012,.027,gilt)
    }
    for(let x of [0,-width])for(let t of pair)for(let [v,s] of [[-6.517,-1],[-12.793,1]]){
       let u=x+t*1.094
       R(u,.897,v,u,1.362,v+.98*s,.027,gilt,7)
       for(let i of [0,1])R(u,i*.462,v+i*.961*s,u,.886+i*.466,v+i*.961*s,.022,gilt,7)
    }
    B(half,3.522,-6.525,w,.203,13.13,walnut)
    P(half,3.412,-6.554,w-.034,13.031,M.tin,0,H)
    for(let z of [-.37,-3.313,-6.174,-9.454,-12.766]){
       B(half,3.363,z,w-.121,.093,.141,coal)
       B(half,3.331,z,w-.211,.047,.181,gilt)
    }
    for(let s of pair){
       const X=s<0?lo:hi
       B(X,1.716,-6.51,.186,3.531,13.096,peach)
       G(X-.107*s,0,-6.517,-s*H,()=>{
          B(0,1.193,.038,12.956,.117,.071,walnut)
          B(0,1.256,.056,12.941,.023,.086,gilt)
          B(0,3.338,.037,12.941,.082,.136,gilt)
          for(let i=-5;i<=5;i++){
             art(36,i*1.166,.573,.025,1.164,1.145)
             if(i%2)framed(i*1.111,2.122,.062,.926,.939,24+(i+11)%6)
             else if(i){
                B(i*1.111,2.273,.106,.178,.552,.138,gilt)
                B(i*1.111,2.263,.182,.122,.381,.099,M.ivory)
             }
          }
       })
    }
    for(let x of [0,-width])for(let z of [-1.826,-4.542,-8.387,-10.641])lamp(x,z< -6?2.796:2.514,z,3.391)
    for(let x of [0,-width]){
       for(let t of pair){
          drapes(x+t*1.11,-t)
          drapes(x+t*2.779,t,true)
       }
       B(x,3.026,-.17,width+.004,.797,.149,wood)
       for(let i=-4;i<=4;i++)B(x+i*.619,2.719,-.178,.401,.151,.134,0x7a3924,0,0,.226*(i%2))
    }
    partition(-6.224,false)
    partition(-13.029,true)
 }
 function courtRoof(){
    const t=3.649,hh=2.168,l=hypot(w*.5,hh),a=atan2(hh,w*.5),end=-depth+.094,front=-13.146,
          z=(front+end)*.5,D=front-end
    B(half,1.756,end,w,3.793,.16,clay)
    B(half,3.554,end+.041,w-.018,.194,.28,0xdec39c)
    for(let s of pair){
       const x=half+s*w*.25
       B(x,t+hh*.5,z,l-.04,.028,D,M.glass,0,0,-s*a)
       const X=s>0?hi:lo
       B(X,t*.5,z,.182,t,D+.179,clay)
       B(X,t-.093,z,.43,.213,D+.176,0xefd4ad)
       B(X-.19*s,t-.249,z,.112,.134,D+.135,gilt)
       for(let i=0;i<=9;i++){
          const Z=end+D*i/9
          B(x,t+hh*.5+.044,Z,l+.025,.122,.079,0x43524c,0,0,-s*a)
          if(i%3===1){
             R(half,t+.361,Z,X,t-.035,Z,.049,iron)
             R(x,t+.212,Z,x,t+hh*.5,Z,.037,slate)
          }
       }
       for(let j=1;j<4;j++)B(half+s*w*.125*j,t+hh*(1-j*.25)+.033,z,.078,.081,D-.073,0x5a6050,0,0,-s*a)
       for(let i=0;i<9;i++){
          const u=half+s*w*(.5+i)/18
          B(u,t+(hh*(1-(i+.5)/9))*.5,end,w/18-.019,hh*(1-(i+.5)/9),.029,M.glass)
          B(u+s*w/36,t+(hh*(1-i/9))*.5,end,.063,hh*(1-i/9),.061,slate)
       }
       for(let i=0;i<7;i++){
          const u=half+s*(.691+i*.763)
          B(u,3.918,z,.127,.218,.163,iron,0,0,-s*.558)
          B(u-.058*s,3.811,z,.109,.037,.128,skin.light,0,0,-s*.558)
       }
    }
    B(half,t+hh+.062,z,.162,.158,D+.116,slate)
    B(half,4.066,z,w-.797,.056,.083,iron)
    for(let s of pair)R(half+s*3.156,4.079,z,half+s*3.156,4.794,z,.015,iron)
 }
 function alcove(){
    const k=0x975336
    B(0,1.542,.065,1.837,3.076,.077,k)
    art(31,0,1.532,.118,1.657,2.943)
    arch(0,.198,1.606,2.781,.218,0xb3744e)
    B(0,2.918,.186,1.986,.091,.26,0xcc8e66)
    B(0,2.998,.163,2.168,.111,.316,0x975a36)
    B(0,1.284,.189,1.726,.088,.367,0xb67556)
    for(let s of pair)framed(.399*s,1.836,.116,.37,.463,s===1?26:29)
 }
 function brickwork(i){
    const back=i===0,w1=back?w-.261:9.345,x=i<0?lo+.101:i>0?hi-.102:half,z=back?-depth+.182:-17.84
    G(x,0,z,-i*H,()=>{
       const face=new T.PlaneGeometry(w1,3.584),uv=face.attributes.uv,color=new T.Color(0xc07752)
       for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*w1/2.145,uv.getY(j)*1.832)
       const rgb=[]
       for(let j=0;j<4;j++)rgb.push(...color.toArray())
       face.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
       k.add(face,skin.brick,m.makeTranslation(0,1.735,.008))
       B(0,.119,.031,w1-.068,.244,.127,0x875336)
       B(0,2.97,.048,w1-.073,.063,.219,0x995c32)
       B(0,3.149,.023,w1-.044,.118,.234,0xc79163)
       for(let j of [-1,0,1])G(j*w1*.314,0,0,0,alcove)
       for(let j=0;j<round(w1*.988);j++){
          const u=(r()*.541+j+.154)*w1/round(w1*.988)-w1*.5
          frond(u,2.73+r()*.237,.381,.95+r()*.736,.981+r()*.873,.289*r(),PI+.477*(r()-.5),-.046)
          if(j%2)frond(u,2.513,.172,1.217,1.529,r()*.131,.17)
       }
    })
 }
 function pastry(i,x,y,z,W,h,ry=0,rx=0,rz=0){
    const sheet=mesh.label??=new T.PlaneGeometry(),a=sheet.attributes.uv
    for(let j=0;j<4;j++)a.setXY(j,(i%4+(j%2?.989:.011))*.25,1-(floor(i/4)+(j<2?.017:.983))*.25)
    const e=mesh.rotation??=new T.Euler()
    k.add(sheet,M.sweets,m.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).scale(q.set(W,h,1)).setPosition(x,y,z))
 }
 function shellCream(x,y,z,t){
    const shell=mesh.concho??=new T.CylinderGeometry(.034,.038,.142,7,1,true)
    k.add(shell,t===2?0x5e2c14:0xb56b24,m.makeRotationX(H).setPosition(x,y,z))
    for(let i of pair){
       const cream=mesh.cream??=new T.IcosahedronGeometry(.034)
       k.add(cream,t===1?0xdde09e:cloth,m.makeTranslation(x,y,z+.071*i))
       if(i===1)B(x+.009,y+.013,z+.101,.017,.02,.015,t?0x573618:crimson,r())
    }
 }
 function patisserie(length,deep,kind='all'){
    const fixed=key==='108',side=kind==='cakes',slices=side?2:5,U=length/slices
    const freezer=fixed||side?M.silver:walnut,trim=fixed?slate:gilt
    B(0,.219,0,length,.431,deep,freezer)
    B(0,.23,deep*.499,length-.018,.24,.044,slate)
    for(let i=0;i<5;i++)B(0,.135+i*.044,deep*.529,length-.048,.018,.038,M.silver)
    B(0,1.439,-.164,length,.063,deep*.715,M.silver)
    B(0,1.392,.084,length-.07,.039,.044,M.ivory)
    B(0,.92,-deep*.457,length-.041,.966,.066,fixed?bone:wood)
    for(let j=0;j<=slices;j++){
       const x=-length*.5+j*U
       if(j%2===0||j===slices){
          B(x,.807,deep*.475,.035,.77,.035,trim)
          B(x,1.299,deep*.341,.039,.355,.037,trim,0,-.797)
          B(x,.884,-deep*.463,.053,1.105,.086,M.silver)
       }
       if(j===slices)break
       const X=x+U*.5
       for(let i=0;i<3;i++){
          const u=U-.052,y=.452+.307*i
          B(X,y,.015,u,.034,deep*.832,M.silver)
          B(X,y-.028,deep*.322,u-.034,.019,.046,M.ivory)
          if(!fixed)B(X,y+.021,-.165,u-.051,.052,.134,skin.light)
          const row=(i+3*j+1)%8
          for(let q of pair){
             pastry(row,X+q*(u-.058)*.25,y+.027,-.107,(u-.058)*.495,.431,0,-H)
             pastry(row,X+q*(u-.042)*.25,y+.111,-.303,(u-.042)*.495,.174)
          }
          if(!low&&i===2&&j<3&&!side){
             for(let a=-4;a<=4;a++)shellCream(X+a*.102,y+.066,.283,j)
          }else if(side||i===1){
             const cream=mesh.cake??=new T.CylinderGeometry(.151,.153,.13,13)
             for(let t of pair){
                const q=j+i+t,a=X+t*.221,icing=q%3===1?0x743d27:q%3===2?0xf7d996:cloth
                k.add(cream,icing,m.makeTranslation(a,y+.088,.156))
                R(a,y+.152,.156,a,y+.166,.156,.154,q%2?0xa64625:0xffebb8,11)
                if(!low){
                   R(a,y+.072,.156,a,y+.081,.156,.155,q%3?0xb1663a:0xd6a68a,11)
                   const cherry=mesh.cherry??=new T.IcosahedronGeometry(.02)
                   for(let j=0;j<9;j++){
                      const phi=PI*2*j/9
                      k.add(cherry,q%2?cloth:0xb32b1b,m.makeTranslation(a+.121*cos(phi),y+.174,.156+.121*sin(phi)))
                   }
                }
             }
          }else{
             if(low){
                B(X,y+.079,.232,u-.122,.077,.309,row===1?0xd1be66:0xb56830)
                pastry(row,X,y+.084,.394,u-.129,.096)
                pastry(row,X,y+.124,.231,u-.135,.307,0,-H)
             }else{
                const piece=mesh.piece??=new T.IcosahedronGeometry(1)
                for(let q=-4;q<=4;q++){
                   const a=X+q*.101,base=row===1?0xc79c45:row%2?0xb56b32:0x9d5b27
                   k.add(piece,base,m.makeScale(.051,.047,.107).setPosition(a,y+.071,.261))
                   k.add(piece,row===1?0xe3be75:q%2?0x7d462a:cloth,m.makeScale(.047,.024,.103).setPosition(a,y+.101,.267))
                   if(q%3)k.add(piece,crimson,m.makeScale(.017,.018,.019).setPosition(a,y+.124,.294))
                }
             }
          }
          B(X,y+.044,deep*.426,.189,.071,.029,fixed?coal:bone)
          if(!low)B(X,y+.046,deep*.443,.122,.013,.007,fixed?bone:coal)
       }
    }
    P(0,.785,deep*.457,length,.705,M.caseGlass)
    P(0,1.29,deep*.328,length,.356,M.caseGlass,0,-.775)
    for(let s of pair)P(s*length*.493,.923,0,deep*.852,.958,M.caseGlass,H)
    B(0,.431,deep*.469,length+.009,.039,.049,trim)
    B(0,1.134,deep*.454,length-.032,.026,.027,M.silver)
    B(0,1.454,deep*.182,length-.017,.038,.057,trim)
    for(let j=-1;j<=1;j++){
       const x=j*length*.309
       B(x,1.606,-.086,.341,.267,.22,peach)
       pastry(j+9,x,1.61,.039,.332,.257)
       if(!j||low)continue
       for(let i=0;i<3;i++){
          B(x+.341,1.512+i*.083,-.069,.296,.081,.211,cloth)
          B(x+.276,1.509+i*.083,.041,.025,.078,.013,crimson)
       }
    }
    shade(0,0,length+.721,deep*1.963)
 }
 function machines(length,d){
    const w=length-.046
    B(0,.472,0,w,.933,d,0x5b4138)
    B(0,.971,0,w,.074,d+.074,M.silver)
    for(let j=0;j<5;j++){
       const X=w*((j+.5)/5-.5)
       B(X,.491,d*.514,w*.195,.844,.057,M.silver)
       B(X,.82,d*.569,.168,.032,.047,slate)
       if(j===1||j===2){
          B(X,1.368,.06,.956,.683,.465,slate)
          B(X,1.604,.211,.941,.213,.427,M.silver)
          for(let q=-1;q<=1;q++){
             const x=X+q*.235
             B(x,1.611,.437,.093,.084,.033,low?bone:iron)
             B(x,1.436,.349,.069,.119,.078,iron)
             R(x,1.066,.341,x,1.157,.341,.057,cloth)
          }
       }else for(let i=0;i<5;i++){
           B(X,1.046+i*.077,.041,.569,.072,.393,peach)
           B(X-.172,1.049+i*.077,.241,.037,.068,.019,j%2?crimson:jade)
       }
       if(j===0||j===4)art(16+j%3,X,2.347,-.174,w*.198,1.189)
       else pastry(11+j%2,X,2.354,-.163,w*.191,.883)
    }
    B(0,1.927,0,w,.058,d,0x633c1d)
    B(0,2.843,.04,w,.097,d,0xe6d2b3)
    B(0,2.768,d*.434,w-.041,.064,.106,M.ivory)
    if(key==='148'){
       B(0,2.996,.456,w-.159,.199,1.413,cloth)
       B(0,3.136,1.121,w-.187,.059,.088,M.green)
       for(let j=-13;j<=13;j++){
          const x=j*.191
          R(x,2.651,.943,x,2.888,.943,.008,M.silver,5)
          const cup=mesh.cup??=new T.CylinderGeometry(.023,.061,.132,6)
          k.add(cup,M.glass,m.makeTranslation(x,2.643,.944))
          R(x,2.881,.941,x,2.89,.941,.068,M.silver,6)
       }
    }
    for(let s of pair)actor(s*w*.229,.746,.033*s,'clerk')
 }
 function cooling(W,d){
    B(0,1.049,0,W,2.067,d-.196,cloth)
    B(0,1.093,d*.414,W-.121,1.777,.027,black)
    for(let j=0;j<5;j++){
       const y=.387+j*.309
       pastry((5+j)%8,0,y+.121,d*.439,W-.184,.248)
       B(0,y,d*.427,W-.129,.032,.126,M.silver)
       B(0,y+.032,d*.476,W-.168,.017,.023,M.ivory)
    }
    P(0,1.071,d*.492,W-.115,1.734,M.caseGlass)
    B(W*.349,1.291,d*.53,.026,.32,.025,M.silver)
 }
 function cookies(L,D){
    B(0,1.232,-.217,L,2.438,.11,walnut)
    for(let i=0;i<=4;i++){
       const y=.15+.442*i
       B(0,y,-.006,L-.041,.052,D,wood)
       B(0,y-.033,.211,L-.064,.027,.027,M.ivory)
       for(let j=0;j<7;j++){
          const x=L*((.5+j)/7-.5)
          B(x,y+.206,0,.356,.341,.296,peach)
          pastry(8+((j+i)%3),x,y+.207,.162,.349,.333)
       }
    }
    pastry(14,0,2.268,-.131,1.12,.312)
 }
 function coffee(W,d,a){
    B(0,.381,0,.098,.777,.092,slate)
    R(0,.014,0,0,.066,0,.224,M.silver)
    R(0,.731,0,0,.791,0,.389,M.silver,12)
    R(0,.785,0,0,.819,0,.382,peach,12)
    for(let t of pair){
       art(11,t*.185,.824,0,.248,.248,0,-H)
       R(t*.077,.83,-.206*t,t*.077,.914,-.206*t,.037,cloth)
       R(t*.077,.903,-.206*t,t*.077,.918,-.206*t,.029,wood)
       G(t*.61,0,0,-t*H,()=>{
          B(0,.457,0,.392,.068,.419,M.silver)
          for(let s of pair){
             for(let z of pair)B(.149*s,.224,.148*z,.031,.444,.031,M.silver,0,-z*.134,s*.126)
             B(.161*s,.691,-.201,.036,.48,.037,M.silver,0,-.083)
          }
          B(0,.904,-.223,.352,.072,.038,M.silver)
          B(0,.668,-.211,.284,.288,.024,0x6c6c5d)
          if(a===2||t>0)k.diningSeat?.(0,0,.021,.49,0,true)
       })
    }
    shade(0,0,2.143,1.279)
 }
 function veils(x,d){
    if(!mesh.sheer){
       const pane=new T.PlaneGeometry(1,1,18,8),p=pane.attributes.position,tints=[]
       for(let i=0;i<p.count;i++){
          const y=p.getY(i)+.5,u=p.getX(i),wave=cos((u+.5)*16*PI+1)
          const width=.119+.806*min(1,abs(y-.25)*1.431)
          p.setXYZ(i,u*width,1.843*y+.648,wave*.048*width)
          const tone=new T.Color(0xffe9c6).multiplyScalar(.771+.221*wave)
          tints.push(...tone.toArray())
       }
       pane.setAttribute('color',new T.Float32BufferAttribute(tints,3))
       pane.computeVertexNormals()
       mesh.sheer=pane
    }
    const silk=k.shared.mulberryVelvet??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.863})
    k.add(mesh.sheer,silk,m.makeScale(d,1,1).setPosition(x,0,-.259))
    B(x,1.109,-.261,.181,.068,.099,gilt)
 }
 function flowerFront(){
    // Low flowering boxes sit on the cornice. The separate terrace
    // frontage owns the hanging baskets, pilasters and corner chandelier.
    const garden=window.CityBotanicals?.(k)
    for(let x of [2.314,6.261,10.262]){
       B(x,3.693,.334,1.528,.191,.278,0x604b2d)
       B(x,3.789,.348,1.573,.046,.313,0x8c6644)
       for(let s of pair)B(x+s*.471,3.653,.412,.082,.177,.216,iron)
       if(garden){
          garden.spray(4,x,3.739,.344,1.663,.446,x*.014,2)
          garden.spray(5,x,3.803,.488,1.59,.371,x*.009,2)
          garden.spray(0,x-.377,3.786,.413,.694,.402,x*.041,2)
       }else{
          for(let s of pair)frond(x+s*.33,3.802,.474,.822,.472,.094,PI+.113)
       }
       for(let i=0;i<6;i++){
          const y=3.855+.077*sin(i*4.875+x),u=x+.588-i*.212
          oval(u,y,.512,.063,.058,.059,[0xcd2341,0xffdacb,0xcf6351][i%3])
       }
    }
    B(hi,2.144,.199,.119,.237,.129,gilt)
    R(hi,2.02,.257,hi,2.187,.463,.018,coal,6)
    oval(hi,2.291,.473,.112,.155,.111,M.ivory)
    if(!low)glow(hi,2.251,.579,.439)
 }
 function maitre(){
    B(0,.5,.176,1.127,.978,.433,wood)
    B(0,1.036,.179,1.237,.071,.526,walnut)
    art(36,0,.499,.406,1.038,.884)
    B(0,.886,.439,.821,.027,.04,gilt)
    B(.043,1.102,.181,.441,.054,.421,cloth,.086)
    art(12,.046,1.135,.168,.412,.403,.086,-H)
    lamp(.453,1.433,.119,1.066,true)
    actor(-.079,-.329,-.086,'clerk')
    shade(0,0,1.553,1.261)
 }
 function marina(length,D){
    G(0,0,-.85,0,()=>cellar(length-.123,.442))
    for(let j=0;j<5;j++)B((j-2)*length*.183,1.657,-.552,.028,2.287,.034,M.ivory)
    B(0,.524,.551,length-.036,1.008,.763,0x3d241c)
    B(0,1.079,.546,length,.095,.936,wood)
    B(0,1.137,.546,length-.044,.036,.877,0xc7914f)
    B(0,1.048,.968,length+.031,.039,.069,gilt)
    B(0,.195,1.057,length-.271,.037,.047,gilt)
    for(let j=-2;j<=2;j++){
       const x=j*1.081
       art(36,x,.506,.951,.977,.923)
       B(x+.525,.551,.975,.066,.979,.061,walnut)
       B(x,1.168,.716,.733,.023,.462,0x412f1c)
       B(x-.166,1.191,.532,.273,.028,.142,cloth,.146)
       cup(x+.17,1.172,.619,M.glass)
       if(j%2===0){
          R(x,2.386,.476,x,3.373,.476,.022,coal)
          lathe('dome',[[.211,.008],[.203,.039],[.169,.123],[.095,.161],[.047,.209],[.04,.288]],x,2.271,.476,M.silver)
          R(x,2.26,.479,x,2.29,.479,.198,M.ivory)
          glow(x,2.279,.491,.781)
       }
       if(j%2){
          R(x,1.156,.446,x,1.279,.446,.187,gilt,9)
          R(x,1.265,.446,x,1.302,.446,.209,M.silver,10)
          oysters(x,1.307,.446)
       }
    }
    actor(1.37,-.194,.032,'clerk')
    actor(-1.433,-.165,-.175,'clerk')
    shade(0,0,length+.644,2.677)
 }
 function oysters(x,y,z){
    for(let i=0;i<5;i++){
       const a=i*PI*.4
       const X=x+cos(a)*.117,Z=z+sin(a)*.114
       oval(X,y+.022,Z,.064,.028,.042,0x665849)
       oval(X,y+.043,Z,.061,.018,.039,cloth)
       oval(X,y+.059,Z,.034,.011,.022,0xb59772)
    }
    R(x,y+.007,z,x,y+.052,z,.046,slate)
    R(x,y+.043,z,x,y+.057,z,.038,0x9a2816)
    oval(x+.147,y+.071,z+.065,.047,.033,.029,0xf3d535)
 }
 function fan(x,z){
    R(x,2.917,z,x,3.374,z,.037,iron,8)
    R(x,2.793,z,x,2.954,z,.119,iron,10)
    R(x,2.761,z,x,2.824,z,.072,gilt,8)
    const e=k.frame().elements
    for(let i=0;i<4;i++){
       const a=i*H+z*.383
       if(low){B(x+.351*cos(a),2.848,z-.351*sin(a),.539,.034,.143,coal,a,.188);continue}
       const p=mesh.blade??=new T.PlaneGeometry(),v=p.attributes.position,u=p.attributes.uv
       for(let j=0;j<4;j++){
          const dx=j%2?.653:.076,dz=(j<2?-1:1)*(j%2?.084:.041)
          const X=dx*cos(a)+dz*sin(a),Z=-dx*sin(a)+dz*cos(a)
          v.setXYZ(j,X,dz*.226,Z)
          u.setXY(j,e[0]*X+e[8]*Z,e[2]*X+e[10]*Z)
       }
       k.add(p,M.fan,m.makeTranslation(x,2.851,z))
    }
 }
 function frosted(){
    const W=width-.207
    B(0,3.159,.242,W,.714,.226,slate)
    pastry(13,0,3.176,.368,W-.331,.666)
    B(0,2.808,.479,W-.086,.084,.567,slate)
    for(let j=-4;j<=4;j++){
       R(j*.894,2.752,.534,j*.894,2.781,.534,.111,M.ivory)
       if(!low)glow(j*.894,2.711,.534,.597)
    }
    for(let s of pair){
       B(s*2.817,2.558,.454,.022,.483,.039,coal)
       for(let j of [1.084,3.164]){
          const x=s*j
          B(x,1.811,.254,.236,1.594,.181,slate)
          B(x,1.968,.377,.144,.723,.152,M.ivory)
          B(x,1.946,.447,.186,.824,.044,M.glass)
          if(!low)glow(x,1.972,.51,.917)
       }
    }
    const f=mesh.shadow??=new T.PlaneGeometry()
    k.add(f,M.neon,m.makeScale(5.995,.561,1).setPosition(0,2.418,.494))
 }
 function room(){
    const palermo=key==='148',oven=key==='108',rossa=key==='129',ocean=key==='132'
    B(half,-.113,-depth*.501,w,.209,depth-.033,slate)
    P(half,.001,-depth*.501,w-.063,depth-.03,rossa?M.penny:palermo?M.porcelain:ocean?skin.boards:skin.cafeTile,0,-H)
    B(half,3.519,-depth*.5,w+.049,.323,depth+.112,0xd9cbb9)
    B(half,3.103,-.156,w+.011,.623,.189,palermo?slate:oven?peach:walnut)
    B(half,3.314,-.217,w-.044,.072,.194,palermo?M.silver:gilt)
    if(!ocean)P(half,3.344,-depth*.5,w-.035,depth-.029,rossa?M.tin:M.plate,0,H)
    for(let j of pair){
       const x=j<0?lo:hi
       if(rossa&&j<0){
          // The Hester frontage wraps the dining room. This door stays
          // closed, but daylight and a view into the room pass through.
          G(x-.121,0,-3.816,-H,()=>{
             B(0,.246,0,7.494,.483,.113,0x925a38)
             B(0,.493,-.041,7.433,.136,.251,wood)
             B(0,3.012,-.033,7.469,.757,.155,wood)
             B(0,2.654,-.106,7.347,.063,.136,gilt)
             for(let s of pair){
                B(s*3.639,1.489,-.014,.226,2.864,.27,wood)
                B(s*1.767,1.471,-.198,.064,2.697,.069,knot)
                for(let t of [1.379,2.626])veils(s*t,1.254)
             }
          })
          continue
       }
       B(x,1.696,-depth*.498,.123,3.474,depth-.029,rossa?0xe1c29a:ocean?peach:0xf1e7d9)
       B(x-j*.069,.114,-depth*.5,.158,.227,depth-.084,coal)
       B(x-j*.071,1.171,-depth*.5,.172,.1,depth-.172,rossa?gilt:wood)
       B(x-j*.077,3.245,-depth*.5,.198,.14,depth-.216,walnut)
       if(ocean)G(x-j*.071,0,-depth*.498,-j*H,()=>{
          B(0,2.226,.009,depth-.135,2.042,.048,0x243550)
          B(0,1.242,.083,depth-.261,.067,.128,peach)
          for(let i=-3;i<=3;i++){
             const u=i*1.996
             if(i%2===0){
                B(u,2.138,.078,1.097,1.189,.088,gilt)
                B(u,2.142,.137,.996,1.091,.041,0x75908c)
                B(u,2.146,.162,.955,1.052,.019,M.glass)
                frond(u-.288,2.639,.19,.648,.391,.072,PI+.309)
             }else framed(u,2.038,.092,.874,1.012,24+(i+3)%6)
          }
       })
    }
    B(half,1.713,-depth,w,3.471,.144,rossa?0xd4ae79:palermo?0xeeede7:peach)
    B(half,.138,-depth+.114,w-.106,.278,.144,walnut)
    B(half,3.146,-depth+.153,w-.128,.157,.171,rossa?wood:bone)
    if(palermo){
       const z=-depth+.147
       B(-1.076,1.297,z,1.254,2.575,.122,slate)
       B(-1.074,1.238,z+.089,1.058,2.404,.084,peach)
       B(-.764,1.118,z+.161,.132,.067,.094,walnut)
       B(-1.067,2.635,z+.053,.369,.168,.083,crimson)
       framed(.717,1.946,z,.934,1.322,27)
       framed(-2.671,1.707,z,.751,.972,26)
       for(let x of [-1.841,1.689])for(let v of [-1.849,-5.389])fan(x,v)
       for(let v of [-1.613,-4.116,-6.564]){
          R(-.22,2.661,v,-.22,3.325,v,.021,slate)
          R(-.22,2.387,v,-.22,2.697,v,.321,M.ivory,15)
          for(let t of pair)R(-.22,2.54+t*.146,v,-.22,2.57+t*.146,v,.328,gilt,15)
          if(!low)glow(-.22,2.417,v,.829)
       }
       frosted()
    }else if(oven){
       pastry(14,0,2.367,.233,1.599,.491)
       for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
          const x=i*1.976,v=-2.141-j*3.361
          B(x,3.268,v,1.484,.078,.459,slate)
          B(x,3.213,v,1.389,.062,.382,M.ivory)
          B(x,3.171,v,1.438,.023,.039,iron)
       }
       G(-3.447,0,-4.178,H,()=>{for(let i=0;i<3;i++)framed(i*1.203-1.204,2.317,.021,.686,.633,25+i)})
    }else if(rossa){
       for(let i=0;i<8;i++){
          const x=lo+(i+.5)*w/8
          B(x,.591,-depth+.121,w/8-.032,1.148,.111,walnut)
          art(36,x,.582,-depth+.191,w/8-.084,1.102)
          B(x,1.217,-depth+.139,w/8,.084,.139,gilt)
          framed(x,2.124,-depth+.122,.947,1.213,24+i%6)
          lamp(x,2.615+.012*(i%3),-5.31,3.356)
       }
       for(let x of [0,width]){
          const d=(width-1.693)/6
          for(let s of pair)for(let j=0;j<3;j++){
             const X=x+s*(.847+d*(j+.5))
             veils(X,d)
          }
          B(x,2.818,-.221,width-.051,.273,.148,knot)
          B(x,2.671,-.234,width-.085,.036,.156,gilt)
          lamp(x,2.477,-1.456,3.311)
       }
       for(let i=0;i<7;i++){
          const x=lo+(i+.5)*w/7+.074
          B(x,3.281,-depth*.5,.134,.164,depth-.21,wood)
          B(x,3.194,-depth*.501,.143,.041,depth-.32,gilt)
       }
       flowerFront()
    }else if(ocean){
       G(half,0,-depth+.196,0,()=>cellar(w-.569,.465))
       B(half,2.456,-depth+.515,2.172,.762,.184,0x2c424c)
       card(key,half,2.437,-depth+.621,2.007,.616)
       for(let i=-2;i<=2;i++)for(let j=0;j<6;j++){
          if(abs(i)===1)continue
          const x=i*1.209,v=-1.302-j*2.441
          R(x,3.309,v,x,3.379,v,.096,gilt,9)
          R(x,3.287,v,x,3.314,v,.071,M.ivory,9)
       }
       for(let s of pair){
          const x=s*2.077
          B(x,1.588,-.168,1.487,1.851,.106,wood)
          pastry(15,x,1.578,-.23,1.394,1.771,PI)
          pastry(15,x,1.582,-.1,1.376,1.754)
       }
       for(let v of [-3.311,-8.119,-12.953])fan(.171,v)
       for(let j=-5;j<=5;j++)frond(j*.62,2.557,.474,.993,.691,.037,PI+.167)
    }
 }
 function furniture([type,x,z,W,d,a=0,i=0]){
    G(x,rise(z),z,a,()=>{
       if(type==='bar')bar(W,d)
       else if(type==='marble')sculpture()
       else if(type==='palm')greenery(W,true)
       else if(type==='white'||type==='table')dinner(type==='white',i)
       else if(type==='olive')olive()
       else if(type==='flowers')flowers()
       else if(type==='piano')piano()
       else if(type==='sofa')sofa()
       else if(type==='cocktail')cocktails()
       else if(type==='cases'||type==='cakes')patisserie(abs(a)>.5?d:W,abs(a)>.5?W:d,type)
       else if(type==='machines')machines(abs(a)>.5?d:W,abs(a)>.5?W:d)
       else if(type==='cookies')cookies(d,W)
       else if(type==='cold')cooling(W,d)
       else if(type==='gallery')for(let j=0;j<8;j++){
          const X=((j+.5)/8-.5)*d
          framed(X,1.965,.019,.673,.821,24+j%6)
          framed(X,2.731,.022,.541,.447,24+(j+3)%6)
       }
       else if(type==='espresso')coffee(W,d,i)
       else if(type==='queue')actor(0,0,0,'browse')
       else if(type==='maitre')maitre()
       else if(type==='cellar')cellar(d,W)
       else if(type==='supper'||type==='lampTable')dinner(false,i)
       else if(type==='stool'){
          for(let t of pair)for(let j of pair)B(.157*t,.367,.179*j,.038,.771,.038,walnut,0,-j*.085,t*.057)
          B(0,.771,0,.436,.066,.418,wood)
          B(0,.817,0,.413,.043,.411,0x213040)
          for(let s of pair)B(.186*s,.958,-.191,.036,.393,.031,walnut)
          B(0,1.126,-.19,.412,.139,.044,wood)
          B(0,.293,.182,.369,.033,.037,gilt)
          if(i===1||i===3)k.diningSeat?.(0,0,.01,.836,0,true)
          shade(0,0,1.052,1.093)
       }
       else if(type==='marina')marina(d,W)
    })
 }
 const jobs=[]
 if(key==='125')jobs.push(courtFloor,courtRoof,...[-1,0,1].map(i=>function walls(){brickwork(i)}))
 else jobs.push(room)
 stages(k,...jobs,...fittings.map(piece=>function dining(){furniture(piece)}))
}
// A short row on Mulberry by the Hester crossing. Use the same sheet
// across both sides of the junction, including the open festival trim.
const napoli=new Set(['napoli','130','191h']),gennaro=new Set(['129','gennaro','193'])
const bella=new Set(['bella','127','182','184'])
function terrazza(key){return napoli.has(key)||gennaro.has(key)||bella.has(key)}
function chairsAt(key,w){
 if(key==='130'||key==='napoli')return [-.399,-.192,.192,.399].map(v=>v*w)
 if(key==='129')return [-.289,.207,.403].map(v=>v*w)
 if(key==='gennaro')return [-.403,-.207,.207,.403].map(v=>v*w)
 if(key==='bella'||key==='127')return [-.282*w,.282*w]
 return null
}
function hesterSheet(k,phase=fn=>fn(),texture=k.tex){
 const {T}=k,tasks=[],cells={},rnd=k.rng(583725)
 const W=1024,H=880
 const atlas=texture(W,H,c=>{
    const gold='#edc485',black='#201b1c',coral='#a93120',white='#fff3d7'
    const line=(points,tone,d=1)=>{
       c.strokeStyle=tone;c.lineWidth=d;c.beginPath()
       for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
       c.stroke()
    }
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    const text=(s,x,y,w,h,color,font='Georgia',weight='bold')=>{
       c.font=weight+' '+h+'px '+font;c.fillStyle=color;c.fillText(s,x,y,w)
    }
    function cell(key,x,y,w,h,fill,fn){
       cells[key]=[x+1.7,y+1.7,w-3.4,h-3.4]
       tasks.push(function chalkLettering(){
          c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
          c.textBaseline='middle';c.textAlign='center'
          if(fill)rect(0,0,w,h,fill)
          fn(w,h)
          if(fill)for(let i=0;i<w*h/218;i++)rect(rnd()*w,rnd()*h,rnd()*3.27,rnd()*2.78,i%3?'#fdf1c71d':'#311a1139')
          c.restore()
       })
    }
    // A shadow cord and two offsets of chopped metallic foil break up
    // the silhouette of each strand without thousands of radial meshes.
    for(let i=0;i<4;i++){
      cell('foil'+i,0,i*90,544,90,null,()=>{
         const tones=[['#ac1416','#cd1e16','#ec2710','#f2763c','#961110'],['#fff5e8','#dfd9cf','#a7958e','#fffef2','#f3f2e8'],['#11774b','#17632d','#23542b','#5ba849','#0b482e'],['#845634','#d99835','#fcd354','#fff0a7','#a56b27']][i]
         for(let x=-2;x<550;x+=3)rect(x,33+rnd()*3,4,24,tones[4])
         for(let j=0;j<936;j++){
            const x=rnd()*551-4,pick=rnd()*5|0,y=43+rnd()*6
            line([x,y,x+(rnd()-.5)*36,y+(j%2?1:-1)*(18+rnd()*27)],tones[pick],2.16+rnd()*3)
         }
         line([0,38,544,56],'#3d231e55',1.934)
         line([0,50,544,37],'#f6d89966',2.536)
      })
    }
    for(let i=0;i<3;i++){
       cell('cane'+i,546+i*159,0,157,190,null,(w,h)=>{
          const c1=['#a65532','#cba261','#42332c'][i],c2=['#632813','#895122','#161315'][i]
          c.save()
          c.beginPath();c.ellipse(78,92,67,86,0,0,PI*2);c.clip()
          rect(0,0,w,h,c1)
          for(let j=-22;j<22;j++){
             line([j*11,0,j*11+147,h],c2,5.36)
             line([j*11,0,j*11-147,h],i===2?'#95826f':gold,3.53)
             line([j*11+2,0,j*11-145,h],'#281b184a',1.73)
          }
          c.restore()
          for(let r=0;r<4;r++){
             c.beginPath();c.ellipse(78,92,69-r*2,87-r*2,0,0,PI*2);c.lineWidth=3.67
             c.strokeStyle=[c2,c1,i===2?'#7b664f':'#d9975f',c2][r];c.stroke()
          }
       })
    }
    cell('dawn',546,192,244,168,'#973715',(w,h)=>{
       const sky=c.createLinearGradient(0,0,0,99)
       sky.addColorStop(0,'#517994');sky.addColorStop(1,'#f5ac69');rect(0,0,w,118,sky)
       for(let j=0;j<10;j++){
          const x=j*25,y=29+Math.abs(j-5)*5+rnd()*17
          rect(x,y,24,116-y,['#664036','#bf8356','#52372c','#ba6143'][j%4])
          for(let f=0;f<4;f++)for(let t=0;t<3;t++)rect(x+3+7*t,y+6+f*14,4,9,rnd()>.27?'#372621':'#f7cb86')
       }
       for(let j=0;j<14;j++)rect(j*18,97,16,21,j%2?'#99462a':'#e3a06e')
       line([0,104,122,87,244,109],'#e6a862',3)
       text('Da Gennaro',122,143,222,39,white,'"Brush Script MT",Georgia','italic')
    })
    cell('breakfast',793,192,54,255,'#8e231b',(w,h)=>{
       ;[...'BREAKFAST'].forEach((s,i)=>text(s,27,19+i*27,43,25,white))
    })
    cell('chalk',849,192,174,254,'#1e282c',(w,h)=>{
       rect(4,3,w-8,2,gold);text('Brunch',87,28,142,37,white,'Georgia','italic')
       text('SPECIALS',87,61,152,21,'#eace89')
       for(let [j,t] of ['Frittata','Piccata','Bucatini','Linguine','Tiramisu'].entries()){
          const y=98+j*31
          text(t,63,y,101,20,'#eae1d1','Georgia','italic')
          text(22-j,143,y,38,18,'#a6d4cd')
          line([18,y+14,158,y+11],'#ece3c46e')
       }
    })
    cell('valanceNap',0,362,542,84,black,()=>{
       text('Ristorante',75,42,124,24,gold,'Georgia','italic')
       text('CAFFÈ NAPOLI',275,41,243,38,gold)
       text('Little Italy',468,42,107,24,gold,'Georgia','italic')
       for(let y of [6,77])line([0,y,542,y],gold,2)
    })
    cell('valanceGen',0,448,542,81,'#b33927',()=>{
       text('Ristorante Da Gennaro',266,43,492,49,white,'"Brush Script MT", Georgia','italic')
       line([0,6,542,6],gold,3)
    })
    cell('valanceBella',0,531,542,84,'#1f1b1c',()=>{
       text('Casa Bella',267,39,469,70,white,'"Brush Script MT",Georgia','italic')
       line([0,8,542,8],'#a89676',1.67)
    })
    cell('awning',0,617,542,151,'#a82925',(w,h)=>{
       for(let j=0;j<8;j++){
          const x=j*w/8,g=c.createLinearGradient(x,0,x+w/8,0)
          g.addColorStop(0,'#321119a2');g.addColorStop(.377,'#ff863e24');g.addColorStop(1,'#440b173a')
          rect(x,0,w/8,h,g);rect(x+1,0,1.7,h,'#f17e586e')
       }
       for(let j=0;j<44;j++)rect(rnd()*w,0,rnd()*7,153,j%2?'#a7201431':'#c468331e')
       line([0,h-9,w,h-9],'#59121a89',3.6)
    })
    cell('pasta',546,448,156,320,'#f4e1bf',(w,h)=>{
       text('DA GENNARO',78,30,131,20,'#822114')
       rect(11,47,w-22,1,'#521612')
       for(let j=0;j<4;j++){
          text(['Antipasti','Pasta','Secondi','Vini'][j],78,63+65*j,129,17,'#643023','Georgia','italic')
          for(let t=0;t<5;t++){
            const y=77+65*j+t*7
            rect(12,y,79+rnd()*30,2,'#58332b');rect(128,y,14,2,'#592e23')
          }
       }
    })
    cell('cafe',704,448,160,320,'#161516',(w,h)=>{
       for(let x of [5,154])rect(x,3,2,314,gold)
       text('CAFFÈ',81,30,122,24,gold)
       text('NAPOLI',81,61,133,35,white)
       for(let j=0;j<8;j++)text(['Cappuccino','Espresso','Aperitivo','Vino Rosso','Pasta','Cannoli','Gelato','Dolci'][j],80,101+j*27,126,18,j%2?white:gold,'Georgia','italic')
    })
    // The two little green enamel blades share the lower edge of the cloth sheet.
    for(let [j,[name,en]] of [['hesterPlate','HESTER'],['mulPlate','MULBERRY']].entries()){
       cell(name,340*j,770,337,106,'#087451',(w,h)=>{
          c.lineWidth=3;c.strokeStyle='#eff4db';c.strokeRect(6,6,w-12,h-12)
          text(en,143,54,249,62,'#f9f7ed','"Arial Narrow",Arial')
          text('ST',299,37,46,39,'#f1f1db','"Arial Narrow",Arial')
          rect(278,58,42,3,'#f2f2e8')
          line([10,97,333,96],'#12332868',3)
       })
    }
    for(let j of [0,1])cell(j?'right':'oneway',680+172*j,770,170,104,'#17191a',(w,h)=>{
       c.scale(.5,1)
       c.fillStyle='#f1ede5';c.beginPath()
       for(let [u,v] of [[5,52],[82,7],[82,21],[327,21],[327,83],[82,83],[82,97]])c.lineTo(j?340-u:u,v)
       c.closePath();c.fill()
       text('ONE WAY',j?153:185,56,253,47,'#121516','"Arial Narrow",Arial')
       c.lineWidth=3;c.strokeStyle='#e7e5d9';c.strokeRect(5,4,329,h-8)
    })
    cell('canopy',866,448,157,320,null,(w,h)=>{
       const g=c.createLinearGradient(0,0,0,h)
       g.addColorStop(0,'#47121b');g.addColorStop(.366,'#aa2534');g.addColorStop(.932,'#da3343');g.addColorStop(1,'#9c1a2b')
       rect(0,0,w,h,g)
       for(let j=0;j<770;j++)rect(rnd()*w,rnd()*h,1.209,rnd()*4,j%2?'#fffbe621':'#390d1a27')
       line([0,3,w,3],'#ef705c',5)
    })
 })
 for(let job of tasks)phase(job)
 phase(function terracePublish(){atlas.needsUpdate=true})
 const fabric=new T.MeshStandardMaterial({map:atlas,side:T.DoubleSide,alphaTest:.41,roughness:.686,emissiveMap:atlas,emissive:0x36302a})
 return {W,H,atlas,fabric,cells}
}
function prepare(lots,northSection,b){
 const cs=cos(b.ry),sn=sin(b.ry),walk=[],walls=[]
 for(let [bin,h,n,c,...faces] of lots){
    if(!b.members[bin])continue
    const points=b.members[bin].map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
    if(points.at(-1)[0]===points[0][0]&&points.at(-1)[1]===points[0][1])points.pop()
    const cut=new Set(),runs=[]
    if(bin===1002653)cut.add(3)
    for(let [start,end,bays,names,rail] of faces){
       const list=names.split(' ')
       if(list.some(q=>fronts[q][6]||q==='193'||q==='bella'||q==='130'||cornerTrade.has(q)))for(let i=start;i!==end;i=(i+1)%points.length)cut.add(i)
       const [x,z]=points[start],[u,v]=points[end],w=hypot(u-x,v-z),yaw=-atan2(z-v,x-u)
       const X=(x+u)*.5,Z=(z+v)*.5,span=w/list.length
       const pad=abs(x-u)>abs(z-v)?1.302:northSection?2.436:X>0?1.233:2.13
       runs.push({X,Z,yaw,w,list,span,pad,bays,rail})
       for(let i=0;i<list.length;i++){
         const key=list[i],off=(i+.5-list.length/2)*span,cs=cos(yaw),sn=sin(yaw)
         walk.push({X:X+off*cs,Z:Z-off*sn,cs,sn,span,key,pad,terrace:chairsAt(key,span),ring:fronts[key][6]?points:null})
       }
    }
    walls.push({bin,h,n,c,points,cut,runs})
 }
 return {walk,walls,plans:[]}
}
// At the Canal gateway both projecting hoods, the returns on Mulberry
// and the small street details are visible together at eye height.
const cornerTrade=new Set(['199','201','102','104','203','205','107'])
function canalCorner(k){
 if(k.shared.canalCorner)return
 const {T}=k,cells={},jobs=[],rnd=k.rng(220823)
 const map=k.tex(1024,1024,c=>{
   const navy='#111f39',cream='#f4ede0',ochre='#f1d49d',red='#c12015',forest='#185341',black='#181917'
   const box=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
   const text=(s,x,y,w,h,v=cream,font='Arial',weight='bold')=>{
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
      c.font=weight+' '+h+'px '+font;c.fillText(s,x,y,w)
   }
   const line=(points,col,w=3)=>{
      c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
      c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   function patch(name,x,y,w,h,bg,fn){
      cells[name]=[x+2,y+2,w-4,h-4]
      jobs.push(function cornerLettering(){
         c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
         box(0,0,w,h,bg)
         fn()
         for(let j=0;j<w*h/214;j++)box(w*rnd(),h*rnd(),2.83*rnd()**2,.63+1.648*rnd(),j%2?'#fff0dd20':'#39261927')
         const lip=c.createLinearGradient(0,0,0,h)
         lip.addColorStop(0,'#18171962');lip.addColorStop(.124,'#ffffff03')
         lip.addColorStop(.781,'#ffffff05');lip.addColorStop(1,'#2416105d')
         box(0,0,w,h,lip);c.restore()
      })
   }
   patch('jewel',0,0,512,100,navy,()=>{
      text('J & E JEWELRY',256,48,457,58,cream,'Georgia')
      box(4,89,504,3,ochre)
   })
   patch('dentist',512,0,512,100,'#1c3d66',()=>{
      text('牙  科',79,28,108,31,cream)
      text('博  士',79,69,108,31,cream)
      text('COSMETIC & FAMILY',283,33,234,27)
      text('DENTISTRY',283,66,241,34)
      line([439,16,449,21,468,17,478,23,476,38,471,48,464,77,458,57,451,55,445,81,439,55,431,40,431,27,439,16],cream,3)
   })
   patch('white',0,100,512,102,'#edeae1',()=>text('GIFTS SHOP',256,56,427,72,red))
   patch('travel',512,100,512,102,'#ece9df',()=>{
      text('NY',58,46,76,52,navy,'Georgia')
      text('ALL KIND SOUVENIRS',298,71,387,32,red)
      box(24,78,56,4,black)
      for(let i=0;i<24;i++){
         const h=7+27*rnd(),v=i%5===0?red:'#799294'
         box(118+i*15,44-h,13,h,v)
         if(!(i%6))box(122+i*15,38-h,3,17,v)
      }
   })
   patch('bags',0,202,512,90,'#962017',()=>{
      text('NEW YORK CITY',256,34,435,42,cream,'Georgia')
      text('GIFTS   •   LUGGAGE   •   T-SHIRTS',256,66,399,19,cream)
   })
   patch('mall',512,202,512,90,'#4a382b',()=>{
      text('東 方 商 場',126,49,212,44,ochre)
      text('CANAL MINI MALL',357,36,233,29,cream)
      text('199 CANAL STREET',357,66,207,18,cream)
   })
   for(let [j,[name,a,b]]of [['canal','CANAL ST','堅 尼 街'],['mul','MULBERRY ST','茂 比 利 街']].entries()){
      patch(name,j*256,292,256,85,'#1a513f',()=>{
         line([5,6,251,6,251,79,5,79,5,6],cream,2)
         text(a,128,32,226,34);text(b,128,63,119,19)
      })
   }
   patch('way',512,292,256,85,'#171817',()=>{
      box(13,18,190,49,cream)
      line([187,14,242,42,187,72],cream,9)
      for(let i=0;i<31;i++)box(191,12+i,48-1.381*(30-i),61-2*i,cream)
      text('ONE WAY',108,45,171,32,black)
   })
   patch('NY',768,292,128,85,'#eae0cb',()=>{
      text('N Y',64,31,104,46,navy,'Georgia');text('CITY',64,66,81,20,red)
   })
   patch('price',896,292,128,85,'#e4cd55',()=>{
      text('SALE',64,31,103,34,red);text('3 FOR $10',64,64,105,19,black)
   })
   for(let i=0;i<8;i++)patch('card'+i,i*128,377,128,150,['#d77743','#256f83','#bead73','#465975'][i%4],()=>{
      text(['NEW YORK','LIBERTY','BROOKLYN','MANHATTAN'][i%4],64,28,111,21,cream,'Georgia')
      for(let j=0;j<12;j++){
         const y=54+54*rnd(),x=12*j
         box(x,y,12,140,navy)
         for(let k=0;k<14;k++)box(x+rnd()*8,y+rnd()*(137-y),1.3,3,cream)
      }
      if(i%2)line([7,111,44,71,111,91,111,68,95,133],ochre,5)
      box(0,131,128,23,black);box(21,136,86,4,cream)
   })
   patch('noTurn',0,527,132,181,cream,()=>{
      line([84,112,84,68,57,48,25,47,46,21],black,10);line([24,47,46,73],black,11)
      c.beginPath();c.arc(66,65,53,0,PI*2);c.strokeStyle=red;c.lineWidth=11;c.stroke()
      line([26,25,106,104],red,11)
      text('EXCEPT',66,133,112,17,black);text('LOCAL BUSES',66,158,116,15,black)
   })
   patch('leaf',132,527,124,181,'#283b29',()=>{
      text('KEEP',62,37,88,22,cream);text('CHINATOWN',62,68,102,19,ochre);text('CLEAN',62,102,95,27,cream)
      text('華 埠',62,143,91,28,ochre)
   })
   patch('load',256,527,124,181,cream,()=>{
      text('NO',62,35,90,35,red);text('STANDING',62,67,108,19,red);text('EXCEPT',62,94,85,14,black);text('TRUCKS',62,118,77,16,black)
      line([19,148,104,148,89,131],red,6);line([19,148,34,164],red,6)
   })
   patch('door',380,527,132,181,'#f0e4c4',()=>{
      text('HOURS',66,27,105,26,black)
      for(let j=0;j<5;j++)text(['OPEN DAILY','10 AM – 8 PM','歡 迎 光 臨','CREDIT','CASH'][j],66,56+23*j,105,14,black)
   })
   patch('dentalEnd',512,527,512,91,'#1e4567',()=>{
      text('李 文 金',96,31,139,33,cream);text('牙 科 博 士',96,64,164,26)
      text('DENTISTRY',344,36,269,44);text('199 CANAL STREET',344,69,222,18)
   })
   patch('diamond',512,618,512,90,'#733026',()=>{
      text('金  銀  珠  寶',256,39,396,42,ochre)
      text('GOLD    •    DIAMONDS    •    JADE',256,70,362,20)
   })
   // Stock behind the physical counters. Each shelf holds tiny cartons,
   // paper bags, eyeglass cases and suspended bags on a second row.
   for(let m=0;m<2;m++)patch(m?'cloth':'gilt',512*m,708,512,316,m?'#563b2c':'#3c2520',()=>{
      for(let j=0;j<4;j++){
         const v=15+j*75
         for(let i=0;i<11;i++){
            const u=i*47+1
            if(m){
               const col=['#34415a','#874307','#9c2423','#efeadd','#2e2d24','#295054'][rnd()*6|0]
               line([u+10,v+26,u+14,v+4,u+31,v+4,u+35,v+26],col,5)
               box(u,v+17,44,45,col);box(u+2,v+37,41,3,ochre);box(u+18,v+34,9,7,cream)
            }else{
               box(u+3,v+3,38,63,i%3?'#55372d':'#f0dac0')
               line([u+11,v+9,u+19,v+46,u+32,v+9],'#e2ba63',3)
               box(u+16,v+45,8,9,'#f6d398')
            }
         }
         box(0,v+66,512,7,'#907459')
         box(0,v,512,4,'#faeabc')
      }
   })
 },true)
 stages(k,...jobs,function finishCorner(){
    if(k.shared.canalCorner){map.dispose();return}
    map.needsUpdate=true;map.anisotropy=8
    const ink=new T.MeshStandardMaterial({map,roughness:.637,emissiveMap:map,emissive:0x917c69})
    const stock=new T.MeshBasicMaterial({map,color:0xc5af9e})
    const glass=new T.MeshBasicMaterial({color:0x90aaa8,transparent:true,opacity:.219,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
    ink.userData.noShadow=true;glass.userData.noShadow=true
    k.night?.tint(ink,'sign',.61)
    k.shared.canalCorner={ink,stock,glass,cells}
 })
}
function district(lots,northSection){
 let data
 const dz=northSection?-68:61
function build(k,b,lod=0){
 const {T,box:B,group:G,plane:P,rod:R}=k,near=!lod,D=H,r=k.rng(northSection?6912:59380),roofs=k.rng(5144)
 if(lod<2&&!k.shared.mulberrySouth&&k.isStaging?.()&&k.sharedSheets){
   return k.sharedSheets('mulberrySouth',materials,()=>build(k,b,lod))
 }
 if(near&&k.sharedSheets&&window.MulberryDining.prepare&&(!k.shared.trattoria||!k.shared.mulberryPrint)){
    return window.MulberryDining.prepare(k,()=>build(k,b,lod))
 }
 if(near&&!k.shared.hesterCafe){
    if(k.sharedSheets)return k.sharedSheets('hesterCafe',hesterSheet,()=>build(k,b,lod))
    k.shared.hesterCafe=hesterSheet(k)
 }
 const skin=lod<2?(k.shared.mulberrySouth??=materials(k)):null,V=T.Vector3
 const {strip,post,raised,pole,card,print,lamp,shrub,umbrella,lintel,hem}=window.MulberryDining.street(k,skin,near,true)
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



 function shopClerk(x,y,z,a){
    const e=k.frame?.().elements
    if(!e||k.parent===k.scene)return
    ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,
      Math.atan2(e[8],e[10])+a,e[13]+y,0,false,0,true,'clerk'])
 }
 function beigeCorner(w,h,n,bays,key){
    const base=0xb29b7f,rim=0x806c58,site=0xceb797,step=(h-4.31)/(n-1),dx=w/bays
    for(let j=0;j<n-1;j++){
       const y=4.086+step*(.5+j),H=step*.661
       for(let i=0;i<bays;i++){
          const x=dx*(i+.5-bays*.5),a=dx*.771
          B(x,y,.012,a+.19,H+.171,.124,0x382c24)
          card(4+(i+j)%4,x,y,.092,a,H)
          if(!near)continue
          for(let t of pair){
             post(x+t*(a/2+.012),y,.141,.071,H+.184,.141,iron)
             strip(x,y+t*H*.5,.124,a,.084,.119,iron)
          }
          strip(x,y+.137,.161,a,.071,.101,slate)
          post(x,y-H*.245,.16,.056,H*.535,.093,iron)
          B(x,y-H*.5-.091,.151,a+.138,.113,.323,base)
          if(j>0&&(i+3*j+(key==='104'?2:1))%3===0){
             const u=x+a*.218
             B(u,y-H*.5+.209,.383,.741,.406,.477,0xa8a094)
             P(u,y-H*.5+.211,.637,.638,.339,slate)
             for(let t=-2;t<=2;t++)P(u,y-H*.5+.207+t*.058,.644,.588,.015,0xb7b4ac)
             for(let t of pair)pole(u+.252*t,y-H*.5-.449,.089,u+.252*t,y-H*.5+.011,.563,.026,iron)
          }
          if(j){
             B(x,y-step*.5-.067,.085,a+.071,step-H-.204,.128,base)
             for(let u=-6;u<=6;u++){
                B(x+u*a/13,y-step*.5-.067,.161,.067,step-H-.213,.085,u%2?0xb9a78c:site)
             }
          }
       }
    }
    for(let i=0;i<=bays;i++){
       const x=dx*(i-bays*.5)*(1-.442/w)
       B(x,(h+3.57)*.5,.159,.317,h-3.616,.322,site)
       if(near){
          for(let y of [4.286,7.826,10.439,h-.747]){
             B(x,y,.176,.381,.112,.379,rim)
             P(x,y+.123,.334,.291,.076,0xa18c7a)
          }
          B(x,h-.242,.199,.438,.454,.478,0xb7a187)
       }
    }
    B(0,h-.394,.303,w,.089,.244,rim)
    B(0,h-.288,.159,w,.128,.512,base)
    B(0,h+.114,.049,w,.041,.582,slate)
 }
 // The actual gateway is a light suspended script on an iron frame.
 // Keep the deeper tricolour festival arches farther up Mulberry.
 function gateway(x,z,w){
    G(x,0,z-dz,0,()=>{
       const y=6.725,r=w*.481,timber=0x4e4b38
       const width=r*2+.071
       for(let s of pair){
          const dx=s*r
          pole(dx,7.688,0,dx,5.911,0,.041,iron)
          pole(dx,7.713,0,s*7.661,8.269,-.153,.021,iron)
          pole(dx*.992,7.679,.008,s*7.618,8.223,-.197,.013,0x63533f)
          pole(dx,5.982,0,s*7.721,7.571,-.167,.022,iron)
          B(dx,7.693,0,.113,.097,.167,iron)
          B(dx,6.391,0,.157,.206,.121,timber)
          B(0,y+.829*s,.021,width,.039,.072,iron)
          // Back faces are legible to southbound pedestrians.
          const g=new T.PlaneGeometry(width,2.534).rotateY(s<0?PI:0).translate(0,y,.132*s)
          k.add(g,skin.marquee)
          if(!near)continue
          for(let j=0;j<3;j++){
             const u=s*(.911+j*1.497)
             B(u,y-.01,0,.025,1.671,.041,iron)
             B(u,y+.723,.048,.091,.143,.072,0x826b47)
          }
          k.night?.light(1.827*s,y,.171,0xffeec6,.478,'sign')
       }
       B(0,y-.129,.011,width,.029,.065,iron)
       if(near)for(let n=0;n<28;n++)B(-r+(n+.5)*width/28,y-.812,.071,.038,.038,.057,skin.light)
    })
 }
 function keystone(x,y,a,s){
   const off=y+s*.5
   // The repeated white stone fins are smaller than the horizontal
   // limestone hoods on the neighbouring tenements.
   B(x,off+.105,.125,a+.033,.093,.284,bone)
   for(let t of pair){
      B(x+t*a*.27,off+.213,.126,a*.488,.244,.266,0xd9c5a6,0,0,t*.122)
      B(x+t*.146,off+.273,.249,.104,.339,.148,0xf5e7d0,0,0,-t*.21)
   }
   B(x,off+.301,.204,.163,.39,.195,0xb49b82)
   B(x,off+.412,.334,.182,.116,.132,bone)
 }
 function serviceWires(id,w,h){
   const gen=id===1003083,cas=id===1002652
   const side=gen?-1:1,x=(w*.5-.364)*side
   const tint=gen?0x552116:cas?0x392315:0x66513c
   for(let i=0;i<(gen?3:1);i++){
      const u=x-side*.085*i
      pole(u,3.627,.117,u,h-.761,.117,.031,tint)
      pole(u,h-.781,.118,u+.227*side,h-.446,.29,.031,iron)
      if(!k.eco)for(let j=0;j<5;j++){
         B(u,4.269+(h-5.17)*j/5,.109,.061,.083,.091,slate)
      }
   }
   const d=gen?.524:.284
   for(let i=0;i<8;i++){
      function location(j){return [w*(j/8-.499),4.332-d*sin(j*PI/8),1.012]}
      pole(...location(i),...location(i+1),.017,iron)
      if(!(i%2))pole(...location(i),w*(i/8-.499),4.371,.071,.022,tint)
   }
 }
 function exterior(id,w,h,n,bays,key,rail,c){
   const pitch=w/bays,step=(h-4.57)/(n-1),palermo=id===1077451,piano=id===1003078
   const paired=[1002652,1002655,1003098,1077452,1002630].includes(id)
   if(id===1003077){
     // Twin dormers set into the front pitch of the Federal house.
     const pitch=Math.atan2(4.12,5.3)
     for(let s of [-1,1]){
       B(0,h+2.018,-5.3+s*2.65,w+.04,.14,6.75,0x4d4942,0,s*pitch)
       const end=new T.Shape()
       end.moveTo(10.6*s,0);end.lineTo(0,0);end.lineTo(5.3*s,4.12);end.closePath()
       k.add(new T.ShapeGeometry(end).rotateY(s*H).translate(s*(w/2-.034),h,0),c)
       B(s*1.858,h+.974,-1.168,1.507,1.819,2.205,limestone)
       if(near){
         card(4,s*1.858,h+.994,-.031,1.09,1.501)
         P(s*1.858,h+.994,-.021,.051,1.51,bone)
         for(let t=-1;t<=1;t++)P(s*1.858,h+.994+t*.371,-.018,1.11,.043,bone)
         for(let j=-3;j<=3;j++){
           const a=j*PI/7
           B(s*1.858+.695*Math.sin(a),h+1.842+.512*Math.cos(a),-1.581,.384,.148,3.2,bone,0,0,-a)
         }
         k.add(new T.CircleGeometry(.67,18,0,PI).scale(1,.753,1).translate(s*1.858,h+1.839,-.072),limestone)
       }
     }
   }
   const baseRim=piano?clay:palermo?slate:paired?bone:[limestone,bone,0x715342,0xa78868,0x534236][r()*5|0]
   const rim=id===1002658?0x6c332b:id===1002629?0xbbaa93:id===1003083?0x692d21:id===1002652?0xb08e68:baseRim
   let start=3.91
   if(![1002652,1003082,1002636,1079550].includes(id)){
     B(0,h-.151,.18,w,.341,.41,rim)
     if(near){
       B(0,h-.389,.102,w,.08,.42,iron)
       B(0,h+.04,.14,w+.088,.082,.89,rim)
       for(let i=0;i<bays*2;i++)B((i+.5-bays)*pitch/2,h-.399,.239,.15,.452,.311,rim)
     }
   }
   if(near&&palermo)B(0,3.882,.103,w,.17,.291,limestone)
   if(id===1079548){
     B(0,h+.23,.06,3.94,.697,.658,limestone)
     B(0,h+.644,.112,4.167,.172,.872,bone)
     card('cap',0,h+.226,.404,3.81,.594)
   }
   if(id===1003088)for(let j=0;j<3;j++)B(0,h+.112+j*.232,-.061,w*(.922-j*.17),.242,.317,clay)
   if(id===1066508||id===1003081){
     const fields=id===1066508?5:3
     for(let j=0;j<=fields;j++){
       const x=(j/fields-.5)*(w-.38)
       B(x,(h+3.93)*.5,.112,.318,h-3.87,.228,clay)
       if(near)for(let i=0;i<6;i++)B(x,3.91+i*step,.188,.471,.189,.28,bone)
     }
     if(id===1066508)for(let s of [-1,1]){
       const x=s*w*.4
       B(x,h+.442,.115,w*.183,.886,.584,slate)
       for(let side of [-1,1])B(x+side*w*.049,h+.796,.223,w*.104,.18,.651,iron,0,0,-side*.228)
     }
   }
   if(id===1002629){beigeCorner(w,h,n,bays,key);return}
   if(near&&[1003083,1003098,1002652].includes(id))serviceWires(id,w,h)
   if(id===1002658){
      B(0,10.372,.147,w,.211,.326,0x6e251f)
      if(near)B(0,10.263,.203,w,.074,.313,0x3e2018)
   }
   if([1090225,1002657,1087706,1087319].includes(id)){
     const modern=id===1090225,corner=id===1087706
     for(let j=0;j<n-1;j++){
       const y=start+step*(j+.5)
       for(let i=0;i<bays;i++){
         const x=pitch*(i+.5-bays/2),a=pitch*(modern?.854:corner?.877:.697),s=step*(modern?.86:.661)
         card(4+((j+i)%4),x,y,.061,a,s)
         if(near){
           for(let sign of [-1,1]){
              post(x+sign*(a/2+.036),y,.096,.081,s+.116,.132,iron)
              strip(x,y+sign*(s/2+.034),.096,a,.078,.127,iron)
           }
           post(x,y,.128,.059,s,.074,slate)
           if(modern)P(x,y-s*.3,.091,a,.082,iron)
         }
       }
       if(corner||modern)B(0,y-step*.5,.094,w,.171,.208,modern?slate:clay)
       if(id===1087319&&j>0){
         B(0,y-.921,.634,w*.62,.104,1.297,limestone)
         P(0,y-.476,1.24,w*.62,.852,skin.rail)
       }
     }
     return
   }
   if(near&&paired)for(let i=0;i<8;i++){
     for(let side of [-1,1])strip(side*(w/2-.253),3.924+i*.373,.034,.5,.067,.097,limestone)
   }
   for(let j=0;j<n-1;j++){
      const y=start+step*(j+.49),s=Math.min(2.5,step*.672)
     if(near&&(paired||palermo||piano||j===0)&&id!==1003083&&(id!==1003098||j%2===0)){
       strip(0,y-s*.5-.124,.043,w,.093,.117,palermo?0xaf795e:id===1002658?0x80372d:bone)
     }
     for(let i=0;i<bays;i++){
       const x=(i+.5-bays*.5)*pitch,a=piano&&j===0
       const width=Math.min(a?2.41:1.33,pitch*(id===1003098?.424:palermo?.56:a?.815:.536))
       const oriel=id===1079548&&i===2,off=oriel?.49:0
       const image=r()*8|0
       const sash=palermo||piano?iron:r()<.52?0x3c3530:bone
       if(oriel)B(x,y,off/2,pitch*.77,step,off,c)
       P(x,y,off+.018,width+.234,s+.129,0x422f27)
       card(image,x,y,off+.037,width,s)
       if(!near)continue
       for(let side of [-1,1])P(x+side*(width/2+.018),y,off+.057,.068,s+.114,sash)
       if(palermo||a||width>1.21)P(x,y,off+.061,.045,s,sash)
       raised(x,y-s*.5-.047,.117+off,width+.314,.124,.29,rim)
       if(id===1003098)keystone(x,y,width,s)
       else if(a||[1003079,1003080,1003088].includes(id)){
         const rise=a?.56:.141
         for(let k=-1;k<=1;k++){
           B(x+k*width*.386,y+s/2+.121+(k===0?rise*.52:0),.112,width*.404,.161,.267,rim,0,0,-k*(a?.53:.157))
         }
         if(a){
           B(x,y+s/2+.384,.198,.231,.316,.19,bone)
           P(x,y+s/2+.08,.028,width,.24,0x39312c)
         }
       }else raised(x,y+s*.5+.087,.085+off,width+.276,.14,.23,rim)
       if(paired&&j===2&&id!==1003098)B(x,y+s*.5+.17,.179,.264,.307,.092,bone)
       if(r()<.163&&width>1){
          raised(x,y-s/2+.184,off+.202,.653,.381,.487,0xb4b09f)
          P(x,y-s/2+.18,off+.454,.574,.298,slate)
          for(let a=-2;a<=2;a++)P(x,y-s/2+.18+.053*a,off+.463,.552,.013,0xc6c5ba)
       }
     }
   }
   if(near&&[1002652,1002655,1077451,1077452].includes(id)){
     for(let sign of [-1,1])for(let j=0;j<(h-4)/.581;j++)
       raised(sign*(w/2-.174),4+j*.581,.07,j%2?.323:.485,.452,.172,paired?0xb89575:0x9e684f)
   }
   if(rail){
     const locations=bays===20?[-w*.346,-w*.006,w*.34]:bays>=8?[-w*.248,w*.217]:[id===1079548?-1:0]
     for(let x of locations)G(x,0,0,0,()=>{
       const W=Math.min(w*.745,4.97,pitch*2.23)
       for(let j=0;j<n-1;j++){
         const y=start+j*step+.155
         raised(0,y,.469,W,.081,.929,rail)
         if(!near)continue
         strip(0,y+.928,.928,W,.055,.051,rail)
         P(0,y+.474,.943,W,.923,skin.rail)
         for(let k of [-1,1]){
           post(k*W/2,y+.468,.943,.057,.921,.056,rail)
           P(k*W/2,y+.459,.485,.871,.887,skin.rail,k*H)
           B(k*W/2,y+.928,.473,.051,.051,.938,rail)
           pole(k*W/2,y-.535,.02,k*W/2,y,.904,.045,rail)
         }
         if(j===n-2)continue
         const dx=Math.min(W*.35,1.26)*(j%2?1:-1)
         for(let z of [.302,.835])pole(-dx,y,z,dx,y+step,z,.083,rail)
         pole(-dx,y+.83,.86,dx,y+step+.83,.86,.042,rail)
         for(let k=1;k<10;k++){
           const x=dx*(k*.2-1),h=y+k*.1*step
           P(x,h,.569,.205,.594,rail,0,H)
           P(x,h+.028,.569,.205,.594,rail,0,-H)
           P(x,h+.014,.865,.205,.034,rail)
         }
       }
     })
   }
 }
 function shadow(x,y,z,w,d){
   k.add(new T.PlaneGeometry(w,d).rotateX(-H).translate(x,y,z),skin.contact)
 }
 const dine=near?window.MulberryDining(k,skin,card):null
 function tree(x,z){shrub(x,z,dine)}
 const cornerPlane=near?new T.PlaneGeometry():null,artPose=new T.Matrix4(),artSize=new V(),artAngles=new T.Euler()
 function enamelCard(name,x,y,z,w,h,ry=0,rx=0,rz=0){
    const {ink,stock,glass,cells}=k.shared.canalCorner
    const uv=cornerPlane.attributes.uv,cell=cells[name]
    for(let i=0;i<4;i++){
       if(cell)uv.setXY(i,(cell[0]+(i%2)*cell[2])/1024,1-(cell[1]+(i>>1)*cell[3])/1024)
       else uv.setXY(i,i%2?1:-1,1)
    }
    const surface=cell?(name==='gilt'||name==='cloth'?stock:ink):(k.shared.walkRetail?.glass||glass)
    k.add(cornerPlane,surface,artPose.makeRotationFromEuler(artAngles.set(rx,ry,rz,'YXZ')).scale(artSize.set(w,h,1)).setPosition(x,y,z))
 }
 function jersey(x,y,z,hue,turn,n){
    const cloth=k.shared.canalCorner
    if(!cloth.shirt){
       const shape=new T.Shape()
       for(let [j,[u,v]]of [[-.103,-.216],[-.105,.091],[-.143,.05],[-.207,.097],[-.159,.174],[-.052,.21],[-.022,.173],[.031,.173],[.061,.211],[.157,.178],[.209,.097],[.143,.061],[.104,.091],[.113,-.216]].entries()){
          if(!j)shape.moveTo(u,v);else shape.lineTo(u,v)
       }
       shape.closePath()
       cloth.shirt=new T.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:false}).translate(0,0,-.021)
    }
    G(x,y,z,turn,()=>{
       k.add(cloth.shirt,hue)
       pole(-.142,.16,0,0,.239,0,.012,iron)
       pole(.142,.16,0,0,.239,0,.012,iron)
       B(0,.262,0,.019,.059,.017,iron)
       if(n%3===0)enamelCard('NY',0,.063,.026,.167,.122)
       else enamelCard('card'+n%8,0,.03,.028,.133,.135)
       P(0,-.195,.027,.19,.016,n%3?0x65453a:0x91403a)
       B(-.098,-.078,.019,.013,.212,.024,hue,0,0,-.042)
    })
 }
 function souvenirs(x,w,seed){
    const tones=[0x24253c,0xe6d4bb,0x912e32,0x364a5f,0xb4b4ae,0x151717,0x22594f]
    const h=.766,d=.523,rnd=k.rng(99823+seed)
    shadow(x,.018,d,2.472,1.006)
    G(x,.018,d,-.032,()=>{
       B(0,h*.524,0,w,h,.437,0x4f4642)
       B(0,.081,.191,w+.018,.138,.117,0x302a28)
       for(let s of pair){
          B(s*(w*.5-.027),1.012,.007,.043,2.021,.054,slate)
          B(s*w*.459,.119,-.014,.113,.123,.511,slate)
          for(let v of pair)R(s*w*.454-.04,.061,v*.221,s*w*.454+.036,.061,v*.221,.057,iron,7)
       }
       for(let h of [.402,.766])B(0,h,.218,w,.044,.098,iron)
       for(let j=0;j<2;j++)for(let i=0;i<7;i++){
          const X=w*((i+.5)/7-.5),Y=.25+.326*j
          enamelCard('card'+((i+seed*5+j*3)%8),X,Y,.224,w*.123,.253)
          P(X,Y-.103,.234,w*.049,.025,bone)
       }
       B(0,.816,0,w+.025,.059,.511,0x998469)
       for(let j=0;j<4;j++){
          const u=w*((j+.5)/4-.5),color=tones[(seed+j*2)%7]
          const n=3+(j%2)
          for(let t=0;t<n;t++)B(u,.881+.071*t,.012,w*.224,.064,.384,tones[(seed+j+t*2)%7],rnd()*.083-.029)
          const Ht=.877+.072*n
          R(u,Ht-.029,.037,u,Ht+.041,.037,.122,color,10)
          k.sphere(u,Ht+.043,.035,.116,.056,.111,color)
          B(u,Ht-.011,.176,.196,.024,.129,color,.054,.073)
          P(u,Ht+.05,.161,.068,.038,0xe6d5ae)
       }
       B(0,1.862,.017,w+.071,.033,.041,iron)
       for(let i=0;i<4;i++)jersey(w*((i+.5)*.242-.491),1.574,.022,tones[(seed+i+3)%7],.213-.123*i,i+seed)
       enamelCard('price',w*.32,1.08,.234,.213,.127,.027,-.112,.089)
    })
 }
 // North-east corner at 199–201 Canal. The blue awning meets its return
 // on a mitre. The dentist's sign is supported by the projecting lintel.
 function jewelryHood(key,w){
    const color=0x172e58,hem=0x132649,s=key==='199'?-1:1
    const d=1.198,x1=-w/2-Math.max(-s,0)*d,x2=w/2+Math.max(s,0)*d
    const top=new T.BufferGeometry()
    top.setAttribute('position',new T.Float32BufferAttribute([x1,2.772,d,x2,2.772,d,w/2,3.652,.063,-w/2,3.652,.063],3))
    top.setIndex([0,1,2,0,2,3]);top.computeVertexNormals()
    k.add(top,color)
    top.setIndex([0,2,1,0,3,2]);top.computeVertexNormals();k.add(top,hem)
    B(s*d*.5,2.619,d,w+d,.311,.056,color)
    B(s*d*.5,2.771,d+.021,w+d,.041,.059,amber)
    B(s*d*.5,2.437,d,w+d,.056,.076,hem)
    for(let j of [-1,0,1]){
       const x=j*w*.319
       enamelCard('jewel',x,2.622,d+.038,w*.287,.253)
       pole(x,2.52,.141,x,2.493,d,.032,slate)
       B(x,2.503,.673,w*.233,.029,.052,skin.light)
       pole(x,3.728,.148,x,2.769,d,.024,0x9d8864)
       B(x,3.653,.111,.081,.183,.208,iron)
    }
    enamelCard('jewel',s*.093,3.214,.647,w*.792,1.313,0,-.91)
 }
 function cornerOffice(w,key){
    const s=key==='199'?-1:1,brass=0x9e825b
    B(0,4.981,.43,w-.017,.862,.278,0x263f62)
    enamelCard(key==='199'?'dentalEnd':'dentist',0,4.984,.588,w-.127,.796)
    B(0,5.438,.359,w,.048,.491,iron)
    for(let i of [-1,0,1]){
       const u=i*w*.418
       B(u,4.463,.267,.042,.119,.518,slate)
       pole(u,4.263,.017,u,4.473,.407,.034,iron)
       B(u,5.471,.371,.037,.054,.658,slate)
       B(u,5.462,.72,.167,.117,.136,brass,0,-.324)
       B(u,5.394,.716,.138,.037,.088,skin.light)
    }
    if(s>0){
       B(w*.5-.144,4.982,.398,.334,.867,.216,0x263f62)
       P(w*.5-.15,5.028,.518,.171,.433,bone)
    }
 }
 function cornerCase(key,w,pad){
    const street=key==='199'||key==='102'
    const gift=key==='205'||key==='203',box=key==='201'
    const jewel=street||box
    const rand=k.rng(2388+parseInt(key)),s=key==='199'?-1:key==='102'||key==='203'?1:0
    const frame=jewel?0x332929:0x3b3a34,brass=0xbf9459,base=street?0x816f62:0x4b443e
    const E=w*.5,L=-E+(s<0?1.451:.157),U=E-(s>0?1.451:.157),span=U-L,x=(L+U)/2
    const d=key==='203'?1.18:1.528,a=x-span*.175
    // Consume the same number of draws as a generic two-sided display
    // so neighboring cafe fabric, window shades and AC locations persist.
    for(let j=0;j<(w>8?8:6);j++)r()
    B(0,-.094,pad/2,w,.205,pad,skin.flags)
    B(x,1.293,-d,span,2.629,.172,0x583d30)
    B(x,.049,-d*.5,span,.156,d+.174,0x5b564f)
    B(x,2.59,-d*.5,span,.332,d+.367,0x70604e)
    for(let t of pair){
       const q=t>0?U:L
       B(q+t*.048,1.287,-d*.421,.167,2.716,d+.131,frame)
       B(q,1.278,.065,.129,2.687,.214,base)
       B(q,.173,.104,.149,.291,.214,iron)
       B(x+t*span*.249,2.391,-.631,span*.424,.049,.117,skin.light)
       enamelCard(jewel?'gilt':'cloth',x+t*span*.248,1.306,-d+.098,span*.485,2.036)
    }
    if(s){
       const u=s*(E-.698)
       B(u,1.289,-.007,1.409,2.756,.274,base)
       for(let j=0;j<5;j++)P(u,.437+j*.499,.139,1.316,.017,0x493e35)
       B(u,1.373,.168,.334,.474,.063,frame)
       enamelCard('door',u,1.376,.206,.316,.446)
       B(u,.187,.112,1.373,.348,.125,slate)
    }
    const xDoor=a+.031
    B(xDoor,.124,.132,1.312,.147,.282,0x72665b)
    B(xDoor,.204,.221,1.264,.022,.186,brass)
    enamelCard(null,xDoor,1.241,.071,1.236,2.128)
    for(let t of pair){
       const u=xDoor+t*.639
       B(u,1.345,.089,.081,2.678,.169,frame)
       B(u-t*.184,1.091,.189,.034,.471,.053,brass)
       B(u-t*.178,1.291,.136,.049,.024,.131,brass)
    }
    B(xDoor,2.216,.142,1.231,.104,.111,iron)
    B(xDoor,.313,.117,1.236,.211,.123,frame)
    B(xDoor,1.261,.09,.054,2.239,.132,frame)
    enamelCard('door',xDoor-.291,1.651,.111,.226,.31)
    if(span>3.913&&!k.eco)shopClerk(xDoor+.238,.139,-.923,.12)
    for(let [q,b]of [[L+.014,xDoor-.694],[xDoor+.697,U-.014]]){
       const W=b-q,u=(q+b)*.5
       if(W<.18)continue
       B(u,.349,-.063,W,.714,.434,base)
       B(u,.711,-.114,W,.047,.568,brass)
       B(u,2.275,.044,W,.442,.176,slate)
       for(let j=0;j<6;j++)P(u,2.105+j*.064,.141,W-.031,.043,0x71685d)
       B(u,2.048,.028,W,.066,.292,iron)
       enamelCard(null,u,1.374,.093,W,1.311)
       const N=Math.max(1,Math.round(W/.828))
       for(let j=1;j<N;j++)B(q+j*W/N,1.378,.095,.029,1.333,.053,brass)
       B(u,1.976,-.183,W-.03,.039,.094,skin.light)
       if(jewel){
          for(let i=0;i<2;i++){
             const depth=-.163-i*.354,Ht=.743+.481*i
             B(u,Ht,depth,W-.017,.054,.296,0xb3a58d)
             const n=Math.max(1,Math.floor(W/.297))
             for(let m=0;m<n;m++){
                const v=q+W*((m+.5)/n)
                B(v,Ht+.088,depth,.201,.12,.184,frame)
                B(v,Ht+.237,depth,.193,.204,.14,m%4?bone:0x342920,0,-.194)
                for(let t of pair)pole(v+t*.077,Ht+.332,depth+.071,v,Ht+.183,depth+.092,.013,brass)
                B(v,Ht+.173,depth+.104,.036,.047,.016,0xe7c97b,0,0,.651)
                P(v,Ht+.096,depth+.098,.114,.062,0xd9caab)
             }
          }
       }else{
          for(let i=0;i<2;i++){
             const n=Math.max(1,Math.round(W/.382)),height=1.012+i*.619
             B(u,height+.28,-.304,W,.031,.038,iron)
             for(let j=0;j<n;j++){
                const v=q+W*((j+.5)/n)
                jersey(v,height,-.21,[jade,crimson,0xa49276,0x234964,iron][rand()*5|0],.27+rand()*.097,j+3*i)
             }
          }
       }
    }
    B(0,3.031,.087,w,1.071,.417,jewel?0x233648:0x976b45)
    B(0,3.583,.204,w+.05,.124,.531,iron)
    if(street){
       jewelryHood(key,w);cornerOffice(w,key)
    }else{
       const d=gift?.814:.65
       B(0,3.041,d*.5,w,.921,d,gift?0xe7e2da:0x524034)
       enamelCard(box?'mall':key==='205'?'travel':gift?'white':'bags',0,3.048,d+.012,w-.083,.871)
       for(let t of pair)B(0,3.041+t*.473,d*.512,w,.043,d+.093,slate)
       B(0,2.531,d*.729,w-.411,.049,.074,skin.light)
       if(!box){
          const width=key==='203'?1.593:1.741
          souvenirs(key==='203'?.407:x+span*.283,width,parseInt(key))
          if(w>8.42)souvenirs(x-span*.39,1.688,parseInt(key)+2)
       }
    }
    shadow(x,.013,.164,w,.537)
    k.night?.shop(x,2.296,.693,w,street?0xffdab3:0xffeed4,.697)
 }
 function foilGeometry(name,shape,warp){
    const {W,H,cells}=k.shared.hesterCafe,[u,v,w,h]=cells[name]
    const uv=shape.attributes.uv,p=shape.attributes.position
    for(let i=0;i<uv.count;i++){
       const s=uv.getX(i),t=uv.getY(i)
       if(warp)warp(i,p,s,t)
       uv.setXY(i,(u+w*s)/W,1-(v+h*(1-t))/H)
    }
    if(warp)shape.computeVertexNormals()
    return shape
 }
 const festive=new Map()
 function piece(name,tile='p',shape,warp){
    const id=name+tile
    if(!festive.has(id))festive.set(id,foilGeometry(name,shape?.()||new T.PlaneGeometry(),warp))
    return festive.get(id)
 }
 function plaque(name,x,y,z,w,h,ry=0,rx=0,rz=0){
    const g=piece(name)
    k.add(g,k.shared.hesterCafe.fabric,artPose.makeRotationFromEuler(artAngles.set(rx,ry,rz,'YZX')).scale(artSize.set(w,h,1)).setPosition(x,y,z))
 }
 function festoons(x,z,w,first){
   // Keep the freestanding foil uprights just inside the original curb.
   G(x,0,z-dz,0,()=>{
     const gloss=0x2d7645
     if(first){
        // The lettered Hester gateway and the foil arches were documented
        // in different seasons. Nest the script in the first arch only.
        const height=1.491,span=w*.532,y=5.682
        for(let side of pair){
           const face=new T.PlaneGeometry(span,height).rotateY(side<0?PI:0).translate(0,y,.079*side)
           k.add(face,skin.marquee)
           if(!near)continue
           pole(side*span*.444,6.066,0,side*span*.374,6.462,0,.021,iron)
           pole(side*span*.222,6.081,0,side*span*.215,6.851,.013,.014,iron)
           pole(side*span*.413,5.227,0,side*w*.485,5.277,.013,.012,iron)
           B(side*span*.356,5.66,0,.021,.917,.047,iron)
           k.night?.light(side*1.414,5.519,.117,0xff8e82,.365,'sign')
        }
        B(0,y+.418,0,span*.934,.024,.039,iron)
        B(0,y-.442,0,span*.891,.019,.041,iron)
     }
     for(let side of pair){
        const p=side*w*.498
        R(p,-.114,0,p,7.039,0,.061,gloss,7)
        B(p,.237,0,.232,.515,.234,slate)
        if(near)for(let y of [.476,3.733,4.339,5.044,5.841,6.838]){
           R(p,y-.034,0,p,y+.027,0,.079,0x799278,6)
        }
        const main=[[0,8.422],[.173,7.916],[.33,7.528],[.339,6.533],[.363,6.291],[.492,5.941]]
        const inside=[[0,7.332],[.104,7.092],[.221,6.253],[.296,5.936],[.396,5.636],[.49,5.291]]
        function strand(path,number,shift,weight){
           for(let i=1;i<path.length;i++){
              const [a,b]=path[i-1],[u,v]=path[i],dx=(u-a)*side*w,dy=v-b,len=hypot(dx,dy)
              const d=.034*number
              pole(a*side*w,b+shift,d,u*side*w,v+shift,d,near?.051:.094,[crimson,0xe6dbcc,gloss,amber][number])
              if(!near)continue
              const n=Math.max(1,Math.round(len/1.063))
              for(let step=0;step<n;step++){
                 const t=(step+.5)/n,X=(a+(u-a)*t)*side*w,Y=b+shift+dy*t
                 const alpha=atan2(dy,dx)
                 plaque('foil'+number,X,Y,d+.013,len/n+.06,weight,0,0,alpha)
                 if(first)plaque('foil'+number,X,Y,d-.028,len/n+.03,weight*.962,0,1.059,alpha)
                 if(first||number!==3)B(X,Y,d+.031,.043,.058,.086,skin.light)
              }
           }
        }
        strand(main,2,0,.197)
        strand(inside,0,-.159,.203)
        strand(inside,1,.139,.19)
        strand(main,1,-.221,.147)
        strand([[0,7.842],[.173,7.426],[.254,7.157],[.305,6.321],[.355,6.061],[.478,5.91]],3,.013,.123)
        pole(p,6.909,0,0,8.424,0,.019,iron)
        pole(p,5.963,.06,p*.711,5.646,.031,.041,gloss)
        pole(p,6.943,0,side*7.713,7.424,-.089,.021,iron)
        if(first&&near){
           for(let t of [.163,.367,.611,.877]){
              const x=p*t
              const y=7.223-1.976*t
              const U=7.421-.631*t
              pole(x,y,0,x,U,0,.018,iron)
           }
           B(p,1.166,-.022,.131,.254,.146,0x2d5431)
           for(let j of [0,1])B(p,1.093+j*.147,.057,.078,.018,.019,0x515c4f)
        }
     }
   })
 }
 const small=new Map()
 function cast(id,g,finish,x,y,z,w,h,d,lean=0){
    if(!small.has(id))small.set(id,g())
    k.add(small.get(id),finish,artPose.makeRotationZ(lean).scale(artSize.set(w,h,d)).setPosition(x,y,z))
 }
 const orb=()=>new T.IcosahedronGeometry(1)
 function stool(key,x,z,dir){
    const gen=gennaro.has(key),cas=bella.has(key),index=gen?0:cas?2:1
    const paint=gen?0x7f361e:cas?0x2b2320:0xbc8d48
    const seat=gen?0x933d28:cas?0x504032:0xe2b76a
    G(x,0,z,dir,()=>{
       // Bentwood and woven cane — a curved panel, rear hoop, leg braces
       // and a circular seat aligned to the character's actual hip height.
       const g=piece('cane'+index,'c',()=>new T.CylinderGeometry(.235,.219,.451,9,1,true,-1.158,2.316),(i,p,s,t)=>{
          p.setXYZ(i,p.getX(i),p.getY(i),-p.getZ(i)-.027*t)
       })
       k.add(g,k.shared.hesterCafe.fabric,artPose.makeTranslation(0,.717,.011))
       cast('pad',()=>new T.CylinderGeometry(1,.92,1,10),seat,0,.475,0,.202,.055,.192)
       for(let side of pair){
          pole(side*.154,.022,.162,side*.114,.459,.132,.034,paint)
          pole(side*.154,.023,-.168,side*.161,.828,-.123,.033,paint)
          pole(side*.143,.216,.143,side*.157,.208,-.141,.024,paint)
          if(!k.eco)pole(side*.143,.406,-.145,side*.185,.66,-.119,.026,paint)
       }
       pole(-.151,.195,-.154,.148,.203,.143,.027,paint)
       pole(.151,.195,-.154,-.148,.203,.143,.027,paint)
       shadow(0,.016,0,.821,.751)
    })
 }
 function table(key,x,z,index){
    const gen=gennaro.has(key),cas=bella.has(key),M=k.shared.mulberrySupper
    const r=k.rng((parseInt(key)||23)*(index+43)),turn=(r()-.5)*.047
    G(x,0,z,turn,()=>{
       const edge=gen?.677:cas?.652:.68
       shadow(0,.014,0,1.866,1.43)
       B(0,.407,0,.102,.734,.107,slate)
       for(let s of pair){
          B(0,.073,0,.517,.044,.061,iron,s*.648)
          pole(0,.249,0,.211*s,.081,.064,.021,iron)
       }
       const dry=gen&&index===1
       B(0,.768,0,edge,.067,edge,dry?0x875a46:M.pearl)
       if(!dry){
          dine.art(cas?1:gen?3:5,0,.805,0,edge+.007,edge+.007,0,-H)
          for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
             const h=.157+r()*.104
             const half=edge*.5
             // Slightly uneven woven hems, longer and softer at the corners.
             const g=new T.PlaneGeometry(edge+.013,h,8,2),pos=g.attributes.position
             for(let i=0;i<pos.count;i++){
                const X=pos.getX(i),t=1-g.attributes.uv.getY(i)
                pos.setY(i,pos.getY(i)-.189*t*(X/half)**4)
                pos.setZ(i,.011+.017*t*sin(16*X)+.007*abs(X/half))
             }
             g.computeVertexNormals()
             k.add(g,gen?0xe0d7ca:M.pearl,artPose.makeTranslation(0,.802-h*.5,half))
          })
       }
       const fill=key==='130'?index!==1:key==='129'?index!==2:key==='napoli'?index%2===0:cas?index===1:index===0||index===2
       for(let t of pair){
          const u=.546*t,a=-t*H+.027*(index%3-1)
          stool(key,u,0,a)
          if(fill&&k.parent!==k.scene&&(!k.eco||r()<.732)){
             const e=k.frame().elements
             ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*u,e[14]+e[2]*u,atan2(e[8],e[10])+a,e[13]+.009,.492,true,0,true,null])
          }
          cast('bowl',()=>new T.CylinderGeometry(.131,.101,.017,11),M.pearl,t*.181,.814,0,1,1,1)
          const order=fill?(gen?6:cas?7:8+index%3):11
          dine.art(order,t*.181,.826,0,.243,.243,t*1.628,-H)
          if(!k.eco){
             B(t*.169,.823,t*.188,.176,.019,.061,index%2?0x942f27:0xeadebf,t*.131)
             B(t*.166,.836,t*.172,.147,.009,.013,M.silver,t*.131)
             R(t*.091,.829,t*.237,t*.091,.951,t*.237,.039,M.glass,7)
             R(t*.091,.828,t*.237,t*.091,.907,t*.237,.033,gen?0x863420:0xca8a35,7)
          }
       }
       if(gen){
          R(0,.823,-.135,0,1.026,-.135,.036,0x274033,6)
          R(0,1.017,-.135,0,1.089,-.135,.014,jade,6)
          P(0,.956,-.096,.047,.057,bone)
       }else if(index%2===0){
          R(.012,.814,.187,.012,.946,.187,.034,0x855335,6)
          for(let t of pair){
             R(.012,.937,.187,t*.051,1.041,.193,.005,0x456e30,4)
             cast('iris',orb,t>0?crimson:0xddad62,t*.043,1.047,.201,.047,.043,.042)
          }
       }else{
          B(0,.91,.117,.134,.183,.033,oak)
          plaque('pasta',0,.91,.14,.118,.169)
       }
    })
 }
 function silk(x,z,pagoda,shade){
    const finish=0xae2631,r=pagoda?1.037:1.235
    shadow(x,.015,z,1.63,1.492)
    R(x,.009,z,x,pagoda?3.021:2.719,z,.025,0x67482d,6)
    B(x,.056,z,.311,.067,.311,slate)
    const y=pagoda?2.547:2.41
    const g=piece('canopy','pavilion',()=>new T.CylinderGeometry(.125,1,1,16,3,true),(i,p,s,t)=>{
       const pinch=.091*(i%17%2===0?1:0)*(1-t)*.24
       p.setY(i,p.getY(i)-pinch+.031*cos(PI*s*16)*(1-t))
    })
    k.add(g,k.shared.hesterCafe.fabric,artPose.makeScale(r,.555,r).setPosition(x,y,z))
    if(pagoda)k.add(g,k.shared.hesterCafe.fabric,artPose.makeScale(.592,.498,.592).setPosition(x,y+.263,z))
    for(let n=0;n<8;n++){
       const a=n*PI*.25
       pole(x,y+.211,z,x+sin(a)*r,y-.279,z+cos(a)*r,.024,0x60282a)
       if(!k.eco)pole(x,y-.167,z,x+sin(a)*r*.562,y-.077,z+cos(a)*r*.562,.013,0x663c2f)
    }
    const top=y+(pagoda?.506:.293)
    R(x,top-.056,z,x,top+.044,z,.038,finish,7)
    R(x,top+.033,z,x,top+.077,z,.024,amber,6)
    if(shade)B(x,1.118,z,.058,.236,.061,0x482e26)
 }
 function petunias(x,y,z,hue,span,hang){
    const M=k.shared.mulberrySupper
    const r=k.rng((x*175+y*59+z*48)|0)
    if(hang){
       cast('hang',()=>new T.CylinderGeometry(.192,.094,.216,9),0x644a32,x,y-.152,z,1,1,1)
       for(let j=0;j<3;j++)pole(x+.169*cos(j*2.094),y-.061,z+.17*sin(j*2.094),x,y+.511,z,.013,0x604831)
    }else{
       cast('plant',()=>new T.CylinderGeometry(.197,.12,1,9),hue,x,y*.5,z,1,y,1)
       R(x,y-.077,z,x,y,z,.215,hue,9)
       shadow(x,.013,z,.752,.786)
    }
    if(garden){
       const angle=r()*PI,bloom=hue===jade?4:hue===0x983922?1:0
       garden.spray(hue===jade?3:4,x,y-.036,z,.846*span,(hang?.433:.593)*span,angle,2,0xe5e5cf)
       garden.spray(bloom,x+.044,y+.037,z+.036,.67*span,(hang?.591:.712)*span,.245+angle,k.eco?2:3)
       if(hang)for(let t of pair)garden.spray(5,x+.117*t,y+.041,z+.098,.392,.439+r()*.3,.57*t,2)
       if(!hang&&bloom!==4)garden.spray(bloom===1?0:1,x-.157,y+.017,z+.076,.371,.513,angle+.715,2,0xffedd4)
       return
    }
    for(let n=0;n<(k.eco?5:9);n++){
       const a=n*2.39,d=.043+.211*r(),h=y+.113+r()*.166
       const u=x+d*sin(a),v=z+d*cos(a)
       k.add(pieceVine(),M.vine,artPose.makeRotationFromEuler(artAngles.set(.56*r(),a,.25*sin(a),'YXZ')).scale(artSize.set(.498*span,.58*span,1)).setPosition(u,h,v))
       if((!k.eco||n%2===0)&&hue!==jade){
          const dx=.108*sin(a),dz=.114*cos(a)
          const col=n%3===1?0xed6e66:n%3===2?0xffecad:0xb91f22
          cast('iris',orb,col,u+dx,h+.019,v+dz,.074,.083,.076)
          if(n%2)cast('iris',orb,0xf57a71,u+dx*.67,h+.063,v+dz*.72,.057,.04,.053)
       }
    }
 }
 function pieceVine(){
    if(!small.has('vine'))small.set('vine',new T.PlaneGeometry())
    return small.get('vine')
 }
 function goldenPost(x,z,h){
    const brass=0xb18b4b,base=0x543d28
    R(x,.331,z,x,h-.294,z,.122,0xc9ad76,12)
    for(let [y,d,a,c] of [[.129,.247,.181,base],[.293,.082,.168,brass],[.389,.064,.149,oak],
       [h-.381,.081,.151,brass],[h-.31,.037,.169,base],[h-.206,.184,.186,brass],[h-.069,.105,.224,base]]){
        R(x,y-d*.5,z,x,y+d*.5,z,a,c,10)
    }
    for(let j=0;j<8;j++){
       const yaw=j*PI/4
       const u=x+.152*sin(yaw),v=z+.152*cos(yaw)
       cast('iris',orb,0x987449,u,h-.262,v,.069,.138,.064)
       cast('iris',orb,0xdbb673,u,h-.161,v,.081,.051,.072)
       pole(x+.123*sin(yaw),.493,z+.123*cos(yaw),x+.123*sin(yaw),h-.482,z+.123*cos(yaw),.012,0x9e7547)
    }
 }
 function globeLamp(x,y,z,gen){
    const brass=gen?0xb48a4f:0x594331
    pole(x,y-.393,.209,x,y-.204,z,.037,brass)
    pole(x,y-.321,z,x,y+.176,z,.041,brass)
    for(let i of (gen?[-1,0,1]:[0])){
       const X=x+i*.242,Y=y+(i?.096:.239)
       if(i!==0)pole(x,y-.237,z,X,Y-.159,z,.031,brass)
       R(X,Y-.169,z,X,Y-.083,z,.056,brass,7)
       cast('globe',()=>new T.SphereGeometry(1,7,5),k.shared.mulberrySupper.ivory,X,Y,z,.111,.131,.108)
       if(!k.eco)k.add(pieceVine(),skin.glow,artPose.makeScale(.494,.511,1).setPosition(X,Y,z+.021))
    }
    k.night?.light(x,y+.087,z,0xffdd91,.48,'store')
 }
 function lampShade(x,y,z){
    const M=k.shared.mulberrySupper
    R(x,y+.153,z,x,3.121,z,.015,amber,5)
    for(let i=0;i<3;i++){
       const r=.21+i*.083,n=9+i*2,u=y+i*.154
       R(x,u-.028,z,x,u+.031,z,r,amber,n)
       for(let j=0;j<n;j++){
          const a=2*PI*j/n
          cast('iris',orb,M.ivory,x+r*sin(a),u-.061,z+r*cos(a),.047,.101,.046)
       }
    }
    k.add(pieceVine(),skin.glow,artPose.makeScale(1.19,.866,1).setPosition(x,y+.134,z+.084))
    k.night?.light(x,y+.053,z,0xffdc8b,.63,'store')
 }
 function serviceRoom(key,w){
    // The old cake display was a flat 2D block. It remains a closed
    // frontage with a view into a coffee bar and linen-covered tables.
    const M=k.shared.mulberrySupper,cafe=key==='130',oak=cafe?0x4f2b1d:0x211c18,d=cafe?4.37:4.796,r=k.rng(cafe?1783:814)
    B(0,-.067,-d*.5,w-.061,.158,d,oak)
    B(0,3.153,-d*.5,w-.061,.138,d,0xe7cda6)
    B(0,1.549,-d,w-.043,3.19,.099,oak)
    for(let t of pair){
       B(t*(w*.5-.05),1.581,-d*.5,.068,3.237,d,oak)
       B(t*(w*.5-.103),1.75,-d*.5,.061,.057,d,amber)
       B(t*(w*.5-.105),.751,-d*.5,.053,.091,d,0xab7848)
       for(let j=0;j<3;j++)dine.art(31+j,t*(w*.5-.135),1.716,-(j+.5)*d/3,d/3-.097,2.441,-t*H)
    }
    B(0,.588,-d+1.641,w-.272,1.156,.626,0x53311e)
    B(0,1.147,-d+1.644,w-.153,.071,.814,0x221b16)
    for(let j=-2;j<=2;j++){
       const x=j*w*.192
       dine.art(cafe?(j===0?22:19+j%2+1):30+(j+2)%5,x,1.611,-d+.064,w*.189,2.686)
       B(x,1.493,-d+.214,w*.19,.062,.458,0x715637)
       B(x,1.961,-d+.214,w*.19,.062,.458,0x715637)
       B(x,2.415,-d+.19,w*.179,.059,.361,M.ivory)
       B(x,.568,-d+1.973,w*.166,.917,.037,oak)
       for(let t of pair){
          B(x+t*w*.076,.586,-d+1.993,.037,.813,.028,amber)
          B(x,.598+t*.359,-d+1.993,w*.15,.023,.029,0xa57338)
       }
       for(let n=-2;n<=2;n++){
          const u=x+n*w*.029
          for(let y of [1.533,1.996]){
             const ht=.142+r()*.073
             const tint=[0x844222,0x913623,0x1f4530,0x44332a,0x40391f][r()*5|0]
             B(u,y+ht*.5,-d+.313,.064,ht,.064,tint)
             B(u,y+ht+.043,-d+.313,.037,.089,.042,tint)
             P(u,y+.078,-d+.348,.056,.073,n%2?bone:amber)
          }
       }
       if(!cafe||j>0){
          const X=x+.117
          R(X,1.174,-d+1.814,X,1.391,-d+1.814,.041,jade,7)
          R(X,1.38,-d+1.814,X,1.488,-d+1.814,.022,jade,7)
          P(X,1.286,-d+1.857,.052,.076,creamTone)
       }
    }
    if(cafe){
       const u=-1.117,q=-d+1.638
       B(u,1.467,q,1.032,.443,.457,slate)
       B(u,1.574,q+.127,1.108,.197,.38,M.silver)
       B(u,1.224,q+.162,1.082,.063,.44,M.silver)
       for(let n=-2;n<=2;n++){
          R(u+n*.182,1.687,q+.141,u+n*.182,1.775,q+.141,.063,M.pearl,8)
          R(u+n*.182,1.468,q+.216,u+n*.182,1.395,q+.216,.038,iron,6)
       }
       for(let j=0;j<3;j++){
          const X=u-1.267+j*.38
          R(X,1.187,q,X,1.29+j*.065,q,.126,M.pearl,8)
          cast('iris',orb,0xe3b071,X,1.357+j*.064,q,.127,.094,.133)
       }
       for(let j=-1;j<=1;j++)lampShade(j*w*.321,2.325,-1.891)
    }else{
       for(let t of pair)lampShade(t*w*.242,2.127,-2.086)
    }
    shopClerk(cafe?.117:-.566,.016,-d+.897,.187)
    for(let t of pair){
       const x=t*w*.279
       dine.setting(x,-1.074,key,t===1?0:1,cafe)
       B(x,2.532,-1.665,1.372,.04,.062,M.ivory)
    }
 }
 const creamTone=0xe7d3aa
 function terraceFront(key,w,pad,frame,open,cafe){
    const gen=gennaro.has(key),cas=bella.has(key),nap=napoli.has(key),corner=key==='129'||key==='130'||key==='127'
    const large=key==='130'||key==='bella',side=['184','182','191h','193'].includes(key)
    const cover=gen?0xa52d19:cas?0x212124:0x241f1d
    const paint=gen?0x945632:cas?0x272224:0x282124
    const trim=gen?0xb08a55:cas?0xbfb8a9:0x926427
    const M=k.shared.mulberrySupper,E=w/2,D=1.693,seats=chairsAt(key,w)
    // Preserve the deterministic order for adjacent shops, all existing
    // interior dining plans and the surveyed openings on the two streets.
    if(open&&!cafe&&!['129','napoli'].includes(key))r()
    const count=w>8?3:2
    for(let s of pair)for(let j=0;j<count;j++){r();if(j===1&&s===1&&!gen)r()}
    if(!open&&!large&&key!=='193')P(0,1.731,-.023,w,3.466,frame)
    B(0,-.094,pad/2,w-.009,.205,pad,skin.flags)
    const furnishings=[]
    if(open&&!specialty.has(key))furnishings.push(function room(){dine.inside(key,w,5.84)})
    if(large)furnishings.push(function service(){serviceRoom(key,w)})
    const bloom=gen?(key==='129'?0x843d2b:0x983922):cas?jade:0x418b84
    const span=(w-D)/2,bays=gen?2:cas?2:3,pitch=span/bays
    const sill=gen?.367:cas?.128:.183
    for(let s of pair){
       const u=s*(D/2+span*.5)
       B(u,sill*.5,.043,span-.051,sill,.231,gen?0x83331f:paint)
       B(u,sill+.025,.119,span+.009,.058,.121,trim)
       B(u,2.349,.144,span,.088,.121,paint)
       B(u,2.761,.113,span,.129,.247,paint)
       for(let j=0;j<bays;j++){
          const x=s*(D*.5+pitch*(j+.5))
          if(open||large||key==='193'){
             // Keep the narrow upper fanlight closed. The café's sliding
             // leaves are stacked against the brick piers for service.
             P(x,2.558,.069,pitch-.045,.302,k.shared.trattoria.pane)
             if(j===bays-1||cas){
                P(x,(2.292+sill)*.5,.059,pitch-.079,2.273-sill,M.caseGlass)
                B(x,1.314,.126,.022,1.925,.029,trim)
             }
             if(j===bays-1){
                const q=s*(E-.368)
                const n=gen?3:2
                for(let t=0;t<n;t++){
                   B(q-s*t*.118,1.354,.184,.049,2.006,.116,paint)
                   P(q-s*(t+.5)*.118,1.373,.145,.086,1.92,k.shared.trattoria.pane)
                }
             }
          }else dine.front(key,x,pitch,11+j%3,false,j===bays-1,paint,s,j,w)
          const v=x+s*pitch*.5
          post(v,1.518,.127,.067,2.479,.137,paint)
          P(v,1.457,.202,.019,2.073,trim)
       }
       // The fixed jambs stay outside the walking aperture.
       B(s*D*.5,1.389,.085,.094,2.789,.231,paint)
       if(open){
          B(s*.779,1.329,-.369,.088,2.562,.755,paint)
          B(s*.709,1.124,-.467,.046,.467,.044,trim)
       }else{
          const x=s*D*.25
          if(large||key==='193')P(x,1.273,.058,D*.5-.056,2.391,k.shared.trattoria.pane)
          else card(side?10:11,x,1.287,.049,D*.5-.085,2.368)
          post(s*.034,1.334,.083,.06,2.582,.109,paint)
          for(let y of [.159,1.112,2.294])strip(x,y,.114,.815,y<.2?.261:.056,.086,paint)
          B(s*.149,1.118,.194,.032,.363,.039,trim)
       }
       const v=s*(E-.152)
       const upright=gen?0x944432:cas?0xe6dace:0x996348
       B(v,1.474,.124,.294,2.927,.289,upright)
       B(v,.184,.172,.325,.368,.332,0x615042)
       if(gen)for(let i=0;i<24;i++)P(v,.39+.091*i,.273,.273,.012,0x542819)
       if(nap)for(let j=-1;j<=1;j++)P(v+j*.069,1.611,.281,.021,2.321,0xb58656)
       if(cas){
          B(v,2.467,.184,.345,.128,.371,bone)
          globeLamp(v,1.946,.457,false)
       }
    }
    B(0,2.621,.038,D-.081,.478,.158,paint)
    print('n'+(gen?129:nap?130:127),0,2.505,.134,.403,.206)
    if(open||large){
       // Soft depth and threshold occlusion below the swinging leaf.
       shadow(0,.018,.212,2.16,.801)
       B(0,.019,.132,D-.095,.014,.156,trim)
    }
    B(0,3.184,.086,w-.013,.866,.27,paint)
    B(0,3.611,.136,w+.079,.094,.387,trim)
    B(0,2.836,.189,w-.031,.086,.274,trim)
    card(key,0,3.207,.23,w-.105,.742)
    if(!side){
       const reach=gen?1.252:cas?1.382:.941
       const rise=gen?.297:.264
       B(0,2.937-rise*.5,.179+reach*.5,w-.031,.081,hypot(reach,rise),cover,0,atan2(rise,reach))
       const y=2.852-rise,z=.163+reach
       B(0,y,z,w-.044,.273,.063,cover)
       for(let t of [-1,0,1]){
          const x=t*(E-.154)
          pole(x,2.283,.133,x,y+.091,z,.032,iron)
          pole(x,2.915,.177,x,y+.046,z,.031,0x6e5541)
          const u=(E-.693)*t
          pole(u,3.599,.181,u,3.748,.747,.033,iron)
          B(u,3.717,.76,.226,.108,.142,iron,0,-.151)
          B(u,3.641,.733,.177,.047,.083,skin.light,0,-.27)
          if(t!==0){
             B(t*E*.545,2.617,.641,1.09,.039,.093,skin.light)
             pole(t*E*.545,2.861,.641,t*E*.545,2.623,.641,.019,iron)
          }
       }
       const name=gen?'valanceGen':cas?'valanceBella':'valanceNap'
       plaque(name,0,y,z+.041,gen?3.901:cas?2.712:5.398,.234)
       if(gen){
          const n=floor(w/.272)
          if(!k.eco)plaque('awning',0,2.953-rise*.5+.047,.182+reach*.5,w-.07,hypot(reach,rise),0,atan2(rise,reach)-H)
          if(!small.has('scallop'))small.set('scallop',new T.CircleGeometry(1,7,PI,PI))
          for(let i=0;i<n;i++){
             const x=(i+.5-n/2)*w/n
             k.add(small.get('scallop'),cover,artPose.makeScale(.5*w/n,.094,1).setPosition(x,y-.104,z+.026))
          }
          B(0,y-.124,z+.043,w-.069,.019,.019,0xf1c087)
       }
       B(0,y+.128,z+.034,w-.057,.024,.021,trim)
    }
    if(seats){
       const selection=seats.length===2?[0]:seats.length===3?[0]:key==='130'?[0,2,3]:key==='napoli'?[0,2]:[]
       for(let [j,x] of seats.entries())furnishings.push(function alFresco(){
          table(key,x,1.341,j)
          if(selection.includes(j)&&!gen&&!cas){
             // Adjacent red parasols at the main Napoli corner are smaller.
             silk(x,1.341,true,j===0)
          }
          if(gen&&key==='129'&&!j)silk(x,1.341,false,true)
       })
       G(w*.38,0,1.978,-.338,()=>{
          B(0,.63,0,.602,1.112,.063,paint,0,-.208)
          B(0,.633,-.316,.61,1.118,.046,trim,0,.244)
          plaque(nap?'cafe':cas?'pasta':'chalk',0,.64,.043,.551,1.064,0,-.208)
          for(let t of pair)B(t*.283,.639,.023,.037,1.135,.08,trim,0,-.208)
          shadow(0,.014,-.086,.788,.841)
       })
       for(let t of pair){
          const x=t*(E-.587)
          if(gen){
            pole(x,2.639,.207,x,2.476,.517,.02,iron)
            petunias(x,1.966,.516,bloom,.811,true)
          }else petunias(x,.487,.402,bloom,.96,false)
       }
       if(gen&&key==='129'){
          const x=-E+.051
          goldenPost(x,.266,2.841)
          globeLamp(x+.134,2.037,.767,true)
          plaque('breakfast',x+.338,1.154,.366,.24,1.417)
          B(x+.338,1.155,.336,.267,1.438,.049,0x672116)
          B(x+.731,1.371,.292,.579,1.066,.059,oak)
          plaque('pasta',x+.731,1.373,.333,.538,1.032)
          G(x+.826,5.127,.921,0,()=>{
             for(let s of pair){
                pole(0,s*.761,-.871,0,s*.761,.82,.042,iron)
                plaque('dawn',s*.059,0,.01,1.521,1.387,s*H)
             }
             B(0,0,0,.101,1.46,1.59,0x884431)
          })
       }
       if(cas&&open)for(let t of pair)lampShade(t*w*.267,2.195,-1.715)
       if(key==='130'||key==='napoli'||key==='127'){
          const label=key==='127'?'127B':'napoliB',x=key==='napoli'?-E+.367:E-.365
          const width=cas?1.101:.916,height=cas?4.811:3.981
          const y=4.204+height*.5,z=1.064
          B(x,y,z,.161,height+.077,width+.085,paint)
          for(let t of pair){
             pole(x,y+t*height*.516,.01,x,y+t*height*.516,z+width*.5,.043,iron)
             card(label,x+t*.089,y,z,width,height,t*H)
          }
       }
       k.night?.shop(0,2.335,.565,w,gen?0xffcb7f:0xffddaf,.661)
    }else if(side){
       const h=2.619
       B(0,h,.801,w-.157,.069,1.235,cover,0,.132)
       B(0,h-.141,1.39,w-.191,.201,.063,cover)
       plaque(gen?'valanceGen':cas?'valanceBella':'valanceNap',0,h-.147,1.434,gen?3.834:cas?2.769:5.181,.196)
       for(let t of pair)pole(t*(E-.219),2.243,.148,t*(E-.219),2.566,1.378,.023,iron)
    }
    if(furnishings.length)stages(k,...furnishings)
 }
 function shop(key,w,pad){
   const [name,sub,bg,fg,color,trim,open]=fronts[key]
   const kind=entries[key][3],cafe=['cafe','cake'].includes(kind),traditional=['129','gennaro','193'].includes(key)
   const triColor=['105','120','141'].includes(key),modern=kind==='modern'
   const cloth=traditional?0xbc2a21:key==='132'||key==='132a'||key==='108'?0x245280:color
   const frame=traditional?0x986330:key==='148'?0xa9a5a1:trim
   const awning=modern?.89:['napoli','130'].includes(key)?.252:['148','125','123','127','bella','108','129','141','134'].includes(key)?.426:cafe?1.83:traditional?1.36:key==='149'?1.56:1.45
   const front=key==='149'?2.73:key==='122'?w*.57:w-.192
   if(!near){
     P(0,1.608,.044,w,3.19,frame)
     card(key,0,3.18,.152,w*.955,.685)
     B(0,2.607,awning*.5,front,.095,awning,cloth,0,.201)
     return
   }
   if(cornerTrade.has(key))return cornerCase(key,w,pad)
   if(terrazza(key))return terraceFront(key,w,pad,frame,open,cafe)
   // Shop front over a raised concrete apron spanning the survey/setback gap.
   if(!open&&key!=='193')P(0,1.746,-.011,w,3.54,frame)
   B(0,-.094,pad/2,w,.205,pad,skin.flags)
   const depth=5.84
   if(open){
     // Keep the established sequence for the exterior decor.
     if(!cafe&&!['129','napoli','125','146'].includes(key))r()
     if(!specialty.has(key))dine.inside(key,w,depth)
   }
   lintel(key,w,frame,open,seatingKeys.has(key),cafe)
   strip(0,3.126,.044,w,.746,.286,frame)
   strip(0,3.531,.11,w,.107,.428,modern?slate:iron)
   const count=w>8?3:2,door=1.693,bay=(w-door)/(2*count)
   for(let side of [-1,1]){
    for(let j=0;j<count;j++){
      const x=side*(door*.5+bay*(j+.5))
      strip(x,.248,.087,bay,.487,.203,frame)
      strip(x,.493,.211,bay+.026,.088,.201,modern?iron:limestone)
      const variant=r()*3|0
      const display=cafe?16+j%2:kind==='gift'||kind==='holiday'?18+j%2:
        traditional&&j===1?20:modern&&j===0?8:11+variant
      dine.front(key,x,bay,display,open||key==='193',j===count-1,frame,side,j,w)
      post(x+side*bay/2,1.427,.094,traditional?.158:.079,2.847,.218,frame)
      strip(x,2.242,.122,bay,.079,.122,frame)
      if(modern||cafe)post(x,1.654,.096,.04,2.23,.112,frame)
      if(j===0&&side===1&&(kind==='room'||cafe)&&!open)card(15,x,1.469,.139,.428,.628)
      if(j===1&&side===1&&!traditional&&r()>.4&&!open)card(21,x,1.858,.081,.577,.277)
    }
    post(side*(w/2-.07),1.727,.091,.159,3.423,.242,frame)
    B(side*door/2,1.407,.043,.105,2.816,.241,frame)
    if(traditional)lamp(side*w*.367,2.023)
   }
   strip(0,2.526,.024,door,.51,.187,frame)
   for(let side of [-1,1]){
     // The outer pair swings fully inward at the restaurants with rooms.
     G(side*door*.5,0,0,open?-side*1.46:0,()=>{
       const x=-side*door*.25
       B(x,1.134,.08,door/2-.028,2.239,.062,frame)
       const doorPanel=open?15:kind==='gift'?18:kind==='holiday'?19:cafe?(side>0?16:17):modern?8:9
       if(!open||side>0)card(doorPanel,x,1.315,.116,door/2-.157,open?.93:1.649)
       B(x-side*.281,1.108,.193,.042,.317,.111,amber)
     })
   }
   const sw=modern?w*.59:w*.95
   card(key,0,3.148,.196,sw,.643)
   if(kind==='holiday'){
     for(let x=-w*.456;x<w*.46;x+=.249)B(x,3.432,.227,.051,.052,.063,skin.light)
     for(let side of [-1,1]){
       tree(w*.393*side,.669)
       for(let i=0;i<9;i++){
         const u=i*(PI/4),h=.863+i*.069
         k.add(new T.OctahedronGeometry(.054).translate(w*.393*side+.166*Math.sin(u),h,.669+.147*Math.cos(u)),i%2?amber:crimson)
       }
       B(side*1.01,1.178,.243,.219,2.288,.236,jade)
       for(let n=0;n<7;n++)B(side*1.01,.129+n*.349,.265,.261,.107,.279,n%2?crimson:amber,0,0,-.33)
     }
   }
   if(['126','131','135','118','112','115'].includes(key)){
     // Outward-facing souvenir displays. Keep each small rack against the
     // shopfront so it cannot block the pedestrian route.
     for(let s of [-1,1]){
       const x=s*w*.311,wide=Math.min(1.62,w*.31)
       shadow(x,.014,.658,wide*1.48,1.17)
       B(x,.567,.531,wide,.859,.462,frame)
       for(let j=0;j<3;j++)card((j+s)%2?18:19,x+(j-1)*wide*.324,.584,.775,wide*.309,.743)
       for(let i of [-1,1]){
         B(x+i*wide*.473,1.086,.556,.039,2.119,.048,iron)
         B(x+i*wide*.461,.087,.555,.093,.161,.161,iron)
       }
       B(x,2.11,.553,wide,.041,.049,iron)
       for(let i=0;i<4;i++){
         const u=x+(i-1.5)*wide*.238
         for(let j=0;j<4;j++)B(u,1.022+j*.068,.566,wide*.226,.065,.391,[0x9f272c,0xd8d2bc,0x344c4f,0x303444,0x82795f][(i+j)%5])
         const m=[0x272e41,0xd7d5c9,0xa4362b,0x4d5150][(i+(s>0?1:0))%4]
         B(u,1.765,.587,wide*.187,.521,.052,m)
         B(u,1.935,.587,wide*.24,.148,.045,m)
         B(u,2.057,.587,.031,.116,.047,iron)
         P(u,1.842,.616,wide*.117,.043,bone)
         P(u,1.78,.616,.084,.082,crimson,0,0,PI/4)
       }
     }
   }
   if(key==='cannoli')print('canoli',1.77,1.956,.284,1.574,.392)
   if(!modern&&key!=='148'){
     const slope=key==='napoli'||key==='130'?.19:key==='125'?.134:.236
     const h=2.927-awning*Math.tan(slope)
     function band(x,size,m){
       B(x,(2.927+h)*.5,awning/2+.16,size,.082,awning/Math.cos(slope),m,0,slope)
       B(x,h-.091,awning+.147,size,.232,.057,m)
     }
     if(key==='149'){
       const p=new T.Shape()
       p.moveTo(-front*.5,2.287);p.lineTo(front*.5,2.287);p.lineTo(front*.5,2.8)
       p.quadraticCurveTo(0,3.651,-front*.5,2.8);p.closePath()
       k.add(new T.ExtrudeGeometry(p,{depth:awning,curveSegments:10,bevelEnabled:false}).translate(0,0,.157),cloth)
       card(key,0,2.634,awning+.169,front*.91,.563)
     }else if(triColor){
       for(let i=-1;i<=1;i++)band(i*front/3,front/3,[jade,0xe6d8bc,crimson][i+1])
     }else band(0,front,cloth)
     if(traditional){
       for(let j=0;j<floor(front/.233);j++){
          const n=floor(front/.233),x=front*((j+.5)/n-.5)
          k.add(new T.CylinderGeometry(.129,.129,.041,9).rotateX(H).translate(x,h-.143,awning+.149),cloth)
          P(x,h-.129,awning+.178,.096,.017,bone)
       }
       B(0,h-.016,awning+.181,front-.088,.034,.018,0xf5cc89)
     }else if(key!=='149')hem(key,front,h,awning+.183,cloth,cafe,triColor,seatingKeys.has(key))
     for(let side of [-1,1])pole(side*(front/2-.149),2.229,.149,side*(front/2-.149),h,awning,.034,iron)
   }else if(modern){
     B(0,2.843,.716,w,.095,1.38,0x627777,0,.069)
     for(let x=-w/2+.11;x<w/2;x+=1.145)B(x,2.883,.733,.047,.074,1.445,slate,0,.069)
   }
   if(skin.signs[key+'B']&&!['125','127','napoli'].includes(key)){
     const width=.617,height=['napoli','127','125'].includes(key)?3.88:2.448
     const x=key==='napoli'?w*.444:key==='127'?-w*.437:w*.324,y=4.254+height/2
     for(let t of [-1,1])B(x,y+t*height*.463,1.194,.062,.066,2.45,iron)
     B(x,y,1.987,.189,height+.11,width+.11,iron)
     for(let sign of [-1,1])card(key+'B',x+sign*.102,y,1.987,width,height,sign*H)
   }
   if(seatingKeys.has(key)){
     for(let s of [-1,1]){
       const x=w*.284*s,z=1.341
       dine.setting(x,z,key,s>0?1:0,cafe,true)
       umbrella(x,z,key)
     }
     const sign=w*.38
     G(sign,0,1.978,-.372,()=>{
       B(0,.638,0,.618,1.111,.083,oak,0,-.204)
       B(0,.638,-.31,.612,1.111,.067,frame,0,.248)
       const chalk=cafe?((key==='108'||key==='roma')?0:4):(parseInt(key,10)||key.length)%5+1
       print('board'+chalk,0,.658,.052,.553,.956,0,-.204)
     })
     if(key==='134'||key==='napoli'||key==='148'||key==='142')tree(-w*.437,1.572)
   }
 }

 function festival(x,z,w,legend){
    if(legend&&!northSection)return gateway(x,z,w)
    return festoons(x,z,w,legend)
 }
 // Plated street names and an old red newspaper cage on the wider
 // corner. Surveyed hydrant at (517.61,382.58) stays on its own pad.
 function cornerSigns(){
    function plate(x,y,z,w,h,a,key,metal){
       G(x,y,z,a,()=>{
          B(0,0,0,w,h,.047,metal)
          for(let t of pair){
             enamelCard(key,0,0,t*.032,w-.022,h-.013,t<0?PI:0)
             B(-w*.375*t,0,.046,.018,.019,.021,0x9f9c8f)
          }
       })
    }
    function curb(x,z,a,east){
       const U=x-b.x,V=z-b.z,cs=cos(b.ry),sn=sin(b.ry),gray=0x747673
       G(U*cs-V*sn,.004,U*sn+V*cs,a-b.ry,()=>{
          const tone=east?0x697876:0x736e67
          shadow(0,.006,0,1.18,.978)
          R(0,-.01,0,0,.149,0,.241,slate,10)
          R(0,.13,0,0,.698,0,.189,east?0x98251a:gray,9)
          R(0,.697,0,0,6.186,0,.103,tone,9)
          for(let y of [.144,.55,.718,1.093,1.91,2.318,3.152,3.791,4.185,4.591,5.83,6.213]){
             R(0,y-.053,0,0,y+.021,0,y<.8?.208:.119,gray,8)
          }
          B(0,.429,.195,.182,.228,.053,iron)
          B(0,.436,.236,.124,.146,.04,0x91918a)
          for(let s of pair)R(s*.157,-.01,.163,s*.157,.113,.163,.029,0xa69d8d,6)
          B(0,1.482,.118,.208,.317,.169,slate)
          B(0,1.557,.229,.137,.078,.066,gray)
          if(east){
             plate(.759,3.933,0,1.387,.427,.141,'canal',iron)
             plate(0,4.312,-.854,1.562,.438,H+.15,'mul',iron)
             plate(.175,3.428,.051,1.038,.376,.142,'way',slate)
             plate(0,2.716,.176,.594,.846,.168,'noTurn',slate)
          }else{
             plate(0,2.624,.174,.523,.766,.083,'load',slate)
             plate(-.266,3.489,-.087,1.04,.334,.087,'way',slate)
          }
          // A swept double stay carries a shallow LED head. The crossing
          // signals themselves continue to use the city's timed controller.
          const s=east?1:-1
          const path=[[0,5.38],[.191,5.873],[.633,6.262],[1.232,6.493],[2.818,6.532]]
          for(let j=1;j<path.length;j++){
             const [u,y]=path[j-1],[v,h]=path[j]
             R(-u*s,y,0,-v*s,h,0,.053,0x959789,7)
          }
          R(0,6.169,0,-2.332*s,6.542,0,.032,gray,6)
          B(-3.088*s,6.513,0,.723,.116,.302,gray)
          B(-3.129*s,6.434,0,.613,.044,.267,skin.light)
          k.night?.light(-3.061*s,6.27,0,0xfff4da,.682,'street')
       })
    }
    curb(531.371,379.314,.088,true)
    curb(520.892,380.488,1.672,false)
    const X=519.143-b.x,Z=381.589-b.z,cs=cos(b.ry),sn=sin(b.ry)
    G(X*cs-Z*sn,.007,X*sn+Z*cs,.112-b.ry,()=>{
       shadow(0,.004,0,1.154,1.124)
       B(0,.456,0,.54,.767,.499,0x491e1a)
       for(let j=0;j<4;j++)G(0,0,0,H*j,()=>{
          B(0,.468,.249,.552,.817,.031,0xa12c25)
          enamelCard('leaf',0,.477,.277,.414,.622)
          B(.278,.53,.243,.041,1.083,.062,0x76201c)
          B(0,.946,.263,.527,.079,.044,iron)
          B(0,1.102,.261,.592,.086,.055,crimson)
       })
       B(0,1.117,0,.544,.077,.492,0x96241c)
    })
 }
 function signalCorner(){
    // Hester runs west, Mulberry north. Both traffic heads and the two
    // walking countdown panels sample the city controller's existing atlas.
    const head=k.shared.signalHeads,steel=0x8c8d84,casing=0xed9513
    function lens(axis,id,x,y,z,w,h=w){
       if(!head)return
       const [a,b,u,v]=head.slot(axis,id)
       const key='lens'+axis+':'+id,disk=id<3
       if(!small.has(key)){
          const g=disk?new T.CircleGeometry(1,12):new T.PlaneGeometry()
          const uv=g.attributes.uv
          // Countdown strips use a special UV channel. Only 0 and 1
          // are valid v coordinates at the four vertices of a panel.
          for(let i=0;i<uv.count;i++)uv.setXY(i,a+uv.getX(i)*u,b+uv.getY(i)*v)
          small.set(key,g)
       }
       k.add(small.get(key),head.material,artPose.makeScale(w,h,1).setPosition(x,y,z))
    }
    function lantern(axis){
       B(0,0,0,.357,.997,.249,casing)
       for(let s of pair){
          B(.178*s,0,.113,.023,.962,.068,0xd78a19)
          B(.147*s,.489*s,-.041,.039,.063,.102,0xcb781b)
       }
       for(let j=0;j<3;j++){
          const y=(1-j)*.328
          B(0,y,.125,.321,.316,.057,0xe69521)
          R(0,y,.151,0,y,.174,.149,iron,12)
          lens(axis,j,0,y,.179,.137)
          cast('visor',()=>new T.CylinderGeometry(.151,.155,.197,10,1,true,-H,H*2).rotateX(-H),casing,0,y,.257,1,1,1)
          cast('veil',()=>new T.CylinderGeometry(.146,.15,.204,10,1,true,H,-H*2).rotateX(-H),iron,0,y,.256,1,1,1)
          for(let t of pair)B(t*.15,y-.048,.236,.016,.107,.181,0xda8b21)
       }
    }
    function walk(axis,a,x){
       G(0,2.524,0,a,()=>{
          B(x,0,.099,.69,.504,.184,0xdb8f23)
          B(x,0,.194,.664,.458,.029,0x28251e)
          for(let j of [0,1]){
             lens(axis,j+3,x+(j-.5)*.302,.001,.213,.302,.391)
             const u=j?1:-1
             R(0,u*.32,0,x,u*.32,.089,.027,0x696a61,6)
             R(x,u*.321,.089,x,u*.232,.089,.033,0x8f8d7c,6)
             B(x+u*.322,0,.254,.025,.437,.128,iron)
          }
          B(x,.224,.26,.652,.033,.181,0x39362f)
          B(x,-.236,.231,.662,.019,.131,0xb87315)
       })
    }
    function blade(id,dir,y,d,w,h){
       G(0,y,0,dir,()=>{
          const x=(w*.5+.109)*d
          R(0,-.042,0,.174*d,-.042,0,.038,steel,6)
          B(x,0,0,w,h,.032,0x646863)
          for(let s of pair)plaque(id==='oneway'&&s>0?'right':id,x,0,.019*s,w-.011,h-.009,s===1?0:PI)
       })
    }
    function mast(span,axis){
       // The arm has a shallow high end, two fine tension stays and a
       // short pendant. Three die-cast visors sit in front of the lenses.
       const path=[[0,4.148],[.169,4.732],[.441,5.412],[.734,5.947],[.96,6.169],[1,6.176]]
       for(let j=1;j<path.length;j++){
          const [u,y]=path[j-1],[v,Y]=path[j]
          R(span*u,y,0,span*v,Y,0,.074,steel,8)
       }
       B(0,6.442,0,.103,.097,1.066,0x757877)
       for(let s of pair)R(0,6.443,.471*s,span*.938,6.146,0,.013,steel,5)
       R(span,6.19,0,span,5.731,0,.043,steel,7)
       R(span,5.88,0,span,5.814,0,.076,0xc07c16,6)
       G(span,5.251,0,0,()=>lantern(axis))
    }
    function post(x,z,s,t){
       const isWest=s>0,north=t>0
       G(x,0,z,0,()=>{
          const bottom=isWest?0x93918a:0xa43421,top=isWest?6.593:4.364
          shadow(0,.011,0,1.042,.931)
          cast('foot',()=>new T.CylinderGeometry(.164,.224,.628,8),bottom,0,.319,0,1,1,1)
          B(0,.307,.177,.19,.314,.053,0x606362)
          B(0,.301,.211,.168,.265,.028,bottom)
          R(0,-.011,0,0,.109,0,.242,0x686762,8)
          R(0,.587,0,0,top,0,.096,steel,9)
          for(let a of [.139,.561,.639,.691,2.213,2.869,3.14,3.582,4.183,top-.077])R(0,a-.027,0,0,a+.029,0,a<.71?.183:.113,a<.6?bottom:0x7d7f72,9)
          B(.101*s,1.143,0,.104,.343,.157,0xd18e24)
          B(.162*s,1.21,0,.023,.176,.152,0xf0ebd5)
          R(.151*s,1.058,0,.21*s,1.058,0,.047,slate,8)
          walk(1,north?0:PI,-s*t*.449)
          walk(0,H*s,s*t*.445)
          if(isWest)G(0,0,0,north?0:H,()=>mast(north?6.163:5.682,+north))
          if(north===isWest){
             blade('hesterPlate',.013,3.327,-s,1.346,.381)
             blade('mulPlate',H-.011,3.759,t,1.497,.373)
          }else{
             // Mulberry is one-way north. From the east, north is right.
             blade('oneway',H,3.341,t,1.084,.332)
          }
       })
    }
    post(-4.256,62.713,1,1)
    post(6.204,63.974,-1,1)
    post(5.743,73.988,-1,-1)
    post(-5.662,74.337,1,-1)
 }
 function events(){
   if(northSection){
     festival(.698,-11.4,10.08,true)
     if(near){
       festival(1.43,-39.2,10.68,false)
       festival(1.251,-76.25,10.476,false)
       festival(-1.184,-112.82,10.21,false)
     }
   }else{
     festival(-2.29,108.26,10.418,true)
     if(near){
       festival(-1.541,77.38,10.55,false)
       festival(-.476,42.48,10.921,false)
       festival(.09,11.62,10.58,false)
     }
   }
   if(!near)return
   let spans=northSection?[[-115,-.81],[-94,.09],[-73,1.28],[-55,1.59],[-37,1.39],[-17,.614]]:
     [[17,0],[34,-.42],[54,-1.04],[71,-1.55],[92,-2.034]]
   for(let [z,x] of spans){
      function point(t){return [x-7.74+15.62*t,8.02-4.62*t*(1-t),z-dz+t*.29]}
      for(let j=1;j<5;j++)pole(...point((j-1)*.25),...point(j*.25),.019,iron)
      for(let j=0;j<19;j++){
        const [X,y,Z]=point((.5+j)/19)
        if(j%4===1){
          for(let a of [-1,0,1])B(X+.168*a,y-.177,Z+.014*a,.171,.373,.018,[0x255f40,bone,crimson][a+1])
        }else B(X,y-.037,Z,.067,.097,.067,skin.light)
      }
   }
 }
 const arrangement=data||prepare(lots,northSection,b)
 const garden=near?window.CityBotanicals?.(k):null
 if(near)stages(k,function artwork(){enamel(k)})
 if(near&&!northSection)stages(k,function trade(){canalCorner(k)})
 G(b.x,0,b.z,b.ry,()=>{
    const jobs=arrangement.walls.map(({bin,h,n,c,points,cut,runs})=>function facade(){
       const facadeH=bin===1003077&&lod<2?h-4.12:h
       shell(points,facadeH,c,cut,bin===1003077)
       if(lod===2)return
       for(let {X,Z,yaw,w,list,span,pad,bays,rail} of runs){
         G(X,0,Z,yaw,()=>{
            function upperFloors(){exterior(bin,w,facadeH,n,bays,list[0],rail,c)}
            if(near&&list.some(key=>terrazza(key)||cornerTrade.has(key))){
               stages(k,upperFloors,...list.map((key,i)=>function stores(){
                  const off=(i+.5-list.length/2)*span
                  G(off,0,0,0,()=>shop(key,span,pad))
               }))
            }else{
               upperFloors()
               for(let i=0;i<list.length;i++){
                  const key=list[i],off=(i+.5-list.length/2)*span
                  G(off,0,0,0,()=>shop(key,span,pad))
               }
            }
         })
       }
    })
    if(lod<2)jobs.push(events)
    if(near&&northSection)jobs.push(signalCorner)
    if(near&&!northSection)jobs.push(cornerSigns,()=>cornerPlane.dispose())
    stages(k,...jobs)
 })
 if(near)for(let plan of arrangement.plans)stages(k,function specialtyRoom(){
    G(plan.X,.02,plan.Z,plan.ry,()=>supper(k,skin,card,dine,plan))
 })
 // Keep the masonry parapet and pitched atrium legible from the air as
 // the detailed interior unloads. Opaque tinted panes stand in for glass.
 if(!near)for(let plan of arrangement.plans)if(plan.key==='125')stages(k,function atrium(){
    G(plan.X,.02,plan.Z,plan.ry,()=>{
      const x=(plan.hi+plan.lo)*.5,w=plan.hi-plan.lo,d=plan.depth-13.146,z=-13.146-d*.5
      B(x,1.717,z,w+.192,3.82,d,0xa66548)
      for(let s of pair){
         const X=x+s*w*.25,a=-s*atan2(2.168,w*.5),l=hypot(2.168,w*.5)
         B(X,4.732,z,l,.112,d,0x779291,0,0,a)
         B(x+s*w*.5,3.517,z,.368,.21,d+.067,0xe0bf92)
         if(lod<2)for(let i=0;i<=9;i++)B(X,4.794,z+d*(i/9-.5),l-.035,.113,.074,slate,0,0,a)
         for(let i=0;i<6;i++){
            const h=2.168*(1-(i+.891)/6)
            B(x+s*(i+.5)*w/12,3.583+h*.5,z-.5*d+.062,w/12,h,.093,0x617673)
         }
      }
      B(x,5.874,z,.183,.157,d+.06,slate)
    })
 })
}
function block(x,z,y){
 if(y>3.5||Math.abs(z)>78||Math.abs(x)>44)return false
 const {plans,walk}=data
 for(let plan of plans){
    const hit=dinnerHit(plan,x,z,false)
    if(hit!==undefined)return hit
 }
 let solid=false
 for(let {X,Z,cs,sn,span,key,ring,terrace} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn,a=Math.abs(u)
   if(v>-.12&&v<2.22&&seatingKeys.has(key)){
     if(Math.abs(v-1.341)<.359){
       if(terrace){for(let i=0;i<terrace.length;i++)if(Math.abs(u-terrace[i])<.754)return true}
       else if(Math.abs(a-span*.284)<.771)return true
     }
     if(Math.abs(u-span*.38)<.33&&Math.abs(v-1.827)<.303)return true
   }
   if(!ring)continue
   if(v>0&&v<.22&&a<.82&&a>.647)return true
   if(v>.18||v< -38||a>43||!CityGeo.contains(ring,x,z))continue
   solid=true
   // Adjacent open fronts can meet around a corner of the same footprint.
   if(v< -5.84||a>span/2)continue
   if(v>-.92)return a>.647
   if(v< -4.297||a>span/2-1.23)return true
   return Math.abs(a-(span-1.94)*.2985)<.784&&(Math.abs(v+1.43)<.401||Math.abs(v+3.312)<.401)
 }
 return solid
}
function walkHeight(x,z){
 if(Math.abs(z)>78||Math.abs(x)>41)return
 const {plans,walk}=data
 for(let plan of plans){
    const deck=dinnerHit(plan,x,z,true)
    if(deck!==undefined)return deck
 }
 for(let {X,Z,cs,sn,span,key,ring,pad} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn
   if(Math.abs(u)>span*.5)continue
   if(v>=0&&v<=pad)return .009
   if(ring&&v<0&&v>=-5.84&&CityGeo.contains(ring,x,z))return .02
 }
}
const ignoreBins=lots.filter(row=>row.slice(4).some(f=>f[3].split(' ').some(key=>fronts[key][6]))).map(row=>String(row[0]))
return {
 init(k,b){
   data=prepare(lots,northSection,b)
   window.MulberryDining.register(k,b,lots,{
      1077451:'191',1003077:'149',1003078:'145',1002630:'108',1002658:'105a',
      1002652:'127',1077452:'146',1002633:'120',1003083:'129',1066508:'132'
   })
   for(let args of northSection?[[1077451,'148',16,17,3,0],[1003083,'129',5,7,2,0],[1066508,'132',11,12,5,3]]:
        [[1002653,'125',5,0,2,1],[1002630,'108',14,17,2,0]]){
      const plan=dinnerDoor(k,b,...args)
      if(!plan)continue
      data.plans.push(plan)
      // Keep 191 Grand's indexed portal and give the Mulberry side of the
      // corner an independent plan. All other public entries retain their ID.
      if(plan.key==='148'||plan.key==='125')continue
      const door=k.landmarkRetail?.find(p=>p.id===String(args[0]))
      if(door)Object.assign(door,{left:plan.lo,right:plan.hi,w:plan.hi-plan.lo,depth:plan.depth,u:0,walls:[]})
   }
 },
 bins:lots.map(row=>String(row[0])),ignoreBins,phased:true,phaseMid:true,block,walk:walkHeight,
 lon:northSection?-73.99760772568:-73.99822251097,lat:northSection?40.71872735514:40.71766415482,
 north:23.75371882071,w:79,depth:northSection?134:121,h:29,build
}
}
window.Landmarks||={}
window.Landmarks.mulberryGrand=district(grand,true)
window.Landmarks.mulberryCanal=district(canal,false)
// The two Hester arms already have DOT markings. The section of Mulberry
// closed to through traffic is missing both crosswalks in the open layer.
// Add the north/south arms and northbound stop bar to the shared paint pass.
const hesterPaint=[
 [510.982,256.911,0,-1543,292,722,0],
 [512.572,270.159,0,-1543,297,752,0],
 [512.99,273.153,1,-1543,39,734,0]
]
window.Landmarks.mulberryGrand.markings=rows=>rows.concat(hesterPaint.filter(([x,z,t])=>
 !rows.some(([u,v,q])=>q===t&&(u-x)**2+(v-z)**2<4.41)
))
})()
