// The Knickerbocker • 6 Times Square. See research/knickerbocker.md.
// X runs east along 42nd Street. The Broadway line changes by 8.87 m
// over the southbound run of the hotel. Y is relative to the parcel.
// The hotel, JD and Skechers each meet a different pavement level.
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
 const axis=.062746573139162,cityX=-869.209073923,cityZ=-3741.619634673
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

 const street=-.911,lobby=-.286,shopTop=5.111,dining=14.071,suite=38.82,cloud=57.558,boot=-.129
 const mast=0x566f6c,copper=0x668d86,pale=0x9baea1,linen=0xd8c8ae,taupe=0x897364,
   silk=0xefdbba,rust=0x803620,moss=0x315f24,ivy=0x3a6a29,sage=0x8d9945
 const bway=8.87/29.7,west=z=>-19.39+bway*z
 const main=[[-28.26,-29.7],[-19.39,0],[28.27,0],[28.27,-29.7]]
 const bay=56.53/15,door=bay*3+.005,jdDoor=.005-6*bay,jdZ=-24.75,soleZ=-4.95
 const carX=11.261,carZ=-13.488,viewX=-20.369,viewZ=-24.133
 const terrace=[[-24.139,-26.214],[-17.714,-26.214],[-17.714,-22.767],
   [15.749,-22.767],[15.749,-26.214],[24.636,-26.214],[24.636,-22.767],
   [27.618,-22.767],[27.618,-17.354],[25.154,-17.354],[25.154,-1.121],
   [15.435,-1.121],[15.435,-5.867],[-5.978,-5.867],[-5.978,-.654],
   [-13.718,-.654],[-15.187,-5.442],[-17.469,-4.797],[-18.744,-8.881],
   [-16.419,-9.591],[-20.249,-22.767],[-23.164,-22.767]]
 const staff=[],walks=[],stops=[[1,lobby,'Hotel lobby'],[4,dining,'Steak IV'],[11,suite,'Corner suite'],[17,cloud,'St. Cloud']]
 const northGrade=z=>street+(lobby-street)*clamp((z+21.22)/5.73)
 const retailGrade=z=>street+.458*clamp((z+18.07)/6.253)
 // The walkable survey edge is set back from the real Broadway line
 // by 2.2 to 3.3 m and from 42nd by about a metre. Join the actual
 // storefront to that edge; interpolating with the street underlay
 // would put a 19 cm false curb directly in front of both shops.
 const wing=z=>3.388+.03764*z
 const approach=z=>max(-.995,z< -7.883?-.36+.05127*(z+7.883):z< -3.612?-.36+.05697*(z+7.883):-.1167+.02544*(z+3.612))
 function westGrade(z,d){
   const blend=clamp(1.74-abs(z-soleZ))+clamp(1.74-abs(z-jdZ))
   const y=approach(z)+.017,u=z< -14?street:boot
   return y+blend*(u-y+.008)*clamp(1-(d-.105)/1.76)
 }
 const northWalk=x=>street+.006+max(0,x-23.266)*.062
 const liftRise=shopTop-street,steps=33,pitch=.325,speed=.768,span=pitch*steps
 const flights=[]
 function addFlight(x,z,X,Z,h,H,n,center,wing,kind){
   const L=hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,w=center+wing*2
   const belt=(center+wing)*.5
   flights.push({x,z,X,Z,u,v,a:atan2(u,v),h,H,L,w,n,center,belt,wing,kind,
     local:(a,b)=>[(a-x)*v-(b-z)*u,(a-x)*u+(b-z)*v],
     at:(a,b)=>[x+a*v+b*u,z-a*u+b*v],
     grade:d=>h+(H-h)*clamp(d/L)})
 }
 addFlight(-16.338,-21.369,-16.338+span,-21.369,street,shopTop,steps,1.976,1.517,3)
 const beltAt=(d,t)=>abs(abs(d)-t.belt)<(t.wing*.5-.223)
 const stairAt=(d,t)=>abs(d)<t.center*.5-.227
 const limits=Array.from({length:6},()=>[])
 const block=(q,x,z,w,d,margin=.192)=>limits[q].push([x-w*.5-margin,z-d*.5-margin,x+w*.5+margin,z+d*.5+margin])
 const aisleClear=(q,x,z)=>!limits[q].some(r=>on(x,z,r))
 const actor=(x,z,y,a=0,h=.47,role='diner')=>staff.push([x,z,y,a,h,role])
 const route=(g,y,...p)=>walks.push([p,g,y,1.07])
 // Keep the floor opening and the actual swept belt at the same limits.
 for(let n of [0,1])block(n,-10.976,-21.369,10.715,5.121,.214)
 for(let s of S){
   block(4,-5.861,-8.378+s*1.311,1.259,.106,.123)
   block(4,5.621+s*1.353,-16.573,.103,1.328,.146)
   block(0,door+s*1.228,-29.117,.099,1.263,.127)
   block(0,jdDoor+s*1.306,-29.108,.107,1.277,.127)
 }
 for(let n of [0,3,4])block(n,11.235,-13.488,2.962,2.944,.214)
 function rideAt(x,z,eye,tol=.4){
   if(!between(x,z,-16.767,-24.341,-5.188,-18.441))return
   const t=flights[0],u=t.z-z,d=x-t.x
   if(d<-.411||d>t.L+.411||abs(u)>t.w*.5+tol||abs(t.grade(d)-eye+1.655)>1.51)return
   return [u,d,t]
 }
 function onDeck(x,z){
   if(!CityGeo.contains(terrace,x,z))return false
   // Limit movement at every parapet, including both skew corners.
   for(let j=terrace.length-1,i=0;i<terrace.length;j=i++){
     const [a,b]=terrace[i],[u,v]=terrace[j]
     const w=u-a,d=v-b,t=clamp(((x-a)*w+(z-b)*d)/(w*w+d*d))
     if((x-a-t*w)**2+(z-b-t*d)**2<.128)return false
   }
   if(between(x,z,9.682,-17.217,25.278,-10.401))return false
   if(between(x,z,-13.531,-17.619,25.346,-16.693)&&abs(x-5.621)>1.236)return false
   if(between(x,z,-6.856,-11.491,-6.023,-5.526)&&abs(z+8.378)>1.143)return false
   if(between(x,z,-13.453,-17.238,-9.348,-10.548))return false
   if(between(x,z,-9.677,-11.622,-2.224,-10.728)&&abs(x+5.723)>1.232)return false
   if(between(x,z,-2.927,-17.261,-2.224,-11.246))return false
   if(between(x,z,-2.561,-17.274,2.917,-11.411))return false
   if(between(x,z,15.107,-10.689,15.994,-5.693)&&abs(z+8.442)>1.126)return false
   if(between(x,z,-.522,-8.146,12.866,-5.69))return false
   return aisleClear(4,x,z)
 }
 function car(x,z){
   return inside(x,z,carX,-13.488,1.109,1.202)||
     inside(x,z,9.829,-13.488,.687,.976)
 }
 function groundBlock(x,z){
   const d=x-west(z)
   if(x>28.579||z< -30.38||d<-.522||z>30.02)return false
   if(z>0)return between(x,z,12.882,-.294,28.465,11.103)||between(x,z,22.783,10.74,28.502,29.942)
   if(z< -28.977){
     if(z< -29.996)return false
     return abs(x-door)>1.127&&abs(x-jdDoor)>1.243
   }
   if(d<.725)return d>=-.219&&abs(z-jdZ)>1.169&&abs(z-soleZ)>1.116
   if(z< -11.064&&x<5.344)return z> -11.639||x>5.288||!aisleClear(0,x,z)
   if(x< -2.15&&z> -10.972)return z< -10.416||z>-.62||x> -2.697||!aisleClear(2,x,z)
   if(car(x,z))return false
   if(x<6.022||x>20.271||z> -8.611)return true
   if(z> -20.056&&z< -15.093&&x>9.615)return true
   if(z>= -15.093&&x>9.561&&x<13.317&&z< -11.427)return true
   return !aisleClear(0,x,z)
 }
 const place={label:'The Knickerbocker',ignoreBins:['1022579'],nearRange:139,midRange:463,
   walk(x,z,eye){
     if(!between(x,z,-31.389,-30.851,29.212,.908))return null
     if(eye>44)return x> -25.021&&z> -27.183&&z<.196?cloud:null
     if(eye>32)return x>west(z)-.1&&z> -29.821&&z< -7.522?suite:null
     if(eye>11.638)return x>west(z)-.1&&z> -29.821&&z< -7.522?dining:null
     const flight=rideAt(x,z,eye)
     if(flight)return flight[2].grade(flight[1])
     if(eye>4.051)return z> -29.866&&x>west(z)-.08&&z<.167?shopTop:null
     if(z< -29.711)return x> -30.536&&x<27.952?northWalk(x)-.072*clamp((-z-29.711)/1.074):null
     if(x<west(z)-.121){
       const d=west(z)-x
       return d<wing(z)&&z<0?westGrade(z,d):null
     }
     if(x<5.548)return z> -11.116?boot:retailGrade(z)
     if(x<20.694&&z< -8.211)return northGrade(z)
     return null
   },
   block(x,z,eye){
     if(!between(x,z,-31,-31,29.237,30.291))return false
     if(eye>44)return !(car(x,z)||onDeck(x,z))
     if(eye>32){
       if(car(x,z))return false
       if(between(x,z,-16.761,-14.869,9.686,-11.981))return !aisleClear(5,x,z)
       if(z> -15.499&&z<= -14.869&&abs(x+12.211)<1.028)return false
       return !(x>west(z)+.819&&between(x,z,-27.298,-28.878,-9.612,-15.419)&&aisleClear(5,x,z))
     }
     if(eye>11.638)return !(car(x,z)||x>west(z)+.746&&between(x,z,-27.441,-28.884,27.105,-9.218)&&aisleClear(3,x,z))
     const flight=rideAt(x,z,eye,.198)
     if(flight){
       const [u,d,t]=flight
       return !(beltAt(u,t)||stairAt(u,t))
     }
     if(eye>4.051)return !(x>west(z)+.65&&between(x,z,-27.628,-29.046,27.483,-.772)&&aisleClear(1,x,z))
     return groundBlock(x,z)
   }
 }
 const movers=new WeakSet()
 function moving(k,Y){
   if(movers.has(k))return
   movers.add(k)
   ;(k.escalators??=[]).push(function knickBelts(x,z,eye,dt,translate){
     if(x-cityX< -19.12||x-cityX> -6.31||z-cityZ< -24.664||z-cityZ> -16.818)return false
     const [a,b]=reverse(x,z),r=rideAt(a,b,eye-Y)
     if(!r)return false
     const [u,d,t]=r
     if(!beltAt(u,t)||abs(t.grade(d)-eye+Y+1.655)>.326)return false
     const v=(u<0?1:-1)*speed*min(.12,dt)
     translate((C*t.u+SS*t.v)*v,(-SS*t.u+C*t.v)*v)
     return true
   })
 }
 let datum
 place.init=function(k,b){
   datum=k.height?.(b.x,b.z)??0
   moving(k,datum)
   this.spectators=staff
   const list=this.lifts=[]
   for(let [fromFloor,y,landingLabel]of stops)for(let [toFloor,h,name]of stops){
     if(fromFloor===toFloor)continue
     const x=carX,z=carZ
     list.push({x,z,y,fromFloor,toFloor,landingLabel,name,duration:3.61+.269*abs(toFloor-fromFloor),
       bank:'Guest lifts',building:'The Knickerbocker',r:.958,
       to:{x,z,y:h,yaw:-H,pitch:.046,fov:72}})
   }
 }
 function overlook(k,x,z,eye){
   if(!Number.isFinite(datum)||abs(eye-datum-cloud-1.655)>.51)return false
   const [u,v]=reverse(x,z)
   return hypot(u-viewX,v-viewZ)<2.338
 }
 function visitors(aisle){
   for(let [q,g,y,p]of walks)aisle('knickerbocker',q,g,y,p,.078,y+1.655)
 }
 const vis=new WeakMap()
 place.prepareView=function(group,eye,o){
   const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y
   let mask=1
   if(y<14.048&&x> -26.63&&x<39.358&&z> -65.081&&z<1.02)mask|=2
   if(y<22.643&&x> -67.106&&x<40.117&&z> -72.67&&z<21.608)mask|=4
   if(y<9.116&&x> -60.746&&x<1.163&&z> -24.352&&z<15.407)mask|=8
   if(y>2.338&&y<28.997&&x> -48.446&&x<38.464&&z> -53.11&&z<4.167)mask|=16
   if(y>25.764&&z<48.962)mask|=32
   if(y>49.181&&y<70.429&&x> -41.798&&x<42.15&&z> -37.11&&z<16.94)mask|=64
   if(y>29.783&&y<48.171&&x> -51.618&&x<21.661&&z> -58.989&&z<3.17)mask|=128
   let item=vis.get(group)
   if(!item){
     const batch=[]
     for(let m of group.children){
       const id=m.material?.userData?.cloudRoom
       if(id)batch.push([m,id])
     }
     vis.set(group,item={mask:0,batch})
   }
   if(item.mask!==mask){
     for(let [m,i]of item.batch)m.visible=!!(mask&(1<<i))
     item.mask=mask
   }
 }
 const W=1024,D=1024,cards={
   full:[0,0,W,D],knick:[0,0,704,97],jewel:[704,0,160,160],court:[864,0,160,160],
   cloud:[0,97,512,95],blue:[512,160,512,195],raspberry:[0,192,512,163],
   runner:[0,355,384,157],jazz:[384,355,296,157],pod:[680,355,344,157]
 }
 const words=[
   ['desk','THE  KNICKERBOCKER'],['entry','6    T I M E S    S Q U A R E'],['car','G U E S T   L I F T S'],['Lobby','HOTEL  LOBBY'],
   ['lift1','1'],['lift4','4'],['lift17','17'],['library','THE   LIBRARY'],
   ['cloudLogo','ST.  CLOUD'],['club','CLUB   ROOM'],['lounge','WATERFORD'],['palmer','CHARLIE   PALMER   STEAK   IV'],
   ['cafe','JAKE’S   @   THE   KNICK'],['JD','JD'],['sole','SKECHERS'],['ss','S'],
   ['game','M A R T I N I   L O U N G E'],['42nd','4 2 N D   S T'],['city','NEW  YORK  CITY'],['bdway','B R O A D W A Y'],
   ['shoes','FOOTWEAR'],['fashion','APPAREL'],['arrivals','NEW  ARRIVALS'],['here','CHECKOUT'],
   ['TS','TIMES   SQUARE'],['cue','MIDNIGHT'],['L2','02   /   LEVEL'],['lift11','11'],
   ['salon','THE   SALON'],['port','N°  6'],['cloudRoom','ROOFTOP   BAR'],['exit','E X I T']
 ]
 words.forEach(([id],i)=>cards[id]=[256*(i%4),512+64*floor(i/4),256,64])
 function signs(k,ready){
   if(k.shared.knickInk){ready();return}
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

   function jewel(){
     card('knick',()=>title('THE   KNICKERBOCKER',352,50,665,59,ivory,'Georgia'))
     card('cloud',()=>title('S T.    C L O U D',256,48,447,59,light,'Georgia','normal'))
     card('jewel',()=>{
       c.save();c.translate(80,80);c.rotate(PI/4)
       for(let a of [-1,0,1])for(let b of [-1,0,1]){
         c.strokeStyle=ivory;c.lineWidth=a||b?4:7;c.strokeRect(a*37-20,b*37-20,40,40)
       }
       c.restore()
     })
     card('court',()=>{
       disk(80,80,76,76,'#fffffa');disk(80,80,71,71,'#05060a')
       title('JD',74,78,111,98,light,'Arial','italic 900')
     })
     card('pod',(w,h)=>{
       rect(0,0,w,h,gradient(0,h,w,0,'#132336','#181626','#573531'))
       for(let i=0;i<63;i++){
         const t=TAU*i/63
         line(66+cos(t)*28,80+sin(t)*28,66+cos(t)*(i%2?37:42),80+sin(t)*(i%2?37:42),1.42,gold)
       }
       title('12',66,80,39,32,ivory,'Georgia')
       title('T I M E S   S Q U A R E',213,45,177,15,ivory)
       title('Midnight',213,77,168,38,gold,'Georgia','italic')
       title('B A L L    D R O P',213,115,122,13,light)
     })
   }
   // Two original paintings and a split-colour display. Seeded tile
   // brushes leave stable little breaks in the metallic leaf on reload.
   function painting(i){
     card(i?'blue':'raspberry',(w,h)=>{
       const r=k.rng(303024+i),palette=i?
         ['#70574c','#e6be8f','#fff4d7','#8e5652','#2c617d','#244b72','#133147']:
         ['#2f243f','#725c7b','#a17a67','#cb6952','#dba268','#e2b06f','#c7937d','#3d6a90','#342831']
       rect(0,0,w,h,gradient(0,0,w,h,...palette))
       for(let j=0;j<1249;j++){
         const x=r()*w,y=r()*h,l=1+25*pow(r(),4)
         c.globalAlpha=.038+r()*.248
         rect(x,y,l*2,l,palette[floor(palette.length*r())])
       }
     })
   }
   function movement(){
     card('runner',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,'#103569','#1053ca','#32bfea'))
       for(let j=0;j<15;j++)line(125+j*38,0,-112+j*45,h,j%2?5:2,'#72dfed')
       c.save();c.translate(35,71);c.rotate(-.155)
       title('M O V E',117,-5,221,46,ink,'Arial','italic 900')
       title('THE   CITY',143,45,249,56,light,'Arial','italic 900')
       c.restore()
       title('N Y C',342,121,46,15,light)
     })
     card('jazz',(w,h)=>{
       rect(0,0,w,h,gradient(0,h,w,0,'#ca301d','#f32354','#ff882e','#ffc74d'))
       for(let j=0;j<8;j++)line(12,16+j*19,284,12+j*19,4,'#64133b')
       title('42ND',148,62,236,106,light,'Arial','italic 900')
       title('N E W   Y O R K   C I T Y',148,128,212,22,light)
     })
   }
   function letters(start){
     for(let i=start;i<start+4;i++){
       const [key,v]=words[i]
       card(key,(w,h)=>{
         const compact=i===27||i>=4&&i<=6||i===13||i===15
         const size=compact?56:v.length>11?35:49
         const family=i<13||i>26?'Georgia':'Arial'
         title(v,w*.5,h*.5,compact?31*max(v.length,1):v.length<5?166:232,size,light,
           family,i>=13&&i<=15?'italic 900':i<13?'normal':'bold')
       })
     }
   }
   k.phases(function pigment(){tex=k.tex(W,D,brush=>{c=brush;rect(0,0,W,D,'#000')})},
     jewel,function sunrise(){painting(0)},function still(){painting(1)},movement,
     ...Array.from({length:4},(_,i)=>function cards(){letters(8*i);letters(8*i+4)}),
     function print(){
       if(k.shared.knickInk){tex.dispose();return}
       tex.name='The Knickerbocker • hotel and retail signage'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.knickInk=tex
     },ready)
 }
 function surface(k,id,clear,origin){
   const key='knickMat'+id+(clear?'Glass':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T
   const mat=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:clear,depthWrite:!clear,fog:true,vertexColors:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       midnight:k.shared.skywalkOne?.play||{value:-900},art:{value:k.shared.knickInk},room:{value:id},roomFrame:{value:origin.clone().invert()}},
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
         if(st.x>=22.&&st.x<24.){
           float type=floor(st.x)-22.;
           float delta=mod((mod(type,2.)<.5?1.:-1.)*clock*.768,.325);
           vec3 dir=vec3(1.,.561492,0.);
           vec3 shift=dir*delta;
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         n=normalize(mat3(roomFrame)*mat3(modelMatrix)*N);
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
       uniform float clock,room,midnight;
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
       float countdown(vec2 uv,float digit){
         vec2 d=(uv-.5)*vec2(2.373,1.239);
         if(digit>9.5){
           digit=d.x<0.?1.:0.;
           d.x-=sign(d.x)*.391;
         }
         vec2 u=vec2(abs(abs(d.x)-.247),abs(abs(d.y)-.232));
         vec2 v=vec2(abs(d.x),abs(abs(d.y)-.454));
         bool left=d.x<0.,top=d.y>0.;
         bool leftTop=digit!=1.&&digit!=2.&&digit!=3.&&digit!=7.;
         bool leftBottom=digit==0.||digit==2.||digit==6.||digit==8.;
         bool rightTop=digit!=5.&&digit!=6.;
         bool rightBottom=digit!=2.;
         bool low=digit!=1.&&digit!=4.&&digit!=7.;
         bool center=digit!=0.&&digit!=1.&&digit!=7.;
         bool segment=left?(top?leftTop:leftBottom):(top?rightTop:rightBottom);
         float bar=segment?length(vec2(u.x,max(0.,u.y-.157))):1.;
         float end=(top?(low||digit==7.):low)?length(vec2(v.y,max(0.,v.x-.177))):1.;
         float middle=center?length(vec2(abs(d.y),max(0.,v.x-.177))):1.;
         return min(bar,min(end,middle));
       }
       vec3 marble(vec2 m,vec3 base){
         float n=noiseR(m*1.476)+.314*noiseR(m*8.934)+.063*noiseR(m*40.16);
         float vein=pow(wave(n*7.71+m.y*3.412+m.x*1.831),11.);
         float thin=pow(wave(n*15.391+m.y*6.834+m.x*3.641),27.);
         return base*(.878+.147*n)+vec3(.087,.067,.034)*(vein*.71+thin*.432);
       }
       void main(){
         #include <logdepthbuf_fragment>
         float type=floor(st.x);
         vec2 uv=vec2(fract(st.x),st.y);
         vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 eye=normalize(mat3(roomFrame)*(cameraPosition-world));
         vec3 R=reflect(-eye,normal),a=abs(normal);
         float facing=abs(dot(normal,eye)),fres=pow(1.-min(1.,facing),3.);
         vec2 plane=a.y>.723?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float gr=rng(floor(plane*327.03));
         vec3 lamp=vec3(1.,.848,.639),glow=vec3(1.,.589,.304);
         vec3 sky=vec3(.579,.729,.945);
         float up=clamp(.618+.381*normal.y,.1,1.);
         float sunrise=spot((p.z+29.4)*.417)+.624*spot((p.x+19.39-.2986*p.z)*.414);
         float edge=spot((p.z+17.43)*1.343);
         float pools=spot(length(fract(p.xz*.451)-.5)*4.679);
         vec3 fill=vec3(.525,.607,.723)*(.397+.633*up);
         fill+=lamp*max(0.,dot(normal,normalize(vec3(-.61,.778,.315))))*.762;
         if(room==0.)fill+=lamp*.287*sunrise*spot((p.y-4.833)*.542);
         if(room==1.){
           float entry=spot(length(p.xz-vec2(11.311,-25.6))*.267);
           fill=vec3(.301,.286,.295)+lamp*(.276+.261*pools+.422*entry);
           fill+=glow*.248*spot((p.x-7.868)*.82)+sky*.319*sunrise;
         }
         if(room==2.||room==3.){
           float arc=spot(length(fract(plane*.654)-.5)*3.091);
           fill=vec3(.36,.389,.434)+vec3(.868,.879,.921)*(.286+.371*pools+.184*arc);
           fill+=sky*.362*sunrise+vec3(.117,.218,.407)*spot((p.z+12.319)*.531);
         }
         if(room==4.){
           float sunset=spot((p.z+22.249)*.348);
           fill=vec3(.364,.322,.301)+lamp*(.262+.271*pools+.238*sunset)+sky*.494*sunrise;
         }
         if(room==5.){
           fill+=lamp*(.145+.279*edge);
           fill*=.712+.312*smoothstep(57.543,58.326,p.y);
         }
         if(room==6.){
           float backBar=spot((p.z+6.214)*.713);
           fill=vec3(.217,.214,.248)+lamp*(.357+.271*pools+.326*edge);
           fill+=vec3(.236,.362,.491)*backBar;
           fill+=glow*.282*spot((p.z+8.196)*2.09);
         }
         if(room==7.){
           float head=spot((p.x+10.243)*.616);
           float skylight=spot((p.z+28.877)*.433);
           fill=vec3(.297,.287,.361)+lamp*(.28+.308*pools+.432*head)+sky*(.327*sunrise+.162*skylight);
         }
         if(room!=5.&&room!=0.)fill*=.476+.608*up;
         float shine=pow(max(0.,dot(R,normalize(vec3(-.463,.713,.541)))),12.);
         float strip=pow(wave(R.y*9.97+R.x*1.861+5.217*R.z),14.);
         vec3 col=color0*fill;
         float alpha=1.;
         if(type==1.||type==6.){
           float line=pow(wave((R.x+R.z)*4.921+R.y*16.621),5.);
           float grains=.093*gr+.133*noiseR(plane*vec2(2.4,61.23));
           col=color0*(fill*(.696+grains)+lamp*(.621*fres+.701*strip+.223*line));
           col+=lamp*(shine*.538+line*.157+fres*.154);
           if(type==6.)col+=glow*(.338*line+.046+.123*strip);
         }else if(type==2.||type==27.){
           vec2 grid=plane*vec2(.743,.377);
           col=marble(plane*vec2(1.629,.376),color0)*fill;
           col*=.791+.167*gr+.152*rng(floor(grid));
           col*=1.-.278*tile(grid,.0037);
           col+=vec3(.259,.306,.306)*fres+lamp*.073*strip;
           if(type==27.)col+=vec3(.443,.648,.726)*(.931+.474*noiseR(plane*1.641));
         }else if(type==3.||type==26.){
           vec2 axis=type==26.?plane.yx:plane;
           vec2 m=axis*vec2(23.211,.561);
           m.x+=1.3*sin(axis.x*2.461+noiseR(m*.067));
           float trunk=noiseR(m*.481)+.236*noiseR(m*2.7);
           float grain=pow(wave(trunk*11.413+axis.x*194.34),4.);
           col*=.731+.336*trunk+.169*grain+.174*gr;
           col+=lamp*(.182*fres+.061*strip);
           if(type==26.){
             vec2 grid=axis*vec2(5.814,.545);grid.y+=rng(floor(grid.xx));
             col*=.814+.25*rng(floor(grid));
             col*=1.-.374*tile(grid,.0074);
           }
         }else if(type==4.||type==20.){
           float m=noiseR(plane*36.133);
           float nap=.095*noiseR(plane*6.17);
           col*=.704+.139*gr+.263*m+nap;
           if(room==7.&&type==4.){
             float weave=.738*noiseR(plane*6.521)+.217*noiseR(plane*17.341);
             float roll=wave(plane.x*19.41+weave*5.39+plane.y*6.371);
             col*=.717+.126*weave+.153*roll;
           }
           col+=lamp*(type==20.?.217:.116)*(fres+shine+.457*strip);
         }else if(type==5.){
           vec2 q=plane*vec2(53.,72.);
           float s=sin(q.y*3.14)*sin(q.x*3.14);
           col*=.893+.218*gr+.251*s+.132*noiseR(q*.241);
           col+=lamp*.083*fres;
         }else if(type==7.||type==8.){
           col=color0*(type==8.?2.184:1.422);
         }else if(type==9.){
           col=panorama(R,normal,eye,facing);
           if(room>0.&&room!=5.)col=mix(col,lamp*.487,.352)+lamp*(strip*.343+shine*.466);
           alpha=.064+.331*fres+.013*gr;
           if(room==0.&&p.y>13.){
             float outside=(a.x>a.z?-eye.x:-eye.z);
             alpha=outside<.0?.034+.109*fres:.209+.291*fres;
           }
           if(room==5.)alpha=.042+.238*fres;
         }else if(type==10.){
           // Concentric marble borders open into long stripes in the gallery.
           vec2 a=abs(p.xz-vec2(13.22,-25.63));
           float stepIn=min(7.419-a.x,4.18-a.y);
           float trim=fract(max(0.,stepIn)*.674);
           if(p.z> -21.45)trim=fract((p.x-5.931)*.674);
           float strip0=smoothstep(.213,.231,trim)*(1.-smoothstep(.776,.792,trim));
           float seam=step(.887,trim)*step(trim,.909);
           vec3 stone=mix(vec3(.366,.251,.208),vec3(.947,.797,.682),strip0);
           col=marble(p.xz*.72,stone)*fill*(.831+.148*gr);
           col*=1.-.286*tile(plane*vec2(.674,.439),.0032)-seam*.229;
           vec2 ray=p.xz+R.xz*(4.583/max(.237,abs(R.y)));
           vec2 span=abs(ray-vec2(13.22,-25.63));
           float coffer=1.-smoothstep(-.13,.17,max(span.x-4.921,span.y-1.81));
           float cove=spot((abs(ray.x-7.816)-1.594)*5.);
           col+=lamp*(.272*coffer+.198*cove+.093*fres+.089*strip);
         }else if(type==11.||type==12.||type==13.){
           vec3 label=texture2D(art,uv).rgb;
           if(type==11.&&dot(label,vec3(1.))<.291)discard;
           col=label*(type==11.?vec3(1.637):type==12.?vec3(1.218):fill);
           col+=vec3(.041)*fres;
           if(type==12.&&room==2.){
             float pulse=spot((fract(uv.x+uv.y*.396-clock*.183)-.5)*12.);
             col*=1.+.317*pulse;
           }
         }else if(type==14.||type==15.){
           vec2 grid=plane*(type==15.?1.623:.847);
           col*=.718+.228*gr+.157*rng(floor(grid))+.139*noiseR(plane*4.573);
           col*=1.-.476*tile(grid,.005);
           col+=vec3(.148,.161,.183)*fres;
           if(type==14.&&room==2.){
             float upper=step(3.,p.y);
             float aisle=1.-smoothstep(1.577,1.722,abs(p.z+25.693));
             float racks=spot((p.z+14.57)*1.039)+spot((p.z+8.893)*1.381)+spot((p.z+20.949)*1.24);
             float bridge=1.-smoothstep(.04,.276,max(abs(p.x+10.989)-5.921,abs(p.z+21.447)-3.072));
             float edgeFade=spot((p.x+19.39-.2986*p.z)*.936)+spot((p.z+29.7)*1.472);
             col*=.386+.812*aisle+.051*noiseR(plane*.832);
             col*=1.-.338*edgeFade-.289*racks*upper-.444*bridge*(1.-upper);
           }
           if(type==14.){
             vec2 shine=fract((p.xz+R.xz*4.987)*.192)-.5;
             col+=vec3(.142,.188,.238)*spot(length(shine)*8.613);
           }
         }else if(type==16.||type==28.){
           float s=type==28.?1.:0.;
           float gradient=.612+.749*wave(p.y*1.847+1.267+gr*.186);
           float line=noiseR(plane*vec2(81.88,.733));
           float fold=wave(plane.x*29.8+.762*sin(plane.x*8.794));
           col*=mix(gradient,.624+.57*fold,s)*(.713+.239*gr+.338*line);
           col+=lamp*(.129*strip+.08*fres+.134*shine);
         }else if(type==17.||type==25.){
           float h=noiseR(plane*2.734)+.416*noiseR(plane*8.317);
           float petal=noiseR(plane*28.741);
           col*=.392+.623*h+.411*gr+.471*petal;
           col+=vec3(.136,.162,.033)*petal*petal*h;
         }else if(type==18.){
           col*=.638+.192*gr+.228*noiseR(plane*2.27);
           float tuft=wave(plane.y*47.+noiseR(plane*3.254)*3.84);
           col*=.921+.123*tuft;
         }else if(type==19.){
           col*=1.+.43*noiseR(plane*24.11);
           col+=lamp*(.288*fres+.393*shine+.208*strip);
         }else if(type>=21.&&type<=23.){
           col*=.717+.517*wave(plane.y*439.711)+.133*gr;
           col+=vec3(.161)*fres;
         }else if(type==24.){
           vec2 g=fract(plane*10.239)-.5;
           float v=beam(g,.192);
           col+=lamp*(v*1.827+.079)+glow*.183*strip;
         }else if(type==32.){
           float elapsed=clock-midnight;
           col=texture2D(art,uv).rgb*1.241;
           if(elapsed>0.&&elapsed<18.){
             vec2 d=.5+vec2((uv.x-.83203)*3.013,(uv.y-.57666)*6.699);
             if(elapsed<10.){
               float digits=countdown(d,ceil(10.-elapsed));
               col=vec3(.026,.022,.051)+lamp*(1.846*(1.-smoothstep(.038,.056,digits))+.293*spot(digits*11.));
             }else{
               float flame=length(d-.5);
               col+=glow*(.22+.15*wave(flame*24.-elapsed*5.113));
             }
           }
         }else if(type==30.){
           col*=.719+.251*noiseR(plane*1.852)+.186*noiseR(plane*10.324)+.188*gr;
           col+=vec3(.241,.367,.311)*(.293*strip+.248*fres+.197*shine);
         }
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   mat.name='6 Times Square • '+['Limestone','Hotel','Footwear','Skechers','The Knick','St. Cloud','Club Room','Suite'][id]+(clear?' • glass':'')
   mat.userData.cloudRoom=id
   mat.userData.noShadow=clear||id>0
   if(clear)mat.forceSinglePass=true
   if(clear&&(id===0||id===5))window.BroadwayMeshes.streetGlass(k,mat,'Knick')
   return mat
 }
 function copies(t,id,items,shape){
   if(!items.length)return
   const {k,T}=t,verts=[],colors=[],uv=[],idx=[],c=new T.Color()
   function vertex(x,y,z,col,type){
     c.set(col);verts.push(x,y,z);colors.push(c.r,c.g,c.b);uv.push(type+.176,.45)
     return verts.length/3-1
   }
   function fan(r,flip){
     for(let i=1;i<r.length-1;i++)idx.push(r[0],r[flip?i+1:i],r[flip?i:i+1])
   }
   function link(a,b){
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       idx.push(a[i],b[i],b[j],b[j],a[j],a[i])
     }
   }
   function box(x,y,z,w,h,d,col,type,dx=0,dz=0){
     const a=[],b=[]
     for(let [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]])for(let i of S){
       let j=vertex(x+.5*(u*w+i*dx),y+.5*i*h,z+.5*(v*d+i*dz),col,type)
       ;(i<0?a:b).push(j)
     }
     link(a,b);fan(a,false);fan(b,true)
   }
   function cylinder(x,y,z,r,h,col,type,n=8){
     const a=[],b=[]
     for(let i=0;i<n;i++){
       const u=x+r*cos(TAU*i/n),v=z+r*sin(TAU*i/n)
       a.push(vertex(u,y,v,col,type));b.push(vertex(u,y+h,v,col,type))
     }
     link(a,b);fan(a,false);fan(b,true)
   }
   shape(box,cylinder,vertex,link,fan)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   const batch=new T.InstancedMesh(g,t.opaque,items.length),m=new T.Matrix4()
   batch.name='Knickerbocker • '+id
   batch.matrix.copy(k.frame());batch.matrixAutoUpdate=false
   for(let i=0;i<items.length;i++){
     const [x,z,a,v=1,y=0]=items[i]
     batch.setMatrixAt(i,m.makeRotationY(a).setPosition(x,y,z))
     batch.setColorAt(i,items[i][5]===undefined?c.setRGB(v,.998*v,1.013*v):c.set(items[i][5]))
   }
   batch.instanceColor.needsUpdate=batch.instanceMatrix.needsUpdate=true
   batch.computeBoundingSphere()
   g.addEventListener('dispose',()=>batch.dispose())
   k.parent.add(batch)
 }
 function ride(t,tube){
   const {G,B,R,O,mesh,join,sheet}=t
   const {x,z,h,L,H,a,n,center,w,wing,belt,kind,v,u}=tube
   const rise=H-h,run=L/n,step=rise/n,r=Math.atan2(rise,L),span=hypot(L,rise)
   const tilt=(x,y,z,b,d,height,c,f=1)=>B(x,y,z,b,d,height,c,f,0,-r)
   const office=kind===3
   const carpet=office?0x353942:0xa92227,gilt=office?silver:brass
   const tag=u>.5?22:u<-.5?24:v>.5?26:28
   G(x,h,z,a,()=>{
      tilt(0,rise*.5-.351,L*.5,w+.12,.492,span+.166,steel,2)
      for(let i=0;i<n;i++){
         const y=step*(i+1),z=run*(i+.5)
         B(0,y-step*.61,z,center+.002,step*1.22,run+.038,carpet,office?0:5)
         B(0,y+.001,z-run*.474,center-.064,.019,.046,office?alum:bronze,1)
      }
      for(let s of S){
         const u=s*belt,W=wing-.406
         const type=s<0?tag:tag+1
         for(let j=0;j<round(L/pitch);j++){
           const y=rise*(j*pitch/L),z=pitch*(j+.5)
           B(u,y-.116,z,W,.226,pitch+.021,0x53535a,type)
           B(u,y-.024,z-pitch*.45,W-.016,.058,.053,0xc88932,type)
         }
         for(let end of [0,1]){
           const z=end?L+.307:-.297,Y=end?rise:0
           B(u,Y+.006,z,W+.064,.017,.723,0x585961,21)
           B(u,Y+.014,z+(end?-.249:.251),W,.014,.034,sun,7)
         }
         for(let edge of S){
           const X=u+edge*(wing*.5-.1)
           tilt(X,rise*.5+.067,L*.5,.178,.448,span+.081,iron)
           tilt(X,rise*.5+.241,L*.5,.134,.079,span+.106,gilt)
           const path=[[X,.738,-.551],[X,.861,-.502],[X,.932,-.413],[X,.949,-.32],[X,.949,0],
             [X,rise+.949,L],[X,rise+.949,L+.32],[X,rise+.932,L+.438],
             [X,rise+.857,L+.542],[X,rise+.758,L+.563]]
           join(path.map(([x,y,z],j)=>[x,(j<5?0:rise)+.12,z]),path,glass,9)
           t.pipe(path,.049,black,1,6)
           R(X,.061,-.533,X,.753,-.551,.061,steel,1)
           R(X,rise+.074,L+.553,X,rise+.762,L+.563,.061,steel,1)
           for(let j=0,m=ceil(L/3.376);j<=m;j++){
             const y=rise*j/m,z=L*j/m
             B(X,y+.561,z,.041,.798,.066,gilt,1)
           }
         }
         for(let end of [0,1]){
           G(u,end?rise:0,end?L+.211:-.216,end?0:PI,()=>{
             B(s>0?.688:-.688,.479,0,.115,.183,.126,coal,1)
             B(s>0?.688:-.688,.481,.073,.072,.048,.018,(s>0)===!!end?lime:neon,7)
           })
         }
      }
      const rails=kind===0?[-center*.48,0,center*.48]:[-center*.475,center*.475]
      for(let X of rails){
         const u=X*1.001
         for(let j=0,m=ceil(L/1.81);j<=m;j++){
            const y=rise*j/m,z=L*j/m
            R(u,y+.067,z,u,y+1.041,z,.024,gilt,1)
         }
         R(u,.995,-.134,u,rise+1.073,L+.057,.039,gilt,1,8)
         for(let s of S){
           const z=s>0?L+.061:-.134,y=s>0?rise+1.076:.995
           R(u,y,z,u,y,z+s*.123,.038,gilt,1)
           R(u,y,z+s*.121,u,y-.176,z+s*.121,.036,gilt,1)
         }
      }
   })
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
 function portal(t,x,y,z,w,h,a,metal=steel,top=brass){
   const {G,B,R,P,trim}=t
   G(x,y,z,a,()=>{
     B(0,.021,0,w+.03,.065,.667,metal,1)
     B(0,h+.06,.033,w+.19,.142,.151,metal,1)
     B(0,h+.095,.101,w+.126,.049,.071,top,1)
     for(let s of S){
       B(s*w*.5,h*.5,.04,.109,h+.012,.211,metal,1)
       B(s*(w*.5-.029),h*.5,.148,.027,h+.006,.051,top,1)
       // Fixed open leaves keep the clear opening readable to players.
       G(s*(w*.5-.137),.059,-w*.211,H,()=>{
         const b=w*.418
         P(0,h*.479,0,b,h*.943,glass,9)
         trim(0,h*.478,.026,b,h*.949,metal,1,.062,.072)
         for(let d of S){
           R(b*.323,.884,d*.132,b*.323,1.713,d*.132,.024,top,1)
           for(let Y of [.903,1.696])R(b*.323,Y,d*.015,b*.323,Y,d*.127,.019,top,1)
         }
       })
     }
   })
 }
 function lift(t,y,n){
   const {G,B,image,R,P}=t
   G(carX,y,carZ,-H,()=>{
     B(0,1.683,-1.296,2.733,3.456,.154,bronze,3)
     B(0,2.878,0,2.739,.114,2.536,gold,1)
     B(0,2.808,.037,2.31,.047,2.119,marble,8)
     B(0,.023,-.051,2.467,.028,2.566,0x64483a,10)
     B(0,.029,1.282,2.407,.052,.193,silver,1)
     P(0,1.537,-1.201,2.461,1.845,alum,16)
     for(let s of S){
       B(s*1.287,1.494,-.023,.128,3.078,2.521,0x4a3226,3)
       B(s*1.255,1.673,1.277,.189,3.351,.321,bronze,1)
       B(s*1.179,1.682,1.437,.051,3.391,.111,gold,6)
       B(s*1.447,1.218,1.374,.193,.533,.076,0x2b211f,1)
       for(let q of S)B(s*1.446,1.218+q*.109,1.421,.072,.068,.035,q<0?cream:warm,7)
       R(1.146*s,.984,-1.121,1.146*s,.984,1.111,.036,brass,6)
       B(.572*s,1.636,-1.201,.046,2.052,.079,bronze,1)
       B(1.206*s,1.381,.733,.056,.827,.287,black)
       for(let j=0;j<4;j++){
         const h=1.122+j*.172
         R(s*1.149,h,.734,s*1.187,h,.734,.052,silver,1,8)
         R(s*1.134,h,.734,s*1.151,h,.734,.033,[1,4,11,17][j]===n?sun:bronze,7,8)
       }
     }
     R(-1.166,.99,-1.104,1.166,.99,-1.104,.041,brass,6)
     B(0,2.904,1.296,2.344,.521,.277,brown,1)
     B(0,2.867,1.439,1.118,.306,.027,black)
     image('lift'+n,0,2.872,1.459,.876,.277)
     B(0,3.506,1.287,2.89,.762,.296,0x67513d,3)
     image('car',0,3.354,1.449,2.256,.369)
     image('jewel',0,1.559,-1.168,.59,.59)
   })
 }
 function rosette(t,x,y,z,r,c=gold){
   t.O(x,y,z,r*.334,r*.338,r*.282,c,1)
   for(let j=0;j<6;j++){
     const a=j*PI/3
     t.O(x+r*.587*cos(a),y+r*.584*sin(a),z,r*.359,r*.143,r*.219,c,1,0,0,a,5)
   }
 }
 function blooms(t,x,y,z,r=.106){
   const {profile,R,O}=t
   profile(x,y,z,r,r*3.651,r,0xe2e0c8,19,10,1)
   const h=y+r*3.38
   for(let i=0;i<7;i++){
     const a=TAU*i/7,X=x+r*(1.673+.63*sin(i))*cos(a),Z=z+r*(1.673+.63*sin(i))*sin(a),Y=h+r*(2.793+1.689*cos(i*4.117))
     R(x+r*.29*cos(a),h,z+r*.29*sin(a),X,Y,Z,r*.077,0x617941,0,5)
     O(X,Y,Z,r*.393,r*.647,r*.4,paper,4,a,.37,0,5)
     O(X-r*.433*cos(a),Y-r*.989,Z-r*.437*sin(a),r*.247,r*.816,r*.127,0x557146,0,a,.673,0,5)
   }
 }
 function lowerFacade(t,north){
   const {G,edge,B,P,R,profile,trim,image}=t
   const limestone=0xe1d3b8,ashlar=0xafa08e,lintel=0x63413c,pier=0xbfae96
   edge(...main[north?3:0],...main[north?0:1],w=>{
     const n=north?15:9,d=w/n
     for(let j=0;j<=n;j++){
       const x=(j-n*.5)*d,sole=!north&&j>=6
       const level=sole?boot:north?street:retailGrade(-29.7+j*3.3)
       B(x,4.756,-.161,.441,11.678,.527,pier,2)
       B(x,level+.134,.114,.627,.514,.251,iron,1)
       B(x,level+.493,.071,.568,.23,.263,ashlar,2)
       for(let r=0;r<13;r++){
         const y=level+.623+(r+.5)*(9.486-level)/13
         B(x,y,.119,r===12?.589:.473,(9.486-level)/13-.026,.226,r%3?limestone:0xdccdb6,2)
       }
       B(x,10.209,.216,.659,.166,.297,limestone,2)
       if(j===n)continue
       const X=x+d*.5,D=d-.462
       const hotel=north&&j>=3&&j<=5,entry=north?j===4||j===13:j===1||j===7
       const bronzeTrim=hotel?bronze:iron,crown=hotel?0x36251e:lintel
       G(X,0,0,0,()=>{
         B(0,4.318,-.203,D+.043,1.932,.417,ashlar,2)
         B(0,4.237,.038,D+.038,1.579,.159,crown,3)
         trim(0,4.238,.091,D-.143,1.413,hotel?bronze:0x916355,1,.047,.109)
         B(0,5.235,-.156,D+.053,.294,.543,limestone,2)
         const pane=level+.324
         for(let s of S){
           B(s*(D*.5-.057),(level+3.463)*.5,-.069,.141,3.589-level,.163,bronzeTrim,1)
           B(s*(D*.5-.142),3.048,-.021,.053,.763,.09,silver,1)
         }
         if(entry){
           portal(t,0,level,0,hotel?2.732:2.886,2.909,0,bronzeTrim,hotel?brass:silver)
           B(0,level+2.949,-.095,D,.143,.231,bronzeTrim,1)
           P(0,(3.46+level+2.986)*.5,-.119,D-.112,3.47-level-2.986,glass,9)
           for(let s of S)B(s*.447,(3.425+level+2.977)*.5,-.026,.066,3.47-level-2.953,.107,bronzeTrim,1)
         }else{
           B(0,pane-.692,-.162,D+.013,1.356,.508,hotel?bronze:0x302c2d,1)
           B(0,pane-.033,.059,D,.091,.188,hotel?brass:silver,1)
           P(0,(3.458+pane)*.5,-.136,D,3.516-pane,glass,9)
           B(0,2.778,-.059,D,.089,.149,bronzeTrim,1)
           B(0,(3.428+pane)*.5,-.062,.069,3.488-pane,.151,bronzeTrim,1)
         }
         B(0,3.361,.048,D+.028,.117,.234,bronzeTrim,1)
         B(0,3.282,-.099,D-.024,.049,.103,hotel?warm:0xf0eddc,7)
         if(!hotel){
           if(north?j===13||j===7:j===1||j===4){
             B(0,4.237,.149,D-.142,1.337,.083,black)
             image('court',0,4.214,.214,1.451,1.445)
           }else if(!sole&&(north?j>=6:j>=0)){
             B(0,4.239,.16,D-.192,1.276,.074,0xfff4c9,7)
             for(let r=0;r<8;r++)B((r-3.5)*(D-.362)/8,4.235,.203,.015,1.252,.019,0x956e25,1)
           }else if(sole){
             B(0,4.194,.152,D-.123,1.294,.061,0x0a3b76,1)
             image(j===7?'sole':'ss',0,4.213,.219,j===7?2.747:3.032,j===7?.589:.991)
           }
         }else{
           image(j===4?'port':'jewel',0,4.149,.159,j===4?1.028:.749,.741)
         }
         P(0,8.007,-.192,D+.047,4.793,glass,9)
         trim(0,8.009,-.096,D+.019,4.804,bronzeTrim,1,.116,.174)
         B(0,8.068,-.066,.085,4.741,.141,bronzeTrim,1)
         B(0,9.32,-.059,D,.093,.147,bronzeTrim,1)
         B(0,10.013,-.186,D-.152,.044,.097,paper,7)
         // The fourth floor is the sole through-window band. Inset the
         // opening and continue the shadowed stone jamb to the inside.
         P(0,15.762,-.025,1.772,2.278,glass,9)
         trim(0,15.761,-.383,1.946,2.456,linen,2,.123,.263)
         for(let s of S){
           B(.891*s,15.762,-.181,.098,2.36,.415,silver,1)
           B(0,15.762+1.129*s,-.189,1.839,.079,.417,taupe,1)
         }
         B(0,14.614,-.523,1.959,.122,.493,stone,2)
         if(north?j>=10:j<4){
           P(0,40.493,-.025,1.773,2.278,glass,9)
           for(let s of S)B(s*(d+1.914)*.25,40.447,-.479,(d-1.912)*.5,3.366,.111,0xdbcfc0,2)
           B(0,39.053,-.482,1.931,.632,.106,0xdbcfc0,2)
           B(0,41.889,-.482,1.927,.614,.106,0xdbcfc0,2)
           trim(0,40.494,-.381,1.946,2.464,linen,2,.122,.267)
           B(0,39.342,-.534,1.989,.134,.526,marble,2)
           for(let s of S){
             B(.891*s,40.489,-.181,.098,2.36,.414,silver,1)
             B(0,40.493+1.129*s,-.189,1.839,.079,.417,taupe,1)
             B(s*1.172,40.441,-.763,.583,3.296,.126,0xc5ada0,28)
             B(s*.902,40.437,-.865,.167,3.284,.216,0xe6dcd1,28)
           }
         }
         // Projecting piers, twinned books of ashlar and a small row
         // of corbels catch the uplights below the mansard.
         for(let y of [11.02,14.321,38.53,42.276,45.275]){
           B(0,y,.257,.558,.086,.366,iron,1)
           B(0,y+.052,.316,.397,.029,.166,0xffd499,7)
         }
         for(let s of S){
           B(s*.712,45.011,.257,.347,.534,.469,limestone,2)
           B(s*.714,45.232,.296,.399,.116,.534,pier,2)
         }
       })
     }
   })
 }
 function hotelCanopy(t){
   const {G,B,R,P,profile,image,trim,join}=t
   G(door,street,-29.7,PI,()=>{
     const w=10.736
     B(0,3.887,1.459,w,.293,3.134,0x231a18,1)
     B(0,3.719,1.485,w-.124,.065,2.928,0x765334,24)
     B(0,3.901,2.913,w+.081,.522,.372,bronze,1)
     B(0,3.912,3.107,w-.041,.307,.073,0x201816)
     B(0,4.173,2.976,w+.127,.057,.332,brass,6)
     B(0,3.652,2.976,w+.117,.082,.352,gold,1)
     image('knick',0,4.428,3.106,8.398,.627)
     image('entry',0,3.926,3.161,3.292,.288)
     for(let j=-4;j<=4;j++){
       B(j*1.128,3.685,1.447,.086,.178,2.898,0x33211e,1)
       if(j)R(j*1.116,4.031,2.942,j*1.116,4.574,2.943,.014,bronze,1)
     }
     for(let s of S){
       B(s*w*.5,3.904,1.468,.217,.53,2.872,bronze,1)
       B(s*(w*.5+.082),4.103,1.476,.064,.08,2.921,gold,1)
       R(s*4.866,4.103,2.691,s*4.866,6.757,.173,.029,brass,6)
       R(s*2.07,4.046,2.593,s*2.07,5.944,.179,.023,bronze,1)
       G(s*bay,0,.039,0,()=>{
         // Two recessed, bronze-framed doors flank the open through-leaf.
         B(0,1.491,-.234,3.162,3.346,.132,0x483124,1)
         for(let p of S){
           P(p*.669,1.463,-.144,1.169,2.711,0x504642,16)
           trim(p*.669,1.517,-.041,1.297,2.876,brass,1,.083,.136)
           R(p*.228,.698,.132,p*.228,1.747,.129,.031,brass,6)
           for(let h of [.732,1.697])R(p*.228,h,.115,p*.228,h,-.051,.029,brass,6)
           B(p*1.451,1.511,.102,.169,3.121,.236,bronze,1)
         }
         B(0,3.072,.114,3.167,.117,.266,bronze,1)
         image('jewel',0,2.34,.066,.611,.611)
       })
       const x=s*2.423
       profile(x,.003,.864,.479,.666,.47,0x282626,1,12,4)
       profile(x,.644,.864,.517,.079,.508,bronze,6,12)
       t.O(x,1.08,.869,.512,.584,.523,0x425b30,25)
       for(let j=0;j<12;j++){
         const a=j*TAU/12
         t.O(x+.345*cos(a),.824+.062*sin(4.31*j),.869+.333*sin(a),.113,.103,.096,j%5?0x745341:0xce5974,4,0,0,0,5)
       }
       const fx=s*5.449
       R(fx,.153,.426,fx,9.81,.426,.048,steel,1)
       R(fx,6.123,.237,fx,10.518,3.164,.054,brass,1)
       t.O(fx,10.539,3.166,.098,.117,.103,gold,6)
       // Alternating fabric bands with a static ripple, hanging from
       // the inclined flagstaff. Keep the streetside lettering clear.
       function path(b){
         const v=[]
         for(let j=0;j<9;j++){
           const a=j/8
           v.push([fx+.438*sin(4.132*a+.61*b)*b,7.598+a*2.827-2.143*b,1.227+1.881*a+.351*b])
         }
         return v
       }
       for(let j=0;j<13;j++)join(path(j/13),path((j+1)/13),s>0?(j%2?cream:0xaa2537):0x322a28,4)
       if(s>0){
         const flag=v=>path(v).slice(4).map(([x,y,z])=>[x+.022,y,z])
         join(flag(.004),flag(.534),0x212a56,4)
         for(let j=0;j<4;j++)for(let i=0;i<4;i++){
           const [x,y,z]=flag(.058+j*.127)[i]
           t.O(x+.036,y,z,.028,.036,.037,cream,4,0,0,0,5)
         }
       }else image('jewel',fx-.076,8.109,2.73,.71,.716,-H)
     }
   })
 }
 // The same radiused upholstered module is used for the hotel lounge,
 // salon and booth seating. Chamfers leave a slim seam at each cushion.
 function pad(t,x,y,z,w,h,d,c,f=4,r=.071){
   const rad=min(r,w*.141,d*.149,h*.458)
   const corners=[[1,1],[-1,1],[-1,-1],[1,-1]]
   function path(dy,edge){
     const rows=[]
     for(let [u,v]of corners){
       let a=[x+u*(w*.5-edge),y+dy,z+v*(d*.5-rad)]
       let b=[x+u*(w*.5-rad),y+dy,z+v*(d*.5-edge)]
       rows.push(...(u*v>0?[a,b]:[b,a]))
     }
     return [...rows,rows[0]]
   }
   const a=path(-h*.5,rad*.594),b=path(-h*.5+rad*.709,0)
   const e=path(h*.5-rad*.708,0),g=path(h*.5,rad*.613)
   t.join(a,b,c,f);t.join(b,e,c,f);t.join(e,g,c,f)
   t.plate(g.slice(0,-1).map(([x,y,z])=>[x,z]),y+h*.5,c,f)
 }
 function sofa(t,x,z,y,a,w,c=taupe,out=false,pillows=0,arms=true){
   const {G,B,O}=t
   G(x,y,z,a,()=>{
     const f=out?5:20,base=out?0x6f5038:c,seat=out?0xd8c3a0:c
     for(let s of S)for(let u of S)B(s*(w*.5-.104),.137,u*.321,.059,.281,.081,iron,1)
     B(0,.218,0,w-.068,.121,.788,out?brown:0x4f3a2a,1)
     pad(t,0,.329,.001,w,.218,.889,base,f)
     pad(t,0,.636,-.391,w-.014,.681,.191,base,f)
     if(arms)for(let s of S)pad(t,s*(w*.5-.071),.481,.027,.142,.414,.817,base,f,.048)
     const n=max(1,round(w/.894)),span=w-(arms?.314:.044)
     for(let i=0;i<n;i++){
       const u=span*((i+.5)/n-.5)
       pad(t,u,.473,.061,span/n-.014,.14,.736,seat,4,.052)
       t.G(u,.768,-.212,0,()=>{
         B(0,0,-.013,span/n-.019,.526,.123,seat,4,0,-.136)
       })
     }
     for(let j=0;j<pillows;j++){
       const X=(j-(pillows-1)*.5)*.341
       B(X,.708,-.069,.363,.356,.149,j%2?linen:out?navy:cream,4,.127*cos(j),-.214,.119*sin(j))
       O(X,.702,-.029,.189,.189,.087,j%2?linen:out?navy:cream,4,0,-.17,0,7)
     }
   })
 }
 function taper(t,x,y,z,c=warm){
   t.profile(x,y,z,.092,.186,.092,0x826443,19,8,1)
   t.O(x,y+.192,z,.047,.093,.045,c,8,0,0,0,6)
 }
 function coupe(t,x,y,z,c=0xc6a46d){
   const {R,profile}=t
   R(x,y,z,x,y+.014,z,.047,silver,1,8)
   R(x,y,z,x,y+.147,z,.0061,silver,1,6)
   profile(x,y+.101,z,.061,.101,.061,c,19,8,3)
   profile(x,y+.158,z,.067,.043,.067,silver,9,8,3)
 }
 function tea(t,x,y,z,r=.46,h=.707,c=linen,v=0){
   const {R}=t
   R(x,y,z,x,y+.045,z,r*.624,bronze,1,12)
   R(x,y+.03,z,x,y+h-.028,z,.057,brass,1,8)
   R(x,y+h-.072,z,x,y+h-.013,z,r+.003,bronze,1,14)
   R(x,y+h-.041,z,x,y+h,z,r,c,2,16)
   if(v!==-1)taper(t,x,y+h,z)
   if(v>0)for(let s of S)coupe(t,x+s*r*.473,y+h,z+s*r*.285,s>0?0x884336:gold)
 }
 function lines(t,x,z,X,Z,lo,hi,c,f=0,d=.181){
   t.edge(x,z,X,Z,w=>t.B(0,(lo+hi)*.5,0,w,hi-lo,d,c,f))
 }
 function liftBox(t,h,d,door=-13.488){
   const y=h+d*.5
   for(let s of S){
     t.B(11.289,y,door+s*1.547,2.976,d,.297,0x594331,2)
     t.B(9.853,y,door+s*1.495,.311,d,.414,0xa59175,2)
   }
   t.B(12.677,y,door,.193,d,2.893,0x513629,3)
   t.B(11.25,h+d-.047,-13.499,2.833,.183,3.056,0x543827,3)
 }
 function lobbyBarrel(t,x,X,z,Z,y,h){
   const {B,R,join}=t,a=(x+X)*.5,r=(X-x)*.5
   const path=v=>Array.from({length:25},(_,j)=>[a+r*cos(j*PI/24),y+h*sin(j*PI/24),v])
   join(path(z),path(Z),0xf8ecdc,0)
   for(let s of S){
     B(a+(r-.086)*s,y-.074,(z+Z)*.5,.133,.084,Z-z,paper,8)
     B(a+(r-.145)*s,y-.126,(z+Z)*.5,.326,.086,Z-z,linen,2)
   }
   for(let j=0;j<5;j++)light(t,a,y+h-.047,z+(Z-z)*(j+.5)/5,.062,paper)
 }
 function consoleDesk(t,x,y,z){
   const {G,B,R}=t
   G(x,y,z,PI,()=>{
     B(0,.141,0,4.681,.224,1.046,bronze,1)
     B(0,.615,.097,4.814,.879,1.112,0xe9d8c5,2)
     B(0,.823,.146,4.731,.232,1.15,0x887469,1)
     B(0,1.091,.211,4.973,.176,1.083,0xe8d1b8,2)
     B(0,1.196,.219,5.042,.064,1.094,0x947d67,1)
     B(0,.962,.734,4.641,.028,.039,marble,7)
     for(let i=0;i<3;i++)B(0,.374+i*.123,.657,4.592,.011,.021,taupe,2)
     for(let s of S){
       B(s*.767,.842,-.886,1.472,.062,.997,walnut,3)
       R(s*.771,.85,-1.036,s*.771,1.182,-.95,.049,iron,1)
       B(s*.771,1.219,-.945,.61,.397,.048,coal,1,0,-.153)
       B(s*.761,1.201,-.977,.561,.339,.014,steel,7,0,-.153)
       B(s*.763,.889,-1.263,.411,.039,.167,ink)
     }
     blooms(t,1.959,1.23,.299,.156)
   })
 }
 function reception(t){
   const {G,B,P,R,image,plate,join,trim}=t
   const lo=street,h=3.643
   plate(rect(5.691,-29.913,20.598,-21.22),lo,marble,10)
   join([[5.691,lo,-21.22],[20.598,lo,-21.22]],[[5.691,lobby,-15.49],[20.598,lobby,-15.49]],marble,10)
   plate(rect(5.691,-15.49,20.598,-8.217),lobby,marble,10)
   B(11.312,lo+.004,-29.188,2.791,.011,1.134,0x5c5049,4)
   image('jewel',11.316,lo+.024,-29.211,.559,.564,PI,11,-H)
   for(let s of S){
     const x=s<0?5.733:20.55
     B(x,1.688,-18.963,.221,5.37,21.438,0xcabaad,2)
     B(x-.091*s,-.02,-24.739,.12,1.774,9.458,0xbcaa97,2)
     B(x-.136*s,3.056,-25.148,.165,.096,9.175,marble,7)
   }
   B(15.247,1.588,-18.477,10.91,5.421,2.411,0xd6c6af,2)
   B(13.198,1.492,-19.669,6.893,4.92,.279,0xe4d1bb,2)
   B(15.287,3.016,-19.931,10.69,.112,.312,paper,7)
   B(13.171,3.599,-25.057,14.949,.208,9.791,0xbdb29f,2)
   for(let j=0;j<2;j++){
     const w=13.75-j*2.207,d=8.579-j*2.274,y=lo+3.774+j*.366
     G(13.148,y,-24.889,0,()=>{
       for(let s of S){
         B(s*(w*.5+.207),.117,0,.537,.339,d+.627,linen,0)
         B(0,.124,s*(d*.5+.186),w+.062,.347,.481,linen,0)
         B(s*(w*.5-.119),.129,0,.211,.139,d-.047,paper,8)
         B(0,.129,s*(d*.5-.117),w-.333,.144,.202,paper,8)
       }
     })
   }
   B(13.157,3.471,-24.873,11.154,.041,5.942,0xebd9bc,7)
   for(let j=0;j<10;j++)for(let s of S)light(t,7.133+j*1.331,2.769,-24.839+s*4.163,.061,paper)
   // Burnished tunnel mirror faces the concierge from across the hall.
   G(5.964,1.157,-24.218,H,()=>{
     B(0,0,-.016,6.312,3.456,.146,linen,7)
     B(0,.009,.062,6.016,3.242,.076,0x484237,1)
     for(let j=0;j<16;j++){
       trim(0,0,.119+.005*j,5.991-j*.247,3.194-j*.129,j%3===0?0x493e36:0x887a6a,1,.046,.041)
     }
   })
   framed(t,'raspberry',20.316,1.307,-24.76,7.883,2.689,-H,13,0xeaceac,.077)
   B(20.152,2.774,-24.744,.152,.107,8.092,marble,8)
   consoleDesk(t,14.774,lo,-21.697)
   for(let z of [-23.774,-26.386]){
     sofa(t,19.631,z,lo,-H,2.166,0xad8974,false,2,false)
     tea(t,18.308,lo,z,.344,.42,0x463731,0)
   }
   B(19.628,.023,-21.641,1.136,.071,.716,bronze,1)
   for(let s of S)B(19.626+s*.493,-.447,-21.637,.089,.932,.656,iron,1)
   blooms(t,19.62,.068,-21.624,.129)
   liftBox(t,lobby,4.367)
   lift(t,lobby,1)
   B(9.789,1.726,-17.587,.254,4.821,5.107,0xb79878,2)
   B(20.312,1.63,-16.127,.661,4.812,3.067,0x453126,3)
   B(15.127,1.628,-16.362,10.649,4.859,2.341,0x694a38,3)
   B(13.176,1.649,-8.227,14.871,4.221,.193,0xcebfab,2)
   B(8.669,1.592,-8.414,5.619,3.996,.234,0x402f25,3)
   image('cafe',8.631,1.654,-8.538,3.464,.523,PI)
   image('jewel',8.631,.854,-8.537,.59,.591,PI)
   lobbyBarrel(t,5.787,9.798,-19.987,-8.234,2.691,1.129)
   B(7.794,3.282,-20.061,4.147,1.013,.152,linen,2)
   G(9.541,.963,-17.137,-H,()=>{
     B(0,0,0,1.438,2.094,.105,0x473529,1)
     trim(0,0,.063,1.391,2.017,brass,1,.029,.046)
     for(let i=0;i<4;i++){
       const a=['cloudLogo','port','palmer','Lobby'][i]
       image(a,.152,.684-i*.427,.071,.907,.229)
       image('lift'+[17,11,4,1][i],-.444,.684-i*.427,.073,.607,.221)
     }
   })
   B(11.29,2.941,-9.973,3.127,.398,3.787,0xe1cdaa,2)
 }
 function jakes(t){
   const {G,B,R,P,profile,image}=t
   const h=lobby
   G(12.945,h,-11.744,H,()=>{
     portal(t,-1.742,0,.006,2.559,2.619,PI,iron,bronze)
     lobbyBarrel(t,-3.341,3.357,0,7.44,2.367,1.842)
     B(0,3.684,0,6.714,2.129,.157,0xd0b694,2)
     B(0,2.195,7.393,6.746,4.842,.157,0xab865f,2)
     for(let s of S){
       B(1.471*s,3.947,3.649,.086,.081,7.511,iron,1)
       for(let i=0;i<7;i++)light(t,s*1.469,3.864,.577+i*1.028,.051,paper)
     }
     for(let j=0;j<8;j++)for(let i=0;i<3;i++){
       B(-3.258,.426+i*.754,.457+j*.915,.173,.722,.888,j%2?0x76523e:0x826452,20)
     }
     for(let i=0;i<4;i++){
       const z=.943+1.381*i
       sofa(t,-2.698,z,0,H,1.361,0xa48469,false,0,false)
       tea(t,-1.907,.003,z,.419,.745,0x764a32,-1)
       profile(-1.898,.756,z,.061,.129,.061,paper,4,9,4)
       R(-1.898,.807,z,-1.898,.868,z,.064,0xf97627,0,8)
       R(-1.898,.879,z,-1.898,.902,z,.067,marble,1,8)
       sofa(t,.598,z,0,-H,.682,0x715343,false,0,true)
     }
     B(2.471,1.253,3.917,1.563,2.574,7.349,0x5c4131,2)
     B(1.546,.627,3.987,.463,1.237,7.069,0xbf9067,3)
     B(1.376,1.121,3.979,.531,.091,7.134,0x32221e,1)
     B(1.561,1.715,3.988,.317,.185,7.046,0xffe4ba,8)
     B(1.532,1.918,3.867,.363,.287,7.254,0xb07c50,2)
     B(.136,.589,6.389,2.976,1.162,1.034,0xbba78d,2)
     B(.106,1.184,6.413,3.15,.093,1.184,0x635043,1)
     B(.221,1.581,6.693,1.161,.737,.681,silver,1)
     B(.214,1.498,6.343,1.087,.405,.084,iron,1)
     for(let s of S)R(.221+s*.236,1.613,6.259,.221+s*.236,1.438,6.185,.027,silver,1)
     B(-.861,1.49,6.372,.616,.439,.565,0xd7e7ef,9)
     for(let i=0;i<6;i++)t.O(-1.071+i%2*.266,1.298,6.179+floor(i/2)*.182,.112,.067,.08,0xd79659,0,0,0,0,6)
     image('cafe',0,2.283,7.293,2.693,.479,PI)
     for(let i=0;i<4;i++)profile(1.071+i*.076,1.239,6.365,.042,.127+.04*i,.042,paper,4,8,4)
   })
   // Street vitrine alongside the main portal, with the restaurant
   // names and illuminated blue leaf wall visible on the 42nd approach.
   B(24.319,1.531,-27.193,7.377,5.241,.233,0x754f37,3)
   B(27.837,1.398,-28.221,.341,4.991,2.493,0x493124,3)
   B(24.294,3.382,-28.352,7.242,.106,2.692,linen,7)
   B(24.259,-.347,-28.358,7.297,.176,2.472,walnut,3)
   framed(t,'blue',24.352,1.603,-27.366,6.634,2.927,PI,13)
   for(let s of S){
     const x=24.516+s*1.876
     B(x,.138,-28.472,1.186,.856,.768,linen,2)
     blooms(t,x,.574,-28.457,.203)
     image(s<0?'cloud':'palmer',x,4.235,-29.873,2.781,.521,PI)
   }
 }
 block(0,14.776,-21.41,5.052,2.113)
 block(0,19.159,-25.114,2.461,4.839)
 block(0,19.628,-21.631,1.256,.79)
 block(0,6.098,-24.214,.394,6.223)
 block(0,15.892,-9.347,5.867,1.895)
 block(0,16.411,-13.311,7.114,2.769)
 block(0,19.472,-11.819,1.148,3.059)
 for(let q of [-1,1])actor(14.778+q*.767,-20.061,street,PI,0,'desk')
 actor(19.372,-26.531,street,-H)
 actor(13.888,-9.045,lobby,PI)
 actor(16.649,-9.048,lobby,PI)
 actor(17.964,-12.359,lobby)
 route(7.5,street,[10.517,-27.954],[9.441,-26.486],[11.981,-25.006],[14.411,-24.158],[16.258,-24.718])
 route(5.68,lobby,[7.441,-14.766],[7.701,-12.073],[8.637,-10.163],[11.548,-10.127])
 const fabrics=[0xebe4d6,0x254767,0x27242a,0xf33b6d,0x207076,0x612f46,0xba8862,0x6b6c6d]
 function shoes(t,list){
   const styles=[[0xe9dfd3,0xe04634],[0x272738,0x83e6ed],[0x1f62be,0xe4e3de],[0xa95940,0x302c2f]]
   styles.forEach(([upper,lace],j)=>{
     const entries=list.filter((_,i)=>i%styles.length===j)
     copies(t,'Sneakers '+j,entries,(box,cylinder,vertex,link,fan)=>{
       const sole=[[-.171,0],[-.136,.046],[-.023,.063],[.088,.052],[.161,.046],[.171,-.034],[.135,-.064],[-.1,-.052],[-.151,-.043]]
       const contour=(v,H,c,f)=>sole.map(([x,z],i)=>vertex(x*v,H[i]??H,z*v,c,f))
       const pad=contour(1,[.026,.015,.009,.012,.019,.019,.011,.009,.015],0xeae5df,20)
       const seam=contour(1.024,.052,marble,20),base=contour(.971,.054,upper,4)
       const top=contour(.932,[.073,.086,.118,.159,.155,.142,.149,.091,.085],upper,4)
       const rim=contour(.77,[.078,.089,.126,.163,.159,.149,.151,.099,.089],upper,4)
       fan(pad,true);link(pad,seam);link(base,top);link(top,rim);fan(rim,false)
       box(.092,.144,0,.119,.033,.049,coal,0)
       for(let i=0;i<4;i++)box(-.056+i*.021,.118+i*.008,0,.009,.008,.089,lace,4)
       for(let s of S){
         box(.032,.093,s*.057,.057,.054,.006,lace,4,.053)
         box(.127,.034,s*.051,.055,.016,.003,iron,0)
       }
     })
   })
 }
 function sneakerWall(t,list,x,y,z,w,n,a=0,level=true){
   const {B,G,image}=t
   G(x,y,z,a,()=>{
     B(0,1.731,-.133,w,3.448,.247,0x38343d,1)
     B(0,.241,.132,w-.023,.463,.578,0x242226,1)
     B(0,3.118,.055,w-.094,.467,.234,0x111117,1)
     image(level?'shoes':'sole',0,3.126,.194,min(w-.292,2.436),.391)
     const d=(w-.232)/n
     for(let j=0;j<=n;j++)B((j-n*.5)*d,1.656,.051,.037,2.416,.097,j%3?steel:paper,j%3?1:8)
     for(let j=0;j<5;j++){
       const h=.513+j*.466
       B(0,h,.215,w-.181,.059,.454,0x928e8b,1)
       B(0,h-.023,.451,w-.192,.019,.013,level?paper:cyan,7)
       for(let i=0;i<n;i++){
         const X=(i-(n-1)*.5)*d
         const Z=.241+.042*sin(i+1.532*j)
         list.push([x+X*cos(a)+Z*sin(a),z-X*sin(a)+Z*cos(a),a+.423*cos(i+j*3.61),.784+.334*abs(cos(i-j*1.638)),y+h+.029])
         B(X+.089,h,.448,.086,.029,.01,0xe5e4df,0)
       }
     }
   })
 }
 function racks(t,x,y,z,w,i,a=0){
   const {G,B,R}=t,h=1.787
   G(x,y,z,a,()=>{
     B(0,.079,0,w+.068,.117,.771,0x2c2931,1)
     for(let s of S)R(s*w*.496,.096,0,s*w*.496,h,0,.036,steel,1)
     R(-w*.509,h,0,w*.509,h,0,.04,silver,1)
   })
 }
 // One fabric mesh per cut; slight turns and a dyed instance tint are
 // much cheaper than baking hundreds of individual coats at load time.
 function garmentRun(t){
   const items=[[],[]]
   rackLine.forEach(([x,z],i)=>{
     for(let j=0;j<19;j++){
       const X=x+3.426*(j/18-.5),c=fabrics[(i+floor(j/4))%8]
       items[(i+floor(j/3))%2].push([X,z,H-.423+.074*cos(j),1,shopTop+1.787,c])
     }
   })
   items.forEach((rows,i)=>copies(t,'Apparel '+i,rows,(box,cylinder)=>{
     const g=i?.763:.885
     cylinder(0,-.201,0,.012,.234,brass,1,6)
     for(let s of S){
       box(s*.124,-.19,0,.119,.104,.049,0x856447,3,-s*.224)
       box(s*.236,-.368,0,.138,.273,.094,0xe7e7e8,4,-s*.116)
       box(.131*s,-.303-g*.412,.041,.023,g*.836,.021,0xb7b5b2,4,-s*.047)
     }
     box(0,-.229-g*.5,0,.421,g,.078,white,4)
     box(0,-.213,0,.377,.079,.086,white,4)
     box(.034,-.353,.049,.152,.041,.016,i?0x353538:paper,i?4:7)
   }))
 }
 function windowModelsAt(t,items){
   const styles=[[0xd91c64,0xcc4276],[0x2b4f79,0x928076],[0xf2ede3,0x23262c],[0x1f232f,0x28476f]]
   styles.forEach(([top,base],j)=>{
     const rows=items.filter((v,i)=>i%4===j)
     copies(t,'Display mannequin '+j,rows,(box,cyl,vertex,link,fan)=>{
       function shell(x,y,z,c,f,profile){
         let prev
         for(let [h,w,d,u=0,v=0]of profile){
           const row=Array.from({length:9},(_,i)=>vertex(x+u+w*cos(i*TAU/9),y+h,z+v+d*sin(i*TAU/9),c,f))
           if(prev)link(prev,row)
           else fan(row,false)
           prev=row
         }
         fan(prev,true)
       }
       const skin=0xdcdcd9
       box(0,.028,0,.508,.052,.443,0x373737,1)
       shell(0,0,0,top,4,[[.855,.215,.136],[1.061,.187,.132],[1.28,.193,.148],[1.431,.236,.127],[1.515,.193,.112],[1.555,.101,.087]])
       cyl(0,1.543,0,.061,.126,skin,20,7)
       shell(0,1.739,0,skin,20,[[-.121,.066,.087,0,.026],[-.038,.098,.12,0,.012],[.066,.093,.113],[.123,.069,.073],[.151,.03,.038]])
       box(0,1.376,.151,.143,.041,.009,cream,4)
       for(let s of S){
         const v=s*.119*cos(j*1.78)
         shell(.103*s,0,0,base,4,[[.15,.063,.081,.064*s,v],[.424,.091,.09,.043*s,v*.833],[.56,.088,.083,.034*s,v*.69],[.866,.106,.123],[.952,.086,.093]])
         shell(.168*s,.093,v,skin,20,[[-.036,.088,.127,0,.047],[.043,.077,.144,0,.047],[.092,.068,.087]])
         shell(.222*s,1.41,0,top,4,[[-.482,.057,.068,.033*s,.086],[-.248,.083,.088,.068*s,v*.443],[.049,.081,.079],[.094,.068,.075,-.033*s]])
         shell(.249*s,.879,.091,skin,20,[[-.058,.038,.032],[-.017,.057,.047],[.067,.047,.044]])
       }
     })
   })
 }
 function gallery(t){
   const {G,B,P,trim,image,R}=t
   for(let [z,n] of [[-17.772,1],[-13.951,2],[-10.329,3]]){
     const y=northGrade(z)
     G(5.901,y,z,H,()=>{
       B(0,1.457,.069,2.326,3.076,.156,0x382a25,1)
       trim(0,1.442,.143,2.41,3.067,bronze,1,.086,.092)
       for(let s of S){
         B(s*.531,1.348,.155,1.043,2.761,.076,0x734e39,3)
         B(s*.988,1.391,.186,.051,2.592,.026,bronze,6)
         B(s*1.303,1.186,.061,.118,.391,.087,iron,1)
         B(s*1.304,1.227,.117,.046,.056,.026,gold,7)
       }
       image('lift1',0,2.844,.184,.759,.182)
     })
   }
   B(14.774,.806,-19.868,.726,.942,.073,taupe,1)
   image('jewel',14.776,.806,-19.923,.596,.596,PI)
 }
 const windowModels=[[-18.838,-28.157],[-15.072,-28.185],[-7.537,-28.142],[-3.768,-28.189],[3.773,-28.211]]
 const mirrors=[[-24.824,-21.495],[-23.841,-18.156],[-22.827,-14.869]]
 const rackLine=[[-15.518,-14.565],[-10.096,-14.565],[-4.637,-14.565],[.517,-14.565],
   [-7.144,-8.893],[-.946,-8.893],[5.229,-8.893],[11.364,-8.893],[17.551,-8.893],[23.417,-8.893],
   [7.531,-20.965],[14.187,-20.965],[20.849,-20.965]]
 const kiosks=[[-11.86,-27.235,0],[-.167,-26.886,1],[-17.958,-15.804,0],[-.145,-15.569,1],[-2.814,-6.063,0]]
 const fitting=[[-13.577,-4.16],[-8.723,-4.16]]
 for(let [x,z]of [...windowModels,...mirrors])for(let n of [0,1])block(n,x,z,1.327,1.156)
 for(let [x,z]of rackLine)block(1,x,z,3.672,1.033)
 for(let [x,z]of kiosks)for(let n of [0,1])block(n+(n===0&&z>-11?2:0),x,z,1.414,1.181)
 for(let [x,z]of fitting)block(2,x,z,2.462,1.158)
 block(0,-9.655,-11.927,24.312,1.062)
 block(0,4.954,-21.411,1.161,14.415)
 block(0,1.846,-20.242,1.146,4.499)
 block(0,-9.962,-27.492,9.386,1.158)
 block(0,-10.071,-15.687,8.617,1.268)
 block(1,-3.918,-17.616,3.286,.709)
 block(1,-17.311,-21.379,2.031,5.41)
 block(1,9.309,-1.531,34.916,1.428)
 block(1,26.948,-15.312,1.342,24.513)
 for(let j=0;j<6;j++)block(1,7.541+j*3.769,-28.182,1.352,1.186)
 block(1,10.943,-14.683,11.869,1.443)
 block(2,-11.722,-10.196,15.719,.979)
 block(2,-3.617,-4.181,1.146,3.718)
 actor(3.101,-20.641,street,-H,0,'desk')
 actor(11.336,-13.349,shopTop,PI,0,'desk')
 actor(-9.356,-15.749,retailGrade(-15.749),PI)
 route(11.8,street,[-21.365,-27.239],[-20.033,-25.964],[-15.451,-25.524],[-6.812,-25.613],[-2.455,-24.516],[.188,-22.041])
 route(12.03,shopTop,[-3.116,-23.595],[1.186,-25.881],[6.686,-25.937],[13.815,-25.461],[21.337,-26.341])
 route(11.97,shopTop,[-16.111,-12.147],[-7.44,-12.169],[-1.419,-11.167],[5.329,-12.172],[16.557,-11.316])
 route(10.13,boot,[-17.441,-5.982],[-14.461,-7.826],[-8.512,-7.381],[-5.472,-7.497])
 function runColumn(t,x,h,z,i,high,mark=false){
   const {B,R,G,image}=t
   const d=high-h
   B(x,h+d*.5,z,1.107,d,.913,0x171821,1)
   for(let s of S){
     G(x,h,z,s>0?0:PI,()=>{
       B(0,1.344,.481,1.074,2.609,.074,0x080a0f)
       image(i?'runner':'jazz',0,1.367,.529,1.041,2.468,0,12)
       image('court',0,3.266,.477,.787,.764)
     })
     G(x,h,z,s*H,()=>{
       B(0,1.695,.57,.917,3.18,.081,0x111322)
       image('JD',0,1.566,.623,1.231,.599)
       image('42nd',0,.53,.623,.779,.243)
     })
   }
   if(mark)t.hoop(x,h+3.593,z,1.165,.041,paper,8,24)
 }
 function grid(t,x,z,X,Z,h,scale=1){
   const {B}=t
   const rows=ceil((Z-z)/(2.947*scale)),cols=ceil((X-x)/(3.872*scale))
   for(let i=0;i<cols;i++){
     const c=x+(i+.5)*(X-x)/cols
     B(c,h,(z+Z)*.5,.127,.249,Z-z,0x181719,1)
     for(let j=0;j<rows;j++){
       const q=z+(j+.5)*(Z-z)/rows
       light(t,c,h-.2,q,.128,0xf4ede0)
       if(!i)B((x+X)*.5,h+.153,q,X-x,.124,.096,iron,1)
     }
   }
 }
 function counter(t,x,y,z,w,a=0){
   const {G,B,R,image}=t
   G(x,y,z,a,()=>{
     B(0,.568,0,w,1.029,1.019,0x38353b,1)
     B(0,1.121,.022,w+.062,.086,1.148,silver,1)
     B(0,.156,.517,w-.049,.047,.067,paper,7)
     image('here',0,.674,.532,min(1.687,w-.214),.298)
     for(let s of S){
       const X=s*w*.242
       R(X,1.161,-.176,X,1.416,-.117,.047,ink,1)
       B(X,1.412,-.148,.518,.346,.047,coal,1,0,-.157)
       B(X,1.398,-.178,.47,.317,.012,steel,7,0,-.157)
       B(X+.164,1.217,.398,.18,.124,.249,0x232424,1)
       B(X+.164,1.291,.398,.144,.015,.222,0x718697,7)
     }
   })
 }
 function plinth(t,people,x,y,z,i,a=PI){
   const {G,B,image}=t
   G(x,y,z,a,()=>{
     B(0,.129,0,1.265,.227,1.013,0x181922,1)
     B(0,.261,0,1.264,.045,1.006,paper,7)
     for(let s of S)B(s*.545,.162,.515,.052,.093,.027,i%2?cyan:orange,7)
     people.push([x,z,a,.862+.151*cos(i*3.927),y+.307])
     image('JD',0,.135,.541,.867,.149)
   })
 }
 function retail(t){
   const {B,plate,join,edge,image,R,trim}=t
   for(let [a,b]of [[-29.877,-18.07],[-18.07,-11.203]]){
     join([[west(a)-.154,retailGrade(a),a],[5.683,retailGrade(a),a]],
          [[west(b)-.154,retailGrade(b),b],[5.683,retailGrade(b),b]],0x7b7a7d,14)
   }
   B(5.437,1.967,-20.571,.327,5.919,18.554,0x191b22,1)
   B(-8.604,2.021,-11.226,28.671,5.463,.299,0x282930,1)
   const t1=flights[0],voidRing=rect(t1.x-.129,t1.z-2.573,t1.X-.017,t1.z+2.573)
   plate(main,shopTop,0x867d7c,14,[voidRing])
   plate(main,shopTop-.38,0x191920,0,[voidRing])
   edges(voidRing,([x,z],[X,Z],i)=>{
     lines(t,x,z,X,Z,shopTop-.389,shopTop-.027,steel,1,.121)
     if(i===1)return
     edge(x,z,X,Z,w=>{
       B(0,shopTop+.061,0,w,.102,.171,iron,1)
       B(0,shopTop+1.098,0,w,.074,.112,silver,1)
       t.P(0,shopTop+.559,.017,w,1.058,glass,9)
       for(let j=0,m=ceil(w/1.427);j<m;j++)B(w*(j/m-.5),shopTop+.587,.028,.066,1.123,.077,steel,1)
     })
   })
   plate(main,10.216,0x1a1a21)
   grid(t,-22.421,-29.081,5.176,-24.111,4.341)
   grid(t,-22.217,-18.598,5.142,-11.581,4.333)
   grid(t,-18.669,-28.999,27.814,-12.314,9.737,1.12)
   grid(t,-18.649,-12.401,27.819,-.4,9.745,1.121)
   for(let [x,z,i]of kiosks){
     if(z< -11)runColumn(t,x,retailGrade(z),z,i,4.821)
     runColumn(t,x,shopTop,z,i,10.211,x<0)
   }
   for(let [x,z,h,w]of [[-9.962,-27.492,street,9.386],[-10.071,-15.687,retailGrade(-15.687),8.617]]){
     B(x,h+.166,z,w,.254,.977,iron,1)
     B(x,h+.373,z,w-.081,.238,1.067,0xbb9375,20)
     for(let j=1;j<7;j++)B(x+w*(j/7-.5),h+.493,z,.018,.019,1.017,0x725141,1)
   }
   for(let i=0;i<2;i++){
     const y=i?9.176:3.857,z=i?-18.331:-26.667
     R(-21.46,y,z,i?27.862:5.177,y,z,.074,0x832a1f,1,8)
     R(-21.46,y-.073,z+.476,i?27.862:5.177,y-.073,z+.476,.131,iron,1,8)
     for(let j=0;j<(i?13:7);j++){
       const x=-19.84+j*3.75
       R(x,y-.259,z+.473,x,y+.559,z+.473,.027,silver,1,5)
       B(x,y-.218,z+.476,.077,.05,.482,silver,1)
     }
   }
   B(-9.949,.849,-28.244,9.173,3.432,.136,black,1)
   image('runner',-9.95,.882,-28.336,8.975,3.219,PI,12)
   for(let i=0;i<4;i++)t.hoop(-16.458+i*3.732,8.503,-21.361,1.251,.044,i%2?cyan:paper,8,22)
   B(-3.919,5.887,-17.612,3.234,1.388,.646,ink,1)
   image('L2',-3.914,5.852,-17.956,2.078,.442,PI)
   framed(t,'jazz',-3.912,7.232,-17.619,3.142,2.01,PI,12,silver)
   counter(t,1.89,street,-20.187,4.381,-H)
   counter(t,11.015,shopTop,-14.637,11.543,PI)
   B(11.027,7.693,-14.497,11.521,1.231,.251,coal,1)
   image('here',11.056,7.719,-14.652,3.484,.614,PI)
   for(let s of S){
     B(11.027+5.64*s,8.716,-14.496,.089,2.836,.124,silver,1)
     image('court',11.006+s*4.448,7.715,-14.657,1.076,1.088,PI)
   }
   const list=[],people=[]
   t.k.phases(function sneakerRoom(){
     for(let j=0;j<3;j++)sneakerWall(t,list,-17.738+j*8.139,retailGrade(-11.938),-11.61,8.067,11,PI)
     sneakerWall(t,list,4.944,street,-21.401,12.571,17,-H)
   },function apparel(){
     for(let j=0;j<3;j++)sneakerWall(t,list,26.963,shopTop,-22.792+j*7.577,7.478,11,-H)
     for(let j=0;j<4;j++)sneakerWall(t,list,-3.612+j*8.584,shopTop,-1.366,8.427,12,PI)
     shoes(t,list)
   },function softgoods(){
     rackLine.forEach(([x,z],i)=>racks(t,x,shopTop,z,3.644,i))
     garmentRun(t)
   },...[0,1,2].map(j=>function showroom(){
     for(let [i,[x,z]]of [...windowModels,...mirrors].entries()){
       const a=i<5?PI:atan2(-1,bway)
       if(j===0)plinth(t,people,x,retailGrade(z),z,i,a)
       if(j===1)plinth(t,people,x,shopTop,z,i+2,a)
     }
     if(j===2)for(let i=0;i<6;i++)plinth(t,people,7.541+i*3.769,shopTop,-28.182,i+4)
   }),function models(){windowModelsAt(t,people)})
 }
 function skechers(t){
   const {B,P,plate,image}=t
   plate([[west(-11.137)-.156,-11.137],[west(-.173)-.173,-.173],[-2.113,-.173],[-2.113,-11.137]],boot,0xadacaa,14)
   B(-2.128,2.326,-5.539,.311,5.457,10.883,0x0e2642,1)
   B(-10.937,2.227,-.173,17.668,5.431,.207,0x253854,1)
   B(-11.499,2.419,-11.063,19.066,5.026,.222,0x334966,1)
   grid(t,-19.666,-10.814,-2.231,-.33,4.283)
   const list=[]
   for(let j=0;j<2;j++){
     sneakerWall(t,list,-15.329+j*7.459,boot,-10.698,7.371,11,0,false)
     sneakerWall(t,list,-15.161+j*7.116,boot,-.431,7.041,11,PI,false)
   }
   shoes(t,list)
   for(let [x,z]of fitting){
     B(x,boot+.241,z,2.363,.423,1.016,0x363a43,1)
     B(x,boot+.463,z,2.439,.199,1.158,0x2458a3,20)
   }
   runColumn(t,-2.814,boot,-6.063,0,4.717)
   counter(t,-3.736,boot,-4.146,3.559,-H)
   image('sole',-4.481,2.603,-4.19,3.134,.571,-H)
   for(let s of S)t.hoop(-10.647+3.192*s,3.017,-5.684,1.694,.058,cyan,7,26)
 }
 function bedside(t,x,z,h){
   const {R,B,profile}=t
   B(x,h+.299,z,.856,.544,.742,0x4f372b,3)
   B(x,h+.589,z,.906,.067,.803,0x624c42,1)
   B(x-.451,h+.43,z,.038,.197,.695,0x5c483b,3)
   B(x-.495,h+.424,z,.037,.031,.211,brass,1)
   profile(x,h+.624,z,.136,.082,.133,brass,1,10)
   R(x,h+.701,z,x,h+1.103,z,.031,brass,1,10)
   profile(x,h+1.079,z,.228,.423,.248,0xf4d6a2,7,16,5)
   R(x,h+1.498,z,x,h+1.526,z,.171,paper,8,13)
 }
 function suiteHall(t){
   const {G,B,plate,image,P,trim}=t,h=suite
   const w=[[-17.029,-15.099],[12.87,-15.099],[12.87,-11.796],[-17.029,-11.796]]
   plate(w,h,0x756257,18)
   plate(w,h+3.158,0xf0ded1,2)
   B(-2.111,h+1.628,-11.796,29.964,3.351,.164,0xb2987c,2)
   B(-16.967,h+1.574,-13.477,.179,3.21,3.194,0x583726,3)
   B(-15.073,h+1.606,-15.105,3.986,3.262,.196,0xb2987c,2)
   B(.862,h+1.61,-15.102,23.821,3.264,.187,0xb2987c,2)
   B(-12.192,h+2.971,-15.119,2.426,.795,.178,taupe,2)
   liftBox(t,h,3.175)
   lift(t,h,11)
   G(-12.207,h,-15.026,0,()=>{
     for(let s of S){
       B(s*1.036,1.321,.025,.133,2.673,.257,walnut,3)
       B(s*.966,1.324,.126,.036,2.663,.071,brass,1)
     }
     B(0,2.634,.033,2.144,.141,.254,walnut,3)
     B(0,.049,.009,2.086,.091,.211,brass,1)
     B(-.998,1.308,-.949,.072,2.567,1.878,0x4d352a,3)
     B(-.932,1.061,-1.69,.141,.072,.282,brass,6)
     B(1.481,1.576,.071,.531,.688,.092,0x402c24,3)
     image('lift11',1.476,1.614,.144,.994,.353)
   })
   for(let j=0;j<5;j++){
     const x=-7.023+j*3.521
     for(let s of S){
       G(x+(s>0?.417:0),h,-13.474-1.558*s,s>0?0:PI,()=>{
         B(0,1.23,.079,1.218,2.492,.147,0x513625,3)
         trim(0,1.247,.103,1.324,2.579,bronze,1,.073,.166)
         B(.437,1.022,.184,.071,.257,.044,brass,6)
         B(.364,1.075,.236,.212,.038,.098,brass,1)
         image('jewel',.891,1.746,.104,.236,.246)
       })
     }
     light(t,x,h+3.082,-13.391,.082,paper)
   }
   framed(t,'blue',-16.851,h+1.689,-13.466,2.752,1.741,H)
   for(let j=0;j<2;j++){
     const x=j?-12.519:8.613
     light(t,x,h+3.076,-13.473,.096,paper)
   }
 }
 function suiteRoom(t){
   const {G,B,O,R,image,trim,plate,profile}=t,h=suite
   const plan=[[-28.169,-29.608],[-23.885,-15.113],[-9.317,-15.113],[-9.317,-29.608]]
   plate(plan,h,0x947562,26)
   plate(plan,h+3.332,0xd8c8b7,0)
   B(-9.341,h+1.692,-22.329,.174,3.467,14.618,0xcfc1ae,2)
   B(-18.66,h+1.681,-15.224,10.321,3.442,.139,0xb9a799,2)
   B(-10.124,h+1.681,-15.195,1.527,3.442,.125,0xb9a799,2)
   B(-15.736,h+1.701,-20.011,.264,3.423,9.719,0xb6a593,2)
   B(-15.738,h+3.043,-26.536,.239,.674,3.364,0xb6a593,2)
   // Upholstered bed and floating walnut head wall. Layered corner
   // bolsters and an offset throw break up the expanse of white linen.
   G(-9.502,h,-22.637,-H,()=>{
     B(0,1.823,.131,5.951,2.949,.112,0xf5dabc,7)
     B(0,1.713,.197,5.619,2.986,.138,0x775239,1)
     trim(0,1.638,.285,5.514,2.629,0x52332b,3,.106,.164)
     B(0,1.348,.348,5.307,2.156,.064,0xb09380,20)
     B(0,.196,1.688,2.316,.301,2.77,0x45281c,3)
     pad(t,0,.324,1.784,2.439,.287,2.677,0xb8a393,4)
     pad(t,0,.537,1.811,2.362,.231,2.542,marble,4)
     pad(t,0,.678,2.077,2.433,.157,2.214,paper,4)
     for(let s of S){
       for(let i=0;i<2;i++){
         B(.547*s,.874,.718+.258*i,1.099,.644,.273,0xfaf3e6,4,0,.221)
         O(.547*s,.889,.784+.258*i,.554,.351,.154,0xf9f5ed,4,0,.221)
       }
       B(s*1.579,1.053,.423,.234,.145,.026,bronze,1)
       B(s*1.578,1.049,.437,.157,.092,.026,silver,1)
     }
     for(let j=0;j<3;j++)B(0,.802,.914+.078*j,.726,.431,.164,linen,4,0,.188)
     B(0,.757,2.666,2.478,.061,.412,0x806655,4)
     B(0,.798,2.436,2.416,.024,.049,brown,4)
     for(let s of S)B(s*1.22,.522,2.666,.077,.492,.42,0x806655,4)
   })
   B(-12.498,h+.009,-22.861,5.017,.014,6.074,0xc9b7a2,18)
   for(let s of S)bedside(t,-10.453,-22.632+s*1.824,h)
   B(-15.593,h+1.611,-22.073,.059,1.501,2.729,0x241d21,1)
   B(-15.555,h+1.613,-22.073,.038,1.406,2.586,0x1a1c22,16)
   B(-15.283,h+.86,-22.082,.759,.102,4.226,0x705246,3)
   B(-15.399,h+.448,-22.094,.527,.771,4.138,0x5e4332,3)
   B(-9.998,h+1.626,-17.557,1.007,3.322,3.826,0x7a6046,3)
   for(let j=0;j<3;j++){
     B(-10.535,h+1.378,-16.397-j*1.193,.123,2.752,1.137,0x724c34,3)
     B(-10.656,h+1.278,-16.704-j*1.193,.115,.721,.062,brass,1)
   }
   B(-20.203,h+.022,-22.511,7.027,.039,8.807,0xa6856f,18)
   sofa(t,-16.577,-21.811,h,-H,4.156,0xb79378,false,2)
   framed(t,'blue',-15.987,h+1.982,-21.793,4.674,1.132,-H)
   for(let s of S){
     sofa(t,-21.78,-21.961+s*1.261,h,H+s*.381,1.198,0xcfb79f,false,1)
     tea(t,-16.824,h,-21.868+s*2.751,.473,.656,0x825538,1)
   }
   B(-19.382,h+.286,-21.942,1.481,.473,2.734,0x573524,3)
   B(-19.392,h+.531,-21.934,1.542,.074,2.843,0x664533,1)
   B(-19.288,h+.599,-21.47,.634,.061,.427,paper,4)
   B(-19.242,h+.664,-21.52,.523,.073,.407,brown,3,.163)
   B(-19.447,h+.604,-22.739,.876,.062,.527,bronze,1)
   for(let s of S)coupe(t,-19.439+s*.221,h+.636,-22.757)
   blooms(t,-19.376,h+.574,-21.025)
   B(-19.001,h+.829,-15.986,6.273,.143,1.121,0x755439,2)
   B(-19.034,h+.416,-15.739,6.129,.789,.767,0x382622,3)
   framed(t,'raspberry',-18.929,h+1.792,-15.467,5.382,1.263,PI)
   B(-17.147,h+1.109,-15.974,.563,.503,.706,steel,1)
   for(let i=0;i<4;i++)profile(-17.979-i*.213,h+.932,-16.128,.084,.147,.084,paper,4,9,1)
   blooms(t,-21.513,h+.896,-16.037,.141)
   for(let j=0;j<5;j++){
     const x=-11.404-j*3.684
     B(x,h+3.226,-28.732,3.367,.071,.228,warm,7)
     for(let i=0;i<3;i++){
       const z=-26.939+i*5.479
       if(x>west(z)+.758)light(t,x,h+3.274,z,.079)
     }
   }
 }
 block(5,-10.028,-17.471,1.268,3.826)
 block(5,-11.217,-22.649,3.532,4.826)
 block(5,-15.707,-20.081,.418,9.724)
 block(5,-15.28,-22.091,.763,4.277)
 block(5,-16.613,-21.799,1.256,6.541)
 block(5,-21.836,-21.926,1.517,3.948)
 block(5,-19.407,-21.937,1.568,2.881)
 block(5,-19.155,-15.946,6.337,1.172)
 const supper=[],salon=[],diningChairs=[],wineSeats=[],martini=[]
 function dine(data,x,z,n=2,a=0,active=false){
   const banquet=data===salon
   const r=banquet?.843:.618,h=dining,v=banquet?1.321:1.008
   data.push([x,z,r,n,a])
   block(3,x,z,2*(n===2?.671:v+.236),2*(v+.207))
   for(let i=0;i<n;i++){
     const t=a+TAU*i/n,u=x+sin(t)*v,b=z+cos(t)*v
     diningChairs.push([u,b,t+PI,1-.137*(i%3),h])
     if(active&&(i%3!==1||n===2))actor(u,b,h,t+PI,.492)
   }
 }
 for(let [x,z,n,a,on]of [
   [-23.767,-26.747,4,-.118,true],[-22.518,-23.719,2,-.234,false],[-21.574,-20.542,2,-.251,true],
   [-19.121,-26.641,4,.392,true],[-17.216,-22.821,4,.267,false],
   [-14.389,-26.751,2],[-12.274,-26.748,2,0,true],[-10.155,-26.749,2],
   [-14.418,-19.905,2],[-11.767,-19.897,2,0,true],
   [-5.341,-26.782,2],[-3.179,-26.783,2],[-5.323,-19.811,2,0,true],[-3.143,-19.823,2]
 ])dine(supper,x,z,n,a,on)
 for(let x of [16.159,21.258,25.433])for(let z of [-25.437,-20.071,-14.472])dine(salon,x,z,6,.13,false)
 for(let [q,x,z,w,d]of [
   [3,-.327,-25.242,.193,7.538],[3,5.474,-24.98,8.587,1.287],
   [3,5.759,-27.967,10.719,1.347],[3,12.879,-23.246,.244,12.314],
   [3,12.894,-12.271,.231,5.353],[3,3.571,-19.456,6.527,3.097],
   [3,-8.026,-20.413,1.384,5.188],[3,-12.619,-17.307,15.727,.248],
   [3,-21.192,-13.311,3.487,4.289],[3,-2.252,-10.407,18.262,1.272],
   [3,4.286,-15.797,2.096,.916],[3,-11.198,-24.411,1.142,1.114]
 ])block(q,x,z,w,d)
 block(3,5.447,-23.356,8.816,1.163)
 for(let i=0;i<9;i++){
   const x=1.676+i*.957
   wineSeats.push([x,-23.421,PI,1,dining])
   if(i===1||i===2||i===5||i===8)actor(x,-23.386,dining,PI,.749)
 }
 actor(6.576,-26.162,dining,0,0,'desk')
 actor(4.282,-16.633,dining,PI,0,'desk')
 route(11.172,dining,[7.346,-13.464],[5.568,-13.189],[-8.164,-13.533],[-16.162,-13.062])
 route(8.367,dining,[-20.238,-24.638],[-19.639,-21.532],[-18.416,-19.354],[-17.547,-18.274])
 route(9.167,dining,[8.187,-20.976],[10.724,-21.177],[11.437,-23.838],[11.711,-26.488])
 function wickerChairs(t,set,high=false,c=0xad9072){
   copies(t,high?'Lounge stools':'Dining chairs',set,(box,cylinder,vertex,link,fan)=>{
     const legs=high?.734:.449
     for(let s of S)for(let q of S)box(.218*s,legs*.5,.202*q,.041,legs,.042,0x392d22,1,-s*.035,-q*.031)
     if(high)for(let s of S){
       box(0,.284,.213*s,.449,.032,.041,brass,1)
       box(.223*s,.29,0,.034,.033,.452,brass,1)
     }
     box(0,legs-.027,0,.561,.063,.524,brown,1)
     box(0,legs+.034,0,.552,.105,.511,c,4)
     const d=high?.25:.421
     const arc=(h,r)=>Array.from({length:12},(_,j)=>{
       const a=PI-1.677+j*3.354/11
       return vertex(r*sin(a),h,r*cos(a),c,4)
     })
     const a=arc(legs,.301),b=arc(legs+d,.346),h=arc(legs+d,.286),e=arc(legs,.263)
     link(a,b);link(b,h);link(h,e)
   })
 }
 function settings(t,points){
   copies(t,'Place settings',points,(box,cylinder,vertex,link,fan)=>{
     cylinder(0,.004,0,.131,.026,paper,2,12)
     box(-.018,.048,-.016,.096,.028,.157,marble,4)
     for(let s of S){
       box(s*.162,.014,0,.012,.019,.201,silver,1)
       box(s*.162,.022,-.074,.027,.017,.062,silver,1)
     }
     cylinder(.122,.007,-.169,.046,.009,silver,1)
     cylinder(.122,.012,-.169,.007,.128,silver,1,5)
     cylinder(.122,.117,-.169,.047,.069,0xba9874,19,7)
     cylinder(.122,.183,-.169,.056,.017,0xdfdbd2,1,7)
   })
 }
 function roundTables(t,group){
   const {R,O,B,plate,join}=t,h=dining
   const points=[]
   for(let [x,z,r,n,a]of group){
     R(x,h,z,x,h+.774,z,.073,bronze,1)
     R(x,h,z,x,h+.042,z,r*.521,0x42352c,1,10)
     R(x,h+.718,z,x,h+.781,z,r,0xeee4d7,4,22)
     const edge=(rh,y,out)=>Array.from({length:25},(_,i)=>{
       const u=i*PI/12,flute=out?.048*cos(8*u):0
       return [x+(rh+flute)*sin(u),h+y+(out?.043*sin(4*u):0),z+(rh+flute)*cos(u)]
     })
     join(edge(r+.056,.371,true),edge(r,.779,false),0xefe2d4,4)
     for(let j=0;j<n;j++){
       const u=a+j*TAU/n
       points.push([x+(r-.198)*sin(u),z+(r-.198)*cos(u),u,1,h+.791])
     }
     taper(t,x,h+.789,z)
   }
   settings(t,points)
 }
 function barWall(t,x,z,y,w,h,shelf=true){
   const {B,R,profile,P}=t
   B(x,y+h*.5,z,w,h,.259,0x3e2824,3)
   for(let j=0;j<4;j++){
     B(x+w*((j+.5)*.25-.5),y+h*.521,z+.146,w*.247,h*.913,.073,shelf?0x74716e:0xb2d3d8,shelf?1:27)
     if(j)B(x+w*(j*.25-.5),y+h*.498,z+.236,.067,h*.94,.163,bronze,1)
   }
   B(x,y+.494,z+.386,w-.067,.955,.584,0x533d33,3)
   const items=[]
   for(let j=0;j<(shelf?4:2);j++){
     const v=y+1.057+j*.434
     B(x,v-.058,z+.41,w-.234,.073,.446,0x747372,1)
     B(x,v-.104,z+.585,w-.247,.021,.049,shelf?warm:paper,7)
     for(let i=0,n=round((w-.359)/.193);i<n;i++){
       if((i*3+j*17)%11===1)continue
       const a=x+(i-(n-1)*.5)*(w-.389)/n
       items.push([a,z+.362+.133*cos(i*j*.772),0,.548+.451*abs(cos(i*.77+j)),v])
     }
   }
   for(let i=0;i<3;i++){
     const c=[0x315338,0x963a25,0x927645][i]
     copies(t,'Bar bottles '+i,items.filter((a,j)=>j%3===i),(box,cylinder)=>{
       cylinder(0,0,0,.058,.23+i*.012,c,19,7)
       cylinder(0,.221,0,.026,.126,c,19,6)
       cylinder(0,.089,0,.059,.093,i===2?linen:marble,4,7)
       cylinder(0,.336,0,.029,.029,brass,1,6)
     })
   }
 }
 function fourth(t){
   const {B,R,P,G,plate,image,trim,edge,pipe,profile}=t,h=dining
   plate(main,h,0x59412f,26)
   plate(main,h+3.197,0xefe4d6)
   B(13.137,h+.036,-19.172,27.637,.046,20.381,0x756456,18)
   B(27.546,h+1.669,-19.227,.537,3.589,20.327,0xc2ac91,2)
   B(2.451,h+1.682,-9.046,50.037,3.5,.273,0xb39a81,2)
   B(-12.604,h+1.623,-17.298,15.774,3.307,.253,0x917355,3)
   B(-21.182,h+1.621,-13.273,3.311,3.377,4.143,0x80644d,3)
   for(let i=0;i<3;i++)framed(t,i%2?'blue':'raspberry',-17.659+i*5.041,h+1.697,-17.107,4.361,1.569,0)
   for(let [a,b]of [[-29.469,-17.076],[-14.918,-9.11]]){
     B(12.895,h+1.623,(a+b)*.5,.272,3.357,b-a,0x5e412f,3)
     B(12.759,h+1.629,(a+b)*.5,.124,3.304,b-a-.211,0xac9578,28)
   }
   liftBox(t,h,3.184)
   lift(t,h,4)
   edge(...main[3],...main[0],w=>{
     const d=w/15
     for(let j=0;j<15;j++){
       const x=(j-7)*d
       for(let s of S){
         B(x+s*1.272,h+1.556,-.808,.749,3.101,.196,j>7?0x1d2932:0x857661,28)
         B(x+s*.952,h+1.552,-.889,.264,3.129,.195,j>7?0x18212a:taupe,28)
       }
       B(x,h+3.086,-.973,d-.147,.059,.267,0xffdac2,7)
     }
   })
   edge(...main[0],...main[1],w=>{
     for(let j=0;j<6;j++)for(let s of S)B((j-4)*w/9+s*1.203,h+1.617,-.772,.597,3.226,.178,0x202732,28)
   })
   for(let i=0;i<3;i++){
     const x=[-14.278,4.386,20.031][i],w=[15.442,10.239,11.99][i]
     B(x,h+3.099,-23.092,w,.112,9.805,i===1?0x392b22:0xcdbaa1,i===1?1:2)
     for(let s of S){
       B(x,h+3.021,-23.093+s*4.837,w+.094,.092,.223,warm,7)
       B(x+s*(w*.5-.104),h+3.019,-23.091,.199,.087,9.367,0xffdda1,7)
     }
     for(let j=0;j<4;j++)for(let s of S)light(t,x+w*((j+.5)/4-.5),h+2.966,-23.029+s*3.882,.067)
   }
   for(let i=0;i<11;i++)light(t,-17.472+i*2.541,h+3.103,-13.597,.108)
   // The library and its oiled walnut casework close the south end of
   // the lift gallery. The long corridor remains clear to both rooms.
   B(-2.231,h+1.512,-9.913,18.227,3.041,1.12,0x483428,3)
   B(-2.234,h+.583,-10.531,18.087,1.221,.216,0x573826,3)
   const rng=t.k.rng(66476)
   for(let j=0;j<3;j++){
     const y=h+1.274+j*.469
     B(-2.226,y,-10.529,18.018,.079,.576,bronze,1)
     for(let i=0;i<48;i++){
       const x=-10.876+.364*i
       if(x> -4.532&&x<.189)continue
       const H=.19+.212*rng()
       B(x,y+H*.5+.046,-10.589,.162+.133*rng(),H,.235,[0x926d48,0x683921,0x8f7d58,0x7a3c33][i%4],4,0,0,.021*rng())
     }
   }
   image('library',-2.109,h+1.866,-10.844,3.147,.462,PI)
   B(4.263,h+.513,-15.777,2.219,1.134,.991,0x4e3125,3)
   B(4.263,h+1.082,-15.747,2.348,.084,1.098,0xbaa791,1)
   image('palmer',4.246,h+.682,-15.264,1.904,.284)
   blooms(t,4.859,h+1.128,-15.802,.142)
   B(-.316,h+1.618,-25.226,.237,3.251,7.462,0x726054,28)
   B(-8.041,h+1.664,-20.42,1.273,3.341,5.071,0x664535,3)
   image('palmer',-8.712,h+1.741,-20.417,3.664,.497,-H)
   for(let j=0;j<18;j++)B(-8.681,h+1.589,-22.702+j*.268,.063,3.119,.097,0x88613d,3)
   for(let i=0;i<4;i++)light(t,-16.58+i*1.816,h+2.958,-23.211,.061)
   // Bent LED ribbon suspended over a wine and flower cart.
   const ribbon=[]
   for(let j=0;j<55;j++){
     const a=TAU*j/54
     ribbon.push([-13.111+2.374*cos(a),h+2.628+.279*sin(3*a),-23.157+.494*sin(a)])
   }
   pipe(ribbon,.028,0xffdea6,8,6)
   for(let s of S)R(-13.117+s*2.364,h+2.606,-23.158,-13.117+s*2.364,h+3.132,-23.158,.009,brass,1,5)
   B(-11.198,h+.407,-24.411,.877,.811,.848,0x745438,3)
   blooms(t,-11.198,h+.839,-24.407,.194)
   barWall(t,5.761,-28.107,h,10.653,3.123)
   B(5.514,h+.487,-24.982,8.57,.969,1.212,0x473526,2)
   B(5.508,h+1.022,-24.983,8.704,.097,1.316,0x543d2f,1)
   B(5.521,h+.133,-24.374,8.418,.114,.083,marble,7)
   image('game',5.636,h+2.722,-27.448,4.447,.406)
   for(let i=0;i<9;i++)coupe(t,1.713+i*.947,h+1.076,-24.769,i%2?0xcd7258:0xefc566)
   for(let x of [1.61,3.959,6.368,8.696]){
     R(x,h+2.213,-24.881,x,h+3.143,-24.881,.013,iron,1)
     profile(x,h+1.934,-24.878,.128,.322,.117,0xffdb92,7,10,1)
   }
   G(3.616,h,-19.433,0,()=>{
     sofa(t,0,-1.068,0,0,5.862,0x6e564b,false,3)
     sofa(t,0,1.041,0,PI,5.893,0xbba999,false,2)
     for(let x of [-1.641,0,1.648])tea(t,x,0,0,.391,.573,0x9a7e64,1)
   })
   for(let j=0;j<4;j++){
     const v=15.827+j*3.131
     B(v,h+1.572,-9.264,2.44,3.133,.211,0x644535,3)
     framed(t,j%2?'blue':'raspberry',v,h+1.748,-9.421,2.127,1.193,PI)
   }
   image('salon',13.062,h+1.681,-19.876,2.187,.38,H)
   t.k.phases(function dining(){roundTables(t,supper)},
     function banquet(){roundTables(t,salon)},
     function chairs(){
       wickerChairs(t,diningChairs,false,0xab8063)
       wickerChairs(t,wineSeats,true,0x5f4336)
     })
 }
 const lounges=[
   // West and east roof pods have stone parapets of their own.
   [-22.801,-24.023,H-.261,2.361,1],
   [-18.746,-24.966,-H,1.656,0],
   [16.776,-24.521,H,2.187,1],[23.539,-24.586,-H,2.346,1],
   [19.817,-25.213,0,3.677,3],
   [-12.148,-21.894,0,3.118,3],[-5.176,-21.892,0,3.073,3],
   [1.543,-21.897,0,3.147,3],[10.298,-21.886,0,3.194,3],
   [19.539,-21.898,0,3.326,3],[24.563,-21.856,0,2.493,2],
   [-11.927,-18.262,PI,2.921,0],[-5.124,-18.262,PI,2.873,0],
   [10.298,-18.273,PI,3.117,2],[19.318,-18.266,PI,3.127,0],
   [-17.926,-17.949,H-.297,2.463,2],[-16.714,-13.687,H-.297,2.463,1],
   [-16.811,-7.268,H-.298,2.661,1],
   [-12.984,-3.238,H-.296,2.251,2],[-10.211,-1.521,PI,3.121,2],
   [-7.013,-3.047,-H,1.921,2]
 ]
 for(let [i,[x,z,a,w]]of lounges.entries()){
   block(4,x,z,abs(cos(a))*w+abs(sin(a))*.91,abs(sin(a))*w+abs(cos(a))*.91,.147)
   if(i%3===1||i===6||i===9)actor(x+.152*sin(a),z+.152*cos(a),cloud,a,.516)
 }
 const terraceTables=[[19.896,-23.952],[-11.988,-20.975],[-5.297,-20.987],[1.654,-20.942],[10.351,-20.947],
   [19.763,-20.974],[24.491,-20.912],[-16.907,-18.344],[-15.734,-13.994],[-15.746,-7.637],[-10.419,-3.166]]
 for(let [x,z]of terraceTables)block(4,x,z,.757,.757,.171)
 const gardens=[[-16.645,-21.487,1.106],[-9.083,-21.822,1.059],[-2.063,-21.842,.827],[5.982,-21.844,.968],
   [14.37,-21.883,.843],[22.157,-21.932,.723],[26.622,-18.446,1.13],
   [-14.143,-18.399,.729],[-14.218,-12.143,1.016],[-9.161,-5.132,.855],[-12.638,-5.486,.831]]
 for(let [x,z,r]of gardens)block(4,x,z,r*.936,r*.936,.194)
 block(4,-21.763,-25.713,1.419,.588)
 const stools=[]
 for(let j=0;j<15;j++){
   const x=.433+j*.832
   stools.push([x,-8.571,0,1,cloud])
   if(j===1||j===3||j===4||j===10||j===11||j===12)actor(x,-8.586,cloud,0,.743)
 }
 block(4,6.268,-8.532,12.59,.739,.168)
 actor(4.022,-6.891,cloud,PI,0,'desk')
 actor(10.327,-6.884,cloud,PI,0,'desk')
 block(4,-8.634,-14.391,1.031,3.819)
 block(4,-3.764,-14.362,1.063,3.824)
 block(4,-6.23,-15.778,3.227,.772)
 block(4,-7.486,-13.758,.951,.856)
 block(4,-4.93,-13.758,.951,.856)
 block(4,23.964,-6.161,1.248,7.105)
 block(4,16.536,-4.117,1.221,4.313)
 for(let x of [18.572,21.971]){
   block(4,x,-2.054,2.977,.896)
   block(4,x,-3.406,.797,.841)
   block(4,x,-9.257,2.937,1.027)
   block(4,x,-7.992,.835,.875)
 }
 actor(-8.426,-14.671,cloud,H,.495)
 actor(-3.938,-14.204,cloud,-H,.495)
 actor(22.837,-2.336,cloud,PI,.49)
 actor(18.911,-9.043,cloud,0,.49)
 route(12.607,cloud,[4.493,-12.138],[5.197,-14.378],[5.592,-17.649],[6.467,-19.044],[8.221,-19.621])
 route(13.421,cloud,[-17.151,-20.161],[-14.596,-19.997],[-8.181,-19.911],[-2.481,-19.593],[2.866,-19.373])
 route(13.739,cloud,[24.548,-19.137],[21.947,-19.649],[15.321,-19.617],[11.467,-19.667],[8.796,-19.713])
 route(14.298,cloud,[14.057,-9.526],[8.353,-9.609],[2.889,-9.589],[-2.241,-9.067],[-4.831,-8.771])
 route(12.192,cloud,[17.082,-7.146],[19.589,-5.693],[21.427,-5.547],[22.477,-4.697])

 function parapet(t){
   const {B,R,P,O,G,image,plate,edge}=t,h=cloud
   plate(terrace,h-.137,0x564e42,2)
   // Deep rolled copper coping with squat pedestal ends. Only the
   // actual roof pods reach the corners of the mansard.
   const scrolls=[]
   edges(terrace,([x,z],[X,Z],i)=>{
     const L=hypot(X-x,Z-z),a=atan2(z-Z,X-x)
     edge(x,z,X,Z,w=>{
       B(0,h-.077,.031,w+.073,.356,.26,mast,30)
       if(i>=8&&i<=12)return
       const ornate=i<=5||i>=15,n=max(1,round(w/1.162))
       B(0,h+.322,.026,w+.013,.623,.264,copper,30)
       B(0,h+.581,.027,w+.037,.129,.326,pale,30)
       B(0,h+.678,.017,w+.046,.114,.371,mast,30)
       B(0,h+.743,.016,w+.082,.048,.346,copper,30)
       B(0,h+.074,.119,w-.036,.076,.128,0xa0ead3,7)
       if(!ornate)return
       for(let j=0;j<n;j++){
         const u=w*((j+.5)/n-.5)
         B(u,h+.348,.151,w/n-.103,.318,.073,mast,30)
         B(u,h+.355,.194,w/n-.229,.221,.045,0x406156,30)
         const b=(j+.5)/n
         scrolls.push([x+b*(X-x),z+b*(Z-z),a,.845+.104*cos(j*2.417),h+.758])
       }
     })
     if(i<9||i>=13){
       B(x,h+.423,z,.36,1.063,.366,copper,30,a)
       B(x,h+.938,z,.414,.127,.429,pale,30,a)
       O(x,h+1.119,z,.141,.212,.138,copper,30,a,0,0,7)
     }
   })
   copies(t,'Copper palmettes',scrolls,(box,cylinder,vertex,link,fan)=>{
     cylinder(0,-.019,0,.095,.306,copper,30,8)
     cylinder(0,.269,0,.123,.068,pale,30,9)
     box(0,.366,0,.103,.119,.097,mast,30)
     for(let s of S){
       box(.132*s,.11,0,.117,.203,.101,copper,30,-.118*s)
       box(.237*s,.044,0,.216,.091,.102,pale,30)
       box(.278*s,.123,.003,.097,.102,.098,copper,30,.068*s)
       box(.177*s,.213,0,.126,.031,.091,pale,30,-.092*s)
     }
   })
   // Sealed roof and shadow band remain present from aerial approaches
   // even when furniture in the enclosed club isn't being drawn.
   const roof=[[-13.303,-17.348],[25.381,-17.348],[25.381,-1.048],[15.362,-1.048],
     [15.362,-5.766],[-6.619,-5.766],[-6.619,-10.633],[-13.303,-10.633]]
   plate(roof,h+3.851,0x6b6a66,15)
   edges(roof,([x,z],[X,Z])=>lines(t,x,z,X,Z,h+3.521,h+3.873,0x827c75,1,.192))
   B(14.879,h+5.589,-13.761,8.837,3.386,5.746,0x776e62,2)
   B(14.885,h+7.364,-13.754,9.193,.221,6.053,0xa99a84,1)
   for(let j=0;j<9;j++)B(14.881,h+4.285+j*.283,-16.701,8.287,.149,.178,iron,1)
   for(let j=0;j<6;j++){
     const x=-10.881+j*3.071
     B(x,h+4.317,-13.581,2.319,.832,3.617,steel,1)
     for(let s of S){
       const z=-13.467+s*.892
       R(x,h+4.761,z,x,h+4.91,z,.762,alum,1,11)
       R(x,h+4.874,z,x,h+4.952,z,.701,iron,1,11)
       for(let i=0;i<3;i++)B(x,h+4.977,z,1.277,.069,.059,silver,1,i*PI/3)
     }
   }
 }
 function windscreen(t){
   const {B,P,edge}=t,h=cloud
   edges(terrace,([x,z],[X,Z],i)=>{
     if(i>=8&&i<=12)return
     edge(x,z,X,Z,w=>{
       const n=ceil(w/1.79)
       B(0,h+.803,.116,w-.016,.062,.081,iron,1)
       for(let j=0;j<n;j++){
         const u=w*((j+.5)/n-.5)
         P(u,h+1.728,.097,w/n-.023,1.796,glass,9)
         if(j)B(u-w/n*.5,h+1.727,.098,.029,1.827,.037,alum,1)
         for(let s of S)B(u+w/n*.284*s,h+.856,.097,.134,.177,.077,silver,1)
       }
     })
   })
 }
 function garland(t,x,z,X,Z,low=2.673,high=3.821,dip=.527){
   const {R,O}=t,L=hypot(X-x,Z-z),n=ceil(L/.746)
   let a
   for(let i=0;i<=n;i++){
     const b=i/n,y=cloud+low+(high-low)*b-dip*4*b*(1-b)
     const p=[x+b*(X-x),y,z+b*(Z-z)]
     if(a)R(...a,...p,.013,0x272526,0,5)
     if(i&&i<n){
       R(p[0],p[1],p[2],p[0],p[1]-.127,p[2],.029,0x282528,0,6)
       O(p[0],p[1]-.156,p[2],.047,.072,.047,0xffc877,8,0,0,0,6)
     }
     a=p
   }
 }
 function festoon(t){
   const {B,R,O}=t,h=cloud
   for(let x of [-15.844,-9.014,-2.683,4.274,10.851,17.227,24.117]){
     const z=x<15?-22.461:-25.899
     R(x,h+.63,z,x,h+3.323,z,.041,0x342e2b,1)
     R(x,h+3.295,z,x,h+3.381,z,.061,silver,1)
     for(let s of S)garland(t,x,z,x+s*2.227,-17.355,3.32,3.78,x<15?.381:.627)
   }
   for(let [x,z,d]of [[-18.837,-19.683,1.772],[-17.317,-14.196,1.953],[-15.263,-8.521,1.806],[-13.691,-2.331,1.122]]){
     R(x,h+.671,z,x,h+3.246,z,.039,0x322e2c,1)
     for(let s of S)garland(t,x,z,z< -12?-13.17:-6.482,s*d+(z< -12?clamp(z,-15.221,-12.529):-8.137),3.238,3.69,.624)
   }
 }
 // Two opposing fronds per stem, baked in one mesh per species. The
 // small gap to the backing and the two leaf angles avoid coplanar shimmer.
 function livingWall(t,x,z,X,Z,seed){
   const {B,R,P,edge,mesh}=t,h=cloud,r=t.k.rng(seed)
   edge(x,z,X,Z,w=>{
     B(0,h+1.849,0,w,3.623,.245,0x284024,17)
     B(0,h+.136,.147,w,.239,.358,0x756b63,1)
     B(0,h+.295,.303,w-.064,.052,.094,0xfff8c4,7)
     B(0,h+3.404,.176,w,.087,.197,ivy,17)
     for(let j=0;j<3;j++){
       const v=[],i=[]
       for(let k=0,n=floor(w*(j===0?59:j===1?41:34));k<n;k++){
         const a=(r()-.5)*(w-.056),b=h+.421+3.221*r(),d=.147+.067*j+.053*r()
         const c=TAU*r(),s=.067+.082*r()
         const u=cos(c)*s,m=sin(c)*s,o=.374+r()*.241
         const p=v.length/3
         v.push(a-u,b-m,d,a-m*o,b+u*o,d+.026,a+u,b+m,d+.061,
           a+m*o,b-u*o,d+.016)
         i.push(p,p+1,p+2,p+2,p+3,p)
       }
       mesh(v,i,[0x24432d,0x315c26,0x447839][j],17)
     }
     for(let j=0;j<round(w*.843);j++){
       const x=(r()-.5)*(w-.31),y=h+.422+2.67*r()
       t.O(x,y,.397,.076,.064,.037,r()<.29?0xdf9b75:0xa0b754,25,0,0,0,5)
     }
   })
 }
 function planter(t,x,z,size,i){
   const {R,O,B,profile,mesh}=t,r=t.k.rng(33716+i),h=cloud,y=h+.72*size
   profile(x,h,z,size*.501,.716*size,size*.504,0xa89c87,2,13,4)
   R(x,y-.017,z,x,y+.033,z,size*.424,0x372e20,0,13)
   for(let j=0;j<13;j++){
     const a=j*TAU/13,u=size*.37
     O(x+u*cos(a),y+size*(.048+r()*.074),z+u*sin(a),size*.112,.142*size,.11*size,j%3?ivy:sage,25,a,.317,0,6)
   }
   const top=y+1.448*size
   R(x,y,z,x-.151*size,top,z,.051*size,0x574632,3)
   for(let j=0;j<11;j++){
     const a=j*2.394,u=(.337+.179*r())*size,p=x+u*cos(a),q=z+u*sin(a),b=top+size*(.936*r()-.713)
     R(x-.084*size,top-.826*size,z,p,b,q,.021*size,0x6c5136,3,5)
     R(p,b,q,p+.083,b+.307*size,q+.056,.012,0x735c43,3,5)
   }
   for(let j=0;j<3;j++){
     const v=[],id=[]
     for(let k=0;k<94;k++){
       const a=k*2.3941,u=(.194+.434*r())*size,z0=.162*r()+.047,b=top+size*(1.445*r()-.693)
       const p=x+u*cos(a),q=z+u*sin(a),s=.5+r()
       const A=v.length/3
       v.push(p,b,q,p+z0*cos(a+s),b+.144*size,q+z0*sin(a+s),
         p+z0*1.848*cos(a),b+.183*size,q+z0*1.848*sin(a),p+z0*cos(a-s),b+.072*size,q+z0*sin(a-s))
       id.push(A,A+1,A+2,A,A+2,A+3)
     }
     mesh(v,id,[0x3f5d2c,0x688c38,0x507638][j],25)
   }
   for(let s of S)R(x+.21*s,y+.072,z,x+.21*s,y+.241,z,.019,warm,7,5)
 }
 function greenFront(t){
   const {B,R,P,image,trim,G}=t,h=cloud
   G(5.621,h,-17.231,PI,()=>{
     portal(t,0,0,0,2.989,2.852,0,silver,alum)
     B(0,3.206,.037,3.476,.715,.271,moss,17)
     B(0,3.214,.218,3.151,.489,.119,0x383b35,1)
     image('cloud',0,3.218,.295,2.639,.441)
     for(let s of S){
       B(s*1.617,1.478,.14,.199,2.918,.334,0xcfb998,1)
       B(s*1.533,1.464,.321,.064,2.903,.059,marble,8)
     }
     B(0,2.958,.234,3.268,.082,.193,paper,7)
   })
   G(-6.468,h,-8.378,-H,()=>{
     portal(t,0,0,0,2.896,2.757,0,steel,silver)
     for(let s of S)B(s*1.951,1.762,.017,1.019,3.553,.297,0x56524e,1)
     B(0,3.244,0,3.216,.867,.274,0x514e4b,1)
     image('cloudLogo',0,3.23,.161,2.096,.299)
   })
   t.k.phases(function greenWest(){livingWall(t,3.966,-17.211,-13.196,-17.211,11767)},
      function greenEast(){livingWall(t,25.151,-17.211,7.276,-17.211,45367)},
      function greenSide(){
        livingWall(t,-13.201,-17.236,-13.201,-10.853,61527)
        livingWall(t,-13.268,-10.839,-6.441,-10.839,87541)
      })
 }
 function skyDeck(t){
   const {B,R,P,plate,image,trim,G}=t,h=cloud
   plate(terrace,h,0xa29b91,15)
   windscreen(t)
   festoon(t)
   G(-21.716,h,-25.728,.456,()=>{
     B(0,.157,0,.821,.147,.461,0x322a28,1)
     B(0,.687,0,.184,1.084,.177,0x382c29,1)
     B(0,1.382,.046,1.224,.602,.136,0x242028,1)
     trim(0,1.382,.116,1.217,.589,brass,1,.033,.059)
     image('pod',0,1.379,.143,1.159,.543,0,32)
     B(0,1.078,.146,1.159,.028,.089,0xfbd389,7)
   })
   t.k.phases(function greenNorth(){greenFront(t)},
     ...[0,1,2].map(j=>function pottedTrees(){
       for(let i=4*j;i<min(4*j+4,gardens.length);i++)planter(t,...gardens[i],i)
     }),
     ...[0,1,2].map(j=>function loungesWork(){
       for(let i=j*7;i<min(j*7+7,lounges.length);i++){
         const [x,z,a,w,p]=lounges[i]
         sofa(t,x,z,h,a,w,0x76513b,true,p,true)
       }
       for(let i=4*j;i<min(4*j+4,terraceTables.length);i++){
         let [x,z]=terraceTables[i]
         tea(t,x,h,z,.373,.441,0xbca791,i%3)
       }
     }))
 }
 function nightBar(t){
   const {G,B,R,P,plate,edge,trim,image}=t,h=cloud
   const room=[[ -13.212,-17.109],[25.058,-17.109],[25.058,-1.157],[15.519,-1.157],
     [15.519,-5.966],[-6.361,-5.966],[-6.361,-10.881],[-13.212,-10.881]]
   plate(room,h+.021,0x644636,26)
   plate(room,h+3.48,0xe4ddd1,0)
   liftBox(t,h,3.534)
   lift(t,h,17)
   for(let [x,X]of [[-9.534,4.018],[7.214,9.811]])B((x+X)*.5,h+1.735,-17.01,X-x,3.522,.166,0x736052,16)
   B(9.954,h+1.716,-11.161,.414,3.653,1.332,0x6a5c50,16)
   B(9.951,h+1.743,-15.884,.391,3.612,2.286,0x705b4c,16)
   B(17.446,h+1.721,-10.679,15.021,3.548,.206,0x544239,16)
   B(9.733,h+1.562,-15.773,.047,2.181,1.591,0x383634,1)
   image('cloud',9.696,h+1.943,-15.784,1.409,.381,-H)
   image('lift17',9.692,h+1.301,-15.776,1.871,.423,-H)
   B(.117,h+1.673,-11.697,5.153,3.687,.251,0x4d463f,16)
   B(2.571,h+1.697,-14.349,.282,3.601,5.441,0x594e46,16)
   framed(t,'blue',2.752,h+1.706,-14.388,4.193,1.666,H,13,alum)
   B(.219,h+.607,-11.346,4.953,1.193,.661,0x50372d,3)
   B(.264,h+1.197,-11.316,5.014,.067,.764,bronze,1)
   blooms(t,1.877,h+1.232,-11.299,.128)
   image('cloudRoom',.128,h+1.937,-11.541,2.85,.326)
   // Etched glass, soft bronze panels, dark oak and a continuous edge
   // of light beneath the Corian work surface along the south wall.
   G(6.142,h,-5.941,PI,()=>barWall(t,0,.044,0,13.788,3.335,false))
   B(6.153,h+.521,-7.708,13.127,1.044,.803,0x765b46,16)
   B(6.161,h+1.083,-7.744,13.238,.115,.937,0x716966,1)
   B(6.159,h+1.137,-7.757,13.241,.033,.921,0xa4998e,1)
   B(6.155,h+.176,-8.136,13.072,.166,.077,0xffbb73,7)
   for(let i=0;i<15;i++){
     B(.193+i*.85,h+.624,-8.123,.039,.728,.039,0x4a413c,1)
     if(i%4!==1)coupe(t,.402+i*.832,h+1.175,-7.913,i%5===1?0x986e3a:0x9a5934)
   }
   wickerChairs(t,stools,true,0x876a55)
   R(-.341,h+.332,-8.284,12.699,h+.332,-8.284,.031,alum,1)
   for(let j=0;j<6;j++){
     const x=.352+j*2.303
     R(x,h+.055,-8.303,x,h+.34,-8.286,.027,alum,1)
     light(t,x,h+3.373,-8.64,.087,paper)
     if(j%2)light(t,x+1.071,h+3.382,-8.648,.05,paper)
   }
   for(let s of S)B(6.188,h+3.299,-8.306+s*1.852,13.721,.081,.166,0xffe6b7,7)
   B(-3.561,h+1.741,-5.966,5.834,3.513,.244,0x504740,16)
   B(13.978,h+1.747,-5.966,3.308,3.539,.267,0x594a3f,16)
   framed(t,'cloud',-3.572,h+1.869,-6.111,3.338,.669,PI,11,alum,.029)
   for(let i=0;i<4;i++){
     light(t,5.613,h+3.378,-16.601+i*1.797,.071)
     light(t,8.047,h+3.388,-16.726+i*1.797,.072)
   }
   t.k.phases(function waterford(){
     B(-9.554,h+1.718,-13.983,.291,3.531,6.234,0x654f43,16)
     B(-2.631,h+1.719,-14.12,.247,3.518,5.886,0x816556,16)
     for(let s of S){
       const x=s<0?-8.412:-3.656
       B(x,h+1.751,-11.135,s<0?2.251:1.893,3.551,.226,0x5c5145,16)
       B(x,h+1.748,-11.279,s<0?2.139:1.883,3.473,.067,0xcaa878,28)
     }
     B(-5.926,h+3.069,-11.131,3.202,.871,.191,bronze,1)
     image('lounge',-5.912,h+3.046,-11.016,2.263,.293)
     B(-6.149,h+3.177,-16.699,6.258,.097,.147,0xffe1be,7)
     B(-6.066,h+.455,-16.651,6.417,.083,.144,warm,7)
     sofa(t,-6.232,-15.81,h,0,3.248,0xc1aa8a,false,0)
     for(let s of S){
       const x=s<0?-8.637:-3.783
       sofa(t,x,-14.317,h,-H*s,3.691,0xcbb596,false,0)
       tea(t,s<0?-7.488:-4.924,h,-13.763,.424,.622,0xc4b3a1,1)
       light(t,x-s*.242,h+3.382,-13.317,.073)
     }
   },function clubroom(){
     B(25.065,h+1.756,-13.641,.216,3.652,7.074,0x5c5147,16)
     B(15.536,h+1.793,-3.672,.225,3.618,5.041,0x7d6658,16)
     B(15.539,h+1.761,-6.696,.215,3.559,.947,0x624b41,16)
     B(15.529,h+1.734,-10.139,.225,3.644,1.317,0x624b41,16)
     B(15.53,h+3.084,-8.41,.216,.864,2.88,0x574137,16)
     image('club',15.396,h+3.038,-8.36,2.151,.397,-H)
     for(let [x,z,X,Z]of [[15.634,-1.237,25.134,-1.237],[25.08,-1.272,25.08,-10.631]]){
       edge(x,z,X,Z,w=>{
         P(0,h+1.729,0,w,3.506,glass,9)
         B(0,h+3.228,-.127,w,.196,.272,0xd4b99a,7)
         for(let j=0;j<=5;j++){
           const X=(j/5-.5)*w
           B(X,h+1.749,-.019,.118,3.518,.197,steel,1)
           B(X,h+1.759,-.203,j===5||j===0?.408:.815,3.406,.183,0xc9b8a3,28)
         }
       })
     }
     for(let x of [18.57,21.966]){
       for(let s of S){
         const z=s>0?-2.162:-9.342
         sofa(t,x,z,h,s>0?PI:0,2.963,0xa5836b,false,0)
         tea(t,x,h,s>0?-3.391:-7.971,.418,.494,0xa4947c,1)
       }
       light(t,x,h+3.389,-3.592,.082)
       light(t,x,h+3.389,-7.747,.08)
     }
     sofa(t,24.026,-5.908,h,-H,5.737,0xba987a,false,0)
     sofa(t,16.538,-4.127,h,H,4.006,0xa08a72,false,0)
     framed(t,'raspberry',20.144,h+1.948,-10.51,7.752,1.529)
   })
 }
 function approachSlabs(t){
   const {join}=t
   const strips=[]
   for(let z of [-29.711,-26.499,-25.479,-24.734,-24.019,-23.011,-20.16,-16.08,
     -12.411,-7.883,-6.689,-5.689,-4.953,-4.211,-3.612,-3.189,-.015]){
     strips.push([.098,1.194,wing(z)].map(d=>[west(z)-d,westGrade(z,d),z]))
   }
   for(let i=0;i<2;i++)join(strips.map(q=>q[i]),strips.map(q=>q[i+1]),0xababa4,15)
   const u=[-30.536,-28.29,-22.656,19.211,23.266,25.736,27.952]
   join(u.map(x=>[x,northWalk(x),-29.711]),u.map(x=>[x,northWalk(x)-.072,-30.839]),0x9f9d95,15)
 }
 function build(k,b,q){
   signs(k,()=>{
     const zone=window.BroadwayMeshes(k,0,{cards,width:W,height:D,material:surface,windows:()=>null})
     const wall=zone(0),hotel=zone(1),jd=zone(2),sole=zone(3),restaurant=zone(4),deck=zone(5),bar=zone(6),room=zone(7)
     k.phases(function knickRetail(){lowerFacade(wall,true)},function bway(){lowerFacade(wall,false);hotelCanopy(wall);approachSlabs(wall)},
        function knickRoof(){parapet(wall)},
        function knickLobby(){reception(hotel)},
        function knickJakes(){jakes(hotel);gallery(hotel)},function knickJD(){retail(jd)},
        function knickRide(){ride(jd,flights[0])},
        function knickShoes(){skechers(sole)},
        function knickSuite(){suiteHall(room);suiteRoom(room)},
        function knickIV(){fourth(restaurant)},
        function cloudTerrace(){skyDeck(deck)},
        function cloudClub(){nightBar(bar)})
   })
 }
 function install(){
   window.CloudRooms={place,build,visitors,overlook}
   if(window.Landmarks?.knickerbocker)Object.assign(window.Landmarks.knickerbocker,place)
 }
 install()
})()
