// East River crossing. Engineering station s increases toward Brooklyn.
// The origin is near City Hall. Local z = 917 - s, metres throughout.
;(()=>{
 'use strict'
 const ft=.3048,A=798.4,B=A+1595.5*ft,C=(A+B)/2,L=A-930*ft,R=B+930*ft
 const start=9,finish=1833,half=(B-A)/2,base=37.68,rise=4.52
 const sides=[-1,1],max=Math.max,min=Math.min,abs=Math.abs,PI=Math.PI
 const sat=x=>min(1,max(0,x)),lerp=(x,y,t)=>x+(y-x)*t
 function interp(a,t){
   for(let i=1;i<a.length;i++)if(t<=a[i][0])return lerp(a[i-1][1],a[i][1],sat((t-a[i-1][0])/(a[i][0]-a[i-1][0])))
   return a.at(-1)[1]
 }
 // Fit the flat city datum at the approaches. Keep the navigation clearance
 // and sag across the river even though City Hall is lower in this scene.
 // The Brooklyn terrain is the higher TIN in the horizon archive, not
 // the flat Manhattan ground tile. Match the nearest Brooklyn support
 // above that relief and ease the last nineteen metres onto the landing.
 const landing=1814,landingY=19.56-59*4.74/78
 const profile=[[42,.053],[180,7.65],[352,18.66],[L,27.55],[A,base],[B,base],[R,27.55],[1640,25.1],[1755,19.56],[landing,landingY],[finish,15.381]]
 let approach=0
 function init(k,b){
   window.BrooklynApproach?.plazaWalls?.(b.members)
   approach=k.height?.(b.x+Math.sin(b.ry)*902,b.z+Math.cos(b.ry)*902)||0
 }
 function profileY(s){return s>=A&&s<=B?base+rise*(1-((s-C)/half)**2):interp(profile,s)+approach*sat((L-s)/(L-42))}
 function road(s){return window.BrooklynApproach?.grade?.(s,profileY(s))??profileY(s)}
 const dist=s=>min(abs(s-A),abs(s-B))
 function floor(s){
   const entry=sat((s-start)/132),exit=sat((finish-s)/119)
   if(s<42)return approach+.086+(s-start)*(.053+3.55*.25-.086)/33
   const jump=1.68*sat((83-dist(s))/50)
   return profileY(s)+3.55*min(entry,exit)+jump
 }
 function width(s){
   const d=dist(s)
   if(d<34)return lerp(6.55,1.91,sat((d-21)/13))
   if(d<89)return 1.91
   if(d<129)return lerp(1.91,2.34,(d-89)/40)
   if(s<=L-28||s>=R+26)return 2.53+.12*sat((70-s)/28)
   if(s<L-12)return lerp(2.53,1.74,(s-L+28)/16)
   if(s>R+12)return lerp(1.74,2.53,(s-R-12)/14)
   const near=min(abs(s-L),abs(s-R),abs(s-C))
   return lerp(1.74,2.34,sat((near-12)/26))
 }
 // Short benches on the harbour side of the wooden walk. The seat backs
 // face the south rail. Their footprint is shared by model and player.
 const benchRows=[631.912,662.298,917.447,944.979,1131.663,1159.411,1410.576,1443.995]
 function onBench(x,s){
   if(x<1.436||x>2.418||s<626||s>1446)return false
   for(let p of benchRows)if(abs(s-p)<1.238&&x>width(p)-.772&&x<width(p)+.039)return true
   return false
 }
 function walk(x,z,eye){
   const s=917-z
   if(!(s>=start&&s<=finish&&abs(x)<=width(s)-.145))return x< -3.137?(window.BrooklynApproach?.cycleWalk?.(x,s,eye)??null):null
   // The promenade fans into two passages at the centre pier.
   if(abs(x)<2.963&&(dist(s)<4.754||abs(x)<2.42&&dist(s)<5.814||abs(x)<1.446&&dist(s)<6.124))return null
   if(onBench(x,s))return null
   const h=floor(s)
   if(s<start+.38&&abs(abs(x)-2.18)<.35)return null
   return Number.isFinite(eye)&&h>eye-1.02?null:h
 }
 const materials=new WeakMap(),distant=new WeakMap()
 function palette(k,far){
   const T=k.T,key=k.shared||k
   // A distant silhouette shouldn't initialise all the close-up maps.
   if(far){
     if(!distant.has(key))distant.set(key,{
       steel:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73}),
       stone:new T.MeshStandardMaterial({color:0xa69e92,side:T.DoubleSide,roughness:.91}),
       flag:0x88504c,wood:0x938b7f,concrete:0xaaa69e
     })
     return distant.get(key)
   }
   if(materials.has(key))return materials.get(key)
   const rand=k.rng(18830524)
   const m={},M=options=>new T.MeshStandardMaterial({side:T.DoubleSide,...options})
   function map(w,h,draw,rx=1,ry=1){
     if(typeof document==='undefined')return null
     const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
     k.phases(function bridgePaint(){
       draw(canvas.getContext('2d',{willReadFrequently:true}),w,h)
     })
     const t=new T.CanvasTexture(canvas)
     t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)
     t.anisotropy=k.eco?2:6;t.colorSpace=T.SRGBColorSpace
     return t
   }
   // Bedding courses with dragged joints and rain streaks. At deck height
   // the granite courses carry a mixture of warm, silver and ochre blocks.
   const stone=map(1024,512,(c,w,h)=>{
     c.fillStyle='#63584e';c.fillRect(0,0,w,h)
     for(let y=0;y<h;y+=64){
       const off=-Math.floor(rand()*173)
       for(let x=off;x<w;){
         const W=121+Math.floor(rand()*114),v=151+Math.floor(rand()*42),warm=rand()*15-.5
         for(let i=-1;i<=1;i++){
           const X=x+i*w
           c.fillStyle='rgb('+(v+warm+4)+','+v+','+(v-warm-6)+')'
           c.fillRect(X+1.2,y+1.34,W-2.4,61.3)
           // Recessed beds and sawn shoulders bordering rock-faced ashlar.
           c.fillStyle='#fff7db7d';c.fillRect(X+1,y+1,W-2,3);c.fillRect(X+1,y+1,3,61)
           c.fillStyle='#40322760';c.fillRect(X+2,y+59,W-3,4);c.fillRect(X+W-4,y+3,3,57)
           c.fillStyle='#55433330';c.fillRect(X+7,y+6,W-14,3)
           c.fillStyle='#fff2d429';c.fillRect(X+7,y+53,W-14,4)
         }
         x+=W
       }
     }
     for(let j=0;j<3100;j++){
       c.fillStyle=j%4?'#4b3c2d09':'#f7e8d40e'
       c.fillRect(rand()*w,rand()*h,rand()*7,rand()*60)
     }
   },1/9.6,1/4.8)
   const wood=map(1024,512,(c,w,h)=>{
     c.fillStyle='#352e29';c.fillRect(0,0,w,h)
     for(let y=0;y<h;y+=32)k.phases(function plank(){
       const grey=rand()*26,stain=rand()*10
       c.fillStyle='rgb('+(109+grey)+','+(91+grey+stain*.45)+','+(74+grey+stain)+')'
       c.fillRect(0,y+1,w,30)
       c.fillStyle='#ffedcb76';c.fillRect(0,y+1,w,1.6)
       c.fillStyle='#20170f66';c.fillRect(0,y+29.5,w,1.5)
       // Timber grain bows around occasional knots. Keep coarse and fine
       // streaks within the plank and give the bolt heads a dark socket.
       const knot=rand()*1180-160,ky=9+rand()*15
       c.save();c.beginPath();c.rect(0,y+1,w,29);c.clip()
       for(let j=0;j<149;j++){
         const a=rand()*1300-253,b=rand()*34-1,n=rand()*16+3
         c.strokeStyle=rand()<.57?'#39291e35':'#fff7df3a'
         c.lineWidth=.39+rand()*1.23;c.beginPath()
         for(let i=0;i<n;i++){
           const X=a+i*18,K=(X-knot)*.026,D=(b-ky)*.1
           c.lineTo(X,y+b+.32*rand()+.52*Math.sin(i*.77+j)+D*9*Math.exp(-K*K-D*D))
         }
         c.stroke()
       }
       for(let a=2;a<=7;a++){
         c.strokeStyle='#51392648';c.beginPath();c.ellipse(knot,y+ky,a*2.36,a*.68,0,0,PI*2);c.stroke()
       }
       c.restore()
     })
   },1/6.1,1/2.032)
   const concrete=map(512,512,(c,w,h)=>{
     c.fillStyle='#afa99d';c.fillRect(0,0,w,h)
     for(let i=0;i<4;i++){
       const x=i%2*256,y=(i>>1)*256
       c.fillStyle=['#ede9d912','#ffe9d911','#251b1506','#2718100c'][i]
       c.fillRect(x,y,256,256)
       c.fillStyle='#564e4488'
       c.fillRect(x,y,256,1.5);c.fillRect(x,y,1.5,256)
       c.fillStyle='#e3dfd86b'
       c.fillRect(x,y+1.6,256,1.5);c.fillRect(x+1.6,y,1.5,256)
       c.strokeStyle='#4d483f5a'
       c.lineWidth=.92;c.beginPath();c.moveTo(x,y+4)
       for(let j=0;j<11;j++)c.lineTo(x+j*4,y+7+j*2+rand()*7)
       c.stroke()
     }
     for(let n=0;n<11000;n+=2200)k.phases(function aggregate(){
       for(let j=n;j<n+2200;j++){
         c.fillStyle=j%4?'#54473510':'#f5e9d71f'
         c.fillRect(rand()*w,rand()*h,rand()*3.4,rand()*5)
       }
     })
   },1/5.06,1/5.06)
   function balustrade(diagonal){
     return map(diagonal?576:384,diagonal?288:192,(c,w,h)=>{
       if(diagonal){
         // Fine expanded guard behind the much heavier crossed straps.
         c.scale(1.5,1.5)
         w=384;h=192
         c.lineWidth=1.11;c.strokeStyle='#594238db'
         for(const j of sides)for(let x=-192;x<w+192;x+=12){
           c.beginPath();c.moveTo(x,0);c.lineTo(x+j*192,h);c.stroke()
         }
       }
       for(const d of diagonal?sides:[0]){
         for(let x=-192;x<=w+192;x+=diagonal?48:24){
           for(const [width,color,off] of [[diagonal?5.91:5.1,'#553d30',0],[diagonal?4.4:3.5,'#b08f71',0],[1.47,'#e5c6ab',-1.2]]){
             c.strokeStyle=color;c.lineWidth=width;c.beginPath()
             c.moveTo(x+off,0);c.lineTo(x+off+d*144,h);c.stroke()
           }
         }
       }
       for(let i=0;i<4;i++){
         c.fillStyle=['#674e3f','#e4c1a8','#a4886f','#443531'][i]
         c.fillRect(0,i*2,w,2);c.fillRect(0,h-8+i*2,w,2)
       }
       if(diagonal)for(let y=0;y<h;y+=32)for(let x=y%64?24:0;x<w;x+=48){
         c.fillStyle='#58443a';c.fillRect(x-3,y-2,7,6)
         c.fillStyle='#d9bda4';c.fillRect(x-2,y-2,4,4)
         c.fillStyle='#9f7e66';c.fillRect(x-1,y-.2,3,2)
       }
     },1/2.44,1)
   }
   const rail=balustrade(true),uprights=balustrade(false)
   const rivets=map(256,96,(c,w,h)=>{
     c.fillStyle='#af8e79';c.fillRect(0,0,w,h)
     for(let j=0;j<36;j++){
       c.fillStyle=j%2?'#42261d19':'#f4ddca14';c.fillRect(0,h*rand(),w,1+3*rand())
     }
     c.fillStyle='#45312592';c.fillRect(0,0,w,2);c.fillRect(0,h-3,w,3)
     c.fillStyle='#fff3d980';c.fillRect(0,3,w,2);c.fillRect(0,h-4,w,1)
     for(let y of [12,84])for(let x=16;x<256;x+=32){
       for(let [color,r,d] of [['#51372b9c',7.8,2],['#654a3d',6.36,.6],['#eed4ba',5.85,-.45],['#b6947b',4.6,1]]){
         c.fillStyle=color;c.beginPath();c.arc(x,y+d,r,0,2*PI);c.fill()
       }
     }
   },1/1.14,1)
   // Six helical bundles of finer wires. Their circumferential coordinate
   // wraps once on each suspension rod, independent of its inclination.
   const strands=map(144,144,(c,w,h)=>{
     c.fillStyle='#584338';c.fillRect(0,0,w,h)
     for(let x=0;x<2*w+18;x+=24){
       for(const [u,d,col]of [[0,21,'#7f6352'],[-1,16,'#a98972'],[-3,9,'#c8a990'],[-5,3,'#e2c8ac']]){
         c.lineWidth=d;c.strokeStyle=col;c.beginPath()
         c.moveTo(x+u,0);c.lineTo(x+u-w,h);c.stroke()
       }
       for(let i=-7;i<=8;i+=4){
         c.lineWidth=.94;c.strokeStyle='#40312b99';c.beginPath()
         c.moveTo(x+i,0);c.lineTo(x+i-w,h);c.stroke()
       }
     }
   })
   const net=map(256,256,(c,w,h)=>{
     // A fine, square safety net on the inside fan. Keep the alpha
     // integrated through mip levels as the wires recede to subpixels.
     for(let i=0;i<=w;i+=64){
       c.fillStyle='#4e3a30';c.fillRect(i-.81,0,1.62,h)
       c.fillRect(0,i-.81,w,1.62)
       c.fillStyle='#b2947a';c.fillRect(i-.77,0,.55,h);c.fillRect(0,i-.77,w,.55)
       for(let j=0;j<=h;j+=64){
         c.fillStyle='#342c25';c.fillRect(i-2,j-2,4,4)
         c.fillStyle='#d1b092';c.fillRect(i-2,j-2,2,1.8)
       }
     }
   },1/1.38,1/1.38)
   const mesh=map(128,128,(c,w,h)=>{
     for(let d of sides)for(let x=-128;x<=256;x+=12.8){
       c.strokeStyle='#876f60';c.lineWidth=2.6;c.beginPath()
       c.moveTo(x,0);c.lineTo(x+128*d,h);c.stroke()
     }
   },1/.557,1/.557)
   const flag=map(304,160,(c,w,h)=>{
     for(let j=0;j<13;j++){c.fillStyle=j%2?'#f4f1e7':'#ad1b31';c.fillRect(0,j*h/13,w,h/13+1)}
     c.fillStyle='#283958';c.fillRect(0,0,122,86)
     c.fillStyle='#fff'
     for(let r=0;r<9;r++)for(let j=0;j<6-r%2;j++){
       c.beginPath();c.arc((j+.54+.5*(r%2))*20,5+r*9.4,2.8,0,2*PI);c.fill()
     }
   })
   // One chased metal sheet for the tower memorials and sloped reading
   // rails. The trustees are set in an abbreviated alphabetical roll.
   const plaque=map(1152,1088,(c,w,h)=>{
     const shade=c.createLinearGradient(0,0,0,h)
     shade.addColorStop(0,'#4e453e');shade.addColorStop(.43,'#5c5042')
     shade.addColorStop(.452,'#706050');shade.addColorStop(.704,'#665749')
     shade.addColorStop(.732,'#3d5754');shade.addColorStop(1,'#48655e')
     c.fillStyle=shade;c.fillRect(0,0,w,h)
     // Mottling and broad leaching runs. Hairline pitting is added in the
     // material, independently of the resolution of the script.
     for(let n=0;n<144;n+=48)k.phases(function patina(){
       for(let i=n;i<n+48;i++){
         c.fillStyle=i%4?'#70b3a30a':'#3b1c0811'
         c.beginPath();c.ellipse(rand()*w,rand()*h,2+rand()*36,7+rand()*67,0,0,2*PI);c.fill()
       }
     })
     const erode=k.rng(39043)
     for(let i=0;i<578;i++){
        c.fillStyle=i%3?'#1515180b':'#fff7ca0b'
        c.fillRect(erode()*w,erode()*h,erode()*2+.34,erode()*113)
     }
     k.phases(function inscription(){
       function relief(draw,soft=false){
         const colors=soft?[[1.4,'#171b18'],[-1.18,'#dac6a4'],[0,'#94826c']]:
           [[2.2,'#181d1c'],[-.85,'#e6c8a0'],[0,'#beab90']]
         for(const [offset,tint] of colors){
           c.save();c.translate(0,offset);c.fillStyle=c.strokeStyle=tint;draw();c.restore()
         }
       }
       function type(x,y,size,str,width=680){
          c.font='bold '+size+'px Arial'
          c.save();c.translate(x,y)
          c.scale(Math.min(1,width/Math.max(1,c.measureText(str).width)),1)
          c.fillText(str,0,0);c.restore()
       }
       function elevated(u,v,W,H,fn){
          c.save();c.translate(u,v);c.textAlign='center'
          relief(()=>{
             c.lineWidth=2.2;c.strokeRect(6,6,W-12,H-12)
             fn(W*.5,H)
          },true)
          c.restore()
       }
       k.phases(function trustees(){
          const row=[
           'AGNEW     ASPINWALL     BARNES     BRINKERHOFF     BURRELL     BUSH',
           'CAMPBELL     CANDA     CARROLL     CLARKE     CLAUSEN     COOPER',
           'DAVIS     EDSON     ELY     GRACE     GREEN     HALL     HASWELL',
           'HEWITT     HITCHCOCK     HOWELL     HUMPHREYS     HUNTER     KELLY',
           'KINSELLA     LEARY     LEONARD     MACDONALD     MACLAY     MARSHALL',
           'McCUE     McLEAN     MOONEY     MOTLEY     NEWTON     POWELL     RILEY',
           'ROOSEVELT     SCHROEDER     SEMLER     SLOCUM     SMITH     STEINMETZ',
           'STRANAHAN     SWAN     TAYLOR     THURBER     TURNURE     UHL',
           'VAN ANDEN     VAN SCHAICK     WICKHAM     WITTE'
          ]
          elevated(0,0,704,484,x=>{
             type(x,48,24,'ERECTED BY THE CITIES OF NEW YORK AND BROOKLYN',634)
             type(x,73,19,'MDCCCLXIX  –  MDCCCLXXXIII')
             c.fillRect(x-50,86,100,1.8)
             type(x,111,19,'T R U S T E E S')
             type(x,138,17,'HENRY C. MURPHY   ·   PRESIDENT')
             type(x,159,17,'WILLIAM C. KINGSLEY   ·   VICE PRESIDENT')
             for(let i=0;i<row.length;i++)type(x,183+16.2*i,13.7,row[i],592)
             type(x,339,13.4,'JOHN H. PRENTICE   ·   TREASURER                  ORESTES P. QUINTARD   ·   SECRETARY',604)
             type(x,367,18,'E N G I N E E R S')
             type(x,390,18,'JOHN A. ROEBLING     † 1869')
             type(x,413,18,'WASHINGTON A. ROEBLING')
             type(x,434,13.8,'CHARLES C. MARTIN    ·    WILLIAM H. PAINE    ·    FRANCIS COLLINGWOOD',585)
             type(x,454,13.8,'GEORGE W. McNULTY    ·    SAMUEL R. PROBASCO    ·    WILHELM HILDENBRAND',588)
          })
       },function reconstruction(){
          elevated(0,496,512,278,x=>{
             type(x,32,15,'C I T Y   O F   N E W   Y O R K')
             type(x,53,12.1,'ROBERT F. WAGNER    ·    MAYOR')
             type(x,80,12.4,'HULAN E. JACK                             JOHN CASHMORE')
             type(x,97,9.9,'MANHATTAN                                      BROOKLYN')
             c.fillRect(x-36,107,72,1.6)
             type(x,138,21.9,'BROOKLYN   BRIDGE   RECONSTRUCTION',462)
             type(x,159,14.3,'1 9 5 4')
             type(x,189,16,'DEPARTMENT OF PUBLIC WORKS')
             type(x,209,11.7,'FREDERICK H. ZURMUHLEN    ·    COMMISSIONER')
             type(x,233,12,'J. FRANK JOHNSON, P.E.                  D. B. STEINMAN, P.E.')
             type(x,255,11.8,'KLEVENS CORPORATION')
          })
       },function emily(){
          elevated(712,0,432,350,x=>{
             c.lineWidth=1.62
             c.beginPath();c.moveTo(61,58);c.lineTo(218,18);c.lineTo(251,18)
             c.lineTo(331,63);c.moveTo(63,71);c.lineTo(223,43);c.lineTo(346,79)
             c.moveTo(218,18);c.lineTo(218,79);c.moveTo(251,18);c.lineTo(251,78)
             for(let i=0;i<9;i++){
                c.moveTo(67+i*16,57-i*4.07);c.lineTo(67+i*16,69-i*2.58)
             }
             c.stroke()
             type(x,101,15,'THE BUILDERS OF THE BRIDGE')
             type(x,139,21,'EMILY WARREN ROEBLING',388)
             type(x,158,15,'1843 – 1903')
             type(x,184,12,'SHE CARRIED THE WORK FROM DRAWING TO DECK',378)
             type(x,203,12,'WHEN ILLNESS KEPT HER HUSBAND FROM THE SITE.',378)
             type(x,233,17,'WASHINGTON A. ROEBLING')
             type(x,253,14,'1837 – 1926')
             type(x,281,17,'JOHN A. ROEBLING')
             type(x,301,14,'1806 – 1869')
             type(x,329,11,'BROOKLYN ENGINEERS CLUB')
          })
       },function notices(){
          elevated(520,497,287,223,x=>{
             type(x,47,18,'BROOKLYN BRIDGE')
             type(x,92,16,'NATIONAL HISTORIC')
             type(x,114,16,'LANDMARK')
             type(x,156,11.9,'UNITED STATES DEPARTMENT',259)
             type(x,172,11.9,'OF THE INTERIOR')
             type(x,201,16,'1964')
          })
          elevated(815,497,329,253,x=>{
             type(x,51,18,'THE BROOKLYN BRIDGE')
             type(x,73,17,'1867 – 1883')
             type(x,114,11,'STEEL CABLES CROSS THE EAST RIVER.')
             type(x,132,11,'AT EITHER END THEIR LOAD PASSES')
             type(x,150,11,'THROUGH GREAT GRANITE ANCHORAGES.')
             type(x,191,11.2,'NEW YORK LANDMARKS')
             type(x,210,11.2,'PRESERVATION FOUNDATION')
             type(x,232,12,'1991')
          })
          elevated(712,358,301,126,x=>{
             type(x,40,15,'NATIONAL HISTORIC')
             type(x,61,15,'CIVIL ENGINEERING LANDMARK',275)
             type(x,100,12,'BROOKLYN BRIDGE')
          })
       })
       function elevation(x,y,W,H){
         c.save();c.translate(x,y);c.scale(W/300,H/88)
         c.fillRect(0,66,300,4)
         for(let a of [65,235]){
           c.fillRect(a-6,6,12,81);c.fillRect(a-7,4,14,3)
           c.fillRect(a-.8,-3,1.6,9)
         }
         c.lineWidth=2;c.beginPath();c.moveTo(0,54);c.lineTo(65,5)
         c.quadraticCurveTo(150,107,235,5);c.lineTo(300,54);c.stroke()
         for(let a=72;a<235;a+=6){
           const y=58-52*((a-150)/85)**2
           c.fillRect(a,y-2,1.2,69-y)
         }
         c.restore()
       }
       for(let i=0;i<2;i++)k.phases(function bridgeHistory(){
         c.save();c.translate(0,784+144*i)
         relief(()=>{
           c.lineWidth=2;c.strokeRect(6,6,1012,132)
           c.font='bold 24px Georgia'
           c.fillText(i?'A CITY ACROSS THE WATER':'A SPAN OF STEEL WIRE',29,48)
           c.font='17px Georgia'
           c.fillText(i?'Manhattan and Brooklyn were separate cities when the':'Four cables carry the deck between the granite towers.',29,85)
           c.fillText(i?'bridge opened to traffic on May 24, 1883.':'The central span measures 1,595 feet and six inches.',29,111)
           if(i){
             // A low relief of the landward skyline, including the taper,
             // mast and setbacks of the Financial District towers.
             c.fillRect(522,122,470,3)
             for(let j=0;j<43;j++){
               const H=9+Math.abs(Math.sin(j*137.78))*(j<8||j>36?23:49)
               c.fillRect(522+j*10.7,124-H,11,H)
               if(j%3===0)c.fillRect(525+j*10.7,118-H,5,8)
             }
             for(let [x,h,w] of [[607,55,28],[651,78,22],[718,69,24],[753,82,19],[795,63,22],[887,48,28],[931,54,23]]){
               c.fillRect(x,124-h,w,h)
               c.fillRect(x+3,120-h,w-6,7)
               c.fillRect(x+7,115-h,w-14,6)
               c.fillRect(x+w/2,108-h,1.5,7)
             }
             c.beginPath();c.moveTo(817,123);c.lineTo(823,37)
             c.lineTo(843,37);c.lineTo(849,123);c.fill()
             c.fillRect(832,15,2,24)
             c.lineWidth=5;c.beginPath();c.moveTo(608,103)
             c.quadraticCurveTo(641,41,679,110);c.stroke()
           }else elevation(534,23,451,100)
         })
         c.restore()
       })
     })
   })
   const signs=map(512,512,(c,w,h)=>{
     c.textAlign='center'
     const captions=[['Brooklyn Bridge','PEDESTRIAN PROMENADE'],['Manhattan','Centre St     •     Park Row'],['Brooklyn','Brooklyn Bridge'],['City Hall','Manhattan']]
     for(let i=0;i<4;i++){
       const y=i*128
       c.fillStyle=i===0||i===3?'#253434':'#075b4d';c.fillRect(0,y,w,128)
       c.strokeStyle='#e4e2d3';c.lineWidth=3;c.strokeRect(6,y+6,w-12,116)
       c.fillStyle='#f2f2eb';c.font='bold 53px Arial';c.fillText(captions[i][0],w*.5,y+62)
       c.font='bold 27px Arial';c.fillText(captions[i][1],w*.5,y+102)
     }
   })
   // Shared four-quadrant stencils for the Centre Street cycle junction.
   // The orientation is defined on the deck, so paint follows the curve.
   const paint=map(512,512,(c,w,h)=>{
     function line(p,width=8,fill=false){
       c.lineWidth=width;c.beginPath()
       p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
       if(fill)c.fill();else c.stroke()
     }
     function circle(x,y,r,fill=false){
       c.beginPath();c.arc(x,y,r,0,PI*2);if(fill)c.fill();else c.stroke()
     }
     c.fillStyle=c.strokeStyle='#e6e3d7';c.lineCap=c.lineJoin='round'
     line([[128,12],[65,73],[104,73],[104,110],[152,110],[152,73],[191,73]],1,true)
     c.lineWidth=9
     for(let x of [58,198])circle(x,193,37)
     line([[58,193],[99,151],[119,193],[58,193],[100,151],[172,151],[119,193]])
     line([[198,193],[163,128],[144,128]])
     line([[79,132],[105,132]]);line([[89,132],[99,151]])
     c.save();c.translate(256,0)
     for(let x of [47,128,209])line([[x-29,83],[x+29,83],[x,18]],1,true)
     c.font='bold 54px Arial';c.textAlign='center';c.fillText('YIELD',128,153,229)
     c.fillRect(11,194,234,32);c.restore()
     c.save();c.translate(0,256)
     line([[127,14],[38,105],[97,105],[97,239],[157,239],[157,105],[218,105]],1,true)
     c.restore()
     c.save();c.translate(256,256)
     circle(140,40,24,true);line([[128,84],[119,146]],37)
     line([[55,131],[83,89],[125,83],[157,118],[193,134]],21)
     line([[121,141],[155,178],[170,230]],27)
     line([[111,137],[89,195],[57,228]],27);c.restore()
     c.save();c.globalCompositeOperation='destination-out'
     for(let n=0;n<1536;n++){
       c.fillStyle=n%5===0?'#000000aa':'#0000004a'
       c.fillRect(rand()*512,rand()*512,1+6*rand(),1+2*rand())
     }
     c.restore()
   })
   const gateway=map(1024,768,(c,w,h)=>{
     function board(x,y,W,H,color,edge='#e0e3dc'){
       c.fillStyle=color;c.fillRect(x,y,W,H)
       c.lineWidth=4;c.strokeStyle=edge;c.strokeRect(x+6,y+6,W-12,H-12)
     }
     function text(x,y,size,str,color='#edf1ec',width=717){
       c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center'
       c.fillText(str,x,y,width)
     }
     function arrow(x,y,a=0,scale=1){
       c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale)
       c.fillStyle='#eef1ec';c.beginPath();c.moveTo(0,-61);c.lineTo(57,-3);c.lineTo(32,-3)
       c.lineTo(14,-24);c.lineTo(14,57);c.lineTo(-14,57);c.lineTo(-14,-24)
       c.lineTo(-32,-3);c.lineTo(-57,-3);c.fill();c.restore()
     }
     board(0,0,768,242,'#0a5643')
     text(384,102,93,'Brooklyn Br')
     arrow(376,171,-1.571,.75)
     board(0,242,768,85,'#fffcee','#343834')
     text(384,303,56,'L O W   C L E A R A N C E','#232926')
     board(0,327,312,441,'#12594d')
     if(paint?.image)c.drawImage(paint.image,0,112,256,140,53,338,206,97)
     c.fillStyle='#e1e8e4';c.fillRect(0,444,312,4);c.fillRect(0,594,312,4)
     arrow(61,519,0,.825)
     text(207,511,34,'Union','#ecf1ec',162);text(207,552,35,'Square','#ecf1ec',164)
     text(97,664,32,'Brooklyn','#ecf1ec',165);text(97,708,32,'Bridge','#ecf1ec',164)
     c.strokeStyle='#eef1ec';c.lineWidth=19;c.beginPath();c.moveTo(200,721);c.lineTo(200,662)
     c.arc(233,662,33,PI,2*PI);c.lineTo(266,706);c.stroke()
     arrow(266,706,PI,.521)
     board(312,327,228,281,'#eae9dd','#303532')
     for(const [y,t,s] of [[380,'NO',40],[427,'TRUCKS',40],[469,'OR',30],[516,'BUSES',40],[572,'↖',55]])text(426,y,s,t,'#212222',189)
     board(540,327,228,281,'#eae9dd','#303532')
     text(654,389,41,'SPEED','#282c2a',180);text(654,438,41,'LIMIT','#282c2a',180);text(654,574,143,'15','#252624',180)
     board(312,608,456,160,'#222c2e')
     text(540,668,40,'Brooklyn Bridge','#f5f0e4',421)
     text(540,726,32,'Pedestrian entrance','#ddd9cf',403)
     // Regulatory and wayfinding faces on the cast rail and return lane.
     board(768,0,256,238,'#105744')
     if(paint?.image)c.drawImage(paint.image,0,113,256,139,816,11,159,79)
     text(897,122,35,'BIKE PATH','#e9efe7',222)
     arrow(893,178,-1.57,.717)
     board(768,238,256,289,'#e5e4db','#3b3b34')
     text(896,301,47,'WEIGHT','#232423',227);text(896,355,45,'LIMIT','#232423',198)
     text(896,449,112,'3','#212222',176);text(896,501,41,'TONS','#212322',177)
     board(768,527,256,124,'#095d49')
     text(896,581,42,'Centre St','#e8f1eb',219);text(896,624,32,'NORTH','#edf4ec',172)
     board(768,651,256,117,'#095d49')
     text(896,699,38,'Park Row','#e9f5ef',224);text(896,745,31,'SOUTH','#edf4ec',168)
   })
   const sprigs=map(768,256,c=>{
      for(let i=0;i<2;i++)k.phases(function borderLeaves(){
         c.save();c.translate(i*256,0)
         c.beginPath();c.rect(1,1,254,254);c.clip()
         for(let n=0;n<23;n++){
            const x=29+rand()*198,y=17+rand()*143,bend=(rand()-.5)*121
            const bx=127+(rand()-.5)*129,xt=x+bend*.36,m=(y+261)*.49
            c.strokeStyle=i?'#585b29':'#4c4028';c.lineWidth=2+rand()
            c.beginPath();c.moveTo(bx,260);c.quadraticCurveTo(xt,m,x,y);c.stroke()
            for(let j=0;j<13;j++){
               const t=j/14,q=1-t,X=x*q*q+2*t*q*xt+bx*t*t,Y=y*q*q+2*t*q*m+260*t*t
               const brush=(j%2?1:-1)*(.72+.45*rand()),size=(i?16:9)+10*rand(),w=i?2.05:5.87
               c.save();c.translate(X,Y);c.rotate(brush)
               c.fillStyle=(i?['#a3a253','#bbb469','#646a35','#686924','#746b2d','#504e24']:
                 ['#8e9c4c','#729040','#5e7f31','#4a6422','#3a5420','#2d441e'])[floorLeaf(t*.6+rand()*.4)]
               c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*1.6,-size*.47,0,-size)
               c.quadraticCurveTo(-w*1.57,-size*.5,0,0);c.fill()
               c.strokeStyle='#d2d68d38';c.lineWidth=.87;c.beginPath();c.moveTo(0,0);c.lineTo(0,-size*.91);c.stroke()
               c.restore()
            }
         }
         c.restore()
         function floorLeaf(t){return Math.min(5,Math.floor(t*6))}
      })
      // Broad-leaf groundcover, salvia and white flower clusters in the
      // triangular gardens at the foot of the bridge. Each strip is grown
      // along its own stems, with the undersides tucked into deeper shade.
      const prng=k.rng(28517)
      for(let strip=0;strip<2;strip++)k.phases(function gardenSpikes(){
        c.save();c.beginPath();c.rect(513+strip*128,1,126,254);c.clip()
        c.translate(576+strip*128,256)
        function leaf(x,y,theta,len,w,color){
          c.save();c.translate(x,y);c.rotate(theta)
          c.beginPath();c.moveTo(0,0)
          c.quadraticCurveTo(w,-len*.66,0,-len)
          c.quadraticCurveTo(-w,-len*.49,0,0)
          c.fillStyle=color;c.fill()
          c.strokeStyle='#cee0974d';c.lineWidth=.72
          c.beginPath();c.moveTo(0,0);c.lineTo(0,-len*.891);c.stroke()
          c.restore()
        }
        const green=['#172a18','#213b24','#315027','#4c652b','#667d39','#8c9c4a']
        for(let i=0;i<26;i++){
          const x=(prng()-.5)*121,b=(prng()-.5)*51
          const h=(.41+prng()*.597)*(1-.005*Math.abs(x))*231
          c.strokeStyle='#546239';c.lineWidth=1.3
          c.beginPath();c.moveTo(b,0);c.lineTo(x,-h);c.stroke()
          for(let j=0;j<17;j++){
            const p=j/18,Y=-h*p,X=b+(x-b)*p
            const color=green[Math.min(5,Math.floor(p*3+prng()*2.83))]
            leaf(X,Y,(j%2?-1:1)*(.73+prng()*.731),11+prng()*22,4+prng()*10,color)
          }
          if(i%3!==2)continue
          for(let j=0;j<25;j++){
            const Y=prng(),r=2.3+prng()*2.12
            c.beginPath()
            c.ellipse(x+(prng()-.5)*(7+20*Y),-h-14+Y*36,r,r*.65,prng()*PI,0,2*PI)
            const colors=strip?['#edefca','#cfcaac','#b9b58f']:['#886191','#b78ac1','#6e4785']
            c.fillStyle=colors[Math.floor(3*prng())];c.fill()
          }
        }
        c.restore()
      })
   })
   m.leaves=M({map:sprigs,alphaTest:.36,alphaToCoverage:true,roughness:.798})
   m.soil=M({color:0x685f3a,roughness:.94})
   m.gate=M({map:gateway,roughness:.593,metalness:.088})
   m.paint=M({map:paint,alphaTest:.283,alphaToCoverage:true,roughness:.901})
   m.stone=M({map:stone,color:stone?0xfffcf7:0xa29d93,roughness:.887})
   m.wood=M({map:wood,color:wood?0xfffcfa:0x938b7f,roughness:.83})
   m.concrete=M({map:concrete,color:concrete?0xf3f4f5:0xaaa296,roughness:.92})
   m.rail=M({map:rail,alphaTest:.39,alphaToCoverage:true,roughness:.72})
   m.uprights=M({map:uprights,alphaTest:.33,roughness:.76})
   m.iron=M({map:uprights,color:0x474e4b,alphaTest:.33,roughness:.578,metalness:.234})
   m.mesh=M({map:mesh,alphaTest:.27,roughness:.71})
   m.rivets=M({map:rivets,bumpMap:rivets,bumpScale:.0034,roughness:.56,metalness:.18})
   m.strands=M({map:strands,bumpMap:strands,bumpScale:.00072,roughness:.635,metalness:.16})
   m.net=M({map:net,transparent:true,depthWrite:false,forceSinglePass:true,metalness:.14,roughness:.745})
   m.flag=M({map:flag,roughness:.9})
   m.plaque=M({map:plaque,roughness:.52,metalness:.3})
   m.sign=M({map:signs,roughness:.66})
   m.steel=M({vertexColors:true,roughness:.67,metalness:.19})
   m.light=M({color:0xc9ccc9,emissive:0x322e22,roughness:.32})
   k.night?.tint(m.light,'lantern',.972)
   // Restore metric coordinates on merged walls. The same weather field
   // passes over buttresses, battlements, arch spandrels and the base.
   const salt=new Uint8Array(128*128*4)
   k.phases(function saltNoise(){
     for(let i=0;i<salt.length;i++)salt[i]=256*rand()
   })
   const scatter=new T.DataTexture(salt,128,128,T.RGBAFormat)
   scatter.wrapS=scatter.wrapT=T.RepeatWrapping
   scatter.magFilter=T.LinearFilter;scatter.minFilter=T.LinearMipmapLinearFilter
   scatter.generateMipmaps=true;scatter.needsUpdate=true
   function finish(mat,key,shade,norm,gloss){
     mat.customProgramCacheKey=()=> 'BrooklynBridge:'+key
     mat.onBeforeCompile=s=>{
       s.uniforms.bkSalt={value:scatter}
       s.vertexShader='varying vec3 bkPos;varying vec2 bkUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         bkPos=(modelMatrix*vec4(position,1.)).xyz;bkUv=uv;
       `)
       s.fragmentShader=`
         varying vec3 bkPos;
         varying vec2 bkUv;
         uniform sampler2D bkSalt;
         vec4 brook(vec2 p){return texture2D(bkSalt,p/128.);}
       `+s.fragmentShader.replace('#include <map_fragment>',shade)
         .replace('#include <normal_fragment_maps>',norm)
         .replace('#include <roughnessmap_fragment>','float roughnessFactor='+gloss+';')
       if(key==='boardwalk'||key==='approach'){
         k.weather?.bind(s,key==='boardwalk'?'walk':'road')
         k.night?.ground(s)
       }
     }
   }
   finish(m.stone,'ashlar',`
     vec2 local=mat2(-.236794,.971563,.971563,.236794)*(bkPos.xz-vec2(1250.199,1329.607));
     vec3 fn=normalize(cross(dFdx(bkPos),dFdy(bkPos)));
     vec2 p=abs(fn.y)>.79?local:vec2(abs(dot(fn.xz,vec2(-.236794,.971563)))>.705?local.y:local.x,bkPos.y);
     vec4 large=brook(p*vec2(.52,.25)),med=brook(p*3.78),grit=brook(p*63.);
     vec4 drip=brook(p*vec2(8.17,.49));
     vec2 shift=.016*(med.yw-.5)+.009*(grit.xy-.5);
     vec3 stone=texture2D(map,(p+shift)*vec2(.104167,.208333)).rgb;
     float seep=smoothstep(.56,.894,.46*drip.r+.36*large.x+.18*med.x);
     float tide=1.-smoothstep(1.4,3.4,bkPos.y+med.g*.31);
     float skirt=1.-smoothstep(0.,.93,abs(bkPos.y-42.95)-.263);
     float cut=fract((p.y+shift.y)/.6);
     float aa=min(.48,fwidth(p.y)*1.67);
     float mortar=1.-smoothstep(.006,.043+aa*.23,min(cut,1.-cut));
     float station=917.+local.y;
     float tower=min(abs(station-798.4),abs(station-1284.7084));
     float above=step(38.,bkPos.y)*step(tower,5.78);
     // Grazing relief under the stepped cornice, the arch haunches
     // and the vertical margins where the projecting ribs return.
     float edge=min(abs(abs(local.x)-1.565),abs(abs(local.x)-13.625));
     float rim=(1.-smoothstep(.01,.426,edge))*step(tower,4.577);
     float h=bkPos.y+.044*(med.r-.5);
     float lip=min(abs(h-60.72),min(abs(h-79.56),abs(h-39.03)));
     float head=(1.-smoothstep(.0,.84,lip));
     float trench=(1.-smoothstep(.0,4.87,tower))*smoothstep(.19,.48,abs(fn.x));
     diffuseColor.rgb*=stone*(.81+.252*large.w+.128*med.z);
     diffuseColor.rgb*=1.-.29*seep-.162*skirt-.346*tide-.211*mortar;
     diffuseColor.rgb*=.872+.239*grit.y+.039*drip.b;
     diffuseColor.rgb*=1.-above*(.218*rim+.226*head+.252*trench);
     diffuseColor.rgb+=vec3(.087,.079,.061)*smoothstep(.66,.916,grit.x);
   `,`
     vec3 perturb=(grit.xyz-.5)*.229+(med.rgb-.5)*.169;
     perturb.y+=(.44*mortar+.117*(med.w-.5))*sign(.5-cut)*(1.-aa);
     normal=normalize(normal+mat3(viewMatrix)*perturb);
   `,'.826+.081*large.z-.18*tide')
   finish(m.wood,'boardwalk',`
     vec2 p=bkUv;
     float row=p.y/.127;
     float n=floor(row),r=fract(row);
     vec4 grime=brook(p*vec2(.71,.46)),wear=brook(p*vec2(3.3,1.6)),fine=brook(p*vec2(22.6,164.));
     vec2 pix=fwidth(p);
     float nearDeck=1.-smoothstep(.012,.056,max(pix.x,pix.y));
     float offset=fract(n*.38197);
     vec2 texP=vMapUv+vec2(offset,.0036*(wear.r-.5));
     vec3 timber=textureGrad(map,texP,dFdx(vMapUv),dFdy(vMapUv)).rgb;
     float tow=min(abs(p.y-798.4),abs(p.y-1284.7084));
     float lo=min(abs(p.y-514.936),min(abs(p.y-1041.5542),abs(p.y-1568.1724)));
     float edge=1.91+4.64*(1.-smoothstep(21.,34.,tow))+.43*smoothstep(89.,129.,tow)-.6*(1.-smoothstep(12.,38.,lo));
     float dirt=1.-smoothstep(.032,.482,edge-abs(p.x)+.193*(wear.b-.5));
     float burn=1.-smoothstep(.0,.042,abs(r-.5)-.439);
     float screwX=abs(fract(p.x/.784+.021*offset)-.5)*.784;
     float screwY=abs(abs(r-.5)-.275)*.127;
     float screw=length(vec2(screwX,screwY));
     float socket=(1.-smoothstep(.005,.013,screw))*nearDeck;
     float cap=(1.-smoothstep(.003,.008,screw))*nearDeck;
     float wet=smoothstep(.6,.884,.41*grime.y+.35*wear.x+.24*fine.g);
     // A few repairs and sap streaks break the repeating timber courses.
     // Hold constant per plank, even at the texture wrap.
     vec4 repair=textureLod(bkSalt,(vec2(mod(n,128.),floor(n/128.))+.5)/128.,0.);
     float timberAA=1.-smoothstep(.018,.087,pix.y);
     float scuff=smoothstep(.58,.83,.47*wear.z+.24*fine.y+.29*grime.z);
     float oil=smoothstep(.56,.86,.37*grime.w+.41*wear.g+.22*fine.b);
     float heel=smoothstep(.55,.891,dot(vec3(.55,.26,.19),vec3(wear.b,grime.x,fine.z)));
     timber=mix(timber,vec3(dot(timber,vec3(.3,.53,.17))),.143+.23*scuff);
     timber*=vec3(.865,.775,.721)*mix(1.,.815+.312*repair.y+.137*smoothstep(.91,.98,repair.z),timberAA);
     diffuseColor.rgb*=timber*(.735+.243*grime.b+.231*wear.b-.211*wet+.19*scuff);
     diffuseColor.rgb*=.894+.181*fine.x-.41*dirt-.25*(1.-burn)*nearDeck;
     diffuseColor.rgb*=1.-.82*socket-.19*oil;
     diffuseColor.rgb+=vec3(.34,.306,.253)*cap;
     diffuseColor.rgb+=vec3(.054,.047,.039)*heel;
     // The old divided lanes have worn nearly away, with small islands
     // of remaining paint catching the light on the plank crowns.
     float stripe=1.-smoothstep(.054,.079+pix.x*.4,abs(p.x+.039+.016*(wear.x-.5)));
     float edgePaint=1.-smoothstep(.036,.046+pix.x*.46,abs(p.x-1.398+.005*(wear.r-.5)));
     float chip=.227*grime.r+.148*wear.w+.41*fine.z+.215*repair.b;
     float remnant=mix(.107,smoothstep(.507,.724,chip),timberAA);
     float joinFade=smoothstep(28.,44.,tow)*smoothstep(12.,35.,min(abs(p.y-515.),abs(p.y-1568.)));
     float worn=max(stripe,edgePaint*.5)*joinFade*mix(.94,burn,timberAA)*(.021+.905*remnant);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.584,.553,.474)*(.627+.521*wear.w),worn);
     // Yellow expansion boards at the changes in width. Keeping these
     // in the timber pass avoids a floating decal or a coplanar strip.
     float breakline=min(abs(tow-88.52),abs(lo-38.44))+.017*(wear.x-.5);
     float band=1.-smoothstep(.208,.234+pix.y*.45,breakline);
     float paint=smoothstep(.369,.61,.29*fine.z+.31*grime.x+.4*wear.g);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.438,.283,.059)*(.638+.537*wear.b),
                          band*(.438+.508*paint)*mix(.93,burn,timberAA));
   `,`
     vec2 grain=vec2(.063,.168)*(fine.xy-.5)+.046*(wear.yz-.5);
     grain.y+=.48*(1.-burn)*sign(.5-r)*nearDeck;
     grain.y+=(repair.r-.5)*.046*timberAA;
     normal=normalize(normal+mat3(viewMatrix)*vec3(grain.y,0.,grain.x));
   `,'.782+.092*dirt-.141*wet-.277*cap-.096*heel')
   finish(m.concrete,'approach',`
     vec2 p=bkUv;
     vec4 stain=brook(p*vec2(1.091,.58)),grain=brook(p*73.),dust=brook(p*8.98);
     vec2 warp=.0052*(grain.xy-.5);
     vec3 cement=texture2D(map,vMapUv*vec2(1.46,2.43)+warp*.21).rgb;
     vec4 gum=brook(p*21.8),grit=brook(p*vec2(2.73,87.14));
     float edge=1.-smoothstep(.026,.52,2.586-abs(p.x)+.084*(dust.z-.5));
     float bay=(1.-smoothstep(12.,15.,abs(p.y-27.5)))*step(p.x,-2.69);
     float grub=smoothstep(.517,.79,.62*stain.b+.24*dust.y+.14*grain.w);
     float wear=1.-smoothstep(.21,1.39,abs(p.x+.27*(stain.w-.5)));
     float score=abs(fract(p.y*.1291+.0025*(dust.w-.5))-.5)*7.746;
     float expansion=1.-smoothstep(.005,.024+fwidth(p.y)*.37,score);
     float join=1.-smoothstep(.026,.117,score);
     float pit=smoothstep(.744,.929,.87*gum.r+.13*grain.b);
     float tar=smoothstep(.604,.847,.48*stain.z+.38*dust.g+.14*grain.y);
     float shoe=smoothstep(.687,.899,.57*grain.w+.43*gum.z);
     float speckle=smoothstep(.707,.939,.608*grain.x+.392*dust.b);
     float seam=abs(fract(p.x/2.537+.001*(dust.y-.5))-.5)*2.537;
     float cut=1.-smoothstep(.003,.011+fwidth(p.x)*.46,seam);
     vec3 base=cement*(.437+.181*stain.y+.172*grain.z+.078*dust.w+.096*grit.b);
     float gritFactor=max(.19,1.-.269*grub-.286*edge-.182*bay-.253*tar-.142*shoe-.326*pit+.061*wear);
     base*=gritFactor*(1.-.639*expansion-.183*join-.231*cut);
     diffuseColor.rgb*=base*vec3(.975,.989,1.022);
     diffuseColor.rgb+=vec3(.041,.037,.033)*speckle;
     // Old alignment flanking the slab. The promenade is pedestrian only.
     float remnant=smoothstep(.588,.803,.519*stain.y+.284*dust.w+.197*grain.w);
     float trace=1.-smoothstep(.061,.084+fwidth(p.x)*.52,abs(p.x+.118+.023*(dust.w-.5)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.493,.461,.398),.45*trace*remnant*smoothstep(38.,77.,p.y));
   `,`
     vec3 perturb=(grain.xyz-.5)*.259+(dust.xyz-.5)*.072;
     perturb.z+=.39*expansion*sign(fract(p.y*.1291)-.5)+.059*(grit.r-.5);
     perturb.x+=.236*cut*sign(fract(p.x/2.537)-.5);
     normal=normalize(normal+mat3(viewMatrix)*perturb);
   `,'.814+.081*stain.g-.116*wear-.133*tar')
   // Reuse the bridge's single noise tile for binder, rolled steel and
   // chasing. No canvas readback when arriving from a moving camera.
   m.road=M({color:0x605f5e,roughness:.885})
   m.cycle=M({color:0x448967,roughness:.837})
   // Use the same salt field at the two concrete noses as on the deck.
   m.safety=M({roughness:.863})
   finish(m.safety,'jersey',`
      vec2 p=vec2(dot(bkPos.xz,vec2(.7913,.6114)),bkPos.y);
      vec4 rub=brook(p*vec2(2.23,1.48)),chip=brook(p*40.173),wash=brook(p*vec2(16.59,.94));
      float wipe=smoothstep(.541,.831,.537*rub.w+.233*chip.x+.23*wash.r);
      float lower=1.-smoothstep(12.34,12.66,p.y+.23*(rub.x-.5));
      float stain=smoothstep(.612,.919,.58*wash.g+.42*chip.z);
      float join=1.-smoothstep(.008,.022+fwidth(p.x)*.48,abs(fract(p.x*.303)-.5)*3.3);
      diffuseColor.rgb*=vec3(.418,.413,.385)*(.761+.246*chip.y+.172*rub.g);
      diffuseColor.rgb*=1.-.269*wipe-.289*lower-.164*stain-.223*join;
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(.195*(chip.xyz-.5)));
   `,'.841-.099*wipe')
   m.stripes=M({color:0xe4decd,roughness:.745,alphaTest:.41})
   finish(m.stripes,'crosswalk',`
      vec2 p=bkUv;
      vec4 agg=brook(p*76.61),stone=brook(p*19.07),tire=brook(p*vec2(.743,7.17));
      float road=abs(mod(p.y+.38,3.18)-1.59);
      float path=1.-smoothstep(.063,.312,abs(road-.778)+.137*(tire.b-.5));
      float strip=fract((p.y+3.271)/.807);
      float rim=1.-smoothstep(.0,.042,min(strip,abs(.4498-strip)));
      float loss=smoothstep(.548,.794,.409*agg.x+.348*stone.y+.243*tire.z+.151*rim+.084*path);
      float nick=smoothstep(.724,.857,.463*agg.r+.537*stone.w+.109*rim);
      diffuseColor.rgb*=vec3(.796,.802,.812)*(.75+.227*agg.w+.145*stone.z+.136*tire.y);
      diffuseColor.rgb*=1.-.449*loss-.166*path-.114*rim-.192*nick;
      diffuseColor.a*=1.-max(loss*.661,nick);
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(agg.xyz-.5)*.184);
   `,'.738+.114*agg.g')
   // Red basketweave brick along the south wall of the Municipal
   // Building. The plate stays within the surveyed sidewalk contour.
   m.plaza=M({roughness:.899})
   finish(m.plaza,'municipal paving',`
      vec2 p=bkUv;
      vec2 r=mat2(.724,.6898,-.6898,.724)*p;
      vec4 grain=brook(r*59.6),silt=brook(r*4.37);
      vec2 grid=(r+.0012*(grain.xy-.5))/.206;
      vec2 tile=floor(grid),st=fract(grid),aa=fwidth(grid);
      bool turn=mod(tile.x+tile.y,2.)>0.;
      vec2 q=turn?st.yx:st;
      vec2 fw=turn?aa.yx:aa;
      float id=floor(2.*q.x);
      vec3 chip=textureLod(bkSalt,(tile+vec2(.5+id*45.,.5+id*3.))/128.,0.).xyz;
      vec2 halfTile=vec2(.5*fract(q.x*2.),q.y);
      vec2 edge=min(halfTile,vec2(.5,1.)-halfTile);
      float fade=1.-smoothstep(.079,.534,max(fw.x,fw.y));
      float mortar=1.-smoothstep(.003,.027+min(.05,.43*max(fw.x,fw.y)),min(edge.x,edge.y));
      float d=min(distance(p,vec2(-31.41,24.74)),distance(p,vec2(-31.13,43.24)));
      float shade=smoothstep(2.08,2.863,d);
      float grit=.721+.295*grain.z+.269*silt.b;
      vec3 brick=mix(vec3(.146,.056,.042),vec3(.319,.154,.107),mix(.5,chip.y,fade));
      float warm=smoothstep(.632,.947,silt.w);
      brick=mix(brick,vec3(.152,.127,.101),warm*.35+.43*fade*mortar);
      float depth=1.-.258*fade*mortar-.48*(1.-shade);
      diffuseColor.rgb*=brick*grit*depth;
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(.221*(grain.xyz-.5)+.123*fade*(chip-.5)));
   `,'.821+.128*grain.g')
   m.teak=M({color:0x936240,roughness:.668})
   finish(m.teak,'seat timber',`
      vec2 st=mat2(-.236794,.971563,.971563,.236794)*(bkPos.xz-vec2(1250.199,1329.607));
      vec2 p=vec2(st.y,st.x+.91*bkPos.y);
      vec4 varnish=brook(p*vec2(1.347,12.084)),fibres=brook(p*vec2(3.61,137.84));
      float streak=smoothstep(.464,.798,.56*varnish.y+.44*fibres.x);
      float bleach=smoothstep(.593,.84,.68*varnish.w+.32*fibres.y);
      diffuseColor.rgb*=.673+.31*varnish.g+.374*fibres.b-.291*streak;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.296,.238,.188),.518*bleach);
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(.117*(fibres.xyz-.5)));
   `,'.521+.181*bleach')
   for(const surface of [m.road,m.cycle]){
      finish(surface,'carriageway',`
         vec2 p=bkUv;
         vec4 wash=brook(p*vec2(.88,.432)),agg=brook(p*vec2(33.18,27.824)),rubber=brook(p*vec2(6.4,.128));
         float lane=mod(abs(p.x)+.017,3.)-1.5;
         float wheel=1.-smoothstep(.011,.554,abs(abs(lane)-.746)+.097*(wash.x-.5));
         float joint=abs(fract(p.y/19.97)+.00054*(agg.x-.5)-.5)*19.97;
         float cut=1.-smoothstep(.012,.046+fwidth(p.y)*.62,joint);
         float glint=smoothstep(.684,.994,agg.b)*.233;
         diffuseColor.rgb*=.737+.219*agg.r+.148*wash.x+.16*rubber.y+glint;
         diffuseColor.rgb*=1.-.166*wheel-.291*cut;
      `,`
         normal=normalize(normal+mat3(viewMatrix)*((agg.xyz-.5)*.128));
      `,'.786+.132*wash.x-.109*wheel')
   }
   // Dock Street faces westbound riders at close range. The narrow
   // folded fins are modeled below. Here a reflected, analytic outline
   // of the opposite cables and railing stabilizes the view in motion.
   m.dock=M({color:0xd8edf6,roughness:.36,metalness:.29})
   finish(m.dock,'Dock Street fins',`
      vec2 id=floor(bkUv),p=fract(bkUv),pix=fwidth(bkUv);
      vec4 tile=brook(id+vec2(.38,.75)),grain=brook(bkPos.xy*.81+bkPos.zz*.19);
      vec3 axis=normalize(cross(dFdx(bkPos),dFdy(bkPos)));
      vec3 eye=normalize(cameraPosition-bkPos);
      if(dot(axis,eye)<0.)axis=-axis;
      vec3 ray=reflect(-eye,normalize(axis+.029*(tile.xyz-.5)));
      float fres=pow(1.-max(0.,dot(eye,axis)),3.);
      float opening=1.-smoothstep(.071,.177,ray.y);
      vec3 tint=mix(vec3(.037,.067,.086),vec3(.346,.542,.723),1.-opening);
      float blind=1.-smoothstep(.34+.54*tile.x,.381+.54*tile.x,p.y);
      tint=mix(tint,vec3(.271,.295,.288),blind*smoothstep(.55,.97,tile.z)*opening*.69);
      vec2 station=mat2(-.236794,.971563,.971563,.236794)*(bkPos.xz-vec2(1250.199,1329.607));
      vec2 dir=mat2(-.236794,.971563,.971563,.236794)*ray.xz;
      float travel=-station.x/max(.001,dir.x);
      float h=bkPos.y+travel*ray.y;
      float s=917.+station.y+travel*dir.y;
      float walkY=31.1+.03575*(1568.17-s);
      float cableY=28.82+.048*(1568.17-s)+.000511*(1568.17-s)*(1568.17-s);
      float wire=1.-smoothstep(.094,.34+fwidth(h),abs(h-cableY));
      float truss=1.-smoothstep(.81,1.57+fwidth(h),abs(h-walkY));
      float post=1.-smoothstep(.007,.017+fwidth(s)*.33,abs(fract(s/2.781)-.5));
      float shade=max(max(wire,truss),post*step(walkY,h)*step(h,cableY));
      tint=mix(tint,vec3(.083,.061,.046),shade*.72*smoothstep(.04,.36,dir.x)*step(s,1568.17));
      float panel=1.-smoothstep(.018,.048+pix.x*.45,min(p.x,1.-p.x));
      float transom=1.-smoothstep(.010,.026+pix.y*.65,min(p.y,1.-p.y));
      float band=smoothstep(.823,.851,p.y);
      tint=mix(tint,vec3(.106,.178,.198),band*.67);
      tint=mix(tint,vec3(.054,.092,.105),max(panel,transom)*.91);
      diffuseColor.rgb*=tint*(.838+.188*tile.w+.217*grain.y+.132*fres);
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(.013*(tile.xyz-.5)));
   `,'.256+.147*transom+.039*tile.x')
   finish(m.soil,'earth and leaf litter',`
      vec2 p=bkPos.xz;
      vec4 grain=brook(p*21.5),bdPatch=brook(p*1.83),mulch=brook(p*58.);
      float turf=smoothstep(.38,.693,.59*bdPatch.y+.41*grain.w);
      diffuseColor.rgb*=mix(vec3(.396,.348,.39),vec3(.483,1.07,.461),turf);
      diffuseColor.rgb*=.377+.844*grain.g+.325*mulch.y;
      diffuseColor.rgb+=vec3(.083,.061,.024)*smoothstep(.698,.841,mulch.b);
   `,`
      normal=normalize(normal+mat3(viewMatrix)*((mulch.xyz-.5)*.411));
   `,'.93')
   // Dressed margins around a split face. The individual blocks of the
   // centre cutwaters below are tapered solids, each with its own UV field.
   m.boss=M({roughness:.91,metalness:0})
   finish(m.boss,'rusticated pier',`
     vec2 st=bkUv,atEdge=min(st,1.-st);
     float cut=min(atEdge.x*1.34,atEdge.y*.606);
     vec2 aa=fwidth(st);
     vec3 axis=normalize(cross(dFdx(bkPos),dFdy(bkPos)));
     vec2 side=vec2(-.236794,.971563);
     vec2 p=vec2(dot(bkPos.xz,abs(dot(axis.xz,side))>.59?side.yx*vec2(1.,-1.):side),bkPos.y);
     vec4 longRun=brook(p*vec2(8.64,.83)+.071*bkPos.x);
     vec4 elbow=brook(p*7.34+bkPos.zz);
     vec4 stone=brook(p*vec2(19.384,21.121));
     vec4 grain=brook(p*109.63);
     float border=smoothstep(.028,.051+.033*elbow.z,cut);
     float mortar=smoothstep(.001,.018,cut);
     float roll=.812+.221*longRun.y+.168*elbow.r+.127*stone.r;
     float cellar=1.-.328*(1.-smoothstep(.0,.71,abs(42.944-bkPos.y)));
     vec3 rock=mix(vec3(.373,.332,.278),vec3(.517,.493,.451),longRun.w);
     rock*=roll*mix(.863,1.,border)*mix(.77,1.,mortar)*cellar;
     rock*=.802+.217*grain.y+.118*stone.g;
     rock+=vec3(.089,.074,.057)*smoothstep(.722,.978,grain.x);
     diffuseColor.rgb*=rock;
   `,`
     float fade=(1.-smoothstep(.041,.14,length(aa)));
     vec3 tangent=vec3(axis.z,0.,-axis.x);
     vec2 edgeDir=sign(st-.5)*vec2(step(atEdge.x*1.34,atEdge.y*.606),step(atEdge.y*.606,atEdge.x*1.34));
     vec3 rim=(tangent*edgeDir.x+vec3(0.,edgeDir.y,0.))*(1.-mortar+.54*border*(1.-border));
     vec3 relief=(grain.xyz-.5)*.172+(elbow.xyz-.5)*.249+(stone.xyz-.5)*.171;
     normal=normalize(normal+mat3(viewMatrix)*(relief*(.282+.823*border)+rim*.73)*fade);
   `,'.91-.075*elbow.b')
   finish(m.plaque,'chased bronze',`
      #include <map_fragment>
      vec4 bloom=brook(bkUv*vec2(187.,52.)),fine=brook(bkUv*937.),stain=brook(bkUv*vec2(44.,91.));
      float oxide=smoothstep(.571,.907,dot(vec3(.261,.371,.368),vec3(bloom.b,stain.x,fine.r)));
      diffuseColor.rgb*=.833+.207*bloom.r+.153*fine.z;
      diffuseColor.rgb+=oxide*vec3(.017,.055,.037);
   `,`
      normal=normalize(normal+mat3(viewMatrix)*((fine.xyz-.5)*.163));
   `,'.468+.217*oxide')
   finish(m.steel,'historic paint',`
      vec2 ax=vec2(bkPos.x*.743+bkPos.z*.795,bkPos.y+.286*bkPos.z);
      vec4 scale=brook(ax*vec2(5.6,1.24)),spot=brook(ax*28.6);
      float stain=smoothstep(.604,.923,.63*scale.r+.37*spot.y);
      float chip=smoothstep(.746,.924,.39*scale.y+.61*spot.z);
      float rubbed=smoothstep(.605,.943,.62*scale.g+.38*spot.z);
      diffuseColor.rgb*=vec3(.978,.94,.921)*(.842+.18*scale.b+.124*spot.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.119,.057,.029),stain*.44+chip*.586);
      diffuseColor.rgb+=vec3(.052,.038,.027)*rubbed;
   `,`
      normal=normalize(normal+mat3(viewMatrix)*(spot.xyz-.5)*.083);
   `,'.648+.154*stain')
   for(const mat of [m.rail,m.uprights,m.mesh]){
      mat.color.setHex(mat===m.mesh?0xe3d0bf:0xf4e7db)
      mat.metalness=.146
   }
   k.phases(function millwork(){materials.set(key,m)})
   return m
 }
 const pt=(x,y,s)=>[x,y,917-s]
 // Opaque tubes share a vertex ring between adjacent faces. Thin distant
 // cables switch to intersecting strips, keeping the main span legible.
 function batch(k,m){
   const T=k.T,groups=new Map(),colors=new Map()
   function flush(q){
     if(!q||!q.i.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(q.p,3))
     if(q.mat.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(q.c,3))
     else g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2))
     g.setIndex(q.i);g.computeVertexNormals()
     k.add(g,q.mat)
     q.p.length=q.c.length=q.u.length=q.i.length=0
   }
   function begin(col){
     const mat=typeof col==='number'?m.steel:col
     let q=groups.get(mat)
     if(!q){q={mat,p:[],u:[],i:[],c:[]};groups.set(mat,q)}
     if(q.p.length>105000)flush(q)
     if(mat.vertexColors){
       if(!colors.has(col))colors.set(col,new T.Color(col))
       q.tint=colors.get(col)
     }
     return q
   }
   function face(a,b,c,d,col,u=1,v=1,U=0,V=0,vertical=false,horizontal=false){
     const q=begin(col),j=q.p.length/3
     q.p.push(...a,...b,...c,...d);q.i.push(j,j+1,j+2,j,j+2,j+3)
     if(q.tint)for(let t=0;t<4;t++)q.c.push(q.tint.r,q.tint.g,q.tint.b)
     else if(vertical)q.u.push(U,a[1],U+u,b[1],U+u,c[1],U,d[1])
     else if(horizontal)q.u.push(a[0],V,b[0],V,c[0],V+v,d[0],V+v)
     else q.u.push(U,V,U+u,V,U+u,V+v,U,V+v)
   }
   const unit=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),ref=new T.Vector3()
   function line(a,b,r,col,sides=4){
     unit.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
     if(unit.lengthSq()<1e-8)return
     unit.normalize()
     if(abs(unit.x)<.96)ref.set(1,0,0);else ref.set(0,1,0)
     u.crossVectors(unit,ref).normalize().multiplyScalar(r)
     v.crossVectors(unit,u)
     if(sides<=2){
       for(let g=0;g<sides;g++){
         const {x,y,z}=g?v:u
         face([a[0]+x,a[1]+y,a[2]+z],[a[0]-x,a[1]-y,a[2]-z],[b[0]-x,b[1]-y,b[2]-z],[b[0]+x,b[1]+y,b[2]+z],col)
       }
       return
     }
     // Textured wire gets one extra pair of vertices at its UV seam.
     // The repeat length follows cable radius, not camera distance.
     const q=begin(col),j=q.p.length/3,c=q.tint
     const count=sides+(c?0:1)
     const length=c?0:Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/(r*13.88)
     for(let g=0;g<count;g++){
       const angle=(2*g+1)*PI/sides,C=Math.cos(angle),S=Math.sin(angle)
       const x=u.x*C+v.x*S,y=u.y*C+v.y*S,z=u.z*C+v.z*S
       q.p.push(a[0]+x,a[1]+y,a[2]+z,b[0]+x,b[1]+y,b[2]+z)
       if(c)q.c.push(c.r,c.g,c.b,c.r,c.g,c.b)
       else q.u.push(g/sides,0,g/sides,length)
       if(g<sides){
         const l=j+g*2,h=j+((g+1)%count)*2
         q.i.push(l,h,h+1,l,h+1,l+1)
       }
     }
   }
   return {line,face,seal:()=>{for(const q of groups.values())flush(q)}}
 }
 const bronze=0x8c6b59,red=0xa88069,dark=0x59443a,light=0xb99882,cable=0x998672,wire=0x66594d
 function build(k,b,lod=0){
   const near=lod===0,mid=lod===1,far=lod>=2
   const extra=window.BrooklynApproach?.highway?window.BrooklynApproach:null
   const m=palette(k,far),{face,line,seal}=batch(k,m)
   const box=(x,y,s,w,h,d,col)=>k.box(x,y,917-s,w,h,d,col)
   const vert=(x,s,y,Y,r,col,n)=>line(pt(x,y,s),pt(x,Y,s),r,col,n)
   const rod=(x,y,s,X,Y,S,r,col,n)=>line(pt(x,y,s),pt(X,Y,S),r,col,n)
   function finial(x,s,y,r,c){
     const p=i=>pt(x+r*Math.cos((2*i+1)*PI/8),y,s+r*Math.sin((2*i+1)*PI/8))
     for(let i=1;i<7;i+=2)face(p(0),p(i),p(i+1),p(i+2),c)
   }
   function strip(x,X,s,t,y,Y,col){
     face(pt(x,y,s),pt(X,y,s),pt(X,Y,t),pt(x,Y,t),col,X-x,t-s,x,s)
   }
   function prism(x,X,s,t,y,Y,depth,col){
     strip(x,X,s,t,y,Y,col)
     strip(x,X,t,s,Y-depth,y-depth,col)
     for(const a of [x,X])face(pt(a,y-depth,s),pt(a,Y-depth,t),pt(a,Y,t),pt(a,y,s),col,t-s,depth,s,y-depth)
   }
   function taper(X,s,y,Y,w,d,W,D,mat){
     for(const i of sides){
       const a=s+i*d/2,e=s+i*D/2
       face(pt(X-w/2,y,a),pt(X+w/2,y,a),pt(X+W/2,Y,e),pt(X-W/2,Y,e),mat,w,Y-y,X-w/2,y)
       face(pt(X+i*w/2,y,s-d/2),pt(X+i*w/2,y,s+d/2),pt(X+i*W/2,Y,s+D/2),pt(X+i*W/2,Y,s-D/2),mat,d,Y-y,s-d/2,y)
     }
   }
   function monuments(s,d){
     const H=floor(s+d*5.6),dark=0x463e36,gilt=0x7b6c5d,edge=0x38322e
     const datum=5.514
     const P=(u,v,depth)=>pt(-d*u,H+v,s+d*(datum+depth))
     const block=(u,v,D,w,h,L,c)=>box(-d*u,H+v,s+d*(datum+D),w,h,L,c)
     const pipe=(x,y,z,X,Y,Z,r,c,n=4)=>line(P(x,y,z),P(X,Y,Z),r,c,n)
     function tablet(U,V,W,L,x,v,w,h){
        block(x,v,-.041,w+.069,h+.076,.436,dark)
        block(x,v,.185,w+.032,h+.021,.027,edge)
        const x0=x-w*.5,x1=x+w*.5,v0=v-h*.5,v1=v+h*.5
        face(P(x0,v0,.205),P(x1,v0,.205),P(x1,v1,.205),P(x0,v1,.205),
            m.plaque,(W-2)/1152,(L-2)/1088,(U+1)/1152,1-(V+L-1)/1088)
        for(const j of sides){
           block(x+j*(w*.5+.006),v,.203,.016,h+.022,.039,gilt)
           block(x,v+j*(h*.5+.006),.202,w+.047,.021,.042,0x63574b)
        }
     }
     // The masonry face has a rough boss on each stone within a smooth
     // dressed margin. Step back the middle strip towards the springing.
     const back=4.477
     const half=y=>1.611+.659*(1-sat((y+1.23)*.1964))
     const reach=y=>5.596-.182*sat(y*.201)
     const pitch=.606
     for(let j=-2;j<=30;j++){
        const lo=j*pitch+.006,hi=(j+1)*pitch-.007
        const t=half(lo),T=half(hi),D=reach(lo),E=reach(hi)
        const n=j%2===0?2:3
        const at=(u,v,r)=>pt(-d*u,H+v,s+d*r)
        for(let a=0;a<n;a++){
           const u=2*a/n-1,v=2*(a+1)/n-1
           const b=.017+.026*(.5+.5*Math.sin(j*41.13+a*52.117))
           const l=u*t+.007,r=v*t-.007,L=u*T+.007,R=v*T-.007
           const A=at(l,lo,D+b),B=at(r,lo,D+b),C=at(R,hi,E+b),F=at(L,hi,E+b)
           face(A,B,C,F,m.boss)
           face(A,at(l,lo,D-.083),at(L,hi,E-.083),F,m.boss)
           face(B,C,at(R,hi,E-.083),at(r,lo,D-.083),m.boss)
           face(A,B,at(r,lo,D-.067),at(l,lo,D-.067),0x94877d)
           face(C,F,at(L,hi,E-.067),at(R,hi,E-.067),0xbaa995)
        }
        for(const j of sides)face(at(t*j,lo,D-.044),at(t*j,lo,back),at(T*j,hi,back),at(T*j,hi,E-.044),m.boss)
     }
     if((s===A)===(d<0)){
        // Trustees tablet above the post-war reconstruction plate.
        tablet(0,0,704,484,0,2.258,1.97,1.349)
        tablet(0,496,512,278,0,1.052,1.546,.841)
        block(0,1.498,.138,2.426,.093,.25,edge)
        block(0,1.538,.173,2.411,.027,.245,gilt)
        block(0,1.463,.152,2.342,.027,.257,0x685a4f)
        block(0,2.985,.161,2.201,.093,.208,edge)
        block(0,3.022,.159,2.241,.023,.238,gilt)
        for(const side of sides){
           const x=side*1.046
           block(x,2.256,.126,.083,1.361,.133,0x5b4f43)
           pipe(x,1.672,.202,x,2.84,.202,.018,gilt)
           pipe(x,1.677,.24,x,2.816,.24,.014,edge)
           // Small cast acanthus scrolls and a pitched cap.
           for(let [h,r,sign] of [[1.676,.107,1],[2.768,.04,-1]]){
              const n=r>.05?14:8
              for(let i=0;i<n;i++){
                 function q(t){
                   const R=r*(1-.814*t),a=PI*(1+2.295*t)
                   return [x+side*(r+R*Math.cos(a)),h-sign*R*Math.sin(a),.229]
                 }
                 pipe(...q(i/n),...q((i+1)/n),r*.164,gilt,4)
              }
           }
           const p=.257
           face(P(0,3.032,p),P(side*1.157,3.038,p),P(0,3.142,p),P(0,3.142,p),dark)
           pipe(0,3.148,p,side*1.178,3.035,p,.024,gilt)
           pipe(0,3.124,p+.007,side*1.086,3.021,p+.007,.016,edge)
           for(let j of sides){
              const x=side*.728,v=1.052+j*.364
              pipe(x-side*.056,v+j*.041,.223,x+.033*side,v-j*.037,.223,.016,gilt)
           }
        }
     }else{
        tablet(712,0,432,350,0,1.926,1.514,1.224)
        tablet(520,497,287,223,-1.247,2.339,.548,.421)
        tablet(815,497,329,253,1.244,2.343,.602,.468)
        tablet(712,358,301,126,-1.247,1.823,.533,.233)
     }
     // The datestones on both towers carry the same year although the
     // New York tower's cap was completed later. Give the numerals depth.
     const t=73.965-H,cream=0xbaa48e,warm=0xccb59d
     block(0,t,-.586,2.601,.898,.549,0xc7b6a6)
     block(0,t,-.294,2.531,.831,.069,0xd2c4ae)
     const digits=[
       [[-.117,.224],[.024,.286],[.024,-.281]],
       [[0,-.012],[.159,.083],[.152,.222],[.07,.292],[-.073,.292],[-.153,.222],[-.162,.088],[0,-.012],[.153,-.083],[.162,-.217],[.07,-.282],[-.079,-.282],[-.166,-.208],[-.162,-.079],[0,-.012]],
       [[-.174,.276],[.176,.276],[-.072,-.281]],
       [[.171,.282],[-.153,.282],[-.166,.011],[.074,.036],[.172,-.046],[.166,-.208],[.067,-.279],[-.093,-.279],[-.172,-.207]]
     ]
     for(let i=0;i<4;i++){
        const x=(i-1.5)*.568,points=digits[i]
        for(let j=1;j<points.length;j++){
           const [a,b]=points[j-1],[X,Y]=points[j]
           pipe(x+a,t+b,-.219,x+X,t+Y,-.219,.074,warm,4)
        }
     }
     for(const j of sides){
        const x=7.851*j
        block(x,t+.338,-.782,1.248,.968,1.011,cream)
        for(let n=0;n<3;n++){
           const y=t-.328+.14*n,W=1.471-.259*n,h=1.163-.213*n,D=-.329+.099*n
           block(x,y+h*.5,D,W,h,.176,n%2?cream:warm)
           face(P(x-W*.5,y,D+.087),P(x+W*.5,y,D+.087),P(x,y-W*.423,D+.087),P(x,y-W*.423,D+.087),n%2?cream:warm)
        }
     }
   }
   function tower(s){
     const granite=m.stone,band=0xc6b39a,cap=83.88
     if(k.night){
       const body=`
         float h=nxStone.y,station=917.-nxStone.z;
         float offset=min(abs(station-${A.toFixed(4)}),abs(station-${B.toFixed(4)}));
         if(offset<8.5&&h>5.){
           float skirt=smoothstep(5.,31.,h)*(1.-smoothstep(33.,42.,h));
           float wash=smoothstep(36.,45.,h)*(.357+.517*exp(-.027*max(0.,h-46.)));
           float top=smoothstep(72.,79.,h);
           float u=abs(nxStone.x);
           float bay=min(abs(u-13.82),u);
           float scatter=1.-smoothstep(1.,6.,bay);
           float face=.518+.427*abs(nxNormal.z)+.143*(1.-smoothstep(.63,1.,abs(nxNormal.x)));
           float fall=face-.364*max(.0,nxNormal.y);
           float raking=.12*exp2(-.1*(offset-4.5)*(offset-4.5))*max(0.,-nxNormal.y);
           nxLamp=diffuseColor.rgb*vec3(1.122,.811,.491)*fall*
                  (.237*skirt+wash*(.491+.509*scatter)+.202*top+raking);
         }
       `
       k.night.wash(granite,'Brooklyn granite',body)
       k.night.wash(m.boss,'Brooklyn granite',body)
       k.night.wash(m.plaque,'Brooklyn bronze',`
         float d=abs(nxStone.x);
         float h=nxStone.y-43.;
         float spot=exp2(-.397*d*d-.135*(h-2.3)*(h-2.3));
         nxLamp=diffuseColor.rgb*vec3(.681,.496,.304)*(.239+.827*spot);
       `)
       // Both passages bend around the centre pier. The bronze tablets
       // and gates interrupt the run of lyres for more than 70 metres.
       // Extend their warm light to each end of the two flanking paths.
       if(!far)for(const side of sides){
         for(const end of sides){
           const t=s+end*6.15
           k.night.light(...pt(side*3.29,floor(t)+3.068,t),0xffd68e,.866,'wash')
         }
         const t=s+side*22.6
         k.night.light(...pt(side*3.171,floor(t)+4.061,t),0xffdcad,.821,'bridgeWash')
       }
       for(const j of sides)k.night.light(...pt(j*14.7,82.86,s),0xffc16c,1.8,'strand')
     }
     const spring=base+23.8,tip=base+117*ft,top=79.94,halfD=4.55,pier=2.70,hole=33.8*ft
     const center=pier+hole/2,outside=pier+hole
     // Rounded cutwaters, stepped course at the windward end and battered bases.
     box(0,.4,s,39,4.35,16.36,granite)
     taper(0,s,2.5,base-2.1,38.8,16.2,34,10.65,granite)
     box(0,base-1.33,s,34.5,1.65,11,granite)
     box(0,base-.46,s,34.85,.3,11.31,band)
     for(const i of sides){
       if(!far){
         for(const end of sides){
           const x=i*19.7,S=s+end*2.87
           rod(x,-1.6,S,x,2.58,S,2.33,0x9d8a73,8)
         }
         box(i*19.8,.41,s,3.59,4.27,6.03,granite)
         box(i*17.4,2.75,s,4.51,.51,15.18,band)
       }
       const X=i*(outside+2.02)
       taper(X,s,base-.38,spring,4.05,10.45,3.98,halfD*2,granite)
       box(X,(spring+top)/2,s,4.04,top-spring,halfD*2,granite)
       if(!far){
         box(X,base+.5,s,4.22,1.77,10.69,granite)
         box(X,base+1.43,s,4.45,.24,10.87,band)
         box(X,spring-.39,s,4.24,.60,9.74,granite)
         box(X,spring-.04,s,4.49,.20,9.86,band)
         for(const dir of sides){
           const S=s+dir*4.56
           taper(X,S,base+1.48,spring-.65,3.18,1.82,2.77,.88,granite)
           box(X,(spring+top)/2,s+dir*4.62,2.73,top-spring,.53,granite)
           if(near){
             for(const a of sides)box(X+a*1.18,spring+9,s+dir*4.93,.24,17.72,.13,band)
             box(i*(outside+.21),base+12.34,s+dir*4.72,.42,20.86,.58,band)
           }
         }
       }
     }
     // The walking lanes flank this centre pier.
     box(0,(base+top)/2-.19,s,pier*2,top-base+.38,halfD*2,granite)
     if(!far){
       box(0,base+1.651,s,5.57,4.072,10.88,granite)
       box(0,base+3.687,s,5.63,.221,11.068,band)
       taper(0,s,base+3.72,base+10.881,4.273,11.027,3.091,10.649,granite)
       box(0,spring-.27,s,5.79,.6,10.08,band)
       for(const dir of sides){
         box(0,base+12,s+dir*4.88,3.096,23.15,.806,granite)
         box(0,(spring+top)/2,s+dir*4.79,2.99,top-spring,.72,granite)
       }
     }
     // Pointed paired arches, each half a circular arc tangent to its jamb.
     const run=hole/2,H=tip-spring,rad=(run*run+H*H)/(2*run),theta=Math.asin(H/rad)
     const n=near?20:mid?11:5
     for(const i of sides)for(const e of sides){
       const X=center*i
       function arc(a,d=0){return [X+e*(run-rad+(rad+d)*Math.cos(a)),spring+(rad+d)*Math.sin(a)]}
       for(let j=0;j<n;j++){
         const a=j*theta/n,c=(j+1)*theta/n,[x,y]=arc(a),[u,v]=arc(c)
         face(pt(x,y,s-halfD),pt(u,v,s-halfD),pt(u,v,s+halfD),pt(x,y,s+halfD),granite,rad*(c-a),2*halfD,j*rad*(c-a),0)
         for(const dir of sides){
           const f=s+dir*halfD
           face(pt(x,y,f),pt(u,v,f),pt(u,top,f),pt(x,top,f),granite,u-x,top-y,x,y,true)
           if(!far){
             const [p,q]=arc(a,.74),[r,t]=arc(c,.74),D=f+dir*(j===n-1?.36:.225)
             face(pt(x,y,D),pt(u,v,D),pt(r,t,D),pt(p,q,D),j%3===0?0xb8a38a:j%3===1?0xd1bea3:0xc2ad8d)
             face(pt(x,y,D),pt(u,v,D),pt(u,v,f),pt(x,y,f),0x93806c)
             face(pt(p,q,D),pt(r,t,D),pt(r,t,f),pt(p,q,f),0x907963)
             if(near)rod(x,y,D,p,q,D,.019,0x766653,3)
           }
         }
       }
     }
     box(0,80.15,s,34.35,.46,9.77,band)
     box(0,81.48,s,33.91,2.29,9.38,granite)
     box(0,82.78,s,34.55,.42,9.87,band)
     box(0,83.19,s,34.09,.42,9.44,granite)
     for(const X of [-14.78,0,14.78]){
       box(X,83.51,s,4.36,.74,9.88,granite)
       if(!far){
         box(X,83.85,s,4.62,.16,10.07,band)
         for(const i of sides)box(X,81.34,s+i*4.83,3.06,2.03,.52,granite)
       }
     }
     if(!far){
       for(const i of sides){
         box(0,79.56,s+i*4.62,33.75,.29,.46,0xab9275)
         for(let x=-15.5;x<=15.5;x+=1.03)box(x,82.36,s+i*4.74,.38,.46,.27,band)
       }
     }
     if(near){
       // Cable saddles and a low maintenance handrail are legible from
       // flight. Small projector housings sit behind the cornice edge.
       for(const j of sides){
         for(let a of [2.16,14.36]){
           const x=j*a
           box(x,83.914,s,.853,.22,7.66,dark)
           box(x,84.105,s,.667,.252,5.977,0x806e5b)
           for(const i of sides)for(let h of [83.97,84.16])rod(x+i*.344,h,s-3.021,x+i*.344,h,s+3.021,.048,bronze,4)
         }
         const S=s+j*4.485
         for(let i=0;i<=12;i++)vert(-16.087+2.681*i,S,83.22,84.791,.044,dark,3)
         for(let h of [84.33,84.752])rod(-16.137,h,S,16.137,h,S,.044,bronze,4)
         for(let i of sides)for(let a of [5.391,8.011,10.632]){
           const x=i*a
           box(x,80.481,S+j*.327,.817,.207,.433,0x574f46)
           box(x,80.466,S+j*.548,.702,.112,.025,0xaea797)
         }
       }
     }
     vert(0,s,cap,cap+9,.111,0xe0d5bd,far?2:6)
     const steps=far?3:10
     for(let j=0;j<steps;j++){
       const point=(q,y)=>pt(q*4.1,cap+8.68+y-.24*q+.12*Math.sin(q*5),s+.51*Math.sin(q*9)*q)
       const a=j/steps,c=(j+1)/steps
       face(point(a,-2.24),point(c,-2.24),point(c,0),point(a,0),m.flag,1/steps,1,a,0)
     }
   }
   function supports(){
     for(const s of [L,R]){
       const z=s+(s===L?-16:16),Y=road(z)-1.71
       box(0,Y/2-.63,z,31.74,Y+1.33,39,m.stone)
       box(0,Y-.86,z,32.22,1.55,39.61,m.stone)
       box(0,Y+.06,z,32.68,.31,39.94,0xb7a58f)
       if(!far){
         box(0,1.23,z,32.49,2.84,39.78,m.stone)
         for(const j of sides){
           for(const dz of [-17,-10,-3,3,10,17]){
             box(j*15.91,Y*.49,z+dz,1,Y-.83,1.66,m.stone)
             box(j*15.98,Y-1.33,z+dz,1.21,.64,2.26,0xa6937d)
           }
           for(const x of [-12.84,-2.489,2.489,12.84]){
             const t=s+j*3
             box(x,road(t)+.97,t,1.24,2.08,4.3,0x76503d)
             box(x,road(t)+2.01,t,1.37,.17,4.37,0xb79375)
           }
         }
       }
     }
     // Leave the Park Row, Rose and Pearl Street crossings open.
     for(const s of [63,79,124,152,170,201,404,451,1657,1690,1728,1762,1796,1816]){
       if(extra&&s<112)continue
       const y=road(s)-1.57
       if(y<.23)continue
       for(const j of sides){
         const x=j*8.7
         box(x,y*.5-.15,s,2.21,y+.32,2.81,0x807365)
         if(!far){
           box(x,.22,s,2.67,.8,3.38,0x8d857b)
           box(x,y-.64,s,2.89,1.11,3.09,0xa69583)
         }
       }
       box(0,y-.23,s,25.86,.8,2.29,0x78655a)
     }
     // Regular masonry vaults, transverse barrel soffits and radial courses.
     for(const [begin,end,count] of [[207,394,14],[456,L-36,2],[R+36,1646,3]]){
       const d=(end-begin)/count,r=d*.408
       if(far){
         const h=road(begin)-1.53
         box(0,h*.5,(begin+end)/2,24.67,h,end-begin,m.stone)
         continue
       }
       for(let j=0;j<=count;j++){
         const t=begin+j*d,y=road(t)-1.4
         box(0,y*.5-.11,t,24.49,y+.31,d-2*r+.015,m.stone)
         for(const a of sides){
           box(a*12.34,y*.5-.08,t,.67,y+.19,d-2*r-.32,m.stone)
           box(a*12.42,.31,t,.88,.84,d-2*r+.15,0x887460)
         }
         if(j===count)break
         const s=t+d*.5,h=road(t)-3.01-r
         const n=near?14:8
         for(let i=0;i<n;i++){
           const a=i/n*PI,g=(i+1)/n*PI
           const [u,v]=[s-r*Math.cos(a),h+r*Math.sin(a)], [U,V]=[s-r*Math.cos(g),h+r*Math.sin(g)]
           face(pt(-12.24,v,u),pt(12.24,v,u),pt(12.24,V,U),pt(-12.24,V,U),m.stone,24.48,r*PI/n,0,i*r*PI/n)
           for(const dir of sides){
             const x=dir*12.24
             face(pt(x,v,u),pt(x,V,U),pt(x,road(U)-1.33,U),pt(x,road(u)-1.33,u),m.stone,U-u,road(u)-1.33-v,u,v,true)
             if(near){
               const X=dir*12.49,b=r+.54
               face(pt(X,v,u),pt(X,V,U),pt(X,h+b*Math.sin(g),s-b*Math.cos(g)),pt(X,h+b*Math.sin(a),s-b*Math.cos(a)),i%2?0xbaa285:0xad987e)
               face(pt(x,v,u),pt(x,V,U),pt(X,V,U),pt(X,v,u),0x8d7d68)
             }
           }
         }
         if(near)for(const j of sides)for(const e of sides){
           box(j*12.38,h-.14,s+e*(r+.43),.53,.27,1.31,0xbaa285)
           box(j*12.41,h-.37,s+e*(r+.55),1.01,.21,1.20,0x947f6b)
         }
       }
     }
   }
   function roadway(){
     const stations=[180,352,L,A,B,R,1640,1755,landing,finish]
     if(extra)stations.push(184.612,225.179)
     else stations.unshift(42)
     const n=far?10:mid?20:48
     for(let i=1;i<n;i++)stations.push(lerp(A,B,i/n))
     stations.sort((a,b)=>a-b)
     for(let i=1;i<stations.length;i++){
       const a=stations[i-1],z=stations[i],y=road(a),Y=road(z)
       prism(-13.05,13.05,a,z,y-.022,Y-.022,1.436,0x604f43)
       strip(-12.9,12.9,a,z,y,Y,m.road??0x48484a)
       for(const j of sides){
         if(!extra||j>0||a<184.6||a>225)rod(extra&&j>0&&a===180?12.698:12.51*j,y+.36,a,12.51*j,Y+.36,z,.49,0x928d80,far?1:4)
         if(!far){
           for(const x of [3.01,11.97])strip(x*j-.058,x*j+.058,a,z,y+.016,Y+.016,0xdad6c6)
           if(j<0){
             strip(-5.77,-3.21,a,z,y+.021,Y+.021,m.cycle??0x42655b)
             strip(-5.87,-5.76,a,z,y+.024,Y+.024,0xd6d3c6)
           }
           rod(3.01*j,y+.22,a,3.01*j,Y+.22,z,.32,0xa5a091,4)
           if(j===1)rod(-6.01,y+.17,a,-6.01,Y+.17,z,.26,0x989388,4)
           for(const dy of [-1.31,-.19])rod(j*13.03,y+dy,a,j*13.03,Y+dy,z,.14,red,4)
         }
       }
     }
     if(near){
       for(let s=extra?187:47;s<finish-4;s+=10){
         for(const x of [-9.01,6.383,9.317,-4.47]){
           const y=road(s)+.055,Y=road(s+3.11)+.055
           strip(x-.059,x+.059,s,s+3.11,y,Y,x===-4.47?0xe0bb64:0xddd9c8)
         }
       }
     }
   }
   function trusses(){
     // Four longitudinal trusses following the road alignment. The inner
     // truss upper chords lie just above the promenade between towers.
     const load=(s,inner)=>road(s)+(inner?4.68:4.45)
     for(const [a,z] of [[L,A-8],[A+8,B-8],[B+8,R]]){
       const count=far?9:Math.round((z-a)/(near?5.49:10.98))
       const span=near?10:34
       for(let n=0;n<count;n+=span)k.phases(function trussSection(){
         for(let i=n;i<Math.min(n+span,count);i++){
           const s=lerp(a,z,i/count),t=lerp(a,z,(i+1)/count)
           for(const side of sides)for(const inner of [false,true]){
             if(far&&inner)continue
             const x=side*(inner?2.61:12.85)
             const base=road(s)-.53,top=load(s,inner),Y=load(t,inner)
             rod(x,top,s,x,Y,t,far?.46:.212,red,far?2:4)
             if(far)continue
             rod(x,base,s,x,road(t)-.53,t,.172,dark,near?4:1)
             vert(x,s,base,top,.147,red,near?4:2)
             rod(x,i%2?top:base,s,x,i%2?road(t)-.53:Y,t,.143,bronze,near?4:2)
             if(near){
               const y=top+.159,H=Y+.159
               face(pt(x-.23,y,s),pt(x-.23,H,t),pt(x+.23,H,t),pt(x+.23,y,s),m.rivets,t-s,1,s,0)
               face(pt(x-.23,y-.043,s),pt(x-.23,y,s),pt(x-.23,H,t),pt(x-.23,H-.043,t),light)
               face(pt(x+.23,y-.043,s),pt(x+.23,y,s),pt(x+.23,H,t),pt(x+.23,H-.043,t),light)
               // The rolled web lies on the inner face of the upper
               // chord. A continuous lap and the hatched edge below catch
               // light separately from the rivet courses on its face.
               if(inner){
                 const u=x-side*.157,v=x-side*.225
                 face(pt(u,top-.153,s),pt(u,Y-.153,t),pt(u,Y+.137,t),pt(u,top+.137,s),m.rivets,t-s,1,s,0)
                 face(pt(u,top-.15,s),pt(u,Y-.15,t),pt(v,Y-.15,t),pt(v,top-.15,s),bronze)
                 face(pt(v,top-.176,s),pt(v,Y-.176,t),pt(v,Y-.15,t),pt(v,top-.15,s),light)
                 const U=u-side*.019,F=road(s)+4.68
                 face(pt(U,F-.134,s-.146),pt(U,F-.134,s+.146),pt(U,F+.138,s+.146),pt(U,F+.138,s-.146),0x765746)
                 for(let a of sides)for(let b of sides){
                   rod(U,F+.078*a,s+.073*b,U-side*.024,F+.078*a,s+.073*b,.024,0x92715b,3)
                 }
               }
               if(!inner){
                 rod(x,i%2?base:top,s,x,i%2?Y:road(t)-.53,t,.063,dark,2)
               }
             }
           }
           if(near){
             rod(-13,road(s)-1.38,s,13,road(s)-1.38,s,.174,red,4)
             for(const j of sides){
               const x=2.625*j,h=road(s)+4.65
               face(pt(x,h-.77,s),pt(x,h+.09,s-.43),pt(x,h+.09,s+.43),pt(x,h-.69,s+.14),bronze)
             }
           }
         }
       })
     }
   }
   function cables(){
     const cableY=s=>{
       if(s>=A&&s<=B)return 44.47+38.89*((s-C)/half)**2
       const t=(s<A?s-L:R-s)/(A-L)
       return 28.82+54.54*t-41*t*(1-t)
     }
     function cableX(s,inner){
       const d=dist(s)
       return inner?lerp(2.16,2.54,sat((d-7)/118)):lerp(14.36,12.83,sat(d/182))
     }
     for(const [a,z] of [[L,A],[A,B],[B,R]]){
       // Follow the same cable curves at every distance, independent
       // of the segment count chosen for the stainless wire.
       if(k.night){
         const lamps=Math.round((z-a)/12.8)
         for(let i=0;i<lamps;i++){
           const s=lerp(a,z,(i+.5)/lamps)
           for(const j of sides)k.night.light(...pt(j*cableX(s,false),cableY(s)+.61,s),
             0xffdea7,1.379,'strand')
         }
       }
       const count=far?(a===A?16:10):mid?(a===A?48:28):(a===A?176:102)
       const span=near?6:38
       for(let n=0;n<count;n+=span)k.phases(function cableSection(){
         for(let i=n;i<Math.min(n+span,count);i++){
           const s=lerp(a,z,i/count),t=lerp(a,z,(i+1)/count)
           const y=cableY(s),Y=cableY(t),deck=road(s)
           for(const j of sides)for(const inner of [true,false]){
             if(far&&inner)continue
             const x=j*cableX(s,inner),X=j*cableX(t,inner),col=inner?0xa9907f:cable
             rod(x,y,s,X,Y,t,far?.56:mid?.28:.20,col,near?(inner?7:5):mid?4:2)
             if(near&&inner&&dist(s)>5){
               // Service handline and its uprights above the saddle band.
               rod(x,y+1.153,s,X,Y+1.153,t,.025,wire,2)
               if(i%2===0)vert(x,s,y+.12,y+1.199,.043,bronze,3)
             }
             if(dist(s)<(inner?34:7))continue
             if(far){
               vert(x,s,deck,y,.152,wire,1)
               continue
             }
             const end=j*(inner?2.64:12.85)
             rod(x,y,s,end,deck+.82,s,near?.032:.058,near&&inner?m.strands:wire,near&&inner?5:2)
             if(near){
               const collar=.117/(t-s)
               rod(lerp(x,X,-collar),lerp(y,Y,-collar),s-.117,lerp(x,X,collar),lerp(y,Y,collar),s+.117,.262,inner?0xb79c84:0x796854,inner?6:4)
               if(inner&&dist(s)>54&&y-floor(s)>1.061){
                 const h=floor(s),z=(h-deck-.82)/(y-deck-.82)
                 const U=lerp(end,x,z),D=(x-end)/(y-deck-.82)
                 // Steel socket, split lug and keeper around the lower
                 // part of each exposed suspender next to the walkway.
                 rod(U+D*.531,h+.531,s,U+D*.927,h+.927,s,.067,bronze,5)
                 for(let k of sides)rod(U+D*.273,h+.273,s+.048*k,U+D*.627,h+.627,s+.031*k,.038,dark,4)
                 rod(U+D*.308,h+.308,s-.113,U+D*.308,h+.308,s+.113,.04,light,6)
                 rod(U+D*.889,h+.889,s,U+D*.954,h+.954,s,.078,0x846451,5)
               }
               if(inner&&dist(s)>41&&dist(s)<169&&y-floor(s)>3.62){
                 // Protective panels are laced to the actual suspenders.
                 // Use absolute height on both sides of the bay so the
                 // horizontal strands agree when viewed obliquely.
                 const D=(x-end)/(y-deck-.82),F=(X-end)/(Y-road(t)-.82)
                 const bot=floor(s)+1.37,Bot=floor(t)+1.37
                 const hi=min(bot+6.81,y-.186),Hi=min(Bot+6.81,Y-.186)
                 if(Hi>Bot+.16){
                   const u=x-D*(y-bot),v=X-F*(Y-Bot),p=x-D*(y-hi),q=X-F*(Y-Hi)
                   face(pt(u,bot,s),pt(v,Bot,t),pt(q,Hi,t),pt(p,hi,s),m.net,t-s,1,s,0,true)
                   rod(u,bot,s,v,Bot,t,.022,0x8c6b51,3)
                   if(hi<y-.24)rod(p,hi,s,q,Hi,t,.018,0x8c6b51,2)
                   // Plain and crimped edges of the keeper, then the pin
                   // through the knuckle and the washer on its outer face.
                   rod(u-D*.071,bot-.071,s,u+D*.074,bot+.074,s,.056,dark,4)
                   rod(u-.081,bot,s,u+.081,bot,s,.031,light,4)
                 }
               }
               if(inner&&y-floor(s)<8){
                 rod(x-.238,y-.213,s,x+.238,y-.213,s,.064,dark,4)
                 rod(x,y+.21,s,x,y-.464,s,.084,bronze,5)
                 box(x,y+.207,s,.21,.093,.245,light)
                 rod(x-.174,y-.421,s,x+.174,y-.421,s,.051,light,4)
               }
             }
           }
           if(near&&i%5===0&&dist(s)>36&&y-floor(s)>4.12){
             // Tie rods and a centre turnbuckle between inner cables.
             const x=cableX(s,true),h=y-.087
             rod(-x,h,s,x,h,s,.022,0x765c4b,3)
             rod(-.23,h,s,.23,h,s,.052,bronze,5)
           }
           if(!far&&dist(s)>36&&i%(near?11:4)===0&&y-floor(s)>5){
             for(const side of sides){
               const x=cableX(s,true)*side,X=cableX(s,false)*side
               rod(x,y,s,X,y,s,.04,wire,near?3:2)
             }
           }
         }
       })
     }
     if(near)k.phases(function cableShields(){
       // Circular guards where the strands drop through the span.
       // Their planes follow the slope of the adjacent suspension cable.
       for(const a of [A,B])for(const d of sides)for(const j of sides){
         const s=a+d*128.91,x=j*cableX(s,true),y=cableY(s)
         const slope=(cableY(s+.4)-cableY(s-.4))/.8,n=24
         const at=(r,i)=>{
           const t=i*PI*2/n,b=r*Math.cos(t)/Math.sqrt(1+slope*slope)
           return pt(x+r*Math.sin(t),y+b,s-b*slope)
         }
         for(let i=0;i<n;i++){
           for(const r of [1.473,.963,.495])line(at(r,i),at(r,i+1),r>1?.019:.008,bronze,1)
           line(at(.183,i),at(1.473,i),i%3?.009:.019,i%3?dark:bronze,1)
         }
       }
     })
     k.phases(function stays(){
       // Inclined stays rise in four separate fans on both faces of each
       // tower. Keep the inner fan clear of the widened observation decks.
       for(const tower of [A,B])for(const direction of sides)for(const j of sides)for(const inner of [true,false]){
         if(far&&inner)continue
         const n=far?6:mid?14:25
         for(let i=0;i<n;i++){
           const f=i/(n-1),length=lerp(inner?35:20,183,f)
           const s=tower+direction*length,x=j*(inner?2.59:12.89)
           const topX=j*(inner?1.84:14.68),topY=77.57+f*3.11,t=tower+direction*4.79
           rod(topX,topY,t,x,road(s)+.41,s,far?.136:mid?.067:.042,near&&inner?m.strands:wire,far?1:mid||!inner?2:5)
           if(near){
             const height=road(s)+.41
             rod(x,height,s,lerp(x,topX,.038),lerp(height,topY,.038),lerp(s,t,.038),.081,0x655345,4)
             if(inner&&i>0){
               // Split sleeves and bright rims just above the bolt seats.
               const f=sat((floor(s)+1.639-height)/(topY-height))
               const at=f=>pt(lerp(x,topX,f),lerp(height,topY,f),lerp(s,t,f))
               const len=.083/Math.hypot(topX-x,topY-height,t-s)
               line(at(f-len*1.39),at(f+len*1.39),.066,0x776252,5)
               line(at(f+len*.24),at(f+len*.78),.081,0xae9177,5)
             }
           }
         }
       }
     })
   }
   function walkDeck(){
     const knots=[start,15,40,42,70,141,180,352,L-28,L-12,L,L+12,L+38,C-38,C-12,C,C+12,C+38,R-38,R-12,R,R+12,R+26,1640,1714,1755,landing,finish]
     for(const t of [A,B])for(const dir of sides)for(const d of [0,21,33,34,83,89,129])knots.push(t+dir*d)
     const nodes=Array.from(new Set(knots)).sort((a,b)=>a-b)
     const span=near?3:9
     for(let n=1;n<nodes.length;n+=span)k.phases(function deckSection(){
       for(let a=n;a<Math.min(n+span,nodes.length);a++){
         const s0=nodes[a-1],s1=nodes[a]
         const count=Math.ceil((s1-s0)/(near?5.6:mid?16:46))
         for(let i=0;i<count;i++){
           const s=lerp(s0,s1,i/count),t=lerp(s0,s1,(i+1)/count),y=floor(s),Y=floor(t),u=width(s),v=width(t)
           // Herringbone-free transverse timber planks laid level across each
           // station. Their texture must not stretch through the tower flares.
           const mat=s>=L-28&&t<=R+26?m.wood:m.concrete
           face(pt(-u,y,s),pt(u,y,s),pt(v,Y,t),pt(-v,Y,t),mat,2*u,t-s,-u,s,false,true)
           if(!far)face(pt(-u,y-.34,s),pt(u,y-.34,s),pt(v,Y-.34,t),pt(-v,Y-.34,t),dark)
           for(const j of sides){
             const bay=j<0&&s>=15&&t<=40
             const x=u*j-(bay?.824:0),X=v*j-(bay?.824:0)
             if(bay)face(pt(x,y,s),pt(-u,y,s),pt(-v,Y,t),pt(X,Y,t),mat,.824,t-s,x,s,false,true)
             if(s<141||t>1714){
               const low=s<42?-.13:road(s)-.12,lowT=t<=42?-.13:road(t)-.12
               face(pt(x,low,s),pt(X,lowT,t),pt(X,Y,t),pt(x,y,s),m.concrete,t-s,y-low,s,0,true)
             }else face(pt(x,y-.34,s),pt(X,Y-.34,t),pt(X,Y,t),pt(x,y,s),red)
             if(far)continue
             const h=y+1.17,H=Y+1.17
             const approachIron=s<114
             const rail=approachIron?0x242c29:bronze,post=approachIron?0x242926:red,lip=approachIron?0x3d403b:light
             const classic=dist(s)<32||s<L-8||s>R+8
             if(!near||classic)rod(x,h,s,X,H,t,near?.059:.107,lip,near?5:2)
             if(near){
               const w=Math.hypot(t-s,X-x)
               const screen=approachIron?m.iron:classic?m.uprights:m.rail
               face(pt(x,y+.044,s),pt(X,Y+.044,t),pt(X,H-.042,t),pt(x,h-.042,s),screen,w,1,s,0)
               rod(x,y+.088,s,X,Y+.088,t,.091,rail,4)
               if(classic)rod(x,h-.24,s,X,H-.24,t,.038,rail,4)
               else{
                 // The bridge has flat steel coping, with a folded lap
                 // in front and rivet rows either side of the walkway.
                 const u=x-j*.085,v=X-j*.085,b=x+j*.098,B=X+j*.098
                 face(pt(u,h+.046,s),pt(v,H+.046,t),pt(B,H+.046,t),pt(b,h+.046,s),m.rivets,w,1,s)
                 face(pt(u,h-.062,s),pt(v,H-.062,t),pt(v,H+.03,t),pt(u,h+.03,s),0xb4947d)
                 face(pt(b,h-.053,s),pt(B,H-.053,t),pt(B,H+.046,t),pt(b,h+.046,s),0x8c6e5b)
                 face(pt(u,h-.062,s),pt(v,H-.062,t),pt(X,H-.062,t),pt(x,h-.062,s),0x564137)
                 face(pt(u,h+.03,s),pt(v,H+.03,t),pt(v,H+.046,t),pt(u,h+.046,s),0xccac92)
                 // On the underside one sees the dark return of a plate.
                 face(pt(x-j*.032,h-.157,s),pt(X-j*.032,H-.157,t),
                      pt(X-j*.032,H-.064,t),pt(x-j*.032,h-.064,s),0x694e3e)
               }
               vert(x,s,y-.22,classic?h+.061:h+.025,.092,post,4)
               vert((x+X)/2,(s+t)/2,(y+Y)/2-.083,(h+H)/2,.059,post,4)
               if(!classic){
                 // Doubler plates. Set them proud of the rolled verticals.
                 const cap=x-j*.073
                 for(const e of [.148,.96]){
                   face(pt(cap,y+e-.061,s-.176),pt(cap,y+e-.061,s+.176),
                        pt(cap,y+e+.061,s+.176),pt(cap,y+e+.061,s-.176),m.rivets,.44,1,s)
                 }
               }
             }else vert(x,s,y,h,.086,post,1)
           }
           if(near&&i===0&&s0>L-30&&s1<R+35&&dist(s)>36){
             strip(-u,u,s,s+.075,y+.012,y+.012,0x504e46)
           }
           if(!far&&s>=141&&t<=1714&&dist(s)>38){
             const ht=y-road(s)
             if(ht>.5&&i%(near?2:1)===0)box(0,road(s)+ht*.48,s,3.64,ht*.96,near?.22:.14,bronze)
           }
         }
       }
     })
   }
   function plankFurniture(){
     if(!near)return
     // Flat timber seats, rounded backs, cast side frames and small
     // fixing plates. Keep individual legs level with their own boards.
     const iron=0x363734,shoe=0x595247,slat=0x654738
     for(const s of benchRows){
       const x=width(s),h=floor(s)
       for(let i=0;i<5;i++){
         const U=x-.612+.096*i
         box(U,h+.477,s,.084,.049,2.224,i%2?0x795848:slat)
       }
       for(let i=0;i<4;i++){
         const U=x-.168+.013*i
         box(U,h+.565+i*.098,s,.054,.088,2.228,i%2?slat:0x725448)
       }
       for(const d of sides){
         const t=s+d*.861,b=floor(t)
         for(const u of [x-.563,x-.204]){
           box(u,b+.021,t,.144,.045,.131,shoe)
           rod(u,b+.02,t,(x-.356)*.46+u*.54,h+.436,t,.049,iron,5)
         }
         rod(x-.151,h+.42,t,x-.632,h+.42,t,.049,iron,6)
         rod(x-.199,h+.411,t,x-.12,h+.932,t,.035,iron,5)
         rod(x-.16,h+.669,t,x-.549,h+.669,t,.034,iron,6)
         rod(x-.551,h+.669,t,x-.607,h+.603,t,.036,iron,5)
         vert(x-.607,t,h+.412,h+.604,.036,iron,5)
         for(let j=0;j<4;j++){
           const u=x-.168+.013*j
           rod(u-.043,h+.566+j*.098,t,u,h+.566+j*.098,t,.014,shoe,4)
         }
       }
     }
   }
   function furnishings(){
     if(!near)return
     // An outward bay keeps the cast iron benches alongside the existing
     // route, clear of the movement envelope and pedestrian spline.
     for(let s of [15,40]){
       const y=floor(s)
       box(-3.062,y+.5,s,.837,1.028,.212,m.stone)
       box(-3.062,y+1.018,s,.905,.089,.295,0xafa498)
       box(-3.062,y-.736,s,.847,1.47,.203,m.concrete)
     }
     for(let s of [17.51,21.81,26.11,30.41,34.71,37.923]){
       const y=floor(s),teak=m.teak
       for(let i=0;i<5;i++)box(-3.218+i*.099,y+.463,s,.088,.046,2.14,teak)
       for(let i=0;i<4;i++)box(-3.266-i*.022,y+.61+i*.112,s,.044,.1,2.14,teak)
       for(let a of [-.849,.849]){
         const t=s+a,g=floor(t)
         for(let x of [-3.245,-2.824]){
           rod(x,g-.039,t,x+(x< -3?.113:-.093),y+.449,t,.036,0x292e2b,5)
           box(x,g+.019,t,.156,.038,.116,0x464740)
           vert(x+.061,t,g+.035,g+.056,.015,0x918572,5)
         }
         rod(-3.262,y+.391,t,-2.773,y+.391,t,.049,0x2e302c,6)
         rod(-3.274,y+.428,t,-3.372,y+.968,t,.036,0x2e302c,6)
         rod(-3.235,y+.672,t,-2.824,y+.672,t,.032,0x353834,5)
         rod(-2.824,y+.672,t,-2.787,y+.613,t,.035,0x353834,5)
         rod(-2.787,y+.613,t,-2.825,y+.473,t,.036,0x353834,5)
         for(let i=0;i<4;i++){
           const x=-3.231-i*.022,h=y+.61+i*.112
           rod(x-.023,h,t,x+.005,h,t,.014,0x786652,5)
         }
       }
     }
     // Raised perforated guards where the main cables approach the deck.
     for(const j of sides)for(const [a,b] of [[L-8,L+38],[C-65,C+65],[R-38,R+8]]){
       const n=Math.ceil((b-a)/2.59)
       for(let i=0;i<n;i++){
         const s=lerp(a,b,i/n),t=lerp(a,b,(i+1)/n)
         const x=j*(width(s)+.083),X=j*(width(t)+.083),y=floor(s),Y=floor(t)
         const w=Math.hypot(t-s,X-x),H=2.256
         const high=s=>1.26+min(.99,.53*min(abs(s-a),abs(s-b)))
         const e=high(s),f=high(t)
         face(pt(x,y+.11,s),pt(X,Y+.11,t),pt(X,Y+f,t),pt(x,y+e,s),m.mesh,w,H-.11,s,0,true)
         vert(x,s,y+.082,y+e+.046,.046,bronze,4)
         rod(x,y+e,s,X,Y+f,t,.051,bronze,4)
         if(i===n-1)vert(X,t,Y+.082,Y+f+.046,.046,bronze,4)
         // Outward-leaning mesh cap below the passing strand.
         const u=x+j*.354,v=X+j*.354
         if(min(e,f)>1.78){
           face(pt(x,y+e,s),pt(X,Y+f,t),pt(v,Y+f+.312,t),pt(u,y+e+.312,s),m.mesh,w,.47,s,0)
           rod(u,y+e+.312,s,v,Y+f+.312,t,.042,red,3)
           rod(x,y+e,s,u,y+e+.312,s,.037,bronze,3)
         }
       }
     }
     // Inclined cast-bronze panels at the four skyline corners. The
     // back edge overhangs the railing, leaving the entire path usable.
     for(const a of [A,B])for(const d of sides)for(const j of sides){
       const x=6.55*j,s=a+d*15.64
       const nearX=x-j*.061,farX=x+j*.312,ink=0x455649
       for(let i of sides){
         const t=s+i*1.63,H=floor(t)
         vert(x,t,H-.105,H+1.481,.079,bronze,6)
         vert(x,t,H+1.468,H+1.534,.112,dark,6)
         vert(x,t,H+1.518,H+1.598,.078,light,8)
         finial(x,t,H+1.598,.078,light)
         rod(nearX,H+1.187,t,farX,H+1.451,t,.057,dark,4)
       }
       const t=s+j*1.58,v=s-j*1.58,y=floor(t),Y=floor(v)
       // From the deck, screen right points south when facing +x.
       face(pt(nearX,y+1.203,t),pt(nearX,Y+1.203,v),pt(farX,Y+1.468,v),pt(farX,y+1.468,t),
           m.plaque,1020/1152,140/1088,2/1152,j>0?18/1088:162/1088)
       rod(nearX,y+1.176,t,nearX,Y+1.176,v,.045,ink,4)
       rod(farX,y+1.443,t,farX,Y+1.443,v,.045,ink,4)
     }
   }
   function details(){
     if(k.night){
       // A second, fainter line of points on the walkway is visible
       // below the suspended strand from the surrounding waterfront.
       for(let i=0,s=21;s<finish-8;i++,s+=22.08){
         if(dist(s)<35)continue
         const x=(i%2?-1:1)*(width(s)+.075)
         k.night.light(...pt(x,floor(s)+4.397,s),0xffc577,1.072,'deck')
       }
       // Warm reflections on the edge truss below the boardwalk and
       // lamplit handrails. Use the engineering station and sag curve
       // to keep this wash below the suspended wires.
       k.night.wash(m.steel,'Brooklyn girder',`
          float s=917.-nxStone.z;
          float u=abs((s-${C.toFixed(4)})/${half.toFixed(4)});
          float roadY=u<1.?37.68+4.52*(1.-u*u):37.68-(u-1.)*8.69;
          float above=nxStone.y-roadY;
          float crossing=1.-smoothstep(2.11,2.47,u);
          float lateral=abs(nxStone.x);
          float iron=smoothstep(7.8,12.67,lateral)*exp2(-.271*above*above);
          float rail=(1.-smoothstep(2.4,7.,lateral))*exp2(-.448*(above-4.51)*(above-4.51));
          float post=.5+.5*cos((s-21.)*.284565);
          float light=iron*(.127+.137*post)+rail*.078;
          float facet=.574+.426*max(.0,nxNormal.y);
          nxLamp=diffuseColor.rgb*vec3(1.06,.811,.597)*crossing*light*facet;
       `)
     }
     if(far)return
     function panel(x,y,s,w,dir,row){
       const h=w/4,z=s-dir*.064
       box(x,y,s,w+.049,h+.042,.086,0x575b56)
       face(pt(x-dir*w/2,y-h/2,z),pt(x+dir*w/2,y-h/2,z),pt(x+dir*w/2,y+h/2,z),pt(x-dir*w/2,y+h/2,z),m.sign,.997,.246,.0015,.752-row*.25)
     }
     // Signs facing the promenade and transverse vehicle gantries. Posts
     // stay outside the pedestrian envelope on the masonry approach.
     for(const [s,d,row] of [[13,1,0],[finish-4,-1,3]]){
       if(extra&&s===13)continue
       const h=floor(s)+3.07
       for(const j of sides){
         const x=j*2.74
         vert(x,s,floor(s)-.16,h+.27,.085,0x494940,near?7:2)
         vert(x,s,floor(s)-.18,floor(s)+.66,.149,0x3a3d3a,near?7:2)
       }
       rod(-2.81,h+.15,s,2.81,h+.15,s,.094,0x4b4c44,6)
       rod(-2.73,h-.23,s,2.73,h-.23,s,.053,0x696858,4)
       panel(0,h,s-d*.1,3.35,d,row)
     }
     for(const [s,d] of [[341.8,-1],[462.6,-1],[153,1],[1725,-1]]){
       const y=road(s)
       for(const x of [3.28,12.5]){
         vert(x*d,s,y+.31,y+6.61,.141,0x767a70,6)
         vert(x*d,s,y+.11,y+.61,.214,0x646255,6)
       }
       for(const h of [5.71,6.56])rod(d*3.12,y+h,s,d*12.69,y+h,s,.104,0x85857c,4)
       if(near)for(let j=0;j<10;j++){
         const x=3.25+j*.94
         rod(x*d,y+(j%2?6.56:5.71),s,(x+.94)*d,y+(j%2?5.71:6.56),s,.065,0x85857c,4)
       }
       panel(7.85*d,y+6.16,s-d*.142,6.83,d,d<0?1:2)
     }
     if(near)for(const [a,z] of [[extra?180:50,L-3],[R+3,finish-4]])k.phases(function approachRail(){
       for(let s=a;s<z;s+=6.1){
         const t=min(z,s+6.1),y=road(s),Y=road(t)
         for(const j of sides){
           if(extra&&j<0&&s>182&&s<225)continue
           vert(j*12.58,s,y+.51,y+1.27,.096,0xa18c77,4)
           rod(j*12.58,y+1.2,s,j*12.58,Y+1.2,t,.106,0xba9b78,4)
           rod(j*12.58,y+.91,s,j*12.58,Y+.91,t,.046,0x978c7f,4)
           // Shadow line of the lower girder flange and a conduit beneath.
           rod(j*13.16,y-.45,s,j*13.16,Y-.45,t,.068,0x684b39,4)
           vert(j*13.11,s,y-1.3,y-.22,.103,bronze,4)
         }
       }
     })
     // The historic lyre lanterns have a pendant milk-glass globe hung
     // from a rounded frame. A darker finish marks the concrete approach.
     function lamp(s,i){
       if(dist(s)<35||mid&&i%2)return
       const j=i%2?-1:1,x=j*(width(s)+.075),y=floor(s)
       k.night?.light(...pt(x,y+4.397,s),0xffdb9e,1.04,'bridge')
       const span=s>L-28&&s<R+26
       const post=span?0xa6866f:0x363935,edge=span?0xcfad90:0x55584e,shade=span?0x766052:0x212523
       vert(x,s,y-.26,y+3.862,.072,post,near?7:2)
       if(!near)return box(x,y+4.376,s,.32,.565,.312,m.light)
       // Cast shoulders, neck rings and a fluted plinth seated beyond the
       // walking envelope. The frame is an open lyre, with a pendant drum.
       const ring=(h,H,r,R,c,n=6)=>{
         const P=(a,b,v)=>pt(x+v*Math.cos(a*PI/n),y+b,s+v*Math.sin(a*PI/n))
         for(let a=1;a<2*n;a+=2)face(P(a,h,r),P(a+2,h,r),P(a+2,H,R),P(a,H,R),c)
       }
       for(const [h,H,r,R,c]of [[-.22,1.22,.158,.145,post],[1.22,1.31,.185,.185,edge],
          [1.31,1.51,.159,.087,post],[1.54,1.61,.14,.116,edge],[1.61,1.86,.124,.077,post],
          [1.888,1.942,.106,.105,edge],[2.071,2.137,.099,.102,shade],
          [3.571,3.64,.104,.104,edge],[3.64,3.802,.095,.118,post],[3.8,3.887,.157,.072,edge]]){
         ring(h,H,r,R,c)
       }
       const lyre=[[.026,3.817],[.171,3.852],[.276,3.951],[.308,4.082],
                   [.308,4.447],[.278,4.614],[.315,4.738]]
       for(const d of sides){
         for(let n=1;n<lyre.length;n++){
           const [u,h]=lyre[n-1],[v,H]=lyre[n]
           rod(x+u*d,y+h,s,x+v*d,y+H,s,n<4?.041:.035,post,4)
         }
         // Small outward-facing scrolls at the foot and lamp head.
         for(const [u,h,v,H]of [[.185,3.878,.311,4.026],[.311,4.026,.366,4.013],
                               [.281,4.581,.334,4.688],[.215,3.934,.286,4.015]]){
           rod(x+u*d,y+h,s,x+v*d,y+H,s,.021,edge,3)
         }
         rod(x+d*.159,y+4.65,s,x+d*.159,y+4.087,s,.011,shade,3)
       }
       // Rolled lower lip, pitched hood, vent and nickel-coloured cap.
       ring(4.698,4.713,.319,.469,shade,4)
       ring(4.713,4.742,.469,.471,edge,4)
       ring(4.742,4.923,.471,.269,post,4)
       ring(4.923,4.932,.269,.093,edge,4)
       ring(4.931,5.051,.112,.109,shade,4)
       ring(5.052,5.104,.145,.075,edge,4)
       vert(x,s,y+5.096,y+5.138,.043,post,6)
       finial(x,s,y+5.138,.044,edge)
       vert(x,s,y+4.496,y+4.706,.049,shade,6)
       rod(x-.209,y+4.601,s,x+.209,y+4.601,s,.028,post,4)
       ring(4.466,4.518,.176,.076,post,8)
       ring(4.438,4.473,.178,.178,edge,8)
       ring(4.149,4.438,.132,.149,m.light,10)
       ring(4.109,4.154,.158,.16,shade,8)
       ring(4.073,4.109,.054,.147,post,8)
       vert(x,s,y+4.014,y+4.079,.031,edge,5)
     }
     const lamps=[]
     for(let s=21;s<finish-8;s+=22.08)lamps.push(s)
     for(let n=0;n<lamps.length;n+=7)k.phases(function lyres(){
       for(let i=n;i<Math.min(n+7,lamps.length);i++)lamp(lamps[i],i)
     })
     if(near)k.phases(function bollards(){
       for(const x of [-2.18,2.18]){
         const y=floor(start)
         vert(x,start,y,y+1.22,.172,0x51473f,8)
         vert(x,start,y+.92,y+1.04,.177,0xe0d8c4,8)
         finial(x,start,y+1.22,.172,0x51473f)
       }
     })
   }
   k.group(b.x,0,b.z,b.ry,()=>{
     k.phases(function manhattanTower(){tower(A)},function brooklynTower(){tower(B)})
     if(near)for(const s of [A,B])for(const d of sides)k.phases(function towerBronze(){monuments(s,d)})
     k.phases(
       supports,roadway,trusses,cables,walkDeck,plankFurniture,furnishings,details)
     if(extra)k.phases(function cityApproach(){
       const f={k,m,b,near,mid,far,pt,box,vert,rod,strip,face,line,finial,floor,road,width,stage:k.phases}
       extra.highway(f)
       extra.fittings?.(f)
     })
     k.phases(seal)
   })
 }
 window.Landmarks||={}
 window.Landmarks.brooklyn={phased:true,phaseMid:true,phaseFar:true,init,road,absoluteY:true,get bins(){return window.BrooklynApproach?.plazaBins||[]},lon:-73.99736472,lat:40.706491035,north:136.2924774,w:48,depth:1834,walk,build,
   block(x,z,y){return onBench(x,917-z)&&y>floor(917-z)-.12||window.BrooklynApproach?.block?.(x,917-z,y)||false}
 }
})()
