'use strict'
// West 34th Street. Local drawing coordinates match penn.js, the streaming
// centre is shifted by (150, -115). Dimensions and elevations are metres.
;(()=>{
 const {sin,cos,abs,hypot,PI:pi,round,min,max,floor,ceil}=Math,half=pi/2,tau=2*pi,both=[-1,1]
 const bins=[1014387,1014384,1088970,1088971,1014385,1088205,1015191,
    1015217,1015218,1087308,1015193,1015192,1015214,1015211,1015209,1015208,1015207,1015206,1015205,1015203,1015201,1015200,
    1014407,1014408,1014406,1086701,1014402,1014401,1014398,1014392,1013561,1013547].map(String)
 const walls=[]
 const wall=(x,z,X,Z)=>walls.push([x,z,X,Z])
 // Open facade at both street portals. The footprint survey includes
 // two low wings, higher setback walls and a setback plaza on the west.
 wall(-24.06,-129.39,-14.8,-107.04);wall(-14.91,-133.97,21.92,-102.41)
 wall(21.66,-139.78,22.34,-96.45);wall(57.38,-139.78,58.42,-96.45)
 wall(58.19,-147.98,113.98,-88.5)
 const D=12.532,U=D+4.275
 for(let [z,w] of [[-139.78,39.94],[-96.46,31.83]]){
   wall(22,z-.225,w-1.405,z+.225);wall(w+1.405,z-.225,58.24,z+.225)
 }
 wall(35.74,-142.46,36.11,-139.74);wall(43.76,-142.46,44.13,-139.74)
 const colX=[22.61,34.17,45.73,57.29]
 for(let x of colX){
    wall(x-.56,-146.31,x+.56,-145.18)
    wall(x-.56,-91.99,x+.56,-90.84)
 }
 for(let x of [28.39,51.51])wall(x-5.303,-145.884,x+5.303,-143.846)
 for(let x of [25.46,54.47])wall(x-2.25,-139,x+2.25,-136.6)
 wall(22.2,-127.212,42.56,-110.28);wall(47.8,-127.24,57.58,-110.26)
 wall(42.46,-125.46,43.08,-111.51);wall(47.24,-125.46,47.88,-111.51)
 wall(31.97,-125.24,40.97,-120.31)
 wall(27.14,-108.12,37.24,-106.98)
 wall(33.365,-108.823,33.954,-108.096)
 wall(24.28,-102.55,28.56,-99.63)
 wall(46.23,-103.65,55.46,-99.24)
 // Stair and seating obstacles. The open transverse walk remains at x=45.
 wall(40.86,-129.33,51.25,-128.97);wall(40.86,-135.27,51.25,-134.86)
 wall(50.163,-135.31,50.49,-134.723)
 wall(50.128,-136.22,57.55,-135.65)
 wall(50.092,-136.22,50.49,-135.1)

 wall(55.9,-135.62,57.64,-129.33)
 wall(49.832,-129.32,57.58,-128.58)
 // The display fixture rows in the Target entrance hall.
 const TY=14.373,TX=354.616
 for(let s of both){
    wall(TX+3.25*s-.93,-144.58,TX+3.25*s+.93,-139.84)
    wall(TX+2.83*s-1.066,-138.281,TX+2.83*s+1.066,-136.873)
 }
 wall(349,-148.39,TX-1.45,-148.093);wall(TX+1.45,-148.39,392.58,-118.18)
 wall(348.81,-148.415,349.52,-118.171);wall(348.9,-135.345,392.58,-118.06)
 wall(325.76,-115.18,394.54,-88.46);wall(349.2,-118.33,394.55,-115.08)
 wall(-60.3,-143.53,-47.68,-135.37);wall(-60.3,-101.98,-47.68,-93.51)
 for(let z of [-143,-130,-116,-101])wall(118.061,z-3.7,121.91,z+3.7)
 for(let z of [-134.14,-107.25])wall(-41.04,z-2.145,-31.1,z+2.145)
 function block(u,v,y){
   let x=u+150,z=v-115
   if(z< -149||z> -88||x< -62||x>395)return false
   for(let i=0;i<walls.length;i++){
      const p=walls[i]
      if(x>=p[0]&&x<=p[2]&&z>=p[1]&&z<=p[3])return true
   }
   return false
 }
 const nsteps=25,dx=.35,rise=(U-D)/nsteps,start=41.117,end=start+nsteps*dx
 const stair=x=>D+rise*min(nsteps,max(0,ceil((x-start)/dx)))
 function walk(u,v){
    let x=u+150,z=v-115
    if(z< -149||z> -91)return null
    if(x>349&&x<360&&z>=-148.57&&z<=-135.24)return TY
    if(x<22.12||x>57.87)return null
    if(z>=-139.886&&z<=-96.333){
       if(x>=start&&z> -134.976&&z< -129.204)return stair(x)
       return D
    }
    if(abs(x-39.94)<4.112&&z< -139.78&&z>=-142.358)return D-.1505*min(4,max(0,ceil((-141.022-z)/.334)))
    if(abs(x-31.83)<4.016&&z> -96.46&&z<=-93.298)return D-.1505*min(4,max(0,ceil((z+94.634)/.334)))
    return null
 }
 const black=0x181a1b,ink=0x283138,coal=0x35383a,pale=0xe2dacc,cream=0xfaf2dc,white=0xfffdf3,
       red=0xbd1627,navy=0x122c50,blue=0x133c77,cyan=0x018bb0,brass=0xc99c58,silver=0xa9a9a5,
       dark=0x11171e,stone=0xb8b1a5,smoke=0x585750,orange=0xf28226,sage=0x3a5038,green=0x37744a
 const names=['PENN 1','OFFICE HOURS','THE LANDING','1 PENN PLAZA','BLUE RIBBON','Blue Bottle Coffee','LIFE TIME','THE PENN DISTRICT',
  'NEW YORK','WORKLIFE','GUEST SERVICES','01    —    14','15    —    28','29    —    43','44    —    55','LOBBY',
  'ANITA  GELATO','LOS TACOS No. 1','Roberta’s','ROOFTOP DINING','PENN STATION','DUANEreade','CVS  pharmacy','34 ST',
  'PRIMARK','crocs','SUBWAY','34th Street    1  2  3','Bourbon & Branch','DUNKIN’','JIMMY JOHN’S','421',
  'S E P H O R A','Foot Locker','112','SIX : 02','Order Pickup','Checkout','New & now','FOOD AND BEVERAGE DEPT.',
  'CITIBANK','AT&T','450','DSW','DESIGNER SHOE WAREHOUSE','planet fitness','Capital One','Chick-fil-A',
  '225','MADMAN','W 34','SKECHERS','S W A R O V S K I','FAMOUS FOOTWEAR','P A N D O R A','140',
  'THE NEW YORKER','TICK TOCK','D I N E R','TRATTORIA BIANCA','FIVE PENN PLAZA','PNC BANK','WELLS FARGO','NEW YORKER',
  'RETAIL','FIFTEEN','PENN','SEVENTH AVENUE','AVAILABLE','330','SPRING','PENN DISTRICT',
  'Office Hours','Coffee & Pastries','The Landing','The Coffee Bar','MUGS     /     TEA     /     COFFEE','COFFEE','FRESH','33RD STREET',...'NEW YORKER',
  'ROOFTOP BAR','PIZZA + PASTA','LA MAMMA DEL GELATO','A N I T A','ASADA      POLLO','ADOBADA      NOPAL']
 function materials(k,phase,texture,raster){
   const T=k.T,r=k.rng(19090330),C=new T.Color()
   const basic=(map,extra={})=>{
      const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,...extra})
      m.userData.noShadow=true
      return m
   }
   function tex(w,h,draw,tile=true){
      const m=texture(w,h,c=>draw(c,w,h),true)
      if(tile)m.wrapS=m.wrapT=T.RepeatWrapping
      return m
   }
   function speck(c,w,h,n){
      for(let start=0;start<n;start+=1600)phase(function patina(){
       for(let j=start;j<min(n,start+1600);j++){
          c.fillStyle=r()<.5?'#271e151b':'#fffaee29'
          c.fillRect(w*r(),h*r(),1+r()*4,.477+r()*1.23)
       }
       raster(c)
      })
   }

   const times=window.Landmarks?.timesPlaza,campaign=times?.primeCampaigns?.(k)
   // The 34th Street signs share one small page. The foreground products
   // reuse two original campaigns already decoded for Broadway.
   const northSigns=()=>tex(768,512,c=>{
      phase(function signPainting(){
         const type=(s,x,y,w,font,col='#f8f8f3')=>{
            c.fillStyle=col;c.font=font;c.fillText(s,x,y,w)
         }
         const disc=(x,y,r,col)=>{
            c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
         }
         c.textAlign='center';c.textBaseline='middle'
         c.fillStyle='#13191c';c.fillRect(0,0,768,512)
         c.fillStyle='#11686b';c.fillRect(0,0,432,432)
         disc(216,215,163,'#278482')
         type('DSW',216,228,318,'98px Georgia')
         type('D E S I G N E R   S H O E   W A R E H O U S E',216,474,397,'bold 22px Arial')
         c.fillStyle='#113e68';c.fillRect(432,0,336,336)
         type('LIFE TIME',600,159,294,'bold 49px Arial')
         type('P E N N   1',600,197,167,'bold 26px Arial')
         // Helvetica platform bar with the Seventh Avenue service bullets.
         c.fillStyle='#eeeef0';c.fillRect(439,345,322,2.3)
         type('34 St-Penn Station',539,380,196,'bold 26px Arial')
         for(let j=0;j<3;j++){
            const x=664+38*j
            c.fillStyle='#25525b';c.fillRect(x-16,363,32,32)
            type(String(j+1),x,380,24,'bold 23px Arial')
         }
         c.fillStyle='#32204b';c.fillRect(432,414,336,98)
         for(let j=0;j<12;j++){
            c.save();c.translate(485,462);c.rotate(j*pi/6)
            c.fillStyle='#f9c635';c.fillRect(-5,-41,10,14);c.restore()
         }
         disc(485,462,34,'#f9c635');disc(485,462,29,'#6b438b')
         type('pf',485,462,43,'bold 34px Arial','#ffe363')
         type('planet fitness',639,466,221,'bold 36px Arial')
         raster(c)
      })
      phase(function signsAfterDecode(){
         if(!campaign)return
         times.onCampaign(k,out.station.map,()=>{
            c.save()
            c.drawImage(campaign.img,1027,515,506,506,0,0,432,432)
            c.drawImage(campaign.img,1027,3,506,506,432,0,336,336)
            c.restore()
         })
      })
   },false)
   // The vertical pitch of each name is 64px. The bottom 192px hold
   // four different full-width kitchen walls, a plate and menu artwork.
   const pictures=window.CityCafeStrip?.(k),backgrounds=window.CityRetailWalls?.(k)
   function counterDetails(c){
      phase(function beforeOpening(){
         c.save()
         c.translate(0,768)
         // Full opaque backing even without an image decoder.
         for(let i=0;i<4;i++){
            const x=i*384
            c.fillStyle=['#7b4224','#d3af73','#473428','#bfa985'][i]
            c.fillRect(x,0,384,192)
            for(let j=0;j<4;j++){
               c.fillStyle='#2c2420';c.fillRect(x,39+j*47,384,9)
               for(let q=0;q<17;q++){
                  c.fillStyle=['#c43625','#d99c48','#968057','#c5ae88','#709446'][(q+j+i)%5]
                  c.fillRect(x+q*22+6,16+j*47,15,22)
               }
            }
         }
         c.fillStyle='#942816';c.fillRect(1536,0,192,192)
         c.fillStyle='#fff2df';c.font='900 41px Arial'
         c.fillText('TACOS',1632,75,159);c.fillText('No. 1',1632,123,149)
         c.restore();raster(c)
      })
      phase(function chalkboards(){
         c.save()
         c.translate(1728,768)
         c.textAlign='center';c.textBaseline='middle'
         for(let i=0;i<2;i++){
            c.fillStyle=i?'#15382e':'#fff8e4';c.fillRect(126*i,0,126,192)
            c.fillStyle=i?'#e8c795':'#8f2117'
            c.font=i?'bold italic 29px Georgia':'900 24px Arial'
            c.fillText(i?'Gelato':'LOS TACOS',126*i+63,24,109)
            c.fillRect(i*126+8,42,110,2)
            c.fillStyle=i?'#fff1cd':'#382122'
            const list=i?['PISTACCHIO','STRACCIATELLA','VANIGLIA','NOCCIOLA','CIOCCOLATO','FRAGOLA','LIMONE']:['TACO       5.75','QUESO       6.25','MULA       7.00','TOSTADA       5.75','ASADA       5.75','ADOBADA       5.75','HORCHATA       4.00']
            c.font=i?'14px Georgia':'bold 14px Arial'
            for(let j=0;j<list.length;j++)c.fillText(list[j],126*i+63,60+j*19,111)
         }
         c.translate(286,35)
         c.fillStyle='#d92716';c.beginPath();c.arc(0,0,31,0,tau);c.fill()
         c.strokeStyle='#fdeede';c.lineWidth=1.5;c.beginPath();c.arc(0,0,28,0,tau);c.stroke()
         c.fillStyle='#fff9e5';c.font='italic bold 23px Georgia'
         c.rotate(-.213);c.fillText('Cola',0,0,51)
         c.restore();raster(c)
      })
      phase(function kitchens(){
         pictures?.print(out.title.map,[[2,1536,768,192,192]])
         backgrounds?.print(out.title.map,[[2,0,768,384,192],[1,384,768,384,192],[5,768,768,384,192],[9,1152,768,384,192]])
      })
   }
   function entryGlass(){
      const glass=basic(null,{transparent:true,opacity:.16,depthWrite:false})
      glass.forceSinglePass=true
      glass.customProgramCacheKey=()=>'Penn plaza 33 casements 2'
      glass.onBeforeCompile=s=>{
         window.CityLocalGlass?.(k,s,true)
         const head='varying vec3 pNormal; varying vec3 pPosition; varying vec3 pSight;\n'
         s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            pPosition=(modelMatrix*vec4(position,1.)).xyz;
            pSight=(modelViewMatrix*vec4(position,1.)).xyz*mat3(viewMatrix);
            pNormal=mat3(modelMatrix)*normal;`)
         s.fragmentShader=head+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 eye=normalize(pSight),n=normalize(pNormal);
            if(dot(eye,n)>0.)n=-n;
            vec3 rr=reflect(eye,n);
            float slope=clamp(abs(dot(eye,n)),.013,1.);
            float sheen=pow(1.-slope,3.22);
            float up=smoothstep(.144,.732,rr.y);
            vec3 sky=mix(vec3(.104,.127,.153),vec3(.41,.532,.657),up),image=sky;
            #ifdef CITY_LOCAL_GLASS
            if(abs(n.y)<.204){
               vec2 proj=vec2(dot(rr.xz,vec2(n.z,-n.x)),rr.y)/max(.143,slope);
               image=mirrorVista(pPosition,n,proj,sky,sky,.967);
            }
            #endif
            diffuseColor.a=.18+.208*up+.446*sheen;
            outgoingLight=image*vec3(.85,.918,.931)+vec3(.017,.019,.016);
            #include <opaque_fragment>`)
      }
      return glass
   }
   const title=()=>tex(2048,960,c=>{
     c.save();c.scale(1,.8)
     c.textAlign='center';c.textBaseline='middle'
     for(let start=0;start<names.length;start+=6)phase(function lettering(){
      for(let i=start;i<min(start+6,names.length);i++){
       const s=names[i]
        let x=128+256*(i%8),y=40+80*floor(i/8)
        c.fillStyle='#fff'
        c.font=([18,47,72,73].includes(i)?'italic bold 65px Georgia':[4,24,32,43,52,54,60].includes(i)?'54px Georgia':[0,1,7,16,31,37,40,46,56].includes(i)?'57px Arial':'900 58px Arial')
        if(i===24)c.font='56px Arial'
        if(i===25)c.font='bold 77px Arial'
        if(i===93||i===92)c.font='58px Georgia'
        if(i<80||i>=90)c.fillText(s,x,y,247)
        else{c.save();c.translate(x,y);c.scale(4.275,1);c.fillText(s,0,0);c.restore()}
      }
      raster(c)
     })
     phase(function pitch(){c.restore()})
     counterDetails(c)
   },false)
   // Eight bays by eight floors in each swatch. Mullions and sunshades
   // at street level are separate solids. Upper office light is baked.
   const tower=()=>tex(1024,1024,c=>{
     for(let j=0;j<8;j++)phase(function towerFloor(){
      for(let i=0;i<8;i++){
        let x=i*128,y=j*128,v=r(),q=r()
        c.fillStyle='#20282e';c.fillRect(x,y,128,128)
        c.fillStyle='#38434a';c.fillRect(x+1,y+1,127,2)
        for(let a=0;a<2;a++){
           let u=x+a*64
           c.fillStyle=C.set([0x445863,0x304755,0x314553,0x47616a][floor(r()*4)]).getStyle()
           c.fillRect(u+4,y+6,59,91)
           c.fillStyle=q>.65?'#90a2a51f':'#1a1c2043'
           c.fillRect(u+5,y+6,58,4+floor(v*64))
           if(q<.47){
             c.fillStyle=q<.28?'#ffeaba':'#d2eeff'
             c.fillRect(u+8,y+18,49,2)
             c.fillRect(u+8,y+32,43,1.634)
           }
           c.fillStyle='#131b2282';c.fillRect(u+2,y+89,60,7)
           c.fillStyle='#7997a999';c.fillRect(u+2,y+4,1.5,122)
           c.fillStyle='#111b26';c.fillRect(u+59,y+2,5,124)
        }
        c.fillStyle='#b0bcc366';c.fillRect(x+1,y+98,126,1.764)
      }
      raster(c)
     })
   })
   const brick=()=>tex(1024,1024,c=>{
     for(let j=0;j<6;j++)phase(function brickFloor(){
      for(let i=0;i<6;i++){
         let x=i*1024/6,y=j*1024/6
         c.fillStyle='#f6e7d5';c.fillRect(x,y,171,171)
         for(let q=0;q<42;q++)for(let k=0;k<10;k++){
            c.fillStyle=r()<.5?'#77594517':'#29180516';c.fillRect(x+k*18,y+q*4,17,3.42)
         }
         c.fillStyle='#624e3f';c.fillRect(x+31,y+24,112,124)
         c.fillStyle='#293137';c.fillRect(x+34,y+27,106,117)
         for(let q=0;q<2;q++){
            let u=x+38+q*51,t=r()
            c.fillStyle=C.set(0x283d47).multiplyScalar(.83+t*.99).getStyle()
            c.fillRect(u,y+31,46,109)
            c.fillStyle=t<.16?'#f0cd8bcb':'#b9bab5a3';c.fillRect(u,y+31,46,t<.38?64*r():4)
            c.fillStyle='#191f20';c.fillRect(u,y+80,46,4)
         }
         c.fillStyle='#e0d6c5';c.fillRect(x+25,y+147,120,6)
         c.fillStyle='#544438';c.fillRect(x+25,y+153,120,4)
         c.fillStyle='#16151547';c.fillRect(x+31,y+22,111,7)
      }
      raster(c)
     })
     speck(c,1024,1024,33034)
   })
   const panel=()=>tex(1024,512,c=>{
      for(let i=0;i<4;i++)phase(function poster(){
        let x=i*256
        c.save();c.beginPath();c.rect(x,0,256,512);c.clip()
        c.fillStyle=['#225654','#da7d47','#44568c','#c1293e'][i];c.fillRect(x,0,256,512)
        for(let j=0;j<18;j++){
           c.fillStyle=i===1?'#fffaf227':i===3?'#f8ecec1d':'#36b7d41d'
           c.beginPath();c.arc(x+280*sin(i*2+j*.047),360+180*cos(j*.11),310-j*14,0,tau);c.fill()
        }
        c.fillStyle='#141219e0'
        c.beginPath();c.arc(x+147,136,45,0,tau);c.fill()
        c.beginPath();c.moveTo(x+64,528);c.lineTo(x+87,237);c.quadraticCurveTo(x+160,104,x+207,217);c.lineTo(x+286,551);c.closePath();c.fill()
        c.font='bold 44px Arial';c.fillStyle='#fff';c.fillText(['MIDTOWN','S P R I N G','STREET','NYC'][i],x+12,355,222)
        c.font='16px Arial';c.fillText('N E W   Y O R K',x+14,381)
        c.restore()
        raster(c)
      })
   },false)
   // Most of the vertical flutes are narrower than a pixel at the other
   // curb. Mip the pressings together and model just the folded sheet edges.
   const rain=()=>tex(256,256,c=>phase(function pressedAluminium(){
      const noise=k.rng(15034)
      for(let j=0;j<8;j++){
         const x=j*32
         c.fillStyle=j%2?'#1588a0':'#13839b';c.fillRect(x,0,32,256)
         c.fillStyle='#0d6e85';c.fillRect(x+2,0,8,256)
         c.fillStyle='#219bb0';c.fillRect(x+10,0,14,256)
         c.fillStyle='#47aab8';c.fillRect(x+10,0,2,256)
         c.fillStyle='#1b90aa';c.fillRect(x+24,0,3,256)
      }
      c.fillStyle='#084457';c.fillRect(0,0,256,1.15)
      c.fillStyle='#68adb4';c.fillRect(0,1.3,256,.84)
      for(let j=0;j<296;j++){
         c.fillStyle=noise()<.54?'#fffff812':'#202f3d10'
         c.fillRect(noise()*256,noise()*256,.272+1.724*noise(),.484+67*noise())
      }
      raster(c)
   }))
   const deck=()=>tex(512,512,c=>{
      phase(function platform(){
        c.fillStyle='#ae9378';c.fillRect(0,0,512,512)
        for(let y=0;y<8;y++)for(let x=0;x<5;x++){
          c.fillStyle=C.set(0xf9e4cb).multiplyScalar(.81+.18*r()).getStyle();c.fillRect(x*128-64*(y%2),y*64,127.56,63.55)
        }
        for(let i=0;i<1804;i++){
           c.fillStyle=r()<.5?'#45291b14':'#fffbe81a'
           c.fillRect(512*r(),512*r(),r()*63,.19+r()*.922)
        }
        raster(c)
      })
      speck(c,512,512,5002)
   })
   const market=()=>tex(512,256,c=>{
      phase(function marketStalls(){
        for(let j=0;j<5;j++){
          let y=51*j
          c.fillStyle='#66483a';c.fillRect(0,y,512,54)
          for(let x=0;x<512;x+=16){
             let h=25+16*r()
             c.fillStyle=['#e9cb95','#9a3852','#a2d8db','#ed725a','#fec046','#ddf0e2','#637a89'][floor(r()*7)]
             c.fillRect(x,y+43-h,15,h)
             c.fillStyle='#ffeeeaad';c.fillRect(x+2,y+45-h,11,7);c.fillRect(x+1,y+46-h,2,h-6)
             c.fillStyle='#44261886';c.fillRect(x+2,y+54-h,9,2);c.fillRect(x+11,y+55-h,3,h-15)
          }
          c.fillStyle='#ecdccc';c.fillRect(0,y+43,512,6);c.fillStyle='#c22622';for(let i=0;i<13;i++)c.fillRect(i*40,y+44,10,4)
        }
        raster(c)
      })
   })
   // Back-lit displays in the three storefront types. The optical depth
   // comes from a counter and individual glass bays in front of this strip.
   const rooms=()=>tex(1024,768,c=>{
      const fill=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
      for(let i=0;i<3;i++)phase(function interior(){
         let y=i*256
         let grad=c.createLinearGradient(0,y,0,y+256)
         grad.addColorStop(0,i===0?'#261712':'#3d362c')
         grad.addColorStop(.34,i===1?'#7ea5b1':'#ba8554')
         grad.addColorStop(.67,i===1?'#345462':'#976948')
         grad.addColorStop(1,'#231f20');fill(0,y,1024,256,grad)
         for(let j=0;j<44;j++)fill(j*24,y,2,256,'#20161644')
         for(let j=0;j<18;j++)fill(j*59+7,y+30,28,3,'#fff9bf')
         if(i===0){
            for(let j=0;j<8;j++){
               let x=3+j*128
               fill(x,y+54,121,53,j%3===1?'#c73f22':'#1a1e1e')
               for(let p=0;p<4;p++){
                  fill(x+11,y+66+11*p,45+39*r(),3,'#faf0c3')
                  fill(x+94,y+66+11*p,18,2,'#faf0c3')
               }
               if(j%2)fill(x,y+128,114,47,'#515859')
               for(let n=0;n<6;n++)fill(x+17*n,y+154-r()*16,12,25,r()<.5?'#e3c79a':'#9b452a')
               fill(x,y+172,128,8,'#eddbcb')
               fill(x,y+181,128,37,'#995232')
               for(let n=0;n<28;n++)fill(x+4*n,y+181,1,37,'#4b261e')
            }
            for(let j=0;j<6;j++){
               let x=78+166*j
               fill(x,y,2,52,'#231f19')
               c.fillStyle='#161515';c.beginPath();c.arc(x,y+60,20,pi,tau);c.fill()
               fill(x-17,y+60,34,3,'#ffebb9')
            }
         }
         if(i===1){
            for(let j=0;j<9;j++){
               let x=15+114*j
               fill(x,y+62,107,103,j%3?'#3e5563':'#93a6a5')
               fill(x+2,y+63,103,7,'#edeee5')
               fill(x+42,y+63,2,97,'#1a1f1f')
               fill(x+12,y+127,55,19,'#1f292f')
               fill(x+3,y+148,94,26,'#896549')
               fill(x+7,y+145,93,5,'#f9f3e9')
               fill(x+69,y+157,35,32,'#27282b')
            }
         }
         if(i===2){
            for(let j=0;j<16;j++){
               let x=j*65
               fill(x,y+51,59,81,j%2?'#d3c6ac':'#43332e')
               for(let h=0;h<3;h++)fill(x,y+65+25*h,59,3,'#f3dfbf')
               fill(x,y+157,64,4,'#d7c3aa')
               for(let n=0;n<9;n++){
                 fill(x+7*n,y+168,7,24+r()*28,['#6c7893','#d3cfbd','#20252b','#a56c3a','#c59778'][floor(r()*5)])
                 fill(x+7*n,y+157,1.3,12,'#27231c')
               }
            }
         }
         for(let j=0;j<6;j++)fill(j*191,y,9,256,'#231e1e55')
        raster(c)
      })
      speck(c,1024,768,5461)
   })
   const led=()=>tex(512,256,c=>{
     // Raster the 2px LED cells in one write. Same sRGB rounding as
     // Color.getStyle, without 65,536 CSS parses and canvas commands.
     const pixels=c.createImageData(512,256),bytes=pixels.data
     let row=0
     function strip(){
       const stop=row+16
       for(let i=row;i<stop;i++)for(let j=0;j<512;j+=2){
         const a=.5+.5*sin(j*.019+i*.038+2*sin(i*.054-j*.012)),b=.5+.5*cos(i*.057-j*.022)
         const rgb=C.setRGB(.034+.31*b*b,.069+.46*a,.144+.636*a*a).getHex(),p=4*(512*i+j)
         bytes[p]=bytes[p+4]=rgb>>>16
         bytes[p+1]=bytes[p+5]=(rgb>>>8)&255
         bytes[p+2]=bytes[p+6]=rgb&255
         bytes[p+3]=bytes[p+7]=255
       }
       row=stop
       if(stop===256)c.putImageData(pixels,0,0)
     }
     for(let i=0;i<16;i++)phase(strip)
   })
   const leaf=()=>tex(256,256,c=>phase(function foliage(){
      for(let j=0;j<480;j++){
         let x=128+106*cos(j*.53)*sqrt0(r()),y=128+103*sin(j*1.18)*sqrt0(r())
         if((x-128)**2+(y-128)**2>120**2)continue
         c.fillStyle=C.set(0x87a656).multiplyScalar(.21+.73*r()+.16*(256-y)/256).getStyle()
         c.beginPath();c.ellipse(x,y,4+3*r(),7+6*r(),tau*r(),0,tau);c.fill()
      }
      function sqrt0(v){return Math.sqrt(v)}
   }),false)
   function paving(map){
   const marble=basic(map)
   marble.onBeforeCompile=s=>{
     s.fragmentShader='varying vec3 pp;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 d=(cameraPosition.xz-pp.xz);
       vec2 off=pp.xz+vec2(960.997216,3091.081998);
       vec2 xp=vec2(.9980321,-.0627054),zp=vec2(.0627054,.9980321);
       vec2 p=vec2(dot(xp,off),dot(zp,off))+vec2(150.,-115.);
       vec2 r=p-vec2(dot(xp,d),dot(zp,d))*1.31/max(.5,cameraPosition.y-pp.y);
       float q=abs(mod(r.x-22.61,11.56)-5.78);
       float doors=exp(-.021*pow(abs(r.y+140.),2.))*smoothstep(.34,.98,5.78-q);
       float ceiling=.76*exp(-.17*pow(abs(r.y+128.3),2.));
       float edge=smoothstep(0.,2.4,min(abs(p.y+139.78),abs(p.y+96.46)));
       diffuseColor.rgb*=.63+.19*edge;
       diffuseColor.rgb+=vec3(.291,.353,.395)*doors+vec3(.42,.288,.131)*ceiling;
     `)
     s.vertexShader='varying vec3 pp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       pp=(modelMatrix*vec4(position,1.)).xyz;`)
   }
   return marble
   }
   // Preserve atlas paint order, including the single seeded random
   // stream. A cancelled job must never publish a partial material set.
   const out={}
   const paint=[
     function lettering(){out.title=basic(title(),{alphaTest:.33});out.entry=entryGlass()},
     function windows(){
        out.tower=new T.MeshStandardMaterial({map:tower(),roughness:.34,metalness:.15,vertexColors:true})
        // PENN 1's old two-light office bays have a 1.53 m pitch. Use the
        // dark metal curtain, with separate shades and ceiling reflections.
        out.office=window.CityParkCurtain?.(k,1)
     },
     function masonry(){out.brick=new T.MeshStandardMaterial({map:brick(),roughness:.79,vertexColors:true})},
     function posters(){
        out.flute=new T.MeshStandardMaterial({map:rain(),metalness:.172,roughness:.437})
        out.retail=backgrounds
        out.campaign=window.CityFashionStrip?.(k)
        if(out.campaign)out.paper=out.campaign.lightbox()
        else out.paper=basic(panel())
     },
     function concourse(){const floor=deck();out.deck=paving(floor);out.oak=basic(floor)},
     function stock(){out.stock=basic(market())},
     function interiors(){out.rooms=basic(rooms())},
     function display(){out.led=basic(led())},
     function station(){out.station=basic(northSigns())},
     function foliage(){out.leaf=basic(leaf(),{alphaTest:.404});out.lit=basic(null)}
   ]
   for(const step of paint)phase(step)
   return out
 }
 function build(k,b,lod=0){
   const {T,box:B,group:G,plane:F,rod:R}=k,near=!lod,far=lod>=2,mat=(name,c)=>far?c:k.finish(name)
   if(!far&&!k.shared.pennWalk)return k.sharedSheets('pennWalk',materials,()=>build(k,b,lod))
   const height=(x,z)=>k.height?.(b.x+(x-150)*cos(b.ry)+(z+115)*sin(b.ry),b.z-(x-150)*sin(b.ry)+(z+115)*cos(b.ry))||11.93
   const blackGlass=mat('smoke',0x243542),glass=mat('glass',0x395263),clear=mat('shopglass',0x486576),ash=mat('ashlar',stone)
   const m=far?{}:k.shared.pennWalk,r=k.rng(19090330),M=new T.Matrix4(),C=new T.Color()
   const Q=new T.PlaneGeometry(),jewel=new T.IcosahedronGeometry(1,0)
   Q.setIndex([0,1,2,0,2,3]);Q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function quad(a,b,c,d,col,MAT,U=1,Y=1,u=0,v=0,right=v){
      const A=Q.attributes
      C.set(col)
      for(let j=0;j<4;j++){
         A.position.setXYZ(j,...[a,b,c,d][j])
         const f=[a,b,c,d][j][3]??1
         A.color.setXYZ(j,C.r*f,C.g*f,C.b*f)
      }
      A.uv.array.set([u,v,U,right,U,Y,u,Y]);Q.computeVertexNormals()
      k.add(Q,MAT||col)
   }
   const tile=(x,y,z,w,h,col,M,u=0,v=0,U=w/5.418,H=h/4.336)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,M,U,H,u,v)

   function sign(i,x,y,z,w,h,c=white){
      if(far)return
      const u=(i%8)/8,v=1-(floor(i/8)+1)/15
      tile(x,y,z,w,h,c,m.title,u+.0006,v+.001,u+.1244,v+.0656)
   }
   function board(index,x,y,z,w,h){
      const [u,v,U,V]=[[0,0,432,432],[432,0,768,336],[432,336,768,414],[432,414,768,512],[0,432,432,512]][index]
      tile(x,y,z,w,h,white,m.station,(u+1.5)/768,1-(V-1.5)/512,(U-1.5)/768,1-(v+1.5)/512)
   }
   function print(i,x,y,z,w,h){
      if(far)return
      if(m.campaign)return tile(x,y,z,w,h,white,m.paper,...m.campaign.uv([1,2,0,3,4,5][i],w/h))
      const j=i%4
      tile(x,y,z,w,h,white,m.paper,j*.25+.001,.001,(j+1)*.25-.001,.999)
   }
   const face=(x,y,z,w,h,c)=>tile(x,y,z,w,h,c,m.lit)
   const floorTile=(x,y,z,w,d,c,map=m.oak)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,map,w/4.16,d/4.12)
   const put=(g,x,y,z,c)=>{k.add(g,c,M.makeTranslation(x,y,z));g.dispose()}
   const gem=(x,y,z,w,h,d,c)=>k.add(jewel,c,M.makeScale(w,h,d).setPosition(x,y,z))
   const beam=([x,y,z],[a,b,c],w,d,C)=>B((x+a)/2,(y+b)/2,(z+c)/2,hypot(a-x,b-y,c-z),w,d,C,Math.atan2(z-c,a-x),0,Math.atan2(b-y,hypot(a-x,c-z)))
   function arch(x,y,z,W,H,d,color,t=16){
      let p=[x+W,y,z]
      for(let j=1;j<=t;j++){
        const a=j*pi/t,q=[x+W*cos(a),y+H*sin(a),z]
        beam(p,q,d,d,color);p=q
      }
   }
   const line=(x,y,z,w,h,d)=>B(x,y,z,w,h,d,m.lit)
   const rect=(x,z,X,Z,base,top,c)=>B((x+X)/2,(base+top)/2,(z+Z)/2,X-x,top-base,Z-z,c)
   const plaque=(i,x,y,z,w,h,c,f=white)=>{B(x,y,z,w,h,.192,c);sign(i,x,y,z+.103,w*.862,h*.884,f)}
   function planter(x,y,z,w,d,tree=false){
      B(x,y+.174,z,w,1.072,d,ash)
      if(!near)return
      B(x,y+.71,z,w-.192,.065,d-.192,0x342a1f)
      B(x,y+.676,z,w+.112,.118,d+.126,stone)
      for(let i=0;i<14;i++){
         const X=x+(w-.77)*(r()-.5),Y=y+.803+r()*.224,Z=z+(d-.732)*(r()-.5),H=.61+.377*r(),C=r()<.6?0x9cb286:0xf1eac9
         for(let j=0;j<3;j++)G(X,Y,Z,i*2.4+j*pi/3,()=>tile(0,0,0,1.172,H,C,m.leaf,0,0,1,1))
      }
      for(let j=0;j<ceil(w/.54);j++)for(let s of both)G(x-w/2+.38+j*.504,y+.876,z+s*(d*.5-.39),sin(2.37*j+s)*.493,()=>{
         tile(0,0,0,.922,.61+.131*cos(j+s),0xabc19e,m.leaf,0,0,1,1)
      })
      if(tree){
         R(x,y+.643,z,x+.065,y+3.663,z,.068,0x584337,6)
         for(let i=0;i<6;i++){
           let t=i*tau/6,X=x+.754*cos(t),Z=z+.77*sin(t),Y=y+2.97+.92*r()
           R(x,y+1.694,z,X,Y,Z,.031,0x534438,5)
           for(let j=0;j<3;j++)G(X,Y,Z,t+j*pi/3,()=>tile(0,0,0,2.023,2.041,cream,m.leaf,0,0,1,1))
         }
         for(let j=0;j<4;j++)G(x,y+4.067,z,j*pi/4,()=>tile(0,0,0,2.074,2.572,cream,m.leaf,0,0,1,1))
      }
   }
   // Procedural curtain-wall atlas over real setbacks. Keep near solids
   // at the low levels, but one face per plane at upper-window scale.
   function tower(x,z,X,Z,y,h,col,office=false,exposed=15,rib=false){
      rect(x,z,X,Z,y,h,col)
      if(far)return
      const tall=h-y
      for(let [i,a,u,v,w] of [[1,pi,(x+X)/2,z,X-x],[2,0,(x+X)/2,Z,X-x],[4,half,X,(z+Z)/2,Z-z],[8,-half,x,(z+Z)/2,Z-z]]){
        if(!(exposed&i))continue
        G(u,y,v,a,()=>{
           const n=max(1,round(w/(office?3.057:3.21))),l=max(1,round(tall/(office?3.814:3.689))),bw=(w-.262)/n,dh=tall/l
           if(office&&m.office)tile(0,tall/2,.087,w-.231,tall-.085,white,m.office,0,0,n/4,l/8)
           else tile(0,tall/2,.087,w-.231,tall-.085,office?0xffffff:col,office?m.tower:m.brick,0,0,n/(office?8:6),l/(office?8:6))
           if(near&&rib){
              for(let j=0;j<=n;j++){
                 const x=(j-n/2)*bw
                 B(x,tall/2,.117,office?.122:.364,tall-.08,.313,office?ink:col)
                 if(office)B(x+bw*.5,tall/2,.098,.053,tall-.075,.135,ink)
              }
              for(let f=0;f<l;f++)B(0,(f+.15)*dh,.128,w-.117,.18,.171,office?ink:col)
           }
        })
      }
   }
   function front(x,z,a,w,id,c=black,h=4.9,opts={}){
      const {hi=height(x,z),paper,offset=0,farColor=ink}=opts
      G(x,hi,z,a,()=>shop(w,id,c,h,paper,offset,farColor))
   }
   function shop(w,id,c=black,h=4.9,paper,offset=0,farColor=ink){
      B(0,h/2-.24,-.118,w-.037,h+.54,.253,far?farColor:blackGlass)
      if(far)return
      const band=h*.215
      B(0,h-band*.5,.197,w-.069,band,.192,c)
      if(id!==24&&id!==25)sign(id,0,h-band*.5,.302,min(w*.828,max(1.916,names[id].length*band*.508)),band*.83)
      if(!near)return
      const n=max(2,round((w-2.51)/2.365)),bw=(w-2.504)/n,L=round(n/2)
      const food=[1,4,5,28,29,30,47,49,57,58,59].includes(id)
      const retail=[24,25,32,33,43,44,51,52,53,54].includes(id)
      const type=food?0:retail?2:1
      // One surveyed lease, one continuous room. Windows, doors and fanlight
      // share the same register and aisle layout from every approach.
      const j=({1:37,4:21,5:15,21:4,22:4,28:18,29:34,30:11,47:20,49:9,57:21,58:21,59:17})[id]
         ??(retail?[1,25,33][id%3]:12)
      const room={x:offset,w:w-.046,h:h*.77,j,seed:round(w*700)+id*1273,entrySide:0}
      const bay=(x,y,z,w,H,lo=0)=>window.CityShopDepth?.bay?.(k,x,y,z,w,H,room,lo)
      for(let i=0;i<n;i++){
         let x=-w/2+(i+.5)*bw+(i>=L?2.504:0)
         const U=(i%4)/4,V=1-(type+1)/3
         const depth=bay(x,h*.386,.037,bw-.028,h*.769)
         if(!depth)tile(x,h*.386,.037,bw-.028,h*.769,0xe6ded5,m.rooms,U,V+.001,U+.25,V+.331)
         let display=false
         if(retail&&paper!==undefined&&i%4===1&&id!==25){
            const H=h*.48,W=bw-.333
            B(x,h*.397,.078,W+.094,H+.105,.047,ink)
            print((paper+i+2)%6,x,h*.397,.118,W,H)
            for(let s of both)B(x+s*W*.354,h*.7,.064,.015,h*.132,.022,steelTone)
            display=true
         }
         else if(!depth&&(id===21||id===22))tile(x,h*.342,.076,bw-.146,h*.57,pale,m.stock,0,0,bw*.4,1)
         else if((id===20||id===26)&&i%3===0){
            face(x,h*.452,.097,bw-.197,h*.258,ink)
            sign(id,x,h*.486,.112,bw-.364,.462)
            face(x,h*.377,.119,bw-.286,.059,red)
            display=true
         }
         if(!depth||display)F(x,h*.379,.237,bw-.082,h*.728,m.entry)
         B(x-bw*.5,h*.39,.164,.086,h*.804,.226,ink)
      }
      const u=-w/2+L*bw
      for(let s of both){
         B(u+s*1.226,h*.39,.164,.104,h*.808,.217,ink)
         B(u+s*.066,1.541,.086,.048,3.101,.117,silver)
         B(u+s*.214,1.313,.219,.036,.782,.065,silver)
         B(s*(w/2-.052),h*.381,.158,.139,h*.825,.291,coal)
      }
      const high=h*.77
      if(bay(u,1.524,.046,2.411,3.048)){
         if(high>3.208)bay(u,(3.127+high)*.5,.047,2.419,high-3.127,3.127)
         for(let s of both)for(let y of [.976,1.647])B(u+s*.214,y,.172,.057,.045,.112,silver)
         for(let y of [1.066,1.143])B(u,y,.101,2.309,.021,.027,0xacb4ae)
      }else F(u,1.525,.092,2.384,3.036,clear)
      B(u,3.102,.147,2.412,.071,.216,silver)
      B(0,.087,.108,w-.096,.205,.286,coal)
      B(0,h-band-.04,.317,w-.073,.085,.358,coal)
      B(0,h-band-.102,.427,w-.264,.024,.055,m.lit)
   }
   // Leave the existing open passage between the jambs. Two fixed revolving-door
   // assemblies flank the walk-in opening within the solid side panels.
   const steelTone=0x888780
   function revolving(side){
      const rho=1.011,center=side*2.682
      G(center,0,.035,0,()=>{
         put(new T.CylinderGeometry(1.14,1.141,.207,24),0,3.004,0,silver)
         put(new T.CylinderGeometry(1.096,1.096,.042,24),0,2.889,0,ink)
         put(new T.CylinderGeometry(1.092,1.092,.066,24),0,.034,0,coal)
         R(0,.05,0,0,2.937,0,.081,steelTone,8)
         for(let i=0;i<3;i++){
            const a=2*pi*i/3+side*.462
            G(0,0,0,a,()=>{
               tile(.535,1.464,0,.93,2.704,pale,m.entry)
               B(.986,1.47,0,.043,2.739,.035,silver)
               B(.533,.147,0,.921,.148,.071,steelTone)
               B(.531,2.808,0,.935,.067,.086,coal)
               for(let j of both)B(.599,1.024,j*.077,.68,.045,.044,silver)
            })
         }
         const at=(r,a,y)=>[r*sin(a),y,r*cos(a)]
         for(let d of both){
            for(let j=0;j<7;j++){
               const a=d*(.79+j*.223),b=d*(.79+(j+1)*.223)
               quad(at(rho,a,.053),at(rho,b,.053),at(rho,b,2.898),at(rho,a,2.898),white,m.entry)
               for(let y of [.137,2.773])beam(at(rho,a,y),at(rho,b,y),.069,.054,steelTone)
               beam(at(rho+.033,a,1.217),at(rho+.033,b,1.217),.019,.016,cream)
               if(j%3===0)B(rho*sin(a),1.466,rho*cos(a),.044,2.811,.044,silver)
            }
         }
         for(let j=-2;j<=2;j++)line(.36*j,2.858,.407,.124,.018,.095)
      })
   }
   function doorHead(d){
      // A mat inset in the top tread, with satin walking strips.
      B(0,.028,.539,2.773,.054,.981,ink)
      for(let i=-6;i<=6;i++)B(0,.058,.531+i*.069,2.616,.01,.021,smoke)
      B(0,3.312,.693,7.922,.184,1.095,ink)
      B(0,3.316,1.224,7.903,.084,.066,steelTone)
      B(0,3.435,.498,7.773,.047,1.12,silver)
      for(let j=-4;j<=4;j++)line(.819*j,3.212,1.023,.478,.023,.079)
      for(let s of both){
         B(s*1.574,1.628,.101,.137,3.24,.241,ink)
         B(s*1.49,1.592,.184,.034,3.148,.058,brass)
         B(s*1.568,1.253,.346,.214,.353,.094,coal)
         line(s*1.568,1.374,.402,.116,.032,.013)
         sign(15,s*1.562,1.162,.404,.144,.058,white)
         const x=2.677*s
         B(x,3.808,.082,1.717,.647,.168,ink)
         sign(s<0?1:2,x,3.832,.184,1.554,.305,cream)
         for(let i=0;i<(d>0&&s<0?2:5);i++){
            const q=d>0?.002:.013
            B(s*(4.004+i*2.653),3.257,.142+q,2.51,.044,.039,0x4c5359)
         }
      }
      for(let j=-2;j<=2;j++)line(1.361*j,3.192,.806,.71,.025,.064)
   }
   function floweringBed(x,y,z,w,d){
      const rng=k.rng(35733+round(139*x))
      // Tufts follow the exposed face of the long planter. The flower
      // heads and their stems share a small cut of the existing leaf map.
      for(let s of both){
        B(x,y+.258,z+s*(d/2+.006),w+.026,.626,.019,0xa39887)
        B(x,y+.134,z+s*(d/2+.013),w-.046,.067,.032,0x504943)
        B(x,y+.601,z+s*(d/2+.022),w+.009,.057,.053,0x706354)
        B(x,y+.723,z+s*(d/2+.076),w+.193,.128,.142,pale)
        for(let j=1;j<7;j++){
           const X=x+w*(j/7-.5)
           B(X,y+.368,z+s*(d/2+.025),.022,.482,.017,0x716858)
        }
      }
      for(let i=0;i<44;i++){
        const u=x+(rng()-.5)*(w-.526),v=z-.801+rng()*.463
        const h=y+1.019+rng()*.481+.094*sin(i*.54),a=i*1.724
        for(let j=-1;j<=1;j++){
           const t=a+j*1.63,l=.133+rng()*.167
           const p=[u+l*cos(t),h-.102+rng()*.092,v+l*sin(t)]
           quad([u-.036,y+.76,v],[u+.031,y+.76,v],p,[p[0]-.008,p[1],p[2]+.011],
             [0x496927,0x63813d,0x647739][i%3],m.lit)
        }
        for(let j=0;j<3;j++){
           const t=a+j*2.094,r=.063+rng()*.041
           const X=u+r*cos(t),Y=h+.031*rng(),Z=v+r*sin(t)
           const c=[0xebb74d,0xfae4b4,0xd66054,0x9469b5,0xd6899c][(i/5|0)%5]
           for(let p=0;p<3;p++){
              const g=t+p*2.094,a=cos(g)*.039,b=sin(g)*.039
              quad([X,Y-.021,Z],[X+a-b*.723,Y+.018,Z+b+a*.723],[X+a*1.368,Y+.037,Z+b*1.368],
                [X+a+b*.639,Y+.018,Z+b-a*.639],c,m.lit)
           }
        }
      }
   }
   function entry(x,z,d){
     // d is -1 at 34th and +1 at Plaza 33.
     G(x,D,z,d>0?0:pi,()=>{
       let w=d>0?3.994:4.1,t=d>0?1.826:1.242
       for(let j=0;j<4;j++){
          B(0,-.495-j*.1505,t+j*.334+.167,w*2,.69,.334,coal)
          B(0,-.144-j*.1505,t+j*.334+.334,w*2-.011,.021,.017,silver)
       }
       B(0,-.485,t/2,w*2,.97,t,coal)
       for(let s of both){
          let q=s*(w-.216)
          R(q,0,.432,q,.974,.432,.031,silver)
          R(q,.974,.432,q,.974,t,.033,silver)
          R(q,.974,t,q,.401,t+1.356,.033,silver)
          R(q,-.551,t+1.319,q,.427,t+1.319,.032,silver)
       }
       for(let side of both){
          const w=(side<0)===(d>0)?x-22.2:57.79-x
          let count=round((w-3.846)/1.734)
          const edge=side*(w+3.846)/2
          tile(edge,4.743,.018,w-3.846,9.49,white,m.entry)
          tile(side*2.678,6.332,.017,2.297,6.356,white,m.entry)
          for(let j=0;j<=count;j++){
             const X=side*(3.846+j*(w-3.846)/count)
             B(X,4.716,.008,.092,9.558,.209,ink)
             B(X-.024,4.763,.116,.021,9.392,.022,0x52565b)
          }
          B(edge,.092,0,w-3.846,.192,.24,coal)
          B(side*1.494,6.342,.014,.099,6.349,.235,ink)
          for(let y of [.178,1.132,1.218])B(edge,y,.057,w-3.885,.017,.026,0x9e9d93)
          revolving(side)
       }
       B((39.964-x)*d,3.256,.004,35.493,.179,.286,ink)
       plaque(0,0,3.872,.104,3.622,.939,black,0xffe8b3)
       tile(0,6.965,0,2.97,5.122,white,m.entry)
       doorHead(d)
     })
   }
   function lobby(){
      // An open floor through the core, not a 2D door overlay.
      if(!near){rect(21.694,-139.78,58.11,-96.45,10.82,D+10.92,far?coal:glass);return}
      rect(21.614,-139.78,22.215,-96.45,10.22,D+11.1,ash)
      rect(57.654,-139.78,58.294,-96.45,10.21,D+11.12,ash)
      rect(22.18,-139.783,57.733,-96.45,10.83,D-.011,coal)
      floorTile(39.968,D,-118.12,35.674,43.343,pale,m.deck)
      entry(39.94,-139.78,-1);entry(31.83,-96.46,1)
      for(let [x,z] of [[25.46,-137.8],[54.47,-137.8],[26.44,-101.12]])planter(x,D,z,4.438,2.154,true)
      B(39.947,D+9.652,-118.12,35.718,.51,43.338,black)
      for(let j=0;j<7;j++){
         let x=23.117+5.567*j
         B(x,D+9.158,-118.12,.488,.616,43.299,ink)
         if(j<6)for(let z of [-134.215,-102.364]){
            B(x+2.777,D+9.302,z,5.143,.192,10.723,0x604638)
            for(let i=-5;i<=5;i++)B(x+2.777+i*.449,D+9.164,z,.211,.138,10.674,0xa67547)
            line(x+2.541,D+9.011,z,.061,.044,10.618)
         }
         for(let f of [-138.172,-135.219,-132.217,-129.278,-108.319,-104.273,-100.624,-98.11])
            line(x+.113,D+8.821,f,.111,.046,.113)
      }
      for(let z of [-136.49,-128.32,-109.61,-101.14]){
         for(let x of [23.32,56.57]){
            B(x,D+4.631,z,1.336,9.303,1.307,ink)
            B(x,D+4.631,z-.667,1.239,9.293,.032,coal)
         }
      }
      G(22.256,D,-132.423,half,()=>{
         B(0,4.368,0,9.724,8.793,.165,ink)
         tile(0,4.338,.092,9.425,8.108,0xf6d5a6,m.rooms,0,.668,1,.996)
         for(let i=-2;i<=2;i++)B(i*1.84,4.387,.117,.102,8.739,.165,coal)
         plaque(1,0,3.717,.297,8.762,.942,ink)
      })
      // Two elevator cores around the pedestrian route and oak soffits.
      for(let [x,X] of [[22.236,42.421],[47.916,57.714]]){
         rect(x,-127.182,X,-110.29,D,D+9.644,ash)
         for(let side of both){
            let W=X-x+.4,z=side<0?-127.18:-110.292
            G((x+X)/2,D,z,side<0?pi:0,()=>{
               B(0,4.161,1.21,W,.76,2.73,0x93592f)
               B(0,3.717,1.114,W-.141,.113,2.423,m.lit)
               for(let j=0;j<23;j++)B(0,3.614,.056+.107*j,W-.278,.139,.066,0xb1713e)
               tile(0,2.001,.027,W-.499,3.973,cream,m.oak)
               for(let j=0;j<floor(W/4.98);j++){
                 let u=(j+.5-floor(W/4.98)/2)*4.642
                 B(u,1.514,.087,2.376,3.042,.088,black)
                 B(u,1.444,.192,.024,2.84,.026,coal)
                 for(let t of both)B(u+t*.562,1.444,.149,1.102,2.888,.063,silver)
                 sign(11+j%4,u,3.321,.084,1.774,.339,black)
                 B(u+1.353,1.446,.092,.139,.45,.073,coal)
               }
               B(0,4.434,2.427,W-.044,.782,.476,0xc18750)
               tile(0,4.434,2.675,W-.056,.767,0xc59166,m.oak)
               tile(0,6.776,0,W-.532,3.548,0xbda08b,m.rooms,0,.335,W/15,.665)
               for(let i=1;i<W;i+=2)B(i-W/2,6.912,.024,.082,4.234,.091,black)
               B(0,4.886,2.384,W-.044,.059,.059,black)
               F(0,5.367,2.387,W-.08,1.102,clear)
            })
         }
      }
      for(let s of both){
        for(let i=0;i<6;i++){
           let x=45.196+s*2.452,z=-124.729+i*2.567
           B(x,D+1.863,z,.121,3.731,2.541,i%2?0x99735a:0x8f6a4b)
           line(x-s*.108,D+1.762,z-1.001,.039,3.286,.04)
        }
      }
      B(45.195,D+3.967,-118.721,5.755,.332,17.166,coal)
      for(let s of both)G(45.195,D,-118.721+s*8.627,s>0?0:pi,()=>{
         B(0,6.719,0,5.338,5.44,.115,ink)
         tile(0,6.487,.073,5.168,4.666,stone,m.rooms,0,.335,.555,.665)
         for(let j of [-1,0,1])B(1.711*j,6.541,.129,.072,5.08,.169,black)
      })
      for(let i=0;i<12;i++)line(45.173,D+3.79,-126.637+1.42*i,3.711,.073,.059)
   }
   function socialStair(){
      if(!near)return
      // Existing near group owns these seats. All positions are within
      // the built-in seating or staff side of the counter, off the aisle.
      function occupant(x,y,z,a,role,seat=0,talk=true){
        if(!k.frame||!k.parent?.userData)return
        const f=k.frame().elements,queue=k.parent.userData.diners??=[]
        queue.push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],Math.atan2(f[8],f[10])+a,
          f[13]+y,seat,false,.157,talk,role])
      }
      // Ascending illuminated risers, framed video wall and upper seating.
      for(let i=0;i<nsteps;i++){
        let x=start+i*dx,y=D+(i+1)*rise
        B(x+dx*.5,y-.197,-132.091,dx,.394,5.682,stone)
        G(x-.012,y-.083,-132.092,-half,()=>{
           let v=i/nsteps
           tile(0,0,0,5.616,.146,white,m.led,0,v,1,v+1/nsteps)
        })
      }
      B(53.73,U-.34,-132.079,7.756,.678,6.128,0x9e6646)
      floorTile(53.745,U,-132.084,7.79,6.168,0xbe7f4d)
      for(let s of both){
         let z=-132.073+2.761*s
         R(start,D+.896,z,end,U+.896,z,.04,brass)
         R(end,U+.896,z,55.87,U+.896,z,.039,brass)
         for(let i of [0,5,10,15,20,25])R(start+i*dx,D+i*rise,z,start+i*dx,D+.902+i*rise,z,.032,ink,6)
         for(let x of [51.24,53.14,55.79])R(x,U,z,x,U+.909,z,.031,ink,6)
         B(53.671,U+.223,z,7.511,.442,.117,coal)
      }
      B(45.619,D+6.417,-135.187,10.112,5.627,.323,ink)
      face(45.486,D+6.58,-135.014,9.223,4.85,0x152d3b)
      tile(42.894,D+6.58,-134.993,3.643,4.838,white,m.led,0,0,.739,1)
      sign(7,47.362,D+6.934,-134.989,4.579,.918)
      sign(1,47.316,D+6.182,-134.988,3.483,.456,0xd9ad79)
      G(57.348,U,-132.076,-half,()=>{
          B(0,1.88,-.212,6.154,3.751,.338,black)
          for(let j=0;j<3;j++){
             const y=.349+j*.392,z=1.067-j*.464
             B(0,y*.5,z,5.513,y,.481,stone)
             B(0,y-.047,z+.243,5.493,.053,.018,brass)
             for(let t=-2;t<=2;t++)B(t*1.082,y+.041,z,1.019,.087,.448,navy)
          }
          occupant(-1.082,0,1.036,.093,null,.433)
          occupant(0,0,1.033,-.171,null,.433)
          occupant(1.082,.392,.585,-.088,null,.433,false)
          plaque(2,0,2.524,.048,4.667,.826,black,0xffdf97)
      })
      for(let t of both){
         const z=-132.098+t*2.887
         beam([start,D-.108,z],[end,U-.116,z],.223,.146,ink)
         beam([start,D-.225,z],[end,U-.231,z],.073,.156,m.lit)
         beam([start,D+.47,z],[end,U+.47,z],.77,.046,clear)
      }
      // The landing is on piers, with a slatted oak wall and a graphic
      // on each side rather than a blank solid divider.
      for(let i=0;i<18;i++){
          B(50.196,D+1.954,-134.914+i*.331,.13,3.893,.147,0xa67342)
      }
      B(50.349,D+1.965,-132.092,.189,3.941,5.775,ink)
      G(50.054,D,-132.091,-half,()=>{
        face(0,2.121,.11,4.064,2.317,ink)
        sign(2,0,2.326,.125,3.132,.548,white)
        sign(1,0,1.817,.127,2.671,.294,brass)
      })
      B(51.346,D+1.829,-129.176,1.588,3.682,.51,ink)
      G(51.538,D,-129.18,pi,()=>plaque(15,0,2.031,.374,1.239,.491,black))
      // Coffee and concierge toward the Plaza 33 door.
      G(50.841,D,-101.08,pi,()=>{
        occupant(-1.774,0,.949,-.117,'clerk',0,false)
        occupant(.664,0,.932,.086,'register')
        B(0,1.972,0,9.163,3.93,.454,0x724729)
        tile(0,1.863,.242,8.831,2.013,stone,m.stock,0,0,2,1)
        B(0,.489,1.856,8.96,.979,1.133,cream)
        B(0,1.005,1.854,9.119,.091,1.231,ink)
        B(0,.47,2.411,8.832,.899,.076,0x975831)
        tile(0,.454,2.454,8.669,.687,0xe49c64,m.oak)
        for(let j=0;j<69;j++)B(-4.337+j*.127,.471,2.468,.028,.879,.024,0x663717)
        line(0,.91,2.451,8.946,.024,.027)
        // Tapered pendants over the customer side, with baffles and brass collars.
        B(0,3.941,1.449,9.255,.205,2.61,ink)
        for(let j=-2;j<=2;j++){
           const x=j*1.75
           R(x,2.824,1.976,x,3.907,1.976,.011,ink,5)
           R(x,2.714,1.976,x,2.856,1.976,.058,brass,8)
           put(new T.CylinderGeometry(.077,.247,.191,10),x,2.649,1.976,black)
           R(x,2.531,1.976,x,2.558,1.976,.199,m.lit,10)
        }
        // Espresso bar with grinder hoppers, takeaway cups and a glass
        // refrigerated case. The fixtures stay within the old counter.
        for(let x of [-3.54,-3.083]){
          B(x,1.277,1.688,.344,.452,.437,silver)
          R(x,1.499,1.688,x,1.814,1.688,.124,0x4c3326,9)
          R(x,1.805,1.688,x,1.84,1.688,.142,ink,9)
        }
        B(-2.159,1.314,1.79,1.196,.51,.608,silver)
        B(-2.159,1.378,2.102,1.106,.267,.073,black)
        sign(77,-2.159,1.392,2.146,.714,.16,cream)
        for(let j=0;j<5;j++){
           let x=-.984+j*.192
           R(x,1.051,1.88,x,1.264+.063*(j%3),1.88,.066,cream,7)
           R(x,1.182,1.88,x,1.249,1.88,.072,0xa96b36,7)
        }
        B(.37,1.213,1.737,.083,.334,.088,silver)
        B(.37,1.423,1.748,.453,.294,.067,coal)
        tile(.37,1.423,1.786,.418,.261,0xb5c7d9,m.led)
        for(let h of [1.118,1.406,1.695]){
           B(2.697,h,1.881,3.013,.042,.835,h>1.56?black:silver)
           line(2.704,h-.026,2.213,2.96,.021,.026)
           if(h>1.56)continue
           for(let j=0;j<10;j++){
              let x=1.414+j*.284
              gem(x,h+.103,2.016,.119,.081,.123,j%3?0xc78847:0x93562d)
              B(x,h+.079,2.238,.143,.051,.019,cream)
           }
        }
        for(let d of both)B(2.697+d*1.474,1.402,2.271,.044,.62,.044,black)
        F(2.691,1.404,2.289,2.903,.557,clear)
        plaque(72,0,3.353,.319,5.132,.828,coal)
        plaque(76,2.991,2.565,.297,2.497,.39,black,cream)
        plaque(73,-2.993,2.565,.297,2.497,.39,black,cream)
      })
      // The street-facing side of the island has a backlit menu and a
      // glazed display, visible directly from Plaza 33.
      G(50.841,D,-100.833,0,()=>{
         tile(0,1.955,0,9.131,3.88,0xc18655,m.oak)
         for(let i=-24;i<=24;i++)B(.185*i,1.925,.026,.046,3.843,.059,0x694329)
         B(0,1.911,.082,8.327,2.892,.061,black)
         tile(-2.781,1.938,.122,2.581,2.516,white,m.stock,0,0,.493,1)
         tile(2.781,1.938,.121,2.581,2.516,white,m.stock,.501,0,1,1)
         sign(72,0,2.151,.131,2.53,.581,cream)
         sign(73,0,1.674,.131,2.088,.331,0xffcc86)
         B(0,3.486,.207,8.642,.083,.323,black)
         line(0,3.442,.257,8.516,.037,.108)
      })
      G(57.583,D,-101.982,-half,()=>{
        B(0,5.878,0,7.392,4.843,.117,coal)
        tile(0,5.71,.074,7.152,4.262,0xffc99d,m.rooms,0,.666,1,.998)
        for(let j=-2;j<=2;j++)B(j*1.374,5.933,.107,.092,4.663,.093,ink)
        for(let x of [-2.527,2.527])B(x,3.77,.944,.086,.094,1.792,ink)
        plaque(9,0,3.497,1.853,6.642,1.128,black)
        line(0,2.915,1.855,6.643,.044,.107)
      })
      for(let x of [29.79,34.213]){
         const z=-107.317
         B(x,D+1.28,z,.271,.171,.186,black)
         B(x,D+1.426,z,.033,.392,.043,brass)
         B(x,D+1.592,z,.511,.286,.043,coal)
         tile(x,D+1.592,z+.027,.468,.244,0xf9dfbb,m.led)
      }

      B(32.013,D+.554,-107.564,10.092,1.113,1.278,ash)
      B(32.013,D+1.157,-107.564,10.283,.102,1.462,silver)
      occupant(33.661,D,-108.586,.162,'desk')
      sign(10,32.014,D+.593,-106.908,4.293,.476,ink)
      for(let i of [-2,2])B(32.013+i,D+1.478,-107.562,.763,.464,.163,black)
   }
   // Four actual counter rooms. Entry returns are set behind the original
   // property line. The walkable edge and the approach to Penn are unchanged.
   const serve=(i,x,y,z,w,h,c=white)=>{
      const a=[0,384,768,1152,1536,1728,1854,1980,2048]
      tile(x,y,z,w,h,c,m.title,(a[i]+1.5)/2048,i===7?125/960:1.5/960,(a[i+1]-1.5)/2048,190.5/960)
   }
   const gelato=0x153d34,honey=0xd8b88b
   function bulb(x,y,z,drop,col){
      B(x,y-drop*.5,z,.023,drop,.023,black)
      B(x,y-drop-.044,z,.063,.093,.067,col)
      face(x,y-drop-.134,z,.156,.125,0xffd89c)
   }
   function cases(w,x,taco,variant){
      const base=taco?0x904425:gelato
      // Toe recess, fluted cabinetry and a deep, lit counter top.
      B(x,.15,-1.155,w-.122,.262,.716,ink)
      B(x,.499,-1.127,w,.647,.807,base)
      tile(x,.51,-.705,w-.064,.58,taco?0xd69353:0x316556,m.oak,.011,.03,w*.288,.551)
      for(let i=0;i<=floor(w*2);i++)face(x+w*(i/floor(w*2)-.5),.51,-.691,.012,.588,taco?0x663c22:0x152c22)
      B(x,.86,-1.12,w+.08,.09,.894,taco?silver:cream)
      face(x,.814,-.656,w-.035,.025,0xffdaa1)
      // Brushed-steel serving bins or two cooled gelato runs.
      const palette=taco?[0x8ca039,0xb73e16,0xdbb077,0x8f3011,0xf5ecda,0x3b733d]:
          [0xf6dcb3,0xb69060,0xd87b79,0x805b40,0xc5c284,0x632d14,0xe4944b,0xeee2cc]
      const n=max(3,round(w/(taco?.53:.391))),dx=(w-.13)/n
      for(let i=0;i<n;i++){
         const q=x+dx*(i-(n-1)/2),c=palette[(i+variant)%palette.length]
         face(q,.946,-.799,dx-.026,.102,0x898780)
         const yy=taco?.998:1.044
         gem(q,yy,-.991,dx*.51,taco?.065:.126,.247,c)
         if(!taco)gem(q+.041,yy+.02,-1.257,dx*.443,.126,.173,palette[(i+4+variant)%palette.length])
         if(i%2)B(q+.053,yy+.123,-1.038,.021,.195,.026,cream,0,-.327,-.18)
      }
      const edge=taco?silver:brass
      for(let s of both)B(x+s*(w*.5-.032),1.169,-.757,.041,.544,.04,edge)
      B(x,1.431,-.834,w,.036,.263,edge)
      F(x,1.168,-.729,w-.061,.488,m.entry)
      const q=x+(variant%2?-1:1)*(w*.5-.556)
      if(taco){
         for(let j=0;j<3;j++){
            let u=q+(j-1)*.183
            B(u,1.554,-.861,.106,.221,.107,[red,cream,green][j])
            B(u,1.706,-.861,.037,.091,.038,cream)
         }
      }else{
         B(q,1.478,-.842,.874,.064,.166,honey)
         for(let j=0;j<4;j++){
            const u=q+(j-1.5)*.187
            const v=1.737+.037*(j%3)
            // Stacked waffle cones with differently exposed rolled rims.
            quad([u-.019,1.49,-.775],[u+.019,1.49,-.775],[u+.073,v,-.775],[u-.073,v,-.775],0xd89847,m.lit)
            for(let l=0;l<3;l++)face(u,v-l*.049,-.767,.15-l*.016,.013,0xf7c672)
         }
      }
   }
   function servery(u,w,taco,side,east){
      if(w<2.912)return
      const id=taco?side<0?3:0:side<0?1:2
      const wide=w>5.52
      serve(id,u,2.091,-2.694,w,3.813,taco?0xe2d2c2:0xe6d4b8)
      face(u,3.876,-2.579,w,.135,0x352d29)
      face(u,3.777,-2.527,w-.188,.042,0xffdea9)
      for(let x of both)B(u+x*(w*.5-.106),2.134,-2.469,.179,4.285,.425,taco?0x994732:0x9a7e51)
      const len=min(5.341,w-.412),sidePos=u+side*(w-len)*.423
      cases(len,sidePos,taco,(east?3:0)+(side<0?0:1))
      const trim=taco?silver:brass,wall=taco?0xb54426:gelato
      if(taco&&side===1){
         const q=u+(wide?.58:0)
         // Flue to the kitchen hood with baffles over the hot plate.
         B(q,3.221,-2.14,1.047,1.863,.421,silver)
         B(q,2.547,-2.127,2.34,.44,.574,smoke)
         for(let j=0;j<13;j++)face(q+(j-6)*.165,2.535,-1.824,.079,.314,0xb1a69a)
         face(q,2.294,-1.845,2.266,.041,0xffe1bd)
      }
      if(wide){
         const q=u-side*(w*.5-.635)
         B(q,1.101,-1.178,.957,2.173,.757,wall)
         face(q,1.207,-.787,.887,1.778,0x2d2b2a)
         for(let j=0;j<5;j++){
            face(q,.426+j*.342,-.727,.839,.023,0xffe2ba)
            for(let i=0;i<4;i++){
               const x=q+(i-1.5)*.189
               face(x,.555+j*.342,-.767,.122,.204,[0xbd2612,0x5f7b37,0xff9d3d,0xe5cc7b][(i+j)%4])
               face(x,.551+j*.342,-.756,.118,.047,0xffe0ae)
            }
         }
         F(q,1.194,-.711,.866,1.794,m.entry)
      }
      const menuX=u+side*(w*.5-.812)
      B(menuX,2.574,-.584,.993,1.456,.068,wall)
      serve(taco?5:6,menuX,2.575,-.539,.928,1.38)
      if(taco&&side===-1&&!east){
         B(menuX,1.297,-.562,.97,.994,.072,red)
         serve(4,menuX,1.299,-.514,.916,.919)
      }
      if(!taco){
         sign(92,u,3.161,-.568,w*.489,.241,0xffe1a3)
         for(let s of both){
            const x=u+s*w*.372
            B(x,2.264,-1.529,.055,2.53,.052,trim)
         }
         arch(u,2.688,-1.532,w*.372,.854,.046,trim,12)
      }
      const n=round(w/1.59)
      for(let j=0;j<n;j++){
         const x=u+w*((j+.5)/n-.5)
         const drop=taco?.882:.887+.46*(j%2)
         bulb(x,4.168,-1.305,drop,trim)
         if(taco)B(x,4.103-drop,-1.306,.371,.108,.364,wall)
         else gem(x,4.004-drop,-1.33,.192,.187,.199,honey)
      }
   }
   function plazaFront(x,z,a,w,taco){
      const y=height(x,z),e=19.05-y,east=!!a,trim=taco?black:gelato,edge=taco?silver:brass
      G(x,y,z,a,()=>{
         // The actual street slopes down Seventh Ave. Keep the fascia level
         // and let the lower edge of the stone plinth absorb the grade.
         B(0,e-.226,-1.408,w-.025,.446,3.135,ink)
         B(0,4.321,-1.423,w-.021,.196,3.159,trim)
         const h=e-4.81
         B(0,4.373+h*.5,.121,w-.06,h,.274,trim)
         B(0,4.376+h*.5,-1.422,w-.041,h,2.774,trim)
         const cy=4.373+h*.5
         if(taco){
            face(0,cy,.275,w-.178,h-.116,0xfff6e3)
            sign(17,0,cy,.29,min(6.11,w*.483),min(.947,h*.811),0x191512)
            for(let s of both){
               serve(7,s*(w*.5-.649),cy,.291,.737,.737)
               sign(s<0?94:95,s*w*.317,cy,.296,w*.147,.339,0x1e1813)
            }
         }else{
            face(0,cy,.276,w-.149,h-.117,0x122e28)
            sign(93,0,cy+.12,.29,4.196,.613,0xffdd99)
            sign(92,0,cy-.297,.29,3.657,.231,0xf5deb2)
            for(let s of both)face(s*(w*.25+1.115),cy,.291,w*.5-3.405,.023,honey)
         }
         B(0,4.305,.224,w-.052,.104,.691,trim)
         face(0,4.273,.58,w-.161,.032,taco?white:honey)
         B(0,-.234,-1.278,w-.061,.566,2.929,coal)
         if(!near){serve(taco?3:1,0,2.247,.068,w-.066,3.926);return}
         const rooms=[]
         const width=2.193,door=(east?-1:1)*(w>12?1.187:.219),post=width*.5
         B(0,.066,-1.197,w-.11,.028,2.338,taco?stone:pale)
         for(let s of both){
            const left=door+s*post,u=(left+s*w*.5)*.5,nw=w*.5-post-door*s
            const n=round(nw/1.58)
            B(s*(w*.5-.073),2.176,-1.343,.138,4.329,3.143,trim)
            B(u,.139,.041,nw,.513,.358,trim)
            face(u,.412,.227,nw-.153,.045,edge)
            F(u,2.296,.138,nw-.13,3.796,m.entry)
            for(let j=0;j<=n;j++){
               const q=left+s*j*(nw-.071)/n
               B(q,2.318,.129,.079,3.943,.255,trim)
               if(!taco)face(q,2.309,.273,.018,3.793,honey)
               if(j===n||j===0)continue
               B(q,4.057,.313,.226,.051,.398,trim)
               face(q,4.018,.514,.124,.046,0xffdeb2)
            }
            B(left,1.668,-.158,.144,3.583,.563,trim)
            B(left-s*.166,1.598,-.183,.051,3.039,.131,edge)
            // Keep door meeting rails behind the property line. Fine handrails
            // on the street side sit in front of the reflected image.
            B(door+s*.053,1.527,-.173,.081,3.127,.099,trim)
            B(door+s*.203,1.352,-.012,.041,1.051,.052,edge)
            for(let l of both)B(door+s*.207,1.352+l*.418,-.082,.029,.038,.177,edge)
            rooms.push(function counterRoom(){servery(u,nw-.164,taco,s,east)})
         }
         F(door,1.7,-.173,width-.164,2.841,m.entry)
         F(door,3.742,.129,width-.127,.88,m.entry)
         B(door,3.183,-.021,width+.085,.125,.546,trim)
         B(door,1.561,-2.581,width,3.329,.094,smoke)
         serve(taco?2:1,door,1.681,-2.521,width-.094,3.123,0xb59c86)
         face(door,.742,-.103,width-.193,.056,taco?white:brass)
         sign(taco?17:93,door,2.512,-.097,1.672,.219,taco?white:honey)
         face(door,3.167,.26,width-.021,.018,0xffdba5)
         B(0,3.578,.148,w-.146,.139,.221,trim)
         // Fine joint between the customer line and the stone threshold.
         for(let j=0;j<round(w/.913);j++){
            const X=w*((j+.5)/round(w/.913)-.5)
            face(X,.222,.238,.014,.278,taco?0x282827:0x2c4638)
         }
         for(let j=-2;j<=2;j+=2)face(door+j*.286,3.151,.256,.419,.019,0xffc783)
         if(k.phases)k.phases(...rooms)
         else for(let fn of rooms)fn()
      })
   }
   function gardenTable(x,z,j){
      // Folded striped fabric, with a short hanging hem and an actual
      // daylight gap under the vent. No texture or per-frame animation.
      const y=2.871+.037*(j%3),radius=j%2?1.688:1.851
      const edge=(a,h,r)=>[x+r*cos(a),y+h,z+r*sin(a)]
      B(x,1.416,z,.057,2.951,.059,0x775537)
      for(let i=0;i<16;i++){
         const a=i*tau/16,b=(i+1)*tau/16,col=i%2?cream:0x136748
         const u=edge(a,-.529,radius),v=edge(b,-.529,radius)
         quad(u,v,edge(b,-.038,.109),edge(a,-.038,.109),col,m.lit)
         quad(u,edge(a,-.664,radius),edge(b,-.664,radius),v,i%2?0xd8cdae:0x17432e,m.lit)
      }
      gem(x,y+.011,z,.161,.131,.163,0x3f5437)
      B(x,.817,z,2.291,.116,.941,0xbd8150)
      for(let s of both){
         B(x,.479,z+s*.852,2.294,.089,.346,0xac784c)
         B(x+.766*s,.409,z,.071,.844,1.826,ink)
      }
      for(let r of [-.69,.732]){
         B(x+r,.947,z,.121,.184,.121,0xb97847)
         gem(x+r,1.084,z,.205,.139,.168,green)
      }
   }
   function roofGarden(x,z,a,w,number){
      G(x,19.114,z,a,()=>{
         B(0,-.143,-2.513,w,.297,5.238,ink)
         B(0,1.155,.018,w,.079,.121,black)
         B(0,.163,-.016,w,.102,.113,black)
         if(!near){F(0,.626,0,w,1.142,clear);return}
         const n=round(w/1.636),step=w/n
         F(0,.657,-.008,w,1.047,m.entry)
         for(let i=0;i<=n;i++)B((i-n*.5)*step,.62,.023,.048,1.154,.097,ink)
         const d=w/number
         for(let j=0;j<number;j++){
            const q=d*(j-(number-1)*.5)
            gardenTable(q,-2.364-j%2*.303,j)
            B(q,.369,-.35,d*.681,.552,.476,0x4e4134)
            for(let v=0;v<7;v++){
               const X=q+(v-3)*d*.092,t=.813+.157*sin(v*12.69+j)
               gem(X,t,-.348,d*.098,.346,.271,[0x648937,0x526d29,0x33532c][(v+j)%3])
               if(v%3)gem(X+.091,t+.131,-.137,.078,.076,.079,v%2?0xd65143:0xf4c366)
            }
         }
         const span=w/max(1,round(w/5.783))
         for(let i=0;i<=round(w/span);i++){
            const x=i*span-w*.5
            B(x,1.811,-.461,.069,3.542,.069,black)
            if(!i)continue
            // String lights follow the sag of a stretched cable.
            const at=t=>[x-span+t*span,3.542-.91*t*(1-t),-.46]
            for(let j=1;j<=7;j++){
               beam(at((j-1)/7),at(j/7),.018,.022,black)
               const [X,Y,Z]=at(j/7)
               bulb(X,Y,Z,.059,black)
            }
         }
      })
   }
   function robertas(x,z,a,w){
      G(x,19.087,z,a,()=>{
         B(0,.22,-1.581,w-.048,.477,3.451,ink)
         B(0,6.504,-1.512,w-.034,.263,3.47,black)
         B(0,6.263,.099,w+.115,.191,.629,coal)
         B(0,3.316,-3.064,w-.026,6.242,.111,ink)
         if(near){
            const count=3,d=(w-.189)/count
            for(let i=0;i<count;i++){
               const q=d*(i-(count-1)*.5)
               serve([0,2,3][i],q,2.173,-2.985,d-.056,3.579,0xd1b296)
               B(q,1.156,-1.586,d-.167,1.443,.618,0x765134)
               face(q,1.851,-1.259,d-.169,.056,0xffc380)
               for(let s of both){
                  const v=q+s*d*.246
                  bulb(v,6.317,-1.914,2.872,brass)
                  B(v,3.386,-1.932,.48,.114,.48,0xba7846)
                  B(v,2.964,-1.152,.048,5.873,.051,black)
                  B(v,5.947,-1.288,.176,.264,3.057,coal)
               }
               face(q,4.068,-2.914,d-.193,.052,0xffae70)
               B(q,5.319,-2.639,d-.17,.67,.628,smoke)
               face(q,5.169,-2.303,d-.34,.101,0x635f59)
            }
         }
         const n=round(w/1.573),bw=w/n
         F(0,3.297,.114,w-.066,5.895,near?m.entry:glass)
         for(let i=0;i<=n;i++)B((i-n*.5)*bw,3.315,.125,.086,5.958,.242,ink)
         B(0,4.778,.176,w-.079,.103,.174,black)
         B(0,1.282,.168,w-.074,.096,.174,black)
         // Raised letters on two horizontal rails in front of the glass.
         const size=a?8.277:9.562
         for(let y of [2.972,3.791])B(0,y,.278,size,.061,.087,black)
         sign(18,.026,3.321,.346,size,2.146,0x852b1a)
         sign(18,0,3.384,.391,size,2.146,0xff633d)
         sign(19,0,2.216,.37,size*.747,.633,0xff9662)
         if(near){
            if(!a)for(let s of both)sign(s<0?91:90,s*(w*.25+size*.25),3.22,.327,(w-size)*.395,.671,0xff7f48)
            face(0,5.983,.281,w-.231,.017,0x7f5c46)
         }
      })
   }
   function plazaDining(){
      if(far)return
      const stages=[
         function taqueria(){plazaFront(132.198,-88.409,0,10.83,true)},
         function gelateria(){plazaFront(146.411,-88.411,0,17.381,false)},
         function seventhSouth(){plazaFront(165.982,-101.09,half,14.646,false)},
         function seventhNorth(){plazaFront(165.982,-117.56,half,18.106,true)},
         function roofBar(){robertas(147.376,-88.389,0,19.413);robertas(166.012,-100.698,half,13.771)},
         function terrace(){
            roofGarden(132.208,-88.434,0,10.845,2)
            G(132.194,19.151,-93.657,0,()=>{
               for(let s of both)B(s*5.326,3.214,.059,.22,6.611,.299,black)
               B(0,6.436,.177,10.738,.217,.481,black)
               if(!near)return
               for(let j=0;j<6;j++){
                  const x=1.767*(j-2.5)
                  if(j<5)B(x+.88,3.214,.182,.087,6.481,.224,ink)
                  tile(x,5.098,.094,1.699,2.324,0xd2c8ae,m.tower,j*.125,.754,(j+1)*.125,.871)
                  face(x,4.054,.193,1.656,.056,0xffdb95)
               }
               B(0,3.734,.126,10.618,.327,.333,ink)
               for(let j=0;j<2;j++)serve(j?0:2,j?2.62:-2.62,1.849,.144,5.217,3.383)
               F(0,1.85,.193,10.49,3.317,m.entry)
            })
            roofGarden(165.977,-125.119,half,34.423,6)
         }
      ]
      if(k.phases)k.phases(...stages)
      else for(let fn of stages)fn()
   }
   function portico(z,s){
      // Limestone reveal and drained metal kick at both ends of each pier.
      // Set light channels into the soffit directly over the three openings.
      for(let x of colX){
         B(x,11.943,z,1.089,.731,1.091,0x655f56)
         B(x,12.283,z,1.127,.117,1.137,0x9c917d)
         B(x,12.378,z,1.056,.052,1.061,0x554e42)
         B(x,21.499,z,1.133,.254,1.128,0xb8aa98)
         B(x,21.666,z,1.201,.131,1.209,steelTone)
         for(let j of both)B(x+j*.471,16.935,z+s*.51,.014,9.011,.029,0xa79d8f)
      }
      for(let y of [21.774,22.719])B(39.934,y,z+s*.704,36.119,.121,.092,0x877866)
      B(39.934,21.831,z+s*.751,36.137,.142,.049,0xc6bdad)
      B(39.934,21.673,z+s*.522,36.108,.188,.186,0x655748)
      for(let i=0;i<3;i++){
         const X=28.39+i*11.56
         for(let j=0;j<8;j++){
            const x=X+(j-3.5)*1.445
            B(x,21.736,z-s*2.65,1.414,.061,6.137,(j+i)%2?0xafa290:0xb4a998)
         }
         for(let j=0;j<3;j++){
            const v=z-(.793+1.944*j)*s
            B(X,21.677,v,11.55,.079,.152,0x544c40)
            B(X,21.646,v,11.52,.044,.107,0x302a24)
            for(let q=-3;q<=3;q++){
               const x=X+q*1.445
               B(x,21.598,v,.963,.066,.113,0x9c8e74)
               line(x,21.554,v,.838,.024,.082)
            }
         }
         for(let j of both){
            const x=X+j*5.314
            B(x,21.594,z-s*3.091,.067,.121,5.236,0x827360)
            for(let t=1;t<=3;t++)B(x,21.506,z-s*1.51*t,.116,.081,.172,0xa6957b)
         }
      }
      for(let j=0;j<=18;j++){
         const x=21.997+j*1.993
         B(x,22.321,z+s*.716,.022,.786,.064,0x988974)
      }
   }
   function one(){
      const Y=11.99
      for(let [x,z,X,Z,h] of [[-24.03,-129.36,-14.859,-107.01,46.29],[-14.855,-133.94,21.668,-102.41,46.29],[21.671,-139.78,58.173,-96.45,46.29],[58.175,-148,114,-88.525,25.1]]){
         if(x>58&&near){
            rect(x,z,111.209,Z,9.72,Y+10.91,blackGlass)
            rect(111.217,-138.139,X,Z,9.72,Y+10.91,blackGlass)
            rect(111.217,z,X,-138.155,17.728,Y+10.91,blackGlass)
         }else if(x<21||x>58)rect(x,z,X,Z,9.72,Y+10.91,far?ink:blackGlass)
         tower(x,z,X,Z,Y+10.945,Y+h,ink,true,x< -20?11:x>58?7:3,true)
      }
      tower(58.178,-139.818,95.64,-96.52,Y+25.125,Y+46.294,ink,true,7,true)
      rect(74.491,-133.12,88.466,-102.857,Y+46.295,Y+53.61,ink)
      tower(-14.872,-134.182,59.126,-102.441,Y+46.317,Y+210.214,ink,true,15,true)
      for(let [x,X,t] of [[-24.064,-14.875,11],[59.13,68.244,7]])tower(x,-129.581,X,-107.204,Y+46.331,Y+210.186,ink,true,t,true)
      rect(-24.08,-129.564,68.222,-107.126,Y+210.229,Y+222.927,ink)
      rect(31.1,-119.331,40.25,-114.886,Y+222.928,Y+225.41,coal)
      // Seventh Avenue's separate upper dining terrace and circulation gap.
      rect(126.784,-148.338,156.677,far?-88.493:-91.523,10.223,19.032,coal)
      rect(156.682,-142.665,far?165.91:162.806,-93.656,10.233,19.061,ink)
      if(!far){
         rect(155.071,-91.518,156.659,-88.506,10.228,19.049,ink)
         rect(162.812,-142.661,165.931,-126.771,10.234,19.054,ink)
      }
      rect(135.842,-148.346,147.532,-133.536,19.078,30.663,ash)
      rect(126.722,-107.635,far?165.931:162.741,-93.709,19.073,25.727,blackGlass)
      rect(far?126.734:137.662,-93.705,157.091,far?-88.54:-91.668,19.066,25.755,blackGlass)
      rect(-77.927,-139.831,-62.007,-96.367,9.458,17.883,stone)
      rect(-60.317,-143.528,-47.679,-135.37,10.256,16.436,coal)
      rect(-60.317,-101.98,-47.679,-93.517,10.256,18.423,coal)
   }
   function officeFronts(){
      if(far)return
      front(-78.008,-118.079,-half,42.95,21,navy,5.929)
      front(-69.945,-139.89,pi,15.843,21,navy,5.832)
      front(-70.015,-96.325,0,15.527,5,coal,4.71)
      front(-47.609,-139.442,half,7.83,20,navy,4.565)
      front(-47.623,-97.683,half,8.138,20,navy,4.684)
      for(let [x,z,w,c,i] of [[2.05,-133.999,33.5,black,5],[-19.516,-129.414,8.78,coal,5],[71.388,-148.052,25.914,ink,1],[98.921,-148.052,29.022,black,6]]){
         front(x,z,pi,w,i,c,5.426)
         G(x,0,z-.063,pi,()=>{
            F(0,20.267,0,w,5.291,glass)
            for(let j=0;j<=round(w/2.35);j++)B((j/round(w/2.35)-.5)*w,20.267,.114,.113,5.471,.223,ink)
         })
      }
      front(-24.089,-118.142,-half,21.962,20,navy,4.846)
      front(3.212,-102.372,0,35.937,6,black,5.37)
      front(72.159,-88.462,0,27.388,4,black,5.513,{paper:3})
      front(99.997,-88.464,0,27.049,1,coal,5.527)
   }
   function officeCorner(){
      if(!near)return
      G(98.921,11.807,-148.052,pi,()=>{
         B(-9.453,2.269,.322,4.198,3.945,.125,ink)
         board(1,-9.453,2.269,.407,4.077,3.849)
         sign(6,-9.453,1.086,.45,3.311,.654)
         // A black standoff box and lit blade are visible at a grazing angle.
         G(-13.736,5.911,1.305,half,()=>{
            B(0,.107,0,2.224,1.524,.172,ink)
            for(let d of both)G(0,0,.098*d,d<0?pi:0,()=>{
               sign(6,0,.318,0,2.017,.54)
               sign(0,0,-.201,0,1.326,.342,stone)
            })
            for(let j of both)B(.412,j*.493,0,1.832,.065,.22,ink)
         })
         B(-4.21,5.363,.677,20.364,.209,1.523,ink)
         line(-4.21,5.241,1.201,19.903,.054,.061)
      })
      G(114.043,11.914,-143.026,half,()=>{
         const w=9.731
         B(0,-.31,-1.394,9.843,.607,2.818,ink)
         B(0,5.673,-1.351,9.839,.334,2.859,coal)
         floorTile(0,.002,-1.436,9.74,2.9,pale)
         B(0,2.685,-2.728,9.8,5.524,.113,0x5c432f)
         if(m.retail){
            tile(1.697,1.647,-2.649,6.118,3.234,white,m.retail.lightbox(),...m.retail.uv(0,1.891))
            tile(-3.107,1.669,-2.648,3.281,3.303,white,m.retail.lightbox(),...m.retail.uv(1,.991))
         }
         B(0,3.593,-2.498,9.65,.654,.384,0x5d483d)
         sign(39,0,3.636,-2.275,6.226,.637,cream)
         line(0,3.242,-2.301,9.571,.041,.109)
         for(let j=-4;j<=4;j++){
            B(j*1.056,4.981,-1.278,.151,1.016,2.746,0xa48667)
            line(j*1.056,4.429,-1.294,.097,.026,2.513)
            if(j%2)bulb(j*1.056,4.41,-1.059,1.422,brass)
         }
         B(.56,.491,-1.148,7.606,.914,.832,0x8f774f)
         tile(.56,.472,-.708,7.556,.837,0xf6cb99,m.oak)
         B(.56,.897,-1.15,7.746,.083,.936,stone)
         face(.56,.793,-.682,7.53,.028,0xffd397)
         for(let j=0;j<3;j++){
            const y=1.034+.254*j
            B(.84,y,-1.124,3.263,.046,.603,silver)
            for(let p=0;p<13;p++){
               const X=.838+(p-6)*.235
               gem(X,y+.071,-.988,.109,.081,.154,(p+j)%2?0xd1934f:0xb97336)
               for(let s of both)gem(X+.092*s,y+.054,-.942,.041,.038,.069,0xe4a459)
            }
         }
         F(.84,1.354,-.777,3.264,.776,m.entry)
         for(let s of both)B(.84+s*1.62,1.318,-.794,.046,.823,.263,brass)
         B(.84,1.741,-1.027,3.346,.052,.573,brass)
         line(.84,1.696,-.799,3.228,.051,.079)
         B(-2.342,1.288,-1.174,.961,.677,.492,coal)
         for(let j=-1;j<=1;j++){
            const x=-2.335+j*.285
            B(x,1.191,-.919,.079,.141,.114,silver)
            B(x,1.657,-1.108,.216,.119,.207,cream)
         }
         B(3.157,1.108,-1.128,.115,.335,.13,ink)
         B(3.157,1.324,-1.111,.523,.296,.058,ink)
         face(3.157,1.327,-1.066,.452,.216,0x839091)
         tile(0,2.234,.043,w,4.565,white,m.entry)
         for(let j=-3;j<=3;j++){
            const x=1.628*j
            B(x,2.751,.131,.096,5.537,.223,black)
            B(x-.031,2.317,.239,.013,4.382,.033,0x70757b)
         }
         B(0,4.952,.126,9.842,1.477,.227,ink)
         B(0,4.332,.511,9.889,.138,1.274,black)
         B(0,.091,.13,w,.318,.133,coal)
         line(0,4.227,.928,w,.042,.064)
         sign(1,1.442,5.117,.278,5.879,1.171)
         B(4.783,4.547,1.572,.222,1.233,2.433,black)
         for(let d of both)G(4.783+.131*d,4.584,1.572,d*half,()=>{
            sign(1,0,.134,0,2.082,.472)
            sign(39,0,-.233,0,1.8,.199,stone)
         })
         B(0,5.769,.212,w,.164,.433,ink)
      })
   }
   function officePorticos(){
      if(far)return
      for(let s of both){
         const z=s<0?-145.711:-91.417
         B(39.934,22.299,z-2.648*s,36.113,1.067,6.715,pale)
         for(let x of colX){
            B(x,16.713,z,1.006,10.453,1.004,ash)
            if(s<0&&(x===22.61||x===45.73)){
               planter(x+5.78,11.956,-144.815,10.441,1.943)
               if(near)floweringBed(x+5.78,11.956,-144.815,10.441,1.943)
            }
         }
         F(39.925,23.533,z+.536*s,35.952,1.395,clear,s>0?0:pi)
         B(39.925,24.218,z+.536*s,36.084,.053,.082,silver)
         if(near)portico(z,s)
         if(near)for(let j=0;j<24;j++){
            let x=23.286+j*1.451
            B(x,23.493,z+.536*s,.046,1.353,.065,coal)
         }
      }
      G(28.39,11.932,-145.941,pi,()=>{
         B(0,.618,.048,6.424,1.387,.271,ash)
         B(0,.896,.163,6.169,1.052,.096,0x4e4842)
         B(0,1.459,.011,6.501,.114,.448,stone)
         B(0,.213,.134,6.431,.159,.157,0x7d705e)
         sign(0,0,.951,.234,4.776,1.102,white)
         if(near){
            line(0,1.366,.228,6.083,.021,.016)
            for(let s of both)B(3.114*s,.916,.168,.041,.921,.108,0x9f9081)
         }
      })
   }
   function passage(){
      if(far)return
      for(let [x,z,w,d] of [[118.061,-143,3.31,7.242],[118.061,-130,3.31,7.242],[118.061,-116,3.31,7.242],[118.061,-101,3.31,7.242],[-36.023,-134.14,9.716,4.003],[-36.023,-107.25,9.716,4.003]]){
         let u=x>0?x+1.766:x
         planter(u,height(u,z),z,w,d,true)
         B(u,height(u,z)+.615,z,w+.23,.104,d+.21,0xa76a3e)
      }
      front(165.982,-134.736,half,15.925,20,navy,5.423)
      // Angled side bays face the recessed pedestrian corner at 33rd.
      for(let [x,z,a,w] of [[161.593,-93.585,0,8.577],[157.241,-91.124,half,4.961],[156.26,-88.396,0,1.422],[161.292,-142.736,pi,9.008],[156.781,-145.512,half,5.111]]){
         G(x,12.796,z,a,()=>{
            let north=z< -133
            B(0,3.219,0,w,6.558,.11,ink)
            tile(0,2.386,.064,w-.137,4.449,cream,m.rooms,.054,.668,.657,.996)
            F(0,2.396,.082,w-.116,4.441,clear)
            const n=round(w/1.52)
            for(let j=0;j<=n;j++)B(w*(j/n-.5),2.365,.118,.105,4.876,.133,black)
            if(!north){
               F(0,9.762,.079,w,6.574,glass)
               for(let j=0;j<=n;j++)B(w*(j/n-.5),9.792,.111,.124,6.584,.178,black)
               B(0,12.978,.115,w,.231,.414,ink)
            }
            B(0,6.193,.109,w+.033,.26,.453,silver)
            B(0,4.635,.309,w,.193,1.083,ink)
            if(w>3)sign(north?20:16,0,5.426,.134,min(5.8,w*.82),.923,north?white:0xffd373)
         })
      }
      for(let [x,z,w,id] of [[131.244,-148.412,8.709,20],[141.674,-148.426,11.614,23],[152.141,-148.457,8.904,20]])front(x,z,pi,w,id,navy,5.837)
      for(let [x,z,w,a] of [[114.043,-118.323,59.33,half],[126.698,-118.365,59.516,-half]]){
         G(x,12.149,z,a,()=>{
            if(a>0)F(0,8.106,.077,w-.178,4.941,glass)
            for(let i=0;i<6;i++){
               const xx=(i-2.5)*w/6
               if(near&&a>0&&i===5)continue
               const type=a<0?12:i<2?21:i<4?12:15
               const depth=near&&window.CityShopDepth?.bay?.(k,xx,2.509,.145,w/6-.151,5.146,
                  {x:xx,w:w/6-.134,h:5.146,seed:2117+i+(a>0?12:0),j:type,entrySide:0})
               if(!depth){
                  tile(xx,2.827,.162,w/6-.148,5.432,cream,m.rooms,0,a>0?.335:.666,.913,a>0?.664:.998)
                  F(xx,2.819,.198,w/6-.151,5.523,clear)
               }
               if(!near)continue
               B(xx,5.487,.28,w/6,.223,.488,ink)
               for(let j=-2;j<=2;j++)B(xx+j*w/30,2.692,.248,.09,5.816,.178,coal)
               B(xx,4.915,.223,w/6,.72,.149,ink)
               if(a>0||i%2===0)sign(a>0?(i<2?4:i<4?6:39):7,xx,4.915,.325,w/9.85,.592)
            }
         })
      }
   }
   function stationHead(){
      if(!near)return
      // A steel-and-glass canopy carries the Seventh Avenue service bar.
      // All hangers terminate above the original sidewalk headroom.
      G(141.674,12.126,-148.426,pi,()=>{
         B(0,5.191,.416,11.589,1.422,.194,black)
         board(2,0,5.194,.542,6.129,1.357)
         for(let s of both){
            B(s*5.519,3.27,.37,.197,6.653,.235,ink)
            B(s*5.512,3.281,.502,.132,6.592,.063,steelTone)
            B(s*3.153,2.445,.303,.968,1.222,.067,ink)
            face(s*3.153,2.498,.351,.788,.938,0xe6e1ce)
            for(let j=0;j<4;j++)face(s*3.177,2.739-.169*j,.373,.517,.063,j%2?navy:red)
         }
         B(0,4.307,.43,29.671,.213,.221,ink)
         B(0,4.206,2.073,29.692,.187,.173,ink)
         B(0,4.227,2.166,29.706,.074,.049,steelTone)
         line(0,4.089,2.076,29.424,.064,.073)
         for(let j=-6;j<=6;j++){
            const x=j*2.45
            B(x,4.23,1.25,.082,.134,1.627,ink,0,.061)
            if(j<6)quad([x+.041,4.248,2.068],[x+2.409,4.248,2.068],
               [x+2.409,4.338,.438],[x+.041,4.338,.438],white,clear)
            if(j%2===0&&j!==0){
               R(x,4.265,2.044,x,6.617,.089,.024,silver,6)
               B(x,6.641,.086,.093,.188,.116,coal)
               B(x,4.248,2.073,.092,.153,.241,steelTone)
            }
         }
         // Recessed intake above the transport frontage. A narrow shadow
         // between each sash distinguishes the louvres on a moving approach.
         B(0,12.713,.093,11.647,11.572,.231,0x655e54)
         B(0,13.102,.241,10.58,8.176,.124,0x22282d)
         for(let i=-2;i<=2;i++){
            B(2.501*i,13.128,.323,.137,8.127,.153,steelTone)
            for(let s of both)B(2.501*i+s*.101,13.128,.334,.031,8.12,.083,0x413c37)
         }
         for(let j=0;j<28;j++){
            const y=9.37+j*.275
            B(0,y,.318,10.442,.124,.158,j%2?0x575956:0x53544f,0,.383)
         }
         B(0,18.362,.134,11.826,.209,.588,stone)
         B(0,7.875,.211,10.641,1.219,.282,ink)
         sign(20,0,7.951,.392,7.157,1.109)
      })
   }
   function crown(){
      if(!near)return
      const Y=11.99
      for(let [x,z,w] of [[22.111,-134.33,74.249],[22.111,-102.257,74.249]]){
         G(x,Y+210.31,z,z< -120?pi:0,()=>{
           B(0,-.616,0,w,1.439,.397,black)
           face(0,-.373,.21,w,.299,0x7ed1f5)
         })
      }
      for(let d of both){
         const x=22.071+d*46.203
         for(let j=-5;j<=5;j++)B(x,Y+216.416,-118.205+j*1.944,.14,12.246,.183,coal)
         for(let z of [-128.977,-115.217,-107.81]){
            B(x,Y+223.141,z,.475,.439,.529,stone)
            R(x,Y+223.339,z,x,Y+224.174,z,.052,silver,6)
            R(x,Y+224.112,z,x,Y+224.406,z,.098,red,6)
         }
      }
      for(let j=0;j<75;j++)B(-23.524+j*1.228,Y+216.624,-129.572,.299,12.364,.251,coal)
      for(let x of [49.917,60.413])for(let z of [-122.641,-113.76]){
         put(new T.CylinderGeometry(4.117,4.044,1.285,16),x,Y+223.482,z,silver)
         put(new T.CylinderGeometry(3.61,3.61,.13,16),x,Y+224.154,z,black)
         for(let i=0;i<7;i++)B(x,Y+224.26,z,7.245,.074,.054,stone,i*pi/7)
      }
   }
   function target(){
      // North elevation of 112. The broad red arch surrounds an open shop.
      const x=TX,y=TY
      tower(348.904,-148.362,392.464,-118.205,24.618,72.087,silver,true,13,true)
      tower(325.788,-115.199,394.419,-88.53,21.068,54.323,silver,true,14)
      rect(349.224,-118.186,394.474,-115.206,10.734,54.311,silver)
      for(let [X,z,Z,y,H] of [[326,-111.56,-94.991,54.332,69.26],[349.112,-145.8,-99.287,72.098,78.936],[349.133,-142.87,-102.107,78.947,86.48],[349.178,-140.162,-102.143,86.486,92.523],[368.144,-137.181,-102.178,92.529,107.63],[368.162,-118.122,-102.239,107.644,116.402]])
        tower(X,z,392.449,Z,y,H,silver,true)
      rect(348.916,-135.274,392.45,-118.206,11.329,24.613,coal)
      rect(325.777,-115.167,394.476,-88.479,10.331,21.057,coal)
      rect(359.946,-148.341,392.45,-135.282,11.263,24.597,black)
      rect(349.02,-148.374,349.491,-135.213,11.546,24.592,ink)
      rect(349.472,-148.377,360.105,-135.242,19.719,24.583,black)
      if(far)return
      front(366.777,-148.414,pi,13.441,32,black,4.601)
      front(378.961,-148.418,pi,10.688,33,red,4.624)
      front(388.054,-148.411,pi,7.131,34,ink,5.075)
      front(360.184,-88.417,0,52.533,34,black,5.068)
      G(x,y,-148.414,pi,()=>{
         B(0,5.206,0,10.184,1.275,.982,red)
         for(let t of both){
            B(4.444*t,2.187,0,1.311,4.833,.984,red)
            B(t*1.517,2.206,0,.113,4.554,.167,silver)
            F(t*2.674,2.225,0,2.176,4.463,clear)
         }
         for(let [u,v,d,s] of [[0,7.632,.148,1.454],[4.446,3.304,.546,.471],[-4.446,3.304,.546,.471]]){
            for(let j=0;j<3;j++){
               const r=s*(1-j*.337)
               for(let i=0;i<24;i++){
                  const a=tau*i/24,b=tau*(i+1)/24
                  quad([u,v,d+j*.013],[u+r*cos(a),v+r*sin(a),d+j*.013],[u+r*cos(b),v+r*sin(b),d+j*.013],[u,v,d+j*.013],j===1?red:white,m.lit)
               }
            }
         }
      })
      for(let i=0;i<11;i++)B(366.697,19.261+i*.461,-148.641,13.453,.233,.355,i%2?ink:white)
      G(376.136,20.678,-148.937,pi,()=>{
         plaque(32,9.51,0,0,10.774,1.614,black)
         plaque(33,1.156,2.296,0,14.875,2.137,red)
      })
      if(!near)return
      rect(349.287,-148.463,360.128,-135.239,11.442,y-.017,pale)
      floorTile(x,y,-141.876,10.503,13.212,white)
      floorTile(x,y+.012,-146.614,4.342,2.883,0x684a42)
      floorTile(x,y+5.294,-141.792,10.281,13.094,stone)
      for(let s of both){
         let u=x+s*3.251
         G(x+s*5.051,y,-141.909,-half*s,()=>{
            tile(0,2.613,0,12.727,5.222,pale,m.rooms,0,0,1,.332)
            for(let j=-2;j<=2;j++)B(j*2.813,2.592,.075,.091,5.204,.164,coal)
            plaque(38,0,3.645,.238,11.917,.904,red)
         })
         B(u,y+.892,-142.203,1.659,1.75,4.697,red)
         for(let q of both)G(u+q*.851,y,-142.203,q*half,()=>tile(0,.931,0,4.632,1.629,white,m.stock,0,0,1.694,1))
         B(u,y+.426,-137.533,1.997,.859,1.317,pale)
         B(u,y+1.212,-137.526,.641,.519,.192,black)
         G(u,y,-137.51,pi,()=>{face(0,1.207,.102,.568,.436,red);sign(37,0,1.208,.117,.467,.111)})
         G(u,y,-144.614,pi,()=>{sign(38,0,1.413,0,1.263,.316);print(s<0?0:3,0,.736,.024,.711,.873)})
         line(x+s*2.391,y+5.217,-141.953,.283,.121,12.863)
         for(let j=0;j<4;j++)line(x+s*4.303,y+5.262,-146.673+j*2.96,.084,.111,2.691)
      }
      G(x,y,-135.356,pi,()=>{
         face(0,2.156,0,10.175,4.219,red)
         sign(36,0,3.717,.043,6.877,.784)
         tile(0,1.712,.061,9.876,2.962,pale,m.stock,0,0,2.151,1)
      })
   }
   // 150 West 34th. A room three metres deep replaces the painted arch at
   // walking range. The surveyed shop line, lane and play boundary are fixed.
   function flagship(){
      const radius=7.461,spring=8.113,sill=4.617,top=20.16,shopFloor=.538
      const arc=x=>spring+Math.sqrt(max(0,radius*radius-x*x))
      const ocean=0x07889f,teal=0x1caabb,metal=0x264650
      const Atelier=window.CityFifthAtelier?.(k)
      function fluting(){
         const N=48
         const sheet=(x,y,X,Y)=>quad([x,y,.1385],[X,Y,.1385],[X,top,.1385],[x,top,.1385],
            white,m.flute,X/1.96,top/3.776,x/1.96,y/3.776,Y/3.776)
         // Deep sides close the reveal from both oblique approaches.
         B(0,20.062,-1.508,22.704,.247,3.474,metal)
         B(0,-.04,-1.515,22.695,1.159,3.455,coal)
         for(let s of both){
            B(s*11.232,9.934,-1.533,.208,20.334,3.481,metal)
            B(s*9.395,12.342,-.117,3.872,15.636,.393,ocean)
            sheet(s*9.395-1.932,4.524,s*9.395+1.932,4.524)
            B(s*radius,6.34,.018,.212,3.776,.557,metal)
            B(s*radius,6.34,.326,.169,3.776,.114,cream)
            B(s*11.152,12.309,.186,.155,15.65,.304,teal)
         }
         // Sample the arch by angle, to avoid facets at the springing.
         for(let j=0;j<N;j++){
            const x=-radius*cos(j*pi/N),X=-radius*cos((j+1)*pi/N),y=arc(x),Y=arc(X)
            sheet(x,y,X,Y)
            quad([x,y,.139],[x,y,-.269],[X,Y,-.269],[X,Y,.139],metal)
            quad([x,sill,.053],[X,sill,.053],[X,Y,.053],[x,y,.053],white,m.entry)
         }
         for(let i=-11;i<=11;i++){
            const x=i*.98+.128,y=abs(x)>radius?sill:arc(x)+.036
            B(x,(top+y)*.5,.161,.051,top-y,.087,i%2?0x268ca3:0x187e96)
         }
         arch(0,spring,.182,radius,radius,.331,metal,N)
         arch(0,spring,.361,radius,radius,.177,cream,N)
         B(0,20.084,.223,22.61,.177,.312,metal)
         for(let j=-5;j<=5;j++){
            const x=j*1.326,y=arc(x)
            B(x,(sill+y)*.5,.127,.079,y-sill,.229,0x233137)
            B(x-.021,(sill+y)*.5,.248,.014,y-sill,.024,0x858e88)
         }
         for(let y of [6.591,8.808,11.017,13.224]){
            let w=2*Math.sqrt(radius*radius-max(0,y-spring)**2)
            B(0,y,.119,w,.076,.152,ink)
            B(0,y+.011,.207,w,.024,.021,0x65706c)
         }
         // The letters and their narrow backing rails stand clear of the
         // window grid. A second, dark impression gives them a return.
         for(let y of [8.846,9.739])B(0,y,.299,12.161,.087,.092,0x34464c)
         sign(24,.047,9.483,.378,12.591,2.487,0x253738)
         sign(24,0,9.541,.506,12.56,2.465)
      }
      function displayWall(x,y,z,w,h,i=8){
         B(x,y,z-.119,w+.164,h+.164,.176,0x996d48)
         if(m.retail)tile(x,y,z,w,h,white,m.retail.lightbox(),...m.retail.uv(i,w/h))
         else tile(x,y,z,w,h,pale,m.rooms,0,.003,.74,.33)
         for(let d of both)B(x+d*(w*.5+.017),y,z+.015,.075,h+.091,.172,0x875c38)
         B(x,y+h*.5+.069,z+.042,w+.105,.121,.312,0x4a3424)
         line(x,y+h*.5-.031,z+.17,w-.081,.039,.062)
      }
      function tracks(y,l,r){
         const span=r-l
         // Near and far tracks produce two different parallax speeds.
         for(let z of [-.674,-2.427]){
            const C=(l+r)*.5,n=Math.ceil(span/2.167)
            B(C,y,z,span,.116,.117,coal)
            for(let j=0;j<n;j++){
               let x=l+span*(j+.5)/n
               B(x,y-.093,z,.173,.168,.167,0x494944)
               line(x,y-.189,z,.128,.033,.134)
               line(x+.411,y-.067,z,.436,.028,.064)
            }
         }
      }
      function rail(x,y,z,w,palette){
         const n=round(w/.147),step=(w-.171)/n
         const hue=[[0x933f24,0x425464,0xc89e7c,cream],[0x976f54,0x26272a,0xe4c39c,0x744740],
            [0x487087,0xc8dde1,0xc2ac8d,0x3a4551]][palette]
         for(let s of both){
            B(x+s*w*.5,y+.873,z,.027,1.746,.043,brass)
            B(x+s*w*.5,y+.043,z,.067,.086,.537,ink)
         }
         B(x,y+1.741,z,w+.117,.035,.046,silver)
         for(let i=0;i<n;i++){
            const X=x-w*.5+.085+(i+.5)*step,d=.072+.036*sin(i*.492)
            const h=1.021+.16*sin(.549*i),c=hue[(i*4/n)|0],Y=y+1.622
            B(X,Y+.051,z,.014,.154,.021,steelTone)
            // A crease, a rolled shoulder and a short sleeve per garment.
            quad([X-step*.392,Y-h,z+.154,.62],[X+step*.53,Y-h,z+.167,.78],[X+step*.869,Y-.129,z+d],
               [X-step*.299,Y-.108,z+d,.74],c,m.lit)
            quad([X-step*.299,Y-.108,z+d,.74],[X+step*.869,Y-.129,z+d],
               [X+step*.39,Y,z-.065,.93],[X-step*.391,Y,z-.06,.61],c,m.lit)
            quad([X,Y-.592,z+.231,.71],[X+step*.508,Y-.561,z+.237,.61],[X+step*.841,Y-.147,z+d+.01],
               [X+step*.114,Y-.127,z+d+.01,.893],c,m.lit)
         }
      }
      function folded(x,y,z,w){
         B(x,y+.369,z,w-.156,.749,.714,0x977254)
         B(x,y+.746,z,w,.092,.847,pale)
         const n=round(w/.394)
         for(let i=0;i<n;i++)for(let j=0;j<3+(i%3);j++){
            const X=x+w*((i+.5)/n-.5)+.018*sin(j*i),Z=z+.132+.042*cos(j*4.49)
            const c=[0x395366,0xc4a478,0xac542c,0xeddfca,0x34332d][i%5]
            B(X,y+.824+j*.067,Z,.326,.059,.383,c,.047*sin(j*1.86))
            face(X,y+.834+j*.067,Z+.217,.293,.043,c)
         }
      }
      function mezzanine(){
         B(0,4.642,-1.514,22.543,.335,3.134,0x6c5c53)
         B(0,4.705,.005,14.792,.177,.065,stone)
         B(0,9.199,-1.614,16.762,.297,2.816,0x9b907f)
         B(0,9.113,-.203,15.585,.13,.092,0xc6a778)
         B(0,15.969,-1.613,16.312,.402,2.993,0x9e9485)
         line(0,9.021,-.254,14.997,.047,.074)
         for(let s of both){
            B(s*7.611,10.243,-1.612,.247,10.89,3.127,0xb3a392)
            B(s*5.177,11.822,-1.684,.217,4.934,.273,pale)
         }
         displayWall(-3.613,6.428,-2.928,7.115,3.243)
         displayWall(4.742,6.427,-2.912,5.293,3.241)
         displayWall(2.547,10.847,-2.957,6.117,2.961)
         B(-2.879,12.379,-2.749,4.493,6.112,.221,0x664830)
         print(5,-2.879,12.379,-2.586,4.353,6.034)
         B(.997,6.846,-2.776,2.273,3.869,.147,cream)
         print(4,.997,6.846,-2.682,2.108,3.718)
         for(let y of [5.847,10.449]){
            B(0,y,-.248,15.034,.044,.074,silver)
            F(0,y-.506,-.247,15.031,.981,clear)
         }
         tracks(8.71,-7.268,7.267)
         tracks(14.963,-4.627,4.672)
         folded(-.664,4.813,-1.154,2.14)
         rail(-4.842,4.818,-1.117,3.315,1)
         rail(4.856,4.816,-1.224,3.493,0)
         folded(-.994,9.351,-1.233,1.882)
         rail(2.523,9.355,-1.246,3.21,2)
         Atelier?.outfit(1.519,5.028,-1.086,-.117,'lounge',0x7d8e92,0x45495a,1.073)
         B(1.519,4.906,-1.074,.958,.235,.782,pale)
      }
      function entrance(){
         // The shopfront has distinct vestibule and display glazing, so
         // views from the pavement can see around the plinths and racks.
         floorTile(0,shopFloor+.013,-1.504,22.396,3.27,pale)
         B(0,4.437,.839,18.294,.365,2.519,ink)
         B(0,4.459,2.113,18.335,.326,.097,black)
         B(0,4.589,2.182,18.307,.047,.065,0x705e51)
         B(0,4.279,2.165,18.317,.041,.047,0xa89981)
         B(0,4.182,1.082,18.177,.16,1.951,0x654236)
         for(let j=-8;j<=8;j++){
            const x=j*1.041
            B(x,4.071,1.694,.151,.093,.165,black)
            line(x,4.013,1.694,.121,.025,.134)
         }
         line(0,4.062,.373,16.762,.039,.081)
         B(0,3.756,-.071,5.636,1.079,.378,0x107c92)
         sign(24,0,3.837,.156,4.602,1.096,white)
         B(0,3.21,.083,5.742,.147,.49,metal)
         tile(0,1.861,.065,5.384,2.814,white,m.entry)
         for(let j=-2;j<=2;j++)B(j*1.317,1.824,.173,.064,2.687,.106,silver)
         for(let j of both)for(let d of both){
            const x=1.321*j+d*.172
            B(x,1.699,.304,.038,.832,.062,steelTone)
            for(let y of [1.365,2.007])B(x,y,.239,.035,.061,.141,steelTone)
         }
         B(0,.546,.183,5.593,.082,.677,0x5a5552)
         for(let y of [1.701,1.768])face(0,y,.145,5.215,.015,pale)
         for(let s of both){
            const u=6.987*s
            B(s*2.721,2.298,.159,.146,3.947,.34,metal)
            B(s*11.17,2.271,.121,.206,4.561,.381,metal)
            tile(u,2.42,.022,8.319,3.809,white,m.entry)
            B(u,.613,.084,8.352,.148,.259,0x6a6256)
            B(u,4.323,.124,8.352,.272,.227,ocean)
            B(u,2.308,-.019,8.316,.028,.021,steelTone)
            for(let j=1;j<4;j++){
               const x=(2.741+j*2.104)*s
               B(x,2.381,.064,.046,3.597,.103,ink)
            }
            for(let z of [-1.492,-2.865])B(s*2.731,2.244,z,.123,3.622,.147,0x8c7e6a)
         }
         displayWall(0,1.979,-2.986,5.608,2.881)
         line(0,3.574,-2.807,5.287,.043,.063)
         B(0,3.937,-2.868,5.694,.619,.361,teal)
         sign(24,0,3.962,-2.641,2.57,.581)
         tracks(4.312,-10.884,10.884)
      }
      function cases(s){
         const x=s*5.523
         displayWall(s*7.529,2.058,-2.949,6.994,3.029)
         B(s*9.863,2.372,-1.29,2.008,3.522,.193,ink)
         print(s<0?3:0,s*9.863,2.372,-1.143,1.948,3.437)
         B(x,.68,-1.064,5.336,.274,1.405,stone)
         B(x,.814,-1.059,5.249,.073,1.386,pale)
         B(s*5.711,.994,-1.233,1.173,.382,.881,0xa58767)
         B(s*7.183,1.228,-.948,.699,.81,.713,0xe2c691)
         Atelier?.outfit(s*4.173,.852,-.942,s*.277,s<0?'trench':'lounge',
                     s<0?0xc6976e:0x435869,s<0?0x4d2f29:0xc2d5df,.979)
         Atelier?.outfit(s*5.718,1.186,-1.269,-s*.197,s<0?'cocktail':'suit',
                     s<0?0x852331:0x333839,0x302f34,1.024)
         Atelier?.bag(s*7.161,1.635,-.908,-s*.29,s<0?0x4d2f20:0x7f3621,brass,.439,.287,.184)
         rail(s*8.239,shopFloor+.018,-1.836,1.974,s<0?2:1)
      }
      const jobs=[fluting,mezzanine,entrance,function women(){cases(-1)},function men(){cases(1)}]
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }
   function footwear(){
      // Contrasting ACM panels, an undulating black edge and recessed
      // backlit ports. The cut follows the sheet above each pane.
      const w=11.368
      B(0,8.267,-1.301,w,8.327,3.012,0x576b27)
      B(0,.027,-1.333,w,.536,3.157,coal)
      for(let s of both){
         B(s*5.603,2.402,-1.322,.163,4.31,3.195,ink)
         B(s*5.595,8.338,.147,.158,8.211,.223,black)
      }
      const edge=x=>10.381+.591*sin(x*.694)+.221*x
      for(let i=-4;i<4;i++){
         const x=i*1.371+.008,X=x+1.355,y=edge(x),Y=edge(X)
         quad([x,4.261,.263],[X,4.261,.263],[X,Y,.263],[x,y,.263],i%2?0x90bf29:0x95c029)
         quad([x,y,.252],[X,Y,.252],[X,12.358,.252],[x,12.358,.252],i%2?0xbdd336:0xc6d939)
         beam([x,y,.274],[X,Y,.274],.111,.085,ink)
      }
      B(0,4.277,.285,11.369,.124,.141,black)
      B(0,12.325,.25,11.367,.144,.192,ink)
      sign(25,.068,5.982,.291,7.948,2.917,0x344621)
      sign(25,0,6.073,.395,7.918,2.871)
      const disk=new T.CircleGeometry(1,12),rim=new T.RingGeometry(.663,1,12)
      const pixels=new Float32Array(3*disk.attributes.position.count)
      for(let j=0;j<pixels.length;j+=3)pixels.set(j?[.254,.662,1]:[.961,.993,1],j)
      disk.setAttribute('color',new T.BufferAttribute(pixels,3))
      for(let j=-5;j<=5;j++)for(let q=0;q<4;q++){
         const x=j*.916+(q%2?-.108:.079),y=edge(x)-.537-.814*q
         if(y<7.569)continue
         k.add(rim,0x445222,M.makeScale(.259,.259,1).setPosition(x,y,.287))
         k.add(disk,m.lit,M.makeScale(.196,.196,1).setPosition(x,y,.314))
      }
      disk.dispose();rim.dispose()
      B(0,2.283,-2.685,11.113,3.97,.211,0x745446)
      tile(0,2.293,-2.558,10.943,3.704,0xb39c82,m.oak)
      // A shallow moulded upper over the same profile as the foam sole.
      const colours=[0xc8b6df,cream,0x2ba5b8,0xeb836f,0xffc643,0x6dba85,0xdb5c88,0x415069]
      function pair(x,y,z,c){
         const pts=[[-.161,.007],[-.156,.042],[-.108,.061],[-.066,.052],[-.035,.096],
            [.024,.092],[.117,.078],[.153,.055],[.163,.029],[.168,.01]]
         for(let n=1;n<pts.length;n++){
            const [u,v]=pts[n-1],[U,V]=pts[n]
            quad([x+u,y,z,.62],[x+U,y,z,.654],[x+U,y+V,z,n%3?.879:.935],
               [x+u,y+v,z,.89],c,m.lit)
         }
         quad([x-.126,y+.049,z+.016],[x-.118,y+.087,z+.016],[x-.06,y+.124,z+.017],[x-.043,y+.084,z+.017],c,m.lit)
         face(x,y+.015,z+.012,.284,.018,0xdcdad2)
      }
      for(let s of both){
         const u=s*3.445
         B(u,2.105,-1.961,3.952,3.58,.303,0xc8ab8b)
         for(let j=0;j<17;j++)B(u+(j-8)*.229,2.097,-1.788,.11,3.362,.061,0xa6825e)
         for(let j=0;j<6;j++){
            let y=.662+j*.392
            B(u,y,-1.529,3.771,.094,.503,pale)
            line(u,y-.058,-1.318,3.593,.02,.066)
            for(let p=0;p<8;p++)pair(u+(p-3.5)*.444,y+.049,-1.368,colours[(j+(s>0?p:7-p))%8])
         }
         B(u,3.359,-1.672,3.808,.703,.247,0x729830)
         sign(25,u,3.438,-1.526,2.117,.612)
         B(u,.657,-.754,2.32,.691,.786,0x9a7863)
         B(u,1.016,-.763,2.416,.127,.833,pale)
         for(let j=0;j<5;j++)pair(u+(j-2)*.433,1.086,-.452,colours[(j+2)%8])
         tile(u,2.218,.026,4.156,3.788,white,m.entry)
         for(let x of [1.293,3.398,5.49])B(s*x,2.174,.087,.077,3.965,.167,ink)
         B(u,.344,.092,4.171,.134,.231,ink)
         B(u,3.992,.1,4.244,.236,.13,ink)
         B(s*1.331,1.856,-.947,.188,3.198,1.858,ink)
         tile(s*1.292,1.987,-.067,.152,3.303,0x55c8ed,m.led,0,.009,.304,.994)
         for(let j=0;j<8;j++)B(u+(j-3.5)*.469,3.943,-1.181,.139,.126,2.443,0x866d58)
         line(u,3.87,-.412,3.871,.044,.047)
      }
      tile(0,3.706,.072,2.746,.721,0x75ebfc,m.led,0,.139,.993,.651)
      tile(0,1.807,-.084,2.462,2.964,white,m.entry)
      B(0,1.825,.02,.081,3.076,.108,ink)
      for(let d of both)B(d*.137,1.571,.104,.031,.569,.048,silver)
      B(0,2.177,-2.516,2.377,3.518,.142,0x282623)
      tile(0,2.179,-2.425,2.232,3.385,white,m.led,0,.009,.97,.995)
      sign(25,0,2.312,-2.395,1.919,.812)
   }
   function street(){
      // Seventh Avenue corner with subway canopy, former Forever 21 wrap.
      rect(196.586,-148.155,238.005,-126.134,10.242,30.361,blackGlass)
      rect(227.119,-126.123,238.005,-118.321,10.368,30.329,coal)
      rect(196.59,-125.974,226.011,-118.353,10.103,24.786,ink)
      rect(196.634,-112.053,215.048,-105.967,10.002,24.943,ink)
      rect(196.626,-105.86,215.057,-99.927,10.002,23.777,coal)
      rect(196.632,-99.82,226.693,-88.461,10.169,18.619,coal)
      rect(215.188,-112.04,226.686,-99.825,10.222,18.617,ink)
      tower(196.671,-99.776,221.019,-88.468,18.628,65.461,0xbda899,false,10,true)
      tower(215.238,-111.974,221.027,-99.781,18.637,65.429,0xbda899,false,5)
      rect(208.993,-98.101,220.955,-89.631,65.495,69.39,stone)
      front(196.516,-122.186,-half,7.562,23,black,4.434)
      front(196.518,-109.144,-half,5.973,29,orange,4.241)
      front(196.501,-102.938,-half,5.704,30,red,4.278)
      front(196.484,-94.138,-half,11.194,28,0x573222,5.195)
      front(211.636,-88.408,0,29.814,29,orange,5.423)
      rect(238.067,near?-145.446:-148.22,249.501,-118.333,10.204,27.024,black)
      rect(249.622,near?-145.119:-148.253,272.345,-118.362,10.202,34.612,coal)
      rect(234.768,-118.25,272.369,-88.508,10.207,34.477,ash)
      for(let [u,v] of [[234.78,251.66],[251.72,272.36]])front((u+v)/2,-88.452,0,v-u,24,cyan,4.514)
      for(let [x,X,h,id,col] of [[280.243,287.798,17.31,55,ink],[287.93,295.675,17.07,68,0x6d644f],[295.816,303.176,16.33,51,blue],[303.323,310.698,16.58,54,0x2a3946],[310.812,326.169,22.62,53,black],[333.679,340.991,21.15,52,0x635343],[392.586,406.471,46.75,68,0x4c463d]]){
         let z=-148.209-x*.00041,X1=(X+x)/2,w=X-x,H=height(X1,z),Y=H+h
         tower(x,z,X,x>380?-121.277:x<281?-121.549:-115.365,H+4.587,Y,pale,false,15,near)
         rect(x,z,X,x>380?-121.277:x<281?-121.549:-115.365,H-2.397,H+4.581,ink)
         front(X1,z-.126,pi,w-.074,id,col,4.491,{paper:id%4})
         if(near)G(X1,H,z-.191,pi,()=>{
           B(0,h,.232,w+.061,.371,.871,stone)
           B(0,h-.633,.199,w-.01,.149,.415,ash)
           if(id!==68){
             B(0,9.517,.221,w-.51,9.998,.196,col)
             if(id===53)print(0,0,10.65,.327,w-.814,6.711)
             else tile(0,10.65,.327,w-.814,6.711,pale,id===54?m.led:m.rooms,0,0,.728,id===54?1:.333)
             sign(id,0,6.045,.349,w-.571,1.33)
           }
         })
      }
   }
   function southFronts(){
      if(far)return
      for(let [x,z,w,a] of [[217.25,-148.238,41.301,pi],[196.508,-137.073,21.822,-half]]){
         G(x,14.195,z,a,()=>{
           B(0,9.455,.06,w-.039,13.447,.17,0x74848c)
           F(0,9.456,.165,w-.21,13.189,glass)
           for(let j=0;j<=round(w/2.156);j++)B((j/round(w/2.156)-.5)*w,8.037,.234,.107,16.086,.243,silver)
           for(let j=0;j<7;j++)B(0,j*1.976+4.149,.255,w,.111,.181,silver)
           plaque(7,0,11.022,.547,w*.666,5.719,black)
           B(0,4.461,.643,w,.274,1.434,ink)
           F(0,2.091,.038,w,4.111,glass)
           if(a===pi){
              B(w*.342,4.271,.987,10.682,.312,2.915,ink)
              plaque(26,w*.342,5.181,2.377,7.584,1.645,black,0xff5547)
              B(w*.342,3.54,.754,6.772,.981,.161,black)
              board(2,w*.342,3.54,.862,4.379,.936)
              print(1,-w*.412,10.147,.672,6.261,8.815)
           }else print(2,0,9.641,.673,13.646,9.311)
         })
      }
      G(243.792,14.542,-148.341,pi,()=>{
         if(near)return footwear()
         shop(11.379,25,0x65941e,4.319,2)
         B(0,8.213,.078,11.397,8.209,.199,0x79a123)
         sign(25,0,6.369,.196,7.331,1.935)
      })
      G(261.014,14.432,-148.386,pi,()=>{
         if(near)return flagship()
         shop(22.66,24,cyan,4.179,2)
         B(0,12.298,.021,22.627,15.726,.271,0x117493)
         const w=7.461
         for(let i=0;i<32;i++){
            let x=(i/32-.5)*2*w,X=((i+1)/32-.5)*2*w,Y=8.113+Math.sqrt(max(0,w*w-X*X)),y=8.113+Math.sqrt(max(0,w*w-x*x))
            quad([x,4.321,.236],[X,4.321,.236],[X,Y,.236],[x,y,.236],pale,m.rooms,(i+1)/32,.332,i/32,.003)
         }
         arch(0,8.114,.36,w,w,.185,cream,32)
         for(let t of both)B(t*w,6.175,.356,.183,4.102,.211,pale)
         for(let j=-4;j<=4;j++){
            let x=j*1.529,H=3.83+Math.sqrt(w*w-x*x)
            B(x,4.317+H/2,.293,.095,H,.102,ink)
         }
         for(let j=0;j<4;j++){
            let y=6.105+j*2.354,H=2*Math.sqrt(w*w-max(y-8.114,0)**2)
            B(0,y,.309,H,.105,.1,ink)
         }
         sign(24,0,9.014,.419,12.38,2.71)
         B(0,4.491,.653,17.877,.585,2.467,black)
         line(0,4.137,1.367,15.133,.051,.066)
         plaque(24,0,3.417,1.829,7.277,1.57,cyan)
      })
   }
   // The stepped north side of 34th, looking west from Seventh. The
   // full-width upper showrooms share glass in front of three actual floors.
   function northGallery(){
      if(far)return
      G(98.633,11.633,-179.083,0,()=>{
         const x=-7.142,w=28.661
         if(near){
            B(-21.572,13.296,-1.915,.151,17.363,3.671,ink)
            B(7.147,13.299,-1.94,.169,17.354,3.655,coal)
            B(14.439,13.24,-1.915,14.44,17.557,3.705,navy)
            B(x,21.894,-1.766,w,.263,3.877,ink)
            B(x,13.271,-3.638,w,17.358,.173,0x584838)
            for(let j=0;j<4;j++){
               const y=5.227+j*4.834
               B(x,y,-1.793,w,.39,3.512,0x775a45)
               B(x,y+.172,-.153,w,.116,.331,0x978a7a)
               line(x,y-.251,-.629,w-.414,.038,.058)
               if(j===3)continue
               const side=j%2?-1:1
               for(let q=0;q<5;q++){
                  const u=x+(q-2)*5.677
                  // The open nosing carries the strip light. Solid walls
                  // are set back so the display cabinets have real reveals.
                  B(u,y+2.209,-3.478,5.591,3.881,.078,j===2?0x514769:0x997859)
                  if(j<2&&m.retail)tile(u,y+1.762,-3.392,5.542,2.851,pale,
                     m.retail.lightbox(),...m.retail.uv(8,1.937))
                  B(u+2.841,y+2.371,-3.169,.182,4.727,.596,stone)
                  for(let d=0;d<2;d++){
                     let z=-.817-d*1.723
                     B(u,y+4.255,z,5.59,.106,.181,coal)
                     line(u,y+4.171,z,4.499,.079,.165)
                     for(let s of both)line(u+2.456*s,y+4.162,z,.173,.06,.16)
                  }
               }
               for(let q=-4;q<=4;q++){
                  const u=x+3.003*q
                  B(u,y+2.472,-2.735,.186,4.581,.208,0xd2c5a6)
                  if(j===2){
                     // Inclined console, drive cover and aluminum grip of
                     // the exercise machines above the violet level band.
                     B(u,y+.472,-1.458,1.787,.165,.811,ink)
                     B(u+.803,y+.634,-1.457,.312,.233,.841,0x554e50)
                     for(let s of both){
                        beam([u+.683,y+.501,-1.453+s*.321],[u+.49,y+1.521,-1.453+s*.321],.061,.058,0x776f71)
                        B(u+.311,y+1.434,-1.453+s*.321,.577,.078,.089,black)
                     }
                     B(u+.527,y+1.638,-1.447,.157,.361,.669,ink,0,0,-.371)
                     if(q%2)line(u+.538,y+1.716,-1.423,.142,.039,.584)
                     continue
                  }
                  // Deliberate gap through the display pods for the stair.
                  if(q*side<-1)continue
                  const l=y+.308
                  B(u,l+.619,-1.077,2.477,1.281,.714,0x81674d)
                  for(let i=0;i<4;i++){
                     B(u,l+.063+i*.327,-1.043,2.554,.049,.822,pale)
                     for(let p=0;p<5;p++){
                        let X=u+(p-2)*.469,Y=l+.111+i*.327
                        const c=[0xb54e35,0x908374,0xb5b09d,0x35383c,0x6d5552][(i+p+j)%5]
                        face(X,Y+.091,-.631,.421,.185,c)
                        face(X-.108,Y+.096,-.61,.139,.079,cream)
                     }
                  }
               }
               if(j<2){
                  const a=x-side*13.72,u=x-side*4.697
                  for(let q of both){
                     const z=-1.434+.557*q
                     beam([a,y+.286,z],[u,y+5.201,z],.281,.132,steelTone)
                     beam([a,y+1.271,z],[u,y+6.181,z],.08,.089,ink)
                     beam([a,y+.615,z],[u,y+5.522,z],.039,.042,pale)
                     for(let p=1;p<12;p++){
                        const X=a+(u-a)*p/12,d=y+.303+p*.407
                        B(X,d+.469,z,.038,.966,.035,silver)
                     }
                  }
               }
            }
            tile(x,13.244,.047,w-.122,17.012,white,m.entry)
         }else F(x,12.774,0,w,17.927,glass)
         for(let j=0;j<=20;j++)B(x+(j-10)*1.423,13.276,.118,.087,17.298,.183,steelTone)
         for(let j=0;j<4;j++){
            const Y=5.229+j*4.834
            B(x,Y,.114,w,.548,.247,0x262b31)
            B(x,Y+.267,.239,w+.037,.053,.071,steelTone)
            B(x,Y-.213,.257,w+.039,.033,.071,0x615f62)
         }
         B(x,21.89,.143,w+.089,.207,.369,ink)
         const X=14.396
         B(X,13.239,.063,14.432,17.363,.267,0x182e52)
         B(X,14.382,.226,12.115,11.123,.168,ink)
         board(0,X,14.382,.338,11.864,10.87)
         B(X,20.934,.259,7.371,1.831,.176,ink)
         sign(43,X,21.245,.376,4.994,1.481)
         B(X,7.001,.238,10.827,2.949,.228,0x111f32)
         board(3,X,7.001,.377,10.604,2.772)
         if(near){
            // Pressed blue metal joints run behind the two illuminated faces.
            for(let i=-6;i<=6;i++){
               B(X+i*1.097,13.264,.212,.023,17.241,.024,0x607691)
               B(X+i*.831,4.991,.37,.124,.117,.314,steelTone)
            }
            for(let s of both){
               B(X+s*6.066,14.362,.311,.116,11.229,.134,steelTone)
               B(X,14.381+s*5.551,.308,12.132,.117,.124,steelTone)
               B(X+s*7.009,13.255,.204,.177,17.264,.231,ink)
            }
            board(4,X,20.291,.422,6.043,.431)
            B(X,4.146,.718,11.143,.159,1.491,ink)
            B(X,4.165,1.47,11.166,.118,.074,steelTone)
            for(let j=-4;j<=4;j++)line(X+1.117*j,4.023,1.146,.733,.037,.104)
            for(let z of [.24,1.07])for(let s of both){
               B(X+6.303*s,4.283,z,.104,.092,z===.24?.93:.239,steelTone)
            }
         }
         for(let [u,v]of [[-14.411,6.81]]){
            B(u,v,.291,8.428,1.878,.116,0x1b1a1d)
            sign(43,u,v+.099,.368,4.686,1.566)
         }
      })
      // Vacant restaurant at 211. Two dark floors behind the surviving
      // striped panels and a narrower, papered lower shop.
      G(123.761,11.71,-179.157,0,()=>{
         B(0,8.374,.087,6.381,7.316,.091,0x483e37)
         for(let j=0;j<2;j++){
            const y=6.472+j*3.392
            B(0,y,.132,5.854,2.847,.126,0x1f2225)
            F(0,y,.227,5.729,2.688,near?m.entry:clear)
            for(let n=-3;n<=3;n++){
               B(n*.933,y,.254,.079,2.887,.144,0x39302a)
               B(n*.927,y-1.574,.307,.912,.348,.314,n%2?0xa63833:0xcac1ab)
            }
            B(0,y+.576,.268,5.815,.059,.139,0x625349)
            B(0,y+1.479,.254,6.415,.162,.387,stone)
         }
         for(let s of both)B(s*3.107,8.417,.219,.376,7.004,.248,0x7f6f66)
         B(0,12.187,.252,6.69,.393,.729,stone)
         B(0,3.729,.399,5.746,.201,.415,ink)
         face(0,1.557,.258,2.054,.963,0x253340)
         sign(64,0,1.807,.287,1.656,.393,cream)
         sign(68,0,1.386,.287,1.719,.416,white)
      })
   }
   function north(){
      // Nelson Tower's progressively narrower shoulders and site notch.
      rect(127.272,-208.772,147.399,-179.268,10.079,18.077,ash)
      rect(147.576,-191.094,165.168,-179.277,10.075,33.151,pale)
      front(156.372,-179.179,0,17.438,40,blue,5.639)
      front(165.249,-185.273,half,11.711,40,blue,5.788)
      front(137.318,-179.166,0,19.619,41,black,5.55)
      front(165.267,-207.457,half,31.855,42,black,5.443)
      tower(127.276,-208.764,147.41,-179.271,18.093,74.668,0xd2c4ad,false,11,true)
      tower(147.419,-223.667,165.182,-191.267,10.63,74.671,0xd2c4ad,false,7,true)
      rect(143.436,-238.631,150.395,-208.777,10.218,74.674,stone)
      for(let [x,z,X,Z,h,H] of [[127.322,-222.761,162.276,-182.993,74.692,88.992],[127.397,-219.036,159.312,-186.299,89.009,103.109],[127.445,-215.842,155.796,-191.214,103.132,116.601],[132.234,-210.664,155.767,-191.257,116.618,175.823],[132.374,-209.244,154.413,-192.601,175.841,183.516]]){
         tower(x,z,X,Z,h,H,0xd1c4b3,false,15,true)
         if(near)B((x+X)/2,H,(z+Z)/2,X-x+.482,.661,Z-z+.482,pale)
      }
      rect(120.433,-208.729,127.121,-179.231,10.135,23.978,stone)
      front(123.761,-179.171,0,6.511,68,black,4.848)
      rect(76.985,-202.631,120.312,near?-182.927:-179.241,10.099,33.617,blackGlass)
      if(near)rect(76.985,-182.925,120.312,-179.241,10.099,16.435,blackGlass)
      front(83.377,-179.178,0,12.658,47,red,4.385)
      front(96.554,-179.179,0,13.36,46,blue,4.487)
      front(111.873,-179.174,0,16.142,44,ink,4.522)
      rect(30.311,-208.94,76.831,-179.198,9.772,21.976,ash)
      tower(30.342,-208.932,76.798,-179.193,21.984,90.462,0xb58e73,false,15,true)
      tower(44.217,-235.634,66.616,-208.938,9.698,69.592,0xb89478,false,13)
      tower(44.263,-229.563,66.53,-208.953,69.611,95.168,0xb89478,false,13)
      rect(44.277,-223.921,66.5,-205.256,95.187,101.503,stone)
      front(55.39,-235.727,pi,22.141,49,ink,4.733)
      for(let [x,w,c,id] of [[39.844,18.327,black,64],[53.831,8.633,black,48],[67.522,17.997,ink,68]])front(x,-179.118,0,w,id,c,4.947)
      for(let [x,X,z,Z,h,c] of [[23.581,29.866,-204.597,-179.06,24.677,stone],[2.299,8.892,-208.87,-179.16,36.225,ash],[-46.957,-34.668,-208.883,-178.067,33.51,ink]]){
        rect(x,z,X,Z,9.813,16.115,c)
        tower(x,z,X,Z,16.129,h,0xb3a081,false,15,true)
        front((x+X)/2,Z+.097,0,X-x-.094,68,black,4.874)
      }
      if(far)return
      G(53.618,11.013,-178.98,0,()=>{
         for(let i=-7;i<=7;i++){
            B(i*3.091,7.721,.028,2.599,4.529,.221,glass)
            B(i*3.091,10.549,.095,.78,1.151,.413,pale)
         }
         B(0,10.942,.201,46.844,.493,.946,ash)
         plaque(48,0,6.377,.247,6.212,2.133,black)
         B(0,4.446,1.276,6.891,.443,3.519,black)
         sign(48,0,4.464,3.051,2.199,.453)
      })
      for(let [x,z,w,a] of [[156.335,-179.106,17.258,0],[165.297,-185.184,11.69,half]]){
         G(x,13.067,z,a,()=>{
            F(0,12.512,.079,w,13.661,glass)
            for(let i=0;i<6;i++)B((i-2.5)*w/6,12.073,.126,.163,13.484,.229,stone)
            for(let i=0;i<4;i++)B(0,5.633+4.441*i,.124,w,.233,.294,stone)
         })
      }
      // The corner and midblock lots have been cleared in the city feed.
      for(let [x,X] of [[-77.611,-47.729],[-34.331,2.153],[9.081,23.445]]){
         B((x+X)/2,11.149,-179.411,X-x,4.951,.224,coal)
         for(let j=0;j<floor((X-x)/6);j++)plaque(7,x+3.031+j*6,12.365,-179.21,5.715,1.83,black)
      }
   }
   function west(){
      // 5 Penn Plaza, the Printing Crafts Building. Long fluted piers and
      // gilt ornamental panels on the recessed, east-facing main entrance.
      rect(-144.665,-148.123,-108.534,-88.469,10.351,28.21,ash)
      tower(-144.662,-148.148,-108.538,-88.478,28.224,105.994,0xdbd7cf,false,7,true)
      tower(-144.643,-143.66,-115.797,-92.738,106.012,114.056,stone,false)
      rect(-140.677,-138.715,-115.847,-102.754,114.072,116.87,smoke)
      // New Yorker stepped shaft and paired rooftop lettering.
      rect(-161.372,-238.916,-108.536,-179.121,10.145,25.674,ash)
      for(let [x,z,X,Z,h,H] of [
         [-161.347,-238.901,-108.535,-179.089,25.698,73.927],
         [-161.304,-238.876,-111.738,-179.109,73.944,87.419],
         [-161.263,-235.813,-114.907,-182.019,87.44,100.083],
         [-155.432,-232.593,-114.946,-184.981,100.109,111.979],
         [-153.872,-229.579,-119.451,-188.17,111.995,123.889],
         [-147.794,-225.592,-122.413,-192.559,123.91,140.079],
         [-143.742,-219.293,-127.004,-198.453,140.1,146.973]
      ])tower(x,z,X,Z,h,H,0xdfc7a7,false,15,near)
      if(far)return
      for(let [x,y,w,d] of [[-126.593,28.303,36.55,60.161],[-126.592,89.171,37.078,60.736],[-126.59,105.867,37.645,61.119]]){
         B(x,y,-118.31,w,.665,d,stone);B(x,y+.484,-118.31,w+.362,.297,d+.363,pale)
      }
      G(-108.415,11.921,-118.283,half,()=>{
         for(let j=-5;j<=5;j++){
            let x=j*5.398
            F(x,7.659,.043,4.728,15.798,blackGlass)
            for(let q of [3.641,7.61,11.737])B(x,q,.098,4.809,1.015,.176,q>4?0x766965:coal)
            if(near){
               for(let q of [-1,0,1])B(x+q*1.122,8.425,.173,.088,15.557,.193,ink)
               for(let s of both){
                  B(x+s*2.579,7.652,.281,.223,16.448,.487,stone)
                  for(let i=0;i<3;i++)B(x+s*(2.472+.119*i),7.244,.563,.059,15.527,.131,pale)
                  B(x+s*2.577,.769,.379,.403,2.149,.521,stone)
                  for(let h of [7.616,11.756]){
                     arch(x+s*.958,h,.251,.852,.361,.07,brass,5)
                     gem(x+s*.901,h-.087,.247,.149,.181,.077,brass)
                     gem(x+s*1.831,h,.247,.19,.32,.053,brass)
                  }
               }
            }
         }
         F(0,3.678,.376,4.817,7.152,glass)
         for(let i=-2;i<=2;i++){
            B(i*1.095,1.618,.547,.062,3.575,.084,silver)
            if(near)B(i*1.095,1.292,.688,.032,.981,.261,silver)
         }
         B(0,3.279,.789,4.837,.131,1.243,silver)
         sign(60,0,4.048,.419,4.244,.42,cream)
         if(near)for(let s of both)for(let i=0;i<20;i++){
            let a=tau*i/20
            gem(2.692*s+.372*sin(a),4.116+.372*cos(a),.642,.117,.116,.079,coal)
         }
      })
      front(-126.69,-148.221,pi,35.736,60,coal,4.824)
      front(-126.617,-88.398,0,35.927,60,coal,5.068)
      front(-108.423,-188.971,half,19.377,57,red,4.422)
      front(-108.431,-224.949,half,27.454,59,coal,4.511)
      front(-134.663,-178.999,0,52.141,58,ink,4.489)
      G(-108.426,10.891,-205.219,half,()=>{
         B(0,5.664,.096,13.031,11.416,.189,glass)
         for(let i=-4;i<=4;i++)B(i*1.288,1.674,.223,.113,3.662,.227,brass)
         B(0,3.641,2.038,13.422,1.016,4.947,brass)
         plaque(56,0,3.608,4.495,11.951,.813,0x66b6b2,0xffde91)
         if(near)for(let i=-5;i<=5;i++){
             const x=i*1.122
             line(x,3.038,2.08,.168,.041,.166)
             R(x,4.166,3.391,x,6.896,4.372,.038,silver,5)
             const col=i%3===0?red:i%3===1?blue:cream
             quad([x,6.895,4.37],[x+.838,6.843,4.678],[x+.744,5.479,4.263],[x,5.569,3.89],col,m.lit)
         }
      })
      for(let [x,z,a,w] of [[-108.373,-208.991,half,59.631],[-134.849,-179.016,0,52.611]]){
         G(x,11.226,z,a,()=>{
            B(0,14.023,.094,w,.468,.393,stone)
            B(0,13.672,.12,w,.192,.587,pale)
            B(0,5.527,.1,w,.483,.471,pale)
            const n=round(w/4.274)
            for(let i=0;i<n;i++){
               let u=(i+.5-n/2)*w/n
               if(a!==0&&abs(u-4)<7)continue
               F(u,9.447,.052,2.566,4.711,blackGlass)
               if(near){
                  for(let t of [-1,0,1])B(u+t*1.299,9.449,.114,.085,4.751,.131,ink)
                  for(let t of both)B(u,9.449+t*2.477,.148,2.863,.205,.317,stone)
                  B(u,10.22,.106,2.655,.072,.124,silver)
               }
            }
         })
      }
      for(let s of both){
         G(-135.087,145.613,-208.942+17.203*s,s<0?pi:0,()=>{
            sign(63,0,0,0,24.808,4.988,0xff4741)
            for(let i=-6;i<=6;i++)B(i*1.881,-.919,-.091,.063,5.971,.078,ink)
            B(0,-1.209,-.182,25.262,.093,.106,ink)
         })
         G(-107.65,11.081,-205.418+s*23.188,half,()=>{
            B(0,10.171,.616,.816,12.284,2.944,navy)

            G(0,10.172,.811,-s*half,()=>{
               B(0,0,.422,2.466,12.147,.033,blue)
               for(let i=0;i<10;i++){
                  if(i===3)continue
                  sign(80+i,0,5.214-i*1.157,.459,1.42,1.316,white)
               }
            })
         })
      }
   }
   // One near-only sheet for the field-painted plywood, site notice, latch
   // plates and service doors. Its seed is independent of the PENN 1 sheets.
   function fenceSheets(k,phase,texture,raster){
      const out={},rand=k.rng(4010733)
      const map=texture(1024,512,c=>{
         const bar=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
         const type=(word,x,y,size,color,width)=>{
            c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=color;c.fillText(word,x,y,width)
         }
         bar('#343931',0,0,1024,512)
         for(let i=0;i<8;i++)phase(function plywood(){
            const x=i*128
            c.save();c.translate(x,0);c.beginPath();c.rect(0,0,128,384);c.clip()
            const fade=c.createLinearGradient(0,0,0,384)
            for(const [p,color] of [[0,'#979489'],[.04,'#dcdad5'],[.34,'#f7f6f3'],[.77,'#e8e9e7'],[.95,'#d2cdc1'],[1,'#736c64']])fade.addColorStop(p,color)
            bar(fade,0,0,128,384)
            for(let j=0;j<72;j++)bar(rand()<.65?'#3a322507':'#ffffff18',rand()*128,rand()*320,rand()*4,21+rand()*207)
            for(let j=0;j<280;j++){
               const y=rand()<.5?rand()*382:380-83*rand()**2
               bar(rand()<.63?'#392f2440':'#ffffffac',rand()*128,y,rand()*3,.4+rand()*1.1)
            }
            bar('#403f39ad',0,0,4,384);bar('#ffffffc0',4,1,1,380);bar('#403e367c',124,0,4,384)
            for(let y=12;y<377;y+=58)for(let u of [8,119]){
               const q=y+3*rand()
               bar('#74553728',u-1,q,1.8,rand()*16)
               bar('#514e46',u-1,q-1,2.4,2.4);bar('#fff',u,q-1,1,.8)
            }
            c.restore();raster(c)
         })
         phase(function siteNotices(){
            bar('#d5ccba',2,387,332,122);bar('#1f312c',7,392,322,25)
            type('401 SEVENTH AVENUE',13,412,21,'#fffae8',278)
            type('SITE ACCESS',15,433,11,'#26352e',130)
            bar('#8e9188',15,441,138,57)
            for(let j=0;j<9;j++)bar('#bdbeb6',19+j*15,445,12,49)
            for(let y of [446,466,488])bar('#7f8986',16,y,135,4)
            bar('#ba6e40',52,470,57,18);bar('#30423c',169,427,150,12)
            type('KEEP THIS GATE CLEAR',176,436,9,'#faf7e9',136)
            for(let j=0;j<10;j++)bar('#737671',169,445+j*5,85+rand()*65,1.8)
            bar('#e9e9e1',344,388,158,120);bar('#951f19',348,392,150,30)
            type('DANGER',362,416,26,'#fff',127);type('NO ENTRY',354,455,28,'#242725',138)
            type('AUTHORIZED',361,477,15,'#272a27',132);type('PERSONNEL ONLY',356,496,15,'#272a27',139)
            bar('#c9c5b8',513,391,157,114);bar('#38433f',519,397,145,102)
            for(let j=0;j<10;j++){
               bar('#82847c',523,400+j*9.7,137,4);bar('#abab9c',523,400+j*9.7,137,1.3)
            }
            bar('#d7caa8',679,388,342,53);type('401   SEVENTH  AVENUE',691,426,31,'#27312d',317)
            for(let i=0;i<2;i++){
               bar('#c2b694',679+172*i,451,168,54)
               type(i?'W 32 ST':'W 33 ST',688+172*i,490,34,'#27312d',148)
            }
            raster(c)
         })
      },true)
      out.paint=new T.MeshStandardMaterial({map,roughness:.84,vertexColors:true})
      out.paint.userData.noShadow=true
      return out
   }
   function hotelLot(){
      if(near&&!k.shared.pennFence)return k.sharedSheets('pennFence',fenceSheets,hotelLot)
      const paint=k.shared.pennFence?.paint
      const panel=(u,y,z,w,h,x,v,W,H,color=0xffffff)=>
         tile(u,y,z,w,h,color,paint,x/1024,1-(v+H)/512,(x+W)/1024,1-v/512)
      // The former hotel lot wraps around three sloping sidewalks. The
      // flashing stays level while the individual sheets meet the grade.
      const runs=[
         [200.144,-39.562,60.436,-half,[-26,-9,11,23],[-17.4,16.6],.6],
         [259.332,-69.912,117.99,pi,[-54,-30,-17,9,31,54],[-42,21,43],-4.8],
         [259.313,-9.363,118.009,0,[-54,-32,-8,15,30,53],[-43,3,42],-19.7],
         [318.32,-39.713,60.177,half,[-22,-4,23],[-13,14],5.3]
      ]
      const tops=[.49,.72,.94,.86,.79,.51,.34,.17]
      const jobs=runs.map(([x,z,w,a,art,legends,gate],side)=>function pennFence(){
         G(x,0,z,a,()=>{
            const grade=u=>height(x+cos(a)*u+sin(a)*.16,z-sin(a)*u+cos(a)*.16)
            const top=15.417,count=round(w/1.22),span=(w-.065)/count
            B(0,12.479,0,w,5.903,.142,0x303831)
            if(far)return
            B(0,15.443,0,w-.105,.048,.223,0x8d8a7e)
            if(near)for(let j=0;j<count;j++){
               const u=(j-count*.5)*span,v=u+span,l=grade(u)-.072,h=grade(v)-.072
               const s=(j*5+floor(j/3)+side*3)%8
               const col=[0x354039,0x383e35,0x394039,0x373e35,0x37423b][(s+j)%5]
               quad([u,l,.083],[v,h,.083],[v,top,.083],[u,top,.083],col,paint,(128*s+125)/1024,.996,(128*s+3)/1024,.255)
               if(j%5===0&&j)B(u,(l+top)*.5,.089,.025,top-l,.026,0x252a25)
            }
            // A stepped field of overlapping warm-grey bars, broken by the
            // few unpainted service gates. No added footprint at the curb.
            for(const [i,center] of art.entries()){
               const flip=(i+side)%2?-1:1
               for(const [j,ratio] of tops.entries()){
                  const u=center+flip*(j-3.5)*.529,l=grade(u)-.048,h=(top-l)*ratio
                  const tone=[0x9b917f,0x8f8472,0xb2a793,0xa49b8b][(j+i)%4]
                  if(near)panel(u,l+h*.5,.103,.494,h,128*((i+j)%8)+10,5,109,376,tone)
                  else tile(u,l+h*.5,.102,.494,h,tone)
               }
            }
            for(let u of legends)sign(7,u,grade(u)+1.68,.139,5.726,.678,0xe3d7c0)
            if(!near)return
            for(let j=0;j<count;j+=5){
               const u=(j-count*.5)*span,v=min(w*.5-.063,u+5*span-.009)
               beam([u,grade(u)+.046,.117],[v,grade(v)+.046,.117],.149,.057,0x48463f)
            }
            const y=grade(gate),freight=side===1||side===2,radius=freight?2.58:.639
            const heightGate=freight?top-y-.212:2.238
            for(let s of both){
               const jamb=gate+s*radius,mid=gate+s*radius*.5
               B(jamb,y+heightGate*.5,.137,.083,heightGate+.06,.103,0x2c322c)
               if(freight||s>0){
                  const leaf=freight?mid:gate,width=(freight?radius:radius*2)-.061
                  B(leaf,y+heightGate*.5,.133,width,heightGate-.04,.047,0x38433d)
                  panel(leaf,y+heightGate*.5,.162,width-.016,heightGate-.047,128*(side+s+2)+6,4,116,376,0x3c4841)
                  for(let h of [.224,heightGate-.21]){
                     B(jamb-s*.139,y+h,.188,.351,.069,.035,0x747972)
                     B(jamb,y+h,.209,.045,.143,.041,0xa5a298)
                  }
                  B(leaf,y+.091,.175,width,.116,.021,0x6c736e)
               }
               if(freight)for(let h of [.486,1.973])B(jamb-s*.186,y+h,.176,.112,.051,.013,0xd59043)
            }
            const latch=gate-(freight?0:.521)
            B(gate,y+heightGate,.136,2*radius+.14,.071,.112,0x232c26)
            B(latch,y+1.075,.204,.318,.074,.052,0x84877c)
            B(latch+.03,y+1.021,.238,.028,.094,.038,0xa7aaa4)
            B(latch+.03,y+.977,.248,.076,.071,.044,0xac8851)
            if(freight){
               B(gate,y+heightGate*.5,.178,.045,heightGate-.088,.027,0x242b27)
               panel(gate-1.18,y+1.573,.181,.514,.389,345,389,156,118)
               panel(gate+1.17,y+1.579,.182,1.021,.341,681+172*(side-1),453,164,50)
            }else{
               panel(gate,y+1.641,.184,.448,.345,345,389,156,118)
               panel(gate,y+.427,.186,.426,.312,515,393,153,110)
            }
            const notice=gate+radius+1.009
            B(notice,y+1.515,.142,1.429,.557,.057,0x1d211b)
            panel(notice,y+1.515,.179,1.394,.518,4,389,328,118)
            if(!side)panel(gate,y+2.422,.139,1.561,.239,681,390,338,49)
         })
      })
      // Two freestanding advertising boards left after demolition.
      rect(200.393,-69.701,318.017,-9.543,10.348,13.496,0x897e70)
      if(near)for(let i=0;i<14;i++)for(let j=0;j<7;j++){
         const x=205.144+i*8.245,z=-64.721+j*8.141
         B(x,13.927,z,1.236,.889,1.217,0x96734b)
         B(x,14.379,z,1.369,.053,1.341,0xcba375)
      }
      for(let [z,p] of [[-56.404,0],[-24.291,1]])G(202.514,13.459,z,-half,()=>{
         for(let s of both){
            B(s*6.117,8.779,-.224,.483,17.787,.473,coal)
            if(!far)B(0,3.766,0,13.714,.157,.212,coal,0,0,s*.447)
         }
         B(0,12.512,0,20.627,11.816,.634,black)
         if(!far){
           print(p,-5.631,12.472,.324,9.13,11.222)
           sign(p?8:7,4.661,13.385,.328,9.9,1.553)
           sign(67,4.661,11.694,.326,7.396,.757,0xdeb991)
         }
      })
      // Submit the display groups after the two boards in either path.
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }
   G(b.x,0,b.z,b.ry,()=>G(-150,0,115,0,()=>{
      function finish(){Q.dispose();jewel.dispose()}
      const jobs=far?[lobby,one,target,street,north,west,hotelLot,finish]:
         [lobby,socialStair,one,officeFronts,officeCorner,officePorticos,passage,stationHead,crown,
          plazaDining,target,street,southFronts,north,northGallery,west,hotelLot,finish]
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }))
 }
 window.Landmarks ||= {}
 // Staff use the established stationary actor budget. The standing level is
 // the interior finish floor 80 mm above the surveyed grade at each door.
 const exteriorVendors=[
    [129.84,13.309,-90.299,.042],[134.525,13.309,-90.299,-.149],
    [141.57,13.309,-90.301,.103,1],[151.421,13.309,-90.301,-.092,1],
    [164.092,12.798,-104.73,half+.041,1],[164.092,12.478,-121.48,half-.081],
    [112.131,11.916,-146.189,half+.048]
 ].map(([x,y,z,yaw,g])=>({x:x-150,y,z:z+115,yaw,counter:.871,reach:.34,indoor:true,apron:g?'forest':'canvas'}))
 // Small waiting groups stand beside the two station thresholds. Local y
 // follows the apron grade, including the slope east toward Sixth Avenue.
 const exteriorGuests=[
    [25.126,11.93,-148.527,-0.99,'phone'],
    [26.385,11.93,-148.98,-0.968,'view',true],
    [33.183,11.93,-148.821,1.117,'coffee'],
    [34.487,11.93,-148.201,-2.416,'browse'],
    [48.163,11.93,-148.732,-1.881,'view',-1],
    [54.989,11.93,-148.179,-0.172,'coffee'],
    [31.891,12.532,-133.499,-0.712,'view'],
    [29.464,12.532,-129.817,1.142,'phone'],
    [38.228,12.532,-131.117,2.941,'view',true],
    [107.783,11.827,-149.875,0.481,'phone'],
    [110.549,11.847,-149.71,-0.127,'coffee'],
    [113.244,11.866,-149.573,0.415,'view',-1],
    [115.152,11.901,-147.109,-1.442,'coffee'],
    [115.347,11.91,-145.96,-1.816,'browse'],
    [81.773,11.388,-177.783,2.8,'phone'],
    [99.473,11.489,-177.323,-3.091,'view'],
    [107.424,11.539,-177.587,-2.416,'shopping'],
    [115.917,11.624,-177.484,-2.76,'shopping'],
    [117.819,11.637,-177.957,1.629,'phone'],
    [132.262,12.027,-149.722,1.182,'phone'],
    [133.477,12.039,-149.441,-1.762,'view',-1],
    [144.103,12.155,-149.867,-0.447,'browse'],
    [152.021,12.229,-149.882,-1.919,'coffee'],
    [241.409,14.676,-149.236,0.714,'shopping'],
    [247.593,14.792,-149.39,-0.491,'browse'],
    [251.887,14.864,-149.52,0.351,'shopping'],
    [253.344,14.902,-149.896,-0.786,'phone'],
    [257.115,14.903,-149.665,0.228,'view'],
    [263.45,14.961,-149.897,0.595,'shopping'],
    [267.454,14.961,-149.454,-0.081,'browse']
 ].map(([x,y,z,yaw,role,roller])=>({x:x-150,y,z:z+115,yaw,role,roller}))
 window.Landmarks.pennWalk={exteriorGuests,exteriorVendors,label:'West 34th Street',bins,phased:true,phaseMid:true,north:29,lon:-73.99122523659783,lat:40.75075470293597,
  w:584,depth:241,h:244,absoluteY:true,ignoreBins:['1014387','1088970','1088971','1015201'],walk,block,build}
})()
