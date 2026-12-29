'use strict'
// East Houston at Ludlow. Lengths and depths in metres in a local frame
// facing south into the deli. Positive X points along Houston toward Essex.
// Facade references and turnover details from the original shop photos.
// https://shop.russanddaughters.com/
// https://www.nyctourism.com/articles/foods-only-nyc-does-right/
// https://www.flickr.com/photos/ajay_suresh/51623899326
// https://trenchermanstravels.com/2023/01/19/katz-delicatessen-new-york-3/
// The historic access on the Ludlow end supplements the game's through aisle.
// Cabinet inventory, lettering and menus are hand drawn approximations.
;(()=>{
const PI=Math.PI,H=PI/2,cream=0xd8caac,bone=0xece7d8,oak=0x8a502f,walnut=0x532d21,
  red=0xc42723,wine=0x80231f,iron=0x282729,slate=0x444546,teal=0x205d4e,
  gold=0xba9657,steel=0x8d9393,chrome=0xbfc3bf,stone=0x716962,rust=0x9a4e38
const origin={lon:-73.98735597329332,lat:40.72236956842388,north:21.104556349914283}
// BIN, height, floors, masonry, street faces with bay counts and shop divisions.
const street=[
 [1005544,12.5,4,0xa85345,[3,5,3,'175']],
 [1077625,13.12,4,0xc09770,[4,0,3,'177']],
 [1005546,21.35,6,0xcab693,[22,0,4,'179']],
 [1005547,23.45,6,0x9e5f44,[20,0,4,'181']],
 [1005548,20.84,6,0x994837,[10,11,4,'185'],[11,12,12,'orchard 185b 185c']],
 [1090375,48.16,11,0x473a33,[1,2,12,'equinox pharmacy 196'],[0,1,10,'196b 196c 196d']],
 [1087955,81.58,23,0x535762,[11,12,9,'211 209 207'],[8,11,11,'188a 188b 188']],
 [1005422,16.76,5,0x954732,[5,0,4,'217']],
 [1005400,26.46,7,0x7d7268,[0,1,3,'179l']]
]
const signs={
 175:['EAST HOUSTON','175  •  NEW YORK','b'],177:['HOUSTON FRESH PIZZA','177  E HOUSTON','c'],
 179:['179','','a'],181:['ANKARA','181  EAST HOUSTON','c'],185:['DR SMOOD','ORGANIC  CAFÉ','d'],
 orchard:['PASTA LAB','199 ORCHARD STREET','c'],'185b':['LES','STUDIO','a'],'185c':['185','ORCHARD','c'],
 equinox:['E Q U I N O X','ORCHARD STREET','a'],pharmacy:['CVS  pharmacy','','e'],
 196:['196  ORCHARD','','a'],'196b':['CVS','pharmacy','e'],'196c':['E Q U I N O X','','a'],'196d':['196','ORCHARD','d'],
 211:['211','EAST HOUSTON','a'],209:['MARKET','CORNER  GROCERY','b'],207:['207  E HOUSTON','','a'],
 '188a':['188','LUDLOW STREET','c'],'188b':['THE LUDLOW','','a'],188:['THE  LUDLOW','188  LUDLOW ST.','a'],
 217:['MERCURY LOUNGE','217 E HOUSTON','g'],'179l':['179 LUDLOW','','a'],
 est:['SINCE  1888','205  E. HOUSTON ST.','b'],katz:['KATZ’S','DELICATESSEN','b'],
 side:['KATZ’S  DELICATESSEN','KNOWN AS THE BEST SINCE 1888','c'],
 mail:['MAIL ORDER DEPT.','SEND A SALAMI','b'],collect:['TAKE A TICKET','SAVE IT FOR THE CASHIER','c'],salami:['SEND A SALAMI','TO YOUR BOY IN THE ARMY','b'],iconic:['WHERE HARRY MET SALLY','HOPE YOU HAVE WHAT SHE HAD!','c'],
 queue:['SELF SERVICE','ORDER AT THE COUNTER','c'],tables:['TABLE SERVICE','PLEASE WAIT TO BE SEATED','b'],
 order:['ORDER SANDWICHES HERE','','b'],grill:['FRANKFURTERS','HOT OFF THE GRILL','b'],
 register:['CASHIER','HAVE YOUR TICKET READY','c'],counter:['PASTRAMI','ON RYE','c'],rest:['REST ROOMS    →','','b'],
 famous:['KATZ’S FAMOUS DELICATESSEN','205  EAST HOUSTON • NEW YORK','c'],
 houston:['E HOUSTON ST','','g'],ludlow:['LUDLOW ST','','g'],
 russtkt:['BE A MENSCH','PLEASE TAKE A NUMBER','d'],caviar:['CAVIAR','','d'],lox:['HOME MADE PICKLED LOX','','d'],
 herring:['CHOPPED HERRING','','d'],fish:['SMOKED FISH','','d'],bagel:['BAGELS  &  BIALYS','','d'],
 pastrami:['PASTRAMI   •   CORNED BEEF','','b'],dairy:['CREAM CHEESE','','d'],
 caution:['NO PARKING','LOADING ONLY','e'],room:['THE LUDLOW ROOM','','c'],exit:['EXIT','','b']
}
const colors={a:['#272727','#eee7d4',iron],b:['#a8261d','#fff2d3',wine],c:['#f1dfa8','#841e13',cream],
 d:['#f2efdc','#192d2a',bone],e:['#fff8e9','#bb282a',red],g:['#205547','#f7efd6',teal]}
const rX=-82.53
// The same two atlases serve both interiors and the neighboring elevations.
// An interrupted LOD or neighbouring block can resume the same in-memory
// drawing. The generator owns its canvas state and deterministic RNG, never
// a geometry batch. Publish to the material cache only after the last draw.
const painting=new WeakMap()
function* paintCanvas(tex,w,h,draw){
 let job
 const texture=tex(w,h,(ctx)=>{job=draw(ctx,w,h)})
 yield* job
 return texture
}
function warm(k,continuation){
 let job=painting.get(k.shared)
 if(!job)painting.set(k.shared,job=sheets(k))
 function paintSlice(){
    const start=performance.now()
    try{
       do{
          if(job.next().done){
             painting.delete(k.shared)
             if(k.phases)k.phases(continuation)
             else continuation()
             return
          }
       }while(!k.phases||performance.now()-start<1.85)
    }catch(e){painting.delete(k.shared);throw e}
    k.phases(paintSlice)
 }
 paintSlice()
}
function* sheets(k){
 if(!k.shared.houstonEast)k.shared.houstonEast=yield* finishes(k)
}
function* finishes(k){
 const {T,tex}=k,r=k.rng(1941191),rect={}
 const cell=(c,id,x,y,w,h,draw)=>{
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   rect[id]=[x+2,y+2,w-4,h-4];draw();c.restore()
 }
 const text=(c,s,x,y,w,size,col,font='Arial',style='bold')=>{
   c.fillStyle=col;c.font=style+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
 }
 const sheet=yield* paintCanvas(tex,2048,2048,function*(c){
   let i=0
   for(const [id,[title,sub,clr]] of Object.entries(signs)){
     if(i<4||!(i%8))yield
     const [bg,fg]=colors[clr]
     cell(c,id,i%5*408,Math.floor(i/5)*102,408,102,()=>{
       c.fillStyle=bg;c.fillRect(0,0,408,102)
       if(clr==='c'||clr==='g'||clr==='b'){c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(6,6,396,90)}
       text(c,title,204,sub?37:53,377,sub?56:68,fg,['katz','famous','179','est','side'].includes(id)?'Georgia':'Arial','900')
       if(sub)text(c,sub,204,80,372,24,fg)
     });i++
   }
   yield
   for(let i=0;i<8;i++)cell(c,'glass'+i,i%4*256,1024+Math.floor(i/4)*256,256,256,()=>{
      let g=c.createLinearGradient(0,0,0,256)
      g.addColorStop(0,'#7a8d96');g.addColorStop(.51,'#233039');g.addColorStop(1,'#13191c')
      c.fillStyle=g;c.fillRect(0,0,256,256)
      if(i<5){
         let d=31+r()*167
         c.fillStyle=['#a39984','#dacfb6','#604d41','#7c766d','#bca17e'][i]
         c.fillRect(0,0,256,d)
         c.fillStyle='#2e272953'
         for(let j=6;j<d;j+=6)c.fillRect(0,j,256,2)
      }
      c.transform(1,-.135,0,1,0,18)
      c.fillStyle='#c6946357';c.fillRect(0,33,256,179)
      c.fillStyle='#1b181548';for(let x=-12;x<256;x+=56)for(let y=45;y<196;y+=67)c.fillRect(x,y,26,45)
      c.fillStyle='#d7e5ec34';c.fillRect(0,0,256,57)
   })
   yield
   for(let i=0;i<4;i++)cell(c,'shop'+i,i*208,1536,208,256,()=>{
      c.scale(.8125,.5)
     c.fillStyle='#453330';c.fillRect(0,0,256,512)
     for(let j=0;j<6;j++){
       let y=71+j*71
       for(let x=4;x<253;x+=18){
         let h=31+26*r()
         c.fillStyle=['#a65e31','#29584a','#a6906f','#ecc888','#cabfae','#833420'][r()*6|0]
         c.fillRect(x,y+61-h,16,h)
         c.fillStyle='#efd9b8';c.fillRect(x+1,y+66-h,13,7)
       }
       c.fillStyle='#ded1b6';c.fillRect(0,y+57,256,5)
     }
     c.fillStyle='#f4e9bb';c.fillRect(15,26,220,8)
     if(i<3){
       c.transform(1,-.139,0,1,0,28)
       c.fillStyle='#8eadbd5d';c.fillRect(0,0,256,512)
       c.fillStyle='#60342144';c.fillRect(0,46,256,127)
       c.fillStyle='#1e1a193c';for(let x=-8;x<256;x+=76)c.fillRect(x,63,45,97)
       c.fillStyle='#e3c48e52';c.fillRect(0,328,256,149)
     }
   })
   // The small strip next to grocery shelves supplies bark, spice and
   // fat lines for all the hand-cut surfaces rather than separate textures.
   for(let i=0;i<4;i++){
     yield
     const noise=k.rng(1200+i)
     cell(c,'surface'+i,832,1536+64*i,192,64,()=>{
       c.fillStyle=['#ffe9dd','#f4dcc2','#ffd7b3','#d7eaab'][i]
       c.fillRect(0,0,192,64)
       const count=i===1?1600:430
       for(let j=0;j<count;j++){
         c.fillStyle=noise()>.34?(i===1?'#522614bb':'#5b321c40'):'#ffffef99'
         c.fillRect(noise()*192,noise()*64,1.8+noise()*2,1+noise()*2.5)
       }
       if(i===0||i===2)for(let j=-1;j<12;j++){
         const t=j*(i===0?19:33)
         c.beginPath();c.moveTo(t,0);c.bezierCurveTo(t+6,22,t+28,19+noise()*11,t+15,68)
         c.lineWidth=.8+noise()*2.4;c.strokeStyle=i?'#ffffe7a9':'#ffffd6dc';c.stroke()
       }
     })
   }
   // A 1024 x 256 strip, repacked from the stockroom tiles.
   const labels=['Nova','Belly Lox','Gravlax','Sable','Whitefish','Sturgeon','Wild Salmon','Kippered','Caviar','Bialys','Plain','Scallion','Full Sour','Rolls','Salami','Knishes','Half Sour','Pastrami','Turkey','Corned Beef','Brisket','Mustard','Pickles','Rye']
   for(let i=0;i<labels.length;i++){
     if(i%8===0)yield
     cell(c,'shopTag'+i,i%6*170,1792+Math.floor(i/6)*64,170,64,()=>{
       c.fillStyle='#fff8d8';c.fillRect(0,0,170,64)
       c.strokeStyle=i>=12?'#ad3025':'#164235';c.lineWidth=2;c.strokeRect(5,5,160,54)
       text(c,labels[i],85,33,152,27,'#211e17','Georgia')
     })
   }
   // A changing gallery of little framed two- and three-person portraits.
   // All figures are drawn here. No likenesses, scanned photos or name labels.
   for(let i=0;i<8;i++){
    yield
    cell(c,'wall'+i,1024+i%2*512,1024+Math.floor(i/2)*256,512,256,()=>{
     c.fillStyle='#69432f';c.fillRect(0,0,512,256)
     for(let j=0;j<3;j++)for(let a=0;a<5;a++){
       const x=a*102+4,y=j*85+3
       c.fillStyle=i%2?'#221b16':'#352720';c.fillRect(x,y,99,82)
       c.fillStyle='#cbbd99';c.fillRect(x+4,y+4,90,73)
       c.fillStyle=['#574c45','#71614f','#aaa69b','#88685d','#656462'][r()*5|0];c.fillRect(x+8,y+8,82,60)
       for(let p=0;p<3;p++){
         let X=x+23+25*p,Y=y+27+14*r()
         c.fillStyle=['#33302a','#e3d9bf','#675544','#544848'][r()*4|0]
         c.fillRect(X-12,Y+10,25,57-Y+y)
         c.fillStyle='#3b3123';c.beginPath();c.ellipse(X,Y-3,12,15,0,0,PI*2);c.fill()
         c.fillStyle=['#d3a58a','#bb8962','#d3c2ab','#896351'][r()*4|0];c.beginPath();c.ellipse(X,Y,10,13,0,0,PI*2);c.fill()
         c.fillStyle='#3d312a';c.fillRect(X-6,Y-3,4,2);c.fillRect(X+3,Y-3,4,2);c.fillRect(X-3,Y+5,7,1)
       }
       c.fillStyle='#756854';c.fillRect(x+27,y+72,48,2)
     }
    })
   }
 })
 yield
 const litSheet=yield* paintCanvas(tex,2048,2048,function*(c){
   const label=(s,x,y,w,size,col='#ef3524',font='Arial',style='900')=>{
     c.save();c.shadowColor=col;c.shadowBlur=9
     text(c,s,x,y,w,size,col,font,style)
     c.shadowBlur=0;c.strokeStyle='#ffc18c';c.lineWidth=.95;c.strokeText(s,x,y,w)
     c.restore()
   }
   // Bend a single path through each letter. The dark stand-offs and a
   // narrower hot core remain legible after the sheet is mipmapped.
   const letters={
    A:'M0 100 L32 0 L64 100 M11 67 H53',B:'M0 100 V0 H30 Q60 0 60 24 Q60 48 29 48 H0 H33 Q64 48 64 74 Q64 100 29 100 Z',
    C:'M61 18 Q54 1 33 1 Q1 0 1 49 Q1 99 33 99 Q55 99 63 80',D:'M0 100 V0 H22 Q63 1 63 49 Q63 99 22 100 Z',
    E:'M62 0 H2 V100 H62 M2 48 H53',F:'M62 0 H2 V100 M2 47 H51',
    G:'M61 17 Q50 0 33 1 Q1 0 1 49 Q1 99 33 99 Q52 99 63 89 V55 H37',
    H:'M1 0 V100 M62 0 V100 M1 49 H62',I:'M32 0 V100',K:'M0 0 V100 M61 0 L0 60 M24 36 L63 100',
    L:'M0 0 V100 H63',M:'M0 100 V0 L32 48 L64 0 V100',N:'M0 100 V0 L64 100 V0',
    O:'M32 0 Q0 0 0 50 Q0 100 32 100 Q64 100 64 50 Q64 0 32 0',
    P:'M0 100 V0 H31 Q64 0 64 27 Q64 54 31 54 H0',R:'M0 100 V0 H30 Q62 0 62 26 Q62 51 30 51 H0 M27 52 L64 100',
    S:'M60 14 C47 -9 1 -4 1 23 C1 55 64 39 64 74 C64 106 14 107 1 86',
    T:'M0 0 H64 M32 0 V100',U:'M1 0 V69 Q1 100 32 100 Q63 100 63 69 V0',
    W:'M0 0 L15 100 L32 56 L49 100 L64 0',Y:'M0 0 L32 50 L64 0 M32 50 V100',Z:'M0 0 H64 L0 100 H64',
    '&':'M64 97 C52 88 4 41 7 19 C8 -4 42 -6 43 15 C43 41 1 45 1 75 C1 106 52 113 63 45',
    '’':'M13 0 L5 21'
   }
   function tubes(s,x,y,w,h,green=false){
     if(typeof Path2D==='undefined'){
       label(s,x+w/2,y+h/2,w,h,green?'#65ef84':'#ed4024')
       return
     }
     const advance=l=>l===' '?37:l==='I'?39:l==='’'?22:88,len=[...s].reduce((n,l)=>n+advance(l),0)-24
     c.save();c.translate(x,y);c.scale(w/len,h/100)
     c.lineJoin='round';c.lineCap='round'
     const paths=[...s].map(l=>[l,new Path2D(letters[l]||'')])
     for(const [width,color,dy] of [[28,'#0c080799',6],[21,'#15130f',0],[14,green?'#1a7536':'#a8110b',0],[9,green?'#77ef65':'#ff4023',0],[3.6,green?'#e7ffc7':'#ffbd8b',0]]){
       c.save();c.translate(0,dy)
       c.strokeStyle=color;c.lineWidth=width
       for(const [l,path] of paths){
         const shift=l==='I'?-24:0
         c.translate(shift,0);c.stroke(path);c.translate(advance(l)-shift,0)
       }
       c.restore()
     }
     c.restore()
   }
   cell(c,'marquee',0,0,1536,216,()=>{
     const glow=c.createLinearGradient(0,0,0,216)
     glow.addColorStop(0,'#190f0d');glow.addColorStop(.5,'#67241a');glow.addColorStop(1,'#301611')
     c.fillStyle=glow;c.fillRect(0,0,1536,216)
     c.fillStyle='#38231b'
     for(let y of [45,160])c.fillRect(0,y,1536,11)
     tubes('KATZ’S DELICATESSEN',27,32,1482,149)
   })
   yield
   cell(c,'rd',0,216,1536,310,()=>{
     const green=c.createLinearGradient(0,0,0,310)
     green.addColorStop(0,'#073124');green.addColorStop(.48,'#126044');green.addColorStop(1,'#0c3f34')
     c.fillStyle=green;c.fillRect(0,0,1536,310)
     tubes('RUSS & DAUGHTERS',191,34,1154,100,true)
     tubes('APPETIZERS',348,183,840,91)
     for(let s of [-1,1]){
       c.save();c.translate(768+678*s,160);c.scale(s,1);c.rotate(-.816)
       c.beginPath();c.moveTo(-129,-14);c.quadraticCurveTo(-74,-67,87,-15);c.lineTo(135,-52);c.lineTo(126,-5);c.lineTo(135,40);c.lineTo(89,6);c.quadraticCurveTo(-75,66,-129,-14)
       c.fillStyle='#eef3d6';c.fill();c.lineWidth=4;c.strokeStyle='#64eac4';c.stroke()
       c.beginPath();c.moveTo(-117,-13);c.quadraticCurveTo(-72,7,86,-5);c.stroke()
       c.fillStyle='#185540';c.fillRect(-96,-22,10,9)
       c.restore()
     }
   })
   yield
   cell(c,'blade',1536,0,512,1536,()=>{
     const g=c.createLinearGradient(0,0,512,0)
     g.addColorStop(0,'#a59775');g.addColorStop(.36,'#ffffde');g.addColorStop(.85,'#f7e5be');g.addColorStop(1,'#ae986f')
     c.fillStyle=g;c.fillRect(0,0,512,1536)
   })
   for(const [i,s] of ['K','A','T','Z','’S'].entries()){
     yield
     cell(c,'blade',1536,0,512,1536,()=>text(c,s,256,i*307+165,384,297,'#bd1e13','Arial','700'))
   }
   const badges=['That’s all!','PASTRAMI','FRANKFURTERS','CORNED BEEF','COFFEE','SODA','FRIES','MAIL ORDER DEPT.','SEND A SALAMI','KATZ’S','BAGELS & LOX','RUSS & DAUGHTERS','PICKLES','TABLE SERVICE','NEXT   87']
   for(let i=0;i<badges.length;i++){
    yield
     cell(c,'n'+i,i%3*512,526+Math.floor(i/3)*134,512,134,()=>{
      c.fillStyle='#25191c';c.fillRect(0,0,512,134)
      if([1,2,3,4,5,6,8,9,12].includes(i))tubes(badges[i],22,24,468,82,i===3||i===12)
      else{
        const col=i===11||i===10?'#30b775':i===7||i===13?'#52a8ee':'#fd3a1e'
        label(badges[i],256,73,481,95,col,i===0?'"Brush Script MT",Georgia':'Arial',i===0?'italic bold':'bold')
      }
   })
   }
   for(let i=0;i<3;i++){
    yield
    cell(c,'menu'+i,i*512,1196,512,342,()=>{
     c.fillStyle='#f9e5b6';c.fillRect(0,0,512,342)
     c.strokeStyle='#9e2a1b';c.lineWidth=5;c.strokeRect(7,7,498,328)
     text(c,['SANDWICHES','HOT SPECIALTIES','BEVERAGES'][i],256,47,469,57,'#ac2517')
     const items=[['Pastrami on Rye','Corned Beef','Brisket of Beef','Hard Salami','Reuben'],['Hot Dog','Knoblewurst','Potato Knish','Matzo Ball Soup','French Fries'],['Cream Soda','Root Beer','Lemonade','Hot Coffee','Iced Tea']][i]
     for(let [j,s] of items.entries())text(c,s,256,109+j*47,441,39,'#2d2622','Georgia')
   })
   }
   yield
   cell(c,'wallAd',0,1538,1536,510,()=>{
     c.fillStyle='#efd8ae';c.fillRect(0,0,1536,510)
     text(c,'KATZ’S',319,241,567,242,'#af2e22','Georgia','900')
     text(c,'FAMOUS DELICATESSEN',1052,134,902,135,'#302d2b')
     text(c,'KNOWN AS THE BEST',1052,270,891,121,'#9e281c')
     text(c,'S I N C E    1 8 8 8',1052,398,829,110,'#252924')
   })
   for(let j=0;j<5900;j+=1475){
     yield
     cell(c,'wallAd',0,1538,1536,510,()=>{
       for(let i=0;i<1475;i++){
         c.fillStyle=r()>.48?'#9d68452b':'#ecd8bf2c';c.fillRect(1536*r(),510*r(),16*r(),6*r())
       }
     })
   }
   cell(c,'time',1536,1538,512,510,()=>{
      c.fillStyle='#efeadd';c.fillRect(0,0,512,510)
      for(let t=1;t<=12;t++)text(c,''+t,256+188*Math.sin(t*PI/6),256-188*Math.cos(t*PI/6),72,59,'#1b1b1b')
      text(c,'KATZ’S',256,161,156,38,'#9c1f1c')
   })
 })

 const tile=(s,fn)=>{
   const t=tex(s,s,fn);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 yield
 const masonry=yield* paintCanvas(tex,512,512,function*(c,w,h){
    let data=c.createImageData(w,h),d=data.data
    const bricks=Array.from({length:32*12},()=>202+51*r())
    for(let y=0,i=0;y<h;y++){
     if(!(y%32))yield
     for(let x=0;x<w;x++){
      const u=(12*x/w+((y&16)?.5:0))%12
      const b=(y%16===1||u%1<.03?166:y%16===0?231:bricks[(y>>4)*12+Math.floor(u)])+(r()-.5)*28
      d[i++]=b;d[i++]=b-5;d[i++]=b-11;d[i++]=255
    }
    }
    c.putImageData(data,0,0)
 })
 masonry.wrapS=masonry.wrapT=T.RepeatWrapping
 yield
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


 const halo=tex(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,2,64,64,64)
   g.addColorStop(0,'#fff1acba');g.addColorStop(.5,'#ffbb4c6a');g.addColorStop(1,'#ffc38200')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const glow=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.34,blending:T.AdditiveBlending})

 const contact=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x130e0a,opacity:.82})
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

 yield
 const terrazzo=yield* paintCanvas(tex,512,512,function*(c){
   c.fillStyle='#c4b7a4';c.fillRect(0,0,512,512)
   for(let i=0;i<7100;i++){
     if(!(i%1536))yield
     c.fillStyle=['#fff8df99','#45251287','#ecd9bba1','#9d726969'][i%4]
     c.fillRect(r()*512,r()*512,1+4*r(),1+4*r())
   }
   c.fillStyle='#7a725c';c.fillRect(0,0,2,512);c.fillRect(0,0,512,2)
 })
 terrazzo.wrapS=terrazzo.wrapT=T.RepeatWrapping
 yield
 const ceramic=tile(512,c=>{
   c.fillStyle='#c1bfb4';c.fillRect(0,0,512,512)
   for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
     c.fillStyle=r()<.7?'#fffff8':'#f3f2e9';c.fillRect(64*j+(i%2)*32,i*32,62,30)
   }
 })
 // Original deli still life for the closed roll gate.
 const painted=tex(384,320,c=>{
   const pill=(x,y,w,h,color,rot=0)=>{
     c.fillStyle=color;c.strokeStyle='#24132f';c.lineWidth=4
     c.beginPath();c.ellipse(x,y,w,h,rot,0,2*PI);c.fill();c.stroke()
   }
   c.fillStyle='#ec416e';c.fillRect(0,0,384,320)
   for(let i=0;i<28;i++)pill(i%2?365:14,r()*320,r()*64+18,r()*47+21,i%3?'#65b997':'#7f35bb',r())
   pill(177,223,146,45,'#db7d32',.141)
   for(let i=13;i>=0;i--)pill(182+25*Math.sin(i),116+i*7,129,14,i%3?'#ec7974':'#923540',.12*Math.sin(i))
   pill(175,95,143,43,'#f5c14f',-.103)
   pill(165,52,94,22,'#98be39',-.198)
   for(let j=0;j<9;j++)pill(102+17*j,62-3*j,3,3,'#528432')
   text(c,'KATZ’S',185,147,202,57,'#fff4d5','Georgia','900')
   for(let j=0;j<1100;j++){
     c.fillStyle='#ffeed64a';c.fillRect(r()*384,r()*320,r()*5,1)
   }
 })
 const mat=(map,opts)=>new T.MeshStandardMaterial({map,roughness:.85,...opts})
 return {rect,painted:mat(painted),sign:mat(sheet,{emissiveMap:sheet,emissive:0x564c44}),
   neon:mat(litSheet,{emissiveMap:litSheet,emissive:0xc9b6ac}),
   bounce:new T.MeshBasicMaterial({map:halo,color:0xff3118,transparent:true,opacity:.295,depthWrite:false,blending:T.AdditiveBlending}),
   brick:mat(masonry,{vertexColors:true}),pane,lit:new T.MeshBasicMaterial({color:0xfff3d3}),
   food:new T.MeshBasicMaterial({map:sheet,vertexColors:true,side:T.DoubleSide}),
   caseGlass:new T.MeshBasicMaterial({color:0xbcdee8,transparent:true,opacity:.094,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),
   terrazzo:mat(terrazzo,{roughness:.39,emissiveMap:terrazzo,emissive:0x544733}),ceramic:mat(ceramic,{roughness:.25,emissive:0x514941}),
   rail:mat(fret,{alphaTest:.3,color:iron,side:T.DoubleSide}),flags:mat(flags),contact,glow}
}
function build(k,b,lod=0,isK){
 const {T,box:B,group:G,plane:P,rod:R}=k,D=H,V=T.Vector3,near=lod===0
 if(lod<2&&!k.shared.houstonEast)return warm(k,()=>build(k,b,lod,isK))
 const r=k.rng(18493),roofs=k.rng(51861),M=lod<2?k.shared.houstonEast:null
 const card=(id,x,y,z,w,h,yaw=0)=>{
   const [u,v,W,L]=M.rect[id],g=new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+W*uv.getX(i))/2048,1-(v+L*(1-uv.getY(i)))/2048)
   k.add(g,signs[id]||/^(glass|shop|wall)/.test(id)&&id!=='wallAd'?M.sign:M.neon)
 }
 function film(x,y,z,w,h,yaw=0){k.add(new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z),M.pane)}
 function shade(x,y,z,w,d){k.add(new T.PlaneGeometry(w,d).rotateX(-H).translate(x,y,z),M.contact)}
 function halo(x,y,z,w,d,yaw=0){k.add(new T.PlaneGeometry(w,d).rotateY(yaw).translate(x,y,z),M.glow)}
 function bulb(x,y,z,a){k.add(new T.SphereGeometry(a,8,5).translate(x,y,z),M.lit)}
 function disc(x,y,z,a,m,Y=0){k.add(new T.CircleGeometry(a,24).rotateY(Y).translate(x,y,z),m)}
 function ring(x,y,z,a,t,m,Y=0){k.add(new T.TorusGeometry(a,t,5,22).rotateY(Y).translate(x,y,z),m)}
 function pole(x,y,z,X,Y,Z,a,m){
   const v=new V(X-x,Y-y,Z-z),q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize())
   k.add(new T.BoxGeometry(a,v.length(),a).applyQuaternion(q).translate((x+X)/2,(y+Y)/2,(z+Z)/2),m)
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
         B(0,1.25,0,.89,.115,.73,cream)
         B(.16,1.44,0,.25,.38,.35,rust)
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
     const bottom=near&&cut.has(i)?cut.get(i):-1.4
     const wall=new T.PlaneGeometry(l,h-bottom).rotateY(yaw).translate((x+u)/2,(h+bottom)/2,(z+v)/2),uv=wall.attributes.uv,col=[]
     for(let j=0;j<4;j++){
        uv.setXY(j,uv.getX(j)*l/2.59,uv.getY(j)*(h-bottom)/2.59)
        const tint=j<2?1.03:.74
        col.push(vertexColor.r*tint,vertexColor.g*tint,vertexColor.b*tint)
     }
     wall.setAttribute('color',new T.Float32BufferAttribute(col,3))
     k.add(wall,M.brick)
   }
 }



 function panel(id,x,y,z,w,h,a=PI,t=iron){
   B(x,y,z,w+.042,h+.038,.077,t,a)
   card(id,x+.041*Math.sin(a),y,z+.041*Math.cos(a),w,h,a)
 }
 function oval(x,y,z,w,h,d,c,a=0){k.add(new T.SphereGeometry(1,7,4).scale(w,h,d).rotateY(a).translate(x,y,z),c)}
 function tin(x,y,z,a,n){
   R(x,y-.062,z,x,y+.053,z,a,[0x205483,0x307d83,0x617432,0xd36427][n%4],10)
   R(x,y+.053,z,x,y+.071,z,a+.004,gold,10)
   R(x,y-.058,z,x,y-.044,z,a+.002,chrome,10)
   B(x,y,z-a-.003,a*1.37,.059,.005,0xfff4da)
   B(x,y,z-a-.007,a*.914,.019,.005,0x1b4439)
 }
 // Product silhouettes are shaded locally under the fluorescent strips.
 // Slice each smoked or cured loin lengthwise into asymmetric ellipses,
 // interrupted by the narrow white marble and fat at the top of the cut.
 function fillet(x,y,z,w,h,d,id,n){
   const salmon=id<8,rx=salmon?.67:.96
   const hue=[0xff7625,0xfd6426,0xff8533,0xe99d54,0xdaa558,0xf2c679,0xff5025,0xd6481a,0x352e27,0x452a10,0x996548,0x93643b,
     0x8c8f23,0xcc8334,0x91322b,0xe89433,0x889a32,0xa2202a,0xe7b172,0xaf3e39,0x904022,0xe3ae34,0x728321,0xd67d31][id]
   const pickle=id===12||id===16||id===22,roast=!pickle&&!salmon&&id!==14
   const p=[],rgb=[],uv=[],ix=[],col=new T.Color(hue),fat=new T.Color(salmon?0xffdb8e:0xe09566)
   const map=(id,u,v)=>uv.push((835+u*186)/2048,1-(1539+64*id+v*58)/2048)
   const steps=salmon?9:7,sides=salmon?7:8
   const radius=salmon?[.343,.609,.764,.912,.958,1,.966,.964,.85,.771]:[.33,.91,.955,.99,1,.959,.937,.856]
   for(let i=0;i<=steps;i++){
     let t=i/steps
     for(let j=0;j<sides;j++){
       const a=PI*(j/sides*2+.062),cs=Math.cos(a),sn=Math.sin(a)
       const width=radius[i]*(1+(roast?.117:.067)*Math.sin(j*2.62+i+n))
       p.push(x+w*(2*t-1+.058*Math.cos(a)),y+h*(width*sn+rx*.254*t),z+d*(cs*width+.184*Math.sin(t*4+n)))
       map(salmon?0:pickle?3:roast?1:2,t,cs*.48+.5)
       const power=(.67+.476*sn+.091*t)*(1+.118*Math.sin(j+i*2+n))
       const m=salmon&&i%2===0&&sn>.55?.18:.027
       rgb.push((col.r+fat.r*m)*power,(col.g+fat.g*m)*power,(col.b+fat.b*m)*power)
       if(i){
         const a=i*sides+j,b=i*sides+(j+1)%sides
         ix.push(a-sides,a,b,b,b-sides,a-sides)
       }
     }
   }
   const center=p.length/3
   p.push(x+w*1.055,y+h*.169,z);map(pickle?3:2,.5,.5)
   rgb.push(col.r*1.47,col.g*1.836+.113,col.b*1.704+.083)
   for(let j=0;j<sides;j++){
     const idx=3*(steps*sides+j),a=j*PI*2/sides
     p.push(p[idx]+.001,p[idx+1],p[idx+2])
     rgb.push(col.r*1.38,col.g+.056,col.b+.071)
     map(pickle?3:2,.5+.47*Math.cos(a),.5+.47*Math.sin(a))
     ix.push(center,center+1+j,center+1+(j+1)%sides)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix)
   k.add(g,M.food)
 }
 function foodCase(x,z,l,kind=-1){
   const fish=kind>=0,n=fish&&kind===2?5:4,unit=l/n
   B(x,.296,z,.865,.571,l,fish?chrome:0x6c4837)
   B(x,.584,z,.908,.082,l,steel)
   B(x,.109,z,.91,.143,l+.005,slate)
   B(x,.137,z,.928,.039,l-.02,chrome)
   B(x,.64,z,.897,.05,l,iron)
   for(let j=0;j<4;j++)B(x+.437,.201+.055*j,z,.022,.023,l-.091,0x5a534a)
   B(x-.396,.941,z,.133,.677,l-.014,steel)
   B(x-.026,1.236,z,.737,.047,l-.003,chrome)
   B(x+.238,1.199,z,.065,.023,l-.029,M.lit)
   B(x-.18,1.198,z,.091,.024,l-.029,M.lit)
   P(x+.398,.944,z,l-.04,.575,M.caseGlass,H,-.218)
   for(let y of [.674,1.196])B(x+(y<.9?.464:.334),y,z,.044,.063,l,chrome)
   for(let i=0;i<=n;i++){
     const v=z+l*(i/n-.5)
     if(i===0||i===n||i===2){
       pole(x+.47,.649,v,x+.332,1.245,v,.039,steel)
       B(x-.061,1.256,v,.793,.039,.04,chrome)
     }
     if(i===n)continue
     let u=v+unit/2,sublot=kind<0?Math.abs(kind+1):kind
     const id=(fish?[[0,2,1,3],[4,5,6,7],[11,10,9,11,10]]:[[15,14,12,13],[17,19,16,18],[20,17,22,23]])[sublot][i]
     B(x,.705,u,.715,.105,unit-.026,chrome)
     B(x,.758,u,.667,.021,unit-.043,fish?0xf2dfad:0x866144)
     if(id===10||id===11){
       B(x,.792,u,.634,.048,unit-.073,bone)
       for(let row=0;row<3;row++)for(let c=0;c<3;c++){
         const x1=x+(c-1)*.181,z1=u+(row-1)*.191
         oval(x1,.827,z1,.103,.047,.101,id===11?0xadc09a:0xe7d5b8)
         if(id===11)B(x1,.871,z1,.031,.016,.091,0x5f7a35,.431+row)
       }
     }else if(id===9||id===13||id===23){
       for(let j=0;j<6;j++){
         const X=x+(j%2-.5)*.297,Z=u+((j/2|0)-1)*.192
         if(id===9)k.add(new T.TorusGeometry(.077,.038,5,11).rotateX(-H).translate(X,.813,Z),j%2?0xbc6e25:0xd89b42)
         else oval(X,.834,Z,.146,.072,.081,j%2?0xb16a24:0xdea04a,.14*j)
       }
     }else{
       const pickle=[12,16,22].includes(id)
       const count=pickle?5:id<8?2+(id%3===0):2
       for(let j=0;j<count;j++){
         const z1=u+((j+.5)/count-.5)*(unit-.088)
         const h=pickle?.047:id<8?.042+.008*(j%3):.086+j*.016
         fillet(x-.021*Math.sin(id+j),.756+h,z1,.303-.027*((id+j)%3),h,(unit-.069)/count*.481,id,i*5+j)
       }
       if(pickle)for(let j=0;j<3;j++)fillet(x-.034,.901,u+(j-1)*unit*.177,.231,.049,unit*.091,id,3*j+i)
       if(id>=17&&!pickle){
         for(let j=0;j<7;j++){
           const t=j*.022
           B(x-.164+t,.955+t*.406,u-.041,.147,.018,.226,j%2?0xb43d37:0xb7644d,.05*j,0,-.133)
           B(x-.145+t,.968+t*.406,u-.046,.126,.007,.017,0xe9c5a1,.049*j,0,-.134)
         }
       }
     }
     // Window card set back so no writing shares the glass surface.
     B(x+.318,.814,u,.019,.134,.279,0x4e3b2b)
     card('shopTag'+id,x+.331,.815,u,.273,.123,H)
   }
 }
 function gallery(z0,count,y){
   for(let i=0;i<count;i++){
     const z=z0+i*2
     card('wall'+(i+Math.round(y*6))%8,5.087,y,z,1.99,.974,-H)
     B(5.06,y,z-.989,.066,.989,.037,walnut)
   }
   B(5.06,y+.485,z0+count-1,.076,.044,count*2,oak)
 }
 function table(x,z,i){
   const w=1.13
   shade(x,.042,z,2.44,2.35)
   B(x,.742,z,w,.08,.821,walnut)
   B(x,.786,z,w-.01,.025,.812,0xa97551)
   B(x,.381,z,.13,.69,.13,iron)
   B(x,.084,z,.59,.084,.58,iron)
   for(let s of [-1,1])for(let m of [-1,1]){
     const X=x+s*.299,Z=z+m*(.549+.09*r()),c=r()>.25?0x77452e:0x522716
     G(X,0,Z,.154*(r()-.5),()=>{
       B(0,.463,0,.436,.071,.41,c)
       B(0,.789,m*.181,.435,.18,.052,c)
       for(let a of [-1,1]){
         B(a*.175,.427,m*.17,.04,.824,.04,c)
         B(a*.175,.24,-m*.17,.04,.411,.04,c)
       }
     })
   }
   B(0+x,.899,z,.136,.196,.126,steel)
   P(x,.899,z-.065,.099,.121,bone,PI)
   for(let s of [-1,1]){
     const X=x+s*.128
     R(X,.802,z,X,.951,z,.037,s<0?red:0xeeb029,6)
     B(X,.977,z,.034,.067,.034,bone)
   }
   if(i%3===0){
     const X=x-.345,Z=z-.193
     R(X,.802,Z,X,.836,Z,.175,cream,12)
     B(X,.86,Z,.191,.048,.151,0xe4b675,.25)
     for(let a=0;a<6;a++)B(X+.006*r(),.89+.019*a,Z,.17+.026*r(),.022,.148+.021*r(),a%3===0?0x903027:0xc37158,.28*r())
     B(X,1.022,Z,.197,.04,.159,0xd99851,.135,0,.084)
     oval(X+.109,.871,Z+.072,.021,.018,.069,0x617429,-.51)
     R(x+.285,.804,z,x+.285,.971,z,.043,0x472b22,7)
     B(x+.283,1,z,.013,.164,.017,red,.16)
   }
 }
 function kitchen(){
   B(0,-.036,15,10.61,.134,30,M.terrazzo)
   B(0,3.369,15,10.63,.179,30,bone)
   B(-5.232,1.631,15,.217,3.282,30,M.ceramic)
   B(0,1.612,29.84,10.52,3.28,.17,oak)
   B(5.21,1.614,21.45,.224,3.26,16.9,oak)
   B(5.19,.423,6.58,.22,.846,13.13,oak)
   B(5.2,2.936,6.54,.21,.731,13.08,oak)
   B(5.054,.858,14.99,.147,.089,29.86,walnut)
   B(5.054,.221,14.99,.147,.29,29.86,walnut)
   gallery(14.06,8,1.387);gallery(14.06,8,2.393)
   gallery(2.96,5,2.998)
   for(let i=0;i<5;i++)card('wall'+i,-4+i*2,1.64,29.74,1.97,1.36,PI)
   panel('side',0,2.685,29.593,4.24,.651)
   panel('rest',-3.45,2.68,29.593,1.67,.448)
   panel('n13',3.105,2.63,19.73,2.651,.536)
   B(3.105,2.998,19.73,.029,.574,.022,iron)
 }
 function tables(first,end){
   for(let i=first;i<end;i++){
     let z=1.49+2.608*i
     B(0,3.174,z,10.38,.214,.16,cream)
     for(let x of [-3.535,-.465,2.684]){
       B(x,3.097,z,.38,.092,2.23,steel)
       B(x,3.043,z,.346,.038,2.18,M.lit)
       for(let s of [-1,0,1])B(x+s*.11,3.018,z,.012,.012,2.16,chrome)
       k.add(new T.PlaneGeometry(3.2,3.44).rotateX(-H).translate(x,.045,z),M.glow)
     }
     if(i===0||i===9)continue
     for(let j of [0,1])table(j===1?4.064:1.406,z,i*2+j)
     if(i%2===0)B(2.738,1.636,z+.22,.203,3.284,.208,cream)
   }
 }
 function counter(){
   for(let x of [-4.7,4.79])R(x,3.012,.55,x,3.012,29.3,.171,steel,9)
   // Ticket window, cash register, stubs and central aisle.
   B(-2.574,.531,1.406,3.047,1,1.22,walnut)
   B(-2.566,1.061,1.405,3.157,.073,1.323,chrome)
   B(-1.826,1.229,1.401,.441,.278,.343,slate)
   B(-1.826,1.34,1.424,.38,.179,.303,iron)
   B(-1.26,1.138,1.154,.204,.086,.126,0xedbd87)
   panel('register',-2.222,2.459,1.573,1.781,.391,0)
   B(-2.222,2.953,1.573,.017,.685,.017,iron)
   panel('queue',-.693,2.499,3.6,1.776,.405)
   B(-.683,2.952,3.6,.015,.692,.015,iron)
   B(0,.039,.996,1.88,.012,1.741,slate)
 }
 function cases(j){
     const z=6.14+j*6.612
     B(-4.661,.511,z,.862,.944,6.593,steel)
     B(-4.656,1,z,.945,.054,6.61,chrome)
     B(-4.758,1.96,z,.613,.073,6.58,chrome)
     for(let i=0;i<4;i++){
       let Z=z-2.466+i*1.645
       if(i===1||i===3&&j===0){
         B(-4.915,1.494,Z,.371,.908,1.633,steel)
         for(let s of [-1,1]){
           B(-4.71,1.497,Z+.398*s,.056,.791,.779,chrome)
           B(-4.644,1.468,Z+.093*s,.05,.291,.021,slate)
         }
         B(-4.625,1.209,Z+.469,.171,.387,.49,iron)
         B(-4.615,1.428,Z+.469,.197,.053,.538,wine)
         for(let n=0;n<5;n++)B(-4.621,1.054+.035*n,Z-.403,.331,.031,.316,bone)
       }else card('shop'+(i===0?3:2),-5.051,1.516,Z,1.634,.897,H)
     }
     for(let i=0;i<3;i++)panel(i===1&&j===1?'salami':'menu'+(i+j)%3,-4.584,2.541,z-2.028+i*2.024,1.82,i===1&&j===1?.631:1.008,H)
     let X=-2.536
     B(X,.371,z,1.01,.692,6.589,0x985f39)
     B(X,.852,z+1.477,1.01,.32,3.549,0x985f39)
     B(X,1.012,z+1.477,1.097,.089,3.557,chrome)
     B(X,.142,z,1.072,.173,6.609,slate)
     B(-1.965,.73,z,.044,.047,6.6,steel)
     foodCase(-2.468,z-1.805,2.928,-1-j)
     for(let i=0;i<17;i++)B(-2.019,.451,z-3.113+.382*i,.037,.412,.034,walnut)
     panel(['n12','n3','n8'][j],-1.992,.477,z-1.802,1.242,.303,H)
     // Narrow rim of service glass, steel tray runners and overhead tickets.
     for(let y of [1.119,1.45])B(-2.077,y,z+1.481,.036,.032,3.594,chrome)
     B(-2.077,1.274,z+1.481,.019,.302,3.569,M.caseGlass)
     for(let p of [-.322,1.434,3.229])B(-2.077,1.249,z+p,.043,.399,.039,chrome)
     for(let p of [1.372,1.644,1.946]){
       B(-2.814,2.16,z+p,.036,.062,.045,slate)
       B(-2.81,2.068,z+p,.009,.161,.089,p>1.8?bone:cream,0,.084)
     }
     B(X,1.081,z+1.597,.724,.057,2.344,oak)
     for(let i=0;i<2;i++){
       let Z=z+.972+i*.789
       oval(X,1.229,Z,.196,.141,.331,i?0x773125:0x563428)
       oval(X+.037,1.236,Z-.223,.163,.119,.122,0xbd715a)
       B(X+.28,1.123,Z,.091,.02,.313,chrome)
     }
     B(X,1.211,z+2.598,.36,.281,.474,bone)
     B(X,1.397,z+2.598,.42,.102,.491,steel)
     B(X+.194,1.226,z+2.598,.021,.113,.29,iron)
     panel(['n2','n1','n3'][j],-2.751,2.546,z-.953,2.426,.439,H)
     panel(['grill','order','pastrami'][j],-2.751,2.559,z+1.586,2.271,.479,H)
     B(-2.793,2.821,z,.047,.05,6.606,slate)
     for(let u of [-2,2])B(-2.793,3.052,z+u,.022,.49,.025,iron)
     B(-2.06,1.624,z-3.251,.111,3.214,.126,chrome)
     // Tied, cured sausages behind the slicers.
     R(-3.59,2.62,z-2.5,-3.59,2.62,z+2.47,.025,chrome)
     for(let u=0;u<17;u++){
       let Z=z-2.431+u*.297,y=1.664+r()*.265,a=0x78291e+u%4*0x040300
       R(-3.59,y,Z,-3.59,y+.526,Z,.083,a,8)
       for(let p of [y,y+.526])oval(-3.59,p,Z,.083,.041,.083,a)
       B(-3.59,(y+3.146)/2,Z,.012,2.11-y,.012,bone)
       R(-3.59,y+.086,Z,-3.59,y+.194,Z,.087,cream,8)
       B(-3.5,y+.137,Z,.009,.047,.065,red)
     }
 }
 function cutter(j){
   const z=6.14+j*6.612,x=-2.479
   // Brushed pendant hoods, a belt of salami and service lights.
   B(-4.643,2.514,z, .071,1.042,6.374,0x68381e)
   for(let q of [-1,1]){
     const u=z+2.221*q
     R(x,2.106,u,x,3.232,u,.008,iron,5)
     k.add(new T.CylinderGeometry(.039,.124,.214,10).translate(x,2.122,u),steel)
     R(x,1.999,u,x,2.023,u,.107,M.lit,9)
     halo(x+.032,1.997,u,.57,.413,H)
   }
   for(let a=0;a<5;a++){
     let Z=z-1.893+a*.899
     const y=1.941+.082*(a%2)
     R(-3.587,y+.162,Z,-3.587,y+.186,Z,.091,red,7)
     R(-3.587,y+.197,Z,-3.587,y+.209,Z,.091,cream,7)
     B(-3.497,y+.155,Z,.007,.062,.116,wine)
   }
   for(let u=0;u<8;u++){
     const Z=z+2.065+(u-3.5)*.222,Y=1.208+(u%3)*.011
     k.add(new T.CylinderGeometry(.094,.077,.341,8).translate(-4.442,Y,Z),u%3?0xbe8e56:0xe6c797)
     R(-4.442,Y+.138,Z,-4.442,Y+.169,Z,.099,cream,8)
     B(-4.341,Y,Z,.014,.074,.118,red)
   }
   B(-4.334,1.939,z,.093,.044,6.552,M.lit)
   // Counter paper, stacked sandwiches, mustard pump and little sample plates.
   for(let u=0;u<6;u++){
     const Z=z+.136+u*.005
     B(-2.561,1.129+u*.023,Z,.391,.022,.364,u%2?bone:cream,.027*u)
   }
   R(-2.327,1.116,z+.446,-2.327,1.376,z+.446,.073,0xf2b324,9)
   R(-2.327,1.375,z+.446,-2.327,1.447,z+.446,.032,red,6)
   R(-2.318,1.446,z+.446,-2.229,1.449,z+.446,.014,red,6)
   for(const [i,u] of [.959,1.763].entries()){
     const Z=z+u
     for(let v=0;v<4;v++){
       const X=-2.339+v*.026
       B(X,1.168+v*.027,Z-.196,.177,.022,.234,v%2?0xc36449:0x902320,-.06*v)
     }
     B(-2.644,1.134,Z+.073,.026,.038,.53,walnut,.645)
     B(-2.404,1.118,Z-.123,.137,.013,.278,steel,.657)
   }
   P(-2.326,1.231,z+2.596,.197,.058,0xccae6b,H)
   for(let q of [-1,0,1])B(-2.288,1.227,z+2.595+q*.044,.012,.054,.021,0x708c65)
   card('shopTag'+[14,17,19][j],-2.053,1.265,z+.139,.324,.138,H)
   // Dial scale hung above the butcher block.
   const Z=z+2.657
   R(-2.297,2.548,Z,-2.297,3.176,Z,.012,iron,5)
   R(-2.351,2.077,Z,-2.216,2.077,Z,.259,steel,20)
   card('time',-2.211,2.077,Z,.511,.511,H)
   ring(-2.204,2.077,Z,.258,.019,slate,H)
   R(-2.166,2.077,Z,-2.166,2.218,Z-.146,.012,iron,5)
   R(-2.297,2.244,Z,-2.297,2.571,Z,.022,chrome,5)
   R(-2.297,1.828,Z,-2.297,1.736,Z,.014,iron,5)
   R(-2.297,1.732,Z,-2.297,1.732,Z-.219,.008,iron,5)
   R(-2.297,1.732,Z,-2.297,1.732,Z+.219,.008,iron,5)
   for(let s of [-1,1])R(-2.297,1.732,Z+.219*s,-2.297,1.536,Z+.219*s,.009,steel,5)
   B(-2.297,1.526,Z,.313,.021,.472,chrome)
   k.add(new T.PlaneGeometry(4.71,5.328).rotateX(H).translate(-2.4,3.267,z),M.bounce)
 }
 function legacy(){
   // Entrants collect a paper ticket, then queue for the numbered cutters.
   panel('collect',-2.507,.551,2.057,1.514,.413,0,walnut)
   panel('salami',-4.311,2.321,1.857,1.784,.509,H,red)
   B(-4.46,1.318,1.857,.261,2.591,1.914,walnut)
   for(let j=0;j<4;j++){
     const z=1.231+.38*j
     B(-4.296,1.276,z,.122,.816,.311,0x753d2c)
     for(let i=0;i<4;i++){
       B(-4.235,.978+i*.183,z,.114,.117,.276,cream)
       B(-4.165,.975+i*.183,z,.028,.037,.105,wine)
     }
   }
   // The ceiling tag above the well-known table.
   for(let u of [-.342,.342])R(4.077+u,2.548,7.032,4.077+u,3.187,7.032,.007,steel,5)
   panel('iconic',4.077,2.41,7.032,1.212,.443,PI,red)
   card('iconic',4.077,2.41,7.076,1.212,.443,0)
   for(let i of [2,4,6,8]){
     const z=1.49+2.608*i+.22
     for(let j=0;j<3;j++){
       B(2.738,1.014+.642*j,z,.239,.539,.234,0x8f7260)
       card('wall'+((i+j)%7),2.738,1.008+.642*j,z-.124,.234,.524,PI)
     }
   }
 }
 function cooler(){
   // Drinks cooler, stacked cans and the old wall clock.
   B(-4,1.248,25.581,1.891,2.46,5.452,slate)
   for(let i=0;i<5;i++){
     let z=23.48+1.041*i
     card('shop3',-3.031,1.174,z,.998,1.932,H)
     B(-2.998,1.198,z-.487,.044,2.1,.034,chrome)
     B(-2.948,1.114,z-.405,.04,.617,.033,chrome)
   }
   panel('n5',-3.018,2.341,25.365,1.396,.319,H)
   card('time',-1.94,2.541,9.379,.639,.639,H)
   ring(-1.92,2.541,9.379,.316,.029,slate,H)
   pole(-1.888,2.541,9.379,-1.888,2.682,9.559,.016,iron)
   pole(-1.885,2.541,9.379,-1.885,2.577,9.229,.021,iron)
   panel('n0',2.49,2.434,.583,2.919,.664,0)
   B(2.49,2.996,.583,.02,.716,.024,iron)
   panel('exit',0,2.499,.214,.69,.24,0)
   for(let [j,z] of [1.276,3.862,6.448,9.034,11.62].entries()){
     card(['n7','n8','n12','n1','n2'][j],5.258,1.883,z,1.824,.453,-H)
     for(let s of [-1,1])B(5.241,2.32,z+s*.581,.009,.57,.013,steel)
   }
 }


 function apron(w,h,entry,trim,brand){
   B(0,h-.097,0,w,.225,.246,trim)
   B(0,2.241,0,w,.092,.15,trim)
   B(0,2.181,0,w,.025,.134,chrome)
   for(let s of [-1,1]){
     let side=(w-entry)*.5,x=(w+entry)*.25*s
     B(x,.323,0,side,.639,.211,trim)
     B(x,.648,0,side,.046,.251,chrome)
     B(x,.598,0,side,.034,.237,steel)
     if(!near){card('shop0',x,1.44,-.081,side,1.569,PI);continue}
     film(x,1.412,-.003,side,1.59,PI)
     for(let a of [0,.5,1]){
       let u=s*(entry*.5+side*a)
       B(u,h*.5,0,a===1?.214:.086,h,.166,trim)
       B(u,h*.5,-.088,.032,h,.021,steel)
     }
     // The glazed entrance leaves are folded inward against both jambs.
     B(s*entry*.5,1.069,.82,.082,2.12,.081,trim)
     for(let y of [.162,.934,2.12])B(s*entry*.5,y,.438,.078,y<.3?.243:.065,.81,trim)
     film(s*entry*.5,1.304,.437,.813,1.671,H)
     B(s*(entry*.5-.074),1.085,.689,.039,.41,.048,chrome)
     B(x,.34,-.112,side*.88,.398,.016,slate)
     B(x,.34,-.128,side*.851,.364,.021,trim)
   }
   if(near)film(0,(h+2.21)*.5,0,w,h-2.21,PI)
   panel(brand,0,2.517,-.072,entry*.871,.364)
 }
 function loading(z,w,h,t){
   B(5.365,h/2,z,.102,h,w,t)
   for(let s of [-1,1])B(5.441,h/2,z+w/2*s,.2,h,.14,slate)
   B(5.471,h,z,.35,.29,w+.24,t)
   for(let u=.08;u<h-.14;u+=.076)P(5.422,u,z,w-.118,.016,slate,H)
   B(5.469,.106,z,.114,.11,w,slate)
   if(w>4)k.add(new T.PlaneGeometry(w-.107,h-.19).rotateY(H).translate(5.419,h*.5,z),M.painted)
   else panel('caution',5.46,1.69,z,.816,.287,H)
 }
 function parklet(){
   // Curb dining bay, open on the pavement side.
   B(9.416,-.056,17.52,2.64,.214,12.33,oak)
   for(let j=0;j<5;j++){
     let z=12.63+j*2.456
     for(let x of [8.213,10.57]){
       B(x,1.249,z-1.209,.099,2.44,.09,walnut)
       B(x,2.337,z,.147,.139,2.507,walnut)
     }
     for(let i=0;i<8;i++)B(9.388,2.532,z-1.084+i*.309,2.719,.054,.311,i%2?wine:cream,0,0,-.105)
     for(let x of [8.056,10.731])B(x,x<9?2.555:2.245,z,.057,.258,2.446,wine)
     for(let y=.156;y<.893;y+=.161)B(10.59,y,z,.079,.144,2.453,oak)
     B(10.59,.919,z,.181,.079,2.447,walnut)
     B(9.314,.796,z,.969,.086,.736,walnut)
     B(9.316,.423,z,.133,.719,.147,iron)
     for(let s of [-1,1]){
       B(9.318,.493,z+s*.66,1.154,.099,.328,oak)
       for(let x of [8.91,9.71])B(x,.249,z+s*.66,.085,.412,.223,iron)
     }
     bulb(9.53,2.288,z,.083)
   }
   for(let z of [11.4,23.618]){
     B(9.416,.427,z,2.586,.76,.438,walnut)
     for(let i=0;i<16;i++)oval(8.25+2.33*r(),.79,z,.13,.12+r()*.357,.18,r()<.5?0x3d5528:0x637448)
   }
   panel('famous',9.382,.411,11.155,1.883,.456)
 }
 function katz(points){
   shell(points,5.061,0x904634,new Map([[3,3.05],[4,3.05]]),true)
   B(.021,5.067,0,10.786,.132,.27,0x56483f)
   B(5.33,5.072,19,.263,.135,38.15,0x56483f)
   // The blade is a four-sided light box with five individual returns.
   const tower=4.572,height=6.31,sill=4.114
   B(tower,sill+height*.5,-.778,1.321,height,1.321,0x4d3a2c)
   if(lod===2)return
   for(const side of [0,H,PI,-H])G(tower,0,-.778,side,()=>{
     card('blade',0,sill+height*.5,.665,1.242,height-.035)
     for(let i=0;i<=5;i++)B(0,sill+i*height/5,.674,1.364,.077,.051,0x75574a)
     for(let s of [-1,1])B(.633*s,sill+height*.5,.671,.046,height,.069,0x807668)
   })
   for(const [x,z] of [[-2.861,2.16],[4.472,9.23],[.331,7.114]]){
     R(tower,9.943,-.354,x,5.091,z,.026,steel,5)
     B(x,5.173,z,.225,.229,.248,iron)
   }
   B(tower,4.768,.259,.214,1.701,.225,slate)
   for(let [x,z,t,w] of [[0,-.203,PI,10.708],[5.431,4.198,H,8.506]]){
     G(x,0,z,t,()=>{
       B(0,3.986,.041,w,.932,.201,0x472724)
       B(0,3.982,.197,w-.036,.79,.244,iron)
       card('marquee',0,3.983,.328,w-.089,.752)
       B(0,3.526,.116,w,.081,.427,iron)
       B(0,3.194,.032,w,.575,.146,steel)
       B(0,2.916,.195,w,.163,.412,chrome)
       if(!near)return
       for(let i=0;i<8;i++){
         const u=(i-3.5)*w/8
         B(u,3.216,.119,w/8-.047,.452,.049,i%2===0?0x9d9e99:0xabaaa5)
         B(u-w/16+.021,3.208,.153,.026,.473,.054,iron)
         B(u,2.802,.063,w/8-.197,.054,.073,M.lit)
       }
       for(let i=-2;i<=2;i++){
         const u=i*w*.202
         R(u,4.666,-.17,u,4.722,.714,.031,iron,6)
         R(u,4.725,.709,u,4.619,.714,.046,slate,7)
         B(u,4.581,.705,.23,.123,.226,iron,0,.31)
         B(u,4.514,.68,.211,.022,.186,M.lit,0,.31)
       }
     })
   }
   B(5.39,4.011,13.397,.277,1.132,9.907,0x44382e)
   card('side',5.537,4.011,13.397,9.82,1.061,H)
   // Keep the original center portal aligned to the directory. The other
   // glass leaves open on the eastern, Ludlow Street side of the frontage.
   for(const [a,b] of [[-5.294,-.969],[.969,2.913],[4.737,5.32]]){
     const w=b-a,x=(a+b)*.5
     B(x,.331,0,w,.694,.173,0x676969)
     B(x,.649,-.068,w,.065,.169,chrome)
     B(x,2.647,0,w,.53,.218,steel)
     for(let i=0,n=Math.max(1,Math.round(w/1.616));i<n;i++){
       const X=a+w*(i+.5)/n
       B(X,.325,-.093,w/n-.099,.526,.071,0x959589)
       B(X,1.491,-.021,w/n-.012,.054,.089,iron)
       B(X-w/(n*2)+.025,1.441,-.049,.081,2.873,.149,0x5d4835)
       if(near)film(X,1.527,-.017,w/n,1.772,PI)
       else card('shop2',X,1.525,-.036,w/n,1.731,PI)
     }
   }
   for(const x of [0,3.825]){
     B(x,2.638,-.027,1.953,.541,.172,steel)
     panel(x?'est':'queue',x,2.643,-.131,1.493,.303)
     for(let s of [-1,1]){
       const u=x+s*.899
       B(u,1.459,-.029,.122,2.945,.246,steel)
       B(u,1.148,.83,.068,2.296,.084,steel)
       for(let y of [.129,.956,2.267])B(u,y,.426,.077,y<.25?.211:.078,.841,chrome)
       if(near)film(u,1.281,.43,.76,1.942,s*H)
       R(u-.07*s,.773,.747,u-.07*s,1.293,.747,.022,gold,7)
     }
     B(x,.017,-.02,1.803,.038,.252,slate)
   }
   for(const [x,id,y,w] of [[-4.537,'n9',1.986,1.21],[-4.537,'n3',1.331,1.271],[-3.117,'n1',1.877,1.27],[-3.117,'n12',1.424,1.19],[-1.674,'n6',1.642,1.052],[1.942,'n2',1.857,1.693],[1.942,'n4',1.388,1.397]])
     panel(id,x,y,-.16,w,.297)
   panel('famous',-3.094,.365,-.178,2.648,.357)
   panel('mail',1.895,.369,-.175,1.448,.36)
   for(let [z,id] of [[1.276,'n2'],[3.862,'n5'],[6.448,'n4'],[9.034,'n3'],[11.62,'n9']]){
     B(5.304,.392,z,.204,.787,2.579,0x634537)
     B(5.311,2.833,z,.21,.532,2.591,iron)
     B(5.311,1.514,z-1.247,.22,3.031,.135,iron)
     B(5.301,2.239,z,.126,.065,2.584,steel)
     B(5.312,.829,z,.221,.116,2.592,chrome)
     if(near)film(5.317,1.63,z,2.566,1.824,H)
     else card('shop2',5.348,1.579,z,2.569,1.855,H)
     panel(id,5.419,1.92,z,1.934,.411,H)
     panel(['n1','n3','n12','n2','n5'][Math.round((z-1.276)/2.586)],5.419,1.389,z,1.881,.379,H)
     B(5.427,.386,z,.065,.601,2.412,0x784a36)
     B(5.381,3.198,z,.15,.436,2.567,steel)
   }
   card('wallAd',5.39,2.271,17.464,8.461,2.831,H)
   panel('room',5.382,3.346,25.821,3.921,.761,H)
   if(!near)return
   B(5.296,1.536,17.409,.109,3.082,8.934,rust)
   B(5.313,1.526,12.944,.235,3.051,.197,iron)
   const sections=[kitchen,()=>tables(0,6),()=>tables(6,11),counter,legacy,
     ...[0,1,2].flatMap(j=>[function sandwiches(){cases(j)},function scales(){cutter(j)}]),cooler,perimeter]
   if(k.phases)k.phases(...sections)
   else for(const section of sections)section()
 }
 function perimeter(){
   for(let x of [-4.31,-3.074,-1.664,1.647,3.139,4.355]){
     B(x,2.83,-.286,.572,.027,.123,M.lit)
     halo(x,2.56,-.225,1.343,1.107,PI)
   }
   for(let z of [4.66,10.1,16,24]){
     B(2.39,5.494,z,1.203,.879,1.24,steel)
     B(2.38,5.967,z,1.357,.066,1.37,slate)
     R(2.327,6.072,z,2.327,6.655,z,.217,steel)
     B(2.328,6.649,z,.609,.111,.609,iron)
     B(3.311,5.463,z,1.818,.397,.481,steel)
   }
   for(let z of [14.21,16.435,18.804,21.086,26.56,34.77]){
     pole(5.311,4.113,z,5.951,4.387,z,.035,iron)
     B(5.943,4.374,z,.274,.078,.384,slate,0,0,.215)
     B(5.943,4.331,z,.231,.027,.322,M.lit,0,0,.215)
     halo(5.483,3.764,z,1.813,1.63,H)
   }
   loading(31.316,4.1,3.315,steel)
   loading(36.172,2.979,2.753,0x988672)
   for(let z of [22.314,26.716,28.726,34.041]){
     R(5.469,.156,z,5.469,4.218,z,.063,slate)
     for(let y=.424;y<4;y+=.781)B(5.44,y,z,.198,.058,.171,steel)
   }
   B(5.403,1.472,24.725,.174,2.906,3.476,iron)
   for(let z of [24.146,25.307]){
     B(5.511,1.136,z,.099,2.272,1.146,walnut)
     card('glass2',5.573,1.467,z,.906,1.162,H)
     B(5.611,1.005,z+.378,.081,.531,.049,gold)
   }
   B(5.786,2.592,24.737,1.082,.094,3.942,wine,0,0,-.234)
   B(6.271,2.312,24.739,.054,.352,3.943,wine)
   card('room',6.302,2.312,24.739,2.735,.321,H)
   B(5.537,1.289,27.792,.372,1.248,1.294,0x666463)
   for(let i=0;i<17;i++)P(5.73,.793+.051*i,27.792,1.116,.022,iron,H)
   for(let z of [28.327,34.256]){
     R(6.11,.024,z,6.11,.86,z,.111,0xe8ac41)
     R(6.11,.682,z,6.11,.738,z,.113,iron)
   }
   B(7.328,-.085,18.952,4.014,.199,38.024,M.flags)
   for(let i=0;i<12;i++){
     const z=1.928+r()*33
     P(6.226+r(),.017,z,.212,.129,i%2?cream:0x6e675a,PI*r(),-H)
     if(i%3===0)shade(5.427,.019,z,1.226,.413+r())
   }
   R(8.761,0,.966,8.761,3.956,.966,.057,slate)
   panel('ludlow',8.761,3.703,.897,1.327,.294)
   card('ludlow',8.761,3.703,.944,1.327,.294,0)
   panel('houston',8.841,3.31,.977,1.57,.304,H)
   card('houston',8.795,3.31,.977,1.57,.304,-H)
   panel('caution',8.699,2.539,.973,.734,.349,-H)
   R(8.934,0,3.076,8.934,.766,3.076,.134,iron,9)
   R(8.934,.723,3.076,8.934,.798,3.076,.175,chrome,11)
   oval(8.934,.807,3.076,.137,.092,.137,steel)
   R(8.729,.482,3.076,9.145,.482,3.076,.085,slate,7)
   parklet()
 }


 function russ(w){
   const X=3.543
   B(0,3.321,-.264,w+.02,1.108,.538,0x104a38)
   B(0,3.318,-.536,w+.008,1.089,.068,0x073326)
   card('rd',0,3.321,-.574,w-.043,1.055,PI)
   const gates=[[-2.668,-.844],[.844,3.489]]
   B(0,2.722,-.13,w,.119,.441,chrome)
   B(0,2.291,-.083,1.643,.134,.136,steel)
   panel('179',0,2.514,-.033,1.281,.256,PI,steel)
   for(let [a,b] of gates){
     const W=b-a,x=(a+b)/2
     B(x,.233,.011,W,.467,.233,steel)
     B(x,.265,-.099,W-.025,.359,.048,chrome)
     B(x,.474,-.074,W,.043,.186,steel)
     if(!near){card('shop3',x,1.581,-.011,W,2.163,PI);continue}
     film(x,1.557,.038,W,2.172,PI)
     for(const X of [a+.081,b-.081]){
       B(X,1.372,-.044,.196,2.72,.194,0xd8d6c8)
       for(let q=-2;q<=2;q++)B(X+q*.036,1.367,-.147,.012,2.665,.036,steel)
     }
     B(x,2.65,-.091,W-.104,.058,.134,M.lit)
     halo(x,2.492,-.232,W*.861,.63,PI)
   }
   B(-3.145,1.371,.03,.918,2.736,.16,0x1c343f)
   B(-3.145,.344,-.073,.793,.556,.076,0x24404d)
   card('glass3',-3.145,1.502,-.065,.741,1.575,PI)
   panel('179',-3.145,2.486,-.069,.721,.211)
   B(-2.827,1.092,-.112,.048,.259,.126,chrome)
   if(!near)return
   const phases=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   phases(windows,provisions,fishmongers,cupboards)
   function windows(){
    for(const s of [-1,1]){
      const x=s<0?-1.756:2.177,d=s<0?1.526:1.823
      const u=.773*s
      B(u,1.118,.773,.058,2.206,.066,chrome)
      for(let y of [.093,.933,2.179])B(u,y,.384,.065,y<.11?.144:.057,.789,chrome)
      R(u-s*.083,.803,.627,u-s*.083,1.288,.627,.021,steel,6)
      film(u,1.219,.381,.727,1.927,H)
      B(x,.451,-.433,d,.069,.459,0x383837)
      for(let j=0;j<19;j++){
        const U=x+(j-9)*d/19
        R(U,.483,-.273,U,.936,-.178,.017,iron,5)
        B(U,.487,-.435,.033,.022,.426,iron)
      }
      B(x,.948,-.184,d+.012,.046,.066,iron)
      for(let v of [-1,1]){
        const U=x+v*(d/2-.069)
        B(U,.246,-.237,.043,.466,.058,iron)
        B(U,.229,-.607,.047,.46,.063,iron)
        B(U,.669,-.43,.059,.048,.458,iron)
        B(U,.545,-.616,.052,.286,.042,iron)
      }
      shade(x,.043,-.384,d*1.33,1.18)
      B(x,.697,.372,d,.478,.619,bone)
      B(x,.941,.371,d+.013,.044,.644,steel)
      B(x,1.925,.151,d-.093,.016,.156,steel)
      for(let n=0;n<2;n++){
        let U=x+(n-.5)*.693
        R(U,2.647,.15,U,1.93,.15,.005,slate,4)
        panel(s>0?n?'fish':'bagel':n?'lox':'caviar',U,1.803,.176,.599,.237,PI,gold)
      }
      for(let n=0;n<7;n++){
        let u=x+(n-3)*d/7.64
        if(s<0){
          for(let j=0;j<2+(n===2?2:0);j++)tin(u,1.031+j*.134,.251,.093,n+j)
        }else{
          let Y=1.112+.032*(n%4)
          R(u,.964,.282,u,Y,.282,.097,n%2?0x714431:0xdc994c,8)
          R(u,Y,.282,u,Y+.025,.282,.102,0xe5c3a4,8)
          P(u,1.061,.179,.153,.084,bone,PI)
          P(u,1.067,.174,.091,.025,teal,PI)
        }
      }
    }
    B(0,.039,.577,1.484,.018,1.281,0x28443e)
    B(0,.037,-.095,1.491,.028,.223,steel)
   }
   function provisions(){
   // Narrow, tiled appetizing shop, with a pinch at the rear of the lot.
   B(0,-.041,5.433,7.109,.139,10.917,M.terrazzo)
   B(0,3.257,5.447,7.13,.184,10.973,0xfff3e4)
   B(0,1.599,10.718,7.13,3.225,.102,M.ceramic)
   for(let s of [-1,1]){
     B(s*X,1.602,2.615,.129,3.224,5.327,M.ceramic)
     B(s*2.568,1.602,8.005,.161,3.224,5.542,M.ceramic)
     B(s*3.067,1.602,5.223,1.032,3.224,.127,M.ceramic)
     B(s*3.312,.525,2.558,.485,1.04,4.99,steel)
     for(let j=0;j<4;j++){
       let z=.77+1.252*j
       card('shop3',s*3.459,1.705,z,1.229,1.294,-s*H)
       panel((s===-1?['fish','lox','herring','caviar']:['bagel','dairy','bagel','fish'])[j],s*3.175,2.619,z,1.218,.202,-s*H,0xc3b493)
     }
     for(let y of [1.061,1.418,1.826,2.32])B(s*3.261,y,2.616,.445,.041,5.041,chrome)
     for(let j=0;j<3;j++){
       const z=5.988+1.769*j
       B(s*2.224,.523,z,.49,.994,1.739,steel)
       B(s*2.224,1.046,z,.58,.074,1.754,chrome)
       card(j===1?'shop3':'shop1',s*2.476,1.806,z,1.728,1.382,-s*H)
       B(s*2.306,2.521,z,.341,.061,1.744,chrome)
        for(let v=0;v<7;v++){
          let Z=z-.673+.221*v
          G(s*2.127,0,Z,s*H,()=>{
            const count=(v+j)%4
            if(count===0)return
            for(let a=0;a<count;a++)tin(0,1.148+.136*a,0,.094,(v<3?j:j+1))
          })
        }
     }
     panel(s<0?'lox':'bagel',s*2.275,2.691,7.368,2.351,.342,-s*H,teal)
     for(let i=0;i<6;i++){
       let z=1.109+i*1.571
       R(s*.997,3.15,z,s*.997,2.649,z,.017,steel)
       R(s*.997,2.653,z,s*.997,2.563,z,.087,chrome)
       bulb(s*.997,2.468,z,.151)
       halo(s*.997,2.456,z,.863,.919,PI)
       k.add(new T.PlaneGeometry(2.716,2.58).rotateX(-H).translate(s*.997,.038,z),M.glow)
     }
   }
   }
   function cupboards(){
     // The smoked fish and cheese counters have different inventories.
     // Rotate the cylinders on end like the stacked round caviar tins.
     for(const s of [-1,1]){
       B(s*3.119,2.396,2.603,.213,.094,5.03,steel)
       B(s*3.06,2.326,2.603,.119,.024,4.998,M.lit)
       for(let i=0;i<4;i++){
         const z=.772+1.252*i
         B(s*3.123,1.705,z-.618,.143,1.316,.044,0xcccbc2)
         for(let j=0;j<2;j++){
           const y=1.451+j*.414
           if(s<0&&(i===0||i===3)&&j===1){
             for(let a=-2;a<=2;a++){
               const Z=z+a*.236
               R(-3.287,y+.147,Z,-3.017,y+.147,Z,.119,0x356887,11)
               disc(-3.012,y+.147,Z,.116,a%2?0x135f7d:0x345a7e,H)
               disc(-3.007,y+.147,Z,.086,0xc3dce1,H)
               disc(-3.001,y+.147,Z,.068,0x285d8a,H)
               P(-2.994,y+.144,Z,.109,.04,bone,H)
             }
           }else if(i+j!==2){
             G(s*3.169,0,z,-s*H,()=>{
               for(let a=-3;a<=3;a++){
                 const u=a*.155,id=(a+3+i+3*j)%6
                 const color=[0x772a12,0x4b6022,0x946119,0x205b63,0x853613,0xaf6a1d][id]
                 const top=y+.237+.075*(id%2)
                 R(u,y,0,u,top,0,.072,color,7)
                 R(u,top,0,u,top+.024,0,.073,id%2?0xbd9651:chrome,7)
                 P(u,y+.112,.074,.121,.112,0xf1dcb1)
                 P(u,y+.131,.077,.104,.043,id%2?0xbb3923:0x22393e)
               }
             })
           }
         }
         halo(s*2.97,2.202,z,1.584,1.145,-s*H)
       }
       for(let i=0;i<6;i++){
         const z=1.109+i*1.571
         B(s*1.812,3.068,z,.052,.195,1.568,0xd8cdbf)
         B(s*1.812,2.959,z,.148,.041,1.562,0x8b7861)
         B(s*2.216,3.092,z,.141,.158,1.569,0xbba88d)
         R(s*.997,2.399,z,s*.997,2.467,z,.177,M.lit,12)
         R(s*.997,2.379,z,s*.997,2.397,z,.142,0xc0ad86,12)
       }
       B(s*2.575,.792,5.894,.205,.638,.068,0x4a554a)
     }
     // Porcelain scales, paper rolls and the wraps behind each tray.
     for(const [s,z] of [[-1,3.181],[1,3.947]]){
       G(s*1.719,1.263,z,-s*H,()=>{
         B(0,.029,0,.483,.063,.302,bone)
         B(0,.139,0,.31,.186,.236,chrome)
         disc(0,.243,.132,.181,bone)
         ring(0,.243,.132,.181,.014,steel)
         for(let i=-5;i<=5;i++){
           const a=i*.263
           B(.147*Math.sin(a),.243+.147*Math.cos(a),.146,.006,.028,.006,iron,0,0,-a)
         }
         R(0,.223,.158,.059,.366,.158,.007,wine,5)
         B(0,.424,0,.432,.036,.299,steel)
         for(let j=0;j<4;j++)B(-.474+.009*j,.019+j*.024,.011,.339,.022,.249,j%2?bone:0xe6d6b2,.02*j)
       })
     }
     for(let u of [-1,1]){
       for(let a=0;a<3;a++){
         const x=u*1.431+(a-1)*.267
         for(let j=0;j<3-a;j++)tin(x,1.139+j*.139,8.547,.092,a+1)
       }
     }
     B(0,2.479,10.564,3.212,.879,.091,0x322719)
     card('n11',0,2.491,10.511,3.048,.687,PI)
   }
   function fishmongers(){
   foodCase(-1.675,2.041,2.335,0)
   foodCase(-1.675,4.42,2.314,1)
   G(1.615,0,2.543,PI,()=>foodCase(0,0,3.624,2))
   for(let j=0;j<5;j++){
     let x=(j-2)*.623
     card('shop3',x,1.461,10.624,.61,1.353,PI)
   }
   B(0,.496,8.49,4.966,.95,.911,steel)
   B(0,1.008,8.49,4.999,.088,.98,chrome)
   B(0,1.19,8.502,.374,.284,.468,cream)
   B(0,1.339,8.501,.538,.072,.479,chrome)
   B(0,.57,8.022,4.864,.617,.047,teal)
   card('rd',0,.57,7.993,2.199,.49,PI)
   for(let x of [-1.4,1.4]){
     B(x,1.232,8.32,.49,.348,.34,slate)
     B(x,1.252,8.122,.417,.251,.066,iron)
     B(x,1.258,8.083,.314,.133,.017,0x8ca895)
     shade(x,.046,7.634,1.828,.702)
   }
   panel('n14',0,2.733,7.442,1.474,.382)
   B(0,3.036,7.442,.026,.241,.027,steel)
   panel('russtkt',-1.473,1.599,.777,.588,.21,PI,chrome)
   B(-1.452,.876,.691,.039,1.378,.051,steel)
   R(-1.452,1.296,.582,-1.452,1.296,.71,.103,red,11)
   B(-1.449,1.211,.516,.037,.103,.011,bone)
   }
 }
 function upper(h,n,c,w,bays,modern,base,key){
   const dy=(h-base-.51)/(n-1),step=w/bays,trim=modern?slate:key==='179'?bone:cream
   B(0,h-.464,.07,w+.224,.483,.448,modern?iron:trim)
   B(0,h-.168,.173,w+.323,.142,.593,modern?slate:stone)
   B(0,base-.017,.107,w+.114,.22,.371,trim)
   if(!modern&&near){
     for(let j=0;j<2*bays;j++)B((j+.5-bays)*step*.5,h-.533,.286,.147,.684,.211,trim)
   }
   const escape=!modern&&bays>=3&&key!=='177'&&key!=='175'
   for(let i=1;i<n;i++){
     const y=base+dy*(i-.5),wh=dy*(modern?.799:.578),ww=step*(modern?.764:.591)
     if(modern&&i<=5)B(0,y+dy*.453,.082,w,.123,.253,iron)
     for(let j=0;j<bays;j++){
       const x=step*(j+.5-bays*.5),det=near&&(!modern||i<8||j===0)
       card('glass'+Math.floor(r()*8),x,y,.053,ww,wh)
       if(!det)continue
       B(x,y-wh/2,.109,ww+.205,.118,.268,trim)
       B(x,y+wh/2,.079,ww+.153,modern?.08:.186,.205,trim)
       B(x,y+.144,.078,ww,.056,.082,modern?iron:trim)
       B(x,y,.084,.048,wh,.091,modern?iron:slate)
       for(let s of [-1,1])B(x+s*ww/2,y,.06,.074,wh,.14,modern?iron:slate)
       if(!modern&&r()<.193){
         B(x,y-wh*.41,.208,.562,.327,.336,0xc9b89b)
         for(let t=0;t<5;t++)P(x,y-wh*.41+.051*t-.111,.378,.501,.025,slate)
       }
     }
     if(!escape||!near)continue
     const span=step*1.936,y0=y-wh/2-.179,x=bays%2?.5*step:0
     B(x,y0,.555,span,.083,1.118,iron)
     B(x,y0+.913,1.099,span,.043,.053,iron)
     for(let s of [-1,1]){
       B(x+s*span/2,y0+.46,1.09,.044,.917,.046,iron)
       B(x+s*span/2,y0+.917,.552,.061,.047,1.131,iron)
       pole(x+s*span*.423,y0-.812,.028,x+s*span*.423,y0,1.03,.039,iron)
     }
     for(let j=0;j<3;j++)k.add(new T.PlaneGeometry(span/3,.877).translate(x+(j-1)*span/3,y0+.46,1.096),M.rail)
     if(i===n-1)continue
     for(let a of [-.048,.048])pole(x+a*2-1.12,y0,.696,x+a*2+1.135,y0+dy,.696,.044,iron)
     for(let j=0;j<15;j++)B(x+(j/15-.5)*2.26,y0+j*dy/15,.697,.157,.023,.629,iron)
   }
 }
 function store(key,w,base){
   const tint=colors[signs[key][2]][2],span=base-.961,bays=Math.ceil(w/1.782)
   B(0,base-.587,.124,w-.038,.858,.291,tint)
   card(key,0,base-.58,.276,Math.min(w-.14,key==='equinox'?6.429:4.061),.768)
   for(let i=0;i<bays;i++){
     const x=(i+.5-bays/2)*w/bays
     card(key==='177'||key==='209'||key==='pharmacy'?'shop'+(i%3):'glass'+(i%8),x,span/2,.067,w/bays-.044,span)
     if(!near)continue
     B(x+w/bays/2,span/2,.103,.083,span,.181,iron)
     B(x,2.307,.136,w/bays,.071,.119,slate)
     B(x,.165,.116,w/bays,.271,.119,slate)
     if(i===1)B(x+.477,1.063,.233,.032,.639,.103,chrome)
   }
   if(!near)return
   for(let s of [-1,1])B(s*(w*.5-.11),base*.5,.116,.216,base,.257,slate)
   if(key==='177'||key==='209'||key==='185'){
     B(0,2.922,.636,w-.302,.061,1.209,tint,0,.272)
     B(0,2.664,1.186,w-.302,.273,.053,tint)
     if(key==='177'){
       for(let y of [2.57,2.746])B(0,y,1.221,w-.378,.023,.021,0x892e24)
     }else card(key,0,2.667,1.219,Math.min(w-.64,3.424),.249)
   }
 }
 function row(points,[id,h,n,c,...faces]){
   shell(points,h,c,new Map(id===1005546?[[22,3.6]]:[]),false)
   if(lod===2)return
   for(let [a,e,bays,keys] of faces){
     const [x,z]=points[a],[u,v]=points[e],yaw=-Math.atan2(z-v,x-u),w=Math.hypot(u-x,v-z)
     const X=(x+u)*.5,Z=(z+v)*.5,list=keys.split(' '),span=w/list.length
     G(X,0,Z,yaw,()=>{
       let base=n>=10?5.31:3.881
       upper(h,n,c,w,bays,n>=10,base,list[0])
       if(id===1005546){G(0,0,0,PI,()=>russ(w));return}
       for(let [i,key] of list.entries())G((i+.5-list.length/2)*span,0,0,0,()=>store(key,span,base))
     })
   }
   if(id===1090375){
     // The high eastern return faces across the roof of Katz’s. Keep a deep
     // strip against the property line and bronze rails at the upper terraces.
     G(-5.354,0,11.731,H,()=>{
       for(let j=0;j<8;j++)B((j-3.5)*2.933,25.92,.048,.186,38.844,.243,0x362e2a)
       for(let i=0;i<10;i++){
         let Y=7.405+i*4.234
         B(0,Y+1.986,.141,23.431,.126,.229,0x352d27)
         for(let j=0;j<7;j++){
           const x=(j-3)*2.933
           card('glass'+(j*5+3*i)%8,x,Y,.077,2.236,3.019)
           if(!near)continue
           B(x,Y-1.533,.155,2.463,.106,.257,0x79604a)
           B(x,Y+.83,.118,2.272,.085,.158,iron)
           for(let s of [-1,1])B(x+s*.426,Y,.116,.061,3.21,.127,iron)
         }
       }
       B(0,47.71,.077,23.464,.527,.326,iron)
       if(near)for(let i=-3;i<=3;i++){
         k.add(new T.PlaneGeometry(2.889,.891).translate(2.933*i,48.601,-.366),M.rail)
         B(2.933*i,49.064,-.366,2.967,.081,.086,0x8a7560)
       }
     })
   }
   if(id===1005400)G(-6.012,0,38.045,PI,()=>{
     for(let j=0;j<7;j++){
       let x=2.821*(j-3)
       B(x,15.479,.077,.178,21.95,.23,0x706055)
       if(j===0||j===6)continue
       for(let i=0;i<6;i++){
          const y=5.944+i*3.574
          card('glass'+(i+j)%8,x+1.296,y,.109,1.201,1.926)
          if(near){
            B(x+1.296,y-.967,.16,1.357,.138,.266,stone)
            B(x+1.296,y,.146,1.207,.055,.088,slate)
          }
       }
     }
     B(0,26.233,.163,22.177,.257,.351,cream)
   })
 }
 G(b.x,0,b.z,b.ry,()=>{
   const cs=Math.cos(b.ry),sn=Math.sin(b.ry)
   function parcel(item){
     let [id]=item
     const points=b.members[id]?.map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
     if(!points)return
     if(points.at(-1)[0]===points[0][0]&&points.at(-1)[1]===points[0][1])points.pop()
     if(isK)katz(points)
     else row(points,item)
   }
   if(isK)parcel([1005399])
   else if(lod<2&&k.phases){
     // Preserve roof and shop RNG order, including the two large corners.
     const groups=near?street.map(a=>[a]):[street.slice(0,4),street.slice(4,6),street.slice(6)]
     k.phases(...groups.map(items=>function frontage(){items.forEach(parcel)}))
   }else street.forEach(parcel)
 })
}
window.Landmarks||={}
window.Landmarks.katz={phased:true,phaseMid:true,
 ...origin,bins:['1005399'],ignoreBins:['1005399'],w:47,depth:10.65,h:8,
 init(k,b){
   // Index the carved deli. The existing 29 m counter aisles, turnstile,
   // signs and tables are all served by the native walk and block below.
   const src=k.originalPortals?.byBin(1005399)
   if(!src)return
   const ry=b.ry-Math.PI
   ;(k.landmarkRetail??=[]).push({...src,manual:true,landmark:true,
     title:"Katz's Delicatessen",x:b.x,z:b.z,ry,c:Math.cos(ry),s:Math.sin(ry),
     y:k.height(b.x,b.z)+.032,w:9.86,depth:29.42,gap:0,stairs:null,walls:[],
     staff:[{x:2.13,z:-2.353,ry:-.349},{x:3.612,z:-6.547,ry:-1.37},{x:3.656,z:-13.65,ry:-1.69}]})
 },
 build:(k,b,lod)=>build(k,b,lod,true),
 block(x,z){
   if(z<-.33||z>38.15||x< -21.65||x>10.73)return false
   if(x>5.35){
     if(z>11.16&&z<23.91&&x>7.98)return true
     if(x<6.307&&Math.min(Math.abs(z-28.327),Math.abs(z-34.256))<.273)return true
     return Math.hypot(x-8.76,z-.96)<.198||Math.hypot(x-8.93,z-3.07)<.286
   }
   if(x< -5.39)return z>=23.44
   if(z<.265)return Math.abs(x)>.719&&Math.abs(x-3.825)>.696
   if(z<1.044&&[0,3.825].some(t=>Math.abs(Math.abs(x-t)-.89)<.219))return true
   if(x< -5.02||x>4.911||z>29.51)return true
   if(z<2.284&&z>.548&&x<-.921&&x>-4.244)return true
   if(z>.685&&z<3.03&&x< -4.18&&x> -4.769)return true
   if(z>2.668&&z<22.851&&x< -1.735)return true
   if(z>22.851&&z<28.661&&x< -2.792)return true
   if(z>3.082&&z<28.613&&x>.617){
     let row=Math.round((z-1.49)/2.608)
     if(row>0&&row!==9&&Math.abs(z-1.49-row*2.608)<.978&&Math.min(Math.abs(x-1.406),Math.abs(x-4.064))<.757)return true
     return row%2===0&&Math.hypot(x-2.738,z-1.71-row*2.608)<.254
   }
   return false
 },
 walk(x,z){
   if(Math.abs(x)<5.36&&z>-.28&&z<30)return .032
   if(x>5.32&&x<9.33&&z>0&&z<37.9)return .015
 }
}
window.Landmarks.russ={phased:true,phaseMid:true,
 ...origin,bins:street.map(q=>String(q[0])),ignoreBins:['1005546'],w:208,depth:95,h:82,
 // Leave the two dedicated counters at Katz's and Russ & Daughters
 // alone. The fourth bank record here faces the Orchard return.
 init(k,b){
   window.CityDoorCut?.(k,b,this,[1005422,1005547,1005548,1077625].map((id,i)=>({
      id,h:2.887,head:2.642,fascia:false,cutReach:.48,trim:[0x272827,0x463027,0x384130,0x8d2723][i]
   })))
 },
 build:(k,b,lod)=>build(k,b,lod,false),
 block(x,z){
   const a=Math.abs(x-rX)
   if(a>3.63||z<-.972||z>25.163)return false
   if(z<-.011)return a>.642&&(z>-.358||a>1.073&&a<3.33)
   if(z>7.652||a>3.293||z>4.841&&a>2.291)return true
   return z>.217&&z<(x<rX?5.648:4.421)&&a>1.013
 },
 walk(x,z){if(Math.abs(x-rX)<3.61&&z>-.433&&z<8)return .028}
}
})()
