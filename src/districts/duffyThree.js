// Three Times Square • W 42nd Street through W 43rd Street.
// See research/three-times.md for the separate lobbies and geometry.
// +X leads out to Seventh Avenue, +Z south to the theaters on 42nd.
'use strict'
;(function(){
 const {PI,cos,sin,tan,atan2,ceil,round,floor,hypot,abs,min,max,sqrt,pow}=Math
 const H=PI/2,TAU=2*PI,S=[-1,1],clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const inside=(x,z,a,b,w,d)=>abs(x-a)<w&&abs(z-b)<d
 const within=(x,a,b)=>x>a&&x<b
 const between=(x,z,a,b,A,B)=>x>a&&z>b&&x<A&&z<B
 const on=(x,z,r)=>between(x,z,...r)
 const edges=(path,fn)=>path.forEach((a,i)=>fn(a,path[(i+1)%path.length],i))
 const axis=.062746573139162,cityX=-1016.1177204031238,cityZ=-3823.495943805674
 const C=cos(axis),SS=sin(axis)
 const world=(x,z)=>[cityX+x*C+z*SS,cityZ+z*C-x*SS]
 const reverse=(x,z)=>[(x-cityX)*C-(z-cityZ)*SS,(x-cityX)*SS+(z-cityZ)*C]
 const coal=0x14141b,ink=0x282131,iron=0x403638,brown=0x553225,slate=0x576270,alum=0xafb4b1,
   silver=0xbfc3c9,steel=0x535b68,brass=0xb68a4f,gold=0xe8b36d,bronze=0x735034,
   resin=0xe04c29,wine=0x7a1d27,cherry=0xc83132,mahogany=0x773222,walnut=0x6c422e,
   leather=0x9c4836,cream=0xe3ca9c,stone=0xc1a786,warm=0xffd09f,marble=0xf0e3ca,oak=0xa46a40,
   red=0xfb214c,lime=0x5ce492,cyan=0x6bdaee,blue=0x4297fc,orange=0xf57f26,pink=0xee6bac,
   plum=0xb56dfd,lavender=0xbbadf7,sun=0xffdd79,neon=0xff5136,paper=0xfffbec,
   black=0x0e0d11,navy=0x17233b,glass=0x7399aa,white=0xfefefe

 const palest=0xe6dbcb,fawn=0xc6ae92,sand=0xd7c6af,eggshell=0xf4ebdd,
   ochre=0xb9996e,sepia=0x8c6c4c,ash=0x99989a,char=0x2a3034,stoneBlue=0x3d4350,
   auburn=0x623a26,clay=0x835947,silverBlue=0xb9c5d2,sky=0x80d4f5,
   ivory=0xfaf5e4,dove=0xe5e6e9,baltic=0x163947,denim=0x294870,moss=0x46502a
 const lobby=.046,univ=.061,transfer=6.603,club=70.829,clubCap=75.651
 const front=21.954,axisZ=-.482
 const ceiling=14.359
 const Cx=11.937,Cz=18.011,rim=12.572
 const bow=[[10.08,25.88],[14.93,20.54],[18.07,13.48],[20.63,4.7],[21.86,-6.51],[21.32,-19.78],[19.65,-28.96],[13.46,-29.89]]
 const pier=[[10.073,25.684],[14.755,20.457],[17.936,13.449],[20.439,4.688],[21.689,-6.523],[21.42,-12.884],[-11.768,-12.884],[-11.768,25.684]]
 const house=[[-14.77,26.68],[3.18,26.72],[3.18,27.27],[22.012,10.316],[22.012,-12.92],[25.089,-12.91],[25.133,-27.36],[21.76,-30.57],[-20.3,-30.68],[-20.31,-28.29],[-25.05,-28.3],[-25.13,.18],[-14.69,.2]]
 const hinge=[0,-4.141,4.141],turnX=front-.677
 const gate=14.16,transferX=17.58,transferZ=-21.253,carX=4.752,carZ=-6.824
 const xWest=9.542,xEast=12.15,baseStep=-24.178,rise=(transfer-univ)/38,run=.3192,topStep=baseStep+19*run
 const roomPoly=(a,x,z)=>{
   let hit=false
   for(let j=0,i=a.length-1;j<a.length;i=j++)if((a[j][1]>z)!==(a[i][1]>z)&&x<(a[i][0]-a[j][0])*(z-a[j][1])/(a[i][1]-a[j][1])+a[j][0])hit=!hit
   return hit
 }
 const site={ignoreBins:['1024686']}
 const flights=[xWest,xEast]
 const footprint=[]
 const staff=[],walks=[],limits=Array.from({length:4},()=>[])
 const block=(q,x,z,w,d,margin=.203)=>limits[q].push([x-w*.5-margin,z-d*.5-margin,x+w*.5+margin,z+d*.5+margin])
 const clear=(q,x,z)=>!limits[q].some(r=>on(x,z,r))
 const actor=(x,z,y,a=0,h=.47,role='diner')=>staff.push([x,z,y,a,h,role])
 const route=(g,y,...p)=>walks.push([p,g,y,1.044])
 const lifts=[[1,lobby,'Seventh Avenue',16,club,'Club lounge','Tower A','3 Times Square',carX,carZ],
   [1,univ,'West 43rd Street',2,transfer,'Transfer lounge','University','Touro University',transferX,transferZ]]
 // The corporate hall and the university have separate entrances and
 // lift banks. Both visitor routes stop at the public side of each desk.
 const lanes=[4.392,5.781,7.171]
 const teller=10.912
 const tableX=[-7.272,-4.982,-2.691,-.396,1.899,4.194,6.481]
 const bar=[2.154,10.733]
 const cubicles=[-6.174,-2.823,.536,3.892]
 // Padded footprints for moveable furniture. Cabinet and table
 // dimensions come from the same centers as the rendered joinery.
 for(let s of S){
   for(let lane of lanes)block(0,teller,axisZ+s*lane,2.441,.169,.181)
   block(1,xWest+s*1.17,baseStep,.104,.64,.18)
 }
 block(0,teller,axisZ,1.897,7.986)
 block(0,4.838,axisZ,7.137,7.817)
 block(1,15.959,-16.414,2.849,1.051)
 block(1,18.721,-28.753,1.645,1.117)
 block(1,22.557,-27.491,.919,1.133)
 block(2,15.795,-16.937,1.107,2.356)
 block(2,9.427,-15.522,.914,.634)
 block(2,17.436,-24.994,2.383,1.092)
 block(3,carX,-8.844,4.721,1.661)
 block(3,-7.061,-9.147,8.667,.719)
 block(3,-6.376,-5.213,6.029,2.181)
 block(3,-6.674,-2.459,4.939,1.757)
 block(3,-7.916,3.932,4.134,2.319)
 block(3,-4.013,2.594,1.07,5.218)
 block(3,-7.938,7.987,7.611,1.147)
 block(3,-8.475,11.267,5.439,2.261)
 block(3,bar[0],bar[1],8.812,4.437)
 block(3,1.219,6.824,6.947,.911)
 block(3,1.316,14.813,2.174,1.226)
 for(let x of tableX)block(3,x,23.265,1.603,3.155)
 for(let z of cubicles)block(3,12.937,z,5.996,2.623)
 for(let u of [8.649,11.303]){
   for(let v of [9.515,12.319,15.123])block(3,u,v,1.89,2.189)
 }
 block(3,1.917,18.735,13.497,2.158)
 block(3,-7.953,17.075,3.489,4.326)
 block(3,8.143,-8.645,.826,7.888)
 block(3,8.143,-1.245,.826,2.672)
 // All three turntable drums read as curved glass. Two fixed lanes,
 // one on either side of the middle drum, are always unobstructed.
 function reception(x,z){
   const u=abs(z-axisZ)
   if(x>front+.325)return !(x<turnX+1.348&&hinge.some(v=>hypot(x-turnX,z-axisZ+v)<1.355))
   if(u>7.768||x<2.389)return false
   if(x>front-.928&&abs(u-2.071)>.556)return false
   if(x>19.646&&hinge.some(v=>hypot(x-turnX,z-axisZ+v)<1.361))return false
   return clear(0,x,z)
 }
 function stairAt(x,z){
   if(x<8.171||x>13.494||!within(z,baseStep-.046,topStep+2.231))return null
   if(z>topStep)return univ+19*rise
   return x<(xWest+xEast)*.5?univ+rise*clamp((z-baseStep)/run,0,19):
     transfer-rise*clamp((z-baseStep)/run,0,19)
 }
 function stairOK(x,z){
   const half=(xWest+xEast)*.5
   if(x<xWest-.906||x>xEast+.906)return false
   return z>topStep+.304||abs(x-half)>.397
 }
 function campus(x,z,y){
   if(x<8.188||z> -14.396||x>24.548)return false
   if(z> -26.852&&x>18.99)return false
   const stair=stairAt(x,z)
   if(stair!=null)return abs(stair-y+1.655)<.912&&stairOK(x,z)
   if(y>5.113){
     if(z< -26.149||z> -14.881||x>18.892)return false
     if(x<xEast+.907&&z>baseStep-.335&&z<topStep+2.521)
       return abs(x-xEast)<.908&&z<baseStep
     return clear(2,x,z)
   }
   if(z>baseStep-.252&&z<topStep+2.562&&x<xEast+1.579)return z<baseStep&&abs(x-xWest)<.892
   if(z< -30.176)return abs(x-gate)<1.041
   if(x>21.173&&x-z>51.844)return false
   return clear(1,x,z)
 }
 function floor16(x,z){
   if(!roomPoly(pier,x,z)||!clear(3,x,z))return false
   for(let i=0,j=pier.length-1;i<pier.length;j=i++){
     const [a,b]=pier[j],[u,v]=pier[i],l=u-a,d=v-b
     const t=clamp(((x-a)*l+(z-b)*d)/(l*l+d*d))
     if((x-a-l*t)**2+(z-b-d*t)**2<.133)return false
   }
   if(abs(x+3.101)<.321&&(z< -3.915||z>-.712&&z<5.338||z>12.229&&z<14.793))return false
   if(abs(z+.602)<.256&&x< -7.324)return false
   if(abs(z-.412)<.197&&within(x,-2.851,8.092)&&abs(x-4.59)>1.899)return false
   if(abs(z-6.115)<.238&&within(x,9.061,18.478))return false
   return true
 }
 const member=(x,z)=>roomPoly(footprint,x,z)
 site.walk=function(x,z,eye){
   if(!between(x,z,-25.8,-31.97,26.71,31.42))return null
   if(eye>57.113)return roomPoly(pier,x,z)?club:null
   if(between(x,z,1.911,-8.911,22.67,7.632))return lobby
   if(between(x,z,7.761,-31.316,24.87,-14.068)){
     const stair=stairAt(x,z)
     if(stair!=null)return stair
     if(eye>5.113)return transfer
     return univ
   }
   return null
 }
 site.block=function(x,z,eye){
   if(!between(x,z,-26.249,-32.145,26.331,32.552))return false
   if(eye>55.152)return member(x,z)&&!floor16(x,z)
   if(between(x,z,1.941,-8.946,23.116,7.633))return !reception(x,z)
   if(between(x,z,7.761,-31.119,24.879,-14.068)&&
      (x<21.795||z> -27.276||x-z<52.968))
        return !campus(x,z,eye)
   if(eye>4.974&&between(x,z,6.569,-31.974,25.2,-12.732))return true
   if(x>21.568&&x<22.441&&z<10.293&&z> -12.932)return true
   if(z>26.358&&z<27.16&&x> -14.861&&x<3.388)return true
   if(z> -31.022&&z< -30.24&&x> -20.332&&x<21.879)return true
   if(x>25.07&&x<25.66&&z> -27.39&&z< -12.881)return true
   if(z>9.592&&x>2.794&&hypot(x-Cx,z-Cz)<12.94)return true
   return member(x,z)
 }
 site.nearRange=133;site.midRange=456
 site.init=function(k,b){
   footprint.length=0
   for(const [x,z]of b.poly)footprint.push(reverse(x,z))
   site.spectators=staff
   this.spectators=staff
   this.lifts=[]
   for(let [a,y,label,b,Y,name,bank,building,x,z]of lifts){
     for(let back of [0,1]){
       const home=back?[b,Y,name]:[a,y,label],dest=back?[a,y,label]:[b,Y,name]
       this.lifts.push({x,z,y:home[1],fromFloor:home[0],toFloor:dest[0],landingLabel:home[2],name:dest[2],
         cabin:bank==='Tower A'?'threeTimes':'touro',duration:home[0]+dest[0]===3?3.12:6.725,building,bank,r:.953,
         to:{x,z,y:dest[1],yaw:bank==='Tower A'?(back?1.47:3.004):-1.668,pitch:bank==='University'&&back?.273:.036,fov:74}})
     }
   }
 }
 function visitors(aisle){
   for(let [q,g,y,p]of walks)aisle('threeTimes',q,g,y,p,.073,y+1.655)
 }
 const vis=new WeakMap()
 site.prepareView=function(group,eye,o){
   const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y
   let mask=1
   if(y<25.46&&x> -28.114&&z> -52.329&&z<52.596)mask|=2
   if(y<23.281&&x> -26.331&&z<17.621)mask|=4
   if(y>55.281&&y<88.912&&x> -32.961&&z> -49.317&&z<55.522)mask|=8
   if(y<19.371&&z> -43.626&&x> -43.834)mask|=16
   let item=vis.get(group)
   if(!item){
     const batch=[]
     for(let m of group.children){
       const id=m.material?.userData?.threeRoom
       if(id)batch.push([m,id])
     }
     vis.set(group,item={mask:0,batch})
   }
   if(item.mask!==mask){
     for(let [m,i]of item.batch)m.visible=!!(mask&(1<<i))
     item.mask=mask
   }
 }
 const W=1024,D=512,cards={
   logo:[0,0,596,96],touro:[596,0,428,96],brand:[0,96,309,81],
   bank:[309,96,362,81],shoe:[671,96,353,81],triad:[0,177,399,110],subway:[0,287,176,60],lines:[176,287,223,60],
   ribbon:[399,177,625,86],mobile:[399,263,625,84],
   marina:[0,347,209,165],river:[209,347,203,165],steel:[412,347,196,165],
   way:[608,347,208,54],tower:[816,347,208,54],school:[608,401,208,54],
   lobby:[816,401,208,54],cafe:[608,455,208,57],bullet:[816,455,208,57]
 }
 function signs(k,ready){
   if(k.shared.threeInk){ready();return}
   let tex,c
   const ivory='#fff5d9',light='#fffefa',red='#fa3658',gold='#f6bb60',blue='#348ad7',
     pink='#fb4a8d',teal='#46d6c7',ink='#090d19',indigo='#261453'
   function card(id,paint){
     const [x,y,w,h]=cards[id]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     paint(w,h);c.restore()
   }
   function gradient(x,y,X,Y,...cols){
     const q=c.createLinearGradient(x,y,X,Y)
     cols.forEach((col,i)=>q.addColorStop(i/(cols.length-1),col));return q
   }
   function disk(x,y,r,s,col,a=0){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,a,0,TAU);c.fill()
   }
   function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   function line(x,y,X,Y,w,col){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   function title(value,x,y,w,h,col,face='Arial',weight='bold'){
     c.save();c.translate(x,y)
     c.font=weight+' '+h+'px '+face;c.textAlign='center';c.textBaseline='middle'
     c.scale(w/max(1,c.measureText(value).width),1);c.fillStyle=col;c.fillText(value,0,h*.034)
     c.restore()
   }

   function bank(){
     card('logo',(w,h)=>title('3   T I M E S    S Q U A R E',w/2,h/2,w-39,77,light,'Arial','bold'))
     card('touro',(w,h)=>title('TOURO',w/2,h/2,w-26,101,light,'Arial','bold'))
     card('brand',(w,h)=>{
       rect(0,0,w,h,'#0e0d11')
       for(let j=0;j<8;j++){
         const b=abs(j-3.5)*.233,r=sqrt(1-b*b)
         line(47-34*r,38+(j-3.5)*8.8,48+34*r,38+(j-3.5)*8.8,6.271,'#02b8f2')
       }
       title('AT&T',197,41,181,66,light,'Arial','bold')
     })
     card('bank',(w,h)=>{
       rect(0,0,w,h,'#17243a')
       title('CHASE',152,h/2,269,69,light)
       c.save();c.translate(318,41)
       for(let i=0;i<4;i++){
         c.rotate(H);c.fillStyle='#177dde';c.beginPath()
         c.moveTo(-11,-32);c.lineTo(14,-32);c.lineTo(31,-14);c.lineTo(-11,-14);c.fill()
       }
       c.restore()
     })
     card('shoe',(w,h)=>{
       rect(0,0,w,h,'#fbf8f8')
       title('STEVE MADDEN',w*.5,h*.5,w-34,61,ink,'Arial','900')
     })
   }
   function displays(){
     card('ribbon',(w,h)=>{
       rect(0,0,w,h,'#f8fbff')
       for(let j=0;j<3;j++){
         const x=j*208+5
         disk(x+36,43,21,21,'#1880da')
         disk(x+36,43,12,12,'#f8fbff')
         title('Travel',x+130,44,118,47,'#143952','Georgia','normal')
       }
     })
     card('mobile',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,17,'#2888cc','#09324e','#009fee'))
       title('FIND YOUR FREQUENCY',w*.5,h*.5,w-77,49,light)
       for(let j=0;j<4;j++)for(let r of [6,13,21])line(25+j*192,24+r,32+j*192,24+r,2,teal)
     })
     card('subway',(w,h)=>title('Subway',w*.5,h*.5,w-17,42,light))
     card('lines',()=>{
       const t=['N','Q','R','1','2','3','7']
       for(let j=0;j<7;j++){
         disk(17+j*31.4,30,14.7,14.7,j<3?'#ffd93c':j===6?'#c835a4':'#d21e29')
         title(t[j],17+j*31.4,30,16,19,j<3?ink:light)
       }
     })
     card('triad',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,'#352313','#ee7c39','#fbbe76'))
       for(let j=0;j<5;j++){
         const X=44+j*83
         disk(X,42,28,32,j%2?red:ink,.079*j)
         disk(X,43,6,6,j%2?ink:gold)
         line(X-16,67,X-36,163,17,j%2?teal:light)
         line(X+18,65,X+33,167,13,j%2?ink:gold)
       }
       title('CITY RHYTHM',211,69,341,49,'#ffcf44','Arial','italic 900')
     })
   }
   function prints(){
     card('marina',(w,h)=>{
       rect(0,0,w,h,'#edc885')
       disk(121,84,65,61,'#07454e');disk(131,66,51,53,'#ff875b')
       for(let j=0;j<12;j++)line(4,151-j*5,182,61+j*.623,1,ink)
       disk(69,56,27,34,'#f2deba')
     })
     card('river',(w,h)=>{
       rect(0,0,w,h,'#adae9a')
       for(let j=0;j<23;j++)disk(60+cos(j)*27,79+sin(j*1.442)*29,54,17,j%2?'#1c1a18':'#f5eeee',j*.671)
       disk(144,109,33,33,'#ac442d')
     })
     card('steel',(w,h)=>{
       rect(0,0,w,h,'#393940')
       for(let j=0;j<9;j++){
         const x=9+21*j
         rect(x,11,12,109,j%2?'#efb87e':'#c89965')
         rect(x,121,13,12,'#ffe9d5')
         rect(x+2,129,7,21,'#f9cc93')
       }
     })
     for(const [key,v]of Object.entries({
       way:'A      16 – 30',tower:'16       L O U N G E',school:'TOURO    UNIVERSITY',
       lobby:'LOBBY',cafe:'F L O O R    1 6',bullet:'TIMES   SQUARE'})){
       card(key,(w,h)=>title(v,w/2,h/2,w-26,41,light,'Arial','normal'))
     }
   }
   k.phases(function pigment(){tex=k.tex(W,D,brush=>{c=brush;rect(0,0,W,D,'#000')})},
     bank,displays,prints,function names(){
       if(k.shared.threeInk){tex.dispose();return}
       tex.name='Three Times Square • door plates and marquees'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.threeInk=tex
     },ready)
 }
 function surface(k,id,clear,origin){
   const key='threeMat'+id+(clear?'Glass':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T
   const mat=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:clear,depthWrite:!clear,fog:true,vertexColors:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       art:{value:k.shared.threeInk},room:{value:id},roomFrame:{value:origin.clone().invert()}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 roomFrame;
       uniform float clock;
       varying vec2 st;
       varying vec3 p,n,color0,world;
       mat2 spin(float x){float a=cos(x),b=sin(x);return mat2(a,b,-b,a);}
       void main(){
         st=uv;color0=color;
         vec4 pt=vec4(position,1.);
         vec3 N=normal;
         #ifdef USE_INSTANCING
            pt=instanceMatrix*pt;N=mat3(instanceMatrix)*N;
         #endif
         #ifdef USE_INSTANCING_COLOR
            color0*=instanceColor;
         #endif
         vec4 w=modelMatrix*pt;
         p=(roomFrame*w).xyz;
         n=normalize(mat3(roomFrame)*mat3(modelMatrix)*N);
         if(floor(st.x)==24.||floor(st.x)==31.){
           float j=floor((p.z+.482)/4.141+.5);
           vec2 c=vec2(21.277,4.141*j-.482);
           mat2 M=spin(clock*.685+j*.426);
           vec2 orig=p.xz;
           p.xz=M*(p.xz-c)+c;
           n.xz=M*n.xz;
           w.xyz+=vec3(p.x-orig.x,0.,p.z-orig.y)*mat3(roomFrame);
         }
         world=w.xyz;
         vec4 mvPosition=viewMatrix*w;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform mat4 roomFrame;
       uniform float clock,room;
       uniform sampler2D art;
       varying vec2 st;
       varying vec3 p,n,color0,world;
       float rng(vec2 v){
         vec3 r=fract(v.xyx*vec3(.1024,.1471,.1293));
         r+=dot(r,r.zxy+22.36);
         return fract((r.x+r.z)*r.y);
       }
       float noiseR(vec2 a){
         vec2 u=floor(a),v=fract(a);v=v*v*(3.-2.*v);
         float s=mix(rng(u),rng(u+vec2(1.,0.)),v.x);
         float t=mix(rng(u+vec2(0.,1.)),rng(u+1.),v.x);
         return mix(s,t,v.y);
       }
       float wave(float a){return .5+.5*cos(a);}
       float spot(float a){return 1./(1.+a*a);}
       float tile(vec2 p,float r){
         vec2 g=abs(fract(p+.5)-.5);
         float e=max(.00005,length(fwidth(p))*.419);
         return 1.-smoothstep(r-e,r+e,min(g.x,g.y));
       }
       float beam(vec2 p,float r){
         return 1.-smoothstep(r*.713,r,length(p));
       }
       vec3 show(float beat,float shift){
         return .56+.538*cos(vec3(1.019,3.338,5.557)+beat*.139+shift);
       }
       vec3 panorama(vec3 R,vec3 normal,vec3 eye,float f){
         vec3 sky=mix(vec3(.752,.807,.858),vec3(.193,.379,.634),sqrt(max(0.,R.y)));
         vec3 glass=mix(vec3(.117,.134,.186),sky,smoothstep(-32.,91.,p.y+R.y*144.));
         vec3 result=glass;
         #ifdef CITY_LOCAL_GLASS
           if(abs(normal.y)<.216&&f>.032&&distance(cameraPosition,world)<85.){
             vec3 N=normal*mat3(roomFrame);
             vec2 slope=vec2(dot(R,vec3(normal.z,0.,-normal.x)),R.y)/max(.159,f);
             result=mirrorVista(world,N,slope,glass,sky,.926);
           }
         #endif
         return result;
       }
       float softBox(vec2 v,vec2 halfSize,float distance0){
         vec2 d=abs(v)-halfSize;
         return spot(length(max(d,vec2(0.)))/distance0);
       }
       void main(){
         #include <logdepthbuf_fragment>
         float type=floor(st.x);
         vec2 uv=vec2(fract(st.x),st.y);
         vec3 N=normalize(n);
         vec3 V=normalize(mat3(roomFrame)*(cameraPosition-world));
         if(dot(V,N)<0.)N=-N;
         vec3 F=reflect(-V,N);
         vec3 a=abs(N);
         vec2 g=a.y>.557?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float ndot=max(0.,dot(V,N));
         float fres=pow(1.-min(1.,ndot),3.);
         float grain=mix(noiseR(g*63.45),.5,smoothstep(.13,.784,length(fwidth(g))*63.45));
         float broad=noiseR(g*.881);
         float height=p.y-(room==3.?70.829:room==2.&&p.y>6.54?6.603:.04);
         vec3 lamp=vec3(1.,.822,.584);
         vec3 key=vec3(.822,.893,1.);
         float line=spot((F.y-.289)*11.)+.41*spot((F.y+.142)*8.);
         float sparkle=pow(max(0.,dot(F,normalize(vec3(.657,.41,-.626)))),17.);
         float strip=spot((F.x-.592)*7.)+.417*spot((F.z+.177)*11.);
         float orient=.73+.141*N.y+.173*N.x+.061*N.z;
         vec3 light=mix(lamp,key,clamp(.323+.23*N.x+.061*N.z,0.,1.));
         float bounce=.847+.116*grain+.087*broad;
         float toe=1.-.382*spot(max(.0,height)*4.);
         float fill=.956;
         float glow=.03;
         if(room==0.||room==4.){
           fill=.864+.193*smoothstep(1.1,14.1,height);
           glow+=.312*spot((p.y-5.317)*.927);
           if(p.z>6.45&&p.x>2.1)light=mix(light,key,.37);
         }else if(room==1.){
           float d=min(8.174-abs(p.z+.482),min(p.x-1.972,22.347-p.x));
           fill=.601+.319*smoothstep(.01,2.82,d);
           glow+=.205*spot((p.x-17.113)*.433)*spot((p.y-3.288)*.378);
           glow+=.174*spot((p.y-3.928)*2.132)+.212*spot((p.y-14.206)*1.134);
           glow+=.295*spot((p.y-4.657)*1.992)*spot((p.x-10.473)*.986);
         }else if(room==2.){
           fill=.875+.162*spot((p.y-2.512)*.619);
           glow+=.231*spot((p.y-5.918)*1.116)+.116*spot((p.y-11.527)*1.573);
         }else if(room==3.){
           fill=.906+.141*spot((p.y-73.23)*.903);
           glow+=.378*spot((height-4.212)*2.54);
         }
         vec3 base=color0*light*bounce*toe*orient*fill;
         vec3 col=base+lamp*glow*color0;
         float opacity=1.;
         if(type==1.||type==24.){
           float banding=smoothstep(.13,.94,F.y)*(.821+.116*noiseR(g*vec2(.431,19.1)));
           col=color0*(base*.149+(.367+.117*grain+.229*fres+.198*line+.414*banding)*light);
           col+=key*(.063*fres+.051*sparkle+.063*strip);
         }else if(type==2.||type==15.){
           vec2 b=g/(type==2.?vec2(1.378,.622):vec2(1.027,2.126));
           float joint=tile(b,.0042);
           float fleck=noiseR(g*4.892)+.656*grain;
           float seed=rng(floor(b));
           col*=(.822+.184*fleck+.069*seed)*(1.-.477*joint);
           col+=lamp*(.043*fres+.063*sparkle);
         }else if(type==3.){
           vec2 b=vec2(g.x*4.107,g.y*.324);
           float curl=noiseR(b+vec2(0.,g.x))*.449;
           float grain0=noiseR(b*vec2(6.427,2.363)+curl*vec2(5.,1.));
           float pores=wave((b.x+curl+.051*grain0)*12.42);
           col*=.696+.231*grain0+.218*pores+.183*broad+.123*grain;
           col+=lamp*(.102*line+.084*fres);
         }else if(type==4.||type==17.){
           float d=tile(g/(type==4.?vec2(1.266,1.122):vec2(.963,1.281)),.0034);
           float speckle=mix(noiseR(g*46.12),.5,smoothstep(.103,.971,length(fwidth(g))*46.12));
           col*=.757+.168*speckle+.084*grain-.273*d;
           col+=key*(.133*fres+.098*sparkle);
           if(room==2.){
             float d=min(abs(19.08-p.x),min(abs(8.071-p.x),abs(14.333+p.z)));
             float desk=softBox(p.xz-vec2(15.917,-16.511),vec2(1.479,.55),.389);
             float stepHead=softBox(p.xz-vec2(10.823,-20.339),vec2(2.458,4.276),.441);
             col*=1.-.434*desk-.337*spot(d*3.451)-.258*stepHead;
           }
           if(room==3.){
             float x=clamp(floor((p.x+7.272)/2.292+.5),0.,6.)*2.292-7.272;
             float desk=softBox(p.xz-vec2(x,23.474),vec2(.494,.461),.472);
             float chair=softBox(p.xz-vec2(x,22.739),vec2(.264,.288),.219);
             float wall=softBox(p.xz-vec2(-.428,24.395),vec2(7.452,.39),.213);
             float X=p.x<9.977?8.649:11.303;
             float z=clamp(floor((p.z-9.515)/2.804+.5),0.,2.)*2.804+9.515;
             float taper=softBox(p.xz-vec2(X,z),vec2(.914,.438),.384);
             float wing=softBox(p.xz-vec2(-7.927,3.941),vec2(1.908,1.093),.443);
             float bay=softBox(p.xz-vec2(-6.39,-5.184),vec2(2.873,.95),.428);
             float arm=softBox(p.xz-vec2(-6.673,-2.441),vec2(2.451,.521),.324);
             float riser=softBox(p.xz-vec2(1.921,18.742),vec2(6.749,1.121),.278);
             float ledge=softBox(p.xz-vec2(2.154,10.733),vec2(4.301,2.103),.493);
             col*=1.-min(.644,.358*desk+.371*chair+.425*wall+.312*taper+.419*wing+.441*bay+.374*arm+.542*riser+.329*ledge);
           }
           if(room==1.){
             float apr=softBox(p.xz-vec2(10.912,-.482),vec2(.984,4.03),.336);
             float cab=softBox(p.xz-vec2(4.838,-.482),vec2(3.532,3.799),.772);
             float d=min(abs(p.z+.482),abs(abs(p.z+.482)-4.141));
             float rim=spot(max(0.,length(vec2(p.x-21.277,d))-1.19)*4.);
             float wall=spot((8.-abs(p.z+.482))*3.421);
             float desk=softBox(p.xz-vec2(10.912,-.482),vec2(.948,4.005),.611);
             float u=clamp(floor((abs(p.z+.482)-4.395)/1.389+.5),0.,2.)*1.389+4.395;
             float foot=softBox(vec2(p.x-10.912,abs(p.z+.482)-u),vec2(1.257,.127),.268);
             col*=1.-min(.714,.36*cab+.367*rim+.389*wall+.451*desk+.384*foot);
             col+=lamp*.231*apr;
             col+=key*.103*spot((p.x-19.063)*.271);
           }
           if(room==3.){
             float a=softBox(p.xz-vec2(2.154,10.733),vec2(4.394,2.209),.441);
             float b=softBox(p.xz-vec2(1.917,18.735),vec2(6.759,.567),.371);
             float c=softBox(p.xz-vec2(12.937,-1.192),vec2(2.939,6.251),.442);
             col*=1.-.296*c;
             col+=lamp*(.189*a+.134*b);
           }
         }else if(type==5.||type==16.){
           float bands=g.x*6.912+(g.y*.879+2.1*broad+noiseR(g*5.521)*.511);
           float vein=pow(wave(bands),14.);
           col*=.917+.092*grain+.089*broad-vein*(type==16.?.277:.068);
           col+=lamp*(.052*strip+.086*fres);
         }else if(type==7.||type==8.){
           col=color0*(type==8.?2.418:1.281);
         }else if(type==9.||type==31.){
           col=panorama(F,N,V,ndot);
           col=mix(col,color0,.218)+lamp*(.284*strip+.366*sparkle+.098*line);
           opacity=(room==0.?.181:room==4.?.099:.084)+fres*.314;
           if(room==3.||room==1.)opacity=.051+.231*fres;
           if(type==31.)opacity=.154+.197*fres;
         }else if(type==10.){
           // Segmented glass louvers behind the cable net. A consistent
           // sub-pixel fallback replaces hard stair-steps on distant panes.
           vec2 w=vec2((p.z+.482)*1.913,(p.y-3.242)*9.52);
           vec2 b=fract(w);
           float stepBack=abs(fract(w.y+b.x*.33)-.5);
           float m=smoothstep(.052,.161,stepBack)+smoothstep(.271,.371,b.x)*.22;
           float filterWidth=fwidth(w.y);
           if(m>.895&&filterWidth<1.52)discard;
           col=vec3(.724,.552,.332)*(.846+.273*strip+.249*line);
           if(filterWidth>=1.52)col*=.791+.134*broad;
         }else if(type==11.||type==13.||type==22.){
           col=texture2D(art,uv).rgb;
           if(type!=13.)col*=1.473;
           if(type==22.){
             float sweep=spot((fract(uv.x*2.-clock*.177)-.5)*15.);
             col+=vec3(.121,.258,.318)*sweep;
           }
         }else if(type==12.||type==14.||type==21.){
           float cut=texture2D(art,uv).r;
           if(cut<.291)discard;
           col=type==14.?vec3(.078,.061,.043):type==21.?vec3(.084,.145,.182):lamp*1.761;
         }else if(type==18.){
           vec2 t=g*vec2(89.32,51.2);
           col*=.821+.116*sin(t.x)*cos(t.y)+.208*grain+.123*noiseR(g*13.856);
           col+=lamp*(.063*fres+.014*line);
         }else if(type==19.){
           col=color0*(1.071+grain*.093+.466*spot((height-.561)*1.815));
         }
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(4.136)),opacity);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   mat.name='3 Times Square • '+['Rotunda','Lobby','University','Lounge','Shops'][id]+(clear?' • glass':'')
   mat.userData.threeRoom=id
   mat.userData.noShadow=clear||id>0
   if(clear)mat.forceSinglePass=true
   if(clear&&(id===0||id===1||id===3))window.BroadwayMeshes.streetGlass(k,mat,'Three')
   return mat
 }
 function light(t,x,y,z,r=.068,c=warm){
   t.R(x,y-.052,z,x,y+.046,z,r*1.127,0x6e6555,1,9)
   t.R(x,y-.071,z,x,y-.044,z,r,c,8,9)
 }
 function framed(t,key,x,y,z,w,h,a=0,f=13,col=bronze,b=.043){
   const {G,B,image,trim}=t
   G(x,y,z,a,()=>{
     B(0,0,-.052,w+.048,h+.054,.092,coal)
     image(key,0,0,.011,w,h,0,f)
     trim(0,0,.027,w+.021,h+.034,col,1,b,b*1.128)
   })
 }
 function lift(t,x,y,z,a,key,frame=steel,hall=0){
   const {G,B,R,P,image}=t
   G(x,y,z,a,()=>{
     B(0,1.471,-.088,2.276,2.937,.238,frame,1)
     for(let s of S){
       B(s*.49,1.355,.082,.969,2.71,.058,s<0?ash:silver,1)
       B(s*1.037,1.374,.167,.078,2.757,.253,frame,1)
       B(s*.996,.017,.146,.031,.034,.224,coal)
       B(s*.031,1.343,.117,.024,2.672,.027,steel,1)
     }
     B(0,.027,.136,2.146,.051,.552,silver,1)
     B(0,2.753,.108,2.152,.085,.143,frame,1)
     B(1.298,1.173,.064,.189,.481,.098,steel,1)
     R(1.298,1.156,.104,1.298,1.156,.129,.053,hall?blue:warm,8,12)
     B(0,2.944,.014,.511,.231,.058,coal)
     for(let i=0;i<2;i++)B((i-.5)*.074,2.942,.051,.124,.024,.023,warm,8,0,0,i?-.671:.671)
     image(key,0,3.393,.044,1.847,.401,0,hall?12:14)
   })
 }
 function stiles(t,x,y,z,w,h,a=0,n=3,c=ash){
   const {B,G,P}=t
   G(x,y,z,a,()=>{
     const d=w/n
     for(let j=0;j<=n;j++)B((j-n*.5)*d,h/2,0,.069,h,.094,c,1)
     for(let h0 of [.067,h-.064])B(0,h0,.002,w,.095,.163,c,1)
     P(0,h/2,-.014,w-.046,h-.067,glass,9)
   })
 }
 function bracket(t,x,y,z,c=steel){
   t.B(x,y,z,.204,.181,.149,c,1)
   t.B(x,y+.073,z+.043,.228,.053,.141,alum,1)
   t.R(x,y,z+.043,x,y,z+.141,.037,ash,1,6)
 }
 function arcBand(t,x,y,z,r,R,h,c,f=0,n=23,start=0,end=TAU){
   const strip=(d,y)=>Array.from({length:n+1},(_,i)=>{
     const a=start+(end-start)*i/n
     return [x+sin(a)*d,y,z+cos(a)*d]
   })
   const a=strip(r,y),b=strip(R,y),d=strip(r,y+h),e=strip(R,y+h)
   t.join(a,b,c,f);t.join(b,e,c,f);t.join(e,d,c,f);t.join(d,a,c,f)
   if(end-start<TAU-.002){
     for(let j of [0,n])t.join([a[j],b[j]],[d[j],e[j]],c,f)
   }
 }
 function tray(t,x,y,z,w,d,c,f=1,r=.041){
   for(let s of S){
     t.B(x+s*(w-r)/2,y,z,r,.032,d,c,f)
     t.B(x,y,z+s*(d-r)/2,w-r*2,.031,r,c,f)
   }
 }
 // 90 feet of retail frontage wraps W42. The bank floor bridges
 // the ground-floor shops. The high LED field starts above both.
 const aMin=-.779,aMax=2.254,delta=(aMax-aMin)/10
 function drum(q){
   const {box,rod,surface,near,far,wrapped,glass,group,art,curtain,m}=q
   rod(Cx,far?-.47:14.795,Cz,Cx,32.693,Cz,far?rim:rim-1.179,0x604c40,far?18:37)
   wrapped(Cx,20.699,Cz,13.094,9.144,aMin-.018,aMax+.012,19,1,far?9:32)
   for(let j=0;j<10;j++){
     const a=aMin+(j+.5)*delta,d=rim*cos(delta/2),w=2*rim*sin(delta/2)
     group(Cx+d*sin(a),0,Cz+d*cos(a),a,()=>{
       if(!near){
         surface(0,2.011,.011,w,4.311,glass)
         box(0,6.02,-.373,w+.057,3.991,.932,coal)
         art(0,5.745,.11,w-.157,2.164,j<7?66:17,1)
         box(0,11.021,-.108,w+.047,6.443,.427,clay)
         if(j!==0)surface(0,10.949,.126,w-1.206,5.883,m[3],0,.21,.21,.77)
         box(0,15.014,-.026,w+.038,1.247,.421,alum)
       }
       box(0,28.923,-.307,w+.053,7.046,.629,clay)
       curtain(w-.201,26.432,32.278,2,1,2,.088)
     })
   }
   for(let y of [14.011,14.448,25.411,32.415]){
     const r=y>25?13.147:12.859
     if(far)rod(Cx,y-.125,Cz,Cx,y+.125,Cz,r,steel,29)
     else for(let j=0;j<26;j++){
       const w=(aMax-aMin+.023)/26,a=aMin-.005+w*(j+.5)
       box(Cx+sin(a)*r,y,Cz+cos(a)*r,2*r*tan(w/2)+.014,.221,.407,y<15?0x8c6f52:0x584c42,a)
     }
   }
 }
 function rotunda(t){
   const {B,G,R,P,trim,band,image,edge}=t
   const pier=0x98735c,sill=0xac9077
   arcBand(t,Cx,14.718,Cz,12.292,13.037,1.328,steel,1,35,aMin,aMax)
   arcBand(t,Cx,7.372,Cz,12.241,12.747,.432,iron,1,35,aMin,aMax)
   arcBand(t,Cx,3.216,Cz,11.699,12.771,.205,iron,1,35,aMin,aMax)
   for(let j=0;j<10;j++){
     const a=aMin+(j+.5)*delta,w=2*rim*sin(delta*.5),d=rim*cos(delta*.5)
     G(Cx+sin(a)*d,0,Cz+cos(a)*d,a,()=>{
       B(0,10.976,-.42,w+.089,6.138,.577,pier,2)
       B(-w*.5,10.899,.098,.978,6.212,.416,pier,2)
       for(let i of [7.839,9.106,12.652,13.867])B(-w*.5,i,.141,1.073,.157,.393,sill,2)
       B(0,10.905,-.132,w-.861,6.031,.106,stoneBlue)
       for(let s of S){
         B(s*(w*.5-.522),10.896,.112,.111,5.945,.231,bronze,1)
         for(let y of [8.365,10.024,11.711,13.288]){
           const k=(j+(s>0?1:0))%5
           B(s*.681,y,-.035,1.342,1.589,.063,y>12?0x214c9c:k?0xfab766:0x50637b,k?7:0)
           if(j%2===0&&y<12)B(s*.684,y+.386,.021,1.319,.056,.101,eggshell,7)
         }
       }
       for(let i=0;i<5;i++)B(0,7.715+i*1.586,.191,w-.974,.087,.203,iron,1)
       B(0,10.912,.183,.073,5.996,.098,coal,1)
       P(0,10.919,.212,w-.949,5.986,glass,9)
       for(let i=0;i<3;i++)B(0,13.132+i*.147,.119,w-1.179,.067,.092,blue,8)
       B(0,7.381,.213,w+.057,1.208,.561,0x152139,1)
       if(j%3!==0)image('bank',0,7.374,.509,w-.339,.897)
       else {
         B(0,7.411,.497,.686,.686,.093,blue,8,0,0,PI*.25)
         B(0,7.409,.561,.371,.371,.079,stoneBlue,1,0,0,PI*.25)
         for(let y of [7.118,7.256,7.581,7.701])for(let s of S)B(s*1.242,y,.571,1.338,.021,.036,alum,1)
       }
       image('ribbon',0,15.366,.674,w+.057,1.214)
       for(let s of S)B(0,15.371+s*.617,.646,w+.192,.052,.102,steel,1)
       B(0,5.078,-.091,w+.093,3.351,.78,ash,1)
       if(j===2||j===4||j===6){
         B(0,5.095,.426,w+.431,2.697,.672,coal)
         trim(0,5.094,.777,w+.331,2.624,ash,1,.096,.157)
         image('shoe',0,5.19,.814,w+.151,1.394)
         for(let s of S)B(0,5.102+s*1.042,.794,w-.123,.065,.073,white,8)
       }else if(j<8){
         image('triad',0,5.098,.346,w-.113,2.418,0,22)
         trim(0,5.098,.366,w-.062,2.513,coal,1,.078,.161)
       }else{
         for(let s of S)B(s*1.294,5.127,.338,.178,3.056,.254,steel,1)
         if(j===8){
           B(0,3.378,1.043,w+.037,.567,2.171,iron,1)
           image('bank',0,3.406,2.151,w-.122,.466)
           for(let i=-2;i<=2;i++)light(t,.772*i,3.048,1.755,.066,white)
         }
       }
       B(-w*.5,1.732,.078,.472,3.537,.492,ash,1)
       B(-w*.5,.389,.158,.509,.811,.509,stoneBlue,1)
       B(-w*.5,2.81,.273,.508,.137,.311,silver,1)
       // A genuine recessed bay below the wrap, separate from the LED walls.
       B(0,1.69,-2.729,w+.26,3.535,.141,j>=8?ivory:0x966d4e,2)
       B(0,.012,-1.399,w+.132,.181,2.816,ash,1)
       B(0,3.217,-1.371,w+.047,.131,2.793,cream,7)
       for(let s of S)B(s*(w*.5-.192),1.666,-1.394,.099,3.266,2.718,char)
       stiles(t,0,.126,.026,w-.415,3.123,0,2,iron)
       if(j===4||j===8){
         for(let s of S){
           B(s*.116,1.36,.235,.044,.952,.085,silver,1)
           for(let h of [.919,1.817])B(s*.116,h,.167,.062,.062,.19,ash,1)
         }
       }
       if(j===0||j===9)B(sin(a)*.21,27.428,.25,.165,5.226,.612,brass,1)
       R(0,31.829,.269,0,31.829,1.454,.049,iron,1,6)
       B(0,31.844,1.53,.571,.351,.227,char,1,0,.644)
       B(0,31.796,1.638,.511,.271,.058,marble,7,0,.644)
     })
   }
   for(let j=0;j<10;j+=2){
     const a=aMin+delta*j
     B(Cx+sin(a)*13.4,25.723,Cz+cos(a)*13.4,.182,.883,1.619,char,1,a)
   }
 }
 function shopArc(t,lo,hi){
   const {B,G,R,O,P,image}=t,d=rim*cos(delta*.5)
   for(let j=lo;j<hi;j++){
     const a=aMin+(j+.5)*delta
     G(Cx+sin(a)*d,0,Cz+cos(a)*d,a,()=>{
       if(j>=8){
         image('bank',0,2.662,-2.647,2.471,.617)
         if(j===9)for(let s of S){
           B(s*.766,1.126,-.868,1.014,1.998,.841,silver,1)
           B(s*.766,1.477,-.422,.819,.979,.071,stoneBlue,1)
           B(s*.766,1.562,-.382,.509,.383,.021,0x347ad9,8)
           B(s*.766,.926,-.314,.522,.083,.35,ash,1)
           B(s*.766,1.903,-.278,.829,.072,.318,blue,8)
         }
         return
       }
       if(j===4)return
       image('shoe',0,2.658,-2.638,2.537,.619)
       const n=j%2?3:2
       for(let h=0;h<n;h++){
         const y=.578+h*.598
         B(0,y,-.979,2.913,.057,.694,h%2?iron:cream,1)
         B(0,y-.051,-.685,2.798,.043,.056,white,8)
         for(let i=0;i<5;i++){
           const X=(i-2)*.546,m=(i+j+h*3)%7
           G(X,y+.049,-.895,.43-.162*i,()=>{
             const c=[resin,coal,slate,silver,bronze,wine,leather][m]
             O(0,.036,0,.215,.037,.088,m%2?ivory:char,0,0,0,0,7)
             O(-.016,.094,0,.192,.069,.089,c,18,0,0,.136,7)
             B(.097,.159,.002,.138,m===4?.273:.122,.156,c,18,0,0,.156)
             B(.113,.236,.003,.104,.019,.132,ink,1)
           })
         }
       }
     })
   }
 }
 function portals(t){
   const {G,B,R,band,trim,P,image}=t
   G(front,0,axisZ,H,()=>{
     // Cable glass. The individual square clips sit in front of the
     // mullions, a full pane away from the folding interior baffles.
     for(let j=-4;j<=4;j++){
       const u=j*2.049
       B(u,9.009,.094,.04,12.043,.06,ash,1)
       B(u,9.114,-.191,.036,12.086,.097,stoneBlue,1)
       for(let k=0;k<8;k++)bracket(t,u,3.223+k*1.683,.099)
     }
     for(let j=0;j<=7;j++){
       const y=3.222+1.683*j
       B(0,y,.076,16.519,.037,.048,steel,1)
       B(0,y+.024,-.484,16.231,.021,.131,ivory,8)
     }
     for(let j=-4;j<4;j++){
       const x=(j+.5)*2.049
       P(x,9.041,.028,2.036,11.751,glass,9)
       P(x,9.078,-.497,1.951,11.728,ivory,10)
       for(let s of S)B(x+s*.939,9.069,-.497,.038,11.912,.095,0xf8edd8,7)
     }
     for(let s of S){
       // Rows of perforated powder-coated returns and panel joints.
       B(s*8.501,7.391,.21,.593,14.995,.691,char,1)
       for(let j=0;j<15;j++)B(s*8.504,.503+j*.978,.432,.563,.945,.381,ash,1)
       for(let i=0;i<3;i++)B(s*(6.201+.954*i),1.589,.098,.068,3.182,.111,silver,1)
       P(s*7.011,1.589,-.037,2.179,3.117,glass,9)
       B(s*2.065,.041,-.211,1.597,.067,1.018,silver,1)
       for(let i of S)B(s*(2.071+i*.711),1.582,.131,.071,3.124,.201,ash,1)
       B(s*2.071,2.88,.086,1.481,.051,.219,silver,1)
     }
     B(0,3.139,.091,16.406,.085,.161,steel,1)
     B(0,15.261,.189,17.819,.687,.73,iron,1)
     B(0,15.61,.12,17.711,.093,.541,silver,1)
     // Folded metal pier on the drum side of the entry.
     G(-9.504,0,.881,.225,()=>{
       B(0,7.644,-.381,1.423,15.367,.827,denim,1)
       for(let j=0;j<14;j++){
         B(0,.535+j*1.089,.061,1.49,1.057,.298,silverBlue,1)
         for(let s of S)B(s*.73,.548+j*1.088,.213,.019,1.066,.041,s<0?sky:marble,7)
       }
       image('logo',0,8.493,.227,11.314,1.092,0,21,0,H)
       image('logo',-.038,8.511,.261,11.312,1.085,0,12,0,H)
     })
   })
   for(let v of hinge){
     const z=axisZ+v,r=1.208,x=turnX
     R(x,lobby,z,x,lobby+3.012,z,.076,steel,1,14)
     R(x,lobby+2.804,z,x,lobby+3.012,z,r+.123,ash,1,24)
     R(x,lobby+.001,z,x,lobby+.026,z,r+.071,char,1,24)
     for(let j=0;j<3;j++){
       const a=j*TAU/3
       G(x,lobby,z,a,()=>{
         P(.602,1.419,0,1.177,2.689,glass,31)
         B(1.144,1.421,.002,.052,2.717,.072,alum,24)
         for(let y of [.062,1.071,2.771])B(.59,y,.007,1.156,.041,.068,steel,24)
       })
     }
     for(let s of S){
       const a=s<0?PI:0
       band(x,lobby+.064,z,r,2.689,glass,9,11,a-.784,a+.784)
       for(let b of [-.787,.787])B(x+sin(a+b)*r,1.439,z+cos(a+b)*r,.027,2.782,.027,silver,1)
       for(let y of [.129,2.793])arcBand(t,x,y,z,r-.017,r+.056,.048,silver,1,9,a-.796,a+.796)
     }
   }
 }
 function hall(t){
   const {G,B,R,band,P,trim,image}=t
   B(11.912,lobby-.076,axisZ,20.518,.152,16.496,silverBlue,4)
   B(12.056,ceiling+.241,axisZ,20.361,.419,16.469,eggshell,5)
   B(11.307,.179,axisZ,1.366,.205,7.42,steel,1)
   B(4.912,2.417,axisZ,6.972,4.827,7.447,palest,15)
   B(7.46,9.731,axisZ,10.587,9.792,15.422,stone,15)
   B(7.204,4.829,axisZ,11.182,.101,15.703,ash,1)
   tray(t,8.472,4.761,axisZ,7.221,13.122,ivory,8,.097)
   B(1.962,2.431,axisZ,.447,4.885,16.316,stone,15)
   for(let s of S){
     const z=axisZ+8.013*s
     B(11.874,7.23,z,20.152,14.583,.294,eggshell,15)
     B(11.934,.208,z-.167*s,19.973,.272,.061,alum,1)
     B(11.942,14.161,z-.156*s,19.912,.071,.176,warm,8)
     // Tall curved end panels echo the return of the cable façade.
     for(let j=0;j<8;j++){
       const h=1.753*j+.889
       const a=s>0?0:PI-.361
       band(18.831,h-.858,z-4.579*s,4.359,1.718,palest,5,8,a,a+.361)
     }
     for(let y of [1.873,3.85,6.821,9.644,12.197])B(18.696,y,z-s*.193,5.861,.018,.049,ochre,1)
     B(5.83,2.471,z-.211*s,5.943,4.811,.134,sand,15)
     for(let j=0;j<3;j++){
       const x=4.751+j*2.824
       if(j<2)lift(t,x,lobby,z-.293*s,s<0?0:PI,'way',steel)
       for(let k=0;k<2;k++)light(t,x,4.75,z-s*(.882+k*.971),.064)
     }
     for(let u of lanes){
       const Z=axisZ+s*u
       B(teller,lobby+.486,Z,2.443,.905,.152,ash,1)
       B(teller,lobby+.927,Z,2.463,.088,.17,char,1)
       B(teller+.759,lobby+.982,Z,.213,.017,.112,lime,8)
       for(let r of S)B(teller+r*.966,lobby+.481,Z,.081,.92,.179,silver,1)
       R(teller+1.166,lobby+.611,Z,teller+1.298,lobby+.611,Z,.046,sky,8,7)
     }
   }
   B(teller,lobby+.139,axisZ,1.646,.237,7.804,stoneBlue,1)
   B(teller,lobby+.655,axisZ,1.729,.941,7.978,eggshell,19)
   B(teller,lobby+1.118,axisZ,1.81,.078,8.154,palest,16)
   B(teller+.844,lobby+.127,axisZ,.098,.063,7.739,warm,8)
   for(let n=-2;n<=2;n++){
     const x=8.639,z=axisZ+n*1.448
     B(x,4.437,z,.082,.066,1.261,ivory,8)
     light(t,10.398,4.735,z,.054)
     light(t,11.258,4.736,z,.054)
     if(abs(n)===2)monitor(t,teller-.281,lobby+1.162,z,-H,.468)
   }
   for(let j=0;j<13;j++)for(let s of S)light(t,15.45+1.211*(j%5),ceiling-.006,axisZ+s*(1.48+floor(j/5)*2.119),.044)
 }
 function monitor(t,x,y,z,a,size=.591){
   const {G,B}=t
   G(x,y,z,a,()=>{
     B(0,.014,0,.258,.027,.187,char,1)
     B(0,.118,-.028,.044,.214,.067,steel,1)
     B(0,.237,0,size,size*.631,.054,coal,1,0,-.05)
     B(0,.238,.026,size*.925,size*.552,.018,denim,7,0,-.05)
     for(let i=0;i<4;i++)B(-.021,.301-.043*i,.041,size*(i%2?.616:.433),.013,.014,sky,7,0,-.05)
   })
 }
 function university(t){
   const {G,B,R,P,O,image,trim,edge,plate}=t
   const deck=[...rect(8.121,-26.383,19.11,-14.507)]
   const cut=[...rect(8.226,baseStep,13.492,topStep+2.213)]
   B(13.511,univ-.082,-22.378,11.138,.164,16.636,eggshell,4)
   plate([[18.756,-30.58],[21.704,-30.567],[25.107,-27.371],[25.102,-26.481],[18.756,-26.481]],univ-.001,sand,4)
   B(8.033,5.934,-22.231,.179,11.906,16.355,sand,3)
   B(13.538,5.835,-14.261,11.316,11.791,.229,fawn,3)
   B(19.189,5.836,-20.589,.177,11.812,12.449,palest,15)
   B(13.941,11.891,-22.271,12.756,.531,16.694,eggshell,5)
   B(20.779,5.966,-28.573,7.698,.281,3.693,eggshell,5)
   B(20.846,5.863,-26.609,8.483,11.84,.162,eggshell,7)
   B(19.038,8.824,-28.463,.181,5.746,4.156,sand,3)
   for(let i=0;i<75;i++){
     const x=8.209+i*.144
     B(x,5.779,-14.419,.047,11.565,.162,i%3?oak:clay,3)
     if(i<62)B(8.144,5.783,-27.582+i*.208,.104,11.577,.073,i%4?oak:clay,3)
   }
   for(let [y,c]of [[transfer,sand],[transfer-.197,stone]]){
     plate(deck,y,c,5,[cut])
   }
   for(let z of [-26.391,-14.487])B(13.62,transfer-.092,z,11.082,.181,.053,eggshell,15)
   edges(cut,([x,z],[u,v])=>edge(x,z,u,v,w=>{
     B(0,transfer-.121,0,w,.238,.067,sand,5)
     B(0,transfer-.219,.041,w,.033,.017,warm,8)
   }))
   // The frosted back wall carries the projected word. A second set
   // of narrow rods behind the corner glass casts the upright stripes.
   for(let j=0;j<32;j++)B(19.27+j*.176,2.819,-26.749,.019,5.374,.072,stone,1)
   for(let j=0;j<3;j++){
     const x=20.122+j*1.582
     B(x,1.019,-26.879,.893,1.991,.082,0xb2a48e,1)
     B(x,1.934,-26.936,.775,.081,.054,ivory,7)
   }
   image('touro',22.066,3.695,-26.846,4.964,1.045,PI,14)
   B(24.967,2.839,-27.111,.202,5.768,1.283,stoneBlue,1)
   B(22.988,5.991,-28.642,4.714,.169,.544,ivory,8,-.816)
   B(11.498,8.842,-30.462,15.715,6.445,.397,sand,15)
   B(10.814,2.051,-30.511,5.117,4.233,.316,stoneBlue,15)
   B(11.687,2.135,-30.674,2.592,4.139,.122,ivory,7)
   for(let j=0;j<11;j++)B(10.449+j*.247,2.124,-30.762,.023,4.059,.069,ash,1)
   B(8.93,2.331,-30.681,2.387,4.829,.173,ash,15)
   B(14.125,5.661,-30.54,11.724,1.104,.383,ash,15)
   B(16.081,4.674,-30.52,6.76,.924,.089,ivory,7)
   B(9.283,4.553,-30.613,4.806,1.046,.221,ash,15)
   for(let x of [10.288,13.025,15.26,19.087]){
     B(x,2.192,-30.622,.161,4.451,.498,ash,1)
     B(x,2.192,-30.866,.074,4.401,.083,ivory,1)
   }
   B(gate,.063,-30.586,2.254,.046,.723,steel,1)
   B(gate,3.344,-30.698,2.371,.124,.326,ash,1)
   stiles(t,17.163,.099,-30.626,3.682,4.867,PI,3,silver)
   B(17.918,1.912,-29.55,.261,3.906,2.081,silver,1)
   for(let s of S){
     B(gate+s*1.128,1.643,-30.123,.079,3.151,1.073,glass,9)
     B(gate+s*1.129,1.731,-29.588,.082,3.393,.071,ash,1)
     B(gate+s*1.084,1.362,-29.73,.056,.825,.051,silver,1)
   }
   // Street canopy under the 43rd Street display.
   B(13.142,3.661,-31.721,12.572,.356,2.624,ash,1)
   B(13.132,3.472,-31.723,12.291,.067,2.372,stoneBlue,1)
   for(let j=0;j<9;j++)light(t,7.937+j*1.286,3.433,-32.477,.066,ivory)
   image('touro',10.532,4.262,-32.927,5.588,1.206,PI,12)
   for(let j=0;j<4;j++)B(8.609+j*1.347,3.963,-32.65,.043,.391,.037,char,1)
   const A=[25.173,-27.382],Z=[21.719,-30.571]
   edge(...A,...Z,w=>{
     for(let s of S)B(s*(w*.5-.136),2.911,.037,.319,5.844,.347,ash,1)
     B(0,5.653,.048,w,.418,.368,ash,1)
     stiles(t,0,.044,0,w-.59,5.408,0,3,ash)
     B(0,2.821,.087,w-.023,.068,.093,steel,1)
   })
   for(let [h,k]of [[univ,'lobby'],[transfer,'school']])lift(t,19.029,h,transferZ,-H,k,steel,0)
   B(15.958,univ+.449,-16.414,2.748,.893,1.01,oak,3)
   B(15.955,univ+.922,-16.414,2.826,.061,1.089,palest,16)
   monitor(t,15.306,univ+.961,-16.479,.039,.493)
   B(15.514,1.773,-14.626,4.323,3.251,.278,ivory,5)
   framed(t,'school',15.561,2.232,-14.798,3.729,.76,PI,21,ash)
   B(15.791,transfer+.514,-16.945,1.016,1.026,2.293,palest,16)
   B(15.791,transfer+1.066,-16.943,1.163,.073,2.36,stone,16)
   monitor(t,15.736,transfer+1.093,-17.661,H,.519)
   B(17.438,transfer+.307,-25.014,2.299,.591,.981,denim,18)
   B(17.451,transfer+.669,-25.386,2.294,.811,.192,baltic,18)
   B(15.522,transfer+2.598,-26.424,7.242,4.997,.105,eggshell,15)
   image('school',15.974,transfer+2.413,-26.346,3.612,.683,0,21)
   for(let z of [-24.88,-20.34,-16.3])for(let x of [9.372,11.52,14.391,17.556])light(t,x,11.602,z,.068,ivory)
   for(let i=0;i<3;i++)B(11.082+i*3.224,11.564,-21.689,.074,.045,10.783,ivory,8)
   for(let i=0;i<2;i++)B(14.666+i*3.103,transfer-.245,-21.34,.071,.061,8.545,ivory,8)
 }
 function ribbonStairs(t){
   const {B,R}=t
   const mid=univ+19*rise
   B((xWest+xEast)*.5,mid-.086,topStep+1.116,5.04,.175,2.282,sand,5)
   B((xWest+xEast)*.5,mid+.406,topStep+2.205,5.048,.851,.082,eggshell,15)
   R(xWest-1.23,mid+.939,topStep+2.204,xEast+1.223,mid+.939,topStep+2.204,.047,oak,3,7)
   B(13.492,transfer+.511,baseStep+4.131,.077,1.082,8.342,ivory,15)
   B(10.836,transfer+.511,topStep+2.246,5.34,1.082,.091,ivory,15)
   B(9.542,transfer+.46,baseStep,2.602,.994,.117,eggshell,15)
   for(let j=0;j<2;j++){
     const x=flights[j],y=univ+19*rise*j,z=j?topStep:baseStep,d=j?-1:1
     for(let n=0;n<19;n++){
       const Z=z+(n+.5)*run*d,Y=y+(n+1)*rise
       B(x,Y-rise*.49,Z,2.317,rise+.002,run+.001,n%3?sand:eggshell,5)
       B(x,Y-.009,Z-.142*d,2.279,.016,.033,alum,1)
     }
     for(let s of S){
       const X=x+s*1.181
       const Y=y+19*rise,Z=z+d*19*run
       const ang=-d*atan2(rise,run),span=hypot(19*rise,19*run)
       B(X,(y+Y)/2+.341,(z+Z)/2,.117,1.1,span+.143,eggshell,5,0,ang)
       B(X,(y+Y)/2-.189,(z+Z)/2,.151,.052,span+.136,ivory,8,0,ang)
       R(X,y+1.048,z,X,Y+1.048,Z,.038,oak,3,7)
       for(let n=0;n<19;n+=2){
         const h=y+n*rise+.561,L=z+d*run*n
         R(X,h,L,X,11.631,L,.017,silver,1,6)
         B(X,h+.483,L,.065,.071,.076,ash,1)
       }
       if(j===0&&s<0||j===1&&s>0){
         R(X,mid+1.049,topStep,X,mid+1.049,topStep+2.156,.037,oak,3,7)
         B(X,mid+.431,topStep+1.11,.103,.952,2.215,eggshell,5)
         for(let n=1;n<6;n++)R(X,mid+.719,topStep+n*.373,X,11.521,topStep+n*.373,.017,ash,1,5)
       }
     }
     B(x,y+19*rise*.5-.167,z+19*run*d*.5,2.342,.157,hypot(19*rise,19*run),palest,5,0,-d*atan2(rise,run))
   }
 }
 function skyLevel(t){
   const {B,G,R,P,image,plate,edge}=t,h=clubCap-club
   G(0,club,0,0,()=>{
     plate(pier,0,0xe5ddd3,17)
     plate(pier,h-.336,ivory,5)
     edges(pier,([x,z],[u,v],i)=>edge(x,z,u,v,w=>{
       // Cut the 16th-floor band all around the eastern bow and
       // along the south party wall so these are through views.
       const wall=i===5||i===6
       if(wall){
         B(0,2.364,.044,w+.031,4.89,.146,sand,3)
         return
       }
       B(0,.197,-.012,w+.084,.472,.311,stoneBlue,1)
       B(0,.396,-.031,w+.159,.083,.397,silver,1)
       B(0,4.439,.018,w+.073,.792,.246,steel,1)
       B(0,4.047,-.296,w+.113,.089,.479,ivory,7)
       const n=ceil(w/1.925)
       for(let j=0;j<n;j++){
         const X=(j/n-.5)*w
         B(X,2.217,0,.121,3.867,.264,ash,1)
         B(X,2.219,-.159,.041,3.78,.066,ivory,1)
         P(X+w/n*.5,2.211,.036,w/n-.062,3.688,glass,9)
       }
       B(0,3.434,.016,w,.076,.128,steel,1)
       B(0,3.716,-.201,w,.231,.111,palest,15)
       if(n>3)for(let j=0;j<n;j+=3){
         const X=(j/n-.5)*w+.123
         for(let i=0;i<5;i++)B(X+.039*i,2.09,-.232+sin(i*2.447)*.048,.063,3.304,.143,eggshell,18,.412*i)
       }
     }))
     B(carX,2.176,-8.849,4.768,4.442,1.682,stoneBlue,1)
     lift(t,carX,0,-7.987,0,'tower',silver)
     B(-7.074,2.229,-9.157,8.688,4.52,.701,oak,3)
     B(8.143,2.232,-8.645,.826,4.471,7.888,ochre,3)
     B(8.143,2.232,-1.245,.826,4.471,2.672,ochre,3)
     B(8.143,3.808,-3.67,.826,1.292,2.059,ochre,3)
     B(1.227,2.218,6.815,7.023,4.461,.873,stoneBlue,18)
     B(-7.939,2.239,7.912,7.423,4.48,.956,fawn,3)
     for(let [x,z,w,d]of [[1.711,-4.47,10.651,15.287],[-7.571,7.935,7.349,30.053]]){
       B(x,4.288,z,w,.263,d,palest,5)
       tray(t,x,4.117,z,w-.647,d-.741,warm,8,.059)
     }
     for(let j=0;j<13;j++){
       const z=-11.883+j*2.779
       for(let i=0;i<6;i++){
         const x=-10.469+4.029*i
         light(t,x,4.139,z,.053,ivory)
       }
     }
     for(let [a,b,x,z]of [[-3.101,-12.912,-3.101,-3.886],[-3.101,-.718,-3.101,5.338],
       [-3.101,12.256,-3.101,14.773],[-11.738,-.592,-7.335,-.592],[-2.964,.412,2.716,.412],
       [6.453,.412,8.158,.412],[9.074,6.115,18.516,6.115]]){
       edge(a,b,x,z,w=>{
         stiles(t,0,.053,0,w,4.12,0,ceil(w/1.766),ochre)
         for(let n=0;n<5;n++)B(0,.98+.031*n,.094,w,.016,.021,palest,1)
       })
     }
     // Corridor artwork is original. The stone and brass frames
     // sit several centimeters off the partition face.
     framed(t,'marina',7.697,1.767,-1.223,1.897,1.469,-H,13,bronze)
     framed(t,'river',7.689,1.763,-5.892,1.803,1.433,-H,13,bronze)
     framed(t,'steel',-8.754,1.739,-8.682,2.727,1.483,0,13,coal)
     framed(t,'river',-6.513,1.801,8.533,2.711,1.644,0,13,bronze)
     B(-7.345,.411,7.331,6.687,.711,.211,steel,1)
     B(1.307,.429,14.81,2.029,.765,1.111,eggshell,16)
     B(1.312,.806,14.81,2.129,.093,1.18,brass,1)
     image('tower',-7.643,1.865,7.424,3.811,.609,PI,14)
     B(1.912,.428,18.718,13.399,.861,1.056,sand,16)
     B(1.915,.097,18.718,13.391,.103,1.141,ivory,8)
     for(let j=0;j<=56;j++){
       const x=-4.712+j*.236
       B(x,2.481,18.737,.047,3.416,.072,brass,1)
       if(j%2===0)B(x,2.531,18.741,.024,3.451,.109,silver,1)
     }
     B(1.923,2.364,18.712,13.309,3.106,.031,palest,9)
     for(let s of S){
       B(1.911,.441,18.714+s*.794,12.931,.137,.578,leather,18)
       B(1.911,.772,18.71+s*.56,12.761,.581,.158,leather,18)
     }
   })
 }
 function chair(t,x,z,a,c=fawn){
   const {G,B,R,band,profile}=t
   G(x,0,z,a,()=>{
     for(let r of S)for(let s of S)R(.197*r,.01,.182*s,.142*r,.426,.132*s,.021,bronze,1,5)
     profile(0,.398,0,.29,.105,.273,c,18,10,1)
     band(0,.469,0,.268,.362,c,18,9,1.659,4.625)
     band(0,.813,0,.271,.036,ochre,3,8,1.67,4.614)
     for(let s of S)R(s*.241,.411,-.087,s*.241,.819,-.087,.015,brass,1,5)
   })
 }
 function cafeTable(t,x,z,a=0,d=1.074){
   const {G,B,R,O,profile}=t
   G(x,0,z,a,()=>{
     R(0,.038,0,0,.722,0,.081,0x765435,1,8)
     R(0,.021,0,0,.045,0,.302,sepia,1,12)
     B(0,.754,0,d,.074,.886,eggshell,16)
     B(0,.712,0,d-.086,.016,.831,brass,1)
     profile(.272,.797,.02,.089,.223,.091,0x78906c,9,8,2)
     for(let i=0;i<3;i++)R(.271,.983,.019,.268+.103*cos(i*2.03),1.197+.064*i,.034*i,.011,moss,0,5)
     for(let i=0;i<3;i++)O(.268+.103*cos(i*2.03),1.193+.064*i,.037*i,.046,.069,.061,i===0?sun:marble,0,0,0,.368*i,6)
     R(-.223,.795,-.135,-.223,.811,-.135,.122,marble,5,10)
     profile(-.226,.823,-.139,.066,.096,.068,eggshell,5,8,1)
     R(-.223,.911,-.141,-.223,.919,-.141,.049,auburn,0,8)
   })
 }
 function pendent(t,x,z,h=2.239,r=.158,glass=false){
   const {O,R,profile}=t
   R(x,h,z,x,4.417,z,.014,bronze,1,6)
   if(glass){
     O(x,h,z,r,r,r,ivory,8,0,0,0,10)
     R(x,h+r*.87,z,x,h+r+.062,z,.052,brass,1,8)
   }else{
     profile(x,h,z,r,.357,r,0x8b6548,1,12,5)
     R(x,h-.014,z,x,h+.01,z,r*.769,ivory,8,12)
   }
 }
 function diningRoom(t){
   const {B,G,R,band,profile}=t
   G(0,club,0,0,()=>{
     B(-.427,.251,24.329,15.047,.493,.692,sand,18)
     B(-.416,.723,24.638,15.069,.866,.183,cream,18)
     for(let j=0;j<48;j++)B(-7.863+j*.318,.759,24.527,.023,.701,.051,stone,18)
     for(let x of tableX){
       cafeTable(t,x,23.495)
       chair(t,x,22.726,0,x<0?palest:0xd6bba2)
       pendent(t,x,23.49,2.301,.284)
     }
     for(let x of [8.649,11.303])for(let z of [9.515,12.319,15.123]){
       cafeTable(t,x,z,H)
       for(let s of S)chair(t,x+s*.697,z,-H*s,stone)
       pendent(t,x,z,2.133,.124,true)
     }
     for(let z of cubicles){
       B(12.933,.289,z,5.817,.438,.803,palest,16)
       B(12.933,.121,z,5.733,.119,.863,ivory,8)
       B(12.929,.866,z,5.819,.873,.147,cream,16)
       B(12.936,1.312,z,5.754,.047,.214,brass,1)
       for(let i of S){
         B(12.925,.459,z+i*.302,5.558,.089,.468,auburn,18)
         B(12.924,.761,z+i*.127,5.576,.626,.101,leather,18)
         B(12.928,.783,z+i*1.088,4.861,.059,.549,ivory,16)
         for(let j of S)R(12.93+j*1.81,.094,z+i*1.097,12.93+j*1.81,.77,z+i*1.097,.056,char,1,6)
       }
       for(let i=-3;i<=3;i++)B(12.931+i*.877,2.727,z,.031,2.901,.093,brass,1)
       B(12.929,2.633,z,5.678,2.589,.036,glass,9)
       for(let s of S)pendent(t,12.941+s*1.213,z+.952,2.094,.25)
     }
     for(let s of S){
       B(-7.89,.339,17.127+s*1.612,3.461,.464,.917,s===-1?denim:sand,18)
       B(-7.89,.778,17.127+s*1.962,3.491,.777,.211,s===-1?denim:sand,18)
     }
     profile(-7.891,.019,17.147,.976,.443,.572,eggshell,16,13,4)
     profile(-7.891,.441,17.147,1.076,.051,.632,ochre,3,13,1)
   })
 }
 function coffeeBar(t){
   const {B,G,R,profile,hoop,band,image}=t
   const [x,z]=bar
   G(x,club,z,0,()=>{
     B(0,.981,-3.645,6.361,1.826,.306,char,1)
     B(0,3.948,-.581,8.961,.337,5.747,oak,3)
     B(0,3.722,-.446,8.916,.191,5.589,brass,1)
     tray(t,0,3.601,-.492,8.592,5.481,ivory,8,.036)
     B(0,.511,1.679,7.898,.89,.868,palest,16)
     B(0,.995,1.674,7.948,.098,.914,brass,1)
     B(0,.108,1.69,7.791,.094,.911,warm,8)
     for(let s of S){
       B(3.957*s,.536,-.233,.862,1.017,3.177,eggshell,16)
       B(3.846*s,1.019,-.187,.833,.089,3.267,stone,16)
       B(3.957*s,.084,-.287,.88,.091,3.198,warm,8)
       R(s*3.566,.989,1.276,s*3.566,1.061,1.276,.777,eggshell,16,9)
       for(let j=0;j<3;j++)pendent(t,s*3.681,-1.43+j*1.161,2.991,.166,true)
     }
     for(let j=0;j<8;j++)pendent(t,(j-3.5)*.873,1.867,2.934,.191,true)
     for(let j=-2;j<=2;j++)B(j*1.257,2.09,-3.274,.048,2.591,.073,brass,1)
     for(let i=0;i<4;i++){
       const h=1.131+i*.598
       B(0,h,-3.043,5.444,.061,.586,bronze,1)
       B(0,h-.037,-2.981,5.337,.031,.408,ivory,8)
       for(let j=0;j<14;j++){
         const X=(j-6.5)*.38,q=(i+j*3)%5
         profile(X,h+.041,-3.049,.099,.231+.039*q,.099,[leather,moss,black,denim,oak][q],0,7,q%2?2:1)
         B(X,h+.149,-2.948,.143,.095,.012,q%2?cream:eggshell,0)
       }
     }
     B(-1.953,1.313,1.573,1.371,.581,.653,char,1)
     B(-1.961,1.452,1.922,1.323,.168,.108,silver,1)
     for(let i=-1;i<=1;i++)B(-1.957+i*.38,1.271,1.934,.257,.067,.136,ash,1)
     monitor(t,2.864,1.053,1.557,PI,.432)
     image('cafe',.921,.553,2.125,2.208,.511,0,14)
   })
 }
 function meeting(t){
   const {G,B,P,R,profile}=t
   G(0,club,0,0,()=>{
     B(-6.386,.721,-5.188,5.743,.117,1.181,oak,3)
     for(let s of S)B(-6.383+1.808*s,.368,-5.199,.419,.719,.937,ochre,3)
     for(let j=-2;j<=2;j++){
       chair(t,-6.392+j*.917,-6.057,0,leather)
       pendent(t,-6.399+j*.973,-5.175,2.712,.177,true)
     }
     B(-6.707,.254,-2.436,4.961,.464,1.071,denim,18)
     B(-6.707,.792,-2.011,4.967,.771,.201,baltic,18)
     for(let j=-2;j<=2;j++)B(-6.692+j*.93,.479,-2.532,.889,.137,.784,denim,18)
     B(-7.89,.755,3.939,3.732,.105,1.31,stone,16)
     B(-7.924,.357,3.938,3.134,.722,.522,brass,1)
     for(let j=-1;j<=1;j++)for(let s of S)chair(t,-7.912+1.085*j,3.951+s*.929,s<0?0:PI,baltic)
     B(-4.052,.746,2.704,.767,1.334,5.269,oak,3)
     B(-4.056,1.472,2.703,.791,.111,5.211,ivory,16)
     B(-8.373,.319,11.131,5.391,.614,1.028,sand,18)
     B(-8.437,.726,10.742,5.457,.773,.337,ivory,18)
     B(-8.418,.311,12.183,3.612,.421,.566,oak,3)
     for(let x of [-9.666,-7.184])profile(x,.526,12.123,.127,.238,.127,silverBlue,1,9,2)
   })
 }
 function northFace(q){
 const {edge,group,box,rod,art,display,far,near,rack,m,white}=q
 // Midtown Financial at 43rd. One uninterrupted lower LED field bends
 // around the chamfer. Approx 94 x 80 ft below a 169 x 18 ft narrow blade.
 const corner=[[26.42,-13.015],[26.42,-27.525],[22.48,-31.465],[13.937,-31.465]]
 let run=0
 for(let j=0;j<3;j++)edge(corner[j],corner[j+1],w=>{
   box(0,19.208,-.483,w+.092,24.637,.864,coal)
   art(0,19.205,0,w,24.384,13,5,run/28.63,(run+w)/28.63)
   run+=w
   if(!far){
     for(const t of S)box(0,19.205+t*12.246,.036,w+.047,.092,.162,alum)
     box(0,6.229,-.104,w+.01,1.263,.616,steel)
     if(!near)art(0,6.227,.224,w-.081,1.113,28,2)
     if(near)for(let i=0;i<w-.236;i+=1.948)box(i-w*.5+.122,31.672,-.593,.136,.265,1.389,alum)
   }
 })
 group(24.45,0,-29.495,PI*.75,()=>{
   // The blade is separated from the lower field by a visible bay of
   // glazing and structural steel. Keep the truss continuous through it.
   display(0,65.482,.156,5.54,51.522,72,5,.117)
   box(0,65.39,-1.63,5.554,52.03,2.68,steel)
   box(0,35.581,-2.276,5.512,7.477,1.043,coal)
   for(let j=0;j<2;j++){
     box(0,33.647+j*3.751,-1.69,5.319,3.448,.116,m[3])
     box(0,31.871+j*3.751,-1.419,5.73,.206,.803,alum)
   }
   if(!far){
     for(let s of S){
       group(s*2.938,0,-1.497,s*PI*.5,()=>{
         rack(3.27,31.64,91.126,-.082)
         box(1.532*s,65.349,.136,.067,51.942,.075,white)
       })
     }
     for(let i=-2;i<=2;i++)box(i*1.326,35.682,-1.52,.08,7.636,.125,steel)
     for(let i=0;i<14;i++){
       const y=31.823+4.339*i
       box(0,y,-4.249,5.292,.153,3.737,steel)
       if(near)for(let s of S)rod(s*2.47,y,-2.847,s*2.47,y-2.11,-6.12,.093,alum,5)
     }
   }
 })
 group(1.47,0,-30.51,PI,()=>{
   display(0,16.07,1.17,24.36,10.25,19,1)
   display(0,8.61,1.16,24.38,2.88,28,2)
   if(!far)for(let j=-3;j<=3;j++)box(j*3.32,9.53,.84,.14,6.67,.61,alum)
 })
 }
 function skyline(q){
   const {near,far,box,tower,group,rod,curtain,roof,edge,around,white}=q
   function stack(x,z,w,d,y,Y,n,style,bay){
     if(!near)return tower(x,z,w,d,y,Y,n,style,bay)
     const path=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
     around(path,(u,j)=>{
       const cols=max(2,round(u/bay))
       if(j===0||j===1||style===2&&j===2){
         curtain(u,y,club-.109,cols,8,style)
         curtain(u,clubCap-.083,Y,cols,n-9,style)
         if(j===1&&style===0)q.group(8.272,0,0,0,()=>curtain(17.06,club-.109,clubCap-.083,7,1,style,.156))
       }else curtain(u,y,Y,cols,n,style)
     })
     roof(path,Y,steel)
   }
   stack(-5.31,-13.28,37.66,33.71,32.13,148.16,24,0,2.84)
   stack(-2.26,14.06,24.76,23.56,32.27,140.04,22,2,2.77)
   for(let j=0;j<bow.length-1;j++)edge(bow[j],bow[j+1],w=>{
     const cols=max(2,round(w/1.74))
     if(!near||j>4)curtain(w,32.19,148.1,cols,24,3)
     else{
       curtain(w,32.19,club-.139,cols,8,3)
       curtain(w,clubCap-.101,148.1,cols,15,3)
       if(j===4)q.group(w*.252,0,0,0,()=>curtain(w*.495,club-.139,clubCap-.101,2,1,3))
     }
     box(w/2,90.17,.08,.22,115.9,.31,alum)
   })
 roof([...bow,[9.86,-29.89]],148.17,steel)
 box(-1.56,144.07,11.13,22.82,8.15,26.34,steel)
 box(-5.41,150.13,-7.85,25.14,4.06,29.41,0x45505b)
 group(10.24,0,17.81,.399,()=>{
   for(let j=0;j<10;j++){
     box(-.49*j,149.14+j*1.94,0,14.-j*.96,2.01,7.36,0x235787)
     if(!far)box(-.49*j,149.8+j*1.94,3.73,14.-j*.96,.093,.12,white)
   }
   rod(-4.93,151,0,-4.93,201,0,.136,alum,6)
 })
}
 function podium(q){
   const {near,far,around,box,roof,curtain,surface,glass}=q
   around(house,(w,i)=>{
     if(i===3){
       if(near){
         box(0,15.932,.043,w,.486,.547,steel)
         for(let j=0;j<3;j++){
           const X=-w/2+3.934+j*7.731
           for(let s of S)box(X+s*1.769,17.146,.191,.419,5.371,.403,steel,0,0,s*.706)
         }
         box(w*.5-1.969,7.563,-.171,3.92,15.242,.523,0x9a6754)
         for(let y of [8.176,12.711])surface(w*.5-1.867,y,.133,2.121,3.142,glass)
       }else{
         curtain(w,0,14.931,10,6,3,.126)
         box(0,15.172,-.044,w,.476,.369,steel)
       }
       curtain(w,16.032,32.23,11,4,3,.039)
       return
     }
     if(i===2){
       surface(0,16.122,0,w,32.262,steel)
       return
     }
     if(i===0){
       if(!near)surface(0,2.776,0,w,5.777,glass)
       curtain(w,5.427,32.304,7,6,2,.039)
       return
     }
     if(i===7&&near){
       box(0,18.942,-.053,w,26.247,.127,slate)
       surface(6.916,3.037,.029,w-13.827,6.193,ash)
       curtain(w,6.27,32.23,13,6,2,.082)
       return
     }
     if(!near||i>7||i<2){
       surface(0,2.948,.013,w,6.14,i>7?char:glass)
     }
     if(i===6||i===5||i===4){
       box(0,19.147,-.048,w,25.923,.119,slate)
       if(i===5)curtain(w,6.415,32.269,6,4,3,.072)
     }else if(w>6)curtain(w,5.903,32.228,max(2,round(w/3.1)),5,0,.042)
     else surface(0,19.04,.015,w,26.294,ash)
   })
   roof(house,32.266,steel)
   drum(q)
 }
 function phone(t){
   const {G,B,R,P,edge,image,trim}=t
   const start=[26.42,-13.015],end=[26.42,-27.525],fold=[22.48,-31.465],last=[13.937,-31.465]
   for(let [a,b,key]of [[start,end,'mobile'],[end,fold,'brand'],[fold,last,'school']])edge(...a,...b,w=>{
     image(key,0,6.234,.22,w-.076,1.11,0,key==='school'?12:22)
   })
   G(25.081,0,-19.87,H,()=>{
     B(0,2.733,-4.121,13.467,5.717,.176,eggshell,5)
     for(let s of S)B(6.774*s,2.839,-2.05,.155,5.816,4.279,stone,2)
     B(0,.063,-2.082,13.458,.099,4.262,ash,1)
     B(0,5.417,-1.598,13.428,.138,5.233,eggshell,8)
     for(let j=0;j<6;j++){
       const x=(j-2.5)*2.204
       stiles(t,x,.094,.017,2.177,3.619,0,j===2?2:1,steel)
       if(j===2){
         for(let s of S)B(x+s*.111,1.471,.138,.046,.812,.066,alum,1)
       }else{
         B(x,.531,-.913,1.616,.892,.602,dove,5)
         B(x,1.021,-.917,1.718,.071,.681,ochre,3)
         for(let j=0;j<4;j++){
           const X=x+(j-1.5)*.406
           G(X,1.214,-.844,0,()=>{
             B(0,0,0,.131,.282,.023,char,1,0,-.28)
             B(0,.01,.017,.121,.236,.016,[sky,plum,orange,pink][j],7,0,-.28)
             B(0,-.107,.034,.089,.049,.09,silver,1)
           })
         }
       }
       B(x-1.08,2.522,.174,.104,5.216,.167,steel,1)
       if(j%2===0)image('brand',x,2.296,-3.962,2.06,.611)
       else framed(t,'triad',x,2.264,-3.961,2.296,1.786,0,22,iron,.041)
     }
     B(0,4.47,.537,13.354,1.461,1.384,char,1)
     for(let j=-1;j<=1;j++)image(j===0?'brand':'mobile',j*4.398,4.512,1.241,4.281,1.208,0,22)
     B(0,5.383,.327,13.427,.174,1.661,ash,1)
     B(0,3.72,.553,13.421,.106,1.398,ivory,8)
     for(let j=0;j<4;j++)B(-6.604+j*4.4,4.44,1.287,.072,1.439,.112,ash,1)
   })
   edge(21.977,-12.897,25.077,-12.901,w=>{
     B(0,2.807,-.204,w,5.898,.439,clay,2)
     image('brand',0,4.489,.031,w-.048,1.079)
   })
 }
 function street42(t){
   const {G,B,R,edge,image,trim,P}=t
   edge(-14.761,26.714,3.199,26.745,w=>{
     B(0,2.471,-3.618,w,5.641,.237,steel,1)
     B(0,4.419,-1.319,w,2.112,4.674,iron,1)
     B(0,.016,-1.709,w,.088,3.716,stoneBlue,1)
     for(let s of S)B(s*(w/2-.198),2.612,-1.713,.347,5.589,3.877,clay,2)
     for(let j=0;j<4;j++){
       const X=(j-1.5)*4.281
       B(X,5.103,.921,4.243,.707,.196,char,1)
       for(let s of S){
         B(X+.859*s,4.964,1.046,1.256,.032,.063,ash,1)
         B(X+2.097*s,1.834,.044,.179,3.826,.306,ash,1)
       }
       B(X,3.952,.961,4.215,1.406,.213,0x101720)
       B(X,3.414,1.084,4.192,.039,.029,white,8)
       if(j===0||j===3){
         image(j===0?'bullet':'shoe',X,3.931,1.087,3.778,.681,0,j===0?12:11)
         framed(t,j===0?'marina':'triad',X,1.78,-3.389,3.019,2.364,0,13,silver)
         B(X,.512,-1.126,3.211,.938,.588,oak,3)
         stiles(t,X,.086,.024,3.968,3.178,0,2,steel)
         for(let n=0;n<4;n++)B(X+(n-1.5)*.729,1.187,-1.175,.489,.357,.031,j===0?ash:stone,1)
       }else{
         for(let n=0;n<3;n++){
           const x=X+(n-1)*1.261
           stiles(t,x,.156,.058,1.233,2.984,0,1,silver)
           B(x,1.039,.211,1.144,.057,.068,silver,1)
           B(x,2.817,.142,1.114,.296,.056,coal,1)
           image('bullet',x,2.831,.183,.977,.21,0,12)
           B(x,.177,.132,1.196,.103,.234,ash,1)
           B(x+.428,1.241,.212,.051,.791,.066,alum,1)
           B(x,1.944,-3.405,1.249,.191,.091,n%2?blue:denim,7)
         }
         B(X,2.899,-2.443,3.962,.085,.827,white,8)
         for(let l=0;l<7;l++)B(X,.173+l*.136,-1.321-l*.311,3.664,.141,.318,slate,1)
         for(let s of S)R(X+1.68*s,1.109,-.921,X+1.68*s,2.023,-3.488,.035,silver,1,7)
       }
     }
     B(0,3.948,1.106,8.351,1.157,.172,coal)
     B(0,4.421,1.209,8.286,.062,.038,ivory,8)
     image('subway',2.007,3.922,1.216,3.877,.686,0,12)
     image('lines',-2.104,3.905,1.216,3.923,.653)
   })
   edge(7.926,-30.623,-20.289,-30.689,w=>{
     for(let j=-2;j<=2;j++){
       const X=w*j/5
       B(X,2.953,.073,5.473,5.996,.172,char,2)
       for(let i=0;i<28;i++)B(X,.218+i*.136,.168,4.593,.065,.126,ash,1)
       for(let s of S)B(X+s*2.548,2.84,.167,.344,5.839,.369,ochre,2)
       B(X,4.341,.221,4.522,.344,.211,steel,1)
       B(X,4.381,.36,2.966,.071,.131,eggshell,7)
       B(X,5.269,.228,4.486,1.146,.184,stoneBlue,1)
       for(let i=0;i<8;i++)B(X,4.813+i*.122,.33,4.383,.061,.079,ash,1)
       if(abs(j)<2)image('logo',X,4.121,.318,1.811,.304,0,12)
     }
   })
 }
 function build(k,b,lod,q){
   k.phases(function threeLow(){podium(q)},
     function towerFaces(){skyline(q)},
     function midtownMoney(){northFace(q)})
   if(!q.near)return
   signs(k,()=>{
     const zone=window.BroadwayMeshes(k,0,{cards,width:W,height:D,material:surface,windows:()=>null})
     const wall=zone(0),lobby=zone(1),school=zone(2),floor=zone(3),shops=zone(4)
     k.phases(function chaseDrum(){rotunda(wall)},
       function footwearWest(){shopArc(shops,0,4)},function footwearEast(){shopArc(shops,4,10)},
       function phoneHall(){phone(wall)},function northWrap(){street42(wall)},
       function doors(){portals(wall)},function hallEntry(){hall(lobby)},
       function universityWest(){university(school)},function newStair(){ribbonStairs(school)},
       function officeRibbon(){skyLevel(floor)},function clubDining(){diningRoom(floor)},
       function brassBar(){coffeeBar(floor)},function conference(){meeting(floor)})
   })
 }
 // Staff behind the two lobby desks. Several booths and the side
 // tables remain open to retain the view along the windows.
 for(let s of S)actor(9.584,axisZ+s*2.837,lobby,H,0,'desk')
 actor(15.267,-15.478,univ,PI,0,'desk')
 actor(16.817,-17.231,transfer,-H,0,'desk')
 actor(5.359,10.635,club,H,0,'desk')
 actor(3.996,11.77,club,0,0,'desk')
 for(let j of [0,2,3,5]){
   const x=tableX[j]
   actor(x,22.709,club,.013)
   if(j!==3)actor(x,24.169,club,PI,.496)
 }
 for(let x of [8.649,11.303])for(let z of [9.515,12.319,15.123]){
   if(x<10&&z>14||x>10&&z<10)continue
   actor(x-.701,z,club,H)
   if(x>10||z>11)actor(x+.702,z,club,-H)
 }
 for(let z of cubicles)for(let x of [11.282,14.348]){
   const s=x>13?1:-1
   actor(x,z+.333*s,club,s>0?0:PI,.491)
 }
 actor(-7.93,3.023,club,0)
 actor(-8.996,4.873,club,PI)
 actor(-6.843,4.873,club,PI)
 actor(-7.524,-6.051,club,0)
 actor(-5.506,-6.051,club,0)
 actor(-8.361,15.689,club,0,.53)
 actor(-7.28,18.562,club,PI,.53)
 actor(-8.604,11.384,club,0,.609)
 route(9,lobby,[22.053,-2.55],[18.104,-2.55],[14.287,-2.58],[13.643,-5.571],[8.008,-5.587],[5.92,-6.242])
 route(9,lobby,[21.936,1.57],[17.937,1.57],[14.716,2.276],[13.111,4.626],[8.316,4.634],[6.217,4.692])
 route(11,lobby,[14.717,4.979],[15.118,2.454],[15.132,-3.618],[14.991,-6.509])
 route(14,univ,[14.172,-30.962],[14.172,-27.649],[15.38,-25.684],[16.302,-21.567],[16.283,-18.284])
 route(12,transfer,[17.717,-23.313],[17.788,-18.491],[17.43,-16.892])
 route(12,club,[4.677,-5.863],[4.689,2.34],[6.934,3.411],[7.12,7.622],[7.088,13.221],[7.119,15.681])
 route(15,club,[-8.417,20.749],[-.664,20.667],[8.352,20.611],[10.868,20.431])
 route(19,club,[9.861,-10.772],[16.818,-10.762],[17.828,-8.623],[18.105,1.964],[17.613,5.077])
 route(15,club,[9.191,7.695],[14.422,7.721],[16.329,8.535],[15.419,14.333],[13.216,16.511])
 route(18,club,[4.732,4.039],[-.986,4.281],[-2.561,5.47],[-3.161,5.906],[-3.274,9.302],[-5.264,9.533])
 function install(){
   window.ThreeCorner={site,build,visitors}
   if(window.Landmarks?.threeTimes)Object.assign(window.Landmarks.threeTimes,site)
 }
 install()
})()
