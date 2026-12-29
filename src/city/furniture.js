// NYC curb furniture, static instancing flattened into a small number of tile batches.
// The city loader owns the terrain and passes world-space coordinates. No downloads.
;window.CityFurniture=function CityFurniture(k){
 const entrances=window.CityEntrances?.(k)
 const seating=window.CityBenches?.use?.(k)
 const T=k.T||window.THREE, {cos,sin,PI,hypot,abs,min,max}=Math, H=PI*.5
 const heights=typeof k.height==='function'?(x,z)=>k.height(x,z)||0:()=>0
 function texture(w,h,paint){
    const el=document.createElement('canvas');el.width=w;el.height=h
    paint(el.getContext('2d',k.streamPaint?{willReadFrequently:true}:undefined))
    const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    return t
 }
 const ink='#eeeadd',navy='#172627'
 const font=(c,x,y,w,t,size,color=ink,weight=700)=>{
   c.fillStyle=color;c.font=weight+' '+size+'px Arial';c.textAlign='center';c.fillText(String(t||''),x,y,w)
 }
 const paint=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 // One atlas covers the borough. The bottom strip adds close-up details
 // without splitting regular fixtures into additional draw calls.
 const cells={}
 const atlasH=2048
 const shared=texture(1024,atlasH,c=>{
   let state=8329113
   const rr=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
   function rect(key,x,y,w,h,col,draw){
     cells[key]=[(x+3)/1024,1-(y+h-3)/atlasH,(w-6)/1024,(h-6)/atlasH]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     paint(c,0,0,w,h,col);draw?.();c.restore()
   }
   rect('white',0,0,96,96,'#fff')
   // Letterpress edges and rolled folds of a stack of newsprint.
   rect('pages',0,99,96,103,'#cfc8b2',()=>{
     for(let j=0;j<40;j++)paint(c,1,2.5*j,94,j%4?1:2,j%3?'#988e77':'#ede8d8')
     for(let j=0;j<4;j++)paint(c,18*j+9,0,2,103,'#f3ebcd71')
   })
   rect('park',102,0,266,206,'#eeeee3',()=>{
     const r='#af2030'
     c.strokeStyle=r;c.lineWidth=4;c.strokeRect(7,7,252,192)
     font(c,133,58,235,'NO PARKING',42,r);font(c,133,98,214,'MONDAY – FRIDAY',34,r)
     font(c,133,146,199,'8AM – 6PM',41,r);font(c,133,189,214,'◀━━━━▶',28,r)
   })
   for(let i=0;i<2;i++){
     rect('sort'+i,375+i*138,0,135,134,i?'#147244':'#146aa1',()=>{
       font(c,67,25,112,'RECYCLE',21)
       c.save();c.translate(67,65)
       for(let j=0;j<3;j++){
         c.rotate(2*PI/3)
         paint(c,-19,-25,32,10,ink)
         c.beginPath();c.moveTo(11,-31);c.lineTo(28,-20);c.lineTo(11,-10);c.fill()
       }
       c.restore()
       font(c,67,113,116,i?'MIXED PAPER':'METAL • GLASS',16)
       font(c,67,127,116,i?'PAPER ONLY':'PLASTIC • CARTONS',12)
     })
     rect(i?'parks':'trash',375+i*138,137,135,68,i?'#224234':'#21272a',()=>{
        font(c,67,28,110,i?'NYC PARKS':'TRASH',23,ink,900)
        font(c,67,51,116,i?'KEEP IT CLEAN':'LITTER ONLY',16)
     })
   }
   rect('litter',656,0,366,80,'#174538',()=>font(c,183,56,335,'Keep New York City Clean',37))
   rect('news',656,84,366,114,'#142124',()=>font(c,183,82,332,'NEWSSTAND',69))
   // Shelf artwork is cropped to a row in geometry. The different depths
   // of the cooler, angled press racks and recess supply the parallax.
   const goods=['#962f35','#eddbbd','#bf2929','#29849b','#354965','#a35a25','#1e7554','#dbad34','#713966','#ca5521']
   const pick=()=>goods[rr()*goods.length|0]
   rect('stock',3,216,640,172,'#151813',()=>{
     for(let j=0;j<4;j++){
       for(let i=0;i<29;i++){
         const u=i*22+2,Y=j*43,h=25+rr()*11,y=Y+38-h
         const color=pick()
         paint(c,u,y,20,h,color)
         paint(c,u,y,18,1,ink+'ab');paint(c,u+16,y,4,h,'#05081146')
         paint(c,u+2,y+6,15,6,j===0?'#efdeb0':pick())
         if(j===0)font(c,u+9,y+11,13,['TIME','SUN','ZIP','XTRA','ICE','MINT'][i%6],6,navy)
         else{
           c.fillStyle=pick();c.beginPath();c.arc(u+9,y+17,6,0,2*PI);c.fill()
           paint(c,u+3,y+14,13,2,'#fffadc')
         }
         paint(c,u+1,y+1,3,h-2,'#fffae62e')
         if(i%3===0)paint(c,u+2,Y+38,12,4,'#e4d7b9')
       }
       paint(c,0,37+j*43,640,2,'#b8b4a9')
     }
   })
   rect('books',3,390,313,240,'#181915',()=>{
     for(let i=0;i<6;i++){
       const u=1+i*52,col=pick()
       paint(c,u,4,50,67,col)
       paint(c,u+4,9,39,26,pick())
       c.fillStyle='#e8d8b2';c.beginPath();c.arc(u+28,23,9,0,2*PI);c.fill()
       paint(c,u,9,49,23,'#23170d38')
       font(c,u+26,18,46,['STYLE','ART','NY','JAZZ','GAMES','MODE'][i],13)
       font(c,u+27,47,45,['FALL','CITY','LIFE','LIVE','CUP','DESIGN'][i],12)
       paint(c,u+3,2,1,62,'#ffffff58')
       for(let j=0;j<3;j++)paint(c,u+9,51+j*4,31+9*rr(),2,ink)
     }
     for(let j=0;j<2;j++)for(let i=0;i<3;i++){
       const x=104*i,y=76+j*82
       paint(c,x,y,102,79,((i+j)%3===0)?'#262e36':'#d2cebd')
       const rev=(i+j)%3===0
       if(!rev)paint(c,x+3,y+1,95,17,i?'#bc2221':'#28334c')
       font(c,x+51,y+15,92,['DAILY','POST','THE CITY','NEWS','SPORT','NEW YORK'][j*3+i],16,'#fff',900)
       if(rev){
         font(c,x+50,y+39,96,i?'FINALS':'LOCAL',22,'#eedf88',900)
         font(c,x+50,y+64,96,'TODAY',24,ink,900)
       }else{
         paint(c,x+4,y+22,51,36,pick())
         for(let line=0;line<14;line++)paint(c,x+59,y+21+line*3,30+rr()*10,1.6,navy)
         for(let line=0;line<4;line++)paint(c,x+5,y+61+line*3,43+rr()*8,1.4,'#535550')
       }
       paint(c,x+2,y,2,74,'#ffffff35')
     }
   })
   rect('cold',318,390,178,240,'#1a2426',()=>{
     for(let j=0;j<5;j++)for(let i=0;i<8;i++){
       const X=i*22+2,Y=j*48,col=j===0?'#3196bc':j===1?'#cf3329':j===2?'#24599e':pick()
       paint(c,X+5,Y+5,9,9,j?'#83694b':'#9dbdc5');paint(c,X+4,Y+2,11,5,col)
       paint(c,X,Y+13,19,31,j?'#443333':'#86adb5')
       paint(c,X,Y+19,19,18,col);paint(c,X+2,Y+23,15,9,'#fffff03c')
       font(c,X+10,Y+30,14,['H₂O','COLA','FIZZ','TEA','ICE'][j],7)
       paint(c,X+3,Y+12,3,29,'#fffaf851');paint(c,X+14,Y+13,5,31,'#11091154')
       paint(c,X-2,Y+44,22,2,'#babdb1')
     }
     const gl=c.createLinearGradient(0,0,178,49)
     gl.addColorStop(0,'#ffffff5c');gl.addColorStop(.29,'#f8fafe14');gl.addColorStop(.7,'#b7dbed35');gl.addColorStop(.73,'#efffff0e')
     paint(c,0,0,178,240,gl)
   })
   rect('counter',498,390,145,240,'#153854',()=>{
     paint(c,7,8,131,224,'#e7dfc4');paint(c,9,10,127,51,'#ab321e')
     font(c,73,49,115,'OPEN',39)
     font(c,73,86,108,'Cold Drinks',21,navy)
     font(c,73,110,114,'& Snacks',22,navy)
     paint(c,15,125,115,50,'#1f6644')
     font(c,73,159,108,'ATM',34)
     font(c,73,200,114,'Cards',19,navy)
     font(c,73,220,114,'Accepted',19,navy)
   })
   // Keep the procedural finish sequence independent of the display stock.
   state=943171
   for(let j=0;j<2;j++)rect('poster'+j,652+j*186,211,180,404,j?'#173741':'#ce7752',()=>{
      paint(c,15,24,148,4,ink);font(c,90,62,145,j?'JAZZ':'DESIGN',46)
      font(c,90,85,145,j?'GARDEN SESSIONS':'WEEK',21)
      for(let i=0;i<7;i++){
        c.strokeStyle=i%2?ink:'#fcb75d';c.lineWidth=8
        c.beginPath();c.arc(86,201,17+12*i,i*.45,i*.45+4);c.stroke()
      }
      font(c,90,342,135,'NEW YORK',26);paint(c,17,358,145,2,ink)
      font(c,90,382,128,j?'LIVE ON STAGE':'EXHIBITION',16)
   })
   rect('rules',3,638,229,299,'#ecebe5',()=>{
      const black='#101416'
      c.strokeStyle=black;c.lineWidth=4;c.strokeRect(7,7,215,285)
      for(let i=0;i<3;i++){
        const y=13+65*i
        paint(c,7,y+59,215,3,black)
        paint(c,14,y+2,47,47,black)
        if(!i){
          c.fillStyle=ink;c.beginPath();c.arc(36,y+10,4.9,0,2*PI);c.fill()
          c.strokeStyle=ink;c.lineWidth=5
          for(const line of [[[23,27],[35,18],[50,25]],[[26,42],[39,29],[35,18]],[[39,26],[50,42]]]){
            c.beginPath();for(const p of line)c.lineTo(p[0],p[1]+y);c.stroke()
          }
        }else{
          c.fillStyle='#ee662a';c.beginPath();c.arc(39,y+30,11,0,2*PI);c.fill()
          for(let s=0;s<4;s++)paint(c,28.5+s*5.8,y+9+Math.abs(1-s)*2,4,19,'#ee662a')
          c.beginPath();c.moveTo(31,y+37);c.lineTo(21,y+24);c.lineTo(33,y+30);c.fill()
        }
        font(c,38,y+57,49,['','FLASHING','STEADY'][i],9,black)
        font(c,142,y+(i===2?32:23),147,['START CROSSING',"DON’T START","DON’T CROSS"][i],i===2?22:20,black,900)
        if(i!==2)font(c,142,y+45,146,i?'Finish Crossing If Started':'Watch For Vehicles',16,black,600)
      }
      paint(c,11,209,207,79,black)
      font(c,115,234,194,'PUSH BUTTON',25,ink,900)
      font(c,115,255,194,'TO CROSS',20)
      for(const i of [14,215])bolt(i,282,4)
   })
   rect('rackMark',3,939,229,82,'#949798',()=>{
     for(const dx of [1,-1]){
       const col=dx>0?'#cfd4d1':'#303637'
       c.strokeStyle=col;c.lineWidth=4
       for(const x of [34,99]){
         c.beginPath();c.arc(x,49+dx,18,0,PI*2);c.stroke()
       }
       c.beginPath()
       for(const [x,y] of [[34,49],[49,26],[90,26],[65,49],[34,49],[65,49],[45,15],[39,15],[54,15]])c.lineTo(x,y+dx)
       c.stroke();c.beginPath();c.moveTo(99,49+dx);c.lineTo(85,12+dx);c.lineTo(100,12+dx);c.stroke()
       font(c,170,48+dx,87,'NYC',36,col,900)
       font(c,169,62+dx,87,'CITYRACK',15,col)
     }
   })
   rect('bus',241,638,217,143,'#08458a',()=>{
     font(c,109,81,182,'BUS',74);font(c,109,117,166,'New York City',23)
   })
   rect('schedule',242,790,217,230,'#efeeed',()=>{
      paint(c,12,12,196,36,'#136594')
      for(let i=0;i<14;i++){
        paint(c,14,57+11*i,32,5,'#d7743f')
        paint(c,51,57+11*i,97+51*rr(),6,'#60625d')
      }
   })
   rect('elevator',467,644,270,122,navy,()=>font(c,135,83,225,'↑  Elevator',42))
   rect('grate',467,773,270,247,'#393936',()=>{
     for(let i=0;i<24;i++)paint(c,4,10*i,266,5,'#93928c')
   })
   rect('sub',744,646,277,174,'#040605',()=>{
     paint(c,10,13,255,6,ink);font(c,139,102,248,'Subway',67);font(c,139,144,232,'New York City',23)
   })
   for(const side of [1,2])rect('arrow'+side,744,830+92*(side-1),277,88,'#070a0a',()=>{
      c.save()
      if(side===2){c.translate(277,0);c.scale(-1,1)}
      paint(c,10,17,205,54,ink)
      c.fillStyle=ink;c.beginPath();c.moveTo(210,6);c.lineTo(269,44);c.lineTo(210,82);c.fill();c.restore()
      font(c,side===1?111:166,59,191,'ONE WAY',43,'#090b0b',900)
   })
   function bolt(x,y,r){
     for(const [dy,col] of [[1,'#141510ad'],[-1,'#dddcd3'],[0,'#8b8b7f']]){
       c.fillStyle=col;c.beginPath();c.arc(x,y+dy,r,0,2*PI);c.fill()
     }
     paint(c,x-r*.65,y-1,r*1.3,2,'#313933')
   }
   rect('steel',0,1025,128,204,'#dcdad2',()=>{
      for(let i=0;i<1300;i++)paint(c,rr()*128,rr()*252,rr()*3+.5,rr()*17,i%2?'#44362c12':'#fff9f735')
      for(let i=0;i<110;i++)paint(c,rr()*128,rr()*252,rr()*3,rr()*3,'#31211b42')
      const g=c.createLinearGradient(0,0,0,252)
      g.addColorStop(0,'#33333412');g.addColorStop(.75,'#332b2400');g.addColorStop(1,'#291e1166')
      paint(c,0,0,128,252,g)
   })
   rect('wire',130,1025,271,128,'#19201d',()=>{
      for(let i=-120;i<410;i+=12)for(let s of [-1,1]){
         c.lineWidth=3;c.strokeStyle=s<0?'#4c6455':'#31523b'
         c.beginPath();c.moveTo(i,0);c.lineTo(i+102*s,128);c.stroke()
      }
   })
   rect('ribs',130,1155,271,122,'#353b37',()=>{
      for(let i=0;i<44;i++){
         const x=3+i*6
         paint(c,x,0,1,122,'#777c73');paint(c,x+3,0,3,122,'#151b18')
      }
      for(let y of [5,109])paint(c,0,y,271,5,'#191e1a')
   })
   rect('speaker',404,1025,170,82,'#d69526',()=>{
      for(let y=10;y<76;y+=10)for(let x=11;x<166;x+=9){
        paint(c,x,y,5,5,'#efbd60');paint(c,x,y+1,5,3,'#252423')
      }
   })
   for(let i=0;i<2;i++)rect('push'+i,404+86*i,1110,84,84,'#131616',()=>{
      for(const [r,q] of [[40,'#303436'],[36,'#080909'],[34,'#212421']]){
        c.fillStyle=q;c.beginPath();c.arc(42,42,r,0,2*PI);c.fill()
      }
      if(!i){c.translate(84,0);c.scale(-1,1)}
      for(const [dy,col] of [[-2,'#888c85'],[1,'#0e0f0d'],[0,'#585d56']]){
        paint(c,16,36+dy,29,12,col)
        c.beginPath();c.moveTo(43,24+dy);c.lineTo(68,42+dy);c.lineTo(43,60+dy);c.fill()
      }
   })
   rect('service',404,1199,170,79,ink,()=>{
      paint(c,0,0,170,30,'#194975');font(c,85,24,154,'STREETS',23)
      font(c,85,47,155,'REPORT A PROBLEM',13,navy)
      font(c,85,71,155,'CALL 311',25,navy,900)
   })
   rect('plate',578,1025,103,166,'#8b8c85',()=>{
      c.strokeStyle='#383937';c.lineWidth=3;c.strokeRect(7,8,89,150)
      for(let j=0;j<22;j++)paint(c,11+rr()*76,8+rr()*147,rr()*2,rr()*11,'#45382a60')
      for(let y of [16,150])for(let x of [15,88])bolt(x,y,4)
      paint(c,20,29,63,33,'#ece1b7')
      font(c,52,42,57,'NYC',12,navy)
      for(let j=0;j<17;j++)paint(c,25+3*j,45,rr()*2+.7,12,navy)
      for(let j=0;j<6;j++)paint(c,25,98+5*j,54,3,'#202323')
   })
   rect('lmark',0,1231,128,46,'#a9afb1',()=>{
      font(c,64,33,108,'LinkNYC',30,'#253841',800)
   })
   rect('wifi',578,1194,58,53,'#1c2325',()=>{
     c.fillStyle='#afdafa'
     c.beginPath();c.arc(29,40,3,0,2*PI);c.fill()
     for(let r of [10,18,26]){
       c.lineWidth=3.5;c.strokeStyle='#afdafa'
       c.beginPath();c.arc(29,40,r,-2.39,-.75);c.stroke()
     }
   })
   rect('direction',638,1195,42,48,'#101416',()=>{
     paint(c,6,20,22,8,ink)
     c.beginPath();c.moveTo(22,6);c.lineTo(37,24);c.lineTo(22,42);c.fill()
   })
   rect('sos',578,1248,103,30,'#bd2022',()=>font(c,51,23,84,'911',22))
   rect('keypad',686,1025,119,252,'#171c20',()=>{
      font(c,59,20,105,'LinkNYC',17)
      paint(c,7,32,105,91,'#080a0a')
      const g=c.createLinearGradient(8,41,100,129)
      g.addColorStop(0,'#1592cc');g.addColorStop(1,'#0f315d')
      paint(c,11,37,97,80,g)
      font(c,59,53,87,'Free phone calls',10)
      for(let i=0;i<4;i++){
        const x=i%2*45+15,y=60+Math.floor(i/2)*27
        paint(c,x,y,42,25,'#c9f6fb37')
        font(c,x+21,y+15,36,['Call','Maps','311','Wi-Fi'][i],10)
      }
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const x=13+i*18,y=136+j*16
        paint(c,x,y,16,14,'#929696')
        font(c,x+8,y+11,13,i+1+j*3,11,'#0b1421')
      }
      for(let j=0;j<7;j++)for(let i=0;i<6;i++)paint(c,76+i*5,135+j*6,2,2,'#999')
      paint(c,16,190,87,19,'#4b1818')
      for(let x of [22,66]){
        paint(c,x,222,31,11,'#a5a99d');paint(c,x+2,224,27,7,'#0b0f10')
        paint(c,x+4,228,23,2,'#498bbc')
      }
      font(c,59,245,95,'USB CHARGING',8)
   })
   rect('treads',809,1025,213,252,'#121917',()=>{
      for(let i=0;i<15;i++){
         const v=96*Math.exp(-i*.21)|0,y=249-i*16.25
         paint(c,0,y-15,213,16,'rgb('+(v+14)+','+(v+18)+','+(v+15)+')')
         paint(c,0,y-3,213,1.9,'rgba(232,223,191,'+(.53/(i+1))+')')
      }
      const g=c.createLinearGradient(0,0,213,0)
      g.addColorStop(0,'#0c0c0bdb');g.addColorStop(.26,'#100f0c00');g.addColorStop(.74,'#100f0c00');g.addColorStop(1,'#0c0c0bdb')
      paint(c,0,0,213,252,g)
   })
   // Powder-coated case, removable access cover, compressed black
   // visor seal and hinge bolts. Render small hardware in the shared skin.
   rect('pedBack',2,1282,315,192,'#e7a832',()=>{
     paint(c,3,3,308,186,'#ad7029')
     paint(c,7,7,300,178,'#e9a331')
     for(let i=0;i<350;i++)paint(c,rr()*315,rr()*192,rr()*6,.75+rr()*3,'#4a251128')
     for(let j of [18,44,250,276]){
       paint(c,j,19,16,156,'#975f1e')
       paint(c,j+1,19,13,155,'#ffc85b')
       paint(c,j+4,21,10,153,'#eaa633')
     }
     paint(c,75,33,157,112,'#905b20');paint(c,76,34,154,108,'#ffc150')
     paint(c,79,37,152,105,'#d59936')
     paint(c,146,65,74,43,'#d6ccac');font(c,182,77,64,'STREETS',11,navy)
     for(let i=0;i<22;i++)paint(c,152+i*2.7,83,1+rr(),11,navy)
     for(let i=0;i<4;i++)paint(c,95,65+8*i,31,4,'#68512b')
     for(let x of [13,156,301])for(let y of [12,180])bolt(x,y,5)
   })
   rect('pedSeal',320,1282,335,192,'#b57c24',()=>{
     paint(c,3,3,329,186,'#171b1b')
     c.strokeStyle='#464b4a';c.lineWidth=3;c.strokeRect(11,8,313,176)
     paint(c,16,13,303,166,'#080c0d')
     for(let x of [9,326])for(let y of [16,93,174])bolt(x,y,4)
   })
   rect('cabinet',657,1282,161,192,'#b0aaa1',()=>{
     paint(c,4,4,153,184,'#645043');paint(c,7,7,147,178,'#c89734')
     for(let i=0;i<160;i++)paint(c,rr()*161,rr()*190,2,rr()*7,'#43260934')
     paint(c,18,51,125,96,'#e0ab44')
     for(let y of [17,174])for(let x of [17,143])bolt(x,y,7)
     for(let j=0;j<6;j++){
       paint(c,36,64+11*j,87,5,'#835526')
       paint(c,36,63+11*j,87,2,'#f3d083')
     }
   })
   rect('poleOrder',820,1282,201,191,'#e9ece0',()=>{
     paint(c,0,0,201,37,'#213552')
     font(c,100,28,171,'STREETS',29,ink,900)
     font(c,100,65,170,'TRAFFIC SIGNALS',20,navy)
     for(let i=0;i<50;i++)paint(c,21+i*3.2,79,rr()*2+1,28,navy)
     font(c,100,131,177,'REPORT A PROBLEM',16,navy,900)
     font(c,100,173,181,'CALL 311',35,navy,900)
   })
   // Worn edges, brushed zinc, cast iron and occasional old tape. All
   // variations are drawn once. Even the small hardware reuses this sheet.
   function patina(w,h,n){
     const g=c.createLinearGradient(0,0,0,h)
     g.addColorStop(0,'#100f1236');g.addColorStop(.06,'#fefaff12')
     g.addColorStop(.59,'#ddd6c300');g.addColorStop(.93,'#3018014a');g.addColorStop(1,'#1b140f99')
     paint(c,0,0,w,h,g)
     for(let j=0;j<n;j++){
       const x=rr()*w,y=rr()*h
       paint(c,x,y,rr()*1.8+.35,rr()*rr()*10+1,j%2?'#2f271f22':'#fffbdd3a')
       if(j%17===0){
         paint(c,x,y,rr()*5,rr()*5,'#462e1c59')
         paint(c,x,y,rr()*5,1,'#fff7e460')
       }
     }
   }
   for(let variant=0;variant<2;variant++)rect('galv'+variant,variant*165,1476,164,254,'#d6d6d2',()=>{
      patina(164,254,1510)
      for(let j=0;j<11;j++){
        const y=87+4*rr()+9*j,x=rr()*154
        paint(c,x,y,8+rr()*22,1+rr()*6,j%2?'#443e2e4b':'#f3e9ce6b')
      }
      if(variant){
        c.save();c.translate(76,120);c.rotate(.15)
        paint(c,-14,0,28,14,'#efebdc')
        paint(c,-14,1,28,3,'#355881')
        for(let i=0;i<9;i++)paint(c,i*2.2-11,6,.7+rr(),4,navy)
        c.restore()
        for(let i=0;i<16;i++)paint(c,61+rr()*29,121+rr()*16,rr()*6,rr()*3,'#b7b7ac')
      }
   })
   rect('iron',330,1476,182,254,'#dfdfde',()=>{
      patina(182,254,2400)
      for(let j=0;j<470;j++){
         const x=rr()*182,y=rr()*254
         paint(c,x,y,rr()*4,.8,'#21161166')
         paint(c,x,y+1,rr()*3,.7,'#ffffff98')
      }
   })
   // The removable Better Bin liner has perforated panels inside steel rails.
   rect('liner',513,1476,320,170,'#82827e',()=>{
      for(let i=0;i<8;i++){
         const x=3+i*39.25
         paint(c,x,0,5,170,'#242727');paint(c,x,0,1,170,'#61605d')
         for(let j=0;j<18;j++)for(let k=0;k<5;k++){
            const u=x+7+k*6+(j%2)*2,y=12+j*8
            paint(c,u,y,3.5,4.5,'#aeaca3');paint(c,u,y,3.5,3.5,'#252827')
         }
      }
      patina(320,170,475)
   })
   rect('keep',514,1648,317,82,'#202526',()=>{
      font(c,62,55,95,'NYC',43,ink,900)
      font(c,210,37,170,'Keep New York',22)
      font(c,210,60,170,'City Clean',22)
   })
   rect('relay',835,1476,187,254,'#bbbcb7',()=>{
      c.strokeStyle='#393d3c';c.lineWidth=3;c.strokeRect(7,7,173,240)
      c.strokeStyle='#f0f1eb';c.lineWidth=1.5;c.strokeRect(9,9,169,236)
      for(let y of [20,234])for(let x of [20,165])bolt(x,y,3)
      for(let y of [147,165,183,201,219]){
         paint(c,36,y,115,9,'#555750')
         paint(c,36,y-1,115,6,'#d9d9d4')
         paint(c,34,y+4,119,3,'#a1a39c')
      }
      paint(c,132,111,31,21,'#ede9d9');paint(c,132,111,31,5,'#b95d01')
      for(let i=0;i<11;i++)paint(c,134+2.5*i,118,rr()*2+.5,12,navy)
      patina(187,254,640)
   })
   // Public pay station. Decals, twin stainless doors, the photovoltaic
   // cap and small mortised hardware all share the static fixture atlas.
   // Number panels below are typeset from the local DOT record per cell.
   rect('card',0,1734,187,297,'#23282b',()=>{
      paint(c,4,2,178,289,'#141a20')
      paint(c,10,6,166,286,'#223751')
      paint(c,10,8,166,42,'#eef2ed')
      font(c,91,38,150,'PARKING',33,'#17538a',900)
      paint(c,10,50,166,41,'#184a95')
      font(c,92,80,151,'Pay by Plate',25)
      paint(c,10,91,166,135,'#e0e9e5')
      font(c,93,126,143,'Enter license',23,'#152d42')
      font(c,93,149,143,'plate number',23,'#152d42')
      paint(c,25,164,135,38,'#fffdf3')
      for(let i=0;i<7;i++)paint(c,32+18*i,189,12,2,'#38587d')
      paint(c,12,226,161,35,'#087049')
      font(c,91,251,142,'Start',20)
      font(c,91,281,142,'Language',13)
      const g=c.createLinearGradient(0,0,155,287)
      g.addColorStop(0,'#ffffff4e');g.addColorStop(.53,'#89a5cd51')
      g.addColorStop(.54,'#88acc227');g.addColorStop(1,'#1223354e')
      paint(c,10,6,166,283,g)
   })
   rect('parkSide',189,1734,112,312,'#104b83',()=>{
      paint(c,3,2,104,289,'#124e8f')
      const blue='#164e8c'
      paint(c,8,12,96,98,'#f7f2de')
      font(c,55,94,81,'P',92,blue,900)
      paint(c,8,121,96,83,'#ffca39')
      for(const [i,t] of ['PAY','BY PLATE'].entries())font(c,56,158+i*35,85,t,32,'#1f2b32',900)
      font(c,56,233,90,'PARKING',18)
      font(c,56,259,90,'Use the',16)
      font(c,56,276,90,'touchscreen',16)
      paint(c,8,291,96,10,'#e6ece4')
      patina(112,312,412)
   })
   rect('parkBack',304,1734,168,295,'#55626c',()=>{
      paint(c,6,4,156,282,'#36434e')
      paint(c,8,8,151,274,'#52616c')
      paint(c,20,19,126,203,'#14538c')
      paint(c,31,29,104,119,'#f2f1e7')
      font(c,83,131,95,'P',114,'#185187',900)
      font(c,83,185,115,'PAY',40)
      font(c,83,211,112,'BY PLATE',24)
      for(let i=0;i<4;i++)paint(c,36,239+9*i,96,3,'#303d46')
      for(let u of [14,154])for(let v of [14,212,279])bolt(u,v,2)
      patina(168,295,580)
   })
   rect('meterKey',475,1734,173,193,'#171f20',()=>{
      paint(c,8,8,158,175,'#333b3e')
      paint(c,12,16,148,53,'#1b252b')
      c.strokeStyle='#d1cdc5';c.lineWidth=3
      for(let i=0;i<4;i++){c.beginPath();c.arc(59,42,7+i*8,-1.06,1.06);c.stroke()}
      font(c,101,51,43,'TAP',15)
      paint(c,22,80,128,30,'#bbbeb8')
      paint(c,28,87,116,14,'#09100e')
      font(c,88,136,125,'CREDIT • DEBIT',14)
      paint(c,24,149,124,20,'#c2d6e6')
      paint(c,32,150,27,18,'#3770a1')
      paint(c,70,151,15,16,'#c5312b');paint(c,78,151,15,16,'#db9225')
      paint(c,108,151,23,16,'#128b78')
      for(let u of [13,161])for(let v of [14,179])bolt(u,v,3)
   })
   rect('inox',475,1931,170,63,'#bcc0bd',()=>{
      // The cylindrical sleeve catches alternating bright storefronts
      // and dark street patches on either side of the brushed metal.
      const g=c.createLinearGradient(0,0,170,0)
      for(const [i,c] of [[0,'#9d9e99'],[.09,'#e9edea'],[.191,'#7e878b'],[.22,'#515758'],[.32,'#bcbab5'],[.44,'#797e7e'],[.52,'#dbdfdb'],[.62,'#f4f2eb'],[.68,'#939590'],[.76,'#686964'],[.82,'#b4b7af'],[.97,'#8d928f'],[1,'#9d9e99']])g.addColorStop(i,c)
      paint(c,0,0,170,63,g)
      for(let i=0;i<21;i++)paint(c,0,i*3+1,170,.73,i%2?'#3236372e':'#f3eee322')
      paint(c,0,54,170,9,'#6b675e55')
      patina(170,63,116)
   })
   rect('gcp',475,1997,170,48,'#756957',()=>{
      paint(c,2,2,166,44,'#17292a')
      font(c,85,23,148,'GRAND CENTRAL',19,'#ddd1ac',600)
      font(c,85,37,103,'P A R T N E R S H I P',11,'#e8d4ad',500)
   })
   rect('solar',649,1734,192,142,'#adb7bf',()=>{
      paint(c,5,5,182,132,'#182941')
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        const u=6+30*i,v=6+32.5*j
        paint(c,u,v,29,31,i%3?'#283958':'#202d4f')
        for(let k=0;k<5;k++)paint(c,u+k*5+3,v+1,1,29,'#657fa873')
        paint(c,u,v+15,29,1,'#7295ae')
      }
   })
   rect('postBack',650,1879,192,158,'#bac3c4',()=>{
      patina(192,158,802)
      paint(c,119,125,43,15,'#d9e1d8')
      paint(c,120,126,41,3,'#345470')
      for(let i=0;i<13;i++)paint(c,121+i*3,130,.58+rr(),9,'#333939')
      paint(c,79,0,34,158,'#29292936')
      for(let u of [6,182])paint(c,u,2,1,150,'#f2f1db40')
   })
   for(let i=0;i<2;i++)rect('rail'+i,845+i*48,1734,46,310,'#dfe1da',()=>{
      paint(c,5,0,36,310,'#aeaea2');paint(c,7,0,32,310,'#d4d4cf')
      paint(c,9,0,28,310,'#8a9493')
      for(let k=0;k<26;k++){
        const y=6+k*12
        paint(c,16,y+1,14,6,'#ecf8e443')
        paint(c,16,y,14,5,'#263230')
      }
      patina(46,310,172)
      if(i){
        paint(c,6,105,33,48,'#efefdd')
        paint(c,8,107,29,11,'#de6e3b')
        for(let q=0;q<6;q++)paint(c,10,124+q*4,21+rr()*5,1.7,'#495564')
        paint(c,10,177,26,10,'#e7dfbf');paint(c,8,181,29,5,'#69604d')
      }
   })
   rect('lockers',945,1734,77,310,'#a3acae',()=>{
      for(let row=0;row<4;row++){
        const y=8+row*76
        paint(c,6,y,65,68,'#252a2a');paint(c,8,y+2,61,64,'#838b91')
        for(let i=0;i<6;i++)paint(c,17,y+11+i*5,43,2,'#33404c')
        bolt(38,y+48,6)
      }
      patina(77,310,225)
   })
 })
 const [u0,v0,du,dv]=cells.direction
 const directions=[[u0+du,v0,-du,dv],cells.direction]
 cells.white=[.045,1-46/atlasH,0,0] // Constant UV keeps distant rods out of neighboring mip cells.
 // All traffic and crossing faces share a fixed sheet. Each half of a
 // pedestrian head can show the same centre icon or an independent hand
 // and count. No canvas updates, texture uploads or material replacement.
 const litTex=texture(768,768,c=>{
   paint(c,0,0,768,512,'#080b0c')
   const orange='#ff5010',paper='#ebfff9'
   function cell(x,y,w,h,draw){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     draw();c.restore()
   }
   // Diffuser, dark mesh and discrete LED bead pattern.
   function grid(w,h){
     c.save()
     for(let y=2;y<h;y+=3.5)for(let x=2;x<w;x+=3.5){
       paint(c,x,y,1.05,1.15,'#f3ffff15')
       paint(c,x+1.2,y+1.3,1.47,1.41,'#07090787')
     }
     c.restore()
   }
   for(let light=0;light<3;light++)for(let on=0;on<2;on++){
     cell(light*128,on*128,128,128,()=>{
       const g=c.createRadialGradient(64,59,6,64,64,64)
       g.addColorStop(0,(on?['#fd1907','#ff9603','#00e472']:['#291714','#231d11','#0f1e19'])[light])
       g.addColorStop(.81,(on?['#ef1405','#f58801','#00cc69']:['#170e0d','#1c140e','#0a1614'])[light])
       g.addColorStop(1,on?['#760f04','#985503','#007344'][light]:'#080808')
       paint(c,0,0,128,128,g)
       for(let y=2;y<128;y+=6)for(let x=3+(y%12?1:0);x<126;x+=6){
         c.fillStyle=on?['#ffe09256','#ffe69c5b','#b3ffdb4c'][light]:'#afbbbf16'
         c.beginPath();c.arc(x,y,1.35,0,2*PI);c.fill()
       }
       for(let i=0;i<2;i++){
         c.strokeStyle=i?'#eee6d335':'#10161797'
         c.lineWidth=1.4;c.beginPath();c.arc(64,64,56+i*3,0,2*PI);c.stroke()
       }
     })
   }
   function symbol(col){
     c.fillStyle=c.strokeStyle=col
     c.shadowBlur=5;c.shadowColor=col;c.lineCap='round';c.lineJoin='round'
   }
   function hand(x,y,w,visible){
     cell(x,y,w,128,()=>{
       if(visible){
         c.save();c.translate(w*.5-48,0)
         symbol(orange)
         c.beginPath();c.moveTo(30,112);c.lineTo(29,99)
         c.bezierCurveTo(24,89,13,80,9,63)
         c.bezierCurveTo(8,56,15,54,19,59)
         c.lineTo(27,70);c.lineTo(25,33)
         c.bezierCurveTo(25,24,35,24,36,33)
         c.lineTo(38,57);c.lineTo(40,57);c.lineTo(40,21)
         c.bezierCurveTo(40,12,51,12,51,21)
         c.lineTo(52,56);c.lineTo(55,56);c.lineTo(55,25)
         c.bezierCurveTo(55,17,66,17,66,25)
         c.lineTo(66,59);c.lineTo(69,59);c.lineTo(70,37)
         c.bezierCurveTo(70,29,80,30,80,38)
         c.lineTo(80,80);c.bezierCurveTo(80,89,72,98,71,102)
         c.lineTo(71,112);c.closePath();c.fill()
         c.restore()
       }
       grid(w,128)
     })
   }
   hand(384,0,96,true);hand(384,128,96,false)
   hand(480,128,192,true)
   cell(480,0,192,128,()=>{
     c.save();symbol(paper)
     c.beginPath();c.arc(89,20,10.5,0,2*PI);c.fill()
     c.lineWidth=12
     for(const line of [
       [[57,60],[74,55],[93,41],[113,49],[120,65]],
       [[91,65],[71,87],[61,109]],[[93,66],[103,88],[124,108]]
     ]){
       c.beginPath();for(const q of line)c.lineTo(...q);c.stroke()
     }
     c.lineWidth=21;c.beginPath();c.moveTo(94,43);c.lineTo(91,66);c.stroke()
     c.restore();grid(192,128)
   })
   // The free column at the right carries the park-only warning light.
   // Small individual diodes are visible through the bicycle-shaped lens.
   for(let on=0;on<2;on++)cell(672,on*128,96,128,()=>{
     c.save();c.translate(48,64);c.scale(.75,1)
     paint(c,-64,-64,128,128,'#111617')
     c.shadowColor='#ff9c15';c.shadowBlur=on?8:0
     c.strokeStyle=on?'#ffb31f':'#412e1d'
     c.lineWidth=6;c.lineCap='round';c.lineJoin='round'
     for(let x of [-32,32]){c.beginPath();c.arc(x,12,19,0,2*PI);c.stroke()}
     c.beginPath()
     for(let [x,y] of [[-32,12],[-13,-11],[20,-11],[-3,12],[-32,12],[-3,12],[-19,-24]])c.lineTo(x,y)
     c.moveTo(-27,-24);c.lineTo(-10,-24);c.moveTo(32,12);c.lineTo(13,-27);c.lineTo(28,-27)
     c.stroke();c.restore();grid(96,128)
   })
   // Portland-orange seven-segment numerals remain steady during clearance.
   const masks=[63,6,91,79,102,109,125,7,127,111]
   function number(n,x){
     const path=[[0,4,4,0,27,0,31,4,27,8,4,8],[32,5,36,9,36,35,32,39,28,35,28,9]]
     c.save();c.translate(x,22)
     for(let j=0;j<7;j++)if(masks[n]&(1<<j)){
       const down=j===2||j===3||j===4,flip=j===4||j===5
       const a=path[j===0||j===3||j===6?0:1]
       c.beginPath()
       for(let i=0;i<a.length;i+=2){
         const u=a[i],v=a[i+1]
         c.lineTo(flip?36-u:j===0||j===3||j===6?u+2:u,v+(j===3?76:j===6?38:down?38:0))
       }
       c.closePath();c.fill()
     }
     c.restore()
   }
   for(let n=0;n<15;n++)cell(n%8*96,256+128*(n>>3),96,128,()=>{
      c.save();symbol(orange)
      if(n>=10)number(1,7)
      number(n%10,50)
      c.restore();grid(96,128)
   })
   // A five-panel strip in the existing light sheet. These are original
   // fictional public posters, selected per side, not a live data feed.
   const page=(i,header,footer,col,draw)=>cell(153*i,512,153,256,()=>{
      paint(c,0,0,153,256,col)
      draw()
      font(c,76,22,127,header,13,ink,800)
      paint(c,14,30,125,1,ink)
      paint(c,14,224,125,1,ink)
      font(c,76,241,129,footer,10,ink,700)
      const g=c.createLinearGradient(0,25,153,214)
      g.addColorStop(0,'#05091134');g.addColorStop(.38,'#38536a3f')
      g.addColorStop(.39,'#02061059');g.addColorStop(1,'#03071250')
      paint(c,0,0,153,256,g)
   })
   page(0,'LinkNYC','GET ONLINE FOR FREE','#184984',()=>{
      for(let j=0;j<3;j++){
         c.lineWidth=8;c.strokeStyle='#72d1df'
         c.beginPath();c.arc(76,121,20+19*j,-2.38,-.76);c.stroke()
      }
      font(c,76,171,130,'Wi-Fi',52)
      font(c,76,202,126,'Free. Fast. Here.',16)
   })
   page(1,'NEW YORK CITY','ART  /  ARCHITECTURE','#aa3628',()=>{
      for(let j=0;j<14;j++){
        c.save();c.translate(74,109);c.rotate(j*.38)
        paint(c,3,8,37,64,'#f3a331');paint(c,9,9,6,60,'#101f33')
        c.restore()
      }
      font(c,76,184,132,'DESIGN',34,ink,900)
      font(c,76,212,132,'WEEK',29,ink,900)
   })
   page(2,'NYC  /  EVERY BOROUGH','FIND A PARK NEAR YOU','#123e31',()=>{
      for(let j=0;j<53;j++){
         const t=j*2.4,x=76+Math.sqrt(j)*11*cos(t),y=158+Math.sqrt(j)*9*sin(t)
         c.fillStyle=['#296f51','#c0ce4c','#3e8a64','#91b882','#689246'][j%5]
         c.beginPath();c.ellipse(x,y,28,12,t,0,PI*2);c.fill()
      }
      paint(c,0,218,153,6,'#123e31')
      font(c,76,71,128,'GET',45,ink,900)
      font(c,76,102,129,'OUTSIDE',31,ink,900)
   })
   page(3,'LIVE  IN  NEW  YORK','DOWNTOWN  /  THURSDAYS','#1a2240',()=>{
      for(let j=0;j<11;j++){
        c.lineWidth=6;c.strokeStyle=['#faab55','#df634b','#6c8ad8'][j%3]
        c.beginPath();c.arc(93,152,12+j*8,.75*j,.75*j+PI*1.27);c.stroke()
      }
      paint(c,0,219,153,37,'#1a2240')
      font(c,76,87,127,'JAZZ',58)
      font(c,76,110,128,'GARDEN SESSIONS',13)
   })
   page(4,'KEEP NYC CLEAN','A LITTLE GOES A LONG WAY','#114e62',()=>{
      font(c,76,65,122,'Carry it.',35)
      font(c,76,99,122,'Bin it.',35,'#ffcf54')
      paint(c,45,139,61,62,'#abe3de');paint(c,39,130,73,7,'#abe3de')
      for(let j=0;j<5;j++)paint(c,52+j*11,145,5,49,'#167279')
      c.save();c.translate(73,117);c.rotate(-.6)
      paint(c,-5,-5,12,12,'#ffcf54');c.restore()
   })
 })
 const lit=new T.MeshBasicMaterial({map:litTex,color:new T.Color(2.35,2.35,2.35)})
 lit.userData.noShadow=true
 const signals={value:[new T.Vector3(),new T.Vector3()]}
 const warning={value:0}
 // Compress ten channel selectors into the existing UV stream. This also
 // works in the SoHo material batcher without a custom per-vertex attribute.
 const slot=(axis,id)=>[(5*axis+id+.1)*.1,0,.08,1]
 lit.onBeforeCompile=shader=>{
   shader.uniforms.nycSignals=signals
   shader.uniforms.parkWarning=warning
   shader.vertexShader='uniform vec3 nycSignals[2];uniform float parkWarning;\n'+shader.vertexShader.replace('#include <uv_vertex>',[
     '#include <uv_vertex>',
     'float channel=floor(uv.x*10.);',
     'float unitU=clamp((fract(uv.x*10.)-.1)*1.25,0.,1.);',
     'vec3 signState=channel<5.?nycSignals[0]:nycSignals[1];',
     'float panel=mod(channel,5.);',
     'vec2 cellStart; float cellWidth;',
     // Signal head quads only use v=0 and v=1. Their unused interior
     // codes carry five rectangular display pages in the existing pass.
     // Channel markers occupy U < .008. Normal lamp coordinates begin
     // at .01, leaving all ten standard heads and poster strips intact.
     'if(uv.x<.008){',
     ' float lampIndex=floor(uv.y*4.);',
     ' vec2 q=clamp(vec2((uv.x-.0015)/.0052,(fract(uv.y*4.)-.1)*1.25),0.,1.);',
     ' q.y=1.-q.y;',
     ' vMapUv=lampIndex==1.?(vec2(675.,4.+parkWarning*128.)+q*vec2(90.,120.))/768.:',
     '       (vec2(lampIndex*128.+4.,4.)+q*120.)/768.;',
     '}else if(panel==4. && uv.y>.005 && uv.y<.995){',
     '  cellStart=vec2(3.+153.*floor(uv.y*5.),515.);cellWidth=147.;',
     '  vMapUv=(cellStart+vec2(unitU*147.,250.*(1.-clamp((fract(uv.y*5.)-.08)/.84,0.,1.))))/768.;',
     '}else{',
     'if(panel<3.){',
     '  cellStart=vec2(128.*panel,(abs(signState.x-panel)<.1?128.:0.))+vec2(4.);cellWidth=120.;',
     '}else if(signState.y<2.){',
     '  cellStart=vec2(483.+(panel-3.)*93.,128.*signState.y+4.);cellWidth=93.;',
     '}else if(panel<4.){',
     '  cellStart=vec2(387.,128.*(signState.y-2.)+4.);cellWidth=90.;',
     '}else{',
     '  cellStart=vec2(96.*mod(signState.z,8.)+3.,260.+128.*floor(signState.z/8.));cellWidth=90.;',
     '}',
     'vMapUv=(cellStart+vec2(unitU*cellWidth,(1.-uv.y)*120.))/768.;',
     '}',
     'vMapUv.y=1.-vMapUv.y;'
   ].join('\n'))
 }
 if(k.shared)k.shared.signalHeads={material:lit,slot,signals}
 const baseMat=new T.MeshStandardMaterial({roughness:.66,metalness:.12,map:shared,vertexColors:true})
 // Share a single transparent pass with the shelter glass. First cell is
 // constant 17.4% glazing. Second is a small feathered contact shadow.
 const shade=texture(128,64,c=>{
    paint(c,0,0,64,64,'rgba(119,171,197,.174)')
    const g=c.createRadialGradient(96,32,2,96,32,31)
    g.addColorStop(0,'#100d0af2');g.addColorStop(.43,'#16100c99')
    g.addColorStop(.64,'#1a130f4b');g.addColorStop(1,'#20181100')
    paint(c,64,0,64,64,g)
 })
 const glassMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,side:T.DoubleSide})
 glassMat.forceSinglePass=true
 const geom={box:new T.BoxGeometry(),plane:new T.PlaneGeometry()}
 for(let n of [4,5,6,8,10,12]){
   geom['c'+n]=new T.CylinderGeometry(1,1,1,n)
   geom['o'+n]=new T.CylinderGeometry(1,1,1,n,1,true)
   geom['p'+n]=new T.CircleGeometry(1,n)
 }
 geom.s5=new T.SphereGeometry(1,5,4)
 geom.pole=new T.CylinderGeometry(.57,1,1,8,1,true)
 geom.flare=new T.CylinderGeometry(.65,1,1,8,1,true)
 geom.meshBin=new T.CylinderGeometry(1,.78,1,12,1,true)
 geom.basket=new T.CylinderGeometry(1,.9,1,12,1,true)
 geom.cap=new T.SphereGeometry(1,8,3,0,2*PI,0,H)
 geom.globe=new T.SphereGeometry(1,10,4,0,2*PI,H,H)
 // Revolved castings keep lips and shoulders in silhouette. Profile order
 // runs up the outside and down the bore, so cutouts stay open from above.
 const turned=(n,...p)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n)
 // Die-cast cases with a flat front and a folded return on each side.
 // The XZ footprint remains inside the fixture's existing unit box.
 function bevel(u,v){
   const pts=[[-.5+u,.5],[.5-u,.5],[.5,.5-v],[.5,-.5+v],[.5-u,-.5],[-.5+u,-.5],[-.5,-.5+v],[-.5,.5-v]]
   const P=[],I=[],U=[],g=new T.BufferGeometry()
   for(let i=0;i<8;i++){
     const [x,z]=pts[i],[X,Z]=pts[(i+1)%8],n=P.length/3
     P.push(x,-.5,z,X,-.5,Z,x,.5,z,X,.5,Z)
     U.push(0,0,1,0,0,1,1,1)
     I.push(n,n+1,n+2,n+2,n+1,n+3)
   }
   for(const s of [-1,1]){
     const n=P.length/3
     for(const [x,z] of pts){P.push(x,.5*s,z);U.push(x+.5,z+.5)}
     for(let i=1;i<7;i++)I.push(n,n+i+(s<0?1:0),n+i+(s<0?0:1))
   }
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setIndex(I);g.computeVertexNormals()
   return g
 }
 geom.case=bevel(.11,.044)
 geom.button=bevel(.11,.22)
 // Flattened stainless CityRack band. Keep both surveyed plan limits.
 geom.cast=turned(19,[.379,-.035],[.379,.035],[.347,.035],[.347,-.035],[.379,-.035])
 geom.cast.rotateX(H)
 // O'Brien: one 4½ in. pumper and one 2½ in. hose outlet.
 // https://urbanomnibus.net/2019/01/new-public-water/
 geom.bonnet=turned(12,[.181,.652],[.181,.673],[.144,.743],[.084,.789],[.031,.812])
 geom.boss=turned(8,[.059,.793],[.053,.82],[.027,.82])
 geom.bolt=turned(5,[.018,.643],[.018,.689],[.0001,.692])
 // Near Eco uses a continuous casting and a dome instead of a pair
 // of boxes. A single smooth shoulder is enough at the farther tier.
 geom.eBarrel=turned(8,[.167,-.052],[.144,.607],[.179,.65])
 geom.eCap=turned(8,[.179,.642],[.178,.679],[.105,.774],[.027,.813])
 geom.eOutlet=turned(6,[.818,0],[1,.68],[.18,1])
 geom.distanceBarrel=turned(6,[.165,-.047],[.151,.638])
 geom.distanceCap=turned(6,[.16,.627],[.135,.753],[.0001,.84])
 geom.ecoBasket=turned(8,[.82,-.04],[1,.869])
 geom.ecoBand=turned(8,[.31,.843],[.32,.926],[.205,.93],[.193,.763])
 geom.ecoRim=turned(8,[.314,.848],[.319,.89],[.293,.892],[.288,.749])
 geom.barrel=turned(10,[.171,-.053],[.18,.129],[.14,.153],[.138,.589],[.18,.645])
 geom.throat=turned(9,[.76,0],[1,.54],[.87,.91],[.325,1])
 geom.rim=turned(14,[.325,.852],[.33,.919],[.309,.94],[.198,.94],[.18,.904],[.18,.79])
 // Bolt bottoms are buried. Reuse five faces indexed from an open cube.
 geom.stud=new T.BoxGeometry()
 const faces=geom.stud.index.array
 geom.stud.setIndex([...faces.slice(0,18),...faces.slice(24)])
 geom.hoop=turned(12,[.31,.858],[.323,.866],[.321,.89],[.287,.89],[.284,.764])
 // Raised sensor-service pedestal with bevelled corners.
 geom.base=turned(4,[.233,-.045],[.225,.404],[.238,.421],[.238,.451],[.137,.456])
 geom.base.rotateY(PI/4)
 geom.foot=turned(8,[.18,-.043],[.174,.399],[.184,.417],[.183,.465],[.103,.511])
 geom.foot.rotateY(PI/8)
 geom.shoe=turned(8,[.165,.449],[.159,.47],[.114,.51],[.097,.575])
 geom.taper=turned(8,[.108,.518],[.081,4.61])
 geom.inside=turned(12,[1,1],[1,0])
 geom.keeper=turned(5,[.042,.801],[.042,.857],[.002,.868])
 const tube=new T.CylinderGeometry(1,1,1,6,1,true,0,PI)
 tube.rotateX(H);tube.rotateZ(H)
 // The camera usually sees a visor from underneath. Reuse the old
 // rim budget for a matte interior with its own reversed winding.
 geom.lining=tube.clone()
 const inner=geom.lining.index.array
 for(let j=0;j<inner.length;j+=3){
   const b=inner[j];inner[j]=inner[j+1];inner[j+1]=b
 }
 geom.lining.computeVertexNormals()
 const ring=new T.TorusGeometry(.354,.027,4,19),rackLoop=new T.TorusGeometry(.354,.027,3,10)
 const colorCache=new Map()
 const mat4=new T.Matrix4(),scale=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3()
 const slate=0x3c4546,steel=0xb6b7b0,green=0x173f32,dark=0x202926,gold=0xe19a30,chrome=0xd1d3c8,amber=0xf5b430,soot=0x161e1f,white=0xffffff
 const world=new T.Matrix4(),tr=new T.Matrix4()
 // Lease the four scratch pages until the tile finishes. The normal
 // streamer has one active tile. A concurrent preview gets its own
 // buffers and cannot overwrite the unfinished intersection.
 // Dense intersections used to create millions of temporary JS numbers.
 function batch(shaded=false){
    return {shaded,count:0,size:0,capacity:0,xyz:null,norm:null,colors:null,uv:null,idx:null}
 }
 let sparePages=null
 function expand(previous,Type,n,used){
   const next=new Type(n)
   if(previous)next.set(previous.subarray(0,used))
   return next
 }
 function reserve(buf,count,indices){
   if(buf.capacity<count){
     const n=buf.capacity=1<<(32-Math.clz32(max(count-1,255)))
     buf.xyz=expand(buf.xyz,Float32Array,3*n,buf.count*3)
     buf.uv=expand(buf.uv,Uint16Array,2*n,buf.count*2)
     if(buf.shaded){
       buf.norm=expand(buf.norm,Int8Array,3*n,buf.count*3)
       buf.colors=expand(buf.colors,Uint8Array,3*n,buf.count*3)
     }
   }
   if(!buf.idx||buf.idx.length<indices){
     const n=1<<(32-Math.clz32(max(indices-1,511)))
     buf.idx=expand(buf.idx,Uint32Array,n,buf.size)
   }
 }
 function push(buf,g,m,col,uv){
    const pos=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array
    const n0=buf.count,indices=g.index.array
    reserve(buf,n0+pos.length/3,buf.size+indices.length)
    const A=buf.xyz,N=buf.norm,C=buf.colors,U=buf.uv
    tr.multiplyMatrices(world,m)
    const e=tr.elements
    const su=1/(e[0]**2+e[1]**2+e[2]**2),sv=1/(e[4]**2+e[5]**2+e[6]**2),sw=1/(e[8]**2+e[9]**2+e[10]**2)
    let rgb=buf.norm&&colorCache.get(col)
    if(buf.norm&&!rgb){
       const c=new T.Color(col)
       rgb=[Math.round(255*c.r),Math.round(255*c.g),Math.round(255*c.b)]
       colorCache.set(col,rgb)
    }
    for(let i=0,j=0;i<pos.length;i+=3,j+=2){
       const x=pos[i],y=pos[i+1],z=pos[i+2]
       const a3=3*n0+i,a2=2*n0+j
       A[a3]=x*e[0]+y*e[4]+z*e[8]+e[12]
       A[a3+1]=x*e[1]+y*e[5]+z*e[9]+e[13]
       A[a3+2]=x*e[2]+y*e[6]+z*e[10]+e[14]
       if(rgb){
         const a=n[i]*su,b=n[i+1]*sv,c=n[i+2]*sw
         const X=a*e[0]+b*e[4]+c*e[8],Y=a*e[1]+b*e[5]+c*e[9],Z=a*e[2]+b*e[6]+c*e[10]
         const d=127/(Math.sqrt(X*X+Y*Y+Z*Z)||1)
         N[a3]=Math.round(X*d);N[a3+1]=Math.round(Y*d);N[a3+2]=Math.round(Z*d)
         C[a3]=rgb[0];C[a3+1]=rgb[1];C[a3+2]=rgb[2]
       }
       U[a2]=Math.round(65535*(uv[0]+u[j]*uv[2]))
       U[a2+1]=Math.round(65535*(uv[1]+u[j+1]*uv[3]))
    }
    const offset=buf.size
    for(let i=0;i<indices.length;i++)buf.idx[offset+i]=n0+indices[i]
    buf.count+=pos.length/3;buf.size+=indices.length
 }
 function flush(buf,mat,group,name,litMode){
   if(!buf.size)return
   const g=new T.BufferGeometry(),n=buf.count*3
   g.setAttribute('position',new T.Float32BufferAttribute(buf.xyz.subarray(0,n),3))
   if(!litMode){
      g.setAttribute('normal',new T.Int8BufferAttribute(buf.norm.subarray(0,n),3,true))
      g.setAttribute('color',new T.Uint8BufferAttribute(buf.colors.subarray(0,n),3,true))
   }
   g.setAttribute('uv',new T.Uint16BufferAttribute(buf.uv.subarray(0,buf.count*2),2,true))
   const Index=buf.count>65535?T.Uint32BufferAttribute:T.Uint16BufferAttribute
   g.setIndex(new Index(buf.idx.subarray(0,buf.size),1));g.computeBoundingSphere()
   const mesh=new T.Mesh(g,mat)
   mesh.castShadow=mesh.receiveShadow=!litMode
   mesh.matrixAutoUpdate=false;mesh.name='Furniture · '+name
   group.add(mesh)
   return mesh
 }
 // The city and the original twelve intersections use the same 88 s
 // traffic cycle. Crosswalks admit new walkers for 28 s. The hand flashes
 // for the remaining 14 s through amber. Hold zero for one second on red.
 const phase=k.signalPhase||(t=>{const u=(t%88+88)%88;return u<38?'X':u<42?'x':u<44?'-':u<82?'Z':u<86?'z':'-'})
 if(!k.signalPhase)k.signalPhase=phase
 // CPW flexible lane separators share the opaque fixture mesh. When
 // driven over, rotate just the struck post about its rubber foot.
 // Keep the small dirty byte range until Three consumes it. That
 // also handles a visit while a mesh is outside the drawing frustum.
 const softPosts=new Map()
 // Use the same local frames as the meshes. Register a batch at the end
 // of a successful build so yielding or cancelling leaves no ghost pole.
 const rigidGroups=new Map(),noBoxes=Object.freeze([])
 function boxes(x,z,r=18){
   let result=null
   for(const [group,q] of rigidGroups){
     if(x+r<q.x0||z+r<q.z0||x-r>q.x1||z-r>q.z1)continue
     if(!group.parent||group.visible===false||q.mesh?.visible===false)continue
     for(const b of q.parts){
       if(b.down)continue
       const u=x-b.x,v=z-b.z
       if(abs(u)>r+1.93||abs(v)>r+1.93)continue
       const a=max(0,abs(u*b.dx+v*b.dz)-b.len*.5),c=max(0,abs(v*b.dx-u*b.dz)-b.width*.5)
       if(a*a+c*c<=r*r)(result??=[]).push(b)
     }
   }
   return result||noBoxes
 }
 // The slotted parking post yields much sooner than a cast base with
 // a coin vault. Low-speed contact uses the existing rigid-body stop.
 // These lightweight profiles belong to the two DOT records only.
 const channel={mass:19,limit:1.62,gravity:5.1,bounce:.199,pad:.066}
 const station={mass:137,limit:2.72,gravity:7.83,bounce:.111,pad:.227}
 const device=b=>!b.mass?null:b.part==='post'?channel:b.part==='kiosk'?station:null
 // Only a struck piece needs a private copy of its original vertices.
 // Its tile owns the finished shape. Keep only impulse numbers for the last
 // few blocks, so leaving and re-entering detail does not repair the street.
 const loose=new WeakMap(),moving=new Set(),fallen=new Set(),damageLog=new Map()
 function damageKey(b,src){
   return b.part+'|'+b.x+'|'+b.z+'|'+src.variant
 }
 // Advisory geometry for ambient foot traffic. These are intentionally
 // not rigid boxes. Only a settled body gets a record in this sparse
 // eight-metre grid. Lids, loose litter, lamps and flat posts stay clear.
 const downedCells=new Map()
 let downedEpoch=0,downedReach=0
 function indexDowned(q){
   const {b,lid,seat,solid}=q,bench=b.part==='bench'
   const fx=bench?b.dx:q.u,fz=bench?b.dz:q.v
   let l=Infinity,h=-Infinity,w=Infinity,d=-Infinity
   function project(x,z){
     x-=b.x;z-=b.z
     const u=x*fx+z*fz,v=z*fx-x*fz
     l=min(l,u);h=max(h,u);w=min(w,v);d=max(d,v)
   }
   if(seat){
     // DOT seats are instanced. After a quarter turn the old vertical
     // becomes the depth, and the two feet sit on independent grades.
     // Project their profiles in the final matrices without traversing
     // any seating instances or fine perforations.
     function ends(item,extent,bottom,top){
       const m=item.matrix.elements
       for(let side=-1;side<=1;side+=2){
         const x=m[12]+m[0]*extent*side,z=m[14]+m[2]*extent*side
         project(x+m[4]*bottom,z+m[6]*bottom)
         project(x+m[4]*top,z+m[6]*top)
       }
     }
     ends(seat,1.122,.311,seat.kind==='backed'?.873:.575)
     for(const foot of seat.feet)ends(foot,.043,-.011,.364)
   }else{
     // Use just the struck vertex span after its final tilt and dent.
     // The cap and slot can now be metres away from a recycling shell.
     const {first,last,p}=q,a=p.array
     for(let j=first;j<last;j+=3){
       const i=j-first
       if(lid&&(i>=lid.a&&i<lid.b||i>=lid.c&&i<lid.d))continue
       project(a[j],a[j+2])
     }
   }
   if(!(h>l&&d>w)||!Number.isFinite(h+l+d+w))return
   const along=(l+h)*.5,across=(w+d)*.5
   const x=b.x+fx*along-fz*across,z=b.z+fz*along+fx*across
   const len=h-l,width=d-w,y=surfaceAt(x,z)
   const shape={x,z,y,ground:y,fx,fz,dx:fx,dz:fz,len,width,halfLength:len*.5,halfWidth:width*.5,part:b.part}
   const key=Math.floor(x/8)*65536+Math.floor(z/8)
   let bucket=downedCells.get(key)
   if(!bucket)downedCells.set(key,bucket=[])
   const entry={shape,solid,key,slot:bucket.length}
   loose.get(b).footprint=entry
   bucket.push(entry)
   downedReach=max(downedReach,hypot(len,width)*.5)
   downedEpoch++
 }
 function unindexDowned(b){
   const entry=loose.get(b)?.footprint
   if(!entry)return
   const {key,slot}=entry,bucket=downedCells.get(key),last=bucket.pop()
   if(last!==entry){last.slot=slot;bucket[slot]=last}
   if(!bucket.length)downedCells.delete(key)
   if(!downedCells.size)downedReach=0
   downedEpoch++
 }
 function visitDowned(bucket,x,z,r2,visit){
   for(let i=0;i<bucket.length;i++){
     const {shape:b,solid}=bucket[i]
     if(!solid.group.parent||!solid.group.visible||solid.mesh?.visible===false)continue
     const dx=x-b.x,dz=z-b.z
     const u=max(0,abs(dx*b.fx+dz*b.fz)-b.halfLength)
     const v=max(0,abs(dz*b.fx-dx*b.fz)-b.halfWidth)
     if(u*u+v*v<=r2&&visit(b)===false)return false
   }
   return true
 }
 // Stable read-only shapes for a tile's lifetime. Radius is in metres.
 // No scratch arrays or iterators in the normal walker query. The
 // circumscribed radius includes a bin just across a cell boundary.
 function nearDowned(x,z,r,visit){
   if(!downedCells.size||!(r>=0)||!Number.isFinite(x+z+r))return true
   // Keep exact tangent hits stable through the world-coordinate
   // projection. One micrometre is well below mesh precision here.
   const radius=r+.000001,s=radius+downedReach,r2=radius*radius
   if(s>64){
     for(const bucket of downedCells.values())if(!visitDowned(bucket,x,z,r2,visit))return false
     return true
   }
   const i0=Math.floor((x-s)/8),nx=Math.floor((x+s)/8)-i0
   const j0=Math.floor((z-s)/8),nz=Math.floor((z+s)/8)-j0
   for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
     const bucket=downedCells.get((i0+i)*65536+j0+j)
     if(bucket&&!visitDowned(bucket,x,z,r2,visit))return false
   }
   return true
 }
 function down(x,z){
   for(const b of fallen)if(b.x===x&&b.z===z)return true
   return false
 }
 function locked(b,speed=Infinity){
   return !b.mass||!!b.down||b.part==='lamp'&&speed<1.22||speed<(device(b)?.limit||0)||
     b.part==='bench'&&!!k.world?.motion?.p?.seating?.curbOccupied?.(b.x,b.z)
 }
 function changed(a,start,end){
   const r=a.updateRanges[0]
   if(!r)a.addUpdateRange(start,end-start)
   else{
     const first=min(start,r.start)
     r.count=max(end,r.start+r.count)-first;r.start=first
   }
   a.needsUpdate=true
 }
 function surfaceAt(x,z){
   const level=k.world?.measure?.(x,z)??0
   const wet=level===0||level===-.19?k.shared?.cityRamp?.(x,z,level)??level:level
   return heights(x,z)+(wet>=-.19&&wet<.03?wet:0)
 }
 // The lightweight wall mesh has rings at each end and no middle
 // vertices. A dent concentrated at bumper height misses the wall
 // and sinks only the decals. Compress the struck side of both rings,
 // curling the rolled top and transforming its normals with the fold.
 function dent(q,speed,body){
   if(speed<1.68)return
   const {b,u,v}=q,{xyz:p,norm:n}=body||q,lid=body?null:q.lid
   const x=body?0:b.x,z=body?0:b.z,y=body?0:q.y
   const amount=min(b.mass>70?.078:.142,(speed-1.68)*.0146)
   for(let i=0;i<p.length;i+=3){
     if(lid&&(i>=lid.a&&i<lid.b||i>=lid.c&&i<lid.d))continue
     const contact=-((p[i]-x)*u+(p[i+2]-z)*v)
     if(contact<=.04)continue
     const raw=(contact-.04)*3.41,k=min(1,raw),at=p[i+1]-y-.515
     const weight=1-.78*at*at
     const bend=amount*k*weight
     p[i]+=bend*u;p[i+2]+=bend*v
     const F=n[i]*u+n[i+2]*v
     const B=F/(1-(raw<1?3.41*amount*weight:0))
     const nx=n[i]+(B-F)*u,nz=n[i+2]+(B-F)*v,ny=n[i+1]+1.56*at*amount*k*B
     const scale=127/max(hypot(nx,ny,nz),1)
     n[i]=Math.round(scale*nx)
     n[i+1]=Math.round(scale*ny)
     n[i+2]=Math.round(scale*nz)
   }
 }
 // Spilled items borrow the curb atlas and lit material. Build their
 // small local meshes only on first use. Geometry is in metres with
 // +Y up. The cached shapes are CPU templates, never scene children.
 const trashShapes=new Map()
 function trashShape(name){
   const known=trashShapes.get(name)
   if(known)return known
   const page=batch(true),prior=world.clone(),m=new T.Matrix4(),angles=new T.Euler()
   function piece(id,x,y,z,w,h,d,paint,rx=0,rz=0,ry=0,finish='white'){
     m.makeRotationFromEuler(angles.set(rx,ry,rz,'YXZ'))
     m.scale(scale.set(w,h,d)).setPosition(x,y,z)
     push(page,geom[id],m,paint,cells[finish])
   }
   const disc=(x,r,h,color)=>piece('c8',x,0,0,r,h,r,color,0,-H)
   const box=(x,y,z,w,h,d,color,rz=0)=>piece('box',x,y,z,w,h,d,color,0,rz)
   const cream=0xeee8d3,blue=0x15567d,ink=0x343e47
   world.identity()
   try{
     if(name==='cola'||name==='seltzer'){
       disc(0,.032,.11,name==='cola'?0xb83927:0x528f82)
       disc(.006,.0324,.023,cream)
       for(const x of [-.057,.057])disc(x,.029,.006,chrome)
       disc(.06,.022,.0018,steel)
       box(.061,.009,0,.002,.012,.01,ink)
     }else if(name==='bottle'){
       const plastic=0xbcd3d7
       disc(-.022,.034,.151,plastic)
       disc(-.012,.035,.045,blue)
       disc(.003,.0355,.012,cream)
       piece('s5',.052,0,0,.033,.033,.033,plastic)
       disc(.08,.014,.044,plastic)
       disc(.101,.017,.015,0x306a91)
     }else if(name==='coffee'){
       piece('basket',0,0,0,.042,.111,.042,blue,0,-H)
       disc(-.053,.039,.008,cream)
       for(const x of [.036,.043])disc(x,.0425,.004,gold)
       disc(.056,.045,.011,cream)
       disc(.064,.039,.009,0xd8d5c7)
       box(.069,.029,0,.002,.007,.014,ink)
     }else if(name==='takeout'){
       // Creased natural kraft paper with a twice-folded red closure.
       box(-.018,.002,0,.119,.091,.146,0xb78753,.047)
       for(const side of [-1,1])box(.071,side*.022,0,.071,.007,.145,side>0?0xd0a673:0x97683b,-side*.55)
       box(.102,.009,0,.02,.022,.149,0x8f5d31,.17)
       box(.074,.026,.008,.033,.011,.038,0xa13922,-.55)
     }else if(name==='broadsheet'){
       box(0,0,0,.162,.009,.238,0xd3cebd)
       box(-.031,.006,0,.107,.006,.233,cream,.032)
       box(.05,.013,0,.071,.005,.234,0xe1dfcf,.186)
       box(-.031,.011,-.081,.085,.003,.019,ink,.032)
       box(.048,.016,-.041,.054,.002,.067,0x5a7477,.186)
       for(let i=0;i<5;i++)box(-.031,.011,-.044+i*.03,.093,.002,.007,0x878377,.032)
     }else if(name==='wrapper'){
       for(const s of [-1,1])box(s*.034,0,0,.076,.007,.108,s>0?cream:0xceb688,s*.384)
       box(.028,.002,.022,.052,.002,.025,0xb4854a,.384)
     }else{
       // A newly exposed bottom and a crumpled liner in the visible mouth.
       // A sealed solar compactor never reaches this path.
       const steelBody=name==='sort'||name==='sealed',wire=name==='wire'
       const r=wire?.232:steelBody?.299:.267
       piece('c10',0,wire?.038:.023,0,r,.016,r,steelBody?slate:dark)
       if(name==='sort'){
         piece('c10',0,.796,0,.3,.017,.3,0x141718)
         piece('inside',0,.796,0,.3,.119,.3,0x242723)
       }
       if(name!=='sealed'){
         const y=steelBody?.812:.841
         piece('s5',0,y,0,steelBody?.26:.166,.104,steelBody?.26:.166,0x252621)
         piece('s5',.053,y+.068,-.051,.112,.075,.096,0x383933)
         box(-.05,y+.086,.023,.098,.048,.071,0xcaad7f,-.61)
         piece('s5',-.043,y+.057,.11,.091,.066,.073,0x313938)
       }
     }
   }finally{world.copy(prior)}
   let bottom=Infinity
   for(let i=1;i<page.count*3;i+=3)bottom=min(bottom,page.xyz[i])
   page.lift=.006-bottom
   trashShapes.set(name,page)
   return page
 }
 // One bounded dynamic draw for nearby damaged bins only. No added
 // geometry on normal tiles, no materials, texture uploads or blockers.
 const spills=new Set(),spillNormals=new T.Matrix3()
 let litter=null,litterDirty=false
 function litterPage(){
   const page=batch(true),g=new T.BufferGeometry(),n=k.eco?4096:8192
   reserve(page,n,n*4)
   const buffer=(array,size,normalized=false)=>new T.BufferAttribute(array,size,normalized).setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',buffer(page.xyz,3));g.setAttribute('normal',buffer(page.norm,3,true))
   g.setAttribute('color',buffer(page.colors,3,true));g.setAttribute('uv',buffer(page.uv,2,true))
   g.setIndex(buffer(page.idx,1))
   g.boundingSphere=new T.Sphere()
   const mesh=page.mesh=new T.Mesh(g,baseMat)
   mesh.name='Furniture · spill';mesh.receiveShadow=true
   mesh.matrixAutoUpdate=false;mesh.raycast=()=>{}
   k.scene.add(mesh)
   return page
 }
 function addPiece(dst,src,m){
   const start=dst.count,n=src.count
   if(n+start>dst.capacity||dst.size+src.size>dst.idx.length)return
   const a=m.elements,N=spillNormals.getNormalMatrix(m).elements,p=dst.xyz,norm=dst.norm
   dst.colors.set(src.colors.subarray(0,3*n),3*start)
   dst.uv.set(src.uv.subarray(0,2*n),2*start)
   for(let i=0,j=start*3;i<n*3;i+=3,j+=3){
     const x=src.xyz[i],y=src.xyz[i+1],z=src.xyz[i+2]
     const u=src.norm[i],v=src.norm[i+1],w=src.norm[i+2]
     p[j]=x*a[0]+y*a[4]+z*a[8]+a[12]
     p[j+1]=x*a[1]+y*a[5]+z*a[9]+a[13]
     p[j+2]=x*a[2]+y*a[6]+z*a[10]+a[14]
     const X=u*N[0]+v*N[3]+w*N[6],Y=u*N[1]+v*N[4]+w*N[7],Z=u*N[2]+v*N[5]+w*N[8]
     const scale=127/(hypot(X,Y,Z)||1)
     norm[j]=Math.round(X*scale);norm[j+1]=Math.round(Y*scale);norm[j+2]=Math.round(Z*scale)
   }
   for(let i=0;i<src.size;i++)dst.idx[dst.size++]=start+src.idx[i]
   dst.count+=n
 }
 function drawSpills(){
   if(!spills.size||!k.scene){
     if(litter)litter.mesh.visible=false
     litterDirty=false
     return
   }
   const eye=k.eye||k.camera?.position
   if(!eye)return
   const budget=k.eco?3:5,range=k.eco?34:56
   for(const a of spills){
     let root=a.mesh
     while(root&&root.visible&&root!==k.scene)root=root.parent
     const dx=eye.x-a.x,dz=eye.z-a.z,dy=(eye.y??a.y)-a.y
     a.distance=dx*dx+dz*dz+dy*dy
     const show=a.distance<range*range&&root===k.scene
     if(show!==a.visible){a.visible=show;litterDirty=true}
   }
   if(!litterDirty&&!(litter?.mesh.visible&&spills.size>budget&&abs(eye.x-litter.x)+abs(eye.z-litter.z)>4))return
   litterDirty=false
   const near=Array.from(spills).filter(a=>a.visible)
   if(!near.length){
     if(litter)litter.mesh.visible=false
     return
   }
   if(near.length>budget){near.sort((a,b)=>a.distance-b.distance);near.length=budget}
   const page=litter??=litterPage(),g=page.mesh.geometry
   page.x=eye.x;page.z=eye.z
   page.size=page.count=0
   g.boundingSphere.makeEmpty()
   for(const a of near){
     g.boundingSphere.expandByPoint(v.set(a.x,a.y,a.z))
     addPiece(page,a.body,a.frame)
     for(const e of a.bits)if(a.age>=e.delay){
       const part=trashShape(e.name)
       trajectory(e,a.age-e.delay,part.lift)
       addPiece(page,part,e.frame)
     }
   }
   g.boundingSphere.radius+=6.8
   g.setDrawRange(0,page.size);page.mesh.visible=true
   for(const attr of Object.values(g.attributes))changed(attr,0,page.count*attr.itemSize)
   changed(g.index,0,page.size)
 }
 function unspill(b){
   const a=loose.get(b)?.spill
   if(!a)return
   spills.delete(a);litterDirty=true
   if(!spills.size&&litter)litter.mesh.visible=false
 }
 // Height samples are taken once at launch. Seek a single support
 // surface for the lid, particularly when it crosses the kerb lip.
 function restingPoint(x,z,r,u,v){
   for(const shift of [0,-.41,.39,-.89]){
     const X=x+u*shift,Z=z+v*shift,level=k.world?.measure?.(X,Z)
     if(level===null||level<-.24||level>.03||abs(level+.135)<.001)continue
     const ground=surfaceAt(X,Z)
     const sx=(surfaceAt(X+r,Z)-surfaceAt(X-r,Z))/(2*r)
     const sz=(surfaceAt(X,Z+r)-surfaceAt(X,Z-r))/(2*r)
     if(abs(sx)+abs(sz)<.183)return {X,Z,ground,sx,sz}
   }
   return {X:x,Z:z,ground:surfaceAt(x,z),sx:0,sz:0}
 }
 const spillEuler=new T.Euler()
 function trajectory(e,time,lift){
   // One ballistic flight, two smaller bounces, then a braking skid.
   // Derive the pose from age so playback and reloading agree exactly.
   const u=min(1,time/e.flight),r=min(1,max(0,time-e.flight)/e.skid)
   const f=.764*u*(1.19-.19*u)+.236*r*(2-r)
   const j=r<.638?r/.638:(r-.638)/.362
   const bounce=4*j*(1-j)*(r<.638?1:.246)
   const air=e.h0+e.vy*time-4.905*time*time
   const y=u<1?air:e.land+(e.ground-e.land)*r*(2-r)+e.rise*bounce
   const turns=e.turns,tilt=u<1?turns*u*(1.41-.41*u):bounce*.324
   const spin=e.heading*f+e.yaw*(1-r)
   const m=e.frame
   m.makeRotationFromEuler(spillEuler.set(tilt,spin,u<1?.32*sin(u*2*PI):0,'YXZ'))
   // Ease to the ground normal by first contact, before the skid.
   const a=m.elements,bed=max(0,u*4-3)
   for(let j=0;j<=8;j+=4)a[j+1]+=bed*(a[j]*e.sx+a[j+2]*e.sz)
   m.setPosition(e.x+(e.X-e.x)*f,y+lift,e.z+(e.Z-e.z)*f)
 }
 // The original source leaned its base ring into the sidewalk. Unskew
 // that shear before rotating it, or the same grade gets applied twice
 // when the loose lid lands. Use only the surveyed curb, never a deck.
 function freeBin(q){
   const {b,xyz:p}=q
   const reach=k.eco?.33:.35,limit=k.eco?.2:.24
   const ramp=!k.eco&&k.world?.measure?.(b.x,b.z)===0&&k.shared?.cityRamp
   const sample=(X,Z)=>heights(X,Z)+(ramp?ramp(X,Z,0)??0:0)
   const grade=(x,z)=>max(-limit,min(limit,(
     sample(b.x+x*reach,b.z+z*reach)-sample(b.x-x*reach,b.z-z*reach))/(2*reach)))
   const ax=grade(b.dx,b.dz),az=grade(-b.dz,b.dx)
   const sx=ax*b.dx-az*b.dz,sz=ax*b.dz+az*b.dx
   for(let i=0;i<p.length;i+=3)p[i+1]-=sx*(p[i]-b.x)+sz*(p[i+2]-b.z)
 }
 // Settle on the upper support points of the actual resting footprint,
 // including when the base is on the sidewalk and the lip is on asphalt.
 function findBed(q,stop){
   const {b,u,v,center}=q
   const X=b.x+u*(stop+center),Z=b.z+v*(stop+center),r=.935*center
   const ground=surfaceAt(X,Z)
   const sample=(l,t=0)=>surfaceAt(X+u*l-v*t,Z+v*l+u*t)-ground
   const lo=sample(-r),hi=sample(r),s=max(-.248,min(.248,(hi-lo)/(2*r)))
   const w=max(-.105,min(.105,(sample(0,.184)-sample(0,-.184))/.368))
   const lift=max(0,lo+r*s,hi-r*s,sample(-r*.5)+r*s*.5,sample(r*.5)-r*s*.5)
   return {x:s*u-w*v,z:s*v+w*u,lift,stop}
 }
 function releaseContents(q,src,speed,restore){
   const style=src.variant
   if(style===4)return
   const {b,y,nx:u,nz:v}=q
   freeBin(q)
   const recycling=style===2||style===3,lift=recycling&&speed>=4.36
   const shell=trashShape(recycling?lift?'sort':'sealed':style?'drum':'wire')
   const body={...shell,xyz:shell.xyz.slice(0,3*shell.count),norm:shell.norm.slice(0,3*shell.count)}
   dent(q,speed,body)
   q.axis=new T.Vector3(v,0,-u)
   const a=q.spill=src.spill={x:b.x,y,z:b.z,mesh:src.solid.mesh,body,
     frame:new T.Matrix4(),bits:[],age:0,end:0}
   spills.add(a);litterDirty=true
   let seed=(Math.imul(Math.round(b.x*100),68371)^Math.imul(Math.round(b.z*100),5393))>>>0
   function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   const stop=q.velocity*q.velocity/(2*5.88),side=random()>.5?1:-1
   function launch(name,index){
     const lid=name==='lid',delay=lid?0:.018+index*.022
     const width=lid?side*(1.927+random()*.382):side*(index%2?-1:1)*(.59+.317*index+.145*random())
     const reach=lid?stop+1.24:stop*.74+.916+.384*(index%3)+random()*.531
     const r=lid?.343:name==='broadsheet'?.133:.09
     const rest=restingPoint(b.x+reach*u-width*v,b.z+reach*v+width*u,r,u,v)
     const tilt=delay*q.omega,d=delay*(q.velocity-2.94*delay)+sin(tilt)*.911
     const h0=y+(lid?.864:.921*cos(tilt)+q.radius*sin(tilt))
     const vy=lid?1.93+min(1.11,speed*.08):.91+random()*1.34+min(.69,.048*speed)
     const x=b.x+d*u,z=b.z+d*v
     const land=surfaceAt(x+(rest.X-x)*.764,z+(rest.Z-z)*.764)
     const flight=(vy+Math.sqrt(max(.01,vy*vy+19.62*(h0-land))))/9.81
     const skid=lid?.548:.317+.182*random()
     const e={...rest,name,delay,x,z,land,h0,vy,flight,skid,
       frame:new T.Matrix4(),turns:2*PI*(lid?1:random()<.6?1:2),yaw:lid?0:random()*.94,
       heading:(random()-.5)*(lid?5.81:10.31),rise:lid?.166:.046+random()*.082}
     a.end=max(a.end,flight+skid+delay)
     return e
   }
   if(lift){
     // The colored lid and its recycling slot stay in the original
     // opaque batch. Skip the foot ring between these two spans.
     const size=id=>geom[id].attributes.position.count*3
     const start=size('o12'),end=start+size('c12'),slot=end+size('o12')
     q.lid={a:start,b:end,c:slot,d:slot+size(style===2?'p12':'box'),path:launch('lid',0)}
     q.radius=q.center=0
     for(let i=0;i<q.xyz.length;i+=3){
       if(i>=start&&i<end||i>=slot&&i<q.lid.d)continue
       q.radius=max(q.radius,(q.xyz[i]-b.x)*u+(q.xyz[i+2]-b.z)*v)
       q.center=max(q.center,(q.xyz[i+1]-q.y)*.5)
     }
   }
   if(speed>=2.8&&(!recycling||lift)){
     const contents=style===2?['cola','bottle','seltzer','bottle']:
       style===3?['broadsheet','takeout','wrapper','broadsheet']:
       ['takeout','coffee','cola','wrapper',random()>.5?'bottle':'broadsheet']
     const n=speed<5?2:k.eco?3:contents.length
     for(let i=0;i<n;i++)a.bits.push(launch(contents[i],i))
   }
   q.bed=findBed(q,stop)
   // A sparse tile may otherwise cull the displaced lid while its
   // original bin position slips outside the camera frustum.
   const bounds=src.solid.mesh.geometry.boundingSphere
   if(bounds){
     const c=bounds.center
     bounds.radius=max(bounds.radius,hypot(c.x-b.x,c.y-y,c.z-b.z)+stop+(lift?3.4:1.47))
   }
   if(restore)q.age=a.end+.01
 }
 function moveLid(q){
   const {p,n,xyz,norm,first,b,y,lid}=q
   const e=lid.path
   trajectory(e,q.age,.063)
   const a=e.frame.elements,N=spillNormals.getNormalMatrix(e.frame).elements
   for(let i=lid.a;i<lid.d;i+=3){
     if(i>=lid.b&&i<lid.c)continue
     const j=first+i,x=xyz[i]-b.x,h=xyz[i+1]-y-.927,z=xyz[i+2]-b.z
     const u=norm[i],v=norm[i+1],w=norm[i+2]
     p.array[j]=x*a[0]+h*a[4]+z*a[8]+a[12]
     p.array[j+1]=x*a[1]+h*a[5]+z*a[9]+a[13]
     p.array[j+2]=x*a[2]+h*a[6]+z*a[10]+a[14]
     const X=u*N[0]+v*N[3]+w*N[6],Y=u*N[1]+v*N[4]+w*N[7],Z=u*N[2]+v*N[5]+w*N[8]
     const scale=127/(hypot(X,Y,Z)||1)
     n.array[j]=Math.round(X*scale)
     n.array[j+1]=Math.round(Y*scale)
     n.array[j+2]=Math.round(Z*scale)
   }
 }
 function binType(x,z){
   for(const b of fallen)if(b.part==='bin'&&b.x===x&&b.z===z)return loose.get(b)?.variant
 }
 // Keep the shaft and its mounted names in their existing batches. The
 // head rolls as it falls, so the three metre outreach lands beside the
 // shaft instead of burying it or suspending it above the pavement.
 function lettering(q,src){
   q.layers=[q]
   if(src.end>src.begin&&q.solid.lettering){
     const p=q.solid.lettering.geometry.attributes.position
     q.layers.push({p,xyz:p.array.slice(src.begin,src.end),first:src.begin,last:src.end})
   }
 }
 function shear(q,src,speed){
   const {b,solid,nx,nz}=q
   const side=nx*b.dx+nz*b.dz<0?-1:1
   // The bracket points out over the roadway. A square hit may throw
   // the shaft into the street, but never deep into the shop behind it.
   const hardware=q.device
   const across=b.dx*nz-b.dz*nx
   const out=hardware?max(hardware===channel?-.232:-.462,min(.903,across)):max(.102,min(.812,across))
   const run=side*Math.sqrt(1-out*out)
   q.u=run*b.dx-out*b.dz;q.v=run*b.dz+out*b.dx
   q.turn=-side*Math.asin(out)
   q.omega=min(3.7,.987+speed*.103)
   q.velocity=min(6.16,1.667+.401*speed)
   if(hardware){
     // Roll the panel onto its broad side. Leave the printed faces and
     // retaining bolts in exactly the same frame as their backing plate.
     q.turn=Math.atan2(run,out)
     if(abs(q.turn)>H)q.turn-=side*PI
     q.omega=hardware===channel?min(8.44,2.65+.505*speed):min(5.18,1.25+.243*speed)
     q.velocity=hardware===channel?min(5.69,.553+.446*speed):min(3.32,.289+.218*speed)
   }
   q.stop=q.velocity*q.velocity/(2*7.41)
   // At speed the free shoe must clear the bonnet before the upright
   // shaft reaches the cabin. Follow the natural roll, preferring the
   // street side on a square hit. The bolted plate stays in its batch.
   const drift=nx*q.v-nz*q.u
   const kick=min(1.28,.49*max(0,speed-6-5*abs(drift)))
   const sideKick=(abs(drift)<.048?side:drift<0?-1:1)*kick
   q.pushX=-nz*sideKick;q.pushZ=nx*sideKick;q.pushRate=speed/2.54
   const U=q.u,V=q.v,X=b.x+q.stop*U+q.pushX,Z=b.z+q.stop*V+q.pushZ
   lettering(q,src)
   const length=q.length=q.center*2
   const a=X+length*U,c=Z+length*V
   q.heel=surfaceAt(X,Z);q.toe=surfaceAt(a,c)
   q.bow=surfaceAt(X+U*length*.47,Z+V*length*.47)-(q.heel*.53+q.toe*.47)
   const armX=a-side*3.2*V,armZ=c+side*3.2*U
   if(hardware){
     // The rigid faces bridge concave kerbs. At a convex break, lift
     // just the downhill end until the spine clears the concrete lip.
     if(q.bow>.01){
       if(q.heel<q.toe)q.heel+=q.bow/.53
       else q.toe+=q.bow/.47
     }
     q.bow=0
   }else{
     // A few degrees of extra roll let the outreach meet a sloped road.
     q.turn-=side*max(-.15,min(.15,(surfaceAt(armX,armZ)-q.toe)/3.2))
   }
   const pos=new T.Vector3()
   for(const mesh of [solid.mesh,solid.lettering]){
     if(!mesh)continue
     for(const [x,z] of hardware?[[a,c],[X,Z]]:[[a,c],[armX,armZ],[X,Z]]){
       pos.set(x,q.toe+.14,z)
       mesh.geometry.boundingSphere?.expandByPoint(pos)
       mesh.geometry.boundingBox?.expandByPoint(pos)
     }
   }
   k.night?.extinguish?.(src.light)
 }
 function fallPole(q,h){
   const hardware=q.device
   if(q.tap){
     if(q.age>=.616){releaseTap(q);return}
     q.angle=q.tap*Math.exp(-q.age*7.1)*sin(q.age*22.4)
   }else if(!q.rest){
     const step=min(h,q.velocity/7.41)
     q.travel+=step*(q.velocity-3.705*step)
     q.velocity=max(0,q.velocity-7.41*h)
     q.omega+=(hardware?.gravity||1.74)*h*sin(q.angle)
     q.angle+=h*q.omega
     if(q.angle>=H||q.age>2.24){
       q.angle=H
       if(!q.bounced&&q.age<=2.24){
         q.omega*=-(hardware?.bounce||.113);q.bounced=true
       }else q.rest=true
     }
   }
   if(q.rest){q.angle=H;q.travel=q.stop}
   const {b,y,u,v,angle,travel,heel,toe,bow,length}=q
   const a=cos(angle),s=sin(angle),t=s*s
   const c=cos(q.turn*t),d=sin(q.turn*t)
   const left=q.rest?0:max(0,1-q.age*q.pushRate),slide=1-left*left
   const X=b.x+u*travel+q.pushX*slide,Z=b.z+v*travel+q.pushZ*slide
   // Ground contacts sampled once per impact. Ease the base over the
   // sheared shoe, then let the bent tube rest on the local grade.
   const Y=q.tap?y:y+(heel-y)*t+(hardware?.pad||.172)*s+.129*s*a
   const arc=hardware?0:.049
   for(const layer of q.layers){
     const {p,n,xyz,norm,first,last}=layer
     for(let i=0,j=first;j<last;i+=3,j+=3){
       const dx=xyz[i]-b.x,dz=xyz[i+2]-b.z,h=xyz[i+1]-y
       const x=c*dx+d*dz,z=c*dz-d*dx
       const f=x*u+z*v,m=(a-1)*f+s*h
       const k=h/length,curve=k*(1-k)*4
       const floor=(toe-heel)*k+bow*curve
       p.array[j]=X+x+m*u
       // Hinged street blades and baskets flatten against the ground.
       const rise=Y+a*h-s*f+t*(floor-arc*curve)
       const low=heel+floor+.018
       p.array[j+1]=rise<low&&t>.86?low+(rise-low)*max(.006,(1-t)/.14):rise
       p.array[j+2]=Z+z+m*v
       if(!n)continue
       const nx=c*norm[i]+d*norm[i+2],nz=c*norm[i+2]-d*norm[i]
       const fn=nx*u+nz*v,M=(a-1)*fn+s*norm[i+1]
       n.array[j]=Math.round(nx+M*u)
       n.array[j+1]=Math.round(a*norm[i+1]-s*fn)
       n.array[j+2]=Math.round(nz+M*v)
     }
     changed(p,first,last)
     if(n)changed(n,first,last)
   }
   if(q.shade&&hardware){
     const cx=X+u*s*q.center,cz=Z+v*s*q.center
     const {shadow,shade,base}=q,dy=surfaceAt(cx,cz)-y
     for(let j=shadow,i=0;i<12;j+=3,i+=3){
       shade.array[j]=base[i]+cx-b.x
       shade.array[j+1]=base[i+1]+dy
       shade.array[j+2]=base[i+2]+cz-b.z
     }
     changed(shade,shadow,shadow+12)
   }
 }
 // A dry-barrel shear is a playful, purely visual street response.
 // Never feed its water or loose iron back into the motor. The stable
 // public events also serve the positional sound mixer after car exit.
 const gushers=[]
 let jets
 function hydrantJets(){
   const eco=!!k.eco,slots=eco?2:3,states=[]
   const clamp=n=>max(0,min(1,n))
   const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
   const turn=2*PI,duration=18.8
   let serial=0
   function flow(age){
     // Rise, sustain, main valve closure, then one last low sputter.
     if(age>=.39&&age<=4.1)return 1
     if(age<=.09||age>=10.08)return 0
     return ease(.09,.39,age)*(1-ease(4.1,9.67,age))+
       .106*ease(9.43,9.69,age)*(1-ease(9.69,10.08,age))
   }
   function clock(state,dt){
     const {event:e,peak}=state,t=e.age+=dt
     e.pressure=peak*flow(t)
     e.spray=peak*ease(.18,.67,t)*(1-ease(5.3,11.56,t))
     e.wet=ease(.19,2.1,t)*(1-ease(11.6,duration,t))
   }
   // One shared RGBA-colour batch, matching the existing ImpactFX
   // transparent layer. The opaque white atlas cell provides constant
   // UVs. No animation shaders, particle textures or extra shadow draws.
   const capacity=eco?3072:8192
   const xyz=new Float32Array(capacity*3),rgba=new Float32Array(capacity*4)
   const indices=new Uint16Array(capacity*4),uv=new Uint16Array(capacity*2)
   for(let i=0;i<uv.length;i+=2){
     uv[i]=Math.round(65535*cells.white[0]);uv[i+1]=Math.round(65535*cells.white[1])
   }
   const geo=new T.BufferGeometry()
   const dynamic=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage)
   geo.setAttribute('position',dynamic(xyz,3))
   geo.setAttribute('color',dynamic(rgba,4))
   geo.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
   geo.setIndex(dynamic(indices,1));geo.boundingSphere=new T.Sphere()
   const material=new T.MeshBasicMaterial({map:shared,vertexColors:true,transparent:true,
      depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.3,polygonOffsetUnits:-1})
   material.forceSinglePass=true
   const mesh=new T.Mesh(geo,material)
   mesh.name='Furniture · hydrant runoff'
   mesh.matrixAutoUpdate=false;mesh.raycast=()=>{}
   let vertices=0,size=0,light=1,visibility=1
   // Local conservative envelope for the sprung fastback and its taxi
   // roof sign. Keep a soft margin at the mirrors. This is visual clipping
   // only and does not enter collision, braking, steering or the audio API.
   let hull=null
   const cut=new Uint8Array(capacity)
   // Clear (0), intercepted (1), or under the rocker (2).
   function carRegion(c,x,y,z,pad=0){
     const dx=x-c.x,dz=z-c.z
     const u=dx*c.fx+dz*c.fz,w=dz*c.fx-dx*c.fz
     if(abs(u)>c.L+pad||abs(w)>c.W+.167+pad)return 0
     const h=y-c.y-u*c.pitch-w*c.roll
     if(abs(w)>c.W+pad)return h<.189?2:u>.26&&u<1.02&&h>.734&&h<1.17?1:0
     if(h<.121)return 2
     if(h>2.12+pad)return 0
     const top=c.taxi&&abs(u+.126)<.73&&abs(w)<.44?2.06:
       1.568-.628*ease(.21,1.39,u)-.483*ease(.49,1.93,-u)
     return h<=top+pad?1:0
   }
   function route(s){
     const {x,y,z,age}=s.event
     const car=k.playerCar?.active?k.playerCar:k.parkedCar
     const c=s.car
     let cover=0
     hull=null
     if(car&&Number.isFinite(car.x+car.z+car.fx+car.fz+car.y)&&abs(y-car.y)<.76){
       const {fx,fz}=car
       const U=(x-car.x)*fx+(z-car.z)*fz,W=(z-car.z)*fx-(x-car.x)*fz
       const l=(car.halfLength||2.43)+.043,w=(car.halfWidth||.965)+.036
       if(abs(U)<l+3.6&&abs(W)<w+3.6){
         hull=c
         c.x=car.x;c.y=car.y;c.z=car.z;c.fx=fx;c.fz=fz;c.L=l;c.W=w
         c.taxi=!!car.taxi;c.pitch=car.pitch||0;c.roll=car.roll||0
         const du=l-abs(U),dw=w-abs(W)
         cover=1-ease(.012,.242,-min(du,dw))
         c.cover=cover;c.along=U;c.side=W
         if(cover>.01)for(const o of s.streams){
           // Route to the nearby opening. Do not invent an independent
           // fountain beyond a distant bumper when centred under the car.
           const end=du<1.13&&du<dw*1.35&&o.rank<(1-ease(.19,1.16,du))*.91
           const split=max(.024,min(.976,.5+.495*W/w))
           const sign=end?Math.sign(U):o.rank<split?1:-1
           const f=end?.5+.485*cos(o.angle):sign>0?o.rank/split:(o.rank-split)/(1-split)
           const k=end?W:U,limit=(end?w:l)-.14
           const span=end?.76:1.046
           const lo=max(-limit,k-span),hi=min(limit,k+span)
           const t=lo+f*(hi-lo)
           const u=end?sign*l:t,v=end?t:sign*w
           const d=hypot(u-U,v-W)
           o.nx=sign*(end?fx:-fz);o.nz=sign*(end?fz:fx)
           // Start the water under the return of the sill itself.
           o.x=c.x+u*fx-v*fz-o.nx*.173
           o.z=c.z+u*fz+v*fx-o.nz*.173
           const grade=floor(s,o.x-x,o.z-z)
           o.y=grade+max(.025,min(.085,c.y+u*c.pitch+v*c.roll+.114-grade))
           o.delay=min(.24,d*.076)
           o.power=.99-.103*min(d,2.45)
         }
       }
     }
     // Resume at the shoe, never by snapping a full-height column back
     // into place. Last edge anchors stay in world space as the car leaves.
     if(cover>.77)s.blockedAt=age
     s.free=age-s.blockedAt
     s.divert=max(cover,1-ease(.015,.32,s.free))
     for(const o of s.streams)o.rim=s.divert>o.rank&&o.power>0
   }
   function vertex(x,y,z,r,g,b,a){
     const j=vertices*3,w=vertices*4
     if(hull)cut[vertices]=carRegion(hull,x,y,z)
     xyz[j]=x;xyz[j+1]=y;xyz[j+2]=z
     rgba[w]=r*light;rgba[w+1]=g*light;rgba[w+2]=b*light;rgba[w+3]=a*visibility
     return vertices++
   }
   function tri(a,b,c){
     if(hull){
       const mask=cut[a]|cut[b]|cut[c]
       if(mask&1)return
       if(mask&2){
         // A wide low sheet can straddle the rocker even if one edge
         // runs beneath it. Drop just the triangle that spans the steel.
         const i=3*a,j=3*b,t=3*c
         if(carRegion(hull,(xyz[i]+xyz[j]+xyz[t])/3,(xyz[i+1]+xyz[j+1]+xyz[t+1])/3,
           (xyz[i+2]+xyz[j+2]+xyz[t+2])/3)===1)return
       }
     }
     indices[size++]=a;indices[size++]=b;indices[size++]=c
   }
   function quad(a,b,c,d){tri(a,b,c);tri(c,d,a)}
   function hide(){
     geo.setDrawRange(0,0)
     mesh.visible=false
     if(mesh.parent)mesh.removeFromParent()
   }
   // Resolve terrain once at impact, including the gutter and ramps.
   // The same patch supplies the floor for every droplet and ripple.
   const cellsAcross=eco?12:20,row=cellsAcross+1,mid=cellsAcross/2,radius=3.05,step=radius/mid
   function ground(s,random){
     const {x,y,z}=s.event,n=row*row
     const h=s.floor=new Float32Array(n),sky=s.sky=new Float32Array(n)
     const edge=s.edge=new Float32Array(n),ink=s.ink=new Float32Array(n)
     for(let j=0,i=0;j<row;j++)for(let k=0;k<row;k++,i++){
       h[i]=surfaceAt(x+(k-mid)*step,z+(j-mid)*step)
     }
     // Bias runoff downhill. On a level landing favour the curb face.
     const c=mid*row+mid,a=mid>>1
     let dx=h[c-a]-h[c+a],dz=h[c-a*row]-h[c+a*row]
     const d=hypot(dx,dz)
     if(d>.006){dx/=d;dz/=d}else{dx=s.dx;dz=s.dz}
     for(let j=0,i=0;j<row;j++)for(let k=0;k<row;k++,i++){
       const u=(k-mid)*step,v=(j-mid)*step,r=hypot(u,v)
       const angle=Math.atan2(v,u)+s.phase
       const downstream=max(0,(u*dx+v*dz)/(r||1))
       const depth=clamp((y-h[i])*6)
       const reach=1.98+.421*downstream+.192*depth+.211*random()+
         .154*sin(3*angle)+.11*sin(7*angle)
       edge[i]=r/reach
       ink[i]=.483+.166*random()+.109*depth
       // Keep a broken reflection in the low spots between the tire
       // tracks. Fixed world phase prevents swimming when the camera pans.
       const band=sin(5.312*v+1.571*u+s.phase+.613*sin(angle*3))+.57*cos(6.12*u+3.89*v)
       sky[i]=max(0,band-.71)*(.69+.31*sin(2.187*u-3.91*v))
     }
   }
   function floor(s,x,z){
     const u=clamp(.5+x/(2*radius))*cellsAcross,v=clamp(.5+z/(2*radius))*cellsAcross
     const i=min(cellsAcross-1,u|0),j=min(cellsAcross-1,v|0),h=s.floor,a=j*row+i
     const A=h[a],B=h[a+1],C=h[a+row],D=h[a+row+1]
     if(max(A,B,C,D)-min(A,B,C,D)>.076)return h[Math.round(v)*row+Math.round(u)]
     return (A+(B-A)*(u-i))*(1-v+j)+(C+(D-C)*(u-i))*(v-j)
   }
   function puddle(s){
     const {x,z,wet,age}=s.event
     if(wet<.002)return
     const growth=.21+.81*ease(.12,2.07,age)
     const start=vertices,h=s.floor,shine=.054+.095*s.event.spray
     for(let j=0,i=0;j<row;j++)for(let k=0;k<row;k++,i++){
       const a=wet*s.ink[i]*clamp((growth-s.edge[i])*6.25)
       const sheen=shine*s.sky[i]*(.83+.17*sin(k*2.27+5.3*j+age*1.92))
       vertex(x+(k-mid)*step,h[i]+.009,z+(j-mid)*step,.006+sheen,.014+1.4*sheen,.023+1.86*sheen,a)
     }
     for(let j=0;j<cellsAcross;j++)for(let n=0;n<cellsAcross;n++){
       const a=j*row+n,b=a+1,c=a+row,d=c+1
       if(min(s.edge[a],s.edge[b],s.edge[c],s.edge[d])>=growth)continue
       // Never drape an inclined wet sheet between a raised sidewalk
       // and the asphalt below. The two surfaces wet independently.
       if(max(h[a],h[b],h[c],h[d])-min(h[a],h[b],h[c],h[d])<.076)
         quad(start+a,start+c,start+d,start+b)
     }
   }
   function mouth(s){
     const {x,y,z,age,pressure}=s.event,m=eco?10:16,a=1-ease(14.1,duration,age)
     const first=vertex(x,y+.04,z,.026+.35*pressure,.034+.45*pressure,.044+.55*pressure,.94*a)
     for(let i=0;i<=m;i++){
       const t=i*turn/m,u=cos(t),v=sin(t),k=.071+.073*abs(sin(5*t+s.phase))
       const lip=y+.051+.014*sin(7*t+s.phase)
       const j=vertex(x+.093*u,lip,z+.093*v,.036,.045,.054,.97*a)
       vertex(x+.138*u,lip+.003,z+.138*v,k,k,k*1.07,.96*a)
       vertex(x+.149*u,y-.011,z+.149*v,.035,.041,.043,.98*a)
       if(i){tri(first,j-3,j);quad(j-3,j-2,j+1,j);quad(j-2,j-1,j+2,j+1)}
     }
   }
   // A rippling edge where the underbody flow spreads before it
   // separates into individual streams. The far edge rejoins the local
   // road grade. Only the faces reached by this source are wetted.
   function sheet(s){
     const {age,pressure,x,z}=s.event,c=hull
     if(!c||c.cover<.03||pressure<.026)return
     const n=eco?4:6
     for(let k=0;k<4;k++){
       const side=k<2,sign=k%2?1:-1,r=side?c.W:c.L
       const d=max(0,r-sign*(side?c.side:c.along))
       const force=Math.sqrt(pressure)*c.cover*(1-ease(1.31,2.04,d))*ease(.102+d*.069,.36+d*.074,age)
       if(force<.015)continue
       const nx=sign*(side?-c.fz:c.fx),nz=sign*(side?c.fx:c.fz)
       const tx=side?c.fx:-c.fz,tz=side?c.fz:c.fx
       const u=side?c.along:c.side,l=(side?c.L:c.W)-.063
       const span=.413+.176*d+.172*force,lo=max(-l,u-span),hi=min(l,u+span)
       for(let i=0;i<=n;i++){
         const f=i/n,t=lo+f*(hi-lo),a=4*f*(1-f)*force
         const phase=3.4*k+s.phase+8.47*age+16.1*f
         const reach=force*(.746+.158*sin(phase)+.098*cos(phase*.67))
         const crest=.041+a*(.143+.082*sin(phase*.844))
         const X=c.x+tx*t+nx*(r-.178),Z=c.z+tz*t+nz*(r-.178)
         const Y=floor(s,X-x,Z-z)+.036
         const u0=reach*nx,v0=reach*nz
         const j=vertex(X,Y,Z,.18,.311,.402,.12*a)
         vertex(X+.23*u0,Y+crest*.27,Z+.23*v0,.371,.524,.647,.41*a)
         vertex(X+.56*u0,Y+crest,Z+.56*v0,.826,.959,1.04,.228*a)
         vertex(X+u0,floor(s,X+u0-x,Z+v0-z)+.027,Z+v0,.565,.733,.776,0)
         if(i)for(let r=j;r<j+3;r++)quad(r-4,r-3,r+1,r)
       }
     }
   }
   // Pressure leaves the sill in ragged, low sheets. Vary reach, wave
   // and cross-section independently. No detached vertical rim jets.
   function spill(s,o,n){
     const {x,z,age,pressure}=s.event
     const power=Math.sqrt(pressure)*o.power
     const start=clamp((age-.09-o.delay)*5.5)
     if(start<.02)return
     const phase=age*10.3+o.phase
     const travel=start*power*(1.06+.39*o.out+.247*sin(phase))
     const cross=.64*cos(o.angle)+.31*cos(phase*.47)
     for(let i=0;i<=n;i++){
       const f=i/n,d=f*travel,a=phase-7.86*f
       const t=d*(cross+.129*sin(a*1.37))
       const X=o.x+o.nx*d-o.nz*t,Z=o.z+o.nz*d+o.nx*t
       const h=floor(s,X-x,Z-z)+.023
       const surge=.134+.022*o.lift+.093*sin(a)+.065*sin(a*2.364)
       const lift=power*surge*4*f*(1-f)*ease(.12,.398,d)
       const Y=max(h,o.y+(h-o.y)*f)+lift
       const width=(.056+.052*f)*(.93+.36*cos(phase*1.273-11*f))
       const u=-o.nz*width,v=o.nx*width
       const alpha=start*power*(1-ease(.39,.968,f))*(.496+.433*cos(2.456*a))
       const j=vertex(X-u,Y-.21*lift,Z-v,.393,.51,.612,.019*alpha)
       vertex(X-.52*u,Y+.053*lift,Z-.52*v,.468,.62,.717,.395*alpha)
       vertex(X+.31*u,Y+.146*lift,Z+.31*v,.946,1.007,1.01,.566*alpha)
       vertex(X+u,Y-.28*lift,Z+v,.727,.83,.902,.018*alpha)
       if(i)for(let q=j;q<j+3;q++)quad(q-4,q-3,q+1,q)
     }
   }
   // Thin bright heads trail off into an almost transparent filament.
   // Two independent short trajectories replace each vertical drop when
   // the pipe bursts under a vehicle, using the same bounded page.
   function streak(s,o,view,i){
     const {x,y,z,age}=s.event,r=o.parent
     const cycle=.27+.035*o.lift+.106*i
     const t=(age+o.seed+.269*i)%cycle,launch=age-t
     if(launch<.09+r.delay||launch>10.08)return
     // Launch velocity is constant for the lifetime of a droplet.
     // Cache in sill coordinates so car motion still turns the spray.
     const cache=s.air??=new Float32Array(s.drops.length*10),at=o.index*10+i*5
     if(abs(cache[at]-launch)>.001){
       const a=o.angle+i*3.29+.66*sin(launch*8.27+o.seed)
       cache[at]=launch
       cache[at+1]=2.12+.856*o.out+.614*cos(a)
       cache[at+2]=2.29*sin(a)
       cache[at+3]=(.78+.288*o.lift)*(1+.352*cos(launch*9.4+o.seed+2.13*i))
       cache[at+4]=.72+.28*sin(a*7.54)
     }
     const rate=Math.sqrt(s.peak*flow(launch))*r.power
     if(rate<.056)return
     const out=cache[at+1]*rate,side=cache[at+2]*rate
     const vx=out*r.nx-side*r.nz,vz=out*r.nz+side*r.nx
     const vy=cache[at+3]*rate
     const X=r.x+vx*t,Z=r.z+vz*t
     const ground=floor(s,X-x,Z-z),h=vy*t-4.905*t*t
     let Y=r.y+h,V=vy-9.81*t
     if(Y<ground+.012){
       const kick=t-(vy+Math.sqrt(max(.01,vy*vy+19.62*(r.y-ground))))/9.81
       if(kick<0||kick>.184)return
       Y=ground+.017+kick*(.911-4.905*kick);V=.911-9.81*kick
     }
     const dx=vx*view[0]+V*view[1]+vz*view[2],dy=vx*view[4]+V*view[5]+vz*view[6]
     const norm=Math.sqrt(dx*dx+dy*dy)||1
     const w=o.r*(i?.776:1.13)/norm,d=.022+.011*i
     const u=w*(dy*view[0]-dx*view[4]),v=w*(dy*view[1]-dx*view[5]),b=w*(dy*view[2]-dx*view[6])
     const A=clamp(t*35)*min(1,3*rate)*cache[at+4]
     const j=vertex(X-u,Y-v,Z-b,.616,.784,.894,.291*A)
     vertex(X+u,Y+v,Z+b,1.17,1.258,1.293,.912*A)
     vertex(X-vx*d,Y-V*d,Z-vz*d,.607,.731,.886,0)
     tri(j,j+1,j+2)
   }
   // Cross sections of a free jet. The white ridge travels with the
   // water and breaks away near the crest.
   function stream(s,o,n,view){
     if(o.rim)return spill(s,o,min(n,eco?6:9))
     const {x,y,z,age,pressure}=s.event,rate=Math.sqrt(pressure)
     if(rate<.052)return
     const speed=rate*o.lift,flight=min(age-.09,s.free,speed/9.81*o.end)
     if(flight<.008)return
     const weight=clamp(rate*2.1),fade=clamp(flight*9)
     let ux=view[0],uy=view[1],uz=view[2]
     let contact=-1,cx,cy,cz,vx,vy,vz
     for(let i=0;i<=n;i++){
       const f=i/n,t=f*flight,phase=o.phase+(age-t)*8.7
       const wave=sin(phase*.713),ripple=sin(phase*1.37+f)
       // Give each stream a coherent ballistic arc. Restrict high
       // frequency variation to its edges and entrained air.
       const h=speed*(1+.024*sin(o.phase+age*2.96)+.012*wave)
       const a=o.angle+.166*wave+.058*ripple
       const dx=cos(a),dz=sin(a),out=o.out*rate*(o.core?1.62:.946)
       const r=o.start+t*out*(1+.099*ripple)
       let V=h-9.81*t,A=dx*out+s.dx*rate,B=dz*out+s.dz*rate
       let X=x+dx*r+s.dx*rate*t+.079*t*t,Z=z+dz*r+s.dz*rate*t
       let Y=y+.047+t*(h-4.905*t)
       if(hull){
         if(contact<0&&carRegion(hull,X,Y,Z,.069)===1){
           // A car can brush the side of a free jet even with the shoe
           // clear. Turn that strand at the first intercepted section.
           const {fx,fz}=hull,dx=X-hull.x,dz=Z-hull.z
           const a=dx*fx+dz*fz,b=dz*fx-dx*fz
           const l=hull.L-abs(a),w=hull.W-abs(b),side=w<l
           const dir=side?Math.sign(b):Math.sign(a)
           const nx=dir*(side?-fz:fx),nz=dir*(side?fx:fz)
           const surf=max(.059,.087+min(l,w)),tangent=.75*(B*nx-A*nz)+wave*.33
           cx=X+nx*surf;cz=Z+nz*surf;cy=Y;contact=t
           vx=.92*nx-tangent*nz;vz=.92*nz+tangent*nx;vy=.75+.19*max(0,V)
         }
         if(contact>=0){
           const dt=t-contact
           X=cx+vx*dt;Z=cz+vz*dt;Y=cy+dt*(vy-4.905*dt)
           A=vx;B=vz;V=vy-9.81*dt
           if(Y<floor(s,X-x,Z-z)+.018)break
         }
       }
       const px=V*view[10]-B*view[9],py=B*view[8]-A*view[10],pz=A*view[9]-V*view[8]
       const len=Math.sqrt(px*px+py*py+pz*pz)
       if(len>.002){
         const k=(px*ux+py*uy+pz*uz<0?-1:1)/len
         ux=px*k;uy=py*k;uz=pz*k
       }
       const fragment=.57*sin(phase*2.83+5*f)+.43*ripple
       const width=o.width*(.29+.71*rate)*(1+.417*fragment)*
          (.84+(o.core?2.461:1.34)*f)*(1-.639*f*f)
       const alpha=fade*weight*(1-ease(o.core?.52:.419,1,f))*(.611+.368*fragment)
       const u=ux*width,v=uy*width,w=uz*width
       const lit=.741+.51*fragment*fragment,hi=.126+.339*sin(phase*1.71)
       const j=vertex(X-u,Y-v,Z-w,.181,.291,.394,.014*alpha)
       vertex(X-u*.38,Y-v*.38,Z-w*.38,.362,.505,.591,.316*alpha)
       vertex(X+u*hi,Y+v*hi,Z+w*hi,lit*.89,lit,lit*1.066,.705*alpha)
       vertex(X+u,Y+v,Z+w,.688,.779,.849,.025*alpha)
       if(i)for(let q=j;q<j+3;q++)quad(q-4,q-3,q+1,q)
     }
   }
   // A bounded ring reuses twelve small faces per crown. Anchor each
   // one to a returning bead, so the splashes follow gravity, pressure
   // and the sampled road grade instead of looping at fixed positions.
   function impactRing(s,o,u,v,elapsed,scale){
     if(!s.landing||elapsed>.077||s.event.age-o.splashed<.13)return
     const a=s.ripples[s.cursor],start=s.event.age-elapsed
     if(start-a.start<.197||abs(u)>2.77||abs(v)>2.77)return
     a.start=start;a.u=u;a.v=v;a.scale=scale
     o.splashed=s.event.age
     s.cursor=(s.cursor+1)%s.ripples.length
   }
   // Signed, projected velocity sets streak length. At the top, a
   // foreshortened bead has a small bright head rather than a long line.
   function bead(s,o,view,t,vx,vy,vz,w,opacity){
     const {x,y,z}=s.event
     let u=t*(vx+.084*t),v=t*vz,Y=y+.051+t*(vy-4.905*t),V=vy-9.81*t
     if(Y<y+.45){
       // Dissolve the odd windblown bead at the edge of measured grade
       // rather than drawing a bounce on an extrapolated curb.
       const edge=max(abs(u),abs(v))
       if(edge>radius-.026)return
       if(edge>2.66)opacity*=1-ease(2.66,radius-.026,edge)
       const bed=floor(s,u,v)+.013
       if(Y<bed){
         const hit=(vy+Math.sqrt(max(0,vy*vy+19.62*(y+.051-bed))))/9.81
         const elapsed=t-hit,kick=.65+w*38
         if(elapsed<0||elapsed>kick/4.905)return
         const hu=hit*(vx+.084*hit),hv=hit*vz
         impactRing(s,o,hu,hv,elapsed,kick)
         vx*=.67;vz*=.67;u=hu+elapsed*vx;v=hv+elapsed*vz
         Y=bed+elapsed*(kick-4.905*elapsed);V=kick-9.81*elapsed
         opacity*=.81
       }
     }
     const X=x+u,Z=z+v
     const dx=vx*view[0]+V*view[1]+vz*view[2],dy=vx*view[4]+V*view[5]+vz*view[6]
     const len=Math.sqrt(dx*dx+dy*dy)
     const a=len>.01?dx/len:0,b=len>.01?dy/len:1,l=1.82*w+.0076*len
     const U=l*(a*view[0]+b*view[4]),W=l*(a*view[1]+b*view[5]),R=l*(a*view[2]+b*view[6])
     const P=w*(b*view[0]-a*view[4]),Q=w*(b*view[1]-a*view[5]),S=w*(b*view[2]-a*view[6])
     const j=vertex(X-P,Y-Q,Z-S,.496,.681,.794,.46*opacity)
     vertex(X+P,Y+Q,Z+S,1.218,1.274,1.315,opacity)
     vertex(X-U,Y-W,Z-R,.656,.796,.861,0)
     tri(j,j+1,j+2)
   }
   function drop(s,o,view){
     if(o.parent.rim){streak(s,o,view,0);streak(s,o,view,1);return}
     // Stagger periods by flight duration. Two of every three grains
     // split, using the original five-vertices-per-drop budget on average.
     const t=(s.event.age+o.seed)%(.29+.224*o.lift),launch=s.event.age-t
     if(launch<.09||launch>10.08||t>s.free)return
     if(abs(o.launch-launch)>.001){
       const rate=Math.sqrt(s.peak*flow(launch))
       const angle=o.angle+.513*sin(launch*7.1+o.seed)
       const spread=o.out*(o.parent.core?1.71:1.066)
       o.launch=launch
       o.vx=(spread*cos(angle)+s.dx)*rate
       o.vz=(spread*sin(angle)+s.dz)*rate
       o.vy=rate*o.lift*(1+.069*cos(launch*9.1+o.seed))
       o.size=o.r*(.91+.27*rate)
       o.shine=min(1,3.1*rate)*(.857+.143*sin(8*angle))
     }
     if(o.shine<.095)return
     const {vx,vy,vz,size}=o,a=o.shine*clamp((t-.011)*8)
     bead(s,o,view,t,vx,vy,vz,size,a)
     if(o.twin)bead(s,o,view,t,.885*vx-.412*vz,vy*o.twin,.885*vz+.412*vx,size*.739,a*.819)
   }
   function mist(s,o,view){
     const {x,y,z,age,spray,pressure}=s.event,r=o.parent,edge=r.rim
     const a=(age+o.seed)%1.16/1.16
     const reach=clamp(min(age-.15,edge?1:s.free))*(.63*pressure+.37*spray)
     const shift=edge?.432+1.1*a:.17+.542*a
     const X=edge?r.x+r.nx*shift+o.dx*.24:x+o.dx*shift+s.dx*reach+a*a*.24
     const Z=edge?r.z+r.nz*shift+o.dz*.24:z+o.dz*shift+s.dz*reach
     const Y=edge?r.y+.04+.125*a+reach*.075*o.high:y+.145+.289*a+reach*(o.high+.59*a)
     const radius=(edge?.174+.263*a:.203+.515*a)*o.size
     const alpha=spray*(edge?.168:.135)*4*a*(1-a)
     const j=vertex(X,Y,Z,.723,.829,.904,alpha)
     for(let i=0;i<8;i++){
       const t=turn*i/8,u=cos(t)*radius,v=sin(t)*radius*(edge?.695:1.41)
       vertex(X+u*view[0]+v*view[4],Y+u*view[1]+v*view[5],Z+u*view[2]+v*view[6],.742,.833,.89,0)
       if(i)tri(j,j+i,j+i+1)
     }
     tri(j,j+8,j+1)
   }
   function ripple(s,o){
     const {x,z,age,spray,wet}=s.event,m=o.parent
     const t=m.rim?(age+o.seed)%o.period/o.period:(age-o.start)/.215
     if(t<0||t>=1)return
     const a=wet*spray*4*t*(1-t)
     const u0=m.rim?m.x-x+.91*m.nx+.49*o.dx:o.u
     const v0=m.rim?m.z-z+.91*m.nz+.49*o.dz:o.v
     if(abs(u0)>2.77||abs(v0)>2.77)return
     const r=.018+.164*t,w=.027-.021*t
     const height=m.rim?.013:.092*o.scale*min(1,t*5)*(1-t)*(1-t)
     let last=0
     for(let i=0;i<=6;i++){
       const angle=o.angle+i*.861,dx=cos(angle),dz=sin(angle)
       const u=u0+dx*r,v=v0+dz*r,h=floor(s,u,v)+.012
       const lip=height*(i%2?.89+.29*dx:.151)
       const j=vertex(x+u,h,z+v,.701,.892,.967,.435*a)
       vertex(x+u+dx*w,h+lip,z+v+dz*w,.957,1.02,1.074,(m.rim?.028:i%2?.54:.048)*a)
       if(i&&abs(h-last)<.048)quad(j-2,j-1,j+1,j)
       last=h
     }
   }
   const identity=new T.Matrix4().elements
   function draw(s,view,far){
     const e=s.event
     if(e.age<.09)return
     puddle(s)
     route(s)
     if(s.divert<.93)mouth(s)
     if(e.age>11.56){hull=null;return}
     if(!far)sheet(s)
     s.landing=!far&&e.wet*e.spray>.16
     if(e.spray>.016)for(let i=0;i<s.mist.length;i+=far?2:1)mist(s,s.mist[i],view)
     if(e.pressure>.002){
       for(let i=0;i<s.streams.length;i+=far?2:1)stream(s,s.streams[i],far?8:eco?10:14,view)
     }
     for(let i=0;i<s.drops.length;i+=far?3:1)drop(s,s.drops[i],view)
     if(s.landing)for(const o of s.ripples)ripple(s,o)
     hull=null
   }
   function remove(i){
     states.splice(i,1);gushers.splice(i,1)
     if(!states.length)hide()
   }
   function open(q,speed){
     const {b,y}=q,{x,z}=b
     if(states.length===slots)remove(0)
     let seed=Math.imul(x*1731,4723)^Math.imul(z*1997,7829)
     function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
     const event={id:++serial,x,y,z,speed,duration,age:0,pressure:0,spray:0,wet:0}
     const s={event,group:q.solid.group,car:{},cursor:0,blockedAt:-15,phase:turn*random(),peak:.28+.72*ease(.86,6.4,speed),
       dx:q.nx*.231,dz:q.nz*.231,streams:[],drops:[],mist:[],ripples:[]}
     ground(s,random)
     for(let i=0;i<(eco?8:14);i++){
       const core=i%3===0,fan=i%3===2
       s.streams.push({core,angle:s.phase+i*2.4,phase:turn*random(),rank:(i*5%(eco?8:14)+.5)/(eco?8:14),
         lift:core?9.15+random():fan?3.68+2.45*random():6.41+2.33*random(),
         out:core?.198+.476*random():fan?1.17+.614*random():.615+.623*random(),
         start:core?.024:fan?.08:.054,width:core?.064:fan?.036:.038,
         end:fan?1.539+.347*random():1.102+.317*random()})
     }
     for(let i=0;i<(eco?88:204);i++){
       const o=s.streams[i%s.streams.length],period=2.32+random()*.47
       s.drops.push({index:i,parent:o,period,seed:random()*period,angle:o.angle+.613*(random()-.5),
         twin:i%3?.807+.299*((i*.618)%1):0,launch:-10,splashed:-1,size:0,shine:0,vx:0,vz:0,vy:0,
         out:o.out*(.6+.766*random()),lift:o.lift*(.72+.28*random()),r:.007+.017*random()})
     }
     for(let i=0;i<(eco?7:15);i++){
       const a=turn*random()
       s.mist.push({parent:s.streams[i%s.streams.length],seed:random(),dx:cos(a),dz:sin(a),
         high:i%3?.41+4.49*random():.07,size:.67+.53*random()})
     }
     for(let i=0;i<(eco?5:11);i++){
       const a=i*2.4+s.phase,r=.157+.78*random()
       s.ripples.push({parent:s.streams[i%s.streams.length],dx:cos(a)*r,dz:sin(a)*r,
         start:-1,u:0,v:0,scale:0,angle:turn*random(),seed:random(),period:.261+.347*random()})
     }
     states.push(s);gushers.push(event)
   }
   function update(dt){
     const eye=k.eye||k.camera?.position,view=k.camera?.matrixWorld?.elements||identity
     vertices=size=0
     geo.boundingSphere.makeEmpty()
     light=.139+.861*clamp(k.lens?.day?.value??k.daylight?.day??1)
     for(let i=states.length-1;i>=0;i--){
       const s=states[i],e=s.event
       clock(s,Number.isFinite(dt)?max(0,dt):0)
       if(e.age>=duration){remove(i);continue}
       if(!eye||!k.scene||!s.group.parent||!s.group.visible)continue
       const d=(eye.x-e.x)**2+((eye.y??e.y)-e.y)**2+(eye.z-e.z)**2
       if(d>(eco?54:84)**2)continue
       visibility=1-ease((eco?41:68)**2,(eco?54:84)**2,d)
       geo.boundingSphere.expandByPoint(v.set(e.x,e.y+2,e.z))
       draw(s,view,d>29*29)
     }
     if(!size){hide();return}
     geo.boundingSphere.radius+=6.4
     geo.setDrawRange(0,size)
     changed(geo.attributes.position,0,vertices*3)
     changed(geo.attributes.color,0,vertices*4)
     changed(geo.index,0,size)
     if(!mesh.parent)k.scene.add(mesh)
     mesh.visible=true
   }
   function clear(group){
     const previous=states.length
     for(let i=states.length-1;i>=0;i--)if(!group||states[i].group===group)remove(i)
     if(previous!==states.length)hide()
     if(!group){geo.dispose();material.dispose()}
   }
   return {open,update,clear}
 }
 function impact(b,nx,nz,speed,restore=false,tap=false){
   const src=loose.get(b)
   const magnitude=hypot(nx,nz)
   if(!src||locked(b)||!(speed>.09)||!Number.isFinite(magnitude+speed)||magnitude<.001)return false
   const hardware=device(b),car=k.playerCar
   if(hardware&&!tap&&!restore&&speed<hardware.limit&&
       !(car?.active&&hypot(car.speed,car.drift)>=hardware.limit))return false
   if(src.tap)releaseTap(src.tap)
   nx/=magnitude;nz/=magnitude
   const {solid,first,last,shadow,seat}=src
   const bench=b.part==='bench',hydrant=b.part==='hydrant'
   // Bench feet pivot about the long rail. Bins can fall in any
   // direction. A sheared hydrant travels less than a loose basket.
   const side=b.dx*nz-b.dz*nx<0?-1:1
   const u=bench?-b.dz*side:nx,v=bench?b.dx*side:nz
   const q={b,solid,u,v,nx,nz,first,last,shadow,seat,
     angle:0,omega:min(9,2.75+speed*.48),travel:0,age:0,
     velocity:min(hydrant?2.18:bench?3.15:5.31,.32+speed*(hydrant?.22:bench?.31:.54)),
     radius:bench?.265:0,center:bench?.36:0,fall:0,
     y:b.ground-.145,floor:b.ground-.145}
   if(seat){
     q.axis=new T.Vector3(v,0,-u)
     q.turn=new T.Matrix4()
     q.origin=new T.Matrix4().makeTranslation(-b.x,-q.y,-b.z)
     q.rig=[seat,...seat.feet].map(p=>[p.matrix,p.matrix.clone()])
   }else{
     const data=solid.mesh?.geometry.attributes
     if(!data||last<=first)return false
     q.p=data.position;q.n=data.normal
     q.xyz=q.p.array.slice(first,last)
     q.norm=q.n.array.slice(first,last)
     // Find the actual edge that will meet the ground. A recycling
     // lid, hydrant cap or the corner of a rectangular bin can land
     // several centimetres beyond the nominal base radius.
     for(let i=0;i<q.xyz.length;i+=3){
       q.radius=max(q.radius,(q.xyz[i]-b.x)*u+(q.xyz[i+2]-b.z)*v)
       q.center=max(q.center,(q.xyz[i+1]-q.y)*.5)
     }
   }
   if(hardware)q.device=hardware
   if(tap){
     lettering(q,src)
     q.tap=(hardware===channel?.062:.014)*min(1,speed/hardware.limit)
     q.heel=q.toe=q.y;q.length=2*q.center
     q.pushRate=q.pushX=q.pushZ=q.turn=q.bow=0
     src.tap=q;moving.add(q)
     return false
   }
   if(b.part==='lamp'||hardware)shear(q,src,speed)
   if(b.part==='bin'){
     releaseContents(q,src,speed,restore)
     dent(q,speed)
   }
   if(shadow>=0&&solid.shade){
     q.shade=solid.shade.geometry.attributes.position
     q.base=q.shade.array.slice(shadow,shadow+12)
   }
   b.down=true;fallen.add(b)
   if(restore){
     // A returning tile receives the final pose before its first draw.
     q.rest=true;q.angle=H;q.travel=q.velocity*q.velocity/(2*5.88)
     q.velocity=0;q.floor=-Infinity
     settleOne(q,0)
   }else{
     if(hydrant)(jets??=hydrantJets()).open(q,speed)
     if(b.part==='lamp'||b.part==='bin'||hardware){
       const key=damageKey(b,src)
       damageLog.set(key,[nx,nz,speed])
       if(damageLog.size>128)damageLog.delete(damageLog.keys().next().value)
     }
     moving.add(q);k.shadowDirty=true
   }
   return true
 }
 // A slight bumper contact gives a short spring response. Use the same
 // impact ID the sound layer sees. Keep its active collider and restore
 // every byte before a second strike or a transition to a full fall.
 let lastTap
 function brush(e){
   lastTap=e
   if(e.kind!=='post'&&e.kind!=='kiosk'||e.age>.22||e.normalSpeed<=.09)return
   for(const b of boxes(e.x,e.z,.24)){
     if(b.part!==e.kind||!b.mass||e.normalSpeed>=device(b).limit)continue
     impact(b,-e.nx,-e.nz,e.normalSpeed,false,true)
     break
   }
 }
 function releaseTap(q){
   for(const {p,n,first,last,xyz,norm} of q.layers){
     p.array.set(xyz,first);changed(p,first,last)
     if(n){n.array.set(norm,first);changed(n,first,last)}
   }
   moving.delete(q)
   const src=loose.get(q.b)
   if(src)src.tap=null
 }
 function settleFixtures(dt){
   const h=min(.08,max(0,dt))
   for(const q of moving)settleOne(q,h)
 }
 function settleOne(q,h){
     const {b,u,v,y,first,last,seat}=q
     q.age+=h
     if(b.part==='lamp'||q.device){
       fallPole(q,h)
       if(q.rest){moving.delete(q);k.shadowDirty=true}
       return
     }
     // Gravity accelerates the fall. Dry friction slows the sliding
     // base independently of the short rebound on first contact.
     const step=min(h,q.velocity/5.88)
     q.travel+=step*(q.velocity-step*2.94)
     q.velocity=max(0,q.velocity-5.88*h)
     if(!q.rest){
       q.omega+=h*11.7*sin(q.angle)
       q.angle+=q.omega*h
       if(q.angle>=H){
         q.angle=H
         if(q.bounced||q.omega<1.1)q.rest=true
         else{q.omega*=-.17;q.bounced=true}
       }
     }
     const a=cos(q.angle),s=sin(q.angle),dx=q.nx*q.travel,dz=q.nz*q.travel
     const X=b.x+dx,Z=b.z+dz
     const cx=X+u*s*q.center,cz=Z+v*s*q.center
     const surface=surfaceAt(cx,cz)
     // A basket rolling off a kerb falls to the new roadbed. Keep
     // gravity continuous across the height discontinuity.
     q.fall+=9.81*h
     q.floor=max(surface,q.floor-h*q.fall)
     if(q.floor===surface)q.fall=0
     const blend=q.bed?s*s*min(1,q.travel/q.bed.stop):0
     const sx=blend?q.bed.x*blend:0,sz=blend?q.bed.z*blend:0
     const rise=q.floor-y+q.radius*s+(blend?q.bed.lift*blend:0)
     if(seat){
       q.turn.makeRotationAxis(q.axis,q.angle).setPosition(X,y+rise,Z).multiply(q.origin)
       for(const [dest,source] of q.rig)dest.multiplyMatrices(q.turn,source)
       seating.shifted(seat)
     }else{
       const {p,n,xyz,norm}=q
       for(let j=first,i=0;j<last;j+=3,i+=3){
         const f=(xyz[i]-b.x)*u+(xyz[i+2]-b.z)*v,z=xyz[i+1]-y
         const m=(a-1)*f+s*z
         p.array[j]=xyz[i]+dx+m*u
         p.array[j+2]=xyz[i+2]+dz+m*v
         p.array[j+1]=y+rise+a*z-s*f+sx*(p.array[j]-cx)+sz*(p.array[j+2]-cz)
         const F=norm[i]*u+norm[i+2]*v,A=(a-1)*F+s*norm[i+1]
         n.array[j]=Math.round(norm[i]+A*u)
         n.array[j+1]=Math.round(a*norm[i+1]-s*F)
         n.array[j+2]=Math.round(norm[i+2]+A*v)
       }
       changed(p,first,last);changed(n,first,last)
     }
     if(q.shade){
       const {base,shade,shadow}=q
       for(let j=shadow,i=0;i<12;j+=3,i+=3){
         shade.array[j]=base[i]+cx-b.x
         shade.array[j+2]=base[i+2]+cz-b.z
         shade.array[j+1]=blend?q.floor+.006+sx*(base[i]-b.x)+sz*(base[i+2]-b.z):base[i+1]+rise-q.radius*s
       }
       changed(shade,shadow,shadow+12)
     }
     if(q.spill){
       q.spill.age=q.age
       const frame=q.spill.frame.makeRotationAxis(q.axis,q.angle)
       const m=frame.elements
       for(let j=0;j<=8;j+=4)m[j+1]+=m[j]*sx+m[j+2]*sz
       frame.setPosition(X,y+rise+sx*(X-cx)+sz*(Z-cz),Z)
       if(q.lid)moveLid(q)
       litterDirty=true
     }
     const settled=q.rest&&!q.velocity&&!q.fall
     if(settled&&!q.indexed&&(b.part==='bin'||b.part==='bench')){
       q.indexed=true
       indexDowned(q)
     }
     if(settled&&(!q.spill||q.age>=q.spill.end)||q.age>(q.spill?2.1:1.5)){
       moving.delete(q);k.shadowDirty=true
     }
 }
 function fold(timeStep){
   const car=k.playerCar||k.parkedCar
   const relax=Math.exp(-13*min(.11,max(.001,timeStep)))
   for(const sheet of softPosts.values()){
     const near=car?.active&&abs(car.x-sheet.x)<88&&abs(car.z-sheet.z)<88
     if(!near&&!sheet.recover)continue
     sheet.recover=false
     const {p,n,positions,normals}=sheet
     let start=Infinity,end=0
     for(const post of sheet.items){
       const {x,y,z}=post
       let pressure=0
       if(near&&abs(x-car.x)<4&&abs(z-car.z)<4&&abs(car.y-y)<.55){
         const dx=x-car.x,dz=z-car.z
         const gap=max(abs(dx*car.fx+dz*car.fz)-car.halfLength,abs(dz*car.fx-dx*car.fz)-car.halfWidth)
         const t=max(0,min(1,(.415-gap)/.407))
         pressure=t*t*(3-2*t)
         if(pressure&&!post.bend){
           const sign=car.speed<-.02?-1:1
           post.fx=sign*car.fx;post.fz=sign*car.fz
         }
       }
       let bend=max(pressure,post.bend*relax)
       if(bend<.0017)bend=0
       if(bend)sheet.recover=true
       if(bend===post.bend)continue
       post.bend=bend
       const a=cos(1.516*bend),b=sin(1.516*bend),u=post.fx,v=post.fz
       start=min(start,post.first);end=max(end,post.last)
       for(let j=post.first;j<post.last;j+=3){
         const i=j-sheet.offset,h=positions[i+1]-y
         const d=(positions[i]-x)*u+(positions[i+2]-z)*v
         const m=(a-1)*d+b*h
         p.array[j]=positions[i]+m*u
         p.array[j+1]=y+a*h-b*d
         p.array[j+2]=positions[i+2]+m*v
         const D=normals[i]*u+normals[i+2]*v,H=normals[i+1],M=(a-1)*D+b*H
         n.array[j]=Math.round(normals[i]+M*u)
         n.array[j+1]=Math.round(a*H-b*D)
         n.array[j+2]=Math.round(normals[i+2]+M*v)
       }
     }
     if(start>=end)continue
     for(const buffer of [p,n]){
       const r=buffer.updateRanges[0]
       if(!r)buffer.addUpdateRange(start,end-start)
       else{
         const first=min(start,r.start)
         r.count=max(end,r.start+r.count)-first;r.start=first
       }
       buffer.needsUpdate=true
     }
   }
 }
 let lastFrame=-1
 function update(time,dt=1/60){
   seating?.update()
   const e=k.playerCar?.impact
   if(e&&e!==lastTap)brush(e)
   if(moving.size)settleFixtures(dt)
   if(spills.size||litterDirty)drawSpills()
   if(gushers.length)jets.update(dt)
   if(softPosts.size)fold(dt)
   warning.value=Math.floor(time*2)&1
   const u=(time%88+88)%88,axis=u<44?0:1,v=u-44*axis
   const tick=v<28?0:v<42?1+Math.floor(2*(v-28)):v<43?29:30
   const p=phase(time),lamp=p==='X'?1:p==='x'?2:p==='Z'?3:p==='z'?4:0
   const key=tick+axis*32+lamp*64
   if(lastFrame===key)return
   lastFrame=key
   const X=signals.value[0],Z=signals.value[1]
   X.set(p==='X'?2:p==='x'?1:0,1,0)
   Z.set(p==='Z'?2:p==='z'?1:0,1,0)
   const a=axis?Z:X
   if(!tick&&a.x===2)a.y=0
   else if(tick>0&&tick<29&&a.x!==0){
     a.y=(tick&1)?2:3
     a.z=14-((tick-1)>>1)
   }else if(tick===29&&p==='-')a.y=2
 }
 update(0)
 // Work orders may describe several plaques on one mounting channel.
 // Regulatory plates retain their surveyed height, arrow and schedule.
 function restriction(c,[kind,size,rate,schedule,sign],r){
   const h=size===1?86:size===2?172:size===3?256:340
   const paper='#dfe2d9',red='#ae1221',green='#0f6349',blue='#145091'
   const negative=kind==='standing'||kind==='stopping'
   const zone=kind==='zone'
   const fg=negative||zone?paper:kind==='metered'?green:red
   const bg=negative?red:zone?blue:paper
   c.scale(1,r*64/h)
   paint(c,0,0,256,h,bg)
   c.strokeStyle=fg;c.lineWidth=3;c.beginPath();c.roundRect(7,8,242,h-16,9);c.stroke()
   const line=(text,x,y,w,px,col=fg)=>font(c,x,y,w,text,px,col,800)
   if(zone){
      line('Zone',59,55,75,32)
      line(rate,169,60,141,43)
      return
   }
   const arrow=y=>{
     paint(c,32,y-5,190,10,fg)
     for(let t of [-1,1])if(!sign||sign===t){
       c.fillStyle=fg;c.beginPath()
       c.moveTo(128+104*t,y)
       c.lineTo(128+74*t,y-16);c.lineTo(128+74*t,y+16)
       c.fill()
     }
   }
   if(kind==='sweep'){
      c.strokeStyle=red;c.lineWidth=6;c.beginPath();c.arc(46,55,25,0,2*PI);c.stroke()
      c.strokeStyle=navy;c.lineWidth=4;c.beginPath();c.moveTo(59,37);c.lineTo(42,58);c.stroke()
      c.fillStyle=navy;c.beginPath();c.moveTo(44,52);c.lineTo(26,56);c.lineTo(42,74);c.lineTo(49,57);c.closePath();c.fill()
      c.strokeStyle=red;c.lineWidth=5;c.beginPath();c.moveTo(28,36);c.lineTo(64,74);c.stroke()
   }
   if(kind==='commercial'||kind==='metered'){
      const commercial=kind==='commercial'
      line(rate,51,98,64,98)
      line('hour',145,43,118,40)
      line('metered',162,76,148,35)
      line('parking',160,108,144,34)
      if(commercial){
        paint(c,8,120,240,78,fg)
        line('COMMERCIAL',128,152,212,33,paper)
        line('VEHICLES ONLY',128,184,214,30,paper)
      }
      const y0=commercial?200:114
      const spaced=schedule.replace(' EXCEPT Sun','').split(/\s(?=\d{1,2}[:ap]|Sat\b)/)
      if(schedule.includes('EXCEPT Sun'))spaced.push('Except Sunday')
      const step=(h-49-y0)/spaced.length
      spaced.forEach((s,i)=>line(s,128,y0+step*(i+.83),216,min(step*.91,43)))
   }else if(kind==='sweep'){
      const parts=schedule.replace(' EXCEPT Sun','').split(/\s(?=\d{1,2}[:ap])/)
      if(schedule.includes('EXCEPT Sun'))parts.push('Except Sunday')
      if(parts.length===1)parts.push('Street Cleaning')
      line(parts[0],158,63,151,35)
      line(parts.slice(1).join(' '),128,111,211,37)
   }else{
      const title=kind==='truck'?'Truck Loading Only':kind==='loading'?'Loading Only':'NO '+kind.toUpperCase()
      const anytime=schedule==='ANYTIME'
      line(title,128,53,209,38)
      if(anytime)line('Anytime',128,108,202,52)
      else{
        let rows=schedule.split(/\s(?=\d{1,2}[:ap])/)
        if(rows.length>2)rows=[rows[0],rows.slice(1).join(' ')]
        const step=(h-106)/max(1,rows.length)
        for(let i=0;i<rows.length;i++)line(rows[i],128,55+step*(i+.84),211,min(43,.96*step))
      }
   }
   arrow(h-31)
 }
 function matrix(x,y,z,w,h,d){return mat4.makeScale(w,h,d).setPosition(x,y,z)}
 // NYC DOT MA-001 and MA-002. Test the 20 ft swing against this
 // tile's surveyed roadbeds and fixtures. Don't depend on the order
 // neighboring tiles arrive, or infer a gantry just from a street name.
 // Matched to the three curb fits by the Park Avenue viaduct.
 function west42(x,z){return x===-83.46&&z===-3822.88}
 function suspension(records){
   const arms=new Map(),measure=k.world?.measure
   if(!measure)return arms
   const candidates=[],posts=[],unit=window.CityGeo?.unit||160
   let trees
   for(const f of records){
     if(f[2]!=='signal'&&f[2]!=='lamp')continue
     posts.push(f)
     if(f[2]!=='signal')continue
     const [x,z,,,m]=f,i=Math.floor(x/unit),j=Math.floor(z/unit)
     if(!trees)trees=k.world.live?.get(i+'_'+j)?.data?.d?.t||[]
     const X=x-i*unit,Z=z-j*unit
     // The two outgoing sidewalk legs fix the road side, including
     // poles whose nearest curb is actually on the other street.
     for(const dir of m[0]){
       const dx=sin(dir),dz=cos(dir)
       const side=sin(dir-m[3])+sin(dir-m[4])
       if(abs(side)<.41||m[0].some(h=>h!==dir&&cos(dir-h)>.56)||max(cos(dir-m[3]),cos(dir-m[4]))>.77)continue
       const s=side<0?-1:1,u=s*dz,v=-s*dx
       const inside=(a,b,p)=>a>p&&a<unit-p&&b>p&&b<unit-p
       if(!inside(X,Z,1.52)||!inside(X+u*6.096,Z+v*6.096,1.66))continue
       // Width on the receiving street, slightly past the return.
       // Ignore split medians and narrow throats; retain the side bracket.
       let width=0
       for(let l of [7.7,10.7,13.5,16.5,20]){
         const a=l*u-dx*2.55,b=l*v-dz*2.55
         if(!inside(X+a,Z+b,0)||measure(x+a,z+b)!==-.145)break
         width=l
       }
       if(width<7.7)continue
       // Leave room for the flange at the west end of the E 42nd arch.
       for(const fore of west42(x,z)?[-.26,-.92]:[0,.92,-.92]){
         const span=Math.sqrt(6.096**2-fore*fore),a=span*u+fore*dx,b=span*v+fore*dz
         const onLane=(l,t)=>measure(x+l*a+t*dx,z+l*b+t*dz)===-.145
         if(!onLane(1,0)||!onLane(.89,.28)||!onLane(1.1,.35)||!onLane(.62,.97))continue
         // Maintain truck clearance over a rising cross street.
         const lift=max(0,heights(x+a,z+b)-heights(x,z))
         if(lift>.34)continue
         const score=width+(m[0].length===1?24:0)-abs(fore)*2
         candidates.push({x,z,m,dir,score,a,b,span:s*span,fore,lift})
       }
     }
   }
   function distance(p,x,z){
     const u=x-p.x,v=z-p.z,t=max(0,min(1,(u*p.a+v*p.b)/(6.096**2)))
     return hypot(u-t*p.a,v-t*p.b)
   }
   function clash(p,q){
     if(abs(p.x-q.x)>14||abs(p.z-q.z)>14)return false
     const x=q.x-p.x,z=q.z-p.z,d=p.a*q.b-p.b*q.a
     if(abs(d)>.001){
       const a=(x*q.b-z*q.a)/d,b=(x*p.b-z*p.a)/d
       if(a>0&&a<1&&b>0&&b<1)return true
     }
     return min(distance(p,q.x+q.a,q.z+q.b),distance(q,p.x+p.a,p.z+p.b))<1.43
   }
   candidates.sort((p,q)=>q.score-p.score)
   // Favor one overhead indication for each approach before assigning
   // a second mast to a direction already covered at this junction.
   for(let pass=0;pass<2;pass++)next:for(const p of candidates){
     if(arms.has(p.m))continue
     if(!pass)for(const q of arms.values()){
       if(abs(q.dir-p.dir)<.08&&hypot(p.x-q.x,p.z-q.z)<35)continue next
     }
     for(const [x,z,kind,,m] of posts){
       if(m===p.m||abs(x-p.x)>8||abs(z-p.z)>8)continue
       if(distance(p,x,z)<(kind==='signal'?1.65:.79))continue next
     }
     for(const [x,z] of trees)if(abs(x-p.x)<9&&abs(z-p.z)<9&&distance(p,x,z)<2.22)continue next
     for(const q of arms.values())if(clash(p,q))continue next
     arms.set(p.m,p)
   }
   return arms
 }
 function tile(records,group,detail){
   stage(records,group,detail,false).next()
 }
 function* stage(records,group,detail,sliced=true){
   const pages=sparePages||[batch(true),batch(),batch(),batch()]
   sparePages=null
   try{yield* fixtures(records,group,detail,pages,sliced)}
   finally{
     // A jump can cancel the block after allocating its street-name
     // atlas, before a mesh owns it. Unpublished labels stay on the
     // job's own pages until completion or cancellation.
     pages.pendingLabels?.dispose()
     pages.pendingLabels=null
     sparePages??=pages
   }
 }
 // The pre-fit survey already avoids curves, gratings, sidewalk beds,
 // taxi crossings, bus poles, tree wells and clear walking lanes. Apply
 // the live exclusions here, after bespoke portals and vendors resolve.
 const index=k.curbSurvey?.[1],profiles=k.curbSurvey?.[0],stock=new WeakMap()
 // WalkNYC Path, Area and Neighborhood totems. The two maps are
 // original local street diagrams. Rotate the survey, the direction
 // arrows and the north needle together for the opposite face.
 const cases=[[.457,2.642],[.864,2.591],[1.27,2.54]]
 const destinations=['times','central','chrysler','empire','flatiron','washington','bridge','bethesda','oneworld','oculus','memorial','herald','met','lincoln','union','columbus','bryant','rockefellerPlaza','patrick','moma','madison','battery','pier17','wall','bull','grandarmy','highline','penn','chelsea','seaport','guggenheim','soho','mott','statue','brookfield','wintergarden','esb','amnh','cityhall','un','pier57','whitney']
 function guideMap(c,width,height,source,back){
    const [ix,iz,angle,type,address,one,two,site,area,roads,stops,shapes]=source
    const f=back?-1:1,x=ix*.01,z=iz*.01,r=angle*.0001
    const ink='#242b2e',white='#f4f1e7',yellow='#f2c24e',smoke='#bcc7ca'
    const W=[151,240,293][type],H=[695,531,434][type]
    c.scale(width/W,height/H)
    c.beginPath();c.rect(0,0,W,H);c.clip()
    const text=(t,x,y,w,size,color=white,weight=600,center=false)=>{
       c.fillStyle=color;c.font=weight+' '+size+'px Arial'
       c.textAlign=center?'center':'left';c.fillText(String(t||''),x,y,w)
    }
    const dot=(x,y,r,color)=>{
       c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,2*PI);c.fill()
    }
    const arrow=(x,y,a,L,color)=>{
       c.save();c.translate(x,y);c.rotate(a);c.beginPath()
       c.moveTo(-L,0);c.lineTo(L,0);c.moveTo(.17*L,-.77*L);c.lineTo(L,0);c.lineTo(.17*L,.77*L)
       c.lineWidth=L*.31;c.strokeStyle=color;c.stroke();c.restore()
    }
    const trim=t=>String(t||'').trim().replace(/\s+/g,' ').replace(/\bStreet\b/g,'St').replace(/\bAvenue\b/g,'Ave').replace(/\bBoulevard\b/g,'Blvd').replace(/\b(West|East) (\d)/g,(_,d,n)=>d[0]+' '+n)
    const lineColor=()=> '#25525b'
    const lines=stops[0]?.[3]?.replace(/[^A-Z0-9]/g,'').slice(0,type===0?6:9)||''
    const targets=[]
    for(const [u,v,t] of stops)targets.push([u,v,trim(t).split('/')[0]+' subway',hypot(u,v),true])
    const places=k.directory?.places
    if(places)for(let key of destinations){
       const place=places[key]
       if(!Array.isArray(place))continue
       const [title,X,Z]=place,dx=X-x,dz=Z-z,L=hypot(dx,dz)
       if(!(L>34&&L<864)||typeof title!=='string')continue
       targets.push([cos(r)*dx-sin(r)*dz,sin(r)*dx+cos(r)*dz,title.split(' · ')[0],L,false])
    }
    targets.sort((a,b)=>(a[3]+(a[4]?111:0))-(b[3]+(b[4]?111:0)))
    const clip=(X,Y,w,h,overview)=>{
       c.save();c.beginPath();c.rect(X,Y,w,h);c.clip()
       const U=X+w*.5,V=Y+h*.5,S=overview?max(w,h)/622:max(max(w,h)/605,min(w,h)/(type===2?353:272))
       const u=a=>U+f*a*S,v=b=>V+f*b*S
       paint(c,X,Y,w,h,'#90bfd4')
       for(const poly of shapes){
          c.fillStyle=[overview?'#a7b2b2':'#cacdc7','#80bc81','#80adcb'][poly[0]]
          c.beginPath();c.moveTo(u(poly[1]),v(poly[2]))
          for(let j=3;j<poly.length;j+=2)c.lineTo(u(poly[j]),v(poly[j+1]))
          c.closePath();c.fill()
       }
       const labels=new Set(),rx=w*.5/S+6,ry=h*.5/S+6
       if(!overview&&k.world?.live?.get){
          // Print the actual towers and street walls already streamed beside
          // this pylon. Each height range costs one path. The smaller index
          // map, park polygons and centre lines are always available even
          // at a streaming boundary. No new downloads or per-frame work.
          const bands=[[],[],[]],C=cos(r)*.01,D=sin(r)*.01
          const limit=type===0?342:233, lo=Math.floor((x-limit)/160), hi=Math.floor((x+limit)/160)
          const start=Math.floor((z-limit)/160),end=Math.floor((z+limit)/160)
          for(let i=lo;i<=hi;i++)for(let j=start;j<=end;j++){
             const buildings=k.world.live.get(i+'_'+j)?.data?.b
             if(!buildings)continue
             for(let n=0;n<buildings.length;n++){
                const row=buildings[n],shape=row[10]
                if(!shape?.length||row[1]<320)continue
                const dx=shape[0]-ix,dz=shape[1]-iz
                if(abs(C*dx-D*dz)>rx+47||abs(D*dx+C*dz)>ry+44)continue
                bands[row[1]>8050?2:row[1]>2530?1:0].push(shape)
             }
          }
          c.lineJoin='round';c.lineWidth=.823;c.strokeStyle='#e9e9e2'
          for(let j=0;j<bands.length;j++){
             c.beginPath()
             for(const contour of bands[j]){
                let dx=contour[0]-ix,dz=contour[1]-iz
                c.moveTo(u(C*dx-D*dz),v(D*dx+C*dz))
                for(let a=2;a<contour.length;a+=2){
                   dx=contour[a]-ix;dz=contour[a+1]-iz
                   c.lineTo(u(C*dx-D*dz),v(D*dx+C*dz))
                }
                c.closePath()
             }
             c.fillStyle=['#aeb6b1','#929d9c','#778587'][j];c.fill();c.stroke()
          }
       }
       c.lineCap='round'
       for(let main=0;main<=1;main++){
          c.strokeStyle=main?'#fffef5':'#f7f5ec';c.lineWidth=max(1,S*(main?18:11));c.beginPath()
          for(let j=0;j<roads.length;j+=5){
             if((roads[j+4]&1)!==main)continue
             const A=roads[j],B=roads[j+1],C=roads[j+2],D=roads[j+3]
             if(min(A,C)>rx||max(A,C)<-rx||min(B,D)>ry||max(B,D)<-ry)continue
             c.moveTo(u(A),v(B));c.lineTo(u(C),v(D))
          }
          c.stroke()
       }
       const streets=k.world?.plan?.streets
       if(!overview&&streets)for(let j=0;j<roads.length&&labels.size<(type?12:7);j+=5){
          const id=roads[j+4]>>1
          if(labels.has(id)||!streets[id])continue
          const a=u(roads[j]),b=v(roads[j+1]),d=u(roads[j+2]),e=v(roads[j+3]),l=hypot(d-a,e-b)
          const x=(a+d)*.5,y=(b+e)*.5
          if(l<35||x<X+11||x>X+w-11||y<Y+12||y>Y+h-12||abs(x-U)+abs(y-V)<21)continue
          labels.add(id)
          c.save();c.translate(x,y);c.rotate(Math.atan2(e-b,d-a)+(d<a?PI:0))
          const t=trim(streets[id]),L=min(l-5,67,t.length*4.13+4)
          paint(c,-L*.5,-4.3,L,7.89,'#fffef6e9')
          text(t,0,2.31,L-2.2,7.29,'#333d3a',700,true);c.restore()
       }
       const named=[]
       for(const [a,b,station,codes] of stops){
          const p=u(a),q=v(b)
          if(p<X||p>X+w||q<Y||q>Y+h)continue
          const line=codes[0]||'S',color=lineColor(line)
          const d=overview?2.55:5.35;paint(c,p-d-.65,q-d-.65,d*2+1.3,d*2+1.3,white);paint(c,p-d,q-d,d*2,d*2,color)
          if(overview)continue
          text(line,p,q+2.66,8.74,7.54,white,800,true)
          if(!station||named.length>=3||abs(p-U)+abs(q-V)<35||p<X+27||p>X+w-27||q>Y+h-16)continue
          if(named.some(([x,y])=>abs(p-x)<52&&abs(q-y)<20))continue
          const t=trim(station).split('/')[0],L=min(49,t.length*3.74+6)
          paint(c,p-L*.5,q+6,L,9,'#2f393e')
          text(t,p,q+12.74,L-2.1,6.43,white,600,true);named.push([p,q])
       }
       if(!overview){
          for(const [a,b,name,,bus] of targets.slice(0,5)){
             const p=u(a),q=v(b)
             if(bus||p<X+14||q<Y+14||p>X+w-14||q>Y+h-14)continue
             if(abs(U-p)+abs(V-q)<21||named.some(([x,y])=>abs(p-x)<51&&abs(q-y)<21))continue
             dot(p,q,3.57,white);dot(p,q,2.93,ink)
             const L=min(X+w-p,p-X,26)*2
             paint(c,p-L*.5,q+4,L,8,'#fffef6de')
             text(name,p,q+10.23,L-1,6.76,ink,700,true)
          }
          c.beginPath();c.arc(U,V,min(w,h)*.41,0,2*PI)
          c.lineWidth=1.21;c.strokeStyle='#263034ae';c.setLineDash([2,2]);c.stroke();c.setLineDash([])
          const a=r-CityGeo.theta
          dot(X+w-17,Y+19,11.9,'#fffdf1eb')
          arrow(X+w-17,Y+19,Math.atan2(-f*cos(a),f*sin(a)),6.1,ink)
          text('N',X+w-17,Y+8,15,7,ink,800,true)
          paint(c,U-22,V-19,44,11,ink);text('You are here',U,V-11,39,6.4,white,800,true)
       }
       dot(U,V,overview?3.87:5.5,ink);dot(U,V,overview?2.13:3.21,yellow)
       c.restore()
    }
    paint(c,0,0,W,H,'#1b2226');paint(c,7,8,W-14,2.2,yellow)
    let district=(area||'Manhattan').split('-')[0]
    if(x> -1120&&x< -879&&z> -4380&&z< -3500)district='Times Square'
    else if(district==='Midtown'&&x> -414)district='Midtown East'
    else if(site.startsWith('CH-')&&x>264&&z>253&&z<814)district='Chinatown'
    text(district,10,31,W-21,17,white,600)
    text(trim(address)+' / '+trim(one||two),10,48,W-21,12.7,smoke)
    paint(c,10,53,W-20,1,'#667279')
    const top=type===0?125:103
    for(let j=0;j<2;j++){
       const row=targets[j],Y=72+(type===0?26:18)*j
       if(row){
          arrow(16,Y-4,Math.atan2(row[1]*f,row[0]*f),5.8,yellow)
          text(row[2],29,Y,W-40,13.3)
       }else{
          dot(16,Y-4,2.9,yellow)
          text(trim(j?two||one:one||address),29,Y,W-40,12)
       }
    }
    const band=type===2?H-121:type===1?H-177:H-228
    clip(8,top,W-16,band-top-3,false)
    const half=type!==0?.553:1
    const cut=(W-16)*half,h=type?H-band-28:H-band-103
    clip(8,band,cut-2,h,true)
    const XX=type?cut+13:10,YY=type?band+15:band+h+14,WW=W-XX-10
    text(lines?'Subway':'Nearby streets',XX,YY,WW,12.6,yellow)
    text(lines?stops[0][2].split('/')[0]:trim(one),XX,YY+15,WW,10.8)
    for(let j=0;j<lines.length;j++){
       const X=XX+7+14*(j%6),Y=YY+29+15*Math.floor(j/6)
       const col=lineColor(lines[j])
       paint(c,X-6,Y-6.2,12,12.4,col);text(lines[j],X,Y+3.4,10,9.3,white,700,true)
    }
    if(!lines)text(trim(two||address),XX,YY+31,WW,10.8)
    if(type===1){
       paint(c,XX,YY+61,WW,1,'#627174')
       text('On foot',XX,YY+78,WW,11.6,yellow)
       text('100 m',XX,YY+96,WW,10,white)
       paint(c,XX,YY+103,h*100/622,1.8,white)
       for(let t of [0,h*100/622])paint(c,XX+t,YY+100,1.4,7,white)
    }
    paint(c,10,H-24,W-20,.9,'#728285')
    text('Area guide',10,H-9,68,10.8,white,800)
    text(site,W-57,H-9,47,8.7,smoke)
    const g=c.createLinearGradient(0,0,W,H)
    g.addColorStop(0,'#91adbf20');g.addColorStop(.321,'#c4e0f216')
    g.addColorStop(.325,'#f1f4f62d');g.addColorStop(.483,'#b6ccd51d')
    g.addColorStop(.484,'#95aabe04');g.addColorStop(.993,'#2f444a27')
    paint(c,0,0,W,H,g)
 }
 function fitEdge(group,records,detail){
    if(detail||!group.parent||!group.name.startsWith('Street life · '))return records
    const key=group.name.substring('Street life · '.length)
    const cell=index?.[key],pots=window.CityCurbside?.gardens?.[key],guides=k.curbSurvey?.[2]?.[key]
    if(!cell?.length&&!pots?.length&&!guides?.length)return records
    const set=[]
    for(const row of guides||[]){
       const [ix,iz,r]=row,x=ix*.01,z=iz*.01,surface=k.world?.measure?.(x,z),ramp=k.shared?.cityRamp?.(x,z,surface)
       if(surface!==0&&surface!==.007||ramp!=null&&ramp!==surface||
          k.shared?.vendorAt?.(x,z,2)||k.shared?.shedAt?.(x,z,1.51)||k.steam?.blocked?.(x,z)||
          k.docks?.blocked?.(x,z,1.6)||k.portals?.near?.(x,z,1.737)?.some(t=>hypot(t.x-x,t.z-z)<1.71))continue
       let taxi=false
       for(const p of k.world?.motion?.v?.taxiPoles||[])if(hypot(p.x-x,p.z-z)<2.11){taxi=true;break}
       if(taxi||records.some(q=>abs(q[0]-x)<1.215&&abs(q[1]-z)<1.215))continue
       set.push([x,z,'walkGuide',r*.0001,row])
    }
    for(const row of pots||[]){
       const [x,z]=row
       if(k.world?.measure?.(x,z)!==0||k.shared?.cityRamp?.(x,z,0)||
          k.shared?.vendorAt?.(x,z,1.9)||k.shared?.shedAt?.(x,z,1.3)||
          k.docks?.blocked?.(x,z,1)||records.some(q=>abs(q[0]-x)<1&&abs(q[1]-z)<1))continue
       set.push(row)
    }
    for(const [ix,iz,yaw,a,b,zone] of cell||[]){
       const x=ix*.01,z=iz*.01,meter=!a,pad=meter?.55:.31
       if(k.world?.measure?.(x,z)!==0||k.shared?.cityRamp?.(x,z,0)||k.shared?.vendorAt?.(x,z,1.6)||
          k.shared?.shedAt?.(x,z,.88)||k.steam?.blocked?.(x,z)||k.docks?.blocked?.(x,z,pad+.33)||
          window.CityTransverse?.mask?.(x,z)||window.ReservoirMask?.(x,z))continue
       const lm=window.Landmarks
       if(lm?.viaduct?.maskFurniture?.(x,z,'lamp')||lm?.riverside?.maskFurniture?.(x,z,'lamp')||
          lm?.harlemEast?.maskFurniture?.(x,z,'lamp')||lm?.highbridge?.maskFurniture?.(x,z,'lamp'))continue
       if(k.portals?.near?.(x,z,2.82)?.some(p=>abs(x-p.x)<2.75&&abs(z-p.z)<2.75))continue
       let nearTaxi=false
       for(const p of k.world?.motion?.v?.taxiPoles||[])if(abs(p.x-x)<2.15&&abs(p.z-z)<2.15){nearTaxi=true;break}
       if(nearTaxi)continue
       if(records.some(q=>abs(q[0]-x)<.66&&abs(q[1]-z)<.66))continue
       if(pots?.some(q=>abs(q[0]-x)<1.48&&abs(q[1]-z)<1.48))continue
       if(meter)set.push([x,z,'meter',yaw*.0001,[b,zone]])
       else{
          const signs=[profiles[a]]
          if(b)signs.push(profiles[b])
          if(zone)signs.push(['zone',1,zone])
          set.push([x,z,'curbSign',yaw*.0001,signs])
       }
    }
    if(!set.length)return records
    stock.set(group,set)
    return records.concat(set)
 }
 const edgeRows=group=>stock.get(group)
 function atEdge(x,z){
   if(!index&&!window.CityCurbside?.gardens)return false
   for(const [group,q] of rigidGroups){
     if(x+.49<q.x0||z+.49<q.z0||x-.49>q.x1||z-.49>q.z1)continue
     const posts=stock.get(group)
     if(!posts||!group.parent||!group.visible||q.mesh?.visible===false)continue
     for(const [u,v,type,t,m] of posts){
        const dx=x-u,dz=z-v
        if(abs(dx)+abs(dz)>1.47)continue
        if(type==='curbSign'||type==='meter'){
           if(fallen.size&&down(u,v))continue
           // A pavement probe reaches the walking clearance before the
           // bumper reaches the actual post. Local movement uses boxes()
           // for this contact, like the bins and lamps on the same curb.
           const car=k.playerCar
           if(car?.active&&!car.parked&&!car.boarding&&
             abs(car.x-u)<3.85&&abs(car.z-v)<3.85&&abs(car.speed)+abs(car.drift)>.024)continue
        }
        if(type==='curbSign'||type==='securityPost'){
           const r=type==='securityPost'?.281:.206
           if(dx*dx+dz*dz<r*r)return true
        }else if(type==='walkGuide'){
           if(abs(dx*cos(t)-dz*sin(t))<cases[m[3]][0]*.5+.166&&abs(dx*sin(t)+dz*cos(t))<.247)return true
        }else if(type==='garden'){
           if(abs(dx*cos(t)-dz*sin(t))<.822&&abs(dx*sin(t)+dz*cos(t))<.552)return true
        }else if(abs(dx*cos(t)-dz*sin(t))<.384&&abs(dx*sin(t)+dz*cos(t))<.35)return true
     }
   }
   return false
 }
 // Single vertical banners on selected DOT light standards. These are
 // interpretive placements in corridors with documented arts and district
 // programs. Match both survey coordinates so a later inventory update
 // cannot move a print onto a different bracket or a traffic signal.
 const festivals={
   lincoln:[[-1663.41,-5866.93],[-1760.85,-5788.4],[-1661.57,-5629.05],[-1694.41,-5619.96],
      [-1647.58,-5614.45],[-1590.85,-5465.12],[-1506.77,-5339.79],[-1487.32,-5310.26]],
   harlem:[[-888.89,-10530.85],[-929.56,-10509.1],[-1029.53,-10502.71],[-1300.86,-10485.7],
      [-1615.69,-10484.98],[-1455.07,-10476.07],[-1719.97,-10459.16]],
   morningside:[[-2462.28,-10247],[-2430.81,-9741.06],[-2443.89,-9436.35]],
   flatiron:[[-478.61,-2724.88],[-296.73,-2507.13],[-337.02,-2439.68],[-120.34,-2324.85],
      [-67.38,-2308.64],[-430.52,-2304.83],[-201.42,-2192.06]],
   union:[[151.6,-1876.22],[94.26,-1872.52],[-35.95,-1862.63],[-175.18,-1855.85],[53.7,-1628.39]],
   soho:[[165.62,195.67],[165.12,215.54]],
   downtown:[[160.14,1474.56],[146.41,1547.37],[159.85,1916.21],[168.21,2133.9]]
 }
 const banners=new Map()
 for(const [name,sites] of Object.entries(festivals))for(let i=0;i<sites.length;i++){
    const [x,z]=sites[i]
    banners.set(x,{z,name:name+(i%2)})
 }
 const campaign=(x,z)=>{const b=banners.get(x);if(b?.z===z)return b?.name}
 // Both faces remain readable. A slight bow catches the light on the
 // hem and leaves the sleeves resting against the two horizontal rods.
 const broad=geom.broadside=new T.PlaneGeometry(1,1,4,6)
 const xyz=broad.attributes.position
 for(let i=0;i<xyz.count;i++){
   const x=xyz.getX(i),y=xyz.getY(i)
   xyz.setZ(i,cos(y*PI)*(.059-.028*cos(x*PI*2.2)+.023*sin(y*PI*3.55)))
 }
 broad.computeVertexNormals()
 function bannerArt(c,id){
   c.beginPath();c.rect(0,0,128,320);c.clip()
   const key=id.slice(0,-1),alt=id.endsWith('1')
   const cream='#e6dcc1',ink='#162e39',ochre='#ddaa59',red='#af3940',sky='#4a95a6'
   const rect=(x,y,w,h,t)=>paint(c,x,y,w,h,t)
   const oval=(x,y,r,m)=>{c.fillStyle=m;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
   const poly=(m,...pts)=>{
     c.fillStyle=m;c.beginPath();c.moveTo(pts[0],pts[1])
     for(let a=2;a<pts.length;a+=2)c.lineTo(pts[a],pts[a+1])
     c.closePath();c.fill()
   }
   const title=(text,y,h,m=cream,w=108,face='Arial',bold=830)=>{
     c.fillStyle=m;c.font=bold+' '+h+'px '+face;c.textAlign='center';c.fillText(text,64,y,w)
   }
   let footer=''
   if(key==='lincoln'){
     const night=alt?'#811f31':'#163969',flag=alt?'#aa4651':'#3d8693'
     rect(0,0,128,320,night)
     // A proscenium of recessed golden arches over a fan of footlights.
     for(let a=0;a<4;a++){
        const R=72-14*a
        oval(64,111,R,a%2?night:flag);rect(64-R,111,R*2,102,a%2?night:flag)
     }
     oval(64,146,22,ochre)
     for(let i=0;i<7;i++)poly(i%2?ochre:cream,64,177,13+i*14,215,25+i*14,215)
     rect(0,214,128,61,night)
     title('LINCOLN',239,25);title('SQUARE',266,26)
     title('NEW YORK',27,13,cream,86)
     footer='THE ARTS'
   }else if(key==='harlem'){
     const base=alt?'#282340':'#144549',field=alt?'#b44751':'#328690'
     rect(0,0,128,320,base)
     title('HARLEM',41,25);title('125',101,69,ochre)
     // A brass bell, keys and sweeping neck against a theater marquee.
     for(let a=0;a<7;a++)rect(8+a*17,119,12,130,field)
     c.lineWidth=15;c.strokeStyle=ochre;c.beginPath();c.moveTo(73,146)
     c.bezierCurveTo(91,254,37,258,37,221)
     c.lineTo(37,160);c.quadraticCurveTo(38,133,16,136);c.stroke()
     poly(ochre,66,182,53,144,98,131,85,179)
     for(let a=0;a<4;a++)oval(46,163+a*14,5,cream)
     for(let a=0;a<7;a++)oval(15+a*16,261,3.1,ochre)
     footer='125TH STREET'
   }else if(key==='morningside'){
     rect(0,0,128,320,ink)
     title('MORNINGSIDE',37,19);title('HEIGHTS',62,23)
     const tones=['#a53a40','#d48149','#ddbb5a','#35836c','#37649b','#6e5076']
     for(let i=0;i<6;i++){
       const x=22*i
       poly(tones[i],x-1,77,x+21,77,x+21,211-10*i,x-1,224-10*i)
     }
     title('ALL ARE',241,23);title('WELCOME',265,21)
     footer='BROADWAY'
   }else if(key==='soho'){
     const field=alt?'#165f63':'#ae4d35'
     rect(0,0,128,320,field)
     title('So',68,68,cream,104,'Georgia');title('Ho',124,68,cream,107,'Georgia')
     title('BROADWAY',151,19)
     // Iron lintels, arched window heads and a deep cornice.
     rect(3,168,123,7,cream);rect(7,178,114,3,cream)
     for(let j=0;j<3;j++){
       const x=25+j*39
       oval(x,207,18,cream);rect(x-18,207,36,55,cream)
       oval(x,207,14,ink);rect(x-14,207,28,59,ink)
       rect(x-1.5,191,3,77,cream);rect(x-16,215,32,3,cream)
     }
     rect(0,263,128,6,cream)
     footer='HOUSTON · CANAL'
   }else if(key==='flatiron'){
     const field=alt?'#18416d':'#136673'
     rect(0,0,128,320,field)
     oval(37,111,51,alt?sky:ochre)
     poly(cream,13,112,54,58,121,103,121,218,13,220)
     poly(ink,56,60,123,103,123,218,56,219)
     for(let j=0;j<8;j++){
       for(let i=0;i<4;i++){
         rect(19+8*i,122+j*12-i*7,4,8,field)
         rect(62+15*i,93+j*13+i*8,8,8,cream)
       }
     }
     rect(0,202,128,73,field)
     title('FLATIRON',233,26);title('NoMad',263,29)
     title('NEW YORK',27,13,cream,86)
     footer='23RD STREET'
   }else if(key==='union'){
     const field=alt?'#325135':'#7c3829'
     rect(0,0,128,320,field)
     title('UNION',43,30);title('SQUARE',73,29)
     oval(37,145,45,ochre);oval(89,159,42,red)
     oval(38,179,39,red);oval(92,174,38,ochre)
     poly('#679354',53,135,86,98,126,89,104,118)
     poly(ink,57,136,32,112,25,85,41,92)
     title('HARVEST',243,26);title('IN THE SQUARE',265,15)
     footer='MANHATTAN'
   }else{
     rect(0,0,128,320,alt?'#753034':ink)
     title('PUBLIC',47,26);title('ART',98,58,ochre)
     poly(red,1,222,33,118,128,143,128,233)
     poly(ochre,22,152,99,123,116,216,34,201)
     poly(ink,22,152,76,192,116,216,34,201)
     oval(82,168,24,sky);oval(76,161,13,cream)
     title('DOWNTOWN',261,22)
     footer='LOWER MANHATTAN'
   }
   rect(0,277,128,43,'#162934')
   title(footer,301,13,cream,100)
   // Tonal folds on opaque cloth. Double stitch lines frame the sleeves.
   const g=c.createLinearGradient(0,0,128,0)
   for(const [t,v] of [[0,.226],[.08,.086],[.23,.031],[.42,.143],[.77,.029],[.96,.14],[1,.219]])
      g.addColorStop(t,'rgba(3,8,14,'+v+')')
   rect(0,0,128,320,g)
   for(const y of [7,311]){
     rect(0,y,128,1.8,'#171b21a4');rect(0,y+2,128,1.5,'#f7f1d887')
     for(const x of [10,119]){oval(x,y,2.3,'#ceb783');oval(x,y,1.3,'#242422')}
   }
   for(const y of [86,161,226])for(const x of [29,97]){
      c.lineWidth=1.67;c.strokeStyle='#191a1e85';c.beginPath();c.arc(x,y,11,.3,PI-.3);c.stroke()
      c.lineWidth=.96;c.strokeStyle='#e9dcc778';c.beginPath();c.arc(x,y+1.32,11,.3,PI-.3);c.stroke()
   }
 }
 function* fixtures(records,group,detail,pages,sliced){
   let started=sliced?performance.now():0
   if(group.userData.furniture)dispose(group)
   if(!records||detail>1)return
   records=fitEdge(group,records,detail)
   if(!records.length)return
   if(window.VillageIvy?.signal)records=window.VillageIvy.signal(records)
   if(sliced&&entrances?.stage)yield* entrances.stage(records,group,detail)
   else entrances?.tile(records,group,detail)
   const fine=detail===0&&!k.eco,[A,L,D,G]=pages
   const solid={group,parts:[],x0:Infinity,z0:Infinity,x1:-Infinity,z1:-Infinity}
   function rigid(part,len,width,mass=0){
     const m=world.elements,x=m[12],z=m[14],pad=.5*(len+width)
     solid.x0=min(solid.x0,x-pad);solid.x1=max(solid.x1,x+pad)
     solid.z0=min(solid.z0,z-pad);solid.z1=max(solid.z1,z+pad)
     const b={x,z,ground:m[13]+.145,dx:m[0],dz:m[2],len,width,part,mass}
     solid.parts.push(b)
     return b
   }
   for(const page of pages)page.count=page.size=0
   const blades=window.CityBlades,names=new Map(),legends=new Set()
   const streetNames=fine||!!blades&&detail===0
   // Street names use the full 256 px cell. Pack the much smaller
   // parking plaques tightly in half-width strips on the same sheet.
   const compact=new Map()
   let namesCount=0,units=0
   function hold(id,h,w=128){
      if(compact.has(id))return
      const slot={h,w,x:0,y:0}
      compact.set(id,slot);units+=h*w/128
   }
   for(const [X,Z,kind,,m,post] of records){
     if(kind==='lamp'){
       const bid=campaign(X,Z)
       if(bid)hold(bid+'|@bid|',fine?8:4)
     }
     if(streetNames&&(kind==='signal'&&m[9]!=='midblock'||kind==='lamp'&&post&&blades)){
       const signal=kind==='signal',district=signal?m[7]:post[4]
       for(let i=0;i<2;i++)legends.add((signal?m[i+1]:post[i])+'|'+(district||''))
     }
     if(kind==='walkGuide'){
       const wide=fine&&m[3]>0,h=fine?[14,16,12][m[3]]:[9,9,7][m[3]]
       for(let side of ['F','B'])hold(m[7]+'|@guide|'+side,h,wide?256:128)
     }
     if(kind==='meter'){
       hold(m[0]+'|@meter|',1)
       if(fine)hold(m[1]+'|@meter|',1)
     }
     if(kind==='curbSign')for(const plate of m)hold(plate+'|@post|',plate[1])
     if(kind==='regStop'&&detail===0)legends.add('STOP|@stop')
     if(kind==='driveHead'&&m[0]!==1)legends.add([m[0],m[1]].join('|'))
     if(fine&&(!entrances&&(kind==='subway'||kind==='lift')||kind==='shelter'||kind==='lamp'&&Array.isArray(m)))namesCount++
   }
   namesCount+=legends.size
   const cols=min(4,Math.ceil(Math.sqrt((namesCount+.25*units)/4))||1)
   const rows=Math.ceil(namesCount/cols),W=cols*256
   let B=rows*64
   if(compact.size){
     const strip=Array(cols*2).fill(B)
     // Two adjacent strips form a wide map. Reserve those first so
     // both strip heights still agree when placing the wide cells.
     for(const slot of [...compact.values()].sort((a,b)=>b.w-a.w||b.h-a.h)){
        const col=strip.indexOf(min(...strip))
        slot.x=col*128;slot.y=strip[col]
        strip[col]+=slot.h*32
        if(slot.w===256)strip[col+1]=strip[col]
     }
     B=max(...strip)
   }
   const labels=B?texture(W,B,()=>{}):null
   pages.pendingLabels=labels
   const item=(g,x,y,z,w,h,d,m)=>push(A,g,matrix(x,y,z,w,h,d),m,cells.white)
   const skin=(g,x,y,z,w,h,d,m,id='steel')=>push(A,g,matrix(x,y,z,w,h,d),m,cells[id])
   const box=(x,y,z,w,h,d,m)=>item(geom.box,x,y,z,w,h,d,m)
   const cyl=(x,y,z,r,h,m,n=fine?10:6)=>item(geom['c'+n],x,y,z,r,h,r,m)
   const face=(id,x,y,z,w,h)=>push(A,geom.plane,matrix(x,y,z,w,h,1),white,cells[id])
   const rod=(x,y,z,X,Y,Z,r,m,n=6)=>{
      v.set(X-x,Y-y,Z-z);const l=v.length()
      if(l<1e-6)return
      q.setFromUnitVectors(up,v.normalize());v.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5)
      push(A,geom['o'+n],mat4.compose(v,q,scale.set(r,l,r)),m,cells.white)
   }
   function local(x,y,z,ry,fn){
      const saved=world.clone()
      world.multiply(mat4.makeRotationY(ry).setPosition(x,y,z));fn();world.copy(saved)
   }
   function nightAt(x,y,z,hex,gain,kind='sign'){
      if(!k.night)return
      v.set(x,y,z).applyMatrix4(world)
      k.night.fixture(group,v.x,v.y,v.z,hex,gain,kind)
   }
   let slotIndex=0
   function label(name,x,y,z,w,h,routes=null,district='',guide=null,bannerSide=0){
      if(!labels||!name)return
      const id=name+'|'+routes+'|'+(district||'');let uv=names.get(id)
      if(!uv){
        const slot=compact.get(id)
        if(!slot&&slotIndex>=rows*cols)return
        const i=slot?slot.x:slotIndex%cols*256,j=slot?slot.y:(slotIndex/cols|0)*64,c=labels.image.getContext('2d')
        const dw=slot?slot.w:256,dh=slot?slot.h*32:64
        if(!slot)slotIndex++
        c.save();c.translate(i,j)
        if(slot&&!guide&&!bannerSide)c.scale(.5,1)
        if(bannerSide){c.scale(dw/128,dh/320);bannerArt(c,name)}
        else if(guide)guideMap(c,dw,dh,guide,district==='B')
        else if(routes==='@post')restriction(c,name,dh/64)
        else if(routes==='@meter'){
           c.scale(1,.5)
           paint(c,0,0,256,64,'#174582')
           font(c,128,52,227,name,49,'#e4e7df',900)
        }else if(Array.isArray(name)){
          const [kind,a,days,hours]=name
          // Use the width of a street-name cell and scale the canvas vertically
          // while painting the more square curb signs.
          const paper='#eceae0',red='#bf2733',fg=kind===1?red:paper
          c.scale(1,1/3)
          paint(c,0,0,256,192,kind===1?paper:red)
          c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(7,10,242,172)
          font(c,128,56,218,['','NO PARKING','NO STANDING','NO STOPPING'][kind],43,fg,800)
          if(kind===1){
             font(c,128,95,211,days,31,fg,700)
             font(c,128,135,218,hours,38,fg,800)
          }else font(c,128,123,220,'ANYTIME',65,fg,800)
          if(a){
             paint(c,38,154,180,7,fg)
             c.fillStyle=fg
             for(let s of [-1,1])if(a===3||a===(s>0?1:2)){
                c.beginPath();c.moveTo(128+105*s,157);c.lineTo(128+80*s,144);c.lineTo(128+80*s,171);c.fill()
             }
          }
          for(let t of [18,174]){c.fillStyle='#85817b';c.beginPath();c.arc(128,t,4,0,PI*2);c.fill()}
        }else if(routes==='@drive'){
          c.scale(1,.2)
          paint(c,0,0,256,320,'#f5f2e8')
          c.strokeStyle='#111b1c';c.lineWidth=6;c.strokeRect(10,9,236,302)
          if(name==='15'){
            font(c,128,68,195,'SPEED',61,'#141818',700)
            font(c,128,128,195,'LIMIT',61,'#141818',700)
            font(c,128,277,205,'15',182,'#111718',700)
          }else{
            c.fillStyle='#c72a28';c.beginPath()
            for(let i=0;i<8;i++){
              const a=(i+.5)*PI/4
              c.lineTo(128+72*cos(a),88+72*sin(a))
            }
            c.fill()
            font(c,128,105,118,'STOP',52,'#ffffec',800)
            font(c,127,206,213,'HERE FOR',49,'#151919')
            c.fillStyle=c.strokeStyle='#151919';c.lineWidth=9
            const d=name==='STOP'?-1:1,a=128-54*d
            c.beginPath();c.arc(a+3,224,7,0,2*PI);c.fill()
            c.beginPath();c.moveTo(a,233);c.lineTo(a-4,263)
            c.lineTo(a+21,294);c.moveTo(a-4,263);c.lineTo(a-23,294)
            c.moveTo(a-23,258);c.lineTo(a,236);c.lineTo(a+20,249);c.stroke()
            paint(c,125+(d<0?-63:0),249,61,15,'#151919')
            c.beginPath();c.moveTo(128+99*d,257);c.lineTo(128+52*d,225)
            c.lineTo(128+52*d,289);c.fill()
          }
          for(let v of [16,301])paint(c,125,v,7,6,'#858583')
        }else if(routes==='@stop'){
          paint(c,0,0,256,64,'#bd1d20')
          font(c,128,54,226,'STOP',62,'#fffdf2',900)
        }else if(routes==='@bus'){
          paint(c,0,0,256,64,'#104c82')
          font(c,128,44,238,name,34)
        }else if(routes!==null){
          paint(c,0,0,256,64,'#060a08');paint(c,3,3,250,2,ink)
          font(c,128,29,239,name,23)
          const r=routes.split(' ').slice(0,10)
          for(let j=0;j<r.length;j++){
            const t=r[j],u=128+(j-(r.length-1)*.5)*24
            paint(c,u-10,35.5,20,21,'#25525b');font(c,u,52,19,t,17,ink)
          }
        }else if(blades){
          blades.draw(c,name,district)
        }else{
          paint(c,0,0,256,64,'#126141');c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(4,4,248,56)
          const display=name.trim().replace(/\s+/g,' ').replace(/\bAVENUE\b/g,'Ave').replace(/\bSTREET\b/g,'St').replace(/\b[A-Z]{2,}\b/g,a=>a[0]+a.slice(1).toLowerCase())
          font(c,128,46,234,display,40)
          for(let x of [9,247]){c.fillStyle='#999f98';c.beginPath();c.arc(x,32,2,0,2*PI);c.fill()}
        }
        c.restore();uv=[(i+2)/W,1-(j+dh-2)/B,(dw-4)/W,(dh-4)/B];names.set(id,uv)
      }
      push(D,bannerSide?broad:geom.plane,matrix(x,y,z,w,h,bannerSide||1),white,uv)
   }
   function streetPair(a,b,r1,r2,rot,district,flags=0,arrows=0,lamp=false){
     if(!streetNames)return
     for(let i=0;i<2;i++){
       const name=i?b:a,dir=i?r2:r1,side=flags&(4<<i)?PI:0
       const alt=(lamp?3.558:3.254)-i*.341
       const plate=blades?.describe(name)
       local(0,alt,0,dir-rot-H+side,()=>{
         if(!(flags&(1<<i))&&(plate||!blades&&name)){
           const w=plate?.width||1.18,h=plate?.height||.253,x=.13+w*.5
           if(fine||lamp)item(geom.o8,0,0,0,.127,.084,.127,slate)
           box(.128,0,0,.099,.192,.063,slate)
           box(x,0,0,w,h,.024,steel)
           label(name,x,0,.018,w-.006,h-.005,null,district)
           local(x,0,-.018,PI,()=>label(name,0,0,0,w-.006,h-.005,null,district))
           if(fine)for(const s of [-1,1])box(.143,s*.061,0,.021,.021,.077,chrome)
         }
         const arrow=(arrows>>(2*i))&3
         if(fine&&(arrow===1||arrow===2)){
            box(-.518,0,0,.891,.271,.03,steel)
            face('arrow'+arrow,-.518,0,.019,.88,.26)
            local(-.518,0,-.019,PI,()=>face('arrow'+(3-arrow),0,0,0,.88,.26))
         }
       })
     }
   }
   const arms=suspension(records)
   // Keep the compact fallback heads outside adjacent lamp columns.
   // On skew streets two arriving approaches may need opposite brackets.
   function bracket(x,z,dir,r1,r2,rot,prev){
     const side=sin(dir-r1)+sin(dir-r2)
     let s=abs(side)>.41?(side>0?1:-1):(sin(dir-rot)>0?-1:1)
     const dx=sin(dir),dz=cos(dir)
     if(prev){
       const X=dz*s*.632+dx*.14,Z=-dx*s*.632+dz*.14
       if((X-prev[0])**2+(Z-prev[1])**2<.63**2)s=-s
     }
     // E 41st and E 42nd at Park. Mount the north-facing heads on the
     // street side of each mast to clear the curved viaduct flange.
     if(dir< -3){
       if(x===-78.54&&z===-3743.99||west42(x,z))s=1
       else if(x===-71.92&&z===-3825.3)s=-1
     }
     const X=x+dz*s*.632+dx*.16,Z=z-dx*s*.632+dz*.16
     let u=.632*s
     for(const f of records)if(f[2]==='lamp'&&(X-f[0])**2+(Z-f[1])**2<.56**2){u=.366*s;break}
     return [dz*u+dx*.14,-dx*u+dz*.14,u]
   }
   function drive(m,rot,seed,x,z){
     const [kind,side,span]=m
     const steel=0x354340
     if(kind===1){
       const arm=span?{span,fore:0,lift:0,dir:rot}:null
       signal([[rot],null,null,0,0,0,0,null,0,{drive:true,side,arm}],rot,seed,x,z)
       return
     }
     const w=kind===2?.589:.483,h=kind===2?.767:.614,y=kind===2?1.89:2.52
     cyl(0,.5*(y+.34),0,.046,y+.43,steel)
     cyl(0,.118,0,.086,.336,0x535853)
     if(fine){
       for(let n of [-1,1]){
          cyl(0,y+n*h*.374,0,.065,.043,0x747776)
          box(0,y+n*h*.374,.048,.182,.032,.046,0x717878)
       }
       item(geom.cap,0,y+.386,0,.051,.046,.051,steel)
     }
     box(0,y,.073,w,h,.018,0x8d908e)
     label(kind===3?'15':side>0?'STOP':'STOPL',0,y,.089,w-.008,h-.009,'@drive')
   }
   function signal(m,rot,seed,x,z){
     const drive=m[9]?.drive
     const [heads,road,avenue,r1,r2,arrows=0,aps=0]=m
     const arm=m[9]?.arm||arms.get(m),top=arm?6.12+arm.lift:4.61
     const steelPole=drive?0x344542:seed%5?seed%3?0xc5c6c1:0xb6b6b0:0x676d6b
     if(fine){
       const stretch=(top-.518)/(4.61-.518)
       skin(geom.taper,0,.518*(1-stretch),0,1,stretch,1,steelPole,'galv'+(seed&1))
       skin(geom.base,0,0,0,1,1,1,steelPole,'iron')
       skin(geom.shoe,0,0,0,1,1,1,steelPole)
       box(0,.241,.158,.223,.289,.017,0x424440)
       face('plate',0,.241,.169,.218,.284)
       for(const s of [-1,1])for(const t of [-1,1])item(geom.stud,s*.125,.471,t*.125,.032,.036,.032,0x676760)
       item(geom.cap,0,top-.008,0,.105,.083,.105,steelPole)
       item(geom.o8,0,top-.041,0,.114,.077,.114,steelPole)
       // Stainless mounting bands and a curved run of protected conduit.
       for(const y of [2.113,2.627,3.573,4.457])item(geom.o8,0,y,0,.099,.049,.099,0x707573)
       rod(-.069,.435,-.07,-.069,1.903,-.07,.013,0x747972,5)
       rod(-.069,1.903,-.07,0,2.11,-.091,.013,0x747972,5)
       if(!aps&&seed%3===0){
          box(0,1.47,.087,.116,.125,.019,steel)
          face('poleOrder',0,1.47,.099,.113,.121)
       }
       if(seed%4===0){
          // A short enclosure sits between APS buttons and the lower
          // yoke. Keep service-door hardware off the back of the head.
          // Shallow enclosure above a pushbutton so that a pedestrian
          // directly facing it can read the plaque without crouching.
          const alt=aps?1.775:1.218,ht=aps?.409:.947
          // Folded zinc drip edge, clamps, louvered service door, handle.
          for(let s of [-1,1]){
            const cy=alt+s*ht*.352
            item(geom.o8,0,cy,0,.099,.036,.099,slate)
            box(0,cy,-.1,.153,.047,.068,slate)
          }
          const mast=aps?world.clone():null
          if(mast)world.multiply(matrix(0,0,-.037,1,1,.62))
          skin(geom.box,0,alt,-.303,.462,ht,.416,steel)
          box(0,alt+ht*.5+.003,-.303,.493,.021,.459,0x5f6262)
          skin(geom.box,0,alt+ht*.5+.022,-.303,.493,.025,.459,chrome)
          local(0,alt,-.514,PI,()=>{
             face('relay',0,0,0,.452,ht*.981)
             face('service',0,ht*.258,.005,.174,.09)
             box(-.161,.035,.012,.031,.117,.028,slate)
             box(-.161,.048,.031,.018,.103,.022,chrome)
             for(const y of [-1,1])item(geom.o6,.213,ht*.34*y,.004,.015,.078,.015,0x838580)
          })
          if(mast)world.copy(mast)
       }
       // Where a skew intersection would put two cases on top of
       // each other, flip one mounting side *and* the tactile arrow.
       const s1=aps?sin(r1+PI-rot):0,s2=aps?sin(r2+PI-rot):0
       const swap=aps&&cos(r1-r2)*((s1<0)===(s2<0)?1:-1)>.205 ? (abs(s1)<abs(s2)?0:1) : -1
       if(aps)for(let j=0;j<2;j++){
          const across=(j?r2:r1)+PI-rot
          const right=((j?s2:s1)<0)!==(j===swap)
          local(0,1.101,0,across+(right?-H:H),()=>{
             // Tactile arrow and plaque share the crossing bearing.
             // Keep the instruction panel below the relay cabinet.
             skin(geom.button,0,.032,.13,.157,.352,.105,0xffc03a,'iron')
             item(geom.plane,0,.045,.188,.136,.316,1,0xd99823)
             face('rules',0,.112,.191,.129,.173)
             for(const s of [-1,1])local(0,0,0,s*H,()=>{
               face('speaker',-.128*s,-.047,.081,.053,.044)
             })
             rod(0,-.055,.183,0,-.055,.204,.055,dark,8)
             push(A,geom.p12,matrix(0,-.055,.206,.055,.055,1),white,cells[right?'push1':'push0'])
             item(geom.plane,right?-.009:.009,-.055,.211,.035,.012,1,0x626764)
             push(A,geom.plane,matrix(0,.037,.193,.057,.019,1),white,directions[+right])
             item(geom.plane,0,.006,.192,.009,.007,1,0xbb3321)
          })
       }
     }else{
       skin(geom.o5,0,top*.5+.12,0,.095,top-.24,.095,steelPole)
       box(0,.18,0,.33,.418,.33,slate)
     }
     // A mid-block mast has no intersection name and a single
     // pedestrian signal facing the countdown on the other curb.
     if(!drive&&m[9]!=='midblock')streetPair(road,avenue,r1,r2,rot,m[7],m[8],arrows)
     function light(dir,id,x,y,z,w){
       const axis=abs(sin(dir))>abs(cos(dir))?0:1
       if(drive){
         push(L,fine?geom.p12:geom.p6,matrix(x,y,z,w,w,1),white,[.0015,(id+.1)*.25,.0052,.2])
         return
       }
       if(id===1)k.night?.signal(group,world,x,y,z+.128,axis)
       if(id===3){
         for(let a=0;a<2;a++)push(L,geom.plane,matrix(x+w*.77*(a-.5),y,z,w*.77,w,1),white,slot(axis,id+a))
       }else push(L,fine?geom.p12:geom.p6,matrix(x,y,z,w,w,1),white,slot(axis,id))
     }
     // Octagonal shaft, rising tubular support, paired tension rods
     // and the pendent link. Keep the lamp aligned with the approach
     // even if the mast itself is angled to miss a nearby lamp pole.
     function mast(){
       const {span:u,fore:v}=arm
       const y=top-.176,hinge=top-2.076
       const shaft=steelPole===0x676d6b?0x727671:0xa3a5a0
       if(fine){
         // Hinge pin, cable entry, suspension fitting and drip cap.
         item(geom.o8,0,hinge,0,.124,.156,.124,shaft)
         item(geom.o8,0,y,0,.113,.122,.113,shaft)
         box(u*.024,hinge+.019,v*.024,.208,.129,.121,shaft)
         rod(u*.036,hinge+.046,v*.036-.081,u*.036,hinge+.046,v*.036+.081,.033,slate)
         rod(0,hinge-.18,0,u*.028,hinge-.127,v*.028,.018,dark,5)
         rod(u*.028,hinge-.127,v*.028,u*.062,hinge+.119,v*.062,.018,dark,5)
         rod(u*.015,hinge,v*.015,u*.765,y-.246,v*.765,.044,steelPole)
         rod(u*.76,y-.256,v*.76,u*.88,y-.051,v*.88,.043,steelPole)
         rod(u*.875,y-.058,v*.875,u,y,v,.043,steelPole)
         // The viaduct mast carries a short double cable bracket.
         const tight=west42(x,z)||x===-71.92&&z===-3825.3
         const link=tight?.019:.082,dx=-v*link,dz=u*link
         rod(-dx,y,-dz,dx,y,dz,.032,shaft)
         for(const h of [-1,1])rod(dx*h,y,dz*h,u,y,v,.015,shaft,5)
         box(u,y,v,.166,.087,.13,shaft)
         item(geom.cap,u,y+.03,v,.061,.054,.061,steelPole)
         item(geom.o8,u,y-.076,v,.057,.096,.057,slate)
         item(geom.o8,u,y-.119,v,.083,.044,.083,gold)
       }else{
         rod(0,hinge,0,u*.8,y-.145,v*.8,.05,steelPole,5)
         rod(u*.79,y-.164,v*.79,u,y,v,.05,steelPole,5)
         rod(0,y,0,u,y,v,.028,shaft,5)
         box(u,y-.056,v,.135,.203,.117,shaft)
       }
     }
     let prev
     for(let j=0;j<heads.length;j++){
       const dir=heads[j],hanging=arm?.dir===dir
       const rise=prev&&!hanging?.086:0
       if(!hanging)prev=drive?[0,0,-m[9].side*.601]:bracket(x,z,dir,r1,r2,rot,prev)
       local(0,rise,0,dir-rot,()=>{
         const u=hanging?arm.span:prev[2]
         if(hanging){
           mast()
           world.multiply(mat4.makeTranslation(0,1.317+arm.lift,arm.fore))
         }else{
           box(u/2,4.46,0,abs(u),.068,.079,steelPole)
           if(fine)rod(0,3.574,0,u,3.574,0,.041,steelPole)
         }
         skin(geom.box,u,3.977,.084,.346,1.022,.266,amber)
         if(fine)box(u,3.977,.222,.324,.985,.024,0x292a22)
         if(fine){
           box(u,3.977,-.063,.225,.909,.067,0xc8892d)
           local(u,3.977,-.099,PI,()=>{
             for(let y of [-.3,0,.3])face('cabinet',0,y,0,.217,.278)
           })
           // Channel and hardware at the joints of three separate castings.
           for(const h of [3.809,4.137])box(u,h,.085,.358,.021,.275,0xb77927)
           for(const side of [-1,1]){
             const x=u+side*.175
             box(x,3.977,.173,.013,.99,.021,0xc18326)
             box(x,3.977,.105,.015,.079,.055,0x9e732e)
           }
         }
         for(let i=0;i<3;i++){
           const y=4.3-.327*i
           light(dir,i,u,y,.24,.128)
           if(fine){
             item(tube,u,y,.324,.148,.148,.18,dark)
             item(geom.lining,u,y,.324,.144,.144,.178,0x151918)
             box(u,y-.151,.23,.341,.023,.044,gold)
           }
         }
       })
     }
     if(drive){
       // Deactivated WALK cases are shrouded, with the tied cover and
       // mounting yokes retained below the operating warning lamp.
       const side=m[9].side
       local(0,0,0,-side*H,()=>{
         for(const s of [-1,1])rod(0,2.49+s*.254,0,-.457*side,2.49+s*.254,.039,.029,steelPole)
         const u=-.457*side
         skin(geom.case,u,2.49,.055,.64,.458,.296,0x666455,'iron')
         for(let n of [-1,1])box(u+n*.219,2.49,.055,.028,.477,.323,0x282827)
         if(fine){
            box(u,2.444,.055,.646,.021,.335,0x2e302b)
            local(u,2.491,-.1,PI,()=>face('pedBack',0,0,0,.613,.413))
            cyl(0,2.69,0,.113,.051,steelPole,8)
         }
       })
       return
     }
     for(let j=0;j<2;j++){
       if(m[9]==='midblock'&&!j)continue
       const dir=(j?r2:r1)+PI // The viewer is across the road from this corner.
       local(0,0,0,dir-rot,()=>{
         const side=(j?1:-1)*.468
         // Independent yokes terminate in the visible knuckle at each end.
         // The lens is recessed behind three separate plates of the visor.
         skin(geom.box,side,2.37,.071,.642,.458,.223,0xfdb844)
         if(fine){
           local(side,2.37,-.044,PI,()=>face('pedBack',0,0,0,.633,.443))
           box(side,2.37,.19,.649,.458,.027,gold)
           face('pedSeal',side,2.37,.207,.648,.451)
           for(const f of [-1,1]){
             const x=side+f*.317
             box(x,2.368,.271,.014,.434,.136,soot)
             box(x,2.366,.341,.02,.438,.009,0x303535)
             box(side+f*.326,2.294,.14,.024,.072,.071,0xb08031)
           }
           box(side,2.595,.286,.665,.023,.202,soot)
           box(side,2.59,.388,.669,.034,.012,dark)
           box(side,2.151,.23,.64,.016,.055,soot)
           for(const sign of [-1,1]){
             const y=2.37+sign*.257
             rod(.047*Math.sign(side),y,0,side,y,.019,.029,steelPole)
             item(geom.o6,side,2.37+sign*.245,.02,.052,.065,.052,0x9c9f98)
           }
         }else{
           box(side*.55,2.188,0,.494,.063,.066,slate)
           box(side,2.37,.193,.621,.433,.026,soot)
         }
         light(dir,3,side,2.37,.211,.374)
       })
     }
   }
   function wayfinding(row){
      const [w,h]=cases[row[3]],d=.127
      rigid('kiosk',w,d)
      box(0,.039,0,w-.066,.125,.116,0x30383c)
      skin(geom.box,0,.327,0,w-.028,.48,d,0x929fa1,'iron')
      box(0,(h+.54)*.5,0,w,h-.54,.113,0x293237)
      // Narrow stainless folded returns and the black shadow gap
      // below the two separately printed toughened-glass faces.
      if(fine){
         for(let s of [-1,1])box(s*(w*.5-.009),(h+.069)*.5,0,.018,h-.067,d,0xaeb4b0)
         box(0,h-.011,0,w+.003,.023,d,0x7a8685)
         box(0,.537,0,w-.021,.041,.138,0x22262a)
         box(0,.513,0,w-.019,.018,d,0xc0c7bf)
      }
      for(let side of [0,1])local(0,0,0,side*PI,()=>{
         if(fine){
            box(0,.289,.066,w-.081,.351,.014,0x858f8d)
            for(let s of [-1,1]){
               box(s*(w*.5-.058),.415,.076,.013,.018,.007,0x515d5c)
               box(s*(w*.5-.058),.142,.076,.013,.018,.007,0x515d5c)
            }
            for(let i=0;i<4;i++)box(0,.194+i*.024,.077,.134,.009,.009,0x404d4e)
         }
         label(row[7],0,(h+.535)*.5,.064,w-.037,h-.588,'@guide',side?'B':'F',row)
      })
   }
   function securityPost(){
      rigid('post',.192,.192)
      if(!fine){cyl(0,.478,0,.098,.984,0xaeb4b0,8);return}
      cyl(0,.031,0,.129,.084,0x6e706d,12)
      cyl(0,.088,0,.109,.037,0x474f4e,12)
      skin(geom.o12,0,.497,0,.104,.791,.104,white,'inox')
      cyl(0,.917,0,.101,.062,0x4b5455,12)
      cyl(0,.925,0,.103,.022,steel,12)
      cyl(0,.967,0,.106,.047,0xd1d2cd,12)
      cyl(0,.994,0,.095,.014,0xb9b7aa,12)
   }
   function gardenBox(){
      // Containers and their contacts live in the furniture batch.
      // Leaves are cut out by the existing curb vegetation material.
      rigid('kiosk',1.322,.793)
      item(geom.case,0,.061,0,1.172,.154,.67,0x242727)
      item(geom.case,0,.369,0,1.278,.502,.737,0x374341)
      item(geom.case,0,.639,0,1.324,.073,.792,0x49524c)
      item(geom.case,0,.682,0,1.243,.024,.713,0x312e24)
      if(!fine)return
      item(geom.case,0,.135,0,1.311,.045,.769,0x53605d)
      item(geom.case,0,.587,0,1.287,.019,.752,0x1d2e2c)
      for(let t of [0,PI])local(0,.364,0,t,()=>{
         face('gcp',0,.035,.378,.561,.154)
         for(let s of [-1,1]){
            box(s*.427,0,.375,.038,.418,.016,0x495350)
            box(s*.379,.023,.377,.027,.342,.017,0x485654)
         }
      })
   }
   function payStation([number,zone],seed){
      // Tilted solar hood, blue locator rail, recessed screen, card and
      // contactless readers, coin chute, vault and twin access doors.
      // The control panel faces into the pedestrian clear zone.
      if(detail)rigid('kiosk',.419,.35)
      const zinc=seed&4?0x55616c:0x49545c,blue=0x13488a
      local(0,0,0,PI,()=>{
        item(geom.case,0,.103,0,.402,.244,.343,0x24292f)
        item(geom.case,0,.879,0,.412,1.526,.363,zinc)
        item(geom.case,0,1.68,0,.425,.085,.369,0x1b2836)
        item(geom.box,0,1.504,.188,.349,.182,.028,blue)
        label(number,0,1.521,.205,.324,.087,'@meter')
        box(0,1.142,.194,.347,.519,.045,0x111c27)
        face('card',.046,1.217,.219,.173,.272)
        face('meterKey',.029,.992,.22,.184,.155)
        for(const s of [-1,1])local(s*.207,1.289,0,s*H,()=>{
           face('parkSide',0,0,.003,.282,.714)
        })
        local(0,1.243,-.184,PI,()=>face('parkBack',0,0,0,.34,.691))
        const alpha=.19
        function part(id,y,z,w,h,d,color){
          const frame=mat4.makeRotationX(alpha).scale(scale.set(w,h,d)).setPosition(0,y,z)
          push(A,geom[id],frame,color,cells.white)
        }
        part('box',1.759,-.026,.528,.097,.458,0x3e464c)
        if(!fine)return
        part('box',1.806,-.016,.514,.017,.441,0xb0b7b3)
        const roof=mat4.makeRotationX(alpha-H).scale(scale.set(.485,.41,1)).setPosition(0,1.817,-.015)
        push(A,geom.plane,roof,white,cells.solar)
        for(let s of [-1,1]){
           local(0,0,s<0?-.183:.183,s<0?PI:0,()=>{
             skin(geom.box,0,.49,.009,.346,.686,.014,0x293842,'galv0')
             skin(geom.box,0,.49,.017,.319,.651,.009,0x596773,'iron')
             box(-.121,.75,.025,.037,.102,.014,0x162027)
             item(geom.p8,-.121,.767,.033,.011,.011,1,steel)
             if(s<0)face('lockers',.096,.508,.0229,.074,.309)
             else label(zone,0,.534,.023,.222,.07,'@meter')
             for(let y of [.242,.58,.74])cyl(.159,y,.019,.009,.069,0x252e35,6)
           })
        }
        box(0,1.385,.224,.324,.022,.056,0x333f43)
        box(-.109,1.303,.223,.056,.094,.018,0x797f82)
        box(-.109,1.299,.234,.011,.063,.01,0x171b1c)
        face('rail0',-.104,1.141,.218,.065,.136)
        box(.029,1.018,.227,.164,.02,.015,slate)
        box(.029,1.013,.236,.123,.007,.008,soot)
        box(-.114,1.008,.228,.068,.069,.028,0x4d5a5d)
        item(geom.p8,-.114,1.014,.245,.021,.021,1,0xb73d31)
        for(const x of [-.157,.157])for(let y of [.91,1.378])item(geom.p6,x,y,.219,.005,.005,1,chrome)
        for(const x of [-.118,0,.118])box(x,.131,.179,.043,.018,.01,zinc)
      })
   }
   function signPost(signs,seed){
      if(detail)rigid('post',.083,.059)
      const lowest=2.105+(seed%9)*.016
      const H=lowest+signs.reduce((v,q)=>v+.1524*q[1]+.012,0)-.024
      const painted=(seed>>>4)%5!==0
      const finish=painted?(seed&4?0x426252:0x466957):0xced0c7
      // Slotted U-channel pole. Rolled flanges stand proud of the
      // galvanized web. Keep the hardware visible from the sidewalk.
      box(0,H*.5-.012,.007,.078,H+.035,.035,finish)
      if(fine){
        for(const s of [-1,1])box(s*.034,H*.5,-.014,.012,H+.014,.034,finish)
        item(geom.plane,0,lowest*.5,.026,.069,lowest,finish,cells['rail'+(seed&1)])
        local(0,0,0,PI,()=>{
          for(const y of [.5,1.5])item(geom.plane,0,y,.012,.054,1,finish,cells['rail'+((seed>>>2)&1)])
          item(geom.plane,0,(H+2)*.5,.012,.054,H-2,finish,cells.rail0)
        })
        box(0,.018,0,.106,.047,.081,0x645e51)
      }
      let top=H+.012
      for(const row of signs){
        const h=.1524*row[1],mid=top-h*.5
        box(0,mid,.032,.4572,h,.009,0x8b9599)
        label(row,0,mid,.038,.452,h-.005,'@post')
        if(fine){
          local(0,mid,.0264,PI,()=>face('postBack',0,0,0,.45,h-.008))
          for(const y of [mid-h*.5+.027,mid+h*.5-.027]){
            item(geom.p6,0,y,.04,.007,.007,1,0x838b88)
            box(0,y,-.019,.022,.023,.033,0x8b908f)
          }
        }
        top-=h+.012
      }
   }
   function hydrant(seed){
      const iron=[0x404441,0x4e4b42,0x353b3a,0x3e4143][seed%4]
      const silver=[0xdadad7,0xbcbdb3,0xe2e0d6,0xcac9c3][seed%4]
      if(!fine){
        const near=detail===0
        skin(near?geom.eBarrel:geom.distanceBarrel,0,0,0,1,1,1,iron,'iron')
        skin(near?geom.eCap:geom.distanceCap,0,0,0,1,1,1,silver,'iron')
        if(!near){
           push(A,geom.c4,mat4.makeRotationX(H).scale(scale.set(.081,.429,.081)).setPosition(0,.422,.014),slate,cells.white)
           return
        }
        item(geom.keeper,0,0,0,1,1,1,0x565951)
        for(let s of [1,-1]){
          const r=s>0?.094:.066
          push(A,geom.eOutlet,mat4.makeRotationX(s*H).scale(scale.set(r,.128,r)).setPosition(0,.422,.103*s),iron,cells.iron)
          box(0,.422,s*.237,r*.54,r*.54,.048,0x595a54)
        }
        return
      }
      // NYC O'Brien-style hydrant: a single large pumper cap faces
      // the street, a smaller hose outlet is on the opposing side.
      skin(geom.barrel,0,0,0,1,1,1,iron,'iron')
      skin(geom.o12,0,.642,0,.183,.043,.183,0x45433d,'iron')
      skin(geom.bonnet,0,0,0,1,1,1,silver,'iron')
      skin(geom.boss,0,0,0,1,1,1,0xb2b6ac,'iron')
      item(geom.keeper,0,0,0,1,1,1,0x666865)
      for(let i=0;i<6;i++){
         const a=(i+.5)*PI/3
         skin(geom.bolt,.167*cos(a),0,.167*sin(a),1,1,1,i%3?0x75756b:0x81694e,'iron')
      }
      for(let s of [1,-1])local(0,.422,0,s>0?0:PI,()=>{
         const r=s>0?.095:.069
         push(A,geom.throat,mat4.makeRotationX(H).scale(scale.set(r,.125,r)).setPosition(0,0,.104),iron,cells.iron)
         // Worn ring where the spanner grips the cap.
         rod(0,0,.188,0,0,.194,r*1.017,0x696a63,8)
         box(0,0,.238,r*.53,r*.53,.046,0x64645b)
      })
      // Slightly rusty chain, draped down the side between the caps.
      if(seed%3!==2){
         const side=seed&1?1:-1
         const end=i=>[side*(.045+.115*sin(i*PI/8)),.399-.194*4*i*(8-i)/64,.204-.051*i]
         for(let i=0;i<8;i++)rod(...end(i),...end(i+1),.0061,i%2?0x746252:0x958d7e,4)
      }
   }
   function poleBanner(name,tall){
      // Fixed compression sleeves clear the base of the upper lamp arm.
      const h=min(tall-5.795,2.24),w=h*.382,lo=5.552,z=-.174-w*.5
      for(const y of [lo,lo+h]){
         item(geom.o8,0,y,0,.11,.071,.11,0x737972)
         box(0,y,-.123,.131,.09,.093,steel)
         rod(0,y,-.111,0,y,-w-.233,.021,steel,6)
         if(fine){
           box(0,y,-.186,.052,.057,.037,slate)
           box(0,y,-w-.215,.052,.057,.037,slate)
           box(0,y,-w-.233,.031,.031,.038,chrome)
         }
      }
      for(const s of [-1,1])local(.0021*s,lo+h*.5,z,s*H,()=>{
         label(name,0,0,0,w,h,'@bid','',null,s)
      })
   }
   function lamp(m,seed,x,z){
      let source
      const shade=seed%7===1?0x525f5a:0xb8bcba
      // The 215th Street light sits below an elevated railway girder.
      // Shorten the post and carry its full arm, fixture and light together.
      const underEl=x===-2674.65&&z===-17651.719
      const davit=seed%5===2,tall=underEl?4.55:davit?8.534:seed%3?7.49:8.31
      if(k.night){
         // Aim from the underside of the three diode strips. The pole
         // sits almost three metres away, on the kerb rather than the road.
         const p=world.elements
         const lamp=seed%23===1?0xffac57:seed%5===1?0xffd28e:seed%4?0xffe2b9:0xdfecff
         source=k.night.fixture(group,p[12]+p[8]*3.052,p[13]+tall+.465,p[14]+p[10]*3.052,
           lamp,.904+.023*(seed%9),'lamp')
      }
      if(fine)skin(geom.foot,0,0,0,1,1,1,shade,'iron')
      else skin(geom.o8,0,.213,0,.177,.489,.177,slate)
      const top=davit&&fine?tall-.143:tall
      const bid=campaign(x,z)
      if(bid)poleBanner(bid,tall)
      if(fine){
         skin(geom.o8,0,1.323,0,.123,1.668,.123,shade,'galv'+(seed&1))
         item(geom.o8,0,2.15,0,.129,.037,.129,0x767970)
         skin(geom.pole,0,top*.5+1.07,0,.122,top-2.14,.122,shade)
      }else skin(geom.pole,0,top*.5+.215,0,.124,top-.43,.124,shade)
      if(davit&&fine){
         let y=tall-.161,z=0
         for(let j=1;j<=5;j++){
            const a=j*PI/10,Y=tall-.161+.771*sin(a),Z=.944*(1-cos(a))
            rod(0,y,z,0,Y,Z,.071,shade);y=Y;z=Z
         }
      }else rod(0,tall-.152,0,0,tall+.61,1.275,.061,shade)
      rod(0,tall+.61,davit&&fine ? .911:1.24,0,tall+.61,2.71,.064,shade)
      box(0,tall+.583,2.915,.405,.125,.756,slate)
      if(fine){
         item(geom.cap,0,tall+.629,2.913,.226,.104,.424,shade)
         box(0,tall+.514,3.051,.38,.039,.447,chrome)
         for(let j=0;j<3;j++)box(0,tall+.49,2.931+j*.128,.317,.02,.092,0xe8e9d8)
         if(!davit){
           rod(0,tall-.539,0,0,tall+.589,1.941,.044,shade)
           cyl(0,tall-.071,0,.096,.181,steel,8)
         }
         box(0,.225,.163,.151,.236,.012,slate)
         face('plate',0,.225,.172,.145,.23)
         local(0,1.594,0,PI,()=>{
            box(0,0,.104,.147,.074,.02,slate)
            face('service',0,0,.118,.144,.068)
         })
         if(m){
            for(const y of [2.59,2.774])item(geom.o8,0,y,0,.12,.047,.12,slate)
            box(0,2.68,.122,.482,.35,.032,steel)
            if(Array.isArray(m))label(m,0,2.68,.145,.476,.344)
            else face('park',0,2.68,.145,.465,.34)
         }
      }
      return source
   }
   function rack(m,seed){
      const owner=seed%4===1
      if(m==='corral'){
        // Grand Street's continuous steel feet and round-topped hoops.
        // Keep their boots clear of the chain stays on occupied racks.
        const steps=fine?12:6
        for(let i of [-1,1]){
          box(i*.394,.018,0,.126,.036,1.574,steel)
          rod(.394*i,.028,0,.394*i,.473,0,.029,steel,8)
          if(fine){
            box(.394*i,.042,0,.109,.023,.238,slate)
            for(let t of [-1,1])item(geom.o6,.394*i,.061,.083*t,.014,.016,.014,chrome)
          }
        }
        for(let i=0;i<steps;i++){
           const a=PI*i/steps,b=PI*(i+1)/steps
           rod(.394*cos(a),.473+.394*sin(a),0,.394*cos(b),.473+.394*sin(b),0,.029,steel,fine?8:5)
        }
      }else if(m){
        if(fine){
          for(let i of [-1,1]){
            box(.398*i,.023,0,.123,.061,.142,slate)
            rod(.398*i,.031,0,.398*i,.78,0,.032,steel)
            rod(.398*i,.769,0,.331*i,.838,0,.032,steel)
          }
          rod(-.341,.837,0,.341,.837,0,.032,steel)
        }else{
          for(let i of [-1,1])box(.398*i,.415,0,.054,.85,.062,slate)
          box(0,.837,0,.846,.065,.062,slate)
        }
      }else if(fine){
        skin(geom.cast,0,.425,0,1,1,1,0xc2c5c4,'iron')
        skin(geom.box,0,.022,0,.221,.06,.164,0x838685,'iron')
        box(0,.072,0,.134,.061,.091,steel)
        skin(geom.box,0,.425,0,.71,.058,.032,chrome,'iron')
        for(const s of [-1,1]){
           item(geom.stud,s*.085,.058,.006,.023,.016,.025,slate)
           local(0,.425,0,s>0?0:PI,()=>face('rackMark',0,0,.019,.169,.057))
        }
      }else{
        item(rackLoop,0,.416,0,1,1,1,steel)
        box(0,.416,0,.704,.044,.044,steel)
        box(0,.081,0,.134,.172,.104,slate)
      }
      if(owner&&!fine&&detail===0){
        // A low-cost silhouette for the near eco tier.
        for(const s of [-1,1]){
          item(rackLoop,.44*s,.325,.145,.856,.856,.856,dark)
          rod(.44*s,.325,.145,s>0?.28:-.173,.72,.145,.022,slate,4)
        }
        rod(-.44,.325,.145,-.104,.248,.145,.017,slate,4)
        rod(-.105,.24,.145,-.205,.892,.145,.022,slate,4)
        rod(-.105,.24,.145,.286,.687,.145,.022,slate,4)
        rod(-.174,.725,.145,.279,.744,.145,.021,slate,4)
        rod(.286,.69,.145,.264,.943,.145,.019,slate,4)
        box(.264,.95,.145,.05,.034,.399,slate)
        box(-.197,.89,.145,.204,.051,.119,dark)
      }
      if(fine&&owner){
        const frame=[0x922e2c,0x387084,0x7e8c58,0x363d3f,0xb5834a,0x2c3c66][(seed>>>8)%6]
        const low=seed%7<3
        for(let i of [-1,1]){
          item(ring,.44*i,.325,.145,.856,.856,.856,dark)
          item(ring,.44*i,.325,.145,.797,.797,.43,steel)
          for(let j=0;j<6;j++){
            const a=j*PI/6,x=.44*i,u=.299*sin(a),v=.299*cos(a)
            rod(x+u,.323+v,.143,x-u,.323-v,.143,.0023,steel,5)
          }
          rod(.44*i,.323,.096,.44*i,.323,.201,.03,slate,6)
          rod(.44*i,.323,.14,i>0 ? .283:-.172,.727,.14,.023,frame,5)
          if(i<0)rod(-.44,.323,.14,-.104,.248,.14,.017,frame,5)
          box(.44*i+.148,.535,.145,.044,.027,.012,amber)
          box(.44*i,.323,.205,.022,.021,.016,chrome)
        }
        rod(-.105,.24,.14,-.205,.892,.14,.022,frame,5)
        rod(-.105,.24,.14,.286,.687,.14,.022,frame,5)
        rod(-.174,low?.494:.727,.14,.279,.744,.14,.021,frame,5)
        rod(.286,.69,.14,.264,.943,.14,.019,slate,5)
        rod(.263,.946,-.074,.263,.946,.354,.014,chrome)
        for(const side of [-1,1]){
          const z=.14+side*.218
          rod(.262,.946,z,.156,.938,z+side*.028,.018,dark)
          rod(.257,.952,z,.342,.654,.14+side*.034,.004,soot,4)
          rod(.265,.944,z,.19,.918,z,.006,steel,4)
        }
        rod(-.208,.899,.14,-.061,.896,.14,.034,dark,8)
        box(-.223,.898,.14,.105,.057,.131,dark)
        box(-.282,.898,.14,.017,.023,.071,0xb52723)
        rod(-.105,.24,.086,-.105,.24,.202,.075,slate,8)
        box(-.092,.109,.237,.081,.026,.109,dark)
        rod(-.105,.24,.21,-.09,.113,.217,.013,steel,5)
        rod(-.44,.351,.206,-.105,.312,.206,.006,slate,4)
        rod(-.44,.296,.206,-.105,.169,.206,.006,slate,4)
        // A closed shackle around the frame and rear upright or crossbar.
        const x=m?-.398:-.165,Y=m?.478:.463
        for(const z of [-.067,.19])rod(x-.052,Y,z,-.094,Y,z,.011,soot,5)
        rod(x-.052,Y,-.067,x-.052,Y,.19,.012,soot,5)
        rod(-.094,Y,-.083,-.094,Y,.211,.016,0xd69321,6)
        rod(-.105,.24,.078,-.127,.369,.078,.011,steel,5)
        box(-.127,.369,.057,.092,.024,.084,dark)
        if(seed%3===1){
           box(.433,.759,.14,.242,.019,.264,slate)
           for(const side of [-1,1]){
             skin(geom.box,.433,.843,.14+.129*side,.236,.164,.011,0xa0a19a,'wire')
             skin(geom.box,.433+.114*side,.843,.14,.011,.164,.26,0x919691,'wire')
             rod(.309,.931,.14+.131*side,.558,.931,.14+.131*side,.007,dark,5)
             rod(.433+.123*side,.931,.011,.433+.123*side,.931,.27,.007,dark,5)
             rod(.449,.337,.14+.058*side,.468,.754,.14+.112*side,.007,steel,4)
           }
        }else{
           box(.31,.891,.139,.08,.047,.071,soot)
           box(.354,.891,.139,.013,.034,.058,0xefeccb)
        }
      }
   }
   function bin(m,seed){
      if(m===4){
         skin(geom.box,0,.616,0,.615,1.273,.594,slate)
         box(0,1.261,0,.644,.083,.63,dark)
         if(!detail){
            box(0,1.307,0,.529,.012,.526,0x19253a)
            for(let i=0;i<4;i++)box(-.18+i*.119,1.315,0,.006,.006,.496,0x5e707f)
            for(let s of [-1,1]){
               box(s*.292,.635,.302,.037,1.205,.036,steel)
               local(0,.602,0,s*H,()=>face('poster'+(s>0?0:1),0,0,.314,.512,1.078))
            }
            box(0,.99,.315,.504,.322,.039,soot)
            box(0,1.073,.331,.461,.134,.021,dark)
            box(0,.941,.356,.326,.041,.054,steel)
            face('trash',0,.617,.304,.392,.201)
            box(0,.133,.319,.362,.043,.035,dark)
            face('grate',0,.296,.304,.409,.108)
         }
         return
      }
      if(m===2||m===3){
         const lid=m===2?0x117aba:0x14834f
         skin(detail?geom.o6:geom.o12,0,.458,0,.312,.918,.312,chrome)
         cyl(0,.927,0,.33,.116,lid,detail?6:12)
         if(!detail){
            item(geom.o12,0,.079,0,.321,.112,.321,slate)
            if(m===3)box(0,.991,0,.389,.012,.106,soot)
            else push(A,geom.p12,mat4.makeRotationX(-H).scale(scale.set(.114,.114,1)).setPosition(0,.991,0),soot,cells.white)
            for(let s of [-1,1])local(0,.606,0,s<0?PI:0,()=>{
               box(0,0,.293,.236,.242,.039,lid)
               face('sort'+(m-2),0,0,.318,.229,.232)
            })
         }
         return
      }
      const body=m===5?0x363838:m===1?0x444a47:0x345443
      if(detail){
         item(geom.o6,0,.437,0,.295,.915,.295,body)
         cyl(0,.892,0,.33,.068,body,6)
         return
      }
      const better=m===1,wire=!m
      if(!fine){
         const radius=wire?.29:.195
         skin(geom.ecoBasket,0,0,0,.31,1,.31,white,wire?'wire':better?'liner':'ribs')
         skin(wire?geom.ecoRim:geom.ecoBand,0,0,0,1,1,1,body,'iron')
         push(A,geom.p8,mat4.makeRotationX(-H).scale(scale.set(radius,radius,1)).setPosition(0,.778,0),soot,cells.iron)
         const w=wire?.316:.216
         box(0,.736,.299,w,.094,.038,body)
         face(wire?'litter':better?'keep':m===5?'trash':'parks',0,.736,.324,w,.084)
         return
      }
      const tube=wire?geom.meshBin:geom.basket
      skin(tube,0,.464,0,.31,.811,.31,white,wire?'wire':better?'liner':'ribs')
      const r=wire?.243:.288
      item(geom.o12,0,.035,0,r,.109,r,dark)
      // A real mouth and dark inner well sit below the lip. Open bags sit
      // at different depths, with the occasional folded wrapper inside.
      skin(wire?geom.hoop:geom.rim,0,0,0,1,1,1,body,'iron')
      const reach=wire?.306:.196,fill=.763-.026*(seed%5)
      push(A,geom.inside,matrix(0,fill,0,reach,.83-fill,reach),0x141613,cells.iron)
      push(A,geom.p12,mat4.makeRotationX(-H).scale(scale.set(reach,reach,1)).setPosition(0,fill+.002,0),0x151917,cells.iron)
      if(seed%4===1)push(A,geom.box,mat4.makeRotationZ(.24).scale(scale.set(.137,.037,.086)).setPosition(.042,fill+.023,.053),0x998d77,cells.iron)
      if(wire){
         box(0,.774,.294,.349,.084,.055,body)
         face('litter',0,.774,.325,.341,.071)
      }else{
         const band=better?0x333936:m===5?dark:0x285742
         item(geom.o12,0,.805,0,.312,.103,.312,band)
         if(better){
           box(0,.901,-.294,.213,.077,.067,slate)
           rod(-.109,.925,-.293,.109,.925,-.293,.02,0x6a706d,6)
           item(geom.o12,0,.112,0,.295,.057,.295,band)
         }
         for(const s of [-1,1])local(0,better?.80:.657,0,s>0?0:PI,()=>{
            const w=better?.247:.189,h=better?.073:.1
            box(0,0,.298,w,h,.043,body)
            face(better?'keep':m===5?'trash':'parks',0,0,.322,w-.006,h-.006)
         })
      }
   }
   // NYC DOT CityBench, matte steel, 90-inch seat in backed and backless versions.
   function bench(backed){
      const frame=0x282e2f,seat=0x3a4140
      for(let s of [-1,1]){
         box(.846*s,.191,0,.074,.468,.387,frame)
         if(fine){
            box(.846*s,.023,0,.121,.051,.486,slate)
            for(let z of [-.162,.162])item(geom.o5,.889*s,.044,z,.016,.045,.016,steel)
         }
      }
      if(!fine){
         box(0,.419,0,2.286,.076,.52,seat)
         if(backed)box(0,.66,.241,2.286,.423,.051,seat)
         return
      }
      for(let i=0;i<6;i++)skin(geom.box,0,.434,-.219+i*.0876,2.286,.046,.078,seat)
      for(let s of [-1,1])box(0,.383,.197*s,2.186,.069,.052,frame)
      for(let x of [-1.098,-.366,.366,1.098]){
         const y=backed ? .67:.575
         box(x,y,-.028,.04,.034,.365,frame)
         for(let z of [-.194,.14])box(x,(.426+y)/2,z,.041,y-.426,.037,frame)
      }
      if(backed){
         for(let s of [-1,1])rod(.849*s,.373,.192,.849*s,.839,.23,.034,frame,5)
         for(let i=0;i<4;i++)skin(geom.box,0,.554+.091*i,.192+.011*i,2.286,.079,.036,seat)
      }
   }
   function stair(m,lift,seed){
      const [name,routes,entry]=m
      if(lift){
        box(0,1.418,0,2.21,2.875,1.816,slate)
        box(0,1.399,0,2.132,2.776,1.867,0x546972)
        for(let s of [-1,1]){
          box(0,1.075,s*.931,1.402,2.15,.024,dark)
          box(0,1.064,s*.951,1.277,2.128,.02,steel)
          box(0,1.067,s*.972,.025,2.131,.011,slate)
          local(0,0,0,s===1?0:PI,()=>{
            if(fine){
              label(name,0,2.48,.942,1.93,.487,routes||'')
              face('elevator',0,1.672,.994,.68,.281)
              face('plate',.835,1.11,.942,.142,.271)
              item(geom.p10,.835,1.122,.951,.037,.037,1,chrome)
              box(0,.034,.973,1.424,.066,.196,slate)
            }
            else face('elevator',0,2.48,.942,1.58,.55)
          })
        }
      }else{
        const color=entry?0x087449:0xab3930
        box(0,-.057,0,4.192,.164,1.534,soot)
        if(fine){
          push(A,geom.plane,mat4.makeRotationY(H).multiply(tr.makeRotationX(-H)).scale(scale.set(1.402,3.95,1)).setPosition(0,.034,0),white,cells.treads)
          box(2.03,.037,0,.11,.017,1.43,0xdeb544)
        }
        for(let side of [-1,1]){
          const z=side*.722
          box(0,.13,z,4.164,.281,.108,green)
          box(0,1.149,z,4.164,.089,.095,green)
          for(let x of [-2,-.004,2])box(x,.612,z,.096,1.24,.101,green)
          if(fine){
            for(let n=0;n<21;n++)box(-1.91+n*.189,.701,z,.036,.915,.036,green)
            for(let x of [-2,0,2]){
               box(x,1.224,z,.142,.045,.142,green)
               box(x,.268,z,.131,.126,.131,0x214634)
               if(x<2)item(geom.cap,x,1.238,z,.065,.061,.065,green)
            }
            rod(2,.945,z*.85,.6,.041,z*.85,.028,chrome)
            item(geom.flare,2,1.726,z,.134,.137,.134,green)
            item(geom.globe,2,1.916,z,.164,.173,.164,0xeee9d6)
            item(geom.o10,2,1.91,z,.17,.028,.17,green)
          }
          item(geom.o6,2,1.483,z,.058,.591,.058,green)
          item(fine?geom.cap:geom.s5,2,1.916,z,.164,.176,.164,color)
          nightAt(2,1.871,z,entry?0xa0ffd1:0xff896d,.163,'lantern')
          box(.813,.838,z,2.169,.537,.143,0x131715)
          local(.813,.837,z,side===1?0:PI,()=>{
            if(fine)label(entry?name:'Exit Only · '+name,0,0,.08,2.13,.502,routes||'')
            else face('sub',0,0,.08,1.77,.485)
          })
        }
        if(fine){
            for(let y of [.166,1.147])box(-2,y,0,.097,y<1 ? .236:.088,1.386,green)
           for(let i=-3;i<=3;i++)box(-2,.706,i*.182,.041,.914,.041,green)
        }else box(-2,.592,0,.105,1.18,1.45,green)
      }
   }
   function kiosk(kind,seed,m){
      if(kind==='link'){
         // Two portrait 55-inch panels, a fluted head and a single
         // recessed tablet on the sidewalk side of the cast case.
         if(fine){
           skin(geom.case,0,1.475,0,.326,2.967,.815,chrome)
           item(geom.case,0,3.006,0,.323,.17,.809,dark)
         }else{
           skin(geom.box,0,1.475,0,.326,2.967,.815,steel)
           box(0,3.006,0,.323,.17,.809,dark)
         }
         for(const s of [-1,1])local(0,0,0,H*s,()=>{
            item(geom.plane,0,1.797,.168,.728,1.284,1,soot)
            const ad=(seed+(s===1?0:3))%5
            nightAt(0,1.788,.356,[0x96d4ff,0xffa97b,0xb3f6e2,0xf9b4dd,0x80b9e6][ad],.41)
            push(L,geom.plane,matrix(0,1.802,.172,.678,1.208,1),white,[.41,(ad+.08)*.2,.08,.168])
            if(detail)return
            if(!fine){
              face('lmark',0,2.657,.168,.434,.142)
              face('wifi',0,3.003,.165,.116,.103)
              face('grate',0,2.875,.166,.311,.076)
              return
            }
            for(const h of [1.173,2.426])item(geom.plane,0,h,.174,.727,.014,1,0x313b40)
            face('grate',0,2.875,.166,.311,.076)
            item(geom.plane,0,.696,.167,.673,.687,1,0x98a09f)
            skin(geom.plane,0,.696,.172,.658,.674,1,0xc8cccb)
            for(const f of [-1,1])item(geom.plane,f*.349,2.687,.168,.011,.406,1,0x93c5d9)
            face('lmark',0,2.657,.168,.434,.142)
            face('wifi',0,3.003,.165,.116,.103)
         })
         if(!detail&&!fine){
            box(0,.096,0,.358,.246,.842,slate)
            face('plate',0,.407,.414,.109,.182)
            face('grate',0,1.861,.414,.202,.152)
            local(0,0,0,PI,()=>{
              face('keypad',0,1.236,.415,.236,.543)
              face('sos',0,1.079,.42,.121,.033)
              face('grate',0,1.568,.414,.192,.067)
            })
         }
         if(fine){
            item(geom.case,0,.096,0,.358,.248,.842,0x484e50)
            item(geom.case,0,.246,0,.346,.051,.822,0x747b7b)
            item(geom.case,0,2.936,0,.334,.039,.829,slate)
            face('grate',0,1.861,.411,.202,.152)
            face('plate',0,.407,.411,.109,.182)
            local(0,0,0,PI,()=>{
              box(0,1.236,.409,.242,.555,.014,slate)
              face('keypad',0,1.236,.419,.236,.543)
              box(0,1.079,.424,.142,.037,.016,0xac2329)
              face('sos',0,1.079,.434,.121,.033)
              box(0,1.231,.419,.217,.009,.017,0x909a9b)
              face('grate',0,1.568,.411,.192,.067)
              face('wifi',0,3.002,.411,.106,.091)
            })
         }
      }else if(kind==='stand'){
         nightAt(0,2.205,-.731,0xffe0b1,.918,'store')
         if(!detail&&k.height){
           // Keep the kiosk upright and extend its recessed plinth on
           // downhill pavement without tilting its stock or serving sill.
           let drop=.048
           for(let u of [-1.53,1.53])for(let v of [-.65,.65]){
             const a=world.elements
             drop=max(drop,a[13]-heights(a[12]+a[0]*u+a[8]*v,a[14]+a[2]*u+a[10]*v)+.038)
           }
           box(0,.028-drop*.5,0,3.169,drop+.056,1.381,0x36403d)
         }
         // +Z is the road. The service counter is on the sidewalk side
         // only. Keep all goods and trim within the original footprint.
         if(detail){
           box(0,1.316,0,3.205,2.66,1.416,steel)
           local(0,0,0,PI,()=>{
              face('stock',0,1.567,.714,3.1,1.39)
              face('news',0,2.383,.714,1.98,.26)
           })
         }else{
           skin(geom.box,0,.411,0,3.204,.884,1.412,steel)
           skin(geom.box,0,1.574,.654,3.204,1.472,.108,steel)
           skin(geom.box,0,2.394,0,3.205,.206,1.412,chrome)
           for(const s of [-1,1]){
             skin(geom.box,s*1.53,1.568,0,.145,1.47,1.4,chrome)
             box(s*1.574,1.385,0,.077,2.302,1.212,slate)
             local(s*1.619,1.381,0,s*H,()=>face('poster'+(s>0?0:1),0,0,0,1.128,2.216))
           }
           local(0,0,0,PI,()=>{
             // Dark reverse wall, back bar and cashier's register.
             box(0,1.56,-.513,2.975,1.501,.211,0x232a29)
             face('stock',0,1.805,-.4,2.86,.845)
             box(0,1.324,-.338,2.871,.073,.306,0x54504b)
             box(0,1.086,-.38,2.84,.442,.174,0x3c4141)
             box(-.132,.914,.521,.364,.139,.203,slate)
             box(-.141,1.032,.448,.29,.195,.064,dark)
             face('grate',-.145,1.027,.483,.216,.054)
             box(.607,1.309,.463,.023,.853,.04,chrome)
             face('counter',.601,1.428,.495,.221,.369)
             box(.601,1.428,.465,.235,.382,.048,0x2c3438)
             // Refrigerated drinks and a glazed case with a pull handle.
             skin(geom.box,-1.032,1.571,.246,.788,1.439,.738,steel)
             box(-1.032,1.549,.612,.756,1.303,.059,dark)
             face('cold',-1.032,1.554,.644,.707,1.236)
             if(fine)push(G,geom.plane,matrix(-1.03,1.556,.652,.69,1.227,1),white,[.25,.5,0,0])
             box(-.678,1.514,.67,.021,.429,.087,chrome)
             // A tiered press display facing pedestrians.
             box(1.104,1.563,.231,.727,1.435,.719,slate)
             face('books',1.106,1.81,.599,.704,.886)
             face('stock',1.106,1.112,.6,.704,.475)
             // Offset rolled bundles at the press ledge instead of a
             // single flat stock image behind a chrome strip.
             if(fine)for(let j=0;j<3;j++){
               const x=.87+.236*j,t=.075+.019*((seed+j)%3),d=.621+.011*j
               box(x,1.363+t*.5,d,.222,t,.154,0xd7cdb7)
               face('pages',x,1.363+t*.5,d+.081,.223,t)
               const [u,v,w,h]=cells.books
               push(A,geom.plane,mat4.makeRotationX(-H).scale(scale.set(.224,.157,1)).setPosition(x,1.367+t,d),white,
                 [u+j*w/3,v,w*.327,h*.326])
             }
             for(const y of [1.332,1.633,1.941])box(1.103,y,.627,.746,.031,.139,chrome)
             if(fine){
               for(const v of [1.575,1.821,2.042])box(-1.032,v,.659,.667,.014,.011,0xa39e8e)
               for(const v of [1.579,1.782,1.981])box(0,v,-.361,1.403,.024,.091,0x716253)
               // Small angled contactless reader beside the register.
               box(.232,.948,.452,.094,.147,.119,slate)
               push(A,geom.box,mat4.makeRotationX(-.65).scale(scale.set(.124,.191,.044)).setPosition(.232,1.028,.466),0x172630,cells.white)
               push(A,geom.plane,mat4.makeRotationX(-.65).scale(scale.set(.095,.111,1)).setPosition(.232,1.066,.468),white,cells.keypad)
               for(let x of [-1.317,.02,1.318])box(x,2.205,.54,.138,.04,.192,0xe3e1cc)
             }
             // Candy trays under the opening and a shallow rain canopy.
             box(-.063,.975,.656,.949,.212,.167,0x453d34)
             face('stock',-.063,.974,.743,.921,.199)
             box(0,2.369,.729,2.958,.207,.069,0x202b2c)
             face('news',0,2.375,.767,1.251,.171)
             box(0,2.262,.546,3.023,.051,.409,slate)
             box(0,2.213,.668,1.32,.036,.048,0xf5eed4)
             face('grate',0,.409,.713,3.066,.699)
             for(const x of [-1.46,-.586,.72,1.46])box(x,1.566,.674,.049,1.411,.076,0x838880)
             for(const x of [-.765,.765])box(x,.406,.727,.046,.711,.048,steel)
           })
         }
         skin(geom.box,0,2.615,0,3.371,.246,1.541,steel)
         if(fine)box(0,2.723,0,3.361,.027,1.552,slate)
         box(0,.836,-.664,3.301,.069,.276,slate)
         if(!detail){
           skin(geom.box,0,.88,-.403,3.291,.026,.776,chrome)
           box(0,1.519,.721,3.145,1.84,.061,slate)
           for(const s of [-1,1]){
             face('poster'+(s>0?0:1),s*1.042,1.5,.756,.974,1.769)
             box(s*.536,1.53,.761,.031,1.797,.048,chrome)
           }
           face('news',0,1.755,.757,.97,.216)
           face('counter',0,1.174,.757,.408,.705)
         }
      }else{
         nightAt(1.277,1.447,.173,0xffedd2,.694)
         for(const x of [-1.834,.728,1.834]){
           box(x,1.223,-.555,.118,2.477,.14,steel)
           box(x,.117,-.555,.156,.235,.177,slate)
         }
         box(0,2.484,0,4.12,.169,1.375,zincColor)
         box(0,2.399,.66,4.12,.052,.044,slate)
         box(-.562,1.328,-.557,2.473,.034,.091,steel)
         if(fine){
            for(let i=0;i<5;i++)skin(geom.box,-.554,.471,-.391+i*.099,2.163,.064,.089,steel)
            for(let i=0;i<4;i++){
               const x=-1.591+i*.692
               rod(x,.402,-.334,x,.635,-.334,.022,slate,5)
               rod(x,.635,-.334,x,.635,-.031,.022,slate,5)
               rod(x,.635,-.031,x,.414,-.031,.022,slate,5)
            }
            for(let y of [.288,2.303])box(-.562,y,-.555,2.473,.053,.093,steel)
            push(G,geom.plane,matrix(-.562,1.296,-.555,2.412,2.015,1),white,[.25,.5,0,0])
            for(let i=0;i<24;i++){
              const x=-1.681+i*.096
              item(geom.plane,x,1.237,-.548,.051,.043,1,chrome)
              local(x,1.237,-.562,PI,()=>item(geom.plane,0,0,0,.051,.043,1,chrome))
            }
            if(m)label(m,-.266,2.467,.696,1.462,.147,'@bus')
         }else box(-.554,.494,-.198,2.163,.114,.468,steel)
         for(let s of [-1,1])box(-.554+s*.853,.23,-.198,.063,.504,.337,steel)
         box(1.741,1.296,0,.167,2.238,1.137,slate)
         for(const s of [-1,1])local(1.741,1.296,0,H*s,()=>face('poster'+(seed%2),0,0,.089,.999,2.053))
         box(-1.414,2.199,.583,.715,.492,.119,0x11497b)
         face('bus',-1.414,2.2,.647,.708,.48)
         if(fine){
           box(.755,1.444,-.553,.416,.577,.154,slate)
           face('schedule',.755,1.444,-.47,.393,.52)
         }
      }
   }
   const zincColor=0xa8a8a1
   // Finish each pole, bench or signal in one pass. The local transform
   // is set afresh for every record. No partial buffers enter the scene.
   for(let [x,z,type,rot=0,m,post] of records){
     if(sliced&&performance.now()-started>=.87){yield;started=performance.now()}
     const seed=(Math.imul(445123,Math.round(21*x))^Math.imul(34231,Math.round(15*z)))>>>0
     const fixture=type==='walkGuide'||type==='meter'||type==='garden'||type==='securityPost'||type==='curbSign'||type==='bin'||type==='signal'||type==='lamp'||type==='rack'||type==='hydrant'||type==='link'||type==='regStop'||type==='driveHead'
     // Fixtures were surveyed on curb returns that can be several inches
     // lower than the interpolated terrain. Respect the local return, but
     // never sample the stairs or a separate pedestrian floor overhead.
     const queried=type==='rack'&&m==='corral'?-.145:fixture?(k.world?.measure?.(x,z)??0):0
     const delta=queried===0||queried===-.19?k.shared?.cityRamp?.(x,z,queried)??queried:queried
     const y=heights(x,z)+(delta>=-.19&&delta<.03?delta:0)
     world.makeRotationY(rot).setPosition(x,y,z)
     const column=!detail&&type==='lamp'
     const kinetic=column||!detail&&(type==='hydrant'||type==='bin'||type==='bench'||type==='curbSign'||type==='meter')
     if(column){
       // The bolted flange stays beneath the folded shaft. It fits inside
       // the cast foot until impact and remains below tyre height after.
       cyl(0,.027,0,.134,.076,slate,8)
       if(fine)for(let u of [-1,1])box(u*.086,.086,0,.024,.049,.024,steel)
     }
     const first=A.count*3,shade=G.count*3,begin=D.count*3
     let seat=null,light
     if(fixture&&fine){
       const reach=type==='bin'?.35:type==='rack'?.39:.22
       function ground(a,b){
         const u=x+reach*a,v=z+reach*b
         return heights(u,v)+(queried===0?k.shared?.cityRamp?.(u,v,0)??0:0)
       }
       const slope=(a,b)=>max(-.24,min(.24,(ground(a,b)-ground(-a,-b))/(2*reach)))
       const dx=slope(cos(rot),-sin(rot)),dz=slope(sin(rot),cos(rot))
       const shadow=(u,v,w,d)=>{
         const m=mat4.makeRotationX(-H).scale(scale.set(w,d,1)).setPosition(u,.006+dx*u+dz*v,v)
         m.elements[1]=dx*w;m.elements[5]=-dz*d
         push(G,geom.plane,m,white,[.5078125,.015625,.484375,.96875])
       }
       if(type==='rack'&&seed%4===1){
          shadow(-.44,.145,.37,.195);shadow(.44,.145,.37,.195)
       }
       if(type==='rack'&&m){
         shadow(.398,0,.326,.326);shadow(-.398,0,.326,.326)
       }else if(type==='link')shadow(0,0,.88,1.52)
       else if(type==='walkGuide')shadow(0,0,cases[m[3]][0]*1.531,.613)
       else if(type==='garden')shadow(0,0,2.126,1.298)
       else if(type==='securityPost')shadow(0,0,.527,.527)
       else if(type==='meter')shadow(0,0,.905,.851)
       else if(type==='curbSign')shadow(0,0,.283,.213)
       else{
         const d=type==='rack'?.39:type==='bin'?1.12:type==='signal'?.794:.709
         shadow(0,0,d,d)
       }
       if(type==='rack'||type==='bin'){
          world.elements[1]=dx;world.elements[9]=dz
       }
     }
     // Keep stair mouths and bench feet against sloped pavement. The vertical
     // axis remains vertical, so columns and railing posts still read plumb.
     if(k.height&&type==='bin'&&!detail&&!fine){
       // Slope the floor ring as in high detail, keeping the walls vertical.
       const rise=(a,b)=>max(-.2,min(.2,(heights(x+.33*a,z+.33*b)-heights(x-.33*a,z-.33*b))/.66))
       world.elements[1]=rise(cos(rot),-sin(rot))
       world.elements[9]=rise(sin(rot),cos(rot))
     }
     if(k.height&&(type==='subway'||type==='bench')){
        const clamp=v=>max(-.16,min(.16,v)),w=type==='subway'?2:1
        const slope=(a,b,r)=>clamp((heights(x+a*r,z+b*r)-heights(x-a*r,z-b*r))/(2*r))
        world.elements[1]=slope(cos(rot),-sin(rot),w)
        if(type==='subway')world.elements[9]=slope(sin(rot),cos(rot),.72)
     }
     switch(type){
       case 'regStop':{
          // The two octagons on Vanderbilt take no additional
          // materials. Keep the thin metal back visible on exit.
          item(geom.c8,0,1.387,0,.044,2.806,.044,0x676e68)
          item(geom.c8,0,.167,0,.078,.334,.078,0x61615e)
          for(let [height,r,col] of [[.052,.425,0xc2c2b9],[.057,.416,0xf5f2e7],[.062,.387,0xbd1d20]]){
             const frame=mat4.makeRotationZ(PI*.125).scale(scale.set(r,r,1)).setPosition(0,2.492,height)
             push(A,geom.p8,frame,col,cells.white)
          }
          push(A,geom.p8,mat4.makeRotationFromEuler(new T.Euler(0,PI,PI*.125)).scale(scale.set(.425,.425,1)).setPosition(0,2.492,.046),0x777c7c,cells.white)
          if(!detail)label('STOP',0,2.492,.067,.681,.205,'@stop')
          if(fine)for(const s of [-1,1]){
             box(0,2.492+s*.287,.071,.025,.024,.011,steel)
             box(0,2.492+s*.197,-.039,.329,.043,.03,slate)
          }
          break
       }
       case 'driveHead':
         if(m[0]===1)rigid('signal',.334,.334)
         drive(m,rot,seed,x,z);break
       case 'signal':rigid('signal',.334,.334);signal(m,rot,seed,x,z);break
       case 'walkGuide':wayfinding(m);break
       case 'garden':gardenBox();break
       case 'securityPost':securityPost();break
       case 'curbSign':signPost(m,seed);break
       case 'meter':payStation(m,seed);break
       case 'hydrant':hydrant(seed);break
       case 'lamp':
         if(!column)rigid('lamp',.336,.336)
         light=lamp(m,seed,x,z)
         if(post&&blades)streetPair(post[0],post[1],post[2],post[3],rot,post[4],post[5],0,true)
         break
       case 'bin':bin(m,seed);break
       case 'bench':
          if(seating&&detail===0&&group.parent)seat=seating.curb(group,world,m,seed)
          else bench(m)
          break
       case 'rack':rack(m,seed);break
       case 'lift':case 'subway':if(!entrances)stair(m,type==='lift',seed);break
       case 'shelter':case 'link':case 'stand':
         if(type==='link')rigid('kiosk',.344,.823)
         if(type==='stand')rigid('kiosk',3.205,1.416)
         kiosk(type,seed,m);break
     }
     if(!detail&&(type==='lamp'||type==='signal')){
       const baskets=window.CityBotanical?.hanging
       if(baskets?.corridor(x,z))baskets.place(x,z,rot,m,type==='lamp',seed,
         {T,geom,fine,item,cyl,rod,local,bracket,records,arm:m?.[9]?.arm||arms.get(m),measure:k.world?.measure})
     }
     if(kinetic&&(seat||A.count*3>first)){
       const b=column?rigid(type,.336,.336,223):type==='hydrant'?rigid(type,.341,.483,142):
         type==='curbSign'?rigid('post',.083,.059,channel.mass):type==='meter'?rigid('kiosk',.419,.35,station.mass):
         type==='bench'?rigid(type,2.286,.53,168):rigid(type,.647,.647,m===4?108:37)
       loose.set(b,{solid,first,last:A.count*3,shadow:!column&&G.count*3===shade+12?shade:-1,
         seat,light,begin,end:D.count*3,variant:type==='bin'?m||0:0})
     }
   }
   const tx=Math.floor(records[0][0]/160),tz=Math.floor(records[0][1]/160)
   const posts=detail===0&&window.EastCycles?.westPosts?.get(tx*4096+tz)
   let items
   if(posts?.length){
     items=[]
     for(const [x,z] of posts){
       const y=heights(x,z)-.145
       world.makeRotationY(x+z).setPosition(x,y,z)
       cyl(0,.009,0,.116,.034,0x363533,6)
       cyl(0,.038,0,.071,.028,0x4f504b,6)
       const first=A.count*3
       const tint=sin(x*.752+z)>.29?0xd0ccc0:0xd8d6ca
       item(geom.o6,0,.244,0,.044,.39,.044,tint)
       item(geom.o6,0,.478,0,.044,.078,.044,0xb3b6b6)
       item(geom.o6,0,.544,0,.044,.054,.044,0xe2e1db)
       item(geom.o6,0,.617,0,.044,.092,.044,0xaaaeb0)
       cyl(0,.701,0,.044,.076,tint,6)
       items.push({x,y:y+.05,z,first,last:A.count*3,bend:0,fx:0,fz:0})
     }
   }
   if(sliced&&performance.now()-started>=.35)yield
   const meshes=[flush(A,baseMat,group,'curbside',false),flush(L,lit,group,'LED',true),flush(G,glassMat,group,'glazing',true)]
   if(items){
     const {position:p,normal:n}=meshes[0].geometry.attributes,offset=items[0].first
     softPosts.set(group,{x:tx*160+80,z:tz*160+80,p,n,offset,items,recover:false,
       positions:p.array.slice(offset),normals:n.array.slice(offset)})
   }
   if(labels&&D.size){
      labels.needsUpdate=true
      const textMat=new T.MeshBasicMaterial({map:labels,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1})
      meshes.push(flush(D,textMat,group,'names',true))
      pages.pendingLabels=null
   }
   group.userData.furniture=meshes.filter(Boolean)
   if(solid.parts.length){
     solid.mesh=meshes[0];solid.shade=meshes[2];solid.lettering=meshes[3]
     if(damageLog.size)for(const b of solid.parts){
       if(b.part!=='lamp'&&b.part!=='bin'&&!device(b))continue
       const src=loose.get(b),hit=src&&damageLog.get(damageKey(b,src))
       if(hit)impact(b,hit[0],hit[1],hit[2],true)
     }
     rigidGroups.set(group,solid)
   }
 }
 function dispose(group){
   jets?.clear(group)
   if(!group)jets=null
   entrances?.dispose(group)
    if(!group){
      softPosts.clear();rigidGroups.clear();moving.clear();fallen.clear();damageLog.clear()
      downedCells.clear();downedReach=0;downedEpoch++
      spills.clear();trashShapes.clear();litterDirty=false
      if(litter){litter.mesh.removeFromParent();litter.mesh.geometry.dispose();litter=null}
      seating?.dispose()
      if(k.shared?.signalHeads?.material===lit)delete k.shared.signalHeads
      shared.dispose();litTex.dispose();lit.dispose();baseMat.dispose();glassMat.dispose();shade.dispose()
      for(let g of Object.values(geom))g.dispose()
      ring.dispose();rackLoop.dispose();tube.dispose();colorCache.clear();return
    }
    stock.delete(group)
    softPosts.delete(group)
    const solid=rigidGroups.get(group)
    if(solid){
      for(const q of moving)if(q.solid===solid)moving.delete(q)
      for(const b of solid.parts)if(b.mass){
        if(b.down){
          if(b.part==='bin')unspill(b)
          unindexDowned(b)
        }
        fallen.delete(b);loose.delete(b)
      }
      rigidGroups.delete(group)
    }
    seating?.release(group,'f')
    for(const mesh of group.userData.furniture||[]){
      mesh.removeFromParent()
      mesh.geometry.dispose()
      if(mesh.material!==baseMat&&mesh.material!==lit&&mesh.material!==glassMat){
        mesh.material.map.dispose()
        if(k.retire)k.retire(mesh.material);else mesh.material.dispose()
      }
    }
    delete group.userData.furniture
 }
 return {tile,stage,dispose,update,entrances,boxes,impact,locked,down,binType,edgeRows,atEdge,bannerSites:festivals,gushers,
   nearDowned,get hasDowned(){return downedCells.size>0},get downedEpoch(){return downedEpoch}}
}

