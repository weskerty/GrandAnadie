'use strict'
// Ground-floor overlays for the Manhattan footprint streamer. No asset requests.
// Interior mapping and signage each use one shared sampler across the city.
;(()=>{
 const cache=new WeakMap(),dark=0x222426,black=0x14181b,gilt=0xb59866
 const paint=[0x243734,0x323433,0x382724,0x535850,0x26333c,0x42262b,0x464849,0x15191a]
 const stone=[0xc4b8a4,0xb2a493,0xaca395,0xd0c7b6,0xc7bcaf,0x978579]
 // Fictional fallback signs. Verified address matches use the separate local
 // name index below and keep the same interior and color categories.
 const signs=[
 ['DELI & GROCERY','HOT SANDWICHES   •   COFFEE   •   COLD CUTS',2,'882624'],
 ['CITY CLEANERS','TAILORING     /     SAME DAY SERVICE',4,'214269'],
 ['FRESH MARKET','FRUITS    •    VEGETABLES    •    ORGANIC',2,'305b38'],
 ['CORNER BAGELS','HAND ROLLED     NEW YORK STYLE',3,'8b392b'],
 ['APOTHECARY','P R E S C R I P T I O N S    +    W E L L N E S S',9,'184c48'],
 ['Eastside Pizza','SLICES    •    WHOLE PIES    •    CALZONES',3,'932421'],
 ['LAUNDRY','WASH & FOLD      •      SELF SERVICE',10,'286180'],
 ['SULLIVAN & SON','H A R D W A R E       A N D       P A I N T',2,'433832'],
 ['NAILS & SPA','MANICURE    •    PEDICURE    •    WAXING',12,'895963'],
 ['Roast House','ESPRESSO     /     PASTRIES',11,'383329'],
 ['清 華     KITCHEN','NOODLES     •     RICE     •     DUMPLINGS',3,'792322'],
 ['BURGERS','SMASHED    •    FRIES    •    SHAKES',3,'342626'],
 ['BARBER SHOP','C U T     •     S H A V E     •     T R I M',15,'282835'],
 ['BOOKSELLERS','USED    •    RARE    •    OUT OF PRINT',9,'2c4539'],
 ['BICYCLES','SALES     •     REPAIRS     •     ACCESSORIES',8,'293137'],
 ['GREEN GRILL','SALAD     /     SOUP     /     JUICE',11,'41623c'],
 ['METRO PHOTO','FILM DEVELOPING    •    PRINTS',2,'323234'],
 ['CAFE ROMA','P A N E     •     C A F F È     •     V I N O',11,'44352e'],
 ['WINE & SPIRITS','IMPORTS        LOCAL        CRAFT',5,'632329'],
 ['LIBERTY DELI','BREAKFAST   •   LUNCH   •   CATERING',2,'21452d'],
 ['FALAFEL','F R E S H     M E D I T E R R A N E A N',3,'6d341d'],
 ['BROADWAY DINER','B R E A K F A S T      A L L      D A Y',3,'9b3332'],
 ['THE PRINT SHOP','COPY     /     DESIGN     /     SHIP',2,'203745'],
 ['RECORDS','N E W     A N D     U S E D     V I N Y L',9,'373234'],
 ['D U N E','NEW YORK',4,'302a25'],
 ['V A N D A M','FINE LEATHER GOODS',4,'1a201e'],
 ['MORROW','S T U D I O',13,'483e33'],
 ['STREET LEVEL','CONTEMPORARY ART',12,'1f2424'],
 ['maison claire','P A R I S      •      N E W  Y O R K',13,'594842'],
 ['M E R C E R','DESIGN GALLERY',12,'1c2127'],
 ['Form  +  Field','FURNITURE   /   LIGHTING',15,'423b31'],
 ['BAR LUCIA','C U C I N A      E      V I N I',11,'49242b'],
 ['L U M E','N E W   Y O R K',7,'262524'],
 ['W E S T   /   5','ATHLETIC DEPT.',4,'283033'],
 ['Café June','P Â T I S S E R I E',11,'284138'],
 ['K I T O','TOKYO     •     NEW YORK',4,'191a18'],
 ['GRAY & VALE','J E W E L E R S',13,'35342e'],
 ['COFFEE CLUB','SINGLE ORIGIN      /      ROASTERS',11,'23413d'],
 ['STUDIO  K','A R C H I T E C T U R E   +   I N T E R I O R S',12,'3e3a37'],
 ['The Archive','V I N T A G E     C O L L E C T I O N',4,'512f22'],
 ['Hudson Optical','E Y E W E A R     +     E Y E C A R E',13,'283d45'],
 ['C O M M O N','B A K E R Y',11,'3f3028'],
 ['B R A S S','COCKTAILS    •    DINNER',5,'262629'],
 ['NORTH  BANK','PERSONAL     /     BUSINESS',7,'243d53'],
 ['BLUE RIBBON','MARKET  &  DELICATESSEN',2,'243355'],
 ['THE FLORIST','F L O W E R S    A N D    P L A N T S',14,'304732'],
 ['P A R K','DAILY     /     MONTHLY     •     24 HRS',6,'22364d'],
 ['LOADING','KEEP CLEAR AT ALL TIMES',6,'453d38']
 ]
 function lettering(c,from=0,to=signs.length){
  c.textAlign='center'; c.textBaseline='middle'
  for(let j=from;j<to;j++){
   const [name,caption,,bg]=signs[j],cls=j<24||j>=44,serif=/[a-z]/.test(name)||j%3===1
   c.save(); c.translate(j%4*512,Math.floor(j/4)*128)
   c.fillStyle='#'+bg;c.fillRect(0,0,512,128)
   const gold=serif?'#f4d9a1':'#fff7eb'
   c.strokeStyle=gold;c.lineWidth=1.5
   if(j%3!==0)c.strokeRect(9,9,494,110)
   if(cls&&j%2===0){c.fillStyle=gold;c.fillRect(16,85,480,26)}
   c.fillStyle=gold
   c.font=(serif?'bold 55px Georgia':cls?'900 62px Arial':'500 51px Arial')
   c.fillText(name,256,cls?52:53,452)
   c.fillStyle=cls&&j%2===0?'#'+bg:gold
   c.font=cls?'bold 17px Arial':'14px Arial';c.fillText(caption,256,98,456)
   c.restore()
  }
  if(to<signs.length)return
  for(let i=0;i<10;i++){
   c.fillStyle='#201e1b';c.fillRect(i*128,1536,128,160)
   c.font='bold 107px Georgia';c.fillStyle='#f9d79f';c.fillText(i,64+i*128,1610)
  }
  // The unused strip next to the numerals holds the brasswork. Its small
  // front faces share the same batched material as the address plates.
  for(let slot=0;slot<6;slot++){
   c.save();c.translate(1280+128*slot,1536)
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
   const silver=slot===1||slot===4,metal=c.createLinearGradient(0,0,128,24)
   const tones=silver?['#494c4c','#a8a9a2','#f0f2ea','#a4a7a8','#777978']:
        ['#624125','#c59657','#ffdfa2','#ac783a','#60422e']
   tones.forEach((v,i)=>metal.addColorStop([0,.16,.38,.55,1][i],v))
   box(0,0,128,160,'#2e2822');box(4,4,120,152,metal)
   for(let j=6;j<154;j+=2)box(4,j,120,1,j%3?'#ffffff18':'#30191727')
   for(let u of [12,116])for(let v of [11,149]){
    disc(u,v,4,'#392b1f');disc(u,v-1,3,tones[2]);box(u-3,v-1,6,1,'#372d20')
   }
   if(slot<2){
    box(21,16,86,48,'#24221e')
    for(let j=21;j<=59;j+=5)box(22,j,84,2,tones[3])
    const rows=slot?5:2
    for(let j=0;j<rows;j++){
     const y=80+j*58/rows
     box(19,y-4,60,9,'#453a30');box(22,y-3,54,6,'#ebdfc5')
     disc(95,y,6,'#342d22');disc(95,y-1,4,tones[2])
    }
   }else if(slot===2){
    box(17,32,94,102,'#392a21');box(18,38,92,73,metal)
    box(18,40,92,4,'#fae8c8');box(18,107,92,10,'#1e1812')
   }else if(slot<5){
    for(let y of [37,122]){
     disc(64,y,21,'#42382c');disc(64,y-2,19,tones[1]);disc(64,y-4,16,metal)
    }
    disc(64,132,5,'#32271b');box(61,133,6,7,'#32271b')
   }
   c.restore()
  }
  const plates=['P','OPEN','EXIT','NO PARKING','DELIVERY','SALE','PUSH','ATM']
  plates.forEach((text,i)=>{
   const x=i%4*512,y=1700+Math.floor(i/4)*170
   c.fillStyle=['#154482','#872522','#1d583a','#b32620','#232528','#932322','#171917','#263e77'][i]
   c.fillRect(x,y,512,170);c.strokeStyle='#f3eee7';c.strokeRect(x+10,y+10,492,150)
   c.font='bold 110px Arial';c.fillStyle='#f3eee7';c.fillText(text,x+256,y+88,434)
  })
 }
 // Painted miniature rooms. Trim, mullions and entries in front are real geometry.
 function rooms(c,rand){
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const gradient=(y,h,a,b)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  const lamp=(x,y)=>{rect(x,0,2,y,'#43392c');rect(x-17,y-5,35,10,'#ffdf9f');rect(x-12,y-4,24,7,'#fffdf4')}
  const plant=(x,y)=>{
   rect(x-14,y-40,28,42,'#3b342c')
   for(let i=0;i<38;i++){
    c.beginPath();c.ellipse(x+rand()*54-27,y-43-rand()*82,6,17,rand()*2-1,0,7)
    c.fillStyle=['#39552f','#182c1e','#586034'][i%3];c.fill()
   }
  }
  function oval(x,y,w,h,col,angle=0){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
  }
  function dining(j){
   rect(0,0,384,384,gradient(0,384,'#38312c','#ae7444'))
   for(let y=0;y<233;y+=15)for(let x=-(y%2)*20;x<384;x+=42)
    rect(x,y,40,13,j===17?'#a45736':'#af9169')
   if(j===16){
    for(let i=0;i<4;i++){
     const x=8+i*94
     rect(x,42,87,171,'#3e2b24')
     for(let row=0;row<3;row++){
      rect(x+5,50+row*52,77,5,'#ffd084')
      for(let m=0;m<6;m++)oval(x+12+m*11,78+row*52,6,19,'#ce8947',.28)
     }
    }
    rect(0,201,384,183,'#503229')
    for(let y of [228,273,318]){
     rect(0,y-9,384,6,'#ffca80')
     for(let x=14;x<384;x+=32){
      oval(x,y+18,15,7,'#b26c2d');oval(x,y+13,13,7,'#f3bc62')
      for(let n=-1;n<=1;n++)oval(x+n*6,y+12,2,6,'#ffda8e',.39)
     }
     rect(0,y+24,384,7,'#231e19')
     for(let x of [32,131,218,318])rect(x,y+24,19,8,'#eadcc6')
    }
    for(let x of [2,129,257,379])rect(x,201,6,183,'#271f19')
   }else if(j===17){
    oval(190,158,99,89,'#483127');oval(190,160,83,71,'#22160c')
    for(let i=0;i<19;i++)oval(136+rand()*109,160,6,7+rand()*26,'#ff922c',.35)
    rect(0,166,384,218,'#694738');rect(0,165,384,12,'#33261d')
    rect(0,254,384,130,'#64544b')
    for(let x=0;x<384;x+=14)rect(x,264,4,120,'#342921')
    rect(0,247,384,17,'#d5c8b4')
    for(let x of [56,187,328]){
     oval(x,232,62,18,'#efa94d');oval(x,228,56,16,'#d85f2e')
     for(let i=0;i<21;i++)oval(x+rand()*76-38,220+rand()*17,5,3,i%3?'#f8d792':'#8c2916')
    }
   }else if(j===18){
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*96,y=89+j*68
     rect(x,y,94,63,'#4b3522')
     for(let a=0;a<26;a++){
      let px=x+9+rand()*76,py=y+8+rand()*38
      oval(px,py,9,10,['#c23217','#e8a624','#70923e','#d67028','#729e39'][(i+j)%5])
      oval(px-3,py-3,2,3,'#f8df9d7f')
     }
     rect(x,y+48,94,14,'#b69160');rect(x+34,y+45,29,13,'#ffeab9')
    }
   }else{
    rect(27,72,330,142,'#222121')
    for(let x of [38,145,253]){
     rect(x,83,89,11,'#ffdca0')
     for(let n=0;n<9;n++)rect(x,111+n*10,50+rand()*39,2,'#e9d1ac')
    }
    rect(0,239,384,145,'#98351e')
    for(let x=0;x<384;x+=23)rect(x,245,3,66,'#642912')
    rect(0,311,384,73,'#463124')
    for(let x of [74,298]){
     rect(x-8,280,16,104,'#261f1d');oval(x,281,65,12,'#d8b992')
     rect(x-9,261,16,14,'#9b5c34');oval(x,253,14,12,'#546d31')
    }
   }
   for(let x of [54,190,331])lamp(x,42)
  }
  for(let j=0;j<20;j++){
   c.save();c.translate(j%4*384,Math.floor(j/4)*384)
   c.beginPath();c.rect(0,0,384,384);c.clip()
   rect(0,0,384,384,gradient(0,384,'#47413d',j===12?'#edddd0':'#c49465'))
   if(j>=16)dining(j)
   else if(j===0||j===8){
    rect(0,0,384,384,j?'#453f36':'#593120')
    for(let i=0;i<170;i++)rect(rand()*384,0,rand()*3,384,rand()<.5?'#ffffff0c':'#120a091c')
    for(let x of [32,203])for(let y of [27,245]){
     let h=y===27?198:114
     rect(x,y,149,h,'#281910');rect(x+4,y+3,143,h-6,'#846345');rect(x+10,y+9,130,h-17,'#271d18')
     rect(x+16,y+14,120,h-29,j?'#3a3733':'#603724')
    }
   } else if(j===1||j===10||j===6){
    rect(0,0,384,384,'#262220')
    if(j===1)for(let i=0;i<112;i++)rect(i*3.5,0,4,384,gradient(0,384,'#b5a589','#544736'))
    const n=j===6?35:j===10?25:12
    for(let i=0;i<n;i++)rect(0,i*11,384,11,gradient(i*11,11,j===6?'#a8a29c':'#d0bda0','#434442'))
    if(j===6){for(let i=0;i<256;i++)rect(rand()*384,0,rand()*3,384,'#302f2912')}
    if(j===1){for(let i=0;i<70;i++)rect(rand()*384,130,rand()*10,260,'#00000020');plant(72,392)}
   } else if([2,5,9].includes(j)){
    for(let y=48;y<370;y+=61){
     rect(0,y,384,61,gradient(y,61,'#1e1b16','#92673d'));rect(0,y,384,3,'#ffe3a9')
     for(let x=-2;x<384;){
      const h=22+rand()*30,w=(j===5?8:7)+rand()*(j===2?18:7),color=j===5?'#34231b':['#b0ae9b','#882121','#ddddc4','#5c7c54','#dd922b','#774632','#3f5267'][Math.floor(rand()*7)]
      rect(x,y+56-h,w,h,color);rect(x,y+60-h,w,4,'#fff6c778');rect(x,y+39,w,8,'#f6dfb5b3')
      if(j===5)rect(x+w*.3,y+47-h,w*.4,10,color)
      x+=w+1+rand()*3
     }
     rect(0,y+56,384,6,'#221c17')
    }
    for(let x of [5,188,374])rect(x,45,6,336,'#30291f')
   } else if([4,13].includes(j)){
    rect(0,0,384,384,gradient(0,384,'#eee4d2','#5d5546'))
    for(let x of [27,357])rect(x,28,4,350,'#4b4035')
    rect(28,114,328,4,'#312e2b')
    for(let x=36;x<315;x+=22+rand()*16){
     rect(x+19,116,3,20,'#392e28')
     const col=['#e1ceb1','#625038','#171717','#8c3c1f','#23333b','#fff9eb'][Math.floor(rand()*6)]
     rect(x+4,136,33,96+rand()*66,col);rect(x,142,44,65,col);rect(x+2,143,6,106,'#00000025')
    }
    lamp(86,36);lamp(290,36)
   } else if([3,11].includes(j)){
    for(let x of [30,201]){
     rect(x,44,153,114,'#251d16')
     for(let n=0;n<9;n++)rect(x+8,55+11*n,66+rand()*62,2,'#f8e8c6')
    }
    rect(0,207,384,177,'#442e22');for(let i=0;i<24;i++)rect(i*16,214,3,170,'#281c13')
    rect(0,202,384,9,'#e0caa3')
    rect(122,163,94,38,'#55504c')
    for(let x of [57,272,306])lamp(x,83)
    for(let x of [22,178,322]){rect(x,273,62,12,'#281a14');rect(x+28,285,7,99,'#28231e')}
   } else {
    for(let i=0;i<6;i++)rect(i*64,0,1,384,'#453d37')
    rect(87,61,210,143,'#241f1b');rect(94,68,196,129,'#fff6dd')
    rect(113,75,103,104,j===7?'#483e32':'#ba6036');rect(200,87,66,78,'#344445')
    rect(33,242,312,110,'#543d2c');rect(33,242,312,8,'#f4dfbc')
    for(let x of [50,336]){plant(x,373);lamp(x,65)}
    if(j===14)for(let i=0;i<20;i++)plant(rand()*384,150+rand()*230)
   }
   rect(0,0,384,384,gradient(0,384,'#09080238','#06030370'))
   c.restore()
  }
 }
 function resources(k,jobs){
  const T=k.T
  // Pure geometry probes can also run in Node, without a browser canvas.
  const atlas=(size,draw)=>typeof document==='undefined'?null:k.tex(size,size,draw)
  const panel=new T.MeshStandardMaterial({map:atlas(2048,c=>{
   if(!jobs){lettering(c);return}
   for(let i=0;i<signs.length;i+=4)jobs.push(function signsRow(){
     lettering(c,i,Math.min(i+4,signs.length))
     k.raster?.(c)
   })
  }),roughness:.63})
  panel.userData.noShadow=true
  k.night?.tint(panel,'sign',.815)
  // Shared across the entire city. The first staged shop can be
  // cancelled halfway through painting and resumed under another row.
  function publishPanel(){
    if(!panel.map)return
    k.shared.shopPanels=panel.map
    k.prepare?.queueTexture?.(panel.map)
  }
  if(jobs)jobs.push(publishPanel)
  else publishPanel()
  // Encode physical dimensions and room tile as three vertex colors so k.add
  // batches the entire block including windows into one draw. World-space ray
  // to back and side walls, fitted with a narrow threshold and reflective sky.
  const glazing=window.CityShopDepth?.(k) ?? new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),rooms:{value:typeof document==='undefined'?null:k.tex(1536,1920,c=>rooms(c,k.rng(9102)))}},
   vertexColors:true,fog:true,vertexShader:`
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    varying vec3 dim,world,n;
    varying vec2 st;
    void main(){
     dim=color; st=uv; n=normal; world=(modelMatrix*vec4(position,1.)).xyz;
     vec4 mvPosition=viewMatrix*vec4(world,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
     #include <logdepthbuf_vertex>
    }`,
   fragmentShader:`
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    varying vec3 dim,world,n;
    varying vec2 st;
    uniform sampler2D rooms;
    void main(){
     #include <logdepthbuf_fragment>
     vec3 view=normalize(cameraPosition-world);
     float face=max(.01,dot(view,n));
     vec2 ray=vec2(view.z*n.x-view.x*n.z,-view.y)/face;
     float tile=floor(dim.z+.5);
     bool solid=tile==0.||tile==6.||tile==8.;
     float depth=solid?0.:(tile==1.||tile==10.?.14:min(dim.x*.55,1.85));
     vec2 dr=ray*depth/dim.xy;
     vec2 bounds=abs(step(vec2(.0),dr)-st)/max(abs(dr),vec2(.00001));
     float hit=clamp(min(bounds.x,bounds.y),.0,1.);
     vec2 roomUV=st+hit*dr;
     bool side=bounds.x<bounds.y;
     if(hit<.999) {
      if(side) roomUV.x=dr.x>0.?1.-hit:hit;
      else roomUV.y=dr.y>0.?.99:.015;
     }
     if(!solid) {
      // Crop narrow sidelights instead of squeezing full-width dioramas.
      float aspect=dim.x/dim.y;
      float fit=clamp(aspect,.15,1.);
      roomUV.x=mix(.5,roomUV.x,fit);
      if(aspect>1.75)roomUV.x=fract(roomUV.x*floor(aspect+.4));
     }
     vec2 sampleUV=(vec2(mod(tile,4.),4.-floor(tile/4.))+clamp(roomUV,.008,.992))*vec2(.25,.2);
     vec3 col=texture2D(rooms,sampleUV).rgb;
     if(hit<.999) {
      if(side) {
       if(tile==2.||tile==5.||tile==9.||tile==18.)col*=.4;
       else{
        col=vec3(.084,.066,.05)*(.56+.54*st.y);
        col+=vec3(.059,.052,.045)*smoothstep(.14,.31,hit)*smoothstep(.1,.35,1.-hit);
        if(roomUV.y<.075)col*=.45;
       }
      }else{
       col=dr.y>.0?vec3(.15,.126,.097):vec3(.072,.053,.041);
       vec2 floorGrid=fract(vec2(hit*depth,roomUV.x*dim.x)*1.27);
       col*=.69+.31*smoothstep(0.,.03,min(floorGrid.x,floorGrid.y));
       if(dr.y>.0&&abs(floorGrid.x-.5)<.045&&abs(floorGrid.y-.5)<.31)col=vec3(.94,.86,.76);
      }
      col*=.67+.33*smoothstep(.0,.23,1.-hit);
     }
     if(!solid){
      vec2 street=vec2(dot(world.xz,vec2(n.z,-n.x)),world.y)+ray*17.;
      vec2 win=fract(street/vec2(2.34,3.6));
      float sill=step(.19,win.x)*step(win.x,.74)*step(.20,win.y)*step(win.y,.79);
      vec3 wall=mix(vec3(.41,.31,.24),vec3(.09,.14,.17),sill);
      float roof=20.+13.*fract(floor(street.x*.075)*.714);
      wall=mix(wall,vec3(.43,.52,.61),step(street.y,0.));
      wall=mix(wall,vec3(.72,.85,1.),step(roof,street.y));
      float fresnel=.094+.46*pow(1.-face,3.);
      col=mix(col*vec3(.77,.80,.83),wall,fresnel);
     }
     vec2 edge=min(st,1.-st)*dim.xy;
     col*=.54+.46*smoothstep(.0,.115,min(edge.x,edge.y));
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
  })
  glazing.userData.noShadow=true
  const pane=new T.PlaneGeometry(),paper=new T.PlaneGeometry(),M=new T.Matrix4()
  pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  return {panel,glazing,pane,paper,M}
 }
 // Optional local business names from sources/signs.cjs. A signed edge key
 // avoids repeating a real tenant on every exposed face of a corner building.
 const directories=new WeakMap()
 // Room profiles 21–32 use compact merchandise displays in the existing
 // interior atlas. Only ordinary closed shops opt in. In particular, some
 // registered trades share the photo-shop sign index without being labs.
 const specialty={6:22,7:32,13:21,14:23,16:24,22:26,23:25,27:31,29:27,30:27,32:31,36:28,38:31,40:29,43:30}
 const edgeKey=(x,z)=>Math.round(x*100+1e-5)+'/'+Math.round(z*100+1e-5)
 window.CityShopSigns=function(k,buffer){
  if(!buffer)return 0
  const bytes=ArrayBuffer.isView(buffer)?new Uint8Array(buffer.buffer,buffer.byteOffset,buffer.byteLength):new Uint8Array(buffer)
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if(bytes.length<8||view.getUint32(0)!==0x53474e31)return 0
  const decoder=new TextDecoder(),count=view.getUint32(4,true),table=new Map()
  let at=8
  for(let i=0;i<count;i++){
   if(at+17>bytes.length)return 0
   const id=view.getUint32(at,true),key=view.getInt32(at+4,true)+'/'+view.getInt32(at+8,true)
   const u=bytes[at+12]/255,j=bytes[at+13],num=view.getUint16(at+14,true)
   const n=bytes[at+16];at+=17
   if(n>100||at+n>bytes.length||!n||j>=46)return 0
   const name=decoder.decode(bytes.subarray(at,at+n));at+=n
   let edges=table.get(id)
   if(!edges)table.set(id,edges=new Map())
   let tenants=edges.get(key)
   if(!tenants)edges.set(key,tenants=[])
   tenants.push({name,j,u,num})
  }
  if(at!==bytes.length)return 0
  directories.set(k.shared,table)
  return count
 }
 // Authored block faces can combine or divide the original street edges.
 // Reuse the survey only when both the building and the tenant still match.
 window.CityShopSigns.profile=function(k,id,name){
   const edges=directories.get(k.shared)?.get(+id)
   if(!edges)return
   for(const tenants of edges.values())for(const tenant of tenants)if(tenant.name===name){
     const j=tenant.j
     const salon=j===12?19:j===8?(/BARBER|HAIR|\bCUTS?\b|COIFFURE|PELUQUERIA/.test(name)?19:20):
       j===16&&!/PHOT|FILM|CAMERA/.test(name)?32:specialty[j]||0
     return {j,salon}
   }
 }
 // One small shared glyph atlas for thousands of different signs. Bake the
 // text into the same streamed meshes as the architecture, no DOM per tenant.
 // Four spare rows of the sign texture. Original hand-painted window cards,
 // screens, enamel and vinyl, all sharing the sign batch. No photo textures.
 function storefrontArt(c,r,jobs,finishPaint){
  const cards=jobs?[]:null
  function paint(i,w,draw){
   function card(){
    c.save();c.translate(i%16*96,(3+4*Math.floor(i/16))*96)
    c.beginPath();c.rect(1,1,w*96-2,94);c.clip()
    draw();c.restore()
   }
   if(cards)cards.push(card)
   else card()
  }
  function box(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
  function text(s,x,y,size,w,t,font='bold @px Arial'){
   c.font=font.replace('@',size);c.fillStyle=t;c.fillText(s,x,y,w)
  }
  function oval(x,y,a,b,t,angle=0){
   c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
  }
  const gold='#e9ba64',linen='#f7edd4',coal='#202428',navy='#132f56'
  // These are graphic motifs, deliberately omitting prices, awards, hours
  // and other claims we don't have in the business directory.
  const boards=[
   ['Deli','Sandwiches','Hot & Cold','Coffee'],['Market','FRESH','Grocery','Produce'],
   ['Bakery','Breads','Pastry','Dessert'],['Pizza','SLICES','Pies','Toppings'],
   ['Coffee','Espresso','Cappuccino','Latte'],['Menu','Appetizers','Entrees','Desserts'],
   ['Bar','Welcome','Cocktails','Wine'],['Salon','Services','Styling','Appointments'],
   ['Barber','TRIM','Cuts','Shave'],['Wines','White','RED','Rosé'],
   ['Pharmacy','Rx','Prescriptions','Health'],['Fleurs','Flowers','&','Bouquets'],
   ['Pâtisserie','Croissant','Focaccia','Espresso'],['Menu','Lunch','Dinner','Dessert'],
   ['Kitchen','To Go','Grill','Menu'],['Fresh','Juices','&','Smoothies']
  ]
  boards.forEach(([title,...lines],i)=>paint(i,1,()=>{
   let invert=[2,4,5,7,9,10,11,12].includes(i)
   let fg=invert?coal:linen,accent=invert?'#943930':gold
   box(0,0,96,96,invert?linen:i===3?'#184635':coal)
   for(let x of [5,90])box(x,6,1,85,fg)
   for(let y of [6,31,89])box(5,y,86,1,fg)
   text(title,48,20,20,77,accent,'italic bold @px Georgia')
   lines.forEach((s,j)=>text(s,48,43+j*18,j===1?14:12,74,fg,j===1?'italic @px Georgia':'bold @px Arial'))
   for(let a=0;a<130;a++)box(r()*96,r()*96,1,1,'#91663336')
  }))
  paint(16,2,()=>{
   box(0,0,192,96,'#78736d')
   for(let i=6;i<94;i+=9){
    box(6,i,180,5,'#1f2121');box(6,i+5,180,2,'#c5bda8')
    for(let j=14;j<188;j+=19)box(j,i,2,5,'#3c3d39')
   }
   for(let x of [4,188])for(let y of [5,90])oval(x,y,1.8,1.8,coal)
  })
  paint(18,3,()=>{
   for(let a=0;a<380;a++){
    let y=r()**3*37
    box(r()*288,r()<.31?y:94-y,.4+r()*1.4,2+r()*16,r()<.6?'#79695777':'#9b806291')
   }
   for(let a=0;a<130;a++)box(r()*288,r()*96,r()*17,r()+.7,r()<.5?'#ebddc08a':'#13100d99')
  })
  paint(21,1,()=>{
   box(6,7,84,82,linen);box(9,10,78,76,'#195471');box(12,13,72,70,linen)
   text('NOTICE',48,24,17,69,'#235271')
   for(let a=0;a<7;a++)box(18,35+a*5,35+r()*24,2.6,coal)
   box(18,74,32,4,'#8d2529')
  })
  paint(22,1,()=>{
   box(4,5,88,85,'#eeeeea')
   for(let x of [6,49])for(let y of [8,50]){
    box(x,y,40,36,[navy,'#357ea4','#a32622','#2a4239'][(x>9?1:0)+(y>9?2:0)])
    if(x===49&&y===8){
     oval(x+16,y+17,10,10,'#ee3725');oval(x+25,y+17,10,10,'#e7b035')
    }else{
     for(let i=0;i<2;i++)box(x+6,y+10+i*9,28-i*9,5,linen)
    }
   }
  })
  paint(23,1,()=>{
   box(8,4,80,89,'#f5f5ee')
   text('NYC',48,12,11,65,'#1c2e36')
   text('A',48,48,77,67,'#245293')
   text('11 AUG 2025',48,84,9,70,'#29384c')
  })
  paint(24,1,()=>{
   for(let [d,t] of [[46,'#187743'],[43,linen],[40,coal],[36,'#dcbd75'],[35,coal]])oval(48,48,d,d,t)
   text('PIZZA',48,50,33,85,'#ff492b')
   for(let y of [29,70])box(31,y,34,2,'#ffd492')
  })
  paint(25,1,()=>{
   for(let [d,t] of [[46,'#986330'],[44,gold],[40,'#3b3027'],[38.5,gold],[36,'#4d3421']])oval(48,48,d,d,t)
   text('C',47,51,62,60,linen,'italic bold @px Georgia')
  })
  paint(26,2,()=>{
   box(0,0,192,96,'#191917')
   for(let i=0;i<400;i++){
    const t=27+r()*47
    oval(r()*192,r()*96,4,3,'rgb('+t+','+(t*1.25)+','+(t*.67)+')',r()*6)
   }
   for(let i=0;i<80;i++)oval(r()*192,r()*96,2,3,r()<.63?'#aa94b1':'#eecb7f',r()*6)
  })
  paint(28,4,()=>{
   text('Croissant et Café',192,48,50,313,linen,'italic bold @px Georgia')
   for(let x of [18,366])oval(x,48,5,5,gold)
  })
  // Window borders and terminals, several colours of fluted shade.
  for(let i=0;i<4;i++)paint(32+i*4,4,()=>{
   let t=['#f2e2ba','#19775e','#a8382d','#e2d8bd'][i]
   if(i===2){
    box(0,0,384,34,'#fff')
    for(let xx=0;xx<384;xx+=48){
     oval(xx+24,28,24,57,'#fff')
     oval(xx+24,28,23,51,'#aea189')
     oval(xx+24,28,22,47,'#fff')
    }
   }else if(i===3){
    for(let x=0;x<384;x+=16){
     box(x,0,13,96,'#323638');box(x,0,2,96,t)
     for(let y=0;y<96;y+=4)box(x,y,13,1,'#161918')
    }
   }else{
    for(let y of [27,40,55,67])box(8,y,368,y===40||y===55?6:2,t)
    for(let x of [58,192,326]){
     oval(x,48,14,23,t);oval(x,48,9,16,'#272926');oval(x,48,5,10,t)
    }
   }
  })
  ;['Bakery','Pizzeria','Coffee','Barber','Market','Bar','Salon','Deli'].forEach((s,i)=>paint(48+2*i,2,()=>{
   text(s,96,50,62,171,linen,'italic bold @px Georgia')
   box(47,82,98,1.5,gold);box(35,15,122,1.5,gold)
  }))
  if(cards){
    // Preserve the random stream across cards and keep the cursor with
    // the shared sheet. A second site can resume a cancelled first owner.
    let next=0
    jobs.push(function windowArt(){
      const until=performance.now()+.95
      do{cards[next++]()}while(next<cards.length&&performance.now()<until)
      finishPaint()
      if(next<cards.length)jobs.unshift(windowArt)
    })
  }
 }
 function letters(k,jobs){
  const T=k.T,chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&'.,:!+?/-Ø",fonts=['900 75px Arial','bold 72px Georgia','italic bold 68px Georgia','600 63px Arial']
  const metrics=[],side=96,dim=1536
  const map=typeof document==='undefined'?null:k.tex(dim,dim,c=>{
   c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff'
   // Keep each font's rasterization with its staged paint work. Chrome
   // can defer the entire sheet until the first GPU upload. Never read
   // pixels here on a hardware canvas or during synchronous startup.
   const cpu=c.getContextAttributes?.()?.willReadFrequently
   function finishPaint(){if(cpu)c.getImageData(0,0,1,1)}
   function glyphs(i){
    c.font=fonts[i]
    for(let j=0;j<chars.length;j++){
     const slot=i*64+j,x=(slot%16+.5)*side,y=(Math.floor(slot/16)+.5)*side
     c.fillText(chars[j],x,y+3,83);metrics[slot]=Math.min(83,c.measureText(chars[j]).width)/side
    }
   }
   for(let i=0;i<fonts.length;i++){
    if(jobs)jobs.push(function characters(){glyphs(i);finishPaint()})
    else glyphs(i)
   }
   storefrontArt(c,k.rng(991831),jobs,finishPaint)
   if(jobs)jobs.push(publish)
  })
  // This page is citywide. A staged row can hand it to the upload queue
  // when the last glyphs and all window cards have actually been painted.
  function publish(){
    k.shared.shopGlyphs=map
    k.prepare?.queueTexture?.(map)
  }
  if(map&&!jobs)publish()
  const ink=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.34})
  k.night?.tint(ink,'sign',.96)
  ink.userData.noShadow=true
  const quad=new T.PlaneGeometry(),tone=new T.Color(),M=new T.Matrix4()
  quad.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
  const write=(name,x,y,z,w,h,face,color,ry=0,arch=0)=>{
   const line=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   const pad=face===3?.137:.037,slots=[]
   let total=0
   for(const c of line){
    const glyph=chars.indexOf(c),s=glyph+64*face
    if(glyph<0){total+=.29;continue}
    const advance=(metrics[s]||.58)+pad
    slots.push(s,total+advance*.5);total+=advance
   }
   const dx=Math.min(h*1.09,w/(total+.14)),dy=Math.min(h,dx*1.64),co=Math.cos(ry),si=Math.sin(ry)
   tone.set(color)
   for(let j=0;j<4;j++)quad.attributes.color.setXYZ(j,tone.r,tone.g,tone.b)
   M.makeRotationY(ry);const a=M.elements
   a[0]*=dx;a[2]*=dx;a[5]=dy
   for(let i=0;i<slots.length;i+=2){
    const s=slots[i],offset=(slots[i+1]-total*.5)*dx
    for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,(s%16+(j%2?.99:.01))/16,1-(Math.floor(s/16)+(j>1?.99:.01))/16)
    if(arch){
      // Gold leaf on the inside of a plate window. Rotate each glyph
      // tangent to the bow, with its lower line still on a level chord.
      const u=offset*2/(total*dx)
      const angle=-Math.atan(4*arch*u/(total*dx))
      M.makeRotationZ(angle)
      a[0]*=dx;a[1]*=dx;a[4]*=dy;a[5]*=dy
      k.add(quad,ink,M.setPosition(x+offset,y+arch*(1-u*u),z))
    }else k.add(quad,ink,M.setPosition(x+offset*co,y,z-offset*si))
   }
  }
  write.badge=(slot,x,y,z,w,h,span=1,ry=0,tint=0xffffff)=>{
   const u=slot%16,v=3+4*Math.floor(slot/16)
   tone.set(tint)
   for(let i=0;i<4;i++){
    quad.attributes.color.setXYZ(i,tone.r,tone.g,tone.b)
    quad.attributes.uv.setXY(i,(u+(i%2?span-.023:.023))/16,1-(v+(i>1?.977:.023))/16)
   }
   M.makeRotationY(ry);const a=M.elements
   a[0]*=w;a[2]*=w;a[5]=h
   k.add(quad,ink,M.setPosition(x,y,z))
  }
  return write
 }
 // The bands around the opening wear and tarnish very differently from
 // the upper façade. Keep this on the back of the shared stock sheet. It
 // is diffuse artwork, taking both the sun and the night wash in the same
 // way as the three-dimensional trim. First four slots run up the posts.
 const railUV=[
   [0,640,64,384],[64,640,64,384],[128,640,64,384],[192,640,64,384],
   [256,640,384,96],[256,736,384,96],[256,832,384,96],[256,928,384,96],
   [640,640,192,192],[832,640,192,192],[640,832,96,96],[736,832,96,96],
   [640,928,192,96],[832,832,96,192],[928,832,96,192]
 ]
 // Paint the trailing vines and two species on the stock sheet. Distinct
 // leaf backs, midribs, buds and half-lit stems survive close sidewalk views.
 function planterArt(g,i,r){
   const fern=i===13
   function oval(x,y,w,h,a,c){
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
   }
   function stem(x,y,X,Y,w,c){
     g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
   }
   const c=fern?['#1c2818','#38432a','#555e3e','#869257','#b0b780','#ced89d']:
     ['#101a12','#203426','#324b30','#50673c','#8c9a51','#b4bf6e']
   function leaf(x,y,th,s,tone,thin=false){
     const len=s*(thin?.72:.56),w=s*(thin?.15:.34)
     const u=Math.cos(th),v=Math.sin(th),a=x+u*len,b=y+v*len
     oval(a,b,len,w,th,c[tone])
     oval(a+v*w*.44,b-u*w*.44,len*.91,w*.53,th,c[tone+1])
     if(!thin)stem(x,y,a+u*len*.62,b+v*len*.62,.53,'#d1dd974a')
   }
   if(i===12){
     for(let x=11;x<183;x+=16){
       let a=x,b=5,n=2+Math.floor(r()*7)
       for(let j=0;j<n;j++){
         const u=a+(r()-.5)*10,v=b+7+r()*2.5
         stem(a,b,u,v,1.4,c[1])
         for(let s of [-1,1]){
           const y=b+1+r()*4,th=Math.PI*.5+s*(.57+r()*.81)
           leaf(a,y,th,8+5*r(),1+Math.floor(r()*3))
         }
         a=u;b=v
       }
       leaf(a,b,1.67,9,3)
     }
     return
   }
   for(let j=0;j<19;j++){
     const off=(r()+r()-1),start=48+off*25,end=48+off*35
     const top=22+Math.abs(off)*(fern?60:79)+r()*57
     const n=fern?13:10
     let a=start,b=191
     for(let h=1;h<=n;h++){
       const t=h/n,u=start+(end-start)*t+(r()-.5)*7,v=191+(top-191)*t
       stem(a,b,u,v,1.15,fern?'#6d734e':'#544b31')
       for(let s of [-1,1]){
         const tone=Math.min(4,Math.floor(t*1.7+j*.078+r()*1.88))
         leaf(u,v,-Math.PI*.5+s*(.23+r()*.98),(fern?13:9)+r()*8,tone,fern)
       }
       a=u;b=v
     }
     if(fern&&j%3!==0){
       const n=17+r()*5,d=r()*6-3
       stem(a,b,a+d,b-n,1.56,c[3])
       for(let f=0;f<13;f++){
         const t=r(),x=a+t*d+(r()-.5)*6.47,y=b-t*n
         oval(x,y,1.9,2.85,.27,['#ae888f','#ded1c0','#f7f0d6'][f%3])
       }
     }else leaf(a,b,-Math.PI*.5+r()-.5,12,3,fern)
   }
 }
 function joinery(g,i){
   const [left,top,w,h]=railUV[i],rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   let seed=(i+2)*465673
   g.save();g.translate(left,top)
   g.beginPath();g.rect(0,0,w,h);g.clip()
   if(i>=12){planterArt(g,i,rand);g.restore();return}
   if(i>=10)g.scale(.5,.5)
   function rect(x,y,W,H,color){g.fillStyle=color;g.fillRect(x,y,W,H)}
   function ellipse(x,y,W,H,color,a=0){
     g.fillStyle=color;g.beginPath();g.ellipse(x,y,W,H,a,0,Math.PI*2);g.fill()
   }
   function strip(x,y,W,H,tones,vertical=false){
     const t=g.createLinearGradient(x,y,x+(vertical?0:W),y+(vertical?H:0))
     for(let j=0;j<tones.length;j++)t.addColorStop(j/(tones.length-1),tones[j])
     rect(x,y,W,H,t)
   }
   const bronze=['#2e241c','#ad8054','#f6d591','#945f33','#4d3624']
   const cast=['#171c1e','#3e484a','#535f60','#343a3c','#1a2123']
   const milk=['#5c5447','#b5a68d','#fff2d1','#dfd4b9','#837a6c']
   const steel=['#212320','#696963','#abab9f','#655e50','#383630']
   const colors=[cast,milk,bronze,steel][i%4]
   const bright=colors[2],ink=colors[0],mid=colors[1]
   function stud(x,y,r){
     ellipse(x+1,y+1.5,r+1.3,r+1.3,ink)
     ellipse(x,y,r,r,mid)
     ellipse(x-.2*r,y-.26*r,.71*r,.58*r,bright)
   }
   function bloom(x,y,r){
     ellipse(x,y,r,r,ink);ellipse(x,y,r*.94,r*.94,mid);ellipse(x,y,r*.86,r*.86,ink)
     for(let n=0;n<8;n++){
       const a=n*Math.PI*.25,u=x+Math.cos(a)*r*.496,v=y+Math.sin(a)*r*.496
       ellipse(u,v,r*.32,r*.15,mid,a)
       ellipse(u-.6,v-.9,r*.266,r*.045,bright,a)
     }
     stud(x,y,r*.21)
   }
   rect(0,0,w,h,ink)
   if(i<4){
     // Scalloped casting, painted timber, reeded bronze or jointed ashlar.
     if(i===3){
       for(let row=0;row<6;row++){
         const y=row*64
         rect(0,y,64,62,row%3===0?'#b3a68f':row%2?'#b7a991':'#a69b89')
         rect(0,y,64,3,'#e9dfc5');rect(0,y+57,64,5,'#7c6e5d')
         for(let j=0;j<19;j++)
           rect(rand()*63,y+rand()*62,2+rand()*11,1.2,rand()>.5?'#85725833':'#ece0c833')
       }
       for(const x of [4,57])rect(x,0,2,h,'#63534197')
     }else{
       strip(3,0,58,h,colors)
       for(const x of [3,52])strip(x,0,9,h,colors)
       if(i===0){
         for(let x=14;x<50;x+=7)strip(x,38,7,308,['#566265','#1a1e1f','#1f2426','#384445','#69716d'])
         for(const y of [33,345])strip(11,y,42,6,cast,true)
         for(const y of [19,365])bloom(32,y,13)
       }else if(i===1){
         for(const [y,H] of [[12,63],[83,209],[300,72]]){
           rect(14,y,36,H,ink);rect(16,y+3,32,H-5,'#dfd1b7')
           rect(19,y+7,25,H-10,'#b8aa8e');rect(23,y+10,18,H-16,'#ddcfb9')
           rect(17,y+H-6,29,3,bright)
         }
         for(let y of [41,334])bloom(32,y,11)
       }else{
         rect(13,0,38,h,ink)
         for(const x of [15,23,31,39,47])strip(x,0,4,h,bronze)
         for(const y of [22,48,332,358])strip(11,y,42,6,bronze,true)
       }
     }
     strip(0,0,w,h,['#150e0bbd','#1e1b1500','#00000000','#00000000','#3223181e','#23150bce'],true)
   }else if(i<8){
     strip(0,2,w,h-4,colors,true)
     rect(0,12,w,67,ink);rect(0,16,w,57,mid)
     if(i===4||i===5){
       // Square dentils and regularly spaced iron flowers. Tiny chips and
       // uneven reflected light break up an otherwise exact repeat.
       for(let x=0;x<384;x+=32){
         rect(x+6,18,23,47,ink)
         if(i===4||x%96===32){
           strip(x+3,17,23,39,colors)
           rect(x+3,15,23,6,bright);rect(x+3,53,23,4,colors[3])
         }else bloom(x+14,40,13)
       }
       rect(0,17,w,10,'#06070672')
     }else if(i===6){
       for(let x=0;x<384;x+=48){
         strip(x+2,16,44,56,bronze);rect(x+7,16,34,56,ink)
         for(let q=-1;q<=1;q++){
           const t=x+21+q*9
           rect(t,23+Math.abs(q)*15,6,47-Math.abs(q)*15,mid)
           rect(t,23+Math.abs(q)*15,2,47-Math.abs(q)*15,bright)
         }
       }
     }else{
       for(let x=0;x<384;x+=96){
         rect(x+2,17,89,52,colors[3]);rect(x+3,18,86,2,colors[2])
         stud(x+16,44,5);stud(x+78,44,5)
       }
     }
     for(const y of [8,77])strip(0,y,w,8,colors,true)
   }else if(i===8||i===9){
     // The jamb and frieze share their rosette, but capitals and the cast
     // footplate are square. The texture border returns into the profile.
     strip(3,3,186,186,colors)
     strip(13,13,166,166,[mid,bright,mid,ink],true)
     rect(20,20,152,152,ink);bloom(96,96,65)
     for(const x of [30,162])for(const y of [30,162])stud(x,y,4)
   }else if(i===10){
     // Collar with countersunk opal lens inside the cantilever soffit.
     rect(0,0,192,192,'#2d312f')
     for(const [tone,r] of [['#131717',83],['#68543d',76],['#c2a875',71],['#141414',62],['#837055',52],['#b3a482',44],['#f1daac',39],['#fff7db',31]])
       ellipse(96,96,r,r,tone)
     for(const x of [15,177])for(const y of [15,177])stud(x,y,5)
   }else{
     strip(0,0,192,192,['#302f2c','#665d4f','#a8987e','#4d4339','#52524a'])
     rect(13,12,166,168,'#161618')
     for(let y=19;y<178;y+=11){
       rect(16,y,160,6,'#504e46')
       rect(16,y,160,2,'#aca593')
       for(let x=23;x<170;x+=36)rect(x,y,3,11,'#38342e')
     }
     for(const x of [10,182])for(const y of [10,182])stud(x,y,3)
   }
   for(let n=0;n<(i<4?146:95);n++){
     const x=rand()*w,y=rand()*h
     rect(x,y,.7+rand()*(i<4?2:5),.35+rand()*(i<4?13:2),rand()<.71?'#2615002c':'#fbeac837')
   }
   g.restore()
 }
 // One small shared sheet for hand-painted sandwich boards, flower sprays,
 // fruit and newsprint. Every display is built around this artwork in 3D.
 function marketArt(k,jobs){
   const T=k.T,r=k.rng(7218349),counters=window.CityCafeStrip?.(k)
   function art(c,start,end){
     const ink='#f8f1db',gold='#ffcf56',tomato='#ea6452',leaf='#85bb77'
     function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
     function line(x,y,X,Y,t,size=1){
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=size;c.strokeStyle=t;c.stroke()
     }
     function oval(x,y,a,b,col,rot=0){
       c.beginPath();c.ellipse(x,y,a,b,rot,0,Math.PI*2);c.fillStyle=col;c.fill()
     }
     function label(word,x,y,size,width,col,face='bold @px Arial'){
       c.font=face.replace('@',size);c.textAlign='center';c.fillStyle=col;c.fillText(word,x,y,width)
     }
     function coffee(){
       oval(64,99,36,6,'#121717');oval(64,96,36,5,ink);oval(64,95,29,3,'#b6bba3')
       oval(86,76,13,11,ink,-.39);oval(87,76,8,7,'#2a2824',-.39)
       oval(60,73,23,23,ink);rect(37,62,46,10,ink)
       oval(60,62,23,6,'#ecdfc1');oval(60,63,19,4,'#82472f')
       for(let i=0;i<3;i++){
         c.beginPath();c.moveTo(49+10*i,54)
         c.bezierCurveTo(55+10*i,46,44+10*i,47,51+10*i,39)
         c.lineWidth=2.5;c.strokeStyle='#e3dfd1';c.stroke()
       }
     }
     function pizza(){
       c.beginPath();c.moveTo(37,51);c.lineTo(96,51);c.lineTo(67,104);c.closePath()
       c.fillStyle=gold;c.fill()
       oval(66,51,35,8,'#de8a45');oval(66,49,33,5,'#ffbf69')
       for(const [x,y] of [[58,66],[78,63],[67,82]]){
         oval(x,y,7,6,'#bc3722');oval(x-2,y-1,2,1,'#ff9c68')
       }
       oval(67,70,3,7,'#528f45',-.59)
     }
     function loaf(){
       c.save();c.translate(62,73);c.rotate(-.4)
       oval(0,0,44,21,'#b35528');oval(0,-4,42,18,'#f1a23d')
       for(let i=-2;i<=2;i++)oval(i*12,-6,3.5,11,'#fff0a1',-.44)
       c.restore()
     }
     function bowl(){
       oval(64,68,34,30,'#ce5342');rect(30,57,68,14,'#2a2422')
       oval(64,67,35,9,ink);oval(64,66,32,6,'#f4ae54')
       for(let i=0;i<12;i++)oval(43+r()*38,61+r()*6,4,3,i%3===0?'#fbf6ce':i%3===1?leaf:'#a84a27')
       for(let i=0;i<2;i++)line(64+8*i,61,87+10*i,39,ink,2.5)
       line(36,78,92,78,ink,2);line(53,98,75,98,ink,4)
     }
     function sandwich(hamburger){
       const w=hamburger?33:42
       oval(64,90,w,9,'#f5c05b')
       rect(65-w,75,w*2-2,13,'#814532')
       oval(65,72,w,6,leaf);oval(65,68,w,4,'#ef4935')
       oval(64,61,w,hamburger?16:10,'#f7b755')
       for(let i=0;i<12;i++)oval(40+46*r(),54+7*r(),2,1,ink,-.4)
     }
     function juice(){
       line(68,65,82,43,ink,4)
       rect(43,58,43,38,ink);rect(46,61,37,32,'#ff9022')
       oval(64,61,18,3,gold);oval(63,93,18,3,'#f57628')
       for(const [x,y] of [[40,84],[88,57]]){
         oval(x,y,15,15,'#ef8b24');oval(x,y,13,13,ink);oval(x,y,12,12,'#ffbf3c')
         for(let j=0;j<8;j++)line(x,y,x+Math.sin(j*.785)*13,y+Math.cos(j*.785)*13,ink,1.2)
       }
     }
     const menus=[
       ['COFFEE','ESPRESSO','LATTE  /  TEA',coffee],
       ['PIZZA','BY THE SLICE','HOT  &  FRESH',pizza],
       ['BAKERY','FRESH BREAD','EVERY MORNING',loaf],
       ['TODAY','LUNCH MENU','SOUP  /  SALAD',bowl],
       ['NOODLES','DUMPLINGS','TEA  /  RICE',bowl],
       ['BURGERS','FRIES','COLD DRINKS',()=>sandwich(true)],
       ['JUICE','FRESH PRESS','FRUIT  /  VEG',juice],
       ['DELI','SANDWICHES','BREAKFAST',()=>sandwich(false)],
       ['BAGELS','HAND ROLLED','FRESH COFFEE',coffee],
       ['BAR','DINNER','COCKTAILS',juice],
       ['OPEN','SPECIALS','TODAY',coffee],
       ['CAFE','DESAYUNO','ALMUERZO',()=>sandwich(false)]
     ]
     function menu(index){
       const [name,a,b,icon]=menus[index]
       const paper=index===2||index===6||index===7
       const bg=paper?'#f8dc9c':index%3===0?'#17332d':'#242b2c'
       const fg=paper?'#3b2822':ink,accent=paper?'#9b332a':index%3===1?tomato:gold
       rect(0,0,128,160,bg)
       for(let i=0;i<84;i++)rect(4+r()*116,5+r()*150,3+r()*11,.8,paper?'#6e481211':'#fcf8d311')
       c.save();c.translate(65,27);c.rotate(-.058)
       label(name,0,6,29,100,accent,index%2?'900 @px Arial':'italic bold @px Georgia')
       line(-47,10,47,9,fg,1.2);c.restore()
       icon()
       label(a,64,127,19,101,fg,'900 @px Arial')
       label(b,64,145,13,99,accent)
       for(const v of [7,121])line(v,8,v,152,fg)
       for(const v of [8,152])line(7,v,121,v+1,fg)
     }
     function bouquet(index){
       const colors=[
         ['#8d1641','#d91c53','#ff6980','#ffb3b2'],
         ['#ab5710','#f5a510','#ffd800','#fff686'],
         ['#a47e4c','#efe4d4','#fffdf2','#ffffff'],
         ['#a81321','#e22826','#fa6b26','#ffa64a']
       ][index]
       for(let i=0;i<25;i++){
         const x=17+r()*94,y=17+r()*50
         line(57+r()*16,155,x,y,i%3?'#305d21':'#538631',3)
         const col=['#548f30','#396338','#1a4b2b','#82ae43'][i%4]
         oval(x,27+y,5,14,col,x<64?-.73:.73)
         oval(x,8+y,6,16,col,(r()-.5)*1.4)
       }
       for(let i=0;i<16;i++){
         const a=2.4*i,b=Math.sqrt(16-i)*10.9
         const x=64+Math.cos(a)*b,y=42+Math.sin(a)*b*.652,d=i%3===0?11:9
         oval(x,y+1,d,d,colors[0])
         for(let p=0;p<6;p++){
           const q=p*Math.PI/3+.12*r()
           oval(x+Math.cos(q)*d*.58,y+Math.sin(q)*d*.58,d*.69,d*.48,colors[1+(p+i)%2],q)
         }
         oval(x,y,d*.52,d*.46,index===1?'#71431c':colors[3])
         oval(x+1,y,d*.28,d*.3,index===2?gold:colors[0])
       }
       // Crossing parchment sleeves taper into the metal bucket.
       for(const v of [-1,1]){
         c.beginPath();c.moveTo(64,139);c.lineTo(64+v*24,140);c.lineTo(64+v*35,82)
         c.lineTo(64-v*7,106);c.closePath();c.fillStyle=v<0?'#be8d57':'#e4c092';c.fill()
         line(64-v*7,105,64+v*35,82,'#fff6cf',2)
       }
       rect(39,123,50,6,'#b44234')
     }
     const harvest=[
       ['#9b190f','#ec3025','#ff7c4e','APPLES'],
       ['#cc5614','#ff9a13','#ffd64c','CITRUS'],
       ['#487714','#a0bd18','#e8f46a','PEARS'],
       ['#451933','#8c3976','#ee7ead','PLUMS']
     ]
     function orchard(index){
       const [a,b,d]=harvest[index]
       rect(0,0,128,160,'#402315')
       for(let y=10;y<174;y+=25)for(let x=-10;x<151;x+=24){
         const u=x+r()*6+((y/25|0)%2)*12,v=y+r()*4
         oval(u,v+6,13,13,'#321718')
         oval(u,v+1,13,14,a)
         oval(u-2,v-2,11,10,b)
         oval(u-6,v-5,4,3,d,-.63)
         if(r()<.66)oval(u+4,v-5,4,2,a)
         if(r()<.23)oval(u+9,v-10,7,3,'#5f8d1d',-.38)
       }
     }
     function crate(index){
       const [a,b,d,n]=harvest[index]
       rect(0,0,128,160,a)
       for(const y of [15,142])rect(0,y,128,4,ink)
       rect(8,25,112,111,'#fff0ce')
       for(let i=0;i<3;i++){
         const x=36+i*25,y=65-11*(i%2)
         oval(x,y,19,21,a);oval(x-1,y-2,17,18,b)
         oval(x-8,y-6,6,5,d,-.64);oval(x+3,y-19,9,4,'#427832',-.53)
       }
       label(n,64,114,24,96,a,'900 @px Arial')
       label('FRESH  /  SELECT',64,129,11,94,'#392e29')
     }
     function print(index){
       const accent=['#942423','#263753','#a8541e','#1c7154'][index]
       const name=['EVENING','THE WEEK','CULTURE','THE CITY'][index]
       rect(0,0,128,160,index%2?'#f6f1e0':'#f5dfb9')
       label(name,64,28,27,110,accent,'900 @px Georgia')
       line(10,33,118,33,'#362f25',2)
       label(['IN THE PARK','DOWNTOWN','ON STAGE','STREET LIFE'][index],64,52,17,105,'#272727')
       rect(9,58,76,62,index===1?'#acb5b5':'#ddad77')
       if(index===2){
         rect(9,58,76,62,'#401127')
         for(let i=0;i<5;i++)oval(15+i*14,70,6,3,'#ffe391',-.25)
         oval(49,88,7,8,'#eed39a');oval(49,112,13,11,accent)
       }else{
         for(let j=0;j<8;j++){
           const h=16+r()*39
           rect(9+j*9,120-h,10,h,j%2?accent:'#4c4749')
           for(let l=0;l<3;l++)rect(11+j*9,122-h+l*6,4,3,ink)
         }
         if(index===0)for(let i=0;i<7;i++)oval(18+i*9,109,8,11,i%2?'#61843b':'#334d2d')
       }
       for(let y=60;y<120;y+=4)rect(89,y,15+r()*15,1.9,'#594c45')
       for(let j=0;j<3;j++)for(let y=125;y<153;y+=4)rect(9+j*37,y,21+r()*13,1.8,'#574f42')
     }
     for(let i=start;i<end;i++){
       c.save();c.translate(i%8*128,Math.floor(i/8)*160)
       c.beginPath();c.rect(0,0,128,160);c.clip()
       if(i<8)menu(i)
       else if(i<12)bouquet(i-8)
       else if(i<16)orchard(i-12)
       else if(i<20)crate(i-16)
       else if(i<24)print(i-20)
       else if(i<28)menu(i-16)
       else windowCard(i-28)
       c.restore()
     }
     function windowCard(index){
       const col=['#126151','#a44731','#234776','#a47d2f'][index]
       rect(0,0,128,160,index===3?'#212927':ink)
       rect(0,0,128,31,col)
       label(['WELLNESS','EYEWEAR','ALTERATIONS','NEW SEASON'][index],64,23,19,107,ink)
       const fg=index===3?ink:col
       if(!index){
         oval(64,78,34,34,col)
         rect(55,54,18,48,ink);rect(40,69,48,18,ink)
       }else if(index===1){
         for(let q=0;q<2;q++){
           const y=61+q*39,t=q===0?'#2d2825':col
           line(14,y-11,114,y-11,t,4);line(19,y,108,y,t,4)
           for(let x of [38,90]){
             oval(x,y,21,17,t)
             oval(x,y,17,13,q===0?'#6b767a':'#e7e6d8')
             line(x-5,y-5,x+2,y-7,ink,2)
           }
         }
       }else{
         c.beginPath();c.moveTo(48,46);c.lineTo(80,46);c.lineTo(109,63);c.lineTo(99,84)
         c.lineTo(88,77);c.lineTo(88,116);c.lineTo(40,116);c.lineTo(40,77);c.lineTo(29,84)
         c.lineTo(19,63);c.closePath();c.fillStyle=fg;c.fill()
         for(let q of [-1,1])line(64,65,64+16*q,46,index===3?col:ink,3)
         for(let y=77;y<111;y+=10)oval(64,y,1.6,1.6,col===fg?ink:col)
       }
       label(['PHARMACY','OPTICAL','TAILORING','COLLECTION'][index],64,144,18,107,fg,'bold @px Georgia')
     }
   }
   const map=typeof document==='undefined'?null:k.tex(1024,1024,c=>{
     if(!jobs){
       art(c,0,32)
       for(let i=0;i<railUV.length;i++)joinery(c,i)
       return
     }
     for(let i=0;i<32;i+=8)jobs.push(function stockSheet(){art(c,i,i+8)})
     for(let i=0;i<railUV.length;i+=2)jobs.push(function millwork(){
       joinery(c,i);if(i+1<railUV.length)joinery(c,i+1);k.raster?.(c)
     })
   },true)
   function publish(){
     // Three original café crops stay between the headline and the
     // second line of each small menu. Keep the drawn icons offline.
     counters?.print(map,[[0,12,41,104,68],[1,268,41,104,68],[3,12,521,104,68]])
     k.shared.shopGoods=map
     k.prepare?.queueTexture?.(map)
   }
   if(map)jobs?jobs.push(publish):publish()
   const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.38,roughness:.84})
   mat.userData.noShadow=true
   k.night?.tint(mat,'sign',.157)
   const quad=new T.PlaneGeometry(),M=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ'),scale=new T.Vector3()
   return (slot,x,y,z,w,h,ry=0,rx=0,rz=0)=>{
     if(slot<32){
       const a=slot%8,b=Math.floor(slot/8)
       for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,(a+(j%2?.982:.018))/8,1-(b+(j>1?.986:.014))*.15625)
     }else{
       const [u,v,W,H]=railUV[slot-32]
       for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,(u+(j%2?W-2.2:2.2))/1024,1-(v+(j>1?H-2.2:2.2))/1024)
     }
     M.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ')).scale(scale.set(w,h,1)).setPosition(x,y,z)
     k.add(quad,mat,M)
   }
 }
 // Slatted two-level market shelves, with sloping fruit beds and loose
 // foreground stock. Only the few pieces breaking the skyline need meshes.
 function fruitDisplay(k,kit,key,cols,sink){
   const B=k.box,P=k.plane,image=kit.market,r=k.rng(key)
   const frame=[0x315543,0x392d24,0x3b454a,0x884834][key%4]
   const wood=[0xa9764b,0xc39766,0xb7844c,0x996133][key>>>13&3]
   const goods=[0xff4926,0xffad1d,0xb4ce2b,0xb14d93]
   const fruit=roundStock(k,kit)
   const wide=cols*.586
   B(0,.212-sink*.5,-.003,wide-.041,.424+sink,.612,frame)
   B(0,.577,-.152,wide-.028,.336,.267,wood)
   for(let side of [-1,1]){
     const x=(wide*.5-.018)*side
     B(x,.481,-.280,.034,.955,.043,frame)
     B(x,.328,.285,.034,.632,.039,frame)
     B(x,.668,.003,.036,.068,.645,frame,0,.427)
     image(16+(key&3),x+side*.012,.242,.012,.341,.187,side*Math.PI*.5)
   }
   for(let h=0;h<2;h++){
     const y=.56+h*.297,z=.153-.314*h
     B(0,y-.114,z,wide-.019,.064,.301,frame)
     for(let i=0;i<cols;i++){
       const x=(i-(cols-1)*.5)*.586,t=(i+(key>>>8)+h*2)%4
       B(x,y,z,.568,.17,.292,wood)
       for(let q of [-1,1]){
         P(x,y+q*.033,z+.148,.565,.009,0x70472a)
         B(x+q*.276,y+.078,z-.008,.026,.122,.30,wood,0,.274)
       }
       if(!h){
         B(x,.271,.303,.528,.29,.023,0x513420)
         for(let j=0;j<3;j++)P(x,.158+.113*j,.318,.516,.071,wood)
         for(let q of [-1,1])P(x+q*.236,.276,.323,.035,.291,wood)
         if((i+key)%3!==0)image(16+(t+2)%4,x,.266,.326,.253,.153)
         else{
           B(x,.277,.326,.187,.04,.018,0x3e2a1c)
           P(x,.288,.338,.155,.007,0xcd9b6e)
         }
       }
       image(16+t,x,y-.002,z+.154,.244,.133)
       image(12+t,x,y+.101,z-.001,.525,.293,0,-1.253)
       for(let q=0;q<5;q++){
         const radius=.045+r()*.016,z1=(q%2?-.078:.044)+r()*.018
         const x1=x+(q-2)*.094+(r()-.5)*.031
         const y1=y+.132-z1*.36+r()*.017
         k.add(fruit,goods[t],kit.M.makeScale(radius,radius*(t===2?1.16:.96),radius).setPosition(x1,y1,z+z1))
         if(q===2&&t<3)P(x1+.006,y1+radius*.749,z+z1+.043,.018,.012,0xf6ebb7,0,-.698,.32)
       }
       if(h&&(i+key)%2===0){
         B(x+.091,y+.199,z-.128,.016,.273,.016,0x80613d)
         B(x+.093,y+.292,z-.117,.278,.173,.012,0xffd65b)
         image(16+t,x+.093,y+.292,z-.108,.245,.152)
       }
     }
   }
 }
 function roundStock(k,kit){
   if(!kit.fruit){
     const sphere=new k.T.IcosahedronGeometry(1,0)
     sphere.setAttribute('normal',sphere.attributes.position.clone())
     kit.fruit=sphere
   }
   return kit.fruit
 }
 function flowerDisplay(k,kit,key,cols,sink){
   const B=k.box,image=kit.market,r=k.rng(key)
   const tin=kit.tin??=new k.T.CylinderGeometry(1,.74,1,9)
   const ring=kit.tinRim??=new k.T.CylinderGeometry(1,1,1,9,1,true)
   const wide=cols*.317
   B(0,.156-sink*.5,-.155,wide-.063,.312+sink,.27,0x523221)
   B(0,.315,-.144,wide,.065,.316,0x886443)
   B(0,.031-sink*.5,.143,wide-.049,.062+sink,.291,0x332820)
   for(let h=0;h<2;h++)for(let i=0;i<cols;i++){
     const x=(i-(cols-1)*.5)*.308,z=.144-h*.29,y=h?.347:.062
     const slot=8+((key>>>11)+h+i*3)%4
     const t=.298+r()*.07
     k.add(tin,h?0x505e5f:0x29333a,kit.M.makeScale(.144,t,.144).setPosition(x,y+t*.5,z))
     k.add(ring,0x98998e,kit.M.makeScale(.148,.029,.148).setPosition(x,y+t-.014,z))
     k.add(ring,0x666458,kit.M.makeScale(.119,.014,.119).setPosition(x,y+.069,z))
     const size=.574+r()*.127
     for(let p=0;p<3;p++)
       image(slot,x,y+t+size*.282,z,.371,size,p*1.067+(r()-.5)*.54,(r()-.5)*.147,(r()-.5)*.31)
     const bloom=[0xf0427a,0xffc934,0xffe5d2,0xee4225][slot-8]
     for(let p=0;p<3;p++){
       const a=p*2.094+.994*i,x1=x+.088*Math.sin(a),z1=z+.083*Math.cos(a)
       const y1=y+t+size*(.536+.068*r())
       k.add(roundStock(k,kit),bloom,kit.M.makeScale(.038,.035,.042).setPosition(x1,y1,z1))
       k.plane(x1,y1+.021,z1+.025,.022,.015,slot===9?0x602c1b:0xffc753,0,-.65)
     }
   }
 }
 function pavementMenu(k,kit,key,slot,sink){
   const B=k.box,slant=.189,frame=[0x664431,0x211f1a,0x9b683d,0x254237][key>>>6&3]
   const y=.612,ry=Math.PI
   for(let side of [-1,1]){
     const face=side===1?0:ry
     B(0,y,.11*side,.487,.806,.033,0x221e1b,face,-slant)
     kit.market(slot,0,y+.004,.129*side,.462,.779,face,-slant)
     for(let q of [-1,1]){
       B(q*.256,.53-sink*.5,(.127+sink*.094)*side,.041,1.10+sink,.046,frame,face,-slant)
       B(0,y+q*.417,(.111-q*.08)*side,.493,.044,.045,frame,face,-slant)
     }
   }
   B(0,1.074,0,.56,.047,.067,0x403426)
   for(let q of [-1,1]){
     B(q*.271,.407,0,.024,.023,.308,0x756c5d)
     B(q*.213,1.075,0,.077,.052,.077,0x9d8056)
     B(q*.278,.419,.115,.022,.035,.035,0x9e926e)
   }
 }
 function newsBox(k,kit,key,cols,sink){
   const B=k.box,P=k.plane,images=kit.market
   for(let i=0;i<cols;i++){
     const edition=((key>>>11)+i)%4
     const finish=[0xb52c24,0x134d88,0xe2aa22,0x1e5849][edition]
     const x=(i-(cols-1)*.5)*.477,y=.719+.054*((key+i)%3)
     B(x,.042-sink*.5,0,.413,.086+sink,.341,0x353635)
     B(x,y*.5,-.008,.228,y,.206,finish)
     B(x,y,0,.451,.535,.377,finish)
     B(x,y+.277,0,.47,.038,.393,0x383939)
     B(x,y-.021,.188,.378,.377,.029,0x343230)
     images(20+edition,x,y-.017,.205,.304,.327)
     B(x,y+.155,.224,.242,.025,.058,0x817d74)
     P(x,y+.217,.194,.096,.037,0x141618)
     P(x,y+.234,.198,.132,.011,0xb6ada1)
     B(x+.149,y+.216,.196,.048,.074,.023,0xb4afa1)
     P(x+.149,y+.216,.21,.009,.035,0x272627)
     B(x-.161,y+.007,.202,.019,.309,.029,0xa9a99b)
     for(let side of [-1,1]){
       const angle=side*Math.PI*.5
       images(20+edition,x+.227*side,y,.009,.302,.392,angle)
       P(x+.23*side,y-.243,0,.311,.012,0xf7db9a,angle)
     }
   }
 }
 // Streamed fronts change with distance. The apron has a solid footprint
 // only while its owning detail group is actually in the visible scene.
 function shopOccupancy(k){
   const owners=new WeakMap(),cells=new Map(),items=new Set()
   const key=(x,z)=>Math.floor(x/8)+65536*Math.floor(z/8)
   const intersects=(v,x,z,r)=>{
     const dx=x-v.x,dz=z-v.z
     const a=Math.max(0,Math.abs(dx*v.c-dz*v.s)-v.w)
     const b=Math.max(0,Math.abs(dx*v.s+dz*v.c)-v.d)
     if(a*a+b*b>r*r)return false
     for(let o=v.node;o;o=o.parent){
       if(!o.visible)return false
       if(o===k.scene)return true
     }
     return false
   }
   function blocked(x,z,r=.32){
     // Most calls are from individual walkers. The index is padded to
     // reduce that query to one map lookup, including at cell boundaries.
     const more=r>.92?Math.ceil((r-.92)/8):0,id=key(x,z)
     for(let i=-more;i<=more;i++)for(let j=-more;j<=more;j++){
       const list=cells.get(id+i+65536*j)
       if(list)for(const v of list)if(intersects(v,x,z,r))return true
     }
     return false
   }
   function index(v,active){
     if(active)items.add(v)
     else items.delete(v)
     for(const id of v.keys){
       let bucket=cells.get(id)
       if(active){
         if(!bucket)cells.set(id,bucket=new Set())
         bucket.add(v)
       }else if(bucket?.delete(v)&&!bucket.size)cells.delete(id)
     }
   }
   function track(owner){
     const row={live:false,props:[]}
     function show(){
       let anchor=owner
       while(anchor&&anchor!==k.scene)anchor=anchor.parent
       if(!anchor)return
       if(!row.live){
         row.live=true
         for(const v of row.props)index(v,true)
       }
     }
     function hide(){
       if(row.live){
         row.live=false
         for(const v of row.props)index(v,false)
       }
     }
     owners.set(owner,row)
     owner.addEventListener('added',show)
     owner.addEventListener('removed',hide)
     if(owner.parent)show()
     k.onStageCancel?.(()=>{
       hide()
       owner.removeEventListener('added',show)
       owner.removeEventListener('removed',hide)
       owners.delete(owner)
     })
     return row
   }
   function add(owner,kind,x,z,yaw,width,depth,node=owner){
     const row=owners.get(owner)||track(owner)
     const c=Math.cos(yaw),s=Math.sin(yaw),w=width*.5-.028,d=depth*.5-.028
     const u=Math.abs(w*c)+Math.abs(d*s)+.92,v=Math.abs(w*s)+Math.abs(d*c)+.92
     const keys=[]
     for(let i=Math.floor((x-u)/8);i<=Math.floor((x+u)/8);i++)
       for(let j=Math.floor((z-v)/8);j<=Math.floor((z+v)/8);j++)keys.push(i+65536*j)
     const spot={owner,node,kind,x,z,c,s,w,d,keys}
     row.props.push(spot)
     if(row.live)index(spot,true)
   }
   return {add,blocked,items}
 }
 // Test a whole display and its passing space in the facade frame. Some
 // stores abut the receded parcel bed before the first concrete sidewalk
 // panel. Permit that bed only at a confirmed street edge and sink the
 // supports to its actual grade. Skip curb ramps, steps and broken routes.
 function displaySite(k,u,w,d){
   const world=k.world,m=k.frame().elements,c=m[0],s=m[8],n=Math.ceil(w/.421)
   const X=m[12]+c*u,Z=m[14]-s*u,z=.319+d*.5
   const x0=X+s*z,z0=Z+c*z
   if(k.docks?.blocked(x0,z0,Math.hypot(w,d)*.5+.143))return
   if(k.shopProps?.blocked(x0,z0,Math.hypot(w,d)*.5+.112))return
   const aisles=world.motion?.p
   if(aisles?.streetRoom)for(let i=0;i<n;i++){
     const a=((i+.5)/n-.5)*w
     if(!aisles.streetRoom(x0+c*a,z0-s*a,Math.hypot(w/n,d)*.5))return
   }
   let low=Infinity,high=-Infinity,bed=Infinity,top=-Infinity
   for(const a of [0,-w*.5,w*.5]){
     let pavement=false
     for(const j of [0,-d*.5,d*.5,d*.5+.52,d*.5+1.186,d*.5+1.955]){
       const x=x0+c*a+s*j,y=z0-s*a+c*j
       const h=world.measure(x,y)
       if(h==null)return {waitX:x,waitZ:y}
       if(h!==0&&h!==.007&&h!==-.19)return
       if(k.shared.cityRamp&&k.shared.cityRamp(x,y,h)!==h)return
       if(h!==-.19&&j>d*.5)pavement=true
       if(j>d*.5)continue
       if(!world.valid(x,y,true)||Number.isFinite(k.stoop?.(x,y,k.eye?.y)))return
       if(world.marks?.step?.(x,y,k.eye?.y)!=null)return
       const ground=k.height(x,y)
       high=Math.max(high,ground);low=Math.min(low,ground)
       top=Math.max(top,ground+h);bed=Math.min(bed,ground+h)
     }
     if(!pavement)return
   }
   // Level counters can span a gentle slope. Only the feet and plinths
   // extend down to the lowest sampled support.
   if(high-low>.074+.039*w||Math.abs(top-m[13])>.584||!Number.isFinite(top))return
   return {x:x0,z:z0,ry:Math.atan2(s,c),u,v:z,y:top-m[13]-.008,sink:top-bed+.022}
 }
 // Short display wells inside closed bays. Keep their depth inside the
 // sill projection so they can sit on narrow streets and beside cellar
 // doors where a freestanding fixture would not fit.
 const caseLabels={0:'COLD DRINKS',1:'TAILORING',2:'FRUIT  /  VEG',3:'BAGELS',4:'WELLNESS',
   7:'PAINT',8:'COLOR',9:'COFFEE',13:'BOOKS',15:'FRESH JUICE',16:'PRINTS',17:'CAFE',18:'WINES',
   19:'SODA',22:'PRINTS',23:'RECORDS',24:'COTTON',25:'LEATHER',33:'SPORT',34:'PASTRIES',
   35:'NEW',37:'ROASTERS',39:'VINTAGE',41:'BREAD',44:'GROCERY'}
 // Some market windows have no room for a pavement stall. Fit the same
 // goods between two jambs, inside the shallow metal sill return.
 function windowMarket(k,kit,key,flowers,x,w,sill,head,multi){
   const B=k.box,P=k.plane,M=kit.M,art=kit.market,r=k.rng(key^325496941)
   const base=sill+.063,frame=[0x33433d,0x994634,0x425060,0x745337][key&3]
   const fruit=roundStock(k,kit)
   B(x,base-.0315,.162,w,.063,.188,frame)
   P(x,base-.026,.258,w-.02,.013,0xc5a16f)
   if(flowers){
     const tin=kit.tin??=new k.T.CylinderGeometry(1,.74,1,9)
     const rim=kit.tinRim??=new k.T.CylinderGeometry(1,1,1,9,1,true)
     function pot(u,y,slot,high,scale=1){
       const radius=.083*scale,d=.164,h=high*scale
       k.add(tin,slot&1?0x97523d:0x40564e,M.makeScale(radius,h,radius).setPosition(u,y+h*.5,d))
       k.add(rim,0xb8a994,M.makeScale(radius+.004,.02,radius+.004).setPosition(u,y+h-.011,d))
       for(const a of [-.513,.573])art(8+slot,u,y+h+.142*scale,d,.245*scale,.477*scale,a,0,(r()-.5)*.11)
       const bloom=[0xea4261,0xffbe29,0xfff0d9,0xfe5126][slot]
       for(const q of [-1,1]){
         const t=u+.047*q,top=y+h+(.263+r()*.074)*scale
         k.add(fruit,bloom,M.makeScale(.029,.026,.031).setPosition(t,top,.204))
         P(t,top+.009,.235,.012,.009,0xf6cf65,0,-.603)
       }
     }
     const n=w>1.049?4:3
     for(let i=0;i<n;i++)pot(x+w*((i+.5)/n-.5),base,((key>>>11)+i*3)&3,.136+.069*r())
     if(multi&&head-sill>2.237&&(key>>>11)%3!==1){
       const u=x+w*(key&4 ? .245 : -.245),y=head-.826
       B(u,(y+head)*.5,.119,.011,head-y,.012,0x463828)
       for(const q of [-1,1])B(u+.088*q,(y+head)*.5,.19,.01,head-y,.011,0x463828)
       B(u,y,.158,.201,.021,.176,frame)
       pot(u,y+.009,key>>>16&3,.123,.846)
     }
     return
   }
   const step=(w-.057)*.5
   const wood=key&8?0xb38858:0x947044
   for(let j=0;j<2;j++){
     const u=x+step*(j-.5),crop=((key>>>9)+j)&3
     B(u,base+.066,.157,step-.017,.132,.168,wood)
     P(u,base+.049,.242,step-.019,.008,0x694324)
     art(16+crop,u,base+.067,.244,.188,.115)
     art(12+crop,u,base+.177,.156,step-.02,.184,0,-1.112)
     for(let i=0;i<3;i++){
       const a=.037+.011*r(),t=u+(i-1)*step*.261
       k.add(fruit,[0xfa492a,0xffad25,0xa2bd3a,0x9e4075][crop],
         M.makeScale(a,a*1.043,a).setPosition(t,base+.165+a*1.08+(r()-.5)*.007,.179))
     }
   }
 }
 function displayWell(k,kit,key,j,x,sill,w,head,multi){
   if(j===45||(j===2||j===44)&&(key>>>7)%3!==0){
     windowMarket(k,kit,key,j===45,x,w,sill,head,multi)
     return
   }
   const B=k.box,P=k.plane,paper=kit.market
   const title=caseLabels[j],coffee=[3,9,17,34,37,41].includes(j)
   const shelves=j===0||j===19||j===15||j===4||j===8
   const rack=[13,16,22,23].includes(j)
   const fashion=[1,24,25,33,35,39].includes(j)
   const slot=menuFor(key,j,true)??(j===40?29:j===4?28:j===1?30:fashion?31:null)
   const selector=(key>>>6)%8
   const fixture=shelves||rack||j===7||j===18||fashion&&selector<6||coffee&&selector<5
   const wire=multi&&head>2.26&&slot!=null&&(!fixture||selector<3)
   if(!wire&&!fixture)return
   const steel=[0x283234,0x9d7846,0x393333,0x7f8787][(key>>>12)&3]
   const trim=coffee?0x784127:rack?0x232225:j===4?0x1c5d53:steel
   const cell=k.rng(key^0xa53c57)
   if(wire){
     const high=head>2.58?Math.min(2.41,head-.32):head-.018
     const h=.53+cell()*.167,width=h*.775,top=Math.min(2.198,high-.15)-.092*cell()
     const center=x+((key>>>5&1)?-.11:.11)
     for(const q of [-1,1])
       B(center+q*width*.335,(high+top)*.5,.146,.009,high-top,.035,0x615e53)
     B(center,top-h*.5,.16,width+.034,h+.049,.031,trim)
     paper(slot,center,top-h*.5,.178,width,h)
     B(center,top+.021,.163,width+.058,.021,.047,steel)
   }
   if(!fixture)return
   const base=sill+.038,h=shelves?.59:rack?.547:.492,W=w-.067
   // The opaque backing belongs to this small stand. All other panes
   // retain their perspective views onto the full room behind it.
   P(x,base+h*.5,.121,w,h,0x24211d)
   for(const q of [-1,1])B(x+q*(w-.022)*.5,base+h*.5,.175,.022,h,.149,trim)
   B(x,base+.024,.172,w,.048,.158,trim)
   B(x,base+h-.031,.169,w,.062,.145,trim)
   P(x,base+h-.065,.234,W,.009,0xffdd9a)
   if(title)kit.write(title,x,base+h-.029,.245,Math.min(W-.04,.638),.063,3,0xffedc9)
   const palette=[0xbf3827,0xf5e1b0,0x215e54,0x264981,0xeaaa2b,0x913341,0x92ae8b]
   const cylinder=kit.caseCan??=new k.T.CylinderGeometry(1,1,1,6)
   if(shelves||j===7||j===18){
     const rows=shelves?2:1,box=j===4||j===8
     const n=Math.max(3,Math.floor(W/(box?.122:shelves?.15:j===18?.179:.202))),step=W/n
     for(let q=0;q<rows;q++){
       const y=base+.051+.243*q
       if(q)B(x,y-.015,.181,W,.026,.142,steel)
       for(let i=0;i<n;i++){
         const u=x-W*.5+(i+.5)*step
         const ink=palette[((key>>>9)+q*3+(i>>1))%palette.length],color=ink===0xf5e1b0?0x304c5d:0xffedc5
         if(box){
           const height=j===4?.149+.048*cell():.096+.069*cell()
           const width=.82*step
           B(u,y+height*.5,.174,width,height,.115,j===4?0xede3cd:ink)
           P(u,y+height*.678,.233,width,.041,j===4?ink:0x272021)
           P(u,y+height*.36,.234,width*.59,.011,0x775c4a)
           if(j===8)B(u,y+height+.023,.18,width*.62,.045,.064,0x332f2a)
         }else{
           const height=j===18?.239:j===7?.195:.154+.05*cell(),radius=j===7?.078:j===18?.051:.06
           const tone=j===18?(i%2?0x342222:0x303b1b):ink
           k.add(cylinder,tone,kit.M.makeScale(radius,height,radius).setPosition(u,y+height*.5,.176))
           if(j===18){
             k.add(cylinder,tone,kit.M.makeScale(.023,.102,.023).setPosition(u,y+height+.046,.176))
             P(u,y+height+.083,.202,.035,.041,ink)
           }
           const z=.177+radius
           P(u,y+height*.512,z,radius*.931,height*.45,color)
           P(u,y+height*.55,z+.002,radius*.722,.016,ink)
           P(u,y+height-.009,z,radius*.973,.012,0xb5b3a5)
         }
       }
     }
   }else if(rack){
     const n=Math.max(2,Math.floor(W/.263)),step=W/n
     for(let i=0;i<n;i++){
       const u=x-W*.5+(i+.5)*step,h=.348+cell()*.054
       B(u,base+.054+h*.5,.171,step-.019,h,.071,0xe6d8bf)
       paper(20+(((key>>>4)+i)%4),u,base+.058+h*.5,.209,step-.031,h-.015)
     }
     B(x,base+.128,.239,W,.018,.018,0xb6a483)
   }else if(coffee){
     const n=Math.max(3,Math.floor(W/.174)),step=W/n
     for(let i=0;i<n;i++){
       const u=x-W*.5+(i+.5)*step,h=.227+.111*cell()
       const tone=[0xc09667,0x7c482f,0xe4ceb3][(selector+i)%3]
       B(u,base+.05+h*.5,.175,step-.021,h,.102,tone)
       B(u,base+.045+h,.181,step-.011,.034,.109,0x865532)
       paper(j===3?24:j===9||j===17||j===37?0:2,u,base+.063+h*.478,.229,step*.637,.121)
     }
   }else{
     for(let i=0;i<3;i++){
       const n=3+((key>>>i*3)&3)
       const tone=palette[((key>>>16)+i*2)%palette.length]
       for(let p=0;p<n;p++){
         const u=x+(i-1)*W/3+(cell()-.5)*.016,y=base+.083+p*.057
         B(u,y,.172,W/3-.031,.055,.128,p===1?0xe4d6ba:tone)
         P(u,y+.018,.239,W/3-.043,.005,0xefe3cd)
       }
     }
   }
 }
 // Landmark rows can finish before the street survey underneath them.
 // Retry the affected shops once, only after the missing ground arrives.
 // Keep one short list per detail group. No extra tile fetches or polling
 // timers run outside the existing animation loop.
 const lateShops=new WeakMap()
 function deferredAprons(k,kit){
   const groups=new Map()
   function forget(owner){
     const row=groups.get(owner)
     if(!row)return
     owner.removeEventListener('removed',row.drop)
     groups.delete(owner)
   }
   function wait(owner,site,args){
     let row=groups.get(owner)
     if(!row){
       row={items:[],drop:()=>forget(owner)}
       groups.set(owner,row)
       owner.addEventListener('removed',row.drop)
       k.onStageCancel?.(row.drop)
     }
     const m=k.frame().elements
     row.items.push({x:site.waitX,z:site.waitZ,frame:[m[12],m[13],m[14],Math.atan2(m[8],m[0])],args})
   }
   function visible(group){
     for(let o=group;o;o=o.parent){
       if(!o.visible)return false
       if(o===k.scene)return true
     }
     return false
   }
   function fitAprons(){
     if(!groups.size||k.eco||k.cruising||k.isStaging?.())return
     let owner,distance=138*138
     for(const [g,row] of groups){
       const p=row.items[0],dx=p.x-k.eye.x,dz=p.z-k.eye.z,d=dx*dx+dz*dz
       if(d>=distance||!visible(g)||k.world.measure(p.x,p.z)==null)continue
       owner=g;distance=d
     }
     if(!owner)return
     const row=groups.get(owner),tasks=row.items.splice(0,10),built=[],before=k.parent
     if(!row.items.length)forget(owner)
     try{
       k.parent=owner
       const detail=k.inGroup('Street displays',()=>{
         for(const q of tasks)k.group(...q.frame,()=>apron(k,kit,...q.args,built))
       })
       if(!detail.children.length){detail.removeFromParent();return}
       const index=k.shopProps??=shopOccupancy(k)
       for(const spot of built)index.add(owner,...spot,detail)
       k.shadowDirty=true
     }finally{k.parent=before}
   }
   k.animate(fitAprons)
   return wait
 }
 const dailyMenu={3:24,5:1,9:0,10:4,11:5,15:6,17:0,20:3,21:3,31:3,34:2,37:0,41:2,42:25}
 // Reserve the photo for either a pavement easel or an interior card.
 // Two more rolls keep illustrated menus mixed into a row of cafés.
 function menuFor(key,j,window){
   const menu=dailyMenu[j]
   if(menu!==0&&menu!==2&&menu!==24)return menu
   const pick=(key>>>19)&3
   if(pick===Number(window))return menu
   return menu===2&&pick===3?3:26
 }
 function apron(k,kit,key,j,x,clear,entry,doorWidth,open,north,built){
   const owner=k.parent
   if(!owner?.addEventListener||owner===k.scene||owner===k.district||!k.world?.valid||!k.world.measure||!k.height)return
   const chance=(key>>>7)%10
   let kind,menu=menuFor(key,j,false),cols=1
   if(j===2||j===44)kind=chance===8?'flowers':'produce'
   else if(j===0||j===19){
     kind=chance<4?'papers':chance<7?'flowers':chance===7?'produce':'board'
     menu=north?27:7
   }else if(j===45)kind='flowers'
   else if(j===13||j===22||j===16&&chance<3)kind='papers'
   else if(menu!=null&&chance<6){
     kind='board'
     if(north&&(j===9||j===17||j===21))menu=27
   }else return
   if(kind==='produce')cols=(key&1)?3:4
   if(kind==='flowers')cols=(key&1)?3:4
   if(kind==='papers')cols=(key&1)?2:1
   const yaw=kind==='board'?((key>>>26&1)?1:-1)*(1.102+(key%7)*.052):0
   const a=Math.abs(Math.sin(yaw)),b=Math.abs(Math.cos(yaw))
   const step=kind==='produce'?.586:kind==='flowers'?.317:kind==='papers'?.477:.566
   const depth=kind==='produce'?.637:kind==='flowers'?.61:kind==='papers'?.399:.495
   const first=(key>>>18&1)?1:-1
   for(let i=0;i<2;i++){
     const direction=i?-first:first
     const limit=x+direction*(clear*.5-.223)
     const free=(limit-entry)*direction-(open?1.244:doorWidth*.5+.521)
     const count=Math.min(cols,Math.floor(free/step))
     if(count<1||count===1&&(kind==='produce'||kind==='flowers'))continue
     const width=count*step,w=width*b+depth*a,d=depth*b+width*a
     if(w>free)continue
     for(let attempt=0;attempt<(free>w+.51?2:1);attempt++){
       const u=limit-direction*(w*.5+Math.min(.961,(free-w)*(.17+attempt*.71)))
       const site=displaySite(k,u,w,d)
       if(!site)continue
       if(site.waitX!==undefined){
         if(!built&&k.world.live&&k.animate&&k.eye){
           if(!lateShops.has(k))lateShops.set(k,deferredAprons(k,kit))
           lateShops.get(k)(owner,site,[key,j,x,clear,entry,doorWidth,open,north])
         }
         return
       }
       if(built&&Math.hypot(site.x-k.eye.x,site.z-k.eye.z)<Math.hypot(w,d)*.5+.469)continue
       k.group(site.u,site.y,site.v,yaw,()=>{
         if(kind==='produce')fruitDisplay(k,kit,key,count,site.sink)
         else if(kind==='flowers')flowerDisplay(k,kit,key,count,site.sink)
         else if(kind==='papers')newsBox(k,kit,key,count,site.sink)
         else pavementMenu(k,kit,key,menu,site.sink)
       })
       if(built)built.push([kind,site.x,site.z,site.ry+yaw,width,depth])
       else (k.shopProps??=shopOccupancy(k)).add(owner,kind,site.x,site.z,site.ry+yaw,width,depth)
       return
     }
   }
 }
 // Text only. Palette and typographic treatments are interpretations.
 const palettes=[
  [/^CHASE$/,0x093b79,0xf6fbff,3],
  [/^(CITIBANK|CAPITAL ONE|PNC BANK)$/,0x0b436e,0xf7f6ef,0],
  [/^(TD BANK|CITIZENS BANK)$/,0x086847,0xf6f6e9,0],
  [/^BANK OF AMERICA$/,0xecefea,0x163b70,3],
  [/^WELLS FARGO BANK$/,0xba2425,0xffdc68,1],
  [/^SANTANDER BANK$/,0xd12323,0xfff7e3,1],
  [/^APPLE BANK$/,0x0b343f,0xfff5e0,1],
  [/^POPULAR BANK$/,0x203657,0xfff6ef,3],
  [/DUANE READE/,0x16304b,0xf6f8f8,3],
  [/WALGREENS/,0xf8f5e9,0xae2328,2],
  [/^(?:KEY FOOD|FOOD BAZAAR|FINE FARE)\b/,0x93272b,0xffecb7,0],
  [/STARBUCKS|WHOLE FOODS|SWEETGREEN/,0x114636,0xfff8df,3],
  [/MCDONALD|BURGER KING/,0x8b2122,0xffd844,0],
  [/DUNKIN/,0xffe7ce,0xd73377,0],
  [/CHIPOTLE|PRET A MANGER|KATZ'S/,0x65211e,0xffedd3,1],
  [/CVS|TARGET|CHICK-FIL-A/,0xf4f0e9,0xc12832,0],
  [/SUBWAY|7-ELEVEN/,0x0a633e,0xffde51,0],
  [/T-MOBILE/,0x97134f,0xfffafa,3],
  [/PARIS BAGUETTE|LEVAIN/,0x223758,0xfff4de,1],
  [/^APPLE$|SHAKE SHACK|VERIZON/,0x202427,0xf5f2ef,3]
 ]
 const trades={
  0:[[0x812824,0xffe497,0],[0x164632,0xffedbc,0],[0x1e3451,0xfffbf2,3]],
  2:[[0x346139,0xf7efca,0],[0xf0dcab,0x812923,1],[0x2a3532,0xf3dabb,3]],
  3:[[0xede5cf,0x532618,1],[0x654034,0xfae4c3,2],[0x223842,0xf5debf,3],[0x475f53,0xf4e8d3,1]],
  4:[[0x226657,0xf8f8ef,3],[0xefeade,0xad2530,0],[0x1a4e76,0xffffff,0]],
  5:[[0x773022,0xffebc9,1],[0xe4dabc,0x943622,0],[0x1b402f,0xffe3b2,2],[0x2b2826,0xe9dac2,0]],
  8:[[0xe9cfc8,0x682a39,2],[0x36282f,0xebcc9d,1],[0xf3eee8,0x251f22,3]],
  9:[[0x28393c,0xf1e3c6,3],[0xa75c41,0xfff6dd,1],[0xddd3b6,0x29362a,0],[0x402e24,0xffe4c7,2]],
  10:[[0x292523,0xeacc91,1],[0x842923,0xffebbd,0],[0xdab370,0x262426,3],[0xe1ddce,0x72271f,1],[0x293434,0xeeede5,3]],
  12:[[0x1d1f21,0xeed098,1],[0x193047,0xfff6dc,0],[0xebe2c5,0x9e2622,0]],
  18:[[0x692231,0xffe0a2,1],[0x192c28,0xe3c594,3],[0xe7ddbb,0x4b261e,1]],
  42:[[0x452528,0xdcb06c,1],[0x1c2725,0xe6c88a,1],[0x213138,0xeee8d4,0],[0x302525,0xffeddb,2]],
  43:[[0x183b5c,0xfcf8ee,3],[0xe7e7d4,0x113652,1]]
 }
 function identity({name,j}){
  for(const [test,bg,fg,font] of palettes)if(test.test(name))return {bg,fg,font}
  let seed=0
  for(let i=0;i<name.length;i++)seed=(seed*31+name.charCodeAt(i))>>>0
  if(trades[j]){
   const [bg,fg,font]=trades[j][seed%trades[j].length]
   return {bg,fg,font}
  }
  const font=[0,2,16].includes(j)?0:[11,15].includes(j)?3:seed%4
  const bg=[parseInt(signs[j][3],16),0x24282b,0x412929,0xede5cc,0x193b39,0x1b2a3a,0x77211d][seed%7]
  return {font,bg,fg:bg===0xede5cc?0x28332e:font===1?0xfce1aa:0xfff6e4}
 }
 // Surveyed names and trade classes keep their own framing. These phrases
 // are only for the fictional displays on unassigned shop bays. Pair a
 // location-sensitive name with an independent colour and lettering choice.
 const phrases=[
  ['DELI','FRESH CUTS','DELI & GRILL'],['CLEANERS','PRESS & FOLD','CLEANERS & TAILOR'],
  ['MARKET','FRUIT & VEG','FRESH PRODUCE'],['BAGELS','HOT BAGELS','BAGEL SHOP'],
  ['PHARMACY','FAMILY RX','DRUGS & SUNDRIES'],['PIZZA','HOT SLICE','PIZZA & PASTA'],
  ['LAUNDRY','WASH HOUSE','WASH & DRY'],['HARDWARE','PAINT & TOOL','HARDWARE CO.'],
  ['NAILS','THE NAIL BAR','SALON & SPA'],['COFFEE','COFFEE & TEA','ROASTERS'],
  ['KITCHEN','NOODLE HOUSE','TEA & DUMPLINGS'],['BURGERS','GRILL ROOM','BURGER SHOP'],
  ['BARBER','THE BARBER','BARBERSHOP'],['BOOKS','SECOND STORY','USED BOOKS'],
  ['CYCLES','BIKE SHOP','BICYCLE CO.'],['JUICE','FRESH PRESS','JUICE BAR'],
  ['PHOTO','PHOTO LAB','FILM & PRINT'],['CAFE','CAFFE LUNA','CAFE & WINE'],
  ['WINES','WINE MARKET','WINE & SPIRITS'],['DELI','QUICK BITES','CORNER DELI'],
  ['FALAFEL','PITA HOUSE','FALAFEL & GRILL'],['DINER','ALL DAY DINER','LUNCH COUNTER'],
  ['PRINT','PRINT HOUSE','PRINT & COPY'],['RECORDS','DEEP CUTS','RECORD SHOP'],
  ['SUPPLY','COTTON','MERCURY'],['LEATHER','PARCEL','MORGAN'],
  ['STUDIO','SEAM','THE ATELIER'],['GALLERY','CANVAS','EXHIBIT'],
  ['STYLE','ANTHEA','AMELIE'],['DESIGN','EASEL','GALLERY'],
  ['HOME','MODERN','CHAIRS & CO.'],['TRATTORIA','OMBRA','OSTERIA'],
  ['LAB','APERTURE','LUCENT'],['SPORT','RUN CLUB','TRAINING'],
  ['PATISSERIE','FLOUR','BUTTER & SUGAR'],['STUDIO','UNISON','NOTION'],
  ['JEWELERS','DIAMOND','GOLDSMITH'],['COFFEE','BEAN CO.','ROASTERY'],
  ['ARCHITECTS','LOFT','WORKROOM'],['VINTAGE','ARCHIVE','VINTAGE COLLECTION'],
  ['OPTICAL','EYEWEAR','OPTICIANS'],['BAKERY','GRAIN','BREAD & BUTTER'],['BAR','GOLDEN HOUR','COCKTAILS'],
  ['BANK','FIRST CREDIT','SAVINGS BANK'],['DELICATESSEN','MARKET HALL','PROVISIONS'],
  ['FLORIST','STEM','FRESH FLOWERS'],['PARKING','PARK','GARAGE']
 ]
 const shopRows=[
   [0x1b3543,0x365147,0x514237], // lower Manhattan
   [0x354335,0x753b36,0x28564b], // west of Washington Square
   [0x195e61,0x934536,0xd2a944], // east-side low rises
   [0x204574,0x416048,0x963329],
   [0x292b32,0x613239,0x244060],
   [0x804535,0x203d51,0x295747],
   [0x234261,0xb28136,0x75333a],
   [0x245844,0x95322a,0x285379]
 ]
 const bilingual={
   0:['DELI & BODEGA','DESAYUNOS  /  ALMUERZOS'],
   2:['MERCADO','FRUTAS Y VERDURAS'],4:['FARMACIA','PHARMACY'],
   5:['PIZZA','PIZZA PARA LLEVAR'],7:['CASA DEL COLOR','PINTURAS  /  HERRAMIENTAS'],
   8:['BELLEZA','HAIR  /  NAILS'],9:['DESAYUNOS','CAFE  /  ALMUERZOS'],
   14:['BICICLETAS','BIKES & REPAIRS'],15:['JUGOS','FRUTAS FRESCAS'],
   16:['FOTOS','FOTO Y VIDEO'],18:['VINOS Y LICORES','WINE & SPIRITS'],
   19:['BODEGA','DELI  /  GROCERY'],21:['LA COCINA','COMIDA CASERA'],
   22:['COPIAS','PRINT  /  COPY'],41:['CASA DEL PAN','PAN  /  PASTELES'],
   45:['FLORES','FRESH FLOWERS']
 }
 function districtRow(b){
   // Broad streetscape cues, in the same metre grid as the survey. These
   // transitions are artistic. They do not label or move any real tenant.
   if(b.z>1030)return 0
   if(b.z>-1550)return b.x>300?2:1
   if(b.z>-5400)return b.x< -1190?3:4
   return b.z> -9020?5:b.z> -12460?6:7
 }
 // The directory keeps the full surveyed name. In a fictional wordmark
 // street names are inspirations, never an implied house number. In the
 // archive "134th Avenue D" is a numbered lot on the lettered avenue.
 const streetSigns={
   'FREDRICK DOUGLASS BL':'DOUGLASS','FREDERICK DOUGLASS BOULEVARD':'DOUGLASS',
   'ADAM C POWELL BOULEVARD':'POWELL','ST NICHOLAS AVENUE':'ST NICHOLAS',
   'FT WASHINGTON AVENUE':'FORT','HARLEM RIVER DRIVE':'HARLEM RIVER',
   'W BROADWAY':'W BROADWAY','S END AVENUE':'SOUTH END','N END AVENUE':'NORTH END','PARK AVENUE SOUTH':'PARK',
   'CENTRAL PARK SOUTH':'PARK SOUTH','CENTRAL PARK NORTH':'PARK NORTH',
   'OLD BROADWAY':'OLD BROADWAY','COENTIES SLIP':'COENTIES','BOWERY':'BOWERY',
   'BROADWAY':'BROADWAY'
 }
 function tradeStreet(b){
   const s=(b.street||b.address?.replace(/^[\d./-]+\s+/,'')||'').toUpperCase()
      .replace(/\s+/g,' ').split(' (')[0].trim()
   if(!s)return ''
   const ave=s.match(/(?:^| )AVENUE ([A-D]|OF THE AMERICAS)$/)
   if(ave)return ave[1].length===1?'AVENUE '+ave[1]:'SIXTH'
   if(streetSigns[s])return streetSigns[s]
   const number=s.match(/^(?:(EAST|WEST|E|W) )?(\d{1,3})(?:ST|ND|RD|TH)? (STREET|ST|AVENUE|AVE)(?: SOUTH)?$/)
   if(number){
      const n=+number[2],isAve=number[3][0]==='A'
      if(!n||n>(isAve?12:220))return ''
      const th=n%100>=11&&n%100<=13?'TH':({1:'ST',2:'ND',3:'RD'})[n%10]||'TH'
      return (number[1]?number[1][0]+' ':'')+n+th+(isAve?' AVE':'')
   }
   return s.match(/^([A-Z]+(?: [A-Z]+)?) (?:AVENUE|STREET|ST|PLACE|PL|DRIVE|TERRACE|BOULEVARD|SQUARE|LANE|LN|ROAD|ROW|PARKWAY|WAY)$/)?.[1]||''
 }
 // Rotate into the avenue grid to keep the east and west ends of long
 // blocks in the same latitude band. The names suggest local districts,
 // without pretending to draw official neighborhood boundaries.
 function avenueGrid({x,z}){
   return [.998032*x-.062705*z,.062705*x+.998032*z]
 }
 function merchOffset(b){
   // Step one position per small storefront along avenues, five along
   // cross streets. Neither stride repeats early in the lists of 22
   // and 24 trades. Their common period keeps negative positions valid.
   const [u,v]=avenueGrid(b),slot=5.5
   const index=b.seed+5*Math.floor(u/slot)+Math.floor(v/slot)
   return index%264+264
 }
 function tradeArea(b,alt){
   const [u,v]=avenueGrid(b)
   if(v>1000){
      if(v<1350&&u<100)return alt?'TRIBECA':'HUDSON'
      if(v>1900&&u<510)return alt?'BATTERY':'HARBOR'
      return alt?'EXCHANGE':'DOWNTOWN'
   }
   if(v> -515)return u>545?(alt?'ESSEX':'EAST SIDE'):u< -460?'VILLAGE':'CANAL'
   if(v> -1610)return u>295?(alt?'EAST END':'AVENUE'):(alt?'GROVE':'VILLAGE')
   if(v> -3250){
      if(u< -463)return alt?'HUDSON':'CHELSEA'
      if(u>165)return v> -2660&&v< -1680&&u<900?'GRAMERCY':'EAST SIDE'
      return v> -2010?'UNION':v> -2460?'FLATIRON':v> -2980?'NOMAD':'CENTRAL'
   }
   if(v> -5180)return u< -1010?(alt?'HUDSON':'WEST SIDE'):(alt?'CENTRAL':'MIDTOWN')
   if(v> -9310)return u> -500?'EAST SIDE':v> -6260?'LINCOLN':alt?'RIVERSIDE':'WEST END'
   if(v> -13000){
      if(u> -1190)return alt?'UPTOWN':'HARLEM'
      return v> -10610?'MORNINGSIDE':v> -11550?'WEST HARLEM':alt?'HAMILTON':'SUGAR HILL'
   }
   return v< -15500?'INWOOD':alt?'HEIGHTS':'UPTOWN'
 }
 const makerNames=['HART','BELL','LARK','JUNE','PIER','LOFT','MOSS','REED','VALE','FENN','ORCHARD','NORTH','CEDAR','BAY','MARLOW','WREN']
 const houseMarks=[
   'DAILY DELI','PRESSING','GROCER','KETTLE BAGELS','RX COUNTER','SLICE BAR',
   'SUDS','TOOLBOX','POLISH','SLOW DRIP','WOK & STEAM','GRIDDLE',
   'CHAIR FOUR','PAPERBACK','SPOKES','COLD PRESS','DARKROOM','CAFE UNO',
   'VINTNER','THE PANTRY','TAHINI','BLUE PLATE','INK & PAPER','SIDE B',
   'YARD GOODS','HIDE','LAPEL','ON VIEW','HEM','ARC','JOINERY','OLIO',
   'OPTICS','PACE','CASSONADE','FORM','CARAT','SMALL BATCH','DRAFT','FOUND',
   'LENSES','CRUST','NIGHTCAP','SAVINGS','PROVISIONS','PETAL','PARK HERE'
 ]
 const tienda={
    0:'BODEGA',2:'MERCADO',4:'FARMACIA',5:'PIZZA',7:'PINTURAS',8:'SALON',
    9:'CAFE',14:'BICIS',15:'JUGOS',16:'FOTOS',18:'VINOS',19:'COLMADO',
    21:'COCINA',22:'COPIAS',41:'PANADERIA',45:'FLORES'
 }
 const familyNames=['SOL','LUNA','VEGA','RIVAS','ROSA','DIAZ','REYES','CRUZ','LARA','CASTRO','TORRES','LEON']
 const stackedTerms={
   1:'PRESS',2:'FRUIT',3:'BAGEL',4:'RX',6:'WASH',7:'TOOLS',9:'CAFE',10:'WOK',
   11:'GRILL',12:'CUTS',14:'BIKES',16:'PHOTO',19:'DELI',20:'PITA',23:'VINYL',
   27:'ART',31:'PASTA',34:'CAKES',36:'GEMS',37:'BEANS',40:'EYES',41:'BREAD',45:'BLOOM'
 }
 const paintByTrade={
   0:0x9d351f,1:0x205092,2:0x16654b,3:0x8e3025,4:0x00664e,5:0x9d251d,
   6:0x206d8b,7:0x984c23,8:0x8c3e61,9:0x613c29,10:0x9e352d,11:0x863533,
   13:0x20405c,14:0x125368,15:0x597133,17:0x5a3828,18:0x693049,20:0x2a6351,
   24:0x384252,25:0x683f2a,30:0x426354,31:0x8c392b,34:0x7f4148,36:0x413730,
   37:0x4b3328,41:0x794326,42:0x3c302b,45:0x246345
 }
 function shopLetters(b,j,key,premium,slot){
   const row=districtRow(b),local=shopRows[row],words=phrases[j]
   // Adjacent unassigned bays share a building seed. Step through the
   // neighbourhood palette along the row to prevent long identical runs.
   const phase=(Math.imul(b.seed+31,2246822519)^Math.round(b.ry*4007))>>>0
   if(!words||((phase>>>7)+slot)%6===0)return null
   const translated=row===7&&((key>>>6)%5<3)?bilingual[j]:null
   // Facing position is independent of the floor-plan RNG. Corner lots
   // can share casing, trade and slot across two or more outside walls.
   let id=key^Math.imul(Math.round(b.x),2654435761)^Math.imul(Math.round(b.z),2246822519)
   id=Math.imul(id^(id>>>16),2246822519)
   id=(id^(id>>>13))>>>0
   const part=id%8
   let name
   if(translated){
     name=part<3?translated[0]:tienda[j]+' '+familyNames[(id>>>8)%familyNames.length]
   }else if(part<2)name=words[1+part]
   else if(part===2)name=houseMarks[j]
   else{
     const front=part<5?tradeStreet(b):part===5?makerNames[(id>>>12)&15]:''
     name=(front||tradeArea(b,id&16))+' '+words[0]
     if(name.length>18)name=words[1+(id>>>19&1)]
   }
   const shortFace=translated?.[0]??words[0]
   const sub=translated?.[1]??(part===3?words[0]:signs[j][1].replace(/ +/g,' ').replace(/•/g,'/'))
   const reverse=((id>>>15)+slot)%5===0
   const tint=(id>>>18)%3===1&&paintByTrade[j]||local[((id>>>8)+slot)%3]
   const light=tint===0xd2a944||tint===0xb28136
   const bg=reverse?0xe1d7ba:tint
   const fg=reverse||light?0x171e22:premium?0xf0dfbc:0xfff9e8
   const font=premium?((id>>>8)&1?1:3):((id>>>12)+row&3)
   return {name,shortFace,sub,bg,fg,font,row,id}
 }
 // The survey combines 7–9 East 57th into one frontage. The opposite
 // neighbour of 11 has a four by four screen above the retail floor.
 function fashionFront(b,k){
   if(b.front!==2||b.upperOnly||b.room||b.ground<5)return 0
   if(k&&directories.get(k.shared)?.get(+b.id)?.get(edgeKey(b.x,b.z))?.length)return 0
   if(+b.id===1036053&&b.type===4&&Math.abs(b.w-16.922)<.041)return 1
   if(+b.id===1036056&&b.type===7&&Math.abs(b.w-12.664)<.041)return 2
   return 0
 }
 // One portrait panel and two small display prints share the original
 // Times Square contact sheet. Never request a second copy of the images.
 function fashionPrints(k){
   if(k.shared.fashionPrints)return k.shared.fashionPrints
   const T=k.T,source=window.Landmarks?.timesPlaza
   const photo=source?.primeCampaigns?.(k)
   let paint
   const map=k.tex(768,512,g=>{
     paint=g
     // A pleated cloth backdrop remains on delayed and offline loads.
     g.fillStyle='#c9af8c';g.fillRect(0,0,768,512)
     for(let x=0;x<768;x+=21){
       g.fillStyle='#927459';g.fillRect(x,0,5,512)
       g.fillStyle='#e2d5bc';g.fillRect(x+7,0,3,512)
     }
   },true)
   if(photo&&paint)source.onCampaign(k,map,()=>{
     if(!paint.canvas?.width)return
     paint.drawImage(photo.img,2,2,508,508,0,0,512,512)
     paint.drawImage(photo.img,514,2,508,508,512,0,256,256)
     paint.drawImage(photo.img,2,514,508,508,512,256,256,256)
   })
   const mat=new T.MeshStandardMaterial({map,roughness:.556})
   mat.userData.noShadow=true
   mat.name='57th Street / backlit prints'
   k.night?.tint(mat,'sign',.473)
   const quad=new T.PlaneGeometry(),M=new T.Matrix4()
   return k.shared.fashionPrints=(x,y,z,w,h,slot)=>{
     const u=slot?512:0,v=slot===2?256:0,scale=slot?256:512
     for(let j=0;j<4;j++)quad.attributes.uv.setXY(j,(u+(j%2?scale-2:2))/768,1-(v+(j>1?scale-2:2))/512)
     k.add(quad,mat,M.makeScale(w,h,1).setPosition(x,y,z))
   }
 }
 // Narrow office lobbies with independently leased windows are common
 // on retail avenues and the through streets. Keep existing doors, known
 // tenants, steep approaches and full-height institutional lobbies intact.
 // A domestic foyer, a hotel and a shop have quite different public
 // faces. Preserve known tenants and measured doorways. Secondary hotel
 // walls take a quieter frontage with the same window depth as the entry.
 // Depth limits for the recessed court of 1078031 and trees fitted
 // to the survey. The blade has a further 23 mm of applied numerals.
 const porchLimit={1078031:1.365,1090378:.887,1017001:.807,1090322:1.326,
    1011938:1.491,1075486:1.562,1011980:1.427,1089321:1.733,1078332:1.715}
 function lobbyScheme(b){
   if(b.front!==2||b.w<8.37||b.w>91||b.ground<3.113||b.room||b.upperOnly||b.h<5)return 0
   if(b.type===5&&(b.landuse===3||b.landuse===2||!b.landuse))return +b.id===1024919?3:1
   if(!/^H[1234B]$/.test(b.kind||'')||![4,6,7].includes(b.type)||b.w<9.89)return 0
   if(+b.id===1023159)return b.w>47&&b.ry< -2?4:0
   if(+b.id===1035393||+b.id===1083722||+b.id===1024839&&b.ry<1.67)return 0
   const street=tradeStreet(b),primary=tradeStreet({address:b.address})
   if(street&&primary&&street!==primary||b.w>41)return 0
   return 2
 }
 function arcadeFront(b){
   if(b.type!==4||b.landuse!==5||b.room||b.upperOnly||b.wallSouth||b.front!==2||
       b.w<14.86||b.w>39.74||b.ground<4.036||b.year<1870||b.year>1946||
       !/^O[5679]$/.test(b.kind||'')||!(b.z<1307&&b.z> -6071))return false
   if(window.CityStyle?.verified?.(b.id,b.w,b.front,b.ry))return false
   const road=/^AVE OF THE AMERICAS$/i.test(b.street)?'SIXTH':tradeStreet(b)
   if(/^(BROADWAY|W BROADWAY|MADISON|LEXINGTON|PARK SOUTH|SIXTH|[5-8]TH AVE|FIFTH|SIXTH AVE|CANAL|LAFAYETTE|BOWERY|HOUSTON)$/.test(road))return true
   return /^(E|W) (14TH|23RD|28TH|3[2345](ND|RD|TH)|4[02567]TH|5[3579]TH)$/.test(road)&&
       (b.seed+Math.round(b.ry*19))%3!==0
 }
 function shopFace(b){
   const t=b.type,u=b.landuse
   return !(u===6||u===7||u===10||t===9||t===8)&&
     (u===4||/^K|^S/.test(b.kind||'')||t===3&&!u||u===5&&t<4)
 }
 // Shared unit sections, scaled in the current shop frame. Both faces of
 // the cloth and both end returns are real surfaces. The narrower exposed
 // strips use the identical section for seams, piping and contrasting bands.
 function canopySection(k,kit,kind){
   const forms=kit.forms??=[]
   if(forms[kind])return forms[kind]
   const path=kind===1?[[0,0],[1,1]]:kind===2?
    [[0,0],[.32,.039],[.608,.166],[.831,.384],[.964,.688],[1,1]]:
    [[0,0],[.69,.235],[.91,.466],[1,1]]
   function mesh(full){
     const p=[],indices=[]
     const face=(...v)=>{
        const i=p.length/3
        for(const q of v)p.push(...q)
        indices.push(i,i+1,i+2)
        if(v.length===4)indices.push(i,i+2,i+3)
     }
     for(let i=1;i<path.length;i++){
       const [z,y]=path[i-1],[Z,Y]=path[i]
       face([-.5,-y,z],[-.5,-Y,Z],[.5,-Y,Z],[.5,-y,z])
       if(!full)continue
       face([.5,-y-.033,z],[.5,-Y-.033,Z],[-.5,-Y-.033,Z],[-.5,-y-.033,z])
       for(const side of [-.5,.5]){
         const band=[[side,-y,z],[side,-Y,Z]]
         if(Y<1)band.push([side,-1,Z])
         band.push([side,-1,z])
         face(...(side<0?band.reverse():band))
       }
     }
     const g=new k.T.BufferGeometry()
     g.setAttribute('position',new k.T.Float32BufferAttribute(p,3))
     g.setIndex(indices);g.computeVertexNormals()
     return g
   }
   return forms[kind]={cloth:mesh(true),braid:mesh(false)}
 }
 // Tread lookup uses a local 8 m grid. Each street detail group unregisters
 // its entries as soon as the streamer removes that group from the scene.
 const landings=new WeakMap()
 // Keep the long-lived lookup outside the lifetime of a row. A sibling
 // closure in registerSteps would keep the very first parent and all its
 // street geometry alive even after its last tread was removed.
 function landingLookup(cells){
  return (x,z,eyeY)=>{
   const bucket=cells.get(Math.floor(x/8)+65536*Math.floor(z/8))
   if(!bucket)return null
   let top=null
   for(const p of bucket){
    const u=x-p.x,v=z-p.z,y=u*p.s+v*p.c
    if(y<.014||y>p.run||Math.abs(u*p.c-v*p.s)>p.half)continue
    const i=Math.min(p.n-1,Math.floor((p.run-y)/p.pitch))
    const step=p.first+i*p.rise
    if(top===null||step>top)top=step
   }
   return top
  }
 }
 function registerSteps(k,a){
  const parent=k.parent
  if(!parent?.addEventListener)return
  let cells=landings.get(k)
  if(!cells){
   cells=new Map();landings.set(k,cells)
   k.stoop=landingLookup(cells)
  }
  const X=a.x+a.run*a.s,Z=a.z+a.run*a.c,hw=a.half
  const i0=Math.floor((Math.min(a.x,X)-hw)/8),i1=Math.floor((Math.max(a.x,X)+hw)/8)
  const j0=Math.floor((Math.min(a.z,Z)-hw)/8),j1=Math.floor((Math.max(a.z,Z)+hw)/8)
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
   const key=i+65536*j
   if(!cells.has(key))cells.set(key,new Set())
   cells.get(key).add(a)
  }
  function drop(){
   parent.removeEventListener('removed',drop)
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
    const key=i+65536*j,bucket=cells.get(key)
    if(bucket?.delete(a)&&!bucket.size)cells.delete(key)
   }
  }
  parent.addEventListener('removed',drop)
  // A cancelled group never enters the scene and cannot emit 'removed'.
  k.onStageCancel?.(drop)
 }
 // The wall compiler has already established the street storey at the
 // edge midpoint. Measure the residual rise along that edge, never against
 // the lot centre. Public apertures use the portal survey unchanged.
 function profile(k,b){
  if(!k.height||b.upperOnly||b.room||b.wallSouth||b.w<2.12)return
  const c=Math.cos(b.ry),s=Math.sin(b.ry)
  function bed(x){return k.height(b.x+c*x+s*.22,b.z-s*x+c*.22)-b.base}
  const n=Math.max(2,Math.ceil(b.w/2.25))
  let lo=0,hi=0
  for(let j=0;j<=n;j++){
   const y=bed((j/n-.5)*b.w)
   if(y>hi)hi=y
   if(y<lo)lo=y
  }
  if(hi-lo<.53&&hi<.353&&lo>-.315)return
  function bay(x,w){
    let left=bed(x-w*.5),right=bed(x+w*.5),center=bed(x)
    let low=Math.min(left,right,center),high=Math.max(left,right,center)
    if(w>4.8){
      const a=bed(x-w*.25),d=bed(x+w*.25)
      low=Math.min(a,d,low);high=Math.max(a,d,high)
    }
    return {left,right,low,center,high}
  }
  return {lo,hi,bed,bay}
 }
 // A row may be cancelled before its next paint step. The same sheet
 // then resumes under the next staged row. An immediate caller drains
 // all remaining steps before measuring lettering or using a material.
 function shopKit(k,signed,staged){
  let kit=cache.get(k.shared)
  const stock=signed&&!k.eco&&k.world?.measure&&k.world.valid
  if(kit&&!kit.paint&&(!signed||kit.write)&&(!stock||kit.market))return kit
  const jobs=kit?.paint||(staged?[]:null)
  if(!kit){kit=resources(k,jobs);cache.set(k.shared,kit)}
  if(signed&&!kit.write&&!kit.letterJob){
    if(!jobs)kit.write=letters(k)
    else{
      // Allocating the glyph canvas can cost a full frame alongside
      // the first panel sheet. A synchronous caller drains both jobs
      // before using the metrics, even if some other row queued them.
      kit.letterJob=true
      jobs.push(function allocateGlyphs(){
        delete kit.letterJob
        kit.write=letters(k,jobs)
      })
    }
  }
  if(stock&&!kit.market&&!kit.marketJob){
    if(!jobs)kit.market=marketArt(k)
    else{
      kit.marketJob=true
      jobs.push(function allocateStock(){
        delete kit.marketJob
        kit.market=marketArt(k,jobs)
      })
    }
  }
  if(jobs?.length){
   if(staged){
    kit.paint=jobs
    k.phases(function signSheet(){
     if(kit.paint!==jobs)return
     jobs.shift()()
     if(jobs.length)k.phases(signSheet)
     else delete kit.paint
    })
   }else{
    while(jobs.length)jobs.shift()()
    delete kit.paint
   }
  }
  return kit
 }
 window.CityShops=function(k,b){
  const {w,seed,type:t,variant:v,landuse:use,kind,year}=b,H=Math.min(b.ground,b.h)
  if(w<1.65||H<2.5||b.front!==2)return
  const tenants=directories.get(k.shared)?.get(+b.id)?.get(edgeKey(b.x,b.z))
  const retail=shopFace(b)
  const arcade=!tenants&&!retail&&arcadeFront(b)
  const scheme=!tenants&&!retail&&!arcade?lobbyScheme(b):0
  const kit=shopKit(k,!!tenants||retail||arcade||!!scheme,false)
  const {panel,glazing,pane,paper,M}=kit,B=k.box,P=k.plane
  const hill=profile(k,b)
  const rand=k.rng((Math.imul(seed+337,2246822519)^Math.round(b.ry*1000))>>>0)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const trim=pick(paint),modern=t===7||t===6||year>=1970
  const body=window.CityPalette?.[v]??0x99705b
  const doc=t===2?window.CityStyle?.lookup(b.id):null
  const alternative=t===2?pick([0x8e6551,0x704e40,0x876253,body]):v>=16&&v<24?body:pick(stone)
  const masonry=doc?(window.CityStyle.trim?.(b.id,doc,v)||body):alternative
  const alloy=modern?pick([0x758182,0xa5aaab,0x484f50,0x242a30]):trim
  const num=(b.address||'').match(/^\s*(\d{1,5})/)?.[1]
  function sheet(x,y,z,w,h,i,ry=0){
   const hardware=i>=66,digit=hardware||i>=48&&i<58,plate=i>=58
   const u=hardware?1280+(i-66)*128:digit?(i-48)*128:((plate?i-58:i)%4)*512
   const r=digit?1536:plate?1700+Math.floor((i-58)/4)*170:Math.floor(i/4)*128
   const verts=paper.attributes.uv
   for(let a=0;a<4;a++)verts.setXY(a,(u+(a%2?(digit?125:509):3))/2048,1-(r+(a>1?(digit?157:plate?167:125):3))/2048)
   M.makeRotationY(ry)
   const l=M.elements;l[0]*=w;l[2]*=w;l[5]*=h
   k.add(paper,panel,M.setPosition(x,y,z))
  }
  function address(x,y,z,h=.15,number=num){
   if(!number)return
   for(let i=0;i<number.length;i++)sheet(x+(i-(number.length-1)*.5)*h*.77,y,z,.772*h,h,48+Number(number[i]))
  }
  // The channel rests on a backing. Retain individual plane mitres so
  // that the citywide edge and weathering shader measures each return,
  // without carrying the box's buried caps and back through to the GPU.
  const section=k.section&&k.section.plane===P?k.section:function(x,y,z,w,h,d,col,faces){
    const q=Math.PI*.5
    if(faces&16)P(x,y,z+d*.5,w,h,col)
    if(faces&1)P(x+w*.5,y,z,d,h,col,q)
    if(faces&2)P(x-w*.5,y,z,d,h,col,-q)
    if(faces&4)P(x,y+h*.5,z,w,d,col,0,-q)
    if(faces&8)P(x,y-h*.5,z,w,d,col,0,q)
  }
  let displayRoom
  function glass(x,lo,hi,w,i=7,z=.055,home,entry){
   // Cut the display and its door glass at the underside of the fascia.
   // Overshooting the lintel lets a grazing ray hit both the metal and
   // glass at the same depth. Keep the room's UV origin unchanged.
   if(displayRoom&&hi===displayRoom.h)hi-=.038
   if(w<.08||hi-lo<.05)return
   if(glazing.userData.encode)glazing.userData.encode(pane,x,lo,hi,w,i,displayRoom,home,entry)
   else for(let a=0;a<4;a++)pane.attributes.color.setXYZ(a,w,hi-lo,i)
   k.add(pane,glazing,M.makeScale(w,hi-lo,1).setPosition(x,(lo+hi)/2,z))
  }
  // Compact doors with separate kick plates, centre pulls and lintel windows.
  function door(x,width,lo,hi,frame,wood=false,double=false,id=7,lift=0){
   if(k.height&&lo<.08){
    const curb=hill?doorGrade(x,width)-lift:k.height(b.x+c*x+s*.25,b.z-s*x+c*.25)-b.base
    if(curb<hi-1.87)lo=curb+.018
    else if(hi>2.14)lo=hi-2.14
   }
   const top=Math.min(hi-.045,lo+(double?2.48:2.19))
   glass(x,lo,wood?top:hi,width,wood?(seed%2?0:8):id,.086)
   if(wood&&hi-top>.085)glass(x,top,hi,width,1,.082)
   // Keep the trim inside the neighboring 221.5 mm projecting stone
   // jamb at right-angle setbacks. With 180 mm end piers, the old
   // 41.5 mm half-width landed exactly on its face. Keep door axes,
   // glass, sill and actual walk-in apertures unchanged.
   for(const q of [-1,1])section(x+q*width*.5,(lo+hi)/2,.11,.069,hi-lo,.126,frame,19)
   section(x,top,.11,width,.09,.121,frame,28)
   // The kick plate rests on the outer face of the glazing. Keep its
   // leading edge at 175 mm and its top return clear of the 86 mm pane.
   section(x,lo+.08,.135,width,.14,.08,wood?frame:0x746554,20)
   if(double)section(x,(lo+top)/2,.108,.065,top-lo,.08,frame,19)
   const furnished=!k.eco&&displayRoom&&!wood&&width>.794&&top-lo>1.919
   const fitting=modern?0xb3b5b4:0xbb985d
   if(furnished){
     // The door stile sits in a pair of extrusions, with a recessed
     // lock case and a surface closer tucked under one corner. The
     // sloped entrance grade above also drives this hardware.
     const leaf=top-lo-.214
     for(const q of [-1,1]){
       const x0=x+q*(width*.5-.052)
       P(x0,lo+.151+leaf*.5,.124,.026,leaf,0x1b1c1c)
       P(x0-q*.014,lo+.151+leaf*.5,.131,.008,leaf,fitting)
       P(x0+q*.051,lo+.173+leaf*.465,.177,.009,leaf*.936,0x847d6f)
     }
     const xx=x-width*.5+.215
     P(x,top-.052,.176,width-.08,.017,0x17191a)
     section(xx,top-.102,.165,.279,.079,.092,0x666866,31)
     P(xx,top-.096,.214,.245,.047,0x929490)
     P(xx-.089,top-.096,.219,.037,.019,0x292727)
     if(hi-top>.895){
       P(x,top+.467,.13,width-.069,.036,frame)
       P(x,top+.452,.137,width-.088,.008,fitting)
     }
     P(x,lo+.126,.179,width-.096,.015,0xb4a990)
     P(x,lo+.044,.277,width-.042,.101,0x514d4a,0,-Math.PI*.5)
     P(x,lo+.047,.315,width-.044,.012,0xbeb4a5,0,-Math.PI*.5)
   }
   for(const q of double?[-1,1]:[1]){
    const handle=x+(double?.13*q:width*.5-.165)
    if(furnished){
      for(const h of [.771,1.349])section(handle,lo+h,.134,.041,.037,.098,fitting,15)
      P(handle-.008,lo+1.06,.201,.008,.681,0xede1c8)
      if(q===1){
        const lock=x+(double?.039:width*.5-.077)
        P(lock,lo+.923,.162,.054,.115,0x252628)
        P(lock,lo+.929,.166,.038,.062,fitting)
        P(lock,lo+.926,.17,.009,.024,0x2a2821)
      }
    }
    B(handle,lo+1.06,.175,.031,wood?.24:.7,.045,wood?gilt:0xc2b59c)
    if(wood)B(handle,lo+1.06,.122,.08,.29,.068,0x8f6b47)
    else sheet(handle,lo+1.53,.099,.14,.05,64)
   }
   section(x,lo+.02,.18,width+.13,.042,.34,masonry,23)
   if(hill)threshold(x,width,lo,lift)
  }
  // Families follow landmark style where known, then age and location.
  // Central Harlem and the Upper West Side favour higher paired entrances.
  // Earlier Village houses get lower, narrower painted timber entrances.
  const c=Math.cos(b.ry),s=Math.sin(b.ry)
  const code=(seed^(seed>>>6)^Math.round(b.ry*31))>>>0
  const uptown=b.z< -9550,west=b.z< -5240&&b.z> -9520&&b.x< -1280
  const village=b.z> -1930&&b.z< -187&&b.x< -221
  const row=t===2,rich=!k.eco&&w<16,style=b.style||''
  const federal=/Federal|Greek Revival/.test(style)||year>0&&year<1853||village&&!year&&row
  const carved=/Romanesque|Queen Anne|Renaissance|Italianate|Second Empire|neo.Grec/i.test(style)
  const elegant=carved||row&&!modern&&!federal&&(west||uptown||year<1900)
  const form=modern?6:federal?0:elegant?(code%3===0?3:1):row?3:year>=1941?5:code%2?4:2
  const finish=modern?code%2?0x43525a:0x716961:federal?0xebe2cd:elegant&&v>=24?body:masonry
  const ageing=color=>((color&0xfefefe)>>>1)+((color&0xfcfcfc)>>>2)
  const recess=ageing(finish)
  const hardware=modern?0xadafa9:code%3?0xbe975d:0x936938
  function grade(x,z){
   return k.height?k.height(b.x+c*x+s*z,b.z-s*x+c*z)-(b.base||0):0
  }
  function level(x,z){
   const X=b.x+c*x+s*z,Z=b.z-s*x+c*z
   const surface=k.world?.measure?.(X,Z)
   return surface===0?k.shared.cityRamp?.(X,Z)??0:surface??0
  }
  function doorGrade(x,width){
   const band=hill.bay(x,width)
   const offset=level(x,.38)
   return band.center+Math.max(0,band.high-band.center-.009)+(offset>-.23&&offset<.051?offset:0)
  }
  // A wedge of granite under the downhill end of a threshold is part of
  // the doorway. Do not add a landing projecting into the footway.
  function threshold(x,width,y,lift){
    const bottom=hill.bay(x,width+.13).low-.284-lift
    if(y<=bottom)return
    cut(x,(y+bottom)*.5,.165,width+.096,y-bottom,.308,finish,19)
    P(x,y-.043,.323,width+.065,.017,recess)
    const foot=y+.041+lift
    // A particularly steep return or a change in surface type can put
    // the end of a closed sill more than a walking step above the land.
    // In that case let feet stay on the adjacent pavement.
    for(const u of [x-width*.5,x,x+width*.5]){
      if(Math.abs(foot-grade(u,.371)-level(u,.371))>.292)return
    }
    registerSteps(k,{x:b.x+c*x,z:b.z-s*x,c,s,run:.35,pitch:.35,n:1,rise:0,
      first:foot+b.base,half:width*.5+.052})
  }
  // Reuse the existing masonry batch for the exposed plinth and stair
  // surfaces. Keys 17..19 distinguish trim, foundation and stair wear. U
  // measures across the face, V is the physical distance from its top edge.
  function cut(x,y,z,width,height,depth,color,key=17){
   if(!kit.block||k.eco){B(x,y,z,width,height,depth,color);return}
   const g=kit.block,shade=kit.col.set(color)
   for(let i=0;i<24;i++){
    const f=kit.light[i]
    g.attributes.color.setXYZ(i,shade.r*f,shade.g*f,shade.b*f)
    g.attributes.uv.setXY(i,key*1024+(i&1),(i&2)?(i>=8&&i<16?depth:height):0)
   }
   k.add(g,kit.wall,M.makeScale(width,height,depth).setPosition(x,y,z))
  }
  function footing(x,width,limit,short){
   // Leave a passable strip outside the bottom tread. Sample the actual
   // foreground instead of assuming the recessed yard and paving are level.
   const pitch=.257+.009*(code%3),rise=.151+.006*(code%4)
   let n=short||modern?1:federal?3+code%2:row?5+code%(elegant?4:3):1+code%3
   let landing=short?.53:n===1?.615:row?.852:.734
   let y=grade(x,.3),run
   n=Math.max(1,Math.min(n,Math.floor((limit-y-2.029)/rise)))
   const road=offset=>offset<-.097&&offset>-.17
   for(;;){
    run=landing+pitch*(n-1)
    if(!road(level(x,run+1.62))&&!road(level(x,run+.05)))break
    if(n<=1){landing=run=.454;break}
    n--
   }
   // A mapped "street" segment on the side of a narrow lot can still
   // face into a neighbour. Query the world before adding a stair there.
   if(k.world?.valid){
    // A landmark may finish before its paving data. Unknown pavement
    // is not a wall. Still respect the surveyed solids and park masks.
    const clear=z=>{
       const X=b.x+c*x+s*z,Z=b.z-s*x+c*z
       if(k.world.measure?.(X,Z)===null&&k.world.marks?.free){
          return k.world.marks.free(X,Z)&&!k.world.parkland?.blocked?.(X,Z)&&!k.world.motion?.f?.entrances?.blocked?.(X,Z)
       }
       return k.world.valid(X,Z,true)
    }
    if(!clear(.435)||!clear(run+.17)||run>1.72&&!clear(run*.58))return null
   }
   const atToe=run+.03
   const floor=row&&k.world?.measure?.(b.x+c*x+s*atToe,b.z-s*x+c*atToe)===null?-.19:level(x,atToe)
   const toe=grade(x,run+.03)+(floor>-.3?floor:0)
   const left=grade(x-width*.49,run),right=grade(x+width*.49,run)
   const initial=Math.max(.068,(n===1?.108:rise)-Math.abs(right-left)*.32)
   const first=Math.max(toe+initial,Math.max(left,right)+(floor>-.3?floor:0)+.027)
   const high=first+(n-1)*rise
   const base=Math.min(left,right,grade(x,.1),toe)-.286
   for(let i=0;i<n;i++){
    const top=first+i*rise,z=run-i*pitch,depth=i===n-1?landing:pitch
    // Buried risers take up both the slope across the step and the change
    // of level between the yard slab and the public footway.
    cut(x,(top+base)*.5,z-depth*.5-.015,width,top-base,depth,finish,19)
    cut(x,top-.023,z-.0075,width+.023,.046,.015,finish)
    P(x,top-.058,z-.013,width,.024,recess)
   }
   registerSteps(k,{x:b.x+c*x,z:b.z-s*x,c,s,run,pitch,n,rise,first:first+(b.base||0),half:width*.5-.029})
   if(n>=2)for(const sign of [-1,1]){
    const a=x+sign*(width*.5-.058),front=run-.074,back=landing-.074
    const delta=high-first,span=front-back,angle=Math.atan2(delta,span),length=Math.hypot(delta,span)
    const rail=elegant?0x292626:black
    const slab=elegant&&code%2===1
    const u=slab?.171:.083
    B(a,first+.45,front,u,.913,u,slab?finish:rail)
    B(a,first+.9,front,u+.048,.061,u+.048,slab?finish:rail)
    if(rich&&elegant)B(a,first+.947,front,u*.671,.059,u*.671,rail)
    B(a,high+.439,back,.052,.898,.052,rail)
    B(a,high+.872,(back+.09)*.5,.055,.063,back-.07,rail)
    B(a,(high+first)*.5+.872,(front+back)*.5,.055,.064,length+.061,rail,0,angle)
    if(rich||n>3){
     B(a,(high+first)*.5+.136,(front+back)*.5,.044,.044,length,rail,0,angle)
     const count=rich?Math.ceil(length/.158):n
     for(let j=1;j<count;j++)B(a,first+.51+delta*j/count,front-span*j/count,.022,.759,.022,rail)
    }
   }
   return high
  }
  function lintel(x,y,width,cap,doorway){
   const trimWidth=Math.min(cap,width+(doorway?.415:.235))
   const thick=modern?.09:doorway?.161:.126
   cut(x,y+thick*.5,.126,trimWidth,thick,.22,finish)
   if(!modern&&(doorway||rich&&elegant)){
    cut(x,y+thick+.033,.147,Math.min(cap+.012,trimWidth+.082),.065,.284,finish)
    P(x,y+thick-.022,.244,trimWidth,.026,recess)
    if(elegant&&doorway){
     for(const q of [-1,1]){
      const a=x+q*(trimWidth*.5-.1)
      B(a,y+.029,.214,.153,.235,.145,recess)
      B(a,y+.105,.246,.175,.076,.141,finish)
     }
    }else if(elegant)B(x,y+.098,.222,.137,.218,.086,finish)
   }
  }
  function entry(x,width,limit,bay,short=false){
   const landing=footing(x,Math.min(bay-.042,width+(short?.263:.397)),limit,short)
   if(landing===null)return
   const top=Math.min(limit,landing+(elegant?2.404:federal?2.198:2.171))
   const light=limit-top>.223
   const head=light?Math.min(limit,top+(federal?.43:elegant?.518:.395)):top
   const pair=width>1.29&&!federal
   // Adjacent records often have consecutive BINs. Mix the frontage
   // position into the enamel choice, keeping the structural form fixed.
   const lock=(Math.imul(code+73,1597334677)^Math.imul(Math.round(b.x*100+b.z*31),2246822519))>>>0
   const paint=lock>>>29
   const leaf=form+8*paint+(pair?64:0)+128*((lock>>>12)%8)
   const frame=modern?alloy:trim
   const post=Math.min(.133,(bay-width-.061)*.396)
   const tall=head-landing
   const margin=width*.5+post*.65
   for(const q of [-1,1]){
    cut(x+q*margin,(landing+head)*.5,.12,post,tall,.203,finish)
    section(x+q*width*.5,(landing+head)*.5,.083,.066,tall,.124,frame,19)
    if(!modern&&!short){
     section(x+q*margin,landing+.15,.147,post+.039,.298,.234,recess,23)
     B(x+q*margin,head-.098,.151,post+.046,.138,.231,finish)
    }
   }
   glass(x,landing,top,width,8,.074,undefined,leaf)
   if(light)glass(x,top,head,width,1,.069,undefined,leaf+1024)
   if(pair)section(x,(top+landing)*.5,.103,.047,top-landing,.059,frame,19)
   section(x,top,.094,width,.082,.115,frame,31)
   lintel(x,head,width,bay-.037,true)
   section(x,landing+.019,.159,width+.071,.038,.235,recess,23)
   if(!short&&rich){
    if(modern)P(x,landing+.058,.081,width-.062,.064,0x989c9c)
    else if(code%2)sheet(x,landing+.068,.081,width-.062,.082,71)
    if(!pair&&!modern){
     section(x,landing+.732,.095,.264,.059,.031,hardware,15)
     sheet(x,landing+.732,.112,.264,.059,68)
    }
   }
   for(const q of pair?[-1,1]:[1]){
    const a=x+(pair?.122*q:width*.5-.143),h=landing+1.017
    section(a,h,.091,.073,.257,.023,hardware,31)
    if(rich){
     sheet(a,h,.104,.073,.257,modern?70:69)
     const l=modern?.226:.067
     k.rod(a,h-l-.014,.154,a,h+l+.014,.154,.017,hardware,7)
     for(let side of [-1,1])B(a,h+side*l,.127,.027,.026,.058,hardware)
    }else B(a,h,.124,.033,modern?.506:.175,.054,hardware)
   }
   // A set of apartments above a shop often has a separate street
   // entrance inside the same frontage. Set these narrow vestibules
   // apart from the display panes. The head is fixed to the doorway,
   // independent of any slope under the adjacent window.
   const detailed=!k.eco&&(short||rich&&(elegant||row||federal||code%4===2))
   if(detailed&&head-landing>2.01&&post>.069){
     const dark=lock&1?0x232827:0x322e29
     const bronze=modern?0xb7b6ab:hardware,bar=modern?finish:short&&lock%3?dark:recess
     const height=head-landing
     for(const q of [-1,1]){
       const a=x+q*margin
       if(short){
         section(a,landing+.157,.151,post+.042,.311,.23,bar,23)
         section(a,head-.094,.174,post+.028,.139,.205,bar,27)
         section(a,head-.157,.239,post+.048,.025,.112,bronze,27)
       }
       const edge=a-q*post*.28
       P(edge,landing+height*.5,.226,.034,height-.332,bar)
       P(edge-q*.011,landing+height*.5,.23,.009,height-.346,finish)
       if(!modern&&q>0&&lock%4!==0){
         const fast=landing+1.496
         section(a,fast,.234,.072,.081,.023,dark,31)
         P(a,fast+.009,.248,.051,.032,bronze)
         P(a,fast-.018,.248,.039,.014,0x747466)
       }
     }
     // Paired screws, hood and lip above the buzzer. The metal plate
     // remains inset so its unit labels don't intersect the jamb trim.
     const at=x-margin,Y=landing+1.373
     section(at,Y+.139,.248,.128,.021,.078,bar,31)
     P(at,Y+.136,.29,.106,.009,bronze)
     P(at,Y-.128,.264,.109,.011,bar)
     P(at-.032,Y+.097,.262,.009,.009,0x6f8c52)
     P(x,landing+.043,.281,width-.026,.012,bronze)
     if(short){
       const kick=modern?0x767874:lock%3===0?bronze:0x564933
       P(x,landing+.084,.079,width-.102,.076,kick)
       P(x,landing+.116,.083,width-.124,.008,bronze)
       if(!rich&&!modern){
         section(x,landing+.518,.086,.263,.053,.022,bronze,31)
         sheet(x,landing+.518,.102,.247,.048,68)
       }
       for(let i=0;i<3;i++)section(x-width*.5+.039,landing+.244+i*.823,.103,.026,.102,.038,bronze,31)
     }
     // The small projecting head stays within the doorway's stone
     // surround. In low or sloped bays keep only the inset address.
     const breadth=Math.min(bay-.047,width+.326),front=Math.min(short?.598:.542,w*.5-Math.abs(x)-.117)
     // On unassigned lots a mapped opening can sit at a re-entrant
     // party wall. Omit the visor there, leaving the trim flush.
     const hood=short&&tenants?.length&&front>.494&&lock%4!==0&&head-Math.max(landing,
       grade(x-breadth*.5,front),grade(x,front),grade(x+breadth*.5,front))>2.423
     if(hood){
       const metal=modern?0x515757:lock%3===0?0x473729:0x262b2b
       section(x,head+.067,.201+(front-.201)*.5,breadth,.127,front-.201,metal,31)
       section(x,head+.131,front-.033,breadth+.016,.021,.108,bar,31)
       P(x,head+.112,front+.006,breadth-.014,.009,bronze)
       P(x,head+.019,front+.007,breadth-.014,.006,bronze)
       for(const q of [-1,1]){
         const u=x+q*(breadth*.5-.109)
         B(u,head-.039,.183+front*.324,.032,.036,Math.hypot(front*.63,.161),bar,0,-.386)
         P(u,head+.066,front+.006,.026,.026,bronze)
       }
       if(kit.market)kit.market(42,x,head-.006,front-.121,.144,.144,0,Math.PI*.5)
       address(x,head+.069,front+.011,.094)
     }else if(num){
       const len=.183+.084*num.length
       section(x,head+.069,.243,len,.129,.012,dark,31)
       for(const q of [-1,1])P(x+q*(len/2-.028),head+.069,.254,.013,.013,bronze)
       address(x,head+.069,.256,.109)
     }
   }else address(x,head+.069,.239,.109)
   if(post>.071){
    const at=x-margin
    section(at,landing+1.373,.236,.105,.25,.039,modern?0x5e6764:hardware,15)
    sheet(at,landing+1.373,.258,.105,.25,row&&!modern?66:67)
   }
   return true
  }
  // Step backing masonry by bay, hiding the stone below the lowest
  // adjacent flag. Exposed basement bays get separate vents or sash.
  function baseBay(x,w,band,y,col,depth=.123){
   const bottom=band.low-.31
   if(y<bottom+.003)return
   cut(x,(bottom+y)*.5,depth*.5+.018,w-.002,y-bottom,depth,col,18)
   const exposed=y-band.high
   if(exposed>.223){
    cut(x,y-.047,depth*.5+.036,w-.009,.094,depth+.061,col,17)
    P(x,y-.106,depth+.029,w-.017,.021,recess)
   }
   if(exposed<.773||w<1.167)return
   const ww=Math.min(2.034,w*.624),hh=Math.min(1.02,exposed-.458),Y=y-.252-.5*hh
   const z=depth+.051
   B(x,Y,z,ww+.142,hh+.094,.087,recess)
   P(x,Y,z+.049,ww,hh,0x242526)
   if(exposed>1.54){
    glass(x,Y-hh*.5,Y+hh*.5,ww,1,z+.056)
    B(x,Y+hh*.14,z+.082,ww,.048,.044,trim)
    cut(x,Y-hh*.5-.032,z+.078,ww+.212,.106,.173,finish)
    const n=Math.min(12,Math.round(ww/.165))
    for(let i=1;i<n;i++)P(x+(i/n-.5)*ww,Y,z+.113,.024,hh,dark)
   }else{
    const n=k.eco?3:Math.min(8,Math.ceil(hh/.082))
    for(let i=0;i<n;i++)P(x,Y+((i+.5)/n-.5)*hh,z+.055,ww,.033,0x57534b)
   }
   if(exposed>2.063){
     cut(x,Y-hh*.5-.303,.113,w-.016,.089,.232,col)
     P(x,Y-hh*.5-.359,.139,w-.038,.021,recess)
   }
  }
  // Keep glazing horizontal and coordinate the public floor with its
  // side pavement. Very steep ends become retaining walls with vents.
  function lobbyBay(x,w,head,index){
    const band=hill.bay(x,w)
    const classic=t===4||t===8
    const frame=modern?alloy:finish
    const col=modern?recess:masonry
    const sill=Math.max(head-(modern?3.422:2.773),band.high+(classic?.43:modern?.175:.42))
    if(head-sill<.632){baseBay(x,w,band,head,col);return}
    baseBay(x,w,band,sill,col)
    const d=head-sill,X=x-w*.5,Y=(head+sill)*.5
    const pane=modern?1.48:2.43
    const n=Math.min(6,Math.max(1,Math.round(w/pane)))
    const room=t===5?[1,10,12,10,1,7][(index+code)%6]:t===7?7:classic?1:12
    glass(x,sill,head,w-.131,room,.078)
    cut(x,sill+.029,.109,w-.02,.056,.202,frame,17)
    cut(X+.061,Y,.106,.118,d,.174,frame,17)
    // Leave a reveal inside 175 mm masonry returns at shared lot lines.
    cut(X+w-.046,Y,.093,.09,d,.149,frame,17)
    for(let i=1;i<n;i++)B(X+w*i/n,Y,.101,.067,d,.104,modern?trim:alloy)
    if(d>1.407)B(x,head-.263*d,.112,w-.119,.048,.074,trim)
    if(!k.eco&&classic){
      cut(x,head-.071,.114,w-.173,.12,.224,frame)
      for(let s of [-1,1])cut(x+s*(w*.5-.077),sill+.208,.143,.14,.416,.243,masonry)
    }
  }
  function hillLobby(){
    const main=Math.min(w*.719,t===4||t===8?3.87:4.036)
    const wing=(w-main)*.5,head=H-(modern?.187:.348)
    const metal=t===7?alloy:trim
    for(let s of [-1,1]){
      const n=Math.max(1,Math.min(36,Math.round(wing/(modern?3.26:2.86))))
      const cx=s*(w+main)*.25
      const occupied=tenants?.filter(o=>(o.u<.5?-1:1)===s)
      if(occupied?.length&&wing>3.5){shops(cx,wing-.23,occupied);continue}
      if(wing>.161)for(let i=0;i<n;i++){
        const u=cx+((i+.5)/n-.5)*wing
        lobbyBay(u,wing/n,head,i)
      }
    }
    const d=Math.min(1.998,main*.685)
    const pair=d>1.52,edge=(main-d)*.5
    const band=hill.bay(0,main)
    const top=Math.min(head-.086,2.841)
    door(0,d,0,head,metal,t===8&&year<1940,pair)
    for(let s of [-1,1]){
      const x=s*(main+d)*.25,Y=band.high+.093
      if(edge>.18&&head-Y>.2){
       baseBay(x,edge,hill.bay(x,edge),Y,finish,.115)
       glass(x,Y,head,edge-.066,7,.074)
       B(x,top,.102,edge,.063,.10,metal)
      }
      const foot=band.low-.279
      cut(s*(main-.134)*.5,(head+foot)*.5,.163,.164,head-foot,.303,modern?alloy:masonry)
    }
    if(main>2.412&&top-band.high>2.286&&t!==8){
      B(0,top,.717,main+.32,.097,1.39,metal)
      B(0,top-.023,1.381,main+.318,.176,.093,alloy)
      B(0,top-.083,.89,main*.646,.059,.115,0xe3dbbc)
      for(let s of [-1,1])k.rod(s*main*.454,top,1.279,s*main*.454,Math.min(H-.079,top+.721),.15,.017,metal,6)
      address(0,top-.018,1.435,.151)
    }else address(0,head-.121,.224,.168)
  }
  function residential(){
   const numB=Math.max(1,Math.min(18,window.CityBays?.(t,w,seed)||Math.round(w/2.4)))
   const bay=w/numB,idx=row||federal?(seed%2?numB-1:0):Math.floor(numB/2)
   const head=H-.404
   for(let i=0;i<numB;i++){
    const x=(i+.5)*bay-w*.5
    if(idx===i&&(!hill||head-hill.bed(x)>2.166)){
     const d=Math.min(bay-.49,elegant?1.411:federal?1.057:row?1.214:code%2?1.477:1.143)
     if(entry(x,d,head,bay)||!hill)continue
    }
    {
     const band=hill?.bay(x,bay)
     const curb=band?band.high:grade(x,.16)
     const width=Math.min(bay*(row?.557:.595),1.776)
     if(hill&&head-curb<1.09){baseBay(x,bay,band,head,finish);continue}
     let sill=Math.min(head-(hill?.616:1.113),curb+(row?.849:.673)+.038*(code%4))
     if(hill)sill=Math.max(sill,head-(row?2.451:2.305))
     const bottom=Math.min(curb,grade(x-bay*.5,.16),grade(x+bay*.5,.16))-.315
     const ledge=sill-(row?.243:.198)
     if(hill)baseBay(x,bay,band,ledge,finish)
     else cut(x,(bottom+ledge)*.5,.067,bay-.0004,ledge-bottom,.122,finish,18)
     if(!modern)cut(x,ledge,.089,bay-.011,.069,.175,recess)
     const family=Math.imul(seed,41)+Math.round(b.ry*113)+Math.floor(i/2)
     glass(x,sill,head,width,(i+seed)%3===1?10:1,.055,2*family+(i&1))
     cut(x,sill,.134,width+.229,.119,.245,finish)
     lintel(x,head,width,bay-.069,false)
     for(const q of [-1,1])B(x+q*width*.5,(sill+head)/2,.081,.074,head-sill,.105,trim)
     P(x,sill+(head-sill)*.523,.106,width,.054,trim)
     if(width>1.392||federal)P(x,(head+sill)/2,.104,.047,head-sill,trim)
     if(!modern&&numB<8&&head-sill>1.018&&(!row||code%4!==1)){
      const guard=code%2?.72:.897
      B(x,sill+guard,.175,width+.06,.042,.05,dark)
      const bars=rich?Math.floor(width/.143):6
      for(let j=1;j<bars;j++)P(x+(j/bars-.5)*width,sill+guard*.51,.176,.021,guard,black)
     }
    }
   }
  }
  // Keep the existing bronze central entrance. Each independently
  // occupied side has a closed display, glazed door and a continuous
  // upper light behind the original office piers. No pavement props.
  function officeStore(side,inner,outer,crown,head){
    const w=outer-inner,x=side*(inner+outer)*.5
    if(w<3.91||!kit.write)return 0
    const slot=side===1?1:0
    const key=(Math.imul(seed+51,0x9e3779b9)^Math.round(x*317+b.ry*573))>>>0
    const fifth=+b.id===1017075&&Math.abs(b.w-24.016)<.045&&Math.sin(b.ry)<-.9
    const souvenir=fifth&&side>0,food=fifth&&side<0
    const uptown=b.z< -3810&&b.x> -693
    const queue=uptown?[28,26,36,37,25,40,27,34]:[17,13,36,25,37,16,41,40,27,3,22,44,9,24]
    const index=food?44:souvenir?24:queue[(key>>>5)%queue.length]
    const premium=index>=24&&index!==44
    const mark=shopLetters(b,index,key,premium,slot)||shopLetters(b,index,key,premium,slot+1)
    const name=food?'ETC EATERY':souvenir?'NEW YORK GIFTS':mark.name
    const tone=food?0x234236:souvenir?0x252f43:mark.bg
    const type=food?0xfff0ce:souvenir?0xfffbef:mark.fg
    const profile=specialty[index]||0
    const mode=food?1:souvenir?2:(key>>>22)%4
    const leaf=mode===0||mode===3?0xa27852:0xc2b7a1
    const frame=mode===0?0x3e342b:mode===3?0x564537:0x23282a
    const top=Math.min(head-.123,crown+.369),lintel=top-(premium?.571:.657)
    const clear=w-.17,doorway=premium&&w>5.689?1.578:1.32
    const sign=signs[index],display=sign[2]
    const fringe=side*((key>>>13)%3===0?1:-1)
    const front=x+fringe*(clear-doorway)*.5
    const centre=x-fringe*doorway*.5,a=clear-doorway-.09
    const low=.294,bed=low-.075
    const n=Math.max(1,Math.min(8,Math.round(a/(premium?2.687:2.164))))
    const stripe=a/n
    const print=kit.write,badge=kit.write.badge
    const serif=food?0:souvenir?3:mark.font
    const half=w*.5
    // Burnished edge rails and a narrow diffuser under the projecting
    // fascia unify the independent displays with the commercial plinth.
    section(x,(top+lintel)*.5,.129,w,top-lintel,.188,tone,27)
    P(x,lintel+.053,.231,w-.046,.022,leaf)
    section(x,lintel-.02,.159,w,.052,.239,frame,28)
    section(x,lintel-.047,.227,w-.161,.014,.057,0xeed6a4,24)
    for(const s of [-1,1]){
      const u=x+s*(half-.05)
      section(u,lintel*.5-.182,.103,.103,lintel+.364,.169,frame,19)
      P(u,lintel*.5,.194,.031,lintel-.126,leaf)
    }
    const lettering=Math.min(w*.73,premium?4.18:5.711),H=(top+lintel)*.5+.017
    if(!k.eco&&mode!==3)print(name,x+.023,H-.024,.235,lettering,.544,serif,0x121619)
    print(name,x,H,.248,lettering,.544,serif,type)
    if(!k.eco&&w>6.061){
      const span=(w-lettering)*.5-.296
      for(const s of [-1,1]){
        const u=x+s*(half-span*.5-.137)
        if(mode===2){
          P(u,H,.237,span*.69,.093,0xa33123)
          P(u,H+.099,.237,span*.69,.027,0xefddba)
          P(u,H-.099,.237,span*.69,.027,0xefddba)
        }else if(mode===1&&food){
          badge(25,u,H,.236,.394,.394)
        }else P(u,H,.237,span,.017,leaf)
      }
    }
    displayRoom={x,w:clear,h:lintel,j:index,display,salon:profile,entrySide:fringe<0?1:2,seed:key}
    door(front,doorway,0,lintel,frame,false,doorway>1.41,display)
    section(centre,(low-.38)*.5,.104,a+.163,low+.38,.171,frame,19)
    section(centre,bed+.078,.132,a+.177,.062,.199,leaf,28)
    for(let i=0;i<n;i++){
      const u=centre+(i+.5-n*.5)*stripe
      glass(u,low,lintel,stripe,display,.069)
      if(i) section(u-stripe*.5,(low+lintel)*.5,.124,.066,lintel-low,.139,frame,19)
      if(k.eco)continue
      if(mode!==3&&stripe>1.14){
        const h=lintel-(mode===1?.635:.514)
        section(u,h,.128,stripe-.013,.057,.134,frame,28)
        P(u,h+.01,.199,stripe-.035,.017,leaf)
      }
      if(food||souvenir){
        const words=food?['COFFEE','BAKERY','HOT BAR','LUNCH']:['NEW YORK','SOUVENIRS','APPAREL','GIFTS']
        P(u,.771,.081,stripe-.039,.188,food?tone:0xa43628)
        print(words[i%4],u,.774,.087,stripe-.137,.179,3,type)
      }else if(premium&&i===0&&stripe>1.172){
        print(mark.shortFace,u,1.631,.084,stripe-.237,.201,1,0xe8d4a5,0,.088)
      }
      const near=fringe<0?i===0:i===n-1
      if(near){
        if(food||[9,17,41,44,37,3].includes(index)){
          const board=u+fringe*(stripe*.5-.42)
          P(board,1.543,.095,.554,.731,frame)
          badge(food||index===44?0:index===3||index===41?2:4,board,1.543,.104,.504,.683)
        }else if(souvenir){
          badge(21,u-.489,1.428,.084,.234,.296)
        }
      }
    }
    if(k.eco)k.night?.light(centre,2.19,.333,0xffd6a6,.667,'store')
    else{
      const stations=Math.max(1,Math.round(w/5.34))
      for(let i=0;i<stations;i++)
        k.night?.light(x+((i+.5)/stations-.5)*w,2.261,.412,premium?0xffe3c3:0xffcb8e,.683,'store')
      badge(22,front+fringe*.371,1.36,.092,.144,.15)
      const no=food?'345':souvenir?'343':''
      if(no)address(front,2.731,.125,.137,no)
      P(centre,bed-.082,.194,a,.035,leaf)
      if(a>2.01)badge(16,centre+(a*.5-.496)*fringe,.114,.202,.656,.181)
    }
    displayRoom=null
    return top
  }
  function apartments(){
    const park=scheme===3,hotel=scheme===2||scheme===4,sheraton=scheme===4
    const {beam,lite,entry,write,rich}=streetHall(k,b,kit)
    const art=rich&&kit.market
    const sp=seed^Math.round(b.ry*3127),choice=(sp>>>1)%5
    const old=year>0&&year<1941&&t!==7,matt=!old&&choice<2
    const glasshouse=park||sheraton||!old&&choice%2===1
    const black=0x202126,coal=park?0x282831:old?0x322d29:0x333637
    const tint=hotel?(old?0x4e3928:0x4a4542):glasshouse?coal:[0x5b6464,0x665749,0xb1a490,0xbab09c,0x80786a][choice]
    const metal=park?0x9d9c96:old?0x655340:glasshouse?0x616364:0x3c3732
    const rim=park?0xddd7c6:old||choice===3?0xceb384:0xc1bfb3
    const trim=hotel?0xbd985d:matt?0x978874:0x878784
    const cover=park||sheraton?0x232328:hotel?old?0x382829:0x252933:[0x302932,0x2d3731,0x373d3e,0x394041,0x3e3632][choice]
    const name=sheraton?'SHERATON NEW YORK':+b.id===1083723?'WELLINGTON HOTEL':'HOTEL'
    const base=hill?doorGrade(0,2.28):grade(0,.331)
    const center=Math.min(w*.288,park?5.19:hotel?4.23:2.527+choice*.333),width=center*2
    const W=w*.5,span=W-center,head=H-.183
    const entryW=hotel?2.183:park?2.332:1.912,top=base+(hotel?2.528:2.41)
    const canopyWidth=Math.min(w-.963,width+(park?.264:hotel?.78:choice===3?-1.261:.127))
    const rise=Math.min(head-.253,base+(park?3.014:hotel?3.22:2.883))
    const reach=Math.min(porchLimit[b.id]||4,park?3.397:sheraton?2.765:hotel?2.152:1.379+.131*choice)
    const deep=park?.442:hotel?.349:.243
    // The canopy's outside corners may cross a grade break. Shorten it
    // if an uphill pavement would leave too little clear height.
    if(rise-deep*.5-Math.max(grade(canopyWidth*.5,reach),grade(-canopyWidth*.5,reach),grade(0,reach))<2.442)return false
    const front=rise-deep*.5
    function planter(x,L){
      const y=grade(x,.321),H=hotel?.476:.391
      beam(x,y+H*.5-.094,.274,L,H+.184,.327,park?0x373738:metal,23)
      P(x,y+H-.037,.443,L-.028,.034,rim)
      if(!art)return
      const n=Math.max(3,Math.ceil(L/.194))
      for(let i=0;i<n;i++){
         const h=.289+(i*217+seed)%41*.004
         const u=x+((i+.5)/n-.5)*(L-.024)
         art((i+choice)%2?46:45,u,y+H+h*.39,.269,.34,h,i%3*.499-.41,.041,(i%2-.5)*.24)
      }
      if(park||hotel)art(44,x-L*.299,y+H-.073,.461,.342,.224)
    }
    beam(0,H-.109,.153,w-.053,.192,.267,coal,24)
    // One waiting room spans the clear sidelights and double doors. The
    // glazed side walls look into separate flats, lounges or a café.
    lite(0,base-.084,head,width,-1,park?7:hotel?2:choice,park?.141:.079,park?w:0)
    entry(0,base+.012,top,entryW,metal,rim,1)
    beam(0,base-.194,.169,width,.418,.234,coal,20)
    beam(0,top+.073,.124,width,.092,.126,metal,28)
    if(num)address(0,top+.201,.205,.139)
    const signY=rise+.023
    const portal=Math.min(center-.51,entryW*.5+.74)
    for(let side of [-1,1]){
       // Vertical frames at the central entrance bay and the two lanterns.
       const inner=side*portal,lower=base-.142,high=head-lower
       beam(inner,lower+high*.5,.151,.069,high,.175,metal,19)
       const x=side*center,D=park?.451:old?.372:.289
       beam(x,lower+high*.5,.197,D,high,.367,metal,19)
       if(rich){
          P(x+.069,lower+high*.5,.389,.032,high-.066,rim)
          for(let i=1;i<=3;i++)P(x,base+i*.606,.386,D-.012,.017,black)
          const y=base+1.971,h=old?.532:.351
          beam(x,y,.406,.164,h+.106,.108,black,19)
          beam(x,y,.462,.127,h,.07,0xffe5bb,27)
          if(!old)P(x,y,.508,.014,h,metal)
       }
       if(hotel&&rich){
         const u=side*(center-.622),y=base+1.573
         beam(u,y,.198,.524,.643,.091,trim,19)
         P(u,y,.249,.481,.593,coal)
         write('HOTEL',u,y+.121,.259,.424,.106,0,rim)
         for(let j=0;j<3;j++)P(u,y-.107-j*.043,.256,.119+j*.044,.018,rim)
       }
       const boxes=park||hotel?2:Math.max(1,Math.min(6,Math.round(span/4.571)))
       const stride=span/boxes
       for(let i=0;i<boxes;i++){
          const u=side*(center+(i+.5)*stride)
          const y=grade(u,.241),bay=stride-.163
          const stone=park?side>0&&i===boxes-1:i===boxes-1&&boxes>1&&(choice===2||hotel&&old&&side<0)
          const sill=glasshouse?y+.171:old?y+.713:y+.418
          const lintel=head-(old?.31:.124)
          const cap=lintel-sill
          beam(u,(head+y)*.5-.314,.086,stride-.013,head-y+.628,.085,tint,16)
          if(stone){
            for(let j=1;j<5;j++)P(u,y+(head-y)*j/5,.135,bay,.023,coal)
            if(park){
              beam(u,y+1.206,.207,1.654,2.476,.146,coal,19)
              P(u,y+1.248,.289,1.412,2.241,0x222528)
              P(u,y+1.173,.306,.057,2.13,rim)
              if(rich)write.badge(21,u-.361,y+1.556,.304,.256,.346)
            }else if(rich)write.badge(16,u,y+1.436,.139,Math.min(1.398,bay-.21),.599,2)
            continue
          }
          if(hotel&&i===0){
            lite(u,sill,lintel,bay,side<0?37:42,1+choice,.141)
            if(rich)write(side<0?'CAFE':'LOUNGE',u,sill+cap*.516,.187,Math.min(bay-.361,2.01),.228,1,rim)
          }else if(park)lite(u,base-.084,head,bay,-1,7,.141,w)
          else if(sheraton)lite(u,sill,lintel,bay,-1,i+4,.141)
          else glass(u,sill,lintel,bay,1,.141,2*(seed+i*7)+(side>0?1:0))
          const n=Math.min(7,Math.max(1,Math.round(bay/(hotel?1.644:1.443))))
          for(let j=1;j<n;j++){
             const m=u+bay*(j/n-.5)
             beam(m,sill+cap*.5,.167,.069,cap,.109,metal,19)
          }
          if(old||!glasshouse)beam(u,lintel-.459,.174,bay,.079,.125,metal,28)
          beam(u,sill-.016,.168,bay+.042,.109,.171,metal,28)
          beam(u+side*stride*.48,(head+y)*.5-.104,.165,.192,head-y+.208,.17,tint,19)
       }
       if(rich&&span>1.931&&(park||hotel||choice===1||choice===3)){
         const L=Math.min(span-.796,park?1.912:hotel?1.513:1.042)
         planter(side*(center+.532+L*.5),L)
       }
    }
    // A dark metal pan with a coffered underside, seams at the reveal
    // and short recessed lamps. Inner uprights sit in the façade line.
    beam(0,rise,reach*.5,canopyWidth,deep,reach,cover,31)
    if(park){
      P(0,rise+deep*.5-.012,reach+.013,canopyWidth-.02,.031,0x777c7b)
      for(let s of [-1,1]){
        const x=s*(canopyWidth*.5-.311)
        beam(x,(base+front)*.5-.082,.452,.427,front-base+.163,.39,0xa9aaa4,19)
        P(x-.173,base+1.298,.658,.033,2.54,0xd6d6ce)
        for(let i=0;i<4;i++)P(x,base+.074+i*.664,.662,.398,i?.019:.121,black)
      }
    }
    P(0,front+.041,reach+.012,canopyWidth-.051,.025,trim)
    if(hotel)write(name,0,signY,reach+.022,canopyWidth-.527,deep*.936,3,sheraton?0xffb2a0:0xf3dfbe)
    else if(num)write(num,0,signY,reach+.023,1.264,deep*.756,3,0xf2eddf)
    if(rich){
      const n=park?7:hotel?6:4
      for(let i=0;i<n;i++){
         const x=((i+.5)/n-.5)*(canopyWidth-.128)
         if(i)beam(x-canopyWidth/(2*n),front-.012,reach*.5,.051,.058,reach-.071,black,27)
         art?.(42,x,front-.017,reach-.253,.174,.174,0,Math.PI*.5)
      }
      for(let side of [-1,1]){
         const u=side*(canopyWidth*.5-.131)
         beam(u,front-.022,reach*.5,.093,.093,reach-.107,metal,27)
         if(!park&&H-rise>.691)k.rod(u,rise+deep*.5,reach-.233,u,H-.09,.189,.017,rim,4)
      }
      if(park||hotel)for(let j=1;j<4;j++)beam(0,front-.024,reach*j/4,canopyWidth-.278,.052,.039,black,24)
    }
    k.night?.canopy?.(0,front-.054,reach*.53,canopyWidth-.42,reach-.15,0xffecd1,.389)
    k.night?.light(0,base+2.226,.392,0xffe0bf,.614,'store')
    return true
  }
  function lobby(){
   if(scheme&&apartments())return
   if(hill&&w>3.4){
    // Keep continuous lobby glazing and custom bronze screens where a
    // shallow stepped apron can compensate for the crossfall.
    if(Math.max(hill.hi,-hill.lo)<1.27&&window.CityOfficeLobby?.(k,b,tenants,door,sheet,address)){
     const old=t===4,wide=t===7&&(seed&1),main=Math.min(w*.65,old?4.88:wide?6.94:5.48)
     const wing=(w-main)*.5-.014,n=Math.max(1,Math.min(12,Math.round(wing/(old?2.88:1.93)))),bw=wing/n
     for(const side of [-1,1])for(let i=0;i<n;i++){
      const x=side*(main*.5+bw*(i+.5)),band=hill.bay(x,bw)
      const sill=old?.37:.139
      baseBay(x,bw,band,Math.max(sill-.038,band.high+.138),old?finish:recess,.218)
     }
     return
    }
    return hillLobby()
   }
   if(window.CityOfficeLobby?.(k,b,tenants,door,sheet,address,arcade?officeStore:null))return
   const classical=t===4||t===8,head=H-(classical?.46:.16)
   const edge=classical?.37:.11,main=Math.min(w*.72,classical?3.56:4.22)
   const bay=(w-main)*.5,depth=t===5?1.8:1.48
   const bronze=classical?pick([0xa58850,0x66533e,0x55422c]):alloy
   if(bay>.48)for(const s of [-1,1]){
    const x=s*(main+bay)*.5,n=Math.max(1,Math.min(10,Math.round(bay/(classical?3.18:1.9))))
    const occupied=tenants?.filter(r=>(r.u<.5?-1:1)===s)
    if(occupied?.length&&bay>3.5){
     shops(x,bay-.23,occupied)
     continue
    }
    const bw=bay/n,sill=classical?.45:.12
    if(!classical&&t!==5)glass(x,sill,head,bay,seed%3===0?12:15)
    for(let i=0;i<n;i++){
     const sx=x+(i+.5)*bw-bay*.5
     if(classical||t===5)glass(sx,sill,head,bw-.025,t===5?10:([7,12,15,7,14])[(seed+i)%5])
     const lw=Math.min(bw*.26,edge)
     const outer=s>0?i===n-1:i===0
     B(sx+s*(bw*.5-(outer?lw*.5:0)),(head+sill)*.5,.092,lw,head-sill,.154,classical?masonry:alloy)
     if(classical&&n<8){
      P(sx,(head+sill)*.5,.061,.056,head-sill,bronze)
      B(sx,head-.065,.12,bw-.07,.13,.218,masonry)
     }
    }
    B(x,sill*.5,.085,bay,sill,.148,classical?masonry:alloy)
    B(x,head*.7,.083,bay-.072,.08,.134,bronze)
   }
   const d=Math.min(main*.87,1.98)
   door(0,d,0,head,bronze,t===8&&year<1940,d>1.5,7)
   const sw=(main-d)*.5
   if(sw>.14)for(const q of [-1,1]){
    glass(q*(main+d)*.25,.11,head,sw,7)
    B(q*main*.5,head*.5,.157,edge,head,.28,classical?masonry:alloy)
    if(classical){
     B(q*main*.5,.22,.191,edge+.13,.44,.36,masonry)
     B(q*main*.5,head-.11,.189,edge+.12,.22,.356,masonry)
     for(let r=-1;r<=1;r++)P(q*main*.5+r*.085,head*.5,.299,.025,head-.91,0x7a7162)
    }
   }
   const top=Math.min(head-.025,2.94)
   const canopy=H>=3.24&&w>4&&t!==8
   if(canopy){
    const a=main+.34
    B(0,top,depth*.5,a,.104,depth,bronze)
    B(0,top-.025,depth,a,.212,.105,t===5?trim:alloy)
    for(const q of [-1,1]){
     k.rod(q*(a/2-.13),top,depth-.12,q*(a/2-.13),Math.min(H-.05,top+.91),.17,.018,bronze,4)
     B(q*(a/2-.07),top-.045,depth*.5,.08,.137,depth,bronze)
    }
    B(0,top-.06,depth*.53,a*.63,.022,.12,0xf3d7a2)
    address(0,top-.021,depth+.056,.17)
   }else address(0,head-.19,.194,.19)
  }
  function garage(){
   const n=Math.max(1,Math.min(8,Math.floor(w/3.53))),bw=w/n,head=H-.43
   for(let i=0;i<n;i++){
    const x=(i+.5)*bw-w/2,width=bw-.44
    const band=hill?.bay(x,bw)
    if(band&&head-band.high<1.941){
      baseBay(x,bw,band,head,finish)
    }else if(i===0&&n>2&&use!==10){
     door(x,Math.min(width*.8,1.61),0,head,alloy,true)
     sheet(x,head-.35,.172,.4,.146,60)
    }else{
     const bottom=band?band.high+.042:0
     if(band)baseBay(x,bw,band,bottom,finish)
     glass(x,bottom,head,width,6)
     B(x,head,.108,width+.06,.22,.196,alloy)
     B(x,bottom+.06,.105,width,.1,.165,dark)
     for(let j=1;j<5;j++)P(x+(j/5-.5)*width,head*.76+bottom*.24,.075,width*.14,.18,0x283034)
     sheet(x,bottom+1.4,.079,.69,.24,61)
    }
   }
   const parking=use===10||/^G[0167]/.test(kind||'')
   sheet(0,H-.184,.103,1.42,.32,parking?46:47)
   if(parking&&H>3.1)blade(w/2-.25,H-.77,58,.72,.68,0x24385b)
  }
  // A sign perpendicular to the frontage reads first from a moving
  // bicycle. Long trades get a short descriptor on a vertical lightbox
  // or a painted monogram on a two-sided enamel disc.
  function tradeBlade(x,top,lift,j,logo,metal){
    const edge=Math.min(4.486,top-.212)
    const room=edge-2.412-Math.max(0,grade(x,.337)-lift,grade(x,1.17)-lift)
    if(room<.786)return false
    const r=Math.PI*.5,choice=logo.id>>>14&7
    const word=logo.shortFace.length<=5?logo.shortFace:stackedTerms[j]
    const upright=choice<3&&word&&room>1.039
    if(choice>5)return false
    const bg=logo.fg===0x171e22?0x273435:logo.bg
    const fg=logo.fg===0x171e22?0xffefd2:logo.fg
    const h=upright?Math.min(room,1.356):Math.min(room,.917)
    const y=edge-h*.5,z=upright?.721:.794
    const outer=upright?z+.263:z+h*.486
    // Fixed head plate and hanging bar behind the two drop pins.
    B(x,edge-.018,.267,.139,.266,.147,metal)
    B(x,edge+.089,(outer+.197)*.5,.05,.05,outer-.126,dark)
    for(const d of [-1,1]){
      const p=d*(upright?.17:.153)
      B(x,edge+.036,z+p,.022,.144,.022,metal)
    }
    if(upright){
      const line=(h-.127)/word.length
      B(x,y,z,.113,h-.033,.532,bg)
      for(const d of [-1,1]){
        B(x,y+d*(h*.5-.018),z,.126,.036,.554,metal)
        B(x,y,z+d*.256,.119,h-.081,.017,gilt)
        for(let i=0;i<word.length;i++){
          kit.write(word[i],x+d*.061,edge-.062-line*(i+.5),z,.379,line*1.364,0,fg,d*r)
        }
      }
      P(x,y,z+.268,.043,h-.184,fg)
    }else{
      const die=kit.medal??=new k.T.CylinderGeometry(1,1,1,16)
      const disk=(width,radius,tone)=>{
        M.set(0,width,0,x, radius,0,0,y, 0,0,-radius,z, 0,0,0,1)
        k.add(die,tone,M)
      }
      disk(.084,h*.5,gilt)
      disk(.099,h*.467,bg)
      for(const d of [-1,1]){
        if(j===5)kit.write.badge(24,x+d*.054,y,z,h*.894,h*.894,1,d*r)
        else{
          const code=j===4?'+':logo.name[0]
          kit.write(code,x+d*.055,y+h*.106,z,h*.53,h*.513,1,fg,d*r)
          P(x+d*.054,y-h*.079,z,h*.645,.011,gilt,d*r)
          kit.write(logo.shortFace,x+d*.056,y-h*.19,z,h*.685,h*.191,0,fg,d*r)
        }
      }
    }
    return true
  }
  function blade(x,y,index,a,h,col,tenant,logo){
   B(x,y,a*.5+.126,.085,h+.054,a+.043,col)
   B(x,y+.054+h*.5,a*.5+.102,.045,.054,a+.183,dark)
   for(let q of [-1,1]){
    if(tenant)kit.write(tenant.name,x+q*.05,y,a*.5+.126,a*.918,h,logo.font,logo.fg,q*Math.PI*.5)
    else sheet(x+q*.046,y,a*.5+.126,a,h,index,q*Math.PI*.5)
   }
  }
  // Suspended enamel shingle with two faces. Use only characters from the
  // actual trade name and doorway number; long names break at a word.
  function shingle(x,top,tenant,logo,metal){
    const z=.789,y=top-.52,w=.796,h=.626,r=Math.PI*.5
    const words=tenant.name.split(' ')
    let first=tenant.name,last=''
    if(words.length>1&&first.length>10){
      let split=1
      for(let i=2;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-first.length*.5)<Math.abs(words.slice(0,split).join(' ').length-first.length*.5))split=i
      first=words.slice(0,split).join(' ');last=words.slice(split).join(' ')
    }
    B(x,top-.062,.694,.047,.048,1.135,black)
    B(x,top-.066,1.258,.071,.074,.069,metal)
    B(x,y,z,.077,h,w,metal)
    for(let s of [-1,1]){
      B(x,top-.148,z+s*.245,.018,.162,.017,black)
      P(x+s*.043,y,z,w-.024,h-.026,logo.bg,r*s)
      for(let m of [-1,1])P(x+s*.049,y+m*.267,z,w-.088,.009,logo.fg,r*s)
      kit.write(first,x+s*.055,y+(last?.136:.056),z,w-.103,last?.16:.215,logo.font,logo.fg,r*s)
      if(last)kit.write(last,x+s*.055,y-.011,z,w-.098,.144,logo.font,logo.fg,r*s)
      if(tenant.num)kit.write(String(tenant.num),x+s*.056,y-.165,z,.433,.111,3,logo.fg,r*s)
    }
  }
  function upstairs(x,width){
   entry(x,width-.441,Math.min(H-.319,3.09),width,true)
  }
  // Two reference-based shopfronts. Keep the middle 1.42 m
  // open and fit the mouldings around the surveyed portal, in its local frame.
  function shopSpecial(x,A,head,top,pastry,number){
   const floor=b.room.y-b.base,write=kit.write,stamp=write.badge,T=k.T
   const iron=0x202124,brass=0xbf965c,cream=0xf6e6c8,stone=0xd6c5ab
   const age=k.rng(17991)
   const W=A*2+.176,h=top-head,f=head+h*.5
   B(x,f,.146,W,h,.261,pastry?stone:iron)
   B(x,top,.17,W+.074,.081,.343,pastry?0xcbba9e:0x373a3a)
   B(x,head,.156,W,.079,.302,iron)
   B(x,floor+2.253,.154,1.561,.114,.087,iron)
   for(let s of [-1,1]){
    B(x+s*(A+.03),head*.5,.115,.195,head,.232,iron)
    B(x+s*.76,floor+1.1,.141,.079,2.2,.08,iron)
    P(x+s*.76,floor+1.13,.184,.017,2.06,pastry?brass:0x939089)
    P(x+s*.76,floor+.121,.185,.073,.201,pastry?brass:0x828281)
   }
   if(pastry){
    const stonework=(m,w)=>{
     let hi=head-.014
     // Inset the mortar bed inside the stone returns. At oblique angles the
     // sides otherwise share a plane and sparkle along the window jamb.
     B(m,(hi+floor)*.5,.154,w-.018,hi-floor,.13,0x796c61)
     for(let i=0;i<8;i++){
      const h=(hi-floor)/8
      B(m,floor+(i+.5)*h,.237,w,h-.014,.153,[0xd6c5ab,0xcdbba1,0xd5c2a7,0xe1cfb5][Math.floor(age()*4)])
     }
     B(m,floor+.173,.24,w+.021,.357,.178,iron)
     B(m,floor+.364,.265,w+.028,.034,.172,brass)
    }
    stonework(x-A+.101,.469)
    for(let s of [-1,1]){
     let m=x+1.02*s
     stonework(m,.442)
     // Spherical milk glass carried by two short bronze arms.
     B(m,floor+1.988,.334,.133,.233,.044,iron)
     B(m,floor+1.986,.427,.037,.058,.211,iron)
     k.rod(m,floor+1.984,.52,m,floor+2.062,.52,.069,brass,12)
     k.sphere(m,floor+2.186,.52,.164,.164,.164,0xffefd1)
     B(m,floor+.963,.319,.109,.22,.026,brass)
     P(m,floor+.963,.335,.083,.166,iron)
     P(m,floor+.987,.34,.059,.031,cream)
    }
    // True oval cut-out with a bronze inner liner and a proud stone casing.
    const L=x+1.254,R=x+A+.127,M=(L+R)*.5,Y=floor+1.935
    const base=floor+.105,hi=head-.009
    const shape=new T.Shape()
    shape.moveTo(L,base);shape.lineTo(R,base);shape.lineTo(R,hi);shape.lineTo(L,hi);shape.closePath()
    const hole=new T.Path()
    hole.absellipse(M,Y,.672,.944,0,Math.PI*2,true)
    shape.holes.push(hole)
    k.add(new T.ExtrudeGeometry(shape,{depth:.188,bevelEnabled:false,curveSegments:24}),stone,new T.Matrix4().makeTranslation(0,0,.122))
    for(let [a,b0,r,z,t] of [[.701,.982,.954,.317,iron],[.793,1.097,.878,.323,0xc4b095],[.752,1.05,.944,.328,cream],[.807,1.112,.975,.33,0xa58d72]]){
     k.add(new T.RingGeometry(r,1,56),t,new T.Matrix4().makeScale(a,b0,1).setPosition(M,Y,z))
    }
    for(let i=0;i<8;i++){
     let y=floor+(i+1)*(hi-floor)/8,v=(y-Y)/1.107
     let w=(R-L)*.5-.793*Math.sqrt(Math.max(0,1-v*v))
     for(let s of [-1,1])P(M+s*((R-L)*.5-.5*w),y,.315,w,.012,0x9e8c75)
    }
    B(M,floor+.17,.257,R-L,.354,.153,iron)
    // Flat projecting tailored canopy and sewn valance.
    for(let s of [-1,1])k.rod(x+s*(A-.261),head+.22,.274,x+s*(A-.261),head-.164,1.16,.014,iron)
    B(x,head-.082,.703,W,.068,1.083,iron,0,.131)
    B(x,head-.289,1.231,W,.304,.038,0x1c1c20)
    B(x,head-.426,1.248,W,.022,.022,0x3a3839)
    stamp(28,x,head-.285,1.259,1.66,.334,4)
    stamp(25,x,f+.108,.291,.397,.397)
    for(let s of [-1,1])P(x+s*(A+.289)*.5,f+.108,.285,A-.309,.013,0x9f8a71)
    write(''+number,x,floor+2.467,.123,.545,.19,1,cream)
    stamp(21,x-1.428,floor+1.407,.141,.272,.358)
    stamp(12,x-1.47,floor+1.042,.141,.326,.349)
    // Three cast planters. Broad leaves and individual flower heads stand
    // away from the mottled planter surface, even viewed down the sidewalk.
    let pitch=(A-1.591)/3
    for(let i=0;i<3;i++){
     const m=x-1.251-(i+.5)*pitch,w=pitch-.033
     B(m,floor+.249,.333,w-.037,.463,.339,0x79736c)
     B(m,floor+.474,.332,w,.068,.37,0x9a9286)
     B(m,floor+.511,.332,w-.044,.033,.308,0x39342c)
     stamp(18,m,floor+.171,.508,w-.066,.137,3,0,0x847975)
     stamp(26,m,floor+.574,.399,w,.174,2,0,0xaca68d)
     for(let j=0;j<38;j++){
      const X=m+(age()-.5)*w,Z=.335+(age()-.5)*.266
      const h=.113+age()*.208
      P(X,floor+.487+h*.5,Z,.049,h,[0x4c5f33,0x687b3f,0x859550,0x3e5432][j%4],age()*2-1,age()-.5,age()-.5)
      if(j%2)P(X,floor+.485+h,Z+.044,.061,.051,[0xc59cce,0xeadab5,0xe09a35][j%3],age()-.5,age()-.5,age()*2)
     }
    }
   }else{
    const y=head+h*.614,red=0xc93125,white=0xe3e0d8,green=0x116638
    // Raised silver and scarlet lettering, green lower lightboxes.
    B(x,y,.263,W-.031,h*.759,.126,0x242728)
    for(let [s,m,w,t] of [['ROMANO',x-W*.193,W*.525,0xf9f8e8],['PIZZA',x+W*.277,W*.344,0xff4436]]){
     write(s,m+.034,y-.046,.332,w,h*.966,0,0x080b0b)
     write(s,m+.012,y-.024,.338,w,h*.966,0,t===0xff4436?0x9b211e:0x938c83)
     write(s,m,y,.351,w,h*.966,0,t)
    }
    let captions=['RESTAURANT',number+'  THIRD AVE','SERVING NY SINCE 1979']
    for(let i=0;i<3;i++){
     const m=x+(i-1)*W/3,v=head+h*.106
     B(m,v,.3,W/3-.045,.176,.082,green)
     write(captions[i],m,v,.353,W/3-.122,.146,0,0xfffbee)
    }
    // Above pedestrian clearance and outside the centre of the opening.
    let a=x-A+.14,z=.775,v=head-.202
    B(a,v+.24,.5,.06,.053,.84,iron)
    B(a,v+.166,z,.039,.147,.046,iron)
    for(let s of [-1,1])stamp(24,a+s*.045,v,z,.714,.554,1,s*Math.PI*.5)
    let X=x-1.197
    stamp(23,X,floor+1.685,.083,.264,.331)
    stamp(21,X,floor+1.367,.085,.209,.266)
    stamp(3,X-.556,floor+1.49,.085,.539,.677)
    stamp(22,x+.934,floor+1.294,.082,.183,.182)
    for(let s of [-1,1]){
     const w=A-.789,m=x+s*(.789+w*.5)
     B(m,floor+.183,.14,w-.054,.215,.028,0x81807c)
     stamp(18,m,floor+.101,.161,w-.117,.069,3,0,0x9e928a)
     stamp(36,m,floor+.708,.118,w-.148,.186,4)
     for(let j of [-1,1])P(m,floor+.708+.04*j,.122,w-.15,.023,j<0?red:white)
     // Restrained steel rail and tricolour tubs close to the end jambs.
     const p=x+s*(A-.492)
     for(let a of [-1,1])k.rod(p+a*.315,floor+.01,.299,p+a*.315,floor+.829,.299,.025,red)
     k.rod(p-.343,floor+.837,.299,p+.343,floor+.837,.299,.026,red)
     for(let i=0;i<3;i++){
      const bottom=floor+.018+i*.142
      k.rod(p,bottom,.441,p,bottom+.142,.441,.15+i*.026,[red,white,green][i],14)
     }
     k.rod(p,floor+.434,.441,p,floor+.953,.441,.042,0x5b4431)
     k.sphere(p,floor+.931,.441,.217,.457,.188,0x40542a)
     for(let j=0;j<120;j++){
      let r=age()-.5,angle=age()*6.28,d=Math.sqrt(.25-r*r)*.423
      P(p+d*Math.sin(angle),floor+.943+r*.91,.441+.79*d*Math.cos(angle),.068,.1,[0x3c5227,0x687939,0x495c35][j%3],angle,age()-.5,age()-.5)
     }
    }
    for(let i=0;i<5;i++)B(x+(i-2)*1.407,top-.04,.446,.17,.061,.336,iron,0,.143)
   }
  }
  // A surveyed, centered, single-tenant room already occupies the
  // ground floor. The extra residential door would shift its real bay.
  const room=b.room
  const whole=room&&room.n===1&&room.slot===0&&room.id===b.id&&Math.abs(room.offset)<.005&&Math.abs(room.w+.36-w)<.01
  function shop(x,bw,j,boutique,tenant,H,lift,slot){
   const casing=(Math.imul(seed+427,2654435761)^Math.imul(Math.round(x*23+b.ry*105),2246822519))>>>0
   const mark=!tenant&&kit.write&&bw>1.413?shopLetters(b,j,casing,boutique,slot):null
   const sign=signs[j],logo=tenant?identity(tenant):mark,color=logo?.bg??parseInt(sign[3],16)
   const display=tenant?({2:18,3:16,5:17,11:19,20:19,31:19})[j]??sign[2]:sign[2]
   const frame=modern?alloy:pick([trim,color,trim,black]),height=Math.min(H*.188,boutique?.68:.78)
   const top=H-.154,head=top-height,clear=bw-.36
   const d=Math.min(clear*.52,boutique?1.76:1.09),sill=modern?.18:boutique?.394:.502
   const band=hill?.bay(x,bw)
   const central=clear>4.38&&((boutique?rand()<.72:rand()<.32)||band&&band.high-band.low>.49)
   let side=central?0:rand()<.5?-1:1
   if(!central&&band&&Math.abs(band.right-band.left)>.25)side=band.right>band.left?-1:1
   const entry=x+side*(clear-d)*.5
   const awning=rand()<(tenant&&j===43?.07:boutique?.18:tenant?.64:.47)&&head>2.43+(band?Math.max(0,band.high-lift):0)
   const fascia=Math.min(clear-.11,height*(boutique?5.3:6.35))
   const walkIn=b.room&&Math.abs(b.room.offset-x)<.025
   if(k.night){
    const count=Math.max(1,Math.min(5,Math.round(clear/5.6)))
    const bulb=j===4||j===10||j===20?0xe4efed:j===3||j===8?0xffb679:
      j===31||boutique?0xffd799:0xffdaa9
    const strength=Math.max(.486,Math.min(1.28,clear/(count*5.3)))
    for(let i=0;i<count;i++){
     const at=x+((i+.5)/count-.5)*clear
     k.night.light(at,Math.min(head-.166,2.28),.536,bulb,strength,'store')
    }
   }
   if(walkIn&&tenant&&clear>6.72){
    const pastry=+b.id===1029658&&tenant.name==='CROISSANT ET CAFE'
    const pizza=+b.id===1020103&&tenant.name==='ROMANO PIZZA'
    if(pastry||pizza){
     shopSpecial(x,clear*.5,head,top,pastry,tenant.num)
     return
    }
   }
   const salon=j===12?19:j===8?(/BARBER|HAIR|\bCUTS?\b|COIFFURE|PELUQUERIA/.test(tenant?.name||'')?19:20):0
   // Keep hardware neutral and placement stable across reloads and mesh tiers.
   // Routes, door clearance and the neighbouring businesses' RNG are invariant.
   const detail=k.rng(Math.imul(seed,28843)^Math.round(x*103)^Math.round(b.ry*4096))
   const style=Math.floor(detail()*6),metal=modern?0x939b97:style===3?0x97744b:0x746f65
   const stamp=(tenant||mark)&&kit.write.badge
   const card=({0:0,2:1,3:2,4:10,5:3,8:7,9:4,10:5,11:14,12:8,15:15,17:13,18:9,20:14,31:5,42:6,45:11})[j]
   const word=({0:62,2:56,3:48,5:50,8:60,9:52,12:54,42:58})[j]
   const grille=!boutique&&!modern&&style%3!==1
   const chips=style!==2&&!modern&&!boutique
   const border=style<=1||j===5
   // A building can have a run of very different tenants. Hold the cast
   // work to the building and vary the tenant's trim, transom and canopy
   // independently. None of these choices advance the layout RNG.
   const dressable=!k.eco&&clear>2.13&&head>2.155
   const order=(Math.imul(seed,1597334677)^Math.round(b.ry*127))>>>0
   const trimKind=modern?(order%3===0?3:4):year&&year<1916||carved?
     [0,0,1,2,0,1,3][order%7]:[0,2,3,4,3,2,0,4][order%8]
   const jacket=[0x313939,0xc6b89f,0x564330,0xad9f86,frame][trimKind]
   const bead=[0x696d63,0xe5daba,0xc6a37a,0xc8bba9,metal][trimKind]
   const shadow=ageing(jacket),standing=walkIn?b.room.y-b.base:0
   const relief=kit.market
   // Projecting cornice with an open lower return. Keep every profile
   // within its bay. Blade signs and adjoining relief meet at the post.
   function millwork(){
     const old=trimKind<2,brass=trimKind===2,rust=trimKind===3
     const foot=Math.max(-.045,standing),upper=head-(old?.292:brass?.178:.126)
     const footH=foot+(old?.408:rust?.314:.267)
     if(upper-footH<.92)return
     const stem=old?.178:rust?.219:brass?.164:.122
     const y=(upper+footH)*.5,offset=rust?.055:.06
     const reach=rust?.323:old?.304:brass?.291:.276
     const topCourse=top-.034
     for(const side of [-1,1]){
       const a=x+side*(clear*.5+offset)
       // Open on the wall side. The shaft goes to the projecting cap
       // with a shaded base shoe and one small metal highlight.
       const outer=a+side*stem*.5,inner=a-side*stem*.5,len=upper-footH
       P(outer,y,(reach+.023)*.5,reach-.023,len,shadow,side*Math.PI*.5)
       P(inner,y,(reach+.054)*.5,reach-.054,len,jacket,-side*Math.PI*.5)
       if(relief&&trimKind<4)relief(32+trimKind,a,y,reach,stem,len)
       else P(a,y,reach,stem,len,jacket)
       if(brass||trimKind===4)P(inner+side*.022,y,reach+.006,.009,len,bead)
       const breadth=Math.min(stem+.057,.353-offset*2)
       section(a,(footH+foot)*.5-.033,.176,breadth,footH-foot+.066,.303,shadow,19)
       section(a,footH-.021,.227,breadth+.008,.054,.247,jacket,31)
       P(a,footH-.013,.354,breadth-.023,.013,bead)
       const crest=(upper+head)*.5
       section(a,crest,.176,breadth,head-upper,.307,jacket,27)
       P(a,upper+.017,.334,breadth,.018,bead)
       if(old){
         B(a,upper+.029,.27,breadth,.044,.164,shadow)
         if(relief)relief(40+trimKind,a,upper+.153,.337,.199,.198)
         B(a,head-.025,.263,breadth+.006,.052,.214,shadow)
       }else if(brass){
         P(a,crest,.334,breadth-.016,.082,shadow)
         for(const d of [-1,0,1])P(a+d*.042,crest,.339,.024,d?.091:.138,bead)
       }
     }
     const lip=old?.482:brass?.437:.374,span=clear+.277
     const h=old?.107:brass?.084:.056
     // Dark reveal between the lettered plate and the sill above. Avoid
     // covering the emblems on signbands with a tight cap.
     section(x,topCourse+h*.5,.119+lip*.5,span,h,lip-.238,shadow,31)
     P(x,topCourse+h-.012,lip+.005,span-.007,.017,bead)
     if(relief&&trimKind<4){
       const count=Math.max(1,Math.min(7,Math.round(span/(old?1.52:2.01))))
       for(let i=0;i<count;i++)relief(36+trimKind,x+((i+.5)/count-.5)*span,topCourse+h*.463,lip+.011,span/count,h*.782)
     }
     const step=old?.093:brass?.067:.046
     section(x,head+.023,.28,span,.059,.196+step,jacket,31)
     P(x,head+.027,.382+step*.5,span-.053,.009,bead)
     P(x,head-.021,.313,clear-.04,.021,shadow)
     return true
   }
   // Transom trim is in front of one continuous room. The projected
   // floor, ceiling and displays now meet through every clear pane.
   function fanlight(center,width,h,n){
     const high=head-h-.102
     if(high<.279||width<.91)return
     const W=width-.138,Y=h+.042+high*.5
     const thin=trimKind===4||trimKind===3
     const heritage=trimKind<2
     P(center,h+.068,.178,W,.027,shadow)
     P(center,h+.072,.183,W-.012,.009,bead)
     if(heritage&&high>.519){
       const cap=head-Math.min(.255,high*.33)
       const N=Math.max(2,Math.min(18,Math.round(W/.405)))
       P(center,cap,.128,W,.034,jacket)
       P(center,cap-.017,.135,W,.009,bead)
       for(let i=1;i<N;i++){
         const u=center+(i/N-.5)*W
         P(u,(head+cap-.069)*.5,.119,.017,head-cap-.069,jacket)
       }
     }
     if(!thin&&high>.48)for(let i=0;i<n;i++){
       const u=center+((i+.5)/n-.5)*width
       P(u,Y,.104,.024,high-.031,shadow)
       P(u-.008,Y,.112,.006,high-.044,bead)
     }
     if(high>1.345){
       const q=h+Math.min(.842,high*.555)
       P(center,q,.16,W,.053,jacket)
       P(center,q-.029,.108,W,.097,shadow,0,Math.PI*.5)
     }
   }
   // A shallow metal marquee visible from the sidewalk. Tie rods go
   // to anchor straps below the sign so neither plates nor business names
   // are obscured. All lower faces stay above a measured walking clearance.
   function marquee(){
     if(clear<2.72||awning||((casing>>>8)%7>3&&!boutique))return
     // Leave room for a neighbor's cloth awning to turn an inside
     // corner. On long fronts, consecutive shops can retain wider roofs.
     const l=Math.max(x-clear*.5+.293,1.449-w*.5)
     const r=Math.min(x+clear*.5-.293,w*.5-1.449)
     if(r-l<1.92)return
     const local=walkIn?x:entry,cutback=Math.abs(local-x)
     const wide=!(cutback<.11&&clear>4.63&&(casing&4))
     const span=wide?r-l:Math.min(r-l,Math.max(walkIn?2.77:2.28,d+1.247))
     const center=Math.min(r-span*.5,Math.max(x,l+span*.5))
     const front=wide?1.127+(casing&1)*.158:1.324
     let rising=Math.max(0,standing,(band?.high||0)-lift)
     for(let i=0,N=Math.max(2,Math.ceil(span/1.72));i<=N;i++){
       const u=center+(i/N-.5)*span
       rising=Math.max(rising,grade(u,front)-lift,grade(u,.151)-lift)
     }
     const clearance=head-rising
     if(clearance<2.955)return
     const rise=Math.min(.583,clearance-2.538)
     const y=head-rise
     const shell=trimKind===1?0x423b32:trimKind===3?0x373838:trimKind===2?0x43352a:0x1d2327
     const plane=0x2d312f
     const bracket=Math.min(5,Math.max(2,Math.ceil(span/2.11)))
     // End plates, standing seam and leading rail. Make the underside
     // its own material shade to keep the armatures visible in full sun.
     B(center,y,front-.037,span,.165,.094,shell)
     P(center,y+.052,front+.014,span-.004,.012,bead)
     P(center,y-.078,front+.017,span,.016,shell)
     P(center,y-.013,front+.017,span-.069,.092,0x28292a)
     const depth=front-.283
     section(center,y+.015,.191+depth*.5,span-.072,.083,depth,shell,7)
     P(center,y-.031,.191+depth*.5,span-.079,depth,plane,0,Math.PI*.5)
     for(let i=0;i<bracket;i++){
       const dx=(i/(bracket-1)-.5)*(span-.102)
       const u=center+dx
       section(u,y,front*.5+.068,.064,.138,front-.12,shell,15)
       section(u,head-.104,.224,.097,.144,.193,metal,27)
       const arm=front-.464,high=rise-.121
       B(u,y+.048+high*.5,.253+arm*.5,.024,.03,Math.hypot(arm,high),metal,0,Math.atan2(high,arm))
       B(u,y+.106,front-.218,.051,.105,.069,shell)
     }
     const spots=Math.min(9,Math.max(2,Math.round(span/.95)))
     for(let i=0;i<spots;i++){
       const u=center+((i+.5)/spots-.5)*(span-.09)
       if(Math.abs((u-center)/(span-.102)*(bracket-1)-Math.round((u-center)/(span-.102)*(bracket-1)))<.06&&bracket%2)continue
       if(relief)relief(42,u,y-.039,front-.26,.147,.147,0,Math.PI*.5)
       else P(u,y-.042,front-.26,.077,.077,0xfff1d4,0,Math.PI*.5)
     }
     const line=tenant?.num||num
     if(kit.write){
       if(line)kit.write(String(line),center,y,front+.024,.89,.14,3,0xe5cd9b)
       else if(mark&&span>2.43)kit.write(mark.name,center,y,front+.024,span-.297,.135,mark.font,0xe7d6b7)
       for(const q of [-1,1])P(center+q*(span/2-.053),y-.013,front+.024,.024,.024,bead)
     }
   }
   // The display rack goes in the inner light. A shallow fixed box can
   // occupy the outer one, still behind the .319 m pavement fixture line.
   // Brackets go back over the sill so plants don't float above the trim.
   function herbs(s,m,a,n,lo){
     const planting=(casing>>>13)%7
     if(!dressable||!relief||planting===2||planting===4||a<1.38)return
     const dining=j===10||j===15||j===17||j===20||j===21||j===31||j===42
     const cafe=j===9||j===34||j===37||j===41
     if(!dining&&!cafe)return
     if(walkIn||central){
       const hardware=s===(casing&1?1:-1)
       if(hardware&&(!walkIn&&n===1||planting!==5))return
     }else if(n===1)return
     const W=Math.min(2.17,(n===1?a:Math.min(a-.101,a/n+.52))-.324)
     const u=m+s*((a-W)*.5-.163)
     const sillY=lo+(walkIn?(style===5?.64:.339):sill)
     const floor=sillY+.057
     if(W<1.046||head-floor<1.32)return
     if(Math.max(grade(u-W*.5,.25),grade(u+W*.5,.25))-lift>floor-.155)return
     const hand=k.rng(casing^0x72431f^s)
     const kind=(casing>>>17)%4
     const wood=[0x333935,0xd7ccba,0x644129,0x242527][kind]
     const trim=[0x485047,0xe9e4dc,0xa37750,0x3d3d3f][kind]
     const edge=ageing(wood),H=kind===1?.218:.181,y=floor+H
     // Folded front and returns, inset wood panel and three-sided rail.
     section(u,floor+H*.5,.212,W,H,.15,wood,27)
     P(u,y-.012,.21,W-.014,.144,0x241e18,0,-Math.PI*.5)
     section(u,y,.294,W+.025,.027,.025,trim,31)
     for(let q of [-1,1])P(u+q*(W*.5-.008),y+.005,.211,.021,.145,trim,0,-Math.PI*.5)
     P(u,floor+.013,.291,W-.014,.014,edge)
     P(u,y-.023,.29,W,.019,edge)
     if(kind===1||kind===2){
       P(u,floor+H*.51,.292,W-.086,H-.059,edge)
       P(u,floor+H*.51,.296,W-.099,H-.066,wood)
       const cuts=Math.min(7,Math.ceil(W/.197))
       for(let i=1;i<cuts;i++)P(u+(i/cuts-.5)*(W-.102),floor+H*.51,.299,.006,H-.066,edge)
     }
     for(let q of [-1,1]){
       const x=u+q*(W*.5-.149)
       section(x,floor-.018,.227,.032,.042,.164,0x282929,27)
       P(x,floor+H*.45,.303,.026,H+.018,kind===1?trim:0x353333)
       P(x,y-.048,.307,.014,.014,metal)
     }
     const count=Math.min(11,Math.round(W/.19))
     for(let i=0;i<count;i++){
       const x=u+((i+.5)/count-.5)*(W-.043)
       const herb=planting===3||planting!==5&&hand()<.36
       const h=(herb?.368:.302)+hand()*.081
       relief(herb?45:46,x,y+h*.427,.197+.018*hand(),.223+hand()*.046,h,(i&1?-.43:.43),.025,hand()*.194-.097)
       if(i%2===1)relief(46,x-.07,y+.103,.236,.242,.265,hand()*.28-.14,-.121,.148)
     }
     if(planting!==5)for(let q of [-1,1])
       relief(44,u+q*(W*.5-.222),y-.073,.312,.362,.224+hand()*.051)
   }
   // Leave the entrance light and shelves alone. In a window with
   // multiple lights, signpaint can take the one furthest from the door.
   function windowSeal(s,m,a,n){
     if(!dressable||n<2||!stamp||central&&s>0)return false
     const eat=[3,5,9,10,15,17,20,21,31,34,37,41,42].includes(j)
     if(!eat&&![1,8,13,16,18,22,23,24,25,33,35,39,40].includes(j))return false
     const facet=(casing>>>6)%8
     if(facet>(eat?4:2))return false
     const text=tenant?.name||mark?.name,p=a/n
     if(!text||text.length>25||p<1.15)return false
     const width=Math.min(p-.246,1.34),u=m+s*(a-p)*.5
     const y=Math.min(1.647,head-.544)
     if(y<1.28)return false
     const face=facet===2?2:facet===1?3:1
     const line=Math.min(.217,width*1.84/(text.length+1))
     const arch=(facet===1||facet===4?0:width*.071)
     const leaf=[0xf3dea8,0xe7ded0,0xf9efdc,0xe1c081,0xc7ae83][facet]
     const h=y-arch*.48
     kit.write(text,u+.005,h-.008,.063,width,line,face,0x292320,0,arch)
     kit.write(text,u,h,.069,width,line,face,leaf,0,arch)
     const sub=facet===1||facet===2?'NEW YORK':facet===4?'N Y C':'MANHATTAN'
     kit.write(sub,u,y-.134,.072,width*.519,.078,3,leaf)
     for(const q of [-1,1]){
       const X=u+width*.344*q
       P(X,y-.135,.068,width*.127,.006,leaf)
       if(facet===0||facet===3)P(X+q*width*.084,y-.135,.069,.014,.014,leaf)
     }
     return true
   }
   function dress(s,m,a,lo,tall,open,posted=false){
    if(!stamp||k.eco||a<.65)return
    const bottom=lo+(walkIn?.332:sill)
    const z=walkIn?.146:.176
    // Worn stainless lower sheet, paired reveals, ventilation or a fluted
    // kick panel. Keep the shopfront glass mostly clear even at eye level.
    if(walkIn||sill>.27){
     const high=bottom-lo-.124,w=a-.107
     const mid=lo+.048+high*.5
     const chromed=style===1||style===4
     P(m,mid,z,w,high,chromed?0x938f89:0x17191a)
     P(m,mid-.007,z+.004,w-.055,high-.043,chromed?metal:frame)
     if(chips)stamp(18,m,mid-high*.19,z+.009,w,high*.58,3,0,0x9d9486)
     if(grille||style===2){
      stamp(16,m+s*Math.max(0,w*.5-.413),mid,z+.013,Math.min(w-.073,.577),high-.024,2,0,0x9e988e)
     }
     if(boutique&&style%2===0)stamp(44,m,mid,z+.014,w-.083,high-.031,4,0,0x998870)
    }
    if(a<=1.07||tall-bottom<.99)return
    const low=lo+[1.578,1.367,1.521,1.422,1.641,1.46][style],clearH=tall-lo
    const transom=walkIn?lo+Math.min(clearH-.063,2.229):Math.min(2.41,tall-.32)
    let n=Math.max(1,Math.round(a/(walkIn?1.67:boutique?2.48:1.68)))
    let pane=a/n,post=m-s*(a*.5-pane*.5)
    if(walkIn&&tall-transom>.365){
     if(grille){
      const drop=Math.min(tall-transom-.034,style===2?.314:.202)
      stamp(44,m,tall-drop*.5,.094,a-.136,drop,4,0,0x938f87)
      P(m,tall-drop,.098,a-.136,.012,metal)
     }
     if(style===1||style===3){
      for(let i=1;i<2*n;i++)P(m+(i/(2*n)-.5)*a,(tall+transom)*.5,.067,.028,tall-transom,frame)
      P(m,tall-.123,.068,a-.082,.014,metal)
     }
     if(word&&!open&&style>2&&style!==5&&tall-transom>.61)stamp(word,post,transom+.228,.085,Math.min(pane-.18,.883),.344,2)
     if(style===5&&a>1.42){
      P(m,transom+.039,.119,a-.085,.028,metal)
      for(let i=0;i<n;i++){
       let u=m+((i+.5)/n-.5)*a
       P(u,transom+.158,.116,pane-.124,.204,frame)
       P(u,transom+.158,.119,pane-.183,.166,0x1f2524)
       P(u,transom+.158,.123,pane-.196,.151,ageing(frame))
      }
     }
    }
    if(border&&a>1.39){
     stamp(j===5?36:32,m,bottom+(style===1?.43:.264),.116,a-.109,.146,4,0,0xddd2b9)
    }
    if(walkIn&&a>1.42&&(style===1||style===4||style===5)){
     // Painted returns and a projecting sill. Split panes still line up
     // with the room's central posts and reflected passers-by.
     let d=style===1?.123:style===4?.081:.179
     let y=bottom+(style===5?.19:.027)
     for(let q of [-1,1])section(m+q*(a-d)*.5,(tall+lo)*.5,.128,d,tall-lo,.123,frame,19)
     section(m,y,.142,a,style===5?.247:.081,.173,frame,28)
     P(m,y+(style===5?.117:.03),.233,a-.063,.022,metal)
     if(style===5)P(m,y,.233,a-.148,.117,ageing(frame))
    }
    if(!open&&!posted&&card!==undefined&&clearH>2.01){
     let sx=walkIn?post+s*Math.max(0,pane*.5-.543)*([1,2,3].includes(style)?-1:1):m+s*(a*.5-.39)
     const h=.429+detail()*.184,w=h*.75
     // Service equipment and pole signs already occupy the far end panes.
     if(!walkIn&&[4,12,43].includes(j))return
     P(sx,low,.076,w+.026,h+.028,style===2?gilt:0x2d2723)
     stamp(card,sx,low,.081,w,h)
     if(walkIn&&pane>1.18&&style!==1){
      if(style===2||style===3)stamp(21,sx,low-.149-h*.5,.079,.18,.236)
      else stamp(21,sx-s*(.131+w*.5),low-.016,.079,.18,.236)
     }
    }
    if(walkIn&&open)stamp(22,m-s*(a*.5-.287),lo+1.246,.082,.172,.172)
   }
   const profile=salon||(j===16&&tenant&&!/PHOT|FILM|CAMERA/.test(tenant.name)?32:specialty[j])||0
   const stockClass=/\bNEWS(?:STAND)?\b/.test(tenant?.name||'')?13:
     profile===19?12:j===16&&profile===32?32:j
   displayRoom={x,w:clear,h:head,j,display,salon:profile,entrySide:side<0?1:side>0?2:0,seed:seed+Math.round(x*43)}
   section(x,head+.5*height,.129,clear+.095,height,.205,color,19)
   if(tenant){
    const raised=style===0||style===3||style===5
    const framed=walkIn&&(style===1||style===4)&&!k.eco
    const addressLine=walkIn&&(style===3||style===2)&&!!tenant.num&&!!b.street&&height>.591
    const line=Math.min(9.4,clear-(framed?.72:.29)),size=height*(addressLine?.664:raised?.931:.846)
    const textY=head+(addressLine?.582:.49)*height
    if(raised&&!k.eco)kit.write(tenant.name,x+.022,textY-.033,.241,line,size,logo.font,0x150f0c)
    kit.write(tenant.name,x,textY,.252,line,size,logo.font,logo.fg)
    if(addressLine){
      const address=tenant.num+' '+b.street.toUpperCase()
      kit.write(address,x,head+.224*height,.257,Math.min(clear-.451,3.78),height*.197,3,logo.fg)
    }
    for(let q of [-1,1]){
     if(framed){
      const cx=x+q*(clear*.5-.228)
      B(cx,head+.491*height,.238,.039,height*.694,.054,metal)
      P(cx+q*.04,head+.49*height,.266,.012,height*.602,logo.fg)
      for(let s of [-1,1])B(cx,head+(.49+s*.302)*height,.26,.093,.051,.043,metal)
     }
     if(!raised)P(x,head+height*(q<0?.087:.904),.239,clear-.154,.011,logo.fg)
     if(style===2||style===4)P(x,head+height*(q<0?.119:.871),.24,clear-.194,.006,logo.fg)
     B(x+q*(clear*.5-.069),head+.5*height,.241,.036,.036,.028,0x9e9385)
    }
    if(style===0&&!k.eco&&clear>4){
     const parts=clear<7?2:3
     for(let q=0;q<parts;q++){
      const a=x+((q+.5)/parts-.5)*clear
      B(a,top+.017,.365,.039,.033,.341,frame)
      B(a,top-.019,.511,.177,.083,.148,frame,0,.27)
      P(a,top-.063,.495,.137,.103,0xffedb5,0,1.96)
     }
    }
   }else if(mark){
    // The signband stays in its original envelope. Large streetside names
    // alternate between individual raised letters and inset painted boards.
    const accented=!k.eco&&clear>2.857&&style<4
    const caption=accented&&clear>3.989&&height>.584&&!boutique&&(style===0||style===3)
    const h=height*(caption?.607:boutique?.778:.865)
    const y=head+height*(caption?.614:.501),length=Math.min(clear-.261,boutique?5.71:7.315)
    if(accented&&style===1)
      kit.write(mark.name,x+.012,y-.023,.238,length,h,mark.font,0x1b1513)
    kit.write(mark.name,x,y,.249,length,h,mark.font,mark.fg)
    if(caption){
      kit.write(mark.sub,x,head+.218*height,.249,Math.min(clear-.56,4.673),height*.191,3,mark.fg)
    }
    if(accented){
      const plain=style===2
      for(const s of [-1,1]){
        const u=x+s*(clear*.5-.091)
        P(x,head+height*(s<0?.076:.912),.236,clear-.118,plain?.023:.009,mark.fg)
        if(plain)P(u,head+.493*height,.239,.02,height*.81,mark.fg)
        else P(u,head+.517*height,.238,.041,.041,metal)
      }
    }
   }else sheet(x,head+.5*height,.236,fascia,height-.056,j)
   section(x,head,.159,clear+.137,.075,.292,frame,27)
   if(!modern)B(x,top,.165,clear+.22,.092,.301,frame)
   if(!walkIn)for(let s of [-1,1])if(!side||side!==s){
    const a=(clear-d)/(central?2:1),sx=x+s*(central?(clear+d)*.25:d*.5)
    glass(sx,sill,head,a,display)
    section(sx,sill*.5,.094,a,sill,.134,frame,19)
    section(sx,sill,.125,a,.062,.212,frame,28)
    if(!modern&&a>.56){
     P(sx,sill*.5,.165,a-.23,sill*.6,0x1f2222)
     P(sx,sill*.5,.168,a-.274,sill*.6-.046,frame)
    }
    const n=Math.max(1,Math.round(a/(boutique?2.48:1.68)))
    // End each glazing bar in front of the continuous display plane.
    // Coplanar edge samples otherwise flicker on grazing approaches.
    for(let m=1;m<n;m++)section(sx+(m/n-.5)*a,(sill+head)*.5,.103,.052,head-sill,.087,frame,19)
    if(head>2.58)section(sx,Math.min(2.41,head-.32),.105,a,.062,.091,frame,28)
    const posted=!boutique&&a>1.45&&(!central||s<0)&&rand()<.5
    const foil=windowSeal(s,sx,a,n)
    if(posted&&(!foil||a>3.66))sheet(sx-s*(a*.5-.39),1.72,.067,.51,.18,j===0&&!tenant?65:59)
    if(!k.eco&&a>1.05&&head-sill>1.56){
     // Recessed top light and inner jambs belong to the opening, never the
     // traversable door. Keep the rain drip inside the existing door swing.
     const old=!modern&&(style===3||style===5),light=modern||style===4
     const h=head>2.58?Math.min(2.41,head-.32):head-.01
     const face=old?0x927148:metal,reveal=old?.063:.026
     const half=a*.5-.049-reveal*.5
     for(let q of [-1,1]){
      const u=sx+q*half
      // Two exposed faces of the jamb. The other four would sit against
      // the wall or disappear under the existing transom and sill.
      P(u,(sill+h)*.5,.157,reveal,h-sill-.015,old?frame:face)
      P(u-q*reveal*.5,(sill+h)*.5,.108,.098,h-sill-.015,old?face:0x333732,-q*Math.PI*.5)
     }
     const span=a-.091,lip=light?.235:old?.281:.245
     P(sx,sill+.005,lip,span,.052,old?masonry:face)
     P(sx,sill+.031,(lip+.231)*.5,span,lip-.231,old?masonry:face,0,-Math.PI*.5)
     P(sx,sill+.021,lip+.004,span-.009,.009,light?0xd3d4d1:0xc1b394)
     if(old||light){
      const y=h-.064,m=span-.058
      P(sx,y,.15,m,.063,old?frame:0x393d3b)
      P(sx,y-.0315,.105,m,.09,0x393d3b,0,Math.PI*.5)
      P(sx,y-.013,.154,m-.071,.028,old?0xffd196:0xffefcf)
      if(old&&head-h>.432){
       for(let index=1;index<2*n;index+=2)
        P(sx+(index/(2*n)-.5)*a,(head+h)*.5,.082,.026,head-h-.05,frame)
       P(sx,h+.063,.088,m,.018,face)
      }
     }
     if(dressable)fanlight(sx,a,h,n)
    }
    if(stamp)dress(s,sx,a,0,head,central&&s<0,foil||posted&&a<1.419)
    herbs(s,sx,a,n,0)
    if(kit.market&&!k.eco&&a/n>1.017&&head-sill>1.468&&(!central||s===(casing&1?1:-1))){
      const pane=a/n,index=n<2?0:1+(casing>>>12)%Math.min(2,n-1)
      const center=sx+s*(a*.5-pane*(index+.5))
      displayWell(k,kit,casing,stockClass,center,sill,Math.min(pane-.153,1.185),head,n>1&&(!posted||index<n-1))
    }
   }
   if(!walkIn)door(entry,d,0,head,frame,false,d>1.4,sign[2],lift)
   displayRoom=null
   if(tenant){
    if(walkIn){
     const floor=b.room.y-b.base,tall=b.room.head,lintel=Math.min(tall-.063,2.229)
     const openSide=((b.room.seed*2654435761^b.room.sign)&1)?-1:1
     const half=clear*.5,span=half-.789
     for(let s of [-1,1]){
      dress(s,x+s*(half-span*.5),span,floor,head,s===openSide)
      herbs(s,x+s*(half-span*.5),span,1,floor)
      if(!k.eco){
       const sx=x+s*.753
       P(sx,floor+1.121,.141,.019,2.016,metal)
       P(sx,floor+.128,.145,.071,.181,metal)
       P(sx,floor+1.253,.145,.058,.132,0x141313)
       P(sx,floor+1.275,.15,.039,.031,0xb19968)
      }
     }
     // The full-width room carries its own numbered lintel over the door.
     if(tenant.num&&!(whole&&room.num===tenant.num)){
      // In low-headroom storefronts the numbers move to the outer jamb,
      // leaving a clear passage rather than dropping a plaque into the door.
      let roomy=tall-lintel>.226
      let cy=floor+(roomy?lintel+.128:1.886),cx=roomy?x:x-.998
      let w=roomy?.638:.34
      B(cx,cy,.109,w,.145,.038,style%2?frame:color)
      kit.write(String(tenant.num),cx,cy,.135,w-.029,.14,style===1?1:0,style%2?0xffedcb:logo.fg)
     }
    }else if(!k.eco&&d>.83&&head>2.14){
     const lo=Math.min((hill?doorGrade(entry,d)-lift:grade(entry,.25))+.018,head-1.87)
     if(style%3!==0)stamp(22,entry-d*.5+.187,lo+1.286,.105,.151,.162)
     if(style===2&&d>.94)stamp(21,entry-d*.5+.212,lo+1.533,.104,.164,.211)
     if(chips)stamp(18,entry,lo+.089,.181,d-.071,.102,3,0,0x998f82)
    }
   }
   if(!k.eco&&grille&&clear>2.24){
    // Lifted roll-down housing, exposed guides and inner weatherstripping.
    // Don't intrude beneath the transom on lower live rooms.
    const y=walkIn?b.room.y-b.base:0
    const len=head-y
    if(len>2.59){
     section(x,head-.096,.16,clear+.095,.121,.194,frame,27)
     P(x,head-.116,.263,clear-.066,.028,metal)
     if(stamp)stamp(44,x,head-.186,.147,clear-.108,.068,4,0,0x988979)
    }
    for(let s of [-1,1]){
     const a=x+s*(clear*.5+.019)
     P(a,y+len*.5,.246,.048,len-.29,metal)
     P(a,y+len*.5,.249,.022,len-.29,0x161717)
     if(stamp){
      P(a,y+.39,.28,.065,.104,metal)
      P(a,y+.398,.285,.019,.044,black)
     }
    }
   }
   if(!walkIn&&head>(d>1.4?2.72:2.51)){
    const y=2.315+(d>1.4?.29:0)
    // A street label on the transom follows this particular edge of the
    // building. It never inherits an address from a corner's other frontage.
    const street=tenant?.num&&b.street&&b.street.toUpperCase().replace(/\s+/g,' ')
     .replace(/\bSTREET\b/,'ST').replace(/\bAVENUE\b/,'AVE').replace(/\bBOULEVARD\b/,'BLVD')
     .replace(/\bPLACE\b/,'PL').replace(/\bSQUARE\b/,'SQ').replace(/\bAVE OF THE AMERICAS\b/,'6 AVE')
     .replace(/^(\d+) (ST|AVE)$/,(_,n,s)=>n+(n%100>10&&n%100<14?'TH':['TH','ST','ND','RD'][n%10]||'TH')+' '+s)
     .replace(/^FREDERICK DOUGLASS BLVD$/,'F DOUGLASS BLVD').replace(/^ADAM CLAYTON POWELL JR BLVD$/,'A C POWELL JR BLVD')
    if(street&&street.length<=21&&d>.96){
     B(entry,y,.106,d-.074,.154,.025,color)
     kit.write(tenant.num+' '+street,entry,y,.126,d-.148,.101,0,logo.fg)
    }else address(entry,y,.112,.13,tenant?.num?String(tenant.num):num)
   }
   if(!walkIn&&tenant&&clear>3.26&&!k.eco){
    const sx=x+(side<0?1:-1)*(clear*.5-.22)
    if(j===12){
     // Enameled pole, at a fixed height below the awning.
     B(sx,1.697,.19,.072,.432,.278,dark)
     for(let q=0;q<9;q++)B(sx,1.446+.059*q,.36,.123,.059,.114,[0xb92b27,0xefece5,0x174878,0xefece5][q%4],0,0,-.23)
     for(let v of [1.374,1.982])B(sx,v,.36,.157,.084,.136,0xbdb7a7)
    }else if(j===4){
     B(sx,1.774,.077,.282,.282,.026,0x1c6148)
     P(sx,1.774,.094,.195,.064,0xf6fff4)
     P(sx,1.774,.094,.064,.195,0xf6fff4)
    }else if(j===43){
     P(sx,1.378,.08,.348,.565,0xc3c5c0)
     P(sx,1.397,.085,.258,.289,0x1c2a38)
     P(sx,1.431,.091,.206,.109,0x507678)
     P(sx,1.211,.084,.171,.028,0x182326)
    }
   }
   const faced=dressable&&millwork()
   for(let s of [-1,1]){
    const a=x+s*(clear*.5+.066)
    if(faced){
     section(a,(head+top)*.5,.125,.13,top-head,.208,frame,19)
    }else{
     B(a,top*.5,.125,.13,top,.208,frame)
     if(!modern){
      B(a,.234,.143,.184,.47,.26,frame)
      B(a,head-.11,.154,.192,.197,.279,frame)
      P(a,head*.5,.232,.025,head-.75,0x111313)
     }
    }
   }
   if(dressable)marquee()
   const enamel=walkIn&&tenant&&!awning&&!k.eco&&clear>5.62&&(style===4||style===3||style===1)&&top-b.room.y+b.base>3.17
   // Mounted on the jamb with a clear canopy-free side. Consume the
   // standard blade RNG below even when this sign takes its place.
   if(enamel)shingle(x-clear*.5+.086,Math.min(top-.096,b.room.y-b.base+3.538),tenant,logo,metal)
   if(awning){
    const depth=.82+rand()*.43
    const drop=Math.max(.018,Math.min(tenant?[.32,.42,.32,.505,.29,.397][style]:.5,
      head-(walkIn?b.room.y-b.base+2.249:2.245+(band?Math.max(0,band.high-lift):0))))
    const awn=tenant?color:pick([color,color,trim,0xdbceb1])
    const pattern=mark?mark.row:districtRow(b)
    const curved=pattern===1||pattern===5||pattern===6
    const field=(casing>>>7)%10
    const form=!k.eco&&drop>.159&&clear>1.68?
        field<(curved?3:1)?2:field<(pattern===7?4:3)?3:field<7?1:0:0
    const shape=form?canopySection(k,kit,form):null
    const solid=awn===0xdbceb1
    const trimThread=solid?trim:logo?.fg??0xe4d8ba
    const extension=form&&pattern!==1&&head-drop-(walkIn?b.room.y-b.base:Math.max(0,(band?.high||0)-lift))>2.42?
        (pattern===7||pattern===2?.12:.062):0
    const edge=head-drop,hem=edge-.086-extension*.5
    if(shape)k.add(shape.cloth,awn,M.makeScale(clear,drop,depth).setPosition(x,head,.206))
    else B(x,head-drop*.5,.206+depth*.5,clear,.053,Math.hypot(depth,drop),awn,0,Math.atan2(drop,depth))
    B(x,hem,.206+depth,clear,.196+extension,.047,awn)
    section(x,edge-.159-extension,.234+depth,clear,.021,.016,trimThread,28)
    function tape(sx,w,paint){
      if(shape)k.add(shape.braid,paint,M.makeScale(w,drop,depth).setPosition(sx,head+.007,.21))
      else P(sx,head-drop*.5+.038,.213+depth*.5,w,Math.hypot(depth,drop),paint,0,Math.atan2(drop,depth)-Math.PI/2)
    }
    if(form&&clear>2.36&&drop>.265){
      const span=Math.max(2,Math.min(9,Math.ceil(clear/1.24)))
      if(!(walkIn&&tenant)){
        for(let n=1;n<span;n++)tape(x+(n/span-.5)*clear,.012,ageing(awn))
      }
      for(let s of [-1,1]){
        const sx=x+s*(clear*.5-.029)
        P(sx,hem,.235+depth,.019,.158+extension,trimThread)
        P(sx,edge-.091,.248,.04,.147,metal)
        // Keep the letters high above the walkway and inside the lower
        // forward end of the triangular fabric return.
        if(mark&&depth>.965&&drop>.302&&field!==0)
          kit.write(mark.shortFace,x+s*(clear*.5+.004),head-drop*.775,.206+depth*.359,.545,.114,mark.font,trimThread,s*Math.PI*.5)
      }
    }
    if(mark&&clear>1.42){
      const label=clear>3.38?mark.name:mark.shortFace
      kit.write(label,x,hem+.012,.245+depth,Math.min(clear-.296,5.7),.142+extension*.782,mark.font,trimThread)
      if(!k.eco&&clear>3.5&&[3,9,17,31,34,41,45].includes(j)&&style<=2){
        const n=Math.min(18,Math.floor(clear/.433))
        for(let q=0;q<n;q++)tape(x+((q+.5)/n-.5)*clear,clear/n*.324,trimThread)
      }
    }
    if(tenant){
     const y=hem+.013
     if(walkIn&&!k.eco){
       const seams=Math.ceil(clear/1.152)
       const c=ageing(awn)
       for(let j=1;j<seams;j++){
         const sx=x+(j/seams-.5)*clear
         tape(sx,.012,c)
       }
       // Reverse-folded return, small diagonal arms and end pins under
       // the canvas. Both sides stay outside the main walkable opening.
       for(let s of [-1,1]){
         const sx=x+s*(clear*.5-.091)
         B(sx,head-drop-.108,.19+depth,.077,.102,.112,metal)
         B(sx,head-drop-.192,.188+depth*.5,.039,.034,depth,frame,0,-.163)
         B(sx,head-drop-.236,.191,.072,.104,.074,metal)
       }
     }
     kit.write(tenant.name,x,y,.244+depth,Math.min(3.5,clear-.25),.147+.774*extension,logo.font,logo.fg)
     if(tenant.num&&clear>4.72&&style%2===0)for(let s of [-1,1])kit.write(String(tenant.num),x+s*(clear*.5-.272),y,.244+depth,.398,.138,0,logo.fg)
     if((style===2||style===5)&&!k.eco&&head-drop-(walkIn?b.room.y-b.base:0)>2.385){
      const n=Math.ceil(clear/1.82)
      for(let q=0;q<n;q++)stamp(40,x+((q+.5)/n-.5)*clear,edge-.207-extension,.238+depth,clear/n,.093,4,0,ageing(color))
     }
     if([3,5,17,31].includes(j)&&style!==0){
      const stripes=Math.min(20,Math.floor(clear/.365))
      for(let i=0;i<stripes;i++){
       const sx=x+((i+.5)/stripes-.5)*clear
       tape(sx,clear/stripes*.367,logo.fg)
      }
     }
    }
    for(let s of [-1,1])B(x+s*(clear*.5-.04),head-drop-.128,.185+depth*.5,.037,.041,depth,dark)
   }else if(head>2.72&&clear>3.7){
    // Always consume the original layout draw, including the enamel case.
    const classic=rand()<.45,left=slot===0&&x-clear*.5<.338-w*.5
    const outside=left||x+clear*.5>w*.5-.339
    if(!enamel&&(classic||mark&&outside&&(mark.id>>>9)%3===0)){
      // Use the right stile consistently. Choosing the nearest corner
      // can put two separate signs on the same pier of an angled wall.
      const post=x+clear*.5+.027
      const custom=mark&&!k.eco&&tradeBlade(post,top,lift,j,mark,metal)
      if(!custom&&classic)blade(x+clear*.5+.033,head-.19,j,.97,.36,color,tenant||mark,logo)
    }
   }
   if(kit.market&&!k.eco&&clear>2.35)
     apron(k,kit,casing,stockClass,x,clear,walkIn?x:entry,d,walkIn,districtRow(b)===7)
  }
  // Distinct vitrines on both sides of the stone arcade. The product
  // podiums remain within the depth of the bronze or black steel reveals.
  function fashionHouse(fashion){
    const screen=fashion===2,n=screen?4:3,W=w*.5,span=w/n
    const motion=screen?4:1,above=H+motion*(b.h-H)/(b.floors-1)
    const lo=hill?doorGrade(0,2.299):grade(0,.31)
    const ink=0x17181a,black=0x282827,leaf=screen?0xbcb8ac:0xc6a66d,pearl=0xe0dcd3
    const apron=screen?.241:.342,stand=lo+apron
    const transom=screen?3.976:4.093,cap=transom+(screen?.987:.642)
    const finish=screen?0xe2ded7:0x3b322b
    const forms=!k.eco&&window.CityFifthAtelier?.(k)
    const print=fashionPrints(k)
    const quartz=k.shared.walkRetail?.glass
    const entry=2.299
    const sign=screen?'CHANEL':'BURBERRY'
    function letters(x,width,serif=false){
      const y=(transom+cap)*.5+.021,h=screen?.554:.372
      if(!k.eco)kit.write(sign,x+.015,y-.015,.696,width,h,serif?1:0,0x231d16)
      kit.write(sign,x,y,.714,width,h,serif?1:0,screen?0xf5f3ed:0xf5deac)
    }
    function plane(x,L,R,high,z,trade,up=false){
      const width=R-L,display=signs[trade][2],v=up?0:lo-.117
      displayRoom={x,w:width,h:high+.063,j:trade,display,salon:specialty[trade]||0,entrySide:0,seed:seed+Math.round(x*369)+(up?128:0)}
      glass(x,v,high,width,display,z)
      displayRoom=null
    }
    function enclosure(x,w){
      if(!quartz)return
      const a=paper.attributes.uv,t=transom-.02
      for(let i=0;i<4;i++)a.setXY(i,i%2?1:-1,i>1?stand:t)
      k.add(paper,quartz,M.makeScale(w,t-stand,1).setPosition(x,(stand+t)*.5,.577))
    }
    function cabinet(x,w,s){
      section(x,(stand+lo-.38)*.5,.32,w,stand-lo+.38,.567,ink,23)
      P(x,stand-.059,.608,w-.044,.042,leaf)
      const d=(screen?.318:.239),base=stand+d
      section(x,stand+d*.5,.316,w*.838,d,.416,finish,23)
      P(x,stand+.024,.529,w*.838,.036,leaf)
      if(screen){
        // Ivory fins and separate risers behind the contrasting gowns.
        for(let i=0;i<7;i++){
           const m=x+(i-3)*.338,y=base+2.707+Math.cos(i*.73+s)*.458
           section(m,(y+base)*.5,.142,.324,y-base,.076,i%2?pearl:0xc9c4b9,19)
        }
        if(forms){
          forms.outfit(x-.466,base,.355,-s*.196,'gown',s>0?0xb99179:0x151a26,0x2c313e,.948)
          forms.outfit(x+.451,base,.348,.217,'jacket',s>0?0x24242a:0xdacdb9,s>0?0xc9b5a9:0x372c2a,.982)
        }
        for(let i=0;i<3;i++)P(x+(i-1)*.929,base+2.778,.196,.137,.055,0xffeed4)
      }else{
        // Raised stock rail, suit hangers behind the figures and a brass
        // watch stand. Both glass faces share the surrounding room.
        for(let i=0;i<2;i++){
          const u=x+(i-.5)*1.486,at=base+(i?.117:.018)
          section(u,at-.058,.315,.734,.116,.432,0x8c7253,23)
          if(forms)forms.outfit(u,at,.317,(i?.197:-.137)*s,i?'trench':s>0?'puffer':'suit',
             i?s<0?0xcbb48a:0xa06c42:s>0?0x324633:0x2e2b2a,0x454341,.966)
        }
        for(let i=0;i<2;i++){
          const u=x+(i?1:-1)*1.615,h=i?.481:.756
          section(u,base+h*.5,.356,.392,h,.261,0xd7c2a5,19)
          section(u,base+h,.326,.455,.047,.374,leaf,31)
          if(forms)forms.bag(u,base+h+.024,.327,s*.18,i?0x733734:0x393128)
        }
        for(let i=0;i<8;i++)P(x+(i-3.5)*.493,transom-.158,.36,.191,.049,0xe9d2aa)
      }
      enclosure(x,w-.055)
      k.night?.light(x,2.349,.651,0xffe7cd,.691,'store')
    }
    // Glazing planes behind the outer screens, plus a projecting steel
    // head with a concealed lamp tray below each lane.
    for(let j=0;j<n;j++){
      const x=-W+(j+.5)*span
      const side=j===0||j===n-1
      if(!screen||side)plane(x,x-span*.5,x+span*.5,H+.021,.057,side?screen?27:26:28)
      else if(j===1)plane(0,-span,span,H+.021,.057,28)
      if(side)cabinet(x,span-.06,j===0?-1:1)
      if(!screen)letters(x,3.302,true)
      if(!k.eco){
        section(x,transom-.047,.371,span-.119,.09,.597,ink,28)
        section(x,transom-.104,.463,span-.452,.029,.193,0xe7dac0,24)
      }
    }
    if(screen){
      for(let s of [-1,1]){
        const x=s*2.223
        section(x,1.876,.286,1.47,2.632,.164,black,19)
        print(x,1.925,.381,1.387,1.413,s<0?1:2)
        kit.write(sign,x,.906,.397,1.175,.157,0,pearl)
        section(x,.337,.281,1.487,.567,.321,ink,23)
        enclosure(x,1.773)
      }
      letters(0,3.323)
    }
    section(0,(transom+cap)*.5,.371,w,cap-transom,.604,ink,19)
    P(0,transom+.034,.689,w-.163,.031,leaf)
    const stripe=H-cap
    section(0,cap+stripe*.5,.341,w,stripe,.577,screen?0xdedbd2:0x272626,19)
    if(!screen)for(let j=0;j<9;j++){
      const w0=w/9,u=(j-4)*w0
      P(u,cap+stripe*.5,.636,w0-.064,stripe-.061,0x363633)
    }
    for(let j=0;j<=n;j++){
      const u=(Math.min(W-.079,Math.max(.079-W,-W+j*span)))
      const mid=screen&&j===2
      const bot=mid?cap:Math.min(-.36,lo-.114),top=screen?above:H
      section(u,(bot+top)*.5,.397,.136,top-bot,.561,ink,19)
      if(!k.eco)P(u,(bot+top)*.5,.683,.026,top-bot,screen?0x4a4b4c:0x968061)
    }
    // The central double door keeps the customer sightline open.
    const top=2.997+lo
    section(0,top,.232,entry+.167,.157,.305,ink,28)
    P(0,top+.053,.392,entry+.128,.029,leaf)
    section(0,lo+.048,.227,entry+.116,.054,.395,leaf,23)
    for(let s of [-1,1]){
      for(const a of [.029,entry*.5])section(s*a,(top+lo)*.5,.186,a>.3?.108:.049,top-lo,.193,black,19)
      section(s*entry*.5,(top+transom)*.5,.196,.098,transom-top,.18,ink,19)
      section(s*.546,lo+.107,.189,1.035,.147,.203,leaf,20)
      const u=s*.199
      k.rod(u,lo+.421,.471,u,lo+1.964,.471,.023,leaf,8)
      for(const h of [.483,1.9])B(u,lo+h,.371,.041,.053,.221,leaf)
    }
    address(0,top+.226,.274,.166,screen?'15':'9')
    k.night?.light(0,2.761,.564,0xffecd8,.643,'store')
    if(screen){
      window.CityUpper?.frit?.(k,b,above,H)
      const row=(above-H)/3
      for(let i=0;i<=3;i++)section(0,H+i*row,.473,w,.141,.446,ink,28)
    }else{
      // Second floor looks into the same garment department. A temporary
      // campaign panel is suspended between the older stone piers above.
      const height=above-H,width=Math.min(9.314,w*.59)
      k.group(0,H,0,0,()=>{
        for(let j=0;j<6;j++){
          const u=(j-2.5)*span*.5
          plane(u,u-span*.25,u+span*.25,height,.566,25,true)
          if(j) section(u-span*.25,height*.5,.381,j%2?.071:.143,height,.602,ink,19)
        }
        for(const y of [.255,height-.09])section(0,y,.406,w,.492,.612,ink,28)
        section(0,height*.739,.509,w,.088,.283,black,28)
      })
      const cy=above+width*.5+.931
      section(0,cy,.44,width+.225,width+.225,.578,black,31)
      print(0,cy,.74,width,width,0)
      for(let s of [-1,1])for(let i=0;i<5;i++){
        const u=(i-2)*width*.234
        section(u,cy+s*(width*.5+.097),.534,.109,.134,.534,0x756e68,27)
      }
    }
  }
  // Three aligned bronze openings below the trade floors on East 57th.
  // The central opening is the double door. The side vitrines keep their
  // merchandise, pale maple furniture and spotlights behind the glass.
  function salonWindows(){
    const r=1.468,spring=H-1.776,pitch=w/3
    const lo=hill?doorGrade(0,2.18):grade(0,.31)
    const post=0x312a24,brass=0xb79962,leaf=0xe1c580,maple=0xc1a078,cream=0xe0c8aa
    const footing=0x493d34,floor=lo+.288
    const atelier=!k.eco&&window.CityFifthAtelier?.(k)
    const vitrines=k.shared.walkRetail?.glass
    window.CityUpper.salonBase(k,b,r,spring,Math.min(-.342,lo-.146))
    for(let j=-1;j<=1;j++){
      const x=j*pitch,span=r*2+.029,hi=H-.282
      const display=j?4:13
      displayRoom={x,w:span,h:hi,j:j?24:28,display,entrySide:0,seed:seed+j*24}
      glass(x,lo-.094,hi,span,display,.061)
      displayRoom=null
      k.night?.light(x,2.42,.611,0xffdfb6,.788,'store')
      if(!j){
        const top=spring-.099
        for(let s of [-1,1]){
          for(const a of [1.086,.026])section(s*a,(lo+top)*.5,.264,a>1?.076:.044,top-lo,.183,post,19)
          P(s*1.078,lo+(top-lo)*.5,.361,.027,top-lo,brass)
          if(!k.eco){
            const d=s*.166
            k.rod(d,lo+.629,.461,d,lo+1.529,.461,.021,leaf,9)
            for(let y of [.674,1.484]){
               B(d,lo+y,.376,.037,.061,.197,brass)
               P(d,lo+y,.348,.073,.108,footing)
            }
          }
          section(.529*s,lo+.092,.257,.987,.157,.214,brass,20)
        }
        section(0,top,.257,r*2-.049,.143,.211,post,28)
        P(0,top+.039,.367,r*2-.057,.033,brass)
        address(0,top+.244,.368,.163,'11')
        section(0,lo+.018,.315,2.277,.043,.514,footing,23)
      }else{
        section(x,(floor+lo-.216)*.5,.339,r*2,floor-lo+.216,.485,footing,23)
        P(x,floor-.059,.59,r*2-.093,.047,leaf)
        const rail=2*r-.227
        for(const u of [-1,1]){
          const at=x+u*.619,y=floor+(u*j>0?.273:.172)
          const color=u*j>0?maple:cream
          section(at,(floor+y)*.5,.332,.643,y-floor,.439,color,23)
          P(at,y-.042,.557,.605,.018,brass)
          if(atelier){
            const type=j<0?u<0?'cocktail':'trench':u<0?'gown':'jacket'
            const cloth=j<0?u<0?0xd54934:0xe3c2a1:u<0?0x344364:0xdcba63
            atelier.outfit(at,y,.303,-u*.195,type,cloth,j<0?0x462624:0xb29c89,.962)
          }
        }
        const table=floor+(j<0?.832:1.097)
        for(let s of [-1,1])section(x+s*.243,(table+floor)*.5,.333,.044,table-floor,.356,maple,19)
        section(x,table,.333,.569,.054,.38,cream,31)
        if(atelier)atelier.bag(x,table+.027,.324,j*.219,j<0?0x292322:0xb63f31,leaf)
        for(let n=0;n<7;n++){
          const u=(n/6-.5)*rail
          const y=spring+Math.sqrt(Math.max(0,r*r-u*u))-.167
          section(x+u,y,.31,.086,.131,.261,post,27)
          P(x+u,y-.068,.318,.075,.212,0xffedcf,0,Math.PI/2)
        }
        if(vitrines){
          // The walk-in pane uses a signed horizontal coordinate. Reuse
          // its actual nearby roof reflections on the display face.
          const y=spring-.013,a=paper.attributes.uv
          for(let i=0;i<4;i++)a.setXY(i,i%2?1:-1,i>1?floor:y)
          k.add(paper,vitrines,M.makeScale(r*2-.079,y-floor,1).setPosition(x,(floor+y)*.5,.561))
        }
      }
    }
    if(kit.write){
      kit.write('MIU MIU',.027,H+.114,.635,2.563,.47,0,0x56432e)
      kit.write('MIU MIU',0,H+.146,.662,2.563,.47,0,0xf1d288)
    }
  }
  function shops(cx,width,names){
   const fancy=t===3||t===7||/GREENE|WOOSTER|MADISON|PRINCE|WEST BROADWAY/i.test(b.street||'')
   const n=Math.max(1,Math.min(5,Math.round(width/(names?8.09:fancy?9.1:6.64))),names?.length||0)
   const slots=new Array(n)
   for(const tenant of names||[]){
    const desired=w*(tenant.u-.5)
    let index=-1,nearest=Infinity
    for(let i=0;i<n;i++){
     const delta=Math.abs(cx+((i+.5)/n-.5)*width-desired)
     if(!slots[i]&&delta<nearest){nearest=delta;index=i}
    }
    if(index!==-1)slots[index]=tenant
   }
   // The district survey can split one building into many storefronts
   // with the same seed. Rotate the stock of those unassigned edges.
   // Verified tenants and door positions stay fixed.
   const shift=!names&&!b.room?merchOffset(b):0
   let prev=-1
   for(let i=0;i<n;i++){
    const tenant=slots[i],premium=tenant?tenant.j===36:rand()<(fancy?.84:modern?.54:.17)
    let index=tenant?.j??(premium?24+Math.floor(rand()*22):Math.floor(rand()*24))
    if(shift)index=premium?24+(index-24+shift)%22:(index+shift)%24
    if(!tenant&&index===prev)index=premium?24+(index-23)%22:(index+1)%24
    const x=cx+((i+.5)/n-.5)*width,bw=width/n
    prev=index
    if(!hill){shop(x,bw,index,premium,tenant,H,0,i);continue}
    const band=hill.bay(x,bw)
    const lift=band.center
    if(H-lift<2.626){
     // Where the next floor cuts through the grade, retain the existing
     // tenant plate over clerestory glazing instead of burying a door.
     const top=H-(tenant?.617:.226)
     lobbyBay(x,bw,top,i)
     if(tenant&&H-band.center>.586){
        const logo=identity(tenant)
        B(x,H-.349,.126,bw-.053,.492,.189,logo.bg)
        kit.write(tenant.name,x,H-.349,.231,bw-.317,.327,logo.font,logo.fg)
     }
     continue
    }
    // Step sign bands down the slope. Leave horizontal continuity at
    // the upper windows and use a stone frieze above each lower tenant.
    const height=Math.min(H-lift,Math.max(3.574,Math.min(4.369,H)))
    const gap=H-lift-height
    if(gap>.124){
      cut(x,H-gap*.5,.065,bw-.018,gap-.014,.118,masonry,18)
      cut(x,H-gap+.071,.092,bw-.009,.134,.193,finish,17)
      if(gap>1.13){
        const n=Math.min(7,Math.max(1,Math.round(bw/1.49)))
        for(let j=0;j<n;j++){
          const u=x+((j+.5)/n-.5)*bw
          glass(u,H-gap+.234,H-.26,bw/n-.24,1,.135)
          P(u,H-gap*.5,.143,bw/n-.23,.054,trim)
        }
      }
    }
    baseBay(x,bw,band,lift,finish,.109)
    k.group(0,lift,0,0,()=>shop(x,bw,index,premium,tenant,height,lift,i))
   }
  }
  const garageUse=use===6||use===7||use===10||t===9
  const home=!garageUse&&!retail&&(t===1||t===2||t===5&&w<8||t===0&&use<4)
  k.front(b,()=>{
   const clay=home&&(t===1||!!doc)
   const lit=home&&!tenants&&!k.eco&&w>=2.12&&!hill
   const bays=lit?Math.max(1,Math.min(18,window.CityBays?.(t,w,seed)||Math.round(w/2.4))):0
   const contact=lit&&w/bays<6?{bays,door:row||federal?(seed%2?2:0):1,row,code:code%4,grade}:null
   wall(kit,k,w,H,clay?body:modern?alloy:masonry,clay&&v<16,modern&&!clay?16:seed%103%16,contact,b.room,b.base,hill?Math.max(.55,.33-hill.lo):.55)
   if(window.CityUpper?.isSalon?.(b)&&!tenants?.length){salonWindows();return}
   const flagship=!tenants?.length&&fashionFront(b)
   if(flagship){fashionHouse(flagship);return}
   if(w<2.12){door(0,1.03,0,H-.18,trim,!modern);return}
   if(garageUse)garage()
   else if(tenants&&[4,5,6,7].includes(t)&&w>13.02)lobby()
   else if(retail||tenants){
    const flats=!whole&&(use===4||tenants&&use<4)&&w>5.88?(modern?1.62:1.47):0
    const left=seed%2===0
    if(flats)upstairs((left?-1:1)*(w-flats)/2,flats)
    shops((left?.5:-.5)*flats,w-flats,tenants)
   }else if(home)residential()
   else lobby()
   if(!modern)B(0,H-.057,.146,w,.109,.277,t===3?trim:masonry)
  })
 }
 // Large reservations use one frame for the waiting-room glazing, the
 // independent shop cases and the entry hardware. Nothing occupies the
 // public footway below canopy height. All dimensions here are in metres.
 function streetHall(k,b,kit){
   const P=k.plane,B=k.box,rich=!!kit&&!k.eco
   const beam=k.section?.plane===P?k.section:(x,y,z,w,h,d,m,mask,a,b,c)=>B(x,y,z,w,h,d,m,a,b,c)
   const office=kit&&window.CityOfficePane?.(k),write=kit?.write
   const seed=b.seed||0
   function lite(x,lo,hi,width,job,slot=0,z=.079,hallWidth=0){
     const H=hi-lo,mid=lo+H*.5
     if(!kit){P(x,mid,z,width,H,job===-1?0x384148:0x413f39);return}
     const key=(seed+319*slot+73)>>>0
     if(job===-1&&office){
       k.group(hallWidth?0:x,lo,0,0,()=>office(hallWidth?x:0,H*.5,z,width,H,hallWidth||width,H,0,key,slot&7))
     }else{
       const room={j:job,w:width,h:H,x,office:job===-2,entrySide:0,seed:key}
       if(!window.CityShopDepth?.bay?.(k,x,mid,z,width,H,room))
         P(x,mid,z,width,H,job===-2?0x474e52:0x3c3e3b)
     }
   }
   // Framed double leaves. Silver push bars and the dark slot between
   // the leaves stand away from the coherent lobby image behind them.
   function entry(x,lo,top,w,metal,rim,code=0){
     const H=top-lo,mid=lo+H*.5
     beam(x,lo+.073,.202,w-.035,.146,.245,metal,20)
     beam(x,top,.172,w+.14,.125,.259,metal,28)
     beam(x,mid,.157,.095,H,.175,metal,19)
     for(let s of [-1,1]){
       const u=x+s*w*.5
       beam(u,mid,.179,.119,H,.269,metal,19)
       if(!rich)continue
       P(u-.022,mid,.337,.018,H-.032,rim)
       beam(x+s*w*.25,lo+.949,.189,w*.5-.115,.121,.18,metal,28)
       if(code===1){
         const a=x+s*.168
         k.rod(a,lo+.541,.376,a,lo+1.812,.376,.022,rim,6)
         for(let y of [.578,1.781])B(a,lo+y,.257,.033,.046,.224,metal)
       }else{
         const W=w*.5-.22
         beam(x+s*w*.25,lo+.951,.319,W,.047,.084,rim,31)
       }
     }
     if(!rich)return
     P(x,mid,.253,.013,H-.027,rim)
     if(code===2)for(let s of [-1,1])P(x+s*w*.252,lo+1.33,.185,w*.5-.219,.046,0xdeb350)
   }
   return {beam,P,B,lite,entry,write,rich}
 }
 // The Port Authority terminal is one continuous survey envelope split
 // into six faces. The shared 43.00 m roof datum keeps the open decks
 // aligned across a 3 m grade change from Eighth to Ninth Avenue.
 function stationFront(k,b,near){
   if(+b.id!==1083268||b.upperOnly||b.room||b.front!==2||b.h<25||b.w<55)return false
   const south=b.ry>1&&b.w<70,north=b.ry>1&&!south,avenue=north||south
   const forty=b.ry>-.2&&b.ry<.2,fortyTwo=b.ry< -2&&b.w<120
   const passage=b.ry< -2&&!fortyTwo,main=avenue||fortyTwo,west=!main&&!forty&&!passage
   const kit=near?shopKit(k,true,false):null
   const {beam,P,B,lite,entry,write,rich}=streetHall(k,b,kit)
   const W=b.w*.5,S=Math.sin(b.ry),C=Math.cos(b.ry)
   const ground=x=>k.height?k.height(b.x+x*C+.263*S,b.z-x*S+.263*C)-b.base:0
   const n=south?4:north?5:fortyTwo?7:forty?16:passage?8:4,pitch=b.w/n
   const H=b.h-.087,deck=H-20.247,mezz=deck-4.273
   const ivory=0xe7e1d0,iron=0x333637,ink=0x1d2024,alum=0xb7bab6,bank=0x29282a
   const pier=0x643e39,cement=0x9d9991,frame=0x373838,tram=0x274568,warm=0xf9d995
   // Two open decks, a main chord, a short recessed guard and a dark
   // soffit. From the road the heavy blue-grey truss is seen through
   // a separate, much lighter maintenance screen.
   function trusses(){
     const depth=deck+.895,top=H-.716,h=top-depth,y=(depth+top)*.5
     P(0,(deck+H)*.5,.064,b.w-.017,H-deck,0x191d22)
     for(let r=0;r<2;r++){
       const lo=depth+r*h*.5
       P(0,lo+h*.146,.104,b.w-.029,h*.245,r?0x252632:0x242833)
       P(0,lo+h*.409,.149,b.w-.089,h*.126,r?0x202229:0x232526)
       beam(0,lo+.293,.363,b.w-.104,.404,.49,0x555959,20)
       beam(0,lo+1.079,.546,b.w-.049,.056,.191,0x767877,20)
       if(rich||near&&main)for(let j=0;j<n*4;j++){
         const x=(j+.5)*pitch*.25-W
         P(x,lo+.757,.628,.064,.672,0x888986)
         if((j+r)%2===1){
           const u=x+1.023
           P(u,lo+h*.355,.198,.551,.162,0xfbefba)
           if(rich)P(u,lo+h*.355+.167,.187,.741,.12,0x464a50)
         }
       }
     }
     // A continuous concrete nosing returns beneath the open levels.
     const fascia=main?0xaaa7a1:0x8d8b87
     beam(0,deck+.061,.945,b.w-.029,1.363,1.809,fascia,31)
     beam(0,H-.299,.867,b.w-.014,.696,1.544,fascia,31)
     beam(0,y,.389,b.w-.062,1.31,.623,0x777b7b,28)
     beam(0,deck-.555,1.157,b.w-.023,.092,1.481,iron,24)
     if(near)P(0,H-.054,1.664,b.w-.143,.088,0xd4d1ca)
     for(let i=0;i<n;i++){
       const u=(i+.5)*pitch-W,a=u-pitch*.5
       const mesh=north&&i>=3||fortyTwo&&i===0
       const color=mesh?0x615557:i%3===2?0x8b9194:0x969a99
       const rear=mesh?0x393238:0x545859
       const tilt=Math.atan2(h,pitch-1.32),span=Math.hypot(h,pitch-1.32)
       beam(u,y,.449,pitch-.339,1.13,.612,rear,24)
       for(let s of [-1,1]){
         const z=s<0?.836:.983
         beam(u,y,z,span,1.288,.63,color,28,0,0,s*tilt)
         if(rich){
           P(u,y,z+.324,span-.059,1.01,mesh?0x595154:0x7c838a,0,0,s*tilt)
           const tx=-s*.619*Math.sin(tilt),ty=.619*Math.cos(tilt)
           P(u+tx,y+ty,z+.368,span-.214,.068,mesh?0x8b7978:0xc6c7c6,0,0,s*tilt)
         }
       }
       beam(u,y,1.083,2.08,2.519,.536,color,19)
       if(i)beam(a,y,.923,1.174,h+.451,.84,rear,19)
       if(near){
         P(u,y,1.367,1.469,1.367,rear)
         if(rich)for(let s of [-1,1]){
           P(u+s*.813,y,1.382,.111,1.92,mesh?0x827575:0xb3b5b4)
           P(u+s*(pitch*.5-.119),deck+.114,1.858,.061,.983,0x676461)
         }
       }
       const panel=mesh?0x524748:0xa5a7a5
       for(let j=0;j<4;j++){
          const x=a+(j+.5)*pitch*.25
          if(rich)beam(x,y,1.593,.157,h+.656,.273,panel,19)
          else P(x,y,1.697,.139,h+.611,panel)
          if(rich){
            P(x,y,1.744,.044,h+.602,mesh?0x776462:0xdcdada)
            P(x,depth+.037,1.756,.783,.454,iron)
          }
       }
       if(mesh&&rich)for(let j=0;j<34;j++)P(a+(j+.5)*pitch/34,y,1.467,.096,h-.05,0x5f5152)
       if(near&&(main||rich))for(let j=0;j<5;j++){
          const at=depth+h*(j+.5)/5
          P(u,at,1.776,pitch-.012,.118,panel)
       }
       if(rich&&main){
         write.badge(18,u,deck+.062,1.867,pitch-.035,1.233,3)
         beam(u,depth-.211,1.79,pitch-2.34,.267,.466,iron,24)
         write.badge(44,u,depth-.204,2.037,pitch-2.496,.213,4)
       }
     }
   }
   // Aluminium space frame above the Eighth Avenue crosswalk. The main
   // canopy spans the survey split so no doubled edge crosses the doors.
   function canopy(x,width,foot,D,count){
     const h=1.125,at=foot+3.717,dx=width/count
     beam(x,at+h+.191,D*.5+.01,width,.417,D,0x8e8c88,63)
     beam(x,at+h-.041,D*.5,width-.175,.125,D-.075,iron,24)
     beam(x,at,D-.074,width-.229,.137,.152,alum,31)
     const arm=Math.hypot(h,dx*.5),theta=Math.atan2(h,dx*.5)
     for(let i=0;i<count;i++){
       const u=x+(i+.5-count*.5)*dx
       for(let s of [-1,1]){
         beam(u+s*dx*.25,at+h*.5,D-.137,arm,.113,.122,alum,28,0,0,s*theta)
         if(rich)beam(u+s*dx*.25,at+h*.5,.57,arm,.095,.106,alum,28,0,0,-s*theta)
       }
       if(!near)continue
       beam(u,at,D*.5,.118,.124,D-.284,alum,27)
       if(rich){
         beam(u,at+h-.119,D*.55,.937,.048,.156,0xfff1cd,24)
         P(u,at+h+.18,D+.021,.047,.365,0x5b5e60)
       }
     }
     if(near)k.night?.canopy?.(x,at+h-.128,D*.5,width-.52,D-.38,0xffebce,.63)
   }
   function bankOfDoors(x,width,lo,hi,wing){
      const count=Math.max(2,Math.floor(width/2.421)),pitch=width/count
      const lintel=lo+2.519,cap=Math.min(hi-.161,lo+3.526)
      lite(x,lo-.049,cap,width,-1,wing==='NORTH'?4:2)
      if(near){
        for(let j=0;j<count;j++){
           const u=x+(j+.5-count*.5)*pitch
           entry(u,lo,lintel,pitch-.184,0x7b8285,0xdbd7c9,2)
           P(u,lintel+.203,.118,.412,.219,tram)
           if(rich)write('IN',u,lintel+.199,.127,.291,.154,0,ivory)
        }
      }
      beam(x,(cap+hi)*.5,.216,width,hi-cap,.388,ink,24)
      beam(x,cap-.294,.204,width,.617,.361,bank,24)
      if(!near)return
      write('PORT AUTHORITY BUS TERMINAL',x,cap-.257,.403,width*.821,.477,3,ivory)
      for(let s of [-1,1]){
         const u=x+s*(width*.5-.582)
         P(u,cap-.281,.397,1.117,.428,tram)
         write(wing,u,cap-.284,.406,.936,.242,0,ivory)
      }
      k.night?.light(x,lo+2.321,.48,0xffdfbd,.814,'store')
   }
   function retail(x,width,lo,hi,entryCode){
      const [text,kind,bg,fg]=entryCode
      const carlo=kind===34,pnc=kind===43
      const head=lo+2.947,cap=Math.min(hi-.106,lo+3.857)
      lite(x,lo-.213,head,width,kind,kind+Math.floor(x))
      const count=Math.max(2,Math.round(width/1.911)),step=width/count
      const door=carlo?count-2:pnc?2:1
      for(let i=0;i<count;i++){
         const u=x+(i+.5-count*.5)*step
         if(i===door&&near){
            entry(u,lo,lo+2.458,step-.186,frame,alum,carlo?1:0)
            if(rich)write.badge(22,u+step*.37,lo+1.41,.144,.177,.177)
         }else beam(u,lo-.264,.128,step-.008,.952,.199,iron,20)
         if(i)beam(u-step*.5,(head+lo)*.5,.144,.099,head-lo,.202,ink,19)
         if(i===door||!near)continue
         P(u,lo+2.325,.227,step-.101,.078,ink)
         if(rich&&i===0&&kit.market&&(carlo||kind===41||kind===19)){
           const photo=carlo?avenue?2:0:kind===41?0:24
           beam(u,lo+1.376,.128,.926,1.131,.063,frame,19)
           kit.market(photo,u,lo+1.376,.169,.858,1.083)
         }else if(rich&&i===count-2&&!pnc)write.badge(carlo?2:kind===4?10:4,u,lo+1.364,.126,.614,.782)
      }
      beam(x,(head+hi)*.5,.195,width,hi-head,.373,bank,24)
      if(carlo){
         beam(x,head-.035,.284,width,.054,.443,0x4f2822,28)
         beam(x,head-.019,.645,width,.338,.659,bg,24)
         beam(x,head+.426,.617,width,.713,.878,bg,28,0,-.749,0)
         P(x,head-.153,.982,width-.061,.026,fg)
         if(near){
           write(text,x,head+.041,.997,width*.82,.717,2,fg)
           for(let d of [-1,1])write.badge(25,x+d*(width*.5-.812),head+.11,.984,.519,.519)
         }
      }else{
         const H=(cap+head)*.5
         beam(x,H-.012,.368,width-.021,cap-head,.196,bg,27)
         if(near){
           write(text,x,H,.486,width*.801,.599,0,fg)
           if(pnc){
             P(x-2.013,H,.505,.526,.51,0xb65b2c)
             P(x-2.013,H,.521,.264,.259,0xf2e3cf,0,0,.7)
           }
           if(rich)P(x,head+.032,.477,width-.162,.031,0xc8af82)
         }
      }
      if(near)k.night?.shop?.(x,lo+2.219,.419,width,kind===4?0xd8e6f6:0xffdfb3,.721)
   }
   // Original angular spectrum across the art windows on 42nd. Each
   // facet belongs to one flat pane, with a black return between panels.
   function art(x,width,lo,hi,side){
      const H=2.57
      beam(x,(hi+lo)*.5-.151,.212,width,hi-lo+.301,.312,bank,19)
      const count=near?24:9,dx=(width-.115)/count
      const colors=[0xed8455,0xc94f42,0xd32c55,0xda7162,0xdfb77a,0xe37455,0xa83355,0x5c1e37]
      for(let i=0;i<count;i++){
         const u=x+(i+.5-count*.5)*dx,j=i+side*count
         const h=.26+H*.342*(1+Math.sin(j*.541+.82*Math.sin(j)))
         P(u,lo+1.462,.389,dx-.029,H,colors[(i+2*side)%8])
         if(rich){
           P(u,lo+.177+h*.5,.408,dx-.033,h,colors[(i+4)%8])
           P(u,lo+.54+.7*h,.421,dx*.438,.209,0xffd091)
         }
      }
      if(near)write(side?'I M P A C T':'C O O L T U R E',x,lo+3.307,.409,width-.244,.547,3,ivory)
   }
   function service(x,width,lo,hi,index){
     const garage=(index+2)%4===0||west&&index===1
     const w=width*.46,edge=hi-.302,base=lo+.132
     beam(x,(hi+lo)*.5-.598,.092,width,hi-lo+1.195,.101,garage?cement:0x746b60,24)
     const n=garage?1:3
     for(let j=0;j<n;j++){
       const u=x+(j-(n-1)*.5)*width/n
       const roof=garage?edge:hi-.621,left=garage?base:lo+1.283
       const h=roof-left,W=garage?w:width/n-.361
       if(h<.241)continue
       beam(u,left+h*.5,.175,W,h,.139,iron,19)
       if(near){
         write.badge(16,u,left+h*.5,.251,W-.257,h-.157,2)
         if(garage){
           beam(u,left+.786,.242,W-.246,.127,.119,0xb88848,24)
           write.badge(21,u-w*.5-.762,lo+1.357,.154,.674,.962)
         }
       }
     }
     if(garage&&near)write('SERVICE',x,edge+.136,.189,1.873,.253,0,ivory)
     if(near&&!garage&&index%2===1)write.badge(18,x,lo+.489,.165,width-.456,.846,3)
   }
   function podium(){
     const carlo=["CARLO'S BAKE SHOP",34,0x81292e,0xf8d787],coffee=["ZARO'S FAMILY BAKERY",41,0x71382e,ivory]
     const bank=['PNC BANK',43,0x1e4663,ivory],deli=['BROOKLYN NATIONAL DELI',19,0x285046,ivory]
     const kiosk=['NEWS',13,0x53453f,ivory],pharmacy=['DUANE READE',4,0x22283c,ivory]
     const line=north?['NORTH',coffee,'NORTH',deli,carlo]:south?['SOUTH',pharmacy,bank,'SOUTH']:
       fortyTwo?[carlo,1,2,'NORTH',kiosk]:forty?{0:'SOUTH',11:'SOUTH',12:kiosk,13:'SOUTH',14:coffee,15:deli}:{}
     const max=deck-.571,base=mezz+.131
     for(let i=0;i<n;i++){
       const x=(i+.5)*pitch-W,lo=ground(x),mode=line[i],L=x-pitch*.5
       const h=max-base
       if(mode){
         if(typeof mode==='string')bankOfDoors(x,pitch-.043,lo,mezz,mode)
         else if(typeof mode==='number')art(x,pitch-.043,lo,mezz,mode-1)
         else retail(x,pitch-.043,lo,mezz,mode)
         lite(x,base,max,pitch-.011,-2,i+7)
       }else{
         service(x,pitch-.026,lo,mezz,i)
         P(x,base+h*.5,.112,pitch-.013,h,0x292d2d)
         if(near)for(let j=0;j<3;j++)write.badge(44,x+(j-1)*pitch/3,base+h*.5,.139,pitch*.312,h-.421,4)
       }
       if(near){
         const intervals=mode?7:3
         for(let j=1;j<intervals;j++){
           const u=L+pitch*j/intervals
           beam(u,base+h*.5,.153,.108,h,.21,frame,19)
           if(rich&&mode)P(u,base+h*.5,.269,.022,h-.067,alum)
         }
         if(mode){
           P(x,base+h*.695,.238,pitch-.037,.087,iron)
           P(x,base+.071,.282,pitch-.021,.14,0x655f56)
         }
       }
       if((fortyTwo&&i===3||north&&i===2||south&&i===0||forty&&(i===0||i===13))){
         canopy(x,pitch-.661,lo,1.918,7)
       }
       if(i>0||main){
         // No post on the joint where the two entrance halves meet.
         if(north&&i===0)continue
         const x=L+(i===0?.436:0),y=ground(x)-.23,top=max-.261
         if(near&&(main||mode)){
           // Leave the buried back and circular caps out of a column.
           // The front half retains the change in material at foot level.
           const fillet=(y0,Y,z,r,color)=>{
             const step=Math.PI/(rich?6:4),half=step*.5
             for(let j=half-Math.PI*.5;j<Math.PI*.5;j+=step){
               P(x+Math.sin(j)*r,(y0+Y)*.5,z+Math.cos(j)*r,2*r*Math.tan(half),Y-y0,color,j)
             }
           }
           fillet(y+.911,top-.226,.301,.451,pier)
           fillet(y,y+.912,.301,.471,0x8a8177)
           if(rich)fillet(top-.227,top-.046,.301,.526,0xada79b)
           beam(x,top+.079,.558,1.16,.641,.899,cement,27)
         }else if(near)beam(x,(y+top)*.5,.427,.855,top-y,.774,pier,19)
         else P(x,(y+top)*.5,.811,.855,top-y,pier)
       }
     }
     beam(0,mezz+.082,.172,b.w-.067,.254,.426,frame,24)
     beam(0,mezz-.092,.253,b.w-.095,.117,.497,0x565556,24)
     beam(0,max-.126,.473,b.w-.051,.201,.815,0x24262a,24)
     if(north)canopy(-W,pitch*2.039,ground(-W),2.411,14)
   }
   k.front(b,()=>{trusses();podium()})
   return true
 }
 // A named frontage can substitute its own rhythm and retain the same
 // parallax rooms, stone scan, mullions, lettering and signed counters.
 // Mid distance requests never instantiate a near-tier paint or shader.
 window.CityShops.hall=(k,b,near=true)=>{
   const kit=near?shopKit(k,true,false):null
   const stone=(x,lo,hi,width,rgb,key=11,z=.038)=>{
     if(!kit)return k.plane(x,(lo+hi)*.5,z,width,hi-lo,rgb)
     k.group(x,lo,z-.023+.00174*(key&3),0,()=>wall(kit,k,width,hi-lo,rgb,false,key,null,null,0,0))
   }
   return {...streetHall(k,b,kit),stone,market:kit?.market}
 }
 // For a phased landmark which needs letters only, prime the shared
 // sheet before enqueuing the window builders. On a cold arrival this
 // advances one raster job at a time. Do not create an office pane or
 // drain the entire shop kit in the landmark's first geometry slice.
 window.CityShops.lettering=k=>{
   const kit=shopKit(k,true,!!k.isStaging?.())
   return (...args)=>kit.write(...args)
 }
 // Transparent cover for rooms that have their own modelled interiors.
 // The same glass and shader program travel from Fifth to West 52nd.
 window.CityShops.coverGlass=k=>{
  if(k.shared.shopCoverGlass)return k.shared.shopCoverGlass
  const {T}=k
  const smoke=new T.MeshStandardMaterial({transparent:true,opacity:.161,roughness:.235,depthWrite:false,color:0x334859})
  smoke.customProgramCacheKey=()=>'Diamond display windows'
  smoke.userData.noShadow=true
  smoke.onBeforeCompile=s=>{
    window.CityLocalGlass?.(k,s,true)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 displayV=normalize(vViewPosition);
       vec3 reflectN=inverseTransformDirection(normal,viewMatrix);
       vec3 displayR=inverseTransformDirection(reflect(-displayV,normal),viewMatrix);
       vec3 shopP=cameraPosition-inverseTransformDirection(displayV,viewMatrix)*length(vViewPosition);
       vec3 glint=mix(vec3(.143,.126,.107),vec3(.352,.424,.538),smoothstep(.07,.58,displayR.y));
       #ifdef CITY_LOCAL_GLASS
         vec2 shopSlope=vec2(dot(displayR.xz,vec2(reflectN.z,-reflectN.x)),displayR.y)/max(.094,dot(displayR,reflectN));
         glint=mirrorVista(shopP,reflectN,shopSlope,glint,glint,.89);
       #endif
       diffuseColor.a=.226+.46*pow(1.-clamp(dot(displayV,normal),0.,1.),4.);
       outgoingLight=.21*outgoingLight+glint*.617;
       #include <opaque_fragment>`)
  }
  return k.shared.shopCoverGlass=smoke
 }
 window.CityShops.terminal=stationFront
 window.CityShops.profile=profile
 window.CityShops.fashion=fashionFront
 window.CityShops.prepare=function(k,fronts){
  if(!k.phases)return
  const kit=cache.get(k.shared)
  const needSigns=!kit?.write||kit.paint||!k.eco&&k.world?.measure&&k.world.valid&&!kit.market
  let office=!k.shared?.officeLobbyAtlas&&window.CityOfficeLobby?.prepare
  if(!needSigns&&!office)return
  const dirs=directories.get(k.shared)
  let signed=false,needed=false
  for(const f of fronts){
   // Even an upper-only office can use recessed lobby panes on its
   // first two floors. Join their shared paint before building the bays.
   if(office&&(+f.id===1083268||f.type===5&&lobbyScheme(f)||f.type===4||f.type===6||f.type===7)){office(k);office=null}
   if(!needSigns||signed){if(!office)break;continue}
   if(f.upperOnly||f.front!==2||f.w<1.65||Math.min(f.ground,f.h)<2.5)continue
   needed=true
   if(+f.id===1083268||+f.id===1083859||+f.id===1077284||+f.id===1016004||+f.id===1016046||shopFace(f)||arcadeFront(f)||lobbyScheme(f)||dirs?.get(+f.id)?.has(edgeKey(f.x,f.z)))signed=true
  }
  if(needed)k.phases(function prepareSigns(){shopKit(k,signed,true)})
 }
 // Metered ashlar, brick and lower-wall grime on a shared lit material.
 function wall(kit,k,w,h,rgb,brick,key,contact,room,base,foot){
  if(!kit.wall){
   const T=k.T
   kit.wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})
   kit.wall.onBeforeCompile=shader=>{
    const v='varying vec2 bond;\nvarying vec4 sillLayout;\n'
    shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     bond=vec2(mod(uv.x,1024.),uv.y);sillLayout=vec4(0.);
     if(bond.x>=128.&&abs(uv.y)>128.){
       float info=floor(bond.x)-128.,n=floor(info/8.),row=mod(info,2.);
       float data=floor(abs(uv.y)/32.),pitch=floor(data/4.)/64.;
       float positionX=fract(bond.x)*2.*n;
       float door=floor(mod(info,8.)*.5);
       float center=door<.5?0.:door>1.5?n-1.:floor(n*.5);
       float halfW=min(pitch*mix(.595,.557,row),1.776)*.5;
       sillLayout=vec4(pitch,center,halfW*sign(uv.y),mix(.673,.849,row)+.038*mod(data,4.));
       bond=vec2(positionX*pitch,sign(uv.y)*(mod(abs(uv.y),32.)-4.));
     }`)
    shader.fragmentShader=v+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 at=abs(bond);
     bool brick=sillLayout.x>0.?sillLayout.z<0.:bond.y<0.;
     vec2 cell=at/(brick?vec2(.216,.073):vec2(1.07,.48));
     cell.x+=.5*mod(floor(cell.y),2.);
     vec2 d=min(fract(cell),1.-fract(cell));
     vec2 f=clamp((d-vec2(.007,.018)) / (fwidth(cell)+.001),0.,1.);
     float speck=fract(dot(fract(floor(cell)*.1031),vec2(27.83,93.42)));
     float joint=mix(brick?.96:.58,1.,min(f.x,f.y));
     vec3 cwPigment=diffuseColor.rgb*(.65+.35*smoothstep(0.,.62,at.y));
     diffuseColor.rgb=cwPigment*(.89+.19*speck)*joint;
     if(brick)diffuseColor.rgb+=vec3(.045,.04,.032)*(1.-min(f.x,f.y));
    `)
    k.shared?.wallScans?.near(shader,'shop')
   }
   kit.wall.userData.noShadow=true
   kit.g=new T.PlaneGeometry()
   kit.g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   kit.col=new T.Color()
   if(!k.eco){
    const g=kit.block=new T.BoxGeometry()
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72),3))
    kit.light=[]
    for(let j=0;j<24;j++){
     kit.light.push(g.attributes.normal.getY(j)>.5?1.06:g.attributes.position.getY(j)>.0?.962:.716)
    }
   }
  }
  const c=kit.col.set(rgb)
  // Encode the existing residential layout once per quad. A half-unit U
  // span carries the facing side, and V accounts for cross-slope at grade.
  for(let a=0;a<4;a++){
   kit.g.attributes.color.setXYZ(a,c.r,c.g,c.b)
   let u=(a%2)*w,v=a>1?0:h+foot
   if(contact){
    const {bays,door,row,code,grade}=contact
    v+=32*(4*Math.round(w/bays*64)+code)+4-Math.max(-3,Math.min(3,grade(u-w*.5,.16)))
    u=128+8*bays+2*door+Number(row)+(a%2)*.5
   }
   kit.g.attributes.uv.setXY(a,1024*key+u,v*(brick?-1:1))
  }
  if(!room){
    // Adjacent surveyed endpoints can overlap by a centimetre. Bed the
    // closed plaster return at the casing depth for its own material.
    const bed=.023-.00174*(key&3)
    k.add(kit.g,kit.wall,kit.M.makeScale(w,h+foot,1).setPosition(0,(h-foot)*.5,bed))
    return
  }
  const L=w*.5+room.offset-room.w*.5+.014,R=L+room.w-.028
  const sill=room.y-base-.019,head=room.y+room.head-base-.012
  function panel(a,b,lo,hi){
   if(b-a<.001||hi-lo<.001)return
   for(let i=0;i<4;i++)kit.g.attributes.uv.setXY(i,1024*key+(i%2?b:a),((i>1?lo:hi)+.55)*(brick?-1:1))
   k.add(kit.g,kit.wall,kit.M.makeScale(b-a,hi-lo,1).setPosition((a+b-w)*.5,(hi+lo)*.5,.023))
  }
  panel(0,L,-.55,h);panel(R,w,-.55,h)
  panel(L,R,-.55,sill);panel(L,R,head,h)
 }
 // Custom districts sometimes know one tenant for an entire block face.
 // Keep that sign over the entry. Break the long projection into separate
 // fabric bays and leave some side windows open, with the roll in its case.
 // Use the same cloth sections and colour batch as the street shop builder.
 const bayCloth=new WeakMap()
 window.CityAwningBays=function(k,{x=0,w,head,drop,hem,lip,centerLip=lip,back,color,seed,stripe,beam,label=4.3}){
   let kit=bayCloth.get(k.shared)
   if(!kit){
     kit={M:new k.T.Matrix4(),shade:new k.T.Color()}
     bayCloth.set(k.shared,kit)
   }
   const B=k.box,M=kit.M,edge=head-drop
   const center=Math.min(w-3.8,Math.max(4.42,Math.min(6.68,label+.49)))
   const n=Math.max(1,Math.ceil((w-center)/11.54)),span=(w-center)/(2*n)
   const form=k.eco?1:seed%11===3?2:seed%3?1:3,shape=canopySection(k,kit,form)
   const frame=seed%2?0x494740:0x313438,trim=stripe||0xb6a98c
   const faded=typeof color==='number'?kit.shade.setHex(color).multiplyScalar(.77).getHex():color
   for(let i=-n;i<=n;i++){
     const pos=i?x+Math.sign(i)*(center*.5+(Math.abs(i)-.5)*span):x
     const width=(i?span:center)-.086,key=seed+Math.abs(i)*3+(i<0?2:0)
     const open=i&&n>2&&(key%5<2||w>44&&Math.abs(i)===n)
     const paint=i&&key%3===1?faded:color
     if(i&&beam){
       const [y,z,h]=beam
       B(pos,y,z+.018,width-.03,h-.062,.03,open?frame:paint)
       if(!k.eco){
         B(pos,y+h*.5-.059,z+.048,width-.096,.026,.046,frame)
         if(open)for(let a=-1;a<=1;a++)B(pos,y+a*h*.20,z+.039,width-.214,.023,.019,0x706e64)
       }
     }
     if(open){
       B(pos,head-.016,back+.096,width,.178,.172,frame)
       B(pos,head-.077,back+.201,width-.046,.063,.073,paint)
       continue
     }
     const nose=i?lip-.032*(key%4):centerLip,depth=nose-back
     k.add(shape.cloth,paint,M.makeScale(width,drop,depth).setPosition(pos,head,back))
     B(pos,edge-hem*.5+.009,nose,width,hem,.048,paint)
     if(k.eco)continue
     B(pos,edge-hem+.027,nose+.03,width-.032,.014,.01,trim)
     // Contrasting fabric follows the real section so the underside,
     // cloth and braid never share a plane, even along a curved hood.
     const bands=Math.max(3,Math.round(width/(stripe?.52:1.54)))
     for(let j=0;j<bands;j++){
       const u=pos+width*((j+.5)/bands-.5),b=stripe?.19:.018
       k.add(shape.braid,stripe||faded,M.makeScale(b,drop,depth).setPosition(u,head+.008,back+.004))
       if(stripe&&i)B(u,edge-hem*.5+.018,nose+.029,b,hem-.048,.008,trim)
     }
     for(let s=-1;s<=1;s+=2){
       const u=pos+s*(width*.5-.082),run=depth-.056
       B(u,edge-.163,back+depth*.5,.032,.027,Math.hypot(run,.297),frame,0,-Math.atan2(.297,run))
     }
   }
   return {front:centerLip+.043,clear:center-.247}
 }
})()
