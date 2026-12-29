// Union Square West from 14th through 17th Street. See
// research/unionEdges.md for sources, assumptions and camera poses.
;(()=>{
'use strict'
const {sin,cos,PI,abs,floor,ceil,round,hypot,sqrt,atan2,min,max}=Math
const H=PI*.5,tau=PI*2,S=[-1,1],clamp=x=>min(1,max(0,x))
const city=window.Landmarks||={}
const plots=[
   [1016063,-77.521,-1628.554,.06257], // Lincoln
   [1016064,-77.275,-1643.322,.06218], // Spingler
   [1016065,-79.616,-1668.048,.06237], // Tiffany
   [1016074,-82.790,-1710.083,.06869], // 19
   [1016085,-88.025,-1800.505,.06420], // Decker
   [1017839,61.960,-1857.197,.06207]   // Tammany
]
// Twelve short-frustum, game-only captures. Their lens and axes are
// shared with qa/unionReflections.cjs. Y is absolute. Last value is
// the distance from the capture origin to its proxy reflection plane.
const probes=[
   [-73.1,-1635,23,H-.06257,67],[-74,-1655,24,H-.06218,69],
   [-77,-1680,26,H-.06237,62],[-79,-1717,26,H-.06869,72],
   [-84.8,-1805,25,H-.0642,68],[59,-1845,21,-H-.06207,62],
   [-95,-1623,23,PI-.06257,32],[-102,-1694,26,-.06237,21],
   [-104,-1704,24,PI-.06869,21],[83,-1862,23,-.06207,29],
   [68,-1843,37,-H-.06207,75],[-84.8,-1805,17.7,H-.0642,29]
]
const iron=0x201f20,jet=0x0c1015,graphite=0x292c33,grate=0x45443f,pine=0x133333,verdigris=0x3b625a,
   steel=0x676e73,tin=0x8e9492,pearl=0xb8bfbb,silver=0xd1d4cf,white=0xfaf5e7,
   honey=0xc5a469,bronze=0x805934,gilt=0xe5c07e,clay=0x755147,mill=0x936359,rust=0x632e22,
   buff=0xd6bc99,limestone=0xe3d9cb,bone=0xf1e7d6,pale=0xffedd0,stone=0xbab0a3,
   bay=0x21303d,blue=0x27475d,brick=0x975440,red=0xb71e18,sand=0xd8c8b3
const plain=0,metal=1,glass=2,lamp=3,sign=4,quarry=5,bond=6,floral=7,marble=8,
   curtain=9,retail=10,louver=11,ashlar=12,cast=13,rouge=14,board=15,tile=16
const materials=new WeakMap()
// March 2025 Mets House at One Union Square West. The block uses
// original lettering, pinstripes and a made-up scoreboard for the
// pop-up. No logo, player artwork or photography is needed.
const team=0x1c4392,orange=0xe05a1e,indigo=0x102552,cloth=18,print=17,shopFit=19
function openingDay(g,phase){
   const milk='#fcf9ec',orange='#ef6924',blue='#15418d',navy='#0c2051',shadow='#141927',slate='#bcc9de'
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
   function text(s,x,y,h,w,c=milk,font='Arial',style='bold'){
      g.textAlign='center';g.textBaseline='middle';g.font=style+' '+h+'px '+font
      g.fillStyle=c;g.fillText(s,x,y,w)
   }
   function tile(n,fill){
      g.save()
      const square=n<32,w=square?192:384,h=square?192:96
      g.translate(n%(square?8:4)*w,square?1056:floor(n*.25)*h)
      g.beginPath();g.rect(0,0,w,h);g.clip();rect(0,0,w,h,fill)
   }
   const end=()=>g.restore()
   function city(x,y,w,c){
      for(let n=0;n<26;n++){
         const h=9+6*sin(2.69*n)+6*cos(1.211*n)+(n===7?13:0),u=x+n*w/26
         rect(u,y-h,w/26+.5,h,c)
         if(n%7===0)rect(u+w/58,y-h-8,2,10,c)
      }
   }
   function seam(x,y,r,c){
      for(const sign of S){
         const X=x+sign*1.284*r
         g.strokeStyle=c;g.lineWidth=.034*r;g.beginPath()
         g.arc(X,y,.85*r,sign<0?-.893:PI-.893,sign<0?.893:PI+.893);g.stroke()
         for(let i=-6;i<=6;i++){
            const t=i*.135,a=t+(sign<0?0:PI)
            g.save();g.translate(X+.85*r*cos(a),y+.85*r*sin(a));g.rotate(a+t*.363)
            rect(-.093*r,-.018*r,.186*r,.036*r,c);g.restore()
         }
      }
   }
   phase(function entranceType(){
      tile(32,blue)
      rect(0,2,384,4,orange);rect(0,87,384,5,orange)
      text('Mets',68,47,61,104,orange,'Georgia','italic bold')
      text('Mets',67,44,61,104,milk,'Georgia','italic bold')
      text('HOUSE',202,48,55,126)
      text('N.Y.C.',312,49,46,77,orange)
      end()
      tile(33,orange)
      text('W E L C O M E   H O M E',192,37,40,347)
      text('1   U N I O N   S Q U A R E   W E S T',192,72,17,313,navy);end()
      tile(34,navy)
      city(0,93,384,blue);text('N E W   Y O R K',192,45,48,332);end()
      tile(35,milk)
      for(let j=0;j<36;j++)rect(j*11,0,1.2,96,slate)
      text('Mets House',192,48,66,349,blue,'Georgia','bold italic');end()
      tile(36,blue)
      text('1 4 th   S T R E E T',192,32,32,339)
      text('EVENT   ENTRANCE',192,66,29,339,orange);end()
      tile(37,navy)
      text('N E W   Y O R K    •    2 0 2 5',192,48,35,327);end()
      tile(38,blue)
      text('T E A M   S T O R E',192,36,41,351)
      text('1    U N I O N    S Q    W E S T',192,73,17,284,orange);end()
      tile(39,orange)
      text('V I S I T    O U R',192,26,25,254,navy);text('HOME  BASE',192,62,52,339);end()
      tile(40,navy)
      for(let j=0;j<3;j++)text(['   CLUB      1 2 3 4 5 6 7 8 9  R H E','   AWAY      0 0 0 1 0 0 0 0 0  1 5 1','  NEW YORK   1 0 1 0 0 0 2 0 -  4 8 0'][j],192,18+j*28,19,351,j===2?orange:milk,'monospace')
      end()
      tile(41,shadow);text('1  UNION  SQUARE  WEST',192,49,43,349,slate,'Georgia');end()
      tile(42,blue);text('M E T S   H O U S E',192,43,43,355);rect(12,74,360,4,orange);end()
      tile(43,blue);city(0,86,384,navy);text('N Y C   •   M A R C H',192,34,38,338);end()
   })
   phase(function westFifteenth(){
      tile(52,navy)
      rect(4,6,376,5,orange)
      text('ROOKIE',83,32,26,137,milk)
      text('AWAY',305,33,26,115,slate)
      text('82',84,66,38,107,orange,'monospace')
      text('78',303,66,38,94,orange,'monospace')
      text('1 : 2 9',191,51,33,92,milk,'monospace')
      text('Q 4',191,78,13,69,slate,'monospace')
      end()
      tile(53,blue)
      text('G A M E    O N',192,38,46,352,milk)
      text('U N I O N   S Q U A R E',192,74,18,323,orange);end()
      tile(54,navy)
      text('C O U R T   0 1',192,48,49,335,milk);end()
      tile(55,'#99171b')
      text('F.D.   CONNECTION',192,48,42,352,milk);end()
      tile(56,navy)
      city(0,95,384,blue)
      text('N E W   Y O R K',192,28,31,327,milk)
      text('A T H L E T I C S',192,68,35,343,milk);end()
      tile(57,'#165937')
      text('E X I T',192,48,68,281);end()
      tile(58,'#202429')
      text('19  UNION  SQUARE',192,49,41,345,milk);end()
      tile(59,'#221611')
      text('19',191,47,73,268,'#daba92','Georgia');end()
   })
   phase(function deckerType(){
      const sherbet=['#2ab8d8','#ef3187','#ee6929','#ffd236','#91c93e','#5a2789']
      tile(60,'#2e1c17')
      for(let i=0;i<54;i++){
         const c=sherbet[(i+3)%6]
         rect(i*7.2,0,7.3,9,c)
         rect(i*7.2,86,7.3,10,c)
      }
      text('P I C K    A N D    M I X',192,40,29,349)
      text('U N I O N    S Q U A R E',192,67,16,298,sherbet[3]);end()
      tile(61,'#f6efdf')
      rect(8,8,368,80,'#3d2115');rect(10,10,364,76,'#f6efdf')
      text('33  UNION SQUARE WEST',192,48,34,329,'#35291e','Georgia');end()
      tile(62,'#391912')
      text('C H O C O L A T E',192,47,49,341,'#e8b55a');end()
      tile(63,'#60bdd3')
      for(let i=0;i<14;i++)disk(28*i+7,25,6,sherbet[(i+1)%6])
      text('C A N D Y    B A R',192,58,39,336,'#43231e');end()
   })
   phase(function baseballShop(){
      for(let j=0;j<4;j++){
         const bg=[milk,blue,shadow,orange][j]
         tile(j,bg)
         if(j===0)for(let i=0;i<16;i++)rect(8+12*i,0,1.3,192,blue)
         if(j%2===0){
            text('New York',96,62,26,102,j===0?blue:milk,'Georgia','bold italic')
            text(j===0?'25':'01',121,95,31,34,j===0?orange:milk,'Arial')
         }else{
            text('NEW YORK',96,47,22,94,milk)
            text(j===1?'12':'22',96,101,77,92,j===1?orange:navy)
         }
         rect(38,158,14,8,j===0?navy:milk)
         end()
      }
      tile(4,milk)
      for(let j=0;j<18;j++)rect(j*11,0,1,192,slate)
      text('SHOW   YOUR',96,26,24,157,blue)
      disk(96,93,52,orange);disk(96,93,46,milk);seam(96,93,43,orange)
      text('NY',96,94,23,35,navy);text('COLORS',96,164,31,155,blue)
      end()
      tile(5,blue);disk(93,88,73,orange);disk(93,88,66,navy)
      city(36,107,113,blue)
      text('New York',96,83,36,126,milk,'Georgia','italic bold')
      text('2 0 2 5',96,124,18,75,orange)
      text('U N I O N   S Q U A R E',96,172,13,148);end()
      tile(6,navy)
      for(let j=0;j<20;j++)rect(j*10,0,2,192,blue)
      text('METS',96,47,61,156);text('HOUSE',96,102,50,156,orange)
      text('N. Y. C.',96,151,38,162);end()
      tile(7,milk);rect(0,0,192,54,orange)
      text('OPEN',96,30,41,160,navy);text('TUE   –   SUN',96,82,21,162,blue)
      text('FROM   11AM',96,115,27,159,navy)
      text('U N I O N   S Q.',96,161,15,154,blue);end()
   })
}
function sheet(k){
   if(typeof document==='undefined')return null
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   return k.tex(1536,1536,g=>{
      openingDay(g,phase)
      const light='#fcf8ee',dark='#141719',oak='#a26431',sand='#dfd3c2',red='#c91413'
      const names=[
         ['ONE   UNION   SQUARE   WEST',dark,sand],['L I N C O L N',dark,light],['MAIN   ENTRANCE'],['1',dark,sand],
         ['STAPLES',red],['PRINT   &   DESIGN',red],['5  UNION  SQUARE  WEST',dark,sand],['SPINGLER  BUILDING',sand,'#564d41'],
         ['VANS',dark],['SKECHERS','#16436c'],['H S B C'],['15   UNION   SQUARE   WEST'],
         ['19   UNION   SQUARE   WEST'],['ROOKIE','#163872','#77a8e2'],['N°  19'],['U N I O N   S Q U A R E'],
         ['DYLAN’S   CANDY   BAR','#421f17','#fffef1'],['33',dark,sand],['D E C K E R    B U I L D I N G',dark,sand],['CANDY    •    CHOCOLATE','#13a2cf'],
         ['copy.print.ship.',red],['OPEN  24  HOURS',red],['OFFICE   TECHNOLOGY',red],['SUPPLIES',red],
         ['P R I N T   C E N T E R',red],['5   UNION   SQUARE   WEST',dark,sand],['Self Service',red],['RECEPTION',dark,sand],
         ['SKATE   •   APPAREL',dark],['RUNNING   •   TRAINING','#16436c'],['Welcome',dark],['ATM',red]
      ]
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      for(let j=0;j<names.length;j+=8)phase(function westSigns(){
         for(let i=j;i<j+8;i++){
            const x=i%4*384,y=floor(i/4)*96,[str,b=dark,c=light]=names[i]
            rect(x,y,384,96,b)
            if(i===16){
               const ribbon=['#e9103b','#f58025','#f9ce19','#8ec743','#21b6d7','#7d3d93','#ef3192']
               for(let s=0;s<60;s++){
                  const wet=ribbon[s%7]
                  rect(x+s*6.4,y,6.6,18,wet);rect(x+s*6.4,y+78,6.6,18,wet)
               }
            }
            g.save();g.translate(x,y)
            const serif=[0,1,3,6,7,11,12,14,15,17,18,21,22,23,29,30,31].includes(i)
            g.fillStyle=c;g.textBaseline='middle';g.textAlign='center'
            g.font=(i===9?'italic ':'')+(serif?500:800)+' '+(str.length<8?83:str.length<12?61:45)+'px '+(serif?'Georgia':'Arial')
            g.fillText(str,i===10?152:192,51,i===10?216:353)
            if(i===10){
               g.fillStyle='#cb1123'
               g.beginPath();g.moveTo(253,48);g.lineTo(287,14);g.lineTo(287,82)
               g.moveTo(287,14);g.lineTo(355,14);g.lineTo(321,48)
               g.moveTo(287,82);g.lineTo(321,48);g.lineTo(355,82)
               g.moveTo(355,14);g.lineTo(389,48);g.lineTo(355,82);g.fill()
            }
            g.restore()
         }
      })
   },true)
}
// Leave the display windows physically open behind one transparent batch.
// The reflections use exactly the same game cameras as the upper stories.
// Incident light fades toward normal incidence, preserving parallax through
// both faces of the corner and specular reflections along the sidewalk.
function retailGlass(T,texture,ready,origins,fields){
   const m=new T.MeshBasicMaterial({color:0xd3dce1,transparent:true,depthWrite:false})
   m.name='Union Square • shopfront reflections'
   m.customProgramCacheKey=()=>'USW storefront reflection 1'
   m.userData.noShadow=true
   m.onBeforeCompile=g=>{
      Object.assign(g.uniforms,{streetEye:{value:origins},streetDir:{value:fields},streetTex:texture,streetReady:ready})
      const varying='varying vec3 shopPos,shopNorm; varying vec2 shopUv;\n'
      g.vertexShader=varying+g.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        shopPos=(modelMatrix*vec4(position,1.)).xyz;
        shopNorm=normalize(mat3(modelMatrix)*normal);
        shopUv=uv;
      `)
      g.fragmentShader=varying+`
         uniform sampler2D streetTex;
         uniform float streetReady;
         uniform vec4 streetEye[12];
         uniform vec2 streetDir[12];
      `+g.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 n=normalize(shopNorm),v=normalize(cameraPosition-shopPos);
         vec3 r=reflect(-v,n);
         float incidence=1.-abs(dot(v,n));
         float fr=incidence*incidence*incidence;
         bool east=abs(n.x)>abs(n.z);
         int key=east?(shopPos.z> -1642.?0:shopPos.z> -1667.?1:shopPos.z> -1698.?2:shopPos.z> -1760.?3:11):(n.z<0.?7:shopPos.z< -1650.?8:6);
         vec2 f=streetDir[key],side=vec2(-f.y,f.x);
         vec3 delta=shopPos-streetEye[key].xyz;
         float d=streetEye[key].w,forward=dot(f,r.xz);
         delta+=r*max(1.,d-dot(delta.xz,f))/max(.09,forward);
         vec2 q=.5+vec2(dot(delta.xz,side)*.52734375,delta.y)*(.6174486/d);
         vec2 fade=smoothstep(vec2(.012),vec2(.14),min(q,1.-q));
         vec2 corner=vec2(float(key%3),3.-float(key/3));
         vec2 uv=(corner+clamp(q,vec2(.013),vec2(.987)))/vec2(3.,4.);
         vec3 radiance=texture2D(streetTex,uv).rgb;
         vec3 sky=mix(vec3(.081,.092,.097),vec3(.479,.602,.719),smoothstep(.0,.43,r.y));
         float fill=fade.x*fade.y*streetReady*smoothstep(.07,.32,forward);
         vec2 edge=min(shopUv,1.-shopUv);
         float soot=1.-smoothstep(.0,.061,min(edge.x,edge.y));
         diffuseColor.rgb=mix(sky,radiance,fill)*vec3(.89,.953,1.)+.016;
         diffuseColor.a=.239+.487*fr+.096*soot;
      `)
   }
   return m
}
// Reproject nearby buildings, trees and skyline from the game itself.
// Each pane perturbs the ideal ray slightly. The probe only fills the
// visible sector of that ray; elsewhere the analytical sky stays active.
function shader(k){
   const shared=k.shared
   if(materials.has(shared))return materials.get(shared)
   const {T}=k,labels=sheet(k)
   const m=new T.MeshStandardMaterial({roughness:.758,metalness:.053})
   const texture={value:null},ready={value:0}
   let live=true
   if(labels){m.unionLabels=labels;labels.name='Union Square • stone carving and retail';labels.anisotropy=4}
   if(typeof Image==='function'&&!window.unionBake){
      const img=new Image()
      img.src='data/union-reflections.webp'
      img.decode().then(()=>{
         if(!live||img.width!==1152||img.height!==808)return
         const t=new T.Texture(img)
         t.name='Union Square • sky, park and adjacent elevations'
         t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;t.needsUpdate=true
         texture.value=t;m.unionPanoramas=t;ready.value=1
      }).catch(()=>{})
   }
   if(k.isStaging?.())k.onStageCancel?.(()=>{
      if(materials.get(shared)!==m)return
      live=false;materials.delete(shared);labels?.dispose();texture.value?.dispose();m.retailPane?.dispose();m.dispose()
   })
   const origins=probes.map(([x,z,y,a,d])=>new T.Vector4(x,y,z,d))
   const fields=probes.map(([x,z,y,a])=>new T.Vector2(sin(a),-cos(a)))
   m.retailPane=retailGlass(T,texture,ready,origins,fields)
   m.name='Union Square • reflected park, ashlar and iron'
   m.customProgramCacheKey=()=>'Union elevations 2'
   m.onBeforeCompile=g=>{
      Object.assign(g.uniforms,{
         usD:{value:origins},usR:{value:fields},usTex:texture,usReady:ready,usNames:{value:labels}
      })
      const vary=`
         varying vec3 usP, usN;
         varying vec2 usT, usUV;
         varying float usSeed;
      `
      g.vertexShader=vary+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 westM=modelMatrix*instanceMatrix;
         mat3 westR=mat3(westM);
         vec3 westL=max(vec3(.0000001),vec3(dot(westR[0],westR[0]),dot(westR[1],westR[1]),dot(westR[2],westR[2])));
         usP=(westM*vec4(position,1.)).xyz;
         usN=normalize(westR*(normal/westL));
         usT=kwItem;usUV=uv;
         usSeed=fract(dot(westM[3].xyz,vec3(.7163,.5571,.173)));
      `)
      g.fragmentShader=vary+`
         uniform sampler2D usTex,usNames;
         uniform float usReady;
         uniform vec4 usD[12];
         uniform vec2 usR[12];
         float westHash(vec2 p){
            vec3 q=fract(p.xyx*vec3(.1533,.1771,.1433));
            q+=dot(q,q.zyx+28.451);
            return fract((q.x+q.z)*q.y);
         }
         float westNoise(vec2 p){
            vec2 s=floor(p),t=fract(p);t=t*t*(3.-2.*t);
            return mix(mix(westHash(s),westHash(s+vec2(1.,.0)),t.x),
                       mix(westHash(s+vec2(.0,1.)),westHash(s+1.),t.x),t.y);
         }
         vec3 westStreet(vec3 p,vec3 r,float i){
            int id=clamp(int(i+.1),0,11);
            vec2 f=usR[id],h=vec2(-f.y,f.x);
            vec3 o=usD[id].xyz;
            float d=usD[id].w,front=dot(r.xz,f);
            vec3 q=p-o;
            q+=r*(max(1.,d-dot(q.xz,f))/max(.103,front));
            vec2 uv=vec2(.5)+vec2(dot(q.xz,h)*.52734375,q.y)*(.6174486/d);
            vec2 fade=smoothstep(vec2(.01),vec2(.175),min(uv,1.-uv));
            vec2 tile=vec2(float(id%3),3.-float(id/3));
            vec2 atlas=(tile+clamp(uv,vec2(.014),vec2(.986)))/vec2(3.,4.);
            vec3 b=texture2D(usTex,atlas).rgb;
            vec3 cloud=mix(vec3(.56,.676,.768),vec3(.153,.296,.502),smoothstep(.0,.81,r.y));
            vec3 sky=mix(vec3(.08,.081,.09),cloud,smoothstep(.034,.53,r.y));
            float gate=usReady*fade.x*fade.y*smoothstep(.14,.32,front);
            return mix(sky,b,gate);
         }
      `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 usLight=vec3(.0);{
            vec3 c=diffuseColor.rgb,n=normalize(usN),an=abs(n);
            vec3 v=normalize(cameraPosition-usP),r=reflect(-v,n);
            vec2 side=normalize(vec2(n.z,-n.x)+vec2(.00001));
            vec2 p=an.y>.81?usP.xz:vec2(dot(usP.xz,side),usP.y);
            float seed=usSeed, t=floor(usT.x+.5),j=floor(usT.y+.5);
            float f=pow(max(.0,1.-abs(dot(n,v))),3.);
            float pixel=max(length(fwidth(p)),.0001);
            float detail=1.-smoothstep(.012,.123,pixel);
            float coarse=1.-smoothstep(.08,.39,pixel);
            float grain=(westHash(floor(p*226.))-.5)*detail;
            if(t==2.||t==9.||t==10.){
               vec2 pane=abs(usUV-.5)*2.;
               float cell=westHash(floor(p/vec2(1.45,3.85)));
               float seam=smoothstep(.89,1.,max(pane.x,pane.y));
               float edge=(dot(usUV,vec2(1.,.71))-.856);
               vec3 ray=r+vec3(side.x*.012,.013,side.y*.012)*(seed-.5);
               ray.xz+=side*edge*.006;
               ray.y+=.005*sin(p.y*3.+p.x*1.64);
               vec3 view=westStreet(usP,ray,j);
               vec2 q=p+(vec2(dot(-v.xz,side),-v.y)/max(.173,abs(dot(v,n))))*(t==10.?2.57:1.879);
               vec2 panel=fract(q/vec2(2.9,3.84));
               float blinds=step(.593,seed)*step(1.06-seed*.37,usUV.y);
               float slat=1.-smoothstep(.08,.183,abs(fract(p.y*16.6)-.5));
               float deep=(.51+.49*smoothstep(.05,.18,min(panel.x,1.-panel.x)))*(.74+.26*cell);
               float strip=smoothstep(.766,.791,panel.y)*(1.-smoothstep(.82,.856,panel.y))*step(.11,panel.x)*step(panel.x,.89);
               vec3 lamp=vec3(.93,.681,.445)*strip*step(.493,seed)*coarse;
               c=c*deep+lamp*.275;
               if(t==10.){
                  vec2 shelf=fract(q/vec2(.453,.465));
                  float product=step(.17,shelf.x)*step(.176,shelf.y)*step(shelf.y,.787);
                  float tint=westHash(floor(q/vec2(.453,.465)));
                  vec3 box=mix(vec3(.06,.087,.12),vec3(.36,.221,.115),tint);
                  float rear=1.-smoothstep(.44,.655,usUV.y);
                  c+=box*product*.67*rear+vec3(.143,.126,.104)*rear*step(.914,shelf.y);
                  usLight+=lamp*.3;
               }else if(t==9.){
                  float curtain=step(.563,seed)*smoothstep(.61,.67,usUV.x);
                  c+=vec3(.231,.231,.192)*curtain*(.71+.22*sin(usUV.x*51.));
                  c+=vec3(.087,.112,.128)*(.5+cell*.5);
               }else c+=vec3(.162,.158,.113)*blinds*(.64+.27*slat*detail);
               c+=view*mix(vec3(.44,.515,.553),vec3(.856,.888,.969),f)*(t==9.?1.13:.856);
               c*=1.-.301*seam*coarse;
               usLight+=view*(.081+.105*f)+lamp*.11;
            }else if(t==1.){
               c*=.869+.071*grain+.184*seed;
               usLight+=vec3(.061,.065,.071)*(.234+.529*f+.251*seed);
            }else if(t==3.){
               usLight+=c*1.23;
            }else if(t==4.){
               vec2 at=vec2(mod(j,4.)*384.,floor(j*.25)*96.);
               at+=vec2(4.)+vec2(usUV.x,1.-usUV.y)*vec2(376.,88.);
               vec3 s=texture2D(usNames,vec2(at.x/1536.,1.-at.y/1536.)).rgb;
               c=s;usLight+=s*.227;
            }else if(t==17.){
               vec2 at=vec2(192.*j,1056.)+vec2(4.)+vec2(usUV.x,1.-usUV.y)*184.;
               vec3 printColor=texture2D(usNames,vec2(at.x/1536.,1.-at.y/1536.)).rgb;
               c=printColor*(1.+.037*grain);
               usLight+=printColor*.345;
            }else if(t==20.){
               // A twisted ribbon in each face of the glazed sugar.
               // Keep the pigment in a narrow band at grazing angles.
               vec2 q=usUV-.5;
               float a=atan(q.y,q.x+.0001), dist=length(q);
               float wave=sin(5.*a+56.*dist+j*.79);
               float bands=smoothstep(-.4,.22,wave)*coarse;
               float bloom=1.-smoothstep(.012,.063,abs(dist-.404));
               c=mix(c,vec3(.96,.83,.59),bands*.88);
               c*=.846+.117*cos(5.*a+56.*dist+j*.79);
               c+=vec3(.071,.048,.032)*bloom;
               usLight+=c*.394+vec3(.067)*f;
            }else if(t==18.||t==19.){
               float weave=detail*(.117*grain+.063*(westNoise(p*24.)-.5));
               if(t==18.)weave+=.061*coarse*sin(34.*p.x+p.y*3.29);
               c*=.972+weave+.049*seed;
               usLight+=c*(t==19.?.289:.163);
            }else if(t==5.||t==6.||t==12.||t==14.){
               bool brick=t==6.||t==14.;
               vec2 u=brick?vec2(.238,.0824):t==12.?vec2(1.149,.531):vec2(.859,.414);
               vec2 b=p+vec2(u.x*.5*mod(floor(p.y/u.y),2.),.0);
               vec2 edge=(.5-abs(fract(b/u)-.5))*u;
               float joint=1.-smoothstep(.0001,max(.0061,pixel*.671),min(edge.x,edge.y));
               float tint=westHash(floor(b/u))-.5;
               float wear=westNoise(p*vec2(2.31,.588))-.5;
               float layer=westNoise(p*vec2(.414,.453))-.5;
               float grit=t==5.?westNoise(p*24.931)-.5:.0;
               c*=1.+.119*layer+.114*wear*coarse+.067*grain+.092*(seed-.5);
               c*=1.+((brick?.349:.189)*tint+.134*grit)*(brick?detail:coarse);
               c+=vec3(brick?.08:-.098)*joint*(brick?detail:coarse);
               if(t==5.)c*=1.+(.105*grain+.186*grit)*detail;
            }else if(t==7.||t==13.){
               vec2 q=fract(p*vec2(3.691,3.113))-.5;
               float r=length(q),a=atan(q.y,q.x);
               float leaf=sin(a*8.)*sin(r*9.);
               float carve=smoothstep(-.98,.69,leaf)+.41*sin(r*44.);
               float band=sin((abs(fract(p.x*4.33)-.5)*2.+p.y*4.46)*6.283);
               c*=.94+((t==7.?carve-.41:band)*.261+.084*grain)*coarse;
            }else if(t==8.){
               float v=sin(p.x*1.19+p.y*.92+westNoise(p*1.874)*3.614);
               c*=.916+.069*grain+.08*westNoise(p)+.067*smoothstep(.835,.94,v);
            }else if(t==11.){
               c*=.87+.33*detail*sin(189.*p.y);
            }else if(t==15.||t==16.){
               float m=t==15.?.144:.693;
               vec2 uv=p/m;
               float shade=westNoise(uv*vec2(1.47,.079));
               c*=.92+(.12*shade+.093*grain)*detail;
               c*=1.-.19*coarse*(1.-smoothstep(.0,.035,abs(fract(uv.x)-.5)));
            }
            diffuseColor.rgb=max(vec3(.002),c);
         }
      `).replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         if(usT.x==2.||usT.x==9.||usT.x==10.)roughnessFactor=.285;
         else if(usT.x==1.||usT.x==8.)roughnessFactor=.457;
      `).replace('#include <emissivemap_fragment>',`
         #include <emissivemap_fragment>
         totalEmissiveRadiance+=usLight;
      `)
   }
   materials.set(shared,m)
   return m
}
// Shallow relief is separate geometry. Each arch retains a true open
// intrados and a semicircular sash. Only the carving inside a rosette
// or the long runs of mortar are evaluated in the material.
function shape(form,T,hd){
   if(form==='screen')return new T.PlaneGeometry(1,1)
   if(form==='drum')return new T.CylinderGeometry(.5,.5,1,hd?32:20)
   if(form==='trainer'||form==='board'){
      const board=form==='board'
      let s
      if(board){
         s=new T.Shape()
         s.absarc(0,.347,.15,0,PI)
         s.absarc(0,-.347,.15,PI,tau)
         s.closePath()
      }else{
         s=new T.Shape([[-.49,.024],[-.41,.12],[-.447,.407],[-.281,.351],
            [-.147,.354],[-.037,.441],[.131,.263],[.436,.167],[.489,.073],[.482,.019],[.353,-.019],[-.391,-.027]]
            .map(([x,y])=>new T.Vector2(x,y)))
      }
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:4})
      g.translate(0,0,-.5)
      return g
   }
   if(form==='gusset'){
      const shape=new T.Shape([[-.5,-.5],[-.5,.5],[.5,.006],[.5,-.5]].map(q=>new T.Vector2(...q)))
      const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5);g.rotateY(-H)
      return g
   }
   if(form==='jersey'){
      const outline=[
         [-.158,.478],[-.327,.433],[-.506,.187],[-.363,.058],[-.303,.121],
         [-.307,-.476],[.309,-.476],[.304,.121],[.361,.057],[.504,.187],
         [.323,.434],[.15,.478],[.093,.402],[0,.385],[-.079,.401]
      ]
      const s=new T.Shape(outline.map(q=>new T.Vector2(...q)))
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5)
      const p=g.attributes.position,t=g.attributes.uv
      for(let j=0;j<p.count;j++)t.setXY(j,p.getX(j)+.5,p.getY(j)+.5)
      return g
   }
   if(form==='cap')return new T.SphereGeometry(.5,hd?10:7,hd?4:3,0,tau,0,H)
   const arch=form==='arch'||form==='arc'||form==='rose'||form==='lunette'
   if(arch){
      const circle=form==='rose',fan=form==='lunette',segments=(hd?15:10)*(circle?2:1)
      const v=[],uv=[],ix=[]
      const point=(i,r,z)=>{
         const angle=PI*i*(circle?2:1)/segments,x=r*cos(angle),y=r*sin(angle)
         v.push(x,circle?y:y*2,z);uv.push(.5+x,circle?.5+y:y*2)
         return v.length/3-1
      }
      if(fan){
         const center=point(0,0,0)
         for(let i=0;i<=segments;i++){
            const j=point(i,.5,0)
            if(i>0)ix.push(center,j-1,j)
         }
      }else{
         const thin=form==='arc',lo=thin?.478:.431
         // Viewed along +z, each strip runs radially from inside out.
         for(let [u,w,y,z] of [[lo,lo,-.5,.318],[lo,.5,.318,.5],[.5,.5,.5,-.5]]){
            for(let i=0;i<=segments;i++){
               const a=point(i,u,y),b=point(i,w,z)
               if(i>0)ix.push(a-2,b-2,a,b-2,b,a)
            }
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      return g
   }
   if(form==='pediment'){
      const s=new T.Shape([[-.5,-.5],[.5,-.5],[0,.5]].map(a=>new T.Vector2(...a)))
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5);return g
   }
   return null
}
function layer(k,id,name,low=false){
   const a=window.CityKoreaWay.fixtures(k,{id,name,geometry:shape},shader(k))
   const {item:I,box:B}=a
   a.phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   a.low=low;a.fine=!k.eco&&!low
   a.pane=(x,y,z,w,h)=>{
      const sheet=new k.T.PlaneGeometry(w,h)
      sheet.translate(x,y,z)
      k.add(sheet,shader(k).retailPane)
      sheet.dispose()
   }
   a.face=(x,y,z,w,h,c,t=plain,j=-1,ry=0,rx=0,rz=0)=>I('screen',x,y,z,w,h,1,c,t,j,ry,rx,rz)
   a.sign=(j,x,y,z,w,h,ry=0)=>a.face(x,y,z,w,h,white,sign,j,ry)
   a.beam=(x,y,z,X,Y,Z,w,d,c,t=metal)=>{
      const dx=X-x,dy=Y-y,dz=Z-z,f=hypot(dx,dz)
      B((x+X)*.5,(y+Y)*.5,(z+Z)*.5,hypot(f,dy),w,d,c,t,atan2(-dz,dx),0,atan2(dy,f))
   }
   return a
}
function stringcourse(p,w,y,h,d,c,t=quarry,z=0){
   p.box(0,y,z,w+.157*d,h,d,c,t)
}
function bracket(p,w,y,count,d,c,trim=stone){
   const {box:B,low}=p
   B(0,y+.142,d*.244,w+.2,.219,d*1.327,c,quarry)
   B(0,y+.326,d*.254,w+.357,.194,d*1.459,trim,quarry)
   if(low)return
   const pitch=w/count
   for(let i=0;i<count;i++){
      let x=pitch*(i+.5)-w/2
      B(x,y-.198,d*.244,pitch*.341,.485,d*.99,c,floral)
      B(x,y-.412,d*.129,pitch*.358,.126,d*.754,trim,quarry)
      B(x,y-.201,d*.471,pitch*.259,.466,d*.421,c,plain,0,.436)
   }
}
function capitals(p,x,y,z,w,h,c,edge=stone){
   const {box:B,low}=p
   B(x,y,z,w,h,.249,c,floral)
   if(!low){
      B(x,y+h*.5,z+.018,w+.032,.097,.275,c,quarry)
      B(x,y-h*.5,z+.006,w*.88,.096,.251,edge,quarry)
   }
}
function sash(p,id,x,y,w,h,arch=0,bars=0,c=jet,t=glass,z=-.071){
   const {face:F,box:B,item:I,low,fine}=p
   const g=h-arch
   F(x,y+g*.5,z,w,g,blue,t,id)
   if(arch)I('lunette',x,y+g,z,w,arch,1,bay,t,id)
   if(low){
      if(w>1.93)B(x,y+h*.5,z+.021,.114,h,.099,c,metal)
      return
   }
   const middle=y+(arch?g-.027:h*.538)
   for(let s of S)B(x+s*(w*.5-.026),y+g*.5,z+.029,.078,g,.108,c,metal)
   B(x,middle,z+.045,w,.098,.107,c,metal)
   B(x,y-.019,z+.106,w+.117,.127,.298,stone,quarry)
   for(let j=0;j<bars;j++)B(x+w*((j+1)/(bars+1)-.5),y+h*.497,z+.051,.083,h*.995,.075,c,metal)
   if(arch){
      I('arc',x,y+g,z+.048,w*1.022,arch*1.022,.132,c,metal)
      if(fine&&w>1.873)for(let s of S){
         const a=PI*.25*s
         p.beam(x,y+g,z+.065,x+w*.498*sin(a),y+g+arch*cos(a),z+.065,.043,.066,c)
      }
   }
}
function reveal(p,x,y,w,g,c,trim=bone){
   const {box:B,item:I,low}=p
   const r=w*.5
   I('arch',x,y,.018,w*1.143,r*1.143,.332,c,quarry)
   if(low)return
   I('arc',x,y,.078,w*1.174,r*1.174,.291,trim,floral)
   for(let s of S){
      B(x+s*w*.536,y-g*.5,.026,w*.077,g,.264,c,quarry)
      if(p.fine)B(x+s*w*.494,y-g*.5+.006,.013,.046,g-.036,.249,trim,quarry)
   }
}
function ac(p,x,y,z,w=.764){
   const {box:B,face:F}=p
   B(x,y,z,w,.363,.388,0xa69c89,metal)
   F(x,y,z+.202,w*.871,.264,grate,louver)
   if(!p.fine)return
   B(x,y-.188,z+.068,w+.113,.041,.364,iron,metal)
   for(let s of S)p.beam(x+s*w*.367,y-.221,z+.179,x+s*w*.367,y-.38,z-.142,.028,.044,iron,metal)
}
function shop(p,id,x,w,y,h,door=false,c=iron,z=0){
   const {box:B,pill:P,face:F,low,fine}=p
   const n=max(1,round(w/1.905)),d=w/n
   for(let i=0;i<n;i++){
      const u=x-w*.5+(i+.5)*d
      F(u,y+h*.5,z-.061,d-.021,h,bay,retail,id)
      if(door&&abs(u-x)<1.5){
         B(u,y+2.56,z+.034,d,.106,.114,c,metal)
         B(u,y+.177,z+.066,d,.297,.147,c,metal)
         if(!low){
            B(u,y+1.251,z+.021,.08,2.43,.135,c,metal)
            for(let s of S)P(u+s*.115,y+1.224,z+.151,.034,.841,.034,gilt,metal)
         }
      }else{
         B(u,y+.283,z+.037,d-.015,.57,.222,c,metal)
         if(fine){
            B(u,y+.581,z+.048,d-.036,.062,.226,tin,metal)
            B(u,y+h-.311,z+.046,d-.314,.042,.113,0xffeee1,lamp)
         }
      }
   }
   for(let i=0;i<=n;i++){
      const u=x-w*.5+i*d
      B(u,y+h*.5,z-.004,i===0||i===n?.144:.067,h,.151,c,metal)
   }
   B(x,y+h-.094,z+.017,w,.198,.183,c,metal)
   B(x,y+h-.717,z+.037,w,.071,.119,c,metal)
}
function plant(p,x,y,z,w,d,h){
   const {box:B,low}=p
   B(x,y+h*.5,z,w,h,d,grate,bond)
   B(x,y+h,z,w+.143,.224,d+.234,steel,metal)
   if(low)return
   const n=max(1,floor(w*.481))
   for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      B(u,y+h*.441,z+d*.5+.016,w*.671/n,h*.51,.134,graphite,louver)
      B(u,y+h+.377,z,.817,.541,.783,steel,metal)
      B(u,y+h+.68,z,.924,.118,.873,tin,metal)
   }
}
// Street door assemblies sit above the inward-sloping sill. Model the
// return, jambs, pull hardware and glass separately so an oblique view
// looks through to the display rather than into an opaque window card.
function popWindow(p,east,i,x,w){
   const {G,box:B,pill:P,face:F,pane,sign:label,fine,low}=p
   const door=east?i===1:i===4,outer=w*.5,n=east?2:3
   const broad=east?i===0:i===6
   const top=door?32:broad?34:east?35:[0,0,43,35,32,42,34][i]
   G(x,0,0,0,()=>{
      const bay=w-.156
      B(0,4.001,-.068,w,.972,.173,team,metal)
      B(0,3.492,.033,bay,.075,.23,indigo,metal)
      B(0,4.491,.047,w+.053,.131,.237,jet,metal)
      B(0,4.285,.073,w-.257,.034,.069,0xffdfb8,lamp)
      label(top,0,3.951,.031,w-.078,.881)
      if(low)return
      const W=door?(east?1.954:2.297):0
      const step=bay/n,height=3.263
      for(const s of S){
         B(s*(outer-.053),2.171,-.04,.119,4.63,.259,jet,metal)
         B(s*(outer-.149),1.921,.014,.047,3.108,.083,steel,metal)
         if(fine){
            B(s*(outer-.172),.321,.026,.097,.259,.098,steel,metal)
            B(s*(outer-.197),1.866,-.101,.02,3.096,.025,pearl,metal)
         }
      }
      if(door){
         // Sliding doors lead into a short glazed vestibule, with a
         // ribbed mat and poster blocks flanking the deeper opening.
         const brace=(bay-W)*.5
         B(0,.041,-.399,bay,.147,1.123,steel,metal)
         B(0,.124,-.557,W*.987,.014,.795,iron,louver)
         B(0,2.705,-.184,bay,.276,.372,jet,metal)
         B(0,2.593,.058,W*.901,.051,.048,pale,lamp)
         label(east?38:36,0,3.123,-.081,bay-.071,.581)
         B(0,3.131,-.175,bay,.695,.163,team)
         for(const s of S){
            const X=s*(W+brace)*.5
            B(X,.328,.044,brace,.596,.107,jet,metal)
            B(X,1.797,-.116,brace,2.268,.079,team)
            F(X,1.591,-.061,brace*.892,brace*1.011,white,print,s<0?4:5)
            B(s*(W*.5+.018),1.282,-.132,.104,2.57,.312,steel,metal)
            B(s*(W*.5+.022),1.259,.036,.068,2.41,.047,jet,metal)
            const h=W*.247
            G(s*h,0,-.286,0,()=>{
               B(0,.274,0,W*.486,.247,.125,steel,metal)
               B(0,2.452,.012,W*.484,.133,.11,jet,metal)
               B(0,.977,.044,W*.484,.093,.054,team)
               for(const q of S)B(q*(h-.023),1.362,0,.038,2.351,.088,jet,metal)
               pane(0,1.39,.001,W*.481,2.165)
               B(0,1.238,.146,W*.431,.048,.039,tin,metal)
               P(-s*h*.573,1.322,.175,.041,.557,.041,white,metal)
               for(const Y of [1.143,1.511]){
                  B(-s*h*.573,Y,.118,.041,.033,.104,tin,metal)
                  B(s*(h-.033),Y,.073,.033,.041,.051,tin,metal)
               }
               if(s<0)F(.051,1.773,.028,.289,.313,white,print,7)
            })
         }
         return
      }
      B(0,.051,.022,bay,.273,.182,jet,metal)
      B(0,.178,.066,bay,.042,.177,tin,metal)
      for(let j=0;j<n;j++){
         const a=(j-.5*(n-1))*step
         pane(a,1.822,-.071,step-.041,height)
         B(a,.491,-.088,step-.041,.566,.031,indigo)
         label(j%2?43:37,a,.481,-.065,step-.066,.438)
         B(a,.836,-.042,step-.078,.027,.031,orange,metal)
         if(fine)for(let k=0;k<5;k++)B(a+(k-2)*.104,.934,-.052,.043,.039,.019,j%2?orange:pale,metal)
      }
      for(let j=1;j<n;j++){
         const a=(j-.5*n)*step
         B(a,1.783,-.053,.064,3.35,.111,graphite,metal)
         B(a,1.769,.009,.016,3.203,.018,tin,metal)
      }
      B(0,3.365,-.363,w-.144,.029,.066,0xf2d7ab,lamp)
   })
}
function baseApron(p){
   const {k,G,box:B}=p
   const [,x,z,a]=plots[0],c=cos(a),s=sin(a)
   // The two surveyed sidewalks leave a strip where the building meets
   // the curb ramps. Follow the falling 14th Street grades at each flag.
   const H=(u,v)=>k.height(x+u*c+v*s,z-u*s+v*c)-14.25
   function row(u,v,len,depth,n,cross=false){
      const span=len/n
      for(let j=0;j<n;j++){
         const lo=-len+span*j,hi=lo+span
         const Y=t=>cross?H(.447,-t+v):H(t+u,.917)
         const d=Y(hi)-Y(lo),theta=atan2(d,span)
         const w=hypot(d,span),rise=Y(lo)+d*.5
         const face=j%3?0x948d83:0xa6a399
         B((lo+hi)*.5,rise-.129,depth*.5,w-.007,.307,depth-.009,face,tile,0,0,theta)
         B((lo+hi)*.5,rise-.055,depth,w-.018,.133,.023,stone,quarry,0,0,theta)
      }
   }
   row(0,0,35.783,1.865,26)
   G(0,0,-14.691,Math.PI*.5,()=>row(0,-14.691,14.691,1.219,12,true))
   B(.606,-.126,.918,1.189,.301,1.797,0xa39d91,tile)
}
function fanStore(p){
   const {G,box:B,item:I,pill:P,ball,face:F,phase,sign:label,rod,low,fine}=p
   const colors=[team,0xf5ede1,orange,indigo,0xb0bac2]
   const plank=0x987852,black=0x18202b,blue=0x224792,edges=0x787979
   // Track heads and pools of warm light break up the dark shell.
   phase(function clubhouseShell(){
      B(-12.861,.001,-5.453,25.698,.159,10.775,plank,board)
      B(-12.858,4.333,-5.442,25.692,.281,10.826,0x292d33,shopFit)
      B(-12.899,1.991,-10.831,25.728,4.873,.194,0x3c4958,shopFit)
      B(-25.729,1.941,-5.358,.161,4.635,10.774,blue,shopFit)
      for(let x of [-20.437,-15.336,-10.216,-5.084]){
         B(x,2.138,-6.821,.421,4.183,.445,0x737781,shopFit)
         B(x,.694,-6.821,.468,1.198,.496,indigo,shopFit)
         B(x,1.359,-6.821,.461,.056,.497,orange,shopFit)
         B(x,4.11,-5.456,.289,.367,10.82,steel,shopFit)
      }
      for(let i=0;i<4;i++){
         const z=-1.327-2.427*i
         B(-12.859,3.901,z,25.661,.059,.061,steel,metal)
         for(let j=0;j<8;j++){
            const x=-1.322-3.146*j,q=j%3
            B(x,3.898,z-.051,1.559,.069,.189,black,metal)
            B(x,3.825,z-.045,1.396,.061,.136,q?0xffdfa1:0xddf4ff,lamp)
            if(fine&&j%2)P(x+.926,3.773,z-.081,.137,.224,.137,tin,metal,0,.411)
         }
      }
      // One long screen and a row of smaller shops beyond the rails.
      B(-12.905,2.315,-10.541,6.162,2.914,.328,black,shopFit)
      label(40,-12.904,2.458,-10.341,5.993,1.862)
      label(42,-12.902,1.282,-10.343,5.822,.443)
      B(-12.892,.663,-7.397,4.189,1.123,.851,0x215b37,shopFit)
      B(-12.895,1.264,-7.402,4.267,.135,.924,plank,board)
      label(39,-12.869,.724,-6.947,3.466,.904)
      for(let i=0;i<2;i++){
         const x=i?-11.572:-14.162
         P(x,1.487,-7.589,.078,.452,.088,steel,metal)
         B(x,1.716,-7.578,.598,.348,.11,black,metal)
         label(38,x,1.718,-7.517,.514,.253)
      }
      label(32,-13.063,3.264,-4.012,4.557,.887)
      B(-13.051,3.267,-4.087,4.662,.995,.121,indigo,shopFit)
      for(let q of S)B(-13.063+q*1.982,3.874,-4.072,.018,.683,.018,tin,metal)
      // Textured blue carpet runner just inside the main entrances.
      B(-12.812,.099,-3.186,2.309,.016,4.628,0x22408a,cloth)
      B(-2.052,.099,-5.489,2.108,.016,1.942,0x284892,cloth)
   })
   function cap(x,y,z,t,j){
      const fill=colors[(t+5)%5]
      I('cap',x,y+.017,z,.211,.271,.224,fill,cloth)
      B(x,y+.026,z+.127,.151,.02,.122,j%2?orange:indigo,cloth,0,.117)
      if(!fine)return
      B(x,y+.157,z,.027,.019,.023,orange,shopFit)
      F(x,y+.083,z+.107,.071,.064,white,print,j%2?6:5)
   }
   function kit(x,z,a,id,y=.092){
      G(x,y,z,a,()=>{
         // A central steel stand with two rails. The hero jersey is a
         // folded-edge extrusion. Hangers alternate behind it.
         B(0,.124,0,.619,.177,.512,indigo,metal)
         P(0,.899,0,.057,1.61,.057,pearl,metal)
         B(0,1.741,-.006,.039,.037,.743,pearl,metal)
         for(let j=0;j<(fine?6:4);j++){
            const u=j%2?.011:-.018,v=.204-j*.098,Y=1.227-j*.013
            const tint=colors[(id+j)%4]
            if(j===0||j===5)I('jersey',u,Y,v,.681,.871,.025,white,print,j?id%3:id%4)
            else{
               B(u,Y,v,.394,.789,.064,tint,cloth,0,-.034)
               if(fine)for(const s of S)B(u+.22*s,Y+.226,v,.109,.217,.068,tint,cloth,0,0,s*.337)
            }
            B(u,1.668,v,.018,.142+j*.011,.015,pearl,metal)
            if(j===0)for(const s of S)rod(u,1.661,v,u+.19*s,1.531,v,.014,plank,board)
         }
      })
   }
   function stack(x,y,z,j){
      const n=2+(j%4)
      for(let i=0;i<n;i++)B(x+.014*sin(j*5+i),y+.029+.052*i,z+.013*cos(i*3),.304,.056,.283,
          colors[(i+j)%5],cloth,sin(i)*.077)
   }
   function merch(x,z,a,id){
      G(x,0,z,a,()=>{
         B(0,.239,0,2.719,.294,.807,black,shopFit)
         B(0,.533,0,2.548,.536,.738,id%2?indigo:blue,shopFit)
         B(0,.849,0,2.762,.111,.867,plank,board)
         label(id%2?42:37,0,.569,.382,2.383,.373)
         for(let j=0;j<6;j++){
            const x=(j-2.5)*.418
            if(j===0||j===2||j===5)stack(x,.908,-.189,id+j)
            if(j%2||fine)cap(x,.907,.166,j+id,j)
         }
         kit(-.617,-.303,0,id,.919)
         kit(.447,-.31,0,id+1,.916)
         B(1.131,1.528,.069,.044,1.239,.044,steel,metal)
         B(1.132,2.091,.067,.403,.44,.061,black,metal)
         F(1.131,2.089,.113,.377,.404,white,print,4+id%3)
      })
   }
   function cabinet(x,z,a,w,n,id){
      G(x,0,z,a,()=>{
         B(0,1.653,0,w,3.157,.131,black,shopFit)
         for(const s of S)B(s*(w*.5-.047),1.58,.219,.076,3.075,.492,tin,metal)
         label(id?35:37,0,2.949,.072,w-.177,.476)
         for(let i=0;i<4;i++){
            const y=.293+i*.599
            B(0,y,.217,w-.174,.062,.479,plank,board)
            B(0,y+.042,.201,w-.253,.017,.102,pale,lamp)
            for(let j=0;j<n;j++){
               const X=(j+.5-n*.5)*(w-.173)/n
               if(i===2&&fine)cap(X,y+.05,.293,j+id,j+1)
               else B(X,y+.14,.278,(w-.25)/n-.05,.205+(j%3)*.054,.282,colors[(j*3+id+i)%5],cloth)
            }
         }
      })
   }
   phase(function teamWall(){
      for(let j=0;j<4;j++)cabinet(-1.462-j*2.513,-10.431,0,2.324,5,j%2)
      cabinet(-19.754,-10.483,0,5.185,11,1)
      for(let i=0;i<4;i++)cabinet(-25.416,-1.451-2.407*i,H,2.309,5,i%2)
   })
   phase(function baseballDisplays(){
      merch(-2.377,-1.317,0,1);merch(-7.625,-1.157,0,0)
      merch(-17.856,-1.154,0,2);merch(-22.951,-1.198,0,3)
   })
   phase(function clubhouseRacks(){
      merch(-1.154,-8.924,H,1)
      for(let i=0;i<3;i++)kit(-.788,-3.512+.665*i,H,2+i)
      for(let i=0;i<4;i++){
         kit(-4.54,-7.031+i*.798,H,3+i)
         kit(-21.56+i*.881,-4.913,0,i)
      }
      if(fine)for(let i=0;i<5;i++)kit(-9.395+i*.917,-5.571,0,i+1)
   })
}
// 1 West. Four and seven structural bays, each carrying its own two
// arcade tiers. The last bay facing the park is the office entrance.
function lincoln(p){
   const {G,box:B,pill:P,ball,item:I,phase,low,fine}=p
   phase(function lincolnCore(){
      if(low)B(-17.967,16.978,-6.933,35.671,37.323,13.557,limestone,ashlar)
      else{
         B(-17.967,19.94425,-6.933,35.671,31.3905,13.557,limestone,ashlar)
         B(-17.958,1.167,-12.304,35.627,6.259,2.792,limestone,ashlar)
         B(-30.684,1.142,-5.529,10.221,6.304,10.751,limestone,ashlar)
      }
      B(-11.912,17.115,-14.192,23.372,36.917,1.061,limestone,bond)
      B(-12.01,17.14,-13.715,23.126,36.712,.919,limestone,bond)
      B(-12.418,17.221,-15.268,21.853,36.611,1.142,limestone,bond)
      B(-18.247,35.723,-7.741,34.59,.51,14.466,grate)
      plant(p,-21.119,35.925,-10.177,8.481,5.362,2.476)
      if(!low){
         for(let i=0;i<6;i++){
            B(-3.078-i*1.861,36.421,-11.462,1.578,1.063,1.017,steel,louver)
            P(-3.089-i*1.861,37.041,-11.462,.765,.162,.765,grate,metal)
         }
         for(let t of [-12.244,-4.634])B(-35.571,35.914,t,.256,1.517,1.367,stone,bond)
      }
   })
   function run(east,start,end){
      const n=east?4:7,w=east?14.724:35.806,d=w/n,j=east?0:6
      G(east?0:-w*.5,east?0:.014,east?-w*.5:0,east?H:0,()=>{
         if(!start){
            for(let [y,h,depth,c,t] of [
               [5.171,.409,.46,stone],[5.413,.113,.582,bone],
               [13.147,.105,.359,bone],[13.316,.202,.417,stone,cast],[13.46,.127,.489,bone],
               [17.859,.141,.411,bone,floral],[18.046,.197,.574,bone],[18.171,.061,.6,stone],
               [22.124,.119,.491,stone],[22.276,.168,.631,bone],
               [29.423,.168,.376,bone],[29.572,.093,.426,bone,cast],
               [33.314,.209,.671,stone,floral],[34.009,.281,.859,bone],[35.681,.087,.581,stone],
               [35.817,.269,.724,limestone],[36.032,.118,.868,graphite],[36.162,.17,.951,iron]
            ])if(!low||h>.12)stringcourse(p,w,y,h,depth,c,t,east?.005:-.006)
            bracket(p,w,33.657,n*4,.684,0x9e978d,bone)
            for(let i=0;i<=n;i++){
               const x=d*(i-n*.5)+(i===0?.169:i===n?-.169:0),edge=!i||i===n
               B(x,1.729,-.026,edge?.583:.63,6.666,.369,stone,quarry)
               B(x,-.106,-.023,edge?.675:.756,2.067,.469,0x897a6d,marble)
               B(x,9.269,-.049,.488,7.713,.356,limestone,quarry)
               B(x,25.694,-.031,.477,6.785,.337,bone,ashlar)
               if(!low){
                  capitals(p,x,11.192,.111,.672,.448,stone)
                  capitals(p,x,27.289,.127,.652,.342,limestone)
                  capitals(p,x,4.573,.129,.701,.506,limestone)
                  if(edge&&i===+(!east)*n){
                     P(x,18.895,.205,.237,1.026,.237,limestone,quarry)
                     ball(x,19.351,.216,.322,.397,.313,bone,floral)
                     B(x,18.474,.165,.435,.211,.451,sand,quarry)
                  }
               }
            }
         }
         for(let i=start;i<end;i++){
            const x=(i+.5-n*.5)*d,office=i===3&&east,west=!east&&!i
            const r=east?1.315:1.515,k=east?.693:.831,gap=east?1.149:1.372
            const h0=east?-.19:-.222-1.238*Math.pow(1-i/(n-1),2.41)
            if(office){
               shop(p,j,x,2.296,h0,3.758-h0,true,jet)
               I('lunette',x,3.538,-.086,2.306,1.145,1,iron,glass,j)
               reveal(p,x,3.538,2.342,3.72,stone,limestone)
               I('arch',x,3.538,.127,3.156,1.578,.312,limestone,cast)
               for(let s of S){
                  P(x+s*1.378,1.567,.154,.339,3.79,.339,limestone,quarry)
                  capitals(p,x+s*1.378,3.48,.169,.564,.324,sand)
                  P(x+s*1.378,.312,.152,.433,.871,.439,stone,quarry)
               }
               B(x,3.141,.057,2.259,.579,.241,iron,metal)
               p.sign(1,x,3.147,.196,1.827,.491)
               p.sign(3,x+1.509,1.749,.333,.212,.143)
            }else{
               const width=d-(east?.716:1.043)
               const shopFront=east||i>=2
               if(!shopFront||low)shop(p,j,x,width,h0,4.894-h0,east&&i===1||!east&&i===4,jet)
               if(shopFront)popWindow(p,east,i,x,width)
               B(x,4.736,.094,width+.09,.318,.292,iron,metal)
               if(!low){
                  for(let s of S){
                     const X=x+s*(width*.5+.098)
                     P(X,2.449+h0*.5,.122,.201,4.77-h0,.206,limestone,quarry)
                     P(X,.671+h0,.117,.304,1.466,.326,stone,marble)
                     capitals(p,X,4.571,.162,.311,.351,bone)
                  }
                  if(west)for(let k=0;k<9;k++)if(k!==4)B(x-1.658+k*.415,2.174+h0*.5,.071,.07,4.627-h0,.119,iron,metal)
               }
            }
            for(let t of S){
               const u=x+t*k,v=2*r*.5-.208
               sash(p,j,u,5.854,gap,3.119)
               sash(p,j,u,13.76,v,3.77,v*.5)
               sash(p,j,u,18.533,gap,3.191)
               sash(p,j,u,22.673,gap,2.611)
               sash(p,j,u,29.819,v,3.043,v*.5)
               if(!low){
                  reveal(p,u,17.53-v*.5,v,3.77-v*.5,limestone)
                  reveal(p,u,32.862-v*.5,v,3.043-v*.5,limestone)
                  capitals(p,u,8.967,.055,gap,.181,bone)
                  capitals(p,u,25.263,.036,gap,.153,bone)
                  if((i+t+(east?7:4))%4===1)ac(p,u,18.784,.096)
                  if(fine)B(u,21.768,.071,gap+.089,.116,.241,bone,cast)
               }
            }
            for(let [y,top,base] of [[9.929,12.847,5.592],[26.189,29.187,22.673]]){
               const q=top-r
               sash(p,j,x,y,2*r,top-y,r,1)
               reveal(p,x,q,2*r,q-base,limestone,bone)
               B(x,y-.492,-.039,2*r,.725,.286,limestone,ashlar)
               if(!low){
                  B(x,y-.465,.114,2*r-.234,.469,.047,sand,quarry)
                  I('arc',x,q,.138,2*r*1.111,r*1.112,.151,stone,cast)
                  if(fine){
                     for(let t of S)for(let a of [.292,.659,1.048,1.393]){
                        const u=x+t*r*1.068*sin(a),v=q+r*1.068*cos(a)
                        B(u,v,.186,.065,r*.145,.096,bone,quarry,0,0,-a*t)
                     }
                     P(x,y-2.311,.095,.152,2.715,.178,limestone,quarry)
                  }
               }
            }
            const count=east?3:4,step=(d-.529)/count
            for(let s=0;s<count;s++){
               const u=x+step*(s+.5-count*.5)
               p.face(u,34.826,-.066,step*.674,1.168,iron,glass,j)
               if(!low)B(u-step*.414,34.826,.022,.141,1.328,.265,bone,quarry)
            }
         }
      })
   }
   if(!low){phase(function pavingUnderfoot(){baseApron(p)});fanStore(p)}
   phase(function westArcade(){run(true,0,4)})
   phase(function fourteenthArcade(){run(false,0,3)})
   phase(function fourteenthUpper(){run(false,3,7)})
}
// Spingler. Ochre piers frame three loft bays and paired outer lights.
// Landings and reversing stairs are picked out in old white paint.
// Ground and visible mezzanine of the Spingler Building. The shopfronts
// share one reflected surface and two open rooms behind the historic piers.
function spinglerBay(p,x,i,d){
   const {G,box:B,pill:P,item:I,face:F,pane,sign:label,beam,low,fine}=p
   const main=i===2,entry=i===1,W=d-.809,half=W*.5,black=0x232425,panel=0x484643
   const enamel=0xbb211b,canvas=0xd3221a,cream=0xffdfa3
   G(x,0,0,0,()=>{
      // Steel lights and a low kick plate between the stone piers.
      const a=half-.049
      for(let s of S){
         B(s*a,1.963,-.02,.113,4.483,.168,black,metal)
         B(s*(a-.071),1.734,.009,.038,3.261,.067,tin,metal)
         B(s*(a+.011),6.379,-.029,.089,4.691,.121,iron,metal)
      }
      F(0,6.381,-.077,W-.079,4.676,bay,curtain,1)
      B(0,8.431,.061,W-.129,.204,.274,iron,metal)
      B(0,7.999,.037,W-.257,.086,.258,steel,metal)
      B(0,6.319,-.013,.116,4.289,.189,black,metal)
      for(const s of S)B(.994*s,6.463,-.018,.051,4.576,.113,black,metal)
      // The canvas rises behind the projecting valance. End returns
      // stay clear of the capitals. Side labels face passing walkers.
      if(!main){
         const color=i===3?enamel:canvas
         B(0,3.865,-.087,W-.021,.537,.214,black,metal)
         B(0,3.617,.795,W+.191,.064,1.462,color,cloth,0,.394)
         B(0,3.079,1.486,W+.174,.556,.061,color,cloth)
         B(0,2.796,1.471,W+.191,.037,.076,0x922921,metal)
         label(i===0?20:i===4?21:4,0,3.083,1.532,W-.081,.481)
         for(let s of S){
            const p=s*(half+.05)
            I('gusset',p,3.348,.817,.046,1.066,1.306,color,cloth)
            if(low)continue
            beam(p-s*.068,3.472,.224,p-s*.068,3.249,1.422,.052,.054,black,metal)
            label(4,p+s*.039,3.079,.859,1.072,.298,s*H)
            beam(p-s*.19,2.985,.153,p-s*.19,3.221,1.353,.034,.036,tin,metal)
         }
         if(!low){
            B(0,3.272,.819,W-.112,.057,.067,cream,lamp)
            B(0,3.298,.816,W-.048,.087,.061,steel,metal)
         }
      }
      if(main){
         // The arched office doorway opens a view to the lift enclosure.
         B(0,3.632,-.061,W-.127,1.042,.091,panel,metal)
         I('lunette',0,2.48,.047,3.414,1.696,1,indigo,glass,1)
         I('arch',0,2.477,.077,4.008,1.994,.245,stone,floral)
         I('arc',0,2.473,.147,3.517,1.755,.169,gilt,metal)
         for(let s of S){
            P(s*1.873,1.144,.078,.291,2.852,.303,limestone,quarry)
            B(s*1.867,.215,.089,.412,.602,.493,grate,marble)
            capitals(p,s*1.866,2.353,.135,.428,.316,bone)
            if(low)continue
            B(s*1.432,1.235,-.119,.431,2.522,.19,bronze,metal)
            B(s*1.434,1.397,.007,.164,1.323,.122,gilt,metal)
            B(s*1.432,1.395,.078,.122,1.165,.062,cream,lamp)
            for(let y of [.919,1.467,1.857])B(s*1.43,y,.116,.144,.035,.027,jet,metal)
            for(let i=1;i<=3;i++)beam(0,2.481,.147,1.673*s*sin(i*.412),2.479+1.673*cos(i*.412),.147,.028,.037,bronze)
         }
         B(0,2.492,.169,3.338,.386,.109,jet,metal)
         label(25,0,2.491,.238,2.994,.326)
      }
      if(low){
         F(0,1.555,-.053,W-.086,3.762,bay,retail,1)
         return
      }
      if(main||entry){
         const width=main?2.264:2.591,height=main?2.257:2.582,C=main?bronze:black
         B(0,.079,-.153,W-.129,.088,.932,steel,metal)
         B(0,.139,-.427,width*.963,.022,.687,grate,louver)
         for(const s of S){
            const X=width*.25*s
            B(X,.279,-.327,width*.482,.221,.091,C,metal)
            B(s*(width*.5+.038),height*.5,-.207,.131,height+.041,.408,C,metal)
            for(const q of S)B(X+(width*.25-.04)*q,height*.5,-.307,.052,height-.029,.063,C,metal)
            pane(X,height*.5,-.307,width*.482,height-.017)
            if(main){
               P(s*.183,1.174,-.213,.035,.727,.043,gilt,metal)
               for(const y of [.846,1.488])B(s*.185,y,-.253,.034,.033,.104,gilt,metal)
               continue
            }
            B(X,1.041,-.245,width*.469,.081,.064,tin,metal)
            B(X,1.389,-.259,width*.484,.207,.031,red,shopFit)
            label(4,X,1.392,-.232,.864,.167)
            pane((half+width*.5)*s*.5,1.422,-.034,half-width*.5-.057,2.687)
            B(s*1.667,.359,.015,.711,.683,.123,black,metal)
            B(s*1.691,2.198,.059,.482,.648,.101,red,metal)
            label(26,s*1.69,2.208,.119,.459,.156)
         }
         B(0,height+.059,-.17,width+.228,.151,.429,C,metal)
         if(entry){
            B(0,3.113,-.096,W-.074,.704,.201,black,metal)
            label(20,0,3.086,.027,3.495,.529)
         }
      }else{
         B(0,.194,-.048,W-.054,.579,.273,black,metal)
         B(0,.504,.017,W-.072,.049,.299,steel,metal)
         B(0,3.487,.016,W-.031,.241,.168,black,metal)
         for(let j=-1;j<=1;j++){
            const x=j*(W-.134)/3
            pane(x,1.935,-.041,(W-.181)/3,2.956)
            if(!fine)continue
            B(x,.819,-.017,1.249,.197,.014,red,shopFit)
            label(i===3?26:i===0?22:23,x,.817,.008,1.113,.176)
         }
         for(const s of S)B(s*W/6,1.987,.009,.053,3.012,.139,jet,metal)
      }
      if(!main){
         if(i===1||i===3)return
         const slot=i===0?20:i===4?23:i===3?22:4
         B(0,5.883,.069,3.541,2.376,.088,i===4?red:0xcc1816,shopFit)
         label(slot,0,6.193,.124,3.298,.672)
         for(let j=0;j<8;j++){
            const h=.341+.189*sin(i*5+j)
            B((j-3.5)*.386,5.152+h*.5,.142,.298,h,.028,[0xf3dab0,0xeeb846,0xf3ece2,0xb71814][j%4],shopFit,0,0,-.15)
         }
      }
   })
}
function westLobby(p){
   const {G,box:B,pill:P,sign:label}=p
   const panel=0xb2a391,wheat=0xdaa94b,black=0x25262a,amber=0xffedbe
   B(0,.02,-3.271,4.816,.116,6.389,0xcfc8b6,shopFit)
   B(0,3.433,-3.306,4.697,.189,6.329,0xeee5d6,shopFit)
   for(let s of S){
      B(s*2.194,1.937,-3.196,.231,4.871,6.381,black,shopFit)
      for(let j=0;j<5;j++){
         const z=-.764-j*1.212
         B(s*2.04,1.217,z,.061,2.19,1.17,j===2?wheat:panel,shopFit)
         B(s*2.04,2.743,z,.065,.743,1.17,j===4?panel:wheat,shopFit)
         B(s*1.926,3.047,z,.191,.028,.719,amber,lamp)
      }
      B(s*1.667,1.667,-6.008,.798,3.186,.178,wheat,shopFit)
      B(s*.535,1.264,-5.961,1.056,2.417,.151,tin,metal)
      B(s*1.139,1.271,-5.924,.148,2.458,.207,jet,metal)
   }
   B(0,2.908,-5.973,2.411,.861,.182,panel,shopFit)
   B(0,2.674,-5.845,2.409,.271,.171,black,metal)
   label(25,0,2.672,-5.741,2.146,.221)
   for(let i=0;i<4;i++)P(0,3.311,-.867-1.398*i,.231,.069,.231,amber,lamp)
   G(-.876,0,-3.319,.168,()=>{
      B(0,.606,0,1.905,1.063,.619,panel,metal)
      B(0,.672,.328,1.843,.826,.075,wheat,shopFit)
      B(0,.766,.382,1.383,.292,.077,black,metal)
      label(27,0,.765,.433,1.147,.225)
      B(0,1.169,0,2.089,.075,.736,limestone,marble)
      B(.312,1.36,.044,.058,.292,.066,steel,metal)
      B(.317,1.502,.054,.611,.331,.091,jet,metal)
      B(-.481,1.25,.211,.416,.071,.174,black,metal)
   })
}
function stationery(p,w){
   const {G,box:B,pill:P,sign:label,phase,fine}=p
   const enamel=0xc61226,coal=0x2c292b,sky=0x79a1ad,crimson=0x971726
   const colors=[0xd1c3ac,0x3d5586,0xa33b21,0xede7d3,0x596a72,0xd6c163]
   const bay=(f)=>G(0,0,-w*.5,H,f)
   function leaf(x,z,a,len,N,id){
      // Reams in the copy shop. Colored spines and office binders at
      // the north windows. The small shelf lips catch the ceiling light.
      G(x,0,z,a,()=>{
         B(0,1.351,-.137,len,2.542,.197,coal,shopFit)
         B(0,2.459,-.013,len+.017,.416,.156,enamel,shopFit)
         label(id,0,2.456,.083,len-.148,.361)
         for(const s of S)B(s*(len*.5-.03),1.196,.041,.069,2.219,.419,steel,metal)
         for(let j=0;j<4;j++){
            const y=.201+j*.517
            B(0,y,.058,len-.117,.061,.465,pearl,shopFit)
            if(fine)B(0,y+.018,.306,len-.143,.043,.025,j%2?enamel:steel,metal)
            for(let u=0;u<N;u++){
               const q=(u+.5-.5*N)*(len-.168)/N,line=colors[(j*3+u+id)%6]
               const h=.281+.067*sin(7*u+3*j+id)
               const width=(len-.21)/N-.031
               B(q,y+.039+h*.5,.114,width,h,.319,line,shopFit)
               if(fine)B(q,y+h*.531,.283,width*.732,.066,.024,u%3?white:enamel,shopFit)
            }
         }
      })
   }
   function copier(x,z,angle){
      G(x,0,z,angle,()=>{
         B(0,.189,0,.667,.231,.709,coal,metal)
         B(0,.651,0,.723,.824,.706,white,shopFit)
         for(let i=0;i<3;i++){
            B(0,.297+.174*i,.368,.693,.026,.034,grate,metal)
            B(0,.347+.174*i,.397,.245,.029,.058,steel,metal)
         }
         B(0,.906,.366,.632,.154,.049,coal,metal)
         B(0,1.091,.019,.798,.087,.731,pearl,shopFit)
         B(.042,1.19,-.059,.608,.125,.477,tin,metal,0,0,.128)
         B(-.247,1.156,.361,.291,.156,.051,blackInk,metal,0,-.407)
         B(-.247,1.169,.401,.241,.114,.023,sky,lamp,0,-.407)
         B(.501,.887,-.066,.316,.045,.414,coal,metal,0,0,.171)
      })
   }
   const blackInk=0x1c252b
   function workstation(x,z,angle,num){
      G(x,0,z,angle,()=>{
         B(0,.567,0,2.576,.976,.792,enamel,shopFit)
         B(0,1.064,.007,2.667,.082,.871,white,shopFit)
         B(0,.632,.413,2.399,.084,.047,white,shopFit)
         label(num,0,.819,.408,1.867,.352)
         for(const s of S){
            B(.601*s,1.267,.083,.077,.333,.082,blackInk,metal)
            B(.601*s,1.519,.014,.642,.392,.103,coal,metal,0,-.144)
            B(.601*s,1.529,.077,.593,.329,.023,sky,shopFit,0,-.144)
            label(num,.601*s,1.551,.122,.453,.121)
            B(.601*s,1.132,.311,.457,.043,.177,blackInk,metal)
         }
      })
   }
   phase(function lobby(){bay(()=>{
      westLobby(p)
      for(let j=0;j<20;j++){
         const x=(j-9.5)*w/20
         B(x,-.135,.481,w/20-.012,.307,.912,0x8d8b7a,tile)
         if(j%4===0)B(x,.028,.708,.304,.016,.164,0x695e4c,louver)
      }
   })})
   phase(function insidePrinting(){bay(()=>{
      for(const s of S){
         const x=s*7.338
         B(x,.002,-3.226,10.006,.144,6.517,0xaeaa9d,shopFit)
         B(x,3.831,-3.171,10.027,.173,6.631,0xb1ada6,shopFit)
         B(x,1.803,-6.331,10.125,4.372,.127,0x9b9692,shopFit)
         B(s*12.297,1.842,-3.202,.131,4.287,6.394,0xbdb9b1,shopFit)
         for(let u=0;u<4;u++)for(let j=0;j<4;j++){
            const X=x+2.462*(u-1.5),z=-.892-1.541*j
            B(X,3.708,z,1.783,.097,.239,steel,metal)
            B(X,3.642,z,1.68,.061,.182,(u+j)%3?0xffffdf:0xffe3a7,lamp)
         }
         B(x,3.201,-5.813,9.801,.633,.167,enamel,shopFit)
         label(s<0?24:23,x,3.193,-5.716,4.316,.543)
         P(x+2.097*s,1.92,-2.94,.252,3.855,.251,steel,metal)
      }
   })})
   phase(function paperStock(){bay(()=>{
      leaf(-9.334,-5.999,0,4.58,8,20)
      leaf(-4.49,-5.923,0,3.838,6,5)
      leaf(-11.786,-2.791,H,3.969,7,26)
      workstation(-8.515,-3.729,0,24)
      leaf(-2.611,-3.012,-H,4.629,7,24)
      copier(-7.668,-1.456,.211)
      copier(-9.147,-1.749,-.197)
      copier(-10.623,-1.425,.361)
   })})
   phase(function officeStock(){bay(()=>{
      leaf(9.022,-5.91,0,5.191,9,23)
      leaf(11.876,-2.851,-H,3.881,6,22)
      leaf(4.991,-1.756,-.032,3.469,6,23)
      workstation(9.169,-1.686,-.097,26)
      B(6.934,1.326,-3.996,4.661,2.29,.172,crimson,shopFit)
      label(4,6.922,1.897,-3.883,3.897,.772)
   })})
}
function spingler(p){
   const {G,box:B,pill:P,phase,low,fine}=p
   const w=24.824,d=w/5
   phase(function spinglerCore(){
      if(low)B(-11.945,18.119,-12.971,23.563,40.581,23.698,0x986547,bond)
      else{
         B(-11.945,21.017,-12.971,23.563,34.785,23.698,0x986547,bond)
         B(-15.067,1.201,-12.975,17.231,6.793,23.663,0x986547,bond)
      }
      B(-1.363,18.097,-.602,2.434,40.565,1.115,0xb58155,bond)
      B(-29.028,17.91,-10.714,11.011,40.781,9.352,mill,bond)
      B(-26.739,18.132,-19.957,6.143,40.509,9.713,mill,bond)
      B(-29.517,4.062,-20.294,10.074,13.521,8.896,brick,bond)
      B(-39.722,18.032,-18.435,10.491,40.512,2.417,mill,bond)
      B(-44.424,17.921,-21.048,19.263,40.645,7.473,brick,bond)
      if(low)B(-11.225,18.017,-18.554,22.05,40.861,12.497,0xd6a569,bond)
      else B(-11.225,21.062,-18.554,22.05,34.771,12.497,0xd6a569,bond)
      plant(p,-16.47,38.309,-12.919,14.858,4.71,3.533)
   })
   if(!low)stationery(p,w)
   phase(function spinglerPiers(){
      G(0,0,-w*.5,H,()=>{
         B(0,23.587,-.189,w-.054,28.568,.201,0xcb9655,bond)
         B(0,6.489,-.174,w-.042,5.231,.161,sand,ashlar)
         for(let [y,h,z,c,t] of [
            [8.994,.251,.658,stone,floral],[9.383,.279,1.053,bone],[9.628,.123,1.27,stone],
            [14.268,.223,.873,stone],[14.443,.182,.939,bone],[14.577,.111,.742,stone],
            [32.987,.412,.593,stone,floral],[33.236,.223,.823,bone],
            [36.404,.691,.531,sand,floral],[36.917,.238,.731,bone],[38.323,.154,.822,graphite]
         ])stringcourse(p,w,y,h,z,c,t)
         bracket(p,w,37.812,29,1.416,stone,bone)
         for(let j=0;j<=5;j++){
            const x=(j-2.5)*d+(j===0?.329:j===5?-.329:0)
            B(x,4.238,.025,.801,9.514,.455,limestone,ashlar)
            B(x,.244,.068,.938,1.264,.553,stone,marble)
            B(x,34.752,.039,.783,3.062,.411,bone,quarry)
            if(j>0&&j<5){
               B(x,23.668,-.001,.875,18.332,.241,0xd6a965,bond)
               capitals(p,x,30.191,.115,.887,.331,limestone)
               capitals(p,x,15.018,.094,.969,.361,bone)
            }
            if(!low)capitals(p,x,8.582,.152,.916,.494,limestone)
         }
         const ochre=0xb88547
         for(let i=0;i<5;i++){
            const x=(i-2)*d,end=i===0||i===4
            spinglerBay(p,x,i,d)
            for(let u of S){
               sash(p,1,x+u*.955,10.054,end?1.424:1.704,3.616)
               if(!low)B(x+u*1.911,11.892,-.018,.199,4.23,.264,stone,quarry)
            }
            for(let j=0;j<4;j++){
               const y=14.912+j*4.667
               if(end){
                  for(let t of S){
                     sash(p,1,x+t*.991,y+.264,1.49,3.513,j===3?.746:0)
                     if(j===3)reveal(p,x+t*.991,y+3.031,1.49,2.767,stone)
                  }
               }else{
                  const arch=j===3?1.864:0
                  sash(p,1,x,y+.161,3.736,3.483,arch,1)
                  if(arch)reveal(p,x,y+3.644-arch,3.736,1.611,limestone)
                  if(!low){
                     B(x,y-.184,-.001,3.977,.773,.302,stone,floral)
                     B(x,y-.133,.194,3.411,.438,.127,bone,floral)
                     B(x,y-.489,.104,3.952,.138,.336,bone,quarry)
                  }
               }
            }
            B(x,34.843,-.089,d-.312,3.181,.023,limestone,ashlar)
            sash(p,1,x,33.519,3.326,2.454,0,1)
            if(fine){
               for(let s of S)B(x+s*.959,36.469,.163,1.336,.489,.264,limestone,floral)
               if(i===4||i===0)ac(p,x+.984,19.866,.156,.962)
            }
         }
         p.sign(7,0,9.103,.342,4.008,.434)
      })
   })
   phase(function bridgeIron(){
      G(0,0,-w*.5,H,()=>{
         const paint=0xd7d3c6
         for(let n=0;n<=5;n++){
            const h=[9.031,14.454,19.121,23.788,28.455,33.122][n],d=n===0?5.423:4.667
            const x=1.457*(n%2?1:-1)
            B(0,h,.929,4.764,.155,1.401,pearl,metal)
            B(0,h+1.137,1.59,4.722,.076,.064,paint,metal)
            for(let j=0;j<=(low?5:24);j++){
               const u=4.613*(j/(low?5:24)-.5)
               B(u,h+.584,1.567,.035,1.096,.043,pearl,metal)
            }
            if(n===5)continue
            for(let z of [.592,1.319]){
               p.beam(x,h,z,-x,h+d,z,.143,.067,paint)
               if(!low)p.beam(x,h+.821,z,-x,h+d+.821,z,.049,.056,paint)
            }
            if(!low){
               for(let j=1;j<17;j++){
                  const u=x*(1-j/8.5),v=h+d*j/17
                  B(u,v,.964,.224,.052,.798,tin,metal)
                  if(fine&&j%2===1)B(u,v+.451,1.289,.036,.912,.042,pearl,metal)
               }
               for(let s of S){
                  B(s*2.317,h+.549,.886,.054,1.095,1.246,paint,metal)
                  p.beam(s*1.847,h-.976,.061,s*1.847,h-.096,1.511,.077,.066,pearl)
               }
            }
         }
         if(low)return
         for(let t of S)B(1.812+t*.241,34.413,.655,.038,9.183,.067,paint,metal)
         for(let i=0;i<25;i++)B(1.811,30.147+i*.351,.682,.522,.031,.049,pearl,metal)
      })
   })
}
// 15 Union Square West. Two 25 ft shop windows and the bank occupy
// the ground floor below the five cast-iron bays. Use the retail width
// here, not the spacing of the upper glass curtain wall.
function tiffanyStreet(p,w){
   const {G,box:B,pill:P,pane,sign:label,phase,fine,low}=p
   const slate=0x1c2229,edge=0x454c53,cobalt=0x124673
   const width=7.62,leaves=[
      [-w*.5+width*.5,width,8],[-w*.5+width*1.5,width,9],[width,w-width*2,10]
   ]
   for(let i=0;i<3;i++){
      const [x,a,key]=leaves[i],d=a*.5,bank=i===2,door=i===0?2.046:i===1?-1.93:-1.695
      const shade=i===1?cobalt:bank?0x26282d:0x141619
      G(x,0,0,0,()=>{
         B(0,5.639,.016,a-.028,1.058,.371,slate,metal)
         B(0,5.693,.224,a-.068,.896,.044,shade,shopFit)
         label(key,0,5.689,.264,bank?4.753:i===1?5.089:2.93,.829)
         B(0,5.191,.077,a-.076,.042,.361,edge,metal)
         if(low){
            distantWindows(p,a)
            return
         }
         B(0,.017,.031,a-.035,.346,.164,slate,metal)
         B(0,.205,.059,a-.041,.052,.191,steel,metal)
         for(let s of S)B(s*(d-.056),2.466,.057,.097,5.466,.221,slate,metal)
         B(0,4.947,.019,a-.073,.312,.173,slate,metal)
         B(0,4.759,.046,a-.074,.039,.175,steel,metal)
         B(0,4.671,-.315,a-.47,.071,.167,0xfff6e9,lamp)
         for(let sign of S){
            const first=door+sign*1.084,last=sign*(d-.094),u=(first+last)*.5,span=abs(first-last)
            const n=max(1,round(span/1.694)),step=span/n
            for(let j=0;j<n;j++){
               const q=u+(j+.5-n*.5)*step
               pane(q,2.47,-.053,step-.042,4.657)
               if(!bank&&fine){
                  B(q,.494,-.086,step-.112,.413,.021,shade,shopFit)
                  label(i?29:28,q,.508,-.066,step-.132,.228)
               }
               if(bank)for(let h of [.988,1.141])B(q,h,-.016,step-.044,h<1?.083:.026,.013,pearl,metal)
               if(j!==0){
                  B(q-step*.5,2.416,.027,.067,4.884,.169,slate,metal)
                  B(q-step*.5,2.418,.121,.025,4.53,.023,tin,metal)
               }
            }
            const t=door+sign*1.053,centre=door+.502*sign
            B(t,2.516,.011,.137,5.351,.212,edge,metal)
            B(t,1.371,-.212,.124,2.789,.257,slate,metal)
            B(centre,.184,-.221,.973,.163,.158,edge,metal)
            B(centre,2.563,-.259,.985,.112,.149,slate,metal)
            B(centre,1.241,-.141,.941,.062,.063,tin,metal)
            B(door+.043*sign,1.399,-.206,.062,2.342,.139,slate,metal)
            P(door+.228*sign,1.321,-.069,.043,.851,.043,silver,metal)
            for(let h of [1.019,1.523])B(door+.228*sign,h,-.144,.048,.036,.186,steel,metal)
            pane(centre,1.343,-.255,.959,2.473)
         }
         B(door,.05,-.161,2.176,.148,.844,edge,metal)
         B(door,2.698,-.116,2.189,.19,.474,slate,metal)
         B(door,2.632,.152,2.079,.028,.067,amberShop,lamp)
         B(door,3.144,-.082,1.965,.729,.109,shade,shopFit)
         label(bank?30:key,door,3.133,-.012,1.901,.56)
         pane(door,4.169,-.133,2.003,1.25)
      })
   }
   if(low)return
   for(let j=0;j<18;j++){
      const x=(j-8.5)*w/18
      B(x,-.107,.608,w/18-.025,.247,1.283,j%3===1?0x83807a:0x8f8985,tile)
   }
   phase(function southShop(){G(leaves[0][0],0,0,0,()=>shoeStore(p,false))})
   phase(function northShop(){G(leaves[1][0],0,0,0,()=>shoeStore(p,true))})
   phase(function branch(){G(leaves[2][0],0,0,0,()=>banking(p,leaves[2][1]))})
   function distantWindows(p,a){
      const w=a*.25
      for(let i=0;i<4;i++){
         const x=(i-1.5)*w
         p.face(x,2.368,-.013,w-.047,5.484,bay,retail,2)
         B(x-w*.5,2.361,.03,.074,5.488,.167,slate,metal)
      }
   }
}
const amberShop=0xffedbd
function shoeStore(p,sport){
   const {G,box:B,pill:P,item:I,sign:label,fine}=p
   const navy=sport?0x153859:0x202125,accent=sport?0x45a6c5:0xc83528,back=sport?0xe6e4d7:0xab7355
   const dye=sport?[0xedece8,0x315075,0xb7c6c5,0xdd6f42,0x313136]:[0x23262d,0x933329,0xc2a379,0x315b73,0xe2e4df]
   const cream=0xf4ebd6,wood=0xb58765,base=sport?0xa8a7a4:wood,key=sport?9:8
   B(0,-.014,-3.476,7.566,.199,6.857,base,board)
   B(0,4.613,-3.487,7.598,.17,6.927,navy,shopFit)
   B(0,2.148,-6.969,7.604,4.963,.13,back,shopFit)
   for(let s of S){
      B(3.756*s,2.193,-3.481,.088,5.062,6.886,back,shopFit)
      B(3.664*s,3.569,-3.521,.093,.927,6.773,navy,shopFit)
      label(key,3.601*s,3.573,-4.156,sport?3.511:2.697,.763,-s*H)
   }
   B(0,3.516,-6.846,7.498,.918,.13,navy,shopFit)
   label(key,0,3.522,-6.766,sport?4.12:2.659,.847)
   for(let i=0;i<4;i++){
      const z=-1.28-i*1.545
      B(0,4.287,z,7.487,.092,.078,jet,metal)
      for(let j=-1;j<=1;j++){
         B(2.407*j,4.161,z,1.861,.089,.142,sport?0xf1ffff:amberShop,lamp)
         if(fine)P(2.407*j-.241,4.043,z+.021,.144,.213,.143,jet,metal,0,.361)
      }
   }
   function shoe(x,y,z,a,j,s=1){
      G(x,y,z,a,()=>{
         const tint=dye[j%dye.length]
         B(0,.018*s,0,.313*s,.036*s,.115*s,cream,shopFit)
         I('trainer',0,.041*s,0,.317*s,.248*s,.115*s,tint,shopFit)
         if(!fine)return
         B(-.114*s,.136*s,0,.049*s,.009*s,.087*s,navy,cloth)
         B(-.019*s,.128*s,.011*s,.065*s,.019*s,.089*s,tint,cloth,0,0,-.471)
         for(let t=0;t<3;t++)B((.009+.024*t)*s,(.145-.014*t)*s,.003*s,.011*s,.009*s,.086*s,cream,shopFit,0,0,-.44)
      })
   }
   function boots(x,z,a,index){
      G(x,0,z,a,()=>{
         B(0,1.579,0,3.025,2.941,.161,navy,shopFit)
         for(let j=0;j<5;j++){
            const y=.694+.477*j
            B(0,y,.168,2.926,.046,.307,base,board)
            B(0,y-.048,.242,2.855,.021,.061,sport?0xcbe8fe:amberShop,lamp)
            for(let n=0;n<5;n++){
               const t=(n-2)*.553,jacket=dye[(n+index*2+j)%5]
               if(j===1||j===3){
                  B(t,y+.091,.129,.382,.132,.214,jacket,shopFit)
                  B(t,y+.173,.138,.398,.034,.238,cream,shopFit)
                  B(t+.073,y+.113,.246,.125,.041,.022,slatePaper,metal)
               }else if(!n||!fine)B(t,y+.123,.139,.348,.183,.192,jacket,shopFit)
               else shoe(t,y+.027,.174,n*.149-.314,j*7+n+index,1.085)
            }
         }
      })
   }
   const slatePaper=0x495259
   boots(0,-6.603,0,0)
   boots((sport?1:-1)*3.461,-4.14,sport?-H:H,1)
   // The side wall opposite the door is the first thing visible from
   // the park. Continue the illuminated shoe wall around the corner.
   boots((sport?-1:1)*3.368,-2.307,sport?H:-H,2)
   for(let s of S){
      const x=(sport?-1:1)*3.443
      G(x,0,-4.838+s*.598,sport?H:-H,()=>{
         B(0,1.867,0,1.071,2.877,.087,navy,shopFit)
         B(0,1.865,.061,.987,2.663,.036,accent,shopFit)
         label(sport?9:8,0,2.683,.101,.847,.263)
         for(let j=0;j<3;j++){
            const y=.841+j*.656
            B(0,y,.161,.741,.057,.205,base,board)
            shoe(.017,y+.043,.181,-s*.209,j+4,1.287)
         }
      })
   }
   const X=(sport?-1:1)*1.827
   G(X,0,-.831,0,()=>{
      B(0,.114,.033,1.902,.039,.772,navy,cloth)
      for(let t of S){
         B(t*.83,.094,-.159,.316,.087,.427,iron,metal)
         for(let b of S)B(t*.834,.806,-.173+b*.166,.051,1.422,.044,steel,metal)
         B(t*.833,1.492,-.173,.075,.104,.414,steel,metal)
         B(t*.833,.883,-.17,.036,.301,.396,accent,shopFit)
      }
   })
   G(sport?.919:-.937,0,-4.225,sport?-.21:.211,()=>{
      B(0,.648,0,2.243,1.093,.716,navy,board)
      B(0,1.213,0,2.361,.066,.831,back,shopFit)
      label(key,0,.731,.376,1.706,.461)
      B(.578,1.423,-.057,.053,.294,.053,graphite,metal)
      B(.573,1.56,-.049,.467,.331,.071,iron,metal)
      for(let n=0;n<3;n++)B(-.616+n*.019,1.312+.143*n,.08,.382,.132,.247,dye[n],shopFit,.084*n)
   })
   const centre=sport?1.233:-1.222
   // Separate skate decks, hardware and trainers stand in the window.
   G(centre,0,-1.242,0,()=>{
      B(0,.326,0,4.117,.496,.806,navy,shopFit)
      B(0,.62,0,4.187,.103,.851,base,board)
      B(0,.539,.413,3.951,.036,.039,accent,shopFit)
      for(let j=-2;j<=2;j++){
         const X=j*.751,h=.322+.173*cos(j*1.69)
         B(X,h*.5+.667,-.018,.613,h,.571,j%2?navy:accent,shopFit)
         shoe(X,h+.669,.031,.151*j-.206,j+8,1.103)
         if(fine)shoe(X+.016,h+.668,-.157,.369*j-.337,j+8,1.102)
         if(sport){
            const Y=1.965+.308*cos(j*1.231)
            B(X,(Y+.691)*.5,-.443,.036,Y-.592,.048,steel,metal)
            B(X,Y,-.387,.546,.033,.312,pearl,metal)
            shoe(X,Y+.018,-.326,.1*j,j+2,1.202)
            B(X,Y-.056,-.325,.443,.058,.229,accent,shopFit)
         }else{
            const Y=2.034+.162*cos(j*2.357)
            B(X,2.812,-.443,.026,1.668,.028,jet,metal)
            I('board',X,Y,-.379,1.055,1.108,.041,dye[j+2],shopFit,0,0,.089*j)
            label(8,X,Y,-.339,.261,.084)
            for(const sign of S){
               const dx=X-sign*.032*j,dy=Y+sign*.371
               B(dx,dy,-.334,.204,.061,.047,steel,metal)
               for(const side of S)P(dx+.107*side,dy,-.297,.069,.039,.069,cream,shopFit,0,0,H)
            }
         }
      }
      B(.013,3.05,-.367,3.624,.684,.092,navy,shopFit)
      label(sport?29:28,0,3.048,-.307,3.426,.59)
      B(.013,3.428,-.359,3.641,.076,.121,accent,shopFit)
      for(let s of S)B(s*1.438,3.984,-.363,.023,1.097,.022,tin,metal)
   })
   if(!sport){
      for(let i=0;i<8;i++)for(let j=0;j<2;j++){
         const X=-3.38+i*.531
         B(X,.12,-1.843-j*.456,.53,.041,.451,(i+j)%2?jet:cream,board)
      }
   }
}
function banking(p,w){
   const {G,box:B,pill:P,sign:label,fine}=p
   const steelBlue=0x546576,desk=0xa49486,ash=0xe3ddd0
   B(0,-.021,-5.581,w-.011,.217,11.138,ash,tile)
   B(0,4.736,-5.575,w-.027,.198,11.154,pearl,shopFit)
   B(-w*.5+.103,2.16,-5.49,.12,4.962,11.088,ash,shopFit)
   B(.028,2.183,-11.089,w-.063,4.941,.134,steelBlue,shopFit)
   B(-w*.5+.197,3.467,-5.517,.193,1.014,7.272,red,shopFit)
   label(10,-w*.5+.301,3.462,-4.911,4.912,.867,H)
   for(let j=0;j<5;j++){
      const z=-1.148-j*2.112
      for(let x of [-2.483,0,2.483]){
         B(x,4.537,z,1.901,.157,.473,steel,metal)
         B(x,4.439,z,1.754,.072,.379,0xfef3da,lamp)
      }
   }
   // Piers carry the arcades above the branch.
   for(let z of [-3.271,-8.337]){
      P(2.431,2.331,z,.311,4.667,.312,pearl,metal)
      P(2.43,.421,z,.363,.722,.357,steel,metal)
   }
   function atm(x,z,i){
      G(x,0,z,-.149,()=>{
         B(0,1.314,0,1.064,2.398,.711,steelBlue,shopFit)
         B(0,1.41,.379,.921,2.152,.143,ash,shopFit)
         B(0,1.964,.446,.911,.225,.055,red,shopFit)
         label(31,0,1.96,.487,.818,.19)
         B(0,1.541,.494,.639,.461,.127,jet,metal,0,-.163)
         B(0,1.557,.566,.533,.349,.027,i?0x9ccad2:0x4785a7,lamp,0,-.163)
         B(0,1.058,.589,.75,.111,.321,steel,metal)
         B(.129,1.12,.591,.265,.037,.189,iron,metal)
         B(0,.738,.473,.429,.061,.059,jet,metal)
         if(fine)for(let j=0;j<4;j++)B(-.369,1.392+.083*j,.494,.051,.029,.069,j===0?red:steel,metal)
      })
   }
   atm(.219,-2.835,1);atm(1.546,-2.689,0)
   for(let j=0;j<3;j++){
      const z=-5.011-2.168*j
      B(-1.588,.45,z,1.916,.76,1.06,desk,board)
      B(-1.596,.883,z,2.113,.111,1.171,white,shopFit)
      B(-1.696,1.15,z,.048,.481,.055,jet,metal)
      B(-1.69,1.411,z,.593,.357,.066,iron,metal,0,-.087)
      B(-.235,.571,z,.677,.39,.653,steelBlue,cloth)
      P(-.234,.335,z,.079,.473,.079,tin,metal)
      P(-.234,.119,z,.587,.047,.566,steel,metal)
      B(.053,.882,z,.157,.62,.688,steelBlue,cloth)
   }
   B(1.292,2.539,-10.896,3.72,.841,.099,graphite,shopFit)
   label(10,1.292,2.54,-10.836,3.417,.773)
}
function fifteenth(p,w){
   const {k,G,box:B,pill:P,sign:label,phase,pane,face:F,low,fine}=p
   const [,X,Z,a]=plots[2],c=cos(a),s=sin(a)
   const street=t=>k.height(X-c*(t+25.267)-s*w,Z+s*(t+25.267)-c*w)-14.264
   const edge=0x293340,black=0x161b27,glassEdge=0x748184,buff=0xc2ad92
   const dx=5.61,yTop=5.328
   // A single jamb between bays. The former pair of end posts sat
   // within a fraction of a millimetre of one another at each return.
   for(let i=0;i<=9;i++){
      if(i===0||i===7)continue
      const x=(i-4.5)*dx,y=street(x)
      B(x,(5.38+y)*.5,.021,.156,6.018-y,.192,black,metal)
      B(x,(4.781+y)*.5,.141,.043,5.271-y,.076,glassEdge,metal)
   }
   B(0,5.821,.013,50.516,1.095,.338,jet,metal)
   label(10,-20.769,5.872,.211,4.064,.782)
   if(low)label(11,14.295,5.788,.211,4.813,.664)
   const X0=14.025
   for(let i=0;i<9;i++){
      const x=(i-4)*dx,y=street(x),h=yTop-y
      if(low){
         F(x,y+.472*h,-.067,5.508,h+.417,bay,retail,7)
         continue
      }
      if(i===6||i===7)continue
      B(x,y+.056,-.012,5.527,.802,.19,grate,metal)
      if(i===8){
         B(x,1.211,-.209,5.474,8.232,.156,grate,louver)
         B(x,y+1.828,-.054,2.863,4.034,.141,black,metal)
         for(let j=0;j<19;j++)B(x,y+.229+.17*j,.037,2.315,.057,.099,steel,metal)
         B(x,y+3.842,.027,2.731,.095,.121,0xd4bb91,lamp)
         continue
      }
      for(let j=-1;j<=1;j++){
         const X=x+j*1.807
         if(i<2)pane(X,y+.53*h,-.034,1.748,h-.158)
         else F(X,y+.526*h,-.053,1.764,h-.129,0x304252,curtain,7)
         if(j> -1)B(X-.907,y+.53*h,.007,.066,h-.044,.133,edge,metal)
         if(i<2)for(let m of [.978,1.13])B(X,m,.029,1.728,m<1?.062:.021,.012,pearl,metal)
         if(i>=2&&fine){
            B(X,y+.617,.021,1.759,.173,.093,steel,metal)
            B(X,y+.529,.027,1.739,.036,.068,tin,metal)
         }
      }
      B(x,y+3.362,.057,5.416,.077,.146,black,metal)
   }
   if(low)return
   phase(function lobbyAndCanopy(){G(X0,street(X0),0,0,()=>{
      const iron=0x292b2d,walnut=0x533021,ochre=0xad8454
      const cylinder=(...v)=>p.item('drum',...v.slice(0,8),-1,...v.slice(8))
      B(0,2.173,-5.419,11.106,6.833,.203,walnut,board)
      for(let sign of S){
         B(sign*5.471,2.418,-2.67,.173,7.023,5.473,walnut,board)
         B(sign*4.111,.146,-.013,2.862,.993,.204,iron,metal)
         pane(sign*4.141,3.196,-.074,2.721,5.436)
         B(sign*4.157,3.56,.019,2.695,.071,.129,grate,metal)
         B(sign*2.751,2.782,.034,.165,6.869,.233,edge,metal)
         B(sign*1.569,1.581,-.143,.117,3.477,.136,tin,metal)
         pane(sign*2.113,1.491,-.152,.987,2.943)
         P(sign*2.351,1.197,-.047,.044,.751,.044,steel,metal)
         if(fine)for(const y of [.897,1.458])B(sign*2.353,y,-.091,.039,.047,.151,steel,metal)
         // Solid wood circular panels behind the concierge desk.
         cylinder(sign*2.719,1.651,-5.124,2.563,.314,2.555,ochre,board,0,H)
         cylinder(sign*2.717,1.657,-4.927,2.024,.157,2.035,walnut,board,0,H)
         for(let j=0;j<10;j++){
            const t=tau*j/10
            P(sign*2.713+sin(t)*1.123,1.657+cos(t)*1.123,-4.934,.091,.047,.092,gilt,metal,0,H)
         }
         B(sign*4.833,2.136,-4.983,.216,.743,.281,amberShop,lamp)
      }
      B(0,-.039,-2.581,11.104,.221,5.327,0xbfac93,marble)
      B(0,4.926,-2.668,11.137,.194,5.523,0xc7b699,shopFit)
      B(0,5.516,-.027,11.103,1.217,.181,edge,metal)
      B(0,4.027,-.093,5.348,1.779,.078,black,metal)
      label(11,0,4.379,.061,5.11,.684)
      B(0,3.228,1.112,6.23,.251,2.394,iron,metal)
      for(let j=-3;j<=3;j++)for(let t=0;t<3;t++){
         B(j*.856,3.079,.347+.721*t,.794,.059,.679,0xf9e8cd,lamp)
      }
      B(0,3.198,2.314,6.291,.31,.105,glassEdge,metal)
      for(let sign of S)B(3.112*sign,3.214,1.106,.119,.287,2.385,glassEdge,metal)
      // Three static wings behind a segmented revolving-door drum.
      B(0,.172,-.287,5.314,.198,.91,stone,marble)
      G(-.142,0,-1.07,0,()=>{
         cylinder(0,.328,0,2.501,.103,2.501,iron,metal)
         cylinder(0,2.898,0,2.587,.237,2.596,iron,metal)
         cylinder(0,2.794,0,2.313,.062,2.312,amberShop,lamp)
         P(0,1.53,0,.116,2.556,.118,glassEdge,metal)
         for(let n=0;n<3;n++)G(0,0,0,.161+n*tau/3,()=>{
            G(0,0,.613,H,()=>pane(0,1.531,0,1.117,2.323))
            B(0,1.153,.62,.073,.081,1.103,glassEdge,metal)
            P(0,1.537,1.146,.053,2.337,.053,silver,metal)
         })
         for(let sign of S)for(let j=-2;j<=2;j++)G(0,0,0,sign*H+.317*j,()=>{
            pane(0,1.547,1.224,.398,2.489)
            if(j%2===0)P(.182,1.519,1.218,.029,2.431,.031,tin,metal)
         })
      })
      B(.104,.639,-3.989,2.902,1.117,.708,walnut,cloth)
      B(.105,1.239,-3.972,3.041,.107,.782,buff,marble)
      // The building's carved vault-door panels flank a dark concierge
      // desk. Narrow bronze seams, upholstered panels and an inset floor.
      for(let s of S)G(s*2.716,1.656,-4.759,0,()=>{
         P(0,0,.041,.321,.126,.318,bronze,metal,0,H)
         P(0,0,.111,.174,.063,.173,gilt,metal,0,H)
         for(let j=0;j<7;j++){
            const a=tau*j/7
            B(sin(a)*.376,cos(a)*.376,0,.037,.672,.071,ochre,metal,0,0,-a)
            P(sin(a)*.733,cos(a)*.733,.026,.093,.163,.094,gilt,metal,0,H)
         }
         B(s*.793,.013,-.054,.113,1.676,.078,buff,board)
      })
      for(let i=0;i<16;i++)B((i-7.5)*.17,.647,-3.622,.013,.912,.042,iron,board)
      cylinder(0,.103,-2.808,2.316,.046,1.114,0x312b25,marble)
      cylinder(0,.139,-2.808,2.032,.039,.932,0xb89469,marble)
      cylinder(0,.157,-2.811,1.898,.036,.814,0x312b25,marble)
      P(-.79,1.456,-3.931,.175,.339,.171,white,marble)
      for(let i=0;i<7;i++){
         const x=-.791+sin(5*i)*.159,z=-3.948+cos(5*i)*.149,y=1.734+.233*sin(i*1.33)**2
         p.rod(-.79,1.517,-3.931,x,y,z,.009,0x4f6732,shopFit)
         p.ball(x,y,z,.112,.116,.126,i%3?0xd3a766:0xeddfc9,shopFit)
      }
      for(const x of [.182,.852])B(x,1.469,-3.978,.496,.271,.054,iron,metal)
      for(let i=-3;i<=3;i++)P(i*1.461,4.782,-2.409,.207,.069,.216,amberShop,lamp)
      const garden=window.CityBotanical?.(k,{name:'Tiffany • vestibule planters',seed:701093})
      for(let sign of S){
         const x=sign*2.701,y=street(X0+x)-street(X0)
         B(x,y+.424,.247,.569,.861,.517,glassEdge,metal)
         B(x,y+.854,.241,.607,.093,.557,tin,metal)
         B(x,y+.903,.241,.537,.022,.481,walnut,board)
         garden?.add(2,x,y+.879,.246,.731,.824,0x658048,{aspect:.883})
         G(sign*3.717,0,-2.914,-sign*.841,()=>{
            B(0,.313,0,1.07,.402,.877,0xe3d6bf,cloth)
            B(0,.741,-.312,1.143,.633,.331,0xddccb3,cloth,0,-.143)
            for(const side of S)B(side*.475,.593,.008,.219,.396,.871,0xe4d8c7,cloth)
         })
      }
      garden?.flush()
   })})
}
// 15 West. Alternating deep and hairline floor bands retain the
// 19th-century bay rhythm under an all-glass outer envelope. The measured
// tier stack steps from the 30 m podium to the two overhanging duplexes.
function tiffany(p){
   const {G,box:B,face:F,item:I,phase,low,fine}=p
   const w=23.839,h=29.955,ink=0x161b27,frame=0x28313d
   function panels(key,width,y0,y1,n,wide=false){
      const step=width/n,height=y1-y0
      B(0,(y0+y1)*.5,-.173,width-.035,height,.214,ink,metal)
      for(let i=0;i<n;i++){
         const x=step*(i+.5-n*.5)
         if(low){
            F(x,y0+height*.5,.013,step-.058,height-.121,bay,curtain,key)
         }else{
            for(let j=0;j<3;j++){
               const width=(j===1?.226:.383)*step
               const u=x+(j-1)*.308*step
               F(u,y0+height*.5,.013,width-.021,height-.08,j===1?bay:blue,curtain,key)
               if(!wide&&j!==1)B(u,y0+height*.5,.052,.027,height,.073,frame,metal)
            }
            for(let s of S)B(x+s*.116*step,y0+height*.5,.069,.079,height,.082,ink,metal)
            for(let v of [.295,.703])B(x,y0+height*v,.071,.239*step,.061,.087,ink,metal)
         }
         B(x-step*.5,y0+height*.5,.032,low?.049:.038,height,.136,ink,metal)
      }
   }
   phase(function facingPark(){
      if(low)B(-9.632,13.371,-11.934,18.969,32.489,23.481,ink,metal)
      else{
         B(-9.632,17.41425,-11.934,18.969,24.4025,23.481,ink,metal)
         B(-13.223,1.297,-9.162,11.742,7.965,17.842,ink,metal)
      }
      B(-25.313,13.474,-16.646,12.556,32.521,14.153,graphite,metal)
      if(low)B(-41.179,13.62,-15.727,19.079,32.548,15.672,graphite,bond)
      else{
         B(-41.179,17.653,-15.727,19.079,24.482,15.672,graphite,bond)
         B(-41.155,1.153,-12.737,19.045,8.443,9.653,graphite,bond)
      }
      B(-42.758,2.137,-3.921,20.413,8.877,7.914,mill,bond)
      B(-26.274,1.988,-4.704,16.981,8.872,9.701,ink,metal)
      B(-51.031,13.096,-14.913,1.327,32.761,14.694,mill,bond)
      B(-23.513,29.631,-16.742,47.011,.61,13.987,grate,metal)
      B(-9.501,29.588,-5.431,18.914,.707,10.672,iron,metal)
      G(0,0,-w*.5,H,()=>{
         const bayW=w/5

         for(let i=0;i<4;i++){
            const a=6.167+5.899*i,b=a+5.909
            panels(2,w,a,b,5)
            const major=i!==2
            B(0,b+.015,.144,w,major?.692:.098,major?.513:.071,ink,metal)
            if(!low&&major)B(0,b-.212,.391,w-.188,.043,.116,frame,metal)
            if(i<2){
               // Cast-iron colonnade read through smoked glazing.
               for(let j=0;j<5;j++){
                  const x=(j-2)*bayW
                  I('arc',x,b-2.238,.046,bayW*.871,1.996,.053,0x2b3843,metal)
                  for(let s of S)B(x+s*bayW*.426,a+1.842,.026,.084,3.812,.098,0x29323e,metal)
               }
            }
         }
         for(let s of S)B(s*(w*.5-.134),14.47,.097,.246,31.127,.413,graphite,metal)
      })
   })
   phase(function shopWindows(){G(0,0,-w*.5,H,()=>tiffanyStreet(p,w))})
   phase(function facingFifteenth(){
      G(-25.267,.014,-w,PI,()=>{

         for(let i=0;i<4;i++){
            const a=6.195+5.899*i,b=a+5.877
            panels(7,50.513,a,b,9)
            B(0,b,.101,50.494,i===2?.116:.57,i===2?.084:.364,ink,metal)
         }
      })
   })
   phase(function sideEntrance(){G(-25.267,.014,-w,PI,()=>fifteenth(p,w))})
   function prism(x0,z0,x1,z1,y0,y1,count,south=false,balcony=false,baseOnly=false){
      const w=z1-z0,len=x1-x0,x=(x1+x0)*.5,z=(z1+z0)*.5
      const floor=(y1-y0)/count
      B(x,(y1+y0)*.5,z,len-.196,y1-y0-.084,w-.191,graphite,metal)
      B(x,y1,z,len+.287,.549,w+.286,ink,metal)
      if(baseOnly)return
      function section(a){
         const east=a===H,span=east?w:len
         G(east?x1:x,east?0:a===0?.027:.019,east?z:a===0?z1:z0,a,()=>{
            for(let j=0;j<count;j++){
               panels(east?2:a===0?6:7,span,y0+floor*j,y0+floor*(j+1),max(1,round(span/4.766)),true)
               if(j)B(0,y0+floor*j,.069,span,.089,.099,graphite,metal)
            }
            for(let s of S)B(s*(span*.5-.098),(y1+y0)*.5,.069,.176,y1-y0,.239,iron,metal)
            if(balcony){
               B(0,y0+.032,.497,span+.473,.637,1.735,ink,metal)
               B(0,y0+1.129,1.227,span+.176,.887,.063,steel,metal)
               F(0,y0+1.144,1.269,span+.161,.787,blue,curtain,east?2:7)
               if(!low)for(let j=0;j<ceil(span/1.512);j++)
                  B(-span*.5+j*1.512,y0+1.096,1.269,.036,1.161,.101,silver,metal)
            }
         })
      }
      section(H);section(PI);if(south)section(0)
   }
   phase(function terraces(){
      prism(-15.161,-20.942,.002,-10.452,29.978,37.284,2,false,true)
      prism(-19.125,-10.452,-3.131,-.083,30,37.314,2,true)
      prism(-31.518,-23.801,-15.281,-9.601,30,37.265,2,false,false,true)
      prism(-50.383,-23.781,-47.099,-12.88,30,37.252,2,false,false,true)
      prism(-46.993,-18.843,-31.602,-12.761,30,37.258,2,false,false,true)
      prism(-31.587,-20.913,-3.101,-10.469,37.294,45.392,2,false,true)
      prism(-19.107,-10.463,-6.853,-.018,37.289,45.385,2,true)
      prism(-22.689,-17.633,-6.861,-.063,45.368,52.911,2,true,true)
      prism(-31.525,-16.396,-22.718,-9.573,45.346,52.889,2,false,false,true)
      plant(p,-22.021,53.032,-12.989,18.782,6.734,4.217)
      plant(p,-18.374,57.188,-11.448,6.873,3.635,2.376)
      if(!low)for(let j=0;j<11;j++){
         let z=-.754-j*.79
         B(-1.342,30.634,z,1.213,.843,.672,grate,metal)
         for(let t of S)p.ball(-1.381+t*.331,31.03+.643*abs(sin(j*.756)),z,.981,1.086,.968,j%2?0x476532:0x365028)
      }
   })
}
// Rookie USA occupied the corner across 15th. Fit the two-story
// office entrance, seven 15th Street retail bays and the service end
// individually to the pavement as the cross street descends.
function nineteenBay(p,east,i,x,w){
   const {G,k,box:B,sign:label,face:F,pill:P,pane,low,fine}=p
   const office=east&&i===2,service=!east&&i<2,entry=office||(east?i===1:i===2)
   const edge=w*.5,frame=0x454b52,black=0x191b1d,azure=0x143d77,granite=0x24262a
   G(x,0,0,0,()=>{
      const m=k.frame().elements
      const floor=k.height(m[12]+m[8],m[14]+m[10])-m[13],h=3.611-floor,mid=floor+h*.5
      const outer=office?granite:service?slate19:azure
      B(0,4.134,.011,w-.044,1.044,.299,outer,metal)
      B(0,4.598,.087,w-.033,.129,.183,jet,metal)
      B(0,3.632,.046,w-.029,.108,.242,iron,metal)
      if(office)label(12,0,4.133,.184,w-.236,.739)
      else if(!service&&((east&&!entry)||(!east&&(i===2||i===5||i===8))))label(13,0,4.125,.184,w-.674,.853)
      if(low){
         F(0,mid,-.043,w-.069,h,bay,retail,east?3:8)
         return
      }
      if(service){
         B(0,mid,-.124,w-.084,h+.417,.138,slate19,louver)
         if(i===0){
            B(0,floor+1.284,-.023,w-.771,2.548,.152,graphite,metal)
            for(const s of S){
               B(s*.731,floor+1.264,.081,1.418,2.444,.063,steel,metal)
               P(s*.193,floor+1.079,.188,.037,.462,.036,silver,metal)
            }
            label(55,.776,floor+1.757,.123,.721,.229)
         }else{
            for(let n=0;n<17;n++)B(0,floor+.229+n*.211,.016,w-.196,.057,.128,steel,metal)
            B(0,3.091,.034,2.433,.104,.107,amberShop,lamp)
         }
         return
      }
      for(const s of S){
         B(s*(edge-.073),mid,-.012,.111,h+.066,.182,frame,metal)
         B(s*(edge-.148),mid,.098,.028,h-.061,.067,tin,metal)
      }
      if(entry){
         const width=office?2.43:2.853,d=width*.5
         B(0,floor+.043,-.084,w-.133,.141,.894,granite,marble)
         B(0,floor+.116,-.629,width-.173,.018,.881,iron,louver)
         B(0,floor+2.672,-.084,width+.193,.227,.341,black,metal)
         const above=(3.727+floor+2.596)*.5
         B(0,above,-.137,w-.117,3.567-floor-2.723,.126,office?granite:navy19,office?marble:shopFit)
         label(office?58:53,0,above,-.061,width-.181,.591)
         for(const s of S){
            const x=d*s,z=-.171
            B(x,floor+1.293,z,.109,2.582,.154,frame,metal)
            pane(x*.5,floor+1.356,z,d-.073,2.402)
            B(x*.507,floor+.226,z+.011,d-.051,.182,.117,frame,metal)
            B(.041*s,floor+1.271,z,.052,2.529,.093,frame,metal)
            B(x*.511,floor+2.498,z+.018,d-.027,.127,.101,steel,metal)
            P(.174*s,floor+1.23,z+.187,.034,.816,.035,office?gilt:silver,metal)
            for(let y of [.937,1.534])B(.176*s,floor+y,z+.126,.046,.029,.121,steel,metal)
            const bay=(edge-d-.072),X=s*(edge+d)*.5
            if(office){
               B(X,mid,-.016,bay,h+.035,.409,granite,marble)
               B(X,floor+1.532,.211,bay*.714,.456,.073,s>0?gilt:iron,metal)
               label(s>0?59:55,X,floor+1.531,.264,bay*.625,s>0?.354:.173)
               if(s<0)for(let u of S)P(X+.116*u,floor+.712,.279,.173,.136,.172,red,metal,0,H)
            }else{
               pane(X,mid,-.063,bay-.064,h-.042)
               B(X,floor+1.137,.029,bay-.066,.105,.039,steel,metal)
            }
         }
         return
      }
      B(0,(floor+.183)*.5,-.217,w-.144,abs(floor)+.22,.211,navy19,shopFit)
      const n=3,span=(w-.244)/n
      B(0,floor+.079,.044,w-.154,.308,.163,frame,metal)
      B(0,floor+.258,.089,w-.205,.061,.131,tin,metal)
      for(let j=-1;j<=1;j++){
         const q=span*j
         pane(q,mid+.071,-.059,span-.037,h-.141)
         if(j!==-1)B(q-span*.5,mid,.011,.056,h,.137,black,metal)
         if(fine&&Math.abs(j)===1)B(q,floor+.901,-.025,span-.187,.029,.024,pearl,metal)
      }
      B(0,3.341,-.221,w-.322,.064,.111,amberShop,lamp)
   })
}
const slate19=0x42444a,navy19=0x0c2451
function sportsFloor(p){
   const {k,G,box:B,pill:P,ball,item:I,sign:label,phase,fine}=p
   const black=0x1b2028,slate=0x57575a,navy=0x183972,blue=0x1961a7,ash=0xe0dad0
   const maple=0xb89169,clay=0xd16a29,apricot=0xe7973a,whiteLED=0xfaffe7
   const dx=43.202/9
   const shirts=[0x174c77,0xb93d25,0x231f27,0xd0ccc4,0x93afdf]
   phase(function sneakerHall(){
      B(-14.258,.004,-7.473,28.296,.158,14.797,maple,board)
      B(-17.02,4.301,-7.462,33.934,.38,14.757,black,shopFit)
      B(-17.069,1.975,-14.924,34.023,4.786,.15,blue,shopFit)
      B(-33.81,1.771,-7.64,.211,5.643,14.965,slate,metal)
      B(-38.464,1.417,-7.719,9.217,6.223,15.036,grate,bond)
      for(let j=0;j<3;j++){
         const z=-1.231-j*4.551
         B(-16.909,3.92,z,33.294,.083,.076,steel,metal)
         for(let n=0;n<12;n++){
            const x=-1.566-n*2.764
            B(x,3.851,z,2.051,.057,.129,(j+n)%4?whiteLED:amberShop,lamp)
            if(fine)P(x+1.128,3.721,z,.164,.258,.166,tin,metal,0,-.519)
         }
      }
      for(let j=0;j<5;j++){
         const x=-(j+2)*dx
         B(x,2.124,-6.951,.283,4.291,.261,steel,metal)
         B(x,1.469,-6.934,.426,2.814,.421,navy,shopFit)
         B(x,2.403,-6.922,.454,.087,.453,apricot,shopFit)
      }
      // Outward apron is divided into flags, including the sloped
      // storefront transition at the 15th Street doors.
      const m=k.frame().elements
      const rise=x=>k.height(m[12]+x*m[0]+m[8]*.663,m[14]+x*m[2]+m[10]*.663)-m[13]
      for(let j=0;j<30;j++){
         const span=43.2/30,x=-(j+.5)*span
         const a=rise(x-span*.5),b=rise(x+span*.5)
         B(x,(a+b)*.5-.101,.543,span-.008,.248,1.041,0x969184,tile,0,0,atan2(b-a,span))
      }
      for(let j=0;j<12;j++)B(.605,-.137,-(j+.5)*1.277,1.168,.317,1.266,0x93918b,tile)
      B(.613,-.132,.529,1.156,.307,1.069,0xa3a097,tile)
      B(-31.068,-1.108,-5.96,5.626,.281,11.917,ash,tile)
      for(let j=0;j<=7;j++)B(-28.443-j*.28,-.052-j*.133,-5.913,.286,.227,3.529,j%2?tin:pearl,shopFit)
   })
   phase(function graniteLobby(){
      G(-3.13,0,-12.755,H,()=>{
         B(0,1.979,-2.678,4.889,4.135,.137,0x70553d,board)
         B(2.344,1.962,-.018,.138,4.118,5.601,0x454140,marble)
         B(-2.346,1.954,-.019,.132,4.189,5.579,0x675544,board)
         P(0,3.213,.176,.647,.169,.649,0xffeaad,lamp)
         P(0,3.619,.177,.037,.797,.042,gilt,metal)
         for(let j=-2;j<=2;j++)B(j*.881,2.456,-2.577,.033,3.265,.071,gilt,metal)
         B(0,1.426,-2.439,1.693,2.761,.114,steel,metal)
         B(0,1.425,-2.353,.029,2.757,.048,iron,metal)
         label(57,0,3.03,-2.432,.826,.249)
         B(.876,.634,-.058,1.773,1.146,.716,graphite,marble)
         B(.876,1.264,-.069,1.897,.137,.793,bronze,metal)
         B(.782,1.509,-.045,.462,.303,.059,black,metal)
      })
   })
   // Four-sided miniature scoreboard in the main room. Storefronts
   // remain visual, including the modelled escalator beyond the court.
   const darkGate=0x4f594e
   phase(function arena(){
      G(-5.091,0,-4.607,.244,()=>{
         B(0,3.147,0,2.246,1.247,2.247,black,metal)
         for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
            label(52,0,3.161,1.148,2.183,.924)
            B(0,2.533,1.106,2.184,.093,.069,blue,lamp)
            B(0,3.756,1.108,2.201,.055,.073,apricot,lamp)
         })
         P(0,3.952,0,.161,.557,.163,tin,metal)
         P(0,.111,0,3.256,.036,3.26,navy,shopFit)
         P(0,.138,0,3.041,.028,3.041,maple,board)
      })
      G(-13.976,0,-9.393,H,()=>{
         for(let n=0;n<14;n++){
            B(0,.13+n*.221,-.342*n,1.267,.191,.371,steel,metal)
            B(0,.236+n*.221,.117-.342*n,1.238,.029,.052,apricot,shopFit)
         }
         for(const s of S){
            B(s*.721,1.956,-2.267,.119,1.03,5.733,darkGate,metal,0,.575)
            B(s*.722,2.347,-2.19,.134,.102,5.723,black,metal,0,.575)
         }
      })
      B(-11.534,1.967,-14.546,7.319,2.919,.174,navy,shopFit)
      label(53,-11.518,2.212,-14.427,6.914,1.626)
      for(let j=0;j<4;j++){
         B(-12.78,.302+j*.284,-10.622-j*.594,5.478,.219,.692,j%2?navy:maple,shopFit)
      }
      B(-23.192,.103,-8.646,6.244,.032,8.151,0x486643,cloth)
      for(const s of S)B(-23.192+s*2.762,.133,-8.647,.068,.029,7.028,ash,shopFit)
      B(-23.18,.137,-8.661,5.506,.034,.061,ash,shopFit)
   })
   function display(x,z,a,j,y=.107){
      G(x,y,z,a,()=>{
         const side=j%2?1:-1
         B(0,.238,.021,3.164,.436,.863,navy,shopFit)
         B(0,.472,.016,3.212,.061,.864,j%2?maple:ash,shopFit)
         B(0,.338,.454,3.037,.047,.038,apricot,shopFit)
         B(.794*side,1.523,-.179,1.491,2.183,.156,j%2?blue:black,shopFit)
         label(j%2?56:54,.791*side,2.167,-.082,1.421,.411)
         for(let i=0;i<3;i++){
            const h=.597+.464*i
            B(.801*side,h,.068,1.376,.045,.391,ash,shopFit)
            for(let q=0;q<3;q++){
               const X=(.361+q*.437)*side,c=shirts[(i+q+j)%shirts.length]
               if(i===1){
                  B(X,h+.061,.106,.291,.038,.11,ash,shopFit)
                  I('trainer',X,h+.09,.104,.296,.237,.114,c,shopFit)
               }else{
                  B(X,h+.116,.073,.339,.139,.244,c,cloth)
                  B(X,h+.193,.063,.357,.038,.246,ash,shopFit)
               }
            }
         }
         const X=-.826*side
         B(X,1.56,-.063,.051,2.113,.061,steel,metal)
         B(X,2.504,-.054,1.324,.041,.061,pearl,metal)
         for(let i=0;i<3;i++){
            const q=X+(i-1)*.333
            B(q,2.401,-.034,.022,.216,.026,steel,metal)
            if(i===1)I('jersey',q,2.025,.054,.576,.713,.026,white,print,(j+i)%4)
            else I('jersey',q,1.928,-.081,.421,.643,.026,white,print,(j+i+1)%4)
         }
         for(let l=0;l<2;l++){
            B(X+.311,l*.088+.558,.129,.378,.081,.357,shirts[(l+j+1)%5],cloth)
            if(!l)ball(X-.258,.679,.127,.318,.318,.318,j%2?clay:ash,cloth)
         }
      })
   }
   phase(function westSports(){
      display(-2.861,-1.103,0,0)
      display(-7.197,-1.109,0,1)
      display(-11.942,-1.13,0,2)
      display(-1.117,-3.251,H,3)
   })
   phase(function crossStreetSports(){
      for(let j=0;j<3;j++)display(-(j+3.5)*dx,-1.217,0,4+j)
      for(let j=0;j<2;j++)display(-(j+4)*dx,-4.268,0,7+j)
   })
}
// 19 West. The office plan has 31 sash windows across both returns.
// Grouped threes, corner corbels and a projecting green copper cornice.
function nineteen(p){
   const {G,box:B,pill:P,phase,low,fine}=p
   const ivory=0xe6dccc,pin=0xc7bcac
   phase(function nineteenBody(){
      if(low)B(-21.678,21.093,-7.729,43.02,46.202,15.183,limestone,ashlar)
      else B(-21.678,24.387,-7.729,43.02,39.614,15.183,limestone,ashlar)
      B(-21.605,44.557,-7.674,43.094,.71,15.244,grate)
      plant(p,-34.796,44.926,-9.488,11.798,8.467,3.396)
      plant(p,-12.576,44.927,-8.283,5.932,5.375,2.585)
      if(!low){
         for(let i=0;i<8;i++){
            const x=-15.037-i*1.463
            B(x,45.478,-5.43,1.26,1.093,2.037,steel,louver)
            P(x,46.113,-5.457,.913,.183,.89,grate,metal)
         }
      }
   })
   function face(east,start,end){
      const count=east?[2,3,2]:[2,3,3,3,2,3,3,3,2]
      const w=east?15.329:43.202,n=count.length,d=w/n,key=east?3:8
      G(east?0:-w*.5,east?.018:0,east?-w*.5:0,east?H:0,()=>{
         if(!start){
            for(let [y,h,z,c,t] of [
               [4.889,.372,.471,grate,metal],[5.138,.133,.548,iron,metal],
               [8.681,.184,.517,stone,floral],[8.912,.282,.873,limestone],[9.154,.184,.93,pin],
               [35.997,.256,.444,pin,floral],[36.283,.238,.694,bone],[36.493,.168,.916,pin],
               [39.919,.189,.379,bone,floral],[42.996,.287,.411,bone,floral],[43.305,.334,.673,ivory],
               [43.606,.267,.99,pine,metal],[44.461,.233,1.361,graphite,metal],
               [44.781,.412,1.504,pine,metal],[45.018,.127,1.607,grate,metal]
            ])stringcourse(p,w,y,h,z,c,t)
            bracket(p,w,44.217,n*4,1.159,pine,verdigris)
            for(let i=0;i<=n;i++){
               const edge=i===0||i===n
               const x=d*(i-n*.5)+(i===0?.217:i===n?-.217:0)
               B(x,2.752,.023,edge?.718:.766,11.512,.359,ivory,ashlar)
               B(x,-.606,.042,.781,2.613,.449,0x9a9084,marble)
               B(x,22.511,-.003,.718,26.712,.408,ivory,ashlar)
               B(x,39.682,.023,.803,6.328,.426,ivory,ashlar)
               if(!low){
                  for(let s of S){
                     P(x+s*.221,6.618,.197,.123,2.654,.147,limestone,floral)
                     P(x+s*.166,39.834,.214,.203,5.998,.181,limestone,quarry)
                  }
                  for(let y of [5.164,7.924,35.677,36.954,42.484])capitals(p,x,y,.194,.904,.527,ivory)
                  B(x,42.121,.342,.597,.916,.327,stone,floral)
                  B(x,42.813,.326,.708,.277,.499,bone,cast)
               }
            }
         }
         for(let i=start;i<end;i++){
            const x=d*(i+.5-n/2)
            nineteenBay(p,east,i,x,d-.716)
            sash(p,key,x,5.247,d-.752,3.066,0,2,iron)
            const slots=count[i],pitch=(d-.845)/slots
            for(let m=0;m<slots;m++){
               const u=x+(m+.5-slots*.5)*pitch,span=pitch*.812
               for(let j=0;j<10;j++){
                  const y=9.371+j*3.376+(j>7?.572:0)
                  const arch=j===9?span*.5:0
                  sash(p,key,u,y,span,j===9?2.534:2.492,arch)
                  if(arch)reveal(p,u,y+2.534-arch,span,2.534-arch,bone,limestone)
                  if(!low&&j<9){
                     B(u,y+2.889,-.033,span+.082,.491,.179,j===8?limestone:pin,j===8?floral:cast)
                     if(fine&&j===8)for(let t of S)B(u+t*span*.359,y+2.91,.077,.186,.394,.157,bone,floral)
                  }
                  if(fine&&j%3===1&&(i*3+j*7+m)%11===1)ac(p,u,y+.273,.143,.791)
               }
               if(m&&!low)B(u-pitch*.5,22.48,.034,.161,26.73,.207,ivory,quarry)
            }
         }
      })
   }
   if(!low)sportsFloor(p)
   phase(function nineteenEast(){face(true,0,3)})
   for(let i=0;i<9;i+=3)phase(function nineteenSouth(){face(false,i,i+3)})
}
// 30-foot storefront, 16-foot ceiling. The narrow door on the right
// belongs to the building. Recess both entrances behind the two columns.
// The sidewalk stays flat under the projecting glazed bay.
function candyFront(p){
   const {box:B,pill:P,item:I,ball,sign:mark,face:F,pane,low,fine}=p
   const c=0xe1d3bb,reed=0xab8762,base=0x423b30,dark=0x171612,lit=0xffe6b6
   const brass=0xc69252,header=0x432b1e
   B(0,3.979,.306,6.283,1.027,.224,header,metal)
   B(0,4.382,.487,6.279,.084,.346,bronze,metal)
   B(0,3.614,.464,6.267,.116,.305,base,metal)
   B(-.773,3.986,.482,4.483,.786,.213,header,metal)
   mark(16,-.783,3.988,.604,4.391,.726)
   mark(61,2.328,3.993,.456,1.316,.32)
   for(let s of S){
      const x=s*3.839
      B(x,2.102,.017,1.423,5.333,.509,c,ashlar)
      B(x,.24,.101,1.52,1.257,.524,base,marble)
      B(x,.747,.154,1.526,.293,.506,reed,quarry)
      B(x,.927,.183,1.463,.096,.587,c,quarry)
      B(x,3.846,.121,1.489,1.013,.637,c,floral)
      capitals(p,x,4.427,.331,1.483,.167,bone)
      if(!low){
         B(x,2.064,.267,1.262,1.977,.098,0xcebfa4,floral)
         B(x,2.092,.294,.824,1.648,.092,c,quarry)
         for(let u of S){
            const X=x+u*.572
            B(X,2.047,.339,.154,2.129,.132,stone,floral)
            B(X,2.093,.417,.044,2.251,.056,bone,quarry)
            ball(x+u*.312,3.661,.425,.574,.622,.443,c,floral)
            I('rose',x+u*.319,3.744,.641,.31,.346,.053,reed,floral)
            P(x+u*.197,4.134,.527,.127,.318,.137,stone,floral)
         }
         capitals(p,x,3.177,.316,1.336,.187,bone,reed)
         B(x,1.995,.354,.719,.627,.153,brass,metal)
         B(x,2.011,.437,.69,.571,.056,base,metal)
         if(s===1)mark(17,x,2.042,.474,.589,.442)
         else mark(16,x,2.061,.479,.632,.243)
         if(s===1){
            B(x,1.352,.366,.293,.367,.101,bronze,metal)
            for(let j=0;j<3;j++)B(x,1.264+.092*j,.427,.136,.036,.044,grate,metal)
         }else{
            P(x,.594,.493,.203,.392,.203,red,metal,0,H)
            mark(55,x,.381,.377,.611,.221)
         }
      }
      const post=s*1.573
      P(post,1.931,.377,.237,4.274,.237,reed,metal)
      P(post,3.892,.369,.286,.662,.306,c,floral)
      B(post,.46,.324,.357,1.243,.391,base,marble)
      capitals(p,post,4.272,.342,.675,.441,limestone)
      if(!low){
         for(const [h,r] of [[.183,.451],[.357,.423],[1.122,.421],[1.242,.344],[3.328,.263],[3.493,.366],[3.711,.453]])P(post,h,.377,r,.111,r,brass,metal)
         for(let i=0;i<6&&fine;i++){
            const a=PI*(i/5-.5)
            P(post+.113*sin(a),2.271,.381+.113*cos(a),.032,1.978,.032,tin,metal)
         }
      }
      // Recessed retail entrance to the left, residential vestibule
      // to the right with its own transom and stone threshold.
      const X=s*2.395
      B(X,.024,.063,1.391,.204,.964,base,marble)
      B(X,.087,.483,1.358,.149,.326,dark,louver)
      B(X,3.168,.265,1.436,.734,.181,dark,metal)
      mark(s>0?17:63,X,3.161,.376,1.264,.43)
      if(low){
         F(X,1.421,.223,1.407,2.817,bay,retail,11)
         continue
      }
      const style=s<0?dark:bronze
      for(let t of S){
         B(X+t*.647,1.482,.116,.124,2.772,.281,style,metal)
         B(X+t*.606,1.473,.276,.028,2.746,.069,tin,metal)
      }
      B(X,.266,.149,1.253,.245,.173,style,metal)
      B(X,2.768,.141,1.324,.146,.188,style,metal)
      B(X,1.083,.216,1.203,.118,.064,bronze,metal)
      pane(X,1.516,.146,1.177,2.442)
      const h=X-s*.387
      P(h,1.369,.338,.053,.771,.053,s>0?brass:silver,metal)
      for(let j of S)B(h,1.369+j*.282,.266,.044,.044,.152,tin,metal)
      B(X,.082,-.762,1.325,.089,1.284,dark,louver)
      B(X,2.824,-.022,1.356,.077,.213,steel,metal)
      B(X+.097,2.697,-.112,.614,.062,.186,lit,lamp)
      if(s<0){
         B(X+.257,1.717,.245,.457,.313,.02,jet,metal)
         mark(63,X+.256,1.723,.264,.424,.169)
      }
   }
   B(0,.208,.366,2.958,.898,.314,base,marble)
   B(0,.477,.439,2.704,.499,.201,bronze,metal)
   mark(19,0,.47,.554,2.587,.409)
   B(0,.792,.42,2.951,.176,.262,header,metal)
   B(0,3.482,.428,2.912,.208,.237,dark,metal)
   if(low){
      F(0,2.122,.39,2.921,2.714,bay,retail,11)
      return
   }
   pane(0,2.108,.351,2.874,2.683)
   for(let s of S){
      B(1.387*s,2.093,.438,.056,2.58,.126,bronze,metal)
      B(1.324*s,2.092,.447,.019,2.571,.116,brass,metal)
      P(s*1.989,3.53,.491,.132,.055,.148,lit,lamp)
   }
   B(0,3.327,.167,2.686,.044,.106,lit,lamp)
   for(let i=-3;i<=3;i++)B(i*1.31,-.063,.848,1.303,.184,.835,i%2?0xaca89d:0x9e978b,tile)
   for(const s of S)for(let j=0;j<4;j++){
      B(s*(2.446+(j%2-.5)*.582),.043,.912+(j>1?.111:-.111),.548,.039,.206,base,louver)
   }
}
function candyFloor(p){
   const {box:B,pill:P,item:I,rod,sign:mark,phase,G,fine}=p
   const base33=0x866b51,dark=0x141219,milk=0xf6ebda,hot=0xff379b,lime=0x96e336,berry=0x7a28bb
   const lemon=0xffd326,mint=0x27c5bc,aqua=0x259dd4,sand=0xba8357,brass=0xc69142
   const sherbet=[hot,aqua,lemon,lime,red,berry,orange,mint]
   const bay=fn=>G(0,0,-4.5715,H,fn)
   phase(function confectionery(){bay(()=>{
      B(.044,.031,-6.309,8.896,.117,12.79,0xb7b9be,metal)
      B(-.012,4.121,-6.246,8.923,.206,12.864,dark,shopFit)
      for(let s of S)B(s*4.468,2.082,-6.354,.181,4.431,12.86,grate,bond)
      B(1.563,2.027,-6.317,.146,4.114,12.792,dark,metal)
      B(3.086,2.054,-2.376,.098,4.111,5.061,base33,marble)
      B(2.359,2.087,-4.814,1.658,4.24,.211,sand,board)
      B(2.366,1.433,-4.621,1.118,2.671,.165,steel,metal)
      B(2.379,1.432,-4.49,.036,2.662,.112,dark,metal)
      for(let y of [.242,2.958])B(2.357,y,-4.621,1.33,.059,.314,brass,metal)
      P(2.396,3.143,-1.641,.427,.163,.427,amberShop,lamp)
      P(2.396,3.618,-1.643,.046,.85,.046,bronze,metal)
      mark(61,2.356,2.712,-.529,1.311,.251)
      B(2.361,2.741,-.589,1.411,.371,.077,bronze,metal)
      B(.038,2.101,-12.487,8.858,4.284,.216,dark,metal)
      mark(62,-1.146,2.919,-12.322,4.492,.677)
      for(let j=0;j<4;j++){
         const x=-3.826+j*1.612
         B(x,3.849,-6.178,.082,.096,11.693,steel,metal)
         for(let i=0;i<4;i++){
            const z=-1.199-2.811*i
            B(x,3.746,z,.14,.106,1.813,milk,lamp)
            if(fine)P(x,3.69,z-1.118,.189,.241,.189,aqua,lamp)
         }
      }
      B(-1.496,.263,-5.949,5.967,.331,1.224,dark,shopFit)
      for(let i=0;i<8;i++)B(-4.1+i*.749,.441,-5.296,.724,.119,.138,sherbet[i],lamp)
      mark(60,-1.333,3.257,-6.192,3.329,.61)
      B(-1.332,3.255,-6.304,3.381,.67,.142,dark,shopFit)
      for(let i=0;i<2;i++)P(-2.841+i*3.051,3.701,-6.279,.029,.682,.032,silver,metal)
   })})
   function swirl(x,y,z,a,hue,w,u=0){
      const d=.073+.061*w
      I('drum',x,y,z,w,d,w,sherbet[hue%8],20,hue,a,H)
      rod(x-.033*sin(a),y-.195*w,z-.033*cos(a),x+u,.823,z-.061,.019,milk,metal)
   }
   phase(function candyWindow(){bay(()=>{
      // The lollipops stand behind glass on their own riser.
      B(-.016,.435,-.184,2.944,.728,.954,dark,metal)
      B(-.017,.853,-.183,2.948,.119,.944,milk,shopFit)
      B(-.008,.936,-.177,2.832,.077,.862,hot,shopFit)
      for(let j=-2;j<=2;j++){
         const x=j*.537
         swirl(x,2.582-.473*abs(j),-.381,-.159*j,5+j,.786-.163*abs(j),-.321*x)
         const width=.344+.034*(j%2)
         B(x,1.11,.076,width,.243,.263,sherbet[j+2],shopFit)
         B(x,1.258,.078,width+.031,.065,.281,milk,shopFit)
         B(x,1.12,.217,.062,.312,.025,sherbet[5-j],metal)
         if(j!==0)swirl(x-.217,1.488+.221*sin(2.187*j),-.12,.121*j,2+j,.319,.106)
      }
      mark(63,.039,1.524,.012,.893,.238)
      B(.042,1.514,-.026,.94,.269,.045,dark,metal)
      P(.032,1.244,-.047,.027,.495,.025,tin,metal)
   })})
   for(const s of S)phase(function candyWall(){bay(()=>{
      G(s<0?-4.194:1.279,0,-6.659,s<0?H:-H,()=>{
         B(0,1.479,0,10.989,2.825,.28,dark,shopFit)
         B(0,2.71,.209,10.981,.057,.229,milk,lamp)
         for(let tier=0;tier<4;tier++){
            const y=.511+tier*.484
            B(0,y,.327,10.897,.065,.476,silver,metal)
            for(let i=0;i<17;i++){
               const x=(i-8)*.639
               const hue=sherbet[(i+tier*3+(s>0?2:0))%8]
               B(x,y+.241,.333,.554,.38,.373,hue,shopFit)
               B(x,y+.196,.542,.167,.087,.026,milk,metal)
               if(fine&&tier===0)P(x,y+.273,.538,.042,.196,.042,steel,metal,0,H)
            }
         }
         for(let j=0;j<8;j++)B(-4.732+j*1.359,2.945,.226,1.344,.207,.156,sherbet[j],lamp)
      })
   })})
   phase(function island(){bay(()=>{
      G(-1.287,0,-3.532,.104,()=>{
         I('drum',0,.556,0,1.857,.946,1.854,dark,metal)
         I('drum',0,.992,0,2.012,.133,2.015,milk,shopFit)
         I('drum',0,1.031,0,1.958,.159,1.954,hot,shopFit)
         P(0,2.512,0,.366,3.024,.369,aqua,lamp)
         for(let j=0;j<16;j++){
            const a=j*PI/8,x=.691*sin(a),z=.692*cos(a)
            B(x,1.224,z,.239,.211,.373,sherbet[j%8],shopFit,a)
            B(x,1.362,z,.231,.047,.343,silver,metal,a)
            if(j%2===0)B(.97*sin(a),.581,.969*cos(a),.054,.772,.067,sherbet[(j+1)%8],lamp,a)
         }
         for(let j=-1;j<=1;j++)swirl(.568*j,2.778-.377*abs(j),.268,.169*j,2+j,.692,-.487*j)
      })
   })})
}
// 33 West. Paired polylobed colonnade over a recessed storefront.
// The turret that disappeared in the twentieth century is not restored.
function decker(p){
   const {G,box:B,pill:P,item:I,face:F,sign:mark,phase,low,fine}=p
   const width=9.143,reed=0xb4a38a,c=0xd9cdbb,dark33=0x342d25
   function b(y,h,d,tint=c,t=floral,w=width){B(0,y,.053,w,h,d,tint,t)}
   phase(function deckerRear(){
      if(low)B(-20.805,22.112,-4.579,39.496,47.512,9.109,0x987564,bond)
      else{
         B(-26.432,1.187,-4.579,28.217,6.29,9.084,0x987564,bond)
         B(-20.805,25.093,-4.579,39.496,41.55,9.109,0x987564,bond)
      }
      B(-.581,25.112,-4.572,1.042,40.639,9.103,c,ashlar)
      if(low)B(-.481,2.381,-4.576,.994,5.091,9.112,c,quarry)
      B(-18.277,45.728,-4.573,36.426,.644,9.114,grate)
      plant(p,-23.796,45.944,-4.585,6.475,6.356,2.761)
      if(!low)for(let i=0;i<7;i++){
         const x=-3.091-2.881*i
         for(let j=0;j<6;j++){
            const y=21.868+j*3.745
            F(x,y,-9.143,1.196,2.234,bay,glass,7,PI)
            B(x,y,-9.169,1.286,.104,.11,grate,metal)
            B(x,y-1.17,-9.151,1.409,.185,.344,stone,quarry)
         }
      }
   })
   if(!low)candyFloor(p)
   phase(function deckerParlor(){
      G(0,0,-width*.5,H,()=>{
         candyFront(p)
         b(4.712,.388,.651,stone,cast,8.936)
         b(4.939,.089,.682,c,quarry)
         B(0,6.973,.076,8.868,4.121,.377,c,floral)
         B(0,6.941,.253,8.113,3.442,.221,grate,metal)
         for(let j=-1;j<=1;j++){
            const x=2.955*j,w=j?1.916:3.67
            F(x,6.987,.381,w,3.143,bay,glass,4)
            if(!low){
               B(x,7.527,.427,w+.036,.092,.128,dark33,metal)
               for(let s of S){
                  B(x+s*(w*.5-.04),6.941,.458,.084,3.339,.151,dark33,metal)
                  if(!j)B(s*.828,6.954,.422,.083,3.382,.111,bronze,metal)
               }
            }
         }
         for(let s of S){
            B(0,6.886+s*1.861,.317,8.649,.435,.353,bone,floral)
            B(s*4.176,6.886,.337,.566,4.041,.336,limestone,floral)
            P(s*1.873,6.835,.545,.338,3.171,.347,0xad8b61,marble)
            capitals(p,s*1.873,8.284,.574,.486,.431,bone)
            P(s*1.873,5.414,.552,.464,.41,.464,limestone,quarry)
            if(low)continue
            P(s*1.873,5.831,.551,.437,.136,.437,bone,quarry)
            P(s*1.873,8.061,.55,.411,.115,.411,bronze,metal)
            B(s*4.233,6.981,.543,.173,3.427,.148,stone,floral)
            for(let j=0;j<7;j++)I('rose',s*4.204,5.562+j*.432,.631,.259,.266,.061,bone,cast)
         }
         if(!low)for(let j=-8;j<=8;j++){
            const x=.481*j
            I('rose',x,5.014,.521,.324,.324,.043,c,floral)
            I('rose',x,8.704,.523,.325,.325,.046,c,floral)
         }
         b(9.169,.17,.731,stone,quarry,8.917)
         b(9.441,.386,.679,c,floral)
         B(0,9.453,.427,4.643,.444,.108,grate,metal)
         mark(18,0,9.454,.491,4.611,.418)
         if(!low)for(let j=-10;j<=10;j++)B(.418*j,9.022,.383,.209,.267,.383,sand,quarry)
      })
   })
   phase(function deckerArcade(){
      G(0,0,-width*.5,H,()=>{
         for(let j=0;j<7;j++){
            const y=[9.953,13.634,17.603,21.747,25.779,29.841,33.896][j]
            const c3=j>2,center=j===2
            for(let s of [-1,0,1]){
               const x=s*2.814,w=s?1.353:2.069
               const h=center&&!s?3.374:2.746
               sash(p,4,x,y,w,h,!s&&center?1.034:0,!s?1:0,jet,glass,-.024)
               if(center&&!s)reveal(p,x,y+2.34,w,2.34,stone,bone)
               for(let t of S){
                  B(x+t*(w*.5+.143),y+1.313,.063,.257,3.077,.291,c,j%2?floral:quarry)
                  if(fine&&(!s||j===3))P(x+t*(w*.5+.11),y+1.329,.212,.091,2.638,.137,bone,marble)
               }
               if(c3)B(x,y+2.761,.084,w+.57,.338,.376,c,floral)
            }
            if(j===0)b(13.122,.437,.68,stone,floral)
            else if(j>=3)b(y-.378,.332,.429,j%2?bone:limestone,cast)
            if(j===3||j===5||j===4)for(let s of j===4?S:[0]){
               const x=s*2.814,w=s?1.836:2.728
               B(x,y-.139,.387,w+.241,.219,.932,c,quarry)
               B(x,y+.589,.737,w,.319,.245,c,floral)
               B(x,y+.801,.747,w+.118,.104,.308,bone,quarry)
               for(let t of S)B(x+t*w*.39,y-.479,.184,.299,.522,.574,reed,floral)
               if(!low)for(let u=0;u<=8;u++)
                  P(x+w*(u/8-.5),y+.21,.789,.087,.587,.087,limestone,quarry)
            }
         }
         for(let s of S)for(let j=0;j<21;j++){
            B(s*4.201,10.311+j*1.28,.067,.681,.626,.301,reed,quarry)
         }
         b(37.429,.467,.512,c,floral)
         for(let i=-4;i<=4;i++){
            const x=i*.903
            sash(p,4,x,38.342,.632,2.018,.316,0,grate,glass,-.047)
            if(!low)reveal(p,x,40.047,.648,1.705,bone,limestone)
         }
         b(40.91,.291,.533,c,cast)
         b(41.302,.418,.883,c,floral)
         b(41.619,.178,1.076,bone,quarry)
         for(let x of [-3.492,-2.529,2.529,3.492]){
            sash(p,4,x,41.837,.64,1.931,.32)
            reveal(p,x,43.448,.64,1.61,reed,limestone)
         }
         for(let t of S){
            B(t*3.142,44.742,.027,2.755,1.884,.395,c,floral)
            B(t*3.124,45.726,.132,2.797,.184,.766,bone,quarry)
         }
         B(0,45.817,-2.044,3.699,8.82,4.663,c,quarry)
         B(0,45.257,.322,2.989,7.163,.221,limestone,floral)
         for(let t of S){
            sash(p,4,t*.511,41.854,.898,2.596,.449,0,grate,glass,.455)
            P(t*1.508,45.488,.36,.291,7.788,.281,bone,quarry)
         }
         I('arch',0,44.292,.543,2.534,1.267,.199,bone,quarry)
         for(let i=-1;i<=1;i++){
            for(let t of [46.414,47.731]){
               sash(p,4,i*.733,t,.527,1.041,.263,0,grate,glass,.456)
            }
         }
         B(0,49.742,-1.931,3.834,.667,4.927,stone,floral)
         B(0,50.146,-1.928,4.206,.243,5.247,iron,metal)
      })
   })
}

// Opening-week crowd at the March 2025 pop-up. Use the relief at the
// actual foot positions. 14th Street drops away from the corner.
const fans=[
   [1.47,-11.342,-0.56,'browse',1,0],
   [1.621,-10.242,-0.298,'view',1,1],
   [1.79,-9.19,-0.469,'view',0,1],
   [1.674,-8.229,-0.687,'browse',0,0],
   [1.355,-4.37,-1.49,'browse',1,0],
   [1.779,-3.293,-2.38,'view',0,1],
   [-1.572,1.559,2.952,'browse',0,1],
   [-2.965,1.736,-2.873,'view',1,0],
   [-10.711,1.827,-2.973,'view',1,1],
   [-11.691,1.921,2.733,'browse',0,0],
   [-14.972,1.726,2.768,'view',0,0],
   [-16.203,2.046,2.041,'view',1,1],
   [-17.185,1.855,1.522,'view',1,0],
   [-18.1,2.127,1.831,'view',0,1],
   [-18.796,2.793,1.811,'view',1,1],
   [-19.584,1.951,1.557,'view',0,0],
   [-20.871,2.035,1.734,'view',1,1]
]
const shoppers=[
   [1,1.237,-2.154,-2.072,'browse'],[1,1.376,-3.071,-1.093,'shopping'],
   [1,1.19,-13.872,-.456,'phone'],[1,1.169,-18.978,-1.59,'browse'],
   [2,1.39,-1.981,-1.639,'browse'],[2,1.569,-11.992,-2.183,'shopping'],
   [2,1.328,-12.969,-1.201,'view'],[2,1.392,-17.193,.413,'phone'],
   [3,1.465,-2.9,-1.531,'browse'],[3,1.572,-3.988,-1.1,'view'],
   [3,-7.6,1.188,3.112,'shopping'],[3,-16.5,1.12,3.041,'browse'],[3,-11.53,1.27,-2.83,'view']
]
const candyGuests=[
   [4,1.711,-4.21,-1.812,'browse'],[4,1.467,-5.269,-1.134,'shopping'],
   [4,1.332,-1.078,1.231,'phone']
]
function opening(k,b,candy){
   const C=cos(b.ry),S=sin(b.ry)
   const guest=(lot,u,v,turn,role)=>{
      const [,X,Z,a]=plots[lot],c=cos(a),s=sin(a)
      const x=X+c*u+s*v,z=Z+c*v-s*u
      return {x:C*(x-b.x)-S*(z-b.z),z:S*(x-b.x)+C*(z-b.z),y:k.height?.(x,z)??14.25,yaw:turn+a-b.ry,role}
   }
   if(candy){this.exteriorGuests=candyGuests.map(q=>guest(...q));return}
   this.exteriorGuests=fans.map(([u,v,turn,role,cap,away])=>({
      ...guest(0,u,v,turn,role),team:true,cap:!!cap,jersey:away?'away':'home'
   })).concat(shoppers.map(q=>guest(...q)))
}
const active=new Set()
function register(name,label,a,b,h,near,mid,fn){
   const lots=plots.slice(a,b),bins=lots.map(([id])=>String(id))
   for(let id of bins)active.add(+id)
   city[name]={label,bins,absoluteY:true,survey:true,combine:true,north:29,h,
      phased:true,phaseMid:true,nearRange:near,midRange:mid,
      init(k,b){opening.call(this,k,b,name==='unionDecker')},
      build(k,b,lod=0){
         if(lod>1)return
         const p=layer(k,681+a,label,!!lod)
         for(let i=0;i<lots.length;i++){
            const [,x,z,A]=lots[i]
            k.group(x,14.25,z,A,()=>fn[i](p))
         }
         p.phase(p.deliver)
      }}
}
register('unionWest','Lincoln • Spingler • Tiffany • 19',0,4,62,72,341,[lincoln,spingler,tiffany,nineteen])
register('unionDecker','33 West • Decker Building',4,5,51,66,279,[decker])
let recent,masked
window.UnionEdges={
   probes,has:id=>active.has(+id),
   exclude(bins){
      if(masked&&recent===bins)return masked
      recent=bins;masked=new Set(bins)
      for(let id of active){masked.add(id);masked.add(String(id))}
      return masked
   }
}
})()
