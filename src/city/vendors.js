'use strict'
;(()=>{
// x, z, local counter-facing yaw, style, paving offset in mm, variation
// See sources/vendors.cjs for reproducible positions and clearance checks.
const locations=[
 [-704.452,-3169.018,1.63354,0,0,8], // Herald Square, West 34th Street
 [-2871,-14426,-3.0373,5,0,29], // 175th Street Greenmarket
 [-2874.5,-14425,-3.0373,3,0,29], // 175th Street Greenmarket
 [-1902,-8199.5,-3.0689,4,0,13], // 97th Street Greenmarket
 [-1898.5,-8200.5,-3.0689,5,0,13], // 97th Street Greenmarket
 [154,2295,-2.9856,5,0,17], // Bowling Green Greenmarket
 [150.5,2296,-2.9856,3,0,17], // Bowling Green Greenmarket
 [-2297.5,-11901,1.634,5,0,18], // Bro Sis Green Youth Market
 [-2297.5,-11905,1.634,3,0,18], // Bro Sis Green Youth Market
 [-3039.5,-16236,1.0248,5,0,21], // Children's Aid Go!Healthy Food Box + Farmstand - PS 152
 [-3037.5,-16239,1.0248,3,0,21], // Children's Aid Go!Healthy Food Box + Farmstand - PS 152
 [169,1081.5,-3.1283,4,0,3], // City Hall Greenmarket
 [599,-4291.5,0.0469,4,0,26], // Dag Hammarskjold Greenmarket
 [602.5,-4292.5,0.0469,5,7,26], // Dag Hammarskjold Greenmarket
 [-1298.5,-2254,0.0627,3,0,20], // Down to Earth Chelsea Farmers Market
 [-1294.5,-2254,0.0627,4,0,20], // Down to Earth Chelsea Farmers Market
 [-1713.5,-9262,0.0678,3,0,0], // Down to Earth Morningside Park Farmers Market
 [-1709.5,-9262,0.0678,4,0,0], // Down to Earth Morningside Park Farmers Market
 [-1339,-10517.5,-3.0783,5,7,22], // Harlem Health Market
 [-1342.5,-10516.5,-3.0783,3,7,22], // Harlem Health Market
 [1649,-97,1.6675,4,0,13], // Lower East Side Farmstand
 [-558.5,-5326,1.6381,1,0,14], // M10-61-ED-C
 [-666.5,-5996,1.157,0,0,1], // M10-70ED-C
 [-1201,-6104,1.2062,0,0,2], // M10-72-3C
 [-850,-6770.5,1.6887,0,0,27], // M10-79-ED-C
 [-1222,-6878.5,4.468,0,0,16], // M10-81WD-C
 [-1272.5,-7372.5,1.7127,1,0,15], // M10-86WD-C
 [-516,-5277.5,-3.0479,2,0,6], // M10-9-CG
 [-604.5,-5709,-2.5085,0,0,10], // M10-E65-C
 [-882.5,-5733,1.851,0,0,4], // M10-E66-SM-C
 [-922.5,-7059,4.8969,1,0,2], // M10-E82-GL-C
 [-1224.5,-5830,1.8432,0,0,14], // M10-W67-C
 [-1121.5,-7180.5,2.0779,0,0,26], // M10-W85-GL-C
 [-3155.5,-17675,-0.0179,0,0,4], // M42-10-C
 [-1673,-5654.5,5.3129,6,0,7], // M51-CG
 [-301.5,-885,3.1476,7,0,17], // M98-CG
 [-510.5,-8453,4.778,3,0,19], // Mount Sinai Greenmarket
 [1102,-1882.5,-0.1994,4,0,23], // Stuyvesant Town Greenmarket
 [1077,-1142,0.0633,3,0,13], // Tompkins Square Greenmarket
 [-314.5,1043.5,-3.1108,5,0,11], // Tribeca Greenmarket
 [909.5,853.5,-0.7955,4,0,7], // Two Bridges Youth Market
 [912.5,857,-0.7955,5,0,7], // Two Bridges Youth Market
 [-77.5,-1859.5,3.1951,5,7,10], // Union Square Greenmarket
 [-74,-1860.5,3.1951,3,7,10], // Union Square Greenmarket
 [-70.5,-1859.5,3.1951,4,7,10], // Union Square Greenmarket
 [-2725,-13868.5,1.6326,2,0,9], // W 168 & BROADWAY
 [-2485.5,-10029,1.6366,2,0,2], // W 120 & BROADWAY
 [-2425.347,-9699.235,0.06275,2,0,19], // W 116 & BROADWAY
 [-2075,-6467,5.0288,2,0,5], // W 76 & BROADWAY
 [-1975.5,-6146,0.0551,2,0,29], // W 72 & BROADWAY
 [-1826,-5825.5,-3.0763,2,0,13], // W 68 & BROADWAY
 [14,-1639,3.2387,2,0,6], // E 14 & BROADWAY
 [159.5,1695.5,1.5644,2,7,8], // LIBERTY & BROADWAY
 [-768,-4663,-3.0814,2,7,0], // W 53 & AVE OF THE AMERICAS
 [-735.5,-4608.5,-3.0797,2,0,20], // W 52 & AVE OF THE AMERICAS
 [-769.5,-4445.5,-3.0773,2,7,7], // W 50 & AVE OF THE AMERICAS
 [-725,-4026.5,4.7787,2,7,6], // W 45 & AVE OF THE AMERICAS
 [-721.5,-3975.5,4.7787,2,7,6], // W 44 & AVE OF THE AMERICAS
 [-1592.5,-5058.5,1.6409,2,0,25], // W 58 & 9 AVE
 [-338,-2791,-3.0787,2,0,27], // W 29 & 5 AVE
 [-865.5,-2240.5,1.6358,2,0,12], // W 23 & 7 AVE
 [-2967,-13880,1.8419,2,0,9], // W 168 & FORT WASHINGTON AVE
 [-2182.309,-9701.149,-3.07885,2,0,15], // W 116 & AMSTERDAM AVE
 [353,-1653.5,0.0636,2,0,17], // E 14 & 3 AVE
 [254.5,-7190,0.0639,2,0,16], // E 83 & 2 AVE
]
const menus=[
 ['PARK FRANKS','HOT DOGS','SOFT PRETZEL','LEMONADE','#ac281e','#ffce38'],
 ['ITALIAN ICES','LEMON','CHERRY','MANGO','#145f89','#f8eac3'],
 ['CHICKEN & RICE','FALAFEL','LAMB GYRO','COMBO PLATE','#922a1f','#f4c23c'],
 ['ORCHARD FRUIT','APPLES','PEARS','PEACHES','#284630','#f5e5b5'],
 ['CUT FLOWERS','TULIPS','BOUQUETS','HERBS','#3c5564','#f7dfc5'],
 ['COUNTRY BREAD','SOURDOUGH','RYE','BAGUETTES','#71412a','#efd3a5'],
 ['COFFEE  •  BAGELS','HOT COFFEE','TEA','BAGELS','#194759','#fbe4ad'],
 ['SOUTH INDIAN DOSA','MASALA','PONDICHERRY','SAMBAR','#8d3720','#f9d579']
]
const red=0xb33724,yellow=0xf8b215,white=0xfff3d5,moss=0x335446,wood=0xaa7948,iron=0x394044,black=0x202124,grey=0xa2afae,blue=0x1e5884
const {sin,cos,PI}=Math,atlasH=1536
function cartSheet(k,c){
  const rnd=k.rng(151127)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const oval=(x,y,w,h,col,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rot,0,PI*2);c.fill()}
  const label=(s,x,y,w,h,col,font='Arial')=>{
   c.font='bold '+h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,w)
  }
  for(let i=0;i<8;i++){
   c.save();c.translate(i%2*512,(i>>1)*256)
   let [name,a,b,d,bg,fg]=menus[i]
   rect(0,0,512,256,bg)
   for(let y of [7,70,85,248])rect(12,y,488,2,fg)
   label(name,256,42,461,46,fg,[1,3,4,5].includes(i)?'Georgia':'Arial')
   for(let j=0;j<3;j++){
    let x=(.5+j)*170
    if(j)rect(170*j,96,1,138,fg)
    oval(x,153,68,36,'#130c054c')
    oval(x,146,66,35,fg);oval(x,146,61,30,'#ede1be')
    if(i===0&&!j){
     oval(x,146,57,21,'#cd8437',-.23);oval(x,144,62,10,'#a33513',-.23)
     c.strokeStyle='#ffc52c';c.lineWidth=4;c.beginPath()
     for(let t=-46;t<47;t++)c.lineTo(x+t,143-t*.23+4*sin(t*.32))
     c.stroke()
    }else if(i===0&&j===1){
     for(let s of [-1,1]){
      oval(x+s*21,144,27,21,'#a8541c',-s*.53);oval(x+s*21,144,16,10,fg,-s*.53)
      oval(x,144,41,6,'#b05c22',s*.58)
     }
    }else if(i===0||i===6&&j!==2){
     oval(x,142,28,33,i?'#804514':'#dfa622')
     rect(x-27,112,54,9,'#fff9dc')
     rect(x-22,126,44,21,'#eed6a1')
     oval(x,136,8,8,bg)
    }else if(i===4){
     for(let s=0;s<13;s++){
       const u=x+(rnd()-.5)*85,v=124+rnd()*27
       c.strokeStyle='#425f28';c.lineWidth=2;c.beginPath();c.moveTo(x,173);c.lineTo(u,v);c.stroke()
       oval(u+1,v+12,5,12,'#649135',.56)
       oval(u,v,8,10,['#dd3e53','#f2d8ad','#679e31'][j],(u-x)*.017)
       oval(u-2,v-3,4,6,['#ffaba0','#ffcd43','#8fbf37'][j])
     }
    }else if(i===6){
     for(let s=-1;s<=1;s++){
       const u=x+s*30,v=142+(s%2)*9
       oval(u,v,23,15,'#8b4118');oval(u,v-4,23,14,'#bf7032')
       oval(u,v-5,7,5,'#703811');oval(u,v-4,5,3,'#e7d8ad')
       for(let n=0;n<17;n++)oval(u+14*cos(n*7.4),v-4+9*sin(n*7.4),1.5,.8,'#ffe9a6')
     }
    }else if(i===3||i===1){
     for(let t=0;t<6;t++){
      let X=x-29+(t%3)*28,Y=142-(t%2)*16+23*(t>>2)
      oval(X,Y,13,16,['#b83c20','#bfc86c','#e99325'][(j+t)%3])
      oval(X-5,Y-6,4,5,'#ffffff68');oval(X+4,Y-16,9,4,'#48723b',-.76)
     }
    }else if(i===5||i===7){
     for(let t=-1;t<2;t++){
      let X=x+t*26
      oval(X,140,14,39,t?'#c27939':'#de9750',.44)
      for(let l=-2;l<3;l++)oval(X-l*4,139+8*l,9,2,'#f6cb80',.18)
     }
    }else if(i===2){
     // Layered rice, lettuce, tomato, charred pieces, pita and white sauce.
     // Static menu artwork, computed once on the first actual cart tile.
     const palette=['#ae7343','#893410','#da7c1d','#ffcd54','#fff2ad','#fee68b','#4e682c','#aec550','#e03212']
     for(let t=0;t<650;t++){
      const o=rnd()*PI*2,s=Math.sqrt(rnd()),u=s*cos(o),v=s*sin(o)
      const piece=u>.38?6:v>.35?0:3
      oval(x+53*u,145+25*v,2+rnd()*3,1+rnd()*2,palette[piece+Math.floor(rnd()*3)],o)
     }
     if(!j)for(let t=-1;t<=1;t++){
       const y=145+t*t*3
       oval(x+t*26,y,13,14,'#57230f')
       for(let n=0;n<82;n++){
         const u=rnd()*PI*2,s=rnd()*12
         oval(x+t*26+s*cos(u),y+s*sin(u),1.5,1.1,rnd()<.45?'#b96924':'#692b10')
       }
     }
     if(j===1){
      oval(x-2,157,49,16,'#a05b29',-.23);oval(x-3,153,49,14,'#fadc92',-.23)
      for(let n=0;n<25;n++)oval(x+rnd()*67-37,148+rnd()*9,2+rnd()*3,1,'#a4653382',-.23)
     }else{
      c.strokeStyle='#fff5d7';c.lineWidth=2;c.beginPath()
      for(let t=-34;t<=38;t++)c.lineTo(x+t,144+11*sin(t*.49))
      c.stroke()
     }
    }else{
     for(let t=0;t<240;t++){
      let off=rnd()*PI*2,r=Math.sqrt(rnd())
      oval(x+54*r*cos(off),144+26*r*sin(off),3,2,['#784124','#985333','#eeb038','#628339','#f5d18e'][Math.floor(rnd()*5)],off)
     }
     for(let t=0;t<8;t++)oval(x+(t-4)*10,144,2,22,'#fff4ca',.36)
    }
    const framed=i===2||i===0
    if(framed){
      const price=(i===0?[4,4,3]:[9,8,11])[j]
      oval(x+53,116,23,22,'#24150885')
      oval(x+52,114,22,21,'#fff1b0')
      oval(x+52,114,20,19,'#b62d12')
      label('$'+price,x+52,114,34,20,'#fff7df')
    }
    label([a,b,d][j],x,212,145,framed?28:22,'#fff9e7')
    rect(x-56,233,112,2,fg)
   }
   // Printed vinyl edges, wrinkles, fasteners and scuffed laminate.
   const gloss=c.createLinearGradient(70,0,391,194)
   gloss.addColorStop(0,'#33150422');gloss.addColorStop(.38,'#fff1cd25');gloss.addColorStop(.41,'#1d0d050c');gloss.addColorStop(1,'#ffcf930a')
   rect(0,0,512,256,gloss)
   for(let t=0;t<480;t++){
     const u=3+rnd()*499,v=rnd()*247
     rect(u,v,.7+rnd()*3,rnd()*1.3+.5,t%2?'#33170638':'#fff7e950')
   }
   for(const u of [8,504])for(const v of [12,65,94,240]){
     oval(u,v,3.8,3.8,'#272821');oval(u+.5,v-.7,2.2,2.2,'#c6c6b8')
   }
   c.restore()
  }
  c.save();c.translate(0,1024)
  // Loose-letter market boards, printed service stickers and stall signage.
  const tags=[['Honeycrisp','$3 / lb'],['Pears','$4 / lb'],['Peaches','$5 / lb'],['Tulips','$12'],['Bouquet','$18'],['Garden herbs','$4'],['Sourdough','$8'],['Rye loaf','$7'],['Baguette','$4']]
  for(let i=0;i<9;i++){
   const x=i%3*160,y=Math.floor(i/3)*84
   rect(x,y,160,84,'#182320');rect(x+5,y+5,150,74,'#dad5b7');rect(x+6,y+6,148,72,'#19221f')
   label(tags[i][0],x+80,y+26,135,23,'#fff2ca','Georgia')
   label(tags[i][1],x+80,y+56,136,25,'#ffd868','Georgia')
   for(let j=0;j<190;j++)rect(x+6+rnd()*147,y+6+rnd()*70,rnd()*3,rnd()*2,'#aba3944f')
  }
  rect(480,0,121,143,'#e0ebea');rect(483,3,115,137,'#1f5373');rect(486,6,109,131,'#f8f8ee')
  label('NYC Health',541,19,101,16,'#163e58');label('A',541,79,106,115,'#195887')
  label('FOOD CART',541,126,107,13,'#163e58')
  rect(604,0,158,144,'#f2e8c9');rect(607,3,152,138,'#20655d');rect(610,6,146,132,'#f0ebd3')
  label('MOBILE FOOD',683,21,139,17,'#184c45');label('VENDING',683,43,134,19,'#184c45')
  rect(615,60,136,48,'#eebd3d');label('PERMIT',683,85,125,27,'#152122')
  for(let i=0;i<44;i++)rect(624+i*2.7,113,1+rnd()*1.2,18,'#161619')
  rect(480,144,282,112,'#174869');rect(482,146,278,108,'#efe7d7')
  label('ICE COLD',621,169,265,31,'#b22416')
  for(let i=0;i<9;i++){
   const x=491+29*i
   rect(x,199,25,47,['#af2312','#184274','#007758'][i%3]);rect(x,196,25,4,'#9eacac')
   oval(x+11,221,9,14,'#f2e7cd',.38);oval(x+11,221,7,10,i%3?'#2c5968':'#ce3318',.38);rect(x+19,201,2,33,'#ffffff71')
  }
  for(let i=0;i<3;i++){
    const bg=['#a51913','#ac2920','#155639'][i],fg=['#ffd73d','#fff8dc','#f5de7c'][i]
    rect(762,84*i,262,84,bg);rect(767,84*i+5,252,74,fg);rect(769,84*i+7,248,70,bg)
    label(['CHICKEN  •  GYRO  •  FALAFEL','GYRO KING','CHICKEN & RICE'][i],893,84*i+34,237,33,fg)
    label('HOT SAUCE   •   WHITE SAUCE',893,84*i+62,230,13,'#fff6de')
  }
  c.restore()
  // The bottom of this same sheet serves the umbrella cloth and
  // food trays. Each impression is drawn once, never during a frame.
  c.save();c.translate(0,1280)
  rect(0,0,224,144,'#fffcf0')
  for(let i=0;i<92;i++){
    rect(rnd()*224,0,rnd()*3,144,'#8754270f')
    rect(0,rnd()*144,224,1,'#1e14120b')
  }
  for(const x of [9,214]){
    rect(x,0,2,144,'#72230955');rect(x+2,0,1,144,'#fff')
    for(let i=0;i<21;i++)rect(x-1,i*7,1,4,'#6226127b')
  }
  const flaps=[
   ['NEW YORK','#ecb012','#142b54'],['HOT DOGS','#1a497e','#fff3cf'],
   ['HALAL','#b42417','#fff3cd'],['CHICKEN  •  GYRO','#ffc81f','#941815'],
   ['ITALIAN ICES','#d7482b','#fffbde'],['LEMON  •  CHERRY','#15547c','#fcdb90'],
   ['FRESH COFFEE','#133747','#fef0cc'],['BAGELS','#e9bf83','#4c261c']
  ]
  for(let i=0;i<8;i++){
    const [copy,bg,fg]=flaps[i],x=224+i%4*200,y=(i>>2)*72
    rect(x,y,200,72,bg)
    rect(x,y+5,200,2,'#1f161444');rect(x,y+62,200,4,fg)
    label(copy,x+100,y+34,175,33,fg)
    for(let j=0;j<490;j++){
      const u=x+rnd()*198,v=y+rnd()*69
      rect(u,v,rnd()*2,rnd()*3,j%3?'#39160e24':'#fff8eb48')
    }
  }
  // Cooked grains and salad in a rectangular steam pan.
  rect(0,149,249,107,'#bc7727')
  const bits=['#854324','#b76427','#5c2b14','#da9933','#ffde7a','#fff3be','#d0b553','#7e9231','#56913a']
  for(let j=0;j<1880;j++){
    const x=rnd()*248,y=150+rnd()*104,n=x>150+16*cos(y*.12)?6:x<80+9*sin(y*.09)?0:3
    oval(x,y,1+rnd()*5,1+rnd()*2,bits[n+(rnd()*3|0)],rnd()*3)
  }
  for(let i=0;i<12;i++)oval(181+rnd()*51,161+rnd()*77,9,5,'#d03619',rnd()*3)
  rect(251,149,226,107,'#4e3420')
  for(let x=252;x<474;x+=11)rect(x,151,4,104,'#181413')
  for(let i=0;i<220;i++){
    const x=255+rnd()*210,y=154+rnd()*95
    const a=rnd()*3
    oval(x,y,11,5,'#301710',a)
    oval(x,y-2,10,4,['#8a4318','#c5802b','#93391a','#582209'][i%4],a)
    oval(x,y-4,6,1.5,'#ffd8a555',a)
  }
  for(let i=0;i<2;i++){
    const x=479+i*133
    rect(x,149,131,105,'#f7dd92')
    rect(x+4,153,123,97,i?'#b0321c':'#0c4552')
    label(i?'PICK UP':'ORDER',x+65,178,107,25,'#ffefbe')
    label('HERE',x+65,208,107,28,'#ffefbe')
    label('▼',x+65,235,45,15,'#fff')
  }
  rect(746,149,278,107,'#dfab32')
  rect(746,153,278,99,'#fff1c1')
  rect(746,157,278,91,'#a7241d')
  label('PLATTERS',885,185,243,34,'#ffc635')
  label('with rice, salad & pita',885,223,232,20,'#fffaea')
  c.restore()
}
if(typeof window==='undefined'){
 self.CitySheetPainter=cartSheet
 return
}
function materials(k,printed){
 const T=k.T
 const map=printed||k.tex(1024,atlasH,c=>cartSheet(k,c),true)
 const ao=k.tex(64,64,c=>{
  let g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#140f0adb');g.addColorStop(.55,'#15120ca4');g.addColorStop(1,'#14110c00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const steel=new T.MeshStandardMaterial({color:0xadb8bc,roughness:.305,metalness:.59})
 steel.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    // A brushed skin on the stainless body. Anchor scratches to the
    // cart and fade out the microstructure before it starts shimmering.
    vec3 steelP=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
    float closeUp=1.-smoothstep(3.,11.,length(vViewPosition));
    vec3 grit=floor(steelP*vec3(17.,205.,17.));
    grit=fract(grit*.1031);
    grit+=dot(grit,grit.yzx+33.33);
    float scratch=(fract((grit.x+grit.y)*grit.z)-.5)*closeUp;
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float y=ray.y+scratch*.024;
    float street=smoothstep(-.12,.21,y);
    float facade=sin(ray.x*19.+ray.z*4.)*.15+sin(ray.z*11.-ray.x*7.)*.09;
    float sky=smoothstep(.11,.36,y-.13-facade);
    float awning=1.-smoothstep(.09,.24,abs(y+.04+facade*.25));
    vec3 tint=mix(vec3(.041,.031,.025),vec3(.102,.13,.149),street);
    tint+=sky*vec3(.112,.149,.19)+awning*vec3(.08,.023,.002);
    float grain=clamp(.94+scratch*.29+facade*.24,.63,1.25);
    outgoingLight=(outgoingLight+tint)*grain;
    #include <opaque_fragment>
  `)
 }
 const shade=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity:.62})
 const menu=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.77,emissiveMap:map,emissive:0x686868})
 const glass=new T.MeshStandardMaterial({color:0xbedce3,transparent:true,opacity:.164,roughness:.14,depthWrite:false})
 // UVs above 3 are reserved for the faint, moving vapour over a hot
 // griddle. It shares the existing glass batch and global scene clock.
 if(!k.eco)glass.onBeforeCompile=s=>{
  s.uniforms.grillClock=k.time||{value:0}
  s.vertexShader='varying vec2 grillUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grillUV=uv;')
  s.fragmentShader='varying vec2 grillUV; uniform float grillClock;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(grillUV.x>3.){
      float t=grillClock*.91,v=grillUV.y;
      float u=grillUV.x-4.5+sin(6.*v-1.1*t)*v*.153;
      float w=sin(23.*u+8.*v-t)+sin(39.*u-8.*v+t)*.63+sin(7.*u+15.*v-2.*t)*.45;
      float alpha=smoothstep(0.,.14,v)*(1.-smoothstep(.14,.95,v))*(1.-smoothstep(.13,.42,abs(u)));
      diffuseColor.a=(.015+.066*smoothstep(-.94,1.8,w))*alpha;
      outgoingLight=vec3(.79,.77,.73);
    }
    #include <opaque_fragment>
  `)
 }
 const fiber=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.95})
 return {menu,shade,steel,glass,fiber}
}
// Counter interactions are for the two surveyed bookmarks. Other carts
// retain their existing display cases, staff and collision footprints.
function kitchen(x,z){
 return x===-666.5&&z===-5996?'franks':x===-1673&&z===-5654.5?'park-coffee':null
}
const passY=1.071,passTop=.013,passZ=.782,backZ=.255
function passSpec(id){
 return id==='franks'?{at:.047,half:.151,wait:4.25,accent:0xa5311d,hot:true}:
   {at:.244,half:.085,wait:3.85,accent:0x194759,hot:false}
}
function build(k,mat,site){
 const [X,Z,a,id,offset,seed]=site,T=k.T,r=k.rng(seed+id*12317+29)
 const {box:b,rod:R,group:G,plane:f}=k,{steel,shade,glass}=mat,market=id>=3&&id<=5
 const counter=kitchen(X,Z),pass=counter&&passSpec(counter)
 const fast=k.eco,px=new T.PlaneGeometry(),M=new T.Matrix4(),point=new T.Vector3(),sph=new T.SphereGeometry(1,fast?5:6,4)
 const slope=(x,z)=>k.height?k.height(X+cos(a)*x+sin(a)*z,Z+cos(a)*z-sin(a)*x)-k.height(X,Z):0
 const C=(x,y,z,w,h,d,col)=>k.add(sph,col,M.makeScale(w,h,d).setPosition(x,y,z))
 const rod=(x,y,z,X,Y,Z,w,col=steel)=>R(x,y,z,X,Y,Z,w,col,6)
 // Open struts end inside their joining collars and the outer rim.
 const rib=new T.CylinderGeometry(1,1,1,5,1,true),upAxis=new T.Vector3(0,1,0),q=new T.Quaternion()
 function strut(x,y,z,X,Y,Z,w,col){
   const end=point.set(X-x,Y-y,Z-z),length=end.length()
   q.setFromUnitVectors(upAxis,end.normalize())
   k.add(rib,col,M.makeRotationFromQuaternion(q).scale(point.set(w,length,w)).setPosition((x+X)/2,(y+Y)/2,(z+Z)/2))
 }
 function pattern(g,U,V,W,H){
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,(U+W*uv.getX(i))/1024,1-(V+H*(1-uv.getY(i)))/atlasH)
   return g
 }
 function turn(n,...rows){
   return new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),n)
 }
 function vapour(x,y,z){
   if(fast)return
   const g=new T.PlaneGeometry(.54,.56)
   for(let i=0;i<4;i++)g.attributes.uv.setX(i,4+g.attributes.uv.getX(i))
   k.add(g,glass,M.makeTranslation(x,y+.277,z))
 }
 function label(x,y,z,w,h,U,V,W,H,back=false){
  const u=(U+1)/1024,v=1-(V+1)/atlasH,s=(U+W-1)/1024,t=1-(V+H-1)/atlasH,uv=px.attributes.uv
  uv.setXY(0,u,v);uv.setXY(1,s,v);uv.setXY(2,u,t);uv.setXY(3,s,t)
  k.add(px,mat.menu,M.makeScale(back?-w:w,h,back?-1:1).setPosition(x,y,z))
 }
 function sign(x,y,z,w,h,top=true,back=false){
  label(x,y,z,w,h,(id%2)*512,(id>>1)*256+(top?0:80),512,top?77:174,back)
 }
 function contact(x,z,w,d){
  let g=new T.PlaneGeometry(w,d,2,2),p=g.attributes.position
  g.rotateX(-PI/2)
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i)
   let dx=point.x+x,dz=point.z+z
   p.setY(i,.019+slope(dx,dz))
  }
  k.add(g,shade,M.makeTranslation(x,0,z))
 }
 function umbrella(sx=1,up=0){
  const compact=sx<1
  const fabric=id===2?1:id===1?2:id===6?3:0
  const colors=[[0xffb60f,0x214e9e],[0xc72910,0xfbb515],[0xe34825,0x185da5],[0x16455d,0xe9b669]][fabric]
  const g=new T.BufferGeometry(),pts=[],cols=[],uv=[],index=[],color=new T.Color()
  const rx=1.13*sx,rz=.985*(compact?.87:1),segments=fast?3:4
  for(let j=0;j<8;j++){
   const idx=j%2,tag=fabric*2+idx
   // Separate the skirt normals at the hem to keep the printed
   // scallops legible underneath the roof and from across the street.
   for(let layer=0;layer<4;layer++){
    const skirt=layer%2,inside=layer>=2
    const first=pts.length/3,n=skirt?2:3
    for(let i=0;i<=segments;i++){
     const f=i/segments,angle=(j+f)*PI/4,v=sin(PI*f)
     const turn=1-.035*v
     for(let h=0;h<n;h++){
      const radius=skirt||h===2?1:h===1?.565:.021
      const y=skirt&&h?2.107-.035*v:radius===1?2.235+.008*v:h===1?2.49+.022*v:2.628
      pts.push(rx*radius*sin(angle)*turn,y+up,rz*radius*cos(angle)*turn)
      // The lining has its own inward normals and undecorated cloth,
      // so nothing reads backwards from underneath the awning.
      const print=skirt&&!inside
      color.set(print?0xffffff:colors[idx])
      const t=(.82+.18*v+.06*sin(8.5*f+j)*v)*(inside?.72:1)
      cols.push(color.r*t,color.g*t,color.b*t)
      const u=print?227+tag%4*200+194*f:4+216*f,V=print?3+(tag>>2)*72+66*h:3+h*68
      uv.push(u/1024,1-(1280+V)/atlasH)
     }
    }
    for(let i=0;i<segments;i++)for(let h=0;h<n-1;h++){
     const a=first+i*n+h
     if(inside)index.push(a,a+n,a+1,a+n,a+n+1,a+1)
     else index.push(a,a+1,a+n,a+n,a+1,a+n+1)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  k.add(g,mat.fiber)
  rod(0,compact?2.32:.79,0,0,2.664+up,0,.021,iron)
  rod(0,2.612+up,0,0,2.656+up,0,.048,steel)
  if(fast)return
  rod(0,2.178+up,0,0,2.224+up,0,.046,steel)
  for(let j=0;j<8;j++){
   const t=j*PI/4,dx=sin(t)*rx,dz=cos(t)*rz
   strut(0,2.196+up,0,dx*.565,2.482+up,dz*.565,.008,iron)
   strut(dx*.565,2.482+up,dz*.565,dx,2.23+up,dz,.008,steel)
  }
 }
 function wheel(x,z,radius){
  if(!fast)contact(x,z,radius*1.87,.237)
  G(0,slope(x,z),0,0,()=>{
  const s=z>0?1:-1,edge=z+s*.052
  R(x,radius,z-.049,x,radius,z+.049,radius,black,16)
  R(x,radius,edge,x,radius,edge+s*.033,radius*.73,steel,14)
  R(x,radius,edge+s*.035,x,radius,edge+s*.047,radius*.31,iron,10)
  if(!fast)for(let t=0;t<6;t++){
   const ang=t*PI/3
   b(x+radius*.5*sin(ang),radius+radius*.5*cos(ang),edge+s*.034,.021,.059,.013,0x535b61,0,0,-ang)
  }
  })
 }
 const bottle=turn(fast?5:7,[.031,0],[.036,.011],[.036,.145],[.021,.17],[.009,.188],[.002,.22])
 function bottles(x,y,z,n){
  const sauces=id===2?[0x972311,0xeae3d3,0x983919,white]:
    id===7?[0xb34f28,0xe4ce98,0x6b8738,0x9f501a]:[red,yellow,white,0x4f8c67]
  for(let j=0;j<n;j++){
   const X=x+j*.088,col=sauces[j%4]
   k.add(bottle,col,M.makeTranslation(X,y,z))
   strut(X,y+.169,z,X,y+.185,z,.026,white)
   if(!fast){
     strut(X,y+.061,z,X,y+.124,z,.037,id===2?j%2?0x20744f:0x9e301f:j===1?0xf9db88:0xf4e8d1)
     b(X,y+.094,z+.037,.037,.036,.005,id===2?white:j===2?blue:col)
   }
  }
 }
 // One tapered, uneven roast. Rolls and shaved sides share the ordinary
 // matte vertex-color batch, including dark edges and cut faces.
 function roast(){
  const g=new T.BufferGeometry(),pts=[],cols=[],faces=[],color=new T.Color()
  const slices=fast?9:13,bands=fast?13:23
  for(let j=0;j<=bands;j++){
   const t=j/bands,diam=.093+t*.057
   for(let i=0;i<slices;i++){
    const ang=i*2*PI/slices,v=(j===0||j===bands) ? .028 : (diam+.017*r()-.014*(j%2))
    const dx=Math.min(v*sin(ang),.094+.009*r()),dz=Math.max(v*cos(ang),-.095)
    pts.push(.78+dx,1.179+.617*t+.012*sin(2*ang+t*4)+r()*.007,.607+dz)
    const tone=.51+r()*.85
    color.set(dx>.093?0xc28153:j%2?0x612708:0xb35f27)
    cols.push(color.r*tone,color.g*tone,color.b*tone)
    if(j){
      const p=j*slices+i,q=j*slices+(i+1)%slices
      faces.push(p-slices,q-slices,p,p,q-slices,q)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.setIndex(faces);g.computeVertexNormals()
  k.add(g,k.pigments)
 }
 // The service opening stays clear above the center of the counter.
 // Everything below, including the urn, fits inside the existing trolley.
 // Vertex tones pick up the cool sky, dark counter and warm umbrella
 // around small rounded edges. No additional material or texture.
 function rolled(x,y,z,n,profile,polish=false){
   const lathe=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),n)
   const rgb=[],c=new T.Color()
   for(let i=0;i<=n;i++){
     const a=2*PI*i/n
     const sheen=polish?.76+.14*cos(a*3-.705)+.44*Math.max(0,cos(a*5+.49))**9+.27*Math.max(0,cos(a*3-.89))**12:1
     for(const [,h,tint] of profile){
       c.set(tint).multiplyScalar(sheen)
       rgb.push(c.r,c.g,c.b)
     }
   }
   lathe.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   k.add(lathe,k.pigments,M.makeTranslation(x,y,z))
 }
 function sleeves(x,y,z,count){
   const h=.104+.012*count,navy=0x143f75
   const tiers=[[.029,0,white],[.032,.003,0xc7baa2],[.033,.007,navy],
     [.033,.012,0xe8c685],[.034,.015,0xe8c685],[.034,.017,navy],[.041,.086,blue],
     [.041,.088,white],[.041,.093,white],[.042,.095,navy]]
   for(let i=0;i<count;i++){
     const v=.1+.012*i
     tiers.push([.044,v,blue],[.046,v+.002,white],[.046,v+.006,white],[.043,v+.007,navy])
   }
   tiers.push([.044,h,white],[.04,h+.001,0xffebcb],[.037,h-.031,0xc6af8c],[0,h-.056,0x856e50])
   rolled(x,y,z,fast?10:14,tiers)
   for(let j=-2;j<=2;j++){
     const a=j*.215
     b(x+.038*sin(a),y+.032,z+.038*cos(a),.006,.017+(.016-.006*Math.abs(j)),.004,0xffcb59,a,-.116)
     b(x+.040*sin(a),y+.073,z+.04*cos(a),.006,.004,.004,white,a,-.116)
   }
 }
 function seltzer(i,x){
   const col=[0x9f2916,0x2056a4,0x25734c,0xec861f,0xb7351c][i],n=fast?8:12
   const ice=0xbed4dc
   rolled(x,1.224,.469,n,[[.031,0,iron],[.035,.004,0xc1c6bc],[.037,.009,col],[.037,.112,col],
     [.032,.119,col],[.032,.122,0xd0d2c9],[.033,.125,0xcecab6],[.03,.125,grey],[.028,.123,0x878f8e],[0,.123,0x929e9d]])
   b(x,1.348,.472,.011,.004,.023,iron)
   b(x+.002,1.351,.47,.007,.002,.014,0xd2d5cb)
   // Small diagonal foil flashes, different on the citrus and cola cans.
   const angle=.71-i*.18
   for(let j=0;j<3;j++){
     b(x+.037*sin(angle),1.279+j*.009,.469+.037*cos(angle),.035,.004,.0018,
       j===1?0xf3b834:white,angle,0,i%2?.41:-.36)
   }
   if(i===4)return
   const u=x+.045
   rolled(u,1.22,.264,n,[[.031,0,0xadccd4],[.039,.007,0xc5e4e8],[.041,.024,ice],[.039,.045,ice],
     [.041,.047,blue],[.041,.1,0x4688b1],[.039,.103,white],[.039,.119,0xaac7cc],
     [.041,.123,ice],[.039,.136,0xb2d9e2],[.041,.15,ice],[.039,.156,0xd9e4e1],
     [.023,.17,0x9fbed3],[.018,.177,grey],[.02,.18,0x356693],[.021,.196,0x4075a4],[0,.197,blue]])
   b(u,1.296,.305,.032,.008,.002,0xe5ece3,.02,0,.14)
 }
 function toppings(x,y,z,n){
   const sauces=[0xae271a,0xe4a516,0xf2e7c3,0x476e47]
   for(let j=0;j<n;j++){
     const X=x+j*.092,col=sauces[j]
     rolled(X,y,z,fast?9:13,[[.03,0,iron],[.035,.003,col],[.036,.019,col],[.036,.052,col],
       [.0365,.054,white],[.0365,.06,col],[.0365,.114,col],[.0365,.122,white],
       [.036,.124,col],[.036,.146,col],[.033,.151,col],[.022,.165,col],
       [.023,.166,0xe8e0ce],[.023,.181,white],[.012,.183,col],[.004,.215,col],[.004,.22,0x66301b]])
     b(X,y+.085,z+.036,.04,.018,.004,j===2?0x244e72:white,0,0,.11)
     b(X,y+.103,z+.036,.02,.004,.003,j===2?0x244e72:white)
     b(X,y+.065,z+.036,.017,.003,.003,j===2?0x244e72:white)
   }
 }
 function servingRail(){
   const {at:x,half,accent,hot}=pass
   // The metal pan is folded back on itself at the front. A low
   // enamel apron leaves the printed food menu underneath in view.
   b(.09,.943,.795,1.132,.02,.245,0x929a9b)
   b(.09,.931,.907,1.134,.008,.026,0x434c4d)
   b(.09,.954,.918,1.135,.03,.014,accent)
   b(.09,.942,.926,1.115,.003,.002,0xf7d389)
   b(.09,.968,.92,1.14,.006,.013,0xdaddcf)
   for(const edge of [-.461,-.207,.085,.405,.642]){
     rod(edge,.955,.926,edge,.955,.93,.0045,grey)
     b(edge,.955,.9306,.004,.001,.001,iron,-.15)
   }
   for(let j of [-.466,.646]){
     b(j,.964,.803,.009,.021,.204,0x6e7673)
     strut(j,.754,.703,j,.93,.901,.0095,iron)
     rod(j,.954,.89,j,1.011,.89,.006)
   }
   // Slender rolled bar and collars in front of the squeezers/cups.
   R(-.464,1.012,.89,-.075,1.012,.89,.0056,0xbec2bb,8)
   rod(-.075,.954,.89,-.075,1.013,.89,.006,iron)
   for(let j of [-.464,-.075])b(j,.982,.89,.005,.022,.014,0xcab68f)
   // A square dispenser with a dark slot, folded corners, stacked
   // tissues and a single raised paper lee edge. No floating tissues.
   const n=.546
   b(n,.967,.785,.151,.028,.129,iron)
   b(n,1.049,.785,.156,.16,.132,0xafb8b4)
   b(n,1.129,.785,.151,.012,.13,0xd0d2c7)
   b(n,1.136,.785,.145,.004,.119,0x8d9896)
   b(n,1.08,.854,.132,.037,.008,0x494b47)
   for(let i=0;i<4;i++)b(n+.001*i,1.076+i*.003,.86+i*.002,.117-i*.002,.002,.01,0xbcb9ab)
   b(n,1.065,.875,.111,.056,.003,0xf4e9d3,.02,-.285,.031)
   b(n,1.034,.883,.11,.01,.003,0xd4cbb5,.02,-.53,.031)
   for(const sign of [-1,1]){
     b(n+sign*.074,1.05,.852,.004,.158,.004,0xe4e8d9)
     b(n+sign*.058,.993,.854,.006,.006,.004,0x58605f)
   }
   // Inset serving bed with polished outer channels and dark runners.
   // Thin rails and end rivets sit below the travelling board.
   const w=half+.012
   b(x,1.026,.384,w*2-.021,.066,.567,iron)
   b(x,1.028,.043,.065,.071,.165,iron)
   rod(x-.043,1.062,-.005,x+.043,1.062,-.005,.013,steel)
   b(x,1.006,.787,w*2-.021,.106,.125,iron)
   b(x,passY-.006,.493,w*2,.012,.786,0x687579)
   b(x,passY-.025,.88,w*2,.033,.012,accent)
   b(x,passY-.025,.887,w,.002,.003,0xf9d48d)
   for(let s of [-1,1]){
     b(x+s*(half+.007),passY+.006,.493,.009,.018,.786,iron)
     b(x+s*(half+.007),passY+.015,.493,.011,.0038,.786,0xd3d6d0)
     b(x+s*(half-.018),passY-.024,.888,.008,.009,.005,grey)
     b(x+s*(half-.024),passY+.0002,.493,.009,.0007,.78,0x263337)
     b(x+s*(half-.017),passY+.0002,.493,.002,.0007,.78,0xb8bdb2)
   }
   const hinge=hot?.15:-.072
   for(let z of [.165,.329]){
     b(x+hinge,1.078,z,.012,.041,.036,0x687473)
     rod(x+hinge,1.096,z-.022,x+hinge,1.096,z+.022,.0068,iron)
   }
   if(hot)toppings(-.425,.953,.795,4)
 }
 function breakfastUrn(){
   const x=.62,z=.358,n=fast?16:28
   b(x,1.073,z,.422,.166,.403,black)
   b(x,1.145,z,.435,.018,.426,0x596365)
   b(x,1.093,.564,.322,.083,.01,iron)
   b(x,1.093,.57,.213,.046,.007,0x281f1d)
   for(let i=0;i<5;i++)b(x-.084+i*.042,1.093,.576,.021,.027,.006,i===1?0xbd4d24:0x475052)
   rolled(x,1.153,z,n,[[.18,0,iron],[.202,.009,0x657173],[.204,.02,0xe1dbcb],
     [.204,.026,0xa6ada8],[.2,.033,0x85918d],[.2,.048,0x657276],[.2,.101,0x788181],
     [.2,.138,0x515355],[.2,.183,0x6e7371],[.2,.264,0x969e9e],[.2,.317,0xadbaba],
     [.2,.322,0x8d9ba0],[.2,.401,0xb8c1c0],[.2,.415,0xdee1d6],[.2,.425,0x9ea9ab],
     [.207,.429,iron],[.212,.438,0x434746],[.212,.458,0x202628],[.204,.462,0x7e888b],
     [.195,.467,0xb5bcb4],[.028,.481,grey],[0,.48,grey]],true)
   rolled(x,1.629,z,12,[[.025,0,iron],[.021,.014,black],[.04,.026,iron],[.038,.039,black],[0,.04,iron]])
   // Sight glass and its scale, rolled lugs, collar and bent tap.
   b(x,1.401,.556,.057,.266,.026,iron)
   b(x,1.407,.571,.022,.234,.008,0xd3c49b)
   b(x,1.366,.577,.016,.139,.004,0x66411e)
   b(x-.003,1.407,.58,.003,.224,.002,0xd8d1af)
   for(let j=-4;j<=4;j++)b(x+.016,1.406+.023*j,.573,j%2?.009:.016,.003,.005,0xaeb7ac)
   for(let j of [1.267,1.546])b(x,j,.566,.061,.022,.036,0xb2b8b0)
   for(let s of [-1,1]){
     for(let j of [1.47,1.54])b(x+.214*s,j,z,.055,.024,.029,0x717979)
     b(x+.232*s,1.503,z,.022,.096,.034,iron)
   }
   R(x,1.224,.55,x,1.224,.586,.041,0x343b3c,14)
   R(x,1.224,.579,x,1.224,.643,.022,0xbfb192,12)
   R(x,1.224,.643,x,1.149,.643,.017,0xac9b7f,12)
   R(x,1.166,.643,x,1.144,.643,.021,0x41423f,12)
   R(x,1.219,.634,x,1.273,.634,.016,black,12)
   b(x,1.287,.654,.043,.064,.016,0x9f3325,0,.52)
   b(x,1.316,.673,.053,.016,.021,red)
   b(x,1.285,.661,.022,.013,.006,0xf3d8a5,0,.52)
   // Drip tray above the counter. Slots are separate, with a short
   // front rim, so the parts read even in the umbrella's shadow.
   b(x,1.007,.608,.237,.029,.13,iron)
   for(let j=-5;j<=5;j++)b(x+.018*j,1.023,.61,.01,.003,.109,0xa2aca9)
 }
 function pushcart(){
   const dual=id===0&&seed%3===1,accent=id===0?red:id===1?blue:0x194759
   if(dual)for(let s of [-1,1])G(s*.571,0,-.094,0,()=>{
     umbrella(.5,s*.025)
     rod(0,.976,0,0,2.353,0,.018,iron)
   })
   else G(id===6?-.093:.098,0,-.085,0,()=>umbrella())
   // Rolled edges, enamelled body stripe and the tow handle on the back.
   b(0,.909,.702,1.807,.046,.041,accent)
   b(0,.32,.69,1.786,.029,.027,accent)
   for(let s of [-1,1]){
     b(s*.936,.911,.171,.014,.047,.927,accent)
     strut(.688*s,.654,-.269,.688*s,.982,-.325,.014,steel)
   }
   rod(-.71,.982,-.325,.71,.982,-.325,.016,iron)
   // Three-sided sneeze guard with narrow channels, no canopy header
   // through the vendor. Front decal uses the same painted menu sheet.
   function shield(x,w,y,h,z,d){
     if(pass){
       b(x,y+.047,z+.5*d+.011,w-.007,.004,.003,0xe5cf8f)
       b(x,y+.034,z+.5*d+.011,w-.007,.003,.003,0x662f13)
       for(let i of [-1,1])b(x+i*(.5*w-.027),y+.026,z+.5*d+.012,.008,.008,.004,grey)
     }
     b(x,y,z,w,.037,d,steel)
     b(x,y+.018,z+d*.5,w,.066,.021,accent)
     const front=z+d*.5
     b(x,y+h/2,front,w-.012,h-.016,.007,glass)
     b(x,y+h,z,w,.019,d,steel)
     for(let s of [-1,1]){
       const a=x+s*(w*.5-.009)
       b(a,y+h/2,front,.017,h,.018,steel)
       b(a,y+h/2,z-.5*d,.016,h,.015,steel)
       b(a,y+h/2,z,.006,h-.019,d-.023,glass)
     }
     b(x,y+h,front,w,.028,.029,accent)
   }
   function cup(x,y,z,n,col){
     if(pass){sleeves(x,.953,z,n);return}
     const h=.09+.016*n
     rod(x,y,z,x,y+h,z,.042,col)
     strut(x,y+.027,z,x,y+.065,z,.0438,white)
     if(!fast)for(let j=1;j<n;j++)strut(x,y+.081+j*.016,z,x,y+.086+j*.016,z,.045,white)
     rod(x,y+h-.009,z,x,y+h+.002,z,.046,white)
     rod(x,y+h+.002,z,x,y+h+.005,z,.036,0x685646)
   }
   function boxSign(x,y,z,w,h){
     b(x,y,z,w+.022,h+.018,.027,steel)
     sign(x,y,z+.016,w,h)
   }
   if(id===0){
     // A hot box with a slotted roll rack, a hinged pan, and a row of
     // pretzels hung by one loop from narrow steel pegs above.
     const n=seed%2+4
     b(-.551,1.068,.346,.676,.161,.512,iron)
     shield(-.551,.676,1.143,.25,.346,.515)
     boxSign(-.551,1.401,.61,.649,.095)
     for(let i=0;i<n;i++){
       const x=-.552+(i-.5*(n-1))*.119
       C(x,1.199,.39,.053,.043,.135,i%2?0xe6a14a:0xeeb566)
       C(x,1.224,.39,.026,.023,.149,0x9d3112)
       if(!fast)for(let t=0;t<5;t++)b(x,1.243,.319+.035*t,.042,.01,.009,t%2?yellow:0xffca26,t%2?.61:-.61)
     }
     for(let i=0;i<2;i++){
       const x=pass?i?.286:-.166:-.061+i*.266
       const w=pass?i?.124:.074:.251
       b(x,1.032,.321,w,.083,.473,iron)
       b(x,1.078,.321,w+.005,.018,.476,steel)
       b(x,1.103,.321,.066,.046,.016,black)
     }
     if(!fast)vapour(pass?-.169:-.042,1.084,.39)
     for(let x of [-.86,-.258])rod(x,1.39,.41,x,1.855,.41,.011,steel)
     rod(-.865,1.852,.41,-.245,1.852,.41,.011,steel)
     // Browned dough twists, shaped around an open loop.
     const points=[[-.073,-.027],[-.02,.009],[.046,.078],[.092,.063],[.093,.009],[.045,-.046],[0,-.056],[-.059,-.034],[-.099,.018],[-.084,.073],[-.04,.072],[.021,.003],[.071,-.027]]
     const path=new T.CatmullRomCurve3(points.map(([x,y],j)=>new T.Vector3(x,y,.021*sin(.82*j))))
     const twist=new T.TubeGeometry(path,fast?14:24,.017,fast?4:5,false)
     for(let j=0;j<2;j++){
       let u=-.699+j*.287,v=1.71-j*.04
       strut(u,1.849,.41,u,v+.056,.452,.006,steel)
       rod(u,v+.055,.45,u,v+.056,.536,.006,iron)
       k.add(twist,j?0xc3641d:0xb85718,M.makeRotationZ(j?.29:-.18).setPosition(u+.042,v,.482))
       if(!fast)for(let i=1;i<12;i+=2){
         const p=path.getPoint(i/12)
         point.copy(p).applyMatrix4(M)
         b(point.x,point.y,point.z+.016,.01,.007,.006,white,i)
       }
     }
     // The cooler doubles as a small drinks display. Ice and bottled
     // water behind a bright line of cans, pull tabs toward the street.
     b(.627,1.09,.335,.516,.205,.475,seed%2?red:blue)
     b(.627,1.202,.335,.53,.02,.487,white)
     b(.627,1.217,.335,.491,.017,.45,0xb5d9e3)
     label(.627,1.093,.575,.47,.162,480,1168,282,112)
     for(let i=0;i<5;i++){
       const x=.434+.096*i
       if(pass){seltzer(i,x);continue}
       rod(x,1.22,.469,x,1.343,.469,.039,[red,blue,0x239352,0xe75c1b,red][i])
       rod(x,1.34,.469,x,1.352,.469,.041,steel)
       if(!fast){
         b(x,1.354,.47,.012,.005,.023,iron)
         b(x,1.283,.507,.032,.036,.003,white,.37)
       }
       if(i!==4){
         const u=x+.036
         rod(u,1.209,.268,u,1.392,.268,.046,0xc7e1e5)
         rod(u,1.26,.268,u,1.332,.268,.048,blue)
         rod(u,1.389,.268,u,1.424,.268,.022,0x3986a2)
       }
     }
   }else if(id===1){
     // Deep cold cabinet. One open row behind the safety glass, raised
     // insulated lid and the little folded paper cups on the counter.
     const colors=[0xb72a41,0xffda65,0xfdf2c1,0xa4d183,0xe28548,0xde9ba7]
     b(-.225,1.072,.345,1.26,.165,.534,accent)
     shield(-.225,1.254,1.15,.232,.345,.54)
     boxSign(-.227,1.381,.618,1.223,.096)
     const tub=turn(fast?6:10,[.124,0],[.14,.014],[.139,.051],[.147,.055],[.147,.069],[.129,.069])
     for(let t=0;t<4;t++){
       const x=-.686+t*.308
       k.add(tub,steel,M.makeTranslation(x,1.165,.359))
       C(x,1.23,.359,.137,.052,.137,colors[(t+seed)%6])
       if(!fast)for(let j=-1;j<=1;j++)C(x+.056*j,1.264,.36-.056*cos(j),.053,.03,.054,colors[(t+seed)%6])
     }
     // Flavour cards on the upper rail and paper spoon dispenser.
     const x=.671
     b(x,1.27,.326,.399,.551,.142,accent)
     for(let i=0;i<3;i++){
       b(x,1.088+.179*i,.398,.388,.169,.012,white)
       label(x,1.088+.179*i,.406,.369,.158,512+i*170,84,169,163)
     }
     for(let j=0;j<3;j++)cup(-.354+j*.106,.957,.792,3+(j+seed)%5,j%2?red:blue)
     rod(.068,.953,.79,.068,1.061,.79,.057,blue)
     for(let t=-2;t<=2;t++){
       const v=.068+t*.031
       strut(.068+t*.013,1.04,.79,v,1.178,.79,.007,white)
       C(v,1.182,.79,.013,.026,.007,t%2?yellow:white)
     }
     rod(-.363,1.32,.276,-.441,1.265,.367,.013,iron)
     C(-.441,1.265,.367,.045,.024,.045,steel)
   }else{
     // Two levels of bakery trays, a steel percolator with sight tube
     // and tap, nested cups and stirrers on the street-facing ledge.
     b(-.42,1.033,.344,.911,.089,.503,iron)
     shield(-.42,.912,1.073,.56,.344,.515)
     b(-.42,1.331,.346,.894,.022,.493,steel)
     boxSign(-.42,1.643,.61,.922,.105)
     const ring=new T.TorusGeometry(.057,.032,fast?4:pass?8:6,fast?7:pass?16:10).rotateX(-PI/2)
     for(let i=0;i<4;i++){
       const x=-.739+.211*i
       for(let j=0;j<(fast?1:2);j++){
         const y=1.133+j*.071
         k.add(ring,i%2?0xb9671d:0xda9037,M.makeTranslation(x,y,.454))
         if(!fast)for(let t=0;t<6;t++)b(x+.054*sin(t),y+.031,.454+.055*cos(t),.008,.006,.012,white,t)
       }
       for(let j=0;j<(fast?1:2);j++){
         const z=.474-j*.204
         if(pass)rolled(x,1.342,z,fast?8:13,[
           [.047,0,0x955930],[.055,.007,0xb7885a],[.062,.062,0xc9996f],[.062,.067,0x78441f],
           [.066,.069,0x804923],[.075,.083,(i+j)%2?0x713b19:0xc2772f],[.077,.096,(i+j)%2?0x985329:0xd69039],
           [.058,.115,(i+j)%2?0x81411d:0xf1b454],[.028,.128,(i+j)%2?0x6a2c13:0xc57024],[0,.127,0x71351e]])
         else{
         rod(x,1.346,z,x,1.422,z,.062,0xa56136)
         C(x,1.43,z,.077,.054,.074,(i+j)%2?0x763412:0xd99842)
         if(!fast)C(x,1.471,z+.008,.037,.016,.044,0x965128)
         }
       }
     }
     if(pass)breakfastUrn()
     else{
     b(.62,1.076,.358,.446,.174,.408,black)
     rod(.62,1.163,.358,.62,1.597,.358,.204,steel)
     rod(.62,1.597,.358,.62,1.635,.358,.22,iron)
     rod(.62,1.63,.358,.62,1.664,.358,.047,black)
     b(.62,1.403,.541,.08,.284,.031,iron)
     b(.62,1.416,.56,.027,.196,.01,0xc6975d)
     rod(.62,1.199,.511,.62,1.199,.646,.027,black)
     rod(.62,1.2,.643,.62,1.146,.643,.02,steel)
     b(.62,1.245,.617,.043,.078,.023,red)
     }
     for(let j=0;j<3;j++)cup(-.339+j*.115,.957,.798,[9,5,7][j],blue)
     const stir=pass?.032:.068
     rod(stir,.954,.787,stir,1.067,.787,.056,iron)
     for(let i=-3;i<4;i++)strut(stir+i*.009,1.032,.788,stir+i*.025,1.183-.014*cos(i*3),.79,.006,0xd49856)
     vapour(.64,1.636,.337)
   }
 }
 function truck(){
  let push=id<2||id===6,w=push?1.86:2.25,W=w*.5
  contact(0,.18,w+.98,1.94)
  for(let s of [-1,1]){
   wheel(-W+.346,.205+s*.446,.21)
   wheel(W-.332,.205+s*.45,.139)
   b(W-.334,.25,.205+s*.45,.086,.28,.071,iron)
  }
  b(0,.624,.197,w,.667,.918,steel)
  b(0,.331,.205,w+.03,.104,.953,iron)
  b(0,.961,.192,w+.046,.063,.996,steel)
  b(0,.915,.681,w+.045,.035,.04,iron)
  b(0,.641,.667,w-.203,.454,.038,black)
  sign(0,.656,.69,w-.22,.425,false)
  // Access panels, inspection decal, louvered grilles and rim strips.
  for(let s of [-1,1]){
   const x=s*(W-.089)
   b(x,.507,.68,.027,.211,.033,steel)
   G(s*(W+.013),.843,.175,s*PI/2,()=>{
    label(.259,0,.002,.096,.119,480,1024,121,143)
    label(.13,0,.002,.122,.111,604,1024,158,144)
   })
   if(!fast)for(let v of [-.196,.613]){
    b(s*(W+.007),.602,v,.034,.578,.032,steel)
    for(let y of [.37,.79])b(s*(W+.024),y,v,.012,.018,.018,iron)
   }
  }
  if(!fast)for(let j=-1;j<2;j++){
    const x=j*.44
    b(x,.386,.679,.429,.044,.039,steel)
    for(let n=0;n<6;n++)b(x-.151+n*.06,.386,.701,.042,.015,.007,iron)
  }
  for(let t of [-1,1]){
   b(t*(W-.039),.626,.677,.041,.596,.037,steel)
   b(t*(W-.292),.624,-.277,.43,.51,.041,0x535b61)
   b(t*(W-.292),.629,-.303,.41,.473,.02,steel)
   b(t*(W-.292),.789,-.326,.21,.026,.026,iron)
   if(!fast)for(let y=0;y<7;y++)b(t*(W+.005),(id===2?.594:.497)+y*(id===2?.028:.043),.196,.021,.014,.495,iron)
  }
  if(id===2)for(const s of [-1,1])G(s*(W+.021),.469,.176,s*PI/2,()=>{
    b(0,0,.001,.531,.196,.017,iron)
    label(0,0,.012,.519,.186,746,1429,278,107)
  })
  // Condiment rail, napkins, steaming wells, curbside drink bin.
  if(pass)servingRail()
  else{
   b(.023,.924,.805,.998,.058,.261,steel)
   b(.024,.975,.926,1,.083,.026,steel)
   if(id!==1&&id!==6)bottles(-.37,.955,.794,4)
   b(.285,1.07,.787,.177,.22,.134,0xd3d2c9)
   b(.285,1.14,.857,.149,.04,.011,grey)
   b(.285,1.109,.879,.127,.062,.026,white)
  }
  // Steam-table pans inset into a single counter. Leave two wells
  // uncovered at the grill so the foil lip and contents remain visible.
  const grill=id===2,grain=grill&&!fast?new T.IcosahedronGeometry(1):null
  if(!push)for(let j=0;j<3;j++){
   const px=-.207+j*.276
   b(px,1.013,.205,.265,.049,.464,0x535b61)
   b(px,1.043,.205,.248,.017,.441,steel)
   if(grill&&j!==2){
      const g=pattern(new T.PlaneGeometry(.225,.407),j?4:255,1433,j?238:211,96)
      k.add(g,mat.menu,M.makeRotationX(-PI/2).setPosition(px,1.054,.205))
      if(!fast)for(let n=0;n<8;n++){
        const u=px+(r()-.5)*.148,v=.054+r()*.3
        k.add(grain,j?[0xffbd48,0x81a24a,0xf0cd65,0xc92815][n%4]:n%3?0xbb6827:0x8d3917,M.makeScale(.038,.022,.028).setPosition(u,1.061,v))
      }
   }else{
     b(px,1.061,.205,.231,.019,.423,steel)
     b(px,1.093,.205,.074,.05,.021,black)
   }
  }
  if(push){
   pushcart()
  }else{
   // Hood return, warm lamps, food trays, vertical stacked spit and weather shield.
   const trim=[yellow,red,0x184c51,0x175a85][seed%4]
   b(0,2.184,.081,w+.067,.278,1.366,steel)
   b(0,2.21,.765,w+.084,.22,.04,trim)
   if(id===2){
    const mark=seed%3
    label(0,2.21,.79,1.438,.208,762,1024+mark*84,262,84)
    for(let s of [-1,1])label(s*.936,2.21,.79,.401,.208,480,1168,282,112)
    // Enamel fascia, polished edge rails and a pair of hanging tabs.
    b(0,2.338,.685,w+.018,.029,.162,trim)
    b(0,2.081,.763,w+.09,.029,.073,red)
    b(0,.938,.704,w+.04,.053,.067,trim)
    for(const side of [-1,1]){
      const x=.945*side
      b(x,1.968,.706,.218,.151,.027,iron)
      label(x,1.968,.722,.211,.147,side<0?479:612,1429,131,105)
      for(const ss of [-1,1])b(x+.066*ss,2.058,.709,.012,.061,.013,steel)
      b(side*(W-.041),.609,.701,.058,.555,.019,trim)
      if(!fast)for(const y of [.382,.841])
         b(side*(W-.041),y,.712,.02,.019,.009,iron)
    }
   }
   else sign(0,2.21,.79,w+.065,.208)
   sign(0,2.21,-.61,w+.05,.206,true,true)
   for(let s of [-1,1]){
    G(s*(W+.035),2.188,.074,s*PI/2,()=>label(0,0,.003,1.257,.224,480,1168,282,112))
   }
   b(0,2.032,.317,w-.132,.036,.043,0xffefaa)
   if(id===2&&seed%3===0)for(let s of [-1,1])G(s*.594,0,.044,s*.11,()=>umbrella(.507,.293))
   if(!fast)for(let i=0;i<7;i++)b(-.85+i*.286,2.051,.697,.088,.027,.039,0xfff6cd)
   for(let s of [-1,1]){
    b(s*(W-.043),1.501,.631,.074,1.087,.065,steel)
    b(s*(W-.043),1.496,-.334,.059,1.153,.065,steel)
    b(s*(W-.043),1.614,.326,.018,.724,.538,glass)
    b(s*(W-.043),1.168,.327,.052,.338,.64,trim)
    G(s*(W-.014),1.165,.327,s*PI/2,()=>sign(0,0,.003,.632,.235,false))
   }
   if(id===2&&seed%3===0)b(-W+.324,2.338,-.042,.432,.038,.522,iron)
   else{
    b(-W+.324,2.384,-.042,.363,.286,.493,0x535b61)
    b(-W+.324,2.543,-.042,.466,.059,.607,steel)
    if(!fast)for(let i=0;i<5;i++)b(-W+.324,2.36+i*.033,.209,.303,.013,.035,black)
   }
   b(.776,1.504,.191,.505,1.01,.385,steel)
   b(.78,1.473,.412,.457,.931,.071,black)
   if(id===2){
    b(.78,1.471,.454,.341,.622,.027,0x893820)
    for(let x of [.651,.918])b(x,1.467,.476,.019,.62,.015,0xf68138)
    rod(.78,1.154,.607,.78,1.182,.607,.192,steel)
    rod(.78,1.006,.607,.78,1.94,.607,.015,steel)
    b(.78,1.94,.533,.077,.079,.211,steel)
    if(!fast)for(let t=0;t<11;t++)b(.78,1.207+t*.052,.469,.307,.017,.01,t%3?0xe1682a:0x8d381c)
    roast()
    // Nested aluminium takeaway pans. The tray stack sits on a
    // projecting shelf in front of the dark side of the rotisserie.
    b(.741,1.022,.561,.551,.037,.385,steel)
    if(!fast){
      for(let i=0;i<6;i++){
        const y=1.04+i*.016
        b(.591,y+.007,.54,.266,.014,.192,i%2?grey:0x787d77)
        b(.591,y+.014,.54,.281,.006,.206,steel)
      }
      b(.591,1.14,.54,.241,.011,.167,0xd5cec0)
    }
   }else{
    // Insulated steel tiffins and the chutney service shelf.
    b(.776,1.105,.479,.454,.062,.274,steel)
    for(let t=0;t<2;t++){
      const u=.659+t*.225,h=t?3:5
      for(let i=0;i<h;i++){
        const y=1.137+.071*i
        rod(u,y,.524,u,y+.061,.524,.087,steel)
        rod(u,y+.061,.524,u,y+.071,.524,.094,iron)
      }
      b(u,1.137+.071*h,.524,.117,.029,.021,black)
      for(let s of [-1,1])b(u+s*.093,1.137+.035*h,.524,.012,h*.074,.028,steel)
    }
    label(.776,1.689,.451,.41,.245,512,845,512,167)
   }
   b(-.344,1.17,.586,1.458,.315,.023,glass)
   b(-.344,1.338,.586,1.477,.025,.036,steel)
   b(-.71,1.021,.295,.571,.051,.49,black)
   if(id===2){
    const sheet=pattern(new T.PlaneGeometry(.55,.467),254,1433,218,96)
    k.add(sheet,mat.menu,M.makeRotationX(-PI/2).setPosition(-.71,1.05,.294))
    for(let t=0;t<6;t++){
      const x=-.928+t*.086
      strut(x,1.072,.052,x,1.072,.618,.006,wood)
      for(let j=0;j<(fast?3:5);j++){
        const h=.052+r()*.016,q=.117+j*(fast?.166:.083)
        b(x+(r()-.5)*.011,1.079,q,.059+r()*.012,h,.072,[0x9b4516,0x672910,0xd07e26,0xab5d1e][r()*4|0],r()*.51-.25,r()*.21,r()*.43-.2)
        if(!fast&&j%2===0)b(x,1.112,q,.047,.004,.009,0x4b2111,.16)
      }
    }
    // A short elevated rail on selected carts. Keep the cashier and
    // service aperture free even when viewed from an oblique angle.
    if(seed%4<2){
      b(-.827,1.508,.624,.493,.027,.161,steel)
      for(let x of [-1.059,-.594])strut(x,1.345,.587,x,1.505,.587,.01,steel)
      const can=turn(6,[.038,0],[.038,.141])
      for(let i=0;i<5;i++){
        const x=-1.013+.092*i
        k.add(can,[red,blue,0x367c3c,red,0xee9e1d][i],M.makeTranslation(x,1.52,.629))
        rod(x,1.658,.629,x,1.667,.629,.039,steel)
        if(!fast)label(x,1.597,.667,.047,.102,492+29*(i%3),1221,23,43)
      }
      b(-.828,1.553,.696,.488,.033,.014,trim)
    }
   }else{
    // Thin rolled dosas warming on the cast iron griddle.
    for(let t=0;t<3;t++){
      const z=.148+t*.146
      R(-.959,1.099,z,-.461,1.099,z,.048,t===1?0xe7ab4d:0xd59338,10)
      rod(-.963,1.099,z,-.958,1.099,z,.032,0x824a1f)
      rod(-.462,1.099,z,-.457,1.099,z,.031,0x934e1d)
      if(!fast)for(let j=0;j<8;j++)
        b(-.921+j*.059,1.135,z+.022,.009+.01*r(),.006,.027,0x985326,.4,.54,.17)
    }
   }
   vapour(-.704,1.093,.24)
   if(!fast){
    // Stacked carry trays and a spray bottle next to the grill.
    for(let t=0;t<6;t++)b(-.723,1.233+t*.018,-.225,.265,.012,.198,white)
    b(-.723,1.106,-.207,.305,.244,.219,iron)
    b(-.493,1.106,-.166,.09,.212,.081,0x19756b)
    b(-.493,1.231,-.166,.05,.042,.038,white)
    b(-.462,1.262,-.166,.119,.031,.042,red)
   }
  }
 }

 function produce(){
  const hue=menus[id],cloth=parseInt(hue[4].slice(1),16),leaf=id===4?new T.IcosahedronGeometry(1):null
  contact(0,0,4.27,3.58)
  // Fabric panels rise to a short ridge. Ribbed valance on the four sides.
  const vx=[-1.426,2.226,-1.02],vy=[1.426,2.226,-1.02],vz=[1.426,2.226,1.02],vt=[-1.426,2.226,1.02],va=[-.52,2.9,0],vb=[.52,2.9,0]
  let roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute([vx,vy,vz,vt,va,vb].flat(),3))
  roof.setIndex([0,4,1,4,5,1,1,5,2,2,5,4,2,4,3,3,4,0])
  roof=roof.toNonIndexed();roof.computeVertexNormals()
  const canvas=new T.Color(seed%5===2||id===3?cloth:white),rgb=[],tex=[]
  for(let i=0;i<roof.attributes.position.count;i++){
    const p=roof.attributes.position
    const gain=p.getY(i)>2.6?1:.85+.075*r()
    rgb.push(canvas.r*gain,canvas.g*gain,canvas.b*gain)
    tex.push((113+73*p.getX(i))/1024,1-(1352+62*p.getZ(i))/atlasH)
  }
  roof.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  roof.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  // Each side uses its own normal, with a darker cloth lining below.
  // Both sides join the already active printed board batch.
  k.add(roof,mat.menu)
  const underside=roof.clone(),n=underside.attributes.normal
  for(let i=0;i<n.count;i++){
    n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
    const col=underside.attributes.color
    col.setXYZ(i,col.getX(i)*.55,col.getY(i)*.55,col.getZ(i)*.55)
  }
  underside.setIndex(Array.from({length:n.count},(_,i)=>n.count-1-i))
  k.add(underside,mat.menu)
  if(!fast){
    strut(-.52,2.875,0,.52,2.875,0,.019,iron)
    for(const s of [-1,1])for(const t of [-1,1]){
      strut(s*1.412,2.222,t*1.005,s*.52,2.899,0,.012,white)
      b(s*1.344,2.093,t*1.014,.126,.187,.054,0xcbc5aa)
      b(s*1.344,2.093,t*1.046,.088,.044,.011,moss)
    }
  }
  for(let s of [-1,1]){
   b(0,2.117,s*1.012,2.857,.255,.042,cloth)
   b(0,1.989,s*1.012,2.859,.024,.047,white)
   b(s*1.405,2.109,0,.041,.237,2.04,cloth)
   sign(0,2.117,s*1.036,1.863,.232,true,s<0)
   for(let t of [-1,1]){
    let x=s*1.321,z=t*.937
    b(x,1.106,z,.043,2.29,.046,steel)
    let dy=slope(x,z)
    b(x,.146+dy*.5,z,.148,.31-dy,.154,iron)
    b(x,1.842,z,.066,.098,.066,iron)
    strut(x,1.83,z,s*.608,2.223,z,.017,steel)
    strut(x,2.219,z,s*.519,2.875,0,.026,iron)
   }
  }
  b(0,.823,.493,2.578,.086,.827,wood)
  b(0,.405,.484,2.531,.78,.788,cloth)
  sign(0,.463,.885,1.455,.415,false)
  for(let s of [-1,1])for(let t=0;t<7;t++)b(s*(.987+t*.038),.421,.891,.014,.739,.023,moss)
  for(let j=0;j<3;j++){
   const x=(j-1)*.807
   if(id===4){
    // Wrapped cut flowers in tapered zinc buckets.
    for(let l of [-1,1]){
     const X=x+l*.187
     rod(X,.871,.481,X,1.177,.481,.121,grey)
     rod(X,1.157,.481,X,1.2,.481,.138,steel)
     for(let t=0;t<(fast?4:8);t++){
      let dx=X+(r()-.5)*.28,dz=.47+(r()-.5)*.348,y=1.411+r()*.242
      const c=[0xe397a4,0xc5384d,white,0xefa31e,0x89475e][(j+(t%3))%5]
      strut(X,1.07,.481,dx,y,dz,.009,moss)
      k.add(leaf,j!==2?0x49672a:0x294a2e,M.makeScale(.057,.085,.042).setPosition(dx,y-.066,dz))
      C(dx,y,dz,.052,.064,.05,j===2?0x67873c:c)
      if(!fast){
        const s=t%2?1:-1
        b(dx+s*.042,y-.018+s*.017,dz+.012,.033,.066,.027,j===2?0x52834a:c,.42*s,.33*s,-.61*s)
      }
     }
    }
   }else{
    b(x,.892,.476,.718,.074,.624,wood)
    for(let s of [-1,1]){
     b(x+s*.355,1.003,.462,.032,.214,.643,0x895731)
     for(let m=0;m<2;m++)b(x,.947+m*.096,.466+s*.315,.716,.083,.026,wood)
    }
    let count=id===3?19:8
    for(let i=0;i<count;i++){
     let X=x+((i%4)-1.49)*.153+(r()-.5)*.054,Z=.288+(Math.floor(i/4)%3)*.164
     if(id===3){
      const Y=(i<12?1.024:1.144)+(r()-.5)*.015,d=.076+r()*.014
      const col=[[0xb52e20,0x842514,0xd84713],[0xa7a941,0x8f9834,0xc4bc4e],[0xe2962a,0xeab243,0xc96321]][j][i%3]
      C(X,Y,Z,d,j===1?.106:d,d,col)
      if(i>=12&&!fast){
        const h=Y+(j===1?.106:d)
        b(X,h+.009,Z,.009,.036,.009,0x4d341d,0,0,.21)
        if(i%2)b(X+.023,h+.019,Z+.012,.047,.009,.024,moss,.28,0,.34)
      }
     }else{
      const y=1.086+r()*.058,h=[.177,.21,.295][j],d=j===2?.05:.075
      C(X,y,Z,d,h,d,[0xcd8e46,0x9f5930,0xda9d4e][j])
      if(!fast)for(let l=-1;l<=1;l++)b(X,y+l*.058,Z+d*.925,.069,.017,.014,0x78462b,0,0,.34)
     }
    }
   }
   b(x+.22,1.137,.795,.028,.237,.021,wood)
   b(x+.22,1.222,.808,.299,.164,.018,black)
   label(x+.22,1.222,.821,.292,.157,j*160,1024+(id-3)*84,160,84)
  }
  for(let j=0;j<2;j++){
   let x=j?-.912:.89
   for(let i=0;i<j+2;i++){
    b(x,.125+.26*i,-.536,.602,.239,.51,wood)
    for(let n of [-1,1])b(x+n*.2,.127+.26*i,-.536,.041,.249,.528,0xc4925f)
    f(x,.137+.26*i,-.278,.19,.04,0x614426)
   }
  }
 }
 if(market)produce();else truck()
}
// One vertex-colour batch per moving piece. Coordinates are local to
// the plate so a 1 mm paper fold survives the 6 km world translation.
function colourLeaf(k,rows,colors,both=false){
 const T=k.T,tone=new T.Color()
  const p=[],rgb=[],ix=[],width=rows[0].length
  for(let side=0;side<=(both?1:0);side++){
    const start=p.length/3
    for(let i=0;i<rows.length;i++)for(let j=0;j<width;j++){
      const v=rows[i][j],t=start+i*width+j
      p.push(v[0],v[1],v[2])
      tone.set(v[3]??colors).multiplyScalar(v[4]??1)
      rgb.push(tone.r,tone.g,tone.b)
      if(i&&j){
        if(!side)ix.push(t-width-1,t-width,t,t-width-1,t,t-1)
        else ix.push(t,t-width,t-width-1,t-1,t,t-width-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(ix);g.computeVertexNormals()
  k.add(g,k.pigments)
}
function plateFood(k,hot){
 const T=k.T,b=k.box,rnd=k.rng(9209)
 const leaf=(rows,col,both)=>colourLeaf(k,rows,col,both)
 if(!hot){
   // Slightly tapered blue card, white rolled rim, Greek key shoulder
   // and base, and an original gold city mark. No new printed texture.
   const blue=0x144c87,ivory=0xfff0c6,gold=0xffbb45
   function turn(c,rows){
     const g=new T.LatheGeometry(rows.map(r=>new T.Vector2(...r)),44)
     k.add(g,c)
   }
   turn(blue,[[0,.001],[.028,.001],[.029,0],[.031,0],[.031,.004],[.043,.109],[.042,.113]])
   turn(0xfaf4e8,[[.0309,.0001],[.0314,.001],[.0316,.004],[.031,.0045]])
   turn(0xecdfc5,[[.0421,.105],[.0436,.1056],[.0444,.107],[.0444,.1095],[.043,.1103]])
   function printed(a,h){
     const r=.03132+.012*(h-.004)/.105
     return [r*sin(a),h,r*cos(a)]
   }
   function band(a,l,r,y,h,c){
     const p=(u,Y)=>printed(a+u,Y)
     const count=Math.max(1,Math.ceil((r-l)/.079)),A=[],B=[]
     for(let i=0;i<=count;i++){
       const u=l+(r-l)*i/count
       A.push(p(u,y));B.push(p(u,y+h))
     }
     leaf([A,B],c)
   }
   for(const [start,n] of [[.011,15],[.087,18]]){
     const da=2*PI/n
     band(0,-PI,PI,start,.0016,ivory)
     band(0,-PI,PI,start+.013,.0016,ivory)
     for(let j=0;j<n;j++){
       const a=da*j,Y=start+.0028
       band(a,0,da*.118,Y,.009,ivory)
       band(a,da*.118,da*.83,Y+.0072,.0018,ivory)
       band(a,da*.708,da*.83,Y,.0072,ivory)
       band(a,da*.268,da*.708,Y,.0018,ivory)
       band(a,da*.268,da*.395,Y+.0018,.0036,ivory)
     }
   }
   // Curved vector lettering centred on the part left visible by
   // the thumb. All strokes sit just above the real wall taper.
   for(const a of [-.288,PI-.288]){
     function stem(x,u,v,Y,W){
       const rows=[]
       for(let i=0;i<=7;i++){
         const t=i/7,b=a+x+t*(u-x),h=v+t*(Y-v)
         rows.push([printed(b-W,h),printed(b+W,h)])
       }
       leaf(rows,ivory)
     }
     stem(-.608,-.608,.049,.069,.044)
     stem(-.342,-.342,.049,.069,.044)
     stem(-.376,-.575,.049,.069,.046)
     stem(-.034,-.034,.049,.058,.049)
     stem(-.043,-.194,.057,.069,.048)
     stem(-.019,.129,.057,.069,.048)
     const arc=[[],[]]
     for(let j=0;j<=21;j++){
       const b=.653+(2*PI-1.306)*j/21
       arc[0].push(printed(a+.405+.209*cos(b),.059+.0106*sin(b)))
       arc[1].push(printed(a+.405+.118*cos(b),.059+.0066*sin(b)))
     }
     leaf(arc,ivory)
     // A tiny gold skyline, central stepped crown and flanking rays.
     for(let j=-6;j<=6;j++)band(a,j*.091-.041,j*.091+.041,.032,.004+.009*(j===0?1:.15+.61*rnd()),gold)
     band(a,-.024,.024,.045,.0011,gold)
     band(a,-.008,.008,.0461,.002,gold)
     for(let j of [-1,1]){
       band(a,j*.363-.196,j*.363+.196,.0764,.0014,gold)
       band(a,j*.244-.091,j*.244+.091,.0785,.0009,gold)
     }
     for(let j=-1;j<=1;j++)band(a,j*.065-.018,j*.065+.018,.073,.006-Math.abs(j)*.002,gold)
   }
   // The lid snaps over the paper roll. The drinking slot sits inside
   // a raised lip, with a tiny air vent on the opposite side.
   turn(0xf7f3e8,[[.042,.108],[.0452,.108],[.0458,.1087],[.0459,.112],[.045,.113],[.0434,.113],[.043,.1165],[.0415,.1176],[.0416,.123],[.0406,.125],[.0392,.1257],[.031,.1257],[.029,.124],[.0285,.1186],[.026,.1178],[0,.1178]])
   turn(0xd0c9bc,[[.0449,.1129],[.0449,.1137],[.0437,.1138]])
   turn(0xe7e2da,[[.026,.1178],[.025,.1185],[.024,.1187],[.023,.1178]])
   turn(0xbfac95,[[.029,.124],[.0285,.123],[.02835,.12]])
   turn(0xe0dad0,[[.020,.1178],[.019,.11845],[.018,.11855],[.0175,.1178]])
   k.sphere(0,.12578,.0351,.0082,.00045,.0029,0xa8967a)
   k.sphere(0,.12616,.0351,.0069,.0004,.0021,0x362119)
   k.sphere(0,.1258,-.035,.0012,.00034,.0012,0x594841)
   return
 }
 // A folded deli-paper cradle. The short walls flare and bunch at
 // the ends. The checked print follows the creases, not a flat decal.
 const paper=0xfff1d5,fold=0xdcc9ae,printed=0xcb4430
 b(0,.001,0,.236,.002,.090,fold)
 for(const s of [-1,1]){
   const rows=[[],[],[],[],[],[],[]],checks=[[],[]]
   let left
   for(let i=0;i<=24;i++){
     const t=i/12-1,x=.118*t,f=Math.abs(t)**3,noise=(rnd()-.5)*.0044
     const y=.028+f*.023+.003*sin(t*8+s)+noise
     const shape=[[.0006,.044],[.008,.047],[.014,.049],[y-.007,.054],
       [y-.003,.055],[y,.056],[y+.002,.055]]
     for(let j=0;j<shape.length;j++){
       const [h,z]=shape[j]
       const tone=j===0?fold:j===4?printed:j===6?0xe6cfb2:paper
       rows[j].push([x+.00074*t*f*j,h,s*(z+noise*.52),tone,.74+rnd()*.26+.055*j])
     }
     const right=[rows[1][i],rows[2][i]]
     if(left)for(let j=0;j<2;j++){
       const color=i%2?printed:paper
       for(const [u,h,z] of [left[j],right[j]])checks[j].push([u,h,z+.00032*s,color])
     }
     left=right
   }
   leaf(rows,paper,true)
   leaf(checks,paper,true)
   // End folds wrap up around the toasted ends of the roll.
   const end=[[],[],[],[]]
   for(let j=-4;j<=4;j++){
     const t=j/4,a=Math.abs(t)**3
     end[0].push([.117*s,.001,t*.045,fold,.68])
     end[1].push([(.121+.001*a)*s,.014,t*.049,fold,.87])
     end[2].push([(.125+.002*a)*s,.031+.007*a,t*.052,paper,.96])
     end[3].push([(.126+.001*a)*s,.038+.011*a+.002*sin(j+s),t*.055,paper])
   }
   leaf(end,paper,true)
   for(const side of [-1,1]){
     const gusset=[[[.096*side,.007,.047*s],[.118*side,.001,.045*s],[.119*side,.003,.045*s]],
       [[.101*side,.018,.053*s],[.119*side,.031,.055*s],[.125*side,.023,.052*s]],
       [[.111*side,.041,.057*s],[.123*side,.05,.057*s],[.127*side,.05,.055*s]]]
     leaf(gusset,fold,true)
   }
 }
 // Rounded split-top roll. A darker heel meets the liner, then a
 // glazed crust, ragged ridge and the softer torn face next to meat.
 const crust=[[.001,.012,0xc3893e],[.008,.003,0x985021],[.022,.0018,0xb16931],
   [.034,.005,0xd48835],[.041,.013,0xedaf4e],[.045,.028,0xf5ba65],
   [.044,.041,0xe78a31],[.039,.049,0xcd641b],[.033,.054,0xbc5318],
   [.026,.056,0xe89731],[.022,.055,0xffda87],[.017,.051,0xffdf9b],
   [.012,.042,0xfcc977],[.006,.035,0xd39854],[.001,.031,0xc4884c],[.001,.012,0xc3893e]]
 const bow=x=>.00175*sin(x*41+.4)-.00077*cos(x*67)
 for(let s of [-1,1]){
   const rows=[]
   for(let i=-15;i<=15;i++){
     const x=i*.0073,e=Math.max(0,(Math.abs(i)-11)/4)
     const w=Math.sqrt(Math.max(.0001,1-e**2))
     const ring=crust.map(([z,y,c],j)=>{
       const tear=j===10||j===11,crumb=tear?.0032:.0013
       const h=.027+w*(y-.027+(y>.01?crumb*(rnd()-.5):0))
       return [x+.0008*(rnd()-.5),h,bow(x)+s*(.021+w*(z-.021+crumb*(rnd()-.5))),c,
         (.77+.29*rnd())*(1-.26*e)*(1+.091*cos(173*x+s))]
     })
     rows.push(s===1?ring.reverse():ring)
   }
   leaf(rows,0xe49442)
 }
 const casing=[],segments=22
 for(let i=-15;i<=15;i++){
   const a=i/15,x=.121*(a+.144*a*(1-a*a))
   const radius=Math.sqrt(Math.max(.0006,1-Math.max(0,(Math.abs(x)-.104)/.017)**2))
   const ring=[]
   for(let j=0;j<=segments;j++){
     const u=2*PI*j/segments,v=-cos(u),w=sin(u)
     const c=v>.88?0xbd4920:v>.58?0xca5728:v>.27?0xae351a:0x832011
     const sheen=(1+.075*sin(219*x))*(v>.77&&w>.35&&w<.69?1.33:1)
     ring.push([x,.05+.0171*v*radius,bow(x)+.0178*w*radius,c,sheen*(.84+.18*rnd())*(.78+.22*radius)])
   }
   casing.push(ring.reverse())
 }
 leaf(casing,0xb74d26)
 // The mustard follows the frank's curved top. Thicker turns and a
 // taper at each end keep the bead from reading like a yellow wire.
 const points=[]
 for(let i=0;i<=56;i++){
   const t=i/56,x=.192*t-.096,z=.0116*sin(10.4*PI*t+.51*sin(7*t)+.17)*(.93+.085*sin(17*t))
   points.push(new T.Vector3(x,.05035+.0171*Math.sqrt(1-(z/.0178)**2),bow(x)+z))
 }
 const line=new T.CatmullRomCurve3(points),sauce=new T.TubeGeometry(line,80,1,7,false)
 const {position:p,normal:n}=sauce.attributes,mid=new T.Vector3(),rgb=[]
 for(let i=0;i<=80;i++){
   line.getPointAt(i/80,mid)
   const r=.00258+.00052*sin(.66*i)+.00020*cos(1.2*i)+.00044*(1-Math.abs(i-40)/40)
   for(let j=0;j<=7;j++){
     const b=8*i+j,y=n.getY(b)
     p.setXYZ(b,mid.x+r*n.getX(b),mid.y+r*y,mid.z+r*n.getZ(b))
     rgb.push(1,.427+.167*y,.007+.016*Math.max(0,y))
   }
 }
 sauce.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 k.add(sauce,k.pigments)
 for(let j of [0,56]){
   const p=points[j]
   k.sphere(p.x,p.y,p.z,.0028,.0028,.0028,0xffbf15)
 }
}
// A short first-person reach. Finger bends follow the rolled sides of
// the paper or the tapered cup. The thumb stays on the viewer's side.
// All distances are measured from the bottom centre of the food.
function takeHand(k,hot){
 const T=k.T,V=T.Vector3,M=new T.Matrix4(),ball=new T.SphereGeometry(1,10,7)
 const skin=0xb87d5d,flush=0xbd8060
 function bulb(x,y,z,sx,sy,sz,tint,rx=0,ry=0,rz=0){
   M.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new V(sx,sy,sz)).setPosition(x,y,z)
   k.add(ball,tint,M)
 }
 function tendon(pts,tint,grasp=false){
   const curve=new T.CatmullRomCurve3(pts.map(p=>new V(p[0],p[1],p[2])))
   const sections=(pts.length-1)*3,g=new T.TubeGeometry(curve,sections,1,12,false)
   const pos=g.attributes.position,normal=g.attributes.normal,mid=new V()
   for(let i=0;i<=sections;i++){
     curve.getPointAt(i/sections,mid)
     const v=curve.getUtoTmapping(i/sections)*(pts.length-1),n=Math.min(pts.length-2,Math.floor(v))
     const r=pts[n][3]+(pts[n+1][3]-pts[n][3])*(v-n)
     for(let j=0;j<=12;j++){
       const t=i*13+j
       const x=mid.x+r*normal.getX(t),y=mid.y+r*normal.getY(t),z=mid.z+r*normal.getZ(t)
       // Flatten the contact patch, as skin would compress against
       // the paper cone. Do not cut the knuckle through the label.
       const m=!hot&&grasp?Math.max(1,(.03084+.012*(y-.004)/.105)/Math.hypot(x,z)):1
       pos.setXYZ(t,x*m,y,z*m)
     }
   }
   k.add(g,tint)
 }
 // A single skin surface, broad over the knuckles and narrowed at
 // the wrist. The base and web of the thumb flow from the thenar pad.
 const X=hot?.146:.060,Y=hot?.045:.061
 const sections=[
   [.114,.009,-.004,.029,.023],[.096,.007,-.003,.028,.024],[.078,.003,-.003,.027,.026],
   [.064,.001,-.002,.025,.029],[.048,-.002,-.002,.026,.035],[.035,-.003,.001,.024,.037],
   [.017,0,.002,.02,.039],[.004,.002,.002,.019,.039],[-.012,.003,.001,.017,.037],
   [-.023,.002,.001,.014,.033],[-.032,-.001,.000,.009,.029],[-.037,-.002,0,.003,.019]]
 const rows=[]
 for(const [z,u,v,w,h] of sections){
   const row=[]
   for(let j=0;j<=22;j++){
     const a=-2*PI*j/22,x=cos(a),y=sin(a),pad=Math.max(0,-x)*(1-Math.min(1,Math.abs(z-.04)*18))
     row.push([X+u+w*x-.008*pad*(.65+.35*y),Y+v+y*h,z-.004*y,
       pad>.6?0xbb805f:skin,.88+.12*y+.07*cos(a*3)])
   }
   rows.push(row)
 }
 colourLeaf(k,rows,skin)
 for(let i=0;i<4;i++){
   const y=Y+.026-.0162*i,r=.0096-.00047*i,x=X+.004-.0019*i
   bulb(x+.003,y,-.018+i*.003,.0104,.0108,.0145,flush,.01,.15)
   if(hot){
     const h=.056-.014*i,z=-.061+.0021*i
     tendon([[x,y,-.01,r*1.14],[x-.005,h+.007,-.037,r*1.04],[.133,h+.001,z+.005,r],
       [.112,h,z-.004,r*.95],[.093+.007*i,h-.001,z-.003,r*.84],[.087+.007*i,h-.001,z-.003,.0004]],skin)
   }else{
     const points=[[x,y,-.014,r*1.19]]
     for(let j=0;j<=6;j++){
       const t=j/6,a=1.93+(2.384-.073*i)*t,h=y-.005*sin(PI*t)-.004*t
       const radius=j===6?.0008:r*(1-.165*t),d=.031+.012*(h-.004)/.105+Math.max(r*.79,radius)-.0003
       points.push([d*sin(a),h,d*cos(a),radius])
     }
     tendon(points,skin,true)
   }
 }
 const x=hot?.081:.003,y=hot?.039:Y+.017,z=hot?.065:.0491
 tendon([[X-.006,Y+.006,.028,.018],[X-.019,Y+.008,z-.012,.016],[x+.033,y-.002,z,.013],
   [x+.023,y,z,.0128],[x+.017,y,z,.0117],[x+.009,y,z,.0116],[x+.003,y,z,.0091],
   [x-.001,y,z,.005],[x-.003,y,z,.0001]],flush,true)
 // Bend the thumbnail *around* the distal pad, broad root toward the
 // knuckle and a thin free edge facing the food. Width is 11–12 mm.
 const nail=[]
 for(const [u,r,w,col] of [[.002,.00832,.29,0xd3ac97],[.004,.00967,.48,0xe6c3ad],
      [.0054,.01022,.54,0xd9a58a],[.009,.01148,.563,0xd89c80],[.014,.01172,.542,0xd49b7f],
      [.016,.01174,.47,0xc68b70],[.0176,.01171,.27,0xb6795e]]){
   const row=[]
   for(let j=-4;j<=4;j++){
     const a=.45-j*w/4
     row.push([x+u,y+r*sin(a),z+r*cos(a),col,1-.11*(j/4)**2])
   }
   nail.push(row)
 }
 colourLeaf(k,nail,flush)
}
// The knitted cuff follows the hand and points back to the player's
// shoulder. Its end stays behind the camera when the player turns.
function takeSleeve(k){
 const T=k.T,ink=0x202936
 const stripes=[[0,.032,0x131b25],[.006,.034,ink],[.013,.034,0x384149],
   [.016,.035,ink],[.042,.037,ink],[.045,.041,0x161f27],
   [.052,.044,0x252e39],[.058,.044,0x29333e],[.062,.043,ink],
   [.083,.044,0x1c242f],[.092,.046,0x283440],[.16,.048,ink],[.35,.058,0x171f28],[.65,.068,ink]]
 const n=15,M=new T.Matrix4()
 for(let i=1;i<stripes.length;i++){
   const [z,r]=stripes[i-1],[b,s,c]=stripes[i]
   const g=new T.CylinderGeometry(s,r,b-z,n,1,i!==1).rotateX(PI*.5)
   k.add(g,c,M.makeTranslation(0,0,.5*(b+z)))
 }
 for(let j=0;j<n;j++){
   const u=2*PI*j/n
   k.rod(.034*sin(u),.034*cos(u),.012,.037*sin(u),.037*cos(u),.041,.00064,0x121d29,4)
 }
}
const barAt=.133,barTilt=.374
function counterPiece(k,root,name,build){
 const model=k.inGroup(name,build)
 root.add(model)
 for(let child of model.children)child.castShadow=false
 return model
}
function makePass(k,s){
 const {T,box:b}=k,{spec}=s,half=spec.half-.005,w=2*half
 const root=new T.Group()
 root.name='Serving · '+s.id
 s.group.add(root)
 root.position.set(s.X+s.C*spec.at,s.Y,s.Z-s.S*spec.at)
 root.rotation.y=s.yaw
 root.visible=false
 s.root=root
 const wide=s.grip.half
 s.lever=counterPiece(k,root,'Slide release',()=>{
   // A spring-loaded serving pass. The short handle lets the vendor
   // stay clear of the canopy even when the tray is fully extended.
   b(0,barAt*.5,0,.022,barAt,.015,0x727e81)
   b(0,barAt*.5,.008,.014,barAt-.036,.002,grey)
   b(0,barAt,0,wide*2,.024,.029,iron)
   b(0,barAt+.013,0,wide*1.95,.003,.028,0x899194)
   for(const sign of [-1,1])b(sign*(wide-.004),barAt,0,.006,.027,.031,black)
 })
 s.lever.position.set(0,1.062,-.005)
 s.lever.rotation.x=-barTilt
 s.tray=counterPiece(k,root,'Serving tray',()=>{
   b(0,.005,0,w,.010,.167,0x9ca6a6)
   b(0,.0115,0,w-.005,.003,.163,0xd5d4c9)
   b(0,.006,.085,w,.012,.004,spec.accent)
   b(0,.006,.0873,w*.62,.002,.0008,0xfae6a5)
 })
 s.tray.position.set(0,passY,backZ)
 // The cover tips over a side well, not over the customer's tray.
 // Its front lip opens the sight line to the cashier and both wrists.
 const sign=spec.hot?1:-1,span=spec.hot?.293:.145,H=spec.hot?.113:.124
 s.flap=counterPiece(k,root,'Hinged cover',()=>{
   const x=-.5*sign*span
   b(x,H,0,span,.006,.214,0x9ca7a7)
   b(x,H*.5-.005,.108,span,H+.01,.006,0xb2bfbc)
   b(x,H*.5-.005,.112,span-.008,H+.003,.002,spec.accent)
   for(let v of [.015,H-.019])b(x,v,.1135,span-.012,.002,.001,0xf0ce8c)
   for(let i=-1;i<2;i++){
     const v=H*.5+i*.011
     b(x,v,.114,span*.53,.004,.003,0x482922)
     b(x,v+.002,.1145,span*.55,.002,.004,0xf0debd)
   }
   for(let j of [-1,1]){
     b(x+j*(span*.5-.005),H+.003,0,.008,.004,.207,0xd3d7d0)
     b(x,H+.004,j*.094,span-.019,.006,.004,0xbcc5c5)
   }
 })
 s.flap.position.set(spec.hot?.15:-.072,1.096,.245)
 s.hold=new T.Vector3()
 s.bearing=new T.Vector3()
 s.axis=new T.Vector3(0,0,1)
}
// Build these once a customer has ordered, never while a driver or
// airborne player is passing a previously unseen stand.
// Stagger these one-time geometry costs through the preparation window.
// If the player left and the cell was retired, recover on return.
function makeParcel(k,s,elapsed){
 const {hot}=s.spec
 if(!s.dish&&elapsed>.205){
   s.dish=counterPiece(k,s.root,hot?'Mustard frank':'Blue coffee cup',()=>plateFood(k,hot))
   s.dish.visible=false
 }
 if(!s.hand&&elapsed>.815){
   s.hand=counterPiece(k,s.dish,'Right grip',()=>takeHand(k,hot))
   s.hand.visible=false
 }
 if(!s.arm&&elapsed>1.36){
   s.arm=counterPiece(k,s.hand,'Cuff',()=>takeSleeve(k))
   s.arm.position.set(hot?.152:.068,hot?.041:.056,.087)
 }
}
function curve(a,b,x){
 const p=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return p*p*(3-2*p)
}
function liftParcel(k,s,t){
 const {hand,arm,dish,hold,bearing,axis,spec,root}=s
 const cam=k.camera,eye=k.eye,at=passY+passTop
 // Hands and food share a transform *after* closure. The food stays
 // seated on the tray through the first third of a second of reach.
 const out=curve(2.08,2.71,t),lift=curve(.346,1.055,t),raise=curve(.346,.66,t)
 const spread=1-curve(.228,.346,t),reach=1-curve(0,.308,t)
 const first=s.first&&cam?.quaternion
 const inspect=curve(.854,1.67,t)*(1-curve(1.8,2.48,t))
 if(first){
   // Keep it low enough to see the person across the counter and fit
   // the food in portrait mode without changing the player's view.
   const tan=Math.max(.345,Math.tan(cam.fov*PI/360)),f=Math.min(1,tan*1.83)
   const depth=Math.max(.411,Math.min(.714,(spec.hot?.17:.094)/(tan*cam.aspect)))
   // On a wide screen keep the lid clear of the person handing it
   // over. On portrait screens leave room for both sides of the tray.
   const wide=curve(.64,1.49,cam.aspect)
   const u=(spec.hot?.030:.079+.101*wide)*Math.min(1,cam.aspect)*f
   const low=.108+wide*(spec.hot?.011:.036)
   hold.set(u,-(low-.019*inspect)*f,-depth).applyQuaternion(cam.quaternion).add(eye)
   bearing.set(0,0,1).applyQuaternion(cam.quaternion)
   s.facing=Math.atan2(bearing.x,bearing.z)
 }else{
   hold.set(s.playerX,s.playerY-.45,s.playerZ)
   s.facing=-s.playerYaw
 }
 const dx=hold.x-root.position.x,dz=hold.z-root.position.z,u=s.facing-s.yaw
 const x=s.C*dx-s.S*dz,z=s.S*dx+s.C*dz
 const angle=(Math.atan2(sin(u),cos(u))+(spec.hot?-.215+.109*inspect:.094-.084*inspect))*lift
 // A vertical clearance before the arc keeps both paper corners
 // clear of the rails even when viewed from the side.
 const safe=Math.max(.627,z)
 const y=Math.max(at+.094+.113*curve(.986,.76,safe),hold.y-s.Y)
 const retreat=curve(1.936,2.315,t)
 dish.position.set((x+.065*out)*lift,
   at+Math.min(.143,y-at)*raise+Math.max(0,y-at-.143)*lift-.62*out,
   passZ+(safe-passZ+Math.max(0,1.066-safe)*retreat)*lift)
 if(out>0&&first){
   // Lower past the bottom of the actual view, even if the player is
   // examining the counter from above. Never hide it in the frame.
   bearing.set(.157,-.514,.071).applyQuaternion(cam.quaternion)
   dish.position.x+=out*(s.C*bearing.x-s.S*bearing.z-.065)
   dish.position.y+=out*(bearing.y+.62)
   dish.position.z+=out*(s.S*bearing.x+s.C*bearing.z)
 }
 dish.rotation.set((spec.hot?.115+.045*inspect:.022)*lift,angle,(spec.hot?-.038:.027)*lift-.175*out,'YXZ')
 hand.visible=true
 hand.position.set(reach*(.156+.195*reach),spread*(.111-.645*reach*reach),reach*(.397+.474*reach))
 hand.scale.z=1+.276*spread
 // Orient the cuff from wrist to the shoulder even while looking
 // down. Calculate in pass space, then transform to wrist space.
 const ax=arm.position.x+hand.position.x,az=arm.position.z+hand.position.z
 const bx=(first?eye.x:s.playerX)+.216*cos(s.facing)+.12*sin(s.facing)-root.position.x
 const bz=(first?eye.z:s.playerZ)-.216*sin(s.facing)+.12*cos(s.facing)-root.position.z
 const px=s.C*bx-s.S*bz-dish.position.x,pz=s.S*bx+s.C*bz-dish.position.z
 const py=(first?eye.y:s.playerY)-s.Y-.245-dish.position.y
 bearing.set(px,py,pz).applyQuaternion(s.reverse.copy(dish.quaternion).invert())
 bearing.x-=ax
 bearing.y-=arm.position.y+hand.position.y
 bearing.z=bearing.z/hand.scale.z-az
 arm.scale.z=Math.max(.08,bearing.length()/.65)
 arm.quaternion.setFromUnitVectors(axis,bearing.normalize())
}
// The parcel rig normally looks down at the parcel for the whole
// exchange. Here the vendor checks the ledge, then looks back to the
// visitor as the tray arrives. Read the live line for smiles and pupils.
function greet(k,s,t,a,p,blend){
 const o=s.operator,h=o.scale,eye=k.eye
 const dx=eye.x-o.x,dz=eye.z-o.z,front=s.S*dx+s.C*dz,side=s.C*dx-s.S*dz
 const d=Math.hypot(dx,dz),attention=curve(6.7,3.8,d)*curve(.17,.71,front/Math.max(.001,d))
 const elapsed=t-s.order.at
 const talk=o.speakingCue!=null?1:0
 const check=curve(1.32,1.92,elapsed)*(1-curve(-.83,-.27,a))
 const returnCheck=curve(.69,1.16,p)*(1-curve(1.34,1.87,p))*.65
 const pause=.42*curve(2.4,4.1,a)*(.5+.5*sin(t*1.17+o.delay))
 const look=attention*(1-Math.max(check,returnCheck,pause)*(1-talk))
 const thanks=look*(.6+.38*talk)
 const forward=Math.max(0,(.6+barAt*sin(s.lever.rotation.x))/h-.338)
 const lean=blend*Math.min(.752,1.931*forward)
 const drop=h*(.43*(1-cos(.154+lean))+blend*Math.max(0,.226*forward-.064))
 const pitch=Math.atan2(s.y+.06*h-drop-eye.y,Math.max(1,d-.122-.472*lean))
 // Same hand target throughout. Cancel only the down-pitch contributed
 // by the existing box lift, keeping the rig's breathing and eye easing.
 const low=.592*blend*(.57+.77*(1-blend))+.622*lean
 const follow=.184+.073*blend+check*.118
 o.courierThanks=thanks
 o.nod=follow*(1-look)+look*Math.max(-.29,Math.min(.18,pitch))-
   .024-.062*o.relax-low+(blend>0?.407*thanks:0)+.035*o.chatWeight*sin(9*t+o.delay)
 o.glance=look*(Math.atan2(side,Math.max(.5,front))+s.yaw-o.dir)
}
function resetCashier(s){
 const o=s.operator
 if(o){
   o.chatWeight=null;o.nod=0;o.glance=0;o.courierThanks=0
   o.parcelBlend=0;o.parcelReach=null;o.fare=false
 }
}
function table(k,s,t,d){
 const {root,operator:o,spec,order:r}=s
 const visible=d<11.5&&s.group.visible
 if(!visible){
   if(root.visible){root.visible=false;resetCashier(s)}
   return
 }
 root.visible=true
 const a=t-r.at-spec.wait,p=t-r.taken
 if(p>=3.08){
   r.at=Infinity;r.taken=Infinity
 }
 if(r.at===Infinity){
   if(s.busy){
     s.busy=false
     resetCashier(s)
     s.tray.position.z=backZ
     s.flap.rotation.z=0
     s.lever.rotation.x=-barTilt
     if(s.dish)s.dish.visible=false
     if(s.hand)s.hand.visible=false
   }
   return
 }
 s.busy=true
 const speaking=o.speakingCue!=null&&d<7.2
 o.chatWeight=speaking?Math.min(1,Math.max(0,(o.speakingLevel||0)*1.26)):0
 const slide=curve(-1.04,0,a)*(1-curve(.91,1.534,p))
 const open=curve(-1.56,-1.127,a)*(1-curve(1.63,1.99,p))
 const blend=Math.max(curve(-1.64,-1.074,a)*(1-curve(.05,.513,a)),
   curve(.403,.86,p)*(1-curve(1.58,1.976,p)))
 const z=backZ+(passZ-backZ)*slide
 s.tray.position.z=z
 s.flap.rotation.z=(spec.hot?-1:1)*PI*.5*open
 s.lever.rotation.x=barTilt*(2*slide-1)
 if(!s.arm&&p<2.72)makeParcel(k,s,t-r.at)
 if(s.dish){
   const held=p>=0&&p<2.72
   s.dish.visible=a>=-1.72&&p<2.72
   if(held)liftParcel(k,s,p)
   else if(s.dish.visible){
     s.hand.visible=false
     s.dish.position.set(0,passY+passTop,z)
     s.dish.rotation.set(0,0,0)
   }
 }
 // Reuse the pedestrian parcel solver to lead both palms and the
 // shoulders with the handle. Remove all temporary flags on release.
 if(blend>0){
   const aim=s.grip,tilt=s.lever.rotation.x,u=s.lever.position.z+barAt*sin(tilt)
   aim.x=root.position.x+s.S*u
   aim.z=root.position.z+s.C*u
   aim.y=s.Y+s.lever.position.y+barAt*(cos(tilt)-1)
   o.fare=true
   o.parcelBlend=blend
   o.parcelReach=aim
   o.dir+=blend*(s.yaw-o.dir)
 }else if(o.parcelBlend){
   o.fare=false;o.parcelBlend=0;o.parcelReach=null
 }else if(a< -1.64){
   const prep=curve(.38,1.16,t-r.at)*curve(-1.64,-2.14,a)
   o.dir+=.175*prep*sin(3.99*(t-r.at))
 }
 greet(k,s,t,a,p,blend)
 if(a>=0&&p<0&&!r.notified&&d<6.6){
   r.notified=true
   k.vendorVoice?.('ready',s)
 }
}
window.CityVendors=function(k){
 let mat=null,connected=false,printed=null
 // Typical loads finish the card before the first stand enters range.
 // An immediate arrival can still paint the full sheet synchronously.
 k.warmCarts=()=>{
   if(mat||printed||!window.CityPrint)return
   CityPrint(k,'carts',texture=>{
     if(mat)texture.dispose()
     else printed=texture
   },()=>{})
 }
 const map=new Map(),staff=[],footprints=[]
 // Only solids that actually made it into the current street-detail
 // branch can block. Weak keys expire with it, even on abrupt jumps.
 const built=new WeakMap(),bins=new Map()
 const bucket=(x,z)=>Math.floor(x/32)*4096+Math.floor(z/32)
 const authored=new Set(window.UnionStalls||[])
 // Keep curb details out of the counter approach even at a tile boundary.
 // No reserve is needed elsewhere on the same street.
 if(k.shared)k.shared.vendorAt=(x,z,r=0)=>footprints.some(([X,Z,C,S])=>{
   const dx=x-X,dz=z-Z
   if(Math.abs(dx)>r+3||Math.abs(dz)>r+3)return false
   const f=dx*S+dz*C
   return Math.abs(dx*C-dz*S)<1.65+r&&f>-1.26-r&&f<2.55+r
 })
 // Hand-placed district carts share the survey vendor's own staff, floor
 // and occupancy. Only Union Square supplies independent counter walls.
 const district=[window.UnionStalls,window.WallStalls,window.WashingtonStalls,window.TerminalStalls,window.CircleStalls,window.PennStalls]
 for(let site of locations.concat(...district.filter(Array.isArray))){
  const [x,z]=site,id=Math.floor(x/160)+'_'+Math.floor(z/160)
  if(footprints.some(([u,v])=>(x-u)**2+(z-v)**2<2.94**2)||k.portals?.near?.(x,z,3.4)?.length)continue
  footprints.push([x,z,cos(site[2]),sin(site[2])])
  if(!map.has(id))map.set(id,[])
  map.get(id).push(site)
  // The Union Square district already supplies its own counter walls.
  if(authored.has(site))continue
  const a=site[2],type=site[3],market=type>=3&&type<=5
  const body={site,id,x,z,c:cos(a),s:sin(a),market,
    half:market?1.246:type===2||type===7?1.104:.909,
    back:market?.108:-.243,front:market?.859:.638}
  for(let i=Math.floor((x-2)/32);i<=Math.floor((x+2)/32);i++)
   for(let j=Math.floor((z-2)/32);j<=Math.floor((z+2)/32);j++){
     const cell=i*4096+j
     if(!bins.has(cell))bins.set(cell,[])
     bins.get(cell).push(body)
   }
 }
 // Coordinates are local to the cart. Inset the cart by about 2 cm.
 // Only the short condiment tray projects in front of the main cabinet.
 // Keep canopy, wheel, storage, feet and operator space freely accessible.
 function contains(b,dx,dz){
   const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c
   return Math.abs(u)<b.half&&v>b.back&&
     (v<b.front||!b.market&&Math.abs(u-.023)<.476&&v<.914)
 }
 function blocked(x,z,step,eye){
   const close=bins.get(bucket(x,z))
   if(!close)return false
   for(const b of close){
     const dx=x-b.x,dz=z-b.z
     if(Math.abs(dx)>2||Math.abs(dz)>2||!contains(b,dx,dz))continue
     const branch=k.world?.live?.get(b.id)?.detail
     const drawn=built.get(branch)
     if(!drawn||drawn.group.parent!==branch||!drawn.group.visible||
        !branch.visible||!branch.parent?.visible||!drawn.rows.includes(b.site))continue
     if(step!=null&&Math.abs(step-(k.height?.(x,z)||0)-b.site[4]*.001)>.32)continue
     // A restored pose or a late tile can materialize around the eye.
     // Permit movement back out, but never let a landing target do this.
     if(eye){
       const ex=eye.x-b.x,ez=eye.z-b.z
       if(contains(b,ex,ez)&&dx*dx+dz*dz>ex*ex+ez*ez+1e-10)continue
     }
     return true
   }
   return false
 }
 // Store order clocks apart from disposable tile meshes. Walking a
 // block away while coffee is brewing leaves the same order waiting.
 const orders=new Map(),stands=new Map()
 let offered=null
 function live(s){
   const branch=k.world?.live?.get(s.cell)?.detail
   return built.get(branch)?.group===s.group&&s.group.parent===branch&&
     branch.visible&&branch.parent?.visible&&s.group.visible&&s.root.visible
 }
 function act(s){
   // The on-foot controller discards key repeat. Also consume each
   // displayed offer once so a stale button cannot take a new order.
   if(offered!==s||!live(s))return false
   const t=k.time.value,action=s.action,r=s.order
   offered=null;s.action=null
   if(t-s.seen>.55)return false
   if(action==='order'&&r.at===Infinity){
     r.at=t;r.taken=Infinity;r.notified=false
     r.variant=1-r.variant;s.variant=r.variant
     k.vendorVoice?.('order',s)
     return true
   }
   if(action==='take'&&r.taken===Infinity&&r.notified&&t>=r.at+s.spec.wait&&s.dish?.visible){
     r.taken=t
     s.first=Math.hypot(k.eye.x-s.playerX,k.eye.z-s.playerZ)<.28
     return true
   }
   return false
 }
 function register(id,cell,X,Z,yaw,dy,group,operator){
   let order=orders.get(id)
   if(!order){
     order={at:Infinity,taken:Infinity,variant:1,notified:false}
     orders.set(id,order)
   }
   const spec=passSpec(id),Y=(k.height?.(X,Z)||0)+dy*.001
   const grip={y:Y+passY,yaw,amount:1,half:.052,center:barAt}
   const s={id,cell,X,Y,Z,yaw,C:cos(yaw),S:sin(yaw),spec,operator,group,order,grip,
     type:spec.hot?'hotdog':'coffee',variant:order.variant,reverse:new k.T.Quaternion(),
     x:operator.x,y:(k.height?.(operator.x,operator.z)||0)+operator.platform+1.56*operator.scale,z:operator.z,
     offer:{label:'',trigger:()=>act(s)}}
   // Keep the same face, hair and uniform, but leave tinted lenses off
   // in the shade of the umbrella. Give the counter its own gaze cue.
   operator.headStyle=((operator.look>>>7)&31)|4
   operator.look=(operator.look&~3)|1
   stands.set(id,s)
   makePass(k,s)
   return s
 }
 k.vendorStop=(x,z,eye,yaw,pitch)=>{
   if(offered){offered.action=null;offered=null}
   // Do not scan carts, walk the scene or build labels away from these
   // two blocks. Approach from the pavement, never from behind the cart.
   const id=Math.abs(x+666.5)<4.42&&Math.abs(z+5996)<4.42?'franks':
     Math.abs(x+1673)<4.42&&Math.abs(z+5654.5)<4.42?'park-coffee':null
   if(!id)return null
   const s=stands.get(id)
   if(!s||!live(s)||Math.abs(eye-s.Y-1.655)>.413||pitch>.56)return null
   const dx=x-s.X,dz=z-s.Z,u=s.C*dx-s.S*dz-s.spec.at,v=s.S*dx+s.C*dz
   if(v<.90||v>3.82||Math.abs(u)>1.31)return null
   const angle=s.yaw+yaw
   if((v-.33)*cos(angle)-u*sin(angle)<.43*Math.hypot(u,v-.33))return null
   const {hot,wait}=s.spec,r=s.order,now=k.time.value
   if(r.taken!==Infinity)return null
   let label
   if(r.at===Infinity){
     label=hot?'Order a hot dog · mustard':'Order a regular coffee'
     s.action='order'
   }else if(now<r.at+wait||!r.notified){
     label=hot?'Steaming your frank…':'Pouring your coffee…'
   }else if(Math.abs(u)>.73||Math.hypot(u,v-passZ)>1.144||cos(angle)<.53){
     label=hot?'Hot dog ready · step closer':'Coffee ready · step closer'
   }else{
     label=hot?'Take your hot dog':'Take your coffee'
     s.playerX=x;s.playerY=eye;s.playerZ=z;s.playerYaw=yaw
     s.action='take'
   }
   offered=s
   s.offer.label=label;s.seen=now
   return s.offer
 }
 function attendants(){
  if(connected||!k.walkers?.create||!k.eye)return
  connected=true
  const crew=k.walkers,old=crew.extra
  crew.extra=(time,offer,far)=>{
   old?.(time,offer,far)
   for(let i=staff.length-1;i>=0;i--){
    const {actor,group,yaw,stand}=staff[i]
    if(!group.parent?.parent?.parent){
      if(stand){
        if(stands.get(stand.id)===stand)stands.delete(stand.id)
        if(offered===stand)offered=null
        resetCashier(stand)
      }
      staff.splice(i,1);continue
    }
    const {minX,maxX,minZ,maxZ,ground}=group.userData
    const d=Math.hypot(Math.max(0,minX-k.eye.x,k.eye.x-maxX),Math.max(0,minZ-k.eye.z,k.eye.z-maxZ),ground-k.eye.y)
    group.visible=d<(k.eco?103:148)+(group.visible?12:0)
    actor.dir=yaw+.1*sin(.61*time+actor.delay)
    if(stand)table(k,stand,time,Math.hypot(stand.X-k.eye.x,stand.Y+1.53-k.eye.y,stand.Z-k.eye.z))
    if(!group.visible)continue
    const dx=actor.x-k.eye.x,dz=actor.z-k.eye.z
    if(dx*dx+dz*dz>far*far)continue
    actor.gait=.25+.008*sin(time*1.04+actor.delay)
    offer(actor)
   }
  }
 }
 function tile(id,branch){
  built.delete(branch)
  let rows=map.get(id)
  if(!rows)return
  const s=k.busStops?.active?.get(branch)
  rows=rows.filter(([x,z])=>!k.docks?.blocked(x,z,2.03)&&
   !s?.blocks.some(([u,v,C,S,w,d])=>Math.abs((x-u)*C-(z-v)*S)<w+2.22&&Math.abs((x-u)*S+(z-v)*C)<d+2.22)&&
   !s?.poles?.some(([u,v])=>(x-u*.01)**2+(z-v*.01)**2<2.46**2)&&
   !s?.stops?.some(([u,v])=>(x-u)**2+(z-v)**2<4.37**2))
  if(!rows.length)return
  if(!mat){mat=materials(k,printed);printed=null}
  attendants()
  const group=k.inGroup('Carts and market stands',()=>{
   for(let site of rows){
    const [x,z,a,,dy]=site
    k.group(x,(k.height?.(x,z)||0)+dy*.001,z,a,()=>build(k,mat,site))
   }
  })
  branch.add(group)
  built.set(branch,{group,rows})
  const xs=rows.map(q=>q[0]),zs=rows.map(q=>q[1])
  Object.assign(group.userData,{minX:Math.min(...xs),minZ:Math.min(...zs),maxX:Math.max(...xs),maxZ:Math.max(...zs)})
  group.userData.ground=k.height?.(rows[0][0],rows[0][1])||0
  if(connected)for(let [x,z,yaw,type,offset,seed] of rows){
   let actor=k.walkers.create((Math.imul(Math.round(x*100+z*57),597733)^seed)>>>0)
   const counter=k.T?.Group&&k.pigments&&k.time&&kitchen(x,z)
   const m=type>=3&&type<=5,dx=counter?passSpec(counter).at:m?.285:type===6?.226:-.239,dz=counter?-.605:m?-.43:-.61
   actor.x=x+dx*cos(yaw)+dz*sin(yaw)
   actor.z=z-dx*sin(yaw)+dz*cos(yaw)
   actor.platform=offset*.001
   actor.rest=true
   actor.putAway=true
   actor.role=counter?'register':'counter'
   actor.cashier=true
   const stand=counter?register(counter,id,x,z,yaw,offset,group,actor):null
   staff.push({group,actor,yaw,stand})
   // Only four verified park-side pockets have a free standing place
   // beside the pickup ledge. Leave the central aisle and return clear.
   if((x===-666.5&&z===-5996)||(x===-558.5&&z===-5326)||
      (x===-1673&&z===-5654.5)||(x===-301.5&&z===-885)){
     const client=k.walkers.create((Math.imul(Math.round(x*100+z*57),187811)^seed)>>>0)
     client.x=x-.68*cos(yaw)+1.38*sin(yaw)
     client.z=z+.68*sin(yaw)+1.38*cos(yaw)
     client.rest=true
     client.putAway=true
     client.role='order'
     client.pavementGuest='order'
     client.talk=true
     staff.push({group,actor:client,yaw:yaw+PI-Math.atan2(.68+dx,1.38-dz)})
   }
  }
 }
 return {tile,blocked}
}
})()

