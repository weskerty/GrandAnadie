// Eastern Rail Yard. Local origin is the centre of Vessel, north follows Tenth Ave.
// All references and inferred details are described in research/hudson.md.
;(()=>{
 const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos,abs=Math.abs
 const mix=(a,b,t)=>a+(b-a)*t,lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
 const at=(p,h)=>[p[0],h,p[1]],shift=(p,h)=>[p[0],p[1]+h,p[2]]
 // The narrow wedge of BIN 1090967 identifies the actual lift axis.
 const both=[-1,1],cache=new WeakMap(),routes=[],elevatorBearing=.464,origin=elevatorBearing-tau/5
 const first=1.152,climb=2.91
 // Extra depth at the base is on the plaza side, leaving the survey lift
 // axis and the opening above the oculus fixed. Keep two clear lanes at
 // the ends of every landing as the outer and inner flights alternate.
 const span=i=>6.98+13.11*(1-(1-i/15)**1.44)+.27*(1-i/15)
 const thickness=i=>2.03+.44*i/15,web=i=>.35-.262*i/15
 // Recede from the tight turn at the second landing. The lower
 // guide remains tangent to the parked cab at the oculus.
 const shaftRadius=i=>span(i)-thickness(i)-.13-.592*Math.min(1,Math.max(0,(i-.83)*.89),Math.max(0,(7-i)*.26))
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const bins=['1088961','1090391','1090967','1091590','1089411','1089323','1090871','1090809']
 const mall=[[55.7,-103.2],[164,-105.5],[163,55.85],[56.1,55.6],[51.6,52.8],[54.5,39.7],[45.8,40]]
 const gardens=[[-33,-21,12.5,5.2,-.397],[-40,20,18.17,6,.42],[-14,34,17,4.3,-.19],[-3,-59,8.43,22.66,.326],[12,-79,6.76,17,.4],[28,-32.61,4.933,8.94,.25],[38.59,27.677,4.6,13.92,-.217]]
 const pavilion=[[23,-59.4],[24.7,-58.8],[25.7,-58.4],[26.8,-57.9],[27.7,-57.3],[28.8,-56.5],[29.8,-55.8],[28.5,-40.1],[25.1,-43.8]]
 const t10=[[71,55.6],[142,55.6],[146.6,60.3],[146.5,96.3],[65.8,96.3],[58,81],[75.5,82],[74.7,77.7],[70.4,76.6]]
 const lobby35=[[-77,-101],[-73,-105],[-34,-105],[-30,-101],[-30,-53],[-34,-49],[-73,-49],[-77,-53]]
 const walls=[t10,lobby35,pavilion,
   rect(-77,47,-48,94),rect(-48,49,-7,91),[[-69.85,-5.4],[-68.07,-8],[-61.95,-3.4],[-63.73,-.72]]]
 // Single set of extents for the paving, bevelled edge and pedestrian surface.
 // The SE corner joins an existing +7 mm footway. Leave the outer arris
 // above that surface and slope gently up to the main granite field.
 const squareY=.102,edgeY=.019,apron=1.14
 const west=-77.775,east=47.315,north=-97.042,south=94.61
 const bogies=[[-44.917,2],[-26.23,4],[-7.543,2]],rails=[48.24,92.1]
 // The west glazing follows the slight angle of the plaza. Use one rigid
 // frame for the shop fronts, the escalator wells and the two-way lift.
 const shopA=Math.atan2(-143.2,-9.9),shopS=sin(shopA),shopC=cos(shopA)
 const hallX=22.31,halfHall=17.55,facadeL=Math.hypot(143.2,9.9)
 const shopLevels=[.116,8.2,13.073,17.946],edgeHeight=344.73
 const shop=(u,d)=>[50.75+shopC*(hallX+u)-shopS*d,-31.6-shopS*(hallX+u)-shopC*d]
 const inside=(x,z)=>[(x-50.75)*shopC-(z+31.6)*shopS-hallX,-(x-50.75)*shopS-(z+31.6)*shopC]
 const shopEntry=(u,d,y)=>{const [x,z]=shop(u,d);return {x,z,y}}
 const ticket=shopEntry(.92,26.38,shopLevels[3]),deck={x:156.652,z:-65.428,y:edgeHeight}
 const commonLift={r:1.61,building:'30 Hudson Yards',duration:6.5}
 const lifts=[
   {...commonLift,...ticket,name:'Edge',fromFloor:4,toFloor:100,landingLabel:'The Shops · Level 4',
    to:{...deck,yaw:1.951,pitch:-.174,fov:72}},
   {...commonLift,...deck,name:'The Shops · Level 4',fromFloor:100,toFloor:4,deckLabel:'Edge · 100th floor',
    to:{...ticket,yaw:pi-shopA-tau,pitch:-.035,fov:69}}
 ]
 const runs=[[-2.13,6.21,21.17],[2.13,21.17,11.783],[-2.13,11.783,21.17]]
 const speed=.457
 const teeth=runs.map((t,i)=>Math.round((shopLevels[i+1]-shopLevels[i])/.168))
 function init(k,b){
   if(k.shared.hudsonBelt)return
   const [p,q]=shop(0,14.5),c=cos(shopA+b.ry),s=sin(shopA+b.ry)
   const X=b.x+cos(b.ry)*p+sin(b.ry)*q,Z=b.z-sin(b.ry)*p+cos(b.ry)*q
   const level=k.height(b.x,b.z)+1.655
   k.shared.hudsonBelt=[-s,-c]
   ;(k.escalators||=[]).push(function carryHudson(x,z,eye,dt,translate){
     const dx=x-X,dz=z-Z
     if(dx*dx+dz*dz>115||eye<level-.22||eye>level+18.26)return false
     const u=c*dx-s*dz,d=14.5-s*dx-c*dz,feet=eye-level
     for(let j=0;j<3;j++){
       const [lane,a,b]=runs[j],offset=u-lane
       if(abs(offset)<.087||abs(offset)>1.126)continue
       const t=(d-a)/(b-a),up=offset*(b-a)>0,landing=.29/abs(b-a)
       if(up?(t<0||t>1+landing):(t< -landing||t>1))continue
       const at=mix(shopLevels[j],shopLevels[j+1],Math.min(1,Math.max(0,t)))
       if(abs(at-feet)>.291)continue
       const step=Math.sign(offset)*speed*Math.min(dt,.12)
       translate(-s*step,-c*step)
       return true
     }
     return false
   })
 }
 const voidStart=[6.21,6.21,11.783,11.783]
 function galleryLevel(u,d,feet){
   if(abs(u)>halfHall-.57||d>28.27)return null
   if(d<.33&&feet<4&&abs(u)>2.61)return null
   if(d<.27&&feet>4)return null
   for(let j=0;j<runs.length;j++){
     const [x,a,b]=runs[j]
     const t=(d-a)/(b-a)
     if(t<-.005||t>1.005)continue
     const y=mix(shopLevels[j],shopLevels[j+1],Math.min(1,Math.max(0,t)))
     if(abs(u-x)<.087&&t>.004&&t<.996&&abs(y-feet)<.738)return null
     if(abs(u-x)>1.12){
       if(abs(u-x)<1.36&&t>.005&&t<.998&&abs(y-feet)<.94)return null
       continue
     }
     if(abs(y-feet)<.73)return y
   }
   const i=feet>15.51?3:feet>10.636?2:feet>4.15?1:0
   if(i&&abs(u)<5.15&&d>voidStart[i]-.016&&d<21.19)return null
   return shopLevels[i]
 }
 // 30 Hudson Yards. The terrace starts on the east glazing, turns the
 // south-east corner and carries a narrow south return. Taper and glass
 // use this same outline. Positive Z points toward 30th Street.
 const edgeA=[154.104,-95.795],edgeB=[125.016,-61.381],edgeC=[177.943,-54.08]
 const edgeD=[125.016,-54.08],edgeE=[154.104,-61.381]
 const skySteps=[-82.392,-71.868,160.759,154.54,3.32]
 function edgeLevel(x,z){
   if(z<edgeA[1]+.271||z>edgeD[1]-.273||x<edgeD[0]+.227)return null
   if(z<edgeB[1]+.249&&x<edgeA[0]+.245)return null
   if(x>mix(edgeA[0],edgeC[0],(z-edgeA[1])/(edgeC[1]-edgeA[1]))-.32)return null
   const [l,r,a,b,h]=skySteps
   if(x<a&&Math.min(abs(z-l),abs(z-r))<.131)return null
   return edgeHeight+(z>=l&&z<=r?h*Math.min(1,Math.max(0,(x-a)/(b-a))):0)
 }
 const metal=0x92969b,trim=0xd4d8d9,limestone=0xe2d3bc,dark=0x26272a,deep=0x192631,ash=0x8b8982
 // Only the glass and plaza are sampled by the skyline and mid tier.
 // Save the number of RNG draws so a cancelled close pass can replay
 // its exact starting point without retaining an unfinished canvas.
 function skylineSheets(k,phase,texture,raster){
   const pages={rolls:0},source=k.rng(1090391),r=()=>{pages.rolls++;return source()}
   phase(function towerBays(){
     pages.wall=texture(512,512,c=>{
       for(let i=0;i<12;i++)for(let j=0;j<8;j++){
         const x=i*512/12,y=j*64,w=512/12
         const g=c.createLinearGradient(x,y,x+5,y+61),light=124+r()*37
         g.addColorStop(0,'#313a43');g.addColorStop(.15,'#7c8d9a')
         g.addColorStop(.25,'rgb('+[light-19,light-4,light+12].join(',')+')')
         g.addColorStop(1,r()<.35?'#475768':'#364a60')
         c.fillStyle=g;c.fillRect(x,y,w+.5,64)
         if(r()<.34){
            c.fillStyle=r()<.11?'#ffe1af96':'#cccbc86c'
            c.fillRect(x,y+14,w,2+r()*47)
         }
         c.fillStyle='#d8e2eb80';c.fillRect(x+.6,y,1.3,64)
         c.fillStyle='#131b27aa';c.fillRect(x,y,1,64);c.fillRect(x,y+61,w,3)
         c.fillStyle='#bccdda88';c.fillRect(x,y+60,w,1.16)
       }
       raster(c)
     },true)
     pages.wall.wrapS=pages.wall.wrapT=k.T.RepeatWrapping
   })
   phase(function plazaPavers(){
     pages.plaza=texture(512,512,c=>{
        const tones=['#676769','#adaaa7','#dcd9d1','#f1eee7','#b2afa8','#9f9c96','#9d9e9b','#c5c3bd','#e7e6e2','#7e8285','#c6c6c1','#c1c2bf']
        c.fillStyle='#494949';c.fillRect(0,0,512,512)
        for(let j=0;j<32;j++){
          const shift=Math.floor(4*r())*.25,cells=Array.from({length:8},()=>tones[Math.floor(r()*tones.length)])
          for(let i=-1;i<8;i++){
            const x=(i+shift)*64,y=j*16
            c.fillStyle=cells[(i+8)%8];c.fillRect(x,y,63.52,15.58)
            c.fillStyle='#ffffff39';c.fillRect(x,y+.05,63.41,.725);c.fillRect(x,y+.15,.69,15.03)
            c.fillStyle='#372b2221';c.fillRect(x,y+14.49,63.42,.96)
            for(let n=0;n<2;n++){
              c.fillStyle=n?'#30291f10':'#ffffff18';c.fillRect(x+r()*31,y+r()*12,22+r()*10,1.73)
            }
          }
        }
        raster(c)
        for(let start=0;start<6800;start+=1360)phase(function paverSpeckle(){
          for(let i=start;i<start+1360;i++){
            c.fillStyle=r()<.42?'#fffffa3c':'#221e1b29'
            c.fillRect(r()*512,r()*512,.83+1.4*r(),1.019)
          }
          raster(c)
        })
     },true)
     pages.plaza.wrapS=pages.plaza.wrapT=k.T.RepeatWrapping
   })
   return pages
 }
 function gardenSheets(k,phase,texture,raster){
   const pages={},r=k.rng(1090391)
   for(let i=0;i<k.shared.yardsSky.rolls;i++)r()
   const paint=(key,w,h,draw)=>phase(function yardSheet(){pages[key]=texture(w,h,draw,true)})
   const text=['THE SHOPS & RESTAURANTS','HUDSON YARDS','30 HUDSON YARDS','10 HUDSON YARDS','35 HUDSON YARDS','15 HUDSON YARDS','THE SHED','VESSEL','EDGE','EQUINOX','COACH','DIOR','VAN CLEEF & ARPELS','TIFFANY & CO.','CARTIER','DUNKIN’',
     'EDGE     ↑    LEVEL  4','OBSERVATION DECK','THE SHOPS    ↓    4','PRET A MANGER','01','02','03','04',
     'EATALY  CAFFÈ','THE PUBLIC SQUARE','100','THE McCOURT','AĒSOP','ARITZIA','UNIQLO','BEYOND THE EDGE',
     'FAHERTY','FALCONERI','CALZEDONIA','H&M',
     'TICKETS','ENTRANCE','→   TIMED ENTRY','SCAN TO VISIT','EXIT','PUBLIC SQUARE',
     'THE SHOPS','WATCHES OF SWITZERLAND','ROLEX','PATEK PHILIPPE','SEPHORA','# hello   HUDSON YARDS']
   paint('foliage',384,768,c=>{
      function twig(x,z,angle,d,j){
        const dx=sin(angle)*d,dz=-cos(angle)*d
        c.beginPath();c.moveTo(x,z);c.lineTo(x+dx,z+dz)
        c.lineWidth=Math.max(.95,d*.051);c.strokeStyle='#5c5135';c.stroke()
        if(j>0){
          for(let i=0;i<5;i++){
             const t=.18+i*.2,sign=i%2?1:-1
             twig(x+dx*t,z+dz*t,angle+sign*(.46+.46*r()),d*(.34+.29*r()),j-1)
          }
        }else{
          for(let t=0;t<8;t++){
            const w=r(),theta=r()*tau,rad=r()*23
            c.fillStyle=['#48593d','#7f8c48','#546c3b','#829954','#a9ad5c','#708e46'][Math.floor(r()*6)]
            c.beginPath()
            c.ellipse(x+dx*w+cos(theta)*rad,z+dz*w+sin(theta)*rad,2.67+3*r(),6+3*r(),theta+.4,0,tau)
            c.fill()
          }
        }
      }
      for(let i=-1;i<=1;i++)phase(function spray(){twig(192,363,i*.58,154+r()*30,3);raster(c)})
      phase(function prairie(){
         const r=k.rng(0x9210)
         for(let i=0;i<233;i++){
           const x=61+r()*263,y=761-r()*31
           const tip=Math.max(7,Math.min(377,x+(x-192)*.53+r()*90-45)),h=46+Math.pow(r(),1.19)*248
           const mid=(x+tip)/2,ey=y-h
           c.fillStyle=['#68804b','#849c49','#94a046','#7d914a','#a3ad61','#607442'][i%6]
           c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mid-5,y-h*.85,tip,ey)
           c.quadraticCurveTo(mid+4,y-h*.82,x+3.7,y);c.fill()
           if(h>219&&i%2===0){
              c.strokeStyle='#81774c';c.lineWidth=1.6
              c.beginPath();c.moveTo(tip,ey);c.lineTo(tip+6,ey-31);c.stroke()
              for(let j=0;j<19;j++){
                c.fillStyle=['#8794d0','#b0a3d6','#e7daee','#77679f','#bfc4ef'][j%5]
                c.beginPath();c.ellipse(tip+r()*11-2,ey-j*1.62,1.4+2*r(),2.4+r(),.23,0,tau);c.fill()
              }
           }
         }
         raster(c)
      })
   })
   // Put the small upper gallery displays, prints and watch dial on
   // the same sheet as the original shop names. There is one material
   // for the entire shopping center, including lit displays upstairs.
   const editorial=window.CityFashionStrip?.(k),shelves=window.CityRetailWalls?.(k)
   paint('atlas',1216,2016,c=>{
      c.fillStyle='#fff7e5';c.textBaseline='middle';c.textAlign='center'
      for(let start=0;start<text.length;start+=6)phase(function yardSigns(){
        for(let j=start;j<start+6;j++){
          let s=text[j]
          if(j===8)s='edge'
          c.save();c.translate(320,j*42+21)
          c.font=j===8?'bold 34px Arial':j===14?'italic 33px Georgia':
            (j>=9&&j<16||j===44||j===45)?'500 33px Georgia':j===47?'500 31px Arial':'600 31px Arial'
          if(j===47)c.fillStyle='#1a262e'
          c.scale(607/c.measureText(s).width,1);c.fillText(s,0,j===8?-2:1);c.restore()
        }
        raster(c)
      })
      phase(function editorialCards(){
        const jobs=[]
        for(let i=0;i<6;i++){
          const x=648+(i%2)*282,y=4+Math.floor(i/2)*348
          const g=c.createLinearGradient(x,y,x+218,y+326)
          g.addColorStop(0,['#acc5dc','#edb5a7','#cca999','#cdbca6','#49453c','#d9b17d'][i])
          g.addColorStop(1,['#466563','#ab4423','#2f2420','#60301d','#1e2025','#ed9721'][i])
          c.fillStyle=g;c.fillRect(x,y,276,340)
          c.fillStyle='#fff7dc23'
          for(let j=0;j<9;j++)c.fillRect(x+32+j*12,y+48,5,247)
          jobs.push([i,x,y,276,340])
        }
        raster(c)
        editorial?.print(pages.atlas,jobs)
      })
      phase(function displayRecess(){
        for(const row of [0,1]){
          const y=1052+row*212
          c.fillStyle=row?'#5a3926':'#2b271f';c.fillRect(648,y,558,204)
          for(let n=0;n<3;n++){
            c.fillStyle='#7b5941';c.fillRect(650,y+55+n*61,556,7)
            c.fillStyle='#ffe6bc';c.fillRect(650,y+55+n*61,556,1.4)
            for(let j=0;j<10;j++){
              c.fillStyle=['#937257','#525445','#ba9871'][(j+n)%3]
              c.fillRect(656+j*54,y+20+n*61,.72*(j%3)+32,35)
            }
          }
        }
        raster(c)
        shelves?.print(pages.atlas,[[8,648,1052,558,204,.91],[5,648,1264,558,204,.97]])
      })
      phase(function chronometer(){
        c.save();c.translate(775,1612)
        const g=c.createRadialGradient(-28,-65,0,0,0,121)
        for(const [d,t] of [[0,'#59696d'],[.52,'#162631'],[.828,'#081422'],[.839,'#d8b975'],[.876,'#cdbb92'],[.884,'#433527'],[.96,'#e8cea0'],[1,'#29272c']])g.addColorStop(d,t)
        c.fillStyle=g;c.beginPath();c.arc(0,0,120,0,tau);c.fill()
        c.fillStyle='#f3ead7'
        for(let i=0;i<60;i++){
          c.fillRect(i%5?-1:-2.7,-98,i%5?2:5.4,i%5?5:16);c.rotate(tau/60)
        }
        c.font='500 14px Georgia';c.fillText('FIFTH',0,-36)
        c.font='600 9px Arial';c.fillText('AUTOMATIC',0,45)
        for(const [a,L] of [[-1.08,62],[.982,82],[2.94,88]]){
          c.save();c.rotate(a);c.fillStyle=a>2?'#d86532':'#ffe7b4'
          c.fillRect(-2.3,-L,4.6,L+8);c.restore()
        }
        c.fillStyle='#fff4cc';c.beginPath();c.arc(0,0,7,0,tau);c.fill()
        c.restore();raster(c)
      })
      phase(function giltFlutes(){
        const tint=c.createLinearGradient(917,1488,1198,1721)
        tint.addColorStop(0,'#987332');tint.addColorStop(.64,'#705535');tint.addColorStop(1,'#503417')
        c.fillStyle=tint;c.fillRect(913,1484,292,251)
        const r=k.rng(91379)
        for(let i=0;i<13;i++){
          const x=915+22.25*i,y=1491,h=47+r()*151
          const light=c.createLinearGradient(x,y,x,y+222)
          light.addColorStop(0,'#957138');light.addColorStop(.49,'#f1cd7c')
          light.addColorStop(.81,'#ffe5af');light.addColorStop(1,'#f5dea4')
          c.fillStyle=light;c.fillRect(x,1728-h,19.65,h)
          c.fillStyle='#eec570';c.fillRect(x,1486,18.65,195-h)
          c.fillStyle='#ffecbc';c.fillRect(x+18,1486,1.23,242)
        }
        raster(c)
      })
      phase(function glassMap(){
        // A small original bird's-eye illustration of the yards.
        c.save();c.beginPath();c.rect(648,1750,556,258);c.clip()
        c.fillStyle='#e8e6da';c.fillRect(648,1750,556,258)
        c.translate(961,1876);c.rotate(-.35);c.transform(1.,.027,.44,.82,0,0)
        const r=k.rng(3247)
        c.fillStyle='#81b4bc';c.fillRect(-498,-470,253,850)
        for(let x=-3;x<6;x++)for(let y=-5;y<5;y++){
          if(x===-1&&Math.abs(y)<=1)continue
          const X=x*74,Y=y*57,H=8+r()*44
          c.fillStyle='#b0baa6';c.fillRect(X,Y,63,46)
          c.fillStyle=['#99bcca','#977664','#56818a','#ac9e8f'][Math.floor(r()*4)]
          c.fillRect(X+7,Y-H+24,38,H)
          c.fillStyle='#ddd7bd';c.fillRect(X+29,Y-H+24,4,H)
          c.fillStyle='#faf7eb';c.fillRect(X+7,Y-H+13,38,16)
        }
        for(let i=0;i<125;i++){
          c.fillStyle=['#75a061','#bfcb63','#2d7b4e','#65985c'][i%4]
          c.beginPath();c.arc(-102+r()*117,r()*160-65,1.9+r()*8.4,0,tau);c.fill()
        }
        for(let i=0;i<6;i++){
          c.beginPath();c.ellipse(-37,17-i*6,15+i*1.3,10+i,0,0,tau)
          c.fillStyle='#c07139';c.fill();c.lineWidth=2;c.strokeStyle='#502e1f';c.stroke()
        }
        c.restore();raster(c)
      })
   })
   paint('granite',384,384,c=>{
     c.fillStyle='#edeae3';c.fillRect(0,0,384,384)
     for(let start=0;start<5200;start+=1300)phase(function graniteGrain(){
       for(let i=start;i<start+1300;i++){
         c.fillStyle=i%4===0?'#422f1e11':'#ffffff70'
         c.fillRect(r()*384,r()*384,.5+r()*2.34,.3+r()*1.71)
       }
       raster(c)
     })
     phase(()=>{pages.granite.wrapS=pages.granite.wrapT=k.T.RepeatWrapping})
   })
   return pages
 }
 function materials(k){
   const key=k.shared||k,T=k.T
   if(cache.has(key))return cache.get(key)
   const {wall,plaza}=k.shared.yardsSky
   function surface(color,code,rough,mt,map=null){
     const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:mt,map,side:T.DoubleSide})
     // The mirrored soffits sample the enclosing square in the reflected
     // view direction. Approximate the four frontages with vertical planes,
     // using distance to the paving and window courses for parallax.
     m.customProgramCacheKey=()=> 'YardsGlass7'+code
     m.onBeforeCompile=s=>{
       if(code===0)window.CityLocalGlass?.(k,s,true)
       else{
         s.vertexShader='varying vec2 hyPanel;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nhyPanel=uv;')
         s.uniforms.hyYardWindows={value:wall}
         s.uniforms.hyYardStone={value:plaza}
         s.fragmentShader='varying vec2 hyPanel;\nuniform sampler2D hyYardWindows;\nuniform sampler2D hyYardStone;\n'+s.fragmentShader
       }
       const common=`
         vec3 eyeHY=normalize(vViewPosition);
         vec3 reflHY=inverseTransformDirection(reflect(-eyeHY,normal),viewMatrix);
         vec3 hPoint=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition-vec3(-1921.668,3.74,-2878.565);
         mat2 hyAxes=mat2(.99803,.062705,-.062705,.99803);
         hPoint.xz=hyAxes*hPoint.xz;
         reflHY.xz=hyAxes*reflHY.xz;
         float rimHY=1.-abs(dot(normal,eyeHY));
       `
       const glass=code===0?`
         // Offset adjacent panes fractionally. The skyline, louvers and
         // edge shadows should move across the glazing as the eye turns.
         vec2 course=vMapUv*vec2(12.,8.);
         vec2 cell=fract(course);
         vec2 hash2=fract(floor(course)*vec2(.317,.571)+dot(floor(course),vec2(.0633,.1713)));
         float warp=(cell.x-.5)*.003+(cell.y-.5)*.004+.0013*hash2.x;
         // One distant city perimeter in reflection space. Reflected cornices
         // now line up across rows, including at oblique flight angles.
         vec2 way=reflHY.xz+vec2(warp,-.7*warp);
         vec2 wall=(mix(vec2(-389.,-228.),vec2(254.,256.),step(vec2(0.),way))-hPoint.xz)/(way+.00001);
         float depth=max(0.,min(wall.x,wall.y));
         vec3 hit=hPoint+depth*(reflHY+vec3(warp,warp*.51,-.7*warp));
         float east=step(wall.x,wall.y);
         float across=mix(hit.x,hit.z,east);
         float id=across*.023+1.669*east;
         float az=fract(id);
         float level=reflHY.y+hPoint.y*.0013+warp;
         float wing=step(.69,az);
         float noise=fract(sin(floor(id)*13.1414+1.183)*1839.7);
         float height=(30.+123.*noise-10.*wing)*(1.-.74*east*step(way.x,0.));
         float horizonAA=1.87+min(5.,fwidth(hit.y));
         float sky=smoothstep(height-horizonAA,height+horizonAA,hit.y);
         float office=(.56+.44*wing)*(.62+.38*step(.25,fract(hit.y/4.27)));
         vec3 towers=mix(vec3(.044,.071,.103),vec3(.246,.273,.295),office*(.55*noise+.38+.07*hash2.x));
         vec3 horizon=mix(vec3(.623,.722,.823),vec3(.187,.365,.586),smoothstep(-.07,1.06,level));
         vec3 ref=mix(towers,horizon,sky);
         #ifdef CITY_LOCAL_GLASS
           // Use the fitted perimeter away from the square, the sampled
           // opposing façades on foot and the same skyline in both.
           vec3 originHY=cameraPosition-vViewPosition*mat3(viewMatrix);
           vec3 nHY=inverseTransformDirection(normal,viewMatrix);
           vec3 worldRay=inverseTransformDirection(reflect(-eyeHY,normal),viewMatrix);
           vec2 slope=vec2(dot(worldRay.xz,vec2(nHY.z,-nHY.x)),worldRay.y)/max(.086,dot(worldRay,nHY));
           slope+=vec2(warp,warp*.535);
           float farHY=smoothstep(64.,192.,length(vViewPosition));
           #ifdef NY_SKY_AVAILABLE
             vec3 lightHY=nySky(worldRay,horizon,1.753+.819*farHY);
             vec3 brushed=mix(horizon,lightHY,.814)*vec3(.915,.948,.967);
             ref=mix(towers,brushed,sky);
           #endif
           ref=mirrorVista(originHY,nHY,slope,ref,horizon,.746);
         #endif
         float band=smoothstep(.028,.06,cell.x)*(1.-smoothstep(.931,.986,cell.x));
         float joint=smoothstep(.039,.061,cell.y)*(1.-smoothstep(.896,.944,cell.y));
         float coverage=clamp(max(fwidth(course.x),fwidth(course.y))*1.55,0.,1.);
         float pane=mix(.57+.43*band*joint,.918,coverage);
         // Across the river a single pane can be narrower than a pixel
         // while the (much taller) story remains resolved. Filter each
         // slab boundary over the projected vertical footprint.
         float pitchHY=clamp(fwidth(course.y),.003,2.);
         float rowWeight=smoothstep(.032,.183,pitchHY)*(1.-smoothstep(.492,.998,pitchHY));
         float rowEdge=smoothstep(.106-.47*pitchHY,.106+.47*pitchHY,abs(cell.y-.872));
         float courseSeed=fract(floor(course.y)*.271+floor(course.x*.183)*.052);
         pane*=mix(1.,(.678+.338*rowEdge)*(.958+.089*courseSeed),rowWeight);
         if(hPoint.y>248.&&hPoint.z< -42.){
           float spacing=clamp(fwidth(hPoint.y),.073,4.21);
           float border=abs(mod(hPoint.y-344.73+2.12,4.24)-2.12);
           float spandrel=1.-smoothstep(.46-spacing*.48,.46+spacing*.48,border);
           pane*=1.-.387*spandrel*(1.-smoothstep(1.,3.97,spacing));
         }
         vec3 inside=outgoingLight*vec3(.45,.56,.691);
         #ifdef CITY_LOCAL_GLASS
           float shadeHY=smoothstep(.582,.917,hash2.y);
           float blindHY=smoothstep(.814,.864+.049*coverage,cell.y+.31*shadeHY);
           inside+=vec3(.037,.044,.047)*blindHY*shadeHY*(1.-coverage);
           float officeHY=1.-smoothstep(.014,.047+coverage*.071,abs(cell.y+.265*slope.y-.78));
           inside+=vec3(.143,.141,.105)*officeHY*(1.-farHY)*(1.-coverage)*smoothstep(.672,.839,hash2.x);
         #endif
         outgoingLight=(inside+ref*(.37+.439*rimHY*rimHY))*pane;
         outgoingLight+=smoothstep(.946,.98,cell.x)*(1.-coverage)*vec3(.101,.123,.14);
       `:`
         // Each mirror panel has its own folded lip. Distort only
         // resolved joins and seams. The broad shallow cambers survive
         // at plaza distance without hatching against the bare sky.
         vec2 join=abs(fract(hyPanel+.5)-.5);
         vec2 footprint=clamp(fwidth(hyPanel),vec2(.0001),vec2(1.));
         float crease=(1.-smoothstep(.002,.004+.6*footprint.x,join.x))*(1.-smoothstep(.01,.131,footprint.x));
         float fillet=(1.-smoothstep(.012,.036+footprint.y,join.y))*(1.-smoothstep(.05,.26,footprint.y));
         float paneHY=fract(17.29*fract(.75481*floor(hyPanel.x)+.0251*floor((hPoint.y+1.)/2.91)));
         float shiftHY=(fract(hyPanel.x)-.5)*(.008+.009*paneHY)+(paneHY-.5)*.016;
         float wHY=sin(hyPanel.x*8.84+hyPanel.y*5.9)+.6*cos(hyPanel.x*3.1+hyPanel.y*11.);
         float ripple=shiftHY+.00196*wHY;
         reflHY.y+=(hyPanel.y-.5)*.019+fillet*.047+ripple;
         vec2 dir=reflHY.xz+ripple*vec2(.65,.82);
         vec2 safeHY=mix(vec2(-1.),vec2(1.),step(vec2(0.),dir))*max(abs(dir),vec2(.0001));
         vec2 lengths=(mix(vec2(-77.,-51.),vec2(51.,48.),step(vec2(0.),dir))-hPoint.xz)/safeHY;
         float len=max(.001,min(lengths.x,lengths.y));
         vec3 hit=hPoint+len*vec3(dir.x,reflHY.y,dir.y);
         float east=step(lengths.x,lengths.y);
         float across=mix(hit.x,hit.z,east);
         float crown=east>.5?(dir.x>.0?46.:19.):(dir.y>.0?37.:21.);
         float towerHY=east>.5?(dir.x>.0?step(16.,abs(across-4.)):0.):
            (dir.y>.0?step(6.,abs(across-16.)):step(across,-29.));
         float sky=smoothstep(crown-1.,crown+1.,hit.y)*(1.-towerHY*(1.-smoothstep(220.,295.,hit.y)));
         vec2 wallCell=vec2(across*.685,hit.y*.251);
         vec3 wallHY=texture2D(hyYardWindows,wallCell/vec2(12.,8.)).rgb;
         float spandrel=1.-smoothstep(.013,.041+fwidth(wallCell.y),abs(fract(wallCell.y+.5)-.5));
         float daylightHY=.33+.67*smoothstep(.04,.76,abs(sin(across*.113+1.07*east)));
         vec3 facade=wallHY*vec3(1.21,1.03,.915)*daylightHY;
         facade+=vec3(.124,.125,.128)*spandrel*(1.-smoothstep(.032,.27,fwidth(wallCell.y)));
         float lampsHY=smoothstep(.815,.971,cos(across*2.15))*smoothstep(2.2,3.7,hit.y)*(1.-smoothstep(4.1,6.5,hit.y));
         facade=facade*(.413+.587*smoothstep(6.,10.4,hit.y))+vec3(1.29,1.,.67)*lampsHY;
         vec3 bright=mix(vec3(.851,.922,1.081),vec3(.124,.275,.621),smoothstep(.04,.91,reflHY.y));
         vec3 painted=mix(facade,bright,sky);
         // Project to the actual plaza texture. The radiating steps,
         // inlay bands and gardens all move with the reflected direction.
         float groundT=hPoint.y/max(.021,-reflHY.y);
         vec2 plaza=hPoint.xz+dir*groundT;
         float dist=length(plaza);
         vec3 granite=texture2D(hyYardStone,(plaza+vec2(77.775,97.042))/vec2(4.31345,4.16593)).rgb;
         float stepHY=1.-smoothstep(.014,.052+fwidth(dist),abs(mod(dist-9.5+.17,.34)-.17));
         float sunHY=smoothstep(-.87,1.67,plaza.x*.34-plaza.y-8.);
         float treesHY=smoothstep(18.,26.,dist)*smoothstep(-.11,.28,sin(plaza.x*.18)*cos(plaza.y*.207)+wHY*.149);
         vec3 lower=mix(vec3(.032,.024,.021)+.083*stepHY,granite*(.321+sunHY*.553),smoothstep(9.39,9.58,dist));
         lower*=.271+.729*smoothstep(8.,16.8,dist);
         float ringHY=min(abs(dist-10.85),min(abs(dist-17.88),abs(dist-24.49)));
         lower*=.36+.64*smoothstep(.081,.191+fwidth(dist),ringHY);
         lower=mix(lower,vec3(.046,.068,.017)*(1.+.91*wHY),treesHY*.963);
         painted=mix(painted,lower,1.-smoothstep(-.5,.61,hit.y));
         // Approximate the opposite sloping landings and black folded
         // webs, with a bright second bounce along the stringer.
         float dir2=max(.014,dot(dir,dir));
         float reach=-2.*dot(hPoint.xz,dir)/dir2;
         vec3 tip=hPoint+reflHY*reach;
         float landing=(tip.y-1.152)/2.91;
         float levels=clamp(landing/15.,0.,1.);
         float target=20.09-13.11*pow(1.-levels,1.44);
         float rot=(atan(tip.x,tip.z)-.464)*.795775;
         float zig=smoothstep(.126,.388,abs(fract(rot+.5)-.5));
         float band=abs(fract(.5*(landing-zig+.206)+.5)-.5);
         float face=1.-smoothstep(.159,.197,band);
         float strength=smoothstep(1.,5.,reach)*smoothstep(-.3,.36,landing)*(1.-smoothstep(14.8,15.47,landing));
         strength*=1.-smoothstep(2.,8.3,abs(length(tip.xz)-target));
         vec3 inset=mix(vec3(.019,.013,.011),vec3(.476,.205,.112),smoothstep(.092,.142,band));
         float secondBounceHY=.59+.41*smoothstep(.04,.73,paneHY);
         inset=mix(inset,wallHY*vec3(.318,.166,.036),.32)*secondBounceHY;
         float gleam=1.-smoothstep(.003,.024+fwidth(band),abs(band-.154));
         inset+=vec3(.593,.407,.271)*gleam*(1.-smoothstep(.01,.073,fwidth(band)));
         painted=mix(painted,inset,face*strength*.971);
         // Darker in the stacked core than on an exposed outer fold.
         vec3 nHY=inverseTransformDirection(normal,viewMatrix);
         float facing=dot((hyAxes*nHY.xz),normalize(hPoint.xz));
         float aperture=.31+.64*smoothstep(-.36,.69,facing);
         float baffleHY=smoothstep(.37,.79,reflHY.y)*(1.-smoothstep(33.,44.,hPoint.y));
         float soffitHY=.23+.77*smoothstep(.13,.882,abs(dot(dir,normalize(hPoint.xz))));
         float gleamHY=1.-smoothstep(.017,.12,abs(reflHY.y-.473));
         aperture*=mix(1.,soffitHY,baffleHY);
         painted+=vec3(.182,.139,.121)*gleamHY;
         float edgeLight=smoothstep(.71,.96,rimHY);
         vec3 alloy=mix(vec3(.988,.283,.102),vec3(1.,.539,.343),edgeLight*.719);
         float patina=(.871+.219*paneHY)*(1.-.711*crease);
         outgoingLight=(outgoingLight*.039+alloy*max(painted,vec3(.004))*(1.237+.403*rimHY))*patina*aperture;
         outgoingLight+=alloy*fillet*(.037+.248*rimHY)+edgeLight*vec3(.077,.039,.021);
       `
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',common+glass+'\n#include <opaque_fragment>')
     }
     return m
   }
   const std=opts=>new T.MeshStandardMaterial({side:T.DoubleSide,...opts})
   const out={
     safety:new T.MeshBasicMaterial({color:0x3c4245,transparent:true,side:T.DoubleSide,depthWrite:false}),
     disk:new T.MeshBasicMaterial({color:0x4137ff,side:T.DoubleSide}),
     tile:std({vertexColors:true,roughness:.41}),
     bronze:std({color:0xb49876,metalness:.46,roughness:.33}),
     teak:std({color:0xad6548,roughness:.52}),
     planter:std({color:0xd2cebd,roughness:.741}),
     cushion:std({color:0xb4bec9,roughness:.338,metalness:.171}),
     belt:std({vertexColors:true,roughness:.431,metalness:.147}),
     skyFloor:std({color:0x8caec9,transparent:true,depthWrite:false,roughness:.073}),
     leaf:std({alphaTest:.41,roughness:.82,vertexColors:true}),
     tower:surface(0x9fbccc,0,.245,.29,wall),copper:surface(0xd8713d,1,.21,.58),
     silver:std({color:0xb6c3ca,metalness:.24,roughness:.31}),
     stone:std({color:0xf4ebdc,map:plaza,roughness:.85}),
     rail:std({color:0xadc5d0,transparent:true,opacity:.23,depthWrite:false,roughness:.13,metalness:.21}),
     front:std({color:0xc4c0bb,vertexColors:true,roughness:.76}),
     sign:std({color:0xfff5e2,emissive:0xf0e4d1,emissiveIntensity:.68,alphaTest:.37}),
     lamp:std({color:0xf5edda,emissive:0xffddad,emissiveIntensity:1.36})
   }
   // The long, narrow granite units are laid across a larger set-out
   // grid of saw cuts. Derivatives keep these fine lines quiet in motion.
   out.stone.customProgramCacheKey=()=> 'RailYardPlaza1'
   out.stone.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 hyP=vMapUv*vec2(4.31345,4.16593)-vec2(77.775,97.042);
       float radiusHY=length(hyP);
       vec2 gridHY=mat2(.9063,.4226,-.4226,.9063)*hyP;
       vec2 fineHY=clamp(fwidth(gridHY),.001,.832);
       vec2 offsetHY=abs(mod(gridHY+vec2(8.47,14.37),vec2(13.84,12.51))-vec2(6.92,6.255));
       vec2 slabHY=(1.-smoothstep(.025-.49*fineHY,.029+.49*fineHY,offsetHY))*min(vec2(1.),.076/fineHY);
       float wetHY=.87+.109*sin(hyP.x*.43+hyP.y*.234)*cos(hyP.x*.34-hyP.y*.677);
       float contactHY=.43+.57*smoothstep(9.24,10.92,radiusHY);
       float shadeHY=.84+.16*smoothstep(8.9,23.,radiusHY);
       float bloomHY=pow(clamp(1.-abs(normalize(vViewPosition).y),.0,1.),4.);
       outgoingLight=outgoingLight*(.71+.323*wetHY)*contactHY*shadeHY*(1.-.37*max(slabHY.x,slabHY.y));
       outgoingLight+=vec3(.042,.05,.062)*bloomHY*wetHY*contactHY;
       #include <opaque_fragment>
     `)
     k.weather?.bind(s,'terrace')
   }
   out.leaf.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;\n')
   }
   out.leaf.emissive=new T.Color(0x314220)
   out.leaf.emissiveIntensity=.41
   out.planter.customProgramCacheKey=()=> 'HudsonPlanter1'
   out.planter.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 f=vMapUv*vec2(.762,4.68);
        f.x+=floor(f.y)*.442;
        vec2 edge=abs(fract(f+.5)-.5);
        vec2 joint=1.-smoothstep(vec2(.004,.017),vec2(.006,.021)+fwidth(f)*.51,edge);
        float mineral=sin(43.3*vMapUv.y+sin(vMapUv.x*4.67)+vMapUv.x*2.117);
        float change=fract(dot(floor(f),vec2(.462,.679)));
        outgoingLight*=.92+.091*change+.031*mineral;
        outgoingLight*=(1.-max(joint.x,joint.y)*.49)*(.49+.51*smoothstep(.09,.371,vMapUv.y));
        #include <opaque_fragment>
      `)
   }
   // A ribbed seat follows the continuous profile in SITU's fabrication
   // drawings. Model the scroll in section, filter each timber joint in UV.
   out.teak.customProgramCacheKey=()=> 'HudsonSeat1'
   out.teak.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 hyTimber;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nhyTimber=uv;')
      s.fragmentShader='varying vec2 hyTimber;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float cell=fract(hyTimber.x),gap=min(cell,1.-cell);
        float px=max(.002,fwidth(hyTimber.x));
        float joint=smoothstep(.082-.31*px,.107+.35*px,gap);
        joint=mix(joint,.812,smoothstep(.37,.96,px));
        if(joint<.058&&px<.046)discard;
        float slip=fract(floor(hyTimber.x)*.7269);
        float grain=sin(23.1*cell+sin(3.84*hyTimber.y+slip*4.1)*.89);
        outgoingLight*=mix(.069,.886+slip*.219+.041*grain,joint);
        outgoingLight+=vec3(.041,.018,.008)*joint;
        #include <opaque_fragment>
      `)
   }
   out.skyFloor.userData.noShadow=true
   // Every exposed tread advances into the comb plate. The shader and the
   // carry hook share one speed and the exact rise and run of each flight.
   out.belt.userData.noShadow=true
   out.belt.customProgramCacheKey=()=> 'HudsonEscalator2'
   out.belt.onBeforeCompile=s=>{
     s.uniforms.timeEsc={value:0}
     if(k.time)s.uniforms.timeEsc=k.time
     s.uniforms.flowEsc={value:k.shared.hudsonBelt||[1,0]}
     s.vertexShader='uniform vec2 flowEsc; uniform float timeEsc; varying vec3 trackEsc;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 count=vec3(${teeth.map(t=>t.toFixed(1))});
       vec3 runLength=vec3(${runs.map(([,a,b])=>(b-a).toFixed(6))});
       vec4 levelsEsc=vec4(${shopLevels});
       int line=int(abs(uv.x)+.5)-1;
       float interval=runLength[line]/count[line];
       float rise=(levelsEsc[line+1]-levelsEsc[line])/count[line];
       float advance=sign(uv.x)*fract(timeEsc*${speed}/abs(interval));
       transformed.xz+=flowEsc*interval*advance;
       transformed.y=clamp(transformed.y+advance*rise,levelsEsc[line]+.002,levelsEsc[line+1]+.003);
       trackEsc=vec3(uv.y+advance,count[line],dot(transformed.xz,vec2(-flowEsc.y,flowEsc.x)));
     `)
     s.fragmentShader='varying vec3 trackEsc;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       if(trackEsc.x<.015||trackEsc.x>trackEsc.y-.016)discard;
       float groove=trackEsc.z*67.;
       float depth=1.-smoothstep(.093,.412,fwidth(groove));
       outgoingLight*=.88+.19*depth*sin(groove*6.2832);
       #include <opaque_fragment>
     `)
   }
   // Inflated three-layer ETFE cushions have a broad pearly reflection
   // and a thin, dark welded seam at the perimeter of each pocket.
   out.cushion.customProgramCacheKey=()=> 'ShedETFE2'
   out.cushion.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 hySkin;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nhySkin=uv;')
     s.fragmentShader='varying vec2 hySkin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 vFilm=normalize(vViewPosition);
       vec3 skyFilm=inverseTransformDirection(reflect(-vFilm,normal),viewMatrix);
       float rimFilm=1.-abs(dot(normal,vFilm));
       float fold=min(1.-hySkin.x-hySkin.y,min(hySkin.x,hySkin.y));
       float gasket=1.-smoothstep(.0015,.0042+fwidth(fold)*.571,fold);
       float weld=1.-smoothstep(.036,.114,fold);
       vec3 reflectedFilm=mix(vec3(.063,.076,.097),vec3(.352,.492,.716),smoothstep(-.31,.154,skyFilm.y));
       float glint=pow(max(0.,dot(skyFilm,normalize(vec3(.23,.71,-.26)))),6.);
       reflectedFilm+=vec3(.79,.728,.571)*glint;
       outgoingLight=mix(outgoingLight,reflectedFilm,.324+.328*rimFilm);
       outgoingLight*=1.-.18*weld-.541*gasket;
       #include <opaque_fragment>
     `)
   }
   // Glass plies above the copper have a colder sky reflection.
   // Keep a transparent view through the treads while the steel rail
   // catches a continuous white strip of the opposite curtain wall.
   out.rail.customProgramCacheKey=()=> 'YardsRail3'
   out.rail.forceSinglePass=true
   out.rail.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 hyPly;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nhyPly=uv;')
     s.fragmentShader='varying vec2 hyPly;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 hyEye=normalize(vViewPosition);
       vec3 hyRay=inverseTransformDirection(reflect(-hyEye,normal),viewMatrix);
       float hyRim=1.-clamp(abs(dot(normal,hyEye)),0.,1.);
       vec2 hyPos=(vec4(-vViewPosition,0.)*viewMatrix).xz+cameraPosition.xz-vec2(-1921.668,-2878.565);
       float closeHY=1.-smoothstep(23.,25.,length(hyPos));
       vec3 hySky=mix(vec3(.069,.102,.126),vec3(.597,.727,.867),smoothstep(-.052,.172,hyRay.y));
       float hyGlass=sin(hyRay.x*23.9+hyRay.z*11.8);
       float hyBeam=smoothstep(.795,.93,hyGlass);
       hySky*=.682+.306*hyBeam;
       outgoingLight=mix(outgoingLight,hySky,.826*closeHY);
       diffuseColor.a=mix(diffuseColor.a,.331+.264*hyRim*hyRim,closeHY);
       // Directional silvering on the opaque retail wings flanking
       // the transparent central aperture. Screen the upper rooms by
       // streaks of sky, rubbed mullion shadows and opposing towers.
       if(hyPly.x>1.5){
         vec2 bay=hyPly*vec2(12.,15.);
         float wav=sin(bay.y*1.72+hyRay.z*31.)*.005+sin(bay.x*5.372+bay.y*.15)*.0022;
         vec2 tilt=hyRay.zy/max(.107,abs(hyRay.x))+vec2(wav,-wav);
         float separation=clamp(62.-10.*sin(tilt.x*7.),26.,111.);
         vec2 proj=(hyPos.yx+tilt*separation)*vec2(.631,.249);
         vec2 roll=clamp(fwidth(proj),vec2(.0001),vec2(.772));
         vec2 cut=abs(fract(proj+.5)-.5);
         vec2 edge=(1.-smoothstep(vec2(.011),.038+.56*roll,cut))*(1.-smoothstep(vec2(.057),vec2(.5),roll));
         float glassStep=smoothstep(.026,.219,abs(fract(tilt.x*.729+.329)-.5));
         vec3 opposed=mix(vec3(.105,.129,.164),vec3(.353,.401,.426),glassStep);
         opposed*=1.-.61*max(edge.x,edge.y);
         outgoingLight=mix(opposed,hySky,smoothstep(.16,.865,hyRay.y+wav));
         diffuseColor.a=.57+.17*hyRim+.12*hyRim*hyRim;
       }
       #include <opaque_fragment>
     `)
   }
   out.skyFloor.forceSinglePass=true
   out.skyFloor.customProgramCacheKey=()=> 'EdgeGlass1'
   out.skyFloor.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 rayEdge=normalize(vViewPosition);
       float angleEdge=clamp(abs(dot(normal,rayEdge)),0.,1.);
       float cloudEdge=sin(rayEdge.x*13.42)+sin(rayEdge.y*11.35)+sin(rayEdge.z*12.47);
       vec3 skyEdge=mix(vec3(.186,.375,.62),vec3(.531,.646,.776),.49+.16*cloudEdge);
       outgoingLight=mix(outgoingLight,skyEdge,.834);
       diffuseColor.a=mix(.728,.146,smoothstep(.11,.84,angleEdge));
       #include <opaque_fragment>
     `)
   }
   // Restrained linear reflections across the brushed elevator reveals and
   // the warm gallery edge. View-space input keeps the glints moving.
   for(let m of [out.silver,out.bronze]){
      m.customProgramCacheKey=()=> 'YardsMetal2'
      m.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 hyMetalRay=normalize(vViewPosition);
          vec3 hyMetalDir=inverseTransformDirection(reflect(-hyMetalRay,normal),viewMatrix);
          float metalAngle=1.-abs(dot(hyMetalRay,normal));
          float steel=dot(hyMetalDir.xz,vec2(.431,.583))+hyMetalDir.y*.62;
          float lampHY=pow(.5+.5*cos(steel*14.61),9.)+.41*pow(.5+.5*sin(steel*41.6),7.);
          vec3 refl=vec3(.043,.041,.04)+vec3(.19,.215,.24)*smoothstep(-.13,.173,hyMetalDir.y)+lampHY*vec3(.253,.237,.212);
          outgoingLight=outgoingLight*.68+diffuseColor.rgb*(refl+metalAngle*.131);
          #include <opaque_fragment>
        `)
      }
   }
   out.tile.customProgramCacheKey=()=> 'HudsonStone5'
   out.tile.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 rayHY=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
       bool onEdge=cameraPosition.y+rayHY.y>200.;
       vec2 st=vMapUv/1.327;
       if(onEdge)st.x+=st.y*.5;
       vec3 cell=vec3(st,onEdge?st.y-st.x:.5);
       vec3 widthUV=clamp(fwidth(cell),.0005,.5);
       vec3 cut=1.-smoothstep(vec3(.002),.003+.52*widthUV,abs(fract(cell+.5)-.5));
       cut*=1.-smoothstep(.026,.174,widthUV);
       float seam=max(cut.x,max(cut.y,cut.z));
       float speckle=fract(dot(floor(st),vec2(.1777,.33291)));
       float facing=1.-abs(normalize(rayHY).y);
       if(!onEdge){
          vec2 uvMall=vMapUv;
          vec2 direction=vec2(rayHY.z-.00627*rayHY.x,-rayHY.x-.00627*rayHY.z);
          vec2 edges=mix(vec2(-17.23,-28.7),vec2(17.23,0.),step(vec2(0.),direction));
          vec2 reach=abs((edges-uvMall)/(direction+vec2(.00001)));
          float tWall=min(reach.x,reach.y);
          float deckHY=cameraPosition.y+rayHY.y-3.74;
          float tCeil=(deckHY<.5||deckHY>17.?7.41:4.29)/max(.0001,-rayHY.y);
          vec2 target=uvMall+direction*min(tWall,tCeil);
          float lo=max(.003,-rayHY.y*tWall);
          float wBlur=.291+.32*facing;
          float cove=abs(abs(target.x)-14.97);
          float lamp=1.-smoothstep(.012,wBlur,min(cove,abs(abs(target.x)-9.61)));
          vec3 reflectedLight=vec3(.154,.129,.104)+lamp*vec3(.821,.709,.611);
          if(tWall<tCeil){
             float entry=step(-.19,target.y);
             float bay=abs(fract(target.y/7.25)-.5);
             float lights=(1.-smoothstep(.193,.382,bay))*(1.-smoothstep(.18,.894,abs(lo-3.37)));
             reflectedLight=mix(vec3(.078,.062,.054)+lights*vec3(.81,.66,.554),vec3(.548,.657,.714),entry);
          }
          float p=length(vec2(abs(uvMall.x)-11.47,9.013*fract((-uvMall.y-6.741)/9.013+.5)-4.5065));
          float sides=min(17.29-abs(uvMall.x),28.694+uvMall.y);
          float contact=.42+.58*smoothstep(.21,1.46,min(sides+.167,p));
          float rake=abs(uvMall.x+2.13)+max(0.,uvMall.y+6.21);
          if(deckHY<.5)contact*=.69+.31*smoothstep(1.1,2.96,rake+max(0.,-uvMall.y-8.));
          outgoingLight+=diffuseColor.rgb*vec3(.09,.068,.049);
          if(deckHY<.44){
             // Silver-grey rings, alternating triangular inserts and
             // rubbed stone veins in the light from the plaza.
             vec2 center=uvMall+vec2(0.,6.921);
             float R=length(center);
             float arc=1.-smoothstep(.493,.515+fwidth(R)*.53,abs(R-5.831));
             vec2 corner=abs(fract(uvMall/3.321+.5)-.5);
             float diag=max(corner.x,corner.y)+.71*min(corner.x,corner.y);
             float chip=1.-smoothstep(.16,.179+fwidth(diag)*.441,diag);
             float pale=.82+.211*chip+.32*arc;
             float vein=sin(2.6*uvMall.y+.64*uvMall.x+.494*sin(uvMall.x*4.326+uvMall.y*2.344));
             float grain=sin(uvMall.x*12.2+uvMall.y*8.87)*.04;
             outgoingLight*=pale*(.938+.049*vein+grain);
             vec2 mirror=abs(fract(target*vec2(.333,.147)+.5)-.5);
             float post=smoothstep(.009,.033+wBlur*.19,mirror.x);
             float sill=smoothstep(.051,.282,abs(lo-4.057));
             float glassHY=.287+.71*post*sill;
             reflectedLight*=mix(1.,glassHY,1.-smoothstep(.12,1.47,abs(target.y)));
          }
          outgoingLight=outgoingLight*contact+reflectedLight*(.063+.362*facing*facing);
       }else{
          float side=min((vMapUv.x-104.-1.89189*(vMapUv.y+61.4))*.467,158.-vMapUv.x-.19305*(vMapUv.y+61.4));
          outgoingLight*=.58+.42*smoothstep(.012,.631,min(side,vMapUv.y+61.4));
       }
       outgoingLight*=mix(.943,1.041,speckle)*(1.-seam*.493);
       #include <opaque_fragment>
     `)
     k.weather?.bind(s,'terrace')
   }
   // The stainless-steel safety mesh becomes a very faint veil when its
   // strands are narrower than one pixel. Integrate the rotated line lattice
   // analytically, including the cable at the vertical edge of each bay.
   out.safety.customProgramCacheKey=()=> 'VesselNet1'
   out.safety.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 vsMesh;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvsMesh=uv;')
     s.fragmentShader='varying vec2 vsMesh;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 d=vsMesh*vec2(12.18,6.64);
       vec2 line=vec2(d.x+d.y,d.x-d.y);
       vec2 pixel=clamp(fwidth(line),.001,1.);
       vec2 gap=abs(fract(line+.5)-.5);
       vec2 wire=1.-smoothstep(vec2(.008),.011+pixel*.557,gap);
       wire*=min(vec2(1.),.032/pixel);
       wire=mix(wire,vec2(.017),smoothstep(.31,.83,pixel));
       float edge=1.-smoothstep(.004,.007+fwidth(vsMesh.x),vsMesh.x);
       diffuseColor.a=clamp(.79*(wire.x+wire.y)+edge*.46,.012,.884);
       #include <opaque_fragment>
     `)
   }
   out.safety.forceSinglePass=true
   out.disk.userData.noShadow=true;out.safety.userData.noShadow=true
   out.rail.userData.noShadow=true;out.sign.userData.noShadow=true
   cache.set(key,out)
   return out
 }
 function visit(x,z,eye){
    if(eye>edgeHeight-2&&eye<edgeHeight+8&&x>121&&x<182&&z<-51&&z>-99)return edgeLevel(x,z)
    if(x>east-.008&&x<83&&z>-98&&z<32){
       const [u,d]=inside(x,z)
       if(d>=-.002&&abs(u)<=halfHall)return galleryLevel(u,d,eye-1.655)
       if(d<0&&z>=north){
         const wall=45.8+(40-z)*9.9/143.2
         if(x<=wall&&wall>east)return mix(edgeY,shopLevels[0],(x-east)/(wall-east))
       }
    }
    const edge=Math.min(x-west,east-x,z-north,south-z)
    if(edge<0)return null
    // The High Line flight starts on the paving. Its origin is 720 m
    // farther south in this frame. Keep its eye-dependent deck selection
    // authoritative on the first treads, even when this site streams first.
    if(z>=82&&abs(x-25)<1.34){
      const stair=window.Landmarks.highline?.walk(x,z-720,eye)
      if(Number.isFinite(stair))return stair
    }
    if(edge<apron)return mix(edgeY,squareY,edge/apron)
    const d=Math.hypot(x,z)
    if(d>18.5){
      for(const [u,v,w,l,t] of gardens){
         const a=((x-u)*cos(t)-(z-v)*sin(t))/w,b=((x-u)*sin(t)+(z-v)*cos(t))/l
         if(a*a+b*b<1)return .63
      }
    }
    if(d>24.2)return squareY
    let floor=d<9.5?squareY+Math.min(7,Math.floor((9.5-d)/.34+1))*.15:squareY
    const feet=eye-1.655
    let error=Infinity
    for(const v of routes){
       if(x<v.min||x>v.max||z<v.low||z>v.high||feet<v.y0-.75||feet>v.y1+.75)continue
       const [A,B,C,D]=v.p
       let u=.5,w=.5
       for(let iter=0;iter<5;iter++){
         const X=mix(A[0],B[0],u),Z=mix(A[2],B[2],u)
         const dx=mix(D[0],C[0],u)-X,dz=mix(D[2],C[2],u)-Z
         const ax=mix(B[0]-A[0],C[0]-D[0],w),az=mix(B[2]-A[2],C[2]-D[2],w)
         const det=ax*dz-az*dx
         if(abs(det)<1e-8)break
         const ex=x-X-dx*w,ez=z-Z-dz*w
         u+=(ex*dz-ez*dx)/det
         w+=(ez*ax-ex*az)/det
       }
       if(u<-.012||w<-.011||u>1.012||w>1.011)continue
       const y=mix(A[1],D[1],Math.max(0,Math.min(1,w)))
       const e=abs(y-feet)
       if(e<=.57&&e<error){error=e;floor=y}
    }
    return floor
 }
 function route(p,routes){
    const xs=p.map(t=>t[0]),zs=p.map(t=>t[2]),ys=p.map(t=>t[1])
    routes.push({p,min:Math.min(...xs)-.04,max:Math.max(...xs)+.04,low:Math.min(...zs)-.04,high:Math.max(...zs)+.04,y0:Math.min(...ys),y1:Math.max(...ys)})
 }
 function block(x,z,eye){
   if(eye>edgeHeight-2&&eye<edgeHeight+8&&x>121&&x<182&&z<-51&&z>-99)return edgeLevel(x,z)==null
   if(x>45.78&&x<164.13&&z>-105.7&&z<56){
     const [u,d]=inside(x,z)
     if(abs(u)<halfHall&&d>-.01&&d<29){
       return galleryLevel(u,d,eye-1.655)==null
     }
     if(window.CityGeo.contains(mall,x,z))return true
   }
   if(eye<first+3.32&&x*x+z*z<38){
      const a=x*cos(elevatorBearing)-z*sin(elevatorBearing),b=x*sin(elevatorBearing)+z*cos(elevatorBearing)
      if(a*a*.747+(b-4.198)**2*1.162<1)return true
   }
   if(x>-48&&x< -4.7&&z>46&&z<94&&eye<5){
     for(let v of rails)if(abs(z-v)<.753)for(let [u,n] of bogies)if(abs(x-u)<n*.961+.151)return true
   }
   if(eye<2.81&&x>=-62&&x<45&&z>north&&z<43){
     for(const [u,v,w,l,t] of gardens){
       const a=((x-u)*cos(t)-(z-v)*sin(t))/w,b=((x-u)*sin(t)+(z-v)*cos(t))/l
       if(a*a+b*b<.994)return true
     }
   }
   return false
 }
 function build(k,b,lod=0){
   const {T,box,rod,plane,group:G}=k,near=lod===0,far=lod>=2
   if(!k.shared.yardsSky)return k.sharedSheets('yardsSky',skylineSheets,()=>build(k,b,lod))
   if(near&&!k.shared.yardsGarden)return k.sharedSheets('yardsGarden',gardenSheets,()=>build(k,b,lod))
   const {tower,copper,silver,stone,rail,front,sign,lamp,leaf,safety,disk,tile,bronze,skyFloor,cushion,teak,planter,belt:moving}=materials(k)
   if(near&&!leaf.map){
     const {granite,foliage,atlas}=k.shared.yardsGarden
     planter.map=tile.map=granite
     leaf.map=foliage
     sign.map=sign.emissiveMap=atlas
   }
   const rnd=k.rng(1090391),structure=0x353739
   // Accumulate panels directly in world coordinates. All of our frames
   // are rigid. Compute one area normal instead of constructing and
   // recomputing a Three mesh for each of the 2,400 stair nosings.
   const offset=k.frame().elements[13],layers=new Map(),colors=new Map(),fallback=[0,0,1,0,1,1,0,1]
   const sprigUV=[0,.503,1,.503,1,1,0,1],grassUV=[0,.002,1,.002,1,.496,0,.496]
   let last,bank
   function channel(mat){
      if(last===mat)return bank
      last=mat;bank=layers.get(mat)
      if(!bank){
        const start=near?(mat===front?68000:mat===leaf?22000:mat===copper?17000:4096):2048
        bank={size:start,n:0,j:0,m:mat,position:new Float32Array(start*3),normal:new Int16Array(start*3),uv:new Float32Array(start*2),color:mat.vertexColors?new Uint8Array(start*3):null,index:new Uint32Array(start*2)}
        layers.set(mat,bank)
      }
      return bank
   }
   function patch(pts,m,uv,shade){
     if(typeof m==='number'){shade=m;m=front}
     const a=channel(m),n=pts.length,base=a.n
     if(base+n>a.size){
       a.size*=2
       for(const key of ['position','normal','uv','index','color']){
          const b=a[key]
          if(b){a[key]=new b.constructor(b.length*2);a[key].set(b)}
       }
     }
     let c
     if(a.color){
       if(shade==null)shade=0xffffff
       c=colors.get(shade)
       if(!c){c=new T.Color(shade);colors.set(shade,c)}
     }
     const M=k.frame().elements,p=a.position,w=a.normal,u=a.uv,t=uv||(m===leaf?sprigUV:fallback),I=a.index
     for(let i=0,v=base*3,j=base*2;i<n;i++,v+=3,j+=2){
       const q=pts[i],x=q[0],y=q[1],z=q[2]
       p[v]=M[0]*x+M[4]*y+M[8]*z+M[12]
       p[v+1]=M[1]*x+M[5]*y+M[9]*z+(M[13]-offset)
       p[v+2]=M[2]*x+M[6]*y+M[10]*z+M[14]
       if(c){a.color[v]=c.r*255+.5;a.color[v+1]=c.g*255+.5;a.color[v+2]=c.b*255+.5}
       u[j]=t[2*i];u[j+1]=t[2*i+1]
     }
     const i=base*3,j=i+(n-1)*3
     const x=p[i+3]-p[i],y=p[i+4]-p[i+1],z=p[i+5]-p[i+2],X=p[j]-p[i],Y=p[j+1]-p[i+1],Z=p[j+2]-p[i+2]
     const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
     // A double-sided shader flips back-facing normals after the shadow
     // vertex offset was computed. Wind the paving upward so PCF bias
     // moves the receiving point out of the paving, including on the apron.
     const flip=ny<0&&(m===stone||m===tile||m===moving||m===front&&abs(nx)+abs(nz)<abs(ny)*.001)
     const f=(flip?-32767:32767)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     if(m===cushion){
       for(let q=0,v=i,j=base*2;q<n;q++,v+=3,j+=2){
         const h=pts[q],x=h[3],y=h[4],z=h[5]
         w[v]=(M[0]*x+M[4]*y+M[8]*z)*32765
         w[v+1]=(M[1]*x+M[5]*y+M[9]*z)*32765
         w[v+2]=(M[2]*x+M[6]*y+M[10]*z)*32765
         u[j]=h[6];u[j+1]=h[7]
       }
     }else if(m===leaf){
       for(let q=0,v=i;q<n;q++,v+=3){
         w[v]=nx*f*.54;w[v+1]=q<2?20316:29818;w[v+2]=nz*f*.54
         if(q<2){a.color[v]*=.58;a.color[v+1]*=.59;a.color[v+2]*=.57}
       }
     }else for(let q=0,v=i;q<n;q++,v+=3){w[v]=nx*f;w[v+1]=ny*f;w[v+2]=nz*f}
     I[a.j++]=base;I[a.j++]=base+(flip?2:1);I[a.j++]=base+(flip?1:2)
     if(n===4){I[a.j++]=base;I[a.j++]=base+(flip?3:2);I[a.j++]=base+(flip?2:3)}
     a.n+=n
   }
   function finish(){
      for(const a of layers.values()){
        const g=new T.BufferGeometry()
        for(const key of ['position','normal','uv','color']){
           const n=key==='uv'?2:3
           if(a[key])g.setAttribute(key,new T.BufferAttribute(a[key].slice(0,a.n*n),n,key==='normal'||key==='color'))
        }
        g.setIndex(new T.BufferAttribute(a.n<65535?new Uint16Array(a.index.subarray(0,a.j)):a.index.slice(0,a.j),1))
        const obj=new T.Mesh(g,a.m)
        obj.matrixAutoUpdate=false;obj.matrix.copy(k.frame());obj.castShadow=!a.m.userData.noShadow
        obj.receiveShadow=true;k.parent.add(obj)
      }
   }
   const slab=(a,b,lo,hi,m)=>patch([at(a,lo),at(b,lo),at(b,hi),at(a,hi)],m)
   function floor(poly,y,m){
     const points=poly.map(p=>new T.Vector2(...p))
     for(const idx of T.ShapeUtils.triangulateShape(points,[]))patch(idx.map(i=>at(poly[i],y)),m)
   }
   function edge(a,b,width,depth,m){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
      box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,depth,Math.hypot(dx,dy,dz),m,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
   }
   function label(j,x,y,z,w,h){
     const v=(47.02-j)/48,t=(47.98-j)/48,u=640/1216
     patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],sign,[0,v,u,v,u,t,0,t])
   }
   const paving=(p,y,tint=0xebe8e0)=>patch(p.map(a=>at(a,y)),tile,p.flat(),tint)
   function levelRect(x,z,X,Z,y,tint=0xebe8e0){
     const p=rect(x,z,X,Z)
     patch(p.map(a=>at(a,y)),tile,p.flat(),tint)
   }
   const polar=(ang,r,y)=>[r*sin(ang),y,r*cos(ang)]
   function guest([x,y,z],angle,role='view',seat=0,turn=0,pair=false){
     const m=k.frame().elements,spots=k.parent.userData.diners??=[]
     spots.push([m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,Math.atan2(m[8],m[10])+angle,m[13]+y,seat,false,turn,pair,role])
   }

   function vessel(){
     const base=first
     // Keep the existing navigable stairs until all new rings are ready.
     const flights=[]
     if(!far){
       for(let j=1;j<=7;j++)rod(0,squareY+(j-1)*.15,0,0,squareY+j*.15,0,9.5-(j-1)*.34,0x978e83,near?50:16)
       if(near){
         // The glowing circular oculus is flush with the central plaza and
         // has a polished rim, radial joints and a dark centre plate.
         const seam=(r,R,y,m,n=48)=>{
           for(let i=0;i<n;i++){
             const a=tau*i/n,b=tau*(i+1)/n
             patch([polar(a,r,y),polar(a,R,y),polar(b,R,y),polar(b,r,y)],m)
           }
         }
         seam(.19,1.085,base+.008,deep)
         seam(1.085,1.134,base+.008,silver)
         seam(.42,.904,base+.014,disk)
         seam(.393,.42,base+.014,silver)
         seam(.903,.972,base+.014,0x111a57)
         for(let j=0;j<10;j++){
           const a=origin+tau*j/10
           patch([polar(a,.408,base+.018),polar(a,.945,base+.018),polar(a+.008,.945,base+.018),polar(a+.008,.408,base+.018)],dark)
           for(const r of [1.06,1.38])rod(...polar(a,r,base+.008),...polar(a,r,base+.021),.039,metal,7)
         }
         for(let j=0;j<5;j++)G(0,0,0,origin+(j+.5)*tau/5,()=>{
           for(const s of both){
             const x=s*1.504
             edge([x,1.039,9.48],[x,2.118,7.096],.054,.052,metal)
             for(const z of [7.09,8.245,9.4]){
               const h=base+(.45-z*.006)-(z-7.09)*.415
               box(x,h,z,.054,1.036,.054,dark)
               box(x,h-.498,z,.106,.038,.106,metal)
             }
           }
         })
       }
     }
     const levels=[]
     for(let i=0;i<=15;i++){
        const ring=[]
        const h=base+i*climb,r=span(i)
        const half=Math.max(1.015,(r*.309-2.187)*1.047),thick=thickness(i)
        for(let j=0;j<5;j++){
           const a=origin+(j+(i%2)*.5)*tau/5
           const corner=(s,t)=>[(r+t*thick)*sin(a)+s*half*cos(a)*(1+.106*t),h,(r+t*thick)*cos(a)-s*half*sin(a)*(1+.106*t)]
           ring.push({L:[corner(-1,-1),corner(-1,1)],R:[corner(1,-1),corner(1,1)]})
        }
        levels.push(ring)
     }
     function girder(a,b,mat,lo,hi){
       patch([shift(a,lo),shift(b,lo),shift(b,hi),shift(a,hi)],mat)
     }
     function run(level,j,side){
       if(level>15||level===15&&side)return null
       const landing=levels[level][j]
       if(!side)return [landing.L,landing.R]
       const t=levels[level+1][(j+level%2+(side<0?4:0))%5]
       const a=side<0?landing.L:landing.R,b=side<0?t.R:t.L
       // The rising and falling arms meet on the same edge, forming
       // one continuous zigzag in elevation. Cross the intermediate
       // web on the level landing before starting the next run.
       const ends=(p,i)=>level%2?[p[0],lerp(p[0],p[1],.5-.5*web(i))]:
         [lerp(p[0],p[1],.5+.5*web(i)),p[1]]
       return [ends(a,level),ends(b,level+1)]
     }
     // Deep lower boxes taper upwards. Lift the first soffit over
     // the five entrances to keep the central approach clear.
     const section=i=>i===0?.946:i===1?.931:1.205+.959*(1-i/15)**2
     function stair(level,spoke,side){
        const [A,B]=run(level,spoke,side),cover=run(level+2,spoke,side)
        const depth=section(level),flight=!!side
        const [a,b]=A,[c,d]=B
        const p=[a,b,d,c]
        if(near)route(p,flights)
        const inset=flight?.232:.162
        const basePoints=[lerp(a,b,inset),lerp(a,b,1-inset),lerp(c,d,1-inset),lerp(c,d,inset)].map((q,i)=>shift(q,i<2?-depth:-section(level+(flight?1:0))))
        const L=Math.hypot(c[0]-a[0],c[2]-a[2],c[1]-a[1]),n=Math.max(2,Math.round(L/1.286))
        patch(basePoints,copper,[0,0,0,1,n,1,n,0])
        if(far){
           girder(b,d,copper,-1.06,.34)
           return
        }
        if(flight&&level===0){
          // The first two stair arms spring from the dark steel core,
          // with folded infill on both sides of the tapering portal.
          // Keep each portal open all the way through to the oculus.
          const foot=(q,t)=>[mix(q[0],t[0],.317),.106,mix(q[2],t[2],.317)]
          const [A0,A1,B1,B0]=basePoints,C0=foot(B0,A0),C1=foot(B1,A1)
          patch([A0,B0,C0],0x282529)
          patch([B1,A1,C1],copper,[3,1,0,1,2,0])
          patch([B0,B1,C1,C0],0x38302d)
          patch([A0,C0,C1,A1],dark)
          // On the well side the upright web extends behind the
          // bottom treads to the first shoulder of the black support.
          const back=i=>[i[0]*.712,base-.012,i[2]*.712]
          const D0=back(B0),D1=back(A0)
          patch([A0,B0,D0,D1],0x373337)
          patch([D1,D0,C0,A0],0x222023)
          if(near){
            edge(B0,D0,.054,.061,dark)
            edge(B0,C0,.044,.051,dark)
            for(let f of [.17,.67]){
              const U=lerp(A0,B0,f),V=lerp(D1,D0,f)
              edge(U,V,.035,.046,0x242329)
            }
          }
        }
        for(const j of [0,1]){
           const x=A[j],z=B[j],u=basePoints[j],v=basePoints[3-j]
           const e=shift(x,-.279),f=shift(z,-.279)
           patch([e,f,v,u],copper,[0,0,n,0,n,1,0,1])
           girder(x,z,structure,-.184,.079)
           if(near){
             girder(x,z,silver,-.221,-.184)
             patch([shift(x,-.279),shift(z,-.279),shift(z,-.221),shift(x,-.221)],copper,[0,.3,n,.3,n,.388,0,.388])
             if(!flight||level<4)girder(x,z,metal,.079,.124)
           }
           // Join the landing to the adjoining pair of thinner stair girders.
           // Their lower edges have different offsets and leave cracks if
           // only the top faces meet. A folded end plate covers both.
           if(!flight){
             const t=j?[c,d]:[a,b]
             const lip=f=>shift(lerp(t[0],t[1],f),-depth)
             patch([shift(t[0],-.277),shift(t[1],-.277),lip(1-inset),lip(inset)],level?0x37302b:dark)
             if(level>0){
               const lo=level===15?0:(1-web(level))*.5,hi=(1+web(level))*.5
               const X=lerp(t[0],t[1],lo),Z=lerp(t[0],t[1],hi)
               girder(X,Z,dark,-.276,.081)
               if(near){
                 girder(X,Z,rail,.081,1.071)
                 girder(X,Z,dark,1.071,1.152)
                 girder(X,Z,silver,1.152,1.188)
               }
             }
           }
           if(level===0&&!flight&&j===0)continue
           if(near){
              const tA=shift(x,1.071),tB=shift(z,1.071)
              const shoe=!flight||level<4?.124:.079
              patch([shift(x,shoe),shift(z,shoe),tB,tA],rail)
              girder(x,z,dark,1.071,1.153)
              girder(x,z,silver,1.153,1.191)
              const across=A[1-j],toward=B[1-j]
              const top=(a,b)=>shift(lerp(a,b,.034),1.191)
              patch([shift(x,1.191),shift(z,1.191),top(z,toward),top(x,across)],silver)
              girder(lerp(x,across,.034),lerp(z,toward,.034),0x454644,1.132,1.191)
              const count=Math.max(2,Math.round(L/1.359))
              for(let j=0;j<count;j++){
                 const start=lerp(x,z,j/count),end=lerp(x,z,j/count+.019/L)
                 girder(start,end,metal,shoe,1.071)
              }
              if(cover&&level>0&&!k.eco&&(!flight||j!==level%2)){
                const q=shift(cover[0][j],-section(level+2)+.032),r=shift(cover[1][j],-section(level+(flight?3:2))+.032)
                const high=shift(x,1.19),highZ=shift(z,1.19)
                // Turn the net above standing head height. A straight
                // diagonal between inner rails cuts through the upper
                // bodies of visitors on the steeper lower tiers.
                const rise=z[1]-x[1]
                if(j===0&&level<10){
                  const topA=shift(high,1.178),topB=shift(highZ,1.178)
                  patch([high,highZ,topB,topA],safety,[0,0,L,rise,L,1.178+rise,0,1.178])
                  patch([topA,topB,r,q],safety,[0,1.178,L,rise+1.178,L,r[1]-high[1],0,q[1]-high[1]])
                }else patch([high,highZ,r,q],safety,[0,0,L,rise,L,r[1]-high[1],0,q[1]-high[1]])
              }
           }else girder(x,z,0x6c7c87,.066,1.112)
        }
        if(near&&flight){
           const steps=16
           for(let j=0;j<steps;j++){
              const lo=j/steps,hi=(j+1)/steps
              const a0=lerp(a,c,lo),a1=lerp(a,c,hi),b0=lerp(b,d,lo),b1=lerp(b,d,hi)
              const A1=shift(a0,a1[1]-a0[1]),B1=shift(b0,b1[1]-b0[1])
              patch([a0,b0,B1,A1],0x635d57)
              const tipA=lerp(A1,a1,.087),tipB=lerp(B1,b1,.087)
              patch([A1,B1,tipB,tipA],0xd4cbc0)
              patch([tipA,tipB,b1,a1],j%3===0?0x908a82:0x918d84)
           }
        }else if(!flight&&near){
          const cols=Math.max(2,Math.ceil(L/1.153))
          for(let j=0;j<cols;j++){
            const l=lerp(a,c,j/cols),r=lerp(b,d,j/cols),L=lerp(a,c,(j+1)/cols),R=lerp(b,d,(j+1)/cols)
            for(let t=0;t<3;t++)patch([lerp(l,r,t/3),lerp(l,r,(t+1)/3),lerp(L,R,(t+1)/3),lerp(L,R,t/3)], [0xb6ada1,0xb0a89c,0xbab1a6,0xbeb4a6][(level+spoke+j*7+t*11)%4])
          }
          if(level>1&&((level*3+spoke*7)%5===0||level===15)&&(!k.eco||level%3===0)){
             const angle=origin+(spoke+(level%2)*.5)*tau/5
             const q=polar(angle,span(level)+(level%2?1.464:-1.147),a[1])
             guest(q,angle+(level%2?0:pi),level%3===1?'photo':'view')
          }
        }else patch(p,0xb2a89c)
     }
     for(let i=0;i<levels.length;i++)k.phases(function landingRing(){
       for(let j=0;j<5;j++){
         stair(i,j,0)
         if(i<15){stair(i,j,-1);stair(i,j,1)}
       }
     })
     if(far)return
     k.phases(function bearingPiers(){
     if(near)routes.splice(0,routes.length,...flights)
     // Five black steel bearing piers; a narrow glazed lift shares one spoke.
     for(let j=0;j<5;j++){
       G(0,0,0,origin+j*tau/5,()=>{
          box(0,.511,7.21,1.527,1.017,3.53,dark)
          if(near)for(let i=0;i<5;i++)box((i-2)*.254,base-.541,8.94,.112,.981,.453,0x443735)
       })
     }
     })
     // The shaft follows the taper of the structure. The eight landings are
     // the even spokes of the lattice. Keep the central sightline open, with
     // two dark runners around the curved glazing and exposed guide cables.
     k.phases(function lift(){
       G(0,0,0,elevatorBearing,()=>{
         const track=(j,x,z=0)=>[x,base+j*climb,shaftRadius(j)+z]
         for(let i=0;i<15;i++){
           for(const s of both){
             const guide=(x,z,w,d,m)=>edge(track(i,x*s,z),track(i+1,x*s,z),w,d,m)
             guide(1.052,-.267,.199,.451,dark)
             if(near){
                guide(1.151,-.489,.044,.029,silver)
                guide(.943,-.429,.042,.128,metal)
                guide(.811,-.032,.092,.101,metal)
                guide(.747,-.217,.027,.034,silver)
                guide(.634,-.169,.019,.024,0x8a8d8c)
                guide(.292,-.171,.068,.089,dark)
                if(i%2===0){
                  edge(track(i,.887*s,-.512),track(i,.887*s,.142),.191,.287,dark)
                  edge(track(i,.61*s,-.11),track(i,1.119*s,-.11),.131,.16,metal)
                  edge(track(i,1.059*s,.032),track(i-.2,1.059*s,-.214),.09,.092,metal)
                }
             }
           }
           patch([track(i,-.943),track(i,.943),track(i+1,.943),track(i+1,-.943)],near?rail:deep)
           if(near)for(const t of [.026,.564]){
             const a=lerp(track(i,-.946),track(i+1,-.946),t),b=lerp(track(i,.946),track(i+1,.946),t)
             girder(a,b,dark,-.027,.042)
             if(i%2===0&&t===.026)edge(shift(a,.549),shift(b,.549),.129,.089,metal)
           }
         }
         if(!near)return
         edge(track(15,-1.17,-.232),track(15,1.17,-.232),.446,.387,dark)
         const N=32
         const cab=(i,y,w=1)=>[1.091*w*sin(i*tau/N),base+y,4.198+.843*w*cos(i*tau/N)]
         for(let i=0;i<N;i++){
           const wall=(y,h,m,w=1)=>patch([cab(i,y,w),cab(i+1,y,w),cab(i+1,h,w),cab(i,h,w)],m)
           wall(.001,.094,dark)
           wall(.094,.177,silver)
           wall(.177,2.403,rail)
           wall(2.403,2.481,dark)
           wall(2.481,2.665,silver)
           wall(2.665,2.705,dark)
           wall(.896,.924,silver,1.008)
           wall(2.341,2.37,lamp,.981)
           for(const h of [.177,2.403,2.705])
             patch([[0,base+h,4.198],cab(i,h),cab(i+1,h)],h===2.403?trim:dark)
           if(i%4===0||i===13||i===19)edge(cab(i,.174),cab(i,2.409),.041,.057,i%4===0?silver:dark)
         }
         box(0,base+1.27,4.84,.513,2.26,.133,dark)
         for(let i=0;i<4;i++)for(const s of both)
           rod(s*.065,base+1.113+i*.068,4.757,s*.065,base+1.113+i*.068,4.733,.019,trim,6)
         box(.799,base+1.105,3.556,.134,.368,.11,metal)
         for(const h of [1.073,1.159])rod(.799,base+h,3.507,.799,base+h,3.484,.031,h===1.073?dark:lamp,10)
       })
     })
   }

   // Continuous glass ribbons sampled over the actual corners of successive plans.
   function belt(p,q,a,b,bays=1.6,step=3.85,m=tower){
     for(let j=0;j<p.length;j++){
        const n=(j+1)%p.length,one=at(p[j],a),two=at(p[n],a),three=at(q[n],b),four=at(q[j],b)
        const u=Math.max(1,Math.round(Math.hypot(one[0]-two[0],one[2]-two[2])/bays))/12
        const v=Math.max(1,Math.round((b-a)/step))/8
        if(near&&p===mall&&j===6){
          // A clear-through view onto Vessel from the public galleries.
          const l=.5-(hallX+halfHall)/facadeL,r=.5-(hallX-halfHall)/facadeL
          const strip=(s,t,y)=>{
            const X=lerp(one,two,s),Z=lerp(one,two,t)
            patch([shift(X,y-a),shift(Z,y-a),shift(Z,b-a),shift(X,b-a)],m,[s*u,0,t*u,0,t*u,(b-y)/step/8,s*u,(b-y)/step/8])
          }
          strip(0,l,a);strip(l,r,26.16);strip(r,1,a)
        }else patch([one,two,three,four],m,[0,0,u,0,u,v,0,v])
     }
   }
   const square=(x,z,w,d,offset=0)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2-offset,z+d/2],[x-w/2+offset,z+d/2]]
   function taper(levels,style){
     for(let i=0;i<levels.length-1;i++){
        const [a,p]=levels[i],[b,q]=levels[i+1]
        if(a===b){floor(p,a,ash);continue}
        belt(p,q,a,b,1.54,style===10?4.21:4.34)
        if(far)continue
        for(let j=0;j<p.length;j++){
           const n=(j+1)%p.length
           edge(at(p[j],a+(style===10&&i===0?.04:0)),at(q[j],b),.537,.68,0xbac5ce)
           if(i&&b-a>21){
              const bars=near?Math.max(1,Math.floor(Math.hypot(p[n][0]-p[j][0],p[n][1]-p[j][1])/6.23)):1
              for(let s=1;s<bars;s++){
                 const x=at(lerp(p[j],p[n],s/bars),a),y=at(lerp(q[j],q[n],s/bars),b)
                 edge(x,y,.126,.172,0x859cae)
              }
           }
           if(i&&a!==levels[i-1][0])edge(at(p[j],a),at(p[n],a),.225,.39,0x66747d)
        }
     }
   }
   function crown(corners,deepPoint,ystep){
     // The tilted, open truss crown is bounded by an inverted triangular rim.
     const [A,B,C,D]=corners
     for(let j=0;j<4;j++){
        const one=corners[j],two=corners[(j+1)%4]
        const u=Math.hypot(one[0]-two[0],one[2]-two[2])/19.2
        patch([[one[0],ystep,one[2]],[two[0],ystep,two[2]],two,one],tower,[0,0,u,0,u,(two[1]-ystep)/34,0,(one[1]-ystep)/34])
        if(!far)edge(one,two,.79,.81,trim)
     }
     patch([A,B,D],metal)
     patch([C,B,deepPoint],0x5d6e84)
     patch([C,D,deepPoint],0x687996)
     patch([B,D,deepPoint],0x505e72)
     for(const [a,b] of [[C,B],[C,D],[B,D]])edge(a,b,1.593,1.706,trim)
     if(far){
       for(let i=1;i<=3;i++){
         const t=i*.25
         edge(lerp(C,D,t),lerp(B,D,t),.51,.47,0x7e8e9c)
         edge(lerp(C,B,t),lerp(B,D,1-t),.51,.46,0x8794a3)
       }
       return
     }
     for(let j=1;j<=5;j++){
        const t=j/6
        edge(lerp(C,D,t),lerp(B,D,t),.445,.438,silver)
        edge(lerp(C,B,t),lerp(B,D,1-t),.442,.421,silver)
     }
     for(const [u,v] of [[C,B],[C,D],[B,D]]){
       for(let i=1;i<=6;i++){
          const t=i/7,s=lerp(u,v,t)
          edge(s,deepPoint,.267,.309,0x8b9395)
          if(near)edge(lerp(u,deepPoint,t),lerp(v,deepPoint,t),.157,.155,0x909698)
       }
     }
   }
   function edgeDeck(){
     const y=edgeHeight
     const A=edgeA,B=edgeB,C=edgeC,D=edgeD,E=edgeE
     // The three exposed sides have inclined laminated guards. The
     // underside tapers in triangular steel trays toward a narrow point.
     const pane=[[158.629,-62.987],[167.629,-62.987],[165.58,-58.287]]
     const rim=[A,C,D,B,E],all=[...rim,...pane],d=[5.721,1.291,1.772,5.861,6.417,4.284,3.242,2.866]
     const pts=all.map(p=>new T.Vector2(...p))
     const ids=T.ShapeUtils.triangulateShape(pts.slice(0,5),[pts.slice(5)])
     const lower=i=>at(all[i],y-d[i])
     for(const [t,tri] of ids.entries()){
        if(near)paving(tri.map(i=>all[i]),y,0xabaeaf)
        else patch(tri.map(i=>at(all[i],y)),0xb5b8ba)
        patch(tri.map(lower),[0x4b586c,0x596879,0x56636c,0x484f60][t%4])
     }
     for(let j=0;j<5;j++){
        const n=(j+1)%5
        patch([at(all[j],y),at(all[n],y),lower(n),lower(j)],j>2?0x4d5058:0x535d68)
     }
     patch(pane.map(p=>at(p,y)),near?skyFloor:rail)
     if(!far)for(let j=0;j<3;j++){
        const p=pane[j],q=pane[(j+1)%3]
        patch([at(p,y),at(q,y),lower(5+(j+1)%3),lower(5+j)],0x3c5262)
        edge(at(p,y-.009),at(q,y-.009),.138,.063,silver)
        if(near){
          edge(at(p,y+.026),at(q,y+.026),.082,.017,deep)
          const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.537)
          for(let t=.5;t<n;t++){
             const r=lerp(p,q,t/n)
             rod(...at(r,y+.029),...at(r,y+.039),.025,silver,6)
          }
        }
     }
     const crown=[[154.112,-97.041],[179.029,-53.45],[124.372,-53.45],[124.372,-61.373]]
     for(let j=0;j<3;j++){
        const a=rim[j],b=rim[j+1],length=Math.hypot(b[0]-a[0],b[1]-a[1])
        const start=at(crown[j],y+2.743),tip=at(crown[j+1],y+2.743)
        patch([at(a,y),at(b,y),tip,start],rail)
        edge(at(a,y-.318),at(b,y-.318),.385,.683,trim)
        if(!near)continue
        edge(start,tip,.021,.017,0x709498)
        edge(at(a,y+.077),at(b,y+.077),.141,.058,0x424646)
        // Clear glass without heavy mullions, small pins at the shoe.
        for(let i=0,n=[29,32,4][j];i<n;i++){
           const t=i/n,p=lerp(a,b,t),q=lerp(start,tip,t)
           edge(at(p,y+.091),q,.014,.013,0x689193)
           const lower=at(lerp(a,b,(i+.5)/n),y+.084)
           const upper=lerp(start,tip,(i+.5)/n)
           edge(lower,lerp(lower,upper,.053),.148,.073,silver)
        }
        const n=Math.ceil(length/1.41)
        for(let i=1;i<n;i++){
          const t=i/n,s=lerp(lower(j),lower(j+1),t)
          edge(shift(s,.023),at(lerp(a,b,t),y-.671),.026,.042,0x293742)
        }
     }
     // Keep upper-level shadow recesses and the crown visible from
     // Empire State. The broad black spandrel sits directly over Edge.
     box(154.143,y+3.037,-65.428,.278,6.082,10.742,deep)
     box(154.272,y+5.877,-65.428,.377,.289,10.804,trim)
     if(far)return
     if(near)G(154.118,y,deck.z,pi/2,()=>{
        box(0,3.849,.398,10.93,.271,.744,silver)
        label(8,0,4.942,.281,5.123,1.189)
        label(18,0,3.266,.282,3.132,.39)
        for(const s of both){
          box(s*.697,1.395,.232,1.36,2.773,.061,silver)
          box(s*1.475,1.475,.297,.173,2.95,.187,trim)
          box(s*1.646,1.492,.313,.049,2.934,.069,lamp)
          box(s*3.419,1.806,.232,2.978,3.535,.109,0x465968)
          label(26,s*3.412,1.982,.321,1.703,.983)
        }
        box(0,2.852,.288,2.849,.114,.175,trim)
        box(1.933,1.236,.352,.263,.485,.132,dark)
        rod(1.933,1.227,.418,1.933,1.227,.44,.074,lamp,10)
     })
     const [l,r,a,b,h]=skySteps,N=20
     if(!near){
       patch([[a,y,l],[a,y,r],[b,y+h,r],[b,y+h,l]],0xb8ada1)
       return
     }
     for(let j=0;j<N;j++){
       const x=mix(a,b,j/N),X=mix(a,b,(j+1)/N),Y=y+h*(j+1)/N
       box((x+X)*.5,(y+Y)/2-.024,(l+r)*.5,x-X-.003,Y-y+.048,r-l,0xa3998c)
       box(x+.009,Y-.023,(l+r)*.5,.057,.042,r-l+.017,0x665c54)
       for(const s of both)box((x+X)*.5,Y+.008,s<0?l+.236:r-.236,x-X-.013,.018,.045,0xe8e5d3)
     }
     for(const z of [l,r]){
       patch([[a,y+.012,z],[b,y+h+.012,z],[b,y+h+1.194,z],[a,y+1.194,z]],rail)
       edge([a,y+1.2,z],[b,y+h+1.2,z],.081,.063,metal)
       for(let i=0;i<=5;i++){
         const q=mix(a,b,i/5),Y=y+h*i/5
         box(q,Y+.596,z,.046,1.205,.045,silver)
       }
     }
     box(b-.255,y+h-.068,(l+r)*.5,.513,.134,r-l,metal)
     for(const [u,v,angle,role] of [[176.41,-54.79,1.04],[175.68,-55.37,.849,'photo'],
       [165.96,-72.66,2.154],[161.72,-54.89,.219],[141.69,-55.184,-.542],[132.73,-55.873,-.777,'photo'],
       [164.611,-60.204,-.273,'photo'],[167.473,-62.78,-.847],[157.558,-76.128,1.589],[155.427,-80.845,1.613,'photo'],
       [159.742,-74.052,1.637],[156.149,-69.849,1.545],[156.48,-89.561,2.264],[170.571,-64.979,1.757,'photo']]){
       const Y=edgeLevel(u,v)
       if(Y!=null)guest([u,Y,v],angle,role)
     }
   }
   function towers(){
     // The mirrored slants of the KPF office pair face across the long atrium.
     const podium=mall
     belt(podium,podium,near?8.2:0,43.5,2.34,5.01)
     floor(podium,43.5,0x979c9d)
     const top30=[[105,-103],[154,-103],[154,-61.5],[105,-61.5]]
     taper([
        [43.5,[[56,-102],[162,-105],[162,-47],[54,-46]]],
        [106,[[59,-102],[162,-105],[162,-47],[57,-46]]],
        [106,[[86,-102],[161,-104],[161,-46],[84,-46]]],
        [251,[[95,-102],[157,-104],[157,-50],[94,-50]]],
        [251,[[99,-102],[157,-104],[157,-57],[98,-57]]],
        [345,top30],[354,top30]
     ],30)
     // The open V is cut into the north-east corner. The main truss
     // joins the higher south-east tip to the north-west roofline.
     crown([[105,367.8,-61.5],[105,371.9,-103],[154,359.1,-103],[154,395,-61.5]],[133.3,354,-80.5],354)
     edgeDeck()
     const floor10=[[72,56],[146,56],[146,108],[72,108]]
     const top10=[[92,58],[141,58],[141,102],[92,102]]
     belt(t10,t10,near?7.6:0,14,2.1)
     floor(floor10,14,deep)
     taper([[14,floor10],[69,floor10],[69,[[75,56],[145,56],[145,107],[75,107]]],
       [119,[[78,56],[144,56],[144,105],[78,105]]],
       [119,[[88,56],[144,56],[144,105],[88,105]]],[238,top10]],10)
     crown([[141,252,58],[141,257,102],[92,239,102],[92,273,58]],[117,237.8,81],238)
     if(far)return
     // Tenth Avenue display, the stepped shops atrium and skylights.
     for(let i=0;i<5;i++){
       const x=75+i*17
       box(x,43.94,2,10.7,.81,82,0x8e9da7)
       for(let j=0;j<12;j++)box(x,44.402,-36+j*6.72,10.45,.27,.155,trim)
     }
     for(const [x,z] of [[112,-86],[107,80]]){
       if(near)for(let j=0;j<6;j++)box(x+j*2.6,44.67,z,2.45,2.32,8.51,metal)
     }
     if(near){
       for(let i=0;i<5;i++){
         const x=62+6.6*i
         box(x,106.27,-74,2.73,.57,48,0x76866f)
       }
       for(let i=0;i<3;i++)box(96+i*3.5,251.31,-77,2.38,.62,37,0x646c5b)
     }
   }
   function residences(){
     // SOM stone pleats. Successive terraces recede around the corners.
     const profiles=[
       [0,-77,-105,-30,-49],[54,-77,-105,-30,-49],[54,-76,-104,-33,-54],
       [84,-76,-104,-33,-54],[84,-74,-101,-35,-57],[135,-74,-101,-35,-57],
       [135,-73,-98,-36,-60],[199,-73,-98,-36,-60],[199,-71,-97,-38,-61],
       [232,-71,-97,-38,-61],[232,-70,-96,-39,-64],[263,-70,-96,-39,-64],
       [263,-68,-95,-40,-65],[282,-68,-95,-40,-65],[282,-67,-94,-40,-66],
       [305,-67,-94,-40,-66]]
     const cham=(x,z,X,Z)=>[[x,z+4],[x+4,z],[X-4,z],[X,z+4],[X,Z-4],[X-4,Z],[x+4,Z],[x,Z-4]]
     for(let i=0;i<profiles.length;i+=2){
       const [base,x,z,X,Z]=profiles[i],top=profiles[i+1][0],a=base|| (near?7.6:0)
       const p=cham(x,z,X,Z)
       belt(p,p,a,top,1.44,3.57)
       floor(p,top,ash)
       for(let j=0;j<8;j++){
          const u=p[j],v=p[(j+1)%8],l=Math.hypot(v[0]-u[0],v[1]-u[1])
          const n=far?1:Math.round(l/(near?2.33:3.44))
          for(let s=0;s<n;s++){
            const t=s/n,P=lerp(u,v,t),dx=(v[0]-u[0])/l,dz=(v[1]-u[1])/l
            const width=far ? 1.45 : near ? .87 : 1.05
            const Q=[P[0]+dx*width+dz*.44,P[1]+dz*width-dx*.44]
            slab(P,Q,a,top+.33,limestone)
            if(!far)slab(Q,lerp(u,v,t+width/l),a,top+.33,0xb39c86)
          }
          if(!far)edge(at(u,top),at(v,top),.328,.521,limestone)
       }
     }
     // 15 Hudson Yards transitions continuously from a rectangular base to
     // four bow-fronted lobes. Vary both orientation and curvature over height.
     const count=far?24:near?64:40
     function plate(t){
       return Array.from({length:count},(_,i)=>{
          const a=i*tau/count,u=Math.pow(t,1.59)
          const cx=Math.sign(sin(a))*abs(sin(a))**.217,cz=Math.sign(cos(a))*abs(cos(a))**.217
          const length=1-.143*cos(4*a)
          return [-62.78+mix(cx*14.37,sin(a)*16.12*length,u),70.23+mix(cz*23.16,cos(a)*18.33*length,u)]
       })
     }
     const steps=far?3:near?16:8
     for(let j=0;j<steps;j++){
        const p=plate(j/steps),q=plate((j+1)/steps)
        const lo=j*276/steps||(near?7.6:0),hi=(j+1)*276/steps
        belt(p,q,lo,hi,1.46,3.43)
        if(near)for(let i=0;i<count;i+=4)edge(at(p[i],lo),at(q[i],hi),.113,.123,0x8ca2ad)
        if(j===steps-1)floor(q,hi,ash)
     }
   }

   function shed(){
      const plan=rect(-47.48,50.75,-7.71,89.63)
      belt(plan,plan,near?9.16:0,33.3,1.65,4.2)
      floor(plan,33.3,ash)
      if(far){box(-26.3,22.32,70.2,43.7,27.5,44.5,trim);return}
      // Each pocket is a cubic triangular patch. Its height vanishes on
      // all three edges. Differentiate the membrane to avoid a faceted
      // reflection moving over what should read as one inflated cushion.
      function pillow(a,b,c,h=.632){
         const A=b[0]-a[0],B=b[1]-a[1],C=b[2]-a[2],D=c[0]-a[0],E=c[1]-a[1],F=c[2]-a[2]
         const det=A*E-D*B
         if(abs(det)<.0001)return
         if(det<0)return pillow(a,c,b,h)
         const n=near?(k.eco?4:7):2
         const row=[]
         for(let i=0;i<=n;i++){
            const u=i/n,r=row[i]=[]
            for(let j=0;j<=n-i;j++){
               const v=j/n,w=1-u-v
               const dz=C+27*h*v*(w-u),dZ=F+27*h*u*(w-v)
               const nx=B*dZ-E*dz,ny=D*dz-A*dZ,s=1/Math.hypot(nx,ny,det)
               const x=a[0]+u*A+v*D,y=a[1]+u*B+v*E,z=a[2]+u*C+v*F+27*h*u*v*w
               r[j]=[x,y,z,nx*s,ny*s,det*s,u,v]
               if(!i||!j)continue
               patch([row[i-1][j-1],r[j-1],row[i-1][j]],cushion)
               patch([row[i-1][j],r[j-1],r[j]],cushion)
            }
            if(i)patch([row[i-1][n-i],r[n-i],row[i-1][n-i+1]],cushion)
         }
      }
      function quadrant(a,b,c,d,reverse,h){
         if(reverse){pillow(a,b,d,h);pillow(b,c,d,h)}
         else{pillow(a,b,c,h);pillow(a,c,d,h)}
      }
      // A glazed fixed structure remains just inside the travelling steel.
      // The south and north faces are parallel to both sets of wheel trucks.
      const shellX=-26.23,shellZ=70.17
      const shell=[[-5.12,shellZ,pi/2,43.86],[shellX,rails[0],pi,42.22],[shellX,rails[1],0,42.22]]
      box(shellX,36.404,shellZ,41.56,.227,42.428,0xafb7ba)
      for(const [x,z,dir,L] of shell)k.phases(function membrane(){
        G(x,0,z,dir,()=>{
          const end=dir===pi/2,half=L*.5,w=half-1.423
          const low=10.14,H=36.889
          if(end){
             const p=(i,j)=>[(i-2)*w*.5,low+j*6.312+.024*(2-i),j===4?-.38:.065]
             for(let j=0;j<4;j++)for(let i=0;i<4;i++)
               quadrant(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),(i+j)%2===0,.832)
             const skirt=[6.61,8.09,9.93,6.09,2.79]
             for(let i=0;i<4;i++){
                const a=p(i,0),b=p(i+1,0),c=[a[0],skirt[i],.028],d=[b[0],skirt[i+1],.028]
                quadrant(c,d,b,a,i>1,.261)
                edge(c,d,.316,.341,silver)
                edge(a,b,.163,.131,silver)
             }
             // Rounded upper corners join the two vertical leading shoes.
             for(let s of both){
                const X=s*(half-3.152),y=H-3.152
                for(let j=0;j<11;j++){
                   const p=(j,r)=>[X+s*r*sin(j*pi/22),y+r*cos(j*pi/22),.471]
                   patch([p(j,1.702),p(j,3.152),p(j+1,3.152),p(j+1,1.702)],silver)
                   patch([p(j,3.152),p(j,3.152).map((q,i)=>i===2?q-1.782:q),p(j+1,3.152).map((q,i)=>i===2?q-1.782:q),p(j+1,3.152)],silver)
                }
                box(s*(half-.716),17.52,-.311,1.428,32.42,1.55,silver)
                if(near)for(let j=0;j<12;j++)box(s*(half-.68),3.487+j*2.534,.482,1.381,.018,.041,metal)
             }
             box(0,H-.712,-.296,L-6.302,1.422,1.517,silver)
          }else{
             // The long walls use much narrower, steeply raked diagonals.
             const count=8
             const p=(i,j)=>[-w+2*w*i/count+(i>0&&i<count&&j%2?1.847:0),low+j*8.747,j===3?-.092:.033]
             for(let j=0;j<3;j++)for(let i=0;i<count;i++)
                quadrant(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j%2===0,.427)
             for(let s of both)box(s*(half-.718),18.147,-.256,1.402,30.744,.691,silver)
             for(let i of [0,4,8]){
                const q=p(i,0),left=p(Math.max(0,i-1),0),right=p(Math.min(8,i+1),0)
                const mid=i===4,X=mid?0:q[0]-Math.sign(q[0])*1.018
                const a=[X-(mid?2.653:1.323),2.032,.131],b=[X+(mid?2.653:1.323),2.032,.131]
                if(i>0)pillow(left,a,q,.339)
                if(i<8)pillow(q,b,right,.333)
                pillow(a,b,q,.181)
                edge(left,a,.205,.282,silver);edge(b,right,.205,.282,silver)
             }
             box(0,H-.258,-.253,L-.095,.441,.594,silver)
             box(0,low-.112,-.275,L-.241,.203,.65,silver)
          }
          if(!near)return
          const d=end?-1.582:-1.416
          const n=end?15:14,pitch=L/n
          box(0,4.63,d-2.847,L,9.337,.19,0x1c2932)
          box(0,9.166,d-.832,L,.328,2.774,dark)
          for(let i=0;i<n;i++){
             const x=-half+(i+.5)*pitch
             if(i%2===0)edge([x-pitch*.51,.117,d-1.414],[x+pitch*.733,9.108,d-1.414],.217,.234,metal)
             if(i%2===1)edge([x+pitch*.51,.117,d-1.487],[x-pitch*.733,9.108,d-1.487],.197,.214,metal)
             box(x,7.719,d-1.456,pitch*.794,.061,.126,lamp)
             box(x+pitch*.5,4.624,d,.089,9.092,.193,dark)
             const a=x-pitch*.5,b=x+pitch*.5
             patch([[a,.105,d],[b,.105,d],[b,9.075,d],[a,9.075,d]],rail)
          }
          for(let y of [.17,3.67,6.81,9.016])box(0,y,d+.042,L,.121,.136,dark)
          const entry=end?-3.007:-9.623
          G(entry,0,d+.091,0,()=>{
             box(0,4.649,.126,9.353,1.439,.258,0x32363a)
             label(end?27:6,0,4.661,.276,6.38,.714)
             for(let s of both){
               const x=s*1.791
               for(let j=-1;j<=1;j++)box(x+j*1.696,1.845,.038,.083,3.412,.124,silver)
               box(x,3.572,.041,3.504,.111,.124,silver)
               for(let j of both)box(x+j*.184,1.458,.143,.047,.917,.083,silver)
             }
             box(0,3.796,.442,8.635,.081,1.252,metal)
             box(0,3.743,.867,8.002,.053,.083,lamp)
          })
        })
      })
      for(const track of rails)k.phases(function wheelTrucks(){
         box(-6.136,.119,track,83.208,.073,.254,silver)
         if(near)for(const s of both){
            box(-6.136,.112,track+s*.189,83.196,.038,.117,0x434746)
            box(-6.136,.12,track+s*.272,83.192,.04,.047,metal)
         }
         for(const [X,n] of bogies)G(X,0,track,track===rails[0]?pi:0,()=>{
           const y=1.069,r=.9144,pace=1.913
           for(let j=0;j<n;j++){
             const x=pace*(j-(n-1)*.5)
             rod(x,y,-.376,x,y,.376,r,silver,near?32:10)
             if(!near)continue
             rod(x,y,.381,x,y,.419,.577,trim,24)
             rod(x,y,.417,x,y,.475,.482,silver,24)
             for(let q=0;q<10;q++){
               const X=x+.529*sin(q*tau/10),Y=y+.529*cos(q*tau/10)
               rod(X,Y,.414,X,Y,.451,.027,metal,6)
             }
             // The side cheek fits two shallow arches around each axle.
             for(let q=0;q<14;q++){
               const p=q=>[x+.956*cos(q*pi/14),y+.958*sin(q*pi/14),.353]
               const a=p(q),b=p(q+1)
               patch([a,b,[b[0]*.842,2.242,.335],[a[0]*.842,2.242,.335]],silver)
               edge(a,b,.035,.053,dark)
             }
           }
           if(!near)return
           const extent=n*.807
           for(let s of both)patch([[0,2.217,.34],[extent*s,2.217,.34],[extent*.879*s,3.07,.302],[0,3.28,.302]],silver)
           if(n===2)label(27,-.953,1.794,.396,1.039,.144)
           // Stanchions are immediately outside the wheel sweep.
           for(let s of both){
             const X=s*(n*.989+.123)
             rod(X,.108,.929,X,.153,.929,.184,dark,10)
             rod(X,.135,.929,X,1.091,.929,.024,dark,7)
           }
           box(0,1.044,.929,n*1.978+.251,.052,.025,dark)
         })
      })
   }
   function podium(){
      const fronts=[
       [mall,8.2,1],[t10,7.6,3],[lobby35,7.6,4],[rect(-77,47,-48,94),7.6,5]
      ]
      for(const [poly,h,n] of fronts){
        k.phases(()=>floor(n===1?[...poly,shop(halfHall,0),shop(halfHall,29),shop(-halfHall,29),shop(-halfHall,0)]:poly,h,deep))
        for(let i=0;i<poly.length;i++)k.phases(function frontage(){
           if(n===1&&i===6)return
           const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length]
           const len=Math.hypot(x-u,z-v)
           const step=Math.max(1,Math.round(len/6.09)),w=len/step
           const idx=i===0&&n===1?2:n
           G((x+u)/2,0,(z+v)/2,Math.atan2(v-z,x-u),()=>{
              if(len<2){box(0,h/2,-.161,len,h,.322,deep);return}
              box(0,h/2,-1.54,len,h,.276,deep)
              box(0,h-.441,-.08,len,.842,.686,0x505759)
              box(0,.238,-.07,len,.355,.493,0x939595)
              box(0,h*.709,-.024,len-.729,.122,.312,silver)
              plane(0,h*.454,-.116,len,h*.89,rail)
              const centre=Math.floor(step/2)
              for(let j=0;j<step;j++){
                 const x=w*(j+.5)-len/2
                 box(x-w/2,h/2,.012,.167,h,.323,silver)
                 for(const s of both)box(x+s*w*.166,h*.469,.025,.058,h*.91,.136,metal)
                 box(x,5.9,-1.199,w*.79,.065,.253,lamp)
                 for(const s of both){
                    const q=x+s*w*.304
                    box(q,.701,-.885,w*.238,1.102,.625,0x684d3f)
                    box(q,1.29,-.85,w*.248,.092,.711,0xcbaa80)
                    box(q,1.839,-.873,w*.065,.995,.252,0xb89873)
                    const end=Math.min(j,step-1-j)===0
                    const offset=end?(j===0?.096:-.096)*w:0
                    box(q+offset,3.38+i*.006,-1.244,end?w*.193:w*.27,1.531,.137,[0x826254,0xd4bd9c,0x627580,0x735b50][(j+i)%4])
                 }
                 if(j===centre&&len>=9){
                    const span=Math.min(11.3,len*.713)
                    box(x,4.834,.161,span,1.228,.271,deep)
                    box(x,4.213,1.219,span+.133,.164,2.78,metal)
                    label(idx,x,4.831,.341,span*.835,.653)
                    for(let j=-1;j<=1;j++)box(x+j*1.15,1.826,.134,.124,3.62,.29,silver)
                    box(x,3.61,.173,2.439,.131,.279,silver)
                    box(x,1.13,.249,2.321,.054,.134,metal)
                 }else if(n===1&&j%3===0&&abs(j-centre)>1&&w>3){
                    box(x,4.282,.111,w,.84,.13,deep)
                    label(9+(i+j)%6,x,4.275,.219,w*.719,.446)
                 }
              }
           })
        })
      }
      // The Shops west atrium, tall clear bays set between horizontal fins.
      k.phases(atrium,galleries,shoppingConcourse)
   }
   function display(width,height,index,brand,outside=false){
      // A glazed two-sided shopfront with lit recesses. Keep the return
      // behind the clear pane so the displays exhibit true parallax.
      const w=width,h=Math.min(4.92,height),pale=index%3===1,coffee=brand===24||brand===19||brand===15
      const jewellery=brand>=12&&brand<=14
      const accents={12:0x3d5345,13:0x77b9b3,14:0x713e34,15:0xcd5532,19:0x76363b,24:0x777053,28:0xbe9e79,30:0x9e2e24,31:0x27516a}
      const frame=accents[brand]??(pale?0xd9cdb5:0x343537),wall=coffee?0x775133:pale?0xe1d4bf:0x665249
      box(0,height*.5,-1.691,w-.008,height,.256,wall)
      box(0,(height+h)*.5-.628,-.542,w-.009,height-h+1.256,1.12,frame)
      box(0,.127,-.624,w-.004,.234,1.35,metal)
      box(-w*.5+.122,height*.5,-.739,.244,height,1.66,frame)
      box(w*.5-.047,height*.5,-.743,.093,height,1.613,silver)
      const top=h-1.254
      patch([[-w*.5+.24,.454,.025],[w*.5-.09,.454,.025],[w*.5-.09,top,.025],[-w*.5+.24,top,.025]],rail)
      box(0,top-.053,-.642,w-.451,.062,.131,lamp)
      const board=Math.min(w-.43,brand===24?4.8:brand===12||brand===31?5.29:3.168)
      box(0,top+.66,.087,board+.293,1.034,.087,0x1e2326)
      label(brand,0,top+.663,.142,board,.492)
      if(outside||!k.eco){
         // Fine brass returns and an illuminated reveal remain visible
         // through the reflected plaza when seen at an oblique angle.
         box(0,top+.011,.087,w-.071,.076,.105,bronze)
         box(0,.451,.075,w-.055,.053,.052,bronze)
         for(const s of both){
            box(s*(w*.5-.176),top*.5+.16,.083,.089,top-.31,.06,bronze)
            box(s*(w*.5-.277),top*.5+.173,.064,.023,top-.467,.027,lamp)
            if(height>6.77){
               for(let j=0;j<4;j++)box(s*(w*.183+j*.083*w),top+2.879,.039,.053,2.329,.072,bronze)
            }
         }
      }
      const colors=[0xc68e65,0x4c2624,0x2e3338,0xe7cc9f,0x75462c,0x576454,0xceaf9c,0x464e5e]
      if(w>10){
         // A pair of recessed doors separates the two vitrines.
         box(0,top*.5,-1.089,2.817,top,.052,0x25313b)
         for(let j=-1;j<=1;j++)box(j*1.303,top*.5,-.137,.056,top,.064,silver)
         for(let s of both)box(s*.157,1.356,.096,.038,1.02,.072,bronze)
         box(0,top-.137,-.058,2.69,.063,.119,silver)
      }
      for(let s of both){
         const x=w*s*.236,display=colors[(index+(s>0?0:3))%8]
         if(coffee){
           box(x,.739,-.79,w*.305,.964,.911,0x6b4d32)
           box(x,1.228,-.801,w*.324,.096,1.012,0xe7d9c0)
           box(x,2.465,-1.476,w*.284,.812,.118,0x312923)
           for(let t=-1;t<=1;t++){
             const X=x+t*1.152
             box(X,2.736,-1.408,.964,.052,.037,lamp)
             for(let q=0;q<5;q++)box(X,2.621-q*.093,-1.405,.719+.143*sin(t+q),.019,.033,trim)
             if(t===0&&s>0){
               box(X,1.552,-.792,.861,.479,.558,metal)
               box(X,1.766,-.434,.946,.105,.163,silver)
               for(let l of both)rod(X+l*.215,1.574,-.501,X+l*.215,1.685,-.501,.053,dark,6)
             }else{
               box(X,1.358,-.742,.964,.068,.575,bronze)
               for(let j=-2;j<=2;j++)box(X+j*.176,1.447,-.683,.149,.13,.282,[0xb4713f,0x7d4725,0xd69842][(j+2)%3])
               box(X,1.52,-.422,.979,.388,.047,rail)
             }
           }
           for(let q of both){
             box(x+q*1.566,top-.34,-.577,.021,.68,.021,dark)
             rod(x+q*1.566,top-.891,-.577,x+q*1.566,top-.679,-.577,.149,lamp,10)
           }
           continue
         }
         box(x,.927,-.818,w*.309,1.314,.623,pale?0xab7d54:0xcca575)
         box(x,1.631,-.817,w*.34,.089,.711,trim)
         box(x,2.214,-1.434,w*.31,2.772,.094,index%2?0x867565:0xb1ad9e)
         if(jewellery){
           for(let t=-1;t<=1;t++){
             const X=x+t*w*.093
             box(X,1.767,-.713,.473,.181,.342,frame)
             box(X,2.044,-.72,.242,.38,.175,0xe4d7bd)
             for(let j of both)edge([X+j*.112,2.193,-.616],[X,2.017,-.609],.021,.016,bronze)
             box(X,1.974,-.606,.033,.084,.032,lamp)
           }
           box(x,2.033,-.411,w*.306,.799,.043,rail)
           box(x,2.424,-.673,w*.322,.044,.592,bronze)
           box(x,2.396,-.772,w*.286,.017,.131,lamp)
           continue
         }
         if(!k.eco||outside){
           if(brand===28){
             for(let i=0;i<2;i++){
               const y=1.695+i*.459
               if(i)box(x,y-.031,-.734,3.972,.069,.591,bronze)
               for(let n=-6;n<=6;n++){
                 box(x+n*.24,y+.119,-.722,.12,.238,.12,n%2?0xab7a43:0x582d1a)
                 box(x+n*.24,y+.249,-.722,.069,.04,.069,dark)
               }
             }
           }else if(brand===10||(index+(s>0?0:1))%2===0){
             box(x,1.873,-.775,.552,.399,.241,display)
             for(const q of both)box(x+q*.121,2.124,-.686,.019,.142,.022,metal)
             box(x,2.189,-.684,.253,.019,.022,metal)
             box(x,1.918,-.635,.081,.056,.024,trim)
           }else{
             for(const t of w>10?[-1,0,1]:[0]){
               const X=x+t*1.036,m=t===0?display:colors[(index+t+8)%8]
               box(X,2.134,-.748,.442,.939,.289,m)
               box(X,2.48,-.739,.715,.261,.289,m)
               rod(X,2.534,-.761,X,2.714,-.761,.113,trim,6)
             }
           }
           box(x,1.496,-.488,w*.275,.067,.052,lamp)
         }
         box(x*.731,top*.503,.012,.039,top,.065,silver)
      }
   }
   // The west wall is laid out from the threshold, in the same frame as
   // the operable galleries. Facing east, increasing x leads to The Shed.
   function windowPrint(n,x,y,z,w,h){
     const [a,b,W,H]=n<6?[648+282*(n%2),4+348*Math.floor(n/2),276,340]:
       n===6||n===7?[648,1052+(n-6)*212,558,204]:n===8?[654,1491,242,242]:n===10?[913,1484,292,251]:[648,1750,556,258]
     const A=W*.5-2,B=H*.5-2,dx=n>7?A:Math.min(A,B*w/h),dy=n>7?B:Math.min(B,A*h/w)
     const U=(a+W*.5-dx)/1216,V=1-(b+H*.5+dy)/2016,u=(a+W*.5+dx)/1216,v=1-(b+H*.5-dy)/2016
     patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],sign,[U,V,u,V,u,v,U,v])
   }
   function pane(x,y,z,w,h,m=rail){
     patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],m)
   }
   function clockCase(x,y,z,w,h,green){
      box(x,y,z,w,h,.137,green?0x214234:0x3d302b)
      box(x,y,z+.082,w-.143,h-.151,.035,green?0x11372a:0x241a14)
      for(const t of both){
         box(x+t*(w-.113)*.5,y,z+.081,.019,h-.089,.017,bronze)
         box(x,y+t*(h-.114)*.5,z+.087,w-.117,.023,.022,bronze)
      }
      const dial=Math.min(w*.738,h*.471)
      const q=dial*.318
      box(x,y,z+.124,q,h-.161,.039,0xc0a570)
      if(!k.eco)for(let i=-6;i<=6;i++)box(x,y+i*(h-.171)/13,z+.145,q+.049,.034,.011,0xe5d3b1)
      box(x+dial*.5,y,z+.14,.057,.077,.04,bronze)
      windowPrint(8,x,y,z+.154,dial,dial)
   }
   // Dress the two sides differently. Overscale window piece on a velvet
   // bust, with a chain following the contour of the dress form.
   function pendantStand(x,z,w){
     const h=1.671,s=Math.min(.88,w*.393)
     box(x,1.271,z,.706,h*.843,.512,0x391f1b)
     box(x,1.912,z,.821,.061,.557,bronze)
     const form=[[1.938,.398,.237],[2.086,.602,.339],[2.517,.985,.36],[2.68,1,.293],[2.747,.801,.274],[2.89,.366,.203],[3.142,.317,.176]]
     const steps=k.eco?8:14
     function ring(n,j){
       const a=tau*j/steps,[y,span,depth]=form[n]
       return[x+sin(a)*span*s,y,z+cos(a)*depth]
     }
     for(let i=0;i<steps;i++){
       for(let j=0;j<form.length-1;j++)patch([ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i)],j===4?0x422526:0x45161b)
       patch([ring(6,i),ring(6,i+1),[x,3.155,z]],0x30131b)
     }
     for(const side of both){
       let last
       const count=k.eco?10:21
       for(let j=0;j<=count;j++){
         const t=j/count,y=2.282+.617*t,th=.023+.007*(j%2)
         let n=0
         while(form[n+1][0]<y)n++
         const a=form[n],b=form[n+1],r=(y-a[0])/(b[0]-a[0])
         const rx=s*(a[1]+(b[1]-a[1])*r),rz=a[2]+(b[2]-a[2])*r
         const dx=side*s*.405*t*(1.56-.56*t)
         const X=x+dx,Z=z+.028+rz*Math.sqrt(Math.max(0,1-(dx/rx)**2))
         const p=[[X-th,y,Z],[X+th,y,Z]]
         if(last)patch([last[0],last[1],p[1],p[0]],j%3===1?0xfff8de:0xf3bc4a)
         last=p
       }
     }
     for(let i=0;i<10;i++){
       const point=(j,r,d)=>[x+.114*sin(tau*j/10)*r,2.226+.147*cos(tau*j/10)*r,z+.412+d]
       patch([point(i,1,0),point(i+1,1,0),point(i+1,.8,.014),point(i,.8,.014)],0xf7cd62)
       patch([point(i+1,.8,.014),point(i,.8,.014),[x-.019,2.246,z+.478]],[0xbaf4eb,0xfff9de,0x3e8383,0x7acbba,0xfdfffc][i%5])
     }
   }
   function boutique(W,brand,photo){
     const half=W/2,cartier=brand===14,dior=brand===11,watches=brand>41
     const golden=cartier||brand===10
     const back=golden?0x7e592f:watches?0x514133:0x958575
     const frame=golden?bronze:brand===44?0x173d37:watches?0x303238:0xaaa8a3
     const wall=cartier?0xc4954b:dior?0xebe3d3:brand===44?0x1a3e34:0x262828
     box(0,4.08,-2.83,W-.081,8.16,.154,back)
     box(0,.099,-1.304,W-.004,.173,2.712,0xb5a590)
     box(0,6.601,-1.311,W-.012,3.166,2.789,wall)
     box(0,4.979,-1.212,W-.113,.087,2.39,0xe8dbc0)
     for(let s of both){
       const edgeX=s*(half-.115)
       box(edgeX,2.534,-1.32,.219,4.946,2.894,frame)
       box(edgeX,2.498,.135,.078,4.843,.033,metal)
       box(s*(half-.248),2.517,-.087,.031,4.531,.039,lamp)
       box(0,4.919,-1.212+s*.882,W-.685,.036,.071,lamp)
     }
     if(cartier){
       // The gold wall has staggered illuminated returns above and
       // between the openings. Vary their depths as well as their ends.
       const count=Math.round(W/.439),dx=W/count
       for(let j=0;j<count;j++){
         const h=.585+1.826*(.5+.5*cos(7.789*j+.276))+j%3*.144
         const Z=j%3*.051
         box(-half+(j+.5)*dx,8.139-h*.5,.134+Z,dx-.037,h,.072,j%2?0xcbaa67:bronze)
         box(-half+(j+.461)*dx,8.11-h*.5,.181+Z,dx*.744,h-.102,.044,j%3?0xe1bd77:0xf9efc4)
         if(j%3===0)box(-half+(j+.916)*dx,8.09-h*.5,.151+Z,.036,h-.097,.019,lamp)
       }
     }else{
       for(let x=.66-half;x<half-.029;x+=1.196)box(x,6.63,.091,.017,3.07,.022,frame)
       if(watches)box(0,7.953,.158,W-.204,.048,.094,bronze)
     }
     const nameWidth=Math.min(W-.87,brand===43?8.07:dior?3.24:brand===44?2.61:4.273)
     const signY=cartier?4.193:5.917
     if(cartier)box(0,signY-.009,.224,5.15,1.339,.137,0x92673c)
     if(dior)box(0,signY,.157,4.16,1.07,.161,0x3a3532)
     label(brand,0,signY,cartier?.307:.262,nameWidth,brand===43?.463:dior?.666:.58)
     for(let j=0;j<6;j++){
       const x=(j-2.5)*W/6
       box(x,4.805,-1.258,.143,.142,.211,dark)
       box(x,4.731,-1.258,.096,.028,.135,lamp)
     }
     if(cartier){
       // Sculpted brass-edged standards climb through the ground floor.
       const n=Math.round((half-1.341)/.754),step=(half-1.346)/n
       for(const s of both){
         const mid=s*(half+1.347)*.5
         windowPrint(10,mid,2.57,-2.68,half-1.484,4.707)
         for(let j=0;j<n;j++){
           const x=s*(1.345+step*(j+.5)),h=1.271+.753*(.5+.5*sin(j*4.702))
           box(x,4.946-h*.5,-1.211,step-.093,h,.086,j%2?bronze:0xe5c478)
           box(x,4.864-h*.5,-1.159,step-.162,h-.291,.032,j%3?0xd2ab5a:0xffebbe)
           box(x,3.09,-1.186,.036,2.706,.109,bronze)
         }
       }
     }
     const center=brand===43?3.84:2.706
     box(0,2.323,-2.666,center+.289,4.248,.142,0x292722)
     windowPrint(cartier?10:watches?7:6,0,2.226,-2.581,center,3.698)
     pane(0,2.525,-.082,center,4.723)
     for(const s of both){
       box(s*(center*.5-.015),2.474,.03,.085,4.698,.18,frame)
       box(s*.036,2.536,-.015,.053,4.698,.057,frame)
       box(s*.169,1.449,.024,.051,1.316,.053,bronze)
       for(let y of [.91,1.975])box(s*.169,y,-.003,.035,.034,.089,bronze)
       const left=half-.213-center*.5,w=left-.193,x=(center+left)*.5*s
       pane(x,2.574,-.043,left,4.719)
       box(x,.26,.013,left,.177,.106,frame)
       box(x,.42,-1.184,w,.251,1.827,0xc7b796)
       box(x,.553,-1.173,w+.032,.036,1.859,trim)
       box(x,.419,-.262,w-.242,.036,.031,lamp)
       const poster=s>0&&photo!=null
       if(poster){
         const width=Math.min(w-.134,3.0)
         box(x,2.714,-1.97,width+.247,3.978,.079,dark)
         windowPrint(photo,x,2.714,-1.919,width,3.768)
       }else if(cartier){
         const span=Math.min(2.12,w*.57)
         if(s>0)pendantStand(x,-1.551,span)
         else clockCase(x,2.421,-1.621,span,1.918,false)
         for(let n of both){
            const X=x+n*w*.323
            box(X,1.987,-1.742,.161,3.367,.231,bronze)
            box(X,2.329,-1.616,.074,2.333,.023,lamp)
            box(X,1.859,-.711,.113,2.073,.197,0xebc274)
            box(X,1.399,-.595,.056,.696,.029,lamp)
         }
       }else if(watches){
         clockCase(x,2.859,-2.081,Math.min(w-.032,2.314),3.487,brand===44)
       }else{
         windowPrint(6,x,2.918,-2.722,w-.083,3.12)
         for(let f of both)box(x+f*(w-.107)*.5,2.74,-2.383,.031,3.961,.132,lamp)
       }
       // A glass vitrine stands in front of each photographic plane.
       const fw=Math.min(w-.182,3.47)
       box(x,.912,-.961,fw,.726,.737,back)
       box(x,1.277,-.961,fw+.103,.072,.829,frame)
       box(x,1.325,-.952,fw-.101,.031,.699,0xf2e3c2)
       pane(x,1.602,-.539,fw,.639)
       for(let f of both)box(x+f*fw*.499,1.584,-.565,.022,.642,.054,bronze)
       box(x,1.91,-.931,fw+.11,.038,.821,frame)
       box(x,1.882,-.561,fw-.127,.019,.025,lamp)
       for(let n of [-1,0,1]){
          const X=x+n*(fw-.36)*.36,Z=-.818+n*.038
          if(watches||cartier){
            box(X,1.394,Z,.296,.087,.239,wall)
            box(X,1.545,Z,.148,.271,.076,bronze)
            box(X,1.561,Z+.036,.194,.106,.037,dark)
            windowPrint(8,X,1.555,Z+.063,.109,.109)
          }else{
            box(X,1.51,Z,.344,.314,.186,[0x773327,0x3c3937,0xc28c59][n+1])
            for(let f of both)box(X+.097*f,1.703,Z+.059,.022,.116,.028,bronze)
            box(X,1.755,Z+.059,.207,.027,.047,bronze)
            box(X,1.573,Z+.101,.037,.046,.016,bronze)
          }
       }
     }
     box(0,3.453,-.032,center+.061,.083,.147,metal)
   }
   function shoppingDoors(){
     const head=4.352,base=.116
     // The opening is framed by two glazed entrance banks. Their center
     // leaves slide behind fixed sidelights, leaving the 5.22 m walk.
     // The gallery remains visible through to the west plaza.
     const H=halfHall-.146
     for(let s of both){
       const x1=2.681,N=10,pitch=(H-x1)/N
       for(let j=0;j<N;j++){
          const x=s*(x1+pitch*(j+.5)),edge=s*(x1+pitch*j)
          const post=j%2?.054:.117
          box(edge,(head+base)*.5,0,post,head-base,.243,metal)
          pane(x,2.212,-.033,pitch-post*.73,4.162)
          box(x,.237,.013,pitch-.054,.229,.143,0x464545)
          box(x,3.51,.027,pitch-.112,.107,.195,silver)
          box(x,1.173,.022,pitch-.142,.071,.155,metal)
          if(j>=2){
            const p=x+(j%2?-1:1)*.49*s
            box(p,1.366,.157,.041,1.316,.048,silver)
            box(p,1.366,-.161,.038,1.316,.043,silver)
            for(let y of [.776,1.927])box(p,y,0,.031,.03,.344,bronze)
            if(j%2)box(x,3.779,.105,.742,.13,.016,trim)
          }
          if(j%2===0)box(edge,6.159,0,.113,3.598,.226,metal)
       }
       const leafX=s*4.107
       pane(leafX,1.982,.106,2.811,3.724)
       for(let t of both)box(leafX+t*1.421,1.988,.146,.048,3.741,.104,metal)
       box(leafX,1.139,.159,2.767,.063,.096,metal)
       const pier=s*(halfHall-.107)
       box(pier,4.052,-.022,.223,8.06,.604,0x393638)
       for(let j=0;j<3;j++){
         const X=s*(7.01+j*3.337)
         box(X,8.037,-.09,.068,15.804,.073,metal)
         for(let h of [8.72,10.47,12.07,13.776])box(X,h,.239,.168,.179,.238,silver)
       }
       // Level markers are inside the lobby, clear of every door.
       G(10.4*s,.116,-1.212,pi,()=>{
          box(0,1.14,0,.879,2.276,.177,0x302c2a)
          box(0,.071,0,.943,.126,.458,bronze)
          label(1,0,2.097,.102,.684,.103)
          windowPrint(9,0,1.727,.101,.783,.411)
          for(let j=0;j<4;j++){
             const y=1.329-j*.283
             label(20+j,-.258,y,.112,.166,.136)
             for(let n=0;n<3;n++)box(.114,y+.051-.04*n,.102,.467-.031*((j+n)%4),.009,.008,trim)
          }
          label(16,0,.241,.111,.696,.084)
       })
     }
     pane(0,6.129,.013,H*2,3.924)
     for(let [y,h,d,z,m] of [[4.151,.301,.571,.13,0x454039],[4.344,.083,.659,.152,silver],
       [5.97,.053,.219,-.046,metal],[7.708,.174,.73,.08,bronze],[7.829,.047,.759,.086,lamp]]){
       box(0,y,z,2*H,h,d,m)
     }
     for(let j=-1;j<=1;j++)box(j*1.493,6.073,0,.084,3.322,.18,silver)
     box(0,3.739,.112,5.474,.287,.471,0x343333)
     box(0,3.573,.176,5.281,.031,.117,lamp)
     // On edge, the canopy reads as a stack of thin clear panels,
     // not one oversized solid board. Taper the exposed steel arms.
     for(let j=-8;j<=8;j++){
       const x=j*2.134
       patch([[x-.044,7.662,.192],[x-.044,7.603,6.481],[x-.044,7.458,6.481],[x-.044,7.249,.192]],metal)
       box(x,7.633,3.386,.126,.046,6.317,silver)
       box(x,7.359,.149,.279,.611,.259,dark)
       if(j<8){
         patch([[x,7.656,.4],[x+2.134,7.656,.4],[x+2.134,7.615,6.409],[x,7.615,6.409]],rail)
         for(let z of [1.751,3.236,4.688,6.317])box(x+1.067,7.568,z,2.106,.05,.081,silver)
         if(j%2===0)box(x+1.067,7.509,3.236,1.887,.049,.033,lamp)
       }
       if(j%2===0)edge([x,7.642,6.266],[x,10.082,.506],.037,.039,silver)
     }
     box(0,7.559,6.431,34.437,.217,.121,metal)
     box(0,7.693,6.453,34.595,.027,.155,trim)
     box(0,6.978,4.863,7.883,.073,.111,0x393537)
     box(0,6.063,4.899,7.883,.047,.081,metal)
     for(let x of [-3.41,-1.195,1.195,3.41])box(x,6.823,4.883,.047,1.424,.042,metal)
     label(42,0,6.515,4.964,7.267,.808)
     // Tapered satin bronze bollards flank the approach. Leave the
     // center, walking circulation and the photo spot unobstructed.
     for(const s of both)for(let j=0;j<13;j++){
       const x=s*(5.251+j*1.672),z=5.913+.063*j
       const [X,Z]=shop(x,-z),y=visit(X,Z,1.68)
       if(y==null||y>.2||x>20&&z>5.8)continue
       const p=(t,h,r)=>[x+sin(t)*r,y+h,z+cos(t)*r]
       for(let i=0;i<10;i++){
         const a=i*tau/10,b=(i+1)*tau/10
         patch([p(a,0,.178),p(b,0,.178),p(b,.949,.111),p(a,.949,.111)],bronze)
         patch([p(a,.949,.111),p(b,.949,.111),[x,y+.968,z]],silver)
       }
     }
     for(const [x,z,a,role] of [[-7.387,-1.047,.491],[-7.96,-1.741,.132],[-3.861,-2.743,2.711],
       [-4.764,-2.674,-2.379],[7.194,-2.608,.03,'photo'],[9.346,-1.936,.912],[12.562,-3.517,-.715]]){
       guest([x,base,z],a,role)
     }
   }
   // Triangular cutout and folded metal roof follow the ortho image.
   // Keep it on the middle tier as it also frames the plaza skyline.
   function crownYard(){
     const [x,z]=shop(0,0)
     G(x,0,z,shopA,()=>{
       const outline=[[-46.817,-.033],[-44.764,5.438],[44.817,3.381],[47.446,-.062],
         [47.446,-3.108],[-46.817,-3.108]]
       const notch=[[-30.81,-.096],[-24.66,.102],[-25.04,3.158]]
       const mesh=P=>P.map(([x,z])=>new T.Vector2(x,z))
       const top=44.592,lo=43.591,all=[...outline,...notch]
       for(const f of T.ShapeUtils.triangulateShape(mesh(outline),[mesh(notch)])){
          patch(f.map(i=>at(all[i],lo)),0x544c43)
          patch(f.map(i=>at(all[i],top)),0x999c99)
       }
       for(let p of [outline,notch])for(let i=0;i<p.length;i++){
          const a=p[i],b=p[(i+1)%p.length]
          patch([at(a,lo),at(b,lo),at(b,top),at(a,top)],bronze)
          edge(at(a,lo-.018),at(b,lo-.018),.133,.098,trim)
       }
       if(near)for(let j=0;j<39;j++){
         const x=-43.423+j*2.264
         if(x>=-31.255&&x<=-24.54)continue
         const reach=5.362-.02298*(x+44.764)
         box(x,lo-.011,reach*.5,.042,.036,reach,0x363536)
       }
     })
   }
   function artWall(){
      // Clear cable grid over the two-story feature window. The real
      // mall extends further back than the condensed public gallery.
      const W=45.69
      for(const sign of both){
        const L=sign===1?halfHall:-W,R=sign===1?W:-halfHall
        patch([[L,8.14,.561],[R,8.14,.561],[R,36.933,.561],[L,36.933,.561]],rail,[2,0,3,0,3,1,2,1])
      }
      pane(0,17.182,.079,2*halfHall,17.954)
      for(let j=-19;j<=19;j++){
         const x=j*W/19
         box(x,25.811,.196,j%4===0?.127:.049,35.341,.151,metal)
         if(!k.eco&&j%2===0){
            for(let i=0;i<13;i++){
               const y=8.368+1.937*i
               box(x,y+.132,.553,.084,.173,.832,silver)
            }
         }
      }
      for(let i=0;i<17;i++){
         const y=8.368+1.937*i
         box(0,y,.774,W*2,.074,.184,i===0?lamp:metal)
         if(i<15){
           pane(0,y+.252,.653,2*W,.397)
           box(0,y+.437,.661,W*2,.041,.108,silver)
           if(!k.eco)box(0,y+.055,.511,W*2,.033,.721,0x949da5)
         }
      }
      const h=17.55,outer=W-.146
      for(const s of both){
        // Beyond the central void, brightly lit shops and short shadow
        // gaps behind the cable wall replace the plain office curtain.
        const mid=s*(h+outer)*.5,L=outer-h
        for(let i=0;i<4;i++){
           const Y=8.539+i*6.692
           box(mid,Y+3.226,.285,L-.081,6.424,.077,[0xd6d3c7,0x26262b,0x503b2b,0x303741][i])
           for(let j=0;j<6;j++){
             const x=s*(h+(j+.5)*L/6)
             if(i>1){
               const hero=i===2&&(s>0?j===1:j===4)
               if(hero)windowPrint(s>0?3:5,x,Y+2.963,.352,L/6-.312,4.601)
               else{
                 const inset=i===2?.931:.247
                 box(x,Y+2.583,.351,L/6-.114,4.297,.026,i===3?0x343941:0x4e4b46)
                 for(let n=0;n<4;n++){
                    const X=x+(n-1.5)*(L/6-.282)*.25
                    box(X,Y+2.612,.374,.729,2.692+cos(j*2.9+n*1.71)*.621,.014,[0x4a4d4e,0x7b7971,0x474747,0x3e4348][(n+j+i)%4])
                 }
                 if((i+j)%3)box(x,Y+3.825+inset,.402,L/6-.72,.037,.029,lamp)
               }
             }
             box(x,Y+6.075,.37,L/6-.106,.037,.079,lamp)
           }
           box(mid,Y+.217,.455,L-.127,.308,.139,i%2?bronze:trim)
           box(mid,Y+.617,.52,L-.274,.057,.118,lamp)
        }
        for(let j=0;j<12;j++){
          const x=s*(h+L*j/12)
          box(x,21.363,.483,.053,26.064,.109,metal)
        }
        if(s>0){
          windowPrint(9,mid-7.221,11.891,.365,12.748,5.253)
          label(47,mid+6.13,11.862,.384,13.323,1.291)
          for(let j=-2;j<=2;j++){
            const x=mid+j*5.693
            box(x,18.103,.341,5.612,5.212,.028,0x252226)
            for(let n=-3;n<=3;n++)box(x,18.065+n*.637,.374,5.541,.256,.033,trim)
          }
          box(mid,18.223,.413,13.091,2.347,.059,0x1c1b20)
          label(46,mid,18.219,.461,11.952,1.204)
        }else{
          // A lit food gallery, with bakery cases on one end and
          // silhouettes of the bar beyond. The stacked clothing print
          // belongs only behind a recessed slot at the opposite end.
          for(let i=0;i<4;i++){
             const X=mid+(i-1.5)*L/4
             if(i<2)windowPrint(7,X,11.837,.364,L/4-.196,4.56)
             else if(i===2)windowPrint(9,X,11.744,.361,L/4-.171,4.127)
             else windowPrint(6,X,11.741,.363,L/4-.222,4.191)
             for(let j=0;j<3;j++){
               const P=X+(j-1)*1.849
               box(P,18.727,.354,1.518,2.788,.053,(i+j)%2?0x97775e:0x514338)
               box(P,19.852,.393,1.384,.069,.019,lamp)
             }
             box(X,10.27,.411,6.973,.127,.061,bronze)
             box(X,12.332,.393,6.661,.045,.039,lamp)
          }
          box(mid,17.542,.391,9.188,1.624,.061,0x503633)
          label(24,mid,17.541,.436,7.364,.826)
        }
        // Small glass rooves extend to the field of revolving doors.
        for(let j=0;j<8;j++){
          const X=s*(h+j*L/8),x=s*(h+(j+1)*L/8)
          patch([[X,7.927,.281],[x,7.927,.281],[x,7.767,3.61],[X,7.767,3.61]],rail)
          edge([X,7.843,.167],[X,7.706,3.823],.09,.114,silver)
          box((X+x)/2,7.776,3.688,L/8-.054,.073,.093,metal)
        }
        box(mid,7.661,3.712,L-.135,.062,.072,lamp)
      }
      // Projecting limestone shoulders frame the more transparent center.
      for(let s of both){
        const X=s*47.105
        box(X,25.674,.624,2.536,35.712,1.497,0xc2bab0)
        box(X-.934*s,25.649,1.439,.263,35.759,.33,0xe1dcd3)
        for(let j=0;j<17;j++)box(X,9.504+j*1.958,1.382,2.433,.041,.029,0x827d73)
      }
   }
   function atrium(){
     const [x,z]=shop(0,0)
     G(x,0,z,shopA,()=>{
       const start=-facadeL*.5-hallX,end=facadeL*.5-hallX
       // The north service end, under 30 Hudson, faces the pavilion.
       for(let i=0;i<5;i++)k.phases(function northArcade(){
          const w=(-46.181-start)/5
          G(start+w*(i+.5),.105,0,0,()=>display(w,8.091,i,[2,9,29,30,13][i],true))
       })
       for(const [l,r,brand,poster] of [
         [-46.181,-34.637,11,5],[-34.637,-17.551,14,null],
         [17.551,26.791,44,4],[26.791,38.655,43,2],[38.655,end,45,null]
       ])k.phases(function luxuryHall(){
         G((l+r)*.5,0,0,0,()=>boutique(r-l,brand,poster))
       })
       k.phases(shoppingDoors,artWall)
     })
   }
   function shoppingConcourse(){
      const [X,Z]=shop(0,0)
      G(X,shopLevels[0],Z,shopA,()=>{
        // The escalator and the north gallery carry real through paths.
        // All trim and displays are on the outer margin of that route.
        for(let s of both){
          G(s*9.794,0,-28.492,0,()=>{
             box(0,3.286,.072,6.49,6.221,.241,0x39322d)
             box(0,3.614,.204,6.257,5.267,.07,0x695442)
             for(let i=-8;i<=8;i++){
                box(i*.367,3.605,.261,.056,5.163,.052,i%3===0?bronze:0x997451)
             }
             box(0,3.68,.394,4.006,4.987,.263,0x211f20)
             windowPrint(s>0?5:4,0,3.663,.538,3.671,4.62)
             for(let d of both){
                box(d*1.96,3.669,.529,.047,4.851,.073,bronze)
                box(d*1.907,3.665,.541,.021,4.779,.049,lamp)
             }
             box(0,.98,.364,4.021,.331,.44,bronze)
             box(0,.813,.461,4.11,.028,.223,lamp)
          })
        }
        // Dark bronze directory and lifts at the far end of the hall.
        for(let s of both){
           box(s*3.151,1.93,-28.659,3.339,3.723,.414,0x373434)
           for(let j of [-1,1]){
              const u=s*3.151+j*.678
              box(u,1.721,-28.416,1.34,3.351,.092,silver)
              box(u,1.598,-28.361,1.262,.022,.031,metal)
              box(u,1.258,-28.352,1.294,.032,.029,metal)
              box(u+j*.625,1.715,-28.384,.043,3.36,.132,bronze)
           }
           box(s*3.151,3.534,-28.371,2.682,.056,.084,lamp)
           box(s*1.714,1.319,-28.373,.147,.314,.086,metal)
           box(s*1.714,1.289,-28.329,.063,.041,.019,lamp)
           box(s*3.151,3.913,-28.477,.634,.178,.202,dark)
           label(20,s*3.151,3.924,-28.356,.241,.12)
        }
        box(0,1.914,-28.659,2.805,3.652,.424,0x8f765b)
        windowPrint(9,0,2.15,-28.424,2.372,1.297)
        label(1,0,3.018,-28.405,2.221,.246)
        label(16,0,1.215,-28.414,2.052,.213)
        box(0,4.442,-28.324,12.316,.231,.714,bronze)
        box(0,4.586,-28.084,11.963,.044,.115,lamp)
        box(0,5.801,-28.773,12.22,2.21,.416,0x393a36)
        label(42,0,5.786,-28.552,6.11,.772)
        for(let u of [-14.05,-5.738,5.738,14.05]){
           for(let j=0;j<4;j++)box(u+j*.149,3.849,-28.273,.073,7.516,.418,bronze)
        }
        // People are arranged at the displays along the two long
        // aisles, with smaller groups in view from the entry landing.
        const stops=[
          [6.141,-7.391,2.137,'view'],[7.018,-7.912,-1.13,'view'],
          [8.686,-11.043,1.471,'browse'],[8.217,-10.187,1.72,'view'],
          [5.723,-16.949,-2.941,'photo'],[6.462,-17.129,-2.812,'view'],
          [12.963,-19.513,1.913,'view'],[12.878,-20.654,1.191,'browse'],
          [4.91,-26.039,-2.949,'view'],[4.135,-25.51,2.942,'view'],
          [1.104,-25.722,1.127,'view'],[2.115,-25.317,-1.677,'view'],
          [-7.214,-25.971,-.314,'photo'],[-7.77,-26.89,2.357,'view'],
          [-5.378,-17.631,1.15,'view'],[-4.647,-17.416,-1.724,'view'],
          [-12.713,-9.225,-1.907,'browse']
        ]
        for(const [i,[x,z,yaw,role]] of stops.entries())if(!k.eco||i%4<2)guest([x,0,z],yaw,role)
      })
   }
   function galleries(){
      const [x,z]=shop(0,0)
      G(x,0,z,shopA,()=>{
        const H=halfHall,D=29,opening=5.15
        const wire=(x,d,X,e,y,Y=y)=>{
          const p=[x,y,-d],q=[X,Y,-e]
          patch([p,q,shift(q,1.109),shift(p,1.109)],rail)
          edge(shift(p,1.113),shift(q,1.113),.068,.047,metal)
          edge(shift(p,.034),shift(q,.034),.088,.077,0x72746e)
          for(let i=0,n=Math.ceil(Math.hypot(X-x,e-d)/2.139);i<=n;i++){
             const t=i/n
             box(mix(x,X,t),mix(y,Y,t)+.552,-mix(d,e,t),.043,1.105,.043,metal)
          }
        }
        function granite(x,X,d,D,y){
           levelRect(x,-D,X,-d,y)
           if(y>.2)box((x+X)*.5,y-.277,-(d+D)*.5,X-x-.013,.54,D-d-.013,0xe0d8cb)
        }
        box(0,26.282,-14.5,H*2,.286,29,0x463d34)
        for(let j=0;j<24;j++){
           const d=(j+.5)*29/24
           box(0,25.946,-d,12.915,.314,1.043,0xf6eee1)
           if(j%2===1)for(let s of both)box(s*4.783,26.079,-d+.616,.328,.12,.077,lamp)
        }
        for(let s of both){
          box(s*6.532,25.823,-14.5,.141,.106,29,lamp)
          box(s*6.858,25.813,-14.5,.477,.121,29,bronze)
        }
        for(let i=0;i<4;i++)k.phases(function galleryFloor(){
          const y=shopLevels[i],Y=i===3?26.16:shopLevels[i+1],h=Y-y
          if(i===0)granite(-H,H,0,D,y)
          else{
            const d=voidStart[i],e=21.17
            granite(-H,H,0,d,y);granite(-H,H,e,D,y)
            for(let s of both){
               granite(s<0?-H:opening,s<0?-opening:H,d,e,y)
               wire(s*opening,d,s*opening,e,y)
               box(s*(opening+.072),y-.258,-(d+e)/2,.172,.472,e-d,bronze)
               box(s*(opening+.072),y-.512,-(d+e)/2,.217,.048,e-d,lamp)
            }
            const gap=(z,open)=>{
              let from=-opening
              for(let s of open){
                const q=s*2.13
                wire(from,z,q-1.19,z,y)
                from=q+1.19
              }
              wire(from,z,opening,z,y)
            }
            gap(d,i===2?[-1,1]:[])
            gap(e,i===1?[-1,1]:i===2?[]:[-1])
            for(let s of both){
               const at=s<0?d:e
               box(0,y-.258,-at-s*.069,opening*2,.467,.164,bronze)
               box(0,y-.498,-at-s*.069,opening*2,.047,.173,lamp)
            }
            wire(-H+.113,.329,H-.113,.329,y)
          }
          // The lateral galleries are open to the central atrium on each level.
          const shops=[[14,10,11,13],[30,28,32,33],[29,34,35,29],[24,31,19,15]][i]
          for(let s of both){
            for(let j=0;j<4;j++){
              const z=-(j+.5)*D/4,id=j/2+(s<0?0:2)
              if(j%2===0)G(s*(H-.293),y,z-D/8,-s*pi/2,()=>display(D/2,h-.462,id+4*i,shops[id]))
              // Dark lacquer soffits flank a white slatted ceiling. Leave a
              // narrow gap around each fixture instead of coplanar strips.
              box(s*12.763,Y-.573,z,9.341,.059,D/4-.028,0x4d4338)
              box(s*15.18,Y-.672,z,.134,.093,D/4-.204,lamp)
              box(s*9.61,Y-.673,z,.097,.102,D/4-.316,lamp)
              if(!k.eco)for(let n=-1;n<=1;n++){
                 const kx=13.181+.219*(n%2)
                 box(s*kx,Y-.633,z+n*2.219,.194,.089,.123,lamp)
              }
              if(j===1||j===3)guest([s*14.561,y,z+.19],s*pi/2,'browse')
            }
            box(s*11.849,y+h*.5,-28.912,12.31,h,.211,0xb3a28a)
            box(s*9.837,y+2.079,-28.689,4.152,2.536,.138,dark)
            if(i)label(i+20,s*9.838,y+2.107,-28.587,2.024,1.767)
            for(let n=0;n<3;n++){
              const x=s*11.47,z=-6.741-n*9.013
              rod(x,y,z,x,Y-.426,z,.425,bronze,k.eco?10:18)
              rod(x,y+.012,z,x,y+.286,z,.447,silver,12)
              if(!k.eco)for(let p of [y+.344,Y-.777])rod(x,p,z,x,p+.075,z,.438,dark,12)
            }
          }
          box(0,y+h*.5,-29.025,12.4,h,.246,deep)
          if(i===3){
            const x=.92
            label(8,x,y+5.86,-28.879,6.412,1.447)
            label(17,x,y+4.529,-28.879,5.358,.487)
            for(let s of both){
              box(x+s*.774,y+1.763,-28.748,1.514,3.488,.193,silver)
              box(x+s*1.672,y+1.805,-28.66,.149,3.59,.393,0xd5c3a5)
              box(x+s*1.837,y+1.778,-28.612,.055,3.46,.084,lamp)
            }
            box(x,y+3.554,-28.704,3.434,.138,.409,trim)
            box(x+2.183,y+1.304,-28.617,.24,.539,.101,metal)
            rod(x+2.183,y+1.305,-28.566,x+2.183,y+1.305,-28.526,.069,lamp,10)
            guest([-4.254,y,-27.675],.317,'clerk')
            box(-4.256,y+.522,-26.642,1.98,1.013,.605,0x98704c)
            box(-4.256,y+1.058,-26.642,2.074,.079,.726,trim)
          }else if(i){
            for(let j=-4;j<=4;j++)box(j*1.207,y+h*.5,-28.777,.097,h,.245,0x856544)
            box(0,y+2.291,-28.62,8.269,1.582,.299,dark)
            label(16,0,y+2.286,-28.43,7.227,.672)
          }
          if(i){
             for(let u of [-9.85,4.17,12.17])guest([u,y,-1.162],.112,i%2===0?'photo':'view')
          }
          if(i<3){
             const [u,a,b]=runs[i],back=b<a
             const z=-a+(back?1:-1)*.19
             G(u,y+3.48,z,back?pi:0,()=>{
                box(0,0,0,3.836,.748,.164,deep)
                label(16,0,0,.099,3.546,.306)
                for(const s of both){
                  const high=(i===0?13.073:26.16)-y-3.48
                  box(s*1.716,high*.5,-.04,.029,high,.039,silver)
                }
             })
          }
        })
        for(let i=0;i<3;i++)k.phases(function escalator(){
          const y=shopLevels[i],Y=shopLevels[i+1],[u,a,b]=runs[i]
          const steps=teeth[i]
          for(let l of both){
            const centre=u+l*.602,left=centre-.544,right=centre+.544
            const side=Math.sign((b-a)*l),id=(i+1)*side
            function strip(h,H,j,J,color){
              const z=-mix(a,b,j/steps),Z=-mix(a,b,J/steps)
              patch([[left,h,z],[right,h,z],[right,H,Z],[left,H,Z]],moving,[id,j,id,j,id,J,id,J],color)
            }
            for(let j=-1;j<=steps;j++){
              const l=mix(y,Y,j/steps),h=mix(y,Y,(j+1)/steps)
              strip(l,h,j,j,0x34383a)
              strip(h,h,j,j+.073,0xd2ae4d)
              strip(h,h,j+.073,j+1,0x777970)
            }
            for(const exit of [false,true]){
              const near=exit?b:a,h=exit?Y:y,t=Math.sign(b-a)*(exit?1:-1)
              const z=-near-t*.119
              box(centre,h+.008,z,1.084,.021,.264,metal)
              // Arrows on the approach plates show which lane is moving
              // toward each level. Leave both discharge areas completely open.
              const p=-near-t*.633,r=side*Math.sign(b-a)
              const color=(exit?side<0:side>0)?0x419858:0xa56849
              for(let s of both)edge([centre,h+.018,p-r*.19],[centre+s*.159,h+.018,p+r*.071],.053,.017,color)
              edge([centre,h+.018,p-r*.152],[centre,h+.018,p+r*.22],.055,.015,color)
            }
          }
          wire(u,a,u,b,y,Y)
          edge([u,y+1.163,-a],[u,Y+1.163,-b],.087,.069,dark)
          for(let s of both){
             const x=u+s*1.197
             wire(x,a,x,b,y,Y)
             edge([x,y-.266,-a],[x,Y-.266,-b],.114,.58,silver)
             edge([x,y+1.158,-a],[x,Y+1.158,-b],.109,.068,dark)
          }
          edge([u,y-.341,-a],[u,Y-.341,-b],2.31,.26,0xa59b8c)
        })
      })
   }
   function plaza(){
      // Full-depth fascia reaches below the lowest adjacent lot (-.19).
      const ring=(d,h)=>rect(west+d,north+d,east-d,south-d).map(p=>at(p,h))
      const outer=ring(0,edgeY),inner=ring(apron,squareY)
      const pave=pts=>patch(pts,stone,pts.flatMap(([x,,z])=>[29*(x-west)/(east-west),46*(z-north)/(south-north)]))
      const cornerZ=40-(east-45.8)*143.2/9.9
      pave([[east,edgeY,north],[45.8+(40-north)*9.9/143.2,shopLevels[0],north],[east,edgeY,cornerZ]])
      pave(inner)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        pave([outer[i],outer[j],inner[j],inner[i]])
        patch([outer[i],outer[j],shift(outer[j],-.30),shift(outer[i],-.30)],0x9d928b)
      }
      // The northeast pavilion follows the curved, tapered survey outline
      // of BIN 1090871. Keep its projecting silver hood clear of the walk.
      const hood=pavilion.map(([x,z])=>[26.98+(x-26.98)*1.142,-50+(z+50)*1.048])
      floor(hood,9.449,silver);floor(hood,5.293,dark)
      for(let j=0;j<pavilion.length;j++){
        const n=(j+1)%pavilion.length,p=pavilion[j],q=pavilion[n],a=hood[j],b=hood[n]
        const length=Math.hypot(p[0]-q[0],p[1]-q[1])
        slab(a,b,5.302,9.449,trim)
        slab(p,q,.081,5.294,j<6?bronze:deep)
        if(!near)continue
        const count=Math.ceil(length/1.211)
        for(let i=0;i<count;i++){
           const x=lerp(a,b,i/count),y=lerp(p,q,i/count)
           edge(at(x,5.293),at(x,9.445),.035,.038,silver)
           edge(at(y,.113),at(y,5.29),.071,.074,j<6?dark:metal)
        }
        edge(at(a,5.335),at(b,5.335),.074,.118,metal)
        edge(at(a,9.441),at(b,9.441),.064,.075,silver)
        if(length>8){
          G((p[0]+q[0])*.5,0,(p[1]+q[1])*.5,Math.atan2(q[1]-p[1],p[0]-q[0]),()=>{
            for(let k=-1;k<=1;k++){
              const x=k*3.094
              box(x,1.971,.048,2.647,3.775,.103,0x363b40)
              box(x,2.022,.117,2.265,3.489,.083,k===0?0x345146:0x926951)
              label(k===0?25:7,x,2.401,.173,1.945,k===0?.194:.379)
              for(let i=0;i<6;i++)box(x,1.972-i*.079,.169,1.507*(.78+.215*cos(i*.853)),.022,.014,trim)
              box(x,4.842,.185,1.782,.083,.251,lamp)
            }
          })
        }
      }
      if(!near)return
      for(const s of both){
        G(s*23.34,0,-22.66,pi*.25*s,()=>{
           for(const t of [-1,1]){
              box(t*1.125,.319,0,.148,.528,.735,dark)
              box(t*1.125,.91,-.34,.072,.894,.117,metal)
           }
           for(let j=-3;j<=3;j++)box(0,.565,j*.108,2.64,.073,.096,0x966943)
           for(let j=0;j<5;j++)box(0,.82+j*.117,-.349,2.64,.098,.059,0x89593a)
           for(let t of both){
             box(t*1.013,.741,0,.039,.263,.061,metal)
             box(t*1.013,.857,-.027,.073,.063,.653,metal)
           }
           if(s>0)guest([-.397,squareY,.051],.086,null,.489)
        })
      }
      // Western kiosk.
      G(-65.9,0,-4.36,-.63,()=>{
         box(0,1.677,0,7.631,3.289,2.996,deep)
         box(0,3.335,0,7.882,.17,3.614,trim)
         for(const s of both){
            box(s*2.253,1.346,1.538,2.54,1.435,.08,0x8aa9b1)
            box(s*2.253,1.614,1.58,2.516,.041,.04,lamp)
         }
         label(7,0,2.693,1.551,3.195,.552)
      })
      // Contrasting rings of stone radiate from the foot of Vessel.
      for(const [radius,w] of [[10.76,.199],[11.12,.049],[17.74,.27],[24.305,.356]]){
        for(let i=0;i<96;i++){
           const u=i*tau/96,v=(i+.996)*tau/96
           patch([polar(u,radius,.112),polar(v,radius,.112),polar(v,radius+w,.112),polar(u,radius+w,.112)],i%4?0x817e79:0x898580)
        }
      }
      const section=[[0,.735],[.063,.677],[.154,.594],[.287,.569],[.489,.582],[.576,.575],
                     [.609,.536],[.586,.486],[.342,.463],[.117,.488],[.019,.568],[0,.735]]
      for(const [x,z,w,d,yaw] of gardens)k.phases(function garden(){
        const n=k.eco?32:52
        const ring=Array.from({length:n},(_,i)=>[w*sin(i*tau/n),d*cos(i*tau/n)])
        const norm=ring.map(([u,v])=>{
          const a=u/(w*w),b=v/(d*d),h=Math.hypot(a,b)
          return [a/h,b/h]
        })
        const q=(i,offset,y)=>[ring[i][0]+norm[i][0]*offset,y,ring[i][1]+norm[i][1]*offset]
        const bench=ring.map(([u,v],i)=>{
          const X=x+u*cos(yaw)+v*sin(yaw),Z=z-u*sin(yaw)+v*cos(yaw)
          return i%13>=2&&i%13<=10&&X<43.41&&Math.hypot(X,Z)>25.121&&Z>-94.22&&
            !(X>21.71&&X<30.52&&Z<-39.147)
        })
        G(x,0,z,yaw,()=>{
           floor(ring,.812,0x454931)
           let length=0,ribs=0
           for(let i=0;i<n;i++){
              const j=(i+1)%n,a=ring[i],b=ring[j],L=Math.hypot(a[0]-b[0],a[1]-b[1])
              const h=.918+.094*sin(i*tau/n),H=.918+.094*sin(j*tau/n),end=length+L
              patch([q(i,0,.101),q(j,0,.101),q(j,0,H),q(i,0,h)],planter,[length,.101,end,.101,end,H,length,h])
              patch([q(i,0,h),q(j,0,H),q(j,-.161,H),q(i,-.161,h)],0xc2bcb2)
              patch([q(i,-.161,h),q(j,-.161,H),q(j,-.161,.807),q(i,-.161,.807)],0x80786d)
              length=end
              if(!bench[i]||!bench[j])continue
              const R=ribs+Math.max(5,Math.round(L/.061))
              for(let l=1;l<section.length;l++){
                 const [r,y]=section[l-1],[t,Y]=section[l]
                 patch([q(i,t,Y),q(j,t,Y),q(j,r,y),q(i,r,y)],teak,[ribs,t,R,t,R,r,ribs,r])
              }
              if(i%2===0){
                 edge(q(i,.304,.097),q(i,.304,.488),.081,.11,0x363534)
                 edge(q(i,.018,.477),q(i,.571,.477),.069,.061,metal)
              }
              for(let k of [i,j]){
                if(k===i&&bench[(i+n-1)%n]||k===j&&bench[(j+1)%n])continue
                const c=q(k,.21,.552)
                for(let l=1;l<section.length;l++)patch([q(k,...section[l-1]),q(k,...section[l]),c],0x633325)
              }
              if(i%13===6||i%13===7&&x===-40){
                const theta=Math.atan2(norm[i][0],norm[i][1])
                guest(q(i,.367,squareY),theta,null,.466,x===-40?.243:.04,x===-40)
              }
              ribs=R
           }
           // Mixed understory. Tangential sprays along the curving bench,
           // low copper-tipped leaves inside a looser pale green outer layer.
           const count=k.eco?64:109
           for(let j=0;j<count;j++){
              const t=tau*j/count,rad=.64+.235*rnd(),turn=t+1.18+rnd()*.81
              const X=rad*w*sin(t),Z=rad*d*cos(t),u=1.08+rnd()*.68,dx=sin(turn)*u,dz=cos(turn)*u
              const lean=.11+rnd()*.42,lx=lean*sin(t),lz=lean*cos(t),y=1.18+rnd()*.68
              patch([[X-dx,.73,Z-dz],[X+dx,.73,Z+dz],[X+dx+lx,y,Z+dz+lz],[X-dx+lx,y,Z-dz+lz]],leaf,null,j%6?0xf6fddd:0xffb576)
              // Violet spikes in bands follow the planted side of the seat.
              const c=.918+.037*rnd(),u0=w*sin(t)*c,v0=d*cos(t)*c
              const scale=.609+.518*rnd(),rx=sin(turn)*scale*.5,rz=cos(turn)*scale*.5
              const rise=1.221+.439*rnd()
              patch([[u0-rx,.794,v0-rz],[u0+rx,.794,v0+rz],[u0+rx-.008,rise,v0+rz+.021],[u0-rx-.008,rise,v0-rz+.021]],
                 leaf,grassUV,j%3?0xe6f0ff:0xffebc4)
           }
           for(let tree=-1;tree<=1;tree++){
              const X=(w>d?tree*w*.571:0)+.82*rnd()-.4,Z=(w>d?0:tree*d*.581)+.83*rnd()-.4
              const h=5.07+rnd()*3.81+(z<-43?1.203:0),lean=(rnd()-.5)*.813,phase=rnd()*tau
              rod(X,.57,Z,X+lean,h,Z,.143,0x55463a,6)
              rod(X,.56,Z,X+.1*lean,1.14,Z,.196,0x4c3f35,6)
              for(let j=0;j<7;j++){
                const a=phase+j*2.4,out=(2.717-j*.213)*(.82+rnd()*.37)
                const xx=X+out*sin(a)+lean,zz=Z+out*cos(a),yy=h*(.765+rnd()*.108)+j*.349
                const bx=X+lean*.63+out*sin(a)*.37,bz=Z+out*cos(a)*.37,by=h*(.613+j*.047)
                rod(X+lean*.49,h*(.36+j*.081),Z,bx,by,bz,.067,0x594736,4)
                rod(bx,by,bz,xx,yy,zz,.044,0x685642,4)
                for(let sprig=0;sprig<(k.eco?4:7);sprig++){
                  const t=tau*rnd(),dist=rnd()*.85,y=yy-.84+rnd()*.87
                  const x=xx+sin(t)*dist,z=zz+cos(t)*dist
                  const width=1.95+rnd()*.89,hi=1.64+rnd()*1.08
                  for(let q=0;q<2;q++){
                    const rot=t+q*pi/2,dx=cos(rot)*width*.5,dz=sin(rot)*width*.5
                    const d=.38+1.26*rnd(),cx=x+sin(t)*d,cz=z+cos(t)*d
                    patch([[x-dx,y,z-dz],[x+dx,y,z+dz],[cx+dx,y+hi,cz+dz],[cx-dx,y+hi,cz-dz]],leaf,null,[0xf2f6da,0xabb88a,0xd9e1b4,0xf8dd97][(sprig+j)%4])
                  }
                }
              }
           }
        })
      })
      k.phases(function kiosk(){
      for(const [x,z] of [[-25,-8],[-26,14],[13,25],[25,-5],[12,-30],[-12,-38],[18,-55],[-44,-26]]){
         rod(x,.152,z,x,5.39,z,.078,dark,7)
         box(x,5.377,z,.461,.181,.87,metal)
         box(x,5.285,z,.392,.096,.758,lamp)
      }
      // Ticket podium with layered steel reveals, glazed directory
      // and two scan readers. Keep occupancy clear of the central path.
      G(-17,0,8,-pi/2,()=>{
         box(0,1.292,0,2.052,2.379,.681,0x27242d)
         box(0,2.47,0,2.168,.071,.828,dark)
         box(0,2.417,.347,1.96,.014,.027,lamp)
         box(0,.191,.012,2.081,.146,.709,metal)
         for(const s of both) {
            box(s*.967,1.31,.36,.035,2.162,.043,metal)
            box(0,2.111,s*.349,1.901,.493,.008,0x34263f)
            G(0,0,0,s<0?pi:0,()=>label(7,0,2.132,.36,1.496,.236))
            const x=s*.441
            box(x,1.195,.375,.683,1.113,.079,0x222328)
            box(x,1.363,.422,.544,.635,.018,s<0?0x482a67:0x2a344a)
            label(s<0?36:38,x,1.545,.44,.41,.074)
            label(7,x,1.22,.44,.347,.067)
            for(let i=0;i<3;i++)box(x-.145+i*.178,1.381,.437,.143,.026,.008,[0xd7b7a6,0xb64838,0xf7bc62][i])
            box(x,.97,.427,.539,.047,.048,metal)
            box(x+.178,.863,.45,.156,.151,.081,dark)
            box(x+.179,.873,.496,.089,.066,.02,0x408fa4)
            box(x+.179,.926,.497,.032,.011,.013,lamp)
         }
      })
      for(const [x,z,a,j] of [[-19.92,-6.38,-2.054,36],[-15.861,9.707,-1.12,37],[13.889,-2.719,1.632,40]]){
         G(x,squareY,z,a,()=>{
           for(const sign of both){
             box(.403*sign,.618,0,.038,1.235,.062,dark)
             box(.403*sign,.029,.009,.093,.046,.541,0x262930)
           }
           box(0,.672,0,.764,1.052,.056,0x22252b)
           box(0,.757,.042,.705,.813,.023,j===40?0x24353e:0x5b2978)
           label(j,0,1.041,.066,.573,.111)
           label(7,0,.814,.063,.493,.088)
           for(let i=0;i<3;i++){
             box(-.206+.207*i,.614,.056,.168,.141,.009,[0xa45877,0xdb7860,0x9572a4][i])
             box(-.206+.207*i,.504,.056,.147,.02,.009,trim)
           }
           label(j===36?39:41,0,.256,.044,.549,.058)
         })
      }
      // Short retractable-belt queues run along the plinth between
      // openings. Each exposed end lines up with a modular joint.
      for(let j of [0,1,2,3,4])G(0,0,0,origin+j*tau/5,()=>{
        for(let s of both){
           const U=polar(.065*s,10.231,.979),V=polar(.359*s,10.265,.979)
           for(let f of [0,.52,1]){
             const P=lerp(U,V,f),x=P[0],z=P[2]
             rod(x,squareY,z,x,.137,z,.161,dark,9)
             rod(x,.133,z,x,1.051,z,.028,metal,6)
             rod(x,.924,z,x,1.073,z,.048,dark,7)
           }
           const mid=shift(lerp(U,V,.52),-.012)
           for(let p of [U,V]){
             const low=shift(lerp(mid,p,.5),-.043)
             for(let r of [p,mid]){
               const u=lerp(r,low,.999)
               patch([shift(u,-.031),shift(r,-.031),shift(r,.031),shift(u,.031)],0x28232f)
             }
           }
        }
      })
      // Families leave space along the east-west crossing. The
      // photographers face the sculpture or an accompanying visitor.
      // Radius 23.9 m is kept open for the circulating walking route.
      const visits=[
        [-36.07,5.54,1.654,'photo'],[-35.707,6.581,1.934],
        [-32.806,4.315,-1.077],[-32.171,4.976,-1.655],
        [-37.101,-4.713,1.809],[-37.84,-4.247,1.083],
        [-29.831,-8.062,1.343,'photo'],[-29.744,-6.833,1.095],
        [-28.156,7.71,-1.71],[-29.236,7.264,1.06],
        [-18.813,7.781,1.279],[-18.712,8.813,1.962],[-20.403,7.943,1.171],
        [-15.48,7.089,1.372],[-15.313,8.131,1.017],[-14.151,7.397,-1.924],
        [-16.504,3.242,1.713,'photo'],[-13.282,2.734,-1.438],
        [-16.944,-3.047,1.421],[-16.672,-4.061,1.198],
        [-12.71,-6.617,1.334,'photo'],[-11.121,-4.426,-2.311],
        [-14.661,-13.098,1.041],[-15.34,-12.571,.614],
        [-9.719,12.927,2.431],[-8.922,13.317,2.887,'photo'],
        [-2.104,11.753,.911],[-.962,12.109,-1.823],
        [9.763,11.885,-2.453,'photo'],[11.24,11.103,-2.625],
        [16.594,6.44,-1.98],[17.11,5.724,-1.804],[13.921,4.367,1.493],
        [30.719,2.437,-1.624,'photo'],[29.633,1.542,1.254],
        [20.663,-4.307,-1.314],[20.253,-5.121,-.433],
        [5.744,-14.102,-.221,'photo'],[3.925,-11.005,2.859],
        [32.613,-18.936,-1.28],[31.491,-18.613,2.198]
      ]
      for(let j=0;j<visits.length;j++){
        const [x,z,a,role]=visits[j]
        if(k.eco&&j%4>=2)continue
        const inGarden=gardens.some(([u,v,w,l,t])=>{
          const a=((x-u)*cos(t)-(z-v)*sin(t))/(w+1.13)
          const b=((x-u)*sin(t)+(z-v)*cos(t))/(l+1.13)
          return a*a+b*b<1
        })
        if(!inGarden)guest([x,squareY,z],a,role)
      }

      })
   }
   G(b.x,0,b.z,b.ry,()=>{
      k.phases(towers,residences,shed,vessel,plaza)
      if(!far)k.phases(crownYard)
      if(near)k.phases(podium)
   })
   k.phases(finish)
 }
 window.Landmarks ||= {}
 window.Landmarks.hudson={
    bins,north:29,ignoreBins:bins,walls,lon:-74.00216012526691,lat:40.75380294606478,w:332,depth:220,h:395,
    rainRoof(x,z){
      if(x<115||x>197||z< -119||z> -40)return null
      if(x<edgeA[0]&&z<edgeB[1])return edgeHeight+44
      return edgeLevel(x,z)??edgeHeight-25
    },
    init,walk:visit,block,build,lifts,phased:true,phaseMid:true,phaseFar:true,edgeEast:true
 }
})()
