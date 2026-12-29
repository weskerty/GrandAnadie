// Union Square South · Metronome, Broadway & E 13th multiplex.
// See research/unionCinema.md for sources, time period and layout notes.
;(()=>{
'use strict'
const {sin,cos,PI,abs,max,min,atan2,hypot,floor,round,ceil,sqrt}=Math
const H=PI/2,Tau=PI*2,S=[-1,1],clamp=x=>max(0,min(1,x))
const A=.057394220756162906,C=cos(A),D=sin(A),X=71.664,Z=-1545.106
const to=(x,z)=>[X+C*x+D*z,Z+C*z-D*x],from=(x,z)=>[(x-X)*C-(z-Z)*D,(z-Z)*C+(x-X)*D]
// Local origin is the surveyed corner at Broadway and 13th. Negative
// z follows the cross street normal. The Broadway shopfront runs oblique.
const west=-1.220615,bc=cos(west),bs=sin(west),slope=-bc/bs
const broad=(x,z)=>[x*bc+z*bs,z*bc-x*bs],by=(x,z)=>x*bc-z*bs,bx=(x,z)=>x*bs+z*bc
const stage=13.317,rise=6.357,lounge=stage+rise,step=.324,pit=lounge-15*step
const start=7.551,run=11.718,speed=.749,end=start+run,drive=[6.241,8.044],bottom=stage
const companion=[-8.90,-8.01,-7.12,-5.34,-3.56,3.56,5.34,7.12,8.01,8.90]
const westDoor=-10.711,southDoor=7.523,shaft=7.1425,hall=15.638,half=11.743,entry=30.895
const row=i=>-53.648+i*1.251+(i>=10?1.794:0),tier=i=>i<10?pit+step*(i+1):lounge-(14-i)*.237
const accessible=row(9)+1.251,gateZ=(accessible+row(10))*.5,frontZ=-58.48
const guest={site:'regalCinema',name:'Regal · Island at Dusk',x:hall+.437,z:row(10),
   eye:tier(10)+1.256,yaw:-.023,pitch:.037,fov:51,gate:[hall+.437,gateZ,tier(9)]}
const podium=27.976,roof=78.853
const lot=[[0,0],[-22.79,-62.386],[39.999,-62.386],[56.526,-37.729],[60.742,-29.083],[76.157,.105]]
const tower=[[-2.689,-47.712],[32.321,-47.712],[45.58,-28.653],[4.319,-28.653]]
const wing=[[23.782,-28.596],[48.057,-28.596],[57.164,-15.077],[33.05,-15.077]]
function skyline(bin){
   if(bin!==1009217&&bin!==1087083)return
   const p=bin===1009217?[[0,0],lot[1],lot[2],lot[3],lot[4],[30.49,-29.065],[43.776,.061]]:
      [[30.49,-29.065],lot[4],lot[5],[43.776,.061]]
   const section=(low,high,points)=>[round(high*100),points.flatMap(v=>to(...v).map(q=>round(q*100))),[],round(low*100)]
   return {5:22,6:577,16:[section(0,podium,p),bin===1009217?section(podium,roof,tower):section(podium,57.314,wing)]}
}
const people=[],visits=[],crowd=[]
const staff=(x,z,y,a,h=0,role='clerk')=>people.push([x,z,y,a,h,role])
for(let z of [-4.343,-10.232,-14.527])staff(17.902,z,lounge,-H)
staff(11.831,-9.451,stage,-H,0,'register')
for(let x of [-.763,2.127])staff(x,-18.299,lounge,.094,0,'clerk')
for(let [x,z,a] of [[-1.61,-20.261,1.759],[.242,-20.457,-1.47],[13.741,-8.517,2.937],[14.933,-14.327,1.611],[11.368,-23.627,.924]])staff(x,z,lounge,a,0,'diner')
function roomY(z){
   if(z<row(0)-.6255)return pit
   if(z>row(14)+.6255)return lounge
   let i=clamp((z-row(0)+.6255)/12.51)*10
   if(z>=row(10)-.6255)i=10+(z-row(10)+.6255)/1.251
   else if(z>=row(9)+.6255)return tier(9)
   const j=floor(i),a=tier(j-1),b=tier(j)
   return a+(b-a)*clamp((i-j)/(j===10?.652:.418))
}
function aisle(x,z){
   const d=abs(x-hall)
   if(d>=half-.223||z<frontZ+.323)return false
   if(z>=row(14)+.702||z<row(0)-.741||d>9.428||abs(z-gateZ)<.801)return true
   if(abs(z-accessible)<.697)return !companion.some(u=>abs(x-hall-u)<.674)
   if(d>8.037&&z>row(10)-.617&&z<row(14)-.63)return true
   return false
}
function apron(x,z){
   const t=-bx(x,z)
   return stage-max(.236*clamp(1-t/2.356),.249*clamp(1+z/2.611))
}
function bank(x,z){return abs(x-shaft)<1.75&&z<=-start&&z>=-end}
function walk(x,z,eye){
   const outer=bx(x,z)
   if(outer>=0&&outer<1.274&&abs(by(x,z)-westDoor)<1.541)return stage-.236-outer*.015
   if(z>0&&z<1.832&&abs(x-southDoor)<1.772)return stage-.249-z*.0193
   if(x< -11||x>29||z>0||z< -60||x<z*slope)return
   if(z<=-entry)return roomY(z)
   if(bank(x,z))return stage+rise*(-z-start)/run
   if(eye>stage+rise*.58+1.64||z<=-end)return lounge
   if(bx(x,z)<0)return apron(x,z)
}
function block(x,z,eye){
   if(z>.172||z< -62.485||x< -22.98||x>76.46)return false
   if(z< -62.386||x<z*slope||x>76.158+.529*z&&z>=-29.08)return false
   if(z< -29.08&&x>(z< -37.73?39.999+(z+62.386)*.67:56.524+(z+37.73)*.489))return false
   if(z>0)return x>43.74&&z<=.102
   if(z<=-entry+.211){
      if(z>-entry-.354)return abs(x-hall)>1.315
      return !aisle(x,z)
   }
   const high=eye>stage+rise*.58+1.64
   if(z< -28.613)return abs(x-hall)>1.343
   if(z>=-end-.089&&z<=-start+.057){
      const ax=abs(x-shaft)
      if(ax<2.071)return abs(ax-.9015)>.567
   }
   const gap=-bx(x,z)
   if(high){
      if(z>-.342||gap<.346||x>19.068)return true
      if(z> -17.75&&x>16.172)return true
      if(z> -16.353&&z< -1.342&&x<4.043&&x>-.742)return true
      if(z> -17.514&&z< -9.243&&x<-.914)return true
      if(z< -25.742&&x<11.25)return true
      return (abs(z+21.495)<.606||abs(z+11.213)<.612)&&abs(x-11.959)<.617
   }
   if(z< -15.823||x>14.281)return true
   if(gap<.349&&abs(by(x,z)-westDoor)>1.218)return true
   if(z>-.366&&abs(x-southDoor)>1.254)return true
   if(x>11.094&&z< -7.378||x>13.443&&z< -2.211)return true
   if(z< -13.273&&x<3.374)return true
   return false
}
function carry(Xw,Zw,eye,dt,translate){
   if(Xw<75.048||Xw>81.379||Zw> -1552.019||Zw< -1565.973)return false
   const [x,z]=from(Xw,Zw),u=x-shaft
   if(abs(abs(u)-.9015)>.585||z>-start+.048||z< -end-.048)return false
   if(abs(eye-stage-1.655-rise*clamp((-z-start)/run))>.739)return false
   const v=(u>0?1:-1)*dt*speed
   translate(v*D,v*C)
   return true
}
let clockTime={value:0}
function init(k){clockTime=k.time||clockTime;if(!k.preview)(k.escalators||=[]).push(carry)}
const black=0x0c0e17,graphite=0x292831,ink=0x161820,slate=0x47505b,steel=0x8b929b,pewter=0x626465,
   silver=0xbdc0c2,chrome=0xd2dce2,cream=0xffe9cc,white=0xf3eee6,blue=0x3558ff,ice=0x8fc6ff,
   cyan=0x26afff,red=0xe61a33,hot=0xff471a,rose=0xb62a2a,velour=0x88302a,brick=0x7b4e44,
   darkBrick=0x4d3028,teak=0x743b29,bronze=0x896235,gold=0xeeb455,yellow=0xffd44c
const plain=0,metal=1,glazing=2,lit=3,sign=4,panel=5,masonry=6,terracotta=7,clockFace=8,
      mirror=9,carpet=10,soft=11,door=12,tread=13,sky=14,neon=15,ads=16,marquee=17,upholstery=18

const paints=new WeakMap()
function paint(k){
   const key=k.shared
   if(paints.has(key))return paints.get(key)
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const map=k.tex(1536,1024,g=>{
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
      function words(str,x,y,width,h,c,font='Arial',weight=800){
         g.save();g.fillStyle=c;g.font=weight+' '+h+'px '+font
         g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,width);g.restore()
      }
      const orange='#ff671d',milk='#fff0cf',dark='#10111a',cream='#fdfbfe',royal='#2346b5'
      const labels=[
         ['R E G A L','#010101',orange],['850 • BROADWAY'],['E 13 STREET'],['REGAL   UNION SQUARE','#160a0a',orange],
         ['↑    THEATRES    1 – 17'],['BAR','#160a0a','#ff3439'],['UNION SQUARE'],['Concessions'],
         ['Tickets','#f44117','#fff8d7'],['Buy Tickets','#cb1416',cream],['citi','#155494',cream],['BEST BUY','#ffdc16','#11100b'],
         ['UNION SQUARE WINES'],['SQUARE FEET','#18191e',cream],['LAVAZZA'],['ONE UNION SQUARE SOUTH'],
         ['↑   8 – 17'],['EXIT','#180407','#ff214e'],['↑   SCREEN  17'],['↓   Broadway'],
         ['POPCORN'],['COLD DRINKS'],['CANDY'],['HOT SNACKS'],
         ['SMALL   •   7.50'],['LARGE   •   9.00'],['FOUNTAIN   •   6.50'],['NACHOS   •   8.00'],
         ['R E G A L   •   17'],['SCREEN  17'],['ON SCREEN'],['UNION SQUARE'],
         ['ISLAND AT DUSK'],['THE CITY BELOW'],['SKYLIGHT'],['HALF MOON'],
         ['METRONOME   •   1999'],['NO RE-ENTRY'],['LAVAZZA','#111114',cream],['EXIT  •  13TH ST'],
         ['↓   STREET'],['BUY TICKETS'],['BROADWAY'],['BOTTLE SHOP'],
         ['ISLAND AT DUSK   •   NOW SHOWING',royal,cream],['DOWNTOWN    /    35 MM',royal,cream],['R E G A L   •   U N I O N   S Q U A R E',royal,cream],['R E G A L','#010101',orange]
      ]
      for(let first=0;first<labels.length;first+=8)phase(function lettering(){
         for(let i=first;i<min(first+8,labels.length);i++){
            const x=i%4*256,y=floor(i/4)*80,[str,bg=dark,fg=cream]=labels[i]
            rect(x,y,256,80,bg)
            if(i===10) {
               words('citi',x+128,y+45,181,62,fg,'Arial',400)
               g.strokeStyle='#f53032';g.lineWidth=4;g.beginPath();g.arc(x+128,y+46,40,3.9,5.53);g.stroke()
            }else if(i===0||i===47){
               if(!i){
                  g.strokeStyle=orange;g.lineWidth=6;g.beginPath()
                  for(let j=0;j<=8;j++)g.lineTo(x+34+26*cos(PI*j/4),y+40+26*sin(PI*j/4))
                  g.stroke();words('R',x+34,y+42,28,30,orange)
               }
               words(str,x+(i?128:157),y+43,i?239:181,i?58:45,fg)
            }else if(i===11){
               words('BEST',x+131,y+25,158,36,fg,'Arial',900)
               words('BUY',x+128,y+56,161,38,fg,'Arial',900)
            }else words(str,x+128,y+42,227,str.length<5?58:str.length<11?46:34,fg)
         }
      })
      // Four original one-sheets, also used for the projection credits.
      const posters=[['ISLAND','AT DUSK','#150f32','#fa7138'],['THE CITY','BELOW','#082d4b','#5ccdb0'],
         ['SKYLIGHT','A short in blue','#24134a','#715cde'],['HALF MOON','WEST SIDE','#181426','#d63856']]
      for(let i=0;i<4;i++)phase(function printPoster(){
         const [name,line,a,b]=posters[i]
         g.save();g.translate(1024+i%2*256,floor(i/2)*384)
         g.beginPath();g.rect(0,0,256,384);g.clip()
         const sky=g.createLinearGradient(0,0,0,348)
         sky.addColorStop(0,a);sky.addColorStop(.694,b);sky.addColorStop(1,a)
         rect(0,0,256,384,sky)
         g.fillStyle=milk;g.beginPath();g.arc(129,142,66,0,Tau);g.fill()
         if(i===3){g.fillStyle=a;g.beginPath();g.arc(90,109,66,0,Tau);g.fill()}
         for(let j=-7;j<=7;j++){
            const x=124+j*19,h=42+47*(1+cos(21.749*j+11*i))
            const y=281-h+(i%2?.349*j*j:0)
            rect(x,y,19,262,a)
            if(i===0&&j===0){rect(x+4,107,11,139,a);rect(x+9,71,2.7,94,a)}
            for(let t=0;t<20;t++)if(sin(.31*t+13.72*j)>.027)
               rect(x+(t%3)*5+3,y+floor(t/3)*11+6,2.5,5,milk)
         }
         words('A N     I S L A N D    P I C T U R E',128,26,221,12,cream)
         words(name,129,283,227,48,milk,'Georgia')
         words(line,128,323,198,21,cream,'Georgia',400)
         words('REGAL   •   UNION SQUARE',128,358,189,11,cream)
         g.restore()
      })
      phase(function mural(){
         const dusk=g.createLinearGradient(0,768,0,1024)
         dusk.addColorStop(0,'#150c1b');dusk.addColorStop(.649,'#b16e52');dusk.addColorStop(1,'#221325')
         rect(1024,768,512,256,dusk)
         for(let j=0;j<39;j++){
            const x=1024+j*13.18,y=903+49*cos(j*7.8)
            rect(x,y,14,101,'#160f1f')
            for(let t=0;t<23;t++)if(cos(t*9+j)>.01)
               rect(x+2+3*(t%4),y+6+floor(t/4)*6,1.5,3,'#ffd4a1')
         }
         for(let i=0;i<2;i++){
            const x=1107+327*i
            rect(x,817,13,180,'#100f14')
            g.strokeStyle='#0a1017';g.lineWidth=3;g.beginPath();g.moveTo(1019,871)
            g.lineTo(x,829);g.lineTo(1543,871);g.stroke()
            for(let j=-7;j<=8;j++)rect(x+j*13,830+abs(j)*1.81,1.17,128,'#171118')
         }
         rect(1024,953,512,12,'#101119')
         words('THANK YOU FOR VISITING',1279,810,308,16,milk)
         words('R E G A L   •   U N I O N   S Q U A R E',1279,991,444,26,orange)
      })
   },true)
   if(k.isStaging?.())k.onStageCancel?.(()=>{
      if(paints.get(key)!==map)return
      paints.delete(key);finishes.delete(key);map.dispose()
   })
   map.name='Broadway • cinema, four original one-sheets and bridge mural';map.anisotropy=4
   paints.set(key,map);return map
}
// Island at Dusk. Over the front aisle, a 72-second
// panorama generated in real time. City, river traffic and the el are
// different depth planes. The three movements use the score's clock.
const films=new WeakMap(),cycle=72
function projection(k){
   if(films.has(k.shared))return films.get(k.shared)
   const {T}=k
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const map=k.tex(1536,512,g=>{
      const r=k.rng(4481),ink='#100d22',lit='#ffe3ad',rose='#dd7154',smoke='#272141'
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
      function stroke(c,x,y,u,v,t=1){
         g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
      }
      function windows(x,y,w,h,t=3){
         for(let u=x+2;u<x+w-2;u+=t)for(let v=y+3;v<y+h;v+=t+1.4)
            if(r()>.63)rect(u,v,1.12,1.672,r()>.4?'#ffc27f':'#8dc0cd')
      }
      phase(function distantSkyline(){
         g.clearRect(0,0,1536,512)
         for(let i=0;i<134;i++){
            const h=21+76*r()*r(),w=10+r()*21,x=i*11.692-11,y=297-h
            rect(x,y,w,h,r()>.5?'#332f53':'#484163')
            if(i%4===1)rect(x+w*.33,y-9,4,16,smoke)
         }
      })
      // Empire, Chrysler, southern long prism and the financial district.
      phase(function highTowers(){
         for(let [x,w,h,t] of [[141,23,124,0],[246,51,200,1],[401,31,152,2],[710,24,175,0],
               [864,33,211,3],[979,42,111,1],[1168,33,95,0],[1335,28,136,0],[1409,19,178,0]]){
            const y=296-h
            rect(x-w/2,y,w,h,smoke);windows(x-w/2,y,w,h)
            if(t===1){
               for(let i=0;i<5;i++){
                  const k=w*(.76-.122*i)
                  rect(x-k/2,y-7*(i+1),k,9,smoke)
                  rect(x-k/2,y-7*(i+1),k,2,rose)
                  for(let j=0;j<5;j++)rect(x-k/2+k*(j+.5)/5,y-7*i-5,1,5,lit)
               }
               rect(x-2,y-52,4,21,lit);rect(x-.8,y-73,1.6,28,ink)
            }else if(t===2){
               for(let i=0;i<7;i++){
                  const u=w*.51-i*1.974,v=y-i*5
                  g.fillStyle=smoke;g.beginPath();g.arc(x,v,u,PI,Tau);g.fill()
                  g.strokeStyle=lit;g.lineWidth=1.4;g.stroke()
               }
               rect(x-.67,y-55,1.34,24,lit)
            }else if(t===3){
               for(let s of S)stroke('#8cb1c4',x+s*w*.5,y,x-s*w*.5,y+h,2)
               rect(x-.73,y-57,1.46,65,ink);rect(x-2,y-2,4,4,rose)
            }else rect(x+1,y-6,6,7,ink)
         }
      })
      phase(function waterfrontBuildings(){
         for(let i=0;i<80;i++){
            const x=i*19.516-4,h=10+56*r()*r(),w=11+r()*26
            rect(x,296-h,w,h,ink);windows(x,296-h,w,h,4.1)
            if(i%4===3){rect(x+2,290-h,6,7,ink);stroke(ink,x+5,290-h,x+5,285-h)}
         }
         rect(0,291,1536,9,ink)
         for(let i=0;i<190;i++)rect(i*8.37,294,3.3,1.94,r()>.45?rose:lit)
      })
      // Suspension spans and riveted piers moving across the panorama.
      phase(function suspensionSpans(){
         for(let i=0;i<3;i++){
            const x=i*512-234
            for(let j=0;j<128;j++){
               const u=x+j*4,v=350+68*sin(PI*j/128),w=350+68*sin(PI*(j+1)/128)
               stroke(ink,u,v,u+4,w,2.7)
               if(j%2===0){stroke(ink,u,v,u,442,.94);rect(u,v-1,1.62,1.67,lit)}
            }
            rect(x-13,343,26,153,ink);rect(x-15,347,30,4,ink)
            for(let j=-1;j<=1;j++)rect(x+j*6-1.19,354,2.38,43,'#4b3653')
         }
         rect(0,439,1536,11,ink)
         for(let j=0;j<132;j++){
            stroke(ink,j*12,449,12*j+6,456,1.84);stroke(ink,j*12+6,456,12*j+12,449,1.84)
            if(j%3===2)rect(j*12,439,2,1.681,lit)
         }
         rect(0,456,1536,3,ink)
      })
   },true)
   if(k.isStaging?.())k.onStageCancel?.(()=>{
      if(films.get(k.shared)!==m)return
      films.delete(k.shared);map.dispose()
   })
   map.name='Island at Dusk • hand-drawn skyline and elevated railway'
   const m=new T.MeshBasicMaterial({map,fog:false,toneMapped:false})
   m.name='Union Square • Island at Dusk';m.userData.noShadow=true
   m.customProgramCacheKey=()=>'union-72s-4'
   m.onBeforeCompile=g=>{
      g.uniforms.rgClock=k.time||{value:0}
      g.fragmentShader=`
         uniform float rgClock;
         float flicker(vec2 v){
            vec3 p=fract(v.xyx*vec3(.1457,.1131,.1552));
            p+=dot(p,p.zxy+31.742);return fract((p.x+p.y)*p.z);
         }
         float rectangle(vec2 p,vec2 size){
            vec2 d=abs(p)-size;
            return 1.-smoothstep(-.00057,.00144,max(d.x,d.y));
         }
         float interval(float a,float b,float t){
            return smoothstep(a,a+1.334,t)*(1.-smoothstep(b-1.295,b,t));
         }
      `+g.fragmentShader.replace('#include <map_fragment>',`
         vec2 uv=vMapUv;
         float time=mod(rgClock,72.);
         float t=time/72.;
         vec2 p=vec2(uv.x*2.203,uv.y);
         float grain=flicker(floor(p*649.)+floor(time*24.));
         float midnight=smoothstep(8.,54.,time)*(1.-smoothstep(63.,72.,time));
         float w=uv.y-.234;
         vec2 focus=p-vec2(1.674-.68*t,.672-.512*t);
         float d=length(focus);
         vec3 horizon=mix(vec3(1.,.342,.122),vec3(.152,.043,.213),midnight);
         vec3 highSky=mix(vec3(.048,.052,.187),vec3(.006,.009,.041),midnight);
         vec3 c=mix(horizon,highSky,pow(smoothstep(.011,.91,w),.517));
         float haze=sin(uv.y*97.+sin(uv.x*5.+time*.17)*.67+sin(uv.x*12.)*.42);
         c+=haze*vec3(.034,.014,.011)*(1.-.667*midnight)*smoothstep(.09,.36,w);
         float stars=flicker(floor(p*99.));
         c+=vec3(.683,.826,1.)*step(.994,stars)*step(.71,grain)*midnight*smoothstep(.18,.6,w);
         c+=vec3(1.,.514,.238)*(.367*exp(-d*6.)+.784*(1.-smoothstep(.109,.112,d)));
         vec2 moon=p-vec2(.48+.194*t,.27+.579*t);
         c+=vec3(.617,.749,1.)*(.233*exp(-length(moon)*12.)+.871*(1.-smoothstep(.052,.056,length(moon))))*midnight;
         float water=step(w,0.);
         float ripple=water*(flicker(vec2(floor(uv.y*627.),floor(time*6.)))-.5)*.034;
         vec2 pos=vec2(fract(uv.x*.539+.591*t-.061+ripple),.578-abs(w)*.699);
         vec4 city=texture2D(map,vec2(pos.x,1.-max(.003,pos.y)));
         c=mix(c,city.rgb*(.972+.128*grain+.187*midnight),city.a);
         if(w<0.){
            float R=flicker(floor(p*vec2(21.,477.))+floor(time*4.));
            c=c*(.314+.324*R)+vec3(.012,.038,.111)*(.72+.28*R);
            c+=vec3(1.,.46,.23)*exp(-21.*abs(focus.x+ripple*5.))*.44*R;
            c+=vec3(.293,.436,.587)*exp(-27.*abs(moon.x+ripple*3.))*.23*R*midnight;
         }
         vec2 boat=p-vec2(2.501-time*.047,.176+.002*cos(time*2.));
         float deckR=rectangle(boat,vec2(.128,.025));
         float bow=rectangle(boat+vec2(.0,.026),vec2(.152+boat.y*.416,.008));
         c=mix(c,vec3(.048,.024,.016),max(deckR,bow));
         c+=vec3(.903,.612,.316)*step(.33,fract(boat.x*57.))*rectangle(boat,vec2(.118,.009));
         float lift=interval(13.,64.,time);
         vec2 span=vec2(fract(uv.x*.641+t*1.612+.528),.857-(uv.y-.326)*.362);
         vec4 rail=texture2D(map,vec2(span.x,1.-clamp(span.y,.609,.996)));
         c=mix(c,rail.rgb,lift*rail.a);
         float carriage=1.-mod(uv.x*.82-time*.169,1.673);
         vec2 train=vec2(carriage-.296,uv.y-.363);
         float cars=rectangle(train,vec2(.291,.038))*step(.019,fract(carriage*10.));
         c=mix(c,vec3(.079,.042,.046),lift*cars);
         c+=vec3(.966,.574,.259)*rectangle(train,vec2(.288,.013))*step(.29,fract(carriage*73.))*cars*lift;
         for(int i=0;i<4;i++){
            float j=float(i);
            vec2 b=p-vec2(time*.102-.43+j*.133,.752+.048*cos(time*.73+j*2.313));
            float cull=1.-smoothstep(.019,.023,abs(b.x));
            c*=1.-.882*cull*(1.-smoothstep(.001,.003,abs(b.y-abs(b.x)*sin(time*4.631+j)*.696)));
         }
         float trim=1.-smoothstep(.413,.976,length(uv-.5));
         float cut=smoothstep(.273,2.664,time)*(1.-smoothstep(69.,71.902,time));
         diffuseColor=vec4(vec3(.006,.004,.008)+max(vec3(.0),c)*(.679+.321*trim)*cut*(.965+.076*grain),1.);
      `)
   }
   k.inMotion?.(m)
   films.set(k.shared,m);return m
}
// The original counting arrangement is intentional. Its left half reads
// New York time. Read from the right edge to see time left in the day.
const dial={value:0}
let zone,previousSecond=-1,offset=0
function clock(now=Date.now()){
   const s=floor(now/1000)
   if(previousSecond!==s){
      previousSecond=s
      zone??=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
      const [h,m,q]=zone.format(now).split(':').map(Number)
      offset=h*3600+m*60+q
   }
   dial.value=offset+(now%1000)*.001
}
const finishes=new WeakMap()
function shader(k,outside){
   const {T}=k
   let d=finishes.get(k.shared)
   if(!d)finishes.set(k.shared,d=[])
   if(d[+outside])return d[+outside]
   const inkMap=paint(k),m=outside?new T.MeshStandardMaterial({roughness:.741,metalness:.13}):
      new T.MeshBasicMaterial({toneMapped:false,fog:false})
   m.name=outside?'One Union Square South • envelope':'Regal • velvet and neon'
   if(!outside)m.userData.noShadow=true
   const inverse=new T.Matrix4().makeRotationY(A).setPosition(X,stage,Z).invert()
   m.customProgramCacheKey=()=>outside?'regal-outer-3':'regal-inner-3'
   m.onBeforeCompile=g=>{
      g.uniforms.rgNow=dial;g.uniforms.rgTick=k.time||{value:0}
      g.uniforms.rgLocal={value:inverse}
      g.uniforms.rgType={value:inkMap}
      const common=`
          varying vec3 rgP,rgN;
          varying vec2 rgT,rgUV;
          varying float rgF,rgSeed;
          uniform float rgNow,rgTick;
          uniform mat4 rgLocal;
          uniform sampler2D rgType;
      `
      g.vertexShader=common+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          mat4 rgM=rgLocal*modelMatrix*instanceMatrix;
          mat3 rgR=mat3(rgM);
          vec3 rgL=max(vec3(.0000001),vec3(dot(rgR[0],rgR[0]),dot(rgR[1],rgR[1]),dot(rgR[2],rgR[2])));
          rgP=(rgM*vec4(position,1.)).xyz;
          rgN=normalize(rgR*(normal/rgL));rgF=normal.z;
          rgT=kwItem;rgUV=uv;
          rgSeed=fract(dot(rgM[3].xyz,vec3(7.434,.763,.111)));
          if(kwItem.x==12.){
             vec3 visitor=(rgLocal*vec4(cameraPosition,1.)).xyz;
             bool broad=abs(kwItem.y)>1.5;
             vec2 rail=broad?vec2(.343067,.939311):vec2(1.,0.);
             vec2 center=rail*(broad?-10.711:7.523);
             float amt=(1.-smoothstep(1.683,4.651,distance(center,visitor.xz)))*(1.-smoothstep(1.99,4.17,visitor.y));
             rgP.xz+=rail*(sign(kwItem.y)*1.327*amt);
             transformed=transpose(rgR)*(rgP-rgM[3].xyz)/rgL;
          }else if(kwItem.x==13.){
             float dt=fract(rgTick*.749/.3906)*.3906*kwItem.y;
             float target=clamp((-rgM[3].z-dt-7.551)/11.718,0.,1.);
             float actual=clamp((-rgM[3].z-7.551)/11.718,0.,1.);
             rgP.z+=dt;rgP.y+=6.357*(target-actual);
             transformed=transpose(rgR)*(rgP-rgM[3].xyz)/rgL;
          }
      `)
      g.fragmentShader=common+`
         float rgNoise(vec2 x){
            vec3 v=fract(x.xyx*vec3(.197,.143,.151));
            v+=dot(v,v.zyx+12.735);
            return fract((v.x+v.z)*v.y);
         }
         vec2 rgCell(vec2 uv,vec2 size){return mod(uv+size*.5,size)-size*.5;}
         float rgGlow(vec2 d){
            return 1.-smoothstep(.0,.071,length(max(d,vec2(.0))));
         }
         ${outside?`
         float rgSegment(vec2 uv,float digit){
            int d=int(digit+.1);
            int mask=d==0?63:d==1?6:d==2?91:d==3?79:d==4?102:d==5?109:d==6?125:d==7?7:d==8?127:111;
            int a=uv.y>.226?1:uv.y<-.226?8:64;
            int b=uv.y>.0?(uv.x<.0?32:2):(uv.x<.0?16:4);
            vec2 p=abs(uv);
            float h=rgGlow(vec2(p.x-.25,abs(p.y-(a==64?.0:.432))-.023));
            float v=rgGlow(vec2(abs(p.x-.268)-.019,abs(p.y-.219)-.135));
            return max((mask&a)>0?h:.0,(mask&b)>0?v:.0);
         }
         float rgDigits(vec2 uv){
            float i=min(14.,floor(uv.x*15.));vec2 p=vec2(fract(uv.x*15.),uv.y)-.5;
            float s=i<7.?rgNow:86400.-rgNow;
            float j=min(i,14.-i);
            float value=j<2.?floor(s/3600.):j<4.?mod(floor(s/60.),60.):j<6.?mod(floor(s),60.):floor(fract(s)*(i==7.?100.:10.));
            float digit=mod(floor(value/(j<6.&&mod(j,2.)<.5?10.:1.)),10.);
            return rgSegment(p,digit);
         }
         `:''}
      `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 rgOut=vec3(.0);{
            vec3 e=(rgLocal*vec4(cameraPosition,1.)).xyz;
            vec3 x=rgP,n=normalize(rgN),v=normalize(e-x),r=reflect(-v,n);
            vec3 c=diffuseColor.rgb,an=abs(n);
            vec2 p=an.y>.779?x.xz:an.x>an.z?x.zy:x.xy;
            float t=floor(rgT.x+.5),i=floor(rgT.y+.5);
            float g=.5+.449*(rgNoise(floor(p*142.))-.5),f=pow(1.-abs(dot(n,v)),3.);
            float AA=clamp(1.-length(fwidth(p))*1.54,.0,1.);
            if(t==4.||t==16.||t==17.){
               vec2 q=rgUV;
               vec2 a=vec2(mod(i,4.)*256.,floor(i*.25)*80.)+vec2(4.)+vec2(q.x,1.-q.y)*vec2(248.,72.);
               if(t==16.){
                  a=vec2(1024.+256.*mod(i,2.),floor(i*.5)*384.)+vec2(3.)+vec2(q.x,1.-q.y)*vec2(250.,378.);
                  if(i>3.5)a=vec2(1028.,771.)+vec2(q.x,1.-q.y)*vec2(504.,250.);
               }else if(t==17.){
                  float j=mod(i+q.x+rgTick*.117,4.);
                  a=vec2(4.+252.*j,885.+69.*(1.-q.y));
               }
               vec3 mark=texture2D(rgType,vec2(a.x/1536.,1.-a.y/1024.)).rgb;
               if((i==0.||i==47.)&&t==4.&&mark.r<.143)discard;
               c=mix(c,mark,t==17.||i==0.?1.:step(.771,rgF));
            }
            ${outside?`
            vec3 glowN=vec3(0.);
            if(t==2.||t==5.||t==14.){
               vec2 glass=an.x>an.z?x.zy:x.xy;
               vec2 u=glass+vec2(an.x>an.z?r.z:r.x,r.y)*29.42;
               vec2 facade=vec2(floor(u.x/15.79),floor(u.y/3.253));
               float height=16.+rgNoise(vec2(facade.x,.5))*22.;
               float clouds=smoothstep(height-3.,height+3.,u.y);
               float reflection=rgNoise(floor(u/vec2(2.349,3.187)));
               vec2 pane=abs(rgCell(u,vec2(2.349,3.187)));
               float windowG=(1.-smoothstep(.641,.803,pane.x))*(1.-smoothstep(.983,1.148,pane.y));
               vec3 facing=mix(vec3(.156,.116,.104),vec3(.039,.064,.085),windowG)*(.76+.66*reflection);
               vec3 skyLight=mix(vec3(.44,.61,.75),vec3(.176,.388,.649),clamp(r.y,.0,1.));
               vec3 viewG=mix(facing,skyLight,clouds);
               if(t==2.||t==14.){
                  float paneV=rgNoise(floor(glass/vec2(1.354,3.121)));
                  float darken=.038+paneV*.083;
                  c=c*(.188+.54*paneV)+viewG*(.36+.29*f);
                  glowN+=viewG*(darken+.174*f);
                  if(t==14.&&paneV>.724)glowN+=vec3(.271,.167,.09)*(.129+.107*g);
               }else{
                  vec2 line=abs(rgCell(glass,vec2(1.786,1.962)));
                  float frame=1.-smoothstep(.006,.024,min(line.x,line.y));
                  c=(c*.688+viewG*.214)*(.924+.044*g+.083*reflection)*(1.-.739*frame*AA);
                  glowN+=viewG*(.061+.114*f);
               }
            }else if(t==1.){
               glowN+=vec3(.079,.087,.113)*(.48+.71*f+.716*g);
               c*=.91+.13*g;
            }else if(t==6.){
               vec2 scale=vec2(.271,.093);
               vec2 a=p+vec2(.135*mod(floor(p.y/.093),2.),.0);
               vec2 line=abs(rgCell(a,scale));
               float wall=rgNoise(floor(a/scale));
               c*=1.+(.287*(wall-.5)+.11*(g-.5))*AA;
               c+=.045*AA*(1.-smoothstep(.0,.006,min(line.x,line.y)));
            }else if(t==7.){
               vec2 disc=vec2(x.x-1.685,x.y-31.691);
               float radius=length(disc);
               float ring=floor(radius/.448);
               float angle=atan(disc.y,disc.x);
               float bricks=max(1.,floor(radius*25.7));
               float wedge=floor((angle/6.283185+.5)*bricks);
               float patchR=rgNoise(vec2(wedge,ring));
               float tinge=1.-smoothstep(.63,7.343,radius);
               float fleck=step(1.-.896*tinge,patchR);
               vec2 slice=vec2(fract((angle/6.283185+.5)*bricks),fract(radius/.448));
               float slot=max(1.-smoothstep(.0,.054,slice.x),1.-smoothstep(.0,.023,slice.y));
               c=mix(vec3(.153,.047,.028)*(.702+.662*patchR),vec3(.965,.584,.077),fleck);
               float angleR=fract(radius/.448);
               float rampR=.5+.5*sin(angleR*6.283185);
               float ridgeR=exp(-pow(9.81*abs(angleR-.254),2.));
               c*=(.483+.934*rampR)*(.923+.113*g-.42*slot*AA);
               glowN+=vec3(.108,.064,.048)*(.048+.821*ridgeR+.086*rampR)*(.392+.827*abs(sin(angle)));
               glowN+=vec3(.134,.117,.069)*ridgeR*fleck;
               glowN+=vec3(.494,.227,.034)*fleck*(.137+.273*g+.581*f);
               glowN+=vec3(.683,.388,.139)*(1.-smoothstep(.49,1.34,radius));
            }else if(t==8.){
               float on=rgDigits(rgUV);
               vec2 bulb=abs(fract(rgUV*vec2(146.,16.))-.5);
               float grid=1.-smoothstep(.329,.581,length(bulb));
               glowN=vec3(1.24,.48,.031)*on*(.774+.536*grid)+vec3(.016,.009,.003);
               c*=.221;
            }else if(t==3.||t==15.||t==4.||t==16.||t==17.){
               glowN+=c*(t==3.?1.561:t==15.?2.143:t==17.?.83:.91);
               c*=.404;
            }
            diffuseColor.rgb=c;rgOut=glowN;
            `:`
            bool house=x.z< -30.691;
            float top=house?11.716:x.y>6.193?11.118:5.622;
            vec2 lightUV=x.xz+r.xz*(top-x.y)/max(.061,r.y);
            vec2 patchD=abs(rgCell(lightUV,vec2(6.177,4.565)));
            float strip=1.-smoothstep(.016,.127,min(abs(patchD.x-2.723),abs(patchD.y-1.914)));
            float beam=1.-smoothstep(.0,.504,min(abs(patchD.x-2.723),abs(patchD.y-1.914)));
            float edge=smoothstep(.031,.089,r.y);
            float key=.594+.332*n.y+.086*n.x-.039*n.z;
            vec3 wash=vec3(.659,.558,.631);
            vec3 spot=x.y>6.193?vec3(.046,.223,1.):vec3(1.,.093,.09);
            if(house){
               float lens=.462+.453*cos(mod(rgTick,72.)*.092);
               float depth=clamp((-x.z-31.)/28.,0.,1.);
               float incline=max(.0,-n.z)*.543+max(.0,n.y)*.268;
               vec2 d=abs(vec2(x.x-15.638,x.z+44.8));
               float line=smoothstep(7.394,11.364,d.x);
               float pool=.5+.5*cos(.984*(x.z+31.12));
               float lampN=pow(pool,3.)*line;
               wash=vec3(.117,.092,.158)+vec3(.156,.117,.187)*depth;
               wash+=mix(vec3(.136,.238,.491),vec3(.521,.31,.23),lens)*(.199+depth*.709)*incline;
               wash+=vec3(.319,.081,.052)*lampN;
               if(t==18.)wash*=vec3(1.437,1.264,1.179);
               if(t==10.)wash+=vec3(.112,.078,.046)*line;
            }else{
               bool high=x.y>6.192;
               float bar=exp(-.196*abs(x.x-16.3));
               float aisle=exp(-.181*abs(x.x+2.553));
               float doorN=exp(.224*min(.0,x.z));
               wash=high?vec3(.264,.278,.51):vec3(.504,.423,.41);
               wash+=vec3(.317,.109,.036)*bar+vec3(.014,.133,.508)*aisle;
               wash+=doorN*vec3(.333,.339,.341);
               wash+=.193*spot*beam;
            }
            vec3 inkN=c;float fleck=.91+.193*g;
            c=c*wash*key;
            if(t==1.||t==13.){
               c+=vec3(.159,.151,.179)*(.18+.613*f+.157*g);
               c+=spot*edge*strip*.141;
            }
            if(t==9.&&n.y>.793){
               vec2 line=abs(rgCell(p,vec2(.781,.781)));
               float seam=AA*(1.-smoothstep(.0007,.0052,min(line.x,line.y)));
               float patches=rgNoise(floor(p/.781));
               c*=.82+.188*patches+.127*g;
               c+=.007*seam;
               c+=spot*(.25+.237*f)*(.112*beam+.411*strip)*edge;
               vec2 gland=abs(rgCell(lightUV,vec2(2.861,2.292)));
               c+=vec3(.53,.43,.287)*edge*(1.-smoothstep(.017,.165,length(gland)));
               c+=spot*.028*edge;
               if(x.y>5.2&&r.x>.085){
                  vec2 hit=x.zy+r.zy*(16.571-x.x)/r.x;
                  float menuN=smoothstep(8.428,8.989,hit.y)*(1.-smoothstep(9.603,10.432,hit.y))*(1.-smoothstep(5.617,8.197,abs(hit.x+9.55)));
                  c+=vec3(.385,.121,.067)*menuN*(.36+.61*rgNoise(floor(hit*6.537)));
               }
            }else if(t==10.||t==11.||t==18.){
               c*=.932+.15*g;
               if(t==18.)c+=vec3(.18,.039,.019)*pow(f,.571)*fleck;
               if(t==10.)c+=vec3(.009,.006,.017)*rgNoise(floor(p*18.541));
            }else if(t==3.||t==15.||t==4.||t==16.){
               c=inkN*(t==15.?2.316:t==3.?(house?.782:1.639):.915);
            }
            rgOut=c;
            `}
         }
      `).replace('#include <opaque_fragment>',`
         outgoingLight${outside?'+=':'='}rgOut;
         #include <opaque_fragment>
      `)
   }
   k.inMotion?.(m,outside?'rgT.x==8.||rgT.x==17.':'rgT.x==12.||rgT.x==13.')
   d[+outside]=m;return m
}
function poly(T,v,indices){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setIndex(indices);g.computeVertexNormals()
   const uv=new T.BufferAttribute(new Float32Array(v.length/3*2),2)
   for(let i=0;i<v.length/3;i++)uv.setXY(i,v[i*3],v[i*3+2])
   g.setAttribute('uv',uv)
   return g
}
function plate(T,p,down=false){
   const flat=p.map(([x,z])=>new T.Vector2(x,z))
   const ix=T.ShapeUtils.triangulateShape(flat,[])
   return poly(T,p.flatMap(([x,z])=>[x,0,z]),ix.flatMap(([a,b,c])=>down?[a,b,c]:[a,c,b]))
}
// Real fluted surface. A diagonal mesh bevel catches light along the
// expanding circumferences, including the exposed sides above the roof.
function waves(T,full){
   const m=full?104:58,rays=[],v=[0,0,.257],ix=[]
   // Sample the actual crests and troughs, then terminate each spoke
   // against the perimeter. Corner spokes keep the backing rectangular.
   for(let i=0;i<m;i++)rays.push(Tau*(i/m-.5))
   for(let x of [-7.6195,7.6195])for(let y of [-22.158,7.699])rays.push(atan2(y,x))
   rays.sort((a,b)=>a-b)
   const spokes=rays.map(a=>{
      const x=cos(a),y=sin(a),d=min(7.6195/abs(x),(y>0?7.699:-22.158)/y)
      const list=[0],pitch=.224
      for(let j=1;j<=ceil(d/pitch);j++){
         const r=min(j*pitch,d),h=.095+(.113+.094*cos(Tau*r/.448))*(.38+.62*clamp((r-.633)*.852))
         list.push(v.length/3);v.push(x*r,y*r,h)
      }
      return list
   })
   for(let i=0;i<spokes.length;i++){
      const a=spokes[i],b=spokes[(i+1)%spokes.length],n=max(a.length,b.length)
      for(let j=1;j<n;j++){
         const u=a[min(j-1,a.length-1)],v=b[min(j-1,b.length-1)]
         if(j<a.length)ix.push(u,a[j],j<b.length?b[j]:v)
         if(j<b.length&&j>1)ix.push(u,b[j],v)
      }
   }
   return poly(T,v,ix)
}
function loungeFloor(T,upper){
   const v=[],ix=[],N=upper?3:17,M=upper?3:19
   for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
      const z=-(upper?26.813:15.986)*i/N
      const x=slope*z+(14.717-z*slope)*j/M
      v.push(x,upper?0:apron(x,z)-stage,z)
      if(i&&j){
         const k=i*(M+1)+j
         ix.push(k-M-2,k-M-1,k,k-M-2,k,k-1)
      }
   }
   return poly(T,v,ix)
}
function cushion(T,full){
   const v=[],ix=[]
   let n=0
   for(let [w,h,d] of [[.418,.399,-.5],[.5,.5,-.18],[.474,.477,.268],[.402,.409,.5]]){
      for(let [x,y] of [[-.73,-1],[.73,-1],[1,-.674],[1,.72],[.743,1],[-.743,1],[-1,.72],[-1,-.674]]){
         v.push(x*w,y*h,d)
         if(n>=8){
            const j=n%8<7?n+1:n-7
            ix.push(n-8,j-8,n,n,j-8,j)
         }
         n++
      }
   }
   for(let i=1;i<7;i++)ix.push(0,i+1,i,24,24+i,25+i)
   return poly(T,v,ix)
}
const garden=[[.141,-3.513],[2.74,-18.274],[22.782,-22.136],[35.419,-3.513]]
function shape(form,T,near){
   if(form==='plinth')return plate(T,lot)
   if(form==='garden')return plate(T,garden)
   if(form==='roof')return plate(T,tower)
   if(form==='wing')return plate(T,wing)
   if(form==='triangle')return plate(T,[[0,0],[-11.204,-30.669],[0,-30.669]])
   if(form==='curtain')return plate(T,[[0,0],[-11.126,-30.459],[19.876,-30.459],[19.876,0]])
   if(form==='soffit')return plate(T,[[0,0],[19.887,0],[19.887,-30.735],[-11.231,-30.735]],true)
   if(form==='westSlope')return loungeFloor(T,false)
   if(form==='ripples'||form==='waves')return waves(T,form==='ripples')
   if(form==='seat')return cushion(T,near)
   if(form==='moon')return new T.SphereGeometry(.5,near?20:14,near?13:9)
   if(form==='jet')return new T.ConeGeometry(.5,1,near?20:13)
   if(form==='screen')return new T.PlaneGeometry(1,1)
   if(form==='marqueeBend')return new T.CylinderGeometry(.5,.5,1,26,1,true,west,-west)
   if(form==='canopy')return new T.CylinderGeometry(.5,.5,1,26,1,false,west,-west)
   return null
}
function layer(k,idx,label,exterior,low=false){
   const d={id:idx,name:label,geometry:shape}
   const v=window.CityKoreaWay.fixtures(k,d,shader(k,exterior))
   v.phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   v.low=low;v.fine=!k.eco&&!low
   const {item:I,box:B}=v
   v.label=(j,x,y,z,w,h,a=0,code=sign,depth=.041)=>I('box',x,y,z,w,h,depth,ink,code,j,a)
   v.face=(x,y,z,w,h,color,i=lit,a=0)=>I('screen',x,y,z,w,h,1,color,i,-1,a)
   v.mark=(j,x,y,z,w,h,a=0,code=sign)=>I('screen',x,y,z,w,h,1,white,code,j,a)
   v.banner=(j,x,y,z,w,h,a=0)=>{
      B(x,y,z,w+.132,h+.132,.171,black,metal,a)
      v.mark(j,x+sin(a)*.094,y,z+cos(a)*.094,w,h,a,ads)
   }
   return v
}
function edge(p,a,b,func){
   const dx=b[0]-a[0],dz=b[1]-a[1],w=hypot(dx,dz),rot=atan2(-dz,dx)
   p.G((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,rot,()=>func(w,rot))
}
function wall(p,w,a,b,c,kind=panel,n=0,depth=.156){
   const {box:B}=p
   B(0,(a+b)/2,-depth*.5,w,b-a,depth,c,kind)
   if(n&&!p.low)for(let j=1;j<n;j++)B(w*(j/n-.5),(a+b)/2,.018,.047,b-a,.062,slate,metal)
}
const trims=[pewter,silver,steel,slate]
function store(p,x,w,j,a=-1.01,h=5.872){
   const {box:B,pill:P,mark,low,fine}=p
   const n=max(3,round(w/2.061)),bay=w/n,y=(h+a)*.5
   const fill=j===10?0x1f62aa:j===11?0xf0c42b:j===43||j===12?0x51292c:j===15?pewter:graphite
   B(x,y,-.231,w,h-a,.182,0x335361,glazing)
   B(x,h-.613,-.058,w,1.263,.162,fill,metal)
   B(x,h-1.221,.017,w,.091,.179,steel,metal)
   const sw=j===10?3.671:j===11?2.282:min(w*.825,j===15?8.931:6.731)
   if(j>=0)mark(j,x,h-.627,.068,sw,j===10?1.263:j===11?1.716:.942)
   const entryX=x+(n%2?bay*.5:0)
   for(let i=0;i<=n;i++){
      const dx=x-w*.5+i*bay
      B(dx,y-.348,-.068,i===0||i===n?.153:.069,h-a-.722,.119,steel,metal)
      if(i&&!low){
         const k=dx-bay*.5,open=abs(k-entryX)<bay*.8
         B(k,open?a+.541:a+.951,-.07,bay-.033,open?1.083:1.902,.175,open?slate:pewter,metal)
         if(open){
            B(k,a+3.79,-.068,bay,.112,.178,chrome,metal)
            B(k,a+2.417,-.061,.064,2.733,.163,chrome,metal)
            for(let t of S)P(k+t*.103,a+2.068,.092,.049,.836,.049,silver,metal)
         }else if(fine){
            B(k,a+2.043,-.023,bay-.137,.109,.136,fill,metal)
            B(k,a+3.806,-.004,bay-.123,.057,.11,silver,metal)
            B(k+.033,a+2.782,.019,bay*.363,.715,.037,i%2?ink:fill)
            B(k+.033,a+2.845,.043,bay*.212,.09,.019,white)
         }
      }
   }
   for(let t of S){
      B(x+t*(w*.5-.167),y,-.016,.292,h-a,.348,steel,metal)
      B(x+t*(w*.5-.167),a+.928,.112,.394,1.856,.452,graphite)
   }
}
function base(p){
   const {G,box:B,pill:P,rod:R,low,fine,item:I,phase}=p
   phase(function northFront(){
      // Streetscape across 14th, from the 4th Avenue corner to Broadway.
      G(8.605,0,-62.386,PI,()=>{
         wall(p,62.789,7.938,podium,silver,panel)
         B(0,6.901,-.153,62.788,2.086,.257,0x436470,glazing)
         B(0,8.082,.031,62.64,.227,.287,steel,metal)
         B(0,podium-.094,-.111,62.928,.207,.361,chrome,metal)
         B(-15.28,18.317,.009,30.64,19.052,.049,0x6a8291,glazing)
         for(let i=0;i<=16;i++)B(-30.6+i*1.907,18.398,.083,.071,19.938,.123,steel,metal)
         for(let j=0;j<6;j++)B(-15.376,8.666+j*3.817,.066,30.731,.078,.139,steel,metal)
         if(!low)for(let i=1;i<33;i++)B(-31.4+1.903*i,6.934,.032,.042,2.179,.088,steel,metal)
         store(p,-24.893,12.857,11,-.56)
         store(p,-11.28,14.293,13,-.498)
         store(p,.822,9.883,15,-.426)
         store(p,18.518,25.588,10,-.169)
         for(let [x,w] of [[-25.497,9.648],[24.835,10.188]]){
            B(x,4.035,1.027,w,.287,2.225,graphite,metal)
            B(x,4.097,2.124,w,.227,.142,steel,metal)
            for(let s of S)R(x+s*w*.357,4.189,2.163,x+s*w*.357,5.013,-.03,.035,silver)
         }
      })
      // Corner tag and the residential canopy fill the punched openings.
      G(36.938,4.724,-62.644,PI-.412,()=>{
         B(0,0,0,3.723,2.357,.153,black)
         p.label(11,0,0,.096,3.602,2.229)
      })
   })
   phase(function fourthAvenue(){
      for(let j=2;j<=4;j++)edge(p,lot[j+1],lot[j],w=>{
         wall(p,w,5.614,podium,silver,panel)
         B(0,6.507,.031,w,1.52,.146,0x496371,glazing)
         B(0,podium-.106,-.147,w,.215,.381,steel,metal)
         for(let y of [11.419,17.073,22.728]){
            B(0,y,.064,w-.161,.864,.169,0x384450,glazing)
            if(!low)for(let i=1;i<w/2.18;i++)B(i*2.18-w*.5,y,.157,.049,.94,.118,steel,metal)
         }
         if(j===2){
            store(p,-w*.242,w*.516,11,-.639,5.644)
            store(p,w*.258,w*.484,14,-.643,5.644)
         }else if(j===3)store(p,0,w,-1,-.749,5.644)
         else{
            store(p,-w*.23,w*.54,12,-.754,5.644)
            store(p,w*.27,w*.46,15,-.706,5.644)
         }
      })
   })
   phase(function eastThirteenth(){
      G(38.076,0,.043,-.00138,()=>{
         wall(p,76.157,5.868,podium,0xa5abb0,panel)
         B(0,podium-.087,-.134,76.211,.198,.317,chrome,metal)
         B(-24.573,14.737,.029,26.959,17.731,.093,0x536a73,glazing)
         for(let y of [7.693,12.639,18.916,22.678]){
            B(-24.593,y,.132,26.882,.116,.175,steel,metal)
            B(-24.593,y+1.427,.093,26.881,2.537,.066,0x799098,panel)
         }
         const n=14
         for(let j=0;j<=n;j++)B(-38.011+j*1.915,14.767,.175,.084,17.742,.189,slate,metal)
         B(-8.43,16.487,.104,4.681,19.92,.243,steel,panel)
         for(let i=0;i<3;i++)B(-8.42,11.198+4.712*i,.26,3.93,.873,.144,slate,glazing)
         store(p,21.592,32.948,12,-.991)
         store(p,.824,8.437,-1,-.931)
         B(-11.575,2.433,-.156,16.362,6.865,.361,steel,panel)
         for(let i=0;i<2;i++){
            let q=-15.526+i*8.102
            B(q,1.846,.055,6.67,5.634,.17,slate,metal)
            for(let j=0;j<(low?6:24);j++)B(q,4.439-j*(low?.776:.19),.139,6.609,.031,.039,pewter,metal)
            for(let t of S)P(q+t*3.493,.38,.431,.119,1.128,.119,yellow)
         }
         B(-21.735,2.5,-.111,3.874,6.725,.229,pewter,panel)
         p.label(14,-21.393,3.562,.052,2.876,.837)
         if(fine)for(let j=0;j<19;j++)B(-21.377,2.892-j*.141,.116,2.683,.101,.178,slate,metal)
      })
   })
   phase(function broadway(){
      G(0,0,0,west,()=>{
         G(-33.207,0,0,0,()=>{
            wall(p,66.414,5.871,podium,0x929fa8,panel)
            B(0,podium-.058,-.14,66.513,.171,.389,steel,metal)
         })
         B(-13.396,14.91,.036,26.769,18.012,.103,0x4d6672,glazing)
         for(let i=0;i<14;i++)B(-i*1.913,14.916,.158,.092,18.139,.222,slate,metal)
         for(let y of [7.218,11.792,13.876,19.755,22.497])
            B(-13.392,y,.151,26.758,.106,.162,steel,metal)
         for(let j=0;j<3;j++){
            B(-13.396,8.064+5.813*j,.112,26.784,1.499,.089,0x8d9598,panel)
            B(-47.371,11.236+5.659*j,.094,33.731,1.044,.255,slate,glazing)
         }
         store(p,-24.932,15.874,14,-.639)
         store(p,-40.715,15.653,15,-.409)
         store(p,-57.36,17.667,10,-.171)
         B(-42.035,4.568,1.057,10.329,.429,2.137,slate,metal)
         p.mark(15,-42.035,4.613,2.168,6.337,.351)
         for(let t of S)R(-42.035+4.328*t,4.8,2.014,-42.035+4.328*t,5.649,-.081,.037,steel)
      })
      I('plinth',0,podium,0,1,1,1,0x8e8279)
   })
}
// The original aperture breathed through the day, with a stronger jet
// at noon and midnight. Far views retain the same relief without mist.
const vapor=new WeakMap()
function plume(k){
   let m=vapor.get(k.shared)
   if(!m){
      const {T}=k
      m=new T.MeshBasicMaterial({color:0xfffdf8,transparent:true,opacity:1,depthWrite:false})
      m.userData.noShadow=true;m.name='Union Square • clock vapor'
      m.customProgramCacheKey=()=>'us-time-jet-1'
      m.onBeforeCompile=g=>{
         g.uniforms.steamTime=k.time||{value:0}
         g.uniforms.steamNow=dial
         const h='varying vec2 jetUV; uniform float steamTime, steamNow;\n'
         g.vertexShader=h+g.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            jetUV=uv;
            float t0=uv.y;
            transformed.x+=(.229*sin(steamTime*.521+t0*4.8)-.337)*t0;
            transformed.z+=t0*.718;
         `)
         g.fragmentShader=h+`
            float airSeed(vec2 q){
               vec3 p=fract(q.xyx*vec3(.119347,.105689,.11701));
               p+=dot(p,p.zyx+23.7663);
               return fract((p.x+p.y)*p.z);
            }
            float air(vec2 p){
               vec2 q=floor(p),r=fract(p);
               r=r*r*(3.-2.*r);
               return mix(mix(airSeed(q),airSeed(q+vec2(1.,0.)),r.x),mix(airSeed(q+vec2(0.,1.)),airSeed(q+1.),r.x),r.y);
            }
         `+g.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            float t=mod(steamTime,2048.);
            float noon=mod(steamNow,43200.);
            float burst=1.-smoothstep(4.,17.,min(noon,43200.-noon));
            vec2 uv=jetUV;
            vec2 p=vec2(uv.x*7.3,uv.y*7.8-t*.771);
            float turbulence=air(p+vec2(.113*t,.0))*.51+air(p*2.267+vec2(-t*.19,.0))*.313+air(p*6.317)*.174;
            float center=.491+.086*uv.y*sin(6.293*uv.y-.71*t)-.076*uv.y;
            float spread=(.059+.312*uv.y)*(.411+1.137*turbulence);
            float edge=1.-smoothstep(.008,spread,abs(uv.x-center));
            float rise=smoothstep(.0,.067,uv.y)*(1.-smoothstep(.128+.177*burst,.748+.251*burst,uv.y));
            float steam=edge*rise*max(.0,1.967*turbulence-.321);
            diffuseColor.rgb=vec3(.891,.91,.949)*(.817+.266*turbulence);
            diffuseColor.a=steam*(.433+.421*burst);
            if(diffuseColor.a<.004)discard;
         `)
      }
      k.inMotion?.(m);vapor.set(k.shared,m)
   }
   const T=k.T,geo=new T.PlaneGeometry(6.237,7.967,4,12)
   const mesh=new T.Mesh(geo,m)
   mesh.matrixAutoUpdate=false
   mesh.matrix.copy(k.frame()).multiply(new T.Matrix4().makeTranslation(.017,3.716,.684))
   mesh.name=m.name
   k.parent.add(mesh)
}
function metronome(p){
   const {k,G,item:I,box:B,ball:F,rod:R,phase,fine,low}=p
   phase(function metronomePanel(){
      G(1.685,31.691,-62.908,PI,()=>{
         B(0,-7.229,-.254,15.298,29.905,.68,darkBrick,masonry)
         I(fine?'ripples':'waves',0,0,0,1,1,1,brick,terracotta)
         for(let t of S)B(t*7.642,-7.229,.068,.096,29.919,.44,darkBrick,masonry)
         B(0,-22.171,.107,15.257,.162,.39,darkBrick,masonry)
         B(0,7.691,.094,15.288,.137,.363,bronze,metal)
         // Resting and moving references to the passage of time.
         F(0,0,.407,1.592,1.592,.254,bronze,metal)
         F(0,0,.529,1.272,1.272,.189,black)
         F(0,0,.616,.83,.831,.123,0xe38c32,lit)
         if(!low)plume(k)
         const a=.1645
         I('jet',1.712,-10.368,1.017,.516,19.817,.516,gold,metal,0,0,-.032,a)
         R(.22,-.931,.438,.22,-.931,.891,.097,bronze)
         R(2.876,-17.158,.077,2.876,-17.158,1.267,.178,bronze)
         // Deliberately faceted mineral, with darker fissures over ridges.
         const rock=(x,y,z,w,h,d,c,t)=>F(x,y,z,w,h,d,c,plain,.463+t,.211,t)
         rock(-1.134,-16.013,.833,4.626,6.671,1.812,0x2c2728,-.198)
         for(let i=0;i<(fine?39:9);i++){
            const x=sin(2.713*i)*1.956,y=cos(i*17.861)*2.619
            if((x*x*.126+y*y*.087)>.95)continue
            rock(x-1.13,y-16,.564+.511*(1-.23*abs(y)),1.12+.11*(i%4),1.832,.714+.095*(i%7),
               [0x1a1a1a,0x4b4141,0x373334,0x514842][i%4],i*.383)
         }
         // Raised cast hand projecting above the central panel.
         F(.057,7.462,.004,.693,1.629,.627,0x473d35,metal,0,-.257,.074)
         F(.104,8.172,.231,1.062,1.273,.369,0x5c5044,metal,.067,-.199,.069)
         for(let i=0;i<4;i++){
            const x=.109+.268*(i-1.5),u=x+.116*(i-1.5),y=9.643-.17*abs(i-1.711)
            R(x,8.466,.201,u,y,.289,.092,0x473b32,metal)
            F(u,y,.291,.182,.221,.214,0x624e42,metal)
         }
         R(-.216,8.012,.312,-.894,8.673,.646,.136,0x655544,metal)
      })
      G(24.343,18.379,-62.669,PI,()=>{
         B(0,0,0,23.174,2.426,.267,graphite,metal)
         p.face(0,0,.145,22.543,2.116,black,clockFace)
         for(let t of S)B(0,t*1.128,.206,23.169,.073,.189,slate,metal)
      })
      F(-15.303,15.181,-62.515,2.836,2.833,1.837,0x231e20,metal)
      I('moon',-15.303,15.181,-62.897,2.483,2.483,2.471,0xceb378,metal)
      F(-15.705,15.281,-63.294,1.94,2.245,1.835,0x574534,metal)
   })
}
function towerSkin(p){
   const {G,box:B,item:I,rod:R,pill:P,phase,low,fine}=p
   for(let t=0;t<2;t++){
      const loop=t?wing:tower,rows=t?9:15,top=t?57.314:roof,deck=(top-podium-.683)/rows
      for(let k=0;k<4;k++)phase(function windowField(){
         edge(p,loop[(k+1)%4],loop[k],w=>{
            const n=max(4,round(w/3.529)),bay=w/n
            wall(p,w,podium-.207,top,0x986b5b,masonry)
            B(0,top-.176,.071,w+.44,.436,.509,steel,metal)
            for(let i=0;i<rows;i++){
               const y=podium+deck*(i+.527)
               B(0,y+.027,.029,w-.288,deck*.708,.097,0x584d4b,masonry)
               B(0,y,.134,w-.371,deck*.662,.064,0x467182,sky)
               if(!low)B(0,y-deck*.332,.217,w-.211,.069,.201,slate,metal)
            }
            for(let i=0;i<=n;i++){
               const x=i*bay-w*.5,h=top-podium,corner=!i||i===n
               const wide=corner||i%4===1
               B(x,podium+h*.5,.153,wide?.652:.281,h,.469,corner?0x926654:0x875d4d,masonry)
               if(!i||low)continue
               for(let t of S)B(x-bay*.5+bay*.152*t,podium+h*.5,.193,.058,h-.282,.073,pewter,metal)
               if(!corner&&i%4===1){
                  B(x,podium+h*.5,.407,.123,h,.182,0x744d43,masonry)
                  if(fine)for(let j=1;j<rows;j++)B(x,podium+j*deck,.522,.151,.459,.093,graphite)
               }
            }
            if(k===0||k===2){
               const m=k===0?-1:1
               G(m*(w*.5-4.154),0,.216,0,()=>{
                  const count=rows-(t?1:3)
                  B(0,podium+count*deck*.5,.144,5.533,count*deck,.655,0x2e5067,glazing)
                  for(let j=0;j<count;j++){
                     const y=podium+deck*j+.173
                     B(0,y,.778,5.711,.253,1.681,slate,metal)
                     B(0,y+.501,1.542,5.659,.786,.091,0x4b6973,glazing)
                     if(!low){
                        B(0,y+1.056,1.572,5.698,.084,.089,pewter,metal)
                        for(let n=0;n<=5;n++)
                           B((n-2.5)*1.114,y+.604,1.586,.055,1.097,.072,slate,metal)
                     }
                  }
               })
            }
         })
      })
      phase(function parapet(){
         I(t?'wing':'roof',0,top,0,1,1,1,0xa89d94)
         for(let i=0;i<4;i++)edge(p,loop[(i+1)%4],loop[i],w=>{
            B(0,top+.316,-.118,w+.121,.796,.352,0x896350,masonry)
            B(0,top+.725,-.127,w+.22,.099,.457,steel,metal)
         })
      })
   }
   phase(function roofscape(){
      const hvac=(x,y,z,w,d,h)=>{
         B(x,y+h*.5,z,w,h,d,pewter,panel)
         B(x,y+h+.078,z,w+.113,.194,d+.189,silver,metal)
         for(let i=0;i<2;i++){
            const u=z+(i-.5)*d*.461
            P(x,y+h+.192,u,w*.841,.137,w*.841,slate)
            P(x,y+h+.283,u,w*.681,.091,w*.681,graphite)
            if(!low)for(let j=0;j<5;j++)B(x,y+h+.323,u,w*.688,.064,.091,steel,metal,j*PI/5)
         }
      }
      hvac(9.574,roof,-34.327,4.926,8.572,3.369)
      hvac(-9.601,podium,-43.214,3.681,7.779,2.611)
      hvac(3.69,podium,-21.516,2.986,5.557,1.054)
      hvac(41.485,57.314,-21.483,3.214,6.863,1.617)
      P(16.797,roof+2.585,-32.562,4.608,5.413,4.608,0x745b46)
      I('jet',16.797,roof+6.073,-32.562,5.173,1.951,5.173,slate,metal)
      for(let j=0;j<6;j++)P(16.797,roof+.286+.933*j,-32.562,4.716,.077,4.716,steel,metal)
      B(31.094,roof+1.867,-37.943,10.263,3.801,10.019,0x9d8272,panel)
      B(31.094,roof+3.799,-37.943,10.489,.213,10.13,silver,metal)
      B(21.265,roof+.639,-39.676,1.873,1.248,9.756,silver,metal)
      B(20.336,roof+1.194,-32.164,5.431,1.528,1.727,silver,metal)
      for(let j=0;j<5;j++)B(6.373+j*2.063,roof+.657,-44.831,1.337,1.281,2.193,steel,metal)
      I('garden',0,podium+.128,0,1,1,1,0x4e6635)
      for(let i=0;i<garden.length;i++)edge(p,garden[(i+1)%garden.length],garden[i],w=>{
         B(0,podium+.234,-.013,w+.263,.444,.299,0x8d7568,masonry)
         if(!low){
            const n=ceil(w*.544)
            for(let j=0;j<n;j++){
               const u=w*((j+.5)/n-.5)
               const h=.451+.359*(1+sin(j*9.91+i*4.345))
               B(u,podium+.369,-.597,1.591,.731,.931,teak)
               p.ball(u,podium+.756+h*.35,-.612,1.72,h,1.143,j%3?0x37522a:0x557138)
            }
         }
      })
      for(let t of S)for(let j=0;j<4;j++){
         const u=14.642+t*(3.135+2.072*j)
         B(u,podium+.451,-11.936,1.413,.733,.731,teak)
         B(u,podium+.83,-11.936,1.53,.079,.856,0xd4cfb4)
      }
   })
}
function marqueeFace(p){
   const {G,box:B,item:I,pill:P,mark,phase,low,fine}=p
   phase(function canopy(){
      const r=2.784
      for(let t of S){
         G(0,0,0,t>0?0:west,()=>{
            const length=t>0?14.89:17.26,x=t*length*.5
            B(x,4.211,r*.5-.049,length-.013,.294,r+.082,slate,metal)
            B(x,4.847,r*.5,length-.022,.992,r-.124,graphite,metal)
            for(let [y,h,c] of [[4.164,.052,ice],[4.006,.042,blue],[5.297,.075,steel]]){
               B(x,y,r-.015,length-.012,h,.074,c,c===steel?metal:neon)
            }
            const count=t>0?3:4
            for(let i=0;i<count;i++){
               const n=t<0?i-count:i
               I('screen',(n+.5)*length/count,4.779,r+.079,length/count-.008,.798,1,white,marquee,n)
            }
            if(!low)for(let i=0;i<9;i++)for(let j=0;j<2;j++){
               const u=t*(i+.5)*length/9
               P(u,4.052,.686+j*1.452,.333,.089,.333,pewter,metal)
               P(u,4.014,.686+j*1.452,.25,.051,.25,cream,lit)
            }
            B(t*length,4.721,r*.5,.065,1.203,r,black)
         })
      }
      for(let [y,h,d,c,style] of [[4.181,.289,5.539,slate,metal],[4.827,1.034,5.431,graphite,metal],
         [4.11,.074,5.583,ice,neon],[3.998,.055,5.575,blue,neon],[5.3,.082,5.486,steel,metal]]){
         I('canopy',0,y,0,d,h,d,c,style)
      }
      I('marqueeBend',0,4.778,0,5.718,.794,5.718,white,marquee,0)
      for(let j=0;j<7;j++){
         const a=west*(j+.5)/7
         P(2.277*sin(a),4.003,2.277*cos(a),.23,.071,.23,cream,lit)
         P(2.272*sin(a),5.613,2.272*cos(a),.069,.811,.069,slate,metal)
      }
      // The projecting letters wrap around the corner of the fascia.
      I('marqueeBend',0,5.987,0,5.495,1.189,5.495,white,sign,0)
   })
   phase(function glazedVestibule(){
      B(southDoor,-.445,.914,3.544,.355,1.827,slate,metal,0,.0193)
      B(southDoor,-.251,.232,3.513,.014,.297,steel,metal,0,.0193)
      for(let q=0;q<2;q++)G(0,0,0,q?west:0,()=>{
         const t=q?-1:1,width=q?17.01:14.544,x=q?westDoor:southDoor
         if(q){
            B(westDoor,-.398,.633,3.082,.302,1.276,slate,metal,0,.015)
            B(westDoor,-.239,.211,3.012,.013,.292,steel,metal,0,.015)
         }
         B(t*width*.5,5.037,-.178,width,1.754,.226,0x547086,glazing)
         B(t*width*.5,4.116,-.018,width,.173,.249,steel,metal)
         B(t*width*.5,2.988,.016,width,.086,.179,steel,metal)
         B(x,3.314,-.028,3.279,.634,.204,black)
         mark(q?1:2,x,3.313,.084,2.767,.511)
         for(let [left,right] of [[min(0,t*width),x-1.414],[x+1.414,max(0,t*width)]]){
            const d=right-left,y=(left+right)*.5,n=ceil(d/1.994)
            B(y,-.037,-.063,d,.318,.249,graphite,metal)
            for(let i=0;i<=n;i++){
               const u=left+i*d/n
               B(u,1.603,-.123,.077,3.349,.142,slate,metal)
               B(u,3.563,-.126,.072,1.037,.149,slate,metal)
               B(u,1.181,.038,.063,.629,.046,silver,metal)
            }
            B(y,.797,-.011,d,.052,.079,steel,metal)
            if(low)B(y,1.567,-.174,d,3.118,.138,0x385160,glazing)
         }
         if(low)B(x,1.419,-.139,2.821,3.074,.112,0x26343b,glazing)
         else{
            const m=clearPane(p.k)
            for(let [u,w] of [[min(0,t*width),x-1.414-min(0,t*width)],[x+1.414,max(0,t*width)-x-1.414]])
               p.k.box(u+w*.5,1.545,-.167,w-.007,2.918,.017,m)
            p.k.box(t*width*.5,3.561,-.151,width-.044,.967,.014,m)
            for(let i of S){
               B(x+1.391*i,1.401,-.086,.124,3.229,.337,silver,metal)
               B(x+1.389*i,1.249,.086,.088,.648,.084,graphite,metal)
            }
         }
      })
   })
}
const fronts=new WeakMap()
function clearPane(k){
   let mat=fronts.get(k.shared)
   if(!mat){
      mat=new k.T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.152,color:0x689eb1})
      mat.name='Broadway • clear plate glass';mat.userData.noShadow=true
      fronts.set(k.shared,mat)
   }
   return mat
}
function lower(p){
   const {G,box:B,pill:P,item:I,face,mark,label,banner,phase,fine}=p
   phase(function streetLobby(){
      I('westSlope',0,0,0,1,1,1,0x302a35,mirror)
      // Framed automatic doors at both faces of the corner lobby.
      for(let q=0;q<2;q++)G(0,0,0,q?west:0,()=>{
         const x=q?westDoor:southDoor
         for(let i of S){
            const leaf=(u,y,z,w,h,d,c)=>I('box',x+i*u,y,z,w,h,d,c,door,(q+1)*i)
            leaf(.669,-.043,-.235,1.338,.398,.124,pewter)
            leaf(.666,2.864,-.223,1.341,.236,.116,pewter)
            for(let u of [.035,1.316])leaf(u,1.36,-.213,.073,3.069,.127,silver)
            for(let u of [.391,1.358])leaf(.667,u,-.219,1.323,.055,.076,steel)
            for(let t of S)leaf(.173,1.173,-.217+t*.129,.056,.721,.077,chrome)
         }
         B(x,2.993,-.274,2.793,.141,.326,slate,metal)
         label(17,x,3.124,-.415,.789,.274,PI)
      })
      B(14.419,2.887,-7.947,.152,6.411,15.941,graphite,metal)
      B(11.713,2.874,-15.827,5.344,6.102,.171,black,plain)
      B(4.451,2.874,-15.827,1.556,6.102,.171,black,plain)
      B(3.641,2.936,-14.487,.209,5.901,2.876,slate)
      B(-.671,2.846,-13.439,8.34,6.018,.314,graphite)
      B(13.777,2.987,-11.741,.731,6.023,8.313,ink)
      B(12.943,1.592,-7.563,3.253,3.183,.115,slate,metal)
      B(12.934,2.855,-7.449,3.367,.601,.134,black)
      mark(9,12.935,2.865,-7.366,2.983,.487)
      B(11.306,2.844,-11.471,.112,1.347,7.708,pewter,metal)
      for(let j=0;j<2;j++)B(9.321,3.837+j*.499,-15.615,10.364,.094,.127,red,neon)
      for(let j=0;j<4;j++)banner(j,-3.398+j*1.943,1.784,-13.191,1.631,2.498)
      B(-.583,.189,-13.188,7.879,.421,.283,black,metal)
      // An oversize illuminated panel over the self-service machines.
      G(14.312,0,-4.611,-H,()=>{
         B(0,1.977,-.034,5.117,4.183,.21,ink)
         mark(4,0,2.759,.104,4.93,1.896,0,ads)
         for(let j=0;j<5;j++)G((j-2)*.95,0,.418,0,()=>{
            B(0,.522,0,.441,1.067,.408,black,metal)
            B(0,1.198,.033,.759,.612,.171,hot,plain,0,-.339)
            I('box',0,1.228,.134,.672,.517,.034,black,sign,9,0,-.339)
            B(.207,.931,.326,.177,.256,.224,graphite,metal,0,-.428)
            B(.209,.999,.43,.124,.081,.063,cyan,lit,0,-.428)
            B(-.084,.753,.216,.301,.079,.022,pewter,metal)
            if(fine)for(let i=0;i<3;i++)B(-.184+i*.092,.686,.235,.026,.036,.037,i===1?ice:red,lit)
         })
         B(2.628,1.914,.179,.421,4.073,.367,black,metal)
         for(let j=0;j<4;j++)B(2.626,.408+j*.963,.371,.257,.711,.059,hot,neon)
      })
      for(let t of S)P(7.178+1.486*t,4.624,-5.883,.042,2.441,.042,steel,metal)
      B(7.194,3.407,-5.881,4.039,.673,.239,black,metal)
      mark(4,7.177,3.39,-5.746,3.769,.601)
      B(11.379,.577,-10.449,.783,1.138,4.763,black,metal)
      B(11.34,1.17,-10.449,.831,.079,4.948,pewter,metal)
      B(11.377,1.306,-9.183,.296,.234,.469,black)
      B(11.463,3.099,-10.238,.947,.693,4.582,black)
      label(8,10.934,3.137,-10.242,3.113,.606,-H)
   })
   phase(function ticketLights(){
      // Rectangular coffers trim two strips of continuous top light.
      for(let j=0;j<3;j++){
         const u=1.831+5.236*j
         for(let n=0;n<(j===1?2:4);n++){
            const z=-1.923-n*3.766
            B(u,5.761,z,4.982,.141,3.654,ink)
            B(u,5.632,z,3.947,.112,1.434,slate,metal)
            B(u,5.563,z,3.692,.031,1.233,j===1?hot:cream,lit)
            if(fine)for(let t of S)B(u,5.534,z+.677*t,3.767,.029,.042,j===1?red:ice,neon)
         }
      }
      for(let n=0;n<4;n++)P(-1.67,5.847,-5.882-2.176*n,.167,.087,.167,cream,lit)
   })
}
function escalator(p){
   const {G,box:B,item:I,rod:R,pill:P,label,mark,phase,fine,k}=p
   const incline=atan2(rise,run),length=hypot(rise,run),r0=.3906
   phase(function movingTreads(){
      for(let j=0;j<2;j++)G(drive[j],0,0,0,()=>{
         const dir=j?1:-1
         B(0,rise*.5-.273,-start-run*.5,1.43,.293,length+.083,black,metal,0,incline)
         for(let i=-1;i<=31;i++){
            const d=i*r0,y=rise*clamp(d/run),z=-start-d
            const stair=(x,h,v,w,height,b,c)=>I('box',x,y+h,z+v,w,height,b,c,tread,dir)
            stair(0,-.16,0,1.261,.312,.388,0x313037)
            stair(0,-.055,.16,1.233,.11,.049,0xd6a943)
            for(let t of S)stair(t*.586,-.026,0,.038,.057,.379,0xd9a444)
            if(fine)for(let n=0;n<11;n++)stair((n-5)*.103,-.014,0,.027,.025,.263,0x5b6069)
         }
         for(let top=0;top<2;top++){
            const b=top?rise:0,z=top?-end-.622:-start+.622
            B(0,b-.054,z,1.43,.138,1.223,steel,metal)
            for(let n=0;n<12;n++)B((n-5.5)*.106,b+.022,z,.019,.018,1.108,pewter,metal)
            B(0,b+.026,z+(top?.561:-.561),1.37,.042,.098,yellow)
         }
         const y=j?rise:0,z=j?-end-.438:-start+.438
         B(.721,y+.867,z,.179,.278,.169,black)
         B(.728,y+.912,z-(j?.096:-.096),.087,.089,.047,0x6ffa80,neon)
      })
   })
   phase(function handrails(){
      for(let j=0;j<2;j++)for(let t of S){
         const x=drive[j]+.74*t,u=x+t*.033
         B(x,rise*.5+.176,-start-run*.5,.178,.566,length+.093,graphite,metal,0,incline)
         B(x,rise*.5+.692,-start-run*.5,.069,.696,length+.157,steel,metal,0,incline)
         B(x,rise*.5+.913,-start-run*.5,.103,.026,length+.053,hot,neon,0,incline)
         R(x,1.053,-start,x,rise+1.053,-end,.061,black)
         for(let m=0;m<7;m++){
            const h=m/6
            B(u,rise*h+.573,-start-run*h,.077,.927,.036,slate,metal)
         }
         for(let n=0;n<2;n++){
            const z=n?-end:-start,y=n?rise:0,s=n?-1:1
            B(x,y+.454,z+.221*s,.152,.973,.504,slate,metal)
            R(x,y+1.056,z,x,y+1.056,z+s*.466,.061,black)
            let y0=y+1.056,z0=z+s*.466
            for(let i=1;i<=8;i++){
               const a=PI*i/8,y1=y+.717+.339*cos(a),z1=z+s*(.466+.339*sin(a))
               R(x,y0,z0,x,y1,z1,.063,black)
               y0=y1;z0=z1
            }
            R(x,y+.364,z,x,y+.364,z+s*.457,.068,slate)
         }
      }
      // Artwork directly above the return flight, not across the sightline.
      G(shaft,rise,-start+.314,PI,()=>{
         B(0,1.953,0,3.907,3.421,.154,black)
         mark(4,0,1.941,.097,3.83,3.242,0,ads)
         B(0,3.617,.112,3.871,.028,.071,red,neon)
      })
      for(let t of S){
         const x=shaft+1.951*t
         B(x,rise+.18,-start-run*.5,.237,.672,run+.344,graphite)
         B(x,rise+.741,-start-run*.5,.087,.501,run+.376,steel,metal)
         R(x,rise+1.098,-start+.19,x,rise+1.098,-end-.118,.073,pewter)
         for(let i=0;i<13;i++){
            const u=-start-run*i/12
            R(x,rise+.181,u,x,rise+1.101,u,.038,steel)
         }
         B(x,rise+.262,-start-run*.5,.243,.068,run+.306,blue,neon)
      }
      for(let t of S)P(shaft+1.153*t,rise+3.941,-end-.741,.031,1.653,.031,steel)
      B(shaft,rise+3.236,-end-.73,3.677,.651,.153,black)
      label(4,shaft,rise+3.221,-end-.641,3.458,.573)
      label(40,shaft,rise+3.221,-end-.826,3.458,.573,PI)
   })
}
function foyer(p){
   const {box:B,item:I,face,mark,banner,rod:R,pill:P,ball:F,phase,G,fine}=p
   phase(function loungePlan(){
      const strip=(x,u,z,v)=>B((x+u)*.5,rise-.152,(z+v)*.5,u-x,.304,v-z,0x312b37,mirror)
      strip(0,5.267,-19.287,-7.522)
      strip(9.018,19.448,-19.287,-7.522)
      strip(0,19.448,-7.522,.006)
      strip(0,19.448,-30.918,-19.287)
      I('triangle',0,rise,0,1,1,1,0x312b37,mirror)
      B(19.451,rise+2.434,-15.324,.296,5.183,30.881,graphite)
      B(5.388,rise+2.446,-.207,10.667,5.021,.247,ink)
      B(14.897,rise+2.455,-.222,8.55,5.052,.207,slate,metal)
      G(0,rise,0,west,()=>{
         B(-16.194,2.31,-.227,32.543,5.076,.237,black)
         for(let i=0;i<11;i++){
            const x=-.928-i*1.891
            B(x,2.078,-.34,1.837,3.996,.034,0x142433,metal)
            B(x-.938,2.211,-.451,.091,4.777,.239,pewter,metal)
            if(i%2)B(x-.939,2.211,-.57,.034,4.155,.06,blue,neon)
         }
         R(-20.175,4.119,-.636,-.532,4.119,-.636,.042,blue,neon)
      })
      for(let i=0;i<6;i++)banner(i%4,1.179+i*2.992,rise+1.943,-.435,1.732,2.641,PI)
      I('soffit',0,rise+4.826,0,1,1,1,0x171622)
      B(2.797,rise+2.38,-25.918,16.916,4.936,.237,ink)
      B(11.048,rise+2.377,-28.318,.279,4.971,4.978,graphite)
      B(19.163,rise+2.319,-28.394,.231,4.991,4.939,graphite)
      for(let i=0;i<5;i++)banner((i+1)%4,9.651-i*3.2,rise+1.825,-25.701,1.997,2.934)
      for(let t of S){
         const u=hall+t*2.327
         B(u,rise+2.299,-29.867,1.841,4.726,2.011,graphite)
         B(u-t*.932,rise+1.444,-28.822,.083,2.966,.073,red,neon)
         B(u,rise+1.49,-28.809,1.457,2.962,.133,black)
         banner(t>0?0:1,u,rise+1.453,-28.679,1.279,2.035)
      }
      B(hall,rise+3.814,-29.855,5.951,1.893,2.07,ink)
      mark(29,hall,rise+3.455,-28.729,3.31,.728)
      mark(0,hall,rise+4.312,-28.73,2.037,.496)
      for(let i=0;i<2;i++){
         const z=i?-21.495:-11.213
         B(11.959,rise+2.392,z,.927,4.983,.934,0x777583,metal)
         B(11.959,rise+.283,z,1.053,.574,1.061,black,metal)
         for(let t of S)B(11.959+.487*t,rise+3.091,z,.043,2.097,.119,blue,neon)
      }
   })
   phase(function cobaltCeiling(){
      for(let j=-1;j<=3;j++)for(let i=0;i<6;i++){
         const x=j*6.177,z=-4.565*(i+.612)
         if(x<z*slope-1.5||j===3)continue
         const w=(j===0||j<0&&i<4)?2.813:5.511
         const c=x+(j===0?1.408:0)
         if(c-.5*w<slope*(z+1.97)+.021||z-2.036< -30.657)continue
         B(c,rise+4.632,z,w,.254,3.911,graphite)
         for(let t of S){
            B(c,rise+4.479,z+1.914*t,w,.071,.064,blue,neon)
            B(c+(w*.5-.047)*t,rise+4.481,z,.056,.067,3.822,blue,neon)
            P(c+w*.281*t,rise+4.461,z,.133,.093,.133,white,lit)
         }
      }
      B(5.138,rise+3.147,-25.711,6.542,1.335,.239,black)
      mark(0,5.145,rise+3.377,-25.542,5.83,.941)
      for(let t of S){
         B(5.141,rise+3.12+t*.645,-25.557,6.684,.053,.099,red,neon)
         R(5.125+t*2.351,rise+3.81,-25.602,5.125+t*2.351,rise+4.668,-25.602,.039,slate)
      }
   })
   phase(function loungeFurniture(){
      G(1.689,rise,-8.743,0,()=>{
         for(let n=0;n<3;n++)G(0,0,(n-1)*4.313,0,()=>{
            B(0,.167,0,4.021,.403,2.806,ink)
            for(let i=-1;i<=1;i++)for(let j of S){
               I('seat',i*1.291,.385,.862*j,1.36,.946,.327,0x4b4654,soft,0,0,H)
               I('seat',i*1.291,.681,.227*j,1.359,.982,.427,0x3e384a,soft)
            }
            for(let t of S)B(1.89*t,.479,0,.282,.665,2.779,ink,soft)
         })
      })
      B(1.622,rise+.683,-2.534,4.361,1.738,.611,graphite)
      B(1.642,rise+1.641,-2.592,4.046,.223,.831,slate,metal)
      for(let i=0;i<11;i++){
         const x=-.159+i*.364
         F(x,rise+1.961,-2.603,.547,.874,.639,i%3?0x3b682f:0x588044)
         F(x+.041,rise+2.224,-2.521,.329,.872,.337,0x3a5632)
      }
      G(-1.469,rise,-15.687,H,()=>{
         B(0,.517,0,5.746,1.083,1.158,ink)
         B(0,1.07,0,5.932,.12,1.232,pewter,metal)
         B(0,2.368,-.184,5.241,2.333,.466,0x44272e)
         for(let i=0;i<20;i++){
            const x=(i-9.5)*.239
            for(let j=0;j<2;j++)I('bottle',x,1.577+j*.682,.272,.119,.423,.119,
               [teak,0x116655,red,bronze][(i+j)%4],metal)
         }
         B(0,1.945,.072,5.234,.074,.626,bronze,metal)
         B(0,3.091,.271,5.185,.601,.223,ink)
         mark(5,0,3.137,.398,2.125,.484)
      })
   })
}
function concessions(p){
   const {box:B,ball:F,item:I,mark,phase,G,fine}=p
   phase(function refreshments(){
      G(16.982,rise,-9.457,-H,()=>{
         B(0,.489,.124,15.538,1.031,.812,black,metal)
         B(0,1.067,.126,15.69,.128,.932,steel,metal)
         B(0,.864,.562,15.562,.047,.086,hot,neon)
         B(0,.121,.553,15.414,.129,.087,pewter,metal)
         B(0,3.792,-.114,15.788,1.397,.916,black,metal)
         B(0,4.463,.474,15.914,.061,.221,red,neon)
         B(0,3.035,.444,15.783,.089,.19,blue,neon)
         B(0,1.741,-2.133,15.468,3.534,.242,slate,metal)
         B(0,.592,-1.633,15.32,1.184,.922,black)
         for(let i=0;i<4;i++){
            const u=(i-1.5)*3.781
            mark(20+i,u,4.006,.356,3.589,.689)
            mark(24+i,u,3.412,.359,3.589,.411)
            for(let j of S)B(u+1.828*j,3.758,.374,.044,1.312,.027,red,neon)
         }
         for(let i=0;i<3;i++){
            const x=(i-1)*5.243
            B(x+.64,1.253,.081,.066,.486,.072,pewter,metal)
            B(x+.64,1.483,.112,.554,.369,.083,black)
            mark(9,x+.641,1.498,.162,.489,.313)
            for(let t of S){
               const u=x+t*1.631
               B(u,1.23,.181,.389,.192,.356,graphite,metal)
               B(u,1.322,.164,.372,.062,.357,steel,metal)
               for(let j=0;j<(fine?8:4);j++)
                  I('cup',u,1.412+j*.029,.167,.159,.226,.159,j%2?red:white)
            }
         }
         for(let i=0;i<4;i++){
            const u=(i-1.5)*3.782
            B(u,2.138,-1.849,3.032,1.692,.263,black,metal)
            B(u,2.848,-1.642,3.013,.281,.324,cream,lit)
            for(let s of S)B(u+s*1.407,2.116,-1.572,.096,1.599,.459,hot,metal)
            if(i===0||i===3){
               const r=p.k.rng(1931+i)
               for(let n=0;n<(fine?96:29);n++){
                  const x=u+(r()-.5)*2.362
                  F(x,1.418+r()*.329,-1.481+r()*.141,.159,.159,.17,n%2?cream:yellow,lit)
               }
               for(let j=-3;j<=3;j++)I('cup',u+j*.351,2.553,-1.456,.267,.354,.268,j%2?white:hot)
            }else for(let j=0;j<7;j++){
               const x=u+(j-3)*.369
               for(let n=0;n<3;n++){
                  const y=1.463+n*.412
                  I('bottle',x,y,-1.524,.127,.342,.127,[0x397358,teak,0x3f79ac,red][(j+n)%4],metal)
                  B(x,y-.031,-1.472,.11,.097,.054,white)
                  B(x,y-.195,-1.57,.368,.057,.323,steel,metal)
               }
            }
         }
         for(let i=0;i<7;i++){
            const x=(i-3)*1.628
            for(let j=0;j<6;j++)B(x+(j%3-1)*.234,.379+floor(j/3)*.192,.622,.199,.161,.093,
               [yellow,red,teak,blue,hot,white][(i+j)%6],plain,0,-.249)
         }
      })
   })
}
function rowSize(i){return i<10?20:i===14?19:16}
const arm=.89
for(let i=1;i<15;i++){
   const n=rowSize(i)
   for(let j=0;j<n;j++){
      const dx=(j+.5-n*.5)*arm
      if(abs(dx)<1.928&&i>=8&&i<=11||i===8&&abs(dx)<4.2)continue
      const group=floor((j+(i%2))/2)
      if(sin(7319.281*sin(i*394.473+group*71.259))<.871)continue
      crowd.push([hall+dx,row(i)+.023,PI,.901+.101*cos(i*1.473+j),tier(i)])
   }
}
function auditorium(p){
   const {k,box:B,pill:P,item:I,mark,G,phase,fine}=p
   const low=pit-stage,wallTop=low+11.764
   phase(function houseShell(){
      G(hall,0,0,0,()=>{
         B(0,(low+wallTop)*.5,frontZ-.438,23.911,11.864,.379,black)
         B(0,wallTop+.157,-44.922,23.899,.346,28.233,ink)
         for(let t of S){
            B(half*t,(low+wallTop)*.5,-44.897,.217,11.866,28.145,0x211c2a,carpet)
            B(t*6.73,rise+2.843,-entry,10.421,6.319,.212,black,carpet)
            B(t*1.521,rise+1.449,-entry,.169,2.907,.419,pewter,metal)
            for(let j=0;j<10;j++){
               const z=-57.45+j*2.726
               B(11.603*t,low+6.011,z,.181,11.743,2.598,0x261b27,carpet)
               B(11.479*t,wallTop-.834,z,.257,.573,.277,black,metal)
               B(11.319*t,wallTop-.766,z,.096,.074,.156,hot,lit)
               if(j%2){
                  I('box',11.283*t,low+7.361,z,.507,.839,.681,black,plain,0,0,0,t*.16)
                  I('cyl',10.992*t,low+7.292,z,.354,.062,.352,pewter,metal,0,0,0,H+t*.111)
               }
            }
            B(t*10.298,low+1.297,-58.414,1.744,2.718,.139,0x28131a)
            mark(17,t*10.316,low+2.974,-58.191,1.087,.429)
         }
         B(0,rise+4.583,-entry,3.24,3.328,.251,black)
         mark(17,0,rise+3.254,-entry-.158,1.011,.382,PI)
         B(0,rise+4.468,-entry-.181,2.612,.854,.456,graphite,metal)
         B(0,rise+4.468,-entry-.452,1.615,.342,.129,black)
         P(0,rise+4.461,-entry-.572,.163,.173,.163,ice,lit,0,-H)
         B(0,low+6.069,frontZ-.067,18.914,8.752,.314,0x0f0a0d)
         B(0,low+1.143,frontZ+.121,18.874,1.212,.534,0x1e1623,carpet)
         for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
            const x=i*3.371,z=-54.181+j*4.832
            P(x,wallTop-.113,z,.512,.245,.512,black,metal)
            P(x,wallTop-.261,z,.282,.069,.282,i%2?0xc99875:0x7c7275,lit)
         }
      })
      // One perspective-correct screen. The illustration is painted in
      // canvas memory only, then animated at playback time in the shader.
      const T=k.T
      const g=new T.PlaneGeometry(18.521,8.404)
      const m=projection(k)
      const mesh=new T.Mesh(g,m)
      mesh.name='Screen 17 · Island at Dusk'
      mesh.userData.koreaShop=675;mesh.matrixAutoUpdate=false
      mesh.matrix.copy(k.frame()).multiply(new T.Matrix4().makeTranslation(hall,low+6.068,frontZ+.123))
      k.parent.add(mesh)
   })
   phase(function houseFloors(){
      const depth=(row(0)-.6255)-(frontZ-.228)
      B(hall,low-.153,frontZ-.228+depth*.5,23.462,.306,depth,0x292430,carpet)
      const a=row(14)+.6255,b=-entry+.018
      B(hall,rise-.153,(a+b)*.5,23.437,.306,b-a,0x2e2328,carpet)
      B(hall,tier(9)-stage-.153,(row(9)+row(10))*.5,23.469,.306,2.795,0x2b2432,carpet)
      for(let i=0;i<15;i++){
         const z=row(i),y=tier(i)-stage,w=i>=10&&i<14?7.77:9.391
         const riser=tier(i)-tier(i-1)
         B(hall,y-.387,z,w*2,.774,1.253,0x352732,carpet)
         for(let t of S){
            const depth=half-w-.02,u=hall+t*(w+depth*.5)
            const count=i===10?4:2,pitch=1.251/count
            for(let j=0;j<count;j++){
               const top=y-(count-1-j)*riser/count,v=z-.6255+(j+.5)*pitch
               B(u,top-.156,v,depth,.312,pitch-.001,0x342837,carpet)
               B(u,top-.001,v-pitch*.474,depth-.023,.016,.027,0x967563,lit)
               B(hall+t*(w+.39),top-.091,v-pitch*.506,.311,.034,.044,cream,lit)
            }
            B(hall+t*11.369,y+.138,z,.174,.634,1.292,velour)
            B(hall+t*11.36,y+.457,z,.249,.091,1.326,rose,soft)
            if(!(i%3))mark(17,hall+t*11.427,y+1.813,z,.552,.217,t>0?-H:H)
         }
      }
      for(let t of S){
         const x=hall+t*11.099
         for(let [a,b] of [[0,4],[5,9],[10,14]]){
            const y=tier(a)-stage+.829,h=tier(b)-stage+.829
            const u=row(a)-.253,v=row(b)+.253
            p.rod(x,y,u,x,h,v,.048,teak,metal)
            p.rod(x,y-.791,u,x,y,u,.041,pewter,metal)
            p.rod(x,h-.812,v,x,h,v,.041,pewter,metal)
         }
      }
   })
   for(let i=0;i<=15;i++)phase(function redVelvet(){
      const ada=i===15,n=ada?companion.length:rowSize(i),z=ada?accessible:row(i),y=tier(ada?9:i)-stage
      for(let j=0;j<n;j++){
         const x=hall+(ada?companion[j]:(j+.5-n*.5)*arm)
         const pigment=[0xbb4135,0xaa322b,0xb43b29,0xc3442c,0xb03223][(i*3+j*7)%5]
         I('seat',x,y+.902,z+.249,.876,1.068,.291,pigment,upholstery,0,PI,.112)
         I('seat',x,y+.476,z-.116,.798,.831,.311,rose,upholstery,0,0,-H)
         if(fine)I('seat',x,y+1.248,z+.039,.763,.309,.193,pigment,upholstery,0,PI,.143)
         else B(x,y+1.245,z+.084,.664,.246,.142,pigment,upholstery)
         B(x,y+.216,z,.581,.376,.613,graphite,plain)
      }
      for(let j=0;j<=(ada?2*n-1:n);j++){
         const x=hall+(ada?companion[floor(j/2)]+(j%2?1:-1)*.429:(j-n*.5)*arm)
         if(ada&&j%2&&abs(companion[floor(j/2)+1]-companion[floor(j/2)])<1.21)continue
         B(x,y+.446,z-.096,.157,.561,.751,black,plain)
         B(x,y+.748,z-.168,.196,.084,.739,graphite,soft)
         if(fine){
            P(x,y+.787,z-.391,.153,.051,.153,pewter)
            P(x,y+.818,z-.391,.128,.017,.128,black)
         }
      }
   })
}
// Original piano miniature, three eight-bar movements in 4/4 at 80 bpm.
// Projection and piano share the simulation clock, including pause/resume.
const source=to(hall,frontZ),speaker={x:source[0],z:source[1],y:pit+5.346,aisle:false}
function voice(eye){
   if(!eye||eye.y<pit+.19||eye.y>pit+11.64||eye.x<71||eye.x>98||eye.z< -1608||eye.z> -1572)return null
   const [x,z]=from(eye.x,eye.z)
   if(z<frontZ||z> -28.743||abs(x-hall)>half)return null
   if(z> -entry&&abs(x-hall)>1.538)return null
   speaker.aisle=z> -entry
   return speaker
}
function score(){
   const schedule=[]
   const add=(at,key,dur,level)=>{
      const index=min(13,max(0,round((key-36)/4)))
      schedule.push({at:at*.75,index,dur:dur*.75,level,pitch:2**((key-36-index*4)/12)})
   }
   const chords=[[38,57,62,65],[41,60,64,69],[43,58,62,67],[45,60,64,67],
      [46,57,62,65],[48,55,62,67],[41,57,64,69],[45,55,61,64]]
   const line=[[74,76,77,81],[79,77,76,72],[74,70,69,67],[72,76,79,77],
      [77,81,82,81],[79,74,76,72],[69,74,79,77],[76,73,69,64]]
   for(let bar=0;bar<24;bar++){
      const i=bar%8,m=floor(bar/8),at=bar*4
      const [bass,a,b,c]=bar===23?chords[0]:chords[i]
      const gain=m===1?.277:m===0?.216:.238
      add(at,bass,3.29,gain*.917)
      if(bar===23){
         for(let [j,key] of [50,57,62,65,76].entries())add(at+j*.112,key,2.76-j*.112,gain*.812)
         continue
      }
      const arpeggio=m===1?[a,b,c,b+12,c,b,a,b]:[a,b,c,b]
      for(let j=0;j<arpeggio.length;j++)
         add(at+(m===1?.5:1)*j+.034,arpeggio[j],m===1?.576:1.123,gain*(j%2?.55:.709))
      if(m===0&&i<2)continue
      const motif=m===2?line[(i+4)%8]:line[i]
      for(let j=0;j<4;j++){
         if((m===0||m===2)&&j===2)continue
         const phase=[.009,1.471,2.018,3.113][j]
         add(at+phase,motif[j],j===0?1.38:j===1&&m!==1?1.474:.701,gain*(1.131-j*.097))
      }
   }
   return schedule.sort((a,b)=>a.at-b.at)
}
function attach(ctx,out){
   let piano
   const bus=window.CityRecitals.room(ctx,out,score(),cycle,
      n=>({buffer:piano,offset:n.index*3.75,extent:3.729,rate:n.pitch}),1.139)
   const stats=bus.stats
   const silence=()=>{stats.active=false;bus.silence()}
   if(!window.CityAssets?.missing?.includes('data/piano.ogg'))fetch('data/piano.ogg').then(res=>{
      if(!res.ok)throw Error('Piano bank '+res.status)
      return res.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).then(b=>{
      if(b.duration<52.46)throw Error('Short piano bank')
      piano=b;stats.loaded=true
   }).catch(e=>{stats.error=e.message})
   function update(eye,yaw,time,now){
      const v=voice(eye)
      if(!v||!Number.isFinite(time)||!Number.isFinite(now)){silence();return}
      stats.active=true;stats.phase=time%cycle;stats.bar=floor(stats.phase/3)+1
      const x=v.x-eye.x,z=v.z-eye.z,d=hypot(x,z,eye.y-v.y)
      const pan=.458*(x*cos(yaw)+z*sin(yaw))/hypot(d,3)
      bus.update(time,now,pan,v.aisle?30.2:d*.373,35)
   }
   return {stats,update,silence}
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(X,stage,Z,A,()=>{
      const p=layer(k,671,'Union Square South',true,!!lod)
      base(p);metronome(p);towerSkin(p);marqueeFace(p)
      p.phase(p.deliver)
      if(lod)return
      const a=layer(k,672,'Regal · tickets',false)
      const u=layer(k,673,'Regal · mezzanine',false)
      const r=layer(k,674,'Regal · escalators',false)
      const c=layer(k,675,'Regal · Screen 17',false)
      lower(a);a.phase(a.deliver)
      escalator(r);r.phase(r.deliver)
      foyer(u);concessions(u);u.phase(u.deliver)
      auditorium(c);c.phase(c.deliver)
   })
}
function prepareView(group,eye,site){
   if(group.userData.clock!==clockTime.value){clock();group.userData.clock=clockTime.value}
   const [x,z]=site.toLocal(eye.x,eye.z)
   const hallView=x>3.41&&x<27.82&&z< -31.403&&z> -58.917&&eye.y>pit&&eye.y<pit+11.633
   const upstairs=z> -31.443&&z<0&&x>z*slope&&x<19.68&&eye.y>lounge-.733&&eye.y<lounge+4.987
   const screen=hallView||upstairs||z< -15&&abs(x-hall)<8&&eye.y>lounge-2.261&&eye.y<lounge+4.837
   const bits=(hallView?1:0)+(screen?2:0)+(upstairs?4:0)
   if(group.userData.cinema===bits)return
   group.userData.cinema=bits
   for(let m of group.children){
      const id=m.userData.koreaShop
      if(id===675)m.visible=screen
      if(id===672||id===674)m.visible=!hallView
   }
}
window.RegalCinema={active:true,people,crowd,seat:guest,voice,attach,skyline,clock,drive,start,run,stage,lounge,gateZ,hall}
const city=window.Landmarks||={}
city.regalCinema={label:'Regal Union Square',bins:['1009217','1087083'],ignoreBins:['1009217','1087083'],
   lon:-73.99078752489267,lat:40.734016760800905,north:29.306667202012637,w:154,depth:127,h:99,
   absoluteY:true,phased:true,phaseMid:true,survey:true,nearRange:71,midRange:513,init,walk,block,build,prepareView}
})()
