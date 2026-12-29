// West 42nd Street, between Seventh and Eighth Avenues. CitySurvey
// supplies the surveyed envelope, parcel, sidewalk grade and passages.
// All coordinates below are local to the true frontage and in metres.
;(()=>{
 const {PI,sin,cos,max,min,round,ceil,abs,hypot}=Math
 const TAU=PI*2,S=[-1,1],stone=0xc7af8f,cream=0xe3d4b6,sand=0xad9072,
   shadow=0x3a312a,bronze=0x78604b,brass=0xc89652,gold=0xe8bd7a,
   iron=0x23252b,steel=0x464b53,dark=0x151519,silver=0xa2a6a8,
   brick=0x864c38,brickRed=0x733323,black=0x0e1011,crimson=0xad1f2c
 // The titles use ordinary type. The programmes, playbills, stars and
 // light chases are original. No reference imagery is on the atlas.
 const labels=[
 ['THE  NEW  VICTORY  THEATER','#251427','#ffd277'],['N E W   V I C T O R Y','#292158','#ffec44'],
 ['BOX  OFFICE','#261d1b','#f8dcb3'],['T I C K E T S','#342227','#fcd192'],
 ['LYRIC    THEATRE','#242125','#f7d9af'],['W E S T   4 2 N D   S T R E E T','#161824','#d4be87'],
 ['NEW  AMSTERDAM','#381435','#ffbd61'],['A L A D D I N','#492494','#ffe094'],
 ['STAGE   DOOR','#1a1820','#ffe7cb'],['NEW 42 STUDIOS','#162831','#f1fafc'],
 ['THE   DUKE    ON   42ND    STREET','#111e27','#eec748'],['NEW 42','#e4bd35','#253335'],
 ['THE   TIMES   SQUARE   THEATER','#211c1e','#f2eacc'],['GET  YOUR  TICKETS  HERE','#371239','#fff0ae'],
 ['L Y R I C   T H E A T R E','#121520','#f3d8a3'],['ENTRANCE','#211617','#ebbc70'],
 ['N E W   V I C T O R Y','#4c3529','#f5dda4'],['EXIT   ONLY','#381c21','#ede4bf'],
 ['LYRIC    THEATRE','#242125','#f7d9af'],['NEW  AMSTERDAM','#381435','#ffbd61'],
 ['S I T E    A C C E S S','#143d34','#fff1b1'],['KEEP  CLEAR','#f7b833','#231e1d'],
 ['E X I T','#301719','#dfcaaa'],['W E S T   4 2 N D   S T','#19282a','#dcd7c5'],
 ['220    WEST    42ND','#333a40','#ebc96d'],['NEW YORK   •   GIFTS','#84202a','#f9f7f1'],
 ['EXIT','#8e2031','#fff7e8'],['TODD  HAIMES  THEATRE','#492389','#fff8d5'],
 ['COFFEE   •   BAKERY','#693528','#fff3d4'],['M A T I N E E   •   2  P M','#281f23','#f5daa9'],
 ['NOW   PLAYING','#e12931','#fff5db'],['BAR   •   GRILL','#381b19','#efc697']]
 const lit=[0xe9b959,0x35245e,0x362528,0xb98836,0x473e32,0x2c3648,0x471559,0x6823a3,0x352955,0x132530,0x172b49,0xf2bb17,0x322a38,0xab1a2d,0xb31c28,0xe64241,0xa50c1d,0x322827,0x24203d,0xbc671d,0x502b21,0x184555,0x241822,0x133053,0x281822,0xba2837,0x972c21,0x342a21,0x331821,0x392141,0xca0b17,0x7e1730]
 const programmes=[
   ['NEW VICTORY','THEATER   FOR   EVERYONE','#5e3cbc','#18998b','#fbe838'],
   ['ALADDIN','A    BROADWAY    MUSICAL','#301057','#7328b2','#ffc967'],
   ['HARRY POTTER','AND   THE   CURSED   CHILD','#0a0d18','#3e4569','#ffd888'],
   ['NEW 42','STUDIOS    •    THEATER','#571b65','#186289','#80f6d6'],
   ['NEW YORK','MOVIE   NIGHTS','#481737','#ff284d','#ffc16a'],
   ['EMPIRE','25   SCREENS','#0e1f43','#283ba8','#ffd782'],
   ['SHOWTIME','W E S T    4 2 N D','#cd3024','#9e1047','#ffdf91'],
   ['BROADWAY','N I G H T    L I F E','#121337','#5f40b8','#72f6ff']]
 const posterWords=['CIRCUS','DANCE','MUSIC','ALADDIN','LYRIC','THE CITY','EMPIRE','DUSK','ECHO','ARCADE','MIDNIGHT','NEW YORK']
 function cell(id){
   return id<32?[id%4*512,Math.floor(id/4)*48,512,48]:id<40?[(id-32)%4*512,384+Math.floor((id-32)/4)*176,512,176]:[(id-40)*170,736,170,288]
 }
 function playbills(k){
   const T=k.T,shared=k.shared,steps=[]
   if(shared.fortySecondArt)return
   const map=k.tex(2048,1024,c=>{
     const rand=k.rng(421811)
     const fade=(x,y,w,h,...a)=>{
       const g=c.createLinearGradient(x,y,w,h);a.forEach((q,i)=>g.addColorStop(i/(a.length-1),q));return g
     }
     const rect=(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(x,y,w,h)}
     const disk=(x,y,r,q)=>{c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
     const letters=(word,x,y,w,h,col,font='Arial',style='bold')=>{
       c.fillStyle=col;c.font=style+' '+h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y,w)
     }
     function stars(x,y,size,ink){
       c.beginPath()
       for(let i=0;i<16;i++){
         const a=i*PI/8,d=(i%2?.215:i%4?.618:1)*size
         c.lineTo(x+cos(a)*d,y+sin(a)*d)
       }
       c.closePath();c.fillStyle=ink;c.fill()
     }
     // The two unused wide cells show depth behind a continuous pair of
     // door banks. Each leaf takes one slice. Keep them in the static,
     // non-flashing part of the same atlas as the playbills.
     function foyer(evening){
       const wall=evening?'#211d22':'#482e1f',top=evening?'#705345':'#bd864a'
       const stripe=evening?'#a3805f':'#da9c53',glass=evening?'#46343a':'#974e31'
       const rand=k.rng(evening?72961:6736)
       rect(0,0,512,176,fade(0,0,0,176,'#171b22',wall,top,'#1d1514','#2d211f'))
       // Receding cornices, hanging pendants and lamp reflections.
       rect(0,111,512,65,fade(0,111,0,176,top,'#473337','#251d20'))
       for(let j=0;j<6;j++){
         const h=38-j*3.5
         rect(0,110+j*j*2,512,.8,'#16131885')
         if(j<3)for(const s of S){
           const p=256+s*(212-61*j)
           c.beginPath();c.moveTo(p+s*48,0);c.lineTo(p,45-j*5)
           c.lineTo(p,114+j*7);c.lineTo(p+s*48,175)
           c.fillStyle=fade(p,0,p+s*48,0,wall,glass,'#120f19');c.fill()
           rect(p-1,h,3,91,stripe)
           rect(p+4,h+4,1,85,'#f7ca87a1')
           rect(p-2,h,10,4,'#e6b368')
         }
       }
       for(let j=-3;j<=3;j++){
         const X=256+64*j,W=60,d=abs(j)
         rect(X-W/2,41-4*d,W,77+5*d,fade(X-28,0,X+28,0,wall,glass,wall))
         rect(X-26,47-d*4,52,61+5*d,'#18191a')
         rect(X-24,49-4*d,48,58+5*d,fade(X-24,0,X+24,0,glass,wall,'#211c18',wall,glass))
         for(let i=0;i<2;i++){
           const y=46-4*d+i*58
           rect(X-29,y,58,2.2,top)
           rect(X-29,y+2.4,58,1.2,stripe)
         }
         for(const s of S){
           rect(X+s*20,48-d*4,1.4,54+4*d,top)
           rect(X+s*24,39-d*4,2.4,74+4*d,stripe)
           if(d===2){
             const a=X+s*12
             rect(a-9,59,18,35,'#cca868')
             rect(a-8,60,16,33,fade(a,60,a,93,'#132839',evening?'#cd893c':'#c95a4e','#1f1c28'))
             for(let n=1;n<4;n++)rect(a-7,80+3*n,8+rand()*6,.9,'#fff0b48c')
           }
         }
         if(d<2)rect(X-13,100,26,3,'#fbdaa1')
         const y=33-5*d
         rect(X-1,0,2,y,'#5b432f')
         const glow=c.createRadialGradient(X,y,0,X,y,32)
         glow.addColorStop(0,'#fff4a8fc');glow.addColorStop(.33,'#ffe4a554');glow.addColorStop(1,'#f4c14800')
         disk(X,y,32,glow)
         for(const s of S){
           rect(X+s*8,y-2,2,10,'#ead196')
           disk(X+s*8,y-2,2.6,'#fff1ba')
         }
         rect(X-7,y+7,15,2.4,stripe)
         disk(X,y+1,4,'#fff7d3')
         rect(X-1,117,3,32+d*3,'#f7c27527')
       }
       // Tungsten pendants, velvet and a freestanding programme board
       // cut through the cooler reflected light on the door glass.
       for(const x of [194,321]){
         const spill=c.createRadialGradient(x,38,5,x,43,53)
         spill.addColorStop(0,'#ffe39ee0')
         spill.addColorStop(.4,'#e9844a60')
         spill.addColorStop(1,'#c06d1500')
         disk(x,43,53,spill)
         for(const s of [-2,-1,0,1,2]){
           const y=35-1.7*abs(s)
           rect(x+s*7-1,y,2,8+abs(s)*1.5,'#b67b49')
           disk(x+s*7,y,3.9,s?'#ffe6a5':'#fffce2')
           rect(x+s*7,118,3.8,13+15*rand(),'#ffd58b35')
         }
         rect(x-17,42,35,3,'#d69162')
       }
       for(const s of S)for(let i=0;i<6;i++){
         const x=256+s*(19+4.3*i)
         rect(x,49,4.8,62,i%2?'#3d1429':'#853538')
       }
       const A=evening?82:404
       rect(A-3,111,6,35,'#b08c52')
       rect(A-16,144,32,4,'#403736')
       rect(A-24,56,48,59,'#cca977')
       rect(A-21,59,42,53,fade(A,59,A,112,'#19122d',evening?'#9b683e':'#64326b','#31191c'))
       stars(A,76,12,'#ffd39a')
       for(let j=0;j<4;j++)rect(A-15,92+j*3,24+6*rand(),1.5,'#eecf9e')
       // Lower windows pick up reflected steel, the dark carpet runner
       // and the opposite marquee. Keep the centre legible under glass.
       c.beginPath();c.moveTo(222,115);c.lineTo(279,115);c.lineTo(372,176);c.lineTo(134,176)
       c.fillStyle=evening?'#592129':'#66242d';c.fill()
       for(let j=0;j<5;j++){
         const x=58+96*j,y=132+abs(j-2)*4
         rect(x-2,y-35,4,34,'#523d2d');rect(x,y-34,1.7,32,'#c8a56b')
         disk(x,y-36,3.1,'#f0ddaf');rect(x-6,y,12,2,'#ddb682')
         if(j!==1&&j!==2){
           c.beginPath();c.moveTo(x,y-34);c.quadraticCurveTo(x+48,y-2,x+96,98+abs(j-1)*4)
           c.lineWidth=2;c.strokeStyle='#883632';c.stroke()
         }
       }
       rect(0,0,512,176,fade(0,0,31,176,'#08111f92','#62849837','#87a9a420','#17172480'))
       for(let i=0;i<32;i++){
         const x=rand()*512,y=8+rand()*34
         rect(x,y,1+rand()*9,53+rand()*76,i%2?'#bfd6e520':'#21293240')
         if(i%3===1)rect(x,y+5,24,2.3,'#ffe39154')
       }
       rect(0,0,512,176,fade(0,0,512,0,'#080e1a89','#4c688209','#8ab2b637','#0e203057'))
     }
     function playSheet(id){
       const r=k.rng(8709+id)
       const paper='#eee2bf',ink='#211816'
       if(id===43){
         // Original dusk proscenium. Geometric cut-paper scenery with
         // nested gold arches and lit high windows reads across the road.
         const sky=c.createRadialGradient(91,123,5,85,119,146)
         for(const [t,q] of [[0,'#ffe7a2'],[.22,'#bd597f'],[.52,'#682f89'],[1,'#130d33']])sky.addColorStop(t,q)
         rect(0,0,170,288,sky)
         for(let i=0;i<87;i++)disk(170*r(),153*r(),.29+.79*r(),'#fff3b9ab')
         disk(86,90,25,fade(68,66,113,112,'#fff8c0','#ffc765'))
         for(let j=0;j<3;j++){
           const shade=['#7b3972','#432050','#251939'][j]
           for(let x=3;x<168;){
             const w=8+15*r(),y=114+22*j+16*r(),peak=y-4-r()*21
             rect(x,y,w+.42,64,shade)
             if(r()>.31){
               c.fillStyle=shade;c.beginPath();c.moveTo(x,y+.5)
               c.bezierCurveTo(x-2,y-12,x+w*.42,y-12,x+w*.5,peak)
               c.bezierCurveTo(x+w*.58,y-12,x+w+2,y-12,x+w,y+.5);c.fill()
               rect(x+w*.5-.5,peak-6,1,7,shade)
             }
             for(let i=2;i<w-1;i+=3.7)if(r()>.28)rect(x+i,y+2,1.5,3+r()*3,'#ffe68a')
             x+=w
           }
         }
         for(const s of S){
           c.save();c.translate(85,0);c.scale(s,1)
           for(let j=0;j<4;j++){
             const d=80-4*j
             c.beginPath();c.moveTo(0,15+4*j)
             c.bezierCurveTo(23,49+2*j,d+12,38+4*j,d,106)
             c.lineTo(d,193);c.lineTo(87,193);c.lineTo(87,0);c.lineTo(0,0)
             c.fillStyle=j%2?'#cc883c':'#251538';c.fill()
           }
           for(const i of [14,29,48,64])stars(i,17+i*.45,2.9,'#fff1af')
           c.restore()
         }
         rect(0,168,170,120,fade(0,168,0,288,'#27193700','#25123e','#1e1240','#150d30'))
         stars(85,38,9,paper)
         letters('ALADDIN',86,203,153,34,'#170c20','Georgia')
         letters('ALADDIN',85,200,153,34,fade(0,182,0,217,'#fffcc9','#f9cc68','#c47f37'),'Georgia')
         letters('A   BROADWAY   MUSICAL',85,229,134,10,paper)
         rect(34,244,102,1,'#cd9e50')
         letters('NEW   AMSTERDAM',85,261,125,12,'#ffe9b0','Georgia')
       }else if(id===46){
         rect(0,0,170,288,fade(0,0,146,281,'#322018','#784a30','#371f19'))
         rect(6,6,158,276,paper)
         rect(9,9,152,40,'#3f2220')
         letters('TICKETS',85,31,148,25,'#fbe7bf','Georgia')
         for(const [n,name]of ['BOX OFFICE','MATINEE','EVENING'].entries()){
           const y=67+n*58
           letters(name,85,y,135,13,ink,'Georgia')
           for(let j=0;j<4;j++)rect(20,y+12+j*5,61+r()*68,1.4,'#3126209b')
           rect(13,y+37,144,1,'#71311a')
         }
         rect(9,238,152,41,'#512421')
         letters('WEST  42ND  ST',85,259,143,13,paper)
       }else if(id===44){
         const gold='#f5cc76'
         rect(0,0,170,288,fade(0,0,37,288,'#060e15','#2a3a46','#15171c'))
         for(let j=0;j<92;j++)disk(170*r(),235*r(),.29+r()*.91,'#f6d99793')
         for(const s of S)for(let j=0;j<8;j++){
            c.strokeStyle=j%3?'#ce9b4c':'#f7ce87'
            c.beginPath();c.moveTo(85+9*s,174)
            c.bezierCurveTo(85+s*(25+j),128,85+s*(66-j*1.53),91,85+s*(74-j*5),46+j*9)
            c.bezierCurveTo(85+s*(67-j*2),95+j*5,85+s*(37+j),154+j*3,85+s*9,174)
            c.lineWidth=.88+.14*j;c.stroke()
         }
         stars(85,120,31,gold);stars(85,120,15,'#fff4d1')
         letters('LYRIC',85,26,146,25,gold,'Georgia')
         letters('THEATRE',85,46,121,11,paper)
         letters('BROADWAY',85,213,151,21,'#ffedc0','Georgia')
         for(let i=0;i<4;i++)rect(21,233+i*4,88+r()*41,.91,'#d9ba7d88')
         letters('WEST 42ND STREET',85,268,137,10,gold)
       }else{
         // Grain, wheel splash and narrow rubbed plywood seams. The
         // middle sheet includes a cluster of stapled project notices.
         const hue=id===48?'#255146':id===49?'#25473e':'#1d443d'
         rect(0,0,170,288,fade(0,0,0,288,'#11202a',hue,hue,hue,'#17312e','#102328'))
         for(let j=0;j<133;j++){
            const x=r()*170,y=r()*299,d=r()**3*4
            rect(x,y,d+.36,r()*124,j%2?'#06191832':'#c1c6ad13')
            rect(x*.957,281-r()**3*54,d*.733+.26,.81+r()*1.44,j%2?'#c1c5af35':'#08060538')
         }
         for(const x of [5,85,164]){
           rect(x,0,1.4,288,'#0e1a19');rect(x+1.4,3,.7,282,'#4c6759')
           for(let i=13;i<285;i+=39){disk(x+3.6,i,1.07,'#161f20');disk(x+3.6,i-.4,.54,'#aca58b')}
         }
         if(id===49){
           rect(22,73,126,107,'#13211d')
           rect(24,75,122,102,'#d2cdc1')
           rect(27,78,116,17,'#122e49')
           letters('PROJECT INFORMATION',85,87,111,9,'#f4f0d9')
           for(let n=0;n<3;n++)for(let j=0;j<3;j++){
             const x=28+n*39,y=99+j*25
             rect(x,y,34,23,n===1?'#f0ede5':'#e4e6db')
             rect(x+2,y+3,28,2.7,n===1?'#c8802e':'#364655')
             for(let i=7;i<21;i+=2)rect(x+2,y+i,11+r()*18,.85,'#47494b9c')
           }
         }
       }
     }
     function panel(i){
       const [x,y,w,h]=cell(i)
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
       if(i===32||i===35){foyer(i===35);c.restore();return}
       if(i===43||i===44||i===46||i>=48&&i<=50){playSheet(i);c.restore();return}
       if(i<32){
       if(i===18||i===19){
         const dark=i===18?'#28262a':'#49242b',ink=i===18?'#bcaa7b':'#c49c64'
         rect(0,0,512,48,fade(0,0,0,48,'#120f14',dark,dark,'#171419'))
         for(let x=5;x<509;x+=2)rect(x,3,.7,43,x%3?'#b991601c':'#18110955')
         for(let i of [6,41])rect(9,i,494,.61,ink)
         letters(i===18?'L Y R I C    •    T H E A T R E':'N E W   A M S T E R D A M',256,25,317,23,ink,'Georgia')
         for(const x of [45,72,440,467])stars(x,24,6,ink)
         c.restore();return
       }
         const [word,bg,fg]=labels[i]
         rect(0,0,w,h,bg)
         const font=[0,2,4,6,7,12,16,22].includes(i)?'Georgia':'Arial'
         const style=i===16?'bold italic':'bold'
         const n=37
         c.font=style+' '+n+'px '+font
         const stretch=min(5.8,474/max(1,c.measureText(word).width))
         c.scale(stretch,1)
         letters(word,256/stretch+.096,25.8,478/stretch,n,'#100d16',font,style)
         letters(word,256/stretch,24.1,478/stretch,n,fg,font,style)
       }else{
         const wide=i<40,j=wide?i-32:i-40
         const [title,caption,a,b,d]=programmes[wide?j:[0,3,6,1,2,7,5,4,2,6,5,4][j]]
         rect(0,0,w,h,fade(0,5,w*.817,h,a,b,a))
         if(wide&&j===4){
           // A custom set of pearly electronic waves for the large
           // Candler display. No campaign media is loaded.
           rect(0,0,w,h,fade(0,0,0,h,'#c4c0ff','#ffa7be','#ffe1c7'))
           for(let rank=0;rank<8;rank++){
             c.beginPath()
             for(let i=-4;i<522;i+=3){
               const y=40+rank*16+26*sin(i*.014+rank*.541)+8*sin(i*.034-rank*.271)
               c.lineTo(i,y)
             }
             c.lineTo(w,h);c.lineTo(0,h);c.closePath()
             c.fillStyle=fade(0,10+rank*14,0,h,rank%2?'#ffb99a':'#ffb8f8',rank%2?'#9940ab':'#442198')
             c.fill()
             c.lineWidth=1.53;c.strokeStyle='#fff5e829';c.stroke()
           }
           for(let n=0;n<14;n++){
             const x=rand()*w,y=rand()*h,r=6+rand()*26
             const bubble=c.createRadialGradient(x-r*.426,y-r*.596,.316,x,y,r)
             bubble.addColorStop(0,'#ffffff');bubble.addColorStop(.154,'#ffe9e0')
             bubble.addColorStop(.613,n%2?'#e69aaf':'#a18bda');bubble.addColorStop(1,'#653274')
             disk(x,y,r,bubble)
           }
           letters('tm:rw',256,88,338,103,'#392158')
           letters('tm:rw',255,85,338,103,'#fffdf6')
           c.restore();return
         }
         if(!wide&&j===5){
           rect(0,0,w,h,fade(0,0,0,h,'#180c53','#712496','#efa35d'))
           for(let i=0;i<58;i++)stars(rand()*w,rand()*h*.77,1+rand()*2.81,'#ffdfad')
           for(let n=0;n<4;n++){
             const ink=['#ce7761','#8f4166','#531968','#271343'][n]
             for(let j=0;j<11;j++){
               const x=j*19-8+rand()*10,y=148+n*31+rand()*39,r=6+rand()*11
               rect(x-r,y,r*2,h-y,ink);disk(x,y,r,ink)
               rect(x-.9,y-r*1.54,1.8,r*.91,ink)
             }
           }
           for(let s of S){
             const x=85+s*46
             rect(x-4,142,8,155,'#321557');disk(x,142,4.4,'#321557')
             for(let j=0;j<3;j++)rect(x-6,151+j*26,12,2,'#f0a442')
             for(let j=0;j<5;j++)rect(x-1,157+j*22,2,6,'#ffdc66')
           }
           stars(85,97,28,'#ffe77c')
           letters('ALADDIN',85,39,143,31,'#ffcf69','Georgia')
           letters('A MUSICAL',85,65,112,12,'#fffbe4')
           letters('NEW AMSTERDAM',85,262,141,13,'#f7b553','Georgia')
           c.restore();return
         }

         if(title==='ALADDIN'||title==='HARRY POTTER'||!wide){
           for(let n=0;n<92;n++)disk(3+rand()*(w-6),3+rand()*(h-6),.335+rand()*1.406,n%4?'#fce3aa88':'#faf5e8a8')
           for(let n=0;n<11;n++)stars(rand()*w,rand()*h,3+rand()*8,n%2?d:'#fff7d5')
         }
         // A narrow pressed-metal border and a hot theatrical pool
         // behind the title. The starburst is drawn from straight rays.
         if(wide&&(j===1||j===2)){
           const glint=c.createRadialGradient(290,117,3,290,117,221)
           glint.addColorStop(0,j===2?'#fcbf6351':'#fe74be57')
           glint.addColorStop(1,'#df6a1400');rect(0,0,w,h,glint)
           for(let n=0;n<43;n++){
             const a=(n+.19)*TAU/43
             c.beginPath();c.moveTo(256,108)
             c.lineTo(256+317*cos(a),108+167*sin(a))
             c.lineTo(256+317*cos(a+.032),108+167*sin(a+.032))
             c.fillStyle=n%3?'#f5d0940e':'#18111217';c.fill()
           }
           for(let i=0;i<2;i++){
             c.lineWidth=i?1:2.5;c.strokeStyle=i?'#f4d08d96':'#c794599c'
             c.strokeRect(7+i*4,7+i*4,w-14-i*8,h-14-i*8)
           }
           for(let n=0;n<2;n++)for(const s of S){
             const y=12+n*(h-24),x=256+s*(w*.5-12)
             stars(x,y,8,'#fff6b9');stars(x-s*18,y,4,d)
             stars(x,y+18-n*36,4,d)
           }
         }
         if(wide){
           for(let s of S){
             c.save();c.translate(256+s*222,85);c.scale(s,1)
             if(j===1)for(let q=0;q<7;q++){
               c.strokeStyle=d+'a3';c.lineWidth=1.2;c.beginPath();c.arc(4,-1,22+q*6,-1.7,.8);c.stroke()
             }
             stars(0,-36,15,d);stars(10,22,6,d);c.restore()
           }
           letters(title,258,79,426,89,'#13071e','Georgia')
           letters(title,256,75,423,89,fade(0,36,0,118,'#fffff2',d,'#d68835'),j===0?'Arial':'Georgia')
           letters(caption,256,140,333,18,'#fff5dd')
         }else{
           c.save();c.translate(85,115);c.rotate(j*.293)
           for(let q=0;q<26;q++){
             c.strokeStyle=q%2?'#fffcfd5d':d+'94';c.lineWidth=.82+q*.041
             c.rotate(.119);c.beginPath();c.ellipse(-11,0,22+q*1.82,10+q*.906,.094,0,TAU);c.stroke()
           }
           stars(0,0,31,d);c.restore()
           rect(0,177,w,111,fade(0,177,0,h,a+'00',a,a))
           letters('NEW    YORK',85,21,127,11,d)
           letters(posterWords[j],85,216,148,33,'#fff6df','Georgia')
           letters(j<3?'NEW VICTORY':'42ND  STREET',85,251,136,12,d)
           rect(22,269,126,2,d)
         }
       }
       c.restore()
     }
     for(let n=0;n<52;){
       const lo=n;n=n<32?min(32,n+5):n+(n<40||n>=46?1:2)
       const hi=min(n,52)
       steps.push(function printFolio(){
         if(!shared.fortySecondArt)for(let i=lo;i<hi;i++)panel(i)
       })
     }
   })
   map.name='Forty Second | original programmes';map.anisotropy=4
   k.phases(...steps,function exhibit(){
     if(shared.fortySecondArt){map.dispose();return}
     shared.fortySecondArt=illuminate(k,map,2048,'42nd Street | illuminated lettering')
   })
 }
 function illuminate(k,map,width,name){
     const mat=new k.T.MeshBasicMaterial({map,toneMapped:false})
     mat.name=name;mat.userData.noShadow=true
     mat.onBeforeCompile=s=>{
       s.uniforms.seconds42=k.time||{value:0}
       s.uniforms.width42={value:width}
       s.fragmentShader='uniform float seconds42,width42;\n'+s.fragmentShader.replace('#include <map_fragment>',`
         vec2 q=fract(vMapUv);
         float type=floor(vMapUv.x);
         vec2 ix=vMapUv*vec2(width42,1024.);
         vec2 interval=fwidth(ix);
         vec3 ink=textureGrad(map,q,dFdx(vMapUv),dFdy(vMapUv)).rgb;
         if(type>.5){
           if(type>2.5&&type<6.5){
             // Crossfade synchronized opposing boards. Gradients are
             // taken in the unwrapped sheet frame at the atlas seams.
             float event=seconds42*.038+(type>4.5&&type<5.5?.45:0.);
             float cycle=abs(fract(event)*2.-1.);
             float curtain=smoothstep(.426,.543,cycle+.099*q.x);
             if(type>5.5)curtain=1.-curtain;
             vec2 other=q+vec2(type<3.5||type>5.5?1./6.:type<4.5?-.25:.25,0.);
             vec3 nextInk=textureGrad(map,other,dFdx(vMapUv),dFdy(vMapUv)).rgb;
             ink=mix(ink,nextInk,curtain);
           }
           float slope=1.-abs(fract(q.x*2.+q.y*.83-seconds42*.11)*2.-1.);
           float flash=pow(slope,7.);
           ink*=1.+.18*flash;
           if(type>1.5){
             vec2 dotGrid=fract(ix);
             float grid=smoothstep(.011,.18,min(dotGrid.x,dotGrid.y));
             ink*=mix(.79+.21*grid,1.,smoothstep(.29,1.08,length(interval)));
             ink+=.022*flash;
           }
         }
         diffuseColor.rgb=ink+vec3(.004,.006,.008);
       `)
     }
     mat.customProgramCacheKey=()=> 'theatres-42-art-v3'
     return mat
 }
 // Stroke coordinates for the freestanding channel letters above the
 // roofline. The gaps between letters really do show sky and ironwork.
 const glyph={
   A:'002640 1232',B:'00063645433403 3342413000',C:'463606000040',D:'00063645413000',
   E:'46060040 0333',F:'000646 0333',G:'4616050110404323',H:'0006 4046 0343',
   I:'0646 2620 0040',J:'0646413000',K:'0006 460340',L:'060040',M:'0006234640',
   N:'00064046',O:'010516364541301001',P:'00063645443303',Q:'010516364541301001 2240',
   R:'00063645443303 2340',S:'46160504133342413000',T:'0646 2620',U:'060110304146',
   V:'062046',W:'0600224046',X:'0640 0046',Y:'062346 2320',Z:'06460040',
   '2':'05163645430040','4':'360242 3630'
 }
 function toolkit(k,lod){
   const {box:B,rod:R,group:G,T}=k,near=lod===0,far=lod===2
   const emit=k.shared.theatre42Lights??={}
   const glow=c=>{
     if(emit[c])return emit[c]
     const mat=emit[c]=new T.MeshBasicMaterial({color:c,toneMapped:false})
     mat.name='42nd | lamp '+c.toString(16);mat.userData.noShadow=true
     return mat
   }
   const bulb=glow(0xffdd8c),pearl=glow(0xfff4dc),blue=glow(0x768aff)
   const glazing=k.finish('glass')
   const plane=new T.PlaneGeometry(),tmp=new T.Matrix4()
   function picture(id,x,y,z,w,h,mode=0,rotation=0,u=0,U=1,v=0,V=1){
     if(w<=.005||h<=.005)return
     const west=id>=52,mat=west?k.shared.west42Art:k.shared.fortySecondArt
     if(!mat){k.plane(x,y,z,w,h,lit[id%32]);return}
     const [X,Y,W,H]=west?window.West42.cell(id):cell(id),a=plane.attributes.uv
     for(let i=0;i<4;i++)a.setXY(i,mode+(X+2.47+(i%2?U:u)*(W-4.94))/(west?1536:2048),1-(Y+2.47+(i<2?v:V)*(H-4.94))/1024)
     if(id===18||id===19)tmp.makeRotationX(-PI/2)
     else tmp.makeRotationZ(rotation)
     tmp.scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
     k.add(plane,mat,tmp)
   }
   function stroke(x,y,z,X,Y,thick,depth,material){
     const dx=X-x,dy=Y-y
     if(abs(dx)+abs(dy)<.0005)return
     B((x+X)*.5,(y+Y)*.5,z,hypot(dx,dy)+thick*.71,thick,depth,material,0,0,Math.atan2(dy,dx))
   }
   function letters(word,cx,base,z,width,height,thick,body=brass,lit=bulb){
     const pitch=width/word.length,w=pitch*.691
     for(let j=0;j<word.length;j++){
       const x=cx+pitch*(j+.5-word.length*.5)-w*.5
       const key=glyph[word[j]]
       if(!key)continue
       for(const line of key.split(' '))for(let i=2;i<line.length;i+=2){
         const x0=x+Number(line[i-2])*w*.25,y0=base+Number(line[i-1])*height/6
         const x1=x+Number(line[i])*w*.25,y1=base+Number(line[i+1])*height/6
         stroke(x0,y0,z,x1,y1,thick,.208,body)
         if(!far)stroke(x0,y0,z+.122,x1,y1,thick*.391,.037,lit)
       }
     }
   }
   function ring(x,y,z,r,h,t,a=0,b=TAU,material=stone,n=near?18:10){
     const points=[],uv=[],indices=[]
     for(let j=0;j<=n;j++){
       const u=a+(b-a)*j/n,X=cos(u),Y=sin(u),i=j*2
       points.push(x+(r-t)*X,y+(h-t)*Y,z,x+r*X,y+h*Y,z)
       uv.push(j/n,0,j/n,1)
       if(j<n)indices.push(i,i+1,i+3,i,i+3,i+2)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(points,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();k.add(g,material)
   }
   function disc(x,y,z,r,h,mat,a=0,b=TAU,samples){
     const n=samples||(near?24:12),geo=new T.CircleGeometry(1,n,a,b-a)
     k.add(geo,mat,tmp.makeScale(r,h,1).setPosition(x,y,z))
   }
   function lamps(x,y,z,w,n,shade=bulb,diam=.079){
     if(far)return
     const count=near?n:ceil(n*.54)
     for(let j=0;j<count;j++)k.plane(x+w*((j+.5)/count-.5),y,z,diam,diam,shade)
   }
   function cornice(x,y,w,z,d,h,colour,teeth=0){
     B(x,y,z+d*.5,w,h,d,colour)
     if(far)return
     B(x,y+h*.442,z+d+.038,w+.069,h*.171,.112,stone)
     B(x,y-h*.355,z+d+.052,w+.041,h*.262,.113,bronze)
     if(near&&teeth)for(let j=0;j<teeth;j++)B(x+w*((j+.5)/teeth-.5),y-h*.81,z+d*.573,w/teeth*.574,h*.612,d*.782,colour)
   }
   // Sashes, thresholds and pressed kick panels use only the exposed
   // faces. The back of the jamb sits inside the front wall on both
   // the level east block and the stepped bases toward Eighth Avenue.
   const trim=k.section
   function door(x,z,w,h,style=bronze,returning=false,view=0,i=0,n=4){
     if(!near){
       B(x,h*.5,z,w,h,.132,style)
       k.plane(x,h*.553,z+.081,w-.215,h*.748,glazing)
       return
     }
     trim(x,h*.5,z-.067,w,h,.266,style,31)
     if(view){
       const margin=.103/w
       // Retain the street and sky reflection above the cross rail.
       k.plane(x,h*.825,z+.083,w-.19,h*.218,glazing)
       picture(view,x,h*.442,z+.081,w-.174,h*.546,0,0,(i+margin)/n,(i+1-margin)/n)
     }else k.plane(x,h*.553,z+.081,w-.215,h*.748,glazing)
     const metal=view===35?0x836c55:brass,rub=view===35?0xaf9c7d:gold
     for(let s of S){
       trim(x+s*(w*.5-.073),h*.536,z+.117,.073,h*.894,.121,metal,19)
       trim(x+s*(w*.5-.118),h*.55,z+.117,.019,h*.77,.078,rub,19)
     }
     for(const f of [.166,.716,.934])trim(x,h*f,z+.132,w-.184,.067,.134,style,28)
     if(returning){
       trim(x,1.069,z+.171,w-.213,.099,.079,metal,31)
       trim(x,1.073,z+.219,w-.272,.049,.047,silver,31)
     }else{
       const d=x+(view&&i%2?-1:1)*(w*.5-.188)
       B(d,1.216,z+.233,.035,.678,.053,rub)
       for(const Y of [.889,1.541])trim(d,Y,z+.157,.052,.057,.172,metal,31)
     }
     trim(x,.237,z+.116,w-.215,.287,.114,shadow,19)
     trim(x,.243,z+.172,w-.268,.217,.023,metal,31)
     trim(x,.049,z+.125,w-.056,.093,.264,silver,23)
     if(view){
       k.plane(x,.335,z+.189,w-.319,.012,rub)
       // Flag narrow stile hinges and the top door closer at the wall.
       const d=x+(i%2?1:-1)*(w*.5-.071)
       for(const Y of [.406,h-.36])trim(d,Y,z+.183,.042,.143,.038,bronze,19)
       trim(x+.087,h-.082,z+.122,w*.378,.075,.124,shadow,31)
     }
   }
   function casework(x,y,z,w,h,id,metal=brass,mode=0){
     // z is the front face of the lit sheet. Give it a proper reveal,
     // two narrow cover rails, dark returns and the tiny case lock.
     if(!near){
       B(x,y,z-.107,w+.115,h+.087,.172,bronze)
       picture(id,x,y,z,w,h,mode)
       return
     }
     trim(x,y,z-.213,w+.148,h+.168,.394,shadow,31)
     picture(id,x,y,z,w,h,mode)
     for(let s of S){
       trim(x+s*(w*.5+.037),y,z+.011,.067,h+.122,.086,metal,19)
       trim(x,y+s*(h*.5+.042),z+.016,w+.148,.078,.105,metal,28)
       k.plane(x+s*(w*.5+.017),y,z+.061,.01,h+.071,stone)
     }
     trim(x,y+h*.5+.098,z+.044,w+.181,.038,.172,bronze,31)
     k.plane(x,y+h*.5+.121,z+.109,w+.089,.02,bulb)
     trim(x+w*.317,y-h*.5-.047,z+.071,.068,.023,.036,iron,31)
   }
   function mat(id,z,w,d){
     // The two historic portals lie on the level 15.72 m sidewalk.
     // Keep the painted rubber below the sill and the doors free.
     if(!near)return
     trim(0,.007,z,w,.024,d,0x272426,31)
     picture(id,0,.023,z,w-.059,d-.05)
   }
   function opening(x,y,z,w,h,tone=bronze,arched=false,light=false){
     // y is the stone sill. Lintel and arch mouldings have independent
     // depths so a grazing view retains both the dark reveal and the lip.
     const r=w*.5,Y=y+h,core=r-.091
     B(x,y+h*.5,z,w+.145,h+.095,.135,tone)
     k.plane(x,y+h*.5,z+.084,w-.187,h-.141,light?pearl:glazing)
     if(arched){
       disc(x,Y,z+.031,r+.072,r+.072,tone,0,PI)
       disc(x,Y,z+.077,core,core,glazing,0,PI)
       ring(x,Y,z+.193,r+.165,r+.165,.144,0,PI,sand)
       if(near)ring(x,Y,z+.214,r+.034,r+.034,.046,0,PI,bronze)
     }else B(x,Y+.038,z+.131,w+.154,.132,.252,tone)
     B(x,y-.041,z+.144,w+.269,.159,.37,tone)
     if(!far){
       for(let s of S)B(x+s*(r+.04),y+h*.497,z+.133,.106,h+.157,.201,tone)
       B(x,y+h*.583,z+.148,w-.091,.046,.118,tone)
       if(near)B(x,y+h*.52,z+.155,.032,h*.991,.099,tone)
     }
   }
   function marquee(w,y,d,h,id,sideId,body=shadow,topper=false){
     B(0,y,d*.5,w,h,d,body)
     picture(id,0,y,d+.037,w-.169,h-.147,1)
     if(!far){
       for(let s of S){
         G(s*(w/2+.028),0,d*.5,s*PI*.5,()=>{
           picture(sideId,0,y,.014,d-.094,h-.189,1)
           for(let z of S)B(0,y+z*h*.5,.026,d+.211,.072,.103,brass)
           if(near)for(let j of S)lamps(0,y+j*(h*.5-.026),.093,d-.119,ceil(d/.217))
         })
         B(0,y+s*h*.5,d+.097,w+.183,.111,.112,brass)
         lamps(0,y+s*h*.5,d+.163,w+.023,ceil(w/.165),bulb,.077)
         R(s*w*.393,y+h*.5,d*.843,s*w*.356,y+h+.879,.434,.032,iron,6)
       }
       B(0,y-h*.5-.044,d*.487,w-.052,.084,d-.138,bronze)
       if(near)for(let j=0;j<4;j++)B(0,y-h*.5-.092,(j+.674)*d*.231,w-.293,.024,.054,pearl)
       if(topper)for(let j=-1;j<=1;j++)B(j*w*.371,y+h*.66,d*.421,.159,.634,.692,steel)
     }
   }
   return {B,R,G,near,far,bulb,pearl,blue,glazing,picture,letters,ring,disc,lamps,cornice,door,casework,mat,opening,marquee,stroke}
 }
 // Keep each mid-distance facade together. CitySurvey already meters
 // those in sets of three. Near facades can split into smaller pieces.
 function compose(k,lod,...parts){
   if(lod===0)k.phases(...parts)
   else for(const draw of parts)draw()
 }
 // New Victory. The two masonry stairs share a landing. Their outside
 // stringers, handrails, lanterns and playable surfaces use the same pitch.
 const vRise=4.575,vOuter=9.81,vInner=4.46,vSteps=27,vFront=2.132
 function victoryAccess(k,b,site){
   if(!b.members['1024685'])return
   const row=k.cityRows.get('1024685')[10],X=(row[2]+row[4])*.005,Z=(row[3]+row[5])*.005,
     dx=row[4]-row[2],dz=row[5]-row[3],len=hypot(dx,dz),c=dx/len,s=-dz/len
   const base=k.height(X+.22*s,Z+.22*c),x0=X-b.x,z0=Z-b.z
   site.walk=(x,z,eye)=>{
     if(abs(x-x0)>11||abs(z-z0)>3.1)return null
     const u=abs((x-x0)*c-(z-z0)*s),v=(x-x0)*s+(z-z0)*c
     if(u>10.514||v<.17||v>2.487)return null
     if(u>vOuter||v>vFront)return base+.015
     if(u<vInner)return eye>base+3.22?base+vRise:base+.015
     return base+max(1,ceil((vOuter-u)/(vOuter-vInner)*vSteps))*vRise/vSteps
   }
   site.block=(x,z,eye)=>{
     if(abs(x-x0)>11||abs(z-z0)>3.1)return false
     const u=abs((x-x0)*c-(z-z0)*s),v=(x-x0)*s+(z-z0)*c
     if(u>vOuter+.211||v<0||v>vFront+.266)return false
     const onStair=u>vInner-.128
     if(onStair||eye>base+3.22)return v<(u<2.61?.974:.508)||(v>vFront-(u>vOuter-.5?.476:.328))
     return v<(u>3.51?1.842:.713)
   }
 }
 function victory(k,f,lod){
   const {B,R,G,near,far,bulb,blue,pearl,glazing,opening,picture,lamps,letters,stroke,disc,ring,cornice,casework,door}=toolkit(k,lod)
   const H=vRise,J=vInner,L=vOuter,N=vSteps,Q=vFront,tread=(L-J)/N,rise=H/N
   const walnut=0x624435,bark=0x4d372d,ash=0x946d59,limestone=k.finish('limestone'),plinth=k.finish('brownstone')
   function pediment(x,y,z,r,h,tone){
     for(const s of S)stroke(x+s*r,y,z,x,y+h,.137,.257,tone)
     B(x,y-.012,z+.024,r*2+.13,.187,.313,tone)
     if(near){
       for(let i=1;i<5;i++)B(x,y+h*.163*i,z-.127,r*(1.81-i*.333),h*.171,.287,walnut)
       B(x,y-.163,z+.13,1.881*r,.084,.182,ash)
     }
   }
   function shell(){
     B(0,12.513,.081,f.w-.093,14.014,.211,limestone)
     B(0,2.768,.068,f.w-.111,5.604,.19,plinth)
     for(const [y,dep,h,col,teeth] of [[5.517,.394,.251,walnut,0],[14.262,.418,.33,bark,0],[17.938,.543,.206,walnut,0],[18.834,.946,.656,bark,21],[19.39,1.06,.258,ash,0]]){
       cornice(0,y,f.w-.1,.092,dep,h,col,teeth)
     }
     B(0,5.756,.451,f.w-.269,.047,.069,blue)
     for(const s of S){
       const x=s*10.338
       B(x,11.96,.341,.211,12.536,.247,bark)
       B(x,11.905,.507,.058,12.317,.054,blue)
       for(const dx of [3.004,5.017,7.013,9.026]){
         const X=s*dx
         opening(X,14.859,.294,1.084,1.544,sand,true)
         B(X,17.537,.486,.211,.292,.302,walnut)
         B(X,17.711,.542,.337,.112,.373,ash)
         if(near)B(X+.94,16.08,.252,.139,3.403,.194,stone)
       }
       for(const dx of [4.993,9.021]){
         const X=s*dx
         opening(X,11.331,.287,.732,1.313,walnut)
         B(X,12.826,.562,.306,.289,.266,bark)
         B(X,12.959,.64,.417,.113,.254,ash)
         disc(X,9.82,.283,.457,.479,bark)
         ring(X,9.82,.349,.44,.455,.148,0,TAU,walnut)
         disc(X,9.82,.422,.277,.301,glazing)
         if(near){
           ring(X,9.82,.397,.307,.342,.069,0,TAU,ash)
           for(const d of S)B(X,9.82+d*.522,.311,.276,.262,.213,bark,0,0,.764)
         }
       }
       opening(9.041*s,6.683,.298,1.023,1.491,walnut)
       pediment(9.041*s,8.31,.517,.699,.337,bark)
       // Narrow purple blades stand perpendicular to the street.
       G(x,0,.275,0,()=>{
         B(0,13.89,.711,.207,7.662,1.387,0x442452)
         B(0,13.895,1.438,.214,7.786,.091,0x59378f)
         for(const t of S)G(t*.129,0,.734,t*PI*.5,()=>{
           picture(1,0,13.89,0,7.59,1.178,1,-PI*.5)
           B(0,13.89,-.049,1.271,7.781,.036,brass)
         })
       })
     }
     B(0,16.314,.244,3.102,3.022,.196,walnut)
     opening(0,15.164,.394,1.199,1.563,sand,true)
     ring(0,16.319,.619,1.409,1.412,.186,0,TAU,ash,near?36:20)
     if(near)for(let n=0;n<24;n++){
       const a=n*TAU/24
       B(cos(a)*1.379,16.319+sin(a)*1.386,.685,.277,.105,.145,walnut,0,0,a+.606)
     }
     opening(0,11.341,.307,1.437,1.323,walnut)
     // Purple and yellow theatre pennant, visible from both directions.
     G(0,0,1.22,0,()=>{
       B(0,12.209,-.334,.126,.161,1.568,iron)
       R(-.188,12.137,0,.188,12.137,0,.987,0xedb326,near?32:14)
       for(let s of S)G(s*.218,0,0,s*PI*.5,()=>{
         disc(0,12.137,.025,.957,.957,bulb)
         for(let d of S)stroke(d*(d>0?.78:.557),12.527+(d>0?.757:0),.081,-.121,11.769,.216,.079,0x583696)
       })
     })
     for(const y of [19.984,21.606])B(0,y,.063,16.372,.095,.112,steel)
     for(let i=-3;i<=3;i++){
       B(i*2.45,20.578,.037,.112,2.358,.133,steel)
       R(i*2.45,21.771,.025,i*2.45,19.602,-1.59,.042,steel,5)
     }
     letters('NEW VICTORY',0,19.944,.384,17.831,2.081,.207,brass,bulb)
   }
   function entrances(){
     // Historic threshold apron. The terrain grid beside the frontage
     // sits at carriageway level until the registered sidewalk starts.
     B(0,-.103,1.219,f.w-.068,.236,2.536,k.finish('concrete'))
     if(near){
       for(let i=-10;i<=10;i++)k.section(i*1.01,.017,1.316,.015,.005,2.277,bronze,31)
       for(let i of [1.258,2.431])B(0,.02,i,21.017,.006,.014,bronze)
     }
     B(0,6.754,.25,4.142,4.418,.226,bark)
     for(let j=-1.5;j<=1.51;j++){
       door(j*1.114,.401,1.109,2.613,bronze,false,32,j+1.5)
       G(j*.892,H,.09,0,()=>door(0,.352,.883,2.757,brass,false,35,j+1.5))
     }
     B(0,7.89,.391,3.78,.634,.159,bronze)
     for(let s of S){
       B(s*.934,7.893,.547,1.533,.501,.172,glazing)
       for(let dx of [.087,1.861]){
         B(s*dx,H+1.921,.589,.143,3.864,.327,walnut)
         B(s*dx,H+1.937,.778,.075,3.751,.108,bronze)
       }
       B(s*2.156,6.615,.577,.434,4.37,.62,walnut)
       for(const Y of [4.795,8.183])B(s*2.156,Y,.701,.524,.321,.672,ash)
       for(let dx of [2.431,3.604])B(s*dx,1.491,.311,.272,3.042,.261,bark)
       casework(s*3.015,1.731,.404,.763,1.395,s>0?40:41,bronze)
       G(s*(J+.121),0,Q+.154,0,()=>{
         B(0,1.754,.019,.208,3.414,.191,walnut)
         B(0,1.748,.134,1.146,1.786,.135,brass)
         B(0,1.737,.223,1.089,1.681,.078,bark)
         casework(0,1.749,.294,.984,1.551,s>0?41:42,brass)
       })
     }
     if(!near)picture(2,0,2.799,.268,2.951,.284,1)
     cornice(0,8.602,4.724,.284,.782,.36,walnut,17)
     pediment(0,8.954,.78,2.284,.847,bark)
     disc(0,9.181,1.01,.405,.409,ash)
     ring(0,9.181,1.082,.391,.396,.075,0,TAU,bronze)
     if(near){
       for(let s of S)for(let j=1;j<=5;j++)B(s*(j*.294+.25),9.091,.916,.169,.263,.217,walnut,0,0,-s*.541)
       for(let j=0;j<8;j++)B(0,.326+j*.638,.187,f.w-.26,.022,.033,bark)
     }
     B(0,3.349,1.137,J*2+.087,.376,2.212,bark)
     B(0,3.959,1.004,J*2-.099,.902,2.043,plinth)
     B(0,4.438,1.123,J*2+.14,.275,2.168,ash)
     B(0,3.895,2.219,J*2+.252,.881,.577,walnut)
     picture(0,0,3.922,2.537,J*2-.191,.693,1)
     for(let s of S){
       B(0,3.899+s*.439,2.472,J*2+.302,.089,.272,brass)
       lamps(0,3.899+s*.439,2.631,J*2,near?55:24)
       G(s*(J+.167),0,1.866,s*PI*.5,()=>picture(3,0,3.899,.027,1.25,.481,1))
     }
     if(near){
       for(let j=0;j<3;j++)k.section(0,3.12,.527+j*.651,6.897,.069,.076,pearl,27)
       k.section(0,2.867,.361,4.662,.507,.284,walnut,31)
       picture(2,0,2.852,.534,3.497,.347,1)
       for(const s of S){
         k.section(s*2.491,1.495,.432,.224,3.121,.226,bronze,19)
         k.section(s*2.491,.338,.499,.314,.654,.228,ash,23)
         k.section(s*2.477,2.936,.525,.326,.404,.258,ash,31)
         k.section(s*2.394,1.618,.567,.032,2.137,.045,brass,19)
       }
     }
   }
   function lantern(x,y,z){
     B(x,y+.412,z,.278,.842,.313,bark)
     B(x,y+.858,z,.391,.139,.386,ash)
     B(x,y+1.012,z,.253,.182,.258,iron)
     R(x,y+1.084,z,x,y+2.619,z,.071,iron,6)
     R(x,y+2.431,z,x,y+2.6,z,.121,bronze,6)
     const globe=(X,Y,Z)=>{
       const t=k.shared.victoryOrb??=new k.T.SphereGeometry(1,7,4)
       k.add(t,pearl,new k.T.Matrix4().makeScale(.148,.158,.148).setPosition(X,Y,Z))
     }
     globe(x,y+2.711,z)
     if(!near)return
     for(let n=0;n<4;n++){
       const a=n*PI*.5+.29,X=x+cos(a)*.376,Z=z+sin(a)*.376
       R(x,y+1.751,z,X,y+1.971,Z,.033,iron,5)
       R(X,y+1.953,Z,X,y+2.288,Z,.043,iron,5)
       R(X,y+2.237,Z,X,y+2.354,Z,.093,bronze,6)
       R(x,y+2.227,z,X,y+2.213,Z,.024,iron,5)
       globe(X,y+2.438,Z)
     }
   }
   function stairs(){
     for(const s of S){
       for(let j=0;j<N;j++){
         const x=s*(L-(j+.5)*tread),h=(j+1)*rise
         // The inner riser and underside are buried inside the stair.
       // Keep the exposed outward riser, tread and both side faces.
       k.section(x,(h-.262)*.5,1.098,tread,h+.262,1.994,plinth,
         52|(s>0?1:2)|(j===N-1?3:0))
         if(near){
           k.section(x+s*.012,h-.041,1.122,tread+.026,.093,1.823,stone,55)
           k.section(x+s*(tread*.5+.016),h-.05,1.123,.026,.038,1.795,walnut,s>0?61:62)
         }
       }
       stroke(s*L,.173,Q,s*J,H+.014,.214,.237,walnut)
       stroke(s*L,.289,Q+.043,s*J,H+.177,.118,.239,ash)
       for(const z of near?[.394,Q]:[Q]){
         for(const d of [.252,1.135]){
           stroke(s*L,d+.114,z,s*J,d+H-.054,d>1?.067:.046,.081,iron)
           if(d>1&&near)stroke(s*L,d+.163,z,s*J,d+H-.005,.043,.053,bronze)
         }
         const n=near?34:14
         for(let j=0;j<n;j++){
           const t=(j+.417)/n
           k.section(s*(L-(L-J)*t),H*t+.628,z,.029,1.056,.032,iron,51)
         }
       }
       lantern(s*(L-.167),.222,Q+.07)
       for(let d of [2.201,4.411])lantern(s*d,H-.032,Q+.036)
     }
     for(let y of [H+.162,H+1.049])B(0,y,Q,J*2,.069,.072,iron)
     const n=near?56:26
     for(let j=0;j<n;j++)k.section(J*((j+.472)*2/n-1),H+.601,Q,.029,.958,.041,iron,51)
   }
   compose(k,lod,shell,entrances,stairs)
 }
 // The old Lyric arch is one narrow, taller-than-it-looks entrance.
 // A concert lyre takes the place of the changing production sculpture.
 function lyric(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,picture,ring,disc,lamps,cornice,door,casework,mat,opening,stroke}=toolkit(k,lod)
   const slate=0x271f23,sienna=0x836551,chalk=0xd5c4a7,umber=0x52453f
   const recess=k.finish('limestone')
   function rosette(x,y,r,z){
     // Short relief petals retain the same concentric profiles.
     // Use fewer angular samples below the size of a hand.
     const n=r>.3?20:13
     disc(x,y,z,r,r,sienna,0,TAU,n)
     ring(x,y,z+.024,r,r,r*.237,0,TAU,stone,near?n:10)
     if(near){
       ring(x,y,z+.047,r*.654,r*.654,r*.159,0,TAU,cream,n-2)
       for(let i=0;i<4;i++){
         const a=(i+.37)*PI*.5
         k.section(x+r*.473*cos(a),y+r*.47*sin(a),z+.066,r*.81,r*.318,.091,chalk,31,0,0,a)
       }
       disc(x,y,z+.132,r*.253,r*.253,bronze,0,TAU,n-3)
     }
   }
   function front(){
     B(0,6.747,.042,f.w-.029,13.636,.317,recess)
     B(0,12.685,-.393,f.w-.063,1.609,.748,sienna)
     B(0,7.643,.235,3.645,4.602,.156,slate)
     k.plane(0,7.642,.329,3.16,4.217,glazing)
     disc(0,9.817,.333,1.821,1.827,slate,0,PI)
     disc(0,9.817,.37,1.609,1.611,glazing,0,PI)
     for(const [r,t,z,tone] of [[2.444,.231,.329,stone],[2.256,.156,.379,sienna],[2.105,.112,.426,cream],[2.014,.171,.452,bronze],[1.907,.097,.497,slate]]){
       ring(0,9.817,z,r,r,t,0,PI,tone,near?32:16)
       for(let s of S)B(s*(r-.499*t),7.822,z-.071,t,4.042+(r-2.014)*.164,.142,tone)
     }
     for(let j=-2;j<=2;j++){
       const a=(j+3)*PI/6
       stroke(0,9.817,.533,1.621*cos(a),9.817+1.621*sin(a),.053,.052,slate)
     }
     B(0,9.816,.559,3.325,.127,.092,slate)
     ring(0,9.817,.683,.568,.561,.145,0,PI,slate)
     for(let s of S){
       B(s*2.719,8.616,.314,.634,7.756,.219,sand)
       B(s*2.719,8.633,.398,.458,7.547,.147,chalk)
       B(s*.854,7.777,.417,.143,3.972,.145,umber)
       B(s*.854,7.671,.539,.107,3.846,.131,bronze)
       B(0,7.914+.983*s,.613,3.547,.099,.105,slate)
       for(let y of [8.513,9.747,10.987,12.121]){
         B(s*2.721,y,.46,.642,.171,.243,stone)
         B(s*2.719,y-.119,.498,.57,.087,.218,sienna)
       }
       if(near){
         for(let j=0;j<11;j++)rosette(s*2.718,5.351+j*.582,.228,.506)
         for(let j=0;j<6;j++)B(s*2.887,1.942+j*.617,.238,.603,.021,.117,sienna)
       }
       B(s*2.828,12.219,.585,.821,.391,.417,stone)
       B(s*2.828,12.448,.713,.873,.113,.437,chalk)
       B(s*2.613,12.864,.718,1.12,.112,.122,bulb)
     }
     cornice(0,12.611,f.w-.048,.217,.619,.243,sienna,21)
     cornice(0,13.493,f.w-.038,.163,.474,.218,stone)
     B(0,13.054,.282,f.w-.244,.634,.193,0x74857c)
     for(let j=-6;j<=6;j++)rosette(j*.457,13.064,.178,.399)
     rosette(0,12.122,.568,.91)
     ring(0,13.726,.624,.587,.587,.129,0,TAU,0x76867b,24)
     if(near){
       for(let s of S){
         for(let j=0;j<3;j++)rosette(s*(1.016+j*.437),11.984-j*.188,.183,.611)
         for(let j=0;j<2;j++)B(s*(1.038+j*.814),12.487,.934,.595,.083,.143,bulb)
       }
     }
   }
   function lyre(){
     for(let s of S){
       B(s*1.535,8.366,1.098,.107,.163,1.538,iron)
       B(s*1.136,7.231,1.045,.096,.122,1.374,iron)
       for(let i=0;i<5;i++){
         stroke(s*(.622+i*.078),8.161+i*.107,1.372+i*.09,s*(1.376+i*.176),10.481-.413*i,.188,.128,0x41354b)
         stroke(s*(.683+i*.08),8.227+i*.103,1.45+i*.09,s*(1.359+i*.176),10.449-.416*i,.041,.029,gold)
       }
     }
     disc(0,8.351,1.784,1.323,1.324,slate)
     for(let i=0;i<4;i++)ring(0,8.343,1.858+i*.052,1.336-i*.069,1.336-i*.069,.057,0,TAU,i%2?bronze:brass,near?45:24)
     // Custom gilded instrument with separate strings and two scrolls.
     ring(0,8.217,2.087,.763,.651,.131,PI,TAU,brass)
     for(let s of S){
       stroke(s*.691,8.214,2.094,s*.519,8.872,.132,.096,gold)
       ring(s*.63,8.886,2.156,.192,.191,.092,0,TAU,brass)
       disc(s*.641,8.895,2.189,.068,.068,bulb)
     }
     B(0,8.821,2.161,1.175,.104,.091,gold)
     B(0,7.589,2.167,.927,.12,.092,gold)
     for(let j=-2;j<=2;j++)B(.157*j,8.198,2.113,.023,1.168,.025,bulb)
   }
   function street(){
     B(0,1.88,.269,4.047,3.812,.193,slate)
     for(let j=0;j<4;j++)door((j-1.5)*.884,.399,.877,2.614,umber,true,35,j)
     mat(18,1.077,3.671,.788)
     if(near){
       k.section(0,2.663,.512,3.669,.091,.262,bronze,31)
       k.section(0,3.662,.479,3.949,.213,.254,umber,31)
       picture(5,0,3.67,.619,3.589,.144)
     }
     for(let s of S){
       B(s*.956,3.132,.398,1.658,.814,.132,umber)
       picture(34,s*.956,3.142,.484,1.513,.711,1)
       casework(s*2.369,1.86,.517,.727,1.947,44,0x926d40)
       R(s*2.46,4.781,2.543,s*2.525,6.174,.427,.029,iron,6)
     }
     B(0,4.464,1.642,5.892,1.03,3.092,slate)
     for(let s of S){
       B(0,4.469+s*.482,3.197,6.026,.11,.218,brass)
       lamps(0,4.469+s*.482,3.318,5.97,38,bulb,.072)
       G(s*2.993,0,1.583,s*PI/2,()=>{
         picture(4,0,4.47,.031,2.874,.719,1)
         for(let d of S){
           B(0,4.467+d*.481,.013,3.162,.082,.129,bronze)
           lamps(0,4.467+d*.481,.089,3.083,17)
         }
       })
       // The folded parapet presents a readable face to each approach.
       G(s*1.266,0,2.849,s*.463,()=>{
         B(0,5.749,.013,2.818,1.419,.121,slate)
         picture(34,0,5.773,.089,2.764,1.344,1)
         if(near)for(let j of S)B(j*1.406,5.738,.072,.052,1.492,.145,bronze)
       })
     }
     picture(14,0,4.463,3.233,3.778,.448,1)
     for(const s of S)for(const a of [2.173,2.674]){
       const x=a*s
       disc(x,4.464,3.217,.093,.093,bulb,0,TAU,11)
       for(let t of [0,PI/2])k.section(x,4.471,3.261,.311,.029,.029,pearl,31,0,0,t)
     }
     if(near)for(const s of S){
       // Brass reveals and a split stone plinth either side of the
       // poster cases. Side trims sit behind the banner projection.
       k.section(s*1.917,1.868,.428,.132,3.762,.241,bronze,19)
       k.section(s*1.926,1.868,.568,.041,3.703,.068,brass,19)
       k.section(s*2.614,.215,.33,1.102,.485,.337,sienna,23)
       k.section(s*2.616,.493,.361,1.119,.109,.397,stone,31)
       k.section(s*2.601,3.478,.331,1.087,.247,.276,sand,31)
       k.section(s*2.423,3.099,.353,.895,.077,.336,bronze,31)
       k.plane(s*2.426,3.055,.493,.763,.032,bulb)
     }
     B(0,3.906,1.584,5.818,.089,2.954,bronze)
     if(near){
       for(let j=-2;j<=2;j++)k.section(j*1.102,3.84,1.648,.087,.052,2.767,pearl,27)
       for(let j=-2.5;j<=2.5;j++)for(let i=1;i<=6;i++)
         k.plane(j*.931,3.851,.531+i*.372,.102,.101,bulb,0,PI/2)
     }
   }
   compose(k,lod,front,lyre,street)
 }
 // The New Amsterdam office wing (1903) is only three bays wide.
 // Clock, torpedo blade and canopy are freestanding steelwork.
 function amsterdam(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,picture,ring,disc,lamps,cornice,casework,mat,door,opening,stroke,letters}=toolkit(k,lod)
   const facade=k.finish('limestone'),limestone=0xbbb3a5,ivory=0xdad4c8,
     gunmetal=0x37393b,umber=0x594232,cabinet=0xe4e1cf,chrome=0xb7bfc0,edge=0x777f81
   const neon=k.shared.amsterdamRed??=new k.T.MeshBasicMaterial({color:0xff512d,toneMapped:false})
   const w=f.w-.025
   function tower(){
     B(0,14.951,.036,w,30.003,.281,facade)
     for(let floor of [0,1,2,3,4]){
       const y=[11.543,14.741,17.918,21.199,25.521][floor]
       for(let i=-1;i<=1;i++)opening(i*1.762,y,.31,1.282,floor===3?2.578:1.963,limestone,floor===4)
       if(floor===4||floor===3)for(let i=-1.5;i<=1.51;i++){
         B(i*1.763,y+1.231,.417,.323,3.161,.212,ivory)
         B(i*1.763,y+2.641,.514,.43,.292,.356,limestone)
         if(near)for(let s of S)B(i*1.763+s*.184,y+2.665,.666,.173,.157,.108,stone,0,0,.79)
       }
     }
     for(let [y,z,d,h,tone,n] of [[10.887,.157,.546,.33,limestone,22],[20.652,.188,.367,.207,stone,0],[24.779,.181,.608,.415,limestone,21],[28.734,.202,.634,.404,ivory,18],[29.704,.241,.452,.291,limestone,0]]){
       cornice(0,y,w,z,d,h,tone,n)
     }
     for(let s of S){
       B(s*2.879,5.354,.333,.718,10.791,.47,limestone)
       if(near)for(let j=0;j<14;j++)B(s*2.879,.419+j*.732,.537,.692,.664,.194,facade)
     }
     B(0,6.864,.226,4.852,5.414,.207,umber)
     k.plane(0,6.83,.368,4.614,5.26,glazing)
     disc(0,9.439,.379,2.391,1.014,glazing,0,PI)
     ring(0,9.439,.568,2.655,1.271,.318,0,PI,limestone)
     ring(0,9.439,.617,2.312,.96,.163,0,PI,umber)
     for(let j=-2;j<=2;j++)B(j*.769,7.073,.501,.096,5.889,.128,bronze)
     for(let y of [8.618,9.447])B(0,y,.573,4.77,.126,.184,bronze)
     for(let s of S){
       B(s*2.362,6.581,.401,.226,5.917,.31,umber)
       B(s*2.059,6.648,.669,.183,5.947,.186,brass)
       for(let y of [7.283,9.446])B(s*2.059,y,.754,.306,.19,.261,bronze)
     }
   }
   function clock(){
     const Y=18.821
     // Folded sheet, rounded street end, chrome flutes on three faces.
     B(0,12.491,1.586,.899,12.175,2.423,cabinet)
     R(0,6.482,2.761,0,18.186,2.761,.459,chrome,near?28:14)
     for(let j=0;j<11;j++){
       const y=6.832+j*1.043
       R(0,y,2.761,0,y+.116,2.761,.527,edge,near?20:12)
       R(0,y+.048,2.761,0,y+.086,2.761,.536,pearl,near?18:12)
       B(0,y+.047,2.287,1.037,.095,1.071,chrome)
     }
     B(0,Y,1.823,1.061,2.525,2.552,edge)
     B(0,Y+.024,1.832,1.111,2.292,2.334,ivory)
     B(0,Y+1.28,1.838,1.195,.148,2.714,chrome)
     for(let s of S){
       R(s*2.447,10.511,.423,s*.422,6.466,2.828,.035,gunmetal,5)
       G(s*.567,0,1.823,s*PI/2,()=>{
         B(0,Y,.022,2.229,2.154,.074,0xcdd7d0)
         if(near)for(let j=0;j<12;j++){
           const a=j*PI/6
           B(sin(a)*.854,Y+cos(a)*.854,.092,j%3?.051:.077,j%3?.125:.202,.051,gunmetal,0,0,-a)
         }
         stroke(0,Y,.112,-.424,Y+.381,.107,.068,gunmetal)
         stroke(0,Y,.163,.639,Y+.313,.083,.056,gunmetal)
         disc(0,Y,.214,.093,.092,bronze)
         letters('NEW',-.454*s,17.094,.022,.956,.351,.063,gunmetal,bulb)
         const title='AMSTERDAM'
         for(let j=0;j<title.length;j++){
           const y=16.045-j*1.106
           letters(title[j],-.411*s,y,.054,1.086,.776,.139,crimson,neon)
         }
       })
     }
   }
   function canopy(){
     const D=3.876,W=7.722,H=2.448,Y=5.262
     B(0,Y,D*.5,W,H,D,0x321b5a)
     picture(33,0,Y+.081,D+.035,W-.216,H-.588,2)
     picture(6,0,Y-.873,D+.043,W-.198,.274,1)
     for(let s of S){
       const y=Y+s*(H*.5-.088)
       B(0,y,D+.067,W+.161,.271,.188,bronze)
       if(near)for(let j of [-1,0,1])lamps(0,y+j*.086,D+.176,W+.066,65,j===0?pearl:bulb,.057)
       else lamps(0,y,D+.172,W+.066,42,bulb,.112)
       G(s*(W*.5+.049),0,D*.5,s*PI*.5,()=>{
         picture(33,0,Y+.08,.033,D-.138,H-.577,2)
         picture(6,0,Y-.863,.039,D-.133,.276,1)
         for(let d of S){
           B(0,Y+d*(H*.5-.092),.084,D+.08,.264,.142,bronze)
           for(let j of near?[-1,0,1]:[0])lamps(0,Y+d*(H*.5-.092)+j*.086,.17,D+.032,34,bulb,near?.061:.113)
         }
       })
       R(s*.469,10.883,.646,s*(W*.5-.399),6.497,D-.433,.042,iron,5)
     }
     B(0,3.954,D*.5,W-.102,.173,D-.026,umber)
     for(let j=0;j<(near?5:2);j++){
       const y=3.842-j*.016,x=W*.5-.215-j*.19,z=.257+j*.227
       for(let s of S){
         B(s*x,y,D*.5,.062,.045,D-z*2,j%2?pearl:bulb)
         B(0,y,D*.5+s*(D*.5-z),x*2,.048,.058,j%2?pearl:bulb)
       }
     }
     for(let s of S){
       B(s*1.788,3.551,D-.624,.032,.655,.038,brass)
       B(s*1.943,3.467,D-.602,.068,.744,.107,gold)
     }
     B(0,3.494,D-.619,3.871,.643,.153,0x2f153b)
     picture(7,0,3.506,D-.496,3.721,.555,1)
     G(0,0,D-.724,PI,()=>picture(3,0,3.504,.048,3.735,.538,1))
   }
   function entrance(){
     B(0,1.967,.264,5.147,3.984,.214,umber)
     for(let j=0;j<4;j++)door((j-1.5)*1.097,.476,1.082,2.61,brass,false,32,j)
     mat(19,1.221,4.364,.864)
     if(near){
       k.section(0,2.703,.426,4.452,.118,.157,brass,31)
       k.section(0,3.333,.429,4.481,.096,.187,brass,31)
       k.section(0,3.623,.408,4.384,.444,.137,0x2f1e24,31)
       for(let j=-5;j<=5;j++){
         const x=j*.379
         k.section(x,3.628,.492,.039,.401,.054,bronze,19)
         k.plane(x,3.657,.535,.104,.091,bulb)
       }
     }
     picture(6,0,3.011,.428,4.172,.557,1)
     for(let s of S){
       const x=s*2.81
       casework(x,1.799,.771,.703,1.544,43,bronze,1)
       if(near){
         B(x,1.195,.873,.845,.084,.116,brass)
         B(x,2.736,.782,.927,.102,.193,bulb)
         for(let j=0;j<3;j++)B(s*(2.197+j*.09),1.824,.607,.056,3.672,.091,brass)
       }
     }
   }
   function returnWall(){
     if(!near)return
     // The surveyed flank turns back 6.86 m before the recessed corner
     // of Five Times Square. Build all the way to the first return,
     // stopping clear of the neighboring doors and the top canopy.
     const end=PI/2+Math.atan2(2.03,31.51)-f.ry
     G(-f.w*.5,0,0,end,()=>{
       const x=-3.031,width=5.984
       const C=k.section
       C(x,7.056,.026,width,14.242,.103,facade,31)
       C(x,.289,.081,width,.731,.124,0x746251,23)
       C(x,.694,.109,width,.103,.145,limestone,31)
       for(let i=0;i<7;i++){
         const a=x+.802*(i-3)
         C(a,.331,.145,.782,.567,.036,0x615a52,19)
       }
       for(let i=0;i<5;i++){
         const y=1.023+i*.638
         C(x,y,.079,width-.067,.617,.091,i%2?0xb1a68e:limestone,31)
         k.plane(x,y-.315,.088,width-.129,.012,0x574b39)
       }
       // Thin bronze poster vitrines. Recess the boxes back into the
       // flank wall so their outward face never extends into the path.
       for(let i=0;i<3;i++){
         const a=x+(i-1)*1.462
         casework(a,1.967,.162,1.067,1.763,[43,46,45][i],bronze)
         C(a,3.316,.173,1.356,.198,.112,umber,31)
         picture(i===1?3:6,a,3.317,.245,1.239,.138)
       }
       C(x,3.721,.142,width+.092,.161,.244,limestone,31)
       C(x,3.868,.148,width+.132,.139,.266,umber,31)
       C(x,4.399,.133,width-.118,.955,.264,0x321333,31)
       picture(6,x,4.408,.289,5.367,.622,1)
       for(const s of S){
         C(x,4.381+s*.486,.241,width-.136,.067,.182,brass,31)
         lamps(x,4.379+s*.478,.346,width-.143,36,bulb,.046)
       }
       // Bolted rails, wing lights and a tall programme board are part
       // of the theatre return. The skyward termination remains open.
       C(x,9.197,.171,width-.27,8.312,.268,0x331c42,31)
       picture(43,x,9.176,.333,width-.531,8.059,1)
       for(let s of S){
         C(x+s*2.807,9.212,.296,.113,8.377,.141,bronze,31)
         C(x,9.194+s*4.197,.246,width-.191,.163,.339,brass,31)
         C(x+s*2.671,1.992,.119,.284,3.483,.105,0x92826b,19)
       }
       for(let j=-1;j<=1;j++){
         const X=x+j*1.875
         R(X,13.486,.367,X,13.671,1.123,.034,steel,6)
         B(X,13.698,1.124,.627,.281,.274,iron,0,.38)
         k.plane(X,13.545,1.053,.592,.197,bulb,0,1.964)
       }
       for(let y of [14.14,20.557,24.61])C(x,y,.067,width,.221,.231,limestone,31)
       for(const X of [-.312,-5.887]){
         C(X,17.344,.054,.203,16.944,.169,limestone,19)
         C(X,17.273,.148,.033,16.729,.047,bronze,19)
       }
     })
   }
   compose(k,lod,tower,clock,canopy,entrance,returnWall)
 }
 function annex(k,f,lod){
   const {B,R,near,bulb,picture,lamps,door,casework}=toolkit(k,lod)
   const w=f.w-.072
   B(0,1.916,.129,w,3.927,.307,0x391a3b)
   B(0,8.133,.194,w-.029,8.765,.41,0x241829)
   for(let x of [-1.667,0,1.667]){
     casework(x,1.773,.436,1.431,2.427,x<0?43:x>0?45:46,bronze)
   }
   for(let s of S){
     door(s*3.121,.342,1.163,2.793,bronze,false,32,s<0?0:1,2)
     B(s*2.493,1.566,.406,.169,3.366,.237,brass)
   }
   B(0,3.486,.791,w-.046,.576,1.235,0x411632)
   picture(13,0,3.491,1.434,w-.386,.416,1)
   if(near)lamps(0,3.211,1.439,w-.115,48,bulb,.071)
   for(let s of S){
     const x=s*2.018
     B(x,8.126,.467,4.009,8.499,.249,0x674739)
     picture(s<0?43:45,x,8.151,.621,3.947,8.353,1)
     B(x,12.451,.581,3.962,.158,.332,bronze)
     if(near)for(let j of S){
       const X=x+j*.987
       R(X,12.509,.563,X,12.877,1.541,.038,steel,5)
       B(X,12.834,1.54,.754,.29,.296,iron,0,.497)
       B(X,12.721,1.439,.688,.101,.303,bulb,0,.497)
     }
   }
 }
 function aldo(k,f,lod){
   const {B,R,near,pearl,letters,picture,glazing,opening,door,cornice}=toolkit(k,lod)
   const w=f.w-.036
   B(0,10.569,.053,w,21.718,.251,k.finish('redbrick'))
   B(0,2.295,.217,w-.047,4.686,.199,iron)
   B(0,4.027,.353,w-.012,1.379,.341,black)
   letters('ALDO',0,3.664,.579,3.172,.691,.116,steel,pearl)
   for(let s of S){
     door(s*.579,.347,1.146,3.193,steel,false,35,s<0?0:1,2)
     const X=s*2.036
     k.plane(X,1.635,.347,1.537,3.061,glazing)
     if(near)for(let j=0;j<5;j++){
       const y=.461+j*.481
       B(X,y,.47,1.414,.052,.362,silver)
       B(X,y+.031,.601,1.363,.018,.093,pearl)
       for(let m=-1;m<=1;m++){
         const x=X+m*.433,d=(j+m+1)%3,c=[cream,0xa8805f,0x564f47][d]
         B(x,y+.108,.454,.263,.089,.123,c)
         B(x+.063,y+.197,.444,.134,d===1?.153:.096,.107,c,0,0,.289)
         B(x,y+.064,.457,.283,.029,.132,d===0?shadow:cream)
       }
     }
     for(let j of [-1,1])B(X+j*.747,1.661,.583,.058,3.236,.078,steel)
     B(X,.177,.52,1.625,.336,.231,iron)
     B(X,2.982,.512,1.471,.058,.074,pearl)
   }
   // Street facing media boards are on a steel gantry in front of the
   // original brick. The back window and roof remain visible from flight.
   for(let j=0;j<3;j++)opening((j-1)*1.603,17.679,.257,1.009,2.521,stone)
   cornice(0,20.779,w,.207,.423,.442,bronze,16)
   for(let s of S){
     B(s*2.453,11.011,.573,.145,12.725,.894,steel)
     B(0,11.015+s*6.05,.738,w,.139,.61,bronze)
   }
   B(0,11.024,1.009,w-.044,12.071,.197,dark)
   picture(51,0,11.041,1.136,w-.221,11.851,2)
   if(near)for(let j=-2;j<=2;j++)R(j*1.23,17.012,.947,j*1.23,17.842,.276,.036,steel,6)
 }
 function candler(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,door,opening,cornice,picture,lamps,disc,ring,stroke}=toolkit(k,lod)
   const facade=k.finish('limestone'),w=f.w-.055,sill=f.ground+(f.h-f.ground)/(f.floors-1)*3
   const bronzeGray=0x45423f,caramel=0x937561,porcelain=0xd7cdc3
   function base(){
     B(0,sill*.5,.064,w,sill+.39,.277,facade)
     cornice(0,sill-.184,w-.053,.113,.532,.451,porcelain,57)
     const span=5.64
     for(let j=-1;j<=1;j++){
       const x=j*span
       B(x,7.614,.291,5.226,5.621,.208,bronzeGray)
       k.plane(x,7.692,.413,5.024,5.49,glazing)
       disc(x,10.422,.405,2.595,2.588,bronzeGray,0,PI)
       disc(x,10.422,.44,2.413,2.417,glazing,0,PI)
       ring(x,10.422,.619,2.767,2.765,.286,0,PI,porcelain,near?30:16)
       ring(x,10.422,.67,2.528,2.523,.123,0,PI,bronzeGray,near?30:16)
       for(let z of [7.956,9.754,10.462])B(x,z,.623,5.087,.127,.097,bronzeGray)
       for(let q=-1;q<=1;q++){
         const h=7.438+(1-abs(q))*.403
         B(x+1.177*q,4.976+h*.5,.597,.146,h,.11,bronzeGray)
         if(near)B(x+1.177*q,5.017+h*.5,.696,.032,h,.057,caramel)
       }
       for(let s of S){
         B(x+s*2.609,7.752,.373,.276,5.746,.292,porcelain)
         B(x+s*2.61,10.314,.511,.373,.221,.332,stone)
       }
       B(x,12.984,.517,.36,.639,.398,porcelain)
       for(let m=-1;m<=1;m++)opening(x+m*1.687,13.744,.249,1.114,max(1.09,sill-14.682),stone)
     }
     for(let s of S){
       const x=s*10.197
       for(let j=0;j<3;j++){
         const y=5.787+j*3.665
         opening(x,y,.324,1.571,2.262,porcelain)
         B(x,y+2.59,.459,2.171,.383,.341,stone)
         for(let m of S)stroke(x+m*1.264,y+2.724,.658,x,y+3.191,.119,.195,porcelain)
       }
       door(x-.513,.28,1.016,2.937,bronzeGray)
       door(x+.513,.28,1.016,2.937,bronzeGray)
       B(x,3.45,.306,2.606,.911,.275,bronzeGray)
       picture(24,x,3.454,.472,2.414,.532,1)
       for(let y of [4.286,9.058,12.776]){
         B(x,y,.296,3.257,.218,.467,stone)
         B(x,y+.123,.553,3.19,.11,.11,porcelain)
       }
       if(near)for(let n=0;n<14;n++){
         const y=n*.948+.499
         for(let d of S)B(x+d*1.443,y,.251,.391,.921,.196,stone)
       }
     }
   }
   function ground(){
     B(0,2.007,.262,16.879,4.085,.21,bronzeGray)
     for(let j=-1;j<=1;j++){
       const X=j*5.556
       if(j<0){
         k.plane(X,1.817,.41,4.883,3.18,glazing)
         picture(39,X,1.858,.429,4.168,2.059,2)
         if(near)for(let s of S){
           B(X+s*2.279,1.918,.552,.037,3.234,.04,pearl)
           B(X,1.924+s*1.526,.557,4.536,.042,.036,pearl)
         }
       }else{
         for(let q=-1.5;q<=1.51;q++)door(X+q*1.227,.494,1.215,3.262,bronzeGray,false,j?35:32,q+1.5)
         for(let q=-1;q<=1;q++)disc(X+q*1.227,1.501,.779,.148,.152,bulb)
       }
       for(let d of S){
         B(X+d*2.51,1.938,.448,.368,3.88,.44,caramel)
         B(X+d*2.519,2.025,.706,.259,3.588,.097,brass)
       }
     }
     const Y=5.233,H=3.031,D=4.135,W=16.717
     B(0,Y,D*.5,W,H,D,bronzeGray)
     picture(36,0,Y,D+.021,W-.134,H-.159,2)
     for(let s of S){
       G(s*(W*.5+.034),0,D*.516,s*PI*.5,()=>{
         picture(36,0,Y,.017,D-.189,H-.142,2)
         for(let d of S)B(0,Y+d*(H*.5-.025),.04,D-.077,.105,.119,brass)
       })
       B(0,Y+s*(H*.5-.024),D+.061,W+.075,.127,.141,brass)
       lamps(0,Y+s*(H*.5-.024),D+.16,W,near?116:57,bulb,.079)
       for(let d of [2.754,7.533]){
         R(d*s,6.733,D-.433,d*s,10.883,.718,.043,steel,5)
         R(d*s,6.839,D-.564,d*s,7.62,D-1.197,.059,silver,5)
       }
     }
     B(0,3.657,2.111,16.615,.138,4.089,caramel)
     if(near){
       // Strip lights and discrete rows underneath the overhang remain
       // cheap facade vertices, not a separate scene light per socket.
       for(let j=-10;j<=10;j++){
         B(j*.782,3.547,2.074,.103,.089,3.954,brass)
         B(j*.782,3.495,2.077,.069,.041,3.91,bulb)
         for(let n=0;n<12;n++)k.plane(j*.782,3.46,.278+n*.331,.097,.095,pearl,0,PI/2)
       }
       for(let y of [.23,4.061])B(0,3.477,y,16.413,.055,.082,bulb)
     }
   }
   compose(k,lod,base,ground)
 }
 // The historic Times Square Theatre and original Apollo passage.
 // Keep the extant loggia and the restoration sheds.
 // The proposed glass retail addition remains outside this model.
 const shedZ=3.612,shedGap=3.83
 function square(k,f,lod){
   const {B,R,G,near,pearl,bulb,glazing,opening,picture,casework,disc,ring,cornice,stroke}=toolkit(k,lod)
   const w=f.w-.057,facade=k.finish('limestone'),slate=0x605b56,pale=0xd0c8b8,
     bluestone=0x9e978b,net=0x2e4568,hoarding=0x1d3831,frame=0x69736f
   function wall(){
     B(0,8.732,.073,w,17.96,.282,facade)
     B(0,9.945,.233,17.804,7.158,.217,k.finish('concrete'))
     B(0,11.977,.391,17.969,2.862,.119,net)
     B(0,8.075,.357,17.661,4.739,.149,slate)
     B(0,6.05,.477,w-.092,.452,.89,pale)
     for(let y of [6.417,13.423,14.06]){
       cornice(0,y,w-.073,.164,y<14?.817:1.144,y<14?.173:.325,pale,y===14.06?72:0)
     }
     for(let s of S){
       const x=s*12.411
       B(x,9.684,.351,6.871,7.235,.743,facade)
       B(x,15.743,.17,6.68,3.622,.261,facade)
       ring(x,17.132,.377,.701,.699,.101,0,TAU,stone)
       B(x,17.689,.281,6.761,.164,.27,pale)
       opening(x,7.768,.793,1.658,2.58,slate)
       for(let j of S){
         B(x+j*1.655,8.92,.771,.274,3.689,.23,pale)
         B(x+j*2.134,8.851,.832,.169,4.977,.247,stone)
         B(x+j*1.638,10.614,.924,.543,.196,.356,bluestone)
         B(x+j*1.634,10.832,.955,.491,.116,.313,pale)
       }
       ring(x,10.79,.901,2.286,2.291,.194,0,PI,pale)
       ring(x,10.792,.928,1.969,1.93,.076,0,PI,sand)
       ring(x,10.703,.939,1.213,1.204,.191,0,PI,pale)
       B(x,10.712,.923,2.291,.315,.391,pale)
       B(x,10.496,.963,2.458,.138,.422,stone)
       B(x,12.923,.968,.226,.497,.232,stone)
       disc(x,11.41,.922,.212,.229,bluestone)
       if(near)for(let j of S){
         ring(x+j*1.898,12.43,.832,.331,.338,.123,0,TAU,bluestone)
         for(let i=0;i<5;i++)stroke(x+1.437*j,12.979,.889,x+j*(1.674+i*.126),12.66-i*.173,.043,.066,pale)
       }
     }
     B(0,15.892,.266,17.049,3.828,.224,0x7d786d)
     if(near)for(let j=-10;j<=10;j++)B(j*.821,15.966,.434,.063,3.186,.076,slate)
     B(0,17.375,.348,17.443,.251,.341,slate)
   }
   function gallery(){
     for(let i=-2.5;i<=2.51;i++){
       const x=i*2.541
       R(x,6.431,1.067,x,13.41,1.067,.301,pale,near?14:8)
       for(let y of [6.691,10.485]){
         B(x,y,1.065,.783,.74,.743,frame)
         B(x,y,1.457,.593,.568,.047,iron)
         for(let s of S)B(x,y+.353*s,1.094,.851,.091,.81,steel)
       }
       for(let j=0;j<3;j++)R(x,12.768+j*.181,1.065,x,12.977+j*.177,1.065,.308+j*.068,pale,10)
       B(x,13.312,1.066,.946,.156,.876,stone)
       if(near){
         for(let j=-2;j<=2;j++){
           const a=j*.73
           B(x+.334*sin(a),13.047,1.067+.337*cos(a),.097,.477,.105,pale,a,.342)
           disc(x+j*.176,13.16,1.542,.059,.063,stone,0,TAU,near?10:9)
         }
       }
     }
     for(let j=-3;j<=3;j++){
       const x=j*2.54
       B(x,12.073,.524,.433,.403,.103,frame)
       B(x,12.062,.591,.317,.305,.081,steel)
       if(near)for(let n=0;n<6;n++)B(x-.827+n*.296,11.381+(n%3)*.644,.55,.253,.066,.043,0x47618b,0,0,-.722)
       const lamp=(X,y)=>{
         R(X,y,.864,X,13.317,.864,.009,steel,4)
         // A short opal drop behind the protective shed.
         R(X,y-.056,.869,X,y+.046,.869,.063,bulb,7)
         R(X,y+.038,.869,X,y+.094,.869,.043,iron,6)
       }
       if(near)lamp(x,8.591+(j%2)*.545)
       lamp(x-.562,12.935)
     }
   }
   function shed(){
     B(0,2.004,.233,w-.083,4.298,.321,hoarding)
     B(0,3.673,1.879,w-.127,.225,3.548,frame)
     if(near){
       // Printed project notices sit within two narrow courses of
       // painted sheathing. Leave a real access pair between the bays.
       for(let i=-8;i<8;i++){
         if(i===-1||i===0)continue
         const x=(i+.5)*shedGap*.5
         picture(i===-5||i===6?49:i%2?48:50,x,1.768,.411,shedGap*.5-.013,3.414)
       }
       for(const s of S){
         const x=s*.907
         k.section(x,1.284,.391,1.793,2.532,.129,0x26473e,31)
         picture(48,x,1.278,.468,1.737,2.418)
         for(const d of S)k.section(x+d*.876,1.274,.488,.046,2.513,.066,0x466155,19)
         k.section(x,.224,.489,1.738,.291,.055,0x434842,28)
         for(let j=0;j<3;j++)k.section(s*1.706,.497+j*.792,.511,.306,.069,.044,steel,31)
         k.section(s*.143,1.113,.512,.047,.231,.071,silver,31)
       }
       k.section(0,2.922,.448,3.788,.8,.108,hoarding,31)
       picture(20,0,2.928,.518,1.833,.309)
       picture(21,.824,1.691,.486,1.177,.209)
       for(let y of [.112,.258])for(const s of S)
         k.section(8.874*s,y,.453,13.889,.084,.061,0x364941,28)
       k.section(0,3.363,.445,w-.218,.123,.153,0x1d2727,28)
     }
     B(0,4.087,3.681,w-.155,.767,.143,hoarding)
     B(0,4.484,3.722,w-.168,.072,.114,steel)
     B(0,5.461,3.727,w-.194,.073,.08,frame)
     for(let i=-4;i<=4;i++){
       const x=shedGap*i
       R(x,.004,shedZ,x,5.567,shedZ,.049,frame,6)
       B(x,3.588,1.997,.114,.237,3.454,frame)
       B(x,4.883,shedZ,.077,1.184,.086,frame)
       B(x,.014,shedZ,.218,.082,.241,iron)
       if(near){
         R(x,2.946,shedZ,x+(i===4?-1:1)*.718,3.612,shedZ,.032,frame,5)
         k.section(x,.591,shedZ,.136,1.004,.151,0xd3ba7e,55)
         for(const y of [.214,.856])k.section(x,y,shedZ,.151,.068,.162,0x403c32,51)
         k.plane(x,.876,shedZ+.087,.127,.022,0xd9cbab)
         B(x,.333,shedZ,.123,.187,.183,0xcd6f38)
         B(x,3.414,1.965,.139,.061,1.338,pearl)
         R(x,3.771,shedZ,x,5.886,2.816,.024,frame,5)
       }
       if(i<4){
         const a=x+shedGap*.5
         B(a,3.424,1.98,1.667,.075,.151,pearl)
         if(near){
           for(let j=0;j<6;j++)k.section(x+.418+j*.586,4.934,3.694,.016,.948,.021,frame,51)
           B(a,4.937,3.68,3.787,.031,.048,frame)
           if(abs(a)>2.286)B(a,2.886,.471,3.549,.059,.118,frame)
           if(i)k.section(x,1.719,.476,.093,3.451,.155,frame,19)
         }
       }
     }
     B(0,4.119,3.834,10.727,.661,.137,0x252622)
     picture(12,0,4.108,3.927,10.514,.529)
     for(let s of S)for(let j=0;j<3;j++){
       const x=s*(4.673+j*3.966)
       casework(x,1.772,.546,1.154,1.469,[44,45,42][j],pale)
     }
   }
   compose(k,lod,wall,gallery,shed)
 }
 function doorAccess(k,b,site){
   victoryAccess(k,b,site)
   if(!b.members['1024685']&&!b.members['1024684'])return
   const old=site.block,fronts=[]
   function reserve(id,edge,extent,poles=false){
     if(!b.members[id])return
     const p=k.cityRows.get(id)[10],i=edge<0?p.length-2:edge,j=(i+2)%p.length
     const dx=p[j]-p[i],dz=p[j+1]-p[i+1],size=hypot(dx,dz)
     fronts.push({
       x:(p[i]+p[j])*.005-b.x,z:(p[i+1]+p[j+1])*.005-b.z,
       c:dx/size,s:-dz/size,half:size*.005,extent,poles
     })
   }
   reserve('1024660',2,.842);reserve('1024661',-1,.607)
   reserve('1024662',-1,.719);reserve('1024663',-1,.773)
   reserve('1024684',2,.566,true)
   reserve('1024683',2,.957);reserve('1024683',6,.72)
   site.block=(x,z,y)=>{
     if(old?.(x,z,y))return true
     for(const f of fronts){
       const X=x-f.x,Z=z-f.z
       if(abs(X)>f.half+.491||abs(Z)>6.2)continue
       const u=X*f.c-Z*f.s,v=X*f.s+Z*f.c
       if(abs(u)>f.half||v<0)continue
       if(v<=f.extent)return true
       if(f.poles&&abs(v-shedZ)<.196&&abs(u-round(u/shedGap)*shedGap)<.184)return true
     }
     return false
   }
 }
 // Light filters at New 42 Studios. The metal fins have real profiles,
 // a separate reflective curtain behind them, and gentle traveling light
 // sampled in world space. The effect needs no texture or per-frame CPU.
 function studioMetal(k){
   if(k.shared.fortySecondFins)return k.shared.fortySecondFins
   const coating=k.shared.fortySecondFins=new k.T.MeshStandardMaterial({color:0xb5bfc3,roughness:.41,metalness:.32})
   coating.name='New 42 | perforated light fins'
   coating.onBeforeCompile=s=>{
     s.uniforms.clock42=k.time||{value:0}
     s.vertexShader='varying vec3 studioPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n studioPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
     s.fragmentShader='varying vec3 studioPoint;uniform float clock42;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float beat=studioPoint.x*.483+studioPoint.y*.196-clock42*.278;
       vec3 dye=.52+.48*cos(vec3(.5,2.7,4.8)+beat);
       float curtain=.498+.477*sin(studioPoint.x*1.12+studioPoint.y*.043+clock42*.327);
       float exposure=.048+.106*curtain;
       outgoingLight=outgoingLight*vec3(.77,.86,.89)+dye*exposure;
       #include <opaque_fragment>`)
   }
   coating.customProgramCacheKey=()=> 'theatre42-light-fins-v1'
   return coating
 }
 function studios(k,f,lod){
   const {B,R,G,near,bulb,pearl,glazing,picture,letters,lamps,door}=toolkit(k,lod)
   const w=f.w-.045,mat=studioMetal(k),gray=0x656e71,aluminium=0x89949d,steelBlue=0x3f545d
   function glass(){
     B(0,27.19,.054,w,54.538,.294,steelBlue)
     k.plane(0,27.469,.238,w-.215,53.342,glazing)
     for(let i=-6;i<=6;i++){
       const x=i*(w-.296)/12
       B(x,28.622,.313,.105,49.906,.181,steelBlue)
       if(near||!(i%2))B(x,28.682,.421,.069,49.943,.141,aluminium)
     }
     for(let j=0;j<11;j++){
       const y=4.151+j*4.871
       const low=j<3
       for(let dy of [0,1.794]){
         B(0,y+dy,.337,w-.052,.108,.211,gray)
         B(0,y+dy+.061,.49,w-.064,.037,.103,silver)
       }
       B(0,y-.238,.291,w-.211,.517,.094,0x36525b)
       if(!low){
         B(0,y-.286,.988,w-.104,.163,1.463,steel)
         B(0,y-.196,1.693,w-.075,.089,.164,aluminium)
         if(near)for(let i=0;i<5;i++)B(-8.032, y-.69, .395+i*.288, .212,.687,.244, gray)
       }
     }
     B(0,53.597,.839,w+.087,.301,1.602,steel)
   }
   function fins(){
     const rows=near?7:5
     for(let j=0;j<10;j++){
       const y=4.094+j*4.865,left=j<2?.041:j<4?-3.82:-6.404,span=8.091-left
       for(let n=0;n<rows;n++){
         const Y=y+.518+n*(near?.528:.777)
         B(left+span*.5,Y,1.183,span,.083,.517,mat,0,.335)
         if(near)B(left+span*.5,Y-.069,1.406,span,.132,.038,mat)
       }
       const count=round(span/2.134)
       for(let i=0;i<=count;i++){
         const x=left+i*span/count
         B(x,y+2.192,1.495,.073,4.544,.109,gray)
         if(near)R(x,y+.16,1.437,x,y+.286,.431,.032,steel,5)
       }
     }
     for(let x of [-7.991,-6.52,-3.894,.025,8.117])B(x,27.86,1.569,.097,49.94,.138,silver)
     for(let y of [18.321,23.221,28.141,32.978,37.848,42.717,47.621,52.536]){
       B(-7.247,y+.506,1.683,2.309,.071,.099,gray)
       for(let i of [-1,0,1])B(-7.17+i*.932,y+.122,1.668,.057,.867,.058,gray)
     }
   }
   function lobby(){
     B(0,1.974,.231,w-.031,4.016,.316,iron)
     for(let j=-6;j<=6;j++){
       const x=j*1.268
       if(j<-3||j>1){
         door(x,.46,1.188,3.082,steel,false,35,j<0?j+6:j-2,j<0?3:5)
         if(j>1)picture(26,x,2.546,.685,.397,.174)
       }else{
         const id=[41,42,47,44,40][j+3]
         B(x,1.914,.437,1.172,2.253,.238,aluminium)
         picture(id,x,1.926,.588,1.016,2.046,2)
       }
       if(j>-6)B(x-.636,1.842,.555,.071,3.724,.162,aluminium)
     }
     B(-.925,3.536,.523,7.345,.594,.612,gray)
     picture(9,-.925,3.536,.851,7.178,.499,2)
     B(4.841,3.621,1.21,6.656,.286,2.16,iron)
     if(near)for(let j=0;j<7;j++)B(2.021+j*.927,3.439,1.216,.062,.052,1.972,pearl)
   }
   function wing(){
     B(0,27.172,.05,w,54.534,.251,gray)
     B(-2.072,27.517,.143,2.181,55.136,.422,k.finish('concrete'))
     k.plane(1.043,27.234,.191,4.116,54.281,glazing)
     for(let j=0;j<21;j++){
       const y=4.068+j*2.44
       B(1.083,y,.339,4.082,.139,.307,gray)
       B(1.091,y+.055,.519,4.123,.048,.094,silver)
     }
     for(let x of [-.917,.412,1.782,3.099])B(x,28.991,.471,.096,50.786,.158,aluminium)
     for(let x of [-1.122,-.906])B(x,29.119,.751,.058,53.623,.078,pearl)
     B(0,1.939,.457,w-.097,3.949,.347,steel)
     for(let j=-2.5;j<=2.51;j++)door(j*.968,.763,.946,2.741,j< -1?brass:steel,false,35,j+2.5,6)
     B(-1.873,3.42,.878,2.467,1.314,.429,iron)
     picture(10,-1.853,3.115,1.122,2.233,.397,1)
     letters('42',-1.84,3.52,1.147,1.088,.474,.079,bronze,bulb)
     for(let j=0;j<4;j++)picture([11,27,11,27][j],-.27+j*.942,3.044,.771,.868,.382,1)
     const x=-.611,y=16.231,z=1.142,H=15.543
     B(x,y,z,.367,H,1.434,0x1b2329)
     for(let s of S){
       G(x+s*.213,0,z,s*PI/2,()=>{
         picture(27,0,y,.018,H-.153,1.332,2,-PI*.5)
         B(0,y+s*H*.495,.011,1.477,.106,.184,aluminium)
       })
       B(x+s*.133,y,z+.741,.064,H,.061,bulb)
     }
     for(let i=0;i<6;i++)B(x,9.026+i*2.622,.463,.323,.167,.729,iron)
     // Long clear beacon and the original upper studio name strip.
     B(-1.379,30.935,1.032,.413,11.869,1.369,aluminium)
     for(let s of S)G(-1.379+s*.251,0,1.032,s*PI/2,()=>picture(9,0,30.936,.027,11.716,1.247,1,-PI*.5))
   }
   function canopy(){
     const Y=5.037,W=8.469,D=3.079
     G(.929,0,.277,0,()=>{
       B(0,3.913,D*.502,W+.045,.323,D,steel)
       B(0,Y,D*.811,W-.043,1.494,D*.337,iron)
       B(0,4.193,D*.743,W-.287,.307,.891,iron)
       picture(27,0,Y,D+.015,W-.162,1.397,2)
       picture(29,0,3.916,D+.078,W-.102,.239,2)
       for(let s of S){
         G(s*(W*.5+.069),0,D*.537,s*PI*.5,()=>{
           B(0,Y,-.094,D*.96,1.472,.152,steel)
           picture(27,0,Y,.027,D*.893,1.343,2)
           picture(29,0,3.917,.023,D*.916,.233,2)
         })
         B(0,Y+s*.743,D+.063,W+.031,.079,.1,steel)
         B(s*(W*.5-.084),Y+.114,D+.041,.134,1.856,.198,gray)
         R(s*3.918,5.781,D-.233,s*2.471,7.819,.512,.035,steel,6)
       }
       if(near)for(let j=-3;j<=3;j++)B(j*1.291,3.729,D*.512,.073,.041,D-.268,pearl)
       for(let i of S)lamps(0,Y+i*.742,D+.133,W-.176,56,pearl,.041)
     })
   }
   if(w<8)compose(k,lod,wing,canopy)
   else compose(k,lod,glass,fins,lobby)
 }
 const cases={1024685:victory,1024691:lyric,1024660:amsterdam,1024661:annex,1024662:aldo,1024663:candler,1024684:square,1024683:studios}
 function access(k,b,site){
   doorAccess(k,b,site)
   window.West42?.access?.(k,b,site)
 }
 function district(list){return !!list?.some(o=>cases[o.id]||window.West42?.houses[o.id])}
 function prepare(k,near,list){
   if(list?.some(o=>cases[o.id]))playbills(k)
   if(list?.some(o=>window.West42?.houses[o.id]))window.West42.prepare(k)
 }
 function front(k,f,near){
   if(window.West42?.houses[f.id])return window.West42.front(k,f,near)
   const draw=cases[f.id]
   if(!draw||f.room||f.z< -3800||f.z> -3735||abs(sin(f.ry))>.269)return false
   if(f.upperOnly)return draw===square
   if(near&&draw===candler){
     const sill=f.ground+(f.h-f.ground)/(f.floors-1)*3
     window.CityOffices(k,{...f,ground:sill,floors:f.floors-3})
   }
   k.group(f.x,0,f.z,f.ry,()=>draw(k,f,near?0:1))
   return true
 }
 window.Theatre42={front,prepare,district,access,toolkit,compose,illuminate}
})()
