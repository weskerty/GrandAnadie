'use strict'
// Broadway 45th—47th. Frame = 29° east of north about the survey origin below.
// Every display is original canvas artwork, projected over continuous LED faces.
;(()=>{
 const LM=window.Landmarks||={},cache=new WeakMap(),aim={lon:-73.98520,lat:40.75908,north:29}
 const coal=0x171a21,rail=0x979da3,silver=0xc4cccd,red=0xc71f24,gray=0x706e6b,obsidian=0x22272e
 const X=14.66423806,Z=-18.08058137
 const tags=[
 ['tkts','#ffffff','#e01d2a'],['BROADWAY    •    DISCOUNT TICKETS','#ffffff','#cd1727'],['tkts','#d81421','#ffffff'],
 ['DUFFY SQUARE','#e0cda7','#373731'],['T I M E S   S Q U A R E','#fffdeb','#13161a'],['R E N A I S S A N C E','#faf2dd','#292023'],
 ['1 5 6 0      B R O A D W A Y','#eadcbd','#272522'],['MARRIOTT   MARQUIS','#fff1e0','#242229'],['P A L A C E    T H E A T R E','#fdd69e','#602320'],
 ['T S X    B R O A D W A Y','#ffffff','#151518'],['G E O R G E    M.    C O H A N','#ddcbb0','#433831'],['F A T H E R    D U F F Y','#c6ae87','#333432'],
 ['W   47   ST','#f7f7ed','#14513b'],['BROADWAY','#ffffff','#144c33'],['BOX OFFICE','#fff4cc','#982527'],['THEATRE DISTRICT','#fff1e6','#253a4c']
 ]
 function* artwork(c,r){
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function grad(x,y,X,Y,...a){let g=c.createLinearGradient(x,y,X,Y);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
  function txt(s,x,y,h,col,width=466,font='900 @px Arial'){
   c.font=font.replace('@',h);c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,width)
  }
  function shape(p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
  function stars(n){for(let i=0;i<n;i++)disk(512*r(),512*r(),.4+r()*1.75,'#fff8ef98')}
  function ring(x,y,a,d,col){c.lineWidth=d;c.strokeStyle=col;c.beginPath();c.arc(x,y,a,0,Math.PI*2);c.stroke()}
  for(let i=0;i<12;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512);c.beginPath();c.rect(0,0,512,512);c.clip()
   switch(i){
   case 0: // Retro soda
    rect(0,0,512,512,grad(0,0,476,512,'#ef1237','#fc3514','#ad001d'))
    for(let j=0;j<55;j++)ring(512*r(),512*r(),2+r()*28,1.5,'#ffffff55')
    yield c
    c.save();c.translate(260,258);c.rotate(-.31)
    rect(-103,-187,206,374,grad(-105,0,106,0,'#85041d','#ed0019','#ff6348','#ee1835','#ce0711','#740019'))
    for(let y of [-194,187])rect(-101,y,202,10,grad(-100,0,100,0,'#717376','#ffffff','#d6d4db','#737476'))
    txt('POP!',0,-25,103,'#fff9e9',194,'italic 900 @px Georgia')
    txt('C H E R R Y',0,26,20,'#ffecd1',155)
    for(let j=0;j<82;j++)disk(r()*195-98,r()*360-180,1+r()*2.6,'#ffe4bc68')
    c.restore();txt('TASTE THE CITY',256,471,29,'#fff8f4');break
   case 1: // Celestial
    rect(0,0,512,512,grad(0,0,465,488,'#030829','#0b2e79','#803de5','#fc639e'))
    stars(400)
    yield c
    disk(253,205,138,grad(110,70,318,341,'#efffff','#76ffff','#6644c7','#141144','#05091e'))
    c.save();c.translate(256,215);c.rotate(-.28);c.scale(1,.2)
    for(let j=0;j<14;j++)ring(0,0,180+j*6,j%4?2:6,'#ffd385be')
    c.restore()
    txt('O R B I T',256,404,73,'#ffffff');txt('A   N E W   F R O N T I E R',256,461,16,'#fff7fe');break
   case 2: // Night skyline
    rect(0,0,512,512,grad(0,0,0,506,'#411246','#ef406a','#ff7a4f','#faac30'))
    disk(298,303,133,'#ffeba8')
    for(let k=0;k<3;k++)for(let x=0;x<512;){
     const w=r()*50+12,h=52+r()*(217-k*56),y=512-h
     rect(x,y,w,h,['#9f365c','#4a174a','#1d1232'][k]);rect(x+4,y-11,w*.5,11,'#371949')
     for(let u=x+4;u<x+w-4;u+=6)for(let v=y+6;v<512;v+=9)if(r()<.33)rect(u,v,3,4,'#ffcf75')
     x+=w-1
    }
    txt('MANHATTAN',256,90,91,'#ffefc3',437,'bold @px Georgia');txt('AFTER DARK',256,178,75,'#fff9ed',450,'italic bold @px Georgia')
    txt('THE  MUSICAL',256,463,31,'#ffffff');break
   case 3: // Electric running shoe
    rect(0,0,512,512,'#cff72f')
    for(let y=-150;y<650;y+=40)shape([[0,y],[512,y-98],[512,y-90],[0,y+3]],'#a7e719')
    txt('MOVE.',248,101,122,'#101639',430,'italic 900 @px Arial')
    c.save();c.translate(246,258);c.rotate(-.28)
    c.beginPath();c.moveTo(-210,31);c.bezierCurveTo(-174,-2,-91,17,-27,-80);c.lineTo(98,-29);c.lineTo(160,-93);c.lineTo(203,67);c.lineTo(-189,83);c.closePath();c.fillStyle=grad(-201,0,200,0,'#ed6412','#ff4218','#f8154f');c.fill()
    shape([[-211,29],[82,34],[203,14],[208,78],[-114,97],[-217,73]],'#fbf2dd')
    for(let j=-3;j<=4;j++)shape([[j*22,-16],[j*22+28,-21],[j*22+6,26],[j*22-11,25]],'#231742')
    for(let j=0;j<15;j++)rect(-180+25*j,63,17,5,'#8c8276')
    c.restore();txt('E V E R Y   M I L E',252,451,29,'#141a36');break
   case 4: // Headphones
    rect(0,0,512,512,grad(84,30,430,512,'#e5fcff','#34adc6','#002757'))
    for(let j=0;j<6;j++)ring(257,228,126+30*j,2,'#ffffff47')
    c.save();c.translate(244,227);c.rotate(.23)
    c.strokeStyle='#172440';c.lineWidth=26;c.beginPath();c.arc(0,0,148,Math.PI*.92,Math.PI*2.12);c.stroke()
    for(let d of [-1,1]){
     c.save();c.translate(130*d,59);c.rotate(.25*d);c.scale(.69,1.15)
     disk(0,0,90,'#132344');disk(12*d,-4,79,grad(-86,-52,58,46,'#faf9f3','#b9d0d6','#6f879c','#314966'))
     ring(19*d,0,57,2,'#eff6fc');c.restore()
    }
    c.restore();txt('A U D I O   /   0 1',256,435,43,'#ffffff');break
   case 5: // Theatre lights
    rect(0,0,512,512,grad(0,0,512,512,'#1e091e','#83244d','#330a22'))
    for(let i=0;i<20;i++)for(let side of [18,494]){
     disk(16+i*25,side,6,'#ffdb7a');disk(side,16+i*25,6,'#ffed95')
    }
    for(let x of [99,256,413])shape([[x,14],[x+167,474],[x-163,474]],'#ffda8036')
    txt('LIVE',256,168,150,'#fff0b5',424,'bold @px Georgia')
    txt('on BROADWAY',256,292,75,'#fff4cc',415,'italic bold @px Georgia')
    txt('N O W    P L A Y I N G',256,411,22,'#fff6d4');break
   case 6: // Alpine travel
    rect(0,0,512,512,grad(0,0,0,480,'#2faad3','#f6eac9'))
    disk(374,196,77,'#fffdb7')
    for(let j=0;j<5;j++)for(let x=-30;x<550;x+=117){
     let y=104+j*64+r()*74
     shape([[x-169,535],[x,y],[x+205,535]],['#dae2db','#a6c6cc','#6694af','#215984','#003253'][j])
     shape([[x-169,535],[x,y],[x-9,y+69],[x+46,535]],'#052d655e')
    }
    txt('ASCEND',256,72,80,'#ffffff',468);txt('B E Y O N D   T H E   C I T Y',256,465,18,'#d7faff');break
   case 7: // Graphic eye
    rect(0,0,512,512,'#ef4991')
    for(let i=0;i<50;i++)disk(r()*512,r()*512,6,'#ff9657')
    c.beginPath();c.moveTo(38,227);c.bezierCurveTo(146,47,353,54,476,227);c.bezierCurveTo(353,382,141,383,38,227);c.fillStyle='#fff7d1';c.fill()
    disk(255,224,107,'#241451');disk(255,224,82,'#58cabb');disk(255,224,58,'#261553');disk(283,201,23,'#fffffd')
    txt('BE SEEN',255,423,88,'#16124a');break
   case 8: // Oranges
    rect(0,0,512,512,'#00825c')
    for(let j=0;j<9;j++){
     let x=(j%3)*212+4,y=Math.floor(j/3)*248+8
     disk(x,y,103,'#f58109');disk(x,y,98,'#fff6cf');disk(x,y,89,'#ffae12')
     c.save();c.translate(x,y);for(let a=0;a<10;a++){rect(0,-90,4,92,'#ffeab5');c.rotate(Math.PI/5)}c.restore()
    }
    disk(250,244,159,'#053f31');txt('JUICY',254,231,83,'#fff9cc',280,'italic bold @px Georgia');txt('F R E S H',256,291,22,'#ffd875');break
   case 9: // Midnight programme
    rect(0,0,512,512,'#090916');stars(440)
    for(let a=0;a<32;a++){
      if(a%8===0)yield c
      ring(235+a*3,241-a*2,88+a*5,4,a%2?'#682deb':'#25bef8')
    }
    disk(256,235,119,'#15172a');txt('24',256,239,140,'#ffffff')
    txt('HOURS IN NEW YORK',256,469,29,'#ffffff');break
   case 10: // Jewel
    rect(0,0,512,512,grad(0,0,470,512,'#021319','#165354','#031318'))
    for(let j=0;j<34;j++){
      if(j%6===0)yield c
      ring(263,223,121+j*.9,2,grad(82,86,404,389,'#db9143','#fff6bf','#c18537','#fff3af'))
    }
    for(let j=0;j<25;j++){
     const a=j*.251,x=262+Math.sin(a)*137,y=223+Math.cos(a)*137
     disk(x,y,9,'#fff6ba');disk(x-2,y-2,5,'#ffffff')
    }
    txt('A U R A',257,226,39,'#fff4c8',191,'bold @px Georgia')
    txt('F I N E   J E W E L R Y',256,447,22,'#fff6e9');break
   case 11:
    rect(0,0,512,512,'#fe5235')
    for(let j=0;j<14;j++)ring(256,260,36+j*25,12,'#f89743')
    yield c
    txt('HELLO',255,144,127,'#ffffff',463)
    txt('NYC',256,311,197,'#fffcd5',474)
    txt('4 7 T H    &    B R O A D W A Y',256,452,20,'#fffdf2')
   }
   c.restore();yield c
  }
  for(const [i,[str,fg,bg]] of tags.entries()){
   let x=i%4*512,y=1536+Math.floor(i/4)*128
   rect(x,y,512,128,bg);txt(str,x+256,y+68,i===0||i===2?116:78,fg,469)
   if(i%4===3)yield c
  }
 }
 // Additional artwork for the smaller boards. Rows rotate independently
 // with one unoccupied slot in each row. See the staggered shader clock.
 const campaigns=[
 ['JET STREAM','EXPLORE     /     ICELAND','0c3860 19b9ce fffced','ridges'],
 ['rosé','BLOOM   ON   BROADWAY','ec3690 530331 fff2df','rose'],
 ['LOCK IN','SUMMER PASSES','ec4d11 f4c122 181621','strata'],
 ['M A R E','EAU  DE  PARFUM','011820 21615e eccb98','scent'],
 ['ELECTRIC','THE   NEW   SOUND','39036c c10e95 94f3ee','wave'],
 ['BIRDIE','JAZZ    •    8 PM','070625 4f1d34 ffd271','keys'],
 ['SCALA','FALL   /   WINTER','191917 766754 fdeece','fashion'],
 ['CITRUS','FRESH   FROM   FLORIDA','e76f11 ffaa15 ffeecc','juice'],
 ['96.5','FEEL THE BEAT','0038d8 591be1 f4ffbe','wave'],
 ['THE GREAT','AMERICAN  MUSICAL','091520 213936 eab768','arch'],
 ['VIOLET','BY   E. SAGE','411458 934e84 ffe0fa','scent'],
 ['COAST','DISCOVER  PORTUGAL','3da3b0 204b6b ffe3b6','ridges'],
 ['RECORDS','OPEN LATE','23142f d54764 ffcc55','lp'],
 ['LA VEGA','A   NEW   PLAY','012226 020911 f52936','rose'],
 ['THE PEAKS','WINTER   IN   COLORADO','121427 2079ae ffffff','ridges'],
 ['COCO','63%   CACAO','431d12 8c421c ffe7b3','strata'],
 ['AFTERGLOW','IN CONCERT','760a3a f96346 ffe2c8','wave'],
 ['MONO','NEW YORK    /    PARIS','eeece3 8e989d 191918','fashion'],
 ['VISTA','DISCOVER  THE  SKY','1862a9 26c8ba fcf9ec','arch'],
 ['CHIC','AUTUMN     COLLECTION','79133c e04032 fffafa','fashion'],
 ['FIZZ','BERRY  SELTZER','f33164 c90f3d ffeecf','juice'],
 ['THE PIANIST','A   WORLD   PREMIERE','0d1439 123a60 ffeeee','keys'],
 ['VORTEX','RIDE    WITH    US','421ddd 431ab9 9cfef3','strata'],
 ['SUN  FM','CLASSICS ALL DAY','fbba19 fea004 441328','lp'],
 ['goldleaf','BOTANICAL   ESSENCES','00533b 7f8540 fbf0bb','rose'],
 ['AIRWAVES','ON TOUR','051242 541fa4 d37fff','lp'],
 ['CANYON','THE   AMERICAN   WEST','fe543a 5e1d36 fff1c2','ridges'],
 ['SIENNA','LONDON   /   TOKYO','110924 38132e ffedd2','fashion'],
 ['OVERDRIVE','IN   THEATRES   NOW','172f4c 0a0f18 eb4f23','strata'],
 ['PLAZA','LIVE  AT  LINCOLN  CENTER','571108 bb4c0f fceac6','arch'],
 ['CORE','MOTION  PICTURES','1a1a1f 514849 ff811d','strata'],
 ['ATLAS','PLAN   YOUR   ESCAPE','0a2119 749b5a fffdc9','ridges'],
 ['WILD','HOUSE   OF   FRAGRANCE','881127 dc5351 f9d996','scent'],
 ['nightingale','IN  THE  WEST  VILLAGE','211211 9a2b19 fdbb52','keys'],
 ['CLOUD','EVERYTHING   CONNECTED','0041fb 098afe ffffff','wave'],
 ['THE BALL','A   TIMELESS   TALE','650b40 fa342f f9c741','rose'],
 ['SILK','A    NEW    SEASON','171d22 496874 fcebe0','fashion'],
 ['ARCADE','BROADWAY   /   45TH','25132d 832179 ebaff8','arch'],
 ['SODA POP','BUBBLES   WITH   A   TWIST','016453 078971 f7eb19','juice'],
 ['RESET','THE   STUDIO','fff2d9 f4c4ac 631832','lp'],
 ['SONATA','CARNEGIE HALL','040817 353841 ddeafa','keys'],
 ['AURORA','LIMITED   RELEASE','a96016 382010 ffd39a','scent'],
 ['PULP','PRESSED   IN   NYC','ffc431 ec860d de370b','juice'],
 ['BRASS','A   NEW   MUSICAL','572010 ae4724 ffebbe','keys'],
 ['JUNE','NEW  ISSUE  OUT  NOW','263179 8be1f8 ffffff','fashion'],
 ['NOVA','ELECTRIC DREAMS','060d25 303556 f098de','wave'],
 ['BELLE','MODERN   ROMANCE','f7b4b4 d65999 77143f','rose'],
 ['THE FORUM','BACK  ON  BROADWAY','132d64 05192d fbdd87','arch']
 ]
 function* posters(c){
   for(let j=0;j<campaigns.length;j++){
     const [title,sub,palette,key]=campaigns[j],[a,b,f]=palette.split(' ').map(t=>'#'+t)
     c.save();c.translate((j%8)*192,(j>>3)*192)
     c.beginPath();c.rect(0,0,192,192);c.clip()
     const G=c.createLinearGradient(6,0,177,209)
     G.addColorStop(0,b);G.addColorStop(1,a)
     const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
     const dot=(x,y,r,t)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=t;c.fill()}
     rect(0,0,192,192,G)
     c.save();c.translate(96,73)
     if(key==='rose'){
       for(let i=0;i<34;i++){
         c.rotate(2.4+j*.001)
         const s=2-i*.046
         c.beginPath();c.ellipse(0,-16*s,10*s,17*s,.18,0,2*Math.PI)
         c.fillStyle=f+'53';c.strokeStyle=f+'da';c.fill();c.stroke()
       }
     }else if(key==='lp'||key==='juice'){
       c.rotate(j*.73)
       if(key==='lp'){
         dot(0,0,61,'#0d0b12')
         for(let i=0;i<16;i++){dot(0,0,60-i*2,f+'52');dot(0,0,59-i*2,'#1b151e')}
         dot(0,0,26,f);dot(0,0,5,a)
         for(let i=0;i<5;i++)rect(-8,10+i*1.6,16,.6,a)
       }else{
         dot(0,0,61,f);dot(0,0,57,a);dot(0,0,54,'#fffae1');dot(0,0,50,b)
         for(let i=0;i<11;i++){c.rotate(.5712);rect(-2,-53,4,55,'#fffdd8');dot(9,-39,3,f)}
       }
     }else if(key==='wave'||key==='strata'){
       if(key==='wave'){
         for(let n=-24;n<24;n++){
           const h=(15+34*Math.abs(Math.sin(n*.27+j)))*(1-.0008*n*n)
           rect(3.72*n,-h+12*Math.cos(.15*n),2.6,2*h,f)
         }
       }else{
         c.rotate(-.24-.33*Math.sin(j))
         for(let i=0;i<9;i++){
           rect(-114+i*6,-49+i*12,190-11*i,9,f)
           rect(80+i*6,-49+i*12,42,9,f+'b5')
           rect(-117-i*4,-49+i*12,13,9,a)
         }
       }
     }else if(key==='keys'){
       c.rotate(-.23);rect(-113,-41,231,84,a)
       for(let i=-5;i<=5;i++){
         rect(i*19-9,-38,17,79,f)
         if(i!==-4&&i!==-1&&i!==3)rect(i*19+3,-40,10,48,'#0b0a19')
       }
     }else if(key==='arch'){
       for(let i=0;i<7;i++){
         let d=61-7*i
         c.beginPath();c.arc(0,0,d,Math.PI,2*Math.PI);c.strokeStyle=f;c.lineWidth=i%2?1:4;c.stroke()
         rect(-d-1,-1,2,52,f);rect(d-1,-1,2,52,f)
       }
       dot(0,17,14,f)
     }else if(key==='scent'){
       rect(-22,-59,44,17,f);rect(-15,-41,30,9,b)
       rect(-37,-31,74,84,f);rect(-35,-29,70,77,G);rect(-29,-26,3,69,f)
       rect(-21,-9,47,32,f);c.fillStyle=a;c.textAlign='center';c.font='bold 10px Georgia';c.fillText(title,2,10,44)
       rect(26,-26,5,70,f+'73')
     }else if(key==='fashion'){
       // Flared dress, backlit profile, hat and sash
       dot(7,0,58,f);dot(-1,-38,12,a);rect(-25,-50,53,4,a);rect(-12,-59,20,11,a)
       c.beginPath()
       for(const [x,y] of [[-7,-29],[6,-29],[20,-18],[12,0],[49,44],[5,62],[-47,48],[-14,8],[-20,-17]])c.lineTo(x,y)
       c.fillStyle=a;c.fill();c.rotate(-.19);rect(-15,1,28,4,b)
     }else{
       dot(26,-22,34,f)
       for(let i=0;i<4;i++){
         c.beginPath();c.moveTo(-115,62)
         for(let x=-120;x<=130;x+=13)c.lineTo(x,-10+i*16-19*Math.sin(x*.059+j+i)-12*Math.cos(x*.09-i*.7))
         c.lineTo(120,64);c.fillStyle=[b,f,a,'#101125'][i];c.fill()
       }
     }
     c.restore();c.fillStyle=f;c.textAlign='center'
     c.font=['900 32px Arial','italic bold 31px Georgia','900 38px Arial','bold 27px Georgia'][j%4]
     c.fillText(title,96,164,168)
     c.font='bold 9px Arial';c.fillText(sub,96,180,173)
     c.restore()
      if(j%3===2)yield c
   }
 }
 // A dedicated panoramic wrap on the long face of the Marriott Marquis.
 function* marquee(c,r){
  const sky=c.createLinearGradient(0,0,0,384)
  ;['#05134a','#56229a','#e94886','#ffac46','#ffecd1'].forEach((v,j)=>sky.addColorStop(j/4,v))
  c.fillStyle=sky;c.fillRect(0,0,1536,384)
  for(let i=0;i<660;i++){
   c.fillStyle='#f9e8ff9e';c.fillRect(r()*1536,r()*213,1+r()*2,1+r()*2)
  }
  c.fillStyle='#ffecd1';c.beginPath();c.arc(1119,178,107,0,Math.PI*2);c.fill()
  yield c
  for(let layer=0;layer<3;layer++)for(let x=-8;x<1536;){
   if(x===-8&&layer)yield c
   const w=13+r()*55,h=33+(1-layer*.25)*(28+r()*(Math.abs(x-768)<330?71:184))
   c.fillStyle=['#54185c','#221747','#0c132b'][layer]
   c.fillRect(x,384-h,w,h);c.fillRect(x+w*.12,372-h,w*.67,13)
   if(r()>.68)c.fillRect(x+w*.5,324-h,2,52)
   for(let i=x+3;i<x+w-3;i+=7)for(let j=391-h;j<384;j+=8)if(r()<.32){
    c.fillStyle=r()>.6?'#ffbe4f':'#75b9f3';c.fillRect(i,j,3+r()*2,3)
   }
   x+=w-1
  }
  c.textBaseline='middle';c.textAlign='center';c.shadowColor='#1d0036';c.shadowBlur=11
  yield c
  c.font='italic 900 126px Georgia';c.fillStyle='#fff5db';c.fillText('City Lights',833,146,633)
  c.font='bold 23px Arial';c.fillStyle='#fff5ef';c.fillText('B R O A D W A Y    •    T O N I G H T',833,226)
  yield c
 }
 function phases(k,...parts){
   if(k.phases)k.phases(...parts)
   else for(const fn of parts)fn()
 }
 // The granite alone used over seventy thousand canvas commands. Blend
 // each inclusion into one CPU image using its original fractional area.
 function scatter(data,w,h,x,y,dx,dy,r,g,b,a){
   const X=Math.min(w,x+dx),Y=Math.min(h,y+dy)
   for(let j=y|0;j<Y;j++){
     const v=a*(Math.min(j+1,Y)-Math.max(j,y))
     for(let i=x|0;i<X;i++){
       const f=v*(Math.min(i+1,X)-Math.max(i,x)),p=(j*w+i)*4
       data[p]+=(r-data[p])*f
       data[p+1]+=(g-data[p+1])*f
       data[p+2]+=(b-data[p+2])*f
     }
   }
 }
 // Three nearby groups use these same display sheets. If the second
 // starts mid-paint it can advance the first job instead of allocating
 // another 27 MiB of canvases. The last cancellation drops unfinished art.
 const painting=new WeakMap()
 function claim(k,job,done){
   job.users++
   k.onStageCancel?.(()=>{
     if(--job.users||painting.get(k.shared)!==job)return
     painting.delete(k.shared)
     job.discard()
   })
   // All claimants advance the same drawing order. A second group can
   // join mid-panel, and a direct caller can finish the rest immediately.
   if(!k.isStaging?.()){
     while(!job.steps.next().done){}
     return done()
   }
   function paintBoard(){
     const step=job.steps.next()
     if(step.value)k.raster?.(step.value)
     phases(k,step.done?done:paintBoard)
   }
   phases(k,paintBoard)
 }
 function prepare(k,done){
   if(cache.has(k.shared)||typeof document==='undefined')return done()
   if(painting.has(k.shared))return claim(k,painting.get(k.shared),done)
   LM.timesPlaza?.primeCampaigns?.(k)
   const r=k.rng(562),p=k.rng(65523)
   let c,atlas,skyline,stone,grain,secondary
   function discard(){
     for(const tex of [atlas,skyline,stone,secondary])if(tex){
       tex.dispose()
       tex.image.width=0
     }
   }
   function pavingMap(){
     stone=k.tex(768,768,g=>{c=g},true)
     c.fillStyle='#696c72';c.fillRect(0,0,768,768)
     for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
       const v=(p()<.43?131:145)+Math.floor(p()*17)
       const x=j*96+(i%2)*48,y=i*48
       c.fillStyle='rgb('+(v+4)+','+(v+2)+','+(v+1)+')'
       c.fillRect(x,y,95,47)
       c.fillStyle='#ffffff5c';c.fillRect(x+1,y,93,.8);c.fillRect(x,y,.7,46)
       c.fillStyle='#22191a4c';c.fillRect(x+1,y+46,93,.6);c.fillRect(x+94,y,.7,46)
       for(let j=0;j<4;j++){
         c.fillStyle='#15131941'
         c.fillRect(x+p()*92,y+p()*46,1+p()*2,1+p())
       }
     }
     grain=c.getImageData(0,0,768,768)
   }
   function pavingGrain(){
     for(let i=0;i<2200;i++){
       const dark=p()<.62
       scatter(grain.data,768,768,p()*768,p()*768,1+p(),1+p(),dark?48:254,dark?52:254,dark?55:255,dark?74/255:103/255)
     }
   }
   function sealPaving(){
     painting.delete(k.shared)
     if(cache.has(k.shared))return discard()
     c.putImageData(grain,0,0)
     c=grain=null
     stone.needsUpdate=true
     materials(k,atlas,skyline,stone,secondary)
     // These three samplers are first used by a single display draw.
     // Warm them separately before a turn exposes the billboards.
     for(const tex of [atlas,secondary,skyline])k.prepare?.queueTexture?.(tex)
   }
   // Preserve the same canvas and clip through each yield. The smaller
   // posters overlap at their trim and must retain their paint order.
   function* boards(){
     atlas=k.tex(2048,2048,g=>{c=g})
     yield
     yield* artwork(c,r)
     const board=c
     LM.timesPlaza?.onCampaign?.(k,atlas,()=>{
       for(const [i,key] of [[3,'move'],[7,'eye'],[9,'chrono']]){
         LM.timesPlaza.campaign(k,board,key,i%4*512,Math.floor(i/4)*512,512,512)
       }
     })
     yield c
     atlas.needsUpdate=true
     skyline=k.tex(1536,384,g=>{c=g})
     yield* marquee(c,k.rng(372))
     secondary=k.tex(1536,1152,g=>{c=g})
     yield* posters(c)
     secondary.needsUpdate=true
     pavingMap()
     for(let n=0;n<16;n++){yield;pavingGrain()}
     sealPaving()
   }
   const job={steps:boards(),discard,users:0}
   painting.set(k.shared,job)
   claim(k,job,done)
 }
 // Local reflections reference the same five illuminated facades as the
 // actual signs. Use projected coordinates on their dominant planes to
 // preserve motion parallax without rendering the city a second time.
 function plazaFinish(mat,atlas,k,kind,memorial=false){
   mat.name='Broadway • '+kind
   const contacts=kind==='Pavers'?duffyContact(k):null
   mat.customProgramCacheKey=()=>'BroadwayV4/'+kind
   mat.onBeforeCompile=q=>{
     if(contacts){
       q.uniforms.broadwayFeet={value:contacts}
       q.uniforms.squareInset={value:memorial?1:0}
       // Slender pavers run with Broadway around the perimeter of the
       // larger, more nearly square slabs in front of the red stairs.
       q.vertexShader='uniform float squareInset;\n'+q.vertexShader.replace('#include <uv_vertex>',`
           #include <uv_vertex>
           vec2 bwaySlab=vec2(.97159*uv.y+.23666*uv.x,.97159*uv.x-.23666*uv.y);
           vec2 bwayUV=mix(bwaySlab*vec2(.106,.229),uv*vec2(.137,.078),squareInset);
           #ifdef USE_MAP
             vMapUv=bwayUV;
           #endif
           #ifdef USE_BUMPMAP
             vBumpMapUv=bwayUV;
           #endif
       `)
     }
     q.uniforms.stairCycle=k.night?.uniforms?.nxCycle||{value:new k.T.Vector4()}
     q.uniforms.signs={value:atlas};q.uniforms.now=k.time||{value:0}
     q.uniforms.plazaY={value:k.height?.(-1016.85,-4163.16)??15.72}
     q.vertexShader='uniform float plazaY;varying vec2 squareUV;varying vec3 squarePos;\n'+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        squareUV=uv;
        vec2 p=(modelMatrix*vec4(position,1.)).xz+vec2(1030.35424,4144.20489);
        squarePos=vec3(.998032*p.x-.062705*p.y,position.y-plazaY,.062705*p.x+.998032*p.y);
     `)
     q.fragmentShader=`
       uniform sampler2D signs;
       uniform sampler2D broadwayFeet;
       uniform vec4 stairCycle;
       uniform float now;
       varying vec2 squareUV;
       varying vec3 squarePos;
       vec3 returnGlow(vec3 ray,float blur){
         vec3 dir=vec3(.998032*ray.x-.062705*ray.z,ray.y,.062705*ray.x+.998032*ray.z);
         vec3 pos=squarePos;
         float d=dir.x-.238*dir.z;
         float east=(48.-pos.x)/max(dir.x,.001);
         float west=(pos.x+14.39)/max(-d,.001);
         float end=(dir.z>0.?95.-pos.z:45.+pos.z)/max(.001,abs(dir.z));
         float t=min(min(east,west),end);
         vec3 hit=pos+dir*t;
         float u=t==end?(hit.x-3.)/19.:t==east?(hit.z+26.)/24.:(hit.z-13.)/21.;
         float y=(hit.y-6.)/22.;
         float n=t==end?(dir.z>0.?2.:5.):t==east?7.:1.;
         n=mod(n+floor(now*.084+n/11.),12.);
         vec2 at=vec2(mod(n,4.),3.-floor(n/4.));
         vec3 col=texture2D(signs,(at+clamp(fract(vec2(u,y)),.04,.96))*.25,blur).rgb;
         return mix(vec3(.085,.097,.12),col,smoothstep(.0,.18,y)*(1.-smoothstep(1.38,2.,y)))
              +smoothstep(1.62,4.2,y)*vec3(.36,.5,.73);
       }
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 Vb=normalize(vViewPosition);
       vec3 Rb=inverseTransformDirection(reflect(-Vb,normal),viewMatrix);
       float edge=pow(1.-clamp(dot(normal,Vb),0.,1.),3.);
       `+(kind==='Pavers'?`
       
       float grain=texture2D(map,squareUV*.413).g-.34;
       vec3 signLight=vec3(.125,.019,.027)*exp(-abs(squareUV.y+9.55)*.69)
         *(1.-smoothstep(0.,3.,max(0.,abs(squareUV.x-16.7)-5.1)));
       vec2 m=fract(squareUV*vec2(3.68,3.68))-.5;
       float wid=max(fwidth(m.x),fwidth(m.y));
       float puck=1.-smoothstep(.044-wid*.5,.044+wid*.5,length(m));
       float sel=texture2D(map,floor(squareUV*3.68)*.0527).r;
       puck*=smoothstep(.397,.411,sel)*(1.-smoothstep(.1,.28,wid));
       vec3 spill=returnGlow(Rb,4.);
       vec2 P=squareUV-vec2(16.98,-3.38),C=squareUV-vec2(21.3,24.5);
       float shade=min(length(max(abs(P)-vec2(1.02,.88),vec2(0.))),
                       length(max(abs(C)-vec2(1.04,.74),vec2(0.))));
       vec2 survey=(squareUV+vec2(23.,32.))/vec2(52.,150.);
       float keep=texture2D(broadwayFeet,vec2(survey.x,1.-survey.y)).r;
       float contact=mix(.39+.61*keep,1.,smoothstep(.072,.181,squarePos.y));
       vec3 stain=texture2D(map,squareUV*.0497).rgb;
       outgoingLight=((outgoingLight*(.992+.26*grain+.128*stain.r)+signLight)*contact+(.007+edge*.044)*spill)
                      *(.49+.51*smoothstep(0.,.72,shade))
                      +puck*(spill*.67+vec3(.16,.18,.19));
       `:kind==='Glass'?`
       outgoingLight=outgoingLight*.35+returnGlow(Rb,.8)*(.57+.6*edge)+vec3(.022,.03,.04);
       diffuseColor.a=.124+.31*edge;
       `:`
       float vertical=abs(inverseTransformDirection(normal,viewMatrix).y);
       vec2 p=squareUV;
       float cell=fract(p.x*.776);
       float ed=min(cell,1.-cell);
       float fw=max(fwidth(p.x),.0001);
       float gasket=1.-smoothstep(.001,.004+fw,ed);
       float dots=step(.73,length(sin(p*211.)))*(1.-smoothstep(.002,.011,fw));
       float hot=.74+.32*sin(3.14159*cell);
       vec3 glaze=returnGlow(Rb,1.7);
       float light=vertical>.9?.48+.52*smoothstep(.0,.12,min(p.y,abs(p.y-.59))):1.;
       float lamps=clamp(stairCycle.x+stairCycle.y*.14,0.,1.);
       vec3 radiant=(vec3(.946,.006,.018)-vertical*vec3(.31,0.,0.))*hot*light;
       outgoingLight=(radiant*mix(.178,.652,lamps)+outgoingLight*mix(.232,.263,lamps)
         +(.058+edge*.385)*glaze+vec3(.037,.011,.009)*dots)
         *mix(1.,.31,gasket*clamp(.005/fw,0.,1.));
       `)+`
       #include <opaque_fragment>
     `)
     if(kind==='Pavers'){
       k.weather?.bind(q,'stone')
       k.night?.ground(q)
     }
   }
   return mat
 }
 function materials(k,atlas=null,skyline=null,stone=null,secondary=null){
  let m=cache.get(k.shared);if(m)return m
  const T=k.T
  const board=new T.ShaderMaterial({
   fog:true,vertexColors:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),art:{value:atlas},clock:k.time||{value:0},
    skyline:{value:skyline},smallAds:{value:secondary}},
   vertexShader:`
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    varying vec2 st;
    varying vec3 ad;
    void main(){
     st=uv;ad=color;
     vec4 mvPosition=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <logdepthbuf_vertex>
     #include <fog_vertex>
    }`,
   fragmentShader:`
    #include <common>
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    varying vec2 st;
    varying vec3 ad;
    uniform sampler2D art,skyline,smallAds;
    uniform float clock;
    vec3 readTile(float n,vec2 q) {
     vec3 rgb=vec3(0.);
     if(n>=12.){
       n-=12.;
       vec2 t=vec2(mod(n,8.),5.-floor(n/8.));
       rgb=texture2D(smallAds,(t+clamp(q,.015,.985))/vec2(8.,6.)).rgb;
     }else{
       vec2 at=vec2(mod(n,4.),3.-floor(n/4.));
       rgb=texture2D(art,.25*(at+clamp(q,.006,.994))).rgb;
     }
     return rgb;
    }
    void main(){
     #include <logdepthbuf_fragment>
     float n=floor(ad.x+.5);
     vec3 px;
     if(n==28.){
      vec2 uv=vec2(clamp(.596*st.x+.202,.01,.99)*.25,.1875+clamp(st.y,.03,.97)*.0625);
      float amount=smoothstep(.46,.76,texture2D(art,uv).g);
      vec3 col=ad.y>.5?vec3(.793,.006,.016):vec3(.369,.381,.374);
      px=mix(vec3(.029,.033,.036),col,amount);
     }else if(n==29.){
      vec2 uv=(st-.5)*(.925+.041*cos(clock*.29))+.5;
      px=texture2D(skyline,uv).rgb*1.25;
      float dx=fract(clock*.062)*1.17-.085-st.x-.043*(st.y-.5);
      px+=vec3(.27,.083,.12)*exp(-abs(dx)*83.);
     }else if(n>=12.&&n<29.){
      n-=12.;
      vec2 uv=vec2((mod(n,4.)+clamp(st.x,.01,.99))*.25,(3.-floor(n/4.)+clamp(st.y,.03,.97))*.0625);
      px=texture2D(art,uv).rgb*.95;
     }else{
      // Each wall's show advances into an empty position. The highest
      // slot changes first, freeing the next image before it is needed.
      // A running board retains its own slot even across LOD changes.
      float phase=floor(ad.y+.5);
      float smallSlot=n-30.;
      float row=floor(smallSlot/7.);
      float base=n<12.?0.:12.+8.*row;
      float count=n<12.?12.:8.;
      float index=n<12.?n:mod(smallSlot,7.);
      float t=phase==21.?0.:clock*(.084+.003*max(0.,row))+index/(count-1.)+floor(7.*max(row,0.)*.681);
      float k=floor(t),f=fract(t);
      float p=base+mod(index+k,count);
      float wipe=smoothstep(1.-.598/(count-1.),.999,f)*1.38-.18;
      float front=st.x*.81+st.y*.19;
      float mask=smoothstep(front-.06,front+.06,wipe);
      vec2 q=(st-.5)*(.98-.049*sin(f*3.14))+.5;
      vec2 s=(st-.5)*(.975+f*.025)+.5;
      px=mix(readTile(p,q),readTile(base+mod(index+k+1.,count),s),mask);
      px+=vec3(.12,.18,.28)*exp(-abs(wipe-front)*31.);
      float shine=abs((fract(t*1.95+phase*.33)*1.7-.35)-st.x-.18*(st.y-.5));
      px+=vec3(.086,.088,.093)*(1.-smoothstep(.0,.18,shine));
      float grain=1.-smoothstep(.12,.5,max(fwidth(st.x),fwidth(st.y))*ad.z);
      px*=1.38-.20*grain*step(.88,fract(st.y*ad.z));
     }
     gl_FragColor=vec4(px,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
  })
  board.userData.noShadow=true
  const pane=new T.PlaneGeometry()
  pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  if(stone){stone.anisotropy=6;stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(.115,.115)}
  const pavement=new T.MeshStandardMaterial({map:stone,roughness:.696,bumpMap:stone,bumpScale:.005})
  const limestone=new T.MeshStandardMaterial({map:stone,color:0xece0d4,roughness:.57,bumpMap:stone,bumpScale:.006})
  const glass=new T.MeshStandardMaterial({color:0xb2dfe3,transparent:true,opacity:.29,roughness:.15,depthWrite:false,side:T.DoubleSide})
  glass.userData.noShadow=true
  const tread=new T.MeshStandardMaterial({color:0xe11925,roughness:.23,emissive:0x8d0003,emissiveIntensity:.62})
  const lip=new T.MeshStandardMaterial({color:0xff2d24,roughness:.21,emissive:0xe5091b,emissiveIntensity:.93})
  for(const m of [pavement,limestone])plazaFinish(m,atlas,k,'Pavers',m===limestone)
  for(const m of [tread,lip])plazaFinish(m,atlas,k,'Red glass')
  plazaFinish(glass,atlas,k,'Glass')
  glass.forceSinglePass=true
  m={board,pane,M:new T.Matrix4(),pavement,limestone,glass,tread,lip};cache.set(k.shared,m);return m
 }
 const washes=[0xff695c,0x9b7aff,0x639eff,0x6af4da,0xe976c3,0xffb884,
   0x73dafa,0xf8badd,0xff9948,0x9d94ee,0x5fcbb6,0xefb784]
 function tools(k,lod){
  const T=k.T,m=materials(k),B=k.box,R=k.rod
  function ink(x,y,z,w,h,i,phase=0,u=0,U=1){
   const {pane,board,M}=m
   for(let j=0;j<4;j++){
    pane.attributes.color.setXYZ(j,i,phase,h*24)
    pane.attributes.uv.setXY(j,j%2?U:u,j>1?0:1)
   }
   k.add(pane,board,M.makeScale(w,h,1).setPosition(x,y,z))
   if(lod<2){
     const wash=washes[i%12]
     k.night?.panel(x,y,z,w,h,wash)
     k.weather?.panel?.(x,y,z,w,h,wash)
   }
  }
  function face(x,z,X,Z,fn){
   k.group((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>fn(Math.hypot(X-x,Z-z)))
  }
  // One sweep across an angled, sometimes many-faceted, display surface.
  function screen(path,lo,hi,i,phase=i,rim=.17){
   const len=j=>Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1])
   let total=0,u=0;for(let j=1;j<path.length;j++)total+=len(j)
   for(let j=1;j<path.length;j++)face(...path[j-1],...path[j],w=>{
    const U=u+w/total,y=(hi+lo)*.5,h=hi-lo
    B(0,y,-.31,w+.06,h+rim*2,.56,coal)
    ink(0,y,0,w+.01,h,i,phase,u,U)
    if(!lod){
     for(let s of [-1,1])B(0,y+s*(h*.5+rim*.55),-.107,w+.015,rim,.27,obsidian)
     for(let x=-w*.5+1.12;x<w*.5;x+=2.86)B(x,y,-.645,.103,h,.153,gray)
    }
    u=U
   })
  }
  function pave(corners,col=m.pavement,y=.033){
   const p=[],uv=[],idx=[]
   for(const [x,z] of corners){p.push(x,y,z);uv.push(x,z)}
   for(let i=2;i<corners.length;i++)idx.push(0,i,i-1)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
   k.add(g,col)
  }
  return {B,R,m,ink,face,screen,pave}
 }
 const first=-9.55,back=-26.7,rise=4.89/27,run=.59,left=z=>11.58+(z-first)*.241,right=21.79
 const granite=[[-21.1,-27.6],[27.1,-27.6],[27.45,34.25],[-6.15,34.25]]
 const south=[[-.16,51.8],[25.4,51.8],[23.83,111.89],[10.96,111.89]]
 const inset=[[4.5,-27.15],[25.36,-27.15],[25.32,32.58],[19.05,32.58]]
 const local=poly=>poly.map(([x,z])=>[x-X,z-Z])
 const square=(x,z,w,d)=>local([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]])
 // Tables follow the two pedestrian wedges, outside the long Broadway
 // aisles and the approach to both stair rails. The sixth table moves
 // clear of a bench which had previously passed through one of its seats.
 const terraces=Array.from({length:12},(_,j)=>[
    j<6?-12.6+(j%2)*3.28+Math.floor(j/2)*1.3:(j===6?14.331:12.65)+(j%2)*4+.12*(j-6),
    j<6?-20.35+Math.floor(j/2)*4.77:71+Math.floor((j-6)/2)*3.15,j*.91
 ]).concat([
    [-9.667,-5.788,0.27],[-10.778,-1.917,0.161],[-9.04,1.861,0.449],
    [-8.617,5.396,0.711],[-3.172,26.731,1.428],[5.043,26.167,0.412],
    [8.768,27.417,2.17],[6.73,30.126,-1.156],[5.463,59.673,0.365],
    [6.626,64.363,1.253],[7.762,68.133,1.709],[8.667,76.313,2.484],
    [10.37,81.01,1.248]
 ])
 // Keep one seating plan for the plated orders, empty chairs, and
 // conversational pairs. A table has two seats and one mask bit per side.
 const lunch=[3,1,3,3,0,1,3,1,3,0,3,1,1,0,3,3,1,3,1,3,3,2,0,3,3]
 const terraceGuests=[]
 for(const [table,[x,z,p]] of terraces.entries())for(const side of [0,1]){
   if(!(lunch[table]&(1<<side)))continue
   const a=p+2.7*side
   terraceGuests.push({x:x-X+.84*Math.sin(a),z:z-Z+.84*Math.cos(a),
     yaw:a+Math.PI,y:.033,seat:.461,table,paired:lunch[table]===3,side})
 }
 const exteriorVendors=[3.556,3.871].map((edge,i)=>{
   const yaw=.235+i*Math.PI*.5
   return {x:1.8-X+(edge-.613)*Math.sin(yaw),z:1.33-Z+(edge-.613)*Math.cos(yaw),
      yaw,y:.033,counter:1.075,reach:.364}
 })
 const exteriorGuests=[
   [0,-.143,.671,.116,'order'],[0,.947,1.362,.891,'coffee'],
   [0,-.709,1.718,-.146,'phone'],[1,1.538,.598,.219,'order']
 ].map(([i,offset,setback,turn,role])=>{
    const a=.235+i*Math.PI*.5,u=(i?3.871:3.556)+setback
    return {x:1.8-X+u*Math.sin(a)+offset*Math.cos(a),z:1.33-Z+u*Math.cos(a)-offset*Math.sin(a),
       yaw:a+Math.PI+turn,y:.033,role}
 })
 const islands=[
    [-7.919,-8.184],[-8.361,-2.997],[-11.18,4.47],[-9.372,8.63],
    [-4.69,21.714],[-3.211,29.367],[3.818,23.168],[4.381,30.517],
    [8.82,31.673],[-3.226,-2.233],[4.73,-4.268],[0.473,6.717],
    [5.411,5.399],[8.72,24.711],[15.342,27.239],[8.344,-5.748],
    [10.735,1.144],[3.621,57.812],[7.29,57.367],[4.829,62.63],
    [5.867,69.102],[8.648,74.177],[8.983,79.065],[12.713,79.978],
    [16.342,68.121],[18.409,83.681],[11.298,86.671],[10.791,92.762],
    [20.513,103.533],[12.136,103.89],[-14.806,-22.049],[-13.375,-13.48],
    [-6.352,-17.343]
 ]
 const ledges=[[-5,14,13.3],[5.9,17.5,11.8],[1.3,-17.7,11],[10.5,65.2,14],[18.38,92.4,14]]
 const floodlights=[[4,-25.2],[4.164,10.031],[25.48,11.34],[24.91,-24.37],[-3.4,31.96],[9.83,54.21],[21.88,103.41]]
 const hasParasol=j=>![1,4,7,8,11,17,22].includes(j)
 function duffyContact(k){
   // Soft footprints are baked in the same survey frame as the stone UVs.
   // The benches remain separate from their shadows when viewed from above.
   return k.shared.duffyContact??=k.tex(256,768,c=>{
     c.fillStyle='#fff';c.fillRect(0,0,256,768)
     c.scale(256/52,768/150);c.translate(23,32)
     function spot(x,z,w,d,a,opacity){
        c.save();c.translate(x,z);c.rotate(-a);c.scale(w,d);c.globalAlpha=opacity
        const g=c.createRadialGradient(0,0,.036,0,0,1)
        g.addColorStop(0,'#000');g.addColorStop(.29,'#070707ca')
        g.addColorStop(.71,'#03030337');g.addColorStop(1,'#00000000')
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
     }
     spot(1.8,1.33,6.22,6.077,.235,.59)
     for(const [x,z,L]of ledges){
        for(let i=0;i<9;i++){
           const delta=(i/8-.5)*(L-1.032)
           spot(x+.237*delta,z+.972*delta,1.51,L/5.181,.239,.343)
        }
     }
     for(const [x,z]of islands)spot(x,z,1.369,1.311,0,.59)
     for(const [x,z]of floodlights)spot(x,z,.694,.681,0,.581)
     for(const [i,[x,z,a]]of terraces.entries()){
       if(hasParasol(i))spot(x,z,2.249,2.193,a,.169)
       spot(x,z,.797,.794,0,.476)
       for(let p of [a,a+2.7])spot(x+.84*Math.sin(p),z+.84*Math.cos(p),.633,.779,p,.244)
     }
   },true)
 }
 LM.duffy={phased:true,phaseMid:true,terraceGuests,exteriorVendors,exteriorGuests,
  bins:['1085637','1090950'],ignoreBins:['1085637','1090950'],north:29,
  walls:[
   ...terraces.map(([x,z])=>square(x,z,.334,.334)),
   ...islands.map(([x,z])=>square(x,z,.492,.492)),
   square(4.02,-22.33,.644,.176),square(25.14,-22.33,.644,.176),
   local([[left(back)-.09,back],[left(first)-.09,first],[left(first)+.09,first],[left(back)+.09,back]]),
   square(right,(back+first)*.5,.09,(first-back)*.5),
   square((left(back)+right)*.5,back,(right-left(back))*.5,.13),
   square(16.98,-3.38,1.22,1.02),square(21.3,24.5,1.19,.91),
   local([[-3.885,-3.575],[3.885,-3.575],[3.885,3.575],[-3.885,3.575]].map(([x,z])=>
    [1.8+x*Math.cos(.235)+z*Math.sin(.235),1.33+z*Math.cos(.235)-x*Math.sin(.235)]))
  ],
  walk(x,z){
   x+=X;z+=Z
   if(z>=back&&z<=first&&x>left(z)&&x<right)
     return .042+rise*Math.max(1,Math.min(27,Math.ceil((first-z)/run)))
   if(z< -27.6||z>111.89||x< -21.1||x>27.45)return null
   // The plaza covers a parcel classified as planting under the red steps.
   if(CityGeo.contains(inset,x,z))return .047
   if(CityGeo.contains(z<51.8?granite:south,x,z))return .033
   return null
  },
  build(k,b,lod=0){
   if(lod===2)return
   prepare(k,function square(){
    k.group(b.x,0,b.z,b.ry,()=>k.group(-X,0,-Z,0,()=>plaza(k,lod)))
   })
  }
 }
 // Shared 47th Street wayfinding and kiosk prints. Kept apart from the
 // LED graphics so the smaller ticket numbers survive grazing angles.
 function deskArt(k){
   const T=k.T,m=materials(k)
   if(m.counter)return
   let c
   const tex=typeof document==='undefined'?null:k.tex(1024,1024,g=>{c=g})
     const white='#fcf9e9',red='#c50921',dark='#121419'
     const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
     const txt=(s,x,y,h,w,v=white,style='bold ',font='Arial')=>{
       c.font=style+h+'px '+font;c.fillStyle=v;c.fillText(s,x,y,w)
     }
   phases(k,function numbers(){
     if(!c)return
     c.textAlign='center';c.textBaseline='middle'
     rect(0,0,1024,512,'#e9e6dd')
     for(let i=0;i<12;i++)txt(String(i+1),i*64+32,34,52,51,red)
     rect(0,68,768,66,red);txt('a service of Theatre Development Fund',384,103,42,729)
     rect(0,136,246,376,red);c.save();c.translate(121,323);c.rotate(1.570796);txt('tkts',0,11,202,341,white,'900 ');c.restore()
   },function shows(){
     if(!c)return
     rect(246,136,262,376,dark)
     txt('BROADWAY',377,165,29,242,'#ff7128')
     txt('TODAY   /   EVENING',377,195,15,201)
     c.textAlign='left'
     ;['The Great','La Vega','Afterglow','Brass','Manhattan','The Pianist','Canyon','Sonata','Scala','The Ball'].forEach((s,i)=>{
       const y=229+24*i;txt(s.toUpperCase(),263,y,15,137,'#ffad58')
       txt(['50%','30%','40%'][i%3],441,y,16,55,'#ff973e')
     })
     c.textAlign='center';txt('tkts     •     Times Square',377,482,17,239)
     rect(510,136,256,376,'#102735')
     txt('BROADWAY',638,166,28,231,'#eec475')
     txt('THEATER DISTRICT',638,192,14,228)
     for(let y=216;y<448;y+=23)rect(538,y,202,3,'#627d85')
     for(let x=557;x<737;x+=53)rect(x,210,5,227,'#829596')
     c.save();c.translate(636,325);c.rotate(-.27);rect(-3,-113,6,226,'#ffcf86');c.restore()
     rect(626,277,19,71,'#ee2734')
     txt('YOU  ARE  HERE',639,474,22,214)
   },function concessions(){
     if(!c)return
     rect(770,0,254,294,'#201920');txt('PLAZA',897,42,40,220,'#fff0da','italic bold ','Georgia')
     txt('E S P R E S S O',897,85,19,218,'#ffc16a')
     ;['Cappuccino  •  Latte','Cold brew','Fresh lemonade','Baked pretzels','Butter croissants'].forEach((s,j)=>txt(s,897,123+j*31,17,226))
     rect(770,294,254,109,'#24262a');txt('ORDER  HERE',897,349,30,230,'#ffeeaa')
     rect(770,403,254,109,'#24262a');txt('PICK  UP',897,458,35,230,'#ffeeaa')
   },function headlines(){
     if(!c)return
     const gold='#f4b827',ink='#121621'
     const pin=(x,y,w,h,col)=>{rect(x,y,w,2,col);rect(x,y+h-2,w,2,col)}
     c.textAlign='center';c.textBaseline='middle'
     rect(0,512,1024,512,ink)
     rect(0,512,768,72,gold)
     pin(5,518,755,61,ink)
     txt('WAFELS  •  ESPRESSO',384,552,54,692,ink,'900 ','Arial Black')
     pin(5,590,755,61,'#81d6eb')
     txt('TIMES SQUARE     /     PHOTO  PRINTS',384,623,38,711,white,'900 ')
     rect(768,512,256,144,'#cd1c2f')
     txt('TSQ',895,553,69,193,white,'900 ','Arial Black')
     txt('M K T',895,616,44,172,white,'900 ','Arial Black')
     for(let [n,str] of ['FAST PASS','MATINEE','EVENING','tkts'].entries()){
        const x=n*256
        rect(x,656,256,96,n===3?red:'#151719')
        if(n===3)txt(str,x+128,705,74,193,white,'900 ','Arial Black')
        else{
          txt(str,x+128,688,35,211,n===0?'#ffefda':'#ffb146','900 ')
          rect(x+21,710,214,2,'#aa5731')
          txt(['RETURNING CUSTOMERS','AFTERNOON SHOWS','TONIGHT ON BROADWAY'][n],x+128,730,15,208,white)
        }
     }
   },function market(){
     if(!c)return
     const disk=(x,y,r,v)=>{c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
     const gold='#e4a519',cream='#fff2d4',ink='#433228'
     rect(0,752,256,272,gold);rect(7,760,242,252,cream)
     txt('WARM WAFELS',128,792,30,214,ink,'900 ','Arial Black')
     c.save();c.translate(128,888);c.rotate(-.184)
     rect(-78,-59,163,119,'#753411');rect(-75,-61,156,116,'#e79430')
     for(let i=0;i<6;i++)for(let j=0;j<4;j++){
       let x=-68+i*24,y=-53+j*26
       rect(x,y,18,21,'#fbc65c');rect(x+2,y,16,18,'#af561c')
       rect(x+4,y+4,14,14,'#da782b')
     }
     c.lineWidth=5;c.strokeStyle='#6a3818';c.lineCap='round'
     c.beginPath()
     for(let j=0;j<94;j++)c.lineTo(-67+j*1.42,43*Math.sin(.371*j))
     c.stroke()
     for(let i=0;i<6;i++){
       const x=-38+Math.sin(i*3)*19+i*17,y=-28+Math.cos(i*1.8)*28
       disk(x,y,14,'#982514');disk(x,y-3,12,'#e34b28');disk(x-4,y-5,3,'#ffba84')
     }
     c.restore()
     txt('BUTTER  •  BERRIES',128,988,18,205,ink)
     rect(256,752,256,272,'#174e45');rect(263,760,242,252,'#202420')
     txt('FRESH BREW',384,792,30,218,cream,'900 ','Arial Black')
     disk(445,898,24,cream);disk(445,898,14,'#252526')
     disk(383,896,78,'#9f8563');disk(383,891,76,cream)
     disk(383,891,62,'#6b2f12');disk(383,890,54,'#ba7233')
     for(let i=0;i<10;i++){
       let r=36-i*2
       c.beginPath();c.ellipse(383,888-i,r,r*.787,-.47,.671,5.06)
       c.lineWidth=3;c.strokeStyle=cream;c.stroke()
     }
     txt('NEW YORK  /  COFFEE',384,988,18,203,cream)
   },function postcards(){
     if(!c)return
     let r=k.rng(477)
     for(let j=0;j<2;j++){
        const x=512+j*256
        c.save();c.translate(x,752)
        const g=c.createLinearGradient(0,0,0,272)
        g.addColorStop(0,j?'#2d2470':'#17365e')
        g.addColorStop(.417,j?'#fb7950':'#3887a1')
        g.addColorStop(1,j?'#322856':'#5aa1b0')
        rect(4,4,248,264,white);rect(12,12,232,205,g)
        for(let n=0;n<36;n++){
           const u=13+n*6,w=7+r()*11,h=r()*60+36,y=204-h
           rect(u,y,w,h,j?'#262442':'#153248')
           for(let x=u+2;x<u+w-2;x+=4)for(let z=y+7;z<197;z+=6)if(r()>.4)rect(x,z,2,2,j?'#ffbf71':'#c0ecf1')
        }
        for(let [u,w,h] of [[57,32,109],[61,24,85],[65,16,65],[71,4,46],[167,28,71],[170,22,52],[178,6,31]]){
           rect(u,h,w,204-h,'#122436')
           rect(u+1,h,1,204-h,'#ffd77a')
        }
        if(!j){
          for(let i=0;i<12;i++){
             const w=26+r()*7,h=23+r()*33,y=69+r()*74,u=13+(i%3)*94
             rect(u,y,w,h,['#da1122','#0084ac','#f29320','#e34233'][i%4])
             for(let t=0;t<4;t++)rect(u+3,y+6+t*4,w-9,2,white)
          }
          rect(41,184,171,25,'#d87813');rect(46,188,159,16,'#fadc4f')
        }
        txt(j?'NEW YORK':'TIMES SQUARE',128,244,24,212,'#1d344b','900 ')
        c.restore()
     }
     tex.needsUpdate=true
   },function deskMaterial(){
     m.counter=new T.MeshBasicMaterial({map:tex,color:0xe8e5e3})
     m.counter.userData.noShadow=true
   })
 }
 function print(k,m,x,y,z,w,h,u,v,W,H,flat=false){
   const {pane,M,counter}=m
   for(let i=0;i<4;i++)pane.attributes.uv.setXY(i,(u+(i%2?W:0))/1024,1-(v+(i>1?H:0))/1024)
   if(flat){
      M.makeRotationX(-Math.PI*.5)
      M.elements[0]=w;M.elements[6]=-h
   }else M.makeScale(w,h,1)
   k.add(pane,counter,M.setPosition(x,y,z))
 }
 function attendant(k,x,z,turn){
   if(!k.parent?.userData||!k.frame)return
   const a=k.frame().elements
   const staff=k.parent.userData.bistro??=[]
   staff.push([a[12]+x*a[0]+z*a[8],a[14]+x*a[2]+z*a[10],
     Math.atan2(a[8],a[10])+turn,a[13]+.047,0,false,.07,true,'clerk'])
 }
 function boxOffice(k,lod){
  const {B,R,m,ink,face}=tools(k,lod),white=0xe8e4d6,steel=0x627075
  face(21.79,back,7.53,back,w=>{
    B(0,1.919,-1.561,w-.177,3.77,.16,0x70604a)
    B(0,2.637,-.592,w-.151,1.388,.14,0xb19c74)
    B(0,3.544,-.714,w-.162,.44,1.29,0xd4b67a)
    B(0,.467,-.407,w-.127,.85,.748,0x536067)
    B(0,1.017,-.251,w-.111,.12,.79,0x80786c)
    B(0,.118,-.03,w-.123,.122,.08,rail)
    B(0,4.643,-.205,w,.158,2.202,0x543628)
    B(0,4.841,.428,w,.176,.879,m.tread)
    B(0,4.727,.871,w+.058,.076,.063,0x53191e)
    B(0,4.772,.875,w+.073,.024,.077,silver)
    B(0,4.413,.585,w,.144,.162,steel)
    B(0,4.22,-.183,w,.155,.233,silver)
    for(let d of [-1,1]){
      B((w/2-.052)*d,2.217,-.662,.088,4.29,1.36,0xadb5ae)
      B((w/2-.141)*d,2.22,.096,.148,4.382,.144,steel)
    }
    // Twelve clerestory frames above the twelve ticket windows.
    const width=(w-.39)/12
    for(let i=0;i<12;i++){
     const x=(i-5.5)*width
     B(x-.5*width,2.201,-.067,.036,4.245,.132,steel)
     B(x,3.961,-.035,width-.008,.63,.068,m.glass)
     B(x,3.731,-.428,width-.122,.044,.492,0xe9e0ce)
     B(x,3.379,-.364,width-.013,.424,.049,0x625647)
     B(x,2.69,-.054,width-.01,1.04,.04,0x37383b)
     B(x,1.831,-1.463,width-.027,.889,.031,0xe8c397)
     ink(x,2.816,.043,width*.995,.696,28,i===1?1:0)
     k.plane(x,1.637,.019,width-.023,1.151,m.glass)
     print(k,m,x-.358,2.061,.039,.356,.348,i*64+1,1,62,62)
     B(x,4.331,-.194,.119,.25,2.017,silver,0,-.211)
     B(x,3.913,-.277,width-.088,.064,.805,0xfbe7bb,0,-.199)
     B(x,2.288,-.151,width-.051,.076,.337,0xffe6b8)
     B(x,1.043,.137,width-.057,.056,.308,rail)
     if(lod)continue
     B(x,4.258,-.17,.189,.057,2.024,steel,0,-.211)
     B(x,4.394,.499,.288,.12,.283,0x484441)
     B(x+.051,4.293,.473,.119,.116,.157,0xf5deb2)
     B(x,1.093,.152,.365,.015,.219,0x374249)
     R(x,1.539,.019,x,1.539,.064,.089,silver,10)
     R(x,1.539,.058,x,1.539,.073,.071,0x253134,10)
     for(let p=-2;p<=2;p++)B(x,1.539+p*.021,.076,.102,.008,.008,rail)
     B(x+.311,1.308,-.291,.34,.354,.096,0x262732,-.193)
     const open=i%3!==1&&i!==8
     B(x+.334,1.347,-.191,.221,.039,.095,open?0x699080:0x864236)
     B(x+.332,1.115,.151,.134,.064,.154,0x272c35,0,-.169)
     B(x+.338,1.152,.154,.113,.017,.096,0x5b7984,0,-.172)
     B(x+.367,2.019,.054,.328,.268,.039,0x33363b)
     print(k,m,x+.367,2.044,.081,.308,.111,256*(i===0?0:i<6?1:2)+3,659,249,88)
     B(x+.376,1.943,.091,.233,.036,.024,open?0x81be83:0x94172b)
     if(open){
      attendant(k,x-.098+.049*Math.sin(i*7),-.884,.182*Math.cos(i*.743))
     }
    }
    print(k,m,-3.476,2.377,.052,5.975,.206,4,70,750,61)
  })
  // Schedule blades line the plaza edge clear of the pedestrian aisles.
  for(const x of [4.02,25.14])k.group(x,0,-22.33,0,()=>{
    B(0,2.18,0,1.26,4.28,.34,0x5a5e62)
    B(0,.127,0,1.31,.159,.389,rail)
    for(let angle of [0,Math.PI])k.group(0,0,0,angle,()=>{
      B(0,2.239,.174,1.178,4.077,.036,0xc21121)
      print(k,m,0,3.143,.206,1.108,2.175,1,138,242,371)
      print(k,m,0,1.248,.209,1.069,1.594,247,138,259,371)
      if(!lod)for(let side of [-1,1])B(.613*side,2.198,.181,.038,4.19,.054,silver)
    })
  })
 }
 // With the seat in front of +Z, the inner 27 cm of the tabletop
 // leaves room for elbows and the centre hole is clear of the parasol.
 function lunchSet(k,m,j,side){
    const B=k.box,R=k.rod,kind=(3*j+side)%7
    const cold=(j+2*side)%3===0,ivory=0xf4eddc,cream=0xfff2cc,cocoa=0x42261c
    const cupX=.146,cupZ=.134,r=cold?.048:.044,lip=cold?.975:.939
    R(cupX,.811,cupZ,cupX,lip,cupZ,r,cold?0xb82728:ivory,8)
    R(cupX,.844,cupZ,cupX,.897,cupZ,r+.002,cold?0xf6c939:0x996038,8)
    R(cupX,lip-.004,cupZ,cupX,lip+.014,cupZ,r+.006,cold?ivory:cocoa,8)
    if(cold)R(cupX,lip+.014,cupZ,cupX+.013,lip+.115,cupZ-.015,.005,red,5)
    if(kind===1){
       // Folded paper sack, creased sides and a small market seal.
       B(-.076,.906,.147,.153,.191,.085,0xb1804c)
       B(-.074,1.005,.14,.157,.027,.051,0xd4aa74)
       B(-.072,1.021,.129,.159,.017,.031,0x9b683f)
       if(!k.eco){
         print(k,m,-.074,.936,.191,.093,.053,771,515,250,136)
         B(-.154,.903,.145,.006,.172,.013,0x805132)
       }
    }else if(kind===2||kind===5){
       // Postcard or a playbill with its ticket stub folded into the spine.
       B(-.045,.816,.178,.133,.012,.149,ivory)
       if(!k.eco){
         print(k,m,-.045,.824,.178,.131,.147,kind===2?516:772,756,247,264,true)
         B(-.135,.815,.179,.039,.004,.116,0xf8c656,-.213)
         B(-.126,.818,.139,.033,.003,.027,coal,-.213)
       }
    }else{
       // Wax-paper liner, shallow kraft tray and a hot wafel with fruit.
       B(-.037,.816,.173,.194,.012,.126,0xae6233)
       B(-.036,.825,.173,.184,.007,.119,ivory)
       if(kind===3){
          B(-.034,.848,.173,.152,.039,.07,0xc67b25)
          R(-.119,.87,.174,.051,.87,.174,.017,0x8d3316,7)
          if(!k.eco){
            for(let dir of [-1,1])R(-.107,.867,.174+.027*dir,.039,.867,.174+.027*dir,.016,0xffbd65,6)
            B(-.034,.889,.178,.116,.005,.009,0xefad20,-.063)
          }
       }else{
          B(-.036,.841,.174,.133,.026,.095,0xc97029)
          if(!k.eco){
            for(let i=-2;i<=2;i++)B(-.036+.029*i,.857,.174,.009,.009,.093,0xf6b849)
            for(let i=-1;i<=1;i++)B(-.036,.856,.174+.035*i,.131,.008,.01,0xf6b849)
            for(let i=-1;i<=1;i++)R(-.036+.033*i,.859,.17,-.038+.033*i,.876,.177,.012,i?0xaf2920:cream,6)
          }
       }
       if(!k.eco){
          for(let s of [-1,1])B(-.037,.831,.173+.06*s,.194,.021,.008,0xc18756)
          B(-.169,.814,.085,.059,.006,.131,ivory,.11)
          B(-.169,.819,.091,.009,.004,.127,silver,.11)
       }
    }
 }
 function plaza(k,lod){
  const {B,R,m,ink,face,pave}=tools(k,lod)
  pave(granite)
  pave(south)
  // The stone triangle old Broadway leaves between the two avenues.
  pave(inset,m.limestone,.047)
  if(!lod){
    // Light granite inserts flank the memorial in the approach to the Red
    // Steps. Bed the individual blocks flush with the existing walk plane.
    for(const x of [13.737,20.131])for(let i=0;i<4;i++){
       B(x+(i-1.5)*.462,.046,-3.182,.457,.014,.317,0xd3d2c3)
    }
    for(let i=0;i<13;i++)B(11.931+i*.787,.045,-9.269,.781,.013,.163,0x969795)
  }
  // Laminated red glass on the sloping frame. A central shell supports
  // the treads but stops short of the side glass and the staffed windows.
  // Eco uses the mean plane of the illuminated risers in wet paving.
  if(k.weather?.panel){
   const mid=first-13*run,l=left(mid)
   k.weather.panel((right+l)*.5,.042+13.5*rise,mid,right-l,rise*27,0xd71226)
  }
  for(let j=0;j<27;j++){
   const z=first-j*run,h=(j+1)*rise+.042,l=left(z),w=right-l,x=(right+l)*.5
   if(j<24)B(x,h*.5-.116,z-run*.5,w-1.21,Math.max(.01,h-.246),run-.002,0x5e5251)
   B(x-.025,h-.083,z-run*.5,w-.042,.166,run-.002,m.tread)
   B(x,h-.093,z+.009,w-.026,.118,.021,m.lip)
   B(x,h-.167,z-run*.51,w-.105,.026,run-.028,0x48131a)
   if(!lod){
    B(x,h-.018,z+.023,w-.012,.037,.026,0x751820)
    B(x,h-.009,z+.032,w-.017,.023,.023,0xd4ced2)
    for(const d of [.063,.092])B(x,h+.002,z-d,w-.015,.005,.011,0xa12a31)
   }
  }
  B(14.68,4.851,-26.089,14.16,.162,1.208,m.tread)
  phases(k,function guardrails(){
  // Continuous guard glazing with raked caps. Both the end bolts and
  // the paired intermediate handrails are independent of the treads.
  for(const s of [-1,1]){
   const a=z=>s<0?left(z):right
   const h=z=>.042+rise*Math.min(27,Math.max(0,(first-z)/run))
   const T=k.T
   for(let j=0;j<13;j++){
    const z=first-(first-back)*j/13,Z=first-(first-back)*(j+1)/13
    const x=a(z),X=a(Z),d=Math.hypot(X-x,Z-z),H=h(z)+1.28,Q=h(Z)+1.28
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([x,.12,z,x,H,z,X,Q,Z,X,.12,Z],3))
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
    k.add(g,m.glass)
    face(x,z,X,Z,w=>{
     B(-w*.5,(H+.14)*.5,0,.026,H-.14,.052,rail)
     B(0,.153,0,d-.006,.216,.125,silver)
     if(!lod){
      B(0,.251,.013,d-.011,.024,.16,0xe8e4dd)
      B(0,.075,-s*.18,d-.013,.054,.252,0x73797a)
      for(let i=0;i<4;i++){
       R(d*(i-1.5)/4,.099,-s*.184,d*(i-1.5)/4,.114,-s*.184,.082,0x454c4e,8)
       R(d*(i-1.5)/4,.113,-s*.184,d*(i-1.5)/4,.122,-s*.184,.063,0xc3c6bf,8)
      }
      B(-w*.5,H-.4,0,.064,.101,.179,rail)
      R(-w*.5,H-.4,-.113,-w*.5,H-.4,.113,.062,silver,8)
     }
    })
    for(let r of [1.283,.889])R(x-s*.03,h(z)+r,z,X-s*.03,h(Z)+r,Z,.025,silver,7)
    if(j<12){
      R(x-s*.15,h(z)+.01,z,X-s*.15,h(Z)+.01,Z,.086,0xced2ce,6)
      R(x-s*.15,h(z)-.167,z,X-s*.15,h(Z)-.167,Z,.04,0x4f5556,6)
    }
   }
  }
  for(let j=0;j<12;j++){
    const x=8.174+1.185*j
    k.plane(x,5.531,back,1.175,1.184,m.glass)
    if(!lod)B(x-.586,5.535,back,.026,1.213,.038,silver)
  }
  B(14.67,6.139,back,14.19,.055,.077,silver)
  for(const [x,z,X,Z] of [[right-.24,-15.21,right-.24,-26.22],[left(-26.22)+.24,-26.22,left(-15.21)+.24,-15.21]])face(x,z,X,Z,w=>{
    // The printed fiberglass shell and the band of light along its top.
    const r=X===x?1:-1
    B(0,.755,0,w,1.394,.08,0xdcd8cd)
    B(r*2.123,1.918,0,w-4.267,1.247,.082,0xdfddcf)
    B(-r*3.647,.974,0,3.19,.623,.093,0xe3e0d3)
    ink(r*1.938,1.314,.056,6.334,2.419,14)
    B(r*2.426,2.663,0,w-4.869,.217,.092,0x4b5153)
    B(r*2.475,2.558,.054,w-4.967,.047,.113,0xffefcf)
    if(!lod){
      for(let j=0;j<5;j++)B(r*(j*1.009+.99),2.883,0,.361,.561,.099,0x464346)
      B(r*3.72,3.041,.061,3.417,.062,.088,0xffe7ad)
    }
  })
  })
  phases(k,function tickets(){deskArt(k)},function booth(){boxOffice(k,lod)})
  phases(k,function patina(){prepareBronzes(k)},
    function fatherDuffy(){statue(k,16.98,-3.38,true,lod)},
    function cohan(){statue(k,21.3,24.5,false,lod)},
    function furniture(){
  if(!lod){
   for(let [x,z,X,Z] of [[4.5,-27.15,19.05,32.58],[25.36,-27.15,25.32,32.58]]){
    face(x,z,X,Z,w=>{
     B(0,.05,0,w,.014,.207,gray)
     for(let j=-1;j<=1;j++)B(0,.059,j*.058,w,.01,.026,coal)
    })
   }
   // Tapered plaza light poles, collars and paired floodlight heads.
   for(let [x,z] of floodlights){
    const col=0x474d51
    for(let [bottom,top,r] of [[.05,.24,.29],[.24,1.19,.193],[1.19,1.36,.212],[1.36,6.52,.112],[6.52,9.46,.088]])R(x,bottom,z,x,top,z,r,col,10)
    for(let y of [1.16,1.36,6.59,9.16,9.42])R(x,y,z,x,y+.046,z,y<2?.218:.128,rail,9)
    for(let q of [-1,1]){
     B(x+q*.312,9.2,z,.64,.089,.099,col)
     B(x+q*.55,9.28,z,.467,.231,.568,col,0,.31)
     B(x+q*.55,9.157,z-.047,.389,.017,.454,0xe7dfca,0,.31)
    }
    if(z< -22){
     B(x+.645,3.97,z,1.38,.391,.084,silver)
     ink(x+.645,3.97,z+.055,1.347,.352,24)
     k.group(x,0,z,Math.PI*.5,()=>{
      B(-.763,3.57,0,1.55,.391,.087,silver);ink(-.763,3.57,.051,1.507,.355,25)
     })
    }
   }
  }
  },function furnitureAtTables(){
  if(!lod){
   // Granite benches oriented to the Broadway axis and red folding furniture.
   for(const [x,z,len] of ledges)k.group(x,0,z,.239,()=>{
    B(0,.208,0,1.13,.334,len-.46,0x444749);B(0,.427,0,1.45,.175,len,m.pavement)
    for(const s of [-1,1]){
      B(s*.562,.313,0,.034,.041,len-.597,0xf7dcaf)
      B(s*.713,.485,0,.027,.037,len-.066,0x94948d)
    }
    for(let i=1;i<7;i++)B(0,.429,(i/7-.5)*len,1.46,.179,.014,gray)
   })
   for(const [x,z,X,Z,n] of [[-19.8,-26.92,25.96,-26.92,28],[-5.2,33.15,26.9,33.15,20],[26.44,-26.4,26.94,32.7,33],[25.1,52.7,23.53,111,29]]){
    for(let j=0;j<=n;j++){
     const u=j/n,x0=x+(X-x)*u,z0=z+(Z-z)*u
     if(z0< -26.86&&x0>6&&x0<23)continue
     R(x0,.034,z0,x0,.89,z0,.085,rail,8);R(x0,.74,z0,x0,.81,z0,.087,coal,8)
    }
   }
  }
  },function gardens(){
    if(!lod)LM.timesPlaza?.garden?.(k,islands,.033,true,44)
  })
  // Defer the heavier table groups to keep the TKTS approach responsive.
  phases(k,...[0,6,12,18,24].map(a=>function dining(){
   if(lod)return
   for(let j=a;j<Math.min(a+6,terraces.length);j++){
    const [x,z,p]=terraces[j]
    const plum=j%3?0x9a1321:0xbc2036
    R(x,.774,z,x,.81,z,.45,plum,18)
    R(x,.746,z,x,.78,z,.429,red,16)
    R(x,.081,z,x,.762,z,.045,coal,7)
    R(x,.033,z,x,.074,z,.263,coal,9)
    R(x,.067,z,x,.091,z,.205,rail,8)
    if(hasParasol(j)){
      LM.timesPlaza?.shade?.(k,m,x,2.436,z,p,1.453,2)
      R(x,.802,z,x,.833,z,.074,silver,8)
    }
    for(const side of [0,1])k.group(x,0,z,p+2.7*side,()=>{
      if(lunch[j]&(1<<side))lunchSet(k,m,j,side)
      for(let s of [-1,1]){
        for(let d of [-1,1])R(s*.19,.047,.84+d*.19,s*.19,.491,.84-d*.19,.014,plum,4)
        R(.188*s,.459,1.017,.188*s,.912,1.097,.014,red,4)
        R(.195*s,.27,.837,.216*s,.27,.837,.019,silver,5)
      }
      R(-.188,.149,.998,.188,.149,.998,.011,plum,4)
      if(k.eco)B(0,.476,.84,.44,.036,.41,red)
      else for(let i=0;i<5;i++)B(0,.476,.681+.078*i,.439,.031,.069,red)
      for(let i=0;i<3;i++)B(0,.693+.078*i,1.056+.014*i,.452,.065,.025,red,0,.161)
    })
   }
  }))
  phases(k,function parkStand(){
  // Recessed newsstand and refreshment counters replace the opaque
  // shutters within the surveyed kiosk, retaining the old footprint.
  k.group(1.8,0,1.33,.235,()=>{
   B(0,1.41,0,5.711,2.75,5.085,0x433d39)
   B(0,3.066,0,8.12,.173,7.55,coal)
   B(0,3.189,0,8.2,.061,7.63,rail)
   B(0,3.273,0,7.502,.148,6.907,0x4a5458)
   B(0,.559,0,5.548,1.035,5.194,0x32383e)
   for(let a=0;a<4;a++)k.group(0,0,0,a*Math.PI*.5,()=>{
    const z=a%2?3.871:3.556,w=a%2?7.131:7.749,d=z-.808
    const open=a===0||a===1
    B(0,2.683,z-.39,w,.603,.822,0x191a1e)
    B(0,2.377,z-.198,w,.07,1.081,0x888d8f)
    B(0,.559,z-.174,w-.064,1.035,.331,0x32383e)
    B(0,1.071,z-.06,w,.074,.488,0x757576)
    B(0,.176,z-.034,w,.116,.083,0x101820)
    // Counter names apply to the lit metal fascia, not to the glazing
    // below. Alternate the former market concession with the photo desk.
    const gold=0xd69532,trim=0x7f6550,warm=0xffe3a4,steel=0x70767b,navy=0x1b2733
    const signW=w-1.793,signH=.484
    if(lod)ink(0,2.675,z+.04,5.56,.481,16)
    else{
      print(k,m,0,2.684,z+.043,signW,signH,2,open?514:586,764,68)
      k.night?.panel(0,2.684,z+.043,signW,signH,open?0xffc464:0x6ab8ff)
      k.weather?.panel?.(0,2.684,z+.043,signW,signH,open?0xffc464:0x6ab8ff)
      for(let side of [-1,1]){
         const x=side*(w*.5-.488)
         print(k,m,x,2.69,z+.049,.726,.464,769,514,254,138)
         B(x-side*.41,2.684,z+.077,.033,.552,.072,trim)
         B(0,2.688+side*.273,z+.072,w-.078,.036,.074,open?gold:rail)
         B(0,2.694+side*.311,z+.154,w-.121,.043,.224,navy)
      }
      // Slatted timber cladding, rub rails and steel toe kick.
      for(let j=-11;j<=11;j++){
         const x=j*(w-.33)/23
         B(x,.639,z+.031,(w-.33)/24.7,.773,.051,[0x553129,0x754b32,0x593827,0x613c2a,0x6f4024][(j+12+a)%5])
      }
      B(0,.236,z+.071,w-.133,.093,.061,0x454244)
      B(0,.991,z+.077,w-.153,.071,.058,trim)
      B(0,1.056,z+.148,w-.212,.026,.128,navy)
      B(0,2.311,z+.084,w-.349,.028,.086,0xffebca)
      for(let j=-6;j<=6;j++){
         B(j*.47,2.296,z+.212,.149,.018,.067,warm)
      }
      for(let side of [-1,1]){
         const x=side*(w*.5-.161)
         B(x,1.714,z-.036,.298,1.359,.192,steel)
         B(x,1.762,z+.053,.263,1.213,.156,navy)
         B(x-side*.071,1.761,z+.14,.031,1.182,.037,open?gold:rail)
      }
    }
    for(const s of [-1,1]){
      B((w*.5-.145)*s,1.694,z-.126,.258,1.633,.291,obsidian)
      B((w*.5-.192)*s,1.733,z+.046,.041,1.47,.014,0x545b61)
    }
    if(lod)return
    B(0,1.884,d-.188,w-.727,.883,.156,0x9d8166)
    if(open){
      B(0,2.031,d-.091,1.095,.531,.018,0xd1a77d)
      B(0,2.238,d-.028,1.119,.061,.136,0xffd486)
      k.night?.panel(0,1.958,d-.044,1.251,.526,0xffc988)
    }
    for(let j=-4;j<=4;j++)B(j*(w-.61)/9,.631,z-.002,.021,.785,.055,0x656261)
    for(let side of [-1,1]){
      B(side*1.57,2.332,z-.171,2.989,.031,.114,0xffefc5)
      B(side*2.197,1.721,z-.061,.092,1.237,.152,0x292830)
      if(open){
       B(side*1.221,1.304,z-.167,.398,.365,.093,coal,.18*side,-.143)
       B(side*1.221,1.302,z-.102,.321,.274,.014,0x778eaf,.18*side,-.143)
       B(side*1.094,2.149,z+.039,1.164,.353,.098,trim)
       print(k,m,side*1.094,2.14,z+.105,1.079,.313,773,side===1?297:406,248,102)
      }else{
       for(let j=0;j<=4;j++){
         const x=side*(.359+j*.632)
         B(x,1.702,z-.124,.623,1.132,.026,coal)
         const u=(j+(side<0?7:1)+a*3)%12
         if(j===3)print(k,m,x,1.826,z-.092,.589,.858,511,139,253,367)
         else ink(x,1.826,z-.092,.589,.858,u,21)
         B(x,1.3,z-.069,.581,.052,.081,0x938f87)
       }
       k.plane(side*1.614,1.733,z,3.121,1.206,m.glass)
      }
    }
    if(open){
      for(let s of [-1,1]){
         const x=s*2.754
         // Backlit enamel panels and rate boards on bronze brackets.
         B(x,1.303,z-.019,.982,.399,.21,navy)
         print(k,m,x,1.304,z+.099,.924,.318,773,s<0?297:406,248,102)
         B(x,1.906,z+.081,.973,.863,.157,trim)
         print(k,m,x,1.908,z+.176,.941,.823,4+(s>0?256:0),755,248,265)
         B(s*1.649,1.144,z+.036,.576,.076,.22,steel)
         B(s*1.637,1.258,z+.063,.221,.246,.17,navy,0,-.086)
         B(s*1.637,1.274,z+.16,.206,.19,.031,0x94b9c4)
         for(let j=0;j<3;j++)B(s*1.631,1.251+j*.047,z+.183,.134,.021,.02,0x384659)
         B(s*.648,1.726,d+.224,.053,1.13,.071,0x906642)
      }
      // Espresso-machine body, two brew heads and take-away cups.
      B(-.767,1.324,z-.176,.644,.437,.294,steel)
      B(-.762,1.308,z-.024,.586,.272,.071,0x1b1c21)
      B(-.763,1.484,z+.051,.699,.128,.129,rail)
      for(let j=0;j<2;j++){
        const x=-.911+j*.281
        R(x,1.364,z+.043,x,1.429,z+.043,.052,coal,7)
        R(x,1.392,z+.043,x-.124,1.389,z+.142,.014,trim,6)
        R(x,1.141,z+.053,x,1.265,z+.053,.047,0xe2d8bd,7)
        R(x,1.257,z+.053,x,1.278,z+.053,.051,0x433e3e,7)
        R(x,1.48,z+.127,x,1.481,z+.147,.022,j?0xce4039:0x83b18c,6)
      }
      for(let j=-2;j<=2;j++)R(-.767+j*.099,1.556,z-.163,-.767+j*.099,1.661,z-.163,.042,warm,6)
      const shelf=.874
      for(let h of [1.127,1.333,1.524]){
         B(shelf,h,z-.029,.541,.036,.331,steel)
         for(let n=0;n<2;n++){
            const x=shelf+(n-.5)*.237
            B(x,h+.042,z-.026,.191,.041,.16,n?0xce853a:0xe2a74a)
            if(!k.eco)for(let j=-1;j<=1;j++){
              B(x+.049*j,h+.067,z-.028,.013,.013,.157,0xf1ba62)
              B(x,h+.067,z-.027+.044*j,.166,.013,.014,0xf1ba62)
            }
         }
      }
      for(let s of [-1,1])B(shelf+s*.275,1.372,z+.11,.028,.521,.033,rail)
      k.plane(shelf,1.384,z+.148,.519,.456,m.glass)
      B(shelf,1.64,z-.027,.601,.031,.342,navy)
      B(shelf,1.607,z+.11,.522,.044,.052,warm)
    }else{
      for(let p of [-1,1]){
         for(let i=0;i<4;i++){
           const x=p*(.679+i*.559)
           B(x,.678,z+.094,.51,.611,.09,navy)
           print(k,m,x,.684,z+.151,.486,.564,516+(i%2)*256,756,247,264)
         }
         B(p*1.553,.437,z+.184,2.262,.063,.108,trim)
         B(p*1.554,.953,z+.182,2.229,.036,.087,rail)
         B(p*2.89,.777,z+.107,.453,.487,.101,navy)
         print(k,m,p*2.89,.779,z+.169,.421,.466,770,516,251,136)
      }
    }
    if(open){
      // Keep the central workstation open. Shelves sit on the flanking
      // bar backs, clear of the register clerk and the hand-off counter.
      for(let j=0;j<2;j++){
       for(let side of [-1,1])B(side*1.163,1.281+j*.393,d+.103,1.382,.069,.247,0x3b3435)
       for(let i=-9;i<=9;i++){
        if(Math.abs(i)<3)continue
        const x=i*.183,h=.225+.033*((i+10)%3),v=1.319+j*.393
        const tone=[0xb33329,0x674133,0xb28138,0x2d5583,0x668165][(i+j*2+10)%5]
        if(i%3===1||k.eco)B(x,v+h/2,d+.167,.123,h,.116,tone)
        else{
          R(x,v,d+.167,x,v+h*.876,d+.167,.066,tone,7)
          R(x,v+h*.869,d+.167,x,v+h,d+.167,.032,0xb1c5bf,6)
          R(x,v+h,d+.167,x,v+h+.019,d+.167,.036,i%2?obsidian:gold,6)
        }
        B(x,v+h*.483,d+.24,.105,.061,.009,0xf1d7ad)
       }
      }
      for(let x of [-.352,-.164]){
        R(x,1.108,z-.011,x,1.281,z-.011,.069,0xefdeb9,8)
        R(x,1.277,z-.011,x,1.306,z-.011,.073,coal,8)
      }
    }
   })
  })
  })
 }
 // Charles Keck's chaplain and Georg Lober's Cohan. Reference measurements:
 // https://www.nyc.gov/html/om/html/2001a/pr137-01.html
 // https://www.nyc.gov/html/records/pdf/govpub/42471959_press_releases.pdf#page=69
 // https://commons.wikimedia.org/wiki/File:FatherDuffyMonument.jpg
 // https://commons.wikimedia.org/wiki/File:George_M._Cohan_by_Georg_Lober_-_DSC06436.JPG
 function prepareBronzes(k){
   if(k.shared.duffyBronzes)return k.shared.duffyBronzes
   if(typeof document==='undefined')return memorialMaterials(k)
   const r=k.rng(1937)
   let c,map,alloy,pixels
   function graniteBase(){
     map=k.tex(512,512,g=>{c=g},true)
     // A single stone atlas holds front, reverse and unlettered granite.
     c.fillStyle='#938c83';c.fillRect(0,0,512,256)
     c.fillStyle='#c1bfb3';c.fillRect(0,256,512,256)
     pixels=c.getImageData(0,0,512,512)
   }
   function graniteGrain(){
     for(let i=0;i<14214;i++){
       const q=r(),x=r()*512,y=r()*512,dark=r()<.498
       scatter(pixels.data,512,512,x,y,q*.81+.37,.41+r()*.601,dark?39:255,dark?35:246,dark?22:232,dark?57/255:.2)
     }
   }
   function cut(x,y,text,h,width=218,style=''){
     c.font=style+' '+h+'px Georgia'
     c.fillStyle='#ebdebfaa';c.fillText(text,x+.48,y+.79,width)
     c.fillStyle='#1c1b17';c.fillText(text,x,y,width)
   }
   function graniteStreaks(){
     c.putImageData(pixels,0,0)
     pixels=null
     for(let i=0;i<96;i++){
       const x=r()*512,y=r()*390
       c.fillStyle='#312c200e'
       c.fillRect(x,y,1+r()*4,22+r()*121)
     }
     c.textAlign='center';c.textBaseline='middle'
   }
   function duffyInscription(){
     cut(128,55,'FATHER DUFFY',24,201)
     cut(384,16,'LIEUTENANT COLONEL',11)
     cut(384,30,'FRANCIS P. DUFFY',15)
     cut(384,44,'MAY 2, 1871  –  JUNE 26, 1932',10)
     cut(384,61,'CATHOLIC PRIEST',11)
     cut(384,74,'CHAPLAIN 165TH U. S. INFANTRY',10)
     cut(384,86,'OLD 69TH N. Y.',10)
     cut(384,101,'A LIFE OF SERVICE',11)
     cut(384,114,'FOR GOD AND COUNTRY',11)
     // Ranks, participation and decorations follow the rear elevation.
     ;['SPANISH AMERICAN WAR','NEW YORK NATIONAL GUARD','MEXICAN BORDER','WORLD WAR',
       'DISTINGUISHED SERVICE CROSS','DISTINGUISHED SERVICE MEDAL','CONSPICUOUS SERVICE CROSS',
       'LEGION D’HONNEUR','CROIX DE GUERRE'].forEach((line,i)=>cut(384,133+12*i+(i>=4?6:0),line,10))
   }
   function cohanInscription(){
     // Diamond cuts are eight straight strokes, independent of the OS
     // fallback font for decorative characters.
     function star(x,y,d){
       c.lineWidth=1.06
       for(const [u,v,col] of [[.48,.79,'#ebdebfaa'],[0,0,'#1c1b17']]){
         c.beginPath()
         for(let i=0;i<8;i++){
           const radius=i%2?d*.366:d
           c.lineTo(x+u+radius*Math.sin(i*Math.PI/4),y+v+radius*Math.cos(i*Math.PI/4))
         }
         c.closePath();c.strokeStyle=col;c.stroke()
       }
     }
     cut(128,320,'GEORGE',27)
     cut(128,347,'M',22)
     cut(128,374,'COHAN',27)
     cut(128,403,'1878 – 1942',16)
     cut(128,441,'Give my regards to Broadway',14,184,'italic')
     for(const s of [-1,1]){star(128+31*s,347,8.91);star(128+103*s,441,5.771)}
     map.needsUpdate=true
   }
   function patinaBase(){
     alloy=k.tex(128,128,g=>{c=g},true)
     c.fillStyle='#deded6';c.fillRect(0,0,128,128)
   }
   function patinaMottle(start){
     for(let n=start;n<start+40;n++){
       const l=2+13*r(),X=128*r(),Y=128*r()
       for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
         const x=X+i*128,y=Y+j*128
         if(x+l<=0||x-l>=128||y+l<=0||y-l>=128)continue
         const g=c.createRadialGradient(x,y,.001,x,y,l)
         g.addColorStop(0,n%3?'#211b1619':'#82b4a735');g.addColorStop(1,'#50413a00')
         c.fillStyle=g;c.fillRect(x-l,y-l,l*2,l*2)
       }
     }
   }
   function patinaGrain(start){
     if(!start)pixels=c.getImageData(0,0,128,128)
     for(let i=0;i<1725;i++){
       const light=r()<.5
       scatter(pixels.data,128,128,r()*128,r()*128,.9,.86,light?255:33,light?250:27,light?236:23,37/255)
     }
     if(start!==3)return
     c.putImageData(pixels,0,0)
     alloy.needsUpdate=true
     memorialMaterials(k,map,alloy)
   }
   phases(k,graniteBase,...Array(5).fill(graniteGrain),graniteStreaks,
     duffyInscription,cohanInscription,patinaBase,
     ...[0,40,80,120].map(i=>function patinaSpots(){patinaMottle(i)}),
     ...[0,1,2,3].map(i=>function patinaScatter(){patinaGrain(i)}))
 }
 function memorialMaterials(k,map=null,alloy=null){
   if(k.shared.duffyBronzes)return k.shared.duffyBronzes
   const {T}=k
   if(map)map.anisotropy=4
   if(alloy)alloy.wrapS=alloy.wrapT=T.RepeatWrapping
   const stone=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00047,roughness:.73})
   const casting=new T.MeshStandardMaterial({map:alloy,bumpMap:alloy,bumpScale:.0012,
     roughness:.351,metalness:.43,vertexColors:true,side:T.DoubleSide})
   stone.name='Duffy Square • memorial granite'
   casting.name='Duffy Square • cast bronze'
   // Red light arriving from 47th Street grazes the honed granite.
   stone.customProgramCacheKey=()=>'DuffyStone2'
   stone.onBeforeCompile=q=>{
     q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       vec3 V=normalize(vViewPosition);
       float edge=pow(1.-clamp(dot(normal,V),0.,1.),3.);
       vec3 stoneGlow=mix(vec3(.105,.073,.063),vec3(.179,.053,.069),smoothstep(.05,.98,-N.z));
       outgoingLight+=diffuseColor.rgb*(stoneGlow+.083)+vec3(.104,.116,.142)*edge;
       #include <opaque_fragment>
     `)
   }
   // Keep a cool zenith reflection on the bronze on this shadowed block.
   // The broad coloured returns face the Broadway light boxes.
   casting.customProgramCacheKey=()=>'DuffyBronze1'
   casting.onBeforeCompile=q=>{
     q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 Vd=normalize(vViewPosition);
       vec3 Nd=inverseTransformDirection(normal,viewMatrix);
       vec3 Rd=inverseTransformDirection(reflect(-Vd,normal),viewMatrix);
       float rim=pow(1.-clamp(dot(normal,Vd),0.,1.),3.);
       float sky=smoothstep(.218,.748,Rd.y);
       float lit=smoothstep(.016,.133,diffuseColor.r);
       float edge=clamp(.58+.44*Nd.y,.19,1.);
       vec3 strip=mix(vec3(1.,.243,.46),vec3(1.,.74,.317),.5+.5*Rd.x);
       float signs=.161+.214*smoothstep(.67,.88,abs(Rd.x))*(.614+.386*cos(Rd.y*13.));
       vec3 reflected=mix(strip*signs,vec3(.784,.921,1.),sky);
       float glint=pow(max(dot(Rd,normalize(vec3(.31,.881,.133))),0.),24.);
       outgoingLight=outgoingLight*1.49 + diffuseColor.rgb*(.241+.69*edge)
         +reflected*(.017+.083*lit+.48*rim+.12*sky*lit)*edge
         +vec3(.136,.134,.119)*glint*edge;
       #include <opaque_fragment>
     `)
   }
   return k.shared.duffyBronzes={stone,casting}
 }
 function statue(k,x,z,duffy,lod){
   const T=k.T,{sin,cos,PI:pi,max,min,abs,exp,hypot}=Math,tau=2*pi
   const {stone,casting}=k.shared.duffyBronzes
   const fine=!lod&&!k.eco,sides=[-1,1]
   const coat=duffy?0x544f45:0x524a41,cloth=0x544e45,patina=0x475146,shade=0x262721
   const leather=0x3b3831,hair=0x3e3a31,rub=0x79654c,skin=0x6c5d4b,bright=0x856f4f
   const V=T.Vector3,C=new T.Color()
   const G=k.group
   function solid(g,col,mat=casting){
     const {position:p,uv}=g.attributes,n=p.count
     C.setHex(col)
     const colors=new Float32Array(n*3)
     for(let i=0;i<n;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
       colors.set([C.r,C.g,C.b],i*3)
       if(uv)uv.setXY(i,x*1.52+.773*z,y*1.49-.331*z)
     }
     g.setAttribute('color',new T.BufferAttribute(colors,3))
     k.add(g,mat)
   }
   function box(x,y,z,w,h,d,c=coat,a=0,p=0,r=0){
     const g=new T.BoxGeometry(w,h,d)
     g.rotateZ(r);g.rotateX(p);g.rotateY(a);g.translate(x,y,z)
     solid(g,c)
   }
   function stoneUV(g,front,back,light){
     const {uv,normal:n}=g.attributes
     for(let i=0;i<n.count;i++){
       const u=uv.getX(i),v=uv.getY(i)
       const atlas=n.getZ(i)>.99?front:n.getZ(i)<-.99?back:0
       if(atlas)uv.setXY(i,(atlas===2?.504:.004)+u*.492,(atlas===3?.004:.504)+v*.492)
       else if(light)uv.setXY(i,.512+.472*u,.016+.468*v)
       else uv.setXY(i,.009+u*.479,.51+.279*v)
     }
     k.add(g,stone)
   }
   function block(x,y,z,w,h,d,front=0,back=0){
     stoneUV(new T.BoxGeometry(w,h,d).translate(x,y,z),front,back,!duffy)
   }
   // Parametric rings and open strips use common normals at the angular seam.
   function grid(n,h,sample,c,wrap=true){
     const w=wrap?n:n+1,p=[],colors=[],uv=[],index=[]
     C.setHex(c)
     for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
       const [x,y,z,m=1]=sample(i/n,j/h,j,i),q=w*j+i,t=w*j+(i+1)%w
       p.push(x,y,z);colors.push(C.r*m,C.g*m,C.b*m);uv.push(x*1.87+.726*z,1.936*y-.448*z)
       if(j&&(wrap||i<n))index.push(q-w,t-w,q,t-w,t,q)
     }
     const g=new T.BufferGeometry()
     for(let [a,v,b] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(a,new T.Float32BufferAttribute(v,b))
     g.setIndex(index);g.computeVertexNormals();k.add(g,casting)
   }
   function oval(x,y,z,a,b,d,c,n=9){
     grid(fine?n:7,fine?6:4,(u,v)=>{
       const p=(v-.5)*pi,q=max(.002,cos(p))
       return [x+sin(tau*u)*q*a,y+b*sin(p),z+d*cos(tau*u)*q]
     },c)
   }
   function levels(rows,c,n=14,wrinkles=0,phase=0){
     grid(fine?n:max(7,n>>1),rows.length-1,(u,v,j)=>{
       const [y,x,z,a,b,m=1]=rows[j],t=u*tau
       const f=wrinkles*(.724*sin(7*t+v*2.69+phase)+.341*cos(4*t-5*v)+.214*sin(t*10+v*8.2))
       return [x+(a+f)*sin(t),y+f*.177,z+(b+f)*cos(t),m*(1+f*5.331)]
     },c)
   }
   function tube(rows,c,r=.015,n=6){
     const U=new V(1,0,0),D=new V(),S=new V()
     const points=rows.map(([x,y,z,a=r,d=a])=>[x,y,z,a,d])
     for(let i=0;i<points.length;i++){
       const p=points[max(i-1,0)],q=points[min(i+1,points.length-1)]
       D.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
       if(!i&&abs(D.x)>.913)U.set(0,0,1)
       U.addScaledVector(D,-D.dot(U)).normalize();S.crossVectors(U,D)
       points[i].push(U.x,U.y,U.z,S.x,S.y,S.z)
     }
     grid(fine?n:max(4,n>>1),points.length-1,(u,v,i)=>{
       const [x,y,z,a,d,h,k,l,p,q,r]=points[i],A=a*sin(u*tau),B=d*cos(u*tau)
       return [x+A*h+B*p,y+A*k+B*q,z+A*l+B*r]
     },c)
   }
   function plinth(){
     if(duffy){
       block(0,.119,0,2.12,.243,1.762)
       block(0,.243,0,2.104,.012,1.748)
       block(0,.307,0,1.954,.138,1.64)
       block(0,1.016,0,1.492,1.294,1.454,1)
       block(0,1.679,0,1.453,.047,1.432)
       block(0,.377,0,1.687,.024,1.572)
       // A shallow wheel backs the open notches between the Celtic arms.
       const t=4.532,H=.336,a=.772,p=.879,r=.086
       const shape=new T.Shape()
       shape.moveTo(-.694,1.686);shape.lineTo(.694,1.686)
       shape.lineTo(H+.019,t-H-r)
       function notch(x,y,start){
         for(let i=0;i<=14;i++){
           const q=start-1.5*pi*i/14
           shape.lineTo(x+r*cos(q),y+r*sin(q))
         }
       }
       notch(H,t-H,-pi/2)
       shape.lineTo(p,t-H);shape.lineTo(p,t+H)
       notch(H,t+H,0)
       shape.lineTo(H,5.338);shape.lineTo(-H,5.338)
       notch(-H,t+H,pi/2)
       shape.lineTo(-p,t+H);shape.lineTo(-p,t-H)
       notch(-H,t-H,pi)
       shape.closePath()
       const cross=new T.ExtrudeGeometry(shape,{depth:.498,bevelEnabled:true,bevelSize:.011,bevelThickness:.009,bevelSegments:1})
       const wheel=new T.CylinderGeometry(a,a,.409,48).rotateX(pi/2).translate(0,t,-.378)
       for(const g of [cross.translate(0,0,-.633),wheel]){
         const {position:p,normal:n,uv}=g.attributes
         // Project onto the dominant plane of each face so the exposed
         // sides and undersides don't stretch a single row of grain.
         for(let i=0;i<p.count;i++){
           const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
           const a=abs(n.getX(i)),b=abs(n.getY(i)),c=abs(n.getZ(i))
           uv.setXY(i,a>b&&a>c?(z+.678)*1.7:.5+x*.542,b>a&&b>c?(z+.678)*1.7:(y-1.614)*.261)
         }
         stoneUV(g,0,0,false)
       }
       // Flush reverse inscription follows the shaft rather than floating
       // as a separate plaque. The narrow upper cross clears each notch.
       G(0,3.377,-.648,pi,()=>stoneUV(new T.PlaneGeometry(.707,3.052),2,0,false))
       box(0,1.746,.292,1.255,.108,.729,leather)
       levels([[1.794,0,.264,.624,.367],[1.841,0,.259,.593,.326],
         [1.868,0,.271,.542,.315],[1.874,0,.28,.01,.01]],cloth,30,.006)
     }else{
       block(0,.137,0,2.104,.274,1.548)
       block(0,.316,0,1.792,.098,1.364)
       block(0,.951,0,1.274,1.184,1.074,3)
       block(0,1.555,0,1.159,.036,1.015)
       box(0,1.614,0,1.036,.096,.802,leather)
     }
   }
   // Heads are carved around the eye sockets and temples. Both are bare,
   // with the older chaplain's wider jaw and high, receding hairline.
   function portrait(){
     const d=duffy
     const sections=[
       [-.157,.006,.071,.045,.91],[-.141,.049,.068,.079,.81],[-.127,.076,.043,.105,1.019],
       [-.099,.091,.025,.116,.97],[-.071,.104,.012,.129,.975],[-.043,.108,.009,.132,.986],
       [-.016,.117,.008,.134,1.108],[.003,.119,.004,.127,.85],[.014,.119,.005,.128,.745],
       [.031,.116,.007,.142,1.098],[.052,.115,.004,.143,1.07],[.081,.114,-.001,.14,1.041],
       [.106,.102,-.012,.127,.994],[.127,.083,-.015,.106,.976],[.145,.047,-.018,.069,.968],
       [.153,.012,-.016,.014,.983],[.154,.001,-.017,.001,1.019]]
     G(d?0:.051,d?2.224:2.267,d?.029:.018,d?-.236:.101,()=>{
       grid(fine?32:18,sections.length-1,(u,v,j)=>{
         const [y,w,z,b,f]=sections[j],a=tau*u,x=w*sin(a),eye=exp(-(((abs(x)-.051)/.033)**2))
         const cheek=.009*eye*exp(-(((y+.023)/.023)**2))
         const socket=eye*exp(-(((y-.009)/.014)**2))
         const age=d?.0038*sin(y*421)*exp(-(((y-.077)/.021)**2)):0
         return [x*(d?1.077:.988),y+(d?.003:.008)*cos(a),z+b*cos(a)+(cheek+age-.012*socket)*max(0,cos(a)),f-.332*socket]
       },skin)
       // Nasal bridge, philtrum and the closed mouth.
       levels([[-.061,0,.147,.015,.009],[-.052,0,.151,.024,.019],
         [-.039,0,.164,.018,.024],[-.029,0,.153,.015,.027],
         [.012,0,.141,.013,.019],[.041,0,.138,.016,.013]],skin,11)
       for(const s of sides){
         oval(.018*s,-.049,.149,.013,.009,.017,skin)
         oval(s*.022,-.054,.159,.008,.004,.007,shade,7)
         oval(s*.122,-.008,-.003,.02,.036,.019,skin)
         oval(s*.136,-.003,.004,.007,.023,.012,leather,7)
         tube([[s*.119,.024,.001],[s*.134,.021,.012],[s*.138,.001,.018],[s*.125,-.026,.008]],skin,.006)
         const U=s*.049
         oval(U,.011,.124,.031,.008,.009,shade,10)
         oval(U,.011,.129,.015,.004,.006,coat,9)
         tube([[.016*s,.034,.138],[.041*s,.042,.146],[.062*s,.041,.134],[.084*s,.031,.105,.004]],d?coat:hair,.009)
         tube([[.021*s,.004,.13],[.044*s,.001,.128],[.068*s,.003,.121],[.085*s,.014,.102,.002]],skin,.004)
         if(fine){
           tube([[.025*s,-.047,.155],[.038*s,-.061,.141],[.051*s,-.081,.129],[.044*s,-.098,.127,.001]],cloth,.0023)
           tube([[.017*s,.035,.137],[.024*s,.011,.137],[.016*s,-.022,.154]],skin,.0062)
           tube([[s*.004,-.077,.144],[s*.017,-.076,.143],[s*.038,-.082,.133]],skin,.0045)
         }
       }
       tube([[-.042,-.085,.131,.002],[-.031,-.083,.139],[0,-.086,.146],[.031,-.083,.139],[.042,-.084,.131,.002]],shade,.0034,7)
       oval(0,-.093,.14,.033,.006,.008,skin)
       oval(0,-.129,.122,.044,.022,.027,skin)
       // Follow the sculpted cranium even at the temples.
       grid(fine?36:18,9,(u,v)=>{
         const a=u*tau,hairline=.014+(d?.109:.063)*max(cos(a),0)-.064*max(-cos(a),0)+.008*sin(a*3+.33)
         const h=hairline+v*(.154-hairline)
         let j=1
         while(j<sections.length-1&&sections[j][0]<h)j++
         const p=sections[j-1],q=sections[j],f=(h-p[0])/(q[0]-p[0])
         const mix=n=>p[n]+(q[n]-p[n])*f
         const lock=cos(17*a+v*5.3),drape=(.011+.0023*lock)*(1-v**5)
         const w=mix(1)*(d?1.077:.988)+drape,b=mix(3)+drape
         return [w*sin(a),h+(d?.003:.008)*cos(a)*(1-v*v)+(.009+.003*lock)*v,
           mix(2)+b*cos(a),1+.145*lock]
       },d?cloth:hair)
     })
   }
   function shoes(s,x,z,boot){
     G(x,0,z,s*(boot?.27:.181),()=>{
       levels([[.003,0,.081,.091,.199],[.023,0,.081,.092,.2],[.04,0,.079,.089,.196,.91],
         [.066,0,.074,.089,.189],[.083,0,.061,.087,.166],[.109,0,.029,.085,.138],
         [.142,0,-.003,.08,.089],[.179,0,-.008,.075,.081]],leather,17)
       levels([[.035,0,.075,.091,.204,.85],[.049,0,.075,.092,.206]],coat,17)
       if(fine){
         tube([[-.082,.054,.146],[-.063,.078,.16],[0,.091,.17],[.063,.078,.16],[.082,.054,.146]],hair,.004)
         for(let j=0;j<4;j++){
           const y=.106+j*.016,z=.159-j*.024
           tube([[-.049,y-.007,z-.031],[0,y,z],[.049,y-.008,z-.031]],coat,.003)
         }
       }
     })
   }
   function legs(){
     for(let s of sides){
       if(duffy){
         const x=s<0?-.269:.112,z=s<0?.091:-.039
         shoes(s,x,z,true)
         levels([[.084,x,z,.077,.092],[.142,x,z,.075,.084],[.161,x,z,.082,.085],
           [.184,x,z,.076,.088],[.253,x-.016*s,z,.083,.095],[.361,x-.025*s,z-.008,.09,.096],
           [.463,x-.035*s,z-.016,.102,.112],[.524,x-.041*s,z-.007,.096,.097],
           [.553,x-.046*s,z,.093,.104],[.599,x-.047*s,z,.112,.111],[.684,x-.041*s,z,.119,.125]],coat,16,.003)
         // The puttees form a continuous helical strip up the lower leg.
         const count=fine?79:41
         grid(count,3,(u,v)=>{
           const a=tau*(6.13*u+.062*s),y=.128+u*.391+v*.063
           const r=.082+.013*sin(4*u)-.009*cos(5*u)+(v<.5?.001:.005)
           return [x-.047*s*u+sin(a)*r,y,z-.015*sin(u*3)+cos(a)*(r+.011),v<.12?.698:1]
         },cloth,false)
         levels([[.564,x-.043*s,z,.091,.11],[.594,x-.045*s,z,.104,.117],
           [.673,x-.046*s,z+.017,.107,.129],[.693,x-.054*s,z+.013,.122,.141],
           [.742,x-.064*s,z+.006,.124,.143],[.766,x-.068*s,z+.002,.12,.112],
           [.814,s*.127,z,.131,.139],[1.16,s*.135,0,.149,.163]],cloth,18,.009,s)
       }else{
         const x=s<0?-.372:.215,z=s<0?.112:0
         shoes(s,x,z,false)
         const knee=s<0?-.241:.219,kz=s<0?.116:.036
         levels([[.093,x,z-.033,.099,.122],[.138,x,z-.018,.106,.126],
           [.165,x,z-.008,.122,.125],[.188,x-.007*s,z,.097,.116,.832],
           [.227,x-.012*s,z,.113,.126],[.257,x-.016*s,z,.093,.112],
           [.32,(x*3+knee)*.25,z,.101,.124],[.506,knee*.779+.221*x,kz-.033,.105,.133],
           [.615,knee,kz,.111,.126],[.653,knee,kz+.004,.112,.139],
           [.712,knee,kz,.121,.147],[.756,knee+.009,kz-.018,.125,.142,.883],
           [.883,.5*(knee+s*.174),kz-.042,.141,.161],[1.072,.153*s+.026,-.009,.146,.172],
           [1.223,.139*s+.053,-.007,.158,.187],[1.408,.123*s+.069,-.022,.137,.139]],coat,18,.011,s*.773)
         tube([[x,.207,z+.093],[knee,.619,kz+.13],[knee,.714,kz+.142],[s*.16+.018,1.163,.167,.002]],cloth,.006)
       }
     }
   }
   function torso(){
     const d=duffy
     const waist=d?1.431:1.417
     const upper=[
       [1.168,d?0:.044,-.009,.274,.198],[1.374,d?0:.05,-.01,.218,.168],
       [1.444,d?0:.052,-.009,.234,.179],[1.562,d?0:.061,-.011,.252,.196],
       [1.777,d?0:.071,.008,.288,.192],[1.852,d?0:.072,.009,.293,.183],
       [1.927,d?0:.073,0,.287,.174],[1.963,d?0:.069,-.006,.215,.14],
       [1.986,d?0:.061,-.002,.118,.112]]
     levels(upper,coat,24,.007)
     const skirt=d?
       [[.658,0,-.028,.393,.318],[.686,0,-.024,.393,.318],[.743,0,-.024,.372,.283],
        [.897,0,-.016,.344,.277],[1.091,0,-.023,.305,.221],[1.209,0,-.015,.281,.209],
        [1.376,0,-.006,.238,.19],[1.442,0,-.005,.238,.188]]:
       [[1.056,.017,-.026,.333,.242],[1.11,.023,-.021,.319,.235],
        [1.19,.031,-.017,.293,.212],[1.398,.053,-.012,.231,.17],
        [1.494,.059,-.014,.248,.18],[1.602,.063,-.006,.271,.193],
        [1.816,.071,.001,.307,.201],[1.893,.071,.011,.311,.182],[1.971,.064,0,.23,.153]]
     grid(fine?38:21,skirt.length-1,(u,v,j)=>{
       const [y,x,z,w,h]=skirt[j],open=d?.11+.627*(1-v)**2:.069+.41*(1-v)**3+.253*v**3
       const a=open+(tau-2*open)*u+(d?.261*(1-v):0)
       const f=(d?.023:.011)*(.6*sin(11*a+3*v)+sin(7*a+v*1.5))*(1-v*.67)
       const hem=(d?.036:.017)*sin(4*a-.7)*(1-v)
       return [x+(w+f)*sin(a),y+hem,z+(h+f)*cos(a),.984+6.073*f]
     },coat,false)
     if(d){
       // One side of the service coat falls across the other and fans open
       // to expose the knee. The flaps have their own cut and hem.
       grid(16,8,(u,v)=>{
         const q=(1-v),x=(u-.5)*(.465+.146*q)+.033-q*q*.119
         const f=.013*cos(21*u+4*v)
         return [x,.642+v*.774+.086*q*u,.208-.62*x*x+.077*q+f,.985+6*f]
       },cloth,false)
       tube([[.219,.731,.225],[.214,.851,.242],[.178,.983,.245],[.138,1.113,.233],[.108,1.319,.212]],leather,.009)
       box(.017,1.647,.186,.028,.374,.026,cloth,0,.029,.107)
       levels([[waist-.062,0,0,.257,.214],[waist-.049,0,0,.254,.214],
        [waist+.049,0,-.001,.248,.209],[waist+.057,0,-.001,.252,.211]],leather,21)
       box(.001,waist,.208,.113,.096,.029,rub)
       box(.001,waist,.224,.088,.073,.012,shade)
       box(.014,waist,.23,.018,.073,.015,rub)
       for(let s of sides){
         box(s*.204,1.955,.003,.192,.028,.098,leather,0,0,-s*.193)
         oval(s*.152,1.984,.008,.016,.009,.016,rub,7)
         box(s*.141,waist,.181,.023,.137,.032,hair,s*.499)
         for(const j of [.254,.425])oval(.093*s,1.281+j,.212,.023,.023,.014,rub,8)
       }
       tube([[-.202,1.953,.094],[-.124,1.871,.167],[.041,1.724,.209],
         [.159,1.575,.162],[.222,1.462,.087]],hair,.024,8)
       grid(4,8,(u,v)=>{
         const x=.201-.403*v,y=1.47+.487*v
         const z=.091+.165*sin((v*.977+.036)*pi)
         return [x+.073*(u-.5),y+.068*(u-.5),z-.07*(u-.5)*x+.007*sin(u*pi),.88+.114*sin(u*pi)]
       },leather,false)
     }else{
       // Vest, watch chain and folded tie.
       levels([[1.311,.067,.067,.128,.118],[1.377,.06,.081,.144,.116],
        [1.561,.056,.099,.143,.115],[1.819,.067,.057,.169,.15],
        [1.981,.063,.034,.111,.079]],cloth,15)
       tube([[.06,1.916,.144,.039],[.06,1.849,.192,.026],[.051,1.738,.218,.039],
         [.058,1.612,.221,.044],[.059,1.552,.204,.007]],leather)
       for(let j=0;j<4;j++)oval(.084,1.351+.069*j,.207,.011,.014,.01,leather,7)
       tube([[-.088,1.585,.18],[-.051,1.481,.203],[-.003,1.447,.214],
         [.087,1.449,.229],[.135,1.486,.22],[.191,1.578,.183]],rub,.0045)
       box(.205,1.731,.183,.114,.025,.035,cloth,.39,0,.21)
       for(let s of sides)box(.047+.229*s,1.282,.086,.111,.054,.027,coat,s*.899,0,s*.083)
     }
     // Collar and a turned lapel on each side.
     for(let s of sides){
       const values=d?
        [[1.568,.003,.036,.216],[1.746,.074,.149,.225],[1.832,.128,.184,.188],
        [1.862,.141,.095,.169],[1.928,.141,.173,.112],[1.991,.116,.056,.086]]:
        [[1.508,.049,.017,.216],[1.745,.096,.092,.215],[1.868,.123,.121,.173],
        [1.875,.116,.065,.182],[1.922,.129,.142,.137],[1.988,.094,.059,.103]]
       grid(5,values.length-1,(u,v,j)=>{
         const [y,a,w,z]=values[j],t=s>0?u:1-u
         return [(d?0:.062)+s*(a+(t-.5)*w),y+.028*(.5-t),z+.022*sin(pi*t)+.043*(1-t),.932+.182*sin(pi*t)]
       },cloth,false)
       tube(values.map(([y,a,w,z])=>[(d?0:.062)+s*(a+w*.5),y-.014,z]),coat,.008)
     }
     const x=d?0:.058
     levels([[1.907,x,0,.118,.122],[2.026,x,.011,.092,.091],[2.178,x,.024,.094,.098]],skin,14)
     levels([[1.947,x,.009,.128,.104],[2.014,x,.012,.114,.103],[d?2.042:2.088,x,.012,.104,.106]],leather,14)
     if(d)box(0,2.016,.119,.053,.045,.016,rub)
     else for(let s of sides)box(x+.058*s,2.009,.115,.073,.116,.022,cloth,.146*s,.137,s*.413)
   }
   function clasp(x,y,z,a){
     G(x,y,z,a,()=>{
       oval(0,0,0,.077,.054,.052,skin)
       for(let j=0;j<4;j++){
         const x=(j-1.5)*.029,y=.009*cos(j-.72)
         tube([[x-.021,y+.031,-.021,.014],[x-.016,y+.047,.028,.017],
           [x,y+.028,.069,.016],[x+.019,y-.006,.074,.014],[x+.022,y-.043,.053,.013],
           [x+.008,y-.054,.041,.009]],skin,.013,7)
         if(fine)oval(x+.018,y-.028,.071,.008,.012,.004,rub,6)
       }
       tube([[-.051,.008,-.025,.029],[-.077,.021,.014,.023],[-.058,.047,.049,.018],[-.021,.052,.053,.012]],skin,.018,8)
     })
   }
   function arms(){
     const d=duffy
     for(let s of sides){
       const right=s<0
       // Sleeves tighten above and below the elbow. Interrupt the outer
       // line with three asymmetrical fabric folds, then close with a cuff.
       const rows=d?[
         [s*.176,1.938,.006,.076],[s*.245,1.881,.008,.112],
         [s*.292,1.719,.007,.103],[s*.305,1.611,.043,.089],
         [s*.311,1.564,.048,.105],[s*.304,1.531,.067,.08],
         [s*.307,1.493,.091,.107],[s*.292,1.421,.125,.087],
         [s*.259,1.36,.209,.082],[s*.224,right?1.316:1.241,.248,.084],
         [s*.207,right?1.32:1.225,.27,.092]]:
        right?[[-.148,1.924,.011,.074],[-.22,1.873,.018,.113],[-.271,1.731,-.036,.096],
          [-.296,1.626,-.026,.087],[-.308,1.591,-.013,.106],[-.308,1.559,.016,.079],
          [-.315,1.527,.029,.098],[-.338,1.456,.141,.091],[-.368,1.43,.219,.081],
          [-.369,1.412,.247,.097]]:[[.264,1.919,.024,.066],[.344,1.86,.008,.112],
          [.394,1.694,-.014,.092],[.428,1.587,-.022,.081],[.437,1.551,-.015,.094],
          [.439,1.519,-.011,.085],[.439,1.482,-.023,.103],[.416,1.381,-.013,.085],
          [.423,1.203,.022,.079],[.427,1.128,.023,.082],[.428,1.095,.022,.091]]
       tube(rows,coat,.083,14)
       const A=rows.at(-2),E=rows.at(-1)
       tube([[...A.slice(0,3),A[3]+.004],[...E.slice(0,3),E[3]+.005],
         [E[0]+(E[0]-A[0])*.1,E[1]+(E[1]-A[1])*.1,E[2]+(E[2]-A[2])*.1,E[3]*.538]],cloth,.087,14)
       if(d){
         const h=right?1.299:1.191
         tube([[s*.2,h+.046,.253,.066],[s*.163,h+.01,.297,.053],[s*.13,h,.313,.029]],skin,.054)
         clasp(s*.099,h,.315,s*.232)
       }else if(right){
         oval(-.367,1.408,.276,.064,.054,.051,skin)
         clasp(-.377,1.407,.305,-.237)
         tube([[-.411,.018,.362],[-.373,1.396,.368],[-.374,1.473,.369]],rub,.015,9)
         tube([[-.374,1.492,.368],[-.373,1.446,.368]],leather,.027,9)
       }else{
         levels([[.939,.431,.026,.048,.04],[1.022,.428,.016,.06,.048],[1.111,.429,.016,.054,.056]],skin)
         for(let j=0;j<4;j++){
           const q=-.024+j*.028
           tube([[.44,1.017,q],[.459,.951,q],[.444,.913,q+.007],[.407,.922,q+.005]],skin,.015,6)
         }
         tube([[.397,1.042,.047],[.384,.998,.071],[.382,.95,.066]],skin,.022,7)
         // The hat hangs from Cohan's left hand.
         G(.399,.762,-.024,.078,()=>{
           tube([[-.026,0,0,.194,.237],[.002,0,0,.199,.239]],coat,.197,22)
           tube([[.008,0,0,.132,.17],[.114,0,0,.127,.161],[.155,0,0,.115,.135],
             [.183,0,0,.078,.096],[.189,0,0,.001,.001]],hair,.143,21)
           tube([[.019,0,0,.138,.173],[.058,0,0,.136,.173]],leather,.14,21)
           oval(-.018,0,0,.008,.195,.235,coat,14)
         })
       }
     }
     if(d){
       box(-.002,1.244,.293,.261,.144,.127,hair,-.041,.12,.127)
       box(0,1.244,.334,.257,.109,.065,rub,-.041,.12,.127)
       box(.004,1.238,.365,.269,.129,.023,leather,-.041,.12,.127)
       // Rolled brim and shallow dome of a service helmet at his left boot.
       levels([[.017,.366,-.019,.168,.181],[.043,.364,-.014,.172,.185],
         [.052,.362,-.015,.132,.139],[.082,.362,-.02,.124,.126],
         [.136,.361,-.018,.106,.111],[.16,.36,-.019,.071,.077],
         [.169,.36,-.019,.004,.004]],coat,22)
       tube([[.218,.039,.047],[.25,.064,.147],[.331,.061,.173],[.416,.054,.139]],hair,.011)
     }
   }
   G(x,.047,z,.12,()=>{
     plinth()
     G(0,duffy?1.852:1.659,duffy?.265:0,0,()=>{
       if(lod){
         const d=duffy
         for(let s of sides)tube([[.161*s,1.184,0,.128],[.208*s,.639,.031,.098],[.214*s,.043,.018,.088]],coat,.109,7)
         levels([[d?.667:1.072,0,0,.323,.201],[1.457,0,0,.212,.171],[1.865,0,0,.353,.201],[1.991,0,.021,.086,.082]],cloth,10)
         oval(0,2.193,0,.121,.223,.128,skin)
         return
       }
       phases(k,legs,torso,portrait,arms)
     })
   })
 }
 // The tall beverage and phone signs keep their own cells. Narrow
 // labels occupy the bottom quarter of the same sheet. No texture changes
 // are needed when a tile extends or neighboring displays switch artwork.
 const lightNames=[
   ['OLIVE  GARDEN','#12231e','#25fb58'],['RENAISSANCE','#10131b','#ffffff'],
   ['R','#10131b','#ffffff'],['L I D S','#181b22','#f7f7fa'],
   ['Van  Leeuwen','#fde59d','#351e1e'],['NY  BAKERY  &  DESSERTS','#151b24','#ffb89d'],
   ['SARDINHA   PORTUGUESA','#a6291c','#ffef94'],['TIMES  SQUARE','#15181e','#ffffff'],
   ['2   TIMES   SQUARE','#141923','#f7f2d6'],['BROADWAY','#0f1627','#eec88d'],
   ['P A L A C E','#482620','#ffe69a'],['T H E A T R E','#482620','#fffbd5'],
   ['THE   TIMES   SQUARE','#191b21','#f8f1e1'],['E D I T I O N','#1c1818','#f9f5ec'],
   ['T S X','#111318','#f5efe8'],['THE   PALACE   THEATRE','#251a1a','#ffe9af'],
   ['B R O A D W A Y','#1f1616','#ffe3ac'],['1568   BROADWAY','#151620','#f4f0dd'],
   ['47   STREET','#173522','#f7fafb'],['P A R A D I S E   C L U B','#121118','#ff6259'],
   ['HOTEL   ENTRY','#16191d','#fffbe7'],['HERSHEY’S    STORE','#c41823','#fffef9'],
   ['CHOCOLATE   WORLD','#4a221a','#ffead0'],['C A F É','#312417','#fff3ed'],
   ['M A R Q U I S','#15151a','#fffae9'],['BROADWAY  •  TICKETS','#1d1825','#ffdb6b'],
   ['SEVENTH    AVENUE','#181622','#f1defd'],['COFFEE   &   PASTRIES','#221619','#f1ce82'],
   ['47','#0d151d','#fdfbf5'],['SEATS  •  BOX OFFICE','#58261d','#fff4cf'],
   ['C I T Y    V I E W','#182f42','#fffae2'],['1 5 6 0','#14191e','#fdf5df']]
 // Commit the CPU painter's queued commands at the end of each panel
 // pass. Otherwise the first GPU upload can rasterize both portraits,
 // including the gradients, droplets and lettering, in a single frame.
 function billboard(k,start,parts,finish,draw){
   let c,flush=false
   function sheet(){
     const t=k.tex(1024,1024,g=>{c=g})
     start(t,c)
     flush=k.isStaging?.()&&'getContextAttributes' in c&&c.getContextAttributes()?.willReadFrequently
   }
   // Keep translucent layers which depend on one another in a single
   // raster pass. Flushing them separately can introduce rounding changes.
   const steps=[]
   function raster(){if(flush)c.getImageData(0,0,1,1)}
   for(const layer of parts)steps.push(...[layer].flat(),raster)
   phases(k,sheet,...steps,finish,draw)
 }
 function prepareNorth(k,draw){
   if(k.shared.duffyNorth||typeof document==='undefined')return draw()
   let c,map,privateArt=true
   k.onStageCancel?.(()=>{if(privateArt)map?.dispose()})
   const r=k.rng(97417),PI=Math.PI
   function rect(x,y,w,h,ink){c.fillStyle=ink;c.fillRect(x,y,w,h)}
   function disc(x,y,w,h,ink,a=0){
     c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
   }
   function strip(x,y,X,Y,w,ink){
     c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   }
   function title(s,x,y,w,h,ink,font='Arial',weight='bold'){
     c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle'
     c.font=weight+' '+h+'px '+font
     c.scale(w/Math.max(1,c.measureText(s).width),1)
     c.fillStyle=ink;c.fillText(s,0,1);c.restore()
   }
   function gradient(x,y,X,Y,...inks){
     const g=c.createLinearGradient(x,y,X,Y)
     inks.forEach((a,i)=>g.addColorStop(i/(inks.length-1),a));return g
   }
   function halo(x,y,r,...inks){
     const g=c.createRadialGradient(x,y,.03,x,y,r)
     inks.forEach((a,i)=>g.addColorStop(i/(inks.length-1),a));return g
   }
   function clip(x,y,w,h,fn){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn();c.restore()
   }
   function fizz(){
     clip(0,0,512,768,()=>{
       rect(0,0,512,768,gradient(0,0,488,774,'#7d010d','#ff1015','#e70609','#f51c06','#9a0010'))
       disc(221,414,438,438,halo(221,414,438,'#ff9b44','#ff2404ba','#b1050600'))
       for(let i=0;i<263;i++){
         const x=r()*512,y=r()*768,R=.685+r()**4*12
         disc(x,y,R,R,halo(x-.23*R,y-.4*R,R*1.5,'#ffffffea','#f7a57b3a','#fffae39c'))
       }
       for(let j=0;j<6;j++){
         c.strokeStyle=j===5?'#fff7deef':'#ffeecc75';c.lineWidth=j===5?14:1.44
         c.beginPath();c.moveTo(-8,437+j*12)
         c.bezierCurveTo(169,354+j*11,280,582+j*7,540,276+j*10);c.stroke()
       }
       title('Coca-Cola',257,48,363,73,'#ffffff','Georgia','bold italic')
       rect(20,100,472,1,'#ffab8055')
     })
   }
   function bottleShape(){
         c.beginPath();c.moveTo(-33,-248)
         c.bezierCurveTo(-36,-172,-52,-151,-89,-104)
         c.bezierCurveTo(-117,-69,-104,-31,-88,45)
         c.bezierCurveTo(-82,84,-102,151,-95,217)
         c.bezierCurveTo(-91,250,92,256,97,215)
         c.bezierCurveTo(103,154,76,91,86,47)
         c.bezierCurveTo(101,-17,120,-75,84,-115)
         c.bezierCurveTo(51,-153,35,-186,33,-248)
         c.closePath()
   }
   function bottle(){
     clip(0,0,512,768,()=>{
       c.translate(259,413);c.rotate(.233)
       const glass=gradient(-103,0,104,0,'#bbdece','#692c25','#ffedb5','#a54922','#f78241','#b6753c','#ca3019','#0b261f','#d9fffc')
       const cola=gradient(-99,0,102,0,'#7d320d','#1f0d0b','#2a0c08','#500f01','#210e0a','#0f0b0c','#751304')
       bottleShape();c.fillStyle=glass;c.fill();c.clip()
       rect(-111,-210,222,436,cola)
       for(let j=-4;j<=4;j++){
         const p=j*21
         c.strokeStyle=j%2?'#d67a4299':'#f2d6ac57';c.lineWidth=3
         c.beginPath();c.moveTo(p,228);c.bezierCurveTo(p*1.3,121,p*.717,128,p,51);c.stroke()
       }
       for(let i=0;i<89;i++){
         const x=r()*199-98,y=r()*440-192,s=.35+r()**3*4
         disc(x,y,s,s,'#ac470490');disc(x,y-s*.25,s*.44,s*.23,'#ffc6b09d')
       }
       rect(-115,-60,230,105,gradient(-106,0,102,0,'#630414','#ec000d','#ff2919','#ee1327','#920012'))
       for(let y of [-60,40])disc(0,y,116,9,gradient(-87,0,85,0,'#b50610','#f93210','#b4050f'))
       title('Coca-Cola',-5,-10,163,37,'#fffdf3','Georgia','bold italic')
       title('O R I G I N A L',-1,19,76,10,'#ffeede')
       for(let s of [-1,1]){
         c.strokeStyle=s<0?'#fff5cfbf':'#ff6f4973';c.lineWidth=s<0?7:5;c.beginPath()
         c.moveTo(s*27,-236);c.bezierCurveTo(s*21,-146,s*112,-119,s*88,-42);c.stroke()
         strip(s*78,6,s*79,161,4,'#fff6b764')
       }
     })
   }
   function condensation(final){
     clip(0,0,512,768,()=>{
       c.translate(259,413);c.rotate(.233)
       bottleShape();c.save();c.clip()
       for(let j=0;j<(final?123:122);j++){
         const x=r()*196-98,y=r()*394-185,s=.418+r()**3*4.9
         disc(x,y,s,s*1.16,'#44121683')
         disc(x-.331*s,y-.411*s,s*.72,s*.55,'#fffefcb9',-.473)
       }
       c.restore()
       if(!final)return
       bottleShape();c.strokeStyle='#eaeacbbf';c.lineWidth=3;c.stroke()
       rect(-39,-253,78,16,'#aa1213')
       for(let j=0;j<16;j++)rect(-37+4.561*j,-251,2.4,11,j%2?'#810012':'#eb6951')
       disc(0,-253,39,6,'#ec3024')
     })
   }
   function bottleCopy(){
     clip(0,0,512,768,()=>{
       for(let i=0;i<69;i++){
         const x=r()*512,y=289+r()*350,R=.96+r()**4*8
         if(Math.abs(x-256)<70)continue
         disc(x,y,R,R,'#fff6df55');disc(x-R*.4,y-R*.3,R*.61,R*.38,'#fffdd7d8',-.563)
       }
       title('T A S T E   T H E   C I T Y',256,707,353,23,'#fffbda')
     })
   }
   function phone(){
     clip(512,0,512,768,()=>{
       rect(0,0,512,768,gradient(107,11,418,768,'#060716','#142136','#10253e','#571f40'))
       disc(78,529,372,372,halo(78,529,372,'#9adeff','#005cef99','#17173800'))
       for(let j=0;j<112;j++){
         const x=r()*521,y=r()*768,R=.432+r()*1.338
         disc(x,y,R,R,'#ffffff9b')
       }
       title('SAMSUNG',256,65,174,23,'#eaeef7')
       title('Galaxy',256,133,294,76,'#ffffff')
       title('A    C L O S E R    L O O K',256,199,224,16,'#abc4ed')
       c.save();c.translate(59,313);c.rotate(-.221)
       const round=(x,y,w,h,r,ink)=>{
         c.fillStyle=ink;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
       }
       round(0,0,362,681,39,gradient(-6,0,388,27,'#73889d','#a5bfc3','#d5e5ff','#5e6a83','#fffcff'))
       round(4,6,364,681,39,gradient(0,7,351,400,'#292f39','#ebedfd','#7c849d','#566579','#86a7b6','#c5bdd3'))
       round(11,12,355,671,37,gradient(2,8,374,511,'#bfc3d1','#aeb1b8','#f4f2ed','#c0cad5','#4a5267'))
       round(-1,132,6,98,3,'#b0bfd0');round(-1,269,6,49,3,'#4c5b6f')
       const trim=gradient(0,-48,21,49,'#dfe9f0','#4f586b','#fffefa','#18233b','#dce0f3')
       function lens(x,y,d){
         c.save();c.translate(x,y);c.scale(d,d)
         disc(4,13,52,57,halo(6,12,54,'#11151a','#17375e66','#1b1a2100'))
         disc(2,5,47,48,'#272e3d')
         disc(0,0,48,48,trim)
         disc(0,0,43,43,'#0d0f16')
         disc(0,1,38,38,gradient(-32,-37,26,14,'#7a91ac','#232632','#0f0e15','#22232a'))
         disc(0,0,29,29,'#050609')
         disc(0,0,24,24,halo(11,12,36,'#063893','#141432','#090f21','#628ac0'))
         disc(0,0,14,14,'#030410')
         disc(-9,-15,12,4,'#77bdff9c',-.487)
         disc(-9,-15,2,2,'#eddfff')
         disc(13,8,3,4,'#157bab')
         c.restore()
       }
       for(let i=0;i<3;i++)lens(84,79+i*111,1)
       lens(175,79,.582);lens(175,223,.639)
       disc(175,149,17,17,halo(165,138,29,'#fffcf1','#fffadc','#9d866d'))
       c.restore()
     })
   }
   function words(start,end){
     for(let i=start;i<end;i++){
       const [s,bg,fg]=lightNames[i],x=i%4*256,y=768+Math.floor(i/4)*32
       rect(x,y,256,32,bg)
       const family=[0,1,2,5,10,11,17,21,22,23].includes(i)?'Georgia':'Arial'
       title(s,x+128.89,y+16,238,27,'#0b1015',family)
       title(s,x+128,y+15,238,27,fg,family)
     }
   }
   function finish(){
     privateArt=false
     if(k.shared.duffyNorth){map.dispose();return}
     map.needsUpdate=true;map.anisotropy=4;map.name='Times Square | paired portrait displays and fascia'
     const T=k.T
     const mat=k.shared.duffyNorth=new T.ShaderMaterial({
       fog:true,vertexColors:true,
       uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),art:{value:map},time:{value:0}},
       vertexShader:`
         #include <common>
         #include <fog_pars_vertex>
         #include <logdepthbuf_pars_vertex>
         uniform float time;
         varying vec2 st;
         varying float exposure;
         void main(){
           st=uv;
           vec3 pos=position;
           exposure=1.;
           if(color.z<1.5){
             // A tile moves as a unit, including its side returns. Its
             // rear edge remains seated against the black backplane.
             vec2 xy=(color.xy-.5)*vec2(.625,1.);
             float beat=time*.39;
             float arc=sin(xy.y*16.-xy.x*4.+beat*3.);
             float ring=sin(length(xy-vec2(.21*sin(beat),.086))*24.-beat*3.55);
             float wave=mix(arc,ring,smoothstep(-.67,.88,sin(beat*.7)));
             float spread=.103+1.414*pow(max(0.,.5+.5*wave),2.2)*(.67+.33*cos(beat*.9));
             pos+=vec3(.05972005,0.,.99821517)*spread*step(.5,color.z);
             exposure=color.z>.88?1.04+.09*wave:.22+.36*color.z;
           }
           vec4 mvPosition=modelViewMatrix*vec4(pos,1.);
           gl_Position=projectionMatrix*mvPosition;
           #include <logdepthbuf_vertex>
           #include <fog_vertex>
         }`,
       fragmentShader:`
         #include <common>
         #include <fog_pars_fragment>
         #include <logdepthbuf_pars_fragment>
         uniform sampler2D art;
         uniform float time;
         varying vec2 st;
         varying float exposure;
         void main(){
           #include <logdepthbuf_fragment>
           vec3 ink=texture2D(art,st).rgb;
           if(st.y>.251){
             vec2 pixels=st*1024.;
             float detail=1.-smoothstep(.34,1.02,length(fwidth(pixels)));
             vec2 part=fract(pixels);
             float luma=smoothstep(.04,.21,min(part.x,part.y));
             float glint=abs(fract(st.x*.633+st.y*.397-time*.079)-.5);
             ink*=1.24+.19*exp(-glint*31.)-.202*detail*(1.-luma);
           }
           gl_FragColor=vec4(ink*exposure+vec3(.005,.006,.007),1.);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
           #include <fog_fragment>
         }`
     })
     mat.uniforms.time=k.time||{value:0}
     mat.name='Times Square | kinetic LEDs';mat.userData.noShadow=true
     k.prepare?.queueTexture?.(map)
   }
   billboard(k,(t,g)=>{map=t;c=g},[fizz,[bottle,
     function drops(){condensation(false)},function highlights(){condensation(true)},bottleCopy,phone],
     ...Array.from({length:8},(_,i)=>function fascia(){words(4*i,4*i+4)})],finish,draw)
 }
 function northArt(k){
   const T=k.T,g=new T.PlaneGeometry(),mtx=new T.Matrix4()
   g.setAttribute('color',new T.Float32BufferAttribute([0,0,2,0,0,2,0,0,2,0,0,2],3))
   function sign(id,x,y,z,w,h,roll=0,v=0,V=1){
     if(w<=.003||h<=.003)return
     if(!k.shared.duffyNorth){k.plane(x,y,z,w,h,obsidian);return}
     const [X,Y,W,H]=id<0?[id===-2?512:0,0,512,768]:[id%4*256,768+Math.floor(id/4)*32,256,32]
     const a=g.attributes.uv
     for(let i=0;i<4;i++)a.setXY(i,(X+(i%2?W-2.37:2.37))/1024,1-(Y+2.37+(i<2?v:V)*(H-4.74))/1024)
     mtx.makeRotationZ(roll).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
     k.add(g,k.shared.duffyNorth,mtx)
   }
   return sign
 }
 // Guinness lists 1,715 moving squares, 245 static, and a 240.23 m²
 // visual surface. At 350 mm pitch that is precisely 35 × 56 cells.
 // We keep seven rows fixed at the top. Only the material moves.
 function kinetic(k,y,z,sign,lod){
   const mat=k.shared.duffyNorth,width=12.25,height=19.6
   if(lod||!mat){sign(-1,0,y,z,width,height);return}
   const T=k.T,N=k.eco?2:1
   sign(-1,0,y+height*.4375,z+.018,width,height*.125,0,0,.125)
   function strip(j0,j1){
     const xyz=[],uv=[],color=[],index=[]
     for(let j=j0;j<j1;j+=N)for(let i=0;i<35;i+=N){
       const J=Math.min(j1,j+N),I=Math.min(35,i+N)
       const X=(i+I)/70,Y=(j+J)/112,b=xyz.length/3
       for(let layer=0;layer<3;layer++)for(let c=0;c<4;c++){
         const x=c===0||c===3?i:I,Y0=c<2?j:J
         xyz.push((x-17.5)*.35+(x===i?.003:-.003),
           y+(Y0-28)*.35+(Y0===j?.003:-.003),z+(layer===2?-.191:.038))
         uv.push((2.37+x*507.26/35)/1024,1-(2.37+(56-Y0)*763.26/56)/1024)
         color.push(X,Y,layer===2?0:layer===1?.778:1)
       }
       index.push(b,b+1,b+2,b,b+2,b+3)
       for(let i=0;i<4;i++){
         const t=b+i+4,u=b+4+(i+1)%4
         index.push(t,t+4,u+4,t,u+4,u)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setAttribute('color',new T.Float32BufferAttribute(color,3))
     g.setIndex(index);g.computeVertexNormals()
     k.add(g,mat)
   }
   const rows=k.eco?16:8,parts=[]
   for(let j=0;j<49;j+=rows)parts.push(function ledCells(){strip(j,Math.min(j+rows,49))})
   phases(k,...parts)
 }
 // City polygons face outward as x increases in a storefront frame.
 // Keep each tier's edge intact and cap roofs with the measured outline.
 function slab(k,ring,lo,hi,side,cap,base=false){
   const T=k.T,P=[],U=[],I=[],pts=[]
   for(let i=0;i<ring.length;i++){
     const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length]
     const w=Math.hypot(X-x,Z-z),j=P.length/3
     pts.push(new T.Vector2(x,z))
     if(w<.01)continue
     P.push(x,lo,z,X,lo,Z,X,hi,Z,x,hi,z)
     U.push(0,0,w,0,w,hi-lo,0,hi-lo);I.push(j,j+1,j+2,j,j+2,j+3)
   }
   function emit(m){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setIndex(I.slice());g.computeVertexNormals();k.add(g,m)
     P.length=U.length=I.length=0
   }
   emit(side)
   const ids=T.ShapeUtils.triangulateShape(pts,[])
   for(let [x,z] of ring){P.push(x,hi,z);U.push(x,z)}
   for(let [a,b,c] of ids)I.push(c,b,a)
   emit(cap)
   if(base){
     for(let [x,z] of ring){P.push(x,lo,z);U.push(x,z)}
     for(let [a,b,c] of ids)I.push(a,b,c)
     emit(cap)
   }
 }
 function northKit(k,lod){
   const {B,R,face,screen,ink,m}=tools(k,lod),T=k.T,G=k.group,sign=northArt(k),near=!lod
   const glazing=k.finish('glass'),dark=0x111924,alum=0x6a737e,steel=0x384047,light=k.shared.duffyWarm??=new T.MeshBasicMaterial({color:0xffecc3,toneMapped:false})
   light.userData.noShadow=true;light.name='Broadway | downlights'
   const surface=new T.PlaneGeometry(),mx=new T.Matrix4()
   surface.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   const depth=near?window.CityShopDepth?.(k):null
   function pane(x,y,z,w,h,room=null){
     if(!room||!depth?.userData?.encode){k.plane(x,y,z,w,h,glazing);return}
     depth.userData.encode(surface,x,y-h*.5,y+h*.5,w,10,room)
     k.add(surface,depth,mx.makeScale(w,h,1).setPosition(x,y,z))
   }
   function door(x,z,w,h,room,frame=steel){
     B(x,h*.5,z-.052,w,h,.171,dark)
     pane(x,h*.5+.087,z+.051,w-.171,h-.322,room)
     for(let s of [-1,1]){
       B(x+s*(w*.5-.046),h*.5,z+.077,.081,h,.093,frame)
       if(near){
         const X=x+s*(w*.5-.176)
         B(X,1.182,z+.193,.039,.748,.038,silver)
         for(let y of [.82,1.546])B(X,y,z+.137,.081,.055,.121,silver)
       }
     }
     B(x,.128,z+.064,w-.039,.247,.15,frame)
     B(x,h-.063,z+.087,w-.045,.132,.096,frame)
     if(near)B(x,1.068,z+.091,w-.125,.041,.082,frame)
   }
   function shop(cx,w,h,id,j,doors=2,frame=dark){
     const W=w-.058,room={x:0,w:W,h:h-.782,seed:2302+id*43,j,entrySide:0}
     G(cx,0,0,0,()=>{
       B(0,h*.5-.306,.102,W,h+.749,.265,frame)
       const n=Math.max(1,Math.round((W-doors*1.132)/3.422)),wid=(W-doors*1.132)*.5/n
       const H=h-.917
       for(let s of [-1,1])for(let i=0;i<n;i++){
         const X=s*(W*.5-wid*(i+.5))
         pane(X,(H+.22)*.5,.253,wid-.062,H-.228,room)
         B(X+s*(wid*.5-.037),H*.5-.107,.281,.068,H+.285,.126,alum)
         B(X,.071,.282,wid,.328,.147,frame)
         if(near)B(X,H-.791,.311,wid-.062,.055,.122,silver)
       }
       for(let i=0;i<doors;i++){
         const x=(i+.5-doors*.5)*1.132,h=Math.min(3.036,H-.039)
         door(x,.309,1.118,h,room,alum)
         if(h+.093<H)pane(x,(H+h)*.5,.261,1.104,H-h-.059,room)
       }
       B(0,h-.458,.374,W+.044,.881,.453,frame)
       sign(id,0,h-.456,.631,Math.min(W-.174,8.427),.692)
       if(near){
         B(0,h-.907,.349,W+.018,.069,.589,alum)
         B(0,h-.946,.524,W-.174,.044,.076,light)
       }
     })
   }
   function fin(x,y,z,w,h,d,col=steel){
     B(x,y,z,w,h,d,col)
     if(!near)return
     const n=Math.floor(h/.197)
     for(let j=0;j<n;j++)B(x,y+h*((j+.5)/n-.5),z+d*.481,w-.082,.048,.082,alum)
   }
   return {B,G,R,T,m,face,screen,ink,sign,near,glazing,alum,dark,light,steel,pane,door,shop,fin}
 }
 // Renaissance New York. The entrance is square to the short south edge,
 // which differs from the neighborhood grid by about 0.17 degrees.
 function frontFrame(b){
   const ring=b.members['1024757'],[X,Z]=ring[8],[A,D]=ring[6]
   return {x:(X+A)*.5,z:(Z+D)*.5,a:Math.atan2(Z-D,A-X)}
 }
 function twoTimes(k,b,lod){
   const {x,z,a}=frontFrame(b),near=lod===0,far=lod===2
   const B=k.box,R=k.rod,G=k.group,S=[-1,1],PI=Math.PI
   const limestone=0x9c9a92,steel=0x41464d,smoke=0x262f36,frame=0x555d65,anthracite=0x10151a
   const core=[[-14.237,-51.623],[-10.783,-19.839],[-9.848,-19.921],[-8.874,-9.712],[6.129,-9.695],[6.106,-20.053],[7.184,-20.035],[7.195,-60.644],[-20.367,-60.649],[-20.358,-51.622]]
   const plaza=[[-14.254,-51.659],[-10.784,-19.837],[-9.837,-19.923],[-9.363,-14.723],[-5.785,0],[5.785,0],[5.792,-19.992],[7.169,-19.993],[7.183,-60.649],[-20.349,-60.649],[-20.352,-51.659]]
   G(x,0,z,a,()=>{
     slab(k,plaza,-.467,18.317,far?smoke:k.finish('charcoal'),steel)
     slab(k,core,18.301,73.626,far?limestone:0x787b79,frame,true)
     B(-3.647,74.486,-38.175,15.207,1.911,33.942,steel)
     B(-3.374,76.472,-43.334,11.534,2.352,15.736,frame)
     if(far){
       B(0,48.645,-8.382,13.484,60.493,3.157,smoke)
       B(0,29.815,-6.569,12.742,20.648,.376,0xaa1620)
       B(0,69.103,-6.451,17.121,19.895,.833,0x283751)
       for(const s of S)B(s*11.073,40.926,-15.782,10.542,29.336,1.427,0x334556,s*.802)
       return
     }
     const {face,glazing,pane,sign,shop,door,light,fin,screen,ink,alum}=northKit(k,lod)
     const rock=k.finish('granite'),chrome=0x94999d
     const edge=(ring,i,fn)=>face(...ring[i],...ring[(i+1)%ring.length],fn)
     function hotelWing(i){
       edge(core,i,w=>{
         const divisions=Math.max(2,Math.round(w/2.884)),span=w/divisions
         const sparse=i===8||w<3.5
         if(sparse){
           B(0,45.754,.067,w-.044,54.847,.225,steel)
           if(near)for(let j=0;j<18;j++)B(0,19.186+3.087*j,.201,w-.019,.07,.112,alum)
           return
         }
         k.plane(0,45.966,.096,w-.123,54.909,glazing)
         for(let j=0;j<17;j++){
           const y=18.66+j*3.212
           B(0,y+.1,.148,w-.046,.866,.162,smoke)
           B(0,y+.508,.243,w-.021,.142,.223,limestone)
           if(near)B(0,y-.318,.25,w-.049,.108,.181,alum)
         }
         for(let j=0;j<=divisions;j++){
           const x=(j/divisions-.5)*(w-.177)
           B(x,45.837,.343,j%4===0?.293:.124,55.089,.257,j%4===0?limestone:steel)
           if(j<divisions&&near){
             B(x+span*.49,45.791,.201,.052,54.531,.128,alum)
             for(let m=0;m<17;m++)if((m+j*3+i)%5===2)
               B(x+span*.72,19.362+m*3.212,.216,span*.399,.238,.113,steel)
           }
         }
         B(0,73.526,.295,w+.022,.278,.468,frame)
         B(0,73.746,.259,w+.122,.158,.545,chrome)
       })
     }
     function hotel(){
       for(const i of [0,2,3,4,6,7,8,9])hotelWing(i)
       for(let i=0;i<6;i++){
         const z=-26.893-i*5.391
         B(-1.368,75.658,z,5.166,.366,3.691,anthracite)
         B(-1.319,76.149,z,4.992,.736,3.498,chrome)
         if(near)for(let j=0;j<7;j++)B(.989,76.181,z+(j-3)*.463,.669,.694,.347,steel)
       }
       B(-6.193,77.896,-39.861,2.083,.622,5.579,steel)
       if(near)for(let i=-4;i<=4;i++)B(-3.24,77.739,-43.022+i*1.609,10.918,.235,.376,alum)
     }
     function storefrontBand(){
       for(let i of [0,2,3,5,7,8,9,10])edge(plaza,i,w=>{
         const h=12.879,y=11.745
         B(0,y,.052,w-.022,h+.155,.223,anthracite)
         k.plane(0,y,.207,w-.118,h-.147,glazing)
         const n=Math.ceil(w/1.611)
         for(let j=0;j<=n;j++)B((j/n-.5)*(w-.094),y,.241,.061,h,.123,frame)
         for(let Y of [5.498,8.991,12.782,17.852])B(0,Y,.292,w-.017,.152,.209,steel)
         if(w>22&&near)for(let j=0;j<14;j++)B(0,14.219+j*.24,.341,w-.112,.066,.102,frame)
       })
       for(let i of [0,8,9,10])edge(plaza,i,w=>{
         if(i===0){
           shop(-8.952,13.869,5.464,6,3)
           shop(3.188,10.412,5.449,7,4)
           shop(12.178,7.415,5.432,25,6)
         }else if(i===8){
           shop(-7.011,13.426,5.423,9,17)
           shop(4.148,8.577,5.403,5,3)
           fin(11.074,2.523,.226,5.136,5.289,.446)
         }else if(i===9)fin(0,2.513,.176,w-.046,5.281,.301)
         else shop(0,w,5.374,27,3)
       })
       edge(plaza,2,w=>shop(0,w,5.263,5,3))
       edge(plaza,3,w=>shop(0,w,4.953,3,11))
       edge(plaza,5,w=>{
         shop(-5.284,9.299,4.913,3,11)
         shop(4.721,10.646,5.154,7,4)
       })
     }
     function restaurant(){
       const room={x:0,w:10.978,h:4.753,j:17,entrySide:0,seed:20747}
       B(0,2.292,.088,11.478,5.337,.202,coal)
       for(let i=-4;i<=4;i++){
         const x=i*1.257
         pane(x,2.463,.235,1.238,4.786,room)
         B(x+.621,2.37,.293,.065,4.939,.107,steel)
         if(near)B(x,2.478,.304,1.245,.083,.103,chrome)
       }
       for(let s of S){
         B(5.245*s,2.384,.361,.817,5.118,.637,rock)
         B(3.299*s,2.472,.421,.182,5.163,.519,chrome)
         door(2.386*s,.368,1.245,2.858,room,frame)
         B(1.581*s,1.416,.529,.116,2.934,.639,alum)
       }
       // Glass half-drum and stainless revolving door.
       const cx=-.081,r=1.458
       for(let j=0;j<14;j++){
         const a=(j+.5)*PI/14-PI*.5,X=cx+Math.sin(a)*r,Z=.538+Math.cos(a)*r,d=2*r*Math.tan(PI/28)
         B(X,2.783,Z,d+.013,.267,.304,chrome,a)
         B(X,2.949,Z,d+.016,.096,.283,steel,a)
         if(j<4||j>9){
           B(X,1.398,Z,d+.017,2.699,.042,glazing,a)
           B(X,2.572,Z,d+.018,.083,.096,steel,a)
           B(X,.084,Z,d+.022,.131,.088,frame,a)
         }else B(X,2.611,Z,d-.014,.042,.183,light,a)
       }
       R(cx,.024,.626,cx,2.893,.626,.057,chrome,10)
       for(let a of [-.703,.876])G(cx,0,.521,a,()=>{
         B(0,1.374,.662,.058,2.73,1.301,glazing)
         for(let y of [.11,1.161,2.636])B(0,y,.712,.092,.074,1.424,chrome)
         B(0,1.341,1.315,.088,2.623,.061,chrome)
       })
       B(0,3.812,.626,9.438,1.226,.239,0x192a25)
       sign(0,0,3.838,.791,9.281,1.147)
       B(0,4.648,.478,11.653,.229,1.239,steel)
       if(near){
         for(let i=-3;i<=3;i++)B(i*1.476,4.497,.813,.182,.064,.198,light)
         B(2.524,1.785,.549,.279,.333,.04,0xf7faf2)
         R(-2.311,.032,.991,-2.311,.786,.991,.092,0xb48a53,10)
         B(-2.313,.817,.981,.236,.113,.196,red)
       }
     }
     function renaissance(){
       // East side of the hotel. The 716 Seventh bakery portal at
       // z=-55.27 is cut through this exact survey edge after staging.
       G(7.177,0,-40.324,PI*.5,()=>{
         shop(-16.764,6.988,5.404,7,4)
         shop(-10.826,4.861,5.316,3,11)
         shop(-3.611,9.487,5.338,4,9)
         const x=6.235
         B(x,7.379,.457,10.278,5.039,.386,anthracite)
         if(near)for(let j=0;j<21;j++)B(x,5.291+j*.212,.682,10.302,.049,.096,frame)
         sign(2,x,8.273,.853,2.072,2.339)
         sign(1,x,6.497,.861,7.013,.787)
         G(x,0,0,0,()=>{
           const room={x:0,w:10.271,h:4.465,j:17,entrySide:0,seed:714}
           B(0,2.262,.212,10.197,5.184,.686,0x947b61)
           for(let s of S){
             door(s*.794,.696,1.518,3.516,room,0xa38860)
             door(s*2.182,.63,1.172,3.165,room,0xa38860)
             for(let i=0;i<4;i++)B(s*3.946,.634+i*.888,.597,1.965,.497,.179,0xefe5d7)
             B(s*5.021,2.36,.645,.222,4.894,.514,steel)
             G(s*5.431,4.935,1.533,s*PI*.5,()=>sign(2,0,0,.047,1.711,1.366))
           }
           B(0,4.193,1.43,10.884,.761,3.241,chrome)
           B(0,4.527,1.437,10.914,.136,3.389,steel)
           for(let i=-5;i<=5;i++){
             B(i*.952,4.164,3.061,.047,.548,.032,alum)
             if(near)B(i*.952,3.793,1.981,.08,.049,1.682,light)
           }
           for(let s of S)R(s*4.337,4.674,2.814,s*4.462,8.137,.749,.032,chrome,6)
         })
         // Keep the room and frame of Mia's Bakery supplied by CityDoorCut.
         B(19.421,2.611,.267,1.734,5.457,.567,rock)
         if(!near)shop(14.933,7.234,5.386,27,3)
       })
     }
     function cube(){
       // Six faces in two bands. The clerestory in between is also
       // visible from the TKTS stair, including the left and right returns.
       const p=[[-9.735,-9.912],[-6.189,1.139],[6.201,1.139],[6.749,-10.611]]
       for(let i=0;i<3;i++)face(...p[i],...p[i+1],w=>{
         B(0,11.591,-.753,w+.025,13.401,.878,steel)
         k.plane(0,11.572,-.267,w-.117,3.413,glazing)
         const n=Math.round(w/1.341)
         for(let j=0;j<=n;j++)B(w*(j/n-.5),11.531,-.222,.059,3.441,.128,frame)
         B(0,11.713,-.166,w-.126,.109,.172,alum)
         for(let y of [4.867,10.31,13.023,18.493]){
           B(0,y,-.117,w+.036,.198,.517,anthracite)
           B(0,y-.092,.117,w+.016,.041,.112,alum)
         }
         if(near){
           B(0,4.783,-.675,w-.039,.135,1.712,frame)
           for(let j=0;j<n;j++)B(w*((j+.5)/n-.5),4.699,-.518,.142,.039,.164,light)
         }
         screen([[-w*.5,0],[w*.5,0]],4.975,10.205,i===1?5:i===0?64:65,11,.084)
         screen([[-w*.5,0],[w*.5,0]],13.119,18.392,i===1?10:i===0?66:67,7,.081)
       })
       B(-.413,18.437,-4.834,12.918,.316,11.643,steel)
       for(let i=0;i<7;i++)B(-5.861+i*1.831,18.644,-4.779,.128,.124,11.469,alum)
     }
     function shaft(){
       // The hotel has its own views and windows behind this independent
       // stack. Its catwalks stop behind the face of each display.
       B(0,47.826,-8.26,13.446,58.694,3.362,anthracite)
       const faces=[[29.481,12.802,20.726,-5.788],[49.712,13.407,18.785,-5.932],[69.785,17.094,19.989,-5.621]]
       for(let [y,w,h,z] of faces){
         B(0,y,z-.706,w+.223,h+.164,1.457,coal)
         B(0,y,z-.207,w,h,.532,anthracite)
         for(let s of S){
           B(s*(w*.5+.062),y,z-.101,.122,h+.114,.772,frame)
           B(0,y+s*(h*.5+.053),z-.616,w+.19,.083,1.629,steel)
           if(near)for(let i=0;i<5;i++)B(s*(w*.5+.069),y+h*(i*.193-.39),z-.981,.157,.127,1.411,alum)
         }
       }
       sign(-2,0,49.721,-5.791,13.261,18.643)
       screen([[-8.545,-5.376],[8.545,-5.376]],59.795,79.785,1,4,.123)
       for(let s of S){
         const x=s*6.48
         B(x,49.227,-8.355,.389,58.201,.364,steel)
         for(let j=0;j<12;j++){
           const y=20.891+j*4.918
           B(x,y,-8.168,.797,.133,3.784,frame)
           if(near){
             R(x,y,-9.739,x,y+4.623,-6.794,.081,steel,5)
             B(x+s*.464,y+.711,-8.391,.041,.046,3.124,alum)
             for(let n=0;n<3;n++)B(x+s*.464,y+.381,-9.858+n*1.493,.054,.783,.052,alum)
           }
         }
         B(s*8.041,69.669,-6.964,.213,19.958,.336,steel)
         if(near)for(let j=0;j<6;j++){
           const y=60.561+j*3.479
           R(s*8.193,y,-6.755,s*5.049,y-1.881,-8.743,.089,steel,5)
           R(s*8.193,y,-6.754,s*4.683,y+1.844,-8.636,.062,frame,5)
         }
       }
       for(let j=0;j<8;j++)B(-7.489+j*2.141,69.541,-7.381,.164,19.617,.139,steel)
       kinetic(k,29.482,-5.609,sign,lod)
     }
     function wings(){
       // The Giant Twins are angled toward the red steps. The returns
       // on the two streets have their own smaller portrait campaigns.
       for(let s of S){
         const c=s===1?9.591:-12.494,z=-15.181,a=s*.899
         G(c,0,z,a,()=>{
           const w=10.503,h=29.326,y=41.378
           B(0,y,-.419,w+.211,h+.227,1.053,anthracite)
           screen([[-w*.5,.176],[w*.5,.176]],y-h*.5,y+h*.5,s===1?9:6,s===1?7:9)
           B(0,20.722,-.519,10.374,11.408,.812,steel)
           screen([[-5.102,-.038],[5.102,-.038]],15.203,26.257,s===1?68:69,s===1?4:5)
           for(let i=0;i<7;i++){
             const y0=16.173+i*6.397
             B(0,y0,-1.017,w,.195,.386,steel)
             if(near)for(let j=0;j<3;j++){
               const x=-4.868+j*3.247
               R(x,y0,-1.048,x+3.211,y0+5.946,-1.054,.079,frame,6)
             }
           }
           for(let i=0;i<4;i++)B(i*3.327-4.982,35.114,-1.114,.176,41.627,.273,steel)
         })
         for(let j=0;j<5;j++){
           const y=16.804+j*8.971
           const X=c+s*2.893,Z=z-3.276
           R(s*4.373,y,-21.043,X,y,-18.987,.156,steel,6)
           if(near)R(s*4.337,y+4.347,-20.841,X,y,Z-.76,.097,alum,6)
         }
       }
       // The two-sided Broadway wedge faces opposite traffic directions.
       const corner=[-15.479,-35.847]
       screen([[-15.17,-51.668],corner,[-11.537,-18.345]],8.693,19.665,70,6)
       for(let j=0;j<7;j++){
         const z=-50.214+j*4.965,x=z<-36?-15.138:-15.29+(z+36)*.22
         B(x+1.006,14.166,z,1.47,10.927,.203,steel)
         if(near)R(x+.314,9.168,z,x+2.183,18.838,z,.126,steel,5)
       }
     }
     phases(k,hotel,storefrontBand,restaurant,renaissance,cube,shaft,wings)
   })
 }
 LM.twoTimesSquare={phased:true,phaseMid:true,bins:['1024757'],north:29,init(k,b){
   const {x,z,a}=frontFrame(b),c=Math.cos(a),s=Math.sin(a)
   this.walls=[[[-1.564,.016],[-1.493,1.336],[-.993,1.904],[-.186,2.036],[.998,1.897],[1.483,1.343],[1.495,.016]],
     [[-5.767,.016],[-5.767,.474],[5.743,.474],[5.743,.016]]].map(P=>P.map(([u,v])=>
       CityGeo.rotate(x-b.x+u*c+v*s,z-b.z-u*s+v*c,-b.ry)))
   window.CityDoorCut?.(k,b,this,[{id:1024757,trim:0x664639,head:3.325,h:4.177,cutReach:1.93}])
 },build(k,b,lod=0){
   if(lod===2)return twoTimes(k,b,lod)
   prepare(k,()=>prepareNorth(k,()=>twoTimes(k,b,lod)))
 }}
 // Repeated panels use metric bay and story counts. The patterned
 // blinds sit behind real aluminum rails. Nearby buildings and the sky
 // move through the glass via the common local reflection field.
 function highGlass(k){
   if(k.shared.duffyGlaze)return k.shared.duffyGlaze
   const T=k.T,r=k.rng(701071)
   const map=k.tex(512,512,c=>{
     function rect(x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
     for(let j=0;j<10;j++)for(let i=0;i<10;i++){
       const W=51.2,X=i*W,Y=j*W
       c.save();c.translate(X,Y);c.beginPath();c.rect(0,0,W+.26,W+.26);c.clip()
       rect(0,0,52,52,'#333e49')
       const g=c.createLinearGradient(5,0,36,49)
       g.addColorStop(0,'#a6bccc');g.addColorStop(.43,'#6989a5');g.addColorStop(1,'#50647a')
       rect(1,1.8,49.2,46.3,g)
       const lit=r()<.093
       if(lit)rect(1,1.8,49,46,'#ffc481ab')
       const shade=.113+r()*.269
       rect(1,2,49,46,'rgba(3,15,26,'+shade+')')
       if(r()<.46){
         const span=r()*28+7
         rect(1,2,49,span+1,'#b5c1cd69')
         rect(1,span+2,49,.829,'#cad4deaa')
       }
       if(r()<.421){
         for(let s of [-1,1]){
           const w=r()*18+5
           for(let j=0;j<w;j++){
             const bright=(Math.cos(j*2.017)*.077+.189)
             rect(25.69+s*(24-j),3,1,44,'rgba(220,210,198,'+bright+')')
           }
         }
       }
       if(r()<.417){
         const x=r()*24+10
         rect(x,40,15,7,'#20293345')
         rect(x+8,29,2,11,'#22262650');rect(x+5,26,9,5,lit?'#f8e5c1':'#b4b4a779')
       }
       rect(2,4,47,1,'#f6fffb49');rect(48,3,.8,44,'#1a2a37b9')
       rect(1,46,49,3,'#1a2a36a6');rect(1,48,49,1,'#dde2d644')
       c.restore()
     }
   },true)
   map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;map.name='Duffy | hotel glazing'
   const m=k.shared.duffyGlaze=new T.MeshStandardMaterial({map,roughness:.212,metalness:.204})
   m.name='Duffy | curtain and shade'
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 viewer=normalize(vViewPosition);
       vec3 dir=reflect(-viewer,normal)*mat3(viewMatrix);
       float fres=pow(1.-max(0.,dot(viewer,normal)),2.);
       vec2 at=vMapUv*10.;
       vec2 inner=min(fract(at),1.-fract(at));
       float clear=smoothstep(.011,.046,min(inner.x,inner.y));
       float tilt=dir.y+.008*sin(13.*at.x+at.y);
       vec3 daylight=mix(vec3(.139,.183,.222),vec3(.42,.555,.765),smoothstep(.021,.55,tilt));
       #ifdef CITY_INTERIOR
         daylight=nxOutside(daylight);
       #endif
       outgoingLight=mix(outgoingLight,daylight,(.142+.466*fres)*clear);
       #include <opaque_fragment>`)
   }
   window.CityCasement?.(k,m,'duffy-hotel-v1',`cellSash=uvSash*10.;
     vec2 edgeSash=min(fract(cellSash),1.-fract(cellSash));
     clearSash=smoothstep(.013,.064,min(edgeSash.x,edgeSash.y));
     batchSash=floor(cellSash.y)+floor(cellSash.x)*11.;`,[10,10],.42)
   return m
 }
 function glassWall(k,lod,sheet=highGlass(k)){
   const T=k.T,g=new T.PlaneGeometry(),m=new T.Matrix4()
   return function wall(x,y,z,w,h,cols,rows,seed=0){
     if(w<=.03||h<=.03)return
     const uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,((j%2?cols:0)+seed%10)/10,((j<2?rows:0)+Math.floor(seed/10))/10)
     k.add(g,sheet,m.makeScale(w,h,1).setPosition(x,y,z))
   }
 }
 // The lobby has a very distinct luminous cove, dark polished floor and
 // green lens at the end of the entrance hall. Analytic reflections use
 // the actual floor, wall and disc positions without a second scene draw.
 function entryStone(k){
   if(k.shared.editionStone)return k.shared.editionStone
   const T=k.T,inv=k.frame().clone().invert()
   const mat=k.shared.editionStone=new T.ShaderMaterial({
     uniforms:{localHall:{value:inv}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 localHall;
       varying vec3 p,N;
       void main(){
         p=(localHall*modelMatrix*vec4(position,1.)).xyz;
         N=normalize(mat3(localHall)*mat3(modelMatrix)*normal);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       uniform mat4 localHall;
       varying vec3 p,N;
       float fleck(vec2 p){
         vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
         q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
       }
       float noiseHall(vec2 p){
         vec2 i=floor(p),q=fract(p);
         q*=q*(3.-2.*q);
         return mix(mix(fleck(i),fleck(i+vec2(1.,0.)),q.x),mix(fleck(i+vec2(0.,1.)),fleck(i+vec2(1.,1.)),q.x),q.y);
       }
       float pattern(vec2 q){
         float line=noiseHall(q)+.31*noiseHall(q*3.23)+.11*noiseHall(q*9.6)+.038*noiseHall(q*33.);
         float edge=1.-smoothstep(.015,.14,abs(line-.585));
         return .924+.104*line-.094*edge-.062*exp(-abs(line-.506)*34.);
       }
       vec3 lens(vec2 pt){
         float radius=length(pt);
         float t=atan(pt.y,pt.x);
         vec3 green=mix(vec3(.013,.037,.002),vec3(.325,.479,.022),smoothstep(-.36,.92,dot(pt,vec2(-.713,.712))));
         float flare=pow(abs(cos(t*2.-1.341)),9.)*.531;
         float arc=pow(abs(sin(t-.993)),4.)*.173;
         vec3 glow=vec3(.73,.978,.281)*(flare+arc+exp(-radius*6.));
         float rim=smoothstep(.852,.988,radius);
         return (green+glow)*(1.-rim*.781)+vec3(.31,.438,.054)*exp(-abs(radius-.904)*42.);
       }
       vec3 endwall(vec2 p){
         vec2 q=(p-vec2(0.,1.913))/.816;
         float radius=length(q);
         vec3 base=vec3(.459,.389,.299)+vec3(.265,.337,.06)*exp(-abs(radius-1.044)*2.07);
         return mix(lens(q),base,smoothstep(.961,1.04,radius));
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 eye=(localHall*vec4(cameraPosition,1.)).xyz;
         vec3 V=normalize(p-eye),col=vec3(.41,.344,.279);
         float ceiling=4.084;
         if(N.y>.83&&p.y<.27){
           vec3 ray=reflect(V,vec3(0.,1.,0.));
           float along=(-18.05-p.z)/min(-.001,ray.z);
           float side=(ray.x>0.?2.77-p.x:2.77+p.x)/max(.001,abs(ray.x));
           float top=(ceiling-p.y)/max(.001,ray.y);
           float t=min(side,min(top,along));
           vec3 hit=p+ray*t;
           vec3 mirror=vec3(.526,.435,.353);
           if(t==along)mirror=endwall(hit.xy);
           else if(t==top)mirror=vec3(.27,.224,.18);
           else if(hit.x>2.5&&hit.z< -9.224&&hit.z> -17.531)mirror=vec3(.039,.03,.027);
           float lip=exp(-abs(hit.y-ceiling)*3.828)+exp(-abs(abs(hit.x)-2.701)*6.);
           if(t==side)lip=exp(-abs(hit.y-ceiling)*4.);
           if(t==along&&abs(hit.x)>2.73)mirror*=.45;
           mirror+=vec3(1.06,.817,.512)*lip;
           float outside=smoothstep(.11,.58,ray.z)*smoothstep(-5.1,-.081,p.z);
           mirror=mix(mirror,vec3(.64,.707,.808),outside);
           float gloss=.091+.537*pow(1.-max(.0,-V.y),3.);
           vec2 grid=abs(fract(p.xz*.724)-.5);
           float seam=1.-.27*smoothstep(.487,.499,max(grid.x,grid.y));
           col=(vec3(.041,.033,.031)+mirror*gloss)*pattern(p.xz*.737)*seam;
         }else if(p.z< -17.734&&p.z> -17.837&&abs(p.x)<.848&&distance(p.xy,vec2(0.,1.913))<.826){
           vec2 q=(p.xy-vec2(0.,1.913))/.816;
           col=lens(q);
           col+=vec3(.328,.421,.061)*exp(-length(q+.531*V.xy)*2.836);
         }else if(p.x>4.692&&p.x<4.888&&N.x<-.91){
           // Brushed bronze takes its colour from this enclosed room.
           // A general cubemap would show the opposite street indoors.
           vec3 dir=reflect(V,vec3(-1.,0.,0.));
           float t=(p.x+2.79)/max(.01,-dir.x);
           vec3 hit=p+dir*t;
           float stripe=exp(-abs(hit.y-4.027)*1.102);
           float bench=exp(-abs(hit.y-.437)*1.216);
           float room=smoothstep(-18.71,-17.244,hit.z)*(1.-smoothstep(-9.873,-8.451,hit.z));
           float centre=exp(-abs(hit.y-2.31)*.594);
           float matte=.279+.227*room+.532*room*centre+.871*stripe+.364*bench;
           float light=exp(-abs(dir.y-.892)*9.221);
           float grain=(fleck(floor(p.zy*vec2(18.,871.)))-.5)*.067;
           col=vec3(.311,.163,.071)*(matte+grain)+vec3(.871,.758,.584)*light;
           col*=1.-.38*exp(-abs(p.y-.09)*4.8);
         }else if(p.x>3.12&&N.y<-.883){
           float rim=exp(-abs(p.x-4.169)*3.651);
           col=vec3(.076,.066,.057)+rim*vec3(.587,.464,.32);
         }else if(N.y<-.883){
           float band=min(2.76-abs(p.x),18.03+p.z);
           col=vec3(.287,.238,.177)+vec3(.764,.641,.471)*exp(-max(.0,band)*6.);
         }else{
           vec2 q=vec2(abs(N.x)>.721?p.z:p.x,p.y);
           float under=exp(-abs(p.y-.213)*3.599);
           float rim=exp(-abs(p.y-ceiling)*4.295);
           float lamp=smoothstep(-17.986,-16.995,p.z)*(1.-smoothstep(-5.468,-4.753,p.z));
           if(p.x>0.)lamp*=.17;
           float shade=1.-.26*exp(-abs(p.y)*2.107);
           col=vec3(.482,.402,.314)*shade*pattern(q*.928);
           col+=vec3(.671,.493,.286)*(rim+lamp*under);
           if(p.z< -17.928){
             vec2 d=(p.xy-vec2(0.,1.913))/.816;
             col+=vec3(.572,.617,.103)*exp(-abs(length(d)-1.057)*2.251);
           }else if(p.z> -3.412)col+=vec3(.236,.218,.177);
           float gleam=pow(1.-min(1.,abs(dot(V,normalize(N)))),1.63);
           col+=vec3(.147,.084,.047)*gleam;
         }
         gl_FragColor=vec4(col,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   mat.name='EDITION | polished entrance and reflected cove'
   mat.userData.noShadow=true
   return mat
 }
 // Clipped boxwood beside the door and on the seventh-floor terrace.
 // The outer leaf cards have real normals and cast a little broken fringe.
 function clippedGreen(k,x,y,z,rx,ry,rz,key,fine=false){
   const T=k.T,N=fine?896:128,r=k.rng(key),P=[],UV=[],idx=[]
   const leaf=k.shared.editionLeaf??=new T.MeshStandardMaterial({color:0x507339,side:T.DoubleSide,roughness:.927})
   leaf.name='EDITION | clipped evergreen'
   k.sphere(x,y,z,rx*.924,ry*.954,rz*.927,0x2a4322)
   for(let j=0;j<N;j++){
     const a=j*2.399963,u=(j+.45)*2/N-1,c=Math.cos(a),s=Math.sin(a),d=Math.sqrt(1-u*u)
     const A=rx*(.952+r()*.076),B=rz*(.952+r()*.076),Y=y+ry*u
     const X=x+A*d*c,Z=z+B*d*s,W=(fine?.035:.086)*(.7+r()*.761),h=W*(1.531+r())
     const i=P.length/3
     P.push(X-s*W,Y,Z+c*W,X+s*W,Y+.213*W,Z-c*W,
       X-u*c*h+c*W*.455,Y+h*d+.055*W,Z-u*s*h+s*W*.712)
     UV.push(0,0,1,0,.42,1);idx.push(i,i+1,i+2)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(idx);g.computeVertexNormals()
   k.add(g,leaf)
 }
 const edCenter=33.46
 function entryHall(k,lod,t){
   const {B,G,R,near,sign,light,fin,glazing,alum}=t
   const black=0x161617,iron=0x33302d,cove=0xf5e8cd,brass=0xa28454
   const stone=entryStone(k),S=[-1,1]
   // Polished floor, ceiling panels, bench and luminous end wall.
   B(0,-.109,-8.878,5.737,.346,18.445,stone)
   B(0,4.184,-9.051,5.781,.208,18.287,stone)
   B(-2.911,2.081,-8.989,.258,4.247,18.359,stone)
   B(2.884,2.089,-4.653,.213,4.237,9.636,stone)
   B(2.889,2.078,-17.897,.221,4.188,.508,stone)
   B(0,2.088,-18.139,5.773,4.221,.211,stone)
   R(0,1.913,-18.037,0,1.913,-17.784,.816,stone,near?56:32)
   B(-2.548,.462,-11.26,.626,.169,11.522,stone)
   B(-2.566,.353,-11.257,.184,.059,11.395,light)
   for(let s of S){
     B(s*2.644,4.036,-9.062,.101,.054,17.938,light)
     B(s*2.698,3.956,-9.088,.193,.068,17.975,cove)
     if(near){
       const len=s>0?9.174:17.916
       B(s*2.774,.116,-len*.5,.049,.083,len,iron)
       for(let j=1;j<(s>0?4:8);j++)B(s*2.772,2.019,-j*2.248,.028,3.959,.013,0x908476)
     }
   }
   B(0,4.017,-17.891,5.344,.044,.052,light)
   for(let z of [-4.077,-8.143,-12.117,-16.3]){
     B(0,4.062,z,5.57,.041,.012,0x706152)
     for(let s of S)R(.967*s,4.048,z+.293,.967*s,4.115,z+.293,.066,iron,8)
   }
   // The lift bank is on the right, behind the welcome desk.
   B(3.911,-.108,-13.515,2.302,.345,8.287,stone)
   B(3.923,4.134,-13.536,2.351,.229,8.303,black)
   B(5.169,2.074,-13.55,.274,4.365,8.391,iron)
   for(let z of [-9.439,-17.596])B(3.886,2.082,z,2.396,4.178,.138,stone)
   for(let i=0;i<3;i++){
     G(4.984,0,-10.957-2.591*i,-Math.PI*.5,()=>{
       B(0,2.027,.068,2.533,4.164,.151,black)
       B(0,2.862,.179,1.908,.182,.231,brass)
       B(0,3.057,.221,.213,.085,.073,i===1?light:iron)
       for(let s of S){
         B(.449*s,1.436,.169,.887,2.699,.107,stone)
         B(.911*s,1.466,.211,.071,2.794,.184,brass)
         B(.453*s,.101,.313,.876,.037,.387,brass)
       }
       if(near){
         B(-1.119,1.333,.177,.136,.443,.048,brass)
         for(let y of [1.268,1.396])R(-1.121,y,.192,-1.121,y,.219,.036,y>1.29?iron:light,8)
         B(0,3.922,.729,2.241,.059,.069,light)
         B(0,3.917,1.32,2.28,.049,.771,stone)
       }
     })
   }
   B(2.023,.599,-8.466,1.549,1.121,.774,stone)
   B(2.017,1.183,-8.46,1.664,.087,.846,cove)
   if(near){
     B(1.686,1.276,-8.332,.277,.121,.093,brass)
     R(2.353,1.258,-8.591,2.353,1.515,-8.591,.116,alum,12)
     R(2.353,1.502,-8.591,2.091,2.187,-8.731,.016,0x33592b,7)
     // Folded leaves use shared edges rather than a series of boxes.
     for(let j=0;j<6;j++){
       const a=j*2.4,s=Math.sin(a),c=Math.cos(a),w=.095+j*.004
       const x=2.101+c*.32,z=-8.72+s*.27,y=2.031+.193*Math.sin(a*2)
       const p=[],ix=[]
       for(let i=0;i<10;i++){
         const t=i/9,d=Math.sin(t*Math.PI)**.682*w+.0012,X=2.353+t*(x-2.353),Z=-8.591+t*(z+8.591)
         const Y=1.502+t*(y-1.502)+.221*Math.sin(t*Math.PI*.871)
         for(let q of [-1,0,1])p.push(X+s*d*q,Y+(q===0?.14:-.07)*d,Z-c*d*q)
         if(i)for(let n of [i*3,i*3+1])ix.push(n-3,n-2,n,n,n-2,n+1,n,n-2,n-3,n+1,n-2,n)
       }
       const g=new k.T.BufferGeometry()
       g.setAttribute('position',new k.T.Float32BufferAttribute(p,3));g.setIndex(ix)
       const leaf=g.toNonIndexed()
       leaf.computeVertexNormals()
       k.add(leaf,j%3===0?0x59743d:0x31582f)
     }
   }
   // Both leaves stand open against the side panes, clear of the walk.
   const glass=k.finish('shopglass')
   for(let s of S){
     B(s*2.127,1.596,.091,1.281,3.079,.059,glass)
     B(s*1.495,1.6,.087,.086,3.092,.222,iron)
     B(s*2.119,.138,.123,1.244,.139,.218,alum)
     G(s*1.399,0,-.011,s*1.477,()=>{
       B(-s*.692,1.531,-.148,1.365,2.879,.059,glass)
       B(-s*1.333,1.534,-.146,.088,2.936,.101,coal)
       for(let y of [.139,2.955])B(-s*.692,y,-.147,1.389,.152,.107,iron)
       if(near)B(-s*1.172,1.611,.015,.043,1.696,.036,brass)
     })
     B(s*2.813,2.173,.198,.212,4.711,.467,black)
     B(s*2.155,.381,.947,.749,.648,.772,iron)
     clippedGreen(k,s*2.156,1.142,.951,.563,.559,.554,202803+s,near)
   }
   B(0,3.733,.141,5.684,1.431,.274,black)
   sign(13,0,3.711,.301,3.586,.577)
   B(0,4.583,.734,6.018,.314,2.023,black)
   B(0,4.409,1.417,5.609,.031,.084,light)
   B(0,.029,.419,3.564,.083,.581,iron)
 }
 function registerEdition(k,b){
   const [X,Z]=b.members['1083718'][16],[x,z]=CityGeo.rotate(X-b.x,Z-b.z,-b.ry)
   // An older outline in the survey still encloses the clipped corner.
   // Use the visible, chamfered retail edge and leave the hall open.
   const P=[[.006,-29.481],[-.357,-29.481],[-.357,-8.434],[8.148,.363],
     [41.539,.361],[41.54,-1.528],[50.308,-1.528],[50.301,-32],[2.422,-32],[2.422,-29.479]]
   this.walk=(u,v)=>{
     u-=x+edCenter;v-=z
     if(u> -24.976&&u<8.032&&v>0&&v<.978)return v<=.647&&Math.abs(u)<1.84?.064:.016
     if(v< -18.07||v>0||u< -2.796||u>5.153)return null
     if(u>2.787&&(v> -9.531||v< -17.506))return null
     return .064
   }
   this.block=(u,v)=>{
     u-=x;v-=z
     if(v>.113&&v<1.511&&Math.abs(Math.abs(u-edCenter)-2.156)<.432)return true
     if(!CityGeo.contains(P,u,v))return false
     u-=edCenter
     if(v> -1.427)return Math.abs(u)>1.153
     if(v< -17.654||u< -2.649)return true
     if(u< -2.152&&v< -5.368&&v> -17.158)return true
     if(u>1.159&&v< -7.989&&v> -8.969)return true
     if(u>2.686)return u>4.493||v> -9.624||v< -17.418
     return false
   }
 }
 // The lower ground corner is chamfered. Its upper level and the LED
 // surround use tangent arcs with the same center and different radii.
 function edArc(radius,from,to,n){
   const c=7.915
   const p=[[c-radius,from]]
   for(let j=0;j<=n;j++){
     const a=j*Math.PI*.5/n
     p.push([c-radius*Math.cos(a),-c+radius*Math.sin(a)])
   }
   p.push([to,radius-c])
   return p
 }
 function editionPodium(k,lod,t){
   const {B,G,R,face,sign,pane,shop,door,fin,glazing,light,near,steel,alum,dark}=t
   const iron=0x1a1e25,ivory=0xddd5ca,chocolate=0x4a2118
   const slabOne=[[.003,-29.489],[.006,-8.464],[8.467,.002],[30.557,.002],[30.554,-18.178],
     [38.623,-18.182],[38.623,-9.214],[36.372,-9.213],[36.37,.006],[41.546,.006],[41.547,-1.611],
     [50.294,-1.613],[50.313,-31.976],[2.439,-32],[2.434,-29.484]]
   const shell=edArc(7.903,-29.483,41.522,near?14:8).concat([[41.524,-1.584],[50.249,-1.586],[50.252,-31.98],[2.449,-31.985],[2.444,-29.47]])
   function base(){
     slab(k,slabOne,-.522,4.978,dark,steel)
     slab(k,shell,4.966,37.328,iron,steel,true)
     B(24.987,-.14,.449,33.059,.312,1.074,k.finish('granite'))
     for(let i=0;i<3;i++)face(...slabOne[i],...slabOne[i+1],w=>{
       if(i===0){
         shop(-6.193,8.601,4.862,25,17)
         shop(2.791,9.259,4.93,21,2)
         shop(8.982,3.07,4.838,7,9,1)
       }else if(i===1){
         shop(0,w-.041,4.84,23,9,4)
         B(0,4.872,.417,w+.187,.297,.737,iron)
         for(let j=-3;j<=3;j++)B(j*1.522,4.702,.594,.113,.057,.208,light)
       }else{
         shop(-4.263,13.457,4.847,26,17,4)
         shop(6.765,8.446,4.909,21,2)
       }
     })
     // Windows on 47th and Seventh, continuous lit canopy at the corner.
     const p=edArc(8.177,-29.498,41.519,near?14:8)
     for(let i=1;i<p.length;i++)face(...p[i-1],...p[i],w=>{
       B(0,6.911,.053,w+.023,4.118,.249,steel)
       pane(0,6.965,.205,w-.064,3.817)
       B(0,5.071,.356,w+.049,.413,.819,iron)
       B(0,5.269,.592,w+.056,.125,.406,alum)
       B(0,4.839,.416,w-.136,.048,.061,light)
       const n=Math.ceil(w/1.527)
       for(let j=0;j<n;j++)B((j/n-.5)*w,6.991,.279,.079,3.734,.162,alum)
     })
   }
   function hotelEntry(){G(edCenter,0,0,0,()=>entryHall(k,lod,t))}
   function loading(){
     G(38.969,0,0,0,()=>{
       B(0,2.267,.157,5.049,5.459,.311,dark)
       fin(.643,2.172,.331,3.227,4.442,.277,steel)
       for(let s of [-1,1]){
         R(.633+1.758*s,.071,.678,.633+1.758*s,.696,.678,.087,0xcf9b44,8)
         B(2.392*s,2.417,.248,.163,4.984,.292,alum)
       }
       B(-1.762,1.434,.354,1.095,2.913,.181,steel)
       B(-1.422,1.268,.482,.031,.613,.096,silver)
       if(near)sign(28,-1.778,2.164,.462,.274,.171)
     })
     G(45.881,0,-1.615,0,()=>{
       B(0,4.257,.147,8.681,9.821,.324,dark)
       fin(-.627,2.206,.292,5.771,4.436,.267,steel)
       B(3.194,1.391,.354,1.457,2.862,.124,alum)
       for(let j=-3;j<=3;j++)B(j*1.176,7.059,.39,1.105,3.266,.166,frameGray)
     })
     G(50.286,0,-16.798,Math.PI*.5,()=>{
       const w=30.291
       B(0,18.119,.052,w,38.482,.212,0x4e5256)
       for(let i=-5;i<=5;i++)B(i*2.724,18.537,.173,.055,37.255,.058,steel)
       for(let j=0;j<8;j++)B(0,2.671+j*4.621,.232,w-.046,.059,.135,frameGray)
       for(let j=-2;j<=2;j++)fin(4.221+j*3.905,5.424,.228,3.488,2.715,.154,iron)
     })
     G(26.331,0,-31.987,Math.PI,()=>{
       B(0,18.274,.014,47.395,37.91,.196,0x545861)
       for(let j=-3;j<=3;j++)B(j*6.728,18.521,.138,.111,37.393,.172,iron)
       for(let i=0;i<8;i++)B(0,2.728+4.617*i,.144,47.428,.077,.106,alum)
     })
   }
   const frameGray=0x666d74
   phases(k,base,hotelEntry,loading)
 }
 // Wide artwork shared by The North Star and TSX. Each sheet is painted
 // once. The bright moving reflections and campaign transitions are GPU
 // effects, without an image upload during a frame.
 function wrapArt(k,draw){
   if(k.shared.wrap47)return draw()
   LM.timesPlaza?.primeCampaigns?.(k)
   const T=k.T,PI=Math.PI,random=k.rng(474701)
   let c,map,privateArt=true
   k.onStageCancel?.(()=>{if(privateArt)map?.dispose()})
   function fill(x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
   function dot(x,y,r,q){c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
   function oval(x,y,w,h,q,a=0){c.fillStyle=q;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()}
   function ramp(x,y,X,Y,...shades){
     const g=c.createLinearGradient(x,y,X,Y)
     shades.forEach((s,i)=>g.addColorStop(i/(shades.length-1),s));return g
   }
   function light(x,y,r,...shades){
     const g=c.createRadialGradient(x,y,.001,x,y,r)
     shades.forEach((s,i)=>g.addColorStop(i/(shades.length-1),s));return g
   }
   function curve(x,y,w,h,r,color){
     c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
   }
   function type(s,x,y,w,h,col,font='Arial',weight='bold'){
     c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle'
     c.font=weight+' '+h+'px '+font
     c.scale(w/Math.max(1,c.measureText(s).width),1)
     c.fillStyle=col;c.fillText(s,0,0);c.restore()
   }
   function clip(offset,fn){
     c.save();c.translate(0,offset);c.beginPath();c.rect(0,0,1024,512);c.clip();fn();c.restore()
   }
   function city(){
     clip(0,()=>{
       fill(0,0,1024,512,ramp(0,0,900,413,'#0a122b','#0b3658','#091c33','#511948'))
       for(let i=0;i<80;i++){
         const x=random()*1024,y=random()*404,h=random()*210+72
         const color=['#ffb45b','#f8674d','#3a96be','#357aff','#bfd8cd'][i%5]
         const r=random()**2*53+3
         fill(x,y,13,h,'#40699b16')
         dot(x,y,r,light(x,y,r,color+'66',color+'36',color+'4d'))
         if(i%4===0)fill(x-r*.51,417,2,172,color+'4e')
       }
       fill(0,0,586,512,ramp(0,0,575,40,'#041326','#080d24ce','#030b2500'))
       fill(0,396,1024,116,ramp(0,392,0,512,'#08051000','#150f1d'))
       type('N I G H T     S E R I E S',255,86,276,18,'#ffdbac')
       type('FIND',252,183,354,116,'#d1ecff')
       type('YOUR',252,285,381,122,'#ffffff')
       type('ANGLE.',253,383,391,114,'#ffffff')
       type('L U M E N   /   5 0',241,458,188,18,'#ffb169')
     })
   }
   function body(){
     clip(0,()=>{
       c.translate(764,286);c.rotate(-.097)
       oval(0,147,271,41,'#020921cc')
       const metal=ramp(-234,18,219,31,'#151823','#cddcea','#66717f','#e3f1ff','#1f2433','#687280','#f9ffff','#1c1b21')
       curve(-246,-117,481,262,31,'#211b24')
       curve(-243,-119,477,262,28,metal)
       curve(-240,-76,474,203,19,ramp(-233,-24,212,17,'#040509','#1c2530','#0b101a','#22242e','#0c0c12'))
       curve(-225,-155,97,36,9,metal)
       fill(-221,-148,91,18,'#1e2130')
       for(let i=0;i<20;i++)fill(-219+i*4.4,-148,1.8,19,i%4===0?'#8792a3':'#56606d')
       curve(-97,-141,51,22,5,metal)
       curve(127,-144,56,26,7,'#d2e0ed')
       curve(137,-152,37,11,3,'#222934')
       curve(116,-99,83,59,9,'#080b10')
       curve(125,-94,65,51,5,ramp(123,-91,191,-49,'#adccf2','#112539','#070415'))
       curve(-226,-72,111,185,24,ramp(-226,13,-104,13,'#111118','#4d5665','#0c0c12'))
       for(let i=0;i<680;i++){
         const x=random()*91-217,y=random()*157-60
         fill(x,y,2.4,1.5,'#d8ffff29')
       }
       dot(-121,-21,17,'#ef4814')
       type('50',-121,-21,17,15,'#ffe9dc')
       type('LUMEN',-161,-98,68,13,'#0e141d')
       for(let i=0;i<4;i++)curve(146,41+i*17,56,10,4,'#17111a')
       c.translate(5,23)
       for(let [r,q] of [[158,metal],[151,'#0b111f'],[141,'#383742'],[133,'#070a10'],[129,'#202831']])dot(0,0,r,q)
       for(let i=0;i<128;i++){
         c.rotate(PI/64)
         fill(0,-151,i%4===0?3.1:1.8,8,i%4===0?'#738599':'#3b4652')
       }
       type('L U M E N    5 0    M M',0,-118,109,9,'#f2f7ff')
       type('1 : 1 . 4    A S P H .',0,117,83,8,'#e3e6ec')
       const glass=light(-34,-41,165,'#272859','#12183e','#06051a','#2784c7','#154155')
       dot(0,0,108,'#050813');dot(0,0,103,glass)
       for(let i=0;i<8;i++){
         c.rotate(PI/4)
         c.beginPath();c.moveTo(0,-82);c.lineTo(57,-59);c.lineTo(26,-18);c.lineTo(-21,-18);c.closePath()
         c.fillStyle=i%2?'#071223cf':'#0d172ace';c.fill()
       }
       dot(0,0,41,'#060515')
       oval(38,-43,53,14,'#6554ae61',.566)
       oval(-51,-41,44,14,'#809dce63',-.682)
       oval(-49,-48,25,4,'#bdecff8d',-.603)
       for(let i=0;i<11;i++){
         const x=i*8-45,y=i*12-62,r=random()*7
         dot(x,y,r,i%2?'#6dc0ee69':'#f8814161')
       }
       dot(-29,-39,5,'#ffffff')
       oval(14,74,29,4,'#2fcdb890',-.294)
     })
   }
   function petals(){
     clip(512,()=>{
       fill(0,0,1024,512,ramp(-10,50,860,517,'#51051b','#d12251','#f05459','#9d083d','#1b142e'))
       for(let j=0;j<12;j++){
         const x=random()*1024,y=random()*504,r=random()*263+61
         dot(x,y,r,light(x,y,r,j%2?'#ffaf93ad':'#ff00529d','#e52b3f39','#12051b00'))
       }
       for(let i=0;i<236;i++){
         const x=random()*1164-71,y=random()*692-128,d=random()**2,r=4+64*d
         c.save();c.translate(x,y);c.rotate(random()*6.286)
         c.beginPath();c.moveTo(-r,0)
         c.bezierCurveTo(-r*.23,-r*.649,r*.4,-r*.858,r,0)
         c.bezierCurveTo(r*.287,r*.914,-r*.204,r*.427,-r,0);c.closePath()
         c.fillStyle=ramp(-r,0,r,r*.148,i%3?'#ed4463':'#90143c','#ff9679','#ac0f35')
         c.fill()
         fill(-r*.62,-.406,r*1.416,.86,'#ffece374')
         c.restore()
       }
       fill(351,0,672,512,ramp(355,0,968,268,'#68152700','#550c278c','#100b25b4'))
       type('R O S A',765,217,384,107,'#fff8ea','Georgia')
       type('N °   4 7',761,304,166,44,'#ffdcae','Georgia')
       type('E A U   D E   P A R F U M',761,383,258,17,'#fff6df')
       type('N E W    Y O R K',766,428,184,13,'#ffdac9')
     })
   }
   function flacon(){
     clip(512,()=>{
       c.translate(314,280);c.rotate(-.224)
       const metal=ramp(-70,11,75,19,'#7c461c','#fff0bf','#a37131','#ffda84','#5a3113','#fff3bc')
       curve(-63,-201,128,81,11,metal)
       for(let i=0;i<28;i++)fill(-57+i*4.136,-196,2,72,'#fffde14a')
       curve(-36,-125,73,25,8,'#fdc670')
       curve(-146,-109,292,285,48,ramp(-168,-63,122,116,'#f3c7b4','#b15348','#61011b','#ffe5b8','#6b031c'))
       curve(-139,-100,278,259,39,ramp(-120,91,149,19,'#b91737','#ffb37e','#d3503f','#941027','#ffcb97'))
       curve(-127,-71,255,211,29,ramp(-117,-48,128,132,'#fff5cd','#fd903c','#b40c28','#fe9a41','#fbad81'))
       for(let i=0;i<29;i++)curve(-129+8.837*i,-66,4.821,217,3,i%3?'#fcebb324':'#7500275c')
       fill(-5,-103,11,232,'#c75c3c3c')
       curve(-108,-43,216,143,8,'#fcc79a')
       curve(-103,-38,206,133,6,'#ffeddb')
       type('R O S A',-1,5,127,38,'#4e1619','Georgia')
       type('N °   4 7',-2,52,63,18,'#6e3b24','Georgia')
       for(let x of [-131,-121,132])fill(x,-78,3.138,207,'#ffffff98')
       oval(4,-93,126,7,'#fff2e488',.016)
       oval(-102,-124,24,.982,'#fffef8')
     })
   }
   function mount(){
     privateArt=false
     if(k.shared.wrap47){map.dispose();return}
     map.needsUpdate=true;map.anisotropy=8
     map.name='Duffy | panoramic advertising pair'
     const m=k.shared.wrap47=new T.ShaderMaterial({
       fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),art:{value:map},clock:k.time||{value:0}},
       vertexShader:`
         #include <common>
         #include <fog_pars_vertex>
         #include <logdepthbuf_pars_vertex>
         varying vec2 st;
         void main(){
           st=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
           gl_Position=projectionMatrix*mvPosition;
           #include <logdepthbuf_vertex>
           #include <fog_vertex>
         }`,
       fragmentShader:`
         #include <common>
         #include <fog_pars_fragment>
         #include <logdepthbuf_pars_fragment>
         uniform sampler2D art;
         uniform float clock;
         varying vec2 st;
         vec3 poster(float i,vec2 p){
           return texture2D(art,vec2(.004+.992*p.x,.502+.496*p.y-.5*i)).rgb;
         }
         void main(){
           #include <logdepthbuf_fragment>
           float id=floor(st.y);
           vec2 p=vec2(st.x,fract(st.y));
           float sweep=abs(fract(clock*.042)*2.-1.);
           float cut=smoothstep(.392,.482,sweep+.12*p.x+.028*p.y);
           float k=sin(clock*.417+id*3.);
           vec2 q=(p-.5)*(.958+.023*k)+.5;
           vec3 ad=mix(poster(id,q),poster(1.-id,q),cut);
           vec2 grid=p*vec2(1290.,626.);
           vec2 ft=fwidth(grid);
           float clear=1.-smoothstep(.238,1.116,length(ft));
           vec2 el=fract(grid);
           float fade=1.-smoothstep(.014,.235,min(el.x,el.y));
           float blade=abs(fract(p.x*.8+p.y*.2-clock*.081)-.498);
           ad=ad*(1.139-.225*clear*fade)+vec3(.144,.129,.155)*exp(-blade*22.);
           ad+=vec3(.033,.021,.016)*pow(max(0.,1.-abs(2.*cut-1.)),2.);
           gl_FragColor=vec4(ad+vec3(.004,.005,.009),1.);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
           #include <fog_fragment>
         }`
     })
     m.userData.noShadow=true;m.name='Duffy | seamless LED wrap'
     k.prepare?.queueTexture?.(map)
   }
   function campaign(){
     LM.timesPlaza?.onCampaign?.(k,map,()=>LM.timesPlaza.campaign(k,c,'scent',0,512,1024,512))
   }
   billboard(k,(t,g)=>{map=t;c=g},[city,body,petals,flacon,campaign],mount,draw)
 }
 function wrapped47(k,t,path,lo,hi,id){
   const {T,B,face,near}=t
   const d=[0],P=[],U=[],I=[]
   for(let i=1;i<path.length;i++)d[i]=d[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
   for(let i=0;i<path.length;i++){
     const [x,z]=path[i],u=d[i]/d[path.length-1],j=i*2
     P.push(x,lo,z,x,hi,z)
     U.push(u,id+.00021,u,id+.99979)
     if(!i)continue
     I.push(j-2,j,j+1,j-2,j+1,j-1)
     face(...path[i-1],x,z,w=>{
       B(0,(lo+hi)*.5,-.379,w+.135,hi-lo+.279,.691,coal)
       for(let y of [lo-.114,hi+.118])B(0,y,-.346,w+.074,.222,.876,0x17151a)
       if(near){
         const n=Math.max(1,Math.round(w/2.83))
         for(let j=0;j<n;j++)B(w*((j+.5)/n-.5),(lo+hi)*.5,-.802,.134,hi-lo,.162,0x4a4243)
       }
     })
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
   g.computeVertexNormals();k.add(g,k.shared.wrap47)
 }
 function edTower(k,lod,t){
   const {B,G,R,T,near,face,sign,pane,glazing,light,steel,fin,alum,dark}=t
   const silver=0x979c9e,white=0xc6c7c2,glass=glassWall(k,lod),black=0x14171d
   const plan=[[9.105,-30.229],[9.105,-8.321],[17.771,-8.321],[17.771,-9.941],[20.149,-9.941],
     [20.149,-7.661],[36.392,-7.661],[36.392,-30.228]]
   function band(ring,i,fn){face(...ring[i],...ring[(i+1)%ring.length],fn)}
   function tower(){
     const bottom=54.141,top=145.037,H=top-bottom
     slab(k,plan,bottom-.319,top,0x405161,steel,true)
     for(let i of [0,1,2,3,4,5,6,7])band(plan,i,w=>{
       const n=Math.max(1,Math.round(w/1.493)),Y=(bottom+top)*.5
       if(i===3){
         k.plane(0,Y,.118,w-.054,H,glazing)
         for(let j=0;j<29;j++){
           const y=bottom+j*H/29
           B(0,y,.761,w-.016,.178,1.574,white)
           B(0,y+.591,1.468,w-.074,1.008,.078,glazing)
           B(0,y+1.112,1.527,w-.016,.096,.131,steel)
           if(near)B(0,y+.593,1.551,.057,1.029,.069,silver)
         }
         return
       }
       if(i===7){
         // Flush solid shear core with a narrower strip of rooms at the
         // edge. The antenna and catwalk stay below the enclosure.
         B(0,Y,.082,w-.046,H,.211,0x686c73)
         for(let j=0;j<15;j++)B(0,bottom+.796+j*6.235,.196,w-.077,.044,.06,steel)
         for(let j=0;j<6;j++)B(-9.93+3.786*j,Y,.223,.065,H,.079,steel)
         glass(w*.5-2.197,Y,.34,4.112,H-.066,3,29,36)
         return
       }
       glass(0,Y,.096,w-.029,H-.034,n,29,i*11+4)
       for(let j=0;j<=n;j++)B((j/n-.5)*(w-.066),Y,.138,.073,H,.126,j%3===1?silver:steel)
       if(w>4)for(let j=0;j<=29;j++){
         const y=bottom+j*H/29
         B(0,y,.14,w-.034,.118,.166,steel)
         if(near&&j<29)B(0,y+.136,.129,w-.057,.127,.114,0x505865)
       }
     })
     B(22.761,54.043,-19.173,27.797,.417,22.944,steel)
   }
   function social(){
     // Social floors set back above a planted perimeter dining terrace.
     const lobby=[[12.179,-29.602],[12.179,-12.779],[34.773,-12.779],[34.773,-29.603]]
     slab(k,lobby,37.303,53.904,ironTone,steel,true)
     for(let i=0;i<4;i++)band(lobby,i,w=>{
       const n=Math.ceil(w/1.462)
       glass(0,45.624,.128,w-.038,16.293,n,4,29+i)
       for(let j=0;j<=n;j++)B((j/n-.5)*(w-.077),45.643,.24,.091,16.356,.218,steel)
       for(let j=0;j<4;j++){
         const y=37.812+j*4.071,D=i<2?2.578:.631
         B(0,y,D*.47,w+.115,.413,D,ironTone)
         B(0,y+.146,D-.043,w+.164,.118,.169,alum)
         if(i<2){
           B(0,y+1.004,D-.126,w-.039,.832,.039,glazing)
           B(0,y+1.467,D-.098,w+.057,.061,.135,silver)
           B(0,y+.361,D-.153,w-.038,.128,.064,light)
           if(near)for(let q=0;q<=n;q++)B(w*(q/n-.5),y+.831,D-.165,.056,1.142,.119,steel)
         }
       }
     })
     const skirt=edArc(7.961,-30.176,41.31,near?18:7)
     for(let j=1;j<skirt.length;j++)face(...skirt[j-1],...skirt[j],w=>{
       B(0,37.927,.003,w+.019,1.378,.257,steel)
       B(0,38.673,.011,w+.052,.164,.365,alum)
       B(0,37.371,-1.22,w+.073,.143,2.356,0x686857)
       for(let i=0,n=Math.ceil(w/2.893);i<n;i++)B((i/n-.5)*w,38.135,.16,.082,1.197,.189,black)
     })
     for(let i=0;i<3;i++){
       const y=38.53+i*4.095
       for(let x of [10.736,35.067])B(x,y+1.322,-10.212,.318,4.165,.319,steel)
       B(11.113,y+.501,-10.129,1.535,1.018,.947,glazing)
     }
   }
   function terrace(){
     // Concrete planters and a mixed evergreen screen seen from above.
     for(let i=0;i<9;i++){
       const x=6.911+i*3.346,z=-2.981
       B(x,37.826,z,2.491,.922,1.148,0x87877e)
       B(x,38.322,z,2.198,.102,.984,0x292d1b)
       if(near)for(let s of [-1,1])clippedGreen(k,x+s*.611,39.409,z,.549,1.41+(i%3)*.227,.541,141+i*13+s)
       else B(x,39.197,z,2.193,2.136+(i%3)*.228,1.036,0x42532c)
     }
     for(let i=0;i<7;i++){
       const z=-8.186-i*3.031
       B(2.37,37.756,z,1.118,.818,2.077,0x8a8a84)
       if(near)clippedGreen(k,2.37,39.589,z,.589,1.829,.779,7441+i)
       else B(2.371,39.53,z,1.092,2.524,1.641,0x40532c)
     }
     if(!near)return
     for(let x of [9.41,13.465,17.52,21.575,25.63,29.685,33.74]){
       const z=-6.471,y=37.364
       R(x,y,z,x,y+.766,z,.073,steel,8)
       R(x,y+.724,z,x,y+.829,z,.588,ironTone,16)
       const a=x*.127
       for(let j=0;j<3;j++){
         const u=a+j*2.094395
         G(x+Math.sin(u)*1.021,y,z+Math.cos(u)*1.021,u,()=>{
           B(0,.432,0,.576,.127,.597,white)
           B(0,.706,.28,.542,.441,.082,0x3c3b39)
           for(let s of [-1,1])B(s*.251,.179,0,.043,.394,.481,steel)
         })
       }
     }
     for(let i=0;i<5;i++){
       const z=-10.481-i*3.612
       B(6.355,37.816,z,1.024,.881,1.103,0x8a8e8b)
       R(6.355,38.176,z,6.42,40.149,z,.115,0x635243,8)
       k.sphere(6.418,40.735,z,.915,1.061,.916,0x42532c)
     }
   }
   function word(){
     const mat=0x11151c
     function beam(x1,y1,x2,y2,d=.235){
       B((x1+x2)*.5,(y1+y2)*.5,.102,Math.hypot(x2-x1,y2-y1)+.083,d,.414,mat,0,0,Math.atan2(y2-y1,x2-x1))
     }
     function curve(x,y,rx,ry,A,D,n=10){
       const p=i=>[x+rx*Math.cos(i),y+ry*Math.sin(i)]
       for(let i=0;i<n;i++)beam(...p(A+D*i/n),...p(A+D*(i+1)/n),.248)
     }
     for(let j=0;j<7;j++){
       const x=[-5.869,-4.043,-1.826,-1.028,1.003,2.995,4.625][j]
       G(x,0,0,0,()=>{
         const l='EDITION'[j]
         if(l!=='O'){
           const x=l==='T'?.639:0
           beam(x,0,x,2.116,.293)
           for(let y of [0,2.116])beam(x-.211,y,x+.212,y,.115)
         }
         if(l==='E')for(let y of [0,1.103,2.116])beam(0,y,1.174,y,.173)
         if(l==='D')curve(.067,1.052,1.468,1.054,-Math.PI*.5,Math.PI)
         if(l==='T')beam(-.127,2.116,1.311,2.116,.194)
         if(l==='O')curve(-.089,1.051,1.066,1.046,0,Math.PI*2,18)
         if(l==='N'){beam(0,2.116,1.382,0,.227);beam(1.382,0,1.382,2.116,.156)}
       })
     }
   }
   const ironTone=0x282c31
   function crown(){
     const top=155.709
     slab(k,plan,145.012,top,0xa4a5a1,steel)
     for(let i of [0,1,2,3,4,5,6,7])band(plan,i,w=>{
       B(0,145.618,.108,w-.037,1.193,.267,white)
       B(0,146.183,.198,w-.048,.156,.221,steel)
       const n=Math.round(w/(near?.188:.681))
       for(let j=0;j<n;j++)B((j/n-.5)*w,151.014,.149,.066,9.433,.226,j%4===1?silver:0x787b7a)
       B(0,155.732,.082,w+.044,.161,.438,alum)
       if(i===0||i===5){
         if(near)G(0,152.631,.517,0,word)
         else sign(13,0,153.744,.441,11.716,2.373)
       }
     })
     B(22.388,156.003,-21.248,17.836,.761,10.673,alum)
     for(let j=-2;j<=2;j++){
       B(22.381+j*3.189,156.532,-21.278,2.117,.565,8.703,0x505459)
       if(near)for(let x of [-1,1])B(22.381+j*3.189,156.861,-21.279+x*2.249,1.893,.133,3.479,0x33363a)
     }
     if(near){
       for(let x of [11.311,16.714,23.218,29.752,34.146]){
         R(x,155.621,-11.477,x,157.152,-11.477,.046,white,6)
         B(x,157.136,-10.671,.126,.097,1.648,white)
       }
     }
   }
   phases(k,tower,social,terrace,crown)
 }
 function edDisplays(k,lod,t){
   const {B,G,R,sign,screen,near,steel,alum,face,glazing}=t
   const radius=9.114,start=-28.516,
     end=56.8-(-start-7.915)-Math.PI*radius*.5+7.915
   // SNA 7,100 × 3,480 pixels at 8 mm, including the corner. The arc
   // shares all vertices between panels to keep detail across the wrap.
   const p=edArc(radius,start,end,near?24:14),lo=9.186,hi=lo+27.84
   wrapped47(k,t,p,lo,hi,0)
   for(let i=1;i<p.length;i++)face(...p[i-1],...p[i],w=>{
     B(0,8.921,-.642,w+.042,.204,1.247,steel)
     B(0,37.336,-.691,w+.087,.195,1.367,steel)
     if(near)for(let j=0,n=Math.ceil(w/1.637);j<n;j++){
       const x=w*((j+.5)/n-.5)
       B(x,8.787,-.659,.102,.118,1.193,alum)
       B(x,37.442,-.721,.114,.154,1.321,alum)
     }
   })
   // Fixed retail strips at the edges and a projecting blade at the hotel.
   const W=1.918
   for(let [x,z,a] of [[-1.21,start-W*.5-.163,-Math.PI*.5],[end+W*.5+.137,1.186,0]]){
     G(x,23.041,z,a,()=>{
       B(0,0,-.478,W+.173,28.387,1.093,coal)
       sign(21,0,-.045,.089,27.851,W,-Math.PI*.5)
       if(near)for(let s of [-1,1])B(s*(W*.5+.065),0,-.348,.097,28.319,.932,steel)
     })
   }
   G(37.424,0,2.745,0,()=>{
     B(0,21.225,.034,.869,30.923,6.188,coal)
     for(let s of [-1,1])G(s*.456,0,0,s*Math.PI*.5,()=>{
       B(0,21.22,-.137,6.262,30.722,.369,0x131318)
       sign(13,.012,21.186,.116,29.813,5.98,Math.PI*.5*s)
       for(let i of [-1,1])B(i*3.109,21.211,.047,.074,30.65,.097,alum)
     })
     B(0,21.237,3.146,.944,30.834,.211,steel)
     for(let j=0;j<10;j++){
       const y=6.308+j*3.226
       B(0,y,-1.179,1.561,.133,3.385,steel)
       if(near)for(let s of [-1,1])R(s*.396,y,-.881,s*.952,y+1.759,-2.573,.067,alum,6)
     }
   })
   for(let [x,w] of [[34.572,5.047],[39.711,3.433]]){
     B(x,20.919,.159,w,32.368,.194,steel)
     k.plane(x,20.844,.298,w-.083,31.812,glazing)
     for(let j=0;j<7;j++)B(x,6.016+j*4.682,.334,w-.087,.173,.173,alum)
   }
 }
 LM.twentyTimesSquare={phased:true,phaseMid:true,bins:['1083718'],ignoreBins:['1083718'],north:29,h:157.38,
   nearRange:132,midRange:507,keepFar:true,init:registerEdition,
   build(k,b,lod=0){
     const [x,z]=b.members['1083718'][16]
     if(lod===2){
       k.group(x,0,z,b.ry,()=>{
         k.box(23.161,18.437,-15.718,46.116,37.664,31.511,0x37445e)
         k.box(22.18,46.113,-20.176,21.552,17.688,18.789,0x4a5562)
         k.box(22.731,99.738,-19.248,27.364,91.261,22.571,0x667a8d)
         k.box(22.676,150.384,-19.176,27.338,10.811,22.618,0xacafad)
         for(let j=0;j<15;j++)k.box(22.692,54.931+j*6.247,-19.278,27.459,.421,22.728,0x536374)
       })
       return
     }
     prepare(k,()=>prepareNorth(k,()=>wrapArt(k,()=>k.group(x,0,z,b.ry,()=>{
       const t=northKit(k,lod)
       phases(k,function edStreet(){editionPodium(k,lod,t)},
         function edSigns(){edDisplays(k,lod,t)},function edHotel(){edTower(k,lod,t)})
     }))))
   }
 }
 // 1568 Broadway. The west screen is one LED surface, including a
 // hydraulic door pair. Artwork, theatre signs and status lettering share
 // this atlas. Its graphics need no subsequent canvas updates.
 const tsxFace={
   record:[0,0,1024,480],tower:[0,480,160,240],house:[160,480,520,240],
   hotel:[680,480,344,74],lobby:[680,554,344,45],subway:[680,599,344,64],
   square:[680,663,344,57],play:[0,720,768,96],palace:[768,720,256,96],
   opening:[0,816,512,56],tickets:[512,816,512,56],
   band:[0,872,512,48],crown:[512,872,256,48],box:[768,872,256,48],
   lamps:[0,920,512,104],gallery:[512,920,512,104]
 }
 function tsxAtlas(k,next){
   if(k.shared.square47)return next()
   const T=k.T,tau=Math.PI*2,random=k.rng(1568047)
   let c,art
   function area(key,fn){
     const [x,y,w,h]=tsxFace[key]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     fn(w,h);c.restore()
   }
   function chroma(g,list){
     for(let i=0;i<list.length;i++)g.addColorStop(i/(list.length-1),list[i]);return g
   }
   function grad(x,y,X,Y,...a){return chroma(c.createLinearGradient(x,y,X,Y),a)}
   function glow(x,y,r,...a){return chroma(c.createRadialGradient(x,y,.01,x,y,r),a)}
   function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function line(x,y,X,Y,w,color){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
   function ellipse(x,y,w,h,col,ang=0){
     c.beginPath();c.ellipse(x,y,w,h,ang,0,tau);c.fillStyle=col;c.fill()
   }
   function disc(x,y,r,color){ellipse(x,y,r,r,color)}
   function arc(x,y,r,a,b,width,col){
     c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=width;c.strokeStyle=col;c.stroke()
   }
   function type(str,x,y,w,h,color,font='Arial',weight='bold',edge=0){
     c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.scale(w/c.measureText(str).width,1)
     if(edge){c.strokeStyle=color;c.lineWidth=edge;c.strokeText(str,0,0)}
     else{c.fillStyle=color;c.fillText(str,0,0)}
     c.restore()
   }
   function lights(){
     area('record',()=>{
       fill(0,0,1024,480,grad(0,30,962,413,'#09022e','#310557','#970e33','#19051f','#0d0118'))
       fill(0,0,1024,480,glow(317,355,448,'#fff2a6','#ff8948','#ff4149af','#fc345600'))
       fill(0,0,1024,480,glow(1102,213,414,'#ffa153','#fe0e76aa','#9f0d8900'))
       for(let j=0;j<164;j++){
         const x=1024*random(),y=43+285*random(),r=.898+random()**4*49
         const f=['#ffa0bf33','#fff1d743','#eb302a44','#004ad944'][j%4]
         disc(x,y,r,f)
         if(j%4===1)arc(x,y,r,-.822,2.3,.947,'#ffefdf54')
       }
       for(let i=0;i<65;i++){
         const x=random()*1024,a=Math.sin(x*.03)
         line(x,480,x-250*a,-27,.311+random()*1.25,'#fac2d51c')
       }
       arc(926,317,246,0,tau,.91,'#e2bea0')
       arc(926,317,257,0,tau,.51,'#f3b894')
       arc(926,317,266,0,tau,1.06,'#f3b894')
     })
   }
   function vinyl(){
     area('record',()=>{
       c.save();c.translate(267,267);c.rotate(-.327);c.scale(.984,1.12)
       disc(9,18,212,'#310d2293')
       disc(3,6,208,grad(0,-215,0,215,'#ffe198','#23111a','#b78276','#1b141e','#fed4c0'))
       disc(1,1,207,'#120920')
       arc(0,0,205,3.721,6.313,1.63,'#fbd699')
       arc(0,0,205,2.04,3.41,1.2,'#8c818e')
       for(let j=0;j<157;j++){
         const r=65+j*.873
         const c=['#2a2534','#403145','#222333','#1b1321','#2e2741'][j%5]
         arc(0,0,r,0,tau,j%7===0?1.377:.55,c)
       }
       for(let j=0;j<32;j++){
         const a=j*.19635,d=.1+.18*random(),r=82+random()*117
         arc(0,0,r,a,a+d,.6,'#c5b2d030')
       }
       for(let j=0;j<4;j++){
         const a=1.5708*j+.306
         for(let i=-24;i<=24;i++){
           const q=a+i*.0096,d=.025+.321*Math.exp(-i*i*.0099)
           line(59*Math.cos(q),59*Math.sin(q),204*Math.cos(q),204*Math.sin(q),2.035,'rgba(238,167,191,'+d+')')
         }
       }
       for(let r of [84,132,168,186,199])arc(0,0,r,0,tau,2.3,'#070511')
       disc(0,0,64,grad(0,-66,0,66,'#fdc175','#fd476f','#6a0d56'))
       for(let r of [53,56,60])arc(0,0,r,0,tau,.75,'#fff6db')
       type('AFTER DARK',0,-28,77,14,'#fff5cf','Georgia')
       for(let i=-2;i<=2;i++)fill(-11,25+i*2,22,1,'#f9dbca')
       disc(0,0,6,'#f9d1b4');disc(0,0,4,'#1b1421')
       c.restore()
       type('T H E     S Q U A R E',176,40,251,20,'#fff3ef')
       type('SEVENTH AVE  /  NYC',340,452,174,13,'#fff0e6')
     })
   }
   function typeShow(){
     area('record',()=>{
       const warm=grad(473,80,984,379,'#ffe28c','#fcfcdf','#fffdee','#ffa063')
       type('THE  SQUARE    +    LIVE  SESSIONS',729,51,377,17,'#ffdfb1')
       for(let i=0;i<3;i++){
         const s=['AFTER','DARK','N E W   Y O R K'][i],h=[111,158,18][i],y=[142,247,328][i]
         const w=i===2?246:438
         type(s,747,y+6,w,h,'#350427','Georgia','bold',i===2?0:1)
         type(s,742,y,w,h,warm,'Georgia')
       }
       for(let i=0;i<120;i++){
         const x=460+i*4.8,h=4+60*random()**2
         line(x,480,x,480-h,1.07,'#f28ab979')
       }
       c.save();c.translate(766,376);c.rotate(-.055)
       fill(-176,-19,352,38,'#fc7556')
       type('M U S I C   •   T I M E S   S Q U A R E',0,1,327,15,'#1b0621')
       c.restore()
     })
     area('tower',()=>{
       fill(0,0,160,240,grad(0,0,160,240,'#120a11','#8a391f','#f7ce62','#7e4124','#180d17'))
       for(let j=0;j<37;j++)arc(185,206,9+j*6.77,0,tau,j%3+.311,'#1b0c2141')
       type('T S X',80,124,113,34,'#17080c')
       type('T S X',79,121,113,34,'#fff4c4')
     })
   }
   function facades(){
     area('house',(w,h)=>{
       fill(0,0,w,h,grad(0,0,w,17,'#121728','#343a4d','#22263c','#151728'))
       for(let i=0;i<100;i++)fill(i*5.156,0,.711,240,'#8c92a435')
       for(let i=0;i<2;i++){
         const y=82+i*76,s=i?'THEATRE':'PALACE',x=i?408:355
         type(s,262,y+2,x,91,'#0f1019','Arial','900',3.1)
         type(s,260,y,x,91,'#d2c7b2','Arial','900',1.57)
       }
     })
     area('hotel',(w,h)=>{
       fill(0,0,w,h,'#141820');type('T E M P O',w*.5,30,w*.728,56,'#fff4dc','Arial','normal')
       type('BY  HILTON',w*.5,62,w*.337,13,'#fff5df')
     })
     area('lobby',(w,h)=>{fill(0,0,w,h,'#15181c');type('B Y   H I L T O N',w*.5,22,w*.736,24,'#fff6d8')})
     area('subway',(w,h)=>{
       fill(0,0,w,h,'#151617');fill(5,5,w-10,2,'#f2f4e9')
       type('49 St Station',113,24,202,29,'#f8f9f3')
       type('Uptown & Queens',74,48,127,15,'#f9f8f6')
       for(let i=0;i<3;i++){
         const x=243+i*37
         fill(x-15,20,30,30,'#f3e8bf');type('NRW'[i],x,36,15,21,'#1d1718')
       }
     })
     area('square',(w,h)=>{
       fill(0,0,w,h,'#14151b');type('THE   SQUARE',172,29,w*.924,40,'#fff7ec','Georgia')
     })
     area('play',(w,h)=>{
       fill(0,0,w,h,grad(0,0,730,96,'#b48534','#f7dda1','#ffeec4','#dac084','#fffcee'))
       for(let x of [72,691])for(let i=0;i<12;i++)arc(x,52,32+i*6.481,0,tau,i%2+1,'#48351974')
       type('A    N E W    M U S I C A L',384,17,241,15,'#806033')
       type('The Copper Clock',384,54,482,58,'#2f131c','Georgia')
       type('B R O A D W A Y       •       P A L A C E     T H E A T R E',384,86,374,11,'#5a2b20')
       for(let x of [72,691]){
         disc(x,48,41,'#24111a');disc(x,48,37,'#76552e')
         disc(x,48,36,'#f9dea5')
         for(let j=0;j<12;j++){
           const a=j*tau/12,s=Math.sin(a),t=Math.cos(a)
           line(x+29*s,48+29*t,x+34*s,48+34*t,2,'#2e1822')
         }
         line(x,48,x-17,34,3,'#351f27');line(x,48,x+13,19,1.89,'#33191b')
         disc(x,48,4,'#3b2024')
       }
     })
   }
   function placards(){
     for(let [key,str,w,h,bg,fg,serif] of [
       ['palace','PALACE',231,69,'#171722','#fffce6'],
       ['opening','T H E   S Q U A R E    •    L I V E',462,28,'#151420','#fff6e1'],
       ['tickets','O R C H E S T R A     •     T I C K E T S',444,28,'#201420','#ffdf9f'],
       ['band','TIMES  SQUARE    •    NEW  YORK',464,29,'#140e19','#fff1cd'],
       ['crown','T S X',145,37,'#141722','#fefef7'],
       ['box','BOX   OFFICE',211,28,'#251920','#ffe997',true],
       ['gallery','THE  COPPER  CLOCK',429,44,'#261521','#ffdb87',true]
     ])area(key,(W,H)=>{
       fill(0,0,W,H,bg);type(str,W*.5,H*.5,w,h,fg,serif?'Georgia':'Arial')
     })
     area('lamps',(w,h)=>{
       fill(0,0,w,h,'#2c2016')
       for(let i=0;i<12;i++)for(let j=0;j<3;j++){
         const x=(i+.5)*w/12,y=(j+.5)*h/3
         disc(x,y,18,glow(x,y,17,'#fef7da','#ffca6b99','#f7912400'))
         disc(x,y,6.019,'#fffac9');disc(x-1,y-1,3.72,'#fffef5')
       }
     })
   }
   function attach(){
     if(k.shared.square47){art.dispose();return}
     art.name='The Square | After Dark and Palace Theatre'
     art.needsUpdate=true;art.anisotropy=4
     k.shared.square47=tsxProgram(k,art)
   }
   phases(k,function musicSheet(){art=k.tex(1024,1024,g=>{c=g})},lights,vinyl,typeShow,facades,placards,attach,next)
 }
 // Door leaves move around side hinges in world coordinates. The
 // laminated LED face and the steel returns rotate as a single body.
 // The main image is sampled in the closed position, including the seam.
 function tsxProgram(k,art){
   const T=k.T,m=new T.ShaderMaterial({
     fog:true,vertexColors:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),
       clock:k.time||{value:0},art:{value:art}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform float clock;
       varying vec2 st;
       varying float role,opening;
       void main(){
         float t=mod(clock+8.,88.);
         opening=smoothstep(18.,33.,t)*(1.-smoothstep(53.,68.,t));
         st=uv;role=color.x;
         vec3 p=position;
         if(role>1.5&&role<5.5){
           float a=opening*1.558*((role<2.5||(role>3.5&&role<4.5))?1.:-1.);
           float s=sin(a),c=cos(a)-1.;
           vec2 d=vec2(c*color.y+s*color.z,-s*color.y+c*color.z);
           vec2 u=vec2(.062705407,.998032080);
           p.xz+=u*d.x+vec2(-u.y,u.x)*d.y;
         }
         vec4 mvPosition=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform sampler2D art;
       uniform float clock;
       varying vec2 st;
       varying float role,opening;
       vec3 textBand(vec2 p){
         return texture2D(art,vec2(.668+.327*p.x,.301+.048*p.y)).rgb;
       }
       vec3 corona(vec2 p,float phase){
         vec2 q=(p-.5)*vec2(2.137,1.);
         q.x+=.086+.121*sin(.157*phase);
         float r=length(q),a=atan(q.y,q.x);
         float u=sin(5.*a+r*10.-phase*.339)*.024;
         float k=sin(2.*a+phase*.293)*.046;
         float v=r+u+k;
         float outer=exp(-abs(v-.433)*18.);
         float inner=exp(-abs(v-.339)*28.);
         vec3 base=mix(vec3(.034,.144,.478),vec3(.009,.012,.072),smoothstep(-.611,.411,q.y));
         base+=vec3(.031,.485,.887)*outer+vec3(.774,.082,.703)*inner;
         base+=vec3(.782,.816,.913)*exp(-abs(v-.381)*139.);
         base+=vec3(.37,.115,.604)*exp(-abs(v-.533)*7.)*pow(abs(cos(a*6.+phase*.67)),8.);
         base*=.72+.28*sin(phase*1.6-v*28.);
         vec2 band=(q-vec2(.116,-.09))*vec2(1.77,9.3);
         float inBox=step(.0,band.x)*step(band.x,1.)*step(.0,band.y)*step(band.y,1.);
         vec3 glyph=textBand(clamp(band,.0,1.));
         return mix(base,glyph,inBox*smoothstep(.04,.18,glyph.r));
       }
       vec3 music(vec2 q){
         vec3 front=texture2D(art,vec2(.002+.996*q.x,.5334+.464*q.y)).rgb;
         float t=mod(clock+8.,88.);
         float crossfade=smoothstep(64.,66.,t)*(1.-smoothstep(84.,86.,t));
         if(crossfade>.001)front=mix(front,corona(q,clock),crossfade);
         vec2 d=(q-vec2(.2607,.44375))*vec2(2.13,1.);
         float r=length(d),theta=atan(d.y,d.x);
         float beam=pow(abs(sin(theta*2.-clock*.711)),28.);
         front+=vec3(.314,.219,.116)*beam*(1.-crossfade)*smoothstep(.144,.181,r)*(1.-smoothstep(.419,.442,r));
         float line=abs(fract(.714*q.x+.227*q.y-clock*.078)-.5);
         front+=vec3(.108,.087,.096)*exp(-line*28.);
         vec2 dots=q*vec2(1420.,664.);
         vec2 px=fract(dots);
         float cell=1.-smoothstep(.023,.182,min(px.x,px.y));
         float edge=1.-smoothstep(.17,1.321,length(fwidth(dots)));
         float bounce=.5+.5*sin(clock*3.32+q.x*13.+q.y*5.);
         return front*(1.083+.103*bounce-.216*cell*edge);
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 col;
         if(role<.5)col=texture2D(art,st).rgb;
         else if(role<3.5)col=music(st);
         else if(role<5.5)col=vec3(.025,.031,.038);
         else if(role<6.5){
           float p=st.x*.211+clock*.226;
           col=.52+.461*cos(vec3(p,p+2.1,p+4.1));
           col*=.59+.33*sin(clock*.397+st.x*.495);
         }else if(role<7.5){
           // The back wall is a shallow, independent LED stage.
           vec2 q=(st-.5)*vec2(1.511,1.);
           float s=abs(q.x);
           float v=q.y+.173;
           float wave=pow(abs(sin(q.x*15.+clock*3.)),6.);
           float r=length(q);
           vec3 rim=vec3(.412,.051,.346)*exp(-abs(r-.31)*13.);
           float h=exp(-abs(v-.64*s+.213*sin(clock*.877+q.x*2.))*26.);
           col=vec3(.006,.004,.015)+opening*(rim+vec3(.51,.12,.34)*h+vec3(.034,.166,.468)*wave);
           vec2 b=(q+vec2(.482,.064))*vec2(1.014,7.648);
           vec3 glyph=textBand(clamp(b,.0,1.));
           float mask=step(.0,b.x)*step(b.x,1.)*step(.0,b.y)*step(b.y,1.);
           col=mix(col,glyph,opening*mask*smoothstep(.03,.29,glyph.r));
         }else if(role<8.5){
           vec2 p=fract(st*vec2(12.,3.));
           col=texture2D(art,vec2(.003+.494*p.x,.004+.094*p.y)).rgb;
         }else{
           col=texture2D(art,st).rgb*(1.143+.163*sin(clock*2.114+st.x*8.));
           col+=vec3(.169,.095,.043)*exp(-abs(fract(st.x-clock*.081)-.51)*31.);
         }
         gl_FragColor=vec4(col+vec3(.002,.003,.004),1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name='TSX | stage, light ribbons and marquee';m.userData.noShadow=true
   return m
 }
 function squareKit(k,lod){
   const t=northKit(k,lod),T=k.T,mat=k.shared.square47
   const sheet=new T.PlaneGeometry(),M=new T.Matrix4()
   sheet.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   function quad(x,y,z,w,h,role,u=0,v=0,U=1,V=1,roll=0,pitch=0,hinge=0){
     for(let j=0;j<4;j++){
       sheet.attributes.uv.setXY(j,j%2?U:u,j<2?V:v)
       sheet.attributes.color.setXYZ(j,role,x+(j%2?.5:-.5)*w-hinge,z)
     }
     M.makeRotationFromEuler(new T.Euler(pitch,0,roll))
     M.scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
     k.add(sheet,mat,M)
   }
   function label(key,x,y,z,w,h,role=0,roll=0){
     const [a,b,W,H]=tsxFace[key]
     quad(x,y,z,w,h,role,(a+1.7)/1024,1-(b+H-1.7)/1024,
       (a+W-1.7)/1024,1-(b+1.7)/1024,roll)
   }
   function edge(x,y,z,w,h,d,role,hinge){
     const g=new T.BoxGeometry(w,h,d),P=g.attributes.position,C=[]
     for(let i=0;i<P.count;i++)C.push(role,x+P.getX(i)-hinge,z+P.getZ(i))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     k.add(g,mat,M.makeTranslation(x,y,z))
   }
   function ribbon(points,lo,hi,role){
     for(let i=1;i<points.length;i++)t.face(...points[i-1],...points[i],w=>{
       quad(0,(lo+hi)*.5,.034,w+.004,hi-lo,role,lo,0,lo,1)
     })
   }
   return {...t,quad,label,edge,ribbon}
 }
 function tsxArc(x,z,r,start,end,n){
   const p=[[start,z-r]]
   for(let j=0;j<=n;j++){
     const a=j*Math.PI*.5/n
     p.push([x-r*Math.sin(a),z-r*Math.cos(a)])
   }
   p.push([x-r,end])
   return p
 }
 function tsxSpectacular(k,t){
   const {B,G,R,face,label,edge,quad,near,dark,steel,alum,light,glazing}=t
   const x=2.714,z=-27.677,r=4.249,west=x-r,end=-.049
   const start=59.52+x-r*Math.PI*.5-(end-z),lo=7.211,hi=lo+27.84
   const mid=-11.482,w=9.684,A=mid-w*.5,D=mid+w*.5
   const pos=tsxArc(x,z,r,start,end,near?22:11)
   pos.splice(pos.length-1,0,[west,A],[west,D])
   const d=[0]
   for(let j=1;j<pos.length;j++)d[j]=d[j-1]+Math.hypot(pos[j][0]-pos[j-1][0],pos[j][1]-pos[j-1][1])
   const full=d.at(-1),bottom=9.174,lintel=15.39
   function cabinet(){
     for(let j=1;j<pos.length;j++)face(...pos[j-1],...pos[j],W=>{
       const u=d[j-1]/full,U=d[j]/full
       function piece(a,b){
         B(0,(a+b)*.5,-.431,W+.019,b-a+.029,.652,0x121113)
         quad(0,(a+b)*.5,0,W,b-a,1,u,(a-lo)/27.84,U,(b-lo)/27.84)
         if(near){
           const n=Math.ceil(W/2.11)
           for(let i=0;i<n;i++)B((i/n-.5)*W,(a+b)*.5,-.823,.127,b-a,.296,steel)
         }
       }
       for(let y of [lo-.119,hi+.122]){
         B(0,y,-.311,W+.036,.224,.746,0x18171d)
         B(0,y,-1.036,W+.106,.153,1.012,steel)
       }
       if(j===pos.length-2){
         piece(lo,bottom-.023);piece(lintel+.019,hi)
         const gap=.016
         for(let s of [-1,1]){
           const xa=0+s*(W*.25),hinge=s*(W*.5-.046)
           const a=s<0?u:(u+U)*.5,b=s<0?(u+U)*.5:U
           const h=lintel-bottom,y=(bottom+lintel)*.5
           quad(xa,y,-.007,W*.5-gap*2,h-.037,s<0?2:3,
             a,(bottom-lo)/27.84,b,(lintel-lo)/27.84,0,0,hinge)
           edge(xa,y,-.232,W*.5-gap*1.711,h-.013,.409,s<0?4:5,hinge)
           if(near)for(let n=0;n<6;n++){
             const c=s*(.366+n*.824)
             edge(c,y,-.519,.071,h-.086,.165,s<0?4:5,hinge)
           }
         }
       }else piece(lo,hi)
       // A dark return just above the clerestory houses recessed cans.
       B(0,6.929,-.733,W+.043,.258,1.608,0x15191e)
       if(W>1.8&&near)for(let i=0,n=Math.ceil(W/2.23);i<n;i++){
         B(((i+.5)/n-.5)*W,6.782,-.69,.197,.047,.22,light)
       }
     })
   }
   function performance(){
     const black=0x111112,iron=0x37363e
     G(west,0,mid,-Math.PI*.5,()=>{
       B(0,bottom-.155,-3.566,10.668,.288,9.491,dark)
       B(0,lintel+.128,-4.148,10.328,.226,8.268,iron)
       for(let s of [-1,1]){
         B(s*5.184,12.306,-4.173,.458,6.79,8.424,black)
         B(s*4.945,12.285,-.237,.174,6.43,.454,iron)
         R(s*4.859,9.099,-.278,s*4.859,15.461,-.278,.098,steel,7)
       }
       B(0,12.264,-8.314,10.651,6.583,.225,black)
       quad(0,12.27,-8.154,9.947,5.654,7)
       const W=9.957,ret=(12.8-W)*.5
       B(0,8.303,.521,W-.027,1.487,1.571,black)
       label('opening',0,8.295,1.332,W,1.44)
       for(let s of [-1,1])G(s*W*.5,0,.62,s*Math.PI*.5,()=>{
         label('crown',0,8.297,.022,ret,1.44)
         B(0,9.063,0,ret+.022,.061,.116,alum)
       })
       B(0,9.086,1.311,W+.093,.064,.121,steel)
       B(0,9.112,1.144,W+.034,.045,.401,alum)
       B(0,9.628,1.096,W-.077,1.036,.032,t.m.glass)
       R(-W*.5,10.167,1.104,W*.5,10.167,1.104,.031,alum,7)
       if(!near)return
       // Front truss, suspended movers and risers are set behind the
       // inward swing. The concert is represented by an empty lit set.
       for(let y of [14.702,15.046])for(let z of [-5.365,-5.724])
         R(-4.981,y,z,4.981,y,z,.054,alum,7)
       for(let j=0;j<18;j++){
         const x=-4.923+j*.547
         R(x,14.702,-5.332,x+.273,15.044,-5.352,.036,alum,6)
         R(x+.273,15.044,-5.352,x+.547,14.702,-5.332,.036,alum,6)
       }
       for(let i=-4;i<=4;i++){
         const x=i*1.055
         B(x,14.644,-5.516,.383,.107,.418,black)
         R(x,14.572,-5.492,x,14.368,-5.243,.184,dark,9)
         R(x,14.362,-5.224,x,14.331,-5.177,.127,light,9)
       }
       for(let s of [-1,1]){
         for(let j=0;j<6;j++){
           B(s*4.229,13.798-j*.416,-5.851,.893,.393,.578,dark,.019*s,.038*j)
           B(s*4.229,13.798-j*.416,-5.551,.712,.344,.032,black)
         }
         B(s*2.796,9.226,-6.618,3.493,.157,2.083,iron)
       }
       // Floor wedges and an empty microphone stand stay behind the arc.
       for(let s of [-1,1])B(s*1.383,9.312,-5.232,.788,.309,.376,dark,0,-.46)
       R(0,9.11,-5.049,0,9.186,-5.049,.325,black,12)
       R(0,9.163,-5.049,0,10.682,-5.049,.018,alum,6)
       R(0,10.671,-5.149,0,10.696,-4.944,.031,black,7)
     })
   }
   function support(){
     // Deck and maintenance walkway behind the arc are visible from above.
     const path=tsxArc(x,z,r-.564,start-.06,end-.04,near?19:8)
     const cap=path.concat([[14.684,-.129],[14.705,-20.179],[start-.059,-20.173]])
     slab(k,cap,35.065,35.309,dark,steel,true)
     for(let j=1;j<path.length;j++)face(...path[j-1],...path[j],W=>{
       B(0,35.34,-.051,W+.024,.142,.256,black)
       if(!near)return
       for(let i=0,n=Math.ceil(W/1.927);i<n;i++){
         B(W*(i/n-.5),35.848,-.362,.048,1.132,.051,alum)
       }
       for(let y of [35.827,36.368])B(0,y,-.363,W+.044,.044,.053,alum)
     })
     G(start+.007,0,z-r+.512,Math.PI*.5,()=>{
       B(0,21.062,0,1.062,28.216,.197,dark)
       label('crown',0,19.16,.124,2.521,.842,0,-Math.PI*.5)
     })
     G(1.983,0,end,0,()=>{
       B(0,21.093,-.094,7.056,28.192,.193,iron)
       for(let j=-3;j<=3;j++)B(j*.945,21.21,.044,.052,27.918,.113,steel)
     })
   }
   const black=0x171a21,iron=0x2c333e
   phases(k,cabinet,performance,support)
 }
 // The Square's ground plan has double doors along Seventh, a short
 // subway access at the northwest corner, then the hotel on 47th. Model
 // the vacant event room as a shallow display with a real ceiling grid.
 function tsxStreet(k,t){
   const {B,R,G,near,label,sign,light,glazing,alum,steel,fin,pane,door,face}=t
   const black=0x13161c,gray=0x686e74,smoke=0x343b48,red=0xe9413a
   const slate=k.finish('granite'),grayGlass=t.m.glass
   function shell(){
     // Leave the Palace entry and the performance stage completely hollow.
     B(4.267,6.591,-15.264,10.235,.544,30.489,black)
     B(11.713,21.242,-15.27,7.788,28.153,30.423,smoke)
     B(4.782,25.588,-15.259,9.409,19.509,30.293,0x25272d)
     B(4.066,11.174,-23.412,8.466,8.76,13.774,0x212631)
     B(4.061,11.173,-2.964,8.45,8.758,5.897,0x212631)
     B(18.623,3.381,-13.967,13.053,7.658,27.892,0x383c42)
     B(28.524,3.859,-9.821,9.184,8.774,19.578,0x4e5663)
     B(17.573,21.095,-15.231,3.941,28.588,30.423,smoke)
     B(23.627,26.519,-15.231,8.351,17.75,30.423,smoke)
     B(41.243,3.743,-11.546,27.353,8.766,16.085,0x393c41)
     // Right return, south party wall and tall truck access beside the theatre.
     const ring=[[52.09,-30.503],[52.101,-3.487],[62.714,-3.473],[62.676,-30.506]]
     // The trucks pass below the east end of the raised stage house.
     slab(k,ring,-.431,8.623,steel,slate)
     slab(k,[[60.708,-30.503],[60.771,-3.477],ring[2],ring[3]],8.604,29.966,steel,slate)
     B(56.437,19.318,-3.598,8.808,21.538,.187,steel)
     B(56.4,19.281,-30.393,8.821,21.474,.187,steel)
     B(32.109,14.836,-.136,10.891,30.273,.247,black)
     B(37.578,14.739,-1.791,.192,30.297,3.438,steel)
     B(45.137,14.787,-3.611,15.058,30.408,.309,steel)
     B(39.963,19.311,-30.399,24.521,21.281,.227,0x2a2931)
     // The upper shell closes at the footprint of the 30 m tier.
     const ring2=[[24.893,-30.551],[24.918,-.09],[37.647,-.067],[37.647,-3.453],
       [62.677,-3.466],[62.691,-30.517]]
     slab(k,ring2,29.568,30.17,gray,slate,true)
     B(57.678,33.401,-13.602,9.177,6.471,15.206,smoke)
     B(38.114,33.395,-16.747,28.214,6.488,21.543,gray)
     G(57.264,0,-30.539,Math.PI,()=>{
       B(0,4.216,.013,10.609,9.097,.172,0x666e75)
       fin(-.026,4.169,.123,8.293,8.422,.191,0x35404a)
       B(4.692,1.374,.149,.979,2.867,.191,steel)
       for(let s of [-1,1])R(4.083*s,.003,.591,4.083*s,.776,.591,.087,0xcda43b,8)
       B(0,8.517,.262,9.454,.23,.456,steel)
       for(let j=-2;j<=2;j++){
         B(j*2.047,19.473,.097,.054,21.062,.167,alum)
         if(near)B(j*1.993,8.346,.413,.526,.071,.079,light)
       }
       for(let j=0;j<6;j++)B(0,9.731+3.651*j,.121,10.571,.069,.121,alum)
     })
   }
   function hall(){
     const W=26.658
     G(.011,0,-13.368,-Math.PI*.5,()=>{
       B(0,-.114,-6.126,W,.274,12.795,k.finish('concrete'))
       B(0,2.055,-12.316,W,4.319,.21,0xa4a2a1)
       B(0,4.266,-6.136,W,.159,12.536,0x454b50)
       for(let s of [-1,1])B(s*13.296,2.048,-6.138,.153,4.209,12.551,smoke)
       for(let i=-3;i<=3;i++){
         const x=i*3.777
         B(x,3.998,-6.297,.212,.334,12.517,gray)
         B(x+.649,3.729,-4.699,.085,.097,7.417,light)
         if(near){
           R(x+.316,3.964,-.062,x+.316,3.964,-11.363,.041,steel,6)
           R(x-1.252,3.954,-.192,x-1.252,3.954,-11.122,.025,0x722d24,6)
           B(x+.613,3.811,-4.691,.203,.076,7.429,alum)
         }
       }
       for(let i=0;i<3;i++){
         const x=-8.313+i*6.375
         B(x,2.167,-7.416,.441,4.564,.418,0xb8b6b5)
         B(x,2.141,-12.053,4.388,2.528,.178,black)
         label(i===1?'opening':'band',x,2.232,-11.955,4.177,.741)
       }
       for(let i=-2;i<=2;i++){
         const x=i*5.006
         B(x,3.713,-10.493,3.782,.062,.079,light)
         B(x,3.867,-10.481,3.872,.223,.221,steel)
       }
       if(near)for(let j=0;j<3;j++){
         const x=[-10.29,-1.976,9.762][j],z=-3.441-j*.297
         G(x,0,z,j===1?0:(j===0?.16:-.16),()=>{
           B(0,.41,0,3.717,.752,1.656,0x17161c)
           B(0,.823,0,3.818,.099,1.704,0xa68b64)
           B(0,.721,.839,3.627,.019,.031,light)
           R(0,1.92,-.233,0,1.92,.066,1.263,0x1e1420,38)
           R(0,1.92,.062,0,1.92,.079,1.167,0x331825,38)
           R(0,1.92,.091,0,1.92,.111,.384,j===1?0x9f272a:0x9b3d27,21)
           R(0,1.92,.113,0,1.92,.155,.051,alum,9)
           label('opening',0,.424,.847,2.516,.353)
           for(let i of [-1,1])B(i*1.508,1.805,.023,.044,2.962,.051,light)
           B(0,3.299,.029,3.044,.046,.058,light)
         })
       }
       // Dark shopfront sashes with the poster on a second plane behind.
       const bins=[-13.281,-10.404,-7.524,-4.622,-1.813,1.037,3.915,6.761,9.518,13.266]
       for(let i=1;i<bins.length;i++){
         const x=(bins[i]+bins[i-1])*.5,w=bins[i]-bins[i-1]
         B(bins[i-1],3.151,.008,.114,6.625,.218,black)
         if(i===3||i===7){
           for(let s of [-1,1]){
             const v=x+s*w*.245
             B(v,1.503,-.029,w*.481,2.791,.049,grayGlass)
             B(v,2.957,.038,w*.493,.186,.164,black)
             B(v,.171,.066,w*.49,.26,.209,black)
             B(x+s*.053,1.541,.022,.091,2.777,.135,steel)
             B(v,1.009,.101,w*.466,.092,.098,alum)
             if(near)B(x+s*.202,1.314,.192,.049,.756,.063,alum)
           }
           B(x,3.482,-.016,w-.062,.821,.061,grayGlass)
         }else{
           B(x,2.157,-.015,w-.039,3.591,.052,grayGlass)
           B(x,.155,.062,w,.455,.203,steel)
         }
         B(x,5.181,-.059,w-.042,2.316,.231,black)
         k.plane(x,5.201,.146,w-.131,2.202,glazing)
         if(near){
           B(x,5.191,.218,.059,2.236,.078,steel)
           for(let s of [-1,1])B(x+s*(w*.5-.049),5.172,.162,.069,2.367,.122,black)
         }
       }
       for(let y of [4.012,6.397]){
         B(0,y,.126,W,.212,.369,black)
         B(0,y+.077,.282,W-.079,.041,.149,alum)
       }
       B(-1.741,3.677,.187,9.321,.685,.377,black)
       label('square',-1.742,3.681,.401,4.484,.613)
       if(near)for(let s of [-1,1])B(-1.73+s*3.532,3.699,.384,2.258,.026,.034,light)
     })
   }
   function metro(){
     // This is a street-level depiction. The below-grade passage at this
     // end of 49 Street station isn't connected to a subway simulation.
     G(.022,0,-28.551,-Math.PI*.5,()=>{
       B(0,.019,-3.524,3.793,.122,7.741,slate)
       B(0,1.837,-6.875,3.974,3.911,.308,0x1c1d1c)
       B(-1.876,2.216,-3.418,.239,4.483,7.057,steel)
       B(0,3.353,-3.439,3.968,.394,7.063,black)
       B(0,5.257,-2.837,3.912,3.845,5.634,smoke)
       B(0,3.397,.113,3.971,.925,.376,black)
       label('subway',0,3.396,.331,3.764,.719)
       for(let s of [-1,1]){
         B(1.781*s,1.59,.148,.163,3.776,.358,steel)
         for(let z of [-.341,-2.023,-4.329])R(1.477*s,.082,z,1.477*s,1.127,z,.029,alum,8)
         R(1.477*s,1.128,-.297,1.477*s,1.128,-5.971,.044,alum,8)
         B(1.641*s,2.947,-2.653,.049,.035,4.734,light)
         if(near){
           for(let j=0;j<8;j++)B(s*1.828,1.436,-.472-.753*j,.068,2.75,.733,j<4?smoke:0x884425)
           R(s*1.721,1.187,-.432,s*1.721,1.187,-6.432,.037,alum,7)
         }
       }
       B(0,1.404,-2.879,3.611,2.838,.176,0x191d24)
       for(let j=-5;j<=5;j++)B(j*.26,1.41,-2.767,.039,2.883,.042,alum)
       B(0,2.679,-2.692,3.404,.052,.092,light)
       label('subway',0,2.176,-2.731,2.542,.466)
       k.plane(0,5.11,.032,3.746,2.306,glazing)
       B(0,4.014,.071,3.877,.199,.222,steel)
     })
   }
   function hotel(){
     // The lobby faces north, just east of the station. The blade and
     // bronze soffit carry the vertical and horizontal hotel lettering.
     G(16.723,0,-30.518,Math.PI,()=>{
       B(0,2.821,-1.419,13.659,6.661,2.897,black)
       const room={x:0,w:13.447,h:5.426,j:31,seed:47741,entrySide:0}
       for(let s of [-1,1]){
         for(let j=0;j<3;j++){
           const x=(j*1.469+2.853)*s
           B(x,3.237,.064,1.471,6.886,.134,0x594836)
           pane(x,2.182,.162,1.349,4.173,room)
           B(x+s*.712,2.212,.181,.096,4.293,.112,0xad8659)
           k.plane(x,5.448,.161,1.346,1.649,glazing)
         }
         for(let j=0;j<2;j++)door(s*(.529+1.028*j),.31,1.016,3.174,room,0x665240)
       }
       B(0,3.681,.196,4.301,1.136,.221,black)
       label('hotel',0,3.715,.343,4.102,.939)
       k.plane(0,5.399,.142,4.261,1.766,glazing)
       B(0,4.336,2.149,17.082,.353,4.624,0x463629)
       B(0,4.152,2.126,16.715,.069,4.416,0x927051)
       for(let j=-1;j<=1;j++)B(j*5.428,4.391,4.473,5.398,.868,.174,black)
       label('hotel',0,4.373,4.589,4.524,.787)
       for(let s of [-1,1])G(8.511*s,0,2.225,s*Math.PI*.5,()=>{
         B(0,4.351,.041,4.568,.84,.209,black)
         label('hotel',0,4.349,.167,3.986,.767)
       })
       if(near){
         for(let j=-22;j<=22;j++)B(j*.354,4.087,2.157,.077,.069,4.353,j%6===0?light:0x6e4e35)
         for(let s of [-1,1])R(s*6.488,4.689,4.181,s*6.488,6.542,.46,.053,alum,7)
       }
       for(let i of [-1,1])B(i*6.639,3.183,.083,.397,6.824,.413,steel)
     })
     for(let [x,w] of [[4.884,9.647],[25.734,4.334]])G(x,0,-30.552,Math.PI,()=>{
       B(0,3.212,-.164,w,7.336,.415,black)
       for(let i=0,n=Math.ceil(w/1.792);i<n;i++){
         const x=((i+.5)/n-.5)*w,W=w/n
         k.plane(x,3.109,.085,W-.092,6.136,glazing)
         B(x,3.511,.121,W,.143,.174,steel)
         B(x-W*.5,3.165,.162,.114,6.811,.211,steel)
       }
     })
   }
   phases(k,shell,hall,metro,hotel)
 }
 const palaceDoor=39.329,palaceLine=-30.588
 // Projecting, internally lit channel letters. The full block has three
 // different readings: the vertical blade, horizontal name and poster.
 function squareLetter(k,ch,x,y,z,h,face,depth=.17){
   const B=k.box
   function stroke(a,b,c,d,w=.136){
     const X=(a+c)*.5,Y=(b+d)*.5,L=Math.hypot(c-a,d-b)+.086
     B(x+X*h,y+Y*h,z,L*h,w*h,depth,face,0,0,Math.atan2(d-b,c-a))
   }
   function turn(x,y,rx,ry,a,b,n,w=.135){
     const p=i=>[x+rx*Math.cos(i),y+ry*Math.sin(i)]
     for(let j=0;j<n;j++)stroke(...p(a+(b-a)*j/n),...p(a+(b-a)*(j+1)/n),w)
   }
   const pi=Math.PI
   if('LEPM'.includes(ch))stroke(-.309,.039,-.309,.953)
   if(ch==='L'||ch==='E')stroke(-.322,.067,.341,.067)
   if(ch==='E'||ch==='T')stroke(-.32,.934,.323,.934)
   if(ch==='T')stroke(0,.932,0,.034)
   if(ch==='E')stroke(-.302,.513,.21,.513)
   if(ch==='A'){
     stroke(-.347,.041,-.062,.947)
     stroke(.347,.041,.062,.947)
     stroke(-.058,.954,.066,.954)
     stroke(-.217,.333,.217,.333)
   }
   if(ch==='M'){
     stroke(-.311,.944,.003,.524)
     stroke(.311,.944,-.003,.524)
     stroke(.311,.934,.311,.047)
   }
   if(ch==='P'){
     for(let b of [.439,.936])stroke(-.312,b,.056,b)
     turn(.061,.687,.252,.247,-pi*.5,pi*.5,7)
   }
   if(ch==='C')turn(.04,.5,.391,.442,.261*pi,1.738*pi,11)
   if(ch==='O')turn(0,.5,.364,.438,0,2*pi,14)
   if(ch==='S'){
     turn(0,.72,.315,.225,.176*pi,1.486*pi,8)
     turn(0,.278,.311,.224,-.84*pi,.503*pi,8)
   }
   if(ch==='X'){
     stroke(-.313,.041,.308,.946);stroke(.315,.041,-.327,.946)
   }
 }
 function tsxPalace(k,t){
   const {B,R,G,label,near,quad,pane,door,alum,steel,light,glazing}=t
   const black=0x16151b,slate=0x303341,sill=0x4a4648,bronze=0x816042
   const hasTheatre=near&&!!window.DuffyPalace?.build
   function field(){
     // Set back from the bright wrap and framed by the two tall blades.
     G(palaceDoor,0,palaceLine,Math.PI,()=>{
       B(-.581,18.292,-.043,23.844,23.595,.213,0x292a36)
       label('house',-.318,17.928,.093,22.605,13.747)
       B(-.604,30.127,.041,23.922,.277,.508,steel)
       B(-.604,25.94,.061,23.833,.037,.101,alum)
       for(let j=-5;j<=5;j++){
         B(j*2.065,27.963,.086,.063,3.892,.096,alum)
         if(near)B(j*2.062,10.638,.086,.047,2.511,.138,steel)
       }
       G(-11.605,0,1.589,0,()=>{
         B(0,16.885,.069,2.014,23.931,3.369,0x17181d)
         for(let s of [-1,1]){
           B(s*1.012,16.872,.014,.073,23.682,3.396,steel)
           if(near)G(s*1.026,0,.051,s*Math.PI*.5,()=>{
             for(let i=0;i<6;i++)squareLetter(k,'PALACE'[i],0,25.391-i*3.637,.161,1.902,light,.18)
           })
         }
         for(let i=0;i<6;i++)squareLetter(k,'PALACE'[i],0,25.862-i*3.676,1.861,1.416,light,.173)
       })
       // Service doors and glass poster cases flank the recessed entry.
       for(let s of [-1,1]){
         const end=s>0?11.329:12.531
         B(s*(end+3.443)*.5,3.202,-.09,end-3.443,7.01,.242,0x272631)
         for(let i=0;i<2;i++){
           const x=s*(4.691+i*1.961)
           B(x,2.064,.177,1.74,2.944,.152,black)
           B(x,2.092,.268,1.566,2.644,.079,bronze)
           label('tower',x,2.244,.319,1.479,2.077,9)
           label('gallery',x,.993,.319,1.48,.36)
           if(near)B(x,3.611,.259,1.666,.093,.251,light)
         }
         G(s*8.803,0,.088,0,()=>{
           B(0,1.332,.059,2.127,2.938,.171,black)
           for(let j of [-1,1]){
             B(j*.509,1.493,.116,.949,2.818,.138,0x393941)
             if(near)B(j*.154,1.345,.221,.036,.651,.066,alum)
           }
           B(0,2.917,.257,2.108,.145,.312,steel)
         })
       }
       B(0,3.934,-.017,6.914,.946,.163,black)
       label('palace',0,3.871,.116,2.347,.661)
       B(0,-.089,.588,23.691,.231,1.239,k.finish('granite'))
       if(!hasTheatre){
         B(0,1.601,-.289,6.992,3.883,.398,black)
         for(let i=0;i<6;i++)door((i-2.5)*1.129,.022,1.119,3.397,
           {x:0,w:6.752,h:3.226,j:31,seed:15682,entrySide:0},bronze)
       }
     })
   }
   function marquee(){
     const w=17.688,d=(27.2-w)*.5,h=2.64
     G(palaceDoor,0,palaceLine,Math.PI,()=>{
       B(0,5.836,d*.5,w-.064,h+.167,d-.081,black)
       label('play',0,5.807,d+.041,w,h,9)
       for(let s of [-1,1])G(s*w*.5,0,d*.5,s*Math.PI*.5,()=>{
         label('gallery',0,5.807,.012,d+.046,h,9)
         B(0,7.188,-.073,d+.011,.132,.144,steel)
       })
       B(0,4.408,d*.5,w+.123,.189,d+.098,sill)
       quad(0,4.296,d*.5,w-.163,d-.121,8,0,0,1,1,0,Math.PI*.5)
       if(near)k.night?.canopy(0,4.155,d*.5,w-.276,d-.118,0xffdfaa,.812)
       B(0,7.263,d-.529,w+.041,.201,.335,steel)
       for(let i=0;i<6;i++){
         const x=(i-2.5)*3.099
         B(x,8.18,d-.611,.14,1.919,.182,steel)
         B(x,7.376,d-.158,2.058,.133,.558,black)
         squareLetter(k,'PALACE'[i],x,7.351,d-.184,1.849,0x22232a,.612)
         squareLetter(k,'PALACE'[i],x,7.351,d+.162,1.846,light,.075)
         if(near)R(x,8.378,d-.652,x,7.235,d-2.016,.061,steel,6)
       }
       if(!near)return
       for(let j=-4;j<=4;j++)B(j*1.998,4.265,d*.5,.046,.087,d-.071,bronze)
       for(let s of [-1,1]){
         B(s*(w*.5-.074),4.281,d*.5,.116,.128,d+.049,bronze)
         for(let j=0;j<4;j++){
           B(s*(2.13+j*1.979),7.312,1.571,.119,.261,2.652,steel)
         }
       }
     })
   }
   function hotelBlade(){
     G(28.12,0,-32.573,Math.PI,()=>{
       B(0,19.882,-.018,1.248,24.955,4.768,black)
       B(0,19.918,2.438,1.256,24.941,.193,0xa2242d)
       for(let s of [-1,1]){
         G(s*.629,0,-.009,s*Math.PI*.5,()=>{
           B(0,20.025,.033,4.734,24.737,.159,0x222328)
           for(let j=0;j<3;j++)squareLetter(k,'TSX'[j],0,24.095-j*6.989,.187,4.245,light,.108)
         })
         B(.64*s,19.87,2.471,.087,25.061,.189,alum)
       }
       for(let i=0;i<5;i++)squareLetter(k,'TEMPO'[i],0,29.773-i*4.825,2.586,1.081,light,.072)
       B(0,32.389,.023,1.624,.197,5.138,steel)
       if(near)for(let j=0;j<6;j++){
         B(0,8.862+j*4.31,-2.367,1.93,.133,1.823,steel)
         R(.882,9.015+j*4.307,-1.876,.882,9.884+j*4.307,-3.269,.046,alum,6)
       }
     })
   }
   phases(k,field,marquee,hotelBlade)
 }
 function tsxTower(k,t){
   const {B,R,G,face,near,label,quad,ribbon,steel,alum,glazing,fin}=t
   // Preserve the height and irregular, offset core in the CityGML tiers.
   // The podium is much deeper than the 33 repeating hotel floors.
   const plan=[[6.18,-13.47],[6.18,.006],[24.201,.006],[24.199,-5.974],
     [56.89,-6.005],[56.878,-21.157],[10.465,-21.145],[8.852,-20.388],
     [7.678,-19.124],[7.42,-18.583],[7.049,-16.922],[7.011,-13.491]]
   const black=0x161c23,gray=0x505963
   // A cooler tint for the curved blue hotel. Reuse the EDITION glass
   // shader, textures, local reflection field and program cache key.
   const source=highGlass(k)
   let blue=k.shared.tsxBlue
   if(!blue){
     blue=k.shared.tsxBlue=source.clone()
     blue.color.set(0x467eaa);blue.roughness=.179;blue.metalness=.139
     blue.name='Tempo | blue hotel glass'
     blue.onBeforeCompile=source.onBeforeCompile
     blue.customProgramCacheKey=source.customProgramCacheKey
   }
   const glass=glassWall(k,0,blue)
   function edge(i,fn){face(...plan[i],...plan[(i+1)%plan.length],fn)}
   const low=36.541,H=137.902-low
   function lowRoof(){
     // Service plinth and the thin inset winter garden above the screens.
     const rim=[[6.179,-13.475],[6.178,-.015],[24.172,-.015],[24.188,-5.976],
       [62.256,-6.034],[62.263,-21.115],[52.174,-21.155],[52.206,-29.036],
       [51.519,-29.961],[49.963,-30.532],[24.751,-30.547],[24.794,-25.212],
       [9.927,-25.254],[8.414,-24.931],[7.109,-23.985],[6.551,-23.122],[6.193,-21.814]]
     slab(k,rim,30.162,36.604,steel,gray,true)
     for(let j of [4,6,9,11,15]){
       face(...rim[j],...rim[j+1],w=>{
         if(w<1)return
         B(0,33.358,.029,w-.025,6.408,.272,gray)
         for(let i=0,n=Math.max(1,Math.round(w/2.813));i<n;i++){
           const x=w*((i+.5)/n-.5)
           B(x,33.757,.216,w/n-.077,3.071,.167,black)
           if(near)for(let j=0;j<9;j++)B(x,32.478+j*.322,.28,w/n-.102,.088,.169,alum)
         }
       })
     }
     const service=[[56.801,-7.862],[61.751,-7.876],[61.763,-19.466],[56.803,-19.473]]
     slab(k,service,36.552,45.742,steel,alum)
     G(61.751,0,-13.61,Math.PI*.5,()=>{
       for(let j=0;j<3;j++){
         const x=-3.656+j*3.699
         fin(x,41.803,.066,3.412,6.041,.262,gray)
       }
     })
     G(16.161,0,-24.988,Math.PI,()=>{
       B(0,39.583,.029,15.946,8.148,.313,gray)
       for(let j=-3;j<=3;j++)B(j*2.146,39.812,.299,1.814,1.966,.161,0x252932)
       B(0,43.673,-1.793,15.836,.277,4.116,gray)
       for(let j=1;j<6;j++)B(-7.582+j*2.502,44.078,-1.816,1.177,.652,2.851,alum)
     })
     if(near){
       for(let j=0;j<6;j++){
         const x=27.676+j*3.81
         B(x,36.973,-25.586,2.97,.868,4.283,0x7a7974)
         R(x,37.381,-26.112,x,37.492,-26.112,1.122,black,11)
       }
     }
   }
   function facade(){
     slab(k,plan,low,137.903,0x163148,steel)
     for(let i=0;i<plan.length;i++)edge(i,w=>{
       const N=Math.max(1,Math.round(w/1.463)),Y=low+H*.5
       if(i===1){
         // Southern core with the 68½ ft high mid-tower screen.
         B(0,Y,.113,w-.026,H,.209,0x4f5662)
         glass(-6.387,Y,.241,5.088,H-.088,4,33,71)
         for(let j=0;j<27;j++)B(-3.907+j*.481,Y,.267,.078,H,.147,j<13?0x363e4a:0x878984)
         for(let j=0;j<33;j++)B(-6.314,low+j*H/33,.287,5.126,.083,.098,steel)
         B(-1.887,68.532,.497,13.78,21.259,.57,black)
         label('tower',-1.887,68.533,.818,13.44,20.88,9)
       }else{
         glass(0,Y,.089,w-.024,H-.103,N,33,13+i*7)
         for(let j=0;j<N;j++){
           const x=w*(j/N-.5),m=i===5&&j%4===1
           B(x,Y,.154,m?.218:.049,H,m?.504:.093,m?black:steel)
         }
         if(w>7)for(let j=0;j<=33;j++){
           const y=low+j*H/33
           B(0,y,.119,w+.02,.082,.108,steel)
           if(near&&i<6&&j!==33)B(0,y+.153,.117,w-.034,.129,.092,0x273e51)
         }
       }
       B(0,137.891,.103,w+.027,.289,.271,alum)
     })
     // Recessed corner window at the southwest end is covered by a
     // separate luminous trim at every floor line, including on the curve.
     const bend=plan.slice(5).concat([plan[0],plan[1]])
     for(let i=1;i<bend.length;i++)face(...bend[i-1],...bend[i],w=>{
       for(let j=0;j<33;j++){
         const y=low+(j+.47)*H/33
         if(i===1){
           if(near)for(let a=1;a<9;a++)B((a/9-.5)*w,y+1.54,.367,4.443,.058,.152,gray)
           continue
         }
         quad(0,y+1.269,.186,w+.004,near?.088:.119,6,j,0,j,1)
       }
     })
   }
   function crown(){
     const ring=[[6.18,-13.47],[6.18,.003],[24.206,.013],[24.201,-8.865],
       [56.893,-8.862],[56.887,-18.227],[12.523,-18.21],[11.39,-17.564],
       [10.507,-16.392],[10.148,-15.421],[10.017,-13.477]]
     // Set the rear enclosure below the north roof sign's sight line.
     slab(k,ring,137.886,141.347,0x343844,gray,true)
     slab(k,[[24.117,-18.215],[24.125,-8.878],ring[4],ring[5]],141.316,144.611,0x343844,gray)
     B(15.189,145.397,-6.739,17.998,1.77,13.481,black)
     // Downtown, west and north faces combined span 40.32 m.
     const w=(40.32-13.927)*.5
     for(let s of [-1,1])G(6.14+w*.5,0,s===1?.118:-13.651,s===1?0:Math.PI,()=>{
       B(0,144.186,-.162,w+.177,4.792,.496,black)
       label('crown',0,144.191,.119,w,4.56)
       B(0,146.559,-.149,w+.221,.172,.589,steel)
       if(near)for(let j=-3;j<=3;j++)B(j*1.826,141.194,-.003,.101,1.992,.341,steel)
     })
     G(6.081,0,-6.762,-Math.PI*.5,()=>{
       B(0,144.182,-.146,13.931,4.778,.359,black)
       label('crown',0,144.185,.071,13.926,4.56)
       B(0,146.559,-.137,13.986,.188,.571,steel)
     })
     for(let j=0;j<8;j++){
       const x=25.777+j*4.153
       B(x,144.911,-13.482,3.491,.714,7.984,0x6b7074)
       for(let s of [-1,1])B(x,145.284,-13.469+s*1.9,2.995,.141,3.211,0x293037)
     }
     if(!near)return
     for(let x of [7.891,10.636,13.752,17.52,20.141,22.837]){
       B(x,146.49,-6.86,1.886,.59,9.403,steel)
       for(let i=0;i<3;i++)B(x,146.843,-3.853-3.121*i,1.407,.157,2.871,0x2e3138)
     }
   }
   phases(k,lowRoof,facade,crown)
 }
 function registerSquare(k,b){
   const [X,Z]=b.members['1085493'][5],[x,z]=CityGeo.rotate(X-b.x,Z-b.z,-b.ry)
   window.DuffyPalace?.placeSeat?.(x+palaceDoor,z+palaceLine)
   // The survey preserves the curve of the old corner. The renewed
   // storefront below the billboard has square glass corners at grade.
   const P=[[.03,-30.536],[.03,-.035],[37.662,-.033],[37.663,-3.45],[62.693,-3.45],[62.693,-30.52]]
   this.walk=(u,v,eye)=>{
     u-=x;v-=z
     if(u< -1.33||u>62.951||v< -32.182||v>.058)return null
     if(u>27.477&&u<51.179&&v> -31.798&&v<= -30.426)return .0265
     if(v> -30.426&&v< -2.831&&u>18.591&&u<62.671)
       return window.DuffyPalace?.walk?.(palaceDoor-u,palaceLine-v,eye)??null
     return null
   }
   this.block=(u,v,eye)=>{
     u-=x;v-=z
     if(u< -1||u>63||v< -31.6||v>0)return false
     if(u>18.512&&u<62.709&&v> -31.023&&v< -2.826){
       const q=window.DuffyPalace?.block?.(palaceDoor-u,palaceLine-v,eye)
       if(q!=null)return q
     }
     return CityGeo.contains(P,u,v)
   }
 }
 LM.tsxBroadway={phased:true,phaseMid:true,bins:['1085493'],ignoreBins:['1085493'],north:29,
   nearRange:138,midRange:518,h:146.6,init:registerSquare,
   prepareView(group,eye,site){window.DuffyPalace?.prepareView?.(group,eye,site)},
   build(k,b,lod=0){
     const [x,z]=b.members['1085493'][5]
     if(lod===2){
       k.group(x,0,z,b.ry,()=>{
         k.box(31.332,14.766,-16.304,62.627,30.452,27.985,0x3b475a)
         k.box(1.978,17.409,-15.358,6.154,35.178,30.689,0x344054)
         k.box(15.177,87.206,-6.748,17.982,118.514,13.484,0x375870)
         k.box(31.924,83.696,-13.652,49.703,108.463,15.141,0x466682)
         k.box(34.419,141.268,-13.502,44.873,6.888,9.45,0x37414c)
         k.box(6.014,144.213,-6.763,.445,4.739,13.683,0x151821)
       })
       return
     }
     prepare(k,()=>tsxAtlas(k,()=>k.group(x,0,z,b.ry,()=>{
       const t=squareKit(k,lod)
       phases(k,function eventHall(){tsxStreet(k,t)},
         function squareWall(){tsxSpectacular(k,t)},function theatreFace(){tsxPalace(k,t)},
         function blueHotel(){tsxTower(k,t)},function palace(){
           if(!lod&&window.DuffyPalace?.build)k.group(palaceDoor,0,palaceLine,Math.PI,()=>{
             window.DuffyPalace.build(k,b,lod,t)
           })
         })
     })))
   }
 }
 LM.duffyLights={...aim,phased:true,phaseMid:true,bins:[],w:84,depth:176,build(k,b,lod=0){
  if(lod===2)return
  prepare(k,function broadway(){
  k.group(b.x,0,b.z,b.ry,()=>{
   const {B,ink,R,screen,face}=tools(k,lod)
   let slot=30
   function stack(a,b,layers,base=5.33){
    for(let [top,f] of layers){
     screen([a,b],base,top,slot++,f);base=top+.39
    }
   }
   function truss(x,z,X,Z,y,h){
    face(x,z,X,Z,w=>{
     B(0,(h+y)*.5,0,w,h-y,.81,obsidian)
     if(lod)return
     for(let i=0;i<=4;i++){
      const a=(i/4-.5)*w
      B(a,(h+y)*.5,-.69,.187,h-y,1.24,gray)
      if(i<4)for(let v=y;v<h-3;v+=3.51)R(a,v,-1.32,a+w*.25,v+3.38,-1.32,.066,rail,4)
     }
    })
   }
   // West side, north of 46th: four adjoining buildings, narrow central stack.
   truss(-7.46,33.36,-12.55,12.34,17.9,34.94)
   truss(-12.35,11.91,-17.28,-7.34,12.78,30.47)
   truss(-17.5,-7.69,-19,-14.04,13.12,35.2)
   stack([-5.82,33.41],[-10.98,12.46],[[14.37,2],[34.77,15]])
   stack([-11.06,12.13],[-15.88,-7.28],[[17.08,4],[30.31,3]])
   stack([-15.97,-7.6],[-17.52,-13.91],[[14.87,0],[25.12,13],[35.01,12]])
   stack([-17.63,-14.24],[-20.73,-26.79],[[20.3,19],[33.64,17]])
   stack([-30.51,34.6],[-5.97,34.58],[[14.37,5],[26.1,11]])
   truss(-30.51,33.61,-7.12,33.61,18.5,26.12)
   stack([-20.88,-27.73],[-37.83,-27.73],[[19.33,2],[31.49,1]])
   // Neighboring signs south of the standalone 1568 Broadway stage.
   if(!LM.millerBroadway){
   stack([47.73,2.56],[47.71,20.73],[[15.94,11],[27.19,16]])
   stack([47.67,21.13],[46.21,27.35],[[16.35,20],[28.33,2]])
   stack([46.46,27.41],[49.73,33.89],[[15.42,9],[26.91,11]])
   stack([49.97,33.96],[73.29,33.98],[[16.64,1],[26.75,12]])
   truss(50.14,21.25,50.21,32.78,16.74,28.6)
   truss(51.56,32.79,73.29,32.83,16.2,26.71)
   }
   // Marriott's long LED ribbon wraps back onto both side streets.
   if(!LM.marriottMarquis){
   const marriott=[[-21.3,113.83],[7.61,113.83],[10.48,113.39],[11.92,111.64],[12.36,109.5],[10.29,87.47],[9.18,78.86],[4.23,68.42],[.97,54.05],[-.1,52.63],[-2.26,51.91],[-17.09,51.91]]
   screen(marriott,7.85,31.29,29,2)
   for(let i=1;i<marriott.length;i++)face(...marriott[i-1],...marriott[i],w=>{
    B(0,6.39,-2.46,w+.09,2.5,5.19,coal)
    if(i===5)ink(0,6.44,.17,19.6,1.46,19)
    if(!lod&&w>4)for(let x=-w*.5+.3;x<w*.5;x+=2.49){
     B(x,5.104,-.581,.633,.041,.316,0xffecd7)
     B(x,18.76,-1.4,.18,27.24,.27,obsidian)
    }
   })
   }
   // Fallback for packs without the eastern frontage and throughway.
   if(!LM.broadway1540){
   stack([47.87,51.87],[47.97,65.83],[[19.78,4],[37.21,9]])
   stack([47.98,66.1],[48.16,85.73],[[17.63,15],[32.27,3],[42.21,1]])
   stack([48.18,86.03],[48.43,102.84],[[20.65,1],[34.7,22]])
   stack([48.43,103.08],[48.45,113.54],[[21.4,8],[44.19,6]])
   stack([48.86,113.92],[68.43,113.69],[[22.3,15],[35.49,6]])
   stack([77.53,50.26],[47.91,50.56],[[14.33,1],[26.46,17]])
   truss(77.45,51.58,49.1,51.91,15,26.3)
   }
   if(!lod){
    for(let [x,z,X,Z,i] of [[47.74,3.17,47.74,20.51,18],[-6.12,32.92,-10.95,12.6,16]]){
     if(i===18&&LM.millerBroadway)continue
     face(x,z,X,Z,w=>{
      B(0,4.68,-.025,w,1.09,.6,coal);ink(0,4.661,.307,w*.66,.84,i)
      B(0,4.07,.23,w,.183,1.96,silver)
      for(let j=-5;j<=5;j++)B(w*j/11,3.947,.91,.68,.046,.126,0xf3d899)
     })
    }
   }
  })})
 }}
})()

// Broadway and Seventh Avenue above the red steps. Extend only the measured
// street faces. CitySurvey continues to supply the tower, setbacks, rooms,
// underlying solids, block cuts, height samples and entrances.
;(function northOfDuffy(){
 const {PI,sin,cos,ceil,floor,abs,min,max,hypot,atan2}=Math
 const TAU=PI*2,HALF=PI*.5
 const facades=new Set([1076193,1087187,1076195,1024779,1024778,1024777,1022688,1089850,1024793,1022690])
 const district=list=>list.some(o=>facades.has(+o.id))
 const W=1536,H=1024,cards={
    bank:[0,0,1024,108],ticker:[0,108,1024,52],sweets:[0,160,512,448],glaze:[512,160,768,448],
    slice:[1280,160,256,448],coffee:[0,608,192,192],hot:[192,608,192,192],dot:[384,608,192,192],
    ring:[604,608,128,128],cast:[576,736,192,64],logo:[768,608,192,96],order:[768,704,192,96],burger:[960,608,192,192],kk:[1152,608,384,192]
 }
 const labels=[
   ['STARBUCKS','#09533b'],['1585  BROADWAY','#191c21','#f6d6a8'],['COFFEE  &  TEA','#0d4c32'],
   ['m&m’s','#392419','#fff5db','Georgia'],['NEW YORK','#efa41d','#442317'],['1600    BROADWAY','#171821','#d5d1cb'],
   ['Krispy Kreme','#fef9e8','#c61427','Georgia'],['DOUGHNUTS','#006530'],['HOT NOW','#ee1229'],
   ['1601   B R O A D W A Y','#191b21','#f9dfbc'],['TACOS LA BROADWAY','#961922','#ffde91'],
   ['TAQUERIA   &   BAR','#105c3e','#f6dfb2'],['BURGER MAN','#d71320','#ffdf84'],
   ['FOOD COURT','#1a202b'],['BURGER  •  PIZZA  •  SHAKES','#a72016'],['TIMES  SQUARE','#102e4b'],
   ['CITY  GIFTS','#124370'],['SOUVENIRS','#87202b'],['BRILL BUILDING','#362c25','#e3c28b','Georgia'],
   ['1 6 1 9    B R O A D W A Y','#10121a','#d7bd85'],['BROADWAY  •  TICKETS','#da2e36'],
   ['FIVE GUYS','#b8141a'],['L A G O S','#17151b','#e8b566','Georgia'],['CVS pharmacy','#291f21','#ff2543']
 ]
 for(let i=0;i<labels.length;i++)cards[i]=[i%6*256,800+floor(i/6)*56,256,56]
 for(let i=0;i<4;i++)cards['n'+i]=[1024+i*128,0,128,160]
 function artwork(k,phase,texture,raster){
   const r=k.rng(158548),T=k.T,white='#fffaf0',choc='#431d0c',green='#095b35',red='#d31c25'
   const candy=['#de1630','#ffc811','#0f69df','#17a341','#e76b1f','#773623']
   let c
   const map=texture(W,H,g=>{c=g},true)
   map.name='Broadway • 47th to 49th Street';map.anisotropy=6
   function card(id,fn){
     const [x,y,w,h]=cards[id]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     c.textAlign='center';c.textBaseline='middle';fn(w,h);c.restore()
   }
   const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const dot=(x,y,R,color)=>{c.beginPath();c.arc(x,y,R,0,TAU);c.fillStyle=color;c.fill()}
   function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill()}
   function ramp(x,y,X,Y,...tones){
      const g=c.createLinearGradient(x,y,X,Y)
      tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone));return g
   }
   function type(s,x,y,h,w,col=white,font='Arial',weight='900'){
      c.font=weight+' '+h+'px '+font;c.fillStyle=col;c.fillText(s,x,y,w)
   }
   function mint(x,y,a,size,n){
      c.save();c.translate(x,y);c.rotate(a);c.scale(1,.82)
      const tone=candy[n]
      const shade=c.createRadialGradient(-size*.33,-size*.39,1,0,1,size*1.031)
      shade.addColorStop(0,'#fff6cc');shade.addColorStop(.29,tone);shade.addColorStop(.78,tone)
      shade.addColorStop(.99,'#4d2311');dot(0,0,size,shade)
      oval(-size*.293,-size*.613,size*.354,size*.123,'#fffdee80')
      type('m',0,-size*.08,size*1.27,size*1.43,white,'Georgia')
      c.restore()
   }
   function bank(){
      card('bank',(w,h)=>{
        box(0,0,w,h,ramp(0,0,w,0,'#024882','#059bbf','#017eae','#034780'))
        for(let x of [256,768])type('Morgan Stanley',x,56,61,451,white,'Arial','400')
      })
      card('ticker',(w,h)=>{
        box(0,0,w,h,'#0e1d2a')
        for(let [j,s] of ['NYC','M S','DOW','S&P','N D X'].entries()){
          let x=(j+.5)*202
          type(s,x-55,28,27,65,white)
          type(j%3?'▲ +0.8%':'▼ -0.3%',x+43,28,25,105,j%3?'#59d598':'#ff6353')
        }
      })
      for(let [i,n] of [...'1585'].entries())card('n'+i,(w,h)=>{
        box(0,0,w,h,ramp(0,0,w,h,'#151a24','#07070a','#171924'))
        type(n,65,85,141,67,ramp(0,13,0,145,'#fffacf','#ffcf60','#cb7313'),'Arial','400')
      })
      raster(c)
   }
   function sweets(){
      card('sweets',(w,h)=>{
        box(0,0,w,h,ramp(0,0,w,h,'#ffc928','#ff8b16','#ffe538'))
        for(let j=0;j<44;j++){
           const x=r()*544-16,y=r()*478-18
           if(y>77&&y<312&&x>61&&x<454)continue
           mint(x,y,-1+r()*2,16+r()*53,j%6)
        }
        c.save();c.translate(255,187);c.rotate(-.081)
        const foil=ramp(0,-93,0,88,'#351510','#743723','#4a1814','#1d0e09','#6b391e')
        box(-203,-81,406,162,foil)
        for(let i=0;i<4;i++)for(let s of [-1,1])box(s*(181+i*5),-81,2,162,'#ffc3864f')
        type('m&m’s',1,-9,109,348,'#2a0d04','Georgia')
        type('m&m’s',1,-16,109,348,white,'Georgia')
        type('M I L K    C H O C O L A T E',1,49,13,258,white)
        c.restore()
        for(let i=0;i<7;i++)mint(103+i*48,280+27*sin(i*2.17),-.74+.197*i,29+r()*12,i%6)
        box(67,345,383,62,choc);type('HELLO  NEW YORK',259,379,36,339,white)
      })
      raster(c)
   }
   function donutBox(x,y,size){
      c.save();c.translate(x,y);c.rotate(-.15);c.scale(size,size)
      box(-143,-84,292,189,'#baac99');box(-143,-84,289,182,'#d5ccc0')
      box(-146,-89,286,176,'#fffefa')
      for(let i=-12;i<=12;i++)for(let j=-7;j<=7;j++)dot(i*11,j*11,2.14,green)
      box(-118,-43,236,77,green);box(-114,-38,228,55,white)
      type('Krispy Kreme',0,-9,32,211,red,'Georgia','italic 900')
      type('D O U G H N U T S',0,25,12,169)
      box(92,44,31,31,red);type('12',107,61,21,24)
      c.restore()
   }
   function glaze(){
      card('glaze',(w,h)=>{
        box(0,0,w,h,ramp(0,0,w,h,'#d8d5d3','#fffef9','#e1e1db'))
        donutBox(184,269,1.099)
        for(let [j,label] of ['GRAB A','DOZEN','NOW'].entries()){
          type(label,543,115+108*j,j===2?128:89,362,j===2?red:green)
        }
        type('Krispy Kreme',547,422,25,239,red,'Georgia','italic 900')
      })
      card('slice',(w,h)=>{
        box(0,0,w,h,ramp(12,14,w,h,'#241a1b','#721731','#190c1e'))
        type('N E W    Y O R K',128,42,25,211)
        type('CITY',128,105,85,203)
        type('LIGHTS',128,167,71,211,'#fdf0b5')
        for(let i=0;i<28;i++){
           const x=i*10-12,h=r()*148+46
           box(x,415-h,17,h,'#172438')
           for(let j=0;j<17&&8*j<h-13;j++)box(x+4,403-8*j,4,4,j%4?'#f9a25c':'#7cd4ff')
        }
        box(117,261,28,144,'#4f1726');box(123,243,16,33,'#91372c');box(130,202,3,84,'#ffecd1')
        type('B R O A D W A Y',128,417,22,195)
      })
      raster(c)
   }
   function relief(){
      card('cast',(w,h)=>{
         box(0,0,w,h,ramp(0,0,4,h,'#43362a','#af9980','#665747','#4e4132'))
         box(0,7,w,3,'#d6c4a4');box(0,h-6,w,3,'#bea98c')
         c.save();c.translate(w*.5,h-10)
         for(let side of [-1,1]){
            c.save();c.scale(side,1)
            for(let i=0;i<5;i++){
               // Each leaf gets its own recessed shadow and pale bevel.
               const X=13+i*18,Y=-51+i*i*2.2
               for(let t of [3,0]){
                  c.beginPath();c.moveTo(0,t);c.bezierCurveTo(X*.31,-17+t,X*.81,Y-6+t,X,Y+t)
                  c.bezierCurveTo(X*.72+6,Y+20+t,X*.516,2+t,0,t)
                  c.fillStyle=t?'#32271d':ramp(0,0,X,Y,'#645342','#b3a487','#eddec1')
                  c.fill();c.lineWidth=1.3;c.strokeStyle=t?'#483729':'#decbaa';c.stroke()
               }
            }
            c.strokeStyle='#80694e';c.lineWidth=7;c.beginPath();c.arc(59,-23,18,0,TAU);c.stroke()
            c.strokeStyle='#d2c2a9';c.lineWidth=2;c.beginPath();c.arc(59,-25,18,.16,TAU-1);c.stroke()
            dot(59,-24,8,'#493929');dot(57,-25,6,'#b9a584')
            c.restore()
         }
         for(let i=-2;i<=2;i++)dot(i*5,-1-abs(i),3,'#e9d6b1')
         c.restore()
      })
   }
   function seals(){
      card('coffee',()=>{
         dot(96,96,92,white);dot(96,96,87,green);dot(96,96,71,'#0b7455')
         c.strokeStyle=white;c.lineWidth=5
         for(let n=0;n<3;n++){
           c.beginPath();c.moveTo(72+n*17,78);c.bezierCurveTo(85+n*17,66,66+n*17,67,77+n*17,50);c.stroke()
         }
         dot(131,107,18,white);dot(132,107,11,green)
         box(57,86,71,29,white);oval(92,111,36,23,white)
         oval(92,138,44,5,white);type('COFFEE',96,157,16,83)
      })
      card('hot',()=>{
         for(let [r,v] of [[92,'#e62c15'],[86,'#ffcb66'],[84,'#a8140c'],[76,'#ef3622']])dot(96,96,r,v)
         type('HOT',96,68,51,129,'#fff5bd')
         type('NOW',96,117,45,132,'#fff5bd')
         box(42,93,108,3,'#ffefa2');type('ORIGINAL',96,151,14,83)
      })
      card('dot',()=>type('m',96,72,185,163,white,'Georgia'))
      relief()
      card('ring',()=>{
         c.scale(2/3,2/3)
         dot(96,96,92,white);dot(96,96,81,'#9e4314');dot(96,93,76,'#f4a139');dot(96,92,66,'#dc7018')
         dot(96,93,30,'#844317');dot(96,96,23,'#fff5cc')
         oval(75,43,29,7,'#ffde8e')
         for(let i=0;i<49;i++)dot(96+cos(i*1.44)*56,91+sin(i*1.44)*55,3.5,i%4?'#fbd586':'#ffdeb4')
      })
      card('logo',()=>{
         c.scale(.5,.5)
         type('m&m’s',191,77,132,352,white,'Georgia')
         type('N E W   Y O R K',192,154,27,298,'#ffcf4e')
      })
      card('order',()=>{
         box(0,0,192,96,'#fcf4e6');box(5,4,182,87,'#c12729')
         type('BURGERS',96,30,34,157)
         type('&   FRIES',96,66,27,126)
      })
      card('burger',()=>{
         box(0,0,192,192,'#ac2114')
         type('DOUBLE',96,72,35,151)
         type('CHEESE',96,115,33,166)
      })
      const ads=window.Landmarks?.timesPlaza
      ads?.onCampaign?.(k,map,()=>{
         const {img}=ads.primeCampaigns(k)
         c.drawImage(img,514,514,508,508,...cards.burger)
      })
      card('kk',()=>{
         c.save();c.translate(192,94);c.rotate(-.071)
         box(-182,-67,364,143,green);box(-175,-61,350,96,white)
         type('Krispy Kreme',1,-9,58,329,red,'Georgia','italic 900')
         type('D O U G H N U T S',0,55,24,291)
         c.restore()
      })
      raster(c)
   }
   function print(start){
     return function shopNames(){
        for(let i=start;i<start+8;i++)card(i,(w,h)=>{
           const [s,col,fg,font]=labels[i]
           box(0,0,w,h,col)
           type(s,w*.5,30,i===6||i===3?45:39,w-24,fg,font,i===6?'italic 900':'900')
        })
        raster(c)
     }
   }
   for(const fn of [bank,sweets,glaze,seals,print(0),print(8),print(16)])phase(fn)
   const sign=new T.MeshBasicMaterial({map,alphaTest:.34,toneMapped:false})
   sign.userData.noShadow=true
   sign.name='Times Square north • illuminated panels'
   sign.onBeforeCompile=s=>{
     s.uniforms.sqTime=k.time||{value:0}
     s.fragmentShader='uniform float sqTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec2 st=vMapUv;
        float mode=floor(st.x);
        st.x-=mode;
        vec2 dx=dFdx(st),dy=dFdy(st);
        if(mode==1.)st.x=.0015+fract(st.x*1.5+sqTime*.072)*.6635;
        vec4 ink=textureGrad(map,st,dx,dy);
        if(mode>0.){
           float aa=1.-smoothstep(.07,.48,length(fwidth(st*vec2(1536.,1024.))));
           float y=fract(st.y*2048.);
           ink.rgb*=1.12-.125*aa*(1.-smoothstep(.07,.29,y));
           ink.rgb+=vec3(.029,.054,.069)*exp(-abs(fract(st.x*.75+st.y*.13-sqTime*.05)-.43)*41.);
        }
        diffuseColor*=ink;
     `)
   }
   return {sign,map,plane:new T.PlaneGeometry(1,1),matrix:new T.Matrix4()}
 }
 const steel=0x555e66,tin=0x989fa6,chrome=0xced1d1,bright=0xffecd1,ivory=0xf6f0da,
    midnight=0x151a22,obsidian=0x0b0e13,coal=0x282b2f,ink=0x493829,coffee=0x16402f,
    blue=0x10394b,crimson=0xa5131d,brands=[0x2158c3,0x3ba734,0xeb6722,0xe8bb0c,0xaf1721,0x5f3f2e]
 function prepare(k,near,list){
    if(!district(list)||!window.Landmarks?.timesPlaza?.houseKit)return
    window.Landmarks.timesPlaza.primeCampaigns(k)
    if(near)window.Landmarks.timesPlaza.prepareSquare(k,0)
    k.sharedSheets('north48',artwork,()=>{})
 }
 function tools(k,f,near){
   const T=k.T,house=window.Landmarks.timesPlaza.houseKit(k,f,near?0:1)
   if(!k.shared.north48)k.sharedSheets('north48',artwork,()=>{},false)
   const sheet=k.shared.north48,{plane,matrix,sign}=sheet
   const B=k.box,R=k.rod,G=k.group,{glass,smoke,lobbyGlass,display}=house
   const rich=near&&!k.eco
   function light(x,y,z,w,h,tone){
      k.night?.panel(x,y,z,w,h,tone)
      k.weather?.panel?.(x,y,z,w,h,tone)
   }
   // Repeat the two ribbon cells over a curved support using explicit
   // subranges. Different exposures and LED motion share a single atlas.
   function mark(id,x,y,z,w,h,mode=0,lo=0,hi=1){
     const [a,b,s,r]=cards[id]
     for(let i=0;i<4;i++){
       plane.attributes.uv.setXY(i,mode+(a+1.5+(i%2?hi:lo)*(s-3))/W,1-(b+(i>1?r-1.5:1.5))/H)
     }
     k.add(plane,id==='cast'?sheet.ceramic:sign,matrix.makeScale(w,h,1).setPosition(x,y,z))
   }
   function panel(id,x,y,z,w,h,tone,depth=.392,mode=2){
     B(x,y,z-depth*.5,w+.112,h+.124,depth,midnight)
     mark(id,x,y,z+.009,w,h,mode)
     if(tone)light(x,y,z+.014,w,h,tone)
     if(near)for(const s of [-1,1]){
        B(x,y+s*(h*.5+.052),z-.022,w+.157,.041,.142,tin)
        B(x+s*(w*.5+.043),y,z-.045,.037,h+.067,.152,steel)
     }
   }
   function arc(x,z,r,a,b,n,draw){
      const step=(b-a)/n,w=2*r*sin(abs(step)*.5),d=r*cos(step*.5)
      for(let i=0;i<n;i++){
        const q=a+(i+.5)*step
        G(x+d*sin(q),0,z+d*cos(q),q,()=>draw(w,i,i/n,(i+1)/n))
      }
   }
   // The existing room shader sets a virtual 7.9 m return behind the
   // survey wall. A real shallow bay holds the displays at sidewalk depth.
   function panes(x,w,h,style=4,spacing=1.657,y=.025,edge=.304,frame=coal){
      if(near)lobbyGlass(x,y+h*.5,.047,w-.039,h,style)
      else B(x,y+h*.5,.065,w-.044,h,.09,glass)
      // The grade drops about 40 cm along the 48th Street return. Extend
      // the recessed plinth below it without flattening the sidewalk.
      if(y<.11)B(x,-.347,edge*.543,w-.031,.764,edge*.839,0x35393c)
      B(x,y+.101,edge*.57,w-.017,.209,edge*.96,frame)
      B(x,y+h-.073,edge*.53,w-.028,.159,edge,frame)
      const n=Math.max(1,Math.round(w/spacing)),u=w/n
      for(let i=0;i<=n;i++){
        const a=x+i*u-w*.5
        B(a,y+h*.5,edge*.789,i%3?.054:.101,h-.044,edge*.49,frame)
        if(rich&&!(i%3))B(a+.017,y+h*.5,edge*1.046,.017,h-.112,.014,tin)
      }
      if(near){
         B(x,y+h*.77,edge*.867,w-.023,.057,.086,frame)
         B(x,y+.213,edge*1.064,w-.137,.018,.034,tin)
      }
      if(rich&&edge>.34){
         if(!sheet.glass){
            const windowGlass=sheet.glass=smoke.clone()
            windowGlass.onBeforeCompile=smoke.onBeforeCompile
            windowGlass.customProgramCacheKey=smoke.customProgramCacheKey
            windowGlass.opacity=.214
         }
         k.plane(x,y+h*.5,edge-.064,w-.042,h-.177,sheet.glass)
      }
   }
   function doors(x,span,z,h=3.03,shade=steel){
     B(x,.086,z-.047,span+.197,.124,.341,tin)
     B(x,h+.043,z-.074,span+.213,.183,.207,shade)
     B(x,h-.087,z+.014,span-.061,.063,.035,chrome)
     for(let p of [-1,0,1])B(x+.5*span*p,h*.5,z-.061,.078,h+.124,.173,shade)
     if(!near)return
     for(let s of [-1,1]){
       const u=x+s*span*.25
       B(u,.298,z+.041,span*.5-.083,.311,.034,shade)
       B(u,h-.179,z+.026,span*.5-.088,.113,.023,tin)
       B(u,1.418,z+.081,span*.5-.121,.048,.011,0xe6dfc1)
       R(x+.195*s,.767,z+.136,x+.195*s,1.592,z+.136,.018,chrome,7)
       for(const y of [.813,1.528])B(x+.195*s,y,z+.089,.025,.026,.114,steel)
       if(rich)B(u,1.65,z+.038,.216,.138,.012,0x334a66)
     }
   }
   function canopy(x,y,w,d,trim=steel){
      B(x,y,d*.5,w,.238,d,trim)
      B(x,y+.122,d-.069,w+.063,.074,.254,tin)
      B(x,y-.131,d-.086,w+.025,.052,.17,coal)
      if(!near)return
      B(x,y-.125,d*.43,w-.139,.032,d*.63,0x777678)
      const n=ceil(w/1.4)
      for(let j=0;j<n;j++){
         const u=x+(j+.5-n*.5)*w/n
         B(u,y-.164,d*.681,.289,.025,.12,bright)
         if(j%3===1)R(u,y+.116,d-.238,u,y+.845,.079,.033,steel,5)
      }
   }
   function ribs(x,y,w,h,n,v,mat=steel){
      for(let i=0;i<n;i++)B(x+(i-(n-1)*.5)*w/n,y,v,.062,h,.119,mat)
   }
   return {T,k,f,sheet,B,G,R,house,glass,smoke,display,near,rich,mark,light,panel,arc,panes,doors,canopy,ribs}
 }
 // The curved ends of 1585 follow the original two short arc chains in
 // the footprint. Their radii are 3.97 and 3.84 m. Each display bridges
 // the chord joints so an angled walk never opens a slit in the LEDs.
 function bankCorner(t,south){
    const {B,G,R,arc,mark,near,rich,light,house}=t
    const [x,z,r,a,b,n]=south?[-23.798,-4.247,4.122,-2.67,.452,14]:[25.287,-3.499,3.989,-.76,1.18,9]
    arc(x,z,r,a,b,n,(w,i,u,v)=>{
       B(0,11.811,-.032,w+.015,14.194,.161,midnight)
       B(0,-.237,.036,w+.049,.546,.12,coal)
       if(near){
         house.lobbyGlass(0,2.431,.006,w+.008,4.779,south?9:4,i,n)
         B(-w*.491,2.379,.049,.061,4.722,.123,steel)
         B(0,.183,.07,w+.033,.342,.092,steel)
       }
       B(0,4.564,.131,w+.101,.241,.436,tin)
       B(0,4.437,.232,w+.084,.055,.171,bright)
    })
    arc(x,z,r+.252,a,b,n,(w,i,u,v)=>{
       for(let j=0;j<10;j++){
          const y=5.441+j*1.337
          mark('bank',0,y,0,w+.015,1.34,2,u*.5,v*.5)
       }
       if(near){
          B(0,4.732,-.126,w+.039,.086,.34,obsidian)
          B(0,18.177,-.099,w+.048,.127,.299,tin)
          if(!(i%3))B(-w*.494,11.459,.017,.029,13.44,.034,steel)
       }
       if(i%4===1)light(0,11.429,.03,w*3.43,11.6,0x36a0ff)
    })
    if(south)for(const angle of [-1.949,-.69]){
       G(x+(r+.094)*sin(angle),0,z+(r+.094)*cos(angle),angle,()=>{
          R(0,2.865,-.023,0,2.865,.149,.904,coffee,near?22:10)
          mark('coffee',0,2.865,.161,1.817,1.817)
          light(0,2.865,.163,1.785,1.785,0x80c796)
          if(rich){
             B(0,1.491,.036,1.343,.338,.136,coffee)
             mark(0,0,1.491,.108,1.27,.292)
          }
       })
    }
 }
 function bankStreet(t){
    const {B,R,k,f,near,rich,light,panes,doors,ribs,mark,canopy}=t
    const w=f.w
    for(let d of [-1,1])panes(d*w*.25,w*.5-.068,4.79,d>0?9:4,1.884,.019,.253,steel)
    const cafe=w*.5-9.113
    B(cafe,3.907,.303,14.014,.775,.22,coffee)
    mark(0,cafe,3.913,.424,6.911,.679)
    light(cafe,3.9,.439,6.711,.678,0x77b09a)
    for(let a of [cafe,-w*.5+6.204])doors(a,3.217,.369,3.354)
    B(0,5.241,.144,w-.011,.833,.31,tin)
    B(0,14.403,.167,w-.019,17.483,.41,0x858c90)
    B(0,26.913,.151,w-.035,7.483,.376,tin)
    for(let n=0;n<3;n++){
       const y=6.93+n*6.869
       B(0,y,.381,w-.023,2.331,.071,0x202c39)
       if(near){
          ribs(0,y,w-.075,2.238,39,.449,steel)
          B(0,y-1.184,.412,w-.084,.063,.182,chrome)
          if(n<2)B(-5.811,y,.416,w-16.8,.218,.035,0xb1a599)
       }
    }
    if(near){
       for(let i=-10;i<=10;i++){
          const x=i*w/22
          B(x,14.076,.388,.021,17.035,.024,0x575960)
          B(x,26.981,.36,.024,7.311,.029,0x555f68)
       }
       canopy(-w*.5+6.204,3.829,10.419,1.944)
    }
    // The angled side monitor is tied back at three levels.
    const x=w*.5-5.988
    B(x,22.571,.648,10.904,11.986,.666,coal)
    for(let j=0;j<7;j++)mark('bank',x,17.642+1.658*j,.987,10.712,1.663,2,0,.5)
    light(x,22.587,1,10.717,11.374,0x45a3fa)
    if(rich)for(let j=0;j<3;j++){
       if(j!==1)B(x,16.531+6.035*j,.855,11.071,.076,.468,tin)
       R(x-5.392,16.55+j*5.73,.884,x-7.143,16.928+j*5.73,.096,.068,steel,6)
    }
 }
 function bank(t){
    const {k,B,R,G,house,f,near,rich,mark,light,panel,panes,doors,canopy}=t
    const w=f.w
    if(w>60){bankStreet(t);return}
    for(let n=-1;n<=1;n++)panes(n*w/3,w/3-.046,5.12,n<0?9:4,1.656,.012,.291,steel)
    B(0,17.557,.063,w-.035,24.986,.14,0x717c82)
    B(0,11.405,.19,w-.041,11.932,.12,0x172832)
    B(0,4.92,.244,w-.038,.511,.356,tin)
    B(0,4.649,.314,w-.082,.041,.271,bright)
    if(near){
       canopy(1.882,4.386,15.122,1.946)
       for(let u of [-16.25,-1.433,4.687,17.913])doors(u,3.07,.416,3.133)
       panel(1,1.771,3.882,.462,6.739,.559,0xffddb1,.177,0)
       for(let i=-4;i<=4;i++){
          const x=i*4.81
          B(x,8.572,.31,.497,16.984,.447,tin)
          B(x,2.39,.539,.359,4.561,.023,chrome)
          B(x,2.351,.565,.027,4.487,.039,steel)
          if(rich)for(let z of [.216,.389])B(x-.252,2.391,z,.019,4.134,.041,coal)
       }
       for(let y of [8.823,12.316,15.803,17.295])B(0,y,.307,w-.041,.122,.156,steel)
    }
    for(let j=0;j<3;j++){
       const y=19.58+j*3.996
       panel('bank',0,y,.978,w-.439,3.189,0x47b6fe,.837)
       if(near){
          B(0,y-1.846,.277,w-.066,.393,.398,0x182631)
          B(0,y-1.656,.889,w-.484,.037,.267,0x3e697d)
          for(let i=-3;i<=3;i++)B(i*5.907,y,.997,.011,3.18,.021,0x0e538a)
       }
    }
    for(let i=-1;i<=1;i++)mark('ticker',i*(w-.154)/3,16.883,.76,(w-.154)/3,.705,1)
    B(0,16.884,.445,w-.052,.855,.598,coal)
    // As in the built frontage, the black address blades read in unison
    // from 47th Street. The backs carry individual slim light lines.
    for(let i=0;i<9;i++){
       const x=(i-4)*4.707
       G(x,0,1.923,-1.314,()=>{
          B(0,10.447,0,3.154,11.338,.227,obsidian)
          if(i<4)mark('n'+i,1.134,6.561,.122,.934,2.737)
          B(1.568,10.457,0,.109,11.519,.281,tin)
          B(1.619,10.477,.081,.028,11.411,.12,bright)
          if(near){
             B(-1.527,10.352,.148,.059,10.959,.091,steel)
             B(.073,16.172,0,3.232,.11,.31,chrome)
             for(let j=0;j<3;j++)B(.026,9.719+j*2.54,.121,2.991,.028,.023,0x4f5864)
          }
       })
    }
    k.phases(()=>bankCorner(t,true),()=>bankCorner(t,false))
 }
 // The Broadway storefront wraps three public faces. The five stacked
 // lentils are physical lenses with individually cast raised letters.
 function buttonLetter(T){
    const q=new T.Shape()
    q.moveTo(-.66,-.39);q.lineTo(-.66,-.304);q.lineTo(-.58,-.304);q.lineTo(-.58,.255)
    q.lineTo(-.66,.255);q.lineTo(-.66,.337);q.lineTo(-.365,.372);q.lineTo(-.365,.254)
    q.bezierCurveTo(-.281,.406,-.055,.419,.037,.255)
    q.bezierCurveTo(.191,.44,.568,.458,.568,.115)
    q.lineTo(.568,-.304);q.lineTo(.654,-.304);q.lineTo(.654,-.39);q.lineTo(.289,-.39)
    q.lineTo(.289,-.304);q.lineTo(.355,-.304);q.lineTo(.355,.097)
    q.bezierCurveTo(.355,.279,.126,.31,.112,.101)
    q.lineTo(.112,-.304);q.lineTo(.183,-.304);q.lineTo(.183,-.39);q.lineTo(-.17,-.39)
    q.lineTo(-.17,-.304);q.lineTo(-.098,-.304);q.lineTo(-.098,.097)
    q.bezierCurveTo(-.098,.279,-.361,.314,-.361,.094)
    q.lineTo(-.361,-.304);q.lineTo(-.281,-.304);q.lineTo(-.281,-.39);q.closePath()
    return new T.ExtrudeGeometry(q,{curveSegments:5,depth:.066,steps:1,bevelEnabled:false})
 }
 function candyTower(t){
    const {k,T,B,G,R,near,rich,light,mark,panel,f,sheet}=t
    const start=-f.w*.5
    // The panel sits diagonally across the roof of the two-storey case.
    G(start+5.94,0,-3.661,-.713,()=>{
       panel('sweets',0,21.802,0,15.969,14.322,0xffbd55,.884)
       B(0,14.467,-.514,16.222,.317,1.268,steel)
       for(let s of [-1,1]){
          B(s*8.065,21.74,-.465,.172,14.851,1.037,coal)
          B(s*8.129,21.74,.041,.044,14.799,.129,tin)
       }
       if(near)for(let j=-2;j<=2;j++){
          B(j*3.624,21.797,-1.06,.186,14.497,.249,steel)
          R(j*3.624,25.21,-1.067,j*3.624,14.44,-4.181,.101,steel,6)
       }
    })
    G(start-.137,0,.362,-.715,()=>{
       B(0,8.689,-.159,.419,11.303,.303,steel)
       const glyph=near?(sheet.mold??=buttonLetter(T)):null
       const colors=[0xc51321,0xffc41a,0xed6a10,0x39a232,0x1552c7]
       for(let i=0;i<5;i++){
          const y=4.347+2.228*i
          R(0,y,-.474,0,y,.073,1.056,steel,near?24:12)
          R(0,y,.067,0,y,.131,1.011,chrome,near?24:12)
          if(near){
             k.sphere(0,y,.102,.988,.981,.274,colors[i])
             k.add(glyph,ivory,sheet.matrix.makeScale(.873,.914,1).setPosition(0,y-.084,.312))
             if(rich)k.sphere(-.287,y+.621,.289,.233,.067,.031,bright)
          }else{
             R(0,y,.123,0,y,.29,.992,colors[i],12)
             mark('dot',0,y-.147,.296,1.51,1.52)
          }
          if(i%2===0)light(0,y,.399,1.86,1.86,colors[i])
       }
    })
 }
 function candyStock(t,x,y,z,seed){
    const {B,R,near,rich,mark}=t
    B(x,y+1.244,z,3.007,2.512,.12,ink)
    for(let i=-5;i<=5;i++){
       const u=x+i*.246,col=brands[(i+seed+6)%6]
       if(rich){
          R(u,y+.395,z+.162,u,y+2.295,z+.162,.112,col,9)
          B(u-.035,y+1.34,z+.271,.018,1.816,.014,0xe4d4c6)
          B(u,y+.624,z+.274,.136,.101,.018,ivory)
          B(u,y+.368,z+.173,.141,.076,.157,tin)
          B(u,y+.263,z+.213,.093,.149,.05,steel)
       }else B(u,y+1.347,z+.081,.222,1.944,.195,col)
    }
    B(x,y+1.161,z+.279,2.946,.242,.051,ink)
    B(x,y+.113,z+.156,2.971,.2,.205,ivory)
    B(x,y+2.371,z+.142,2.989,.182,.26,steel)
    if(near){
       B(x,y+2.467,z+.169,2.934,.044,.22,bright)
       mark(3,x,y+1.161,z+.312,1.139,.208)
    }
 }
 function sweetShop(t){
    const {B,k,G,R,rich,near,f,house,panes,doors,mark,light}=t
    const south=cos(f.ry)>.84,west=sin(f.ry)<-.85,w=f.w,n=6,u=w/n
    const fg=0x697881,grey=0x525d67
    panes(0,w-.054,4.674,2,w/18,.022,.554,fg)
    panes(0,w-.044,6.047,0,w/18,5.433,.529,fg)
    B(0,5.021,.194,w-.014,.716,.611,grey)
    B(0,11.891,.247,w-.021,.836,.617,fg)
    B(0,13.374,.116,w-.033,2.102,.347,0x526069)
    B(0,14.371,.218,w-.045,.169,.607,tin)
    for(let y of [4.734,5.293,11.548,12.265])B(0,y,.525,w-.037,.064,.118,tin)
    const main=south?1:west?4:1,secondary=south?4:west?1:4
    if(near){
       for(let j=0;j<19;j++){
          const x=(j-9)*w/18
          B(x,9.447,.558,.061,8.991,.067,tin)
          B(x,5.017,.521,.067,.462,.084,tin)
       }
    }
    for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*u
       const col=brands[(i+(south?1:west?2:3))%6]
       B(x,8.719,.141,1.121,4.862,.179,col)
       B(x,10.973,.25,1.189,.14,.226,chrome)
       B(x,6.372,.238,1.243,.174,.197,steel)
       if(near){
          const lens=brands[(i+(west?1:4))%6]
          B(x+.386,8.799,.248,.221,4.118,.04,0xf2bb7d)
          B(x-1.713,6.191,.218,1.776,.42,.238,ink)
          for(let j=0;j<6;j++)for(let row=0;row<3;row++){
             const shade=brands[(i+j+row*2)%6]
             B(x-2.327+j*.252,6.52+row*.214,.234,.173,.187,.157,shade)
          }
          R(x,8.762,.221,x,8.762,.298,.977,lens,16)
          mark('dot',x,8.605,.307,1.478,1.478)
          B(x,10.688,.387,u-.351,.112,.062,bright)
       }
       if(i===main||i===secondary){
          const doorH=i===main?3.573:3.268
          doors(x,u*.602,.621,doorH,fg)
          B(x,4.102,.558,u-.337,.897,.278,ink)
          mark(i===main?3:south?5:4,x,4.097,.707,u-.604,.799)
          light(x,4.108,.715,u-.884,.709,0xffb978)
          continue
       }
       if((i===2||i===5)&&near)k.phases(()=>candyStock(t,x,.371,.094,i))
       else{
          B(x,1.237,.206,u*.753,.414,.219,col)
          B(x,1.462,.247,u*.79,.081,.277,bright)
          if(near){
             for(let j=-2;j<=2;j++){
                const q=x+j*.603
                B(q,1.806+.092*sin(j),.212,.467,.601+.149*sin(j),.217,brands[(i+j+3)%6])
                B(q,1.823,.33,.412,.154,.029,ivory)
                if(rich)mark('dot',q,1.991,.328,.244,.239)
             }
             B(x,2.757,.206,u*.627,.634,.082,ink)
             mark(4,x,2.757,.257,u*.578,.533)
          }
       }
    }
    if(south){
       // Ribbed half-cylinder entrance canopy and the soffit below it.
       const x=-w*.5+u*(main+.5)
       B(x,3.702,1.23,8.997,.064,1.794,steel)
       for(let j=0;j<=10;j++){
          const X=x+(j-5)*.882
          for(let a=0;a<5;a++){
            const v=a*.3
            R(X,3.736+.628*cos(v),.515+1.665*sin(v),
              X,3.736+.628*cos(v+.3),.515+1.665*sin(v+.3),.031,chrome,5)
          }
       }
       B(x,3.794,2.151,8.974,.14,.089,chrome)
       k.phases(()=>candyTower(t))
    }
    if(west){
       G(-w*.257,0,.33,-.026,()=>house.display(0,23.603,.004,10.613,17.55,59,1))
    }else if(!south){
       G(5.46,0,.217,.131,()=>house.display(0,23.44,.005,11.625,17.835,3,1))
       panelBand(t,w)
    }
 }
 function panelBand(t,w){
    const {B,mark,near}=t
    B(0,12.761,.587,w-.467,2.184,.288,ink)
    mark('logo',0,12.761,.746,5.856,2.022)
    if(near)for(let s of [-1,1])for(let j=0;j<7;j++){
       const u=s*(3.932+j*1.661)
       B(u,12.763,.756,1.504,.836,.172,brands[(j+(s>0?0:2))%6])
       mark('dot',u,12.644,.859,.866,.909)
    }
 }
 // The W 48th flagship wraps a 7.43 m surveyed arc. The close display
 // case holds trays, steel shelves and a clear sloped sneeze guard.
 function pastryCase(t,x){
    const {B,k,T,rich,sheet,smoke}=t
    B(x,.639,.209,3.756,.886,.282,0xe0d9c4)
    B(x,1.114,.273,3.799,.085,.404,chrome)
    B(x,1.719,.266,3.805,.092,.352,tin)
    B(x,1.652,.326,3.597,.03,.119,bright)
    if(!rich)return
    const ring=sheet.pastry??=new T.TorusGeometry(.071,.028,5,9)
    const matrix=sheet.matrix
    for(let j=0;j<2;j++){
       const y=1.177+j*.237
       B(x,y,.26,3.721,.026,.304,steel)
       for(let i=-7;i<=7;i++){
          const u=x+.234*i
          matrix.makeRotationX(-1.089).setPosition(u,y+.064,.276)
          k.add(ring,[0xc9802e,0x784127,0xe8c697,0xb5444d,0xe29551][(7+i+2*j)%5],matrix)
       }
    }
    for(let i of [-1,0,1])B(x+1.849*i,1.403,.434,.037,.554,.058,tin,0,-.107)
    k.plane(x,1.418,.447,3.689,.589,smoke,0,-.107)
 }
 // A lit conveyor doubles back over the W48th entrances. Build one
 // continuous folded metal channel in the facade plane so the mitres
 // remain watertight from below. Space the lamps by travelled distance.
 function conveyor(t,x,w,corner){
    const {k,T,house,rich,mark,sheet}=t,l=x-w*.5+.012,r=x+w*.5-.012
    const way=corner?
      [[l,5.553],[l+.895,5.553],[l+.895,3.766],[r,3.766]]:
      [[l,3.764],[l+1.21,3.764],[l+1.21,2.825],[l+3.118,2.825],
       [l+3.118,5.177],[l+4.976,5.177],[l+4.976,3.294],
       [r-.541,3.294],[r-.541,4.768],[r,4.768]]
    const path=[],m=rich?6:3,fillet=.42
    let run=0
    function vertex(x,y,a,b){
       const prev=path.at(-1)
       if(prev)run+=hypot(x-prev.x,y-prev.y)
       path.push({x,y,a,b,run})
    }
    vertex(...way[0],1,0)
    for(let j=1;j<way.length-1;j++){
       const [x,y]=way[j],[u,v]=way[j-1],[U,V]=way[j+1]
       const a=Math.sign(x-u),b=Math.sign(y-v),c=Math.sign(U-x),d=Math.sign(V-y)
       for(let i=0;i<=m;i++){
          const sa=sin(HALF*i/m),ca=cos(HALF*i/m)
          vertex(x+fillet*(a*(sa-1)+c*(1-ca)),y+fillet*(b*(sa-1)+d*(1-ca)),a*ca+c*sa,b*ca+d*sa)
       }
    }
    vertex(...way.at(-1),1,0)
    const cross=(p,q,z)=>[p.x-p.b*q,p.y+p.a*q,z]
    function mesh(h,z,back,mat){
       const pos=[],ix=[]
       function face(a,b,c,d){
          const n=pos.length/3;pos.push(...a,...b,...c,...d)
          ix.push(n,n+1,n+2,n,n+2,n+3)
       }
       for(let i=1;i<path.length;i++){
          const p=path[i-1],q=path[i]
          const a=cross(p,-h,z),b=cross(q,-h,z),c=cross(q,h,z),d=cross(p,h,z)
          face(a,b,c,d)
          if(back){
             const A=cross(p,-h,back),B=cross(q,-h,back),C=cross(q,h,back),D=cross(p,h,back)
             face(A,B,b,a);face(d,c,C,D);face(D,C,B,A)
             if(i===1)face(A,a,d,D)
             if(i===path.length-1)face(b,B,C,c)
          }
       }
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
       geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length*2/3),2))
       geo.setIndex(ix);geo.computeVertexNormals()
       k.add(geo,mat,sheet.matrix.identity())
    }
    mesh(.319,.824,.514,chrome)
    mesh(.272,.835,0,house.white)
    const count=Math.round(run/.666)
    for(let i=0,j=1;i<count;i++){
       const d=(i+.5)*run/count
       while(path[j].run<d)j++
       const u=path[j-1],v=path[j],a=(d-u.run)/(v.run-u.run)
       mark('ring',u.x+(v.x-u.x)*a,u.y+(v.y-u.y)*a,.846,.438,.438)
    }
 }
 function doughnuts(t){
    const {k,f,B,G,near,house,rich,panes,doors,mark,arc,light}=t
    const cx=-4.24,cz=-7.1,ra=7.591,a=-1.533,b=-.293
    function boxOffice(x,w,corner){
       const z=corner?.623:.514
       panes(x,w,5.031,33,w/(corner?8:7),.029,.564,tin)
       B(x,5.682,.161,w-.046,1.311,.269,0x8a8d89)
       B(x,7.367,.061,w-.039,2.052,.153,0x153039)
       B(x,6.362,.259,w-.049,.151,.503,chrome)
       if(near){
          const n=corner?8:7
          for(let i=0;i<n;i++){
             const u=x+(i-(n-1)*.5)*w/n
             if(rich)k.plane(u,7.437,.173,w/n-.063,1.937,house.smoke)
             B(u-w/n*.5+.008,7.427,.213,.057,2.013,.129,steel)
          }
          // The return has perforated louvres above the pot racks.
          for(let i=0;i<7;i++)B(x,4.193+i*.093,z-.087,w-.113,.027,.112,chrome)
       }
       if(near){
          const offset=corner?2.619:-3.367
          const u=corner?x-2.591:x+2.918
          k.phases(()=>pastryCase(t,x+offset))
          // Suspended red tube lights against the glass, above counter level.
          for(let s of [-1,1])B(u+s*.629,3.341,.622,.021,1.817,.021,coal)
          mark('hot',u,2.018,.654,1.646,1.812,2)
          light(u,2.018,.672,1.61,1.72,0xff5632)
          for(let j=-1;j<=1;j++){
             B(x+offset+1.158*j,3.264,.212,1.073,.744,.136,obsidian)
             mark(j?7:6,x+offset+1.158*j,3.511,.291,1,.189)
             for(let i=0;i<5;i++)B(x+offset+1.158*j-.076,3.037+i*.075,.295,.677+.113*sin(i*j+4),.017,.017,bright)
          }
       }
       conveyor(t,x,w,corner)
    }
    boxOffice(0,f.w,false)
    G(-11.668,0,-6.805,-1.678,()=>{
       boxOffice(-6.939,13.875,true)
       B(-8.448,14.326,.587,16.946,11.328,1.209,midnight)
       mark('glaze',-8.443,14.289,1.201,16.831,11.108,2,.012,.487)
       light(-8.443,14.289,1.211,16.826,11.103,0xf4cb9d)

    })
    arc(cx,cz,ra,a,b,near?10:6,(w,i,u,v)=>{
       if(near)house.lobbyGlass(0,2.516,.03,w+.013,5.016,33,i,10)
       else B(0,2.516,.181,w+.024,5.016,.098,0x244540)
       B(-w*.5,2.666,.151,.075,5.236,.261,tin)
       B(0,-.364,.139,w+.042,.813,.143,coal)
       B(0,.196,.139,w+.039,.322,.146,tin)
       B(0,5.598,.183,w+.069,1.445,.308,tin)
       B(0,7.418,.137,w+.059,2.284,.131,0x17232c)
       B(0,3.761,.586,w+.091,.624,.289,chrome)
       B(0,3.761,.734,w+.089,.557,.023,house.white)
       mark('ring',0,3.76,.758,.42,.42)
       if(near){
          B(-w*.5,7.459,.236,.038,2.211,.101,steel)
          if(rich)k.plane(0,7.442,.222,w+.006,1.977,house.smoke)
       }
       if(rich){
          B(0,3.334,.154,w+.053,.107,.148,steel)
          B(0,6.366,.167,w+.047,.077,.108,chrome)
       }
    })
    G(cx+ra*sin(-.915),0,cz+ra*cos(-.915),-.915,()=>{
       doors(0,3.596,.268,3.213,tin)
       B(0,4.016,.661,4.101,1.273,.186,coffee,0,0,.073)
       mark('kk',0,4.036,.772,4.442,2.223)
       light(0,4.02,.783,4.164,1.743,0xffb07f)
    })
    arc(cx,cz,ra+1.042,a,b,near?12:7,(w,i,u,v)=>{
       B(0,14.296,-.489,w+.01,11.447,.93,midnight)
       mark('glaze',0,14.289,0,w+.006,11.111,2,.494+u*.505,.494+v*.505)
       B(0,8.674,-.313,w+.024,.122,.741,steel)
       if(i===3)light(0,14.274,.003,9.748,10.884,0xf8e9df)
    })
    B(.168,14.296,.616,13.286,11.448,1.084,midnight)
    mark('glaze',.168,14.289,1.171,13.197,11.111,2,.012,.487)
    light(.168,14.298,1.182,13.174,11.082,0xffeee2)

 }
 function hotel(t){
    const {B,f,near,rich,mark,light,panes,canopy,doors,panel,G}=t
    const w=f.w,entry=w<16
    panes(0,w,4.937,4,1.664,.018,.314,tin)
    B(0,7.876,.115,w-.031,5.461,.35,0x605345)
    B(0,5.139,.264,w-.043,.247,.31,tin)
    if(entry){
       canopy(0,4.197,w-.14,3.572,0x695745)
       mark(9,0,4.202,3.604,w-.526,.466)
       if(near)for(let x of [-2.92,2.92])doors(x,3.295,.416,3.867,0x7e6957)
       for(let i=-4;i<=4;i++)B(i*1.443,7.846,.395,.129,5.347,.363,0x988071)
       panel(9,0,8.314,.636,w-.319,1.714,0xffd69a)
    }else{
       if(near)doors(-6.806,3.21,.44)
       panel(15,-5.973,4.411,.557,10.282,.873,0xffddbe)
       panel(20,6.373,4.411,.531,10.289,.871,0xffad92)
       G(4.218,0,.231,.144,()=>panel('slice',0,13.799,1.318,10.037,16.925,0xff7799,.744))
       if(rich)for(let i=0;i<5;i++){
         B(6.38+(i-2)*1.86,2.072,.344,1.576,2.335,.192,coal)
         mark('slice',6.38+(i-2)*1.86,2.079,.45,1.454,2.189)
       }
    }
 }
 // A shop window is either merchandise, a kitchen pass or a counter.
 // Narrow lots retain their door bank. No added bins or collision bodies.
 function cabinet(t,x,y,width,merch){
    const {B,mark,rich}=t
    B(x,y+.358,.177,width,.716,.224,merch?0x755841:tin)
    B(x,y+.734,.212,width+.053,.047,.291,merch?ink:steel)
    const n=merch?5:3
    if(merch){
       for(let row=0;row<3;row++){
          B(x,y+.962+row*.342,.163,width-.027,.071,.182,ink)
          for(let j=0;j<n;j++){
             const u=x+(j-2)*width/n
             const color=[0x1d385d,0x9e2127,0xe4dbcf,0x243544,0x984433][(j+row*2)%5]
             if(!rich)B(u,y+1.081+row*.342,.176,width/n*.77,.154,.177,color)
             else for(let h=0;h<3;h++)B(u,y+1.035+h*.064+row*.342,.176,width/n*.79,.057,.173,color)
          }
       }
       mark(16,x,y+.423,.295,width*.83,.361)
    }else{
       for(let i=0;i<n;i++){
         const u=x+(i-1)*width/n
         B(u,y+.922,.125,.349,.411,.103,coal)
         B(u,y+.969,.191,.279,.172,.062,0x4b6e8d)
         if(rich){
            B(u,y+1.128,.168,.419,.061,.131,chrome)
            B(u,y+.802,.257,.173,.062,.083,coal)
         }
       }
       B(x,y+.523,.291,width-.036,.037,.019,0xe4dbca)
       B(x,y+.273,.294,width-.042,.041,.021,0xe4dbca)
    }
 }
 function checkers(t,x,w,y){
    const {B,near,rich}=t
    B(x,y,.472,w,.374,.071,ivory)
    const n=near?Math.round(w/(rich?.225:.321)):ceil(w/.493)
    for(let i=0;i<n;i++)B(x+(i+.5-n*.5)*w/n,y+.093*(i%2?1:-1),.516,w/n-.007,.178,.023,crimson)
 }
 function shops(t){
    const {B,R,G,k,f,near,rich,mark,light,panel,panes,doors,canopy,house}=t
    const id=+f.id,w=f.w
    const five=id===1022688,lagos=id===1022690,burger=id===1024778
    const taco=id===1024779&&sin(f.ry)<-.84&&w>16
    const narrow=w<9,back=cos(f.ry)<-.897
    const units=taco?2:w>16&&!five&&!burger?2:1
    for(let j=0;j<units;j++){
       const u=w/units,x=(j+(1-units)*.5)*u
       const grill=taco&&j===0
       const name=five?21:lagos?22:grill?10:burger?(back?13:12):taco?16:
          id===1024777?17:id===1089850?15:back?17:16
       const dining=five||burger||grill||lagos
       const paint=five?crimson:lagos?obsidian:grill?0x7c151b:burger?0x872727:midnight
       const trim=five?ivory:lagos?0xc39964:grill?0xd7a140:burger?0xeab34d:tin
       const y=five?4.431:3.775
       panes(x,u-.112,y,dining?(lagos?4:grill?9:17):2,1.448,.018,.435,paint)
       B(x,y+.531,.151,u-.031,1.154,.403,paint)
       B(x,y+.015,.347,u-.013,.048,.214,trim)
       B(x,y+1.079,.327,u-.026,.057,.226,trim)
       const faceW=min(u-.43,lagos?4.184:grill?9.741:7.571)
       mark(name,x,y+.52,.367,faceW,.919)
       light(x,y+.52,.378,faceW,.808,dining?0xf09471:0x9ebae4)
       if(near){
         const left=x-u*.5,right=x+u*.5
         const offset=grill?.613:five?u*.5-2.46:0
         doors(x+offset,min(3.193,u*.407),.478,3.09,trim)
         for(const s of [-1,1]){
            B(x+s*(u*.5-.132),2.181,.319,.221,4.346,.361,paint)
            B(x+s*(u*.5-.129),1.884,.514,.061,3.43,.038,trim)
         }
         if(u>8.583)for(let s of [-1,1]){
            if(five&&s>0)continue
            const a=x+s*u*.305
            cabinet(t,a,.137,min(2.947,u*.223),!dining)
            if(dining){
               B(a,2.934,.198,2.712,.881,.102,midnight)
               for(let q=-1;q<=1;q++){
                  const code=five||burger?(q===0?'burger':q===1?'order':14):grill?11:22
                  mark(code,a+q*.873,2.941,.263,.798,code==='burger'?.776:.414)
               }
            }
         }
         if(five||burger){
            checkers(t,x,u-.233,y-.256)
            for(const s of [-1,1]){
               if(five&&s===1)continue
               const q=x+s*(u*.5-1.094)
               B(q,1.631,.214,1.452,2.256,.196,paint)
               mark('burger',q,1.948,.318,1.336,1.342)
               mark('order',q,1.01,.319,1.334,.551)
            }
         }
         if(grill||lagos){
            canopy(x,3.514,u-.142,1.32,paint)
            B(x,3.473,1.33,u-.199,.408,.119,trim)
            mark(grill?11:22,x,3.468,1.398,u*.409,.367)
            // Enamel blade, steel arm, bronze lamps and the shade valance.
            G(right-.354,0,.989,HALF,()=>{
               B(0,4.751,0,1.684,1.493,.139,paint)
               B(0,5.569,0,1.966,.108,.142,trim)
               for(const dir of [-1,1])G(0,0,dir*.075,dir>0?0:PI,()=>{
                  mark(name,0,4.826,0,1.575,.639)
                  if(grill)mark(11,0,4.274,.008,1.421,.352)
               })
            })
            for(let i=0;i<16;i++)B(x+(i-7.5)*(u-.263)/16,3.207,1.278,(u-.31)/16,.169,.098,i%2?paint:trim)
            for(let a of [left+.596,right-.596]){
               R(a,2.429,.452,a,2.677,.452,.126,bright,8)
               R(a,2.673,.452,a,2.75,.452,.173,trim,8)
               B(a,2.79,.356,.127,.229,.187,paint)
            }
         }
         if(rich){
            B(x,y-.048,.317,u-.573,.085,.232,coal)
            for(let i=0,n=ceil(u/1.227);i<n;i++)B(x+(i+(1-n)*.5)*u/n,y-.094,.367,.299,.019,.061,bright)
         }
       }
       if(!lagos&&!five)for(let j=0;j<2;j++){
          const z=j?.212:.142
          B(x,f.h-.485+j*.217,z,u-.051,.216,.234,j?steel:ink)
       }
    }
    if(five){
       B(0,5.838,.161,w-.025,.604,.214,0xb99773)
       B(0,6.106,.234,w-.053,.081,.256,ivory)
       if(sin(f.ry)<-.972){
          G(w*.5-.963,0,.916,HALF,()=>{
             B(0,6.972,0,1.574,4.347,.264,crimson)
             for(let s of [-1,1])G(0,0,s*.146,s===1?0:PI,()=>{
                mark('burger',0,7.936,0,1.436,1.436)
                mark(21,0,6.694,.006,1.464,.694)
                mark('order',0,5.723,.004,1.419,.693)
             })
          })
       }
    }
    if(taco){
       // Shoulder sign above the glass cornice, on a return structure with
       // bolted outriggers. Keep it beyond the eastern candy wall.
       G(-4.871,0,.543,-.037,()=>{
          house.display(0,15.768,.688,12.167,6.784,14,1)
          if(near)for(let x of [-5.161,-2.574,0,2.574,5.161]){
             B(x,15.716,.208,.163,7.628,.218,steel)
             R(x,13.591,.044,x,12.007,.749,.066,tin,6)
          }
       })
    }else if(id===1089850&&w>18){
       G(2.117,0,.312,.053,()=>house.display(0,10.553,.608,14.475,8.391,15,1))
    }else if(id===1024777){
       panel(15,0,8.071,.536,w-.812,2.365,0xa486ff,.416)
    }
 }
 // Pale brick piers, paired windows, bronze reliefs and the pharmacy
 // canopy turn the corner at the Brill Building. The central entry and
 // advertising planes use the Broadway and W 49th survey lengths.
 // Broad, paired sash windows follow the LPC description at 1619
 // Broadway. Three middle stacks have foliage cast into the lintels.
 function brillUpper(t,y0,east){
    const {T,k,f,B,near,rich,mark,sheet}=t
    const w=f.w,h=f.h-y0-.11,stone=k.finish('whitebrick'),glass=k.finish('glass')
    const n=east?9:8,bay=w/n,rise=h/7,leaf=bay*.697
    const sill=0xc8bdab,bronze=0x443832,terra=0xa89a84
    if(!sheet.ceramic){
       const m=sheet.ceramic=new T.MeshStandardMaterial({map:sheet.map,roughness:.784,metalness:.039})
       m.name='Brill • cast terra cotta'
    }
    B(0,y0+h*.5,.042,w-.061,h,.098,stone)
    B(0,f.h-.192,.12,w-.05,.183,.277,sill)
    for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*bay,middle=abs(x)<bay*(east?1.01:.86)
       B(x,y0+h*.5,.138,.197,h-.093,.129,stone)
       if(near)for(let s of [-1,1])B(x+s*(leaf*.5+.02),y0+h*.5,.109,.113,h-.103,.091,bronze)
       for(let j=0;j<7;j++){
          const y=y0+rise*(j+.45)
          const grille=!east&&i===0&&(j===1||j===4)
          if(grille){
             B(x,y,.147,leaf,rise*.648,.092,coal)
             if(near)for(let l=-6;l<=6;l++)B(x,y+l*.171,.203,leaf-.02,.099,.048,steel)
          }else{
             k.plane(x,y,.11,leaf,rise*.68,glass)
             if(near){
                B(x,y-.069,.146,leaf,.081,.052,bronze)
                if(rich&&(i*7+j*3+(east?5:0))%9===3){
                   const s=j%2?1:-1
                   B(x+s*.803,y+rise*.213,.123,leaf*.46,.719,.009,i%2?0x9a9284:0x544d44)
                }
             }
          }
          if(middle){
             const Y=y+.489*rise
             B(x,Y,.182,leaf+.076,.927,.184,terra)
             B(x,Y+.461,.247,leaf+.137,.091,.197,sill)
             mark('cast',x,Y,.282,leaf+.055,.812)
          }else if(near){
             B(x,y-.351*rise,.116,leaf+.093,.128,.13,terra)
             if(j===6){
                B(x,y+rise*.465,.187,.52,.52,.258,sill,0,0,.785398)
                B(x,y+rise*.465,.311,.247,.247,.172,0xad9b83,0,0,.785398)
             }
          }
       }
    }
    // Narrow cap, stepped at the central bay against the survey setback.
    const span=(east?3:2)*bay
    B(0,f.h-.061,.112,span+.576,.469,.484,stone)
    B(0,f.h+.164,.154,span+.73,.108,.532,sill)
    B(0,f.h+.392,.003,span-.316,.419,.371,stone)
    B(0,f.h+.651,.054,span-.234,.147,.442,sill)
 }
 function brill(t){
    const {B,G,R,rich,near,k,mark,house,canopy,doors,light,panes,f}=t
    const w=f.w,east=sin(f.ry)>.93,corner=east?-1:1
    const bronze=0x705237,brass=0xc9a16c,marble=0xad917b,teal=0x435350
    const g=f.ground,pitch=(f.h-g)/(f.floors-1)
    const base=g+2*pitch
    B(0,base-.363,.118,w-.023,.761,.304,marble)
    B(0,base+.039,.216,w-.02,.128,.211,0x9f826a)
    brillUpper(t,base+.046,east)
    const n=east?9:8,span=w/n
    for(let i=0;i<n;i++){
       const x=(i+(1-n)*.5)*span
       const lobby=east&&i===4
       panes(x,span-.201,4.13,lobby?4:3,1.324,.011,.338,teal)
       B(x,8.533,.222,span-.154,8.623,.121,house.glass)
       B(x,8.117,.3,span-.138,.767,.209,marble)
       B(x,4.528,.302,span-.162,.623,.241,bronze)
       B(x-span*.5+.041,6.322,.29,.322,12.632,.384,marble)
       if(near){
          B(x-span*.5+.034,5.618,.487,.173,10.957,.03,0xb79c89)
          for(let j=-2;j<=2;j++){
             B(x+j*span/5,8.841,.316,.066,7.816,.115,teal)
             B(x+j*span/5,8.134,.411,.375,.379,.059,[0x8b7165,0xa9844f,0x67828b][(j+2)%3],0,0,.785)
             B(x+j*span/5,8.134,.449,.162,.167,.039,brass,0,0,.785)
          }
          for(let y of [5.716,7.524,9.364,11.156])B(x,y,.319,span-.172,.091,.144,teal)
          if(lobby||i===1||i===n-2)doors(x,lobby?2.398:3.174,.465,3.529,lobby?brass:steel)
       }
       if(lobby){
          canopy(x,3.636,span-.236,2.294,bronze)
          mark(18,x,3.685,2.323,span-.395,.496)
          for(let s of [-1,1]){
             const u=x+s*(span*.5-.413)
             for(let i=0;i<3;i++)B(u+i*.113*s,5.942,.552,.056,11.649,.199,i%2?brass:bronze)
             B(u,2.497,.748,.211,.688,.112,bright)
             B(u,2.066,.728,.314,.146,.16,brass)
          }
          mark(19,x,4.712,.44,span-.513,.404)
          mark(18,x,8.281,.528,span-.383,.788)
          if(rich){
             // Fan of bronze ribs above the office doors.
             for(let i=-6;i<=6;i++){
                const a=.202*i
                R(x,5.047,.48,x+sin(a)*1.911,5.105+cos(a)*2.178,.481,.052,brass,6)
             }
          }
       }

    }
    const x=corner*(w*.5-5.138)
    canopy(x,3.815,10.354,1.716,coal)
    B(x,3.999,1.683,10.118,.922,.169,0x302727)
    mark(23,x,4.034,1.779,8.468,.788)
    light(x,4.035,1.785,8.485,.811,0xff575a)
    if(east){
       G(-w*.5+.329,0,.214,-.717,()=>house.display(0,8.834,1.09,4.759,8.555,62,1))
       house.display(-w*.5+7.367,9.111,.939,7.937,3.557,15,1)
    }else house.display(w*.5-7.756,9.617,.975,9.426,4.881,17,1)
 }
 // Close the two lateral hotel elevations against the curved flagship
 // and carry the bronze canopy round the W 49th corner. These are solid
 // back-of-house and glazed lobby fronts, beyond the surveyed shop cuts.
 function hotelSide(t){
    const {B,k,f,rich,near,panes,doors,canopy,mark,light}=t
    const fortyEight=cos(f.ry)>.93
    const left=-f.w*.5,right=f.w*.5-(fortyEight?13.936:0)
    const width=right-left,x=(left+right)*.5,n=fortyEight?6:8,u=width/n
    const bronze=0x7f705d,slate=0x423a34,alum=0xaaa28e
    for(let i=0;i<n;i++){
       const X=left+(i+.5)*u
       const shutter=fortyEight?i<2:i>=n-2
       const entrance=i===(fortyEight?3:2)
       if(shutter){
          B(X,2.171,.122,u-.276,4.67,.201,0x353334)
          B(X,.234,.221,u-.283,.31,.105,steel)
          if(near)for(let j=0;j<24;j++)B(X,.49+j*.163,.241,u-.429,.044,.091,0x5c5857)
          if(rich)for(let q=-1;q<=1;q++){
             B(X+q*1.261,2.144,.299,1.165,.385,.103,midnight)
             B(X+q*1.261,2.144,.357,1.068,.268,.027,0x52616b)
          }
       }else{
          panes(X,u-.171,4.272,entrance?4:3,1.529,.026,.318,bronze)
          if(entrance&&near)doors(X,2.784,.449,3.386,alum)
       }
       B(X,4.591,.193,u-.048,.646,.217,slate)
       B(X,7.668,.13,u-.044,5.497,.188,0x514b48)
       B(X,7.802,.29,u-.116,3.719,.186,0x232a2c)
       B(X-u*.5+.105,4.941,.331,.222,10.551,.308,bronze)
       if(near){
          B(X,7.063,.391,u-.143,.128,.094,slate)
          B(X,8.827,.389,u-.152,.081,.114,slate)
          for(let h=-1;h<=1;h++)B(X+h*1.395,7.812,.432,.06,3.67,.087,bronze)
       }
       if(entrance){
          canopy(X,3.757,u+.937,1.864,slate)
          mark(9,X,3.782,1.891,u-.404,.406)
          light(X,3.798,1.896,u-.49,.39,0xfcc269)
       }
    }
    B(x,5.047,.317,width-.039,.241,.418,alum)
    B(x,9.827,.294,width-.104,.196,.344,bronze)
 }
 function front(k,f,near){
    const id=+f.id
    if(!facades.has(id)||f.room||f.upperOnly||!window.Landmarks?.timesPlaza?.houseKit)return false
    let draw
    if(id===1076193&&f.w>42)draw=bank
    if(id===1087187&&f.w>28)draw=sweetShop
    if(id===1076195&&f.w>10&&f.w<32&&sin(f.ry)>.94){
       if(f.w<13&&f.ry>1.721&&f.z> -4300)draw=doughnuts
       else draw=hotel
    }
    if(id===1076195&&f.w>48)draw=hotelSide
    if(id===1024793)draw=brill
    if(!draw&&f.w>5.3&&id!==1076193&&id!==1076195)draw=shops
    if(!draw)return false
    const t=tools(k,f,near)
    k.front(f,()=>draw(t))
    if(near&&draw===shops){
       if(id===1022688)window.CityOffices?.(k,f)
       else if(f.type!==7)window.CityUpper?.(k,f)
    }
    return true
 }
 // Shopping parties are tied to the same parcel as the display. These
 // survey coordinates keep them inside the curb furniture and outside
 // door swings and walking lanes. No new collision bodies are needed.
 const parties=[
    [1076195,-1083.279,-4275.152,2.049,2],
    [1076195,-1084.406,-4280.69,-1.555,'phone'],
    [1076195,-1084.416,-4283.182,2.669,'coffee'],
    [1087187,-1053.652,-4274.622,-1.536,3],
    [1087187,-1058.737,-4297.246,-0.963,2],
    [1087187,-1055.168,-4282.315,1.531,'shopping'],
    [1087187,-1048.375,-4269.07,-0.427,2],
    [1087187,-1037.292,-4269.918,-2.672,'shopping'],
    [1087187,-1032.527,-4270.142,2.98,'shopping'],
    [1087187,-1018.697,-4285.225,2.255,2],
    [1087187,-1020.036,-4302.194,-1.179,'shopping'],
    [1024793,-1095.332,-4348.367,1.444,2],
    [1024793,-1097.695,-4367.995,2.503,'coffee'],
    [1024793,-1105.347,-4343.831,-0.047,'phone'],
    [1076193,-1063.691,-4207.411,1.333,'phone'],
    [1076193,-1065.611,-4213.487,2.182,2],
    [1076193,-1070.944,-4230.519,0.999,'coffee'],
    [1024779,-1064,-4323.47,1.624,'phone'],
    [1024779,-1062.642,-4316.493,-1.537,2],
    [1024779,-1060.059,-4304.702,1.652,'shopping'],
    [1022688,-991.288,-4283.172,-1.949,2],
 ]
 function access(k,b,site){
    if(!site.bins?.some(id=>facades.has(+id)))return
    for(const [id,X,Z,yaw,activity] of parties){
       if(!site.bins.includes(String(id)))continue
       const group=typeof activity==='number'
       const a=group?(site.exteriorGroups??=[]):(site.exteriorGuests??=[])
       const x=X-b.x,z=Z-b.z,y=k.height(X,Z)+.017
       if(a.some(p=>abs(p.x-x)<.01&&abs(p.z-z)<.01))continue
       a.push(group?{x,z,y,yaw,size:activity}:{x,z,y,yaw,role:activity})
    }
 }
 window.DuffyNorth={district,prepare,front,access}
})()

