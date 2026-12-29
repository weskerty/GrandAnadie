// West 46th and 45th, one parcel east of the Broadway corner towers.
// Geometry and agency references are in research/duffy-stages.md.
// Walls, stairs, seats, routes and collision layers use metres.
'use strict'
;(function theatres(){
 // The runtime streams district scripts; some lightweight QA loaders
 // also enumerate the files before the adjoining arcade is registered.
 if(!window.BroadwayParcels){window.BroadwayStages=theatres;return}
 delete window.BroadwayStages
 const {PI,sin,cos,round,floor,ceil,atan2,hypot,abs,min,max,sqrt}=Math
 const H=PI*.5,TAU=PI*2,S=[-1,1],clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const {site,register,portico,curtain}=window.BroadwayParcels
 const havana=site('havanaCentral','Havana Central',-920.017,-4148.77,.062746573139162,
   [1022663],55.987,[[.028,0],[14.687,.011],[14.708,30.605],[.026,30.624]])
 const lyceum=site('lyceumBroadway','Lyceum Theatre',-917.273,-4038.64,atan2(4.145,54.382),
   [1022633],31.899,[[.022,-.026],[.019,-9.239],[2.416,-9.239],[2.416,-14.296],
   [.019,-14.296],[.018,-29.775],[10.966,-29.775],[10.966,-60.477],[15.497,-60.477],
   [15.497,-29.774],[26.263,-29.774],[26.262,-.028]])
 const box=(x,z,X,Z,w,d)=>abs(x-X)<w&&abs(z-Z)<d
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const arc=(x,y,z,r,a=0,b=TAU,n=22)=>Array.from({length:n+1},(_,i)=>{
   const q=a+(b-a)*i/n
   return [x+r*sin(q),y,z+r*cos(q)]
 })
 const tone=[0xd7b686,0x9e6438,0x713e29,0x385954,0x824038,0xc18b63]
 const ink=0x1d1919,ebony=0x292323,black=0x141318,steel=0x989994,brass=0xac7841,
   bronze=0x73482c,gold=0xefbd69,glass=0x5b777d,pearl=0xffefce,bone=0xe6d3ad,
   light=0xffdb9b,concrete=0xb19b84,stone=0xcbb591,cream=0xe4c9a3,white=0xede7d7,
   walnut=0x532719,oak=0x965536,ochre=0xe27728,red=0x912422,blue=0x283f5d,
   neon=0xf9242c,palm=0x44cd97,marble=0xe8d6c0,plum=0x601124
 const base=.047
 function host(lot){
   lot.atlas=illustrations
   lot.config={cards,width:W,height:D,material:(k,id,g,m)=>paint(k,lot,id,g,m),windows:curtain}
   lot.chairs=[]
   lot.init=(k,b,p)=>{
     p.spectators=lot.chairs.map(([x,z,h,a,y,role])=>[
       ...lot.project([x,z]),h,a+lot.angle-b.ry,y,role
     ])
     if(lot===lyceum){
       // The empty west aisle seat in row 12, next to the public
       // orchestra viewpoint. All heights are relative to the site.
       const l=levels[0],u=-6.5*l.middle,v=rowAt(l,u,11)
       const [x,z]=lot.project([LX+u,-v])
       window.LyceumPlay.seat={site:lot.name,x,z,eye:orchestra(v)+1.217,
         yaw:.301+b.ry-lot.angle,pitch:.317,fov:72,
         gate:[...lot.project([LX-4.374,-9.903]),orchestra(9.903)],name:'Lyceum Theatre'}
     }
   }
   lot.person=(x,z,h,a,y,job='diner')=>lot.chairs.push([x,z,h,a,y,job])
 }
 // Original illustrations shared by both parcels. Each has a full bleed
 // with a small guard inset in the mesh UVs.
 const W=1280,D=1024
 const cards={units:[0,0,W,D],malecon:[0,0,320,512],cabana:[320,0,320,512],clarinet:[640,0,320,512],
   moon:[960,0,320,512],havana:[0,512,512,128],central:[512,512,384,128],
   tickets:[896,512,384,128],lyceum:[0,640,512,128],banner:[512,640,768,128]}
 const type=[
   ['restaurant','RESTAURANT'],['bar','&   BAR'],['office','151'],['street','W  46TH  STREET'],
   ['host','WELCOME'],['live','LIVE MUSIC'],['vip','VIP'],['mezz','MEZZANINE'],
   ['love','Love &'],['mojito','Mojitos'],['food','CUBAN  KITCHEN'],['hats','CUBA'],
   ['open','OPEN'],['speakeasy','COCKTAILS'],['house','GLASS ROOM'],['dining','PRIVATE DINING'],
   ['main','ORCHESTRA'],['circle','MEZZANINE'],['balcony','BALCONY'],['exit','EXIT'],
   ['box','BOX OFFICE'],['show','8 PM'],['stage','STAGE DOOR'],['foyer','LOBBY'],
   ['curtain','INTERMISSION'],['drinks','BEVERAGES'],['entry','ENTRANCE'],['time','TONIGHT'],
   ['year','1903'],['address','149 W 45TH ST'],['ny','NEW YORK'],['playbill','PROGRAM']
 ]
 type.forEach(([id],i)=>cards[id]=[160*(i%8),768+floor(i/8)*64,160,64])
 function illustrations(k,ready){
   if(k.shared.stageAtlas)return ready()
   let tex,c
   const cream='#ffe5ac',red='#d5392f',teal='#07505c',navy='#0b2036',white='#fff0d5',sun='#edac4e'
   const rng=k.rng(151149)
   function card(id,fn){
     const [x,y,w,h]=cards[id]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()
   }
   function ramp(x,y,X,Y,...tones){
     const g=c.createLinearGradient(x,y,X,Y)
     tones.forEach((s,i)=>g.addColorStop(i/(tones.length-1),s))
     return g
   }
   const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,v,a=0)=>{
     c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=v;c.fill()
   }
   const patch=(points,v)=>{
     c.beginPath();c.moveTo(...points[0]);for(let q of points.slice(1))c.lineTo(...q)
     c.closePath();c.fillStyle=v;c.fill()
   }
   function line(x,y,X,Y,r,v){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=v;c.stroke()
   }
   function letters(str,x,y,w,h,v,font='Georgia',weight='bold'){
     c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
     c.scale(w/max(.1,c.measureText(str).width),1)
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
     c.fillText(str,0,h*.027);c.restore()
   }
   function tree(x,y,s,v){
     c.save();c.translate(x,y);c.scale(s,s)
     c.beginPath();c.moveTo(-4,4);c.bezierCurveTo(-3,-51,31,-118,17,-171)
     c.lineTo(22,-171);c.bezierCurveTo(41,-117,9,-47,9,4);c.fillStyle=v;c.fill()
     c.translate(19,-168)
     for(let j=0;j<12;j++){
       const a=(j+.3)*TAU/12
       c.save();c.rotate(a);c.scale(.612+.391*rng(),.836+.41*rng())
       c.beginPath();c.moveTo(0,0);c.bezierCurveTo(21,-34,66,-27,78,3)
       c.bezierCurveTo(48,-14,24,4,0,0);c.fillStyle=v;c.fill()
       for(let i=0;i<12;i++){
         const x=i*4.88+11
         line(x,-14,x+4,-1-rng()*9,1.7,v)
       }
       c.restore()
     }
     c.restore()
   }
   function island(){
     card('malecon',(w,h)=>{
       rect(0,0,w,h,ramp(0,0,0,317,'#064663','#2699a3','#e0b86c','#f58444'))
       oval(201,163,84,84,cream)
       for(let j=0;j<16;j++)oval(rng()*321,rng()*108+127,53,1+rng()*3.2,'#ffe0a077')
       for(let i=0;i<14;i++){
         const x=i*25-4,Y=221+rng()*41
         rect(x,Y,26,96,i%2?teal:'#344652')
         rect(x+12,Y-11,7,12,navy)
         for(let m=0;m<4;m++)rect(x+m*6,Y+11,2,7,cream)
       }
       rect(0,269,w,123,ramp(0,269,0,378,'#6fbbbd','#199596','#0f656f'))
       for(let j=0;j<41;j++)rect(rng()*w,280+rng()*91,11+rng()*31,1+rng()*2,'#ffe7b492')
       patch([[0,332],[320,411],[320,501],[0,481]],'#c47344')
       patch([[0,344],[320,425],[320,479],[0,463]],'#754a3a')
       tree(47,342,.987,navy);tree(277,407,.567,teal)
       c.save();c.translate(157,381);c.rotate(.071)
       rect(-121,-18,224,37,red)
       patch([[-116,-11],[-95,-37],[-55,-39],[-21,-72],[41,-76],[76,-44],[121,-29],[122,3],[71,15],[-119,9]],'#65c8bc')
       patch([[-45,-39],[-16,-68],[8,-68],[9,-38]],navy)
       patch([[17,-67],[35,-69],[64,-43],[17,-39]],navy)
       line(-113,-13,117,-17,4,white)
       line(-116,5,119,1,7,cream)
       oval(105,-22,12,7,white)
       for(let x of [-77,79]){oval(x,6,24,22,navy);oval(x,6,13,12,white);oval(x,6,7,7,teal)}
       c.restore()
       rect(0,434,w,78,navy)
       letters('L A   H A B A N A',161,59,282,57,cream)
       letters('E L   M A L E C Ó N',161,476,247,29,white,'Arial',700)
     })
   }
   function cabana(){
     card('cabana',(w,h)=>{
       rect(0,0,w,h,ramp(0,0,0,h,'#0c6670','#3fa19c','#f6d19d'))
       oval(199,176,121,121,'#f8d480')
       rect(0,228,w,201,ramp(0,230,0,426,'#94e5ca','#019697','#194654'))
       for(let j=0;j<41;j++)rect(rng()*w,251+rng()*122,22+rng()*45,rng()*3,'#ffffed98')
       tree(31,419,1.399,navy);tree(273,442,1.108,teal)
       patch([[0,422],[0,387],[320,325],[320,512],[0,512]],'#e48c46')
       for(let j=0;j<3;j++){
         const x=86+j*69,y=377-j*12
         line(x,y,x,y-81,6,teal)
         patch([[x-41,y-52],[x,y-88],[x+38,y-52]],j%2?navy:red)
         patch([[x-11,y-52],[x,y-88],[x+16,y-52]],cream)
       }
       rect(0,427,w,85,'#671f29')
       letters('C U B A',164,86,251,99,white,'Georgia',900)
       letters('VARADERO',161,469,259,49,cream)
     })
     card('clarinet',(w,h)=>{
       rect(0,0,w,h,'#061932')
       for(let i=0;i<17;i++){
         const x=i*26-97
         patch([[x,0],[x+18,0],[x+162,512],[x+104,512]],ramp(x,0,x,460,'#501933','#d14836','#472335'))
       }
       oval(163,274,143,154,'#ed9446')
       for(let j=0;j<5;j++){
         c.beginPath();c.moveTo(-37,312+j*13);c.bezierCurveTo(44,361+j*12,167,287+j*13,337,286+j*12)
         c.strokeStyle=navy;c.lineWidth=2;c.stroke()
       }
       c.save();c.translate(161,259);c.rotate(-.376)
       const brass=ramp(0,-59,0,63,'#835530','#e6ac5d',white,'#b55b2f',cream)
       for(let j=0;j<3;j++){
         rect(-48+j*26,-61,16,133,brass)
         rect(-51+j*26,-76,23,12,cream)
       }
       rect(-133,-19,197,19,brass)
       rect(-137,-24,21,27,brass)
       oval(-19,18,82,26,brass);oval(-19,18,72,16,'#8c4d37')
       patch([[42,-6],[103,-41],[114,-68],[117,69],[82,31],[42,18]],brass)
       oval(115,1,16,72,cream);oval(117,1,11,67,navy)
       c.restore()
       letters('HABANA',163,73,262,67,white)
       letters('S O N    C U B A N O',164,456,271,36,white,'Arial',700)
     })
   }
   function playbill(){
     card('moon',(w,h)=>{
       rect(0,0,w,h,ramp(0,0,0,h,'#121029','#233d72','#3c6682','#f1ad74','#391c32'))
       for(let j=0;j<143;j++)oval(rng()*w,rng()*234,.44+rng(),.51+rng(),cream)
       oval(161,167,112,112,ramp(123,227,223,81,'#ed975c','#ffd9a5','#fff9dc'))
       for(let j=0;j<5;j++){
         const x=j*71-3
         patch([[x-19,348],[x+1,207],[x+4,128+j*12],[x+9,206],[x+28,344]],'#17233d')
         rect(x-23,261,52,76,navy)
       }
       for(let i=0;i<15;i++){
         const x=-8+23*i,y=261+81*rng()
         rect(x,y,29,173,navy);rect(x+9,y-11,8,12,navy)
         for(let j=0;j<13;j++){
           const u=round(rng()*4)*5,v=round(rng()*6)*8
           rect(x+u,y+v+6,2.476,4.81,'#f5aa68')
         }
       }
       rect(0,349,320,163,navy)
       letters('A   N E W   P L A Y',163,27,204,17,cream,'Arial')
       letters('BLUE',160,383,198,54,cream)
       letters('HOUR',160,443,239,79,white)
       letters('L Y C E U M   T H E A T R E',160,488,232,14,cream,'Arial')
     })
   }
   function names(){
     for(let [id,text]of [['havana','Havana Central'],['central','Central'],['tickets','TICKETS'],
       ['lyceum','L Y C E U M'],['banner','B L U E    H O U R']]){
       const script=id==='havana'||id==='central'
       card(id,(w,h)=>{
         rect(0,0,w,h,id==='banner'?navy:'#0e0d10')
         if(script){
           letters(text,w*.491,h*.514,w*.917,108,white,'Brush Script MT, Georgia','italic bold')
         }else letters(text,w*.502,h*.5,w*.933,id==='banner'?92:103,white,'Georgia',700)
       })
     }
     for(let [id,text]of type){
       const script=id==='love'||id==='mojito'
       card(id,(w,h)=>{
         rect(0,0,w,h,'#0e0c12')
         letters(text,80,32,144,text.length<8?44:31,white,script?'Brush Script MT, Georgia':'Arial',script?'italic bold':'bold')
       })
     }
   }
   k.phases(function canvas(){tex=k.tex(W,D,p=>{c=p})},island,cabana,playbill,names,
     function finish(){
       if(k.shared.stageAtlas){tex.dispose();return}
       tex.name='46th Street • Playbills and illuminated type'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.stageAtlas=tex
     },ready)
 }
 function paint(k,site,id,glass,origin){
   const key='stage'+site.name+id+(glass?'Pane':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T,m=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:glass,depthWrite:!glass,vertexColors:true,fog:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},room:{value:id},
       frame:{value:origin.clone().invert()},building:{value:origin.clone()},restaurant:{value:site===havana?1:0},
       art:{value:k.shared.stageAtlas},ornament:{value:k.shared.lyceumArt||k.shared.stageAtlas}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 building,frame;
       uniform float clock;
       varying vec3 p,n,paint,world;
       varying vec2 tag;
       void main(){
         mat4 model=modelMatrix;
         paint=color;
         #ifdef USE_INSTANCING
           model=model*instanceMatrix;
         #endif
         #ifdef USE_INSTANCING_COLOR
           paint*=instanceColor;
         #endif
         vec4 P=model*vec4(position,1.);
         n=normalize(mat3(frame)*mat3(model)*normal);
         p=(frame*P).xyz;tag=uv;
         if(tag.x>30.&&tag.x<34.){
           // The three ceiling fans rotate with fixed hubs. Rotation
           // lives in the vertex shader, so the city keeps one batch.
           float i=floor(tag.x)-30.;if(i>1.)i-=1.;
           vec2 hub=vec2(4.321,13.717+i*4.127);
           float a=clock*(i==1.?-2.691:2.836)+i;
           mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
           p.xz=hub+r*(p.xz-hub);n.xz=r*n.xz;
           P=building*vec4(p,1.);
         }else if(tag.x>35.&&tag.x<40.){
           // Hands lift from the congas and keys on alternate eighths.
           // A smooth weight keeps each shoulder fixed to the torso.
           float beat=clock*(104./60.)*6.2831853;
           if(tag.x<39.){
             float m=floor(tag.x)-35.;
             float q=sin(beat+mod(m,2.)*3.14159);
             float low=1.-smoothstep(1.24,1.73,p.y);
             p.y+=low*(.5+.5*q)*(m<1.5?.037:.166);
             p.x+=low*sin(.5*beat+.821*m)*(m<1.5?.066:.017);
           }else{
             float t=smoothstep(1.683,2.061,p.y);
             p.z+=sin(beat*.5+.928*p.x)*.028*t;
             p.y+=cos(beat+1.063*p.x)*.017*t;
           }
           P=building*vec4(p,1.);
         }
         if(tag.x>=60.&&tag.x<66.){
           float phase=mod(clock,64.);
           float reveal=smoothstep(4.75,10.55,phase)*(1.-smoothstep(55.27,60.97,phase));
           if(tag.x<62.){
             float side=tag.x<61.?-1.:1.;
             float offset=p.x-13.148;
             float lift=.043*(1.-smoothstep(1.21,2.39,p.y));
             p.x=mix(p.x,13.148+side*(4.837+lift)+.237*offset,reveal);
             p.z+=.032*sin(p.x*3.14+clock*2.48)*reveal;
             n.x*=1.+2.41*reveal;
           }else if(tag.x<63.){
             p.x+=2.931*cos(phase*.09817477);
             p.y+=1.017*sin(phase*.09817477);
           }else if(tag.x>=64.){
             p.x+=mod(phase*1.0625,34.)-17.;
           }
           P=building*vec4(p,1.);
         }
         world=P.xyz;
         vec4 mvPosition=viewMatrix*P;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform float clock,room,restaurant;
       uniform mat4 frame;
       uniform sampler2D art,ornament;
       varying vec3 p,n,paint,world;
       varying vec2 tag;
       float seed(vec2 a){
         vec3 q=fract(a.xyx*vec3(.103,.129,.157));
         q+=dot(q,q.yzx+29.182);
         return fract((q.x+q.y)*q.z);
       }
       float grain(vec2 v){
         vec2 i=floor(v),q=fract(v);q=q*q*(3.-2.*q);
         return mix(mix(seed(i),seed(i+vec2(1.,0.)),q.x),mix(seed(i+vec2(0.,1.)),seed(i+1.),q.x),q.y);
       }
       float spot(float x){return 1./(1.+x*x);}
       float lobe(float x){return exp(-abs(x)*18.);}
       float sine(float x){return .5+.5*cos(x);}
       vec2 grid(vec2 a){return abs(fract(a+.5)-.5);}
       vec3 vista(vec3 R){
         vec3 hit=p+29.*R;
         vec2 q=vec2(.34*hit.x+.337*hit.z,.302*hit.y);
         vec2 edge=grid(q);
         float open=smoothstep(.059,.074,min(edge.x,edge.y));
         vec3 window=vec3(.127,.143,.182)*(.48+.681*seed(floor(q)));
         float roof=44.+85.*seed(vec2(floor(q.x*.171),5.6));
         vec3 sky=mix(vec3(.719,.826,.94),vec3(.187,.295,.484),max(.0,R.y));
         vec3 col=mix(window,vec3(.334,.227,.169),1.-open);
         return mix(col,sky,smoothstep(roof,roof+2.,hit.y));
       }
       void main(){
         #include <logdepthbuf_fragment>
         float kind=floor(tag.x),alpha=1.;
         vec2 uv=vec2(fract(tag.x),tag.y);
         vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 V=normalize(mat3(frame)*(cameraPosition-world)),R=reflect(-V,N);
         vec3 a=abs(N),base=paint;
         float d=length(cameraPosition-world);
         float fres=pow(1.-abs(dot(N,V)),3.);
         vec2 plane=a.y>.653?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         vec3 gold=vec3(1.,.619,.263),cream=vec3(1.,.827,.526),blue=vec3(.452,.594,.776);
         float east=restaurant;
         float entry=abs(p.z-(east>.5?30.604:.01));
         float outside=room<.5?1.:.0;
         float warm=spot(entry*.381);
         float fleck=grain(plane*46.531);
         float upper=step(3.391,p.y);
         vec2 wells=grid((p.xz-vec2(2.297,12.215))/vec2(3.552,2.394));
         float pool=spot(length(wells)*4.);
         float side=spot((p.x-.39)*1.732)*spot((p.y-2.391)*.662);
         float bar=spot((p.x-9.758)*.853)*spot((p.y-1.824)*.719);
         float high=spot((p.y-(upper>.5?5.468:2.191))*.53);
         vec3 light,ref;
         if(outside>.5){
           vec3 sky=vec3(.563,.662,.837);
           float direct=max(0.,dot(N,normalize(vec3(.329,.72,.584))));
           light=mix(vec3(.174,.161,.157),sky,.217+.736*max(0.,N.y));
           light+=vec3(.676,.542,.414)*direct;
           light+=cream*(.114+.523*spot((p.y-3.793)*1.233))*warm;
           if(east>.5)light+=vec3(.649,.107,.048)*spot((p.x-.427)*.637)*warm*spot((p.y-9.123)*.281);
           else{
             float lintel=spot((p.y-4.524)*.73);
             float door=spot(min(abs(p.x-13.15),abs(abs(p.x-13.15)-4.98))*.746);
             float trim=spot((p.y-16.793)*.758);
             float gap=spot(min(abs(p.x-13.15),abs(abs(p.x-13.15)-4.98))*1.064);
             float dim=step(.42,p.z)*step(5.1,p.y)*step(p.y,15.021);
             float canopy=(1.-smoothstep(3.918,4.911,p.y))*(1.-smoothstep(2.174,3.846,entry));
             float colShadow=spot((min(abs(abs(p.x-13.148)-2.516),abs(abs(p.x-13.148)-7.54))-.239)*.827);
             light*=1.-.297*dim*gap-.285*canopy;
             light*=1.-.407*colShadow*step(4.512,p.y)*(1.-smoothstep(.072,.921,p.z));
             light+=cream*(.374*door+.283*lintel)*warm;
             light+=vec3(.231,.236,.232)*trim*warm;
           }
           ref=vista(R);
         }else if(east>.5){
           light=vec3(.226,.159,.127)+cream*(.092+pool*.661)*high;
           light+=gold*(.476*side+.784*bar);
           light+=blue*(.143+.751*warm);
           float band=spot((p.z-11.243)*.967)*spot((p.x-3.064)*.352);
           float salsa=clock*10.89085;
           light+=band*(gold*.861+vec3(.429,.149,.603)*(.816+.211*sin(salsa+p.x)));
           light+=band*max(0.,N.z)*cream*.507;
           if(room>1.5)light+=vec3(.521,.163,.071)*spot((p.x-8.504)*.991)*spot((p.z-3.333)*.891);
           if(room>2.5)light+=vec3(.27,.281,.293);
           ref=gold*(.147+.521*pool+.618*lobe(R.y-.291))+.086*blue;
           ref+=blue*(.142+.473*warm)*fres;
           ref+=vec3(1.,.106,.026)*bar*.329;
         }else{
           float tier=room>2.5?1.:.0;
           vec2 q=p.xz-vec2(13.151,-13.245);
           float dome=spot(length(q)*.117);
           float stage=spot((p.z+21.197)*.304);
           float centered=spot(q.x*.214);
           float melody=spot((p.y-9.171)*.218);
           float chandelier=spot((abs(q.x)-8.448)*.781)*spot((p.z+17.084)*.613);
           float proscenium=spot((p.z+20.526)*.844)*melody;
           float cove=spot((p.y-16.436)*.453);
           float aisle=spot((abs(q.x)-4.009)*1.296);
           float lobby=spot((p.z+2.289)*.671);
           float under=spot((p.y-3.791)*.844)*spot((p.z+8.73)*.391);
           float boxes=spot((abs(q.x)-10.102)*1.13);
           light=vec3(.137,.113,.117)+cream*(.112+pool*.28+.211*dome);
           light*=1.-.274*tier;
           light+=vec3(.123,.111,.622)*stage*tier;
           light+=gold*(.341*boxes+.333*under+.167*cove+.117*aisle);
           light+=cream*(.794*proscenium+.824*chandelier+.371*centered*cove);
           light+=lobby*cream*(.455+.643*centered)+blue*warm*.324;
           if(room==2.)light+=cream*.244;
           if(room>3.5){
             float cover=smoothstep(-12.371,-9.173,p.z)*(1.-smoothstep(2.932,5.497,p.y));
             float front=spot((p.z+20.437)*1.112);
             float wash=spot((p.y-11.949)*.457)*front;
             float crest=spot((p.y-12.561)*.763)*spot(q.x*.261)*front;
             float field=(.67+.287*pool)*(1.-.279*cover);
             light*=field;
             light+=cream*(.633*wash+.763*crest+.091*aisle+.227*chandelier);
             float sconce=spot((q.x-8.197*sign(q.x))*.978);
             float beam=spot((p.z+17.161)*.918)*spot((p.y-7.986)*.793);
             light+=vec3(1.,.499,.146)*.443*beam*sconce;
             float rims=spot((p.y-4.17)*1.561)*spot((p.z+10.42)*1.031)+
                 spot((p.y-8.67)*1.677)*spot((p.z+8.59)*.881);
             light+=cream*.237*rims;
           }
           ref=gold*(.126+.441*pool+.351*lobe(R.y-.394))+blue*tier*stage*.439;
           ref+=cream*(.359*chandelier+.347*lobby+.562*proscenium);
         }
         float h=east>.5&&room==2.?3.454:.047;
         float ao=.984-.347*exp(-2.327*max(.0,p.y-h));
         if(kind==3.){
           float veins=abs(grain(plane*.807)+.347*grain(plane*5.353)-.673);
           base*=.834+.144*fleck+.093*grain(plane*1.569)-.219*exp(-veins*21.);
         }else if(kind==4.){
           vec2 q=vec2(plane.x+plane.y,plane.x-plane.y)*1.376;
           vec2 cell=grid(q);
           base=mix(vec3(.042,.035,.034),base,mod(floor(q.x)+floor(q.y),2.));
           base*=.883+.122*fleck-.31*lobe(min(cell.x,cell.y)*4.131);
         }else if(kind==5.){
           float streak=grain(plane*vec2(4.677,64.271));
           base*=.681+.327*streak+.217*sine(streak*1.531+plane.y*22.413);
         }else if(kind==6.||kind==22.){
           base*=.754+.261*fleck;
           if(kind==22.)base*=.862+.238*sine(plane.x*57.712);
         }else if(kind==8.){
           vec2 b=grid(plane*vec2(57.,44.));
           base*=.544+.463*smoothstep(.063,.147,min(b.x,b.y));
         }else if(kind==15.){
           vec2 q=grid(plane/vec2(1.387,.598));
           base*=.842+.119*fleck+.095*grain(plane*1.427)-.212*lobe(min(q.x,q.y)*3.821);
         }else if(kind==16.)base*=.537+.481*sine(plane.y*68.34);
         else if(kind==17.){
           vec2 q=plane/vec2(.219,.081);
           q.x+=mod(floor(q.y),2.)*.5;
           vec2 joint=grid(q);
           float fade=1.-smoothstep(48.,126.,d);
           float seam=(1.-smoothstep(.022,.049,min(joint.x*2.,joint.y)))*fade;
           base*=.725+.171*fleck+.169*seed(floor(q));
           base=mix(base,vec3(.37,.305,.244),.471*seam);
         }else if(kind==20.){
           base*=.666+.223*fleck+.138*sine(p.y*167.);
         }else if(kind==27.){
           vec2 h=grid(plane*vec2(5.,2.739));
           base*=.74+.23*fleck+.23*sine((h.x+h.y)*10.);
         }else if(kind==28.){
           vec2 h=grid(vec2(plane.x+plane.y,plane.x-plane.y)*1.418);
           float arc=lobe((length(h)-.246)*2.434);
           base*=.729+.251*fleck;
           base+=arc*vec3(.124,.063,.026);
           if(room==4.){
             float width=p.y<3.?4.285:p.y<7.5?3.83975:3.635;
             float gap=spot((abs(p.x-13.148)-width)*2.514);
             float rear=smoothstep(-7.13,-5.169,p.z);
             float open=max(gap,rear);
             base*=.413+.629*open;
           }
         }else if(kind==29.){
           vec2 q=grid(plane*vec2(12.,8.));
           if(min(q.x,q.y)>.076)discard;
         }
         vec3 col=base*light*ao;
         if(kind==1.||kind==7.){
           float bright=kind==1.?1.:.636;
           col=base*(light*.574+.289*bright)+ref*(.278+.493*fres)*bright*(.439+.644*base);
           col+=cream*(.249*lobe(R.y-.826)+.142*lobe(R.y-.347));
         }else if(kind==2.)col=base*2.11;
         else if(kind==3.||kind==4.||kind==5.){
           float factor=kind==5.?.051:.116;
           col+=ref*factor*(.427+2.476*fres)+cream*pool*spot(p.y*6.)*.037;
         }else if(kind==9.){
           col=ref*.953+base*.403;
           alpha=clamp(.123+.543*fres+.131*dot(ref,vec3(.274,.553,.173)),.111,.738);
         }else if(kind>=10.&&kind<=14.||kind==24.){
           vec3 tex=texture2D(art,uv).rgb;
           if(kind<12.)col=tex*(kind==11.?vec3(1.236):light*.86+.291);
           else{
             float mask=smoothstep(.214,.575,tex.g);
             if(mask<.194)discard;
             col=kind==12.?vec3(2.723,.094,.049):kind==13.?vec3(2.529,1.78,.844):
                  kind==14.?vec3(.202,1.616,2.694):vec3(.043,.026,.017);
             col*=mask;
           }
         }else if(kind==18.){
           vec2 b=abs(uv-.5);
           vec2 m=min(uv,1.-uv);
           vec3 window=vista(R)*vec3(.286,.347,.419);
           vec2 lean=uv+.331*vec2(R.x+R.z,R.y);
           float lamp=step(.63,base.g)*step(.831,uv.y)*step(.151,lean.x)*step(lean.x,.831);
           float shade=smoothstep(1.037-.671*base.r,1.059-.671*base.r,uv.y);
           vec3 office=mix(vec3(.031,.024,.021)+cream*lamp*.651,vec3(.29,.246,.221),shade);
           col=mix(office,window,.491+.433*fres);
           float border=max(1.-smoothstep(.021,.044,min(m.x,m.y)),1.-smoothstep(.012,.027,b.y));
           col=mix(col,vec3(.032,.028,.03),border);
         }else if(kind==19.)col=vista(R)*.34+vec3(.022,.036,.047);
         else if(kind==21.)col=base*1.156+cream*.143;
         else if(kind>=50.&&kind<58.){
           float i=kind-50.;
           vec2 cell=vec2(mod(i,2.),3.-floor(i*.5));
           vec2 st=(cell+mix(vec2(.008,.013),vec2(.992,.987),uv))/vec2(2.,4.);
           vec3 tile=texture2D(ornament,st).rgb;
           col=tile*(light*.933+.217)+ref*(i<=3.?.124:.028);
           if(i==6.)col=tile*1.364;
         }else if(kind==40.){
           float silk=.763+.242*sine(p.x*44.17+p.y*.491)+.114*sine(p.x*95.123);
           float bars=spot((p.y-3.086)*.216);
           col=base*(light*.864+vec3(.421,.209,.848)*bars)*silk*(.863+.17*fleck);
           col+=vec3(.08,.034,.192)*pow(abs(dot(R,N)),.89);
         }else if(kind==41.){
           float ridges=sine(atan(n.x,n.z)*27.);
           col=base*light*(.686+.308*ridges+.128*fleck);
         }else if(kind==42.){
           float lamp=sine(p.x*2.523+clock*1.037);
           col=base*(1.841+.372*lamp)+cream*.34;
         }else if(kind==43.){
           float y=smoothstep(.0,1.,clamp((p.y-1.173)/11.612,.0,1.));
           vec3 horizon=mix(vec3(.746,.224,.169),vec3(.053,.151,.412),smoothstep(.18,.483,y));
           col=mix(horizon,vec3(.011,.017,.108),smoothstep(.49,.979,y));
           vec2 sky=uv*vec2(132.,83.);
           float win=step(.973,seed(floor(sky)))*smoothstep(.27,.61,y);
           float star=1.-smoothstep(.034,.138,length(fract(sky)-.5));
           col+=cream*star*win*(.471+1.621*sine(clock*1.211+floor(sky.x)*5.336));
           col+=vec3(.076,.026,.092)*grain(uv*vec2(9.,13.)-vec2(.018*clock,.0));
         }else if(kind==44.){
           vec2 tile=grid(plane*vec2(4.,2.));
           float wear=smoothstep(.007,.023,min(tile.x,tile.y));
           col*=wear*.293+.517+.178*fleck;
           col+=ref*(.049+.166*fres);
         }else if(kind==45.){
           float q=fract((p.x+p.z)*1.23+clock*.24);
           col=base*(1.816+.933*spot((q-.5)*17.));
         }else if(kind==60.||kind==61.){
           float y=p.y-1.178;
           float reveal=smoothstep(4.75,10.55,mod(clock,64.))*(1.-smoothstep(55.27,60.97,mod(clock,64.)));
           float sheen=gl_FrontFacing?max(.0,dot(N,normalize(vec3(.329,.2,.851)))):abs(N.z);
           float glow=spot((p.x-13.148)*.174)*(.683+.56*spot((y-3.61)*.83));
           col=base*(.297+.703*sheen)*(.631+.724*glow)*(.834+.27*fleck);
           col+=glow*(.178+.676*sheen)*vec3(.066,.014,.239);
           col=mix(col,gold*.849,.847*(1.-smoothstep(.018,.026,abs(y-.126))));
           col*=1.-.214*reveal;
         }else if(kind==62.){
           float lunar=grain(plane*3.84)+.743*grain(plane*7.636);
           col=vec3(2.176,1.371,.686)*(.823+.139*lunar);
         }else if(kind==63.||kind==65.){
           float flick=seed(floor(plane*18.147));
           float pulse=.473+.736*sine(clock*.628+flick*18.342);
           col=base*(.873+1.393*pulse);
         }else if(kind==64.)col=base*.746+blue*.133;
         else if(kind==66.){
           float shade=spot((p.x-13.14)*.116)*spot((p.y-2.37)*.517);
           col=mix(base*vec3(.294,.339,.647),base+blue*.072,shade);
           col*=.697+.407*fleck;
         }else if(kind==25.){
           vec2 xy=uv-.5;
           float a=atan(xy.x,xy.y),r=length(xy);
           float flutes=pow(sine(a*32.+r*3.),4.);
           float petal=smoothstep(.941,.987,sine((r+.029*flutes)*24.));
           col=mix(base*light,gold*(.668+.291*flutes),petal);
           col+=gold*.193*flutes;
         }
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name=site.label+' • '+['street','main room','upper','entrance','auditorium','stage'][id]+(glass?' glass':'')
   m.userData.eastBroadway=id;m.userData.noShadow=id!==0||glass
   if(glass)m.forceSinglePass=true
   return m
 }
 // 151 West 46th. The street vestibule enters a long room, with the
 // glass dining room to the left and the main bar to the right.
 const bay=j=>1.874+2.353*j
 const front=30.574,door=bay(2),upper=3.454
 const stairsX=12.331,stairsA=4.236,stairsB=11.582,stairsW=2.018,steps=22
 const mezzEnd=14.487,barTop=1.157,office=12.622
 const stair=z=>base+(upper-base)*clamp((z-stairsA)/(stairsB-stairsA))
 const floorPlan=rect(.053,.024,14.671,front)
 const mezzPlan=[[.191,.231],[14.529,.231],[14.529,25.912],[10.529,25.912],
   [10.529,mezzEnd],[.191,mezzEnd]]
 const well=rect(stairsX-stairsW*.5-.067,stairsA-.057,stairsX+stairsW*.5+.067,stairsB+.053)
 const tables=[],furniture=[],palms=[],stools=[]
 function furniturePlan(){
   const block=(x,z,w,d,y=base)=>furniture.push([x,z,w*.5+.162,d*.5+.162,y])
   function table(x,z,w,d,layout,h=base,book=0){
     const q={x,z,w,d,layout,h,rows:[],book}
     tables.push(q)
     const side=layout==='banquette'||layout==='glass'||layout==='booth'
     const length=layout==='glass'?5:1
     const seat=(u,v,a,s,free=false)=>{
       if(!free)q.rows.push([u,v,a])
       if(s)havana.person(u,v,h,a,.478)
     }
     for(let s of S)for(let i=0;i<length;i++){
       const active=length===1?(s<0?book&1:book&2):book&&i%2===0
       if(side)seat(x+s*(w*.5+.314),z+(i-(length-1)*.5)*1.014,-s*H,active,
         s<0&&layout!=='glass')
       else seat(x,z+s*(d*.5+.314),s>0?PI:0,active)
     }
     block(x,z,w+(side?1.032:.077),d+(side?.057:1.031),h)
   }
   // The glass room has two five-place rows on either side of the
   // central aisle, set for twenty; adjoining tables seat two to four.
   for(let x of [1.376,3.983])table(x,26.648,.833,5.367,'glass')
   for(let i=0;i<4;i++)table(1.674,15.37+i*1.914,1.003,1.258,'banquette',base,i===1?3:i===3?2:0)
   for(let i=0;i<3;i++)table(4.422,15.693+i*2.342,.986,.959,'pair',base,i===1?3:0)
   for(let i=0;i<3;i++){
     table(1.728,2.201+i*2.535,1.066,1.273,'booth',base,i===1?3:0)
     table(4.211,2.198+i*2.534,1.072,1.119,'pair')
   }
   for(let i=0;i<3;i++)table(8.664,5.319+i*2.627,1.384,1.153,'pair',base,i===2?3:0)
   for(let i=0;i<4;i++)for(let x of [1.767,4.517,8.084]){
     const z=5.586+i*2.442
     table(x,z,1.383,1.031,'pair',upper,i===1&&x===1.767||i===3&&x===8.084?3:0)
   }
   for(let j=0;j<3;j++)table(11.672,16.476+j*3.356,1.313,1.183,'pair',upper,j===1?3:0)
   for(let i=0;i<11;i++){
     const z=15.379+i*1.033
     stools.push([7.973,z,H,base])
     if(i===2||i===5||i===6||i===9)havana.person(7.973,z,base,H,.792)
   }
   for(let i=0;i<4;i++){
     const x=8.063+i*.827
     stools.push([x,3.47,PI,upper])
     if(i===1)havana.person(x,3.47,upper,PI,.792)
   }
   for(let [x,z,h,s]of [[.934,14.416,base,1],[.856,18.304,base,.832],
      [.916,22.262,base,1.072],[5.012,22.362,base,.777],[10.122,29.647,base,.799],
      [.858,9.299,base,.824],[5.137,9.221,base,.684],[4.673,29.983,base,.694],
      [5.774,2.397,upper,.721],[10.131,13.961,upper,.716],[13.767,25.037,upper,.726]]){
     palms.push({x,z,h,s});block(x,z,.631*s,.632*s,h)
   }
   block(1.009,5.194,1.324,8.492)
   block(2.872,11.46,4.895,3.328)
   block(1.017,18.529,1.361,7.731)
   block(9.112,20.706,3.03,12.203)
   block(9.407,28.573,1.806,1.197)
   block(9.201,1.804,5.086,4.071,upper)
   block(3.121,1.124,4.921,1.411,upper)
   for(let x of [5.58,10.486])for(let z of [9.061,14.147])block(x,z,.484,.484)
   for(let z of [4.166,7.885,11.604])block(5.66,z,.488,.431,upper)
   for(let z of [15.246,19.047,22.731])block(13.857,z,.823,1.991,upper)
   havana.person(9.497,20.054,base,-H,0,'desk')
   havana.person(9.497,17.486,base,-H,0,'desk')
   havana.person(9.14,1.786,upper,0,0,'desk')
   havana.person(9.341,27.717,base,.107,0,'desk')
 }
 havana.walk=(x,z,y)=>{
   if(x<.012||x>14.733||z< -.012||z>33.461)return null
   if(y<=4.329&&x>10.599&&z>20.27&&z<31.976)return .066-.253*clamp((z-front)/1.338)
   if(z>30.719&&abs(x-door)>1.445)return null
   if(z>=stairsA-.084&&z<=stairsB+.212&&abs(x-stairsX)<stairsW*.5+.098&&
      !(z<stairsA&&y>4.329))return stair(z)
   if(y>4.329&&(z<mezzEnd+.05||x>10.531&&z<25.943))return upper
   return base*clamp(33.034-z)
 }
 havana.block=(x,z,y)=>{
   if(x< -.021||x>14.756||z< -.015||z>32.576)return false
   const high=y>4.329
   if(z>30.704&&!high&&(box(x,z,4.691,31.62,.555,.563)||
      box(x,z,9.067,31.704,.551,.577)||abs(abs(x-door)-1.536)<.481&&abs(z-32.265)<.309))return true
   if(z>front-.141){
     if(z>front+.24&&abs(x-door)>1.249)return false
     if(!high&&abs(x-door)<.864)return false
     if(!high&&abs(x-office)<1.023&&z<front+.265)return false
     return true
   }
   if(x<.476||x>14.212||z<.718)return true
   if(z>stairsA-.21&&z<stairsB+.163&&abs(x-stairsX)<stairsW*.5+.281){
     if(abs(x-stairsX)>stairsW*.5-.158)return true
     if(z<=stairsA&&high||z>stairsB&& !high)return true
     return false
   }
   if(high){
     if(x<10.815&&z>mezzEnd-.277||z>25.616)return true
     if(z>stairsA-.267&&z<stairsB-.014&&abs(x-stairsX)<stairsW*.5+.351)return true
   }else{
     if(x>10.367&&z>14.245){
       if(x<10.919||z<21.714)return true
       if(z>28.896)return abs(x-office)>1.012
       if(z<24.531&&x>13.461)return true
     }
     if(z>stairsB-.137&&z<14.658&&x>10.657)return true
     if(z>28.951&&abs(x-door)>.91&&abs(x-door)<1.338)return true
     if(z>29.982&&x<10.582&&abs(x-door)>.898)return true
     if(x<5.474&&z>22.623){
       if(x>4.986)return true
       if(z<23.934&&abs(x-2.686)>.751)return true
     }
   }
   for(let [u,v,w,d,h] of furniture){
     if(high===(h===upper)&&box(x,z,u,v,w,d))return true
   }
   return false
 }
 havana.visible=(x,z,h)=>(h<10&&z> -6&&z<71&&x> -27&&x<43?2:0)|
    (h<8&&z> -1&&z<33&&x> -3&&x<19?4:0)|
    (h<8&&z>13&&z<65&&x> -2&&x<44?8:0)
 havana.routes=[
   [[[door,33.016],[door,25.239],[6.339,22.218],[6.339,13.483],[6.537,4.39]],12.037,.973,.096],
   [[[2.678,29.527],[2.678,22.617],[3.369,21.77],[3.369,15.34]],11.174,.87,.058],
   [[[6.291,13.137],[6.291,4.26],[6.922,2.788],[11.251,2.788],[12.345,3.115]],14.21,.872,.087],
   [[[6.264,13.338],[6.307,4.151],[9.516,4.151],[9.887,5.312],[9.887,12.934]],13.751,.849,.084,upper]
 ]
 havana.distant=k=>{
   k.box(7.354,5.138,15.318,14.676,14.872,30.597,0x8f6d55)
   k.box(7.361,25.703,19.548,14.662,27.812,22.143,0x745342)
   k.box(7.363,45.667,18.286,14.653,12.337,19.188,0x846452)
   k.box(7.368,53.308,17.714,14.67,4.812,17.887,0x886b52)
 }
 // Seven successive survey tiers above the orange storefront. A central
 // projection alternates with alternating side setbacks at high levels.
 function clubTower(t){
   const {G,B,O,R,k,edge,image,sheet,plate,near}=t
   const earth=0x754c3b,stone=0xc5b5a3,tan=0x9b765b,shadow=0x342926,iron=0x3e3232
   function mass(){
     B(7.365,9.831,15.238,14.616,5.483,30.381,earth,17)
     // North-facing court. A slightly proud sill on each offset.
     for(let [y,Y,x,X,z] of [[12.54,39.606,.047,14.678,30.526],[39.607,42.511,.057,14.674,28.947],
         [42.513,46.409,.063,14.676,28.964],[46.414,49.296,.054,14.672,27.483],
         [49.299,51.594,.061,14.674,27.481],[51.597,55.973,.065,14.669,26.458]]){
       const path=[[x,7.934],[9.914,7.934],[9.914,8.796],[X,8.796],[X,z],[x,z]]
       for(let j=0;j<path.length;j++){
         const a=path[j],b=path[(j+1)%path.length]
         sheet(a,b,y,Y,earth,17)
         if(j!==4&&[39.606,46.409,51.594,55.973].includes(Y))
           edge(...b,...a,w=>B(0,Y+.053,.012,w+.053,.167,.15,iron,1))
       }
       if(Y!==42.511&&Y!==49.296)plate(path,Y+.011,0x615952,15)
     }
     B(7.276,41.038,29.736,6.927,2.962,1.573,earth,17)
     B(7.277,47.867,28.172,6.911,2.903,1.471,earth,17)
     for(let [w,z,y] of [[14.673,30.592,39.61],[6.98,30.584,42.507],[14.744,29.018,46.389],
       [6.941,29.013,49.282],[14.712,27.524,51.58],[14.66,26.481,55.971]]){
       B(7.33,y,z,w,.258,.281,tan,15)
       B(7.336,y+.166,z+.067,w+.068,.118,.347,stone,15)
     }
     B(7.314,12.608,4.014,14.619,.118,7.863,0x5b5051,15)
     B(7.331,55.716,11.409,10.161,1.388,4.318,0x6e6663,16)
     B(7.271,56.471,11.413,10.329,.123,4.416,steel,1)
     for(let j=0;j<3;j++){
       const x=3.481+3.841*j
       B(x,56.283,16.869,2.877,.591,3.209,0x847b75,16)
       B(x,56.632,16.873,3.011,.176,3.243,0x544f4e,1)
       R(x,56.681,16.869,x,56.876,16.88,1.054,steel,1,12)
       R(x,56.871,16.864,x,56.913,16.878,.884,ebony,7,9)
     }
   }
   function window(x,y,w,h,j,louver=false){
     const r=.172+.817*abs(sin(x*1.646+y*.189)),v=.128+.832*abs(cos(j*3.737+x*1.771))
     B(x,y,.069,w+.116,h+.127,.153,shadow,7)
     imageWindow(x,y,.157,w,h,(round(r*237)<<16)+(round(v*239)<<8)+17)
     B(x,y-h*.5-.07,.147,w+.244,.134,.357,tan,15)
     if(near&&louver){
       B(x,y-h*.5+.293,.229,w*.794,.458,.283,0x958d84,1)
       B(x,y-h*.5+.305,.377,w*.746,.336,.063,0x594e43,16)
     }
   }
   function imageWindow(x,y,z,w,h,c){
     sheet([x-w*.5,z],[x+w*.5,z],y-h*.5,y+h*.5,c,18,'units')
   }
   function offices(){
     const width=3.387,start=2.262
     G(0,0,30.434,0,()=>{
       B(7.34,7.763,.024,14.594,4.808,.173,stone,15)
       B(7.367,10.023,.091,14.718,.437,.344,0x795338,15)
       B(7.37,10.314,.206,14.784,.226,.464,stone,15)
       for(let i=0;i<4;i++){
         const x=start+i*width
         B(x,7.379,.106,2.398,3.184,.239,iron,7)
         imageWindow(x,7.392,.238,2.161,2.983,0x3d8a21)
         B(x,7.141,.261,.111,2.474,.117,shadow,1)
         B(x,8.234,.264,2.183,.127,.131,iron,1)
         if(near)for(let d of S){
           B(x+1.162*d,7.344,.264,.091,3.213,.124,0x584536,1)
           B(x+.736*d,7.207,.289,.046,2.367,.043,iron,1)
         }
       }
       if(near)for(let j=0;j<45;j++)B(.182+.323*j,9.842,.273,.187,.243,.264,tan,15)
       for(let j=-1;j<4;j++){
         const x=start+(j+.5)*width
         B(x,9.308,.313,.916,1.381,.423,tan,15)
         B(x,9.323,.521,.688,1.209,.167,0x614130,15)
         B(x,9.909,.319,1.018,.18,.657,stone,15)
         O(x,9.562,.651,.237,.226,.131,0xc09b6a,15)
         O(x,8.989,.632,.153,.239,.143,0x956244,15)
         for(let s of S){
           O(x+.241*s,9.263,.674,.103,.266,.107,0xae855b,15,0,0,-s*.773)
           B(x+.334*s,9.381,.588,.111,.774,.16,0x886344,15)
         }
       }
     })
     G(0,0,30.531,0,()=>{
       for(let j=-1;j<4;j++){
         const x=start+(j+.5)*width
         B(x,24.813,.031,.628,28.206,.394,0x5c392d,17)
         B(x,12.028,.157,.343,2.871,.298,0x372421,17)
         B(x,13.463,.267,.554,.27,.364,tan,15)
         for(let d of S){
           B(x+.274*d,25.081,.277,.124,27.996,.209,tan,15)
           if(near)B(x+.309*d,24.287,.354,.065,26.779,.096,0x90664b,15)
         }
       }
       for(let i=0;i<4;i++){
         const u=start+i*width
         B(u,24.885,.023,.223,28.442,.333,earth,17)
         for(let s of S){
           const x=u+s*.701
           window(x,11.739,1.143,2.104,i)
           if(near){
             const pts=Array.from({length:10},(_,j)=>[x+.614*sin(-H+PI*j/9),
               12.746+.391*cos(-H+PI*j/9),.173])
             t.pipe(pts,.086,0x80523c,17,5)
           }
           for(let j=1;j<=8;j++){
             const y=11.733+j*3.217
             window(x,y,1.119,2.211,j+i,cos(x+j*5.7)>.919)
           }
         }
         for(let j=1;j<=8;j++)B(u,10.031+j*3.204,.123,2.481,.446,.137,0x56392c,17)
       }
     })
   }
   function terraces(){
     for(let j=0;j<5;j++){
       const y=[41.094,44.479,47.972,50.523,53.538][j]
       for(let i=0;i<8;i++){
         const main=i>1&&i<6,z=j===0&&main?30.534:j<2||j===2&&main?28.969:j<4?27.491:26.471
         G(0,0,z,0,()=>window(1.353+i*1.721,y,1.074,j===3?1.349:2.046,i))
       }
     }
     G(5.044,0,7.923,PI,()=>{
       for(let j=0;j<12;j++)for(let i=-2;i<=2;i++)window(i*1.791,14.728+3.384*j,1.101,1.968,j)
     })
     G(14.692,0,15.531,H,()=>{
       for(let j=0;j<9;j++)for(let i=-2;i<=2;i++)window(i*2.133,14.731+3.438*j,1.156,2.152,j)
     })
   }
   k.phases(mass,offices,terraces)
 }
 // Twin-sided blade over West 46th. Six open-channel letters, layered
 // glass tubing and the spreading fronds are readable from either end.
 function palmBlade(t){
   const {B,G,R,pipe,near,image,join,mesh}=t
   const x=.397,z=32.216,green=0x22da73,coral=0xff302a,honey=0xef8721
   function arm(){
     for(let y of [5.676,9.737,13.762,17.971]){
       B(x,y,31.396,.22,.164,2.091,ebony,1)
       B(x,y,30.604,.589,.516,.303,black,1)
       if(near)R(x,y-.069,31.944,x,y+.671,30.623,.068,ebony,1,5)
     }
     B(x,6.948,z,.471,3.997,2.842,0x162638,7)
     B(x,12.886,z,.321,9.217,1.961,black,7)
     B(x,17.972,z,.356,1.819,2.677,0x12251f,7)
     B(x,18.613,z,.374,.824,1.737,0x12251f,7)
   }
   function panel(direction){
     const offset=.257
     G(x,0,z,direction*H,()=>{
       function wave(q,y,c){
         const pts=Array.from({length:25},(_,i)=>[-1.053+2.106*i/24,y+.084*sin(TAU*i/8),q])
         pipe(pts,.019,c,2,5)
       }
       B(0,6.946,.186,2.742,3.913,.077,0x0e355a,7)
       image('central',0,8.228,.257,2.729,.984,0,12,0,.108)
       image('restaurant',0,6.738,.265,2.271,.414,0,12)
       image('bar',0,5.846,.271,1.182,.587,0,12)
       if(near)image('bar',0,5.852,.283,1.119,.519,0,13)
       wave(.294,7.593,0x609efd);wave(.293,7.289,0x3479ff)
       if(near){
         B(0,8.907,.248,2.763,.036,.037,honey,2)
         B(0,4.987,.248,2.741,.029,.031,0x3474ec,2)
       }
       const glyph={
         H:[[[.056,.041],[.056,.96]],[[.949,.041],[.949,.96]],[[.056,.497],[.95,.497]]],
         A:[[[.019,.029],[.464,.934],[.575,.934],[.986,.029]],[[.202,.403],[.822,.403]]],
         V:[[[.021,.96],[.439,.042],[.539,.042],[.964,.96]]],
         N:[[[.056,.041],[.056,.942],[.925,.047],[.925,.941]]]
       }
       for(let i=0;i<6;i++){
         const y=15.808-i*1.301,u=-direction*(.401+.168*cos((i+.34)*.621))
         const letter='HAVANA'[i]
         B(u,y+.575,.198,1.149,1.298,.128,0x391316,7)
         for(let pts of glyph[letter]){
           const outline=q=>pts.map(([x,v])=>[u+(x-.5)*.861,y+v*1.115,q])
           pipe(outline(.239),.151,0x731725,7,7)
           pipe(outline(.336),.084,coral,2,7)
           if(near)pipe(outline(.416),.028,0xff7866,2,5)
         }
       }
       const base=q=>direction*(.379+.182*sin(q*2.742))
       const edge=d=>Array.from({length:11},(_,j)=>[base(j*.1)+d*(.284-j*.013),8.911+j*.889,.239])
       join(edge(-1),edge(1),0x81442c,5)
       for(let d of S)pipe(edge(d),.027,honey,2,5)
       if(near)for(let j=1;j<10;j++)R(...edge(-1)[j],...edge(1)[j],.016,honey,2,4)
       const hub=base(1)
       for(let i=0;i<10;i++){
         const a=i*TAU/10+.154,w=1.144+.232*cos(i*2.413)
         const trace=d=>Array.from({length:8},(_,j)=>{
           const u=j/7,r=sin(u*PI)*.141*d
           return [hub+u*w*sin(a)+r*cos(a),17.836+u*w*cos(a)+.369*sin(u*PI)-r*sin(a)-.224*u*u,.278+.008*i]
         })
         const a0=trace(-1),a1=trace(1)
         join(a0,a1,0x17633b,7)
         pipe(a0,.034,green,2,5)
         if(near){
           pipe(a1,.023,0x3ad876,2,5)
           for(let j=1;j<7;j+=2)R(...a0[j],...a1[j+1],.016,green,2,4)
         }
       }
     })
   }
   t.k.phases(arm,function west(){panel(-1)},function east(){panel(1)})
 }
 function plant(t,x,y,z,s=1,street=false){
   const {B,O,R,join,pipe,G,near}=t
   G(x,y,z,0,()=>{
     const stem=h=>[s*.126*sin(h*2.721),h*s,.04*s*cos(h*4.411)]
     if(street){
       B(0,.298*s,0,.711*s,.611*s,.711*s,walnut,5)
       B(0,.601*s,0,.773*s,.096*s,.774*s,bronze,1)
       for(let d of S)B(.347*d*s,.308*s,0,.044*s,.501*s,.736*s,0x583629,17)
     }else{
       R(0,.086*s,0,0,.566*s,0,.271*s,ink,7,10)
       R(0,.506*s,0,0,.658*s,0,.327*s,0x654423,1,12)
       R(0,.632*s,0,0,.677*s,0,.293*s,0x352521,0,10)
     }
     const h=street?1.739:1.356
     for(let i=0;i<5;i++){
       const a=.576+i*(h-.576)/5
       R(...stem(a),...stem(a+(h-.576)/5),(.072-.0061*i)*s,0x71452c,5,6)
     }
     const [a,b,u]=stem(h)
     for(let j=0;j<(street?18:11);j++){
       const q=j*2.399,r=(.627+.473*sin(j*.397)**2)*s
       const dx=cos(q),dz=sin(q),v=.492+.643*sin(2*j+.35)
       const side=l=>Array.from({length:8},(_,i)=>{
         const f=i/7,d=l*(i%2?.103:.14)*s*sin(f*PI)
         return [a+r*f*dx+dz*d,b+r*(f*v-.352*f*f+.173*sin(f*PI))-.241*abs(d),u+r*f*dz-dx*d]
       })
       const left=side(-1),mid=side(0),right=side(1)
       join(left,mid,j%2?0x245635:0x518845,20)
       join(mid,right,j%2?0x366435:0x63934f,20)
       if(near&&j%3===0){
         pipe(mid,.009*s,street?palm:0x97a75d,street?2:0,4)
         if(street)for(let i=1;i<7;i+=2)R(...left[i],...right[i+1],.018,palm,2,4)
       }
     }
   })
 }
 function clubStreet(t,o){
   const {k,G,B,R,O,pipe,trim,image,near}=t
   const wash=0xd66a21,dark=0x402821,metal=0x43382e
   function arches(){
     G(0,0,front,0,()=>{
       B(5.292,4.884,-.082,10.496,1.154,.287,0xb83f26,15)
       B(5.249,4.302,.231,10.494,.178,.838,walnut,5)
       B(5.272,4.171,.573,10.482,.133,.227,bone,15)
       // A continuous wrought-iron guard over the street openings.
       B(5.279,4.943,.356,10.293,.069,.061,metal,1)
       B(5.271,4.521,.347,10.289,.063,.072,metal,1)
       for(let j=0;j<=40;j++){
         const x=.187+.254*j
         B(x,4.746,.352,.039,.531,.041,black,1)
         if(near&&j%2===0)O(x,4.776,.343,.092,.103,.039,metal,1,0,0,0,6)
       }
       for(let x of [.308,10.238]){
         B(x,4.741,.286,.517,.924,.539,0x994321,17)
         B(x,5.247,.282,.643,.162,.633,0x9e4b28,15)
       }
       const side=.931
       const piers=[[.049,bay(0)-side],[bay(3)+side,10.412]]
       for(let i=0;i<3;i++)piers.push([bay(i)+side,bay(i+1)-side])
       for(let [a,b] of piers){
         const x=(a+b)*.5
         B(x,1.918,-.118,b-a,4.579,.283,wash)
         B(x,2.437,.057,b-a+.158,.146,.267,bone,15)
         B(x,.141,.046,b-a+.087,.61,.216,0x62432a,15)
       }
       for(let i=0;i<4;i++)G(bay(i),0,0,0,()=>{
         portico(t,side*2,.134,2.449,.763,4.216,.273,dark,wash)
         const arch=Array.from({length:13},(_,j)=>{
           const a=(j/12-.5)*PI
           return [.874*sin(a),2.428+.728*cos(a),-.076]
         })
         pipe(arch,.047,dark,1,6)
         B(0,2.446,.027,1.837,.133,.137,black,1)
         for(let d of S){
           R(0,2.467,-.09,d*.632,2.991,-.09,.057,dark,1,6)
           B(d*.853,1.314,-.026,.134,2.554,.197,dark,5)
         }
         B(0,2.853,-.176,1.699,.795,.033,glass,9)
         if(i!==2){
           B(0,1.233,-.111,1.724,2.444,.037,glass,9)
           B(0,1.241,-.041,.061,2.469,.147,black,1)
           B(0,.202,.031,1.757,.371,.126,walnut,5)
           B(0,1.578,-.145,1.664,.041,.044,brass,1)
           for(let d of S)B(.091*d,1.345,.048,.037,.691,.043,brass,1)
         }
         if(near){
           B(-.899,2.861,.104,.163,.586,.181,black,7)
           B(-.896,2.854,.197,.119,.437,.076,light,2)
           B(0,4.074,.311,.131,.177,.154,black,1)
           R(0,3.931,.292,0,4.031,.304,.089,light,2,7)
         }
       })
       // Seasonal vestibule with a clear route through its centre.
       const v=door
       B(v,2.602,.628,2.38,.132,2.023,0x682c23,5)
       B(v,2.301,1.614,2.327,.577,.148,0x713127,5)
       image('havana',v,2.336,1.709,2.191,.434,0,13)
       for(let d of S){
         const u=v+d*1.089
         B(u,1.262,.528,.097,2.566,2.193,glass,9)
         for(let z of [-.411,.521,1.611])B(u,1.271,z,.091,2.541,.092,0x842e25,5)
         B(u,.457,.602,.137,.817,2.161,0x913f28,5)
         B(u,2.292,.573,.146,.514,2.186,0x833624,5)
         B(v+d*.991,1.214,1.597,.227,2.414,.199,0x66251d,5)
         if(near)image('havana',u+.086*d,1.721,.513,1.861,.477,d*H,13)
       }
       B(v,.012,.941,2.193,.071,2.203,0x443432,6)
       if(near){
         for(let [x,z,s] of [[4.691,1.046,1.068],[9.067,1.13,1.093]])plant(t,x,.046,z,s,true)
         for(let d of S){
           const x=door+1.536*d
           B(x,.823,1.691,.749,1.493,.093,ink,7,0,-.122)
           image(d<0?'clarinet':'malecon',x,.854,1.756,.671,1.268,0,11,-.122)
           B(x,1.599,1.587,.776,.118,.136,brass,1)
           for(let i of S)R(x+.337*i,.006,1.251,x+.337*i,1.633,1.573,.027,ink,7,4)
         }
         image('havana',2.873,3.717,.118,4.304,.657,0,13)
       }
     })
   }
   function entrance(){
     const x=office
     G(x,0,front,0,()=>{
       B(0,4.221,0,4.208,2.738,.381,0x252321,7)
       B(0,3.141,.187,3.921,.566,.632,0x655239,1)
       B(0,2.837,.334,3.477,.097,.217,light,2)
       image('office',0,3.181,.569,1.43,.486,0,13)
       image('street',0,3.893,.221,2.813,.397,0,13)
       for(let s of S){
         B(s*1.943,1.961,.047,.307,4.264,.339,ebony,3)
         B(s*1.537,1.536,.048,.644,3.239,.044,glass,9)
         B(s*1.178,1.418,.059,.137,3.037,.128,brass,1)
         if(near){
           B(s*1.182,1.437,-.68,.036,2.822,1.493,glass,9)
           B(s*1.168,1.397,-1.356,.084,2.803,.081,brass,1)
         }
       }
       B(0,-.107,.666,4.097,.091,1.371,concrete,15,0,.186)
     })
     o.B(x,-.02,25.687,4.084,.172,9.763,0x9f805e,4)
     o.B(x,4.206,25.674,4.187,.176,9.943,cream,3)
     o.B(x,2.107,21.23,4.051,4.624,.192,walnut,5)
     for(let s of S){
       o.B(x+1.943*s,2.103,25.822,.182,4.664,9.336,marble,3)
       o.B(x+.562*s,1.448,21.382,1.072,2.914,.102,steel,1)
       o.B(x+1.751*s,1.273,25.791,.092,.068,9.228,brass,1)
       o.B(x+1.544*s,3.994,25.932,.083,.177,8.926,pearl,2)
     }
     o.B(14.224,.633,23.499,.711,1.201,1.863,walnut,5)
     o.B(14.223,1.244,23.501,.837,.116,1.927,bone,3)
     o.image('office',x,3.476,21.368,1.684,.738,0,13)
   }
   k.phases(arches,entrance)
 }
 function clubRoom(e,g,u){
   const {k}=e
   const color=0xc9651e,linen=0xe2bd8b,cocoa=0x5e3923
   function shell(){
     const {B,plate}=e
     plate(floorPlan,base,0xb7895e,5)
     B(7.382,-.122,15.397,14.602,.275,30.221,0x49342b,7)
     B(7.332,3.427,.114,14.511,7.979,.181,0x875847,17)
     B(.113,3.499,15.267,.119,7.462,30.424,0x946c49,15)
     B(14.595,3.402,15.293,.144,7.377,30.514,0xb08a60,15)
     B(10.519,1.499,22.578,.176,3.416,15.973,0x724732,5)
     B(7.336,7.012,15.234,14.588,.167,30.348,0xb49069,15)
     B(12.536,1.473,17.829,4.159,3.821,5.852,0x765342,15)
     B(12.592,5.632,28.227,4.051,2.788,4.924,0xb68e5e,15)
     plate(mezzPlan,upper,0x66402a,5,[well])
     plate(mezzPlan,upper-.274,0x875131,5,[well])
     for(let [x,z,w,d] of [[5.321,mezzEnd,10.466,.151],[10.483,20.181,.162,11.572],
       [12.511,25.926,4.075,.186]]){
       B(x,upper-.174,z,w,.358,d,walnut,5)
       B(x,upper-.041,z,w+.043,.116,d+.055,brass,1)
       B(x,upper-.321,z,w+.053,.072,d+.054,ebony,1)
     }
     // Wainscot, plaster and individual picture rails on the long wall.
     g.B(.246,3.389,22.478,.196,7.153,15.711,color,3)
     g.B(.366,.668,22.433,.164,1.412,15.613,walnut,5)
     g.B(.471,1.39,22.443,.127,.116,15.647,cocoa,1)
     g.B(.436,4.777,22.425,.14,.097,15.653,cream,15)
     g.B(.416,4.901,22.418,.17,.093,15.611,cocoa,5)
     for(let i=0;i<4;i++){
       const z=15.748+i*3.917
       g.G(.342,0,z,H,()=>{
         g.trim(0,3.012,.044,3.327,2.976,cream,15,.061,.074)
         g.trim(0,3.014,.064,3.141,2.761,0xe8a360,15,.041,.043)
         g.B(0,3.018,.08,1.699,2.407,.131,0x47362b,5)
         g.trim(0,3.024,.179,1.647,2.403,brass,1,.079,.097)
         g.image(['malecon','clarinet','cabana','malecon'][i],0,3.021,.184,1.488,2.219)
       })
     }
     for(let i=0;i<7;i++){
       const z=15.327+i*2.344
       g.B(5.293,6.671,z,10.453,.551,.198,0x5b3422,5)
       g.B(5.307,6.407,z,10.218,.071,.287,0xc49e65,1)
       if(i<3)g.B(10.416,5.146,z,.193,3.281,.248,0x734029,5)
     }
     for(let x of [1.621,5.629,9.501])g.B(x,6.722,22.328,.191,.379,15.587,oak,5)
     g.B(5.313,6.229,30.483,10.498,1.683,.186,linen,15)
     for(let x of [5.58,10.486])for(let z of [9.061,14.147]){
       g.B(x,1.571,z,.396,3.246,.397,walnut,5)
       g.B(x,2.19,z,.429,1.497,.421,0xdfbe89,8)
       g.B(x,1.396,z,.521,.116,.518,walnut,5)
       g.B(x,2.975,z,.549,.261,.566,walnut,5)
       g.B(x,2.14,z+.231,.217,.37,.096,light,21)
       g.B(x,2.138,z-.226,.201,.372,.096,light,21)
     }
     // Separate tile, glazing and overhead portal to the private room.
     g.B(2.718,.058,26.711,5.033,.019,7.337,0xf5ddb8,4)
     g.B(2.732,3.918,26.697,5.04,.131,7.346,bone,3)
     g.B(5.218,1.997,26.677,.043,3.863,7.351,glass,9)
     for(let z of [23.023,25.514,27.978,30.377])g.B(5.219,1.938,z,.061,3.878,.074,ink,7)
     g.B(5.228,3.638,26.672,.103,.341,7.463,walnut,5)
     g.B(5.226,.145,26.692,.139,.197,7.448,ebony,7)
     for(let d of S){
       const x=2.696+d*1.676
       g.B(x,1.674,23.022,1.483,3.271,.054,glass,9)
       g.B(2.692+d*.94,1.742,23.059,.058,3.373,.092,brass,1)
       g.image('havana',x,1.643,22.966,1.417,.473,PI,13)
     }
     g.B(2.791,3.586,23.053,5.029,.518,.197,walnut,5)
     g.image('house',2.801,3.596,22.936,2.996,.446,PI,13)
     g.B(2.746,3.861,23.034,5.138,.086,.218,brass,1)
     for(let d of S)g.B(2.706+d*1.251,.161,23.077,2.361,.086,.119,brass,1)
     g.B(9.404,.617,28.528,1.601,1.173,.746,walnut,5)
     g.B(9.411,1.21,28.549,1.753,.107,.838,oak,5)
     g.image('havana',9.396,.736,28.967,1.377,.571,0,13)
     g.B(9.673,1.494,28.476,.486,.407,.078,black,1,0,.178)
   }
   function gallery(){
     const {B,R,edge,G,image,trim,O}=u,h=upper
     B(7.356,h+1.719,.338,14.303,3.479,.189,0xa87755,3)
     B(14.354,h+1.691,12.933,.163,3.511,25.387,0xb28a54,3)
     B(.341,h+1.681,7.214,.136,3.509,14.274,0xc3864b,3)
     B(.436,h+.609,7.294,.113,1.266,14.311,walnut,5)
     B(.508,h+1.266,7.287,.127,.103,14.228,brass,1)
     B(3.078,h+.487,1.116,4.651,.892,1.146,0x573923,5)
     B(3.078,h+.982,1.116,4.819,.122,1.219,oak,5)
     B(3.067,h+1.797,.497,4.707,2.83,.136,0x4a5026,20)
     image('love',3.152,h+2.474,.828,2.114,.741,0,14,0,.153)
     image('mojito',3.069,h+1.831,.831,3.327,.832,0,14,0,.137)
     for(let i=0;i<83;i++){
       const x=.986+(i%17)*.264,z=.635+.037*sin(i*.529),y=h+.974+floor(i/17)*.476
       const c=[0x6e8d42,0xb13f53,0x777533,0xb34d84,0x457045][(i+floor(i/4))%5]
       O(x,y,z,.187,.312,.114,c,20,.31*sin(i*4.481),.164*cos(i*2.),i*.829,6)
     }
     for(let j=0;j<3;j++){
       const z=4.166+j*3.719
       B(5.66,h+1.721,z,.359,3.432,.351,walnut,5)
       B(5.66,h+1.859,z,.396,1.717,.383,0xdfb985,8)
       B(5.662,h+3.134,z,.627,.263,.619,walnut,5)
       for(let d of S){
         B(5.661+.185*d,h+2.044,z,.098,.526,.229,pearl,21)
         B(5.661,h+2.045,z+.19*d,.224,.515,.076,light,21)
       }
       B(7.28,h+3.228,z,14.228,.283,.229,0x80442b,5)
       G(.458,h+1.973,z+.878,H,()=>{
         B(0,0,0,1.528,1.821,.112,walnut,5)
         image(['cabana','malecon','clarinet'][j],0,0,.091,1.339,1.694)
       })
     }
     for(let j=0;j<3;j++){
       const z=15.276+3.497*j
       B(13.886,h+.438,z,.871,.798,1.671,red,6)
       B(14.138,h+1.152,z,.241,1.061,1.731,red,8)
       image(['cabana','clarinet','malecon'][j],14.235,h+2.216,z,1.082,1.516,-H)
     }
     for(let [a,b] of [[[.34,mezzEnd],[10.529,mezzEnd]],[[10.529,mezzEnd],[10.529,25.827]]]){
       edge(...a,...b,w=>{
         B(0,h+1.088,0,w,.092,.121,walnut,5)
         B(0,h+.117,0,w,.066,.077,ebony,1)
         const n=ceil(w/.186)
         for(let j=0;j<=n;j++){
           const x=w*(j/n-.5)
           B(x,h+.596,0,.027,1.038,.032,ink,7)
           if(j%3===0)B(x,h+.637,0,.102,.101,.061,bronze,1,0,0,.785)
         }
       })
     }
     B(12.481,h+1.721,25.777,4.112,3.544,.163,walnut,5)
     image('mezz',12.517,h+1.847,25.673,3.128,.721,PI,13)
   }
   function stairs(){
     const {B,G,R,near,image}=g
     const A=stairsA,T=stairsB,W=stairsW,X=stairsX
     const dy=(upper-base)/steps,dz=(T-A)/steps
     B(X,(upper+base)*.5,T-.123,W-.164,upper-base,.23,0x553721,5)
     for(let i=0;i<steps;i++){
       const z=A+(i+.5)*dz,y=base+(i+1)*dy
       B(X,y-.089,z,W,.178,dz+.014,0x5c321f,5)
       B(X,y-.036,z-dz*.459,W+.009,.048,.036,brass,1)
       if(i%3===0)B(X,y-.101,z-dz*.511,W*.76,.038,.034,light,2)
     }
     for(let s of S){
       const x=X+s*W*.5
       R(x,1.069,A,x,upper+1.003,T,.051,walnut,5,7)
       R(x,.143,A,x,upper+.061,T,.066,ink,7,7)
       B(x,upper-.139,(A+T)*.5,.159,.288,T-A,walnut,5)
       B(x,upper+1.044,(A+T)*.5,.068,.076,T-A,0x543723,5)
       for(let j=0;j<=steps;j++){
         const y=base+dy*j,z=A+j*dz
         B(x,y+.551,z,.038,1.03,.042,ink,1)
         if(near)B(x,upper+.522,z,.036,1.053,.04,ink,1)
       }
     }
     B(X,upper+1.021,A,W+.096,.094,.097,walnut,5)
     if(near)for(let i=-5;i<=5;i++)B(X+i*.177,upper+.533,A,.031,1.043,.039,ink,1)
     g.G(14.231,0,5.199,-H,()=>image('mezz',0,2.644,0,2.176,.617,0,13))
     g.B(14.373,1.737,7.333,.137,3.443,14.021,linen,3)
     g.B(12.461,1.597,13.277,3.89,3.279,1.099,walnut,5)
   }
   // Rings and table lights reference the same local floor, keeping the
   // hanging fixtures well clear of a visitor on the high landing.
   function lighting(){
     const {B,O,R,hoop}=g
     for(let z of [13.717,17.844,21.971]){
       const m=z<15?30:z<20?32:33,x=4.321,y=z<15?2.896:5.186
       R(x,y,z,x,z<15?3.314:6.808,z,.033,bronze,1,6)
       R(x,y-.046,z,x,y+.134,z,.172,brass,1,10)
       for(let j=0;j<5;j++){
         const a=j*TAU/5
         B(x+.594*sin(a),y,z+.594*cos(a),.164,.039,.972,0x774220,m,a,.027)
       }
       O(x,y-.156,z,.167,.129,.173,light,21)
     }
     for(let x of [1.151,2.987,6.873,9.616]){
       for(let j=0;j<4;j++){
         const z=14.851+j*2.483,y=3.381+.153*cos(j*.619)
         R(x,y,z,x,6.858,z,.019,ebony,7,5)
         R(x,y-.024,z,x,y+.187,z,.087,brass,1,7)
         O(x,y-.162,z,.227,.218,.235,pearl,21)
         hoop(x,y-.131,z,.229,.022,bronze,1,8)
       }
     }
     for(let x of [1.389,4.063])for(let z of [25.183,28.429]){
       R(x,2.791,z,x,3.962,z,.019,bronze,1,6)
       hoop(x,2.841,z,.253,.031,bronze,1,8)
       for(let i=0;i<5;i++){
         const a=i*TAU/5
         O(x+.246*sin(a),2.921,z+.249*cos(a),.079,.126,.076,cream,2,0,0,0,6)
       }
     }
     for(let inside of [0,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++){
       const z=3.763+i*2.716,x=1.72+j*3.181,y=inside?6.097:2.812
       const t=inside?u:g
       t.R(x,y,z,x,y+(inside?.829:.371),z,.027,brass,1,5)
       t.O(x,y-.087,z,.206,.147,.206,light,2,0,0,0,7)
     }
   }
   k.phases(shell,stairs)
   if(e.near)k.phases(gallery,lighting)
 }
 function clubDining(t,q){
   const {B,R,G,profile,join}=t
   const {x,h,z,w,d,layout,rows,book}=q
   const linen=layout==='glass',booth=layout==='booth',up=h===upper
   const top=.777,leather=linen?0xbf8268:booth?0xc36036:up?0x333039:0x823c26
   G(x,h,z,0,()=>{
     if(linen){
       B(0,.717,0,w,.107,d,cream,6)
       for(let s of S){
         const L=[],U=[]
         for(let i=0;i<21;i++){
           const v=d*(i/20-.5),u=w*.5+.077*sin(2.21*i)**2
           L.push([u*s,.362+.021*cos(i*.632),v])
           U.push([w*s*.5,.777,v])
         }
         join(L,U,white,6)
         B(0,.552,d*s*.503,w+.041,.449,.022,white,6)
         for(let r of S)B(.344*s,.389,d*r*.473,.061,.754,.063,walnut,5)
       }
     }else{
       R(0,.034,0,0,.109,0,.311,ebony,7,8)
       R(0,.092,0,0,.741,0,.071,black,7,6)
       B(0,.698,0,w-.031,.133,d-.031,walnut,5)
     }
     B(0,top-.024,0,w,.048,d,linen?white:booth?0x8c4127:0x764431,linen?6:5)
     if(booth){
       // The curved cane screen stops short of the aisle on either side.
       const arcQ=(y,r)=>arc(-.05,y,0,r,-PI-.177,.177,13)
       const shell=(a,b,r,c,f)=>join(arcQ(a,r),arcQ(b,r),c,f)
       shell(.059,.964,1.008,0xb04526,6)
       shell(.937,1.063,1.043,ebony,5)
       shell(1.04,1.431,1.038,0xf4ce8e,8)
       shell(1.417,1.475,1.048,ink,5)
       join(arcQ(.481,.621),arcQ(.481,1.012),leather,6)
       shell(.076,.478,.621,walnut,5)
       for(let i of [0,4,9,13]){
         const [u,,v]=arcQ(0,1.039)[i]
         B(u,.747,v,.061,1.446,.062,ebony,5)
       }
     }
     if(layout==='banquette'){
       B(-.883,.263,0,.779,.411,1.863,walnut,5)
       B(-.846,.436,0,.763,.094,1.874,leather,6)
       B(-1.186,.773,0,.168,.806,1.861,leather,6,0,0,.059)
       B(-1.172,1.213,0,.216,.082,1.874,walnut,5)
     }
     for(let v of linen?[-1.566,0,1.566]:[0]){
       R(0,.783,v,0,.938,v,.051,0xffac3d,2,6)
       R(0,.774,v,0,.969,v,.067,0xe7b679,9,6)
       B(.019,.818,v+.137,.058,.099,.06,steel,7)
       B(-.059,.837,v+.139,.057,.133,.056,black,1)
     }
   })
   function setting(u,v,a){
     G(u,h,v,a,()=>{
       const y=top+.008
       R(0,y,.494,0,y+.014,.494,.132,white,3,9)
       if(book&&((u*17+v)*23|0)%2===0){
         // A bowl of rice, black beans and vegetables.
         profile(0,y+.013,.497,.098,.043,.098,0xf9d9a3,0,7,5)
         for(let i of [-1,0,1])profile(.06*i,y+.047,.499+.022*sin(i*3.71),
           .037,.032,.032,[0x713913,0xe5b055,0x4c7b38][i+1],0,5,1)
       }else{
         for(let s of S)B(.032*s,y+.063,.502,.018,.127,.143,0xea952d,6,0,0,.537*s)
       }
       for(let s of S)B(s*.17,y+.006,.488,.018,.012,.183,steel,1)
       R(.193,y,.619,.193,y+.123,.619,.009,steel,1,4)
       profile(.193,y+.089,.619,.054,.126,.054,0xb9c8ca,9,6,3)
       if(book)profile(-.211,y,.555,.049,.126,.049,0xe8a628,0,6,4)
     })
   }
   for(let [u,v,a] of rows){
     G(u,h,v,a,()=>{
       for(let i of S)for(let j of S)B(.188*i,.248,.17*j,.038,.464,.039,ebony,5)
       B(0,.394,0,.476,.083,.457,walnut,5)
       B(0,.453,.003,.474,.057,.462,leather,6)
       for(let s of S)B(s*.201,.704,-.212,.049,.548,.052,walnut,5,0,-.082)
       if(linen)B(0,.734,-.219,.452,.523,.083,leather,6,0,-.082)
       else for(let i=0;i<3;i++)B(0,.701+i*.114,-.209-i*.01,.411,.069,.039,walnut,5)
     })
     setting(u,v,a)
   }
   if(booth||layout==='banquette')setting(x-w*.5-.314,z,H)
 }
 function clubStool(t,x,z,a,h){
   const {B,R,G,profile}=t
   G(x,h,z,a,()=>{
     for(let d of S){
       B(.172*d,.38,-.173,.039,.756,.038,ebony,5)
       B(.171*d,.376,.178,.038,.764,.041,ebony,5)
       B(.168*d,.274,0,.033,.054,.381,ebony,5)
     }
     B(0,.234,.172,.374,.053,.041,brass,1)
     B(0,.242,-.171,.382,.028,.036,ebony,5)
     profile(0,.688,0,.247,.076,.247,ebony,5,9,4)
     profile(0,.737,0,.246,.072,.247,h===upper?0x173c9d:0x8f3d25,6,10,1)
   })
 }
 function clubBar(t,up){
   const {G,B,R,P,image,profile}=t
   const h=up?upper:base,w=up?4.487:11.936
   const x=up?9.244:9.614,z=up?1.765:20.681
   const glossy=0x43201b,coffee=0x37201a,ruby=0xd12618
   G(x,h,z,up?0:-H,()=>{
     B(0,.523,.921,w,.986,.434,up?ruby:walnut,up?0:5)
     B(0,.138,1.148,w+.011,.164,.073,ebony,5)
     B(0,.959,1.133,w+.034,.072,.106,up?neon:oak,up?2:5)
     B(0,1.021,.926,w+.054,.119,.664,coffee,5)
     B(0,1.118,.933,w+.136,.078,.778,glossy,5)
     B(0,1.082,1.302,w+.092,.034,.038,bronze,1)
     R(-w*.489,.251,1.329,w*.489,.251,1.329,.037,brass,1,7)
     const posts=up?5:10
     for(let j=0;j<=posts;j++){
       const a=(j/posts-.5)*(w-.231)
       R(a,.263,1.071,a,.249,1.337,.024,bronze,1,6)
       if(!up)B(a,.565,1.139,.082,.728,.053,0x603523,5)
     }
     for(let d of S){
       B(d*(w*.5-.119),.546,.068,.248,1.064,1.771,walnut,5)
       B(d*(w*.5-.103),1.082,.034,.318,.112,1.937,glossy,5)
     }
     // The upper room has its own red lacquered bar. The main bar has
     // three separately silhouetted display mirrors below the balcony.
     const back=up?-1.023:-.575
     B(0,1.528,back-.071,w,3.247,.197,coffee,5)
     B(0,.496,back+.123,w-.011,1.026,.425,walnut,5)
     B(0,.964,back+.111,w+.038,.108,.541,0x251c18,1)
     B(0,2.851,back+.11,w+.094,.274,.598,walnut,5)
     B(0,3.016,back+.134,w+.137,.081,.649,brass,1)
     B(0,3.121,back+.094,w+.191,.159,.702,coffee,5)
     const n=up?1:3,slot=w/n
     for(let i=0;i<n;i++){
       const c=(i+.5)*slot-w*.5
       G(c,0,back,0,()=>{
         const a=slot*.409
         B(0,1.871,.094,slot*.824,1.753,.077,0x7d7563,7)
         B(0,1.167,.151,slot*.802,.241,.041,0xfdd58f,2)
         B(0,2.379,.148,slot*.801,.639,.043,up?0xf0ae53:0x9d6b43,up?21:1)
         B(0,2.702,.275,slot*.796,.034,.167,light,2)
         for(let d of S){
           B(a*d,1.937,.297,.193,1.878,.395,walnut,5)
           B((a-.112)*d,1.864,.324,.037,1.627,.039,gold,1)
           B((a-.448)*d,1.914,.277,.052,1.632,.132,ebony,1)
           image(i===1?'clarinet':'malecon',(a+.171)*d,2.013,.411,.223,1.331,0,10)
         }
         const drinks=[0x147658,0xc07929,0x912b16,0xf2bd70,0x477234,0xa75013,0xa6c4c7,0x282331]
         for(let j=0;j<3;j++){
           const y=1.047+j*.542,count=up?19:j===0?19:15
           B(0,y-.047,.274,a*1.947,.052,.279,0x43372b,7)
           B(0,y-.013,.267,a*1.927,.017,.246,0xffce68,2)
           for(let l=0;l<count;l++){
             const idx=l+13*i+4*j+h
             const x=(l/(count-1)-.5)*(2*a-.386)
             if(abs(abs(x)-a+.448)<.083)continue
             const r=.048+.018*sin(idx*5.273)**2,o=.292+.119*cos(2.377*idx)**2
             const v=.281+.035*sin(idx*11.66),k=floor(idx*1.612)%drinks.length
             profile(x,y,v,r,o,r,drinks[k],k%3?1:0,6,2)
             P(x,y+o*.304,v+r+.003,r*1.471,o*.321,k%4?bone:red,j===0?21:3)
             R(x,y+o*.923,v,x,y+o*1.044,v,.03,k%2?brass:ink,1,5)
           }
         }
       })
     }
     const count=up?3:9
     for(let j=0;j<count;j++){
       const u=(j/(count-1)-.5)*(w-.939)
       if(j===count-1||j===2){
         B(u,1.269,.655,.397,.249,.111,black,7,0,.228)
         B(u,1.304,.586,.361,.218,.027,0x567589,2,0,.228)
         R(u,1.163,.68,u,1.351,.66,.038,steel,1)
       }else{
         B(u,barTop+.009,1.021,.629,.015,.401,up?concrete:0x582823,up?6:5)
         for(let d of S)B(u+d*.056,barTop+.093,1.029,.018,.188,.211,0xef991c,6,0,0,.638*d)
         R(u-.213,barTop,.965,u-.213,barTop+.161,.965,.009,steel,1,4)
         profile(u-.213,barTop+.118,.965,.067,.119,.063,steel,9,6,3)
         if(j%2===0)profile(u+.263,barTop,1.016,.059,.147,.059,0xeca635,0,6,5)
       }
     }
     for(let u of up?[.671]:[-3.447,1.974]){
       R(u,barTop,.687,u,1.586,.687,.061,brass,1,9)
       R(u-.218,1.559,.691,u+.217,1.559,.691,.068,brass,1,8)
       for(let j=-1;j<=1;j++){
         R(u+j*.172,1.598,.694,u+j*.172,1.746,.724,.031,j===0?red:black,7,6)
         R(u+j*.172,1.548,.631,u+j*.172,1.444,.589,.022,steel,1,6)
       }
     }
   })
 }
 // Two original performers sit in the same batch as the platform.
 // A single 104 BPM clock drives the conga strokes and piano phrasing.
 const platform=.289
 function clubBand(t){
   const {B,R,O,P,G,profile,image,join}=t
   const X=2.869,Z=11.463
   B(X,.158,Z,4.861,.249,3.241,walnut,5)
   B(X,.282,Z,4.902,.014,3.278,0x4a261b,5)
   B(X,.251,Z+1.642,4.885,.042,.049,brass,1)
   B(X,1.768,9.967,4.821,2.901,.109,plum,22)
   for(let j=0;j<37;j++){
     const x=.522+j*.132
     R(x,.299,10.022,x,3.145,10.022,.085,j%3?0x7b1220:0x912325,22,7)
   }
   B(X,2.59,10.167,2.644,.726,.178,ebony,5)
   B(X,2.612,10.277,2.724,.519,.041,0x301e1b,5)
   image('live',X,2.618,10.326,2.241,.475,0,13)
   for(let j=0;j<5;j++){
     let x=.922+j*.956
     R(x,3.081,12.702,x,2.854,12.484,.117,ebony,7,7)
     R(x,2.871,12.493,x,2.823,12.451,.089,j%2?0xb6ddea:0xffaf6b,2,7)
   }
   for(let d of S){
     G(X+d*1.991,platform,12.562,-.171*d,()=>{
       B(0,.361,0,.653,.748,.481,ebony,7)
       B(0,1.054,.036,.542,.724,.392,black,7)
       for(let [y,r,z]of [[.376,.223,.251],[.96,.162,.244],[1.261,.093,.245]]){
         R(0,y,z-.044,0,y,z,r,0x66615d,7,12)
         R(0,y,z-.012,0,y,z+.012,r*.896,0x1f1c20,0,12)
         O(0,y,z+.017,r*.418,r*.411,r*.172,0x393334,7)
       }
     })
   }
   function player(drums){
     const skin=drums?0x914d35:0xc48758,shirt=drums?0x166869:0xe6d9bf
     const vest=drums?0x264a4f:0x343032,pants=drums?0x2c2523:0x252332
     const shoe=0x201c1d,z=.496,x=.23
     R(0,.012,0,0,.123,0,.247,0x32282a,7,7)
     R(0,.078,0,0,.763,0,.047,steel,1,7)
     profile(0,.673,0,.256,.097,.248,black,6,10,1)
     for(let d of S){
       R(d*.117,.808,0,d*.194,.683,.328,.095,pants,6,7)
       R(d*.194,.688,.326,d*.202,.159,.263,.07,pants,6,7)
       O(d*.198,.114,.342,.077,.076,.163,shoe,7,.124*d)
       O(d*.204,.671,.343,.081,.074,.089,pants,6)
     }
     O(0,.811,.009,.196,.144,.162,pants,6)
     O(0,1.101,.033,.217,.376,.152,shirt,6,0,.139)
     O(0,1.08,.014,.184,.289,.139,vest,6)
     R(0,1.34,.08,0,1.517,.094,.073,skin,0,8)
     for(let d of S){
       O(d*.097,1.137,.134,.076,.262,.067,vest,6,0,.094,-.203*d)
       B(d*.051,1.36,.212,.074,.105,.037,shirt,6,0,.12,-.538*d)
       const f=(drums?37:35)+(d>0?1:0),y=drums?.961:1.017
       O(d*.183,1.297,.038,.084,.107,.081,shirt,6)
       R(d*.183,1.321,.045,d*.242,1.027,.181,.074,shirt,f,7)
       R(d*.238,1.044,.178,d*.232,1.071,.241,.068,shirt,f,6)
       R(d*.241,1.039,.195,d*x,y+.014,z-.058,.049,skin,f,7)
       O(d*.244,1.029,.193,.056,.061,.059,skin,f)
       O(d*x,y+.016,z,.057,.035,.099,skin,f,.231*d,.072)
       for(let j=0;j<4;j++)R(x*d-.036+j*.023,y+.024,z+.032,
         x*d-.036+j*.023,y-.017,z+.096-.002*j,.012,skin,f,5)
     }
     const hair=0x282021
     O(0,1.561,.112,.117,.152,.131,skin,39,0,.174,0,11)
     O(0,1.659,.083,.126,.088,.135,hair,39)
     O(0,1.539,.23,.021,.039,.038,skin,39)
     O(0,1.49,.218,.053,.019,.014,hair,39)
     for(let d of S){
       O(d*.115,1.551,.104,.019,.032,.023,skin,39)
       O(d*.054,1.576,.224,.048,.022,.013,hair,39)
     }
     if(drums){
       profile(0,1.631,.093,.203,.036,.216,0xddbf87,39,11,1)
       profile(0,1.644,.093,.13,.124,.15,cream,39,11,5)
       R(0,1.66,.093,0,1.69,.093,.153,walnut,39,10)
       for(let d of S){
         const x=d*.229
         const shape=[[.103,.144],[.186,.164],[.689,.202],[.883,.18],[.914,.181]]
         let prev
         for(let [y,r] of shape){
           const a=arc(x,y,z,r,0,TAU,13)
           if(prev)join(prev,a,d>0?0xb56a28:0xcf7823,5)
           prev=a
         }
         for(let i=0;i<8;i++){
           const u=sin(i*PI/4),v=cos(i*PI/4)
           R(x+u*.197,.624,z+v*.197,x+u*.186,.906,z+v*.186,.014,steel,1,5)
         }
         R(x,.121,z,x,.173,z,.171,black,7,11)
         R(x,.895,z,x,.916,z,.188,brass,1,11)
         R(x,.908,z,x,.946,z,.177,bone,3,12)
       }
     }else{
       for(let d of S){
         R(d*.441,.036,z-.11,d*-.487,.944,z-.11,.031,ebony,7,6)
         R(d*.441,.036,z+.114,d*-.487,.944,z+.114,.028,ebony,7,6)
       }
       B(0,.917,z+.063,1.473,.122,.447,0x791c26,7)
       B(0,.989,z+.191,1.462,.047,.153,ink,7)
       for(let i=0;i<39;i++){
         const u=(i-19)*.034
         B(u,.982,z-.031,.032,.031,.193,white,3)
         if(i%7!==2&&i%7!==6)B(u+.017,1.003,z+.041,.016,.023,.134,black,7)
       }
       for(let d of S)B(d*.612,1.016,z+.162,.101,.027,.044,0x3999bd,2)
     }
   }
   G(1.641,platform,10.945,.449,()=>player(false))
   G(3.827,platform,10.946,.084,()=>player(true))
   for(let [x,z,s] of [[2.894,12.434,-1],[4.456,11.43,-1],[2.414,11.063,-1]]){
     R(x,platform,z,x,1.793,z,.019,steel,1,6)
     R(x,platform,z,x,platform+.047,z,.151,ebony,7,8)
     R(x,1.709,z,x+s*.315,1.922,z-.178,.014,black,7,6)
     R(x+s*.304,1.93,z-.17,x+s*.453,1.962,z-.242,.033,ink,7,7)
     O(x+s*.452,1.957,z-.242,.051,.053,.049,steel,7)
   }
 }
 const [soundX,soundZ]=havana.world(2.931,11.538)
 window.HavanaAct={
   voice(eye){
     if(!eye||!Number.isFinite(havana.base))return null
     const [x,z]=havana.local(eye.x,eye.z),y=eye.y-havana.base
     if(x<.048||x>14.593||z<.212||z>31.626||y<.341||y>6.868)return null
     if(x>10.563&&z>14.417&&(y<3.466||z>25.792))return null
     return {x:soundX,y:havana.base+1.683,z:soundZ}
   }
 }
 function havanaArchitecture(zone,lot,lod){
   const e=zone(0),g=lod?e:zone(1),u=lod?e:zone(2),o=lod?e:zone(3)
   const k=e.k
   k.phases(function tower(){clubTower(e)},function blade(){palmBlade(e)},
     function street(){clubStreet(e,o)},function rooms(){clubRoom(e,g,u)})
   if(lod)return
   const seat=h=>h===upper?u:g
   const dining=[]
   for(let i=0;i<tables.length;i+=5){
     dining.push(function diningSet(){
       for(let q of tables.slice(i,i+5))clubDining(seat(q.h),q)
     })
   }
   k.phases(...dining,function counter(){clubBar(g,false)},function counterTop(){clubBar(u,true)},
     function seating(){for(let p of stools)clubStool(seat(p[3]),...p)},
     function planting(){for(let {x,h,z,s} of palms)plant(seat(h),x,h,z,s)},
     function band(){clubBand(g)})
 }
 host(havana)
 furniturePlan()
 register(havana,havanaArchitecture)
 // Lyceum. Local x follows 45th Street. Positive depth v runs from
 // the pavement toward the proscenium. Seat backs face 45th Street.
 const LX=13.148,insideWidth=10.226,oldDoor=4.979,hallDoor=4.236
 const lobbyEnd=4.541,rearLevel=.514,stageHeight=1.178
 const rearDeck=v=>base+(rearLevel-base)*clamp((v-.361)/2.027)
 const orchestra=v=>.072+(rearLevel-.072)*clamp((19.939-v)/13.268)
 // The chart dimensions, both balcony overhangs and seats per section
 // follow the public plan. Side sections are swept toward the stage.
 const levels=[
   {front:19.024,pitch:.811,rise:0,bottom:0,arc:.0121,middle:.537,side:.519,offset:4.811,
    centre:[11,11,12,13,13,14,14,14,14,14,14,14,14,14,14],
    west:[0,3,4,6,7,8,8,8,6,9,9,9,9,9,9],east:[0,4,5,6,7,8,8,8,6,9,9,9,9,9,8]},
   {front:10.103,pitch:.854,rise:.319,bottom:4.168,arc:.0161,middle:.507,side:.466,offset:4.384,
    centre:[13,13,13,13,13,13,13,9,5],west:[12,12,12,12,11,11,11,10,0]},
   {front:8.395,pitch:.824,rise:.402,bottom:8.663,arc:.0194,middle:.507,side:.466,offset:4.228,
    centre:[12,12,12,12,12,0,0],west:[12,12,12,12,12,8,7]}
 ]
 const upperDeck=l=>l.bottom+(l.centre.length-1)*l.rise
 const landing=[rearLevel,upperDeck(levels[1]),upperDeck(levels[2])]
 const circle=landing[1],balcony=landing[2]
 const rowAt=(l,u,i)=>l.front-i*l.pitch+l.arc*u*u
 const deckAt=(l,u,v)=>l.bottom+l.rise*clamp((l.front+l.arc*u*u-v)/l.pitch,0,l.centre.length-1)
 const aisleAt=l=>.25*max(...l.centre)*l.middle+.5*l.offset
 const houseSeats=[[],[],[],[]]
 function housePlan(){
   const place=(level,u,y,v,a,w,occupied)=>{
     houseSeats[level].push([u,y,-v,a,w,occupied])
     if(occupied)lyceum.person(LX+u,-v,y,a+PI,.468,'spectator')
   }
   for(let [level,l] of levels.entries()){
     l.n=l.centre.length;l.east??=l.west
     l.aisle=aisleAt(l)
     for(let i=0;i<l.n;i++){
       const {centre,west,east,side,middle,offset}=l,c=centre[i],L=west[i],R=east[i]
       const occupied=(j,s)=>{
         const idx=i*5+level*7+s*11+floor(j*.5)*13
         return level===0?(idx+231)%16===0||(idx+127)%19===0:(idx+103)%18===0
       }
       const chair=(u,j,s)=>{
         const v=rowAt(l,u,i),y=level?l.bottom+l.rise*i:orchestra(v)
         const a=atan2(2*l.arc*u,1)
         place(level,u,y,v,a,s?side:middle,occupied(j,s))
       }
       for(let j=0;j<c;j++)chair(middle*(j-(c-1)*.5),j,0)
       for(let s of S){
         const n=s>0?R:L
         for(let j=0;j<n;j++){
           const shift=level===0&&i===8?side*2:0
           chair(s*(offset+(j+.5)*side+shift),j,s)
         }
       }
     }
   }
   // Two first-tier boxes, each containing two rows of four.
   for(let s of S)for(let i=0;i<2;i++)for(let j=0;j<4;j++){
     const u=(j-1.5)*.615,v=.629*i-.089
     place(3,s*(8.21+.677*u+.736*v),4.155,17.741-.736*u+.677*v,s*.84,.532,j===2&&!i)
   }
   lyceum.person(LX-6.038,-1.017,.321,H,0,'desk')
   lyceum.person(LX+6.045,-1.018,.321,-H,0,'desk')
 }
 // The two mirrored stairs turn through 180 degrees without portals.
 // The upper floor can therefore be reached and left on either side.
 const flight={start:6.551,end:10.852,middle:2.04,radius:.953,width:1.335,run:15,turn:10}
 const {start:runA,end:runB,middle:turnV,radius:turnR,width:runW,run:treads,turn:bend}=flight
 const outV=turnV+turnR,inV=turnV-turnR
 const risers=2*treads+bend,wellEdge=outV+runW*.5+.105
 const flightPoint=(j,d=0)=>{
   const r=turnR+d
   if(j<=treads)return [runA+(runB-runA)*j/treads,turnV+r]
   if(j>=treads+bend)return [runA+(runB-runA)*(risers-j)/treads,turnV-r]
   const q=(j-treads)*PI/bend
   return [runB+r*sin(q),turnV+r*cos(q)]
 }
 function flightAt(r,v){
   if(r>=runB)return treads+atan2(r-runB,v-turnV)*bend/PI
   const j=treads*clamp((r-runA)/(runB-runA))
   return v>turnV?j:risers-j
 }
 function flightHeight(n,j){return landing[n]+(landing[n+1]-landing[n])*clamp(j/risers)}
 function flightPair(r,v,eye){
   const j=flightAt(r,v)
   const a=flightHeight(0,j),b=flightHeight(1,j)
   return eye-1.655<(a+b)*.5?0:1
 }
 const layer=eye=>eye<4.146?0:eye<9.471?1:2
 lyceum.walk=(x,z,eye)=>{
   if(z>1.426||z< -20.698||x<.011||x>26.284)return null
   const r=abs(x-LX),v=-z
   if(z>.019&&r>6.465)return null
   if(r>=runA&&v<wellEdge&&v>.161){
     return flightHeight(flightPair(r,v,eye),flightAt(r,v))
   }
   const n=layer(eye)
   if(n)return deckAt(levels[n],r,v)
   if(v<0)return base-.237*clamp(-v/1.426)
   return v<lobbyEnd?rearDeck(v):orchestra(v)
 }
 function chairBlock(l,u,v){
   const j=round((l.front-v+l.arc*u*u)/l.pitch)
   if(j<0||j>=l.n||abs(v-rowAt(l,u,j))>.407)return false
   const r=abs(u),n=u<0?l.west[j]:l.east[j]
   if(l.centre[j]&&r<l.centre[j]*l.middle*.5+.145)return true
   const offset=l.offset+(l===levels[0]&&j===8?l.side*2:0)
   return !!n&&r>offset-.151&&r<offset+l.side*n+.148
 }
 lyceum.block=(x,z,eye)=>{
   if(x<-.012||x>26.333||z>.283||z< -60.556)return false
   const u=x-LX,r=abs(u),v=-z
   if(v>29.778)return r<2.318
   if(v>9.259&&v<14.287&&x<2.394)return false
   if(v<.421)return !(eye<4.146&&(r<.942||abs(r-oldDoor)<.915))
   if(r>=runA&&v<wellEdge){
     const gap=r>runB?hypot(r-runB,v-turnV):abs(v-turnV)
     return abs(gap-turnR)>runW*.5-.118
   }
   const level=layer(eye)
   if(v<wellEdge){
     if(r>runA-.166&&abs(abs(v-turnV)-turnR)>.534)return true
     if(!level&&v<2.188&&r>5.429)return true
     if(level===2&&r>runA-.17&&v>turnV)return true
     if(level===2&&r<1.479&&v<2.829)return true
   }
   if(r>insideWidth-.169)return true
   if(v>wellEdge&&v<wellEdge+.224&&r>runA-.214)return true
   if(!level){
     if(v<lobbyEnd-.957)return r>6.32&&v>=wellEdge
     if(v<lobbyEnd+.673)return r>.768&&abs(r-hallDoor)>.767
     if(v>19.932-.0187*r*r)return true
   }else{
     const l=levels[level]
     if(v>rowAt(l,r,0)+.518)return true
   }
   return chairBlock(levels[level],u,v)
 }
 lyceum.visible=(x,z,h)=>{
   const r=abs(x-LX)
   const foyer=r<23&&z> -9&&z<31&&h<10
   const house=r<14&&z> -29&&z<2.7&&h<18.219
   return (foyer?2:0)|(house?4|16|32:0)
 }
 lyceum.routes=[
   [[[LX-4.625,-5.593],[LX,-5.593],[LX+4.912,-5.593]],11.181,.891,.082,rearLevel],
   [[[LX-5.257,-3.219],[LX-2.849,-3.215],[LX+4.857,-3.197]],8.647,.741,.065,rearLevel],
   [[[LX-5.111,-1.397],[LX+4.87,-1.373]],13.487,.784,.058,circle]
 ]
 lyceum.distant=k=>{
   k.box(LX,12.824,-4.196,26.219,25.712,8.313,0xb5a490)
   k.box(LX,9.479,-13.925,26.184,19.298,11.043,0x907964)
   k.box(LX,15.862,-24.598,26.248,31.962,10.375,0x714b3c)
   k.box(13.219,15.938,-45.07,4.541,31.936,30.656,0x754d3e)
 }
 // Ornament repeats on the relief panels and ceiling frames. This
 // sheet uses skylines and a monogram in place of historical portraits.
 function playhouseArt(k,ready){
   illustrations(k,()=>{
     if(k.shared.lyceumArt)return ready()
     let tex,c
     const pearl='#ffe9b5',bone='#eec990',gold='#c6924f',dark='#533728',
       night='#163656',lime='#cfb17d',rose='#754737',orange='#df7b56',sun='#fde4b4'
     const rand=k.rng(100149)
     function panel(i,draw){
       c.save();c.translate(512*(i%2),256*floor(i/2))
       c.beginPath();c.rect(0,0,512,256);c.clip();draw();c.restore()
     }
     function rect(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
     function tone(x,y,X,Y,...colors){
       const g=c.createLinearGradient(x,y,X,Y)
       colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
       return g
     }
     function ring(x,y,w,h,v,q=0){
       c.beginPath();c.ellipse(x,y,w,h,q,0,TAU);c.fillStyle=v;c.fill()
     }
     function poly(p,v){
       c.beginPath();c.moveTo(...p[0])
       for(let j=1;j<p.length;j++)c.lineTo(...p[j])
       c.closePath();c.fillStyle=v;c.fill()
     }
     function stroke(p,w,v){
       c.beginPath();c.moveTo(...p[0])
       for(let j=1;j<p.length;j++)c.lineTo(...p[j])
       c.strokeStyle=v;c.lineWidth=w;c.stroke()
     }
     function letters(s,x,y,h,v,face='Georgia'){
       c.font='bold '+h+'px '+face;c.textAlign='center';c.textBaseline='middle'
       c.fillStyle=v;c.fillText(s,x,y)
     }
     function petal(x,y,r,a){
       const u=r*cos(a),v=r*sin(a),p=(m,d)=>[x+m*u-v*d,y+m*v+u*d]
       poly([p(0,0),p(.49,-.24),p(1.041,-.013),p(.51,.273)],dark)
       poly([p(.04,0),p(.52,-.232),p(1,0),p(.48,.142)],gold)
       poly([p(.24,-.046),p(.532,-.226),p(.867,-.063),p(.427,.013)],pearl)
     }
     function flower(x,y,r,n){
       ring(x+1,y+2,r*.977,r*.979,dark)
       for(let i=0;i<n;i++)petal(x,y,r,TAU*i/n)
       ring(x,y,r*.323,r*.323,dark);ring(x,y-1,r*.288,r*.29,gold)
       ring(x-r*.07,y-r*.108,r*.147,r*.13,pearl)
     }
     function frame(){
       const rim=tone(0,0,0,256,dark,gold,pearl,bone,gold,rose)
       for(let [b,v]of [[0,rim],[4,rose],[6,pearl],[10,gold],[13,dark],[16,lime]])
         rect(b,b,512-2*b,256-2*b,v)
     }
     function wreaths(){
       for(let i=0;i<2;i++)panel(i,()=>{
         frame()
         rect(24,24,464,208,tone(0,24,0,232,i?rose:dark,i?'#d89765':'#c69463',gold,lime))
         for(let s of S){
           const path=[]
           for(let j=0;j<27;j++){
             const u=j/26,x=256+s*(42+u*176),y=61+112*sin(PI*u)
             path.push([x,y])
             const a=atan2(.636*PI*cos(PI*u),s)
             petal(x,y,22,a+.783);petal(x,y,25,a-.874)
             if(j%3===0)ring(x,y,5.5,5.5,pearl)
           }
           stroke(path,3,rose)
           for(let k=0;k<2;k++)flower(256+197*s,57+137*k,24,8)
         }
         for(let j=-6;j<=6;j++)ring(256+27*j,213,6,6,j%2?rose:pearl)
         if(i){
           for(let [r,v]of [[89,dark],[85,pearl],[81,gold],[74,rose]])ring(256,125,r*.807,r,v)
           letters('L',255,128,114,pearl)
         }else flower(256,121,73,15)
       })
     }
     function ceiling(){
       panel(2,()=>{
         frame()
         for(let i=-5;i<=13;i++){
           stroke([[i*39,16],[i*39+193,243]],7,dark)
           stroke([[i*39-1,16],[i*39+191,243]],3,pearl)
           stroke([[i*39,16],[i*39-193,243]],7,rose)
           stroke([[i*39-1,16],[i*39-194,243]],3,bone)
         }
         for(let s of S)flower(256+s*183,128,52,13)
       })
       panel(3,()=>{
         frame()
         for(let s of S)for(let d of S){
           const x=256+181*s,y=128+62*d
           flower(x,y,33,9)
           for(let j=0;j<7;j++)petal(x-38*s,y,49,j*.36+PI*(1+s)*.5-1.067)
         }
         ring(256,128,122,101,rose)
         for(let i=0;i<36;i++)flower(256+113*cos(TAU*i/36),128+93*sin(TAU*i/36),11,7)
         flower(256,128,83,21)
       })
     }
     function port(){
       for(let j=0;j<2;j++)panel(4+j,()=>{
         rect(0,0,512,256,tone(0,0,0,256,'#362e52','#8f6d73',sun,orange,'#342942'))
         ring(188+j*164,117,77,76,sun)
         for(let i=0;i<67;i++){
           const x=rand()*525-11,y=17+rand()*95
           ring(x,y,1+rand()*22,rand()*4,'#f5be7647')
           ring(x,y,1.5,1.5,sun)
         }
         for(let k=0;k<2;k++)for(let i=0;i<22;i++){
           const x=24*i-4,w=9+rand()*34,y=92+rand()*92+k*27
           const col=k?night:'#7a5455'
           rect(x,y,w,237-y,col)
           if(i%4===0){
             rect(x+2,y-13,w*.713,17,col)
             poly([[x+2,y-12],[x+w*.4,y-48],[x+w*.76,y-12]],col)
           }
           for(let t=0;t<13;t++){
             const a=x+4+6*floor((w-7)/6*rand()),h=y+5+8*floor((217-y)/8*rand())
             rect(a,h,2,4,t%3?gold:pearl)
           }
         }
         rect(0,208,512,48,tone(0,209,0,256,'#913f31',orange,night))
         for(let i=0;i<120;i++)rect(rand()*512,209+rand()*46,5+rand()*21,.83,rand()>.5?night:pearl)
         for(let s of S){
           const x=256+s*178
           rect(x-14,45,28,197,night);rect(x-24,37,48,16,night)
           flower(x,42,15,7)
         }
         for(let i=-1;i<2;i++){
           const line=[]
           for(let z=0;z<21;z++){
             const x=78+i*356+z*17.8,y=53+88*sin(PI*z/20)
             line.push([x,y]);stroke([[x,y],[x,181]],2,night)
           }
           stroke(line,4,night)
         }
         rect(0,178,512,8,night)
       })
     }
     function marquees(){
       panel(6,()=>{
         rect(0,0,512,256,tone(0,0,0,256,'#091335','#23568c','#b46658','#15223a'))
         for(let i=0;i<141;i++)ring(512*rand(),152*rand(),1.1,.84,sun)
         ring(376,131,108,108,tone(319,158,372,42,orange,sun))
         for(let i=-1;i<27;i++){
           const x=22*i-13,y=139+83*rand()
           rect(x,y,24,266-y,night)
           for(let j=0;j<14;j++)rect(x+6*floor(3*rand())+3,y+7*floor(13*rand())+4,2,4,gold)
         }
         letters('BLUE HOUR',258,113,73,night)
         letters('BLUE HOUR',256,109,73,pearl)
         letters('A   N E W   P L A Y',257,179,24,bone,'Arial')
       })
       panel(7,()=>{
         frame()
         for(let j=0;j<13;j++)for(let i=0;i<5;i++){
           const x=27+j*38,y=34+i*46
           ring(x,y,16,21,dark)
           ring(x,y-1,13,20,tone(x-14,y-13,x+19,y+16,bone,pearl,gold,dark))
           ring(x-4,y-5,3,5,pearl)
         }
       })
     }
     k.phases(function canvas(){tex=k.tex(1024,1024,q=>{c=q})},
       wreaths,ceiling,port,marquees,function finish(){
         if(k.shared.lyceumArt){tex.dispose();return}
         tex.name='Lyceum • reliefs and murals';tex.anisotropy=4
         tex.needsUpdate=true;k.shared.lyceumArt=tex
       },ready)
   })
 }
 const chalk=0xd2cbc0,plaster=0xc8b496,ash=0x9f988f,dove=0xb7b2a8,
   limestone=0xd0c9bc,portland=0xdbd5cc,aged=0x7f7367,slate=0x68636a,
   cornice=0xafa598,rail=0x44392e,iron=0x2a2926,cocoa=0x4e291c,
   silk=0x72456a,ochreGold=0xc38640,glint=0xffdea7,coral=0xa85653
 const archPath=(x,y,z,rx,ry,n=20)=>Array.from({length:n+1},(_,i)=>{
   const a=(i/n-.5)*PI
   return [x+rx*sin(a),y+ry*cos(a),z]
 })
 function houseShell(t){
   const {B,G,R,P,image,trim,plate,near,k}=t
   const back=0x745143,side=0x927563
   function masonry(){
     // The western notch separates the auditorium from the rear of
     // 1540 Broadway. Continue the survey wall around all four returns.
     B(-13.047,9.478,-4.724,.164,19.443,9.083,side,17)
     B(-11.939,9.47,-9.156,2.297,19.423,.164,back,17)
     B(-10.618,9.447,-11.824,.187,19.415,5.455,back,17)
     B(-11.829,9.493,-14.386,2.562,19.352,.144,side,17)
     B(-13.045,9.468,-16.959,.158,19.454,5.292,side,17)
     B(13.047,9.477,-9.895,.154,19.418,19.472,back,17)
     B(0,18.917,-13.921,21.349,.512,11.516,0x75665c,7)
     for(let [x,v,w,d] of [[11.857,13.921,2.521,11.472],[-11.858,8.864,2.526,.794],
       [-11.881,16.946,2.506,5.182]])B(x,18.964,-v,w,.423,d,0x7e6a5e,7)
     for(let s of S){
       B(s*13.004,20.155,-4.192,.214,3.753,8.271,side,17)
       B(s*13.016,15.876,-24.586,.199,31.944,10.339,back,17)
       B(s*7.672,15.856,-29.684,10.878,31.977,.162,back,17)
       B(s*12.992,31.858,-24.595,.315,.231,10.497,ash,15)
       B(s*7.701,31.861,-29.643,10.87,.228,.308,ash,15)
       B(s*9.149,20.742,-2.112,7.781,1.986,4.116,limestone,15)
     }
     B(0,25.409,-19.537,26.122,12.938,.191,side,17)
     B(0,31.562,-24.621,26.123,.443,10.106,0x4c4444,7)
     B(0,31.873,-19.512,26.236,.214,.296,ash,15)
     B(0,20.27,-8.231,26.117,3.297,.222,side,17)
     B(0,19.361,-4.162,26.086,4.851,8.031,limestone,15)
     B(0,16.887,-4.021,26.027,.415,7.903,concrete,15)
     B(0,22.014,-4.276,26.162,.266,8.073,ash,15)
     B(0,11.083,-.144,26.199,12.361,.244,dove,15)
     // Keep the facade above the first-floor canopy closed even at
     // the middle level of detail, when the rooms are not scheduled.
     if(!near){
       B(0,1.948,-4.612,26.183,4.508,.235,cocoa,5)
       B(0,4.511,-2.24,26.18,.381,4.599,cocoa,5)
       B(0,.012,-2.237,26.123,.137,4.695,walnut,5)
     }
   }
   function flightHouse(){
     for(let s of S){
       G(13.011*s,0,-24.57,s*H,()=>{
         for(let j=0;j<4;j++)B((j-1.5)*2.984,22.067,.093,.427,18.947,.253,side,17)
         B(0,19.366,.182,10.297,.291,.249,aged,15)
         B(0,30.421,.186,10.312,.163,.229,aged,15)
         for(let j=0;j<4;j++){
           const x=3.026*(j*.97-1.46)
           B(x,28.217,.224,.792,2.162,.187,iron,7)
           B(x,28.233,.334,.708,1.992,.053,0x594c42,16)
         }
       })
       R(11.847*s,19.273,-18.669,11.847*s,31.853,-18.669,.143,rail,7,7)
     }
     B(0,20.594,-19.422,26.322,.291,.361,ash,15)
     for(let i=-4;i<=4;i++)B(i*2.969,25.748,-19.376,.447,12.077,.237,0x8f6755,17)
     for(let j=0;j<4;j++){
       const x=(j-1.5)*5.486
       B(x,32.297,-23.428,3.936,1.102,2.812,rail,7)
       B(x,32.914,-23.424,4.037,.243,2.964,ash,7)
       for(let s of S){
         R(x+1.023*s,32.917,-23.412,x+1.023*s,33.106,-23.412,.824,iron,7,10)
         R(x+1.023*s,33.091,-23.412,x+1.023*s,33.152,-23.412,.213,steel,7)
         for(let i=-3;i<=3;i++)B(x+1.023*s+i*.182,33.149,-23.406,.037,.026,1.116,steel,7)
       }
     }
     if(near){
       for(let v of [11.173,16.063]){
         B(4.145,19.688,-v,6.657,1.126,1.791,ash,7)
         B(4.146,20.312,-v,6.761,.163,1.939,dove,7)
         B(4.14,19.726,-v+1.011,6.491,.773,.064,rail,16)
       }
       for(let x of [-8.72,-7.381,-5.719]){
         R(x,19.246,-16.132,x,21.154,-16.132,.273,steel,1,8)
         R(x,21.122,-16.132,x,21.271,-16.132,.371,iron,7,9)
       }
       B(9.41,19.338,-13.762,.452,.607,10.551,slate,7)
     }
   }
   k.phases(masonry,flightHouse)
 }
 function dressingRooms(t){
   const {B,R,P,G,image,trim,near}=t
   // The narrow ten-storey return faces Havana Central across W 46th.
   B(.085,15.884,-44.601,4.489,31.809,29.894,0x775044,17)
   G(.084,0,-60.441,PI,()=>{
     const brick=0x855e4c
     B(0,17.733,-.518,4.491,28.237,.908,brick,17)
     B(0,31.864,-.579,4.541,.359,1.147,ash,15)
     for(let j=0;j<9;j++){
       const y=5.291+3.062*j
       for(let i of [-1,0,1]){
         const x=1.289*i
         B(x,y,-.036,.989,1.986,.142,iron,7)
         image('units',x,y,.058,.857,1.799,0,18)
         B(x,y-1.026,.034,1.061,.131,.268,ash,15)
         if(near)B(x,y+.971,.012,1.151,.217,.244,limestone,15)
       }
     }
     B(-1.991,1.647,-.408,.501,4.328,.846,brick,17)
     B(-.399,1.643,-.467,.218,4.317,.913,brick,17)
     B(2.003,1.671,-.421,.474,4.268,.853,brick,17)
     B(.726,.529,-.428,2.282,1.487,.851,brick,17)
     B(.764,2.488,-.151,2.211,2.538,.18,0x54453a,7)
     B(.766,2.314,-.036,2.056,1.867,.069,0xe7decb,6)
     for(let i=0;i<11;i++)B(-.177+.185*i,2.334,.012,.061,1.831,.092,
       i%2?0xcfbfad:0xdfd5c2,6,0,0,.046*sin(i*.686))
     B(.779,1.329,.042,2.257,.119,.213,ash,15)
     B(.741,3.337,.023,2.166,.15,.159,ebony,7)
     B(.778,3.561,.016,2.071,.329,.106,0x46382c,16)
     // Four shallow steel-edged steps, a recessed metal door and its
     // warm service light. The backstage space is closed to the public.
     B(-1.107,3.599,-.338,1.327,.525,.641,steel,16)
     B(-1.106,1.873,-.905,1.343,3.407,.128,0xcf9965,3)
     B(-1.092,1.791,-.822,1.041,2.226,.074,0x534a3c,7)
     B(-1.085,3.267,-.461,1.159,.059,.741,light,2)
     B(-.731,1.777,-.767,.059,.449,.068,ink,7)
     image('stage',-1.112,2.398,-.762,.996,.219,0,13)
     image('lyceum',-1.081,2.656,-.754,.953,.182,0,13)
     for(let i=0;i<4;i++){
       const z=.363-i*.281,y=.169*i+.154
       B(-1.102,y-.127,z,1.516,.245,.317,concrete,15)
       B(-1.104,y-.032,z+.149,1.536,.046,.058,steel,1)
     }
     for(let s of S)R(-1.115+.675*s,1.119,.368,-1.115+.675*s,1.654,-.607,.024,ink,7,6)
     B(-1.992,2.897,.041,.417,.39,.153,bronze,1)
     image('year',-1.99,2.904,.133,.384,.206,0,13)
   })
 }
 function streetDoors(t){
   const {k,G,B,R,O,P,pipe,trim,image,near}=t
   const doors=[-oldDoor,0,oldDoor],width=2.248
   function frontage(){
     const fragments=[[-13.066,-oldDoor-width*.5],[oldDoor+width*.5,13.062],
       [-oldDoor+width*.5,-width*.5],[width*.5,oldDoor-width*.5]]
     for(let [a,b] of fragments){
       const x=.5*(a+b),w=b-a
       B(x,2.326,-.012,w,5.284,.551,ash,15)
       for(let i=0;i<8;i++){
         const y=.483+i*.585
         B(x,y,.258,w-.017,.568,.178,i%3?limestone:dove,3)
       }
       B(x,.152,.327,w+.051,.393,.349,aged,15)
     }
     for(let s of S)G(9.622*s,0,.372,0,()=>{
       B(0,1.993,.03,1.687,2.689,.177,rail,7)
       trim(0,2.012,.137,1.617,2.62,brass,1,.091,.129)
       image('moon',0,2.008,.149,1.421,2.433,0,11)
       B(0,3.541,.094,1.831,.316,.328,iron,1)
       image(s>0?'time':'lyceum',0,3.542,.28,1.667,.241,0,13)
       const h=1.728
       B(2.08*s,1.587,-.017,1.465,3.116,.174,0x4c3930,5)
       B(2.082*s,3.266,.055,1.723,.214,.381,portland,15)
       if(near){
         trim(2.076*s,h,.082,1.39,2.835,walnut,5,.079,.082)
         B(2.074*s,h,.078,.938,2.414,.084,0x655440,16)
         B(2.739*s,1.37,.105,.052,.43,.083,bronze,1)
       }
     })
     for(let d of S){
       const u=d*oldDoor*.5
       B(u,1.976,.432,1.973,1.171,.162,rail,7)
       trim(u,1.973,.543,1.941,1.146,bronze,1,.067,.126)
       image('units',u,1.971,.581,1.812,1.028,0,d<0?56:54)
       image(d<0?'tickets':'time',u,1.227,.392,1.427,.198,0,24)
       if(near){
         B(u,2.672,.612,2.071,.137,.489,ink,7)
         B(u,2.609,.769,1.991,.049,.073,light,2)
       }
     }
     for(let x of doors)G(x,0,0,0,()=>{
       B(0,3.969,.021,width+.011,1.989,.512,limestone,15)
       B(0,3.203,.237,width+.351,.316,.617,aged,15)
       B(0,3.321,.238,width+.543,.14,.772,chalk,15)
       B(0,3.426,.239,width+.729,.112,.905,ash,15)
       B(0,3.013,-.088,width+.052,.209,.34,walnut,5)
       B(0,2.795,-.062,width,.316,.079,0x34282a,18)
       for(let s of S){
         B(s*(width*.5+.032),1.477,.196,.194,2.946,.562,dove,15)
         B(s*1.032,1.489,.037,.12,2.921,.241,cocoa,5)
         G(s*1.018,0,.044,s*.033,()=>{
           B(0,1.372,-.518,.089,2.636,1.095,walnut,5)
           B(-s*.064,1.552,-.537,.062,1.773,.868,glass,9)
           B(-s*.113,1.178,-.883,.052,.64,.059,brass,1)
           for(let h of [.47,2.456])B(-s*.079,h,-.514,.091,.088,1.071,brass,1)
         })
         if(near){
           O(s*.739,3.422,.705,.088,.214,.094,cornice,15)
           B(s*1.112,2.568,.402,.267,.424,.217,bronze,1)
           B(s*1.111,2.562,.547,.206,.317,.135,light,21)
         }
       }
       B(0,2.598,.024,width,.189,.291,cocoa,5)
       B(0,-.101,.708,width+.034,.059,1.473,concrete,44,0,.165)
       B(0,-.046,.608,width-.181,.023,1.184,plum,28,0,.165)
       image('entry',0,2.846,.111,1.397,.216,0,13)
       image('units',0,3.793,.348,2.002,.487,0,50)
     })
     B(0,4.557,.023,26.179,.814,.512,cornice,15)
     for(let s of S){
       const x=7.964*s
       B(x,2.348,.36,1.114,4.647,.655,limestone,15)
       B(x,.53,.468,1.381,1.051,.786,ash,15)
       B(x,1.167,.468,1.301,.183,.769,portland,15)
       if(near)image('units',x,2.491,.708,.813,1.996,0,51)
     }
   }
   function canopy(){
     // The sign follows three shallow waves, with a continuous ribbed
     // soffit and a return band visible from the curb and from above.
     const path=[],h=4.118,mid=6.097,span=mid*1.5
     const N=near?16:7
     for(let x of [-12.451,-11.285,-10.114])path.push([x,h])
     for(let j=0;j<=3*N;j++){
       const x=mid*j/N-span
       path.push([x,h+.538*sin(PI*j/N)**2])
     }
     for(let x of [10.117,11.224,12.451])path.push([x,h])
     const curve=(z,y=0)=>path.map(([x,v])=>[x,v+y,z])
     t.join(curve(.209),curve(3.451),0x5d5046,7)
     t.join(curve(.244,.476),curve(3.434,.476),0x473f39,7)
     t.join(curve(3.421),curve(3.421,.487),rail,7)
     t.join(curve(3.443,.07),curve(3.443,.397),0x392d29,5)
     for(let d of S)B(d*12.428,h+.223,1.839,.119,.498,3.219,iron,1)
     for(let height of [.024,.416,.508])pipe(curve(3.476,height),.038,brass,1,6)
     for(let [x,v] of path){
       R(x,v-.036,.307,x,v-.036,3.438,.041,bronze,1,5)
       if(near){
         R(x,v-.064,3.412,x,v-.274,3.412,.016,bronze,1,4)
         O(x,v-.271,3.411,.04,.082,.047,gold,1,0,0,0,5)
       }
       if(near)O(x,v+.227,3.491,.058,.063,.044,light,45,0,0,0,6)
       else P(x,v+.227,3.513,.127,.115,light,45)
     }
     if(near)for(let i=-6;i<=6;i++){
       const x=i*1.81,v=h+(abs(x)<span?.538*cos(PI*x/mid)**2:0)
       for(let z of [1.191,2.742]){
         R(x,v-.182,z,x,v+.042,z,.096,bronze,1,8)
         O(x,v-.231,z,.103,.117,.106,pearl,42,0,0,0,7)
       }
     }
     for(let j=-1;j<=1;j++){
       const x=mid*j
       if(near)O(x,5.234,3.439,.186,.207,.102,bronze,1,0,0,0,8)
       if(near)O(x,5.249,3.508,.102,.129,.072,gold,1,0,0,0,7)
       B(x,5.069,3.388,.972,.071,.221,brass,1)
       B(x,4.861,3.487,3.172,.324,.072,0x513121,7)
       image(j?'banner':'lyceum',x,4.864,3.543,2.973,.273,0,13)
     }
     for(let x of [-9.72,-3.079,3.079,9.72]){
       R(x,4.643,3.251,x,7.043,.115,.034,rail,1,6)
       B(x,4.847,3.047,.231,.379,.396,iron,7,0,-.213)
       P(x,4.911,2.822,.153,.307,glint,21,PI)
     }
   }
   function projecting(){
     // Double-sided bronze case at the western edge of the frontage.
     const x=-12.459,y=9.543,z=2.057
     B(x,y,1.926,.429,4.562,3.031,rail,7)
     B(x,y,.369,.724,5.252,.622,aged,15)
     for(let d of S){
       R(x+d*.273,y-2.321,.689,x+d*.273,y+2.347,.689,.114,brass,1,8)
       G(x+d*.237,y,z,d*H,()=>{
         B(0,0,0,2.956,4.426,.087,0x472f20,1)
         trim(0,-.238,.068,2.504,3.491,brass,1,.114,.161)
         image('moon',0,-.242,.153,2.219,3.301,0,11)
         const a=archPath(0,2.073,.019,1.414,.411,16)
         t.join(a,a.map(([u])=>[u,1.663,.019]),bronze,1)
         pipe(archPath(0,2.074,.11,1.432,.423,16),.047,brass,1,5)
         image('lyceum',0,1.916,.171,2.481,.443,0,13)
         for(let s of S){
           B(1.448*s,0,.039,.087,4.497,.137,brass,1)
           B(0,2.198*s,.041,2.883,.093,.14,brass,1)
           if(near)for(let j=0;j<13;j++)O(s*1.336,j*.309-1.94,.109,.039,.052,.054,
             j%2?bone:gold,1,0,0,0,5)
         }
       })
     }
   }
   k.phases(frontage,canopy,projecting)
 }
 function monument(t){
   const {k,G,B,R,O,P,trim,image,near,pipe,join,mesh}=t
   const shaftX=[-9.401,-7.546,-2.516,2.516,7.546,9.401]
   function column(x){
     const z=.779
     const level=(lo,hi,r,c=limestone,n=near?16:10)=>R(x,lo,z,x,hi,z,r,c,3,n)
     B(x,5.022,z,1.427,.507,1.554,ash,15)
     level(5.19,5.396,.737,limestone)
     level(5.373,5.721,.634,dove)
     level(5.638,5.809,.692,portland)
     if(near)level(5.784,13.628,.546,ash)
     if(near){
       // Alternating reeded and cabled flutes. The short individual
       // blocks in the lower drums retain their relief at eye level.
       const ring=(y,r)=>Array.from({length:55},(_,j)=>{
         const a=TAU*j/54,d=r*(j%2?.938:1.)
         return [x+d*sin(a),y,z+d*cos(a)]
       })
       join(ring(5.768,.615),ring(13.625,.537),limestone,41)
       for(let j=0;j<9;j++){
         const y=5.813+.891*j
         if(j<4){
           const r=.584-j*.011
           for(let i=0;i<13;i++){
             const a=(i/12-.5)*PI
             B(x+r*sin(a),y+.366,z+r*cos(a),.071,.679,.051,dove,3,a)
           }
         }
         level(y+.669,y+.721,.646-j*.009,portland)
         level(y+.709,y+.851,.625-j*.009,cornice)
         level(y+.846,y+.884,.637-j*.009,chalk)
         if(j%2===0)for(let i=-5;i<=5;i++){
           const a=.247*i,r=.634-.009*j
           O(x+r*sin(a),y+.784,z+r*cos(a),.051,.058,.057,limestone,3,a,0,0,5)
         }
       }
     }else{
       level(5.77,13.618,.585,limestone,14)
       for(let j=0;j<9;j++)level(6.481+.89*j,6.625+.89*j,.63,portland)
     }
     level(13.534,13.746,.656,ash)
     level(13.719,14.362,.683,cornice)
     level(14.226,14.479,.792,chalk)
     B(x,14.515,z,1.757,.182,1.822,ash,15)
     B(x,14.629,z,1.807,.109,1.839,limestone,15)
     // Layered acanthus on the basket, paired scrolls under the abacus.
     if(near)for(let j=-3;j<=3;j++){
       const a=j*.462
       O(x+.716*sin(a),13.999,z+.716*cos(a),.152,.427,.109,limestone,3,a,.256,0,6)
       if(near){
         O(x+.766*sin(a),13.893,z+.766*cos(a),.094,.317,.111,ash,3,a,.387,.229,5)
         O(x+.839*sin(a),14.129,z+.839*cos(a),.129,.178,.138,portland,3,a,.38,.45,6)
       }
     }
     for(let d of S){
       const u=x+d*.647
       R(u,14.287,1.411,u,14.287,1.661,.226,dove,3,10)
       if(near)R(u,14.287,1.658,u,14.287,1.705,.161,ash,3,9)
       if(near)R(u,14.287,1.703,u,14.287,1.738,.079,chalk,3,8)
     }
   }
   function french(u){
     G(u,0,0,0,()=>{
       const y=8.171,sill=5.613,spring=10.693
       B(0,y,.076,3.742,5.278,.251,cornice,15)
       B(0,y,.228,2.881,5.225,.119,aged,15)
       B(0,sill-.078,.313,3.941,.229,.976,chalk,15)
       B(0,sill-.288,.226,3.739,.151,.815,ash,15)
       B(0,y,.326,.131,5.101,.147,limestone,15)
       B(0,spring-.022,.33,2.881,.198,.182,limestone,15)
       for(let d of S){
         const x=d*.711
         B(x,y-.022,.278,1.262,4.908,.101,iron,7)
         P(x,y-.022,.34,1.129,4.827,0x728492,19)
         trim(x,y-.026,.373,1.227,4.899,dove,15,.069,.092)
         B(x,y,.401,.021,4.755,.039,0x756f6a,7)
         B(1.526*d,8.154,.351,.164,5.222,.207,limestone,15)
         B(1.791*d,8.172,.257,.211,5.317,.339,ash,15)
         B(1.854*d,8.198,.491,.064,5.284,.172,portland,15)
         B(1.394*d,5.343,.363,.38,.397,.631,cornice,15)
         if(near)for(let j=-3;j<=3;j++)B(x,y+.629*j,.417,1.113,.024,.032,0xbab2a6,7)
         if(near){
           for(let j=0;j<4;j++)O(1.765*d,6.262+j*1.239,.447,.092,.096,.052,limestone,3,0,0,0,6)
           R(.133*d,7.475,.437,.133*d,7.919,.437,.023,brass,1,6)
         }
       }
       const outer=archPath(0,spring,.286,1.899,1.842,22)
       const inner=archPath(0,spring,.344,1.361,.924,22)
       join(inner,outer,dove,3)
       join(inner,inner.map(([x])=>[x,spring+.019,.304]),0x607583,19)
       if(near)pipe(inner,.071,portland,15,6)
       pipe(outer,.109,ash,15,6)
       if(near)pipe(archPath(0,spring,.406,1.897,1.837,22),.042,chalk,3,6)
       if(near)pipe(archPath(0,spring,.399,.475,.374,12),.028,rail,7,6)
       if(near)for(let j=2;j<22;j+=3){
         const [x,y]=inner[j]
         R(x*.342,spring+.401*(y-spring),.393,x,y,.379,.021,rail,7,4)
       }
       if(near)for(let j=1;j<22;j++){
         const [x,y]=outer[j],[X,Y]=inner[j]
         R(x,y,.344,X,Y,.394,.022,ash,3,4)
       }
       R(0,12.038,.241,0,12.038,.423,.412,limestone,15,15)
       if(near)R(0,12.038,.419,0,12.038,.457,.327,aged,3,15)
       if(near)for(let i=0;i<7;i++){
         const a=i*TAU/7
         O(.136*sin(a),12.038+.136*cos(a),.466,.073,.143,.059,limestone,3,0,0,-a,6)
       }
       B(0,13.419,.096,4.731,1.199,.247,ash,15)
       image('units',0,13.399,.254,4.638,1.053,0,50)
       B(0,14.143,.241,4.802,.112,.415,dove,3)
     })
   }
   function entablature(){
     for(let [y,h,w,z,c] of [
       [14.803,.334,21.017,1.706,dove],[15.011,.183,21.281,1.882,limestone],
       [15.569,.987,20.864,1.651,ash],[16.092,.096,21.013,1.784,aged],
       [16.227,.174,21.391,2.013,dove],[16.467,.177,21.534,2.167,ash],
       [16.671,.313,21.772,2.369,portland],[16.916,.184,21.926,2.483,aged],
       [17.068,.123,22.113,2.567,limestone],[17.251,.227,21.317,1.994,cornice]]){
       B(0,y,z*.483-.033,w,h,z,c,15)
     }
     for(let j=-4;j<=4;j++){
       const x=j*2.302
       if(j%2===0)image('units',x,15.596,1.621,2.216,.802,0,50)
       else{
         // Theatre masks alternate with cartouches on the deep frieze.
         O(x,15.648,1.611,.319,.396,.189,dove,3)
         if(!near)continue
         O(x,15.591,1.813,.072,.167,.138,limestone,3)
         for(let s of S){
           O(x+.14*s,15.721,1.791,.081,.05,.038,aged,3)
           O(x+.291*s,15.749,1.722,.127,.247,.107,ash,3,0,0,.304*s,6)
           R(x+.03*s,15.832,1.844,x+.21*s,15.796,1.782,.041,chalk,3)
         }
         O(x,15.461,1.781,.137,.045,.039,aged,3)
         O(x,15.966,1.694,.131,.167,.108,chalk,3)
       }
     }
     for(let j=-17;j<=17;j++){
       const x=.601*j
       B(x,16.331,2.008,.281,.392,.497,ash,15)
       if(near){
         B(x,16.211,2.133,.203,.166,.173,chalk,15)
         O(x,16.172,2.219,.095,.077,.086,dove,15,0,0,0,6)
       }
     }
     for(let s of S){
       B(11.712*s,10.833,.179,2.782,13.236,.777,dove,15)
       B(11.718*s,15.038,.541,2.862,.328,.486,limestone,15)
       B(11.712*s,15.368,.481,2.826,.263,.384,ash,15)
       B(11.712*s,12.994,.332,2.849,.139,.625,limestone,15)
       for(let j=0;j<3;j++){
         const x=s*11.436,y=6.352+j*2.879
         B(x,y,.569,.734,1.453,.104,aged,15)
         B(x,y,.638,.579,1.281,.068,iron,7)
         P(x,y,.679,.535,1.154,glass,19)
         B(x,y-.749,.681,.885,.139,.449,chalk,15)
       }
     }
   }
   k.phases(...shaftX.map(x=>function shaft(){column(x)}),
     ...[-5.021,0,5.021].map(x=>function window(){french(x)}),entablature)
 }
 function mansard(t){
   const {B,G,O,P,R,join,pipe,trim,near,image}=t
   const dark=0x48444a,tin=0x85817e
   for(let s of S){
     B(s*11.61,18.608,-.091,2.891,2.891,.284,cornice,15)
     for(let j of [0,1])B(s*11.523,19.413+j*1.304,.127,3.121,.233,.538,chalk,15)
   }
   for(let j=-1;j<=1;j++){
     const x=j*4.617
     G(x,0,0,0,()=>{
       B(0,18.799,.044,3.198,3.477,.597,dove,15)
       image('units',0,18.797,.361,2.667,2.892,0,18)
       trim(0,18.793,.413,2.831,3.016,limestone,15,.174,.198)
       B(0,18.821,.472,.136,3.019,.096,limestone,15)
       B(0,20.338,.418,3.593,.192,.687,ash,15)
       B(0,20.509,.551,3.857,.163,.832,chalk,15)
       const base=[[-1.812,20.586,.587],[0,21.471,.587],[1.812,20.586,.587]]
       t.mesh(base.flat(),[0,1,2],ash,15)
       for(let d of S){
         B(d*.941,21.016,.723,2.202,.174,.589,limestone,15,0,0,-d*.452)
         B(d*.976,21.199,.732,2.299,.133,.687,dove,15,0,0,-d*.452)
       }
       if(near)O(0,20.91,.613,.193,.236,.112,cornice,15)
     })
   }
   B(0,17.521,1.422,21.029,.284,.682,limestone,15)
   B(0,18.334,1.427,21.061,.191,.559,chalk,15)
   for(let j=-2;j<=2;j++)for(let s of S){
     const x=s*(5.743+2.287*j)
     B(x,17.886,1.462,.533,1.219,.649,ash,15)
     B(x,18.483,1.471,.673,.143,.787,limestone,15)
   }
   for(let j=-33;j<=33;j++){
     const x=.308*j
     B(x,17.942,1.471,.133,.827,.202,dove,15)
     if(near)O(x,17.866,1.472,.129,.193,.134,limestone,3,0,0,0,6)
   }
   const baseZ=-.492,topZ=-3.073,baseY=21.633,topY=25.579
   const edge=(y,x,z)=>[[-x,y,z],[x,y,z]]
   join(edge(baseY,10.23,baseZ),edge(topY,7.934,topZ),slate,44)
   join(edge(baseY,10.23,-8.362),edge(topY,7.934,-7.518),dark,7)
   B(0,25.57,-5.293,15.976,.195,4.615,tin,7)
   B(0,25.671,topZ,16.218,.201,.232,rail,7)
   for(let s of S){
     join([[s*10.23,baseY,baseZ],[s*10.23,baseY,-8.362]],
       [[s*7.934,topY,topZ],[s*7.934,topY,-7.518]],dark,7)
     R(10.23*s,baseY,baseZ,7.934*s,topY,topZ,.091,dove,7)
     R(7.916*s,25.273,topZ,7.916*s,26.139,topZ,.043,rail,7)
     if(near)O(7.916*s,26.239,topZ,.113,.163,.113,iron,1)
   }
   if(near){
     for(let j=-24;j<=24;j++)R(.421*j,baseY,baseZ,.323*j,topY,topZ,.022,rail,7,4)
     for(let j=-22;j<=22;j++){
       const x=.341*j
       B(x,25.851,topZ,.022,.431,.029,iron,7)
       B(x,26.062,topZ,.103,.103,.041,iron,7,0,0,.785)
     }
   }
   for(let j=0;j<6;j++){
     G((j-2.5)*2.607,23.301,-1.179,0,()=>{
       B(0,.433,-.864,1.069,1.292,1.612,slate,7)
       B(0,1.081,-.829,1.171,.163,1.661,tin,7)
       const points=(r,z)=>Array.from({length:23},(_,k)=>[.623*r*sin(k*TAU/22),1.017*r*cos(k*TAU/22),z])
       const a=points(1.026,.572),b=points(.742,.637)
       join(a,points(1,-.908),tin,7)
       join(a,b,cornice,15)
       t.mesh([0,0,.598,...points(.798,.588).flat()],Array.from({length:22},(_,j)=>[0,j+1,j+2]).flat(),glass,19)
       if(near){
         pipe(points(.762,.676),.062,ash,15,5)
         R(0,.821,.674,0,-.822,.674,.034,tin,1,6)
         R(-.523,0,.677,.523,0,.677,.033,tin,1,6)
       }
       if(near)O(0,1.186,.531,.17,.287,.161,ash,3)
     })
   }
 }
 function candelabra(t,x,y,z,L,r,count=9){
   const {R,O,profile,G,hoop}=t
   G(x,y,z,0,()=>{
     R(0,0,0,0,L,0,.036*r,brass,1,6)
     R(0,L-.027,0,0,L+.054,0,.218*r,brass,1,9)
     profile(0,-.442*r,0,.177*r,.604*r,.177*r,gold,1,9,4)
     profile(0,.117*r,0,.126*r,.299*r,.126*r,brass,1,9,5)
     O(0,-.524*r,0,.098*r,.169*r,.099*r,glint,2,0,0,0,7)
     hoop(0,-.193*r,0,r*.558,r*.041,brass,1,12)
     for(let j=0;j<count;j++){
       const a=j*TAU/count
       G(0,0,0,a,()=>{
         R(0,-.208*r,.066*r,0,-.311*r,.617*r,.029*r,brass,1,5)
         R(0,-.311*r,.617*r,0,-.133*r,r*.928,.034*r,gold,1,5)
         R(0,-.142*r,.928*r,0,.096*r,.928*r,.041*r,brass,1,5)
         profile(0,.053*r,.928*r,.096*r,.104*r,.096*r,brass,1,7,4)
         R(0,.113*r,.928*r,0,.319*r,.928*r,.046*r,white,21,7)
         O(0,.409*r,.928*r,.064*r,.114*r,.069*r,glint,2,0,0,0,6)
         O(0,-.421*r,.616*r,.043*r,.103*r,.043*r,pearl,21,0,0,.078*sin(j),5)
       })
     }
   })
 }
 function sconce(t,x,y,z,a=0,s=1){
   const {G,R,O}=t
   G(x,y,z,a,()=>{
     O(0,0,0,.143*s,.372*s,.082*s,brass,1,0,0,0,7)
     for(let i of [-1,1]){
       R(0,-.088*s,.041*s,i*.156*s,-.091*s,.181*s,.021*s,bronze,1,5)
       R(.156*i*s,-.091*s,.181*s,.151*i*s,.159*s,.206*s,.027*s,gold,1,6)
       O(.151*i*s,.261*s,.206*s,.063*s,.117*s,.061*s,glint,2,0,0,0,6)
     }
     O(0,-.376*s,.059*s,.061*s,.106*s,.056*s,bronze,1)
   })
 }
 function ticketHall(t){
   const {k,B,R,G,join,image,mesh,sheet,pipe,trim,profile,hoop,O,plate}=t
   const cream=0xe6d9c0,wall=0xd7c3a3,onyx=0x42342b,inlay=0x8e6843
   const face=(x,v,s,fn)=>G(x,0,-v,s===1?0:PI,fn)
   function mosaic(){
     const baseLine=(v,y=rearDeck(v),r=6.601)=>[[-r,y,-v],[r,y,-v]]
     const lo=.369,hi=2.388
     join(baseLine(.007),baseLine(lo),plaster,3)
     join(baseLine(lo),baseLine(hi),0xdccaaf,44)
     join(baseLine(hi),baseLine(lobbyEnd+.213),0xdcc7ac,44)
     B(0,-.082,-2.334,13.172,.196,4.819,concrete,15)
     for(let s of S){
       const x=5.202*s
       for(let r of [0,.186]){
         const u=x+s*r
         for(let [v,w] of [[lo,hi],[hi,lobbyEnd]]){
           const line=v=>[[u-.027,rearDeck(v)+.014,-v],[u+.027,rearDeck(v)+.014,-v]]
           join(line(v),line(w),inlay,1)
         }
       }
     }
     for(let v of [2.463,4.267])B(0,.528,-v,10.183,.017,.061,inlay,3)
     image('units',0,.541,-3.365,1.952,1.692,0,51,-H)
     for(let x of [-4.233,4.233])for(let j=0;j<2;j++){
       const r=j===0?.423:.328
       R(x,.516,-3.447,x,.539+j*.006,-3.447,r,j?plaster:bronze,3,16)
     }
     for(let s of S){
       B(10.055*s,.22,-2.427,6.941,.371,4.071,marble,3)
       B(12.933*s,5.573,-2.318,.247,11.349,4.013,wall,15)
       B(9.729*s,2.337,-3.973,6.571,4.677,.236,wall,15)
       B(9.673*s,3.033,-.297,6.552,6.911,.241,limestone,3)
       B(9.819*s,2.981,-4.309,6.572,5.928,.239,walnut,5)
     }
   }
   function archway(x,v,s){
     face(x,v,s,()=>{
       const y=s>0?.503:base,d=1.113
       const top=y+2.736
       for(let j of S){
         B(j*(d+.537),y+1.481,0,1.033,3.522,.278,wall,3)
         B(j*(d+.534),y+.61,.171,1.023,1.246,.092,plaster,3)
         B(j*(d+.535),y+1.292,.201,1.039,.073,.146,inlay,1)
         B(j*d,y+1.349,.179,.108,2.823,.171,walnut,5)
         B(j*(d+.104),y+1.354,.182,.103,2.781,.16,brass,1)
         if(s===1){
           // Door leaves are open along the sides, with a clear middle
           // shared by the collision model and the entrance sight lines.
           G(j*1.049,0,.251,0,()=>{
             B(0,y+1.294,.031,.063,2.598,1.079,cocoa,5)
             B(-j*.061,y+1.351,.016,.091,2.406,.878,walnut,5)
             B(-j*.121,y+1.268,.319,.043,.676,.051,brass,1)
             B(-j*.127,y+1.268,.037,.057,.063,.893,brass,1)
           })
         }
         sconce(t,j*1.657,y+2.023,.172,0,.859)
       }
       B(0,4.547,.013,4.233,2.657,.287,wall,3)
       B(0,top,.212,2.743,.257,.186,plaster,3)
       B(0,top+.131,.227,2.942,.068,.197,gold,1)
       B(0,top-.129,.221,2.602,.088,.122,bronze,1)
       image(s===1?'main':'exit',0,top,.331,1.714,.182,0,24)
       const y1=s===1?3.451:3.149,y2=5.318
       const a=archPath(0,y1,.203,1.941,y2-y1)
       const rim=archPath(0,y1,.264,1.998,y2-y1+.061)
       const low=a.map(([u])=>[u,y1-.008,.203])
       join(low,a,0xffffff,s===1?54:55,'units')
       pipe(rim,.061,plaster,3,6)
       pipe(archPath(0,y1,.281,1.843,y2-y1-.111),.023,brass,1,5)
       O(0,y1+.271,.294,.336,.467,.102,brass,1)
       O(0,y1+.278,.364,.271,.411,.092,wall,3)
       image('units',0,y1+.248,.462,.357,.511,0,51)
       for(let j of S){
         R(j*.367,y1+.213,.326,j*1.087,y1+.011,.313,.041,bronze,1,6)
         for(let i=0;i<3;i++)O(j*(.429+.141*i),y1+.239-.047*i,.32,.113,.082,.062,plaster,3,0,0,.271*j,6)
       }
     })
   }
   function portals(){
     for(let j=-1;j<=1;j++)archway(j*hallDoor,lobbyEnd,1)
     // Street and auditorium spans differ. Narrow center panels preserve
     // the survey's three street thresholds behind the box office piers.
     face(0,.389,-1,()=>{
       B(0,4.132,.013,12.583,2.522,.289,wall,3)
       image('units',0,4.024,.176,3.912,1.842,0,54)
       pipe(archPath(0,3.541,.271,2.137,1.629),.084,plaster,3,6)
       for(let s of S){
         const x=s*2.507
         B(x,1.368,.056,2.748,2.823,.227,cream,3)
         B(x,.641,.171,2.703,1.381,.081,plaster,3)
         B(x,1.389,.187,2.708,.098,.148,bronze,1)
         image('moon',x,1.681,.278,.978,1.438,0,11)
         trim(x,1.693,.257,1.083,1.542,brass,1)
         sconce(t,x+.913*s,2.127,.156)
         image('exit',oldDoor*s,3.141,.189,1.131,.273,0,24)
       }
     })
     for(let s of S){
       G(s*5.658,0,-1.409,-s*H,()=>{
         B(0,.755,.024,1.001,.956,.397,walnut,5)
         B(0,1.276,.066,1.104,.107,.463,marble,3)
         B(0,2.092,.016,1.044,1.611,.037,glass,9)
         trim(0,2.097,.056,1.112,1.656,brass,1,.062,.076)
         B(0,3.122,.062,1.291,.377,.461,walnut,5)
         image('tickets',0,3.12,.314,1.214,.274,0,13)
         R(0,2.106,.031,0,2.106,.104,.109,steel,1,9)
         B(-.152,1.427,.098,.296,.174,.121,ebony,7)
       })
       B(s*6.375,1.576,-1.328,.174,3.327,1.91,cocoa,5)
       B(s*6.036,1.481,-2.034,.834,2.999,.099,wall,15)
       B(s*6.399,4.29,-2.285,.253,2.412,4.243,cream,3)
       R(s*6.231,.505,-4.049,s*6.231,4.114,-4.049,.192,marble,3,9)
       image('mezz',s*6.201,3.573,-2.924,1.979,.326,-s*H,24)
     }
   }
   function vault(){
     const h=3.348,H=5.299,z=2.442
     for(let j=-1;j<=1;j++){
       // Intersecting barrel vaults, with gilded rosettes along the ribs.
       const point=(a,b)=>[j*hallDoor+a*hallDoor*.5,h+(H-h)*sqrt(max(0,1-min(a*a,b*b))),-z+b*1.961]
       const n=12,row=i=>Array.from({length:n+1},(_,q)=>point(2*i/n-1,2*q/n-1))
       for(let i=0;i<n;i++)join(row(i),row(i+1),cream,3)
       for(let s of S){
         const p=Array.from({length:17},(_,i)=>{
           const a=sin((i/16-.5)*PI),p=point(a,a*s)
           p[1]-=.046;return p
         })
         pipe(p,.032,brass,1,5)
         for(let i=2;i<16;i+=4)O(...p[i],.084,.089,.081,plaster,3,0,0,0,6)
       }
       if(j)O(j*hallDoor,5.211,-z,.42,.147,.411,cream,21)
     }
     const mid=5.127
     R(0,mid-.039,-z,0,mid+.059,-z,1.167,plaster,3,24)
     R(0,mid-.071,-z,0,mid,-z,1.035,pearl,21,24)
     hoop(0,mid-.11,-z,1.122,.052,gold,1,24)
     for(let j=0;j<28;j++){
       const a=TAU*j/28
       O(1.096*cos(a),mid-.161,1.096*sin(a)-z,.046,.067,.047,glint,2,0,0,0,5)
     }
     candelabra(t,0,4.044,-z,1.05,.761,12)
   }
   k.phases(mosaic,portals,vault)
 }
 function grandStair(t,s,level){
   const {B,G,R,O,join,mesh,pipe,image}=t
   const width=runW*.5
   const y=j=>flightHeight(level,j)
   const p=(j,d,h)=>{const [u,v]=flightPoint(j,d);return [s*u,h,-v]}
   const tread=[],face=[],strip=[],apron=[]
   const quad=(list,a,b,c,d)=>list.push(...a,...b,...c,...d)
   function surface(list,c,f){
     const I=[]
     for(let i=0;i<list.length/3;i+=4)I.push(i,i+1,i+2,i,i+2,i+3)
     mesh(list,I,c,f)
   }
   for(let j=0;j<risers;j++){
     const a=y(j),b=y(j+1),W=width
     quad(tread,p(j,-W,b),p(j,W,b),p(j+1,W,b),p(j+1,-W,b))
     quad(face,p(j,-W,a-.022),p(j,W,a-.022),p(j,W,b),p(j,-W,b))
     quad(strip,p(j,-W,b+.007),p(j,W,b+.007),p(j+.117,W,b+.007),p(j+.117,-W,b+.007))
     quad(apron,p(j,-W,a-.212),p(j,W,a-.212),p(j+1,W,b-.212),p(j+1,-W,b-.212))
     for(let d of S){
       quad(apron,p(j,d*W,a-.233),p(j+1,d*W,b-.233),p(j+1,d*W,b),p(j,d*W,b))
     }
   }
   surface(tread,0xe9daca,3);surface(face,0xb89e7f,3)
   surface(strip,brass,1);surface(apron,plaster,3)
   for(let d of S){
     const path=(h,r=width)=>Array.from({length:risers+1},(_,j)=>p(j,d*r,y(j)+h))
     const top=path(1.003)
     pipe(top,.043,walnut,5,6)
     pipe(path(.934),.023,bronze,1,5)
     pipe(path(.157),.024,rail,1,5)
     for(let j=0;j<=risers;j++){
       const [x,h,z]=p(j,d*width,y(j))
       const finish=j===0||j===risers
       R(x,h,z,x,h+1.039,z,finish?.046:.017,rail,1,5)
       if(j%2===0){
         const M=p(j+.18,d*width,h+.587)
         B(...M,.058,.089,.093,bronze,1,0,0,.553)
       }
       if(finish){
         B(x,h+.681,z,.148,1.374,.136,bronze,1)
         B(x,h+.231,z,.218,.458,.21,walnut,5)
         O(x,h+1.449,z,.127,.133,.131,gold,1,0,0,0,7)
         R(x,h+1.51,z,x,h+1.687,z,.053,brass,1,7)
         O(x,h+1.774,z,.111,.129,.108,light,21)
       }
     }
   }
   const high=landing[level+1],bottom=landing[level]
   B(s*12.727,(high+bottom)*.5+1.473,-2.079,.172,high-bottom+.117,3.701,0xb98965,3)
   B(s*9.578,(high+bottom)*.5+1.553,-3.969,6.252,high-bottom+.119,.136,plaster,3)
   B(s*9.552,(high+bottom)*.5+1.573,-.245,6.221,high-bottom+.182,.151,chalk,3)
   B(s*9.721,bottom+1.746,-3.834,6.473,.067,.113,bronze,1)
   for(let j of [0,1]){
     const side=j===0?0:PI
     const v=j===0?-3.856:-.348,lo=bottom+(j===0?2.824:4.861)
     image('units',8.874*s,lo,v,2.15,1.617,side,54+j)
     B(8.874*s,lo+.862,v,2.232,.118,.156,brass,1)
     B(8.874*s,lo-.853,v,2.23,.117,.151,walnut,5)
     sconce(t,10.597*s,lo,v,side)
   }
   sconce(t,12.633*s,y(20)+1.873,-2.072,-s*H)
   if(level===0){
     B(s*9.634,.847,-.281,6.331,1.85,.137,cream,3)
     B(s*12.724,.881,-2.062,.178,1.912,3.579,dove,3)
   }else{
     B(s*9.706,13.733,-2.193,6.179,.199,4.118,plaster,3)
   }
 }
 function galleryLobby(t){
   const {B,G,R,O,trim,image,pipe}=t
   for(let n=1;n<=2;n++){
     const y=landing[n],label=n===1?'mezz':'balcony'
     B(0,y+1.861,-.311,13.174,3.897,.165,plaster,3)
     B(0,y+.661,-.421,13.168,1.379,.155,cocoa,5)
     B(0,y+1.354,-.515,13.17,.077,.137,brass,1)
     B(0,y+1.941,-.469,3.474,.917,.164,cocoa,5)
     image(label,0,y+1.939,-.572,3.231,.623,PI,13)
     for(let s of S){
       const x=s*5.175
       image('units',s*3.518,y+2.069,-.422,2.241,1.033,PI,50)
       sconce(t,x,y+1.937,-.442,PI)
       B(s*6.477,y+1.371,-2.037,.183,2.794,.524,cream,15)
       image('exit',s*6.356,y+1.794,-2.056,.474,.167,-s*H,24)
       const z=n===1?3.875:3.855
       B(s*8.055,y+.529,-z,3.489,.961,.141,walnut,5)
       B(s*8.058,y+1.051,-z,3.497,.112,.192,brass,1)
       if(n===2){
         B(s*6.547,y+.516,-3.011,.131,1.011,1.841,rail,7)
         B(s*6.525,y+1.041,-3.008,.168,.078,1.908,brass,1)
       }
     }
   }
   // The small technical booth occupies the central gap at the back
   // of the upper balcony. Keep the passages clear on both sides.
   B(0,balcony+1.212,-1.583,2.616,2.615,2.033,0x312c2d,5)
   B(0,balcony+1.757,-2.626,2.337,.957,.144,glass,19)
   B(0,balcony+1.836,-2.718,.039,.954,.066,rail,1)
   for(let s of S)B(.727*s,balcony+1.606,-2.703,.456,.164,.046,0x4770a5,2)
   B(0,balcony+.953,-2.713,2.621,.149,.288,walnut,5)
   B(0,balcony+2.544,-2.747,2.734,.227,.371,rail,1)
 }
 // Two separate treads per gallery row. The walking surface interpolates
 // through their centres while the seat bases follow the visible risers.
 function galleryDeck(t,n){
   const {R,B,O,join,pipe,image,G}=t,l=levels[n],y=l.bottom
   const width=10.183,rear=landing[n]
   const section=(j,h,lo=-width,hi=width,c=32)=>Array.from({length:c+1},(_,i)=>{
     const x=lo+(hi-lo)*i/c
     return [x,h,-rowAt(l,x,j)]
   })
   const start=-.687/l.pitch,end=l.n-1+.221
   for(let j=0;j<=2*(l.n-1);j++){
     const i=j*.5,h=y+l.rise*i
     const lo=!j?start:i-.25,hi=i===l.n-1?end:i+.25
     join(section(lo,h),section(hi,h),0x572d40,28)
     if(j)join(section(lo,h),section(lo,h-l.rise*.5),0x744747,6)
     for(let d of S){
       const u=l.aisle*d,v=-rowAt(l,u,lo)
       B(u,h+.008,v,.928,.022,.038,0xc88241,1,atan2(2*l.arc*u,1))
       if(j%2===0)B(u,h-.087,v-.026,.382,.031,.027,light,2,atan2(2*l.arc*u,1))
     }
   }
   const basePlate=(x0,x1,v,steps)=>{
     const sec=section(end,rear,x0,x1,steps)
     const rearP=sec.map(([x])=>[x,rear,-v])
     join(sec,rearP,0x643245,28)
     join(sec.map(([x,y,z])=>[x,y-.392,z]),rearP.map(([x,y,z])=>[x,y-.392,z]),plaster,3)
     if(v>1.82)join(rearP,rearP.map(([x,y,z])=>[x,y-.396,z]),walnut,5)
   }
   basePlate(-runA,runA,.332,24)
   for(let s of S)basePlate(s*runA,s*width,wellEdge+.024,8)
   const underside=section(start,y-.418)
   join(underside,section(end,rear-.393),plaster,3)
   join(section(start,y-.421),section(start,y+.804),0xc9b394,3)
   for(let [off,h,c] of [[-.387,.097,brass],[-.303,.104,cream],[.529,.106,cream],
       [.637,.072,brass],[.746,.103,cocoa]]){
     join(section(start-.057,y+off),section(start-.057,y+off+h),c,1)
   }
   join(section(start-.063,y-.186),section(start-.063,y+.507),white,50,'units',16)
   pipe(section(start-.099,y+.822),.039,brass,1,6)
   pipe(section(start+.043,y+.957),.024,bronze,1,6)
   for(let i=0;i<=16;i++){
     const x=-width+2*width*i/16,z=-rowAt(l,x,start)
     G(x,y,z,atan2(2*l.arc*x,1),()=>{
       B(0,.152,-.073,.123,.819,.156,plaster,3)
       B(0,.516,-.106,.204,.124,.193,brass,1)
       O(0,.041,-.141,.101,.203,.076,gold,1,0,.217,0,6)
       R(0,.779,-.013,0,.973,.044,.014,bronze,1,4)
       if(i%2===1){
         B(0,-.436,.492,.571,.149,.393,brass,1)
         O(0,-.554,.449,.206,.123,.172,light,21,0,0,0,7)
       }
     })
   }
   for(let j of [1.617,5.428]){
     if(j>=end)continue
     const h=deckAt(l,0,rowAt(l,0,j))-.461
     pipe(section(j,h),.086,bronze,1,6)
     for(let i=-4;i<=4;i++){
       const x=i*2.301,z=-rowAt(l,x,j)
       R(x,h-.153,z,x,h+.168,z,.123,brass,1,7)
       O(x,h-.194,z,.139,.108,.133,glint,21,0,0,0,7)
     }
   }
   if(n===2){
     pipe(section(start-.327,y+.937),.033,iron,7,6)
     for(let i=-11;i<=11;i++){
       const x=i*.848,z=-rowAt(l,x,start-.276),a=atan2(2*l.arc*x,1)
       G(x,y,z,a,()=>{
         B(0,.991,.017,.082,.229,.081,rail,1)
         R(0,1.12,-.028,0,1.051,-.315,.099,ink,7,7)
         R(0,1.064,-.299,0,1.038,-.362,.073,i%3?glint:0xadbeec,2,7)
       })
     }
   }
 }
 function orchestraFloor(t){
   const {B,G,join,R,O,image,trim}=t
   const row=v=>[[-10.376,orchestra(v),-v],[10.376,orchestra(v),-v]]
   const list=[lobbyEnd+.216,6.671,19.939,20.484]
   for(let i=1;i<list.length;i++)join(row(list[i-1]),row(list[i]),0x6b2835,28)
   B(0,-.131,-12.645,20.634,.372,15.822,0x493038,5)
   B(0,.323,-4.723,21.071,.343,.324,walnut,5)
   for(let s of S){
     B(s*8.236,3.454,-4.393,4.154,6.761,.318,0x603224,5)
     B(s*8.248,rearLevel+2.382,-4.573,4.331,4.922,.201,walnut,5)
     for(let i=0;i<3;i++){
       const x=s*(6.814+1.438*i)
       G(x,rearLevel,-4.713,PI,()=>{
         B(0,1.607,0,1.337,3.369,.118,0x51261c,5)
         trim(0,1.385,.097,1.209,2.661,oak,5,.061,.093)
         B(0,1.343,.143,.967,2.403,.164,0x693b27,5)
         image('units',0,2.954,.089,1.109,.513,0,50)
         if(i===1){
           image('exit',0,2.284,.241,.611,.217,0,13)
           B(-.283,1.041,.26,.061,.371,.047,brass,1)
         }else sconce(t,0,1.807,.202,0,.834)
       })
     }
     for(let j=0;j<2;j++){
       const x=s*(2.17+3.987*j)
       B(x,2.244,-4.758,1.897,3.847,.214,cocoa,5)
       trim(x,2.261,-4.896,1.706,3.331,oak,5,.109,.176)
       image('units',x,2.93,-5.007,1.181,.719,PI,51)
       sconce(t,x,2.063,-4.901,PI)
     }
     for(let d of S){
       const x=hallDoor*s+d*1.143
       B(x,1.908,-4.844,.137,2.859,.227,bronze,1)
       B(x,2.026,-4.941,.168,2.971,.101,walnut,5)
     }
   }
   for(let x of [-hallDoor,0,hallDoor]){
     B(x,4.392,-4.763,2.661,2.232,.289,cocoa,5)
     B(x,3.257,-4.837,2.661,.197,.314,oak,5)
     image('exit',x,3.62,-4.953,.806,.243,PI,13)
     for(let s of S)B(x+1.064*s,2.167,-4.972,.146,2.511,.166,0x452039,22)
   }
 }
 // All 922 seat positions share one upholstered profile, with a second
 // cushion pose for occupied seats. Instance colour creates subtle wear.
 function theatreChairs(t,sat){
   const {T,k}=t,list=houseSeats.flat().filter(row=>!!row[5]===sat)
   const fabric=0x744472,shadow=0x462644,edge=0x906187,iron=0x2c2427
   const V=[],I=[],C=[],U=[],c=new T.Color()
   function vertex(x,y,z,color,f){
     c.set(color)
     C.push(c.r,c.g,c.b);V.push(x,y,z);U.push(f+.302,.428)
     return V.length/3-1
   }
   function fan(loop,flip){
     for(let j=1;j<loop.length-1;j++)I.push(loop[0],loop[flip?j:j+1],loop[flip?j+1:j])
   }
   function connect(a,b){
     for(let j=0;j<a.length;j++){
       const k=(j+1)%a.length
       I.push(a[j],b[j],b[k],b[k],a[k],a[j])
     }
   }
   function box(x,y,z,w,h,d,color,f=6,angle=0){
     const a=[],b=[]
     for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       for(let e of S){
         const p=i*w*.5,q=e*h*.5,r=j*d*.5
         const v=vertex(x+p,y+q*cos(angle)-r*sin(angle),z+q*sin(angle)+r*cos(angle),color,f)
         ;(e<0?a:b).push(v)
       }
     }
     connect(a,b);fan(a,true);fan(b,false)
   }
   const outline=[[-.203,.256],[-.214,.714],[-.192,.827],[-.139,.875],[0,.896],
     [.139,.875],[.192,.827],[.214,.714],[.203,.256]]
   let prior
   for(let [scale,z,col] of [[.924,-.064,fabric],[1.012,-.026,fabric],[1.013,.012,edge],[.939,.057,shadow]]){
     const strip=outline.map(([x,y])=>vertex(x*scale,.566+(y-.566)*scale,.118+.122*y+z-.761*x*x,col,6))
     if(prior)connect(prior,strip);else fan(strip,true)
     prior=strip
   }
   fan(prior,false)
   for(let d of S){
     box(.223*d,.312,.025,.037,.636,.131,iron,1)
     box(.222*d,.623,-.014,.055,.046,.384,cocoa,5)
     box(.223*d,.053,.038,.053,.095,.342,iron,7)
   }
   if(sat){
     box(0,.407,-.065,.396,.128,.415,fabric,6)
     box(0,.316,-.057,.364,.074,.369,shadow,6)
   }else{
     box(0,.443,-.045,.401,.116,.382,fabric,6,.448)
     box(0,.376,-.068,.382,.059,.361,shadow,6,.448)
   }
   box(0,.687,.268,.103,.036,.012,brass,1)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(V,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
   const seats=new T.InstancedMesh(g,t.opaque,list.length)
   const m=new T.Matrix4(),rng=k.rng(sat?991:1732),scale=new T.Vector3()
   seats.matrix.copy(k.frame());seats.matrixAutoUpdate=false
   seats.name=sat?'Lyceum • audience seats':'Lyceum • stalls, balconies and boxes'
   list.forEach(([x,y,z,a,w],i)=>{
     const q=.823+.294*rng()
     seats.setColorAt(i,c.setRGB(q,.94*q,1.021*q))
     seats.setMatrixAt(i,m.makeRotationY(a).scale(scale.set(1.957*w,1,1)).setPosition(x,y-.005,z))
   })
   seats.instanceColor.needsUpdate=seats.instanceMatrix.needsUpdate=true
   seats.computeBoundingSphere()
   g.addEventListener('dispose',()=>seats.dispose())
   k.parent.add(seats)
 }
 // Blue Hour runs on one repeating stage clock. The score uses the
 // city's existing audio graph and starts only when sound is enabled
 // and a listener is inside this theatre. No files or audio fetches.
 const [voiceX,voiceZ]=lyceum.world(LX,-20.296)
 const playLength=64
 function playVoice(eye){
   if(!eye||!Number.isFinite(lyceum.base))return null
   const [x,z]=lyceum.local(eye.x,eye.z),h=eye.y-lyceum.base
   if(x<.286||x>26.009||z>.138||z< -20.649||h<.451||h>15.094)return null
   return {x:voiceX,y:lyceum.base+3.096,z:voiceZ,foyer:z> -4.529,depth:-z}
 }
 function attachPlay(ctx,out){
   const score=[],nodes=new Set(),stats={active:false,voices:0,strikes:0,phase:0,open:false}
   let bus,pan,tone,tail,lastTime
   const tones=[
     [50,57,62,69,73,76],[46,53,62,65,69,72],[43,55,62,67,70,74],[45,52,61,64,69,71],
     [53,60,65,69,72,77],[48,55,64,67,71,74],[43,50,62,67,70,76],[45,52,61,64,69,74]
   ]
   for(let i=0;i<8;i++){
     const chord=tones[i],time=i*8
     for(let [beat,n,level,d] of [[0,0,.83,3.44],[.453,1,.538,3.12],[1.028,2,.446,2.5],
       [2.071,3,.683,2.69],[2.821,4,.497,1.95],[3.414,5,.652,3.581],
       [5.271,2,.43,2.884],[6.611,4,.461,2.819]]){
       if((i===0||i===7)&&beat<2)continue
       score.push([time+beat,chord[n],level,d,false])
     }
   }
   for(let [at,n]of [[.256,74],[1.391,81],[2.597,86],[55.294,81],[56.446,74],[62.929,62]])
     score.push([at,n,.714,2.637,true])
   score.sort((a,b)=>a[0]-b[0])
   function setup(){
     if(bus)return
     bus=ctx.createGain();bus.gain.value=0
     pan=ctx.createStereoPanner()
     tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=4784
     tone.Q.value=.51
     bus.connect(tone);tone.connect(pan);pan.connect(out)
   }
   function strike(pitch,level,duration,bell,at){
     const frequency=440*2**((pitch-69)/12)
     for(let [ratio,strength,decay] of bell?
       [[1,.068,1],[2.004,.031,.713],[2.762,.015,.567],[4.098,.011,.325]]:
       [[1,.054,1],[1.998,.021,.742],[3.008,.008,.407]]){
       if(nodes.size>=28)break
       const osc=ctx.createOscillator(),g=ctx.createGain()
       const d=duration*decay
       osc.type='sine';osc.frequency.value=frequency*ratio
       g.gain.setValueAtTime(0,at)
       g.gain.linearRampToValueAtTime(strength*level,at+(bell?.009:.037))
       g.gain.exponentialRampToValueAtTime(.000052,at+d)
       osc.connect(g);g.connect(bus);nodes.add(osc)
       osc.onended=()=>{
         osc.disconnect();g.disconnect();nodes.delete(osc)
         stats.voices=nodes.size
       }
       osc.start(at);osc.stop(at+d+.042)
     }
     stats.strikes++;stats.voices=nodes.size
   }
   function silence(){
     if(!stats.active)return
     const now=ctx.currentTime
     bus.gain.setTargetAtTime(0,now,.024)
     for(let osc of nodes)osc.stop(now+.112)
     stats.active=false;stats.phase=0;stats.open=false;stats.voices=0
     lastTime=tail=undefined
   }
   function update(eye,yaw,time,now){
     const v=playVoice(eye)
     if(!v||!Number.isFinite(time)||!Number.isFinite(now)){silence();return}
     setup()
     if(lastTime!=null&&(time<lastTime-.012||time>lastTime+.982))silence()
     const x=v.x-eye.x,z=v.z-eye.z,d=hypot(x,z,v.y-eye.y)
     const t=time-playLength*floor(time/playLength)
     stats.active=true;stats.phase=t;stats.open=t>7.912&&t<58.127
     const power=(v.foyer?.336:1)*.786/(1+d*.053)
     bus.gain.setTargetAtTime(power,now,.113)
     pan.pan.setTargetAtTime(.84*(x*cos(yaw)+z*sin(yaw))/hypot(d,1.763),now,.099)
     tone.frequency.setTargetAtTime(v.foyer?1492:5384-84*min(d,20),now,.116)
     const stop=time+.184,start=tail??time-.046
     for(let base=time-t;base<=stop;base+=playLength){
       for(let [offset,pitch,level,span,bell] of score){
         const at=base+offset
         if(at>stop)break
         if(at>start)strike(pitch,level,span,bell,now+max(.001,at-time))
       }
     }
     lastTime=time;tail=stop
   }
   return {stats,update,silence}
 }
 window.LyceumPlay={voice:playVoice,attach:attachPlay}
 function houseWalls(t,s){
   const {B,G,image,trim,pipe,R,O}=t
   const x=s*10.34,z=-10.753
   G(x,0,z,-s*H,()=>{
     B(0,8.311,-.143,13.071,16.651,.239,coral,27)
     B(0,2.191,.032,12.977,4.564,.141,0x653926,5)
     B(0,4.621,.081,12.984,.242,.311,walnut,5)
     B(0,4.767,.106,13.023,.121,.352,brass,1)
     B(0,10.121,.025,12.949,10.442,.124,0xb86157,27)
     B(0,15.396,.097,13.004,.361,.289,plaster,3)
     B(0,15.672,.141,13.193,.184,.361,gold,1)
     for(let i=-3;i<=3;i++){
       const u=i*1.807
       B(u,2.459,.123,1.674,3.523,.071,0x46271d,5)
       trim(u,2.468,.193,1.595,3.421,oak,5,.103,.098)
       B(u,1.447,.182,1.311,1.183,.059,0x7a462d,5)
       B(u,3.147,.184,1.331,1.714,.061,0x693620,5)
       image('units',u,3.761,.242,1.151,.354,0,50)
       if(i%2===0){
         sconce(t,u,2.867,.291)
         sconce(t,u,8.944,.121,0,1.316)
       }
     }
     for(let j=-1;j<=1;j++){
       const u=j*4.149
       trim(u,9.944,.137,3.977,8.849,plaster,3,.092,.106)
       B(u,14.181,.182,2.654,.577,.171,0x98514d,27)
       image('units',u,14.162,.287,2.372,.428,0,50)
       pipe(archPath(u,13.991,.207,1.917,1.176,12),.058,brass,1,5)
       B(u,15.489,.394,.611,.672,.687,plaster,3)
       O(u,15.339,.826,.193,.339,.159,gold,1,0,-.231,0,6)
     }
     for(let n=1;n<=2;n++){
       const end=rowAt(levels[n],10,0)+.627
       const lo=n===1?7.587:11.742
       B((10.753-(4.138+end)*.5)*s,lo-.777,.228,end-4.091,1.563,.156,walnut,5)
       B((10.753-(4.138+end)*.5)*s,lo+.043,.31,end-4.068,.098,.227,brass,1)
     }
   })
   // The little side returns conceal the utility wing outside the
   // public rooms. Door surrounds and lights are part of the fabric.
   B(s*11.482,11.443,-5.806,2.257,11.068,4.076,0xa36d56,15)
   B(s*8.367,14.997,-2.197,4.391,3.14,4.191,0x905945,15)
 }
 function sideBox(t,s){
   const {B,R,G,O,join,pipe,image,trim}=t
   const x=8.21*s,v=17.741,y=4.155
   const mask=0xffc885
   G(x,0,-v,-s*.827,()=>{
     B(0,8.149,-1.532,7.657,16.521,.284,0x954846,27)
     B(0,1.911,-1.219,6.441,3.978,.304,walnut,5)
     for(let j=-1;j<=1;j++){
       const u=j*1.816
       trim(u,2.033,-1.006,1.506,2.996,oak,5,.171,.166)
       B(u,1.259,-1.029,1.141,1.108,.107,0x74402e,5)
       B(u,2.707,-1.016,1.162,1.397,.109,0x633321,5)
       pipe(archPath(u,3.379,-.964,.696,.379,10),.053,brass,1,5)
       sconce(t,u,2.494,-.917)
     }
     // Balcony aprons bow out at the centre and return into the piers.
     const path=(h,q=0)=>Array.from({length:21},(_,i)=>{
       const u=(i*.1-1)*2.471
       return [u,y+h,1.203-.108*u*u+q]
     })
     const back=h=>path(h).map(([u,h])=>[u,h,-1.362])
     join(back(0),path(0),0x4b2633,28)
     join(back(-.319),path(-.319),plaster,3)
     join(path(-.317),path(.783),0xd9bc92,3)
     join(path(-.083,.013),path(.603,.013),white,50,'units',4)
     for(let h of [-.293,-.149,.594,.771])pipe(path(h,.052),.043,gold,1,6)
     pipe(path(.949),.024,bronze,1,6)
     for(let j=0;j<=4;j++){
       const [u,h,d]=path(.077)[j*5]
       B(u,h+.178,d+.071,.119,.832,.123,plaster,3)
       O(u,h,d+.141,.121,.186,.068,ochreGold,1,0,.29,0,6)
       R(u,h+.658,d,u,h+.891,d,.019,brass,1,5)
     }
     for(let d of S){
       const u=2.612*d
       B(u,5.426,.059,.604,10.961,1.152,plaster,3)
       B(u,5.374,.718,.384,10.851,.271,0xc99e71,3)
       B(u,5.316,.841,.246,10.469,.096,0x914d41,27)
       B(u,2.004,.772,.734,3.971,.588,dove,3)
       B(u,3.867,.792,.898,.387,.777,cream,3)
       R(u,4.137,.861,u,10.432,.861,.267,plaster,41,12)
       R(u,4.026,.861,u,4.318,.861,.349,brass,1,11)
       R(u,10.211,.861,u,10.517,.861,.378,gold,1,11)
       B(u,10.562,.861,.912,.252,.798,cream,3)
       B(u,10.819,.864,1.026,.273,.947,plaster,3)
       B(1.263*d,5.698,-1.244,1.284,3.054,.191,plum,22)
       trim(1.269*d,5.709,-1.049,1.522,3.292,plaster,3,.133,.177)
       for(let j=0;j<3;j++)O(u+d*.148*(j-1),10.071,1.177,.071,.296,.093,gold,1,0,.273,.271*(j-1),6)
     }
     B(0,13.896,-.249,6.517,5.944,1.859,0xad5e51,27)
     const a=archPath(0,10.739,.914,2.573,2.313,24)
     const b=archPath(0,10.739,.949,3.076,2.749,24)
     join(a,b,plaster,3)
     pipe(a,.081,brass,1,6);pipe(b,.073,plaster,3,6)
     const swag=(d,q,z)=>Array.from({length:17},(_,j)=>{
       const k=j/16,u=d*k*2.607
       return [u,12.464-1.553*k-q*sin(PI*k),z]
     })
     for(let d of S){
       const low=swag(d,1.171,.815),top=swag(d,-.069,.784)
       join(low,top,0x60193e,22)
       pipe(low,.058,gold,1,6)
       pipe(swag(d,.958,.887),.036,brass,1,6)
       for(let j=1;j<8;j++){
         const [u,h,z]=swag(d,.787,.959)[2*j]
         O(u,h,z,.127,.176,.071,gold,1,0,.193,-.197*d,6)
       }
     }
     O(0,12.639,1.051,.552,.738,.227,brass,1)
     image('units',0,12.663,1.306,.798,1.064,0,51)
     candelabra(t,0,8.436,.34,3.471,.609,8)
   })
 }
 function proscenium(t){
   const {B,G,R,join,pipe,trim,O,image}=t
   const gold=0xd4994b,cream=0xf0d9b2,rose=0xa55443
   const w=5.029,spring=7.259,rise=stageHeight+9.652-spring,z=-20.789
   G(0,0,z,0,()=>{
     const curve=(r=0,d=0)=>archPath(0,spring,d,w+r,rise+.913*r,36)
     const top=(r=0,d=0)=>Array.from({length:37},(_,i)=>{
       const x=7.13*(i/18-1),a=abs(x)/7.13
       return [x,12.991+r-2.372*a*a+.197*cos(a*2*PI),d]
     })
     const face=curve()
     join(face,curve(0,-.482),plaster,3)
     join(face,curve(.484,.028),cream,3)
     join(curve(.357,.031),curve(.499,.038),0xffffff,57,'units',9)
     join(curve(.497,.017),top(-.069,-.017),rose,3)
     join(top(-.139,.041),top(.178,.041),plaster,3)
     join(top(.177,-.09),top(.169,-.09).map(([x,h,z])=>[x,16.618,z]),0xa9564f,27)
     pipe(curve(.047,.106),.076,gold,1,6)
     pipe(curve(.194,.099),.041,brass,1,5)
     pipe(curve(.481,.119),.089,gold,1,6)
     pipe(top(.219,.161),.109,cream,3,6)
     pipe(top(.411,.093),.059,gold,1,6)
     for(let s of S){
       const x=w*s
       B(x+s*.527,3.605,-.161,1.051,7.328,.511,plaster,3)
       B(x+s*.517,4.103,.164,.927,6.277,.327,rose,3)
       B(x+s*.19,4.202,.272,.286,6.422,.256,cream,3)
       B(x+s*.781,4.217,.192,.196,6.307,.212,brass,1)
       B(x+s*.487,.607,.261,1.113,1.244,.772,ash,15)
       B(x+s*.486,1.268,.248,1.133,.268,.842,cream,3)
       B(x+s*.498,7.172,.314,1.178,.231,.866,plaster,3)
       for(let j=0;j<8;j++){
         const y=1.758+.669*j
         O(x+s*.455,y,.331,.127,.227,.122,gold,1,0,0,-s*.328,6)
         O(x+s*.538,y+.157,.333,.088,.173,.13,cream,3,0,0,s*.362,6)
       }
       // Side returns meet the two angled boxes just outside the clear
       // 33-foot frame, carrying the arch back to the auditorium walls.
       t.edge(x+.71*s,.023,6.339*s,.937,u=>{
         B(0,7.726,0,u+.113,15.624,.265,plaster,3)
         B(0,7.71,.143,u*.581,15.281,.117,rose,3)
         B(0,3.045,-.189,u+.172,5.916,.172,cocoa,5)
       })
       B(s*8.411,8.221,-.351,5.729,16.561,.548,rose,27)
       B(s*8.812,15.291,.011,6.661,.502,.674,cream,3)
     }
     const a=curve(.698,.193),b=top(-.238,.22)
     for(let j=6;j<=30;j++){
       const u=a[j][0],i=round(18+18*u/7.13)
       const y=a[j][1],h=b[i][1]-.139
       if(h<=y+.138)continue
       R(u,y,.228,u*1.079,h,.207,.057,j%2?gold:plaster,3,6)
       O(u*1.079,h,.253,.151,.132,.115,gold,1,0,.261,0,6)
     }
     // A gilded lyre above the key, with paired acanthus scrolls.
     B(0,12.094,.284,3.354,1.166,.513,plaster,3)
     trim(0,12.094,.593,3.416,1.197,brass,1,.112,.134)
     image('lyceum',0,12.123,.624,2.919,.631,0,24)
     B(0,12.781,.351,3.701,.222,.627,cream,3)
     O(0,11.223,.393,.471,.579,.323,brass,1)
     O(0,11.101,.597,.219,.342,.205,gold,1)
     O(0,10.863,.666,.129,.139,.198,plaster,3)
     for(let s of S){
       const p=[]
       for(let i=0;i<13;i++){
         const a=(i/12-.5)*PI
         p.push([s*(.347+.284*cos(a)),13.566+.717*sin(a),.504])
       }
       pipe(p,.086,gold,1,6)
       O(s*.362,14.322,.553,.157,.207,.139,brass,1)
       for(let i=0;i<7;i++){
         const x=s*(.627+.226*i)
         O(x,13.462-.094*i,.277,.174,.539-.041*i,.119,i%2?cream:gold,1,0,0,-s*.856,6)
       }
     }
     R(-.451,14.131,.419,.451,14.131,.419,.048,brass,1,7)
     for(let i=-2;i<=2;i++)R(i*.142,14.129,.421,i*.093,12.886,.482,.017,gold,1,5)
     R(-.457,12.881,.431,.457,12.881,.431,.106,brass,1,7)
   })
 }
 function houseCeiling(t){
   const {G,R,B,trim,O,pipe,image,k}=t
   const h=16.402,v=14.896
   function coffer(){
     B(0,h+.156,-10.518,24.229,.316,20.566,0xa86b50,3)
     G(0,0,-v,0,()=>{
       B(0,h-.049,0,9.281,.103,4.619,plaster,3)
       image('units',0,h-.127,0,7.051,3.197,0,52,H)
       for(let s of S){
         B(s*4.491,h-.142,0,.159,.276,4.553,gold,1)
         B(0,h-.178,s*2.226,8.947,.284,.157,brass,1)
         for(let j=1;j<=2;j++){
           B(s*(4.706+j*.226),h-.263,0,.121,.326,8.939,plaster,3)
           B(0,h-.307,s*(2.417+j*.179),9.445,.301,.11,cream,3)
         }
         B(s*7.452,h-.078,0,4.166,.176,8.954,0xe0c197,3)
         R(s*7.452,h-.236,0,s*7.452,h-.142,0,1.801,bronze,1,24)
         R(s*7.452,h-.269,0,s*7.452,h-.195,0,1.616,cream,3,24)
         R(s*7.452,h-.317,0,s*7.452,h-.243,0,1.328,brass,1,24)
         R(s*7.452,h-.33,0,s*7.452,h-.286,0,1.14,plaster,3,22)
         for(let k=0;k<18;k++){
           const a=k*TAU/18
           O(7.452*s+1.431*cos(a),h-.341,1.431*sin(a),.081,.072,.081,glint,21,0,0,0,6)
           if(k%2===0)O(7.451*s+.833*cos(a),h-.379,.833*sin(a),.192,.179,.196,glint,2,0,0,0,6)
         }
         O(s*7.452,h-.423,0,.313,.19,.314,bone,2)
         for(let d of S){
           image('units',s*7.443,h-.204,d*3.132,3.827,2.091,0,53,H)
           image('units',s*2.356,h-.146,d*3.667,4.65,1.381,0,51,H)
         }
       }
     })
     for(let z of [-20.174,-19.772,-10.051,-9.595,-7.593,-5.271]){
       B(0,h-.121,z,20.587,.424,.287,brass,1)
       B(0,h-.361,z,20.477,.077,.317,plaster,3)
     }
     B(0,15.187,-.436,21.176,3.087,.284,coral,27)
     B(0,14.217,-2.303,20.741,.17,4.128,plaster,3)
     B(0,14.487,-4.304,20.741,.439,.173,cream,3)
     for(let i=-3;i<=3;i++){
       const x=i*2.89
       image('units',x,14.073,-2.179,2.676,3.149,0,53,H)
       R(x,13.864,-2.173,x,14.021,-2.173,.247,brass,1,8)
       O(x,13.753,-2.175,.159,.161,.159,light,21)
       image('units',x,16.333,-7.472,2.713,4.717,0,52,H)
     }
   }
   function bridge(){
     // Narrow suspended light bridge above the upper gallery. The
     // projectors are aimed over the balcony rail toward the stage.
     for(let d of S){
       const z=-11.121+d*.427
       for(let x of [-7.402,0,7.402])R(x,14.771,z,x,h,z,.035,ink,7,5)
       for(let y of [14.374,15.381])R(-7.627,y,z,7.627,y,z,.054,iron,7,6)
       for(let i=0;i<14;i++){
         const x=-7.57+i*1.082
         R(x,14.372,z,x,15.381,z,.023,ink,7,5)
         R(x,14.393,z,x+1.078,15.381,z,.026,rail,7,5)
       }
     }
     B(0,14.379,-11.118,15.477,.121,.967,rail,29)
     for(let i=-6;i<=6;i++){
       const x=i*1.147
       R(x,14.318,-11.481,x,14.017,-11.561,.041,ink,7,6)
       R(x,14.117,-11.369,x,13.816,-11.777,.169,ink,7,8)
       R(x,13.819,-11.762,x,13.784,-11.824,.143,i%2?0x99a9dd:pearl,21,8)
     }
     for(let d of S){
       const x=d*5.018
       R(x,12.164,-19.612,x,h,-19.612,.031,ink,7,6)
       for(let j=0;j<3;j++){
         const y=12.219-.361*j
         B(x,y,-19.52+.047*j,.453,.347,.538,black,7,0,-.201*j)
         B(x,y,-19.218+.056*j,.391,.272,.047,ink,25,0,-.216*j)
       }
     }
   }
   k.phases(coffer,bridge)
 }
 function blueHour(t){
   const {B,G,R,O,P,pipe,image,join,mesh,trim,k}=t
   const deck=stageHeight,navy=0x19223b,russet=0x874024,copper=0xb76433
   function stage(){
     B(0,.554,-25.107,20.594,1.121,9.309,rail,7)
     B(0,deck-.042,-25.019,20.629,.084,9.291,0x492927,5)
     B(0,.587,-20.371,10.977,1.154,.213,0x3c1c17,5)
     B(0,1.121,-20.337,10.979,.089,.301,0x74402c,5)
     B(0,1.027,-20.246,10.961,.041,.157,brass,1)
     for(let i=-8;i<=8;i++){
       B(i*.613,.621,-20.239,.516,.691,.109,walnut,5)
       B(i*.613,1.207,-20.369,.401,.098,.122,iron,7)
       B(i*.613,1.263,-20.393,.297,.024,.052,light,2)
     }
     for(let s of S)B(8.441*s,6.838,-25.208,4.134,12.212,8.925,ink,7)
     B(0,13.071,-25.506,17.456,.472,8.087,0x140e22,40)
     B(0,6.966,-29.492,17.397,11.576,.246,ink,7)
     image('units',0,6.977,-29.334,16.121,11.612,0,43)
     R(0,8.299,-29.267,0,8.299,-29.179,1.14,light,62,42)
     // A wraparound cyclorama keeps the wings in shadow when viewed
     // along the outer orchestra aisles or down from the third tier.
     for(let d of S)image('units',d*6.193,6.988,-25.983,6.894,11.634,-d*H,43)
     for(let i=0;i<3;i++){
       const z=-23.198-2.04*i
       B(0,11.857+i*.204,z,12.364,1.514,.159,0x251028,40)
       B(0,11.098+i*.192,z,.969,.062,.241,iron,7)
       for(let j=-3;j<=3;j++){
         const x=j*1.731
         R(x,11.194+i*.186,z,x,10.939+i*.186,z-.165,.085,ink,7,6)
         R(x,10.944+i*.186,z-.158,x,10.909+i*.186,z-.191,.059,0x9674e8,2,6)
       }
     }
   }
   function curtain(){
     for(let s of S){
       const count=91
       const folds=h=>Array.from({length:count+1},(_,i)=>{
         const v=i/count,q=i*1.659+.087*h,a=.092*cos(q)+.021*cos(.691*q)
         return [s*(5.587*v-.047),h+.083*sin(PI*v),-21.467+.064*s+a]
       })
       for(let j=0;j<4;j++)join(folds(1.191+j*2.449),folds(1.191+(j+1)*2.449),
         0x582081,s<0?60:61)
       // Stationary side masking and a tasseled swag above each arch.
       for(let j=0;j<7;j++)R(s*(5.13+j*.176),1.19,-21.918,s*(5.13+j*.176),10.774,-21.918,
         .126,j%2?0x751955:0x480f3d,40,8)
       B(s*6.511,5.699,-22.374,2.581,9.476,.412,0x321531,40)
     }
     for(let j=0;j<5;j++){
       const x=(j-2)*2.043
       const line=h=>Array.from({length:13},(_,i)=>{
         const a=i/12
         return [x+(a-.5)*2.119,10.26-.076*x*x-h*sin(a*PI),-21.137+.057*cos(PI*a)]
       })
       join(line(.663),line(-.021),0x531943,40)
       pipe(line(.659),.037,gold,1,5)
       pipe(line(.551),.021,brass,1,5)
       O(x-1.04,10.094-.071*x*x,-21.068,.067,.227,.071,brass,1,0,0,0,6)
     }
     B(0,10.414,-21.173,10.247,1.286,.072,0x581746,40)
   }
   function city(){
     const rng=k.rng(190345)
     const lit=[0xffac54,0x94714e,0x80a0bb,0xe28842]
     for(let i=0;i<2;i++){
       for(let j=0;j<(i?12:18);j++){
         const x=(j-(i?5.5:8.5))*(i?1.072:.746),w=i?.954:.694
         const z=-28.612+i*.623-.012*j,h=1.279+rng()*2.244+(i?.126:.922)
         const c=i?0x13233b:0x364b70
         B(x,deck+h*.5,z,w,h,.256,c,66)
         if(j%3===1){
           B(x,deck+h+.167,z,w*.661,.387,.226,c,66)
           R(x,deck+h+.186,z,x,deck+h+1.022,z,.024,navy,66,4)
         }
         for(let r=0;r<7;r++)for(let u=0;u<3;u++)if(rng()>.409){
           const X=x+w*(u-1)*.214,Y=deck+h-.144-.241*r
           if(Y>deck+.141)P(X,Y,z+.137,.059,.089,lit[floor(rng()*4)],63)
         }
       }
     }
     // A distant elevated line crosses the skyline on its own loop.
     B(0,3.019,-27.336,14.67,.252,.251,0x3e3646,66)
     R(-7.236,3.286,-27.325,7.236,3.286,-27.325,.027,ink,7)
     for(let i=-3;i<=3;i++){
       const x=i*2.134
       B(x,2.108,-27.323,.178,1.92,.187,0x344255,66)
       for(let s of S)R(x,2.117,-27.276,x+s*.817,2.947,-27.284,.049,0x313949,66,5)
     }
     for(let j=-1;j<=1;j++){
       const u=j*1.946
       B(u,3.547,-27.331,1.87,.506,.182,0x5d6b84,64)
       B(u,3.351,-27.223,1.853,.083,.037,red,64)
       for(let i=-3;i<=3;i++)B(u+i*.239,3.605,-27.219,.183,.188,.063,light,65)
       B(u,3.832,-27.331,1.799,.059,.179,navy,64)
     }
     for(let s of S){
       const x=3.844*s
       B(x,3.914,-26.862,.164,5.513,.181,0x1a212d,66)
       B(x,6.63,-26.858,.543,.118,.254,0x434857,66)
       B(x,6.809,-26.857,.278,.239,.241,navy,66)
     }
     const suspension=[]
     for(let j=0;j<=36;j++){
       const x=7.68*(j/36-.5),y=4.234+.161*x*x
       suspension.push([x,y,-26.833])
       if(!(j%2))R(x,3.221,-26.811,x,y,-26.811,.011,ink,66,4)
       if(!(j%3))O(x,y,-26.799,.027,.033,.032,light,2,0,0,0,5)
     }
     pipe(suspension,.028,navy,66,5)
   }
   function roof(){
     const h=deck
     G(-3.372,h,-24.239,.109,()=>{
       B(-.163,2.34,-.672,3.836,4.664,1.236,russet,17)
       B(-.169,4.732,-.604,4.045,.18,1.434,copper,66)
       for(let i=-1;i<=1;i++){
         const x=i*1.129
         B(x,2.031,.056,.886,3.214,.286,0x322124,5)
         B(x,2.01,.184,.698,2.986,.111,0xff953c,i?63:66)
         trim(x,2.046,.261,.801,3.099,ink,7,.063,.084)
         for(let j=-2;j<=2;j++)B(x,2.074+.483*j,.279,.761,.034,.042,ink,7)
         B(x,2.088,.293,.049,3.056,.043,iron,7)
         B(x,3.748,.042,1.031,.187,.461,0xb6744a,66)
         B(x,.449,.08,1.001,.177,.471,0xa46649,66)
       }
       B(-.241,1.884,.657,3.858,.16,1.134,iron,7)
       B(-.246,2.852,1.153,3.857,.073,.077,ink,7)
       for(let i=-8;i<=8;i++)B(-.239+.228*i,2.384,1.159,.028,.959,.037,iron,7)
       for(let i=0;i<10;i++){
         const x=1.491-i*.209
         B(x,1.761-.181*i,1.869,.266,.061,.793,rail,7)
         B(x,2.239-.181*i,2.241,.027,.927,.036,iron,7)
       }
       R(1.572,2.821,2.229,-.566,.961,2.289,.031,iron,7,5)
       R(1.576,1.69,2.242,-.494,.011,2.263,.039,ink,7,5)
     })
     G(3.642,h,-24.823,-.184,()=>{
       // Riveted tank and catwalk, modelled across the stage opening.
       for(let s of S)for(let d of S){
         R(.801*s,0,.792*d,.731*s,2.54,.729*d,.067,ink,66,6)
         R(.801*s,.011,.791*d,-.729*s,2.491,.73*d,.034,iron,66,5)
       }
       R(0,2.419,0,0,4.292,0,1.163,0x68442f,5,22)
       for(let n=0;n<5;n++)R(0,2.547+n*.417,0,0,2.607+n*.417,0,1.191,ink,7,21)
       const p=arc(0,4.284,0,1.262,0,TAU,19)
       join(p,p.map(()=>[0,5.039,0]),0x382831,66)
       for(let j=0;j<7;j++)B(-1.186,2.567+j*.344,.351,.379,.041,.055,iron,7)
       for(let s of S)R(-1.189+.203*s,2.411,.363,-1.18+.203*s,4.778,.358,.026,iron,7,6)
       B(-.139,2.379,.074,2.861,.134,2.722,0x6a5040,5)
     })
     B(0,h+.136,-25.326,11.691,.269,.433,0x543025,17)
     B(0,h+.317,-25.326,11.761,.127,.511,0x69554a,66)
     G(1.485,h,-22.918,0,()=>{
       R(0,.019,0,0,.294,0,.144,iron,7,8)
       R(0,.136,0,0,2.426,0,.047,iron,7,8)
       R(0,2.402,0,0,2.489,0,.199,brass,1,8)
       O(0,2.713,0,.202,.241,.209,light,42)
       R(0,2.904,0,0,2.923,0,.149,iron,7,8)
       O(0,2.982,0,.067,.087,.063,brass,1)
     })
     G(.167,h,-22.854,-.114,()=>{
       for(let s of S){
         B(s*.694,.252,0,.059,.498,.467,ink,7)
         B(s*.694,.683,-.201,.063,.688,.079,ink,7)
         B(s*.689,.689,.047,.058,.047,.469,iron,7)
       }
       for(let i=-1;i<=1;i++){
         B(0,.473,.151*i,1.56,.056,.137,0x9c5032,5)
         B(0,.746+.137*i,-.218,1.573,.111,.041,0x975135,5,0,.089)
       }
     })
   }
   k.phases(stage,curtain,city,roof)
 }
 function houseDecor(t){
   const {G,B,R,O,P,trim,pipe,image}=t
   // Side-box corners continue the wood dados around the returns.
   for(let s of S){
     G(s*8.21,0,-17.741,-s*.827,()=>{
       for(let d of S){
         const x=2.618*d
         B(x,1.891,1.104,.593,3.269,.139,cocoa,5)
         B(x,1.933,1.241,.316,2.994,.168,walnut,5)
         B(x,3.384,1.184,.614,.203,.264,brass,1)
         B(x,3.608,1.199,.674,.181,.357,oak,5)
         B(x,4.773,1.143,.127,.734,.074,brass,1)
         B(x,5.233,1.146,.672,.116,.183,plaster,3)
         // Turned arm brackets and a small grating beneath each box.
         O(x*.88,3.427,.79,.257,.427,.297,plaster,3,0,-.406,0,6)
         O(x*.87,3.331,1.033,.099,.202,.095,gold,1,0,.086,0,6)
         B(1.256*d,5.811,-1.167,1.087,2.647,.219,0x4a1f2e,22)
       }
       B(0,3.59,.981,2.533,.291,.249,plaster,3)
       B(0,3.584,1.113,2.104,.191,.041,ink,25)
       for(let j=-9;j<=9;j++)B(j*.11,3.593,1.142,.023,.184,.031,brass,1)
       B(-s*3.072,7.593,.583,.403,15.154,.579,plaster,3)
       B(-s*3.126,7.973,.914,.081,14.387,.111,brass,1)
       for(let j=-2;j<=2;j++){
         const u=j*.861
         O(u,11.621-.126*u*u,.931,.187,.094,.083,gold,1,0,.147,-u*.31,6)
       }
     })
     G(s*6.148,0,-20.132,-s*.443,()=>{
       B(0,7.132,.041,.889,14.381,.466,plaster,3)
       B(0,7.206,.291,.283,14.265,.167,coral,27)
       B(0,1.74,.433,.534,3.274,.304,cocoa,5)
       B(0,1.823,.628,.348,2.872,.109,oak,5)
       for(let x of [-.147,.147])B(x,8.186,.327,.077,9.247,.127,gold,1)
       for(let d of [3.513,3.731,10.114,10.376])B(0,d,.326,.787,.192,.543,brass,1)
     })
   }
   // Pale aprons are visible from the rear balcony seats. The short
   // wood rail and pressed inserts break that continuous horizontal.
   for(let n=1;n<=2;n++){
     const l=levels[n],h=l.bottom
     const line=(y,q)=>Array.from({length:29},(_,j)=>{
       const x=(j/14-1)*10.151
       return [x,h+y,-rowAt(l,x,0)-.687+q]
     })
     t.join(line(.112,.049),line(.549,.049),0x733928,5)
     pipe(line(.588,.084),.034,brass,1,5)
     for(let i=-8;i<=8;i++){
       const x=i*1.173,z=-rowAt(l,x,0)-.62
       G(x,h,z,atan2(2*l.arc*x,1),()=>{
         image('units',0,.351,.027,.974,.288,0,50)
       })
     }
     for(let d of S){
       sconce(t,d*6.107,h+2.978,-4.187,PI,.794)
       G(8.245*d,0,-3.762,PI,()=>{
         B(0,h+2.963,.01,3.512,3.708,.194,coral,27)
         B(0,h+2.981,.134,3.249,3.079,.142,walnut,5)
         trim(0,h+3.313,.224,2.22,2.107,plaster,3,.103,.162)
         image('units',0,h+3.318,.261,2.003,1.876,0,51)
         sconce(t,0,h+2.751,.361,0,.929)
       })
     }
   }
 }
 function lyceumArchitecture(zone,lot,lod){
   const e=zone(0),g=lod?e:zone(1),u=lod?e:zone(2),h=lod?e:zone(4),a=lod?e:zone(5)
   const {k}=e
   k.group(LX,0,0,0,()=>{
     k.phases(function shell(){houseShell(e)},function stageDoor(){dressingRooms(e)},
       function street(){streetDoors(e)},function facade(){monument(e)},function roof(){mansard(e)})
     if(lod)return
     k.phases(function foyer(){ticketHall(g)},function floors(){orchestraFloor(h)},
       function gallery(){galleryLobby(u)},function circle(){galleryDeck(h,1)},
       function balcony(){galleryDeck(h,2)},function stalls(){theatreChairs(h,false)},
       function patrons(){theatreChairs(h,true)})
     for(let s of S)k.phases(function lower(){grandStair(u,s,0)},function upper(){grandStair(u,s,1)})
     for(let s of S)k.phases(function walls(){houseWalls(h,s)},function boxes(){sideBox(h,s)})
     k.phases(function opening(){proscenium(a)},function ceiling(){houseCeiling(h)},
       function decor(){houseDecor(h)},
       function play(){blueHour(a)})
   })
 }
 host(lyceum)
 housePlan()
 lyceum.atlas=playhouseArt
 register(lyceum,lyceumArchitecture)
 // Registrations.
})()
