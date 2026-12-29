'use strict'
// Orchard Street south of Delancey. Facade indices use each NYC BIN ring
// directly. All elevations are relative to the local street plateau.
;(()=>{
const PI=Math.PI,H=PI/2,bone=0xe4d5bb,cream=0xc4ad8a,stone=0x927d69,iron=0x202223,slate=0x414345,
      rust=0x7b3e29,oak=0x784327,walnut=0x553121,pine=0xa86b38,gold=0xbe8c40,red=0xb13626,teal=0x215048
// BIN, roof (m), storeys, brick, [vertex A, vertex B, bays, shop divisions,
// iron escape]. Shop keys appear left to right seen from the street.
const row=[
 [1005471,16.78,5,0x9c4734,[3,5,10,'visitor',iron],[1,3,7,'shop',iron]],
 [1005472,20.79,5,0x9d5c41,[8,9,4,'101',slate]],
 [1005473,16.86,5,0x8f402e,[3,4,4,'99',iron]],
 [1005474,16.87,5,0xac5138,[0,1,4,'97',iron]],
 [1005475,15.83,5,0xb06548,[2,4,4,'95 95a',slate]],
 [1005476,17.96,5,0xbc9570,[0,1,3,'93',iron]],
 [1079706,18.41,6,0x9b5339,[0,1,8,'87 89 91',iron],[1,2,3,'260']],
 [1005288,14.76,4,0xc69f79,[2,3,7,'102 104',slate],[3,0,10,'85 87d 89d']],
 [1005287,29.2,8,0x934731,[4,6,4,'100']],
 [1005286,17.22,5,0x9d573f,[4,5,4,'98',iron]],
 [1005285,17.45,5,0x8f412d,[2,3,4,'96',iron]],
 [1005284,17.41,5,0xb77a58,[3,4,3,'94',iron]],
 [1005298,21.24,6,0xc8b695,[13,15,12,'88 90 92',iron],[12,13,4,'256',iron]]
]
const entry=new Set(['97','visitor','93','100'])
const shops={
 visitor:['TENEMENT MUSEUM','103   ORCHARD  STREET','a'],
 shop:['TENEMENT MUSEUM','BOOKS   •   GIFTS   •   TICKETS','a'],
 101:['CONGEE VILLAGE','101   •   ORCHARD STREET','b'],
 99:['99','O R C H A R D    S T R E E T','d'],
 97:['9 7','ORCHARD ST.','c'],
 '95a':['SWAN TILE','TILE  AND  STONE','d'],
 95:['il laboratorio del gelato','ICE  CREAM    /    SORBET','e'],
 93:['BIG BUD PRESS','LOS ANGELES    •    NEW YORK','f'],
 91:['ORCHARD','VINTAGE     •    CLOTHING','d'],
 89:['LOWER EAST SIDE','TAILOR    •    ALTERATIONS','j'],
 87:['87   ORCHARD','NEW YORK','c'],
 260:['260','BROOME  ST','e'],
 102:['102','ORCHARD  STREET','c'],
 104:['DELANCEY','LEATHER    •    TRAVEL','k'],
 85:['CONBUD','85  DELANCEY  STREET','a'],
 '87d':['87','DELANCEY ST','e'],
 '89d':['NEW YORK','LEATHER  GOODS','k'],
 100:['BLUE MOON HOTEL','100   •   ORCHARD STREET','g'],
 98:['Z E M E T A','NEW YORK','d'],
 96:['PRESENT MOMENTZ','96  ORCHARD   STREET','a'],
 94:['MICHELE OLIVIERI','NEW YORK     •     MILANO','k'],
 92:['92 ORCHARD','NEW YORK','c'],
 90:['Tictail','MARKET','e'],
 88:['BROOME','ART    •    DESIGN','a'],
 256:['256','BROOME  STREET','e'],
 hats:['FELTLY   HATS','9 7','j'],
 guide:['97 Orchard','TENEMENT MUSEUM','a'],
 lobby:['Tickets  &  tours','TENEMENT MUSEUM','a'],
 street:['ORCHARD  ST','','h'],
 cross:['BROOME  ST','','h'],
 stairs:['EXIT','','b'],
 gifts:['Museum Shop','BOOKS    &    GIFTS','a']
}
const colors={
 a:['#24282a','#f9f0df',0x272627],b:['#88261f','#ffe5ac',red],
 c:['#553f31','#edd2a8',walnut],d:['#d0d0c9','#282723',0x8d877c],
 e:['#e8e1d3','#302f2c',bone],f:['#ffd34c','#b52718',0xef7119],
 g:['#1d3444','#e3ba6c',0x253442],h:['#235946','#fff6e5',teal],
 j:['#ecdb9a','#311e10',pine],k:['#282122','#ebc58b',iron]
}
function surfaces(k){
 const {T,tex}=k,r=k.rng(927547),rect={}
 const sheet=tex(2048,2048,c=>{
   const write=(s,x,y,w,size,color,font='Georgia',weight='bold')=>{
     c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
   }
   function cell(id,x,y,w,h,draw){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     rect[id]=[x+2,y+2,w-4,h-4];draw();c.restore()
   }
   let j=0
   for(let [id,[title,sub,p]] of Object.entries(shops)){
     const u=j%4*512,v=(j>>2)*104;j++
     if(id==='stairs'){
       // Share one atlas slot between the short exit plaque and café.
       cell(id,u,v,172,104,()=>{
          c.fillStyle='#842e24';c.fillRect(0,0,172,104)
          write('EXIT',86,53,149,63,'#ffeacf','Arial')
       })
       cell('dreams',u+172,v,340,104,()=>{
          c.fillStyle='#1d3444';c.fillRect(0,0,340,104)
          c.strokeStyle='#c9a361';c.lineWidth=3;c.strokeRect(6,6,328,92)
          write('Sweet Dreams Café',170,47,307,33,'#ffecbf')
          write('1 0 0    O R C H A R D',170,79,284,16,'#f3ce89','Arial')
       })
       continue
     }
     cell(id,u,v,512,104,()=>{
       const [bg,fg]=colors[p]
       c.fillStyle=bg;c.fillRect(0,0,512,104)
       if(['g','j','c','k'].includes(p)){
         c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(7,7,498,90)
       }
       const solo=id==='visitor'||id==='shop'||!sub
       write(title,256,solo?54:41,478,solo?73:58,fg,['c','g','j','k'].includes(p)?'Georgia':'Arial',p==='f'?'900':'bold')
       if(!solo)write(sub,256,81,456,22,fg,'Arial')
     })
   }
   for(let i=0;i<16;i++)cell('glass'+i,i%4*256,848+(i>>2)*300,256,300,()=>{
     const sky=c.createLinearGradient(0,0,0,300)
     sky.addColorStop(0,'#525f67');sky.addColorStop(.64,'#2b302e');sky.addColorStop(1,'#15191c')
     c.fillStyle=sky;c.fillRect(0,0,256,300)
     if(i<5){
       let h=56+201*r()
       c.fillStyle=['#b9aa94','#786652','#8a7968','#b59a78','#d3c39d'][i];c.fillRect(0,0,256,h)
       for(let y=0;y<h;y+=6){c.fillStyle='#241b1562';c.fillRect(0,y,256,2)}
     }else if(i<8){
       for(let x=0;x<256;x+=4){
          let t=Math.abs(x-128)/128
          c.fillStyle='rgba(232,217,187,'+(.36+.19*Math.cos(x*.47))+')'
          c.fillRect(x,0,4,38+331*t*t)
       }
     }else if(i>=9){
       c.fillStyle='#433528';c.fillRect(0,0,256,300)
       c.fillStyle='#f6dc9b';c.fillRect(9,14,238,4)
       if(i<=11){
         const hues=['#423323','#732f23','#b88752','#232c38','#bf9e7a','#958682','#304647']
         c.fillStyle='#8d744f';c.fillRect(0,62,256,4);c.fillRect(0,267,256,5)
         for(let j=0;j<11;j++){
           let x=j*24;c.fillStyle='#c6b19d';c.fillRect(x,59,3,28)
           c.fillStyle=hues[r()*7|0];c.fillRect(x-14,83,33,120+43*r())
           c.fillStyle='#1e171768';c.fillRect(x-11,98,6,86)
           c.fillStyle='#d5bf94';c.fillRect(x+8,119,6,14)
         }
       }else if(i===12){
         for(let y=16;y<280;y+=64)for(let x=0;x<256;x+=11){
            let h=29+r()*28
            c.fillStyle=['#8b3020','#ced7c7','#a88160','#994931','#727d82'][r()*5|0]
            c.fillRect(x,y+58-h,10,h);c.fillStyle='#fcdfb8';c.fillRect(x+1,y+61-h,8,5)
            c.fillStyle='#1b1617';c.fillRect(x,y+57,13,7)
         }
       }else{
         for(let y=42;y<286;y+=50){
           c.fillStyle='#967258';c.fillRect(0,y+36,256,4)
           for(let x=0;x<246;x+=33){
             c.fillStyle=['#8c4b2b','#b38d68','#3e5251','#cfa676','#904938'][r()*5|0]
             c.fillRect(x,y+13,30,23);c.fillStyle='#ebd2ae';c.fillRect(x+8,y+22,13,5)
           }
         }
       }
     }
     c.transform(1,-.097,0,1,0,14)
     c.fillStyle='#b58b773d';c.fillRect(0,0,256,197)
     c.fillStyle='#32211d5c';for(let x=-4;x<256;x+=56)for(let y=0;y<198;y+=78)c.fillRect(x,y,26,43)
     c.fillStyle='#bcc4b626';c.fillRect(0,193,256,86)
   })
   for(let n=0;n<4;n++)cell('print'+n,1024+n%2*512,848+(n>>1)*600,512,600,()=>{
     const bg=['#9d342a','#dfc58d','#273339','#265752'][n],fg=n===1?'#392d25':'#ead8b6'
     c.fillStyle=bg;c.fillRect(0,0,512,600)
     write(['TENEMENT','NEW YORK','ORCHARD ST.','LOWER EAST SIDE'][n],256,53,445,68,fg)
     write(['MUSEUM','CITY  STORIES','1863      –      1935','NEW YORK'][n],256,117,438,54,fg)
     c.fillStyle=fg;c.fillRect(26,159,460,369)
     for(let i=0;i<4;i++){
       let x=42+i*109,y=183+92*r()
       c.fillStyle=bg;c.fillRect(x,y,102,528-y);c.fillRect(x-4,y-5,110,14)
       for(let j=0;j<3;j++)for(let s=0;s<5;s++){
         c.fillStyle=fg;c.fillRect(x+10+27*j,y+20+52*s,15,32)
       }
       c.strokeStyle=fg;c.lineWidth=4
       for(let j=0;j<4;j++){
         c.beginPath();c.moveTo(x+11,y+57+j*52);c.lineTo(x+79,y+57+j*52)
         c.lineTo(x+10,y+109+j*52);c.stroke()
       }
     }
     write(['103 ORCHARD STREET','LOWER EAST SIDE','TENEMENT  MUSEUM','TENEMENT  MUSEUM'][n],256,564,438,33,fg,'Arial')
   })
 })
 const tile=(s,fn)=>{
   const t=tex(s,s,fn);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 const masonry=tile(512,(c,w,h)=>{
    let data=c.createImageData(w,h),d=data.data
    const bricks=Array.from({length:32*12},()=>202+51*r())
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
      const u=(12*x/w+((y&16)?.5:0))%12
      const b=(y%16===1||u%1<.03?166:y%16===0?231:bricks[(y>>4)*12+Math.floor(u)])+(r()-.5)*28
      d[i++]=b;d[i++]=b-5;d[i++]=b-11;d[i++]=255
    }
    c.putImageData(data,0,0)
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
 const mat=(map,opts)=>new T.MeshStandardMaterial({map,roughness:.85,...opts})
 // Continuous charcoal streetscape across the 97 Orchard display cases.
 const engraving=tex(1024,384,c=>{
    const q=k.rng(91716)
    c.fillStyle='#d6cbad';c.fillRect(0,0,1024,384)
    c.fillStyle='#80786c';c.fillRect(0,288,1024,96)
    for(let j=0;j<2;j++){
      c.save();c.translate(j*512,0)
      c.beginPath();c.rect(0,0,512,384);c.clip()
      for(let i=0;i<11;i++){
        c.save()
        const side=i%2===0?-1:1,s=.104*Math.pow(1.34,Math.floor(i/2)+2)
        c.translate(262+176*s*side,254+67*s)
        c.transform(side*s,0,0,s,0,0)
        c.fillStyle='#3e3b33';c.fillRect(0,-438,142,443)
        c.fillStyle=i%3===0?'#aa9f88':'#766d5d';c.fillRect(5,-434,128,433)
        for(let v=0;v<6;v++){
           c.fillStyle='#473e34';c.fillRect(1,-425+70*v,141,6)
           for(let a=0;a<4;a++){
              c.fillStyle=q()<.25?'#b2a68e':'#302b26';c.fillRect(9+a*32,-413+70*v,21,47)
              c.fillStyle='#a09b85';c.fillRect(7+a*32,-389+70*v,26,4)
           }
        }
        c.restore()
      }
      for(let i=0;i<106;i++){
        let x=q()*512,y=267+117*q(),h=9+(y-258)*.762
        c.fillStyle=q()<.68?'#39352f':'#b5a891'
        c.beginPath();c.ellipse(x,y-h,h*.105,h*.142,0,0,PI*2);c.fill()
        c.fillRect(x-h*.193,y-h*1.118,h*.375,h*.045)
        c.fillRect(x-h*.132,y-h*.893,h*.253,h*.697)
        c.fillRect(x-h*.118,y-h*.234,h*.071,h*.234)
        c.fillRect(x+.033*h,y-h*.268,h*.073,h*.267)
      }
      // Shop signs, overhead lines and handcarts across a narrow street.
      c.strokeStyle='#464038'
      for(let i=0;i<7;i++){
        c.beginPath();c.moveTo(0,18+i*8);c.quadraticCurveTo(311,155+i*4,518,10+i*11);c.lineWidth=1;c.stroke()
      }
      for(let g of [-1,1]){
        c.save();c.translate(g<0?54:436,143);c.transform(1,-g*.248,0,1,0,0)
        c.fillStyle='#1d1d1a';c.fillRect(0,-9,57,82)
        c.font='bold 17px Georgia';c.textAlign='center';c.fillStyle='#e9dfc7'
        c.fillText(g<0?'FELT':'DRY',29,14,55);c.fillText(g<0?'HATS':'GOODS',29,36,54)
        c.font='13px Georgia';c.fillText(j?'99':'97',29,58)
        c.restore()
      }
      for(let i=0;i<6;i++){
        let x=i%2?494-i*48:36+i*36,y=362-17*i,s=1.3-i*.134
        c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#494238';c.fillRect(-55,-28,114,25)
        for(let i=0;i<5;i++){c.fillStyle=i%2?'#d1bfa5':'#4a4336';c.fillRect(-55+i*23,-93,23,11)}
        c.fillStyle='#27221c';for(let j of [-1,1]){
          c.fillRect(j*50,-87,3,69);c.beginPath();c.arc(j*36,0,13,0,2*PI);c.lineWidth=2.3;c.stroke()
        }
        for(let n=0;n<47;n++){
          c.fillStyle=n%3?'#d7c8b6':'#74614d';c.beginPath();c.arc(q()*102-49,-27-q()*13,2+3*q(),0,2*PI);c.fill()
        }
        c.restore()
      }
      c.restore()
    }
    for(let i=0;i<12465;i++){
      c.fillStyle=i%2?'#fff7d629':'#191b1859';c.fillRect(q()*1024,q()*384,1+q()*2,1.168)
    }
 })
 const paper=tile(256,c=>{
   c.fillStyle='#dbc7a1';c.fillRect(0,0,256,256)
   for(let i=0;i<256;i+=16){
     c.fillStyle=i%32?'#b8a382':'#fcdfb9';c.fillRect(i,0,1,256)
   }
   for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){
     let x=i*64+32*(j%2),y=j*64
     c.save();c.translate(x,y)
     for(let a=0;a<6;a++){
       c.rotate(PI/3);c.fillStyle=a%2?'#9b644c':'#aa7963'
       c.beginPath();c.ellipse(0,9,4.3,9,0,0,PI*2);c.fill()
       c.fillStyle='#798056';c.beginPath();c.ellipse(8,18,5,8,-.72,0,PI*2);c.fill()
     }
     c.restore()
   }
   for(let i=0;i<10212;i++){c.fillStyle=r()<.5?'#59352521':'#fff3de26';c.fillRect(r()*256,r()*256,1,3)}
 })
 const mosaic=tile(256,c=>{
   c.fillStyle='#665347';c.fillRect(0,0,256,256)
   for(let x=0;x<17;x++)for(let y=0;y<17;y++){
     let edge=x%8===0||y%8===0,flower=Math.abs(x%8-4)+Math.abs(y%8-4)
     c.fillStyle=edge?'#332c29':flower===0?'#b48654':flower===2?'#754039':r()>.5?'#d3be96':'#dcc89e'
     c.fillRect(16*x+1,16*y+1,15,15)
   }
 })
 const tin=tile(256,c=>{
   c.fillStyle='#c6baa2';c.fillRect(0,0,256,256)
   for(let x of [64,192])for(let y of [64,192]){
     c.lineWidth=4;c.strokeStyle='#95866b';c.strokeRect(x-61,y-61,122,122)
     c.save();c.translate(x,y);c.rotate(PI*.25)
     for(let q=0;q<4;q++){
       c.rotate(PI*.5);c.strokeStyle='#e1d7bb';c.strokeRect(2,2,36,36)
       c.strokeStyle='#907954';c.strokeRect(4,4,36,36)
       c.beginPath();c.arc(25,25,12,0,2*PI);c.stroke()
     }
     c.restore()
   }
 })
 // Bobbin lace. Warp-weighted net with a scalloped floral border.
 const lace=tile(256,c=>{
   c.fillStyle='#f5eaca'
   for(let y=0;y<256;y+=7){
     c.fillRect(0,y,256,2)
     for(let x=0;x<256;x+=8)c.fillRect(x+(y%2?0:3),y,1,9)
   }
   for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
     const X=x+(y%128?32:0)
     c.save();c.translate(X,y)
     c.beginPath();c.arc(0,0,6,0,2*PI);c.fill()
     for(let i=0;i<8;i++){
       c.rotate(PI*.25);c.beginPath();c.ellipse(0,13,3,8,0,0,2*PI);c.fill()
       c.fillRect(-1.5,22,3,12)
     }
     c.restore()
   }
   for(let side of [6,249]){
     c.fillRect(side-2,0,4,256)
     for(let y=0;y<256;y+=12){c.beginPath();c.arc(side,y,6.2,0,2*PI);c.fill()}
   }
 })
 // An anonymous sepia family vignette in the style of period cartes de visite.
 const keepsake=tex(192,256,c=>{
    c.fillStyle='#b3824b';c.fillRect(0,0,192,256)
    const ellipse=(x,y,w,h,t)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=t;c.fill()}
    c.fillStyle='#d5c292';c.fillRect(5,5,182,246)
    ellipse(96,122,82,110,'#4c2a1b');c.clip()
    ellipse(96,122,78,106,'#977e62')
    ellipse(99,94,41,56,'#261e19');ellipse(86,105,33,45,'#d5ad7d')
    ellipse(86,67,35,12,'#332420');ellipse(108,143,37,21,'#30241c')
    ellipse(93,224,86,83,'#342922');ellipse(95,211,24,62,'#e4cda8')
    c.fillStyle='#443024';c.fillRect(58,96,17,4);c.fillRect(89,96,17,4);c.fillRect(67,103,6,6);c.fillRect(94,103,6,6)
    ellipse(80,128,13,3,'#774532');ellipse(96,171,22,8,'#40231b')
    const r=k.rng(109);for(let i=0;i<1000;i++){c.fillStyle='#ffdfb21c';c.fillRect(192*r(),256*r(),3,2)}
 })
 return {rect,keepsake:mat(keepsake),sign:mat(sheet,{emissive:0x4b4136,emissiveMap:sheet}),engraving:mat(engraving,{emissiveMap:engraving,emissive:0x706f6d}),pane,glow,contact,
   rail:mat(fret,{side:T.DoubleSide,alphaTest:.44,color:0x202023}),
   brick:mat(masonry,{vertexColors:true}),paper:mat(paper),mosaic:mat(mosaic),tin:mat(tin),
   boards:mat(boards),flags:mat(flags),lace:mat(lace,{side:T.DoubleSide,alphaTest:.41}),
   lit:new T.MeshBasicMaterial({color:0xffde9f})}
}

const walk=[],stairs=1.188,up=4.229
function build(k,b,lod=0){
 const {T,box:B,group:G,plane:P,rod:R}=k,D=H,V=T.Vector3,near=lod===0
 const r=k.rng(96641),roofs=k.rng(1698),M=lod<2?(k.shared.orchard??=surfaces(k)):null
 const card=(id,x,y,z,w,h,yaw=0)=>{
   const [u,v,W,L]=M.rect[id],g=new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+W*uv.getX(i))/2048,1-(v+L*(1-uv.getY(i)))/2048)
   k.add(g,M.sign)
 }
 function film(x,y,z,w,h,yaw=0){k.add(new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z),M.pane)}
 function shade(x,y,z,w,d){k.add(new T.PlaneGeometry(w,d).rotateX(-H).translate(x,y,z),M.contact)}
 function halo(x,y,z,w,d,yaw=0){k.add(new T.PlaneGeometry(w,d).rotateY(yaw).translate(x,y,z),M.glow)}
 function bulb(x,y,z,a){k.add(new T.SphereGeometry(a,7,4).translate(x,y,z),M.lit)}
 function disc(x,y,z,a,m,Y=0){k.add(new T.CircleGeometry(a,24).rotateY(Y).translate(x,y,z),m)}
 function ring(x,y,z,a,t,m,Y=0){k.add(new T.TorusGeometry(a,t,4,a>.5?24:17).rotateY(Y).translate(x,y,z),m)}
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



 function frontBrick(x,y,w,h,c,z=0){
   const wall=new T.PlaneGeometry(w,h).translate(x,y,z),uv=wall.attributes.uv,color=new T.Color(c),cols=[]
   for(let i=0;i<4;i++){
     uv.setXY(i,(x+(uv.getX(i)-.5)*w)/2.59,(y+(uv.getY(i)-.5)*h)/2.59)
     for(let v of color.toArray())cols.push(v*.83)
   }
   wall.setAttribute('color',new T.Float32BufferAttribute(cols,3));k.add(wall,M.brick)
 }
 function upper(id,w,h,n,bays,c,rail){
   const home=id===1005474,visitor=id===1005471,hotel=id===1005287,art=id===1005288
   const pale=id===1005298,sash=art||hotel||visitor?iron:home?walnut:r()>.37?slate:bone
   const base=home?up:visitor?3.961:art?4.11:3.74
   const ledge=home||id===1005473?0x85523d:visitor||pale?0xe0bf91:art?0xb29173:r()<.56?cream:0x8e6552
   const pitch=w/bays,step=(h-base-.51)/(n-1)
   if(home&&near){
     frontBrick(0,4.49,w,.63,c)
     frontBrick(0,6.916,w,.534,c)
     for(let i=0;i<=bays;i++){
       const wid=(i===0||i===bays)?(pitch-1.024)*.5:pitch-1.024
       const x=i===0?-w/2+wid/2:i===bays?w/2-wid/2:pitch*(i-bays/2)
       frontBrick(x,5.727,wid,1.85,c)
     }
   }
   for(let j=0;j<n-1;j++){
     const y=base+step*(j+.498),large=hotel&&j>3
     const width=home?1.024:art?pitch*.81:large?pitch*.817:Math.min(1.21,pitch*(visitor?.554:.598))
     const ht=home?1.88:Math.min(2.47,step*(art?.759:.638))
     if(visitor||hotel||pale||art)B(0,y-ht/2-.137,.079,w,.142,.231,ledge)
     if(near&&visitor){
       for(let i of [-1,1])for(let t=-2;t<=2;t++)B(i*(w/2-.264),y+t*.514,.068,t%2?.42:.553,.461,.184,ledge)
     }
     for(let i=0;i<bays;i++){
       let x=pitch*(i+.5-bays/2),opening=home&&!j&&near
       if(!opening){
         P(x,y,.014,width+.164,ht+.143,0x2d2521)
         card('glass'+(r()*9|0),x,y,.027,width,ht)
       }else film(x,y,.024,width,ht)
       if(!near)continue
       for(let t of [-1,1]){
          if(home||visitor)B(x+t*(width/2+.014),y,.058,.076,ht+.111,.167,sash)
          else P(x+t*(width/2+.014),y,.067,.076,ht+.111,sash)
          P(x,y+t*(ht/2-.016),.065,width,.074,sash)
       }
       if(opening)B(x,y,.069,width,.061,.068,sash)
       else P(x,y,.069,width,.061,sash)
       if(home||visitor||art||large)P(x,y,.061,.032,ht,sash)
       B(x,y-ht/2-.092,.069,width+.34,.131,home?.172:.358,ledge)
       if(home||visitor&&j===2||[1005473,1005284,1005475,1005286].includes(id)){
         // Shallow segmental arch. Its joints follow the radial cut.
         let rise=home?.081:.168
         for(let t=-3;t<=3;t++){
           B(x+t*width*.153,y+ht/2+.108+rise*(1-t*t/12),.066,
               width*.147,.176,home?.102:.226,ledge,0,0,-t*rise*.877)
         }
         if(!home)B(x,y+ht/2+rise+.159,.149,.158,.288,.126,cream)
       }else if(!art){
         B(x,y+ht/2+.115,.09,width+.313,.193,.257,ledge)
         if(visitor||id===1005476)B(x,y+ht/2+.232,.132,width+.442,.076,.339,cream)
       }
       if(!home&&!visitor&&!hotel&&r()<.177){
         B(x,y-ht*.5+.151,.24,.596,.309,.471,0xb5aea2)
         P(x,y-ht*.5+.153,.484,.52,.251,slate)
         for(let p=-2;p<=2;p++)P(x,y-ht*.5+.153+p*.042,.497,.502,.011,bone)
       }
     }
     if(large){
       B(0,y-ht/2,.572,w*.78,.138,1.22,stone)
       P(0,y-ht/2+.549,1.14,w*.776,1.03,M.rail)
       B(0,y-ht/2+1.066,1.143,w*.78,.063,.062,iron)
     }
   }
   const corn=home||visitor||hotel?0x463f35:art?stone:0x534436
   B(0,h-.215,.136,w,.33,.375,corn)
   B(0,h-.042,.145,w+.109,.123,.938,corn)
   if(!near)return
   if(!art){
     B(0,h-.534,.151,w,.079,.494,corn)
     B(0,h-.308,.324,w,.091,.242,home?0x625443:ledge)
     for(let p=0;p<bays*2;p++){
       let x=(p+.5-bays)*pitch*.5
       B(x,h-.389,.365,.161,.504,.239,corn)
       B(x,h-.238,.492,.195,.205,.192,corn)
       if(home||visitor)for(let j=0;j<4;j++)B(x+pitch*(j-1.5)/8,h-.124,.53,.091,.185,.214,corn)
     }
   }
   if(!rail)return
   let loc=bays>6?[-w*.246,w*.235]:[0]
   for(let x of loc)G(x,0,0,0,()=>{
     const span=Math.min(w*.701,home?3.618:pitch*2.15)
     for(let j=0;j<n-1;j++){
       const y=base+step*j+.132
       B(0,y,.601,span,.077,1.155,rail)
       B(0,y+.967,1.153,span,.056,.059,rail)
       if(!home)P(0,y+.477,1.156,span,.971,M.rail)
       else{
         B(0,y+.194,1.154,span,.049,.049,rail)
         for(let i=-12;i<=12;i++)B(i*span/25,y+.512,1.161,.021,.936,.022,rail)
       }
       for(let s of [-1,1]){
         B(s*span*.494,y+.475,1.137,.048,.971,.048,rail)
         P(s*span*.494,y+.475,.581,1.107,.958,M.rail,s*H)
         pole(s*span*.426,y-.599,.021,s*span*.426,y,.984,.056,rail)
       }
       if(j===n-2)continue
       let dx=home?.019:Math.min(1.198,span*.374)*(j%2?1:-1)
       if(home){
         for(let i of [-1,1])B(.834+i*.244,y+step*.5,1.238,.042,step,.063,rail)
       }else{
         for(let d of [.314,.919])pole(-dx,y,d,dx,y+step,d,.07,rail)
         pole(-dx,y+.856,.916,dx,y+step+.856,.916,.047,rail)
         for(let i=0;i<6;i++)P(dx*(i*.4-1),y+step*i*.2+.408,.924,.022,.849,rail)
       }
       for(let t=1;t<11;t++){
         let u=home?.834:dx*(t/5.5-1)
         if(home)B(u,y+step*t/11,1.237,.471,.039,.074,rail)
         else{
           P(u,y+step*t/11,.614,.232,.603,rail,0,-H)
           P(u,y+step*t/11-.025,.614,.232,.603,rail,0,H)
           P(u,y+step*t/11-.012,.916,.232,.027,rail)
         }
       }
     }
   })
 }

 function chair(x,z,yaw){
   G(x,0,z,yaw,()=>{
     B(0,.459,0,.383,.054,.361,walnut)
     for(let i of [-1,1]){
       for(let t of [-1,1])pole(i*.172,.01,t*.162,i*.146,.451,t*.138,.036,walnut)
       B(i*.13,.714,-.136,.042,.514,.038,walnut,0,-.125)
     }
     B(0,.956,-.165,.345,.092,.04,walnut)
     for(let j=-1;j<=1;j++)B(.061*j,.676,-.14,.021,.478,.022,pine,0,-.126)
     shade(0,.007,0,.864,.796)
   })
 }
 function pendant(x,z,y,length=.582){
    B(x,y-length*.5,z,.016,length,.016,iron)
    R(x,y-length-.126,z,x,y-length,z,.046,walnut,8)
    let shade=[[.105,-.176],[.19,-.128],[.184,-.059],[.06,0]].map(v=>new T.Vector2(...v))
    k.add(new T.LatheGeometry(shade,12).translate(x,y-length-.059,z),0xb39261)
    bulb(x,y-length-.25,z,.098)
 }
 function sewing(){
   // Treadle sewing machine, between the two street windows.
   G(1.927,0,-.591,PI,()=>{
     B(0,.771,0,1.241,.066,.498,walnut)
     B(0,.802,0,.762,.029,.359,iron)
     for(let t of [-1,1]){
       for(let i of [-1,1])pole(.447*t,.046,.197*i,.451*t,.754,.116*i,.048,iron)
       ring(t*.448,.427,0,.14,.019,iron,H)
       B(t*.451,.063,0,.052,.069,.521,iron)
       B(.49*t,.681,.016,.229,.119,.419,oak)
       B(.49*t,.678,.247,.056,.039,.066,gold)
     }
     B(0,.263,0,.923,.041,.034,iron)
     B(0,.113,.039,.465,.045,.229,iron,0,.219)
     for(let i=-4;i<=4;i++)B(i*.044,.14,.046,.017,.016,.204,stone,0,.223)
     ring(.369,.387,-.015,.238,.016,iron,H)
     for(let i=0;i<5;i++)B(.369,.387,-.015,.023,.466,.019,iron,0,i*PI/5)
     R(.247,.804,0,.247,1.08,0,.083,iron,12)
     B(.011,1.074,0,.554,.106,.119,iron)
     B(.012,1.064,.06,.46,.018,.013,gold)
     B(-.242,.992,0,.084,.182,.124,iron)
     B(-.242,.884,.03,.011,.13,.011,stone)
     B(-.239,.829,.027,.048,.011,.051,iron)
     ring(.364,1.059,0,.128,.019,iron,H)
     for(let i=0;i<5;i++)B(.363,1.059,0,.017,.264,.012,iron,0,i*PI/5)
     for(let s of [-1,1])pole(.369,.397,.221*s,.365,1.084,.125*s,.01,walnut)
     R(.094,1.101,0,.094,1.211,0,.028,red,9)
     // Bobbins, spools of thread and brass scissors on the oak worktop.
     for(let i=0;i<3;i++){
        const x=-.535+.076*i
        R(x,.804,-.132,x,.908,-.132,.03,[red,teal,walnut][i])
        for(let h of [.808,.913])R(x,h,-.132,x,h+.011,-.132,.039,pine)
     }
     for(let i of [-1,1]){
        pole(.378,.816,.063*i,.548,.816,.027*i,.011,gold)
        k.add(new T.TorusGeometry(.022,.006,4,12).rotateX(-H).translate(.561,.821,.026*i),gold)
     }
     B(-.311,.824,.105,.381,.014,.353,bone)
     B(-.406,.727,.266,.283,.225,.025,bone,0,.12)
     P(-.406,.568,.281,.302,.15,M.lace)
     for(let i=-4;i<5;i++)P(-.406+.029*i,.692,.277,.008,.147,0x939a87)
     shade(0,.006,0,1.82,.883)
   })
   chair(1.596,-1.208,-2.846)
   // The earlier room was entirely open between the sashes. Restore the
   // papered pier, and draw the curtains in at the waist above the sill.
   B(1.946,1.354,-.009,.774,2.715,.108,M.paper)
   B(1.914,.244,-.021,3.539,.472,.111,M.paper)
   B(1.914,2.611,-.021,3.539,.209,.111,M.paper)
   B(1.94,1.811,-.088,.488,.694,.061,walnut)
   P(1.94,1.811,-.125,.409,.621,M.keepsake,PI)
   for(let s of [-1,1]){
     B(1.94+s*.221,1.81,-.133,.029,.786,.039,walnut)
     B(1.94,1.81+s*.323,-.135,.579,.031,.04,oak)
   }
   for(let j of [-1,1]){
     const x=1.946+j*.973
     B(x,1.494,-.041,1.118,.066,.057,pine)
     for(let t of [-1,1]){
       B(x+t*.555,1.486,-.064,.103,2.061,.146,pine)
       B(x,1.492+t*.998,-.054,1.228,.112,.219,pine)
       const g=new T.PlaneGeometry(1,1,8,6),p=g.attributes.position,u=g.attributes.uv
       for(let i=0;i<p.count;i++){
         let h=u.getY(i),v=u.getX(i),flute=Math.abs(h-.312),w=.134+.721*flute
         p.setXYZ(i,x+t*(.557-w*v),.517+h*1.981,-.18-.104*flute-.066*(i%9%2))
         u.setY(i,h*3.616)
       }
       g.computeVertexNormals()
       k.add(g,M.lace);g.dispose()
       B(x+t*.471,1.152,-.254,.196,.047,.037,oak)
     }
     B(x,2.627,-.183,1.378,.063,.064,walnut)
     P(x,2.449,-.303,1.312,.283,M.lace,PI)
     halo(x,2.266,-.145,1.278,1.41,PI)
   }
   // Fireplace and mantle clock against the exterior party wall.
   G(3.447,0,-2.201,-H,()=>{
     B(0,.731,0,1.321,1.462,.442,0x6a452c)
     B(0,.578,.231,.945,1.081,.028,0x231d1b)
     B(0,1.392,.171,1.491,.105,.434,walnut)
     P(0,1.286,.396,1.444,.268,M.lace)
     B(0,.044,.171,1.562,.089,.762,stone)
     for(let i of [-1,1])B(.557*i,.723,.257,.126,1.234,.133,pine)
     for(let t=0;t<5;t++)B(0,.196+t*.069,.28,.894,.033,.051,iron)
     B(0,1.584,.157,.438,.277,.191,walnut)
     disc(0,1.689,.263,.155,walnut)
     disc(0,1.684,.271,.117,bone)
     B(.023,1.714,.283,.011,.092,.013,iron,0,0,-.61)
     B(-.03,1.688,.281,.069,.012,.016,iron)
     for(let i of [-1,1]){
       R(i*.444,1.422,.127,i*.444,1.604,.127,.037,gold)
       B(i*.444,1.686,.127,.024,.18,.023,bone)
     }
   })
   // Peg rail and unfinished garment along the hall wall.
   G(.169,0,-2.069,H,()=>{
     B(0,1.911,0,1.856,.128,.074,walnut)
     for(let i=-3;i<=3;i++)B(.251*i,1.925,.082,.031,.04,.115,gold,0,-.286)
     for(let i of [-1,1]){
       const x=.514*i,tint=i===1?0x657267:0x8e633a
       B(x,1.481,.126,.359,.761,.078,tint)
       for(let j of [-1,1])B(x+.201*j,1.539,.16,.101,.505,.083,tint,0,0,j*.136)
       for(let j=-4;j<5;j++)P(x+j*.039,1.438,.169,.014,.655,0x614930)
       B(x,1.838,.146,.198,.067,.056,bone)
     }
   })
   pendant(1.923,-2.183,2.736,.33)
 }
 function apartment(){
   G(0,up,0,0,()=>{
     B(2.35,-.046,-6.587,3.058,.092,6.124,M.boards)
     B(2.006,-.053,-1.723,3.755,.106,3.666,M.boards)
     B(1.976,2.793,-4.785,3.831,.109,9.571,M.tin)
     B(3.747,1.374,-4.735,.125,2.75,9.526,M.paper)
     B(.061,1.374,-1.725,.144,2.754,3.68,M.paper)
     B(.851,1.373,-5.716,.155,2.754,4.47,M.paper)
     B(2.251,1.374,-9.568,3.307,2.756,.143,M.paper)
     B(2.357,.13,-9.472,3.294,.254,.078,walnut)
     B(3.669,.106,-4.77,.091,.23,9.559,walnut)
     B(3.646,2.622,-4.77,.124,.181,9.559,walnut)
     for(let d of [3.48,6.65]){
        const edge=d<5?.075:.817
        B((edge+1.714)*.5,1.371,-d,1.714-edge,2.742,.126,M.paper)
        B(3.235,1.371,-d,1.047,2.742,.126,M.paper)
        B(2.21,2.42,-d,1.044,.631,.126,M.paper)
        for(let t of [-1,1])B(2.212+t*.514,1.082,-d,.092,2.16,.192,walnut)
        B(2.209,2.125,-d,1.18,.115,.199,walnut)
     }
     for(let t of [-1,1]){
       const z=-8.682+t*.689
       B(.866,1.093,z,.179,2.188,.101,walnut)
       B(.866,1.369,z+t*.13,.132,2.738,.173,M.paper)
     }
     B(.86,2.421,-8.691,.178,.661,1.492,M.paper)
     B(.87,2.101,-8.687,.211,.093,1.546,walnut)
     sewing()
     // Narrow kitchen with coal-fired range, stove pipe, enamel pans and a
     // fold-down shelf. Preserve a straight line between the two doorways.
     G(3.356,0,-4.893,-H,()=>{
       B(0,.461,0,.974,.753,.666,0x31302b)
       B(0,.884,0,1.13,.099,.741,iron)
       B(0,.601,.352,.622,.314,.056,iron)
       B(0,.636,.4,.454,.06,.044,stone)
       for(let t of [-1,1])for(let j of [-1,1])B(.367*t,.109,.27*j,.067,.202,.068,iron)
       R(-.32,.908,-.178,-.32,2.737,-.178,.089,iron,12)
       for(let q=0;q<4;q++)R(-.32,1.12+q*.414,-.178,-.32,1.148+q*.414,-.178,.102,stone,12)
       R(.185,.933,.039,.185,1.107,.039,.176,0x8a9f99,12)
       R(.185,1.101,.039,.185,1.138,.039,.192,iron,12)
       B(.185,1.169,.039,.045,.082,.047,iron)
     })
     B(1.219,.839,-4.993,.595,.061,1.49,pine)
     for(let q=0;q<2;q++){
       B(1.423,.416,-4.414-q*1.17,.056,.838,.062,walnut)
       B(1.069,1.533+q*.421,-5.039,.292,.067,1.676,pine)
       for(let j=0;j<6;j++){
         const z=-4.414-j*.256,h=1.569+q*.421
         R(1.104,h,z,1.104,h+.176,z,.076,[bone,0x526b64,0xc8945b,walnut][(q+j)%4],7)
       }
     }
     pendant(2.176,-5.116,2.717,.287)
     halo(3.656,1.783,-5.062,2.313,2.44,-H)
     // Bedstead, blanket and bedside chest. Historic dimensions guide the
     // rooms, with clearances adjusted to allow the camera to turn.
     B(3.203,.51,-8.177,.798,.21,1.938,bone)
     B(3.202,.63,-7.909,.823,.121,1.413,0x77745b)
     B(3.2,.664,-8.886,.638,.18,.341,0xf2dcbc)
     for(let a of [-1,1]){
       const z=-8.165+a*.991
       for(let i=-3;i<=3;i++)B(3.2+i*.13,.509,z,.027,.958,.039,iron)
       B(3.2,.946,z,.834,.053,.051,iron)
       B(3.2,.432,z,.824,.051,.063,iron)
     }
     B(1.327,.473,-7.259,.664,.919,.653,walnut)
     for(let i=0;i<3;i++){
       B(1.317,.224+i*.277,-7.605,.605,.231,.063,pine)
       B(1.317,.224+i*.277,-7.651,.086,.039,.043,gold)
     }
     B(1.329,.985,-7.266,.729,.111,.712,walnut)
     pendant(2.104,-8.32,2.723,.31)
     halo(2.46,1.628,-9.476,3.092,2.678)
   })
 }

 function homeFront(w){
   const brass=0xbf9552
   // Five street doors at two levels. Fluted store columns and a raised
   // central entry frame the side vitrines.
   B(0,4.127,.092,w,.279,.453,walnut)
   B(0,4.307,.186,w,.118,.625,pine)
   B(0,4.011,.207,w,.086,.472,oak)
   if(!near){
     P(0,1.958,.053,w,4.017,pine)
     card('hats',-2.164,3.436,.091,1.847,.478)
     return
   }
   for(let i=-15;i<=15;i++)B(i*.244,4.139,.361,.107,.145,.126,pine)
   for(let s of [-1,1]){
     const x=2.342*s
     const honey=0xab6634
     B(x,2.054,.076,3.078,4.08,.153,honey)
     P(x,.654,.161,2.634,.852,0x332b22)
     card(s<0?'hats':'guide',x,.653,.186,2.541,.732)
     B(x,1.171,.196,2.908,.086,.316,pine)
     B(x,1.442,.104,2.713,.443,.202,oak)
     B(x,1.753,.192,2.724,.145,.29,pine)
     // Broad uninterrupted exhibit glazing and recessed side panels.
     const art=new T.PlaneGeometry(2.261,1.965).translate(x,2.848,.243)
     let uv=art.attributes.uv
     for(let a=0;a<4;a++)uv.setX(a,(s>0?.5:0)+.002+.496*uv.getX(a))
     k.add(art,M.engraving)
     film(x,2.842,.268,2.237,1.939)
     for(let t of [-1,1]){
       B(x+t*1.18,2.834,.264,.126,2.079,.152,oak)
       P(x+t*1.147,2.854,.347,.018,1.987,brass)
       B(x,2.845+.988*t,.274,2.347,.094,.166,honey)
       B(x+t*.541,1.483,.244,1.032,.341,.064,honey)
       B(x+t*.541,1.484,.287,.937,.226,.036,oak)
       P(x+t*.541,1.483,.312,.842,.157,honey)
     }
     B(x,3.827,.336,2.233,.052,.066,M.lit)
     B(x,3.898,.347,2.537,.127,.231,walnut)
     halo(x,3.711,.53,2.496,.553)
     for(let j of [0,1,2]){
       let u=s*[.809,3.582,3.787][j]
       B(u,2.182,.183,.221,3.813,.311,walnut)
       B(u,2.424,.307,.127,2.903,.167,pine)
       for(let t=-1;t<=1;t++)P(u+t*.031,2.428,.401,.013,2.613,oak)
       B(u,1.087,.283,.264,.133,.314,pine)
       B(u,3.846,.309,.256,.18,.276,pine)
     }
     // Low iron rail surrounding each basement lightwell
     for(let j=0;j<15;j++)B(s*(1.013+j*.183),.526,.933,.021,1.033,.023,iron)
     for(let y of [.166,1.031])B(s*2.298,y,.938,2.647,.035,.052,iron)
     for(let j of [1,3.612])B(s*j,1.033,.513,.046,.051,.89,iron)
   }
   B(0,3.758,.11,1.494,.699,.221,walnut)
   card('97',0,3.737,.231,1.341,.568)
   B(0,3.444,.28,1.766,.139,.489,pine)
   B(0,.591,.486,1.767,1.193,1.005,slate)
   for(let i=0;i<7;i++){
     let h=(i+1)*stairs/7,d=2.798-i*.288
     B(0,h-.081,d,1.687,.162,.307,0x4c4c46)
     B(0,h-.016,d+.1,1.714,.033,.117,stone)
     for(let t of [-1,1]){
       B(t*.858,h*.5,d,.081,h,.323,iron)
       B(t*.798,h+.428,d,.029,.871,.027,iron)
       B(t*.798,h+.47,d-.137,.027,.946,.023,iron)
     }
   }
   for(let s of [-1,1]){
     for(let [d,y] of [[.357,stairs],[1.082,stairs],[2.939,.149]]){
       R(s*.813,y,d,s*.813,y+1.062,d,.057,iron,8)
       B(s*.813,y+1.038,d,.167,.064,.179,iron)
       R(s*.813,y+1.066,d,s*.813,y+1.153,d,.05,iron,8)
     }
     for(let y of [.129,.918]){
       pole(s*.809,y+.108,2.926,s*.809,y+stairs,1.082,.058,iron)
       B(s*.809,y+stairs,.649,.061,.061,.97,iron)
     }
     B(s*.801,2.292,-.389,.08,2.193,.796,pine)
     B(s*.765,2.347,-.388,.041,1.211,.61,0x60462f)
     B(s*.695,2.147,-.679,.102,.281,.04,brass)
   }
   shade(0,.014,2.217,2.793,2.054)
   B(0,stairs-.03,-1.764,1.646,.069,3.59,M.mosaic)
   B(0,up-.099,-1.765,1.655,.191,3.64,M.tin)
   B(0,6.989,-6.372,1.681,.144,6.687,M.tin)
   for(let s of [-1,1]){
     B(s*.869,2.661,-1.741,.115,3.016,3.611,0xbd9961)
     B(s*.829,1.723,-1.682,.061,1.099,3.481,walnut)
     for(let i=0;i<13;i++)B(s*.792,1.728,-.14-i*.261,.041,1.025,.034,oak)
     B(s*.79,2.277,-1.71,.072,.081,3.413,pine)
     B(s*.795,2.247,-1.035,.182,2.131,.112,pine)
     B(s*.764,3.387,-1.023,.235,.287,.236,walnut)
     disc(s*.783,2.883,-2.076,.346,gold,-s*H)
     disc(s*.777,2.883,-2.076,.294,0x4e6865,-s*H)
     G(s*.755,2.883,-2.076,-s*H,()=>{
       disc(-.078,.108,0,.063,0xe1b882)
       for(let i=-4;i<=4;i++){
         const u=i*.058
         P(u,-.079,.012,.059,.261-i*i*.009,0x716345)
         P(u,-.089,.018,.059,.113,0x839186)
       }
       P(.053,-.016,.027,.113,.074,0xd3b383)
       P(.051,.024,.031,.133,.027,0x7c4023)
       P(.069,-.022,.034,.018,.041,walnut)
     })
     halo(s*.747,2.82,-2.017,2.265,2.439,-s*H)
     B(s*.836,4.106,-5.839,.155,5.851,4.902,0xb99a75)
     B(s*.804,2.168,-5.828,.109,1.953,4.823,walnut)
     for(let i=0;i<16;i++){
       let z=-3.598-i*.294,h=1.672+i*.191
       B(s*.77,h,z,.061,.924,.289,walnut)
       B(s*.74,h,z,.03,.761,.239,oak)
     }
     B(s*.836,4.615,-3.504,.189,4.593,.164,pine)
     B(s*.748,4.764,-3.416,.177,4.231,.173,oak)
   }
   // Rounded plaster arch on the line between vestibule and hall.
   for(let i=0;i<19;i++){
     const a=(i+.5)*PI/19
     B(.725*Math.cos(a),3.154+.722*Math.sin(a),-1.032,.162,.156,.125,0xd3b789,0,0,a)
   }
   B(0,3.962,-3.495,1.568,.172,.161,pine)
   pendant(0,-2.161,4.106,.354)
   B(.004,5.606,-9.59,1.911,2.841,.146,0xbfa076)
   B(-.861,5.616,-8.918,.166,2.893,1.679,walnut)
   B(0,up-.076,-8.874,1.697,.152,1.481,M.boards)
   card('print1',-.093,5.819,-9.491,1.19,1.527)
   halo(0,5.703,-9.446,2.031,2.38)
   B(0,5.536,-3.585,1.659,2.911,.164,0xb39169)
   card('stairs',0,5.11,-3.687,.891,.301,PI)
   pendant(0,-8.756,6.889,.257)
   const rise=(up-stairs)/17
   for(let i=0;i<17;i++){
     let d=3.524+(i+.5)*.274,y=stairs+(i+1)*rise
     B(0,y-.091,-d,1.607,.183,.273,walnut)
     B(0,y-.021,-d+.009,1.643,.043,.288,oak)
     B(0,y-.004,-d+.135,1.643,.013,.027,0x82634d)
     B(-.641,y+.443,-d,.063,.884,.063,walnut)
     if(i%2===0){
       B(.633,y+.444,-d,.076,.886,.076,pine)
       B(.634,y+.686,-d,.103,.141,.103,walnut)
     }
   }
   for(let s of [-1,1]){
     pole(s*.641,stairs+.994,-3.532,s*.641,up+.887,-8.165,.096,walnut)
     pole(s*.738,stairs+.19,-3.542,s*.738,up+.107,-8.169,.127,oak)
     for(let [z,y] of [[-3.509,stairs],[-8.132,up]]){
       B(s*.641,y+.487,z,.144,1.034,.144,walnut)
       B(s*.641,y+1.008,z,.183,.079,.184,pine)
       k.add(new T.SphereGeometry(.106,7,4).translate(s*.641,y+1.132,z),walnut)
     }
     halo(s*.738,4.19,-5.675,3.115,3.595,-s*H)
   }
   apartment()
 }

 const covers=[0xaa3722,0xa39981,0x443f37,0x2d5853,0x2c3f67,0xbd8838,0xd5c496,0x478390,0x742823]
 function books(x,z,yaw,redShelf=false){
   const m=redShelf?red:iron
   G(x,0,z,yaw,()=>{
     B(0,1.151,0,1.512,2.302,.101,m)
     for(let i of [-1,1])B(i*.753,1.143,.128,.049,2.306,.314,m)
     for(let j=0;j<6;j++){
       let y=.075+j*.434
       B(0,y,.131,1.512,.057,.35,m)
       if(j===0||j===4)card('glass12',0,y+.224,.201,1.49,.389)
       else if(j<5)for(let i=0;i<15;i++){
          const u=(i-7)*.095,h=.204+r()*.169
          if(i>10&&j===3)continue
          if(i%3===0)B(u,y+.024+h*.5,.164,.045+r()*.042,h,.203,covers[r()*9|0],0,0,-.061)
          else P(u,y+.024+h*.5,.262,.068+r()*.021,h,covers[r()*9|0])
          P(u,y+h-.032,.276,.039,.017,bone)
          P(u,y+h-.058,.276,.025,.038,bone)
       }
     }
     card(redShelf?'print3':'print1',.526,1.594,.21,.311,.376)
     P(0,2.287,.223,1.432,.043,M.lit)
   })
 }
 function garment(x,y,z,yaw,c){
   G(x,y,z,yaw,()=>{
     B(0,-.125,0,.023,.23,.02,iron)
     for(let s of [-1,1]){
       pole(0,-.176,0,.215*s,-.257,0,.021,pine)
       B(s*.217,-.381,0,.119,.256,.085,c,0,0,s*.416)
       B(s*.084,-.249,.057,.068,.118,.028,bone,0,0,-s*.53)
     }
     B(0,-.546,0,.392,.612,.089,c)
     B(.106,-.483,.049,.119,.076,.017,0xe1d4c4)
     P(0,-.533,.057,.015,.454,bone)
   })
 }
 function rack(x,z,yaw,bright=false){
    G(x,0,z,yaw,()=>{
      for(let s of [-1,1]){
        B(s*1.097,.832,0,.041,1.64,.041,iron)
        B(s*1.097,.079,0,.078,.068,.735,iron)
      }
      B(0,1.641,0,2.236,.049,.05,iron)
      for(let j=-6;j<=6;j++){
        const tint=bright?[0xce551f,0xffaa27,0xd8c691,0x69774e,0x27607a,0xaa4670,0x6a2436]:covers
        garment(j*.141,1.642,0,-.962,tint[bright?Math.floor((j+6)*.5):r()*9|0])
      }
      shade(0,.027,0,3.169,1.807)
    })
 }
 function visitorRoom(w){
   let hw=w/2
   B(0,-.047,-5.741,w,.142,11.62,M.boards)
   B(0,3.655,-5.741,w,.127,11.59,M.tin)
   B(0,1.836,-11.483,w,3.672,.183,bone)
   for(let i of [-1,1]){
     B(i*(hw-.104),1.864,-5.739,.206,3.751,11.508,bone)
     for(let j=0;j<5;j++)books(i*(hw-.457),-1.28-j*1.659,-i*H,j%2)
     for(let j of [-1,0,1])card('print'+((j+2)%4),i*(hw-.586),2.913,-6.414-j*2.39,1.122,1.196,-i*H)
     for(let j of [-1,1]){
       G(i*5.793,0,-5.367+j*2.377,0,()=>{
         B(0,.514,0,1.214,.949,1.946,j>0?red:iron)
         B(0,1.014,0,1.362,.082,2.081,pine)
         for(let a of [-1,0,1])for(let u of [-1,1]){
           let x=.319*u,z=a*.603
           for(let k=0;k<3;k++){
             B(x,1.072+.059*k,z,.426,.057,.425,covers[r()*9|0],k*.07)
             P(x,1.070+.059*k,z+.237,.389,.042,bone)
           }
         }
         shade(0,.027,0,3.684,4.123)
       })
     }
     for(let j of [0,1]){
       const x=i*3.018,z=-2.817-j*4.072
       B(x,1.811,z,.353,3.661,.341,slate)
       B(x,.31,z,.486,.591,.468,iron)
       B(x,3.404,z,.552,.29,.534,iron)
       B(x,3.153,z,.432,.187,.43,slate)
       B(x,3.439,-5.728,.227,.228,11.393,iron)
     }
   }
   for(let i=-3;i<=3;i++){
      if(Math.abs(i)>1)books(i*1.672,-11.226,0,i>0)
      else card('print'+(i+1),i*1.263,2.091,-11.329,1.198,1.613)
   }
   B(0,.56,-9.417,4.479,1.085,1.081,red)
   B(0,1.139,-9.417,4.566,.102,1.146,oak)
   card('lobby',0,.738,-8.859,2.924,.527)
   for(let s of [-1,1]){
     B(s*.981,1.271,-9.237,.22,.184,.142,iron)
     B(s*.981,1.551,-9.239,.621,.403,.103,slate,0,-.182)
     card('print'+(s+1),s*1.828,1.456,-9.091,.32,.536)
   }
   B(0,2.677,-8.014,3.159,.588,.082,iron)
   card('gifts',0,2.673,-7.949,3.085,.526)
   for(let i of [-1,1])B(i*1.21,3.186,-8.026,.031,.69,.031,iron)
   G(-4.173,0,-5.325,0,()=>{
     R(0,.024,0,0,.805,0,.161,iron)
     R(0,.757,0,0,.837,0,.866,oak,20)
     for(let i=0;i<6;i++){
       let a=i*PI/3
       B(.528*Math.cos(a),.883,.528*Math.sin(a),.247,.093,.306,covers[i],a)
       G(1.134*Math.sin(a),0,1.134*Math.cos(a),a,()=>{
         B(0,.471,0,.536,.103,.425,red)
         B(0,.721,.214,.53,.523,.061,red)
         for(let s of [-1,1])B(s*.191,.228,0,.068,.452,.258,iron)
       })
     }
   })
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
     const x=3.824*i,z=-1.884-j*3.45
     B(x,3.451,z,2.115,.093,.202,iron)
     P(x,3.399,z,2.027,.155,M.lit,0,-H)
     k.add(new T.PlaneGeometry(4.69,3.021).rotateX(-H).translate(x,.032,z),M.glow)
   }
 }
 function boutique(w,hotel){
   let hw=w/2
   B(0,-.037,-3.787,w,.121,7.659,hotel?M.mosaic:M.boards)
   B(0,3.515,-3.776,w,.153,7.589,M.tin)
   B(0,1.727,-7.553,w,3.522,.136,hotel?M.paper:bone)
   for(let s of [-1,1]){
     B((hw-.107)*s,1.741,-3.737,.168,3.545,7.548,hotel?M.paper:bone)
     if(hotel){
       B((hw-.224)*s,.596,-3.707,.146,1.206,7.42,walnut)
       for(let i=0;i<4;i++){
         const z=-1.144-i*1.581
         B((hw-.223)*s,2.074,z,.104,1.162,.974,gold)
         card('print'+i,s*(hw-.302),2.074,z,.86,1.044,-s*H)
         halo(s*(hw-.311),2.191,z,1.551,1.8,-s*H)
       }
     }else{
       rack(s*(hw-.807),-1.683,-s*H,true)
       rack(s*(hw-.807),-4.291,-s*H,true)
     }
     pendant(1.329*s,-2.585,3.429,.615)
   }
   pendant(0,-5.298,3.445,.621)
   B(0,.524,-6.31,w*.616,1.002,1.008,hotel?walnut:0xd37d36)
   B(0,1.08,-6.31,w*.635,.107,1.119,hotel?oak:bone)
   for(let j=-5;j<=5;j++)B(j*w*.054,.517,-5.764,.063,.944,.061,hotel?pine:bone)
   if(hotel){
      // The hotel's own site lists Sweet Dreams Café at this address.
     // A small pastry display shares the lobby counter and keeps the
     // reception aisle clear. The compact case is an interpretation.
     G(1.818,1.138,-6.124,0,()=>{
       B(0,.024,0,1.172,.044,.504,walnut)
       for(let side of [-1,1])for(let end of [-1,1])B(.568*side,.324,.225*end,.023,.62,.022,gold)
       for(let j=0;j<2;j++){
          let y=.067+.226*j
          B(0,y,0,1.136,.024,.479,gold)
          for(let i=-2;i<=2;i++){
             const x=i*.214
             R(x,y+.016,0,x,y+.065,0,.092,j?0xc58d45:0x804327,8)
             R(x,y+.056,0,x,y+.082,0,.09,j?0xf0d297:0xdca87e,8)
             B(x,y+.094,0,.055,.033,.057,j?0xaa2c18:0x553125,.53)
          }
       }
       film(0,.287,.229,1.115,.409)
       B(0,.586,.004,1.184,.257,.489,walnut)
       P(0,.442,.077,1.119,.258,M.lit,0,H)
       card('dreams',0,.584,.257,1.164,.255)
     })
     card('100',0,2.748,-7.468,3.945,.631)
      for(let i=-4;i<=4;i++)for(let j=0;j<4;j++){
         let x=.405*i,y=1.355+j*.246
         B(x,y,-7.417,.395,.244,.118,walnut)
         P(x,y,-7.353,.362,.209,0x33271c)
         B(x-.035,y+.024,-7.326,.031,.115,.035,gold)
      }
      R(-1.379,1.139,-6.166,-1.379,1.522,-6.166,.042,gold)
      B(-1.379,1.576,-6.146,.43,.189,.219,teal)
      R(.938,1.133,-6.144,.938,1.211,-6.144,.132,iron)
      k.add(new T.SphereGeometry(.096,8,6).translate(.938,1.211,-6.144),gold)
      for(let s of [-1,1])G(s*2.522,0,-2.377,-s*H,()=>{
         B(0,.461,0,1.91,.596,.872,0x763426)
         B(0,.849,-.361,1.963,.869,.314,0x73362b)
         for(let t of [-1,1])B(t*.897,.614,0,.224,.728,.913,walnut)
         for(let i=-4;i<=4;i++)P(i*.176,.989,-.191,.046,.047,gold)
         shade(0,.028,0,2.797,2.147)
      })
   }else{
      card('93',0,2.346,-7.463,3.544,.831)
      for(let i of [-1,1])for(let j=0;j<4;j++)B(.726*i,1.17+j*.078,-6.265,.542,.078,.416,covers[3+j],.04*j)
   }
 }

 function storefront(key,w,pad){
   let t=colors[shops[key][2]][2],open=entry.has(key),hotel=key==='100',museum=key==='visitor'||key==='shop'
   let frame=museum?iron:hotel?walnut:key==='96'?iron:t
   B(0,-.099,pad/2,w,.219,pad,M.flags)
   if(key==='97'){homeFront(w);return}
   const fascia=museum?3.487:3.146
   if(!near){
     B(0,1.809,.151,w,3.716,.189,frame)
     card(key,0,3.09,.276,w*.91,.733)
     return
   }
   const h=museum?3.143:2.751
   const door=museum?2.408:hotel?1.894:w<5?1.278:1.641
   const n=museum?(open?5:3):w>8.5?3:w>5.6?2:1,bay=(w-door-.268)/(2*n)
   if(open){
     if(museum)visitorRoom(w)
     else boutique(w,hotel)
   }
   B(0,fascia,.105,w-.051,.897,.421,frame)
   B(0,fascia+.467,.163,w-.012,.114,.573,iron)
   B(0,fascia-.445,.189,w-.028,.085,.422,hotel?pine:slate)
   for(let s of [-1,1]){
     for(let j=0;j<n;j++){
       const x=(door/2+(j+.5)*bay)*s
       B(x,.168,.137,bay,.336,.279,frame)
       B(x,.359,.166,bay,.087,.374,hotel?pine:stone)
       B(x+s*(bay*.5),h/2,.104,.098,h,.225,frame)
       if(open){
         film(x,h/2+.186,.081,bay,h-.391)
         if(museum){
            if(j===3||j===1)card('print'+(j-(s>0?0:1)),x,1.553,-.106,.891,1.295)
            if(j===0)card('guide',x,1.555,.104,.771,.352)
            P(x,.921,.119,bay,.036,bone)
         }else if(hotel){
            P(x,1.498,.11,.023,2.32,pine)
            for(let i=0;i<4;i++)P(x,.865+.407*i,.132,bay,.029,pine)
         }
       }else{
         const glass=museum?12:key==='95'?13:key==='95a'?15:key==='101'?14:key==='96'?8:9+(j+(s>0?0:1))%3
         card('glass'+glass,x,h/2+.184,.047,bay,h-.347)
         if(key==='96')card(key,x,1.612,.086,bay*.793,.607)
         if(museum&&j===1)card('print'+(s>0?1:0),x,1.711,.089,1.147,1.57)
       }
       B(x,h-.523,.133,bay,.072,.132,frame)
     }
     B(s*(w/2-.093),h/2,.139,.234,h,.376,frame)
     B(s*door/2,h/2,.114,.115,h,.263,frame)
     if(open){
       G(s*door/2,0,.023,-s*1.487,()=>{
         const u=-s*door*.25
         B(u,.103,.034,door/2,.205,.079,frame)
         B(u,2.249,.034,door/2,.119,.079,frame)
         for(let t of [-1,1])B(u+door*.227*t,1.117,.034,.077,2.236,.081,frame)
         film(u,1.197,.041,door*.497,2.053)
         B(u-s*.187,1.106,.128,.04,.468,.083,hotel?gold:stone)
       })
     }else{
       const u=door*.25*s
       card(museum&&s>0?'print1':'glass8',u,1.199,.071,door/2,2.083)
       B(u,.102,.094,door/2,.209,.172,frame)
       B(0,1.283,.151,.047,2.489,.094,frame)
       B(s*.157,1.208,.194,.048,.536,.075,stone)
     }
   }
   B(0,(2.279+h)*.5,.072,door,h-2.278,.149,frame)
   if(museum){
     card(key,0,fascia,.328,w*.673,.804)
     for(let i=-2;i<=2;i++){
       const x=i*w*.184
       pole(x,3.842,.392,x,4.142,.98,.051,iron)
       B(x,4.076,.997,.238,.104,.234,iron,0,-.51)
     }
     if(open){
       B(-3.609,.72,1.101,.906,1.444,.124,red)
       card('print0',-3.609,.756,1.184,.845,1.301)
       B(-3.609,.058,1.098,1.092,.108,.497,iron)
     }
   }else if(hotel){
     B(0,3.304,.21,w,.743,.187,oak)
     card(key,0,3.326,.323,w*.773,.622)
     B(0,2.674,1.01,3.065,.206,1.955,walnut)
     B(0,2.819,1.016,3.312,.111,2.055,pine)
     card(key,0,2.688,2.002,2.913,.184)
     for(let s of [-1,1]){
       pole(s*1.418,2.152,.206,s*1.418,2.641,1.836,.097,walnut)
       R(1.97*s,1.79,.565,1.97*s,2.162,.565,.122,0xffd99b,6)
       B(s*1.97,2.19,.515,.307,.063,.363,iron)
       B(s*1.97,2.17,.32,.064,.053,.44,iron)
     }
     const x=-w*.364
     B(x,5.113,1.045,.087,.084,2.147,iron)
     pole(x,5.103,1.47,x,5.691,.054,.039,iron)
     R(x,4.807,1.408,x,5.114,1.408,.036,iron)
     for(let s of [-1,1]){
       disc(x+s*.038,4.168,1.454,.725,0x253444,s*H)
       ring(x+s*.051,4.168,1.454,.684,.035,gold,s*H)
       disc(x+s*.054,4.267,1.454,.357,0xdebb78,s*H)
       disc(x+s*.067,4.364,1.343,.341,0x253444,s*H)
       card(key,x+s*.081,4.067,1.454,1.26,.312,s*H)
     }
   }else{
     const simple=['96','98','90','95','99','93','101'].includes(key)
     card(key,0,fascia,.327,w*(simple?.718:.943),simple?.539:.737)
     if(key==='101'||key==='99'){
       for(let s of [-1,1]){
         let x=s*(door*.25+w*.25)
         B(x,1.561,.229,(w-door)/2-.13,2.737,.107,slate)
         for(let t=0;t<31;t++)P(x,.263+t*.086,.292,(w-door)/2-.136,.029,0x65645b)
         B(x,2.866,.342,(w-door)/2-.116,.347,.46,iron)
       }
     }else if(!simple){
       const depth=key==='95a'?1.102:1.397
       B(0,2.691,.216+depth/2,w-.188,.076,depth,frame,0,.296)
       B(0,2.38,.197+depth,w-.188,.233,.061,frame)
       card(key,0,2.396,.236+depth,w-.366,.183)
       for(let s of [-1,1])pole(s*(w/2-.281),2.06,.177,s*(w/2-.281),2.476,depth+.161,.035,iron)
     }
     if(['95','98','94','96','93'].includes(key)){
       const x=w*.387
       B(x,4.004,.872,.046,.065,1.835,iron)
       B(x,3.518,1.31,.117,.914,.946,frame)
       for(let s of [-1,1])card(key,x+.068*s,3.524,1.31,.884,.668,s*H)
     }
   }
 }
 function street(){
   function cycle(x,z,a){
     G(x,0,z,a,()=>{
       for(let t of [-1,1]){
         const u=.529*t
         ring(u,.373,0,.331,.027,iron)
         ring(u,.373,0,.295,.014,stone)
         for(let i=0;i<9;i++)B(u,.373,0,.008,.576,.009,stone,0,0,i*PI/9)
         B(u,.391,0,.082,.079,.093,iron)
         pole(u,.382,0,t*.319,.884,0,.029,teal)
       }
       pole(-.53,.38,0,-.017,.358,0,.043,teal)
       pole(-.017,.358,0,.34,.808,0,.047,teal)
       pole(-.017,.358,0,-.306,.971,0,.041,teal)
       pole(-.306,.876,0,.342,.838,0,.043,teal)
       B(-.317,.989,0,.292,.068,.181,iron)
       B(.311,.957,0,.032,.23,.032,iron)
       B(.311,1.069,0,.045,.032,.564,iron)
       ring(-.032,.356,.036,.099,.017,iron)
       shade(0,.004,0,2.37,.751)
     })
   }
   for(let [x,z] of [[-3.985,-23.178],[4.992,-3.97],[-4.172,23.736]]){
     for(let s of [-1,1])R(x,0,z+s*.394,x,.918,z+s*.394,.033,slate)
     R(x,.917,z-.394,x,.917,z+.394,.033,slate)
     cycle(x+.117,z-.093,H-.14)
   }
   for(let [x,z] of [[-4.343,-35.107],[5.359,36.772],[-4.209,17.5]]){
     R(x,-.082,z,x,.926,z,.323,0x28443d,12)
     for(let t=0;t<12;t++)B(x+.313*Math.cos(t*PI/6),.448,z+.313*Math.sin(t*PI/6),.034,.844,.033,iron)
     R(x,.904,z,x,.971,z,.351,iron,12)
     R(x,.967,z,x,.984,z,.251,0x101011,12)
     shade(x,.009,z,1.14,1.113)
   }
   for(let [x,z] of [[-3.91,-11.36],[5.189,19.68]]){
     R(x,-.129,z,x,7.554,z,.093,0x546155,10)
     R(x,-.119,z,x,.77,z,.226,slate,10)
     const side=x<0?1:-1
     pole(x,6.872,z,x+side*1.009,7.806,z,.132,slate)
     B(x+side*1.57,7.807,z,1.211,.146,.341,slate)
     B(x+side*1.876,7.729,z,.634,.046,.326,M.lit)
   }
   B(-4.121,2.036,41.007,.088,4.128,.079,slate)
   B(-4.121,3.803,41.007,1.632,.325,.129,teal)
   B(-4.121,3.483,41.007,.131,.322,1.631,teal)
   for(let t of [-1,1]){
     card('street',-4.121,3.803,41.007+.082*t,1.573,.282,t<0?PI:0)
     card('cross',-4.121+.079*t,3.483,41.007,1.571,.282,t*H)
   }
 }

 if(near)walk.length=0
 G(b.x,0,b.z,b.ry,()=>{
   const cs=Math.cos(b.ry),sn=Math.sin(b.ry)
   for(let [id,h,n,c,...faces] of row){
     if(!b.members[id])continue
     const points=b.members[id].map(([X,Z])=>[(X-b.x)*cs-(Z-b.z)*sn,(Z-b.z)*cs+(X-b.x)*sn])
     if(points.at(-1)[0]===points[0][0]&&points.at(-1)[1]===points[0][1])points.pop()
     const cut=new Map()
     for(let [start,end,,name] of faces)if(entry.has(name)){
       for(let i=start;i!==end;i=(i+1)%points.length)cut.set(i,name==='97'?7.107:name==='visitor'?3.531:3.381)
     }
     shell(points,h,c,cut,false)
     if(lod===2)continue
     for(let [a,e,bays,keys,rail] of faces){
       const [x,z]=points[a],[u,v]=points[e],yaw=-Math.atan2(z-v,x-u),w=Math.hypot(u-x,v-z)
       const X=(x+u)*.5,Z=(z+v)*.5,list=keys.split(' '),span=w/list.length
       const pad=Math.abs(x-u)>Math.abs(z-v)?1.682:X>0?1.76:2.666
       G(X,0,Z,yaw,()=>{
         upper(id,w,h,n,bays,c,rail)
         for(let [i,key] of list.entries()){
           const off=span*(i+.5-list.length/2)
           G(off,0,0,0,()=>storefront(key,span,pad))
           if(near){
             const cs=Math.cos(yaw),sn=Math.sin(yaw)
             walk.push({X:X+off*cs,Z:Z-off*sn,cs,sn,key,pad,span,ring:entry.has(key)?points:null})
           }
         }
       })
     }
   }
   if(near)street()
 })
}
// Mid-stair landing, hatch, entrance and upper-floor apartment have
// non-overlapping plan extents. The stair height is continuous for walking,
// while the modeled tread and nosing retain their full risers.
function house(u,v){
 const d=-v,a=Math.abs(u)
 if(d<0){
   if(v>2.964||a>1.006)return null
   if(a>.687)return false
   return Math.min(stairs,.016+(3.01-v)*stairs/2.011)
 }
 if(d<3.449&&a<.626)return stairs
 if(d>=3.449&&d<8.18&&a<.548)return stairs+(up-stairs)*Math.max(0,(d-3.492)/4.688)
 if(d>=8.18&&d<9.322&&u>-.65&&u<2.611){
    if(Math.abs(u-.862)<.314&&(d<8.314||d>9.108))return false
    return up
 }
 if(u<.312||u>3.452||d<.406||d>9.324)return false
 if(d>=3.346&&u<1.146)return false
 if((Math.abs(d-3.48)<.211||Math.abs(d-6.65)<.219)&&Math.abs(u-2.21)>.376)return false
 if(d>6.685&&(u>2.618||u<1.772&&d<7.773))return false
 if(d>4.072&&d<5.97&&(u<1.671||u>2.755))return false
 if(d<3.267&&d>1.274&&u>2.901)return false
 if(d<1.024&&Math.abs(u-1.927)<.749||Math.hypot(u-1.596,d-1.208)<.331)return false
 return up
}
function room(key,u,v,w){
 if(key==='97')return house(u,v)
 const a=Math.abs(u),d=-v
 if(v>=0){
   if(key==='visitor'&&Math.abs(u+3.609)<.559&&Math.abs(v-1.101)<.334)return false
   return null
 }
 const museum=key==='visitor',hotel=key==='100'
 if(d<(museum?1.322:1.05)&&a>(museum?.998:hotel?.756:.645))return false
 if(museum){
   if(d>11.02||a>w/2-.998)return false
   if(Math.abs(a-3.018)<.389&&(Math.abs(d-2.817)<.376||Math.abs(d-6.889)<.38))return false
   if(Math.abs(a-5.793)<.849&&(Math.abs(d-2.99)<1.163||Math.abs(d-7.744)<1.163))return false
   if(Math.hypot(u+4.173,d-5.325)<1.462||a<2.438&&d>8.711&&d<10.1)return false
 }else{
   if(d>7.221||a>w/2-.377||d>5.548&&d<7.033&&a<w*.338)return false
   if(hotel&&Math.abs(a-2.522)<.754&&Math.abs(d-2.377)<1.152)return false
   if(!hotel&&a>w/2-1.379&&d<5.597)return false
 }
 return .024
}
function query(x,z){
 if(Math.abs(z)>53||Math.abs(x)>44)return null
 for(let {X,Z,cs,sn,key,pad,span,ring} of walk){
   const u=(x-X)*cs-(z-Z)*sn,v=(z-Z)*cs+(x-X)*sn
   if(ring&&(v>0?Math.abs(u)<span/2:CityGeo.contains(ring,x,z))){
     const level=room(key,u,v,span)
     if(level!==null)return level
   }
   if(v>=0&&v<=pad&&Math.abs(u)<span/2)return .011
 }
 return null
}
window.Landmarks||={}
window.Landmarks.orchard={
 bins:row.map(r=>String(r[0])),ignoreBins:row.filter(r=>entry.has(r[4][3])).map(r=>String(r[0])),
 lon:-73.99002516059566,lat:40.7185392181419,north:21.390532016790168,
 w:76,depth:89,h:30,build,
 init(k,b){
   // Use the actual hotel lobby, not a second retail box in the same
   // location. Match the center of the 4–6 elevation in build().
   const src=k.originalPortals?.byBin(1005287),ring=b.members[1005287]
   if(src&&ring?.[6]){
     const [x,z]=ring[4],[u,v]=ring[6],ry=-Math.atan2(z-v,x-u)
     ;(k.landmarkRetail??=[]).push({...src,manual:true,landmark:true,
        name:'BLUE MOON HOTEL',label:'BLUE MOON HOTEL',title:'Blue Moon Hotel',
        kind:'hotel',x:(x+u)*.5,z:(z+v)*.5,ry,c:Math.cos(ry),s:Math.sin(ry),
        y:k.height(b.x,b.z)+.024,w:Math.hypot(u-x,v-z)-.71,
        depth:7.21,gap:0,stairs:null,walls:[],staff:[{x:-.216,z:-7.092}]})
   }
   // Congee Village's bank door is on Allen, across the entire lot
   // from its separate Orchard elevation. #100 Orchard is the hotel's
   // modeled lobby. Keep that independently navigable entrance.
   window.CityDoorCut?.(k,b,this,[
      {id:1005472,h:3.547,head:2.864,trim:0x742821},
      {id:1005285,h:2.69,head:2.445,fascia:false,trim:0x27342c}
   ])
 },
 block(x,z,y){return y<7.09&&query(x,z)===false},
 walk(x,z){const y=query(x,z);if(Number.isFinite(y))return y}
}
})()
