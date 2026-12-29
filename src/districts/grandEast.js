'use strict'
// Both curbs of Grand, Lafayette to Mulberry. Edges run left to right
// from the street, indexing the NYC building footprint ring in b.members.
;(()=>{
const red=0x973e2c,ox=0x733628,terra=0xb05c43,cream=0xd3bfa2,buff=0xbda98b,
 stone=0xc3b6a0,slate=0x52524f,iron=0x252825,pale=0xe5dacf,oak=0x603322,
 sage=0x48594f,black=0x181b1d,bronze=0xa07845,tan=0x90624c,copper=0x537570
// BIN, wall height, storeys, cladding, commercial height, facade runs.
// Run fields are left/right vertices, bays, shop keys, fire escape center.
const lots=[
 [1007009,23.6,6,red,4.9,[14,12,4,'loft'],[16,14,18,'entry gallery laf loft',-.153]],
 [1007008,7.42,2,cream,3.94,[4,3,5,'deli landmark'],[3,1,8,'lanlarb coffee leasing']],
 [1003054,17.4,5,terra,4,[0,5,3,'grand'],[5,3,5,'grand social',.16]],
 [1003055,36.8,12,red,4.33,[0,7,2,'hotel']],
 [1003056,38.9,12,terra,4.55,[4,3,3,'retail wine'],[0,4,5,'centre retail']],
 [1075959,22.9,4,stone,7.54,[8,6,7,'portico'],[14,8,27,'police'],[6,3,27,'annex'],[3,14,3,'north']],
 [1003065,31.7,6,tan,5.34,[10,9,7,'odd guild',-.173],[9,7,7,'guild hall'],[0,10,10,'hall studio odd',.18]],
 [1006973,15.99,4,ox,4.12,[4,2,3,'onieal'],[6,4,6,'bar onieal']],
 [1006972,24.1,6,terra,4.56,[4,2,5,'electric supply',.18]],
 [1006971,24.3,6,buff,4.5,[3,2,5,'via magna',-.205]],
 [1003071,18.5,5,buff,4.12,[0,11,11,'market lobby clinic broad'],[11,10,4,'broad']],
 [1003072,11.4,3,ox,3.93,[0,4,2,'bagel']],
 [1003073,10.98,3,red,3.93,[0,3,2,'shop']],
 [1003074,22.65,6,terra,5.2,[1,0,8,'museum mulberry'],[2,1,9,'mulberry museum']]
]
// Lettering, small line, painted surround, type of textile or canopy.
const shops={
 lanlarb:['LAN LARB SOHO','227   CENTRE   STREET',0x27362a,1],
 loft:['154   GRAND','L A F A Y E T T E',sage],entry:['177','LAFAYETTE STREET',iron],gallery:['G A L L E R Y','S O H O',cream],
 laf:['167    LAFAYETTE','THE LOFTS',sage],deli:['DELICATESSEN','BREAKFAST    •    LUNCH',0x243f51,1],
 landmark:['LANDMARK   COFFEE   SHOP','P A N C A K E     H O U S E',0x264257,1],coffee:['COFFEE   SHOP','ESPRESSO    •    LIGHT FARE',0x264257,1],
 leasing:['227   CENTRE','RETAIL   SPACE',black],grand:['GRAND  STREET  SOCIAL','155   GRAND   STREET',0x263f36,2],
 social:['SOCIAL','KITCHEN   &   BAR',0x263f36,2],hotel:['SoLita','S O H O    H O T E L',0x344039,3],
 retail:['161','G R A N D   S T R E E T',iron],wine:['P U R O','W I N E',0x50272a],
 centre:['221   CENTRE','N E W   Y O R K',iron],odd:['ODD  FELLOWS  HALL','165    GRAND    STREET',iron],
 guild:['G R A N D','A T E L I E R',0x35483e,3],hall:['165','O D D    F E L L O W S',iron],studio:['STUDIOS','CENTRE MARKET PLACE',iron],
 onieal:["O N I E A L ’ S",'174   GRAND   STREET',oak,3],bar:['GRAND   STREET','R E S T A U R A N T   •   B A R',oak],
 electric:['LENDY  ELECTRIC','LIGHTING   •   SUPPLY',0x262f36],supply:['ELECTRIC   SUPPLY','176 – 180    GRAND    STREET',0x343438],
 via:['VIA   MAGNA','182    GRAND    STREET',sage],magna:['184   GRAND','L I T T L E    I T A L Y',0x51312b,2],
 market:['M A R K E T','G R A N D    S T R E E T',0x70352e,2],lobby:['173','G R A N D   S T R E E T',iron],
 clinic:['DENTAL','S U I T E    1',0x385261],broad:['173   GRAND','CENTRE MARKET PLACE',0x444446],
 bagel:['GO   BAGELS','FRESH   •   DAILY',0x284536,1],shop:['183    GRAND','N E W   Y O R K',ox,3],
 museum:['ITALIAN  AMERICAN  MUSEUM','L I T T L E     I T A L Y',0x2f2928,3],mulberry:['THE   GRAND   MULBERRY','185     G R A N D',0x353032,3]
}
// Interior ring of the surveyed sidewalk on the 240 Centre island.
// The public sidewalk surface stops short of the steps by up to 2.9 m.
const apron=[[382.16,129.98],[396.78,129.66],[411.84,129.33],[400.01,32.43],
 [398.93,31.55],[396.10,9.09],[384.08,9.77],[384.44,32.22],[382.71,33.93],
 [382.85,57.77],[382.38,93.97]],apronY=-.002
function init(k,b){
 const local=p=>p.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))
 this.apron=local(apron);this.police=local(b.members[1075959]||[])
 this.apronBounds=CityGeo.bbox(this.apron)
 window.CityDoorCut?.(k,b,this,[{id:1007008,h:2.91,head:2.611,fascia:false,trim:0x23382a,cutReach:.532},
   {id:1003054,h:2.943,head:2.682,fascia:false,trim:0x263f36,cutReach:.433}])
}
function walk(x,z){
 const e=this.apronBounds
 if(!e||x<e[0]||x>e[2]||z<e[1]||z>e[3])return null
 return CityGeo.contains(this.apron,x,z)&&!CityGeo.contains(this.police,x,z)?apronY:null
}
const pi=Math.PI,half=pi/2,hex=n=>'#'+n.toString(16).padStart(6,'0')
const displays={
 loft:[6,7,6],gallery:[3,6,3],deli:[2,5,2],landmark:[2,5,2,6],coffee:[2,6,5],leasing:[6],
 grand:[2,1,6],social:[1,6],hotel:[0],retail:[0,6],wine:[1],odd:[6,7,6],guild:[3,0],
 studio:[3,6],onieal:[1,2,1],bar:[1,6,2],electric:[4,6,4],supply:[4,7,4],
 via:[7,6],magna:[2,5],market:[5,2],lobby:[0],clinic:[6],bagel:[2,5],shop:[6,7],museum:[3,0,6],mulberry:[6,0,6]
}
const resources=new WeakMap()
function make(k){
 const T=k.T,r=k.rng(183165),tiles={},brick=new Map()
 const atlas=k.paintSteps(2048,2048,function* windows(c){
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function tile(name,i,j,w,h,draw){
     c.save();c.translate(i,j);c.beginPath();c.rect(0,0,w,h);c.clip();draw()
     c.restore()
     const g=new T.PlaneGeometry(),uv=g.attributes.uv
     for(let n=0;n<uv.count;n++)uv.setXY(n,(i+2+uv.getX(n)*(w-4))/2048,1-(j+2+(1-uv.getY(n))*(h-4))/2048)
     tiles[name]=g
   }
   for(let i=0;i<16;i++){
    tile(i,i%8*256,(i>>3)*384,256,384,()=>{
     const arch=i>=12,split=i%4,trim=['#453931','#2d3030','#ddd0b8','#2a2b29'][split]
     rect(0,0,256,384,'#151716')
     if(arch){c.clearRect(0,0,256,384);c.beginPath();c.arc(128,122,119,pi,0);c.lineTo(247,378);c.lineTo(9,378);c.closePath();c.clip()}
     const sky=c.createLinearGradient(0,0,70,384)
     sky.addColorStop(0,['#6e7e82','#38494e','#626766','#303c43'][i%4]);sky.addColorStop(1,'#191d1d')
     rect(10,7,236,370,sky)
     for(let x=0;x<256;x+=45){
       let y=65+Math.floor(r()*155)
       rect(x,y,44,370,'rgba(13,13,14,.23)')
       for(let j=y+8;j<358;j+=23)rect(x+5,j,31,15,'rgba(10,14,15,.29)')
     }
     if(i%3!==0){
       let H=27+r()*245
       rect(9,4,238,H,i%4===2?'rgba(198,183,153,.69)':'rgba(167,161,149,.36)')
       for(let j=8;j<H;j+=5)rect(9,j,238,2,'#0002')
     }
     const xs=split===1?[86,170]:split===3?[64,128,192]:[128]
     for(let x of [12,...xs,244]){rect(x-4,6,8,373,trim);rect(x-4,7,1.7,366,'#fff5')}
     for(let y of [10,arch?126:185,374]){rect(7,y-6,242,11,trim);rect(7,y+3,242,2,'#fff4')}
     if(split===3)for(let y of [82,277])rect(10,y,236,6,trim)
     if(arch)for(let j=0;j<7;j++){
       c.save();c.translate(128,125);c.rotate((j-3)*pi/8);rect(-2,-121,4,120,trim);c.restore()
     }
     if(arch){c.strokeStyle=trim;c.lineWidth=15;c.stroke()}
     rect(10,0,236,22,'#0004');rect(7,0,13,384,'#0003')
    })
    yield
   }
   // Shelves, illuminated pools inside the shop and the reflected street.
   for(let j=0;j<8;j++){
    tile('room'+j,j*256,768,256,256,()=>{
     let g=c.createLinearGradient(0,0,0,256)
     g.addColorStop(0,'#141716')
     g.addColorStop(.4,['#242627','#33231b','#5f4c3c','#523a28','#624032','#342b21','#20282a','#2e3835'][j])
     g.addColorStop(1,'#222320')
     rect(0,0,256,256,g)
     function words(str,x,y,sz,col){
       c.textAlign='center';c.font='bold '+sz+'px Georgia';c.fillStyle=col;c.fillText(str,x,y,215)
     }
     // Separate window scenes for the hotel, bar, restaurant booths,
     // gallery, lighting supply, blackboard, blinds and vacant retail.
     if(j===0){
       for(let i=24;i<256;i+=25){rect(i,10,2,242,'#b2a3793d');rect(i+3,10,1,242,'#090c12b0')}
       rect(0,153,256,103,'#1f1813');rect(0,148,256,6,'#776041')
       for(let i=12;i<251;i+=6)rect(i,154,1,103,'#644f2a88')
     }else if(j===1){
       for(let y=110;y<188;y+=35){
         for(let i=3;i<253;i+=9+r()*7){
           const h=10+r()*12
           rect(i+2,y-h-6,3,7,'#88765a');rect(i,y-h,7,h,['#6d7358','#9b5d2d','#122f19','#332012'][Math.floor(r()*4)])
           rect(i,y-h+4,7,h*.47,'#ddc8a3af')
         }
         rect(0,y,256,6,'#19130d')
       }
       rect(0,160,256,4,'#975f30');rect(0,164,256,92,'#21150e')
     }else if(j===2){
       for(let i=14;i<230;i+=84){
         rect(i,77,53,66,'#161513');rect(i+4,81,45,58,'#bcb8a8')
         rect(i+11,93,31,34,'#56473a')
       }
       rect(0,147,256,85,'#521f18')
       for(let i=0;i<250;i+=68){rect(i,173,60,7,'#cec7b4');rect(i+27,180,6,61,'#221e1d')}
     }else if(j===3){
       rect(15,42,130,112,'#35291c');rect(19,46,122,104,'#d3c1ab')
       rect(25,52,110,92,'#655844');rect(30,83,96,36,'#231909')
       rect(166,38,73,166,'#241810')
       for(let i=0;i<8;i++)rect(171,84+i*6,59-r()*19,2,'#bdb097')
     }else if(j===4){
       for(let i=14;i<255;i+=31){
         let t=86+r()*78;rect(i,0,1,t,'#150c09')
         c.fillStyle='#e5b574';c.beginPath();c.arc(i,t,10,0,2*pi);c.fill()
         rect(i-5,t-14,10,6,'#745120')
       }
     }else if(j===5){
       rect(34,35,188,168,'#8e6646');rect(38,39,180,160,'#151816')
       words('C A F É',128,76,18,'#e9cf99')
       for(let i=0;i<5;i++){
         rect(55,91+i*18,80+r()*37,3,'#ddd3bd');rect(180,91+i*18,19,3,'#ddd3bd')
       }
     }else if(j===6){
       for(let y=0;y<256;y+=6)rect(0,y,256,4,'#a99e84ad')
       for(let x of [18,125,238])rect(x,0,3,256,'#12141185')
     }else{
       rect(0,112,256,7,'#132124')
       rect(95,81,62,17,'#d9cbb1')
       words('OPEN',126,94,11,'#77271d')
     }
     for(let x=24+j*5;x<248&&j<4;x+=109){
       const t=48+r()*33
       rect(x,0,1,t,'#16110d')
       let bulb=c.createRadialGradient(x,t,1,x,t,20)
       bulb.addColorStop(0,'#ffcf8aca');bulb.addColorStop(1,'#ffd08000')
       rect(x-30,t-30,60,60,bulb);rect(x-4,t,9,4,'#fff5ce')
     }
     for(let i=0;i<256;i+=68){
       rect(i,0,67,156,'#a7c0ce21');for(let u=i+2;u<i+59;u+=17)for(let v=6;v<112;v+=27)rect(u,v,11,19,'#13181d44')
     }
     rect(0,188,256,23,'#17161599');rect(0,211,256,45,'#161716')
    })
    yield
   }
   for(const [i,[key,[name,sub,color]]] of Object.entries(shops).entries()){
    tile(key,i%4*512,1024+(i>>2)*128,512,128,()=>{
     let light=color!==cream
     rect(0,0,512,128,hex(color));rect(2,3,508,2,'#f3d49c77');rect(0,120,512,2,'#f1dcc788')
     const supply=key==='electric'||key==='supply',pub=key==='onieal'||key==='bar'
     c.textAlign='center';c.fillStyle=supply?'#e86746':pub?'#e9c981':light?'#f1e5ce':'#242323'
     c.font=(key==='hotel'||pub?'italic ':'')+'bold '+(key==='bagel'||key==='hotel'?62:51)+'px '+(i%4===1||supply?'Arial':'Georgia')
     c.fillText(name,256,73,462);c.fillStyle=light?'#ceb995':'#574435'
     c.font='bold 21px Arial';c.fillText(sub,256,106,450)
    })
    yield
   }
 })
 const enamel=new T.MeshStandardMaterial({map:atlas,roughness:.52,emissiveMap:atlas,emissive:0x363433,alphaTest:.4})
 enamel.onBeforeCompile=s=>{
   // Galvanized lettering occupies the bottom half of the sheet. Only
   // glazed rectangles get the moving, cool grazing reflection.
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     if(vMapUv.y>.5){
       vec3 eye=normalize(vViewPosition);
       vec3 ray=reflect(-eye,normal)*mat3(viewMatrix);
       float edge=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
       float sky=smoothstep(.06,.52,ray.y);
       float band=.83+.17*step(.32,fract(ray.x*5.+ray.z*6.));
       totalEmissiveRadiance+=mix(vec3(.035,.046,.054),vec3(.24,.325,.416),sky)*(.295+.92*edge)*band;
     }`)
 }
 const clay=k.paintSteps(512,512,function* masonryGrain(c){
   c.fillStyle='#eedbc6';c.fillRect(0,0,512,512)
   for(let i=0;i<32;i++)for(let j=-1;j<11;j++){
     let x=(j+i%2*.5)*512/11,y=i*16,v=179+r()*73
     c.fillStyle='rgb('+v+','+(v-8+r()*14)+','+(v-10+r()*14)+')';c.fillRect(x,y,45,14.9)
     c.fillStyle='#1c151037';c.fillRect(x,y,45,1.5)
   }
   for(let i=0;i<24000;i++){
     if(i%1536===0)yield
     c.fillStyle=r()<.5?'#fafafa29':'#231c1333';c.fillRect(r()*512,r()*512,2,2)
   }
 })
 clay.wrapS=clay.wrapT=T.RepeatWrapping;clay.repeat.set(.431,.431)
 function masonry(c){
   if(c===stone||c===cream)return c
   if(!brick.has(c))brick.set(c,new T.MeshStandardMaterial({color:c,map:clay,bumpMap:clay,bumpScale:.011,roughness:.89}))
   return brick.get(c)
 }
 // The ghost tenement at Grand Mulberry is made up of raised brick dots.
 // Illuminate their hemisphere relief in texture space at walking distance.
 const dotted=masonry(terra).clone()
 dotted.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 wall=vMapUv/.431;
     vec2 pitch=vec2(3.102,3.39);
     vec2 q=abs((fract(wall/pitch)-.5)*pitch);
     float surround=step(1.06,q.x)+step(.955,q.y);
     float band=1.-smoothstep(.061,.116,abs(length(vec2(q.x,q.y-.413))-1.018));
     vec2 cell=wall/vec2(.104,.0725);
     float fade=1.-smoothstep(.64,1.75,max(fwidth(cell.x),fwidth(cell.y)));
     vec2 uv=(fract(cell)-.5)*vec2(2.96,2.08);
     float bump=(1.-smoothstep(.68,.97,length(uv)))*fade;
     float value=1.+bump*(.17+.72*uv.y-.19*uv.x);
     diffuseColor.rgb*=mix(1.,value,clamp(surround+band,0.,1.));
   `)
 }
 return {tiles,enamel,masonry,dotted}
}
function build(k,b,lod){
 const T=k.T,B=k.box,P=k.plane,G=k.group,R=k.rod,near=lod===0,far=lod===2
 let art=resources.get(k)
 if(!far&&!art){
   art=make(k)
   k.phases(function publishGrand(){resources.set(k,art)})
 }
 const {tiles,enamel,masonry,dotted}=art||{},m=new T.Matrix4()
 function card(key,x,y,z,w,h){
   m.makeScale(w,h,1);m.setPosition(x,y,z);k.add(tiles[key],enamel,m)
 }
 function wall(p,lo,h,c,fronts=[]){
   const poly=p.map(([x,z])=>new T.Vector2(x,z))
   const roof=new T.ShapeGeometry(new T.Shape(poly))
   // ShapeGeometry winds towards +Z. Invert its local Y and Z for up.
   m.makeScale(1,1,-1);m.premultiply(new T.Matrix4().makeRotationX(half));m.setPosition(0,h,0)
   // Reverse the cap winding as kit batches all transforms into world space.
   const idx=roof.index.array
   for(let i=0;i<idx.length;i+=3){const a=idx[i];idx[i]=idx[i+2];idx[i+2]=a}
   k.add(roof,slate,m);roof.dispose()
   for(let i=0;i<p.length;i++){
     let j=(i+1)%p.length,[x,z]=p[i],[u,v]=p[j],w=Math.hypot(u-x,v-z)
     let floor=lo
     if(!far)for(let [a,d,y] of fronts){
       if((i-d+p.length)%p.length<(a-d+p.length)%p.length)floor=y
     }
     if(w>.003&&h>floor)P((x+u)/2,(h+floor)/2,(z+v)/2,w,h-floor,near&&floor===lo?masonry(c):c,-Math.atan2(z-v,x-u))
   }
 }
 function shop(key,w,h,seed){
   const [,,paint,cloth]=shops[key],trim=key==='onieal'||key==='bar'?bronze:paint
   const panes=w>10?5:w>5.7?3:2,span=(w-.32)/panes
   const door=key==='hotel'?0:seed%panes,panel=h-.91,deep=near?.81:.035,display=displays[key]||[0,7]
   P(0,h/2,-deep-.03,w,h,black)
   if(!near){card('room'+display[0],0,panel*.5,-.02,w-.27,panel);card(key,0,h-.45,.039,w-.29,.86);return}
   B(0,.055,-deep*.5,w,.11,deep+.35,slate)
   B(0,h-.09,-deep*.5,w,.16,deep+.54,paint)
   for(let sign of [-1,1])B(sign*(w/2-.106),h*.5,-.22,.212,h,1.07,paint)
   for(let i=0;i<panes;i++){
     let x=span*(i+.5-panes*.5),entry=i===door,width=span-.095
     let f=entry?-.52:.024
     B(x,1.51,-.87,width,2.98,.05,0x36281e)
     card('room'+(entry?7:display[i%display.length]),x,panel*.5,f-.035,width,panel-.11)
     for(let j of [-1,1]){
       B(x+j*(span/2-.026),panel*.5,-.214,.079,panel,.68,trim)
       if(entry)B(x+j*width*.5,panel*.5,-.24,.063,panel,.71,oak)
     }
     if(entry){
       B(x,1.28,f,.073,2.48,.11,paint)
       for(let s of [-1,1])B(x+s*.117,1.17,f+.088,.032,.56,.058,bronze)
       B(x,.13,f,.958*width,.17,.085,bronze)
       B(x,2.46,f,width,.095,.073,trim)
       B(x,.11,-.24,width,.1,.84,slate)
     }else{
       B(x,.258,f,width,.49,.12,paint)
       B(x,.249,f+.061,width-.135,.34,.046,black)
       B(x,.521,f+.065,width,.064,.135,trim)
       if(span>2.46)B(x,1.49,f,.055,2.02,.079,trim)
     }
     B(x,panel-.37,f,width,.075,.116,trim)
     for(let t=-1;t<=1;t++)P(x+t*width*.25,panel-.17,f+.03,.038,.34,trim)
   }
   B(0,h-.46,.05,w,.94,.22,paint)
   B(0,h-.952,.14,w,.073,.206,trim)
   card(key,0,h-.46,.165,Math.min(w-.31,8.7),.818)
   if(cloth){
     const length=key==='hotel'?2.08:cloth===3?1.03:1.23
     const y=Math.min(3.05,h-.91),fall=cloth===3?.03:.48,drop=y-fall
     const stripe=cloth===2?cream:paint,ang=Math.atan2(fall,length)
     B(0,y-fall*.5,length*.5,w-.085,.063,Math.hypot(length,fall),paint,0,ang)
     B(0,drop-.15,length,w-.08,.36,.089,paint)
     if(cloth===2)for(let i=0;i<14;i++)B((i-6.5)*(w-.28)/14,y-fall*.5+.032,length*.5,(w-.28)/33,.015,Math.hypot(length,fall),stripe,0,ang)
     if(cloth===1&&key!=='lanlarb')card(key,0,drop-.147,length+.048,Math.min(5.2,w-.29),.334)
     else{
       P(0,drop-.265,length+.052,w-.088,.026,cloth===2?cream:bronze)
       if(cloth===2)for(let i=0;i<14;i++)P((i-6.5)*(w-.28)/14,drop-.121,length+.049,(w-.28)/33,.247,cream)
     }
     for(let s of [-1,1])R(s*(w/2-.28),y+.57,.17,s*(w/2-.28),drop-.09,length,.027,iron,5)
   }
   for(const s of [-1,1]){
     let x=s*w*.324
     B(x,h-.063,.31,.028,.038,.52,iron)
     B(x,h-.09,.554,.23,.101,.162,iron)
     P(x,h-.143,.554,.16,.125,0xffdb94,0,half)
   }
 }
 function escapeAt(x,lo,h,step,n,w){
   const span=Math.min(3.73,w*.64)
   for(let i=0;i<n;i++){
     let y=lo+step*i+.31
     B(x,y,.628,span,.109,1.204,iron)
     for(let v of [.39,.98])B(x,y+v,1.21,span,.045,.046,iron)
     for(let sign of [-1,1]){
       B(x+sign*span/2,y+.98,.631,.042,.045,1.2,iron)
       B(x+sign*span*.42,y-.261,.552,.06,.077,1.13,iron,0,-.48)
     }
     for(let j=-7;j<=7;j++)B(x+j*span/14,y+.51,1.21,.024,.99,.029,iron)
     if(i===n-1)break
     for(let z of [.46,1.03])R(x-span*.355,y,z,x+span*.355,y+step,z,.031,iron,4)
     for(let j=1;j<12;j++)B(x+span*.71*(j/12-.5),y+j*step/12,.75,.218,.041,.56,iron)
   }
 }
 function facade(bin,w,h,n,color,lo,bays,keys,escape){
   const names=keys.split(' '),odd=bin===1003065,mul=bin===1003074,sol=bin===1003056||bin===1003055
   const loft=bin===1007009,corner=bin===1007008,neon=bin===1006972
   const pitch=(h-lo-.44)/(n-1),step=(w-.46)/bays
   const trim=odd?0xb28d70:mul?red:sol?0x723527:loft?cream:corner?0xb09680:color===buff?cream:tan
   for(let i=0;i<names.length;i++)G((i+.5-names.length*.5)*w/names.length,0,0,0,()=>shop(names[i],w/names.length,lo,bin+i))
   P(0,(lo+h)/2,.025,w-.018,h-lo,mul&&near?dotted:masonry(color))
   B(0,lo,.115,w,.211,.355,trim)
   B(0,h-.194,.114,w,.32,.431,odd?buff:trim)
   if(near){
     B(0,h-.357,.142,w,.084,.527,slate)
     B(0,h-.068,.171,w,.128,.612,trim)
   }
   if(odd){
     const belt=lo+3*pitch
     P(0,belt+pitch,.042,w-.04,2*pitch,masonry(terra))
     B(0,belt-.13,.38,w,.632,.82,buff)
     B(0,belt-.432,.274,w,.152,.622,tan)
     if(near)for(let j=0;j<w-.3;j+=.37)B(j-w/2+.19,belt-.43,.57,.18,.36,.32,cream)
     for(let j of [1,bays-1]){
       B((j-bays*.5)*step,lo+1.5*pitch,.33,.778,3*pitch,.57,tan)
       B((j-bays*.5)*step,belt-.84,.45,1.03,.487,.68,buff)
     }
   }
   for(let i=0;i<n-1;i++){
     const y0=lo+i*pitch
     if(loft||sol||neon||corner||mul)B(0,y0+.13,.08,w,.14,.225,trim)
     for(let j=0;j<bays;j++){
       let x=step*(j+.5-bays*.5)
       let a=(sol&&i===0)||(neon&&i===0)||loft&&i===n-2
       let wide=step*(a?.887:loft?.694:mul?.582:sol?.765:odd?.49:corner?.79:.59),ht=pitch*(odd?.591:corner?.81:mul?.656:.692)
       let y=y0+pitch*.517
       const key=(bin+17*j+7*i)%12
       if(near&&!a)B(x,y,.056,wide+.175,ht+.159,.081,black)
       card(a?12+key%4:key,x,y,near?.102:.078,wide,ht)
       if(near){
         B(x,y-ht/2-.09,.16,wide+.328,.151,.278,trim)
         if(!mul&&!sol)B(x,y+ht/2+.114,.125,wide+.258,.171,.239,trim)
         if((loft||neon||sol||odd)&&j<bays-1)B(x+step*.5,y,.119,step*.083,pitch-.201,.198,odd&&i===4?cream:color)
         if(!sol&&!mul&&!neon&&key===7){
           B(x+.126,y-.23,.266,.806,.38,.41,pale)
           P(x+.126,y-.23,.476,.671,.248,slate)
           for(let l=0;l<4;l++)P(x+.126,y-.326+l*.063,.481,.675,.012,buff)
         }
       }
     }
   }
   if(!near)return
   if(escape)escapeAt(w*escape,lo,h,pitch,n-1,w)
   if(corner||loft||odd||neon){
     for(let j=0;j<=bays;j++){
       const x=(j-bays*.5)*step
       const top=corner?2.41:lo-.95
       B(x,top/2,.182,.248,top,.325,corner?cream:iron)
       for(let y of [.249,top-.153])B(x,y,.225,.39,.298,.43,trim)
     }
   }
 }
 function portico(w,bays,side){
   const core=side==='portico'||side==='police'
   const pitch=w/bays
   P(0,3.85,-.35,w,7.7,masonry(stone))
   B(0,.29,-.11,w,.58,1.02,0x837e75)
   B(0,7.47,.24,w,.48,.68,buff)
   B(0,19.14,.36,w,.447,.92,cream)
   B(0,19.52,.166,w,.334,.64,stone)
   B(0,22.76,.16,w,.346,.561,cream)
   if(near)for(let l=1;l<14;l++)P(0,l*.529,.015,w,.031,0x73695b)
   for(let j=0;j<bays;j++){
     const col=j-(bays-1)/2,entry=Math.abs(col)<=1&&core,x=col*pitch,span=pitch*.628
     card(13,x,entry?3.36:3.95,.026,span,entry?5.72:4.61)
     if(near){
       for(let s of [-1,1])B(x+s*(span/2+.109),2.78,.157,.198,4.56,.463,cream)
       const r=span/2+.13
       for(let t=-4;t<=4;t++){
         const a=t*pi/9
         B(x+Math.sin(a)*r,5.02+Math.cos(a)*r,.141,r*.343,t===0?.436:.254,.41,cream,0,0,-a)
       }
       if(entry){
         B(x,1.934,.106,.091,2.73,.14,iron)
         for(let s of [-1,1])B(x+.156*s,1.86,.177,.041,.48,.076,bronze)
         for(let t=-6;t<=6;t++)P(x+t*span/14,2.542,.192,.043,3.88,iron)
         for(let y of [1.08,3.42,4.53])B(x,y,.196,span,.094,.068,iron)
       }else{
         for(let t=-4;t<=4;t++)P(x+t*span/10,3.21,.117,.034,3.14,iron)
         P(x,1.621,.118,span,.095,iron)
       }
     }
     for(let i=0;i<3;i++){
       const y=[10.38,15.83,21.13][i],a=span*(i===2?.84:1.),h=i===2?2.06:i===1?3.05:3.82
       card((i+j)%2?7:1,x,y,.069,a,h)
       if(!near)continue
       B(x,y-h/2-.11,.18,a+.435,.22,.331,cream)
       B(x,y+h/2+.128,.184,a+.441,.215,.432,cream)
       if(!i)for(let s of [-1,1])B(x+s*a*.285,y+h/2+.469,.23,a*.627,.159,.471,buff,0,0,-s*.286)
     }
     if(near&&j<bays-1){
       B(x+pitch*.5,13.201,.179,.52,10.67,.419,stone)
       for(let y of [8.01,18.38])B(x+pitch/2,y,.28,.815,.45,.6,cream)
     }
   }
   if(!core)return
   const width=3.65*pitch
   B(0,7.524,.832,width,.619,1.77,cream)
   for(let j=-1.5;j<=1.5;j+=1){
     const x=j*pitch
     R(x,7.8,1.034,x,18.62,1.034,.511,cream,near?14:6)
     B(x,8.032,1.034,1.34,.782,1.34,stone)
     B(x,18.27,1.034,1.43,.864,1.43,stone)
     if(near){
       for(let y of [8.44,17.68,18.68])R(x,y,1.034,x,y+.214,1.034,.672,buff,12)
       for(let t=-3;t<=3;t++)P(x+Math.sin(t*.414)*.507,13.07,1.034+Math.cos(t*.414)*.507,.06,9.16,0xa79783,t*.414)
     }
   }
   B(0,19.26,.757,width,.998,1.956,stone)
   B(0,19.784,.862,width+.52,.178,2.195,cream)
   const relief=new T.Shape()
   relief.moveTo(-width*.5,19.87);relief.lineTo(0,22.74);relief.lineTo(width*.5,19.87);relief.closePath()
   const tri=new T.ShapeGeometry(relief)
   k.add(tri,buff,m.makeTranslation(0,0,1.72));tri.dispose()
   for(let s of [-1,1])B(s*width*.25,21.28,1.7,Math.hypot(width*.5,2.86)+.36,.26,.577,cream,0,0,-s*Math.atan2(2.86,width*.5))
   if(near){
     for(let i=-8;i<=8;i++)B(i*width/19,19.946,1.925,.162,.271,.164,cream)
     for(let i=0;i<4;i++)B(0,(4-i)*.071,.324+i*.284,width,.142*(4-i),.327,stone)
     R(0,21.044,1.72,0,21.044,2.017,.768,stone,16)
     R(0,21.044,2.012,0,21.044,2.087,.588,cream,12)
     for(let j=0;j<12;j++)B(Math.sin(j*pi/6)*.819,21.044+Math.cos(j*pi/6)*.819,1.927,.114,.209,.16,cream,0,0,-j*pi/6)
     for(let s of [-1,1]){
       const x=2*pitch*s
       for(let y of [4.14,5.09])B(x,y,.46,.07,.125,.86,iron)
       B(x,4.63,.84,.345,.71,.32,0xe8c794)
       B(x,5.02,.84,.497,.162,.492,iron)
     }
   }
 }
 function police(p){
   if(!far){
     // Dry-set flags at the existing sidewalk's inner edge. The UVs are
     // already in world metres. The upward cap sits below grade by 2 mm.
     const cap=new T.ShapeGeometry(new T.Shape(apron.map(([x,z])=>new T.Vector2(x,z))))
     const idx=cap.index.array
     for(let i=0;i<idx.length;i+=3){let a=idx[i];idx[i]=idx[i+2];idx[i+2]=a}
     m.makeScale(1,1,-1);m.premultiply(new T.Matrix4().makeRotationX(half));m.setPosition(0,apronY,0)
     k.add(cap,k.shared?.cityFlags||stone,m);cap.dispose()
   }
   // The north garage, mansard dormers and clock drum use the different
   // measured roof sections of the old headquarters.
   wall([p[15],p[16],p[0],p[2]],-.23,7.9,stone)
   wall([p[3],p[6],p[8],p[14]],-.23,22.9,stone,[[8,6,7.52],[14,8,7.52],[6,3,7.52],[3,14,7.52]])
   wall([[385.4,36.6],[396.5,36.2],[407.1,117.9],[385.3,117.9]],22.84,25.29,0x59706b)
   for(let [x,z,r] of [[391.56,39.58,6],[396.18,119.37,9.71]]){
     R(x,22.9,z,x,27,z,r,slate,8)
     R(x,26.76,z,x,27.26,z,r*1.036,cream,8)
     if(!far)for(let j=0;j<8;j++)G(x,0,z,j*pi/4+pi/8,()=>card(12,0,24.77,r*.925,1.481,2.96))
   }
   G(393.7,0,79.44,0,()=>{
     R(0,22,0,0,37.9,0,6.18,stone,far?12:32)
     for(let [y,r] of [[28.5,6.818],[37.96,6.72],[39.02,6.21]])R(0,y-.292,0,0,y+.292,0,r,cream,far?12:24)
     if(!far)for(let i=0;i<12;i++)G(0,0,0,i*pi/6,()=>{
       card(13,0,33.31,6.207,1.79,6.247)
       if(near)R(1.632,28.67,6.06,1.632,37.81,6.06,.288,cream,8)
     })
     const profile=[[6.07,38.58],[6.28,39.92],[5.98,42.49],[5.28,44.24],[4.19,46.94],[2.26,48.31],[1.5,48.4],[1.43,50.96],[1.61,51.35],[1.02,52.15],[.29,52.79]]
     const dome=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),far?10:36)
     k.add(dome,copper);dome.dispose()
     R(0,52.2,0,0,54.86,0,.113,bronze,6)
     if(far)return
     for(let j=0;j<12;j++)G(0,0,0,j*pi/6,()=>{
       if(near)for(let i=1;i<7;i++)R(0,profile[i-1][1],profile[i-1][0],0,profile[i][1],profile[i][0],.076,0x72948a,4)
       if(near)R(0,48.42,1.52,0,51.16,1.52,.113,cream,5)
       if(j%3===0){
         R(0,39.99,5.78,0,39.99,6.417,1.966,stone,near?24:10)
         R(0,39.99,6.421,0,39.99,6.53,1.535,pale,near?24:10)
         for(let i=0;i<12;i++)B(Math.sin(i*pi/6)*1.29,39.99+Math.cos(i*pi/6)*1.29,6.55,.116,.282,.055,black,0,0,-i*pi/6)
         R(0,39.99,6.6,.646,40.47,6.6,.071,black,4);R(0,39.99,6.6,-.967,40.618,6.6,.054,black,4)
       }
     })
   })
 }
 // Approximate upper works, aligned to survey setback heights.
 function deck(x,z,w,d,y,h,c,ry=0){
   B(x,(y+h)/2,z,w,h-y,d,c,ry)
   if(far)return
   B(x,h,z,w+.22,.16,d+.22,slate,ry)
   if(h-y<2.1)return
   G(x,0,z,ry,()=>{for(let s of [-1,1])G(0,(y+h)/2,d*s/2,s>0?0:pi,()=>{
     for(let j=0,n=Math.floor(w/2.3);j<n;j++)card(7,(j+.5-n/2)*w/n,0,.055,1.33,Math.min(2.11,(h-y)*.67))
   })})
 }
 function building([bin,h,n,c,lo,...fronts]){
   const p=b.members[bin];if(!p)return
   if(bin===1075959)police(p)
   else if(bin===1003055){
     wall(p,-.28,6.1,c,[[0,7,lo]])
     wall([p[0],[344.57,165.35],[337.14,165.49],p[7]],6.1,h,c)
     deck(340.72,155.41,7.21,2.82,h,41.5,tan)
   }else wall(p,-.28,h,c,fronts.map(([a,d])=>[a,d,lo]))
   if(bin===1003054)deck(334.88,163.11,4.13,5.06,h,20.24,terra)
   if(bin===1003056){
     deck(352.34,162.68,15.4,19.85,h,42.8,terra,.016)
     deck(348.1,165.71,6.43,13.81,42.8,46.49,tan,.016)
   }
   if(bin===1003065)deck(392.39,166.83,4.15,10.18,h,35.9,terra,.08)
   if(bin===1006972){
     deck(439.53,109.61,11.17,14.13,h,28.11,tan,.16)
     deck(449.38,115.65,2.87,9.03,h,32.42,red,.158)
   }
   if(bin===1006971)deck(460.3,98.05,4.27,8.52,h,28.41,buff,.234)
   if(bin===1003071){
     deck(438.76,152.11,27.82,9.52,h,25,buff,.159)
     deck(434.75,154.42,5.44,4.32,25,26.8,slate,.16)
   }
   if(bin===1003074){
     deck(474.1,149.04,15.63,14.27,h,27.12,slate,.164)
     deck(473.17,148.76,8.53,7.01,27.12,31.39,slate,.164)
   }
   if(far)return
   for(const [a,d,bays,keys,escape] of fronts){
     const [x,z]=p[a],[X,Z]=p[d],w=Math.hypot(X-x,Z-z)
     G((x+X)/2,0,(z+Z)/2,-Math.atan2(Z-z,X-x),()=>{
       if(bin===1075959)portico(w,bays,keys)
       else facade(bin,w,h,n,c,lo,bays,keys,escape)
     })
   }
 }
 if(far)lots.forEach(building)
 else k.phases(...lots.map(lot=>function grandFront(){building(lot)}))
}
window.Landmarks||={}
window.Landmarks.grandEast={phased:true,phaseMid:true,bins:lots.map(row=>String(row[0])),combine:true,north:32.6,h:54.86,init,walk,build}
})()
