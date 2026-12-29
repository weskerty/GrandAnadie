// Pennsylvania Plaza, Farley Building, and Madison Square Garden.
// +x points east along W 32nd, +z south along Eighth. See research/penn.md.
;(()=>{
 const {sin,cos,abs,PI:pi}=Math,tau=pi*2,cache=new WeakMap()
 const bins=['1082908','1083026','1090090','1086079','1084820']
 const cx=-2.803,cz=-.378,fx=-123.45,fz=-.65,H=6.17,run=13.62
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const walls=[
    rect(48,-24.4,99.37,23.8),
    rect(99.4,-54.1,141.62,53.23),rect(128.9,57.32,161.64,65.27)]
 const portals=[-1,1],center=-51.116
 // Farley u north, v east. The Eighth Avenue corner passages join the
 // transverse circulation aisle through an open pair of bays.
 const close=(u,v,U,V)=>walls.push(rect(fx+v,fz-U,fx+V,fz-u))
 close(-56.96,-227.9,56.96,-95.4)
 close(-43.72,-22.08,43.72,-6.745)
 for(const s of portals){
    const block=(u,v,U,V)=>close(s*u,v,s*U,V)
    block(38.5,-95.42,56.95,-57.1)
    block(38.5,-45.12,47.45,-21.95)
    block(43.72,-22.14,47.45,.65)
    block(55.57,-57.3,56.95,-18)
    block(55.57,-18.1,59.11,.65)
    block(47.41,-.16,49.95,1.24);block(53.07,-.16,55.6,1.24)
    for(let d of portals)for(let i=0;i<6;i++){
      const u=51.51+d*3.541,z=-6.47-6.32*i
      block(u-.307,z-.259,u+.307,z+.259)
    }
    for(const d of portals)for(let x of [6,16,26])block(x-1.94,center+17*d-4.4,x+1.94,center+17*d+4.4)
    for(let i=0;i<6;i++)block(45.997+i*2.175,8.181,46.281+i*2.175,8.466)
 }
 for(let u of [-18.12,0,18.12]){
    close(u-.744,-80.76,u+.744,-79.18)
    close(u-.744,-23.08,u+.744,-22.01)
 }
 const axes=[-pi*.75,-pi*.25,pi*.25,pi*.75]
 const polar=(a,r,h)=>[r*sin(a),h,r*cos(a)]
 const grid=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
 // The two Chase doors, the inclined passages and the seated bowl
 // share a height-aware collision test when the event is registered.
 const bowl=window.GardenBowl
 if(!bowl)walls.push(rect(-75.61,cz-35.12,-49,cz+35.12),
    Array.from({length:72},(_,j)=>grid(cx,cz,j*tau/72,0,64.56)))
 for(const a of axes)walls.push(rect(-8.72,61.47,8.72,72.78).map(([u,v])=>grid(cx,cz,a,u,v)))
 for(const s of [-1,1]){
    walls.push(rect(fx,fz+43.27*s,fx+run-.1,fz+44.19*s))
    for(const z of [12.32,36.71])walls.push(rect(145.73,cz+s*z-.53,146.81,cz+s*z+.53))
 }
 // Transit inventory points locate the open ends of the railings.
 const subway=[[-77.3,-55.8,pi],[-113.8,-66.1,pi]]
 for(const [x,z,a] of subway){
    for(const s of [-1,1])walls.push(rect(s*1.523,-6.2,s*1.232,.083).map(([u,v])=>grid(x,z,a,u,v)))
    walls.push(rect(-1.39,-6.33,1.39,-6.08).map(([u,v])=>grid(x,z,a,u,v)))
 }
 for(let j=-9.5;j<=9.5;j++)walls.push(rect(fx-2.96,fz+j*4.32-1.13,fx-.21,fz+j*4.32+1.13))
 function walk(x,z){
    const u=abs(z-fz),v=x-fx
    if(u<38.52&&v>=-95.44&&v<=-22.04||u<55.6&&v>=-57.12&&v<=-45.1||u>47.41&&u<55.6&&v>=-45.2&&v<=2.43)
        return .135*Math.min(1,(2.43-v)/1.5)
    if(x<fx-6.85||x>fx+run||abs(z-fz)>43.51)return null
    return H*Math.min(1,(fx+run-x)/run)
 }
 const width=j=>j>=53?386:j>=32?643:j>=5&&j<=8||j===27?64:j===20?1520:j===23?172:804
 const inks=['#fbfcfa','#d0eeff','#aee8ff','#e5eeff','#fff3cc','#f5f3d9','#fee8b9']
 // At the middle distance all projected posters and signs are still
 // present, but use one quarter of the pixels until the indoor tier loads.
 const approachCache=new WeakMap()
 function make(k,phase,medium){
   const key=k.shared||k
   if(cache.has(key))return cache.get(key)
   if(medium&&approachCache.has(key))return approachCache.get(key)
   const canvas=medium?(w,h,draw,read)=>k.tex(w/2,h/2,c=>{c.scale(.5,.5);draw(c)},read):k.tex
   const {T}=k,R=k.rng(1082908),time=k.time||{value:2.23}
   const output={}
   let letters,ads,stoneMap,grille,slats,tar
   // Tiny translucent rectangles dominated Canvas2D paint on first
   // approach. Blend the exact fractional footprint in the CPU image
   // instead, retaining the alternating tints, overlap and seeded noise.
   function flecks(c,size,batches,count,tones,offset,range,h){
     const width=medium?size/2:size,im=c.getImageData(0,0,width,width),A=im.data
     for(let j=0;j<batches;j++)phase(function grain(){
       for(let i=0;i<count;i++){
         const x=R()*width,y=R()*width,x1=x+offset+R()*range,y1=y+h
         const tone=tones[i&1]
         for(let v=y|0;v<y1&&v<width;v++){
           const gain=(Math.min(v+1,y1)-Math.max(v,y))*tone[3]/255
           for(let u=x|0;u<x1&&u<width;u++){
             const alpha=(Math.min(u+1,x1)-Math.max(u,x))*gain,p=(u+v*width)*4
             A[p]+=(tone[0]-A[p])*alpha;A[p+1]+=(tone[1]-A[p+1])*alpha;A[p+2]+=(tone[2]-A[p+2])*alpha
           }
         }
       }
       if(j===batches-1)c.putImageData(im,0,0)
     })
   }
   const str=['MADISON SQUARE GARDEN','THE WORLD’S MOST FAMOUS ARENA','PENN STATION','8TH AVENUE','CHASE   ENTRANCE','C','B','D','A','TICKETS','BOX OFFICE','PENN   2','PENNSYLVANIA STATION','TRAIN HALL','MOYNIHAN TRAIN HALL','INTERCITY','EASTERN RAIL','UNITED STATES POST OFFICE','NEW YORK','JAMES A. FARLEY BUILDING','NEITHER SNOW NOR RAIN NOR HEAT NOR GLOOM OF NIGHT STAYS THESE COURIERS FROM THE SWIFT COMPLETION OF THEIR APPOINTED ROUNDS','SUBWAY','7TH AVENUE','RAIL','EASTERN RAIL   •   SUBWAY','33RD STREET','31ST STREET','2','34 St – Penn Station','CHASE','1   2   3','A   C   E','EXIT   ONLY','KEEP   CLEAR','STAGE   DOOR','PENNSYLVANIA   STATION','D A N I E L   P A T R I C K   M O Y N I H A N   T R A I N   H A L L','MOYNIHAN','TRAIN HALL','↑   8th Avenue & 33rd Street','↑   8th Avenue & 31st Street','8th Avenue','31st Street','33rd Street','Intercity Metropolitan Lounge','Intercity   Tickets & Baggage','↑   Ticketed Waiting Area','U.S. POST OFFICE','Intercity','Eastern Rail','New York','PENN STATION']
   str.push(null,'THE THEATER','BAG CHECK','MOBILE TICKETS','Intercity     |     East','33rd St     /     8th Ave','31st St     /     8th Ave')
   phase(function captions(){
     letters=canvas(1536,2048,c=>{
       c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
       for(let j=0;j<str.length;j+=7)phase(function signs(){
          for(let i=j;i<Math.min(j+7,str.length);i++){
             const s=str[i]
             if(!s)continue
             c.save();c.translate((i>=32?829:0)+width(i)*.5+6,(i%32)*64+32)
             c.font=(i>=13&&i<=20?'50px Georgia':i===0?'bold 55px Arial':'600 48px Arial')
             c.scale(width(i)*.97/c.measureText(s).width,1);c.fillText(s,0,1);c.restore()
          }
       })
       // The single-letter gates leave room beside their glyphs for
       // bronze wall plaques and the contrasting ticket notices.
       phase(function routeSigns(){
          c.save()
          c.translate(96,320)
          function label(x,y,t,font,w,col){
             c.fillStyle=col;c.font=font;c.fillText(t,x,y,w)
          }
          const blue='#123758',paper='#eef0eb'
          for(let i=0;i<2;i++){
             c.save();c.translate(230*i,0)
             c.fillStyle=i?'#153a76':blue;c.fillRect(0,0,230,256)
             c.fillStyle=paper;c.fillRect(3,4,224,161)
             if(!i){
                label(115,58,'INTERCITY','900 italic 42px Arial',193,blue)
                label(115,108,'RAIL','bold 28px Arial',160,blue)
             }else{
                c.fillStyle='#25525b';c.fillRect(68,20,90,88)
                label(113,66,'RAIL','bold 36px Arial',70,paper)
                label(115,136,'Eastern Rail','bold 22px Arial',205,blue)
             }
             label(115,191,i?'Tickets':'Train Hall','600 26px Arial',206,paper)
             label(115,228,i?'Long Island':'Passenger Services','18px Arial',205,paper)
             c.restore()
          }
          c.translate(460,0)
          for(let i=0;i<2;i++){
             c.save();c.translate(i*124,0)
             c.fillStyle='#f4f3ef';c.fillRect(0,0,124,256)
             c.fillStyle=i?'#9c2722':'#183b64';c.fillRect(2,3,120,55)
             label(62,31,i?'BAG POLICY':'ENTRY','900 22px Arial',107,paper)
             c.strokeStyle=blue;c.lineWidth=4
             c.strokeRect(i?31:42,93,i?62:41,i?48:66)
             c.beginPath()
             if(i)c.arc(62,91,19,pi,tau)
             else{c.moveTo(45,145);c.lineTo(79,145)}
             c.stroke()
             label(62,187,i?'Screening':'Mobile ticket','bold 17px Arial',108,blue)
             label(62,211,i?'at entry':'ready','16px Arial',102,blue)
             c.fillStyle=blue;c.fillRect(13,231,97,6)
             c.restore()
          }
          c.restore()
       })
       phase(function seventhWayfinding(){
          c.save();c.translate(190,1472)
          const pane=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
          const opal='#f5f7fc',ink='#111820'
          function type(x,y,w,font,txt,colour=opal){
             c.fillStyle=colour;c.font=font+' Arial';c.fillText(txt,x,y,w)
          }
          pane(0,0,621,64,ink)
          pane(8,9,127,4,'#f3e8bf')
          type(72,45,135,'italic 900 27px','NJ SERVICE')
          pane(157,7,2,49,'#859099')
          type(247,24,152,'italic 900 29px','INTERCITY')
          pane(178,42,138,4,'#f3e8bf')
          pane(334,7,2,49,'#859099')
          function disc(x,y,t,col){
             pane(x-23,y-23,46,46,'#25525b')
             type(x,y+1,42,t.length===1?'bold 34px':'bold 21px',t)
          }
          disc(377,32,'RAIL','#1775ca')
          type(510,32,195,'bold 24px','Eastern Rail')
          c.restore()
          c.save();c.translate(1236,1344)
          pane(0,0,282,382,ink)
          type(78,31,140,'bold 34px','Subway')
          for(let i=0;i<3;i++){
             c.save();c.translate(154+i*42,31);c.scale(.747,.747)
             disc(0,0,String(i+1),'#d32831');c.restore()
          }
          pane(0,61,282,2,opal)
          type(143,98,233,'600 36px','33rd Street')
          pane(0,130,282,61,'#164484')
          disc(32,160,'RAIL','#135598')
          type(172,161,216,'bold 23px','Eastern Rail')
          type(138,226,214,'600 39px','Elevator')
          pane(216,198,49,49,opal);pane(219,201,43,43,ink)
          for(let x=228;x<=255;x+=12){
             c.fillStyle=opal;c.beginPath();c.arc(x,210,4,0,tau);c.fill()
             pane(x-4,215,8,13,opal)
             for(let d of [-3,1])pane(x+d,227,2.5,12,opal)
          }
          c.translate(0,255)
          pane(3,0,276,124,'#f1efeb');pane(6,3,270,27,'#164d88')
          type(141,18,247,'bold 21px','Station Access')
          for(let x of [19,162]){
             pane(x,49,97,9,'#41484a')
             for(let y of [73,81,89,97])pane(x,y,84+Math.cos(y)*9,4,'#5f656a')
          }
          c.restore()
       })
       phase(function subwayBand(){
          c.save();c.translate(96,1728)
          c.fillStyle='#0d1114';c.fillRect(0,0,692,64)
          c.fillStyle='#fffcf5';c.font='bold 41px Arial'
          c.fillText('34 Street - Penn Station',249,34,464)
          for(let i=0;i<3;i++){
             const x=526+66*i
             c.fillStyle='#25525b';c.fillRect(x-26,6,52,52)
             c.fillStyle='#fff';c.fillText(['A','C','E'][i],x,34,45)
          }
          c.restore()
       })
       // Leave the right half of row 20 free for the full-width postal
       // inscription. A small continuous vestibule occupies the last five
       // rows of the second column. This also serves the 7th Avenue gates.
       phase(function stationWall(){
          c.save();c.translate(836,1728);c.beginPath();c.rect(0,0,640,320);c.clip()
          const strip=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
          const lights=c.createLinearGradient(0,0,0,320)
          lights.addColorStop(0,'#141f28');lights.addColorStop(.196,'#504c43')
          lights.addColorStop(.395,'#a69375');lights.addColorStop(.712,'#3b3631')
          lights.addColorStop(1,'#0f1a21')
          strip(0,0,640,320,lights)
          for(let j=0;j<8;j++){
             const u=j*80
             strip(u,36,78,3,'#7c7b71')
             strip(u+9,43,58,7,'#ffedd5')
             strip(u+9,51,57,2,'#ae8b67')
             strip(u+6,100,69,197,'#29323b')
             strip(u+11,109,58,175,j%3?'#464036':'#726452')
             strip(u+11,109,58,3,'#ffd89d')
             strip(u+24,124,37,1,'#e2c18b')
             strip(u+9,189,62,4,'#aa9f89')
             strip(u+8,218,65,45,'#394348')
             for(let h=0;h<5;h++)strip(u+8,221+h*9,64,2,'#36332e')
          }
          strip(0,67,640,33,'#091b2a');strip(0,65,640,2,'#efe0bf')
          c.fillStyle='#f8f6ea';c.font='600 18px Arial'
          c.fillText('Elevators     /     Tickets',158,84,218)
          c.fillText('8th Avenue     /     Exit',481,84,226)
          for(let u of [0,320,640]){
             strip(u-21,0,42,320,'#938369');strip(u-18,0,5,320,'#b5a185')
             strip(u+14,0,4,320,'#534735');strip(u-19,272,39,39,'#625745')
          }
          for(let u of [111,497]){
             strip(u,143,39,60,'#171416')
             strip(u+3,146,33,54,u<400?'#8d1819':'#18406d')
             for(let i=0;i<4;i++)strip(u+7,162+i*6,i===0?15:23,2,'#ffe6b9')
          }
          c.restore()
       })
     },true)
   })
   phase(function sports(){
     ads=canvas(1536,1024,c=>{
        for(let i=0;i<6;i++)phase(function poster(){
          c.save();c.translate(i%3*512,(i<3)?0:512);c.beginPath();c.rect(0,0,512,512);c.clip()
           const night=i>=3,rng=k.rng(513741+i)
          const field=['#0035a0','#04368b','#044b47','#c23d0b','#321060','#10153c'][i]
          const flash=['#fd6811','#c22735','#edac42','#1662e9','#bc60f3','#ef4e65'][i]
          const g=c.createLinearGradient(-54,64,422,537)
          g.addColorStop(0,field);g.addColorStop(.48,night?'#151128':'#07193c');g.addColorStop(1,'#010410')
          c.fillStyle=g;c.fillRect(0,0,512,512)
          // Art-directed event pages with a fixed NY type block, a
          // corner light wash and a screen-print grain. No external ads.
          c.save();c.rotate(-.222);c.translate(-77,156)
          c.fillStyle=flash;c.globalAlpha=.78;c.fillRect(0,3,661,112)
          c.fillStyle='#f7f1ed';c.fillRect(0,117,651,5)
          c.fillStyle='#052334';c.fillRect(0,125,652,3)
          c.fillStyle=field;c.fillRect(0,142,659,66)
          for(let r=0;r<8;r++){
             c.globalAlpha=.37-r*.041;c.fillStyle=flash
             c.fillRect(0,214+r*8,652,2.5)
          }
          c.restore()
          const halo=(x,y,r,col)=>{
             const p=c.createRadialGradient(x,y,0,x,y,r)
             p.addColorStop(0,col+'fe');p.addColorStop(.42,col+'70');p.addColorStop(1,col+'00')
             c.fillStyle=p;c.fillRect(x-r,y-r,2*r,2*r)
          }
          halo(412,116,239,flash);halo(69,334,218,field)
          for(let j=0;j<1700;j++){
             c.fillStyle=R()<.094?'#fffed96c':'#01163c42'
             c.fillRect(512*R(),512*R(),R()*3+1,R()*3+1)
          }
          c.save();c.translate(408,175);c.rotate(-.371)
          if(i===0||i===3){
             const ball=c.createRadialGradient(-54,-81,23,0,0,173)
             ball.addColorStop(0,'#ffdb99');ball.addColorStop(.17,'#ff9030')
             ball.addColorStop(.56,'#dc5715');ball.addColorStop(.81,'#842805');ball.addColorStop(.95,'#350f08');ball.addColorStop(1,'#e09155')
             c.beginPath();c.arc(0,0,172,0,tau);c.fillStyle=ball;c.fill();c.clip()
             for(let j=0;j<722;j++){
                c.fillStyle=j%2?'#38140678':'#ffd98c78'
                c.fillRect(rng()*337-169,rng()*338-169,1.372,1.801)
             }
             for(let d of [1,0]){
                c.lineWidth=d?12:8;c.strokeStyle=d?'#ffb36888':'#230f0b'
                c.beginPath()
                c.moveTo(-173,19);c.bezierCurveTo(-106,-34,56,-18,178,-26)
                c.moveTo(-71,-176);c.bezierCurveTo(-15,-86,-26,52,43,179)
                c.moveTo(-108,-151);c.bezierCurveTo(-48,-97,-78,102,-56,195)
                c.moveTo(29,-199);c.bezierCurveTo(167,-116,-61,78,156,137)
                c.stroke()
             }
          }else if(i===1||i===5){
             const blades=c.createLinearGradient(-124,-129,133,113)
             blades.addColorStop(0,'#eefbff');blades.addColorStop(.37,'#aec7d9')
             blades.addColorStop(.53,'#fffef9');blades.addColorStop(1,'#50596d')
             for(let j=0;j<2;j++){
                c.save();c.rotate(j?-.634:.205)
                for(let a of [0,1]){
                   c.lineWidth=a?16:26;c.strokeStyle=a?'#0a243b':blades
                   c.beginPath();c.moveTo(24,-208);c.lineTo(48,49);c.quadraticCurveTo(43,65,25,68);c.lineTo(-135,113);c.stroke()
                }
                c.restore()
             }
             c.beginPath();c.ellipse(-44,103,119,38,0,0,tau);c.fillStyle=blades;c.fill()
             c.fillStyle='#0b1017';c.fillRect(-163,73,238,30)
             c.beginPath();c.ellipse(-44,73,119,38,0,0,tau);c.fillStyle='#303640';c.fill()
             c.fillStyle='#fff';c.font='900 51px Arial';c.textAlign='center';c.fillText('NY',-44,91)
          }else{
             for(let j=0;j<6;j++){
                c.save();c.translate(11,-108);c.rotate((j-2)*.311)
                const ray=c.createLinearGradient(0,0,0,355)
                ray.addColorStop(0,'#fffbd9');ray.addColorStop(1,'#e0f5fe00')
                c.fillStyle=ray;c.beginPath();c.moveTo(-6,0);c.lineTo(-64,355);c.lineTo(41,355);c.lineTo(6,0);c.fill()
                c.restore()
             }
             c.fillStyle='#170c1c';c.fillRect(-48,-9,22,229)
             c.beginPath();c.ellipse(-39,-21,38,51,0,0,tau);c.fill()
             for(let j=0;j<8;j++){
                c.fillStyle='#c5bceb'
                c.fillRect(-67,-52+j*8,55,2)
             }
          }
          c.restore()
          const title=(txt,y,size,w,col,font='900 ' )=>{
             c.save();c.translate(25,y);c.transform(1,-.041,-.086,1,0,0)
             c.font=font+size+'px Arial';c.fillStyle=col;c.textAlign='left'
             c.scale(w/c.measureText(txt).width,1);c.fillText(txt,0,0);c.restore()
          }
          c.fillStyle='#f6f8ff';c.fillRect(26,25,69,37)
          c.font='italic 900 27px Arial';c.fillStyle='#111e3c';c.fillText('MSG',31,54,59)
          title('MADISON SQUARE',93,19,162,'#fcfdff')
          title('GARDEN',119,27,159,'#fcfdff')
          title(['NEW','NEW','LIVE AT','GAME','LIVE IN','ON THE'][i],224,102,i===2?267:217,inks[i])
          title(['YORK','YORK','THE','NIGHT','NEW YORK','ICE'][i],303,102,i<2?271:321,inks[i])
          title(['KNICKS','RANGERS','GARDEN','AT MSG','CITY','AT MSG'][i],405,125,461,'#fcf5eb')
          c.fillStyle=flash;c.fillRect(25,421,460,4)
          c.fillStyle='#eee';c.font='bold 17px Arial';c.fillText('PENNSYLVANIA PLAZA',25,466)
          c.fillStyle=flash;c.fillRect(333,441,152,34);c.fillStyle='#fff';c.fillText('TICKETS    +',352,464,116)
          c.restore()
        })
     },true)
   })
   const repeat=(m,x,y)=>{m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,y);return m}
   phase(function blocks(){
     stoneMap=repeat(canvas(512,512,c=>{
       c.fillStyle='#999189';c.fillRect(0,0,512,512)
       for(let i=0;i<4;i++)for(let j=0;j<5;j++){
          c.fillStyle=['#d7cdc4','#e8e0d5','#d6cbbd','#ded4c6','#d8cfbf'][Math.floor(R()*5)]
          c.fillRect(i*128+.5,j*102.4+.5,127,101.4)
       }
       flecks(c,512,medium?2:8,4000,[[255,253,248,65],[67,56,46,40]],0,3,1.44)
     },true),.12,.213)
   })
   phase(function metal(){
     // Keep the louvres and roof seams registered with the full-size
     // finish after drawing 24,000 fewer flecks from the same stream.
     if(medium)for(let j=0;j<24000*3;j++)R()
     grille=repeat(canvas(288,384,c=>{
       c.fillStyle='#2e2b27';c.fillRect(0,0,288,384)
       for(let j=0;j<=12;j++)for(let i=0;i<=9;i++){
          c.strokeStyle='#847363';c.lineWidth=4
          c.beginPath();c.arc(i*32,j*32,15.8,0,tau);c.stroke()
          c.fillStyle='#847363';c.fillRect(i*32-3,j*32-3,6,6)
       }
     },true),.826,.59)
     slats=repeat(canvas(384,512,c=>{
       c.fillStyle='#211d1b';c.fillRect(0,0,384,512)
       for(let i=0;i<24;i++){
         c.fillStyle=['#89583c','#9e6d4d','#ad7d5b','#a36d47','#916341'][R()*5|0];c.fillRect(i*16+2,0,12,512)
         c.fillStyle='#d6a378';c.fillRect(i*16+2,0,2,512)
         for(let j=0;j<64;j++){
            c.fillStyle='#32190f52';c.fillRect(i*16+4,j*8,4.2,3.7)
         }
       }
       for(let j=0;j<4;j++){c.fillStyle='#413329';c.fillRect(0,128*j,384,3)}
     },true),.34,.185)
   })
   phase(function panes(){
     const standard=p=>new T.MeshStandardMaterial({side:T.DoubleSide,...p})
     const stone=standard({map:stoneMap,bumpMap:stoneMap,bumpScale:.064,roughness:.75})
     const lattice=standard({map:grille,metalness:.21,roughness:.58,emissiveMap:grille,emissive:0xc5b79c,emissiveIntensity:.39})
     const drum=standard({map:slats,bumpMap:slats,bumpScale:.16,roughness:.57})
     const face=standard({vertexColors:true})
     const lit=new T.MeshBasicMaterial({side:T.DoubleSide,map:letters,vertexColors:true,alphaTest:.26,toneMapped:false})
     const lamp=standard({color:0xfffcdf,emissive:0xffe4a8,emissiveIntensity:1.5})
     const billboard=new T.MeshBasicMaterial({side:T.DoubleSide,map:ads,toneMapped:false})
     billboard.onBeforeCompile=s=>{
       s.uniforms.pennTime=time
       s.fragmentShader='uniform float pennTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
          float t=pennTime*.138;
          float f=smoothstep(.903,.998,fract(t));
          vec2 next=fract(vMapUv+vec2(0.,floor(t)*.5));
          diffuseColor*=mix(texture2D(map,next),texture2D(map,fract(next+vec2(0.,.5))),f);
          diffuseColor.rgb*=.97+.08*sin(51.*vMapUv.y-pennTime*2.);
       `)
     }
      const hour={get value(){return k.atmosphere?.hour??14.5}}
      // Stone darkens along the foot, under cornices and in vertical
      // runoff marks. Local coordinates keep the effect off the horizon.
      stone.customProgramCacheKey=()=>'Farley limestone 1'
      stone.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 worldAt=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
         float level=worldAt.y-13.80;
         float u=dot(worldAt.xz,vec2(.93533,1.06074));
         float wash=.35+.175*sin(u*7.78)+.14*cos(u*20.13+.18*level)+.221*cos(u*.778+level*.38);
         vec2 d=abs(fract(vMapUv*vec2(4.,5.))-.5);
         float edge=max(d.x,d.y);
         float joints=smoothstep(.463,.5,edge)*(1.-smoothstep(.043,.239,fwidth(edge)));
         float trim=exp(-1.64*abs(level-24.18))+exp(-1.91*abs(level-5.104));
         float soot=exp(-.78*max(.018,level))+.433*trim;
         diffuseColor.rgb*=vec3(1.036,1.002,.965)*(.987-.156*joints-.106*wash-soot*(.194+.252*wash));
      `)
      drum.customProgramCacheKey=()=>'Garden louvers 1'
      drum.onBeforeCompile=s=>{
         s.uniforms.paneHour=hour
         s.fragmentShader='uniform float paneHour;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 worldAt=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
            vec2 p=worldAt.xz+vec2(1106.312,2967.096);
            float seam=fract(atan(p.x,p.y)*7.63944+.511);
            float upper=smoothstep(44.,53.,worldAt.y);
            float dusk=smoothstep(3.87,6.1,abs(paneHour-12.33));
            float glow=exp(-14.*abs(seam-.497))+.29;
            float rim=1.-smoothstep(.17,2.44,abs(worldAt.y-55.971));
            vec3 led=mix(vec3(.008,.113,.63),vec3(.754,.038,.006),step(0.,sin(atan(p.x,p.y)*8.)));
            outgoingLight=outgoingLight*(1.-.147*rim)+led*(.073+.966*dusk)*glow*upper;
            #include <opaque_fragment>`)
      }
      // The back wall is projected into a shallow lobby in metres. A
      // walking observer gets parallax across a run of closed side doors,
      // independent of the reflection of the opposite side of the street.
      const entry=new T.MeshBasicMaterial({side:T.DoubleSide,map:letters,vertexColors:true})
      entry.userData.noShadow=true
      entry.customProgramCacheKey=()=>'Penn station mirror 2'
      entry.onBeforeCompile=s=>{
         window.CityLocalGlass?.(k,s,true)
         // Derive the reflection angle at camera-relative precision. A slight
         // loss in world-coordinate precision made fine louvres crawl in glass.
         const head='varying vec3 stationPos;varying vec3 stationEye;varying vec3 stationNormal;\n'
         s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            stationPos=(modelMatrix*vec4(position,1.)).xyz;
            stationEye=(modelViewMatrix*vec4(position,1.)).xyz*mat3(viewMatrix);
            stationNormal=mat3(modelMatrix)*normal;`)
         s.fragmentShader=head+s.fragmentShader.replace('#include <map_fragment>',`
            vec3 eye=normalize(stationEye),n=normalize(stationNormal);
            if(dot(eye,n)>0.)n=-n;
            vec3 r=reflect(eye,n);
            float cosine=clamp(abs(dot(eye,n)),.01,1.);
            vec2 slope=vec2(dot(r.xz,vec2(n.z,-n.x)),r.y)/max(.08,cosine);
            vec3 sky=mix(vec3(.063,.081,.098),vec3(.516,.635,.795),smoothstep(.031,.745,r.y));
            vec3 returned=sky;
            #ifdef CITY_LOCAL_GLASS
             returned=mirrorVista(stationPos,n,slope,sky,sky,.994);
            #endif
            vec2 ray=slope*vec2(.383,.745);
            vec2 uv=vMapUv+ray;
            vec2 image=vec2(fract(uv.x),clamp(uv.y,.017,.983));
            vec2 rate=vec2(636.,316.)/vec2(1536.,2048.);
            vec3 back=textureGrad(map,vec2(838.,2.)/vec2(1536.,2048.)+image*rate,dFdx(uv)*rate,dFdy(uv)*rate).rgb;
            vec2 soft=min(fwidth(uv)*3.1,vec2(.379));
            if(uv.y<0.||uv.y>1.){
               float d=((uv.y<0.?0.:1.)-vMapUv.y)/ray.y;
               vec2 plane=vec2(vMapUv.x+ray.x*d,d*.757);
               vec2 cell=abs(fract(plane*vec2(6.,4.))-.5);
               float joint=smoothstep(.438,.494,max(cell.x,cell.y));
               float line=(1.-smoothstep(.034-soft.y,.083+soft.y,cell.y))*(1.-smoothstep(.303-soft.x,.387+soft.x,cell.x));
               back=uv.y>1.?vec3(.089,.081,.063)+vec3(1.73,1.425,.956)*line:vec3(.106,.095,.082)*(1.-joint*.37);
            }
            float edge=min(vMapUv.y,1.-vMapUv.y);
            float ao=.71+.29*smoothstep(0.,.127,edge);
            float fresnel=pow(1.-cosine,3.21);
            diffuseColor.rgb=(back*vec3(.765,.835,.845)+vec3(.004,.007,.012))*(.701-fresnel*.53)*ao
               +returned*vec3(.872,.946,.986)*(.399+.351*fresnel);
         `)
      }
     const glass=standard({color:0x334154,metalness:.13,roughness:.235})
     glass.customProgramCacheKey=()=>'Penn curtain wall 2'
     glass.onBeforeCompile=s=>{
       window.CityLocalGlass?.(k,s,true)
       s.uniforms.paneHour=hour
       s.fragmentShader='uniform float paneHour;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 v=normalize(vViewPosition);
        vec3 r=inverseTransformDirection(reflect(-v,normal),viewMatrix);
        vec3 point=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
        float x=atan(r.x,r.z)*7.7+.012*(point.z+point.x);
        float y=r.y+point.y*.002;
        float skyLine=.29+fract(352.453*sin(floor(x)*37.44))*.49;
        float tower=step(.52,fract(x*.43));
        x+=.008*sin(point.y*5.1)+.004*cos(point.x*3.5+point.z*7.1);
        float windows=step(.22,fract(9.*x))*step(.16,fract(y*35.));
        float fr=pow(1.-abs(dot(v,normal)),2.);
        vec3 sky=mix(vec3(.37,.52,.74),vec3(.87,.9,.9),pow(1.-abs(r.y),2.));
        vec3 city=mix(mix(vec3(.068,.064,.062),vec3(.225,.187,.149),tower),vec3(.027,.045,.068),windows)*(.63+skyLine);
        vec3 low=mix(mix(vec3(.067,.064,.061),vec3(.017,.025,.052),smoothstep(-.32,.04,r.y)),city,smoothstep(-.04,.18,r.y));
        sky*=vec3(.59,.78,.89)*(.61+.23*smoothstep(.65,.9,y));
        vec3 field=mix(low,sky,smoothstep(skyLine-.01,skyLine+.01,y));
        #ifdef CITY_LOCAL_GLASS
         vec3 nw=normalize(inverseTransformDirection(normal,viewMatrix));
         if(abs(nw.y)<.3){
            float cosV=clamp(abs(dot(v,normal)),.114,1.);
            vec2 slope=vec2(dot(r.xz,vec2(nw.z,-nw.x)),r.y)/cosV;
            float u=dot(point.xz,vec2(nw.z,-nw.x));
            float height=point.y-13.80;
            vec2 sheet=vec2(u*.49,height*.288);
            vec2 relief=(fract(sheet)-.5)*vec2(.009,.016);
            slope+=relief+vec2(.0017,.0021)*cos(height*.85+u*.964);
            field=mirrorVista(point,nw,slope,field,sky,.961);
            float panels=.5+.5*sin(67.388*floor(sheet.x)+19.126*floor(sheet.y));
            float valence=1.-smoothstep(.004,.043+fwidth(sheet.y),abs(fract(sheet.y)-.164));
            float room=smoothstep(.552,.89,panels);
            float night=smoothstep(3.617,6.184,abs(paneHour-12.312));
            field*=vec3(.87,.955,.988)*(.84+.149*panels-.61*night);
            field+=vec3(.693,.537,.293)*room*valence*(.224+night);
         }
        #endif
        outgoingLight=outgoingLight*.36+field*(.603+.292*fr);
        #include <opaque_fragment>`)
     }
     const clear=standard({color:0x75adbd,roughness:.18,transparent:true,opacity:.326,depthWrite:false})
     const bronze=standard({color:0xa27748,roughness:.27,metalness:.37})
     for(const m of [lit,lamp,billboard,clear])m.userData.noShadow=true
     const ceiling=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false})
     ceiling.userData.noShadow=true
     ceiling.onBeforeCompile=s=>{
        s.uniforms.showTime=time
        s.uniforms.pennHour=hour
        s.vertexShader='varying vec2 pennUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pennUV=uv;')
        s.fragmentShader='varying vec2 pennUV; uniform float showTime; uniform float pennHour;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          // The two canopies share one unlit material. Negative u selects
          // the gateway's printed route diagram, positive u the illuminated
          // metal soffit along the cantilever of PENN 2.
          bool mapSheet=pennUV.x<0.;
          vec2 st=mapSheet?vec2(pennUV.x+2.,pennUV.y)*vec2(9.14,7.28):
                           pennUV*vec2(130.74,20.73);
          vec2 aa=max(vec2(.001),fwidth(st));
          vec2 seam=.5-abs(fract(st/vec2(1.661,1.044))-.5);
          float joint=max(1.-smoothstep(.002,.009+aa.x*.5,seam.x),
                          1.-smoothstep(.002,.008+aa.y*.6,seam.y));
          if(mapSheet){
             vec2 p=mat2(.918,-.397,.397,.918)*(st-vec2(4.34,3.76));
             vec2 cell=fract(p*vec2(2.96,6.39));
             vec2 edge=.5-abs(cell-.5);
             float grid=1.-smoothstep(.017,.09,min(edge.x,edge.y));
             float land=1.-smoothstep(.007,.073,abs(p.x+.19*sin(.74*p.y))-(1.29+.081*p.y));
             float route=1.-smoothstep(.022,.054,abs(p.x-.282*p.y+.35));
             float block=step(-.52,p.x)*step(p.x,.124)*step(.532,p.y)*step(p.y,2.422);
             vec3 island=mix(vec3(.051,.396,.384),vec3(.21,.625,.474),block);
             island=mix(island,vec3(.747,.843,.824),max(.35*grid,.82*route));
             outgoingLight=mix(vec3(.026,.223,.291),island,land);
          }else{
             float wave=sin(st.x*.186-st.y*.161+showTime*.24);
             float arc=.5+.5*cos(st.x*.25+.187*st.y+2.2*wave+showTime*.138);
             float lane=.5+.5*cos(st.y*.329-st.x*.145+2.5*wave-showTime*.265);
             float dusk=smoothstep(3.51,6.37,abs(pennHour-12.471));
             vec3 glow=mix(vec3(.017,.089,.36),vec3(.042,.529,.724),arc);
             glow=mix(glow,vec3(.726,.084,.31),(.39+dusk*.47)*lane*lane);
             glow+=vec3(.458,.461,.317)*smoothstep(.663,1.,arc)*smoothstep(.191,.71,lane);
             float holes=cos(129.3*st.x)*cos(122.9*st.y);
             float screen=1.-smoothstep(.009,.05,max(aa.x,aa.y));
             outgoingLight=glow*(.912+.158*dusk+.101*screen*holes);
          }
          outgoingLight*=1.-.38*joint;
          #include <opaque_fragment>`)
     }
     Object.assign(output,{ceiling,entry,stone,lattice,drum,face,lit,lamp,billboard,glass,clear,bronze})
   })
   // Pale, weathered membrane and flashing. Shared by the arena's curved
   // spokes and the flat service terraces on Farley.
   phase(function membrane(){
     tar=repeat(canvas(384,384,c=>{
        c.fillStyle='#d3cfc9';c.fillRect(0,0,384,384)
        for(let j=0;j<12;j++){
           c.fillStyle=['#c2c0bb','#c4c3be','#ccccca','#cbc7c2','#d1cec8'][R()*5|0]
           c.fillRect(0,j*32,384,31)
           c.fillStyle='#a39e99';c.fillRect(0,j*32,384,1.1)
           c.fillRect(R()*384,j*32,1.1,32)
        }
        for(let i=0;i<76;i++){
           c.fillStyle=i%3?'#726e6811':'#fafbf91a'
           c.beginPath();c.ellipse(R()*384,R()*384,7+R()*46,4+R()*14,R()*.3,0,tau);c.fill()
        }
        flecks(c,384,medium?1:4,2150,[[255,248,232,54],[55,52,50,32]],1,4,.76)
     },true),1,1)
   })
   phase(function marquees(){
      const band=canvas(512,128,c=>{
         const g=c.createLinearGradient(0,0,0,128)
         g.addColorStop(0,'#06437a');g.addColorStop(.11,'#1065a4')
         g.addColorStop(.527,'#005a9c');g.addColorStop(1,'#002753')
         c.fillStyle=g;c.fillRect(0,0,512,128)
         for(let i=-12;i<=18;i++){
            c.strokeStyle=i%3?'#6aadf31b':'#87cdff30';c.lineWidth=i%3?1:4
            c.beginPath();c.moveTo(i*36,132);c.lineTo(i*36+199,-6);c.stroke()
         }
         for(let x of [0,417]){
            c.fillStyle='#0016385f';c.fillRect(x,0,95,128)
            c.fillStyle='#b3dbff6b';c.fillRect(x?417:94,12,1,104)
         }
         c.strokeStyle='#dde5ed5e';c.lineWidth=1.2;c.strokeRect(3,3,506,122)
      },true)
      output.chase=new T.MeshBasicMaterial({map:band})
      output.chase.userData.noShadow=true
   })
   phase(function finalize(){
      output.roof=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:tar,roughness:.83})
      // Radial roof in plan. The inner dark sheet stops short of the
      // compression ring and its paler weathered service perimeter.
      output.roof.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          if(vMapUv.x>12.){
            vec2 xy=(vMapUv-vec2(20.,0.))*17.;
            float r=length(xy);
            float a=atan(xy.y,xy.x)*7.639437;
            float n=fract(sin(floor(a)*127.93)*197.73);
            float edge=1.-smoothstep(.006,.039+fwidth(a),abs(fract(a)-.5));
            float band=smoothstep(46.95,47.27,r);
            float grime=.72+.23*n+.063*cos(1.67*r+n);
            outgoingLight*=mix(vec3(.224,.211,.216)*(.849+.304*n),vec3(1.12,1.15,1.16)*grime,band)*(1.-.199*edge);
            outgoingLight*=1.-.31*smoothstep(59.4,61.2,r);
          }
          #include <opaque_fragment>`)
      }
      const store=medium?approachCache:cache
      store.set(key,output)
   })
   return output
 }
 // Separate map for the public concourse. Its simulated departures are fixed
 // so a minute-long visit never invalidates a texture or starts another timer.
 const indoorCache=new WeakMap()
 function hallMaterials(k){
    const key=k.shared||k,T=k.T
    if(indoorCache.has(key))return indoorCache.get(key)
    const phase=k.phases||(fn=>fn())
    const atlas=k.tex(1024,1536,c=>{
       const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
       function type(s,x,y,h,col,w,align='center',f='600 '){
          c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;c.font=f+h+'px Arial';c.fillText(s,x,y,w)
       }
       const ink='#101820',ivory='#fffce7',gold='#f7ba37',glow='#dcf5ff'
       fill(0,0,1024,1024,ink)
       phase(function dialArt(){
         // Pewter housing around the opal face. Simulated midday departure
         // sample is fixed at the same 10:10 start used at Grand Central.
         fill(0,0,384,384,'#383d45')
         for(let j=0;j<24;j++){
            fill(j*16,0,5,384,'#242931');fill(j*16+5,0,3,384,'#6c7479')
         }
         c.save();c.translate(192,192)
         function disk(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
         disk(184,'#c3beba');disk(179,'#1e2125')
         const glass=c.createRadialGradient(0,-26,0,0,0,178)
         glass.addColorStop(0,'#fffef9');glass.addColorStop(.89,'#fff3d6');glass.addColorStop(1,'#ecc48a')
         disk(172,glass)
         for(let i=0;i<60;i++){
            fill(-1.6,-166,3.2,7,ink)
            if(i%5===0){
               fill(-3.5,-167,7,12,ink)
               c.save();c.translate(0,-129);c.rotate(-i*tau/60)
               type(i/5||12,0,0,41,ink,42,'center','normal ');c.restore()
            }
            c.rotate(tau/60)
         }
         type('MOYNIHAN',0,-67,10,ink,72)
         type('TRAIN HALL',0,-54,10,ink,76)
         c.restore()
       })
       phase(function rows(){
         const cols=[406,523,615,845,994]
         fill(386,0,638,48,ink)
         type('MOYNIHAN   TRAIN   HALL',706,20,23,glow,520)
         type('PENNSYLVANIA STATION',706,40,12,ivory,266)
         const lines=['Washington, DC','Boston South','Newark Airport','Albany–Rensselaer','Philadelphia','Babylon','Ronkonkoma','Huntington','Port Washington','Long Beach']
         const branch=['#127552','#89216b','#ae2b32','#177449','#207fa0']
         for(let j=0;j<2;j++){
           const Y=49+j*155
           fill(386,Y,638,22,'#162e4f')
           type(j?'Eastern Rail':'INTERCITY',706,Y+11,17,ivory,450)
           fill(386,Y+22,638,18,'#e2e7e9')
           ;['Time','Train','Destination','Status','Track'].forEach((s,i)=>type(s,cols[i],Y+31,15,ink,91,i===4?'right':'left'))
           for(let i=0;i<5;i++){
             const z=Y+40+i*23,t=i+5*j
             fill(386,z,638,23,j?branch[i]:i%2?'#254e8c':'#121a29')
             ;['10:'+ [12,15,19,21,25,11,16,22,30,42][t],[2117,94,174,259,137,1260,2060,1760,460,878][t],lines[t],i<2?'Boarding':'On time',[7,9,'—','—','—',15,12][t]||'—'].forEach((v,h)=>type(v,cols[h],z+12,17,ivory,[103,94,216,103,62][h],h===4?'right':'left'))
           }
         }
         type('10:10 am',406,371,14,ivory,84,'left')
         type('New York Penn Station',712,371,15,ivory,330)
       })
       phase(function wallLegend(){
         const signs=['↑   Train Hall     Intercity   •   East','↑   Exit     8th Ave & 33rd St','↑   Exit     8th Ave & 31st St','←   31st Street      33rd Street   →','MOYNIHAN   FOOD   HALL','Metropolitan Lounge','Intercity    Tickets & Baggage','Ticketed Waiting Room','Eastern Rail','Customer Service','Gotham News','BLUE  BOTTLE  COFFEE','H&H   BAGELS','BIRCH   COFFEE','MAGNOLIA   BAKERY','Ticketing   •   Information']
         signs.forEach((s,i)=>{
            const x=i%2*512,y=384+(i>>1)*56
            fill(x,y,512,56,i>=10&&i<=14?['#91392b','#14628b','#215481','#302923','#517267'][i-10]:ink)
            type(s,x+256,y+29,36,i>3?ivory:glow,470)
       })
       for(let i=0;i<6;i++){
          const x=i*168
          fill(x+2,834,164,171,'#101724')
          c.save();c.beginPath();c.moveTo(x+3,835);c.lineTo(x+55,835);c.lineTo(x+3,857);c.closePath();c.fillStyle='#edb743';c.fill();c.restore()
          type(5+2*i,x+84,879,59,ivory,131,'center','normal ')
          fill(x+39,918,91,2,ivory)
          type(6+2*i,x+84,962,59,ivory,131,'center','normal ')
       }
       })
       // Clerestory glass reflects the cool interior and pale roof grid.
       // The lower pair of bays are lit food/ticket counters seen beyond it.
       const R=k.rng(1913)
       for(let bay=0;bay<4;bay++)phase(function counterArt(){
            let x=bay*256
            for(let j=0;j<3;j++){
               let y=1024+j*102,g=c.createLinearGradient(0,y,0,y+102)
               g.addColorStop(0,'#293441');g.addColorStop(.61,'#667785');g.addColorStop(1,'#364653')
               fill(x,y,256,102,g)
               if(j===2){
                 const amber=c.createLinearGradient(0,y,0,y+102)
                 ;['#34261f','#aa7d5f','#694a38','#211a15'].forEach((v,i)=>amber.addColorStop(i/3,v))
                 fill(x,y,256,102,amber)
                 for(let t=0;t<6;t++){
                   fill(x+12+t*43,y+12,26,1.4,'#ffe5b7')
                   fill(x+20+t*43,y+49,16,21,t%2?'#342220':'#b99060')
                   fill(x+16+t*43,y+70,26,9,'#4a2f1d')
                   fill(x+14+t*43,y+29,2.8,3,'#fff3c7')
                 }
               }else if((bay+j)%3!==0){
                  fill(x+21,y+12,212,2,'#fef3d7')
                  for(let h=0;h<4;h++){
                     fill(x+h*64+12,y+69,36,11,'#222933')
                     fill(x+h*64+19,y+60,12,9,'#2d3a45')
                  }
               }
               for(let i=0;i<8;i++)fill(x+i*32,y,2.38,102,'#1d2834')
               fill(x,y+91,256,11,'#1b252e')
               fill(x,y+84,256,2,'#b2bbc2')
               for(let i=-1;i<3;i++){
                  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,256,101);c.clip();c.rotate(-.22);fill(i*143,-20,100,239,'#ade3ff25');c.restore()
               }
            }
            const top=1330
            fill(x,top,256,150,bay%2?'#726152':'#44362b')
            for(let j=0;j<4;j++){
               fill(x,top+27*j+31,256,4,'#2b221e')
               fill(x,top+27*j+35,256,2,'#e2b57b')
               if(bay<2)for(let i=0;i<31;i++){
                 let h=R()*12+7
                 fill(x+1+i*8.23,top+27*j+31-h,6.4,h,['#f6a859','#a57e52','#fefcf0','#85542f','#526f59'][Math.floor(R()*5)])
               }
               else{
                  fill(x+64*j+11,top+46,42,24,'#112135')
                  for(let i=0;i<6;i++)fill(x+64*j+13,top+48+i*3,22+13*R(),1.3,'#b2d4e4')
               }
            }
            fill(x,top+111,256,39,'#7c5632')
            for(let n=0;n<63;n++)fill(x+n*4.08,top+111,1.55,39,'#543824')
            fill(x,top+106,256,6,'#d2c9a9')
            fill(x,top+111,256,2,'#fee9ae')
            for(let j=0;j<4;j++){
               fill(x+31+j*64,top,2,26,ink)
               fill(x+24+j*64,top+24,16,6,'#fff6d3')
            }
            fill(x,top,256,150,'#3e687927')
       })
       phase(function arrows(){
         fill(0,1480,1024,56,ink)
         type('↓    Intercity',128,1508,32,ivory,219);type('↓    East',384,1508,32,ivory,214)
         type('←  Train Hall',640,1508,32,ivory,230);type('Train Hall  →',896,1508,32,ivory,230)
       })
    },true)
    const hud=new T.MeshBasicMaterial({map:atlas,toneMapped:false})
    hud.onBeforeCompile=q=>{
      q.uniforms.pennSeconds=k.time||{value:0}
      q.fragmentShader='uniform float pennSeconds;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=vMapUv*vec2(1024.,1536.)-vec2(192.,1344.);
        if(dot(p,p)<27100.){
          vec2 a=(36600.+pennSeconds)*vec2(.00174532925,.0001454441);
          vec2 v=sin(a)*p.x+cos(a)*p.y;
          vec2 h=max(abs(cos(a)*p.x-sin(a)*p.y)-vec2(4.,6.),max(v-vec2(145.,99.),-18.-v));
          float edge=min(min(h.x,h.y),length(p)-11.);
          outgoingLight=mix(vec3(.009,.013,.018),outgoingLight,smoothstep(-2.,2.,edge));
        }
        #include <opaque_fragment>`)
    }
    const vault=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    vault.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          if(!gl_FrontFacing)outgoingLight*=vec3(.147,.224,.283);
          else {
             float mullion=1.-smoothstep(.001,.013,abs(fract(vaultUV.y*3.)-.5));
             outgoingLight*=vec3(.869,.903,.952)*(.927-.38*mullion);
          }
          #include <opaque_fragment>`)
       s.fragmentShader='varying vec2 vaultUV;\n'+s.fragmentShader
       s.vertexShader='varying vec2 vaultUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vaultUV=uv;')
    }
    // The horizontal marble has fixed contact shade and a low-contrast view
    // reflection of the actual skylight grid. UVs in Farley metres, no RTT.
    const tile=new T.MeshBasicMaterial({side:T.DoubleSide})
    tile.onBeforeCompile=s=>{
       s.vertexShader='varying vec2 meters; varying vec3 roomPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n meters=uv; roomPos=(modelMatrix*vec4(transformed,1.)).xyz;')
       s.fragmentShader='varying vec2 meters; varying vec3 roomPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 a=meters, q=a*vec2(.82,1.64);
          float h=fract(19.983*sin(dot(floor(q),vec2(5.94,59.87))));
          vec2 border=abs(fract(q)-.5);
          float joint=smoothstep(.485,.5,max(border.x,border.y));
          vec2 noise=fract(vec2(79.22,83.67)*a);
          float grain=fract(21.93*noise.y*noise.x)-.5;
          vec3 ray=normalize(roomPos-cameraPosition);
          vec2 reflectPos=a+vec2(-.062706*ray.x-.998032*ray.z,.998032*ray.x-.062706*ray.z)*(21./max(.08,-ray.y));
          float X=abs(a.x),Z=abs(a.y+51.116);
          vec2 window=abs(reflectPos+vec2(0.,51.116));
          vec2 ribs=abs(fract(reflectPos/vec2(1.294,5.768))-.5);
          float glint=(1.-smoothstep(30.,36.,X))*(1.-smoothstep(.365,.50,max(ribs.x,ribs.y))*.59)*(1.-smoothstep(28.,39.,window.x))*(1.-smoothstep(24.,32.,window.y));
          float edge=min(38.52-X,min(a.y+96.,-21.654-a.y));
          float way=min(min(4.07-abs(X-51.51),a.y+57.),-a.y+3.);
          float fade=smoothstep(.0,2.5,max(max(edge,way),min(55.-X,5.92-Z)));
          float shade=.14+.61*smoothstep(-3.,12.,edge)+.21*smoothstep(-19.,2.,a.y);
          float gate=min(abs(X-6.),min(abs(X-16.),abs(X-26.)));
          float occl=smoothstep(-.4,1.,max(gate-2.,abs(Z-17.)-4.4));
          float vein=sin(a.x*7.+a.y*4.31+1.2*h+sin(a.y*12.)*.4+grain);
          vec3 c=vec3(.671,.647,.598)*(.862+.16*h-.23*joint+grain*.136+vein*.021);
          c*=shade*(.58+.42*fade)*(.41+.59*occl);
          vec2 lower=a+vec2(-.062706*ray.x-.998032*ray.z,.998032*ray.x-.062706*ray.z)*(7./max(.08,-ray.y));
          float branch=1.-smoothstep(.14,1.39,abs(mod(lower.x+9.06,18.12)-9.06));
          float light=1.-smoothstep(.23,1.,abs(mod(lower.y+2.403,4.806)-2.403));
          outgoingLight=c*(.97-.098*branch)+vec3(.235,.284,.327)*glint;
          outgoingLight+=.118*vec3(.97,.85,.72)*branch*light*fade;
          #include <opaque_fragment>`)
    }
    // Perspective-correct recess within each blocked escalator footprint.
    // Intersect a descending stair plane, the two stringers and the far
    // return. The district floor below this is solid shared city ground.
    const well=new T.MeshBasicMaterial({side:T.DoubleSide})
    well.onBeforeCompile=s=>{
      const v='varying vec2 landing; varying vec3 head;\n'
      s.uniforms.pennSeconds=k.time||{value:0}
      s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        landing=uv;
        head=(modelMatrix*vec4(transformed,1.)).xyz;`)
      s.fragmentShader=v+'uniform float pennSeconds;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 ray=normalize(head-cameraPosition);
         float side=landing.x>5.?-1.:1.;
         float x=landing.x-(side<0.?10.:0.);
         vec2 a=vec2(mod(x,1.664)-.832,landing.y);
         vec2 r=vec2(-.062706*ray.x-.998032*ray.z,-.998032*ray.x+.062706*ray.z)*side;
         float tRamp=.476*a.y/max(.0001,-ray.y-.476*r.y);
         float tWall=(.832-sign(r.x)*a.x)/max(.0001,abs(r.x));
         float tEnd=(10.6-a.y)/max(.0001,r.y);
         float t=min(tRamp,min(tWall,tEnd));
         vec2 b=a+t*r;
         float v=b.y*2.21-.64*sign(x)*pennSeconds;
         float tread=smoothstep(.042,.109,fract(v));
         float groove=pow(abs(sin(b.x*168.)),.36);
         vec3 stepCol=vec3(.141,.15,.16)*(.071+.929*tread)*(.75+.25*groove);
         float strip=step(.686,abs(b.x))*(1.-step(.73,abs(b.x)));
         vec3 ramp=mix(stepCol,vec3(.867,.54,.095),max(strip,1.-smoothstep(.034,.082,fract(v))));
         float shadow=smoothstep(.14,.44,.832-abs(b.x));
         ramp*=.39+.61*shadow;
         vec3 steel=vec3(.262,.296,.317)*(.76+.19*sin(b.y*3.03+t*1.2));
         if(t>=tWall)ramp=steel;
         if(t>=tEnd){
             float h=-ray.y*t;
             ramp=mix(vec3(.043,.04,.037),vec3(.18,.15,.11),smoothstep(1.1,2.8,h));
             if(h>2.4&&h<2.65)ramp=vec3(1.28,1.08,.84);
         }
         if(t>tRamp-.001&&t<tRamp+.001)ramp+=.086*(1.-smoothstep(.071,.097,fract(v)));
         outgoingLight=ramp*exp(-.605*abs(t*ray.y));
         #include <opaque_fragment>`)
    }
    const rail=new T.MeshBasicMaterial({vertexColors:true})
    rail.onBeforeCompile=s=>{
       const v='varying vec3 brushed,facet;\n'
       s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          brushed=(modelMatrix*vec4(transformed,1.)).xyz;
          facet=mat3(modelMatrix)*normal;`)
       s.fragmentShader=v+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 d=reflect(normalize(brushed-cameraPosition),normalize(facet));
          float shine=pow(max(.0,1.-abs(d.y-.213)),13.)+.42*pow(max(0.,1.-abs(d.y-.59)),27.);
          float tint=mix(.15,.57,smoothstep(-.33,.78,d.y));
          float grain=.006*sin(brushed.y*493.)*(1.-smoothstep(.002,.009,fwidth(brushed.y)));
          outgoingLight=vec3(.93,.978,1.)*(tint+grain+.34*shine);
          #include <opaque_fragment>`)
    }
    for(const m of [hud,vault,tile,well,rail])m.userData.noShadow=true
    const obj={hud,vault,tile,well,rail}
    phase(function publish(){indoorCache.set(key,obj)})
    return obj
 }
 function build(k,b,lod=0){
   const {T,box,rod,group:G}=k,near=lod===0,far=lod>1,R=k.rng(1082908)
   const phase=(!far&&k.phases)||(fn=>fn())
   const kit=far?{}:make(k,phase,!near)
   phase(function district(){
   const {roof,ceiling,stone,lattice,drum,face,lit,lamp,billboard,glass,clear,bronze}=kit
   const sides=[-1,1],dark=0x191e24,iron=0x363638,steel=0x92989f,silver=0xc1c4c5,snow=0xedece8
   const cream=0xcfc6b8,shade=0x877f77,navy=0x0f3861,wall=far?cream:stone,visor=far?0x384458:glass
   const quad=new T.PlaneGeometry(),tone=new T.Color()
   let lobbyKit
   const passage=()=>lobbyKit||(lobbyKit=hallMaterials(k))
   quad.setIndex([0,1,2,0,2,3])
   quad.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function patch(P,m,U=1,V=1,color=0xffffff){
      const a=quad.attributes
      if(typeof m==='number'&&!far){color=m;m=face}
      tone.set(color)
      for(let i=0;i<4;i++){
        a.position.setXYZ(i,...P[i]);a.color.setXYZ(i,tone.r,tone.g,tone.b)
      }
      a.uv.array.set(Array.isArray(U)?U:[0,0,U,0,U,V,0,V])
      quad.computeVertexNormals();k.add(quad,m)
   }
   function panel(x,y,z,w,h,m,u,v,U,V,color){
      patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],m,u===undefined?w:[u,v,U,v,U,V,u,V],h,color)
   }
   function sign(j,x,y,z,w,h,color){
      const left=j>=32?835:6
      panel(x,y,z,w,h,lit,left/1536,(31.04-j%32)/32,(left+width(j))/1536,(31.96-j%32)/32,color)
   }
   function ad(j,x,y,z,w,h){
      const u=j%3/3,v=j<3?.5:0
      box(x,y,z,w+.43,h+.42,.32,dark)
      panel(x,y,z+.174,w,h,billboard,u+.002,v+.003,u+.331,v+.497)
      if(near){
         for(let i=0;i<4;i++)box(x+w*(i-1.5)*.263,y-h/2-.18,z,.126,.56,.289,iron)
      }
   }
   function beam(a,b,size,thick,m){
       const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
       box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,size,thick,Math.hypot(x,y,z),m,Math.atan2(x,z),-Math.atan2(y,Math.hypot(x,z)))
   }
   function rim(r,R,y,Y,m,n=near?96:48){
      let a=polar(0,r,y),b=polar(0,R,Y)
      for(let i=1;i<=n;i++){
         const c=polar(i*tau/n,R,Y),d=polar(i*tau/n,r,y)
         if(!far&&m===roof){
            const uv=[a,b,c,d].flatMap(p=>[20+p[0]/17,p[2]/17])
            patch([a,b,c,d],m,uv,1,[0xbdbab6,0xb8b6b4,0xb9b8b7,0xbbb8b7][i%4])
         }else patch([a,b,c,d],m)
         a=d;b=c
      }
   }
   function doors(x,z,w,n,j,litColor=0xfff2cd){
      const pitch=w/n,bays=Math.max(1,Math.round(w/6.762)),hall=j===48||j===49
      box(x,1.995,z-.121,w+.182,3.99,.211,dark)
      const legend=Math.min(w*.862,j===48?1.508:j===10?2.171:j===53?2.432:9.829)
      sign(j,x,3.481,z+.013,legend,j===48?.387:j===49?.269:j===55?.35:.427,litColor)
      if(!near)return
      const frame=hall?0x615340:0x879399,catchPlate=hall?bronze:silver
      for(let i=0;i<n;i++){
        const X=x+(i-(n-1)/2)*pitch,a=i%2?-1:1
        // Continuous image, separate hardware. Each glass cut samples
        // the same lobby with the pitch and view angle of this opening.
        panel(X,1.52,z+.018,pitch-.064,2.858,kit.entry,bays*i/n,.007,bays*(i+1)/n,.993)
        box(X,1.146,z+.059,pitch-.089,.098,.073,frame)
        box(X,.149,z+.062,pitch-.091,.277,.084,frame)
        box(X-pitch/2,1.51,z+.056,.079,3.018,.107,frame)
        panel(X-pitch/2+.023,1.522,z+.118,.018,2.919,catchPlate)
        panel(X,.304,z+.087,pitch-.095,.058,dark)
        // Satin pull, heel protector and narrow white visibility band.
        const hx=X+a*pitch*.362
        rod(hx,.678,z+.181,hx,1.762,z+.181,.031,catchPlate,6)
        for(let h of [.687,1.749])box(hx,h,z+.129,.048,.058,.136,catchPlate)
        panel(X,1.373,z+.042,pitch-.091,.043,0xe3e3d8)
        panel(X,1.44,z+.043,pitch-.091,.019,0x95a2a4)
        if(i!==Math.floor(n/2))continue
        box(X,2.081,z+.043,.503,.209,.032,hall?0x153150:0x1f3045)
        sign(hall?13:j===55||j===10?9:32,X,2.084,z+.071,.441,.095,0xf0edd6)
        box(X,2.884,z+.064,pitch*.552,.096,.123,frame)
      }
      box(x+w/2,1.51,z+.056,.078,3.018,.107,frame)
      box(x,3.015,z+.036,w,.094,.143,frame)
      box(x,3.883,z+.146,w+.043,.133,.382,iron)
      box(x,3.829,z+.195,w-.094,.028,.306,lamp)
      if(hall||j===55||j===10){
         box(x,3.107,z+.093,w-.087,.042,.071,hall?bronze:navy)
         for(let s of sides){
            const u=x+s*(w*.5-.071)
            box(u,3.501,z+.092,.064,.856,.189,frame)
            box(u,2.389,z+.143,.081,.161,.057,iron)
         }
      }
   }
   function art(x,y,z,w,h,u,v,W,U){
      panel(x,y,z,w,h,lit,(u+2)/1536,1-(v+U-2)/2048,(u+W-2)/1536,1-(v+2)/2048)
   }
   function footGrate(x,z,w,d,y,h){
      // Narrow rubber blades set into a satin-metal collector at each
      // open threshold. The plane follows the sill pitch at both ends.
      const strip=(a,b,c,wide,lift)=>{
         const Y=t=>y+(h-y)*t+lift
         patch([[x-wide,Y(a),z+a*d],[x+wide,Y(a),z+a*d],
                [x+wide,Y(b),z+b*d],[x-wide,Y(b),z+b*d]],c)
      }
      strip(.01,.99,steel,w*.5,.009)
      strip(.046,.963,dark,w*.5-.034,.012)
      for(let j=0;j<16;j++)strip(.06+j*.056,.078+j*.056,j%3?0x414142:0x565658,w*.5-.062,.017)
   }
   function entryCase(s){
      for(let d of sides){
         const x=d*5.637
         box(x,2.041,.063,1.063,3.962,.282,iron)
         box(x,1.953,.239,.859,1.934,.089,steel)
         art(x,1.952,.293,.764,1.799,d<0?556:680,320,124,256)
         box(x,3.319,.234,.797,.387,.183,navy)
         sign(s<0?5:6,x,3.318,.341,.328,.38)
         for(let t of sides)box(x+t*.51,2.122,.235,.038,3.799,.088,silver)
         box(x,.197,.231,1.075,.371,.147,steel)
      }
      for(let t of sides){
         const x=1.573*t
         box(x,2.486,.387,.19,.602,.083,0x193348)
         for(let j=0;j<3;j++)box(x,2.297+.043*j,.437,.114,.013,.022,silver)
         box(x,2.582,.445,.073,.093,.041,0x80a88e)
      }
      footGrate(0,.264,2.752,1.162,.127,.008)
   }
   function portalFrame(x){
      for(let d of sides){
         const q=x+5.718*d
         // Service plaques sit inside the existing return wall.
         box(q,2.347,1.307,1.181,1.338,.138,0x344349)
         art(q,2.348,1.385,1.062,1.196,d<0?96:326,320,230,256)
         for(let t of sides){
            box(q+t*.601,2.342,1.362,.046,1.377,.108,bronze)
            box(q,2.345+t*.674,1.341,1.237,.052,.134,bronze)
         }
         box(q,1.087,1.159,.485,.441,.189,0x53493e)
         box(q,1.129,1.266,.393,.152,.059,0x1e2f3c)
         box(q,1.125,1.306,.261,.057,.033,steel)
         box(q,.289,1.046,1.661,.549,.381,stone)
         box(q,.568,1.171,1.714,.096,.253,cream)
         box(x+d*1.721,2.401,1.427,.169,.574,.077,0x524d47)
         box(x+d*1.721,2.459,1.476,.089,.147,.046,0x374b42)
         box(x+d*1.663,3.735,1.405,.075,1.506,.199,bronze)
         for(let j=0;j<5;j++)box(x+d*4.973,.816+.706*j,1.177,.247,.687,.223,j%2?0xc3b59e:wall)
      }
      footGrate(x,.93,2.757,1.5,.135,.016)
      // The gate placard on the far edge of the cantilever faces
      // Eighth Avenue and the subway, outside the opened centre leaf.
      box(x,4.863,4.63,8.845,.479,.159,0x222a2f)
      sign(14,x,4.875,4.721,5.812,.388)
      for(let d of sides)box(x+3.641*d,4.874,4.718,1.246,.036,.035,bronze)
   }
   function marquee(x,z,w){
      for(let d of sides){
         box(x,5.123+d*1.166,z,w+.073,.078,.141,0x0a2442)
         box(x+d*(w*.5+.004),5.127,z,.092,2.419,.15,0x0c2942)
      }
      box(x,3.918,z-.562,w+.216,.124,1.278,iron)
      for(let i=-4;i<=4;i++)box(x+1.384*i,3.831,z-.521,.065,.078,1.149,steel)
      for(let i=-3;i<=3;i++)box(x+i*1.446,3.845,z-.147,.71,.041,.087,lamp)
   }
   function entryPoster(x,a,j){
      G(x,0,-2.547,a,()=>{
         // Illuminated gate listing on the stone return. The kiosk is
         // recessed within the thickness of the existing outer pilaster.
         box(0,2.346,.092,2.608,3.966,.174,iron)
         panel(0,2.44,.188,2.403,2.706,billboard,j/3+.002,.503,(j+1)/3-.002,.997)
         box(0,3.963,.198,2.433,.279,.091,0x0b203a)
         sign(55,0,3.961,.261,2.163,.179)
         box(0,.809,.212,2.431,.427,.097,0x122e52)
         sign(10,0,.831,.268,1.694,.234)
         for(let d of sides){
            box(1.284*d,2.317,.196,.074,4.009,.119,steel)
            box(1.128*d,3.953,.254,.046,.043,.047,bronze)
         }
         box(0,4.291,.257,2.68,.138,.435,dark)
         box(0,4.21,.362,2.476,.042,.091,lamp)
         box(0,.297,.134,2.657,.133,.223,0x55483f)
      })
   }
   function hvac(x,y,z,w,d){
     box(x,y+.741,z,w,1.482,d,steel)
     for(let i=0;i<4;i++)box(x,y+.247+i*.27,z+d/2,w*.92,.165,.041,iron)
     for(let i of sides){
        const r=Math.min(w*.182,d*.377)
        rod(x+w*.237*i,y+1.467,z,x+w*.237*i,y+1.662,z,r,iron,12)
        rod(x+w*.237*i,y+1.668,z,x+w*.237*i,y+1.73,z,r*.25,steel,6)
     }
   }
   function arena(){
      const height=45.72,n=near?96:48
      // The outer louvres stand proud of the 404-foot roof.
      if(!near||!bowl)rod(0,0,0,0,37.97,0,63.74,far?0x88563e:iron,n)
      if(!far)for(let l=0;l<48;l+=8)phase(function paneling(){for(let j=l;j<l+8;j++)G(0,0,0,j*tau/48,()=>{
         const r=64.355
         if(near&&bowl&&(j===31||j===32||j===40||j===41)){
            // Clear only the lower panels inside the two bridge halls.
            box(0,26.846,r,8.476,30.82,.223,drum)
            box(-4.208,27.766,r+.167,1.002,32.66,.362,iron)
            panel(-4.206,25.381,r+.352,.81,28.167,glass)
            box(-4.2,43.405,r+.17,.782,1.44,.774,silver)
            for(let i=-2;i<=2;i++)box(i*1.313,26.822,r+.132,.049,30.647,.084,0x694b32)
            for(let i of sides)beam([i*3.499,42.14,r],[i*.076,44.451,r],.082,.084,iron)
            return
         }
         box(0,21.128,r,8.476,42.256,.223,drum)
         box(-4.208,22.048,r+.167,1.002,44.096,.362,iron)
         panel(-4.206,20.06,r+.352,.81,38.809,glass)
         box(-4.2,43.405,r+.17,.782,1.44,.774,silver)
         if(near){
            box(0,1.08,r+.131,7.595,2.15,.239,0x554f49)
            for(const s of sides)box(-4.205+s*.456,21.149,r+.423,.068,42.299,.114,steel)
            for(let k=0;k<7;k++)box(-4.21,k*5.176+3.15,r+.373,.902,.087,.105,steel)
            for(let i=-2;i<=2;i++)box(i*1.313,21.103,r+.132,.049,42.085,.084,0x694b32)
            if(j%3===1)for(let i=0;i<2;i++)box(-1.26+i*2.52,16.469,64.562,.943,16.117,.093,0x514438)
            for(let i of sides)beam([i*3.499,42.14,r],[i*.076,44.451,r],.082,.084,iron)
            box(0,.613,r+.14,7.395,1.226,.273,0x5a514a)
         }
      })})
      phase(function parapet(){
        rim(63.74,63.74,37.947,44.476,far?0x88563e:0x433934,n)
        rim(64.92,64.92,44.46,height,snow,n)
      })
      phase(function rimCap(){
        rim(64.92,61.55,height,height,0xe3dfd9,n)
        rim(61.55,61.55,height,44.983,cream,n)
      })
      // Cable roof sags toward the center tension ring.
      const radius=61.57,sag=r=>38.69+6.27*(r/61.57)**2
      const segments=near?6:far?1:2
      for(let i=0;i<segments;i++)phase(function roofStrip(){
         const r=8+(radius-8)*i/segments,R=8+(radius-8)*(i+1)/segments
         rim(r,R,sag(r),sag(R),far?0x958e87:roof,n)
      })
      phase(function compressionRing(){
        rod(0,38.48,0,0,39.34,0,8.08,steel,far?12:36)
        if(far)return
        rod(0,39.34,0,0,39.411,0,6.73,iron,32)
        if(near){
           box(0,39.591,0,5.25,.531,11.31,steel)
           box(0,39.956,0,5.32,.269,11.42,snow)
           for(let j=-2;j<=2;j++)box(.041,40.123,j*2.13,5.11,.105,.083,iron)
           for(let j=-2;j<=2;j++)for(let t of sides)box(t*3.332,39.897,j*1.88,.814,.541,.451,silver)
        }
      })
      if(far)return
      for(let l=0;l<48;l+=8)phase(function cables(){for(let i=l;i<l+8;i++){
        const a=(i+.5)*tau/48
        for(let j=0;j<segments;j++){
          const r=8+(radius-8)*j/segments,R=8+(radius-8)*(j+1)/segments
          if(R>46)beam(polar(a,Math.max(r,46),sag(Math.max(r,46))+.066),polar(a,R,sag(R)+.066),.161,.123,0x827c76)
        }
        G(0,0,0,a,()=>{
          box(0,45.763,63.25,.796,.23,2.29,steel)
          if(!near)return
          box(0,45.268,60.3,.49,.68,2.64,shade)
          if(i%2===1&&i%8!==1||i%6===2){
            const r=i%6===2?26.8:29.04,y=sag(r)
            box(0,y+.23,r,1.81,.597,2.29,steel)
            rod(0,y+.418,r,0,y+.927,r,.745,silver,10)
            rod(0,y+.907,r,0,y+.958,r,.636,iron,10)
            for(let k=-1;k<=1;k++)box(.344*k,y+1.008,r,.056,.072,1.036,silver)
          }
          if(i%8===2){
            box(0,sag(22)+.138,22,3.08,.4,2.866,dark)
            box(0,sag(22)+.376,22,2.892,.056,2.634,0x202127)
          }
          if(i%4===3){
             hvac(0,sag(56)+.11,56,3.327,3.124)
             box(0,sag(53)+.29,53,1.091,.384,3.44,silver,.0,-.16)
          }
        })
      }})
   }
   function corner(a,i){
      const west=a<0
      G(cx,0,cz,a,()=>{
         const z=72.73
         box(0,21.337,z-5.723,17.385,42.674,11.446,visor)
         if(far)return
         box(0,42.801,z-5.671,17.73,.263,11.867,steel)
         ad(i,0,14.274,z+.255,13.54,11.819)
         box(0,4.623,z+1.176,18.117,.664,3.801,navy)
         sign(west?35:0,0,4.651,z+3.087,14.831,.56)
         if(!near)return
         if(west)westGate(z)
         for(let j=-5;j<=5;j++)box(j*1.714,21.469,z+.056,.083,42.479,.146,steel)
         for(let j=1;j<11;j++)box(0,j*3.794,z+.045,17.275,.094,.141,iron)
         for(const s of sides){
           for(let j=1;j<6;j++)box(s*8.729,21.303,z-1.905*j,.104,42.48,.075,steel)
           for(let j=1;j<11;j++)box(s*8.735,j*3.794,z-5.625,.133,.114,11.28,iron)
           for(let j=0;j<3;j++){
               const d=s*(j*2.3+2.367)
               rod(d,.147,z+4.125,d,.829,z+4.125,.109,steel,8)
               rod(d,.816,z+4.125,d,.907,z+4.125,.113,silver,8)
           }
           doors(s*3.44,z+.29,6.76,5,west?12:0)
           for(let j=0;j<3;j++)box(s*(j*2.473+1.41),4.253,z+1.548,.201,.062,.207,lamp)
         }
         for(let j=-7;j<=7;j++)box(j*1.168,4.279,z+1.17,.083,.157,3.53,steel)
         for(let s of sides){
            box(s*7.799,2.175,z+.173,1.527,4.277,.247,iron)
            panel(s*7.799,2.377,z+.313,1.284,2.322,billboard,i%3/3+.002,.007,i%3/3+.331,.496)
            box(s*7.799,.732,z+.323,1.316,.057,.134,lamp)
         }
         hvac(0,42.953,67.166,8.1,4.09)
      })
   }
   function postHead(){
      // The headhouse is a separate, rectilinear skin in front of the
      // round drum. Keep both screens and the Chase doors unobstructed.
      const trim=0x52565a
      box(0,20.54,.419,70.489,.683,.664,steel)
      box(0,20.971,.499,70.543,.186,.793,silver)
      box(0,19.945,.412,70.382,.407,.274,iron)
      for(let x=-5.5;x<=5.5;x++){
         const q=x*5.55
         panel(q,20.014,.561,5.327,.293,lattice)
         panel(q,7.381,.274,5.113,1.061,drum)
         if(abs(x)<2.6||abs(x)>4.5){
            for(let y of [8.167,10.977,13.743,16.534,19.248]){
               panel(q,y,.047,5.338,.047,0x7f766c)
            }
            for(let i of sides){
               box(q+i*2.378,13.652,.244,.121,11.479,.412,trim)
               panel(q+i*2.438,13.641,.467,.05,11.353,silver)
            }
         }
      }
      for(let s of sides){
         const u=s*20.398
         for(let y of [10.371,19.006]){
            box(u,y,.768,12.444,.077,.491,steel)
            for(let i=-2;i<=2;i++){
               const q=u+i*2.335
               box(q,y,.957,.815,.224,.276,iron)
               box(q,y-.107,1.122,.64,.052,.066,bronze)
            }
         }
         // Narrow glass and metal return bays between the service wall
         // and the two diagonal entrance towers.
         box(34.067*s,13.319,.145,1.176,12.932,.252,0x262e35)
         for(let j=0;j<4;j++)panel(34.061*s,8.609+j*3.11,.287,1.083,2.996,glass)
         box(34.769*s,13.373,.362,.186,13.741,.286,steel)
         for(let j=0;j<2;j++){
            const q=s*(12.621+j*18.766)
            box(q,5.089,.647,.535,2.763,.421,trim)
            panel(q,5.374,.871,.438,1.547,drum)
         }
         for(let j=0;j<4;j++){
            if(j===2)continue
            const u=s*(j+.5)*7.38
            box(u,2.997,1.076,6.177,.071,.379,trim)
            for(let t of sides){
               const q=u+t*2.92
               box(q,1.507,.934,.109,2.938,.145,steel)
               box(q,1.878,1.029,.207,.39,.091,dark)
               box(q,1.92,1.087,.117,.166,.046,0x874539)
            }
         }
      }
      // Projecting folded-metal frame and slim event lamps at the curb.
      for(let y of [4.113,6.392]){
         box(0,y,1.197,24.351,.09,.193,bronze)
         box(0,y-.036,1.309,24.406,.047,.042,steel)
      }
      for(let j=-4;j<=4;j++){
         const x=j*7.38
         box(x,3.696,1.13,3.384,.193,.521,iron)
         box(x,3.593,1.352,3.081,.052,.073,lamp)
         box(x,1.841,.952,.073,3.266,.129,bronze)
      }
   }
   function gateCrown(s){
      const x=s*4.997
      box(x,25.702,.208,17.615,.146,.376,dark)
      box(x,28.117,.222,17.62,.144,.392,silver)
      sign(29,x,26.918,.236,6.476,1.434)
      for(let j of sides){
         box(x+j*6.117,26.943,.255,3.368,.057,.074,silver)
         box(x+j*3.926,26.946,.258,.084,1.229,.053,steel)
         const q=x+j*8.588
         box(q,16.817,.186,.147,17.477,.158,steel)
      }
      // Straight behind-glass landings and staggered dark transoms.
      for(let i=0;i<4;i++){
         const y=9.412+i*4.419
         panel(x,y,.016,16.972,.579,0x34454e)
         box(x,y-.354,.115,17.12,.091,.19,iron)
         for(let j=0;j<3;j++)box(x+(j-1)*4.511,y+.395,.094,2.079,.031,.146,0xc7cabe)
      }
   }
   function westGate(z){
      box(0,6.463,z+.298,14.279,1.539,.382,iron)
      art(0,6.478,z+.503,14.099,1.312,96,1728,692,64)
      for(let d of sides){
         box(0,6.466+d*.781,z+.394,14.599,.093,.314,steel)
         box(d*7.169,6.459,z+.382,.107,1.636,.192,dark)
         box(d*5.471,5.281,z+.293,.084,.753,.096,iron)
         for(let j=0;j<3;j++){
            const q=d*(j*2.3+2.367)
            rod(q,.013,z+4.125,q,.153,z+4.125,.126,iron,8)
            rod(q,.59,z+4.125,q,.663,z+4.125,.116,0xefe1a7,8)
         }
      }
   }
   function eighth(){
     // West headhouse and the two recessed Chase entrances.
     G(-75.66,0,cz,-pi/2,()=>{
       if(!near||!bowl)box(0,10.43,-10.53,70.19,20.86,21.056,wall)
       else{
          box(0,10.43,-5.523,70.19,20.86,11.042,wall)
          box(0,10.43,-16.065,51.488,20.86,10.014,wall)
          box(0,17.785,-16.071,70.19,6.167,10.026,wall)
          for(const s of sides){
             // Glazed returns, within the box office footprint.
             G(s*35.09,0,-11.097,0,()=>box(-s*3.162,13.876,.014,6.31,1.606,1.086,iron))
          }
       }
       for(const s of sides){
          G(s*33.829,0,-5.052,s*.478,()=>phase(function chase(){
            if(!near||!bowl)box(s*4.946,14.244,-3.464,17.244,28.488,6.857,visor)
            else{
               box(s*4.946,17.526,-3.464,17.244,21.924,6.857,visor)
               box(s*.676,3.282,-3.464,8.704,6.564,6.857,visor)
               box(s*11.544,3.282,-3.464,4.048,6.564,6.857,visor)
               box(s*7.236,4.927,-.247,4.616,3.315,.371,visor)
            }
            if(far)return
            box(s*4.997,26.925,.074,17.432,2.466,.281,0x246783)
            box(s*7.368,5.123,.47,12.616,2.329,1.363,navy)
            if(near)panel(s*7.368,5.126,1.154,12.614,2.311,kit.chase,0,0,1,1)
            sign(4,s*7.482,5.672,1.179,4.48,.431)
            sign(0,s*7.482,5.067,1.179,7.915,.736)
            sign(1,s*7.482,4.49,1.178,4.77,.272)
            for(const d of sides)sign(s<0?5:6,s*7.368+d*5.16,5.128,1.171,1.256,1.956)
            if(!near||!bowl)doors(s*7.236,.264,10.371,7,0)
            else G(s*7.236,0,0,0,()=>{
               for(const t of sides){
                  doors(t*3.365,.264,3.643,3,t<0?55:10)
                  box(t*1.469,1.606,.271,.102,3.211,.181,steel)
                  box(t*1.389,1.619,-.306,.067,2.936,1.271,glass)
                  box(t*1.389,1.268,-.288,.123,.108,1.293,steel)
                  box(t*1.389,1.614,-.974,.093,3.021,.067,bronze)
               }
               box(0,3.576,.178,3.047,.859,.246,navy)
               sign(s<0?5:6,-1.195,3.612,.328,.442,.483)
               sign(0,.166,3.627,.319,2.143,.239,0xfff3c9)
               box(0,3.111,.155,3.065,.076,.231,lamp)
               entryCase(s)
            })
            if(near){marquee(s*7.368,1.112,12.614);gateCrown(s)}
            if(near)for(let j=0;j<=8;j++){
              const open=bowl&&abs(j*2.027-3.411-7.236)<1.523
              box(s*(j*2.027-3.411),open?15.937:14.349,.053,.057,open?24.993:28.169,.15,steel)
              for(let i=0;i<5;i++)box(s*(j*2.027-3.411),8.12+3.522*i,.031,2.022,.096,.113,iron)
            }
          }))
       }
       if(far)return
       phase(function headhouse(){
         box(0,22.271,-8.256,68.1,2.75,12.43,glass)
         box(0,21.024,-10.523,70.74,.483,21.573,steel)
         box(0,4.99,.223,70.23,2.97,.52,0xa6a9a8)
         box(0,2.003,.296,69.91,3.966,.88,0x675448)
         for(const s of sides)ad(s<0?3:4,s*20.398,14.673,.485,11.832,7.941)
         if(!near)return
         for(let s of sides)entryPoster(s*35.128,s*pi/2,s<0?1:0)
         // Bronze service frontage with shutter reveals, pairs of recessed
         // egress doors and the casing surrounding each large screen.
         for(let i=-6;i<=6;i++)box(i*5.55,13.587,.164,.195,14.629,.373,0x7b736c)
         for(let s of sides){
            const u=20.398*s
            for(let y of [10.57,18.784]){
               box(u,y,.676,12.247,.188,.377,iron)
               for(let j=-3;j<=3;j++)box(u+j*1.68,y-.136,.854,.433,.192,.153,steel)
            }
            for(let d of sides)box(u+d*6.068,14.673,.532,.176,8.311,.445,dark)
            for(let j=0;j<5;j++){
               const X=s*(j<4?(j+.5)*7.38:32.211)
               if(j===2||j===4){
                  box(X,1.534,.813,j===4?5.101:6.321,3.077,.127,iron)
                  panel(X,1.578,.893,j===4?4.922:6.085,2.843,drum)
                  box(X,.188,.915,j===4?4.928:6.132,.241,.093,steel)
                  for(let i=-1;i<=1;i++)box(X+i*(j===4?2.39:2.81),1.589,.905,.086,2.845,.054,shade)
                  continue
               }
               const accent=j===0?0x5f4936:0x534639
               box(X,1.481,.792,5.9,2.955,.099,dark)
               for(let i=-1.5;i<=1.5;i++){
                 const x=X+i*1.445
                 box(x,1.46,.842,1.412,2.778,.077,accent)
                 panel(x,2.294,.886,1.102,.596,lattice)
                 box(x,1.879,.895,1.125,.075,.037,bronze)
                 box(x,.187,.902,1.391,.245,.039,0x837566)
                 for(let h of [.355,1.048,2.741])box(x+Math.sign(i)*.687,h,.894,.047,.111,.069,steel)
                 box(x,1.331,.899,.531,.214,.037,0x7a3426)
                 sign(32,x,1.348,.926,.422,.105)
               }
               box(X,3.158,.896,2.398,.377,.192,dark)
               sign(33,X,3.158,1.003,1.802,.205,0xf9dcab)
            }
         }
         for(let i=-12;i<=12;i++)box(i*2.721,5.091,.553,.099,2.661,.189,iron)
         for(let h of [3.829,6.672,11.227,19.62])box(0,h,.437,70.378,.176,.553,iron)
         for(let i=-18;i<=18;i++)box(1.811*i,22.609,-1.932,.064,2.577,.427,steel)
         box(0,5.249,.793,24.237,2.445,.759,0x163653)
         sign(0,0,5.494,1.181,18.436,.835)
         sign(1,0,4.69,1.182,14.692,.45)
         for(let i=-4;i<=4;i++){
           box(7.38*i,1.701,.763,.249,3.39,.171,iron)
           for(let j=0;j<6;j++)box(7.38*i,.401+j*.571,.752,7.099,.019,.031,0x41372c)
         }
         for(let i=-6;i<=6;i++)box(4.953*i,3.711,1.229,2.653,.079,.172,lamp)
         for(let side of sides){
            box(26.221*side,5.061,.687,5.45,1.092,.367,bronze)
            sign(3,26.221*side,5.076,.879,4.914,.636)
         }
       })
       if(near)phase(postHead)
     })
   }
   // Brushed returns curl around the wheeled head before dropping to the
   // skirt. Permanent travel surfaces stay at the game's walking grade.
   function handBelt(x,z,length,label){
      const {rail}=passage()
      const y=.826,l=.323,r=.279
      box(x,.106,z-length*.5,.218,.211,length+.053,rail)
      box(x,.572,z-length*.5,.049,.776,length-.013,clear)
      box(x,.984,z-length*.5,.113,.071,length+.014,rail)
      box(x,1.042,z-length*.5,.109,.083,length+.009,dark)
      box(x,.282,z-length*.5,.117,.055,length+.047,steel)
      for(let i=1;i<4;i++)box(x,.563,z-length*i*.253,.058,.834,.061,rail)
      box(x,.603,z-.086,.131,.705,.166,rail)
      box(x,.288,z+.145,.171,.458,.358,rail)
      const pt=i=>[x,.751+r*cos(i*pi/10),z+l*sin(i*pi/10)]
      for(let i=0;i<10;i++)beam(pt(i),pt(i+1),.114,.073,dark)

      // Side cheeks and rubber safety inserts on the circular newel.
      for(let s of sides)for(let i=0;i<5;i++){
         const p=(n,t)=>[x+s*.049,.751+t*r*cos(n*pi/5),z+t*l*sin(n*pi/5)]
         let arc=[p(i,.108),p(i+1,.108),p(i+1,.909),p(i,.909)]
         patch(s>0?arc.reverse():arc,rail)
      }
      box(x,.755,z,.104,.137,.152,rail)
      box(x,.664,z+.078,.112,.092,.038,iron)
      box(x,.487,z-.118,.107,.083,.251,dark)
      if(label!==null){
         box(x,.322,z+.318,.201,.267,.081,dark)
         box(x,.351,z+.367,.115,.029,.029,label?0x55ed72:0xf02a2c)
         box(x,.249,z+.37,.128,.058,.027,0xf6f2ed)
      }
   }
   function runIn(x,z,width,depth){
      // Fixed cover plates in separate sections, with edge combs and
      // curb-side bands. The escalator body is below this exterior model.
      box(x,.014,z-depth*.5,width,.033,depth,0x393e44)
      const n=Math.max(6,Math.round(depth/.416))
      for(let j=1;j<n;j++){
         const v=z-j*depth/n
         box(x,.034,v,width-.08,.015,.044,0x676c6e)
      }
      for(let s of sides){
         box(x+s*(width*.5-.137),.037,z-depth*.5,.052,.013,depth-.317,0xe5b343)
         box(x+s*(width*.5-.179),.031,z-depth*.5,.021,.014,depth-.299,0x1a1e27)
      }
      const fore=z+.133
      box(x,.034,fore,width-.074,.038,.623,steel)
      for(let i=0;i<7;i++)box(x,.056,fore+(i-3)*.071,width-.121,.012,.024,iron)
      box(x,.067,z-.196,width-.127,.024,.078,0xe8c547)
   }
   function outsideBoard(x,y,z,w){
      const h=w*.497,{hud,rail}=passage()
      box(x,y,z,w+.173,h+.154,.252,iron)
      panel(x,y,z+.143,w,h,hud,388/1024,1-358/1536,1022/1024,1-49/1536)
      for(let s of sides){
         box(x+s*(w*.5+.066),y,z+.019,.037,h+.188,.288,rail)
         box(x,y+s*(h*.5+.064),z+.034,w+.13,.041,.268,dark)
      }
   }
   function glassApron(width,x,z,length,lift){
      const {rail}=passage()
      G(x,0,z,0,()=>{
         const count=Math.ceil(length/2.18)
         box(0,.138,-length*.5,width,.274,length,rail)
         box(0,.604,-length*.5,.041,1.173,length,clear)
         box(0,lift,-length*.5,width-.028,.092,length+.082,rail)
         box(0,lift-.093,-length*.5,width-.054,.041,length+.064,iron)
         for(let j=0;j<=count;j++){
            const v=-length*j/count
            box(0,.718,v,width-.081,.951,.069,steel)
            box(0,.366,v,width+.043,.166,.137,iron)
         }
      })
   }
   function ticketFrieze(x,z,s){
      // The old bare numeral sat several feet away from the glazing.
      // Recess it into a set of full-height fins and perimeter mullions.
      const {rail}=passage()
      G(x,0,z,0,()=>{
         for(let d of sides){
            box(d*5.922,6.601,.189,.323,13.52,.452,iron)
            box(d*5.878,6.587,.426,.048,13.48,.063,rail)
            box(d*5.404,5.133,.219,.136,9.954,.225,steel)
         }
         for(let j=-5;j<=5;j++)box(.962*j,8.982,.085,.041,9.876,.172,0x464950)
         for(let y of [4.233,11.45,13.217])box(0,y,.186,11.593,.128,.221,iron)
         box(0,4.427,.786,11.693,.298,1.79,dark)
         box(0,4.275,.884,11.42,.057,1.564,silver)
         for(let j=-4;j<=4;j++)box(j*1.338,4.211,1.245,.92,.053,.088,lamp)
         panel(0,12.327,.133,10.468,1.473,kit.entry,.101,.416,.954,.996)
         sign(27,0,7.743,.339,3.877,5.971,0xffeca7)
         G(0,-.19,0,0,()=>{
            doors(0,.232,10.302,7,11)
            footGrate(0,.291,10.411,1.921,0,0)
            const x=5.641*s
            box(x,1.592,.391,.493,1.601,.259,dark)
            box(x,1.462,.535,.423,1.046,.039,rail)
            box(x,1.727,.556,.336,.442,.024,0x0a142c)
            art(x,2.154,.535,.417,.236,1236,1599,282,124)
         })
      })
   }
   function stationLanding(){
      // Laminated glass soffit in a stainless header. Keep the acrylic
      // panels one-sided here, instead of stacking six transparent faces.
      patch([[-11.84,4.892,4.176],[11.84,4.892,4.176],[11.84,4.892,25.584],[-11.84,4.892,25.584]],clear)
      const steelwork=near?passage().rail:silver
      for(let s of sides){
         box(s*11.973,4.791,14.928,.251,.518,21.622,steelwork)
         rod(s*11.76,0,17.66,s*11.76,4.782,17.66,.146,steel,8)
         if(!near)continue
         glassApron(.225,s*11.617,25.378,20.961,1.237)
         rod(s*11.761,.013,6.244,s*11.761,4.712,6.244,.157,steelwork,10)
         rod(s*11.761,.017,24.043,s*11.761,4.762,24.043,.159,steelwork,10)
         for(let v of [6.244,17.66,24.043]){
            const x=s*11.76
            box(x,.143,v,.436,.302,.468,iron)
            box(x,4.356,v,.346,.138,.423,steelwork)
            for(let d of sides)beam([x,3.502,v],[x,4.623,v+d*1.066],.069,.091,steelwork)
         }
         // Wayfinding is legible from the crosswalk and the long
         // northern pedestrian approach.
         G(s*11.967,0,18.53,s*pi/2,()=>{
            box(0,4.851,.053,12.284,.994,.191,dark)
            box(0,4.325,.096,12.386,.082,.221,steelwork)
            box(0,5.366,.088,12.356,.077,.254,steelwork)
            sign(2,-2.379,4.852,.167,6.933,.819)
            art(3.585,4.846,.173,4.802,.617,190,1472,621,64)
         })
      }
      box(0,4.804,25.717,24.166,.443,.198,steelwork)
      box(0,5.646,25.561,23.954,1.491,.391,dark)
      sign(2,0,5.643,25.774,12.373,1.411)
      if(!near)return
      art(-9.098,5.631,25.778,5.253,1.032,190,1472,341,64)
      art(9.141,5.625,25.777,4.913,1.032,531,1472,280,64)
      box(0,6.404,25.587,24.064,.114,.522,steelwork)
      box(0,4.563,25.693,23.784,.058,.194,lamp)
      for(let i=-7;i<=7;i++){
         const x=i*1.523
         box(x,4.744,14.928,.089,.265,21.551,steel)
         box(x,4.611,14.928,.097,.037,21.538,steelwork)
      }
      for(let i=0;i<9;i++){
         const v=4.399+2.55*i
         box(0,4.511,v,23.743,.156,.182,iron)
         box(0,4.423,v,23.714,.044,.071,lamp)
      }
      for(let x of [-10.1,-4.511,4.511,10.1]){
         for(let v of [8.46,19.523]){
            const out=x<0?-1:1
            rod(x,4.773,v,x+out*.876,14.732,v-.677,.041,silver,6)
            box(x,4.865,v,.272,.287,.428,steelwork)
         }
      }
      // Three escalator mouths, a broad centre stair and the accessible
      // approach on the south side. All terminate on the solid plaza.
      for(let [x,w] of [[5.59,2.218],[7.808,2.218],[-7.525,2.189]])runIn(x,24.086,w,10.761)
      for(let x of [4.481,6.699,8.917,-8.6195,-6.4305])handBelt(x,24.292,11.033,x===4.481||x===-6.4305)
      for(let x of [9.936,-9.99,-5.431])glassApron(.219,x,24.517,16.211,1.192)
      for(let x of [-4.423,-2.187,0,2.187]){
         const v=24.263
         box(x,.123,v-5.367,.108,.19,10.762,steelwork)
         rod(x,1.014,v,x,1.014,v-10.918,.044,steelwork,7)
         for(let j=0;j<=5;j++)rod(x,.007,v-2.16*j,x,1.01,v-2.16*j,.038,steelwork,7)
      }
      footGrate(0,22.923,8.687,1.704,0,0)
      for(let d of sides){
         G(d*10.778,0,24.5,0,()=>{
            box(0,1.218,0,.536,2.477,.417,iron)
            box(0,.14,.014,.562,.293,.453,steelwork)
            art(0,1.776,.224,.49,.337,1236,1599,282,124)
            art(0,1.152,.225,.427,.863,96,320,230,256)
            box(0,2.391,0,.544,.083,.44,lamp)
         })
      }
      G(-9.816,0,7.481,0,()=>{
          outsideBoard(0,3.237,0,2.927)
          box(0,2.245,.014,3.127,.428,.341,iron)
          art(0,2.243,.211,2.744,.362,1236,1536,282,64)
          for(let d of sides)box(d*.822,4.119,.025,.071,.65,.066,steel)
      })
   }
   function penn2(){
     G(141.63,0,cz,pi/2,()=>{
       box(0,62.967,-21.126,107.54,126.346,42.252,visor)
       box(1.72,128.995,-21.38,48.65,5.99,12.921,far?dark:steel)
       box(0,24.42,10.59,131.06,18.36,21.179,visor)
       box(0,15.111,10.428,131.29,.669,22.11,snow)
       box(0,28.91,-58.3,48.47,7.84,32.1,wall)
       box(0,12.57,-61.477,46.34,25.14,38.517,visor)
       box(-60.742,2.984,3.719,8.6,6.38,32.762,visor)
       if(far)return
       box(0,126.433,-21.124,107.621,.631,42.586,silver)
       for(let y of [37.104,43.247,119.751,125.844]){
          box(0,y,-21.113,107.912,.422,42.889,silver)
       }
       for(const s of sides){
         const X=s*53.816
         for(let j=0;j<=11;j++){
            box(X,122.566,-j*3.831,.864,6.278,.743,silver)
            box(X,40.223,-j*3.831,.853,5.878,.695,silver)
         }
       }
       for(let j=-12;j<=12;j++){
          for(const s of sides){
             box(j*4.454,122.544,s>0?.089:-42.448,.758,6.078,.826,silver)
             box(j*4.454,40.265,s>0?.09:-42.449,.668,5.797,.761,silver)
          }
       }
       for(let y of [15.841,23.938,31.399,33.565]){
         box(0,y,10.853,131.41,.243,21.372,dark)
       }
       for(let i of [-3,-1,1,3]){
          const x=i*12.209
          for(let s of sides){
             rod(x,-.216,4.779,x+s*4.882,14.94,5.408,.478,snow,near?16:6)
          }
       }
       if(near){
         for(let i of [-3,-1,1,3]){
            const x=i*12.209
            rod(x,-.211,4.778,x,.273,4.778,.537,passage().rail,16)
            rod(x,-.204,4.778,x,-.109,4.778,.569,iron,16)
         }
         for(let m=0;m<4;m++){
            const w=m%2?42.34:107.665
            G(sin(m*pi/2)*53.863,0,cos(m*pi/2)*21.25-21.122,m*pi/2,()=>{
               for(let j=0;j<=20;j++)box(0,43.72+j*3.762,.044,w,.148,.252,dark)
               const n=m%2?22:56
               for(let j=0;j<n;j++){
                 const x=w*((j+.5)/n-.5)
                 box(x,81.354,.081,.065,76.13,.15,iron)
                 for(let h=0;h<20;h++)if(R()<.122){
                    const height=.446+R()*1.857
                    panel(x,47.39+h*3.762-height/2,.074,1.785,height,R()<.061?0xe3c39a:0x5b6975)
                 }
               }
            })
         }
         for(let i=-6;i<=6;i++)hvac(i*6.744,126.731,-36.592,4.388,3.36)
         // Bustle glazing and the V braces behind the curtain wall.
         for(let i=-9;i<=9;i++){
            const x=i*6.793
            for(let s of sides)beam([x,16.1,21.344],[x+s*3.31,23.81,21.344],.347,.335,silver)
         }
         panel(0,24.396,21.618,131,17.356,clear)
         for(let i=-39;i<=39;i++){
            box(i*1.663,24.385,21.678,.046,17.649,.122,steel)
            box(i*1.663,15.029,10.334,.038,.064,19.224,lamp)
         }
         patch([[-65.37,14.742,.271],[65.37,14.742,.271],[65.37,14.742,21.001],[-65.37,14.742,21.001]],ceiling)
         for(let s of sides){
            box(s*25.197,7.31,.348,17.997,12.01,.698,iron)
            sign(0,s*25.197,12.189,.706,16.945,1.36)
            box(s*25.197,6.263,.767,16.311,9.84,.672,bronze)
            box(s*25.197,6.21,1.002,15.449,9.227,.438,glass)
            G(0,-.19,0,0,()=>doors(s*25.197,1.322,14.77,10,9))
            ad(s>0?2:1,s*25.197,7.22,1.431,11.376,5.477)
         }
         sign(29,0,10.652,.753,7.273,1.998)
         sign(0,0,8.033,.763,18.52,1.185)
         sign(1,0,6.709,.767,15.184,.673)
         G(0,-.19,0,0,()=>doors(0,.491,23.48,14,0))
       }
       // The shallow bare-ground channel under the new cantilever is
       // 19 cm below the raised blocks on the opposite side of Seventh.
       if(near)for(let s of sides)G(-65.09,-.19,s*6.13+4.243,-pi/2,()=>doors(0,0,10.773,7,2))
       if(near)for(let s of sides)phase(function lobbyBlades(){ticketFrieze(s*45.146,.002,s)})
       G(0,-.19,0,0,()=>phase(stationLanding))
     })
   }
   function gateway(){
      // Keep the open centre of the cable net clear above head height.
      // The side supports spring from the surveyed plaza, 190 mm below
      // the old building datum. Its leading edge is 40 ft above grade.
      G(144.87,-.19,-64.726,pi/2,()=>{
         if(far)return
         const pos=(u,v)=>{
            const curve=(1-u**8)*(1-v)
            return [(5.385-2.748*v)*u,.035+12.157*v+curve*4.31,
               1.357+15.622*v+curve*(4.367-6.121*sin(v*pi))]
         }
         const n=near?12:4,trim=near?passage().rail:steel
         for(let i=0;i<n;i++){
            const u=i*2/n-1,U=(i+1)*2/n-1
            for(let j=0;j<n;j++){
               const v=j/n,V=(j+1)/n
               const a=pos(u,v),b=pos(U,v),c=pos(U,V),d=pos(u,V)
               patch([a,b,c,d],clear)
               if(i)beam(a,d,.032,.039,steel)
               if(j%2===0)beam(a,b,.044,.051,iron)
               if(!near||i===0||j===0||j%2)continue
               box(a[0],a[1],a[2],.134,.123,.136,trim)
               box(a[0],a[1]-.033,a[2]+.073,.073,.071,.065,iron)
            }
         }
         for(let s of sides)beam(pos(s,0),pos(s,1),.685,.762,snow)
         beam(pos(-1,1),pos(1,1),.944,.977,snow)
         box(0,3.662,6.124,9.644,1.421,.398,dark)
         sign(2,0,3.914,6.347,5.177,.761,0xfff7da)
         sign(24,0,3.344,6.349,6.774,.345)
         if(!near)return
         // The suspended map continues behind the 33rd Street header.
         // Segments run across a shallow, cambered return inside the arch.
         const roofpt=(u,t)=>[(u-.5)*8.803,4.188-.58*t+.149*sin(u*pi),
                                5.664-t*8.731]
         for(let i=0;i<10;i++){
            const u=i*.1,v=u+.1
            const a=roofpt(u,0),b=roofpt(v,0),c=roofpt(v,1),d=roofpt(u,1)
            patch([a,b,c,d],ceiling,[u-2,0,v-2,0,v-2,1,u-2,1])
            if(i%2===0)beam(a,d,.042,.053,trim)
         }
         for(let s of sides){
            const x=s*4.671
            const a=pos(s,0),b=pos(s,1)
            const x0=a[0]+s*.33
            beam([x0,.142,a[2]],[b[0]+s*.34,b[1]-.077,b[2]],.094,.127,trim)
            beam([x,4.293,6.101],[x,3.782,-3.157],.386,.261,snow)
            beam([x,3.177,6.118],[s*5.083,.337,1.911],.249,.279,trim)
            beam([x,4.357,6.116],[s*4.494,4.421,7.162],.117,.098,steel)
            rod(x,4.326,6.171,s*4.117,5.639,8.537,.051,iron,7)
            for(let j=0;j<5;j++){
               const v=.176+j*.156,[X,Y,Z]=pos(s,v)
               box(X,Y,Z,.726,.222,.321,trim)
            }
            box(s*5.165,.134,-3.976,.487,.656,11.282,iron)
            glassApron(.273,s*5.166,1.658,11.344,1.451)
            glassApron(.265,s*4.968,5.972,4.299,1.234)
            box(s*4.766,3.641,6.266,.083,1.493,.168,trim)
            box(0,3.663+s*.736,6.264,9.872,.075,.193,trim)
            box(s*3.777,3.949,6.335,1.667,.559,.055,0x080b0c)
            art(s*3.784,3.947,6.383,1.579,.367,1236,s<0?1472:1344,282,64)
            outsideBoard(s*3.405,2.521,5.576,2.007)
            for(let m of sides)box(s*3.405+m*.711,3.622,5.607,.068,1.446,.088,steel)
         }
         box(0,2.937,6.182,9.421,.057,.287,lamp)
         box(0,3.586,-3.106,9.432,.202,.235,iron)
         G(0,0,-3.273,pi,()=>{
            box(0,3.089,0,9.558,.901,.218,dark)
            art(-2.643,3.101,.129,2.978,.675,1236,1408,282,64)
            sign(22,1.987,3.1,.129,4.394,.636)
         })
         for(let i=-1;i<=1;i++)runIn(i*2.151,4.409,2.151,4.737)
         for(let i of [-1.5,-.5,.5,1.5])handBelt(i*2.151,4.546,5.017,i<0)
         for(let s of sides)footGrate(4.047*s,3.017,1.276,1.631,0,0)
         footGrate(0,4.981,6.421,1.472,0,0)
      })
   }
   let fluted,capital
   function orderSurvey(){
      // One drawn shaft and one pierced capital are stamped twenty times.
      // The taper is independent of the cove cut, with a slight entasis
      // below the midpoint. Normals are analytic along the flute.
      const shape=()=>{
         const p=[],n=[],uv=[],t=[]
         function finish(){
            const g=new T.BufferGeometry()
            g.setAttribute('position',new T.Float32BufferAttribute(p,3))
            g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
            g.setIndex(t)
            if(n.length)g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
            else g.computeVertexNormals()
            return g
         }
         return {p,n,uv,t,finish}
      }
      const grooves=20,sections=grooves*4,pitch=sections+1
      let g=shape()
      for(let [level,r] of [[.849,.857],[4.711,.872],[14.581,.764]]){
         const start=g.p.length/3
         for(let i=0;i<=sections;i++){
            const a=tau*i/sections,q=a*grooves,R=r-.024*(1-cos(q)),dv=grooves*.024*sin(q)
            const len=Math.hypot(R,dv)
            g.p.push(R*sin(a),level,R*cos(a))
            g.n.push((R*sin(a)+dv*cos(a))/len,.008,(R*cos(a)-dv*sin(a))/len)
            g.uv.push(.827*a+.073,level+.214)
            if(start&&i){
               const k=start+i
               g.t.push(k-pitch-1,k-pitch,k,k-pitch-1,k,k-1)
            }
         }
      }
      fluted=g.finish()
      // Carved acanthus lobes in two staggered courses with an upper curl.
      // The alternating central rib and incised side folds catch the sky.
      g=shape()
      for(let j=0;j<2;j++)for(let i=0;i<10;i++){
         const a=tau*(i+j*.5)/10,bottom=14.33+j*.463
         const first=g.p.length/3
         for(let [h,R,w] of [[0,1.018,.667],[.338,1.079,1],[.629,1.165,.742],[.546,1.266,.167]]){
            const row=g.p.length/3
            for(let c=-2;c<=2;c++){
               const n=a+c*w*.141,r=R+(c===0?.079:c%2?-.051:.034)
               const k=g.p.length/3
               g.p.push(r*sin(n),bottom+h-abs(c)*.042,r*cos(n))
               g.uv.push(a+.197*c,bottom+h)
               if(row!==first&&c>-2)g.t.push(k-6,k-5,k,k-6,k,k-1)
            }
         }
      }
      capital=g.finish()
   }
   function portalBanner(x,d){
      // Banners carry different destinations, read bottom-up from the
      // sidewalk. A rounded fold and two cross-bars give them thickness.
      const y=13.516,w=1.684,h=13.79,blue=d<0?0x14354c:0x183b65
      box(x,y,1.157,w,h,.104,blue)
      for(let side of sides){
         box(x,y+h*.5*side,1.303,w+.241,.108,.121,0x635745)
         box(x+side*w*.5,y,1.307,.047,h,.052,bronze)
         box(x+side*.671,y+6.41,.942,.124,.109,.739,bronze)
      }
      const id=d<0?14:35,L=id<32?6/1536:835/1536,R=L+width(id)/1536
      const v=(31.061-id%32)/32,u=v+.879/32
      for(let i=0;i<7;i++){
         const a=i/7,b=(i+1)/7,U=v+(u-v)*a,V=v+(u-v)*b
         const X=x+(a-.5)*w,Y=x+(b-.5)*w,Z=1.313+.052*sin(a*9),W=1.313+.052*sin(b*9)
         const A=y+h*.5-.016,B=y-h*.5+.016
         patch([[X,A,Z],[X,B,Z],[Y,B,W],[Y,A,W]],blue)
         const pos=(p,l,z)=>[x+(p-.5)*1.081,y+l*5.861,z+.083]
         patch([pos(a,1,Z),pos(a,-1,Z),pos(b,-1,W),pos(b,1,W)],lit,[L,U,R,U,R,V,L,V])
      }
   }
   function entryOrder(x,s){
      const edge=0xc1ad88,black=0x344048
      // Tall glazed fanlight with radial glazing bars and a bronze rail.
      for(let t of [6.337,7.732,10.892,13.885,14.307])box(x,t,1.126,5.659,.103,.162,black)
      for(let t of sides){
         box(x+t*2.926,10.223,1.094,.298,8.461,.284,stone)
         box(x+t*2.926,14.146,1.182,.492,.31,.419,cream)
         box(x+t*2.926,5.978,1.164,.582,.419,.446,wall)
         box(x+t*6.211,12.816,.931,.786,14.971,.563,stone)
         for(let h of [5.841,6.229,19.733,20.631,21.051]){
            box(x+t*6.211,h,1.139,1.202,.263,.461,wall)
            box(x+t*6.211,h+.174,1.193,1.232,.071,.41,shade)
         }
         for(let j=0;j<3;j++)box(x+t*(6.031+.185*j),12.962,1.242,.059,13.11,.079,0xb9a995)
      }
      const at=(i,r,z)=>[x+r*sin(i*pi/12),14.22+r*cos(i*pi/12),z]
      for(let i=-6;i<6;i++){
         beam(at(i,2.443,1.203),at(i+1,2.443,1.203),.083,.075,bronze)
         beam(at(i,3.088,1.127),at(i+1,3.088,1.127),.213,.177,stone)
      }
      for(let i=-5;i<=5;i++)beam(at(i,.465,1.187),at(i,2.692,1.187),.061,.072,black)
      box(x,17.173,1.258,.751,.821,.308,stone)
      // Paired laurel leaves follow a circle above the keystone.
      for(let j=0;j<20;j++){
         const a=j*tau/20,X=x+1.033*sin(a),Y=18.511+1.033*cos(a)
         box(X,Y,1.203,.482,.286,.211,wall,0,0,-a)
         box(X,Y,1.291,.434,.137,.217,0xcfbd9c,0,0,-a+(j>9?.43:-.43))
      }
      rod(x,18.511,.748,x,18.511,1.182,.793,0xa69374,16)
      rod(x,18.511,1.194,x,18.511,1.224,.704,0x5d6459,16)
      sign(18,x,18.506,1.247,1.196,.304,0xffdea9)
      box(x,7.059,1.286,4.341,1.102,.131,black)
      sign(s===1?57:58,x,7.069,1.377,3.77,.468)
      for(let k of sides)box(x,7.048+k*.538,1.367,4.39,.065,.049,edge)
   }
   function farleyOrder(x){
     const n=near?24:7,r=.807,top=H+16.15,z=-1.473
     if(!near)rod(x,H+.836,z,x,top-1.69,z,r,stone,n)
     else{
        if(!fluted)orderSurvey()
        const M=new T.Matrix4().makeTranslation(x,H,z)
        k.add(fluted,stone,M);k.add(capital,stone,M)
     }
     box(x,H+.211,z,2.292,.422,2.422,wall)
     rod(x,H+.402,z,x,H+.967,z,1.067,wall,n)
     rod(x,top-1.753,z,x,top-.33,z,1.013,wall,n)
     box(x,top-.169,z,2.345,.343,2.291,wall)
     if(!near)return
     for(const [h,R] of [[.474,1.114],[.69,1.093],[.883,1.023],[1.017,.951],[14.226,.899],[14.421,.927],[15.65,1.103]])rod(x,H+h,z,x,H+h+.091,z,R,cream,24)
     for(let i of sides)for(let j of sides){
        const X=x+i*.884,Z=z+j*.886
        rod(X,top-.621,Z-.174,X,top-.621,Z+.165,.249,cream,10)
        rod(X,top-.621,Z-.175,X,top-.621,Z+.171,.094,shade,8)
     }
   }
   function arch(x,y,z,r){
      const m=near?16:8
      for(let j=0;j<m;j++){
         const P=(n,d)=>[x+d*cos(n*pi/m),y+d*sin(n*pi/m),z]
         patch([[x,y-.018,z],P(j,r),P(j+1,r),[x,y-.024,z]],visor)
         patch([P(j,r),P(j,r+.23),P(j+1,r+.23),P(j+1,r)],cream)
         if(near&&j%2===0)beam(P(j,.381),P(j,r),.049,.058,bronze)
      }
      box(x,y,z,.638,.517,.193,bronze)
   }
   function portal(x,s){
      box(x,near?16.957:14.597,-8.737,15.692,near?24.49:29.21,18.694,wall)
      for(let i=0;i<4;i++)box(x,29.397+.412*i,-8.43,15.427-i*2.274,.421,16.439-i*2.233,wall)
      if(far)return
      for(let y of [5.052,5.487,21.994,24.549,25.177,29.124])box(x,y,.677,15.902,.317,.724,wall)
      for(let j=-1;j<=1;j++)box(x+j*1.844,18.911,.672,1.421,4.41,.218,visor)
      box(x,10.111,.842,5.518,8.413,.446,glass)
      arch(x,14.29,1.062,2.771)
      if(!near)box(x,2.391,.926,9.77,4.772,.459,dark)
      else for(let d of sides)box(x+d*3.272,2.391,.926,3.238,4.772,.459,dark)
      if(!near)return
      for(let d of sides){
        box(x+d*7.053,14.177,.702,.661,28.341,.516,wall)
        box(x+d*5.752,13.833,1.134,.213,16.754,.544,shade)
        portalBanner(x+d*4.476,d)
        doors(x+d*3.42,1.167,2.676,2,d<0?48:49)
        box(x+d*1.745,2.381,1.169,.35,4.768,.432,shade)
      }
      for(let j=-2;j<=2;j++)box(x+j*1.197,10.183,1.105,.065,8.299,.132,bronze)
      entryOrder(x,s)
      box(x,20.377,1.239,8.16,1.358,.31,0xbbb09a)
      sign(14,x,20.386,1.41,7.834,.696,0x352e27)
      box(x,5.15,1.161,9.595,.959,.371,shade)
      sign(13,x,5.127,1.371,7.062,.886)
      // Eighth Avenue's projecting black glass canopy and restrained
      // continuous perimeter lighting. Hangers stay outside the clear route.
      box(x,4.664,2.928,9.778,.086,3.273,clear)
      for(let j=-3;j<=3;j++){
        const X=x+1.583*j
        box(X,4.64,2.939,.091,.179,3.367,dark)
        if(j%2){
          rod(X,5.96,1.351,X,4.73,4.167,.026,iron,6)
          box(X,4.735,4.163,.158,.12,.191,steel)
        }
      }
      box(x,4.661,4.641,9.772,.231,.146,dark)
      box(x,4.577,4.716,9.586,.036,.022,lamp)
      for(const d of sides){
        box(x+d*4.802,4.66,2.941,.177,.212,3.433,dark)
        box(x+d*4.733,4.543,2.948,.043,.029,3.323,lamp)
        const X=x+d*5.71
        box(X,2.344,.891,1.396,1.078,.751,wall)
        box(X,1.135,.973,1.394,1.094,.535,wall)
        box(x+d*1.614,1.796,1.373,.058,3.43,.082,bronze)
        for(let h of [1.098,1.762])rod(x+d*1.682,h,1.368,x+d*1.682,h,1.518,.022,bronze,6)
        rod(x+d*1.682,1.082,1.517,x+d*1.682,1.778,1.517,.029,bronze,7)
      }
      portalFrame(x)
      for(let j=-3;j<=3;j++)box(x+j*1.398,26.68,.652,.146,2.518,.141,shade)
   }
   function steps(){
      if(!near){
         // Match the same grade as the 31 treads. A single solid block
         // at this scale used to overlap the stepped side walls.
         const w=43.274
         patch([[-w,H,0],[-w,0,run],[w,0,run],[w,H,0]],wall,[0,0,0,14.96,86.548,14.96,86.548,0])
      }else for(let i=0;i<31;i++){
         const d=run/31,h=H*(31-i)/31
         box(0,h/2,run*(i+.5)/31,86.61,h,d,wall)
         box(0,h-.037,d*(i+1)+.018,86.65,.074,.057,0xb4a999)
         for(let j=-6;j<=6;j++)box(j*6.747,h+.003,d*(i+.5),.016,.009,d,shade)
      }
      box(0,H/2,-3.51,87.564,H,7.02,wall)
      for(let s of sides){
         const x=s*43.681
         box(x,H/2,-2.67,.982,H+2,5.165,wall)
         for(let i=0;i<8;i++){
           const y=1.18+H*(8-i)/8
           box(x,y/2,(i+.5)*run/8,.915,y,run/8,wall)
           box(x,y+.059,(i+.5)*run/8,.977,.133,run/8,cream)
         }
      }
      if(!near)return
      for(let i=-4;i<=4;i++){
        if(i===0)continue
        const x=i*10.586
        rod(x,H+1.076,-.293,x,1.076,run-.293,.057,iron,8)
        rod(x,H+.558,-.293,x,.558,run-.293,.034,iron,6)
        for(let j=0;j<8;j++){
          const z=run*j/7-.293,y=H*(1-j/7)
          rod(x,y-.003,z,x,y+1.076,z,.047,iron,6)
        }
      }
      for(let s of sides)for(let x=0;x<6;x++){
        const X=s*(46.139+x*2.175)
        rod(X,.011,8.324,X,.904,8.324,.152,steel)
        rod(X,.905,8.324,X,.974,8.324,.156,silver)
      }
   }
   function side(length,doorsAtCenter){
     const bays=length>150?37:19,pitch=length/bays
     for(let j=0;j<bays;j++){
        const x=(j-(bays-1)/2)*pitch,special=abs(j-(bays-1)/2)<=1
        const X=x+pitch/2
        box(X,13.73,.182,.958,17.53,.676,stone)
        box(X,22.067,.21,1.324,.589,.737,stone)
        panel(x,13.715,.032,pitch*.647,15.475,glass)
        panel(x,26.454,.046,pitch*.468,2.513,glass)
        if(!near)continue
        if(special){
           arch(x,19.156,.146,pitch*.339)
           doors(x,.193,4.213,3,doorsAtCenter?14:13)
           box(x,4.014,1.656,4.942,.112,3.466,clear)
           for(const s of sides)box(x+s*2.438,4.021,1.683,.119,.207,3.517,iron)
           box(x,4.016,3.379,4.968,.161,.121,lamp)
        }else panel(x,2.693,.066,pitch*.786,2.735,lattice)
        for(let y of [5.827,10.318,15.652,18.916])box(x,y,.109,pitch*.694,.175,.156,iron)
        for(let i=-1;i<=1;i++)box(x+i*1.124,13.498,.11,.076,15.544,.095,bronze)
        box(X,5.94,.258,1.349,.647,.756,stone)
        box(X,21.46,.237,1.416,.219,.721,stone)
        box(x,27.871,.118,pitch*.534,.222,.366,wall)
        box(x,25.124,.121,pitch*.534,.214,.381,wall)
     }
     for(let [y,h,d] of [[4.88,.211,.584],[5.45,.394,.684],[21.824,.32,.758],[22.331,.279,.752],[24.177,.271,.745],[24.664,.458,.981],[28.618,.614,.526]])box(0,y,.134,length,h,d,stone)
   }
   function hall(){
      const {hud,tile,well,rail}=passage(),satin=0x9aa4a8,web=0x384149,light=0xdedcd2
      function decal(x,y,z,w,h,U,V,W,H){
         panel(x,y,z,w,h,hud,(U+2)/1024,1-(V+H-2)/1536,(U+W-2)/1024,1-(V+2)/1536)
      }
      function legend(j,x,y,z,w,h=.59){
         box(x,y,z-.09,w+.133,h+.097,.16,dark)
         decal(x,y,z,w,h,j%2*512,384+(j>>1)*56,512,56)
      }
      function departures(x,y,z,w){
         box(x,y,z-.105,w+.192,w*.61+.194,.181,iron)
         decal(x,y,z,w,w*.61,386,0,638,384)
      }
      function floor(x,z,X,Z){
         patch([[x,.135,z],[X,.135,z],[X,.135,Z],[x,.135,Z]],tile,[x,z,X,z,X,Z,x,Z])
      }
      floor(-38.53,-95.46,38.53,-21.873)
      // Pair of masonry entry passages. Keep a central leaf open at both ends.
      for(const s of sides){
         const u=s*51.51
         phase(function corridor(){
           floor(u-4.072,-57.145,u+4.072,.93)
           floor(38.53*s,-57.134,47.438*s,-45.098)
           patch([[u-1.57,.135,.93],[u+1.57,.135,.93],[u+1.57,.016,2.43],[u-1.57,.016,2.43]],tile,[u-1.57,.93,u+1.57,.93,u+1.57,2.43,u-1.57,2.43])
           // Ascending stone returns close the original outer shell below the lintel.
           box(s*56.275,2.667,-37.532,1.414,5.383,39.252,wall)
           box(s*57.454,2.663,-8.728,3.78,5.359,18.677,wall)
           box(s*43.024,2.658,-33.435,8.842,5.363,23.346,wall)
           box(s*45.451,2.666,-10.661,3.99,5.394,22.539,wall)
           box(s*47.772,2.662,-76.71,18.459,5.404,39.104,wall)
           box(s*47.069,5.128,-51.116,17.334,.425,12.29,stone)
           box(u,5.101,-22.15,8.279,.432,46.803,stone)
           for(let d of sides){
              box(u+d*2.826,2.382,.214,2.519,4.768,.67,iron)
              box(u+d*2.763,1.805,-.138,2.224,3.401,.073,glass)
              box(u+d*1.529,1.847,.634,.062,3.484,1.194,satin)
              box(u+d*1.491,1.784,.639,.034,3.201,1.033,clear)
              rod(u+d*1.449,.862,.286,u+d*1.449,1.545,.286,.026,bronze,6)
              box(u+d*3.986,2.413,-22.433,.153,4.629,44.911,stone)
              box(u+d*3.851,.377,-22.446,.198,.469,44.898,dark)
              box(u+d*2.675,4.857,-22.394,.126,.085,45.105,lamp)
              for(let i=0;i<7;i++)G(u+d*3.877,0,-3.31-i*6.32,-d*pi/2,()=>{
                 box(0,2.68,0,5.876,4.177,.171,lattice)
                 box(0,2.182,.091,3.558,2.695,.072,iron)
                 if(i%3===0)departures(0,2.171,.322,3.249)
                 else panel(0,2.18,.144,3.361,2.512,billboard,i%3/3+.001,.512,i%3/3+.331,.998)
                 box(0,3.782,.233,4.107,.077,.144,lamp)
              })
           }
           box(u,4.072,.628,3.154,1.188,1.212,iron)
           for(let d of sides){
              box(u+d*1.448,4.871,-22.076,.415,.121,45.566,dark)
              box(u+d*1.448,4.796,-22.076,.052,.049,45.566,lamp)
              for(let i=0;i<6;i++){
                const z=-6.47-6.32*i
                box(u+d*3.541,2.51,z,.613,4.71,.518,satin)
                box(u+d*3.197,2.497,z,.078,3.32,.43,dark)
              }
           }
           sign(56,u,3.989,1.249,2.451,.364)
           for(let i=0;i<11;i++){
              const z=-2.56-i*4
              box(u,4.779,z,7.964,.244,.269,light)
              box(u,4.637,z,4.965,.053,.057,lamp)
           }
           for(let z of [-5.16,-40.41]){
             for(let d of sides)rod(u+d*2.09,3.963,z,u+d*2.09,4.951,z,.034,satin,6)
             if(z< -10){
                box(u,3.602,z+.095,6.016,.855,.16,dark)
                decal(u,3.602,z+.187,3.593,.764,s>0?512:768,1480,256,56)
             }else legend(0,u,3.602,z+.181,5.883,.758)
             G(u,0,z-.184,pi,()=>legend(s>0?1:2,0,3.602,0,5.883,.758))
           }
           G(s*47.03,0,-57.083,0,()=>{
              departures(s*4.16,2.584,.27,5.014)
              sign(14,-s*3.852,3.12,.16,6.473,.783,0x282727)
              sign(13,-s*3.852,2.111,.165,4.462,.488,0x634a33)
           })
           G(s*38.448,0,center,-s*pi/2,()=>{
               legend(s>0?1:2,0,4.336,0,6.65,.769)
               G(0,0,-.181,pi,()=>decal(0,4.337,0,3.347,.702,0,384,512,56))
               for(let d of sides){
                  box(5.872*d,2.519,0,.236,4.967,.354,satin)
                  box(5.655*d,2.525,.044,.082,4.696,.204,lamp)
               }
           })
         })
      }
      // Clerestories, lounge glazing and station frontage.
      function gallery(n,p,hole,code,doors){
         for(let i=0;i<n;i++){
            const x=(i-(n-1)/2)*p
            decal(x,11.954,.147,p-.158,11.097,i%4*256,1024,256,306)
            box(x-p*.5,12.284,.187,.225,11.86,.321,light)
            for(let y of [9.845,13.948,17.351])box(x,y,.213,p,.191,.279,satin)
            for(let j=-1;j<=1;j++)box(x+j*p*.25,11.972,.208,.083,10.967,.102,iron)
            // Shadowed horizontal truss in front of the original shell.
            box(x,12.675,.35,p-.07,2.337,.087,0x315079)
            for(let d of sides){
              box(x,12.675+d*1.234,.444,p,.165,.233,satin)
              beam([x+d*p*.5,13.83,.481],[x,11.53,.481],.131,.118,satin)
              box(x+d*p*.231,12.106,.433,.062,1.042,.13,satin)
            }
            if(hole&&abs(x)<6)continue
            decal(x,2.531,.149,p-.233,4.727,(i%2+(code===4?0:2))*256,1330,256,150)
            box(x-p*.5,2.546,.176,.363,4.954,.346,stone)
            box(x,1.892,.165,p-.382,.066,.097,satin)
            box(x,.333,.195,p-.323,.388,.121,iron)
            for(let j=-1;j<=1;j++)box(x+j*p*.223,2.375,.183,.083,4.389,.12,web)
            if(doors&&i%2===0&&i%3!==1){
               box(x,2.005,.244,2.734,3.732,.107,iron)
               for(let d of sides){
                  box(x+d*.639,1.856,.321,1.205,3.165,.078,clear)
                  rod(x+d*.124,1.094,.42,x+d*.124,1.84,.42,.027,silver,6)
               }
            }
            if(code===4&&!(i%2)||code!==4&&!(i%3))
                legend(code===4?(i===6?4:10+i/2%5):code,x,4.294,.403,Math.min(p-.71,5.251),.621)
            else if(i%3===1)departures(x,2.289,.449,3.576)
         }
         if(n>8){
           box(0,14.826,.267,n*p,1.674,.384,0x9aa4aa)
           sign(36,0,14.826,.485,27.877,.802,0x161c24)
           box(0,15.719,.344,n*p,.115,.43,light)
           if(code===4||code===6||code===8){
             const x=code===4?-21.5:15.37
             box(x,8.771,.47,13.619,4.909,.22,0x1e314b)
             sign(37,x,9.409,.593,9.251,1.236)
             sign(38,x,8.011,.593,9.081,1.27)
           }
         }
         box(0,5.512,.152,n*p,1.114,.545,web)
         box(0,5.032,.47,n*p,.082,.167,lamp)
         box(0,6.046,.291,n*p,.117,.664,satin)
         box(0,18.832,.172,n*p,2.69,.462,wall)
         box(0,17.624,.477,n*p,.115,.139,lamp)
      }
      phase(function sideGalleries(){
        box(0,10.182,-21.858,77.203,20.423,.494,wall)
        box(0,10.109,-95.761,77.21,20.342,.706,wall)
        G(0,0,-22.113,pi,()=>gallery(12,6.4,false,7,true))
        G(0,0,-95.392,0,()=>gallery(12,6.4,false,4,true))
      })
      for(const s of sides){
         phase(function returns(){
           G(s*38.51,0,center,-s*pi/2,()=>gallery(10,5.793,true,s===1?8:6,false))
           G(s*38.51,0,-87.622,-s*pi/2,()=>gallery(3,5.08,false,s===1?9:5,false))
           G(s*38.104,0,center,-s*pi/2,()=>sign(14,0,5.56,.064,12.22,.742))
           box(s*37.349,20.158,-51.12,2.31,.399,58.143,iron)
           box(s*37.301,20.191,-87.391,2.465,.383,16.589,wall)
         })
      }
      phase(function westEdge(){
        box(0,20.189,-80.842,72.581,.396,1.857,wall)
        box(0,20.213,-94.895,72.581,.381,1.499,wall)
        box(0,20.239,-22.165,72.593,.365,.497,wall)
      })
      // Short pauses at the wall-mounted boards, out of the crossing
      // paths. Reuse the existing city visitor rig and near group cache.
      if(k.parent?.userData&&k.frame){
        const m=k.frame().elements,seats=k.parent.userData.diners??=[]
        for(const [x,z,angle] of [[-28.8,-93.17,pi],[9.6,-92.879,pi],[28.8,-24.218,0],[-9.6,-24.606,0],[53.949,-22.175,pi/2],[-53.879,-3.426,-pi/2]]){
          seats.push([m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,Math.atan2(m[8],m[10])+angle,m[13]+.135,0,false,0,false,'view'])
        }
      }
      // The three long-span trusses survive from the original mail floor.
      for(let x of [-18.12,0,18.12]){
         phase(function latticework(){
           for(let y of [15.614,19.961]){
              box(x,y,center,.657,.553,57.698,web)
              box(x,y-.293,center,.847,.093,57.706,iron)
              box(x,y+.295,center,.837,.091,57.708,satin)
           }
           for(let i=0;i<=12;i++){
              const z=center+(i-6)*4.806
              box(x,17.777,z,.425,4.384,.386,web)
              if(i<12)beam([x,i%2?15.62:19.96,z],[x,i%2?19.96:15.62,z+4.806],.393,.351,web)
              for(let y of [15.782,19.827])box(x,y,z,.788,.887,.923,web)
              if(near)for(const s of sides)for(const y of [15.781,19.721]){
               box(x+s*.421,y,z,.057,.824,.691,0x68737d)
               for(const m of sides)box(x+s*.47,y+.227*m,z,.037,.088,.118,satin)
            }
            if(i%2)box(x,15.228,z,.486,.152,1.894,lamp)
           }
           for(let d of sides){
              let z=center+d*28.833
              box(x,8.872,z,1.197,17.594,1.183,web)
              box(x,2.212,z,1.484,4.152,1.496,satin)
              for(let m of sides)box(x+.571*m,9.152,z,.176,13.634,1.44,iron)
              beam([x,11.316,z],[x,15.644,z-d*4.75],.654,.598,web)
           }
         })
      }
      // Recessed boarding portals stay outside the public floor route.
      for(let d of sides)for(let i=0;i<6;i++)G([-26,-16,-6,6,16,26][i],0,center+d*17,d===1?pi:0,()=>{
         phase(function escalator(){
           const ox=d===1?10:0
           patch([[-1.664,.153,3.1],[1.664,.153,3.1],[1.664,.153,-4.35],[-1.664,.153,-4.35]],well,[ox-1.664,0,ox+1.664,0,ox+1.664,7.45,ox-1.664,7.45])
           box(0,.152,3.692,3.689,.029,1.16,rail)
           for(let j=-3;j<=3;j++)box(0,.173,3.489+j*.108,3.337,.009,.021,iron)
           box(0,.179,3.14,3.352,.012,.071,0xe6bc47)
           box(0,.639,-4.343,3.766,1.028,.088,clear)
           box(0,1.187,-4.346,3.814,.071,.105,rail)
           for(let m of sides){
             const X=m*1.809
             box(X,.214,0,.249,.137,8.698,rail)
             box(X,.717,-.011,.048,.879,8.651,clear)
             box(X,1.181,-.018,.096,.063,8.669,rail)
             for(let j=-2;j<=2;j++)box(X,.692,j*2.143,.092,.937,.061,rail)
           }
           for(let j of [-1,0,1]){
             const X=j*1.618
             box(X,.627,3.171,.144,.962,1.482,rail)
             box(X,1.122,3.171,.143,.081,1.528,dark)
             beam([X,1.121,2.431],[X,.222,.471],.128,.081,dark)
             // Brushed steel rises continuously beneath the sloping belt.
             for(let s of sides){
               const x=X+s*.069,flank=[[x,.165,2.431],[x,1.099,2.431],[x,.208,.471],[x,.165,.471]]
               patch(s===1?flank.reverse():flank,rail)
             }
             box(X,.329,3.997,.138,.341,.211,rail)
             box(X,.766,4.045,.119,.573,.192,rail)
             box(X,.194,-.473,.14,.081,5.998,rail)
             for(let t=0;t<9;t++){
               const a=t*pi/9,A=a+pi/9
               beam([X,.78+.34*cos(a),3.94+.34*sin(a)],[X,.78+.34*cos(A),3.94+.34*sin(A)],.138,.08,dark)
             }
           }
           // Free-standing track blade with paired serif numerals, status
           // display, satin kick plate and light grey return flanges.
           const X=-1.212,Z=4.014
           box(X,2.302,Z,1.147,4.313,.519,0x1d232c)
           box(X,.519,Z,1.168,.759,.539,rail)
           for(let m of sides){
             box(X+.577*m,2.263,Z,.041,4.201,.592,rail)
             G(X,0,Z,m>0?0:pi,()=>{
               decal(0,3.421,.271,1.112,1.828,i*168,832,168,176)
               box(0,1.736,.269,.929,1.361,.027,dark)
               decal(0,1.726,.289,.843,1.247,386,0,638,384)
             })
           }
           box(X,4.484,Z,1.181,.058,.574,rail)
         })
      })
      G(0,0,center,0,()=>{
          phase(function clock(){
            // Pennoyer's stepped pendant. Flutes continue under the case
            // into successively smaller skirts, catching the roof light.
            const pewter=0x515864,edge=0x858e98
            box(0,13.305,0,.273,4.662,.273,web)
            for(let i of sides)for(let j of sides)rod(.671*i,11.07,.671*j,.292*i,15.52,.292*j,.034,edge,5)
            box(0,9.642,0,3.073,3.007,3.073,pewter)
            box(0,11.169,0,3.137,.11,3.137,edge)
            box(0,11.272,0,2.814,.104,2.814,pewter)
            for(let i=0;i<3;i++){
               const w=2.839-.695*i,y=7.997-.327*i
               box(0,y,0,w,.34,w,pewter)
               box(0,y-.169,0,w+.055,.031,w+.055,edge)
            }
            for(let i=0;i<4;i++)G(0,0,0,i*pi/2,()=>{
               box(0,9.642,1.537,2.994,3.032,.074,dark)
               decal(0,9.642,1.579,2.941,2.945,0,0,384,384)
               for(let d of sides)for(let j=0;j<3;j++)box(d*(1.482+j*.048),9.641,1.58-j*.041,.035,3.059,.094,j?edge:pewter)
               for(let j=-6;j<=6;j++){
                 const x=j*.221,h=.172+.582*(x/1.4)**2
                 for(let d of sides)box(x,9.642+d*(1.527-h/2),1.619,.085,h,.072,pewter)
                 for(let n=0;n<3;n++)if(abs(j)<=6-1.5*n)
                   box(x,8.004-n*.327,1.438-.3475*n,.071,.284,.066,edge)
               }
            })
          })
      })
   }
   function skylights(){
      // Four pillow vaults span the former mail floor. A second gallery
      // occupies the narrower west edge of the atrium.
      const n=near?14:6,m=near?10:4,vault=near?passage().vault:null
      if(!near)box(0,17.642,-58.78,78.958,1.512,80.36,dark)
      for(let i=-1.5;i<=1.5;i++){
         phase(function pillow(){
           const pos=(u,v)=>[i*18.12+9.04*u,20.341+7.69*(1-u*u)*(1-v*v),-51.116+28.838*v]
           for(let j=0;j<n;j++){
             const u=2*j/n-1,U=2*(j+1)/n-1
             for(let h=0;h<m;h++){
                const v=2*h/m-1,V=2*(h+1)/m-1
                const a=pos(u,v),b=pos(U,v),c=pos(U,V),d=pos(u,V)
                if(near)patch([a,b,c,d],vault,1,1,[0xe4f4ff,0xd9f2ff,0xd4eafa,0xc3ddf1][Math.min(3,Math.floor((u*u+v*v)*2.3+((i*3+j+h)%3)*.18))]||0xeff6ff)
                else patch([a,b,c,d],h%3===0?0x53748b:0x4f6e81)
                if(!near)continue
                beam(a,d,.094,.102,steel);beam(a,b,.083,.096,steel)
             }
           }
           if(!near)box(i*18.12+9.054,19.241,-51.116,.564,2.437,58.27,iron)
         })
      }
      phase(function westCeiling(){
        if(!near)box(0,20.257,-87.97,72.262,.266,12.416,0x7d99a4)
        else{
           for(let i=-20;i<20;i++){
              const x=i*1.814
              patch([[x,20.288,-94.184],[x+1.814,20.288,-94.184],[x+1.814,20.288,-81.741],[x,20.288,-81.741]],vault,1,1,i%3?0xc6dcec:0xcfe3ef)
              box(x,20.209,-87.97,.144,.391,12.444,steel)
           }
           for(let i=-2;i<=2;i++)box(0,19.994,-87.97+i*2.051,72.494,.126,.099,iron)
        }
      })
   }
   function farley(){
      const D=227.887
      box(0,14.196,-(D+96)/2,113.868,28.392,D-96,wall)
      box(0,near?16.811:14.196,-14.226,113.871,near?23.162:28.392,14.856,wall)
      for(let s of sides)box(s*47.737,near?16.811:14.196,-58.725,18.416,near?23.162:28.392,77.384,wall)
      phase(function concourse(){
        if(near)hall()
      })
      phase(function portico(){
        for(let s of sides)portal(51.51*s,s)
        steps()
      })
      phase(function frieze(){
        box(0,25.259,-3.738,87.98,6.331,8.911,wall)
      })
      if(far){
         box(0,14.228,-60,78,12,78,0x6e8b98)
         for(let j=-9.5;j<=9.5;j++)box(4.32*j,14.21,-1.445,1.737,16.172,1.737,wall)
         return
      }
      phase(function vaults(){
        skylights()
      })
      for(let j=-9.5;j<=9.5;j++)phase(function capital(){farleyOrder(4.32*j)})
      phase(function porch(){
        if(fluted){fluted.dispose();capital.dispose()}
        for(let j=-9;j<=9;j++){
           const x=4.32*j
           box(x,26.472,.796,2.314,2.538,.109,glass)
           panel(x,14.028,-6.766,3.136,15.501,lattice)
           if(!near)continue
           for(let h=0;h<4;h++)box(x,8.708+2.11*h,-6.711,3.233,.118,.165,bronze)
           for(let s of sides)box(x+s*1.51,11.778,-6.65,.12,9.996,.211,bronze)
           box(x,26.536,.887,.072,2.473,.124,iron)
           box(x,26.809,.908,2.267,.091,.107,bronze)
           for(let s of sides){
              box(x+s*1.291,26.446,.831,.203,2.578,.266,stone)
              box(x+s*1.291,27.736,.92,.331,.237,.255,cream)
           }
           box(x,25.16,.853,2.491,.159,.314,wall)
           box(x,27.806,.851,2.658,.194,.385,wall)
           for(let i=0;i<3;i++){
              box(x,17.729+i*1.571,-6.727,3.072,1.463,.147,glass)
              for(let s of sides)box(x+s*.615,17.729+i*1.571,-6.639,.051,1.463,.084,bronze)
           }
           if(j%3===0)G(x,H,-6.531,0,()=>{
              doors(0,0,3.103,2,17)
              for(let s of sides)beam([0,5.102,0],[s*1.832,4.24,0],.203,.23,stone)
              box(0,4.236,.066,3.683,.182,.492,stone)
           })
        }
        for(let [y,h,d] of [[22.268,.424,.847],[22.811,.209,.923],[24.232,.162,.845],[24.55,.238,1.042],[24.761,.187,1.175],[28.43,.341,.925]])box(0,y,.744,117.555,h,d,wall)
        sign(20,0,23.539,.748,84.939,.756,0x564739)
        if(near){
           for(let i=-72;i<=72;i++)box(i*.8,24.369,1.145,.446,.261,.266,cream)
           panel(0,22.789,1.229,86.341,.217,lattice)
           for(let y of [22.612,22.954,24.184,27.931])box(0,y,y>27?.944:1.227,87.126,.087,.162,cream)
           for(let i=-20;i<=20;i++)box(i*2.16,28.071,.839,.478,.249,.531,wall)
        }
      })
      for(let s of sides)G(s*56.951,0,-122.394,s*pi/2,()=>phase(function elevation(){side(210.973,true)}))
      G(0,0,-D,pi,()=>phase(function back(){side(113.764,false)}))
      phase(function terraces(){
        box(0,28.516,-176.276,80.228,.35,81.388,0x88827b)
        box(0,29.711,-177.416,60.97,2.317,54.656,0xb8b7b2)
        if(!far){
           function membrane(x,z,X,Z,y=28.427,col=0xbababb){
              patch([[x,y,Z],[X,y,Z],[X,y,z],[x,y,z]],roof,(X-x)/18,(Z-z)/18,col)
           }
           membrane(-56.82,-227.75,56.82,-96.06)
           membrane(-56.86,-21.57,56.86,-6.85,28.433)
           membrane(-39.91,-216.88,39.91,-135.83,28.723)
           membrane(-30.36,-204.66,30.36,-150.25,30.903,0xbab7b3)
           for(let s of sides){
              membrane(s*38.61,-96,s*56.84,-21.61)
              box(s*56.611,28.684,-122.39,.449,.604,210.567,stone)
              box(s*38.87,28.671,-58.88,.415,.584,74.847,stone)
              box(s*51.51,30.865,-8.43,8.45,.085,9.408,shade)
              if(near)for(let j=0;j<5;j++){
                 const z=-25.52-j*15.921
                 box(s*40.173,28.635,z,1.119,.399,7.66,steel)
                 box(s*40.173,28.845,z,1.012,.058,7.38,iron)
                 for(let d of sides)box(s*40.173,28.895,z+d*2.794,1.123,.107,.171,silver)
              }
           }
           for(let z of [-96.42,-21.29])box(0,28.671,z,77.442,.591,.415,stone)
           box(0,28.677,-227.512,113.331,.599,.414,stone)
        }
        if(near)for(let i=-4;i<=4;i++)for(let s of sides){
            hvac(i*7.062,30.865,-177.242+19.979*s,5.634,4.952)
            box(i*7.062,31.335,-177.416+15.382*s,3.922,.866,5.661,steel)
        }
      })
   }
   function subwayEntrance(){
      const green=0x14352d,orb=0x00a56f
      box(0,.071,-3.076,2.638,.096,6.199,dark)
      for(let j=0;j<16;j++){
         box(0,.128,-.201-j*.372,2.567,.039,.071,j===0?0xe4b65c:steel)
      }
      for(let s of sides){
         const x=1.379*s
         box(x,.166,-3.05,.249,.332,6.198,green)
         box(x,1.008,-3.05,.15,.167,6.208,green)
         for(let j=0;j<=6;j++)box(x,.592,-j*1.019,.147,1.184,.147,green)
         for(let j=0;j<30;j++)box(x,.58,-.17-j*.199,.037,.758,.041,green)
         rod(x,.963,0,x,2.356,0,.104,green,8)
         rod(x,2.226,0,x,2.373,0,.171,green,8)
         k.sphere(x,2.513,0,.227,.23,.227,orb)
         rod(x,2.471,0,x,2.533,0,.234,lamp,12)
         G(x,0,-2.74,s*pi/2,()=>{
           box(0,.717,0,3.51,.823,.232,dark)
           sign(28,-.487,.836,.128,2.313,.316)
           sign(31,.985,.789,.13,1.224,.441)
           box(0,.369,.126,3.398,.026,.015,silver)
         })
         rod(s*1.172,.893,-.146,s*1.172,.161,-2.97,.047,steel,6)
      }
      box(0,.623,-6.119,2.621,1.247,.169,green)
      box(0,.849,-6.245,2.629,.626,.115,dark)
      G(0,0,-6.312,pi,()=>sign(28,0,.842,0,2.373,.351))
   }
   G(b.x,0,b.z,b.ry,()=>{
     phase(function garden(){
       G(cx,0,cz,0,arena)
     })
     phase(function towers(){
       axes.forEach(corner)
     })
     phase(eighth);phase(penn2);phase(gateway)
     phase(function subwayBays(){
       if(near)for(let [x,z,a] of subway)G(x,0,z,a,subwayEntrance)
     })
     phase(function postOffice(){
       G(fx,0,fz,pi/2,farley)
     })
   })
   phase(function release(){quad.dispose()})
   })
 }
 window.Landmarks ||= {}
 // The carts face east, leaving an uninterrupted north-south aisle.
 // CityVendors supplies the same operator, floor and footprint as elsewhere.
 window.PennStalls=[
   [-1186.208815,-2999.995763,1.633543,0,0,11],
   [-1180.95734,-2915.774317,1.633543,6,0,23]
 ]
 const exteriorGuests=[
   // The two patrons wait beside the pickup ledge. Ticket holders stand
   // in front of the fixed side leaves, out of the central escalator path.
   {x:-79.03,z:-37.51,y:0,yaw:-1.938,role:'order'},
   {x:-79.251,z:46.082,y:0,yaw:-1.337,role:'order'},
   {x:-70.432,z:-38.188,y:.007,yaw:.827,role:'phone'},
   {x:-71.378,z:-37.541,y:.007,yaw:1.767,role:'view'},
   {x:-67.457,z:-44.159,y:.007,yaw:1.242,role:'browse'},
   {x:-67.219,z:44.732,y:.007,yaw:2.563,role:'phone'},
   {x:-67.457,z:43.403,y:.007,yaw:1.859,role:'view'},
   {x:-70.432,z:37.432,y:.007,yaw:2.355,role:'coffee'},
   {x:-119.867,z:-48.629,y:.007,yaw:-1.348,role:'view'},
   {x:-119.867,z:54.391,y:.007,yaw:-1.134,role:'browse'},
   {x:-119.925,z:47.329,y:.007,yaw:-1.884,role:'phone'},
   // Travellers on the Seventh Avenue side stand separately from the
   // metal skirting and ticket blades on the lowered forecourt.
   {x:158.541,z:-13.751,y:-.19,yaw:-1.415,role:'view',roller:true},
   {x:157.225,z:-14.451,y:-.19,yaw:0.91,role:'phone'},
   {x:162.583,z:-15.545,y:-.19,yaw:0.341,role:'browse'},
   {x:168.131,z:7.877,y:-.19,yaw:-1.549,role:'phone'},
   {x:167.665,z:6.828,y:-.19,yaw:-1.834,role:'view',roller:-1},
   {x:147.828,z:-20.814,y:-.19,yaw:-1.012,role:'coffee'},
   {x:145.649,z:15.155,y:-.19,yaw:-1.841,role:'browse'},
   {x:145.856,z:-41.599,y:-.19,yaw:-1.934,role:'view',roller:-1},
   {x:146.651,z:-43.261,y:-.19,yaw:-1.318,role:'phone'},
   {x:152.967,z:-67.91,y:-.19,yaw:-1.667,role:'view',roller:true},
   {x:154.425,z:-68.879,y:-.19,yaw:-1.146,role:'phone'},
   {x:153.895,z:-61.551,y:-.19,yaw:-1.83,role:'browse'},
   {x:155.197,z:-57.732,y:-.19,yaw:0.605,role:'coffee'},
   {x:156.123,z:-56.37,y:-.19,yaw:-2.82,role:'view'},
   {x:151.66,z:-45.878,y:-.19,yaw:0.468,role:'phone'}
 ]
 window.Landmarks.penn={exteriorGuests,label:'Madison Square Garden',bins,phased:true,phaseMid:true,ignoreBins:bins,north:29,lon:-73.993438,lat:40.750504,w:706,depth:147,h:132,walls,walk,build}
})()
