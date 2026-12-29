// Palace Theatre, 1568 Broadway. The host supplies a frame at the centre
// of the 47th Street doors. u increases toward the west, v toward the road.
// The auditorium faces east with the stage edge at z=0. Upper balconies,
// boxes and stage are scenery. The playable path runs up to the orchestra.
'use strict'
;(()=>{
 const PI=Math.PI,TAU=2*PI,S=[-1,1],{abs,min,max,sin,cos,hypot,atan2}=Math
 const clamp=(x,a=0,b=1)=>max(a,min(b,x))
 const st=.054,stageU=-12.455,stageV=-13.586,H=8.985
 const slope=z=>.064+1.26*clamp((z-1.03)/20.308)
 const upper=H+slope(24),rear=24.374,rearU=stageU+rear
 const first=.782,last=16.927,run=last-first,rise=upper-st,grade=u=>st+rise*clamp((u-first)/run)
 const upways=[[-6.249,1.253],[-4.868,1.212],[-3.024,1.939]]
 const rail=[-6.971,-5.547,-4.161,-1.873]
 const entrance=[-4.852,.783,-8.964,-.374]
 const hall=[12.172,19.334,-25.851,-1.827]
 const mainDoors=[-4.417,4.417],passW=2.611
 const inRoom=(u,v,[a,b,c,d])=>u>a&&u<b&&v>c&&v<d
 function walking(x){
   for(const [v,w] of upways)if(abs(x-v)<w*.5-.132)return true
   return false
 }
 // Share row definitions with chair placement. The end of each row
 // follows a shallow arc, keeping two real longitudinal aisles open.
 const orch=[]
 for(let i=0;i<24;i++){
   const n=i<2?10:i<4?11:i<6?12:i>21?12:13
   const side=i<3?0:i<7?i-2:i===11||i===12?0:i>20?3:6
   orch.push({z:3.382+i*.748,n,side})
 }
 function cut(x){return .0126*x*x}
 function clearHouse(x,z){
   const X=abs(x)
   if(z<1.622||X>12.017||z>rear+.156)return false
   if(z>=rear-.422)return abs(X-4.417)<passW*.5-.196
   if(z<4.169&&X>7.397+(z-1.62)*.62)return false
   if(X>11.205&&z<14.623)return false
   if(z>21.14&&z<22.167&&(X<.447||abs(X-8.109)<.482))return false
   const i=Math.round((z+cut(x)-3.382)/.748)
   for(let j=max(0,i-1);j<=min(i+1,orch.length-1);j++){
     const row=orch[j]
     if(abs(z+cut(x)-row.z)>.432)continue
     if(X<row.n*.531+.141)return false
     if(row.side&&X>8.028&&X<8.217+row.side*.5+.127)return false
   }
   return true
 }
 function vestibule(u,v){
   if(v> -1.212&&v<.528&&abs(u)<.93)return true
   if(!inRoom(u,v,entrance))return false
   if(v> -1.383&&abs(u)>.927)return false
   if(v< -7.648&&u< -1.291)return false
   if(u< -3.64&&v> -6.432)return false
   return true
 }
 function onGrade(u,v,y){
   return u>first-.229&&u<last+.339&&v> -7.343&&v< -1.55&&
     (u>rearU-.089||y<10.147)
 }
 function foyer(u,v){
   if(!inRoom(u,v,hall))return false
   if(u<last+.339&&v> -7.343)return false
   if(v< -24.395)return false
   if(u<13.814&&v< -10.279&&v> -15.627)return false
   if(u>18.811&&v< -9.621)return false
   return true
 }
 function walk(u,v,y=1.655){
   if(onGrade(u,v,y))return grade(u)
   if(u<first&&y<7.914&&v<.47&&v> -9.268&&u> -5.23)return st
   if(u>rearU-.49&&u<19.773&&v> -26.29&&v<-.89)return upper
   const x=stageV-v,z=u-stageU
   if(abs(x)<12.448&&z>1.137&&z<rear+.38)return H+slope(z)
   return null
 }
 function block(u,v,y=1.655){
   if(v>.109)return null
   if(onGrade(u,v,y))return !walking(v)
   if(u<first&&y<7.914&&v<.47&&v> -9.268&&u> -5.23)return !vestibule(u,v)
   if(u>rearU-.478&&u<12.329&&y>=10.147){
     return abs(abs(stageV-v)-4.417)>=passW*.5-.196
   }
   if(u>=rearU)return !foyer(u,v)
   if(y<7.914)return null
   return !clearHouse(stageV-v,u-stageU)
 }
 const layers=new WeakMap()
 function prepareView(group,eye,site){
   let q=layers.get(group)
   if(!q){
     const zones=group.children.filter(m=>m.material?.userData?.palaceZone)
     q={zones,state:-1};layers.set(group,q)
   }
   if(!q.zones.length)return
   const [X,Z]=site.b.members['1085493'][5],dx=eye.x-X,dz=eye.z-Z,c=cos(site.b.ry),s=sin(site.b.ry)
   const u=39.329-c*dx+s*dz,v=-30.588-s*dx-c*dz,y=eye.y-site.Y
   const inside=v<.452&&v> -27.01&&u<20.023&&u> -21.762&&y<30.04
   const entry=inside||v>=.34&&abs(u)<3.59+v*2.541&&y<9.13+v*.54
   const incline=v> -7.646&&v< -1.261&&u> -5.268
   const landing=u>11.84&&v> -18.42&&y<15.84
   const mask=(entry&&(!inside||y<9.37||incline||landing)?1:0)|
     (inside&&(y>3.095||incline)?2:0)|(inside&&y>9.244&&(u<12.623||v< -5.917)?4:0)
   if(mask===q.state)return
   q.state=mask
   for(const m of q.zones)m.visible=!!(mask&m.material.userData.palaceZone)
 }
 // Rich damask, cast egg-and-dart, reeds and Hellenic lyre panels. Draw
 // small repeated decorative pieces once, then place them on actual
 // walls, carved bands and curved box fronts rather than on flat scenery.
 const cell={
   paper:[0,0,256,256],grille:[256,0,256,128],reed:[256,128,256,128],
   leaf:[512,0,512,128],wave:[512,128,512,128],crest:[0,256,256,256],
   lyre:[256,256,256,256],orchestra:[512,256,512,64],foyer:[512,320,512,64],
   hearing:[512,384,256,128],exit:[768,384,256,42],drinks:[768,426,256,42],
   boxOffice:[768,468,256,44],
   dome:[0,512,512,512],scene:[512,512,512,512]
 }
 function paint(k,done){
   if(k.shared.palaceArt)return done()
   let c,atlas
   const rng=k.rng(191319871568)
   function frame(name,fn){
     const [x,y,w,h]=cell[name]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()
   }
   function ramp(g,...c){c.forEach((col,i)=>g.addColorStop(i/(c.length-1),col));return g}
   function shade(x,y,X,Y,...a){return ramp(c.createLinearGradient(x,y,X,Y),...a)}
   function halo(x,y,r,...a){return ramp(c.createRadialGradient(x,y,.01,x,y,r),...a)}
   function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function oval(x,y,a,b,color,rot=0){
     c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fillStyle=color;c.fill()
   }
   function ring(x,y,r,t,color,a=0,b=TAU){
     c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=t;c.stroke()
   }
   function line(x,y,X,Y,t,col){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=t;c.stroke()
   }
   function bend(x,y,a,b,A,B,X,Y,w,col){
     c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,A,B,X,Y)
     c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   function type(s,x,y,w,h,col,font='Arial'){
     c.save();c.translate(x,y);c.font='bold '+h+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.scale(w/max(1,c.measureText(s).width),1)
     c.fillStyle=col;c.fillText(s,0,0);c.restore()
   }
   function ornament(x,y,size,a,primary,shadow,high){
     c.save();c.translate(x,y);c.scale(size,size);c.rotate(a)
     for(let i=0;i<8;i++){
       c.rotate(PI*.25)
       oval(1,-14,5.7,10.4,shadow)
       oval(0,-15,4.4,9.9,primary)
       oval(-1.3,-15,1.4,7.1,high)
     }
     oval(0,0,6.6,6.6,shadow)
     oval(-1,-2,5.4,5.4,high)
     c.restore()
   }
   function wallpaper(){
     frame('paper',()=>{
       const a='#9f6332',b='#d4a55c',hi='#e2bd73',lo='#ae773a'
       rect(0,0,256,256,b)
       for(let y=0;y<=256;y+=64)for(let x=y%128?64:0;x<=256;x+=128){
         for(let s of S){
           bend(x,y+65,x+8*s,y+32,x+63*s,y+21,x+64*s,y,2,lo)
           bend(x+64*s,y,x+58*s,y-27,x+s*11,y-42,x,y-63,2,hi)
           bend(x+3*s,y+37,x+8*s,y-5,x+55*s,y-9,x+25*s,y-28,3,lo)
           bend(x+5*s,y+26,x+22*s,y-10,x+44*s,y-5,x+24*s,y-26,1.7,hi)
           for(let j=0;j<5;j++){
             const u=x+s*(6+j*5.4),v=y+21-j*6.84
             oval(u,v,3,6.8,lo,s*.676)
             oval(u-2*s,v-.7,1.7,5.8,hi,s*.622)
           }
         }
         ornament(x,y-8,.496,0,lo,a,hi)
         oval(x,y+24,4.28,14.5,lo);oval(x-1.3,y+22,1.56,11,hi)
       }
     })
     frame('grille',()=>{
       rect(0,0,256,128,'#3a211b')
       for(let i=-6;i<12;i++)for(let s of S){
         line(32*i,0,32*i+128*s,128,7.26,'#825235')
         line(32*i-1,0,32*i-1+128*s,128,4.4,'#c98d4d')
         line(32*i-3,0,32*i-3+128*s,128,1.28,'#ffda8d')
       }
     })
   }
   function bands(){
     frame('reed',()=>{
       rect(0,0,256,128,'#bba188')
       for(let j=0;j<8;j++){
         const x=32*j
         rect(x,0,32,128,shade(x,0,x+32,0,'#614636','#c6a986','#fff4d3','#b69c7c','#684831'))
         rect(x+9,12,14,98,shade(x+9,0,x+23,0,'#57402f','#865e40','#ba905d'))
         oval(x+16,15,7,5,'#604033')
         ornament(x+16,74,.33,0,'#bc905b','#634429','#ffc675')
         for(let y of [26,36,49,89,101])oval(x+15,y,2.8,4.2,'#e3bd7b')
       }
       for(let y of [3,117])rect(0,y,256,7,shade(0,y,0,y+7,'#9d7047','#ffe6b0','#54392e'))
     })
     frame('leaf',()=>{
       rect(0,0,512,128,shade(0,0,0,128,'#88644e','#dfc198','#714530','#41231b','#ce9d66','#593a2e'))
       for(let i=0;i<8;i++){
         const x=i*64+32
         for(let s of S){
           bend(x,91,x+s*15,51,x+s*44,81,x+s*27,33,13,'#654129')
           bend(x-1,89,x+s*13,48,x+s*41,77,x+s*25,31,9,'#ddbc8d')
           for(let j=0;j<5;j++){
             oval(x+s*(3+j*5),91-8*j,7,15,'#714829',s*.757)
             oval(x+s*(2+j*5),89-8*j,5,13.2,'#daa771',s*.759)
             oval(x+s*j*5,86-8*j,2,9.8,'#ffdfaa',s*.748)
           }
         }
         ornament(x,44,.697,.2,'#cc9e6d','#744326','#ffe3ac')
         oval(x,88,5,12,'#edc895')
       }
       for(let i=0;i<32;i++)oval(i*16+8,111,5.2,5.2,'#ffeab9')
       for(let y of [5,12,99,121])rect(0,y,512,4.1,shade(0,y,0,y+4,'#fff4c8','#7e502f'))
     })
     frame('wave',()=>{
       rect(0,0,512,128,shade(0,0,0,128,'#6c4433','#f8dec3','#d2ae8f','#dec09a','#765442'))
       for(let j=-1;j<9;j++){
         let x=j*64
         bend(x,82,x+32,73,x+22,44,x+45,41,17,'#71442b')
         ring(x+44,55,14,9,'#684025',-1.98,2.69)
         ring(x+43,53,15,3,'#ffc683',-1.96,2.57)
         oval(x+43,54,7,7,'#b89164')
         oval(x+42,52,4.3,4.3,'#ebd59f')
       }
       for(let y of [20,94,106])rect(0,y,512,7,shade(0,y,0,y+7,'#895c31','#ffe0a1','#633820'))
     })
   }
   function medallion(name){
     frame(name,()=>{
       rect(0,0,256,256,halo(114,97,171,'#fff1d2','#dcc6ac','#b89c88'))
       for(let s of S)for(let j=0;j<5;j++){
         bend(129,223,40*s+125,221,149*s+125,160,56*s+125,134,12,'#765337')
         const a=.36+j*.419,X=128+92*s*sin(a),Y=128+93*cos(a)
         ornament(X,Y,.748-j*.059,.254*j,'#deac6e','#72422d','#ffe1a6')
       }
       for(let [r,t,col] of [[89,11,'#835034'],[91,4,'#ffdea2'],[79,9,'#be8c5a'],[76,3,'#ffefbe']])
         ring(128,127,r,t,col)
       ornament(128,32,1.161,.623,'#d9a670','#603b2f','#fff2bc')
       if(name==='lyre'){
         for(let s of S){
           bend(128,172,128+77*s,143,128+4*s,89,128+36*s,73,12,'#906036')
           bend(127,170,127+77*s,142,127+3*s,88,127+35*s,72,6,'#ffe4a8')
           oval(128+s*36,73,8.52,6.83,'#d2a069')
         }
         for(let i=-3;i<=3;i++)line(128+i*5.1,93,128+i*5.1,160,2.07,'#96602e')
         rect(94,88,68,7,'#b48249');rect(98,87,61,2,'#f6d39a')
         rect(104,172,48,11,'#a37247')
       }else{
         oval(128,127,48,67,shade(76,77,180,165,'#724329','#e0b582','#9b6f49','#f3c790'))
         oval(128,127,39,57,halo(114,110,72,'#ffebc6','#d8b894','#95775f'))
         for(let i of S)ornament(128+i*53,137,.72,PI*.175,'#ba8650','#6e482f','#ffe1a9')
       }
     })
   }
   function signage(){
     for(let [id,str,h,font,bg,fg] of [
       ['exit','E  X  I  T',29,'Arial','#a71d18','#fff3da'],
       ['orchestra','O R C H E S T R A      /      L O B B Y',28,'Arial','#171724','#ffde9e'],
       ['foyer','P A L A C E    T H E A T R E',33,'Georgia','#14131d','#ffdb98'],
       ['drinks','B A R    •    M E N U',23,'Arial','#201f25','#f1e3ca'],
       ['boxOffice','B O X   O F F I C E',24,'Georgia','#1b1a21','#ffdd99']
     ])frame(id,(w,H)=>{
       rect(0,0,w,H,bg);type(str,w*.5,H*.53,w*.799,h,fg,font)
       for(let y of [4,H-7])rect(4,y,w-8,1.46,'#ffc582')
     })
     frame('hearing',()=>{
       rect(0,0,256,128,'#0f152b')
       type('Assistive',79,44,124,25,'#f5f7ff')
       type('listening',75,74,117,24,'#f5f7ff')
       for(let j=0;j<4;j++)ring(189,64,17+8.121*j,4.4,['#e98989','#8349d8','#3c56c4','#66b2ba'][j])
       type('i',189,64,8,25,'#fff9e7')
     })
   }
   function canopy(){
     frame('dome',()=>{
       rect(0,0,512,512,halo(236,218,284,'#2e5986','#396190','#143b61','#0c1d37'))
       for(let j=0;j<135;j++){
         const a=rng()*TAU,r=rng()*235
         oval(256+cos(a)*r,256+sin(a)*r,.77,.75,'#51719b')
       }
       for(let j=0;j<32;j++){
         const a=j*TAU/32,s=sin(a),q=cos(a)
         line(256+s*63,256+q*63,256+s*249,256+q*249,.775,'#19203877')
         ornament(256+s*73,256+q*73,.218,a,'#d9a76e','#755335','#ffe1a7')
       }
       for(let i of [44,51,58,80,239,245])ring(256,256,i,3,'#d1a56a')
       for(let j=0;j<20;j++){
         const a=j*TAU/20
         oval(256+sin(a)*35,256+cos(a)*35,5.8,19.52,'#eabf7a',-a)
       }
       oval(256,256,23,23,'#9f7244')
     })
   }
   function backdrop(){
     frame('scene',()=>{
       rect(0,0,512,512,shade(0,0,0,512,'#0c0b1e','#1e2467','#6853a2','#f79858','#301627'))
       rect(0,0,512,512,halo(286,317,231,'#fff5c2','#ff966dba','#b5478400'))
       for(let i=0;i<166;i++)oval(rng()*516,rng()*266,.44+rng(),.56,'#ffcbb5')
       for(let i=0;i<42;i++){
         const x=i*13-8,w=rng()*57+10,y=286+173*rng()
         rect(x,y,w,519-y,['#2d1530','#31192a','#51304a','#1a192e'][i%4])
         if(i%3===0)rect(x+3,y-11,w*.741,12,'#2a1830')
         if(i%4===1)line(x+5,y-45,x+5,y,1.5,'#210d2f')
         for(let j=0;j<17;j++){
           for(let n=0;n<2;n++)if(rng()<.56)rect(x+2+6*n,y+7+j*7,2.12,3.11,'#f39c63')
         }
       }
       // Correct for the physical cyclorama's width. The artwork also
       // appears on the ticket hall display at this same aspect ratio.
       const x=256,y=214
       c.save();c.translate(x,y);c.scale(9.066/12.941,1);c.translate(-x,-y)
       oval(x,y,135,135,halo(x,y,139,'#442037','#35234a','#111631','#ffd289'))
       for(let r of [99,106,124,131,143])ring(x,y,r,2.85,'#ffdf9d')
       for(let i=0;i<60;i++){
         const a=i*TAU/60,D=i%5?112:105,s=sin(a),q=cos(a)
         line(x+s*D,y+q*D,x+s*122,y+q*122,i%5?1.7:4.27,'#ffe7bc')
         if(i%5===0)type(String(i/5||12),x+s*87,y-q*87,i/5>9?21:13,19,'#ffeacc','Georgia')
       }
       line(x,y,x-48,y-51,8,'#fdd890')
       line(x,y,x+52,y-89,4.62,'#fdd890')
       oval(x,y,10,10,'#ffebb6')
       c.restore()
       rect(29,377,454,97,'#1b1128ce')
       type('The Copper Clock',256,413,399,49,'#ffe0a5','Georgia')
       type('P A L A C E   T H E A T R E',256,451,221,14,'#ffc988')
     })
   }
   function end(){
     if(k.shared.palaceArt){atlas.dispose();return}
     atlas.name='Palace | plaster, paper and stage'
     atlas.needsUpdate=true;atlas.anisotropy=4;k.shared.palaceArt=atlas
   }
   k.phases(function theatreSheet(){atlas=k.tex(1024,1024,g=>{c=g})},wallpaper,bands,
     function plaques(){medallion('crest');medallion('lyre')},signage,canopy,backdrop,end,done)
 }
 // There are no exterior environment probes in these sealed rooms.
 // Light the gold work by the house pendants, shell sconces and footlights
 // in hall coordinates. Only the material changes between room batches.
 function roomLight(k,zone,glass){
   const key='palaceRoom'+zone+(glass?'Clear':'')
   let m=k.shared[key]
   if(m)return m
   const T=k.T,local=k.frame().clone().invert()
   m=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:glass,depthWrite:!glass,vertexColors:true,
     uniforms:{hallFrame:{value:local},art:{value:k.shared.palaceArt},room:{value:zone}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 hallFrame;
       varying vec3 point,normalH,tint;
       varying vec2 st;
       void main(){
         mat4 m=modelMatrix;
         tint=color;
         #ifdef USE_INSTANCING
           m=m*instanceMatrix;
           #ifdef USE_INSTANCING_COLOR
             tint*=instanceColor;
           #endif
         #endif
         st=uv;normalH=normalize(mat3(hallFrame)*mat3(m)*normal);
         vec4 w=m*vec4(position,1.);
         point=(hallFrame*w).xyz;
         gl_Position=projectionMatrix*viewMatrix*w;
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       uniform mat4 hallFrame;
       uniform sampler2D art;
       uniform float room;
       varying vec3 point,normalH,tint;
       varying vec2 st;
       float grit(vec2 p){
         vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1049,.0971));
         q+=dot(q,q.yzx+31.317);return fract((q.x+q.y)*q.z);
       }
       float wave(vec2 p){
         vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
         return mix(mix(grit(a),grit(a+vec2(1.,0.)),b.x),mix(grit(a+vec2(0.,1.)),grit(a+1.),b.x),b.y);
       }
       float sq(float a){return a*a;}
       float falloff(float d){return 1./(1.+d*d);}
       float gap(vec2 p,vec2 w){
         return length(max(abs(p)-w,vec2(0.)));
       }
       // The same cuboid, in two different rooms, in the reflection on
       // the terrazzo and on the polished stage. UVs stop short of the
       // atlas boundary so a mip cannot sample a neighbouring moulding.
       vec3 reflectedScene(vec3 p,vec3 r,vec3 center,vec2 size){
         if(r.z>-.019)return vec3(0.);
         vec2 pos=(p.xy-center.xy+r.xy*((center.z-p.z)/r.z))/size;
         float d=max(abs(pos.x),abs(pos.y));
         if(d>.497)return vec3(0.);
         return texture2D(art,vec2(.75,.25)+pos*.486).rgb*(1.-smoothstep(.454,.496,d));
       }
       float spot(vec3 v,vec3 n,float d){
         float a=dot(v,v),s=clamp(dot(v,n)*inversesqrt(max(a,.001)),0.,1.);
         return (.24+.76*s)/(1.+a*d);
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 p=point,N=normalize(normalH)*(gl_FrontFacing?1.:-1.);
         vec3 eye=(hallFrame*vec4(cameraPosition,1.)).xyz;
         vec3 V=normalize(eye-p),R=reflect(-V,N);
         float nv=abs(dot(N,V)),fres=pow(1.-min(nv,1.),3.);
         vec3 q=vec3(-13.586-p.z,p.y-8.985,p.x+12.455);
         vec3 n=vec3(-N.z,N.y,N.x);
         vec3 rt=vec3(-R.z,R.y,R.x);
         float x=abs(q.x),z=q.z;
         vec2 proj=abs(N.y)>.761?p.xz:vec2(abs(N.x)>.718?p.z:p.x,p.y);
         vec3 paint=tint,col,light,glint;
         vec3 warm=vec3(1.,.713,.388),cool=vec3(.21,.306,.782);
         float kind=floor(st.x);
         float alpha=1.,ao=1.;
         float D=length(eye-p);
         if(kind==10.||kind==11.)paint*=texture2D(art,vec2(fract(st.x),st.y)).rgb;
         if(room>3.5){
           vec3 center=vec3(-q.x,13.151-q.y,10.-z);
           vec3 side=vec3((q.x<0.?-9.151:9.151)-q.x,7.11-q.y,2.169-z);
           vec3 theatre=vec3(-q.x,3.72-q.y,-2.43-z);
           float heart=spot(center,n,.016);
           float fan=spot(side,n,.149);
           float blue=spot(theatre,n,.033);
           float balcony=falloff((x-10.595)*.711)*falloff((z-15.226)*.182);
           float foot=falloff((z-.85)*.611)*falloff(q.y*.472);
           float ridge=falloff((q.y-14.448)*.813)*clamp(max(x-5.,z-16.)*.38,0.,1.);
           float floorLevel=.064+1.26*clamp((z-1.03)/20.308,0.,1.);
           float wallShadow=min(abs(12.41-x),abs(24.374-z));
           float below=(1.-smoothstep(3.01,4.72,q.y))*smoothstep(10.,13.,z+x*x*.018);
           ao=(1.-.405*exp(-wallShadow*2.427))*(1.-.257*below);
           if(abs(n.y)<.721)ao*=1.-.581*exp(-abs(q.y-floorLevel)*6.);
           if(kind==3.&&q.y<1.631){
             // Ground the seats and the three piers beneath the circle.
             float a=z+.0126*x*x-3.382,j=floor(a/.748+.5);
             float inner=5.31+.531*(step(1.5,j)+step(3.5,j)+step(5.5,j)-step(21.5,j));
             float span=step(2.5,j)*max(1.-step(10.5,j),step(12.5,j));
             float sideWidth=min(mix(3.07,1.53,step(20.5,j)),max(.0,j-2.)*.511);
             float edge=mix(3.,max(8.177-x,x-8.177-sideWidth),span);
             float cluster=max(min(x-inner,edge),max(-a-.273,a-17.46));
             float row=abs(a-j*.748);
             ao*=1.-(.597+.211*exp(-row*6.))*exp(-max(0.,cluster)*4.137);
             float pier=gap(vec2(min(abs(x-8.109),x),z-21.605),vec2(.271,.313));
             ao*=1.-.626*exp(-pier*4.512);
           }
           float sockets=falloff((mod(z+.583,4.041)-2.021)*1.774);
           float sconce=exp(-abs(11.987-x)*1.863)*falloff((q.y-3.)*.721)*sockets;
           float lip=exp(-abs(q.y-4.69)*2.17)*exp(-abs(z+x*x*.0164-11.779)*2.);
           float footlamps=falloff((z-.031)*.817)*falloff((q.y-1.47)*1.518);
           light=vec3(.206,.162,.154)+vec3(.861,.643,.455)*heart
             +warm*(fan*1.676+.178*balcony+.751*ridge+1.625*sconce+.212*lip+1.287*footlamps)
             +cool*(.85*blue+.209*below+.501*foot);
           float chandelier=pow(max(.0,dot(normalize(center),rt)),24.);
           float rim=pow(max(.0,dot(normalize(side),rt)),28.);
           float bounce=pow(max(.0,dot(normalize(theatre),rt)),8.);
           glint=warm*(1.386*chandelier+1.131*rim+.117*balcony)+cool*.674*bounce;
         }else if(room>1.5){
           vec3 bulb=vec3(15.452-p.x,14.057-p.y,mod(-p.z-6.102,3.414)-1.707);
           float strip=abs(19.322-p.x);
           float cove=falloff(1.657*(p.y-14.747));
           float dRing=length(bulb.xz)-1.208;
           float roomGlow=falloff(dRing*1.613)*falloff((p.y-13.532)*.788);
           float column=abs(mod(p.z+3.579,1.658)-.829);
           float seam=falloff(column*6.34)*exp(-strip*1.333);
           float bar=falloff((p.z+26.)*.731);
           float desk=gap(p.xz-vec2(12.931,-13.433),vec2(.628,2.157));
           float counter=gap(p.xz-vec2(15.619,-24.921),vec2(2.657,.514));
           float wall=min(min(abs(12.-p.x),strip),min(abs(p.z+26.483),abs(p.z+1.464)));
           ao=.963-.483*exp(-abs(p.y-10.31)*3.811);
           if(N.y>.61)ao=.983-.476*exp(-wall*2.93);
           if(kind==3.)ao*=1.-.711*exp(-min(desk,counter)*4.428);
           light=vec3(.126,.097,.083)+warm*(1.189*roomGlow+.777*spot(bulb,N,.227)+1.514*seam+.483*bar);
           light+=cool*cove*(.974+roomGlow*.612);
           glint=warm*(2.611*pow(max(0.,dot(R,normalize(bulb))),11.)+.037+.283*seam);
         }else{
           float along=clamp((p.x-.782)/16.145,0.,1.);
           float y=p.y-.054-10.255*along;
           float wall=min(abs(p.z+6.971),abs(p.z+1.873));
           float rail=min(min(abs(p.z+5.547),abs(p.z+4.161)),wall);
           float railGlow=falloff((y-.731)*4.213)*exp(-rail*3.381)*smoothstep(.0,1.42,p.x);
           float panels=falloff((y-3.37)*.921)*(.211+.789*sq(cos((p.x+.15)*1.512)));
           float edge=exp(-abs(p.z)*.284);
           float lines=exp(-abs(mod(p.x+.213,2.067)-1.0335)*7.694);
           float queue=falloff((p.x+1.677)*.618);
           float cove=exp(-abs(p.z+8.809)*1.214);
           light=vec3(.139,.108,.083)+warm*(.202+panels+.331*queue+.531*cove)+vec3(1.886,.021,.003)*railGlow;
           light+=vec3(.639,.738,.946)*edge+vec3(.414,.513,.738)*falloff((p.z+3.082)*2.)*railGlow;
           glint=mix(vec3(.195,.228,.293),vec3(.319,.174,.094),along)
             *(.124+fres*.41+panels*.32)+vec3(.312,.032,.014)*railGlow;
           glint+=warm*lines*panels*.426;
           ao=1.-.512*exp(-abs(y)*5.)*float(abs(N.y)<.661);
           if(abs(y)<.091&&p.x<.814){
             float wallDist=min(min(abs(p.x+4.987),abs(p.z+8.834)),abs(p.x-.795));
             float booth=gap(p.xz-vec2(-4.367,-4.068),vec2(.622,2.131));
             ao=1.-.721*exp(-min(wallDist,booth)*3.331);
           }
         }
         if(kind==3.){
           // Short woven gold flecks and a wandering blue figure. Fade
           // each frequency before individual threads start scintillating.
           vec2 t=room>3.5?q.xz:proj;
           vec2 field=t*vec2(1.783,2.136);
           float drift=wave(field)+.316*wave(field*3.11);
           float streak=wave(t*vec2(3.843,32.213)+drift*1.74);
           float detail=1.-smoothstep(4.321,14.115,D);
           float yarn=(grit(floor(t*vec2(142.,117.)))-.5)*(1.-smoothstep(1.834,4.663,D));
           float gold=smoothstep(.824,1.024,streak+.271*drift+.184*yarn)*smoothstep(.541,1.024,drift);
           paint*=.613+drift*.317+(streak-.5)*.711*detail+yarn*.451;
           paint=mix(paint,vec3(.613,.361,.122),gold*.732*(.148+.852*detail));
         }else if(kind==4.){
           vec2 t=proj*.817;
           float vein=wave(t*2.)+.34*wave(t*6.)+.09*wave(t*13.);
           float line=exp(-abs(vein-.686)*21.);
           paint*=.84+.181*vein-.146*line;
         }else if(kind==5.){
           float wood=wave(proj*vec2(39.,2.246))+.31*wave(proj*vec2(93.,2.76));
           paint*=.817+.272*wood;
         }else if(kind==6.){
           float velvet=.721+.482*max(.0,N.y)+.592*fres;
           paint*=velvet;
         }else if(kind==7.&&room<1.5&&p.y<.089&&p.x<.788){
           vec2 a=abs(fract(p.xz*vec2(1.111,1.667)+.5)-.5);
           float seam=1.-smoothstep(.001,.009,min(a.x,a.y));
           paint*=(.852+.227*wave(p.xz*3.)+.121*grit(floor(p.xz*89.)))*(1.-.47*seam);
         }else if(kind==8.){
           float sil=sin(proj.x*35.73+.44*cos(proj.y*.86));
           paint*=.8+.493*sil+.179*sin(proj.x*68.);
         }
         col=paint*light*ao;
         if(kind==1.){
           col+=paint*(glint*1.917+.489*fres)+glint*.083;
         }else if(kind==2.||kind==11.){
           col=paint*(kind==2.?1.757:1.184);
         }else if(kind==4.||kind==5.)col+=glint*(.059+.146*fres);
         else if(kind==6.)col+=vec3(.013,.017,.038)*fres+glint*.028;
         else if(kind==7.||kind==12.){
           col+=glint*(.104+.394*fres);
           if(kind==12.&&n.y>.81){
             col+=vec3(.061,.047,.124)*(.32+.68*sq(cos(q.x*.63)));
             col+=reflectedScene(q,rt,vec3(0.,5.781,-5.846),vec2(12.941,9.066))*(.237+fres*.321);
           }else if(room<1.5){
             if(p.y<.089&&p.x<.788){
               col+=reflectedScene(p,R,vec3(-2.929,1.662,-8.818),vec2(2.074,1.453))*(.128+fres*.247);
               if(R.z>.001){
                 vec2 v=p.xy-R.xy*p.z/R.z;
                 float gap1=gap(v-vec2(.0,1.775),vec2(3.338,1.755));
                 col+=vec3(.257,.314,.448)*exp(-gap1*1.414)*(.33+fres);
               }
             }else if(p.x>.731&&p.z< -4.121){
               float tread=(.5+.5*cos(p.z*761.))*(1.-smoothstep(.52,3.62,D));
               col*=.831+.438*tread;
               col+=vec3(.034,.004,.002)*max(0.,N.y);
             }
           }
         }else if(kind==9.){
           col=glint*.352+paint*light*.51;
           alpha=.134+.413*fres;
           if(room<1.5&&p.x>.359&&p.z< -1.751){
             float grade=.054+10.255*clamp((p.x-.782)/16.145,0.,1.);
             float band=exp(-abs(p.y-grade-.742+R.y*.263)*34.168);
             float b=exp(-abs(p.y-grade-.182-R.y*.119)*18.735);
             vec3 line=p.z> -4.81?vec3(.717,.923,1.):vec3(1.,.029,.006);
             col=vec3(.012,.014,.021)+.119*glint+line*(band*2.091+.231*b);
             alpha=.383+.375*fres;
           }
         }else if(kind==13.){
           float facet=wave(N.xz*16.048);
           float shine=pow(.5+.5*cos((R.x+R.z*.73)*15.+facet*2.65),10.);
           float core=exp(-abs(p.y-13.636)*13.);
           col=paint*(.193+.611*facet+.345*core+1.471*shine);
           col+=vec3(.391,.531,.937)*fres+warm*(1.769*core*shine+.418*facet*facet);
         }else if(kind==10.)col+=glint*.146*paint;
         gl_FragColor=vec4(col,alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   m.name='Palace | '+(zone===4?'auditorium':zone===2?'foyer':'arrival')+(glass?' crystal':'')
   m.userData.noShadow=true;m.userData.palaceZone=zone
   return m
 }
 const ivory=0xf1ddbd,gilt=0xb88947,bronze=0x7d502f,cream=0xffedc7
 const ink=0x12121c,blue=0x243d69,brass=0xd7a762,oak=0x8c5832,light=0xffebb7
 const smoke=0x342c31,rim=0xe4c696,slate=0x333141,pale=0xcfb49c
 function table(k){
   const T=k.T,gCache=new Map(),cache=[]
   const M=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),d=new T.Vector3()
   const unit=new T.Vector3(0,1,0),e=new T.Euler(),color=new T.Color()
   for(let zone of [1,2,4])cache[zone]=[roomLight(k,zone,false),roomLight(k,zone,true)]
   function paint(g,c,f){
     const C=[],uv=[],n=g.attributes.position.count
     color.set(c)
     for(let j=0;j<n;j++){
       C.push(color.r,color.g,color.b);uv.push(f+.219,.1)
     }
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     return g
   }
   function unitGeo(type,n,c,f){
     const key=type*1e12+n*1e10+f*1e8+c
     let g=gCache.get(key)
     if(!g){
       g=type===0?new T.BoxGeometry():type===1?new T.CylinderGeometry(1,1,1,n):new T.SphereGeometry(1,n,5)
       paint(g,c,f);gCache.set(key,g)
     }
     return g
   }
   function art(g,key,hot,tone=0xffffff){
     const [x,y,w,h]=cell[key],A=g.attributes.uv,n=A.count,C=[]
     color.set(tone)
     for(let i=0;i<n;i++){
       const u=(x+2.35+A.getX(i)*(w-4.7))/1024,v=1-(y+2.35+(1-A.getY(i))*(h-4.7))/1024
       A.setXY(i,(hot?11:10)+u,v)
       C.push(color.r,color.g,color.b)
     }
     g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g
   }
   function pose(x,y,z,w,h,b,a=0,t=0,j=0){
     return M.compose(p.set(x,y,z),q.setFromEuler(e.set(t,a,j,'YXZ')),d.set(w,h,b))
   }
   function kit(zone){
     const mat=cache[zone][0],glass=cache[zone][1],G=k.group
     function add(g,f,transform=M){k.add(g,f===9?glass:mat,transform)}
     function B(x,y,z,w,h,b,c,f=0,a=0,t=0,j=0){
       if(w<=.00001||h<=.00001||b<=.00001)return
       add(unitGeo(0,0,c,f),f,pose(x,y,z,w,h,b,a,t,j))
     }
     function R(x,y,z,X,Y,Z,r,c,f=0,n=7){
       const L=d.set(X-x,Y-y,Z-z).length()
       if(L<=.00001||r<=0)return
       q.setFromUnitVectors(unit,d.normalize())
       M.compose(p.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5),q,d.set(r,L,r))
       add(unitGeo(1,n,c,f),f)
     }
     function O(x,y,z,w,h,b,c,f=0,a=0,t=0,j=0,n=8){
       add(unitGeo(2,n,c,f),f,pose(x,y,z,w,h,b,a,t,j))
     }
     const labels=new Map()
     function image(key,x,y,z,w,h,hot=false,a=0,t=0,j=0){
       const id=key+Number(hot)
       let g=labels.get(id)
       if(!g){
         const plaque=key==='crest'||key==='lyre'
         g=art(plaque?new T.CircleGeometry(.5,24):new T.PlaneGeometry(),key,hot)
         labels.set(id,g)
       }
       add(g,0,pose(x,y,z,w,h,1,a,t,j))
     }
     function mesh(P,I,c,f=0,U=null,key=null){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(P,3))
       g.setIndex(I);g.computeVertexNormals()
       if(U&&key){
         g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
         art(g,key,f===11,c)
       }else paint(g,c,f)
       k.add(g,f===9?glass:mat)
     }
     function strip(pts,c,f=0,key=null,repeats=1){
       const P=[],I=[],U=[],n=pts.length-1
       for(let i=0;i<n;i++){
         const j=P.length/3
         P.push(...pts[i][0],...pts[i+1][0],...pts[i+1][1],...pts[i][1])
         I.push(j,j+1,j+2,j,j+2,j+3)
         if(key){
           const a=i*repeats/n%1,b=min(1,a+repeats/n)
           U.push(a,0,b,0,b,1,a,1)
         }
       }
       mesh(P,I,c,f,U,key)
     }
     function pipe(pts,r,c,f=1,n=6){
       for(let i=1;i<pts.length;i++)R(...pts[i-1],...pts[i],r,c,f,n)
     }
     function circle(x,y,z,a,b,r,c,f=1,n=30,start=0,end=TAU){
       const pts=[]
       for(let i=0;i<=n;i++){
         const t=start+(end-start)*i/n
         pts.push([x+a*cos(t),y,z+b*sin(t)])
       }
       pipe(pts,r,c,f)
     }
     function tile(key,x,y,z,w,h,n,m){
       for(let i=0;i<n;i++)for(let j=0;j<m;j++){
         image(key,x+((i+.5)/n-.5)*w,y+((j+.5)/m-.5)*h,z,w/n,h/m)
       }
     }
     function frame(x,y,z,w,h,c=gilt,d=.061){
       for(let s of S){
         B(x+s*(w-d)*.5,y,z,d,h,d,c,1)
         B(x,y+s*(h-d)*.5,z,w-d*1.96,d,d,c,1)
       }
     }
     return {k,T,G,B,R,O,add,mesh,strip,pipe,circle,image,tile,frame,mat,glass}
   }
   return [kit(1),kit(2),kit(4)]
 }
 function arrival(t){
   const {k,B,R,G,image,frame,strip,mesh}=t
   function entrance(){
     // Two clear leaves, flanked by the four glazed side panels.
     B(-.591,st-.108,-4.452,8.935,.216,9.265,0x716052,7)
     B(-5.007,2.116,-4.451,.227,4.448,9.378,0x52362a,5)
     B(-2.061,2.217,-9.064,6.168,4.588,.205,0x1d1c25)
     B(-1.989,4.112,-4.826,6.218,.267,9.597,0x876c51,5)
     B(2.219,1.873,-1.689,2.92,3.917,.178,0x34323a,7)
     B(2.291,3.697,-.942,2.95,.558,1.697,bronze)
     B(3.654,1.877,-.899,.263,3.907,1.683,0x322529,5)
     for(let s of S){
       for(let i=0;i<2;i++){
         const x=s*(1.695+1.128*i)
         B(x,1.715,.037,1.078,3.217,.049,0x546173,9)
         for(let q of S)B(x+q*.529,1.749,.022,.069,3.349,.157,bronze,1)
         for(let y of [.172,1.038,3.314])B(x,y,.044,1.097,y===.172?.213:.094,.164,gilt,1)
         B(x-s*.378,1.359,.196,.038,1.182,.051,brass,1)
         for(let y of [.882,1.861])B(x-s*.378,y,.132,.051,.044,.161,brass,1)
       }
       B(s*1.136,1.762,.043,.144,3.459,.244,bronze,1)
       G(s*1.073,0,.032,-s*PI*.5,()=>{
         B(-s*.543,1.746,0,1.065,3.263,.051,0x6c7a80,9)
         B(-s*1.048,1.753,.016,.063,3.354,.097,gilt,1)
         for(let y of [.168,1.093,3.292])B(-s*.524,y,.036,1.087,.131,.093,gilt,1)
         if(s<0)B(.927,1.379,.103,.045,1.211,.051,brass,1)
       })
       B(s*3.384,1.702,.015,.114,3.508,.273,bronze,1)
     }
     B(0,3.396,.015,6.908,.163,.196,gilt,1)
   }
   function boxOffice(){
     // A compact seating diagram, generated from the same curved rows
     // as the orchestra stalls. The wall is visible through the glass
     // sidelights beside the pair of open street doors.
     G(2.21,0,-1.581,0,()=>{
       B(0,1.671,.048,1.901,2.788,.101,0x161722,7)
       frame(0,1.678,.117,1.978,2.853,brass,.044)
       image('foyer',0,2.754,.119,1.711,.212,true)
       image('orchestra',0,2.409,.119,1.217,.159,true)
       B(0,2.18,.104,.899,.07,.025,gilt,1)
       const P=[],I=[]
       function arc(a,b,d,n){
         for(let i=0;i<n;i++){
           const x=a+(b-a)*i/n,X=a+(b-a)*(i+1)/n,y=2.29-(d-cut(x))*.05,Y=2.29-(d-cut(X))*.05
           const j=P.length/3
           P.push(x*.071,y,.123,X*.071,Y,.123,X*.071,Y-.018,.123,x*.071,y-.018,.123)
           I.push(j,j+1,j+2,j,j+2,j+3)
         }
       }
       for(let row of orch){
         arc(-row.n*.531,row.n*.531,row.z,6)
         if(row.side)for(let s of S)arc(8.177*s,(8.177+row.side*.511)*s,row.z,2)
       }
       mesh(P,I,0xf1c584,2)
       image('hearing',0,.759,.129,.964,.476,true)
       for(let x of [-1.066,1.065])B(x,1.777,.053,.031,3.276,.056,light,2)
     })
     // Ticket window and event graphics on the left facing the queue.
     G(-4.883,0,-4.068,PI*.5,()=>{
       B(0,1.822,.064,4.394,3.499,.176,0x36231e,5)
       B(0,1.654,.177,3.972,1.687,.073,0x302632,7)
       frame(0,1.651,.221,4.016,1.792,brass)
       B(0,1.669,.263,.048,1.739,.069,gilt,1)
       B(0,.96,.658,4.263,.158,1.001,ivory,4)
       B(0,.493,.512,4.133,.866,.891,oak,5)
       for(let s of S){
         const x=s*.967
         B(x,1.163,.442,.58,.302,.166,ink)
         B(x,1.161,.526,.514,.226,.026,0x122142,2)
         image('foyer',x,1.161,.547,.423,.061,true)
         B(x,1.692,.233,.309,.308,.051,bronze,1)
         image('grille',x,1.692,.266,.253,.254)
         B(x+.373,1.081,.96,.202,.068,.247,blackCard,7)
         B(x+.373,1.115,.923,.14,.023,.083,0x3883b9,2)
         B(x,1.041,.917,.373,.02,.139,0x705140,1)
         B(x,1.054,.917,.259,.012,.061,ink)
       }
       image('boxOffice',0,2.942,.195,3.236,.536,true)
       B(0,3.357,.227,4.271,.066,.111,light,2)
     })
     G(-2.081,0,-8.947,0,()=>{
       B(-.839,1.657,.048,2.289,3.143,.126,ink)
       image('foyer',-.848,2.704,.129,1.989,.249,true)
       image('scene',-.848,1.662,.129,2.074,1.453,true)
       image('hearing',-.848,.568,.129,1.096,.548,true)
       for(let y of [.902,2.453])B(-.848,y,.128,2.05,.019,.024,gilt,1)
       frame(-.839,1.62,.155,2.213,3.082,brass)
       B(1.315,2.169,.104,1.834,1.011,.138,ink)
       image('orchestra',1.292,2.347,.196,1.683,.251,true)
       B(1.286,1.948,.201,.717,.059,.049,cream,2)
       for(let s of S)B(1.557,1.952+s*.067,.202,.218,.063,.058,cream,2,0,0,-s*.663)
       for(let x of [-2.007,.331,2.454])B(x,1.877,.109,.036,3.556,.064,light,2)
     })
     for(let x of [-4.331,-1.842,.249]){
       for(let j=0;j<5;j++)R(x,3.961,-1.185-j*1.665,x,4.012,-1.185-j*1.665,.077,light,2,7)
     }
     for(let z of [-1.216,-3.779,-7.784])B(-1.953,3.914,z,6.064,.147,.121,0xb18958,1)
   }
   function steps(){
     const a=atan2(rise,run),L=hypot(run,rise),x=(first+last)*.5,y=(st+upper)*.5
     const n=54
     for(let j=0;j<3;j++){
       const [v,W]=upways[j],w=j===2?W+.226:W+.058
       B(x,y-.163,v,L+.119,.171,w,0x17151b,7,0,0,a)
       for(let i=0;i<n;i++){
         const X=first+run*(i+.5)/n,Y=st+rise*(i+.5)/n
         B(X,Y-.106,v,run/n+.001,.212,w,j===2?0x958f84:0x1e1e23,j===2?4:7)
         B(X-run*.5/n+.028,Y+.011,v,.043,.023,w-.025,j===2?0xb7a98a:0x5d4139,1)
         if(j!==2)for(let s of S)B(X,Y+.009,v+s*(w*.5-.061),run/n-.031,.017,.031,0xf0a140,1)
       }
     }
   }
   function glassRails(){
     const a=atan2(rise,run),L=hypot(run,rise),x=(first+last)*.5,y=(st+upper)*.5
     for(let i=0;i<rail.length;i++){
       const v=rail[i],step=i===3
       if(!step){
         B(x,y+.498,v,L+.532,.894,.053,0x495766,9,0,0,a)
         B(x,y+.124,v,L+.241,.261,.112,0x141417,7,0,0,a)
         const accent=i===2?0xc2e6ff:0xff2b0a
         B(x,y+.883,v,L+.383,.024,.093,accent,2,0,0,a)
         B(x,y+1.001,v,L+.468,.088,.102,0x0c0b0f,7,0,0,a)
         for(let e of [0,1]){
           const U=e?last:first,Y=e?upper:st,s=e?1:-1
           const X=U+s*.326
           B(X,Y+.592,v,.556,.861,.067,0x596470,9)
           B(X,Y+.991,v,.632,.086,.102,0x151217,7)
           R(X+s*.261,Y+.982,v,X+s*.264,Y+.17,v,.056,ink,7,7)
         }
       }else R(first,st+.921,v,last,upper+.921,v,.048,brass,1,8)
       for(let j=0;j<=8;j++){
         const u=first+j*run/8,Y=grade(u)
         R(u,Y-.066,v,u,Y+.947,v,.022,step?gilt:0x3b3537,1,6)
       }
     }
   }
   function ceiling(){
     // A shallow stepped ceiling fits beneath the western rear stalls.
     // The incline opens into the full-height foyer beyond that wall.
     const head=u=>u<rearU?min(9.972,grade(u)+3.631):14.753
     const pts=[first-.176,1.801,3.868,5.935,8.002,10.069,11.879,11.971,14.192,16.439,last+.086]
     for(let i=1;i<pts.length;i++){
       const u=pts[i-1],U=pts[i],y=head(u),Y=head(U)
       for(let z of [-7.121,-1.691]){
         if(z< -7&&u>12.01)continue
         strip([[[u,grade(u)-.178,z],[u,y+.063,z]],[[U,grade(U)-.178,z],[U,Y+.063,z]]],0x25232a,7)
         if(i<pts.length-1)B(U,(Y+grade(U))*.5,z+.011,.043,Y-grade(U),.049,0x4a4041,1)
       }
       if(u>=11.969)continue
       strip([[[u,y,-7.167],[u,y,-1.652]],[[U,Y,-7.167],[U,Y,-1.652]]],0x92623f,5)
       B(u,y-.052,-4.408,.113,.189,5.534,0x57412d,1)
       B(u+.038,y-.113,-4.414,.076,.051,5.441,light,2)
       if(i<7)for(let z of [-6.24,-4.879,-3.105]){
         const X=u+.523
         R(X,head(X)-.065,z,X,head(X)+.041,z,.072,cream,2,8)
       }
     }
     for(let v of [-7.029,-1.756]){
       R(first,st+1.218,v,rearU,grade(rearU)+1.218,v,.039,gilt,1,8)
     }
   }
   const blackCard=0x11131d
   k.phases(entrance,boxOffice,steps,glassRails,ceiling)
 }
 function landing(t){
   const {k,B,G,R,strip,image,frame,mesh}=t
   const F=upper
   function corridor(){
     B(15.652,F-.136,-16.913,7.813,.272,19.542,blue,3)
     B(18.202,F-.139,-4.152,2.702,.278,6.177,blue,3)
     B(19.593,F+2.212,-13.894,.198,4.992,24.992,0xbca982,4)
     B(15.826,F+2.371,-1.385,7.801,5.013,.158,oak,5)
     B(15.819,F+2.302,-26.573,7.909,4.923,.172,smoke,5)
     B(15.902,F+4.776,-13.859,7.822,.283,25.411,0x895e40,5)
     B(14.492,F+.426,-7.172,5.11,.823,.143,0x70665d,4)
     B(14.481,F+.947,-7.184,5.129,.271,.059,0x8194a3,9)
     R(12.036,F+1.137,-7.151,17.013,F+1.137,-7.151,.052,brass,1)
     B(15.762,F+4.108,-4.111,7.542,.481,5.982,oak,5)
     B(15.756,F+3.821,-6.919,7.52,.088,.091,light,2)
     image('orchestra',15.737,F+3.578,-7.021,3.406,.399,true,PI)
     for(let i=0;i<15;i++){
       const z=-1.977-i*1.658
       B(19.393,F+2.071,z,.114,4.141,1.538,0x8b7b72,4)
       B(19.249,F+2.084,z-.773,.068,4.068,.046,light,2)
       B(19.279,F+2.078,z+.79,.167,4.158,.081,0x8e633b,1)
     }
     for(let w of [12.176,19.281]){
       B(w,F+4.293,-15.905,.843,.606,20.906,0x886545,5)
       B(w,F+4.013,-15.873,.841,.033,20.688,0xe4a64c,1)
     }
     // Projected inset light behind each chandelier.
     for(let j=0;j<6;j++){
       const z=-7.809-j*3.414
       B(15.726,F+4.496,z,6.438,.086,3.003,0x344875,0)
       B(15.752,F+4.223,z+1.641,6.708,.632,.327,oak,5)
       for(let s of S){
         B(15.717+s*2.977,F+4.411,z,.089,.101,3.078,0x7187ff,2)
         B(15.725,F+4.425,z+s*1.437,5.851,.062,.091,0x708fff,2)
       }
     }
     B(19.284,F+.129,-13.982,.099,.286,24.603,bronze,1)
     for(let z of [-8.654,-11.617,-14.58,-17.543,-20.506]){
       R(18.957,F+.061,z,18.957,F+.923,z,.027,0x211b16,1,6)
       R(18.957,F+.034,z,18.957,F+.083,z,.143,smoke,1,8)
       if(z> -20)B(18.955,F+.874,z-1.482,.032,.062,2.991,ink)
     }
     G(17.787,F,-1.491,PI,()=>{
       B(0,1.277,.05,2.311,2.617,.11,0x171421,5)
       frame(0,1.273,.136,2.382,2.642,bronze,.077)
       for(let s of S){
         const x=s*.55
         B(x,1.258,.096,1.042,2.511,.067,0x805032,5)
         B(x,1.181,.174,.841,.107,.064,ink)
         B(x,1.213,.207,.907,.077,.053,brass,1)
         B(x,.16,.123,.993,.244,.061,bronze,1)
       }
       B(0,2.86,.041,1.221,.404,.087,0x371127)
       image('exit',0,2.86,.097,1.116,.297,true)
     })
   }
   function pendants(start){
     for(let j=start;j<start+2;j++){
       const x=15.524,z=-7.809-j*3.414,y=F+3.418
       const P=[],I=[],C=[]
       const n=127
       for(let q=0;q<n;q++){
         const a=q*TAU/n,s=sin(a),c=cos(a)
         const X=x+1.218*c,Z=z+1.218*s
         const dy=.143+.029*sin(q*5.191)+.017*cos(q*2)
         const Y=y-.114+.011*sin(3.214*q)
         // Each cut-glass drop has two flat facets. Do not interpolate
         // normals across this 26 mm edge or reflections shimmer in motion.
         const i=P.length/3
         P.push(X-.026*s,Y-dy,Z+.026*c,X-.026*s,Y+dy,Z+.026*c,
           X+.039*c,Y-dy-.038,Z+.039*s,X+.039*c,Y+dy,Z+.039*s,
           X+.039*c,Y-dy-.038,Z+.039*s,X+.039*c,Y+dy,Z+.039*s,
           X+.026*s,Y-dy,Z-.026*c,X+.026*s,Y+dy,Z-.026*c)
         I.push(i,i+1,i+2,i+2,i+1,i+3,i+4,i+5,i+6,i+6,i+5,i+7)
         C.push([[x+1.19*c,y-.147,z+1.19*s],[x+1.19*c,y+.044,z+1.19*s]])
         if(q%32===0&&q<124)R(X,y+.042,Z,X,F+4.46,Z,.012,brass,1,4)
       }
       C.push(C[0])
       strip(C,0xfdecbe,2)
       strip(C.map(([a,b])=>[b,[a[0],y+.078,a[2]]]),gilt,1)
       mesh(P,I,0xdba463,13)
       strip(C.map(([a,b])=>[[x+.929*(a[0]-x),y-.085,z+.929*(a[2]-z)],[a[0],y-.079,a[2]]]),0xedde9d,2)
     }
   }
   function fixtures(){
     G(15.619,F,-26.383,0,()=>{
       B(0,.54,1.469,5.167,1.137,.773,0x6d4930,5)
       B(0,1.137,1.459,5.317,.133,1.013,ivory,4)
       B(0,2.088,.066,5.111,3.292,.119,0x453127,7)
       for(let j=0;j<3;j++){
         const y=1.303+j*.463
         B(0,y,.206,4.812,.093,.476,bronze,1)
         B(0,y+.049,.339,4.711,.019,.043,light,2)
         for(let i=-9;i<=9;i++){
           const x=i*.211,h=.2+.054*cos(x*4.22+j)
           const a=[0x4b5333,0xb7834a,0x74432b,0x61655b][(13+i+j)%4]
           B(x,y+.044+.5*h,.307,.118,h,.106,a,7)
           B(x,y+.081+h,.316,.054,.126,.052,brass,1)
           B(x,y+.166,.369,.079,.063,.021,0xe7cfad)
         }
       }
       B(0,3.264,.136,1.945,.897,.161,ink)
       image('drinks',0,3.268,.228,1.677,.394,true)
       B(0,.166,1.863,5.112,.131,.113,gilt,1)
       B(0,1.011,1.884,5.119,.051,.079,0xf8cc79,2)
       for(let j=-13;j<=13;j++)B(j*.184,.618,1.856,.114,.766,.039,0x81543c,5)
       for(let s of S){
         B(1.62*s,1.341,1.409,.337,.301,.166,ink)
         image('drinks',1.62*s,1.367,1.499,.296,.065,true)
       }
     })
     G(12.113,F,-13.433,PI*.5,()=>{
       B(0,.504,.824,4.167,1.051,1.144,ivory,4)
       B(0,1.122,.829,4.281,.199,1.228,0x2a201d,7)
       B(0,2.591,.129,1.973,1.163,.116,ink)
       image('hearing',0,2.591,.198,1.899,1.055,true)
       B(0,.99,1.414,4.048,.033,.079,0xf9cd92,2)
       B(0,.097,1.391,4.106,.13,.106,gilt,1)
       for(let j=-1;j<2;j++){
         B(1.024*j,1.419,.637,.436,.337,.153,black)
         image('hearing',1.024*j,1.421,.718,.385,.224,true)
         B(1.024*j,1.232,1.14,.421,.034,.169,0x453a3a)
         B(1.024*j,1.253,1.137,.384,.022,.112,0xc8b697)
         R(.329+1.024*j,1.173,.99,.329+1.024*j,1.368,.99,.067,gilt,1)
       }
     })
   }
   function entrances(){
     // The short portal through the rear auditorium wall. Doors lie open
     // against the inner side jambs. Keep the glass fanlight above them.
     for(let x of mainDoors)G(rearU,F,stageV-x,PI*.5,()=>{
       for(let s of S){
         B(s*1.319,1.442,.041,.161,2.911,.423,bronze,1)
         B(s*1.247,1.333,-.673,.092,2.643,1.286,0x251c23,5)
         B(s*1.193,1.338,-1.109,.061,.663,.056,gilt,1)
         B(s*1.303,3.312,.126,.085,1.341,.264,gilt,1)
         for(let j=1;j<4;j++)B(s*j*.314,3.339,.086,.037,1.314,.162,brass,1)
         B(s*1.749,1.445,.176,.079,2.919,.071,light,2)
       }
       B(0,3.301,.028,2.692,1.387,.104,0x6a553a,7)
       for(let y of [2.647,3.942])B(0,y,.051,3.005,.144,.341,bronze,1)
       image('foyer',0,2.962,.194,2.241,.291,true)
     })
   }
   const black=0x18151c
   k.phases(corridor,function stairRings(){pendants(0)},function deskRings(){pendants(2)},
     function barRings(){pendants(4)},fixtures,entrances)
 }
 // One moulded seat repeated through all the rows. The stall seat has
 // stitched piping, a brass plate and timber arms. Upper levels have a
 // reduced profile. Only the two prototypes allocate vertex buffers.
 function chair(T,fine){
   const P=[],I=[],C=[],U=[],color=new T.Color()
   const plush=0x314e83,back=0x1a2c54,edge=0x556b99
   function v(x,y,z,c,f){
     const j=P.length/3
     color.set(c);P.push(x,y,z);C.push(color.r,color.g,color.b);U.push(f+.234,.1)
     return j
   }
   function join(a,b){
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       I.push(a[i],b[i],b[j],a[i],b[j],a[j])
     }
   }
   function end(r,reverse){
     for(let i=1;i<r.length-1;i++){
       if(reverse)I.push(r[0],r[i+1],r[i]);else I.push(r[0],r[i],r[i+1])
     }
   }
   function block(x,y,z,w,h,d,c,f){
     const a=[],b=[]
     for(let q of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const X=x+q[0]*w*.5,Z=z+q[1]*d*.5
       a.push(v(X,y-h*.5,Z,c,f));b.push(v(X,y+h*.5,Z,c,f))
     }
     join(a,b);end(a,false);end(b,true)
   }
   const path=fine?[[-.208,.289],[-.224,.776],[-.201,.842],[-.152,.884],[-.084,.904],
     [0,.909],[.084,.904],[.152,.884],[.201,.842],[.224,.776],[.208,.289]]:
     [[-.211,.324],[-.219,.815],[-.146,.893],[.146,.893],[.219,.815],[.211,.324]]
   const rings=fine?[[.891,-.059,plush],[.998,-.039,plush],[1.009,-.014,edge],[1,.021,back],[.933,.044,back]]:
     [[.938,-.044,plush],[1,.013,edge],[.969,.046,back]]
   let a
   for(let [s,d,c] of rings){
     const b=path.map(([x,y])=>v(x*s,.596+(y-.596)*s,.148+y*.154+d-x*x*.623,c,6))
     if(a)join(a,b);else end(b,false)
     a=b
   }
   end(a,true)
   block(0,.434,-.036,.448,.117,.423,plush,6)
   if(fine){
     block(0,.372,-.018,.428,.064,.382,back,6)
     block(0,.722,.309,.094,.033,.016,brass,1)
   }
   for(let s of S){
     block(s*.237,.314,.026,.041,.647,.123,0x211b1b,1)
     block(s*.238,.628,-.021,.063,.047,.426,0x55322a,1)
     if(fine)block(s*.237,.036,.046,.071,.071,.322,0x201b1e,1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setIndex(I);g.computeVertexNormals()
   return g
 }
 const decks=[
   {front:11.779,curve:.0164,floor:4.631,rise:.212,pitch:.804,rows:13,central:14},
   {front:13.666,curve:.0198,floor:9.416,rise:.313,pitch:.787,rows:11,central:16}]
 function rows(t,upperTier){
   const {T,k,mat}=t,list=[]
   const place=(x,y,z,a)=>list.push([x,y,z,a])
   if(!upperTier){
     for(const row of orch)for(let s of S){
       for(let j=-row.side;j<row.n;j++){
         const x=(j<0?8.449+(-1-j)*.511:(j+.5)*.531)*s,z=row.z-cut(x)
         place(x,slope(z)-.003,z,atan2(x,34))
       }
     }
   }else for(const deck of decks){
     for(let i=0;i<deck.rows;i++){
       const y=deck.floor+i*deck.rise
       for(let s of S)for(let j=-11;j<deck.central/2;j++){
         if(j< -8&&i===deck.rows-1)continue
         const x=s*(j<0?deck.central*.266+1.326+(-1-j)*.529:(j+.5)*.534)
         const z=deck.front+(i+.637)*deck.pitch-deck.curve*x*x
         place(x,y,z,atan2(x,27))
       }
     }
   }
   const g=chair(T,!upperTier),mesh=new T.InstancedMesh(g,mat,list.length)
   const q=new T.Matrix4(),col=new T.Color(),rng=k.rng(524)
   mesh.name=upperTier?'Palace | dress circle and balcony':'Palace | orchestra stalls'
   mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false
   for(let j=0;j<list.length;j++){
     const [x,y,z,a]=list[j]
     mesh.setMatrixAt(j,q.makeRotationY(a).setPosition(x,y,z))
     const w=.847+.263*rng()
     mesh.setColorAt(j,col.setRGB(w,w,w*.951))
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   mesh.computeBoundingSphere()
   g.addEventListener('dispose',()=>mesh.dispose())
   k.parent.add(mesh)
 }
 function auditorium(t){
   const {B,R,G,image,tile,frame,pipe,strip}=t
   const floor=slope(rear)
   B(0,floor-.116,22.856,24.653,.232,3.049,blue,3)
   B(0,.065-.132,.058,24.668,.264,1.962,ink,7)
   const h0=slope(1.03),h1=slope(21.338)
   B(0,(h0+h1)*.5-.129,11.184,24.687,.258,hypot(20.351,h1-h0),blue,3,0,-atan2(h1-h0,20.308))
   // A standing rail and three structural piers under the first circle.
   for(let i of [-1,0,1]){
     const X=8.109*i
     B(X,2.987,21.605,.463,3.571,.459,pale,4)
     for(let y of [floor+.188,4.161])B(X,y,21.605,.61,.298,.638,gilt,1)
     B(X,4.414,21.605,.747,.217,.859,ivory)
     for(let j=-2;j<=2;j++)B(X+j*.076,2.863,21.842,.032,2.488,.041,gilt,1)
   }
   for(let [x,w] of [[0,6.223],[-8.997,6.536],[8.997,6.536]]){
     B(x,2.987,rear,w,3.775,.197,0x9f7e65,5)
     B(x,1.522,rear-.129,w,.344,.095,bronze,1)
     for(let j of [-1,1]){
       B(x+j*w*.333,2.773,rear-.117,.119,2.187,.063,gilt,1)
       B(x+j*w*.333,3.162,rear-.171,.083,.668,.084,light,2)
     }
   }
   B(0,9.955,rear,24.587,11.931,.268,0x65412f,5)
   for(let x of mainDoors){
     B(x,4.284,rear,2.688,.841,.196,oak,5)
     image('exit',x,4.177,rear-.112,.853,.259,true,PI)
   }
   for(let s of S){
     B(s*12.347,7.897,12.018,.236,16.288,25.33,0x584036)
     G(s*12.207,0,12.251,-s*PI*.5,()=>{
       B(0,1.013,.025,24.37,1.775,.106,0x996642,5)
       for(let y of [.521,1.819])B(0,y,.056,24.33,.113,.197,brass,1)
       tile('paper',0,8.147,.115,24.328,12.591,11,5)
       B(0,14.436,.064,24.369,.396,.249,ivory,4)
       for(let i=0;i<6;i++){
         const x=-10.085+i*4.041
         frame(x,9.341,.161,3.832,9.389,ivory,.118)
         frame(x,9.222,.172,3.521,9.006,gilt,.041)
         B(x+1.982,8.144,.149,.218,12.391,.152,0x645144,4)
         if(i%2){
           B(x,2.937,.279,.196,.626,.182,gilt,1)
           B(x,3.033,.347,.156,.526,.134,light,2)
         }
       }
       for(let q of S){
         const x=q*7.397,y=slope(12.251+s*x)
         B(x,y+1.29,.169,1.678,2.718,.176,ivory,4)
         B(x,y+1.219,.284,1.394,2.578,.073,0xbc9972,5)
         for(let d of S){
           const w=x+d*.332
           for(let [Y,H] of [[.564,.817],[1.763,1.233]])frame(w,y+Y,.337,.597,H,bronze,.028)
           B(w,y+1.087,.427,.533,.077,.089,bronze,1)
           B(w,y+1.114,.463,.578,.043,.052,brass,1)
         }
         B(x,y+2.671,.306,1.988,.153,.356,gilt,1)
         B(x,y+2.839,.291,1.775,.104,.251,ivory)
         image('exit',x,y+2.461,.364,.702,.173,true)
       }
     })
   }
   // The orchestra rail is a visible limit between the aisle and pit.
   const points=[]
   for(let i=-6;i<=6;i++){
     const x=i*1.129,z=1.292-.005*x*x
     points.push([x,.79,z])
     R(x,.036,z,x,.789,z,.031,bronze,1,6)
   }
   pipe(points,.043,gilt,1)
   strip(points.map(([x,y,z])=>[[x,.052,z],[x,.592,z]]),0x19202d,5)
 }
 function balcony(t,deck){
   const {B,R,G,strip,pipe,image,frame}=t
   const {front,curve,floor,rise,pitch,rows}=deck,steps=24
   function path(add,y){
     const a=[]
     for(let i=0;i<=steps;i++){
       const x=(i/steps-.5)*24.466
       a.push([x,y,front+add-curve*x*x])
     }
     return a
   }
   function surface(a,b,c,f=0,key,n){
     strip(a.map((q,i)=>[q,b[i]]),c,f,key,n)
   }
   // Two raked galleries. Build the underside as a single curved ribbon
   // and keep the tread sections above in register with the seat backs.
   const lip=path(.012,floor-.247)
   surface(lip,path(.012,floor+.719),ivory)
   surface(path(.004,floor-.021),path(.004,floor+.486),0xffffff,10,'reed',12)
   surface(path(-.011,floor+.495),path(-.011,floor+.672),0xffffff,10,'wave',12)
   surface(path(-.017,floor-.277),path(-.017,floor-.087),0xffffff,10,'leaf',12)
   for(let [d,r,c] of [[-.296,.081,gilt],[-.042,.062,brass],[.703,.049,gilt],[.84,.038,bronze]]){
     pipe(path(-.034,floor+d),r,c,1,6)
   }
   const rail=path(-.039,floor+.809)
   for(let [x,y,z] of rail)R(x,y-.181,z,x,y+.091,z,.026,bronze,1,5)
   // Let the upper soffit rise over the final dress-circle rows instead
   // of cutting through the backs of the seats and the aisle below.
   const rake=deck===decks[1]?.039:-.019
   const end=lip.map(([x,y,z])=>[x,floor-.399+(rear-z)*rake,rear+.035])
   surface(path(.073,floor-.399),end,pale,4)
   surface(path(.076,floor-.417),lip,gilt,1)
   for(let i=0;i<rows;i++){
     const z=i*pitch,y=floor+i*rise
     surface(path(z,y),path(z+pitch,y),blue,3)
     if(i)surface(path(z,y-rise),path(z,y),0x30282a)
   }
   surface(path(rows*pitch,floor+(rows-1)*rise),end.map(([x,y,z])=>[x,floor+(rows-1)*rise,z]),blue,3)
   for(let j=0;j<6;j++){
     const d=1.213+j*1.967
     if(front+d>23.7)continue
     const y=floor-.424+d*rake
     surface(path(d-.056,y),path(d+.056,y),0x9c7250,1)
     for(let i=-3;i<=3;i++){
       const x=i*3.356,z=front+d-curve*x*x,a=atan2(2*curve*x,1)
       B(x,y-.024,z,.287,.066,.126,bronze,1,a)
       B(x,y-.063,z,.242,.019,.087,0xffe39a,2,a)
     }
   }
   const y=floor+rise*(rows-1)
   for(let s of S){
     B(10.7*s,y+1.071,rear-.188,2.283,2.288,.146,oak,5)
     frame(10.7*s,y+1.036,rear-.303,1.887,2.147,ivory,.133)
     image('exit',10.7*s,y+1.897,rear-.408,.784,.196,true,PI)
     G(s*11.291,0,19.742,0,()=>{
       R(0,y+.783,3.794,0,y-2.227,-4.111,.043,brass,1,7)
     })
   }
 }
 function boxRow(t){
   const {B,G,R,O,image,strip,pipe,frame}=t
   // The curved lip of a small private box. Keep a real soffit and
   // separate brass rail so silhouettes read from below and above.
   function box(w,d,h,n,pattern=true){
     function edge(y,r=1){
       const pts=[]
       for(let i=0;i<=n;i++){
         const a=(i/n-.5)*PI*.9521
         pts.push([sin(a)*w*r,h+y,d*cos(a)*r])
       }
       return pts
     }
     function face(a,b,c,f,key,repeats=1){strip(a.map((q,i)=>[q,b[i]]),c,f,key,repeats)}
     face(edge(-.248),edge(.615),ivory)
     face(edge(-.139,1.018),edge(.403,1.018),0xffffff,10,'reed',n>8?3:2)
     face(edge(.414,1.016),edge(.581,1.016),0xffffff,10,'wave',2)
     face(edge(-.28,1.019),edge(-.132,1.019),0xffffff,10,'leaf',2)
     face(edge(-.307),edge(-.503,.366),pale,4)
     face(edge(-.514,.366),edge(-.531,.001),cream)
     face(edge(-.027,.997),edge(-.016,.001),0x291d28)
     for(let [y,r] of [[-.292,.047],[.625,.045],[.776,.032]])pipe(edge(y,1.018),r,gilt,1,6)
     for(let j of [0,n*.5,n]){
       const [x,y,z]=edge(.641,1.018)[j]
       R(x,y,z,x,y+.161,z,.023,gilt,1,5)
     }
     if(pattern){
       O(0,h-.302,d+.052,.143,.183,.094,brass,1)
       image('crest',0,h-.292,d+.154,.376,.375)
     }
   }
   function fan(s){
     G(s*9.497,0,1.746,-s*.62,()=>{
       const width=2.054,spring=7.107
       B(0,4.468,-.126,4.408,9.061,.298,bronze,5)
       for(let level of [0,4.244]){
         B(0,level+1.58,.102,2.728,3.091,.192,0x402f2c,5)
         B(0,level+1.463,.236,1.684,2.664,.155,0x815437,5)
         for(let i of S){
           B(i*.398,level+1.45,.317,.737,2.459,.121,0x795138,5)
           frame(i*.398,level+1.452,.408,.593,2.118,gilt,.047)
           B(i*1.117,level+1.607,.331,.289,2.983,.279,ivory,4)
           B(i*1.137,level+2.883,.421,.401,.256,.432,gilt,1)
         }
         B(0,level+2.907,.412,2.888,.184,.416,pale,4)
       }
       box(1.971,1.267,4.302,12)
       for(let i of S){
         B(i*2.118,spring*.5,.382,.286,spring,.377,ivory,4)
         B(i*2.097,spring*.5,.593,.137,spring,.167,brass,1)
       }
       const arc=(r,z)=>Array.from({length:25},(_,i)=>[width*r*cos(PI*i/24),spring+2.023*r*sin(PI*i/24),z])
       for(let [r,c,n] of [[1.135,gilt,.135],[1.045,ivory,.108],[.93,bronze,.075],[.881,light,.037]])
         pipe(arc(r,.563),n,c,c===light?2:1,6)
       const rim=arc(.925,.423),neck=arc(.152,.33)
       strip(rim.map((q,i)=>[q,neck[i]]),0xe8c698)
       for(let j=0;j<25;j++)R(...rim[j],...neck[j],.029,j%2===0?brass:cream,j%2===0?1:2,6)
       O(0,spring+.113,.511,.553,.302,.238,light,2)
       for(let j of [-1,0,1]){
         R(j*.348,spring+.363,.71,j*.551,spring-.173,.792,.042,gilt,1,6)
         O(j*.572,spring+.265,.789,.129,.213,.121,cream,2)
       }
       image('crest',0,9.844,.526,1.553,1.558)
       for(let j of S){
         O(j*.966,9.507,.621,.42,.173,.124,gilt,1,0,0,j*-.426)
         O(j*1.331,9.314,.59,.221,.121,.087,brass,1)
       }
     })
   }
   function side(s){
     G(s*11.901,0,6.463,-s*PI*.5,()=>{
       box(1.286,1.366,4.729,10)
       B(0,5.551,-.211,1.641,2.024,.264,ivory,4)
       frame(0,5.57,-.051,1.473,1.873,gilt)
     })
     // Five successive upper boxes each side, with a curved front,
     // latticework and a descending soffit over the wallpaper.
     for(let j=0;j<5;j++){
       const z=4.24+j*1.687,y=6.824+j*.483
       G(s*11.814,0,z,-s*PI*.5,()=>{
         box(.906,1.226,y,8)
         B(0,y+.21,-.171,1.584,.349,.466,blue,6)
         B(0,y+.487,-.27,1.559,.582,.131,blue,6)
         B(0,y-.526,.381,.586,.059,.287,light,2)
       })
     }
   }
   function passage(s){
     // The boxes open onto a stepped passage with two paneled doors.
     // Follow the fall of that passage in the marble string courses.
     for(let j of [0,3]){
       const z=4.242+j*1.687,y=6.843+j*.483
       G(s*11.986,y,z,-s*PI*.5,()=>{
         B(0,1.143,0,1.469,2.367,.115,0xc7a884,4)
         frame(0,1.12,.088,1.502,2.336,ivory,.073)
         for(let a of S){
           frame(a*.321,.626,.079,.553,.692,pale,.04)
           frame(a*.321,1.519,.079,.553,.96,pale,.04)
         }
         B(0,2.369,.118,1.677,.139,.186,ivory,4)
         image('exit',0,2.221,.117,.535,.141,true)
       })
     }
     for(let i=0;i<2;i++){
       const y=i?6.164:4.169,h=i?1.995:1.67,z=i?4.226:5.629
       const end=i?11.58:11.954
       const a=[s*11.932,y,z],b=[s*11.932,y+h,end]
       R(...a,...b,.073,ivory,4,6)
       R(s*11.961,y-.112,z,s*11.961,y+h-.112,end,.04,gilt,1,6)
       R(s*11.954,y+.128,z,s*11.954,y+h+.128,end,.037,bronze,1,6)
     }
     // Service ladder in the folds alongside the fan rather than a
     // full-height black bar in front of the orchestra exit door.
     for(let j=0;j<2;j++)R((11.426-j*.432)*s,4.481,3.82,(11.426-j*.432)*s,13.866,3.82,.026,ink,0,6)
     for(let j=0;j<24;j++)R(10.994*s,4.529+j*.399,3.82,11.426*s,4.529+j*.399,3.82,.019,ink,0,5)
     for(let y of [9.823,11.584,13.672]){
       B(s*11.229,y,3.79,1.414,.089,.873,0x3c2c20,1)
       R(s*10.561,y,4.177,s*10.561,y+.742,4.177,.023,ink)
       R(s*10.561,y+.731,4.177,s*11.833,y+.731,4.177,.023,ink)
     }
   }
   t.k.phases(function gardenFan(){fan(-1)},function gardenBoxes(){side(-1)},function gardenPassage(){passage(-1)},
     function courtFan(){fan(1)},function courtBoxes(){side(1)},function courtPassage(){passage(1)})
 }
 function proscenium(t){
   const {B,R,O,G,image,strip,pipe,mesh}=t
   const width=6.706,spring=8.253,ry=4.032,n=60
   function arch(r,y,b,z){
     const pts=[]
     for(let j=0;j<=n;j++){
       const a=(1-j/n)*PI,x=r*cos(a),Y=y+b*sin(a)
       // Spring the sounding board behind the two gilded shells. A flat
       // end here sliced the upper half off each fan from the balconies.
       const plane=max(.526,1.628+.714*(abs(x)-9.497))
       const t=clamp((13.489-Y)/4.436)
       pts.push([x,Y,z-max(0,z-plane)*t*t*(3-2*t)])
     }
     return pts
   }
   function front(){
     const q=arch(width,spring,ry,-.285)
     strip(q.map(([x,y,z])=>[[x,y,z],[x,16.69,z]]),0x796456)
     for(let s of S){
       B(s*9.606,4.169,-.504,5.762,8.555,.403,ivory,4)
       B(s*6.822,4.497,.039,.298,8.093,.671,ivory,4)
       for(let j=0;j<7;j++){
         const x=s*(width+.04+j*.074)
         B(x,4.297,.453,.053,8.111,.114,j%2?bronze:brass,1)
       }
       for(let j=0;j<6;j++)image('leaf',s*7.026,1.348+j*1.24,.534,1.252,.415,false,0,0,PI*.5)
       B(7.159*s,.729,.164,.83,1.262,1.051,pale,4)
       image('crest',7.173*s,.845,.708,.791,.808)
       B(7.175*s,1.461,.331,.929,.197,.922,gilt,1)
     }
     for(let [b,d,z,r,c] of [[.003,.01,.337,.114,bronze],[.191,.197,.408,.063,brass],
       [.441,.447,.442,.123,ivory],[.697,.673,.514,.166,gilt]]){
       pipe(arch(width+b,spring,ry+d,z),r,c,1,6)
     }
     const a=arch(width+.063,spring,ry+.077,.519),b=arch(width+.513,spring,ry+.504,.524)
     strip(a.map((v,i)=>[v,b[i]]),0xffffff,10,'leaf',10)
   }
   function soundingBoard(){
     // The sounding board flares and advances above the house. The deep
     // ivory ribs, paired navy bands and lyre follow its elliptical shape.
     const profiles=[
       [.534,.614,.504,gilt],[.772,.776,.632,ivory],
       [1.011,.916,.864,blue],[1.117,1.006,.98,gilt],[1.289,1.125,1.151,blue],
       [3.17,2.014,3.283,ivory],[3.315,2.117,3.425,blue],[3.436,2.184,3.566,brass],
       [3.704,2.349,3.811,blue],[4.346,2.634,4.229,pale]]
     let prev=arch(width+.476,spring,ry+.496,.411)
     for(let [x,y,z,c] of profiles){
       const row=arch(width+x,spring,ry+y,z)
       strip(prev.map((a,i)=>[a,row[i]]),c,c===gilt||c===brass?1:0)
       prev=row
     }
     for(let [x,y,z] of [[1.022,.923,.875],[3.391,2.147,3.511]]){
       const a=arch(width+x,spring,ry+y,z+.052)
       const b=arch(width+x+.092,spring,ry+y+.046,z+.156)
       strip(a.map((p,i)=>[p,b[i]]),0xffffff,10,'wave',20)
     }
     pipe(prev,.169,gilt,1)
     const end=arch(width+4.599,spring,ry+2.867,4.412)
     strip(prev.map((a,i)=>[a,end[i]]),0xffffff,10,'leaf',10)
     const ext=end.map(([x])=>[x,16.88,4.412])
     strip(end.map((a,i)=>[a,ext[i]]),0x957157,4)
     // Project the lyre and flanking medallions onto the actual ruled
     // surface of the sounding board. Flat rectangles cut through it
     // when the spectator looked up from the front cross aisle.
     for(let i of [-1,0,1]){
       function coord(u,v){
         const angle=PI*.5-i*.532-u*(i?.063:.129)
         const r=.474+v*(i?.206:.407)
         return [(width+1.289+1.881*r)*cos(angle),
           spring+(ry+1.125+.889*r)*sin(angle)-.068,1.201+2.132*r]
       }
       const P=coord(0,0),I=[],U=[.5,.5],band=[]
       for(let j=0;j<=32;j++){
         const a=TAU*j/32,x=cos(a),y=sin(a)
         P.push(...coord(x,y));U.push(.5+.5*x,.5+.5*y)
         if(j)I.push(0,j,j+1)
         band.push(coord(1.042*x,1.021*y))
       }
       mesh(P,I,0xffffff,10,U,i?'crest':'lyre')
       pipe(band,i?.033:.081,i?gilt:blue,i?1:0,5)
     }
     for(let s of S){
       image('crest',s*8.782,14.777,4.461,1.337,1.219)
       for(let j=0;j<7;j++){
         const t=j/6,x=s*(5.216+5.131*t),y=15.383-3.008*t*t-.739*t,a=-s*atan2(.74+t*6.016,5.131)
         O(x,y,4.548,.428,.121,.127,gilt,1,0,0,a)
         O(x+s*.184,y+.169,4.533,.237,.073,.076,brass,1,0,0,a+.707*s)
       }
     }
   }
   function stage(){
     const coal=0x10111a
     B(0,.838,-3.906,16.289,.769,9.143,coal,12)
     B(0,1.204,.721,13.466,.052,.067,brass,1)
     B(0,1.229,.142,13.366,.031,.043,0xf0b93b,2)
     B(0,7.627,-7.243,17.039,14.642,.324,ink)
     B(0,12.943,-2.416,15.597,2.782,4.692,ink)
     for(let s of S){
       B(s*7.198,7.07,-3.876,1.036,12.979,7.319,ink)
       for(let j=0;j<8;j++){
         const x=s*(5.857+j*.155)
         B(x,6.768,-.864+.115*cos(j*2.739),.188,11.009,.404,
           j%2===0?0x341831:0x1d142c,8,0,0,0)
         R(x,1.322,-.709,x,12.437,-.709,.084,0x37152d,8,6)
       }
       for(let j=0;j<4;j++){
         const y=5.132+j*1.244
         R(6.458*s,y,-.724,6.031*s,y,-.612,.156,ink,0,7)
         R(6.022*s,y,-.602,5.986*s,y,-.583,.123,0xc6755f,2,7)
       }
     }
     // Original stage illustration behind three independently modelled
     // scenic arches, a valance, side drapes, truss and footlights.
     image('scene',0,5.781,-5.846,12.941,9.066,true)
     for(let i=0;i<3;i++){
       const width=6.164-i*.314,z=-4.894+i*.759
       const pts=arch(width,6.724,2.724+i*.233,z)
       pipe(pts,.049,i%2?brass:0xffdc8b,i%2?1:2)
       for(let s of S)B(s*width,3.981,z,.094,5.472,.147,bronze,1)
     }
     for(let y of [9.974,10.367])R(-6.88,y,-2.29,6.882,y,-2.29,.061,steel,1,7)
     for(let i=-7;i<=7;i++){
       B(i*.753,9.715,-2.282,.345,.46,.301,ink)
       R(i*.753,9.549,-2.282,i*.753,9.479,-2.148,.132,i%3===1?0x91b0fb:0xffd8ae,2,8)
       B(i*.824,1.277,-.254,.281,.111,.258,ink)
       B(i*.824,1.334,-.28,.183,.039,.142,0xffc877,2)
     }
     B(0,10.941,-.746,12.693,1.588,.489,0x221626,8)
   }
   const steel=0x606168
   t.k.phases(front,soundingBoard,stage)
 }
 function canopy(t){
   const {B,G,R,O,mesh,strip,pipe,image,circle}=t
   const z0=12.437,count=64
   function oval(a,b,y,n=count){
     return Array.from({length:n+1},(_,i)=>[a*cos(i*TAU/n),y,z0+b*sin(i*TAU/n)])
   }
   function link(a,b,c,f,key,repeats=1){
     strip(a.map((p,i)=>[p,b[i]]),c,f,key,repeats)
   }
   function ceiling(){
     B(0,18.733,z0,25.016,.354,25.338,0x624a42)
     // Hollow ceiling. The pendentives run out from the circular bowl to
     // a rectangular perimeter at the upper edge of the lattice frieze.
     const edge=oval(7.263,7.198,16.294)
     const outer=edge.map(([x,y,z])=>{
       const dz=z-z0,t=min(11.539/max(.001,abs(x)),(dz<0?8.046:11.487)/max(.001,abs(dz)))
       return [x*t,16.063,z0+dz*t]
     })
     link(edge,outer,0xe6cfb4,4)
     for(let s of S){
       const x=s*11.937
       B(x,15.861,14.354,.889,.366,20.24,pale,4)
       B(x,14.886,14.217,.397,1.263,19.943,ivory,4)
       for(let [y,r,c] of [[14.282,.221,gilt],[14.618,.118,brass],[15.565,.226,cream],[15.886,.153,gilt]]){
         B(s*11.811,y,14.314,.511,r,20.162,c,1)
       }
       for(let i=0;i<8;i++){
         const z=5.663+i*2.464
         G(s*11.664,0,z,-s*PI*.5,()=>{
           image('grille',0,15.048,.012,1.718,.683)
           for(let y of [14.633,15.456])B(0,y,.028,1.807,.079,.157,gilt,1)
           for(let j of S){
             B(j*.909,15.038,.034,.084,.86,.141,brass,1)
             B(j*1.08,15.048,.076,.151,1.138,.303,ivory,4)
           }
           image('crest',1.179,15.036,.262,.386,.501)
           B(0,14.429,.153,2.373,.057,.073,0xffda88,2)
         })
       }
       B(s*11.984,14.796,2.907,.669,2.732,3.381,oak,4)
     }
     for(let z of [4.427,24.067]){
       B(0,16.219,z,23.752,.48,.504,ivory)
       B(0,15.659,z,23.527,.204,.353,gilt,1)
       B(0,15.488,z,23.498,.068,.173,light,2)
     }
     // Upper rear wall has a set of ventilation and projection grilles.
     for(let i=-4;i<=4;i++){
       B(i*2.009,15.023,24.147,1.942,1.247,.178,ivory)
       image('grille',i*2.009,15.032,24.021,1.468,.697,false,PI)
     }
     for(let s of S){
       const a=[[-s*9.79,15.988,4.664],[-s*11.111,15.981,5.816],[-s*11.259,15.959,21.984],
         [-s*10.1,15.982,23.461],[-s*3.19,15.981,23.318],[-s*1.297,15.982,21.162]]
       pipe(a,.061,brass,1,5)
       for(let z of [6.197,21.822])image('crest',s*9.312,15.969,z,2.339,2.009,false,0,PI*.5)
     }
   }
   function bowl(){
     const profiles=[
       [7.471,16.329,gilt,1],[7.321,16.039,ivory,0],[7.178,15.951,bronze,1],
       [7.042,15.868,brass,1],[6.759,15.828,0xffffff,10,'leaf'],
       [6.688,15.763,gilt,1],[6.384,15.912,pale,0],[6.293,15.891,light,2],
       [6.201,15.932,brass,1],[6.098,16.149,0xffffff,10,'wave'],
       [6.012,16.406,0xffffff,10,'reed'],[5.891,16.463,brass,1],
       [5.712,16.492,0xffdc89,2],[5.593,16.547,gilt,1]
     ]
     let prev=oval(7.696,7.663,16.326)
     for(let [r,y,c,f,id] of profiles){
       const p=oval(r,r*.995,y)
       link(prev,p,c,f,id,16);prev=p
     }
     const P=[],I=[],U=[],N=9
     for(let j=0;j<=N;j++){
       const r=5.629*(.0001+.9999*j/N),h=16.529+1.717*(1-(r/5.628)**2)
       const pts=oval(r,.995*r,h)
       for(let i=0;i<=count;i++){
         const a=P.length/3,b=a-count-1
         P.push(...pts[i]);U.push(.5+pts[i][0]/11.31,.5+(pts[i][2]-z0)/11.31)
         if(i&&j)I.push(b-1,b,a-1,b,a,a-1)
       }
     }
     mesh(P,I,0xffffff,10,U,'dome')
     for(let i=0;i<32;i++){
       const a=i*TAU/32,x=6.248*cos(a),z=z0+6.218*sin(a)
       O(x,15.857,z,.17,.181,.111,gilt,1,-a,0,0,6)
       if(i%2===0)O(x,15.744,z,.059,.067,.073,light,2,0,0,0,6)
     }
   }
   function chandelier(){
     R(0,17.212,z0,0,18.196,z0,.313,gilt,1,16)
     for(let j=0;j<4;j++)R(0,17.217+j*.214,z0,0,17.322+j*.214,z0,.398+.119*j,brass,1,24)
     R(0,13.151,z0,0,17.243,z0,.087,gilt,1,12)
     for(let i=0;i<8;i++){
       const a=TAU*i/8,x=cos(a),z=sin(a)
       R(x*.167,17.299,z0+z*.167,x*1.428,14.659,z0+z*1.428,.022,brass,1,5)
       R(x*1.453,14.623,z0+z*1.453,x*.581,13.672,z0+z*.581,.059,gilt,1,6)
       R(x*.581,13.672,z0+z*.581,x*.282,13.01,z0+z*.282,.031,bronze,1,6)
       O(1.447*x,14.749,z0+1.447*z,.092,.133,.091,cream,2,0,0,0,7)
     }
     let prev=oval(1.451,1.451,14.648,32)
     for(let i=0;i<9;i++){
       const r=1.479-i*.136,y=14.614-i*.182
       const a=oval(r,r,y,32),b=oval(r-.127,r-.127,y-.139,32)
       link(prev,a,gilt,1);link(a,b,0xffedb7,2)
       prev=b
     }
     R(0,12.758,z0,0,13.086,z0,.134,gilt,1,12)
     O(0,12.71,z0,.141,.212,.141,light,2)
   }
   t.k.phases(ceiling,bowl,chandelier)
 }
 function build(k,b,lod){
   if(lod)return
   paint(k,()=>{
     const [a,b,t]=table(k)
     k.phases(function lowerLobby(){arrival(a)},function orchestraFoyer(){landing(b)},function historicHouse(){
       t.G(stageU,H,stageV,PI*.5,()=>{
         k.phases(function houseShell(){auditorium(t)},
           function stalls(){rows(t,false)},function gallerySeats(){rows(t,true)},
           function firstCircle(){balcony(t,decks[0])},function upperCircle(){balcony(t,decks[1])},
           function arches(){proscenium(t)},function shellBoxes(){boxRow(t)},function ceiling(){canopy(t)})
       })
     })
   })
 }
 function placeSeat(ox,oz){
   const x=-12.5*.531,z=orch[10].z-cut(x)
   const gate=-7.48,v=orch[10].z-cut(gate)
   window.DuffyPalace.seat={site:'tsxBroadway',name:'Palace Theatre',
     x:ox-stageU-z,z:oz-stageV+x,eye:H+slope(z)+1.211,
     yaw:PI*.5+.442,pitch:.272,fov:71,
     gate:[ox-stageU-v,oz-stageV+gate,H+slope(v)]}
 }
 window.DuffyPalace={build,walk,block,prepareView,placeSeat}
})()
