// Walk-in street retail. +Z faces the sidewalk, (0,0) is the threshold.
// This module never allocates a material or texture per tenant.
;(()=>{
'use strict'
const {sin,cos,abs,floor,min,max,PI:pi}=Math,S=[-1,1],tau=pi*2
const W=0xffffff,ivory=0xead9bb,umber=0x563528,black=0x201e1e,brass=0xca9759,oak=0xa4673e,cream=0xffe3ab
const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&'+.,/-"
function kind(p){
 const n=p.name||p.label||''
 if(p.j===13||p.j!==42&&/BOOK|LIBRER|NEWSSTAND/.test(n))return 'books'
 if(/PASTRY|BAGEL|PATISSERIE|BAKERY|DONUT|BOULANGERIE|CHOCOLATE/.test(n))return 'bakery'
 if(/\bCOFFEE\b|ESPRESSO|STARBUCKS|CAFFE |ROASTERS/.test(n))return 'coffee'
 if(/\bPIZZA|PIZZERIA/.test(n))return 'pizza'
 if(p.j===10||/SUSHI|RAMEN|NOODLE|DUMPLING|DIM SUM|TERIYAKI/.test(n))return 'noodle'
 if(p.j===15)return 'juice'
 if(p.j===45)return 'flowers'
 if(p.j===39||p.j===16&&/VNTG|VINTAGE|DESIGNER REVIVAL/.test(n))return 'apparel'
 if(p.j===36||p.j===16&&/JEWEL|JEWLER|\bGOLD\b|DIAMOND|JOYERIA/.test(n))return 'jewelry'
 if(p.j===8&&/BARBER|HAIR|CUTS|COIFFURE/.test(n))return 'barber'
 return p.kind||({0:'deli',2:'market',3:'bakery',4:'pharmacy',5:'pizza',8:'salon',9:'coffee',11:'dining',12:'barber',17:'dining',18:'wine',20:'dining',31:'dining',42:'bar',43:'bank'})[p.j]||'shop'
}
function plan(p){
 const type=kind(p),A=p.w/2,D=p.depth,H=p.h,seed=(((p.seed??+p.id)*2654435761^p.sign)>>>0)
 const service=['barber','salon','bank'].includes(type)
 const goods=['market','wine','pharmacy','books','apparel','flowers','jewelry','shop'].includes(type)
 const food=!service&&!goods
 const bar=type==='bar',quick=['deli','coffee','bakery','pizza','juice'].includes(type)
 const deep=goods?1.62:2.08,front=D-deep
 const seats=front>6.42&&seed%5<2?3:front>=5.01?2:1,bin=(front-1.18)/seats
 const side=seed&1?-1:1
 const list=[]
 for(const s of S){
   const high=food&&s!==side&&(bar||type==='pizza'||type==='deli'||type==='juice'||p.j===11||p.j===20||type==='noodle'&&seed%2===0||type==='coffee'&&seed%3===1)
   const booth=food&&(!quick||s===side||type==='coffee'&&seed%3!==0)
   if(high){
     list.push(['high',s*(A-.377),-(front+1.04)/2,.719,front-1.25])
     for(let j=0;j<=seats;j++)list.push(['stool',s*(A-1.07),-(1.05+bin*seats*(j+.5)/(seats+1)),.446,.447])
   }else if(booth){
     list.push(['bench',s*(A-.34),-(front+1.04)/2,.65,front-1.25])
     for(let i=0;i<seats;i++)list.push(['set',s*(A-1.271),-(1.05+bin*(i+.5)),1.293,min(bin-.15,1.025)])
   }else if(service){
     for(let i=0;i<seats;i++)list.push(['service',s*(A-.925),-(1.05+bin*(i+.5)),1.784,min(bin-.13,1.52)])
   }else{
     list.push(['rack',s*(A-.348),-(front+1.055)/2,.624,front-1.235])
     if(goods&&A>3.31)list.push(['island',s*(A-2.033),-(front+1.04)/2,.757,front-1.95])
   }
   list.push(['window',s*(A-.953),-.524,1.651,.751])
 }
 return {type,seed,food,quick,bar,goods,service,front,list,A,D,H,side}
}
function walls(p){
 const {A,D,front,list}=plan(p)
 return [[-A,-D,A,-front],...list.map(([,x,z,w,d])=>[x-w/2,z-d/2,x+w/2,z+d/2])]
}
// Axes match the furniture. The population layer owns animation and skin.
// A clear approach must remain available from the threshold to the counter.
function staff(p){
 if(Array.isArray(p.staff))return p.staff
 const {seed,A,D,side,list,front,goods,food,service}=plan(p)
 const result=[{x:-side*.38,z:-D+(D-front-.743)*.5+.079,y:0,ry:side*.134}]
 if(A>3.73&&food&&seed%3===0)result.push({x:1.639*side,y:0,z:-D+.714,ry:-.51*side})
 if(food){
   const sets=list.filter(o=>o[0]==='set')
   if(sets.length&&seed%5!==3){
     const [,x,z]=sets[seed%sets.length],s=x>0?1:-1
     result.push({x:s*(A-.383),z,ry:-s*1.526,y:0,seat:.509,role:'seat'})
     if(seed%3!==1)result.push({x:x-s*.357,z,ry:s*1.614,y:0,seat:.478,role:'seat'})
   }
 }else if(goods){
   const island=list.find(o=>o[0]==='island')
   if(island&&A>3.826){
     const [,x,z]=island,s=x>0?1:-1
     result.push({x:x-.683*s,z,y:0,ry:s*1.28,role:'browse'})
   }else if(!island)result.push({x:side*(A-1.187),z:-front*.546,y:0,ry:side*1.339,role:'browse'})
 }else if(service&&p.kind!=='bank'){
   const [,x,z]=list.find(o=>o[0]==='service')
   result.push({x:x+.237,z,y:0,ry:-pi/2,seat:.541,role:'seat'})
 }
 if(A>=3.694&&!goods&&seed%4===1)result.push({x:-1.153*side,y:0,z:-front+.452,ry:pi-.427*side,role:'order'})
 return result
}
const menus=[
 ['COFFEE','Espresso','Cortado','Cold brew','Cappuccino','Flat white','Chai latte'],
 ['BAKERY','Croissant','Brioche','Sourdough','Cinnamon roll','Baguette','Sesame bagel'],
 ['BY THE SLICE','Classic cheese','Margherita','Sicilian','Mushroom','Pepperoni','Garlic knots'],
 ['KITCHEN','Spring rolls','Dumplings','Noodles','Fried rice','House special','Green tea'],
 ['LUNCH','Soup of the day','House salad','Sandwich','Small plates','Main course','Dessert'],
 ['THE BAR','Draft beer','Old Fashioned','Spritz','Negroni','By the glass','Seltzer'],
 ['FROM THE DELI','Pastrami','Chopped cheese','B.L.T.','Turkey club','Italian sub','Grilled cheese'],
 ['FRESH','Ginger lemon','Green juice','Carrot & apple','Smoothies','Berry bowl','Fruit cup'],
 ['SERVICES','Classic','Signature','Express','Deluxe','Color','Finishing']
]
function atlas(k,paint=fn=>fn()){
 const rng=k.rng(42117),pick=a=>a[floor(rng()*a.length)]
 // 8 × 9 swatches. Menus, shelves, window displays, artwork and lettering
 // are authored here so no dependent downloads interrupt street streaming.
 return k.tex(1536,1728,g=>{
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const disc=(x,y,w,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()}
   const grad=(y,h,...c)=>{const f=g.createLinearGradient(0,y,0,y+h);c.forEach((v,i)=>f.addColorStop(i/(c.length-1),v));return f}
   const letters=(q,x,y,h,w,c,font='Arial',align='center')=>{
     g.font=h+'px '+font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(q,x,y,w)
   }
   const hues=['#a04532','#ce9757','#475049','#b13a29','#e9dfbf','#21444f','#7e8455','#9b633e','#593d32']
   function loaf(x,y,r,h,angle,light=false){
     g.save();g.translate(x,y);g.rotate(angle)
     const fill=g.createRadialGradient(-r*.31,-h*.27,1,0,0,r)
     fill.addColorStop(0,light?'#f9e4b8':'#d48839')
     fill.addColorStop(.5,light?'#dfac60':'#b55f24')
     fill.addColorStop(1,'#713510')
     disc(1,3,r+1,h+2,'#31170792')
     disc(0,0,r,h,fill)
     for(let j=-2;j<=2;j++)disc(j*r*.296,-h*.16,r*.052,h*(.42+rng()*.28),'#ffe1a7c9',.59)
     for(let j=0;j<23;j++)disc((rng()-.5)*1.62*r,(rng()-.5)*1.5*h,.74,.63,rng()<.4?'#ffe2a073':'#73320c62')
     g.restore()
   }
   function croissant(x,y,size){
     disc(x+2,y+9,size*.93,size*.36,'#2c10088f')
     for(let j=-2;j<=2;j++){
       const h=size*(.71-.17*abs(j)),a=-j*.24
       disc(x+j*size*.403,y+.092*j*j*size,size*.33,h,'#9a470e',a)
       disc(x+j*size*.403,y+.092*j*j*size-h*.23,size*.29,h*.768,'#d78227',a)
       disc(x+j*size*.403,y+.092*j*j*size-h*.55,size*.22,h*.35,'#f6c462',a)
     }
   }
   for(let i=0;i<72;i++)paint(function stockShelf(){
     g.save();g.scale(.75,.75);g.translate(i%8*256,floor(i/8)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     if(i<8){
       box(0,0,256,256,'#ffffff')
       if(i===1){
         // Staggered two-board lengths. Continue the grain across each joint
         // and put the glint on one lip only. The previous square loop
         // overwrote nearly all the planks with the plain background.
         for(let j=0;j<12;j++){
           const y=j*256/12
           for(let n=-1;n<2;n++){
             const x=n*128+(j*51)%128
             box(x,y,128,21.4,pick(['#eddfce','#f5eae1','#fff1de','#e5ceb6','#dfcebc']))
             box(x,y,128,.91,'#493121a4');box(x,y+1,128,.67,'#ffffffbb')
             box(x,y,.87,21.4,'#492c1c99')
             for(let m=0;m<29;m++)disc(x+rng()*114,y+1+rng()*19,rng()*24,.27+rng()*.37,'#5230141d',.037*rng()-.021)
           }
         }
       }else if(i===2||i===3){
         for(let y=0;y<8;y++)for(let x=0;x<8;x++){
           box(x*32,y*32,32,32,i===2&&(x+y)%2?'#4a4845':'#f6f1ec')
           box(x*32,y*32,32,1.1,'#695849');box(x*32,y*32,1.1,32,'#877769')
         }
       }
       if(i===4||i===5){
         box(0,0,256,256,i===4?'#bea98f':'#827667')
         for(let j=0;j<17;j++)for(let m=-1;m<=8;m++){
           const x=m*32+(j%2)*16
           box(x,16*j,30.6,14.55,i===4?pick(['#9f543e','#a45538','#7e4a3c','#753e28','#a04b36']):pick(['#e4dac8','#eaebdc','#eee8d9']))
           box(x,16*j,29.9,1.39,'#ffffff44')
           box(x,16*j+13,29.9,1.57,'#18131224')
         }
       }
       if(i===7)for(let j=0;j<24;j++){
         box(j*11,0,10.8,256,'#b39f89');box(j*11+1,0,7.8,256,'#f5e8d9')
         box(j*11+2,0,1.9,256,'#fff8e1')
       }
       if(i)for(let j=0;j<1290;j++)box(256*rng(),256*rng(),i===1?24*rng():2*rng()+1,1.5,rng()<.5?'#563f2715':'#fbeed823')
     }else if(i<17){
       const [title,...items]=menus[i-8]
       box(0,0,256,256,'#212526');g.strokeStyle='#deba74';g.lineWidth=1.5;g.strokeRect(9,9,238,238)
       letters(title,128,39,24,204,'#f8dbac','Georgia')
       box(31,61,194,1,'#deb777')
       items.forEach((q,n)=>{
         letters(q,26,84+n*25,15,158,'#f8efdb','Georgia','left')
         box(207,84+n*25,14,1,'#c0ad89')
       })
     }else if(i<25){
       // Shelving with separate vintages, groceries, paperbacks and pastry trays.
       box(0,0,256,256,'#30261e')
       for(let y=0;y<4;y++){
         let Y=64*y
         box(0,Y,256,57,grad(Y,60,'#180f09','#876d46','#211914'))
         if(i===21){
           if(y===0)for(let j=0;j<11;j++)loaf(9+j*23,Y+31+rng()*5,21+rng()*6,7+rng()*2,-1.07-rng()*.63,j%3===1)
           if(y===1)for(let j=0;j<6;j++)loaf(16+j*44,Y+36,18+rng()*7,12+rng()*5,-.27+rng()*.51,j%2===0)
           if(y===2)for(let j=0;j<8;j++)croissant(12+j*33,Y+39,13+rng()*4)
           if(y===3)for(let j=0;j<6;j++)for(let a=0;a<2;a++)loaf(16+j*44+a*6,Y+32+a*14,15+rng()*4,7+rng()*3,-.44+rng()*.76,j%3===0)
         }
         for(let j=0;j<(i===19?23:i===21?0:13);j++){
           let x=j*(i===19?11:20)+1,h=24+rng()*23,a=Y+58-h
           const c=pick(hues)
           if(i===17||i===18){
             const b=pick(['#254235','#352a22','#522829','#352727'])
             box(x+6,a-6,5,17,b);disc(x+8.5,a+11,7,8,b);box(x+1.5,a+11,14,h-10,b)
             box(x+6,a-6,5,5,c);box(x+3,a+15,11,h*.379,pick(['#f0d7aa','#a65b31','#d7cdbc']))
             box(x+4,a+4,2,h-6,'#ffffff44')
           }else if(i===19){
             box(x,a,9.5,h,c);box(x+1,a+6,7,1,'#eed58e');box(x+3,a+10,1.5,h*.39,'#fbebdba5');box(x+2,a+h-6,6,2,'#c5a16b')
           }else if(i===22){
             // A produce bin. Small highlights and shadowed overlapping
             // rows read at distance when the individual items disappear.
             for(let n=0;n<5;n++){
               const xx=x+rng()*17,yy=Y+22+n*6+rng()*4
               const c=['#dda02b','#9ab54d','#a93324','#6f903d','#de7e25','#b73418','#e8c564'][(y+floor(j/4))%7]
               disc(xx,yy+2,8,10,'#241a14')
               disc(xx,yy,8,9,c);disc(xx-1,yy-2,7,7,'#ffffaa22')
               disc(xx-2,yy-5,3,1.5,'#fff3cb7a',-.35)
               disc(xx+2,yy-8,4,1.5,'#536229',-.34)
             }
           }else{
             const color=i===20?'#faf3da':c
             box(x,a,16,h,color)
             box(x+1,a+3,14,7,i===20?pick(['#338e80','#6692ac','#a96265']):'#eee0c9')
             disc(x+8,a+6.5,3,3,i===20?'#f5f6f5':c)
             box(x+2,a+12,12,1.8,'#16191399')
             for(let n=0;n<3;n++)box(x+2,a+15+3*n,11-2*n,1.2,i===20?'#285474a7':'#fceacebe')
             box(x+3,a+h-3,9,1,'#11111044')
             box(x,a,1.8,h,'#26120352')
             box(x+14,a,1.5,h,'#fff5cf48')
           }
         }
         box(0,Y+57,256,7,'#6d472c');box(0,Y+58,256,2,'#d19f5b')
         for(let x of [24,78,143,217])box(x,Y+56,13,6,'#f2e7cb')
         box(0,Y,256,4,'#ffcca287')
       }
     }else if(i<29){
       const f=g.createLinearGradient(0,0,256,120)
       if(i===25){
         ;['#6e7679','#bbbab1','#faf9e7','#82857e','#eeede0','#646564'].forEach((v,j)=>f.addColorStop(j/5,v))
         box(0,0,256,256,f)
       }else if(i===26){
         box(0,0,256,256,grad(0,256,'#2a2726','#5d5753','#3b312d'))
         disc(128,158,106,109,'#201912');disc(128,158,88,91,'#48241b')
         for(let n=0;n<52;n++)disc(61+rng()*134,169,5,rng()*54,pick(['#c24c23','#ffba45','#ef7223']),.23)
         box(0,166,256,93,'#242221');box(0,167,256,13,'#83807a')
         for(let x of [28,80,140,216])disc(x,210,11,11,'#643322')
       }else if(i===27){
         for(let j=0;j<3;j++)box(0,j*85,256,85,grad(0,256,'#998577','#6b635e','#554a40'))
         for(let j=0;j<7;j++)box(j*39+9,18,6,173,'#eee3cf4a')
         box(0,199,256,59,'#352a25');box(0,199,256,5,'#959894')
         for(let j=0;j<5;j++)disc(27+j*51,228,10,10,'#aa7145')
       }else{
         // A reflection map with a distant bright doorway, mirrored
         // stations, glass and ceiling fixtures. One cell for all salons.
         box(0,0,256,256,grad(0,256,'#938470','#70584b','#403933'))
         box(0,0,256,51,grad(0,51,'#af9d86','#e9d8bc'))
         box(75,49,115,158,grad(49,158,'#9c8064','#64534a','#392c25'))
         box(113,80,50,96,grad(80,96,'#fcf7d6','#aac1c0','#625c44'))
         for(let x of [114,137,161])box(x,79,3,97,'#48403a')
         for(let y of [82,105,174])box(114,y,50,3,'#504536')
         for(let j=0;j<3;j++)for(let side of S){
            let x=128+side*(51+j*37),y=57-j*14,w=15+j*7
            box(x-w/2,y,w,64+17*j,grad(y,70,'#3c4647','#bea98e','#564637'))
            box(x-w/2,y,w,4,'#fce9cd')
            box(x-w/2,y+72+j*17,w,7,'#452f23')
            disc(x-side*19,152+18*j,11+j*7,19+j*5,'#382f2d')
            box(x-side*19-2,162+18*j,4,38,'#cab597')
            disc(128+side*31,17+j*12,5-j,2,'#fff1cf')
         }
         box(0,0,256,256,'#d8e7e729')
         for(let j=0;j<3;j++)box(18+j*15,0,10,256,'#ffffff11')
       }
     }else if(i===29){
       for(let j=0;j<96;j++){
         let x=128+(rng()-.5)*187,y=rng()*143+27
         g.beginPath();g.moveTo(128,256);g.lineTo(x,y);g.strokeStyle='#3a4829';g.lineWidth=2;g.stroke()
         disc(x,y,13,38,pick(['#304525','#506333','#74843a','#48642c']),.009*(x-128))
       }
     }else if(i===30){
       box(0,0,256,256,'#171d1b');disc(128,128,111,73,'#f63722');disc(128,128,106,68,'#251c1e')
       letters('OPEN',128,131,68,175,'#ffd3a0')
     }else if(i===31){
       const f=g.createRadialGradient(128,128,5,128,128,127)
       f.addColorStop(0,'#ffffff');f.addColorStop(.56,'#ffffffcc');f.addColorStop(1,'#ffffff00');box(0,0,256,256,f)
     }else if(i<36){
       for(let n=0;n<16;n++)letters(chars[(i-32)*16+n]||'',n%4*64+32,floor(n/4)*64+32,56,56,'white','Arial Black,Arial')
       // Use the sixteen empty glyph cells for small physical fittings,
       // counter displays, ticket rails and the depth layer inside fruit bins.
       if(i===35){
         for(let j=0;j<16;j++){
            const x=j%4*64,y=floor(j/4)*64
            g.save();g.translate(x,y)
            if(j<2){
               box(0,0,64,64,'#dbd7c9')
               box(3,3,58,58,'#555555')
               if(!j)for(let l=0;l<9;l++){
                  box(4,5+l*6,56,4,'#bcbdb2');box(4,5+l*6,56,1,'#ededdd')
               }else for(let l=4;l<31;l+=5){
                  box(l,l,64-2*l,64-2*l,'#eae7dd')
                  box(l+1,l+2,62-2*l,60-2*l,'#837f75')
               }
            }else if(j===3){
               disc(32,32,29,29,'#31281e')
               disc(32,32,26,26,'#f8f0cd')
               for(let n=0;n<12;n++)disc(32+22*cos(n*pi/6),32+22*sin(n*pi/6),1.4,1.4,'#181616')
               g.strokeStyle='#28201e';g.lineWidth=2.8
               g.beginPath();g.moveTo(21,24);g.lineTo(32,32);g.lineTo(48,21);g.stroke()
            }else if(j===8){
               croissant(32,32,23)
            }else if(j===9){
               for(let [r,c] of [[26,'#713615'],[24,'#bc6d22'],[20,'#da8f36'],[8,'#8d4b12'],[5,'#40210f']])disc(32,32,r,r*.96,c)
               for(let n=0;n<54;n++){
                  const u=n*2.4,rad=11+(n%8)*1.6
                  disc(32+rad*cos(u),32+rad*sin(u),1.7,.76,'#f4d6a5',u+.45)
               }
            }else if(j>=10&&j<13){
               const fruit=['#ad3022','#d08018','#92a44a'][j-10]
               box(0,0,64,64,'#3d2713')
               for(let n=0;n<12;n++){
                  const x=(n%3)*19+12+(n%2)*3,y=9+15*floor(n/3)
                  disc(x,y+3,10,9,'#301409')
                  disc(x,y,9,9,fruit)
                  disc(x-1,y-1,8,7,'#ffeec72b')
                  disc(x-3,y-3,3,1.4,'#ffedcba5',-.72)
                  disc(x+3,y-7,4,1,'#3f5821',-.61)
               }
            }else{
               const dark=j===2||j===7||j===13
               const ink=dark?'#fae9b8':'#40342a'
               box(0,0,64,64,dark?'#222721':'#fbf3dc')
               box(6,6,52,2,ink);box(6,56,52,2,ink)
               letters(['','','DAILY','','GUEST','SALE','FRESH','GOODS','','','','','','MENU','KITCHEN','TODAY'][j],32,17,11,46,ink,'Georgia')
               for(let n=0;n<5;n++)box(9,28+5*n,40-((n+j)%3)*5,1.46,ink)
               if(j===5)for(let n=0;n<12;n++)box(10+n*4,26,1+n%3,25,ink)
            }
            g.restore()
         }
       }
     }else if(i===41){
       // Neutral buttoned hide. Vertex tint supplies the dye for each room.
       box(0,0,256,256,'#85695c')
       for(let j=-1;j<10;j++)for(let k=-1;k<6;k++){
         g.save();g.translate(k*64+(j&1)*32,32*j)
         g.rotate(pi/4)
         const f=g.createRadialGradient(-5,-4,.1,0,0,31)
         ;['#fffaf0','#efe7e3','#c3afa1','#422d27'].forEach((c,u)=>f.addColorStop([0,.47,.74,1][u],c))
         box(-22.22,-22.22,44.44,44.44,f)
         box(-21.8,-21.8,42.6,.92,'#fffff060')
         g.restore()
       }
       for(let j=0;j<9;j++)for(let k=0;k<4;k++){
         const x=k*64+((j+1)&1)*32
         disc(x,j*32,4,4,'#51362c');disc(x-.6,j*32-1,2.7,2,'#e6cab1')
       }
     }else if(i===42){
       // Worn flatweave. One long panel adds a central pool of color without
       // putting physical decoration in the accessible aisle.
       box(0,0,256,256,'#702e25')
       for(let [x,c] of [[4,'#d8a968'],[7,'#2f3838'],[19,'#b58a5f'],[21,'#461a18'],[24,'#89372b']]){
         box(x,x,256-2*x,256-2*x,c)
       }
       for(let s of S)for(let j=0;j<28;j++){
         const m=15+j*8.4
         disc(m,128+115*s,2.7,3.8,j%2?'#f4c372':'#b57553',.6)
         disc(128+115*s,m,4.3,1.8,j%2?'#f4c372':'#b57553',.58)
       }
       for(let n=0;n<3;n++)for(let j=0;j<3;j++){
         const x=64+64*n,y=64+64*j
         for(let k=0;k<8;k++){
           const a=k*pi*.25
           disc(x+14*cos(a),y+14*sin(a),15,6,'#be9558',a)
           disc(x+13*cos(a),y+13*sin(a),11,5,'#2d3e3a',a)
         }
         disc(x,y,9,9,'#e4b871');disc(x,y,6,6,'#a84330')
       }
       for(let j=0;j<256;j++)box(0,j,256,.53,j%3?'#ffdb9e26':'#1a100b46')
       for(let j=0;j<800;j++)box(rng()*255,rng()*255,rng()*16,1,'#e6c09428')
     }else if(i===43){
       // Quarter swatches. Translucent woven cane, dyed valance,
       // trailing vine cutouts and cotton gingham.
       box(0,0,128,128,'#59351096')
       for(let n=0;n<17;n++){
         box(n*8,0,3,128,'#ddb474');box(0,n*8,128,4,'#af8446')
         box(n*8+1,0,1,128,'#ffe2a3');box(0,n*8,128,1,'#ffe9b2')
       }
       box(128,0,128,128,grad(0,128,'#d2cbb9','#fffaf3','#eadcc3'))
       for(let j=0;j<128;j++)box(128+j,0,1,128,'rgba(49,24,8,'+(.08+.07*sin(.19*j)+.036*rng())+')')
       for(let y of [8,13,116,119])box(128,y,128,1,'#2a1e1573')
       for(let j=0;j<9;j++){
         const d=46+73*rng()
         for(let a=0;a<d;a+=6.1){
           const x=j*12.3+12+4*cos(a*.1+j),y=132+a
           box(x,y,1.2,6.9,'#37401f')
           for(let s of S){
             let l=5+rng()*4
             disc(x+3*s,y,l,l*.51,pick(['#285227','#789746','#63863d','#426331','#98a44f']),s*.67)
             disc(x+4*s,y-1,l*.59,.63,'#e9f08a80',s*.67)
           }
         }
       }
       box(128,128,128,128,'#fff2dc')
       for(let n=0;n<6;n++){
         box(128+n*22,128,11,128,'#aa292783')
         box(128,128+n*22,128,11,'#aa292783')
       }
     }else if(i===44){
       // A smoked back-painted mirror with the opposite banquette, globe
       // lamps and a tall opening reflected. Reflections are illustrative.
       box(0,0,256,256,grad(0,256,'#655142','#b39a77','#8f806e','#493c32'))
       box(0,7,256,48,grad(7,48,'#645444','#cfac77'))
       for(let n=0;n<6;n++){
         const x=n*48-15
         box(x,54,44,135,'#333635')
         box(x+3,60,38,128,grad(60,128,'#ead2aa','#afbfba','#78695b','#3e3028'))
         box(x+17,60,1,128,'#483225')
         box(x,106,44,3,'#403632')
         for(let j=0;j<13;j++)box(x+rng()*31,130+49*rng(),11,6,pick(['#605a54','#bbac86','#848378']))
         box(x,181,45,37,'#603d30')
         box(x,184,45,2,'#c2a176')
         box(x-1,26,2,43,'#4f3924');disc(x,75,8,13,'#fff7ce')
       }
       for(let x=0;x<256;x+=11)box(x,0,4,256,'#fff4cf0c')
       box(0,0,256,256,'#57432e4d')
     }else if(i<41){
       // Small, paper-mounted city and botanical prints. Painted entirely
       // within the atlas and deterministic across streaming sessions.
       box(0,0,256,256,'#efe3cb')
       g.save();g.beginPath();g.rect(18,18,220,211);g.clip()
       const tone=['#8f8472','#6a706d','#634f38'][i%3]
       box(0,0,256,256,grad(0,256,tone,'#ede8d4','#afa584'))
       if(i===39||i===40){
         box(0,0,256,256,i===39?'#d6c6a5':'#a3aaa7')
         disc(158,91,48,48,i===39?'#9e4423':'#f1ce9a')
         for(let n=0;n<5;n++)disc(119+n*18,199+n*27,136,57,['#947d56','#554637','#69381c','#282d26','#b38361'][n],n%2?.42:-.6)
       }else if(i%3!==0){
         for(let j=0;j<3;j++){
           let x=1
           while(x<256){
             const w=12+rng()*(j+1)*12,y=33+59*rng()+j*43
             box(x,y,w,230,['#908a7d','#685e4e','#353432'][j])
             box(x,y,4,215,'#17171357');box(x-2,y,w+4,4,'#221d18a3')
             for(let m=x+6;m<x+w-4;m+=8)for(let n=y+9;n<226;n+=10)box(m,n,3,6,pick(['#28241d','#e4d7b98a','#393531']))
             if(rng()<.3)box(x+6,y-18,3,18,'#5b5850')
             x+=w
           }
         }
         if(i%2)for(let j=0;j<14;j++){
            const x=j*18+7,h=108+61*cos(j*.369)
            box(x,h,3,234-h,'#211e18')
            box(x,h,24,6,'#302e27')
         }
       }else{
         for(let j=0;j<19;j++){
            let x=27+rng()*194,y=44+rng()*116
            g.beginPath();g.moveTo(128,188);g.lineTo(x,y);g.strokeStyle='#393925';g.lineWidth=3;g.stroke()
            disc(x,y,12+rng()*4,26+rng()*16,pick(['#47553a','#5a6539','#242e19']),(x-128)/88)
            if(j%3===1)disc(x+3,y-21,10,11,'#9b4e34')
         }
         disc(128,195,54,43,grad(144,98,'#4f392b','#ad7647','#34261d'))
       }
       for(let j=0;j<1500;j++)box(rng()*256,rng()*256,1+rng()*3,1,rng()>.5?'#fffbec36':'#241b1338')
       g.restore()
       letters(['NEW  YORK','MANHATTAN','STUDIES'][i%3],128,241,7,93,'#4a423c','Georgia')
     }else if(i<50&&i!==46){
       box(0,0,256,256,'#36271f')
       for(let k=0;k<3;k++){
         box(0,k*85,256,82,grad(85*k,81,'#231b18','#c69b6a','#775738'))
         for(let j=0;j<6;j++){
           const x=20+j*43,y=k*85+46
           if(i===45){
             if(k===0)croissant(x,y,17+rng()*4)
             if(k===1){
               disc(x,y,17,15,'#d38837');disc(x,y,13,12,'#e9ab51');disc(x,y-2,6,6,'#744427')
             }
             if(k===2)loaf(x,y,18,11,rng()*.24)
           }else if(i===47){
             box(x-13,y-32,28,46,pick(hues));box(x-12,y-21,25,12,'#faf3e1')
           }else if(i===48){
             disc(x,y,18,18,'#b59242');disc(x,y,15,15,'#eee2c5');box(x,y-9,1.6,10,'#432717');box(x,y,8,1.7,'#402614')
           }else{
             disc(x,y,19,11,'#edbe83');disc(x,y+3,17,3,'#548339');disc(x,y+6,17,3,'#9f4733')
           }
           box(x-10,y+19,19,10,'#f6ead6')
         }
         box(0,k*85+78,256,8,'#6a533e')
       }
     }else if(i===46||i===51||i===52){
       // Overhead slice counter art. The pans, risers and crusts under
       // these discs are separate geometry so they hold up at eye level.
       disc(129,128,128,128,'#ad5123')
       disc(128,127,121,120,'#ea9f4e')
       disc(128,127,110,112,'#bf4622')
       for(let j=0;j<386;j++){
         const r=96*Math.sqrt(rng()),a=rng()*tau
         disc(128+cos(a)*r,128+sin(a)*r,9+rng()*11,3+7*rng(),pick(['#f1b754','#f0cc77','#f3d988','#dc9336','#f9e7b2']),a)
       }
       for(let j=0;j<(i===52?13:0);j++){
          const a=j*2.4,r=26*Math.sqrt(j+.25),x=128+r*cos(a),y=128+r*sin(a)
          disc(x,y,15,14,'#a92e16');disc(x,y-2,12,11,'#c24722')
          for(let n=0;n<8;n++)disc(x+rng()*16-9,y+rng()*15-8,1,1,'#f38538')
       }
       if(i===46)for(let j=0;j<9;j++){
         const a=tau*j/9,r=j%2?52:83,x=128+r*cos(a),y=128+r*sin(a)
         disc(x,y,23,20,'#f1e3b8',a)
         disc(x+8,y+11,16,9,'#667039',a)
       }
       for(let j=0;j<4;j++)disc(128,128,126,2,'#70331996',j*pi/4)
       for(let j=0;j<396;j++){
          const r=rng()*120,a=rng()*tau
          disc(128+r*cos(a),128+r*sin(a),1,2,pick(['#5c342282','#5f5c35ad','#eff7c7ab']),a)
       }
     }else if(i===53){
       box(0,0,256,256,'#33241b')
       for(let j=0;j<4;j++){
         let y=64*j
         box(0,y,256,58,grad(y,58,'#322218','#9b7842','#28211c'))
         for(let n=0;n<7;n++){
           let x=36*n+3
           box(x,y+12,30,46,pick(['#493021','#c29362','#c5a579','#564333']))
           box(x+2,y+9,26,4,'#d8bb87')
           box(x+5,y+24,20,17,'#eadfc5')
           disc(x+15,y+32,5,5,'#724525')
           box(x+2,y+13,2,44,'#2218095a')
         }
         box(0,y+58,256,6,'#b57f53')
       }
     }else if(i<54){
       box(0,0,256,256,'#60493c')
       box(11,39,234,6,'#bbb8ad')
       for(let n=0;n<13;n++){
         const x=20*n+4,h=105+55*rng()
         box(x,43,2,12,'#ddd7ca')
         box(x-6,54,24,h,pick(hues));box(x-5,55,4,h-3,'#130d0944')
       }
     }else if(i===55){
       // Sepia floral paper, hand-drawn rosettes with leaf pairs.
       box(0,0,256,256,'#f8eedc')
       for(let j=0;j<4;j++)for(let n=0;n<4;n++){
         const x=n*64+32,y=j*64+31
         const a=(j+n)%2?.43:-.43
         disc(x+19,y+19,4,15,'#b3a287',-.83)
         disc(x-18,y-18,4,14,'#b3a287',-.81)
         for(let k=0;k<15;k++){
            const u=tau*k/15+a,X=x+cos(u)*15,Y=y+sin(u)*15
            disc(X,Y,12,3.8,'#a3815a',u);disc(X,Y,11,2.6,'#fffaef',u)
         }
         disc(x,y,7.5,7.5,'#986a3c')
         for(let k=0;k<22;k++)disc(x+rng()*9-4,y+rng()*10-5,1,1,'#f3d9b3')
       }
     }else if(i===56||i===57){
       // Plate tops are cropped to a circle. The dishes and rims beneath
       // these are geometry so a meal works at seated eye height as well.
       const soup=i===57
       disc(128,128,121,121,soup?'#6d2b13':'#e4d6b3')
       g.save();g.beginPath();g.arc(128,128,115,0,tau);g.clip()
       if(soup){
         for(let j=0;j<69;j++){
           g.strokeStyle=pick(['#db9c45','#efc678','#c88334','#ae5824'])
           g.lineWidth=2+rng()*2;g.beginPath()
           g.arc(128+(rng()-.5)*122,128+(rng()-.5)*134,12+rng()*76,rng()*tau,4+rng()*tau);g.stroke()
         }
         for(let n=0;n<3;n++){
           let x=86+n*32
           disc(x,69,36,49,'#762b16',.7);disc(x,66,31,44,'#ca7940',.7)
           disc(x,66,25,41,'#d39455',.7);disc(x-7,68,18,31,'#ac6640',.7)
         }
         disc(169,168,42,51,'#fff0c1',.65);disc(171,165,30,31,'#f18019')
         disc(166,158,19,16,'#fca723');disc(165,150,7,5,'#ffdfa4')
       }else{
         for(let j=0;j<109;j++)disc(137+rng()*70,68+rng()*116,9,4,pick(['#c4a059','#f0dfaf','#f9e9c7']),rng()*tau)
         for(let j=0;j<5;j++){
           let x=72+j*22,y=90+15*j
           disc(x,y,35,64,'#7a3921',.71);disc(x-4,y-4,30,59,'#b85d26',.71)
           for(let q=-2;q<=2;q++)disc(x+q*13,y-q*14,25,3,'#783919',.71)
         }
       }
       for(let j=0;j<45;j++){
         const x=33+rng()*86,y=129+rng()*97
         disc(x,y,soup?7:17,5,pick(['#6a9739','#537526','#2f551d','#99bc4b']),rng()*tau)
       }
       for(let j=0;j<31;j++)disc(54+rng()*142,48+rng()*170,4,2,pick(['#d8582d','#e5ca83','#a0b843']),rng()*tau)
       g.restore()
     }else if(i===58){
       disc(128,128,121,121,'#603016');disc(128,128,112,112,'#be773c')
       for(let j=0;j<205;j++)disc(128+96*cos(j),128+96*sin(j),rng()*6,rng()*5,'#e8ac684f')
       for(let j=0;j<7;j++)for(let s of [-1,1])disc(128+s*(11+j*3.7),57+j*17,19+4*j,12,'#fff5d5',s*.43)
       disc(128,139,5,82,'#ffebc2')
     }else if(i===59){
       box(0,0,256,256,'#938978')
       for(let n=0;n<8;n++)for(let m=0;m<8;m++){
         const x=n*32,y=m*32
         box(x+.56,y+.56,31,31,pick(['#ece7da','#f4e9d6','#e3dbc9']))
         disc(x+16,y+16,11,11,'#3d4645')
         for(let s of S){
           disc(x+16+s*7,y+16,4,3,'#d4bc8b')
           disc(x+16,y+16+s*7,3,4,'#d4bc8b')
           disc(x+16,y+16,2,2,'#eedabc')
         }
       }
     }else if(i===60){
       // Sixteen shop-neutral product packages. No brand claims.
       const labels=['OATS','BEANS','TEA','PASTA','MILK','COCOA','RICE','SOUP','✦','•••','✧','—','SOAP','CREAM','GEL','OIL']
       for(let j=0;j<16;j++){
         let x=(j%4)*64,y=floor(j/4)*64,bg=pick(hues)
         box(x,y,64,64,bg);box(x+4,y+3,56,58,'#f3e7ce')
         box(x+4,y+10,56,15,bg);letters(labels[j],x+32,y+18,11,48,'#fff8ee','Georgia')
         if(j>=8&&j<12){
           for(let m=0;m<8;m++)disc(x+32+7*cos(m*pi/4),y+36+4*sin(m*pi/4),6,2,bg,m*pi/4)
           disc(x+32,y+36,5,4,'#a87549')
         }else{
           disc(x+32,y+36,15,9,bg);disc(x+29,y+34,5,3,'#fff1b199')
         }
         box(x+12,y+48,40,2,'#574437');box(x+16,y+52,32,2,'#9a764a')
         box(x+7,y+58,50,3,bg);box(x+2,y+3,4,57,'#231d1733')
       }
     }else if(i===61){
       for(let j=0;j<4;j++){
         const x=(j%2)*128,y=floor(j/2)*128
         const fg=['#f7c781','#e3f1d9','#57281a','#b4e7ec'][j],bg=['#241915','#14372e','#f2e5ca','#1c252b'][j]
         box(x,y,128,128,bg);g.strokeStyle=fg;g.lineWidth=1.4;g.strokeRect(x+7,y+9,114,110)
         box(x+29,y+24,70,2,fg)
         letters('OPEN',x+64,y+61,46,99,fg,j%2?'Arial':'Georgia')
         letters('•  •  •',x+64,y+96,14,68,fg)
       }
     }else if(i===62){
       // Soft highlight down each fold of bistro linen.
       for(let x=0;x<256;x++){
         const v=floor(211+18*sin(x*.314)+18*sin(x*.42))
         box(x,0,1,256,'rgb('+v+','+v+','+(v-6)+')')
       }
       for(let y of [19,24,232,237])box(0,y,256,2,'#4c393475')
     }else if(i===63){
       box(0,0,256,256,'#d6c7ba')
       for(let j=0;j<11;j++){
         let x=j*24
         box(x,0,22,256,grad(0,256,'#dbd1bc','#f9efe2','#b8a48d'))
         box(x,0,3,256,'#18131246');box(x+4,0,2,256,'#ffffff52')
       }
     }else if(i===64||i===65){
       // Original paintings for the full-height panels. Different silhouettes
       // on either side keep back-to-back dining rooms from reading as clones.
       const coast=i===65
       box(0,0,256,256,grad(0,256,...(coast?['#388497','#83c0c4','#ffe6be','#d8ad72']:['#d48b61','#f7cd8f','#ffe6a1','#b87542'])))
       disc(coast?152:79,97,23,42,'#ffedbd')
       for(let r=0;r<3;r++){
         const l=coast?['#83a3a8','#416c76','#254651']:['#cc7655','#a35c44','#7b513c']
         for(let x=0;x<256;x++){
           const n=cos(x*.04+r*12)+.16*sin(x*.33)
           const y=120+r*18+(coast?37:18)*n+6*sin(x*.11)+rng()*2
           box(x,y,1,211-y,l[r])
         }
       }
       box(0,159,256,97,grad(159,97,coast?'#87cede':'#c5b78b',coast?'#1f6069':'#3d6b65'))
       for(let j=0;j<430;j++)box(256*rng(),159+rng()*98,rng()*25,.35+rng(),rng()<.54?'#ffe9b08a':'#193f4c4f')
       if(coast)for(let x of [57,109,195]){
          const y=174+10*rng()
          disc(x,y,11,2.2,'#332620');box(x,y-29,1,29,'#261e19')
          for(let j=1;j<23;j++)box(x+1,y-26+j,j*.28,1,'#fff5cc')
       }
       for(let j=0;j<(coast?2:6);j++){
         const dir=j%2?-1:1,x=dir===1?5+j*5:247-j*6,top=(coast?90:57)+13*j
         const tree=coast?'#183c39':j<3?'#455527':'#183933'
         g.save();g.translate(x+dir*22,top)
         g.fillStyle=tree;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-dir*18,39,-dir*28,241);g.lineTo(-dir*13,241);g.quadraticCurveTo(-dir*17,43,2,0);g.fill()
         for(let a=0;a<9;a++){
           g.save();g.rotate((a-4)*.6-.93)
           const r=22+18*rng()
           for(let k=0;k<17;k++){
             const u=k/17,v=sin(u*pi)
             disc(u*r,-v*9+.7,1.39,4*v+3,tree,-.65-u*.36)
           }
           g.restore()
         }
         g.restore()
       }
       for(let j=0;j<150;j++){
         const x=rng()*256,y=230+32*rng()-abs(x-128)*.31
         disc(x,y,6,13+22*rng(),pick(['#34461e','#192e20','#1a483d','#7e8034','#52725b']),rng()-.5)
         if(!coast&&j%4===1)disc(x,y-13,2,12,'#e66b39',rng())
       }
       for(let j=0;j<1300;j++)box(rng()*256,rng()*256,.8,rng()*5,'#f4e2bb21')
     }else if(i===66){
       // A dark service opening with reflected tile, stacked pans and
       // steel equipment behind the actual modeled pass shelf.
       box(0,0,256,256,'#272828')
       for(let j=0;j<11;j++)for(let l=0;l<7;l++)box(l*37-7,j*17+63,36,16,pick(['#807a6a','#999482','#87826f']))
       for(let n=0;n<4;n++){
          const x=n*66
          box(x,3,63,62,grad(0,69,'#d0c7b4','#89877e','#373833'))
          for(let k=0;k<13;k++)box(x+1+k*4.8,14,3,43,'#202221')
          const l=x+9,h=rng()*31+45
          box(l,202-h,51,h,grad(202-h,h,'#c2bba5','#585958','#a19d87'))
          box(l-3,198-h,56,7,'#46443e')
          box(l+13,194-h,26,4,'#222428')
          box(l,209,43,11,'#303030')
          disc(l+30,214,2,4,'#ff7623')
       }
       for(let j=0;j<9;j++){
         let x=24+24*j
         for(let k=0,n=3+floor(rng()*11);k<n;k++)box(x,117-3*k,22,2.64,'#e6dfcf')
       }
       box(0,117,256,8,'#35322f');box(0,127,256,3,'#fff0c1')
       box(0,66,256,6,'#fff9cb')
       box(0,226,256,30,'#3a3a3a')
     }else if(i===67){
       // Split bamboo woven around a folding screen.
       box(0,0,256,256,'#684329')
       for(let j=0;j<38;j++){
         const x=j*6.8
         box(x,0,6.3,256,pick(['#e0a75b','#f5cf86','#be7f44','#daa460']))
         box(x+1.2,0,1,256,'#fffbea70')
         for(let k=0;k<3;k++)box(x,21+76*k+rng()*30,6,2,'#67360c8a')
       }
       for(let j=0;j<8;j++){
         box(0,12+j*33,256,2.3,'#471f16')
         box(0,15+j*33,256,1,'#f7cc8e')
       }
     }else if(i===68){
       box(0,0,256,256,'#ebdbc2')
       for(let k=0;k<4;k++)for(let j=0;j<4;j++){
         let x=k*64+32,y=j*64+32
         for(let i=0;i<5;i++){
           const v=31-i*2
           g.strokeStyle=['#553629','#f6eacb','#998a70','#725a40','#ffedd1'][i];g.lineWidth=1.7;g.strokeRect(x-v,y-v,2*v,2*v)
         }
         for(let n=0;n<8;n++){
           let a=n*pi/4
           disc(x+cos(a)*11,y+sin(a)*11,12,4,'#b49975',a)
           disc(x+cos(a)*11-1,y+sin(a)*11-1,11.6,3,'#ffefdc',a)
         }
         disc(x,y,5,5,'#b59b70')
       }
     }else if(i===69){
       box(0,0,256,256,'#dbd6ce')
       for(let n=0;n<450;n++){
          const x=rng()*256,y=rng()*256
          disc(x,y,4+rng()*12,1+rng()*9,n%3?'#e8e8df69':'#9392882c',.73)
       }
       for(let n=0;n<6;n++){
         let x=-88+305*rng()
         for(let j=0;j<256;j++){
           x+=2.8*rng()-.89
           box(x,j,3*rng(),1.48,'#635b4f61')
           box(x+2,j,1.71,1.53,'#efefef91')
         }
       }
     }else if(i===70){
       // A framed hand-lettered menu with several dish drawings on paper.
       box(0,0,256,256,'#ecdfbf');box(5,5,246,246,'#1e352f')
       letters('S P E C I A L S',128,33,22,198,'#f8d591','Georgia')
       for(let j=0;j<3;j++)for(let m=0;m<2;m++){
         const x=68+m*119,y=80+j*63
         disc(x,y+1,46,24,'#131414')
         disc(x,y,43,22,'#f5efdb');disc(x,y,38,19,j===2?'#cc7525':'#99602b')
         for(let t=0;t<54;t++){
           let a=t*2.37,r=Math.sqrt(rng())
           disc(x+cos(a)*r*31,y+sin(a)*r*15,4,2+rng()*3,pick(['#fff0c7','#db6527','#994324','#679632','#b5b767','#d99833']),a)
         }
         box(x-27,y+26,54,1.4,'#e7cd96')
       }
     }else if(i===71){
       // Brass-fronted ticket slots and stacked enamel bowls.
       box(0,0,256,256,'#28251f')
       for(let j=0;j<4;j++){
         const y=j*64
         for(let n=0;n<5;n++){
           const x=n*50+29
           for(let t=0;t<3+floor(rng()*4);t++){
             const h=y+51-t*6
             disc(x,h,19,7,'#c7c0af')
             box(x-20,h-4,40,3,'#f8f1e0')
             box(x-18,h,36,1.4,'#274859')
           }
         }
         box(0,y+58,256,5,'#ad7e44')
         box(0,y+58,256,1,'#fff2b2')
       }
     }else{
       box(0,0,256,256,'#312a27')
       for(let j=0;j<48;j++)box(0,j*5.4,256,1.76,'#efcfab29')
       if(i===54)letters('WELCOME',128,128,38,205,'#e2c6a0','Georgia')
     }
     g.restore()
     // Complete each row on the same CPU canvas before a possible yield.
     // Skia can otherwise composite a few subpixel edges differently
     // depending on when the browser flushes its pending display list.
     if(i%8===7)g.getImageData?.(0,0,1,1)
   })
 },true)
}
// Let the browser process input between swatches on a cold boot. Callers
// outside startup still prepare synchronously. The shared cache is written
// only after all 72 swatches have consumed their seeded random sequence.
async function paintRetail(k,pause){
 if(!k.shared.shopDepth&&window.CityShopDepth?.prepare)await window.CityShopDepth.prepare(k,pause)
 const jobs=[]
 const map=atlas(k,fn=>jobs.push(fn))
 let yields=0,start=performance.now()
 for(let i=0;i<jobs.length;i++){
   jobs[i]()
   if(i%8===7&&i+1<jobs.length&&yields<6&&performance.now()-start>=9){
      yields++
      await pause()
      start=performance.now()
   }
 }
 map.needsUpdate=true
 return materials(k,map)
}
function prepare(k,pause){
 if(!pause||k.shared.walkRetail||typeof document==='undefined')return materials(k)
 return paintRetail(k,pause)
}
function materials(k,ready){
 const {T}=k
 if(k.shared.walkRetail)return k.shared.walkRetail
 const map=typeof document==='undefined'?null:ready||atlas(k)
 const skin=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.34,side:T.DoubleSide})
 // Keep the shared city streams. A single integer in the unused slope of
 // the unlit normal identifies the room envelope. +Y rotation preserves
 // this slope. The ordinary UV fraction still addresses the original atlas.
 skin.customProgramCacheKey=()=> 'shops • room daylight 6'
 skin.onBeforeCompile=q=>{
   const vars='varying vec3 roomPos;varying vec3 sight;varying vec2 sunWindow;varying vec4 shopBox;\n'
   q.vertexShader=vars+q.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vMapUv=fract(vMapUv);
     float ilen=1./max(length(normal.xz),.000001);
     vec2 axis=normal.xz*ilen;
     vec2 forward=vec2(-axis.y,axis.x);
     sunWindow=vec2(dot(axis,vec2(-.395,.84)),dot(forward,vec2(-.395,.84)));
     vec3 ray=position-cameraPosition;
     float y=normal.y*ilen;
     float tag=floor((y+.3)/8.);
     float mood=floor((uv.x+320.)/640.);
     shopBox=vec4((mod(tag,12.)+11.)*.25,(mod(floor(tag/12.),21.)+29.)*.2,(floor(tag/252.)+22.)*.125,mood);
     roomPos=vec3((floor(uv.x)-640.*mood)/48.,y-8.*tag,floor(uv.y)/48.);
     sight=vec3(dot(axis,ray.xz),ray.y,dot(forward,ray.xz));
   `)
   q.fragmentShader=vars+q.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=roomPos;
     vec3 e=normalize(sight);
     vec3 nm=cross(dFdx(sight),dFdy(sight));
     nm*=inversesqrt(max(1.e-14,dot(nm,nm)));
     vec3 col=diffuseColor.rgb;
     float depth=max(0.,-p.z);
     float side=abs(p.x);
     vec3 corner=shopBox.xyz-vec3(side,depth,p.y);
     // Interpolation can turn a flat code 4 into 3.9999998. Decode the
     // nearest integer first so moving the eye cannot flip between a cool
     // grocery and a dim bar in alternating fragments of the same wall.
     float code=floor(shopBox.w+.5);
     float scene=floor(code*.25);
     float mood=code-4.*scene;
     float cool=smoothstep(1.6,3.,mood);
     float power=(.6+mood*.18)*(1.-.144*scene);
     vec3 task=mix(vec3(1.,.650,.36),vec3(.963,.836,.700),cool);
     task*=vec3(1.+.14*scene,1.,1.-.13*scene);
     // A slab of diffuse light fades from the storefront. Direct light has
     // a shorter reach, split by the jambs and clipped against the head.
     float viewFall=1./(1.+depth*(.25+.19*depth));
     float day=viewFall*(.52+.48*smoothstep(.08,1.43,corner.x));
     float dist=depth/max(sunWindow.y,.24);
     float wx=abs(p.x+sunWindow.x*dist);
     float wy=p.y+dist*1.18;
     float jamb=smoothstep(.05,.169,abs(wx-.75));
     float head=min(shopBox.z-.338,3.73);
     float beam=(1.-smoothstep(head-.3,head,wy))*(1.-smoothstep(shopBox.x-.38,shopBox.x,wx))
        *jamb*smoothstep(.16,.55,sunWindow.y);
     float aperture=.55+.45*max(0.,dot(nm,vec3(.04,.19,.97)));
     #ifdef CITY_INTERIOR
       day*=1.-.953*nxCycle.y;
       beam*=1.-nxCycle.y;
       task*=1.+.189*nxCycle.x;
     #endif
     vec3 diffuse=vec3(.15,.125,.103)*power
        +vec3(.664,.752,.9)*day*aperture
        +vec3(1.47,1.188,.814)*beam*(.29+.71*max(0.,dot(nm,vec3(sunWindow.x,1.18,sunWindow.y)*.666)));
     // Track lights follow the same spacing as the model's ceiling rails.
     // Floor, wall and counter pools all narrow towards the light source.
     float lane=side-shopBox.x*.657;
     float run=depth/shopBox.y;
     float station=clamp(floor((run-.177)/.272+.5),0.,2.);
     float delta=depth-shopBox.y*(.177+.272*station);
     float lift=max(.14,corner.z);
     vec2 aim=vec2(lane*mix(.97,.57,smoothstep(.18,1.57,lift)),delta);
     float focus=1./(1.+dot(aim,aim)/(lift*lift*.251+.093));
     float cycle=.5+.5*cos((run-.177)*23.1);
     float dome=.38+.62*cycle;
     float floorPart=1.-smoothstep(.012,.06,p.y);
     float under=smoothstep(.038,.76,p.y);
     float back=smoothstep(-.35,.615,depth-(shopBox.y-2.34));
     float product=(1.-smoothstep(.05,1.24,corner.x))*(.13+.77*dome);
     float counter=1.-smoothstep(.53,2.34,abs(p.y-1.68));
     float shelf=counter*(.49*product+.78*back);
     float cone=focus*focus*(.31+.69*smoothstep(-.54,.52,nm.y))*.82;
     float wash=(1.-smoothstep(.03,1.12,lift))*(.14+.23*dome);
     wash+=.18*(1.-smoothstep(.02,.62,abs(lane)))*(1.-smoothstep(.04,.89,abs(delta)))*smoothstep(1.7,2.44,p.y);
     // Warm scallops on the signed panels, a grazing stripe above the
     // millwork and a separate recessed work light behind the service pass.
     float frame=smoothstep(.73,1.82,p.y)*(1.-smoothstep(1.89,2.88,p.y));
     float onWall=(1.-smoothstep(.0,.64,corner.x))*frame;
     float lobby=1.-smoothstep(.23,1.07,corner.y);
     float rail=(.318+.281*scene)*onWall*dome*dome;
     rail+=lobby*frame*(.226+.14*scene)*(.4+.6*abs(nm.z));
     diffuse+=task*power*(.078+.092*under+cone+shelf+wash+rail);
     // Contact darkening along skirting, upper trim and the ends of the
     // backbar. The minimum of the two off-axis distances would also
     // darken wall centres, so drop the axis normal to the surface.
     vec3 clearance=vec3(corner.x,corner.y,min(p.y,corner.z));
     clearance+=abs(nm.xzy)*1.15;
     float seam=min(clearance.x,min(clearance.y,clearance.z));
     float ao=.53+.47*smoothstep(.01,.69,seam);
     float front=shopBox.y-(mood>2.5?1.69:2.07);
     float underBar=(1.-smoothstep(.01,.68,front-depth))*floorPart;
     float underside=smoothstep(-.88,-.04,nm.y);
     diffuse*=ao*(1.-.61*underBar)*(.617+.383*under)*(.52+.48*max(underside,smoothstep(.8,1.7,p.y)));
     float hot=smoothstep(1.03,1.88,max(col.r,col.g));
     if(mood<1.5){
       // Candle and pendant light on the tables and the upper leather.
       // The broad counter valance has a shadow line below the nosing.
       float seating=(1.-smoothstep(1.14,2.33,corner.x))*(1.-back);
       float table=(1.-smoothstep(.03,.66,abs(p.y-.922)))*seating;
       float pendant=focus*(.47+.53*dome);
       diffuse+=task*(.44*table*(.26+pendant)+.086*seating*frame);
       diffuse*=1.-.28*seating*(1.-under);
       float barEdge=(1.-smoothstep(.0,.28,abs(depth-front)))*(1.-smoothstep(.0,.135,abs(p.y-.92)));
       diffuse+=vec3(.391,.235,.123)*barEdge;
     }
     vec3 C=col*mix(diffuse,vec3(1.),hot);
     // The virtual window reflection meets the polished floor at the
     // threshold. Compute the reflected footprint along the viewing ray.
     if(floorPart>.001){
       float shine=pow(clamp(1.-abs(e.y),0.,1.),3.);
       vec2 bounce=p.xz+e.xz*(shopBox.z/max(.17,abs(e.y)));
       float stripe=1.-smoothstep(.04,.44,abs(abs(bounce.x)-shopBox.x*.657));
       float bulb=max(0.,cos((bounce.y/shopBox.y+.177)*23.1));
       float wx=abs(p.x+e.x*(depth/max(.12,e.z)));
       float glass=(1.-smoothstep(shopBox.x-.42,shopBox.x+.38,wx))*smoothstep(.04,.29,abs(wx-.75));
       float outside=smoothstep(.04,.28,e.z)*smoothstep(-1.6,1.2,bounce.y);
       C+=floorPart*ao*((.01+.176*shine*outside*glass)*vec3(.75,.861,1.)+
           (.019+.141*shine)*stripe*bulb*bulb*task);
     }
     vec3 sheen=reflect(e,nm);
     float gloss=pow(max(0.,dot(sheen,vec3(.29,.62,.725))),25.);
     C+=gloss*(.012+.074*day)*vec3(.91,.93,.95);
     // A short specular lobe for table tops, counters and dish rims.
     float polished=smoothstep(.63,.9,nm.y)*smoothstep(.62,.73,p.y)*(1.-smoothstep(1.17,1.31,p.y));
     C+=task*polished*(.018+.091*focus*focus)*smoothstep(.01,.67,sheen.z+.22);
     diffuseColor.rgb=C;
   `)
   k.night?.emission(q)
 }
 const glass=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 // Share the closed storefronts' opposite-elevation strip. On full quality
 // the real neighboring roof field also shapes reflections near the street.
 const opposite=window.CityShopDepth?.(k)?.uniforms.atlasMap.value
 glass.customProgramCacheKey=()=> 'WalkIn • panes 2 '+!!opposite+' '+!!k.roofField?.tex+' '+!!k.eco
 glass.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 streetPoint; varying vec3 surfaceDir;varying float shopY;varying vec2 panel;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n streetPoint=position;surfaceDir=normal;shopY=uv.y;panel=vec2(uv.x,abs(uv.x));')
   if(opposite){
     q.uniforms.shopMirror={value:opposite}
     q.fragmentShader='#define SHOP_MIRROR\nuniform sampler2D shopMirror;\n'+q.fragmentShader
   }
   q.fragmentShader='varying vec3 streetPoint; varying vec3 surfaceDir;varying float shopY;varying vec2 panel;\n'+q.fragmentShader.replace('#include <map_fragment>',`
     vec3 eye=normalize(streetPoint-cameraPosition);
     vec3 normalDir=normalize(surfaceDir);
     vec3 beam=reflect(eye,normalDir);
     float fres=pow(max(0.,1.-abs(dot(normalDir,eye))),3.);
     vec2 ref=vec2(dot(beam.xz,vec2(normalDir.z,-normalDir.x))*9.1,beam.y*6.9);
     ref.x+=dot(streetPoint.xz,vec2(normalDir.z,-normalDir.x))*.361;
     ref.y+=streetPoint.y*.243;
     vec2 frame=abs(fract(ref+.5)-.5);
     float row=smoothstep(.015,.034,frame.y);
     vec3 dark=vec3(.094,.151,.176);
     vec3 sky=vec3(.61,.797,1.);
     vec3 facing=mix(vec3(.34,.29,.236),dark,row*(1.-smoothstep(.336,.348,frame.x))*(1.-smoothstep(.265,.276,frame.y)));
     float split=smoothstep(.019,.028,frame.x)*smoothstep(.019,.026,abs(frame.y-.128));
     facing*=.79+.21*split;
     float glare=1.-smoothstep(.014,.069,abs(frame.x-.365));
     facing+=glare*vec3(.055,.052,.047);
     vec3 image=mix(facing,sky,smoothstep(.56,.75,beam.y+.093*sin(beam.x*12.)));
     float outward=dot(normalDir,-eye);
     #ifdef SHOP_MIRROR
     if(outward>.035&&panel.y>.5){
       vec2 tangent=vec2(normalDir.z,-normalDir.x);
       vec2 slope=vec2(dot(eye.xz,tangent),eye.y)/outward;
       vec2 coord=vec2(dot(streetPoint.xz,tangent),shopY)+slope*18.;
       coord=vec2(fract(-coord.x/65.),.104+coord.y/25.5);
       vec3 street=texture2D(shopMirror,clamp(coord,vec2(.006,.016),vec2(.994,.979))*vec2(.5,.125)).rgb;
       street=mix(vec3(.254,.243,.227),street,smoothstep(-.021,.032,coord.y));
       street=mix(street,sky,smoothstep(.94,1.,coord.y));
       #ifdef CITY_LOCAL_GLASS
       if(outward>.27)street=mirrorVista(streetPoint,normalDir,slope,street,sky,.79);
       #endif
       image=mix(image,street,.86*smoothstep(.04,.29,outward));
     }
     #endif
     
     float rail=abs(panel.x)/panel.y;
     float rim=smoothstep(.961,.992,rail);
     float outside=step(.51,panel.y)*step(.0,outward);
     float x=dot(streetPoint.xz,vec2(normalDir.z,-normalDir.x));
     // Interior cases catch the ceiling tracks and diffusers, never a
     // floating street reflection. Keep the transom readable from inside.
     float upward=beam.y*.763;
     float stripe=abs(fract(.4*shopY+upward+.2)-.5);
     float bulb=abs(fract(x*.74+dot(beam.xz,vec2(normalDir.z,-normalDir.x))*1.686)-.5);
     vec3 ceiling=vec3(.167,.14,.12)+vec3(.574,.51,.389)*(1.-smoothstep(.013,.049,stripe))*(1.-smoothstep(.056,.209,bulb));
     image=mix(ceiling,image,outside);
     float skyLine=smoothstep(1.68,3.42,shopY);
     float streak=sin(31.1*x+.047*shopY)+.55*sin(82.5*x);
     image*=vec3(.848,.955,1.)*(1.+.019*streak);
     image+=vec3(.032,.047,.061)*skyLine*outside;
     #ifdef CITY_INTERIOR
       image=mix(image,nxOutside(image),outside);
     #endif
     image+=vec3(.206,.236,.218)*rim;
     float alpha=mix(.082+.244*fres,.166+.531*fres,outside);
     diffuseColor=vec4(image,min(.84,alpha+.101*rim+.032*skyLine));
   
   `)
   window.CityLocalGlass?.(k,q)
   k.night?.emission(q)
 }
 const ao=new T.MeshBasicMaterial({map,transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,opacity:.61})
 for(let m of [skin,glass,ao])m.userData.noShadow=true
 return k.shared.walkRetail={skin,glass,ao}
}
// Make a few indexed streams directly. k.add folds streams from neighboring
// tenants into the same material batches. No per-object scene nodes.
function stream(k,material,windows=false,shape=0,profile=0){
 const {T}=k,pts=[],idx=[],uv=[],colors=[],tone=new T.Color(),normals=[]
 let old
 function quad(a,b,c,d,col,index=0,light=1){
   const t=pts.length/3
   pts.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2])
   idx.push(t,t+1,t+2)
   if(c!==d)idx.push(t,t+2,t+3)
   if(windows){
     const x=b[2]-a[2],z=a[0]-b[0],l=Math.hypot(x,z)||1
     for(let j=0;j<4;j++)normals.push(-x/l,0,-z/l)
     const pane=a[2]>.01&&b[2]>.01?1:.25
     uv.push(-pane,a[1],pane,b[1],pane,c[1],-pane,d[1])
     return
   }
   if(old!==col){tone.set(col);old=col}
   const f=Array.isArray(light)
   for(let j=0;j<4;j++){
     const p=f?light[j]:light
     colors.push(tone.r*p,tone.g*p,tone.b*p)
   }
   // 168 tuft, 169 runner, 170 mirror, 172–175 cane, shade, vine and
   // tablecloth. Reuse four duplicate art cells rather than a larger atlas.
   let i=index>=172?43:index===170?44:index>=168?index-127:index>=160?index-96:index>=41&&index<=44?index-5:index,sub=index>=64&&index<160
   const stock=index>=128&&index<144,sign=index>=144&&index<160
   if(sub)i=sign?61:stock?60:32+floor((index-64)/16)
   let x=i%8,y=floor(i/8),s=sign?.5:sub?.25:1
   if(index>=172){s=.5;x+=(index%2)*s;y+=floor((index-172)/2)*s}
   if(sub){
     const col=sign?2:4
     x+=(index-64)%col*s;y+=floor((index-64)%(col*col)/col)*s
   }
   const u=(x+.013)/8,v=1-(y+.013)/9,U=(x+s-.013)/8,V=1-(y+s-.013)/9
   if(material.transparent)uv.push(u,V,U,V,U,v,u,v)
   else{
     uv.push(u+profile+Math.round(a[0]*48),V+Math.round(a[2]*48),U+profile+Math.round(b[0]*48),V+Math.round(b[2]*48),
             U+profile+Math.round(c[0]*48),v+Math.round(c[2]*48),u+profile+Math.round(d[0]*48),v+Math.round(d[2]*48))
     normals.push(1,a[1]+shape,0,1,b[1]+shape,0,1,c[1]+shape,0,1,d[1]+shape,0)
   }
 }
 function finish(){
   if(!pts.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   if(windows){
     g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   }
   else{
     g.setAttribute('normal',new T.BufferAttribute(material.transparent?new Float32Array(pts.length):new Float32Array(normals),3))
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   }
   g.setIndex(idx);k.add(g,material)
 }
 return {quad,finish}
}
function draw(k,p,near){
 const {A,D,H,type,front,list,seed,side,food,goods,bar,service,quick}=plan(p)
 const R=k.rng(seed),pick=a=>a[floor(R()*a.length)]
 const croissant=p.id==='1029658',romano=p.id==='1020103'
 const bespoke=croissant||romano
 const look=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0
 const decor=k.rng(look^0x73f925a3),mix=arr=>arr[floor(decor()*arr.length)]
 const scheme=look%7
 // Tenant references on 87-91 Baxter anchor three distinct dining-room
 // treatments. Reuse their millwork elsewhere, without the address details.
 const bake=type==='bakery'||type==='coffee'
 const son=+p.id===1002370,nha=+p.id===1002369,la=+p.id===1083368
 const place=son||nha||la,variant=(look>>>7)%11
 // These are broad furnishing cues drawn from the directory. They never
 // change a tenant's kind, collision envelope, guest pose or seating plan.
 const dining=type==='dining',noodles=type==='noodle',name=p.name||p.label||''
 const fast=dining&&(p.j===11||/SUBWAY|FRIED CHICKEN|TACO BELL|CHIPOTLE|SHAKE SHACK|SWEETGREEN/.test(name))
 const pub=bar||dining&&!fast&&/\b(PUB|TAPROOM|TAVERN|BREW|BEER|BAR|ALE HOUSE|SALOON)\b|MALONE'S|FINNERTY'S|IRISH/.test(name)
 const italian=!pub&&!fast&&(dining&&/PASTA|TRATTORIA|OSTERIA|ITALI|RISTORANTE|ENOTECA|\bVINO\b/.test(name)||type==='pizza'&&!romano&&scheme===3)
 const tea=noodles&&!place&&(/RAMEN|SUSHI|IZAKAYA|SOBA|UDON|SAKE/.test(name)||variant===5||variant===10)
 const cantina=la||dining&&!fast&&!pub&&!italian&&!place&&(variant===1||/TACOS|TAQUERIA|MEXIC|CANTINA/.test(name))
 const bamboo=son||!place&&!tea&&noodles&&(variant===0||variant===2)
 const coast=nha||!place&&!tea&&noodles&&(variant===3||variant===8)
 const mural=cantina||coast
 const tiled=!place&&!pub&&!bespoke&&(type==='pizza'||bake||goods||type==='dining')&&(variant===4||variant===7)
 const pass=!bespoke&&!cantina&&!pub&&!italian&&(fast||bamboo||coast||tea||noodles&&variant%2===0||dining&&variant<4||type==='pizza'&&variant%2===1)
 const tin=!bespoke&&(cantina||pub||bake&&variant===2||type==='books'&&scheme%2)
 const paint=pick([0x263d38,0x212429,0x26313a,0x482d25,0x30262b]),wood=croissant?0xe1b983:pick([oak,0x835333,0x75432c,0xa87852,0x7d4c3a])
 const wall=croissant?0xfffcf3:romano?0xffeed8:bar?0x885530:service?0xe8ddd1:pick([0xe4d7bf,0xe9dfd0,0xd5c4a3,0xc2c0ab,0xdcb999])
 const seat=tea?0x34414a:pub?[0x712831,0x214039,0x602b20][variant%3]:cantina?0xce7965:coast?0x42372e:bamboo?0x196856:croissant?0xb6865b:romano?0x322529:noodles?0x862f27:pick([0x4e2521,0x75342a,0x41594e,0x233740,0x693929])
 const fine=!place&&!pass&&!cantina&&!pub&&(p.j===31||dining&&seed%4===0)
 const round=!italian&&(fine||type==='coffee'||bar)
 const slice=type==='pizza'
 const warm=cantina||noodles||pub||type==='deli'||p.j===17&&!fine&&seed%2===0
 const bistro=!bespoke&&!cantina&&!fast&&(fine||italian||pub||dining&&scheme<3)
 const tuft=pub||!fast&&!bespoke&&(fine||dining&&!cantina&&variant%3===0||bake&&variant===4)
 const cane=italian||!pub&&!fast&&!bespoke&&!tea&&(bake||cantina||fine||variant%3===1)
 const mirror=!place&&(pub||bistro&&variant%2===0||bake&&!bespoke&&variant%3===0)
 const trailing=!bespoke&&!pub&&!tea&&!fast&&!place&&(italian||bake||cantina||dining&&(look&4)!==0)
 const trim=coast?0x567724:bamboo?0x693e26:cantina?0x6c2f25:type==='noodle'?[0x39231f,0x2c2928,0x642718][scheme%3]:[0x26362f,0x64362e,0x4d3b29,0x193338,0x674637,0x24252a,0x45312c][scheme]
 const accent=[0xa07d4b,0x915447,0x334d43,0xa1a493,0x633629,0x47494c,0x655334][scheme]
 const linen=[0xf0d9bd,0xb1a389,0xf1e7d5,0xe1dacb,0xf5e5c2,0xe2d4c2,0xe7cfab][scheme]
 const menu=({coffee:8,bakery:9,pizza:10,noodle:11,dining:12,bar:13,deli:14,juice:15,barber:16,salon:16})[type]
 const merch=({coffee:53,bakery:21,pizza:46,noodle:18,dining:18,bar:17,deli:49,juice:22,barber:28,salon:28,wine:18,books:19,pharmacy:20,market:23,flowers:22,apparel:50,jewelry:48,bank:25,shop:47})[type]||24
 // Quantize only the lighting envelope. Positions and collision bounds
 // keep their centimetre survey coordinates. Maximum tag fits in 13 bits.
 const quant=(v,m)=>max(0,min(m,Math.round(v)))
 const tag=quant(A*4-11,11)+12*quant(D*5-29,20)+252*quant(H*8-22,21)
 const profile=coast?3:bamboo||fast?2:pub||fine?0:goods?3:service||bake||slice?2:1
 const mood=bespoke||coast||service?0:cantina||bamboo||variant%3===0?1:0
 const {skin,glass,ao}=materials(k),opaque=stream(k,skin,false,8*tag,640*(profile+4*mood)),win=stream(k,glass,true),shade=stream(k,ao)
 const F=opaque.quad,h=p.head||H
 function face(x,y,z,w,b,col,i=0,l=1,a=0,f=F){
   const u=cos(a)*w*.5,v=sin(a)*w*.5,e=y-b*.5,t=y+b*.5
   f([x-u,e,z+v],[x+u,e,z-v],[x+u,t,z-v],[x-u,t,z+v],col,i,l)
 }
 function flat(x,y,z,w,d,col,i=0,l=1,f=F){
   const a=x-w/2,b=a+w,t=z+d/2,c=t-d
   f([a,y,t],[b,y,t],[b,y,c],[a,y,c],col,i,l)
 }
 const pool=(x,z,w,d,y=.014)=>flat(x,y,z,min(w,2*A-abs(x)*2-.01),min(d,-z*2-.01),0x201106,31,1,shade.quad)
 function box(x,y,z,w,b,d,col,i=0,l=1,mask=63){
   const a=x-w/2,c=x+w/2,t=z+d/2,u=z-d/2
   if(mask&1)face(x,y,t,w,b,col,i,l)
   if(mask&2)face(x,y,u,w,b,col,i,l*.71,pi)
   if(mask&4)face(c,y,z,d,b,col,i,l*.76,pi/2)
   if(mask&8)face(a,y,z,d,b,col,i,l*.56,-pi/2)
   if(mask&16)flat(x,y+b/2,z,w,d,col,i,l*1.38)
   if(mask&32)flat(x,y-b/2,z,w,d,col,i,l*.39)
 }
 // Most tableware sits on a plinth or on the rim below it. Leave hidden
 // caps open. For visible tops, pivot the fan on a rim vertex so the two
 // missing end wedges of a truncated centre fan don't show through.
 function pot(x,y,z,r,t,col,n=8,r2=r,lit=1,cap=true){
   let a=[x+r,y,z],b=[x+r2,y+t,z],origin=b,previous
   for(let j=1;j<=n;j++){
     const u=tau*j/n,l=cos(u),g=sin(u)
     const c=[x+r*l,y,z+r*g],d=j===n?origin:[x+r2*l,y+t,z+r2*g]
     F(a,c,d,b,col,0,lit*(.77+.32*g+.14*l))
     if(cap&&j>1&&j<n){
       if(previous){F(origin,previous,b,d,col,0,lit*1.34);previous=null}
       else if(j===n-1)F(origin,b,d,d,col,0,lit*1.34)
       else previous=b
     }
     a=c;b=d
   }
 }
 function text(q,x,y,z,w,height,c,a=0){
   if(!q)return
   q=q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().slice(0,34)
   const d=min(w/q.length,height*.817)
   for(let j=0;j<q.length;j++){
     const i=chars.indexOf(q[j])
     if(i<0)continue
     const dx=(j-(q.length-1)*.5)*d
     face(x+cos(a)*dx,y,z-sin(a)*dx,d*1.232,min(height,d*1.642),c,i+64,1.56,a)
   }
 }
 function plant(x,y,z,s){
   pot(x,y,z,.104*s,.244*s,pick([0xa35838,0x463833,0xc4b490]),6,.156*s,1,false)
   for(let a of [0,pi*.413,-pi*.299])face(x,y+.424*s,z,.657*s,.482*s,W,29,1.27,a)
 }
 function chair(cx,z,s){
   // Feet splay away from the seat. The narrow upper back leans another
   // 5 cm away from the guest. Both end within the old collision box.
   const lacquer=pub?0x593726:tea?0x322822:cane?wood:fast||bamboo?trim:black
   const open=cane||bamboo||coast||tea||fast||variant%3===2
   const rail=cane?.954:open?.892:tuft?.966:.887
   const seatColor=romano||tuft||!open?seat:wood
   box(cx,.437,z,.426,.083,.453,seatColor,0,.91,31)
   const base=cx-s*.161,edge=cx-s*.216
   function back(a,b,left,right,col,i,l){
     const u=base+(edge-base)*(a-.469)/(rail-.469),v=base+(edge-base)*(b-.469)/(rail-.469)
     F([u,a,z+left],[u,a,z+right],[v,b,z+right],[v,b,z+left],col,i,l)
   }
   for(let j of S)for(let m of S){
     const u=cx+.189*m,v=z+.206*j,U=cx+.146*m,V=z+.167*j
     for(let t of S){
       F([u-.014,.006,v+.014*t],[u+.014,.006,v+.014*t],[U+.022,.407,V+.022*t],[U-.022,.407,V+.022*t],lacquer,0,[.41,.41,.84,.84])
       F([u+.014*t,.006,v-.014],[u+.014*t,.006,v+.014],[U+.022*t,.407,V+.022],[U+.022*t,.407,V-.022],lacquer,0,.71)
     }
   }
   if(open){
     for(let j of S){
       back(.466,rail-.034,j*.188-.021,j*.188+.021,lacquer,1,1.04)
       const v=z+j*.209
       F([base,.466,v],[base+s*.029,.466,v],[edge+s*.029,rail-.034,v],[edge,rail-.034,v],lacquer,0,.731)
     }
     if(cane){
       back(.594,rail-.035,-.168,.168,W,172,1.12)
       back(.563,.595,-.17,.17,lacquer,1,1)
     }else if(!fast){
       for(let j of [-1,0,1])back(.479,rail-.07,j*.081-.017,j*.081+.017,lacquer,0,.959)
     }
     box(edge+s*.008,rail-.027,z,.044,.068,.431,lacquer,1,1.027,31)
   }else{
     back(.465,rail,-.208,.208,seat,tuft?168:63,[.7,.73,1.21,1.18])
     for(let j of S){
       const v=z+.207*j
       F([base,.467,v],[base+s*.048,.467,v],[edge+s*.035,rail,v],[edge,rail,v],seat,0,[.59,.59,.88,1.23])
     }
     flat(edge+.0175*s,rail,z,.035,.416,seat,0,1.41)
   }
 }
 // Front faces and the exposed edges of merch. The row behind is a
 // printed backstock image. Only the nearest products need parallax.
 function carton(x,y,z,w,b,d,col,slot,a=0){
   const side=sin(a),front=cos(a)
   if(goods&&type!=='market'&&type!=='pharmacy')slot=8+slot%4
   box(x,y+b*.5,z,side?d:w,b,side?w:d,col,0,1,31)
   face(x+side*(d/2+.003),y+b*.5,z+front*(d/2+.003),w*.93,b*.915,W,128+slot,1.12,a)
 }
 function bottle(x,y,z,t,color,slot,detail=false){
   const r=t*.16
   slot=8+slot%4
   if(z<-D+.3){
     // Backbar stock is seen solely from the front and sides. Shape
     // shoulders and neck separately but leave the wall-facing side open.
     const panel=(a,b,h,w,l)=>F([x-a,y+h,z],[x+a,y+h,z],[x+b,y+w,z],[x-b,y+w,z],color,0,l)
     panel(r,r,t*.01,t*.64,.84)
     panel(r,r*.43,t*.64,t*.773,1.447)
     panel(r*.43,r*.43,t*.773,t,1.145)
     for(let s of S)face(x+s*r,y+t*.32,z-.029,.061,t*.63,color,0,.562,s*pi/2)
     face(x,y+t*.31,z+.004,1.691*r,t*.36,ivory,128+slot,1.622)
     face(x,y+t*.965,z+.004,.978*r,t*.091,brass,0,1.341)
     face(x-r*.688,y+t*.56,z+.005,.006,t*.121,0xb7ccbc,0,1.452)
     return
   }
   pot(x,y,z,r,t*.63,color,detail?7:5,r*.93)
   pot(x,y+t*.625,z,r*.94,t*.134,color,detail?7:5,r*.39)
   pot(x,y+t*.755,z,r*.393,t*.239,color,5,r*.38)
   face(x,y+t*.319,z+r+.002,r*1.484,t*.326,ivory,128+slot,1.63)
   if(detail){
     pot(x,y+t*.901,z,r*.445,t*.102,mix([brass,0x9d352e,ivory]),5)
     face(x-r*.494,y+t*.54,z+r,.006,t*.119,0xabcfcb,0,1.73)
   }
 }
 function diningPlace(x,y,z,meal=56){
   // Recessed ceramic plate and a food illustration with a bevel below.
   pot(x,y,z,.083,.024,ivory,9,.151)
   pot(x,y+.021,z,.157,.011,W,10,.15)
   flat(x,y+.035,z,.253,.253,W,meal,1.3)
   box(x-.164,y+.003,z,.052,.005,.183,linen,62)
   box(x-.164,y+.01,z,.013,.009,.139,0xafa38c,25,1.13)
   pot(x+.132,y+.002,z-.151,.034,.102,0xb6c8b6,6,.042,.98)
 }
 function cup(x,y,z){
   pot(x,y,z,.08,.014,ivory,8,.092)
   pot(x,y+.015,z,.038,.081,W,8,.069)
   flat(x,y+.098,z,.131,.131,W,58,1.38)
   box(x+.075,y+.067,z,.045,.039,.021,ivory,0,1,29)
 }
 function shadeLamp(x,y,z,shade){
   pot(x,y,z,.088,.019,brass,7,.053)
   pot(x,y+.018,z,.013,.224,brass,5,.01,1.19,false)
   pot(x,y+.213,z,.154,.159,shade,9,.086,2.86)
   pot(x,y+.204,z,.153,.011,brass,9,.154,1.35)
 }
 let setNo=0
 const occupied=near&&food&&seed%5!==3?seed%max(1,list.filter(o=>o[0]==='set').length):-1
 function settings(t,z,s){
   const seq=setNo++,guest=seq===occupied,style=(seq*3+(look>>>18))%7
   const y=.794,live=guest||style===1||style===5
   const lamp=(pub||fine||bistro||cantina)&&(seq+variant)%2===0
   if(round&&fine){
     pot(t,.533,z,.426,.194,linen,10,.419,.93,false)
   }else if(italian){
     for(let m of S)face(t,.659,z+m*.412,.735,.26,W,175,[.72,.72,1,1])
   }
   if(!round&&tea)flat(t,.792,z,.296,.808,trim,173,.915)
   box(t,.024,z,.369,.037,.389,black,0,1,31)
   if((cane||tuft||tea)&&!bespoke){
     box(t,.065,z,.128,.046,.125,brass,25,1,15)
   }
   // Dress only a few settings with actual meals. The rest are clear,
   // being readied for service or in use for a drink or a coffee break.
   for(let j of S){
     const n=j*s,X=t+n*.17,Z=z-.018+(j===1?.036:-.012)
     const served=live&&(guest?j===1||seed%3!==1:j===1||style===1)
     if(bake){
       if(j<0&&!guest&&style%2===1){
         // Open notebook, order slip and pencil.
         flat(X,y+.002,z,.197,.276,W,116,1.18)
         box(X+.026,y+.011,z+.101,.143,.009,.012,wood,0,1,21)
       }else if(j>0||served){
         cup(X,y,Z+.094)
         pool(X,Z+.094,.267,.274,y-.001)
         if(served){
           pot(X,y,Z-.134,.074,.023,ivory,8,.108)
           flat(X,y+.027,Z-.134,.18,.18,W,style%2?120:121,1.45)
         }
       }
       continue
     }
     if(served||fine||italian||style===4){
       const soup=noodles&&served
       const dish=soup&&tea?0x394751:soup?0xe5d6b4:ivory
       pool(X,Z,.398,.411,y-.001)
       pot(X,y,Z,soup?.069:.112,soup?.097:.024,dish,9,.146,1.08)
       if(served){
         const fy=y+(soup?.097:.024)
         const img=slice?n===1?52:51:noodles?57:56
         if(!soup)pot(X,fy+.001,Z,.107,.016,0x985331,7,.093,.92,false)
         flat(X,fy+(soup?.002:.018),Z,.229,.229,W,img,1.32)
       }
     }
     if(served||fine||italian||!live&&style%3===0){
       const N=Z+n*.19
       flat(X,y+.002,N,.179,.06,style%2?linen:W,62,1)
       for(let m of S)box(X,y+.008,N+m*.011,.182,.007,.008,noodles?wood:0xc2b4a3,noodles?0:25,1.104,17)
     }
     if(served||fine||style===4||pub&&guest){
       const u=t+n*.229,v=Z-n*.212
       if(fine||pub){
         pot(u,y,v,.039,.01,brass,6,.023,.84)
         pot(u,y+.009,v,.007,.085,0xc4c1aa,4,.005,1,false)
         pot(u,y+.094,v,.022,.057,pub?0xb96d23:0x7c2925,7,.049)
         pot(u,y+.152,v,.049,.046,0xd6c4a9,7,.041,.79,false)
       }else{
         pot(u,y,v,.034,fast?.148:.103,fast?accent:0xb5b4a5,6,.043)
         if(fast){
           pot(u,y+.149,v,.046,.013,ivory,6)
           face(u,y+.2,v,.008,.074,0xcb5339)
         }
       }
     }
   }
   if(lamp){
     shadeLamp(t,y,z+.252,0xffda9a)
     pool(t,z+.252,.262,.29,y-.001)
   }else if(noodles&&style%2===1)condiment(t,y,z-.299,s)
   else if(!fast&&(style===0||style===3||style===6))plant(t,y,z+.267,.369)
   else if(!live||pub){
     box(t,.866,z+.282,.162,.139,.054,trim,1,1,31)
     face(t,.872,z+.314,.151,.126,ivory,125,1.409)
     box(t,.806,z+.282,.182,.024,.093,wood,0,1,29)
   }
 }
 function windowDetail(x,y,z,s){
   // Awnings and the sign belong to the exterior. Everything here is
   // suspended behind the inside face of the glass, clear of door swings.
   const pos=s*(A-.512)
   if(trailing&&h>2.404){
     const X=s*(A-.263),b=min(2.627,h-.079)
     face(X,b-.285,-.153,.404,.751,W,174,1.12)
     face(X-s*.115,b-.212,-.238,.377,.632,0xcedb8b,174,1.065,-s*.778)
     box(X,b,-.189,.457,.109,.286,wood,1,.896,47)
     if(h>b+.14)for(let n of S)face(X+n*.178,(h+b)*.5,-.212,.012,h-b,black)
   }
   if(tea&&h>2.25){
     const span=A-.862,mid=s*(A+.825)*.5,drop=min(.695,h-1.954)
     box(mid,h-.061,-.051,span,.046,.057,wood)
     for(let i=0;i<5;i++){
       const X=mid+span*(i-2)/5
       face(X,h-.067-drop*.5,-.071,span*.194,drop,i===2?linen:seat,173,1.248)
       if(i===2){face(X,h-.084-drop*.51,-.063,span*.08,drop*.42,trim,164,1.44)}
     }
   }
   if(h>2.27&&(bamboo||coast||bake||variant===4||variant===7)){
     const u=A-.891,X=s*(A+.82)*.5
     const drop=min(.402,h-2.13)
     box(X,h-.065,-.038,u,.061,.092,trim,0,1,29)
     face(X,h-drop*.5-.047,-.056,u-.009,drop,bamboo?ivory:coast?0x90a749:trim,bamboo?163:62,1.16)
     face(X,h-drop-.051,-.047,u-.01,.023,brass)
   }
   if((bamboo||coast||bake||food&&variant%3===0)&&s!==side){
     const y=min(1.54,h-.666)
     box(pos,y,-.056,.494,.654,.025,trim)
     face(pos,y,-.035,.454,.617,W,bake?menu||9:166,1.411)
     face(pos,y,-.074,.458,.62,W,bake?9:menu||12,1.187,pi)
     for(let j of S)face(pos+j*.19,(y+.333+h)*.5,-.06,.009,h-y-.3,black)
   }
 }
 function condiment(x,y,z,s){
   // Lacquered caddy, chopsticks and contrasting squeeze bottles.
   box(x,y+.023,z,.304,.046,.138,trim,7,1,29)
   const u=x+s*.091
   pot(u,y+.047,z,.046,.127,0x7e311f,6,.054)
   for(let j=-1;j<2;j++)face(u+.019*j,y+.205,z+j*.013,.013,.142+j*.022,ivory)
   for(let j of [0,1]){
      const f=x-j*s*.092
      pot(f,y+.048,z,.041,.118,j?0xc02c14:0x49302a,5,.038)
      pot(f,y+.17,z,.027,.055,j?0x598125:ivory,5,.013)
   }
 }
 function wallArt(s,a){
   // Framed wall paintings/advertisements stop at the actual millwork.
   const span=front-1.382,z=-1.109-span*.5
   const near=s*(A-.079),w=min(4.126,span-.221)
   const mount=(y,Z,width,height,slot,frame)=>{
      box(s*(A-.033),y,Z,.053,height+.11,width+.11,frame,1,1,31)
      face(near,y,Z,width+.032,height+.035,brass,25,1.38,a)
      face(s*(A-.087),y,Z,width,height,W,slot,1.42,a)
   }
   if(mirror&&(s===side||pub)){
     // Framed pub/brasserie mirrors and dividers. Break up the reflected
     // panel with glazing bars, a bevel and the edge of the brass frame.
     const count=Math.max(1,Math.round(span/2.096)),width=span/count
     for(let j=0;j<count;j++){
       const u=z+((j+.5)/count-.5)*span
       if(s!==side&&j%2){mount(1.836,u,min(.827,width-.27),.905,37+j%2,wood);continue}
       mount(1.831,u,width-.212,.941,170,trim)
       for(let q of S){
         face(s*(A-.093),1.827,u+q*(width-.21)*.332,.021,.948,brass,25,1.281,a)
         face(s*(A-.095),1.835+q*.378,u,width-.225,.017,brass,25,1.232,a)
       }
     }
     return
   }
   if(tea){
     const n=Math.max(2,Math.round(span/1.33)),w=span/n
     for(let j=0;j<n;j++){
       const u=z+span*((j+.5)/n-.5)
       if((j+(s<0?1:0))%3===1)mount(1.828,u,w-.197,.91,36+(j+(s===1?3:1))%5,trim)
       else{
         face(near,1.824,u,w-.092,1.031,0xe7cc9b,173,1.78,a)
         for(let k=-1;k<=1;k++){
           face(s*(A-.089),1.824,u+k*w*.311,.033,1.035,wood,0,.85,a)
           face(s*(A-.094),1.824+k*.314,u,w-.079,.029,wood,0,.98,a)
         }
       }
     }
     return
   }
   if(cantina||coast){
     const h=min(1.229,H-1.671)
     const n=span>4.4?2:1
     for(let j=0;j<n;j++){
        const at=z+span*((j+.5)/n-.5)
        if(n===1||j===(s>0?1:0))mount(1.872,at,span/n-.185,h-.175,coast?161:160,trim)
        else for(let i of [-1,0,1])mount(1.832,at+i*.789,.609,.834,36+(i+2+scheme+(s>0?4:0))%9,paint)
     }
     if(coast){
       for(let t of S)box(s*(A-.089),1.877+t*.587,z,.062,.046,span,0xf4dfb5)
     }
     return
   }
   if(bamboo){
     const top=min(2.74,H-.37),u=s*(A-.235)
     for(let j=0;j<2;j++){
        let Z=z+span*(j?.246:-.246)
        if(j===1&&s>0)mount(1.826,Z,span*.452,.93,161,trim)
        else if(j===1)for(let i of S)mount(1.826,Z+i*span*.109,min(.931,span*.157),.953,i===1?166:menu||11,trim)
        else for(let i of [-1,0,1])mount(1.826,Z+i*span*.14,min(.532,span*.111),.746,36+(j+scheme+i+(s>0?4:8))%9,trim)
     }
     // Bamboo frieze, low-voltage fairy lights in scallops. Small emissive
     // strips use the opaque stream, so don't add a point light per bulb.
     const run=D-.81,count=Math.ceil(run/.283),Z=-D*.5
     box(u,top,Z,.394,.355,run,ivory,163,1.37)
     box(s*(A-.44),top-.183,Z,.041,.058,run,trim)
     box(s*(A-.447),top+.183,Z,.064,.044,run,trim)
     for(let j=0;j<count;j++){
       const z=Z+run*((j+.5)/count-.5),x=s*(A-.472)
       const b=top-.166-.176*abs(sin(j*pi/5))
       face(x,b,z,.023,.067,0xffdda3,0,4.8,a)
       face(x-s*.003,b,z,.028,.059,cream,0,4.1)
       face(x+s*.014,b+.5*(top-.157-b),z,.011,top-.155-b,black,0,.97,a)
     }
     return
   }
   if((bistro||tiled||type==='noodle'||bar)&&variant%3===0){
     for(let j=0;j<2;j++){
       const Z=z+span*(j?.25:-.25)
       mount(1.817,Z,min(1.379,w*.423),.887,type==='noodle'?166:36+(scheme+j*3)%9,trim)
     }
     return
   }
   const n=span<3.09?2:variant%2?3:4
   for(let j=0;j<n;j++){
     const Z=z+span*((j+.5)/n-.5)
     const slot=36+(seed+(s>0?2:0)+j*3)%5
     const ww=min((bake?.422:variant%3?.55:.784),span/n-.192)
     mount(1.807,Z,ww,min(.891,ww*1.219),slot,paint)
   }
 }
 function showcase(x,y,z,s){
   const mode=(scheme+(s===side?2:0))%5
   if(goods){
     if(type==='flowers'){
       for(let i=-1;i<2;i++)plant(x+i*.44,y,z,.87+.33*decor())
     }else if(type==='wine'){
       for(let i=-3;i<=3;i++)bottle(x+i*.194,y,z+.21,.32+.107*decor(),mix([0x3a4527,0x4b2718,0x24382b]),(i+5)%12,true)
     }else if(type==='jewelry'){
       for(let j=-1;j<=1;j++){
         const X=x+j*.423,Z=z+.061,h=j===0?.232:.104
         box(X,y+h/2,Z,.392,h,.332,0x2f2521)
         pot(X,y+h+.001,Z,.073,.134,ivory,9,.144)
         pot(X,y+h+.132,Z,.146,.018,brass,9,.148,1.65)
         pot(X,y+h+.15,Z,.142,.094,ivory,9,.122)
         box(X,y+h+.121,Z+.154,.028,.051,.017,0xd4c594)
       }
     }else if(type==='books'){
       for(let j=-2;j<=2;j++){
         const xx=x+j*.293
         for(let i=0;i<3;i++)box(xx,y+.017+.033*i,z,.261,.032,.316,mix([trim,ivory,wood]))
         box(xx,y+.294,z,.245,.391,.038,0x755339)
         face(xx,y+.294,z+.022,.239,.375,W,36+floor(decor()*9),1.24)
       }
     }else{
       // Stepped pyramids. The second tier is deliberately lower when
       // the window also has a hanging sign so the shop remains visible.
       const pharmacy=type==='pharmacy',w=pharmacy?.121:.184
       let stock=pharmacy?12+(look%4):(look%12)
       for(let j=0;j<2;j++)for(let m=-3+j;m<=3-j;m++){
         if(j&&(abs(m)>1&&mode!==2))continue
         const width=w+.009
         const col=mix([accent,ivory,wood,paint])
         carton(x+m*width,y+.217*j,z+.21,w,.216,.165,col,stock)
         if(!j&&m===0)stock=(stock+1)%(pharmacy?4:12)+(pharmacy?12:0)
       }
     }
     return
   }
   if(service){
     if(type==='bank'){plant(x,y,z,1.1);return}
     box(x,y+.041,z,.963,.082,.385,trim,63)
     for(let i=-2;i<=2;i++)carton(x+i*.147,y+.084,z+.077,.093,.23,.086,ivory,12+(i+2+scheme)%4)
     for(let j of S)pot(x+j*.562,y,z,.046,.22,mix([brass,W,seat]),6,.035)
     return
   }
   if((tea||bistro||cantina)&&s===side){
     // A curbside two-top, softly lit behind the front glazing. The
     // dinner service stays on the case rather than filling the aisle.
     shadeLamp(x+s*.467,y,z-.037,tea?0xffead6:0xfdd09a)
     diningPlace(x-s*.193,y+.001,z,tea?57:56)
     pool(x-s*.193,z,.474,.462,y-.002)
     if(!tea){
       pot(x-s*.563,y,z+.087,.04,.117,0x83a598,6,.032)
       face(x-s*.57,y+.226,z+.091,.212,.297,W,29,1.625)
     }
     return
   }
   if(pub||mode===3&&bistro){
     box(x,y+.019,z,1.28,.038,.473,trim)
     for(let j=-2;j<=2;j++)bottle(x+j*.206,y+.04,z+.031,.279+decor()*.112,mix([0x334122,0x513422,0x1d322c]),(j+look+11)%11,true)
     return
   }
   if(type==='coffee'&&s===side){
     // Carafes, pour-over cones and a raised retail shelf of beans.
     const bx=x+s*.295
     box(bx,y+.06,z-.06,.738,.12,.411,wood,1,1.22,31)
     for(let j=-1;j<2;j++)carton(bx+j*.213,y+.122,z+.014,.187,.267,.141,ivory,8+scheme%3)
     for(let n of [-.217,-.51]){
       const X=x+s*n
       pot(X,y,z,.106,.022,trim,7)
       pot(X,y+.024,z,.101,.118,0x613720,8,.065)
       pot(X,y+.143,z,.077,.015,wood,7,.09)
       pot(X,y+.16,z,.046,.134,ivory,8,.114)
       pot(X,y+.295,z,.089,.003,0x553422,7)
     }
     return
   }
   if(mode===4&&quick||bake||slice){
     // Box-framed bakery case with glass, brass feet and real depth.
     const w=1.241
     box(x,y+.025,z,w,.05,.426,trim)
     for(let m of S)box(x+m*(w/2-.014),y+.245,z+.188,.026,.426,.028,brass)
     box(x,y+.46,z,w,.039,.422,trim)
     if(slice){
       for(let j of [-1,0,1]){
         const X=x+j*.394
         pot(X,y+.054,z,.18,.044,0xb88a55,9)
         flat(X,y+.1,z,.356,.356,W,j?52:46,1.32)
       }
     }else face(x,y+.248,z-.119,w-.047,.387,W,bake?45:49,1.289)
     face(x,y+.245,z+.205,w-.046,.388,W,0,1,0,win.quad)
     for(let m of S)face(x+m*.347,y+.117,z+.079,.137,.082,ivory,0,1.171)
     box(x,y+.427,z+.062,w-.076,.02,.037,cream,0,2.96)
     return
   }
   if(mode===1)plant(x+s*.486,y,z,.871)
   else{
     const xx=x+s*.512
     box(xx,y+.249,z,.299,.438,.039,trim,0,1,31)
     face(xx,y+.249,z+.024,.261,.393,W,menu||12,1.234)
     box(xx,y+.013,z,.354,.032,.156,brass,25,.918,31)
   }
   if(type==='coffee'||type==='deli'||mode===1){
     cup(x-s*.213,y,z+.014)
     box(x-s*.477,y+.034,z,.23,.064,.307,wood,1)
   }else{
     diningPlace(x-s*.266,y+.002,z,type==='noodle'?57:56)
     pot(x+.069,y,z,.037,.176,mix([brass,accent,seat]),7,.049)
   }
 }
 function register(x,y,z,a){
   box(x,y+.017,z,.23,.034,.141,black)
   box(x,y+.104,z,.056,.174,.058,black)
   box(x,y+.231,z,.328,.213,.053,black)
   face(x,y+.23,z+a*.031,.29,.17,0xf2fff3,114,1.53)
   face(x,y+.23,z+a*.036,.164,.123,0xdadbd2,116,1.358)
 }
 function boothScreen(x,z,s){
   // Low partitions live over the bench between seated guests, off the
   // approach and outside the space left for the aisle chair.
   const X=x-s*.077,frame=pub?wood:trim
   box(X,.891,z,.48,.748,.059,frame,1,.98,15)
   for(let j of S){
     const Z=z+j*.031
     face(X,.878,Z,.426,.628,seat,tuft?168:63,1.176)
     box(X+j*.219,1.501,z,.027,.48,.035,brass,25,1.173,15)
   }
   box(X,1.26,z,.507,.042,.094,frame,1,1.171,31)
   box(X,1.736,z,.47,.038,.057,frame,1,1.153,31)
   if(tea||cane)face(X,1.502,z,.409,.438,tea?0xd8c093:ivory,tea?173:172,1.249)
   else {
     face(X,1.501,z,.416,.437,W,0,1,0,win.quad)
     for(let j of S)box(X+j*.122,1.493,z,.014,.445,.02,brass,25,1,5)
   }
 }
 function backbar(){
   // An open upper shelf, drop ceiling, or stove pass. These all sit
   // entirely over the service desk, keeping unmodified staff clearances.
   const z=-front-.278,top=min(H-.192,2.826)
   if(pub||italian||bistro&&scheme%2===1){
     const y=min(2.377,top-.202)
     box(0,y,z,2*A-.117,.111,.554,wood,1,1.16,47)
     face(0,y-.014,z+.282,2*A-.128,.023,brass,25,1.278)
     flat(0,y-.062,z+.136,2*A-.317,.051,cream,0,3.162)
     for(let s of S){
       const x=s*(A-.137),t=H-y
       box(x,(y+1.054)*.5,z,.176,y-1.054,.322,trim,1,1,15)
       for(let u of [1.101,y-.128])box(x,u,z,.219,.076,.386,wood,1)
       box(x*.638,y+t*.5,z,.032,t,.033,brass,0,1,15)
       if(trailing){
          face(s*(A-.432),y-.126,z+.311,.848,.694,W,174,1.145)
          face(s*(A-.822),y+.047,z+.318,.49,.417,W,174,.862)
       }else for(let m=-2;m<=2;m++){
          const u=s*(A*.578+.154*m)
          face(u,y-.099,z+.044,.099,.015,ivory,25)
          face(u,y-.142,z+.044,.011,.084,0xb7b9ae,25)
          F([u-.049,y-.251,z+.042],[u+.049,y-.251,z+.042],[u+.024,y-.177,z+.042],[u-.024,y-.177,z+.042],0xe9e2d7,25,1.32)
       }
     }
   }else if(tea){
     const n=Math.ceil((2*A-1)*1.15),w=(2*A-1)/n
     box(0,top,z,2*A-.034,.077,.122,wood,1)
     for(let j=0;j<n;j++){
       const X=w*(j+.5-n/2),h=.532-.037*abs(j%3-1)
       face(X,top-h/2,z+.074,w-.014,h,j===n-1?linen:seat,173,1.444)
       face(X,top-h*.52,z+.081,.146,.142,j===n-1?seat:ivory,164,1.438)
     }
   }else if(fast||dining&&pass&&variant%3!==0){
     const w=min(.953,.302*A),y=min(top-.222,2.593)
     for(let j=-2;j<=2;j++){
       const X=j*(w+.021)
       box(X,y,z,w,.553,.076,black,0,1,47)
       face(X,y,z+.044,w-.046,.493,W,[14,49,12,166,15][j+2],1.912)
     }
     for(let s of S)box(s*w*1.76,(H+y)*.5,z,.032,H-y,.017,black,0,1,15)
   }else if(trailing){
     for(let s of S){
       const x=s*(A-.572)
       box(x,top,z,.973,.211,.319,wood,1,1)
       for(let j of S){
         face(x+j*.241,top-.16+j*.095,z+.183+j*.01,.521,.571-j*.095,W,174,j===1?.932:1.216)
         box(x+j*.424,(H+top)*.5,z,.02,H-top,.021,black,0,1,15)
       }
     }
   }
 }
 function pendant(x,z,style){
   const h=min(H-.31,2.39+R()*.249)
   box(x,(H+h)/2,z,.017,H-h,.017,black)
   if(tea){
     pot(x,h-.14,z,.116,.246,0xf6d49f,8,.119,2.151)
     for(let q of S)pot(x,h-.027+.125*q,z,.117,.019,trim,8,.12,1,q===-1)
   }else if(bamboo||type==='noodle'&&!coast&&scheme!==1&&scheme!==5){
     pot(x,h-.192,z,.114,.141,0xf24f19,8,.21,2.55,false)
     pot(x,h-.051,z,.21,.186,0xfd6021,8,.134,2.63)
     pot(x,h-.227,z,.121,.047,black)
     pot(x,h+.121,z,.142,.057,black)
   }else if(coast){
     pot(x,h-.071,z,.242,.036,0x384329,10,.25)
     pot(x,h-.064,z,.201,.175,ivory,9,.031,2.15)
     flat(x,h-.075,z,.239,.233,cream,0,4.26)
   }else if(!bespoke&&(scheme===1||scheme===4||bistro)){
     pot(x,h+.042,z,.048,.113,brass,6)
     pot(x,h-.081,z,.167,.161,0xffedd1,9,.058,3.09)
     pot(x,h-.182,z,.071,.106,0xffdfb9,9,.169,2.97,false)
     pot(x,h-.191,z,.08,.027,brass,7)
   }else if(!bespoke&&scheme%3===0){
     pot(x,h-.132,z,.193,.257,linen,10,.158,1.95)
     pot(x,h-.141,z,.197,.029,trim,10)
   }else{
     pot(x,h-.064,z,.164,.146,style,8,.093)
     flat(x,h-.066,z,.205,.205,cream,0,4.6)
   }
 }
 const curb=pick([0x382f26,0x322720,0x263638,0x33282b])
 const interiorLight=coast?1.34:bamboo?1.18:cantina?.88:croissant?1.23:pub?.57:fine?.68:service||fast?1.14:.86
 if(!near){
   const door=.71,frame=.079,plinth=.332,lintel=min(h-.063,2.229)
   // Steel and brass reveals at the live portal. Open glass door tucked
   // parallel to the jamb keeps the full central pedestrian route clear.
   for(let s of S){
     let width=A-door-frame,m=s*(A-width/2)
     box(s*(door+frame*.5),h*.5,.036,frame,h,.202,paint,0,1,15)
     box(s*(A-.032),h*.5,.046,.071,h,.177,paint,0,1,15)
     box(m,plinth*.5,.049,width+.008,plinth,.156,paint,0,1,19)
     box(m,plinth,.071,width+.009,.049,.188,curb,0,1,51)
     if(!croissant||s<0)box(m,lintel,.057,width+.009,.062,.109,paint,0,1,51)
     face(m,(plinth+h)*.5,.037,width,h-plinth,W,0,1,0,win.quad)
     if(!croissant||s<0)for(let j=1,n=Math.max(1,Math.round(width/1.67));j<n;j++)box(m+width*(j/n-.5),(plinth+lintel)*.5,.047,.042,lintel-plinth,.096,paint)
   }
   box(0,lintel,.058,1.445,.079,.177,curb)
   if(h>lintel+.04)face(0,(lintel+h)*.5,.022,1.42,h-lintel,W,0,1,0,win.quad)
   if(H>h)box(0,(H+h)*.5,-.04,2*A,H-h,.121,paint,0,1,35)
   box(0,-.033,.028,1.467,.079,.266,0x807775)
   const leaf=side*.789
   box(leaf,lintel*.5,-.91,.067,lintel,.071,paint)
   for(let y of [.102,1.034,lintel-.053])box(leaf,y,-.437,.066,y<.5?.181:.065,.937,paint)
   face(leaf,lintel*.5,-.441,.918,lintel,W,0,1,pi/2,win.quad)
 }
 // A district may provide a complete interior in door-local metres.
 // Keep shared glazing and the open door above. Build the shell and
 // all furniture on the street pass, small, removable props on near.
 // Supply matching p.walls and p.staff at registration. No p.manual.
 if(p.fitOut){
   p.fitOut(k,p,near,{box,face,flat,quad:F,pane:win.quad,pot,text,pool,cup,bottle,register,plant,carton})
   k.group(p.x,p.y,p.z,p.ry,()=>{opaque.finish();win.finish();shade.finish()})
   return
 }
 if(!near){
   // The sleeve closes the cutout from the inside. All baking is in
   // room-local space, so light gradients follow the threshold on slopes.
   const checker=type==='pizza'||type==='deli'||type==='barber'
   const floorTex=cantina?2:pub||tea?1:coast||bamboo||tiled||fast?3:!bespoke&&((bistro||bake)&&scheme%3===0||service&&scheme===4)?59:checker?2:goods||service||croissant?3:1
   const fcol=coast?0xb7bbb6:bamboo?0xc8ad92:cantina?0xe8bd99:croissant?0xf9f3df:checker?0xe8ded0:pub?0xad7452:fast?0xdbd7cc:goods||service?0xcdbba7:pick([0xbb8864,0xae906e,0xb38658])
   const nx=3,nz=4
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const lum=(s,t)=>interiorLight*(s===0||s===nx?.384:.921)*(t===0?1.47:t===nz?.28:.84)
      flat(-A+(i+.5)*2*A/nx,0,-(j+.5)*D/nz,2*A/nx,D/nz,fcol,floorTex,[lum(i,j),lum(i+1,j),lum(i+1,j+1),lum(i,j+1)])
   }
   if((pub||fine&&!italian&&scheme%2===0||bake&&!bespoke&&variant===2)&&front>4.91&&floorTex===1){
     const w=min(A*2-3.987,2.279),length=front-1.722
     flat(0,.006,-1.21-length/2,w,length,scheme%3===1?0xf7ccac:W,169,1.33)
   }else if((bistro||tiled||fast||tea)&&!bespoke){
     const edge=min(A-1.855,1.532),b=front-.485
     for(let s of S){
       flat(s*edge,.005,-b*.5,.129,b,tea?wood:trim,0,.937)
       flat(s*(edge-.085),.005,-b*.5,.023,b,brass,0,.88)
     }
     flat(0,.005,-b-.064,2*edge+.129,.127,tea?wood:trim)
   }
   if(tin){
     for(let j=0;j<3;j++)for(let i of S)flat(i*A/2,H,-(j+.5)*D/3,A,D/3,bar?0x9e7553:cantina?0xcda883:ivory,164,[.83,.85,.73,.72])
   }else flat(0,H,-D*.5,2*A,D,coast?0xf0ffde:wall,6,[.76,.79,.47,.41])
   flat(0,.008,-.587,1.334,.881,W,54,.929)
   const brick=food&&!fine&&!noodles&&!fast&&seed%3!==1,sideTex=brick?4:noodles?7:6
   for(let s of S){
       const col=coast?0x94b62a:cantina?0x9c4834:tea?0x8a6043:bamboo?0xe7cba3:tiled?0xd6ebdc:brick?0xf1cfba:!bespoke&&(bistro&&scheme<4||pub)?trim:noodles?0xbe8048:fine?0x87765d:wall
      const n=brick?max(3,Math.round(D/1.824)):3,rows=brick?max(2,Math.round(H/1.396)):1
      for(let j=0;j<n;j++)for(let l=0;l<rows;l++){
        const value=.295+.637*l/rows,b=value+.637/rows
        face(s*A,H*(l+.5)/rows,-(j+.5)*D/n,D/n,H/rows,croissant?W:bake&&s===-side?0xf0e0cb:col,
             coast?6:bamboo||cantina?7:tiled?5:bake&&s===-side?5:croissant?55:sideTex,[value,value,b,b],-s*pi*.5)
      }
      box(s*(A-.021),.097,-D/2,.062,.194,D-.005,wood,0,1,17+(s<0?4:8))
      box(s*(A-.053),H-.091,-D/2,.101,.183,D-.006,paint,0,1,33+(s<0?4:8))
   }
   const back=coast?0xb6d951:bamboo?0xeaad60:cantina?0x7e3728:croissant?W:bar?0x754937:fine?0xb49976:bake?0x899489:wall
   const tileBack=slice||croissant||quick&&!bake
   const cols=tileBack?Math.ceil(A/.936):2,rows=tileBack?Math.round(H/1.333):1
   for(let n=0;n<cols;n++)for(let j=0;j<rows;j++){
     const v=.393+j*.44/rows,b=v+.44/rows
     face(((n+.5)*2/cols-1)*A,(j+.5)*H/rows,-D,2*A/cols,H/rows,back,slice?4:croissant?5:bake?7:quick?5:6,[v,v,b,b])
   }
   box(0,.481,-front-.381,2*A-.031,.962,.762,coast?0x77853a:cantina?trim:bamboo?W:croissant?wood:bake?paint:slice?W:bistro?trim:wood,bamboo?163:croissant?7:slice?5:bake?6:7,croissant?1.33:.727,29)
   box(0,.996,-front-.34,2*A-.013,.094,.731,coast||bistro||tiled?W:cantina?0xac583b:warm?0xc99765:slice?0xf3ece0:ivory,coast||bistro||tiled?165:1,1.18,31)
   box(0,.097,-front+.019,2*A-.018,.193,.042,curb,0,.93,29)
   box(0,.913,-front+.013,2*A-.031,.023,.039,cream,0,2.1,29)
   for(let s of S){
     const cabinet=pass?s===side?167:fast?49:18:cantina||pub?17:slice?s===side?47:25:bake?s===1?21:53:warm?s<0?27:17:merch
     face(s*A*.736,1.369,-D+.057,A*.475,min(H-.35,2.117),W,cabinet,1.36)
     box(s*A*.736,2.451,-D+.089,A*.482,.043,.157,cream,0,3.72)
   }
   if(pass){
     box(0,1.827,-D+.049,A*.965,1.437,.081,0x333335,25,.761)
     face(0,1.824,-D+.101,A*.926,1.373,W,162,1.617)
     box(0,1.188,-D+.224,A*1.008,.068,.435,0xa6a79f,25)
     box(0,2.369,-D+.193,A*.976,.123,.33,0xb5b9b7,25)
     face(0,2.314,-D+.371,A*.932,.042,cream,0,3.83)
   }else if(cantina||pub){
     face(0,1.835,-D+.054,A*.958,1.436,W,17,1.361)
     for(let y of [1.153,1.509,1.881,2.239])box(0,y,-D+.134,A*.971,.047,.246,trim,7)
   }else if(warm||fine){
     box(0,1.873,-D+.046,A*.979,1.278,.071,black,0,.684)
     for(let s of S){
       face(s*A*.224,1.852,-D+.088,A*.437,1.116,W,fine?37+s:warm&&bar?18:27,1.148)
       box(s*A*.435,1.873,-D+.117,.076,1.209,.128,wood)
     }
     box(0,1.271,-D+.16,A*.995,.057,.318,wood)
     box(0,2.395,-D+.17,A*.822,.038,.127,cream,0,2.129)
   }else if(menu){
     const w=min(1.243,A*.603)
     const second={8:9,9:8,10:26,11:27,12:27,13:18,14:47,15:22,16:28}[menu]
     for(let s of S){
        box(s*w*.529,1.895,-D+.069,w+.027,1.148,.073,curb,0,1,29)
        face(s*w*.529,1.895,-D+.111,w,1.126,W,s<0?menu:second,1.31)
     }
   }else face(0,1.651,-D+.047,A*.93,1.613,W,fine?37:merch,1.081)
   const dy=min(H-.196,2.742)
   if(dy>2.512&&(la||coast||!bake&&!warm&&!slice&&!fine)){
      box(0,dy,-D+.12,A*.992,.331,.128,paint)
      text(la?'LA DIASPORA':p.name,0,dy,-D+.214,A*.937,.216,ivory)
   }else if(H>2.893){
      box(0,2.641,-D+.171,2*A-.213,.106,.343,wood)
      box(0,2.583,-D+.263,2*A-.289,.021,.043,cream,0,3.15)
   }
   for(let s of S){
      box(s*A*.657,H-.033,-D*.45,.081,.066,D*.716,black,0,1,47)
      for(let j=0;j<3;j++)flat(s*A*.657,H-.075,-D*(.177+j*.272),.175,.175,cream,0,5)
   }
   // Room-scale detailing stays in the street mesh so the rhythm of the
   // ceiling, counter and banquette reads before small merchandise streams.
   if(!bespoke&&H>2.84){
     if(bistro||noodles&&!coast&&!bamboo&&scheme%2===0||bar){
       for(let i=0;i<3;i++)box(0,H-.136,-(1.4+(front-1.98)*i*.5),A*2-.032,.134,.131,trim,1,1,47)
     }else if(goods||service){
       for(let s of S)box(s*A*.351,H-.067,-D*.49,.082,.056,D*.739,cream,0,2.83,47)
     }
   }
 }
 // Every collidable footprint appears on both render tiers. The detail
 // layer only supplies small objects that stay on or within these fixtures.
 for(const [what,x,z,w,d] of list){
   const s=x>0?1:-1,angle=-s*pi/2
   if(!near){
     if(what==='window'){
       if(goods){
         box(x,.352,z,w,.691,d,wood,7)
         box(x,.703,z,w+.019,.038,d+.016,ivory)
         face(x,1.127,z-.219,w*.898,.791,W,merch,1.349)
         box(x,1.526,z-.189,w*.921,.027,.14,trim)
         box(x,1.128,z-.171,w*.921,.023,.14,wood)
       }else{
         box(x,.813,z,w,.081,d,bistro?ivory:wood,bistro?6:1)
         for(let m of S)box(x+.62*m,.393,z,.069,.79,.219,black,0,1,15)
       }
     }else if(what==='high'){
       box(x,.612,z,w*.92,1.056,d-.015,wood,7,1,47)
       box(x,1.121,z,w,.067,d,ivory,1)
     }else if(what==='stool'){
       pot(x,.007,z,.192,.049,black,7,.169)
       pot(x,.031,z,.062,.671,black,5,.062,1,false)
       pot(x,.677,z,.212,.103,seat)
     }else if(what==='bench'){
       box(x,.193,z,w-.023,.386,d-.021,wood,7,1,15)
       box(x,.449,z,w,.132,d,seat,0,1.07,31)
       box(x+s*.187,.84,z,.157,.851,d-.033,seat,bespoke?0:tuft?168:63,.968,31)
       if(!bespoke&&variant%2)face(x-s*.333,.435,z,d-.038,.022,trim,0,.745,-s*pi/2)
     }else if(what==='set'){
       const tx=x+s*.184,cx=x-s*.389
       if(round)pot(tx,.732,z,.408,.059,fine?ivory:wood,12,.416)
       else box(tx,.759,z,.731,.062,.82,pub||tea?wood:ivory,italian?175:pub?1:cantina||bistro||coast?165:bamboo?0:1,1,31)
       box(tx,.369,z,.119,.731,.119,tea?wood:black,0,1,15)
       chair(cx,z,s)
     }else if(what==='rack'&&bake){
       // Lower glass patisserie counter. Three distinct trays with
       // contrast against the open tile wall and high espresso station.
       box(x,.379,z,w-.026,.744,d-.025,croissant?wood:paint,7,croissant?1.6:1,47)
       box(x,.741,z,w,.062,d,ivory)
       box(x+s*.264,1.098,z,.072,.722,d-.019,wood)
       box(x,1.469,z,w,.055,d,wood)
       for(let j=0,n=max(2,Math.round(d/1.63));j<n;j++){
         const Z=z-d/2+(j+.5)*d/n
         face(x-s*.121,1.108,Z,d/n-.064,.653,W,[45,21,49,53][j%4],1.322,angle)
         face(x-s*.306,1.118,Z,d/n,.663,W,0,1,angle,win.quad)
         box(x-s*.289,1.111,Z+d/(2*n),.042,.724,.054,brass)
       }
       box(x-s*.291,1.429,z,.048,.031,d-.013,cream,0,3.044,47)
     }else if(what==='rack'){
       box(x+s*.048,1.118,z,w*.753,2.236,d,wood,1,.858,15)
       for(let j=0,n=Math.ceil(d/1.74);j<n;j++){
         const alt={coffee:21,bakery:53,deli:47,wine:17,market:22,shop:24}[type]
         face(x-s*.196,1.128,z-d/2+(j+.5)*d/n,d/n-.036,1.989,W,alt&&(j+(s>0?1:0))%2?alt:merch,1.347,angle)
       }
       box(x,2.252,z,w,.041,d+.016,cream,0,3.291)
     }else if(what==='service'){
       box(x+s*.63,.427,z,.493,.854,d-.027,wood,1,1,15)
       box(x+s*.641,.865,z,.504,.043,d,ivory)
       face(x+s*.845,1.68,z,d*.86,1.343,W,type==='bank'?37:28,1.045,angle)
       box(x-s*.281,.469,z,.582,.143,.643,seat)
       box(x-s*.538,.732,z,.119,.586,.633,seat)
       box(x-s*.291,.218,z,.127,.441,.127,black)
     }else{
       box(x,.526,z,w,1.041,d,curb,7)
       box(x,1.063,z,w+.03,.052,d+.03,ivory)
       const n=max(1,Math.round(d/1.125))
       for(let j of S)for(let r=0;r<n;r++){
          const alt=type==='market'?22:type==='wine'?17:merch
          face(x+j*w*.509,.566,z+(r+.5-n*.5)*(d-.09)/n,(d-.09)/n,.798,W,(r+scheme)%2?alt:merch,1.137+.063*(r%2),j*pi*.5)
       }
       face(x,.578,z+d/2+.023,w*.87,.809,W,merch,1.214)
     }
   }else{
     pool(x,z,w*1.401,d*1.22)
     if(what==='window'){
       if(!bespoke){
         showcase(x,goods?.726:.857,z,s)
         windowDetail(x,goods?.726:.857,z,s)
         if(food&&bistro&&!pub){
           face(x,.626,z+.382,w-.021,.418,linen,62,1.015)
           for(let b of S)face(x+b*(w*.5-.01),.626,z,d,.418,linen,62,.911,b*pi*.5)
         }
         if((bistro&&!pub||service)&&scheme%2===0&&s!==side){
           box(x,1.039,-.076,1.692,.019,.022,brass)
           face(x,.733,-.079,1.638,.588,linen,62,1.027)
         }
       }else{
         plant(x+s*.366,.858,z,1.239)
         if(s!==side){box(x-s*.354,1.108,z-.127,.345,.505,.041,curb);face(x-s*.354,1.102,z-.101,.312,.469,W,slice?10:9,1.223)}
         if(food){
           pot(x-s*.281,.859,z,.092,.172,cream)
           pot(x-s*.281,1.03,z,.107,.015,umber)
           for(let j=0;j<3;j++)box(x-s*.559,.869+j*.017,z,.209,.016,.249,j%2?wood:ivory)
         }
       }
       if(s===side){
         const width=A-.789,pos=s*(.789+width*.5/max(1,Math.round(width/1.67)))
         box(pos,1.76,-.006,.474,.249,.026,black)
         const sign=bespoke||scheme===2?30:144+look%4
         face(pos,1.76,.014,.461,.233,W,sign,sign===30?2.263:1.521)
         for(let a of S)box(pos+a*.177,1.991,-.016,.008,.232,.009,black)
       }
       pendant(x,-.606,brass)
     }else if(what==='high'){
       box(x-s*.329,.976,z,.079,.031,d,cream,0,2.29)
       for(let t of S){
          const zz=z+d*.237*t
          pot(x,1.163,zz,.109,.042,ivory,8,.172)
          pot(x,1.207,zz,.119,.027,slice?0xcf6d21:0x965141,7,.119,1,false)
          if(!bespoke||slice)flat(x,1.237,zz,.238,.238,W,slice?t===1?52:46:type==='noodle'?57:56,1.32)
          pot(x,1.176,zz+.231,.071,.155,paint,6,.063)
          pendant(x-s*.17,zz,brass)
       }
     }else if(what==='stool'){
       pot(x,.224,z,.154,.024,brass,7,.152)
     }else if(what==='bench'){
       const n=Math.round(d/(tuft?.974:tea?.695:.554))
       for(let j=0;j<n;j++){
         const v=z-d*.5+(j+.5)*d/n
         const a=x+s*.098,b=x+s*.028,g=(d/n-.012)*.5
         F([b,.516,v-g],[b,.516,v+g],[a,1.231,v+g],[a,1.231,v-g],seat,tuft?168:tea?173:bespoke?7:63,[.78,.78,1.51,1.51])
         F([b,.516,v+g],[b+.061*s,.516,v+g],[a+.016*s,1.231,v+g],[a,1.231,v+g],seat,0,.714)
         face(x-s*.329,.451,v,d/n-.013,.114,seat,0,[.724,.688,1.43,1.45],angle)
       }
       if(!bespoke){
         box(x+s*.093,1.263,z,.169,.039,d-.018,wood)
         box(x+s*.018,1.253,z,.021,.023,d-.049,brass)
         if(pub||tea||tuft&&scheme%2===1||cantina&&variant%2){
           const row=list.filter(([k,u])=>k==='set'&&u*s>0)
           for(let j=1;j<row.length;j++)boothScreen(x,(row[j-1][2]+row[j][2])/2,s)
         }
       }
     }else if(what==='set'){
       let t=x+s*.184
       settings(t,z,s)
       pendant(t,z,type==='noodle'?0xbb341b:paint)
     }else if(what==='rack'&&bake){
       for(let j of [-1,0,1]){
         const Z=z+j*d*.292
         if(!j){
           face(s*(A-.082),2.048,Z,1.147,.753,W,type==='coffee'?8:9,1.291,angle)
           plant(x,1.506,Z+.722,.869)
         }else{
           box(x+s*.128,1.908,Z,.293,.048,d*.232,wood)
           for(let n=-2;n<=2;n++){
             const pos=Z+n*min(.183,d*.038)
             box(x+s*.099,2.066,pos,.109,.271,.121,pick([0xdca66a,seat,wood]))
             face(x+s*.038,2.061,pos,.078,.124,ivory,136+(n+3)%4,1.327,angle)
           }
         }
       }
       for(let i=0;i<2;i++)box(x-s*.243,.987+i*.214,z,.088,.026,d,brass)
     }else if(what==='rack'){
       const n=Math.ceil(d/1.74)
       for(let j=0;j<5;j++){
         box(x-s*.25,.134+j*.496,z,.172,.055,d-.018,wood)
         if(j!==4)face(x-s*.34,.135+j*.496,z,d-.033,.022,ivory,0,1.28,angle)
       }
       for(let j=0;j<=n;j++)box(x-s*.253,1.124,z-d/2+d*j/n,.125,2.202,.043,curb)
       if(H>2.673&&goods){
         const name=({market:s<0?'GROCERY':'PRODUCE',wine:s<0?'WINE':'SPIRITS',pharmacy:'PHARMACY',books:'BOOKS'})[type]
         box(x,2.445,z,w*.948,.296,d-.057,trim,0,1,31)
         face(x-s*.3,2.541,z,d-.121,.018,brass,0,1.32,angle)
         if(name)text(name,x-s*.309,2.414,z,min(d-.127,1.623),.161,ivory,angle)
       }
       if(['deli','market','pharmacy','wine','books'].includes(type))for(let j=0;j<n;j++){
         const Z=z-d/2+d*(j+.5)/n
         for(let row of [1,2]){
           const part=(scheme+row+j)%3-1,center=Z+part*(d/n-.55)*.315
           const y=.163+row*.496,t=.224+.13*decor()
           const a=type==='pharmacy'?12+floor(decor()*4):floor(decor()*12)
           const c=type==='pharmacy'?ivory:mix([accent,trim,wood,seat,brass])
           for(let r of [-1,0,1]){
             const l=center+r*.144
             if(type==='wine'){
               pot(x-s*.259,y,l,.053,.248,c,5,.052)
               pot(x-s*.259,y+.245,l,.023,.094,c,5)
               face(x-s*.313,y+.121,l,.075,.105,ivory,0,1.3,angle)
             }else carton(x-s*.259,y,l,.135,t,.112,c,a,angle)
           }
           face(x-s*.345,y-.021,center,.115,.038,cream,117,1.1,angle)
         }
       }
     }else if(what==='service'){
       for(let j of S){
         box(x-s*.249,.635,z+j*.312,.396,.078,.073,brass)
         pot(x+s*.613,.896,z+j*.39,.066,.21,j<0?brass:ivory)
         box(x+s*.804,1.651,z+j*d*.432,.069,1.417,.037,trim)
         box(x+s*.808,1.651+j*.686,z,.069,.045,d*.861,brass)
         if(type!=='bank'){
           box(x+s*.759,1.654,z+j*d*.376,.035,1.079,.047,cream,0,3.1)
           carton(x+s*.542,.889,z+j*.142,.112,.17,.103,ivory,12+floor(decor()*4),angle)
           box(x-s*.446,.543,z+j*.311,.039,.18,.048,0x7f766c,25)
         }
       }
       if(type!=='bank'){
         box(x-s*.465,1.039,z,.107,.159,.28,seat)
         box(x-s*.493,.963,z,.038,.171,.054,0x837a6e,25)
         box(x+s*.369,.5,z,.043,.537,d-.097,trim,63)
         for(let j of S)box(x+s*.338,.501+j*.142,z,.028,.029,.239,brass)
       }
       box(x-s*.282,.036,z,.53,.061,.566,black)
       box(x+s*.778,2.312,z,.073,.047,d*.89,cream,0,3)
     }else{
       // Merchandising follows the shelf type. Split long islands into
       // individual display bays instead of stretching a single shelf tile.
       const n=min(9,floor(d/.317))
       for(let j=0;j<n;j++){
         const q=z-d/2+(j+.5)*d/n,v=(j+scheme)%4
         if(type==='flowers')plant(x,1.099,q,.535+decor()*.35)
         else if(type==='wine')bottle(x+.132*(j%2?1:-1),1.094,q,.314+.105*decor(),mix([0x35412a,0x522822,0x876537]),v)
         else if(type==='market'&&s===side){
            const l=d/n-.043
            box(x,1.157,q,.658,.114,l,wood,1,1,31)
            for(let b of S){
               flat(x+b*.147,1.219,q,.287,l-.028,W,122+(j+(b>0?1:0))%3,1.343)
               face(x+b*.337,1.157,q,l*.537,.082,ivory,118,1.119,b*pi*.5)
            }
         }else if(type==='books'){
            box(x,1.118,q,.463,.054,.282,wood,1)
            box(x,1.348,q,.061,.398,.243,accent)
            for(let b of S)face(x+b*.036,1.348,q,.234,.394,W,36+(j*3+(b>0?1:0)+scheme)%9,1.162,b*pi*.5)
         }else for(let b of S){
            const hue=mix([accent,paint,wood,ivory]),slot=type==='pharmacy'?12+v:j%8
            carton(x+b*.183,1.095,q,.145+.008*v,.185+v*.042,.184,hue,slot,b*pi*.5)
         }
       }
       for(let b of S){
          face(x+b*.398,.966,z,d-.03,.049,trim,0,1.144,b*pi*.5)
          face(x+b*.396,.181,z,d-.03,.035,brass,0,1.153,b*pi*.5)
       }
     }
   }
 }
 if(near){
   // Contact shadows, aisle specials and concentrated light on the service bar.
   pool(0,-front,2*A+1.285,.89)
   if(!bespoke&&food){
     // Low dado rails, plated mirrors and individual pools of brass
     // wall light between the framed prints. Held inside each booth.
     for(const [piece,x,z,w,d] of list){
       if(piece!=='high'&&piece!=='bench')continue
       const s=x<0?-1:1,a=-s*pi/2
       if(H>2.526&&!mural&&!bamboo){
         box(s*(A-.04),2.397,z,.064,.054,d,trim)
         face(s*(A-.074),2.38,z,d-.046,.013,brass,0,1.36,a)
       }
       if(d>2.91&&piece==='bench'&&!mural&&!bamboo&&(variant%2===0||front<4.4||pub)){
         const middle=-(1.109+(front-1.382)*.5)
         box(s*(A-.061),1.827,middle,.088,.267,.143,trim)
         box(s*(A-.169),1.825,middle,.161,.037,.039,brass)
         pot(s*(A-.244),1.78,middle,.112,.218,linen,7,.086,3.81)
         pot(s*(A-.244),1.759,middle,.121,.027,brass,7)
       }
       if(piece==='high'){
         const at=s*(A-.689)
         box(at,.267,z,.042,.037,d-.056,brass)
         for(let t of S){
           const zz=z+t*d*.318
           box(s*(A-.435),1.239,zz,.077,.142,.18,trim)
           face(s*(A-.478),1.241,zz,.152,.119,ivory,0,1.12,a)
           for(let j of S)pot(s*(A-.214),1.161,zz+j*.084,.04,.129,j===1?0xbf4e27:0x43301c,6,.032)
         }
       }
     }
   }
   const menuCase=quick||type==='jewelry'
   if(food&&!bespoke&&!place)backbar()
   const f=-front-.294
   register(-side*.583,1.048,f,1)
   if(bake||fine){
     box(0,.451,-front+.028,2*A-.236,.494,.048,croissant?W:paint,6)
     for(let m of S)box(0,.452+m*.219,-front+.059,2*A-.351,.014,.019,brass)
     text(p.name||p.label,0,.462,-front+.068,min(A*1.255,4.021),.248,croissant?umber:ivory)
   }else if(slice){
     for(let m of S)box(0,.43+m*.231,-front+.018,2*A-.11,.063,.037,m>0?0xb33021:0x396346)
     text('BY THE SLICE',0,.438,-front+.042,2.143,.193,black)
   }else if(!warm){
     box(0,.397,-front+.028,2*A-.236,.492,.048,paint,6)
     if(H<2.709)text(p.name||p.label,0,.415,-front+.058,min(A*1.346,4.021),.216,ivory)
     else for(let t of [-1,0,1])box(t*A*.63,.411,-front+.057,A*.564,.341,.041,wood,7)
   }else if(!bespoke){
     const w=min(A*1.35,4.66)
     box(0,.529,-front+.037,w,.487,.056,trim)
     for(let s of S)face(0,.527+s*.209,-front+.069,w-.063,.015,brass,0,1.321)
     if(la||coast){
       for(let i of [-1,0,1])face(i*w*.309,.532,-front+.075,w*.299,.365,la?0x9e422c:0xc6b780,la?164:163,.959)
     }else text(son?'THAI SON':p.name||p.label,0,.535,-front+.076,w-.216,.259,linen)
   }
   for(let s of S){
     const x=s*(A-.624)
     if(bespoke||s===side||!food)plant(x,1.049,f,.947)
     else{
       box(x,1.072,f,.584,.04,.429,trim)
       for(let j of [-1,0,1]){
         if(j===0)pot(x,1.098,f,.056,.21,0x725037,7)
         else for(let q=0;q<3;q++)pot(x+j*.163,1.094+q*.039,f,.057,.038,ivory,6,.074)
       }
     }
     pendant(x*.675,-front+.367,paint)
     for(let q=0;q<2;q++){
       const x1=s*A*.736
       box(x1,.863+q*.571,-D+.138,A*.498,.053,.239,wood)
       for(let n=-2;n<=2;n++){
         const t=x1+.31*n
         if(type==='wine'||bar||type==='dining'||pass&&s!==side){
           bottle(t,.898+q*.571,-D+.19,.329+decor()*.062,mix([0x33331a,0x4f261c,0x703326]),(n+q+7)%12)
         }else if((bamboo||coast)&&s===side){
            face(t,1.092+q*.571,-D+.245,.263,.385,W,167,1.287)
         }else if(!bespoke&&goods)carton(t,.897+q*.571,-D+.166,.201,.253,.123,mix([ivory,wood,paint]),type==='pharmacy'?12+(q+n+4)%4:(q+n+8)%12)
         else{
            const y=.89+q*.571,a=(q+n+10)%4
            const hue=pick([ivory,wood,paint]),width=.162+(a%2)*.044
            const style=bake?136+a:slice||food?128+a:140+a
            box(t,y+.124,-D+.166,width,.233,.133,hue,0,.982,29)
            face(t,y+.12,-D+.239,width*.843,.176,W,style,1.164)
          }
       }
     }
   }
   if(pass){
      for(let t of S){
        const x=t*A*.328
        for(let j=0;j<3;j++)pot(x,1.224+j*.046,-D+.264,.124,.045,ivory,7,.164)
        box(x,2.282,-D+.283,.319,.024,.016,black)
        for(let j=0;j<3;j++)face(x+.088*(j-1),2.225,-D+.306,.074,.101+.049*j,ivory,116,.76)
      }
   }else if(cantina||pub){
     for(let x of [-.336,-.145,.046]){
       pot(x,1.052,f,.049,.345,brass,5,.032)
       box(x,1.359,f+.032,.051,.056,.174,brass)
       pot(x,1.362,f-.013,.022,.174,0x4a271d,5,.043)
     }
   }
   // Supply and return grilles, trim and partial soffits. Keep these flat
   // and above the track heads so the overhead remains clear on short rooms.
     for(let j=0;j<2;j++){
      let z=-D*(j?.778:.331),x=side*(j?-.497:.379)
      flat(x,H-.011,z,j?.79:.586,.467,wall,j?112:113,.84)
   }
   if(H>3.116){
      let cap=min(H-.17,3.336)
      const tall=H>3.747
      if(tall){
         face(0,(cap+H)*.5,-D+.321,2*A-.026,H-cap,bar?wood:trim,bar?7:6,.82)
         flat(0,cap,-D+.162,2*A-.026,.323,wood)
         face(0,cap+.04,-D+.334,2*A-.027,.074,accent,0,1.72)
         if(pub||goods||type==='noodle'){
            const txt=pub?'PUBLIC HOUSE':type==='noodle'?'KITCHEN':type==='market'?'FRESH DAILY':type==='books'?'NEW ARRIVALS':''
            text(txt,0,.5*(cap+H),-D+.349,min(A*1.413,4.319),min(.364,(H-cap)*.67),linen)
         }
      }
      if(!bake&&(bar||scheme===5||scheme===1)){
         for(let j=-3;j<=3;j++)flat(j*A*.182,H-.016,-D*.479,.016,D*.936,trim,0,.62)
      }
      if(H>3.43&&(!scheme||scheme%2||bespoke)){
         face(A*side*.667,2.992,-D+.146,.379,.379,W,115,1.612)
         face(-A*side*.667,2.942,-D+.138,.6,.263,0xc5c7c6,112,1.271)
      }
   }
   // Individual drawers and frames, no change in the counter footprint.
   for(let s of S){
      const x=s*A*.736
      for(let q of S)face(x+q*A*.241,1.466,-D+.086,.063,1.986,wood,7,1.12)
      face(x,2.509,-D+.164,A*.486,.101,trim,0,1.32)
      if(!slice&&!bake&&!fine&&!bar&&!warm){
         for(let j=0;j<4;j++)face(s*(.124*A+j*.246*A),.424,-front+.082,.013,.368,black,0,.772)
         face(s*.647*A,.821,-front+.068,.281,.028,brass,25,1.019)
      }
   }
   // Compression seals around the storefront glass. The lit curb-side
   // strip gives an oblique profile to the dark, otherwise flat fascia.
   for(let s of S){
      const half=s*(A+.789)*.5
      face(s*.806,h*.5,.094,.036,h,black,0,.646)
      face(half,.374,.123,A-.798,.023,black)
      face(half,.301,.171,A-.788,.029,accent,25,.936)
      face(s*(A-.084),h*.5,.139,.037,h,curb)
   }
   // Plated stock trays on existing display shelves. Pastries
   // on the simple trays read sideways as well.
   if(bake){
      const q=side*1.132,w=min(1.803,A-.876)
      for(let j=0;j<2;j++){
         let y=1.124+j*.215
         box(q,y-.009,f,w-.057,.018,.361,brass,25,1.02,17)
         for(let i=-2;i<=2;i++){
            let x=q+i*w*.178
            const t=120+(j+i+2)%2,base=f+(i%2?.056:.087)
            const r=t===120?.137:.104
            F([x-r,y+.003,base+.088],[x+r,y+.003,base+.088],[x+r,y+.091,base-.076],[x-r,y+.091,base-.076],W,t,1.472)
            F([x-r,y+.008,base+.082],[x+r,y+.008,base+.082],[x+r,y+.055,base+.027],[x-r,y+.055,base+.027],0xb36b38,t,1.372)
            face(x,y+.026,f+.21,.093,.049,W,118,1.197)
         }
      }
   }
   const showcase=side*1.132
   if(menuCase){
     const w=min(1.803,A-.876)
     box(showcase,1.076,f,w,.067,.598,black)
     box(showcase,1.618,f,w,.046,.555,black)
     for(let s of S)box(showcase+s*(w/2-.022),1.331,f+.259,.038,.563,.038,black)
     if(slice){
       for(let j of [0,1]){
         const y=1.111+j*.215
         if(j)box(showcase,y-.012,f,w-.037,.026,.482,0xb7ad99)
         for(let n=-1;n<=1;n++){
           const x=showcase+n*w*.32,r=.208
           pot(x,y,f,r+.014,.021,0x827e79,10)
           pot(x,y+.022,f,r,.033,0xce743b,10)
           flat(x,y+.058,f,2*r,2*r,W,[52,46,51][(n+1+j)%3],1.73)
           box(x,y+.043,f+.245,.104,.061,.014,ivory)
         }
       }
     }else if(bake)face(showcase,1.342,f-.196,w-.058,.506,oak,7,.681)
     else face(showcase,1.342,f+.157,w-.058,.506,W,type==='jewelry'?48:type==='deli'?49:45,1.593)
     face(showcase,1.337,f+.299,w-.039,.523,W,0,1,0,win.quad)
     box(showcase,1.551,f+.194,w-.08,.022,.061,cream,0,3.341)
   }
   if(type==='coffee'||type==='bakery'){
     const x=-side*1.5
     box(x,1.242,f-.046,.781,.412,.411,black)
     box(x,1.377,f+.037,.814,.246,.501,paint)
     box(x,1.077,f+.212,.762,.062,.214,0xb8b3a8,25)
     face(x,1.308,f+.298,.653,.058,0xb5b4ab,112,1.173)
     for(let i=-3;i<=3;i++)face(x+i*.087,1.406,f+.331,.042,.043,i?black:0xc12e14)
     box(x,1.408,f+.31,.718,.084,.033,0xccccbe,25,1,61)
     for(let i=-2;i<=2;i++)pot(x+i*.126,1.509,f,.061,.079,W,6,.047)
     for(let i of S){
        box(x+i*.171,1.219,f+.211,.096,.104,.129,0xd3b98a,25)
        face(x+i*.223,1.206,f+.286,.156,.026,black)
        face(x+i*.32,1.212,f+.287,.022,.118,0xbeb9ad,25)
     }
   }else if(menuCase){
     box(-side*1.336,1.274,f,.591,.447,.339,black)
     face(-side*1.336,1.274,f+.179,.576,.436,W,25)
     face(-side*1.336,1.271,f+.187,.452,.236,0x353237,112)
     for(let t of S)face(-side*1.336+t*.159,1.451,f+.189,.078,.05,t>0?0xc8441b:0x446944)
   }else if(!bespoke&&food){
     const x=side*1.27
     box(x,1.069,f,1.184,.039,.482,trim)
     if(type==='noodle'||pub){
       for(let j=-2;j<=2;j++)bottle(x+j*.219,1.09,f,.239+.134*decor(),mix([0x302a20,0x7b3825,0x414d29]),j+6)
     }else{
       box(x,1.331,f,.491,.47,.039,trim)
       face(x,1.331,f+.024,.469,.444,W,12,1.311)
       for(let s of S)pot(x+s*.433,1.093,f,.071,.199,mix([ivory,wood,accent]),7,.056)
     }
   }
   for(let s of S)for(let j=0;j<3;j++){
     const z=-D*(.177+j*.272)
      pot(s*A*.657,H-.215,z,.072,.151,black,6,.072,1,false)
     flat(s*A*.657,H-.215,z,.11,.11,cream,0,4)
   }
   if(food&&!bespoke){
     for(let s of S){
       if(list.some(([what,x])=>what==='rack'&&x*s>0))continue
       wallArt(s,-s*pi/2)
     }
   }else if(food||service){
     for(let s of S){
       for(let j=0;j<2;j++){
         const z=-(1.36+(front-1.71)*(.23+j*.523))
         if(service||list.some(([what,x])=>what==='rack'&&x*s>0))continue
         const a=-s*pi/2
         const art=36+(seed+(s>0?4:0)+j*2+19)%9
         const prints=bake?2:j&&s===1?3:1
         for(let k=0;k<prints;k++){
           const width=prints>1?.332:.513,Z=z+(k-(prints-1)*.5)*(width+.103)
           box(s*(A-.07),1.824,Z,.064,width*1.261,width,paint)
           face(s*(A-.109),1.824,Z,width-.038,width*1.261-.036,W,36+(art+k)%9,1.079,a)
         }
       }
     }
   }
   // Open leaf hardware is entirely inside the door jamb.
   box(side*.733,1.02,-.759,.047,.421,.063,brass)
   box(0,h-.082,-.121,.521,.207,.084,0x254333)
   face(0,h-.082,-.071,.522,.208,curb)
   if(p.num)text(String(p.num),0,h-.081,-.063,.412,.146,ivory)
   text('EXIT',0,h-.082,-.169,.455,.171,ivory,pi)
 }
 k.group(p.x,p.y,p.z,p.ry,()=>{opaque.finish();win.finish();shade.finish()})
}
draw.walls=walls
draw.staff=staff
draw.kind=kind
draw.prepare=prepare
window.CityShopRooms=draw
})()
