'use strict'
// A self-contained overlay in car-local metres. The world has already been
// drawn when draw() runs. No screen copy, second canvas or lights in the city.
;(()=>{
window.CityLiftCabin=function(k){
 const T=k.T,renderer=k.renderer,{PI}=Math,S=[-1,1]
 const world=new T.Scene(),cam=new T.PerspectiveCamera(63.37,1,.025,16)
 const W=1.41,H=2.676,D=2.68,door=.762,head=2.128
 const u={frame:{value:new T.Vector4()},floors:{value:new T.Vector4()},ink:{value:null}}
 // Permanently rasterise the type and two original door engravings. The
 // numerical indicator reads its digits directly out of the top strip.
 // Site labels share a single texture with the existing car. Keep the
 // red digit and shaft engravings, use green and blue for the other
 // buildings. No per-frame canvas updates or extra draw calls.
 const settings=[
   ['whitney','W H I T N E Y   M U S E U M   O F   A M E R I C A N   A R T',{1:'LOBBY',3:'HESS',5:'BLUHM',6:'TERRACE',7:'WILSON',8:'STUDIO'}],
   ['amnh','A M E R I C A N   M U S E U M   O F   N A T U R A L   H I S T O R Y',{0:'LOWER',1:'OCEAN LIFE',2:'ROTUNDA',4:'FOSSILS'}],
   ['oneworld','O N E   W O R L D   T R A D E   C E N T E R',{1:'EXIT',100:'DECK'}],
   ['hudson','3 0   H U D S O N   Y A R D S',{4:'SHOPS',100:'EDGE'}],
   ['seaport','P I E R   1 7     /     S E A P O R T',{1:'LOBBY',5:'ROOF'}],
   ['radioCityMusicHall','R A D I O   C I T Y    /    M U S I C   H A L L',{1:'LOBBY',9:'PARK'}],
   ['ellis','E L L I S   I S L A N D    /    N E W   Y O R K   H A R B O R',{1:'BAGGAGE',2:'REGISTRY',3:'BALCONY'}],
   ['guggenheim','S O L O M O N   R .   G U G G E N H E I M   M U S E U M',{1:'ROTUNDA',2:'THANNHAUSER',3:'LEVEL 3',4:'LEVEL 4',5:'LEVEL 5',6:'UPPER'}],
   ['moma','T H E   M U S E U M   O F   M O D E R N   A R T',{0:'STORE',1:'GARDEN',2:'ATRIUM',3:'DESIGN',4:'STUDIO',5:'LILIES',6:'CAFÉ'}],
   ['liberty','S T A T U E   O F   L I B E R T Y',{1:'PEDESTAL',6:'6P DECK'}],
   ['chelseaWest1','P I E R   5 7    /    H U D S O N   R I V E R   P A R K',{1:'LOBBY',5:'ROOF',6:'TERRACE'}],
   ['plaza','F I F T H   A V E N U E    /    T H E   G L A S S   C U B E',{0:'STORE',1:'CUBE'}],
   ['opera','M E T R O P O L I T A N   O P E R A   H O U S E',{1:'ORCHESTRA',2:'PARTERRE',3:'GRAND TIER',4:'DRESS CIRCLE',5:'BALCONY',6:'FAMILY CIRCLE'}],
   ['unAssembly','U N I T E D   N A T I O N S   /   G E N E R A L   A S S E M B L Y',{1:'VISITORS',2:'HALL',3:'GALLERY',4:'UPPER'}],
   ['summit','S U M M I T    O N E    V A N D E R B I L T',{'-1':'ENTRY',91:'AIR',92:'GALLERY',93:'TERRACE'}],
   ['chelseaGolf','C H E L S E A   P I E R S   /   G O L F   C L U B',{1:'PIER 59',2:'TIER TWO',3:'TIER THREE',4:'TIER FOUR'}],
   ['bergdorf','B E R G D O R F   G O O D M A N',{0:'BEAUTY',1:'BAGS & JEWELRY',2:'SHOES',3:'DESIGNERS',4:'EVENING',5:'5F',6:'MODERN',7:'HOME & BG'}],
   ['victoria','V I C T O R I A    T H E A T E R',{1:'GALLERY',2:'GRAND STAIR',3:'APOLLO STAGES'}],
   ['brookfield','B R O O K F I E L D   P L A C E',{1:'WEST STREET',2:'SOUTH BRIDGE'}],
   ['bowtie','1 5 2 8    B R O A D W A Y    /    M c D O N A L D ’ S',{1:'ORDERING',2:'DINING',3:'MEZZANINE'}],
   ['cloisters','T H E   M E T   C L O I S T E R S',{1:'GARDENS',2:'GALLERIES'}],
   ['times','O N E    T I M E S    S Q U A R E',{1:'LOBBY',18:'BALL HISTORY',19:'SKYWALK',26:'ROOFTOP'}],
   ['libraryWay','L I B R A R Y    H O T E L',{1:'RECEPTION',2:'READING ROOM',14:'BOOKMARKS'}],
   ['stRegis','T H E   S T.   R E G I S',{1:'KING COLE',2:'VERSAILLES',8:'SUITE',20:'ROOF BALLROOM'}],
   ['studio','S T U D I O   M U S E U M   I N   H A R L E M',{1:'STOOP + CAFÉ',2:'LOBBY + STORE',3:'GALLERIES',4:'EDUCATION',5:'READING ROOM',6:'LOFTS',7:'TERRACE'}],
   ['fifthUniversity','U N I V E R S I T Y   C L U B',{1:'MAIN HALL',4:'LIBRARY'}],
   ['fifthPeninsula','T H E   P E N I N S U L A',{1:'STREET',2:'RECEPTION',3:'MEETINGS',22:'POOL',23:'PEN TOP'}],
   ['edition','T H E   N E W   Y O R K   E D I T I O N',{1:'LOBBY · 24TH ST',2:'THE CLOCKTOWER',23:'FLATIRON SUITE'}],
   ['paramount','H A R D   R O C K   C A F E',{'-1':'CAFE + LIVE ROOM',1:'ROCK SHOP',2:'MARQUEE'}],
   ['intrepid','I N T R E P I D   M U S E U M',{1:'PIER 86',2:'HANGAR DECK',3:'FLIGHT DECK'}],
   ['hayden','H A Y D E N   P L A N E T A R I U M',{0:'UNIVERSE',1:'ROSE CENTER',2:'BIG BANG',3:'SPACE THEATER'}],
   ['tammany','T A M M A N Y   H A L L',{1:'LOBBY',5:'GALLERY',6:'DOME'}],
   ['madisonLife','N E W   Y O R K   L I F E',{1:'LOBBY',25:'BOARDROOM'}],
   ['hudsonLiner','H U D S O N   M E R I D I A N',{6:'RECEPTION',7:'PROMENADE',12:'POOL DECK',13:'OBSERVATION'}],
   ['pier88','P I E R   8 8',{1:'ARRIVALS',2:'DEPARTURES',3:'ROOF PARKING'}],
   ['pierre','T H E   P I E R R E',{1:'LOBBY',2:'ARRIVAL GALLERY'}],
   ['sherry','T H E   S H E R R Y - N E T H E R L A N D',{1:'LOBBY',18:'PARK TERRACE'}],
   ['threeTimes','3    T I M E S    S Q U A R E',{1:'7TH AVENUE',16:'CLUB LOUNGE'}],
   ['touro','T O U R O    U N I V E R S I T Y',{1:'WEST 43 ST',2:'TRANSFER'}],
   ['knickerbocker','K N I C K E R B O C K E R',{1:'HOTEL LOBBY',4:'STEAK IV',11:'CORNER SUITE',17:'ST. CLOUD'}],
   ['astor','M I N S K O F F    T H E A T R E',{1:'ARCADE',3:'GRAND FOYER',4:'ORCHESTRA',5:'MEZZANINE'}],
   ['fortWashington','1 9 0    S T     /     F O R T   W A S H I N G T O N',{1:'BENNETT',2:'FT WASH'}],
   ['apollo','A P O L L O    T H E A T E R',{1:'ORCHESTRA',2:'MEZZANINE',3:'SOUNDSTAGE',4:'BALCONY'}]
 ]
 // Only the called car needs a sheet. Keep each letter panel at its
 // original resolution and swap cached sheets without shader changes.
 const pages=[],bank=new Map(),pageSize=12
 for(const [i,[name,,list]]of settings.entries()){
   bank.set(name,{slot:i%pageSize+2,page:Math.floor(i/pageSize),stops:Object.keys(list).map(Number)})
 }
 function siteInlays(g,page){
   const pageSettings=settings.slice(page*pageSize,(page+1)*pageSize)
   g.save()
   g.globalCompositeOperation='multiply';g.fillStyle='#ff0000';g.fillRect(0,0,1024,1024)
   g.globalCompositeOperation='lighter'
   function plate(c,x,y,w,h,s,size,weight=700,face='Arial'){
     c.save();c.translate(x,y)
     c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+size+'px '+face
     c.fillText(s,w/2,h/2+1,w-9)
     c.restore()
   }
   function engraving(c,which){
     const {sin,cos,PI}=Math
     const segment=(w,...pts)=>{
       c.lineWidth=w;c.beginPath()
       for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
     }
     const ellipse=(x,y,r,w)=>{
       c.beginPath();c.arc(x,y,r,0,2*PI);c.lineWidth=w;c.stroke()
     }
     c.save();c.translate(256,320)
     c.lineJoin='round'
     c.lineWidth=1.9
     c.strokeRect(-229,-291,458,582)
     c.strokeRect(-222,-284,444,568)
     c.beginPath();c.rect(-220,-282,440,564);c.clip()
     if(which===14){
       // A skyline through a pair of mirrored portals and the tower's
       // stepped crown. Keep thin shared mullions aligned down both sides.
       for(let s of [-1,1]){
          for(let j=0;j<6;j++){
            const x=s*(211-j*17),y=228-j*23
            segment(2.3,x,y,x,-y,s*(85-j*3),-y)
            segment(1.7,x,y,s*(85-j*3),y)
          }
          for(const [x,z,r] of [[152,33,39],[169,-65,18],[121,-99,25],[190,-125,9],[150,127,23]]){
             const u=x*s
             ellipse(u,z,r,2.2)
             c.beginPath();c.arc(u,z,r*.776,3.663,4.753);c.lineWidth=3.7;c.stroke()
          }
       }
       segment(4,-71,197,-71,-58,-57,-61,-57,-105,-39,-111,-39,-144,-17,-151,-17,-185,12,-191,12,-153,39,-142,39,-118,55,-104,55,-46,73,-39,73,196,-71,197)
       segment(3,4,-187,4,-249)
       for(let j=0;j<18;j++){
         const h=184-18*j,w=h> -36?66:h> -103?49:28
         segment(1.3,-w,h,w,h-2)
       }
       for(let x=-60;x<=60;x+=10)segment(1.5,x,190,x,-174+Math.abs(x)*2.37)
       plate(c,-199,202,398,55,'S U M M I T     /     V A N D E R B I L T',21)
     }else if(which===13){
       // Side elevations of the Assembly podium and the vertical slab,
       // with an arc of flags across the garden at First Avenue.
       segment(4,18,134,18,-196,154,-229,181,-214,181,141)
       for(let j=0;j<36;j++)segment(1,21,118-8.8*j,153,118-9.67*j)
       for(let x=30;x<155;x+=8)segment(1.1,x,124,x,-194-(x-18)*.24)
       segment(3.6,154,-228,154,128)
       c.fillStyle='#000';c.beginPath();c.moveTo(-200,168);c.lineTo(-173,-29);c.quadraticCurveTo(-89,-59,58,-31);c.lineTo(94,149);c.fill()
       c.fillStyle=c.strokeStyle
       c.beginPath();c.moveTo(-185,145);c.lineTo(-175,-29);c.quadraticCurveTo(-71,-63,65,-27);c.lineTo(92,149);c.lineTo(-185,145);c.lineWidth=4;c.stroke()
       c.beginPath();c.moveTo(-133,-41);c.quadraticCurveTo(-84,-95,-9,-42);c.stroke()
       for(let j=0;j<21;j++)segment(2.4,-154+10*j,115,-151+10*j,26)
       segment(4,-173,13,60,13)
       for(let j=0;j<13;j++){
         const x=j*32-196,t=139-47*Math.cos(PI*j/12)
         segment(2,x,189,x,t)
         segment(2,x,t,x+13,t+3,x+25,t+1,x+25,t+18,x+12,t+21,x,t+18)
       }
       segment(3,-204,190,205,190)
       plate(c,-203,201,406,49,'U N I T E D   N A T I O N S',25)
     }else if(which===12){
       // The five arched bays behind the colonnade and the starburst
       // chandeliers at the Metropolitan Opera House.
       for(const h of [157,164,171,188])segment(3,-208,h,208,h)
       for(let j=-2;j<=2;j++){
         const x=j*81
         for(const r of [35,38]){
           c.beginPath();c.moveTo(x-r,154);c.lineTo(x-r,-36)
           c.arc(x,-36,r,PI,2*PI);c.lineTo(x+r,154);c.stroke()
         }
         for(let i=-2;i<=2;i++)segment(1.7,x+i*12,-44,x+i*12,153)
         for(let y=-4;y<154;y+=32)segment(2,x-31,y,x+31,y)
       }
       for(const [x,y,r] of [[0,-183,81],[-145,-156,48],[145,-156,48]]){
         ellipse(x,y,5,3)
         for(let j=0;j<22;j++){
           const a=2*PI*j/22,span=r*(j%2?.682:1)
           const u=x+span*sin(a),v=y+span*cos(a)
           segment(2,x,y,u,v);ellipse(u,v,2.4,2.2)
         }
       }
       plate(c,-201,198,402,65,'M E T R O P O L I T A N   O P E R A',23,700,'Georgia')
     }else if(which===11){
       // Glass joints and the spiral stair as viewed from the plaza.
       for(const s of [-1,1]){
         for(let i=0;i<=4;i++){
           const x=i*49*s
           segment(2.6,x,232-i*23,x,-92-i*23,x-s*196,-184+(4-i)*23)
         }
         for(let i=0;i<4;i++)segment(2.8,0,-92+i*108,196*s,-184+i*108)
         for(let i=0;i<4;i++)segment(1.7,0,-276+i*108,196*s,-184+i*108)
       }
       for(let i=0;i<36;i++){
         const a=i*.19,x=122*sin(a),y=-114+7*i+43*cos(a)
         segment(2.1,x,y,x*.57,y-17*cos(a),x*.57,y-32-17*cos(a))
       }
       plate(c,-201,220,402,49,'F I F T H   A V E N U E',25)
     }else if(which===0){
       // Manhattan as seen above the Hudson, using successive inlaid
       // layers of river, street grid and gallery terraces.
       for(let j=0;j<23;j++){
         const y=162+7*j
         segment(2,-235,y,-148,y-21,-70,y-9,57,y-38,155,y-18,241,y-33)
       }
       for(let i=0;i<4;i++)for(let j=0;j<14;j++){
         const d=j*5,x=-106-22*i,y=-108+54*i+d
         segment(1.7,x,y,x+140,y-32,149+13*i,y-12)
       }
       for(let j=0;j<8;j++)segment(1.6,-179,104+5*j,-32,78+5*j,192,116+5*j)
       for(let i=0;i<4;i++)segment(2.1,-161+10*i,104-1.7*i,-161+10*i,38,-106+10*i,38,-106+10*i,-147,42,-175,104,-159,104,-97)
       for(let i=0;i<7;i++)segment(1.5,51+13*i,-87,50+13*i,-220+(i%3)*12)
       ellipse(-114,-198,36,3)
     }else if(which===1){
       // A chambered shell engraved in section, with radial growth lines.
       for(const r of [171,178,189])ellipse(0,-12,r,r===178?3.4:1.8)
       const point=(t,n=0)=>{
         const r=141*Math.exp((t-6*PI)*.164)
         return [r*cos(t+n)-7,r*sin(t+n)-8]
       }
       c.lineWidth=3.1;c.beginPath()
       for(let j=0;j<=470;j++)c.lineTo(...point(j*6*PI/470))
       c.stroke()
       for(let j=0;j<62;j++){
         const t=6*PI-j*.219
         const a=point(t),b=point(t-2*PI,.072),u=point(t-1.95,.49)
         c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...u,...b);c.lineWidth=1.65;c.stroke()
       }
       for(let i=0;i<60;i++){
         const a=i*PI/30;segment(1.2,190*cos(a),190*sin(a)-12,(i%5?195:206)*cos(a),(i%5?195:206)*sin(a)-12)
       }
       plate(c,-175,-271,350,63,'N A T U R A L   H I S T O R Y',22,600,'Georgia')
       plate(c,-172,195,344,61,'•    N E W   Y O R K    •',21,500,'Georgia')
     }else if(which===2){
       for(let j=0;j<61;j++){
         const a=(j+15)*PI/90
         segment(1.55,79*cos(a),-36-79*sin(a),419*cos(a),-36-419*sin(a))
       }
       segment(4,0,-266,0,-166,-39,-158,-70,181,70,181,39,-158,0,-166)
       for(const s of S){
          segment(3,-39*s,-158,70*s,181)
          for(let i=0;i<7;i++)segment(1.65,s*(7+4.3*i),-158,s*(8+9.16*i),181)
          for(let i=0;i<10;i++)segment(1.6,s*(88+i*9),177,s*(88+i*9),24-46*sin(i*.51))
       }
       for(let i=0;i<16;i++)segment(1.7,-184,207+5*i,184,207+5*i)
     }else if(which===3){
       for(let i=0;i<30;i++){
         const x=-96+i*6.3,y=-216+4.5*i
         segment(i%5?1.4:3.4,x,304,x,y,x+32,y-12)
       }
       segment(5,-182,-89,147,-128,210,-74,75,32,-182,-89)
       for(let i=1;i<25;i++){
         const t=i/25
         segment(1.61,147-329*t,-128+39*t,210-135*t,-74+106*t)
       }
       for(let j=0;j<7;j++)segment(2,-190,132+j*20,190,55+j*20)
     }else if(which===9){
       // Crown, rays and facial relief over copper waves.
       for(let j=0;j<7;j++){
         const t=(j-3)*.414,x=sin(t),y=-cos(t)
         segment(3,x*91+y*15,y*91+49,x*218,y*218+49,x*91-y*15,y*91+49)
       }
       for(const r of [89,94,99]){
         c.beginPath();c.arc(0,49,r,PI,2*PI);c.stroke()
       }
       for(let j=-12;j<=12;j++){
         const a=j*.117
         segment(4,67*sin(a),49-67*cos(a),83*sin(a),49-83*cos(a))
       }
       segment(3.5,-98,48,-72,53,-54,115,-18,149,11,152,51,120,76,54,97,48)
       segment(2,-53,48,-13,54,-12,59,-37,62,-47,58)
       segment(2,53,48,13,54,12,59,37,62,47,58)
       segment(2,9,57,14,94,6,94,-5,95,-11,90)
       segment(2,-21,112,-5,108,23,111,1,116,-21,112)
       for(let j=0;j<5;j++){
         const line=[]
         for(let u=-207;u<=208;u+=5)line.push(u,171+7*j+4*sin(u*.06-j*.32))
         segment(1.5,...line)
       }
       plate(c,-178,205,356,59,'L I B E R T Y    I S L A N D',23,650,'Arial')
     }else if(which===8){
       // Cropped geometric composition in the spirit of the courtyard grid.
       const rect=(x,y,w,h,l=4)=>{c.lineWidth=l;c.strokeRect(x,y,w,h)}
       for(let j=0;j<7;j++)rect(-197,-229+j*6,384,67,1.8)
       rect(-170,-86,196,155)
       for(let x=44;x<196;x+=8)segment(x%24===0?3:1.6,x,-86,x,72)
       ellipse(-132,31,69,3);ellipse(-132,31,54,2)
       for(let j=0;j<8;j++)segment(2,-208,104+j*9,198,72+j*9)
       plate(c,-174,168,348,96,'MoMA',72,800,'Arial')
     }else if(which===7){
       // Terraced ribbons and an etched oculus, both in section.
       for(let i=0;i<5;i++){
         const y=93-37*i,w=114+i*17
         for(let j=0;j<=4;j++)segment(j===0?3.5:1.43,-w,y+7*j,w,y-14+7*j)
         for(const s of S)segment(2,w*s,y-14*(s>0),s*(w-10),y+29-14*(s>0))
       }
       c.save();c.scale(1,.528);c.translate(0,-326)
       for(let i=1;i<=6;i++)ellipse(0,0,i*27,i===6?5:2.5)
       for(let j=0;j<12;j++){const t=j*PI/6;segment(3,27*cos(t),27*sin(t),162*cos(t),162*sin(t))}
       c.restore()
       for(let i=0;i<6;i++)segment(2,-185,139+i*6,185,139+i*6)
       plate(c,-198,187,396,62,'G U G G E N H E I M',27,650,'Arial')
     }else if(which===5){
       // A rising fan of concentric stage arches and a staggered skyline.
       for(let j=0;j<17;j++){
         const r=54+j*9.4
         c.beginPath();c.moveTo(-r,143);c.arc(0,6,r,PI,2*PI)
         c.lineTo(r,143);c.lineWidth=j%4?1.54:3.32;c.stroke()
       }
       for(let j=0;j<26;j++){
         const a=(j+.5)*PI/26
         segment(1.7,216*cos(a),6-216*sin(a),436*cos(a),6-436*sin(a))
       }
       for(const s of S)for(let j=0;j<3;j++){
         const x=s*(9+j*16.2),y=4+j*19
         segment(3,x,137,x,y,x+11*s,y,x+11*s,137)
         for(let l=0;l<7;l++)segment(2,x,y+7*l,x+11*s,y+7*l)
       }
       for(let j=0;j<7;j++)segment(j===6?4:1.64,-203,141+j*6,203,141+j*6)
       plate(c,-194,179,388,46,'R A D I O    C I T Y',31,800)
       plate(c,-198,218,396,42,'M  U  S  I  C     H  A  L  L',22)
     }else if(which===6){
       // Ellis Island. Pair the copper domes with rippled reflections
       // of the central arch and turrets in the harbor.
       for(const s of S){
         const x=s*152
         for(let j=0;j<6;j++)segment(1.86,x-31,-81+6*j,x+31,-81+6*j)
         for(const u of S){
           segment(3,x+u*30,93,x+u*30,-124,x+u*41,-133,x+u*36,-133,x+u*36,-149)
           segment(2,x+u*14,90,x+u*14,-114)
           c.beginPath();c.moveTo(x+u*36,-149)
           c.bezierCurveTo(x+u*33,-178,x+u*13,-168,x+u*7,-199)
           c.lineTo(x,-209);c.lineWidth=3;c.stroke()
         }
         ellipse(x,-223,5,3)
         segment(2,x,-217,x,-153)
       }
       for(const v of [-72,0,72]){
         for(let j=0;j<4;j++){
           const r=19+4*j
           c.beginPath();c.moveTo(v-r,94);c.arc(v,-4,r,PI,2*PI);c.lineTo(v+r,94);c.lineWidth=2;c.stroke()
         }
         for(let j=-2;j<=2;j++)segment(1.8,v+j*7,93,v+j*7,-3)
       }
       for(let j=0;j<4;j++)segment(2,-119,-49-j*7,119,-49-j*7)
       segment(4,-117,-76,-67,-129,67,-129,117,-76)
       for(let j=0;j<20;j++)segment(1.7,-194+2*(j%3),96+j*5,194-2*(j%4),96+j*5)
       plate(c,-202,198,404,69,'E L L I S    I S L A N D',28,650,'Georgia')
     }else{
       for(let i=0;i<23;i++){
         const line=[]
         for(let j=-230;j<230;j+=3)line.push(j,116+i*8+sin(.051*j+.064*i)*4)
         segment(1.6,...line)
       }
       for(let i=-1;i<=1;i++){
         const x=i*111,h=i===0?-219:-171
         segment(4,x,h,x,74)
         for(let j=0;j<5;j++){
           const y=h+31+j*43,w=29+6*j
           segment(2.1,x-w,y,x+w,y);segment(1.8,x-w,y+29,x-14,y+36,x+w+6,y+27)
           for(const d of S)segment(2,x+d*w,y,x+d*(w+6),y+28)
         }
         segment(1.9,x,h,x+153,68)
       }
       segment(5,-183,58,-153,96,119,96,204,51,-183,58)
     }
     c.restore()
   }
   for(let channel=0;channel<2;channel++){
     const layer=document.createElement('canvas')
     layer.width=layer.height=1024
     const c=layer.getContext('2d'),color=channel?'#0000ff':'#00ff00'
     c.fillStyle=c.strokeStyle=color
     if(!channel){
       for(let [i,[,label,stops]] of pageSettings.entries()){
         plate(c,0,i*56,1024,30,label,27,650)
         for(let [j,[floor,title]] of Object.entries(stops).entries())
            plate(c,j*128,i*56+30,128,26,(+floor<0?'B'+(-floor):floor)+'   '+title,22)
       }
     }
     // The green plane of the atlas has room for twelve rows of lettering
     // plus three panels. Nine further engravings fit on the blue plane.
     for(let i=channel?3:0;i<Math.min(pageSettings.length,channel?12:3);i++){
       c.save();c.translate(i%3*341,channel?Math.floor((i-3)/3)*341:680)
       c.scale(341/512,341/640);engraving(c,page*pageSize+i);c.restore()
     }
     g.drawImage(layer,0,0)
   }
   g.restore()
 }
 function lettering(page=0){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=1024
   const g=canvas.getContext('2d')
   g.fillStyle='black';g.fillRect(0,0,1024,1024)
   g.fillStyle=g.strokeStyle='white';g.textAlign='center';g.textBaseline='middle'
   g.font='600 109px Arial'
   for(let j=0;j<10;j++)g.fillText(String(j),j*80+40,70,73)
   function path(f,...p){
     g.beginPath()
     for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
     if(f){g.closePath();g.fill()}else g.stroke()
   }
   for(let t=0;t<2;t++){
     g.save();g.translate(840+t*80,64);g.scale(1,t?-1:1)
     path(true,0,-37,35,-6,35,8,0,-22,-35,8,-35,-6)
     path(true,0,-8,35,23,35,37,0,7,-35,37,-35,23)
     g.restore()
   }
   const names=['E M P I R E   S T A T E   B U I L D I N G','R O C K E F E L L E R   C E N T E R','E M P I R E   S T A T E   •   1 0 2']
   g.font='bold 46px Arial'
   for(let j=0;j<3;j++)g.fillText(names[j],512,163+j*64,989)
   g.font='bold 42px Arial'
   const plates=['86   •   MAIN','102   •   TOP','67   •   DECK','LOBBY','69   •   DECK','70   •   TOP']
   for(let j=0;j<6;j++)g.fillText(plates[j],85+j*170,355,157)
   // Five small labels in the spare channel beside the arrow strip.
   g.save();g.font='600 19px Arial'
   for(let [j,label] of ['P I E R','5 7','ROOF','EXIT','R'].entries())g.fillText(label,993,11+j*24,55)
   g.restore()
   for(let rock=0;rock<2;rock++){
     g.save();g.translate(256+512*rock,384);g.beginPath();g.rect(-254,2,508,636);g.clip()
     g.translate(0,10)
     g.lineWidth=2;g.strokeStyle='#c3bab0'
     const sun=286
     for(let r of [79,84,129,136,165,175]){
       g.beginPath();g.arc(0,sun,r,PI,2*PI);g.stroke()
     }
     for(let j=-21;j<=21;j++){
       const a=j*PI/44,x=Math.sin(a),y=-Math.cos(a)
       const d=Math.min(260,239/Math.max(.025,Math.abs(x)))
       const stop=j%3===0?d:j%2?d-19:d-6
       g.lineWidth=j%3===0?2.6:1.27
       path(false,x*89,sun+y*89,x*stop,sun+y*stop)
     }
     for(let s of S){
       g.save();g.scale(s,1)
       g.fillStyle='#231b12';g.strokeStyle='white';g.lineWidth=2.5
       const skyline=rock?[0,118,49,119,49,136,66,136,66,252,80,252,80,335,110,335,110,411,145,411,145,501,0,528]:
         [0,28,4,68,11,74,11,119,19,127,19,148,37,148,37,207,49,207,49,338,63,338,63,379,84,379,84,417,107,417,107,451,145,451,145,506,0,528]
       path(true,...skyline);path(false,...skyline)
       g.fillStyle='#dbd3ae'
       for(let j=0;j<6;j++){
         const y=rock?(j<4?138:153):(j<1?106:j<2?126:j<4?166:217)
         g.fillRect(3+j*8,y,3,486-y)
       }
       g.fillRect(53,rock?155:353,3,rock?333:135)
       for(let j=0;j<3;j++)g.fillRect(69+7*j,(rock?272:390)+18*j,2,90)
       g.lineWidth=2
       for(let j=0;j<7;j++){
         const h=280+20*j
         path(false,250-j*5,h,151-j*5,h,84+j*5,353+j*18)
       }
       for(let j=0;j<8;j++){
         g.fillStyle=j%2?'#4f4534':'#997c52'
         path(true,248,486-j*9,238,469-j*9,83,520+j*7,83,525+j*7)
       }
       g.strokeStyle='#928461'
       for(let j=0;j<4;j++)path(false,250,500+j*8,25,579+j*8,25,588+j*8)
       g.restore()
     }
     g.restore()
   }
   siteInlays(g,page)
   const tex=new T.CanvasTexture(canvas)
   tex.anisotropy=4
   return tex
 }
 const vertexShader=`
   attribute vec3 inkColor;
   attribute vec3 panel;
   varying vec3 p,wood,n,paint;
   varying vec2 tex;
   varying float kind;
   uniform vec4 frame;
   void main(){
     p=position;
     wood=position;
     p.x+=panel.x*frame.y;
     if(abs(panel.z)>.5&&((panel.z>0.&&frame.z<1.5)||(panel.z<0.&&frame.z>1.5)))p=vec3(0.);
     n=normal; paint=inkColor; tex=uv; kind=panel.y;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }
 `
 const fragmentShader=`
   uniform sampler2D ink;
   uniform vec4 frame,floors;
   varying vec3 p,wood,n,paint;
   varying vec2 tex;
   varying float kind;
   float mark(vec2 pos){
     return texture2D(ink,vec2(pos.x,1024.-pos.y)/1024.).r;
   }
   float rnd(vec2 p0){
     vec3 h=fract(vec3(p0.xyx)*vec3(.1031,.1030,.0973));
     h+=dot(h,h.yzx+33.33);
     return fract((h.x+h.y)*h.z);
   }
   float noise(vec2 v){
     vec2 f=fract(v),i=floor(v);f=f*f*(3.-2.*f);
     return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);
   }
   float rim(float d,float w){
     return 1.-smoothstep(.0,w+fwidth(d),abs(d));
   }
   float symbol(float glyph,vec2 uv){
     return mark(vec2(40.+80.*glyph,64.)+vec2(78.,-126.)*(uv-.5));
   }
   float readout(){
     float digit=abs(floors.x);
     bool sub=floors.x<-.5;
     float count=digit>99.5?3.:digit>9.5||sub?2.:1.;
     float x=(tex.x-.5)*4.19+(count-1.17)*.5;
     float slot=floor(x);
     float arrow=floors.y>floors.z?11.:10.;
     float d=count-slot-1.;
     float q=d<.5?digit:d<1.5?floor(digit*.1):floor(digit*.01);
     float glyph=slot<0.?arrow:mod(q,10.);
     float offset=slot<0.?x+1.16:x-slot;
     float visible=(slot<count&&offset>=.03&&offset<=.97)?1.:0.;
     if(sub&&slot==0.){
       vec2 v=vec2(offset,tex.y);
       float bar=max(abs(v.x-.197)-.087,abs(v.y-.501)-.31);
       vec2 r=vec2(max(v.x-.533,0.)*1.94,abs(v.y-.50)*3.332-.527);
       float bowl=max(abs(length(r)-.399)-.139,.211-v.x);
       return visible*(1.-smoothstep(-.013,.013,min(bar,bowl)));
     }
     return visible*symbol(glyph,vec2(clamp(offset,.03,.97),tex.y));
   }
   // Glazed portions of the mast car. Project the moving steelwork onto
   // several planes at different depths to preserve parallax while looking.
   vec3 shaft(vec3 dir,bool side){
     vec2 v=side?vec2(p.z-1.34,p.y):p.xy;
     vec2 r=side?dir.zy/max(.04,abs(dir.x)):dir.xy/max(.04,abs(dir.z));
     float lift=(mix(floors.y,floors.z,frame.x)-86.)*3.81;
     vec3 color=vec3(.009,.016,.029);
     vec2 q=v+r*1.25;
     float bars=fract((q.x+.175)*2.71);
     float line=rim(bars-.5,.058);
     float tier=abs(fract((q.y+lift)*.158+.5)-.5);
     float glow=exp(-tier*5.3);
     color+=vec3(.056,.147,.247)*glow*(.27+.73*line);
     color+=vec3(.307,.586,.95)*rim(tier,.031)*smoothstep(.08,.18,bars);
     q=v+r*.554;
     float level=fract((q.y+lift)*.239);
     float grid=abs(fract(q.x*.628+.5)-.5);
     float brace=rim(grid-abs(level-.5),.077);
     float profile=1.-smoothstep(.105,.124,level);
     color=mix(color,vec3(.045,.058,.071)+.097*rim(level-.092,.018),max(profile,brace));
     q=v+r*.309;
     float guide=abs(fract(q.x*.815+.5)-.5);
     float rail=1.-smoothstep(.041,.046,guide);
     color=mix(color,vec3(.058,.113,.169)+.167*rim(guide-.031,.013),rail);
     float line2=rim(abs(guide)-.237,.016);
     color+=vec3(.044,.248,.412)*line2;
     vec2 face=abs(vec2(v.x,v.y-1.24));
     color+=vec3(.19,.2,.21)*rim(face.y-.905,.041);
     color+=vec3(.111,.134,.163)*rim(face.x-.552,.027);
     // Exposed tie plates, fasteners and braces at the near plane foreshorten
     // against the distant rail shadows. Floor heights are in metres.
     vec2 f=v+r*.19;
     float span=fract((f.y+lift)*.344+.259);
     float p0=fract((f.x+1.06)*.422);
     float diagonal=abs(p0*1.36-span-.119);
     float flange=1.-smoothstep(.027,.036,diagonal);
     float clipRim=min(1.-span,span);
     float lintel=1.-smoothstep(.047,.051,clipRim);
     color=mix(color,vec3(.043,.065,.081)+.107*rim(diagonal-.023,.007),flange);
     color=mix(color,vec3(.017,.035,.061)+.147*rim(clipRim-.039,.004),lintel);
     float stud=length(vec2(fract(p0*9.)-.5,clipRim*10.-.156));
     color+=.076*rim(stud,.084);
     float cable=abs(fract((f.x+.1)*1.387)-.5);
     float stay=1.-smoothstep(.017,.024,cable);
     color=mix(color,vec3(.012,.019,.023)+.081*rim(cable-.011,.008),stay);
     float reflection=abs(sin(2.51*v.x+.307*v.y));
     color+=vec3(.162,.196,.213)*rim(reflection-.802,.028)*rim(v.y-1.3,.618);
     color*=.648+.231*rim(v.y-1.6,1.272);
     return color+vec3(.009,.013,.019);
   }
   vec3 shaftRoof(vec3 dir){
     vec2 p0=vec2(p.x,p.z-1.35);
     vec2 slope=dir.xz/max(dir.y,.016);
     vec2 boundary=(1.441*sign(slope)-p0)/(abs(slope)+.0005)*sign(slope);
     float d=min(boundary.x,boundary.y);
     vec2 q=p0+slope*d;
     float w=boundary.x<boundary.y?q.y:q.x;
     float h=fract((d+mix(floors.y,floors.z,frame.x)*3.41)*.142);
     float beam=rim(h-.54,.064);
     float streak=rim(.811-abs(w),.036)+rim(.463-abs(w),.015);
     vec3 deep=vec3(.008,.019,.04)+vec3(.047,.12,.216)*beam;
     deep+=vec3(.085,.462,1.24)*streak*(.47+.73*beam);
     deep+=vec3(.076,.096,.102)*rim(h-.101,.019);
     deep+=vec3(.037,.041,.037)*rim(fract(abs(w)*2.5)-.5,.078);
     float white=1.-smoothstep(.0,.058,abs(h-.802));
     white*=smoothstep(.46,.541,abs(w))*(1.-smoothstep(.871,1.013,abs(w)));
     deep+=vec3(.458,.607,.615)*white;
     return deep*exp(-d*.069)+vec3(.007,.014,.025);
   }
   void main(){
     float k=floor(kind+.5);
     bool pier=frame.w>.5&&frame.w<1.5;
     bool customCar=frame.w>1.5;
     float site=frame.w-2.;
     bool modern=frame.z>1.5,rock=frame.z>.5&&!modern;
     vec3 warm=modern?vec3(.929,.984,1.):rock?vec3(1.,.815,.53):vec3(1.,.746,.414);

     vec3 gold=modern?vec3(.556,.676,.774):rock?vec3(.869,.483,.211):vec3(.913,.617,.279);
     if(pier){warm=vec3(.804,.969,.976);gold=vec3(.439,.562,.572);}
     if(customCar){
       warm=site<.5?vec3(1.,.969,.902):site<1.5?vec3(1.,.858,.663):site<2.5?vec3(.74,.887,1.):site<3.5?vec3(.921,.916,1.):vec3(.967,.901,.824);
       gold=site<.5?vec3(.721,.689,.647):site<1.5?vec3(.869,.594,.275):site<2.5?vec3(.533,.637,.766):site<3.5?vec3(.548,.603,.687):site<4.5?vec3(.426,.571,.561):site<5.5?vec3(.99,.646,.202):site<6.5?vec3(.699,.449,.216):site<7.5?vec3(.825,.673,.472):vec3(.721,.721,.718);
     }
     vec3 lamp=warm*1.988;
     vec3 view=normalize(p-cameraPosition),N=normalize(n);
     vec3 refl=reflect(view,N);
     vec2 coord=abs(n.x)>.6?wood.zy:abs(n.y)>.6?vec2(wood.x,wood.z):wood.xy;
     float nearWall=min(1.407-abs(p.x),min(p.z,2.69-p.z));
     float side=1.-smoothstep(.147,.77,1.33-abs(p.x));
     float ambient=(.63+.421*smoothstep(.06,1.91,p.y))*(.699+.301*smoothstep(-.12,.149,nearWall));
     ambient*=.76+.24*smoothstep(.034,.186,min(2.671-p.y,p.y));
     float emission=.77*rim(abs(p.x)-1.071,.231)*(.227+.773*smoothstep(.18,.67,p.y));
     float corner=smoothstep(.0,.147,min(abs(1.33-abs(p.x)),min(abs(p.z-.117),abs(p.z-2.59))));
     ambient*=.793+.207*corner;
     float glow=exp(-4.331*abs(p.z-1.315))*rim(abs(p.x)-1.32,.229)*(.12+.88*rim(p.y-1.721,.942));
     float wash=.781+.311*rim(p.y-1.786,1.82)+.11*side;
     vec3 tint=warm*.236+.669;
     vec3 light=paint*(tint*(.72+.426*wash)+.527*emission*warm)*ambient;
     if(k==1.||k==2.||k==6.||k==13.){
        vec3 metal=k==2.?vec3(.611,.629,.674):gold;
        if(k==13.)metal*=.326;
        float bands=abs(refl.x+.103*refl.y);
        float spec=.175+.177*refl.y+.181*rim(bands-.31,.163)+.227*rim(bands-.802,.178);
        spec+=.76*rim(bands-.609,.046)+.135*rim(bands-.607,.239);
        spec+=.648*rim(refl.y-.564,.117)+.431*rim(refl.y+.433,.098);
        float grain=noise(coord*vec2(4.,1463.))-.5;
        float fleck=rnd(floor(coord*1600.))-.5;
        float profile=cos(refl.z*24.+refl.y*1.72);
        spec*=.793+.229*profile+.41*rim(abs(refl.x)-.731,.062);
        spec+=grain*.084+fleck*.029+.462*rim(abs(refl.y)-.637,.029);
        vec3 plate=metal*(spec+.17*emission+.041)*ambient;
        if(k==6.){
           vec2 v=vec2(wood.x+.71,2.01-wood.y)/vec2(1.42,1.82);
           float art=mark(vec2(rock?512.:0.,384.)+clamp(v,vec2(.0002),vec2(.9997))*vec2(512.,640.));
           float bevel=rim(abs(wood.x)-.667,.006)+rim(wood.y-.233,.005)+rim(wood.y-1.969,.005);
           float stripe=rim(fract(coord.x*132.)-.5,.161);
           vec3 steel=rock?vec3(.117,.134,.119):vec3(.222,.153,.114);
           float jamb=smoothstep(.005,.136,min(abs(.77-abs(p.x)),abs(2.146-p.y)));
           float base=.029+.056*rim(p.y-.51,.781);
           vec3 dark=steel*(.092+spec*.992+.036*stripe+base)*(.32+.68*jamb);
           dark+=vec3(.051,.035,.018)*rim(abs(p.x)-.526,.091);
           if(customCar){
              vec2 panelUV=clamp(v,vec2(.0002),vec2(.9997));
              vec2 pt=vec2(mod(site,3.)*341.,site<2.5?680.:floor((site-3.)/3.)*341.)+panelUV*341.;
              vec2 channel=texture2D(ink,vec2(pt.x,1024.-pt.y)/1024.).gb;
              art=site<2.5?channel.x:channel.y;
              vec3 baseMetal=site<.5?vec3(.213,.245,.26):site<1.5?vec3(.168,.093,.068):site<2.5?vec3(.063,.124,.195):site<3.5?vec3(.101,.116,.164):site<4.5?vec3(.059,.159,.152):site<5.5?vec3(.248,.042,.04):site<6.5?vec3(.076,.177,.156):site<7.5?vec3(.169,.128,.114):vec3(.052,.057,.065);
              dark=baseMetal*(.207+spec*.886+.049*stripe+base)*(.37+.63*jamb);
           }
           light=mix(dark,plate*1.45+gold*.193,max(art,bevel));
           if(pier){
             float wave=fract((wood.y+abs(wood.x)*.68)*1.19);
             light=mix(vec3(.026,.152,.196),vec3(.201,.49,.466),
                       smoothstep(.47,.485,wave)-smoothstep(.965,.982,wave));
             light*=.729+.496*spec+.161*stripe;
             light+=.082*bevel;
           }
        }else light=plate;
     }else if(k==3.){
        float warp=noise(coord*vec2(2.1,1.27));
        float knots=noise(coord*vec2(18.6,2.21)+warp*2.621);
        float grain=noise(coord*vec2(147.,4.126)+knots*3.21);
        vec3 walnut=modern?vec3(.044,.047,.058):rock?vec3(.037,.030,.023):vec3(.099,.031,.013);
        if(customCar)walnut=site<.5?vec3(.121,.122,.129):site<1.5?vec3(.115,.058,.031):site<2.5?vec3(.037,.067,.116):site<3.5?vec3(.047,.053,.076):site<4.5?vec3(.106,.076,.037):site<5.5?vec3(.138,.026,.018):site<6.5?vec3(.132,.071,.042):site<7.5?vec3(.145,.143,.147):vec3(.092,.093,.097);
        light=walnut*(.37+.48*warp+.53*knots+.217*grain+.14*sin(grain*8.+knots*11.))*ambient;
        light*=.628+.322*smoothstep(.021,.235,abs(p.z-.154));
        light+=warm*(.074*emission+.019*rim(abs(refl.x)-.38,.071)+.143*glow);
        light*=1.-.497*exp(-22.*abs(p.y-.87));
     }else if(k==4.){
        float ribs=.78+.22*smoothstep(.14,.44,abs(fract(coord.x*128.)-.5));
        light=lamp*ribs*(.64+.36*smoothstep(.0,.25,abs(fract(coord.x*39.7)-.5)));
     }else if(k==5.){
        float y=frame.z*64.+160.;
        float text=mark(vec2(512.,y)+(tex-.5)*vec2(1021.,-62.));
        if(pier){
           vec2 local=(tex-.5)*vec2(2.726,1.);
           text=local.x>-.75&&local.x<.148?mark(vec2(993.,11.)+(local+vec2(.301,0.))*vec2(68.,-23.)):
               (local.x>.18&&local.x<.74?mark(vec2(993.,35.)+(local-vec2(.46,0.))*vec2(68.,-23.)):0.);
        }
        if(customCar)text=texture2D(ink,vec2(.5,1.-(15.+56.*site)/1024.)+(tex-.5)*vec2(1022.,29.)/1024.).g;
        light=mix(vec3(.008,.012,.015),warm*1.89,text);
     }else if(k==7.){
        float d=readout();
        if(pier&&floors.x>4.5){
           float arrow=floors.y>floors.z?11.:10.;
           vec2 pt=(tex-.5)*vec2(4.56,1.);
           d=pt.x<0.?symbol(arrow,vec2(clamp(pt.x+1.05,0.,1.),tex.y)):
             (pt.x<=1.?mark(vec2(993.,107.)+(pt-vec2(.5,0.))*vec2(30.,-23.)):0.);
        }
        light=mix(vec3(.006,.007,.008),lamp*1.36,d);
     }else if(k==8.){
        light=shaft(view,abs(n.x)>.5);
     }else if(k==9.){
        float base=noise(coord*2.7);
        float cloud=noise(coord*9.+base*1.45);
        float mineral=rim(sin(coord.y*7.+cloud*1.037+base*4.+coord.x*3.15),.12);
        light=vec3(.032,.034,.035)*(.34+1.02*base+.714*cloud+mineral);
        light+=.246*warm*rim(abs(refl.x)-.486,.075)*smoothstep(.2,.96,refl.y);
     }else if(k==10.){
        light=shaftRoof(view);
     }else if(k==11.){
        float label=floors.z==86.?0.:floors.z==69.?4.:floors.z==70.?5.:floors.z<floors.y?3.:modern?1.:rock?2.:0.;
        float d=mark(vec2(label*170.+85.,352.)+(tex-.5)*vec2(168.,-62.));
        if(pier)d=mark(vec2(992.,floors.z>floors.y?59.:83.)+(tex-.5)*vec2(62.,-23.));
        if(customCar)d=texture2D(ink,(vec2(64.+128.*floors.w,981.-56.*site)+(tex-.5)*vec2(126.,25.))/1024.).g;
        light=mix(vec3(.004,.008,.012),warm*1.73,d);
     }else if(k==12.){
        float pulse=1.-smoothstep(.016,.051,abs(tex.y-frame.x));
        light=mix(vec3(.017,.015,.009),lamp,.218*step(tex.y,frame.x)+.782*pulse);
     }else if(k==14.)light=paint;
     gl_FragColor=vec4(max(light,vec3(.001)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }
 `
 function build(){
   const pos=[],nor=[],uv=[],tint=[],pan=[],idx=[]
   const unit=new T.BoxGeometry(),flat=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(1,1,1,14)
   const v=new T.Vector3(),col=new T.Color(),m=new T.Matrix4(),nrm=new T.Matrix3()
   let slider=0,zone=0
   // One vertex buffer, including the moving leaves. The material code and
   // motion of each element ride along in a three-component attribute.
   function put(g,x,y,z,w,h,d,kind,ry=0,rx=0,rz=0,clr=0x171a1e){
     const a=g.attributes,base=pos.length/3
     m.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
     nrm.getNormalMatrix(m);col.setHex(clr)
     for(let i=0;i<a.position.count;i++){
       v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
       v.fromBufferAttribute(a.normal,i).applyMatrix3(nrm).normalize();nor.push(v.x,v.y,v.z)
       tint.push(col.r,col.g,col.b)
       uv.push(a.uv.getX(i),a.uv.getY(i));pan.push(slider,kind,zone)
     }
     for(let q of g.index.array)idx.push(q+base)
   }
   const b=(...a)=>put(unit,...a)
   const print=(x,y,z,w,h,kind,ry=0,rx=0)=>put(flat,x,y,z,w,h,1,kind,ry,rx)
   const rod=(x,y,z,r,d,kind,rx=0,rz=0)=>put(cyl,x,y,z,r,d,r,kind,0,rx,rz)
   // Floor: dark stone and brass inlay. Keep the sill behind the jambs so
   // it never crosses the opening, even when the camera walks through.
   b(0,-.02,D/2,2*W,.052,D,9)
   for(const s of S){
     for(let d of [.175,.218]){
       b((W-d)*s,.009,D/2,.014,.006,D-d*2,1)
       b(0,.009,D/2+(D/2-d)*s,2*(W-d),.006,.014,1)
     }
   }
   for(let i=0;i<16;i++){
     const a=i*PI/8
     b(.282*Math.sin(a),.014,D/2+.282*Math.cos(a),.012,.009,i%2?.247:.452,1,a)
   }
   // The upper shaft is visible through a framed overhead glass panel.
   b(0,H+.076,D/2,2*W+.03,.061,D+.05,0)
   print(0,H-.028,D/2,2.231,2.124,10,0,PI/2)
   for(const s of S){
     for(let a=0;a<3;a++){
       const j=1.127+a*.106
       b(s*j,H-.063,D/2,a===1?.064:.108,.118,D,a===1?4:1)
       b(0,H-.063,D/2+(j-.067)*s,2.161,.118,a===1?.064:.108,a===1?4:1)
     }
     b(s*.774,H-.046,D/2,.032,.063,2.04,2)
     b(0,H-.053,D/2+s*.764,2.16,.067,.031,1)
   }
   for(let s of S){
     // Side and rear reveals, hand rails and twin-height kick plates.
     b(s*(W+.038),H/2,D*.5,.089,H,D+.08,0)
     for(let j=0;j<3;j++){
       const z=.461+j*.876
       zone=-1
       b(1.364*s,1.331,z,.066,2.314,.836,3)
       zone=1
       print(1.336*s,1.34,z,.863,2.249,8,-s*PI/2)
       zone=0
       b(1.301*s,1.328,z-.429,.081,2.481,.043,1)
       b(1.254*s,1.327,z-.428,.041,2.477,.009,2)
       if(j===1){
          b(1.315*s,1.717,z,.037,.851,.284,13)
          for(let m=-2;m<=2;m++)
             b(1.284*s,1.717,z+m*.048,.036,.761-.037*Math.abs(m),.031,4)
          for(let t of S)for(let m=0;m<3;m++)
             b(1.264*s,1.717+t*(.345+m*.041),z,.066,.021,.347+.023*m,1)
       }
       b(1.274*s,.892,z,.139,.038,.057,2)
     }
     for(let y of [.105,.787,2.493]){
       const w=y<.2?.177:.063
       b(1.314*s,y,D*.5,.075,w,D,13)
       b(1.268*s,y+w*.56,D*.5,.048,.013,D,1)
       b(0,y,D-.073,2.594,w,.069,1)
     }
     rod(1.211*s,.917,D*.5+.156,.033,2.062,2,PI/2)
     b(1.225*s,.889,D-.172,.054,.052,.28,1)
     for(let a of [.381,.641,1.12])b(s*a,1.342,D-.031,.033,2.283,.072,1)
   }
   b(0,1.323,D+.025,2*W,2.73,.109,3)
   rod(0,.916,D-.218,.038,2.491,2,0,PI/2)
   // Centered rear plaque repeated only on the fixed rear wall.
   b(0,1.746,D-.078,.727,.171,.047,1)
   b(0,1.746,D-.112,.682,.123,.046,0)
   print(0,1.746,D-.142,.652,.061,5,PI)
   for(let j=-11;j<=11;j++){
     const x=j*.067
     b(x,2.143,D-.092,.022,.343-.015*Math.abs(j),.047,1)
   }
   for(let s of S){
     // Cased front wall. Each side is stepped, with a glowing reeded
     // lamp and bronze trim standing proud of the darker veneers.
     b(1.105*s,1.331,.054,.696,2.725,.108,3)
     b(.817*s,1.081,.117,.106,2.167,.119,1)
     b(.777*s,1.081,.188,.032,2.168,.027,2)
     b(.901*s,1.156,.113,.042,2.331,.071,13)
     b(.94*s,1.227,.123,.015,2.459,.031,1)
     for(let y of [.311,2.104,2.344])b(1.106*s,y,.122,.507,.034,.035,1)
     b(1.063*s,1.324,.146,.174,1.364,.111,13)
     for(let j=-2;j<=2;j++)b((1.063+.027*j)*s,1.342,.216,.022,1.286-.038*Math.abs(j),.036,4)
     for(let t of S)for(let j=0;j<3;j++){
        b(1.063*s,1.342+t*(.587+j*.044),.235,.204-j*.018,.026,.035,1)
     }
     b(s*1.272,1.229,.152,.183,1.284,.081,1)
     b(s*1.272,1.229,.195,.174,1.238,.033,0)
     for(let j=0;j<5;j++){
       const y=.839+.128*j
       rod(s*1.282,y,.218,.042,.027,1,PI/2)
       rod(s*1.282,y,.236,.033,.015,j===3?4:2,PI/2)
     }
     for(let j=0;j<6;j++)b(s*1.284,1.474+.023*j,.211,.123,.011,.011,2)
     print(s*1.266,1.681,.231,.146,.043,11)
     print(s*1.202,1.146,.218,.019,.886,12)
     b(s*1.101,.123,.144,.499,.20,.051,13)
     for(let z of [.533,2.244]){
        b(1.32*s,1.628,z,.042,.963,.288,13)
        for(let t of S)b(1.291*s,1.624,z+t*.131,.061,.959,.014,1)
        for(let j=0;j<7;j++){
           const h=.628-.113*Math.abs(j-3)
           b(s*1.286,1.321+h*.5,z+(j-3)*.031,.031,h,.014,1)
        }
        b(1.291*s,1.248,z,.061,.017,.293,1)
     }
   }
   b(0,2.428,.071,2.031,.603,.139,0)
   b(0,2.157,.153,1.86,.076,.087,1)
   b(0,2.186,.204,1.808,.012,.021,4)
   b(0,2.353,.17,.91,.287,.077,1)
   b(0,2.353,.217,.869,.251,.026,0)
   print(0,2.347,.24,.835,.229,7)
   b(0,2.523,.249,1.629,.114,.079,13)
   print(0,2.52,.296,1.569,.088,5)
   for(let s of S)for(let j=0;j<5;j++){
     const x=(.672-j*.019)*s
     b(x,2.446-.044*j,.185,.444-.05*j,.021,.043,j===0?2:1)
   }
   for(let i=0;i<3;i++)b(0,.021+i*.003,i*.047,door*2,.019,.024,2)
   for(let s of S){
     // Meeting rails travel with the corresponding half of the engraving.
     slider=s*(door+.034)
     const x=.383*s
     b(x,head*.5,-.066,.767,head+.023,.071,2)
     zone=-1
     print(x,head*.5,-.028,.766,head-.013,6)
     zone=1
     print(x,head*.5,-.027,.766,head-.011,8)
     for(let j=0;j<2;j++)b(x,.244+j*1.654,-.007,.768,.045,.038,2)
     b(x,.946,-.003,.761,.037,.028,1)
     zone=0
     b(.746*s,1.076,.002,.044,2.159,.051,1)
     b(.012*s,1.071,-.001,.023,2.14,.052,13)
     b(.029*s,1.067,-.004,.012,2.137,.048,1)
     b(x,.081,-.004,.742,.149,.044,13)
     b(x,.166,.009,.702,.012,.047,2)
   }
   const g=new T.BufferGeometry()
   const putAttr=(name,arr,d=3)=>g.setAttribute(name,new T.Float32BufferAttribute(arr,d))
   putAttr('position',pos);putAttr('normal',nor);putAttr('uv',uv,2)
   putAttr('panel',pan);putAttr('inkColor',tint)
   g.setIndex(idx)
   const material=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader})
   const shell=new T.Mesh(g,material);shell.frustumCulled=false;shell.matrixAutoUpdate=false
   world.add(shell)
   unit.dispose();flat.dispose();cyl.dispose()
   u.ink.value=pages[0]=lettering()
 }
 // The prompt can request an asynchronous shader warm-up. Do it only
 // once, outside the animation loop, without changing the render target.
 function prepare(){
   if(u.ink.value)return
   build()
   renderer.initTexture?.(u.ink.value)
   if(renderer.compileAsync)renderer.compileAsync(world,cam).catch(()=>{})
 }
 function draw(siteName,ride,progress,opening,yaw=0,pitch=0){
   if(!ride||ride.openAir||opening>=1)return
   if(!u.ink.value)build()
   const from=ride.fromFloor,to=ride.toFloor
   const moving=Math.max(0,Math.min(1,progress))
   const opened=Math.max(0,Math.min(1,opening))
   const floor=Math.round(from+(to-from)*moving)
   const style=(from===102||to===102)?2:(siteName==='empire'?0:1)
   const car=bank.get(ride.cabin||siteName),page=car?.page||0
   u.ink.value=pages[page]||(pages[page]=lettering(page))
   u.frame.value.set(moving,opened,style,car?car.slot:ride.pier?1:0)
   u.floors.value.set(floor,from,to,car?Math.max(0,car.stops.indexOf(to)):0)
   const canvas=renderer.domElement
   const aspect=canvas.width/Math.max(1,canvas.height)
   if(aspect!==cam.aspect){
     cam.aspect=aspect
     cam.fov=Math.min(79,59+23*Math.max(0,1.19-aspect))
     cam.updateProjectionMatrix()
   }
   const walkIn=opened*opened*opened
   const drift=.0012*Math.sin(moving*31.416)
   cam.position.set(0,1.631+drift,2.031-walkIn*1.797)
   cam.rotation.set(.073*(1.-walkIn)+pitch,-yaw,0,'YXZ')
   const auto=renderer.autoClear,shadow=renderer.shadowMap,dirty=shadow.needsUpdate
   // Keep the city's colour and restore any pending request to refresh
   // the sun shadow map. The cabin does not own the world's depth buffer.
   try{
     renderer.autoClear=false
     shadow.needsUpdate=false
     renderer.clearDepth()
     renderer.render(world,cam)
   }finally{
     renderer.autoClear=auto
     shadow.needsUpdate=dirty
   }
 }
 return {draw,prepare}
}
})()
