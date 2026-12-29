// One Times Square, 1475 Broadway. See research/one-times-skywalk.md.
// All levels use the survey frame of NYC building 1022581.
'use strict'
;(function(){
 const {cos,sin,atan2,round,ceil,floor,min,max,hypot,abs,sqrt,PI}=Math
 const H=PI*.5,TAU=2*PI,S=[-1,1],clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const arc=(x,y,z,r,a=0,b=TAU,n=24)=>Array.from({length:n+1},(_,i)=>{
   const s=a+i*(b-a)/n
   return [x+r*sin(s),y,z+r*cos(s)]
 })
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const hits=(x,z,X,Z,w,d)=>abs(x-X)<w&&abs(z-Z)<d
 const base=[[-9.39,21.16],[9.38,21.24],[-1.68,-21.31],[-8.31,-21.31],[-8.54,3.47],[-9.39,3.47]]
 const angle=atan2(42.55,-11.06),cs=cos(angle),sn=sin(angle),slope=11.06/42.55
 const at=(u,v)=>[3.85+cs*u+sn*v,-.035-sn*u+cs*v]
 const U=(x,z)=>cs*(x-3.85)-sn*(z+.035),V=(x,z)=>sn*(x-3.85)+cs*(z+.035)
 const east=z=>3.85+slope*(z+.035),west=z=>z>=3.47?-9.39:-8.31-(z+21.31)*.23/24.78
 const lower=.071,history=68.151,deck=76.531,roof=104.563,edge=68.039
 const upperNorth=-4.915,hotelNorth=7.197
 const shoulder=[base[0],base[1],[east(upperNorth),upperNorth],[west(upperNorth),upperNorth],base[4],base[5]]
 const crown=[[-9.166,21.02],[8.946,21.02],[5.469,hotelNorth],[-9.166,hotelNorth]]
 const yearX=-1.556,mastX=-.649,mastZ=14.129
 const liftU=-4.72,liftV=1.13,doorU=5.768
 const [liftX,liftZ]=at(liftU,liftV)
 const vipX=4.823,vipZ=18.326
 const aisleLeft=-10.177,front=-21.679,last=24.288
 const sideRight=z=>east(z)+1.829/sn
 const northEnd=1.836,southEnd=-10.114,outside=4.731,inset=1.829
 const outer=[[-11.219,last],[sideRight(last),last],at(southEnd,inset),at(southEnd,outside),
   at(northEnd,outside),at(northEnd,inset),[sideRight(front),front],[aisleLeft,front],
   [aisleLeft,3.47],[-11.219,3.47]]
 const wellFront=-18.556,wellRear=-5.342
 const opening=[[-8.113,wellRear],[east(wellRear)-.342,wellRear],[east(wellFront)-.342,wellFront],[-8.113,wellFront]]
 const stairStart=9.216,stairEnd=17.192,turnEnd=18.979
 const stairL=-7.625,stairR=-5.837,mid=(stairL+stairR)*.5,tread=1.536
 const stairWest=stairL-tread*.5,stairEast=stairR+tread*.5
 const displayX=-2.236,displayZ=2.361
 const big=[.677,12.343,1.829],century=[4.371,16.564,.916]
 const replayGallery=[-3.391,4.637],replayTop=[-4.182,10.056]
 const stations=[replayGallery,replayTop]
 const steel=0x464e5c,dark=0x171c29,black=0x0d111b,ink=0x202840,silver=0xb2bec7,alum=0x808d9b,
   gold=0xbd8a43,brass=0x7c5c39,chrome=0xb6c3cb,cream=0xede3cf,white=0xf9f9f9,cloud=0xe1ebef,
   cyan=0x78ddff,azure=0x2565c1,navy=0x0c183c,blue=0x1c82d0,orange=0xf5672c,
   yellow=0xffcf63,glow=0xffe7b1,red=0xd72838,magenta=0xc8298a,slate=0x6b747c,
   glass=0x62899d,smoke=0x212836,graphite=0x353b47
 const between=(v,a,b)=>v>a&&v<b
 const stair=(x,z)=>between(x,stairWest-.2,stairEast+.2)&&between(z,stairStart-.083,turnEnd+.119)
 function grade(x,z){
   const f=.5*clamp((z-stairStart)/(stairEnd-stairStart))
   return history+(deck-history)*(x<mid?f:1-f)
 }
 function stairBlock(x,z,y){
   if(x<stairWest+.18||x>stairEast-.18||z>turnEnd-.182)return true
   if(abs(x-mid)<.279&&z<stairEnd+.177)return true
   if(z<stairStart+.149&&(x<mid?y>deck+.213:y<history+2.07))return true
   return false
 }
 const shaft=(u,v)=>abs(u-liftU)<2.267&&between(v,-.287,2.823)
 const cabinBlock=(u,v)=>abs(u-liftU)>1.873||v>2.376||
    (v<.272&&abs(u-liftU)>.966)
 const launch=(x,z,y)=>y>90?roof:y>74.014?deck:y>42?history:lower
 function street(x,z,u,v){
   if(v> -1.449&&abs(u-doorU)<1.338)return false
   if(v> -1.147&&abs(u-liftU)<1.103&&v<.49)return false
   if(v> -.286||u>10.642||u< -9.213||v< -5.87)return true
   if(hits(u,v,4.877,-4.935,3.519,1.491))return true
   if(hits(u,v,-7.428,-4.051,1.814,1.912))return true
   if(hits(u,v,-2.293,-4.861,2.547,1.241))return true
   return u>8.783&&v< -2.126
 }
 function gallery(x,z,u,v){
   if(z<upperNorth+.418||z>20.786||x<west(z)+.489)return true
   if(v> -.332&&abs(u-liftU)>1.092)return true
   if(z<4.812&&hypot(x-displayX,z-displayZ)>5.094&&z<1.946)return true
   if(z< -.813||x< -7.287&&z<4.11)return true
   if(v> -1.023&&z>8.827)return true
   for(let [X,Z,r]of [big,century])if(hypot(x-X,z-Z)<r+.568)return true
   if(hits(x,z,-6.692,14.192,2.161,5.041))return true
   if(hits(x,z,-4.433,13.431,.714,3.682))return true
   if(hits(x,z,-3.391,4.637,.593,.521))return true
   if(hits(x,z,-7.992,6.354,.93,1.496))return true
   if(hits(x,z,.289,19.591,2.78,1.282))return true
   return false
 }
 function openDeck(x,z,u,v){
   if(z<front+.216||z>last-.228)return true
   if(x<(z<3.664?aisleLeft:-11.219)+.228)return true
   if(v>inset-.259&&(u<southEnd+.221||u>northEnd-.226||v>outside-.224))return true
   if(z<wellRear+.239&&z>wellFront-.236&&x> -8.361&&x<east(z)-.084)return true
   if(z<wellRear+.961&&z>wellRear&&x> -5.85&&x< -2.118)return true
   if(abs(u-liftU)<2.571&&v> -.121&&v<3.086)return true
   if(abs(u-liftU)<1.861&&v> -.835&&v<.269&&abs(u-liftU)>.971)return true
   if(hits(x,z,-6.721,14.219,2.013,5.048))return true
   if(hits(x,z,vipX,19.972,1.76,1.087))return true
   if(hits(x,z,-1.843,19.71,3.281,1.419))return true
   // The south lounge has one wide opening looking over the well.
   if(abs(z-hotelNorth)<.307&&x> -9.396&&x<5.772&&abs(x+1.769)>1.796)return true
   if(z>hotelNorth&&z<21.29){
     if(abs(x+9.166)<.321||abs(x-east(z)+.336)<.357)return true
   }
   if(z>20.707&&z<21.324&&x> -9.447&&x<9.133)return true
   return false
 }
 function topBlock(x,z){
   if(z<hotelNorth+.41||z>20.711||x< -8.773||x>east(z)-.889)return true
   if(hypot(x-mastX,z-mastZ)<2.957)return true
   if(hits(x,z,vipX,19.948,1.729,1.011))return true
   if(hits(x,z,-4.182,10.056,.581,.514))return true
   if(z<8.119&&x<4.411)return true
   if(hits(x,z,-6.489,19.334,1.912,1.197))return true
   return false
 }
 const place={label:'One Times Square',ignoreBins:['1022581'],nearRange:148,midRange:565,h:146.9,
   walk(x,z,y){
     if(x< -13||x>14||z< -21.968||z>25.481)return null
     const u=U(x,z),v=V(x,z)
     if(y>42){
       if(y<90&&stair(x,z))return grade(x,z)
       return launch(x,z,y)
     }
     if(shaft(u,v))return lower
     if(abs(u-doorU)<1.59&&v>0&&v<1.351)return lower*clamp(1-v/1.351)
     if(v<=0&&u> -9.962&&u<11.233&&v> -6.298)return lower
     return null
   },
   block(x,z,y){
     if(x< -13||x>14||z< -22.377||z>25.566)return false
     const u=U(x,z),v=V(x,z)
     if(y>90)return topBlock(x,z)
     if(shaft(u,v))return cabinBlock(u,v)
     if(y>42){
       if(stair(x,z))return stairBlock(x,z,y)
       return launch(x,z,y)===deck?openDeck(x,z,u,v):gallery(x,z,u,v)
     }
     if(abs(u-liftU)<2.514&&v>0&&v<3.102)return true
     if(v>=0||!CityGeo.contains(base,x,z))return false
     return street(x,z,u,v)
   }
 }
 const levels=[[1,lower,'Broadway entrance'],[18,history,'Ball gallery'],[19,deck,'Skywalk'],[26,roof,'New Year’s Eve Ball']]
 const streetBank='Times Machine',vipBank='One Times Square • Rooftop',building='One Times Square'
 const sessions=new WeakMap()
 const state=k=>k.shared.skywalkOne??={play:{value:-900},car:{value:lower},closed:{value:0},ride:null}
 function routes(s){
   const list=[]
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     if(i===j||(i===3||j===3)&&min(i,j)!==2)continue
     const [fromFloor,y,landingLabel]=levels[i],[toFloor,h,name]=levels[j]
     const glass=max(i,j)<3
     const x=glass?liftX:vipX,z=glass?liftZ:vipZ
     const call={x,z,y,r:glass?1.027:.913,bank:glass?streetBank:vipBank,building,
       name,landingLabel,deckLabel:landingLabel,fromFloor,toFloor,
       duration:glass?3.416+abs(h-y)/9.466:4.379,
       to:{x,z,y:h,yaw:glass?(j===0?.317:6.13):j===3?5.377:4.873,
         pitch:glass?(j===0?.242:-.133):j===3?.432:.036,fov:glass?81:73}}
     if(glass){
       call.openAir=true;call.glassCabin=true
       call.progress=t=>{
         s.ride=call;s.car.value=y+(h-y)*t
         const q=clamp(min(t,1-t)*abs(h-y)/.823)
         s.closed.value=q*q*(3-2*q)
       }
       call.leave=reached=>{
         if(s.ride!==call)return
         s.ride=null;s.car.value=reached?h:y;s.closed.value=0
       }
     }
     list.push(call)
   }
   return list
 }
 const walks=[
   [[[doorU,.253],[doorU,-1.671],[3.819,-1.846],[.907,-1.722],[-3.991,-1.846],[-4.791,-1.827]],9.714,.851,.086,lower],
   [[[3.536,-1.446],[3.552,-2.491],[6.193,-2.467],[8.271,-1.587]],7.263,.866,.074,lower],
   [[[-1.971,18.03],[-2.292,14.921],[-2.93,9.923],[-2.347,6.553],[.796,5.521],[3.686,6.457]],10.748,.71,.073,history],
   [[[-.562,4.217],[-1.819,3.304],[-3.118,2.603],[-4.687,3.833],[-4.64,6.161]],7.917,.674,.061,history],
   [[[-1.735,8.817],[-1.734,5.219],[-2.061,2.146],[-6.646,-2.991],[-9.227,-4.416],[-9.162,-15.753],[-9.063,-20.129],[-4.919,-20.286]],14.382,.862,.084,deck],
   [[[-2.36,1.327],[.317,-1.212],[3.734,-3.347],[2.927,-6.996],[.126,-17.117],[-1.51,-20.131],[-4.422,-20.345]],16.732,.742,.081,deck],
   [[[-8.369,4.886],[-10.114,6.51],[-10.113,16.725],[-10.09,22.68],[-3.019,22.691],[3.154,22.725]],18.714,.834,.091,deck],
   [[[3.119,17.717],[2.877,14.941],[2.624,11.742],[1.643,8.998],[-1.769,8.797]],13.419,.804,.067,roof]
 ]
 const visitors=aisle=>{
   for(let [pts,gap,pace,width,h]of walks)
     aisle('times',h===lower?pts.map(([u,v])=>at(u,v)):pts,gap,h,pace,width,h+1.655)
 }
 place.init=function(k,b){
   const s=state(k)
   s.k=k;s.b=b;s.base=k.height?.(b.x,b.z)||0
   const c=cos(b.ry),t=sin(b.ry)
   s.local=(x,z)=>[c*(x-b.x)-t*(z-b.z),c*(z-b.z)+t*(x-b.x)]
   sessions.set(this,s);venue=s;this.lifts=routes(s)
   this.spectators=[
     [...at(3.501,-4.663),lower,-angle,.001,'desk'],
     [...at(6.231,-4.563),lower,-angle,.001,'desk']
   ]
 }
 const cache=new WeakMap()
 place.prepareView=function(group,eye,o){
   const s=sessions.get(o.p)
   if(!s)return
   const y=eye.y-o.Y,[x,z]=s.local(eye.x,eye.z)
   let mask=1
   if(y<12&&x> -17&&x<49&&z> -44&&z<33)mask|=2
   if(y>58&&y<81&&x> -27&&x<29&&z> -27&&z<44)mask|=4
   if(y>52&&x> -67&&x<68&&z> -95&&z<91)mask|=8
   if(y>85&&x> -88&&x<89&&z> -106&&z<112)mask|=16
   if(y>34&&x>22&&x<119&&z>16&&z<108)mask|=16
   const t=(s.k.time?.value??0)-s.play.value
   if(t>9.941&&t<17.151)mask|=32
   let tracker=cache.get(group)
   if(!tracker){
     const batch=[]
     for(let m of group.children){
       const tag=m.material?.userData?.skyRoom
       if(tag)batch.push([m,tag])
     }
     cache.set(group,tracker={batch,mask:0})
   }
   if(tracker.mask!==mask){
     tracker.mask=mask
     for(let [m,id]of tracker.batch)m.visible=!!(mask&(1<<id))
   }
   if(!s.ride&&x> -11&&x<13&&z> -22&&z<25){
     if(y<8)s.car.value=lower
     if(y>65&&y<82)s.car.value=y>74.195?deck:history
   }
 }
 // One clock serves both the rooftop and the historical exhibition.
 // A new arrival always sees the Ball raised until a guest starts a replay.
 function stop(k,x,z,eye){
   const s=k.shared.skywalkOne
   if(!s?.local||k.flying||s.ride)return null
   const h=(typeof eye==='number'?eye:eye?.y??k.eye.y)-s.base
   const n=abs(h-(history+1.655))<.608?0:abs(h-(roof+1.655))<.608?1:-1
   if(n<0){
     if(!window.CloudRooms?.overlook?.(k,x,z,h+s.base))return null
   }else{
     const [u,v]=s.local(x,z),[cx,cz]=stations[n]
     if(hypot(u-cx,v-cz)>2.047)return null
   }
   if(k.time.value-s.play.value<29.75)return null
   return s.button??={label:'Replay midnight · Ball Drop',trigger:()=>{
     s.play.value=k.time.value
     return true
   }}
 }
 const words=[
   ['name','ONE TIMES SQUARE'],['sky','SKYWALK'],['view','VIEWING  DECK'],['tickets','TICKETS'],
   ['travel','TIMES TRAVEL'],['ride','TIMES MACHINE'],['gallery','THE  BALL  GALLERY'],['year','1907 — 2026'],
   ['roof','ROOFTOP'],['drop','BALL DROP'],['exit','EXIT'],['lobby','BROADWAY'],
   ['wish','MAKE A WISH'],['fly','WATCH IT FLY'],['free','SET IT FREE'],['day','NEW YORK'],
   ['happy','HAPPY NEW YEAR'],['time','ETERNAL MIDNIGHT'],['replay','REPLAY MIDNIGHT'],['one','1475 BROADWAY'],
   ['vip','VIP ELEVATOR'],['first','1907'],['second','1955'],['apple','1981'],
   ['century','2007'],['puck','2008'],['new','2025'],['lamp','CONSTELLATION'],
   ['go','TO THE SKYWALK'],['now','ENTER'],['street','ENTRANCE'],['then','HISTORY']
 ]
 const W=1024,D=768,cards={full:[0,0,W,D],front:[0,0,512,256],city:[512,0,192,256],
   prism:[704,0,192,256],control:[896,0,128,256]}
 words.forEach(([key,v],i)=>cards[key]=[256*(i%4),256+64*floor(i/4),256,64])
 function prepare(k,staged){
   if(!k.shared.skywalkLabels)k.sharedSheets('skywalkLabels',graphics,()=>{},staged)
 }
 function graphics(k,phase,texture,raster){
   const ink='#0a1124',snow='#fffdfa',aqua='#6df1ff',rose='#f03a70',yellow='#ffb42c',blue='#046bc0'
   const tex=texture(W,D,c=>{
     const random=k.rng(147543)
     function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
     function oval(x,y,r,s,color,angle=0){
       c.beginPath();c.ellipse(x,y,r,s,angle,0,TAU);c.fillStyle=color;c.fill()
     }
     function poly(v,col){
       c.beginPath();c.moveTo(...v[0]);for(let p of v.slice(1))c.lineTo(...p)
       c.closePath();c.fillStyle=col;c.fill()
     }
     function gradient(x,y,X,Y,...cols){
       const g=c.createLinearGradient(x,y,X,Y)
       cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
       return g
     }
     function text(s,x,y,w,h,v,weight='bold',face='Arial'){
       c.save();c.translate(x,y);c.font=weight+' '+h+'px '+face
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
       c.scale(w/max(1,c.measureText(s).width),1);c.fillText(s,0,.025*h);c.restore()
     }
     phase(function billboard(){
       rect(0,0,W,D,'#000')
       rect(0,0,512,256,gradient(0,0,478,239,ink,'#24328d',ink))
       for(let i=0;i<48;i++){
         const x=11+490*random(),y=7+243*random()
         oval(x,y,1+random()*2,.8+random()*1.3,aqua)
       }
       for(let i=0;i<4;i++){
         c.beginPath();c.ellipse(257,157,239-i*3,61-i*3,-.239,0,TAU)
         c.strokeStyle=[aqua,blue,rose,yellow][i];c.lineWidth=1.276;c.stroke()
       }
       text('ONE  TIMES  SQUARE',251,43,229,19,snow)
       text('SKYWALK',257,134,445,101,snow,'bold','Arial')
       text('ABOVE   BROADWAY',284,221,215,21,aqua)
       raster(c)
     })
     phase(function skyline(){
       rect(512,0,192,256,gradient(512,9,701,213,'#153969','#ff7075','#ecad5d'))
       oval(577,62,34,34,'#ffc663')
       for(let j=0;j<16;j++){
         const x=513+j*12,y=67+131*random(),v=j%2?ink:'#18234a'
         rect(x,y,12,249-y,v)
         for(let n=0;n<17&&y+n*8<243;n++){
           rect(x+1.5,y+3+n*8,2.5,4,n%2?yellow:blue)
           rect(x+6,y+3+n*8,2.5,4,n%3?aqua:rose)
         }
       }
       rect(614,55,33,179,ink);rect(619,36,21,166,ink)
       rect(627,13,3,93,ink);oval(629,16,6,6,snow)
       for(let i=0;i<10;i++)rect(616,71+i*9,28,7,[yellow,rose,blue,aqua][i%4])
       text('TIMES',608,166,146,51,snow);text('TRAVEL',608,212,146,51,snow)
       raster(c)
     })
     phase(function prism(){
       rect(704,0,192,256,gradient(705,12,888,169,'#09113c','#26184d','#063a68'))
       for(let j=0;j<16;j++)for(let i=0;i<4;i++){
         const a=j*PI/8,b=a+PI/8,c=(a+b)*.5
         const p=(a,r)=>[798+cos(a)*r,102+sin(a)*r]
         poly([p(a,i*20),p(b,i*20),p(c,i*20+19)],gradient(728,7+j*4,881,96+i*11,
           ['#193f6e','#0679b1',rose,'#9028bc'][i],j%2?snow:yellow))
       }
       text('THE   BALL',799,206,161,32,snow);text('NEW YEAR’S EVE',798,234,126,14,aqua)
       raster(c)
     })
     phase(function replay(){
       rect(896,0,128,256,gradient(896,8,992,168,'#06263c',ink))
       text('PLAY',961,49,88,33,snow)
       oval(960,131,49,49,aqua);oval(960,131,44,44,ink)
       poly([[943,107],[985,131],[943,155]],snow)
       text('MIDNIGHT',961,215,92,21,snow)
       raster(c)
     })
     for(let start=0;start<words.length;start+=5)phase(function gallerySigns(){
       for(const [key,s] of words.slice(start,start+5)){
         const [x,y,w,h]=cards[key]
         const size=s.length<6?133:w-24
         text(s,x+.5*w,y+.5*h,size,s.length>=15?42:51,snow)
       }
       raster(c)
     })
   },true)
   tex.name='One Times Square • Vintage travel and signs'
   tex.anisotropy=4
   return tex
 }
 function finish(k,id,clear,origin){
   const key='oneSkyMat'+id+(clear?'G':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T,s=state(k)
   const mat=k.shared[key]=new T.ShaderMaterial({
     transparent:clear,side:T.DoubleSide,depthWrite:!clear,vertexColors:true,fog:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),local:{value:origin.clone().invert()},
       room:{value:id},labels:{value:k.shared.skywalkLabels},
       eventStart:s.play,car:s.car,closed:s.closed,clock:k.time||{value:0}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 local;
       uniform float eventStart,car,closed,clock;
       varying vec3 p,n,paint,world;
       varying vec2 uv0;
       void main(){
         vec4 w=modelMatrix*vec4(position,1.);
         paint=color;n=normalize(mat3(local)*mat3(modelMatrix)*normal);
         uv0=uv;
         float material=floor(uv.x);
         if((material>=20.&&material<27.)||material==31.)w.y+=car;
         if(material>=47.&&material<=52.){
           w.y+=car;
           if(material<=50.){
             float signU=mod(material,2.)>.5?1.:-1.;
             vec3 rail=vec3(-.251586,0.,-.967834)*mat3(local);
             w.xyz+=rail*(1.032*signU*closed);
           }
         }
         if(material==30.){
           float elapsed=clock-eventStart;
           float low=smoothstep(.1,10.,elapsed)-smoothstep(23.,29.53,elapsed);
           // Current Ball descends 90 feet. Only time is compressed.
           w.y-=27.432*low;
         }
         if(material==38.){
           float q=fract(uv.x),v=uv.y;
           float t=clamp(clock-eventStart-9.876-4.346*v,-.219,7.763);
           float wind=q*53.73+2.073*t;
           w.y-=1.578*t+.143*sin(wind*1.787)+.019*t*t;
           w.x+=.689*sin(wind)+.049*t;
           w.z+=.647*cos(wind*.967)+.078*t;
         }
         p=(local*w).xyz;world=w.xyz;
         vec4 mvPosition=viewMatrix*w;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform float eventStart,room,car,clock;
       uniform sampler2D labels;
       uniform mat4 local;
       varying vec2 uv0;
       varying vec3 p,n,paint,world;
       float hash(vec2 a){
         vec3 q=fract(a.xyx*vec3(.107,.131,.154));
         q+=dot(q,q.yzx+19.41);
         return fract((q.x+q.y)*q.z);
       }
       float noiseP(vec2 a){
         vec2 c=floor(a),t=fract(a);t=t*t*(3.-2.*t);
         float s=mix(hash(c),hash(c+vec2(1.,0.)),t.x);
         float r=mix(hash(c+vec2(0.,1.)),hash(c+1.),t.x);
         return mix(s,r,t.y);
       }
       float wave(float x){return .5+.5*cos(x);}
       float spot(float d){return 1./(1.+d*d);}
       float grid(vec2 xy,float w){
         vec2 f=abs(fract(xy+.5)-.5);
         float e=max(.00071,length(fwidth(xy))*.411);
         return (1.-smoothstep(w-e,w+e,min(f.x,f.y)))*(1.-smoothstep(.148,.391,e));
       }
       vec3 city(vec3 r){
         vec3 v=p+r*44.;
         vec2 w=vec2(v.x*.141+v.z*.171,v.y*.29);
         float h=hash(floor(w/vec2(3.,21.)));
         float sky=smoothstep(52.+121.*h,56.+121.*h,v.y);
         vec3 blue=mix(vec3(.793,.838,.861),vec3(.141,.358,.626),max(0.,r.y));
         vec3 facade=mix(vec3(.076,.112,.166),vec3(.438,.396,.318),h);
         float shift=hash(floor(w*vec2(3.,1.))+.272);
         facade*=.42+.725*shift;
         facade+=.149*step(.892,shift)*vec3(1.,.773,.481);
         vec2 screen=vec2(w.x*.321,w.y*.219);
         float neon=step(.43,hash(floor(screen)+20.12));
         vec3 light=.5+.45*sin(vec3(.1,1.8,4.57)+floor(screen.y)+7.21*floor(screen.x)+clock*.093);
         facade+=neon*light*(1.-smoothstep(44.,68.,v.y))*.121;
         return mix(facade,blue,sky);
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
       vec3 spectrum(float f){return .54+.46*cos(vec3(.1,2.191,4.219)+f);}
       void main(){
         #include <logdepthbuf_fragment>
         float kind=floor(uv0.x),elapsed=clock-eventStart;
         vec2 uv=vec2(fract(uv0.x),uv0.y);
         bool activeEvent=elapsed>=0.&&elapsed<29.68;
         float pulse=activeEvent?spot((elapsed-10.)*2.731):0.;
         vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 view=normalize(mat3(local)*(cameraPosition-world));
         vec3 R=reflect(-view,normal),ax=abs(normal);
         float fres=pow(max(0.,1.-abs(dot(view,normal))),3.);
         vec2 plane=ax.y>.69?p.xz:vec2(ax.x>ax.z?p.z:p.x,p.y);
         float grain=noiseP(plane*38.937);
         float sun=max(0.,dot(normal,normalize(vec3(-.581,.71,-.391))));
         vec3 warm=vec3(1.,.707,.342),cold=vec3(.491,.721,1.);
         float y=p.y-(room==2.?68.151:room==3.?76.531:room==4.?104.563:.071);
         vec3 fill=vec3(.394,.471,.606)*(.81+.387*normal.y)+sun*vec3(.917,.723,.491);
         float east=.9678*(p.x-3.85)-.2516*(p.z+.035);
         if(room==1.){
           vec2 bulbs=abs(fract((p.xz+.575)*.557)-.5);
           fill=vec3(.296,.346,.442)+warm*.643*spot(length(bulbs)*3.);
           fill+=cold*.758*spot(east*.384);
           fill+=vec3(.107,.008,.046)*spot((y-2.364)*.581);
         }else if(room==2.){
           float glow=wave(clock*.418+.311*p.x-.148*p.z);
           float glint=spot((p.z-.741)*.27);
           fill=vec3(.066,.079,.153)+vec3(.316,.185,.561)*glow;
           fill+=vec3(.117,.483,.981)*glint*(.512+.747*normal.y);
           fill+=warm*.339*spot(east*.583);
           fill+=warm*glint*(pulse+float(activeEvent)*.292);
         }else if(room==3.&&p.z>7.117&&p.z<21.03&&p.x> -9.16&&east< -.188){
           fill=mix(fill,warm*.791+.229,.782);
         }
         vec3 col=paint*fill*(.925+.138*grain);
         float alpha=1.;
         if(kind>=20.&&kind<27.)kind-=20.;
         if(kind==47.||kind==48.)kind=1.;
         if(kind==49.||kind==50.)kind=2.;
         if(kind==52.)kind=12.;
         if(kind==1.||kind==7.){
           float spec=spot((abs(R.y)-.23)*19.721);
           float stripe=noiseP(plane*vec2(1.31,83.217));
           if(kind==1.){
             col=mix(col,city(R),.339+.317*fres);
             col+=paint*(.059+.442*spec)*(.745+.327*stripe);
           }else col+=city(R)*(.021+.207*fres)+spec*.032;
         }else if(kind==2.)col=paint*(1.477+.32*wave(p.z*.83));
         else if(kind==3.){
           vec2 a=plane*vec2(.856,1.163);
           float stone=noiseP(plane*4.119);
           col*=.837+.131*stone+.129*grain-.324*grid(a,.004);
           col+=city(R)*(.031+.16*fres);
           float led=spot(length(fract((p.xz+R.xz*4.42)*.421)-.5)*34.);
           col+=warm*.721*led;
         }else if(kind==4.){
           vec2 tiles=plane*vec2(.877,1.546);
           tiles.x+=mod(floor(tiles.y),2.)*.5;
           float coarse=noiseP(plane*4.761);
           float tone=.721+.131*hash(floor(tiles))+.117*coarse+.106*grain;
           col*=tone-.447*grid(tiles,.005);
           float edge=min(abs(p.x+10.124),abs(east-1.824));
           edge=min(edge,min(abs(p.z+21.641),abs(p.z-24.294)));
           float light=spot(edge*2.682);
           col+=warm*(.104+.364*light)+cold*.092*fres;
         }else if(kind==5.){
           col*=.639+.273*noiseP(plane*vec2(4.5,57.))+.449*noiseP(plane*vec2(.9,98.));
         }else if(kind==6.){
           col*=.742+.499*hash(floor(plane*196.11));
           col+=fres*.031;
         }else if(kind==9.||kind==31.){
           float dust=noiseP(plane*vec2(11.18,2.401));
           vec3 shine=city(R);
           #ifdef CITY_LOCAL_GLASS
             float angle=abs(dot(normal,view));
             if(ax.y<.11&&angle>.03&&distance(cameraPosition,world)<76.){
               vec3 pane=normal*mat3(local);
               vec2 slope=vec2(dot(R,vec3(normal.z,0.,-normal.x)),R.y)/max(.161,angle);
               vec3 sky=mix(vec3(.731,.823,.917),vec3(.194,.428,.663),sqrt(max(0.,R.y)));
               shine=mirrorVista(world,pane,slope,shine,sky,.913);
             }
           #endif
           float stripe=spot((R.y-.163)*11.);
           col=mix(shine,paint,.442)+cold*(stripe*.154+.059*dust);
           alpha=.027+.224*fres+.011*grain;
           if(ax.y>.851){
             vec2 dots=abs(fract(plane*62.5)-.5);
             float fade=smoothstep(.005,.017,length(fwidth(plane)));
             float mark=mix(1.-smoothstep(.114,.234,length(dots)),.084,fade);
             alpha=.141+.537*fres+.315*mark;
             col+=cold*(.151+.188*mark);
           }
         }else if(kind>=10.&&kind<=15.){
           vec3 paper=texture2D(labels,uv).rgb;
           if(kind==10.||kind==11.)col=paper*(kind==11.?vec3(1.563):fill);
           else{
             if(paper.r<.199)discard;
             col=kind==12.?vec3(1.675,1.583,1.528):kind==13.?warm*1.89:
                 kind==15.?vec3(.16,1.147,2.073):vec3(.008,.013,.029);
           }
         }else if(kind==16.)col=paint*(1.586+.433*wave(p.x*.788+p.z*.628+clock*.491));
         else if(kind==18.||kind==19.){
           col*=kind==18.?(.483+.512*wave(plane.x*81.056)):(1.-.381*grid(plane*.668,.014));
         }else if(kind==30.||kind==32.||kind==33.||kind==34.||kind==42.||kind==43.){
           vec2 q=uv-.5;
           float a=dot(normal,view);
           float flake=hash(floor(plane*117.98));
           float beat=clock*.773+p.y*1.037+p.x*1.981-p.z*1.17;
           float sparkle=pow(wave(p.x*35.791+p.y*21.14+p.z*19.31+clock*3.18),18.);
           float glitter=pow(wave(flake*19.3+clock*2.76),9.);
           vec3 hue=spectrum(beat)+.079;
           if(kind==30.){
             vec2 tile=uv*vec2(96.,55.);
             vec2 d=abs(fract(tile)-.5);
             float disc=1.-smoothstep(.396,.485,length(d));
             float crystal=wave(atan(d.x,d.y+.00001)*8.+beat);
             float dot0=spot(length(d)*14.);
             col=(.019+disc*(.787+.629*crystal)+dot0)*hue;
             col+=disc*(vec3(glitter*.726)+warm*sparkle)+pulse*1.769;
           }else{
             float facet=.51+.59*wave(dot(p,normal)*62.189+flake*.347);
             vec3 tint=(kind==32.||kind==42.)?hue:(kind==33.||kind==43.)?warm:paint;
             col=tint*facet*(.691+.857*grain)+sparkle*.818+glitter*.457;
             col+=cold*(1.-a)*.226+warm*pulse*.931;
             if(kind>40.){
               float edge=min(uv.y,min(uv.x,1.-uv.x)-.5*uv.y);
               float aa=min(.17,fwidth(edge)*.429);
               float inset=smoothstep(.022-aa,.033+aa,edge);
               float star=wave(atan(uv.y-.333,uv.x-.501)*6.);
               float crystal=.516+.348*star+.436*wave(edge*58.-clock*1.7);
               col=mix(col*.059,col*crystal,inset);
             }
           }
         }else if(kind==35.){
           float tilt=p.y-69.471;
           vec3 sky=spectrum(tilt*.286+p.x*.554-clock*.677);
           float ray=atan(p.x+2.234,tilt+.1);
           float r=length(vec2(p.x+2.234,tilt));
           float wave0=wave(14.*ray+clock*.576)*wave(7.*r-clock*1.556);
           col=sky*(.066+.223*wave0);
           float on=step(.79,hash(floor(plane*27.1)));
           col+=warm*on*pow(wave(clock*1.438+plane.x*17.238+tilt*7.361),11.);
           col+=warm*pulse;
         }else if(kind==36.||kind==39.){
           if(kind==36.&&activeEvent&&elapsed<22.39)discard;
           if(kind==39.&&(elapsed<10.||elapsed>=22.39))discard;
           if(texture2D(labels,uv).r<.197)discard;
           col=kind==36.?cold*1.986:(warm+vec3(.719*pulse))*1.983;
         }else if(kind==37.){
           if(!activeEvent||elapsed>=10.)discard;
           float dist=countdown(uv,ceil(10.-elapsed));
           if(dist>.119)discard;
           col=warm*(.167+.136*wave(clock*8.93)+1.762*spot(17.*dist));
         }else if(kind==38.){
           float t=elapsed-9.876-4.346*uv.y;
           if(t<0.||t>7.76||y<.023)discard;
           col=(spectrum(uv.x*119.)+step(.781,uv.y))*(1.467+.638*wave(uv.x*218.+clock*11.));
         }else if(kind==40.){
           vec2 d=uv-.5;
           float r=length(d);
           if(r>.476)discard;
           col=(warm+.257)*(.457+2.134*(1.-smoothstep(.227,.473,r)));
           col+=vec3(.827)*spot(length(d-.103)*8.);
         }else if(kind==51.){
           float progress=clamp(car/76.531,0.,1.);
           float bar=floor(uv.x*34.);
           if(fract(uv.x*34.)>.766)discard;
           col=mix(vec3(.022,.041,.083),cold*2.,step(bar,progress*34.));
           col+=warm*.847*spot((uv.x-progress)*72.);
         }
         // Direct contact shadows and coloured bounce on shallow
         // polished surfaces. The marked areas use the same points as
         // each display base and its collision envelope.
         if(ax.y>.89&&(kind==3.||kind==4.)){
           float light=1.;
           if(p.y>68.13&&p.y<68.18){
             vec2 r=p.xz-vec2(.677,12.343);
             float a=length(r),b=length(p.xz-vec2(4.371,16.564));
             float drop=min(a-2.054,b-1.162);
             float shade=min(abs(p.x+4.121)+max(0.,abs(p.z-13.431)-3.263),
                             abs(p.z-18.817)+max(0.,abs(p.x-.298)-2.573));
             light*=.52+.48*smoothstep(.041,1.224,min(drop,shade));
             float gleam=spot((a-1.748)*.762);
             col+=spectrum(clock*.772+atan(r.x,r.y)*2.667+.586*a)*.217*gleam;
             col+=warm*.141*spot((b-1.043)*.96);
             vec2 panel=p.xz+R.xz*4.54;
             float patchy=spot((panel.y+1.496)*1.644)*spot((panel.x+2.145)*.396);
             col+=spectrum(panel.x*.624-clock*.686)*patchy*.223;
             col+=pulse*warm*.574*spot((p.z-1.164)*.188);
           }else if(p.y>76.52&&p.y<76.54){
             float west=p.z>3.47?-11.219:-10.177;
             float rim=min(min(p.z+21.679,24.288-p.z),min(p.x-west,1.829-east));
             float lightwell=max(max(-8.113-p.x,east+.331),max(-18.556-p.z,p.z+5.342));
             float numbers=max(abs(p.z+4.798)-.296,abs(p.x+3.977)-1.37);
             float interior=max(max(7.197-p.z,p.z-21.02),max(-9.166-p.x,east+.331));
             float lift=max(abs(east-.248)-.314,abs(p.z-4.523)-1.968);
             float post=min(rim,min(lightwell,min(numbers,lift)));
             light*=.483+.517*smoothstep(.0,.921,post);
             light*=.542+.458*smoothstep(-.584,1.066,interior);
             float projected=max(abs(p.z+4.449)-.31,abs(p.x+3.421)-1.504);
             light*=.713+.287*smoothstep(-.316,.248,projected);
             float shadow=spot((rim-.741)*47.)+.327*spot((lightwell-.512)*24.);
             light*=1.-.42*shadow;
             float bounce=spot(numbers*1.84);
             col+=warm*bounce*.278;
             col+=cold*.091*spot(lightwell*2.83);
           }else if(p.y>104.55&&p.y<104.58){
             vec2 pole=p.xz-vec2(-.649,14.129);
             float radius=length(pole);
             float fence=min(min(p.z-7.197,21.02-p.z),min(p.x+9.166,-.331-east));
             light*=.391+.609*smoothstep(0.,.962,min(radius-2.541,fence));
             float radial=length(pole-vec2(.64,.389));
             float ring=spot((radial-2.613)*27.);
             vec2 sunDir=normalize(vec2(.581,.391));
             float strip=smoothstep(.164,.413,abs(dot(pole,vec2(sunDir.y,-sunDir.x))));
             light*=1.-.662*(1.-strip)*step(0.,dot(sunDir,pole));
             light*=1.-.494*ring;
             float lowered=smoothstep(.1,10.,elapsed)-smoothstep(23.,29.53,elapsed);
             float shadow=length(pole-sunDir*(38.244-34.64*lowered)*.978);
             light*=.467+.533*smoothstep(1.753,2.173,shadow);
             col+=spectrum(clock*.763+radius)*.119*spot(radius-2.391);
           }
           col*=light;
           if(activeEvent&&elapsed>12.563){
             vec2 paper=plane*13.72;
             float seed=hash(floor(paper)),twist=seed*7.181;
             float snow=smoothstep(12.8,15.3,elapsed-4.*seed)*(1.-smoothstep(22.871,26.09,elapsed));
             vec2 cell=fract(paper)-.5;
             vec2 paperEdge=abs(mat2(cos(twist),-sin(twist),sin(twist),cos(twist))*cell);
             float mark=1.-smoothstep(.12,.22,max(paperEdge.x,paperEdge.y*.41));
             col=mix(col,spectrum(seed*217.)*.969,snow*step(.691,seed)*mark);
           }
         }
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   mat.name='One Times Square • '+['exterior','entrance','Ball gallery','Skywalk','roof'][id]+(clear?' glass':'')
   mat.userData.noShadow=clear||id!==0;mat.userData.skyRoom=id
   if(clear)mat.forceSinglePass=true
   if(id===0&&clear)window.BroadwayMeshes.streetGlass(k,mat,'Skywalk')
   return mat
 }
 // The north tip carries the two lower screens. The higher display,
 // numerals and mast sit on the broad south end behind the deck.
 function shell(k,t,q,lod){
   const {T,box,group,near,far,m,smoke,art,display,edge:wall,around,roof:cap,curtain,rails,rack,retail,shop}=q
   const {B,G,P,R,O,plate,sheet,image,mesh,join}=t
   const bands=near?1:0
   function lintel(w,i){
     if(far){q.surface(0,3.945,0,w,8.19,dark);return}
     if(i===0)retail(w,[['one',1.3],'tickets'])
     if(i===1){
       for(let [a,b,id,n]of [[-w*.5,-10.296,'sky',3],[11.219,w*.5,'tickets',1]])
         group((a+b)*.5,0,0,0,()=>retail(b-a,[id],n))
     }
     if(i===3||i===5)retail(w,i===3?['one','gift']:['tickets','sky'],2)
     if(i===4)q.surface(0,2.721,0,w,5.668,dark)
     q.surface(0,6.7575,0,w,2.565,q.glass)
     for(let j=0,n=max(1,round(w/2));j<=n;j++)box(w*(j/n-.5),6.81,.057,.096,2.67,.14,steel)
     box(0,8.56,.28,w+.52,1.39,.63,dark)
     art(0,8.57,.648,w+.17,1.19,i%2?24:25,2)
     box(0,7.87,.49,w+.41,.056,.22,alum)
   }
   function lowerFaces(){
     around(base,(w,i)=>{
       if(i===2)box(0,34.016,-.39,w,68.134,.81,dark)
       else{
         lintel(w,i)
         if(i===4)q.surface(0,38.029,0,w,59.932,dark)
         else curtain(w,8.04,edge,round(w/2.05),15,0)
       }
     })
     cap(base,edge,0x626977)
     // The roof visible through the opening is one level lower than
     // the gallery. Mirror the stepped outline around the service well.
     if(!far){
       const ring=[[-8.185,-5.071],[2.344,-5.071],[-1.871,-21.082],[-8.185,-21.082]]
       plate(ring,edge+.149,0x353b47,18)
       for(let j=0;j<ring.length;j++){
         const a=ring[j],b=ring[(j+1)%ring.length]
         wall(a,b,w=>B(0,edge+.292,0,w+.064,.463,.18,steel,1))
       }
       for(let j=0;j<12;j++){
         const z=-5.937-j*1.287,len=east(z)+7.697
         B(-8.021+len*.5,edge+.193,z,len,.084,.085,slate,1)
       }
     }
   }
   function broadway(){
     // Continuous campaign over the 42nd Street corner.
     group(-9.44,0,21.24,0,()=>{
       const left=13.11,right=13.43
       box(right/2,25.16,.49,right+.14,31.56,.89,dark)
       art(right/2,25.16,.968,right+.072,31.24,3,1,left/(left+right),1)
       group(0,0,0,-H,()=>{
         box(-left/2+.41,25.16,.44,left+1.07,31.56,.91,dark)
         art(-left/2+.45,25.16,.951,left+1.02,31.24,3,1,0,left/(left+right))
       })
     })
     wall(base[1],base[2],w=>{
       const u=w/2-7.03
       display(u,32.54,1.19,13.31,45.36,4,4)
       display(u-12.64,12.68,.88,8.28,6.48,18,1)
       if(far)return
       if(near)for(let y=11.2;y<65;y+=4.03)box(-5,y,.26,w-10,.18,.61,steel)
       for(let [a,b]of [[-19.225,liftU-2.364],[liftU+2.364,10.905]])
         box((a+b)*.5,6.12,1.498,b-a,.42,2.96,dark)
       box(-4.16,6.48,2.977,30.18,1.094,.172,steel)
       art(-4.16,6.49,3.087,30.12,.965,25,2)
       for(let s of S){
         group(-4.16+s*15.09,6.48,1.55,s*H,()=>{
           box(0,0,0,2.98,1.082,.142,steel)
           art(0,0,.083,2.907,.964,s>0?32:45)
         })
         group(12.17+s*.118,4.14,.872,s*H,()=>art(0,0,0,1.26,2.387,0,1))
       }
       box(12.17,4.14,.872,.188,2.486,1.336,dark)
       if(near){
         for(let i=0;i<32;i++)if(abs(-18.91+i*.947-liftU)>2.36)box(-18.91+i*.947,5.903,1.572,.046,.018,2.52,alum)
         for(let i=0;i<8;i++)if(abs(-17.17+i*3.73-liftU)>3.731)box(-17.17+i*3.73,5.885,1.749,2.716,.036,.121,q.white)
       }
     })
   }
   function stack(){
     group(-5.01,0,-21.31,PI,()=>{
       if(!far){
         for(let s of S){
           group(s*7.89,0,-.94,s*H,()=>rack(5.09,9.7,70.89,0))
           box(s*5.3,39.984,-.97,4.42,61.683,3.5,0x1b2228)
         }
         for(let y=11.02;y<70.51;y+=5.32)box(0,y,-.23,16.2,.33,3.46,steel)
         box(0,8.537,1.773,16.81,1.137,.784,steel)
         art(0,8.543,2.219,16.58,.947,24,2)
       }
       box(0,39.952,.721,16.78,63.43,1.6,dark)
       display(0,24.53,2.104,16.41,30.51,1,1)
       display(0,55.28,2.104,16.41,30.54,0,3)
       if(far)return
       box(0,71.074,1.391,16.944,.465,3.423,dark)
       box(0,70.951,3.096,16.942,.322,.082,alum)
       box(0,6.32,.87,10.96,.39,2.54,dark)
       box(0,6.32,2.065,11.24,.89,.21,steel)
       art(0,6.32,2.212,11.09,.81,32)
       box(0,7.41,-.15,9.32,2.94,.61,steel)
       if(!near)return
       box(0,.049,.436,6.41,.098,.966,0x7b7c7c)
       box(0,.123,.43,5.31,.05,.63,0x232327)
       for(let i=-2;i<=2;i++){
         box(1.22*i,2.95,.067,1.12,5.78,.21,q.glass)
         box(i*1.22+.487,1.54,.249,.046,1.28,.11,gold)
         box(i*1.22,1.006,.227,1.12,.097,.055,alum)
         box(i*1.22-.592,2.962,.197,.066,5.63,.072,steel)
       }
       for(let side of S){
         box(2.99*side,3.12,.484,.42,6.22,.93,steel)
         box(2.99*side,3.16,.954,.062,5.74,.075,white)
         R(2.89*side,6.27,1.88,4.86*side,8.53,.68,.071,alum,1)
         R(5.16*side,6.31,1.71,5.16*side,8.67,.327,.064,steel,1)
         group(side*4.53,0,.91,side*H,()=>rack(2.14,6.21,9.07,0))
         for(let i=0;i<4;i++)box(2.22*side,5.97,.43+i*.43,4.26,.043,.064,white)
       }
     })
   }
   function high(){
     if(!near){
       around(shoulder,w=>curtain(w,edge,deck,ceil(w/2.17),2,0))
       const deckPoly=[outer[0],outer[1],outer[6],outer[7]]
       plate(deckPoly,deck,0xaca69e,4)
       around(crown,w=>curtain(w,deck,roof,ceil(w/2.29),7,0))
       cap(crown,roof,0x7a7d81)
     }else{
       around(crown,w=>curtain(w,82.848,104.466,ceil(w/2.17),6,0))
       cap(crown,104.471,0x696f78)
     }
     group(yearX,0,hotelNorth,PI,()=>{
       if(!far){
         for(let s of S)group(s*7.923,0,.467,s*H,()=>rack(3.034,82.867,104.72,0))
         for(let y=83.574;y<103.883;y+=3.671)box(0,y,.469,16.214,.218,2.179,steel)
       }
       box(0,93.78,.981,16.776,21.347,1.49,dark)
       display(0,90.51,1.979,16.412,14.127,2,1)
       display(0,100.031,1.979,16.412,4.785,32,3)
       if(!far){
         box(0,103.603,.85,16.66,2.159,1.971,dark)
         art(0,103.571,1.873,15.712,1.96,45,3)
         rack(12.7,104.641,109.163,-.038)
         for(let s of S)box(7.68*s,103.695,0,.18,8.53,.21,alum)
       }
       box(0,106.921,.713,11.91,4.76,.57,dark)
       art(0,106.934,1.079,11.45,4.36,31,3)
       if(!far)for(let s of S){
         box(0,106.921+s*2.37,.987,11.96,.092,.173,q.light)
         box(s*5.916,106.921,.987,.089,4.74,.171,q.light)
       }
     })
     const h=42.367
     R(mastX,roof,mastZ,mastX,roof+h,mastZ,.269,alum,1,near?12:7)
     R(mastX,roof+h,mastZ,mastX,roof+h+.334,mastZ,.183,red,2,6)
     const ball=new T.SphereGeometry(1.905,far?15:near?52:27,far?9:near?34:16)
     const a=ball.attributes.uv
     for(let i=0;i<a.count;i++)a.setXY(i,30.002+a.getX(i)*.996,a.getY(i))
     const v=new Float32Array(ball.attributes.position.count*3).fill(1)
     ball.setAttribute('color',new T.BufferAttribute(v,3))
     k.add(ball,t.opaque,new T.Matrix4().makeTranslation(mastX,roof+38.244,mastZ))
   }
   // Ground-floor display shops register through the shared Times Square
   // queue, before the remaining architecture is scheduled.
   lowerFaces()
   k.phases(broadway,stack,high)
 }
 function entrance(t){
   const {k,G,B,R,P,O,trim,image,join,hoop,pipe,near}=t
   const depth=6.192,mid=.462
   function frame(){
     B(mid,.013,-depth*.5,21.54,.116,depth,0x9d9a94,3)
     B(mid,5.517,-depth*.5+.039,21.539,.189,depth+.082,0x313538,19)
     B(mid,2.762,-depth-.041,21.559,5.559,.153,navy,7)
     for(let x of [-10.214,11.129])B(x,2.701,-depth*.5,.173,5.62,depth,steel,7)
     const windows=(a,b,n)=>{
       const x=(a+b)*.5,w=b-a
       P(x,2.745,-.048,w,5.567,glass,9)
       for(let j=0;j<=n;j++){
         const x=a+w*j/n
         B(x,2.751,0,.104,5.627,.237,steel,1)
         B(x,2.748,.134,.074,5.606,.073,silver,1)
       }
       B(x,.156,.047,w,.217,.186,alum,1)
       B(x,3.561,.041,w,.163,.205,alum,1)
       B(x,5.396,.046,w,.173,.207,steel,1)
       B(x,5.151,.13,w-.042,.059,.057,glow,2)
     }
     windows(-10.292,liftU-2.431,2)
     windows(liftU+2.431,doorU-1.653,3)
     windows(doorU+1.653,11.221,2)
     B(doorU,4.391,.019,3.276,2.176,.218,navy,7)
     B(doorU,3.292,.188,3.657,.231,.646,steel,1)
     image('name',doorU,4.551,.171,3.06,.482,0,12)
     image('now',doorU,3.929,.173,1.831,.254,0,15)
     image('exit',doorU,3.619,-.237,.746,.236,PI,12)
     B(doorU,.039,.352,3.359,.061,1.022,slate,3)
     B(doorU,.081,-.503,3.361,.022,1.991,graphite,6)
     for(let s of S){
       const u=doorU+s*1.586
       G(u,0,.588,s*H,()=>{
         trim(0,1.672,0,1.039,3.117,steel,1,.084,.073)
         B(0,1.67,0,.951,3.011,.043,glass,9)
         R(.276,1.018,-.134,.276,2.271,-.134,.033,silver,1)
         for(let y of [1.088,2.194])R(.276,y,-.118,.276,y,-.04,.027,silver,1)
       })
       B(u+.229*s,1.791,.173,.192,3.44,.511,alum,1)
     }
     B(.273,4.194,.141,4.167,.867,.137,navy,7)
     image('sky',.273,4.219,.227,3.571,.474,0,12)
     B(9.263,4.179,.142,3.331,.872,.143,navy,7)
     image('tickets',9.258,4.191,.231,2.286,.446,0,12)
   }
   function ticketing(){
     B(4.903,.571,-4.015,6.463,1.028,.761,0x163768,7)
     B(4.902,1.154,-4.021,6.532,.154,.932,white,3)
     B(4.905,1.041,-3.608,6.459,.066,.074,cyan,2)
     B(4.93,.161,-3.621,6.382,.121,.071,steel,1)
     for(let i=-3;i<=3;i++)B(4.932+i*.873,.622,-3.627,.019,.774,.047,blue,1)
     image('tickets',4.918,.627,-3.586,2.139,.379,0,12)
     for(let i of [2.916,4.896,6.919]){
       B(i,1.347,-4.018,.081,.271,.09,steel,1)
       B(i,1.541,-4.073,.527,.313,.063,black,7,0,-.181)
       B(i-.376,1.319,-3.749,.168,.127,.231,black,7,0,.183)
       P(i-.372,1.343,-3.633,.119,.077,cyan,2,0,.167)
       B(i+.383,1.363,-3.829,.19,.291,.031,steel,1,0,.116)
       image('city',i+.387,1.366,-3.804,.144,.224,0,10,.116)
     }
     B(4.873,3.22,-6.016,6.722,3.561,.281,ink,7)
     image('front',4.879,3.229,-5.843,6.379,3.319,0,11)
     for(let n=0;n<2;n++){
       const x=9.628+1.017*n
       B(x,1.496,-4.411,.738,2.858,.637,steel,7)
       B(x,.291,-4.415,.811,.426,.712,ink,7)
       B(x,1.779,-4.052,.691,1.661,.132,navy,7)
       image(n?'prism':'city',x,1.89,-3.968,.612,1.162,0,11)
       B(x,1.177,-3.919,.383,.052,.127,cyan,2)
     }
     B(9.979,3.631,-4.218,2.426,.688,.114,blue,7)
     image('travel',9.979,3.641,-4.133,2.073,.301,0,12)
   }
   function lights(){
     for(let j=0;j<5;j++){
       const x=-7.933+3.858*j
       B(x,5.286,-3.211,.067,.091,5.55,black,7)
       for(let m=0;m<4;m++){
         const z=-1.262-1.319*m
         R(x,5.317,z,x,5.051,z-.051,.084,steel,7)
         R(x,5.057,z-.048,x,5.021,z-.062,.067,glow,2)
       }
     }
     // Suspended light rings emphasize the approach along the window.
     for(let j=0;j<4;j++){
       const x=-3.047+3.013*j,y=4.507+.139*sin(j*4.29),z=-2.479
       hoop(x,y,z,1.144,.057,chrome,1,22)
       hoop(x,y-.051,z,1.136,.028,j%2?cyan:glow,2,22)
       for(let n=0;n<3;n++){
         const u=x+sin(n*TAU/3)*1.139,v=z+cos(n*TAU/3)*1.139
         R(u,y,v,u,5.473,v,.012,ink,7,4)
       }
     }
   }
   function panels(){
     B(-2.371,.339,-5.012,4.728,.533,1.731,smoke,7)
     B(-2.379,.638,-5.014,4.855,.077,1.755,silver,1)
     B(-2.257,3.081,-6.018,5.869,3.994,.243,navy,7)
     image('name',-2.247,4.174,-5.833,4.769,.437,0,12)
     for(let j=-3;j<=3;j++){
       const x=-2.284+.599*j
       R(x,.671,-4.691,x,1.978,-4.691,.031,silver,1)
       R(x,1.932,-4.676,x,1.962,-4.676,.233,steel,1,8)
       O(x,2.18,-4.681,.242,.244,.241,j%3?glow:chrome,j%3?33:32,0,0,0,9)
       B(x,1.401,-4.668,.472,.481,.067,ink,7)
       image(['first','second','apple','year','century','puck','new'][j+3],
           x,1.405,-4.619,.411,.138,0,12)
     }
     B(-7.508,.493,-4.164,3.181,.841,3.213,navy,7)
     B(-7.509,.912,-4.136,3.089,.132,3.151,slate,1)
     O(-7.491,2.416,-4.123,1.432,1.43,1.429,cyan,32,0,0,0,24)
     for(let i=-1;i<=1;i++)hoop(-7.491,2.396+.791*i,-4.123,1.468-.229*abs(i),.021,alum,1,22)
     G(-9.987,2.449,-2.911,H,()=>image('prism',0,0,.167,3.486,4.196,0,11))
     image('drop',-7.486,.523,-2.536,2.681,.313,0,12)
   }
   G(3.85,0,-.035,angle,()=>k.phases(frame,ticketing,lights,panels))
 }
 function machine(t){
   const {k,G,B,R,O,P,image,trim,pipe,near}=t
   function track(){
     for(let s of S){
       B(s*2.241,40.413,.044,.351,81.478,.319,steel,1)
       B(s*2.237,40.356,2.64,.188,81.314,.281,steel,1)
       B(s*2.302,40.456,1.398,.051,81.236,2.452,glass,9)
       B(s*2.272,40.513,2.774,.048,81.071,.051,cyan,16)
       B(s*2.317,40.456,1.436,.097,81.284,.116,alum,1)
       for(let j=0;j<20;j++){
         const y=.184+j*4.006
         B(s*2.246,y,1.36,.281,.161,2.969,steel,1)
         if(near)R(2.279*s,y,j%2?.022:2.708,2.279*s,y+4.017,j%2?2.708:.022,.063,silver,1,5)
       }
     }
     P(0,40.31,2.764,4.448,80.807,glass,9)
     B(0,80.837,1.288,4.764,.519,3.276,silver,1)
     B(0,81.133,1.277,4.337,.126,2.911,slate,1)
     B(0,40.29,2.827,.041,80.678,.047,steel,1)
     for(let j=1;j<20;j++){
       const y=4.006*j
       B(0,y,2.808,4.564,.072,.078,alum,1)
     }
     for(let y of [lower,history,deck]){
       B(0,y-.086,-.111,4.649,.171,.244,steel,1)
       for(let s of S){
         B(s*1.714,y+1.799,-.057,1.034,3.647,.271,steel,1)
         B(s*1.173,y+1.644,-.073,.117,3.211,.359,alum,1)
         B(s*1.197,y+1.624,-.267,.056,3.187,.058,glow,2)
         B(s*1.462,y+1.376,-.226,.179,.42,.09,black,7)
         R(s*1.464,y+1.361,-.309,s*1.464,y+1.361,-.276,.056,cyan,2)
       }
       B(0,y+3.48,-.052,3.419,.721,.227,navy,7)
       image('ride',0,y+3.478,-.198,2.893,.319,PI,12)
       B(0,y+3.952,.034,4.328,.253,.312,steel,1)
       B(0,y+.019,-.047,2.107,.037,.344,alum,1)
     }
     B(0,74.37,.024,4.278,4.308,.176,slate,1)
   }
   function car(){
     B(0,-.148,1.267,4.129,.315,2.618,slate,21)
     B(0,.008,1.29,4.024,.054,2.466,0x606268,23)
     B(0,3.278,1.29,4.144,.204,2.719,ink,21)
     B(0,3.141,1.294,3.816,.082,2.391,black,20)
     P(0,1.621,2.556,4.048,3.191,glass,31)
     B(0,3.083,1.26,3.397,.061,1.956,glow,22)
     B(0,3.042,1.26,3.283,.037,1.853,graphite,20)
     for(let s of S){
       B(2.024*s,1.644,1.287,.043,3.212,2.523,glass,31)
       B(1.497*s,1.589,.084,.892,3.172,.127,ink,20)
       for(let z of [.071,2.516]){
         B(s*1.983,1.613,z,.134,3.197,.142,silver,21)
         B(s*1.914,1.663,z-.037,.038,3.01,.068,glow,22)
       }
       for(let y of [.103,3.041]){
         B(2.011*s,y,1.284,.154,.146,2.547,steel,21)
         B(2.077*s,y,1.283,.027,.043,2.523,cyan,22)
       }
       R(1.828*s,1.042,.099,1.828*s,1.042,2.327,.041,alum,21,8)
       for(let z of [.668,2.037])R(1.827*s,1.041,z,2.017*s,.951,z,.027,steel,21,6)
     }
     // Separate sliding leaves, lamp strips and brushed sill ride
     // with the observer. The shaft side of the landing remains fixed.
     for(let s of S){
       const door=s<0?47:48
       B(s*1.556,1.591,.206,1.047,3.163,.078,slate,door)
       B(s*1.111,1.529,.249,.071,2.892,.021,graphite,door)
       B(s*1.086,1.527,.264,.023,2.763,.026,glow,door+2)
       B(s*1.532,.136,.274,.921,.181,.037,alum,door)
       for(let j=0;j<3;j++)B(s*1.567,1.107+j*.051,.265,.754,.013,.031,steel,door)
       B(s*1.724,1.584,.317,.341,3.061,.153,navy,20)
       B(s*1.719,1.671,.421,.227,.801,.083,black,20)
       for(let j=0;j<3;j++){
         R(s*1.719,1.411+j*.251,.45,s*1.719,1.411+j*.251,.503,.062,alum,21,8)
         R(s*1.719,1.411+j*.251,.493,s*1.719,1.411+j*.251,.514,.034,j===2?cyan:glow,22,8)
       }
       B(1.944*s,2.632,1.319,.103,.516,2.349,navy,20)
       image('ride',1.882*s,2.701,1.319,2.124,.237,-s*H,52)
       image('full',1.878*s,2.495,1.319,1.918,.047,-s*H,51)
       for(let i=0;i<6;i++)B(1.898*s,.219,.459+i*.343,.123,.361,.279,steel,21)
       B(s*1.657,.088,1.301,.049,.021,2.169,cyan,22)
     }
     B(0,2.878,2.446,3.826,.371,.098,graphite,20)
     image('name',0,2.911,2.387,2.939,.244,PI,52)
     image('full',0,2.746,2.386,3.166,.04,PI,51)
     for(let j=-2;j<=2;j++){
       B(j*.562,3.021,1.298,.119,.051,1.811,navy,20)
       B(j*.562,2.989,1.298,.026,.031,1.714,glow,22)
     }
     R(-1.842,1.041,2.325,1.842,1.041,2.325,.041,silver,21,8)
     for(let y of [.128,3.049]){
       B(0,y,2.551,4.064,.193,.104,steel,21)
       B(0,y,2.614,4.111,.051,.053,cyan,22)
     }
   }
   const [x,z]=at(liftU,0)
   G(x,0,z,angle,()=>k.phases(track,car))
 }
 const stairOpening=rect(stairWest-.036,stairStart-.019,stairEast+.036,turnEnd+.041)
 const skirt=[outer[0],outer[1],outer[2],at(southEnd,-.129),at(northEnd,-.129),outer[5],...outer.slice(6)]
 const edges=(path,fn)=>path.forEach((a,i)=>fn(a,path[(i+1)%path.length],i))
 function overlook(t){
   const {B,R,P,edge,sheet,pipe,plate,G,k}=t
   function span(){
     const holes=[opening,stairOpening]
     plate(skirt,deck,0x968e85,4,holes)
     plate(skirt,deck-.424,0x555964,19,holes)
     for(let lane of [skirt,opening,stairOpening]){
       edges(lane,(a,b)=>sheet(a,b,deck-.424,deck,alum,1))
     }
     // Three bays of walkable fritted glass folded around the
     // separately moving car. Keep the shaft entirely unobstructed.
     G(3.85,0,-.035,angle,()=>{
       for(let [a,b,v]of [[southEnd,liftU-2.29,-.129],[liftU+2.29,northEnd,-.129],[liftU-2.29,liftU+2.29,2.834]]){
         const u=(a+b)*.5,z=(v+outside)*.5,d=outside-v
         P(u,deck-.009,z,b-a,d,glass,9,0,-H)
         const n=ceil((b-a)/1.346),m=ceil(d/1.565)
         for(let j=0;j<=n;j++){
           const x=a+j*(b-a)/n
           if(!j&&v>0||j===n&&a<liftU)continue
           B(x,deck-.213,z,.102,.428,d,steel,1)
           B(x,deck-.423,z,.207,.068,d+.037,alum,1)
           B(x,deck-.116,z,.164,.067,d+.017,black)
         }
         for(let j=0;j<=m;j++){
           const Z=v+d*j/m
           B(u,deck-.088,Z,b-a,.177,.066,steel,1)
           B(u,deck-.224,Z,b-a,.188,.046,slate)
         }
       }
       for(let x of [liftU-2.29,liftU+2.29]){
         B(x,deck-.217,1.343,.14,.441,2.942,ink,1)
         B(x,deck-.203,3.778,.143,.412,1.924,steel,1)
       }
       for(let x of [southEnd+.17,northEnd-.17])R(x,deck-.442,4.509,x,deck-3.381,.238,.143,silver,1)
     })
     for(let i=0;i<4;i++){
       let v=i/3,X=-8.113+(east(wellRear)+7.771)*v,U=-8.113+(east(wellFront)+7.771)*v
       R(X,deck-.999,wellRear,U,deck-1.166,wellFront,i===1||i===2?.084:.145,graphite,1)
     }
     for(let i=0;i<=6;i++){
       let a=wellFront+(wellRear-wellFront)*i/6,b=wellFront+(wellRear-wellFront)*(i+1)/6
       const x=east(a)-.359,X=east(b)-.359
       B((-8.565+x)*.5,deck-1.232,a,8.909+x,.236,.19,steel,1)
       if(i<6){
         R(-8.16,deck-1.281,a,X,deck-1.281,b,.057,graphite,1)
         R(-8.16,deck-1.392,b,x,deck-1.392,a,.056,graphite,1)
         for(let [u,v]of [[-8.163,-8.163],[x,X]]){
           R(u,deck-(i%2?.413:1.271),a,v,deck-(i%2?1.271:.413),b,.081,steel,1)
         }
       }
     }
   }
   function guard(p,h,inner=false){
     edges(p,(a,b,i)=>edge(...a,...b,w=>{
       const n=max(1,round(w/1.253)),step=w/n
       B(0,deck+.079,0,w,.159,.114,steel,1)
       B(0,deck+.124,inner?-.062:.062,w,.029,.034,glow,2)
       B(0,deck+h+.022,0,w+.016,.041,.059,alum,1)
       P(0,deck+(h+.109)*.5,0,w,h-.104,glass,9)
       if(!inner){
         B(0,deck-.324,.022,w,.392,.224,steel,1)
         B(0,deck-.493,.127,w,.086,.119,white,2)
         B(0,deck-.087,.126,w,.068,.076,alum,1)
       }
       for(let j=0;j<n;j++){
         const x=j*step-w*.5
         B(x,deck+(h+.139)*.5,0,.014,h-.137,.031,0x67929b,1)
         B(x,deck+.242,0,.121,.222,.053,slate,1)
         B(x,deck+.222,.016,.101,.064,.071,chrome,1)
       }
     }))
   }
   k.phases(span,function perimeter(){guard(outer,2.476)},function skylight(){guard(opening,1.279,true)})
 }
 function windows(t){
   const {k,B,P,R,sheet,edge,plate,image}=t
   function panel(a,b,y,Y,living=false){
     const h=Y-y
     edge(...a,...b,w=>{
       const n=max(1,round(w/1.674)),p=w/n
       P(0,y+.5*h,-.041,w,h,glass,9)
       for(let j=0;j<=n;j++){
         const x=j*p-w*.5
         B(x,y+.5*h,.02,.107,h,.178,slate,1)
         B(x+.027,y+.5*h,.097,.061,h,.042,alum,1)
         if(j<n)B(x+p*.5,y+h-.143,.018,p-.091,.278,.127,steel,1)
       }
       B(0,y+.184,.011,w,.362,.171,steel,1)
       B(0,y+.374,.024,w,.036,.196,living?glow:cyan,2)
       B(0,y+h*.652,.011,w,.086,.159,alum,1)
     })
   }
   function facade(){
     // Broad daylight on the gallery's east and south walls.
     // The main aperture is cut all the way to the glass elevator.
     edges(shoulder,(a,b,i)=>{
       if(i===0){panel(a,b,history,deck-.432);return}
       if(i===1){
         const A=at(liftU-2.238,0),B=at(liftU+2.238,0)
         panel(a,A,history,deck-.432)
         panel(B,b,history,deck-.432)
         return
       }
       sheet(a,b,history-.131,deck-.418,navy,7)
       edge(...a,...b,w=>{
         B(0,history+.242,.013,w,.342,.107,slate,1)
         B(0,deck-.792,.028,w,.623,.141,slate,1)
         if(i<4&&w>2){
           const n=ceil(w/2.583)
           for(let j=0;j<n;j++){
             const x=(j+.5)*w/n-w*.5
             P(x,history+3.964,.027,w/n-.091,6.862,0x3a4558,7)
             B(x,history+.531,.041,w/n-.191,.065,.121,cyan,16)
           }
         }
       })
     })
   }
   function lounge(){
     edges(crown,(a,b,i)=>{
       if(i!==2)panel(a,b,deck,82.811,true)
     })
     const z=hotelNorth,x=-1.769
     panel(crown[2],[x+2.097,z],deck,82.811,true)
     panel([x-2.097,z],crown[3],deck,82.811,true)
     for(let s of S){
       B(x+s*2.074,deck+1.618,z,.192,3.714,.462,steel,1)
       B(x+s*1.978,deck+1.599,z,.059,3.246,.574,orange,2)
     }
     B(x,deck+3.573,z,4.323,.765,.558,ink,7)
     image('sky',x,deck+3.562,z+.306,3.731,.549,0,12)
     image('roof',x,deck+3.562,z-.311,3.061,.527,PI,12)
     P(x,deck+5.117,z,4.194,2.333,glass,9)
     for(let s of S)B(x+.764*s,deck+5.117,z,.087,2.319,.131,alum,1)
     plate(crown,82.763,0x646875,19)
   }
   k.phases(facade,lounge)
 }
 function stairway(t){
   const {B,R,P,sheet,trim,image,k}=t
   function flights(){
     const half=(deck-history)*.5,N=24,step=(stairEnd-stairStart)/N,rise=half/N
     const width=stairEast-stairWest
     B(mid,history+half-.137,(turnEnd+stairEnd)*.5,width,.274,turnEnd-stairEnd,0x535967,3)
     B(mid,history+half+.993,turnEnd,width,1.999,.191,0x1d2745,7)
     image('go',mid,history+half+1.323,turnEnd-.112,2.937,.422,PI,12)
     image('then',mid,history+half+.691,turnEnd-.119,1.913,.292,PI,15)
     for(let j=0;j<2;j++){
       const x=j?stairR:stairL
       const low=history+j*half,Z=j?stairEnd:stairStart,sign=j?-1:1
       for(let n=0;n<N;n++){
         const z=Z+sign*step*(n+.5),top=low+(n+1)*rise
         B(x,top-.123,z,tread,.246,step,0x4e5667,7)
         B(x,top-.015,z-sign*(step-.048)*.5,tread-.04,.031,.05,j?glow:cyan,2)
       }
       for(let s of S){
         const X=x+s*(tread*.5-.036)
         R(X,low+1.058,Z,X,low+half+1.058,Z+sign*(stairEnd-stairStart),.047,chrome,1,8)
         R(X,low-.137,Z,X,low+half-.137,Z+sign*(stairEnd-stairStart),.133,steel,1,6)
         for(let n=0;n<=N;n+=4)R(X,low+n*rise,Z+sign*step*n,X,low+n*rise+1.042,Z+sign*step*n,.03,alum,1,6)
       }
     }
   }
   function side(){
     const width=stairEast-stairWest
     const h=(deck-history)*.5
     for(let x of [stairWest,stairEast]){
       B(x,history+h-1.361,14.092,.137,2*h-2.791,9.871,ink,7)
       B(x,deck-1.307,14.092,.061,2.642,9.871,glass,9)
       B(x,deck+.571,14.093,.043,1.142,9.811,glass,9)
       B(x,deck+1.167,14.091,.086,.06,9.906,slate,1)
       for(let j=0;j<=6;j++)B(x,deck+.579,9.246+j*1.612,.081,1.173,.121,alum,1)
     }
     B(mid,history+h,turnEnd+.053,width,2*h,.104,ink,18)
     B(mid,deck+.564,turnEnd,width,1.142,.05,glass,9)
     B(mid,deck+1.168,turnEnd,width+.04,.063,.101,alum,1)
     B(stairL,deck+.571,stairStart,tread,1.142,.052,glass,9)
     B(stairL,deck+1.174,stairStart,tread+.071,.067,.106,alum,1)
     B(stairR,history+1.596,stairStart,tread,3.192,.16,navy,7)
     B(mid,history+3.381,stairStart,width*1.19,.598,.219,steel,1)
     image('go',mid,history+3.382,stairStart-.121,2.924,.448,PI,12)
     image('then',stairR,history+1.661,stairStart-.096,1.408,.326,PI,15)
     image('prism',stairR,history+.859,stairStart-.093,.782,1.042,PI)
   }
   k.phases(flights,side)
 }
 function roofBank(t,level){
   const {B,G,R,P,image}=t
   G(vipX,level,vipZ,PI,()=>{
     B(0,.031,-1.296,2.996,.062,1.191,0x1b2533,3)
     B(0,1.737,-1.862,3.093,3.468,.273,steel,1)
     for(let s of S){
       B(s*.621,1.469,-1.692,1.183,2.864,.083,silver,1)
       B(s*1.408,1.548,-1.568,.241,3.071,.484,graphite,1)
       B(s*1.251,1.468,-1.521,.061,2.836,.368,glow,2)
       B(s*.584,.284,-1.624,1.143,.308,.051,0x515969,1)
       R(s*.18,1.088,-1.538,s*.181,1.616,-1.54,.026,alum,1)
       B(s*1.378,1.338,-1.299,.137,.41,.069,ink,7)
       for(let j=0;j<2;j++)R(s*1.373,1.239+j*.166,-1.272,s*1.373,1.239+j*.166,-1.231,.045,j?glow:cyan,2)
     }
     B(0,3.221,-1.584,3.093,.591,.547,navy,7)
     image('vip',0,3.225,-1.298,2.389,.367,0,12)
     image(level===deck?'roof':'sky',0,1.764,-1.616,1.653,.238,0,14)
     B(0,3.468,-1.536,3.297,.085,.976,alum,1)
     B(0,3.424,-1.134,3.035,.043,.083,glow,2)
   })
 }
 function plateau(e,t,r){
   const {B,R,P,sheet,edge,plate,k,hoop,profile,band}=e
   function floor(){
     plate(shoulder,history,0x484366,3)
     plate(crown,roof,0x918780,4)
     edges(crown,(a,b)=>edge(...a,...b,w=>{
       P(0,roof+.671,0,w,1.167,glass,9)
       B(0,roof+1.279,0,w,.072,.085,silver,1)
       B(0,roof+.067,.019,w,.261,.178,steel,1)
       for(let j=0,n=ceil(w/1.41);j<n;j++){
         const x=w*(j/n-.5)
         B(x,roof+.639,.031,.061,1.232,.073,alum,1)
         B(x,roof+.058,.031,.16,.386,.206,graphite,1)
       }
     }))
     profile(mastX,roof,mastZ,2.23,.28,2.23,steel,1,36)
     profile(mastX,roof+.253,mastZ,1.747,.824,1.747,0x313e52,7,36)
     profile(mastX,roof+1.051,mastZ,.763,.459,.763,alum,1,28)
     band(mastX,roof+.501,mastZ,1.759,.294,0x3e8bfa,16,36)
     hoop(mastX,roof+.258,mastZ,2.234,.033,glow,2,36)
     band(mastX,roof+.089,mastZ,2.613,1.137,glass,9,40)
     hoop(mastX,roof+1.231,mastZ,2.613,.038,chrome,1,40)
     hoop(mastX,roof+.041,mastZ,2.613,.074,black,1,40)
     for(let [x,y,z]of arc(mastX,roof,mastZ,2.612,0,TAU,12).slice(1)){
       B(x,y+.624,z,.066,1.183,.066,steel,1)
       B(x,y+.134,z,.134,.212,.126,alum,1)
     }
     for(let [x,y,z]of arc(mastX,roof,mastZ,.239,0,TAU,4).slice(1))
       R(x,roof+1.313,z,x,roof+42.311,z,.039,chrome,1,6)
   }
   function mezzanine(){
     roofBank(t,deck)
     const {B,G,R,image,hoop,profile,pipe,trim}=t
     for(let z of [9.437,14.027,18.319]){
       const x=z>10?-.796:.448
       hoop(x,deck+5.749,z,1.77,.072,alum,1,21)
       hoop(x,deck+5.689,z,1.729,.047,glow,2,21)
       for(let s of S)R(x+s*1.722,deck+5.753,z,x+s*1.727,82.741,z,.029,ink,1)
     }
     G(-1.843,deck,19.711,PI,()=>{
       B(0,1.964,-.857,6.237,3.913,.181,navy,7)
       B(0,1.934,-.718,5.978,3.592,.137,steel,1)
       image('front',0,1.941,-.621,5.674,2.839)
       B(0,.322,.537,5.921,.628,.809,0x402d20,5)
       B(0,.609,.528,6.133,.107,.969,brass,1)
       B(0,.087,.519,5.934,.083,.876,glow,2)
       for(let i=-3;i<=3;i++)B(i*.851,.717,.547,.796,.186,.763,0x6a3624,6)
     })
     for(let x of [-7.431,-3.087,2.588,5.121]){
       for(let z of [7.757,20.477])B(x,79.703,z,.132,6.157,.131,silver,1)
     }
   }
   function roofside(){
     roofBank(r,roof)
     const {B,R,P,image,G,mesh,profile}=r
     G(-6.489,roof,19.334,PI,()=>{
       B(0,.486,0,3.417,.964,1.076,navy,7)
       B(0,.971,0,3.469,.084,1.171,silver,1)
       B(0,.88,0,3.429,.043,1.133,glow,2)
       B(0,.082,0,3.452,.144,1.096,alum,1)
       image('lamp',0,.529,.552,2.815,.419,0,12)
       for(let j=-2;j<=2;j++){
         const x=.639*j
         profile(x,1.037,0,.236,.079,.236,alum,1,12)
         r.O(x,1.286,0,.193,.193,.193,white,j%2?33:32,0,0,0,10)
         B(x,1.104,.367,.352,.223,.041,ink,7,0,-.741)
         image(['first','second','apple','century','new'][j+2],x,1.128,.393,.429,.113,0,12,-.741)
       }
     })
   }
   k.phases(floor,mezzanine,roofside)
 }
 function terminal(t,x,y,z){
   const {B,G,R,image,profile,hoop}=t
   G(x,y,z,0,()=>{
     profile(0,.022,0,.352,.112,.352,steel,1,12)
     profile(0,.112,0,.147,.916,.147,slate,1,10)
     hoop(0,.992,0,.143,.02,cyan,16,12)
     B(0,1.224,0,.512,.734,.103,black,7,0,-.306)
     image('control',0,1.245,.069,.448,.663,0,11,-.306)
     B(0,1.494,-.121,.509,.123,.043,steel,1,0,-.306)
     B(0,.918,.069,.456,.061,.16,brass,1,0,-.306)
     B(0,.861,.068,.318,.019,.135,cyan,2,0,-.306)
   })
 }
 function countdown(t,x,y,z,w,a=0){
   t.image('time',x,y,z,w,w*.134,a,36)
   t.image('full',x+.012*sin(a),y+.318,z+.012*cos(a),w*.741,w*.387,a,37)
   t.image('happy',x+.023*sin(a),y,z+.023*cos(a),w*.998,w*.171,a,39)
 }
 function flurry(t,y1,length,x,z,width,depth,n=413){
   const V=[],I=[],UV=[],rnd=t.k.rng(1907+n)
   for(let j=0;j<n;j++){
     const X=x+width*(rnd()-.5),Y=y1+length*rnd(),Z=z+depth*(rnd()-.5)
     const h=(rnd()+.791)*(j%9?.038:.094),w=h*(j%9?.451:.117),a=rnd()*TAU,b=rnd()*1.998
     const q=rnd(),v=rnd()
     for(let [u,f]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       V.push(X+u*w*cos(a)-f*h*sin(a)*cos(b),Y+f*h*sin(b),Z+u*w*sin(a)+f*h*cos(a)*cos(b))
       UV.push(q,v)
     }
     const k=j*4
     I.push(k,k+1,k+2,k+2,k+3,k)
   }
   t.mesh(V,I,white,38,UV,'full')
 }
 function show(t,r){
   terminal(t,replayGallery[0],history,replayGallery[1])
   terminal(r,replayTop[0],roof,replayTop[1])
   flurry(t,history+6.422,.94,displayX,displayZ,8.317,5.471,571)
   flurry(r,roof+6.192,3.617,-.671,13.764,13.871,10.467,1107)
   // Below the permanent year numerals a second countdown faces
   // visitors on the west side. A second clock is visible from the mast.
   r.G(-5.347,roof,7.568,0,()=>{
     r.B(0,2.417,0,5.647,2.924,.214,ink,7)
     r.P(0,2.419,.117,5.443,2.699,blue,35)
     r.trim(0,2.419,.137,5.511,2.751,alum,1,.057,.13)
     r.image('drop',-.381,1.396,.144,2.764,.362,0,12)
     countdown(r,0,2.418,.158,4.865)
     for(let s of S)r.B(s*1.938,.959,-.093,.154,1.933,.16,steel,1)
   })
   r.G(mastX,roof,mastZ,0,()=>{
     for(let j=0;j<4;j++){
       const a=j*H
       r.image('lamp',1.784*sin(a),.648,1.784*cos(a),1.436,.177,a,12)
     }
   })
 }
 // Equal subdivisions of an icosahedron. A single triangle per cut
 // crystal carries the barycentric mask for its metal setting, avoiding
 // a second shell and six thousand extra vector allocations on arrival.
 function crystal(t,x,y,z,r,res,tag=32){
   const {T,k,opaque}=t,n=res+1,N=60*n*n
   const a=k.shared.skywalkBasis??=new T.IcosahedronGeometry(1,0).attributes.position.array
   const P=new Float32Array(N*3),C=new Float32Array(N*3).fill(1),uv=new Float32Array(N*2)
   let m=0,w=0
   for(let j=0;j<a.length;j+=9){
     const A=a[j],B=a[j+1],D=a[j+2],dx=(a[j+3]-A)/n,dy=(a[j+4]-B)/n,dz=(a[j+5]-D)/n
     const ex=(a[j+6]-A)/n,ey=(a[j+7]-B)/n,ez=(a[j+8]-D)/n
     const push=(u,v,s,h)=>{
       const X=A+u*dx+v*ex,Y=B+u*dy+v*ey,Z=D+u*dz+v*ez
       const f=r/sqrt(X*X+Y*Y+Z*Z)
       P[m++]=x+f*X;P[m++]=y+f*Y;P[m++]=z+f*Z
       uv[w++]=tag+10.001+s*.998;uv[w++]=h
     }
     for(let i=0;i<n;i++)for(let l=0;l<n-i;l++){
       push(i,l,0,0);push(i+1,l,1,0);push(i,l+1,.5,1)
       if(l+i+1<n){
         push(i+1,l,0,0);push(i+1,l+1,1,0);push(i,l+1,.5,1)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(P,3))
   g.setAttribute('color',new T.BufferAttribute(C,3))
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   g.computeVertexNormals();k.add(g,opaque)
 }
 function displayStand(t,item,year){
   const {R,B,G,P,image,hoop,profile,band}=t
   const [x,z,r]=item,rad=r+.261
   G(x,history,z,0,()=>{
     profile(0,.019,0,rad,.216,rad,0x293040,7,30)
     hoop(0,.204,0,rad-.017,.027,glow,2,30)
     hoop(0,.471,0,r*.771,.039,silver,1,20)
     hoop(0,.474,0,r*.326,.038,alum,1,14)
     R(0,.16,0,0,.679,0,.116,steel,1)
     for(let i=0;i<10;i++){
       const a=i*TAU/10,v=r*.77
       R(0,.471,0,v*sin(a),.471,v*cos(a),.031,silver,1,5)
       R(v*sin(a),.477,v*cos(a),rad*.878*sin(a),.204,rad*.878*cos(a),.03,alum,1,5)
       t.O(v*sin(a),.519,v*cos(a),.078,.054,.078,i%2?glow:red,2)
     }
     const a=year==='century'?-2.23:-2.997
     G(0,0,0,a,()=>{
       B(0,.452,rad-.073,.697,.814,.08,navy,7,0,-.161)
       image(year,0,.587,rad-.047,1.018,.28,0,12,-.161)
       image('one',0,.373,rad+.004,.573,.079,0,13,-.161)
       P(0,.184,rad+.027,.571,.044,cyan,16,0,-.161)
     })
   })
   crystal(t,x,history+.591+r,z,r,year==='century'?4:8,year==='century'?33:32)
 }
 function numerals(t){
   const {G,B,R,P,mesh}=t
   const V=[],I=[],UV=[]
   // Marquee numerals at the south edge of the light well.
   const two=[[0,.2],[.16,0],[.88,0],[1.047,.186],[1.047,.552],[.431,1.415],[1.064,1.415],[1.064,1.801],[0,1.801],[0,1.508],[.693,.532],[.693,.35],[.351,.35],[.351,.604],[0,.604]]
   const six=[[.676,0],[1.055,0],[.481,.841],[.794,.841],[.794,.612],[1.137,.612],[1.137,1.631],[.968,1.803],[.159,1.803],[0,1.626],[0,1.013]]
   const gap=[[.352,1.161],[.779,1.161],[.779,1.457],[.352,1.457]]
   const base=.108
   function glyph(path,hole,x){
     const T=t.T,points=a=>a.map(([x,y])=>new T.Vector2(x,y))
     const face=T.ShapeUtils.triangulateShape(points(path),hole?[points(hole)]:[]).flat()
     const P=hole?[...path,...hole]:path
     mesh(P.flatMap(([u,v])=>[x+u,base+1.82-v,.208]),face,0x7b633e,7)
     mesh(P.flatMap(([u,v])=>[x+u,base+1.82-v,-.218]),face.slice().reverse(),0x444954,7)
     for(let p of hole?[path,hole]:[path]){
       const pts=[...p,p[0]],line=z=>pts.map(([u,v])=>[x+u,base+1.82-v,z])
       t.join(line(-.218),line(.208),0x5b5852,7)
       t.pipe(line(.223),.014,alum,1,5)
     }
     const inside=(p,x,y)=>CityGeo.contains(p,x,y)
     for(let j=0;j<16;j++)for(let i=0;i<10;i++){
       let u=.072+.111*i,v=.061+.1117*j
       if(!inside(path,u,v)||hole&&inside(hole,u,v))continue
       const n=V.length/3
       for(let [a,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
         V.push(x+u+.054*a,base+1.82-v+.054*b,.247)
         UV.push((1+a)*.5,(1+b)*.5)
       }
       I.push(n,n+1,n+2,n+2,n+3,n)
     }
   }
   G(-3.977,deck,-4.798,0,()=>{
     glyph(two,null,-1.424);glyph(six,gap,.273)
     mesh(V,I,glow,40,UV,'full')
     for(let s of S){
       B(.859*s,.056,0,1.205,.114,.649,graphite,1)
       B(.859*s,.818,-.219,.103,1.432,.086,steel,1)
     }
   })
 }
 function galleryShow(t){
   const {k,B,R,G,hoop,band,image,trim,sheet,profile,mesh,O,pipe,P,join}=t
   function rotunda(){
     const a=PI-.934,b=PI+.934,n=32,r=5.311,x=displayX,z=displayZ
     band(x,history+.137,z,r,4.456,0x0c133b,35,n,a,b)
     for(let i=0;i<=n;i+=4){
       const A=a+(b-a)*i/n,L=x+sin(A)*(r+.107),D=z+cos(A)*(r+.107)
       B(L,history+4.026,D,.171,7.826,.156,graphite,1,A)
       if(i%8===0)B(L-.136*sin(A),history+2.367,D-.136*cos(A),.024,4.477,.059,ink,1,A)
     }
     for(let y of [.107,4.677,5.088,7.6])hoop(x,history+y,z,r+.04,.11,steel,1,n,a,b)
     for(let y of [.218,4.537])hoop(x,history+y,z,r-.055,.023,cyan,16,n,a,b)
     B(-2.129,history+5.213,-2.429,10.214,.201,.189,ink,1)
     for(let j=0;j<4;j++){
       R(-7.156+j*2.528,history+5.278,-2.427,-4.633+j*2.528,history+7.576,-2.426,.124,graphite,1,7)
     }
     for(let x of [-7.563,2.06]){
       B(x,history+3.906,-.623,.441,7.761,.427,0x141728,7)
       B(x,history+1.726,-.413,.057,3.257,.055,cyan,2)
     }
     countdown(t,x,history+2.369,z-3.843,6.679)
     image('gallery',x,history+3.941,z-3.916,3.98,.52,0,12)
     image('year',x,history+.878,z-3.847,2.626,.307,0,13)
     for(let j=0;j<=4;j++){
       const X=-7.071+2.426*j
       B(X,history+7.541,7.731,.127,.258,23.819,graphite,1)
       for(let v of [-2.846,3.227,13.286,18.867]){
         B(X,history+7.163,v,.128,.746,.164,steel,1)
         R(X,history+6.742,v,X,history+6.921,v+.382,.166,black,7,8)
         R(X,history+6.732,v-.024,X,history+6.747,v+.013,.134,j%2?cyan:glow,2,8)
       }
     }
     for(let i=0;i<8;i++){
       const z=-2.097+i*2.961,left=z>stairStart&&z<turnEnd?stairEast+.106:-8.327,w=east(z)-.1-left
       B(.5*w+left,history+7.371,z,w,.207,.086,ink,1)
       if(i>2)B(.5*w+left,history+7.229,z,w-.43,.046,.063,glow,2)
     }
   }
   function pendants(){
     for(let [X,Z,y,r,i]of [[-6.279,3.251,5.279,.741,0],[-2.296,2.632,5.687,.889,1],[1.367,3.161,5.059,.773,2]]){
       const h=history+y
       R(X,h+.436,Z,X,deck-.479,Z,.048,steel,1,6)
       profile(X,h+r*.914,Z,r*.307,.148,r*.307,alum,1,8)
       if(i===1)crystal(t,X,h,Z,r,3,33)
       else{
         O(X,h,Z,r*.942,r*.931,r*.941,i?0xa92329:0x85683c,7,0,0,0,14)
         for(let j=-3;j<=3;j++){
           const a=j*.387,d=cos(a)*r,m=round(21*cos(a)),Y=h+r*sin(a)
           hoop(X,Y,Z,d,.014,i?brass:silver,1,m)
           for(let v=0;v<m;v++){
             const b=TAU*(v+j*.417)/m,x=X+d*cos(b),z=Z+d*sin(b)
             O(x,Y,z,.048,.054,.047,i?0xff382b:glow,2,0,0,0,5)
           }
         }
         if(i){
           for(let j=0;j<3;j++){
             const a=2.094*j
             O(X+.164*cos(a),h+r+.137,Z+.164*sin(a),.123,.073,.318,0x4ccd59,2,-a,0,.34,6)
           }
         }
       }
       for(let j=0;j<3;j++){
         const a=TAU*j/3
         R(X+.063*cos(a),h+r+.263,Z+.063*sin(a),X+.428*cos(a),h+r*.717,Z+.428*sin(a),.014,chrome,1,5)
       }
       B(X,h-r-.347,Z,1.104,.392,.064,ink,7)
       image(['first','second','apple'][i],X,h-r-.351,Z+.043,1.311,.269,0,12)
       R(X,h-r-.036,Z,X,h-r-.193,Z,.015,silver,1)
     }
   }
   function wish(){
     G(-4.433,history,13.431,H,()=>{
       B(0,2.083,-.296,6.543,4.184,.214,navy,7)
       B(0,2.313,.12,6.574,2.874,.061,glass,9)
       for(let j=-1;j<=1;j++){
         const x=j*2.122
         B(x,.528,-.021,2.106,1.011,.83,graphite,7)
         B(x,1.049,.127,2.112,.099,.723,alum,1)
         B(x,1.14,.277,1.901,.141,.399,ink,7,0,.18)
         B(x,3.638,-.008,2.116,.886,.481,black,7)
         image(['wish','free','fly'][j+1],x,3.718,.246,2.044,.375,0,15)
         for(let s of S){
           B(x+s*.467,1.223,.279,.79,.347,.068,0x104791,7,0,-1.337)
           image('day',x+s*.469,1.263,.291,.671,.244,0,12,-1.337)
           B(x+s*.987,2.127,.191,.04,2.299,.121,slate,1)
         }
       }
       // Hundreds of individually folded paper squares behind the glass.
       const rnd=k.rng(31866)
       for(let j=0;j<227;j++){
         const x=6.272*(rnd()-.5),y=1.252+1.79*rnd(),z=-.126+rnd()*.171
         P(x,y,z,.089+rnd()*.098,.06+rnd()*.107,
           [orange,gold,cream,cyan,magenta,white,red][j%7],34,rnd()-.5,.551-rnd(),rnd()*TAU)
       }
       for(let s of S)B(s*3.243,2.049,0,.109,4.066,.526,slate,1)
       B(0,4.09,.191,6.421,.048,.187,cyan,2)
     })
   }
   function wall(){
     G(-8.861,history,6.288,H,()=>{
       B(0,2.836,0,3.46,5.672,.626,navy,7)
       trim(0,2.593,.359,2.991,3.799,alum,1,.082,.063)
       image('prism',0,2.593,.398,2.864,3.654)
       B(0,.402,.52,2.827,.76,1.079,steel,7)
       image('year',0,.401,1.074,2.328,.269,0,12)
     })
     G(.298,history,19.512,PI,()=>{
       B(0,2.39,-.327,5.056,4.718,.303,ink,7)
       B(0,.856,.251,5.081,1.689,.916,alum,1)
       image('travel',0,4.116,-.133,4.481,.674,0,12)
       for(let j=-2;j<=2;j++){
         const x=j*.953
         B(x,2.739,.084,.909,1.998,.371,0x222735,7)
         profile(x,1.692,.294,.286,.083,.286,alum,1,12)
         O(x,2.114,.336,.271,.27,.275,white,j%2?32:33,0,0,0,9)
         image(['first','second','apple','century','puck'][j+2],x,2.798,.291,1.089,.356,0,13)
         image(j%2?'city':'prism',x,3.333,.291,.473,.626)
         image('name',x,1.417,.724,.803,.117,0,12)
         B(x,1.508,.641,.856,.045,.224,glow,2)
       }
     })
   }
   k.phases(rotunda,pendants,function centennial(){displayStand(t,century,'century')},
     function waterford(){displayStand(t,big,'puck')},wish,wall)
 }
 // Original fan of glitter above One Times Square. Emitters are a
 // single idle-hidden mesh. The billboard ribbons use projected motion
 // and a softened ballistic trail, all on the same event clock.
 function fanOfLight(k){
   const T=k.T,s=state(k),key='skyGlitter'
   const mat=k.shared[key]??=new T.ShaderMaterial({
     transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,
     blending:T.AdditiveBlending,forceSinglePass:true,
     uniforms:{clock:k.time||{value:0},eventStart:s.play},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec3 arcV,burst;
       uniform float clock,eventStart;
       varying vec2 st;
       varying vec3 hue;
       varying float power;
       void main(){
         float dt=clock-eventStart-burst.x;
         float q=burst.y;
         float t=clamp(dt,0.,4.6);
         float fade=smoothstep(.009,.112,t)*(1.-smoothstep(1.53,3.38,t+.734*q));
         float streak=.041+.116*q;
         float time=max(0.,t-streak*(1.-uv.y));
         float grav=4.914*time*time;
         vec3 p=position+arcV*(time/(1.+.133*time))-vec3(0.,grav,0.);
         vec3 tangent=arcV/pow(1.+.133*time,2.)-vec3(0.,9.828*time,0.);
         vec4 mvPosition=modelViewMatrix*vec4(p,1.);
         vec3 v=mat3(modelViewMatrix)*tangent;
         vec2 line=v.xy-mvPosition.xy*v.z/min(-.1,mvPosition.z);
         vec2 perp=normalize(vec2(-line.y,line.x)+vec2(.0001,0.));
         float radius=mix(.028,.119,q)*clamp(abs(mvPosition.z)*.019+.592,.55,2.43);
         mvPosition.xy+=perp*((uv.x-.5)*radius);
         st=uv;
         float glint=.754+.429*cos(37.62*time+burst.z*6.395);
         power=fade*glint*step(0.,dt);
         hue=burst.z<.28?vec3(.451,.814,1.):burst.z<.72?vec3(1.,.651,.224):vec3(1.,.278,.313);
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec2 st;
       varying vec3 hue;
       varying float power;
       void main(){
         #include <logdepthbuf_fragment>
         float core=1.-smoothstep(.159,.498,abs(st.x-.5));
         float mote=power*core*st.y*st.y;
         if(mote<.017)discard;
         gl_FragColor=vec4(hue+vec3(.57)*pow(st.y,6.),mote);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   mat.userData.skyRoom=5;mat.userData.noShadow=true
   mat.name='One Times Square • Midnight fan'
   const n=976,r=k.rng(192706)
   const p=[],v=[],u=[],cue=[],ix=[]
   for(let j=0;j<n;j++){
     const wave=j%4,b=Math.floor(j/4),a=(b%7-3)*.278+.097*(r()-.5)
     const mag=16.25+11.2*r(),q=Math.pow(r(),.641),h=10.012+.891*wave+.477*r()
     const c=(wave*.397+r()*.24)%1
     const dx=sin(a)*mag,dz=(r()-.55)*7.842
     for(let [x,y]of [[0,0],[1,0],[1,1],[0,1]]){
       p.push(-.39+(a<0?-1:1)*(6.467+.117*(b%3)),roof+4.88,10.847+(b%2)*7.247)
       v.push(dx,cos(a)*mag,dz)
       cue.push(h,q,c);u.push(x,y)
     }
     const i=4*j
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   const g=new T.BufferGeometry()
   for(let [id,values]of [['position',p],['arcV',v],['burst',cue],['uv',u]])
     g.setAttribute(id,new T.Float32BufferAttribute(values,id==='uv'?2:3))
   g.setIndex(ix)
   g.boundingSphere=new T.Sphere(new T.Vector3(0,roof+11.4,14.131),61.69)
   const mesh=new T.Mesh(g,mat)
   mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false;mesh.visible=false
   mesh.name='One Times Square • Midnight fan'
   k.parent.add(mesh)
 }
 function build(k,b,lod,q){
   prepare(k,false)
   const zone=window.BroadwayMeshes(k,lod,{cards,width:W,height:D,material:finish,windows:()=>null})
   const e=zone(0)
   shell(k,e,q,lod)
   if(lod){if(lod===1)machine(e);return}
   const lobby=zone(1),balls=zone(2),sky=zone(3),top=zone(4)
   k.phases(function portals(){entrance(lobby)},function elevator(){machine(e)},function skyway(){overlook(e)},
     function atrium(){windows(e)},function changeLevels(){stairway(balls)},
     function rooftop(){plateau(e,sky,top)},function newYear(){show(balls,top)},
     function midnightFan(){fanOfLight(k)},
     function historic(){galleryShow(balls)},function photoOp(){numerals(sky)})
 }
 // The countdown shares its phase with the glass mosaic and moving Ball.
 // Only create audio nodes for a listener in the room where it is playing.
 let venue
 function voice(eye){
   const s=venue
   if(!eye||!s||!s.k?.time)return null
   const phase=s.k.time.value-s.play.value
   if(phase<0||phase>19.218)return null
   if(window.CloudRooms?.overlook?.(s.k,eye.x,eye.z,eye.y)){
     // The outdoor PA at the Knickerbocker carries the same countdown.
     return {x:eye.x-4.821,y:eye.y+1.856,z:eye.z-2.619,top:true,phase}
   }
   if(abs(eye.x-s.b.x)>19||abs(eye.z-s.b.z)>27)return null
   const top=eye.y-s.base>96,h=eye.y-s.base-(top?roof:history)
   if(h<.123||h>(top?6.151:7.814))return null
   const [x,z]=s.local(eye.x,eye.z)
   if(x<(top?-9.512:west(z)-.172)||x>east(z)+.047||z<(top?hotelNorth:upperNorth)||z>21.479)return null
   const a=top?mastX:displayX,b=top?mastZ:displayZ-4.145
   const C=cos(s.b.ry),S=sin(s.b.ry)
   return {x:s.b.x+C*a+S*b,y:s.base+(top?roof+3.371:history+3.282),z:s.b.z+C*b-S*a,top,phase}
 }
 function attach(ctx,out){
   const nodes=new Set(),stats={active:false,voices:0,strikes:0,phase:0}
   const score=[]
   for(let i=0;i<10;i++)score.push([i,196+(i%2)*98,.386,.036+i*.003])
   for(let [i,v]of [293.66,440,587.33,739.99,880,1174.66].entries())
     score.push([10+i*.123,v,3.847-i*.239,.044])
   for(let [i,v]of [659.26,493.88,783.99,587.33,880,1174.66,739.99].entries())
     score.push([11.437+i*.624,v,2.842,.028])
   let tail,last,pan,bus,noise
   function setup(){
     if(bus)return
     pan=ctx.createStereoPanner()
     bus=ctx.createGain();bus.gain.value=0
     bus.connect(pan);pan.connect(out)
   }
   function schedule(source,at,power,span){
     const shape=ctx.createGain()
     shape.gain.setValueAtTime(0,at)
     shape.gain.linearRampToValueAtTime(power,at+.009)
     shape.gain.exponentialRampToValueAtTime(.000025,at+span)
     source.connect(shape);shape.connect(bus)
     nodes.add(source)
     source.onended=()=>{
       nodes.delete(source);source.disconnect();shape.disconnect()
       stats.voices=stats.active?nodes.size:0
     }
     source.start(at);source.stop(at+span+.026)
   }
   function ring(t,pitch,duration,volume,at){
     for(let [q,level,tail]of [[1,1,1],[2.009,.438,.812],[2.738,.23,.557],[4.261,.169,.221]]){
       if(nodes.size>=28||t<10&&q>2.1)break
       const source=ctx.createOscillator()
       source.type='sine';source.frequency.value=pitch*q
       schedule(source,at,volume*level,duration*tail)
     }
     if(t===10){
       if(!noise){
         const samples=floor(ctx.sampleRate*1.831)
         noise=ctx.createBuffer(1,samples,ctx.sampleRate)
         const a=noise.getChannelData(0)
         let seed=1475,prev=0
         for(let i=0;i<samples;i++){
           seed=Math.imul(seed,1664525)+1013904223|0
           a[i]=prev=.39*(seed/2147483648)+.61*prev
         }
       }
       const pop=ctx.createBufferSource();pop.buffer=noise
       schedule(pop,at+.027,.094,1.737)
     }
     stats.strikes++;stats.voices=nodes.size
   }
   function silence(){
     if(!stats.active)return
     const t=ctx.currentTime
     bus.gain.setTargetAtTime(0,t,.023)
     for(let source of nodes)source.stop(t+.128)
     tail=last=undefined;stats.active=false;stats.phase=0;stats.voices=0
   }
   function update(eye,yaw,time,now){
     const spot=voice(eye)
     if(!spot||!Number.isFinite(now)){silence();return}
     const t=spot.phase
     if(last!=null&&(t<last-.012||t>last+.856))silence()
     setup()
     const x=spot.x-eye.x,z=spot.z-eye.z,d=hypot(x,z,spot.y-eye.y)
     stats.active=true;stats.phase=t
     bus.gain.setTargetAtTime((spot.top?.729:.672)/(1+.052*d),now,.053)
     pan.pan.setTargetAtTime(.685*(x*cos(yaw)+z*sin(yaw))/hypot(d,1.843),now,.083)
     const begin=tail??t-.129,end=t+.154
     for(let [when,pitch,span,power]of score){
       if(when>end)break
       if(when>begin)ring(when,pitch,span,power,now+max(.002,when-t))
     }
     last=t;tail=end
   }
   return {update,silence,stats}
 }
 function install(){
   window.OneTimesSky={build,place,prepare}
   window.OneTimes={stop,visitors,voice,attach}
   if(window.Landmarks?.times)Object.assign(window.Landmarks.times,place)
 }
 install()
})()
