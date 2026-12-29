// E Walk and the western half of 42nd Street. All geometry uses the
// CitySurvey fronts. These designs are drawn on demand and stay local.
;(()=>{
 const {PI,cos,sin,atan2,round,floor,min,max,abs,hypot,sqrt}=Math
 const S=[-1,1],TAU=2*PI,iron=0x242829,black=0x121216,metal=0x505961,
   silver=0x9da1a1,ivory=0xd8d3c0,plaster=0xc1ae94,terracotta=0xaa765a,
   brass=0xc08a41,gold=0xe9ab53,red=0xc71d24,blue=0x294778,orange=0xf06916
 const names=[
   ['DALLAS','#2a1720','#ff3b3f'],['B B Q','#151835','#ef3842'],
   ['RESTAURANT','#211b1c','#ffffff'],['YANKEE  CLUBHOUSE','#111d34','#f7fbff'],
   ['R E G A L','#141620','#ff8518'],['eleven','#eaf2f8','#2978b3'],
   ['BLUESTONE  LANE','#25435b','#f6f6ff'],['FIVE   GUYS','#d11d1d','#fffeec'],
   ['Villa  Italian  Kitchen','#f9e7bc','#ac2121'],['BROADWAY   GIFTS','#1a191b','#f9e6b2'],
   ['W E S T I N','#2b3236','#eef7fc'],['Target','#ca121a','#fffdf9'],
   ['Madame  Tussauds','#ab101d','#fff3b5'],['Hilton   TIMES  SQUARE','#252831','#ece2d2'],
   ['FIVE   BELOW','#eff8fe','#225fa4'],['EMPIRE    25','#1f1517','#ff303c'],
   ['AMC','#b71425','#fef8ed'],['NEW  YORK','#23182c','#faf3ce'],
   ['DAVE  &  BUSTER’S','#163f73','#f6fbff'],['Applebee’s','#481618','#fffaf4'],
   ['HOUSE  OF  SPELLS','#281627','#ffcc68'],['NAIXUE','#94bf4a','#ffffff'],
   ['IT’SUGAR','#211b23','#ff78b1'],['BUSTER’S','#f06b17','#ffffff'],
   ['S U S H I R O','#14151b','#ffffff'],['McDonald’s','#161719','#f8efce'],
   ['Microsoft','#141519','#fafff8'],['TIMES   SQUARE','#191b21','#f3fbfb'],
   ['NOW   PLAYING','#24262b','#ffedb2'],['BOX   OFFICE','#191b25','#fbe1ae'],
   ['TICKETS','#1e2232','#fbbe42'],['DAVE  &','#f06b17','#ffffff']]
 // Fit shorter labels to their lettering. The right-hand 288 by
 // 256 pixels of the existing sheet hold six printed window cards.
 const widths=[
   218,156,309,384, 216,172,367,338, 384,358,227,216, 384,374,228,245,
   155,271,384,341, 384,234,269,231, 271,308,278,337, 302,294,242,255]
 const strips=widths.map((w,i)=>{
   let x=0
   for(let j=i-i%4;j<i;j++)x+=widths[j]
   return [x,768+floor(i/4)*32,w,32]
 })
 function cell(id){
   if(id<84)return strips[id-52]
   if(id>=98)return [1248+(id-98)%3*96,768+floor((id-98)/3)*128,96,128]
   if(id<90)return [(id-84)*256,0,256,384]
   return [(id-90)%4*384,384+floor((id-90)/4)*192,384,192]
 }
 function prepare(k){
   const bag=k.shared,jobs=[]
   if(bag.west42Art)return
   const sheet=k.tex(1536,1024,c=>{
     let random
     const ramp=(x,y,X,Y,...inks)=>{
       const g=c.createLinearGradient(x,y,X,Y)
       inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));return g
     }
     const radial=(x,y,r,...inks)=>{
       const g=c.createRadialGradient(x,y,.05,x,y,r)
       inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));return g
     }
     const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
     const oval=(x,y,w,h,ink,a=0)=>{
       c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
     }
     const circle=(x,y,r,ink)=>oval(x,y,r,r,ink)
     const line=(x,y,X,Y,width,ink)=>{
       c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
     }
     const words=(str,x,y,w,h,ink,font='Arial',weight='bold')=>{
       c.save();c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+h+'px '+font
       const f=min(4,w/max(1,c.measureText(str).width))
       c.translate(x,y);c.scale(f,1);c.fillStyle=ink;c.fillText(str,0,0)
       c.restore()
     }
     const stage=(id,draw)=>{
       random=k.rng(id*4123)
       const [x,y,w,h]=cell(id)
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
       draw(w,h)
       c.restore()
     }
     function label(id){
       stage(id,(w,h)=>{
         const [text,bg,fg]=names[id-52]
         const font=[55,60,64,65,71].includes(id)?'Georgia':'Arial'
         const weight=id===64?'italic bold':'bold'
         rect(0,0,w,h,bg)
         words(text,w*.502,h*.571,w*.934,25,'#101017',font,weight)
         words(text,w*.5,h*.514,w*.934,25,fg,font,weight)
       })
     }
     function stars(w,h,n){
       for(let j=0;j<n;j++){
         const x=random()*w,y=random()*h,r=random()*.803+.128
         circle(x,y,r,j%3?'#fffaffad':'#fffdbb8a')
         if(r>.89){
           line(x-2.2,y,x+2.2,y,.446,'#fffffee0')
           line(x,y-2.2,x,y+2.2,.446,'#fffffee0')
         }
       }
     }
     function skyline(x,y,w,h,n,base,lit){
       const d=w/n
       for(let i=0;i<n;i++){
         const X=x+i*d,H=h*(.28+.72*random()),Y=y-H
         rect(X,Y,d+.271,H,base)
         if(i%6===1){rect(X+d*.122,Y-H*.147,d*.761,H*.159,base);rect(X+d*.5,Y-H*.342,1,H*.241,base)}
         for(let j=0;j<4;j++)if(random()>.31)rect(X+random()*d*.73,Y+H*random(),1+random()*2.5,1.83,lit)
       }
     }
     function bullseye(w,h){
       rect(0,0,w,h,ramp(0,0,w,h,'#e60e18','#ff4131','#c60712'))
       for(let j=0;j<10;j++)for(let i=0;i<7;i++)circle(i*44,j*44,30,(i+j)%3?'#ac000610':'#ffa57719')
       const x=w*.51,y=h*.498
       for(const [r,ink] of [[73,'#fff9f3'],[48,'#e31d1f'],[23,'#fff9f3']])oval(x,y,r,r*.941,ink)
     }
     function orbital(w,h){
       const wide=w>h,x=w*.632,y=h*(wide?.19:.333)
       rect(0,0,w,h,ramp(0,0,w,h,'#09041d','#1f377e','#38043b','#040312'))
       stars(w,h,267)
       circle(x,y,166,radial(x,y,166,'#daefff','#1971c9aa','#0f059700'))
       const X=x+36,Y=y+58,r=94
       circle(X,Y,r+5,radial(X,Y,r+5,'#fffbf900','#4ba5ff59','#f9feff77'))
       circle(X,Y,r,radial(X+56,Y+65,r*1.82,'#050312','#0d0e32','#1d4282','#7fe9ff','#fffafe'))
       for(let j=0;j<4;j++){
         c.beginPath();c.ellipse(X,Y,191+j,22+j*.8,-.453,.04,PI+.151)
         c.lineWidth=1.31;c.strokeStyle=j===1?'#fffaffcf':'#f7797666';c.stroke()
       }
       const bp=wide?76:114
       const cx=wide?w*.275:w*.5,cy=wide?h*.454:h*.779
       circle(bp,cy-29,51,radial(bp,cy-29,51,'#a360a799','#ef4b5b31','#af3a4300'))
       words('A S T R A',cx,cy+3,w*(wide?.46:.872),wide?45:46,'#171530')
       words('A S T R A',cx,cy,w*(wide?.46:.872),wide?45:46,'#ffffff')
       words('B E Y O N D    T H E    T I D E',cx,cy+35,w*(wide?.41:.761),10,'#b6deff')
     }
     function passage(w,h){
       const x=w*.5,y=h*.386,W=h*.256,H=h*.423
       rect(0,0,w,h,ramp(0,0,0,h,'#0d1018','#5e1571','#7d397b','#33194d','#0c0918'))
       stars(w,h*.537,93)
       rect(x-W*.5-6,y+H*.497,W+12,H*.889,ramp(0,y+H*.42,0,h,'#ffede3c1','#f25c858a','#330a4605'))
       skyline(-5,y+H*.514,w+8,h*.184,22,'#1a1638','#ddac94')
       rect(x-W*.5,y-H*.5,W,H,'#3e1c51')
       rect(x-W*.5+3,y-H*.5+3,W-6,H-3,ramp(x,y-H*.5,x,y+H*.5,'#621c69','#e86a9c','#fff4ba'))
       c.fillStyle='#10162d';c.beginPath()
       c.moveTo(x-W*.5+4,y-H*.5+4);c.lineTo(x-W*.133,y-H*.35);c.lineTo(x-W*.133,y+H*.5)
       c.lineTo(x-W*.5+4,y+H*.5);c.closePath();c.fill()
       circle(x-W*.196,y+H*.095,1.6,'#ffd19e')
       words('THE LAST',x,h*.764,w*.557,17,'#fff2b9','Georgia')
       words('PASSAGE',x,h*.842,w*.861,38,'#ffffff','Georgia')
       words('A   CITY   IN   REVERSE',x,h*.913,w*.566,9,'#ffdeec')
     }
     function express(w,h){
       rect(0,0,w,h,ramp(0,0,0,h,'#100443','#e82961','#ffad55','#281545','#1a0e28'))
       const x=w*.633,y=h*.389
       circle(x,y,h*.231,ramp(x,y-h*.234,x,y+h*.231,'#fff692','#ff7538'))
       for(let j=0;j<8;j++)rect(x-h*.238,y+j*h*.022,h*.477,j*.367+.64,'#e82c5d')
       skyline(0,h*.583,w,h*.208,29,'#37205d','#ffc932')
       skyline(-5,h*.702,w+14,h*.275,18,'#170f36','#b95f73')
       c.save();c.translate(0,h*.606);c.rotate(-.238)
       for(let j=0;j<20;j++)line(-4,j*5,w+35,j*3,1+random()*3,'#ff7a6057')
       c.restore()
       words('WESTBOUND',w*.5,h*.757,w*.92,h*.134,'#391942','Arial','italic bold')
       words('WESTBOUND',w*.5,h*.747,w*.92,h*.134,'#ffe9b4','Arial','italic bold')
       words('O N E    N I G H T    O N L Y',w*.5,h*.88,w*.631,h*.042,'#ffbbbc')
     }
     function pacer(w,h){
       // An original mesh running shoe seen in profile. Each paint
       // layer shares one outline but catches a different rim light.
       rect(0,0,w,h,ramp(0,0,w,h,'#d9fc66','#87dc66','#05ba9e','#004891'))
       for(let i=0;i<68;i++){
         const y=42+random()*337,x=-88+random()*253
         line(x,y,x+243,y-137,random()*5,'#f8ffea26')
       }
       for(let i=0;i<4;i++)words('PACER',128,43+i*78,232,71,'#fffcb75c','Arial','italic bold')
       oval(141,254,85,12,'#0414292b',-.086)
       c.save();c.translate(125,181);c.rotate(-.496)
       function shape(points,fill){
         c.beginPath()
         for(const q of points)if(q.length===6)c.bezierCurveTo(...q);else c.lineTo(...q)
         c.closePath();c.fillStyle=fill;c.fill()
       }
       const sole=[[-110,13],[-93,11,-39,16,-20,16],[46,20,88,20,110,3],[108,28,83,43,27,43],[-34,34],[-64,34,-89,41,-106,32]]
       shape(sole,ramp(-111,11,104,56,'#1b1d36','#15223d','#657792','#302341','#030e2a'))
       c.translate(0,-5)
       shape(sole,ramp(0,17,1,40,'#fffdfa','#c7e2e9','#8095aa','#edf4ff'))
       for(let j=-7;j<6;j++){
         const x=j*12,y=29+sin(j*.524)*4
         line(x,y,x-3,y+8,1.162,'#32446080')
       }
       const body=[[-107,13],[-111,-15,-87,-45,-85,-52],[-82,-61,-68,-60,-61,-46],[-43,-17,-20,-30,-13,-53],[-3,-63,1,-45,11,-32],[65,-2,101,-15,108,5],[94,18,53,28,28,24],[-7,21,-61,14,-107,13]]
       shape(body,ramp(-79,-52,10,35,'#091833','#344772','#18223b','#1f4472','#092449'))
       c.save();c.clip()
       for(let j=-7;j<3;j++)for(let i=-18;i<19;i++){
         const x=i*6+j*1.147,y=j*7+1
         oval(x,y,1.5,2.416,j%2?'#c1f7ea43':'#7194ce64',.468)
       }
       shape([[-111,7],[-73,-21,-67,-21,-29,-3],[43,16,79,4,110,11],[94,32],[-106,28]],ramp(0,-13,0,19,'#6579a4','#161d35','#1e324c'))
       shape([[-77,6],[-37,-4,-7,-26,17,-29],[43,-26],[-19,-23,17,-7,73,-13],[39,11,-16,6,-77,6]],ramp(-44,-21,8,15,'#ffffe6','#d3ff2f','#ffb416'))
       line(-99,-4,-72,-56,5.16,'#c2ff24')
       c.restore()
       for(let i=0;i<6;i++){
         const x=-11+i*9.447,y=-46+6.21*i-.407*i*i
         circle(x-4,y+8,3,'#040c20');line(x-4,y+8,x+7,y,2.341,'#cef4f3')
       }
       c.restore()
       words('PACER',128,305,203,59,'#09284a','Arial','italic bold')
       words('PACER',126,301,203,59,'#ffffff','Arial','italic bold')
       words('MADE    TO    MOVE',128,349,157,12,'#d5fc7b')
     }
     function fizz(w,h){
       rect(0,0,w,h,ramp(-4,0,w,h,'#fff3ca','#ffb042','#df4714','#ffbc57'))
       for(let i=0;i<8;i++){
         const x=random()*w,y=random()*h,r=random()*35+12
         circle(x,y,r,radial(x-r*.413,y-r*.516,r*1.61,'#fff795','#ff961b','#e93812'))
       }
       c.save();c.translate(w*.493,h*.469);c.scale(.671,.975);c.rotate(.31)
       oval(10,123,74,17,'#5b20154f')
       const silver=ramp(-58,0,59,0,'#71695b','#fdf4e9','#8e8d7b','#fdf8ff','#584333')
       const wrap=ramp(-58,0,58,0,'#8f0b19','#ee3215','#ffa52c','#ff6127','#ac1011','#e93118')
       for(let s of S){oval(0,s*112,49,12,silver);rect(-52,s*109-8,104,15,silver)}
       rect(-58,-101,116,209,wrap)
       for(let s of S)oval(0,s*101,58,11,wrap)
       for(let i=0;i<22;i++)line(-54,-92+i*9,55,-78+i*9,2,'#fff9b70f')
       for(let i=0;i<170;i++){
         const x=random()*107-53,y=random()*201-99,r=.376+random()*1.75
         circle(x,y,r,'#540b1e40');circle(x-r*.376,y-r*.269,r*.4,'#fff2cd6c')
       }
       c.rotate(-.45)
       words('Fizz',0,1,117,61,'#941524','Georgia','bold italic')
       words('Fizz',0,-2,113,61,'#fff6cf','Georgia','bold italic')
       words('BLOOD  ORANGE',0,42,91,11,'#fff7cb')
       c.restore()
       words('S U M M E R    S O D A',w*.5,h*.853,w*.697,17,'#fffbd1')
     }
     function watch(w,h){
       rect(0,0,w,h,ramp(0,0,w,h,'#180d20','#7a293b','#1e0b1a'))
       for(let n=0;n<32;n++)line(n*16,-3,n*16-144,h,3,'#ffbfae0b')
       c.save();c.translate(w*.5,h*.477);c.scale(.678,1);c.rotate(.476)
       const g=ramp(-81,0,81,0,'#6f4134','#f0ba8a','#78453b','#ffc381','#fff7cd','#8c503a','#f1af80')
       rect(-45,-202,90,434,'#281819')
       for(let j=0;j<29;j++)rect(-45,-199+14*j,90,12,g)
       rect(87,-8,11,16,g)
       for(let [r,ink] of [[92,g],[86,'#271625'],[82,'#e9aa86'],[79,radial(-31,-39,129,'#592435','#0d0c1c','#572230')]])circle(0,0,r,ink)
       for(let j=0;j<60;j++){
         c.rotate(PI/30)
         rect(-.761,-74,1.524,5,'#fffaca')
         if(j%5===0)rect(-2.096,-74,4.192,12,'#ffcf99')
       }
       words('VESTA',0,-39,58,12,'#ffdbb1','Georgia')
       line(0,0,-42,-11,5,'#ffc688');line(0,0,27,-52,4,'#fff4cb')
       line(0,0,48,39,1.3,'#ff7569');circle(0,0,4,'#faf5dd')
       c.restore()
       rect(0,262,w,123,ramp(0,262,0,384,'#1e0d1b00','#190b1aeb','#190b1a'))
       words('V E S T A',w*.5,h*.793,w*.689,37,'#f7d7ac','Georgia')
       words('M I D N I G H T',w*.5,h*.862,w*.447,12,'#ffefec')
     }
     function aurora(w,h){
       rect(0,0,w,h,ramp(0,0,0,h,'#070d36','#063e6a','#0085a2','#072452'))
       stars(w,h*.641,137)
       for(let j=0;j<w;j+=2){
         const y=72+sin(j*.039)*13+sin(j*.018)*21
         rect(j,-3,2,y+7,ramp(j,0,j,y,'#6fffd400','#6fffd443',j%7?'#baf8dd8d':'#8bffcbab'))
       }
       for(let i=0;i<3;i++){
         c.fillStyle=['#1e4665','#0c2a4c','#071938'][i];c.beginPath()
         for(let j=0;j<w+4;j+=4)c.lineTo(j,99+i*17+13*sin(j*.043-i*.474)+9*cos(j*.078*i)+random()*6)
         c.lineTo(w,h+2);c.lineTo(0,h+2);c.closePath();c.fill()
       }
       words('NORTHLIGHT',w*.5,h*.677,w*.762,32,'#ffffff')
       words('THE    ARCTIC    COLLECTION',w*.5,h*.828,w*.453,11,'#b7fff9')
     }
     function clubs(w,h,id){
       // One composition per campaign. Asymmetric graphics stay readable
       // in the oblique views down 42nd Street.
       if(id===93){
         rect(0,0,w,h,ramp(0,0,w,h,'#15264b','#631774','#f34061'))
         const poles=[[94,27,258,164],[277,44,172,165],[47,56,333,153],[319,34,198,156]]
         for(let [x,y,X,Y] of poles){
           c.fillStyle=ramp(x,y,X,Y,'#ffffffc7','#ebabb898','#ffffff06')
           c.beginPath();c.moveTo(x,y);c.lineTo(X-48,Y);c.lineTo(X+52,Y);c.closePath();c.fill()
           circle(x,y,43,radial(x,y,43,'#fffdfb','#ff939877','#f173a300'))
         }
         skyline(-4,177,408,56,53,'#180e28','#fdc6aa')
         skyline(-4,195,408,47,33,'#0c0b19','#a2def7')
         for(let j=0;j<29;j++){
           const x=244+random()*142,y=131+random()*65
           oval(x,y,random()*6+3,2.517,'#ffcc9f5c')
         }
         // Figure in the footlights, appreciably smaller than the screen.
         c.save();c.translate(289,82);c.rotate(.177)
         const coat='#170e28'
         oval(0,6,13,27,coat);circle(1,-24,10,coat)
         line(5,16,27,66,10,coat);line(-5,19,-23,62,10,coat);line(-22,59,-19,89,8,coat)
         line(-7,-4,-21,-33,7,coat);line(-21,-32,-14,-54,7,coat)
         line(6,-8,27,-4,7,coat);line(26,-6,53,-24,6,coat)
         c.restore()
         c.save();c.translate(119,84);c.rotate(-.143)
         words('CITY',2,-19,121,45,'#45184d','Arial','bold italic')
         words('CITY',0,-22,121,45,'#ffefcc','Arial','bold italic')
         words('LIGHTS',1,24,184,51,'#330e43','Arial','bold italic')
         words('LIGHTS',-2,21,184,51,'#fffefb','Arial','bold italic')
         c.restore()
         words('O N    B R O A D W A Y',109,163,141,12,'#fff9cd')
       }else if(id===94){
         rect(0,0,w,h,ramp(0,0,w,h,'#050631','#0562b8','#07295e'))
         for(let i=0;i<37;i++)line(242,103,170-random()*310,random()*h,random()*2.61,i%2?'#90f1ff61':'#ee149d5c')
         for(let i=0;i<5;i++){
           c.save();c.translate(241+i*28,82-i%3*15);c.rotate(-.766+i*.477)
           const pin=ramp(-14,0,18,0,'#8296b6','#e4ffff','#e4f4fe','#7e9aaa')
           oval(0,16,12,23,pin);rect(-8,22,16,19,pin)
           oval(0,-11,6,26,pin);oval(0,-35,7,11,pin)
           rect(-6,-22,12,3,'#e72920');rect(-6,-17,12,3,'#ef4425')
           c.restore()
         }
         const x=259,y=128,r=69
         circle(x,y,r,radial(x-27,y-36,r*1.44,'#fcc3b8','#e5275c','#671355','#0d123f'))
         for(let j=0;j<9;j++)oval(x-24+j*3,y-36-j*1.17,16,1.173,'#ffedee51',-.463)
         for(let [u,v] of [[-9,-8],[5,-19],[12,4]])circle(x+u,y+v,6,'#371042')
         rect(23,39,146,3,'#fb9c37')
         words('POWER',95,71,148,41,'#e4fdff','Arial','bold italic')
         words('PLAY',91,109,152,47,'#ffc151','Arial','bold italic')
         words('DAVE & BUSTER’S',98,149,133,12,'#ebfdfa')
       }else if(id===95){
         rect(0,0,w,h,ramp(-3,12,w,18,'#551427','#da3527','#821032'))
         for(let i=0;i<48;i++)line(i*9,0,i*9-48,h,2+random()*5,i%2?'#610d2970':'#f355382f')
         for(let j=0;j<14;j++){
           const x=20+random()*w,y=random()*h
           circle(x,y,33,radial(x,y,33,'#fff9d6d4','#ffbb7133','#ffbf8e00'))
         }
         const bronze=ramp(19,15,122,0,'#401019','#ffdf99','#b47128','#ffb753','#45182b')
         oval(74,72,32,47,bronze,.094)
         oval(91,74,18,8,bronze,.657)
         rect(55,101,32,34,bronze)
         oval(68,173,81,52,bronze,.064)
         rect(0,157,w,37,ramp(0,157,0,h,'#470e1a00','#470e1a'))
         words('Meet',239,53,155,51,'#ffe9ac','Georgia','bold italic')
         words('NEW YORK',248,99,226,48,'#fffdf0','Arial')
         words('UP   CLOSE',244,132,124,21,'#f9d871')
         words('Madame Tussauds',241,167,187,17,'#fff3be','Georgia','bold italic')
       }else if(id===96){
         rect(0,0,w,h,ramp(0,0,w,80,'#140e1d','#432141','#070e26'))
         stars(w,h,92)
         for(let j=0;j<4;j++){
           const x=102+j*68
           c.fillStyle=ramp(x,154,x,19,'#fff5b2bb','#ffc2a714')
           c.beginPath();c.moveTo(x,175);c.lineTo(x+(j-2)*62-28,4);c.lineTo(x+(j-2)*61+23,4);c.closePath();c.fill()
         }
         skyline(0,204,w,63,63,'#141025','#ffc185')
         words('THE   MOVIES',188,68,153,26,'#ffe6c5')
         words('AFTER  DARK',192,106,211,46,'#fff6e2','Georgia')
         words('AMC',43,89,53,31,'#e9453c')
         words('25',338,89,29,28,'#f65541')
       }else{
         rect(0,0,w,h,ramp(0,0,w,h,'#150f28','#3d3265','#081325'))
         stars(w,h,157)
         circle(267,103,132,radial(267,103,132,'#ffd59c','#d7803b8a','#36153f00'))
         for(let i=0;i<59;i++){
           const a=i*.574,r=random()*91
           line(271+cos(a)*r,104+sin(a)*r,271+cos(a)*(r+19),104+sin(a)*(r+19),1,'#ffb15a6b')
         }
         c.save();c.translate(258,101);c.rotate(.316)
         for(let s of S){
           c.save();c.scale(s,1)
           for(let j=0;j<6;j++){
             const y=87-7*j
             c.beginPath();c.moveTo(-1,0);c.lineTo(52+j*4,-23-j*2);c.lineTo(y,44-j*5);c.lineTo(0,64-j*.79);c.closePath()
             c.fillStyle=j===0?'#641734':ramp(0,0,77,12,'#bb7741','#fff7b7','#d69c70');c.fill()
             c.strokeStyle='#77463e';c.stroke()
           }
           c.restore()
         }
         c.restore()
         for(let j=0;j<8;j++){
           const x=201+random()*146,y=19+random()*79
           circle(x,y,6,radial(x,y,6,'#fff6c4','#ffb67300'))
         }
         words('HOUSE  OF',95,61,133,25,'#ffd185','Georgia')
         words('SPELLS',99,98,174,54,'#fff1ce','Georgia')
         words('TIMES   SQUARE',98,142,102,12,'#fffebe')
       }
     }
     function windowCard(id){
       stage(id,(w,h)=>{
         // These are little printed cards suspended inside the glass,
         // independent of the cycle on the LED displays above them.
         const white='#f7eac9'
         const face=(color,edge)=>{
           rect(0,0,w,h,color)
           c.strokeStyle=edge;c.lineWidth=1.4;c.strokeRect(5,5,w-10,h-10)
         }
         if(id===98){
           face(ramp(0,0,94,h,'#211e1b','#42291d','#121718'),'#ac7c3f')
           words('MENU',48,20,57,16,white,'Georgia')
           for(let j=0;j<3;j++){
             const y=36+j*27
             words(['STARTERS','MAINS','SIDES'][j],48,y,44,6,'#ffc776')
             for(let i=0;i<4;i++){
               rect(12,y+6+i*3,26+random()*24,1.1,'#fff3d88a')
               rect(72,y+6+i*3,6+random()*6,1.1,'#fff3d8c8')
             }
           }
           for(const y of [29,116])rect(14,y,68,1,'#b6783c')
         }else if(id===99){
           face('#f9f0dc','#a42018')
           words('BURGERS',48,16,73,14,'#b52324')
           words('AND   FRIES',48,28,59,7,'#362119')
           const bread=ramp(47,45,47,74,'#f8d489','#d88b41','#872d15')
           oval(47,76,33,9,'#e7ac60')
           for(let j=0;j<5;j++){
             oval(47,71-j*3.6,34+random()*3,5,['#512918','#8c4824','#ffd35c','#b33015','#608331'][j])
           }
           oval(47,51,33,12,bread)
           for(let j=0;j<13;j++)oval(29+random()*35,44+random()*7,1.21,.57,'#ffeda7')
           for(let j=0;j<8;j++)rect(22+j*7,76+random()*5,3.8,12+random()*3,'#e9af4b')
           words('FIVE  GUYS',48,101,69,9,'#af1919')
           rect(0,109,w,19,'#fff5eb')
           for(let i=0;i<16;i++)for(let j=0;j<3;j++)if((i+j)%2)rect(6*i,109+j*6,6,6,'#be1c24')
         }else if(id===100){
           face(ramp(0,0,w,h,'#102f24','#164538','#0d2423'),'#ccbf7e')
           words('COFFEE',48,19,67,14,white,'Georgia')
           words('AND   TEA',48,31,48,6,'#edb671')
           oval(49,63,31,28,'#0c1e19')
           oval(49,62,28,26,'#ebe2c9')
           oval(49,62,24,22,ramp(26,45,71,83,'#552f1b','#cb8950','#723818'))
           for(let j=0;j<5;j++)for(const s of S)oval(49+s*(j+3),70-j*4,2.3,6,'#ffdfb7',s*.88)
           line(49,53,49,77,1.4,'#ffefce')
           for(let j=0;j<5;j++)rect(19,97+j*4,40+random()*20,1.2,'#eeecdaae')
         }else if(id===101){
           face(ramp(0,0,w,h,'#9f0d63','#e2478a','#e1a4cc'),'#ffd4ec')
           for(let i=0;i<33;i++){
             const x=random()*96,y=41+random()*69,r=random()*7+6
             const col=['#b32049','#f67905','#059ae8','#6fb915','#a62fdf'][i%5]
             circle(x,y,r,radial(x-r*.35,y-r*.41,r*1.28,'#fff5d0',col,'#822241'))
             oval(x-r*.33,y-r*.49,r*.37,r*.129,'#ffffffcc',-.48)
           }
           words('CANDY',48,23,75,19,'#fffde5','Arial','bold italic')
           rect(9,104,78,17,'#171625')
           words('IT’SUGAR',48,112,67,11,'#fff6b8')
         }else if(id===102){
           face(ramp(0,0,w,h,'#172b4f','#050e20','#1e2a3d'),'#72829a')
           words('NEW   YORK',48,14,71,8,'#f2f2f6')
           c.save();c.beginPath()
           for(const [x,y] of [[15,33],[36,26],[42,33],[54,33],[60,26],[81,33],[95,59],[80,66],[72,60],[77,106],[19,106],[24,60],[16,66],[1,59]])c.lineTo(x,y)
           c.closePath();c.clip()
           rect(0,24,96,86,ramp(0,45,95,53,'#adb4b9','#f9f9ee','#d7dce1','#faf8e8','#9dabb5'))
           for(let i=0;i<21;i++)rect(i*4.827,22,.76,98,'#18344eab')
           words('42',48,71,43,41,'#14203b')
           c.restore()
           words('CLUBHOUSE',48,115,56,6,'#ededf3')
         }else{
           face(ramp(0,0,w,h,'#1a2941','#14151e','#291916'),'#a89476')
           words('SHOWTIMES',48,17,75,10,'#fff5d1')
           for(let j=0;j<5;j++){
             const y=29+j*16
             rect(9,y,78,1,'#746648')
             rect(11,y+4,31+random()*30,2,'#f9e4c4')
             for(let i=0;i<5;i++)rect(14+i*14,y+9,10,2,'#debc76')
           }
           rect(10,108,76,12,'#a81523')
           words('BOX   OFFICE',48,114,62,6,'#fbe6d4')
         }
       })
     }
     for(let i=52;i<84;i+=6)jobs.push(()=>{for(let n=i;n<min(84,i+6);n++)label(n)})
     for(const [id,draw] of [bullseye,orbital,passage,pacer,fizz,watch,aurora,orbital,express].entries()){
       jobs.push(()=>stage(id+84,draw))
     }
     for(let id=93;id<98;id++)jobs.push(()=>stage(id,(w,h)=>clubs(w,h,id)))
     for(let i=98;i<=103;i++)jobs.push(()=>windowCard(i))
   })
   sheet.name='E Walk | original campaign atlas';sheet.anisotropy=4
   k.phases(...jobs.map(draw=>function paintBoard(){if(!bag.west42Art)draw()}),function lightBoards(){
     if(bag.west42Art){sheet.dispose();return}
     bag.west42Art=window.Theatre42.illuminate(k,sheet,1536,'E Walk | media façades')
   })
 }
 function westernKit(k,f,lod){
   const tools=window.Theatre42.toolkit(k,lod)
   const {B,R,G,picture,glazing,near,pearl,door}=tools,T=k.T
   const surface=new T.PlaneGeometry(),mtx=new T.Matrix4()
   surface.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   const depth=near?window.CityShopDepth?.(k):null
   function grade(x,z=.731){
     const c=cos(f.ry),s=sin(f.ry)
     return k.height(f.x+c*x+s*z,f.z+c*z-s*x)-f.base
   }
   function pane(x,y,z,w,h,room=null){
     if(!depth?.userData?.encode||!room){k.plane(x,y,z,w,h,glazing);return}
     const base=room.floor||0
     depth.userData.encode(surface,x,y-h*.5-base,y+h*.5-base,w,10,room)
     k.add(surface,depth,mtx.makeScale(w,h,1).setPosition(x,y,z))
   }
   // Cards hang between the existing mullions. Contact clips and
   // two slender rods read from the side when walking the arcade.
   function display(x,y,w,id,frame){
     const W=min(1.218,w-.158),H=W*1.266
     if(W<.444)return
     const housing=frame===iron?silver:metal
     k.section(x,y,.442,W+.067,H+.089,.068,housing,31)
     picture(id,x,y,.483,W,H)
     for(const d of S){
       const X=x+d*W*.344
       const top=y+H*.5+.047
       k.section(X,top+.149,.449,.011,.323,.017,silver,19)
       k.section(X,top-.025,.487,.044,.065,.041,iron,31)
     }
     k.section(x,y-H*.5-.037,.482,W+.071,.029,.054,iron,31)
   }
   function card(id,i,n,j){
     if((i===0&&id===82)||(id===56&&(i===0||i===n-1)))return 103
     if(id===55&&i===1)return 102
     if(id===74&&(i===0||i===n-1))return 101
     if(id===59&&i===n-1)return 99
     if((id===58||id===73)&&i===0)return 100
     if((id===71||!id&&j===17)&&i===0)return 98
     return 0
   }
   function retail(cx,width,h,id,j=0,frame=iron,doors=2){
     const w=width-.081,bays=max(2,round((w-doors*1.173)/3.158)*2),pw=(w-.231-doors*1.155)/bays,seed=round((cx+216)*3322)
     // E Walk changes grade by 1.68 metres along one facade. Rebase
     // the shared room at each threshold so shelves stay level and
     // the bottom of every aperture sits above the interior floor.
     const floor=grade(cx),room={x:0,w,h:h-.917-floor,seed,j,entrySide:0,floor}
     G(cx,0,0,0,()=>{
       B(0,h*.5-.672,.241,w,h+1.396,.234,frame)
       const H=h-.807
       for(let i=0;i<bays;i++){
         const x=(i+.5-bays*.5)*pw+(i<bays*.5?-1:1)*doors*.5775,lo=grade(x+cx)
         // At the four-leaf Regal entrance the surviving 11 cm
         // shoulders are solid aluminium rather than tiny windows.
         if(pw<.16){
           k.section(x,(lo+H)*.5,.429,pw,H-lo+.074,.172,frame,19)
           if(near)k.section(x,(lo+H)*.5,.514,.037,H-lo-.069,.033,silver,19)
           continue
         }
         pane(x,(lo+H+.138)*.5,.385,pw-.046,H-lo-.138,room)
         k.section(x,lo-.036,.433,pw,.397,.188,frame,23)
         k.section(x+pw*.5,H*.5-.482,.474,.055,H+1.026,.119,frame,19)
         if(near){
           k.section(x,lo+2.392,.462,pw-.017,.049,.102,silver,28)
           // A low gasket and a narrow curb above it. Keep glass
           // markings clear of the case frames and doors.
           k.plane(x,lo+.203,.399,pw-.11,.061,0x2c2d30)
           k.plane(x,lo+.224,.405,pw-.12,.012,silver)
           const number=card(id,i,bays,j)
           if(number){
             const W=min(1.218,pw-.158)
             display(x,lo+2.392-.366-W*.633,pw,number,frame)
           }else if(id===59){
             picture(99,x,lo+.464,.411,pw-.053,.214,0,0,0,1,.872,.986)
           }else if(id===55){
             k.section(x,lo+.863,.404,pw-.054,.19,.029,0x182d42,28)
             if(i%2)picture(55,x,lo+.861,.429,pw-.113,.093)
           }else if(id===63){
             // Two etched target rings in the stepped glazing.
             if(i===1||i===bays-2){
               tools.ring(x,lo+1.542,.411,.196,.196,.063,0,TAU,ivory,16)
               tools.disc(x,lo+1.542,.417,.079,.079,ivory,0,TAU,10)
             }
           }else if(id===74){
             const colour=i%3?0xdd5b94:0x62a8aa
             k.plane(x,lo+.362,.412,pw-.097,.217,colour)
             k.plane(x,lo+.528,.415,pw-.097,.061,0xd29d5c)
           }else if(id===64||id===65||id===71||id===72||j===17){
             k.plane(x,lo+.994,.423,pw-.128,.018,0xc3b595)
             for(let d of S)k.plane(x+pw*.088*d,lo+1.052,.426,.039,.039,ivory,0,0,PI/4)
           }
         }
       }
       for(let i=0;i<doors;i++){
         const x=(i+.5-doors*.5)*1.152,y=grade(cx+x)
         const top=min(y+3.193,H-.024),finish=frame===black?metal:frame
         B(x,(top+y)*.5,.436,1.137,top-y,.122,finish)
         pane(x,(top+y+.153)*.5,.517,.983,top-y-.316,room)
         if(near){
           const d=(i%2?-1:1)*.377
           for(let a of S)k.section(x+a*.529,(top+y)*.5,.561,.055,top-y-.044,.089,finish,19)
           k.section(x,top-.063,.539,1.133,.103,.109,silver,28)
           k.section(x,y+.138,.548,1.129,.177,.087,metal,28)
           k.section(x,y+.028,.524,1.115,.094,.193,silver,23)
           // Rubber sweep and narrow weather strip, interrupted at the
           // real meeting stile. Mount both ends of the steel pull.
           k.plane(x,y+.201,.6,1.001,.028,0x292b29)
           B(x+d,y+1.213,.643,.035,.715,.053,silver)
           for(let h of [.881,1.554])k.section(x+d,y+h,.591,.067,.062,.116,metal,31)
           k.section(x,y+1.009,.55,.911,.033,.043,finish,28)
           k.plane(x,top-.114,.526,.953,.033,0x302e2a)
           if(id===63||id===59||id===64||id===74||id===71){
              k.plane(x,y+1.384,.533,.467,.067,ivory)
              k.plane(x,y+1.386,.539,.363,.014,frame)
           }
         }
         if(H-y>3.351)pane(x,(y+3.221+H)*.5,.393,1.074,H-3.221-y,room)
       }
       B(0,h-.366,.457,w+.043,.868,.41,frame)
       if(id)picture(id,0,h-.389,.692,min(7.384,w-.282),.647,1)
       if(near){
         for(let s of S){
           k.section(s*(w*.5-.063),h*.5-.528,.494,.164,h+1.178,.253,silver,19)
           k.section(s*(w*.5-.074),h*.5-.524,.644,.066,h+1.224,.064,frame,19)
         }
         // Close the transom returns and articulate the sill of the sign.
         k.section(0,h-.84,.474,w-.234,.059,.321,metal,28)
         if(id&&![63,55,59,64,71,74].includes(id)){
           k.section(0,h-.792,.687,min(w-.128,7.624),.029,.107,silver,31)
           k.section(0,h-.017,.688,min(w-.143,7.64),.057,.124,metal,31)
         }
       }
     })
   }
   function panel(id,x,y,z,w,h,mode=2,yaw=0,lo=0,hi=1,v=0,V=1){
     G(x,y,z,yaw,()=>{
       B(0,0,-.197,w+(yaw?.008:.137),h+.143,.364,black)
       picture(id,0,0,.031,w,h,mode,0,lo,hi,v,V)
       if(near)for(let s of S)B(0,s*(h*.5+.057),.014,w+.127,.092,.084,metal)
     })
   }
   return {...tools,pane,grade,retail,panel}
 }
 function street661(k,f,lod){
   const {B,R,G,near,letters,retail,panel,glazing,ring,bulb}=westernKit(k,f,lod)
   const avenue=sin(f.ry)>.75,W=f.w,h=8.961
   function block(){
     B(0,3.967,.078,W-.076,10.039,.254,iron)
     k.plane(0,6.439,.218,W-.161,3.885,glazing)
     const n=round(W/1.85)
     for(let i=0;i<=n;i++)B((i/n-.5)*(W-.298),6.615,.303,.101,4.293,.158,metal)
     for(let y of [5.133,8.512,8.889])B(0,y,.37,W-.077,.181,.306,metal)
     if(avenue){
       retail(6.048,W-12.087,4.721,76,3,black)
       retail(-6.411,W-12.828,4.832,77,0,iron)
     }else{
       retail(-6.179,W-12.383,4.774,61,4,black)
       retail(5.42,W-10.88,4.859,77,0,iron)
     }
     const x=avenue?-6.382:5.471
     for(let s of S){
       ring(x+s*.588,6.453,.524,.719,1.655,.226,0,PI,bulb,near?27:16)
       B(x+s*1.186,6.124,.423,.214,.736,.207,gold)
     }
     B(x,6.262,.429,.199,.406,.201,bulb)
   }
   function roof(){
     if(avenue)return
     // SNA 3,200 × 2,460 pixels on an 8 mm pitch, on the chamfer.
     const w=25.6,H=19.68
     G(W*.5-9.296,0,-9.513,PI*.25,()=>{
       B(0,h+10.371,-.48,w+.214,H+.175,.473,metal)
       panel(88,0,h+10.387,0,w,H,6,0,0,1,.096,.904)
       for(let i=-3;i<=3;i++){
         const x=i*3.878,d=2.348+(3-abs(i))*2.131
         B(x,h+10.053,-.803,.199,20.224,.232,iron)
         R(x,h-.56,-d,x,h+17.872,-.719,.139,metal,6)
         R(x,h+4.191,-.842,x,h-.124,-d,.101,metal,6)
       }
       for(let j=0;j<6;j++)B(0,h+2.286+j*3.189,-.78,w-.163,.126,.156,silver)
     })
   }
   function rooftop(){
     if(avenue)return
     // The central mechanical head in the common roof scatter crossed
     // the diagonal screen. Keep the equipment in the SE service triangle.
     const y=f.h,z=-12.368
     for(let s of S){
       B(s*(W*.5-.113),y+.166,z,.214,.362,24.714,metal)
       B(s*(W*.5-.112),y+.373,z,.294,.067,24.779,silver)
     }
     for(let Z of [-.122,-24.628]){
       B(0,y+.168,Z,W-.443,.365,.202,metal)
       B(0,y+.382,Z,W-.397,.059,.241,silver)
     }
     for(let [x,Z,wide] of [[5.861,-4.476,1],[8.768,-8.012,.739]]){
       G(x,y,Z,.066,()=>{
         B(0,.083,0,1.791,.169,3.276*wide,iron)
         B(0,.721,0,1.495,1.173,3.146*wide,silver)
         B(0,1.33,0,1.567,.103,3.184*wide,ivory)
         if(!near)return
         for(let s of S){
           const j=s*.776*wide
           for(let q of S)B(.754*q,.749,j,.067,1.024,1.441*wide,iron)
           for(let k=0;k<9;k++)B(0,.264+k*.118,j,1.614,.031,1.449*wide,metal)
           const radius=.623*wide
           for(let i=-6;i<=6;i++){
             const d=i/6.6
             B(0,1.398,j+d*radius,2*radius*sqrt(1-d*d),.039,.107*wide,iron)
           }
           for(let i=0;i<5;i++){
             const a=TAU/5*i
             B(sin(a)*radius*.483,1.428,j+cos(a)*radius*.483,.208*wide,.042,radius*.78,metal,a+.416)
           }
           for(let i=-4;i<=4;i++){
             const d=i/4.9
             B(d*radius,1.464,j,.014,.017,2*radius*sqrt(1-d*d),silver)
           }
         }
       })
     }
     if(near){
       const Y=y+.165
       R(5.621,Y,-3.338,-2.271,Y,-3.338,.061,metal,6)
       R(-2.271,Y,-3.338,-2.271,Y,-5.831,.061,metal,6)
       for(let x of [-1.976,.921,3.739])B(x,y+.126,-3.338,.161,.277,.211,silver)
       B(-.613,y+.162,-2.438,.799,.36,.767,metal)
       B(-.618,y+.373,-2.439,.931,.137,.883,silver)
     }
   }
   window.Theatre42.compose(k,lod,block,roof,rooftop)
 }
 // E Walk, 233–267. Coordinates along the 398 ft run follow the 2026
 // leasing floor plan. Its three open bays retain neutral theatre displays.
 function ewalk(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,picture,panel,retail,door,grade,letters,ring,disc,lamps,stroke}=westernKit(k,f,lod)
   const w=f.w-.038,avenue=sin(f.ry)<-.727,u=i=>(i-653)*w/658
   const sandstone=k.finish('buffbrick'),mortar=0x8a7363,dark=0x33363b,sill=0x645448
   const amber=lit(k,0xff7c27),ruby=lit(k,0xe52c21)
   // Heights at the two faces of the continuous Eighth Avenue display
   // are independent of the sloping sill under each line of doors.
   const datum=k.height(-1171.91,-3783.144)-f.base
   function base(){
     B(0,15.461+datum,.067,w,34.141,.227,sandstone)
     for(let y of [7.916,28.616,31.839]){
       B(0,y+datum,.227,w-.041,.198,.252,mortar)
       B(0,y+.171+datum,.299,w-.069,.126,.357,plaster)
     }
     if(avenue){
       for(let x of [-9.711,-5.722,-1.729])for(let j=0;j<4;j++){
         const Y=10.77+j*4.862+datum
         B(x,Y,.22,3.543,3.237,.157,metal)
         k.plane(x,Y,.314,3.298,3.043,glazing)
         for(let d of S)B(x+d*.693,Y,.396,.054,3.101,.119,silver)
       }
       return
     }
     for(let i=0;i<21;i++){
       const x=-58.29+i*4.363
       if(x>29||x< -41)continue
       B(x,18.079,.21,3.907,20.632,.153,i%3===0?mortar:terracotta)
       for(let y of [10.496,14.518,18.498,22.611,26.593]){
         B(x,y,.307,3.49,2.497,.163,dark)
         k.plane(x,y,.408,3.33,2.326,glazing)
         B(x,y,.475,.125,2.378,.131,mortar)
         if(near)B(x,y+.793,.482,3.38,.088,.152,mortar)
       }
     }
     for(let x of [-42.139,-37.425,-15.911,-7.343,3.535,26.941,30.981,45.827]){
       B(x,17.091,.353,.711,25.389,.63,sill)
       B(x,17.154,.635,.376,25.349,.281,plaster)
       if(near)for(let i=0;i<10;i++)B(x,6.138+2.481*i,.669,.554,.267,.282,mortar)
     }
     for(let x of [48.413,52.877,57.223])B(x,4.849,.379,.687,7.313,.631,red)
   }
   function corner(){
     // 2,200 × 2,430 at 8 mm. Both LED faces meet exactly at 90 degrees.
     const H=19.44,W=17.6,Z=1.288,side=avenue?1:-1
     const x=side*(w*.5-W*.5+Z),y=17.766+datum
     B(x-side*.487,y,.739,W+.099,H+.258,.817,iron)
     panel(88,x,y,Z,W,H,3)
     B(x-side*.394,7.907+datum,.694,W+.631,.206,1.324,metal)
     const len=avenue?27.276:31.812,mid=side*(w*.5-len*.5+1.038)
     B(mid-side*.485,5.97+datum,.477,len-.839,3.568,.646,iron)
     panel(avenue?92:66,mid,5.941+datum,1.051,len,3.403,avenue?4:2)
     if(near)for(let i=0;i<9;i++){
       const p=x-W*.467+i*W*.117
       B(p,17.937+datum,.569,.124,H+.384,.476,metal)
       B(p,8.07+datum,.787,.141,.262,1.147,iron)
     }
   }
   function onEighth(){
     retail(-10.824,8.275,4.171,62,6,black)
     retail(-3.676,5.994,4.226,60,5,0x234529)
     retail(3.853,8.987,4.195,69,24,dark)
     retail(11.696,6.642,4.151,60,5,0x305138)
     B(-9.953,17.045,.653,6.949,14.379,.688,metal)
     picture(62,-9.958,17.087,1.026,13.472,4.793,1,-PI*.5)
     G(-13.181,0,.841,0,()=>{
       for(let i=0;i<6;i++)letters('WESTIN'[i],0,23.792-i*2.271,.246,2.116,1.478,.191,iron,pearl)
     })
   }
   function tenants(a,b,id,kind,tone,n=2,H=4.717){
     retail((u(a)+u(b))*.5,u(b)-u(a),H,id,kind,tone,n)
   }
   function food(){
     tenants(324,375,60,5,0x234b2a,2,4.113)
     tenants(375,418,69,24,iron,2,4.113)
     tenants(418,450,66,19,blue,2,4.146)
     tenants(450,539,59,11,black,4,4.194)
     tenants(539,576,61,19,iron)
     const x=(u(450)+u(539))*.5,W=u(539)-u(450)
     B(x,3.693,.774,W-.113,1.061,1.414,red)
     picture(59,x,3.668,1.516,8.437,.821,1)
     if(near){
       for(let j=-18;j<=18;j++){
         const X=x+j*.422
         B(X,3.174,1.478,.202,.127,.118,j%2?red:ivory)
         if(j%2)B(X,3.077,1.013,.078,.062,.716,pearl)
       }
       for(let s of S)G(x+s*(W*.5-.02),0,.75,s*PI*.5,()=>picture(59,0,3.66,.032,1.396,.393,1))
     }
   }
   function marquee(){
     const X=(u(576)+u(604))*.5
     tenants(576,604,56,6,iron,4,4.312)
     G(X,0,0,0,()=>{
       B(0,4.258,1.981,6.103,1.01,3.732,black)
       for(let s of S){
         G(s*3.081,0,2.02,s*PI*.5,()=>{
           letters('REGAL',0,3.992,.102,3.274,.578,.092,iron,amber)
           lamps(0,4.761,.156,3.657,24,bulb,.047)
         })
         B(0,4.26+s*.537,3.819,6.167,.061,.164,metal)
         if(near)for(let j=0;j<4;j++)B(s*(.418+j*.72),3.702,2.016,.078,.056,3.493,pearl)
       }
       letters('REGAL',.366,3.944,3.958,4.794,.711,.116,metal,amber)
       ring(-2.369,4.292,3.971,.387,.399,.093,0,TAU,amber)
       for(let j=0;j<5;j++){
         const a=j*TAU/5
         disc(-2.369+.182*cos(a),4.292+.181*sin(a),3.984,.058,.056,amber)
       }
       // Pair of 8 mm mitered LED faces. The crease points toward
       // people passing along the sidewalk rather than into the wall.
       for(let s of S){
         const angle=.476,L=3.168,V=3.921
         panel(85,s*cos(angle)*L*.5,7.498,V-sin(angle)*L*.5,L,4.895,3,s*angle)
         B(s*2.672,7.483,1.335,.227,5.076,2.314,iron)
         B(s*2.694,7.526,1.242,.277,4.992,.177,metal)
         R(s*2.457,4.884,3.091,s*.87,10.591,.864,.087,metal,5)
       }
       B(0,10.073,1.811,5.719,.223,3.226,black)
       const y=19.421,h=18.286
       B(0,y,1.647,1.941,h+.171,2.708,black)
       picture(85,0,y,3.033,1.871,h,3)
       for(let s of S){
         G(s*1.019,0,1.937,s*PI*.5,()=>{
           picture(86,0,y,.033,2.081,h,3)
           B(0,y,.062,1.681,h*.828,.037,0x1a1b26)
           if(near)for(let i=0;i<5;i++){
             letters('REGAL'[i],0,24.221-i*2.957,.159,1.952,2.076,.242,orange,pearl)
           }
           else picture(56,0,y,.121,h*.79,1.536,1,-PI*.5)
         })
         B(s*.981,y,3.052,.061,h+.167,.089,amber)
       }
       B(0,y+h*.5+.104,1.697,2.137,.215,2.851,metal)
       if(near)for(let j=0;j<6;j++)B(0,10.757+3.424*j,.814,2.157,.149,1.268,iron)
     })
   }
   function middle(){
     tenants(604,677,79,6,0x3b3632,4,5.463)
     tenants(677,714,82,6,iron,2,5.316)
     tenants(714,764,0,17,iron,2,5.324)
     tenants(764,799,73,9,0x617835,2,5.257)
     tenants(799,836,69,24,black,2,5.347)
     tenants(836,907,55,24,0x142036,4,5.222)
     const x=(u(714)+u(764))*.5
     G(x,0,0,0,()=>{
       // A pair of 1,320 pixel half-width displays pitched slightly
       // out from the middle of the E Walk retail facade.
       const a=.219,L=10.56,z=3.196
       B(0,16.088,.408,21.26,12.441,.419,iron)
       for(let s of S){
         panel(90,s*.5*L*cos(a),16.134,z-L*.5*sin(a),L,12,5,a*s,s>0?.5:0,s>0?1:.5)
         B(0,16.137+s*6.116,.439,21.362,.221,.783,mortar)
         if(near)for(let j=0;j<6;j++){
           const X=s*(.276+j*1.885),d=z-.522-abs(X)*.22
           B(X,10.254,d*.5+.275,.092,.147,d,metal)
           R(X,9.733,.486,X,10.221,d+.189,.041,metal,5)
         }
       }
       // Below the wedge is the barbecue room. Blue and red neon
       // line the windows either side of the deep central blade.
       B(0,7.306,.402,21.387,4.957,.281,0x534136)
       for(let j=-2;j<=2;j++){
         const x=j*4.043
         B(x,7.327,.559,3.831,3.701,.224,iron)
         k.plane(x,7.327,.69,3.662,3.482,glazing)
         B(x,7.323,.764,.061,3.516,.136,metal)
         B(x,7.286,.761,3.796,.089,.129,metal)
         if(abs(j)===1)for(let s of S){
           const X=x+s*.894
           B(X,7.483,.815,1.494,.917,.073,blue)
           picture(53,X,7.426,.881,1.391,.581,1)
           picture(52,X,7.907,.906,1.489,.262,1)
           for(let n=0;n<3;n++)stroke(X-.418+n*.427,8.056,.861,X-.579+n*.489,8.357+n*.059,.041,.027,ruby)
         }
       }
       B(0,6.702,.993,1.684,5.159,.567,black)
       for(let i=0;i<3;i++)letters('BBQ'[i],0,7.56-i*1.447,1.401,1.594,1.104,.195,blue,ruby)
       picture(52,0,8.901,1.492,1.623,.289,1)
       picture(54,0,4.464,1.417,1.681,.389)
     })
     const club=(u(836)+u(907))*.5
     G(club,0,.426,0,()=>{
       B(0,4.906,.397,12.329,1.24,1.034,0x15223a)
       picture(55,0,4.852,.933,9.462,.723,1)
       for(let s of S){
         B(s*5.929,4.902,.818,.117,1.096,.43,brass)
         G(s*5.837,0,.887,s*PI/2,()=>picture(55,0,4.899,.128,1.609,.266,1))
       }
       // Decorative column between the Yankees shop and Dallas BBQ.
       R(-11.843,5.473,.406,-11.843,27.944,.406,.512,plaster,near?16:9)
       if(near)for(let j=-4;j<=4;j++){
         const a=j*.317
         R(-11.843+sin(a)*.484,6.152,.406+cos(a)*.484,-11.843+sin(a)*.484,26.937,.406+cos(a)*.484,.056,ivory,5)
       }
     })
   }
   function target(){
     const x=(u(907)+u(982))*.5
     tenants(907,982,63,2,red,4,5.307)
     G(x,0,0,0,()=>{
       const width=14.707,h=24.46,a=.973,r=width/(2*a),zc=.641-r*cos(a),n=near?20:12,step=a*2/n,y=19.89
       B(0,y,.429,12.638,h+.092,.676,red)
       B(0,y,1.431,9.861,h+.118,2.281,red)
       const points=[],uv=[],faces=[]
       for(let i=0;i<n;i++){
         const angle=(i+.5)*step-a,d=2*r*Math.tan(step*.5)
         G(r*sin(angle),0,zc+r*cos(angle),angle,()=>{
           B(0,y,-.126,d+.017,h+.163,.236,red)
           B(0,y-h*.5-.068,-.111,d+.029,.144,.302,black)
         })
       }
       // Shared edge vertices keep dark seams off the curved display.
       for(let i=0;i<=n;i++){
         const p=i*step-a,x=(r+.074)*sin(p),z=zc+(r+.074)*cos(p),q=i*2
         points.push(x,y+h*.5,z,x,y-h*.5,z)
         const u=2+(2.47+i*251.06/n)/1536
         uv.push(u,1-2.47/1024,u,1-381.53/1024)
         if(i<n)faces.push(q,q+1,q+3,q,q+3,q+2)
       }
       const display=new k.T.BufferGeometry()
       display.setAttribute('position',new k.T.Float32BufferAttribute(points,3))
       display.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2))
       display.setIndex(faces);display.computeVertexNormals()
       k.add(display,k.shared.west42Art||red)
       B(0,6.415,.474,13.309,2.529,.462,red)
       for(let s of S){
         const X=x+5.942*s,lo=grade(X,.992)-.051,hi=7.599
         B(s*5.942,(lo+hi)*.5,.993,1.364,hi-lo,1.419,red)
         if(near){
           k.section(s*5.942,lo+.249,.998,1.392,.438,1.426,metal,19)
           k.section(s*5.942,lo+.467,.997,1.404,.063,1.441,silver,31)
         }
         ring(s*4.676,6.301,.778,.83,.821,.256,0,TAU,pearl)
         disc(s*4.676,6.301,.807,.279,.272,pearl)
         G(s*6.671,0,1.128,s*PI*.5,()=>picture(63,0,5.37,.046,4.188,.977,1,-PI*.5))
       }
       B(0,4.81,1.417,10.992,.279,1.897,red)
       B(0,5.056,2.341,4.122,.893,.157,red)
       picture(63,0,5.067,2.443,3.97,.868,1)
       if(near)for(let j=0;j<5;j++)B(0,4.618,1.018+j*.291,10.761,.053,.039,pearl)
     })
   }
   function panels(){
     // A mixture of portrait and landscape campaigns prevents a
     // continuous strip of duplicated film and ticket lettering.
     for(let [x,y,width,height,id,mode] of [[-28.773,18.421,23.583,17.681,92,4],[-1.763,17.678,9.483,20.217,87,2],[38.479,17.957,13.427,21.042,86,2]]){
       panel(id,x,y,.913,width,height,mode)
       for(let s of S){
         B(x,y+s*(height*.5+.193),.623,width+.321,.208,.841,metal)
         B(x+s*(width*.5+.172),y,.606,.204,height+.311,.719,metal)
       }
     }
     B(15.68,25.195,.481,21.876,5.109,.673,plaster)
     for(let i=-3;i<=3;i++)B(15.684+i*3.062,25.279,.851,2.837,4.439,.128,mortar)
     for(let i=0;i<11;i++){
       const x=-39.233+i*2.079
       B(x,6.839,.472,1.944,3.026,.301,metal)
       k.plane(x,6.838,.659,1.821,2.846,glazing)
     }
     // The motion-picture tower has fluted end piers, unlike the
     // brown stone and concrete restaurant walls further east.
     for(let x of [-16.192,-7.341]){
       B(x,16.581,.652,1.026,25.588,.448,mortar)
       for(let j=0;j<15;j++){
         B(x,5.53+j*1.57,.963,.681,.698,.157,0x675245,0,0,.774)
         if(near)B(x,5.534+j*1.57,1.046,.394,.398,.107,silver,0,0,.782)
       }
     }
     if(near){
       for(let x of [-14.817,-8.552]){
         B(x,17.912,.433,.757,23.365,.651,plaster)
         for(let j=-1;j<=1;j++)B(x+j*.214,17.926,.747,.057,23.211,.117,mortar)
       }
     }
   }
   if(avenue)window.Theatre42.compose(k,lod,base,corner,onEighth)
   else window.Theatre42.compose(k,lod,base,corner,food,marquee,middle,target,panels)
 }
 function lit(k,c){
   const bag=k.shared.theatre42Lights??={}
   if(bag[c])return bag[c]
   const m=bag[c]=new k.T.MeshBasicMaterial({color:c,toneMapped:false})
   m.name='E Walk | channel lighting';m.userData.noShadow=true
   return m
 }
 // A planar neon tube cluster follows a shared polyline. Individual
 // strips use distinct depths for the return, paint and glowing cores.
 function tubes(k,path,z,w,core,glow,near){
   const T=k.T
   function strand(offset,width,depth,mat){
     const points=[],idx=[],uv=[]
     for(let j=0;j<path.length;j++){
       const [x,y]=path[j],[a,b]=path[max(0,j-1)],[A,B]=path[min(j+1,path.length-1)]
       const dx=A-a,dy=B-b,L=hypot(dx,dy)||1
       for(let d of S){
         const radius=offset+d*width*.5
         points.push(x-dy*radius/L,y+dx*radius/L,z+depth)
         uv.push(j*.1,(d+1)*.5)
       }
       if(j){
         const a=j*2
         idx.push(a-2,a,a+1,a-2,a+1,a-1)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(points,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
     k.add(g,mat)
   }
   strand(0,w*1.178,0,iron)
   strand(0,w,.044,core)
   if(near)for(let i=-2;i<=2;i++)strand(i*w*.181,w*.099,.063,glow)
   else strand(0,w*.616,.063,glow)
 }
 function empire(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,picture,panel,pane,grade,letters,ring,disc,cornice,lamps,stroke,door}=westernKit(k,f,lod)
   const stone=k.finish('limestone'),ochre=0xb7a388,brown=0x6d4427,clay=0xa97140,
     ink=0x2c1c1c,whiteStone=0xe0d6c6,w=f.w-.067,ruby=lit(k,0xfe2d16)
   function house(){
     B(0,13.069,.097,w,26.863,.252,stone)
     for(let [y,d,h,col,n] of [[6.369,.696,.249,ochre,55],[21.784,.849,.351,ochre,36],[22.281,1.12,.331,whiteStone,30],[25.933,1.202,.516,ivory,38],[26.368,1.393,.211,whiteStone,0]]){
       cornice(0,y,w-.068,.133,d,h,col,n)
     }
     for(let j=-2.5;j<=2.51;j++){
       const x=j*3.757
       B(x,23.985,.316,1.861,2.145,.273,plaster)
       k.plane(x,24.012,.473,1.635,1.931,glazing)
       for(let t of [-1,0,1])B(x+t*.456,24.01,.574,.092,1.949,.153,brass)
       B(x,22.953,.529,2.018,.143,.296,ivory)
     }
     B(0,13.541,.238,13.741,14.059,.178,0xcab9a0)
     B(0,10.281,.346,10.807,6.586,.219,clay)
     k.plane(0,10.244,.473,10.519,6.258,glazing)
     disc(0,13.432,.453,5.378,5.389,glazing,0,PI)
     for(const [r,t,z,col] of [[6.833,.136,.572,ochre],[6.683,.854,.591,stone],[5.843,.134,.638,plaster],[5.691,.207,.699,whiteStone],[5.482,.201,.777,clay]]){
       ring(0,13.432,z,r,r,t,0,PI,col,near?51:28)
       for(let s of S)B(s*(r-t*.497),10.183,z-.071,t,6.522,.137,col)
     }
     for(let j=-4;j<=4;j++){
       const x=j*1.161,top=13.39+sqrt(5.387**2-x*x)
       B(x,(7.472+top)*.5,.683,j%2?.164:.228,top-7.395,.203,clay)
       if(near)B(x,(7.486+top)*.5,.807,.057,top-7.527,.072,brass)
     }
     for(let y of [9.513,12.134,14.793,16.651]){
       const span=y<14?10.921:2*sqrt(5.428**2-(y-13.435)**2)
       B(0,y,.743,span,.289,.389,plaster)
       B(0,y-.172,.908,span+.071,.084,.149,brown)
     }
     if(near)for(let i=0;i<27;i++){
       const a=(i+.5)*PI/27,x=cos(a)*6.247,y=13.432+sin(a)*6.247
       B(x,y,.644,.573,.433,.147,ochre,0,0,a)
       B(x,y,.771,.327,.332,.128,ivory,0,0,a+.764)
       disc(x,y,.866,.084,.084,brass,0,TAU,12)
     }
     for(let s of S){
       B(s*9.763,13.978,.236,3.189,14.93,.212,0xe4d8bf)
       B(s*9.763,13.968,.349,2.412,13.673,.106,stone)
       for(let i of S)B(s*9.763+i*1.288,13.426,.424,.235,13.434,.236,plaster)
       for(let i of S)B(s*9.763+i*1.447,13.817,.477,.082,14.593,.154,ochre)
       disc(s*9.763,20.049,.623,.957,.853,ochre)
       ring(s*9.763,20.049,.806,.91,.807,.248,0,TAU,whiteStone)
       if(near)for(let i=0;i<8;i++){
         const x=s*9.763,y=19.184-i*.592
         B(x,y,.494,.537,.54,.125,plaster,0,0,.784)
         disc(x,y,.591,.185,.189,ivory,0,TAU,15)
       }
       B(s*9.763,8.834,.527,1.975,.373,.397,plaster)
       B(s*9.763,8.699,.689,.417,.521,.263,ochre,0,0,.784)
     }
     ring(0,20.636,.794,1.067,1.021,.236,0,TAU,ochre)
     disc(0,20.644,.777,.848,.872,brown)
     B(0,20.591,.829,.277,1.342,.163,ivory)
     B(0,20.627,.868,1.513,.189,.158,ivory)
   }
   function marquee(){
     const notes=[]
     function arc(x,y,r,h,a,b,n=near?18:10){
       const list=[]
       for(let j=0;j<=n;j++){
         const q=a+(b-a)*j/n
         list.push([x+cos(q)*r,y+sin(q)*h])
       }
       return list
     }
     notes.push([[-3.228,8.863],[-3.228,11.612],...arc(-3.457,11.612,.229,.206,.03,PI/2,4),
       ...arc(-3.409,8.905,3.083,2.924,PI*.51,PI),[-6.418,8.678],[-5.927,8.614],[-4.088,8.614]])
     notes.push([[-2.157,8.531],[-2.157,10.688],...arc(-1.046,10.675,1.112,1.141,PI,0),
       ...arc(1.184,10.677,1.119,1.14,PI,0,near?18:10),[2.303,8.531]])
     notes.push([[.071,8.563],[.071,10.957]])
     notes.push(arc(4.942,10.206,1.585,1.627,.433,TAU-.448,near?31:17))
     B(0,7.423,2.091,15.683,1.159,3.714,ink)
     B(0,7.994,2.039,15.827,.181,3.931,metal)
     for(let s of S){
       B(0,7.419+s*.546,4.036,15.906,.139,.177,brass)
       lamps(0,7.415+s*.545,4.162,15.793,96,bulb,.079)
       G(s*7.951,0,2.028,s*PI*.5,()=>{
         picture(67,0,7.412,.028,3.782,.747,1)
         for(let t of S)lamps(0,7.413+t*.532,.044,3.818,25)
       })
       R(s*7.278,8.122,3.645,s*7.633,11.581,.66,.046,iron,6)
     }
     picture(67,0,7.413,4.039,6.776,.791,1)
     for(let s of S)picture(80,5.286*s,7.4,4.034,3.397,.63,2)
     for(let y of [8.539,10.385,11.129])B(0,y,3.389,13.229,.095,.118,iron)
     for(let i=-3;i<=3;i++)B(i*1.99,9.857,3.412,.092,3.616,.128,metal)
     for(let path of notes)tubes(k,path,3.794,.755,0xae2016,ruby,near)
     if(near){
       for(let p of notes)for(let t of [0,p.length-1]){
         const [x,y]=p[t]
         disc(x,y,3.874,.404,.405,0xab2517)
         ring(x,y,3.892,.307,.307,.086,0,TAU,ruby)
       }
       for(let j=-9;j<=9;j++){
         k.section(j*.829,6.806,2.023,.033,.081,3.538,j%2?brass:bulb,59)
         if(j%2)continue
         for(let i=0;i<8;i++)k.plane(j*.829,6.759,.528+i*.418,.101,.111,pearl,0,PI/2)
       }
     }
   }
   function doorcourt(){
     B(0,3.088,.323,w-.041,6.496,.278,stone)
     B(0,1.163,.386,w-.174,2.636,.327,k.finish('granite'))
     B(0,3.156,.531,11.643,6.351,.29,brown)
     const lobby={x:0,w:10.793,h:5.846,j:6,seed:234025,entrySide:0}
     for(let i=-3.5;i<=3.51;i++){
       const x=1.367*i,y=grade(x)
       G(x,y,.398,0,()=>door(0,.359,1.336,3.386,brown,true))
       if(near)pane(x,y+1.855,.864,1.062,2.379,lobby)
       B(x,4.698,.739,1.34,2.594,.215,brass)
       pane(x,4.701,.882,1.207,2.361,lobby)
       if(near){
         for(let d of [4.12,5.382])k.section(x,d,.966,1.323,.093,.151,brass,28)
         for(let s of S)k.section(x+s*.607,4.733,1.011,.083,2.431,.101,clay,19)
       }
     }
     picture(68,0,4.772,1.078,2.803,1.038,1)
     for(let s of S){
       const x=s*9.397
       for(let i of S)B(x+i*2.412,3.271,.513,.494,6.532,.726,plaster)
       B(x,2.742,.641,2.331,3.907,.498,iron)
       picture(s<0?86:85,x,2.745,.915,2.099,3.749,2)
       B(x,4.768,.751,2.548,.227,.577,brass)
       if(near){
         for(let j=0;j<13;j++)k.plane(x,.31+j*.442,.561,5.192,.024,ochre)
         for(let j of S){
           k.section(x+1.117*j,2.73,.899,.07,3.963,.112,brass,19)
           k.plane(x+1.083*j,2.718,.966,.017,3.806,ivory)
         }
         k.section(x,.631,.615,2.448,.242,.658,stone,31)
         k.section(x,.744,.793,2.527,.09,.379,brown,31)
         lamps(x,4.756,1.062,2.316,15,pearl,.064)
         // Narrow print case between the stone jamb and lobby doors.
         // Its face sits 16 cm behind the embossed cinema frames.
         const X=s*6.269
         k.section(X,1.531,.493,.731,1.384,.237,brass,31)
         picture(103,X,1.533,.632,.659,1.243)
         k.section(X,2.326,.503,.803,.181,.299,ink,31)
         picture(80,X,2.341,.671,.72,.112)
         k.section(X,2.478,.599,.844,.079,.276,brass,31)
         k.plane(X,2.433,.699,.74,.029,pearl)
       }
     }
   }
   function blade(){
     const x=11.923,h=12.635,y=17.777
     B(x,y,1.549,.673,h,2.871,black)
     B(x,y,3.056,.717,h+.067,.169,brown)
     for(let s of S)G(x+.351*s,0,1.598,s*PI*.5,()=>{
       const left=s>0?-1:1
       B(0,y,0,2.892,h-.046,.115,0x121632)
       for(let j=0;j<6;j++)letters('EMPIRE'[j],0,22.162-j*1.994,.162,2.186,1.443,.173,brass,bulb)
       if(near)for(let side of S){
         B(1.333*side,y,.131,.088,h+.075,.117,brass)
         for(let i=0;i<54;i++)k.plane(1.333*side,y-h*.491+i*.235,.204,.066,.066,pearl)
       }
       B(.293*left,24.411,.171,3.71,1.293,.246,black)
       picture(68,.287*left,24.423,.324,3.618,1.109,1)
     })
     for(let s of S)B(x+s*.269,y,3.157,.072,h,.096,ruby)
     R(x,y-h*.488,1.89,x,y-h*.617,1.482,.105,brass,6)
     // A narrow cinema board on the independent steel gantry above
     // the 1912 facade, with visible back stays from Eighth Avenue.
     const W=w-.544,Y=29.03
     panel(96,0,Y,-.356,W,4.913,2)
     B(0,Y,-.811,W,5.031,.305,metal)
     for(let j=-4;j<=4;j++){
       const X=j*2.773
       B(X,Y-.22,-1.047,.167,5.265,.137,iron)
       R(X,31.119,-1.065,X,26.424,-3.43,.061,metal,6)
     }
   }
   window.Theatre42.compose(k,lod,house,doorcourt,marquee,blade)
 }
 // The 234 West 42nd retail base crosses two BINs. The separate east
 // sliver is kept in CitySurvey for its office shell and roof.
 function hilton(k,f,lod){
   const {B,R,G,near,pearl,bulb,glazing,picture,panel,retail,grade,letters,ring,disc,lamps,stroke}=westernKit(k,f,lod)
   const ruby=lit(k,0xff271b),amber=lit(k,0xff9e39),T=k.T
   const oxblood=0x651721,chrome=0xaab2b1,steel=0x42515c,cladding=0x8c221c
   const height=f.ground+(f.h-f.ground)*8/(f.floors-1)
   function podium(){
     B(-3.772,16.257,.147,87.091,34.296,.349,0x3e4952)
     k.plane(6.599,18.792,.35,65.983,28.872,glazing)
     for(let j=0;j<20;j++){
       const x=-26.016+3.439*j
       B(x,18.877,.477,j%5===0?.431:.163,29.113,.207,j%5===0?cladding:steel)
       if(near)B(x+.159,18.879,.614,.059,28.871,.088,silver)
     }
     for(let i=0;i<8;i++){
       const y=4.622+3.912*i
       B(6.553,y,.553,66.337,.184,.222,i%3===1?cladding:metal)
       if(near)B(6.589,y+.117,.686,66.284,.052,.062,chrome)
     }
     for(let x of [-24.662,-10.934,4.277,15.417,23.219,39.354]){
       B(x,17.575,.694,.597,31.981,.454,cladding)
       B(x,17.573,.913,.397,31.877,.281,red)
       if(near)for(let j=0;j<9;j++)B(x,4.746+3.384*j,1.117,.611,.122,.369,iron)
     }
     for(let y of [14.816,31.981,height+.43]){
       B(-3.772,y,.78,87.149,.412,.682,cladding)
       B(-3.772,y+.244,1.081,87.103,.076,.119,silver)
     }
   }
   function rotunda(){
     const origin=-35.783
     G(origin,0,0,0,()=>{
       // Curved low-iron glass fins. The soffit and glazed cone use
       // independent radii so that the sharp edge is visible from below.
       function fan(A,D,material,n=near?26:15,seam=0){
         const [y,r,h]=A,[Y,W,H]=D,p=[],uv=[],idx=[]
         for(let i=0;i<=n;i++){
           const angle=(i/n-.5)*PI,a=sin(angle),d=cos(angle),q=i*2
           const x=r*a,z=.816+h*d,X=W*a,Z=.816+H*d
           p.push(x,y,z,X,Y,Z);uv.push(i/n*r*PI,0,i/n*W*PI,Y-y)
           if(i<n)idx.push(q,q+2,q+3,q,q+3,q+1)
           if(seam&&near)R(x,y,z+.042,X,Y,Z+.042,seam,chrome,5)
         }
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         g.setIndex(idx);g.computeVertexNormals();k.add(g,material)
       }
       B(0,19.678,.336,22.916,27.654,.374,k.finish('charcoal'))
       B(0,22.859,.536,7.839,21.635,.236,0x284261)
       const A=[5.982,4.02,.734],D=[8.228,8.589,3.533],E=[13.69,7.039,2.671]
       fan(A,D,oxblood)
       fan(D,E,glazing,near?26:15,.033)
       fan([8.189,8.641,3.579],[8.381,8.607,3.552],chrome)
       fan([13.561,7.164,2.784],[13.786,7.089,2.734],silver)
       fan([13.778,7.091,2.735],[13.946,3.591,1.553],metal)
       fan([13.922,3.586,1.508],[33.138,3.592,1.517],glazing,near?11:8,.058)
       for(let y of [14.182,18.438,23.387,28.398,33.117])fan([y,3.664,1.591],[y+.257,3.677,1.618],silver)
       for(let i=0;i<9;i++){
         const a=(i-4)*.322
         R(4.139*sin(a),5.969,.809+.733*cos(a),8.569*sin(a),8.197,.836+3.527*cos(a),.033,iron,5)
         if(near)for(let n=1;n<=4;n++){
           const t=n*.178
           k.sphere((4.139+4.419*t)*sin(a),5.896+2.202*t,.807+(.744+2.81*t)*cos(a),.051,.038,.051,pearl)
         }
       }
       B(0,11.518,4.217,6.565,1.69,.149,0x701920)
       picture(64,0,11.592,4.324,6.372,1.228,1)
       picture(69,0,10.846,4.32,2.542,.243)
       // A projecting two-sided blade hangs from the elevator shaft.
       B(1.039,22.819,2.99,.647,17.314,2.072,black)
       for(let s of S){
         G(1.039+s*.357,0,2.891,s*PI*.5,()=>{
           picture(64,0,22.788,.048,17.119,2.079,1,-PI*.5)
           B(0,22.811,-.051,2.341,17.454,.137,0x242540)
           if(near)for(let i=0;i<9;i++)B(0,15.139+i*1.919,.129,2.306,.066,.041,brass)
         })
         B(1.039+s*.304,22.813,4.076,.068,17.357,.083,amber)
         B(s*3.947,3.198,.93,.887,6.388,.789,oxblood)
         B(s*3.937,3.307,1.353,.444,6.103,.197,red)
       }
       for(let j=0;j<6;j++)B(1.011,16.079+j*2.813,1.939,1.186,.263,2.716,metal)
       R(3.174,28.391,2.941,9.017,32.403,.899,.061,chrome,6)
       R(-2.894,18.443,2.629,-6.806,29.731,.683,.052,steel,6)
       B(-6.923,22.785,.534,5.771,16.141,.513,iron)
       picture(64,-6.934,19.016,.852,5.488,1.275)
       picture(81,-6.925,16.418,.857,5.341,1.023)
       B(-6.927,25.449,.898,5.491,9.204,.317,0x79142a)
       for(let i=0;i<4;i++){
         const x=-6.927,y=28.422-i*2.102
         letters('WAX!'[i],x,y-1.316,1.196,2.412,1.328,.163,iron,bulb)
         if(i===3){
           B(x,y-.516,1.204,.162,1.077,.167,bulb)
           disc(x,y-1.368,1.236,.119,.121,bulb)
         }
       }
       B(0,5.458,.783,7.769,1.155,.273,black)
       picture(64,0,5.235,1.008,5.919,.893,1)
       B(-7.22,3.361,.583,5.256,5.626,.266,iron)
       picture(95,-7.225,3.368,.743,5.062,5.431,2)
     })
     retail(origin,7.288,4.931,64,6,black,4)
     retail(-27.636,6.476,4.571,82,6,black,2)
   }
   function sculpture(){
     // Large silver hand reaching through the side wall of the museum.
     // Fingers are separate bent phalanges with one tucked thumb.
     const satin=k.mat(0xacaeac,.287,.537)
     G(-27.061,7.298,1.239,0,()=>{
       disc(.523,.443,.066,1.562,1.758,black)
       ring(.523,.443,.111,1.554,1.756,.137,0,TAU,chrome)
       k.sphere(.623,.594,.539,1.064,1.108,.787,satin)
       function joint(a,b,r){
         R(...a,...b,r,satin,near?10:7)
         if(near)k.sphere(...b,r,r,r,satin)
       }
       for(let j=0;j<4;j++){
         const x=.051+j*.448,y=1.442-.223*j,z=.808+.109*j
         const A=[x,y,z],B=[x-.55,y-.321,z+.79],C=[x-.834,y-.764,z+.948]
         joint(A,B,.215-j*.013)
         joint(B,C,.193-j*.012)
         joint(C,[x-.883,y-1.191+j*.072,z+.787],.179-j*.01)
       }
       joint([1.136,.241,.716],[.983,-.182,1.463],.284)
       joint([.983,-.182,1.463],[.733,-.547,1.644],.237)
       B(-.739,-1.581,.284,2.131,2.027,.497,0x92142c)
       disc(-.729,-1.559,.613,.983,.985,red)
       ring(-.729,-1.559,.637,.968,.968,.065,0,TAU,brass)
       picture(82,-.731,-1.559,.689,1.712,.37,1)
     })
   }
   function spells(){
     const x=-17.743,w=12.956
     retail(x,w,4.486,72,24,black,4)
     G(x,0,0,0,()=>{
       const gilt=0xba8234,paneling=0x53221e
       B(0,7.293,1.619,w,5.903,2.779,paneling)
       B(0,7.393,3.031,w-.363,5.104,.146,gilt)
       B(0,7.421,3.134,w-.617,4.806,.113,0x281627)
       picture(72,0,6.719,3.229,10.771,1.295,1)
       picture(79,0,5.366,3.224,5.253,.422)
       for(let s of S){
         B(0,7.373+s*2.875,3.122,w+.139,.338,.329,gilt)
         lamps(0,7.371+s*2.875,3.327,12.568,66,bulb,.093)
         G(s*6.537,0,1.641,s*PI*.5,()=>{
           picture(72,0,7.637,.041,2.623,.491,1)
           for(let j=0;j<5;j++)lamps(0,5.037+j*1.123,.061,2.565,14)
         })
         for(let i=0;i<4;i++)B(s*(5.831-i*.173),7.298,3.262,.098,4.899,.167,amber)
         stroke(s*5.934,10.122,3.133,s*1.219,10.952,.19,.229,gilt)
         if(near)for(let j=0;j<7;j++){
           const X=s*(1.751+j*.569),Y=8.914+.364*sin(j*2.577)
           B(X,Y,3.289,.071,.534,.063,bulb,0,0,.668)
           B(X,Y,3.289,.073,.527,.063,bulb,0,0,2.229)
         }
       }
       disc(0,10.048,3.35,1.466,1.467,paneling)
       ring(0,10.048,3.419,1.465,1.468,.159,0,TAU,bulb,30)
       for(let j=0;j<8;j++){
         const q=j*PI*.25
         stroke(0,10.048,3.536,cos(q)*1.193,10.048+sin(q)*1.193,.092,.074,gilt)
       }
       disc(0,10.048,3.609,.38,.382,bulb)
       if(near)for(let j=-4;j<=4;j++)B(j*1.337,4.306,1.729,.076,.062,2.59,pearl)
       panel(97,0,16.424,1.753,12.757,6.929,2)
       B(0,11.935,1.094,12.71,.266,1.784,iron)
       B(0,20.097,1.041,12.826,.307,1.936,silver)
     })
   }
   function games(){
     const x=-3.263,navy=0x182b4e
     retail(x,14.511,4.631,0,6,navy,4)
     G(x,0,0,0,()=>{
       B(0,4.904,1.964,14.417,1.176,3.278,navy)
       B(0,4.956,3.661,14.301,.862,.226,black)
       picture(70,0,4.961,3.807,11.674,.593,1)
       for(let s of S){
         B(0,4.952+s*.578,3.654,14.512,.135,.21,silver)
         lamps(0,4.952+s*.569,3.802,14.454,72,bulb,.076)
         G(s*3.298,0,2.631,s*.313,()=>{
           const r=2.937
           disc(0,9.208,.087,r,r,navy)
           ring(0,9.208,.146,r-.126,r-.126,.183,0,TAU,silver,32)
           disc(0,9.208,.163,r-.414,r-.414,orange)
           ring(0,9.208,.216,r-.418,r-.419,.075,0,TAU,bulb,32)
           picture(83,0,9.731,.266,3.579,1.144,1)
           picture(75,0,8.621,.273,3.969,.887,1)
           if(near)for(let j=0;j<24;j++){
             const a=j*TAU/24
             disc(cos(a)*2.734,9.208+sin(a)*2.731,.258,.037,.039,pearl)
           }
         })
         for(let j=0;j<3;j++){
           const y=6.171+j*2.741
           R(s*3.219,y,2.356,s*4.156,y+.786,.618,.044,steel,5)
         }
       }
       B(0,9.054,2.089,.327,7.528,2.709,navy)
       if(near)for(let i=0;i<4;i++)B(0,4.245,.768+i*.822,14.224,.055,.043,pearl)
       panel(94,0,18.746,1.869,14.081,8.819,2)
     })
   }
   function diner(){
     const x=9.829
     retail(x,10.565,4.436,71,17,0x732b2b)
     G(x,0,0,0,()=>{
       B(0,4.504,1.347,10.355,1.197,2.371,0x462328)
       picture(71,0,4.515,2.569,8.349,.924,1)
       for(let s of S){
         G(s*5.217,0,1.294,s*PI*.5,()=>picture(71,0,4.537,.023,2.225,.459,1))
         B(0,8.746+s*2.081,1.096,10.488,.104,.226,brass)
         B(s*2.822,9.252,1.176,.217,8.591,.276,brass)
         disc(s*.713,9.196,1.834,1.259,1.418,red)
         ring(s*.711,9.193,1.881,1.248,1.409,.079,0,TAU,ruby)
       }
       stroke(-.138,9.292,1.952,.141,11.13,.115,.136,metal)
       G(0,0,2.017,0,()=>{
         B(.784,10.993,.074,1.273,.511,.116,0x648924,0,0,.686)
         stroke(.223,10.618,.143,1.294,11.381,.069,.032,0x9fbc4b)
       })
       B(0,8.21,1.962,9.711,1.491,.168,0x4d1720)
       picture(71,0,8.21,2.081,9.591,1.326,1)
       panel(90,0,18.389,1.392,10.312,7.096,2)
     })
   }
   function west(){
     // Hotel entrance, service bays, and the tall pink candy frontage.
     retail(18.373,5.232,4.411,65,6,metal)
     B(18.367,4.135,1.472,5.28,1.024,2.774,k.finish('granite'))
     picture(65,18.373,4.142,2.897,4.982,.676,1)
     R(16.344,grade(16.344),2.226,16.344,3.692,2.226,.196,metal,12)
     for(let j=0;j<8;j++)B(18.387,3.599,.702+j*.271,4.876,.042,.083,bulb)
     retail(23.436,4.667,4.265,69,24,blue)
     retail(32.747,13.648,4.815,74,19,0x67164a,4)
     B(32.716,5.641,1.501,13.197,2.091,2.126,0x1d1b25)
     picture(74,32.732,5.627,2.619,11.849,1.523,1)
     B(38.366,8.196,1.116,.51,7.293,1.798,0xd5447d)
     for(let s of S)G(38.366+s*.295,0,1.213,s*PI*.5,()=>picture(74,0,8.791,.078,7.185,1.448,1,-PI*.5))
     if(near)for(let j=-6;j<=6;j++){
       const x=32.428+j*.941
       disc(x,6.857,2.638,.134,.139,j%2?bulb:pearl)
       B(x,4.533,1.697,.065,.117,1.604,pearl)
     }
     panel(91,29.825,17.652,1.862,18.713,10.571,2)
     panel(96,29.811,27.129,1.832,18.634,6.537,2)
     B(29.832,23.482,.994,19.006,.397,1.994,steel)
     for(let i=0;i<3;i++)B(18.762+i*9.878,19.77,.925,.337,25.969,.641,cladding)
     for(let j=0;j<5;j++)B(32.67,8.435+j*.389,1.568,12.683,.074,.117,steel)
   }
   function crown(){
     panel(95,-29.161,24.155,1.568,9.95,8.499,2)
     B(-29.166,24.208,.822,10.338,9.042,.847,metal)
     panel(93,-12.675,26.413,1.755,21.974,6.487,2)
     B(-12.672,26.43,.882,22.416,6.973,1.175,iron)
     for(let x of [-23.22,-1.559]){
       R(x,22.812,1.591,x,29.877,.463,.058,chrome,6)
       R(x,22.826,1.514,x,19.787,.643,.071,steel,6)
     }
     B(7.191,26.138,1.283,15.363,4.833,.696,cladding)
     picture(65,7.193,26.138,1.661,14.346,2.391,1)
     for(let y of [13.866,23.035,30.058]){
       B(-.949,y,1.098,23.141,.151,2.029,silver)
       if(near)for(let j=0;j<12;j++)R(-11.747+j*1.923,y,2.013,-11.747+j*1.923,y-1.005,.612,.033,steel,5)
     }
   }
   window.Theatre42.compose(k,lod,podium,rotunda,sculpture,spells,games,diner,west,crown)
 }
 function subwayPlate(k){
   if(k.shared.eighthPlate)return k.shared.eighthPlate
   const map=k.tex(512,128,c=>{
     c.fillStyle='#0d1417';c.fillRect(0,0,512,128)
     c.fillStyle='#f9f9f6';c.fillRect(5,7,502,3)
     c.textBaseline='middle';c.textAlign='left';c.font='bold 45px Arial'
     c.fillText('Subway',13,37)
     c.font='bold 21px Arial';c.fillText('42 St – Port Authority Bus Terminal',191,39,305)
     const routes='ACE1237NQRWS'
     for(let i=0;i<routes.length;i++){
       const x=29+i*41.214,y=94
       c.fillStyle=i>6&&i<11?'#f3e8bf':'#25525b';c.fillRect(x-17,y-17,34,34)
       c.fillStyle=i>6&&i<11?'#171713':'#ffffff';c.textAlign='center'
       c.font='bold 23px Arial';c.fillText(routes[i],x,y+.8)
     }
   })
   map.name='42 St | Eighth Avenue routes';map.anisotropy=4
   const m=k.shared.eighthPlate=new k.T.MeshBasicMaterial({map,toneMapped:false})
   m.name='42 St | subway fascia';m.userData.noShadow=true
   return m
 }
 // Eleven Times Square. Follow the long street edge, wrap the clipped
 // corner with a real quarter-ellipse, and turn south onto Eighth.
 function eleven(k,f,lod){
   const {B,R,G,near,glazing,bulb,pearl,picture,panel,grade,retail,pane,door,stroke,letters}=westernKit(k,f,lod)
   const w=f.w-.061,south=sin(f.ry)<-.751,H=f.h-.111,datum=14.069203-f.base,
     dark=0x25333b,mullion=0x43535b,stone=k.finish('granite'),paper=lit(k,0xe7edea)
   function ribbon(){
     B(0,H*.5,.066,w,H+.062,.219,dark)
     k.plane(0,(H+5.238)*.5,.223,w-.024,H-5.241,glazing)
     const n=round(w/1.666)
     for(let j=0;j<=n;j++){
       const x=w*(j/n-.5)
       B(x,H*.5+2.529,.268,.055,H-5.334,.109,mullion)
     }
     for(let i=0;i<14;i++){
       const y=5.697+i*1.725+datum
       B(0,y,.523,w+.032,.159,.609,dark)
       B(0,y+.038,.843,w+.037,.137,.096,silver)
       B(0,y-.083,.829,w+.026,.064,.077,mullion)
     }
     B(0,28.406+datum,.396,w+.035,.189,.645,metal)
   }
   function elbow(){
     const n=near?15:9,Z=-4.456,X=10.631,rx=6.108,rz=4.456
     function point(a,d){return [X+(rx+d)*sin(a),Z+(rz+d)*cos(a)]}
     function span(i,d,height,h,depth,mat){
       const [x,z]=point(i*PI*.5/n,d),[x1,z1]=point((i+1)*PI*.5/n,d)
       const angle=atan2(z-z1,x1-x)
       B((x+x1)*.5,height,(z+z1)*.5,hypot(x-x1,z-z1)+.026,h,depth,mat,angle)
     }
     for(let i=0;i<n;i++){
       const a=PI*.5*i/n,[x,z]=point(a,.341)
       span(i,.187,14.049,28.713,.053,glazing)
       B(x,14.049,z,.056,28.715,.091,mullion,a)
       for(let j=0;j<14;j++){
         const y=5.697+j*1.725
         span(i,.524,y,.163,.611,dark)
         span(i,.867,y+.041,.142,.099,silver)
       }
       span(i,.238,28.419,.193,.813,metal)
       span(i,.374,.125,.387,.216,metal)
       span(i,.417,3.704,.103,.173,black)
     }
     // Upper tenant marker turns diagonally into the crossing.
     G(13.456,32.036,-2.33,.769,()=>{
       B(0,0,.063,9.899,7.816,.636,black)
       picture(78,1.014,0,.428,6.036,1.069,1)
       for(let i=0;i<4;i++)B(-3.169+i%2*.818,.407-floor(i/2)*.813,.441,.747,.757,.119,[0xed4924,0x72a523,0x009dde,0xffbb12][i])
       for(let s of S){
         B(s*3.893,-3.918,-.621,.285,3.819,.843,metal)
         R(s*4.261,-3.486,-.384,s*4.261,2.611,-1.896,.107,metal,6)
       }
       B(0,-3.986,.035,10.311,.247,1.937,silver)
     })
   }
   function street(){
     B(0,2.601,.223,w,5.913,.274,dark)
     // Enclosed stair head, a street-level model only. The metal rails
     // and sign sit in front of the CitySurvey ground-floor envelope.
     G(-3.693,0,0,0,()=>{
       B(0,2.286,.463,9.969,5.259,.379,black)
       B(0,4.759,1.101,10.873,1.538,1.883,metal)
       B(0,4.746,2.081,10.637,1.468,.121,black)
       k.plane(0,4.736,2.178,8.628,1.328,subwayPlate(k))
       for(let s of S){
         B(5.328*s,2.427,1.02,.817,5.676,1.877,stone)
         B(5.216*s,1.804,2.011,.606,3.758,.201,mullion)
         B(4.127*s,1.945,.641,1.142,4.069,.239,0x55473c)
       }
       for(let j=0;j<7;j++){
         const x=(j-3)*1.042
         door(x,.684,1.031,3.348,metal,true)
         if(near)B(x,3.688,.731,.983,.216,.087,mullion)
       }
       for(let i=0;i<4;i++)B(0,3.926,.874+i*.289,8.611,.052,.048,pearl)
     })
     G(6.694,0,0,0,()=>{
       B(0,2.022,.651,7.657,4.907,.682,iron)
       for(let j=0;j<6;j++){
         const x=(j-2.5)*1.227,y=grade(6.694+x)
         G(x,y,.779,0,()=>door(0,.243,1.215,3.622,metal,true))
       }
       picture(79,0,4.428,1.126,6.619,.615)
     })
     panel(38,-1.643,8.824,1.838,18.271,6.226,2)
     B(-1.62,5.548,1.178,18.426,.271,1.976,black)
     if(near)for(let j=-4;j<=4;j++)R(j*1.966-1.623,12.062,1.771,j*1.966-1.623,13.143,.49,.046,mullion,5)
   }
   function strips(){
     retail(0,w-.056,5.461,79,6,mullion,4)
     panel(37,0,8.811+datum,1.274,w-.417,6.226,2)
   }
   function foyer(){
     const room={x:.48,w:w-.536,h:6.886,j:17,seed:11428,entrySide:0}
     B(0,H*.5-.347,.087,w,H+.975,.309,dark)
     k.plane(0,17.616,.289,w-.069,21.61,glazing)
     for(let i=-5;i<=5;i++){
       const x=i*1.776,lo=grade(x,.447),Y=lo+.137
       pane(x,(6.794+Y)*.5,.378,1.723,6.794-Y,room)
       k.section(x,lo+.023,.394,1.783,.253,.163,mullion,23)
       // Locate the full-height stiles on the seam, not in the glass.
       B(x+.888,13.317,.617,.095,27.674,.332,mullion)
       if(near&&i>=2)k.plane(x,lo+1.014,.432,1.675,.029,ivory)
     }
     for(let y of [3.893,7.181,11.579,15.979,20.016,23.912,28.107]){
       B(0,y,.859,w-.163,.123,.209,mullion)
       if(y>12)B(0,y-.283,.429,w-.263,.413,.446,metal)
     }
     for(let j=-2.5;j<=2.51;j++){
       const x=j*1.158,y=grade(x,1.049)
       G(x,y,0,0,()=>door(0,.878,1.153,3.733-y,metal,true))
     }
     B(0,3.953,1.41,8.03,.466,2.837,metal)
     for(let i=0;i<5;i++)B(0,3.685,.938+i*.411,7.606,.038,.073,pearl)
     B(-9.564,8.616,.689,3.197,18.497,.971,silver)
     B(-9.587,8.648,1.166,3.069,18.173,.208,paper)
     picture(57,-9.541,12.437,1.322,8.618,2.147,1,-PI*.5)
     picture(78,-9.628,6.537,1.32,2.793,.469)
     if(near)for(let j=0;j<31;j++)B(-9.531,1.073+j*.515,1.292,3.042,.017,.024,silver)
     picture(58,6.446,4.403,.979,4.844,.672)
   }
   if(!south&&w>17)window.Theatre42.compose(k,lod,ribbon,elbow,street)
   else if(south&&w<13)window.Theatre42.compose(k,lod,ribbon,strips)
   else if(south)foyer()
   else{
     retail(0,w,4.557,79,17,metal,4)
     B(0,16.362,.284,w,23.933,.268,mullion)
     k.plane(0,16.459,.476,w-.592,23.336,glazing)
     for(let j=-2;j<=2;j++)B(j*1.947,16.36,.558,.108,23.901,.191,metal)
     for(let j=0;j<7;j++)B(0,5.133+j*3.641,.573,w-.172,.193,.213,silver)
   }
 }
 const houses={1024946:street661,1087142:ewalk,1024669:empire,1024665:hilton,1080837:hilton,1087978:eleven}
 function front(k,f,near){
   const draw=houses[f.id]
   if(!draw||f.room||f.upperOnly)return false
   if(draw===street661&&(f.z< -3800||f.ry<-.235||f.ry>1.968))return false
   if(draw===ewalk&&(f.z< -3801||f.ry>1||f.ry< -1.8))return false
   if(draw===empire&&(f.z> -3740||f.ry> -2.816))return false
   if(draw===eleven){
     if(f.z> -3718||f.x> -1190)return false
     if(f.ry< -2&&f.ry> -2.785)return true
   }
   if(draw===hilton){
     if(f.z> -3740||f.ry> -2.816)return false
     if(near)window.CityOffices(k,{...f,ground:f.ground+(f.h-f.ground)*8/(f.floors-1),floors:f.floors-8})
     if(f.id==='1080837')return true
   }
   k.group(f.x,0,f.z,f.ry,()=>draw(k,f,near?0:1))
   return true
 }
 // Front piers meet the sidewalk above the city footprint. Keep the
 // pavement beneath overhanging signs open, including the narrow passage
 // between the hotel column and the doors. Local axes are measured once.
 function access(k,b,site){
   const faces=[],old=site.block
   function face(id,edge,sill,pieces=[],arc=false){
     if(!b.members[id])return
     const p=k.cityRows.get(id)[10],i=edge*2,j=(i+2)%p.length
     const dx=p[j]-p[i],dz=p[j+1]-p[i+1],n=hypot(dx,dz)
     faces.push({x:(p[i]+p[j])*.005-b.x,z:(p[i+1]+p[j+1])*.005-b.z,
       c:dx/n,s:-dz/n,half:n*.005,sill,pieces,arc})
   }
   face('1024946',1,.535)
   face('1024946',2,.535)
   // The Eighth Avenue row has CitySurvey portal tests of its own.
   // Keep its existing block callback and register both edges as walls.
   if(faces.length){
     site.walls=faces.map(f=>[[-f.half,0],[f.half,0],[f.half,f.sill],[-f.half,f.sill]].map(([u,v])=>
       [f.x+u*f.c+v*f.s,f.z-u*f.s+v*f.c]))
     faces.length=0
   }
   face('1087142',0,.559)
   face('1087142',1,.554,[[47.739,.66,1.726,.814],[59.623,.66,1.697,.826]])
   face('1024669',3,.535,[[0,5.911,.926],[9.397,1.226,.917],[-9.397,1.226,.919]])
   face('1024665',7,.542,[
     [-39.731,.447,1.414],[-31.834,.439,1.417],[-43.016,2.638,.746],
     [16.344,.205,2.427,2.024],[38.366,.259,2.003,.213]
   ])
   face('1080837',0,.545)
   face('1087978',1,.392,[
     [-3.693,4.639,.787],[-9.021,.419,2.073],[1.635,.413,2.079],[6.694,3.856,1.097]
   ],true)
   face('1087978',3,.538)
   face('1087978',5,.473,[[-9.563,1.592,1.273],[0,3.493,.989]])
   face('1087978',19,.537)
   if(!faces.length)return
   site.block=(x,z,y)=>{
     if(old?.(x,z,y))return true
     for(const f of faces){
       const X=x-f.x,Z=z-f.z
       if(abs(X)>f.half+6.819||abs(Z)>f.half+6.819)continue
       const v=X*f.s+Z*f.c
       if(v>2.436||v<(f.arc?-4.456:0))continue
       const u=X*f.c-Z*f.s
       if(f.arc&&u>10.605&&v<.402&&((u-10.631)/6.353)**2+((v+4.456)/4.703)**2<1)return true
       if(v<0)continue
       if(abs(u)<f.half&&v<f.sill)return true
       for(const [cx,r,end,start=0] of f.pieces)if(abs(u-cx)<r&&v>start&&v<end)return true
     }
     return false
   }
 }
 window.West42={houses,prepare,cell,front,access}
})()
