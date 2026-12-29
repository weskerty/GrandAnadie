'use strict'
// Mulberry between Broome and Grand. The source polygons wind clockwise on
// screen (local Z is south). Each elevation references two survey vertices.
;(()=>{
const PI=Math.PI,H=PI/2,bone=0xd4c6ae,limestone=0xb89c82,clay=0x9f4935,crimson=0xa52327,
      amber=0xd8ac64,iron=0x262424,jade=0x1d4c3b,slate=0x343935,oak=0x6f4026
// BIN, roof, storeys, masonry, then [first, last, bays, merchant IDs, escape finish].
const lots=[
 [1006963,19.81,6,0xb45741,[16,0,11,'wine grotta trattoria',iron],[15,16,3,'broome']],
 [1087877,8.84,2,0x995d48,[2,3,3,'175']],
 [1006964,16.78,5,0xb9694b,[0,1,4,'173',iron]],
 [1006965,17.10,6,0xa47055,[1,2,4,'171',iron]],
 [1006966,19.17,6,0xab4e3c,[1,2,3,'169',iron]],
 [1006967,14.33,5,0xad5539,[3,5,4,'167']],
 [1006968,20.48,6,0xb77f5d,[0,2,4,'165',iron]],
 [1006969,20.79,6,0xb67856,[1,2,4,'163',iron]],
 [1006970,23.27,6,0xb25238,[0,2,10,'gelso bakery garden',0x603932],[2,4,3,'grand']],
 [1006980,20.82,5,0xa54c3a,[4,6,8,'roma dolce dolce2',iron],[6,0,4,'caffe']],
 [1087097,22.56,6,0xceb8a2,[9,10,4,'176']],
 [1006978,24.02,7,0xa95943,[22,24,4,'174',0x416454]],
 [1006977,23.96,7,0xa25642,[17,18,4,'172',0x364d48]],
 [1006976,16.67,5,0xc09779,[5,6,8,'170 168',iron]],
 [1006975,15.77,5,0xb78160,[3,4,4,'166',iron]],
 [1006974,18.43,5,0x854237,[6,7,3,'164',0x973e35]],
 [1006997,15.57,3,0x9d5746,[6,7,3,'190']]
]
// Colors of fascia, lettering, canopy and frames. Last value chooses the
// ground floor treatment, including street doors for the dining rooms.
const fronts={
 wine:['WINE CELLAR','VINI  •  ANTIPASTI','#30362f','#f9e2a7',crimson,oak],
 grotta:['Grotta Azzurra','RISTORANTE     •     177 MULBERRY ST','#af3029','#f9d395',crimson,oak],
 trattoria:['Grotta Azzurra Ristorante','SINCE 1908','#ad2e29','#edd398',crimson,oak],
 broome:['GROTTA AZZURRA','RISTORANTE   •   BAR','#3c3f38','#f1d398',crimson,oak],
 175:['GELATERIA','GELATO    •    SORBETTO','#f4dfae','#453023',0x617256,0x687459],
 173:['Lunella','RISTORANTE   •   PIZZERIA','#813128','#ffdb92',0x852526,0x59342a,1],
 171:['L’Amore','CUCINA ITALIANA','#212e29','#ffe1ae',jade,slate],
 169:['RISTORANTE','LA MELA  •  MULBERRY STREET','#e8e1c7','#215739',jade,0x382925],
 167:['LA MELA','RISTORANTE','#f0ecd7','#19533b',jade,0x39251d,1],
 165:['AMICI RISTORANTE','165 MULBERRY ST.','#ac211b','#fff6db',0xc61a19,0x421f16,1],
 163:['La Bella Vita','RISTORANTE ITALIANO','#282722','#f5ce83',0x1a2420,0x3d3020],
 gelso:['GELSO  &  GRAND','186  GRAND  STREET','#30302a','#e8cb91',iron,slate],
 grand:['ITALIAN FOOD CENTER','GELSO & GRAND','#d1b28b','#301d19',slate,slate],
 bakery:['RESTAURANT     •     BAR','GELSO  &  GRAND','#753824','#efd7a2',slate,slate],
 garden:['GELSO  &  GRAND','WOOD FIRED PIZZA','#2a302d','#e3c49b',slate,slate,1],
 roma:['CAFFÈ ROMA','FINE ITALIAN PASTRIES','#90322a','#f7e7c3',jade,0x493126],
 dolce:['ESPRESSO   •   CAPPUCCINO','CAFFÈ ROMA    •    TIRAMISÙ','#ddd2b6','#6e241d',jade,0x422c25],
 dolce2:['PASTICCERIA','CANNOLI   •   GELATI   •   GRANITA','#34483c','#f2dfb1',jade,0x473225],
 caffe:['CAFFÈ ROMA','PASTICCERIA     •     EST. 1891','#3c3126','#dfbb88',0x2d422d,oak],
 176:['MULBERRY STREET BAR','176   •   EST. 1908','#37231d','#ecd3a5',0x5c3828,0x5d3727],
 174:['Benito One','THE ORIGINAL    •    174 MULBERRY ST','#7d2023','#f4d695',0xb22c33,0x5a1d1c,1],
 172:['BELLA NIMO','AQUA STAR  •  PET SHOP','#ede6d5','#26372d',0x293c32,iron],
 170:['PIZZERIA','PIZZA  AL  TAGLIO','#682b22','#fff1cb',0x923228,oak],
 168:['mure + grand','NEW YORK','#dac8b6','#2a2a28',bone,iron],
 166:['REAL NYC MARKET','GIFTS    •    NEW YORK','#18503e','#eee4bc',jade,0x764839],
 164:['Da Nico','RISTORANTE','#971a22','#f4da88',crimson,0x7e2826,1],
 market:['LITTLE ITALY','MULBERRY  STREET','#2d4e3a','#f4e2ba',crimson,0x733220],
 190:['PIEMONTE RAVIOLI','FRESH  PASTA    •    SINCE 1920','#fff0d5','#8e2a1c',jade,0x536151]
}
const seatingKeys=new Set(['grotta','wine','trattoria','173','167','165','163','174','164','gelso','roma','dolce'])
// Kitchen, bakery and dining artwork shared by the three blocks of Mulberry.
// Forty-eight illustrated tiles. Alpha cuts the dishes, leaves, bottles and
// furniture silhouettes without a transparent sorting pass in every shop.
function trattoria(k,phase=fn=>fn(),texture=k.tex){
 const {T}=k,r=k.rng(91144),gold='#ffe0a5',white='#fff8e2',ink='#32221d'
 const map=texture(1536,1152,c=>{
   const col=a=>a[Math.floor(r()*a.length)]
   function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
   function oval(x,y,w,h,f,a=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fill()}
   function line(x,y,X,Y,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
   function text(s,x,y,max,n,f,weight='bold'){
     c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+n+'px Georgia';c.fillText(s,x,y,max)
   }
   function gradient(x,y,X,Y,...colors){
     const g=c.createLinearGradient(x,y,X,Y)
     colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
   }
   function halo(x,y,w,h,f){
     c.save();c.translate(x,y);c.scale(w,h)
     const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,f);g.addColorStop(1,'#00000000')
     box(-1,-1,2,2,g);c.restore()
   }
   function timber(light){
     box(0,0,256,256,light?'#a2704b':'#643925')
     for(let j=0;j<650;j++)box(r()*300-100,r()*256,18+r()*211,.33+r()*2,col(['#270d0d24','#db976b30','#09010020']))
     for(let j=0;j<6;j++){
       box(0,j*43,256,1.4,'#24150f6e');box(0,j*43+1.4,256,.88,'#ffd7a867')
     }
   }
   function tray(x,y,w,id){
     c.save();c.translate(x,y);c.scale(w/72,w/72)
     oval(0,3,35,17,'#2917116b')
     oval(0,0,34,16,'#a19983')
     oval(0,-2,32,14,'#fff5dc')
     for(let i=0;i<3;i++)pastry((i-1)*18,-4+3*(i%2),.86,id)
     c.restore()
   }
   function pastry(x,y,s,id){
     c.save();c.translate(x,y);c.scale(s,s)
     oval(1,2,11,4,'#562a1aa3')
     if(id===0){
       c.rotate(-.36)
       box(-10,-9,20,12,gradient(0,-9,0,3,'#7b3019','#f4b75c','#b2612c','#63270f'))
       for(let i of [-1,1]){
         oval(i*10,-3,4,6,'#603215');oval(i*11,-3,4,5,white)
         for(let n=0;n<8;n++)oval(i*12+r()*5-2,-7+r()*8,.86,.8,n<5?'#473322':'#839847')
       }
       for(let j=0;j<14;j++)oval(r()*17-9,r()*8-8,.73,.62,'#fff5de')
     }else if(id===1){
       for(let j=0;j<5;j++)box(-9,-3*j,18,3,['#5a2b16','#7ba551','#f8dfae','#ca5142','#4e2118'][j])
       line(-8,-12,-3,-12,1,'#f0b692')
     }else if(id===2){
       oval(0,-3,10,7,'#a16334');oval(0,-6,9,6,'#ffe19b')
       for(let i=0;i<10;i++)oval(7*Math.sin(.628*i),4*Math.cos(.628*i)-6,2,1.7,'#e89d47')
       oval(0,-6,3.1,3.1,'#b82318')
     }else{
       for(let i=0;i<5;i++)box(-9,-i*3,18,3,i%2?'#683823':'#eee2b9')
       oval(0,-13,9,3,'#83492b')
       oval(1,-16,5,5,white);oval(2,-19,3,3,'#ac231b')
     }
     c.restore()
   }
   function framed(x,y,w,h){
     for(let i=0;i<4;i++){
       c.strokeStyle=['#2b1710','#cd9550','#6d4532','#ecd3a1'][i];c.lineWidth=2
       c.strokeRect(x+i*2,y+i*2,w-i*4,h-i*4)
     }
   }
   for(let n=0;n<48;n++)phase(function placeSetting(){
     c.save();c.translate(n%8*192,Math.floor(n/8)*192);c.scale(.75,.75)
     c.beginPath();c.rect(0,0,256,256);c.clip()
     if(n<6){
       if(n===4)timber(true)
       else{
         box(0,0,256,256,[white,'#f8ead2','#f1eac7','#f6eddc',white,'#d8b777'][n])
         if(n<3){
           let f=['#a3231ebf','#2d5a44ba','#345578c4'][n]
           for(let j=0;j<256;j+=32){
             box(j,0,16,256,f);box(0,j,256,16,f)
             box(j,0,.9,256,'#fff7');box(0,j,256,.9,'#fff7')
           }
         }
         if(n===3)for(let j of [16,21,235,240])box(j,0,2,256,'#ad2325')
         for(let j=0;j<256;j+=2){box(j,0,1,256,'#49202311');box(0,j,256,1,'#4920230f')}
       }
       for(const y of [64,192]){
         halo(131,y+3,56,55,'#391c0fe6')
         for(const s of [-1,1]){
           const x=128+s*56
           box(x-3,y-34,6,69,'#61483b')
           box(x-1,y-34,3,64,'#dad8c7')
           for(let q=0;q<4;q++)box(x-5+q*3,y-34,1.9,19,'#fffbe2')
           if(s<0)box(x-6,y-19,13,6,'#dac7b5')
         }
       }
       box(0,0,256,256,gradient(0,0,0,256,'#13090565','#ffe8b511','#19070650'))
     }else if(n<12){
       for(let [d,f] of [[123,'#84664a'],[119,'#fffcef'],[111,'#eadcb9'],[107,'#655a47'],[104,'#fffdec'],[89,'#e9ddc3'],[84,'#e1cfa7'],[78,white]])oval(128,128,d,d,f)
       if(n===6){
         oval(128,128,87,87,'#a4552a');oval(125,125,84,84,'#e6a552');oval(125,125,73,73,'#ab2a15')
         for(let j=0;j<126;j++){
           const a=r()*6.28,d=63*Math.sqrt(r())
           oval(125+d*Math.sin(a),125+d*Math.cos(a),9+r()*6,5+r()*4,col(['#f4cf7e','#fff1bd','#d89539','#ffdd86']),a)
         }
         for(let j=0;j<6;j++){
           const a=j*PI/3
           line(128,128,128+83*Math.cos(a),128+83*Math.sin(a),2.8,'#6b3824')
         }
       }
       if(n===7){
         c.lineCap='round'
         for(let i=0;i<56;i++){
           c.beginPath();c.strokeStyle=col(['#e8a849','#9c3814','#ffc973','#f59127','#ffda8a'])
           c.lineWidth=2+r()*6
           c.arc(128+r()*62-31,128+r()*57-29,13+37*r(),r()*PI,PI*(r()*1.45+1.4));c.stroke()
         }
       }
       if(n===8)for(let j=0;j<3;j++)pastry(125,67+61*j,3.12,0)
       if(n===9)for(let j=0;j<3;j++)pastry(57+68*j,147,2.95,j+1)
       if(n===10)for(let i=0;i<4;i++)for(let j=0;j<4;j++){
         let x=66+41*i,y=65+43*j
         box(x-18,y-17,37,35,'#b64922');box(x-16,y-15,33,31,'#faa950')
         oval(x,y,14,11,'#ffe194');line(x-8,y-6,x+5,y-7,3,white)
       }
       if(n===11){
         oval(181,126,29,23,'#bfa47c');oval(181,123,26,21,white);oval(179,122,17,14,'#675245')
         for(let [d,f] of [[62,'#ab9379'],[57,white],[48,'#b96c32'],[41,'#733918'],[35,'#4a2211']])oval(120,127,d,d,f)
         oval(105,111,19,7,'#eab16b72',-.59)
       }
       if(n===6||n===7||n===10)for(let j=0;j<12;j++){
         const a=r()*6.28,d=r()*69
         oval(128+Math.cos(a)*d,128+Math.sin(a)*d,8,j<5?8:4,j<5?'#b32913':'#3b6626',a)
       }
     }else if(n===12||n===13){
       for(let j=0;j<42;j++){
         const x=r()*214+21,y=n===12?38+r()*126:r()*204
         const X=n===12?131:x+(r()-.5)*50,Y=n===12?196:0
         line(X,Y,x,y,1.6,'#705b29')
         for(let l=0;l<4;l++){
           const t=l*.177,q=x+(X-x)*t,p=y+(Y-y)*t
           oval(q,p,8+r()*10,5+r()*5,col(['#253e1e','#446939','#67813a','#36572c','#8d9a48']),r()*PI)
         }
         if(n===12&&j%3===0)oval(x,y,5,7,col(['#b12817','#d04b2d','#e18c47']))
       }
       if(n===12){
         box(83,188,90,58,gradient(83,0,173,0,'#66321b','#d37743','#914e30','#422417'))
         box(76,177,104,16,'#be7246');box(76,193,104,5,'#60311c')
       }
     }else if(n===14){
       // Stem, liquid and specular highlights on a pair of glasses.
       for(let j of [0,1]){
         const x=68+j*124
         oval(x,235,42,10,'#ab856a');oval(x,232,41,9,'#f9eccd')
         box(x-5,119,10,113,'#ded5bd')
         oval(x,85,54,68,'#fefeeaba')
         oval(x,103,48,45,j?'#d3a342':'#7a201d')
         oval(x,83,48,13,j?'#ffe6a3':'#a84332')
         oval(x-26,73,5,39,'#fffff8ef',.173)
         oval(x,26,43,8,'#fffbe4')
       }
     }else if(n===15){
       for(let j=0;j<3;j++){
         let x=j*82+8,h=[148,126,171][j]
         box(x,248-h,72,h,gradient(x,0,x+72,0,'#192113','#6b8143','#232719','#151812'))
         oval(x+36,248-h,35,18,'#39421b')
         box(x+25,265-h-79,22,64,'#414124');box(x+23,180-h,26,24,'#ac4d30')
         box(x+1,153,70,61,j===1?'#b59f72':'#dfc893')
         text(['OLIO','VINO','ACETO'][j],x+36,181,54,19,ink);box(x+7,113,4,121,'#fff6')
       }
     }else if(n<19){
       // Pantry modules. A brass shelf lip also marks the 3-D shelf line.
       timber(false)
       for(let j=0;j<3;j++){
         let y=83+j*84
         box(0,y-78,256,79,gradient(0,y-78,0,y,'#2c1712','#4e2b17','#281711'))
         halo(114,y-67,153,72,'#ffad4281')
         for(let x=4;x<238;){
           let w=n===18?29:13+9*r(),h=n===18?40+29*r():34+19*r()
           if(n===17&&j===2){
             for(let i=0;i<4;i++)box(x,y-6-i*9,44,7,i%2?'#fcddab':'#e4c793')
             x+=48;continue
           }
           let f=col(['#773b14','#432622','#798249','#1a231d','#d68a33','#802d1b'])
           if(n!==18){
             box(x+w*.36,y-h-17,w*.29,21,f)
             box(x+w*.34,y-h-22,w*.34,8,col(['#b38c5e','#dcba81','#471e12']))
             oval(x+w*.5,y-h+4,w*.5,7,f)
           }else box(x,y-h-4,w,7,'#d7b879')
           box(x,y-h+2,w,h,gradient(x,0,x+w,0,f,'#100e09'))
           box(x+1,y-h*.73,w-2,h*.44,col(['#f4ce86','#d9c5a5','#a13d28','#dac1a3']))
           box(x+2,y-h+4,1.5,h-6,'#fff9');box(x+4,y-h*.53,w-8,1.6,'#72472d')
           if(n===18)text(['FARINA','CAFFÈ','CACAO','PISTACCHIO'][j+(x%2?1:0)],x+w*.5,y-h*.51,w-3,7,ink)
           x+=w+4
         }
         box(0,y-2,256,6,'#be8d4e');box(0,y+2,256,4,'#251307')
       }
     }else if(n<22){
       for(let j=0;j<3;j++){
         let y=80+j*84
         box(0,y-80,256,84,gradient(0,y-80,0,y,'#e5a360','#895330','#39251c','#724f32'))
         if(n===21){
           for(let i=0;i<3;i++){
             const x=43+85*i
             oval(x,y-17,39,7,white)
             if(j===1){
               pastry(x,y-32,2.37,0)
               pastry(x-8,y-22,1.66,0)
             }else{
               const iced=(i+j)%3!==1
               const f=iced?'#fff0d2':'#75422d'
               box(x-31,y-48,62,28,gradient(x-31,0,x+31,0,'#764421',f,'#5d361b'))
               box(x-31,y-35,62,3,'#c66827')
               oval(x,y-48,31,12,f)
               for(let k=0;k<10;k++)oval(x+23*Math.sin(k*.628),y-52+8*Math.cos(k*.628),4.1,4.1,iced?'#b82027':gold)
               oval(x,y-53,7,4,'#fccea2')
             }
           }
         }else for(let i=0;i<3;i++)for(let a=0;a<2;a++)tray(45+83*i,y-34+24*a,80,(i+j+n)%4)
         box(0,y-74,256,64,gradient(0,y-74,0,y-10,'#28221499','#24181110','#26151000'))
         box(0,y-10,256,9,'#a09a89');box(0,y-11,256,2,white)
         for(let i=0;i<3;i++){
           box(23+83*i,y-12,41,13,'#ffefd2')
           text(n===21?(j===1?'CANNOLI':'TORTA'):['CANNOLI','BISCOTTI','PIGNOLI','TIRAMISÙ'][(i+j+n)%4],43+83*i,y-6,37,7,ink)
         }
         box(0,y+2,256,3,gold)
       }
       for(let i=0;i<3;i++)line(i*103-36,258,i*103+94,0,18,'#fffbea14')
     }else if(n===22||n===23){
       const p=n===22
       box(0,0,256,256,p?'#16201e':'#263129')
       framed(3,3,250,250)
       text(p?'Dolci':'Oggi',128,44,174,47,gold,'italic')
       for(let [i,s] of (p?['Cannoli siciliani','Sfogliatelle','Tiramisù','Caffè macchiato']:['Burrata e fichi','Ravioli di ricotta','Branzino al limone','Panna cotta']).entries()){
         text(s,127,82+i*36,211,21,i%2?gold:white,'italic')
       }
     }else if(n<30){
       // Invented travel lithographs, varying skyline, hills and fishing boats.
       const j=n-24
       box(0,0,256,256,'#f7dfad')
       c.save();c.beginPath();c.rect(12,12,232,194);c.clip()
       box(12,12,232,194,gradient(0,15,0,140,['#207294','#b84b34','#304a65','#54989a','#ae6b3a','#74978c'][j],'#ffe1a2'))
       oval(69+22*j,53,31,31,'#ffdd8e')
       for(let i=0;i<4;i++)oval(50+r()*160,136,151,17+r()*38,['#b3a484','#818981','#5d796c','#3d5658'][i],.44*(r()-.5))
       box(0,136,256,86,j%2?'#507471':'#357a8a')
       for(let i=0;i<120;i++)box(r()*256,139+r()*64,r()*31,1.22,'#ffe0ac52')
       for(let i=0;i<13;i++){
         let x=(j%2?82:-22)+14*i,h=21+r()*49
         box(x,145-h,17,h,col(['#e8ae72','#f7cd81','#d48558','#ffd9ad']))
         box(x-2,144-h,21,3,'#984634')
         for(let y=151-h;y<142;y+=9)box(x+4,y,4,6,'#66462c')
       }
       if(j===2){
         box(0,109,256,103,'#cc9362');box(0,183,256,32,'#72533a')
         for(let m=0;m<2;m++){
           box(0,107+m*37,256,6,'#ffda9a')
           for(let n=0;n<9;n++){
             let x=8+n*31,y=128+m*37
             oval(x,y,10,11,'#613b27');box(x-10,y,20,15,'#613b27')
           }
         }
       }else if(j===3){
         oval(23,172,71,124,'#724735',.11)
         for(let t=0;t<39;t++)oval(21+r()*53,58+r()*109,11,17,col(['#455d2c','#657527','#3a4623']))
         for(let t=0;t<12;t++)oval(23+r()*43,61+r()*79,6,10,'#ffdc43',.23)
       }else if(j===4){
         box(51,47,21,108,'#993f2b');box(48,42,27,16,'#edcc9a')
         for(let i=0;i<20;i++)box(60-i*.58,23+i,i*1.2,2,'#37604b')
         for(let i=0;i<9;i++){
           line(i*37,124,i*37-3,184,5,'#483f33')
           box(i*37-3,124,6,12,'#f0d83c')
         }
       }
       for(let t=0;t<(j===2?0:3);t++){
         const x=j%2?21+t*22:226-t*19
         line(x,155,x,181,2,ink);line(x-10,181,x+11,181,4,ink)
         for(let q=0;q<10;q++)box(x-q-1,154+2*q,q+1,2,white)
       }
       c.restore()
       text(['NAPOLI','PALERMO','ROMA','AMALFI','VENEZIA','CAPRI'][j],128,229,209,25,ink);framed(0,0,256,256)
     }else if(n<36){
       const colors=['#d2ad7d','#9c5039','#7f9271','#c3b39c','#985234','#eac790']
       box(0,0,256,256,colors[n-30])
       if(n===31||n===34){
         for(let y=0;y<256;y+=16)for(let x=-24;x<256;x+=48){
           const u=x+24*(y%32?1:0)
           box(u,y,48,16,'#dab48185');box(u+.7,y+1.2,46.6,14.8,col(['#9b543e','#ab6447','#ae5a42','#873b2e']))
         }
       }else if(n===33){
         for(let j=0;j<256;j+=32)for(let i=0;i<256;i+=32){
           box(i,j,31,31,'#efdbbb');oval(i+16,j+16,11,11,'#709293')
           for(let a=0;a<4;a++)oval(i+16+7*Math.sin(a*H),j+16+7*Math.cos(a*H),4,4,'#f5e0b9')
         }
       }
       for(let j=0;j<1300;j++)box(r()*256,r()*256,r()*4,1,col(['#fff1','#24191018']))
       box(0,0,256,256,gradient(0,0,0,256,'#1b0d06b4','#49251c23','#2c171514','#39191258'))
       halo(133,46,133,198,'#ffb75352')
     }else if(n<41){
       timber(n===38)
       if(n===36||n===37){
         if(n===37)box(0,0,256,256,'#153d32b9')
         for(let j=0;j<3;j++){
           framed(6+j*84,16,75,220)
           box(16+j*84,26,55,201,'#1c0e064c')
         }
       }else if(n===39){
         box(0,0,256,256,'#222b41')
         for(let j=0;j<6;j++)for(let i=0;i<6;i++){
           let x=j*43,y=i*43
           box(x,y,41,41,white)
           for(let a=0;a<8;a++)oval(x+21+10*Math.sin(a*.785),y+21+10*Math.cos(a*.785),3,8,'#264964',a*.785)
           oval(x+21,y+21,5,5,'#be5b2f')
         }
       }
       box(0,0,256,256,gradient(0,0,0,256,'#130904a6','#12060100','#20090775'))
     }else if(n<44){
       const chair=n===41
       const f=chair?'#76452b':n===42?'#792a21':'#315849'
       for(let s of [37,195])box(s,51,23,205,'#412217')
       box(29,13,198,97,f)
       if(chair){
         for(let j=0;j<5;j++)box(73+23*j,108,10,144,'#74492d')
         box(32,214,188,19,f)
       }else{
         for(let j=0;j<12;j++)box(37+j*15,20,3,89,'#41181467')
         box(32,116,189,21,f)
       }
       line(29,12,224,12,7,'#cb9662')
     }else if(n===44){
       for(let j=0;j<5;j++)for(let a=0;a<2;a++)tray(30+j*49,198+36*a,57,(j+a)%4)
       for(let j=0;j<3;j++){
         const x=61+65*j,h=[41,11,55][j]
         box(x-23,h+44,46,105,'#e7c499');box(x-26,h+43,52,9,'#b37a42')
         box(x-19,h+66,38,32,'#fff2d6');text(['FARINA','CAFFÈ','ZUCCHERO'][j],x,h+81,35,11,ink)
         box(x-18,h+25,36,20,'#a7834c')
       }
     }else if(n===45){
       for(let q=0;q<6;q++){
         let x=18+q*43
         line(x,0,x,136,3,gold);oval(x,149,18,51,'#cbcbba84')
         oval(x-6,149,3,32,white)
         box(x-15,189,31,3,gold)
       }
     }else if(n===46){
       for(let j=0;j<13;j++){
         let x=22+17*j
         line(x,0,x,71+32*Math.sin(j*.5),6,'#5f8132')
         for(let i=0;i<5;i++)oval(x+7*Math.sin(i*4),72+32*Math.sin(j*.5)+i*29,10,21,col(['#d03815','#ff7421','#c42c13']),.73*Math.sin(i*4))
       }
     }else{
       box(0,0,256,256,'#3e2921')
       for(let j=0;j<6;j++)for(let i=0;i<7;i++){
         const x=i*39,y=16+j*40
         line(x-20,y,x,y-19,5,'#9a6642')
         line(x,y-19,x+20,y,5,'#bb9564')
         oval(x,y,12,12,'#201a16')
         oval(x,y,5,5,col(['#8d3b2d','#cbb592','#742121']))
       }
     }
     c.restore()
   })
 })
 map.anisotropy=4
 phase(function uploadSettings(){map.needsUpdate=true})
 const mat=new T.MeshStandardMaterial({map,roughness:.68,emissiveMap:map,emissive:0x998169,alphaTest:.42,side:T.DoubleSide})
 mat.name='Mulberry • kitchen and table'
 mat.userData.noShadow=true
 mat.customProgramCacheKey=()=> 'mulberry-candlelight'
 mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     vec2 tile=vec2(vMapUv.x*8.,(1.-vMapUv.y)*6.);
     float n=floor(tile.x)+floor(tile.y)*8.;
     float intensity=n<12.?1.6:n<16.?1.23:n<19.?1.94:n<22.?1.52:n<30.?1.35:n<36.?.73:.59;
     if(n>=16.&&n<22.)intensity+=.61*pow(max(0.,1.-fract(tile.y*3.)),4.);
     totalEmissiveRadiance*=intensity;
   `)
 }
 const pane=new T.MeshBasicMaterial({color:0xafccdc,transparent:true,opacity:.097,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const contact=new T.MeshBasicMaterial({map:texture(96,96,c=>{
   const g=c.createRadialGradient(48,48,1,48,48,48)
   g.addColorStop(0,'#120801f8');g.addColorStop(.52,'#190b027d');g.addColorStop(1,'#14090200')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 }),transparent:true,depthWrite:false})
 contact.userData.noShadow=true
 // Soft reflections of the neighboring windows over the three-dimensional
 // dining rooms. UVs span a whole storefront, not one street image per pane.
 const reflection=texture(512,256,c=>{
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
 const frontage=new T.MeshBasicMaterial({map:reflection,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 return {mat,pane,contact,frontage}
}
window.MulberryDining=function(k,skin,card){
 const {T,group:G,box:B,plane:P}=k
 const {mat,pane,contact,frontage}=k.shared.trattoria??=trattoria(k)
 const sheet=new T.PlaneGeometry(),uv=sheet.attributes.uv,M=new T.Matrix4(),scale=new T.Vector3(),e=new T.Euler()
 const softQuad=new T.PlaneGeometry()
 // k.plane uses metres for UVs. Effects need their full normalized falloff.
 function soft(x,y,z,w,h,m,rx=-H){
   M.makeRotationX(rx).scale(scale.set(w,h,1)).setPosition(x,y,z)
   k.add(softQuad,m,M)
 }
 function art(i,x,y,z,w,h,ry=0,rx=0,rz=0,crop=.991){
   const u=i%8/8,v=1-Math.floor(i/8)/6
   for(let n=0;n<4;n++)uv.setXY(n,u+(n%2?.991:.009)/8,v-(n<2?.009:crop)/6)
   M.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).scale(scale.set(w,h,1)).setPosition(x,y,z)
   k.add(sheet,mat,M)
 }
 const leg=new T.CylinderGeometry(.025,.016,.427,4,1,true)
 const rim=new T.CylinderGeometry(.129,.089,.019,10,1,true)
 const cup=new T.CylinderGeometry(.043,.036,.065,8,1,true)
 const small=new T.CylinderGeometry(.035,.038,.184,6,1,true)
 const shoulder=new T.CylinderGeometry(.017,.035,.031,6,1,true)
 const neck=new T.CylinderGeometry(.014,.018,.091,6,1,true)
 function bottle(x,z,y,t){
   const color=[0x31502f,0x5c221a,0x818b47][t]
   k.add(small,color,M.makeTranslation(x,y+.092,z))
   k.add(shoulder,color,M.makeTranslation(x,y+.199,z))
   k.add(neck,color,M.makeTranslation(x,y+.215,z))
   B(x,y+.085,z+.034,.048,.062,.006,t===0?0xdfbc88:0xdddbbf)
   B(x,y+.253,z,.031,.022,.029,0xc29957)
 }
 function setting(x,z,key,j,cafe,outdoor=false){
   const vin=['129','146','napoli','164','125','132'].includes(key)
   const base=Number(key)||key.length,side=x<0?-1:1
   const cloth=['trattoria','wine','grotta'].includes(key)?5:cafe?key==='108'?2:4:key==='167'?0:key==='165'?3:
    ['173','141','120','149'].includes(key)?0:['125','127'].includes(key)?1:
    vin?3:key==='138'||key==='174'?5:4
   const chair=cloth===1||cloth===2?43:cloth===0||cloth===4?41:42
   const y=outdoor?.013:.026
   soft(x,y,z,2.226,1.51,contact)
   for(let i of [-1,1])soft(x+.531*i,y+.001,z,.943,.764,contact)
   const phi=(j===0?1:-1)*side*(.021+(base%4)*.017)
   G(x,0,z,phi,()=>{
     const size=outdoor?.686:.735
     B(0,.414,0,.091,.745,.091,0x583b2b)
     B(0,.064,0,.393,.053,.361,0x2b231e)
     B(0,.773,0,size,.043,size,0x70452a)
     art(cloth,0,.799,0,size+.008,size+.008,0,-H)
     for(let i=0;i<4;i++){
       G(0,0,0,i*H,()=>{
         const h=cloth===4?.069:.182
         art(cloth,0,.798-h*.5,size/2+.005,size+.014,h,0,0,0,cloth===4?.213:.118)
       })
     }
     for(let s of [-1,1]){
       // A cut-out back rail and a tapered leg pair on each side.
       const bx=.543*s
       k.diningSeat?.(bx,0,-s*H+.016*side,.5005,y,!outdoor)
       G(bx,0,0,-s*H+.016*side,()=>{
         B(0,.467,0,.354,.067,.369,chair===42?0x902d22:chair===43?0x28503a:0x7a4b2c)
         art(chair,0,.712,-.17,.442,.466,0,-.095)
         for(const a of [-1,1])for(const t of [-1,1])k.add(leg,0x62422a,M.makeRotationZ(.067*a).setPosition(.138*a,.235,t*.136))
       })
       const dish=cafe?(s>0?11:j?9:8):[6,7,10,7,6][(base+j+(s+1)+(side+1))%5]
       if(!outdoor)k.add(rim,0xeee3d3,M.makeTranslation(s*.184,.811,0))
       art(dish,s*.184,.823,0,.263,.263,0,-H)
       if(!outdoor)soft(s*.181,.808,.014,.348,.303,contact)
     }
     const item=cafe?12:vin||j?14:15
     if(item===15&&!outdoor)bottle(0,-.225,.802,0)
     else art(item,0,.904,-.224,.187,.21,.085)
     if(!outdoor){
       if(cafe){
         B(0,.867,.211,.119,.128,.104,0xc6ad82)
         B(0,.957,.211,.106,.066,.042,0xf4e4cb)
         art(12,0,.904,-.224,.163,.209,H)
         k.add(cup,bone,M.makeTranslation(.184,.852,0))
       }else if(side===1||j===1)bottle(0,.203,.802,1)
       B(-.235,.827,.246,.057,.047,.193,side>0?0x8e2922:0xe9d3aa,0,-.031)
       B(.223,.827,-.237,.066,.047,.182,0xc5aa7c,.065)
     }
   })
 }
 function inside(key,w,depth){
   w-=1.94
   const cafe=key==='148'||key==='108'||key==='105a',bella=key==='108',garden=key==='125'||key==='120'
   const wine=['129','146','napoli','127','164','132'].includes(key)
   const seed=Number(key)||138,r=k.rng(seed*51456),hw=w*.5
   const wood=wine?0x573023:garden?0x375240:cafe?0x8b5c3a:0x753f2c
   const brass=0xd19e62,walnut=0x48271b,cap=0x2e231e,counter=depth-.824
   const wall=cafe?bella?33:35:garden?31:key==='132'?33:key==='164'?32:wine?30:30+seed%6
   const panels=garden||key==='108'||key==='165'?37:36
   B(0,-.031,-depth/2,w,.101,depth+.08,cafe&&skin.cafeTile?skin.cafeTile:skin.boards)
   if(wine||garden||cafe&&!bella)for(let i of [-1,1])for(let n=0;n<4;n++)
     art(39,w*.349*i,.021,-depth*(n+.5)/4,w*.28,depth/4,0,-H)
   B(0,3.481,-depth*.5,w,.106,depth,0x593728)
   for(let q=0;q<4;q++){
     const z=-.415-1.512*q
     art(garden?32:38,0,3.42,z-.29,w,1.536,0,H)
     B(0,3.317,z,w,.167,.142,wood)
     if(garden||q===3&&!cafe&&!wine&&seed%2)for(let u of [-1,1])art(garden?13:46,u*w*.342,3.066,z,w*(garden?.359:.091),garden?.694:.469)
   }
   B(0,1.7,-depth,w,3.421,.113,walnut)
   const offset=cafe?(bella?.132:-.148):wine?.152:0
   for(let j=-1;j<=1;j++){
     const x=w*j*.286
     const i=cafe?j===0?22:j<0?18:bella?20:19:
       garden&&j===0?25+seed%4:!j&&seed%3?23:wine&&j===(seed%2?-1:1)?47:16+(Math.abs(j)+seed)%3
     const rack=i<22||i===47
     if(cafe&&!j)art(i,x,2.149,-depth+.07,w*.267,1.039)
     else art(i,x,1.907,-depth+.07,w*.282,1.491)
     if(rack&&i!==47)for(let t of [-1,0,1]){
       const y=1.661+.497*t
       B(x,y,-depth+.153,w*.278,.048,.177,wood)
       P(x,y-.033,-depth+.253,w*.252,.012,skin.light)
     }
     if(j!==0&&(garden||seed%2))art(13,x,2.526,-depth+.251,w*.278,.537)
     if(j&&wine)art(45,x,2.495,-depth+.272,w*.202,.293)
   }
   for(let j=-1.5;j<=1.5;j++)B(w*j*.286,1.911,-depth+.141,.077,1.723,.204,wood)
   B(0,2.688,-depth+.146,w*.898,.112,.267,wood)
   card(key,0,2.985,-depth+.218,Math.min(w*.674,3.51),.456)
   soft(0,.024,-depth+.591,w*1.43,3.56,contact)
   B(0,.542,-depth+.456,w*.79,1.066,.664,wood)
   B(0,1.101,-depth+.491,w*.823,.104,.83,cafe?0xccb391:wood)
   art(38,0,1.161,-depth+.49,w*.825,.835,0,-H)
   B(0,1.045,-counter-.031,w*.807,.032,.066,brass)
   for(let j=-1;j<=1;j++){
     const x=j*w*.262
     art(cafe?19+(j+1+(bella?0:1))%3:panels,x,.596,-counter,w*.258,.858)
     if(cafe){
       P(x,.598,-counter+.041,w*.258,.872,pane)
       for(let f of [-1,0,1])P(x,.456+.28*f,-counter+.031,w*.249,.014,skin.light)
       for(let f of [-1,0,1])B(x,.436+.28*f,-counter+.031,w*.254,.024,.071,0xb89969)
     }
   }
   for(let j=-1.5;j<=1.5;j++)B(w*.262*j,.589,-counter+.034,.041,.937,.059,cafe?brass:wood)
   if(cafe){
     const x=w*(bella?-.23:.228)
     B(x,1.453,-depth+.566,1.023,.576,.457,bella?crimson:jade)
     B(x,1.375,-depth+.783,.947,.336,.073,iron)
     B(x,1.606,-depth+.791,1.061,.072,.118,brass)
     B(x,1.741,-depth+.565,1.044,.045,.442,0xd4beb1)
     for(let i=-2;i<=2;i++){
       B(x+i*.167,1.816,-depth+.66,.124,.094,.119,bone)
       B(x+i*.165,1.476,-depth+.837,.049,.187,.055,brass)
     }
     art(44,-x,1.461,-depth+.666,1.133,.631)
     B(x,1.228,-depth+.796,1.034,.068,.221,0xa99c91)
     for(let t of [-1,0,1])B(x+t*.276,1.309,-depth+.849,.108,.101,.092,bone)
     for(let j of [-1,1]){
       const t=w*.047*j
       art(19+(j>0?1:2),t,1.385,-depth+.912,w*.091,.403)
       P(t,1.39,-depth+.961,w*.096,.459,pane,.015,-.196)
     }
     B(0,1.612,-depth+.675,w*.196,.042,.477,brass)
   }else{
     for(let i of [-1,0,1]){
       const x=w*.243*i
       B(x,.719,-depth+1.253,.424,.111,.403,garden?0x315840:0x802d22)
       B(x,.368,-depth+1.253,.112,.667,.122,walnut)
       B(x,.081,-depth+1.253,.359,.079,.346,iron)
       art(garden?43:42,x,.913,-depth+1.422,.428,.416)
       soft(x,.025,-depth+1.231,.933,.864,contact)
     }
     B(0,.274,-depth+.99,w*.782,.028,.035,brass)
     for(let i=0;i<3;i++)bottle(w*(offset-.02)+i*.122,-depth+.615-.036*(i%2),1.166,i)
     art(14,-w*.23,1.311,-depth+.763,.267,.314)
     art(12,w*.295,1.409,-depth+.536,.528,.544)
   }
   for(const s of [-1,1]){
     B((hw-.083)*s,1.719,-depth/2,.122,3.446,depth,wood)
     G((hw-.151)*s,0,-depth*.5,-s*H,()=>{
       for(let i=-1;i<=1;i++){
         const x=depth*i/3
         art(wall,x,2.376,.003,depth/3+.012,2.23)
         art(panels,x,.669,.018,depth/3+.012,1.316)
       }
       B(0,1.313,.042,depth,.096,.081,wood)
       B(0,1.36,.046,depth,.032,.108,brass)
       B(0,3.26,.038,depth,.109,.103,wood)
       if(garden)for(let j=-2;j<=2;j++)art(13,j*1.135,2.991,.111,1.21,.581+r()*.51)
     })
     for(let j=0;j<2;j++){
       const z=-1.43-j*1.882,x=hw*s*.597
       const q=(seed+j*2+(s===1?3:0))%6
       const width=j===0?1.019:.877
       G((hw-.178)*s,2.165,z,-s*H,()=>{
         B(0,0,.025,width+.087,.957,.091,cap)
         art(24+q,0,0,.076,width,.876)
         if(!j&&!garden)art(cafe?22:23,.86*s,.016,.048,.501,.698)
         if(garden||j===1)art(12,s*.82,-.535,.154,.503,.606)
       })
       setting(x,z,key,j,cafe)
       B(x,2.956,z,.018,1.071,.018,cap)
       k.add(new T.CylinderGeometry(cafe?.215:.081,wine?.306:.249,.256,9,1,true).translate(x,2.443,z),garden?0x435941:cafe?jade:wine?0xd38b44:0x973d24)
       k.add(new T.SphereGeometry(.107,6,3).translate(x,2.281,z),skin.light)
       soft(x,2.279,z,.666,.666,skin.glow,0)
     }
   }
 }
 function front(key,x,w,id,open,last,frame,side,j,W){
   function glass(z){
     for(let a=0;a<4;a++)uv.setXY(a,.5+(x+(a%2-.5)*w)/W,a<2?1:0)
     k.add(sheet,frontage,M.makeScale(w,2.25,1).setPosition(x,1.642,z))
   }
   const cafe=['148','108','106','119','130','137','105a','193g','cannoli','dolci','175','190','roma','dolce','dolce2','caffe'].includes(key)
   if(open){
     glass(.057)
     if(last){
       B(side*(W*.5-.487),1.388,-.071,.975,2.766,.134,frame)
       art(cafe?18:47,side*(W*.5-.51),1.645,.014,.838,2.232)
     }
   }else if(cafe){
     art(19+(j+(side>0?2:0))%3,x,1.104,.067,w,1.197)
     art(j===0&&side===1?22:18,x,2.227,.067,w,1.082)
     glass(.088)
   }else if(id===18||id===19||id===20||id===8)card(id,x,1.642,.056,w,2.25)
   else{
     const idNum=Number(key)||key.length
     if(key==='grotta'||key==='trattoria'||key==='broome'||['123','bella','130','132a','191h','gennaro'].includes(key)){
       card(11+idNum%3,x,1.641,.055,w,2.245)
       for(let side of [-1,1])P(x+side*w*.448,1.621,.061,.035,2.147,0x794723)
       P(x,2.065,.062,w,.052,0x62451c)
     }else art(j===0?16:17,x,1.855,.057,w,1.82)
     art(36,x,.691,.069,w,.357)
     if(side===1&&j===1)art(12,x,1.127,.093,.61,.644)
     glass(.11)
   }
 }
 return {inside,front,setting,art}
}

// Several manually built storefronts share one footprint. Preserve each
// facade's actual key, including a side street or a split bay. Coordinates
// come from the same surveyed vertices and width subdivision as the mesh.
window.MulberryDining.register=function(k,b,lots,requested,mott=false){
 if(!k.originalPortals)return
 for(const [bin,,,,...frontages] of lots){
   const key=requested[bin],source=key&&k.originalPortals.byBin(String(bin)),points=b.members[bin]
   if(!source||!points)continue
   for(const [i,j,,names] of frontages){
      const keys=names.split(' '),at=keys.indexOf(key)
      if(at<0)continue
      const [a,t]=points[j],[d,e]=points[i],length=Math.hypot(d-a,e-t)
      const c=(d-a)/length,s=(t-e)/length,span=length/keys.length,u=span*(at+.5)
      const x=a+c*u,z=t-s*u,ry=Math.atan2(s,c),w=span-(mott?1.42:1.94)
      // The trattorias already contribute diningSeat anchors. Mott's
      // smaller tables have their own stools, and the jerky shop is retail.
      const staff=[]
      if(mott){
         staff.push({x:-.104*w,z:-5.61,y:0,ry:.024})
         if(key!=='59')staff.push({x:.297*w-.592,y:0,z:-3.29,ry:Math.PI/2,seat:.479,role:'seat'})
      }
      const y=(k.height?.(b.x,b.z)||0)+.02
      ;(k.landmarkRetail??=[]).push({...source,x,z,y,ry,s,c,w,depth:5.84,head:2.735,h:3.399,
         manual:true,landmark:true,staff,walls:[[-w/2,-5.84,w/2,mott?-4.4:-4.98]]})
      break
   }
 }
}
function materials(k,phase=fn=>fn(),texture=k.tex){
 const {T}=k,r=k.rng(31072)
 // Queue each sign sheet in seed order. A cancelled build owns no live
 // texture until sharedSheets publishes the complete set of materials.
 const tex=(w,h,paint)=>texture(w,h,(c,W,H)=>phase(function sheet(){paint(c,W,H)}))
 const signs={},panes=[]
 const text=(c,label,x,y,width,height,color,font='Georgia',weight='bold')=>{
   c.font=weight+' '+height+'px '+font;c.textBaseline='middle';c.textAlign='center'
   c.fillStyle=color;c.fillText(label,x,y,width)
 }
 function apple(c,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#a82529'
   for(let a of [-1,1]){c.beginPath();c.ellipse(a*15,0,27,33,-a*.37,0,2*PI);c.fill()}
   c.fillStyle='#527247';c.beginPath();c.ellipse(8,-36,17,6,-.63,0,2*PI);c.fill();c.restore()
 }
 const fascia=tex(2048,1536,(c,W,h)=>{
   let i=0
   for(let [id,[name,sub,bg,fg]] of Object.entries(fronts))phase(function shopName(){
      const x=i%4*512,y=Math.floor(i/4)*126;i++
      signs[id]=[x+2,y+2,508,122]
      c.save();c.translate(x,y)
      c.fillStyle=bg;c.fillRect(0,0,512,126)
      c.lineWidth=2;c.strokeStyle=fg;c.strokeRect(7,7,498,112)
      const script=/[a-z]/.test(name)
      if(id==='167'){
        text(c,'LA',55,60,79,82,fg);apple(c,132,57,.76);text(c,'MELA',245,60,142,82,fg);text(c,sub,410,60,160,51,fg)
      }else{
        if(id==='174'){
          c.fillStyle='#dca567';c.beginPath();c.ellipse(260,47,151,34,0,0,2*PI);c.fill()
        }
        text(c,name,256,script?52:50,id==='174'?240:462,script?75:69,id==='174'?'#651e19':fg,script?'"Brush Script MT",Georgia':'Georgia',script?'normal':'bold')
        text(c,sub,256,98,468,24,fg,'Arial')
      }
      c.restore()
   })
   phase(function streetSigns(){
   for(const [j,s] of ['MULBERRY ST','BROOME ST','GRAND ST','ONE WAY'].entries()){
     const x=j*512,y=7*126
     signs[s]=[x+2,y+2,508,122]
     c.save();c.translate(x,y)
     c.fillStyle=j<3?'#19563d':'#171a1b';c.fillRect(0,0,512,126)
     c.strokeStyle=c.fillStyle='#f5efe0';c.lineWidth=5;c.strokeRect(5,5,502,116)
     if(j===3){
       c.beginPath();c.moveTo(483,26);c.lineTo(111,26);c.lineTo(111,10);c.lineTo(21,63)
       c.lineTo(111,116);c.lineTo(111,100);c.lineTo(483,100);c.fill()
     }
     text(c,s,j===3?289:256,69,j===3?350:459,j===3?67:86,j===3?'#191919':'#f9f8ea','Arial')
     c.restore()
   }
   })
   // Blade signs seen edge-on from the sidewalks.
   for(let [j,key] of ['grotta','167','roma','173','164','176','175','190'].entries())phase(function blade(){
     const x=j*256,y=1008
     let [name,sub,bg,fg]=fronts[key]
     if(key==='roma'){bg='#204532';fg='#eee6bd'}
     signs[key+'B']=[x+2,y+2,252,524]
     c.save();c.translate(x,y);c.fillStyle=bg;c.fillRect(0,0,256,528)
     c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(10,10,236,508)
     if(key==='grotta'){
       c.fillStyle='#ad875d';c.fillRect(4,4,248,520)
       c.fillStyle='#e8d3ae';c.fillRect(10,150,236,170)
       for(let i=0;i<1300;i++){c.fillStyle=r()>.49?'#46201047':'#ffe6b94c';c.fillRect(256*r(),528*r(),r()*6,r()*6)}
       text(c,'GROTTA',128,81,223,114,'#6d3828')
       text(c,'RESTAURANT • BAR',128,201,215,30,'#52321c');text(c,'WINE CELLAR',128,259,189,31,'#52321c')
       text(c,'AZZURRA',128,383,226,103,'#683221');text(c,'EST. 1908',128,478,187,46,'#422b23')
     }else if(key==='167'){
       text(c,'LA',128,93,205,92,'#78202b');text(c,'MELA',128,186,197,95,'#78202b')
       apple(c,128,325,2);text(c,'EST. 1985',128,466,180,41,'#141614')
     }else{
       const chars=({roma:'CAFFÈ ROMA',173:'LUNELLA',164:'DA NICO',176:'BAR',175:'GELATO',190:'RAVIOLI'})[key]
       Array.from(chars).forEach((s,i)=>text(c,s,128,27+(i+.5)*478/chars.length,172,486/chars.length,fg,'Georgia'))
     }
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
      for(let [i,t] of ['FRESH  PASTA','Burrata e Pomodoro','Linguine alle Vongole','Tiramisù'].entries()){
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
 const flags=tile(256,c=>{
    c.fillStyle='#c3baaa';c.fillRect(0,0,256,256)
    for(let i=0;i<4400;i++){c.fillStyle=r()<.4?'#1716132b':'#ffffff26';c.fillRect(r()*256,r()*256,1.2,1.2)}
    c.fillStyle='#766d64';c.fillRect(0,0,256,2);c.fillRect(0,0,2,256)
 })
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
 const mat=(map,opts)=>new T.MeshStandardMaterial({map,roughness:.85,...opts})
 return {signs,panes,lettering:mat(fascia,{emissiveMap:fascia,emissive:0x655944}),glass:mat(panesTex,{roughness:.38,emissiveMap:panesTex,emissive:0x594d3e}),
    brick:mat(masonry,{vertexColors:true}),rail:mat(fret,{side:T.DoubleSide,alphaTest:.38,color:0x262824}),marquee:mat(welcome,{alphaTest:.43,emissive:0x464341}),
    flags:mat(flags),boards:mat(boards),glow,light:new T.MeshBasicMaterial({color:0xffde93})}
}
// One compact printed sheet across all three blocks. All of the illustration
// and type here is original vector work. No camera images or canvas readback.
function mulberryPrint(k,phase=fn=>fn(),texture=k.tex){
 const T=k.T,r=k.rng(235776),rects={}
 const paper=texture(1024,1024,c=>{
   const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
   const type=(str,x,y,size,width,f,font='Georgia',style='bold')=>{
     c.fillStyle=f;c.font=style+' '+size+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,width)
   }
   const panel=(id,x,y,w,h,f,fn)=>{
      rects[id]=[x+2,y+2,w-4,h-4]
      phase(function signage(){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(f)rect(0,0,w,h,f)
         fn();c.restore()
      })
   }
   const cream='#f2e9cb',red='#b03122',green='#154833',umber='#714338'
   panel('piazza',0,0,256,384,'#c3967d',()=>{
     // A trompe-l’œil arcade receding into a small piazza.
     let sky=c.createLinearGradient(0,0,0,384)
     sky.addColorStop(0,'#b88c79');sky.addColorStop(.52,'#efd8bc');sky.addColorStop(.78,'#b69283');sky.addColorStop(1,'#d4c0ac')
     rect(0,0,256,384,sky)
     function arch(x,y,w,h,t){
        const p=new Path2D()
        p.moveTo(x-w*.5,y);p.arc(x,y-h+w*.5,w*.5,Math.PI,2*Math.PI);p.lineTo(x+w*.5,y)
        for(const [width,color] of [[t*1.38,'#603e38'],[t*1.24,'#e8cdb5'],[t*.89,'#c8a28b'],[t*.38,'#f1d3bb']]){
          c.strokeStyle=color;c.lineWidth=width;c.stroke(p)
        }
        c.fillStyle='#684939';c.fill(p)
        rect(x-w*.5,y-h+w*.5,w*.173,h-w*.5,'#946951')
        rect(x-w*.72,y-h+w*.5-5,w*.29,7,cream)
     }
     for(let i=0;i<7;i++){
       const x=i*38,a=i>3?i-3:3-i
       rect(x-17,131-a*13,39,139+a*13,i%2?'#a37768':'#bc9074')
       for(let j=0;j<4;j++)rect(x-17,130-a*13+j*22,39,3,'#e7c8b0')
       arch(x,182,16,39+a*12,4);arch(x,269,26,61,5)
     }
     rect(-9,168,68,110,'#9e715a');arch(28,274,39,96,11)
     arch(211,281,69,136,13)
     for(let a of [-1,1]){
       c.save();c.translate(123+a*126,0);c.scale(a,1)
       rect(-35,0,113,304,'#ba8e78');arch(-12,293,52,193,12)
       for(let j of [44,55,68,91,253])rect(-51,j,74,4,cream)
       c.restore()
     }
     for(let i=0;i<86;i++){
       let x=256*r(),y=273+r()*82,s=(y-244)*(.37+r()*.2)
       rect(x-s*.16,y-s,s*.32,s*.58,[umber,'#f4ddbe','#907263','#644c40','#463832'][i%5])
       rect(x-s*.1,y-s*1.23,s*.21,s*.24,umber)
       rect(x-s*.11,y-s*.51,s*.055,s*.51,umber)
       rect(x+s*.05,y-s*.51,s*.072,s*.49,'#674637')
     }
     for(let i=0;i<5;i++)rect(0,i*78+12,256,2,'#67423088')
     for(let i=0;i<5200;i++)rect(256*r(),384*r(),r()*5,2.5*r(),i%3?'#ffeee92b':'#7a4e3e25')
   })
   panel('corner',256,0,64,384,'#e4d9c8',()=>{
     for(let [i,a] of [...'RISTORANTE'].entries())type(a,32,24+i*37.2,39,46,red)
   })
   panel('cortile',320,0,384,244,'#e5d9bb',()=>{
     for(let j=0;j<4;j++){
       c.strokeStyle=green;c.lineWidth=j===0?5:2
       c.strokeRect(8+6*j,8+6*j,368-12*j,228-12*j)
     }
     for(let i=0;i<30;i++){
       c.fillStyle=green;c.beginPath();c.ellipse(40+(i%2)*304,36+12*(i>>1),5,13,(i%3-1)*.41,0,PI*2);c.fill()
     }
     type('RISTORANTE ITALIANO',192,59,19,246,green)
     type('IL CORTILE',192,123,54,275,'#7a251e')
     type('GIARDINO',192,187,21,178,green)
   })
   panel('bella',704,0,142,384,'#d47842',()=>{
     for(let [i,a] of [...'CASABELLA'].entries())type(a,70,27+i*39+(i>=4?12:0),43,80,'#25352d','Georgia','italic bold')
     for(let x of [11,127])rect(x,8,3,366,umber)
   })
   panel('napoli',846,0,178,384,'#211e1a',()=>{
      type('CAFFÈ',89,44,38,152,cream)
      for(let [i,a] of [...'NAPOLI'].entries())type(a,89,91+i*52,54,111,'#d8b470')
      for(let x of [6,168])rect(x,6,3,372,'#c6ab70')
   })
   const ribbons=[['address','167 MULBERRY ST.',green,cream],['mela','LA     MELA',cream,green],['trattoria','RISTORANTE',red,cream],
     ['sea','SEAFOOD',umber,cream],['dolce','PASTICCERIA',green,cream],['pasta','PASTA FRESCA',red,cream]]
   for(let [i,[id,t,bg,ink]] of ribbons.entries())panel(id,320+i%2*192,244+(i>>1)*46,192,46,bg,()=>{
     type(t,96,25,25,178,ink)
     if(i===1){
       c.fillStyle=red;c.beginPath();c.ellipse(79,25,10,11,0,0,PI*2);c.fill()
       rect(79,10,7,4,green)
     }
   })
   panel('grotta',0,384,768,76,'#a52925',()=>{
     rect(0,5,768,4,cream)
     type('Grotta Azzurra Ristorante',348,43,46,469,'#f1c178','Georgia','italic bold')
     type('177 Mulberry St.',671,47,21,165,'#f3cd80','Georgia','italic bold')
     type('1908',58,48,24,90,'#f3cd80')
   })
   panel('canoli',768,384,256,76,'#191919',()=>{
      c.shadowBlur=9;c.shadowColor='#ff114e';type('CANNOLI KING',128,41,30,239,'#ff9acc','Arial')
   })
   const chalk=[['Dolci','Cannoli','Tiramisù','Biscotti','Cappuccino'],['Primi','Ravioli','Lasagne','Gnocchi','Linguine'],['Antipasti','Caprese','Calamari','Prosciutto','Bruschetta'],['Vini','Barolo','Chianti','Pinot Grigio','Prosecco'],['Gelati','Pistacchio','Nocciola','Limone','Stracciatella'],['Secondi','Saltimbocca','Piccata','Parmigiana','Scaloppine']]
   for(let [i,[title,...rows]] of chalk.entries())panel('board'+i,(i%6)*170,460,170,234,i%2?'#192421':'#fff1d2',()=>{
      const ink=i%2?cream:umber
      c.lineWidth=2;c.strokeStyle=ink;c.strokeRect(8,8,154,218)
      type(title,85,41,34,145,i%2?'#ffe3a2':'#ac3727','Georgia','italic bold')
      for(let [j,t] of rows.entries()){
        rect(28,65+j*39,114,1,ink)
        type(t,85,87+39*j,19,140,ink,'Georgia','italic')
      }
   })
   for(let first=102;first<=205;first+=13)phase(function numbers(){
      for(let n=first;n<first+13;n++){
         const x=(n-102)%16*64,y=694+((n-102)>>4)*35
         rects['n'+n]=[x+2,y+2,60,31]
         c.save();c.translate(x,y);rect(0,0,64,35,'#16191b')
         c.lineWidth=1;c.strokeStyle='#d5b26f';c.strokeRect(4,4,56,27)
         type(n,32,19,24,50,cream);c.restore()
      }
   })
   for(let [i,bg] of [green,'#7b1d22','#171918','#ede4d0'].entries())panel('trim'+i,i*256,940,256,84,null,()=>{
      rect(0,0,256,48,bg)
      for(let j=0;j<4;j++){
        c.fillStyle=bg;c.beginPath();c.arc(32+64*j,44,31.9,0,PI);c.fill()
        c.strokeStyle=i===3?red:'#eac98f';c.lineWidth=3;c.beginPath();c.arc(32+64*j,44,29.8,0,PI);c.stroke()
      }
      rect(0,7,256,4,i===3?red:'#eac98f')
   })
 })
 paper.anisotropy=4
 phase(function uploadPrint(){paper.needsUpdate=true})
 return {rects,mat:new T.MeshStandardMaterial({map:paper,roughness:.87,alphaTest:.44,emissiveMap:paper,emissive:0x3f362a,side:T.DoubleSide})}
}
// Adjacent blocks share both sheets. Running through the same cancellable
// cursor also lets a direct build finish a partially painted staged job.
window.MulberryDining.prepare=function(k,done){
 if(!k.shared.trattoria)return k.sharedSheets('trattoria',trattoria,()=>window.MulberryDining.prepare(k,done))
 if(!k.shared.mulberryPrint)return k.sharedSheets('mulberryPrint',mulberryPrint,done)
 return done()
}
// Reuse the regional masonry shaders and profile sections when the adjacent
// tenement district is present, without initializing its illustration atlas.
window.MulberryDining.street=function(k,skin,near,south=false){
 const {T,box:B,plane:P,group:G}=k,page=near?(k.shared.mulberryPrint??=mulberryPrint(k)):null
 const {rail:strip=B,raised=B,post=B}=window.ChinatownCraft?.(k,skin,false)||{}
 const M=new T.Matrix4(),s=new T.Vector3(),quad=new T.PlaneGeometry(),uv=quad.attributes.uv
 function label(mat,rect,W,H,x,y,z,w,h,ry,rx=0){
   const [u,v,U,V]=rect
   for(let i=0;i<4;i++)uv.setXY(i,(u+U*(i&1))/W,1-(v+V*(i>>1))/H)
   k.add(quad,mat,(rx?M.makeRotationX(rx):M.makeRotationY(ry)).scale(s.set(w,h,1)).setPosition(x,y,z))
 }
 function card(id,x,y,z,w,h,yaw=0){
   const glass=typeof id==='number'
   label(glass?skin.glass:skin.lettering,glass?skin.panes[id]:skin.signs[id],glass?1024:2048,glass||!south?1536:2048,x,y,z,w,h,yaw)
 }
 function print(id,x,y,z,w,h,yaw=0,rx=0){label(page.mat,page.rects[id],1024,1024,x,y,z,w,h,yaw,rx)}
 function pole(x,y,z,X,Y,Z,a,m){
    const l=Math.hypot(X-x,Y-y,Z-z)
    if(l>1e-5)B((X+x)/2,(Y+y)/2,(Z+z)/2,a,a,l,m,Math.atan2(X-x,Z-z),-Math.asin((Y-y)/l))
 }
 function blade(key,x,y,z,w,h){
    for(let sign of [-1,1]){
      B(x,y+sign*h*.51,z*.68,.061,.066,z*1.39,iron)
      print(key,x+sign*.037,y,z,w,h,sign*H)
    }
    B(x,y,z,.052,h,w,0x433934)
 }
 const globe=new T.SphereGeometry(1,7,4),pot=new T.CylinderGeometry(.227,.174,.425,7,1,true)
 const rib=new T.CylinderGeometry(.247,.247,.076,7,1,true)
 const canopy=new T.CylinderGeometry(.039,1.079,.447,8,1,true),cap=new T.CylinderGeometry(.022,.594,.497,8,1,true)
 const lining=canopy.clone()
 for(let i=0;i<lining.index.count;i+=3){
   const ids=lining.index.array,tmp=ids[i];ids[i]=ids[i+2];ids[i+2]=tmp
 }
 const normals=lining.attributes.normal.array
 for(let i=0;i<normals.length;i++)normals[i]*=-1
 function lamp(x,h,z=.425){
   B(x,h-.067,z*.5,.043,.055,z,iron)
   k.add(globe,skin.light,M.makeScale(.119,.156,.119).setPosition(x,h,z))
   B(x,h-.173,z,.109,.068,.109,0x4a3420)
 }
 function shrub(x,z,dine){
   k.add(pot,0x8c482b,M.makeTranslation(x,.229,z));k.add(rib,0xb15b3f,M.makeTranslation(x,.414,z))
   for(let j=0;j<3;j++)for(let a of [0,PI]){
     const yaw=a+j*1.047
     dine.art(12,x+Math.sin(yaw)*.046,.697,z+Math.cos(yaw)*.046,.953,.933,yaw)
     dine.art(13,x+Math.sin(yaw)*.037,.857,z+Math.cos(yaw)*.037,.7,.449,yaw,0,.04*j)
   }
 }
 function umbrella(x,z,key){
   const color=({napoli:0xbe1926,'130':0xb42020,'125':0x9abe50,'123':0x95ba55,'127':0xe17f24,
     bella:0xe78e3d,'165':crimson,trattoria:0xffcd34,'148':0x9c241d,'108':0x7e2634,gelso:iron,
     '129':0xbd201c,gennaro:0xb51e19,'141':jade,'134':0xc13621})[key]
   if(!color)return
   const pagoda=key==='napoli'||key==='130'
   const y=pagoda?2.434:2.365
   B(x,y*.5,z,.044,y,.044,0x64492e)
   k.add(canopy,color,M.makeTranslation(x,y,z))
   k.add(lining,0x81553a,M.makeScale(.995,.965,.995).setPosition(x,y-.018,z))
   if(pagoda)k.add(cap,color,M.makeTranslation(x,y+.293,z))
   B(x,y+(pagoda?.565:.27),z,.066,.113,.066,amber)
   for(let j=0;j<8;j+=2)pole(x,y+.171,z,x+Math.cos(j*PI/4)*1.077,y-.23,z+Math.sin(j*PI/4)*1.077,.027,0x49341f)
 }
 function lintel(key,w,frame,open,serves,cafe){
    const n=parseInt(key,10)||({gennaro:129,grotta:177,roma:178,napoli:130,garden:186})[key]
    const mela=key==='167'||key==='169',italy=['grotta','broome','trattoria','wine'].includes(key)
    const napoli=key==='napoli'||key==='130'||key==='191h'
    if(Number.isInteger(n)&&n>=102&&n<=205)print('n'+n,0,2.458,.178,.414,.213)
    if(italy){
      strip(0,3.195,.204,w,.549,.307,0x26382d)
      strip(0,3.414,.201,w,.118,.471,0x415646)
      strip(0,2.932,.244,w,.11,.462,0x172d24)
      for(let a of [-1,0,1]){
        const x=a*w*.354
        pole(x,3.473,.076,x,3.698,.637,.039,iron)
        B(x,3.64,.624,.174,.141,.158,jade)
        P(x,3.569,.624,.141,.134,skin.light,0,H)
      }
      if(key==='trattoria'||key==='broome'){
         const x=(w*.5-.204)*(key==='trattoria'?1:-1)
         raised(x,1.397,.226,.391,2.794,.182,0xe1cab2)
         print('corner',x,1.454,.326,.337,2.487)
      }
    }else{
      const lip=mela?0x683533:napoli?0xa57e4a:frame
      strip(0,3.49,.218,w,.061,.184,lip)
      strip(0,2.843,.22,w,.055,.184,lip)
      if(mela||napoli||key==='148'||key==='174'){
         for(let a of [-1,1]){
           let x=a*(w/2-.143)
           post(x,1.511,.175,.227,2.625,.174,napoli?0xd4c9b9:mela?0x762226:0x58352c)
           for(let u of [-1,0,1])P(x+u*.052,1.541,.267,.019,2.35,napoli?0x998c76:0x331c1b)
           raised(x,.173,.19,.294,.351,.207,0x827461)
           lamp(x,2.197)
         }
         for(let a of [-1,0,1]){
            const x=a*w*.334
            pole(x,3.473,.091,x,3.636,.633,.029,iron)
            B(x,3.59,.661,.205,.104,.152,0x372d27,.015,-.18)
            P(x,3.53,.659,.188,.111,skin.light,0,H)
         }
      }
    }
    if(key==='125')blade('cortile',w*.295,6.171,2.148,2.285,1.507)
    if(key==='127')blade('bella',-w*.242,6.7,1.645,1.14,4.76)
    if(key==='130')blade('napoli',-w*.481,6.191,1.352,.812,3.736)
    if(!serves)return
    if(open&&['167','174','129','napoli','125','148','108'].includes(key))card(21,1.55,2.017,.229,.794,.314)
    if(open&&w>6){
      const x=-(w*.5-.47)
      raised(x,1.482,.209,.718,.927,.154,0x9e7749)
      print('board'+(cafe?0:n%5+1),x,1.482,.291,.654,.858)
    }
 }
 function hem(key,w,h,z,cloth,cafe,triColor,sells){
    // Canvas binding and separate hand-painted valance. The top fascia is
    // the name board, never compressed into this shallow strip.
    P(0,h-.009,z,w,.026,0xe3c894)
    if(key==='167'){
      for(let [j,design] of ['address','mela','trattoria'].entries())print(design,(j-1)*w/3,h-.11,z+.006,1.655,.199)
    }else if(['grotta','trattoria','wine','broome'].includes(key)){
      print('grotta',0,h-.093,z+.006,Math.min(5.984,w*.935),.262)
    }else if(key==='132'||key==='123'){
      print(key==='132'?'sea':'pasta',0,h-.101,z+.006,1.44,.201)
    }else if(!triColor&&(cafe||sells)){
      const n=Math.max(3,Math.floor(w/1.71)),variant=cafe?3:cloth===jade?0:cloth===crimson?1:2
      for(let j=0;j<n;j++)print('trim'+variant,w*((j+.5)/n-.5),h-.198,z+.007,w/n,.286)
    }else P(0,h-.181,z,w,.022,0xe3c894)
    if(['167','174','108','130','148','136','125','trattoria','roma'].includes(key)){
      for(let i=0;i<17;i++){
        const x=(i/16-.5)*(w-.216)
        P(x,h-.226,z+.012,.019,.127,iron)
        B(x,h-.301,z,.063,.081,.069,skin.light)
      }
    }
 }
 return {strip,post,raised,pole,card,print,lamp,shrub,umbrella,lintel,hem}
}

// The former East River Savings Bank closes the view west along Spring.
// Preserve the measured chamfer, pale giant order and stepped conversion roof.
window.MulberryDining.bank=function({k,B,G,P,R,m,M,near,mid,grade,fill,sign},b,y,h){
 const stone=0xcbbba1,pale=0xd8cdb9,lead=0x565956,slab=0xaba393
 const top=h-5.443,order=y+11.043,tray=order+3.191,rise=(top-tray-.5)/10
 const low=Math.min(...b.p.map(([x,z])=>grade(x,z)))-.59,card=mid?nolitaPrint(k):null
 fill(b.p,top,lead)
 for(let f of b.edges)G(f.x,0,f.z,f.a,()=>{
   const {w,i}=f,short=i===0,publicSide=f.bays,paint=publicSide?pale:0x998b7a
   const count=[2,10,7,9,7][i],pitch=w/(count+.54),facade=i===1||i===4
   if(!mid){
      k.add(m.tint(paint),m.distant,M.makeScale(w,top-low,1).setPosition(0,(top+low)*.5,0),count,13)
      return
   }
   P(0,(top+low)*.5,.002,w,top-low,paint)
   for(let j=0;j<count;j++){
     const x=pitch*(j+.5-count*.5),W=pitch*(short?.53:publicSide?.719:.616)
     for(let l=0;l<10;l++){
       const v=tray+(l+.5)*rise
       if(!publicSide&&(l<2||j===2||j===5||i===3&&j===6))continue
       card('glass'+((j*7+17*l+1)%4),x,v,.033,W,.679*rise)
       if(near&&publicSide){
          P(x,v,.042,.058,.691*rise,lead)
          P(x,v+.683,.048,W,.052,lead)
          P(x,v-.349*rise,.061,W+.137,.082,0x897b6e)
          if(l===9)B(x-W*.5-.305,v,.152,.299,rise+.061,.375,stone)
       }
     }
   }
   for(let v of [order,tray,top-2*rise-.511,top-.361]){
     B(0,v,.182,w,.239,.414,slab)
     B(0,v+.194,.261,w+.045,.145,.668,pale)
   }
   if(!publicSide){
     for(let j of [-1,1])B(w*.37*j,(top+tray)*.5,.094,.427,top-tray,.179,0x887969)
     return
   }
   for(let j=0;j<count;j++){
      const x=pitch*(j+.5-count*.5)
      card('glass'+(j%3),x,order+1.619,.037,pitch*.586,1.966)
      if(near){
         B(x,order+.631,.139,pitch*.763,.147,.316,stone)
         P(x,order+1.618,.113,.057,1.957,lead)
      }
   }
   const n=short?1:i===1?8:5,span=(w-3.332)/n,bench=order-.583
   for(let j=0;j<n;j++){
     const x=span*(j+.5-n*.5)
     const t=grade(f.x+x*f.c,f.z-x*f.s),height=bench-t
     const door=short||i===1&&j===4
     card('glass3',x,(bench+t)*.5,.064,span-.19,height+.32)
     if(!near)continue
     for(let v of [.31,.67,.735])B(x,t+height*v,.118,span-.044,.106,.164,lead)
     for(let s of [-1,1])B(x+span*.174*s,(t+bench)*.5,.11,.077,height,.149,lead)
     if(door){
       B(x,t+1.346,.241,2.176,2.813,.385,lead)
       for(let s of [-1,1]){
          card('glass4',x+s*.512,t+1.327,.449,.916,2.294)
          B(x+s*.129,t+1.333,.511,.047,.805,.101,amber)
       }
       B(x,t+2.948,.519,2.983,.224,1.096,0x3a4549)
       if(short)sign('DUANE READE',x,t+3.542,.194,3.359,.471)
     }else B(x,t+.101,.239,span,.391,.536,slab)
   }
   if(facade)for(let j=0;j<=n;j++){
      const x=span*(j-n*.5),r=Math.min(.571,span*.195)
      const t=grade(f.x+x*f.c,f.z-x*f.s)
      R(x,t+.482,.347,x,bench-.423,.347,r,stone,near?10:6)
      if(near){
        for(let a of [-1,1]){
           const v=a===1?bench-.354:t+.237
           B(x,v,.34,r*2.451,.606,r*2.14,pale)
           B(x,v-.251*a,.34,r*2.566,.131,r*2.224,slab)
           B(x,v+.292*a,.34,r*2.672,.094,r*2.356,pale)
        }
        for(let a=-2;a<=2;a++){
           const u=a*.471
           P(x+Math.sin(u)*r,(t+bench)*.5,.361+Math.cos(u)*r,.046,bench-t-1.184,slab,u)
        }
      }
   }
   if(near){
     for(let a of [-1,1]){
        const x=a*(w*.5-.715)
        for(let j=0;j<20;j++)B(x,order-.359-(j+.5)*.582,.151,1.425,.553,.276,stone)
     }
     B(0,top-.914,.163,w,.18,.526,lead)
     B(0,order-.417,.149,w,.362,.543,pale)
   }
 })
 G(b.main.x,top,b.main.z,b.main.a,()=>{
    B(0,1.668,-13.361,17.615,3.377,19.362,slab)
    B(0,4.426,-14.639,9.137,2.087,11.291,0x736f67)
    if(mid)for(let j=0;j<4;j++)G(0,0,-13.361,j*H,()=>{
       for(let i=-3;i<=3;i++)card('glass'+((j+i+4)%4),i*2.367,1.498,j%2?8.817:9.695,1.812,2.3)
    })
 })
 return true
}

// 75 Kenmare replaced the garage in the city footprint layer. Set the
// principal street wall, lobby band and recessed top floor independently.
window.MulberryDining.kenmare=function({k,B,G,P,M,icon,m,near,mid,grade,fill},b){
 const bronze=0x9c784a,frame=0x363735,ridge=0xe5d9c4,cast=0xc8b69c,ash=0x938375
 const card=mid?nolitaPrint(k):null
 const floors=b.p.map(([x,z])=>grade(x,z)),base=Math.min(...floors)-.54
 const y=grade(b.main.x,b.main.z),upper=Math.max(y+4.184,...floors.map(h=>h+3.473))
 const cap=y+19.808,rise=(cap-upper)/5
 fill(b.p,cap,0x887f70)
 for(let f of b.edges)G(f.x,0,f.z,f.a,()=>{
    const {w,i}=f,primary=i===2||i===3
    if(!mid||!primary){
       k.add(m.tint(cast),m.distant,M.makeScale(w,cap-base,1).setPosition(0,(cap+base)*.5,0),Math.max(2,Math.round(w/3.27)),6)
       return
    }
    const n=primary&&i===2?12:11,step=w/n
    P(0,(cap+base)*.5,.011,w,cap-base,cast)
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*step,lip=step*.176
      const pavement=grade(f.x+x*f.c,f.z-x*f.s)
      // Set the first reveal slightly inside the perpendicular return.
      const column=x-step*.5+lip*.5+(j===0?.019:0)
      B(column,(upper+cap)*.5,.213,lip,cap-upper,.534,ridge)
      if(near){
         // Channeled precast jambs. Deep reveals alternate bronze and limestone.
         B(column-lip*.302,(upper+cap)*.5,.488,.055,cap-upper,.032,ash)
         B(column+lip*.107,(upper+cap)*.5,.49,.04,cap-upper,.031,ash)
         B(column+lip*.52,(upper+cap)*.5,.213,.091,cap-upper,.423,bronze)
      }
      const X=x+lip*.5-.046
      for(let q=0;q<5;q++){
         const v=upper+(q+.5)*rise
         card('glass'+((j*11+q*7+3*j*q)%4),X,v,.037,step-lip-.144,rise-.115)
         if(!near)continue
         B(X,v-rise*.409,.125,step-lip-.09,.305,.159,bronze)
         B(X,v+rise*.459,.132,step-lip-.073,.156,.183,ash)
         B(X-.21*step,v,.148,.061,rise-.131,.162,frame)
         P(X,v+rise*.281,.104,step-lip-.182,.056,frame)
      }
      const height=upper-pavement-.238,Y=upper-.323-height/2
      const entry=i===3&&j===6
      const shopH=Math.min(height,4.65)
      card('glass'+(entry?4:j%2?3:0),x,pavement+shopH*.5,.039,step,shopH+.192)
      if(height>shopH){
         card('glass3',x,upper-.28-(height-shopH)*.5,.04,step,height-shopH+.114)
         B(x,pavement+shopH,.13,step,.129,.193,bronze)
      }
      if(!near)continue
      B(column,(upper+pavement)*.5-.175,.149,lip*.953,height+.473,.422,j%2?bronze:cast)
      B(x,pavement+.022,.154,step,.37,.233,frame)
      B(X,Y,.13,.069,height,.133,bronze)
      B(x,upper-.954,.117,step,.057,.142,bronze)
      if(entry){
        B(X,pavement+2.878,.881,step+.611,.156,1.907,frame)
        B(X,pavement+2.906,1.853,step+.667,.082,.056,bronze)
        for(let a of [-1,1]){
          B(X+a*.918,pavement+1.362,.157,.101,2.818,.171,frame)
          B(X+a*.174,pavement+1.214,.223,.034,.916,.047,bronze)
        }
      }
    }
    B(0,upper-.183,.169,w,.317,.498,ridge)
    B(0,cap-.133,.234,w,.326,.536,ridge)
    if(near)B(0,cap+.015,.31,w,.05,.611,ash)
 })
 // Penthouse orientation follows Mulberry. Extents are inside the surveyed
 // polygon, independent of the next parcel to the north.
 G(b.main.x,cap,b.main.z,b.main.a,()=>{
    B(1,1.504,-13.556,24.01,3.071,18.421,cast)
    B(1,3.101,-13.556,24.371,.155,18.693,ash)
    if(!mid)return
    for(let i=0;i<4;i++)G(1,0,-13.556,i*H,()=>{
       const n=i%2?6:8
       for(let j=0;j<n;j++)icon(72+(j+i)%12,(j+.5-n/2)*2.861,1.561,i%2?12.024:9.225,2.314,2.765)
    })
    if(!near)return
    for(let j=-4;j<=4;j++)B(j*3.1,.525,-1.337,.064,1.071,.064,frame)
    B(0,1.067,-1.337,25,.066,.066,frame)
    B(0,.055,-1.337,25,.066,.066,frame)
    for(let j=0;j<4;j++)B(-4.276+3.56*j,3.828,-14.852,2.712,1.341,2.207,0x817564)
 })
 return true
}
function nolitaPrint(k){
 const T=k.T
 const shirt=k.shared.mulberryNolita??=nolitaLetters(k)
 const q=new T.PlaneGeometry(),M=new T.Matrix4(),s=new T.Vector3(),uv=q.attributes.uv
 function card(id,x,y,z,w,h,ry=0){
   let [u,v,W,H]=shirt.boxes[id]
   for(let i=0;i<4;i++)uv.setXY(i,(u+W*(i&1))/512,1-(v+H*(i>>1))/768)
   k.add(q,shirt.mat,M.makeRotationY(ry).scale(s.set(w,h,1)).setPosition(x,y,z))
 }
 return card
}
function nolitaLetters(k){
 const {T}=k,boxes={},r=k.rng(523619)
 const t=k.tex(512,768,c=>{
   const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
   const text=(s,x,y,h,w,f,font='Georgia')=>{
      c.font='bold '+h+'px '+font;c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
   }
   const tile=(key,x,y,w,h,bg,fn)=>{
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     if(bg)rect(0,0,w,h,bg);boxes[key]=[x+2,y+2,w-4,h-4];fn();c.restore()
   }
   const black='#191c1d',gold='#d5b673',white='#f1edde'
   tile('spring',0,0,512,72,'#26231e',()=>{
     text('THE SPRING LOUNGE',256,29,43,464,gold)
     text('48  SPRING  STREET',256,55,15,256,'#f8d79d')
   })
   tile('news',0,72,512,74,black,()=>{
     text('MULBERRY',88,29,23,123,white,'Arial')
     text('ICONIC',256,28,46,203,white,'Arial')
     text('MAGAZINES',420,29,22,123,white,'Arial')
     rect(15,51,483,1,'#d4bda3')
     text('188 MULBERRY ST     •     MAGAZINES     •     LOTTO     •     GROCERIES',256,62,12,468,white,'Arial')
   })
   tile('urban',0,146,256,60,'#39251c',()=>{
     text('URBAN BACKYARD',128,25,24,215,white)
     text('180   •   COFFEE',128,44,12,148,gold)
   })
   tile('shark',256,146,256,60,'#191d1f',()=>{
     c.beginPath();c.moveTo(13,34)
     for(let [x,y] of [[43,21],[107,18],[132,3],[128,18],[169,26],[206,27],[242,7],[227,30],[239,51],[207,34],[152,41],[122,42],[140,56],[93,42],[55,42],[25,38],[49,35]])c.lineTo(x,y)
     c.closePath();c.strokeStyle=white;c.lineWidth=2;c.stroke()
     for(let j=0;j<3;j++)rect(61+5*j,23,1,12,white)
     rect(38,28,3,3,white)
   })
   for(let a=0;a<2;a++)tile('covers'+a,256*a,206,256,182,'#28221f',()=>{
      const colors=['#ece3d0','#e9c55a','#8b9b99','#c88f76','#ce2022','#19437c','#403538','#e5ac77']
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
         const x=i*41+5,y=j*58+6
         rect(x,y,39,54,colors[(i+j+a)%8])
         rect(x+2,y+2,35,18,colors[(j+3*i+2*a)%8])
         c.fillStyle=['#9e6e4c','#b49773','#564031','#322529'][Math.floor(r()*4)]
         c.beginPath();c.ellipse(x+20,y+28,9,14,0,0,PI*2);c.fill()
         c.beginPath();c.ellipse(x+20,y+50,18,9,0,PI,2*PI);c.fill()
         text(['Art','NY','LOOK','City','JAZZ','FILM'][Math.floor(r()*6)],x+20,y+12,13,36,i%2?white:black)
         rect(x+1,y+55,40,2,gold)
         rect(x+29,y+41,8,10,white)
      }
   })
   tile('shrub',0,388,128,124,null,()=>{
      for(let i=0;i<184;i++){
        const t=r()*2*PI,l=r()**.5
        const x=64+l*Math.cos(t)*52,y=62+l*Math.sin(t)*52
        c.fillStyle=['#132d19','#405c30','#778445','#254631','#bbaf4f'][Math.floor(r()*5)]
        c.beginPath();c.ellipse(x,y,4.12,10.2,t+r()*1.4,0,PI*2);c.fill()
      }
   })
   tile('counter',128,388,384,124,'#452519',()=>{
     const wash=c.createLinearGradient(0,0,0,124)
     wash.addColorStop(0,'#b47836');wash.addColorStop(.6,'#402219');wash.addColorStop(1,'#a2754b')
     rect(0,0,384,124,wash)
     for(let j=0;j<2;j++){
       let y=47+j*43
       for(let x=1;x<381;x+=14){
          const h=r()*12+9
          rect(x,y-h,11,h,['#833625','#223b25','#483428'][Math.floor(r()*3)])
          rect(x+3,y-h-7,4,7,'#322616')
          rect(x+1,y-h*.75,9,h*.42,r()>.3?white:gold)
       }
       rect(0,y,384,6,'#815333');rect(0,y+5,384,2,gold)
     }
     for(let x=18;x<384;x+=53){
       rect(x-13,94,30,25,'#f7dead');rect(x-14,90,32,6,'#dec7a8')
       rect(x-11,104,26,6,'#734422')
     }
     for(let j=0;j<4;j++)rect(0,1+j*28,384,3,'#fff4d717')
   })
   for(let j=0;j<6;j++)tile('glass'+j,(j%3)*170,512+128*Math.floor(j/3),170,128,'#252a28',()=>{
     const wash=c.createLinearGradient(0,0,0,128)
     wash.addColorStop(0,['#486174','#6c7882','#4d595d','#444b4b','#44372f','#483e35'][j])
     wash.addColorStop(.51,j===4?'#3d2d23':'#353835')
     wash.addColorStop(1,j===5?'#6a432e':'#1f2322')
     rect(0,0,170,128,wash)
     if(j===1||j===2){
       const h=j===1?73:34
       rect(0,0,170,h,j===1?'#978677':'#868175')
       for(let i=0;i<h;i+=3)rect(0,i,170,1,'#46291931')
     }
     if(j===5){
        // Coffee service, amber back bar and small stacks of nested cups.
        for(let i=0;i<8;i++){
           const x=3+i*21
           rect(x,39,15,19,i%2?'#693922':'#ac7648')
           rect(x+2,42,11,7,i%2?'#bea26c':'#fff1c9')
           rect(x,58,18,2,'#392319')
        }
        rect(0,60,170,2,'#bd8748')
        rect(0,74,95,15,'#302b26')
        rect(0,72,95,4,'#93836c')
        for(let i=0;i<4;i++){
           rect(6+i*22,79,9,3,'#b5b19f')
           rect(6+i*22,84,18,1,'#dbc791')
           rect(6+i*22,88,9,3,'#5c4436')
           rect(6+i*22,90,10,6,white)
        }
        for(let i=0;i<4;i++){
           let x=103+i*15
           for(let t=0;t<5+i;t++)rect(x-.064*t,96-t*2.1,8+.14*t,3.2,t%2?white:'#c99f68')
        }
        rect(0,99,170,9,'#945735')
     }else if(j===4){
        rect(0,82,170,7,'#a67540')
        for(let x=20;x<170;x+=45){
           rect(x,76,30,50,'#633925')
           rect(x+3,82,24,29,'#2e2929')
        }
     }
     if(j>=4){
        for(let x=24;x<170;x+=65){
           rect(x,0,1,24,'#100d09')
           const glow=c.createRadialGradient(x,25,1,x,25,36)
           glow.addColorStop(0,'#ffd488ba');glow.addColorStop(1,'#f8972800')
           rect(x-36,0,72,62,glow);rect(x-3,22,7,6,white)
        }
     }
     // Reflections cross the glass at an angle.
     c.transform(1,-.129,.034,1,0,7)
     rect(0,18,170,76,'#c1ae8924')
     for(let x=-8;x<192;x+=29){
       rect(x,20,16,27,'#2826235e')
       rect(x,24,17,3,'#fffcec2e')
       rect(x,62,17,25,'#1716145e')
     }
     rect(0,52,170,4,'#fff4d918')
     rect(14,0,2,136,'#ffffe925');rect(58,0,15,136,'#fcefe30f')
   })
 })
 t.anisotropy=4
 return {boxes,mat:new T.MeshStandardMaterial({map:t,roughness:.52,alphaTest:.35,emissiveMap:t,emissive:0x5b4837})}
}
// NoLita commissions keep the full surveyed retail apertures. In particular,
// the illuminated newsstand surrounds the active opening at its actual offset.
window.MulberryDining.nolita=function({k,B,P,near,grade},b,f,upper){
 const {w,x,z}=f,urban=b.id===1077175,spring=b.id===1007200,news=b.id===1007178
 const card=nolitaPrint(k)
 const street=u=>grade(x+u*f.c,z-u*f.s)
 const cream=0xe4d9ca,green=0x29322b,dark=0x211d19,red=0x8d2720,gilt=0xbb9656
 const p=news&&near&&f.main?k.portals?.byBin(String(b.id)):null
 if(news&&near&&f.main&&!p)return false
 const fascia=spring?.754:urban?.608:.825,head=p?p.y+p.head:upper-fascia
 const cap=upper-head
 const x0=p?p.offset:0
 B(0,upper-cap*.5,.125,w,cap-.012,.399,spring?green:dark)
 if(p){
   B(0,upper-cap*.5,-.078,w,cap+.023,.151,dark)
   B(x0,p.y-.4,.036,p.w,.781,.116,iron)
   for(let a of [-1,1])B(x0+a*(p.w/2+.042),p.y+p.head/2,.088,.091,p.head,.191,dark)
 }
 const bands=urban||spring&&f.main?1:news?Math.max(1,Math.round(w/7.2)):3
 for(let j=0;j<bands;j++){
    const u=w*((j+.5)/bands-.5),span=w/bands
    const width=Math.min(span-.166,urban?3.196:news?6.674:5.559)
    let stripe=upper-cap*.5
    if(spring||news){
      B(u,head+.271,.549,span-.097,.076,.894,dark,0,.536)
      B(u,head-.061,.903,span-.094,.173,.102,dark)
      P(u,head-.132,.958,span-.119,.024,spring?gilt:cream)
      if(near&&spring)card('shark',u,head-.057,.963,.839,.164)
    }
    if(!spring||j!==1||f.main)card(urban?'urban':news?'news':'spring',u,stripe+.033,.344,width,Math.min(.652,cap-.045))
 }
 const bottom=street(0)
 function plant(x,y,z,r){
   B(x,y+.186,z,.334,.372,.317,0x914c31)
   B(x,y+.358,z,.361,.057,.351,0xbf7349)
   for(let i of [-1,0,1])card('shrub',x,y+r*.37+.314,z,r,r,i*.89)
 }
 function bays(l,h){
    const span=h-l
    if(span<.105)return
    const n=urban?4:Math.max(1,Math.round(span/(spring?2.106:1.699))),step=span/n
    for(let i=0;i<n;i++){
      let u=l+step*(i+.5),y=street(u),H=head-y,X=u-step*.5+.064
      if(p)B(u,y+H*.5-.311,-.131,step,H+.634,.134,dark)
      const entry=urban?i===1:spring&&(f.main?i===n-1:i===0)
      if(H<1.047)continue
      if(news)card('covers'+i%2,u,y+H*.5+.047,.071,step-.068,H-.336)
      else if(entry)card('glass4',u,y+H*.5,.054,step-.096,H)
      else {
         card('glass'+(urban?(i===0?3:5):(i%2?4:3)),u,y+H*.5,.051,step,H)
         if(near&&spring&&i%4===3)card('counter',u,y+H*.415,.071,step-.2,Math.min(1.32,H*.567))
      }
      if(!near)continue
      const frame=spring?red:urban?cream:iron
      B(X,y+H*.5-.182,.158,.157,H+.395,.337,frame)
      B(u,y+.047,.14,step,.411,.273,frame)
      B(u,head-.056,.155,step,.109,.269,frame)
      if(news){
        for(let t=0;t<6;t++){
           const Y=y+.231+t*(H-.345)/6
           B(u,Y,.139,step-.152,.042,.207,0x8c8781)
           P(u,Y-.031,.229,step-.156,.021,0xffefd2)
        }
        P(X,y+H*.5,.332,.082,H-.141,0xfff5cc)
      }else if(entry){
        const dw=Math.min(1.276,step-.212)
        for(let side of [-1,1])B(u+side*dw*.5,y+1.305,.159,.083,2.718,.176,frame)
        B(u,y+.427,.168,dw,.739,.177,frame)
        B(u,head-.682,.144,dw,.102,.147,frame)
        B(u+dw*.346,y+1.208,.238,.042,.521,.116,dark)
        if(urban)B(u,y+.435,.257,dw*.756,.484,.026,0xcac0b1)
      }else{
        B(u,y+.567,.143,step-.177,.067,.237,frame)
        B(u,head-.681,.144,step-.102,.073,.207,frame)
        if(spring&&i===1)card('shark',u,y+1.77,.082,1.381,.376)
      }
    }
 }
 if(p){
    bays(-w*.5,x0-p.w*.5);bays(x0+p.w*.5,w*.5)
 }else bays(-w*.5,w*.5)
 if(urban&&near){
    B(-w*.127,bottom+.081,.217,w*.644,.171,.533,cream)
    for(let u of [w*.126,w*.373]){
       B(u,bottom+.934,.17,w*.238,.083,.293,0x845635)
       B(u,bottom+.856,.194,w*.242,.026,.206,0xd2ab6d)
       for(let j of [-1,1]){
         const X=u+j*w*.061
         B(X,bottom+.47,.191,w*.108,.693,.15,0xc1b29e)
         P(X,bottom+.47,.271,w*.093,.588,0xe2ddd3)
       }
       card('shrub',u+.477,bottom+1.215,.233,.472,.456)
       B(u+.477,bottom+1.047,.196,.244,.161,.223,0x834726)
    }
    for(let a of [-1,1])plant(a*w*.358,street(a*w*.358),.444,a<0?.739:.936)
    for(let j=0;j<6;j++)card('shrub',(j-2.5)*.51,head-.227-.11*Math.sin(j*3.7),.282,.763,.427)
    for(let j=0;j<5;j++){
       let x=(j-2)*.639
       B(x,head-.127,.318,.022,.309,.025,dark)
       B(x,head-.325,.319,.092,.173,.119,0xffe1a7)
    }
 }
 return true
}

const walk=[]
function build(k,b,lod=0){
 const {T,box:B,group:G,plane:P,rod:R}=k,near=!lod,D=H,r=k.rng(78121),roofs=k.rng(5144)
 if(lod<2&&!k.shared.mulberry&&k.isStaging?.()&&k.sharedSheets){
   return k.sharedSheets('mulberry',materials,()=>build(k,b,lod))
 }
 if(near&&k.sharedSheets&&(!k.shared.trattoria||!k.shared.mulberryPrint)){
    return window.MulberryDining.prepare(k,()=>build(k,b,lod))
 }
 const skin=lod<2?(k.shared.mulberry??=materials(k)):null,V=T.Vector3
 const {strip,post,raised,pole,card,print,lamp,shrub,umbrella,lintel,hem}=window.MulberryDining.street(k,skin,near)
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


 function exterior(id,w,h,n,bays,key,rail,c){
   const pitch=w/bays,step=(h-4.57)/(n-1),isRoma=id===1006980,gelso=id===1006970
   const paired=[1006968,1006969,1006977,1006978].includes(id)
   if(id===1006997){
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
   const rim=gelso?clay:isRoma?slate:paired?bone:[limestone,bone,0x715342,0xa78868,0x534236][r()*5|0]
   let start=3.91
   if(id!==1006963&&id!==1006964){
     B(0,h-.151,.18,w,.341,.41,rim)
     if(near){
       B(0,h-.389,.102,w,.08,.42,iron)
       B(0,h+.04,.14,w+.088,.082,.89,rim)
       for(let i=0;i<bays*2;i++)B((i+.5-bays)*pitch/2,h-.399,.239,.15,.452,.311,rim)
     }
   }
   if(near&&isRoma)B(0,3.882,.103,w,.17,.291,limestone)
   if(near&&key==='roma')card(22,-w/2+.679,8.472,.067,1.248,8.73)
   if(near&&paired)for(let i=0;i<8;i++){
     for(let side of [-1,1])strip(side*(w/2-.253),3.924+i*.373,.034,.5,.067,.097,limestone)
   }
   for(let j=0;j<n-1;j++){
      const y=start+step*(j+.49),s=Math.min(2.5,step*.672)
     if(near&&(paired||isRoma||gelso||j===0)){
       strip(0,y-s*.5-.124,.043,w,.093,.117,isRoma?0xaf795e:bone)
     }
     for(let i=0;i<bays;i++){
       const x=(i+.5-bays*.5)*pitch,a=gelso&&j===0
       const width=Math.min(a?2.41:1.33,pitch*(isRoma?.36:a?.815:.56))
       const oriel=id===1006966&&i===2,off=oriel?.49:0
       const image=r()*8|0
       const sash=isRoma||gelso?iron:r()<.52?0x3c3530:bone
       if(oriel)B(x,y,off/2,pitch*.77,step,off,c)
       P(x,y,off+.018,width+.234,s+.129,0x422f27)
       card(image,x,y,off+.037,width,s)
       if(!near)continue
       for(let side of [-1,1])P(x+side*(width/2+.018),y,off+.057,.068,s+.114,sash)
       if(isRoma||a||width>1.21)P(x,y,off+.061,.045,s,sash)
       raised(x,y-s*.5-.047,.117+off,width+.314,.124,.29,rim)
       if(a||[1006964,1006975,1006976].includes(id)){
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
   if(near&&[1006967,1006963,1006968,1006969].includes(id)){
     for(let sign of [-1,1])for(let j=0;j<(h-4)/.581;j++)
       raised(sign*(w/2-.174),4+j*.581,.07,j%2?.323:.485,.452,.172,paired?0xb89575:0x9e684f)
   }
   if(rail){
     const locations=bays>=8?[-w*.248,w*.217]:[id===1006966?-1:0]
     for(let x of locations)G(x,0,0,0,()=>{
       const W=Math.min(4.97,pitch*2.23)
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
           let x=dx*(k*.2-1),h=y+k*.1*step
           P(x,h,.569,.205,.594,rail,0,H)
           P(x,h+.028,.569,.205,.594,rail,0,-H)
           P(x,h+.014,.865,.205,.034,rail)
         }
       }
     })
   }
 }
 const dine=near?window.MulberryDining(k,skin,card):null
 function tree(x,z){shrub(x,z,dine)}
 function shop(key,w){
   const [name,sub,bg,fg,cloth,frame,open]=fronts[key]
   const rome=['roma','dolce','dolce2','caffe'].includes(key),grotta=['wine','grotta','trattoria','broome'].includes(key)
   const mela=key==='167'||key==='169',gelso=['gelso','bakery','garden','grand'].includes(key)
   const awning=gelso?.89:rome?1.83:grotta?.591:key==='164'?1.56:key==='165'?.46:key==='167'?1.123:1.45
   const front=key==='164'?2.73:key==='176'?w*.57:w-.192
   if(!near){
     P(0,1.608,.044,w,3.19,frame)
     card(key,0,3.18,.152,w*.955,.685)
     B(0,2.607,awning*.5,front,.095,awning,cloth,0,.201)
     return
   }
   // Shop front over a raised concrete apron spanning the survey/setback gap.
   const pad=1.54
   B(0,-.094,pad/2,w,.205,pad,skin.flags)
   const depth=5.84
   if(open)dine.inside(key,w,depth)
   else if(gelso)P(0,1.758,-.022,w,3.525,frame)
   lintel(key,w,frame,open,seatingKeys.has(key),rome)
   strip(0,3.126,.044,w,.746,.286,frame)
   strip(0,3.531,.11,w,.107,.428,gelso?slate:iron)
   const count=w>8?3:2,door=1.693,bay=(w-door)/(2*count)
   for(let side of [-1,1]){
    for(let j=0;j<count;j++){
      const x=side*(door*.5+bay*(j+.5))
      strip(x,.248,.087,bay,.487,.203,mela?0x9f1c1e:grotta?0xa19376:frame)
      strip(x,.493,.211,bay+.026,.088,.201,gelso?iron:limestone)
      const variant=r()*3|0
      const display=rome||key==='175'||key==='190'?16+j%2:['166','168','172'].includes(key)?18+j%2:
        grotta&&j===1?20:gelso&&j===0?8:11+variant
      if(grotta&&j===1){
          raised(x,1.643,.061,bay-.05,2.216,.177,0xc8aa8a)
          print('piazza',x,1.649,.157,bay-.12,2.207)
          lamp(x,1.96,.414)
       }else dine.front(key,x,bay,display,open,j===count-1,frame,side,j,w)
      post(x+side*bay/2,1.427,.094,grotta?.158:.079,2.847,.218,frame)
      strip(x,2.242,.122,bay,.079,.122,frame)
      if(gelso||rome)post(x,1.654,.096,.04,2.23,.112,frame)
      if(j===0&&side===1&&!grotta&&!open)card(15,x,1.469,.139,.428,.628)
      if(j===1&&side===1&&!grotta&&r()>.4&&!open)card(21,x,1.858,.081,.577,.277)
    }
    post(side*(w/2-.07),1.727,.091,.159,3.423,.242,frame)
    B(side*door/2,1.407,.043,.105,2.816,.241,frame)
   }
   strip(0,2.526,.024,door,.51,.187,frame)
   for(let side of [-1,1]){
     // The outer pair swings fully inward at the restaurants with rooms.
     G(side*door*.5,0,0,open?-side*1.46:0,()=>{
       const x=-side*door*.25
       B(x,1.134,.08,door/2-.028,2.239,.062,frame)
       if(!open)card(grotta?8:9,x,1.315,.116,door/2-.157,1.649)
       B(x-side*.281,1.108,.193,.042,.317,.111,amber)
     })
   }
   const sw=gelso?w*.59:w*.95
   if(!grotta)card(key,0,3.148,.196,sw,.643)
   if(key==='174')for(let x=-w*.456;x<w*.46;x+=.249)B(x,3.432,.227,.051,.052,.063,0xffd599)
   if(!gelso){
     const slope=grotta?.108:mela?.313:key==='165'?.083:.236
     const h=2.927-awning*Math.tan(slope)
     function band(x,size,m){
       B(x,(2.927+h)*.5,awning/2+.16,size,.082,awning/Math.cos(slope),m,0,slope)
       B(x,h-.091,awning+.147,size,.232,.057,m)
     }
     if(key==='164'){
       const p=new T.Shape()
       p.moveTo(-front*.5,2.287);p.lineTo(front*.5,2.287);p.lineTo(front*.5,2.8)
       p.quadraticCurveTo(0,3.651,-front*.5,2.8);p.closePath()
       k.add(new T.ExtrudeGeometry(p,{depth:awning,curveSegments:10,bevelEnabled:false}).translate(0,0,.157),cloth)
       card(key,0,2.634,awning+.169,front*.91,.563)
     }else if(mela){
       for(let i=-1;i<=1;i++)band(i*front/3,front/3,[jade,0xe6d8bc,crimson][i+1])
     }else band(0,front,cloth)
     if(key!=='164')hem(key,front,h,awning+.183,cloth,rome,mela,seatingKeys.has(key))
     for(let side of [-1,1])pole(side*(front/2-.149),2.229,.149,side*(front/2-.149),h,awning,.034,iron)
   }else{
     B(0,2.843,.47,w,.095,.911,0x627777,0,.069)
     for(let x=-w/2+.11;x<w/2;x+=1.145)B(x,2.883,.474,.047,.074,.984,slate,0,.069)
   }
   const bladeName=key==='trattoria'?'grotta':key
   if(skin.signs[bladeName+'B']&&key!=='grotta'){
     const width=grotta?1.86:key==='167'?1.49:.814,height=key==='roma'?4.85:grotta?1.47:2.171
     const x=key==='roma'?-w*.45:grotta?w*.461:w*.342,y=4.254+height/2
     for(let t of [-1,1])B(x,y+t*height*.463,1.194,.062,.066,2.45,iron)
     B(x,y,1.987,.189,height+.11,width+.11,iron)
     for(let sign of [-1,1])card(bladeName+'B',x+sign*.102,y,1.987,width,height,sign*H)
   }
   if(seatingKeys.has(key)){
     for(let s of [-1,1]){
       const x=w*.284*s,z=1.341
       dine.setting(x,z,key,s>0?1:0,rome,true)
       umbrella(x,z,key)
     }
     const sign=w*.38
     G(sign,0,1.978,-.372,()=>{
       B(0,.638,0,.618,1.111,.083,oak,0,-.204)
       B(0,.638,-.31,.612,1.111,.067,frame,0,.248)
       const chalk=rome?((key==='108'||key==='roma')?0:4):(parseInt(key,10)||key.length)%5+1
       print('board'+chalk,0,.658,.052,.553,.956,0,-.204)
     })
     if(key==='173'||key==='165'||key==='gelso'||key==='174')tree(-w*.437,1.572)
   }
 }
 function gateway(){
   // The script faces north, addressing visitors coming across Broome.
   G(.09,6.71,-54.26,PI,()=>{
     if(near){
       B(0,.836,0,15.58,.042,.044,iron)
       B(0,-.341,0,15.58,.042,.044,iron)
       for(let x=-6;x<=6;x+=2)B(x,.258,-.025,.047,1.239,.047,iron)
       for(let y of [-.955,.851])for(let side of [-1,1])
          pole(7.53*side,y+.25,0,4*side,y,0,.025,iron)
     }
     for(let i=0;i<(near?3:1);i++){
       k.add(new T.PlaneGeometry(10.72,2.361).translate(-i*.008,i*.005,.161-i*.055),skin.marquee)
     }
     k.add(new T.PlaneGeometry(10.72,2.361).rotateY(PI).translate(0,0,-.091),skin.marquee)
   })
 }
 function details(){
   for(let [x,z,cross] of [[5.021,-55.92,'BROOME ST'],[-4.48,57.28,'GRAND ST']]){
     R(x,-.023,z,x,4.126,z,.057,0x817e72,8)
     R(x,0,z,x,.238,z,.104,0x6f6d66,8)
     for(let [a,h,sign] of [[H,3.975,'MULBERRY ST'],[0,3.621,cross]]){
       G(x,h,z,a,()=>{
         B(0,0,0,1.628,.368,.064,0x3d4538)
         for(let s of [-1,1])card(sign,0,0,s*.036,1.598,.344,s<0?PI:0)
       })
     }
     B(x,3.081,z,1.131,.286,.063,0x746f61,H)
     card('ONE WAY',x-.035,3.081,z,1.107,.264,-H)
   }
   // Independent Italian pennants and light strings carried across the street.
   for(let j=0;j<7;j++){
     let z=-42+j*14.81,h=6.53+.64*r()
     function point(t){return [-7.65+15.42*t,h-3.89*t*(1-t),z+t*.64]}
     for(let k=1;k<=4;k++)pole(...point((k-1)/4),...point(k/4),.019,iron)
     for(let k=0;k<23;k++){
       const [x,y,v]=point((k+.5)/23)
       if(k%5===1){
         for(let i=-1;i<=1;i++)B(x+i*.174,y-.193,v+.007*i,.173,.387,.017,[jade,bone,crimson][i+1])
       }else B(x,y-.048,v,.066,.086,.068,0xf5d397)
     }
   }
   for(let j=0;j<5;j++){
     const side=j%2?1:-1
     G(side*7.44,0,-40.5+j*20.119,-side*H,()=>{
       R(0,3.608,0,0,5.809,2.593,.032,iron,6)
       for(let a=0;a<6;a++){
         const x=-.195*a,y=5.587-.086*a,z=2.575+.052*Math.sin(a*1.37)
         B(x,y,z,.259,.763,.012,[jade,bone,crimson][a>>1],.323*Math.cos(a*1.37))
       }
     })
   }
 }

 function vacant(){
   // PLUTO lists 188 Grand as vacant. Enclose the lot against the side
   // walls rather than recreating the demolished Alleva building.
   function fence(x,z,X,Z){
     const w=Math.hypot(X-x,Z-z)
     G((x+X)*.5,0,(z+Z)*.5,-Math.atan2(Z-z,X-x),()=>{
        B(0,1.149,0,w,2.361,.083,0x1d5342)
        if(!near)return
        B(0,2.34,0,w,.077,.15,0x214736)
        for(let j=.108;j<w;j+=1.236)B(j-w*.5,1.175,.026,.043,2.388,.065,0x294739)
     })
   }
   fence(7.35,28.29,7.23,58.53)
   fence(7.23,58.53,14.97,59.52)
   if(near){
     B(6.46,-.091,43.33,1.66,.201,30.4,skin.flags)
     for(let z of [33,45,54]){
       const x=7.35-.004*(z-28.29)
       card('market',x-.083,1.58,z,2.147,.58,-H)
       for(let t of [-1,1])card(t===1?23:20,x-.081,.808,z+t*.55,.994,.788,-H)
     }
     G(12.09,0,44.737,-H,()=>{
       for(let j=0;j<4;j++)B(1.25*j,1.72,0,1.127,3.79,.982,limestone)
     })
   }
 }
 G(b.x,0,b.z,b.ry,()=>{
   const cs=Math.cos(b.ry),sn=Math.sin(b.ry)
   if(near)walk.length=0
   for(let [bin,h,n,c,...faces] of lots){
     if(!b.members[bin])continue
     const points=b.members[bin].map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
     if(points.at(-1)[0]===points[0][0]&&points.at(-1)[1]===points[0][1])points.pop()
     const cut=new Set()
     for(let [start,end,,key] of faces)if(key.split(' ').some(q=>fronts[q][6])){
       for(let i=start;i!==end;i=(i+1)%points.length)cut.add(i)
     }
     const facadeH=bin===1006997&&lod<2?h-4.12:h
     shell(points,facadeH,c,cut,bin===1006997)
     if(lod===2)continue
     for(let [start,end,bays,names,rail] of faces){
       const [x,z]=points[start],[u,v]=points[end],w=Math.hypot(u-x,v-z),yaw=-Math.atan2(z-v,x-u)
       const X=(x+u)*.5,Z=(z+v)*.5
       G(X,0,Z,yaw,()=>{
         const list=names.split(' '),span=w/list.length
         exterior(bin,w,facadeH,n,bays,list[0],rail,c)
         for(let i=0;i<list.length;i++){
           const key=list[i],off=(i+.5-list.length/2)*span
           G(off,0,0,0,()=>shop(key,span))
           if(near){
             const cs=Math.cos(yaw),sn=Math.sin(yaw)
             walk.push({X:X+off*cs,Z:Z-off*sn,cs,sn,span,key,ring:fronts[key][6]?points:null})
           }
         }
       })
     }
   }
   if(lod<2){gateway();vacant()}
   if(near)details()
 })
}
function block(x,z,y){
 if(y>3.5||Math.abs(z)>65||Math.abs(x)>40)return false
 for(let {X,Z,cs,sn,span,key,ring} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn,a=Math.abs(u)
   if(v>-.12&&v<2.22&&seatingKeys.has(key)){
     if(Math.abs(a-span*.284)<.771&&Math.abs(v-1.341)<.359)return true
     if(Math.abs(u-span*.38)<.33&&Math.abs(v-1.827)<.303)return true
   }
   if(!ring)continue
   if(v>0&&v<.22&&a<.82&&a>.647)return true
   if(v>.18||v< -34||a>20||!CityGeo.contains(ring,x,z))continue
   if(v>-.92)return a>.647
   if(v< -4.297||a>span/2-1.23)return true
   if(Math.abs(a-(span-1.94)*.2985)<.784&&(Math.abs(v+1.43)<.401||Math.abs(v+3.312)<.401))return true
 }
 return false
}
// Some sidewalk survey polygons stop short of the shop lot by up to 1.4 m.
// Landing on an apron or stepping through an open door stays at paving level.
function walkHeight(x,z){
 if(Math.abs(z)>65||Math.abs(x)>30)return
 for(let {X,Z,cs,sn,span,key,ring} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn
   if(Math.abs(u)>span*.5)continue
   if(v>=0&&v<=1.54)return .009
   if(ring&&v<0&&v>=-5.84&&CityGeo.contains(ring,x,z))return .02
 }
 if(x>=5.65&&x<7.23&&z>28.35&&z<58.43)return .01
}
const ignoreBins=lots.filter(row=>row.slice(4).some(f=>f[3].split(' ').some(key=>fronts[key][6]))).map(row=>String(row[0]))
window.Landmarks||={}
window.Landmarks.mulberry={
 phased:true,phaseMid:true,
 init(k,b){window.MulberryDining.register(k,b,lots,{1006978:'174',1006970:'garden',1006968:'165'})},
 bins:lots.map(row=>String(row[0])),ignoreBins,block,walk:walkHeight,
 lon:-73.99707100544,lat:40.71992235898,north:16.7468634163,w:77,depth:134,h:24,
 walls:[[[7.35,28.29],[7.23,58.53],[14.97,59.52],[16.91,44.33],[16.18,38.26],[15.08,29.24]]],
 build
}
})()
