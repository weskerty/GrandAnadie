// Times Square south of 45th. Real NYC plan references and display dimensions in research/times.md.
// Campaigns and window scenes use original artwork, generated locally.
;(()=>{
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,ceil,round,hypot}=Math,signs=[-1,1]
const labels=[
 ['ONE TIMES SQUARE     ◆     NEW YORK CITY     ◆     SKY WALK     ◆    ','#26185f','#fff'],
 ['TICKETS    •    THE BALL    •    SKY WALK    •    CITY LIGHTS    •    ','#070e1a','#9eeaff'],
 ['SPORTS     /     YANKEES   ON   DECK    +    CITY    +    BROADWAY    +    ','#0a0c15','#ff394c'],
 ['BROADWAY    ✦    44th ST    ✦    TICKETS    ✦    BOX OFFICE    ✦    ','#180c28','#ffbd53'],
 ['NEW YORK    •    TIMES SQUARE    •    BROADWAY   •    ','#09111a','#eeeae1'],
 ['Nasdaq     •     MARKET SITE     •     NEW YORK     •     ','#002440','#39e2ee'],
 ['THE NIGHT IS YOUNG     ★     LIVE AT EIGHT     ★     TONIGHT    ★     ','#831732','#fff2cc'],
 ['2026','#090e18','#fff6d2'],
 ['ONE  TIMES  SQUARE','#101d2c','#f4f9ff'],
 ['NEW YORK POLICE DEPT','#11338c','#ffffff'],
 ['RECRUITING   STATION','#253648','#f2f6fd'],
 ['Paramount','#392b28','#f9d0a7'],
 ['1501    BROADWAY','#26151b','#ffdf9d'],
 ['Hard Rock Cafe','#4c1018','#ffc363'],
 ['★    NEW YORK    ★','#ffdda8','#5b1115'],
 ['PALLADIUM','#121119','#d4f3ff'],
 ['U.S. ARMED FORCES','#b5c4cd','#334858'],
 ['POLICE','#1143a8','#fff'],
 ['NEW YORK    +    44th STREET     /     LIVE  IN  TIMES  SQUARE     +    ','#0c1016','#428bff'],
 ['COFFEE   ·   ESPRESSO   ·   COLD BREW','#381c13','#fff1ca'],
 ['BROADWAY','#0b6748','#ffffff'],
 ['NEW   YORK','#0a0f24','#ffffff'],
 ['G A P','#091734','#fff'],
 ['OLD NAVY','#11162b','#ffffff'],
 ['W 43 ST','#0b6748','#ffffff'],
 ['W 44 ST','#0b6748','#ffffff'],
 ['W 45 ST','#0b6748','#ffffff'],
 ['TIMES SQUARE','#153f9e','#fff'],
 ['PIZZA   ★   DELI','#761012','#ffdaad'],
 ['THREE  TIMES  SQUARE','#101729','#fff'],
 ['Nasdaq  MarketSite','#042750','#44f3ea'],
 ['151   WEST   42ND','#252327','#fff']
]
function artwork(k,c,queue,retouch){
 let rnd=k.rng(197702)
 const white='#fffdf6',ink='#100e1e'
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 const line=(x,y,X,Y,color,w=1)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function path(p,col){c.fillStyle=col;c.fill(new Path2D(p))}
 function gradient(x1,y1,x2,y2,...cols){
   const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g
 }
 function type(t,x,y,size,color,width,font='900',family='Arial'){
   c.fillStyle=color;c.font=font+' '+size+'px '+family;c.textBaseline='middle';c.textAlign='center';c.fillText(t,x,y,width)
 }
 function card(id,paint){
   const [w,h,x,y]=id<8?[256,512,id*256,0]:id<24?[512,256,id%4*512,512+Math.floor((id-8)/4)*256]:id<56?[512,64,id%4*512,1536+Math.floor((id-24)/4)*32]:[128,256,(id-57)*128,1792]
   const draw=()=>{
     c.save();c.translate(x,y)
     if(id>=24&&id<56)c.scale(1,.5)
     c.beginPath();c.rect(0,0,w,h);c.clip()
     c.fillStyle=ink;c.fillRect(0,0,w,h)
     paint(w,h,(color)=>{c.fillStyle=color;c.fillRect(0,0,w,h)})
     c.restore()
   }
   if(queue)queue.push(draw)
   else draw()
 }
 function skyline(w,y,h){
   for(let j=0;j<3;j++){
     for(let x=-9;x<w;){
       const bw=6+rnd()*29,H=(.12+rnd()*.87)*h*(1-j*.24)
       c.fillStyle=['#814271','#491d54','#141733'][j]
       c.fillRect(x,y-H,bw,H+90);if(rnd()>.74)c.fillRect(x+4,y-H-19,1.5,20)
       for(let u=2;u<bw-1;u+=4)for(let v=4;v<H;v+=6)if(rnd()>.48){
         c.fillStyle=rnd()>.45?'#ffb84f':'#ecdefe';c.fillRect(x+u,y-H+v,2,2)
       }
       x+=bw+1
     }
   }
 }
 // Layered vector portrait, used for a cosmetics campaign and a theatre poster.
 function portrait(x,y,s,skin,accent,hair=ink){
   c.save();c.translate(x,y);c.scale(s,s)
   path('M-87 115 Q-99 28 -69 -49 Q-42 -111 20 -90 Q80 -83 82 -9 L109 115Z',hair)
   path('M-24 43 Q-18 89 -70 106 L-108 140 L96 140 Q86 113 27 91 L27 32Z',gradient(0,32,0,102,hair,skin))
   path('M-53 -41 Q-50 37 -12 56 Q9 68 37 35 Q65 7 51 -56 Q24 -65 8 -91 Q-6 -53 -53 -41',gradient(-62,0,48,64,accent,skin,skin,'#af5553'))
   path('M-75 -1 Q-21 -9 8 -83 Q57 -27 84 -24 Q76 -97 8 -99 Q-65 -104 -75 -1',hair)
   for(let s of [-1,1]){
     c.save();c.scale(s,1)
     path('M7 -9 Q21 -30 40 -11 Q20 -21 7 -6',hair)
     path('M9 -1 Q20 -13 34 -5 L42 -10 Q31 7 9 -1',hair)
     path('M12 -1 Q20 -7 31 -3 Q24 2 12 -1',white)
     circle(21,-2,3.5,ink);circle(20,-3,1,white);circle(52,28,8,accent);circle(54,26,3,white)
     c.restore()
   }
   path('M-1 -3L-7 18L3 20L-2 16Z','#99413b')
   path('M-16 30L-6 26L-1 28L6 26L18 29Q1 48 -16 30',accent)
   path('M-15 30Q1 32 18 29Q0 36 -15 30','#601329')
   for(let i=0;i<8;i++){c.strokeStyle=accent+'55';c.lineWidth=.7;c.stroke(new Path2D('M-87 '+(70+i*8)+' Q-90 '+(-55+i*3)+' -14 -90'))}
   c.restore()
 }
 // Brushed metal watch with each hand and index drawn at actual clock angles.
 // Original house designs and ordinary typesetting. The screen faces
 // keep one atlas even for the new illuminated recruiting station sides.
 // OffscreenCanvas uses a different AA rule from the HTML canvas for
 // transformed, nonrectangular clips. Keep these three small insets on
 // the original rasterizer. Collect the RNG state immediately before each
 // one, leaving every other card and every glyph on the printer thread.
 function inset(name,args,draw){
   if(k.insets){
     const {e,f}=c.getTransform()
     k.insets.push({name,args,x:e,y:f,seed:rnd.state()})
     c.save();c.globalAlpha=0
   }
   draw(...args)
   if(k.insets)c.restore()
 }
 function ball(x,y,r){
   const g=c.createRadialGradient(x-r*.47,y-r*.49,r*.045,x,y,r)
   g.addColorStop(0,'#ffffff');g.addColorStop(.31,'#86feff');g.addColorStop(.8,'#1685ef');g.addColorStop(1,'#101946')
   circle(x,y,r,g)
   c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip()
   const len=r*.148
   for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
      const X=x+len*(i+(j%2)*.5),Y=y+j*len*.96
      c.fillStyle=['#ffffff64','#bcecff6e','#6865f857','#f74dc992','#0c1c515a'][Math.floor(rnd()*5)]
      c.beginPath();c.moveTo(X-len*.48,Y);c.lineTo(X,Y-len*.92);c.lineTo(X+len*.48,Y);c.closePath();c.fill()
      line(X-len*.5,Y,X+len*.5,Y,'#b8c6fca8',.67)
      circle(X,Y-len*.325,len*(.065+.18*rnd()),rnd()>.24?'#ffffffbd':'#8d44ff')
   }
   c.restore()
 }
 function phone(x,y,a,s=1){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   const edge=gradient(-62,-143,55,126,'#d4e6ff','#55658e','#aeedf4','#495290','#f6e8e4')
   c.fillStyle=edge;c.beginPath();c.roundRect(-63,-134,133,266,18);c.fill()
   c.fillStyle='#070921';c.beginPath();c.roundRect(-62,-133,128,262,17);c.fill()
   c.fillStyle=gradient(-63,71,47,-73,'#594eac','#cfc5fb','#b7f5f1','#ffffff')
   c.beginPath();c.roundRect(-58,-130,121,256,14);c.fill();c.clip()
   for(let i=0;i<30;i++){
      c.strokeStyle=i%3===0?'#fff5fe98':'#3e23a75f';c.lineWidth=2;c.beginPath()
      c.ellipse(-12,66-i*3,52+27*sin(i*.05),91,i*.021+.62,0,TAU);c.stroke()
   }
   circle(3,-122,3,'#171529');c.restore()
 }
 if(retouch){
   const {name,args,seed}=retouch
   rnd=k.rng(seed)
   if(name==='ball')ball(...args);else phone(...args)
   return
 }
 function can(x,y,s,a,colors){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   const metal=gradient(-55,0,54,0,'#777','#fff','#888','#eee','#777')
   c.shadowColor='#26040abb';c.shadowBlur=15;c.shadowOffsetY=8
   c.fillStyle=metal;c.beginPath();c.roundRect(-49,-118,98,236,11);c.fill()
   c.shadowBlur=0;c.shadowOffsetY=0
   c.fillStyle=gradient(-55,0,55,0,...colors);c.beginPath();c.roundRect(-55,-110,110,219,11);c.fill()
   for(let i=0;i<125;i++){let u=rnd()*100-50,v=rnd()*195-102,R=rnd()*2.7;circle(u,v,R,'#0003');circle(u-.52,v-.74,R*.56,'#fff8')}
   c.rotate(-PI/2);type('Coca-Cola',0,-4,52,white,191,'italic 900','Georgia');type('ORIGINAL  TASTE',0,26,9,white,141)
   c.restore()
 }
 card(0,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#02061a','#090e45','#092bd2','#64e9fd'))
   for(let i=0;i<89;i++){
     let X=rnd()*w,Y=rnd()*h;line(X,Y,X+6*rnd()-3,Y+rnd()*8,i%2?'#f876af':'#fff8d9',1+rnd()*2)
   }
   type('ONE',128,51,62,white,232)
   type('TIMES',128,111,74,white,229)
   type('SQUARE',128,169,63,white,227)
   inset('ball',[125,321,114],ball)
   type('NEW  YORK',128,472,44,white,229,'900','Arial')
 })
 card(1,(w,h,bg)=>{
   bg(gradient(122,0,49,h,'#80131a','#ec111b','#fc222e','#b20828'))
   path('M-20 429 Q145 492 276 308 L276 379 Q134 491 -20 441Z','#fffbea')
   for(let i=0;i<74;i++){
     let X=rnd()*w,Y=118+rnd()*307
     c.lineWidth=.8;c.strokeStyle='#ffe5d770';c.beginPath();c.arc(X,Y,2+rnd()*7,0,TAU);c.stroke()
   }
   type('Coca-Cola',128,64,62,white,234,'italic 900','Georgia')
   can(134,270,1.299,.3,['#760c21','#f21822','#ff7d6a','#ef1c20','#820218'])
   type('ORIGINAL  TASTE',128,480,20,white,203)
 })
 card(2,(w,h,bg)=>{
   bg(gradient(0,0,223,512,'#eefbfb','#ffe6fa','#c4bcf6','#3c49bb'))
   type('SAMSUNG',128,48,33,'#0e1231',199)
   type('Galaxy',128,109,61,'#0c1331',216)
   inset('phone',[127,322,.318,1.26],phone)
 })
 card(3,(w,h,bg)=>{
   bg('#ffbae3');portrait(124,151,1.74,'#ffbba9','#fa255e','#3e1d32');c.fillStyle='#ef1256';c.fillRect(0,351,256,161)
   type('ROSE',128,399,68,white,238,'900','Georgia');type('C O L O U R   N° 9',128,468,20,white,221)
 })
 card(4,(w,h,bg)=>{
   bg(gradient(18,17,151,h,'#0e0a3f','#293a75','#321169','#1b1a44'))
   for(let i=0;i<49;i++){
     const x=5.5*i,a=3+45*abs(sin(i*.34))*(1.5+.78*sin(i*.64))
     line(x,276-a,x,276+a,'#42f9ae70',2.3)
   }
   c.save();c.translate(131,227);c.rotate(.225)
   const arch=(r,u,v,width,color)=>{
     c.beginPath();c.arc(0,0,r,u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   arch(96,PI-.441,TAU+.441,23,'#090b1f')
   arch(100,PI-.441,TAU+.441,8,gradient(-97,-60,95,0,'#3bf5bf','#324870','#e994f8'))
   for(const sign of signs){
      c.save();c.scale(sign,1);c.rotate(-.16)
      for(let [x,r,color] of [[88,36,'#0a0a1e'],[99,28,'#64edc1'],[102,22,'#221947'],[104,17,'#281d53']]){
        c.fillStyle=color;c.beginPath();c.ellipse(x,67,r,57,0,0,TAU);c.fill()
      }
      for(let j=0;j<5;j++)line(99+j*3,42,99+j*3,92,'#b2b3ff8a',1)
      c.restore()
   }
   c.restore()
   type('Spotify',128,411,61,'#5efebc',214)
   type('NEW   YORK   CITY',128,463,19,white,203)
 })
 card(5,(w,h,bg)=>{
   bg('#ffe320')
   for(let x=-80;x<w;x+=15)line(x,0,x+127,h,'#ed681b99',2)
   for(let [i,t] of ['CITY','NEVER','SLEEPS'].entries())type(t,127,81+i*84,90,ink,221,'italic 900')
   skyline(w,505,159);type('LIVE     24',128,465,43,white,202)
 })
 card(6,(w,h,bg)=>{
   bg('#23031c');portrait(128,267,1.64,'#ed946e','#ffb600','#110c1f')
   type('VOGUE',128,59,66,'#ffdb74',225,'normal','Georgia');type('NEW   YORK',128,97,18,white,176)
   type('S E P T E M B E R',128,458,23,'#ffe084',225)
 })
 card(7,(w,h,bg)=>{
   bg(gradient(0,0,180,500,'#0a0e1c','#331d60','#bc20f0'))
   for(let i=0;i<78;i++){
     c.strokeStyle=i%5?'#af91f55c':'#72f3f5';c.lineWidth=1.3;c.beginPath()
     c.ellipse(122,119+i*3.5,57+48*sin(i*.09),79,i*.067,0,TAU);c.stroke()
   }
   type('Nasdaq',128,50,47,white,209);type('M A R K E T S I T E',128,464,18,white,206)
 })
 card(8,(w,h,bg)=>{
   bg(gradient(0,0,0,h,'#35266f','#ef488a','#ffb152'));circle(390,133,91,'#ffcb77')
   skyline(w,254,125);type('UPTOWN',189,65,67,white,341,'900','Georgia');type('J A Z Z    F E S T',190,111,26,white,324)
 })
 // Six curved LED rows share their vertical coordinates with the other
 // end of the former studio. The centre is a separate programme panel.
 card(9,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#191f49','#0456ab','#09255b','#365991','#057fdb'))
   for(let i=-3;i<20;i++){
     const x=i*32
     line(x,275,x+107,-28,i%3?'#0099f023':'#7fabff32',27)
     line(x,275,x+107,-28,'#b3e6ff29',1.6)
   }
   c.save();c.scale(1,2.29)
   type('NEW YORK',104,29,42,white,190,'italic 900')
   type('LIVE',67,76,52,white,107,'italic 900')
   for(const [x,y,r] of [[173,71,30],[479,58,32]]){
     const bevel=gradient(x-r,y-r,x+r,y+r,'#252632','#bbc9dd','#fff','#536375')
     circle(x,y,r+2,bevel);circle(x,y,r,'#0b2355')
     circle(x,y,r-2,gradient(x-18,y-r,x+8,y+r,'#87ecff','#2067e7','#003690','#111730'))
     type('NY',x,y,32,white,49,'italic 900')
     circle(x-r*.72,y+12,10,'#10101a');type('LIVE',x-r*.72,y+12,6.5,white,16)
   }
   type('TIMES SQUARE',327,50,29,white,181)
   c.restore()
 })
 card(10,(w,h,bg)=>{
   bg('#fe254f');portrait(376,122,1.25,'#fdc099','#e61557','#231229')
   type('BOLD.',129,117,91,white,244,'900','Georgia');type('R O S E   /   N Y C',132,177,18,white,218)
 })
 // A 50-star lightbox. Stars and stripes are drawn on a single panel.
 card(11,(w,h,bg)=>{
   bg('#f5f1e7')
   const stripe=h/13
   for(let j=0;j<13;j+=2){c.fillStyle='#df2038';c.fillRect(0,j*stripe,w,stripe+.12)}
   c.fillStyle='#1239ac';c.fillRect(0,0,211,stripe*7)
   for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
      let u=(i+.52+(j%2)*.5)*35,y=(j+1)*stripe*.695
      c.beginPath()
      for(let t=0;t<10;t++){
        const a=t*PI/5-PI*.5,d=t%2?3.06:7.26
        c.lineTo(u+cos(a)*d,y+sin(a)*d)
      }
      c.fillStyle='#f4fcff';c.fill()
   }
 })
 card(12,(w,h,bg)=>{
   bg(gradient(34,0,455,200,'#fa2f3a','#a0001f','#290728'))
   can(120,130,1.13,-.24,['#8b182b','#ef161b','#ff7435','#eb1008','#730614'])
   type('Coca-Cola',344,117,77,white,287,'italic 900','Georgia');type('ORIGINAL   TASTE',343,182,18,white,229)
 })
 // Three Times Square is across Seventh Avenue from MarketSite. Treat the
 // blade and the lower wrap as a single buy, with separate aspect ratios.
 // This is an original drinks campaign. Local units match the height of
 // the physical wrap so highlights and condensation survive the chamfer.
 card(13,(w,h,bg)=>{
   const rand=k.rng(130072)
   c.scale(w/300,1)
   const halo=c.createRadialGradient(172,128,3,179,147,202)
   for(let [n,t] of [[0,'#a4f0ff'],[.28,'#557bff'],[.59,'#2421fe'],[.81,'#1915bf'],[1,'#170c70']])halo.addColorStop(n,t)
   bg(halo)
   for(let i=0;i<21;i++){
     c.strokeStyle=i%4?'#83ccff25':'#bddeff53';c.lineWidth=i%3?.54:1.5
     c.beginPath();c.ellipse(180,233,72+i*8,12+i*4.8,-.23,0,TAU);c.stroke()
   }
   c.save();c.translate(195,133);c.rotate(.22)
   const metal=gradient(-35,0,36,0,'#1c2545','#d3def9','#8192a2','#f9ffff','#edf0fc','#8b9cb1','#152a4b')
   c.shadowColor='#0c0640a1';c.shadowBlur=19;c.shadowOffsetX=10;c.shadowOffsetY=11
   path('M-30 -84H30Q27 -79 35 -70V70Q28 79 30 84H-30Q-28 79 -35 70V-70Q-27 -79 -30 -84',metal)
   c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetX=c.shadowOffsetY=0
   for(const y of [-84,82]){
     c.fillStyle=metal;c.fillRect(-31,y,62,2.8)
     line(-30,y+.45,30,y+.45,'#e8f4ff',.55);line(-30,y+2,30,y+2,'#03073472',.75)
   }
   path('M-29 -81H29Q30 -75 36 -70V69L30 78H-30L-36 69V-70Q-30 -75 -29 -81',
      gradient(-36,0,36,0,'#10166b','#3547d3','#0033cb','#0064ff','#2279f7','#004bd9','#031653','#0433a2'))
   for(let j=-4;j<=4;j++){
     c.strokeStyle='#7bdbff77';c.lineWidth=.65;c.beginPath()
     c.ellipse(9,52+j*1.7,27,6,-.57,0,TAU);c.stroke()
   }
   type('MINERAL',0,-61,5.5,white,43)
   type('r i f f',1,-12,42,white,61,'italic 900','Georgia')
   type('SPARKLING',0,9,6.3,'#c9efff',45)
   type('Nº 01    •    SELTZER',0,17,4.1,'#f3faff',54,'600')
   type('330 ml',0,66,5.3,white,32,'500')
   c.fillStyle=gradient(-33,0,35,0,'#2733ffa1','#ffffff3a','#03105366','#e6fbff1d','#020b464a','#11299470')
   c.fillRect(-34,-69,68,138)
   line(-27,-68,-27,68,'#cabfff57',1.12);line(25,-69,25,64,'#23369280',.65)
   for(let j=0;j<164;j++){
     const x=rand()*65-32.5,y=rand()*135-68,r=.24+rand()**4*1.16
     circle(x+.26,y+.52,r,'#0a094c8a')
     circle(x,y,r,'#919fff6b')
     circle(x-r*.27,y-r*.38,r*.48,'#ffffffbd')
   }
   c.restore()
   for(let i=0;i<71;i++){
     const x=rand()*288+6,y=rand()*236+10,r=rand()**3*8+.74
     if(Math.abs(194-x)<51||x<140&&y>39&&y<166)continue
     const bead=c.createRadialGradient(x-r*.15,y-r*.23,r*.36,x,y,r)
     bead.addColorStop(0,'#08043113');bead.addColorStop(.67,'#18184e63');bead.addColorStop(1,'#cfeaffc2')
     circle(x,y,r,bead);circle(x-r*.41,y-r*.57,r*.18,white)
   }
   type('r i f f',51,35,29,white,74,'italic 900','Georgia')
   type('A little',67,82,29,white,107,'500')
   type('more',56,112,31,white,84,'600')
   type('spark.',66,144,36,white,110,'600')
   type('N E W   Y O R K   •   0 1',72,234,7.2,white,106)
   type('r i f f',268,34,23,white,53,'italic 900','Georgia')
 })
 card(14,(w,h,bg)=>{
   bg(gradient(0,0,470,219,'#fff6ea','#ffdad6'))
   portrait(94,145,1.35,'#f5a579','#ee5479','#443238')
   type('G A P',349,104,55,ink,254,'normal','Georgia');type('THE  NEW  COLLECTION',351,163,16,ink,248)
 })
 card(15,(w,h,bg)=>{
   bg('#efbb4a');for(let n=0;n<10;n++)line(n*100-190,0,n*100+37,258,'#ffda6b',58)
   type('THE BRIGHT SIDE',255,105,82,ink,472,'italic 900');type('7   NIGHTS   A   WEEK    /    BROADWAY',256,178,21,ink,442)
 })
 card(16,(w,h,bg)=>{
   bg(gradient(0,0,0,183,'#231950','#dc4381','#ff9368','#ffbd68'))
   circle(328,128,62,'#ffe89e')
   path('M0 183 L0 160 L87 155 L142 135 L181 145 L209 141 L265 167 L381 159 L450 99 L540 88 L535 193Z','#4e3260')
   c.fillStyle=gradient(0,169,0,h,'#efa185','#39aaa8','#003e54');c.fillRect(0,168,w,92)
   const breeze=k.rng(7041)
   for(let q=0;q<104;q++){
     const y=170+breeze()*85,x=325+(breeze()-.5)*(y-138)*1.33
     line(x,y,x+breeze()*28,y,'#ffe1aa86',1+breeze()*1.7)
   }
   c.strokeStyle='#191333';c.lineWidth=11;c.beginPath();c.moveTo(497,264);c.quadraticCurveTo(496,142,431,68);c.stroke()
   for(let j=0;j<11;j++){
     c.save();c.translate(432,67);c.rotate(j*.564);c.scale(.74+breeze()*.491,.6+breeze()*.32)
     path('M0 0 Q36 -49 102 -21 L76 -19 L62 -14 L73 -22 L41 -10 L48 -17Z','#14122c');c.restore()
   }
   type('Hawai‘i',145,78,79,white,254,'italic 900','Georgia')
   type('T H E   I S L A N D S',142,133,17,white,197)
 })
 card(17,(w,h,bg)=>{
   bg('#fc7a1d');c.fillStyle='#ed2045';c.fillRect(252,0,260,256)
   for(let q=0;q<4;q++)type('NEW YORK',250,28+q*65,72,q===1?ink:white,421,'italic 900')
 })
 card(18,(w,h,bg)=>{
   bg('#161849');inset('ball',[122,133,97],ball);type('SKYWALK',359,112,68,white,251);type('ONE TIMES SQUARE',358,168,18,'#baffff',229)
 })
 card(19,(w,h,bg)=>{
   bg(gradient(0,0,458,h,'#071d36','#222145','#116fea'));skyline(w,258,121)
   type('NEW YORK',255,90,82,white,433);type('AT   THE   SPEED   OF   LIGHT',255,147,24,'#81defe',422)
 })
 card(20,(w,h,bg)=>{
   bg('#f6dcae');portrait(330,146,1.37,'#f8b16e','#ff2649','#282431')
   type('Dior',126,101,76,ink,218,'italic 900','Georgia');type('P A R I S',119,157,22,ink,193,'normal')
 })
 card(21,(w,h,bg)=>{
   bg('#142351');circle(120,127,91,'#09f3c3')
   for(let q=0;q<8;q++)line(36,27+q*26,236,36+q*28,'#131440',4)
   type('Nasdaq',352,106,69,white,257);type('MarketSite',353,164,28,'#60eeea',245)
 })
 card(22,(w,h,bg)=>{
   bg(gradient(75,260,266,-101,'#9f91ac','#e5dff0','#f7f4f6','#cbd8ea'))
   for(let j=-2;j<=9;j++)line(j*65,275,j*71+149,-20,'#fff2',13)
   c.save();c.translate(191,124);c.rotate(-.26);c.scale(1.057,1)
   c.shadowBlur=17;c.shadowOffsetX=12;c.shadowOffsetY=12;c.shadowColor='#19274063'
   c.fillStyle='#202824';c.fillRect(-42,-190,84,380)
   c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetX=c.shadowOffsetY=0
   dial(0,0,85);c.restore()
   type('TISSOT',379,118,42,'#18191f',181)
   type('S W I S S    W A T C H E S',379,148,9.8,'#171a22',158)
   c.fillStyle='#bc1628';c.fillRect(373,71,15,15)
   c.fillStyle=white;c.fillRect(379,73,3,11);c.fillRect(375,77,11,3)
 })
 card(23,(w,h,bg)=>{
   bg('#08091d');c.save();c.translate(255,128)
   for(let j=0;j<90;j++){c.rotate(.113);c.strokeStyle=j%2?'#68daef':'#f85bea';c.lineWidth=1.6;c.strokeRect(-80-j*.76,-80-j,162+j*1.4,160+2*j)}
   c.restore();circle(255,128,72,'#170d29');type('NY',255,128,81,white,128)
 })
 // Compact vertical posters use the last 256 rows of the same 2K sheet.
 // Faces with related creative share a tint, never the same adjacent image.
 const script=(s,y,n=38,fg=white)=>type(s,64,y,n,fg,117,'italic 900','Georgia')
 const band=(s,y,n=16,fg=white)=>type(s,64,y,n,fg,115)
 function dial(x,y,r){
   c.save();c.translate(x,y);c.scale(r/100,r/100)
   const metal=gradient(-82,-100,69,106,'#151f28','#9da5ae','#edf2f6','#677684','#26343f','#c9d2d6','#54717d')
   for(let i=-5;i<=5;i++)for(let t=-1;t<=1;t++){
     c.fillStyle=metal;c.fillRect(-38+(t+1)*26,i*34,25,33)
     line(-36+(t+1)*26,i*34+1,-14+(t+1)*26,i*34+1,'#fff9',1.43)
   }
   circle(0,0,100,metal);circle(0,0,91,'#233039');circle(0,0,87,metal)
   circle(0,0,80,gradient(-61,-47,45,49,'#010c17','#33586a','#06101c'))
   for(let i=0;i<60;i++){const t=i*PI/30,X=cos(t),Y=sin(t),R=i%5?72:62;line(X*76,Y*76,X*R,Y*R,i%5?'#e3e1d6':'#ffefcf',i%5?1.2:4.2)}
   type('TISSOT',0,-36,16,white,72)
   for(const t of [-.27,.27]){const a=t>0?59:47;line(0,0,a*Math.sign(t),-31,white,4.8)}
   line(-4,-11,27,63,'#ff3925',1.72);circle(0,0,5.9,'#edbd90');c.restore()
 }
 card(57,(w,h,bg)=>{
   bg(gradient(0,0,43,256,'#4b0b14','#ce1b29','#ef3927'))
   for(let j=0;j<11;j++)line(-8,j*19+65,148,j*19+18,'#ffb35325',8)
   c.save();c.translate(63,137);c.rotate(-.217)
   for(let j=0;j<13;j++){
     const u=j*9-53,t=j%3*7
     line(u*.68,44,u,t-56,'#ae3d09',9)
     line(u*.68,41,u,t-57,'#ffb631',7)
     line(u*.68,39,u,t-58,'#ffe185',2)
   }
   path('M-52 -9Q-4 10 55 -10L42 52L-41 52Z','#f5ead7')
   type('Cane’s',1,23,30,'#b00e23',82,'italic 900','Georgia')
   c.restore()
   script('Raising',23,28);script('Cane’s',52,39);band('CHICKEN FINGERS',76,10)
   band('GLOBAL',214,24);band('FLAGSHIP',239,24)
 })
 card(58,(w,h,bg)=>{
   bg(gradient(0,0,0,h,'#1d2932','#083e54','#078c9a'))
   circle(63,132,57,'#f7eac6');circle(63,132,51,'#b42d26')
   path('M33 100 C120 85 109 174 52 176 Q38 167 49 160 Q74 152 67 134 Q61 120 31 125Z','#f4ac67')
   for(let t=0;t<6;t++)line(48+t*8,104+t*t*1.23,47+t*4,124+t*t*1.1,'#b23c29',2)
   path('M48 160L19 153L28 167L19 181L49 172Z','#ffcfa0')
   script('BUBBA',26);script('GUMP',59);band('SHRIMP CO.',217,21);band('TIMES  SQUARE',239,11)
 })
 card(59,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#0d1012','#323741','#12161f'))
   c.save();c.translate(62,133);c.rotate(.33);dial(0,0,69);c.restore()
   c.fillStyle='#090b10';c.fillRect(0,0,w,44);c.fillRect(0,209,w,47)
   band('TISSOT',23,26);band('SWISS MADE',231,13)
 })
 card(60,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#0d355e','#1ca1bd','#dcf9f2'))
   for(let i=-13;i<14;i++)line(0,228+i*6,138,182+i*6,'#ffeeff44',2)
   c.save();c.translate(62,136);c.rotate(-.53)
   path('M-60 -13 Q-50 -8 -17 -1L-9 -38Q21 -4 59 2L68 17L62 23L-64 18Z','#131e2c')
   path('M-65 15L-21 12L30 18L68 4L66 20L48 27L-58 27Z','#fff5e7')
   for(let i=0;i<6;i++)line(-10+i*6,-27+5*i,-29+i*6,-7+3*i,'#90d7ea',2.4)
   line(-58,3,-13,6,'#8ef9c3',5)
   c.restore()
   band('SKECHERS',25,24);type('GO',62,63,44,white,118,'italic 900');band('NEW YORK',233,13,ink)
 })
 card(61,(w,h,bg)=>{
   bg(gradient(0,0,32,h,'#fff05a','#ffba1c','#d3660e'))
   c.save();c.translate(63,124);c.rotate(-PI/2);c.scale(1,1.97)
   type('MINSKOFF',0,-6,45,ink,217);type('T H E A T R E',0,19,16,ink,189);c.restore()
 })
 card(62,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#fbede3','#c56c54','#521423'))
   for(let i=0;i<16;i++)line(0,242-i*6,133,265-i*7,'#f2bd7d52',2)
   c.fillStyle=gradient(9,90,112,115,'#c28750','#fff2d7','#562719','#e4b278','#6e2a20')
   c.fillRect(48,62,32,37);c.fillRect(37,51,54,16)
   c.fillStyle=gradient(12,85,102,178,'#753634','#fbe7cd','#df8366','#be403b','#400d27')
   c.beginPath();c.roundRect(18,84,92,115,13);c.fill()
   c.strokeStyle='#fff1eb';c.lineWidth=2;c.stroke()
   c.fillStyle='#ffe9d6';c.fillRect(29,111,70,42)
   type('09',64,133,34,ink,56,'normal','Georgia')
   type('ROSE',64,25,27,ink,117,'normal','Georgia');band('EAU DE PARFUM',228,12)
 })
 card(63,(w,h,bg)=>{
   bg('#061019')
   for(let i=0;i<24;i++){
     c.beginPath();c.ellipse(78,33+i*6,42,26,.61,0,TAU);c.lineWidth=2.65;c.strokeStyle=gradient(34,0,100,179,'#9cdfee','#0c5572','#d3e1f9','#3f6794','#030611');c.stroke()
   }
   band('D E L T A',215,24);band('FLY  NEW  YORK',238,10)
 })
 card(64,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#c7ecfc','#faf5e3','#eb9869'))
   circle(107,89,61,'#ff9858');circle(26,159,69,'#62ac9e')
   type('S U M M E R',62,25,16,ink,112)
   for(let i=0;i<4;i++){c.save();c.translate(76-9*i,73+i*37);c.rotate(-.173);type(['W','A','V','E'][i],1,0,55,ink,85,'italic 900','Georgia');c.restore()}
   band('BEACH  CLUB',234,11,ink)
 })
 card(65,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#182531','#5a6670','#b5ada7'))
   c.save();c.translate(62,119);c.rotate(-.17)
   path('M-55 22L-20 -27L7 -32L45 -24L81 21L79 51L-57 40Z',gradient(0,-27,0,17,'#edf2f0','#343d46','#020711'))
   path('M-48 5L-18 -25L17 -27L45 -16L53 9Z','#111929')
   path('M-88 25L-15 6L48 8L91 21L90 70L-91 74Z',gradient(0,1,0,61,'#e7e9f8','#54667b','#0e1018'))
   for(let i=0;i<6;i++)line(-23,37+i*4,91,38+i*4,ink,2.4)
   line(-47,26,-1,33,'#c2efff',3);line(-45,29,-4,36,'#fff',2)
   c.restore()
   band('A U T O',26,22);type('SHOW',64,51,25,white,119);band('JAVITS CENTER',228,10)
 })
 card(66,(w,h,bg)=>{
   bg('#dd3225')
   for(let i=0;i<6;i++){line(i*16-32,205,104+i*16,-30,i%2?'#23272e':'#fff4da',11)}
   c.fillStyle='#dd3225';c.fillRect(0,141,128,122)
   band('MoMA',183,52);band('MODERN  ART',221,14)
 })
 card(67,(w,h,bg)=>{
   bg(gradient(0,0,0,h,'#e7deb8','#ccab75','#2a3f41'))
   circle(62,78,55,'#f7ead2')
   for(let s=0;s<5;s++)path('M-18 '+(102+s*19)+'Q66 '+(38+s*32)+' 150 '+(112+s*12)+'V265H-20Z',['#b0aa86','#869682','#515f57','#253539','#071a23'][s])
   script('Hudson',186,31);band('V A L L E Y',223,13)
 })
 card(68,(w,h,bg)=>{
   bg('#ece9e2')
   c.save();c.translate(63,124);c.scale(.87,2.38);type('H&M',0,0,58,'#b21e2f',127,'italic 900','Arial');c.restore()
 })
 card(69,(w,h,bg)=>{
   bg('#151b26')
   c.save();c.translate(61,114);c.scale(1.1,.61);dial(0,0,81);c.restore()
   c.fillStyle='#111522';c.fillRect(0,177,128,79);band('CITIZEN',210,32)
 })
 card(70,(w,h,bg)=>{
   bg('#112132')
   for(let i=0;i<28;i++){
     const a=i/27,r=28+32*sin(a*3.2)
     c.lineWidth=1.9;c.strokeStyle=i%3?'#42e7eb':'#e3cf83'
     c.beginPath();c.ellipse(56,74+i*3,r,16,a*PI,0,TAU);c.stroke()
   }
   band('SOUND',210,32);band('IN   MOTION',238,11)
 })
 card(71,(w,h,bg)=>{
   bg('#d8c6aa')
   c.save();c.translate(67,128);c.rotate(.3);c.scale(.91,1.27)
   path('M-44 -31Q-42 -17 0 -15Q38 -15 44 -40L52 56L20 56L14 13L-12 13L-16 56L-50 56Z',gradient(-47,-36,42,52,'#22293c','#6179a2','#283246'))
   for(let x of [-47,-15,21,47])line(x,-11,x*.87,53,'#b49474',1)
   line(-41,-22,39,-22,'#c4a487',1)
   c.restore()
   band('DENIM',31,31,ink);band('FALL  EDIT',225,14,ink)
 })
 card(72,(w,h,bg)=>{
   bg(gradient(0,0,w,h,'#1220d7','#1167ff','#150bdd','#002bff','#1113a3'))
   c.save();c.translate(64,128);c.scale(4.65,1);c.rotate(-PI/2)
   for(let i=-1;i<=1;i++){
     type('riff',i*81-17,0,17.4,white,33,'italic 900','Georgia')
     type('seltzer',i*81+16,.3,8.3,'#bbf8ff',28,'500')
     circle(i*81+39,0,1.32,'#77ffff')
   }
   c.restore()
 })
 labels.forEach(([label,bg,fg],i)=>card(i+24,(w,h,fill)=>{
   fill(bg)
   if(i===7){
     for(let q=0;q<4;q++){
       c.save();c.translate(76+q*119,33);c.scale(2.44,1)
       type(label[q],0,0,68,fg,42);c.restore()
     }
   }else type(label,w/2,h/2+1,i<7?26:51,fg,w-(i<7?10:26),i===11||i===13?'italic 900':'900',i===11||i===13||i===22?'Georgia':'Arial')
 }))
}

// Five Times Square. One small sheet shared by every illuminated sign on
// the parcel. The four rose-gold panels form a synchronized original campaign.
// 0 corner   1 avenue / return   2,3 42nd St   4 lobby   5–11 shop lettering
const fifthCards=[[0,0,576,736],[576,0,448,238],[576,238,448,314],
 [576,552,192,184],[768,552,256,184],[0,736,512,56],[512,736,512,56],
 [0,792,512,84],[512,792,256,84],[768,792,256,84],[0,876,640,148],[640,876,384,148]]
if(typeof window==='undefined'){
 self.CitySheetPainter=artwork
 self.CityFivePainter=(k,c)=>{
   const jobs=[]
   drawFive(k,c,jobs,{})
   for(const paint of jobs)paint()
 }
 return
}
// The original six-photo contact sheet is decoded once for all Broadway
// parcels. Stamp it into the existing sign pages before upload, so a turn
// past a storefront never needs another billboard sampler or draw call.
// Keep the drawn campaigns intact on slow, offline or non-browser loads.
function primeCampaigns(k){
 if(!k.shared||typeof Image==='undefined')return
 const entry=k.shared.squarePhotos
 if(entry)return entry
 const img=new Image()
 const q=k.shared.squarePhotos={img,ready:false,failed:false,waiting:new Set()}
 img.decoding='async'
 img.onload=async()=>{
   try{
     if(img.decode)await img.decode()
     q.ready=img.naturalWidth===1536&&img.naturalHeight===1024
   }catch(e){q.ready=false}
   q.failed=!q.ready
   if(q.ready)for(const callback of q.waiting)callback()
   q.waiting.clear()
 }
 img.onerror=()=>{q.failed=true;q.waiting.clear()}
 img.src='data/times-campaigns.webp'
 return q
}
// Most stages have the photo by the time they finish painting. On an
// immediate (non-staged) visit, don't leave a parcel without its campaign.
function onCampaign(k,tex,draw){
 const q=primeCampaigns(k)
 if(!q||q.failed)return
 if(q.ready){draw();return}
 const cancel=()=>q.waiting.delete(finish)
 function finish(){
   tex.removeEventListener?.('dispose',cancel)
   if(!tex.image?.width)return
   draw()
   tex.needsUpdate=true
   k.prepare?.queueTexture?.(tex)
 }
 q.waiting.add(finish)
 tex.addEventListener?.('dispose',cancel)
}
// Design space is proportional to the physical surface, even for small
// poster cells that the LED shader stretches around a corner.
const photoAspects={3:.85,10:1.524,14:1.345,20:1.489,22:2.328,59:.802,60:.802,62:.533,
  scent:2,move:1,eye:1,chrono:1,city:.65,beach:.657,burger:1.714}
function campaign(k,c,id,x,y,w,h){
 const entry=primeCampaigns(k)
 if(!entry?.ready)return false
 const W=Math.round(photoAspects[id]*512),H=512,mid=W*.5
 const white='#fffefa',vanilla='#fff0d9',red='#f4112b',mint='#a0fce7'
 c.save()
 c.translate(x,y);c.scale(w/W,h/H)
 c.beginPath();c.rect(0,0,W,H);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
 c.textAlign='center';c.textBaseline='middle';c.shadowColor='transparent';c.shadowBlur=0
 function box(color,X=0,Y=0,U=W,V=H){c.fillStyle=color;c.fillRect(X,Y,U,V)}
 function fade(a,x,y,X,Y,...colors){
   const g=c.createLinearGradient(x,y,X,Y)
   colors.forEach((color,n)=>g.addColorStop(n/(colors.length-1),color))
   box(g,...a)
 }
 function title(label,X,Y,size,max,color=white,weight='900',family='Arial'){
   c.font=weight+' '+size+'px '+family
   c.fillStyle=color;c.fillText(label,X,Y,max)
 }
 function shot(n,X,Y,size){
   c.drawImage(entry.img,(n%3)*512+2,Math.floor(n/3)*512+2,508,508,X,Y,size,size)
 }
 function cross(X,Y,size){
   box('#ed0028',X-size*.5,Y-size*.5,size,size)
   box(white,X-size*.077,Y-size*.368,size*.154,size*.736)
   box(white,X-size*.368,Y-size*.077,size*.736,size*.154)
 }
 switch(id){
 case 3:
   shot(0,mid-286,0,512)
   fade([],0,292,0,516,'#69152c00','#8a0e33c4','#690929')
   title('ROSE',mid,409,127,W-35,white,'400','Georgia')
   title('C O L O U R    N° 9',mid,470,21,W-70,vanilla)
   break
 case 10:
   box('#021a42')
   shot(2,W-619,-9,620)
   fade([],130,0,458,0,'#031b44','#05244fad','#02103b00')
   title('BEAT',208,161,157,333,white,'italic 900')
   title('THE RAIN',202,288,146,351,'#bcff09','italic 900')
   box('#bcff09',43,392,61,6)
   title('N Y C   /   26.2',243,395,25,231)
   break
 case 14:
   box('#017d7a')
   shot(5,-41,-36,585)
   fade([],417,0,581,0,'#02595600','#004e51d2','#003739')
   title('G A P',548,224,112,231,white,'400','Georgia')
   title('F O O T W E A R',546,305,21,182,mint)
   break
 case 20:case 'scent':{
   const rosa=id==='scent'
   box('#580411')
   // Extend only the folds of dark satin along the copy edge.
   c.drawImage(entry.img,515,3,103,506,0,0,W,H)
   fade([],0,0,W,0,'#4f0718f2','#670415b8','#420615d9')
   c.save()
   if(!rosa){c.translate(W,0);c.scale(-1,1)}
   shot(1,0,0,512)
   fade([393,0,121,512],393,0,507,0,'#50041200','#550210b6','#570310')
   fade([511,0,104,512],511,0,614,0,'#570310','#52071400')
   c.restore()
   const X=rosa?728:185
   title(rosa?'R O S A':'Dior',X,204,rosa?145:137,rosa?477:284,white,'400','Georgia')
   title(rosa?'N °   4 7':'P A R I S',X,297,31,175,vanilla,'400','Georgia')
   title(rosa?'E A U   D E   P A R F U M':'EAU DE PARFUM',X,395,22,rosa?296:222,'#f4bf8d','400')
   break
 }
 case 22:
   box('#101113')
   shot(3,-55,-87,686)
   fade([],497,0,628,0,'#12141500','#101113')
   cross(835,133,65)
   title('TISSOT',831,251,154,538)
   title('S W I S S    •    1 8 5 3',832,351,31,381,white,'400')
   break
 case 59:
   box('#0c0d12')
   shot(3,0,63,W)
   fade([],0,91,0,49,'#0c0d1200','#0c0d12')
   fade([],0,405,0,468,'#0c0d1200','#0c0d12')
   title('TISSOT',mid+23,53,65,275)
   cross(49,50,44)
   title('S W I S S    M A D E',mid,469,21,W-68)
   break
 case 60:
   box('#055d5a')
   shot(5,0,61,W)
   fade([],0,117,0,59,'#00444100','#004441')
   fade([],0,436,0,468,'#00656000','#006560')
   title('SKECHERS',mid,55,65,W-45,white,'italic 900')
   title('G O   •   N E W    Y O R K',mid,474,21,W-72,white)
   break
 case 62:
   box('#4d0611')
   shot(1,mid-201,71,402)
   fade([],0,100,0,67,'#51071800','#510718')
   fade([],0,417,0,470,'#52061700','#520617')
   title('ROSE',mid,51,76,W-29,white,'400','Georgia')
   title('EAU DE PARFUM',mid,461,23,W-33,vanilla,'400')
   break
 case 'move':
   shot(5,0,34,W)
   fade([],0,112,0,30,'#00474700','#004747')
   title('MOVE.',mid,70,114,460,'#d5ff2b','italic 900')
   break
 case 'eye':
   shot(0,-3,0,516)
   fade([],0,329,0,516,'#3b091500','#440d23d4')
   title('BE SEEN',mid,434,107,W-45,white,'400','Georgia')
   break
 case 'chrono':
   shot(3,-48,-102,602)
   fade([],0,315,0,480,'#0f0f1000','#090b0c')
   title('MIDNIGHT',mid,423,76,W-71,white,'400','Georgia')
   title('N E W    Y O R K',mid,474,21,243,'#e8d4b1')
   break
 case 'city':
   shot(2,mid-345,0,516)
   fade([],0,283,0,520,'#00183600','#001535df')
   title('CITY',mid,397,131,W-38,white,'italic 900')
   title('N E W    Y O R K',mid,469,25,W-55)
   break
 case 'beach':
   shot(0,mid-291,0,512)
   fade([],0,298,0,523,'#8b201500','#8b1a3ed3')
   title('COAST',mid,397,99,W-32,white,'400','Georgia')
   title('SUMMER   EDITION',mid,458,22,W-54,white,'400')
   break
 case 'burger':
   box('#b10902')
   shot(4,W-561,-19,561)
   fade([],304,0,429,0,'#b10902','#c91e07a8','#ff370000')
   title('Big',153,219,131,219)
   title('bite.',169,324,147,252)
   title('DOUBLE  CHEESE',166,419,23,240,'#ffcc2e')
   break
 }
 c.restore()
 return true
}
const theatreStills=[22,59,60,3,10,14,62,20].map(i=>
 i<8?[i,i*256,0,256,512]:i<24?[i,i%4*512,512+Math.floor((i-8)/4)*256,512,256]:
 [i,(i-57)*128,1792,128,256])
function* finishClips(k,data,jobs){
 // These stamps sit inside the left 256 pixels of their cards. Copy
 // just the affected scan lines, never the full 4 megapixel sheet.
 const tile=document.createElement('canvas')
 tile.width=1280;tile.height=1280
 const ctx=tile.getContext('2d',{willReadFrequently:true})
 const image=ctx.createImageData(256,512)
 for(const job of jobs){
   const h=job.y<512?512:256
   for(let j=0;j<h;j++){
     const a=((job.y+j)*2048+job.x)*4
     image.data.set(data.subarray(a,a+1024),j*1024)
   }
   ctx.putImageData(image,job.x,job.y,0,0,256,h)
   ctx.save();ctx.translate(job.x,job.y)
   ctx.beginPath();ctx.rect(0,0,256,h);ctx.clip()
   artwork(k,ctx,null,job)
   ctx.restore()
   const stamped=ctx.getImageData(job.x,job.y,256,h).data
   for(let j=0;j<h;j++)data.set(stamped.subarray(j*1024,j*1024+1024),((job.y+j)*2048+job.x)*4)
   yield
 }
 // A short grace period covers parallel fetch and decode. The worker
 // and synchronous fallback use exactly the same original vector sheets.
 const q=k.shared?.squarePhotos
 if(q){
   for(let n=0;n<16&&!q.failed&&!q.ready;n++)yield
   if(q.ready)for(const [id,x,y,w,h] of theatreStills){
     campaign(k,ctx,id,0,0,w,h)
     const part=ctx.getImageData(0,0,w,h).data
     for(let j=0;j<h;j++)data.set(part.subarray(j*w*4,(j+1)*w*4),((j+y)*2048+x)*4)
     yield
   }
 }
 tile.width=1
}
window.CityTheatreClips=finishClips
// Each quad carries artwork ID and animation mode in the integer parts of its UVs.
// The varied campaigns share one draw surface, one static atlas, and the scene clock.
// Average colour of the animated faces and luminous lettering, sampled
// at the street from their real cabinet positions and orientations.
const washColors=[0x5996ff,0xff5b5a,0xead5ff,0xff82cd,0x9872ed,0xffdc78,0xf99177,0xac73ff,
  0xf175a1,0x5eabff,0x6c9aff,0xf3f1ed,0xff507b,0x496eff,0x88d9d5,0xffc473,
  0xe66a88,0xff724e,0x8499d9,0x6986d5,0xe7775d,0x4bc0e8,0xb0b1b4,0x647dd3]
function washColor(index){
  return index<24?washColors[index]:index<56?labels[index-24]?.[2]||0xe4e7f7:
     index===56||index>=69?0x487cff:washColors[index-49]
}
function screens(k,far){
 const T=k.T,cache=k.shared.squareLed||={}
 if(cache.sign)return cache
 primeCampaigns(k)
 function campaigns(queue){
   const map=k.tex(2048,2048,c=>{
     artwork(k,c,queue)
     for(const card of theatreStills){
       const stamp=()=>campaign(k,c,...card)
       if(queue)queue.push(stamp)
       else stamp()
     }
   },true)
   map.name='Times Square | House campaigns';map.anisotropy=4
   return map
 }
 // A distant skyline load shouldn't spend an entire frame typesetting
 // 72 separate displays. Keep their colour fields in the animated UV
 // layout until the full sheet can be swapped in with one GPU upload.
 function preview(){
   const hues=['#123da6','#df2428','#dcc7ef','#8f413f','#34256e','#ffdc47','#803d35','#633094',
     '#db547b','#145cb7','#15599a','#e1dcd9','#bf144a','#172bf4','#277b76','#f2be57',
     '#c95271','#ec5534','#2b3658','#254f95','#882d2a','#196e80','#414446','#182542']
   return k.tex(128,128,c=>{
     for(let i=0;i<8;i++){c.fillStyle=hues[i];c.fillRect(i*16,0,16,32)}
     for(let i=0;i<16;i++){c.fillStyle=hues[i+8];c.fillRect(i%4*32,32+(i>>2)*16,32,16)}
     labels.forEach(([,bg,fg],i)=>{
       const x=i%4*32,y=96+(i>>2)*2
       c.fillStyle=bg;c.fillRect(x,y,32,2)
       c.fillStyle=fg;c.fillRect(x+2,y+.5,28,.42)
     })
     for(let i=0;i<16;i++){c.fillStyle=i===15?'#173aff':hues[i+8];c.fillRect(i*8,112,8,16)}
   })
 }
 const staged=typeof requestIdleCallback==='function'
 const m=cache.sign=new T.MeshBasicMaterial({map:staged?preview():campaigns(),toneMapped:false})
 function install(atlas){
   if(k.shared.squareLed?.sign!==m){atlas.dispose();return}
   const old=m.map
   m.map=atlas
   if(cache.retail)cache.retail.pane.uniforms.lights.value=atlas
   old.dispose()
 }
 function local(){
   const queue=[]
   let atlas,index=0
   function paint(deadline){
     if(k.shared.squareLed?.sign!==m){atlas?.dispose();return}
     const end=performance.now()+Math.min(3.4,deadline.timeRemaining())
     if(!atlas)atlas=campaigns(queue)
     do{queue[index++]()}while(index<queue.length&&performance.now()<end)
     if(index<queue.length){requestIdleCallback(paint,{timeout:120});return}
     k.prepare?.queueTexture?.(atlas)
     install(atlas)
   }
   requestIdleCallback(paint,{timeout:120})
 }
 if(staged){
   if(window.CityPrint)CityPrint(k,'theatre',install,local)
   else local()
 }
 m.name='Broadway | lenticular LED';m.userData.noShadow=true
 m.onBeforeCompile=shader=>{
   shader.uniforms.tsSeconds=k.time||{value:0}
   shader.fragmentShader='uniform float tsSeconds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 cell=floor(vMapUv);
    vec2 st=clamp((fract(vMapUv)-.04)/.92,0.,1.);
    float id=cell.x;
    float mode=cell.y;
    float phase=tsSeconds+id*1.71;
    vec2 q=st;
    float gleam=0.;
    vec3 tint=vec3(1.);
    if(id==56.){
      vec2 uv=st*vec2(92.,48.);
      float twinkle=.5+.5*sin(phase*1.7+cos(floor(uv.x)*3.41)*3.+floor(uv.y)*1.43);
      vec3 color=.52+.48*cos(vec3(2.4,1.,0.)+sin(tsSeconds*.34)*1.7+st.y*1.5+sin(st.x*6.283));
      diffuseColor.rgb=(color*color+vec3(.018,.094,.39))*(.94+twinkle*1.25);
      float edge=length(fract(uv)-.5);
      diffuseColor.rgb*=mix(.45+.55*(1.-smoothstep(.38,.48,edge)),1.,smoothstep(.45,1.6,length(fwidth(uv))));
    }else{
      if(mode==1.){
        q=(st-.5)*(.958+.039*sin(phase*.71))+.5;
        gleam=.21*pow(max(0.,1.-abs(st.x+st.y*.39+1.-mod(phase*.21,3.5))),5.);
      }
      if(mode==2.)q.x=fract(st.x+tsSeconds*.057);
      if(mode==3.)tint=.96+.16*cos(phase*.79+vec3(0.,1.,3.)+st.y*2.);
      if(mode==5.){
        // Two parts of the same campaign. A rolling glint crosses the
        // aluminium can then races up the blade, in physical metres.
        float blade=step(70.,id);
        float y=mix(st.y*24.384,st.y*51.522+32.7,blade);
        float wave=sin(tsSeconds*1.25-y*.17+st.x*1.18);
        float fan=mod(tsSeconds*18.,141.)-y+4.8*st.x-14.;
        float flare=(1.-smoothstep(0.,6.,abs(fan)))*.21;
        q=(st-.5)*mix(.969+.023*wave,1.,blade)+.5;
        vec2 r=q-vec2(.65,.48);
        gleam=flare+.048*max(0.,wave);
        gleam+=(1.-blade)*.22*(1.-smoothstep(.0,.053,abs(r.x-r.y*.19+.058*wave)))*(1.-smoothstep(.22,.32,abs(r.y)));
        tint=vec3(1.+.32*wave,1.+.28*wave,1.);
      }
      if(mode==4.){
        float progress=mod(phase,18.);
        float wipe=progress<9.?progress-5.6:progress-14.6;
        float show=smoothstep(st.x+st.y*.19,st.x+st.y*.19+.115,wipe);
        if(progress>9.)show=1.-show;
        float second=id==4.?70.:id==15.?8.:id==17.?23.:id==60.?65.:id==59.?67.:id==3.?62.:id==21.?16.:id==22.?15.:id==66.?17.:id==5.?64.:id==19.?8.:id;
        id=mix(id,second,step(.5,show));
        gleam=min(show,1.-show)*.61;
      }
      vec2 origin,span;
      if(id<8.){
        span=vec2(256.,512.);origin=vec2(id*256.,0.);
      }else if(id<24.){
        span=vec2(512.,256.);origin=vec2(mod(id,4.)*512.,512.+floor((id-8.)/4.)*256.);
      }else if(id<56.){
        span=vec2(512.,32.);origin=vec2(mod(id,4.)*512.,1536.+floor((id-24.)/4.)*32.);
      }else{
        span=vec2(128.,256.);origin=vec2((id-57.)*128.,1792.);
      }
      vec2 tc=(origin+vec2(2.5)+(span-5.)*vec2(q.x,1.-q.y))/2048.;
      // Sample gradients follow the uninterrupted face. A ticker seam or
      // wipe between distant cells must not pull a low mip of the atlas.
      vec3 ink=textureGrad(map,vec2(tc.x,1.-tc.y),dFdx(st)*span/2048.,dFdy(st)*span/2048.).rgb;
      vec2 grid=st*span*(id<24.?2.:1.);
      float aa=smoothstep(.32,1.05,length(fwidth(grid)));
      float led=smoothstep(.09,.24,min(fract(grid).x,fract(grid).y));
      float rim=smoothstep(0.,.009,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
      float gain=1.125+.074*sin(id*7.39);
      diffuseColor.rgb=(ink*gain*tint+gleam*.73+vec3(.009,.011,.015))*mix(.73+.27*led,1.,aa)*(.78+.22*rim);
    }
   `)
 }
 m.customProgramCacheKey=()=> 'TimesSquare:house:5'
 cache.light=new T.MeshBasicMaterial({color:0xffe7b1,toneMapped:false})
 cache.white=new T.MeshBasicMaterial({color:0xe7f9ff,toneMapped:false})
 cache.red=new T.MeshBasicMaterial({color:0xfb243d,toneMapped:false})
 return cache
}
function palette(k,far){
 const T=k.T,cache=screens(k,far)
 const glass=k.finish('glass')
 if(cache.glass)return cache
 cache.glass=glass
 cache.smoke=glass.clone();cache.smoke.onBeforeCompile=glass.onBeforeCompile;cache.smoke.customProgramCacheKey=glass.customProgramCacheKey
 Object.assign(cache.smoke,{transparent:true,opacity:.39,depthWrite:false})
 cache.smoke.userData.noShadow=true
 const rows=[
 ['#161e26','#303c48','#475d68','#15191e','#3b4650'],
 ['#1f2023','#35393f','#51565c','#131416','#696663'],
 ['#624e40','#cbab90','#594c49','#4c4440','#bc9475'],
 ['#1a3040','#2a4c63','#7093aa','#283c4a','#a9c1cf']
 ]
 rows.forEach(([dark,body,pane,bar,rail],index)=>{
   const rnd=k.rng(22311+index)
   const map=k.tex(512,512,(c,w,h)=>{
     c.fillStyle=body;c.fillRect(0,0,w,h)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=i*64,y=j*64,rock=index===2,l=rock?14:3,r=64-2*l
       c.fillStyle=dark;c.fillRect(x+l-2,y+7,r+3,49)
       c.fillStyle=bar;c.fillRect(x+l-1,y+6,r+2,48)
       c.fillStyle=rnd()<.1?'#88715a':pane;c.fillRect(x+l,y+9,r,43)
       c.fillStyle='rgba(1,7,11,'+(.07+rnd()*.38)+')';c.fillRect(x+l,y+9,r,43)
       c.fillStyle=rnd()<.12?'#e9cf99b0':'#b9c9d34f'
       if(rnd()<.46)c.fillRect(x+l,y+10,r,4+rnd()*25)
       if(rnd()<.35)c.fillRect(x+l+4,y+14,r-9,1.5)
       c.fillStyle=dark;c.fillRect(x+l,y+29,r,2)
       if(!rock)c.fillRect(x+31,y+8,2,47)
       c.fillStyle=rail;c.fillRect(x+1,y+55,62,2)
       if(rock){
         c.fillStyle='#85543c7d';c.fillRect(x+9,y+5,44,2);c.fillRect(x+10,y+5,2,48)
         c.fillStyle='#edd3abba';c.fillRect(x+9,y+53,46,2)
         for(let p=0;p<8;p++){
           c.fillStyle='#96644672'
           c.fillRect(x,y+p*8,p===0||p===7?64:11,1)
           c.fillRect(x+53,y+p*8,11,1)
         }
       }else{
         c.fillStyle='rgba(189,206,223,'+(.022*(1+(i+j)%4))+')'
         c.fillRect(x+5,y+11,r*.46,17)
         if((i*17+j*7)%4<2){
           c.fillStyle='#15192280';c.fillRect(x+6,y+42,r-7,1.5)
           c.fillRect(x+13,y+38,12,7);c.fillRect(x+37,y+34,9,8)
         }
       }
       c.fillStyle=rail;c.fillRect(x,y,1.4,64)
     }
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping
   let m=cache[index]=new T.MeshStandardMaterial({map,roughness:index===2?.73:.39,metalness:index===2?0:.13})
   m.name='Square | tower course '+index
   // A small analytic reflection field. Perspective and reflected verticals
   // vary with gaze, while opaque piers, metal caps and sills retain their albedo.
   m.onBeforeCompile=shader=>{
     shader.uniforms.squareClock=k.time||{value:0}
    if(index>=2)window.CityLocalGlass?.(k,shader,true)
     k.night?.emission(shader)
     shader.fragmentShader='uniform float squareClock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 tile=vMapUv*8.;
       vec2 uvWin=abs(fract(tile)-vec2(.5,.51));
       float paneMask=(1.-smoothstep(${index===2?'.192,.222':'.419,.451'},uvWin.x))*(1.-smoothstep(.30,.355,uvWin.y));
       vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       vec3 p=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix)*length(vViewPosition);
       float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
       vec2 delta=dir.xz/max(.34,length(dir.xz));
       vec2 at=p.xz+delta*39.;
       float x=(at.x-at.y)*.047;
       float y=(p.y+dir.y*45.)*.018;
       float cutoff=.8+1.86*fract(33.23*sin(floor(x)*237.163));
       vec3 refl=mix(vec3(.022,.031,.041),vec3(.29,.47,.68),smoothstep(cutoff-.035,cutoff+.035,y));
       refl+=.016*step(y,cutoff)*smoothstep(.1,.42,fract(x*7.))*smoothstep(.14,.56,fract(y*9.));
       float field=smoothstep(.05,.29,fract(x*1.4))*(1.-smoothstep(.21,1.22,y));
       refl+=field*(.108+.089*cos(vec3(.0,2.4,4.5)+floor(x*1.4)*3.57+squareClock*.17));
       ${index===3?`
       // UV multiples leave the repeating interior atlas undisturbed and
       // select a continuous clear, spandrel or bronze curtain. The same
       // material works on a low storefront and the ridge of the tower.
       float kind=floor(vMapUv.x/64.);
       vec2 aaPane=clamp(fwidth(tile),vec2(.0001),vec2(1.));
       vec2 uPane=fract(tile);
       vec2 edgePane=min(uPane,1.-uPane);
       vec2 minPane=vec2(.021,.009);
       vec2 bars=1.-smoothstep(minPane-aaPane*.42,minPane+aaPane*.42,edgePane);
       bars*=min(vec2(1.),2.*minPane/aaPane);
       vec3 coating=kind>2.5?vec3(.75,.755,.775):vec3(.506,.89,.986);
       float heavy=step(2.5,kind);
       vec3 oldLight=outgoingLight;
       vec3 skyGlass=mix(vec3(.704,.835,.995),vec3(.223,.424,.725),sqrt(max(0.,dir.y)));
       vec3 vista=mix(refl,skyGlass,.41*smoothstep(65.,220.,p.y+dir.y*62.));
       #ifdef CITY_LOCAL_GLASS
         // Nearby glass uses the same opposite facades and locally
         // captured light as the surrounding city window system.
         vec3 V=normalize(vViewPosition)*mat3(viewMatrix);
         vec3 N=normal*mat3(viewMatrix);
         float fd=dot(V,N);
         float strength=1.-smoothstep(80.,145.,length(vViewPosition));
         if(strength>.005&&fd>.017&&abs(N.y)<.14){
           vec2 angle=vec2(dot(dir,vec3(N.z,0.,-N.x)),dir.y)/fd;
           vec2 curve=uPane-.5;
           angle+=.026*curve*(1.-4.*curve.yx*curve.yx);
           vista=mix(vista,mirrorVista(p,N,angle,vista,skyGlass,.986),strength);
         }
       #endif
       float variation=fract(17.24*sin(dot(floor(tile),vec2(1.89,4.561))));
       vec3 clearGlass=coating*min(vista,vec3(2.4))*(.514+.34*fres+.11*variation-.36*heavy);
       clearGlass+=(oldLight/(1.+.67*oldLight))*(.118+.189*variation);
       float ribbon=smoothstep(.634-aaPane.y*.52,.634+aaPane.y*.52,uPane.y);
       vec3 seam=vec3(.046,.061,.074)+.18*min(oldLight,vec3(.84));
       if(kind==2.)clearGlass=mix(clearGlass,vec3(.188,.193,.2)+.49*min(oldLight,vec3(.722)),ribbon*.857);
       if(kind>2.5){
           // The bronze curtain at 1500 Broadway is darkest at the
           // spandrels. Uneven internal blinds break the long sightline.
           float shade=fract(81.17*sin(dot(floor(tile),vec2(9.414,1.17))));
           float blind=smoothstep(.39-aaPane.y*.55,.39+aaPane.y*.55,uPane.y)*step(.837,shade);
           clearGlass*=vec3(.915,.832,.751)*(.791-.319*ribbon);
           clearGlass+=vec3(.033,.027,.021)*blind*(1.-ribbon);
           seam*=.742;
        }
       #ifdef CITY_INTERIOR
         seam=nxOutside(seam);
         clearGlass=nxOutside(clearGlass);
         vec3 nxRoom=nxTenancy(tile,550.+kind,.938,fwidth(tile));
         clearGlass+=nxRoom*(.308+.147*variation+.082*field)*(1.-.78*ribbon)*(1.-.33*fres);
       #endif
       outgoingLight=kind<.5?mix(oldLight,clearGlass,paneMask*.788):mix(clearGlass,seam,max(bars.x,bars.y));
       `:`
          ${index===2?`
          // Marker 64 carries Paramount's upper sash windows. Keep the
          // neighboring tiled walls on the cheaper painted course.
          if(vMapUv.x>63.5){
             vec2 aa=clamp(fwidth(tile),vec2(.001),vec2(1.));
             vec2 cell=fract(tile);
             vec2 pane=1.-smoothstep(vec2(.258,.324)-aa*.46,vec2(.258,.324)+aa*.46,uvWin);
             paneMask=pane.x*pane.y;
             float distant=smoothstep(.11,.46,max(aa.x,aa.y));
             vec2 b=vec2(tile.x*11.+.5*mod(floor(tile.y*39.),2.),tile.y*39.);
             vec2 bf=abs(fract(b)-.5);
             vec2 mortar=smoothstep(vec2(.426,.386),vec2(.49,.49),bf);
             vec2 edge=1.-smoothstep(vec2(.14),vec2(.83),aa*vec2(11.,39.));
             float grain=fract(117.43*sin(dot(floor(b),vec2(13.1,7.33))));
             float brick=1.024-dot(mortar*edge,vec2(.18,.14))+.164*(grain-.5)*edge.y;
             vec2 id=floor(tile);
             float room=fract(71.37*sin(dot(id,vec2(1.273,4.19))));
             float shade=fract(29.71*sin(dot(id,vec2(9.51,1.42))));
             float blind=step(.63,room)*smoothstep(.733-.281*shade-aa.y*.55,.733-.281*shade+aa.y*.55,cell.y);
             float rail=1.-smoothstep(.008,.024+aa.y*.68,abs(cell.y-.474));
             rail*=min(1.,.028/aa.y);
             // Reveal shadow along the cut jamb and the underside of the lintel.
             float contact=max(smoothstep(.18,.26,uvWin.x),smoothstep(.756,.832,cell.y));
             vec3 vista=refl;
             #ifdef CITY_LOCAL_GLASS
               vec3 V=normalize(vViewPosition)*mat3(viewMatrix);
               vec3 N=normal*mat3(viewMatrix);
               float fd=dot(V,N);
               float nearPane=1.-smoothstep(52.,118.,length(vViewPosition));
               if(nearPane>.01&&fd>.025&&paneMask>.05){
                  vec2 angle=vec2(dot(dir,vec3(N.z,0.,-N.x)),dir.y)/fd;
                  angle+=(cell-.5)*(.026+.013*room);
                  vista=mix(vista,mirrorVista(p,N,angle,vista,vec3(.32,.46,.67),.861),nearPane);
               }
             #endif
             vec3 wood=outgoingLight*vec3(1.038,.998,.963)*brick;
             vec3 paneLight=mix(outgoingLight*.798,vec3(.41,.37,.292)*(.53+.51*shade),blind*.717);
             paneLight*=1.-.429*contact*(1.-distant);
             refl=vista*vec3(.805,.987,.978)*(.804+.456*room)*(1.-.453*blind)*(1.-.827*rail);
             outgoingLight=mix(wood,paneLight*(1.-rail*.57),paneMask);
          }
          `:''}
         #ifdef CITY_INTERIOR
           refl=nxOutside(refl);
           vec2 nxPixel=fwidth(tile);
           vec3 nxRoom=nxTenancy(tile,219.,.737,nxPixel);
           outgoingLight+=nxRoom*.507*mix(paneMask,${index===2?'.251':'.544'},smoothstep(.22,.823,max(nxPixel.x,nxPixel.y)));
         #endif
         outgoingLight+=paneMask*refl*(.32+.55*fres);
       `}
       #include <opaque_fragment>
     `)
   }
   // The first two courses differ only in their painted maps.
   m.customProgramCacheKey=()=> 'TimesSquare:panes:3:'+(index===1?0:index)
 })
 return cache
}
const dark=0x14151a,steel=0x384048,alum=0x84939d,gold=0xd6af65,brass=0x79604b
// Tenant names are set in ordinary type. No imported logos or campaigns.
// Each row identifies a sign colour, text treatment and class of interior.
const tenants={
 one:['ONE TIMES SQUARE','#151b2d','#f2f7ff',0],
 sky:['SKYWALK','#312373','#e4ecff',0],
 tickets:['TICKETS','#152b4f','#f4e1b7',0],
 cafe:['Hard Rock Cafe','#711526','#ffce73',1],
 cane:["RAISING CANE’S",'#1f1716','#fff4dd',1],
 taco:['TACO BELL','#392367','#f1e8fc',1],
 bubba:['BUBBA GUMP','#881e14','#f2d5a6',1],
 pickle:['1501  BROADWAY','#163935','#c7ed8a',4],
 carmine:["Carmine’s",'#421611','#ffebbb',1],
 paramount:['1501 BROADWAY','#191718','#e6c498',4],
 astor:['1515  BROADWAY','#24262c','#f0ead9',4],
 minsk:['MINSKOFF THEATRE','#2e2421','#ebce84',5],
 palladium:['PALLADIUM','#14131c','#e8d9da',5],
 skechers:['SKECHERS','#172b52','#ffffff',2],
 tissot:['TISSOT','#101015','#fafafa',3],
 gift:['NEW YORK • GIFTS','#132442','#f8dc99',6],
 junior:["Junior’s",'#a42b24','#fff0d6',1],
 fish:['GORDON RAMSAY   FISH & CHIPS','#1b315f','#fff4d8',1],
 cake:["CARLO’S  TIMES SQUARE",'#b41127','#fff6df',1],
 stars:['STARBUCKS','#153c32','#faf8ea',1],
 studio:['1500  BROADWAY','#252834','#ebe6d9',4],
 studioB:['TIMES SQUARE STUDIOS','#152348','#fafafa',5],
 gap:['G A P','#093a83','#ffffff',2],
 navy:['OLD NAVY','#111d35','#ffffff',2],
 mac:["McDonald’s",'#272222','#ffcc3d',1],
 reade:['DUANE READE','#082853','#f0f3f8',6],
 donut:["I’m donut ?",'#ede8dc','#1c2320',1],
 rise:['RiseNY','#111628','#f8c471',5],
 three:['THREE TIMES SQUARE','#252a34','#f7f3ec',4],
 touro:['TOURO UNIVERSITY','#163650','#e9eff6',4],
 hnm:['H&M','#f1ede8','#c11722',2],
 market:['Nasdaq  MarketSite','#111725','#6ed6f7',5],
 four:['151  WEST  42ND','#28272b','#e3e0dd',4],
 knick:['THE KNICKERBOCKER','#1b1b1e','#f4e9d9',4],
 jake:['JAKE’S  @  THE KNICK','#252626','#efece7',1],
 cloud:['ST. CLOUD','#252323','#eed5ad',4],
 deli:['CAFE  •  DELI','#233734','#ddd6c2',1],
 newyork:['N E W  Y O R K','#172332','#f8eedb',6],
 books:['BOOKS  •  NEWS','#17191e','#fcf6ed',6],
 service:['DELIVERIES','#302e2f','#b6afa5',7],
 doors:['ENTRANCE','#25282f','#ebe5d7',4],
 phone:['GORDON RAMSAY','#ba1b28','#fffadf',1],
 stage:['PALLADIUM','#14131c','#e8d9da',5],
 rock:['ROCK SHOP','#3a211c','#ffedcc',1],
 news:['CBS  NEWS','#171f2b','#f4f5fb',5],
 blade:['1500','#0d1219','#eaf7ff',4],
 seven:['7    TIMES   SQUARE','#1c282f','#f3f1e6',4],
 train:['Subway','#121722','#ffd684',4]
}
const roomNames=Object.keys(tenants)
// Keep local shop transforms in traversal order. Both the staged scheduler
// and the synchronous export draw the envelope first, then the same shops.
const shopping=Symbol()
function windowsAtlas(k,steps){
 const T=k.T,r=k.rng(4339142)
 const apparel=window.CityRetailWalls?.(k)
 // 48 lettering slots, eight perspective rooms and sixteen window cards.
 const texture=k.tex(1536,2048,c=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const ramp=(x,y,X,Y,...colors)=>{
     const g=c.createLinearGradient(x,y,X,Y)
     colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
     return g
   }
   const oval=(x,y,w,h,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()}
   const light='#ffeac0'
   const draw=fn=>steps?steps.push(fn):fn()
   roomNames.forEach((id,i)=>draw(function shopLetter(){
     const [name,bg,fg]=tenants[id]
     c.save();c.translate(i%3*512,Math.floor(i/3)*48)
     rect(0,0,512,48,bg)
     if(id==='train'){
       // Upper platform marquee across 42nd. Each route circle follows
       // the red travelling wave below it. Amber bulbs fill the lettering.
       c.textAlign='center';c.textBaseline='middle'
       c.save();c.scale(1.092,1)
       const stops='NQRWS1237'
       for(let j=0;j<stops.length;j++){
         const x=20.4+30.04*j,y=21.37+4.6*sin(j*1.117)
         c.fillStyle=j<4?'#f3e8bf':'#25525b';c.fillRect(x-12.5,y-12.5,25,25)
         c.font='bold 20px Arial';c.fillStyle=j<4?'#11131a':'#fffbef'
         c.fillText(stops[j],x,y+.9)
       }
       c.restore();c.scale(1.312,1)
       c.font='bold 38px Arial';c.fillStyle='#91461d';c.fillText('Subway',310,20.9)
       c.fillStyle=fg;c.fillText('Subway',310,19.1)
       c.fillStyle='#4b1a0e80'
       for(let j=0;j<11;j++)c.fillRect(233,j*3.03+2,152,.7)
       for(let j=0;j<48;j++)c.fillRect(237+j*3.06,1,.66,33)
       c.restore();return
     }
     if(id==='blade'){
       c.font='900 40px Arial';c.textAlign='center';c.textBaseline='middle'
       c.scale(3.5,1);c.fillStyle=fg
       for(let j=0;j<4;j++)c.fillText(name[j],(64+j*128)/3.5,24)
       c.restore();return
     }
     const face=['cafe','cane','junior','carmine','cake','knick','cloud','jake'].includes(id)?'Georgia':'Arial'
     c.font=(['cafe','junior','carmine'].includes(id)?'italic ':'')+'bold 36px '+face
     c.textAlign='center';c.textBaseline='middle'
     c.scale(Math.min(2.34,466/Math.max(c.measureText(name).width,1)),1)
     c.fillStyle='#090a0c';c.fillText(name,.5+256/c.getTransform().a,25)
     c.fillStyle=fg;c.fillText(name,256/c.getTransform().a,24)
     c.restore()
   }))
   // Sixteen illustrated window and menu cards share this texture with
   // the existing rooms. No per-shop samplers and no network assets.
   for(let i=0;i<16;i++)draw(function windowCard(){
     c.save();c.translate(i%8*192,1536+256*Math.floor(i/8))
     c.beginPath();c.rect(0,0,192,256);c.clip()
     const box=(x,y,w,h,a)=>rect(x,y,w,h,a),cream='#fff0cf',ink='#151625',chalk='#fffcf4'
     const text=(t,y,h,fill=chalk,font='Arial',width=168,x=96)=>{
       c.font='bold '+h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;c.fillText(t,x,y,width)
     }
     const path=(d,a)=>{c.fillStyle=a;c.fill(new Path2D(d))}
     const bg=['#173b30','#cb2537','#141327','#fcf4df','#123669','#25152c','#172d4d','#132a45','#153869','#881422','#c9d8d4','#f2ebda','#192331','#161e27','#25232b','#b31e28'][i]
     rect(0,0,192,256,bg)
     if(i<6){
       let [name,sub,...items]=[
        ['ESPRESSO','HANDCRAFTED','Latte','Cappuccino','Caffè Mocha','Flat White','COLD COFFEE','Cold Brew','Iced Coffee','Nitro Cold Brew'],
        ['ONE LOVE','CHICKEN FINGERS','Box Combo','Three Finger Combo','Sandwich Combo','Caniac Combo','EXTRAS','Crinkle-Cut Fries','Texas Toast','Lemonade'],
        ['CANTINA','TACOS','Crunchy Taco','Soft Taco','Chalupa Supreme','Cheesy Gordita','SPECIALTIES','Burritos','Nachos','Freezes'],
        ['CARLO’S','PASTRIES','Cannoli','Lobster Tail','Eclair','Cream Puff','CAKE BY THE SLICE','Red Velvet','Chocolate','Rainbow'],
        ['FISH & CHIPS','COMBOS','Fish & Chips','Fishwich','Chicken & Chips','Shrimp & Chips','DRINKS','Lemonade','Biscoff Shake','Iced Tea'],
        ['ORDER HERE','BURGERS','Big Mac','Cheeseburger','McDouble','Filet-O-Fish','MORE TO LOVE','Fries','McNuggets','Milkshakes']
       ][i]
       let a=i===3?'#8c1228':chalk,b=[cream,'#ffde99','#d9a1fc','#883728','#d6e9ff','#ffb918'][i]
       text(name,29,23,a,i===3?'Georgia':'Arial')
       for(let j=0;j<2;j++){
         let y=58+103*j
         box(18,y-12,156,1,b)
         text(j?items[4]:sub,y,12,b)
         for(let k=0;k<(j?3:4);k++)text(items[k+5*j],y+20+k*19,14,a,'Georgia',149)
       }
       box(21,246,150,1,b)
     }else if(i===6){
       rect(0,0,192,256,ramp(16,14,180,222,'#3daecf','#1f597e','#111f38'))
       text('SKECHERS',35,23);text('STEP INTO COMFORT',63,11)
       c.save();c.translate(102,138);c.rotate(-.32)
       path('M -87 10 Q -86 -1 -63 -2 L -28 -19 L -31 -33 L -12 -29 L 12 -15 L 45 -24 L 64 -20 L 75 10 L 58 31 L -79 29 Z',chalk)
       path('M -82 8 Q -24 22 74 4 L 70 14 Q 18 19 -82 13 Z','#95afbd')
       for(let z=-3;z<4;z++)box(z*20-12,27,17,4,'#2a3d43')
       for(let z=-4;z<0;z++)box(z*9+8,-7-z* -4,17,3,'#6999b9')
       c.restore()
       text('NEW YORK',227,19)
     }else if(i===7||i===8||i===13){
       const hue=i===7?'#9eb1bc':i===8?'#e4d4bc':'#bc2534'
       if(i===8)box(0,0,192,256,'#c8c8c2')
       box(0,210,192,46,i===8?ink:bg)
       path('M 34 70 L 76 53 Q 96 80 116 53 L 155 69 L 180 114 L 145 134 L 139 114 L 140 197 L 49 197 L 53 115 L 44 131 L 11 112 Z',hue)
       path('M 49 197 L 53 115 L 59 177 L 73 180 L 131 170 L 137 113 L 140 197 Z','#09142e38')
       text(i===7?'G A P':i===8?'OLD NAVY':'NEW YORK',117,21,i===13?cream:ink,'Georgia',83)
       text(i===7?'THE CLASSICS':i===8?'EVERYDAY FITS':'NYC',231,16)
     }else if(i===9){
       for(let j=0;j<3;j++)box(0,j*89,192,29,'#fae5bf')
       box(23,33,146,58,'#852524')
       text('CARLO’S',56,29,cream,'Georgia');text('TIMES SQUARE',77,11)
       oval(96,216,74,15,cream)
       path('M 36 125 L 149 94 L 148 187 L 36 220 Z','#efdfbf')
       for(let n=0;n<6;n++){
         c.save();c.translate(36,131+n*15);c.transform(1,-.289,0,1,0,0)
         box(0,0,112,10,['#a12946','#df9448','#eab235','#84a764','#4b808d','#6e4281'][n]);c.restore()
       }
       for(let j=0;j<11;j++)oval(45+j*9,121-j*2.5,8,6,'#fff9ea')
       oval(124,91,14,13,'#a41837')
     }else if(i===10){
       box(75,0,42,206,ink);oval(96,95,73,75,'#767779');oval(96,95,68,70,cream)
       oval(96,95,61,62,'#1b3743')
       for(let j=0;j<12;j++)oval(96+53*sin(j*PI/6),95-53*cos(j*PI/6),2,3,cream)
       path('M 97 99 L 62 72 L 96 91 L 129 67 L 96 99 Z',cream)
       text('TISSOT',122,10);box(0,191,192,65,chalk);text('SWISS WATCHES',221,17,ink)
     }else if(i===11){
       for(let j=0;j<9;j++)box(j*22,0,11,256,'#e5dabe')
       box(0,0,192,73,'#112933');text('NEW YORK',24,22);text('BROADWAY',51,15)
       for(let j=0;j<2;j++)for(let n=0;n<3;n++){
         let x=10+n*60,y=85+82*j
         box(x,y,50,73,[ink,'#b83e27','#284788'][(j+n)%3])
         oval(x+25,y+27,16,16,cream);text('NYC',y+28,10,ink,'Arial',29,x+25)
         box(x+5,y+57,39,2,cream);box(x+11,y+64,27,2,cream)
       }
     }else if(i===12){
       const col='#afe890'
       for(let j=-6;j<8;j++)box(j*27,0,1,256,'#455261')
       text('CITYPICKLE',62,25,col);text('8TH FLOOR',93,14,cream)
       oval(96,157,34,34,col)
       path('M72 163 L96 136 L120 163 L110 163 L101 153 L101 180 L91 180 L91 153 L81 163 Z',ink)
       text('1501 BROADWAY',221,13)
     }else if(i===14){
       for(let n=0;n<8;n++)for(let j=0;j<17;j++)oval(12+j*10.4,91+n*14,3,3,['#fff1a1','#b33346','#ec4884','#6153ad'][Math.floor((n+j)*.31)%4])
       text('PALLADIUM',35,24);text('TIMES SQUARE',59,13)
       text('BOX OFFICE',213,19,cream);text('WEST 44TH STREET',236,12)
     }else{
       box(0,0,192,256,'#b81023')
       text('RAISING',49,26,cream,'Georgia');text('CANE’S',93,39,chalk,'Georgia')
       box(13,124,166,2,cream);text('CHICKEN FINGERS',144,13,cream)
       text('TIMES SQUARE',205,16,chalk)
     }
     c.restore()
   })
   for(let n=0;n<8;n++)draw(function wallFace(){
     const b=n===4?'#7d6656':n===1?'#6f4032':n===3?'#555454':'#273039'
     c.save();c.translate(n%4*384,768+Math.floor(n/4)*384)
     c.beginPath();c.rect(0,0,384,384);c.clip()
     rect(0,0,384,384,ramp(0,0,0,384,'#222124',b,'#342c2c'))
     if(n===0){
       rect(12,58,360,198,ramp(0,0,380,0,'#051935','#193367','#192347','#091930'))
       for(let j=0;j<31;j++){
         const x=13+j*11.5,h=14+r()*114
         rect(x,254-h,11,h,'#0e1225')
         for(let v=0;v<h;v+=10)if(r()<.75)rect(x+3,245-v,4,5,r()>.56?'#69c4d5':'#fdbe6b')
       }
       for(let i=0;i<3;i++){
         rect(i*122+14,168,98,61,'#10121a')
         rect(i*122+19,173,88,51,'#24689a')
         for(let j=0;j<6;j++)rect(i*122+22,179+j*6,r()*54+16,2,'#c5ebff')
       }
     }
     if(n===5){
       // Tile five used to repeat the ticket office. Reuse the duplicate
       // tile for a stainless kitchen pass and ticket rail at short orders.
       rect(0,0,384,384,'#372324')
       for(let j=0;j<21;j++)for(let n=-1;n<14;n++)
         rect(n*28+(j%2)*14,j*13,26,11,j%4===1?'#963c2e':'#a34b35')
       for(let j=0;j<3;j++){
         const u=24+j*116
         rect(u,32,108,89,'#202027')
         rect(u+4,37,100,79,ramp(u,37,u,121,'#0e3148','#151e2b'))
         c.fillStyle='#fee5c0';c.textAlign='center';c.font='bold 9px Arial'
         c.fillText(['ORDER','SPECIALS','PICK UP'][j],u+54,52)
         for(let q=0;q<8;q++){
           rect(u+12,65+q*6,27+36*r(),2,'#c3cad1')
           rect(u+86,65+q*6,9,2,'#fabd67')
         }
       }
       const metal=ramp(36,146,350,149,'#625b53','#a4a6a5','#807677','#bbac8f','#7d7875','#a8a8a7')
       rect(27,153,329,104,metal)
       rect(19,132,344,39,ramp(0,133,0,169,'#c9b296','#969485','#5d6361'))
       for(let i=0;i<8;i++)rect(23+43*i,134,1,33,'#3f5052')
       rect(14,165,355,10,'#212627');rect(26,174,329,3,'#ffe79d')
       rect(27,178,330,75,ramp(0,171,0,252,'#1b222b7e','#101724d9'))
       for(let n=0;n<7;n++)rect(35+46*n,202,39,36,'#302e2c')
       rect(30,222,318,3,'#898374')
       for(let i=0;i<9;i++){
         rect(141+11*i,177,9,11+r()*16,'#e8dec6')
         rect(143+11*i,181,5,1,'#615344')
       }
       for(let x=36;x<300;x+=62){
         rect(x,223,41,24,metal)
         rect(x-2,219,45,5,'#b3ae96')
         rect(x+4,228,6,12,'#595a54')
       }
       rect(0,249,384,11,metal);rect(0,259,384,22,'#241d1b')
     }
     if(n===1){
       for(let j=0;j<24;j++){
         let x=j*16
         rect(x,0,14,268,j%3===0?'#61412e':'#593b2e')
         rect(x,0,1,266,'#8d6555')
       }
       for(let j=0;j<3;j++){
         rect(12+j*122,38,113,98,'#251d19')
         rect(19+j*122,42,101,14,'#a73f23')
         for(let v=0;v<9;v++)rect(21+j*122,64+v*7,47+r()*46,2.2,'#ffd795')
       }
       for(let j=0;j<2;j++){
         let y=187+j*49
         rect(9,y-34,366,32,'#29211e')
         for(let x=14;x<358;x+=11){
           const h=10+r()*18
           rect(x,y-h,8,h,['#bc5e29','#536041','#ddc691'][Math.floor(x/51+j)%3])
           rect(x+1,y-h+4,6,6,'#eadabc')
           rect(x+2,y-h-4,4,5,'#aa9078')
         }
         rect(11,y-3,362,7,'#967554')
         rect(18,y+2,348,1,'#dbab72')
       }
       rect(0,253,384,11,'#b6916f')
       rect(0,264,384,13,'#1f1615')
       for(let j=0;j<4;j++){
         const x=63+j*89
         rect(x-1,0,2,172,'#181515');oval(x,166,14,10,'#ce8a46');oval(x,170,13,4,'#fff4cb')
       }
     }
     if(n===2){
       // Keep the top of the sales floor quiet. The old full-height
       // rectangle stacks showed through the doors like a metal grille.
       rect(0,0,384,321,ramp(0,0,0,321,'#615954','#b3a99d','#715f50','#261f1a'))
       rect(0,12,384,9,'#403d3c')
       for(let u=64;u<384;u+=128){
         rect(u-7,16,14,12,'#353432');oval(u,26,6,2,'#fff1d1')
       }
       rect(0,104,384,219,'#4c3b30')
       rect(0,106,384,207,ramp(0,105,0,313,'#a8754d','#41342a','#251f1c','#83684e'))
       // An offline fallback with actual shoulders, lapels and hooks.
       // Use the same seed sequence as before for the other retailers.
       for(let i=0;i<5;i++){
         const x=i*76,tones=['#2a303c','#9a7553','#d6cab5','#46312b','#2d394c']
         rect(x,105,4,210,'#59402b')
         for(let j=0;j<3;j++)for(let v=0;v<5;v++){
            const a=x+9+v*12,h=4+4*r()
            rect(a,122+j*8-h,10+r()*2,h,tones[(v+i+j)%5])
         }
         rect(x+3,143,74,4,'#cc9764');rect(x+4,151,73,2,'#d8b580')
         for(let j=0;j<8;j++){
            const a=x+14+(j%4)*16,y=j<4?168:171,L=71+26*r()
            rect(a,152,1.4,19,'#be955d')
            const jacket=tones[(i+(j&1))%5]
            c.fillStyle=jacket;c.beginPath()
            c.moveTo(a-9,y+9);c.lineTo(a-2,y);c.lineTo(a+2,y);c.lineTo(a+8,y+6)
            c.lineTo(a+9,y+L);c.lineTo(a-8,y+L);c.closePath();c.fill()
            rect(a-6,y+8,4,L-9,'#150b0b4c')
            rect(a+4,y+13,2,L-15,'#fffbe62e')
         }
         rect(x+4,276,73,5,'#896849')
         for(let j=0;j<4;j++)rect(x+13+j%2*25,285+9*(j>>1),23,8,tones[(i+j)%5])
       }
       rect(0,315,384,5,'#bba995')
     }
     if(n===6){
       for(let i=0;i<5;i++){
         rect(8+i*75,16,5,348,'#b5a68a')
         for(let j=0;j<6;j++){
           const x=14+i*75,y=11+j*50
           for(let v=0;v<5;v++){
             const col=['#182b50','#70645f','#e5dfd2','#ac5b45','#a89373','#578296','#e8b03b'][Math.floor(r()*7)]
             rect(x+v*12,y+2+r()*11,9,26,col);rect(x+v*12,y+19,9,7,'#efe1a9')
           }
           rect(x-1,y+36,68,6,'#a09284')
         }
       }
     }
     if(n===3){
       rect(36,28,312,243,ramp(30,25,300,250,'#34343b','#b6a696','#232023'))
       for(let i=0;i<4;i++)for(let j=0;j<3;j++){
         const x=77+i*77,y=69+j*73
         rect(x-7,y-35,14,70,'#272325');oval(x,y,21,21,'#cb9e5b')
         oval(x,y,18,18,'#252635');rect(x-1,y-14,2,14,light);rect(x-2,y-2,13,2,light)
       }
     }
     if(n===4){
       for(let i=0;i<3;i++){
         const x=20+i*115
         rect(x,61,106,290,'#40312d')
         rect(x+5,68,96,283,ramp(x,0,x+100,0,'#383132','#b7a186','#c7b79c','#625548'))
         rect(x+52,68,2,282,'#292522');rect(x+41,49,21,10,'#30251e')
         rect(x+49,52,5,4,light)
       }
     }
     for(let i=0;i<13;i++)rect(0,317+i*6,384,3,'#29292964')
     for(let i=0;i<3;i++){
       const glow=c.createRadialGradient(76+i*119,15,0,76+i*119,15,118)
       glow.addColorStop(0,'#fff4bfc7');glow.addColorStop(1,'#f9e78800')
       rect(-30+i*119,0,238,155,glow)
     }
     if(n===7){
       rect(0,0,384,384,'#525357')
       for(let j=0;j<48;j++)rect(0,j*8,384,6,ramp(0,j*8,0,j*8+7,'#8a8a88','#535356','#353439'))
     }
     c.restore()
   })
 })
 // Tile 2 is shared by Times Square apparel stores. Reuse the existing
 // sales-floor plate below the gallery lights in this same atlas.
 const wardrobe=()=>apparel?.print(texture,[[8,768,873,384,209,.979,true]])
 if(steps)steps.push(wardrobe);else wardrobe()
 texture.anisotropy=3
 const signs=new T.MeshBasicMaterial({map:texture,toneMapped:false})
 signs.userData.noShadow=true
 const room=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),mall:{value:texture}},
   fog:true,vertexColors:true,
   vertexShader:`
     #include <common>
     #include <logdepthbuf_pars_vertex>
     #include <fog_pars_vertex>
     varying vec3 eyeSpace,wall,dim;
     varying vec2 at;
     void main(){
       wall=normal;dim=color;at=uv;
       eyeSpace=(modelMatrix*vec4(position,1.)).xyz;
       vec4 mvPosition=viewMatrix*vec4(eyeSpace,1.);
       gl_Position=projectionMatrix*mvPosition;
       #include <logdepthbuf_vertex>
       #include <fog_vertex>
     }`,
   fragmentShader:`
     #include <logdepthbuf_pars_fragment>
     #include <fog_pars_fragment>
     varying vec3 eyeSpace,wall,dim;
     varying vec2 at;
     uniform sampler2D mall;
     void main(){
       #include <logdepthbuf_fragment>
       vec3 V=normalize(cameraPosition-eyeSpace);
       vec2 D=-vec2(dot(V,vec3(wall.z,0.,-wall.x)),V.y)/max(.02,dot(wall,V));
       vec2 p=at*dim.xy;
       float key=floor(dim.z+.5);
       float category=mod(key,8.);
       float variety=floor(key/8.);
       vec2 edge=abs(step(vec2(0.),D)-at)*dim.xy/max(abs(D),vec2(.0001));
       float depth=min(7.9,dim.x*.42+2.);
       float t=min(depth,min(edge.x,edge.y));
       vec2 P=p+D*t;
       vec2 coord=vec2(P.x/dim.x,P.y/dim.y);
       vec3 col;
       if(category==4.&&((t<depth-.001&&edge.x<edge.y)||abs(P.x-dim.x*.5)>4.)){
         float x=t>=depth-.001?P.x:t;
         float band=fract(x/1.12);
         float raised=smoothstep(.012,.038,band)*smoothstep(.0,.018,1.-band);
         col=vec3(.119,.079,.052)*(.49+.51*raised);
         col*=.63+.37*smoothstep(.04,.27,fract(x*12.5));
         vec2 L=vec2(4.*(fract(x*.514)-.5),(dim.y-P.y)*1.41);
         col+=vec3(.986,.662,.313)/(1.+dot(L,L));
         if(P.y<.189)col*=.23;
       }else if(t>=depth-.001||edge.x<edge.y){
         float bays=max(1.,floor(dim.x/(category==1.?7.8:4.85)+.45));
         coord.x=category==4.?(P.x-dim.x*.5)/min(dim.x,8.)+.5:fract(coord.x*bays);
         if(t<depth-.001)coord.x=D.x>0.?1.-t/depth:t/depth;
         float roomTile=category==5.?0.:category;
         if(category==1.&&variety>=3.)roomTile=5.;
         vec2 tile=vec2(mod(roomTile,4.),1.-floor(roomTile/4.));
         vec2 uv=(clamp(coord,.014,.986)+tile)*.25;
         col=texture2D(mall,vec2(uv.x,.25+.75*uv.y)).rgb;
         if(category==1.){
           vec3 tint=variety==1.?vec3(.42,.76,.68):variety==2.?vec3(1.14,.38,.32):variety==3.?vec3(.51,.68,1.14):variety==4.?vec3(1.04,.64,.41):vec3(.87,.79,.79);
           if(P.y<1.1)col*=.45;
           col*=mix(tint,vec3(.74),smoothstep(.14,.6,col.r));
           // Dado, light rails and the edge of a working kitchen. Keep
           // the side returns distinct from the illuminated back bar.
           if(t<depth-.001){
             vec2 cell=fract(vec2(t*3.1,P.y*5.2));
             col=mix(col,(.079+.024*cell.y)*tint,.56);
             col*=.76+.24*smoothstep(.0,.031,min(cell.x,cell.y));
           }
           if(P.y<1.04)col=tint*(.057+.047*smoothstep(.016,.058,fract((t<depth-.001?t:P.x)*5.)));
           if(abs(P.y-1.062)<.035)col=vec3(.37,.285,.21);
           if(abs(P.y-3.634)<.026)col=variety==3.?vec3(.18,.46,.91):vec3(.93,.58,.15);
           if(t>=depth-.001&&variety==3.&&P.x<dim.x*.45&&P.y>1.106&&P.y<2.336){
             float slat=fract(P.x*.61);
             col=(vec3(.09,.115,.129)+pow(max(0.,sin(P.x*3.1)),8.)*.23)*(.41+.55*smoothstep(.004,.02,slat));
           }
         }
         col*=t>=depth-.001?1.32:.92;
         if(category==7.)col*=.89;
       }else{
         vec2 q=fract(vec2(P.x*.78,t*.79))-.5;
         col=vec3(.17,.14,.11)*(.85+.15*step(.02,.5-max(abs(q.x),abs(q.y))));
         if(D.y>0.){
           float beam=length(q*vec2(.63,1.));
           col=vec3(.075,.07,.068)+vec3(.32,.24,.163)/(1.+89.*beam*beam);
           col+=vec3(3.1,2.7,2.2)*(1.-smoothstep(.048,.079,beam));
         }else{
           col*=.62+.42*smoothstep(.0,2.,t);
           if(abs(P.x-.5*dim.x)<1.3&&t<1.13)col*=.19;
         }
       }
       if(category==7.)col=texture2D(mall,vec2(.75,.25)+vec2(.25,.1875)*clamp(at,.014,.986)).rgb;
       if(key>=48.)col=col*(.135+.124*fract(key*.439))+vec3(.013,.016,.019);
       gl_FragColor=vec4(col,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`})
 room.userData.noShadow=true
 const pane=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),lights:{value:k.shared.squareLed.sign.map}},
   fog:true,transparent:true,depthWrite:false,
   vertexShader:room.vertexShader.replace('dim=color','dim=vec3(0.)'),
   fragmentShader:`
     #include <logdepthbuf_pars_fragment>
     #include <fog_pars_fragment>
     varying vec3 eyeSpace,wall,dim;
     varying vec2 at;
     uniform sampler2D lights;
     void main(){
       #include <logdepthbuf_fragment>
       vec3 V=normalize(cameraPosition-eyeSpace);
       float facing=clamp(dot(wall,V),.08,1.);
       vec3 along=vec3(wall.z,0.,-wall.x);
       vec2 local=vec2(dot(eyeSpace,along),at.y*4.2);
       vec2 q=local-vec2(dot(V,along),V.y)*23./facing;
       q+=.29*(fract(local/vec2(1.95,3.23))-.5);
       vec2 panels=vec2(-q.x/14.,(q.y-5.5)/8.);
       float id=mod(floor(panels.x)*7.+floor(panels.y)*3.,16.);
       vec2 cell=fract(panels);
       vec3 col=texture2D(lights,vec2(.0,.625)+vec2(.25,-.125)*vec2(mod(id,4.),floor(id/4.))+vec2(.25,.125)*clamp(cell,.01,.99)).rgb;
       col*=.45+smoothstep(.003,.039,min(cell.x,cell.y));
       vec3 street=vec3(.049,.086,.123);
       street+=vec3(.16,.127,.088)*step(.9,fract(q.x/2.1))*step(1.,q.y);
       street+=vec3(.21,.154,.119)*step(.4,fract(q.x/7.))*smoothstep(2.5,3.8,q.y);
       col=mix(street,col,smoothstep(5.,5.8,q.y));
       col=mix(col,vec3(.68,.88,1.23),smoothstep(31.,51.,q.y));
       float fres=.125+.52*pow(1.-facing,3.);
       gl_FragColor=vec4(col+vec3(.023,.026,.037),fres);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`})
 pane.userData.noShadow=true
 return {signs,room,pane}
}
// Paint one group of labels, menu cards or rooms per stage. No other site
// can acquire a half-painted atlas if streaming cancels this landmark.
function prepareSquare(k,lod){
 const m=palette(k,lod===2)
 if(lod===2||m.retail)return
 const steps=[],surface=windowsAtlas(k,steps)
 for(let i=0;i<steps.length;){
   const l=i
   i+=i<roomNames.length?Math.min(9,roomNames.length-i):i<roomNames.length+16?4:2
   const r=Math.min(i,steps.length)
   k.phases(function paintShops(){
     if(m.retail)return
     for(let j=l;j<r;j++)steps[j]()
   })
 }
 k.phases(function publishShops(){
   // The LED atlas can finish its scheduled replacement between stages.
   surface.pane.uniforms.lights.value=m.sign.map
   m.retail||=surface
 })
}
// Cabinet backs, steel maintenance paths & mechanical installation. The short
// drum screens face inwards. Keep depth outside the façade and billboard plane.
// Sidewalk graphics use their own small page shared by the east face of
// One Astor and the plaza. The large LED tower and regular stores keep
// their existing texture dimensions. All illustrated events are fictional.
function designPromenade(k){
 const steps=[]
 const tex=k.tex(1024,2048,c=>{
   const ink='#101218',ivory='#fff4db',paper='#fffdf5',lime='#c9fa52',sky='#77ece6'
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
   const trace=(s,col)=>{c.fillStyle=col;c.fill(new Path2D(s))}
   const label=(txt,x,y,h,w,fg,style='bold',font='Arial')=>{
     c.font=style+' '+h+'px '+font;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fg
     c.fillText(txt,x,y,w)
   }
   const wash=(x,y,u,v,...colors)=>{
     const a=c.createLinearGradient(x,y,u,v)
     for(let i=0;i<colors.length;i++)a.addColorStop(i/(colors.length-1),colors[i])
     return a
   }
   const random=k.rng(48204)
   function patina(w,h){
     // Rubbed edges of enamel, sun-fading, streaks under the drip rail.
     const a=wash(0,0,w,h,'#ffffff23','#200e0408','#03090a34','#ffe9a928','#0817292a')
     rect(0,0,w,h,a)
     for(let j=0;j<44;j++){
       const x=w*random(),y=h*random()
       rect(x,y,.5+random()*.8,random()*19,'rgba(50,30,15,.13)')
       rect(x+random()*13,y+.6,random()*15,.71,'rgba(247,236,206,.26)')
     }
     for(let j=0;j<96;j++){
       const x=random()*w,y=(j%2?1:h)-random()*5*(j%2?-1:1)
       rect(x,y,random()*5,random()*2,j%4?'#25150559':'#f5e4c155')
     }
     for(let x of [8,w-8])for(let y of [8,h-8]){
       circle(x+.5,y+1,2.5,'#221e1a');circle(x,y,1.7,'#a99d85')
     }
   }
   const panel=(x,y,w,h,fn)=>steps.push(()=>{
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     rect(0,0,w,h,ink);fn(w,h)
     if(y>=608&&y<1024)patina(w,h)
     c.restore()
   })
   panel(0,0,768,88,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#021634','#142d51','#101c34'))
     const logo=t=>label('SKECHERS',384,t,84,710,'#11233a','italic 900','Arial Black')
     logo(48);logo(45)
     c.save();c.scale(1.32,1)
     label('SKECHERS',291,48,90,530,'#5094fd','italic 900','Arial Black')
     label('SKECHERS',291,43,90,530,paper,'italic 900','Arial Black')
     c.restore()
   })
   panel(768,0,256,88,(w,h)=>{
     rect(0,0,w,h,wash(0,h,w,0,'#11244a','#215391','#081932'))
     label('SKECHERS',128,32,38,234,paper,'italic 900','Arial Black')
     label('T I M E S   S Q U A R E',128,63,15,218,'#b8d6ff')
   })
   panel(0,88,768,88,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#352426','#13131d','#0c101b','#39272a'))
     c.save();c.scale(1.28,1)
     for(let i=0;i<2;i++)label('P A L L A D I U M',300,34-i*3,61,546,i?ivory:'#ad6940','900','Arial Black')
     label('T  I  M  E  S     S  Q  U  A  R  E',300,73,17,225,'#ffbd6d')
     c.restore()
     for(let i=0;i<18;i++)for(const x of [37+i*13,731-i*13])circle(x,74,2.3,ivory)
   })
   panel(768,88,256,88,()=>{
     rect(0,0,256,88,'#322324')
     label('PALLADIUM',128,32,34,235,paper,'900','Arial Black')
     label('B O X   O F F I C E    ›',128,66,15,232,'#ffd78a')
   })
   panel(0,176,1024,48,(w,h)=>{
     const labels=['ON SALE NOW','LIVE ON STAGE','BROADWAY • NYC','W 44 STREET   ›']
     for(let i=0;i<4;i++){
       const x=i*256
       rect(x,0,256,h,i===3?'#8d1826':'#28171c')
       label(labels[i],x+128,25,29,237,ivory,'bold')
     }
   })
   // Original playbills. Half-tone halos, matte cores and a distinct
   // silhouette let each light box read from the other side of Seventh.
   const gigs=[
     ['THE BLUE ROOM','QUARTET','OCT 08',sky,'#153668'],
     ['LOLA','& THE VELVETS','OCT 17','#ffbc65','#b71c37'],
     ['NOCTURNAL','CITY STRINGS','NOV 02','#ee8ae1','#402476'],
     ['BURST','THE LAST SHOW','NOV 11',lime,'#255741'],
     ['UPTOWN','ELECTRIC','NOV 24','#ff8e63','#473152']
   ]
   gigs.forEach(([name,sub,date,fg,bg],i)=>panel(i*204,224,204,384,(w,h)=>{
     const r=k.rng(913+i*35),tx=(t,y,s,a=paper,bold='bold',font='Arial',width=179)=>label(t,102,y,s,width,a,bold,font)
     rect(0,0,w,h,wash(0,h,w,0,ink,bg,ink))
     rect(0,0,w,30,fg);tx('P A L L A D I U M',16,14,ink)
     const disc=(x,y,R,color)=>{circle(x,y,R,color);circle(x,y,R*.855,bg);circle(x,y,R*.795,color)}
     if(i===0){
       for(let j=0;j<12;j++){
         const w=9+r()*21,y=184+r()*68,x=j*18-5
         rect(x,y,w,290-y,'#0e1221')
         for(let u=x+2;u<x+w-2;u+=5)for(let v=y+4;v<278;v+=7)if(r()>.38)rect(u,v,2,3,'#ffe9b8')
       }
       disc(117,168,69,fg)
       trace('M77 254 L90 211 Q65 201 65 184 Q47 182 54 176 L68 159 Q70 118 103 113 Q138 107 150 155 L135 169 Q120 182 129 212 L177 258 Z',ink)
       trace('M72 129 Q46 136 41 146 Q87 154 173 135 L142 125 L127 99 L82 102 Z',ink)
       rect(26,183,23,54,'#d8ded5');rect(34,238,5,51,'#b2c4c0')
       for(let j=0;j<7;j++)rect(29,188+j*6,17,3,ink)
     }else if(i===1){
       for(let j=0;j<9;j++)circle(102,191,103-j*9,j%2?bg:fg)
       trace('M73 168 Q38 153 68 126 Q92 97 137 129 Q160 146 143 168 L129 176 L126 200 L145 203 Q161 214 181 276 H23 L29 234 Q30 219 72 205 L78 187 Z',ink)
       trace('M59 148 Q94 162 112 133 L131 164 Q111 188 108 198 L94 211 Q75 197 73 170 L58 170 Z','#faab83')
       trace('M80 171 L98 169 L92 175 L85 178 Z','#b81e36')
       for(let j=0;j<3;j++)circle(123,169+j*9,4.1,ivory)
     }else if(i===2){
       for(let u=0;u<24;u++){
         const x=13+u*7.7,y=156+37*cos(u*.89)
         rect(x,y,3.5,270-y,wash(x,y,x,257,fg,'#538ade','#121b31'))
       }
       for(let n=0;n<5;n++)circle(103,181,44-n*9,n%2?ink:ivory)
       circle(114,169,26,'#382354')
     }else if(i===3){
       for(let n=0;n<18;n++){
         c.save();c.translate(102,193);c.rotate(n*TAU/18)
         trace('M-2 -102 L9 -33 L0 -17 L-6 -36 Z',fg);c.restore()
       }
       circle(102,193,32,ink)
       label('★',102,197,31,38,paper)
     }else{
       for(let n=0;n<12;n++)rect(0,140+n*11,205,4+n*.3,fg)
       trace('M32 268 L122 113 L104 186 L161 186 L73 274 L92 214 Z',ink)
       trace('M38 252 L115 127 L97 194 L146 192 L82 260 L99 206 Z',ivory)
     }
     for(let n=0;n<175;n++)rect(204*r(),110+156*r(),1+r()*2,1+r(),r()>.4?'#ffe9bf39':'#02031151')
     tx(name,65,[31,46,33,43,37][i],ivory,i===1?'italic bold':'900',i===1?'Georgia':'Arial Black')
     tx(sub,94,16,fg)
     rect(0,269,204,115,ink)
     tx(date,299,34,fg,'900')
     tx('DOORS 7 PM     •     LIVE AT 8',327,11)
     rect(13,343,178,1,'#f8e4a699')
     tx('TICKETS   /   TIMES SQUARE',362,11,ivory)
   }))
   panel(0,608,1024,64,(w,h)=>{
     rect(0,0,w,h,'#223244')
     for(let i=0;i<2;i++){
       const x=512*i
       rect(x,0,512,h,i?'#9b2227':'#132f50')
       label(i?'★  NEW YORK  •  PRETZELS  ★':'BROADWAY   •   HOT   DOGS',x+256,34,36,485,'#ffefb4','900','Arial Black')
       for(let s of [3,59])rect(x+12,s,488,2,'#ffd974')
     }
   })
   panel(0,672,256,224,()=>{
     rect(0,0,256,224,'#152838')
     label('H O T   S N A C K S',128,21,20,232,'#ffdd65','bold')
     rect(11,40,234,2,'#fdc75b')
     ;['Beef Frank','Hot Sausage','Jumbo Pretzel','Roasted Nuts','Bottled Water','Ice Cold Soda'].forEach((s,i)=>{
       const y=59+26*i
       c.font='bold 16px Arial';c.textAlign='left';c.fillStyle=paper;c.fillText(s,14,y,149)
       c.fillStyle='#fcdb83';c.textAlign='right';c.fillText('$'+[4,5,4,4,2,3][i]+'.00',239,y)
       rect(12,y+12,232,1,'#43616d')
     })
   })
   panel(256,672,256,224,(w,h)=>{
     rect(0,0,w,h,wash(0,12,w,h,'#a31c20','#d82d1b','#89191e'))
     label('HOT DOGS',128,31,43,222,'#fff1ae','900','Arial Black')
     c.save();c.translate(132,113);c.rotate(-.34)
     const bun=wash(0,-42,0,49,'#f5bb61','#ffe5a5','#d9952a','#d57719','#9d4c0f')
     const frank=wash(0,-26,0,21,'#782714','#f78336','#bf431e','#6f2914')
     for(let [v,d,col] of [[6,49,'#6c2015'],[0,47,bun],[-11,34,'#f4ce74'],[-5,25,'#763419'],[-11,21,frank]]){
       c.fillStyle=col;c.beginPath();c.ellipse(0,v,d===21?112:d===25?110:102,d,0,0,TAU);c.fill()
     }
     for(let j=0;j<182;j++){
       const x=random()*177-89,y=17+random()*22
       rect(x,y*Math.sqrt(1-x*x*.0001),1.2+random()*3,1.48,j%5?'#a4551a59':'#fff6be99')
     }
     for(let j=0;j<10;j++){
       const x=-77+j*17
       c.beginPath();c.moveTo(x,-22);c.lineTo(x+8,-7);c.strokeStyle='#852b0b8e';c.lineWidth=3;c.stroke()
     }
     for(let j=0;j<48;j++){
       const x=random()*154-77
       rect(x,(j%2?-29:8)+random()*6,2+random()*5,4,['#598131','#accc68','#ede9d9'][j%3])
     }
     c.beginPath()
     for(let u=-82;u<=82;u+=2)c.lineTo(u,-14+9*sin(.22*u))
     c.strokeStyle='#5a250ccc';c.lineWidth=8;c.lineCap='round';c.stroke()
     c.strokeStyle='#fbd84f';c.lineWidth=5;c.stroke()
     c.restore();label('NEW YORK STYLE',128,202,20,230,paper)
   })
   panel(512,672,256,224,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#1d5361','#073440'))
     label('Soft Pretzels',128,32,36,234,'#ffdf86','italic bold','Georgia')
     const shape=new Path2D('M64 164 C221 112 162 47 97 79 S34 176 124 173 S235 103 158 78 S63 120 189 166')
     for(const [w,t] of [[30,'#662d0f'],[24,'#a54c19'],[16,'#d9882b'],[8,'#f2b443']]){
       c.strokeStyle=t;c.lineWidth=w;c.lineCap='round';c.stroke(shape)
     }
     for(let j=0;j<144;j++){
       const u=j*TAU/144,x=125+71*cos(u),y=123+46*sin(u)
       if(j%2&&j%7)rect(x+random()*9,y+random()*11,2.25,2.68,'#fff1b5cc')
     }
     label('SEA SALT   •   CINNAMON',128,207,13,224,paper)
   })
   panel(768,672,256,224,(w,h)=>{
     rect(0,0,w,h,wash(0,0,210,h,'#0a4b8c','#38baff','#062c75'))
     label('ICE COLD',128,28,36,221,paper,'italic 900','Arial Black')
     for(let i=0;i<5;i++){
       const x=17+i*46,H=i%2?108:118,y=193-H
       rect(x-2,194,40,4,'#123569')
       rect(x,y,35,H,wash(x,y,x+36,y,'#accadd','#fff','#618293'))
       rect(x+8,y-9,18,9,'#dfedf2')
       rect(x+6,y-14,22,8,'#083aa4')
       rect(x,y+16,35,72,['#e84129','#0e4691','#066444','#b02034','#30221e'][i])
       label(['RED','AQUA','LIME','BERRY','FIZZ'][i],x+17,y+47,10,28,paper)
     }
   })
   panel(0,896,512,128,(w,h)=>{
     rect(0,0,w,h,wash(0,0,425,155,'#eac468','#f5d86a','#ffe7a1'))
     label('HOT  •  FRESH',256,48,56,433,'#73251a','900','Arial Black')
     label('★   MADE  IN  NEW  YORK   ★',256,94,24,461,'#122840')
   })
   panel(512,896,256,128,(w,h)=>{
     rect(0,0,w,h,wash(0,0,w,0,'#003f70','#1f6e9b','#002748'))
     label('C O L D',128,38,38,236,paper,'900','Arial Black')
     label('DRINKS',128,90,50,228,paper,'900','Arial Black')
   })
   panel(768,896,256,128,(w,h)=>{
     rect(0,0,w,h,'#f1f3ec');rect(4,4,w-8,h-8,'#2d4c93');rect(9,9,w-18,h-18,paper)
     label('A',65,67,111,98,'#2244a2','900','Arial Black')
     label('SANITARY',175,42,15,113,ink);label('INSPECTION',175,61,14,112,ink)
     label('GRADE',175,84,23,111,'#2a54a2')
   })
   // Flagship signs and in-window exhibits. Compact lettering is separate
   // from the painted steel, so the fascia and its lamps cast real shade.
   const ruby='#bb0f28',citrine='#fcc54f'
   panel(0,1024,1024,106,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#130e0b','#47221f','#321317','#170d12'))
     for(let j=0;j<24;j++){
       const x=j*44-11
       rect(x,0,1,h,'rgba(0,0,0,.31)');rect(x+1,0,1,h,'rgba(255,234,194,.05)')
       circle(x+4,10,1.5,'#896952');circle(x+4,h-10,1.5,'#896952')
     }
     for(let y of [6,99])rect(11,y,w-22,2,'#b68555')
     const s='RAISING CANE’S'
     c.font='900 99px Georgia';c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
     for(let j=9;j>0;j--){
       c.strokeStyle=j>6?'#100e0b':j>3?'#b41118':'#ef5040'
       c.lineWidth=j+1;c.strokeText(s,512+j*.21,53+j*.26,923)
     }
     c.fillStyle=ivory;c.fillText(s,512,53,923)
     for(let side of [-1,1]){
       const x=512+side*480
       circle(x,53,13,'#6d2520');circle(x,53,8,'#f0c267');circle(x,53,4,ivory)
     }
   })
   panel(0,1130,768,52,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#7b0616',ruby,'#7f0711'))
     label('C H I C K E N    F I N G E R S     •     T I M E S    S Q U A R E',384,26,31,728,ivory,'900','Arial Black')
   })
   function crossing(x,y,w,h){
     rect(x,y,w,h,wash(x,y,x,y+h,'#f12d30','#d0172a','#7f0717'))
     rect(x+8,y+9,w-16,h-18,ivory);rect(x+11,y+12,w-22,h-24,ruby)
     label('R A I S I N G',x+w*.5,y+h*.22,h*.137,w*.72,ivory,'900','Arial')
     c.save();c.translate(x+w*.5,y+h*.515);c.rotate(-.069)
     label('Cane’s',1,4,h*.512,w*.84,'#621421','bold italic','Georgia')
     label('Cane’s',0,0,h*.512,w*.84,paper,'bold italic','Georgia')
     c.restore()
     label('CHICKEN  FINGERS',x+w*.5,y+h*.797,h*.105,w*.76,ivory)
   }
   panel(768,1130,256,154,(w,h)=>crossing(0,0,w,h))
   for(let n=0;n<2;n++)panel(n*384,1182,384,60,(w,h)=>{
     rect(0,0,w,h,'#18171c');rect(5,6,w-10,3,paper)
     for(let j=0;j<3;j++){
       const x=36+43*j
       circle(x,33,18,[ruby,'#de9727','#147952'][j]);label(['1','N','5'][j],x,33,28,20,paper)
     }
     label(n?'Pick Up Here':'Open Late',260,35,32,207,paper)
   })
   for(let n=0;n<4;n++)panel(n*192,1242,192,220,(w,h)=>{
     if(n===3){
       rect(0,0,w,h,'#eadcc6');rect(0,0,w,45,ruby)
       label('ORDER  HERE',96,23,24,158,paper)
       for(let j=0;j<4;j++){
         const y=69+32*j
         rect(9,y-16,174,29,paper)
         rect(13,y-12,27,21,j%2?citrine:'#eeb961')
         for(let t=0;t<5;t++)circle(18+t*4,y+1-4*(t%3),4,'#b96024')
         label(['Box Combo','Three Finger','Sandwich','Caniac'][j],95,y,15,99,ink)
         circle(167,y,9,ruby);label('+',167,y,15,13,paper)
       }
       rect(16,187,w-32,22,ruby);label('TOUCH TO BEGIN',96,198,13,133,paper)
       return
     }
     rect(0,0,w,h,wash(0,0,0,h,...[[ruby,'#39060e'],['#221b1b','#0a080a'],['#d9ae5f','#efc287']][n]))
     const fg=n===2?ink:ivory
     rect(12,12,168,3,fg);rect(12,205,168,3,fg)
     if(n===0){
       label('ONE',96,58,63,156,ivory,'900','Arial Black')
       trace('M95 183 L41 130 C6 86 59 59 95 95 C130 60 184 87 153 125 Z','#ee3143')
       label('LOVE',96,119,45,158,paper,'900','Arial Black')
     }else if(n===1){
       label('NEW',96,58,55,154,citrine,'900','Georgia')
       label('YORK',96,112,54,161,citrine,'900','Georgia')
       label('TIMES SQUARE',96,160,20,151,paper)
     }else{
       label('CRINKLE-CUT',96,40,20,153,ink)
       for(let j=0;j<8;j++){
         c.save();c.translate(30+j*18,130);c.rotate((j-3.5)*.127)
         for(let i=0;i<9+j%2;i++){
           rect(-8,-10*i,16,11,'#d68925');rect(-6,-10*i+1,13,6,'#ffdb69')
         }
         c.restore()
       }
       crossing(25,103,142,82)
     }
     label('Raising Cane’s',96,192,n===2?13:17,118,fg,'bold italic','Georgia')
   })
   panel(768,1284,256,178,(w,h)=>{
     rect(0,0,w,h,wash(0,0,w,h,'#6b0515','#da1d2f','#9e071b'))
     for(let j=0;j<7;j++)rect(0,j*25,w,1,'#610b11')
     label('NEW YORK',128,43,36,214,ivory,'900','Arial Black')
     label('ONE LOVE',128,99,73,231,paper,'900','Arial Black')
     label('7  A V   /   4 4  S T',128,151,21,179,citrine)
   })
   const marine='#051630',pearl='#edfaff',ice='#9ce8ff'
   panel(0,1462,768,90,(w,h)=>{
     rect(0,0,w,h,wash(0,0,w,h,marine,'#0a3964','#071b31'))
     for(let i=0;i<8;i++)rect(0,4+12*i,w,2,'#17476c')
     label('TIMES SQUARE',254,47,70,466,pearl,'900','Arial Black')
     rect(503,14,4,61,ice);label('STUDIOS',626,49,60,215,ice)
   })
   panel(768,1462,256,90,(w,h)=>{
     rect(0,0,w,h,wash(0,0,w,h,'#b60817','#ff353a','#810518'))
     rect(8,7,w-16,h-14,ivory);rect(11,10,w-22,h-20,'#be1124')
     circle(38,46,9,paper);label('ON AIR',147,47,49,161,paper,'900')
   })
   panel(0,1552,1024,256,(w,h)=>{
     rect(0,0,w,h,wash(0,0,0,h,'#153f8a','#63aadd','#ffe09b','#b75632'))
     circle(365,125,76,'rgba(255,248,198,.22)');circle(365,125,52,'rgba(255,246,186,.41)');circle(365,125,25,paper)
     for(let i=0;i<36;i++){
       const x=(i*267+50)%w,y=i*17%162
       rect(x,y,15+i*3,2,'rgba(255,248,244,.24)')
     }
     for(let i=0;i<114;i++){
       const x=(i*181)%w,W=8+(i*11)%29,H=21+(i*31)%94,y=h-H
       rect(x,y,W,H,['#275079','#466e8b','#375970'][i%3])
       rect(x,y,2,H,'#bd8f75')
     }
     for(let i=0;i<43;i++){
       const x=i*25-11,y=h-23-(i*29)%75+(i%3)*11,W=21+(i*13)%18
       rect(x,y,W,h-y,['#0d2143','#183e5a','#18324c'][i%3])
       for(let a=0;a<3;a++)for(let t=y+4;t<h;t+=7)if((t+i+a*3)%5<3)
          rect(x+4+a*6,t,3,3,((t+i)%2?'#7abbc9':'#efc787'))
     }
     for(const [x,y] of [[158,96],[843,67]]){
       for(const [W,d]of [[56,51],[46,32],[32,25],[22,12],[12,0],[4,-38]])rect(x-W*.5,y+d,W,240,'#0b2548')
       for(let t=-3;t<=3;t++)rect(x+t*6,y+38,2,140,'#548398')
     }
     rect(235,64,554,118,'rgba(6,26,55,.83)');rect(239,170,546,4,ice)
     label('NEW YORK',513,105,89,513,pearl,'900','Arial Black')
     label('L I V E    F R O M    T I M E S    S Q U A R E',512,157,18,487,ice)
   })
   for(let j=0;j<4;j++)panel(j*256,1808,256,240,(w,h)=>{
     const sky=['#1762cf','#3a76ba','#0e266c','#092b5d'][j]
     rect(0,0,w,h,wash(0,0,w,h,sky,marine))
     for(let n=0;n<12;n++){
       c.beginPath();c.arc(j%2?218:23,195,30+n*11,0,TAU);c.lineWidth=6
       c.strokeStyle=n%3?'#3e78ae':'#65a7da';c.stroke()
     }
     rect(0,0,w,39,marine);label('N E W   Y O R K',128,22,18,173,ice)
     rect(9,93,238,54,sky)
     label(['MORNING','WEEKEND','NEWS','NIGHT'][j],128,123,44,216,pearl,'900','Arial Black')
     rect(21,190,214,34,marine)
     label(['07 . 00','09 . 00','18 . 00','23 . 00'][j],128,207,26,139,ivory)
   })
 },true)
 tex.anisotropy=6
 return {tex,steps}
}
function preparePromenade(k){
 const T=k.T,m=k.shared.squareLed
 if(m.prom)return
 // Four loading jobs can arrive together. Reuse unmounted art if a
 // neighboring district is partway through, even if its job was canceled.
 const {tex,steps}=m.promPending??=designPromenade(k)
 for(let i=0;i<steps.length;i+=3)k.phases(function applyPrinting(){
   if(!m.prom)for(let n=i;n<Math.min(i+3,steps.length);n++){
     steps[n]?.()
     steps[n]=null
   }
 })
 k.phases(function mountPrints(){
   if(m.prom)return
   tex.needsUpdate=true
   const sheet=new T.MeshBasicMaterial({map:tex,toneMapped:false})
   sheet.userData.noShadow=true
   m.prom=sheet
   delete m.promPending
 })
}
function letter(surface,m){
  return (x,y,z,w,h,u,v,du,dv)=>{
    if(m.prom)surface(x,y,z,w,h,m.prom,(u+2)/1024,(u+du-2)/1024,1-(v+dv-2)/2048,1-(v+2)/2048)
  }
}
function serviceWell(k,x,z,y,cols,rows,detail){
 const {box,rod,group}=k
 const width=cols*3.31,depth=rows*4.18
 group(x,y,z,0,()=>{
   box(0,.096,0,width+1.21,.196,depth+1.04,0x302f30)
   for(const s of signs){
     box(s*(width/2+.11),.803,0,.108,1.39,depth+.23,0x696b6b)
     box(0,.81,s*(depth/2+.197),width+.296,1.42,.139,0x515761)
     box(s*(width/2+.167),1.542,0,.233,.09,depth+.572,alum)
     if(detail)for(let j=0;j<rows*3;j++)box(s*(width/2+.188),.82,depth*((j+.5)/(3*rows)-.5),.079,1.46,.105,steel)
   }
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const u=(i-cols*.5+.5)*3.31,v=(j-rows*.5+.5)*4.18
     box(u,1.033,v,2.813,1.791,3.521,(i+j)%2?0x888b88:0x9e9f95)
     box(u,1.944,v,2.943,.154,3.652,0x626a70)
     rod(u,2.013,v,u,2.353,v,1.092,alum,detail?12:8)
     rod(u,2.341,v,u,2.398,v,.961,dark,detail?12:8)
     if(detail)for(let r=-3;r<=3;r++)box(u+r*.237,2.417,v,.047,.045,1.89-.062*r*r,steel)
   }
 })
}
function rooftopRun(k,lo,hi,z,y,detail){
 const {box}=k,w=hi-lo,u=(lo+hi)/2
 for(let s of signs){
   box(u,y+.155,z+.491*s,w,.21,.106,steel)
   box(u,y+.89,z+.441*s,w,.065,.071,alum)
 }
 box(u,y+.272,z,w,.094,.973,0x8b8985)
 const n=Math.ceil(w/2.41)
 if(detail)for(let j=0;j<=n;j++)
   for(let s of signs)box(lo+j*w/n,y+.628,z+.479*s,.072,.667,.063,alum)
}
// Only the exposed faces of flush-mounted extrusions are needed.
function profiles(T){
 const unit=new T.BoxGeometry()
 function cast(...faces){
   const g=new T.BufferGeometry()
   for(const [name,a] of Object.entries(unit.attributes)){
     let stride=4*a.itemSize,v=new Float32Array(faces.length*stride)
     faces.forEach((f,j)=>v.set(a.array.subarray(f*stride,(f+1)*stride),j*stride))
     g.setAttribute(name,new T.BufferAttribute(v,a.itemSize))
   }
   g.setIndex(new T.BufferAttribute(unit.index.array.slice(0,faces.length*6),1))
   return g
 }
 return [cast(2,3,4),cast(0,1,4),cast(0,1,2,3,4)]
}
function kit(k,b,lod){
 const T=k.T,near=lod===0,far=lod===2,rnd=k.rng(+b.id||1475),m=palette(k,far)
 const {glass,smoke,light,white,red}=m,{box,group,rod}=k
 const mat=new T.Matrix4(),plane=new T.PlaneGeometry(1,1)
 const [rail,post,trimmed]=m.profiles??=profiles(T)
 const profile=g=>(x,y,z,w,h,d,material)=>k.add(g,material,mat.makeScale(w,h,d).setPosition(x,y,z),w,h,d)
 const Hbar=profile(rail),Vbar=profile(post),flush=profile(trimmed)
 function surface(x,y,z,w,h,material,lo=0,hi=1,v0=0,v1=1){
   let uv=plane.attributes.uv.array
   uv[0]=uv[4]=lo;uv[2]=uv[6]=hi;uv[1]=uv[3]=v1;uv[5]=uv[7]=v0
   k.add(plane,material,mat.makeScale(w,h,1).setPosition(x,y,z))
 }
 function art(x,y,z,w,h,id,mode=0,u=0,U=1){
   surface(x,y,z,w,h,m.sign,id+.04+u*.92,id+.04+U*.92,mode+.04,mode+.96)
   if(!far){
     const wash=washColor(id)
     k.night?.panel(x,y,z,w,h,wash)
     k.weather?.panel?.(x,y,z,w,h,wash)
   }
 }
 function display(x,y,z,w,h,id,mode=1,frame=.16){
   // The cabinet ends at the back of the bezel. Its previous top and
   // bottom faces overlapped the steel lips by 49 mm.
   box(x,y,z-(near?.3075:.28),w+.32,h+.32,near?.485:.54,dark)
   art(x,y,z+.029,w,h,id,mode)
   if(!near)return
   for(let s of signs){
     Vbar(x+s*(w+frame)/2,y,z,w?frame:0,h+.17,.13,steel)
     Hbar(x,y+s*(h+frame)/2,z,w,frame,.13,steel)
   }
   const n=ceil(w/2.45)
   for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,y-h/2-.16,z-.18,.18,.24,.72,steel)
   if(w>8&&h>6){
     // Lower service sill and recessed dark joint where the cabinet
     // parts. The split aluminium return catches daylight obliquely.
     Hbar(x,y-h/2-.269,z-.051,w+.217,.038,.278,alum)
     for(const s of signs){
       Vbar(x+s*(w/2+.119),y,z+.069,.029,h+.081,.044,alum)
       for(let j=1;j<h/2.6;j++)box(x+s*(w/2+.181),y-h/2+j*2.6,z-.296,.071,.112,.491,steel)
     }
   }
 }
 function wrapped(x,y,z,r,h,start,end,id,mode=1,n=12,u0=0,u1=1){
   // One continuous strip shares its vertices. Keeping identical end points
   // prevents narrow black seams along the curve at street distance.
   const geo=new T.BufferGeometry(),p=[],uv=[],idx=[],a0=(end-start)/(2*n),R=r+.029/cos(a0)
   for(let j=0;j<=n;j++){
     let a=start+(end-start)*j/n,v=id+.04+.92*(u0+(u1-u0)*j/n),i=j*2
     p.push(x+R*sin(a),y-h/2,z+R*cos(a),x+R*sin(a),y+h/2,z+R*cos(a))
     uv.push(v,mode+.04,v,mode+.96)
     if(j<n)idx.push(i,i+2,i+3,i,i+3,i+1)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx);k.add(geo,m.sign)
   for(let j=0;j<n;j++){
     let a=start+(end-start)*(j+.5)/n,dist=r*cos((end-start)*.5/n),w=2*r*sin(abs(end-start)*.5/n)
     group(x+sin(a)*dist,0,z+cos(a)*dist,a,()=>{
       box(0,y,-.18,w+.035,h+.1,.32,dark)
       if(!far){
         const wash=washColor(id)
         k.night?.panel(0,y,0,w,h,wash)
         k.weather?.panel?.(0,y,0,w,h,wash)
       }
     })
   }
 }
 // Edges run counterclockwise as seen from above. Local +Z faces the pavement.
 function edge(p,q,fn){
   let [x,z]=p,[X,Z]=q
   group((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>fn(hypot(X-x,Z-z)))
 }
 function around(path,fn){
   for(let i=0;i<path.length;i++)edge(path[i],path[(i+1)%path.length],w=>fn(w,i))
 }
 function roof(path,y,material){
   const pts=path.map(([x,z])=>new T.Vector2(x,z))
   const g=new T.ShapeGeometry(new T.Shape(pts));g.rotateX(PI*.5)
   // Mapping XY to XZ reverses the cap normal.
   const idx=g.index.array
   for(let i=0;i<idx.length;i+=3){let t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}
   g.computeVertexNormals();k.add(g,material,mat.makeTranslation(0,y,0))
 }
 function form(path,y,Y,material){
   around(path,w=>surface(0,(y+Y)/2,0,w,Y-y,material))
   roof(path,Y,steel)
 }
 function curtain(w,y,Y,cols,rows,style,d=0){
   let h=Y-y
   const pilasters=style===7
   const basis=pilasters?64:style>3?(style-3)*64:0
   surface(0,(y+Y)/2,d,w,h,m[pilasters?2:Math.min(style,3)],basis,basis+cols/8,0,rows/8)
   if(far)return
   const rib=style===2?0xb48f73:style===3?0x6c8496:0x303841
   if(near&&!pilasters)for(let j=1;j<cols;j++){
     let thick=style>=4?(style===6?.117:.054):style===2?(j%2?.13:.38):j%4===0?.17:.063
     Vbar(w*(j/cols-.5),(y+Y)/2,d+.0735,thick,h,.147,rib)
   }
   if(!pilasters&&(near||style===0))for(let j=1;j<rows;j++){
     const yy=y+h*j/rows
     Hbar(0,yy,d+.099,w,style>3?.068:style===2?.084:.21,.18,rib)
   }
   // Keep the same projecting cornice but end its returns at the wall,
   // instead of running back along the neighbouring wall at the corner.
   flush(0,Y-.13,d+.1235,w,.32,.247,pilasters||style===2?0xd2bda9:steel)
 }
 function tower(x,z,w,dep,y,Y,floors,style,bay=2.9){
   const path=[[x-w/2,z+dep/2],[x+w/2,z+dep/2],[x+w/2,z-dep/2],[x-w/2,z-dep/2]]
   around(path,W=>curtain(W,y,Y,Math.max(2,round(W/bay)),floors,style))
   roof(path,Y,steel)
 }
 function rails(w,y,d,spacing=1.4){
   for(let j=0,n=ceil(w/spacing);j<=n;j++)box(w*(j/n-.5),y+.56,d,.052,1.11,.064,steel)
   for(let Y of [.18,.57,1.14])box(0,y+Y,d,w,.056,.069,alum)
 }
 function rack(w,y,Y,d,braced=true){
   let count=Math.max(2,round(w/4)),step=w/count
   if(far)return
   for(let j=0;j<=count;j++)box((j-count/2)*step,(y+Y)/2,d,.24,Y-y,.23,steel)
   const n=ceil((Y-y)/5),rise=(Y-y)/n
   for(let j=0;j<=n;j++){
     box(0,y+j*rise,d,w+.27,.22,.27,steel)
     if(j<n&&braced&&near)for(let i=0;i<count;i++){
       let X=step*(i-count*.5),Y0=y+j*rise
       box(X+step/2,Y0+rise/2,d,.13,hypot(step,rise),.13,alum,0,0,((i+j)%2?1:-1)*Math.atan2(step,rise))
     }
   }
 }
 function lobbyGlass(x,y,z,w,h,category=4,segment=0,count=1){
   if(!near){surface(x,y,z,w,h,glass);return}
   const a=m.retail||=windowsAtlas(k)
   const panel=a.panel||=new T.PlaneGeometry()
   if(!panel.attributes.color)panel.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   for(let i=0;i<4;i++){
     panel.attributes.color.setXYZ(i,w*count,h,category)
     panel.attributes.uv.setX(i,(segment+i%2)/count)
   }
   k.add(panel,a.room,mat.makeScale(w,h,1).setPosition(x,y,z))
 }
 function plaque(x,y,z,w,h,name,digit){
   if(!name||w<.42||h<.07)return
   const a=m.retail||=windowsAtlas(k)
   const i=roomNames.indexOf(name)
   if(i<0)return
   const u=i%3/3,v=1-Math.floor(i/3)*48/2048
   if(Number.isInteger(digit))surface(x,y,z,w,h,a.signs,u+digit/12+.001,u+(digit+1)/12-.001,v-46/2048,v-2/2048)
   else surface(x,y,z,w,h,a.signs,u+.002,u+.331,v-46/2048,v-2/2048)
 }
 function displayForm(x,y,z,coat,denim,i){
   group(x,y,z,((i%5)-2)*.144,()=>{
     const neck=0xbfb7a7
     const g=m.retail.form||=new T.LatheGeometry([[.017,.813],[.202,.855],[.181,1.098],[.218,1.358],[.211,1.423],[.082,1.506],[.011,1.51]].map(p=>new T.Vector2(...p)),10)
     k.add(g,coat,mat.makeScale(1,1,.56))
     for(let sign of signs){
       const d=sign<0?.071:0
       box(.117*sign,.045,.039+d,.134,.088,.233,0xe3dccc)
       rod(.118*sign,.068,d,.108*sign,.491,d*.76,.064,denim,7)
       rod(.108*sign,.48,d*.76,.086*sign,.921,0,.088,denim,8)
       rod(.171*sign,1.385,0,.262*sign,1.112,.02,.077,coat,7)
       rod(.262*sign,1.112,.02,.237*sign,.876,.114,.048,neck,7)
       k.sphere(.235*sign,.819,.119,.036,.083,.047,neck)
     }
     rod(0,1.468,0,0,1.581,0,.055,neck,8)
     k.sphere(0,1.682,.012,.092,.132,.108,neck)
   })
 }
 // Shared lettering and illustrations. Keep near props in the same batch.
 function poster(i,x,y,z,w,h){
   let u=i%8*.125,v=.25-Math.floor(i/8)*.125
   surface(x,y,z,w,h,m.retail.signs,u+.0014,u+.1236,v-.124,v-.001)
 }
 function counter(id,i,x,span,color,menu){
   const signId={stars:0,jake:0,cane:1,taco:2,cake:3,donut:3,fish:4,mac:5}[id]
   const w=Math.min(1.625,span*.902),metal=0x9c9c9a,oak=0x835136,china=0xffefce
   const coffee=id==='stars'||id==='jake',bread=id==='cake'||id==='donut',fish=id==='fish'
   const y=.971
   group(x,0,0,0,()=>{
     box(0,.195,-.847,w*.957,.202,.776,steel)
     box(0,.616,-.843,w,.723,.835,bread?0xab7051:fish?dark:coffee?oak:color)
     box(0,y,-.839,w+.034,.075,.899,bread?0xe1caaa:fish?metal:0xc8ba9c)
     surface(0,.38,-.418,w-.061,.024,brass)
     for(let s of signs)box(s*w*.471,.62,-.386,.022,.592,.074,brass)
     if(menu&&signId!==undefined){
       const boardW=Math.min(1.192,w*.872)
       box(0,2.756,-1.258,boardW+.047,1.426,.105,dark)
       poster(signId,0,2.756,-1.198,boardW,1.373)
       box(0,3.765,-1.258,.041,.608,.054,steel)
     }
     if(bread){
       // Three tiers, a copper sill, price flags, and a cake under glass.
       for(let s of signs)box(s*(w/2-.041),1.46,-.454,.052,.915,.064,brass)
       for(let t=0;t<3;t++){
         let Y=1.032+t*.274
         box(0,Y,-.81,w-.062,.033,.759,metal)
         box(0,Y+.021,-.424,w-.126,.037,.016,light)
         const n=t===2?2:4
         for(let j=0;j<n;j++){
           let u=w*.836*((j+.5)/n-.5)
           const c=[0xbe583c,0xd59145,0x633723,0xebb973][(j+i+t)%4]
           const r=Math.min(.189,w/(n*2.9))
           if(t===2){
             rod(u,Y+.021,-.71,u,Y+.193,-.71,r,c,9)
             rod(u,Y+.114,-.71,u,Y+.134,-.71,r+.004,china,9)
             rod(u,Y+.19,-.71,u,Y+.218,-.71,r+.006,china,9)
             rod(u+.03,Y+.209,-.651,u+.03,Y+.254,-.651,.038,0xad1937,6)
           }else{
             box(u,Y+.072,-.686,r*1.87,.102,.295,c)
             box(u,Y+.131,-.684,r*1.866,.026,.298,t===1?0x542c24:china)
           }
           surface(u,Y+.062,-.414,.121,.073,0xf4ddb8)
         }
       }
       box(0,1.922,-.809,w+.037,.042,.858,brass)
       surface(0,1.457,-.372,w-.05,.897,m.retail.pane)
     }else if(coffee){
       // Espresso machine, recovery tray, group heads and stacks of cups.
       box(-.092,1.206,-.844,.86,.39,.514,dark)
       box(-.094,1.416,-.727,.873,.184,.504,0xb6bbba)
       box(-.094,1.065,-.543,.853,.057,.301,steel)
       for(let s of signs){
         rod(-.109+s*.192,1.247,-.538,-.109+s*.192,1.355,-.538,.052,steel,7)
         rod(-.109+s*.192,1.265,-.527,-.11+s*.228,1.242,-.393,.021,dark,6)
         for(let n=-1;n<2;n++)surface(-.11+s*.26+n*.044,1.408,-.468,.02,.034,n?steel:light)
         rod(-.11+s*.22,1.499,-.657,-.11+s*.22,1.652,-.657,.066,china,8)
       }
       for(let n=0;n<3;n++){
         let u=w*.267+n*.102
         rod(u,1.005,-.541,u,1.202,-.541,.044,china,7)
         rod(u,1.069,-.541,u,1.161,-.541,.046,0x25563d,7)
       }
     }else{
       // Front counter, pickup tray, point of sale and drink.
       box(-.196,1.069,-.754,.341,.09,.232,steel)
       box(-.196,1.153,-.754,.072,.221,.103,dark)
       box(-.196,1.292,-.732,.445,.294,.084,dark,0,-.134)
       surface(-.196,1.292,-.659,.392,.235,0x243743)
       for(let n=0;n<4;n++)surface(-.213,1.323-n*.038,-.655,.206+n*.024,.015,n===3?light:alum)
       box(.321,1.031,-.692,.416,.033,.342,metal)
       rod(.316,1.05,-.646,.316,1.23,-.646,.064,fish?red:china,7)
       rod(.316,1.226,-.646,.316,1.25,-.646,.073,china,7)
       rod(.307,1.223,-.646,.326,1.351,-.648,.008,red,5)
       box(.416,1.178,-.917,.184,.327,.122,0xaf855a)
     }
   })
 }
 // A fluted rather than a cylindrical section for the giant window fries.
 // Different sides of the ripples face the skylight and the warmer plinth.
 function crinkle(){
   const pts=[],idx=[],n=k.eco?9:19
   for(let j=0;j<=n;j++){
     const f=j/n,v=(j%2?.78:1)*(j===0||j===n?.59:1),h=f-.5
     for(const [x,z] of [[-.43,.54],[.43,.54],[.57,-.26],[.37,-.51],[-.38,-.51],[-.57,-.26]]){
       pts.push(x*v,h,(z*v+.068*sin(f*PI)))
     }
     if(j)for(let i=0;i<6;i++){
       const a=(j-1)*6+i,b=(j-1)*6+(i+1)%6
       idx.push(a,b,b+6,a,b+6,a+6)
     }
   }
   for(let i=1;i<5;i++)idx.push(0,i+1,i,n*6,n*6+i,n*6+i+1)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals()
   return g
 }
 function caneWindow(x,i,span){
   const print=letter(surface,m),oak=0x973827,espresso=0x2b191d
   const r=Math.min(span*.403,.791)
   box(x,.467,-.799,2*r,.699,1.063,espresso)
   box(x,.817,-.789,2*r+.041,.071,1.08,brass)
   box(x,.866,-.793,2*r-.051,.046,1.027,light)
   for(let s of signs){
     Vbar(x+s*(r-.073),2.127,-1.294,.045,2.516,.048,brass)
     Hbar(x,2.397+1.131*s,-1.303,r*1.8,.054,.106,alum)
   }
   if(i===0){
     const g=m.crinkle??=crinkle()
     box(x,2.235,-1.299,2*r-.243,2.372,.062,oak)
     for(let j=0;j<8;j++){
       const t=j-3.5
       const dx=r*t*.177,h=1.41+.227*sin(j*7.3)+.269*(j%2)+.309
       mat.makeRotationZ(-t*.088+.058*sin(j*4))
       mat.scale(new T.Vector3(.205,h,.303)).setPosition(x+dx,1.097+h/2,-.78+.17*cos(j*2))
       k.add(g,[0xffc268,0xef9133,0xffcf62,0xf7b749][j%4],mat)
     }
     const w=1.469*r
     box(x,1.34,-.772,w,.888,.783,0xc81d2a)
     box(x,1.8,-.781,w+.092,.083,.832,0xe8dbca)
     for(let s of signs)box(x+s*w*.5,1.311,-.779,.089,.841,.79,0x842125,0,0,-.088*s)
     print(x,1.323,-.367,w-.061,.697,768,1130,256,154)
     Hbar(x,3.54,-.907,2*r-.204,.055,.763,steel)
     Hbar(x,3.491,-.619,2*r-.236,.057,.09,light)
   }else{
     // Customer terminals, card readers and a suspended merchandise sign.
     box(x,2.67,-1.088,2*r-.179,.947,.086,espresso)
     print(x,2.67,-1.035,2*r-.215,.923,768,1284,256,178)
     for(let s of signs){
       const X=x+r*.467*s,w=r*.691
       box(X,1.129,-.748,w*.42,.604,.123,0x9e9491)
       box(X,.894,-.708,w-.053,.076,.434,steel)
       box(X,1.593,-.697,w,.803,.137,steel)
       box(X,1.601,-.614,w-.031,.737,.068,0x141417)
       print(X,1.679,-.567,w-.063,.551,576,1242,192,220)
       box(X+.065,1.318,-.537,.143,.118,.121,0x777477,0,-.271)
       box(X+.063,1.329,-.47,.069,.017,.033,0x111919)
       surface(X-.079,1.346,-.563,.053,.022,light)
       rod(X,3.048,-1.095,X,4.144,-1.095,.012,brass,5)
     }
   }
 }
 // Double-sided blade, two tiers of sign cabinet, perimeter light bars
 // and individual canopy lamps. Keep both entrances and sight lines open.
 function flagship(x,w,span,count,doorWidth,side){
   const print=letter(surface,m),ox=0x62141b,cranberry=0xc21126,ink=0x23181c,copper=0xc18847
   const L=w*.5-.051,can=w-.139
   box(x,4.375,.853,can,1.086,1.819,ox)
   box(x,4.986,.587,can-.132,.965,1.195,ink)
   box(x,5.519,.618,w-.071,.154,1.285,0x5c4640)
   Hbar(x,5.573,1.216,w-.052,.079,.192,copper)
   Hbar(x,5.545,1.314,w-.127,.036,.045,light)
   box(x,4.801,.939,w-.092,.939,1.716,ink)
   print(x,4.829,1.812,Math.min(w-.38,11.194),.929,0,1024,1024,106)
   k.night?.panel(x,4.829,1.812,Math.min(w-.38,11.194),.929,0xff874c)
   print(x,4.135,1.776,Math.min(w-.88,10.407),.34,0,1130,768,52)
   for(let [h,z,d]of [[3.873,1.796,.117],[4.34,1.807,.124],[5.362,1.792,.207]]){
      Hbar(x,h,z,w-.014,.099,d,copper)
      Hbar(x,h,z+d*.48,w-.028,.052,.077,light)
   }
   for(let s of signs){
     const U=x+s*L
     group(U,4.741,1.004,s*PI/2,()=>{
       box(0,0,.043,1.636,1.221,.15,ink)
       print(0,.029,.129,1.512,1.087,768,1130,256,154)
       for(let t of signs){
         Vbar(t*.799,.013,.105,.098,1.277,.142,copper)
         Hbar(0,t*.627,.087,1.641,.078,.137,light)
       }
     })
     Vbar(U-.132*s,4.56,1.827,.095,1.308,.081,cranberry)
     const col=U-.229*s
     Vbar(col,2.14,.229,.218,4.158,.198,ink)
     Vbar(col,2.143,.336,.098,3.949,.093,cranberry)
     Vbar(col,2.138,.39,.029,3.905,.052,light)
     for(let h of [.362,2.981,3.827])box(col,h,.283,.248,.102,.293,copper)
   }
   // Recessed ribbing is visible in the oblique approach along Seventh.
   const N=Math.floor(w/.261)
   for(let j=0;j<3;j++){
      const z=.393+.582*j
      Hbar(x,3.817,z,can-.039,.088,.201,0x3a2522)
      Hbar(x,3.78,z-.167,can-.291,.018,.051,copper)
      if(k.eco&&j===1)continue
      for(let i=0;i<N;i++){
        const u=x+can*((i+.5)/N-.5)
        box(u,3.746,z,.077,.081,.083,light)
      }
   }
   for(let i=0;i<count;i++){
     const u=x+span*(i-(count-1)*.5)
     box(u,3.489,.016,span-.176,.646,.214,i%3===0?ox:ink)
     Hbar(u,3.203,.139,span-.123,.054,.11,copper)
     Hbar(u,3.767,.144,span-.121,.052,.082,cranberry)
     if(i===(count>>1)){
       box(u,3.288,.178,doorWidth+.316,.448,.265,steel)
       print(u,3.291,.323,doorWidth+.246,.376,side?384:0,1182,384,60)
       continue
     }
     if(i>count/2){
       const focal=i===count-2
       const w=Math.min(span*.755,focal?1.138:.714)
       const h=1.162*w,y=focal?2.248:2.542
       for(let s of signs)rod(u+s*w*.376,y+h*.5,-.991,u+s*w*.376,3.862,-.991,.011,copper,4)
       box(u,y,-.992,w+.069,h+.073,.099,ink)
       print(u,y,-.93,w,h,192*((i+(side?2:0))%3),1242,192,220)
       Hbar(u,y+h*.5+.048,-.898,w+.111,.045,.21,light)
     }
     if(k.eco)continue
     const width=span-.498
     if(width<.3)continue
     Hbar(u,.49,.099,width,.087,.169,ink)
     Hbar(u,.482,.173,width,.027,.082,copper)
     Hbar(u,1.189,.018,width,.029,.061,cranberry)
   }
   // A projecting transit-inspired blade sits above head clearance.
   const U=x+(L-1.221)*(side?1:-1)
   box(U,3.268,1.144,.112,.948,1.483,ink)
   box(U,3.74,1.137,.166,.066,1.568,copper)
   box(U,2.813,1.137,.168,.069,1.566,copper)
   for(let s of signs)group(U+s*.077,3.281,1.142,s*PI/2,()=>{
     print(0,0,.016,1.442,.82,768,1130,256,154)
   })
   group(U,0,1.904,0,()=>{
     Vbar(0,3.258,0,.085,.838,.074,copper)
     Vbar(0,3.253,.033,.036,.747,.042,light)
   })
 }
 // The Broadway frontage of the former broadcast studio can be read
 // from the plaza. The camera rigs and sets sit behind the street glass.
 function broadcast(x,w,count,span,doorWidth){
   const print=letter(surface,m)
   const marine=0x132347,navy=0x152c4c,ice=0x75cef6,graphite=0x1d2124
   const blue=0x134f92,pine=0x916040,rim=0x8eadb8
   const bays=count>>1,long=bays>4
   function camera(u,a){
     group(u,0,-.674,a,()=>{
       rod(0,.262,0,0,1.456,0,.068,graphite)
       rod(0,.754,0,0,1.182,0,.087,rim)
       rod(0,1.344,0,0,1.537,0,.128,steel)
       box(0,1.719,-.051,.331,.37,.49,0x15171b)
       box(0,1.684,.217,.427,.34,.284,graphite)
       rod(0,1.688,.29,0,1.688,.404,.133,0x0a0e14,10)
       rod(0,1.688,.393,0,1.688,.415,.095,0x153140,10)
       box(0,1.878,.223,.486,.038,.39,0x101115,0,.11)
       box(.105,2.02,-.168,.297,.184,.093,0x121319)
       box(0,1.961,.079,.127,.073,.117,red)
       for(const s of signs){
         box(s*.17,1.721,-.059,.068,.24,.343,0x3d4046)
         box(s*.2,1.777,-.134,.025,.069,.088,0xf0ece0)
         rod(s*.133,1.537,-.005,s*.19,1.317,-.504,.017,graphite,5)
         rod(s*.19,1.317,-.504,s*.208,1.29,-.592,.028,steel,5)
       }
       for(let j=0;j<3;j++){
         const r=.331,v=r*cos(j*TAU/3),t=r*sin(j*TAU/3)
         rod(0,.269,0,t,.22,v,.046,graphite,5)
         rod(0,1.338,0,t,.209,v,.034,steel,5)
         box(t,.187,v,.109,.133,.114,graphite)
       }
     })
   }
   function desk(u,span){
     box(u,.226,-.949,span,.192,.67,graphite)
     box(u,.624,-.89,span-.285,.774,.628,navy)
     box(u,.637,-.558,span-.322,.651,.096,blue)
     box(u,1.036,-.819,span,.085,.809,pine)
     Hbar(u,.984,-.42,span-.131,.037,.046,light)
     Hbar(u,.879,-.509,span-.224,.038,.06,rim)
     Hbar(u,.388,-.505,span-.224,.037,.059,ice)
     print(u,.632,-.503,Math.min(span-.401,2.56),.392,0,1462,768,90)
     for(let s of signs){
       const X=u+s*span*.249
       box(X,1.101,-.769,.29,.03,.166,0xe7dbbc,.23*s)
       box(X,1.182,-.69,.289,.18,.026,0x363d46,-.15*s,.168)
       rod(X-.211,1.069,-.851,X-.211,1.183,-.851,.052,white,7)
       box(X+.179,1.089,-.655,.085,.021,.087,graphite)
       rod(X+.178,1.089,-.655,X+.156,1.248,-.753,.011,graphite,5)
     }
   }
   for(let s of signs){
      const L=span*bays-.193,mid=x+s*(w+span)*.25
      // Eight metres of studio seen in each direction from the lobby.
      const n=long?4:bays,face=n*span-.341
      const X=x+s*(n+1)*span*.5
      box(mid,.091,-.741,L,.115,1.304,0x444f60)
      Hbar(mid,.214,-.126,L,.151,.135,navy)
      Hbar(mid,.289,-.087,L-.031,.034,.108,ice)
      box(X,2.062,-1.358,face+.071,3.672,.11,marine)
      print(X,2.124,-1.287,face-.142,2.691,0,1552,1024,256)
      k.night?.panel(X,2.124,-1.287,face-.142,2.691,0x5c9dff)
      for(let t of signs){
         Vbar(X+t*(face*.5-.088),2.088,-1.158,.114,3.569,.242,rim)
         Vbar(X+t*(face*.5-.083),2.103,-1.008,.051,3.503,.071,light)
         Hbar(X,2.075+t*1.487,-1.277,face-.32,.061,.078,ice)
      }
      desk(X-s*span*.291,Math.min(3.973,face*.546))
      camera(X+s*face*.347,-s*.822)
      if(long)camera(X-s*face*.382,s*.94)
      box(mid,3.925,-.544,L,.211,.994,graphite)
      for(const z of [-.26,-.65])Hbar(mid,3.812,z,L-.21,.041,.116,steel)
      for(let i=0;i<bays;i++){
        const u=x+s*(i+1)*span
        box(u,3.7,-.435,.427,.203,.343,graphite)
        box(u,3.57,-.386,.362,.081,.31,i%2?ice:light)
        if(i<n)continue
        const U=span*.747
        box(u,2.007,-1.156,span-.121,3.694,.267,i%2?navy:marine)
        box(u,1.973,-.872,U+.122,2.212,.249,graphite)
        print(u,1.981,-.733,U,2.087,256*((s<0?i:i+1)%4),1808,256,240)
        for(let t of signs){
          Vbar(u+t*(U*.5+.081),1.919,-.674,.057,2.479,.134,rim)
          Vbar(u+t*(U*.5+.066),1.923,-.592,.027,2.157,.057,light)
        }
        if(!k.eco)for(let j=-1;j<=1;j++){
          const v=u+U*.298*j
          box(v,.545,-.503,.383,.081,.331,0x253856)
          box(v,.776,-.716,.403,.397,.092,0x265085,0,-.137)
          rod(v,.13,-.518,v,.56,-.518,.04,steel,5)
        }
      }
      Vbar(mid-s*(L*.5-.139),2.092,.082,.194,4.005,.224,blue)
      Vbar(mid-s*(L*.5-.199),2.177,.213,.043,3.854,.071,ice)
      Hbar(mid,.286,.049,L-.121,.184,.237,0x18293c)
      Hbar(mid,.352,.157,L-.131,.033,.093,rim)
      for(let i=0;i<bays;i++){
         const X=x+s*span*(i+1)
         box(X,3.63,.011,span-.082,.811,.185,marine)
         for(let t=-1;t<2;t++)Hbar(X,3.675+t*.163,.106,span-.136,.034,.075,t?blue:ice)
      }
      const U=x+s*(w*.5-.399)
      box(U,3.413,.862,.181,.693,1.658,navy)
      for(let t of signs)group(U+t*.107,3.424,.892,t*PI/2,()=>{
         print(0,0,.013,1.558,.601,768,1462,256,90)
      })
      box(U,3.937,.614,.09,.456,.143,alum)
      Hbar(x+s*(w*.32),4.796,.326,w*.356,.802,.256,blue)
   }
   box(x,3.332,.108,doorWidth+.442,.402,.271,navy)
   print(x,3.341,.256,doorWidth+.391,.327,0,1462,768,90)
   box(x,4.779,.452,w-.145,1.079,.467,marine)
   print(x,4.807,.701,Math.min(w-.615,13.094),.953,0,1462,768,90)
   for(let y of [4.214,5.401]){
      Hbar(x,y,.541,w-.098,.119,.404,rim)
      Hbar(x,y,.735,w-.124,.058,.075,light)
   }
   if(long)for(let s of signs){
     const U=x+s*(w*.377)
     print(U,4.803,.714,1.844,.637,768,1462,256,90)
     for(let j=0;j<3;j++)Hbar(U+s*(1.363+j*.731),4.816,.712,.629,.116,.053,ice)
   }
 }
 // Booths are inside the actual 1.39 m display recess. Floor, seat,
 // table edge and foot space use the same grade correction as the shop.
 // Leave the two outer reveals unoccupied where adjacent windows turn.
 function windowBooth(id,x,i,n,span){
    const cane=id==='cane',sea=id==='bubba',coffee=id==='stars'||id==='cake'
    if(!cane&&!sea&&!coffee&&id!=='carmine'&&id!=='mac')return false
    if(i===0||i===n-1||span<1.767||!k.parent?.userData||!k.frame)return false
    if(cane?i!==n-2&&i!==n-3:coffee?i!==2:i!==1)return false
    const width=Math.min(2.073,span*.857),bench=cane?0x9d1525:sea?0x7b3a23:coffee?0x31584a:0x58382f
    const pale=cane?0xd0b78f:0xaa835f,tint=cane?0xba222b:coffee?0x255f46:0x8a4238
    const single=cane?i===n-2:coffee
    box(x,.294,-.952,width,.373,.599,bench)
    box(x,.476,-.956,width+.009,.146,.585,bench)
    box(x,.802,-1.294,width,.736,.142,bench)
    box(x,1.161,-1.284,width+.02,.064,.169,0x6b2e24)
    for(let j=-3;j<=3;j++)box(x+j*width*.136,.863,-1.221,.019,.554,.021,0x6f3029)
    box(x,.454,-.336,.119,.697,.131,steel)
    box(x,.111,-.338,.397,.032,.23,0x252425)
    box(x,.825,-.342,width-.056,.079,.359,pale)
    box(x,.803,-.168,width-.053,.028,.022,brass)
    const frame=k.frame().elements,h=frame[5]
    const people=k.parent.userData.bistro??=[]
    const Z=-.909,Y=frame[13]+h*.096,yaw=Math.atan2(frame[8],frame[10])
    const key='window '+id+' '+round(frame[12]+x*frame[0])+' '+round(frame[14]+x*frame[2])
    for(let s of single?[1]:signs){
       const u=x+s*.416
       const X=frame[12]+u*frame[0]+Z*frame[8],z=frame[14]+u*frame[2]+Z*frame[10]
       people.push([X,z,yaw,Y,.453*h,true,.063,!single,'diner',undefined,false,
          {group:key,style:'chair',edge:.3875,top:.7685*h}])
       // Trays, paper baskets and a lid well outside the hand arc.
       box(u,.872,-.291,.318,.014,.214,tint)
       box(u,.884,-.288,.292,.014,.191,0xebe3c7)
       if(!k.eco){
          for(let j=-1;j<=1;j++){
             const a=u+.078*j
             box(a,.917,-.273+j*.016,.068,.047,.127,coffee?0x75482c:0xdb9242,.261*j)
             if(cane)box(a-.023,.938,-.23,.016,.068,.014,0xe1a743,-.44,.295*j)
          }
       }
       const cup=u+s*.218
       rod(cup,.872,-.236,cup,1.002,-.236,.048,0xece3ca,8)
       rod(cup,.904,-.236,cup,.979,-.236,.049,tint,8)
       rod(cup,1.001,-.236,cup,1.017,-.236,.053,0xf8f2de,8)
       if(!coffee)rod(cup,1.017,-.236,cup+.016,1.097,-.229,.004,red,5)
    }
    rod(x,2.359,-.796,x,4.217,-.796,.011,brass,5)
    rod(x,2.293,-.796,x,2.43,-.796,.161,light,9)
    rod(x,2.432,-.796,x,2.494,-.796,.164,brass,9)
    return true
 }
 // The two returns around Four Times Square meet the same apparel store.
 // Shelves of folded stock alternate with rails and illuminated niches.
 function clothingReturn(X,span,n,count,avenue){
   const metal=0xa4a6a4,counter=0x5b5955,w=span-.172
   Hbar(X,.174,-.601,w,.227,.983,counter)
   Hbar(X,.301,-.581,w+.026,.048,1.042,0xd5cebd)
   Hbar(X,3.029,-.798,w,.081,.643,steel)
   Hbar(X,2.977,-.597,w-.141,.034,.053,light)
   if(n===1||n===count-2){
      // Two free-standing clear-backed campaign cases on each street.
      const width=Math.min(1.53,w-.119)
      box(X,1.676,-.924,width+.058,2.605,.137,steel)
      if(n===1){
         // Neutral product study with a stock runner. The crop excludes
         // the type at the top and bottom of the source panel.
         surface(X,1.694,-.843,width,2.481,m.sign,60.149,60.819,.271,.746)
         Hbar(X,2.611,-.809,width,.499,.083,0x162527)
         surface(X,2.594,-.76,width*.591,.469,m.sign,68.067,68.933,.08,.92)
      }else{
         surface(X,1.666,-.837,width,2.511,m.sign,68.095,68.152,.117,.152)
         const size=width*.844
         surface(X,2.289,-.821,size,.856,m.sign,68.052,68.948,.113,.887)
         if(!k.eco)window.CityFifthAtelier?.(k)?.bag(X,.646,-.464,avenue?.265:-.167,avenue?0x7d2f28:0x232424,0xbfb397,.523,.421,.262)
         Hbar(X,.483,-.471,width*.612,.316,.423,0x968779)
      }
      return
   }
   if((n+(avenue?1:0))%3===1){
      // Narrow folded fabric edges reveal where a shelf has been used.
      for(let j=0;j<4;j++){
         const Y=.371+j*.477,L=[0x283952,0xd3c7b2,0x864e48,0x656a63][(n+j)%4]
         Hbar(X,Y,-.758,w-.161,.044,.621,metal)
         for(let s of signs){
            const u=X+s*.293
            flush(u,Y+.176,-.724,.509,.302,.463,L)
            for(let p=0;p<3;p++)surface(u,Y+.094+p*.073,-.483,.484-(p%2)*.038,.009,counter)
         }
      }
      return
   }
   // Swept shoulders, separate sleeves and a creased front, with
   // side panels visible to people walking parallel to the window.
   if(!m.retail.coat){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([
         -.055,.975,.082,.05,.978,.085,.149,.873,.02,.158,.248,.072,
         .117,.225,.098,.118,.015,.071,-.113,0,.041,-.115,.24,.074,
         -.151,.23,.061,-.156,.872,-.014,-.008,.749,.123,.012,.038,.141,
         .104,.84,.103,-.111,.83,.093,-.005,.887,.10,
         .132,.88,-.125,.132,.253,-.113,-.121,.862,-.144,-.129,.248,-.116
      ],3))
      g.setIndex([0,14,1,1,12,2,2,12,3,3,12,4,4,12,10,4,10,11,4,11,5,
         5,11,6,6,11,7,7,11,10,7,10,13,7,13,8,8,13,9,9,13,0,
         0,13,10,0,10,14,1,14,10,1,10,12,2,3,15,3,16,15,9,17,8,8,17,18])
      g.computeVertexNormals();m.retail.coat=g
   }
   const c=[0x453535,0xb29c82,0xbfbbb6,0x49484a,0x79352b,0x3c424b]
   Hbar(X,2.313,-.792,w-.17,.041,.036,metal)
   for(let s of signs)Vbar(X+s*(w*.5-.132),1.32,-.792,.035,2.063,.042,metal)
   const num=k.eco?3:4
   for(let i=0;i<num;i++){
      const pitch=(w-.316)/num,u=X+(i-(num-1)/2)*pitch,dye=c[(n+Math.floor(i*.57))%6]
      const h=1.082+.185*sin(X*3)-.066*sin(i*1.888+X),yy=2.164-h
      surface(u,2.212,-.783,.018,.183,metal)
      k.add(m.retail.coat,dye,mat.makeScale(pitch*2.898,h,1).setPosition(u,yy,-.866))
   }
 }
 function shop(x,w,id,style=0){
   const [label,bg,,type]=tenants[id]||tenants.doors
   const idx=roomNames.indexOf(id),color=parseInt(bg.slice(1),16),classical=type===4||id==='carmine'
   const accent=classical?brass:[0x28272a,0x38404b,0x57483b,0x3d4143][style%4]
   const jamb=classical?0x826e58:type===2?0x8b8b89:steel
   const size=Math.min(w-.42,Math.max(2.74,label.length*.514))
   if(!far){
     const lamps=Math.max(1,Math.ceil(w/5.4))
     for(let i=0;i<lamps;i++)k.night?.light(x+w*((i+.5)/lamps-.5),2.89,.159,
       type===7?0xc9eaff:type===3?0xffd7ca:0xffddaa,.88,'store')
   }
   if(!near){
     surface(x,2.18,-.025,w,4.45,glass)
     // Shorten delivery fascias at the inside corner beside the 1500
     // Broadway service return so the box end clears the side glazing.
     box(x,4.91,-.032,id==='service'?w-.042:w,1.39,.22,color)
     plaque(x,4.9,.108,size,.866,id)
     return
   }
   if(type===7){
     lobbyGlass(x,2.25,-.061,w-.058,4.61,7)
     box(x,5,0,w,1.22,.19,steel)
     plaque(x,4.87,.111,Math.min(w*.72,2.3),.29,id)
     for(let s of signs)box(x+s*(w*.5-.085),2.19,.018,.143,4.58,.195,dark)
     return
   }
   // The first 1.45 m are a real open display box. The scene behind the
   // stock has common perspectival depth across the contiguous glazing.
   const palette=id==='stars'||id==='jake'?1:id==='cake'||id==='donut'?2:id==='fish'||id==='taco'?3:id==='cane'||id==='mac'?4:0
   lobbyGlass(x,2.11,-1.434,w,4.36,type+palette*8)
   const count=Math.max(3,2*Math.min(7,Math.round((w/1.95-1)*.5))+1),span=w/count
   const pos=i=>x+span*(i-(count-1)*.5)
   const doorWidth=Math.min(2.21,span-.065),stage=id==='stage'
   for(let side of signs){
     box(x+side*(w*.5-.088),2.26,-.71,.172,4.79,1.56,dark)
     box(x+side*(w*.5-.095),2.21,.094,.162,4.55,.132,jamb)
     box(x+side*(w*.5-.133),2.19,.178,.024,4.37,.036,alum)
   }
   box(x,.036,-.671,w,.117,1.59,0x716860)
   box(x,4.274,-.737,w,.134,1.58,dark)
   box(x,4.114,-1.204,w-.28,.051,.089,light)
   const phone=id==='fish',redFrame=0xc92637,cane=id==='cane',cake=id==='cake',fast=id==='mac'||id==='taco'
   const opening=phone?redFrame:cake?0x6e1c20:id==='gap'?alum:jamb
   const reveal=(style%2?.318:.419)+(classical?.038:0)
   const width=doorWidth*.5
   // Recessed double leaf, with a paving-level sill outside the doors.
   // Only the glass in the doorway is inset. The storefront walls keep
   // their surveyed alignment and retain the existing closed collision.
   if(stage){
     // The venue advertises on Broadway. Box-office doors face W 44th.
     surface(x,2.135,-.044,w-.178,4.17,m.retail.pane)
     box(x,.247,-.057,w-.167,.317,.225,steel)
   }else{
     for(let s of signs){
       const t=(w-doorWidth)*.5-.083
       surface(x+s*(width+t*.5),2.135,-.044,t,4.17,m.retail.pane)
       box(x+s*width,1.518,-reveal*.47,.098,2.973,reveal+.16,opening)
       box(x+s*width,1.506,.091,.047,2.992,.041,phone?redFrame:alum)
       box(x+s*(width+.036),2.378,-.019,.167,.311,.065,opening)
       if(cane||id==='gap')box(x+s*(width+.194),2.173,.016,.192,4.21,.124,cane?dark:white)
     }
     surface(x,3.58,-.044,doorWidth,1.08,m.retail.pane)
     box(x,.111,-.631,doorWidth,.038,1.112,0x29272a)
     box(x,.134,-reveal,doorWidth+.039,.047,.084,alum)
     box(x,.091,.068,doorWidth+.081,.059,.093,0x635d55)
     box(x,2.93,-reveal*.47,doorWidth+.131,.142,reveal+.187,opening)
     box(x,2.84,-.162,doorWidth*.446,.027,.05,light)
     const leaf=width-.047
     group(x,0,-reveal,0,()=>{
       surface(0,1.524,-.024,doorWidth-.051,2.693,m.retail.pane)
       for(let s of signs){
         const u=s*width*.5
         box(u,.249,.014,leaf,.224,.097,opening)
         box(u,2.793,.014,leaf,.091,.103,opening)
         for(let t of signs)box(u+t*(leaf*.5-.024),1.559,.018,.052,2.44,.088,opening)
         box(s*.108,1.202,.114,.033,.874,.06,phone?brass:alum)
         for(let y of [.823,1.582])box(s*.108,y,.06,.044,.058,.112,brass)
         if(phone)for(let y of [.81,1.291,1.772,2.264])box(u,y,.013,leaf-.054,.04,.055,redFrame)
         else{
           box(u,1.363,.014,leaf-.083,.032,.048,alum)
           surface(u,1.595,.026,Math.min(.336,leaf*.71),.171,classical?brass:dark)
           if(leaf>.63)plaque(u,1.598,.032,.423,.08,id)
         }
         if(leaf>.67&&(!phone&&s>0)){
           surface(u,1.946,.021,.191,.213,0xe8e2d5)
           surface(u,2,.024,.147,.032,0x325f89)
           for(let j=0;j<4;j++)surface(u,1.954-j*.025,.025,.163-.009*j,.01,steel)
         }
       }
     })
     if(phone){
       for(let s of signs)box(x+s*(width+.085),1.689,.163,.152,3.32,.206,redFrame)
       box(x,3.121,.167,doorWidth+.241,.622,.218,redFrame)
       box(x,3.469,.172,doorWidth+.393,.102,.275,redFrame)
       plaque(x,3.138,.282,doorWidth-.181,.277,'phone')
     }
   }
   for(let i=0;i<count;i++){
     const X=pos(i),mid=i===(count>>1)
     const fixture=type===4?light:white
     box(X,4.168,-.614,Math.min(span*.56,1.18),.044,.111,fixture)
     if(i>0)box(X-span*.5,2.129,.018,.069,4.218,.132,jamb)
     if((mid&&!stage)||id==='studioB')continue
     if(type===1){
       const food={cake:3,donut:3,jake:0,stars:0,mac:5,cane:1,fish:4,taco:2}
       const spot=food[id],outer=i===0||i===count-1
       if(spot!==undefined&&(i===1||i===count-2&&!cane&&!fast||cake&&i===count-1)){
         counter(id,i,X,span,color,i===1)
         continue
       }
       if(cane&&i<3){
         caneWindow(X,i,span)
         continue
       }
       if((fast&&i===count-1||id==='stars'&&i===0||cake||id==='donut'||phone&&i===0)&&outer){
         box(X,.744,-.908,.229,1.32,.317,steel)
         box(X,.211,-.896,.745,.146,.459,steel)
         box(X,1.819,-.872,1.012,1.386,.167,dark)
         poster(cake?9:spot,X,1.824,-.782,.926,1.283)
         if(cake)box(X,2.566,-.887,1.177,.103,.326,light)
         continue
       }
       if(windowBooth(id,X,i,count,span))continue
       const bench=cane?0x9d1525:idx%2?0x623724:0x80231c
       box(X,.283,-.901,span*.825,.41,.748,bench)
       box(X,.728,-1.27,span*.83,.704,.131,bench)
       box(X,.49,-.536,.083,.699,.094,steel)
       box(X,.852,-.551,span*.699,.075,.478,0x9e6d4b)
       if(!k.eco&&i%2===0){
         box(X,.919,-.561,.236,.132,.132,alum)
         surface(X,.92,-.487,.187,.078,white)
         for(let s of signs){
            rod(X+s*.256,.878,-.551,X+s*.256,1.062,-.551,.049,s<0?0xb6232e:0xd0a549,7)
            box(X+s*.256,1.076,-.554,.058,.048,.061,0xe1d4b3)
         }
       }
       if(i%2===0){
         rod(X,2.341,-.787,X,4.221,-.787,.013,brass,4)
         rod(X,2.315,-.787,X,2.46,-.787,.176,light,10)
         rod(X,2.462,-.787,X,2.537,-.787,.146,brass,7)
       }
     }else if(id==='hnm'){
       clothingReturn(X,span,style===1?count-i-1:i,count,style===1)
     }else if(type===2||type===6){
       box(X,.293,-.87,span*.775,.44,.764,0x413b36)
       box(X,.534,-.87,span*.78,.048,.81,0xc4bbaa)
       if(id==='skechers'&&i!==count-2&&i!==1){
         box(X,1.658,-1.19,span*.74,2.245,.133,0x193c64)
         for(let j=0;j<3;j++){
           const y=.806+j*.642
           box(X,y,-.871,span*.689,.051,.526,alum)
           surface(X,y+.006,-.598,span*.663,.022,white)
             box(X,y-.052,-.653,span*.657,.053,.085,0x1d2946)
             for(let s of signs){
               const u=X+s*.295,v=[0x343b49,0x1a4d7d,0xbba493,0xa02f34,0xced0d2][(j+i+(s>0?2:0))%5]
               group(u,y,-.816,.134*cos(i*3.827+s),()=>{
                 const ic=0xece8df
                 box(0,.074,0,.327,.054,.145,ic)
                 box(-.153,.088,0,.083,.045,.13,ic,0,0,-.282)
                 box(.016,.118,0,.296,.054,.135,v)
                 box(.056,.148,0,.199,.072,.136,v,0,0,.238)
                 box(.093,.186,0,.088,.027,.091,0x32343d)
                 surface(.013,.138,.072,.065,.023,ic)
                 if(!k.eco){
                   for(let n=0;n<3;n++)box(-.049+n*.027,.158+n*.007,.021,.011,.014,.118,ic)
                   const tagTone=j===0&&i%2?0xd34024:0xc3d3db
                   surface(-.033,-.088,.222,.158,.072,tagTone)
                   surface(-.043,-.077,.225,.106,.011,0x343543)
                   surface(-.058,-.099,.225,.076,.009,0x626770)
                 }
               })
             }
         }
       }else if(id==='skechers'||((id==='navy'||id==='gap'||type===6)&&(i===1||i===count-1))){
         box(X,1.849,-1.036,1.337,2.343,.146,dark)
         poster(type===6?i%2?11:13:id==='skechers'?6:id==='navy'?8:7,X,1.846,-.953,1.224,2.2)
         box(X,3.042,-1.039,1.38,.054,.341,light)
       }else if(type===2&&i%3===2&&!k.eco){
         const color=[0xa8353b,0xe3dbcd,0x264769,0xc68051,0x3f4343][(idx+i)%5]
         displayForm(X,.572,-.826,color,id==='gap'?0x253553:dark,i)
       }else{
         for(let j=0;j<4;j++){
           const hue=[0x595c70,0x893a31,0xd5bbaa,0x39546b,0xd6c6a2][(i+j+idx)%5],y=.661+j*.308
           for(let s of signs){
              box(X+s*.228,y,-.853,.408,.16,.46,hue)
              for(let n=-1;n<=1;n++)surface(X+s*.228,y+.041*n,-.618,.392,.007,dark)
              surface(X+s*.228,y+.032,-.615,.103,.052,0xebe2db)
           }
           if(j<3)box(X,y+.131,-.853,1.027,.048,.546,alum)
         }
       }
     }else if(type===3||type===0||type===5){
       if(stage){
         const print=letter(surface,m),plum=0x251b24,bronze=0xc9985b
         const u=span*.706,slot=[4,3,1,0,2,4,1][i]
         box(X,1.861,-.829,u+.171,2.922,.32,plum)
         box(X,1.857,-.651,u+.093,2.742,.074,bronze)
         box(X,1.876,-.59,u,2.612,.114,0x15171a)
         print(X,1.878,-.518,u-.069,2.51,slot*204,224,204,384)
         const sx=X+.008
         for(let side of signs){
           Vbar(sx+side*(u/2+.04),1.855,-.591,.058,2.683,.147,bronze)
           Vbar(sx+side*(u/2+.077),1.86,-.642,.034,2.668,.148,light)
           box(X+side*(u/2-.043),3.76,-.813,.022,.872,.023,brass)
         }
         box(X,3.27,-.786,u+.164,.087,.501,brass)
         box(X,3.217,-.607,u-.041,.036,.1,light)
         continue
       }
       box(X,.717,-.883,span*.659,1.271,.677,type===3?brass:accent)
       box(X,1.39,-.883,span*.68,.066,.718,light)
       if(type===3){
         if(i===0||i===count-1){
           box(X,2.399,-1.27,1.086,1.584,.137,dark)
           poster(10,X,2.41,-1.193,1.022,1.48)
         }
         for(let j=-1;j<=1;j++){
           let u=X+span*.148*j
           box(u,1.526,-.867,.093,.203,.118,0x473535,0,-.234)
           rod(u,1.54,-.813,u,1.556,-.767,.074,gold,10)
           rod(u,1.556,-.761,u,1.558,-.746,.061,steel,10)
           box(u,1.576,-.741,.009,.046,.01,white)
           box(u+.014,1.564,-.738,.039,.009,.012,white)
         }
         box(X,1.794,-.877,span*.672,.036,.744,brass)
         surface(X,1.611,-.507,span*.662,.329,m.retail.pane)
       }else if(id==='palladium'&&(i===1||i===count-1)){
         box(X,2.417,-.876,1.226,1.864,.125,dark)
         poster(14,X,2.437,-.806,1.124,1.711)
       }else art(X,2.298,-.873,span*.611,1.36,(idx+i)%8,1)
     }else if(id==='pickle'&&i===count-2){
       box(X,1.876,-.887,1.23,2.983,.221,steel)
       poster(12,X,1.89,-.771,1.163,1.622)
     }else if(type===4&&i%3===0){
       box(X,.731,-.911,span*.669,1.264,.878,0x674933)
       box(X,1.397,-.911,span*.69,.092,.947,0xbcb6a8)
       box(X,1.539,-.911,.064,.27,.086,steel)
       box(X,1.796,-.911,.506,.337,.062,dark)
     }
   }
   for(let y of [3.091,4.182])box(x,y,.066,w,.092,.137,jamb)
   box(x,4.936,.053,w-.014,1.395,.367,color)
   box(x,5.548,.217,w,.087,.139,accent)
   box(x,4.251,.238,w,.104,.124,dark)
   box(x,4.204,.229,w-.124,.035,.087,light)
   if(id==='studioB')broadcast(x,w,count,span,doorWidth)
   else if(cane)flagship(x,w,span,count,doorWidth,style===0)
   else if(id==='hnm'){
     const steelEdge=0x646b6c
     Hbar(x,4.367,.319,w-.169,.144,.217,steelEdge)
     Hbar(x,4.428,.432,w-.194,.021,.09,alum)
     Hbar(x,4.129,.16,w-.211,.039,.416,steelEdge)
     surface(x,4.949,.247,2.323,1.182,m.sign,68.051,68.949,.143,.857)
     Hbar(x,3.168,.281,doorWidth+.571,.247,.775,steel)
     Hbar(x,3.154,.664,doorWidth+.611,.139,.081,alum)
     for(let s of signs){
        const X=x+s*(w+doorWidth)*.25
        Hbar(X,.181,.017,(w-doorWidth)*.5-.173,.244,.163,steelEdge)
        Hbar(X,.302,.091,(w-doorWidth)*.5-.173,.039,.067,alum)
     }
   }
   else if(id!=='knick'&&id!=='skechers'&&!stage){
     const length=Math.min(w-.38,cake?size*1.24:size)
     box(x,4.897,.252,length+.098,1.029,.112,color)
     plaque(x,4.896,.314,length,.855,id)
     if(cake){
       for(let s of signs){
         box(x,4.893+s*.568,.26,length+.384,.036,.093,brass)
         for(let n=0,N=Math.floor(length/.148);n<=N;n++)surface(x+length*(n/N-.5),4.892+s*.568,.323,.054,.051,light)
       }
     }
   }
   if(cane||cake||phone||id==='gap'){
     for(let s of signs){
       if(!cane)box(x+s*(w*.5-.178),2.135,.206,.046,4.111,.054,cake||phone?red:white)
       box(x+s*(w+doorWidth)*.25,.287,.023,(w-doorWidth)*.5-.151,.317,.269,cane?0xcfc5ad:id==='gap'?dark:color)
     }
   }
   // The south half of the 1515 Broadway retail apron sits under the
   // theater canopy. The street view is almost tangential to these
   // windows, so the metal returns and underside carry as much detail
   // as the front. Leave the navigation corridor below 2.8 m open.
   if(id==='skechers'){
     const print=letter(surface,m)
     const navy=0x142b4c,trim=0x273340,frost=0x97bcd9
     const ktrim=0x1e2022
     for(const s of signs){
       const L=(w-doorWidth)*.5-.18,U=x+s*(doorWidth+L)*.5
       box(U,.256,.014,L,.316,.279,navy)
       box(U,.413,.133,L,.029,.084,alum)
       box(U,.159,.136,L,.027,.051,ktrim)
       box(U,3.64,.01,L,1.011,.24,navy)
       for(let j=-1;j<=1;j++)Hbar(U,3.669+j*.22,.15,L-.11,.028,.052,0x455e79)
       for(const y of [3.218,4.081])Hbar(U,y,.13,L-.11,.036,.109,white)
       const frameX=x+s*(w*.5-.282)
       Vbar(frameX,2.197,.176,.233,4.109,.202,trim)
       Vbar(frameX,2.216,.294,.078,4.07,.065,white)
     }
     box(x,3.566,.438,doorWidth+.554,.957,1.061,navy)
     box(x,3.071,.451,doorWidth+.628,.05,1.083,frost)
     box(x,3.040,.742,doorWidth+.433,.024,.364,white)
     print(x,3.565,.982,doorWidth+.401,.843,768,0,256,88)
     // Slim fascia with an edge-lit return rather than a flat shop label.
     box(x,4.863,.486,w-.16,1.086,.478,navy)
     print(x,4.883,.748,w*.618,1.049,0,0,768,88)
     for(let j=-1;j<=1;j+=2){
       Hbar(x,4.918+j*.594,.391,w-.13,.052,.765,alum)
       Hbar(x,4.918+j*.551,.804,w-.078,.041,.046,white)
       const U=x+j*(w*.414)
       for(let p=-2;p<=2;p++)box(U+p*.368,4.881,.74,.126,.67,.074,0x3263a1,0,0,-.538)
     }
     // The two-sided flag can be seen across either crosswalk.
     const U=x-w*.5+.54
     box(U,3.714,.952,.188,.861,1.801,0x273340)
     for(let s of signs){
       group(U+s*.1,3.719,.954,s*PI/2,()=>print(0,0,0,1.759,.791,768,0,256,88))
       box(U,3.714+s*.433,.952,.212,.029,1.846,frost)
       box(U,4.221,.954+s*.651,.067,.218,.066,steel)
     }
   }
   if(stage){
     const print=letter(surface,m),ox=0xb7783f
     box(x,.448,.016,w-.248,.132,.241,brass)
     box(x,3.685,-.171,w-.422,.837,.124,0x271921)
     for(let i=0;i<count;i++){
       const X=pos(i)
       box(X,3.628,-.121,span-.145,.587,.106,0x151922)
       print(X,3.625,-.016,span-.207,.35,(i===0||i===count-1?2:(i+1)%2)*256,176,256,48)
       if(i>0){
         Vbar(X-span*.5,2.132,.142,.147,4.129,.173,0x2c2a2d)
         Vbar(X-span*.5,2.134,.235,.064,3.936,.044,ox)
       }
     }
     // Marquee sides face up and down Seventh and frame an opal soffit.
     for(const s of signs){
       group(x+s*7.318,5.487,1.609,s*PI/2,()=>{
         box(0,0,0,2.029,1.171,.085,0x2c1c1c)
         print(0,0,.059,1.989,.735,768,88,256,88)
         for(let t of signs){
           Hbar(0,t*.496,.047,2.082,.132,.104,ox)
           Hbar(0,t*.494,.112,2.038,.039,.061,light)
         }
       })
     }
     print(x,5.484,2.557,13.747,1.095,0,88,768,88)
     for(let y of [4.912,6.059]){
       Hbar(x,y,2.528,14.66,.113,.13,brass)
       Hbar(x,y,2.618,14.552,.052,.072,light)
     }
     for(let j=0;j<3;j++){
       const z=.45+.983*j
       Hbar(x,4.753,z,14.506,.069,.148,steel)
       if(k.eco&&j!==2)continue
       for(let i=0;i<53;i++){
         const u=x+(i-26)*.273
         box(u,4.7,z,.073,.073,.073,light)
       }
     }
   }
   // Suspended blade faces only the two approaches along the sidewalk.
   if(w>7.3&&type!==4&&!cane&&id!=='studioB'&&(idx%2||w>13)){
     const X=x+w*.5-.59
     box(X,3.68,.694,.146,.636,1.246,color)
     box(X,4.113,.471,.085,.104,.974,steel)
     for(let side of signs)group(X+side*.084,3.685,.694,side*PI/2,()=>plaque(0,0,0,1.184,.323,id))
   }
 }
 // On the 42nd Street slope the middle of a parcel can be a metre
 // above the kerb. Anchor each door to the walkable ground at the bay
 // itself while keeping the line of the lintels continuous above it.
 function gradeBay(x,w,fn){
   if(!k.height||!k.frame)return fn()
   const e=k.frame().elements
   const datum=k.height(b.x,b.z)
   const y=k.height(e[12]+x*e[0]+e[8]*.38,e[14]+x*e[2]+e[10]*.38)-datum
   if(!Number.isFinite(y)||abs(y)<.068||abs(y)>1.48)return fn()
   group(0,y,0,0,()=>{
     k.frame().scale(new T.Vector3(1,1-y/5.585,1))
     box(x,-.638,-.382,w-.042,1.274,.552,0x474644)
     fn()
   })
 }
 function retail(w,ids,style=0){
   // Weights specify the relative frontage along one measured GIS edge.
   const total=ids.reduce((n,id)=>n+(Array.isArray(id)?id[1]:1),0)
   let left=-w*.5
   for(let i=0;i<ids.length;i++){
     const [id,u]=Array.isArray(ids[i])?ids[i]:[ids[i],1],span=w*u/total
     const center=left+span*.5
     const queue=near&&b[shopping]
     if(queue){
       const frame=k.frame().clone()
       queue.push(function storefront(){
         const current=k.frame(),save=current.clone()
         try{current.copy(frame);gradeBay(center,span,()=>shop(center,span,id,(i+style)%4))}
         finally{current.copy(save)}
       })
     }else gradeBay(center,span,()=>shop(center,span,id,(i+style)%4))
     left+=span
   }
 }
 return {T,box,group,rod,Hbar,Vbar,flush,near,far,m,glass,smoke,light,white,red,rnd,surface,art,display,wrapped,edge,around,roof,form,curtain,tower,rails,rack,retail,shop,lobbyGlass,plaque,gradeBay,poster,counter,displayForm}
}
// One Times Square. Short northern end, long Seventh Avenue wall, skewed Broadway wall.
// The projected sign array is wider than the former Times Tower's narrow end.
function one(k,b,lod){
 if(window.OneTimesSky)return window.OneTimesSky.build(k,b,lod,kit(k,b,lod))
 const {T,box,rod,group,far,near,m,glass,smoke,light,white,red,surface,art,display,edge,around,roof,form,curtain,rails,rack,retail}=kit(k,b,lod)
 const base=[[-9.39,21.16],[9.38,21.24],[-1.68,-21.31],[-8.31,-21.31],[-8.54,3.47],[-9.39,3.47]]
 const crown=[[-8.22,-1.7],[3.27,-1.7],[-1.55,-20.72],[-8.22,-20.72]]
 around(base,(w,i)=>{
   if(i===4){surface(0,38,0,w,76.5,dark);return}
   if(i===2){
     box(0,38,-.39,w,76.4,.81,dark)
   }else{
     if(far)surface(0,3.945,0,w,8.19,dark)
     else if(i===0)retail(w,[['one',1.3],'tickets'])
     else if(i===1)retail(w,['sky',['one',1.4],'tickets'],1)
     else retail(w,i===3?['one','gift']:['tickets','sky'],2)
     if(!far){
       // The transom ends where the upper curtain wall starts.
       surface(0,6.7575,0,w,2.565,glass)
       for(let j=0,n=round(w/2);j<=n;j++)box(w*(j/n-.5),6.81,.057,.096,2.67,.14,steel)
     }
     curtain(w,8.04,76.32,round(w/2.05),17,0)
   }
   if(!far){
     box(0,8.56,.28,w+.52,1.39,.63,dark)
     art(0,8.57,.648,w+.17,1.19,i%2?24:25,2)
     box(0,7.87,.49,w+.41,.056,.22,alum)
   }
 })
 roof(base,76.32,0x777e83)
 around(crown,w=>curtain(w,76.31,104.49,ceil(w/1.6),7,0))
 roof(crown,104.49,alum)
 // Cantilevered observation terrace wrapped around a glazed light well.
 if(!far){
   const deck=[[-9.68,22.05],[10.21,22.05],[4.28,-.69],[-9.68,-.69]]
   roof(deck,76.53,0xadb1ae)
   around(deck,w=>{
     box(0,76.18,0,w,.75,.4,dark)
     box(0,76.36,.24,w,.12,.12,alum)
     surface(0,77.82,0,w,2.67,smoke)
     rails(w,76.53,0)
     for(let i=0,n=ceil(w/2.2);i<=n;i++)box(w*(i/n-.5),77.72,0,.047,2.51,.071,steel)
   })
   const well=[[-5.64,18.17],[3.92,18.17],[-.21,3.72],[-5.64,3.72]]
   roof(well,76.62,0x222f37)
   around(well,w=>{box(0,77.22,0,w,1.22,.175,alum);surface(0,77.25,.113,w,1,glass)})
   for(let j=0;j<5;j++)box(-1,77.03,-.66+j*.3,8,.24,.32,steel)
 }
 // Southwest 90-degree corner wrap. Each half shares a continuous animated canvas.
 group(-9.44,0,21.24,0,()=>{
   const left=13.11,right=13.43
   box(right/2,25.16,.49,right+.14,31.56,.89,dark)
   art(right/2,25.16,.968,right+.072,31.24,3,1,left/(left+right),1)
   group(0,0,0,-PI/2,()=>{
     box(-left/2+.41,25.16,.44,left+1.07,31.56,.91,dark)
     art(-left/2+.45,25.16,.951,left+1.02,31.24,3,1,0,left/(left+right))
   })
 })
 edge(base[1],base[2],w=>{
   const u=w/2-7.03
   if(near){
     for(let y=11.2;y<73;y+=4.03)box(-5,y,.26,w-10,.18,.61,steel)
     box(-5,65.7,.81,w-13,.32,1.69,dark)
   }
   display(u,32.54,1.19,13.31,45.36,4,4)
   display(u-12.64,12.68,.88,8.28,6.48,18,1)
   // Exterior lift tower, landing braces and glass cars.
   if(!far){
     const x=-4.72
     box(x,42.9,.69,4.41,84.47,1.57,steel)
     surface(x,42.8,1.52,4.2,84.32,glass)
     for(let side of signs){
       box(x+side*2.29,42.77,1.23,.208,85.31,2.53,alum)
       box(x+side*1.68,42.8,1.69,.112,84.86,.31,white)
     }
     for(let j=0;j<20;j++){
       let y=4.25+j*4.04
       box(x,y,1.71,4.69,.18,.66,steel)
       if(near)box(x,y+2.02,1.77,.13,5.63,.135,alum,0,0,j%2?.79:-.79)
     }
     for(let y of [31.5,72.64]){
       box(x,y,2.36,4.66,4.24,1.74,alum)
       surface(x,y,3.266,4.52,3.65,glass)
       for(let side of signs)box(x,y+side*1.72,3.27,4.52,.067,.134,white)
     }
     // Three visible faces, ticker and suspended two-sided blade above
     // the visitor doors. Keep the front edge outboard of the lift rails.
     box(-4.16,6.12,1.498,30.13,.42,2.96,dark)
     box(-4.16,6.48,2.977,30.18,1.094,.172,steel)
     art(-4.16,6.49,3.087,30.12,.965,25,2)
     for(let s of signs){
       group(-4.16+s*15.09,6.48,1.55,s*PI/2,()=>{
         box(0,0,0,2.98,1.082,.142,steel)
         art(0,0,.083,2.907,.964,s>0?32:45)
       })
       group(12.17+s*.118,4.14,.872,s*PI/2,()=>art(0,0,0,1.26,2.387,0,1))
     }
     box(12.17,4.14,.872,.188,2.486,1.336,dark)
     if(near){
       for(let i=0;i<32;i++)box(-18.91+i*.947,5.903,1.572,.046,.018,2.52,alum)
       for(let i=0;i<8;i++)box(-17.17+i*3.73,5.885,1.749,2.716,.036,.121,white)
     }
   }
 })
 // Show steel through the side of the projecting north advertising stack.
 group(-5.01,0,-21.31,PI,()=>{
   if(!far){
     for(let s of signs){
       group(s*7.89,0,-.94,s*PI/2,()=>rack(5.09,9.7,100.38,0))
       box(s*5.3,55.12,-.97,4.42,90.51,3.5,0x1b2228)
     }
     for(let y=11.02;y<101.5;y+=5.32)box(0,y,-.23,16.2,.33,3.46,steel)
   }
   box(0,53.84,.721,16.78,91.3,1.6,dark)
   if(!far){
     box(0,8.537,1.773,16.81,1.137,.784,steel)
     art(0,8.543,2.219,16.58,.947,24,2)
   }
   display(0,24.53,2.104,16.41,30.51,1,1)
   display(0,55.28,2.104,16.41,30.54,0,3)
   display(0,82.26,2.104,16.41,22.62,2,1)
   display(0,96.53,2.104,16.41,5.14,32,3)
   if(!far){
     box(0,101.69,.54,14.16,4.65,1.51,dark)
     art(0,101.64,1.38,13.72,4.14,45,3)
     rack(12.7,103.79,108.86,-.96)
     for(let s of signs)box(7.68*s,103.13,0,.18,8.53,.21,alum)
   }
   box(0,106.69,.087,11.91,4.76,.57,dark)
   art(0,106.73,.457,11.45,4.36,31,3)
   if(!far)for(let s of signs){
     box(0,106.69+s*2.37,.34,11.96,.092,.173,light)
     box(s*5.916,106.69,.34,.089,4.74,.171,light)
   }
   if(near){
     box(0,6.32,.87,10.96,.39,2.54,dark)
     box(0,6.32,2.065,11.24,.89,.21,steel)
     art(0,6.32,2.212,11.09,.81,32)
     box(0,.049,.436,6.41,.098,.966,0x7b7c7c)
     box(0,.123,.43,5.31,.05,.63,0x232327)
     box(0,7.41,-.15,9.32,2.94,.61,steel)
     for(let i=-2;i<=2;i++){
       box(1.22*i,2.95,.067,1.12,5.78,.21,glass)
       box(i*1.22+.487,1.54,.249,.046,1.28,.11,gold)
       box(i*1.22,1.006,.227,1.12,.097,.055,alum)
       box(i*1.22-.592,2.962,.197,.066,5.63,.072,steel)
     }
     for(let side of signs){
       box(2.99*side,3.12,.484,.42,6.22,.93,steel)
       box(2.99*side,3.16,.954,.062,5.74,.075,white)
       rod(2.89*side,6.27,1.88,4.86*side,8.53,.68,.071,alum)
       rod(5.16*side,6.31,1.71,5.16*side,8.67,.327,.064,steel)
       group(side*4.53,0,.91,side*PI/2,()=>rack(2.14,6.21,9.07,0))
       for(let i=0;i<4;i++)box(2.22*side,5.97,.43+i*.43,4.26,.043,.064,white)
       box(2.67*side,2.46,.75,.58,1.56,.12,steel)
       art(2.67*side,2.46,.85,.537,1.47,side>0?4:7)
     }
     for(let y of [.23,3.34,5.76])box(0,y,.23,6.38,.154,.19,alum)
     for(let i=-2;i<=2;i++)box(1.27*i,7.44,.18,1.16,.157,.34,alum)
     box(0,7.37,.12,6.42,.74,.18,steel)
   }
 })
 // Constellation Ball. Mapped LED pucks form a moving color field on the sphere.
 const x=-4.54,z=-13.12,y=104.49,H=42.367
 if(!far){
   rod(x,y,z,x,y+1.24,z,2.56,steel,20)
   rod(x,y+1.24,z,x,y+2,z,1.46,alum,16)
   around(crown,w=>rails(w,y,.086))
   for(let s of signs){
     box(x+s*2.61,108.41,z+5.23,.185,8.04,.185,steel)
     box(x+s*2.61,111.88,z+5.23,.58,.96,.58,white)
   }
 }
 rod(x,y,z,x,y+H,z,.273,alum,10)
 rod(x,y+H,z,x,y+H+.33,z,.176,red,6)
 const g=new T.SphereGeometry(1.905,far?10:near?44:22,far?7:near?25:13)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,56.04+.92*uv.getX(i),.04+.92*uv.getY(i))
 k.add(g,m.sign,new T.Matrix4().makeTranslation(x,y+H-4.34,z))
}
// Paramount's lower courses are limestone around pressed iron. The oval
// crest, masks, festoons and brick joints share one small material. UVs
// stay inside each cell, including the returns above the side streets.
function theatreFrieze(k){
 const m=k.shared
 if(m.paramountRelief)return m.paramountRelief
 const T=k.T
 const map=k.tex(512,512,(c,w,h)=>{
    function rect(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
    function shade(x,y,X,Y,...v){
       const g=c.createLinearGradient(x,y,X,Y)
       v.forEach((s,i)=>g.addColorStop(i/(v.length-1),s))
       return g
    }
    function lens(x,y,w,h,col){
       c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
    }
    function frame(x,y,w,h,r,dark,lite){
       rect(x,y,w,r,lite);rect(x,y,r,h,lite)
       rect(x+w-r,y,r,h,dark);rect(x,y+h-r,w,r,dark)
    }
    // Low relief under raking light. Three swags weave around paired
    // medallions and the centre rosette, recessed under a stepped rim.
    rect(0,0,384,128,shade(0,6,14,127,'#352d2b','#705e52','#4d4944'))
    frame(2,2,380,124,6,'#211e1c','#978573')
    frame(9,11,366,106,3,'#8d7f75','#2c2421')
    for(let x of [91,293]){
       rect(x-2,8,6,112,'#211e1c');rect(x-4,9,4,110,'#aa9179')
       for(let y=21;y<=111;y+=13)lens(x,y,2.9,2.9,'#e2c7a4')
    }
    for(let [x,y,span] of [[52,65,34],[192,54,94],[192,84,69],[332,65,34]]){
       for(let a of [-1,1]){
          const n=Math.round(span/5)
          for(let i=0;i<n;i++){
             const u=(i+.5)/n,dx=x+a*u*span,dy=y+21-31*u*u
             lens(dx,dy+2,6,8,'#342a26')
             lens(dx,dy-2,4,5,'#ab9781')
             lens(dx,dy,4,4,'#615043')
          }
          for(let i=-3;i<4;i++){
             lens(x+a*(span-7)+i*2.51,y-23+i*i*.86,2.5,9,'#2e2724')
             lens(x+a*(span-7)+i*2.51,y-26+i*i*.86,1.65,7,'#b69c83')
          }
       }
    }
    for(let x of [52,192,332]){
       lens(x,56,17,24,'#251f1e');lens(x-1,52,14,22,'#a5907b')
       lens(x,59,12,16,'#655747')
       for(let s of signs)lens(x+6*s,54,4,2.7,'#28211f')
       lens(x-1,58,2.4,7,'#dcc39e')
       lens(x,66,5,2.64,'#3d332c')
       for(let i=-3;i<=3;i++)lens(x+i*5,35+i*i,3.12,6,'#c5ad8e')
    }
    rect(384,0,128,256,shade(395,0,489,233,'#cfbca9','#b79d87','#ecd2b0'))
    frame(388,7,120,237,6,'#927762','#f0d9bb')
    for(let [y,col] of [[6,'#7a6654'],[0,'#d7c3af'],[-4,'#fbecd0']])lens(448,127+y,48,76,col)
    lens(448,127,41,65,shade(442,73,458,192,'#b9a18a','#e2cdb5'))
    for(let j=0;j<28;j++){
       const a=TAU*j/28,x=448+cos(a)*47,y=127+sin(a)*77
       lens(x,y+4,5.26,7.16,'#816d5d')
       lens(x-.5,y,4.13,5.48,'#f1d9bc')
    }
    for(let s of signs)for(let t of signs){
       const x=448+s*35,y=127+t*90
       for(let a=0;a<8;a++){
          lens(x+11*sin(a*PI*.25),y+11*cos(a*PI*.25)+2,6.6,7.3,'#806b58')
          lens(x+11*sin(a*PI*.25),y+11*cos(a*PI*.25),5.8,5.6,'#ead9c3')
       }
       lens(x,y,6.8,7.33,'#a3856d')
    }
    // Two buff brick pilasters. One ashlar-width rustication every
    // five courses in the broad piers, continuous courses in between.
    const random=k.rng(193513)
    for(let i=0;i<2;i++){
       c.save();c.translate(192*i,128);c.beginPath();c.rect(0,0,192,128);c.clip()
       rect(0,0,192,128,'#947764')
       for(let j=0;j<5;j++){
          for(let a=-1;a<5;a++){
             const x=a*48+(j%2)*24,y=j*25.6
             rect(x+1.78,y+1.5,46,23.41,['#b28b76','#c09b81','#cda587','#bf947b','#d4ad90'][~~(random()*5)])
             rect(x+1.82,y+1.61,45,1.93,'#e4bd914d')
          }
       }
       if(i===0){
          rect(0,1,192,9,'#654932')
          rect(0,11,192,4.5,'#e6c594')
          rect(0,122,192,6,'#8c6b50')
       }
       c.restore()
    }
    // The side-street scripts, blade letters and two menu cases share the
    // relief map. Keeping the bulb strip separate lets it turn the corner.
    const vellum='#f9efd8',garnet='#82171c',ebony='#20191a',mint='#244e35'
    const text=(word,x,y,w,size,color=vellum,font='bold *px Arial')=>{
       c.font=font.replace('*',size);c.fillStyle=color;c.fillText(word,x,y,w)
    }
    c.textAlign='center';c.textBaseline='middle'
    rect(0,256,512,64,ebony)
    for(let j=0;j<8;j++){
       const x=j*48+24,v="CARMINES"[j]
       for(let [d,color] of [[3,'#711e2a'],[1.3,'#ba3747'],[0,'#fff2dd']]){
          text(v,x+d,290+d,41,52,color,'900 *px Arial Black')
       }
       if(j===7)text('’',x-16,272,7,24,vellum)
    }
    for(let j=0;j<3;j++)text(['FAMILY STYLE','ITALIAN','RESTAURANT'][j],448,270+j*18,118,[14,24,14][j],vellum,'900 *px Georgia')
    rect(0,320,336,70,shade(0,320,0,389,'#451011','#741914','#3d0c0b'))
    text('Carmine’s',168,355,303,64,'#5c1113','italic 900 *px Georgia')
    text('Carmine’s',166,352,303,64,vellum,'italic bold *px Georgia')
    for(let x of [18,311])for(let j=0;j<3;j++)lens(x,336+j*19,2.63,2.63,'#ffd988')
    rect(336,320,176,70,'#1c2429')
    text('W  43  ST',424,339,156,25,vellum)
    rect(345,355,158,1,'#dfac69')
    text('RECEIVING',424,373,141,16,'#fbf9ed')
    // Two independently typeset menus and a painted still life for a
    // family restaurant. Glaze, cracked pepper, leaves, red sauce.
    rect(0,390,256,122,mint)
    for(let j=0;j<18;j++){
       rect(j*15,390,1.5,122,'#e4efcb19');if(j<8)rect(0,398+j*15,256,1,'#e4efcb1b')
    }
    lens(59,452,55,55,'#162e1f');lens(60,450,54,54,vellum)
    lens(60,450,47,47,'#c7aa73');lens(60,450,45,45,'#f8ddb4')
    for(let i=0;i<8;i++)lens(60+17*sin(i*.785),450+17*cos(i*.785),21,20,i%2?'#b8471b':'#cd5024')
    for(let i=0;i<35;i++){
       const a=TAU*random(),r=31*random()
       c.save();c.translate(60+r*sin(a),449+r*cos(a));c.rotate(2*a)
       rect(-9,-4,19,8,'#a54712');rect(-8,-5,19,6,'#e89a30')
       rect(-7,-4,16,2,'#ffed9b');lens(-8,-2,2,3,'#94441a')
       if(i%3===1)lens(6,4,3,5,'#3f7332')
       c.restore()
    }
    // Compact coffee shop at 212 W 44th, sharing the existing sheet.
    rect(122,390,134,122,'#fbf4e6')
    text('DUNK',165,422,78,47,'#f16f11','900 *px Arial Black')
    text('IN’',229,422,45,47,'#cf1857','900 *px Arial Black')
    rect(122,451,134,61,'#562618')
    text('COFFEE',189,469,104,24,vellum)
    text('BAKERY   •   212',189,496,113,13,'#fba56e')
    rect(256,390,128,122,'#f2d5a3')
    text('Dinner',320,410,108,21,garnet,'italic bold *px Georgia')
    for(let j=0;j<2;j++){
       const x=262+j*60
       text(j?'PASTA':'ANTIPASTI',x+27,429,49,8,mint)
       for(let i=0;i<7;i++){
          rect(x+2,437+i*10,24+15*random(),2.3,garnet)
          rect(x+3,441+i*10,17+14*random(),1.1,'#714e2f')
          rect(x+46,437+i*10,6,2.3,mint)
       }
    }
    rect(384,390,128,122,vellum)
    rect(384,390,128,33,'#a41914')
    text('NO PARKING',449,406,116,18,'#fff')
    text('LOADING',449,438,115,19,ebony)
    text('ONLY',449,459,94,18,ebony)
    rect(384,474,128,38,'#291713')
    for(let j=0;j<7;j++)lens(394+j*18,493,5.5,5.5,'#ffddb6')
 },true)
 map.name='1501 Broadway • relief';map.anisotropy=5
 const material=new T.MeshStandardMaterial({map,roughness:.739,metalness:.113})
 material.name='Paramount • iron, stone and masonry'
 const signsLit=new T.MeshBasicMaterial({map,toneMapped:false})
 signsLit.name='Paramount • side entrance signs';signsLit.userData.noShadow=true
 const plane=new T.PlaneGeometry(),mx=new T.Matrix4()
 const cells=[[0,0,384,128],[384,0,128,256],[0,128,192,128],[192,128,192,128]]
 function relief(i,x,y,z,w,h){
    const [u,v,s,t]=cells[i]
    for(let j=0;j<4;j++)plane.attributes.uv.setXY(j,
        (u+(j%2?s-2.5:2.5))/512,1-(v+(j>1?t-2.5:2.5))/512)
    k.add(plane,material,mx.makeScale(w,h,1).setPosition(x,y,z))
 }
 relief.type=(x,y,z,w,h,u,v,s,t)=>{
    const a=(u+1.635)/512,b=(u+s-1.635)/512,c=1-(v+1.635)/512,d=1-(v+t-1.635)/512
    plane.attributes.uv.array.set([a,c,b,c,a,d,b,d])
    k.add(plane,signsLit,mx.makeScale(w,h,1).setPosition(x,y,z))
 }
 const grooves=[]
 relief.pier=(x,y,z,w,h,smooth)=>{
    let g=grooves[+smooth]
    if(!g){
       const n=78,pos=[],uv=[],ix=[]
       for(let i=0;i<n;i++){
          const a=i/n-.5,b=(i+1)/n-.5,u=(+smooth*192+3)/512,v=u+186/512
          pos.push(-.5,a,0,.5,a,0,.5,b,0,-.5,b,0)
          uv.push(u,.5055,v,.5055,v,.7445,u,.7445)
          const j=i*4;ix.push(j,j+1,j+2,j,j+2,j+3)
       }
       g=grooves[+smooth]=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
    }
    k.add(g,material,mx.makeScale(w,h,1).setPosition(x,y,z))
 }
 return m.paramountRelief=relief
}
function paramount(k,b,lod){
 const shops=lod===0?[]:null
 const q=kit(k,shops?{...b,[shopping]:shops}:b,lod),live=q.near&&window.ParamountClub
 const {Vbar,Hbar,flush,box,group,rod,near,far,glass,light,red,art,surface,display,retail,tower,curtain,lobbyGlass,plaque,m}=q
 const stone=k.finish('limestone'),brick=0xb28870,iron=0x40383a
 const relief=far?null:theatreFrieze(k)
 // The 43rd and 44th Street returns have the same tripartite
 // show windows, iron swags and cartouches as the Broadway elevation.
 function theatreReturn(w,low,sideStreet=false){
   const n=w<17?3:6,bay=w/n
   box(0,(low+21.806)*.5,-.136,w-.047,21.806-low,.215,stone)
   for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*bay,opening=bay*.756,u=x-bay*.5
      for(let j=low>10?1:0;j<3;j++){
         const a=j===1&&low>10?low:5.74+4.065*j,b=8.718+4.065*j
         const y=(a+b)*.5
         if(near){
            lobbyGlass(x,y,.021,opening,b-a,52+8*((i+j*3)%4),i,n)
            if(sideStreet){
               // Beyond the Bow Tie, the opposite facade is a theatre
               // wall. Venetian blinds and upper sashes break up the
               // narrow panes instead of reflecting Broadway campaigns.
               surface(x,y,.044,opening-.023,b-a-.042,k.finish('shopglass'))
               Hbar(x,b-.689,.106,opening-.069,.059,.099,iron)
               for(let l=0;l<3;l++){
                  const d=(i*13+j*7+l*5)%17,X=x+opening*(l-1)/3
                  if(d>10)continue
                  const h=.152+d*.139
                  flush(X,b-h*.5-.061,.085,opening*.304,h,.045,d%4===2?0x767575:0xb8b0a0)
                  Hbar(X,b-h-.057,.11,opening*.31,.044,.051,0x4b4b45)
               }
            }else surface(x,y,.044,opening-.023,b-a-.042,m.retail.pane)
         }else surface(x,y,.017,opening,b-a,glass)
         if(j<2){
            box(x,b+.514,.063,opening+.117,1.007,.189,iron)
            relief(0,x,b+.518,.165,opening,.978)
         }
      }
      const h=17.054-low
      for(let a of [-1,1])box(x+a*opening*(sideStreet?.167:.254),low+h*.5,.148,.084,h,.088,iron)
      box(u+.251,low+h*.5,.063,.692,h,.169,stone)
      if(near)for(let a=low+.615;a<17.04;a+=.613)
         box(u+.433,a,.165,1.177,.026,.022,0x615446)
      box(u+.247,17.406,.161,.931,.407,.317,stone)
      for(let a of signs){
         surface(x+a*1.164,19.933,.038,1.589,2.471,glass)
         if(near)box(x+a*1.164,19.983,.086,1.623,.075,.078,iron)
      }
      if(i>0){
         box(u,19.928,.129,1.032,2.404,.268,stone)
         relief(1,u,19.928,.275,1.003,2.364)
      }
   }
   for(let y of [17.939,18.393,21.681])Hbar(0,y,.123,w-.037,.295,.472,stone)
 }
 function courses(){
    if(far)return
    // Twelve upper pairs on the 200-foot frontage. Recess the plain
    // piers beside the broad rusticated sections at every fourth window.
    function row(w,n){
       const u=w/n,base=22.277,h=44.592
       for(let j=0;j<=n;j++){
          const broad=(j&3)===2||j===0||j===n
          const x=(j-n*.5)*u+(j===0?.397:j===n?-.397:0)
          const width=broad?.873:.471,d=broad?.342:.161
          box(x,base+h*.5,d*.492,width,h,d,0xa78269)
          if(near||broad)relief.pier(x,base+h*.5,d+.008,width-.013,h,!broad)
          if(broad){
             box(x,66.646,.231,width+.161,.528,d+.187,stone)
             box(x,66.965,.317,width+.273,.133,d+.224,stone)
          }
          if(!near||j===n)continue
          for(let i=0;i<(k.eco?3:8);i++){
             const y=22.311+i*3.49
             box(x+u*.5-(j===0?.397:0),y,.057,1.591,.119,.21,0xc3a188)
          }
       }
    }
    group(31.385,0,0,PI*.5,()=>row(61.04,24))
    for(let s of signs)group(15.46,0,s*30.52,s>0?0:PI,()=>row(31.85,12))
 }
 // The former auditorium behind the office tower used to have the same
 // small square windows all the way down to the pavement. Break the two
 // street faces at the cornice so real storefront bays can sit behind it.
 function rearTower(){
    if(far){tower(-13.51,0,28.97,60.76,-.16,42.7,12,2,3.02);return}
    const plan=[[-27.995,30.38],[.975,30.38],[.975,-30.38],[-27.995,-30.38]]
    q.around(plan,(w,i)=>{
       if(i%2)curtain(w,-.16,42.7,20,12,2)
       else{
          curtain(w,21.811,42.7,11,6,2)
          // Retain the narrow joint where the main wing steps out.
          box((i===0?1:-1)*13.81,10.889,-.32,1.355,22.173,.347,stone)
       }
    })
    q.roof(plan,42.7,steel)
 }
 function sideWing(north){
    if(far)return
    const sign=relief.type,shutter=0x383937,pine=0x153e31,plaster=0xcbb99d
    const frame=0x3a2720,ruby=0x741d1b,sienna=0x784628,lit=0xffd598
    const width=30.812
    group(-15.754,0,north?-30.608:30.608,north?PI:0,()=>{
       theatreReturn(width,5.442,true)
       Hbar(0,5.512,.199,width-.044,.343,.632,stone)
       Hbar(0,5.217,.177,width-.133,.172,.437,plaster)
       Hbar(0,5.073,.156,width-.117,.083,.39,brass)
       // Plain carved pilasters at the upper windows. The 44th Street
       // parapet carries three high cartouches above a line of swags.
       for(let j=0;j<11;j++){
          const x=(j-5)*2.625+(north?-2.21:2.21)
          if(abs(x)>14.261)continue
          const broad=j%5===0
          const h=north?13.977:20.448
          Vbar(x,21.837+h*.5,.136,broad?.721:.524,h,.376,0xbb967b)
          if(near)for(let k=0;k<4;k++){
             const y=23.979+k*3.481
             Hbar(x,y,.273,broad?.745:.528,.083,.217,0xd1af91)
          }
       }
       if(north){
          box(-.856,34.811,.093,28.712,1.676,.387,stone)
          for(let j=-5;j<=5;j++){
             const x=-.9+j*2.558
             relief(0,x,34.777,.298,2.513,1.228)
             if(j%5===0){
                box(x,35.46,.352,1.369,2.437,.229,stone)
                relief(1,x,35.476,.487,1.292,2.349)
             }
          }
          Hbar(-.86,33.923,.188,28.693,.267,.729,plaster)
       }else{
          for(let i=0;i<11;i++){
             const x=-12.698+i*2.645
             box(x,42.473,.081,1.191,2.286,.358,stone)
             relief(1,x,42.431,.283,1.104,2.189)
          }
       }
       for(let x of (north?[-.307,6.854]:[-8.553]))box(x,2.549,-.017,.179,5.349,.284,stone)
       if(north){
          restaurant()
          coffeeShop()
          bayDoor(11.124,8.468,false)
       }else{
          bayDoor(-11.978,6.778,true)
          officeGallery()
       }
    })
    function bayDoor(x,w,loading){
       const metal=loading?0x3b4141:0x302b28
       group(x,0,0,0,()=>{
          const opening=w-.811
          box(0,2.475,.026,w,5.294,.171,stone)
          flush(0,2.139,.132,opening,4.529,.124,metal)
          for(let s of signs){
             box(s*(w*.5-.2),2.413,.168,.356,5.355,.495,stone)
             if(near)for(let i=0;i<7;i++)Hbar(s*(w*.5-.202),.48+i*.638,.414,.351,.021,.045,0x745e4d)
          }
          if(loading){
             plaque(0,4.739,.202,2.559,.347,'service')
             if(!near)return
             for(let j=0;j<37;j++)Hbar(0,j*.113+.101,.234,opening-.057,.041,.166,0x535958)
             Hbar(0,.12,.267,opening,.141,.171,iron)
             Vbar(0,2.143,.314,.075,4.179,.043,steel)
             for(let s of signs){
                const a=s*1.521
                flush(a,2.062,.381,.693,.47,.059,iron)
                sign(a,2.065,.421,.621,.388,384,390,128,83)
                box(s*(opening*.5-.12),.388,.352,.203,.712,.127,0xe3a23a)
             }
             sign(0,4.087,.342,1.537,.482,336,320,176,70)
          }else{
             // A framed service pair and two inset display cases. The
             // glazing sits in front of the solid core of the west bay.
             plaque(0,3.764,.264,Math.min(w*.718,2.931),.261,w<4?'doors':'paramount')
             for(let t of signs){
                const x=t*Math.min(.544,w*.183)
                box(x,1.811,.263,Math.min(1.023,w*.327),3.236,.091,0x534239)
                surface(x,2.167,.324,Math.min(.805,w*.271),1.894,glass)
                if(near)box(t*.158,1.413,.433,.044,.498,.102,brass)
                if(w<5)continue
                const u=t*1.948
                flush(u,1.932,.264,1.433,2.464,.27,gold)
                if(t<0){
                   sign(u,1.934,.411,1.352,1.361,0,390,122,122)
                   sign(u,2.881,.411,1.368,.365,0,320,336,70)
                   sign(u,.941,.411,1.361,.408,384,256,128,64)
                }else sign(u,1.94,.411,1.361,2.367,256,390,128,122)
                Hbar(u,3.171,.376,1.56,.069,.299,iron)
             }
             if(near){
                box(0,4.493,.733,opening+.292,.221,1.475,frame)
                for(let t of signs)rod(t*opening*.433,4.596,1.331,t*opening*.433,5.014,.159,.028,brass,5)
                Hbar(0,4.347,1.192,opening,.05,.068,light)
             }
          }
       })
    }
    function windowFillet(x,w,y,a){
       box(x,y,.227,w,.103,.199,a)
       if(near)Hbar(x,y+.059,.306,w-.041,.029,.066,gold)
    }
    function entrance(x,w,club){
       const mat=club?brass:alum
       for(let s of signs){
          const u=x+s*w*.25
          box(u,.282,.084,w*.5-.042,.4,.123,mat)
          for(let a of signs)Vbar(u+a*w*.233,1.716,.141,.052,3.367,.119,mat)
          Hbar(u,1.143,.154,w*.497,.095,.119,mat)
          Hbar(u,2.877,.149,w*.496,.117,.142,mat)
          if(near){
             box(x+.171*s,1.307,.269,.038,.481,.121,gold)
             surface(u,1.976,.227,w*.5-.091,2.747,m.retail.pane)
             plaque(u,2.162,.237,.633,.138,'doors')
          }
       }
    }
    // Address 212 sits between the restaurant and the west service pair.
    // Counters are full depth. Café sightlines stay open under both headers.
    function coffeeShop(){
       group(3.268,0,0,0,()=>{
          const w=7.116,cream=0xffebcd,orange=0xec6909,pink=0xc8226a
          box(0,4.282,.039,w,1.658,.361,0xe8dbc8)
          box(0,4.294,.289,4.382,1.249,.143,cream)
          sign(0,4.284,.379,4.046,1.169,122,390,134,61)
          Hbar(0,3.551,.361,w,.108,.191,orange)
          Hbar(0,4.962,.351,w,.117,.167,pink)
          for(let t of signs)box(t*3.48,2.412,.128,.217,5.371,.434,stone)
          k.night?.panel(0,4.306,.386,4.254,1.131,0xffae69)
          if(!near){surface(0,1.816,.036,w,3.567,glass);return}
          for(let s of signs)box(s*3.464,1.873,-1.319,.218,3.871,2.794,cream)
          box(0,.034,-1.274,w,.112,3.114,sienna)
          box(0,3.506,-1.216,w,.296,3.125,plaster)
          lobbyGlass(0,1.761,-2.712,w,3.607,17)
          surface(-1.171,1.783,.056,4.238,3.374,m.retail.pane)
          entrance(2.235,1.984,false)
          for(let x of [-3.281,-2.084,-.448,1.054,3.285]){
             box(x,1.874,.105,.089,3.616,.153,0x3e3231)
             Vbar(x,1.863,.198,.039,3.543,.048,alum)
          }
          windowFillet(-1.196,4.264,3.053,steel)
          Hbar(-1.133,.306,.091,4.397,.421,.152,0x79553c)
          // Counter, side case and illuminated menu boxes behind the server.
          box(-1.224,.558,-1.207,4.219,.945,.467,0x8b593d)
          box(-1.224,1.057,-1.209,4.292,.114,.636,cream)
          Hbar(-1.224,.934,-.955,4.232,.068,.154,orange)
          for(let x of [-2.321,-.411,1.478]){
             box(x,2.339,-2.506,1.792,.936,.195,frame)
             if(x< -2)sign(x,2.351,-2.384,1.691,.844,122,451,134,61)
             else q.poster(x<0?3:1,x,2.356,-2.381,1.659,.808)
             Hbar(x,2.823,-2.461,1.764,.043,.167,light)
          }
          for(let x of [-2.271,.433,1.536]){
             rod(x,2.465,-.566,x,3.571,-.566,.016,frame,5)
             rod(x,2.387,-.566,x,2.581,-.566,.143,x>1?pink:orange,8)
             rod(x,2.362,-.566,x,2.409,-.566,.117,light,8)
          }
          for(let s of signs){
             const x=-1.041+.749*s
             box(x,1.304,-1.228,.077,.366,.041,steel)
             box(x,1.456,-1.201,.38,.252,.069,iron)
             box(x,1.461,-1.154,.318,.201,.03,0x2d4a50)
          }
          const x=-2.669
          box(x,1.531,-1.167,1.107,.936,.442,0x48362c)
          for(let i=0;i<3;i++){
             const y=1.177+i*.286
             Hbar(x,y,-.832,1.113,.077,.341,alum)
             Hbar(x,y+.03,-.716,1.062,.036,.075,light)
             for(let n=-2;n<=2;n++){
                const u=x+n*.195,color=[0x72270d,0xe18a35,0xecac91,0x9d542a][(n+2+i)%4]
                rod(u,y+.127,-.942,u,y+.147,-.818,.082,color,8)
                rod(u,y+.132,-.826,u,y+.152,-.805,.032,0x493025,6)
             }
          }
          surface(x,1.575,-.671,1.116,.904,m.retail.pane)
          for(let j=0;j<4;j++){
             const u=.041+.177*j
             rod(u,1.112,-1.131,u,1.357,-1.131,.061,cream,8)
             rod(u,1.171,-1.131,u,1.284,-1.131,.064,j%2?pink:orange,8)
             rod(u,1.339,-1.131,u,1.375,-1.131,.071,0x725748,8)
          }
          for(let s of signs){
             group(3.224+s*.115,4.273,1.042,s*PI/2,()=>{
                box(0,0,0,1.234,1.218,.143,0xfcf5df)
                sign(0,.123,.083,1.198,.452,122,390,134,61)
                sign(0,-.341,.085,1.181,.339,122,451,134,61)
             })
             box(3.225,4.271+s*.521,.308,.191,.084,.721,steel)
          }
       })
    }
    function restaurant(){
       const center=-9.741,w=15.012,W=w/4
       group(center,0,0,0,()=>{
          box(W*.5,4.411,-.138,w,1.519,.378,plaster)
          box(W*.5,.041,-1.294,w,.098,2.873,0x866f56)
          box(W*.5,4.238,-1.203,w,.177,2.589,0x473129)
          for(let s of signs)box(W*.5+s*(w*.5-.101),2.173,-1.224,.245,4.681,2.495,stone)
          for(let j=-1;j<=2;j++){
             const x=j*W,opening=W-.408
             if(near){
                lobbyGlass(x,2.136,-2.613,W,4.29,1,j+1,4)
                if(!j)entrance(x,2.913,true)
                else{
                   surface(x,1.957,.105,opening,3.803,m.retail.pane)
                   Hbar(x,.421,.053,opening,.764,.161,frame)
                   for(let s of signs)box(x+s*opening*.279,2.046,.077,.059,3.546,.166,frame)
                   windowFillet(x,opening,.842,frame)
                   // A shared counter, glass bottles on the back shelves,
                   // pendant lamps and individually laid table settings.
                   if(j<0){
                      const bar=0x4d211a
                      box(x,.538,-1.151,W-.025,.957,.732,bar)
                      box(x,1.037,-1.153,W-.018,.109,.854,0x7d513a)
                      Hbar(x,.941,-.732,W-.032,.071,.078,gold)
                      for(let a of [-1,0,1])box(x+a*1.296,.633,-.779,.071,.639,.041,gold)
                      for(let index=0;index<3;index++){
                         const h=1.428+index*.437
                         box(x,h,-2.376,W-.097,.056,.326,bar)
                         Hbar(x,h,-2.189,W-.143,.034,.053,light)
                         for(let t=0,N=k.eco?6:13;t<N;t++){
                            const b=x+(t/(N-1)-.5)*3.142,Y=h+.21+.033*sin(index*3+t)
                            const color=[0x472016,0x8e4121,0x244539,0x513526][(t+index)%4]
                            rod(b,h+.031,-2.289,b,Y,-2.289,.053,color,5)
                            rod(b,Y,-2.289,b,Y+.082,-2.289,.026,color,5)
                            if(!k.eco)box(b,Y-.092,-2.242,.07,.086,.023,(t+index)%3?gold:0xf1d6a2)
                         }
                      }
                      const h=x-.542
                      rod(h,1.06,-1.031,h,1.578,-1.031,.054,brass,7)
                      rod(h-.23,1.567,-1.031,h+.23,1.567,-1.031,.044,gold,6)
                      for(let s of signs)rod(h+s*.187,1.459,-1.031,h+s*.187,1.706,-1.031,.022,steel,6)
                   }else{
                      for(let s of signs){
                         const X=x+s*.842
                         box(X,.332,-1.715,1.604,.446,.617,0x6a211d)
                         box(X,.914,-2.074,1.609,.862,.151,0x7f2c21)
                         Hbar(X,1.337,-2.041,1.633,.056,.124,frame)
                         rod(X,.089,-.958,X,.812,-.958,.067,brass,6)
                         box(X,.796,-.958,1.421,.161,.744,0xe8d6ba)
                         rod(X,.872,-1.003,X,1.048,-1.003,.061,pine,7)
                         rod(X,1.035,-1.003,X,1.181,-1.003,.024,pine,5)
                         const matrix=k.frame?.().elements
                         for(let t of signs){
                            rod(X+t*.453,.875,-.869,X+t*.453,.919,-.869,.128,0xf3e7cd,8)
                            rod(X+t*.261,.878,-1.092,X+t*.261,1.023,-1.092,.015,m.white,5)
                            rod(X+t*.261,1.008,-1.092,X+t*.261,1.096,-1.092,.041,glass,7)
                            if(!matrix||!k.parent?.userData||j===2&&s>0)continue
                            const row=k.parent.userData.bistro??=[]
                            const u=X+t*.407,v=-1.715
                            row.push([matrix[12]+u*matrix[0]+v*matrix[8],matrix[14]+u*matrix[2]+v*matrix[10],
                               Math.atan2(matrix[8],matrix[10]),matrix[13]+.09,.465,true,.063,true,'diner',undefined,false,
                               {group:'window carmine44 '+j+' '+s,style:'chair',edge:.385,top:.7865}])
                         }
                      }
                   }
                   for(let s of signs){
                      const X=x+s*.917
                      rod(X,2.38,-1.008,X,4.346,-1.008,.012,brass,5)
                      rod(X,2.263,-1.008,X,2.474,-1.008,.142,light,8)
                      rod(X,2.462,-1.008,X,2.566,-1.008,.077,brass,6)
                   }
                }
             }else surface(x,1.899,.042,opening,3.871,glass)
             const u=x-W*.5+.04
             box(u,2.592,.087,.401,5.23,.448,stone)
             for(let y of [.294,3.196,4.656])box(u,y,.156,.506,.165,.495,plaster)
             // A fan of gilded radial glazing bars below each arch.
             windowFillet(x,opening,3.136,frame)
             for(let a=0,n=near?12:6;a<n;a++){
                const t=a*PI/n,T=(a+1)*PI/n
                const U=x+opening*.5*cos(t),V=3.112+sin(t)*1.04
                rod(U,V,.19,x+opening*.5*cos(T),3.112+sin(T)*1.04,.19,.058,frame,5)
                if(near&&a%2===1)rod(x,3.138,.174,U,V,.174,.021,gold,5)
             }
             if(near)k.night?.panel(x,2.089,.193,opening-.19,2.581,0xffbb6e)
          }
          box(W*.5+w*.5-.129,2.446,.119,.313,5.316,.455,stone)
          for(let s of signs){
             // The menu faces glass with a warm reading light and a deep
             // wood frame. Matte black stand-offs clear the window sill.
             const u=2.584*s
             box(u,1.763,.264,.728,1.154,.179,brass)
             sign(u,1.779,.372,.634,1.064,256,390,128,122)
             Hbar(u,2.361,.382,.768,.114,.293,frame)
             if(near)Hbar(u,2.291,.471,.584,.034,.046,light)
          }
          // Fabric canopy, lower opal lamps and unlit scalloped valance.
          const span=9.574
          box(0,4.172,1.988,span,.304,3.728,pine)
          box(0,4.524,3.816,span,1.053,.173,0x4b1716)
          sign(0,4.535,3.921,8.904,.97,0,320,336,70)
          for(let s of signs){
             box(s*(span*.5-.083),4.512,1.981,.154,.993,3.724,0x4b1716)
             group(s*(span*.5+.012),4.561,2.017,s*PI*.5,()=>{
                sign(0,0,.012,3.411,.778,0,320,336,70)
                Hbar(0,-.491,.019,3.601,.061,.07,brass)
             })
             rod(s*3.626,4.981,3.57,s*3.626,6.714,.053,.024,steel,6)
             if(s<0)continue
             const a=7.053
             box(a,4.491,.236,4.534,.536,.53,pine)
             box(a,4.24,.796,4.552,.213,1.051,pine,0,.347)
             Hbar(a,4.148,1.306,4.523,.208,.112,pine)
             if(near)for(let n=-4;n<=4;n++)box(a+n*.489,4.261,.774,.035,.219,1.052,0x386047,0,.347)
          }
          for(let h of [4.021,4.993])Hbar(0,h,3.901,span+.089,.06,.083,brass)
          if(near){
             for(let n=-4;n<=4;n++)for(let d of [.69,1.955,3.252]){
                const x=n*1.052
                rod(x,3.927,d,x,4.054,d,.137,brass,7)
                rod(x,3.913,d,x,3.956,d,.104,light,7)
             }
             k.night?.panel(0,4.537,3.931,8.866,.878,0xffae5f)
          }
          carmineSign(-5.063)
       })
    }
    function carmineSign(x){
       const w=2.164,h=11.237,center=11.762,d=2.19
       group(x,center,d,0,()=>{
           box(0,0,0,.432,h,w,dark)
           for(let H of [-4.316,0,4.303])box(0,H,-1.571,.196,.136,1.46,iron)
           for(let s of signs)group(.218*s,0,0,s*PI/2,()=>{
              box(0,0,.012,w+.037,h,.092,frame)
              for(let j=0;j<8;j++)sign(0,4.631-j*1.127,.078,1.856,1.127,j*48,256,48,64)
              sign(0,-4.642,.079,1.853,1.386,384,256,128,64)
              for(let t of signs){
                 Vbar(t*1.013,0,.088,.134,h+.037,.16,brass)
                 Hbar(0,t*5.529,.138,1.935,.148,.162,brass)
                 if(near)for(let j=0;j<8;j++)sign(t*1.016,(j-3.5)*1.331,.188,.122,1.318,384,474,17,38)
              }
              if(near)k.night?.panel(0,.06,.151,w-.145,h-.326,0xffc77f)
           })
           if(near)for(let t of signs)for(let j=0;j<35;j++){
              surface(.144*t,(j-17)*.311,w*.5+.024,.064,.064,light)
           }
       })
    }
    function officeGallery(){
       // The west podium collects loading and fire service. The old
       // theatre bay beside it reads as a tall glazed event entrance.
       const w=23.888,W=w/5,center=3.421
       group(center,0,0,0,()=>{
          box(0,4.881,-.238,w,.996,.747,iron)
          box(0,.055,-1.373,w,.139,3.047,0x918974)
          box(0,4.266,-1.224,w,.213,3.011,iron)
          for(let s of signs)box(s*(w*.5-.12),2.327,-1.194,.264,4.733,3.111,stone)
          for(let j=-2;j<=2;j++){
             const x=W*j,d=j>=-1&&j<=0
             box(x-W*.5+.093,2.317,.117,.428,4.862,.311,stone)
             if(near){
                lobbyGlass(x,2.189,-2.75,W,4.347,j===2?4:5,j+2,5)
                surface(x,2.154,.091,W-.344,4.051,m.retail.pane)
                for(let s of signs){
                   const u=x+1.811*s
                   box(u,2.121,.116,.087,4.038,.203,alum)
                   box(u,3.148,-1.365,.249,.667,.224,brass)
                   box(u,3.104,-1.371,.263,.503,.232,light)
                   rod(u,3.44,-1.37,u,4.264,-1.37,.014,iron,5)
                   if(d)continue
                   const t=x+s*.967
                   box(t,1.882,-1.206,1.369,2.482,.329,dark)
                   if(j===2)plaque(t,1.89,-1.024,1.253,.263,s>0?'paramount':'rock')
                   else letter(surface,m)(t,1.915,-1.021,1.215,2.241,(j<0?(s>0?1:0):(s>0?3:2))*256,224,256,384)
                   box(t,.519,-1.277,.178,.856,.142,steel)
                   box(t,.147,-1.226,.722,.058,.468,iron)
                }
                if(d)entrance(x,3.28,false)
             }else surface(x,2.051,.029,W,4.086,glass)
             Hbar(x,3.226,.162,W,.119,.209,iron)
             Hbar(x,.263,.149,W,.211,.177,steel)
          }
          if(near){
             const x=2*W
             box(x,2.312,-1.224,.681,3.795,.581,plaster)
             surface(x,2.14,-.919,.522,.634,m.retail.pane)
             plaque(x,1.891,-.891,.453,.102,'doors')
             for(let s of signs){
                const u=x+s*1.047
                box(u,.728,-.941,1.504,1.194,.717,iron)
                box(u,1.352,-.93,1.56,.105,.833,sienna)
                box(u,1.521,-.919,.287,.382,.061,steel)
             }
          }
          group(-W*.5,4.318,0,0,()=>{
             const span=10.061
             box(0,-.388,1.634,span,.265,3.409,frame)
             box(0,.019,3.218,span,.932,.341,0x291f1b)
             art(0,.074,3.405,7.468,.792,35)
             for(let s of signs){
                group(span*.5*s,.02,1.597,s*PI*.5,()=>{
                   box(0,0,0,3.314,.949,.128,0x291f1b)
                   plaque(0,0,.079,3.139,.599,'paramount')
                   for(let t of signs)Hbar(0,t*.445,.053,3.424,.05,.138,brass)
                })
                Hbar(0,.497*s,3.379,span+.109,.067,.145,brass)
                Hbar(0,.409*s,3.423,span+.024,.034,.076,light)
                rod(s*4.474,.353,3.069,s*4.474,2.74,.159,.038,steel,6)
                if(near&&s===1)for(let n=0;n<3;n++)Hbar(0,-.53,.672+1.122*n,span-.281,.072,.123,light)
             }
          })
       })
    }
 }
 function paramountRoof(){
   // Former auditorium wing at rear. Office mass begins its setbacks above floor 18.
   rearTower()
   if(!far){
     serviceWell(k,-18.82,10.62,42.7,3,3,near)
     serviceWell(k,-8.126,-14.7,42.7,2,3,near)
     rooftopRun(k,-27.449,-.62,1.04,42.7,near)
     rooftopRun(k,-26.747,-1.11,-25.127,42.7,near)
     for(const s of signs)box(-13.51,43.17,s*30.161,28.24,.982,.274,stone)
     for(let i=0;i<5;i++)box(-22.109+3.676*i,43.06,23.384,2.608,.814,4.743,0x717a81)
   }
   box(-27.86,-.01+23.43,25.03,6.75,47.1,10.75,brick)
   box(-27.59,17.34,-24.22,7.16,34.93,12.52,brick)
 }
 function paramountTower(){
   tower(15.46,0,31.85,61.04,21.81,67.18,13,7,2.549)
   const levels=[[16,29.92,54,74.1],[14.82,27.54,47.59,81.17],[13.75,25.36,40.22,88.21],[13.1,23.31,33.27,95.28],[12.5,20.71,26.01,102.38],[12.2,16.42,19.14,109.11]]
   let bottom=67.18
   for(let [x,w,d,y] of levels){
     tower(x,0,w,d,bottom-.03,y,2,2,2.61)
     if(!far){
       box(x,y,0,w+.46,.46,d+.46,stone)
       for(let s of signs)for(let t of signs){
         box(x+s*(w/2-.57),y+.37,t*(d/2-.59),.79,1.94,.83,brick)
         box(x+s*(w/2-.57),y+1.38,t*(d/2-.59),.58,.27,.58,stone)
       }
     }
     bottom=y
   }
 }
 function clockAndGlobe(){
   // Smaller clock faces toward the side streets, larger ones to the avenues.
   box(12.24,114.21,0,11.27,10.59,11.46,brick)
   box(12.24,119.52,0,11.76,.76,11.97,stone)
   box(12.24,121.18,0,7.64,2.63,7.75,brick)
   rod(12.24,122.39,0,12.24,123.22,0,3.01,iron,12)
   k.sphere(12.24,125.79,0,2.78,2.78,2.78,light)
   if(!far){
     for(let i=0;i<4;i++)group(12.24,0,0,PI*i*.5,()=>{
       let r=i%2?3.79:3.11
       rod(0,114.29,5.68,0,114.29,5.94,r+.31,iron,28)
       rod(0,114.29,5.945,0,114.29,6.04,r,stone,28)
       for(let j=0;j<12;j++){
         const t=j*PI/6,X=sin(t)*(r-.42),Y=114.29+cos(t)*(r-.42)
         rod(X,Y,6.023,X,Y,6.16,.339,iron,10)
         if(near)for(let p=0;p<5;p++)k.plane(X+.126*sin(TAU*p/5),Y+.126*cos(TAU*p/5),6.18,.092,.285,light,0,0,-TAU*p/5)
       }
       rod(-r*.5,115.41,6.29,0,114.29,6.29,.135,iron)
       rod(0,114.29,6.29,r*.49,116.54,6.29,.117,iron)
     })
     if(near)for(let j=0;j<10;j++)group(12.24,0,0,j*PI*.2,()=>{
       for(let h=0;h<10;h++){
         let a=h*PI/10,b=a+PI*.1
         rod(0,125.79+2.79*cos(a),2.79*sin(a),0,125.79+2.79*cos(b),2.79*sin(b),.036,steel,5)
       }
     })
   }
 }
 function sideStores(){
   if(live)box(15.36,18.542,0,29.08,6.606,57.16,brick)
   else box(15.36,10.88,0,29.08,21.93,57.16,brick)
   for(let s of signs)group(15.5,0,30.52*s,s===1?0:PI,()=>{
     if(far)box(0,10.8,-.7,31.65,22.1,1.3,stone)
     else{
       if(!live||s!==1)retail(31.64,s===1?['paramount','bubba']:['cane','carmine'])
       // Stop the glazing and its projecting ribs at the 1.27 m returns.
       // The corner starts at local X = 31.42 - .73 - 1.27 / 2 = 30.055.
       if(live&&s===1){
         group(-7.91,0,0,0,()=>theatreReturn(15.811,10.744))
         group(7.277,0,0,0,()=>theatreReturn(14.551,5.52))
         box(7.91,5.63,.14,15.82,.43,.49,stone)
       }else{
         group(-s*.6325,0,0,0,()=>theatreReturn(30.375,5.52))
         box(0,5.63,.14,31.69,.43,.49,stone)
       }
     }
   })
 }
 function avenueStores(){
   group(31.42,0,0,PI/2,()=>{
     const w=61.04,u=-18.13
     if(far){box(0,10.82,-.9,w,22.19,1.79,stone)}
     // Pair of vertically mounted cabinets over the 44th St flagships.
     // The north return clears the corner transom and the service door.
     for(let [X,ad] of [[22.887,57],[27.968,58]]){
       display(X,11.731,.968,4.687,11.712,ad,1,.097)
       if(!far){
         box(X,11.671,.344,4.429,11.439,.473,steel)
         if(near)for(const t of signs){
           Vbar(X+t*2.364,11.719,1.036,.047,11.961,.057,red)
           Hbar(X,11.731+t*5.868,1.061,4.696,.054,.044,light)
         }
       }
     }
     group(30.81,0,-1.905,PI/2,()=>display(0,11.746,.579,4.639,11.669,57,3))
     if(far)return
     // Keep the lobby clear below the theatre proscenium.
     if(live){
       group(17.792,0,0,0,()=>retail(25.453,[['bubba',1.117],['cane',1.391]]))
     }else{
       group(-27.55,0,0,0,()=>retail(5.94,['bubba']))
       group(9.408,0,0,0,()=>retail(42.224,[['taco',.88],'pickle',['cane',1.4]]))
     }
     // Turn the Broadway limestone around both corners. The end faces
     // previously shared 21 m² of each side street's glazed elevation.
     if(live){
       for(let [a,b]of [[-w*.5-.1,u-6.409],[u+6.409,w*.5+.1]])
         box((a+b)*.5,13.74,-.73,b-a,16.64,1.27,stone)
       box(u,15.896,-.73,12.819,12.328,1.27,stone)
     }else box(0,13.74,-.73,w+.2,16.64,1.27,stone)
     for(let i=0;i<12;i++){
       const x=w*((i+.5)/12-.5)
       if(live&&abs(x-u)<7)continue
       if(abs(x-u)>5.5){
         surface(x,11.62,.005,3.83,11.83,glass)
         if(near&&x<20){
           for(let q=0;q<3;q++){
             const h=7.15+q*4.086
             lobbyGlass(x,h,.029,3.78,2.893,52+8*((i*3+q*7)%4),i,12)
             surface(x,h,.044,3.77,2.875,m.retail.pane)
             Hbar(x,h-1.395,.204,3.985,.151,.28,stone)
             if(q!==1)for(let d of signs)Vbar(x+d*1.857,h,.061,.101,2.93,.193,iron)
           }
         }
         for(let j=0;j<2;j++){
           const y=9.29+j*4
           flush(x,y,.068,3.85,1.17,.157,iron)
           relief(0,x,y,.173,3.813,1.133)
           if(near)for(let s of signs)Vbar(x+s*1.011,y,.181,.058,1.071,.033,iron)
         }
         for(let dx of [-.64,.64])Vbar(x+dx,11.69,.053,.082,11.81,.174,iron)
       }
       for(let j=0;j<2;j++){
          const u=x-1.17+j*2.35
          surface(u,19.94,.04,1.61,2.47,glass)
          if(near)box(u,19.947,.113,1.634,.073,.092,iron)
       }
       if(i>0){
          box(x-2.543,19.936,.067,1.081,2.421,.271,stone)
          relief(1,x-2.543,19.936,.212,1.026,2.389)
       }
       if(near){
         for(let j=0;j<18;j++)flush(x-2.53,6.15+.64*j,.088,1.18,.611,.306,stone)
         for(let s of signs){
           Vbar(x+s*2.065,11.688,.254,.102,11.68,.164,stone)
           Vbar(x+s*1.936,11.675,.131,.076,11.89,.199,brass)
         }
         flush(x-2.524,17.31,.297,1.26,.193,.267,stone)
         flush(x-2.524,17.578,.319,1.423,.252,.332,stone)
       }
     }
     for(let h of [5.45,17.91,18.41,21.73])Hbar(0,h,.21,w,.381,.71,stone)
     for(let h=0;h<3;h++)Hbar(0,21.9+.16*h,.21,w,.122,.91-h*.12,stone)
     // The embellished five-storey proscenium and stepped theatre canopy.
     if(!live)group(u,0,.41,0,()=>{
       box(0,11.13,0,12.91,22.19,.45,stone)
       surface(0,6.82,.284,9.72,13.6,glass)
       rod(0,13.36,.27,0,13.36,.41,4.85,glass,36)
       for(let j=-4;j<=4;j++)box(j,9.81,.464,.109,15.31,.126,iron)
       for(let y of [3.22,7.96,12.16,15.15])box(0,y,.49,9.52,.142,.17,iron)
       // The stone voussoirs fan out radially. Rectangular blocks
       // intersect at the inner rim and open large gaps at the outer rim.
       const wedge=new k.T.BoxGeometry(1,1.08,.58),P=wedge.attributes.position
       const pose=new k.T.Matrix4(),slope=Math.tan(PI/54)
       for(let i=0;i<P.count;i++)P.setX(i,P.getX(i)*(2*(5.39+P.getY(i))*slope-.014))
       wedge.computeVertexNormals()
       for(let i=0;i<27;i++){
         const t=(i+.5)*PI/27
         const a=t-PI*.5
         pose.makeRotationZ(-a).setPosition(sin(a)*5.39,cos(a)*5.39+13.36,.436)
         k.add(wedge,i%2?stone:0xc6aca0,pose,.63,1.08,.58)
         if(near){
           rod(sin(a)*5.39,cos(a)*5.39+13.36,.71,sin(a)*5.39,cos(a)*5.39+13.36,.84,.247,brass,8)
           rod(sin(a)*5.39,cos(a)*5.39+13.36,.82,sin(a)*5.39,cos(a)*5.39+13.36,.89,.18,stone,8)
         }
       }
       for(let s of signs)box(s*5.46,6.71,.42,1.02,13.44,.76,stone)
       art(0,20.62,.571,10.82,1.83,35)
       art(0,14.16,.601,4.66,1.03,36)
       for(let j=-3;j<=3;j++){
         box(j*1.27,1.83,.616,1.19,3.63,.16,brass)
         if(near){
           lobbyGlass(j*1.27,2.01,.742,1.03,2.89,17,j+3,7)
           surface(j*1.27,2.01,.767,1.03,2.89,m.retail.pane)
           box(j*1.27+.358,1.29,.879,.041,.684,.071,gold)
           box(j*1.27,3.166,.797,1.109,.067,.071,brass)
           box(j*1.27,.581,.804,1.167,.063,.065,gold)
           box(j*1.27,.127,.79,1.177,.191,.075,iron)
           if(j%2){
             box(j*1.27,1.852,.784,.717,.237,.035,dark)
             plaque(j*1.27,1.853,.809,.684,.161,j===1?'rock':'cafe')
           }else{
             surface(j*1.27,1.585,.805,.146,.054,gold)
             for(let h=0;h<3;h++)surface(j*1.27,1.477+h*.024,.804,.131-h*.016,.011,gold)
           }
         }else box(j*1.27,2.01,.723,1.03,2.89,.073,glass)
         box(j*1.27,1.29,.794,.918,.058,.065,gold)
       }
       box(0,4.4,1.81,13.23,.81,4.66,iron)
       box(0,5.83,3.79,11.05,2.77,1.02,0x511320)
       art(0,5.63,4.37,10.42,1.73,38,3)
       box(0,7.6,3.53,7.17,1.9,1.33,iron)
       art(0,7.64,4.24,6.56,1.33,37)
       for(let s of signs){
         box(s*5.81,5.89,2.54,1.56,3.05,3.07,iron)
         group(s*6.68,0,2.29,s*PI/2,()=>art(0,5.91,.037,3.32,2.12,15,4))
         rod(s*5.94,5.69,4.09,s*5.94,5.69,4.24,.678,gold,16)
         rod(s*5.94,5.69,4.25,s*5.94,5.69,4.28,.536,red,16)
         rod(0,9.29,4.19,s*5.64,7.16,4.19,.068,gold,6)
         if(near){
           for(let j=s<0?1:0;j<33;j++)box(s*j*.16,9.29-j*.061,4.27,.089,.094,.058,light)
           for(let j=0;j<66;j++)surface(-5.26+j*.162,5.67+s*1.055,4.387,.082,.091,light)
         }
       }
       if(near){
         for(let j=0;j<7;j++)box(0,3.971,.41+j*.535,12.69,.048,.082,light)
         for(let s of signs){
           const x=s*5.49
           box(x,2.047,.883,.979,2.649,.174,iron)
           box(x,2.047,.984,.844,2.514,.055,0x432318)
           for(let t of signs)box(x+t*.469,2.047,.997,.033,2.599,.071,gold)
           // Marquee flanks hold small brass and lacquer instrument reliefs.
           rod(x,1.408,1.017,x,1.408,1.089,.288,0xa24225,16)
           rod(x,1.773,1.018,x,1.773,1.089,.207,0xa24225,16)
           rod(x,1.617,1.09,x,1.617,1.112,.097,iron,12)
           box(x,2.319,1.106,.096,1.129,.056,brass)
           box(x,2.959,1.108,.153,.281,.072,gold)
           for(let t of [-1,0,1])box(x+t*.025,2.114,1.155,.009,1.512,.013,light)
           for(let h of [1.392,1.969,2.18,2.355,2.493,2.627,2.733])box(x,h,1.148,h<1.6?.193:.104,.018,.022,alum)
           box(x,3.268,1.086,.824,.063,.178,light)
         }
       }
     })
     // Suspended blade at 43rd Street.
     if(!live)group(-29.6,0,1.25,-PI/4,()=>{
       box(0,11.93,0,2.47,11.75,.78,dark)
       art(0,12.26,.41,2.28,10.54,58,3)
       for(let s of signs)box(1.2*s,12.02,.43,.075,11.61,.09,red)
     })
   })
 }
 k.phases(paramountRoof,paramountTower,courses,clockAndGlobe,sideStores,avenueStores,
   ()=>sideWing(true),()=>sideWing(false),
   function doors(){
     if(live)live.build(k,b,q)
     if(shops)k.phases(...shops)
   })
}
// Brushed metal. A cross-section of reflected sky, glass signs and dark
// stone remains visible on the street side even in full façade shade.
// Cylindrical elements use physical rings and caps, no billboard normals.
function squareSteel(k,m){
  if(m.avenueSteel)return m.avenueSteel
  const metal=new k.T.MeshStandardMaterial({color:0x9ba2a6,roughness:.296,metalness:.37})
  metal.customProgramCacheKey=()=>'times-street-metal-2'
  metal.onBeforeCompile=s=>{
    k.night?.emission(s)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 rAv=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 pAv=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix)*length(vViewPosition);
      float wAv=clamp(fwidth(rAv.y),.003,.3);
      float aAv=rAv.x+.632*rAv.z;
      float xAv=2.24*aAv;
      float skyAv=smoothstep(.08-wAv,.59+wAv,rAv.y);
      vec3 veilAv=mix(vec3(.10,.11,.124),vec3(.54,.695,.88),skyAv);
      veilAv=mix(veilAv,vec3(.178,.191,.193)+vec3(.05)*sin(9.*aAv),1.-smoothstep(-.41-wAv,-.08+wAv,rAv.y));
      float barAv=(.5+.5*cos(xAv*9.))*(1.-smoothstep(.17,.92,fwidth(xAv)));
      float seamAv=1.-smoothstep(.01,.29+wAv,abs(fract(xAv+.137)-.5));
      float signAv=smoothstep(-.17-wAv,.12+wAv,rAv.y)*(1.-smoothstep(.47,.65+wAv,rAv.y));
      // High-frequency brushing is band limited at distance. Lower
      // panels catch road grime, broken through by vertical scuffs.
      vec2 qAv=vec2(pAv.x+.677*pAv.z,pAv.y-15.72);
      vec2 fAv=fwidth(qAv);
      vec3 sAv=fract(floor(qAv.xyx*vec3(79.,51.,21.))*vec3(.1291,.433,.117));
      sAv+=dot(sAv,sAv.zyx+17.133);
      float fleckAv=fract((sAv.x+sAv.y)*sAv.z);
      float wetAv=.5+.5*sin(qAv.x*21.81+1.8*sin(qAv.y*5.731));
      float dirtAv=.86+.13*wetAv-.285*(1.-smoothstep(.06,.44,qAv.y));
      float pockAv=(fleckAv-.52)*(1.-smoothstep(.008,.087,fAv.x+fAv.y));
      float brushAv=.935+.046*cos(pAv.y*914.)*(1.-smoothstep(.002,.016,fAv.y));
      brushAv*=dirtAv+.25*pockAv;
      float glossAv=.28+.72*(1.-smoothstep(.9,1.,abs(rAv.y)))*(.556+.444*wetAv);
      vec3 skyLightAv=veilAv*(.69+.31*barAv+.235*seamAv);
      #ifdef CITY_INTERIOR
        skyLightAv=nxOutside(skyLightAv);
      #endif
      vec3 lampAv=(vec3(.53,.47,.459)+vec3(.44,.22,.41)*cos(floor(xAv-.36)*3.271+vec3(.27,1.13,2.42)));
      vec3 reflectionAv=skyLightAv+lampAv*signAv*(.126+.225*barAv+.4*seamAv);
      float baseAv=.56+.44*smoothstep(15.724,15.942,pAv.y);
      outgoingLight=(outgoingLight*(.484+.084*dirtAv)+reflectionAv*brushAv*(.191+.232*glossAv))*baseAv;
      outgoingLight=mix(outgoingLight,vec3(.066,.048,.037),.097*(1.-smoothstep(.1,.53,qAv.y)));
      #include <opaque_fragment>`)
  }
  return m.avenueSteel=metal
}
// The west sidewalk belongs to the city tile. Integrate contact under the
// wheels and mounting collars separately from the plaza's baked occlusion.
function underCanopy(k,m,row,cart){
 if(!m.underCanopy){
   const tex=k.tex(96,96,(c,w,h)=>{
     const g=c.createRadialGradient(48,48,4,48,48,47.5)
     g.addColorStop(0,'#000007f2');g.addColorStop(.27,'#000000c1')
     g.addColorStop(.5,'#05020c57');g.addColorStop(.73,'#0b090916');g.addColorStop(1,'#0a090b00')
     c.fillStyle=g;c.fillRect(0,0,w,h)
   },true)
   const material=new k.T.MeshBasicMaterial({map:tex,transparent:true,opacity:.81,depthWrite:false,polygonOffset:true,
     polygonOffsetUnits:-1,polygonOffsetFactor:-1})
   material.userData.noShadow=true
   m.underCanopy=material
 }
 const cast=(x,z,w,h)=>k.plane(x,.014,z,w,h,m.underCanopy,0,-PI*.5)
 for(const [x,z] of row)cast(x,z,1.094,1.094)
 if(cart)k.group(cart[0],0,cart[1],cart[2],()=>{
   cast(0,0,5.109,2.147)
   for(let s of signs){
     cast(-.977,s*.578,.829,.541)
     cast(1.02,s*.414,.502,.435)
   }
 })
}
function castPosts(k,m,row,y,near){
 const T=k.T,metal=squareSteel(k,m),eco=k.eco,step=new T.Matrix4()
 const profile=near&&!eco?[[.171,-.033],[.172,.026],[.157,.047],[.141,.053],[.135,.086],[.135,.897],[.127,.912],[.127,.947],[.135,.961],[.135,1.02],[.126,1.034],[.108,1.038],[0,1.039]]:
    [[.161,-.023],[.159,.031],[.134,.062],[.134,1.013],[.119,1.035],[0,1.039]]
 const lathe=new T.LatheGeometry(profile.map(([r,v])=>new T.Vector2(r,v)),near&&!eco?14:8)
 for(const [x,z] of row){
    k.add(lathe,metal,step.makeTranslation(x,y,z))
    if(near&&!eco){
      k.rod(x,y+.914,z,x,y+.945,z,.129,0x3f4346,14)
      k.rod(x,y+.055,z,x,y+.066,z,.143,0x3b434b,13)
      for(let side of signs){
        k.box(x+.004,y+.521,z+side*.136,.044,.109,.005,0x393836)
        k.box(x+.004,y+.547,z+side*.14,.029,.034,.005,0x9ca1a4)
      }
    }
 }
}
// An octagonal pushcart umbrella. The bowed cloth and dropped valance
// meet at the ribs. The underside is a real fabric surface seen on foot.
// Shared steel tubs. Each of the three botanical palettes has its own
// silhouette and deterministic mix of blades, trailers and flower heads.
// The UVs on the curved return carry vertical water and oxidation streaks.
function gardenProfile(k,seed){
 const {T}=k,r=k.rng(551741+seed),leaves=[],colors=[],faces=[],v=new T.Color()
 const vertex=(x,y,z,tone,L)=>{
   leaves.push(x,y,z);v.setHex(tone).multiplyScalar(L);colors.push(v.r,v.g,v.b)
 }
 const accent=[[0xd64b21,0xf78d31,0xd84227],[0xb3477c,0xe583b1,0xf8ccb6],[0xecba33,0xf7de7d,0xf59837]][seed]
 const olive=[[0x789435,0x4b7029,0x4c8534],[0x4c7136,0x5e7a27,0x91ac44],[0x618748,0x456031,0x8a983a]][seed]
 const turf=k.eco?35:57
 for(let i=0;i<turf;i++){
    const a=i*2.399963,u=sin(a),d=cos(a),rad=.076+r()*.444
    const h=.129+(1-rad)*[.904,.549,.82][seed]+r()*.311,w=.008+r()*.018
    const shade=i%7===0?0xbabe6c:olive[i%3]
    const start=leaves.length/3
    for(const [q,t,off,lum] of [[rad*.27,0,0,.235],[rad*.667,h*.584,-w,.77],[rad*.689,h*.563,w,.634],[rad*1.386,h*(1.18-rad*.837),0,1.167]]){
      vertex(u*q+d*off,t,d*q-u*off,shade,lum)
    }
    faces.push(start,start+1,start+2,start+1,start+3,start+2)
    if(i%7===3){
      const x=u*rad*1.386,z=d*rad*1.386,H=h*(1.18-.837*rad),I=leaves.length/3
      for(const [off,dy,L] of [[-.023,-.021,.75],[0,.144,1.24],[.019,.01,.91],[0,.043,1.122]]){
        vertex(x+d*off,H+dy,z-u*off+(dy===.043?.032:0),seed===1?0xc98d96:0xc1a769,L)
      }
      faces.push(I,I+1,I+2,I,I+1,I+3,I+3,I+1,I+2)
    }
 }
 // Individual pendulous leaves, folded along their centre vein.
 const trail=k.eco?14:23
 for(let n=0;n<trail;n++){
    const a=TAU*n/trail+.147*cos(n*2.71),u=sin(a),d=cos(a)
    const len=.074+.307*r(),q=.585+.085*r(),w=.036+.048*r()
    const tone=n%8?olive[n%3]:0x9bac31
    let f=leaves.length/3
    vertex(u*.371,.037,d*.371,tone,.191)
    vertex(u*.543,.112+.16*r(),d*.543,tone,.883)
    vertex(u*q+d*w,.124,d*q-u*w,tone,.631)
    vertex(u*q-d*w,.173,d*q+u*w,tone,.834)
    vertex(u*(q+.031),.059,d*(q+.031),tone,.612)
    vertex(u*(q+.069)+d*w*.48,.019-len*.37,d*(q+.069)-u*w*.48,tone,.803)
    vertex(u*(q+.073)-d*w*.54,.037-len*.41,d*(q+.073)+u*w*.54,tone,.577)
    vertex(u*(q+.058),.048-len,d*(q+.058),tone,.817)
    faces.push(f,f+1,f+2,f,f+3,f+1,f+1,f+4,f+2,f+1,f+3,f+4,f+2,f+4,f+5,
       f+4,f+3,f+6,f+4,f+6,f+5,f+5,f+6,f+7)
    for(let t of signs){
       const l=leaves.length/3,b=.32+r()*.207,g=.086+r()*.184,tip=b+.074+.177*r(),o=.064+r()*.055
       const tone=olive[(n+(t>0?2:1))%3]
       vertex(u*.19,.061,d*.19,tone,.264)
       vertex(u*b+d*o*t,g-.016,d*b-u*o*t,tone,.661)
       vertex(u*b-d*o*t*.327,g,d*b+u*o*t*.327,tone,.935)
       vertex(u*tip+d*o*t*.694,g*(1.2-.68*r()),d*tip-u*o*t*.694,tone,1.047)
       faces.push(l,l+1,l+2,l+1,l+3,l+2)
    }
 }
 for(let n=0,N=k.eco?11:19;n<N;n++){
    const a=TAU*n/N+.2*r(),u=sin(a),d=cos(a),q=.284+.35*r(),x=q*u,z=q*d
    const H=[.159,.268,.27][seed]+(.603-q)*.49+.281*r(),s0=leaves.length/3
    vertex(x*.659,.024,z*.659,0x354e27,.331)
    vertex(x+d*.014,H,z-u*.014,0x72a141,.977)
    vertex(x-d*.014,H,z+u*.014,0x587635,.818);faces.push(s0,s0+1,s0+2)
    const g=.059+.053*r(),t=accent[n%3],petals=k.eco?4:5
    for(let j=0;j<petals;j++){
       const b=j*TAU/petals+a,h=H+.009*r(),s=leaves.length/3
       vertex(x,h-.017,z,t,.512)
       vertex(x+g*sin(b-.59),h+.021,z+g*cos(b-.59),t,.962)
       vertex(x+g*1.137*sin(b),h+.044+.032*r(),z+g*1.137*cos(b),t,1.184)
       vertex(x+g*sin(b+.62),h+.033,z+g*cos(b+.62),t,.823)
       faces.push(s,s+1,s+2,s,s+2,s+3)
    }
    const I=leaves.length/3
    vertex(x+.025,H+.013,z,0xe39923,.91);vertex(x-.02,H+.018,z+.019,0xffd069,1.11)
    vertex(x,H+.066,z-.025,0xe6ae29,.89);vertex(x-.023,H+.027,z-.02,0xec9f1d,.83)
    faces.push(I,I+1,I+2,I,I+2,I+3,I+1,I+3,I+2)
 }
 const shrubs=new T.BufferGeometry()
 shrubs.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
 shrubs.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shrubs.setIndex(faces);shrubs.computeVertexNormals()
 return shrubs
}
function garden(k,pots,y,near,seed=0){
 const {T,rod:R,group:G,box:B}=k,pose=new T.Matrix4()
 const beds=k.shared.flowerBedsSquare??={mix:[]}
 if(near&&!beds.rust){
    const tex=k.tex(256,128,c=>{
      const r=k.rng(3362),w=256,h=128,g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#503427');g.addColorStop(.24,'#895137');g.addColorStop(.76,'#7f4d37');g.addColorStop(1,'#442f23')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<432;i++){
        c.fillStyle=i%3?'#24160b18':'#f2b18b19'
        c.fillRect(w*r(),h*r()*.32,.5+r()*3,h*r())
      }
      for(let i=0;i<1042;i++){
        c.fillStyle=i%3?'#2a1c1232':'#ffb62731';c.fillRect(w*r(),h*r(),r()*1.61,r()*1.61)
      }
    },true)
    beds.rust=new T.MeshStandardMaterial({map:tex,roughness:.812,metalness:.105})
    beds.plants=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.938})
    beds.tub=new T.CylinderGeometry(.632,.434,.703,12,1,true)
 }
 const run=phase=>{
   if(near&&!beds.mix[phase])beds.mix[phase]=gardenProfile(k,phase)
   for(let n=phase;n<pots.length;n+=3){
      const [x,z]=pots[n],i=n+seed
      G(x,y,z,i*1.71,()=>{
        if(!near){
          B(0,.378,0,.91,.705,.91,0x754634)
          B(0,.926,0,.884,.484,.887,0x40532c)
          return
        }
        k.add(beds.tub,beds.rust,pose.makeTranslation(0,.364,0))
        R(0,.665,0,0,.729,0,.644,i%2?0x905845:0x714130,12)
        R(0,.72,0,0,.744,0,.596,0x38291e,12)
        R(0,.004,0,0,.09,0,.459,0x442920,12)
        if(!k.eco)for(let j=0;j<4;j++){
          const a=j*TAU/4
          G(0,0,0,a,()=>B(0,.399,.557,.013,.582,.018,0x542f20,0,.273))
        }
        const s=.979+.088*sin(i*2.76),h=.951+.237*sin(i*3.42)
        k.add(beds.mix[phase],beds.plants,pose.makeScale(s,h,s).setPosition(0,.739,0))
      })
   }
 }
 k.phases(...[0,1,2].map(n=>function flowerSpecies(){run(n)}))
}
function canopyCloth(k,r,red){
 const {T}=k,pts=[],cols=[],idx=[],color=new T.Color(),n=k.eco?2:4
 const point=(x,y,z,col,gain)=>{
    pts.push(x,y,z);color.setHex(col).multiplyScalar(gain);cols.push(color.r,color.g,color.b)
 }
 const yellow=red===2?0xdf1633:red?0xf5e8d7:0xfdb41b,blue=red===2?0xc90925:red?0xa51a28:0x07539b
 for(let j=0;j<8;j++){
   const A=j*PI/4,B=A+PI/4,paint=j%2?blue:yellow
   for(let b=0;b<=n;b++){
     const t=b/n,q=sin(t*PI),u=r*((1-t)*sin(A)+t*sin(B)),v=r*((1-t)*cos(A)+t*cos(B))
     let i=pts.length/3
     point(.004*u,.47,.004*v,paint,.83)
     point(.421*u,.365+.013*q,.421*v,paint,1.05)
     point(.736*u,.188+.021*q,.736*v,paint,.91+q*.05)
     point(u,-.014+.027*q,v,paint,.98-q*.048)
     point(u,-.021+.027*q,v,paint,.737)
     point(u*1.003,-.146-.073*q,v*1.003,paint,.958-q*.076)
     point(u*1.004,-.165-.073*q,v*1.004,0xf7e8c2,.79)
     if(b)for(let p=0;p<6;p++)idx.push(i-7+p,i+p,i+1+p,i-7+p,i+1+p,i-6+p)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals()
 return g
}
function vendorShade(k,m,x,y,z,a,r,red){
 const {T}=k
 const key=(red===2?'parasols':red?'redcart':'hotdogs')+r
 const cloth=m.canvasCloth??=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.91})
 const g=m[key]??=canopyCloth(k,r,red)
 k.group(x,y,z,a,()=>{
   k.add(g,cloth,new T.Matrix4())
   k.rod(0,red===2?-1.637:-.296,0,0,.507,0,.024,0xd9d5c7,8)
   k.rod(0,.46,0,0,.546,0,.046,0xc2c1b6,7)
   if(!k.eco)for(let j=0;j<8;j++){
      const u=r*sin(j*PI/4),v=r*cos(j*PI/4)
      k.rod(0,-.077,0,.532*u,.266,.532*v,.009,alum,4)
      k.rod(.532*u,.266,.532*v,u,-.022,v,.011,0xd2cec4,4)
      k.rod(u,-.031,v,u,.002,v,.023,0x787770,5)
   }
 })
}
// Kiosk lane, between two of the existing outdoor dining nodes. The
// movable steel cart was modeled in its own frame. The operating side
// stays inside the original display strip, away from the pedestrian path.
function snackCart(k,m,surface,near,red=false){
 const {box:B,rod:R,group:G}=k,ink=0x1b1d21,steel=squareSteel(k,m),rim=0xb5bdc3,light=m.light
 const posters=near&&m.prom?m.cartSigns??=new k.T.MeshStandardMaterial({
   map:m.prom.map,roughness:.514,metalness:.049,color:0xe1ddd6,
   emissiveMap:m.prom.map,emissive:0x302d2b
 }):null
 const poster=letter(surface,{prom:posters})
 // The vendor works in a recessed bay, with no extra obstacle beyond
 // the existing cart. Match the platform and reach defined in operator.
 B(0,.647,.211,2.637,.924,.664,steel)
 B(0,1.123,.237,2.784,.081,.722,steel)
 B(0,.191,.213,2.598,.095,.657,ink)
 B(0,.018,-.359,.837,.05,.494,0x393b40)
 for(let s of signs){
    B(s*.871,.639,-.313,.889,.895,.468,steel)
    B(s*.916,1.118,-.356,.944,.091,.483,steel)
    B(s*.869,.187,-.317,.826,.097,.434,ink)
    B(s*.426,.621,-.313,.039,.918,.447,0x494a49)
    B(s*.45,1.109,-.391,.051,.074,.448,0x747775)
 }
 B(-.839,1.64,-.255,.813,.923,.375,0x424e56)
 B(-.431,1.64,-.216,.059,.893,.448,0x687578)
 B(.488,1.543,-.265,.109,.819,.511,steel)
 for(let s of signs){
   B(1.28*s,1.546,-.239,.057,.823,.627,steel)
   B(1.339*s,.652,0,.064,.805,.949,0xd5d6d2)
 }
 B(0,2.072,-.138,2.736,.129,.904,rim)
 B(0,2.033,.237,2.711,.264,.18,0x20364d)
 B(.947,1.592,-.049,.589,.866,.773,0x2b414d)
 // West side uses twin folding canopies like the Seventh Avenue food
 // carts. On the yellow cloth print the badge onto each sloping panel.
 function clothPrints(x,y,z,a,r){
    if(red||!near||!posters)return
    G(x,y,z,a,()=>{
       const shape=new k.T.PlaneGeometry(1,1)
       const pts=shape.attributes.position,uv=shape.attributes.uv
       for(let j=0;j<4;j++){
          const b=Math.PI*j/2+Math.PI/8
          const u=Math.sin(b),v=Math.cos(b)
          for(let n=0;n<4;n++){
             const t=n<2?.528:.805,rad=t*r,W=(n<2?.129:.211)*(n%2?1:-1)
             const H=n<2?.306:.123
             pts.setXYZ(n,rad*u+W*v,H,rad*v-W*u)
             uv.setXY(n,(256+(n%2?244:12))/1024,1-(672+(n<2?10:185))/2048)
          }
          shape.computeVertexNormals()
          k.add(shape,posters,new k.T.Matrix4())
       }
    })
 }
 if(red)vendorShade(k,m,-.164,2.379,-.156,.616,1.405,true)
 else for(let s of signs){
    const x=s*.936,y=s<0?2.417:2.343,z=s<0?-.163:.081,a=s<0?.154:.283
    vendorShade(k,m,x,y,z,a,.936,false)
    clothPrints(x,y,z,a,.936)
    if(!near)continue
    // A pair of steel eyelets holds each sleeve outside the top rail.
    G(x+.214*s,0,.633,-s*.297,()=>{
       B(0,1.931,.061,.284,.477,.022,0xe8d2b4)
       B(0,1.935,.079,.273,.465,.011,0x813d28)
       for(let i=0;i<2;i++)poster(0,2.047-.222*i,.091,.252,.211,256+256*((i+(s<0?0:2))%3),672,256,224)
       for(let d of signs)R(d*.102,2.13,.077,d*.076,y-.08,.035,.006,0x343638,4)
    })
 }
 if(!near)return
 // Split rims with separate tires, crossed steel spokes and wheel
 // nuts. The near axle and tire project beyond the service panels.
 const T=k.T,M=new T.Matrix4()
 const tire=m.tire??=new T.TorusGeometry(.251,.041,k.eco?5:7,k.eco?15:23)
 const wheel=m.rim??=new T.TorusGeometry(.21,.014,5,k.eco?15:21)
 const stripe=m.rubber??=new T.TorusGeometry(.25,.005,4,24)
 for(const s of signs){
   const x=-.959,y=.292,z=s*.648
   k.add(tire,0x181b20,M.makeTranslation(x,y,z))
   k.add(wheel,steel,M.makeTranslation(x,y,z))
   if(!k.eco)k.add(stripe,0x383c3f,M.makeTranslation(x,y,z+s*.04))
   R(x,y,s*.472,x,y,s*.689,.046,0x242831,11)
   R(x,y,s*.618,x,y,s*.672,.073,rim,11)
   R(x,y,s*.672,x,y,s*.698,.05,steel,8)
   R(x,y,s*.696,x,y,s*.714,.023,0x3e3c3a,6)
   for(let j=0,N=k.eco?9:15;j<N;j++){
      const a=j*TAU/N,b=a+(j%2?-.611:.618)
      R(x+.056*cos(b),y+.056*sin(b),z+s*(j%2?.022:-.029),
        x+.208*cos(a),y+.208*sin(a),z,.0062,j%3?rim:steel,4)
      if(!k.eco&&j%3===1)R(x+.057*cos(a),y+.057*sin(a),z+s*.019,x+.057*cos(a),y+.057*sin(a),z+s*.034,.008,0x222125,5)
   }
   R(1.021,.129,s*.415,1.021,.129,s*.537,.129,ink,12)
   R(1.021,.129,s*.534,1.021,.129,s*.557,.084,steel,11)
   B(1.048,.219,s*.56,.086,.216,.027,rim,0,0,-.271)
   R(1.021,.129,s*.536,1.021,.129,s*.583,.034,0x34322f,7)
   G(s*1.376,.693,0,s*PI/2,()=>{
     B(0,0,.015,.933,.692,.032,0x484849)
     poster(0,0,.04,.814,.57,(s>0)!==red?256:512,672,256,224)
     for(let v of signs){
       B(v*.469,0,.021,.016,.739,.073,rim)
       B(0,v*.307,.054,.879,.039,.038,steel)
       if(!k.eco)for(let t of signs)R(.443*v,.24*t,.039,.443*v,.24*t,.069,.016,steel,5)
     }
   })
   G(0,0,s*.552,s>0?0:PI,()=>{
     for(let p of signs)B(p*1.271,.642,0,.038,.839,.041,rim)
     if(s>0){
       B(0,.332,.027,2.52,.043,.062,rim)
       B(0,.968,.022,2.52,.043,.062,rim)
       B(0,.647,.012,2.511,.594,.044,0x444948)
       poster(.274,.677,.04,.934,.414,red?512:0,896,red?256:512,128)
       poster(1.002,.677,.039,.434,.497,red?256:768,672,256,224)
       poster(-.32,.684,.046,.195,.239,768,896,256,128)
       for(let p of [-.494,-.183,.754])B(p,.649,.041,.019,.59,.068,steel)
       for(let p=0;p<8;p++)B(-.881,.716+p*.029,.055,.663,.014,.051,rim,0,.211)
       B(-.874,.65,.043,.652,.062,.069,ink)
       for(let n=0;n<8;n++)B(-.477+n*.216,.406,.048,.129,.021,.039,n%3?rim:steel)
     }else for(let p of signs){
       B(.819*p,.625,.022,.731,.619,.024,0x525659)
       B(.819*p,.638,.052,.697,.555,.037,rim)
       for(let n=0;n<5;n++)B(.844*p,.751-.052*n,.086,.556,.028,.059,steel,0,.266)
       B(.649*p,.854,.108,.222,.041,.048,ink)
       for(let n=0;n<3;n++)B(1.141*p,.454+n*.145,.093,.052,.077,.049,steel)
     }
   })
 }
 // The approach along the curb sees the ends first. Shallow framed
 // wing menus, a side shelf of bottled sodas and laminated price strips
 // reflect the colors of the canopy onto the brushed steel.
 for(let s of signs){
   G(s*1.308,0,-.066,s*PI*.5,()=>{
     B(0,1.579,0,.933,.876,.111,ink)
     const gold=red?0x942124:0x15295b
     B(0,1.965,.059,1.046,.137,.088,gold)
     B(0,1.186,.059,1.009,.053,.107,rim)
     for(let v of signs)B(v*.469,1.551,.047,.041,.718,.104,steel)
     poster(0,1.961,.108,.962,.105,red?512:0,608,512,64)
     if(s<0){
       poster(-.171,1.562,.059,.529,.656,0,672,256,224)
       poster(.25,1.715,.067,.316,.361,768,672,256,224)
       poster(.25,1.364,.069,.31,.19,768,896,256,128)
     }else{
       poster(0,1.539,.063,.881,.682,red?256:512,672,256,224)
     }
     B(0,1.218,.104,.946,.028,.118,steel)
     if(!k.eco&&s===1){
       const hues=[0x4f3e2d,0x75afbb,0x853123,0x61a55d]
       for(let n=0;n<7;n++){
         const x=.122*(n-3),flavor=n%4
         R(x,1.23,.135,x,1.413,.135,.048,hues[flavor],6)
         R(x,1.277,.135,x,1.362,.135,.049,[0xcd3628,0xd8e0e3,0xb3afb7,0xe2c842][flavor],6)
         R(x,1.406,.135,x,1.453,.135,.023,0x76959a,5)
         R(x,1.448,.135,x,1.475,.135,.029,0xd6e7ea,5)
       }
       B(0,1.305,.192,.989,.028,.026,steel)
     }
   })
 }
 // Wire loops hold real bent pretzels. The end faces carry the price
 // list so the service opening reads as stocked instead of papered over.
 const amber=0xb2591b,pale=0xe4a04b
 const curves=[
   [-.089,-.041],[-.037,-.012],[.02,.076],[.084,.081],[.104,.019],[.069,-.052],
   [0,-.067],[-.063,-.061],[-.104,.004],[-.088,.064],[-.038,.071],[.019,.013],[.081,-.05]
 ]
 const pastry=m.pretzel??=new T.TubeGeometry(new T.CatmullRomCurve3(curves.map(([x,y],i)=>new T.Vector3(x,y,i*.0045))),k.eco?15:27,.018,k.eco?4:5,false)
 B(-.843,1.59,-.036,.762,.771,.051,0x292f3a)
 for(const h of [1.421,1.707]){
   R(-1.191,h+.116,.088,-.44,h+.116,.088,.012,rim,5)
   for(let j=0;j<3;j++){
     const x=-1.066+j*.243
     R(x,h+.112,.091,x,h+.038,.154,.006,rim,4)
     k.add(pastry,(j+Math.floor(h*4))%2?amber:pale,M.makeRotationZ(.133*(j-1)).setPosition(x,h,.13))
     if(!k.eco)for(let n=1;n<12;n+=3){
       const [dx,dy]=curves[n]
       B(x+dx,h+dy,.149+.0045*n,.011,.009,.009,0xffefc5)
     }
   }
 }
 for(let s of signs){
   B(-.825+s*.377,1.58,.159,.024,.752,.057,steel)
   B(-.82,1.592+s*.354,.161,.752,.039,.064,steel)
 }
 B(-.841,1.923,.184,.697,.061,.033,0x143f5b)
 B(-.841,1.887,.172,.635,.019,.088,light)
 B(-.843,1.332,.209,.636,.041,.032,0xc29257)
 B(0,1.957,-.214,.834,.093,.421,steel)
 B(.017,1.907,-.148,.762,.042,.098,light)
 poster(0,2.041,.336,2.667,.207,red?512:0,608,512,64)
 poster(.929,1.593,.35,.521,.779,768,672,256,224)
 poster(.489,1.784,.017,.213,.167,768,896,256,128)
 B(.489,1.789,-.004,.234,.199,.032,0x24446a)
 for(let s of signs){
   B(1.267*s,1.568,.251,.054,.849,.064,rim)
   B(1.412*s,1.081,.016,.067,.063,1.155,rim)
   B(.936+s*.291,1.605,.382,.029,.883,.044,steel)
   B(.936,1.605+s*.43,.382,.615,.029,.044,steel)
 }
 // Hot pans inset under a glass sneeze guard. Counter clutter is
 // grouped by function rather than distributed along the whole ledge.
 for(let j=0;j<3;j++){
    const x=-1.028+j*.375
    B(x,1.181,.233,.357,.041,.459,ink)
    B(x,1.206,.228,.326,.025,.427,rim)
    if(j===1){
      for(let h=0;h<2;h++){
        const z=.131+h*.162
        for(let side of signs)R(x-.124,1.267,z+side*.044,x+.109,1.272,z+side*.044,.04,pale,7)
        R(x-.154,1.291,z,x+.138,1.295,z,.033,0xcd4b21,7)
        for(let n=0;n<6;n++){
           const X=x-.117+n*.037
           R(X,1.326,z+.016*(n%2?1:-1),X+.036,1.327,z+.016*(n%2?-1:1),.007,0xffd542,4)
        }
      }
    }else if(j===2){
      B(x,1.228,.256,.138,.021,.035,ink)
      B(x,1.255,.256,.083,.045,.029,steel)
    }else for(let p=0;p<4;p++){
      const z=.097+p*.085
      R(x-.115,1.251,z,x+.124,1.25,z,.031,p%2?0xa93a1f:0xbf4a28,7)
      if(!k.eco)for(let n=0;n<3;n++)R(x-.064+n*.066,1.279,z-.021,x-.041+n*.066,1.279,z+.017,.0041,0x682c1b,4)
    }
 }
 for(let p=0;p<3;p++){
    const x=.184+p*.147,col=[0xa52113,0xe8ad17,0xece8d0][p]
    R(x,1.168,.33,x,1.361,.33,.054,col,7)
    R(x,1.354,.33,x,1.39,.33,.046,rim,6)
    R(x,1.384,.33,x,1.439,.33,.014,0xf2f2df,6)
 }
 if(!k.eco){
   // Bottled drinks on the outward-facing well. The center stays open
   // at service height so the operator can hand out an order.
   const bottle=m.pop??=new T.LatheGeometry([[0,0],[.042,.009],[.045,.037],[.041,.057],[.044,.131],[.042,.168],[.028,.184],[.017,.197],[.017,.218],[.001,.226]].map(([x,y])=>new T.Vector2(x,y)),6)
   for(let j=0;j<12;j++){
      const x=j<7?-1.105+j*.105:.554+(j-7)*.103
      const i=(j+(red?3:0))%5
      k.add(bottle,[0x4e1d17,0x4e6234,0x6596a5,0x354120,0x392423][i],M.makeTranslation(x,1.169,.562))
      R(x,1.226,.562,x,1.307,.562,.046,[0xb42920,0x197760,0xc0dce3,0x3e8526,0x17427c][i],7)
      R(x,1.379,.562,x,1.406,.562,.02,i%2?0xd92f23:0xf5f1e2,6)
      surface(x,1.266,.609,.049,.016,0xece8d1)
   }
   for(let [x,l]of [[-.818,.819],[.785,.613]]){
      B(x,1.213,.621,l,.018,.021,steel)
      for(let p of signs)R(x+p*(l*.5-.011),1.142,.601,x+p*(l*.5-.011),1.224,.615,.011,steel,5)
   }
   // A triangular stack above the grill, like the curbside night stands.
   for(let h=0;h<4;h++)for(let j=0;j<4-h;j++){
     const u=-1.149+j*.066+h*.033,Y=1.313+h*.052
     R(u,Y,.189,u,Y+.004,.39,.032,h%2?0xd98763:0xc97145,6)
   }
   R(-1.203,1.564,.281,-.91,1.564,.281,.012,steel,6)
   B(-.804,1.826,.245,.698,.046,.233,0x203447)
   B(-.804,1.797,.251,.624,.021,.113,light)
   // Wire rack on the short end, stacked paper boats, crimped strips.
   for(let p=0;p<6;p++)B(-.051,1.207+p*.032,.358,.222,.028,.198,p%3?0xf7e4bc:0xde5741,.04*p)
   for(let p=0;p<6;p++)B(-1.208+p*.132,1.45,-.497,.055,.446,.071,steel)
   for(let dx of [-1.19,-.439,.52])B(dx,1.283,.513,.023,.282,.032,steel)
   B(-.376,1.439,.512,1.944,.027,.034,steel)
   surface(-.376,1.281,.497,1.899,.234,m.retail.pane)
   B(.962,1.613,.405,.533,.036,.076,steel)
   for(let p=0;p<3;p++){
      const col=[0x714631,0x28588b,0x9a3630][p]
      for(let j=0;j<2;j++){
         const x=.769+p*.16,y=1.193+j*.437
         R(x,y,.442,x,y+.171,.441,.05,col,7)
         R(x,y+.035,.442,x,y+.107,.441,.052,p===0?0xc82929:0xd7dbd7,6)
         R(x,y+.165,.441,x,y+.202,.441,.039,rim,5)
      }
   }
 }
}
// In the setback above 44th, the curb bends east and the two marked
// walking lanes converge. Keep the gap at the crossing and the path
// between the LinkNYC terminals and storefronts open on both sides.
function operator([x,z,yaw],y=0){
 return {x:x-.373*sin(yaw),z:z-.373*cos(yaw),y:y+.043,yaw,counter:1.12,reach:.364}
}
const sidewalkCart=[54.917,19.607,-PI/2-.069]
const astorPosts=[[53.768,9.136],[53.797,10.806],[53.847,14.428],[53.927,15.587],[54.718,17.491],[55.665,23.331],
  [53.501,-2.566],[53.492,-4.241],[53.477,-5.916],[53.437,-9.411]]
function plazaWall([x,z,a,w,d]){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+.5*(u*w*cos(a)+v*d*sin(a)),z+.5*(v*d*cos(a)-u*w*sin(a))])
}
function astor(k,b,lod){
 const q=kit(k,b,lod),live=q.near&&window.MinskoffHouse
 const {box,rod,group,near,far,m,glass,light,white,red,surface,art,display,wrapped,retail,rack,around,roof,form,tower,curtain,plaque,lobbyGlass}=q
 if(!far)k.phases(function astorSidewalk(){
   castPosts(k,m,astorPosts,0,near)
   underCanopy(k,m,astorPosts,sidewalkCart)
   group(sidewalkCart[0],0,sidewalkCart[1],sidewalkCart[2],()=>snackCart(k,m,surface,near))
 })
 const east=[[39.12,30.38],[39.99,22.63],[46.84,24.49],[46.72,-24.93],[39.86,-22.57],[38.78,-30.38]]
 const base=[[-33.4,24.21],[-5.02,24.21],[-5.02,30.38],...east,[-3.34,-30.38],[-3.34,-23.17],[-33.4,-23.17]]
 // Recessed Broadway showroom in front of the high office slab, with two LED fins.
 if(live){
   roof(base,22.23,steel)
 }else form(base,5.46,22.23,dark)
 if(!live)around(base,(w,i)=>{
   if(far){surface(0,2.705,0,w,5.51,glass);return}
   if(i===5)return
   if(w<8){
     // Faceted return at the two theatre approaches. Keep this behind
     // the narrow LED fins and continue the ground-level display case.
     surface(0,2.695,0,w,5.53,steel)
     if(w>5){
       curtain(w-.082,5.636,21.798,4,4,1,.067)
       lobbyGlass(0,2.191,.026,w-.255,4.093,i===3||i===7?4:5)
       if(near){
         surface(0,2.169,.077,w-.236,4.114,m.retail.pane)
         for(let j=-2;j<=2;j++)box((w-.148)*j/4,2.19,.106,.091,4.256,.182,alum)
       }
       box(0,4.889,.062,w-.015,1.285,.286,steel)
       plaque(0,4.879,.224,w*.859,.61,i<5?'palladium':'minsk')
       for(let s of signs)box(0,4.86+s*.65,.193,w,.065,.13,alum)
     }
   }
   else if(i===2||i===8)retail(w,i===8?['junior','minsk','astor']:['astor','palladium','gift'])
   else surface(0,2.655,0,w,5.61,glass)
   if(w>14&&i!==5)curtain(w,6.08,21.63,ceil(w/3.5),3,1,.076)
 })
 tower(-22.31,0,39,22.39,live?22.176:-.12,37.86,9,1,2.34)
 tower(-18.27,0,32.81,45.82,22.19,38.51,4,1)
 tower(8.6,0,44.17,46.21,22.21,209.89,48,1,2.72)
 if(!far){
   serviceWell(k,37.456,-11.49,22.23,2,3,near)
   serviceWell(k,37.819,12.55,22.23,2,2,near)
   rooftopRun(k,32.049,45.82,1.04,22.23,near)
   serviceWell(k,-24.19,11.66,38.51,3,4,near)
   for(let j=0;j<4;j++)box(43.84,22.547,-16.571+j*9.72,1.221,.683,5.843,steel)
 }
 for(let side of signs){
   box(9.26,116.29,22.98*side,44.99,187.73,.73,0x3b3939)
   group(9.27,0,23.38*side,side===1?0:PI,()=>curtain(44.02,22.36,210.05,18,48,1))
   box(8.28,117.93,side*23.69,9.71,190.4,2.93,0x343337)
   box(8.28,117.93,side*25.21,8.49,190.38,.34,0x242326)
   if(!far)for(let j=-4;j<=4;j++)box(8.28+j,117.92,side*25.43,.094,190.61,.16,steel)
   for(let x of [-13.36,30.62])box(x,118.02,22.91*side,1.63,191.19,2.18,0x292932)
   box(29.87,207.87,side*18.52,2.07,11.51,10.21,alum)
 }
 box(8.43,208.73,0,42.31,8.68,43.84,0x332f30)
 box(30.57,209.13,0,.73,8.39,42.53,0x4c4746)
 if(!far)for(let i=0;i<23;i++)box(30.95,208.85,-20.32+i*1.84,.18,7.91,.167,steel)
 group(46.79,0,-.15,PI/2,()=>{
   if(!far){
     retail(49.29,[['skechers',17.17],['stage',14.95],['tissot',8.06],['gift',9.11]])
     if(!live)surface(0,13.45,.12,49.38,15.72,glass)
     for(let i=-11;i<=11;i++)box(i*2.135,13.36,.261,.13,15.36,.264,alum)
     for(let y of [5.67,10.98,16.28,21.37])box(0,y,.31,49.38,.4,.59,alum)
     box(0,6.58,.91,49.57,1.62,1.42,dark)
     art(0,6.67,1.66,48.76,1.426,30,2)
     box(0,5.48,1.18,14.6,1.24,2.62,dark)
     if(!near)art(0,5.51,2.59,12.93,.938,39)
     if(near)for(let j=0;j<24;j++)box(-6.91+j*.59,4.829,1.46,.124,.088,1.96,white)
   }
   for(let side of signs){
     // SNA 1515 Broadway. 38 ft 6 in x 48 ft, 7 ft 10 in theater returns.
     display(side*18.619,14.939,1.485,11.735,14.63,side>0?59:60,4)
     group(side*24.645,0,.268,side*PI*.5,()=>{
       box(0,14.94,-.28,2.499,14.824,.535,dark)
       art(0,14.939,.006,2.388,14.63,61,0)
     })
     if(!far){
       box(side*18.624,14.932,.692,11.707,14.619,.721,steel)
       box(side*24.589,14.94,1.449,.173,14.867,.178,alum)
       if(near){
         for(let h of [7.478,22.382])box(side*18.61,h,1.017,12.24,.093,1.834,dark)
         box(side*12.71,14.894,1.636,.069,14.678,.048,white)
       }
     }
   }
   display(0,18.68,.996,24.947,4.79,35,3)
   if(!far){
     box(0,18.58,.498,24.806,4.926,.621,steel)
     if(near){
       if(!live)surface(0,11.729,.443,24.94,8.143,(m.retail||=windowsAtlas(k)).pane)
       box(0,live?14.65:11.334,.827,14.044,2.48,.49,0x171f2b)
       plaque(0,live?14.65:11.322,1.095,12.72,1.897,'news')
       for(let j=-7;j<=7;j++)box(j*1.683,11.72,.486,.059,8.205,.284,steel)
       for(let h of [9.09,12.63,15.786])box(0,h,.536,24.91,.088,.31,alum)
     }
   }
   if(near)for(let i=0;i<6;i++)box(-12.26+i*4.92,22.11,.81,.27,.41,1.12,steel)
 })
 if(live)live.build(k,b,q)
}
function studio(k,b,lod){
 const {T,box,rod,group,near,far,m,glass,smoke,light,white,surface,art,display,plaque,lobbyGlass,retail,rack,edge,around,roof,form,tower,curtain}=kit(k,b,lod)
 const base=[[-10.09,30.64],[24.11,30.56],[24.09,6.29],[15.54,6.29],[15.46,-30.64],[-24.02,-30.49],[-16.86,12.45],[-10.09,12.45]]
 // The building turns the corner of 43rd at an offset from its Broadway wall.
 form(base,5.48,25.51,0x23262a)
 around(base,(w,i)=>{
   if(!far&&i===5)retail(w,[['studioB',3.3],'cake'])
   else if(!far&&w>12)retail(w,i===0?['stars','studio','newyork']:i===4?['fish','studio','studioB']:i===7?['stars']:['service'])
   else surface(0,2.6825,0,w,5.595,glass)
   if(i!==5)curtain(w,5.6,25.37,ceil(w/2.39),5,1,.046)
 })
 tower(-.11,-7.55,30.81,44.66,25.42,122.44,26,6,1.69)
 tower(6.21,17.16,32.16,26.55,25.44,122.55,26,6,1.68)
 box(2.15,123.97,-1.1,25.59,3.13,31.71,steel)
 box(6.72,124.09,19.41,23.88,2.68,8.53,dark)
 if(!far){
    function bronzeSkin(w,n){
       const h=122.283-25.641,u=w/n
       // Black vents in the mechanical crown behind a continuous screen
       // of bronze uprights, with a narrow highlight along each T cap.
       for(let i=0;i<n;i++){
          const x=(i+.5-n*.5)*u
          if((i&3)<2){
             box(x,120.562,.153,u-.104,3.425,.137,0x151922)
             if(near&&!k.eco)for(let j=0;j<6;j++)box(x,119.172+j*.534,.219,u-.163,.064,.099,steel)
          }
          if(near||i%3===0){
             box(x-u*.5,25.641+h*.5,.188,.084,h,.159,0x19191c)
             if(near&&!k.eco)box(x-u*.5-.031,25.641+h*.5,.279,.024,h-.091,.029,0x938579)
          }
       }
       for(const i of signs)box(i*(w*.5-.159),73.932,.117,.308,96.595,.267,0x202226)
    }
    k.phases(function studioBronze(){
       group(-15.515,0,-7.55,-PI*.5,()=>bronzeSkin(44.66,26))
       group(-.11,0,-29.88,PI,()=>bronzeSkin(30.81,18))
       group(-9.87,0,17.16,-PI*.5,()=>bronzeSkin(26.55,16))
       group(6.21,0,30.435,0,()=>bronzeSkin(32.16,19))
    })
   serviceWell(k,5.13,6.56,125.535,3,2,near)
   rooftopRun(k,-6.336,13.66,-5.733,125.535,near)
   for(let s of signs)box(3.36,123.104,24.953*s,22.548,1.397,.33,steel)
 }
 // 44th and Broadway. The Supersign is not a cylinder. Six aluminium
 // ribbons follow a shared S bend on each side of a flat programme panel.
 // Continuous UVs keep lettering registered across the stepped returns.
 edge(base[5],base[6],w=>{
   const west=-w*.5
   const mesh=(pos,uv,idx,material)=>{
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx);g.computeVertexNormals();k.add(g,material)
   }
   const led=[],ledUv=[],ledIx=[],caseP=[],caseUv=[],caseIx=[]
   const sweep=(u,offset=0)=>{
     const a=Math.min(0,(u-.2)*PI*2.5),nx=sin(a),nz=cos(a)
     const x=west+3.87+nx*5.12+Math.max(0,u-.2)*42.48
     const tail=Math.max(0,(u-.846)/.154)
     const ripple=u>.2&&u<.44?sin((u-.2)*PI/.24):0
     const z=-2.22+nz*5.12+.73*ripple*ripple-1.85*tail*tail
     return [x+nx*offset,z+nz*offset,.365*ripple]
   }
   function ribbon(start,end,n,y,h,id,mode,v=0,V=1,offset=0){
     const rear=id===null,idx=rear?caseIx:ledIx,uv=rear?caseUv:ledUv,pos=rear?caseP:led
     for(let j=0;j<=n;j++){
       const t=start+(end-start)*j/n,[x,z,bend]=sweep(t,offset)
       const X=(id||0)+.04+.92*t,Y=(mode||0)+.04
       const i=pos.length/3
       pos.push(x,y+bend,z,x,y+bend+h,z)
       uv.push(X,Y+.92*v,X,Y+.92*V)
       if(j<n)idx.push(i,i+2,i+3,i,i+3,i+1)
     }
   }
   function lid(start,end,n,y,depth,reverse=false){
     for(let j=0;j<=n;j++){
       const t=start+(end-start)*j/n,[x,z,bend]=sweep(t,-.016),[u,v]=sweep(t,depth)
       const i=caseP.length/3,H=y+bend
       caseP.push(x,H,z,u,H,v);caseUv.push(t,0,t,1)
       if(j<n)reverse?caseIx.push(i,i+3,i+2,i,i+1,i+3):caseIx.push(i,i+2,i+3,i,i+3,i+1)
     }
   }
   const arc=near?15:far?4:8,bow=near?14:far?3:7,end=near?8:far?3:5
   const parts=[[0,.2,arc],[.2,.44,bow],[.44,.846,1],[.846,1,end]]
   for(let [a,b,n] of parts){
     ribbon(a,b,n,11.16,10.771,null,0,0,1,-.082)
     ribbon(a,b,n,11.271,1.093,28,2)
     lid(a,b,n,11.17,-3.268,true);lid(a,b,n,21.931,-3.392)
     if(a!==.44){
       const rows=far?1:6
       for(let j=0;j<rows;j++)ribbon(a,b,n,12.51+j*9.382/rows,9.382/rows-.092,9,3,j/rows,(j+1)/rows)
     }
     if(!far){
       ribbon(a,b,n,5.591,2.558,null,0,0,1,-.217)
       ribbon(a,b,n,5.672,1.139,26,2,0,1,-.152)
       ribbon(a,b,n,6.923,1.126,42,2,0,1,-.152)
       lid(a,b,n,5.587,-3.26,true);lid(a,b,n,8.162,-3.21)
     }
   }
   mesh(caseP,caseUv,caseIx,dark);mesh(led,ledUv,ledIx,m.sign)
   const panel=sweep(.643)
   display(panel[0],17.185,2.994,16.921,9.028,19,4,.124)
   // The returns at 44th and the open head of the control room read
   // from below. The window line is inset from each scrolling zipper.
   if(!far){
     const frame=[0,.036,.072,.108,.144,.18,.2,.25,.302,.35,.404,.44,.49,.54,.59,.64,.69,.74,.79,.846,.894,.938,.971,1]
     for(let j=1;j<frame.length;j++){
       const p=sweep(frame[j-1],-.494),q=sweep(frame[j],-.494),r=(p[2]+q[2])*.5
       edge(p,q,d=>{
         lobbyGlass(0,9.68+r,.011,d+.019,3.228,5,(j-1)%6,6)
         box(-d*.5,9.682+r,.103,.114,3.223,.173,steel)
         box(0,10.742+r,.106,d+.051,.061,.109,alum)
         if(near)box(0,8.319+r,.147,d+.059,.154,.331,steel)
       })
     }
     // Close the curved canopy's service ends and suspend its truss.
     box(west+.41,13.784,-2.345,3.35,16.212,.252,dark)
     box(west+37.81,13.79,.368,.179,16.187,1.37,steel)
     box(west+19.54,21.608,-.764,36.56,.608,2.083,steel)
     for(let j=0;j<15;j++){
       const X=west+1.476+j*2.469
       box(X,23.497,.294,.142,3.627,.596,steel)
       if(near){
         for(let i=0;i<4;i++)box(X+1.14,22.454+i*.749,.118,2.198,.45,.304,(i+j)%5===1?0x556371:0x252f39)
         box(X,11.087,1.746,.219,.073,.573,light)
       }
     }
     for(let Y of [22.115,25.18])box(west+18.886,Y,.527,37.6,.159,.371,alum)
   }
   // The upper billboard slopes out toward Broadway instead of clipping
   // into the tower glazing. The top of the black 1500 blade tucks under it.
   edge([west+.295,-4.674],[west+26.716,.772],width=>{
     if(!far){
       rack(width-.44,25.434,40.946,-1.018)
       box(0,29.278,-.751,width+.125,.183,2.174,0x292724)
       box(0,29.413,.343,width+.197,.164,.166,steel)
       if(near)for(let j=0;j<29;j++)box((j-14)*(width-.389)/28,29.316,-.117,.061,.231,.977,0x15181b)
       for(let j=0;j<6;j++){
         const x=(j-2.5)*4.892
         rod(x,25.519,-2.617,x,33.77,-.433,.125,alum,6)
         box(x,29.141,.097,.648,.344,1.056,steel)
         if(near)box(x,29.302,.51,.515,.057,.24,white)
       }
     }
     display(0,35.263,0,width,11.585,22,1)
   })
   group(west+4.153,0,2.429,-1.074,()=>{
     box(0,25.473,-.446,2.077,7.112,.811,0x0d1219)
     if(!far){
       for(let j=0;j<4;j++)plaque(0,28.028-1.703*j,.016,1.751,1.689,'blade',j)
       for(let s of signs)box(s*1.018,25.482,.002,.071,7.032,.139,steel)
       for(let Y of [22.223,25.432,28.613])rod(0,Y,-.617,-3.729,Y,-2.677,.109,steel,6)
     }
   })
   display(w*.5-2.78,13.03,1.47,5.36,11.88,69,1)
 })
 edge(base[7],base[0],w=>{
   display(0,13.03,.83,w-.66,11.89,8,1)
   if(!far){
     art(0,6.43,.19,w-.28,1.12,28,2)
     rack(w-2,25.44,37.56,-.83)
     display(0,30.78,-.36,w-1.66,10.86,67,1)
     for(let i=0;i<4;i++)box(0,20.381+i*1.449,.258,w-.76,1.154,.522,steel)
   }
 })
 edge(base[4],base[5],w=>{
   display(6.39,14.22,1.01,18.66,9.75,66,1)
   if(!far){
     art(6.39,7.28,.329,18.67,1.46,42)
     // Close the bright edge along the 44th St service passage.
     for(let j=0;j<8;j++){
       const x=-18.239+j*2.023
       box(x,13.916,.194,.117,15.899,.393,alum)
       if(near)box(x,20.255,.341,1.516,.135,.442,steel)
     }
     box(8.522,22.828,.129,21.357,5.022,.258,steel)
     for(let j=0;j<7;j++)box(8.528,20.734+j*.672,.274,21.169,.283,.24,0x51545b)
   }
 })
}
function bowtie(k,b,lod){
 const {Vbar,Hbar,flush,box,group,near,far,m,glass,smoke,light,white,red,surface,art,display,wrapped,retail,rack,edge,around,roof,form}=kit(k,b,lod)
 const base=[[-22.29,30.31],[27.36,30.31],[27.36,.15],[38.12,.15],[38.12,-30.24],[-35.86,-30.24],[-38.15,-27.25],[-30.39,20.51]]
 form(base,5.37,18.69,0x28292c)
 if(!far){
   serviceWell(k,8.07,15.83,18.69,5,3,near)
   serviceWell(k,-13.25,-8.66,18.69,3,4,near)
   serviceWell(k,2.238,-13.82,18.69,3,2,near)
   rooftopRun(k,-27.792,25.418,4.319,18.69,near)
   rooftopRun(k,-31.61,32.955,-24.76,18.69,near)
   for(let i=0;i<6;i++){
     const z=-22.42+7.343*i,x=-33.96+1.19*i
     box(x+2.9,19.622,z,4.735,1.911,2.279,steel)
     box(x+2.9,20.671,z,4.798,.234,2.368,alum)
     k.rod(x+2.4,20.813,z,x-1.659,33.793,z,.112,steel,6)
     if(near)for(let t=-2;t<=2;t++)box(x+3.131+t*.747,19.574,z+1.165,.056,1.597,.109,dark)
   }
 }
 around(base,(w,i)=>{
   const show=i===6,blue=i===7||i===0
   if(!far&&w>8)retail(w,show?['mac',['navy',1.8],['gap',1.43]]:i===7?['gap']:i===0?[['gap',1.59],'rise','service']:i===4?['service','reade','donut','mac']:['service'],1)
   else surface(0,2.64,0,w,5.46,glass)
   if(blue){
     const wid=i===0?29.02:w,u=i===0?(wid-w)*.5:0
     if(!far){
       box(u,11.96,.173,wid,13.49,.69,0x033daa)
       for(let j=0,n=round(wid/.73);j<n;j++)Vbar(u+wid*((j+.5)/n-.5),11.95,.566,.041,13.33,.077,0x2472c7)
       for(let y of [5.44,9.85,14.21,18.47])Hbar(u,y,.604,wid,.146,.225,white)
     }
     display(u,12.07,.966,Math.min(13.66,w*.78),5.69,46,3)
     if(i===0&&!far){
       const X=wid*.5+.17
       surface(X,11.852,.067,w-wid-.379,12.674,m[1],0,1,0,.375)
       for(let j=0;j<7;j++)Vbar(X+(j-3)*3.256,11.845,.147,.141,12.91,.228,alum)
       for(let j=0;j<4;j++)Hbar(X,5.68+4.18*j,.255,19.81,.189,.338,steel)
     }
   }
   if(show){
     if(!far){
       surface(0,11.71,.021,w,12.76,glass)
       for(let j=-10;j<=10;j++)Vbar(j*2.26,12,.21,.075,13.33,.39,alum)
       for(let y of [5.41,10.04,14.49,18.35])Hbar(0,y,.295,w,.148,.21,white)
       box(1.51,11.14,.57,17.81,4.79,.64,dark)
       art(1.51,11.14,.94,16.46,3.7,47)
       for(let x of [-18.27,19.47])display(x,11.69,.97,6.5,12.19,x<0?62:5,x<0?1:4)
       rack(w-.43,18.7,36.49,-1.17)
     }
     display(11.84,27.56,.421,23.79,17.68,14,1)
     display(-12.23,27.56,.421,23.79,17.68,17,4)
     if(near)for(let j=0;j<15;j++){
       box(-22.64+3.28*j,18.54,1.26,.14,.17,2.28,steel)
       box(-22.64+3.28*j,18.69,2.33,.62,.37,.46,white)
     }
   }else if(i===7){
     if(!far)rack(w-.48,18.7,36.54,-1.02)
     display(0,27.57,.455,w-.12,17.65,71,1)
   }else if(i===0){
     if(!far)rack(23.86,18.7,36.44,-1.11)
     display(-11.17,27.57,.448,26.89,17.64,10,1)
   }else if(i===4){
     display(w*.5-15.02,18.69,.667,29.76,24.12,15,4)
   }else if(!far&&w>12)surface(0,11.59,.058,w,11.81,m[1],0,w/18,0,.37)
 })
}
// Two supporting perimeter towers at 42nd Street. Their corner displays face the central plaza.
function three(k,b,lod){
 if(window.ThreeCorner)return window.ThreeCorner.build(k,b,lod,kit(k,b,lod))
 const {box,rod,group,near,far,glass,light,white,red,surface,art,display,wrapped,retail,rack,edge,around,roof,form,tower,curtain,lobbyGlass,m}=kit(k,b,lod)
 const boundary=[[-14.64,26.52],[10.15,26.52],[21.88,14.22],[21.88,-12.83],[24.99,-12.83],[24.99,-27.35],[21.61,-30.49],[-20.18,-30.49],[-24.98,-28.27],[-24.98,.05],[-14.64,.05]]
 form(boundary,5.45,32.27,steel)
 around(boundary,(w,i)=>{
   if(!far&&w>13)retail(w,i===2?['three','touro']:i===6?['touro','three','service']:i===0?['three']:['service'])
   else surface(0,2.695,i===3?-.04:0,w,5.51,glass)
   if(w>8)curtain(w,5.57,32.19,round(w/2.94),6,i===0?2:0,.062)
 })
 // Seven storey rotunda and wrap at 42nd.
 const x=11.94,z=18.03,r=12.52
 rod(x,-.16,z,x,32.63,z,r,0x998c7d,far?16:42)
 if(!far){
   for(let j=0;j<16;j++){
     const a=-.78+(j+.5)*.178
     group(x+sin(a)*r,0,z+cos(a)*r,a,()=>{
       lobbyGlass(0,3.16,.074,2.23,6.41,4,j%8,8)
       if(near)surface(0,3.16,.103,2.23,6.41,m.retail.pane)
       box(0,3.16,.186,.138,6.34,.25,alum)
       box(0,26.78,.061,2.24,8.87,.1,steel)
       box(0,26.75,.159,.153,8.86,.26,alum)
     })
   }
   for(let y of [6.37,21.69,31.82])rod(x,y-.25,z,x,y+.25,z,r+.33,steel,36)
 }
 wrapped(x,14.13,z,r+.65,14.38,-.73,1.87,19,1,far?7:22)
 // Midtown Financial at 43rd. One uninterrupted lower LED field bends
 // around the chamfer. Approx 94 x 80 ft below a 169 x 18 ft narrow blade.
 const corner=[[26.42,-13.015],[26.42,-27.525],[22.48,-31.465],[13.937,-31.465]]
 let run=0
 for(let j=0;j<3;j++)edge(corner[j],corner[j+1],w=>{
   box(0,19.208,-.483,w+.092,24.637,.864,dark)
   art(0,19.205,0,w,24.384,13,5,run/28.63,(run+w)/28.63)
   run+=w
   if(!far){
     for(const t of signs)box(0,19.205+t*12.246,.036,w+.047,.092,.162,alum)
     box(0,6.229,-.104,w+.01,1.263,.616,steel)
     art(0,6.227,.224,w-.081,1.113,j===0?53:28,j===0?0:2)
     if(near)for(let i=0;i<w-.236;i+=1.948)box(i-w*.5+.122,31.672,-.593,.136,.265,1.389,alum)
   }
 })
 group(24.45,0,-29.495,PI*.75,()=>{
   // The blade is separated from the lower field by a visible bay of
   // glazing and structural steel. Keep the truss continuous through it.
   display(0,65.482,.156,5.54,51.522,72,5,.117)
   box(0,65.39,-1.63,5.554,52.03,2.68,steel)
   box(0,35.581,-2.276,5.512,7.477,1.043,dark)
   for(let j=0;j<2;j++){
     box(0,33.647+j*3.751,-1.69,5.319,3.448,.116,m[3])
     box(0,31.871+j*3.751,-1.419,5.73,.206,.803,alum)
   }
   if(!far){
     for(let s of signs){
       group(s*2.938,0,-1.497,s*PI*.5,()=>{
         rack(3.27,31.64,91.126,-.082)
         box(1.532*s,65.349,.136,.067,51.942,.075,white)
       })
     }
     for(let i=-2;i<=2;i++)box(i*1.326,35.682,-1.52,.08,7.636,.125,steel)
     for(let i=0;i<14;i++){
       const y=31.823+4.339*i
       box(0,y,-4.249,5.292,.153,3.737,steel)
       if(near)for(let s of signs)rod(s*2.47,y,-2.847,s*2.47,y-2.11,-6.12,.093,alum,5)
     }
   }
 })
 group(1.47,0,-30.51,PI,()=>{
   display(0,16.07,1.17,24.36,10.25,19,1)
   display(0,8.61,1.16,24.38,2.88,29,2)
   if(!far)for(let j=-3;j<=3;j++)box(j*3.32,9.53,.84,.14,6.67,.61,alum)
 })
 tower(-5.31,-13.28,37.66,33.71,32.13,148.16,24,0,2.84)
 tower(-2.26,14.06,24.76,23.56,32.27,140.04,22,2,2.77)
 // Bowed curtain wall, layered blue blade and southwest roof taper.
 const curve=[[10.08,25.88],[14.93,20.54],[18.07,13.48],[20.63,4.7],[21.86,-6.51],[21.32,-19.78],[19.65,-28.96],[13.46,-29.89]]
 for(let j=0;j<curve.length-1;j++)edge(curve[j],curve[j+1],w=>{
   curtain(w,32.19,148.1,Math.max(2,round(w/1.74)),24,3)
   box(w/2,90.17,.08,.22,115.9,.31,alum)
 })
 roof([...curve,[9.86,-29.89]],148.17,steel)
 box(-1.56,144.07,11.13,22.82,8.15,26.34,steel)
 box(-5.41,150.13,-7.85,25.14,4.06,29.41,0x45505b)
 group(10.24,0,17.81,.399,()=>{
   for(let j=0;j<10;j++){
     box(-.49*j,149.14+j*1.94,0,14.-j*.96,2.01,7.36,0x235787)
     if(!far)box(-.49*j,149.8+j*1.94,3.73,14.-j*.96,.093,.12,white)
   }
   rod(-4.93,151,0,-4.93,201,0,.136,alum,6)
 })
}
// The southwest lease crosses three edges of the footprint. The curved
// edge is the entrance, with low-iron glass, chased steel pulls and a
// continuous wrap below the large screen. Keep the jamb line on the
// surveyed arc rather than hiding a flat shop inside a solid cylinder.
function broadwayPortal(k,q){
 const {m,box:B,rod:R,group:G,light,white,surface:P,lobbyGlass,Hbar:H,Vbar:V,flush:F,displayForm}=q
 const satin=0xa6afb0,edge=0x687276,joint=0x363e41,gasket=0x1c2223,chrome=0xd9ded8
 const x=-13.02156,z=16.67497,r=13.75088,start=-1.28385,step=1.183525/7
 const center=r*cos(step*.5),w=2*r*sin(step*.5),wide=d=>w*(1+d/center)
 // Seven chords follow the measured outside of the curved curtain.
 // The backing is made of separate, converging walls at 1.53 m depth.
 function facet(i,fn){
    const angle=start+(i+3.5)*step
    G(x+sin(angle)*center,0,z+cos(angle)*center,angle,()=>fn(i))
 }
 function opening(i){
    const j=i+1,g=m.retail.pane,L=w-.103
    const left=i===-1,right=i===1
    k.night?.light(0,2.873,.024,0xffedd4,.74,'store')
    lobbyGlass(0,2.211,-1.516,wide(-1.516)+.005,4.471,2,j,3)
    // Small architrave at the back of the vestibule. A threshold strip
    // and a recessed mat extend to the paired glazed entrance leaves.
    H(0,.021,-.723,w,.062,1.676,0x6b7070)
    H(0,.063,-.746,w-.127,.022,1.226,0x302e2d)
    B(0,.072,.023,L,.031,.357,satin)
    for(const s of signs){
       const X=s*L*.25,U=s*(L*.5-.019)
       B(U,1.573,-.147,.056,2.987,.151,joint)
       V(U,1.551,-.059,.044,2.932,.046,satin)
       V(X,1.592,-1.342,.041,3.074,.123,edge)
       P(X,1.561,-.144,L*.5-.063,2.812,g)
       V(s*.026,1.537,-.073,.033,2.877,.036,chrome)
       H(X,.209,-.079,L*.5-.065,.172,.065,edge)
       H(X,.292,-.036,L*.5-.066,.017,.041,chrome)
       H(X,2.89,-.066,L*.5-.065,.108,.137,satin)
       // Bracket, pull, return and lower hinge for each leaf.
       R(s*.143,.467,.022,s*.143,2.217,.022,.024,satin,8)
       for(const y of [.496,2.187]){
          R(s*.143,y,-.166,s*.143,y,.031,.022,chrome,7)
          F(U-s*.062,y,-.076,.069,.143,.091,satin)
       }
       H(X,1.209,-.094,L*.5-.219,.034,.037,chrome)
       P(X,1.549,-.12,.153,.191,0xeeeae1)
       for(let n=-1;n<=1;n++)P(X,1.562+n*.023,-.109,.097-n*.011,.009,joint)
    }
    H(0,3.013,-.101,w,.168,.292,joint)
    H(0,3.087,.052,w,.041,.069,chrome)
    P(0,3.451,-.088,w-.051,.702,g)
    for(const s of signs)V(s*(w*.5-.051),3.44,-.062,.061,.744,.084,satin)
    // Shadow reveal and the outboard edge of the black canopy.
    B(0,3.921,.251,wide(.861),.251,1.267,gasket)
    H(0,3.948,.884,wide(.889),.217,.093,joint)
    H(0,4.079,.787,wide(.946),.071,.353,chrome)
    H(0,3.844,.929,wide(.971),.026,.036,satin)
    H(0,4.219,.116,wide(.22),.244,.247,edge)
    H(0,4.271,.258,wide(.289),.047,.091,chrome)
    for(const u of [-.712,0,.712]){
       B(u,3.777,.349,.149,.021,.141,light)
       if(!k.eco)B(u,3.775,-.082,.093,.012,.093,white)
    }
    if(left||right){
       const s=left?-1:1,U=s*(w*.5-.091)
       B(U,1.968,-.183,.173,3.884,.877,gasket)
       V(U,1.977,.263,.141,3.895,.134,edge)
       V(U-s*.053,2.488,.354,.016,2.892,.045,chrome)
       V(U,.531,.348,.161,.934,.055,satin)
    }
 }
 function casework(i){
    const side=Math.sign(i),inside=abs(i)===2
    lobbyGlass(0,2.188,-1.532,wide(-1.532)+.012,4.411,2,i<0?i+3:i-2,2)
    // A pale plinth, narrow dark shadow line and spots mounted on track.
    F(0,.154,-.704,w-.008,.406,1.512,edge)
    H(0,.341,-.702,w-.013,.03,1.529,chrome)
    H(0,.079,.072,w,.047,.061,joint)
    H(0,4.022,-.774,w,.148,1.543,gasket)
    H(0,3.933,-.632,w-.184,.029,.062,edge)
    for(const s of signs){
       B(s*.577,3.859,-.632,.168,.131,.162,gasket)
       B(s*.577,3.788,-.621,.134,.019,.146,light)
    }
    if(inside){
       const W=1.919
       B(0,2.039,-.864,W+.053,3.177,.119,joint)
       // Tight crops of two existing Times campaign images. Preserve
       // the drawn campaign fallback and keep other merchants' copy out.
       if(side<0)P(0,2.039,-.791,W,3.127,m.sign,10.51,10.924,.063,.93)
       else P(0,2.039,-.791,W,3.127,m.sign,3.206,3.744,.388,.931)
       for(const s of signs){
          V(s*(W*.5+.004),2.039,-.801,.015,3.166,.077,chrome)
          V(s*.693,3.756,-.872,.017,.347,.024,joint)
       }
    }else{
       const room=window.CityFifthAtelier?.(k)
       // Angular displays turn towards customers arriving along either street.
       const style=side<0?'jacket':'trench',cloth=side<0?0x23272d:0xd4b190
       for(let j=0;j<(k.eco?1:2);j++){
          const U=(k.eco?0:j?.431:-.386)*side,Y=j?.428:.541,Z=j?-.489:-.822
          F(U,(Y+.356)/2,Z,.703,Y-.356,.563,j?0xc0bdb2:0xe0ded7)
          if(room)room.outfit(U,Y,Z,-side*(j?.34:-.211),j?'cocktail':style,
             j?side>0?0x861e2e:0xe9ddcc:cloth,0x283a4e,j?.976:1.036,0xeee9dc)
          else displayForm(U,Y,Z,cloth,0x283a4e,j)
       }
       H(0,2.812,-1.057,w-.171,.056,.417,0x9b9184)
       H(0,2.768,-.923,w-.273,.023,.059,light)
       for(let j=-3;j<=3;j++){
          const U=j*.276,C=[0x333437,0xc9b8a6,0x9e633d,0x333437][(j+3)%4]
          F(U,2.978,-1.079,.244,.257,.171,C)
          H(U,3.096,-1.077,.273,.047,.216,C)
       }
    }
    P(0,2.183,.025,wide(.025)-.019,3.659,m.retail.pane)
    for(const s of signs){
       const U=s*(w*.5-.036)
       V(U,2.164,.014,.032,3.617,.071,0x657c79)
       if(k.eco)continue
       for(let j of [.872,2.284,3.511]){
          const X=s*(w*.5-.134)
          R(X,j,-.172,X,j,.064,.037,edge,7)
          R(X,j,.064,X,j,.081,.025,chrome,7)
       }
    }
    H(0,4.196,.018,w,.421,.342,joint)
    H(0,4.056,.201,w,.033,.047,satin)
    k.night?.light(0,2.415,.103,0xffebcf,.67,'store')
 }
 function fascia(i){
    // Three contiguous sections of existing letter tile 68 read as one
    // field around the corner. Face caps follow the very same chord ends.
    const section=i+1,R=.134,span=wide(R)
    const whiteBand=(y,d,h)=>P(0,y,d,wide(d),h,m.sign,68.118,68.164,.093,.142)
    if(abs(i)<=1){
       const u=68.04+.92*section/3
       P(0,6.539,R,span,4.293,m.sign,u,u+.92/3,.04,.96)
    }else whiteBand(6.539,R,4.293)
    V(wide(R)*.5-.009,6.531,R+.012,.014,4.266,.016,0xb6b8b8)
    H(0,4.397,.142,wide(.173),.074,.113,chrome)
    H(0,8.752,.024,wide(.274),.149,.542,edge)
    H(0,8.849,.142,wide(.395),.064,.546,chrome)
    B(0,8.941,-.221,w,.145,.863,joint)
 }
 k.phases(function curvedFascia(){
    for(let i=-3;i<=3;i++)facet(i,fascia)
 },function entranceBank(){
    for(let i=-1;i<=1;i++)facet(i,opening)
 },function eastReturns(){
    for(let i=2;i<=3;i++)facet(i,casework)
 },function westReturns(){
    for(let i=-3;i<=-2;i++)facet(i,casework)
 })
}
function four(k,b,lod){
 const q=kit(k,b,lod)
 const {box,rod,group,near,far,glass,smoke,light,white,red,surface,art,display,wrapped,retail,rack,edge,around,roof,form,tower,curtain,lobbyGlass,m}=q
 const base=[[-14.44,30.26],[8.09,30.21],[8.1,28.03],[37.31,28.03],[37.53,-30.36],[-29.64,-29.83],[-37.53,-21.4],[-25.86,20.51]]
 form(base,5.48,43.74,steel)
 around(base,(w,i)=>{
   if(near&&i===7)return
   if(!far&&w>10)retail(w,i===6?['market',['hnm',2.4]]:i===4?['service','four','market']:i===0||i===7?['hnm']:i===2?['four','doors']:['service'])
   else surface(0,2.69,0,w,5.58,glass)
   if(w>8)curtain(w,5.55,43.73,ceil(w/2.94),8,i<4?2:3,.017)
 })
 k.phases(function broadwayCorners(){
   // Southwest and northwest cylinders. The latter faces directly up Broadway.
   const corners=[[-14.46,18.48,11.81,-1.36,.21],[-29.61,-21.71,7.99,3.06,5.11]]
   for(let [x,z,r,a,b] of corners){
     if(near&&x>-20){
       rod(x,8.793,z,x,43.78,z,r,steel,34)
       broadwayPortal(k,q)
       continue
     }
     rod(x,-.14,z,x,43.78,z,r,steel,far?15:34)
     if(!far)for(let j=0;j<11;j++){
       const theta=a+(b-a)*(j+.5)/11
       group(x+r*sin(theta),0,z+r*cos(theta),theta,()=>{
         lobbyGlass(0,3.28,.062,r*(b-a)/11+.028,6.69,x< -20?5:2,j,11)
         if(near)surface(0,3.28,.101,r*(b-a)/11+.028,6.69,m.retail.pane)
         box(0,3.27,.133,.11,6.63,.183,alum)
         box(0,6.77,.16,r*(b-a)/11+.12,.28,.33,steel)
       })
     }
   }
 })
 k.phases(function cylindricalDisplays(){
   wrapped(-14.46,15.41,18.48,12.27,12.81,-1.68,.984,20,1,far?8:26)
   wrapped(-29.61,25.71,-21.71,8.51,36.57,2.61,5.54,7,1,far?9:30)
   wrapped(-29.61,8.64,-21.71,8.96,2.88,2.61,5.54,29,2,far?8:25)
   wrapped(-29.61,47.06,-21.71,8.63,5.63,2.61,5.54,54,3,far?8:25)
   if(!far){
     rod(-29.61,43.55,-21.71,-29.61,50.03,-21.71,8.09,steel,24)
     for(let j=0;j<14;j++){
       const theta=2.9+j*.176
       group(-29.61+8.74*sin(theta),0,-21.71+8.74*cos(theta),theta,()=>{
         for(let v of [14,22,30,38])if(j%2===0){
           box(0,v,.066,.426,1.37,.086,dark)
           surface(0,v,.123,.367,1.213,glass)
         }
       })
     }
   }
   edge(base[6],base[7],w=>{
     display(1.13,19.22,.84,23.77,18.29,68,1)
     display(1.13,33.78,.84,23.81,10.26,55,3)
     if(!far)art(1.13,8.06,.69,22.96,1.67,29,2)
   })
   edge(base[4],base[5],w=>{
     display(w*.5-19,23.88,1.35,21.77,28.75,21,1)
     display(w*.5-19,42.84,1.37,21.77,8.62,54,3)
     if(!far)art(w*.5-19,7.13,.523,21.39,1.75,29,2)
   })
 })
 k.phases(function fourCurtainWall(){
   const skin=[[-11.73,27.35],[29.69,27.35],[32.59,22.29],[32.59,-27.49],[-20.71,-27.49],[-25.71,-20.44],[-20.02,11.14]]
   around(skin,(w,i)=>curtain(w,43.69,205.21,ceil(w/2.67),35,i<3?2:3))
   roof(skin,205.23,steel)
   tower(4.99,0,41.36,39.67,205.13,214.01,2,0)
   tower(6.97,-3.14,27.89,29.41,213.99,224.34,2,1)
 })
 k.phases(function illuminatedCrown(){
   // Four illuminated 70-foot roof signs with an open communication tower above.
   group(6.97,0,-3.14,0,()=>{
     box(0,235.29,0,21.28,22.07,21.28,0x303234)
     for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
       display(0,235.27,10.88,21.17,21.17,68,3)
       if(!far)rack(10.32,247,276,5.19,near)
     })
     box(0,246.67,0,22.02,.61,22.03,alum)
     for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
       rod(-5,246.76,5,-1.29,301.46,1.29,.253,steel,6)
       if(!far)for(let j=0;j<10;j++){
         const y=247+j*5.41,r=5-.369*j
         rod(-r,y,r,r-.369,y+5.41,r-.369,.099,alum,5)
         rod(r,y,r,-r+.369,y+5.41,r-.369,.099,alum,5)
       }
     })
     rod(0,246.84,0,0,300.98,0,1.05,alum,8)
     rod(0,300.81,0,0,331.48,0,.594,alum,8)
     rod(0,331.46,0,0,340.6,0,.253,alum,6)
     rod(0,340.58,0,0,341,0,.38,red,6)
     if(near)for(let j=0;j<13;j++)rod(0,253+j*3.69,0,0,253.21+j*3.69,0,2.92-j*.104,steel,8)
   })
 })
}
// Knickerbocker Hotel. The short tail to 41st Street is the original annex.
// Edge 7 looks north across 42nd, edge 0 looks west over Broadway.
// Seven Times Square, the glass tower rising behind the Ball. The diagonal
// roof divide and the four footprint edges follow the city's BIN 1086069.
// All dimensions below are metres in this building's own 29-degree frame.
function seven(k,b,lod){
 const {T,box,rod,group,Hbar,Vbar,near,far,m,glass,light,white,red,surface,art,display,wrapped,edge,around,roof,curtain,rails,rack,retail,plaque,lobbyGlass,gradeBay}=kit(k,b,lod)
 const path=[[-20.8,29.18],[20.94,29.08],[5.23,-29.2],[-20.94,-29.12]]
 const low=20.68,cap=205.3,top=221.6,iron=0x273940,fin=0x768894,silver=0xc2c8c8
 function sheet(l,r,kind,y=low,Y=cap,divisions=44,offset=0){
   const span=r-l
   group((l+r)*.5,0,offset,0,()=>curtain(span,y,Y,Math.max(2,round(span/1.545)),divisions,kind))
 }
 function north(w){
   // Eastern strip of projecting glass, with a sawtooth tension frame
   // extending to the roof. Offset the returned metal caps from the glass.
   const first=10.342,run=first-.506,rise=(cap-low)/12
   sheet(-w*.5,-w*.5+first,4,low,cap,44,.366)
   sheet(-w*.5+first,w*.5-3.048,5)
   sheet(w*.5-3.048,w*.5,4)
   group((first-w)*.5,0,0,0,()=>{
     for(let s of signs){
       box(s*(first-.218)*.5,(low+cap)*.5,.333,.229,cap-low,.731,steel)
       if(!far)Vbar(s*(first-.224)*.5,(low+cap)*.5,.741,.138,cap-low,.147,silver)
     }
     for(let j=0;j<12;j++){
       const y=low+rise*j,a=(j%2?1:-1)*Math.atan2(rise-.427,run),d=hypot(run,rise-.427)
       Hbar(0,y+.252,.687,first,.492,.482,iron)
       box(0,y+rise*.5,.698,d,.471,.432,iron,0,0,a)
       if(!far){
         Hbar(0,y+.165,.948,first-.193,.163,.086,fin)
         box(0,y+rise*.5,.937,d-.133,.245,.058,fin,0,0,a)
         for(let s of signs)box(s*run*.5,y+.331,.812,.581,.913,.458,steel)
       }
     }
   })
   // The 53 × 37 ft north panel is deliberately separate from the
   // programme on One Times Square. Its elevation is a photo estimate.
   group(.344,0,0,0,()=>{
     display(0,165.87,2.592,16.154,11.278,23,1)
     box(0,165.831,1.678,16.163,10.794,.942,iron)
     if(!far){
       for(let j=-3;j<=3;j++)box(j*2.491,165.752,1.236,.182,11.826,2.157,alum)
       box(0,159.727,1.43,16.989,.199,2.981,dark)
       rails(16.928,159.831,2.898)
       for(let j=-3;j<=3;j++)rod(j*2.436,157.939,.482,j*2.436,159.653,2.594,.096,steel,5)
     }
   })
 }
 function crown(){
   // Three sloped sheet-metal edges above the occupied floor, with a
   // recessed equipment yard visible from above the SW and NE fins.
   roof(path,cap,steel)
   const diag=[path[0],path[1],path[2]]
   for(let i=0;i<3;i++)edge(diag[i],diag[(i+1)%3],w=>{
     const a=i===1?cap+1.067:top,B=i===0?cap+1.067:top
     const panel=(d,reverse,material)=>{
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute([-w/2,cap-.143,d,w/2,cap-.143,d,w/2,B,d,-w/2,a,d],3))
       g.setAttribute('uv',new T.Float32BufferAttribute([64,0,64+w/12,0,64+w/12,(B-cap)/32,64,(a-cap)/32],2))
       g.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3])
       g.computeVertexNormals();k.add(g,material)
     }
     panel(0,false,i===2?0x9aa7ae:m[3]);panel(-.234,true,fin)
     box(0,(a+B)*.5,-.058,hypot(w,B-a),.286,.446,alum,0,0,Math.atan2(B-a,w))
     for(let j=0,n=ceil(w/(far?5.7:1.548));j<n;j++){
       const u=(j+.125)/n,H=a+(B-a)*u-cap
       Vbar(w*(u-.5),cap+H*.5,.041,.089,H,.168,i===2?silver:steel)
       if(!far&&j%4===0)box(w*(u-.5),cap+H*.5,-.382,.165,H,.318,steel)
     }
   })
   box(-7.02,206.053,-14.192,15.165,1.502,18.314,0x67747d)
   box(1.143,207.458,11.92,13.347,4.307,16.34,0x65747c)
   if(!far){
     serviceWell(k,.637,12.7,209.618,3,2,near)
     serviceWell(k,-7.05,-14.831,206.817,3,3,near)
     rooftopRun(k,-17.623,-7.117,-1.647,cap,near)
     for(let j=0;j<4;j++)box(10.914,206.572,16.31+j*2.827,3.729,2.536,2.551,fin)
   }
   edge(path[3],path[0],w=>Hbar(0,cap+.083,-.139,w,.228,.531,alum))
   edge(path[2],path[3],w=>Hbar(0,cap+.092,-.139,w,.231,.51,iron))
 }
 function entrance(w){
   // Glass and red lattice, with its characteristic neon sine wave and
   // the route discs. Only the surface vestibule is modeled here.
   const width=13.496,left=-w*.5,center=left+width*.5
   gradeBay(center,width,()=>group(center,0,0,0,()=>{
     surface(0,2.783,near?-5.553:-.521,width,5.829,iron)
     box(0,5.073,.553,width,1.076,1.532,dark)
     box(0,4.487,.699,width+.06,.133,1.608,steel)
     if(far)return
     if(near){
       // A shallow ticket hall behind closed doors. Keep the walkable
       // ground outside the threshold and the equipment behind the glass.
       box(0,4.114,-2.746,width,.241,5.764,0x65615f)
       box(0,.024,-2.724,width,.067,5.741,0x7a7d7b)
       box(0,3.023,-3.904,width-.167,.564,.312,dark)
       plaque(0,3.011,-3.713,5.968,.602,'train')
       for(let side of signs){
         const x=side*(width*.5-.124)
         box(x,2.011,-2.805,.177,4.027,5.559,0xc9c7bb)
         box(x-side*.111,2.697,-2.779,.065,.183,5.465,0x293841)
         for(let j=0;j<4;j++)box(x-side*.109,.606+j*.49,-2.713,.028,.017,5.399,0x77787b)
       }
       for(let j=-3;j<=3;j++){
         const x=1.678*j
         box(x,3.916,-2.77,.112,.085,4.908,white)
         box(x,.131,-3.342,1.61,.175,1.078,steel)
       }
       for(let j=-2;j<=2;j++){
         const x=1.261*j
         box(x,.643,-2.344,.321,1.184,1.445,alum)
         box(x,1.253,-2.348,.348,.098,1.414,steel)
         box(x,.94,-1.609,.223,.211,.083,iron)
         box(x,1.303,-1.929,.15,.024,.163,0x42877e)
         for(let i=0;i<3;i++)rod(x-.151,.641,-2.089,x-.763,.658+.44*sin(i*TAU/3),-2.066+.464*cos(i*TAU/3),.024,silver,6)
       }
       for(let j=0;j<2;j++){
         const x=4.111+j*1.026
         box(x,1.124,-3.422,.951,2.188,.896,0x2a477b)
         box(x,1.573,-2.943,.779,.703,.11,dark)
         box(x,1.582,-2.878,.594,.502,.051,0x79b8fb)
         box(x,.933,-2.947,.673,.192,.232,alum)
         box(x,2.086,-2.952,.739,.167,.12,0xf3c250)
       }
     }
     plaque(0,5.043,1.362,width-.233,1.382,'train')
     box(0,4.368,.46,width,.065,1.79,alum)
     const radius=width*.5-.18,stop=near?61:27
     let last
     for(let j=0;j<=stop;j++){
       let t=j/stop,x=(t-.5)*2*radius,y=4.477-.162*sin(2.97*TAU*t)
       if(j)rod(last[0],last[1],1.537,x,y,1.537,.045,red,5)
       last=[x,y]
     }
     const p=width/8
     for(let j=0;j<8;j++){
       const x=(j-3.5)*p,outer=j===0||j===7
       if(near)surface(x,2.142,outer?-.1:-.284,p-.005,4.471,m.retail.pane)
       else surface(x,2.142,-.284,p+.018,4.471,glass)
       box(x-p/2,2.21,-.047,.093,4.527,.343,0x643238)
       Vbar(x-p/2,2.201,.139,.085,4.312,.069,0xc91831)
       if(near){
         box(x,4.367,.778,.738,.049,.215,white)
         if(!outer)for(let s of signs){
           box(x+s*.056,1.188,-.077,.024,.642,.064,alum)
           for(let h of [.868,1.508])box(x+.049*s,h,-.09,.062,.055,.182,alum)
         }
         box(x,2.601,-.051,p-.142,.092,.118,0xa31823)
         box(x,.239,-.138,p-.151,.328,.123,steel)
       }
     }
     for(let h of [2.712,3.48,4.188])Hbar(0,h,.168,width,.072,.087,0xbb2532)
     for(let s of signs){
       box(s*(width*.5-.112),2.116,.196,.317,4.644,.551,0x6b6e72)
       Hbar(s*4.572,2.687,.193,3.73,.064,.123,0xb41c32)
     }
   }))
   if(!far)group(width*.5,0,0,0,()=>retail(w-width,['seven']))
   else surface(width*.5,2.674,0,w-width,5.662,glass)
   display(center,13.493,1.716,width+.16,14.781,66,4)
   display(width*.5+.042,13.622,1.127,w-width-.492,13.721,4,4)
   if(!far){
     for(let j=0;j<7;j++){
       const x=center+(j-3)*1.86
       box(x,5.998,1.849,.094,.088,1.219,steel)
       box(x,6.269,2.38,.311,.222,.258,steel,0,-.349)
       box(x,6.289,2.249,.245,.149,.038,light,0,-.349)
     }
     Hbar(0,21.21,.871,w,.153,1.71,steel)
     rack(w-.342,6.129,20.723,.406)
   }
 }
 function podium(w,i){
   sheet(-w*.5,w*.5,4,5.563,low-.087,4,-.042)
   box(0,5.509,.037,w,.192,.419,iron)
   if(i===2){entrance(w);return}
   if(far)surface(0,2.683,0,w,5.664,glass)
   else if(i===0)retail(w,[['service',1.3],['seven',1.76],'newyork'])
   else if(i===1)retail(w,[['newyork',1.33],['seven',1.14],['books',.73],['gift',1.18]],1)
   else retail(w,[['gift',1.12],['seven',1.29],['service',.66],['deli',1.07]],2)
   if(i===0){
     display(12.27,11.921,.729,16.146,8.233,8,1)
     if(!far){
       box(-1.528,5.939,.738,13.426,.379,2.367,alum)
       box(-1.528,6.076,1.784,13.421,.354,.296,iron)
       for(let j=-2;j<=2;j++){
         let x=-1.527+j*2.822
         rod(x,6.126,1.77,x,8.448,.221,.046,iron)
         box(x,5.728,1.506,.86,.056,.136,light)
       }
     }
   }
   if(i===1){
     // The southeast corner has a low wrap, then alternating poster
     // cabinets and full-height retail glazing back towards 42nd.
     display(18.533,13.392,1.181,21.777,14.443,16,1)
     display(-18.756,12.963,.784,20.89,9.927,17,4)
     if(!far){
       box(-.346,7.312,.442,13.728,2.245,.488,steel)
       plaque(-.346,7.268,.732,11.327,1.348,'seven')
       for(let s of signs){
         box(s*6.892,12.959,.36,.347,14.54,.384,silver)
         box(s*7.33,12.959,.413,.073,14.54,.366,fin)
       }
       for(let j=-2;j<=2;j++)rod(j*2.87,5.983,1.707,j*2.87,8.841,.668,.044,iron)
       box(0,5.792,1.091,14.352,.238,1.489,alum)
     }
   }
   if(i===3){
     display(-17.823,13.222,1.047,21.403,13.644,12,1)
     display(17.935,13.382,1.144,21.213,14.244,20,1)
     display(0,15.554,.918,12.852,8.376,15,4)
     if(!far){
       for(let j=-2;j<=2;j++){
         box(j*2.891,9.557,.455,.134,6.558,.521,iron)
         box(j*2.891,7.028,.744,.121,2.299,.063,alum)
       }
       Hbar(0,6.08,.664,13.745,.456,1.726,steel)
       plaque(0,8.284,.763,11.991,1.426,'seven')
     }
   }
   if(!far){
     for(let j=0,n=ceil(w/3.2);j<n;j++)box((j+.5-n/2)*w/n,5.838,.294,.158,.315,.707,fin)
     Hbar(0,low-.26,.142,w,.251,.359,iron)
   }
 }
 around(path,(w,i)=>{
   if(i===2)north(w)
   else{
     // The pale horizontal bands disappear into full-height glazing in
     // each corner. Their proportions vary along the three elevations.
     const cuts=i===0?[0,.387,.779,1]:i===1?[0,.371,.536,1]:[0,.179,.787,1]
     for(let j=0;j<3;j++)sheet((cuts[j]-.5)*w,(cuts[j+1]-.5)*w,j===1?5:4)
     Vbar(w/2-.062,(cap+low)*.5,.068,.134,cap-low,.206,silver)
     if(!far){
       for(let j=1;j<=2;j++)Vbar((cuts[j]-.5)*w,(cap+low)*.5,.095,.195,cap-low,.286,fin)
       if(i===1){
         const x=w*.5-11.759
         Vbar(x,94.07,.587,.212,147.113,.203,alum)
         for(let j=0;j<33;j++)box(x,low+2.111+j*4.473,.315,.136,.138,.668,steel)
       }
     }
   }
   podium(w,i)
 })
 crown()
}
function drawFive(k,c,jobs,m){
   const draw=(i,fn)=>{
     const [x,y,w,h]=fifthCards[i]
     jobs.push(function paintDisplay(){
       if(m.fifth)return
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()
     })
   }
   function rect(x,y,w,h,col,r=0){
     c.fillStyle=col
     if(!r)c.fillRect(x,y,w,h)
     else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   }
   function line(x,y,X,Y,col,width=1){
     c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   }
   function ellipse(x,y,w,h,col,angle=0){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill()
   }
   function type(word,x,y,size,width,col,face='Arial',weight='bold'){
     c.font=weight+' '+size+'px '+face;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
     c.fillText(word,x,y,width)
   }
   function fade(g,colors){
     colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
   }
   const grad=(x,y,X,Y,...colors)=>fade(c.createLinearGradient(x,y,X,Y),colors)
   const sun=(x,y,r,...colors)=>fade(c.createRadialGradient(x,y,0,x,y,r),colors)
   const white='#fff7ea',ink='#251526',rose='#ea4187',warm='#ffcf91'
   function field(w,h,flip=false){
     rect(0,0,w,h,grad(w*.23,0,w*.73,h,...(flip?['#391065','#ce2272','#f59051','#ffcb61']:['#f463a8','#f77787','#ffba54','#ffe183'])))
     rect(0,0,w,h,sun(w*.9,h*.45,w*.68,'#fff5b9b7','#ffbc8637','#b2195800'))
     for(let j=0;j<8;j++)ellipse(w*.76-j*7,h*.76+j*11,w*.624,h*.047,'#fff4b918',-.31)
   }
   // This bottle and its reflections are painted at display resolution.
   // Recessed faces of the cut glass refract different strips of the studio.
   function perfume(x,y,s,a){
     c.save();c.translate(x,y);c.scale(s,s);c.rotate(a)
     const pink=grad(-145,-50,168,35,'#4a1328','#ff9aa5','#f7d9b8','#ffa767','#fe6540','#cc2e4c','#6a123e')
     const edge=grad(-145,48,140,-75,'#fbdaba','#ffe5cb','#6b2139','#ffeab7','#b5514c','#ffede4','#fffbd5')
     const chrome=grad(-90,0,87,0,'#5f2321','#db9053','#fff9cf','#ae5429','#f5ab67','#ffdf96','#8d4018','#311423','#ffc595','#ffecd9')
     const glint=grad(0,-194,0,-2,'#fffbd8e8','#fffcee36','#ffccd700')
     c.shadowColor='#6d104e70';c.shadowBlur=11*s;c.shadowOffsetY=12*s;c.shadowOffsetX=8*s
     rect(-145,-93,290,281,pink,41)
     c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetX=c.shadowOffsetY=0
     for(let j=0;j<9;j++)rect(-147+j*1.56,-98+j*1.31,294-j*3.12,285-3.72*j,[edge,'#e3937292',pink,'#fffacfac'][j%4],44-j*1.76)
     rect(-129,-78,258,236,pink,32)
     rect(-124,-72,248,219,grad(-121,110,133,-61,'#8b031a','#db1135','#ff4e29','#ff9330','#ff6f2c','#dd263c'),29)
     ellipse(10,70,107,73,sun(42,82,92,'#ffc633aa','#ff431600'))
     rect(-96,-79,207,12,grad(-99,0,97,0,'#740e21','#ffbba2','#ffcf79','#5e031f'),5)
     rect(-4,-72,9,198,grad(-5,0,8,0,'#9d141028','#ffa35436','#4a06132e'),3)
     for(let side of signs){
       for(let j=0;j<11;j++){
         const X=(139-j*2.1)*side
         line(X,-42,X,127,['#fff9d832','#85451d48','#ffe4b561'][j%3],1.38)
       }
       line(132*side,-44,132*side,125,'#fffad2df',2.7)
       line(124*side,143,100*side,162,'#fff3cfb5',3)
       line(124*side,-64,95*side,-83,'#fff9e69c',3)
     }
     for(let j=0;j<5;j++)line(-98,151+j*5.78,98,151+j*5.78,['#ffd488e0','#fff4bc91','#870f2361'][j%3],2)
     rect(-56,-124,112,35,chrome,8);rect(-46,-147,92,27,edge,4)
     rect(-89,-228,178,88,chrome,10)
     for(let j=0;j<50;j++)line(-82+j*3.37,-220,-82+j*3.37,-151,j%3?'#fff5cc55':'#4a210e40',1.057)
     ellipse(0,-222,86,11,chrome);ellipse(0,-223,83,8,'#9d622d')
     line(-78,-149,78,-149,'#fff7c8',3)
     for(let p=0;p<3;p++)rect(-105+p*2.74,-35+p*2.74,210-p*5.48,136-p*5.48,[chrome,'#633e24','#f3d7b3'][p],3)
     type('SOLARA',0,12,37,171,ink,'Georgia','500')
     type('P A R I S',0,44,10,87,ink)
     type('EAU    DE    PARFUM',0,76,8,119,ink)
     rect(-134,-79,268,202,glint,31)
     line(-76,-71,-106,139,'#fffcdf40',19);line(92,-61,64,133,'#ffead835',11)
     const rand=k.rng(575721)
     for(let j=0;j<99;j++){
       const X=rand()*231-116,Y=rand()*190-55,r=rand()**3*2.4+.37
       if(abs(X)<93&&Y>-33&&Y<106)continue
       ellipse(X+.51,Y+.67,r,r,'#470f1960');ellipse(X,Y,r*.78,r*.74,'#fff6d85f')
       ellipse(X-r*.31,Y-r*.33,r*.32,r*.32,white)
     }
     c.restore()
   }
   draw(0,(w,h)=>{
     field(w,h)
     type('SOLARA',283,185,116,535,ink,'Georgia','500')
     type('P  A  R  I  S',290,263,21,156,ink,'Arial','600')
     ellipse(352,650,219,31,'#af314c66',-.088)
   })
   draw(0,()=>perfume(368,467,.963,-.18))
   draw(0,()=>{
     c.save();c.translate(93,474);c.rotate(-PI*.5)
     type('Nº 07',0,2,82,302,white,'Georgia','400')
     c.restore()
     type('E A U    D E    P A R F U M',278,704,18,374,ink,'Arial','500')
   })
   draw(1,(w,h)=>field(w,h,true))
   draw(1,()=>perfume(158,136,.603,.34))
   draw(1,()=>{
     type('SOLARA',316,104,46,217,white,'Georgia','500')
     type('P  A  R  I  S',317,143,12,78,white)
   })
   draw(2,(w,h)=>field(w,h))
   draw(2,()=>perfume(304,184,.719,-.22))
   draw(2,()=>{
     type('SOLARA',105,121,43,178,ink,'Georgia','500')
     type('PARIS',104,151,13,69,ink)
     type('Nº    07',104,209,31,132,white,'Georgia','500')
   })
   draw(3,(w,h)=>{
     field(w,h,true)
     type('Nº 07',96,78,64,167,white,'Georgia','400')
     type('S O L A R A',96,131,21,142,ink,'Georgia','500')
   })
   const bulbs=k.rng(666666),five=['11111','10000','10000','11110','00001','00001','11110']
   for(let start=0;start<23;start+=6)draw(4,(w,h)=>{
     if(start===0)rect(0,0,w,h,'#3a2614')
     for(let i=start;i<Math.min(23,start+6);i++)for(let j=0;j<17;j++){
       const X=(i+.5)*w/23,Y=(j+.5)*h/17,U=Math.floor((i-6)/2),V=Math.floor((j-1)/2)
       const blue=five[V]?.[U]==='1'
       rect(X-5.02,Y-4.821,10.075,9.84,blue?'#144a96':'#b77346')
       ellipse(X,Y,4.836,4.479,blue?'#163aaf':bulbs()<.14?'#ffe191':'#fffae5')
       ellipse(X-.43,Y-.37,3.356,3.414,blue?'#5475dc':'#ffffff')
     }
   })
   draw(5,(w,h)=>{
     rect(0,0,w,h,'#27272a')
     type('F I V E     T I M E S     S Q U A R E',256,30,33,486,'#ffe2ac','Arial','600')
   })
   draw(6,(w,h)=>{
     rect(0,0,w,h,'#242629');type('F I V E',256,29,42,379,warm)
   })
   draw(7,(w,h)=>{
     rect(0,0,w,h,'#111315')
     type('RED LOBSTER',256,45,62,473,'#ffc3aa','Georgia','bold')
     type('RED LOBSTER',256,42,62,473,white,'Georgia','bold')
   })
   draw(8,(w,h)=>{
     rect(0,0,w,h,'#d70e27')
     type('MINISO',128,43,58,221,white)
     line(218,13,230,13,white,2);line(224,7,224,19,white,2)
   })
   draw(9,(w,h)=>{
     rect(0,0,w,h,'#14141c')
     type('NEW',55,43,41,89,'#9cff6e','Arial','italic 900')
     type('TRADITION',173,43,36,141,white,'Arial','italic 900')
   })
   draw(10,(w,h)=>{
     rect(0,0,w,h,grad(0,0,w,h,'#18151a','#5a1c20','#291521'))
     const rand=k.rng(55103)
     for(let i=0;i<57;i++){
       const x=rand()*w,y=rand()*h,r=rand()*5+1
       ellipse(x,y,r,r,'#ffbe7e23')
     }
     // Hand-painted seafood plate, with layered coral shell and lemon.
     ellipse(169,88,161,84,'#b49a71',-.09);ellipse(168,78,157,79,'#f4e3c6',-.072)
     ellipse(163,74,141,65,'#ae9163',-.061);ellipse(165,77,131,61,'#d1c49d',-.058)
     for(let i=0;i<75;i++){
       const x=rand()*185+64,y=rand()*83+35
       ellipse(x,y,rand()*13+4,rand()*5+3,['#406122','#928b2f','#2c4d23','#a36225'][i%4],rand()*6)
     }
   })
   draw(10,()=>{
     const coral=grad(124,37,168,99,'#ffb957','#fc5b27','#b21608','#ff6526')
     for(let i=-1;i<=1;i++)ellipse(79,80+i*12,25,8,coral,i*-.4)
     for(let j=0;j<6;j++){
       const x=92+j*12,r=13+j*1.783
       ellipse(x-1,79,17,r+1,'#79150e');ellipse(x,77,16,r,coral)
       ellipse(x-2,72-r*.41,5.2,2.03,'#ffdb83ad')
     }
     for(const s of signs){
       for(let j=0;j<5;j++){
         const x=128+j*10
         line(x,73+s*14,x-11,74+s*(29+j*1.8),'#a42211',4)
         line(x-11,74+s*(29+j*1.8),x-24,74+s*36,'#ec612b',2.5)
       }
       line(174,77,208,78+s*35,'#b22a11',13)
       ellipse(224,74+40*s,38,18,coral,.133*s);ellipse(239,74+22*s,24,7,coral,-.218*s)
       ellipse(219,69+40*s,16,3.64,'#ffdf93aa',.13*s)
       line(199,75+7*s,282,76+23*s,'#ff6226',1.65)
     }
     ellipse(174,73,41,26,coral,-.04)
     for(const s of signs)ellipse(206,74+s*11,4,4,ink)
     type('SEAFOOD',473,61,63,295,white,'Georgia','bold')
     type('S E V E N T H   A V E N U E',470,103,15,267,'#f7bf75')
   })
   draw(11,(w,h)=>{
     rect(0,0,w,h,grad(0,0,331,147,'#1d0e37','#67216c','#2342ac','#160f32'))
     for(let i=0;i<43;i++)line(-60+i*11,145,80+i*11,1,i%2?'#ff705076':'#ffa95863',2)
     c.save();c.translate(192,74);c.scale(9.916,1);c.rotate(-PI*.5)
     type('F I V E',0,0,23,123,white,'Arial','900');c.restore()
   })
}
function fiveFilm(k){
 const m=k.shared.squareLed
 if(m.fifth)return
 const jobs=[]
 const sheet=k.tex(1024,1024,c=>drawFive(k,c,jobs,m),true)
 k.phases(...jobs,()=>installFive(k,sheet))
}
function installFive(k,sheet){
 const T=k.T,m=k.shared.squareLed||={}
 if(m.fifth){sheet.dispose();return}
 sheet.name='Seventh Avenue | studio campaigns and marquee'
 sheet.anisotropy=4
   const material=m.fifth=new T.MeshBasicMaterial({map:sheet,toneMapped:false})
   material.name='Broadway | Five displays';material.userData.noShadow=true
   material.onBeforeCompile=s=>{
     s.uniforms.fifthTime=k.time||{value:0}
     s.fragmentShader='uniform float fifthTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 sheetUV=fract(vMapUv);
       float kind=floor(vMapUv.x);
       vec3 col=textureGrad(map,sheetUV,dFdx(vMapUv),dFdy(vMapUv)).rgb;
       vec2 dots=vMapUv*1832.;
       float aa=smoothstep(.36,.93,length(fwidth(dots)));
       float grid=smoothstep(.022,.16,min(fract(dots.x),fract(dots.y)));
       if(kind==1.){
         float t=fifthTime*.63;
         float x=sheetUV.x+sheetUV.y*.56;
         float glint=fract((x-t*.27)*.56);
         float coat=.5+.5*sin(x*5.7-t);
         float rim=pow(max(0.,1.-abs(glint-.5)*5.3),3.);
         col*=mix(vec3(.97,.88,.93),vec3(1.11,1.006,1.114),coat);
         col+=vec3(1.,.931,.61)*rim*min(.38,col.r*.277);
       }else if(kind==2.){
         float crest=.5+.5*sin(sheetUV.y*21.+fifthTime*1.77);
         col*=.892+.37*crest;
       }else if(kind==3.)col*=.926+.14*sin(sheetUV.x*18.+fifthTime*1.8);
       diffuseColor.rgb=(col+vec3(.006,.008,.01))*mix(.755+.245*grid,1.,aa);
     `)
   }
   material.customProgramCacheKey=()=> 'TimesSquare:fifth:1'
}
// These panels are visible from both the skyline and street. Overlap
// their first font lookup with loader work. A direct build can still
// finish locally if the worker is late, missing or disabled.
function prepareFive(k){
 if(k.renderer&&window.CityPrint&&!k.shared.squareLed?.fifth)
    CityPrint(k,'five',tex=>installFive(k,tex),()=>{})
}
// KPF's folded glass elevation stands opposite Seven Times Square.
// The six faces at 42nd use the installer dimensions, including the
// 14 ft 2 in return on the avenue. The former tenant's sign is gone.
function five(k,b,lod){
 const {T,box,rod,group,Hbar,Vbar,near,far,m,glass,light,white,red,surface,art,display,edge,around,roof,curtain,rack,retail,plaque,lobbyGlass,gradeBay}=kit(k,b,lod)
 const silver=0x9ba7b2,blue=0x243640,iron=0x191f24,steelBlue=0x526674
 const base=[[-13.68,29.73],[22.5,29.65],[22.39,-29.22],[2.83,-26.39],[2.83,-29.73],[-13.33,-29.7],[-13.33,-24.55],[-22.46,-24.54],[-22.42,.18],[-13.72,.17]]
 const upper=[...base.slice(0,7),[-21.41,-24.53],[-18.43,.16],base[9]]
 const fold=[base[0],[20.06,26.33],[21.05,-5.47],[22.4,-24.56],...upper.slice(2)]
 const crown=[...fold.slice(0,9),base[9]]
 const spot=(id,u=0,U=1)=>{
   const [x,y,w,h]=fifthCards[id],offset=id<4?1:id===11?2:id===4?3:0
   return [offset+(x+2.5+u*(w-5))/1024,offset+(x+2.5+U*(w-5))/1024,1-(y+h-2.5)/1024,1-(y+2.5)/1024]
 }
 const face=(x,y,z,w,h,id,u,U)=>surface(x,y,z,w,h,m.fifth,...spot(id,u,U))
 // A sloping upper edge is part of the cabinet, not a rectangular
 // screen overlaid with a triangular patch. Glass lives behind it.
 function unit(a,b,base,L,R,id,u=0,U=1,tag=false){
   edge(a,b,w=>{
     const [lo,hi,x,y]=spot(id,u,U),d=.512
     const positions=[-w/2,base,0,w/2,base,0,w/2,R,0,-w/2,L,0]
     const screen=new T.BufferGeometry()
     screen.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     screen.setAttribute('uv',new T.Float32BufferAttribute([lo,x,hi,x,hi,y,lo,y],2))
     screen.setIndex([0,1,2,0,2,3]);screen.computeVertexNormals();k.add(screen,m.fifth)
     const lip=positions.map((q,i)=>i%3===2?-d:q)
     const shell=new T.BufferGeometry()
     shell.setAttribute('position',new T.Float32BufferAttribute(positions.concat(lip),3))
     // At the folded return the next display already seals this edge.
     // A second cap would lie exactly over 512 mm of its LED surface.
     const sides=[4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7]
     if(u===0)sides.push(0,3,7,0,7,4)
     if(U===1)sides.push(2,1,5,2,5,6)
     shell.setIndex(sides)
     shell.computeVertexNormals();k.add(shell,iron)
     if(!far){
       Hbar(0,base-.123,-.31,w,.237,.597,steel)
       box(0,(L+R)*.5+.071,-.26,hypot(w,L-R),.14,.621,iron,0,0,Math.atan2(R-L,w))
       for(let s of signs)if(s<0?u<=0:U>=1){
         const H=(s<0?L:R)-base
         Vbar(s*(w*.5+.055),base+H*.5,-.212,.115,H+.11,.507,iron)
       }
       if(tag){
         box(0,base-.437,-.243,4.324,.557,.641,iron)
         face(0,base-.437,.094,3.635,.506,9)
       }
       if(near){
         const n=ceil(w/2.431)
         for(let j=0;j<n;j++)box((j+.5)*w/n-w/2,base-.119,-.562,.121,.091,.713,alum)
       }
     }
   })
 }
 function avenueDisplays(){
   const start=[24.21,-23.225],point=[24.21,-30.743],end=[12.015,-28.98]
   const bend=940/(940+1540)
   unit(start,point,6.247,28.246,31.447,0,0,bend)
   unit(point,end,6.247,31.447,27.285,0,bend,1,true)
   const rear=[21.631,-5.618],front=[25.949,-5.618],finish=[25.949,-22.408]
   const turn=540/(2100+540)
   unit(rear,front,6.466,17.515,17.515,1,0,turn)
   unit(front,finish,6.466,17.515,17.515,1,turn,1,true)
   unit([11.727,-30.648],[-2.981,-30.648],6.222,16.536,16.536,2,0,1,true)
   unit([-3.432,-30.672],[-13.668,-30.672],6.193,16.507,16.507,3,0,1,true)
   if(!far){
     box(24.103,11.969,-14.143,2.573,11.078,15.978,iron)
     box(23.112,17.041,-25.938,1.057,21.426,6.579,iron)
     box(17.902,16.998,-28.488,12.227,21.045,1.335,blue,.144)
     box(3.767,11.35,-28.962,15.634,10.523,1.859,iron)
     group(23.59,0,-24.785,PI/2,()=>rack(6.309,6.11,27.8,-.351))
     group(18.176,0,-28.979,PI+.143,()=>rack(11.748,6.155,27.32,.036))
     for(let j=-4;j<=4;j++){
       box(24.073,6.264,-13.899+j*1.886,3.234,.163,.188,silver)
       box(24.021,17.589,-13.811+j*1.881,3.234,.136,.187,iron)
     }
     for(let j=-5;j<=5;j++)box(-.211+j*2.171,6.021,-29.418,.171,.134,2.054,silver)
     for(let j=0;j<4;j++){
       const x=2.635+j*2.36
       rod(x,16.399,-30.053,x,13.881,-27.187,.082,iron,6)
     }
   }
 }
 function posts(){
   // A slender advertising blade can be seen edge-on against the sky
   // above the return. Its open steel core stays legible from either street.
   const x=23.217,z=-21.647,y=17.873,Y=106.183,width=3.154
   for(let s of signs){
     box(x,y+(Y-y)*.5,z+s*(width*.5-.114),1.697,Y-y,.221,iron)
     if(!far){
       box(x+.751,(Y+y)*.5,z+s*(width*.5-.118),.163,Y-y,.201,silver)
       box(x+.876,(Y+y)*.5,z+s*(width*.5-.118),.073,Y-y,.044,light)
     }
   }
   box(x-.738,(Y+y)*.5,z,.282,Y-y,width-.427,steel)
   if(!far)for(let j=0;j<21;j++){
     const v=y+(j+.5)*(Y-y)/21
     box(x+.316,v,z,.091,4.557,.161,silver,0,Math.atan2((j%2?1:-1)*2.891,3.619))
     box(x+.038,v+1.661,z,1.389,.109,width-.337,iron)
   }
   group(x+.928,0,z,PI/2,()=>{
     for(let j=0;j<7;j++){
       const h=(Y-y)/7
       box(0,y+(j+.5)*h,-.188,width-.243,h-.052,.337,iron)
       face(0,y+(j+.5)*h,.024,width-.297,h-.147,11)
     }
   })
   box(x,Y+.177,z,1.995,.382,width+.091,steel)
 }
 function bay(x,w,kind,sign){
   gradeBay(x,w,()=>group(x,0,0,0,()=>{
     const count=Math.max(3,round(w/2.026)),d=w/count,darkshop=sign===7,office=sign===5
     if(far){surface(0,2.636,0,w,5.622,glass);return}
     const frame=darkshop?0x1a1615:office?0x525362:0x3d4148
     for(let j=0;j<count;j++){
       const X=(j+.5)*d-w*.5,door=Math.abs(j-(count-1)*.5)<1
       lobbyGlass(X,2.117,near&&!door&&sign===8?-.985:-.194,d+.014,4.557,kind,j,count)
       if(near)surface(X,2.11,.019,d-.061,4.559,m.retail.pane)
       Vbar(X-.5*d,2.161,.123,.132,4.637,.22,frame)
       Hbar(X,3.454,.127,d,.083,.229,frame)
       box(X,.109,.079,d-.137,.222,.266,steel)
       if(near){
         box(X,4.263,.369,d-.122,.057,.361,frame)
         box(X,4.224,.397,d-.48,.037,.074,white)
         if(door){
           Vbar(X,1.764,.142,.049,3.444,.147,silver)
           for(let s of signs){
             box(X+.127*s,1.353,.266,.033,.939,.052,silver)
             for(let h of [.903,1.803])box(X+.127*s,h,.225,.052,.061,.162,alum)
           }
           box(X,.031,.293,d-.126,.049,.671,silver)
         }else{
           box(X,.268,.152,d-.141,.166,.07,iron)
           if(sign===8){
             box(X,.384,-.566,d*.872,.694,.695,0xd1d0c9)
             const colors=[0x834e59,0xf0b452,0x85cdbd,0xa3a4c3,0xdf5743,0xe9ddd1]
             for(let level=0;level<3;level++){
               const y=.762+.563*level
               box(X,y,-.579,d*.866,.045,.433,silver)
               box(X,y-.031,-.365,d*.836,.029,.052,light)
               for(let n=-1;n<=1;n++){
                 const x=X+n*d*.246,r=(j+level+n+1)%6
                 box(x,y+.197,-.563,d*.205,.343,.309,colors[r])
                 if(!k.eco){
                   box(x,y+.279,-.393,.172,.093,.032,0xe5e1d9)
                   box(x,y+.357,-.557,d*.214,.048,.321,0xf2ede0)
                 }
               }
             }
             if(j%3===1)face(X,2.679,-.294,d*.693,.424,8)
           }else if(darkshop&&j%2===0){
             box(X,2.041,.058,d*.812,1.667,.092,iron)
             face(X,2.073,.116,d*.742,1.115,10,0,.493)
             face(X,1.345,.116,d*.747,.251,7)
           }
         }
       }
     }
     Vbar(w*.5-.019,2.161,.123,.119,4.634,.22,frame)
     box(0,4.962,.089,w-.019,1.268,.531,darkshop?iron:office?0x373238:0x757e88)
     if(sign===8){
       box(0,4.966,.382,Math.min(w-.21,4.76),1.206,.178,0xb81d28)
       face(0,4.964,.488,Math.min(w-.369,3.662),1.17,8)
       if(near&&w>12)for(let j=-1;j<=1;j+=2){
         const X=j*(w*.5-1.138)
         box(X,3.738,.538,1.534,.706,.14,0xb41124)
         face(X,3.739,.631,1.433,.536,8)
       }
     }else if(sign===5){
       box(0,5.277,1.09,w-.244,.841,2.784,0x34292b)
       face(0,5.27,2.506,w-.662,.732,5)
       for(let side of signs){
         group(side*(w*.5-.101),0,1.109,side*PI*.5,()=>face(0,5.263,0,2.617,.741,6))
         for(let Y of [4.88,5.702])Hbar(0,Y,2.508,w-.212,.044,.146,brass)
         for(let x of [1.076,3.31,5.626])if(x<w/2){
           box(side*x,4.845,1.406,1.417,.047,.109,light)
           rod(side*x,5.716,2.355,side*x,7.969,.28,.036,alum,5)
         }
       }
     }else if(sign===7){
       box(0,4.998,.832,w-.097,1.283,1.878,iron)
       face(0,4.984,1.798,Math.min(w-.786,9.943),1.116,7)
       for(let j=0;j<2;j++)Hbar(0,4.31+j*1.363,1.672,w-.133,.058,.232,brass)
       if(near)for(let j=0,n=ceil(w/.437);j<n;j++)box((j+.5)*w/n-w*.5,4.337,1.559,.102,.072,.119,light)
     }else plaque(0,4.976,.383,Math.min(w-.38,10.68),1.071,'train')
   }))
 }
 function restaurant(w){
   // The 41st Street return. Slatted metal and paired lightboxes
   // wrap the corner under a neon blade on its cross-braced post.
   group(-w*.5+9.796,0,0,0,()=>{
     box(0,12.031,.261,19.414,12.399,.293,iron)
     face(0,16.221,.462,18.933,3.728,10)
     for(let j=-2;j<=2;j++){
       const X=j*3.719
       box(X,10.121,.567,3.529,7.719,.188,0x522a12)
       if(j===0)group(X,10.117,.694,0,()=>{
         k.frame().multiply(new T.Matrix4().makeRotationZ(PI/2))
         face(0,0,0,7.528,2.991,7)
       })
       else{
         surface(X,10.105,.694,3.381,7.542,m[3],192,192.25,0,.25)
         if(!far)for(let n=0;n<3;n++)Vbar(X+.829*(n-1),10.112,.741,.037,7.562,.092,silver)
       }
       if(!far){
         for(let side of signs)Vbar(X+side*1.796,10.143,.807,.054,7.968,.134,brass)
         box(X,6.126,.701,2.652,.046,.197,light)
       }
     }
     if(far)return
     group(-8.241,0,1.86,-.162,()=>{
       box(0,21.681,0,2.681,24.086,1.344,iron)
       for(let s of signs){
         Vbar(1.251*s,21.698,.687,.054,23.919,.136,alum)
         box(0,21.681+s*11.948,0,2.82,.374,1.601,steel)
         if(near)for(let j=0;j<8;j++){
           const y=11.101+j*3.011
           box(s*.979,y,-1.443,.141,.169,1.949,steel)
           rod(s*.988,y+1.232,-.567,s*.988,y,-2.311,.044,silver,5)
         }
       }
       // Rotate the restaurant lettering into the narrow vertical blade.
       group(0,21.431,.709,0,()=>{
         k.frame().multiply(new T.Matrix4().makeRotationZ(PI/2))
         face(0,0,0,16.926,2.168,7)
       })
       for(let end of signs){
         const y=21.449+end*10.072
         rod(0,y,.68,0,y,.841,1.046,0x65905e,19)
         rod(0,y,.833,0,y,.879,.956,iron,19)
         k.sphere(0,y,.904,.19,.461,.113,red)
         for(let s of signs){
           rod(.093*s,y+.217,.908,.393*s,y+.458,.918,.057,red,5)
           k.sphere(.479*s,y+.472,.923,.227,.245,.106,red)
           for(let j=-1;j<=1;j++)rod(.11*s,y-.093+j*.181,.926,.439*s,y-.184+j*.149,.923,.029,red,5)
           k.sphere(s*.11,y-.462,.916,.138,.117,.062,red)
         }
       }
     })
   })
 }
 function grade(w,i){
   if(i===1){
     bay(-w*.5+9.959,19.918,1,7)
     bay(-w*.5+26.457,13.078,4,5)
     bay(-w*.5+36.145,6.298,6,8)
     bay(19.647,w-39.294,6,8)
     restaurant(w)
     const entrance=-w*.5+26.457
     box(entrance,11.269,.464,12.996,11.064,.824,silver)
     face(entrance,11.277,.908,12.614,10.668,4)
     if(!far){
       for(let j=-4;j<=4;j++)Vbar(entrance+j*1.494,11.309,.962,.071,10.893,.113,frameColor(j))
       for(let j=-3;j<=3;j++)Hbar(entrance,11.269+j*1.492,.971,12.817,.071,.099,steel)
       Hbar(entrance,16.913,.517,13.147,.146,1.454,silver)
     }
   }else if(i===2)bay(0,w,6,8)
   else if(i===4){
     bay(-w*.5+4.39,8.78,4,0)
     if(!far)group(4.39,0,0,0,()=>retail(w-8.78,['books']))
     else surface(4.39,2.719,0,w-8.78,5.74,glass)
   }else if(i===0){
     bay(w*.5-6.793,13.586,1,7)
     if(!far)group(-6.793,0,0,0,()=>retail(w-13.586,['service','deli']))
     else surface(-6.793,2.722,0,w-13.586,5.729,glass)
     box(w/2-7.517,9.291,.33,14.578,6.811,.426,steel)
     face(w/2-7.517,9.288,.577,14.295,6.376,10)
   }else if(!far&&w>7.6)retail(w,i===6?['books']:['service'])
   else surface(0,2.69,0,w,5.691,glass)
   box(0,5.677,.041,w-.026,.228,.402,steelBlue)
 }
 const frameColor=j=>j%2===0?steel:alum
 function skin(loop,lo,hi,levels,ground=false){
   around(loop,(w,i)=>{
     if(ground)grade(w,i)
     const flat=lo>=159,step=(hi-lo)/levels,wide=w>12&&i<6
     if(w<.55)return
     if(flat){
       surface(0,(lo+hi)*.5,0,w,hi-lo,steelBlue)
       for(let j=0;j<levels;j++)Hbar(0,lo+step*(j+.932),.153,w,.138,.346,alum)
       return
     }
     curtain(w,lo,hi,Math.max(2,round(w/1.571)),levels,i===4||i===5?5:4)
     if(wide){
       // A diagonal in the reflective spandrels echoes the angle of
       // Broadway one block to the east. The silver strips grow or
       // recede continuously as they rise through the tower setbacks.
       for(let j=0;j<levels;j++){
         const h=lo+step*(j+.777)
         const first=i===1?Math.min(w-.88,Math.max(.18,w*.378+(h-52)*.168)):0
         const width=i===1?w-first-.182:Math.max(.41,Math.min(w-.294,w*.279+(h-71)*.144))
         if(h<17.759||width<.358)continue
         const x=-w*.5+first+width*.5
         Hbar(x,h,.193,width,.875,.144,silver)
         if(!far){
           Hbar(x,h-.53,.202,width,.123,.164,steel)
           Hbar(x,h+.577,.205,width,.102,.163,alum)
         }
       }
     }
     Vbar(-w*.5+.089,(lo+hi)*.5,.174,.208,hi-lo,.371,i===1?iron:silver)
     if(!far&&wide&&i===1)for(let j=1;j<w/7.671;j++)Vbar(w*.5-j*7.661,(lo+hi)*.5,.18,.067,hi-lo,.312,steelBlue)
   })
   roof(loop,hi,steel)
 }
 skin(base,5.817,37.5,7,true)
 skin(upper,37.5,106,15)
 skin(fold,106,142.1,8)
 skin(crown,142.1,159,4)
 const fin=[[-4.62,10.42],[-13.71,10.45],[-13.68,29.73],[20.06,26.33],[21.05,-5.47],
    [22.4,-24.56],[22.39,-29.22],[12.78,-27.83],[11.95,-2.77],[-3.31,-2.81],[-2.39,-25.62]]
 const roofline=[[-4.114,-1.936],[-5.36,28.89],...fin.slice(3)]
 const crest=[[-3.1,-26.28],[-4.12,-1.94],[11.91,-1.91],[11.31,16.69],[-4.85,16.16],...roofline.slice(1)]
 skin(fin,159,162.9,1)
 skin(roofline,162.9,167.4,1)
 skin(crest,167.4,171.5,1)
 if(!far){
   serviceWell(k,3.492,7.535,167.431,3,3,near)
   serviceWell(k,4.843,-13.725,159.013,3,4,near)
   rooftopRun(k,-10.953,-5.891,8.655,159.022,near)
   for(let j=0;j<7;j++){
     let z=-21.833+j*6.775
     box(16.718,171.925,z,4.271,.837,4.869,0x4f575a)
     for(let s of signs)rod(16.718+s,172.278,z,16.718+s,172.779,z,.869,steel,9)
   }
   edge(crest[0],crest[1],w=>{
     for(let s of signs)Hbar(0,169.429+s*1.821,.188,w,.092,.303,silver)
   })
 }
 avenueDisplays()
 posts()
}
function knickerbocker(k,b,lod){
 const live=lod===0&&window.CloudRooms,updated=!!window.CloudRooms
 const {Vbar,Hbar,flush,T,box,rod,group,near,far,m,glass,light,white,surface,edge,around,roof,form,curtain,retail,plaque,lobbyGlass}=kit(k,b,lod)
 const stone=0xd6c6ae,shade=0x887968,trim=0xefe2ca,brick=near?k.finish('redbrick'):0x854634
 const copper=0x537770,patina=0x6d9086,frame=0x322b27,black=0x242427
 const boundary=[[-28.26,-29.7],[-19.39,0],[13.1,0],[13.1,10.9],[22.87,10.9],[22.81,29.73],[28.27,29.73],[28.27,-29.7]]
 const body=[boundary[0],boundary[1],[28.27,0],boundary[7]]
 const ridge=updated?[[-24.319,-26.316],[-16.148,-.462],[27.761,-.462],[27.761,-26.316]]:[[-24.17,-26.23],[-17.08,-3.65],[24.71,-3.65],[24.71,-26.23]]
 const low=10.53,high=45.86,step=(high-low)/10
 function sloped(a,b,c,d,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
   g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();k.add(g,material)
 }
 for(let i=0;i<4;i++){
   const j=(i+1)%4,P=(p,y)=>[p[0],y,p[1]]
   sloped(P(body[i],high),P(body[j],high),P(ridge[j],57.33),P(ridge[i],57.33),copper)
 }
 roof(ridge,57.34,0x6e716b)
 if(updated&&!live){
   box(5.83,59.437,-11.634,37.711,4.147,11.292,0x4d5658)
   box(4.96,61.594,-11.746,38.147,.238,11.481,0x90897e)
   box(9.358,63.24,-12.566,7.22,3.368,5.931,0x67625e)
   if(!far){
     box(4.77,59.371,-17.377,38.11,3.906,.324,0x304628)
     box(5.621,58.997,-17.567,3.042,2.857,.175,glass)
     box(-12.859,59.174,-11.602,.272,3.655,11.539,0x304628)
     for(let x of [-19.735,20.011])box(x,57.811,-26.182,6.013,.807,.244,patina)
     for(let x of [-16.054,-9.643,-3.22,3.28,9.674])box(x,57.768,-21.226,3.486,.626,.765,0x835a3a)
   }
 }else if(!updated){
 box(2,58.23,-14.27,32,1.77,12.84,0x6a6158)
 box(6.16,61.27,-13.44,17.11,5.28,7.72,0x928678)
 box(12.26,65.39,-13.74,4.53,2.95,5.68,0x5b4e43)
 box(12.26,66.98,-13.74,4.82,.272,5.91,0x746359)
 // Low roof terrace and the mechanical enclosure set back behind it.
 // Taller corner pavilion caps frame the W 42nd Street mansard.
 for(let s of signs){
   const x=s<0?-16.62:18.41
   box(x,57.624,-22.01,11.16,.581,7.53,copper)
   box(x,57.941,-22.01,11.36,.177,7.76,patina)
   if(!far){
     for(let j=0;j<17;j++)box(x-5.47+j*.684,58.314,-25.844,.069,.812,.084,frame)
     for(let y of [58.297,58.682])box(x,y,-25.838,11.09,.064,.066,frame)
     for(let t of signs)rod(x+5.41*t,57.895,-25.821,x+5.41*t,59.278,-25.821,.089,copper,7)
   }
 }
 for(let i=0;i<6&&!far;i++){
   const x=-11.24+i*2.062
   rod(x,59.18,-11.44,x,59.68,-11.44,.883,steel,12)
 }
 if(!far){
   box(1,57.412,-23.21,18.24,.138,5.777,0x8f7558)
   for(let i=0;i<5;i++){
     const x=-5.99+i*3.43
     box(x,57.94,-24.36,.084,.92,.088,frame)
     box(x,58.382,-24.36,1.27,.126,.701,0x302923)
     box(x,57.774,-25.35,2.44,.643,.536,0x443c30)
     if(near){
       for(let t of signs){
         box(x+t*.977,57.776,-24.41,.497,.112,.482,brass)
         box(x+t*.977,57.605,-24.41,.086,.283,.107,frame)
         k.sphere(x+t*.52,58.182,-25.35,.588,.313,.277,0x4b5733)
       }
     }
   }
   for(let j=0;j<11;j++)box(-2.27+j*1.638,61.48,-17.389,1.384,3.983,.122,steel)
   for(let j=0;j<15;j++)box(6.05,59.681+j*.241,-17.517,17.16,.066,.179,alum)
   for(let j=0;j<6;j++)box(12.24,64.67+j*.299,-16.658,4.313,.127,.124,shade)
   for(let j=0;j<14;j++)box(-12.951+j*2.117,58.548,-20.809,1.932,1.466,.116,glass)
 }
 }
 // Follow the original annex outline. Build only the exposed returns,
 // facing outwards. The old inward-facing closed boxes included a false
 // party wall across the main hotel's south windows.
 const court=[boundary[2],boundary[3],[28.27,10.9],[28.27,0]]
 const tail=[boundary[4],boundary[5],boundary[6],court[2]]
 const side=(p,q,y,Y,material)=>edge(p,q,w=>surface(0,(y+Y)*.5,0,w,Y-y,material))
 side(court[0],court[1],-.1,34.04,0x874a37)
 side(court[1],tail[0],-.1,34.04,0x874a37)
 side(tail[0],court[2],28.91,34.04,0x874a37)
 side(court[2],court[3],-.1,34.04,0x874a37)
 for(let j=0;j<3;j++)side(tail[j],tail[j+1],-.1,28.91,0x694538)
 roof(court,34.04,steel);roof(tail,28.91,steel)
 edge(boundary[5],boundary[6],w=>{
   curtain(w,4.58,28.43,2,7,2,.04)
   box(0,4.62,.144,w,.275,.392,stone)
   box(0,28.54,.163,w+.19,.641,.44,trim)
   if(!far){
     lobbyGlass(0,2.22,.065,w*.73,4.48,7)
     box(0,3.96,.129,w-.23,.51,.251,black)
     plaque(0,3.96,.267,3.1,.362,'service')
   }
 })
 around(body,(w,i)=>{
   if(i===1||i===2){
     curtain(w,-.12,high,round(w/3.81),13,2)
     if(near)for(let y of [low,high-7.21,high])Hbar(0,y,.075,w,.181,.196,shade)
     return
   }
   const north=i===3,n=north?15:9,B=w/n,P=north?4:2
   if(far){
     curtain(w,.01,high,n,12,2)
     for(let y of [low,high-7.13,high])box(0,y,.16,w,.62,.48,trim)
     return
   }
   const metal=0x3f3c39
   if(!live){
   if(north)retail(w,[['service',.84],['knick',1.44],['cloud',1.22],['newyork',1.63],['jake',1.12]])
   else retail(w,[['jake',1.11],['gift',1.51],['newyork',1.34]])
   surface(0,8.07,-.066,w,5.04,glass)
   for(let j=0;j<=n;j++){
     const x=(j-n*.5)*B
     box(x,8.01,.073,.37,4.85,.358,stone)
     if(near){
       for(let l=0;l<6;l++)flush(x,5.92+l*.738,.106,.473,.679,.364,stone)
       if(j<n){
         const c=x+.5*B
         Vbar(c,8.19,.051,.087,4.22,.124,metal)
         Hbar(c,9.24,.074,B-.49,.087,.117,metal)
         for(let l=0;l<9;l++){
           const t=(l+.5)*PI/9
           box(c+(B*.5-.319)*cos(t),8.738+1.274*sin(t),.136,.539,.131,.208,stone,0,0,t+PI*.5)
         }
       }
     }
   }
   if(north){
     const center=w*(1.56/6.25-.5)
     group(center,0,0,0,()=>{
       box(0,3.831,1.161,8.787,.237,2.38,black)
       box(0,3.938,2.312,8.832,.591,.211,black)
       plaque(0,3.925,2.447,6.77,.489,'knick')
       for(let a of signs){
         box(a*4.36,3.931,1.28,.147,.584,2.16,black)
         rod(a*4.011,4.17,2.23,a*4.011,5.47,.174,.027,brass,6)
         for(let d=0;d<4&&near;d++)box(a*(.52+d*1.016),3.694,1.21,.072,.053,1.92,light)
       }
     })
   }
   }
   if(live){
     // Leave real through-openings to the fourth-floor restaurant and
     // the corner suite, with solid backing for the other guest floors.
     for(let [y,Y]of [[low,14.628],[16.897,39.357],[41.631,high]])box(0,(y+Y)*.5,-.205,w,Y-y,.404,brick)
     for(let [r,y]of [[1,15.763],[8,40.493]])for(let j=0;j<=n;j++){
       const flank=j===0||j===n,D=(B-1.794)*(flank?.5:1)
       box((j-n*.5)*B+(flank?(j?-1:1)*D*.5:0),y,-.209,D,2.285,.413,brick)
       if(j<n&&r===8&&!(north?j>=10:j<4))box((j+.5-n*.5)*B,y,-.211,1.823,2.282,.401,brick)
     }
   }else if(near)box(0,(low+high)*.5,-.205,w,high-low,.404,brick)
   else curtain(w,low,high,n,10,2)
   for(let j=0;j<=n;j++){
     const x=(j-n*.5)*B
     const outer=j<=P||j>n-P
     if(j===P||j===n-P||j===0||j===n){
       flush(x,28.16,.092,.426,34.31,.247,shade)
       if(near)for(let h=0;h<35;h++){
         flush(x,11.194+h*.981,.211,h%2?.69:.936,.882,.266,h%2?0xcfb89f:stone)
       }
     }
     if(j===n)continue
     const X=x+B*.5
     if(near){
       for(let r=0;r<10;r++){
         const y=low+step*(r+.48),W=Math.min(B*.68,1.76),H=r===0?2.58:2.215
         const cap=r===0||r===7||r===9
         const D=outer?.132:.083
         if(!live||r!==1&&!(r===8&&(north?j>=10:j<4))){
           flush(X,y,.024,W+.27,H+.222,.101,frame)
           surface(X,y,.089,W,H,glass)
         }else{
           for(let s of signs)Vbar(X+s*.874,y,.019,.094,H+.087,.141,frame)
         }
         Hbar(X,y+.136,D+.038,W,.082,.106,frame)
         Vbar(X,y,D+.037,.079,H,.102,frame)
         flush(X,y-H*.5-.079,D,W+.418,.191,.388,stone)
         flush(X,y+H*.5+.098,D,W+.268,.177,.218,cap?trim:stone)
         if(cap||outer){
           for(let s of signs)Vbar(X+s*(W/2+.105),y,D,.152,H+.22,.208,stone)
           flush(X,y+H*.5+.181,D+.107,.284,.344,.225,trim)
         }
         if(r===0||r===8){
           for(let s of signs)box(X+s*.806,y-H*.5-.236,.268,.186,.394,.356,shade)
           box(X,y-.37,.443,W+.217,.058,.092,metal)
           for(let a=-4;a<=4;a++)box(X+a*.224,y-.797,.444,.036,.795,.049,metal)
         }
       }
     }
     // Paired rows of dormers stand in front of the sloping copper roof.
     for(let level=0;level<2;level++){
       const z=-.595-level*1.366,Y=48.39+level*4.19
       box(X,Y,z-.697,level?1.49:1.929,level?2.23:3.14,1.571,level?patina:stone)
       surface(X,Y,z+.124,level?1.12:1.48,level?1.718:2.474,glass)
       box(X,Y,z+.163,.081,level?1.738:2.499,.096,metal)
       const cap=Y+(level?1.154:1.657)
       box(X,cap,z-.046,level?1.568:2.156,.185,.691,level?patina:trim)
       if(near&&!level)for(let side of signs)box(X+side*.527,cap+.289,z+.084,1.197,.216,.348,stone,0,0,-side*.384)
     }
     if(near)for(let l=-1;l<=1;l++){
       const xx=X+l*B*.271
       box(xx,51.61,-1.707,.049,11.811,.128,patina,0,-.299,0)
       box(xx,45.478,.416,.328,.619,.553,trim)
     }
   }
   for(let [y,h,d] of [[5.55,.295,.334],[10.47,.463,.518],[10.78,.151,.714],[14.126,.268,.433],[38.801,.313,.465],[42.55,.324,.417],[45.84,.373,.938],[46.172,.217,.742]]){
     box(0,y,d*.42,w+.061,h,d,stone)
     if(near)box(0,y-h*.54,d*.46,w+.075,.071,d+.039,shade)
   }
   if(!updated)box(0,57.426,-3.337,w-6.41,.413,.585,patina)
 })
 if(live)live.build(k,b)
}
window.Landmarks||={}
for(let [name,id,draw] of [
 ['times','1022581',one],['paramount','1024706',paramount],['astor','1024714',astor],
 ['broadway1500','1022610',studio],['bowtie','1022624',bowtie],
 ['threeTimes','1024686',three],['fourTimes','1085682',four],['fiveTimes','1024656',five],
 ['sevenTimes','1086069',seven],['knickerbocker','1022579',knickerbocker]
]){
 // The optional Bow Tie retail block supplies its own floor plan and
 // cabinet geometry. Offline QA may enumerate the district files in
 // alphabetical order, before this compatibility fallback is read.
 if(name==='bowtie'&&window.Landmarks.bowtie?.walk)continue
 window.Landmarks[name]={bins:[id],north:29,phased:true,phaseMid:true,phaseFar:true,
   ...(name==='fiveTimes'?{init:prepareFive}:{}),build(k,b,lod=0){
   k.group(b.x,0,b.z,b.ry,()=>{
     // Keep a foundation below the storefront datum on a sloping sidewalk.
     if(lod===0&&b.poly){
       const c=cos(b.ry),s=sin(b.ry)
       const points=b.poly.map(([x,z])=>[(x-b.x)*c-(z-b.z)*s,(x-b.x)*s+(z-b.z)*c])
       const base=k.height?.(b.x,b.z)||0
       for(let i=0;i<points.length;i++){
         const [x,z]=points[i],[X,Z]=points[(i+1)%points.length],w=hypot(X-x,Z-z)
         const d=k.height?Math.min(0,k.height(...b.poly[i])-base,k.height(...b.poly[(i+1)%points.length])-base):0
         if(w>.035)k.box((x+X)*.5,-1.12+d,(z+Z)*.5,w+.026,2.27,.143,dark,Math.atan2(z-Z,X-x))
       }
     }
     prepareSquare(k,lod)
     if(lod===0&&(name==='astor'||name==='paramount'||name==='broadway1500'))preparePromenade(k)
     if(name==='times'&&!k.shared.skywalkLabels)k.phases(()=>window.OneTimesSky?.prepare?.(k))
     if(name==='fiveTimes')fiveFilm(k)
     k.phases(function squareMassing(){
       if(lod!==0)return draw(k,b,lod)
       const shops=[]
       draw(k,{...b,[shopping]:shops},lod)
       k.phases(...shops)
     })
   })
 }}
}
// Also support alphabetical loading in the geometry tests.
if(window.OneTimesSky)Object.assign(window.Landmarks.times,window.OneTimesSky.place)
if(window.ParamountClub)Object.assign(window.Landmarks.paramount,window.ParamountClub.place)
if(window.MinskoffHouse)Object.assign(window.Landmarks.astor,window.MinskoffHouse.place)
window.Landmarks.astor.exteriorVendors=[operator(sidewalkCart)]
// Under the 44th Street return, served from behind the rear bar.
window.Landmarks.paramount.exteriorVendors=[
  {x:-2.26,z:-28.761,y:.09,yaw:PI,counter:1.002,reach:.379,indoor:true},
  {x:-17.981,z:-28.761,y:.09,yaw:PI,counter:1.024,reach:.371,indoor:true}
]
window.Landmarks.astor.walls=[sidewalkCart.concat([2.788,1.256]),...astorPosts.map(([x,z])=>[x,z,0,.281,.281])].map(plazaWall)
if(window.CloudRooms)Object.assign(window.Landmarks.knickerbocker,window.CloudRooms.place)
if(window.ThreeCorner)Object.assign(window.Landmarks.threeTimes,window.ThreeCorner.site)
// Seventh Avenue frame with the city footprint of each low building.
// Both sit on a shallow, walkable field of dark precast paving.
const plazaPads=[
 [[-14.14,-119.71],[7.53,-119.71],[14.41,-77.55],[14.41,-59.54],[-14.14,-59.54]],
 [[-14.06,-197.15],[-5.62,-197.15],[1.94,-149.33],[8.78,-139.52],[-14.06,-139.52]],
 [[-14.04,-39.72],[16.97,-39.72],[18.26,-22.53],[-14.04,-22.53]]
]
// Precast planks run along Broadway. A fine mineral texture supplies the
// exposed aggregate, a much larger one locates contact dirt beneath fixed
// furnishings. The joints and bevels are antialiased in physical metres.
function granite(k){
  const page=k.shared.squareLed
  if(page.stone)return page.stone
  const T=k.T,r=k.rng(201766)
  const t=k.tex(640,640,(c,w,h)=>{
    const img=c.createImageData(w,h),a=img.data
    // Distribute the CPU texture paint across work slices. No material
    // from a cancelled, half-drawn plaza enters the shared page.
    for(let row=0;row<h;row+=24)k.phases(function graniteRow(){
      for(let i=row*w*4,end=Math.min(row+24,h)*w*4;i<end;i+=4){
         const grit=r(),mineral=r(),chalk=grit<.066
         const v=120+(r()+r()-1)*28+(chalk?39+mineral*37:grit>.873?-18-mineral*25:0)
         a[i]=v+(chalk?7:3);a[i+1]=v+1;a[i+2]=v-.4+(mineral-.5)*8;a[i+3]=255
      }
    })
    k.phases(function grainDetail(){
      c.putImageData(img,0,0)
      // Fine flecks are drawn in the raster before mip generation to
      // keep them from sparkling as the camera moves.
      for(let j=0;j<2373;j++){
        const x=r()*w,y=r()*w,d=r()**4
        c.fillStyle=j%7<3?'#34343764':j%7===4?'#211e1981':'#fffdf5ac'
        c.fillRect(x,y,1.34+d*.95,.67+d*1.64)
      }
      for(let i=0;i<31;i++){
        const x=r()*(w-40)+20,y=r()*(w-40)+20,d=.93+r()**2*6
        c.beginPath()
        for(let j=0;j<=10;j++){
           const a=j*TAU/10,s=d*(.77+r()*.34)
           c.lineTo(x+s*cos(a),y+s*.8*sin(a))
        }
        c.closePath(); c.fillStyle=i%4?'#2520218a':'#d4c9ad8b';c.fill()
        c.strokeStyle='#4a44444f';c.lineWidth=.82;c.stroke()
      }
      for(let i=0;i<59;i++){
        const x=18+r()*(w-36),y=18+r()*(w-36),d=1+r()**2*15
        const g=c.createRadialGradient(x,y,0,x,y,d)
        g.addColorStop(0,'#25242957');g.addColorStop(1,'#3c373100')
        c.fillStyle=g;c.fillRect(x-d,y-d,2*d,2*d)
      }
    })
  },true)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(.361);t.anisotropy=8
  const foot=k.tex(256,1024,(c,w,h)=>{
    c.fillStyle='white';c.fillRect(0,0,w,h)
    c.scale(w/40,h/208)
    c.translate(18,0)
    // Canvas +Y points north on the uploaded texture.
    function block(x,z,a,w,d,strong){
      c.save();c.translate(x,-z);c.rotate(a)
      c.fillStyle=strong?'#0000001b':'#00000013'
      for(let i=0;i<11;i++){
        const q=.008+i*i*.0058
        c.fillRect(-w/2-q,-d/2-q,w+q*2,d+q*2)
      }
      c.restore()
    }
    for(const [x,z,a,len] of benchSites)block(x,z,a,.809,len-.212,true)
    for(const [x,z] of pots)block(x,z,.543,.694,.694,true)
    for(const [x,z,a] of cafes){
       block(x,z,a,1.39,1.42,false)
       block(x,z,a,.414,.414,true)
    }
    block(...kiosk,3.49,5.937,true)
    block(...snacks,2.58,1.09,true)
    for(const [x,z] of plazaPosts)block(x,z,0,.24,.24,false)
    block(-10.409,-69.415,.123,6.371,12.76,true)
    block(-7.077,-32.581,0,8.918,14.163,true)
  },true)
  foot.colorSpace=T.NoColorSpace
  const stone=new T.MeshStandardMaterial({map:t,roughness:.783})
  stone.customProgramCacheKey=()=>'ts-square-stone-3'
  stone.onBeforeCompile=s=>{
     s.uniforms.tsFoot={value:foot}
     s.fragmentShader=`
       uniform sampler2D tsFoot;
       float tsHash(vec2 v){
         vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
         p+=dot(p,p.yzx+33.33);
         return fract((p.x+p.y)*p.z);
       }
     `+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 tsM=vMapUv/.361;
       vec2 tsB=tsM*vec2(4.,1.);
       vec2 tsId=floor(tsB);
       float tsRandom=tsHash(tsId),tsR=tsHash(tsId+vec2(87.,22.));
       vec2 tsF=fract(tsB)-.5;
       vec2 tsD=(.5-abs(tsF))*vec2(.25,1.);
       vec2 tsW=max(vec2(.001),fwidth(tsM));
       float tsJ=max(1.-smoothstep(.0034-.5*tsW.x,.0034+.5*tsW.x,tsD.x),1.-smoothstep(.003-.5*tsW.y,.003+.5*tsW.y,tsD.y));
       float tsNear=1.-smoothstep(.019,.186,max(tsW.x,tsW.y));
       vec2 tsN=(1.-smoothstep(vec2(.002),vec2(.009),tsD))*sign(tsF);
       vec3 tsGrit=texture2D(map,vMapUv).rgb;
       float tsWear=texture2D(map,vMapUv*.211+vec2(.34,.66)).g;
       float tsOcclusion=texture2D(tsFoot,(tsM+vec2(18.,208.))/vec2(40.,208.)).r;
       float tsSteel=step(.81,tsR)*(1.-smoothstep(.008,.012+tsW.x,abs(tsF.x)*.25))* (1.-smoothstep(.025,.032+tsW.y,abs(tsF.y)));
       tsSteel*=1.-smoothstep(.016,.07,max(tsW.x,tsW.y));
       float tsFace=.827+.268*tsRandom+.092*tsR;
       float tsScratch=.041*sin(tsM.x*.942+sin(tsM.y*.741))+.067*sin(4.8*tsM.y-2.*cos(tsM.x*2.4));
       vec3 tsTone=tsGrit*vec3(.988,1.01,1.025)*tsFace*(1.+tsScratch+clamp((tsWear-.19)*.815,-.17,.131));
       tsTone*=mix(.953,1.-.684*tsJ+.098*(tsN.x+tsN.y),tsNear);
       diffuseColor.rgb*=mix(tsTone,vec3(.541,.576,.622),tsSteel)*mix(.133,1.,tsOcclusion);
     `).replace('#include <roughnessmap_fragment>',`
       float roughnessFactor=mix(.692+.171*tsR,.283,tsSteel);
     `).replace('#include <normal_fragment_maps>',`
       vec2 tsSlope=(.237*tsN+.014*vec2(tsR-.5,tsRandom-.5))*tsNear;
       normal=normalize(normal+mat3(viewMatrix)*vec3(tsSlope.x,0.,tsSlope.y));
     `)
     k.weather?.bind(s,'stone')
     k.night?.ground(s)
  }
  k.phases(function publishPaving(){t.needsUpdate=true;page.stone??=stone})
  return stone
}
const snacks=[-1.864,-165.579,-PI*.5+.146]
const plazaPosts=[[-13.746,-165.005],[-13.746,-167.794],[-13.746,-169.576],[-13.746,-171.358],
  [-13.746,-149.476],[-13.746,-146.864],[-13.746,-145.107],[-13.746,-143.35],
  [-13.206,-140.399],[-11.376,-140.399],[-9.546,-140.399],[3.601,-140.399],[5.449,-140.399]]
const station=[[-13.54,-62.805],[-7.266,-63.108],[-9.265,-76.293],[-13.24,-75.769]]
const police=[[-11.56,-25.46],[-2.68,-25.52],[-2.81,-39.9],[-11.73,-39.87]]
const kiosk=[-1.46,-89.44,.158]
// The two serve-through windows open onto the quiet ends of the booth.
// Keep the attendants in the 82 cm service aisles, clear of the cooler,
// menu boards and pastry case. Guests wait off the through path.
function standAt(dx,dz,angle,role){
 const [u,v,a]=kiosk,x=u+dx*cos(a)+dz*sin(a),z=v-dx*sin(a)+dz*cos(a),yaw=angle+a
 return role?{x,z,yaw,y:.029,role}:{x,z,yaw,y:.009,counter:1.03,reach:.374}
}
const marketStaff=[standAt(-.237,-2.404,PI),standAt(.237,2.404,0)]
const marketQueue=[standAt(-.29,-3.814,.071,'order'),standAt(-.492,-4.947,-.237,'phone'),
                  standAt(.493,3.749,-2.937,'order')]

const benchSites=[[-12.67,-98.11,.014,10.19],[-7.23,-77.8,.134,5.19],[8.79,-73.22,.152,6.41],
 [-1.46,-110.22,.161,8.26],[-11.96,-158.47,.027,10.18],[-2.916,-148.5,.143,5.2],[.036,-32.47,.202,6.414]]
const pots=[[-12.49,-82.151],[-12.69,-91.848],[-11.463,-105.662],[-12.34,-115.984],
  [-2.56,-103.167],[-3.09,-116.41],[.543,-80.58],[8.66,-82.2],[8.27,-87.314],[5.837,-102.19],
  [-11.89,-146.93],[-11.957,-152.233],[-12.36,-166.426],[-11.97,-184.824],[-11.936,-193.21],
  [-2.18,-159.33],[-.841,-36.557],[.961,-28.37],[13.76,-26.81]]
const cafes=[[-1.678,-97.224,.22],[-.841,-83.725,-.36],[7.724,-94.345,.48],
 [-1.52,-69.173,-.643],[-1.318,-64.576,.417],[-2.23,-154.24,-.382],[-11.98,-173.181,.313],[11.33,-32.53,-.314],
 [-11.724,-169.325,-.244],[-1.269,-73.553,.263],[-1.706,-100.862,.272]]
// Each visitor and chair uses the same angle, independent of streaming
// order. Bench seats face the wider aisle rather than the traffic lane.
const chairAngle=(i,n)=>n*TAU/3+.131+.106*sin(i*13.423+n*5.149)
const benchSide=[1,1,-1,-1,1,-1,1]
const bistroSeats=[7,5,3,6,1,7,3,6,0,0,0]
const seatedBanks=[[.107,.175,.387,.469,.746,.825],[.23,.38,.76],[.113,.251,.395,.794],[.13,.276,.37,.654,.79,.876],[.288,.369,.735,.863],[.145,.296,.65],[.18,.323,.621,.765]]
const plazaGuests=[]
for(const [i,[x,z,a]] of cafes.entries())for(let n=0;n<3;n++){
  if(!(bistroSeats[i]&(1<<n)))continue
  const angle=chairAngle(i,n)+a
  plazaGuests.push([x+.831*sin(angle),z+.831*cos(angle),angle+PI,.49,'diner',i!==4?(n===0?.21:-.24):0])
}
for(const [i,[x,z,a,len]] of benchSites.entries()){
  const s=benchSide[i],row=seatedBanks[i]
  for(const [j,f] of row.entries()){
    const v=(f-.5)*len,side=(j%2===0&&row[j+1]-f<.17?1:j%2===1&&f-row[j-1]<.17?-1:0)
    plazaGuests.push([x+s*.302*cos(a)+v*sin(a),z-s*.302*sin(a)+v*cos(a),a+s*PI*.5-s*side*.092,.469,null,-s*side*.352])
  }
}
// Leave the central walkway and the entrance to the subway clear.
// The photographer and sitter positions are linked in the local frame.
for(const [x,z,u,v,tilt] of [
  [-3.34,-110.9,.86,-106.1,-.104],[.86,-106.1,-3.34,-110.9],[1.57,-106,-3.34,-110.9],
  [-12.32,-109.32,4.85,-47,-.324],[-12.23,-109.99,10,-41],[-8.21,-115.34,-19,-86],
  [6.03,-106.68,-33,-49,-.217],[6.53,-107.54,-11,-61],[.231,-76.83,-20,-113,-.136],
  [.635,-76.18,-14,-105],[7.09,-84.74,-5,-15],[7.4,-84.09,-6,-38],
  [-10.95,-80.65,3.42,-10,-.154],[-11.37,-81.24,-11,-133],
  [-4.45,-68.42,-16,-107],[-4.28,-69.19,-17,-91,-.211],
  [10.55,-62.58,9.02,-66.11,-.032],[9.02,-66.11,10.55,-62.58],[9.75,-66.29,10.55,-62.58],
  [-2.97,-176.89,-5,-45,-.243],[-11.85,-189.1,-3,-131,-.199],[-11.81,-188.28,-10,-140],
  [-11.29,-142.66,-4,-61,-.259],[-11.76,-143.35,-8,-143],[-11.08,-144.09,-11.3,-143],
  [1.8,-145.26,-30,-192],[1.23,-145.8,-7,-204,-.233],
  [1.91,-28.32,-5,-141,-.303],[2.38,-29.01,-42,-39],[14.01,-34.34,-29,-40,-.036],
  [14.4,-33.53,2,-77],[14.3,-32.76,14,-34]
])plazaGuests.push([x,z,Math.atan2(u-x,v-z),0,tilt===undefined?'view':'photo',0,tilt])
function plaza(k,b,lod){
 const {T,box:B,rod:R,group:G,near,far,m,glass,white,red,art,surface,roof,form,around,light,rnd,lobbyGlass,poster,counter}=kit(k,b,lod)
 const y=.029,pewter=0x7e878d,inox=0xb8c2c7,blue=0x1643a5,trim=0x272c34
 if(!far)for(const path of plazaPads)roof(path,y,granite(k))
 // The southern substation has a cobalt fascia continuing over glass,
 // a large steel cap and an illuminated corner return.
 form(police,-.21,3.83,blue)
 around(police,(w,i)=>{
   const end=i%2===0
   if(!far){
      B(0,1.425,.019,w,2.811,.078,glass)
      const n=!near?0:end?6:10
      for(let j=0;j<n;j++){
         const u=w*((j+.5)/n-.5)
         B(u,1.308,.112,w/n-.05,2.459,.074,end&&j>=2&&j<=3?glass:0x152e48)
         if(near){
           B(u-w/n*.5,1.39,.149,.044,2.75,.115,inox)
           B(u,2.337,.17,w/n,.046,.093,alum)
           if(end&&j>=2&&j<=3)B(u+(j===2?1:-1)*.502,1.037,.263,.034,.726,.063,alum)
           else{
             // Tinted vision bands behind the steel fins.
             surface(u,1.599,.158,w/n-.122,.751,glass)
             B(u,.827,.161,w/n-.051,.047,.067,alum)
           }
         }
      }
      if(near)B(0,.157,.151,w-.119,.227,.184,pewter)
      B(0,2.624,.19,w,.238,.193,steel)
      B(0,3.252,.173,w+.182,1.019,.243,blue)
      for(let sy of signs)B(0,3.249+sy*.501,.271,w+.181,.039,.092,white)
   }
   art(0,3.247,.32,end?w-.117:5.39,.819,end?33:41)
   if(!end&&!far)for(let side of signs){
     const x=side*w*.336
     art(x,3.232,.32,3.718,.481,51)
     if(near)for(let j=-4;j<=4;j++)B(x+j*.41,1.273,.216,.027,2.227,.082,pewter)
   }
   B(0,3.862,.19,w+.34,.187,.423,alum)
 })
 B(-7.178,4.09,-31.4,3.427,.556,5.541,steel)
 for(let i=0;near&&i<4;i++)B(-8.122+.61*i,4.424,-31.4,.34,.189,4.92,alum)
 k.phases(function recruitingStation(){
   // Small trapezoidal recruiting booth, clad in brushed stainless steel.
   // The flag lightboxes fill the long elevations, leaving narrow portals.
   form(station,-.24,5.147,pewter)
   around(station,(w,i)=>{
     const side=i%2===1
     B(0,.282,.056,w,.526,.137,steel)
     B(0,5.105,.086,w+.186,.208,.274,inox)
     if(side){
        const dx=i===1?-1:1
        B(dx*.893,2.787,.083,w-2.17,4.322,.143,dark)
        art(dx*.893,2.787,.174,w-2.227,4.192,11,3)
        if(!far){
          for(let s of signs){
            B(.893*dx,2.787+s*2.164,.169,w-2.053,.116,.143,inox)
            B(.893*dx+(w-2.13)*s*.5,2.785,.141,.099,4.414,.155,alum)
          }
          const door=-dx*(w*.5-1.023)
          B(door,1.504,.139,1.496,2.94,.14,trim)
          surface(door,1.631,.217,1.257,2.516,glass)
          B(door-.547,1.299,.282,.036,.531,.059,inox)
          art(door,3.38,.165,1.665,.38,40)
          if(near)for(let j=0;j<5;j++)B(door,4.12+j*.129,.123,1.51,.047,.086,steel)
        }
     }else{
        B(0,2.719,.075,w-.138,4.526,.178,inox)
        art(0,4.388,.181,w-.431,.579,40)
        art(0,3.792,.181,w-.434,.526,34)
        if(near){
           for(let j=1;j<4;j++)B(w*(j/4-.5),1.901,.171,.021,2.784,.036,alum)
           for(let j=0;j<4;j++){
              const u=(j-1.5)*(w-.522)/4,a=Math.min(.452,w*.081)
              R(u,2.958,.16,u,2.958,.236,a,brass,12)
              R(u,2.958,.233,u,2.958,.26,a*.85,[0x143253,0x64211b,0x1f324a,0x235684][j],12)
              R(u,2.958,.258,u,2.958,.28,a*.46,gold,7)
           }
           if(i===2){
              B(0,1.422,.188,w-.322,1.967,.102,dark)
              art(0,1.42,.254,w-.442,1.883,11,3)
           }else for(let j=0;j<7;j++)B(0,.864+j*.109,.19,w*.813,.044,.047,alum)
        }
     }
     if(!far)for(let s of signs)B(s*(w*.5-.052),2.519,.16,.144,5.096,.189,steel)
   })
   G(-10.876,5.214,-69.56,.077,()=>{
     B(0,.157,0,2.562,.292,8.509,steel)
     if(near)for(let s of signs){
       B(s*.957,.333,0,.415,.194,7.121,inox)
       R(0,.284,2.27*s,0,.626,2.27*s,.577,alum,10)
       R(0,.605,2.27*s,0,.645,2.27*s,.497,steel,10)
     }
   })
 })
 if(far)return
 k.phases(function plazaSnacks(){
   castPosts(k,m,plazaPosts,y,near)
   G(snacks[0],y,snacks[1],snacks[2],()=>snackCart(k,m,surface,near,true))
 })
 k.phases(function plazaKiosk(){
   // Open the actual serve-through slots on each face. The service
   // counters, refrigerated shelves and steel shutters have independent
   // depth. The base follows the registered 44th Street booth.
   const menu=letter(surface,m),blue=0x102d3b,base=0x432c23,ink=0x151519,rim=0x849097
   G(kiosk[0],0,kiosk[1],kiosk[2],()=>{
     for(const side of signs){
       B(0,.492,2.795*side,3.507,.936,.151,base)
       B(1.681*side,.492,0,.148,.935,5.434,base)
     }
     B(0,.477,0,1.953,.957,4.011,base)
     B(0,1.836,0,1.94,1.739,4.011,0x191913)
     B(0,2.984,0,4.008,.531,6.186,blue)
     B(0,3.272,0,4.172,.106,6.376,0x899090)
     B(0,2.644,0,3.945,.137,6.125,0x453d33)
     for(const s of signs)for(const t of signs){
       B(s*1.709,1.799,t*2.831,.162,1.858,.159,steel)
       if(near){
         B(s*1.769,1.855,t*2.884,.086,1.723,.079,0x966342)
         B(s*1.669,1.803,t*2.94,.058,1.72,.058,0xece0bc)
       }
     }
     for(let side of signs)for(let s of [0,1]){
        const w=s?5.712:3.501,L=w*.5
        G(s?1.79*side:0,0,s?0:2.892*side,s?side*PI*.5:side<0?PI:0,()=>{
          const espresso=s?side>0:side<0
          art(0,2.991,s?.221:.231,w-.031,.436,espresso?43:52)
          B(0,.986,.028,w,.106,.548,0xb5b3ab)
          B(0,2.584,.166,w,.076,.414,light)
          B(0,2.758,.241,w+.298,.064,.124,brass)
          B(0,3.206,.25,w+.261,.031,.128,brass)
          B(0,1.801,-.798,w-.31,1.699,.063,s?0x352723:0x593d2d)
          B(0,.103,.033,w-.186,.131,.143,steel)
          if(!near)return
          for(let n=0;n<20;n++)B(w*((n+.5)/20-.5),.548,.026,w*.032,.748,.133,n%4===1?0x885939:0x714530)
          // Side gate frames and timber wainscot.
          for(let dx of signs){
             B(dx*(L-.19),1.765,-.317,.093,1.638,.873,0x795031)
             B(dx*(L-.269),1.768,.108,.027,1.581,.066,light)
             B(dx*(L-.096),.533,.052,.072,.761,.133,steel)
          }
          B(0,2.473,-.107,w-.399,.075,.886,0xf2dbb2)
          for(let h of [1.183,1.805,2.372]){
           if(s)B(0,h,-.702,w-.433,.043,.163,0xa4774e)
           else for(let t of signs)B(.119+t*1.128,h,-.702,.854,.043,.163,0xa4774e)
        }
          const span=s?1.583:1.32
          if(s){
             G(0,.058,.322,0,()=>{
               if(espresso){
                 counter('stars',0,-1.728,span,0x76462b,false)
                 counter('deli',0,0,span,0x3b2d25,false)
               }else{
                 counter('deli',0,-1.728,span,0x4f3825,false)
                 counter('stars',0,0,span,0x76462b,false)
               }
               if(!k.eco)counter('cake',0,1.694,span,0x76462b,false)
             })
             for(let j=-1;j<2;j++){
               const u=j*1.628
               B(u,2.171,-.395,1.389,.582,.079,ink)
               if(j===1)menu(u,2.172,-.338,1.347,.536,0,896,512,128)
               else if(j===0)menu(u,2.172,-.338,1.347,.536,512,896,256,128)
               else{
                 poster(0,u-.239,2.167,-.338,.482,.529)
                 menu(u+.246,2.167,-.338,.475,.529,0,672,256,224)
               }
               B(u,2.466,-.358,1.382,.031,.176,light)
             }
          }else{
             const rack=.768,glow=espresso?0xf6e2ba:0xd8eff5
             B(-rack,1.739,-.164,1.11,1.37,.391,steel)
             B(-rack,1.728,.041,1.059,1.273,.054,0x352e28)
             for(let j=0;j<3;j++){
               let Y=1.146+j*.393
               B(-rack,Y,.126,1.043,.041,.176,glow)
               for(let n=0;n<6;n++){
                 const x=-rack+(n-2.5)*.156,v=(n+side+j+3)%4
                 const hue=[0x1d5745,0x295787,0xaa2f22,0xcea457][v]
                 if(k.eco)B(x,Y+.153,.131,.113,.268,.109,hue)
                 else{
                   R(x,Y+.021,.118,x,Y+.283,.118,.059,hue,6)
                   R(x,Y+.05,.118,x,Y+.163,.118,.06,v===2?0xeee1c0:0xcee8ed,6)
                   R(x,Y+.277,.118,x,Y+.333,.118,.032,rim,6)
                 }
               }
             }
             surface(-rack,1.737,.212,1.036,1.276,m.retail.pane)
             // Register and warming oven are beside the cashier, leaving
             // a clear strip from the counter lip to the recessed till.
             const u=1.043
             if(espresso){
                B(u,1.269,-.151,.684,.382,.522,dark)
                B(u,1.477,-.056,.691,.173,.405,0xb6bbba)
                B(u,1.106,.07,.672,.063,.257,steel)
                for(const s of signs){
                   const a=u+.159*s
                   R(a,1.269,.148,a,1.397,.148,.057,steel,6)
                   R(a,1.309,.151,a+.079*s,1.281,.239,.022,dark,5)
                   B(a,1.465,.154,.122,.054,.025,ink)
                   for(let n=-1;n<=1;n++)surface(a+n*.03,1.467,.172,.019,.019,n?white:red)
                   R(a,1.553,-.044,a,1.685,-.044,.071,0xddd5bf,7)
                   R(a,1.611,-.044,a,1.661,-.044,.072,0x125b40,7)
                }
             }else{
                B(u,1.398,-.302,.739,.691,.192,dark)
                for(const s of signs)B(u+s*.354,1.395,-.079,.044,.693,.551,steel)
                B(u,1.749,-.079,.792,.062,.563,steel)
                B(u,1.692,-.061,.664,.041,.469,light)
                for(let i=0;i<2;i++){
                   const y=1.078+.292*i
                   B(u,y,-.044,.748,.046,.513,rim)
                   R(u,y+.038,-.052,u,y+.09,-.052,.219,0xbf642c,13)
                   R(u,y+.084,-.052,u,y+.102,-.052,.199,i?0xefbb6b:0xd7913d,14)
                   if(!k.eco)for(let j=0;j<8;j++){
                      const a=u+.14*sin(j*.7854),b=-.041+.144*cos(j*.7854)
                      R(a,y+.096,b,a,y+.112,b,.036,i?0xb72b1c:0x8e4926,6)
                   }
                }
                surface(u,1.385,.214,.674,.621,m.retail.pane)
             }
             menu(.415,2.187,-.425,1.617,.567,espresso?0:512,896,espresso?512:256,128)
             B(.415,2.191,-.474,1.711,.602,.081,dark)
             B(.411,1.861,-.484,1.574,.032,.12,light)
             // A clipboard, terminal and takeaway drink sit outside the
             // hand lanes of the till pose. The cups have separate lids.
             B(-.159,1.057,.156,.16,.031,.214,steel)
             B(-.159,1.123,.15,.146,.183,.033,dark,0,-.51)
             B(-.159,1.144,.171,.115,.091,.014,0x90c8c0,0,-.51)
             R(.56,1.047,.131,.56,1.216,.131,.058,0xf4eeda,8)
             R(.56,1.088,.131,.56,1.164,.131,.059,espresso?0x226542:0x971b14,8)
             R(.56,1.207,.131,.56,1.225,.131,.066,0xf7efe1,8)
             R(.56,1.222,.131,.565,1.232,.131,.06,0xf7efe1,8)
             menu(1.339,1.907,.039,.311,.185,768,896,256,128)
             k.night?.light(.157,2.252,.151,0xffc789,.912,'store')
          }
        })
     }
   })
 })
 k.phases(function plazaBenches(){
   // The back of each long bench rises to a second perch. The diagonal
   // undercut, slatted timber, bent zinc end plate and light strip are
   // visible from standing height and from either end of the island.
   const benchPath=[[-.543,.041],[-.508,.742],[-.453,.811],[-.101,.811],[-.036,.462],[.486,.462],[.539,.138],[-.039,.216],[-.182,.38],[-.475,.041]]
   const shape=new T.Shape(benchPath.map(([x,y])=>new T.Vector2(x,y)))
   const benchForm=new T.ExtrudeGeometry(shape,{depth:1,steps:1,bevelEnabled:false})
   const stepMatrix=new T.Matrix4()
   const tin=0x868b8d,wood=[0x957155,0x866044,0xa7845e,0x9b7658,0x866955,0x926c4d]
   for(const [i,[x,z,a,len]] of benchSites.entries())G(x,0,z,a+(benchSide[i]<0?PI:0),()=>{
      const L=len-.029
      k.add(benchForm,tin,stepMatrix.makeScale(1,1,L).setPosition(0,0,-L*.5))
      B(.338,.091,0,.27,.116,len-.376,steel)
      if(!near){
         B(.23,.48,0,.521,.036,L,0x8e6e52)
         B(-.274,.828,0,.357,.034,L,0x956d52)
         return
      }
      B(-.055,.227,0,.041,.026,L-.13,light,0,0,-.117)
      B(-.528,.421,0,.027,.052,L-.146,steel,0,0,-.051)
      B(-.543,.425,0,.009,.033,L-.194,light,0,0,-.051)
      const count=ceil(L/2.32),slat=(L-.047)/count
      for(let j=0;j<count;j++){
         const v=(j+.5-count*.5)*slat
         for(let l=0;l<10;l++){
           const high=l<4,xt=high?-.405+.086*l:.011+.087*(l-4),yt=high?.829:.48
           B(xt,yt,v,.079,.036,slat-.009,wood[(3*i+j+7*l)%6])
           // Dark burnish along the gap, a second tone on the worn arris.
           B(xt-.031,yt+.0182,v,.007,.001,slat-.011,wood[(i+2*j+l+4)%6])
         }
         for(let l=0;l<3;l++)B(-.073-.018*l,.536+.089*l,v,.032,.082,slat-.012,wood[(l+i+j)%6],0,0,.187)
         if(j>0)B(.491,.32,v-slat*.5,.042,.274,.013,0x535457,0,0,.13)
      }
      for(const d of signs){
         k.add(benchForm,0x858b8c,stepMatrix.makeScale(1,1,.011).setPosition(0,0,d*(len-.011)*.5-.0055))
         for(const [u,h] of [[-.446,.68],[-.164,.749],[.394,.404],[.423,.222],[-.475,.16]])
            R(u,h,d*(len*.5-.002),u,h,d*(len*.5+.002),.009,steel,5)
      }
   })
 })
 k.phases(function plazaTables(){
   // Eight alternating red metal table settings and folded canvas parasols.
   const scarlet=0xb70b22,ruby=0x931021
   const pose=new T.Matrix4(),umbrella=near?null:new T.ConeGeometry(1.617,.496,8,1,false)
   for(let [i,[x,z,a]] of cafes.entries()){
      G(x,0,z,a,()=>{
        const open=i!==4
        if(!near&&!open)return
        if(near)R(0,.045,0,0,.827,0,.047,steel,5)
        if(near){R(0,.821,0,0,.853,0,.493,scarlet,22);R(0,.813,0,0,.83,0,.487,ruby,22)}
        if(open){
          if(near)vendorShade(k,m,0,2.469,0,0,1.61,2)
          else{
            R(0,.03,0,0,2.967,0,.027,alum,5)
            k.add(umbrella,scarlet,pose.makeTranslation(0,2.667,0))
          }
        }
        if(!near)return
        // Faded paper cup sleeves, straw lids, phone glass and folding
        // street maps follow the occupied seats, clear of the centre mast.
        for(let n=0;n<3;n++){
          if(!(bistroSeats[i]&(1<<n)))continue
          const v=chairAngle(i,n),cx=.327*sin(v+.38),cz=.327*cos(v+.38)
          if((i+n)%3===0){
             G(cx,.856,cz,v-.215,()=>{
               B(0,.006,0,.089,.011,.163,0x382b27)
               B(0,.013,0,.08,.0032,.152,0x648198)
               B(0,.015,-.06,.039,.0013,.003,white)
             })
          }else{
             const drink=[0x6b9eb5,0xebcb8d,0x109568,0xebedef,0xe8e7db,0x9b2025][(i+n*2)%6]
             R(cx,.855,cz,cx,.987,cz,.042,drink,8)
             R(cx,.882,cz,cx,.949,cz,.044,(i+n)%2?0xac8258:0xe4dcc3,8)
             R(cx,.98,cz,cx,.998,cz,.047,white,8)
             R(cx,.998,cz,cx,1.005,cz,.042,white,8)
             if(n===1)R(cx,1.004,cz,cx-.006,1.087,cz,.004,0x298273,4)
          }
        }
        if(i%3===0)G(.128,.859,.14,-.28,()=>{
          B(0,0,0,.156,.011,.228,0xf1dfc1)
          for(let j=0;j<3;j++)B(.043*(j-1),.006,0,.016,.002,.201,j===2?0x6285ae:0xbba97a,.118)
        })
        B(0,.069,0,.543,.043,.527,steel)
        for(let n=0;n<3;n++){
          const angle=chairAngle(i,n)
          G(.831*sin(angle),0,.831*cos(angle),angle,()=>{
            B(0,.498,0,.413,.043,.397,scarlet)
            for(let s of signs){
               B(s*.17,.278,0,.024,.617,.022,ruby,0,-.792)
               B(s*.17,.278,0,.024,.617,.022,ruby,0,.792)
               B(s*.177,.644,.193,.024,.583,.023,ruby,0,.261)
            }
            for(let j=0;j<2;j++)B(0,.776+j*.111,.236+j*.029,.431,.071,.035,scarlet,0,.19)
          })
        }
      })
   }
 })
 k.phases(function plazaPlanters(){garden(k,pots,y,near)})
 k.phases(function plazaBollards(){
   if(!near)return
   for(let [x,z,id,a] of [[-13.48,-61.601,48,.017],[-13.27,-117.59,49,-.128],[-13.423,-194.169,50,.017]]){
     R(x,y,z,x,4.82,z,.053,steel,7)
     R(x,y,z,x,.571,z,.122,steel,8)
     for(let i=0;i<2;i++)G(x,i?4.496:4.075,z,a+i*PI*.5,()=>{
        B(0,0,0,1.668,.376,.067,0x074236)
        for(let s of signs)G(0,0,s*.043,s<0?PI:0,()=>art(0,0,0,1.611,.341,i?44:id))
     })
   }
   for(let [z,left,right,count] of [[-60.924,-2.9,8.899,7],[-117.822,-3.51,4.811,5],[-141.183,-10.04,2.66,7],[-37.54,2.329,13.145,6]]){
     for(let i=0;i<count;i++){
        const x=left+i*(right-left)/(count-1)
        if(Math.abs(x-6.2)<.59||Math.abs(x-2.3)<.57||Math.abs(x+6.7)<.63||Math.abs(x-5)<.76)continue
        R(x,y,z,x,.844,z,.084,alum,7)
        R(x,.811,z,x,.929,z,.088,steel,7)
        R(x,.907,z,x,.938,z,.089,white,7)
     }
   }
 })
}
const obstacles=[kiosk.concat([3.56,5.98]),snacks.concat([2.788,1.256]),...plazaPosts.map(([x,z])=>[x,z,0,.281,.281]),
   ...benchSites.map(([x,z,a,l])=>[x,z,a,1.112,l]),...pots.map(([x,z])=>[x,z,0,.977,.977]),
   ...cafes.map(([x,z,a])=>[x,z,a,1.667,1.667])].map(plazaWall)
window.Landmarks.timesPlaza={
 plazaGuests,plazaPads,facilities:[station,police],shade:vendorShade,garden,primeCampaigns,campaign,onCampaign,
 houseKit:kit,prepareSquare,
 exteriorVendors:[operator(snacks,.029),...marketStaff],exteriorGuests:marketQueue,
 phased:true,phaseMid:true,nearRange:121,midRange:352,walls:obstacles,lon:-73.98649837535271,lat:40.75622342039023,north:29,w:76,depth:395,h:7.5,
 bins:['1090889','1088995'],
 build(k,b,lod=0){
   prepareSquare(k,lod)
   if(lod===0)preparePromenade(k)
   if(lod!==2)granite(k)
   k.phases(function streetFurniture(){k.group(b.x,0,b.z,b.ry,()=>plaza(k,b,lod))})
 },
 walk(x,z){if(x>=-14.14&&x<=18.26&&z>=-197.15&&z<=-22.53&&plazaPads.some(r=>CityGeo.contains(r,x,z)))return .029}
}
})()
