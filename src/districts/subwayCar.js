// Nassau Street • rideable R160A-style A cars in a directed, floor-relative frame.
// One immutable atlas. The two door meshes and the window program use the same travel.
;(()=>{
 const W=2048,H=1024,depth=3.048,half=1.524,sides=[1,-1],bays=[-4.58,0,4.58],stops=[-6.87,-2.29,2.29,6.87]
 const cache=new WeakMap()
 const {min,max,sin,cos,PI,hypot,abs}=Math
 const paint=(k,phase)=>{
   const {T}=k,jobs=[]
   const sheet=document.createElement('canvas')
   sheet.width=W;sheet.height=H
   const c=sheet.getContext('2d',{willReadFrequently:true}),tiles={}
   let seed=8585
   function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   function tile(key,x,y,w,h,f,ink='#192124'){
     tiles[key]=[(x+2)/W,1-(y+h-2)/H,(w-4)/W,(h-4)/H]
     jobs.push(()=>{
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
       rect(0,0,w,h,ink);f?.(w,h);c.restore()
     })
   }
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   function text(x,y,label,size,width,ink='#f8f8f6',align='center',face='bold',font='Arial'){
     c.fillStyle=ink;c.textAlign=align;c.font=face+' '+size+'px '+font;c.fillText(label,x,y,width)
   }
   function disk(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()}
   function path(color,weight,points){
     c.beginPath()
     for(let i=0;i<points.length;i+=2)if(i)c.lineTo(points[i],points[i+1]);else c.moveTo(...points.slice(0,2))
     c.strokeStyle=color;c.lineWidth=weight;c.stroke()
   }
   const blue='#164b96',white='#f5f3ed',ink='#0d161b',yellow='#ffc446',brown='#94511c',red='#c73529',mint='#55c8b2'
   function bullet(x,y,l,size,bg,fg='#fff'){
     rect(x-size*.92,y-size*.94,size*1.84,size*1.88,bg===yellow?'#f3e8bf':'#25525b');text(x,y+.54*size,l,1.51*size,size*1.69,fg)
   }
   function access(x,y,r){
     c.save();c.translate(x,y);c.scale(r*.01,r*.01)
     disk(-12,-69,14,white)
     path(white,12,[-12,-49,-9,-9,30,-9,50,42,68,33])
     path(white,11,[-9,-29,21,-29])
     c.beginPath();c.arc(-18,14,38,.15,4.38);c.strokeStyle=white;c.lineWidth=11;c.stroke();c.restore()
   }
   const pixels=c.createImageData(512,512)
   for(let row=0;row<512;row+=64)phase(function jTerrazzo(){
     const a=pixels.data
     let s=seed
     for(let i=row*2048,end=(row+64)*2048;i<end;i+=4){
       s=(Math.imul(s,1664525)+1013904223)>>>0
       const q=s>>>24,v=62+((s>>>11)%13)+(q<238?0:q<248?-18:56)
       a[i]=v;a[i+1]=v+3;a[i+2]=v+6;a[i+3]=255
     }
     seed=s
   })
   function grain(){
     c.putImageData(pixels,0,0)
     for(let col of ['#efe9d356','#28252b89','#9987713b','#d4e1e34c']){
       c.fillStyle=col
       for(let i=0;i<470;i++)c.fillRect(rand()*512,rand()*512,.95+rand()*3.2,.75+rand()*2.1)
     }
   }
   tile('tread',0,0,512,512,grain)
   tile('grain',0,512,512,256,(w,h)=>{
     const grad=c.createLinearGradient(0,0,0,h)
     for(let [p,k] of [[0,'#bab8ad'],[.15,'#f2efe8'],[.26,'#e1e4e3'],[.66,'#e4e5e0'],[.83,'#eae9e5'],[1,'#b5b6b6']])grad.addColorStop(p,k)
     rect(0,0,w,h,grad)
     for(let color of ['#67634220','#58555c19','#ffffff4b','#ffffff2a']){
       c.fillStyle=color
       for(let i=0;i<250;i++)c.fillRect(rand()*w,rand()*h,rand()*245,.3+rand()*.82)
     }
   })
   tile('white',0,768,88,96,null,'#fff')
   // The tiniest hardware should sample one white texel at every distance.
   // Mapping the whole swatch over a thin rail pulled neighboring art into mips.
   tiles.white=[44/W,1-816/H,0,0]
   tile('number',88,768,204,96,()=>text(102,76,'8585',78,176),ink)
   tile('mate',292,768,204,96,()=>text(102,76,'8584',78,176),ink)
   tile('flag',160,864,160,96,()=>{
     for(let j=0;j<13;j++)rect(0,7*j+2,164,7,j%2?white:'#b63737')
     rect(0,2,68,49,'#163569')
     for(let i=0;i<6;i++)for(let j=0;j<5;j++)rect(5+i*11,6+9*j,3,3,white)
   },white)
   tile('roundel',0,864,160,160,()=>{
     rect(5,5,150,150,white)
     bullet(80,47,'RAIL',27,blue)
     text(80,98,'New York City',18,121,blue);text(80,117,'Subway',18,88,blue)
   },'#c2c3bd')
   // Sampled slots are prefiltered by their own mips on a receding ceiling.
   for(let j=0;j<2;j++)tile('vent'+j,160+j*80,960,80,64,()=>{
     const n=3+j
     for(let i=0;i<n;i++){
       let y=5+(i+.5)*54/n
       rect(0,y-14/n,80,29/n,'#586062')
       rect(0,y-14/n,80,4/n,'#353f43')
       rect(0,y+17/n,80,5/n,'#f4f5ef')
     }
   },j?'#c1c7c7':'#d7dad4')
   tile('noexit',320,864,192,74,()=>text(96,53,'No Exit',43,159),red)
   tile('crew',320,938,192,86,()=>{text(96,36,'Train crew',26,161);text(96,67,'only',27,140)},ink)

   // Original FIND graphics. Constant slot sizes allow changes by UV, never by upload.
   const outbound=[['Canal St','6NQRW'],['Bowery',''],['Essex St','FM'],['Marcy Av','M'],['Hewes St','M'],['Lorimer St','M'],['Flushing Av','M'],['Myrtle Av','M'],['Kosciuszko St','']]
   const inbound=[['Bowery',''],['Canal St','6NQRW'],['Chambers St','456'],['Fulton St','2345AC'],['Broad St','']]
   function line(x,y,letter,r){
     const color='NQRW'.includes(letter)?yellow:'456'.includes(letter)?'#168751':'AC'.includes(letter)?blue:'FM'.includes(letter)?'#e56722':letter==='L'?'#858788':'#b42e2e'
     bullet(x,y,letter,r,color,color===yellow?ink:'#fff')
   }
   for(let rev of [0,1]){
     tile('find'+rev,512,144*rev,1024,144,(w,h)=>{
       rect(4,4,w-8,h-8,'#101316');rect(9,9,209,126,'#f3f4e8')
       rect(9,9,209,40,ink);text(114,36,rev?'Broad St':'Jamaica Center',23,186)
       bullet(50,90,'J',32,brown);text(145,85,'Nassau St',22,118,ink);text(145,109,'Local',22,117,ink)
       text(236,24,'Next stops',17,121,white,'left')
       rect(237,32,764,1,'#839198')
       const route=rev?inbound:outbound
       for(let i=0;i<route.length;i++){
         const [name,connect]=route[i],x=272+i*86
         if(i<route.length-1)rect(x,50,86,2,'#535356')
         disk(x,51,8,'#3f4945')
         text(x,83,name,15,81)
         for(let [j,l] of [...connect].entries())line(x+14*(j-(connect.length-1)/2),103,l,7.3)
         if(i===route.length-1)text(x,128,rev?'Last stop':'More stops →',11,81,'#e5e3d9')
       }
       if(rev){text(884,69,'Broad St',31,193);text(884,99,'Last stop',16,178)}
     })
     tile('dest'+rev,512+rev*384,288,384,80,()=>{
       text(35,59,'J',50,54,'#ffaa51','center','bold','monospace')
       text(210,36,rev?'BROAD ST':'JAMAICA CTR',31,272,'#ffaf4d','center','bold','monospace')
       text(210,62,'NASSAU ST LOCAL',24,276,'#ffa64a','center','bold','monospace')
     },'#101311')
   }
   for(let [i,s] of ['CANAL ST','NEXT STOP  BOWERY','BOWERY','NEXT STOP  CANAL ST'].entries())
     tile('station'+i,1536,i*72,512,72,(w,h)=>{
       text(w/2,55,s,52,476,'#ffb249','center','bold','monospace')
       for(let x=0;x<w;x+=4)rect(x,0,.68,h,'#331c16ba')
       for(let y=0;y<h;y+=4)rect(0,y,w,.74,'#3619059d')
     },'#120f0b')
   tile('lean',1280,288,384,80,()=>text(192,55,'Do not lean on door',43,350),ink)
   tile('hold',1664,288,384,80,()=>text(192,55,'Do not hold doors',43,348),ink)
   tile('access',512,368,512,80,()=>{
     access(49,47,37)
     text(272,33,'Please offer this seat',29,369);text(272,61,'to a person who needs it.',24,366)
   },blue)
   tile('voice',1024,368,512,80,()=>{text(256,56,'Emergency intercom',46,470)},red)
   tile('emergency',1536,368,512,80,()=>{text(256,56,'In an emergency',48,439)},red)
   // A small family of original car cards with station art, music and
   // a public-service strip. The long returns have their own tall notice frames.
   for(let i=0;i<6;i++)tile('ad'+i,512+(i%3)*512,448+Math.floor(i/3)*144,512,144,(w,h)=>{
     const back=['#21334b','#e8dec6','#d47834','#d8ebeb','#423028','#254135'][i],
       fg=[white,'#422521','#18252b','#163255','#e7d4b7','#efe9ce'][i],
       hot=[yellow,'#c6503c','#f0dcaa','#287abe','#e14d31','#e2b466'][i]
     rect(0,0,w,h,back)
     const title=['Night trains.','At the library','From the docks','One stop closer.','Uptown Jazz','Into the park'][i],
       second=['A city after dark','Books for everyone','Stories of New York','Your next connection','Late shows on Fridays','Free walking tours'][i]
     if(i===0||i===2){
       disk(394,69,51,hot)
       for(let j=0;j<17;j++){
         let x=287+j*13,y=137-rand()*65-(j===9?37:0)
         rect(x,y,11,144-y,i===0?'#182131':fg)
         for(let v=y+5;v<134;v+=6)if(rand()<.65)rect(x+3,v,5,2,hot)
       }
       if(i===2){
         path(fg,4,[305,86,361,47,450,39,447,82])
         path(fg,2,[346,66,346,24,360,29,369,69])
         path(fg,2,[302,93,349,24,427,68,500,89])
       }
     }else if(i===1){
       for(let j=0;j<8;j++){
         c.save();c.translate(314+23*j,129);c.rotate(j===6?-.2:0)
         const y=-69-rand()*43
         rect(0,y,19,-y,[fg,blue,hot,mint][j%4]);rect(2,y+6,15,4,back);rect(1,-13,15,2,back)
         c.restore()
       }
     }else if(i===3){
       for(let j=0;j<4;j++){
         path([blue,red,yellow,'#24875a'][j],8,[269+21*j,0,269+21*j,56,326+21*j,119,512,119])
         disk(269+21*j,31,7,ink);disk(269+21*j,31,4,white)
       }
       for(let j=0;j<5;j++)line(318+j*39,91-j*9,'6NWQR'[j],16)
     }else if(i===4){
       for(let j=0;j<7;j++){disk(410,68,96-j*8,j%2?back:fg)}
       disk(410,68,35,hot);disk(410,68,8,ink)
       rect(266,32,99,17,hot)
     }else{
       disk(398,78,55,hot)
       for(let j=0;j<17;j++){
         let x=300+rand()*193,y=43+rand()*76
         rect(x,y,3,144-y,back);disk(x,y,11+rand()*20,j%3?'#426b56':'#6f8357')
       }
     }
     text(23,30,['PHOTOGRAPHY','PUBLIC LIBRARY','WATERFRONT','SUBWAY','LIVE MUSIC','DISCOVER  NYC'][i],14,193,hot,'left')
     text(21,76,title,41,243,fg,'left','bold',i%2?'Arial':'Georgia')
     text(23,107,second,22,238,fg,'left','normal')
     rect(22,121,116,2,hot)
   })
   for(let i=0;i<6;i++)tile('notice'+i,512+i*256,736,256,288,(w,h)=>{
     const isMap=i===0||i===3
     rect(5,4,246,281,white)
     if(isMap){
       rect(8,38,240,244,'#bed8df')
       const shape=(points,color)=>{path(color,1,points);c.fillStyle=color;c.fill()}
       shape([42,255,113,40,179,40,81,255],white)
       shape([116,282,128,192,215,41,248,41,248,281],white)
       shape([8,40,101,40,27,258,8,282],'#d8d5c6')
       shape([113,140,139,62,156,62,126,140],'#98c59b')
       let lines=[[red,44],[blue,54],[yellow,61],['#239355',77]]
       for(let [col,x] of lines){
         let q=x+13
         path(col,3,[x,246,q+3,189,q+14,183,q+60,42])
         for(let j=0;j<11;j++)disk(q+14+j*4.2,183-j*12.8,1.9,ink)
       }
       path(brown,4,[68,246,103,197,123,197,135,172,161,172,184,151,238,151])
       for(let x of [106,120]){disk(x,197,4,ink);disk(x,197,2,'#fff')}
       text(98,188,'Canal St',8,42,ink,'right')
       text(129,207,'Bowery',8,47,ink,'left')
       text(170,233,'BROOKLYN',10,68,'#9ea4a6','left')
       rect(8,7,240,32,ink);text(18,29,'Subway',21,172,white,'left')
       bullet(224,23,'RAIL',13,blue)
     }else if(i===1||i===4){
       rect(5,4,246,51,red);text(128,37,'In an emergency',24,220)
       text(21,85,'Stay on the train.',23,212,ink,'left')
       for(let [j,l] of ['Tell a train crew member.','Use the emergency intercom.','Follow crew instructions.'].entries()){
         const y=118+j*44
         bullet(29,y-4,j+1,10,red);text(48,y,l,14,184,ink,'left')
         rect(18,y+14,219,1,'#bfc4c5')
       }
       rect(16,235,224,35,ink);text(128,259,'Do not enter the tracks',15,201)
     }else if(i===2){
       rect(7,6,242,116,blue);access(123,78,58)
       text(128,159,'Priority seating',26,227,ink)
       text(128,192,'Thank you for offering your seat',15,221,ink)
       text(128,213,'to someone who needs it.',15,216,ink)
       rect(14,250,228,16,blue)
     }else{
       rect(9,8,238,272,'#96d3d4');disk(141,105,72,'#f5cb6a')
       for(let j=0;j<14;j++){
         const x=11+17*j,y=214-rand()*81
         rect(x,y,14,280-y,j%2?'#245a6f':'#184457')
         rect(x+2,y+8,8,3,yellow)
       }
       rect(9,236,238,44,'#163255');text(128,264,'NEW YORK IN COLOR',18,208)
     }
   })
   // Finish each independent set on its CPU-backed canvas within the slice.
   for(let [a,b] of [[0,1],[1,2],[2,4],[4,10],[10,11],[11,13],[13,14],[14,17],[17,20],[20,23],[23,25],[25,27],[27,29],[29,32],[32,jobs.length]])
     phase(function jLettering(){
       for(let i=a;i<b;i++)jobs[i]()
       k.raster?.(c)
     })
   const map=new T.CanvasTexture(sheet)
   map.name='J · paired car lettering and surfaces'
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return {tiles,map}
 }

 // The render origin, sun and station lights can all move independently. Keep
 // the cove highlights in car space, including in a mirror seen from a moving seat.
 const vars=`
   uniform float jDoor, jDark, jRev, jStop, jMate;
   varying vec3 jPoint,jView,jNormal;
   varying vec2 jKind;
 `
 const opaque=`
   #include <color_fragment>
   vec3 V=normalize(jView),N=normalize(jNormal),P=jPoint;
   if(dot(V,N)<0.)N=-N;
   float kind=jKind.x;
   vec3 col=diffuseColor.rgb;
   float side=min(P.z,3.048-P.z);
   float center=abs(P.x-4.58*floor(P.x/4.58+.5));
   if(kind>.5&&kind<4.5){
     vec3 R=reflect(-V,N);
     float oblique=clamp(1.-dot(V,N),0.,1.);
     float cut=(2.015-P.y)/max(.08,R.y);
     float rz=P.z+cut*R.z;
     float lamp=abs(abs(rz-1.524)-.998);
     float edge=mix(.11,.018,smoothstep(1.5,2.,kind))+.014*min(8.,abs(cut));
     float strip=(1.-smoothstep(.054,.054+edge,lamp))*smoothstep(.04,.33,R.y);
     float ceiling=1.-smoothstep(.08,.82,abs(R.y-.63));
     float floorAO=mix(.36,1.,smoothstep(-.07,.32,P.y));
     float fres=oblique*oblique;
     float wall=.72+.17*max(0.,N.y)+.08*ceiling-.34*max(0.,-N.y);
     if(kind<1.5){
       // Satin sheet, less mirror-like than the tubular rails.
       float sweep=sin(P.x*2.2+R.x*5.7+P.y*.68);
       float belt=smoothstep(.12,.89,abs(sin(P.y*1.68+R.y*2.98)));
       float spec=.10*belt+.115*strip+.073*fres;
       col=(col*(wall+.077*sweep)+vec3(.96,1.,1.)*spec)*floorAO;
       if(jKind.y>.5)col*=mix(.83+.14*sweep,.12,jDark);
     }else if(kind<2.5){
       // Broad opposing wall and cove returns. A distant tube covers too few
       // pixels to resolve hard streaks, so converge on brushed steel there.
       float soft=smoothstep(.5,4.2,length(jView));
       float highlight=smoothstep(.71-.23*soft,1.,abs(.916*R.x+.401*R.z));
       float belt=smoothstep(.061,.293+.3*soft,abs(R.y+.14+.26*R.x));
       float reflected=(.18+.3*ceiling+.27*highlight+.13*abs(R.z)+.11*fres)*(.45+.55*belt);
       reflected=mix(reflected,.404+.18*ceiling,.67*soft);
       col=(col*reflected+vec3(.97,1.,1.)*(.49*strip+.165*highlight*highlight)*(1.-.77*soft))*floorAO;
     }else if(kind<3.5){
       float rim=clamp((side-.23)*2.2,.0,1.);
       col=col*(.40+.47*wall+.12*rim+.22*N.y)+vec3(.91,.98,1.)*(.098*strip+.09*fres+.028*ceiling);
     }else{
       // Roller-worn rubber under the seats stays a little darker. Colored
       // spill and two wide broken cove reflections cross the circulation lane.
       float bench=(1.-smoothstep(1.25,1.54,center))*(1.-smoothstep(.51,1.,side));
       float scuff=.63+min(.37,col.r*5.);
       float shine=1.-smoothstep(.045,.57,lamp);
       vec3 spill=vec3(.019,.032,.046)*(1.-smoothstep(.35,1.08,side));
       float dark=mix(1.,.28,bench)*smoothstep(.019,.31,side+.08);
       col=(col*(.87+.41*side)+spill+vec3(.96,1.,1.)*shine*scuff*(.027+.146*fres))*dark;
     }
   }else if(kind>4.5&&kind<11.5){
     if(kind<5.5)col*=2.75;
     else if(kind<9.5)col*=kind>7.5?1.96:1.09;
     else if(kind<10.5)col*=.07+smoothstep(.001,.14,jDoor)*2.13;
     else {
       float arrival=abs(jStop-2.);
       bool bowery=(arrival<.5||abs(jStop-1.)<.5);
       bool litDot=(bowery?1.:0.)==abs(jRev-jKind.y);
       col=litDot?vec3(2.04,.033,.012):vec3(.037,.075,.041);
     }
   }
   diffuseColor.rgb=col;
 `
 const glass=`
   // A weak cabin reflection on both faces. The other wall and its handrail
   // occupy their own depth planes. Both drift correctly when the viewer turns.
   vec3 V=normalize(jView),P=jPoint;
   vec3 R=vec3(-V.x,-V.y,V.z);
   float oblique=1.-abs(V.z);
   float fres=oblique*oblique;
   float inside=step(0.,jKind.y*V.z);
   float side=abs(R.z);
   vec3 wall=P+R*(2.807/max(side,.08));
   vec3 rail=P+R*(.64/max(side,.08));
   float cell=abs(wall.x-4.58*floor(wall.x/4.58+.5));
   float win=1.-smoothstep(.84,.94,cell);
   float seat=(1.-smoothstep(1.33,1.44,cell))*(1.-smoothstep(.02,.069,abs(wall.y-.65)-.16));
   float plate=(1.-smoothstep(.33,.43,abs(wall.y-1.29)))*win;
   float tile=abs(abs(rail.x-4.58*floor(rail.x/4.58+.5))-1.455);
   float post=(1.-smoothstep(.008,.039,tile))*smoothstep(.3,.84,rail.y)*(1.-smoothstep(1.91,2.04,rail.y));
   float led=abs((P.y+.45*R.y/max(side,.04))-2.01);
   float cove=1.-smoothstep(.028,.077+.16*abs(R.y),led);
   float ceiling=1.-smoothstep(.018,.071,abs(rail.y-1.93));
   float shell=(1.-smoothstep(7.03,8.95,abs(wall.x)))*smoothstep(.02,.46,wall.y)*(1.-smoothstep(2.04,2.17,wall.y));
   vec3 reflection=vec3(.036,.045,.053)+vec3(.146,.151,.145)*shell*(1.-.87*plate);
   reflection=mix(reflection,vec3(.155,.341,.498),seat*shell);
   reflection+=vec3(.9,.95,.94)*(.41*post+.187*ceiling+.79*cove);
   float grime=.041+.072*smoothstep(.18,.45,abs(P.y-1.31))+.06*fres;
   float amount=(.083+.138*jDark+.19*fres)*inside;
   float alpha=clamp(.098+.08*fres+.068*jDark+amount,.1,.69);
   vec3 sheen=reflection*amount+vec3(.006,.01,.014)*(1.+.15*grime);
   diffuseColor=vec4(sheen/alpha,alpha);
 `
 function finish(T,map,{doors,sealed,reverse,station,mate},pane=false){
   const m=new T.MeshBasicMaterial({map,vertexColors:true,fog:false,side:T.DoubleSide,transparent:pane,depthWrite:!pane})
   m.userData.noShadow=true;m.forceSinglePass=true
   m.customProgramCacheKey=()=>pane?'Canal.J.glass30':'Canal.J.cabin30'
   m.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{jDoor:doors,jDark:sealed,jRev:reverse,jStop:station,jMate:mate})
     s.vertexShader=vars+'attribute vec2 rolling;\n'+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       // Only handed equipment turns around in the second A car. Counterturn
       // lettering by its UV center so both cabins read correctly from inside.
       float jSwap=step(15.5,rolling.x);
       float jPart=rolling.x-16.*jSwap;
       float jFlip=jSwap*jMate;
       if(jFlip>.5&&rolling.y>0.&&(jPart==0.||jPart==9.||jPart==12.))vMapUv.x=rolling.y-vMapUv.x;
       if(jPart==0.&&jSwap==0.&&abs(rolling.y)>1.5)vMapUv.y-=jMate*rolling.y*.0703125;
       if(jPart==7.)vMapUv.y-=jRev*.140625;
       if(jPart==8.)vMapUv.x+=jRev*.1875;
       if(jPart==9.)vMapUv.y-=jStop*.0703125;
       if(jPart==12.)vMapUv.x+=jMate*.099609375;
     `).replace('#include <begin_vertex>',`
       #include <begin_vertex>
       __LEAF__
       transformed.x*=1.-2.*jFlip;
       jPoint=transformed;
       jNormal=normal;
       jNormal.x*=1.-2.*jFlip;
       jKind=vec2(jPart,rolling.y);
       vec3 eye=-(modelViewMatrix*vec4(transformed,1.)).xyz;
       jView=vec3(dot(modelViewMatrix[0].xyz,eye),dot(modelViewMatrix[1].xyz,eye),dot(modelViewMatrix[2].xyz,eye));
     `.replace('__LEAF__',pane?'transformed.x+=rolling.x*.68*jDoor;':''))
     s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',pane?glass:opaque)
   }
   return m
 }
 function body(T,tiles,phase){
   // The shell is one batch. Each opening direction and all thin laminates
   // occupy a separate batch, independent of the number of doors or fixtures.
   const f32=n=>new Float32Array(n)
   const bank=n=>({p:f32(n*3),n:f32(n*3),c:f32(n*3),u:f32(n*2),fx:f32(n*2),idx:new Uint16Array(n*2),count:0,size:0})
   const shell=bank(49152),left=bank(4608),right=bank(4608),panes=bank(1024)
   let dest=shell,handed=0
   const shades=new Map()
   const X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
   const add=(p,v,s=1)=>[p[0]+s*v[0],p[1]+s*v[1],p[2]+s*v[2]]
   const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
   const unit=p=>{const l=hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]}
   const cross=(p,q)=>[p[1]*q[2]-q[1]*p[2],p[2]*q[0]-q[2]*p[0],p[0]*q[1]-q[0]*p[1]]
   function coat(hex,kind=0,id='white',extra=0){
     if(!shades.has(hex))shades.set(hex,new T.Color(hex).toArray())
     return {color:shades.get(hex),tile:tiles[id],kind,extra}
   }
   function picture(id,kind=0){
     const campaign=id.startsWith('ad')?(+id[2]<3?2:-2):0
     return coat(0xffffff,id==='number'?12:kind,id,campaign)
   }
   const baked=coat(0xe7e8e3),milk=coat(0xe0e0d7),cabinet=coat(0xb8bebd),shadow=coat(0x242c30)
   const metal=coat(0xc3c8c8,1,'grain'),pale=coat(0xd0d1c9,1,'grain'),deep=coat(0x878f91,1,'grain')
   const outside=coat(0xb7bcb8,1,'grain',1),shiny=coat(0xd4dad9,2),rim=coat(0xb4b8b7,2)
   const black=coat(0x0c1113),rubber=coat(0x252a2b),cool=coat(0x424a4b),blued=coat(0x344959)
   const sky=coat(0x77accd,3),denim=coat(0x527e9c,3),pipe=coat(0xa2c8db,3)
   const lens=coat(0xfffcf2,5),caution=coat(0xff4434,10),sand=coat(0xbcbeb5)
   const treat=picture('tread',4),lines=picture('find0',7),status=picture('station0',9),destSign=picture('dest0',8)
   function point(a,n,m,u,v){
     const t=m.tile,i=dest.count++,j=3*i,l=2*i
     dest.p[j]=a[0];dest.p[j+1]=a[1];dest.p[j+2]=a[2]
     dest.n[j]=n[0];dest.n[j+1]=n[1];dest.n[j+2]=n[2]
     dest.c[j]=m.color[0];dest.c[j+1]=m.color[1];dest.c[j+2]=m.color[2]
     dest.u[l]=t[0]+t[2]*u;dest.u[l+1]=t[1]+t[3]*v
     dest.fx[l]=m.kind+handed
     dest.fx[l+1]=handed&&(m.kind===0||m.kind===9||m.kind===12)&&t[2]?2*t[0]+t[2]:m.extra
   }
   function triangle(a,b,c){
     const i=dest.size
     dest.idx[i]=a;dest.idx[i+1]=b;dest.idx[i+2]=c
     dest.size=i+3
   }
   function quad(a,b,c,d,m,n=null,na=null,nb=null){
     const i=dest.count
     if(!n)n=unit(cross(diff(b,a),diff(d,a)))
     point(a,na||n,m,0,0);point(b,na||n,m,1,0);point(c,nb||n,m,1,1);point(d,nb||n,m,0,1)
     triangle(i,i+1,i+2);triangle(i,i+2,i+3)
   }
   function plate(o,u,v,w,h,m){
     const bl=add(add(o,u,-w/2),v,-h/2),br=add(bl,u,w)
     quad(bl,br,add(br,v,h),add(bl,v,h),m)
   }
   function zcard(x,y,z,w,h,m,s=1){plate([x,y,z],[s,0,0],Y,w,h,m)}
   function xcard(x,y,z,w,h,m,s=1){plate([x,y,z],[0,0,-s],Y,w,h,m)}
   function horiz(x,y,z,w,d,m){plate([x,y,z],X,[0,0,-1],w,d,m)}
   function box(x,y,z,w,h,d,m,omit=0){
     if(!(omit&1))for(const s of sides)zcard(x,y,z+s*d/2,w,h,m,s)
     if(!(omit&2))for(const s of sides)xcard(x+s*w/2,y,z,d,h,m,s)
     if(!(omit&4))for(const s of sides)horiz(x,y+s*h/2,z,w,d,m)
   }
   // Round tubes have continuous normals. A cap or socket covers all exposed ends.
   function tube(a,b,r,m=shiny,n=9){
     const v=unit(diff(b,a)),u=unit(cross(v,abs(v[0])>.7?Z:X)),w=cross(v,u)
     const k=dest.count
     for(let j=0;j<n;j++){
       const f=PI*2*j/n,c=cos(f),s=sin(f),N=[c*u[0]+s*w[0],c*u[1]+s*w[1],c*u[2]+s*w[2]]
       point(add(a,N,r),N,m,0,0);point(add(b,N,r),N,m,0,1)
       let l=k+j*2,q=k+((j+1)%n)*2
       triangle(l,q,l+1);triangle(l+1,q,q+1)
     }
   }
   function disc(o,u,v,r,m,n=10){
     const N=cross(u,v),base=dest.count
     point(o,N,m,.5,.5)
     for(let i=0;i<n;i++){
       const f=i*2*PI/n,x=cos(f),y=sin(f)
       point(add(add(o,u,x*r),v,y*r),N,m,.5+x*.5,.5+y*.5)
       triangle(base,base+1+i,base+1+((i+1)%n))
     }
   }
   function post(x,z,y1,y2,r=.0175,m=shiny){tube([x,y1,z],[x,y2,z],r,m,10)}
   function sleeve(x,z,y,r=.025){
     post(x,z,y-.022,y+.022,r,rim);post(x,z,y-.006,y+.006,r+.0016,shiny)
   }
   function pilaster(x,z=half){
     post(x,z,.016,2.134)
     for(let [y,h,r,m] of [[.011,.021,.041,rim],[.026,.014,.028,deep],[.047,.043,.024,rim],[2.092,.082,.024,rim],[2.134,.021,.047,shiny]]){
       post(x,z,y-h*.5,y+h*.5,r,m);disc([x,y+h*.5,z],X,Z,r,m)
     }
     sleeve(x,z,2.049)
   }

   // Recessed window cassette. The skin, projecting polished bead, two rubber
   // seals and return to the middle of the laminate are all actual profiles.
   function port(o,u,v,w,h,W0,H0,r,d,skin,glassKind=null){
     const n=cross(u,v),ns=5,corner=(w,h,r,z,j)=>{
       const q=Math.floor(j/(ns+1)),i=j%(ns+1)
       const a=(q+i/ns)*PI*.5,x=(q===0||q===3?1:-1)*(w*.5-r)+r*cos(a),y=(q<=1?1:-1)*(h*.5-r)+r*sin(a)
       return [add(add(add(o,u,x),v,y),n,z),x/w+.5,y/h+.5]
     }
     const count=(ns+1)*4
     let outer
     function ring(w,h,r,z,m){
       const inner=Array.from({length:count},(_,i)=>corner(w,h,r,z,i))
       if(outer){
         for(let j=0;j<count;j++){
           const k=(j+1)%count,A=outer[j],B=outer[k],C=inner[k],D=inner[j]
           if(m===skin){
             const base=dest.count
             point(A[0],n,m,A[1],A[2]);point(B[0],n,m,B[1],B[2])
             point(C[0],n,m,C[1]*w/W0+.5*(1-w/W0),C[2]*h/H0+.5*(1-h/H0))
             point(D[0],n,m,D[1]*w/W0+.5*(1-w/W0),D[2]*h/H0+.5*(1-h/H0))
             if(j%(ns+1)===ns)triangle(base,base+1,base+2)
             triangle(base,base+2,base+3)
           }else quad(A[0],B[0],C[0],D[0],m)
         }
       }
       outer=inner
     }
     ring(W0,H0,0,d)
     ring(w+.077,h+.077,r+.038,d,skin)
     ring(w+.059,h+.059,r+.029,d+.007,shiny)
     ring(w+.036,h+.036,r+.018,d+.009,rubber)
     ring(w+.022,h+.022,r+.011,d-.004,black)
     ring(w,h,r,0,cool)
     if(glassKind!==null){
       const back=dest;dest=panes
       const m=coat(0xffffff,glassKind,'white',n[2]),base=dest.count
       point(o,n,m,.5,.5)
       for(let j=0;j<count;j++){
         const q=outer[j]
         point(q[0],n,m,q[1],q[2])
         triangle(base,base+1+j,base+1+((j+1)%count))
       }
       dest=back
     }
   }

   function wall(x,w,s,short=false){
     const z=d=>s===1?d:depth-d
     const lead=x<0?-1:1,windowX=short?lead*8.526:x,win=short?.431:1.786
     const width=short?.735:w,H0=1.015,wy=1.303,low=wy-H0/2,high=wy+H0/2
     // Remainders on the end panels hide the pocket of the outermost doors.
     for(let outsideSkin of [false,true]){
       const face=outsideSkin?-s:s,f=outsideSkin?0:.137,U=[face,0,0],d=outsideSkin?.066:.071
       const cover=outsideSkin?outside:baked
       port([windowX,wy,z(.066)],U,Y,win,.731,width,H0,short?.049:.077,d,cover,outsideSkin?null:0)
       if(short){
         const x0=x-lead*w*.5,x1=windowX-lead*width*.5
         const x2=x+lead*w*.5,x3=windowX+lead*width*.5
         zcard((x0+x1)*.5,wy,z(f),abs(x0-x1),H0,cover,face)
         if(abs(x3-x2)>.0001)zcard((x2+x3)*.5,wy,z(f),abs(x3-x2),H0,cover,face)
       }
       zcard(x,.5*low,z(f),w,low,cover,face)
       const top=outsideSkin?2.532:2.033
       zcard(x,(top+high)/2,z(f),w,top-high,cover,face)
       if(outsideSkin){
         zcard(x,.198,z(-.003),w-.04,.029,deep,face)
         zcard(x,.218,z(-.003),w-.047,.009,pale,face)
         zcard(x,2.269,z(-.003),w-.03,.018,cool,face)
         zcard(x,2.283,z(-.003),w-.03,.007,pale,face)
         if(short){
           const xr=lead*7.924
           zcard(xr,1.773,z(-.006),.522,.243,picture('number'),face)
           zcard(xr,1.19,z(-.007),.321,.321,picture('roundel'),face)
           zcard(xr,.75,z(-.009),.318,.186,picture('flag'),face)
         }else{
           box(x,2.026,z(-.011),1.025,.236,.024,shadow)
           zcard(x,2.026,z(-.024),.951,.191,destSign,face)
           for(let t of sides)zcard(x+t*1.091,1.279,z(-.003),.009,2.014,deep,face)
         }
       }
     }
     // Each vent divider is a single physical extrusion through the glazing.
     box(windowX,1.553,z(.066),win+.024,.024,.023,deep,2)
     for(let t of sides)zcard(windowX,1.557,z(.066+t*.013),win+.018,.006,pale,s*t)
     if(!short){
       for(let t of sides){
         const a=x+t*1.225,poster=(x===0?(s===1?(t>0?0:4):(t>0?2:3)):(x<0?1:4)+(t>0?1:0))
         box(a,1.257,z(.146),.42,.522,.024,cabinet)
         zcard(a,1.257,z(.16),.399,.501,shadow,s)
         zcard(a,1.257,z(.162),.379,.477,picture('notice'+poster),s)
         zcard(x+t*1.495,1.34,z(.14),.008,.914,cabinet,s)
       }
       zcard(x,.865,z(.146),1.948,.033,rim,s)
       for(let t of sides)box(x+t*.929,1.526,z(.158),.034,.122,.019,rim)
     }
   }

   function door(x,s){
     const z=d=>s===1?d:depth-d
     // Split jambs leave a true pocket between skins. No part cuts through an
     // open leaf or projects past the vertical seal into the boarding envelope.
     for(let sign of sides){
       const a=x+sign*.654
       for(let d of [.002,.112]){
         box(a,.956,z(d),.038,1.912,d>.1?.066:.018,deep)
         zcard(a,.958,z(d>.1?.147:-.009),.026,1.914,shiny,d>.1?s:-s)
       }
       zcard(x+sign*.689,.949,z(.141),.009,1.883,rubber,s)
       zcard(x+sign*.695,1.102,z(.145),.009,1.583,metal,s)
       for(let y of [.117,.791,1.708])
         disc([a,y,z(.149)],[s,0,0],Y,.0047,rubber,6)
       const prev=dest,move=s===1?sign:0
       if(move)dest=move===1?right:left
       const mid=x+sign*.32,hw=.625,low=.793,top=1.793
       for(let inward of [true,false]){
         const v=inward?s:-s,e=inward?.061:.029,m=inward?metal:outside
         port([mid,1.293,z(.045)],[v,0,0],Y,.431,.798,hw,1,.092,.016,m,inward?move:null)
         zcard(mid,(.009+low)/2,z(e),hw,low-.009,m,v)
         zcard(mid,(top+1.943)/2,z(e),hw,1.943-top,m,v)
         const offset=e+(inward?.004:-.004)
         zcard(mid,.727,z(offset),.471,.086,picture('lean'),v)
         zcard(mid,.089,z(offset),.579,.009,deep,v)
         zcard(mid,.105,z(offset),.579,.008,pale,v)
         zcard(mid,.035,z(offset),hw,.042,deep,v)
         for(let t of sides)zcard(mid+t*.286,.961,z(offset),.009,1.889,deep,v)
       }
       // Flexible nose at the meeting edge and the return at the pocket.
       box(x+sign*.0066,.973,z(.045),.0132,1.934,.041,rubber)
       box(x+sign*.636,.973,z(.045),.008,1.934,.033,deep)
       horiz(mid,.009,z(.045),hw,.032,deep)
       dest=prev
     }
     zcard(x,2.219,z(0),1.27,.627,outside,-s)
     zcard(x,1.97,z(.137),1.27,.13,pale,s)
     zcard(x,1.964,z(.14),.548,.088,picture('hold'),s)
     box(x,1.92,z(.007),1.373,.027,.036,shiny)
     box(x,1.918,z(.115),1.365,.025,.076,rim)
     zcard(x,2.269,z(-.003),1.274,.018,cool,-s)
     zcard(x,2.283,z(-.003),1.274,.007,pale,-s)
     zcard(x,2.139,z(-.005),1.32,.034,rubber,-s)
     box(x+.578,2.355,z(-.026),.159,.064,.054,cool)
     zcard(x+.578,2.355,z(-.055),.117,.034,s===1?caution:rubber,-s)
     for(let n of sides){
       zcard(x+n*.51,1.969,z(.141),.114,.043,rubber,s)
       zcard(x+n*.51,1.969,z(.144),.091,.026,s===1?caution:cool,s)
     }
     // Replaceable checkered threshold with a heel groove, shadow gap and sill.
     box(x,-.003,z(.067),1.38,.012,.209,deep)
     for(let i=0;i<9;i++)horiz(x,.004,z(-.021+i*.0198),1.334,.009,i%3?rim:cool)
     for(let t of sides)for(let j=0;j<3;j++)
       disc([x+t*(.286+j*.138),.0048,z(.128)],X,Z,.0072,rubber,6)
   }

   function seats(x,s,end=false){
     const z=d=>s===1?d:depth-d
     const n=end?2:6,pitch=.47,w=pitch*n
     // Continuous fiberglass return with a small rise at each seat boundary.
     // The center of every cushion lies exactly .449 above the resilient floor.
     const section=[
       [.158,.827,0,denim],[.175,.853,0,pipe],[.203,.851,0,sky],[.215,.829,0,sky],
       [.224,.707,0,sky],[.242,.558,0,sky],[.26,.505,.23,sky],[.283,.473,.72,sky],
       [.32,.456,.91,denim],[.379,.449,1,sky],[.503,.449,1,sky],[.598,.449,1,sky],
       [.63,.437,.68,pipe],[.652,.414,.13,sky],[.649,.395,.04,denim],[.628,.382,0,denim],
       [.306,.359,0,denim],[.162,.411,0,denim]
     ]
     for(let seat=0;seat<n;seat++){
       const x0=x-w/2+seat*pitch
       for(let [l,r,q0,q1] of [[0,.16,.011,0],[.16,.84,0,0],[.84,1,0,.011]]){
         const x1=x0+l*pitch,x2=x0+r*pitch
         for(let i=1;i<section.length;i++){
           const [d,y,v,m]=section[i-1],[d1,y1,v1]=section[i]
           quad([x1,y+q0*v,z(d)],[x2,y+q1*v,z(d)],[x2,y1+q1*v1,z(d1)],[x1,y1+q0*v1,z(d1)],m)
         }
       }
     }
     for(let sign of sides){
       const endX=x+sign*w/2
       const N=[sign,0,0],hub=[endX,.476,z(.254)],base=dest.count
       point(hub,N,denim,.5,.5)
       for(let i=0;i<section.length;i++){
         const [d,y,v]=section[i]
         point([endX,y+v*.011,z(d)],N,denim,0,0)
         triangle(base,base+i+1,base+1+((i+1)%section.length))
       }
     }
     box(x,.274,z(.238),w-.18,.252,.202,cool)
     zcard(x,.271,z(.341),w-.232,.194,deep,s)
     for(let j=0;j<5;j++)zcard(x,.211+j*.029,z(.345),w-.291,.014,rubber,s)
     for(let t of (end?[0]:[-.974,-.329,.329,.974])){
       box(x+t,.289,z(.406),.034,.211,.217,deep)
       box(x+t,.331,z(.53),.036,.079,.138,rim)
     }
     for(let t of (end?[-1]:sides)){
       const a=x+t*(w/2+.045),d=z(.686)
       post(a,d,.024,1.953)
       post(a,d,.001,.034,.041,rim);disc([a,.035,d],X,Z,.041,shiny)
       for(let y of [.046,.694,1.268,1.909])sleeve(a,d,y)
       // Open seat-end loops leave a clear sightline along both seated banks.
       for(let y of [.69,1.266]){
         tube([a,y,z(.157)],[a,y,d],.0145,rim)
         tube([a,y,z(.141)],[a,y,z(.193)],.027,deep)
       }
       tube([a,.694,z(.159)],[a,1.269,z(.159)],.0135)
       tube([a,.733,z(.159)],[a,.97,z(.53)],.0135)
       tube([a,.97,z(.53)],[a,1.005,z(.69)],.0135)
       sleeve(a,d,1.005,.02)
       tube([a,.49,z(.171)],[a,.49,z(.607)],.015)
       tube([a,.49,z(.607)],[a,.54,d],.015)
       tube([a,1.302,d],[a,1.371,z(.655)],.016)
       tube([a,1.371,z(.655)],[a,1.501,z(.363)],.016)
       tube([a,1.501,z(.363)],[a,1.506,z(.144)],.016)
     }
   }

   function board(x,s){
     const z=d=>s===1?d:depth-d,find=(x===0||x*s<0)
     const U=[s,0,0],V=[0,.8544,.5196*s],N=cross(U,V)
     const pointAt=(dx,dy,d)=>add(add([x+s*dx,1.895,z(.257)],V,dy),N,d)
     plate(pointAt(0,0,0),U,V,3.304,.315,cabinet)
     for(let t of sides)plate(pointAt(0,t*.147,.003),U,V,3.29,.012,rim)
     if(find){
       const w=1.841,h=.254
       plate(pointAt(0,0,.004),U,V,w+.108,h+.018,shadow)
       plate(pointAt(0,0,.007),U,V,w,h,lines)
       for(let i=0;i<2;i++){
         const a=w*((272+86*i-2)/1020-.5),b=h*(.5-49/140)
         disc(pointAt(a,b,.009),U,V,.011,coat(0xffffff,11,'white',i))
       }
       for(let t of sides){
         plate(pointAt(t*1.304,0,.005),U,V,.626,.254,shadow)
         plate(pointAt(t*1.304,0,.007),U,V,.6,.232,picture('ad'+(t<0?(s<0?4:0):(x===0?1:5))))
       }
     }else{
       for(let j=0;j<3;j++){
         let a=(j-1)*1.086
         plate(pointAt(a,0,.004),U,V,1.064,.272,shadow)
         plate(pointAt(a,0,.006),U,V,1.043,.253,picture('ad'+((s>0?2:3)+2*j)%6))
       }
     }
   }
   function ceiling(){
     // Center service channel, ribbed diffusers and coved transverse beams.
     const l=-7.65,r=8.86,n=12,w=(r-l)/n,cx=(l+r)/2
     horiz(cx,2.149,half,r-l,1.764,baked)
     for(let s of sides){
       const z=d=>s>0?d:depth-d
       quad([l,2.018,z(.678)],[r,2.018,z(.678)],[r,2.15,z(.81)],[l,2.15,z(.81)],milk)
       horiz(cx,2.017,z(.407),r-l,.57,milk)
       for(let i=0;i<n;i++){
         const x=l+w*(i+.5)
         horiz(x,2.01,z(.511),w-.018,.328,cabinet)
         horiz(x,2.004,z(.508),w-.038,.27,baked)
         horiz(x,1.997,z(.508),w-.055,.235,lens)
         horiz(x,1.995,z(.508),w-.057,.009,baked)
         for(let d of [.361,.652])box(x,2.006,z(d),w-.016,.038,.016,rim,2)
         plate([x,2.114,z(.775)],X,[0,.7071,s*.7071],w-.056,.078,picture('vent0'))
       }
       // Long stirrup rails are carried by brackets from the edge of the cove.
       tube([l+.052,1.932,z(.686)],[r-.065,1.932,z(.686)],.018)
       for(let j=0;j<=8;j++){
         const x=l+.135+(r-l-.272)*j/8
         post(x,z(.686),1.931,2.064,.0135)
         tube([x-.032,1.932,z(.686)],[x+.032,1.932,z(.686)],.024,rim)
         sleeve(x,z(.686),1.997,.018)
       }
       box(cx,2.134,z(.89),r-l,.028,.109,cabinet,2)
       horiz(cx,2.118,z(.89),r-l-.06,.105,picture('vent1'))
     }
     for(let j=0;j<n;j++){
       const x=l+w*(j+.5)
       horiz(x,2.143,half,w-.018,1.086,cabinet)
       horiz(x,2.142,half,w-.035,1.061,milk)
       for(let z of [1.035,2.013]){
         horiz(x-.529,2.139,z,.053,.019,cool)
         horiz(x+.529,2.139,z,.053,.019,cool)
       }
       if(j%3===1){
         disc([x,2.14,half],X,Z,.119,cabinet,16)
         disc([x,2.138,half],X,Z,.096,deep,14)
         for(let i=-4;i<=4;i++)horiz(x,2.137,half+i*.017,.154-.004*i*i,.007,shadow)
       }
     }
     for(let x of [-4.24,4.22]){
       box(x,2.057,half,.143,.156,1.146,deep)
       for(let s of sides){
         xcard(x+s*.074,2.052,half,1.101,.142,black,s)
         xcard(x+s*.076,2.052,half,1.049,.127,status,s)
       }
     }
   }

   function bulkhead(cab){
     const sign=cab?1:-1,x=cab?-7.648:8.848,x0=d=>x+sign*d
     const w=cab?.293:.43,h=cab?.571:.747
     const sCard=(z,y,d,w,h,m)=>xcard(x0(d),y,z,w,h,m,sign)
     // Two different sightlines. Slim crew glazing and locked fold-up cushions
     // at the cab, a broad inter-car window over the connecting plate opposite.
     for(let t of sides){
       const z=half+t*.933
       sCard(z,1.065,0,1.026,2.13,pale)
       sCard(half+t*.416,1.043,.007,.037,2.079,rubber)
       sCard(half+t*.402,1.041,.014,.024,2.057,shiny)
       sCard(half+t*.454,1.037,.014,.019,2.043,metal)
       sCard(z,.137,.007,.956,.198,deep)
       sCard(z,.036,.012,.951,.039,black)
       sCard(half-.024+t*.933,1.82,.007,.752,.038,rim)
       if(cab){
         sCard(z,1.32,.008,.433,.492,cool)
         sCard(z,1.32,.011,.414,.467,picture(t>0?'notice2':'notice1'))
         sCard(z,.976,.015,.563,.085,picture('access'))
         box(x0(.052),.674,z,.081,.478,.51,denim)
         sCard(z,.682,.095,.482,.423,sky)
         for(let j of sides){
           const dz=z+.274*j
           box(x0(.041),.602,dz,.065,.345,.025,deep)
           tube([x0(.061),.456,dz-.027],[x0(.061),.456,dz+.027],.034,shiny)
         }
         tube([x0(.059),.91,z-.243],[x0(.059),.91,z+.243],.023,pipe)
       }else{
         box(x0(.044),.994,z,.094,1.495,.789,cabinet)
         sCard(z,1.007,.094,.741,1.423,metal)
         sCard(z,1.34,.096,.422,.467,picture(t===1?'notice3':'notice1'))
         sCard(half+t*.621,.904,.097,.018,.159,black)
         for(let j=0;j<9;j++)sCard(z,.389+.018*j,.098,.545,.008,shadow)
         for(let j of sides)
           sCard(half+t*1.286,.932+.485*j,.097,.031,.123,rim)
       }
     }
     sCard(half,2.028,0,.844,.208,metal)
     sCard(half,2.017,.018,.352,.16,picture('number'))
     sCard(half,1.855,.018,.78,.142,metal)
     sCard(half,.42,.018,.78,.84,metal)
     sCard(half,.694,.024,.531,.076,picture('lean'))
     sCard(half,.36,.025,.204,.07,picture('noexit'))
     sCard(half,.105,.022,.724,.176,deep)
     sCard(half,1.735,.025,.267,.069,picture('crew'))
     port([x0(-.029),1.312,half],[0,0,-sign],Y,w,h,.78,.944,.054,.047,metal)
     sCard(half,1.312,-.032,w+.006,h+.006,blued)
     sCard(half,1.32,-.034,w-.09,h-.088,shadow)
     sCard(half,1.525,-.027,w-.036,.033,cool)
     sCard(half+.049,1.312,-.026,.041,h-.024,cool)
     if(!cab){
       const z=half+.316
       tube([x0(.061),.844,z],[x0(.061),1.067,z],.013)
       for(let y of [.844,1.067])tube([x0(.015),y,z],[x0(.061),y,z],.015)
       sCard(half,.59,.026,.563,.077,picture('emergency'))
     }
     for(let s of sides){
       box(x0(.037),1.035,half+s*1.386,.074,2.042,.052,rim)
       box(x0(.042),1.937,half+s*.927,.093,.138,.557,cool)
       for(let j=0;j<5;j++)sCard(half+s*.927,1.889+j*.021,.091,.52,.006,pale)
     }
   }
   function callbox(s){
     const z=d=>s>0?d:depth-d,x=7.864
     box(x,1.337,z(.163),.309,.462,.061,deep)
     zcard(x,1.519,z(.196),.271,.049,picture('voice'),s)
     zcard(x,1.302,z(.196),.257,.351,pale,s)
     for(let j=0;j<6;j++)zcard(x,1.367+j*.016,z(.199),.167,.006,shadow,s)
     disc([x,1.255,z(.2)],X,Y,.058,rubber,14)
     disc([x,1.255,z(.201)],X,Y,.043,coat(0xc24130),14)
     zcard(x,1.165,z(.2),.199,.023,rubber,s)
     for(let t of sides){
       box(x+t*.201,1.335,z(.184),.034,.631,.03,deep)
       post(x+t*.201,z(.211),1.027,1.648,.014)
     }
   }
   function floor(){
     const l=-7.65,r=8.86,it=12,w=(r-l)/it
     for(let j=0;j<it;j++){
       const x=l+w*(j+.5)
       for(let sign of sides)horiz(x,0,half+sign*.755,w,1.51,treat)
     }
     for(let x of [-5.968,-1.418,3.162,7.739]){
       horiz(x,.0009,half,.008,2.725,rubber)
       horiz(x+.007,.001,half,.003,2.72,deep)
     }
     for(let s of sides){
       const z=d=>s>0?d:depth-d
       for(let x of bays){
         box(x,.037,z(.148),3.256,.074,.026,shadow,2)
         zcard(x,.075,z(.163),3.246,.012,rim,s)
       }
     }
   }
   function bodywork(){
     // Same coupler spacing and roof envelope as the other seven cars.
     box(0,-.063,half,17.961,.104,3.011,deep)
     box(0,-.232,half,17.947,.236,2.939,shadow)
     box(0,2.622,half,17.968,.222,3.027,outside)
     box(0,2.786,half,16.013,.194,2.297,shadow)
     for(let t of sides){
       const z=d=>t>0?d:depth-d
       box(0,2.546,z(.012),17.948,.073,.068,rim)
       box(0,-.061,z(.015),17.956,.081,.072,rim)
       box(0,-.139,z(.023),17.96,.038,.081,cool)
       box(t*6.177,-.545,half,2.455,.486,2.503,black)
       box(t*8.974,1.237,half,.067,2.473,3.032,outside)
       box(t*9.024,.995,half,.084,2.064,1.374,black)
       box(t*9.099,-.407,half,.25,.171,.481,shadow)
       for(let s of sides)box(t*6.177+s*.813,-.675,z(.431),.618,.603,.166,shadow)
       for(let s of sides)box(t*8.938,1.264,s===1?-.012:3.06,.047,2.513,.062,shiny)
     }
     // Dim cab and return panels behind both non-passenger ends.
     horiz(-8.326,2.112,half,1.343,2.779,shadow)
     horiz(-8.326,0,half,1.343,2.779,cool)
     box(-8.719,.857,half,.434,.229,2.716,deep)
   }
   // Keep all door, seating and camera reference points in the same directed
   // frame. Only the offset end pair and its floor and roof returns change ends.
   phase(function jBody(){handed=16;bodywork();handed=0})
   phase(function jFloor(){
     handed=16;floor();handed=0
     for(let x of [-3.1,5.84])pilaster(x)
   })
   for(let s of sides){
     for(let x of bays){
       phase(function jWindow(){wall(x,3.31,s)})
       phase(function jSeats(){seats(x,s)})
     }
     phase(function jEnds(){
       for(let t of sides)wall(t*8.2445,1.479,s,true)
       handed=16;seats(8.183,s,true);callbox(s);handed=0
     })
     for(let x of stops)phase(function jDoors(){door(x,s)})
   }
   phase(function jRoof(){
     for(let s of sides)for(let x of bays)board(x,s)
     handed=16;ceiling();handed=0
   })
   phase(function jPartitions(){handed=16;bulkhead(true);bulkhead(false);handed=0})
   function geometry(data){
     if(data.count*3>data.p.length||data.size>data.idx.length)throw Error('J car capacity exceeded')
     const g=new T.BufferGeometry()
     for(let [id,arr,count] of [['position',data.p,3],['normal',data.n,3],['color',data.c,3],['uv',data.u,2],['rolling',data.fx,2]])
       g.setAttribute(id,new T.BufferAttribute(arr.subarray(0,data.count*count),count))
     g.setIndex(new T.BufferAttribute(data.idx.subarray(0,data.size),1))
     g.boundingSphere=new T.Sphere(new T.Vector3(0,1,half),9.66)
     return g
   }
   const parts=[]
   phase(function jBuffers(){for(let page of [shell,left,right,panes])parts.push(geometry(page))})
   return parts
 }

 function prepare(k,phase=fn=>fn()){
   if(cache.has(k))return
   phase(function jSheet(){
     const {tiles,map}=paint(k,phase)
     phase(function jCabin(){
       const parts=body(k.T,tiles,phase)
       phase(function jPublished(){cache.set(k,{map,parts})})
     })
   })
 }
 window.CitySubwayCar=(k,opts={})=>{
   const {T}=k
   prepare(k)
   const fixed=cache.get(k)
   const uniforms={mate:{value:opts.car===3?1:0}}
   for(let id of ['doors','sealed','reverse','station'])uniforms[id]=opts[id]||{value:0}
   const m=finish(T,fixed.map,uniforms),glassMat=finish(T,fixed.map,uniforms,true)
   const g=new T.Group()
   g.name=opts.car===3?'J • 8584':'J • 8585'
   for(let [i,geom] of fixed.parts.entries()){
     const o=new T.Mesh(geom,i===3?glassMat:m)
     if(i===1||i===2){
       o.name='subDoor';o.userData.leaf=i===1?-1:1
     }else o.name=i===3?'subGlass':'subBody'
     g.add(o)
   }
   return g
 }
 window.CitySubwayCar.prepare=prepare
})()
