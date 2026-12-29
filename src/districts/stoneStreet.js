// Stone Street Historic District and the Pearl Street approach to Fraunces Tavern.
// Projected Manhattan XZ points in metres. Street-facing edges are specified
// from left to right viewed from outdoors, with +Z towards the street.
;(()=>{
'use strict'
const {PI:pi,sin,cos,atan2,max,min,abs,hypot,floor,ceil,round}=Math,H=pi/2,S=[-1,1],Ox=450,Oz=2152
const footprints={
 1066031:[425.61,2222.27,417.74,2227.61,410.99,2226.43,384.83,2187.87,386.17,2181.1,394.05,2175.76,401.51,2167.99,402.49,2166.97,405.29,2162.3,407.39,2158.81,413.85,2157.12,447.5,2177.3,453.93,2181.16,455.58,2187.71,454.26,2189.9,450.68,2195.87],
 1078995:[457.31,2083.25,457.05,2083.46,456.75,2083.61,456.42,2083.7,456.09,2083.72,455.75,2083.68,455.43,2083.58,455.14,2083.41,454.89,2083.18,454.69,2082.92,454.54,2082.61,454.46,2082.29,451.69,2081.71,437.35,2078.7,437.4,2076.46,438.08,2046.96,440.26,2045.18,441.63,2044.06,464.14,2058.13,457.05,2080.62,457.31,2080.83,457.53,2081.08,457.69,2081.38,457.79,2081.7,457.82,2082.04,457.79,2082.37,457.69,2082.69,457.53,2082.99],
 1000841:[486.15,2102.27,471.16,2098.92,465.36,2097.62,471.36,2069.15,472.36,2064.42,472.45,2063.98,473.09,2060.93,473.2,2060.98,473.4,2061.05,493.11,2068.6,493.23,2068.65,490.39,2082.14],
 1000842:[453.9,2104.17,443.81,2101.39,431.74,2098.07,434.6,2087.69,435.03,2086.13,443.27,2088.4,449.38,2090.08,456.75,2092.11,456.47,2093.29],
 1000840:[486.15,2102.27,484.14,2111.81,472.57,2109.22,470.28,2108.71,469.89,2110.45,462.99,2108.91,465.36,2097.62,471.16,2098.92],
 1000843:[453.9,2104.17,452.61,2110.54,444.04,2107.62,430.39,2102.97,431.74,2098.07,443.81,2101.39],
 1000844:[452.61,2110.54,451.27,2116.68,441.97,2112.9,428.83,2107.54,430.39,2102.97,444.04,2107.62],
 1000845:[451.27,2116.68,449.09,2124.12,438.52,2118.78,426.69,2112.79,428.83,2107.54,441.97,2112.9],
 1088620:[484.14,2111.81,481.59,2123.91,471.24,2121.73,460.75,2119.52,462.99,2108.91,469.89,2110.45,470.28,2108.71,472.57,2109.22],
 1000846:[449.09,2124.12,446.73,2130.25,446.27,2131.43,425.42,2118.23,424.43,2117.6,426.69,2112.79,438.52,2118.78],
 1087244:[446.27,2131.43,437.65,2145.03,430.96,2140.47,429.32,2139.35,425.01,2136.43,424.86,2136.32,419.57,2132.72,420.04,2132.05,423.01,2127.87,424.65,2125.56,421.88,2123.81,425.42,2118.23],
 1077219:[481.59,2123.91,479.52,2132.49,467.25,2129.09,459.21,2126.85,460.75,2119.52,471.24,2121.73],
 1078964:[479.52,2132.49,477.74,2139.83,461.33,2134.62,456.95,2133.23,459.21,2126.85,467.25,2129.09],
 1000838:[477.74,2139.83,475.7,2148.26,454.06,2139.21,456.65,2133.84,456.95,2133.23,461.33,2134.62],
 1000837:[475.7,2148.26,473.63,2156.83,451.18,2144.99,454.06,2139.21],
 1000836:[473.63,2156.83,471.63,2165.07,462.83,2160.67,448.22,2150.59,451.18,2144.99],
 1000852:[490.1,2183.41,480.58,2180.59,482.7,2173.69,499.06,2178.54,499.08,2178.54,499.04,2178.67,498.56,2180.3,498.79,2180.46,500.48,2181.64,499.16,2186.09,498.03,2185.76],
 1077806:[481.47,2245.96,474.16,2239.09,471.1,2236.22,463.82,2229.37,458.3,2224.18,472.67,2207.74,481.37,2216.05,495.11,2229.15],
 1000014:[463.29,2240.94,458.19,2246.48,457.26,2247.5,457.05,2247.73,455.51,2246.23,446.58,2237.59,452.4,2230.93],
 1000013:[458.19,2246.48,458.98,2247.25,458.13,2248.12,457.81,2248.46,460.89,2251.43,457.35,2255.09,453.81,2251.66,451.62,2253.93,441.06,2243.91,445.49,2238.84,446.58,2237.59,455.51,2246.23,457.05,2247.73,457.26,2247.5],
 1078965:[451.62,2253.93,455.92,2258.01,457.14,2259.17,455.94,2260.7,448.6,2253.74,436.84,2266.13,429.73,2256.87,441.06,2243.91],
 1086063:[455.94,2260.7,451.25,2266.65,444.17,2275.66,436.84,2266.13,448.6,2253.74]
}
const bins=Object.keys(footprints)
const cream=0xe7dcc6,ivory=0xf4ebda,limestone=0xcfc2ae,gilt=0xb99457,pink=0xc99c83,
   iron=0x232426,slate=0x4f5253,bronze=0x836442,green=0x1f362d,shadow=0x897e70,black=0x171717,
   oxblood=0x6c2021,oak=0x724532,walnut=0x4e2a1d,amber=0xf6c375,red=0x963330
const titles=["H A V A N A   S O C I A L","Brandy’s","51   STONE","53  STONE  ST","THE BEDFORD","GRAN VÍA","59–61","ONE WILLIAM","44 STONE","ROUTE   66","B E C K E T T ’ S","Mad Dog & Beans","STONE STREET TAVERN","ADRIENNE’S","ULYSSES’","HARRY’S SIDE BAR","H A R R Y ’ S","76  PEARL","787 COFFEE","BOMBAY'S","58","FRAUNCES   TAVERN","Stone St","Pearl St","Mill La","Hanover Sq","COENTIES  ALLEY","STONE  STREET","TAVERN","DRAUGHT    •    ALE","CANTINA","PIZZABAR","101 BROAD","WINE  &  SPIRITS","LUNCH    •    DINNER","85 BROAD"]
const names=['#084e56','#541f31','#38291b','#313235','#263730','#592927','#665e55','#222726','#701714','#681c24','#1a2924','#743121','#25342b','#343530','#151c22','#33432b','#302319','#353435','#343124','#1c1a1b','#1a2220','#291b18','#154333','#144636','#184934','#1d4937','#154336','#43382b','#2b302b','#1f2e26','#642721','#322e2a']
// The two lower rows of the existing sheet cover non-enterable bars
// and doors. Keep the glass clear over a mixture of lit shelving,
// cellar mirrors and menu boards. Reflections are composited separately.
function barWindow(g,f,r,n){
 const wood=['#472317','#33201a','#67311d','#211f1c','#291a15','#4e2719'][n%6]
 const c=['#a54a19','#5e7539','#22564c','#955020','#6a3224','#46302a']
 const back=g.createLinearGradient(0,28,0,91)
 back.addColorStop(0,'#291912');back.addColorStop(.44,n%2?'#bd713f':'#906446')
 back.addColorStop(.52,'#382720');back.addColorStop(1,n%3?'#ce8546':'#b69862')
 f(5,21,118,73,back)
 for(let i=0;i<3;i++)f(11+i*39,21,3,74,wood)
 for(let j=0;j<2;j++){
   const y=54+j*35
   for(let x=10;x<118;){
     const w=3.6+r()*3,h=8+r()*9,t=y-h
     const glass=c[floor(r()*c.length)],foil=r()>.47?'#f5d49b':'#a7703f'
     f(x,t,w,h,glass);f(x+w*.36,t-5,w*.29,6,glass)
     f(x+w*.29,t-5,w*.41,1,foil)
     f(x,t+3,w,h*.44,foil);f(x+.6,t+4,w-1.2,1,glass)
     f(x+.55,t+.5,.72,h-1,'#fff0b64f');f(x+w-.83,t,.83,h,'#160a0679')
     x+=w+1.1+r()*4.5
   }
   f(6,y,116,6,wood);f(6,y+.7,116,1.1,'#d39d60')
   f(6,y+5,116,1.6,'#e9b9818a')
 }
 if(n%3){
   const x=n%2?12:81
   f(x-1.5,28,37,60,'#1d1111');f(x,30,34,56,'#bc8248');f(x+2,32,30,52,'#212929')
   f(x+8,37,18,1.4,'#fcdb9c');f(x+6,41,22,.6,'#fcdb9c')
   for(let j=0;j<7;j++){
     f(x+6,47+j*4.6,9+r()*8,.8,'#e6dabcab');f(x+26,47+j*4.6,2.1,.9,'#f1cb82aa')
   }
 }
 f(5,93,118,4,'#361c13');f(5,95,118,1.38,'#ac7548')
 for(let x=16;x<115;x+=31){
   f(x,84,5,4,'#f7ead592');f(x+2,88,1,4,'#efd3ad');f(x+1,92,3,1,'#dfb47e')
 }
 const count=2+n%3
 for(let j=0;j<count;j++){
   const x=8+(j+.5)*112/count,y=16+r()*8
   f(x,1,1,y,wood)
   const glow=g.createRadialGradient(x,y,1,x,y,23)
   glow.addColorStop(0,'#fffbe4');glow.addColorStop(.17,'#ffc269');glow.addColorStop(1,'#f3993c00')
   f(x-23,y-23,46,46,glow)
   f(x-7,y-4,14,3,wood);f(x-4,y-6,8,3,wood);f(x-5,y-.6,10,1.8,'#fff5c0')
 }
}
// Contact details share two small sheets. The dishes, menus, fabric and
// greenery are drawn from simple shapes rather than photographs of patrons.
function pubSheet(g,w,h,f,r){
 function type(s,x,y,size,width,color='#f9e7c6',font='Georgia'){
   g.fillStyle=color;g.font='bold '+size+'px '+font
   g.textAlign='center';g.fillText(s,x,y,width)
 }
 function dot(x,y,w,h,col,a=0){
   g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,2*pi);g.fill()
 }
 for(let i=0;i<4;i++){
   const x=96+i*192
   dot(x,96,91,91,'#77644d');dot(x,95,89,88,'#d8cdbb');dot(x,93,87,86,'#ffffef')
   dot(x,96,78,78,'#efe5ca');dot(x,95,69,69,'#d7c89f')
   if(i<2){
      dot(x,96,68,68,'#a95123');dot(x,96,62,62,i?'#ce8332':'#c3471b')
      for(let j=0;j<39;j++){
         const a=r()*(2*pi),l=55*Math.sqrt(r())
         dot(x+l*cos(a),96+l*sin(a),i?14:18,i?6:11,j%3?'#ebbd57':'#f5d77c',a)
      }
      for(let j=0;j<13;j++){
         const a=j*2.399,l=15+j*3.45
         dot(x+l*cos(a),96+l*sin(a),9,9,i?'#a62214':'#9c3217')
      }
   }else{
      for(let j=0;j<47;j++){
         const a=r()*(2*pi),l=65*Math.sqrt(r())
         dot(x+l*cos(a),96+l*sin(a),13,8,j%3?'#618136':'#a7bc62',a)
      }
      if(i===2){
         dot(x-18,98,49,48,'#7c3020');dot(x-18,91,46,46,'#b66923')
         dot(x-22,87,42,41,'#db9036')
         for(let j=0;j<31;j++)dot(x-44+r()*48,66+r()*43,3,2,'#fae3a4',r()*pi)
         for(let j=0;j<11;j++)dot(x+35+r()*23,65+r()*62,5,24,'#f5bf55',r()-.5)
      }else{
         for(let j=0;j<23;j++)dot(x+r()*72-36,59+r()*76,14,10,j%2?'#d27a36':'#db4722',r()*pi)
      }
   }
   for(let j=0;j<9;j++)dot(x-39+78*r(),57+78*r(),6,4,'#3f662e',r()*pi)
 }
 // A hanging basket. Vary length and hue down each spray.
 for(let j=0;j<27;j++){
   const dx=(j-13)*8.1,end=267+174*r()
   g.strokeStyle='#3d532d';g.lineWidth=2
   g.beginPath();g.moveTo(130,274);g.lineTo(130+dx,end);g.stroke()
   for(let l=0;l<8;l++){
      const x=130+dx*(.48+.51*r()),y=273+(end-269)*l/8
      for(let s of S)dot(x+s*r()*14,y+8,5+r()*6,12+r()*6,['#1d4523','#42692a','#568141','#71983c','#93a751'][floor(r()*5)],s*(.38+r()))
   }
 }
 for(let j=0;j<66;j++){
   let x=33+r()*193,y=231+r()*87
   dot(x,y,9,14,j%2?'#2c5727':'#658b39',r()*pi)
   if(j%3===0)continue
   const c=['#efb092','#cb4729','#e98485','#e1c597','#ffc896'][floor(5*r())]
   for(let l=0;l<5;l++)dot(x+7*sin(l*1.2566),y+7*cos(l*1.2566),5,7,c,-l*1.2566)
   dot(x,y,4,4,'#e4af4a')
 }
 for(let i=0;i<2;i++){
    const x=358+184*i
    f(x-88,196,176,292,'#4c2818');f(x-84,201,168,282,'#976348');f(x-79,206,158,272,'#202724')
    type(i?'STONE STREET':'ON TAP',x,239,i?19:26,134)
    type(i?'T A V E R N':'CRAFT BEER',x,262,16,128,'#f4cd82')
    f(x-63,278,126,1.5,'#f2c991')
    const items=i?['SMALL PLATES','Wings','House salad','Burgers','Fries']:['DRAUGHT','Lager','Stout','Pale Ale','Cider']
    items.forEach((s,j)=>type(s,x,313+j*26,j?19:16,124,j?'#eae7db':'#dfb665'))
    f(x-61,433,122,1.5,'#f6c99b')
    type('NEW YORK',x,458,13,127)
 }
 const beer=g.createLinearGradient(640,0,754,0)
 for(const [u,c]of [[0,'#53351b'],[.18,'#d78417'],[.36,'#f6b127'],[.51,'#ab560b'],[.82,'#ed9417'],[1,'#553017']])beer.addColorStop(u,c)
 f(639,198,116,286,beer)
 f(639,201,116,47,'#f6edcd');f(639,249,116,8,'#f4bf62');f(639,452,116,26,'#c2a479')
 for(let j=0;j<66;j++)dot(645+r()*103,255+r()*192,1,2,'#fff2c27a')
 for(let x of [651,721])f(x,214,6,262,'#fff3ce9b')
 // Host desk, transom lettering, brass enamel plaques.
 f(4,503,237,256,'#163c33')
 for(let i=0;i<2;i++)f(11+i*220,516,2.5,230,'#cf9c48')
 for(let j=0;j<2;j++)f(11,516+j*229,221,2.5,'#cf9c48')
 type('STONE',121,587,49,187)
 type('STREET',121,635,47,190)
 type('T A V E R N',121,676,26,192,'#e1b56c')
 type('52    •    NYC',121,721,21,165)
 type('S T O N E',377,572,37,215)
 type('STREET',377,621,49,221)
 type('T A V E R N',377,668,26,210)
 f(275,689,201,3,'#f4d196')
 type('52',377,734,29,73)
 for(let i=0;i<2;i++){
    const y=501+123*i
    f(522,y,239,112,'#3d2419');f(529,y+6,225,100,'#ab6f37');f(533,y+10,217,92,'#281c15')
    type(i?'SPIRITS':'FOOD',641,y+76,53,194,'#ffeac0')
 }
}
function pubCloth(g,w,h,f,r){
 const grad=g.createLinearGradient(0,0,256,0)
 for(const [u,c]of [[0,'#fdf8ed'],[.061,'#e4ded6'],[.29,'#f8f6ee'],[.73,'#eee9e1'],[.94,'#bfbab3'],[1,'#f6efd7']])grad.addColorStop(u,c)
 f(0,0,256,256,grad)
 for(let j=0;j<80;j++)f(j*3.2,3,.8,246,'#47321310')
 f(259,0,253,256,'#f5f4ec')
 f(261,14,247,9,'#c7bc9b');f(261,223,247,13,'#cec3a7')
 for(let j=0;j<13;j++)f(3,260+j*14,248,14,j%2?'#fff6e1':'#c73637')
 f(3,260,108,98,'#213a5b')
 for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
    const x=12+9*(j%2)+i*18,y=267+j*10.36
    g.fillStyle='#f4f0d7';g.beginPath()
    for(let q=0;q<10;q++){
       const d=q%2?1.94:4.52
       g.lineTo(x+d*sin(pi*q/5),y-d*cos(pi*q/5))
    }
    g.closePath();g.fill()
 }
 for(let j=0;j<3;j++)f(261+j*83,260,83,182,['#0d7956','#faf6e4','#ef8130'][j])

}
function barSheet(g,w,h,f,r){
 const gold='#cab484',ivory='#f2e2bd',navy='#233040',black='#192226'
 function name(s,x,y,size,width,color=ivory){
    g.fillStyle=color;g.font='bold '+size+'px Georgia';g.textAlign='center';g.fillText(s,x,y,width)
 }
 function line(c,size,...p){
    g.beginPath();g.strokeStyle=c;g.lineWidth=size
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.stroke()
 }
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 // The shoulders and necks have their own painted foil and glass
 // highlights. The cylinder seam sits behind each label.
 const inks=['#713818','#264231','#2f3121','#b0621e','#3e2722','#833827','#246566','#615837']
 const words=['RYE','PORT','MALT','HONEY','STOUT','GIN','DRY','ALE']
 for(let i=0;i<8;i++){
    let x=i*64,c=inks[i]
    const q=g.createLinearGradient(x,0,x+64,0)
    for(const [u,color] of [[0,'#191511'],[.31,c],[.47,c],[.72,c],[1,'#281813']])q.addColorStop(u,color)
    f(x,0,64,255,q);f(x+2,0,60,22,i%2?gold:'#823226')
    f(x,24,64,5,black);f(x,29,64,4,gold)
    f(x,74,64,7,'#2a171183');f(x,94,64,3,'#ffeab246')
    f(x+8,146,48,69,i%3===1?navy:ivory)
    f(x+11,152,42,56,i%3===2?'#e5cca4':i%3===1?black:'#e8dfa9')
    f(x+14,154,36,3,c)
    disc(x+32,166,6,gold)
    name(words[i],x+32,188,13,36,i%3===1?ivory:c)
    for(let j=0;j<3;j++)f(x+16,193+4*j,31,2,gold)
    f(x+1,23,4,205,'#e1f5f06b');f(x+41,19,6,216,'#fff3ce29')
    f(x+54,21,2,226,'#effffea8');f(x,239,64,3,'#ffd19257')
 }
 disc(640,128,125,black);disc(640,128,118,gold);disc(640,128,111,ivory)
 for(let j=0;j<60;j++){
    const a=j*pi/30,c=cos(a),s=sin(a),d=j%5===0?88:96
    line(black,j%5===0?4:1,640+d*s,128+d*c,640+104*s,128+104*c)
 }
 for(let i=1;i<=12;i++)name(String(i),640+73*sin(i*pi/6),135-73*cos(i*pi/6),18,23,black)
 line(black,5,688,169,640,128,575,90);disc(640,128,7,black)
 name('STONE ST',640,172,11,75,black)
 f(773,2,247,251,'#22362e')
 for(let j=0;j<5;j++)f(793,46+j*39,205,1,'#b59964')
 name('DRAUGHT',897,33,26,206,gold)
 for(let j=0;j<5;j++)name(['Golden Ale','Amber Lager','Stout','House Cider','Pale Ale'][j],895,70+j*39,20,182)
 // Small original sepia studies for the brick wall opposite the taps.
 for(let i=0;i<3;i++){
    g.save();g.translate(i*256,256);g.beginPath();g.rect(1,1,254,254);g.clip()
    f(0,0,256,256,ivory);f(13,12,230,193,navy)
    f(15,14,226,189,i===1?'#b6b5a0':'#dbcca6')
    for(let j=0;j<630;j++)f(15+r()*218,14+r()*186,8*r(),1.6,'#dfc7a257')
    if(i===0){
       // South Street schooner.
       for(let j=0;j<120;j++)f(16+r()*191,165+r()*37,29*r(),1.4,'#34393a58')
       line(navy,6,39,155,82,169,180,160,216,146)
       line(navy,2,95,166,95,42,191,157)
       line(navy,2,159,161,159,64,202,148)
       for(let j=0;j<33;j++){
          let y=68+j*2.4
          line(navy,1,48+j*.04+cos(j*.19)*5,y,95-j*.04,y)
          line(navy,1,103+j*.27,y,104+j*1.1,y)
       }
    }else if(i===1){
       // Stone Street row.
       for(let j=0;j<4;j++){
          const x=21+j*54,y=54+r()*41
          f(x,y,51,193-y,'#694635');f(x-2,y,54,8,navy)
          for(let t=0;t<3;t++)for(let u=0;u<3;u++){
             const a=x+5+u*15,b=y+16+t*23
             f(a,b,11,15,ivory);f(a+1,b+1,9,13,navy)
             f(a+5,b,1,15,'#a48d68')
          }
          f(x+7,162,32,31,black);f(x+2,153,45,8,ivory)
       }
    }else{
       f(15,160,226,43,'#738181')
       for(let x of [75,151]){
          f(x,66,23,111,'#6c5748')
          for(let j=0;j<2;j++)f(x+4+j*9,79,6,52,'#ccb595')
          for(let j=0;j<6;j++)f(x,91+j*15,23,1,'#9a7d61')
          f(x-3,65,29,8,'#392e28')
       }
       line(navy,6,15,138,242,118)
       for(let j=0;j<48;j++){
          const x=15+j*4.77,a=82+32*sin((x-75)*.043)
          line(navy,1,x,a,x,138-.09*(x-15))
       }
    }
    name(['SOUTH STREET','STONE STREET','EAST RIVER'][i],128,233,19,197,navy)
    g.restore()
 }
 f(769,258,254,252,'#243344')
 name('FRAUNCES',897,318,36,213)
 name('TAVERN',897,366,41,214)
 f(790,390,206,3,gold);name('M U S E U M',896,431,23,215)
 name('54 PEARL STREET',896,471,16,209,gold)
 disc(529,18,15,'#4e3020');name('54',529,23,14,23,gold)
}
function materials(k,near){
 const m=k.shared.stoneStreet||={},T=k.T
 function tex(id,w,h,draw,opts={},scale=1){
   if(m[id])return
   k.phases(function streetSurface(){
   // Recheck after a cancellation/reentry into the shared material cache.
   if(m[id])return
   const r=k.rng(1871+id.length),map=k.tex(w,h,(g,w,h)=>{
     const f=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
     const noise=strength=>{
       // Build a small grain overlay without a synchronous GPU readback.
       const tile=document.createElement('canvas')
       tile.width=tile.height=128
       const q=tile.getContext('2d',{willReadFrequently:true}),d=q.createImageData(128,128)
       for(let i=0;i<d.data.length;i+=4){
          const v=r()>.5?255:0
          d.data[i]=d.data[i+1]=d.data[i+2]=v
          d.data[i+3]=r()*strength*.71
       }
       q.putImageData(d,0,0)
       f(0,0,w,h,g.createPattern(tile,'repeat'))
     }
     draw(g,w,h,f,r,noise)
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scale,1/scale)
   m[id]=new T.MeshStandardMaterial({map,roughness:.8,...opts})
    if(id==='broad'){
       // The sheet repeats every eight floors of 85 Broad. Each floor
       // contains a 27 × 34 opening in a 64 px bay, set slightly left.
       window.CityCasement?.(k,m[id],'85 Broad',`
         vec2 faceGrid=uvSash*8.;
         vec2 pixel=max(vec2(.0001),fwidth(faceGrid));
         vec2 local=fract(faceGrid)*64.;
         vec2 edge=min(local-vec2(17.,15.),vec2(44.,49.)-local);
         vec2 aperture=smoothstep(-32.*pixel,32.*pixel,edge);
         #ifdef CITY_INTERIOR
           aperture=nxOpening(faceGrid+vec2(1.5/64.,0.),vec2(27.,34.)/64.,pixel);
         #endif
         clearSash=aperture.x*aperture.y;
         batchSash=dot(floor(faceGrid),vec2(1.,19.));
         cellSash=(local-vec2(17.,15.))/vec2(27.,34.);`,[8,8],.969)
    }else if(id==='windows'){
       window.CityCasement?.(k,m[id],'Stone Street',`
         vec2 sheet=vec2(uvSash.x,1.-uvSash.y)*6.;
         vec2 cell=fract(sheet)*128.;
         vec2 pix=max(fwidth(sheet)*69.,vec2(.47));
         float art=floor(sheet.y);
         vec2 edge=min(cell-vec2(6.,9.),vec2(122.)-cell);
         edge.y=min(edge.y,abs(cell.y-64.)-(art<5.?2.:.76));
         if(art<4.&&art!=1.){
           vec2 bar=abs(mod(cell-vec2(1.,.7),vec2(42.,21.))-vec2(21.,10.5));
           edge=min(edge,vec2(20.,9.8)-bar);
         }
         vec2 clearPane=smoothstep(-pix,pix,edge);
         clearSash=clearPane.x*clearPane.y;
         batchSash=dot(floor(sheet),vec2(1.,6.));
         cellSash=(cell-vec2(6.,9.))/vec2(38.,18.8);
         #ifdef CITY_INTERIOR
           if(art>=4.){
             // These rows contain the taverns' pendant lights and stock.
             vec3 booth=nxChoice(vec3(floor(sheet),floor(nxPane.z+.5)));
             vec3 picture=nxDisplay(diffuseColor.rgb*(1.063+.512*booth.y),nxPane.z,.175*booth.x);
             outgoingLight=mix(outgoingLight,picture,nxCycle.x*clearSash);
             roomSash=1.-nxCycle.x;
           }
         #endif`,'sash',.388)
       k.night?.poster(m[id])
    }else if(id==='stock'){
       m[id].emissiveMap=map
       m[id].emissive.set(0xd7b280)
       m[id].emissiveIntensity=.261
    }else if(id==='cloth'){
       m[id].customProgramCacheKey=()=> 'Stone Street · hanging canvas'
       m[id].onBeforeCompile=s=>{
          s.uniforms.stTime=k.time||{value:0}
          s.vertexShader='uniform float stTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             if(uv.y>.119&&uv.y<.496){
                float t=stTime*1.913+position.z*.157;
                float v=clamp((.4844-uv.y)*2.896,0.,1.);
                float phase=uv.x*27.1+5.6*uv.y-t;
                transformed+=normal*v*(.08*sin(phase)+.023*cos(17.*uv.y-1.3*t));
                transformed.y+=v*.026*cos(phase+.629);
             }`)
       }
    }else if(id==='labels')k.night?.tint(m[id],'sign',.748)
    else if(id==='setts'||id==='slab'||id==='wood'){
       m[id].customProgramCacheKey=()=>'Stone Street '+id
       m[id].onBeforeCompile=s=>{
         if(id==='setts')k.weather?.bind(s,'stone')
         k.night?.ground(s,id==='setts'?'ground':'trim')
       }
    }
   })
 }

 tex('wall',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#bfb6ab')
    for(let i=0;i<32;i++){
       let x=(i%2)*24
       for(let j=-1;j<11;j++){
          const W=512/11,X=x+j*W,Y=i*16,t=floor(193+r()*62)
          f(X,Y,W-1.43,14.33,'rgb('+t+','+t+','+t+')')
          f(X,Y+.1,W-2.8,1.01,'#ffffff4a')
          f(X,Y+13.1,W-1.4,1.41,'#180d0c52')
          for(let a=0;a<9;a++)f(X+r()*40,Y+r()*14,r()*9,1.81,'#4520101c')
       }
    }noise(25)
 },{vertexColors:true},2.64)
 tex('windows',768,768,(g,w,h,f,r,noise)=>{
   for(let i=0;i<36;i++){
      let a=i%6,t=floor(i/6),x=a*128,y=t*128
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,128,128);g.clip()
      let casing=['#d2c8b4','#615548','#863f32','#eee3c5','#43342a','#171e1b'][t]
      const v=g.createLinearGradient(0,0,0,128)
      v.addColorStop(0,t>=4?'#34261d':'#7792a4');v.addColorStop(.53,t>=4?'#5f402c':'#48525b');v.addColorStop(1,t>=4?'#221313':'#202426')
      f(0,0,128,128,v)
      for(let j=-1;j<3;j++){
         let u=6+j*53,d=13+r()*36
         f(u,d,54,124,'#1a1e2188')
         for(let c=0;c<3;c++)for(let q=0;q<6;q++)f(u+2+c*16,d+4+q*22,10,15,'#abbaaf30')
      }
      if(t<=3){
         if(a%3!==0){const h=3+r()*68;f(0,0,128,h,'#cac1a7bf');for(let i=2;i<h;i+=3)f(0,i,128,1,'#615c4d38')}
         for(let j=1;j<3;j++)if(t!==1)f(j*42,0,2,128,casing)
         for(let j=1;j<6;j++)if(t!==1)f(0,j*21,128,1.4,casing)
      }else barWindow(g,f,r,i)
      for(let j=0;j<4;j++)f(r()*117,0,2+r()*13,128,'#d4eaf416')
      f(0,62,128,t===5?1:4,casing)
      f(0,0,128,6,casing);f(0,122,128,6,casing);f(0,0,6,128,casing);f(122,0,6,128,casing)
      f(0,0,5,128,'#0f0c0b91');f(0,0,128,9,'#140f10a4');f(0,124,128,1.05,'#ffffff64')
      g.restore()
   }noise(12)
 },{metalness:.15,roughness:.31})
 tex('broad',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#a48e7c')
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
       const x=i*64,y=j*64
       f(x,y,1,64,'#58483c');f(x,y,64,1,'#523f329e')
       f(x+14,y+10,36,43,'#614e43');f(x+16,y+13,31,38,'#372f2c')
       let v=g.createLinearGradient(0,y+14,0,y+49)
       v.addColorStop(0,r()>.44?'#66757f':'#545659')
       v.addColorStop(1,r()>.8?'#af9574':'#212526')
       f(x+17,y+15,27,34,v);f(x+43,y+14,2,35,'#b2baba45')
       if(r()<.2)f(x+17,y+16,27,18,'#b3a18993')
       f(x+55,y,3,64,'#ddd2be44')
    }noise(15)
 })
 if(!near)return m
 tex('labels',1024,1152,(g,w,h,f)=>{
    for(let [i,s] of titles.entries()){
      const x=i%2*512,y=floor(i/2)*64
      f(x,y,512,64,names[i]||'#322523')
      g.save();g.translate(x+256,y+34)
      g.fillStyle=i>21&&i<27?'#f6f6db':'#f2ddad'
      g.textAlign='center';g.textBaseline='middle'
      g.font=(i===1?'italic ':'')+'bold 49px '+(i>=22&&i<=26?'Arial':'Georgia')
      if(s.length<9)g.scale(1.5,1)
      g.fillText(s,0,0,s.length<9?304:468)
      g.restore()
      f(x+7,y+3,498,1.27,'#d8c9a668');f(x+7,y+59,498,1.27,'#d8c9a66c')
    }
 })
 tex('stock',1024,512,barSheet,{roughness:.318,metalness:.11,alphaTest:.3})
 tex('service',768,768,pubSheet,{vertexColors:true,side:T.DoubleSide,alphaTest:.396,roughness:.705})
 tex('cloth',512,512,pubCloth,{vertexColors:true,side:T.DoubleSide,roughness:.917})
 if(!m.pane){
    const pane=window.WallDistrictGlass?.(k)
    m.pane=pane?.clone()||new T.MeshStandardMaterial({color:0x386074,roughness:.25})
    if(pane){
       m.pane.onBeforeCompile=pane.onBeforeCompile
       m.pane.defaultAttributeValues=pane.defaultAttributeValues
       m.pane.customProgramCacheKey=()=>pane.customProgramCacheKey()+'-tavern'
    }
    Object.assign(m.pane,{opacity:.214,transparent:true,forceSinglePass:true,depthWrite:false,side:T.DoubleSide})
    m.pane.userData.noShadow=true
 }
 m.shade??=new T.MeshBasicMaterial({map:k.tex(72,72,c=>{
   const g=c.createRadialGradient(36,36,0,36,36,36)
   g.addColorStop(0,'#120f0ded');g.addColorStop(.51,'#17151694');g.addColorStop(1,'#1b171600')
   c.fillStyle=g;c.fillRect(0,0,72,72)
 },true),transparent:true,opacity:.734,depthWrite:false})
 tex('wood',512,256,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#ecd4ae')
    for(let j=0;j<850;j++)f(462*r(),256*r(),86*r(),1+r()*3,'#6e472316')
    for(let i=0;i<5;i++){f(0,i*h/5,w,2.22,'#513721');f(0,i*h/5+2,w,1.5,'#fff3c7')}
    noise(19)
 },{vertexColors:true})
 tex('slab',256,256,(g,w,h,f,r,noise)=>{
   f(0,0,w,h,'#bdb9ae');for(let i=0;i<2;i++)for(let j=0;j<2;j++)f(i*128,j*128,126.9,126.4,['#e1e0dc','#dad9d4','#d7d5cd'][floor(3*r())]);noise(44)
 },{vertexColors:true},2.2)
 if(!k.shared.citySettMap||!window.FinancialSetts){
 tex('setts',768,768,(g,W,H,f,r,noise)=>{
    f(0,0,W,H,'#56534b')
    for(let j=0;j<28;j++){
       const h=H/28,y=j*h
       for(let i=-1;i<12;i++){
         const x=i*64+(j%2)*32,lo=1.27+r()*2,hi=2+r()*2.1,v=floor(r()*52+103),c=r()*16-8
         g.fillStyle='rgb('+(v+c)+','+v+','+(v-c*.68)+')'
         g.beginPath();g.moveTo(x+lo,y+4);g.lineTo(x+lo+3,y+lo);g.lineTo(x+57,y+lo);g.lineTo(x+62,y+5);g.lineTo(x+63,y+h-hi-2);g.lineTo(x+58,y+h-hi);g.lineTo(x+5,y+h-hi);g.lineTo(x+2,y+h-6);g.closePath();g.fill()
         f(x+5,y+lo,50,1.45,'#fffbdb66');f(x+57,y+5,1.52,h-12,'#f4efd14d');f(x+6,y+h-hi-2,49,2,'#1615154a')
         for(let j=0;j<12;j++)f(x+3+51*r(),y+5+18*r(),3+r()*6,2+r()*4,'#81807f43')
       }
    }noise(59)
 },{roughness:.87},3.67)
 k.phases(function settRelief(){m.setts.bumpMap=m.setts.map;m.setts.bumpScale=.045})
 }
 m.bulb??=new T.MeshStandardMaterial({color:0xffe1a1,emissive:0xffbb6b,emissiveIntensity:2.35})
 return m
}

// Central walking lane. The motor-vehicle centerline runs west of the
// historic street's midpoint near the middle of the bend.
const stations=[[440,2156],[450,2135],[454.8,2123],[458.8,2107],[462.35,2089],[470,2053]]
function axis(z){
   let i=1
   while(i<stations.length-1&&stations[i][1]>z)i++
   const [x,a]=stations[i-1],[X,b]=stations[i],s=(X-x)/(a-b)
   const angle=z>2134?.444:z>2123?.387:z>2107?.245:.207
   return [x+(a-z)*s,angle]
}

// Keep the four walk-in addresses served by the city shop index. Widths and
// offsets follow the street retail survey. Rebase the thresholds to this pad.
const stores=[
 [1087244,1,0,45,'Havana Social',17,2495,-2.922922338,6.955844676],
 [1000841,6,2,62,"Harry's Side Bar",42,2498,3.768181632,8.646363264],
 [1077806,5,4,66,'787 Coffee',9,2501,7.523358331,6.428358331],
 [1000014,6,5,60,"Bombay's",17,2504,.735,7.014659406]
].map(([bin,i,j,num,title,kind,sign,offset,w],index)=>{
   const q=footprints[bin],dx=q[j*2]-q[i*2],dz=q[j*2+1]-q[i*2+1]
   const edgeX=q[i*2]+dx*.5,edgeZ=q[i*2+1]+dz*.5,edgeW=hypot(dx,dz)
   const ry=-atan2(dz,dx),s=sin(ry),c=cos(ry),x=edgeX+c*offset,z=edgeZ-s*offset
   const street=index<2?'Stone Street':'Pearl Street',lift=index<2?.151:.041
   return {id:String(bin),i,j,x,z,edgeX,edgeZ,edgeW,offset,w,s,c,ry,lift,title,street,num,
      jEnd:j,kind:kind===9?'coffee':kind===42?'bar':'dining',type:kind,seed:bin%65536,sign,
      label:title.toUpperCase(),name:title.toUpperCase(),address:num+' '+street,
      depth:9.8,landmark:true,gap:index===0?1.56:index===2?.32:.07,h:3.48,head:3.06,key:[0,15,18,19][index]}
})
const byStore=Object.fromEntries(stores.map(p=>[p.id,p]))
function init(k){
   const grade=k.height?.(Ox,Oz)??3
   for(const p of stores){
      const row={...p,j:p.type,y:grade+p.lift,base:grade}
      p.walls=window.CityShopRooms?.walls(row)||[]
      ;(k.landmarkRetail??=[]).push(row)
   }
}
const storeWalls=stores.map(p=>{
   const q=footprints[p.id],poly=[]
   for(let j=0;j<q.length/2;j++){
      if(j>p.jEnd&&j<p.i)continue
      poly.push([q[j*2]-Ox,q[j*2+1]-Oz])
      if(j===p.jEnd){
          let a=p.w/2
          for(let [u,v] of [[a,0],[a,-p.depth],[-a,-p.depth],[-a,0]])
             poly.push([p.x+u*p.c+v*p.s-Ox,p.z-u*p.s+v*p.c-Oz])
      }
   }
   return poly
})
function insideStore(x,z){
   for(const p of stores){
      let dx=x-p.x,dz=z-p.z
      if(abs(dx)>14||abs(dz)>14)continue
      const u=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
      if(v< -p.depth||v>p.gap+.2||abs(u)>p.w*.5)continue
      return {p,u,v}
   }
}

const stops=[]
for(let s of S)for(let i=0;i<28;i++){
   const z=2145.2-i*2.76+(s>0?.14:0)
   if(z>2120&&z<2127&&s>0||s<0&&z>2084&&z<2095||s>0&&(i===16||i===23)||s<0&&i===7)continue
   let [x,a]=axis(z),d=s*(z>2135?2.49:2.37)
   stops.push([x+d*cos(a),z+d*sin(a),a,i,s])
}
const hx=459.98,hz=2123.185,ha=-atan2(7.33,-1.54),hc=cos(ha),hs=sin(ha)
function barLocal(x,z){return [hc*(x-hx)-hs*(z-hz),-(hs*(x-hx)+hc*(z-hz))]}
// The public cut-through joins the main bays on Broad and Coenties Alley.
const inside=(x,z)=>{
   let dx=x-433.89,dz=z-2169.14
   return [-dx*.7263-dz*.6874,-dx*.6874+dz*.7263]
}
const broadWalls=[
  [[453.93,2181.16],[435.76,2170.26],[399.21,2209.07],[410.99,2226.43],[417.74,2227.61],
   [425.61,2222.27],[450.68,2195.87],[455.58,2187.71]],
  [[432.02,2168.02],[396.61,2205.23],[384.83,2187.87],[386.17,2181.1],[394.05,2175.76],[402.49,2166.97],
   [407.39,2158.81],[413.85,2157.12]]
].map(poly=>poly.map(([x,z])=>[x-Ox,z-Oz]))
function walk(x,z){
   x+=Ox;z+=Oz
   const hit=insideStore(x,z)
   if(hit&&(hit.v<.04||hit.p.gap>1||abs(hit.u)<.84))return hit.p.lift
   if(z>2165&&z<2211&&x>393&&x<439){let [a,b]=inside(x,z);if(abs(a)<2.32&&b>-.76&&b<53.09)return .074}
   if(z<2058||z>2154)return null
   let [u,d]=barLocal(x,z)
   if(abs(u)<3.54&&d>-.06&&d<10.64)return .156
   const [c,a]=axis(z),t=abs((x-c)*cos(a))
   return t<3.48?.068:t<5.16?.139:null
}
function block(x,z,y){
   x+=Ox;z+=Oz
   const shop=insideStore(x,z)
   if(shop&&y<4){
      const {p,u,v}=shop
      if(v>-.22)return v<.179&&abs(u)>.539
      if(abs(u)>p.w*.5-.19||v<.21-p.depth)return true
      return p.walls?.some(([a,b,c,d])=>u>a-.162&&u<c+.162&&v>b-.162&&v<d+.162)||false
   }
   if(z<2058||z>2154||x<434||x>476||y>5.5)return false
   let [u,d]=barLocal(x,z)
   if(d<-.178&&d> -1.173){
      if(abs(u-1.814)<.389&&abs(d+.799)<.308||abs(u+1.742)<.372&&abs(d+.536)<.238)return true
      if((abs(u)-3.018)**2+(d+.632)**2<.107)return true
   }
   if(abs(u)<3.88&&d>-.17){
      if(d<.52)return abs(u)>1.027
      if(d<(abs(u)<.738?10.037:9.72)){
         if(abs(u)>3.27||d>2.13&&u< -.52)return true
         return u>1.12&&d>1.38&&d<9
      }
      return d<14
   }
   for(let [X,Z,a] of stops)if(abs(x-X)<2&&abs(z-Z)<2&&abs((x-X)*cos(a)+(z-Z)*sin(a))<1.09&&abs((z-Z)*cos(a)-(x-X)*sin(a))<1.04)return true
   return false
}
const tavernWalls=[[[481.59,2123.91],[479.52,2132.49],[467.25,2129.09],[459.21,2126.85],
 ...[[3.66,10.55],[-3.43,10.55]].map(([u,d])=>[hx+u*hc-d*hs,hz-u*hs-d*hc]),[460.75,2119.52],[471.24,2121.73]].map(([x,z])=>[x-Ox,z-Oz])]
function build(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>1,r=k.rng(1913)
 const m=materials(k,near),Y=(lo,hi)=>(lo+hi)*.5
 const unit=new T.BufferGeometry(),pts=new T.Float32BufferAttribute(new Float32Array(12),3),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
 const colors=new T.Float32BufferAttribute(new Float32Array(12),3),color=new T.Color()
 unit.setAttribute('position',pts);unit.setAttribute('uv',uv);unit.setAttribute('color',colors);unit.setIndex([0,1,2,0,2,3])
 function quad(c,a,b,d,e,u=0,v=0,w=1,h=1,tint=0xffffff){
   pts.setXYZ(0,...a);pts.setXYZ(1,...b);pts.setXYZ(2,...d);pts.setXYZ(3,...e)
   uv.setXY(0,u,v);uv.setXY(1,u+w,v);uv.setXY(2,u+w,v+h);uv.setXY(3,u,v+h)
   if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
   unit.computeVertexNormals();k.add(unit,c)
 }
 function face(c,x,y,z,w,h,u=0,v=0,du=1,dv=1,tint=0xffffff){
    quad(c,[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],u,v,du,dv,tint)
 }


 // Restrict the profile to its exposed sides. The glazing, brick returns
 // and caps hide the other faces. This leaves room for people, food and
 // textile detail without increasing the original street geometry budget.
 function profile(indices){
   if(!near)return B
   const g=new T.BoxGeometry(),ix=g.index.array,M=new T.Matrix4(),scale=new T.Matrix4()
   g.setIndex(indices.flatMap(i=>Array.from(ix.slice(i*6,i*6+6))))
   return (x,y,z,w,h,d,c,a=0,b=0)=>{
      M.makeRotationY(a)
      if(b)M.multiply(scale.makeRotationX(b))
      M.multiply(scale.makeScale(w,h,d)).setPosition(x,y,z)
      k.add(g,c,M)
   }
 }
 const stile=profile([0,1,4]),railFace=profile([2,3,4])
 const post=profile([0,1,4,5]),bar=profile([2,3,4,5])
 const trimFace=profile([0,1,2,3,4]),tread=profile([2,4,5])
 function stone(x,y,z,w,h,c){
    if(near)face(m.wall,x,y,z,w,h,0,0,w,h,c)
    else face(c,x,y,z,w,h)
 }
 function glass(x,y,z,w,h,type=0){
    if(far)face(0x3b4043,x,y,z,w,h)
    else face(m.windows,x,y,z,w,h,floor(r()*6)/6+.001,(5-type)/6+.001,1/6-.002,1/6-.002)
 }
 const sign=(i,x,y,z,w,h)=>{if(near)face(m.labels,x,y,z,w,h,i%2*.5+.001,(17-floor(i/2))/18+.0005,.498,1/18-.001)}
 function beam(x,y,X,Y,z,h,d,c){B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x))}
 const seg=(x,z,X,Z,fn)=>G(Y(x,X),0,Y(z,Z),-atan2(Z-z,X-x),()=>fn(hypot(X-x,Z-z)))
 function mass(points,lo,hi,c,sides){
    const p=[]
    for(let i=0;i<points.length;i+=2)p.push(new T.Vector2(points[i],points[i+1]))
    if(T.ShapeUtils.isClockWise(p))p.reverse()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(a=>[a.x,hi,a.y]),3))
    g.setIndex(T.ShapeUtils.triangulateShape(p,[]).flatMap(([a,b,d])=>[a,d,b]))
    k.add(g,0x716e65)
    for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length],w=a.distanceTo(d)
       if(w<.01)continue
       seg(d.x,d.y,a.x,a.y,()=>{
          if(sides&&w>1.62)sides(w,lo,hi,c,d,a)
          else if(lo<2)stone(0,Y(lo,hi),0,w,hi-lo,c)
          else face(c,0,Y(lo,hi),0,w,hi-lo)
       })
    }
 }
 function trim(y,w,c,d=.36,h=.32){
   if(far)return
   railFace(0,y,.04,w,h,d*2,c)
   if(near){railFace(0,y-h*.6,.032,w,.075,d*1.46,shadow);railFace(0,y+h*.52,.064,w,.084,d*2.17,ivory)}
 }

 function molding(x,y,z,w,h,c){
   const a=x-w/2,b=x+w/2,lo=y-h/2,hi=y+h/2
   face(c,x,y,z,w,h)
   quad(c,[a,hi,z],[b,hi,z],[b,hi,0],[a,hi,0])
   quad(shadow,[a,lo,0],[b,lo,0],[b,lo,z],[a,lo,z])
 }
 function lintel(x,y,z,w,c){
   molding(x,y,z+.11,w,.158,c)
   if(near)face(shadow,x,y-.12,z+.043,w,.099)
 }
 function sash(x,lo,w,h,c,t,quality){
    glass(x,lo+h*.5,.083,w,h,t)
    if(!near||!quality)return
    lintel(x,lo+h+.09,.1,w+.31,c)
    molding(x,lo-.054,.282,w+.25,.126,c)
    if(quality===2){
      for(let s of S)stile(x+s*(w*.5+.056),lo+h/2,.118,.11,h,.206,c)
      molding(x,lo+h*.51,.203,w,.07,c)
    }
 }
 function wrought(x,y,w,n=12,h=.91,z=.89){
    bar(x,y+h,z,w,.066,.074,iron)
    bar(x,y+.12,z,w,.047,.058,iron)
    for(let j=0;j<=n;j++)face(iron,x+w*(j/n-.5),y+h/2,z+.026,.035,h)
    for(let a of S){post(x+a*w/2,y+h/2,z,.054,h,.055,iron);B(x+a*w/2,y+h,z*.5,.05,.067,abs(z),iron)}
 }
 function fire(x,y,d,w,count){
    for(let i=0;i<count;i++){
      let Y=y+i*d
      B(x,Y,.61,w,.136,1.21,iron)
      if(near){
         wrought(x,Y,w,19,.97,1.16)
         for(let a of S)beam(x+a*w*.34,Y,x+a*w*.2,Y-.47,.49,.081,.095,iron)
         if(i<count-1){
            let lo=x-w*.34,hi=x+w*.34
            for(let z of [.5,.975])beam(lo,Y,hi,Y+d,z,.075,.075,iron)
            for(let j=1;j<10;j++)B(lo+(hi-lo)*j/10,Y+d*j/10,.746,.29,.045,.49,iron)
         }
      }
    }
    if(near){
       for(let a of S)B(x+a*.29,y-.227,1.24,.05,.781,.065,iron)
       for(let i=0;i<3;i++)B(x,y+.16-i*.31,1.24,.62,.041,.046,iron)
    }
 }
 function light(x,y,z=.44){
    k.night?.light(x,y-.19,z,0xffbd78,.551,'lantern')
    B(x,y,z*.5,.053,.054,z,iron)
    B(x,y-.19,z,.218,.29,.216,m.bulb)
    B(x,y,z,.31,.087,.31,black)
    B(x,y-.37,z,.251,.073,.25,iron)
 }
 function door(x,w,c,room=null){
   trimFace(x,1.61,.118,w,3.05,.18,c)
   for(let s of S){
      const X=x+s*w*.232
      if(!room||!window.CityShopDepth?.bay?.(k,X,1.88,.219,w*.393,2.1,room,.673))glass(X,1.88,.219,w*.393,2.1,4)
      trimFace(X,.52,.24,w*.39,.43,.091,bronze)
      trimFace(X,.52,.297,w*.315,.33,.046,c)
      B(x+s*.114,1.26,.292,.035,.38,.078,gilt)
   }
 }
 function staffFlag(x,y,span,drop,irish=false){
    R(x,y-.138,.064,x,y+1.123,span+.886,.029,bronze,6)
    R(x,y-.012,.262,x,y+.028,.262,.068,gilt,7)
    B(x,y-.093,.147,.14,.289,.085,iron)
    const p=(i,j)=>{
       const t=i/9,v=j/4
       return [x+v*(.096*sin(t*7.7+v*1.16)+.061*sin(t*16.5-v)),
          y+.219+.745*t-drop*v-.116*v*t,.733+span*t+.132*v]
    }
    for(let i=0;i<9;i++)for(let j=0;j<4;j++){
       quad(m.cloth,p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),
          ((irish?263:5)+i*243/9)/512,(72+(3-j)*44)/512,243/9/512,44/512)
    }
 }
 function pubFront(w,n,key,doorIndex){
    if(key===12){
       staffFlag(-1.726,4.064,1.218,.879)
       staffFlag(1.712,4.039,1.183,.862,true)
       return
    }
    const awning=[5,8,9,15,17,20,32].includes(key)
    if([4,9,10,14].includes(key))staffFlag((key%2?1:-1)*w*.213,4.172,1.351,.982,key===10||key===14)
    const d=w/n
    for(let i=0;i<n;i++){
       if(i===doorIndex||key<0)continue
       const x=d*(i+.5)-w*.5
       if((i+key)%2===0){
          R(x,3.117,.263,x,3.043,.896,.019,iron,5)
          R(x,3.041,.843,x,2.635,.843,.009,bronze,4)
          basket(x,2.523,.844,1.031)
       }
       if(i===1||i===2&&doorIndex===1){
          B(x+.236,1.352,.364,.53,.863,.047,walnut)
          print(1,x+.236,1.352,.394,.502,.819)
          B(x+.236,1.784,.396,.552,.026,.121,0x9b773f)
          B(x+.236,1.756,.432,.34,.013,.026,m.bulb)
       }
       if(i===0||i===n-1){
          const u=x+(i===0?-1:1)*d*.266
          B(u,.782,.43,.809,.254,.331,green)
          B(u,.884,.43,.853,.067,.373,0x9b773f)
          print(0,u,.991,.523,.966,.649)
          print(0,u-.22,1.023,.463,.662,.554,0xc5d29d)
       }
    }
    if(awning){
       for(let s of S)R(s*(w*.48-.056),2.566,.283,s*(w*.48-.056),2.857,1.391,.024,bronze,6)
       B(0,2.681,1.469,w-.212,.023,.034,cream)
       B(0,2.9,1.468,w-.212,.018,.027,gilt)
    }else if([3,4,10,11,13,14].includes(key)){
       // Light folded canvas over the service windows. Keep the sign
       // and the door clear so every tenant has its own rhythm.
       const u=(doorIndex===0?1:-1)*d*.5,length=w-d-.161
       if(length<1.)return
       const c=[3,10,14].includes(key)?0x254432:0x71302b
       const ribs=Math.max(3,round(length/.412))
       for(let i=0;i<ribs;i++){
          const a=u+length*(i/ribs-.5),b=a+length/ribs
          quad(m.cloth,[a,2.785,1.046],[b,2.785,1.046],[b,3.176,.179],[a,3.176,.179],.006,.504,.487,.481,c)
          quad(m.cloth,[a,2.604,1.046],[b,2.604,1.046],[b,2.785,1.046],[a,2.785,1.046],.511,.505,.475,.482,c)
       }
       for(const s of S)R(u+s*length*.483,2.49,.261,u+s*length*.483,2.776,1.045,.023,bronze,6)
    }
 }
 function shop(w,n,key,c,mode=''){
   const d=w/n
   const burg=[3,5,8,9,11,18].includes(key),trim=burg?oxblood:[1,10,12,15].includes(key)?green:iron
   const front=mode==='stone'
   if(front||mode==='pearl')k.night?.shop(0,2.142,.388,w,0xffc181,.487)
   const tavern=key===12&&front,doorIndex=tavern?1:key%3===1?0:n-1
   if(!near){
      face(c,0,2,.082,w,3.95)
      for(let i=0;i<n;i++)glass((i+.5)*d-w/2,1.98,.1,d*.83,3.11,4)
      return
   }
   if(!tavern)face(c,0,1.98,.068,w,3.91)
    const room=key>=0&&!tavern?{x:0,w,h:3.171,j:[4,5,8,11,13,17,19,20].includes(key)?17:key===18?9:42,
       seed:1811+key*166+(front?7:1),entrySide:doorIndex?1:-1}:null
   for(let i=0;i<n;i++){
      const u=(i+.5)*d-w/2
      if(!(tavern&&i===1)){
         if(i===doorIndex)door(u,min(d-.26,1.85),trim,room)
         else{
            if(tavern)face(m.pane,u,1.866,.172,d-.19,2.115)
            else if(!room||!window.CityShopDepth?.bay?.(k,u,1.971,.172,d-.19,2.462,room,.584))
               glass(u,1.76,.172,d-.19,2.9,i%3?4:5)
            railFace(u,.454,.137,d,.68,.238,trim)
            trimFace(u,.46,.26,d*.83,.43,.076,bronze)
            trimFace(u,.46,.31,d*.78,.366,.048,trim)
            railFace(u,.849,.22,d,.085,.28,limestone)
            stile(u,2.03,.227,.066,2.34,.084,trim)
         }
         railFace(u,2.89,.193,d,.082,.13,trim)
      }
      if(front||mode==='pearl'){
         stile(u-d/2,1.88,.16,.24,3.79,.42,c)
         trimFace(u-d/2,.34,.19,.34,.61,.46,slate)
         trimFace(u-d/2,3.09,.205,.385,.18,.496,c)
      }
   }
   stile(w/2,1.87,.15,.248,3.8,.39,c)
   trimFace(0,3.48,.18,w,.512,.42,c)
   if(key<0||front&&key===1)return
   if(front)pubFront(w,n,key,doorIndex)
   const sw=min(5.46,w*.87)
   trimFace(0,3.48,.4,sw+.12,.511,.09,bronze)
   sign(key,0,3.483,.449,sw,.444)
   if(front||mode==='pearl'){
      for(let a of S)light(a*(w/2-.12),3.09,.56)
      if([1,5,8,9,15,17,20,32].includes(key)){
         B(0,3.15,.783,w-.26,.079,1.44,trim,0,.33)
         B(0,2.791,1.43,w-.26,.272,.075,trim)
         sign(key,0,2.79,1.472,w*.53,.257)
      }
      if(front&&[0,1,4,5,9,10,11,12,13,14,15].includes(key)){
         const x=(w/2-.42)*(key%2===0?1:-1)
         B(x,4.46,.99,.082,.08,2,iron)
         for(let a of S)B(x,4.22,1.32+a*.434,.037,.45,.042,bronze)
         B(x,3.89,1.32,.14,.72,1.32,trim)
         for(let a of S)G(x,0,1.32,a*H,()=>{
            sign(key===12?27:key,0,4.018,.074,1.29,.38)
            sign(key===12?28:key===13?31:key===11?30:34,0,3.69,.074,1.29,.27)
         })
      }
   }
 }


 // Per front number of lights, sign index, style. Pearl and Stone share lots.
 function shopFront(p,w,px,n,c){
    const signWidth=min(4.67,p.w-.26),col=p.key===0?0x936852:p.key===15?0x8d6250:limestone
    for(let a of S){
       const span=(w-p.w)/2-a*px,x=px+a*(p.w+span)/2
       if(span>1.02){
          G(x,0,0,0,()=>shop(span,max(1,round(span/2.4)),p.key===0&&a===1?1:-1,c,'shop'))
       }
       B(px+a*(p.w*.5+.095),1.78,.111,.247,3.67,.319,col)
       light(px+a*(p.w*.5-.16),2.89,.392)
    }
    B(px,3.54,.105,p.w+.12,.68,.29,c)
    if(p.key!==0){B(px,3.478,.264,signWidth+.12,.53,.127,bronze);sign(p.key,px,3.48,.333,signWidth,.462)}
    if(p.key===0){
       B(px,.015,.869,p.w+.12,.262,1.69,0x9c9991)
       B(px,3.088,.796,p.w-.11,.075,1.44,green,0,.29)
       B(px,2.798,1.49,p.w-.112,.242,.082,green)
       sign(0,px,2.798,1.534,p.w*.55,.228)
    }
 }
 function row(id,h,stories,c,faces){
    const pts=footprints[id],p=near?byStore[id]:null
    mass(id===1000841?pts.slice(0,24):pts,-.18,h,c,(w,lo,hi,c,d,a)=>{
      if(p&&abs((d.x-p.x)*p.s+(d.y-p.z)*p.c)<.025&&abs((a.x-p.x)*p.s+(a.y-p.z)*p.c)<.025){
        const center=(p.x-(d.x+a.x)*.5)*p.c-(p.z-(d.y+a.y)*.5)*p.s
        const u=max(-w/2,center-p.w/2),v=min(w/2,center+p.w/2),y=p.head+p.lift
        stone(0,Y(y,hi),0,w,hi-y,c)
        if(u>=v)stone(0,Y(lo,y),0,w,y-lo,c)
        else{
           if(u> -w/2+.006)stone(Y(-w/2,u),Y(lo,y),0,w/2+u,y-lo,c)
           if(v<w/2-.006)stone(Y(v,w/2),Y(lo,y),0,w/2-v,y-lo,c)
           stone(Y(u,v),Y(lo,p.lift),0,v-u,p.lift-lo,c)
        }
      }else if(id===1077219&&abs(d.x-460.75)<.02&&near){
        stone(0,Y(3.2,hi),0,w,hi-3.2,c)
        for(let s of S)stone(s*(w/4+1.597),1.55,0,w*.5-3.194,3.3,shadow)
      }else stone(0,Y(lo,hi),0,w,hi-lo,c)
    })
    for(let [i,j,n,key,side,style='',shade=c] of faces){
       seg(pts[2*i],pts[2*i+1],pts[2*j],pts[2*j+1],w=>{
          const main=side==='stone',pearl=side==='pearl',ped=style==='bank',high=style==='tower',folk=style==='tudor'
          let tall=stories,bottom=4.02,top=h
          if(far){
             if(main||pearl)face(0x3d3531,0,1.95,.13,w,3.8)
             return
          }
          if(near&&(shade!==c||ped||high)&&!(id===1000841&&key===15)){
             if(ped||high)face(m.slab,0,h/2,.038,w,h,0,0,w,h,shade)
             else stone(0,h/2,.038,w,h,shade)
          }
          let d=w/n
          const q=style==='dutch'||style==='renaissance'||style==='gothic'
          if(ped||high){
             for(let y of [3.38,8.4,h-.61])trim(y,w,shade,.34,.32)
             if(high)trim(h-8.73,w,shade,.33,.39)
             bottom=ped?2.99:7.32
             if(high){
                for(let m=0;m<n;m++){
                   let x=(m+.5)*d-w/2
                   glass(x,3.76,.132,d*.55,5.83,1)
                   if(near)for(let j=0;j<=12;j++)face(0x67594a,x,j*.54+.49,.149,d*.55,.026)
                }
             }else{
                for(let m=0;m<n;m++)glass((m+.5)*d-w/2,1.48,.13,d*.61,1.88,0)
                if(near&&n===8){
                   for(let s of S){
                     R(s*1.7,.15,1.07,s*1.7,5.69,1.07,.29,shade,10)
                     for(let y of [.24,5.39])B(s*1.7,y,1.07,.87,.43,.87,limestone)
                     beam(s*2.28,6.21,0,7.11,1.27,.22,.44,shade)
                   }
                   B(0,5.91,.62,4.54,.56,1.86,shade)
                   door(0,2.49,walnut);sign(16,0,3.51,.22,2.57,.44)
                   for(let a of S)for(let j=0;j<10;j++)B(a*(2.74+j*.71),.68,.68,.058,1.31,.049,iron)
                   for(let a of S)B(a*5.97,1.34,.68,6.73,.055,.07,iron)
                }
             }
          }else{
            const s=style==='gothic'?limestone:key===13?0xbeb2a3:key===11?0xa67b65:key===0?0x98816d:key===6?0x8b877a:0xb6aca1
            const live=p&&side===(p.street==='Stone Street'?'stone':'pearl')&&(key===p.key||folk)
            if(live)shopFront(p,w,p.key===15?0:p.offset,n,s)
            else shop(w,folk?6:max(2,min(n,round(w/2.01))),key,s,side)
            if(folk&&near&&main&&!live){
               B(-w*.25,3.49,.47,4.56,.58,.14,green);sign(0,-w*.25,3.49,.55,4.27,.44)
               B(w*.25,3.49,.48,4.21,.57,.11,oxblood);sign(1,w*.25,3.49,.55,3.92,.43)
               for(let a of S)beam(-w*.41+a*1.87,3.83,-w*.41,4.65,.49,.19,.36,limestone)
            }
            trim(3.91,w,limestone,.19,.19)
          }
          trim(h-.19,w,ped?shade:style==='gothic'?limestone:shadow,.24,.24)
          const fh=(top-bottom)/(tall-1)
          for(let l=1;l<tall;l++){
            let amount=n
            if(folk)amount=l<4?8:7
            if(style==='dutch'&&l===tall-1)amount=2
            d=w/amount
            for(let i=0;i<amount;i++){
               const u=d*(i+.5)-w/2,y=bottom+(l-1)*fh
               const frame=ped?shade:folk?0xc29f83:style==='dutch'||style==='gothic'?cream:key===5?0xb1a390:0xd8c9ad
               const wide=q||folk?d*.68:min(1.46,d*.56),hh=fh*(q?.7:.61)
               if(!near&&high&&i%2===1)continue
               sash(u,y+.52,wide,hh,frame,folk?2:ped?0:key===8||key===14?0:key===11?1:0,
                    main?(q||folk?2:1):pearl&&l<3?1:ped?2:0)
               if(near&&ped&&l===1&&!(n===8&&abs(u)<d))for(let s of S)beam(u+s*wide*.67,y+hh+.75,u,y+hh+1.09,.19,.18,.317,shade)
               if(near&&main&&i>0&&l===2)B(u-d*.5,y+.31,.127,.115,.115,.178,iron,0,0,pi*.25)
            }
            if(near&&(q||style==='pizza'))B(0,yBand(l),.068,w,.122,.217,cream)
            function yBand(j){return bottom+fh*(j-1)+.16}
          }
          if(near&&key===13&&main){
            for(let s of S)B(s*w*.49,h/2,.073,.31,h,.24,cream)
            for(let j=0;j<3;j++)wrought((j-1)*w/3,4.43,w*.27,12,.61,.36)
          }
          if(near&&style==='dutch'){
            for(let j=0;j<5;j++)B(0,h+j*.44,.03,w*(.96-j*.18),.48,.6,shade)
            R(0,h+.77,.22,0,h+.77,.46,.603,cream,14)
            R(0,h+.77,.42,0,h+.77,.495,.4,iron,14)
            wrought(0,4.26,w*.8,21,.7,.46)
          }
          if(near&&style==='gothic'){
             for(let i=0;i<=n;i++)B((i/n-.5)*w,h*.56,.187,.19,h*.86,.38,cream)
             for(let i=0;i<n;i++)for(let s of S)beam((i/n-.5+.5/n)*w,h+.28,(i/n-.5+(.5+s*.43)/n)*w,h-.52,.16,.19,.41,limestone)
          }
          if(near&&folk){
             for(let j=-2;j<=2;j++)B(j*w*.225,14,.13,.27,20.83,.34,0x825849)
             for(let y of [10.21,17.36,23.46])B(0,y,.154,w,.31,.33,0xac8a69)
             for(let i=0;i<3;i++)for(let a of S)beam((i-1)*d*2.33,h+.95,(i-1)*d*2.33+a*2.3,h-.22,.29,.24,.62,shadow)
          }
          if(main||pearl){
            if([9,10,11,12,14].includes(key)&&!pearl)fire((key===14?-1:1)*w*.163,bottom+.34,fh,min(w*.66,4.25),tall-1)
            if(key===8&&main)fire(0,4.2,fh,w*.61,1)
            if(key===9&&pearl)fire(0,4.1,fh,w*.54,3)
            if(near&&key===14){
               const x=-w*.29
               R(x,4.61,.26,x,5.79,2.74,.039,bronze,7)
               for(let j=0;j<3;j++){
                  const a=[x,5.79-j*.226,2.74-j*.465],v=[x+.07,4.69-j*.226,2.74-j*.465]
                  const b=[x,5.79-(j+1)*.226,2.74-(j+1)*.465],d=[x+.07,4.69-(j+1)*.226,2.74-(j+1)*.465]
                  const c=[0xe38333,ivory,0x238257][j]
                  quad(c,a,b,d,v);quad(c,v,d,b,a)
               }
            }
          }
       })
    }
 }
 function split(id,i,j,parts){
    const p=footprints[id],a=p.slice(2*i,2*i+2),b=p.slice(2*j,2*j+2),q=[]
    let lo=i
    for(let [t,...face] of parts){
       let hi=j
       if(t!==1){hi=p.length/2;p.push(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))}
       q.push([lo,hi,...face]);lo=hi
    }
    return q
 }
 function streets(){
   k.phases(function stoneWest(){
    row(1000836,8.44,2,0x7f4c3d,[[4,3,3,8,'stone'],[3,2,6,8,'pearl'],[2,1,3,-1,'side'],[1,0,4,8,'pearl']])
    row(1000837,15.5,4,0x97503b,[[3,2,3,9,'stone'],[1,0,4,9,'pearl']])
    row(1000838,16.04,4,0xa25e46,[[4,2,3,10,'stone'],[1,0,4,10,'pearl']])
    row(1078964,16.15,4,0x914f39,[[4,3,3,11,'stone'],[1,0,4,11,'pearl']])
    row(1077219,16.93,4,0xb26955,[[4,3,3,12,'stone'],[1,0,4,12,'pearl']])
    row(1088620,22.4,6,0x924b42,[[4,3,3,13,'stone','pizza'],[1,0,6,13,'pearl']])
    row(1000840,19.3,5,0xa25446,[[6,5,5,14,'stone'],[1,0,4,14,'pearl']])
   },function stoneEast(){
    row(1087244,25.52,7,0x866450,[[1,0,7,1,'stone','tudor'],[6,1,8,0,'side'],[9,6,4,0,'side'],[11,10,3,-1,'side']])
    row(1000846,17.39,5,0xa15b47,[[2,0,4,2,'stone'],[5,4,3,2,'side']])
    row(1000845,17.53,5,0xa3564c,[[1,0,3,3,'stone'],[4,3,3,3,'side','renaissance',0xa88065]])
    row(1000844,14.33,4,0x9c5038,[[1,0,3,4,'stone'],[4,3,3,4,'side','renaissance',0x99654e]])
    row(1000843,13.51,5,0xbd8760,[[1,0,4,5,'stone','dutch'],[4,3,3,5,'side','dutch']])
    row(1000842,22.41,7,0xc9bcaa,[[0,7,6,6,'stone','gothic'],[7,4,8,-1,'side','gothic'],[4,2,5,6,'side','gothic']])
   },function hanoverFront(){
    // split() appends temporary vertices. Restore the footprint in this turn.
    const hanover=footprints[1000841],n=hanover.length
    const fs=[...split(1000841,6,2,[[.17,2,-1,'side','bank',0xac8e77],[.33,3,16,'stone','',0x8c5144],[.485198,3,-1,'stone','',0x914b42],[.7158,3,15,'stone','',0xb76f52],[1,5,14,'stone']]),
              ...split(1000841,0,10,[[.7,11,16,'pearl'],[1,4,-1,'side','bank',0xac8e77]]),[10,6,8,16,'side','bank',0xac8e77]]
    row(1000841,16.54,4,0x9a5542,fs)
    hanover.length=n
   },function cornerTower(){
    seg(473.09,2060.93,465.36,2097.62,w=>!far&&fire(-w*.3,4.13,4.06,5.91,3))
    row(1078995,45.31,12,0xd1c4b5,[[15,13,10,7,'side','tower'],[18,17,9,7,'side','tower'],[19,18,7,7,'side','tower'],[13,11,5,7,'side','tower']])
    B(446.96,49.84,2067.41,11.84,9.25,15.41,0x827e76,.259)
    for(let [x,z,Rd,h] of [[440.81,2047.74,2.78,59.2],[456.08,2082.01,1.76,54.74]]){
       R(x,0,z,x,h-5,z,Rd,limestone,12)
       R(x,h-5,z,x,h-1.08,z,Rd*.69,slate,12)
       R(x,h-1.16,z,x,h-.89,z,Rd*1.08,cream,12)
       if(!far){
         for(let i=0;i<10;i++)G(x,0,z,i*pi/5,()=>B(0,h-3,Rd*.81,.247,3.89,.27,cream))
         for(let y of [4,8.5,37.61,45.61,h-5.1])R(x,y,z,x,y+.32,z,Rd+.26,cream,12)
       }
       const f=new T.ConeGeometry(Rd,1.53,12);f.translate(x,h-.23,z);k.add(f,0x6e776f)
    }
   },function pearl(){
    row(1000852,18.15,5,0x985d42,[[2,1,3,17,'pearl'],[1,0,4,17,'side']])
    row(1077806,15.81,4,0x97523e,[[5,4,9,18,'pearl'],[7,5,11,18,'side']])
    row(1000014,15.19,5,0x985c46,[[6,5,3,19,'pearl']])
    row(1000013,19.72,5,0x814739,[[10,8,3,20,'pearl']])
    row(1086063,10.47,3,0x9d4937,[[3,2,4,32,'pearl']])
   })
 }


 function pearlDoor(x){
   // The museum entrance has a painted timber door, a leaded transom,
   // three worn treads and stone columns. The top opens to a balcony.
   B(x,1.61,.115,1.733,2.971,.217,0x46281c)
   for(let j=0;j<3;j++){
      const w=2.426-.145*j,d=1.41-.31*j
      B(x,.067+j*.142,d*.5,w,.142,d,0x8a8074)
      B(x,.141+j*.142,d*.5,w+.023,.018,d+.021,0xab9f8d)
   }
   for(let s of S){
      B(x+s*.383,1.522,.246,.724,2.16,.083,0x44291c)
      B(x+s*.762,1.541,.192,.073,2.258,.121,ivory)
      for(let j=0;j<3;j++){
         trimFace(x+s*.383,.811+j*.673,.305,.566,.491,.056,0x805645)
         trimFace(x+s*.383,.811+j*.673,.343,.518,.437,.036,0x5a3426)
      }
      B(x+s*.119,1.368,.361,.042,.328,.094,gilt)
      B(x+s*.944,.55,.631,.411,.315,.431,cream)
      B(x+s*.944,.716,.63,.357,.08,.373,ivory)
      B(x+s*.944,3.103,.627,.429,.106,.459,ivory)
   }
   glass(x,2.888,.226,1.545,.471,1)
   for(let i=-3;i<=3;i++)B(x+i*.242,2.89,.234,.026,.471,.041,cream)
   B(x,2.615,.229,1.569,.084,.144,ivory)
   R(x,2.88,.262,x,2.88,.291,.177,walnut,9)
   face(m.stock,x,2.88,.307,.26,.224,515/1024,(512-32)/512,28/1024,28/512)
   P(x,.018,.923,3.788,1.799,m.shade,0,-H)
   for(let s of S){
      const u=x+s*5.16,sw=s>0?1.134:1.046
      B(u,5.831,.199,sw,2.582,.061,0x233546)
      face(m.stock,u,5.926,.236,sw-.041,1.567,.753,.006,.244,.483)
      for(let y of [4.514,7.135]){
         R(u-.677,y,.207,u+.677,y,.207,.031,gilt,5)
         B(u,y+(y<5?.14:-.14),.24,sw-.071,.026,.019,gilt)
      }
      R(u-.47,4.717,.238,u-.47,6.947,.238,.009,bronze,4)
      R(u+.47,4.717,.238,u+.47,6.947,.238,.009,bronze,4)
   }
   tableGuest(-2.414,1.346,2.41,0,'view')
   tableGuest(1.986,1.293,-2.621,0,'view')
   tableGuest(2.547,1.629,-2.414,0,'view')
   tableGuest(6.431,1.247,2.354,0,'view')
 }
 function fraunces(){
   const p=footprints[1078965],pale=0xc9a471
   mass(p,-.19,10.51,0x9d503a)
   function side(a,b,front,n){
      seg(p[2*a],p[2*a+1],p[2*b],p[2*b+1],w=>{
         const c=front?0x9f5138:pale,d=w/n
         if(!front)stone(0,5.21,.05,w,10.5,c)
         if(far)return
         trim(10.48,w,cream,.39,.31);trim(3.72,w,ivory,.16,.15)
         for(let j=0;j<n;j++){
            const x=(j+.5)*d-w/2
            if(front&&j===2){
              if(near)pearlDoor(x)
              else {door(x,1.83,walnut);B(x,.23,.67,2.19,.34,1.31,shadow)}
              B(x,3.41,.41,2.51,.43,.76,cream)
              for(let a of S)R(x+a*.95,.25,.64,x+a*.95,3.19,.64,.139,ivory,8)
              wrought(x,3.74,2.39,14,.76,.86)
              if(near){light(x,2.61,.7);sign(21,x,3.43,.81,2.31,.34)}
            }else sash(x,1.12,1.22,1.96,cream,0,2)
            for(let l of [4.31,7.34])sash(x,l,1.27,1.99,cream,0,2)
            if(!near||front&&j===2)continue
           glass(x,.371,.094,1.19,.39,1)
            for(let j=0;j<5;j++)post(x-.48+j*.23,.39,.129,.051,.43,.062,iron)
         }
         if(near&&front){
           B(-w*.35,4.38,1,.097,.098,1.94,iron)
           B(-w*.35,3.63,1.47,.15,1.24,.96,walnut)
           for(let a of S)G(-w*.35,0,1.47,H*a,()=>{
              sign(21,0,4.04,.084,.89,.32)
              R(0,3.52,.082,0,3.52,.123,.327,cream,18)
              R(0,3.52,.124,0,3.52,.154,.241,slate,15)
           })
           R(0,8.89,.33,.27,12.4,3.83,.048,ivory,7)
           const flag=(s,t)=>[.27+s*2.65-t*.068,12.4-t*1.26-s*.81+.08*sin(s*9),3.83-t*1.26+.25*sin(s*8+t*.5)]
           for(let i=0;i<12;i++)for(let j=0;j<6;j++){
              quad(m.cloth,flag(i/12,(j+1)/6),flag((i+1)/12,(j+1)/6),flag((i+1)/12,j/6),flag(i/12,j/6),
                 (5+i*243/12)/512,(72+(5-j)*176/6)/512,243/12/512,176/6/512)
           }
           for(let s of S){
             B(s*1.45,1.38,.17,.51,.77,.22,bronze)
             for(let j=0;j<6;j++)face(cream,s*1.45,1.18+j*.083,.29,.39,.018)
             R(s*1.11,.4,1.27,s*1.11,1.19,1.27,.033,iron,6)
             R(s*1.11,1.19,1.27,s*1.11,1.3,.12,.033,iron,6)
           }
         }
      })
   }
   side(7,6,true,5);side(6,5,false,4)
   const A=[429.68,10.56,2256.84],B1=[441.07,10.56,2243.86],C=[450.19,10.56,2252.45],D=[436.82,10.56,2266.1]
   const U=[434.76,14.92,2257.43],V=[442.44,14.92,2248.85],W=[446.15,14.92,2252.24],X=[438.31,14.92,2260.86]
   for(let [a,b,c,d] of [[A,B1,V,U],[B1,C,W,V],[C,D,X,W],[D,A,U,X],[U,V,W,X]]){
     quad(0x81513f,a,b,c,d);quad(0x81513f,d,c,b,a)
   }
   if(far)return
   seg(441.07,2243.86,429.68,2256.84,w=>{
      for(let a of [-1,0,1]){
         const x=a*4.13
         B(x,11.38,-1.17,1.81,1.81,1.86,0xb5825e)
         glass(x,11.58,-.229,1.08,1.27,0)
         for(let s of S)beam(x+s,12.22,x,12.93,-1,.19,1.98,cream)
      }
      for(let a of S){
         B(a*6.23,13.17,-5.52,1.33,5.91,1.36,0x934934)
         B(a*6.23,16.1,-5.52,1.54,.27,1.66,cream)
      }
      wrought(0,14.91,9.21,28,.86,-3.92)
   })
 }
 function attic(){
   // Folded mansards, copper coping and roof access on the pair of old blocks.
   const attic=(x,z,X,Z,y,w,d,c)=>{
     seg(x,z,X,Z,L=>{
        B(0,y+.78,-d/2,L-.41,1.72,d-.46,c)
        B(0,y+1.95,-d/2,L-.98,1.16,d-1.44,slate)
        B(0,y+1.29,-.75,L,.17,2.94,c,0,1.079)
        if(far)return
        for(let j=0;j<w;j++){
           let a=(j+.5)*L/w-L/2
           B(a,y+1.18,-.56,1.69,1.84,1.17,c)
           glass(a,y+1.18,.035,1.17,1.27,0)
           for(let s of S)beam(a+s*.98,y+2.02,a,y+2.58,-.41,.17,1.32,limestone)
        }
     })
   }
   attic(451.2,2145,448.2,2150.6,8.46,1,22,0x4c4b48)
   attic(437.65,2145.03,446.27,2131.43,25.57,4,17,0x624537)
   attic(453.9,2104.2,456.8,2092.1,22.2,3,20,0x555a61)
   if(far)return
   for(let [x,z,h,ry] of [[466,2146,15.51,-.45],[462,2154,11.03,-.44],[441,2117,17.56,-.38],[474,2116,22.43,-.19],[473,2104,19.32,-.17],[479,2091,16.59,-.23],[478,2075,16.59,-.23],[475,2226,15.82,.71]]){
      G(x,0,z,ry,()=>{
         B(0,h+1.45,0,4.26,2.97,3.67,0x7c6958)
         B(0,h+2.96,0,4.39,.15,3.89,slate)
         for(let a of S)B(a*1.24,h+1.46,1.872,1.14,.86,.174,iron)
         R(1.28,h+2.94,.31,1.28,h+3.94,.31,.4,shadow,6)
      })
   }
 }


 function paving(){
   const granite=near&&k.shared.citySettMap&&window.FinancialSetts?.(k)
   // Match the two sidewalk lips to the curving pedestrian lane.
   for(let i=2058;i<2154;i++){
      const at=(z,u,y)=>{let [x,a]=axis(z);return [x+u/cos(a),y,z]}
      const strip=(u,v,h,c,tint=0xffffff)=>{
         quad(c,at(i+1,u,h),at(i+1,v,h),at(i,v,h),at(i,u,h),c===granite?200+u:u,2154-i-1,v-u,1,tint)
      }
      strip(-3.48,3.48,.069,near?granite||m.setts:0x777570)
      if(!near)continue
      for(let s of S){
         let u=s*3.48,v=s*5.23
         strip(min(u,v),max(u,v),.14,m.slab,0xada99f)
         strip(min(u,u+.227*s),max(u,u+.227*s),.148,m.slab,0x908e87)
         let a=at(i,u,.069),b=at(i+1,u,.069),d=at(i+1,u,.146),e=at(i,u,.146)
         if(s===1)quad(0x777066,e,d,b,a);else quad(0x777066,a,b,d,e)
         if(i%9===0){
            strip(min(u,u-.41*s),max(u,u-.41*s),.076,iron)
            for(let v=0;v<7;v++){
               let t=at(i+.11+v*.121,u-.19*s,.088)
               tread(...t,.39,.018,.039,slate,-axis(i)[1])
            }
         }
      }
   }
 }
 const serviceRects=[[2,197,254,280],[272,200,171,284],[455,200,171,284],
   [6,505,232,252],[258,506,247,247],[525,504,233,106],[525,627,233,106]]
 function print(i,x,y,z,w,h,tint=0xffffff){
    const [X,Y,W,H]=serviceRects[i]
    face(m.service,x,y,z,w,h,X/768,1-(Y+H)/768,W/768,H/768,tint)
 }
 function tableGuest(x,z,a,h=0,role='diner',floor=0,details=null){
    const f=k.frame().elements,list=k.parent?.userData
    if(!list)return
    const seated=h>0
    ;(list.bistro??=[]).push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],a+atan2(f[8],f[10]),
         f[13]+floor,h,seated,.069,seated,role,undefined,false,details])
 }
 const saucer=new T.CylinderGeometry(1,.78,1,7,1,true)
 const foamHead=new T.CircleGeometry(.045,6).rotateX(-H)
 const diningMatrix=new T.Matrix4()
 function plate(x,y,z,choice){
    const r=choice===0?.165:.143
    P(x,y+.004,z,r*2.89,r*2.74,m.shade,0,-H)
    k.add(saucer,cream,diningMatrix.makeScale(r*.908,.018,r*.908).setPosition(x,y+.01,z))
    const h=y+.019
    quad(m.service,[x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r],choice*.25+.002,.752,.246,.246)
 }
 function pint(x,y,z,tint=0xffffff){
    P(x,y+.005,z,.193,.177,m.shade,0,-H)
    const p=(j,h,r)=>[x+sin(j*pi/3)*r,y+h,z+cos(j*pi/3)*r]
    for(let j=0;j<6;j++){
       quad(m.service,p(j,0,.034),p(j+1,0,.034),p(j+1,.157,.046),p(j,.157,.046),
          (642+(j%2)*54)/768,.377,53/768,.359,tint)
    }
    k.add(foamHead,ivory,diningMatrix.makeTranslation(x,y+.158,z))
 }
 function basket(x,y,z,s=1){
    G(x,y,z,0,()=>{
       R(0,-.155*s,0,0,.047*s,0,.167*s,walnut,8)
       R(0,.021*s,0,0,.066*s,0,.184*s,bronze,8)
       for(let a of [-.893,0,1.117])G(0,0,0,a,()=>print(0,0,-.019*s,a*.068*s,.674*s,.699*s,a===0?0xffffff:0xc7c693))
    })
 }
 // The public walk runs down the middle between two rows of broad
 // transverse tables. Every pose, plate and pole uses the table frame.
 function lunch(i,s){
    const key=i*7+(s>0?2:9)
    const live=i<2||key%13<9
    const t=s>0?-1:1
    P(0,.029,0,3.349,2.79,m.shade,0,-H)
    for(const d of S){
       const x=d*.521*t,z=.184*d,full=(key+d+1)%5!==0
       if(live){
          const u=i%4===0?x:.48*t
          const group='street-'+i+'-'+s,style='street',angle=(d>0?pi:0)+.066*t
          const glass=(key+d)%3!==1
          tableGuest(u,.733*d,angle,.462,'diner',0,{group,style,side:d,
             pint:glass?t*.228*cos(angle)+.549*d*sin(angle):null,plate:full})
          if((key+d)%5===2)tableGuest(-u,.723*d,(d>0?pi:0)-.09*t,.462,'diner',0,
             {group,style,side:d,pint:null,plate:false})
          if(full)plate(u,.759,z,(i+(s<0?1:0)+(d>0?2:0))%4)
          if(glass)pint(u+t*.228,.759,z,d<0?0xffffeb:0xd59371)
          if(!full)B(u,.765,z,.191,.008,.258,ivory,.19*t)
       }
    }
    if(key%5!==4){
       const x=(key%2?-1:1)*.171
       B(x,.836,.016,.144,.151,.116,key%3?iron:green)
       B(x,.917,.016,.119,.025,.084,ivory)
       B(x,.941,.016,.103,.049,.035,cream)
       if(key%3===1){
          R(-x,.759,.026,-x,.849,.026,.047,bronze,5)
          print(0,-x,.845,.037,.217,.261)
       }else if(key%3===2){
          R(-x,.759,.018,-x,.907,.018,.032,green,5)
          R(-x,.908,.018,-x,.986,.018,.016,green,5)
          face(cream,-x,.845,.049,.041,.078)
       }
    }
 }
 function parasol(i,s){
    // Align the canopy lettering to the nearest measured shop front.
    const signId=(s>0?[8,9,10,11,12,13,13,14,14,14,14,15,15,-1]:[0,1,1,2,3,4,4,5,6,6,-1,-1,-1,-1])[i/2]
    const color=signId<0||i%10===2?0xffedd0:
       [0,4,10,15].includes(signId)?0x214738:[5,8,11].includes(signId)?0xaa2332:0x233449
    const Y=2.306+.164*sin(i*13.64+2*s),size=1.493+.081*cos(i*4.71+s)
    R(0,0,0,0,Y+.583,0,.031,walnut,6)
    R(0,Y+.459,0,0,Y+.578,0,.093,bronze,7)
    R(0,1.966,0,0,2.053,0,.066,bronze,6)
    for(let h=0;h<8;h++){
       const p=(n,y,r)=>[r*cos(n*pi/4),y,r*sin(n*pi/4)]
       const a=p(h,Y,size),b=p(h+1,Y,size),c=p(h+1,Y+.493,.082),d=p(h,Y+.493,.082)
       const u=p(h,Y-.157,size),v=p(h+1,Y-.157,size)
       const cloth=(i===4||i===20)&&h%2?0xeee0c2:color
       quad(m.cloth,a,b,c,d,.005,.504,.489,.488,cloth)
       quad(m.cloth,v,u,a,b,.51,.507,.478,.486,cloth)
       if(h%2===0&&signId>=0){
          const near=(n,y)=>p(n,y,size+.008)
          quad(m.labels,near(h+1,Y-.145),near(h,Y-.145),near(h,Y-.012),near(h+1,Y-.012),
             signId%2*.5+.001,(17-floor(signId/2))/18+.0005,.498,1/18-.001)
       }
       quad(bronze,[0,Y+.422,0],a,[a[0],a[1]-.031,a[2]],[0,Y+.378,0])
       quad(bronze,[0,Y-.158,0],p(h,Y+.297,size*.37),p(h,Y+.276,size*.37),[0,Y-.199,0])
    }
 }
 const board=profile([0,1,3,4,5])
 function table(){
    if(far)return
    const work=[]
    for(let q=0;q<stops.length;q+=6)work.push(function outdoorDining(){
       for(let j=q;j<Math.min(q+6,stops.length);j++)serve(stops[j])
    })
    k.phases(...work)
 }
 function serve([x,z,a,i,s]){
    G(x,.068,z,-a,()=>{
      const wood=[0xbb7d37,0xce984e,0x9c582d,0xb98751,0x9b672e,0xbb4e34,0x82482d][(s===1?i:2*i+1)%7]
      board(0,.721,0,2.07,.074,.714,wood)
      if(near)quad(m.wood,[-1.035,.758,.357],[1.035,.758,.357],[1.035,.758,-.357],[-1.035,.758,-.357],0,0,1,1,wood)
      for(let j of S){
         board(0,.432,.734*j,2.055,.071,.287,wood)
         if(!near)continue
         const u=.734*j+.1435,v=u-.287
         quad(m.wood,[-1.0275,.4675,u],[1.0275,.4675,u],[1.0275,.4675,v],[-1.0275,.4675,v],.13,.412,1,.374,wood)
         for(let t of S){
           post(j*.757,.374,t*.312,.082,.81,.072,green,0,-t*.565)
           B(j*.757,.343,t*.67,.072,.087,.47,green)
           post(j*.9,.197,t*.754,.074,.419,.062,green)
         }
      }
      if(!near)return
      lunch(i,s)
      if(i%2===0)parasol(i,s)
    })
 }
 function cord(){
   if(!near)return
   const bead=new T.LatheGeometry([[0,-.062],[.057,-.012],[.024,.058]].map(([r,y])=>new T.Vector2(r,y)),5)
   // The lower ring collapses at the pole, leaving one face per facet.
   const ix=bead.index.array
   bead.setIndex(Array.from(ix).filter((_,i)=>i%12>=3))
   // A tapered glass bulb hangs from each socket along the sag.
   for(let j=0;j<18;j++){
      let z=2144.35-j*4.58,[x,a]=axis(z)
      G(x,0,z,-a,()=>{
         const f=t=>[-5.8+11.6*t,5.94+(j%4)*.16-1.47*4*t*(1-t),3.035*(t-.5)]
         for(let q=0;q<13;q++){
            let p=f(q/13),w=f((q+1)/13)
            const a1=[p[0],p[1]+.021,p[2]-.011],b1=[w[0],w[1]+.021,w[2]-.011]
            quad(iron,p,w,b1,a1);quad(iron,a1,b1,w,p)
            if(q===0)continue
            const [a,b,d]=p
            // A sample for each four adjacent pendants keeps the pool
            // broad and leaves room for wall lanterns in the light grid.
            if(q%4===2)k.night?.light(a,b-.18,d,0xffc882,.468,'festoon')
            face(iron,a,b-.066,d,.065,.146);face(iron,a,b-.066,d,-.065,.146)
            G(a,b-.177,d,0,()=>k.add(bead,m.bulb))
         }
      })
   }
 }
 function streetLamp(x,z,signage=-1){
    if(!near)return
    G(x,.14,z,0,()=>{
       k.night?.light(0,3.995,0,0xffd199,.841,'globe')
       for(let [lo,hi,r] of [[0,.14,.241],[.15,.43,.176],[.41,.86,.146],[.86,3.37,.073],[3.35,3.5,.151],[3.45,3.65,.093],[3.64,3.73,.18]])R(0,lo,0,0,hi,0,r,iron,7)
       for(let [lo,hi,r,s,col] of [[3.71,4.31,.159,.291,m.bulb],[4.31,4.39,.324,.339,iron],[4.39,4.56,.332,.079,iron],[4.56,4.7,.095,.005,iron]]){
          const g=new T.CylinderGeometry(s,r,hi-lo,6)
          g.translate(0,Y(lo,hi),0);k.add(g,col)
       }
       for(let j=0;j<6;j++){
         let a=j*pi/3
         R(.159*sin(a),3.71,.159*cos(a),.291*sin(a),4.31,.291*cos(a),.022,iron,4)
       }
       if(signage!==-1){
          for(let a of S)G(0,0,0,a===1?0:pi,()=>{
             sign(signage,.0,3.16,.126,1.21,.257)
             sign(22,0,2.86,.126,1.21,.257)
          })
          for(let y of [2.86,3.16])B(0,y,0,1.28,.271,.197,green)
       }
    })
 }
 function fixtures(){
    if(!near)return
    for(let j=0;j<10;j++){
       const z=2146-j*9.23+(j===7?2.48:0),[x,a]=axis(z),s=j%2?1:-1
       streetLamp(x+s*3.72/cos(a),z,j===0?26:j===6?24:j===9?25:-1)
    }
    for(let z of [2148.49,2061.23]){
       let [x,a]=axis(z)
       G(x,0,z,-a,()=>{
         for(let j of [-3,-2,-1,1,2,3]){
            R(j,.065,0,j,.89,0,.088,iron,8)
            R(j,.72,0,j,.78,0,.094,shadow,8)
         }
       })
    }
 }


 function broadStreet(){
   const p=footprints[1066031],c=0x988678
   mass(p,9.41,131.4,c,(w,lo,hi)=>{
      const n=round(w/2.56)
      face(m.broad,0,69.28,.012,w,119.74,0,0,n/8,30/8)
      if(!far)for(let y of [9.7,129.47])trim(y,w,c,.38,.33)
   })
   function wall(x,z,X,Z,main){
      seg(x,z,X,Z,w=>{
         let n=main?9:max(1,round(w/5.1)),d=w/n
         if(far){face(slate,0,4.67,0,w,9.54);return}
          if(main)k.night?.shop(0,2.846,.63,w,0xffdbad,.792)
         for(let i=0;i<n;i++){
            const u=(i+.5)*d-w*.5
            if(!(main&&i===4))glass(u,4.53,0,d+.01,9.95,4)
            if(near||main)B(u-d/2,4.54,.177,.842,9.98,.633,c)
            if(!near)continue
            B(u-d/2,1.89,.4,.29,4.15,.22,slate)
            if(main&&i===4){
               for(let a of S)B(a*(d-.83)*.5,4.57,.503,.055,9.12,.08,m.bulb)
               B(0,9.07,.51,d-.74,.086,.085,m.bulb)
               sign(35,-d/2,5.07,.505,.81,.391)
            }else{
               B(u,4.13,.14,.109,8.78,.127,iron)
               for(let j of [-1,0,1])beam(u+j*.87-.47,7.66,u+j*.87+.33,6.22,.179,.064,.051,m.bulb)
            }
         }
         B(w/2,4.54,.166,.847,9.98,.654,c)
      })
   }
   for(let [a,b] of [[0,15],[15,13],[13,12],[12,10],[10,9],[9,7],[7,5],[5,4],[4,3],[3,2],[2,1],[1,0]])
      wall(p[a*2],p[a*2+1],p[b*2],p[b*2+1],a===12||a===3)
   if(!near)return
   G(433.89,0,2169.14,atan2(35.98,-38.01),()=>{
       for(let i=0;i<8;i++)for(let side of S)
          k.night?.light(side*1.966,2.384,-3.11-6.56*i,0xffdaa9,1.118,'store')
      B(0,-.029,-26.17,4.36,.19,53.41,slate)
      B(0,9.28,-26.17,4.41,.54,53.59,shadow)
      quad(m.slab,[-2.21,.074,.49],[2.21,.074,.49],[2.21,.074,-52.91],[-2.21,.074,-52.91],0,0,4.42,53.4,0xcac4b5)
      for(let a of S){
         B(a*2.153,4.49,-26.17,.169,9.18,53.21,0x846147)
         B(a*2.029,1.18,-26.17,.069,2.37,52.1,0xbeb9aa)
         B(a*1.994,2.41,-26.17,.049,.04,52.16,m.bulb)
         G(a*2.04,0,-26.17,-a*H,()=>{
            for(let j=-5;j<=5;j++){
               let x=j*4.61
               glass(x,4.99,0,3.68,4.81,1)
               B(x-2.15,4.49,.06,.194,8.73,.067,bronze)
            }
         })
      }
      for(let j=0;j<31;j++){
         let z=-1.11-j*1.65
         B(0,8.73,z,4.19,.167,.177,0x56412e)
         B(0,8.57,z,3.41,.069,.088,m.bulb)
      }
   })
 }
  function porch(){
    // This porch faces west. Keep the full-height bays open behind the
    // etched windows so viewers can see the booths from the street.
    const brass=0xb09055
    B(0,2.998,.163,2.158,.257,.086,green)
    B(0,2.826,.192,2.157,.051,.089,brass)
    sign(12,0,2.998,.211,2.033,.194)
    for(const s of S){
       B(s*2.282,2.947,-.038,2.179,.403,.178,green)
       B(s*2.284,.339,.004,2.186,.703,.212,green)
       B(s*2.225,.705,.273,2.041,.043,.044,brass)
       B(s*2.343,2.468,.077,2.094,.062,.085,brass)
       B(s*3.284,1.461,.048,.197,2.916,.187,green)
       print(4,s*2.38,1.873,.026,.941,.851)
       print(s<0?5:6,s*2.348,2.865,.246,1.116,.37)
       B(s*2.343,2.861,.196,1.182,.416,.082,walnut)
       for(let i of [-1,1])B(s*2.348+.485*i,2.863,.258,.027,.028,.019,brass)
       // The two entry leaves fold back against the inside jambs.
       const x=s*1.17
       B(x,1.411,-.683,.129,2.819,1.087,green)
       B(x-s*.067,.665,-.681,.021,1.064,.836,walnut)
       G(x-s*.082,0,-.679,-s*H,()=>glass(0,1.807,0,.779,1.432,5))
       R(x-s*.113,.863,-1.018,x-s*.113,1.315,-1.018,.016,brass,6)
       for(let y of [.891,1.284])R(x-s*.073,y,-1.018,x-s*.117,y,-1.018,.017,brass,6)
       // Coopered half-barrels sit against the pilasters.
       const u=s*3.018,v=.632
       P(u,.018,v,1.314,1.032,m.shade,0,-H)
       R(u,-.023,v,u,.554,v,.274,walnut,11)
       for(const y of [.062,.423,.554])R(u,y-.021,v,u,y+.016,v,.283,iron,11)
       R(u,.566,v,u,.58,v,.262,0x302616,11)
       for(let i=0;i<4;i++)G(u+i*.031-.052,.656,v+i*.023-.051,i*.971,()=>print(0,0,0,0,.81,.979,i%2?0xb8cb83:0xffffff))
       R(s*3.094,3.311,.278,s*3.094,3.513,1.03,.023,brass,6)
       R(s*3.094,3.465,.923,s*3.094,2.988,.923,.009,iron,5)
       basket(s*3.094,2.95,.923,1.227)
    }
    B(0,.011,-.389,1.932,.032,1.313,0x2b2d28)
    for(let i=0;i<8;i++)B(0,.03,-.019-i*.063,1.83,.008,.023,iron)
    B(0,-.034,.313,2.032,.064,.242,0x857d70)
    B(0,.001,.176,1.995,.034,.076,brass)
    // A blackboard and a small host station on opposite sides.
    G(-1.742,0,.593,.19,()=>{
       B(0,.657,0,.637,1.068,.059,walnut,0,-.087)
       G(0,.657,.04,0,()=>print(2,0,0,.054,.597,.965))
       for(let s of S)B(s*.279,.395,-.125,.044,.9,.044,oak,0,.273)
       B(0,.195,-.084,.57,.037,.079,walnut)
    })
    G(1.814,0,.799,-.16,()=>{
       B(0,.44,0,.628,.919,.466,green)
       B(0,.112,0,.68,.14,.49,black)
       B(0,.952,0,.711,.1,.574,oak)
       B(0,.882,.231,.633,.038,.066,brass)
       print(3,0,.513,.241,.569,.611)
       B(0,1.024,-.016,.338,.056,.219,black,.274)
       B(0,1.059,-.016,.301,.026,.171,ivory,.274)
       B(-.244,1.112,.073,.121,.214,.131,iron)
       B(-.244,1.187,.075,.084,.153,.093,cream)
    })
 }
  const bottles=[]
 function bottle(x,y,z,size,variant,a){
    const n=variant%8
    if(!bottles[n]){
       const g=new T.LatheGeometry([[.136,0],[.136,.575],[.057,.712],[.057,1]].map(([r,h])=>new T.Vector2(r,h)),6,pi)
       const {uv,position}=g.attributes
       for(let i=0;i<uv.count;i++){
          const v=position.getY(i)
          uv.setXY(i,(64*n+1+62*uv.getX(i))/1024,.505+.491*v)
       }
       bottles[n]=g
    }
    const M=new T.Matrix4()
    M.makeRotationY(a).multiply(diningMatrix.makeScale(size,size,size)).setPosition(x,y,z)
    k.add(bottles[n],m.stock,M)
 }
 function backBar(){
    B(0,1.812,-10.251,5.944,3.572,.181,green)
    for(let i=-1;i<=1;i++){
       const x=i*1.69
       B(x,1.818,-10.148,1.561,2.017,.052,0x261b17)
       if(i===0){
          face(m.stock,x,1.801,-10.086,1.198,1.387,.758,.504,.231,.494)
       }else{
          for(let j=0;j<3;j++){
             const y=.962+j*.56
             B(x,y,-10.004,1.567,.077,.264,oak)
             B(x,y+.008,-9.861,1.562,.037,.029,gilt)
             B(x,y+.039,-10.094,1.432,.018,.072,m.bulb)
             for(let p=0;p<7;p++)bottle(x+.211*(p-3),y+.039,-9.965,.346+.045*sin(j*5+p),j*3+p,0)
          }
       }
    }
    for(let i=-1.5;i<2;i++)B(i*1.69,1.798,-9.976,.107,2.059,.359,walnut)
    B(0,2.861,-10.003,5.69,.178,.427,oak)
    sign(12,0,2.864,-9.777,3.17,.163)
    face(m.stock,0,3.334,-10.046,.644,.644,.502,.502,.246,.495)
    B(0,.479,-10.04,5.622,.671,.253,walnut)
    for(let j=-2;j<=2;j++){
       B(j*1.084,.457,-9.899,1.011,.561,.054,oak)
       R(j*1.084,.536,-9.854,j*1.084,.536,-9.827,.039,gilt,6)
    }
 }
 function beerTowers(){
    const brass=k.mat(0xb28a52,.279,.603)
    // Both stations leave the occupied place settings free.
    for(const z of [-5.486,-8.113]){
       B(-1.877,1.193,z,.544,.026,.731,iron)
       for(let j=-4;j<=4;j++)B(-1.858,1.208,z+j*.071,.445,.012,.023,bronze)
       R(-2.094,1.201,z,-2.094,1.653,z,.061,brass,9)
       R(-2.094,1.606,z-.364,-2.094,1.606,z+.364,.049,brass,8)
       for(let j=-1;j<=1;j++){
          const a=z+.228*j
          R(-2.092,1.607,a,-1.914,1.607,a,.024,brass,6)
          R(-1.913,1.616,a,-1.913,1.498,a,.016,brass,5)
          R(-1.982,1.599,a,-2.028,1.795,a,.028,j===0?green:j===1?oxblood:walnut,5)
          R(-2.022,1.749,a,-1.969,1.749,a,.043,ivory,7)
       }
    }
 }
 function tavernGuests(){
    for(let j of [0,1,3,5]){
       const z=-3.11-j*1.22
       const drink=j===0||j===3
       tableGuest(-.846,z,-H,.842,'diner',0,{group:'bar',style:'bar',side:j,pint:.196,plate:true,drink})
       if(!drink)pint(-1.49,1.176,z+.196,j%2?0xffffff:0xb0673c)
       plate(-1.796,1.176,z,1+j%3)
    }
    for(let j=0;j<3;j++){
       const z=-2.93-j*2.33
       for(let d of S){
          const group='booth-'+j,taste=(j+(d>0?2:0))%4
          if(!(d>0&&j===1)){
             tableGuest(1.474,z+.391*d,H,.515,'diner',0,{group,style:'chair',side:d,pint:-.238*d,plate:true})
             plate(2.046,.917,z+.391*d,taste)
             pint(2.031,.919,z+.629*d)
          }
          if(!(d<0&&j===2)){
             tableGuest(2.936,z+.431*d,-H,.541,'diner',0,{group,style:'booth',side:d,pint:.24*d,plate:true})
             plate(2.446,.917,z+.431*d,(taste+1)%4)
             pint(2.54,.919,z+.671*d,0xbb7043)
          }
       }
    }
    tableGuest(-2.653,-1.457,1.034,0,'view')
 }
 function tavern(){
   if(!near)return
   G(hx,.156,hz,ha,()=>{
      porch();tavernGuests()
      B(0,-.076,-5.3,7.22,.146,10.77,oak)
      for(let j=0;j<12;j++){
         let z=-j*.88
         quad(m.wood,[-3.52,0,z],[3.52,0,z],[3.52,0,z-.88],[-3.52,0,z-.88],0,0,1,1,0xac7b53)
      }
      B(0,3.87,-5.21,7.02,.21,10.6,walnut)
      B(0,3.31,-.031,2.44,.89,.32,green)
      for(let a of S){
         B(a*3.42,1.92,-5.26,.18,3.84,10.73,walnut)
         G(a*3.31,0,-5.24,-a*H,()=>{
            stone(0,2.39,0,10.5,2.85,0x914632)
            B(0,1.07,.11,10.51,.13,.22,oak)
            for(let i=-3;i<=3;i++){
               B(i*1.51,1.97,.086,.146,3.93,.23,walnut)
               if(i<3&&a===1){
                  let x=i*1.51+.75
                  B(x,2.04,.09,.97,1.04,.16,walnut)
                  B(x,2.04,.182,.89,.957,.062,gilt)
                  B(x,2.04,.217,.841,.876,.026,black)
                  face(m.stock,x,2.04,.234,.797,.807,(i+3)%3*.25+.004,.005,.242,.483)
                  B(x,2.526,.186,.782,.033,.109,bronze)
                  B(x,2.507,.227,.692,.012,.023,m.bulb)
               }
            }
         })
         B(a*1.123,1.46,0,.142,2.97,.36,green)
         B(a*2.268,.312,-.146,2.135,.633,.255,green)
      }
      B(0,1.95,-10.46,7.08,3.91,.26,walnut)
      backBar();beerTowers()
      k.night?.light(0,2.417,-9.941,0xffc77e,.496,'store')
      B(-1.97,.56,-6.26,1.23,1.12,7.7,walnut)
      board(-1.95,1.114,-6.26,1.47,.123,7.82,oak)
      quad(m.wood,[-2.685,1.1755,-2.35],[-1.215,1.1755,-2.35],[-1.215,1.1755,-10.17],[-2.685,1.1755,-10.17],0,0,2.1,3.9,0x93643f)
      B(-1.175,1.157,-6.26,.057,.032,7.827,0xeac185)
      B(-1.156,1.022,-6.26,.048,.039,7.81,walnut)
      B(-1.174,1.09,-6.26,.04,.118,7.84,gilt)
      R(-1.171,.351,-10.06,-1.171,.351,-2.41,.036,gilt)
      B(-3.04,1.76,-6.13,.41,2.93,7.53,black)
      for(let j=0;j<3;j++){
         const y=1.29+j*.549
         B(-2.86,y,-6.14,.55,.085,7.74,oak)
         B(-2.563,y-.046,-6.14,.041,.032,7.73,m.bulb)
         for(let l=0;l<23;l++){
            const z=-2.52-.314*l
            bottle(-2.683,y+.043,z,.327+.079*r(),floor(r()*8),H+.18*r()-.09)
            if(l%4===2)bottle(-2.668,y+.043,z-.148,.257+.07*r(),floor(r()*8),H)
         }
      }
      for(let j=0;j<6;j++){
        const z=-3.11-j*1.22
        B(-.846,.786,z,.479,.132,.49,oxblood)
        B(-.629,1.061,z,.061,.49,.423,walnut)
        for(let a of S)for(let t of S)B(-.846+.18*a,.36,z+.183*t,.066,.74,.066,walnut)
        R(-1.31,1.18,z,-1.31,1.33,z,.074,gilt,5)
        B(-1.267,.575,z+.52,.159,.856,.15,walnut)
        B(-1.234,1.033,z,.106,.064,1.14,bronze)
      }
      for(let j=0;j<3;j++){
        const z=-2.93-j*2.33
        B(2.968,.27,z,.77,.54,2.17,oxblood)
        B(3.198,.714,z,.27,.91,2.17,oxblood)
        B(2.2525,.42,z,.34,.81,.36,iron)
        board(2.2525,.867,z,.885,.1,1.72,oak)
        quad(m.wood,[1.81,.917,z+.86],[2.695,.917,z+.86],[2.695,.917,z-.86],[1.81,.917,z-.86],0,0,1,1,0xb87b48)
        B(2.43,1.068,z,.091,.32,.091,green)
        for(let a of S){
           B(2.198,.925,z+a*.113,.271,.016,.104,cream)
           B(2.174,.936,z+a*.113,.192,.008,.023,gilt)
           B(1.47,.47,z+a*.391,.45,.097,.45,walnut)
           B(1.257,.74,z+a*.391,.064,.57,.45,oxblood)
           for(let q of S)B(1.47,.211,z+a*.391+q*.169,.391,.439,.053,walnut)
        }
        B(0,3.67,z,6.68,.28,.223,oak)
        for(let x of [-1.58,2.39]){
           k.night?.light(x,2.386,z,0xffce91,x<0?.638:.489,'store')
           R(x,3.65,z,x,2.514,z,.021,iron,4)
           R(x,2.5,z,x,2.654,z,.243,bronze,10)
           R(x,2.409,z,x,2.497,z,.134,m.bulb,10)
        }
      }
   })
 }
 G(b.x,0,b.z,b.ry,()=>G(-Ox,0,-Oz,0,()=>{
    k.phases(streets,fraunces,attic,broadStreet,tavern)
    if(!far)k.phases(paving,table,cord,fixtures)
    if(near)for(const p of stores)k.phases(function stoneShop(){
       const room={...p,y:p.lift,j:p.type}
       if(k.portals?.build)k.portals.build({room})
       else window.CityShopRooms?.(k,room,false)
    })
 }))
}
window.Landmarks||={}
window.Landmarks.stoneStreet={bins,init,dining:{stops,hx,hz,ha,Ox,Oz,stores},phased:true,phaseMid:true,phaseFar:true,ignoreBins:[1077219,1066031,...Object.keys(byStore)],walls:[...tavernWalls,...broadWalls,...storeWalls],
 lon:-74.01057892010444,lat:40.70413325459319,north:32.595113819782924,
 w:130,depth:240,h:132,build,walk,block}
})()
