'use strict'
// Pier 16 & Pier 17 • local +Z along the pier into the East River.
// Survey frame, vessel dimensions and interpretation in research/seaport.md.
;(()=>{
 const {PI,cos,sin,hypot,atan2,round,max,min,abs}=Math,H=.052
 const dark=0x22292b,iron=0x383a39,slate=0x555a57,pewter=0x828786,white=0xeae6d9,
   cream=0xdecfb1,wood=0x975e38,oak=0xc69667,blue=0x284657,red=0xb82723,ink=0x13181b,
   green=0x213d37,rope=0x6d5a46,zinc=0xb8bdb6,brass=0xbe9659,black=0x0f1316
 const both=[-1,1],wrap=(p,i)=>p[(i+1)%p.length]
 const rect=(x,z,u,v)=>[[x,z],[u,z],[u,v],[x,v]]
 const along=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t]
 const span=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
 const deck16=[[-105.8,-100.5],[-77.4,-100.49],[-77.4,-50.6],[-77.3,-8.4],[-82.8,-8.7],[-82.1,48.8],[-82.5,49.4],[-104.5,49],[-105.3,48.2],[-104.8,28.1],[-105.65,-87]]
 const deck17=[[-77.4,-100.49],[-77.4,-109],[36,-103.4],[102,-98],[101.9,-40],[57.5,-42.9],[55.1,66.8],[27.7,66.2],[-39,65.4],[-39.3,-13.8],[-49.9,-14],[-64.6,-50.6],[-77.4,-50.6]]
 const piers=[deck16,deck17]
 const edges=[...deck16.slice(2).map((p,i)=>[p,wrap(deck16,i+2)]),...deck17.slice(4,-1).map((p,i)=>[p,wrap(deck17,i+4)])]
 // Six separate shop pods leave the public covered paths open under the two
 // continuous volumes of channel glass. Points fitted to SHoP's plan.
 const pods=[
   [[-27.9,-45.6],[-2,-45.6],[-2,-39.5],[-14,-39.5],[-14,-27.1],[-2,-27.1],[-2,-22.6],[-27.9,-22.6]],
   rect(2.6,-45.6,27.9,-19.1),
   [[-27.7,-3.2],[-18.9,-3.2],[-18.9,10.1],[-11.5,10.1],[-11.5,21.3],[-27.7,21.3]],
   [[-12.4,-11.8],[6.8,-11.8],[6.8,-8.1],[27.9,-8.1],[27.9,14.8],[-3.2,14.8],[-3.2,3.5],[-12.4,3.5]],
   [[-27.7,24],[-1.8,24],[-1.8,40.9],[-8.4,40.9],[-8.4,53.5],[-27.7,53.5]],
   [[10,18.1],[27.9,18.1],[27.9,43],[18.8,43],[18.8,31.5],[10,31.5]]
 ]
 const sheds=[[-84.2,-96.1,8.8,5.45,3.85],[-89.6,-73.2,3.5,4.65,4.31],[-81.25,-16.4,8.2,10.65,3.28]]
 const cafe=[[-96,-7],[-96,2],[-96,11],[-96,20],[-96,29],[-96,38],[38,-22],[38,-13],[38,-4],[38,5],[38,14],[38,23],[38,32],[38,41],[38,50],[-50,-76],[-50,-85],[-50,-94]]
 const benches=[[-67,-79,0],[-67,-92,0],[-35,-4,0],[-35,20,0],[-35,41,0],[18,61,PI/2],[-14,61,PI/2],[65,-61,0],[75,-61,0],[85,-61,0],[95,-61,0]]
 const trees=[[63,-73],[73,-73],[83,-73],[93,-73],[64,-88],[74,-88],[84,-88],[94,-88],[67,-51],[77,-51],[87,-51],[97,-51]]
 const boards=[[-103,-77,6],[-103,-24,6],[-78.45,-33,7],[-82,-86,5],[-57,-60,4],[46,-57,14]]
 const blockers=cafe.map(([x,z])=>[x,z,1.61]).concat(trees.map(([x,z])=>[x,z,1.15]))
 const poles=[]
 for(let i=0;i<4;i++)poles.push([-94,-88+20*i])
 for(let j=0;j<8;j++)poles.push([-51,-103+j*6.5])
 for(let j=0;j<10;j++)poles.push([51,-35+10*j])
 for(let s of both)for(let j=0;j<=17;j++)poles.push([s*29.64,-47.1+j*6.02,1])
 for(let s of both)for(let j=1;j<10;j++)poles.push([-29.64+j*5.928,s<0?-47.1:55.24,1])
 const obstructions=[...pods,...sheds.map(([x,z,w,d])=>rect(x-w/2,z-d/2,x+w/2,z+d/2))]
 for(let [x,z] of boards)obstructions.push(rect(x-1.395,z-.079,x+1.395,z+.079))
 for(let [x,z,ang] of benches)obstructions.push(rect(x-(ang?2:.37),z-(ang?.37:2),x+(ang?2:.37),z+(ang?.37:2)))
 const cache=new WeakMap(),farCache=new WeakMap()
 function supplies(k,lod){
  let key=k.shared||k
  if(cache.has(key)){
    const m=cache.get(key)
    if(m.tasks&&lod<2)phase(k,...m.tasks)
    return m
  }
  let {T}=k,r=k.rng(11009)
  if(!farCache.has(key))farCache.set(key,{flat:new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})})
  // Out to sea, hull profiles and pier silhouettes only need solid colours.
  if(lod===2)return farCache.get(key)
  const {flat}=farCache.get(key)
  const tile=(s,t,draw,roughness=.81)=>{
   const map=k.tex(512,512,draw)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/s,1/t)
   let m=new T.MeshStandardMaterial({map,roughness,side:T.DoubleSide})
   return m
  }
  function grain(c,n,a=1,b=1){
    // Mix grain directly into one tile buffer to keep the district's first
    // frame clear of tens of thousands of canvas state changes.
    const layer=document.createElement('canvas')
    layer.width=layer.height=512
    const ctx=layer.getContext('2d',{willReadFrequently:true}),pixels=ctx.createImageData(512,512),p=pixels.data
    for(let i=0;i<n;i++){
      const x=r()*512|0,y=r()*512|0,dx=min(512-x,max(1,round(a*(r()+.46)))),dy=min(512-y,max(1,round(b*(r()+.45))))
      const tone=r()<.5?20:245
      for(let j=0;j<dy;j++)for(let v=0;v<dx;v++){
        let k=((y+j)*512+x+v)*4
        p[k]=tone;p[k+1]=tone;p[k+2]=tone;p[k+3]=27
      }
    }
    ctx.putImageData(pixels,0,0)
    c.drawImage(layer,0,0)
  }
  const m={flat},rnd=k.rng(870193)
  let map,c
  const drawVessel=i=>{
     if(!map)map=k.tex(2048,768,ctx=>{c=ctx},true)
     c.save();c.translate(0,256*i)
     c.beginPath();c.rect(0,0,2048,256);c.clip()
     const br=c.createLinearGradient(0,0,0,256)
     const stops=i?['#171919','#2c3030','#303134','#242524','#131918','#34251d']:['#80241b','#bd3027','#be3024','#ad2a23','#841d19','#411d15']
     for(const [j,t] of [0,.056,.39,.68,.82,1].entries())br.addColorStop(t,stops[j])
     c.fillStyle=br;c.fillRect(0,0,2048,256)
     c.fillStyle=i?'#542719':'#1c2224';c.fillRect(0,202,2048,54)
     c.fillStyle=i?'#c88338':'#de6d4b';c.fillRect(0,198,2048,2)
     c.fillStyle=i?'#5a4a36':'#6e1b14';c.fillRect(0,8,2048,5)
     c.fillStyle='#e5ddd0';c.textAlign='center'
     if(!i){
      c.font='900 119px Arial'
      for(let j=0;j<7;j++)c.fillText('AMBROSE'[j],1024+(j-3)*119,148,95)
     }
     for(let y=0;y<213;y+=i?16:46){
      const width=i?404:172
      c.fillStyle='#0b0e1255';c.fillRect(0,y,2048,i?1.7:1.2)
      c.fillStyle='#e4d2a025';c.fillRect(0,y+1,2048,1)
      for(let x=width*(-.9+rnd());x<2048;x+=width){
       c.fillStyle='#14080644';c.fillRect(x,y,1,i?16:46)
       c.fillStyle=rnd()<.5?'#f0d4ab0b':'#16171014';c.fillRect(x+1,y+2,width-1,i?14:44)
       if(!i)for(let j=0;j<10;j++){
        const a=y+3+4.4*j
        c.fillStyle='#210d0c70';c.fillRect(x+2,a,1.6,1.7)
        c.fillStyle='#f5c79f64';c.fillRect(x+2,a-.8,1.1,.7)
       }
      }
     }
     for(let a=0;a<1080;a++){
      const x=rnd()*2048,y=(rnd()<.63?14:rnd()*192),h=rnd()*rnd()*54+4
      const g=c.createLinearGradient(0,y,0,y+h)
      g.addColorStop(0,i?'#ba7b4941':'#5229105d');g.addColorStop(1,'#62291000')
      c.fillStyle=g;c.fillRect(x,y,rnd()*3+.4,h)
     }
     for(let j=0;j<11000;j++){
      c.fillStyle=['#fcdfbe42','#18101139','#bf6e363b'][j%3]
      c.fillRect(rnd()*2048,j%4?rnd()*65+179:rnd()*238,.7+rnd()**3*6,.6+rnd()*1.8)
     }
     for(let s of both){
      c.fillStyle='#ece6d6';c.font='bold 10px monospace'
      for(let d=0;d<6;d++)c.fillText(String(d+2),1024+s*(i?823:889)+d*s*3,199-11*d)
     }
     c.restore()
  }
  const jobs=m.tasks=[
   function pierDeck(){
    if(m.timber)return
    const timber=tile(5.4,3.2,c=>{
      c.fillStyle='#2a2625';c.fillRect(0,0,512,512)
      for(let j=0;j<16;j++){
       let y=j*32,x=r()*512
       for(let i=0;i<2;i++){
        const l=i?x:0,d=i?512-x:x,v=130+r()*37
        c.fillStyle='rgb('+v+','+(v-18)+','+(v-35)+')';c.fillRect(l,y,d-.73,30.8)
        c.fillStyle='#dbc9ae';c.fillRect(l,y,d,.63)
        c.fillStyle='#524635'
        for(let z of [5,25])for(let u of [l+3,l+d-3])c.fillRect(u,y+z,1.6,1.6)
       }
      }
      grain(c,4700,23,.7);grain(c,28000,1.6,1.2)
    })
    Object.assign(m,{timber})
   },
   function granite(){
    if(m.stone)return
    const stone=tile(6.2,6.2,c=>{
     const rnd=k.rng(388)
     c.fillStyle='#45423e';c.fillRect(0,0,512,512)
     for(let j=0;j<16;j++)for(let i=-1;i<5;i++){
       const v=131+rnd()*37,x=(i+(j%4)/4)*102.4,y=j*32
       const green=v-1.32+rnd()*2.4,blue=v-7.17+rnd()*9.5
       c.fillStyle='rgb('+v+','+green+','+blue+')';c.fillRect(x,y,101.39,31.01)
       c.fillStyle='#f6f2df72';c.fillRect(x,y+.54,101.03,.822)
       c.fillStyle='#2f352f2f';c.fillRect(x+99.2,y+1,2.31,30.21)
       if(rnd()<.3){
         c.fillStyle='#3b393376';c.fillRect(x+rnd()*86,y,1.1+rnd()*6,1.7)
       }
     }
     for(let i=0;i<125;i++){
       const x=rnd()*512,y=rnd()*512,r=1+rnd()*19
       const g=c.createRadialGradient(x,y,0,x,y,r)
       g.addColorStop(0,i%4?'#39302a23':'#ece4d429');g.addColorStop(1,'#6b564a00')
       c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
     }
     grain(c,43000,1.75,1.6)
    })
    stone.map.anisotropy=8
    stone.defines={TERRAIN_DEPTH:1}
    Object.assign(m,{stone})
   },
   function soffits(){
    if(m.slats)return
    const slats=tile(1.74,3.6,c=>{
     c.fillStyle='#322824';c.fillRect(0,0,512,512)
     for(let j=0;j<16;j++){
       c.fillStyle=['#ab7244','#b98052','#cc935e','#b87d4f'][j%4]
       c.fillRect(j*32,0,18,512);c.fillStyle='#f3c89e';c.fillRect(j*32,0,3,512)
     }
     grain(c,2800,.8,23)
    })
    Object.assign(m,{slats})
   },
   function channelGlass(){
    if(m.channel)return
    // U-section textured glass. Dark web returns, a thin silver line
    // down each edge, pale highlights across the convex face.
    const channel=tile(1.455,6.09,c=>{
     const colors=['#445958','#889e9c','#9eb2b0','#8ba19e','#9eb1ad','#91aca7','#748887','#354847']
     for(let i=0;i<5;i++){
        const x=i*102.4
        const g=c.createLinearGradient(x,0,x+102.4,0)
        ;[0,.093,.174,.334,.676,.794,.922,1].forEach((t,j)=>g.addColorStop(t,colors[j]))
        c.fillStyle=g;c.fillRect(x,0,103,512)
        c.fillStyle='#3b535ac9';c.fillRect(x,0,3.1,512)
        c.fillStyle='#effff9a9';c.fillRect(x+4,0,4,512)
        c.fillStyle='#eef6f652';c.fillRect(x+90,0,1.23,512)
     }
     const v=c.createLinearGradient(0,0,0,512)
     for(let [t,s] of [[0,'#1c2e32ba'],[.052,'#4555533a'],[.44,'#dbf5e222'],[.92,'#31474a2e'],[1,'#223338a3']])v.addColorStop(t,s)
     c.fillStyle=v;c.fillRect(0,0,512,512)
     grain(c,4900,1.4,7.5)
    },.317)
    channel.metalness=.17
    channel.color.setHex(0xe5f0f3)
    channel.map.anisotropy=8
    Object.assign(m,{channel})
   },
   function siding(){
    if(m.siding)return
    const rnd=k.rng(94614)
    const siding=tile(4.31,2.56,c=>{
      c.fillStyle='#34271e';c.fillRect(0,0,512,512)
      for(let i=0;i<24;i++){
        let x=-rnd()*325,y=i*(512/24)
        while(x<512){
           const w=203+rnd()*158,b=124+rnd()*29
           c.fillStyle='rgb('+b+','+(b*.606)+','+(b*.395)+')'
           c.fillRect(x,y,w-.963,20.07)
           c.fillStyle='#e4af8573';c.fillRect(x,y+.876,w-1.14,1.07)
           c.fillStyle='#43241c67';c.fillRect(x,y+17.933,w-1.14,1.8)
           x+=w
        }
      }
      grain(c,4800,23,.67)
    })
    // Stainless steel on the matching upper and lower landings. Keep
    // the long brushed lines horizontal across both closed door leaves.
    const doors=k.tex(256,256,c=>{
       const v=c.createLinearGradient(0,69,256,59)
       for(let [t,s]of [[0,'#696c69'],[.145,'#bfc2bc'],[.292,'#d3d1c6'],[.499,'#949b9a'],[.616,'#81878a'],[.841,'#adb0ab'],[1,'#6f797b']])v.addColorStop(t,s)
       c.fillStyle=v;c.fillRect(0,0,256,256)
       for(let i=0;i<2034;i++){
         c.fillStyle=i%2?'#fdfbf815':'#1a191919'
         c.fillRect(256*rnd()-37,rnd()*256,4+rnd()*86,rnd()*.423+.248)
       }
       const b=c.createLinearGradient(0,0,0,256)
       for(let [t,s]of [[0,'#2b313398'],[.179,'#3f4c5417'],[.584,'#bccad32e'],[.716,'#45474334'],[.937,'#eddfce29'],[1,'#362f285c']])b.addColorStop(t,s)
       c.fillStyle=b;c.fillRect(0,0,256,256)
    })
    const steel=new T.MeshStandardMaterial({map:doors,roughness:.315,metalness:.346})
    Object.assign(m,{siding,steel})
   },
   function illuminatedWindows(){
    if(m.glazing)return
    // Two depth planes per shop share one sheet. A ray can pass between
    // the chairs and see the back bar. Each of the three shop fronts has
    // a different bay rhythm so doors do not reset the shelf pattern.
    const dining=k.tex(1536,512,c=>{
      const rng=k.rng(3419941)
      const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const oval=(x,y,w,h,col,a=0)=>{
        c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
      }
      function gradient(y,h,...colors){
         const g=c.createLinearGradient(0,y,0,y+h)
         colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
         return g
      }
      function pool(x,y,r,ink){
         const g=c.createRadialGradient(x,y,0,x,y,r)
         g.addColorStop(0,ink);g.addColorStop(1,'#ffb86900')
         box(x-r,y-r,2*r,2*r,g)
      }
      function bottles(x,y,w){
         const palette=['#273625','#5e391c','#9b5722','#481d14','#374c40','#717153','#923d28']
         let a=x
         while(a<x+w-8){
            const n=1+Math.floor(rng()*4)
            const tone=palette[Math.floor(rng()*palette.length)]
            const h=9+rng()*7,d=3.65+1.85*rng()
            const tag=rng()<.38?'#ebe7bc':rng()<.72?'#c68749':'#82514a'
            for(let j=0;j<n&&a<x+w-6;j++){
               box(a,y-h,d,h,tone)
               box(a+d*.295,y-h-4,d*.363,4.1,tone)
               box(a+.19,y-h*.761,d-.486,h*.431,tag)
               box(a+.717,y-h+.36,.83,h-.755,'#ffffef4f')
               box(a+d*.253,y-h-5,d*.517,1.3,'#e9be72')
               a+=d+.91
            }
            a+=1+rng()*3.8
         }
      }
      function pendant(x,y,mood){
         pool(x,y,39,'#e4984fb3')
         box(x,0,1.6,y,'#241c19')
         if(mood===1){
            oval(x,y+2,8,14,'#fed496')
            oval(x,y+5,5,10,'#fffad6')
         }else{
            oval(x,y,11,7,mood===2?'#7f5435':'#30312d')
            box(x-10,y,20,6,'#50362a')
            oval(x,y+5,11,3,'#ec9f69')
            oval(x,y+8,4.7,4.8,'#fff5c7')
         }
      }
      function plant(x,y,w){
         box(x-w*.34,y-w*.536,w*.68,w*.528,'#9f6942')
         for(let j=0;j<48;j++){
           const r=rng()-.5,z=w*r*1.871,h=w*(.5+rng()*.96)
           oval(x+z,y-w*.36-h*.7,1.25+rng()*2.61,h*.659,['#415031','#707141','#37502c','#314e37'][j%4],r*1.334)
         }
      }
      // Rear shelves, boards, service windows and pass-throughs.
      for(let section=0;section<3;section++){
         c.save();c.translate(section*512,0)
         c.beginPath();c.rect(0,0,512,256);c.clip()
         box(0,0,512,256,gradient(0,256,'#1e1c18','#74472f','#321f1b','#211b16'))
         for(let x=0;x<512;x+=11){
            box(x,17,10,185,rng()>.54?'#faca7e0e':'#22160833')
            box(x,17,1,185,'#0b050459')
         }
         for(let i=0;i<8;i++)box(i*64,0,8,49,'#251911')
         box(0,29,512,7,'#130f0d')
         box(0,36,512,2.665,'#f6d4aa')
         for(let i=0;i<3;i++){
            const x=13+i*166
            if((i+section)%4===0){
               box(x,47,151,101,'#9f8060')
               box(x+4,51,143,93,'#242621')
               c.textAlign='center';c.font='bold 11px Georgia';c.fillStyle='#e7c895'
               c.fillText(section?'COFFEE   /   TEA':'FRESH  TODAY',x+76,68)
               for(let j=0;j<8;j++){
                  box(x+16,79+j*7,53+rng()*41,1.56,'#baa384')
                  box(x+120,79+j*7,12,1.67,'#dcd4b5')
               }
            }else if((section*3+i)%5===1){
               box(x,48,151,106,'#30251e')
               box(x+5,54,142,88,gradient(54,88,'#2d1d17','#ac7746','#53351e'))
               for(let j=0;j<5;j++){
                 box(x+9+j*27,57,23,29,'#948678')
                 box(x+9+j*27,86,23,2,'#fff3cf')
               }
               box(x+5,97,141,3,'#332b25')
               box(x+8,125,113,18,'#383632')
               for(let j=0;j<7;j++)oval(x+12+j*17,123,9,4,'#ded2be')
               pool(x+75,93,68,'#ffc77b50')
            }else{
               box(x,47,151,103,'#281b16')
               for(let j=0;j<3;j++){
                  const u=76+j*32
                  box(x+3,u-27,145,28,gradient(u-27,28,'#38231c','#93603a','#3a2217'))
                  bottles(x+7,u,140)
                  box(x,u,151,4,'#5d3925');box(x+3,u+4,145,1.662,'#fdce84')
               }
               box(x+71,48,4,106,'#3e291e')
            }
            if(i===section)plant(x+109,174,17)
         }
         box(0,156,512,8,'#352016')
         box(0,159,512,3,'#d6ac79')
         box(0,166,512,32,gradient(166,32,'#180e0d','#60301b','#291e18'))
         for(let j=0;j<31;j++)box(17*j,165,1.44,31,'#14110f')
         box(0,199,512,57,'#47362b')
         for(let i=0;i<10;i++)box(i*54,199,2,57,'#35291f')
         for(let i=0;i<6;i++)pool(i*94,66,56,'#f3b47542')
         c.restore()
      }
      // Foreground at a second virtual depth. Gaps retain alpha.
      for(let section=0;section<3;section++){
         c.save();c.translate(section*512,256)
         c.beginPath();c.rect(0,0,512,256);c.clip()
         for(let i=0;i<5;i++){
            const x=49+i*100
            if(section!==1||i%2===0)pendant(x,51+rng()*31,section)
            if(section===0){
              box(x-43,176,85,5,'#be9b79');box(x-39,181,78,6,'#50321e')
              box(x-3,185,7,66,'#241d18')
              box(x-19,166,3,10,'#e7dbbf');oval(x,173,14,2,'#ded7c6')
              box(x+13,162,4,13,'#694834');box(x+14,159,2,4,'#442f21')
            }else if(section===2&&i===1){
              plant(x+12,233,33)
              continue
            }
            for(const s of both){
              const u=x+25*s,y=section===0?208:186
              const frame=section===1?'#b28136':'#30281e'
              box(u-10,y,2.5,40,frame);box(u+10,y,2.5,40,frame)
              box(u-10,y+25,22,2,frame)
              box(u-14,y-5,29,7,section===1?'#deaa46':'#886142')
              box(u-13,y-28,2,25,frame);box(u+11,y-28,2,25,frame)
              box(u-13,y-31,26,15,section===1?'#d09d45':section?'#684431':'#b5a081')
              box(u-12,y-30,24,2,'#d5b68f')
            }
         }
         if(section===1)plant(249,239,28)
         c.restore()
      }
    },true)
    dining.wrapS=T.RepeatWrapping;dining.anisotropy=4
    const glazing=new T.MeshBasicMaterial({side:T.DoubleSide})
    glazing.customProgramCacheKey=()=>'seaport glass 5'
    glazing.onBeforeCompile=s=>{
     s.uniforms.portShop={value:dining}
     const prefix='varying vec3 portP,portN; varying vec2 portUV;\n'
     s.vertexShader=prefix+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      portP=(modelMatrix*vec4(position,1.)).xyz;
      portN=mat3(modelMatrix)*normal;
      portUV=uv;
      `)
     s.fragmentShader=prefix+`
     uniform sampler2D portShop;
     float digit(vec2 p){return fract(sin(dot(p,vec2(15.1,71.9)))*31415.178);}
     vec3 harbor(){
       vec3 n=normalize(portN),v=normalize(portP-cameraPosition);
       if(dot(n,v)>0.)n=-n;
       float cosine=clamp(-dot(n,v),0.,1.);
       vec3 r=reflect(v,n);
       vec2 bay=portUV/vec2(1.53,4.4);
       float key=digit(floor(bay));
       r.xz+=.009*(key-.5)+.003*sin(portUV.yx*3.1);
       float azimuth=atan(r.x,r.z);
       float strip=floor(azimuth*9.);
       float horiz=step(.44,digit(vec2(strip,6.)))*.29+.06;
       float height=step(.02,r.y)*step(r.y,horiz);
       float fres=pow(1.-cosine,3.);
       vec3 sky=mix(vec3(.28,.46,.56),vec3(.055,.14,.22),clamp(r.y*1.45,0.,1.));
       vec2 st=vec2(azimuth*64.,r.y*43.);
       vec2 f=fract(st);
       float pane=step(.3,f.x)*step(.28,f.y);
       vec3 tower=mix(vec3(.091,.119,.135),vec3(.023,.042,.057),pane)*(.68+.6*digit(floor(st)));
       vec3 reflection=mix(sky,tower,height);
       reflection=mix(vec3(.063,.077,.085),reflection,smoothstep(-.05,.03,r.y));
       vec2 p=fract(bay);
       float shop=step(.045,p.x)*step(.12,p.y)*step(.66,key)*step(.75,p.y)*step(p.y,.83);
       vec3 lining=mix(vec3(.017,.022,.022),vec3(.53,.263,.082),shop);
       float side=dot(portP.xz,vec2(n.z,-n.x));
       vec2 slope=vec2(dot(r.xz,vec2(n.z,-n.x)),r.y)/max(.106,cosine);
       float dist=distance(portP,cameraPosition);
       float detail=1.-smoothstep(46.,143.,dist);
       vec2 season=p-.5;
       slope+=season*(1.-4.*season.yx*season.yx)*(.038*detail);
       #ifdef CITY_LOCAL_GLASS
         vec3 daylight=mix(vec3(.786,.958,1.18),vec3(.148,.32,.558),smoothstep(.06,.87,r.y));
         reflection=mirrorVista(portP,n,slope,reflection,daylight,.934);
       #endif
       // Dining mezzanines under the translucent outer wall. Along the pier
       // the light fittings follow the depth of the ceiling, behind the glass.
       float street=1.-smoothstep(3.93,5.36,portP.y);
       float y=portP.y;
       float ledger=y<4.71?4.19:y<8.42?7.61:y<14.99?14.86:20.81;
       float depth=(ledger-y)/max(.036,slope.y);
       float dt=clamp(depth,0.,8.);
       float xx=dot(portP.xz,vec2(n.z,-n.x))+slope.x*dt;
       float suite=digit(vec2(floor(xx*.17),floor(ledger)));
       vec2 plan=abs(fract(vec2(xx*.48,dt*.42))-.5);
       float aa=clamp(.017+.0016*dist+.009*dt,.014,.194);
       vec2 lamp=1.-smoothstep(vec2(.097,.059)-aa*.5,vec2(.097,.059)+aa*.5,plan);
       float visible=detail*smoothstep(.03,.48,depth)*(1.-smoothstep(4.36,7.97,depth))*smoothstep(.027,.234,slope.y);
       vec3 light=mix(vec3(.982,.519,.259),vec3(.963,.763,.576),suite);
       float beam=1.-smoothstep(.017,.045+aa,plan.x);
       vec3 soffit=mix(vec3(.022,.021,.017),vec3(.11,.074,.041),suite)*(1.-.37*beam);
       soffit+=light*(.18+.57*suite)*(.22+.78*smoothstep(.145,.382,suite))*lamp.x*lamp.y;
       // Absolute station keeps consecutive glass leaves continuous, and
       // the two depths let you see past the dining tables as you walk.
       float mezz=smoothstep(4.95,5.53,y)*(1.-smoothstep(7.3,8.15,y));
       if(street+mezz>.001){
          float sy=mix(y,(y-4.61)*1.29,mezz);
          vec2 back=vec2((side+slope.x*3.04)/25.39,(sy+slope.y*3.04-.06)/4.15);
          vec2 nearTable=vec2((side+slope.x*1.47)/25.39,(sy+slope.y*1.47-.06)/4.15);
          vec4 tables=texture2D(portShop,vec2(nearTable.x,.006+.488*clamp(nearTable.y,0.,1.)));
          vec3 bar=texture2D(portShop,vec2(back.x,.506+.488*clamp(back.y,0.,1.))).rgb;
          // The floor and ceiling continue beyond the painted section.
          float floorRay=1.-smoothstep(.48,.678,abs(nearTable.y-.5));
          bar=mix(vec3(.055,.038,.029),bar,1.-smoothstep(.49,.722,abs(back.y-.5)));
          vec3 interior=mix(bar,tables.rgb,tables.a*floorRay);
          float exposure=1.16;
          #ifdef CITY_INTERIOR
            exposure+=nxCycle.x*.32;
          #endif
          lining=mix(lining,interior*exposure,street);
          lining+=interior*(.317*mezz);
       }
       #ifdef CITY_INTERIOR
         reflection=nxOutside(reflection);
         soffit*=1.+nxCycle.x*.46;
       #endif
       lining=mix(lining,soffit,visible*.78);
       float iron=1.-smoothstep(.005,.017+.33*aa,.5-abs(season.x));
       float gain=mix(.201,.128,street)+.342*fres;
       vec3 result=lining*(.894-.35*fres)+reflection*gain*vec3(.817,.932,1.);
       return result*(.921+.136*key)*(1.-iron*.23*detail);
     }
     `+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=harbor();')
     window.CityLocalGlass?.(k,s,true)
     k.night?.emission(s)
    }
    const clearPane=new T.MeshBasicMaterial({color:0x83abbc,opacity:.157,transparent:true,depthWrite:false})
    const backBar=new T.MeshBasicMaterial({map:dining,color:0xc7b59b})
    clearPane.userData.noShadow=true
    Object.assign(m,{glazing,clearPane,backBar})
   },
   function marineSignage(){
    if(m.labels)return
    const lines=['W A V E R T R E E','L I V E R P O O L','A M B R O S E','W. O. DECKER','SOUTH STREET SEAPORT MUSEUM','P I E R   1 6','WAVERTREE   /   1885','AMBROSE   /   1908','P I E R    1 7','THE  ROOFTOP','T I N   B U I L D I N G','THE  FULTON','MALIBU  FARM','RIVER  DECK','SEAPORT    →    SOUTH ST','C O B B L E   F I S H']
    const atlas=k.tex(1024,1024,(c,w,h)=>{
     c.textAlign='center';c.textBaseline='middle'
     lines.forEach((line,i)=>{
      c.save();c.translate(512,i*64+33);c.font='bold 57px '+([0,1,10,11].includes(i)?'Georgia':'Arial')
      c.scale(986/c.measureText(line).width,1);c.fillStyle=[0,1,10,11].includes(i)?'#ffdeb0':'#fffdf4'
      c.fillText(line,0,0);c.restore()
     })
    })
    const labels=new T.MeshBasicMaterial({map:atlas,alphaTest:.3,side:T.DoubleSide})
    labels.userData.noShadow=true
    const glow=new T.MeshBasicMaterial({color:0xffe8bc})
    Object.assign(m,{labels,glow})
   },
   function riverWayfinding(){
    if(m.kiosk)return
    // Eight small printed faces share one opaque page, including the
    // metal trench cover. All type and map marks are drawn locally.
    const sheet=k.tex(1024,512,c=>{
      const ink='#1c252a',paper='#f4f1e8',silver='#b6c2be',gold='#e8af49'
      const text=(msg,y,size,col=paper,font='bold Arial',x=128,w=227)=>{
        c.font=font.replace(' ', ' '+size+'px ')
        c.fillStyle=col;c.fillText(msg,x,y,w)
      }
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      c.textAlign='center';c.textBaseline='middle'
      for(let j=0;j<8;j++){
         c.save()
         c.translate(j%4*256,j>3?256:0)
         c.beginPath();c.rect(0,0,256,256);c.clip()
         rect(0,0,256,256,j===7?'#514f4c':ink)
         if(j===0){
           text('MALIBU',83,47);text('FARM',137,48)
           text('N E W   Y O R K',197,18)
         }else if(j===1){
           text('M A L I B U   F A R M',30,17)
           for(let i=0;i<2;i++){
              const z=41+i*92
              text(i?'BAKERY':'BRUNCH',z+13,13,gold)
              rect(22,z+24,212,1.6,silver)
              const menu=i?['Lemon loaf','Blueberry tart','Grilled sourdough']:['Grain bowl','Avocado flatbread','Burrata salad']
              for(let k=0;k<3;k++){
                 text(menu[k],z+37+k*19,13,paper,'normal Georgia',94,140)
                 text(['14','17','15'][k],z+37+k*19,12,paper,'normal Arial',209,22)
              }
           }
           text('S E A P O R T',238,10,silver)
         }else if(j===2){
            text('PIER 17',38,41);rect(15,68,226,3,paper)
            text('THE ROOFTOP',93,23)
            text('5',145,52,gold,'bold Arial',61,69)
            text('↑',145,59,paper,'bold Arial',191,57)
            rect(15,178,226,2,silver)
            text('GROUND LEVEL',198,17)
            text('01    /    SOUTH DECK',226,13,silver)
         }else if(j===3){
            rect(6,6,244,242,'#111517')
            rect(9,14,238,227,'#16191d')
            text('1',125,144,'#ffe6a4','bold Arial',100,114)
            text('↑',121,82,'#ffc762','bold Arial',184,68)
            for(let i=0;i<256;i+=4)rect(6,i,244,1.05,'#171d2447')
         }else if(j===4){
            rect(0,0,256,256,'#f4f2e9')
            text('THE',44,21,ink,'normal Georgia')
            text('FULTON',93,44,ink,'bold Georgia')
            text('by Jean-Georges',139,22,ink,'italic Georgia')
            rect(38,174,180,2,'#96805b')
            text('P I E R   1 7',203,16,ink)
         }else if(j===5||j===6){
            rect(0,0,256,256,'#222325')
            c.textAlign='left'
            const row=(msg,y)=>{
               rect(16,y+17,224,1,'#ada99e84')
               text(msg,y,14,paper,'normal Arial',18,218)
            }
            if(j===5){
               text('WELCOME',32,29,paper,'normal Georgia',17)
               text('TO PIER 17',63,29,paper,'normal Georgia',17)
               row('↑   THE ROOFTOP AT PIER 17',108)
               row('→   THE FULTON',151)
               row('→   RIVERDECK',194)
               row('←   MALIBU FARM',237)
            }else{
               row('←   TIN BUILDING',24)
               row('↑   NORTH DECK',67)
               row('←   PIER 16',110)
               row('→   ELEVATORS',153)
               text('THE SEAPORT',220,21,paper,'normal Georgia',18)
            }
         }else{
            for(let i=0;i<18;i++){
               let x=i*256/18
               rect(x,0,13.1,256,'#767773')
               rect(x+.71,0,1.51,256,'#adaca5')
               rect(x+1.9,23,8.63,91,'#262821')
               rect(x+1.9,145,8.63,91,'#292b26')
            }
            for(let y of [4,128,245])rect(0,y,256,5.2,'#4f504b')
         }
         c.restore()
      }
    },true)
    const kiosk=new T.MeshStandardMaterial({map:sheet,roughness:.636,emissive:0xaaa7a1,emissiveMap:sheet,emissiveIntensity:.102})
    kiosk.userData.noShadow=true;kiosk.userData.localOrigin=true
    Object.assign(m,{kiosk})
   },
   function dockGarden(){
    if(m.pierFlowers)return
    const rnd=k.rng(56193),flowers=k.tex(512,256,c=>{
      function ellipse(x,y,w,h,a,col){
         c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fill()
      }
      for(let j=0;j<2;j++){
        c.save();c.translate(256*j,0)
        c.beginPath();c.rect(1,1,254,254);c.clip()
        for(let i=0;i<122;i++){
           const u=(rnd()-.5)*226,v=20+rnd()*110+u*u*.0033,t=128+u,x=128+u*.392
           const col=['#536333','#324e2b','#74854f','#929348','#586735','#435e2d','#8a935b'][i%7]
           c.fillStyle=col;c.beginPath();c.moveTo(x-1.23,259)
           c.quadraticCurveTo(t,113,t,v)
           c.quadraticCurveTo(t+3.4,112,x+2.7,259);c.fill()
           if(!j){
              for(let k=0;k<5;k++){
                const d=k*.148
                ellipse(t+(x-t)*d*d,v+(247-v)*d,3.11+rnd()*2,6+rnd()*8,1.28+rnd()*4.03,col)
              }
           }else if((i%6)===1)ellipse(t,v,1.94,14,.26*u/113,'#b39d64')
        }
        if(!j)for(let i=0;i<45;i++){
           const u=(rnd()-.5)*213,x=128+u,y=22+rnd()*119+.004*u*u
           const col=['#e7aa0e','#d99011','#f6ce2e','#efa713','#eed547'][i%5]
           const d=4.8+rnd()*4.14
           for(let k=0;k<6;k++){
              const a=k*PI/3
              ellipse(x+d*.62*cos(a),y+d*.62*sin(a),d*.66,d*.35,a,col)
           }
           ellipse(x,y,d*.46,d*.43,.21,'#995417')
        }
        c.restore()
      }
    },true)
    const pierFlowers=new T.MeshStandardMaterial({map:flowers,side:T.DoubleSide,alphaTest:.406,roughness:.917})
    Object.assign(m,{pierFlowers})
   },
   function gardenSurfaces(){
    if(m.leaves)return
    const cluster=k.tex(256,256,(c,w,h)=>{
     for(let j=0;j<8;j++){
      let a=j*.7854+r()*.23,l=67+r()*48
      let x=128+cos(a)*l,y=128+sin(a)*l
      c.strokeStyle='#4a4c28';c.lineWidth=2.67
      c.beginPath();c.moveTo(128,128);c.lineTo(x,y);c.stroke()
      for(let i=0;i<51;i++){
        let d=r(),offset=(r()-.5)*51
        let u=128+d*(x-128)+sin(a)*offset,v=128+d*(y-128)-cos(a)*offset
        c.fillStyle=['#536a37','#34481d','#556126','#63702b','#829147','#708632','#a5a944'][min(6,Math.floor((i/51)*2+r()*5))]
        c.beginPath();c.ellipse(u,v,r()*4.71+4.5,r()*2.45+2.21,a+r()*2,0,PI*2);c.fill()
      }
     }
    })
    const leaves=new T.MeshStandardMaterial({map:cluster,alphaTest:.38,side:T.DoubleSide,roughness:.91})
    const shadow=k.tex(64,64,c=>{
      let g=c.createRadialGradient(32,32,0,32,32,32)
      g.addColorStop(0,'#201c19d0');g.addColorStop(.46,'#201c1956');g.addColorStop(1,'#201c1900')
      c.fillStyle=g;c.fillRect(0,0,64,64)
    })
    const ao=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})
    ao.userData.noShadow=true
    // One paint sheet shared by all three vessels. The hulls sample it
    // by station and height so the lettering bends around the shell plates.
    Object.assign(m,{leaves,ao})
   },
   function lightshipPaint(){if(!m.ambrose){drawVessel(0);m.ambrose=true}},
   function tugPaint(){if(!m.decker){drawVessel(1);m.decker=true}},
   function wavertreePaint(){
    if(m.paint)return
    // Wavertree's restored iron plates. Each course runs with the sheer.
    c.save();c.translate(0,512)
    const g=c.createLinearGradient(0,0,0,256)
    for(let [y,co] of [[0,'#52473d'],[.022,'#131313'],[.165,'#171c21'],[.174,'#e5dfce'],[.245,'#dedbcf'],[.25,'#969f9f'],[.291,'#676e6c'],[.31,'#778183'],[.66,'#899697'],[.791,'#747f80'],[.82,'#993a27'],[1,'#57241b']])g.addColorStop(y,co)
    c.fillStyle=g;c.fillRect(0,0,2048,256)
    c.fillStyle='#191f23'
    for(let i=-16;i<=16;i++)c.fillRect(1024+i*54-11,43,22,21)
    for(let a=0;a<6;a++){
      const y=[9,42,67,99,134,169][a]
      c.fillStyle='#09131250';c.fillRect(0,y,2048,1.3)
      c.fillStyle='#f7e5c447';c.fillRect(0,y+1.6,2048,1.1)
      for(let x=-74*(a%2);x<2048;x+=137){
        c.fillStyle='#13181767';c.fillRect(x,y,1.1,32)
        c.fillStyle=rnd()<.5?'#e2b9960d':'#141a1810';c.fillRect(x+1.3,y+1.56,134,29.57)
        for(let i=0;i<43;i++){
          c.fillStyle='#1923205c';c.fillRect(x+2+i*3.14,y+3.1,1.14,1.36)
          if(i<10)c.fillRect(x+2,y+3+3*i,1.17,1.72)
        }
      }
    }
    for(let j=0;j<1280;j++){
       const x=rnd()*2048,y=j%2===1?64:86+rnd()*92,h=43*rnd()**3+6
       const drip=c.createLinearGradient(x,y,x,y+h)
       drip.addColorStop(0,j%3?'#592c124a':'#21221d59');drip.addColorStop(1,'#492f1b00')
       c.fillStyle=drip;c.fillRect(x,y,1.8*rnd()+.53,h)
    }
    c.font='bold 16px Georgia';c.fillStyle='#fff8de';c.textAlign='center'
    for(let t of both){
       c.fillText('W A V E R T R E E',1024+t*889,32,145)
       for(let j=0;j<8;j++){
          c.fillRect(1024+t*(851+j*1.6),204-j*5,j%2===0?7:4,1.7)
       }
    }
    c.restore()

    map.needsUpdate=true;map.anisotropy=4
    m.paint=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.64,metalness:.074})
    m.tasks=null
   }
  ]
  cache.set(key,m)
  phase(k,...jobs)
  return m
 }
 function helpers(k,m){
  const {T}=k,unit=new T.Matrix4(),tubes=new Map()
  function cable(x,y,z,u,v,w,r,c,n=3){
   if(!tubes.has(n))tubes.set(n,new T.CylinderGeometry(1,1,1,n,1,true))
   let a=new T.Vector3(u-x,v-y,w-z),l=a.length()
   if(l<.0001)return
   unit.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),a.normalize()))
   unit.scale(a.set(r,l,r));unit.setPosition((x+u)/2,(y+v)/2,(z+w)/2)
   k.add(tubes.get(n),c,unit)
  }
  function plane(p,c,mat=m.flat,uv=[0,0,1,0,1,1,0,1]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(p.length===3?[0,1,2]:[0,1,2,0,2,3])
   if(mat.vertexColors){
    let a=new T.Color(c).toArray()
    g.setAttribute('color',new T.Float32BufferAttribute(p.flatMap(()=>a),3))
   }
   g.computeVertexNormals();k.add(g,mat)
  }
  function poly(p,y,c,mat=m.flat){
   const a=new T.BufferGeometry()
   a.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,y,z]),3))
   a.setAttribute('uv',new T.Float32BufferAttribute(p.flat(),2))
   a.setIndex(T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse())
   if(mat.vertexColors){
    const b=new T.Color(c).toArray()
    a.setAttribute('color',new T.Float32BufferAttribute(p.flatMap(()=>b),3))
   }
   a.computeVertexNormals();k.add(a,mat)
  }
  function strip(a,b,y,t,c,mat=m.flat){
   let d=span(a,b)
   plane([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],t,b[1]],[a[0],t,a[1]]],c,mat,[0,0,d,0,d,t-y,0,t-y])
  }
  function local(a,b,fn){
   k.group((a[0]+b[0])/2,0,(a[1]+b[1])/2,atan2(a[1]-b[1],b[0]-a[0]),()=>fn(span(a,b)))
  }
  function label(i,x,y,z,w,h,angle=0){
   const g=new T.PlaneGeometry(w,h),a=g.attributes.uv
   for(let j=0;j<4;j++)a.setY(j,1-(i+1)/16+.002+a.getY(j)*.0585)
   k.add(g,m.labels,unit.makeRotationY(angle).setPosition(x,y,z))
  }
  const card=new T.PlaneGeometry(),uv=card.attributes.uv,scale=new T.Vector3(),rot=new T.Euler(),q=new T.Quaternion(),pos=new T.Vector3()
  function painted(i,x,y,z,w,h,ry=0,rx=0,rz=0,plant=false){
   for(let j=0;j<4;j++){
     const u=j%2?.993:.007,v=j<2?.993:.007
     uv.setXY(j,plant?(u+i)*.5:(i%4+u)*.25,plant?v:(v+(i<4?1:0))*.5)
   }
   q.setFromEuler(rot.set(rx,ry,rz,'YXZ'))
   k.add(card,plant?m.pierFlowers:m.kiosk,unit.compose(pos.set(x,y,z),q,scale.set(w,h,1)))
  }
  return {cable,plane,poly,strip,local,label,painted}
 }
 function waterfront(k,f,m,lod){
   const {cable:L,poly,strip,local}=f,{box:B,rod:R}=k
   for(let i=0;i<2;i++)poly(piers[i],H,i?0xa79f94:0x8d7b69,lod===2?m.flat:i?m.stone:m.timber)
   for(let [a,b] of edges){
    strip(a,b,-1,H,0x413c35)
    if(lod===2)continue
    const wood=a[0]<-71&&b[0]<-71
    local(a,b,w=>{
     B(0,.107,-.105,w,.153,.23,wood?0x73604e:0x706d67)
     B(0,1.111,-.155,w,.071,.091,wood?0x75553c:pewter)
     const n=Math.ceil(w/(wood?3.55:2.68))
     for(let j=0;j<n;j++){
       let u=(j+.5)*w/n-w*.5
       if(j%2===0)L(u,-.7,.16,u,wood?.35:-.08,.16,.174,0x4a4038,5)
       if(lod)continue
       L(u,.101,-.155,u,1.111,-.155,wood?.049:.038,wood?slate:pewter,4)
       if(j%5===0)B(u,.214,-.153,.17,.175,.175,slate)
       if(j%12===3){
        k.add(new k.T.TorusGeometry(.311,.071,5,16),0xe85c27,new k.T.Matrix4().makeTranslation(u,.763,-.277))
        for(let t of both){
          B(u+.313*t,.763,-.278,.144,.104,.143,white)
          B(u,.763+.313*t,-.278,.104,.143,.143,white)
        }
       }
       if(wood&&j%4===0){
         R(u,.16,-.48,u,.55,-.48,.127,iron,7)
         B(u,.58,-.48,.47,.083,.24,0x8f6747)
       }
     }
     if(!lod)for(let y of [.33,.52,.71,.9])L(-w/2,y,-.155,w/2,y,-.155,wood?.023:.016,wood?dark:pewter)
    })
   }
   if(lod===2)return
   for(let [x,z,pier] of poles){
    if(pier){
      const along=abs(x)>29.21
      k.group(x,0,z,along?x>0?PI/2:-PI/2:z>0?0:PI,()=>{
         B(0,4.442,0,.285,8.807,.282,0x787f7f)
         if(lod)return
         B(0,.178,0,.367,.268,.367,0x545a5b)
         B(0,.318,0,.363,.035,.371,zinc)
         B(0,4.529,.157,.234,8.415,.047,0x969c9c)
         for(let s of both)B(s*.141,4.49,.149,.035,8.578,.142,zinc)
         B(0,7.361,.171,.271,.035,.076,slate)
         B(0,8.531,.036,.43,.253,.472,0x6a7171)
         if(along&&x<0&&(abs(z-1.06)<.01||abs(z+17)<.01)){
            // Directory wraps the pier support. No pole or base placed
            // in the approach to the elevator or in a new path.
            B(0,1.272,.211,.616,1.814,.112,ink)
            for(let j of both)B(j*.3,1.274,.24,.021,1.831,.093,pewter)
            B(0,.449,.211,.616,.169,.142,slate)
            f.painted(5,0,1.73,.272,.569,.784)
            f.painted(6,0,.947,.272,.569,.784)
            B(0,2.176,.226,.633,.045,.15,iron)
         }
         if(along&&x<0&&abs(z-3.751)<3.5){
            for(const s of both){
              B(s*.126,2.677,.201,.021,4.681,.056,0xe2e5dc)
              for(let t of both)R(s*.151,.057,t*.15,s*.151,.111,t*.15,.024,slate,6)
            }
            for(let y of [1.12,4.64])B(0,y,.184,.267,.015,.031,0x666e70)
         }
      })
      continue
    }
    if(lod)continue
    L(x,H,z,x,5.57,z,.062,iron,7)
    R(x,H,z,x,.69,z,.119,dark,7)
    B(x,5.56,z,.17,.112,1.15,iron)
    B(x,5.49,z,.133,.035,.99,m.glow)
    if(x===-51&&z>=-70.5){
       grasses(k,f,m,x,z,.522,.57,.617,0,true)
       B(x,1.821,z,.176,.23,.148,dark)
       B(x-.092,1.821,z,.032,.172,.107,pewter)
    }
   }
   // Pier 17's north edge descends in generous timber bleacher steps.
   for(let i=0;i<4;i++){
    let x=45+i*.79,y=H+(i+1)*.219
    for(let [z,d] of [[-26,22],[7,35],[40,21]]){
      B(x,y*.5,z,.789,y,d,0x85725e);B(x,y,z,.801,.067,d+.042,m.timber)
    }
   }
   if(lod)return
   const shadow=(x,z,w,d)=>k.plane(x,H+.011,z,w,d,m.ao,0,-PI*.5)
   for(let [x,z] of poles)shadow(x,z,.97,.97)
   // Drainage follows the pier grid. Do not float over the gangways
   // or cover the timber ships' walkways along Pier 16.
   phase(k,function apron(){
      const grate=(x,z,w,ry)=>{
         k.group(x,H,z,ry,()=>{
            const n=Math.ceil(w/1.56)
            for(let s of both)B(0,.003,.091*s,w,.011,.023,0x615e56)
            for(let j=0;j<n;j++){
               const x=((j+.5)/n-.5)*w
               f.painted(7,x,.007,.001,w/n-.008,.166,0,-PI*.5)
            }
         })
      }
      grate(-2.2,-52.3,119.5,0)
      grate(-31.319,.847,97.25,PI*.5)
      grate(31.183,4.173,97.25,PI*.5)
      for(let [x,z,d] of [[-48.12,-57.9,10.8],[-41.35,-44.13,22.635],[-37,-11.07,27.5],[-34.155,34.6,54.3]]){
         B(x,H+.001,z,.036,.008,d,0x5f5e5a)
         B(x-.126,H+.001,z,.193,.009,d,0xaba8a2)
      }
      for(let z of [-62,-49.812,-37.622,-25.438,-13.249,1.119,13.318,25.511,37.695,49.888]){
         const x=z<-24?-40:-34.293
         const w=z<-24?85:72
         B(x+w*.5,H+.001,z,w,.009,.028,0x666661)
      }
      for(let [x,z] of [[-44.383,-52.445],[-36.453,-52.445],[-31.516,-14.448],[-31.516,18.336],[31.4,22.55]]){
         R(x,H+.004,z,x,H+.011,z,.294,iron,16)
         R(x,H+.011,z,x,H+.015,z,.27,slate,16)
         for(let i=-3;i<=3;i++)B(x+i*.056,H+.017,z,.015,.004,.34-i*i*.016,iron)
      }
   },function promenadeSeats(){
    for(let [x,z,ry] of benches)k.group(x,0,z,ry,()=>{
      shadow(0,0,1.73,6.52)
      for(let t of both)B(0,.282,t*1.58,.6,.45,.146,iron)
      for(let j=0;j<6;j++)B((j-2.5)*.116,.537,0,.107,.081,4.07,j%2?wood:0xa46e45)
      for(let t of both)B(-.31,.772,1.58*t,.06,.51,.09,iron,0,0,.14)
      for(let j=0;j<3;j++)B(-.307-j*.016,.719+.125*j,0,.07,.108,4.07,0x9d6643,0,0,.14)
    })
   },function pierCafe(){
    for(let [x,z] of cafe){
      shadow(x,z,4.17,3.38)
      const shade=x>0?0xe1ad43:x< -78?0x295b75:0xe9e4cc
      const frame=x>0?0x394347:x< -78?iron:slate
      R(x,H,z,x,.118,z,.286,frame,8)
      R(x,H,z,x,.815,z,.063,frame,6)
      R(x,.8,z,x,.862,z,.695,x>0?white:oak,13)
      for(let s of both){
        const tone=x>0&&z%3?0xdba227:wood
        B(x+1.03*s,.506,z,.48,.072,.553,tone)
        B(x+1.27*s,.802,z,.054,.198,.537,tone,0,0,-s*.172)
        for(let t of both){
          for(let r of both)L(x+1.03*s+r*.186,.511,z+t*.188,x+1.03*s+r*.203,H,z+t*.226,.022,frame,4)
          L(x+s*1.231,.496,z+t*.203,x+s*1.297,.919,z+t*.203,.02,frame,4)
        }
      }
      if(!k.eco){
        // Narrow folded napkins, water and plates. Give the next table
        // some breathing room rather than cloning a full table service.
        let seed=abs(x+z)
        for(let t of both){
          if((seed+t+2)%5===0)continue
          B(x+.435*t,.866,z+.201*t,.17,.009,.068,cream,t*.127)
          R(x+.422*t,.863,z,x+.422*t,.88,z,.129,white,8)
          if((seed+t)%4){
            R(x+.267*t,.864,z-.196*t,x+.267*t,1.003,z-.196*t,.037,seed%2?0x927d66:0x647f87,6)
            R(x+.267*t,1,z-.196*t,x+.267*t,1.012,z-.196*t,.038,white,6)
          }
        }
        if(seed%3===1)B(x-.046,.962,z+.197,.156,.195,.037,green,.27,-.12)
      }
      L(x,.84,z,x,3.18,z,.041,slate,6)
      let peak=[x,3.19,z],point=t=>[x+1.89*cos(t),2.463,z+1.89*sin(t)]
      for(let i=0;i<8;i++){
        let a=point(i*PI/4),b=point((i+1)*PI/4)
        f.plane([peak,b,a],i%2||x>0?shade:white)
        L(...peak,...a,.021,slate)
        L(x,2.61,z,(x+a[0])*.5,2.814,(z+a[2])*.5,.016,slate)
        f.plane([a,b,[b[0],2.318,b[2]],[a[0],2.318,a[2]]],shade)
      }
      R(x,3.131,z,x,3.265,z,.071,iron,6)
    }
   },function deckTrees(){
    const random=k.rng(9055)
    for(let [x,z] of trees){
      shadow(x,z,5.48,5.48)
      B(x,.35,z,2.14,.59,2.14,0x928776)
      B(x,.67,z,1.95,.057,1.95,0x514639)
      L(x,.61,z,x,3.4,z,.128,rope,7)
      for(let j=0;j<4;j++){
        let u=x+cos(j*2.38)*1.07,v=z+sin(j*2.38)*1.07
        L(x,2,z,u,3.78+j*.41,v,.073,0x675645,5)
        for(let b=0;b<6;b++){
         let a=b*2.41+j,c=cos(a),s=sin(a),h=3.65+j*.41+random()*1.14
         L(u,3.78+j*.41,v,u+c*.957,h,v+s*.957,.031,rope)
         for(let n=0;n<6;n++){
          const l=.6+random()*.64,size=1.65+random()*.74
          k.plane(u+c*l,h+random()*.984,v+s*l,size,size,m.leaves,a+n*1.789,(random()-.5)*2.71,n*.83)
         }
        }
      }
    }
   })
 }
 function stalls(k,f,m,lod){
   if(lod===2)return
   const {box:B}=k,{label}=f
   for(let [i,[x,z,w,d,h]] of sheds.entries()){
     B(x,h/2,z,w,h,d,0xd7d2be)
     B(x,h,z,w+.62,.24,d+.61,0x304242)
     B(x,h+.15,z,w+.43,.089,d+.44,0x89928a)
     if(lod)continue
     for(let t of both){
       const y=t>0?0:PI
       B(x,1.84,z+(d*.5+.025)*t,w-.36,1.94,.071,m.glazing)
       B(x,.926,z+(d*.5+.178)*t,w-.22,.098,.41,wood)
       B(x,h-.42,z+(d*.5+.057)*t,w-.24,.61,.16,blue)
       label([4,5,15][i],x,h-.432,z+(d*.5+.15)*t,w*.88,.448,y)
       for(let j=1;j<w;j++)B(x+j-w*.5,1.84,z+(d*.5+.075)*t,.06,1.94,.045,cream)
       B(x+(w*.5+.05)*t,1.86,z,.124,1.82,d-.41,m.glazing)
       for(let j=0;j<d-.1;j++)B(x+(w*.5+.114)*t,1.86,z+j-d*.5,.04,1.82,.064,cream)
     }
   }
   if(lod)return
   for(let [x,z,i] of boards){
    B(x,1.233,z,2.79,.652,.11,blue)
    for(let t of both){
      label(i,x,1.244,z+t*.063,2.61,.24,t>0?0:PI)
      B(x+t*1.17,.544,z,.065,.99,.079,iron)
    }
   }
 }
 // Bed lengths are bounded by the shop returns and the existing light
 // posts. The signs and folded leaves sit behind the open pier passage.
 function grasses(k,f,m,x,z,w,d,h,kind=1,posts=false){
   const {box:B,plane:P}=k,{painted}=f
   const finish=kind?0x585d59:0x9d9a8e
   const y=posts?H:0
   P(x,y+.012,z,w*1.48,d*2.39,m.ao,0,-PI*.5)
   B(x,y+h*.5,z,w,h,d,finish)
   B(x,y+h-.009,z,w+.027,.034,d+.023,kind?pewter:zinc)
   B(x,y+h+.015,z,w-.039,.027,d-.031,0x42372e)
   B(x,y+.061,z,w+.004,.063,d+.009,kind?0x373e3e:0x76766d)
   const n=max(1,Math.round(w/(kind?.49:.568)))
   for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      for(let j=0;j<(k.eco?2:kind?3:5);j++){
         const a=j*2.397+i*.813
         const l=(kind?.46:.612)*(.94+cos(a+z)*.159)
         const v=(kind?.563:.841)*(1+.17*sin(a+z))
         painted(kind,u+cos(a)*d*.114,y+h+l*.407,z+sin(a)*d*.135,v,l,a,.36*sin(a+u),.197*cos(a+u),true)
      }
   }
 }
 // A line of recessed tables behind the zinc planters. Bentwood chair
 // rings and the crockery are real geometry and use the main solid batch.
 function tableForTwo(k,f,m,x,z,i){
   const {box:B,plane:P,rod:R}=k,{cable:L}=f
   const frame=i%3===0?white:i%5===0?0xc49037:0x262729
   P(x,.011,z,2.214,1.062,m.ao,0,-PI*.5)
   B(x,.033,z,.502,.056,.418,dark)
   L(x,.044,z,x,.719,z,.052,iron,6)
   B(x,.711,z,.812,.061,.576,iron)
   B(x,.751,z,.841,.039,.621,white)
   for(let s of both){
      const t=x+s*.624,skew=sin(i+2*s)*.038,a=z+skew
      B(t,.459,a,.426,.052,.403,i%3?0x725334:0xc29d66)
      for(let e of both){
         for(let q of both)L(t+e*.164,.453,a+q*.163,t+e*.216,.015,a+q*.187,.015,frame,4)
         L(t+s*.17,.451,a+e*.173,t+s*.217,.738,a+e*.171,.015,frame,5)
      }
      for(let j=0;j<6;j++){
         const pt=i=>[t+s*.217,.737+.153*sin(i*PI/6),a+.171*cos(i*PI/6)]
         L(...pt(j),...pt(j+1),.015,frame,5)
      }
      L(t+s*.198,.692,a-.168,t+s*.198,.692,a+.168,.014,frame,5)
      if(k.eco||(i+s)%6===0)continue
      const u=x+s*.242
      R(u,.771,z,u,.789,z,.129,0xe4d6bc,10)
      B(u,.779,z+s*.189,.165,.013,.046,cream,.112)
      L(u-.144*s,.772,z-.174*s,u-.144*s,.899,z-.174*s,.033,i%4===0?blue:0x819fa6,7)
   }
   if(i%4===2){
     R(x,.773,z+.082,x,.924,z+.082,.041,green,7)
     R(x,.924,z+.082,x,1.014,z+.082,.019,green,5)
     B(x,.861,z+.122,.049,.053,.004,cream)
   }
 }
 // The two entrances nearest the street have deep, closed dining
 // rooms. The return at Malibu Farm is one space viewed from both
 // sides of the corner. Smaller or distant shops use the same shelf
 // artwork in the cheaper opaque window shader.
 function shopWindow(k,f,m,x,y,z,w,h){
   const a=x-w*.5,b=x+w*.5,lo=y-h*.5,hi=y+h*.5
   const glass=k.shared.walkRetail?.glass||m.clearPane
   f.plane([[a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z]],white,glass,[-1,lo,1,lo,1,hi,-1,hi])
 }
 function counterRoom(k,f,m,left,right,h,theme){
   const {box:B,plane:P,rod:R}=k,{cable:L,plane}=f
   const edge=5.091,mid=(left+right)*.5,w=right-left,z=-edge
   const n=round(w/5.517),d=w/n
   const board=theme?0x594239:0x574132,post=theme?0x94673b:0xb4a38c
   const rib=theme?0x40291d:0x2e3632
   B(mid,h*.5,z-.049,w,h,.121,board)
   for(let i=0;i<n;i++){
     const x=left+d*(i+.5),a=x-d*.5+.107,b=x+d*.5-.107
     const u=.013+.333333*((i+theme)%3),v=u+.302
     plane([[a,.1,z+.031],[b,.1,z+.031],[b,h-.103,z+.031],[a,h-.103,z+.031]],
       white,m.backBar,[u,.507,v,.507,v,.994,u,.994])
     B(a-.041,h*.5,z+.113,.156,h-.011,.262,rib)
     B(b+.034,h*.5,z+.113,.141,h-.007,.254,rib)
     B(x,1.016,z+.219,d-.211,.092,.473,post)
     B(x,h-.168,z+.268,d-.206,.167,.499,rib)
     B(x,h-.251,z+.47,d-.439,.024,.05,m.glow)
     const pass=(i+theme)%3===1
     if(pass){
       B(x,.514,z+1.224,d-.373,1.026,.522,0x3d3b37)
       for(let j=-1;j<=1;j++){
         const u=x+j*d*.291
         P(u,.538,z+1.496,d*.269,.875,m.siding)
         B(u,.859,z+1.521,.257,.026,.039,brass)
       }
       B(x,1.078,z+1.289,d-.274,.106,.768,0xb0906f)
       B(x-.732,1.296,z+1.25,.654,.352,.381,0x747973)
       B(x-.724,1.339,z+1.461,.584,.134,.093,0x283036)
       for(let j=0;j<3;j++){
         const u=x-.928+j*.19
         B(u,1.55,z+1.337,.119,.144,.124,cream)
         B(u,1.417,z+1.497,.063,.027,.042,brass)
       }
       R(x+1.175,1.133,z+1.329,x+1.175,1.329,z+1.329,.112,0xb89871,8)
       for(let j=0;j<6;j++)P(x+1.175,1.481,z+1.329,.452,.475,m.leaves,j*1.528,j*.77)
     }else{
       B(x,.568,z+1.118,d-.346,1.127,.588,rib)
       P(x,.559,z+1.427,d-.427,1.016,m.siding)
       B(x,1.147,z+1.167,d-.153,.071,.826,post)
       B(x,1.188,z+1.177,d-.114,.037,.851,0xdbcbb1)
       B(x,.159,z+1.472,d-.304,.057,.104,brass)
       const count=max(3,Math.floor((d-.59)/.868))
       for(let j=0;j<count;j++){
         const u=x+(j+.5-count*.5)*(d-.779)/count
         const t=z+1.926+.067*sin(i+j*1.39),mat=theme===2?0x9b6c48:j%3?0xba882b:0xdfba6b
         P(u,.051,t,.764,.733,m.ao,0,-PI*.5)
         L(u,.042,t,u,.741,t,.033,slate,5)
         B(u,.059,t,.334,.033,.349,iron)
         B(u,.763,t,.451,.088,.42,mat)
         B(u,.981,t+.214,.415,.229,.069,mat,0,.094)
         for(let s of both)L(u+s*.165,.713,t+.121,u+s*.165,.983,t+.202,.017,iron)
         L(u-.157,.32,t+.139,u+.157,.32,t+.139,.016,pewter)
         if(j%2===0){
           B(u,1.217,z+1.351,.241,.014,.079,white,.229)
           L(u-.192,1.205,z+1.311,u-.192,1.341,z+1.311,.046,0x62959c,6)
         }
       }
     }
     for(let j=-1;j<=1;j++){
       const u=x+j*d*.28,t=z+1.72,y=h-(theme===2?1.639:.891)-.095*sin(i+j*1.27)
       L(u,h,t,u,y,t,.009,ink)
       L(u,y+.076,t,u,y-.126,t,.096,rib,8)
       R(u,y-.164,t,u,y-.124,t,.116,m.glow,8)
       if(j===0)k.night?.light(u,y-.221,t,0xffd3a4,.464,'store')
     }
   }
 }
 function restaurant(k,f,m,ful){
   const {box:B,plane:P}=k
   // Join two wings at their inside corner. The floors stop immediately
   // behind the recessed doors and never cover the public landing.
   const room=(x,z,w,d,h)=>{
     P(x,H+.023,z,w,d,m.timber,0,-PI*.5)
     B(x,h+H-.011,z,w,.106,d,0x443b2f)
   }
   if(ful){
     room(-25.034,9.05,5.151,24.284,3.824)
     k.group(-27.7,H,9.05,-PI*.5,()=>{
        counterRoom(k,f,m,-12.139,12.108,3.799,2)
        B(-5.299,1.849,-.832,4.108,3.711,1.638,0x393936)
        for(let i of [-11.791,-7.691,3.121,11.639]){
           const rnd=k.rng(51011+round(i*123))
           k.rod(i,.033,-.679,i,.411,-.679,.173,0x8c6d4e,8)
           f.cable(i,.401,-.679,i,1.453,-.679,.031,0x57482b,4)
           for(let j=0;j<11;j++){
             const a=2.387*j
             P(i+sin(a)*.163,.799+.086*j,-.679+cos(a)*.146,.557+rnd()*.316,.73,m.leaves,a,rnd()-.36,.318)
           }
        }
        k.group(0,.024,0,0,()=>{
           for(let i of [-10.712,-8.662,4.077,6.143,8.217,10.383])tableForTwo(k,f,m,i,-1.157,Math.round(i+13))
        })
     })
   }else{
     room(-25.316,-34.15,5.029,22.827,2.965)
     room(-12.541,-43.004,20.49,5.077,2.965)
     k.group(-27.9,H,-34.1,-PI*.5,()=>counterRoom(k,f,m,-6.416,11.37,2.968,0))
     k.group(-14.95,H,-45.6,PI,()=>counterRoom(k,f,m,-12.819,7.87,2.962,1))
     k.group(-24.974,H+.024,-42.397,.691,()=>tableForTwo(k,f,m,0,0,5))
   }
 }
 // Summer shade sits above the existing planter edge. The ribs stop
 // below the wooden fascia and clear the public face of the columns.
 function parasol(k,f,m,x,seed){
   k.group(x,0,-.086,.32*seed,()=>{
     const {plane,cable:L}=f,{rod:R}=k
     const h=2.794+.041*sin(seed*1.23),peak=[0,h,0]
     L(0,.373,0,0,h,0,.031,0xad7e49,7)
     R(0,h-.027,0,0,h+.062,0,.046,brass,8)
     const pt=j=>[1.297*cos(j*PI*.25),h-.419,1.297*sin(j*PI*.25)]
     for(let i=0;i<8;i++){
        const a=pt(i),b=pt(i+1),tone=i%3===0?0xddae6a:0xe5b873
        const mid=[(a[0]+b[0])*.5,a[1]-.032,(a[2]+b[2])*.5]
        plane([peak,b,mid],tone)
        plane([peak,mid,a],tone)
        for(let [u,v]of [[a,mid],[mid,b]])plane([u,v,[v[0],v[1]-.066,v[2]],[u[0],u[1]-.066,u[2]]],0xc48d50)
        L(...peak,...a,.013,0x876643,4)
        L(0,h-.512,0,a[0]*.541,h-.218,a[2]*.541,.012,0x85643d,4)
     }
   })
 }
 function farmFront(k,f,m,w,side){
   const {box:B,plane:P}=k,{painted}=f
   const edge=w*.5,windowEnd=edge-1.731,start=2.706
   const width=windowEnd-start
   if(k.eco)B(0,4.302,-1.742,w,8.682,.263,dark)
   else B(0,5.793,-1.742,w,5.709,.263,dark)
   B(0,3.943,-.144,w-.012,1.948,.581,m.siding)
   B(0,8.156,-.127,w-.009,1.027,.587,m.siding)
   B(0,6.274,-.195,w-.137,2.767,.132,m.glazing)
   B(0,4.981,.176,w,.094,.073,slate)
   for(let i=1;i<14;i++){
     const u=w*(i/14-.5)
     B(u,6.325,-.082,.051,2.575,.183,iron)
   }
   for(let j of both){
      const left=side===0?j<0:j>0,u=j*(edge-1.731*.5)
      B(u,1.52,-.802,1.73,3.05,1.848,m.siding)
      B(j*(start+1.395)*.5,1.518,-.159,start-1.396,3.04,.564,m.siding)
      const mid=(start+windowEnd)*.5*j
      if(k.eco)B(mid,1.537,-1.464,width,3,.101,m.glazing)
      else shopWindow(k,f,m,mid,1.534,-1.417,width,2.961)
      B(mid,.168,-1.361,width,.24,.117,iron)
      B(mid,2.951,-.543,width,.107,1.446,m.siding)
      for(let i of [start,windowEnd])B(i*j,1.502,-.663,.075,2.996,1.591,slate)
      for(let i=1;i<=4;i++)B((start+i*width/5)*j,1.562,-1.379,.044,2.77,.097,ink)
      const col=left?0x9c704f:0xc69a64
      B(u,1.543,.153,.874,1.072,.082,col)
      painted(left?0:1,u,1.543,.198,.806,1.004)
      for(let h of [1.012,2.077])B(u,h,.212,.864,.024,.037,col)
      if(k.eco)B(j*.684,1.517,-.093,1.332,2.953,.157,m.glazing)
      else shopWindow(k,f,m,j*.684,1.517,-.019,1.332,2.939)
      B(j*1.355,1.513,.017,.093,2.975,.229,dark)
      B(j*.037,1.523,.011,.063,2.963,.134,iron)
      B(j*.191,1.39,.18,.034,.744,.051,zinc)
      for(let y of [1.098,1.675])B(j*.192,y,.087,.043,.037,.221,pewter)
      B(j*.68,.147,.032,1.284,.173,.091,slate)
      B(j*.68,2.901,.031,1.287,.133,.123,iron)
      if(!k.eco){
         B(j*.69,1.59,.021,.382,.558,.065,rope)
         painted(left?0:1,j*.69,1.59,.058,.343,.504)
      }
      const n=round(width/2.353),d=width/n
      for(let i=0;i<n;i++){
         const x=j*(start+d*(i+.5))
         tableForTwo(k,f,m,x,-.859,i+(j+1)*2+side)
         grasses(k,f,m,x,-.09,d-.048,.323,.363,1)
         if(side===7&&i!==1)parasol(k,f,m,x,i+j*5)
         B(x,2.891,-.659,.132,.02,.13,iron)
         B(x,2.876,-.658,.101,.014,.104,m.glow)
      }
   }
   f.label(12,0,3.91,.158,4.531,.591)
   B(0,2.962,.184,2.931,.129,.277,slate)
   k.night?.shop(0,2.574,.448,w-.859,0xffd89c,.628)
 }
 function deckFront(k,f,m,w,river,open){
   const {box:B}=k,{painted}=f
   // The lower volume sits back from the line of ribs. Glazed sections
   // alternate with cedar cheeks and narrow folded metal returns.
   if(open)B(0,6.251,-.513,w,4.854,.211,dark)
   else B(0,4.351,-.513,w,8.643,.211,dark)
   B(0,6.612,-.081,w,4.181,.24,river?0x535652:m.siding)
   B(0,4.247,.056,w,.813,.161,river?0x343e3e:0x4f3b32)
   B(0,4.735,.139,w,.121,.261,iron)
   B(0,3.833,.134,w,.104,.289,iron)
   if(open){
      const extent=w*.5-1.531
      for(let s of both)shopWindow(k,f,m,s*(1.472+extent*.5),2.036,-.037,extent,3.685)
      B(0,3.447,-.042,3.024,.801,.223,dark)
   }else B(0,2.024,-.091,w-.051,3.682,.112,m.glazing)
   B(0,.162,.031,w,.224,.226,0x4f5250)
   const n=max(3,round(w/4.98)),d=w/n
   for(let i=0;i<n;i++){
      const x=(i+.5)*d-w*.5
      B(x,6.521,.042,d*.624,1.863,.186,0x372b24)
      B(x,6.533,.143,d*.593,1.655,.054,m.glazing)
      B(x,6.534,.183,.058,1.664,.061,iron)
      B(x,5.632,.127,d*.631,.096,.238,0x94765c)
      const u=x-d*.5
      B(u,1.959,.027,.126,3.854,.198,dark)
      if(i>0)B(u,1.965,.109,.453,3.688,.171,river?slate:m.siding)
      for(let j of both){
         const v=x+j*d/6
         if(abs(v)>1.497)B(v,2.069,.017,.048,3.542,.178,iron)
      }
   }
   B(0,3.041,.04,w,.062,.214,iron)
   if(!open)B(0,1.565,.092,2.97,2.997,.143,ink)
   else B(0,1.565,.179,.071,2.985,.164,ink)
   for(let s of both){
      if(open)shopWindow(k,f,m,s*.712,1.566,.239,1.339,2.762)
      else B(s*.712,1.566,.191,1.339,2.762,.096,m.glazing)
      B(s*.158,1.378,.354,.04,1.091,.053,brass)
      for(let y of [.948,1.798]) B(s*.158,y,.294,.043,.054,.153,brass)
      B(s*.747,.216,.236,1.321,.182,.099,pewter)
      B(s*1.426,1.548,.182,.103,3.004,.158,slate)
      B(s*1.885,1.95,.126,.765,3.989,.235,m.siding)
      const u=s*1.884
      B(u,1.581,.247,.649,.862,.043,brass)
      painted(4,u,1.583,.274,.596,.806)
   }
   f.label(river?13:11,0,4.212,.149,4.207,.514)
   k.night?.shop(0,2.45,.291,w,0xffdea1,.61)
 }
 function pavilion(k,f,m,lod){
  const {box:B}=k,{label,local,poly}=f
  const rim=[[-29.6,-47.35],[29.9,-47.35],[30,55.4],[5.5,55.4],[5.5,50.8],[-6.3,50.8],[-6.3,55.4],[-29.5,55.5]]
  poly(rim,21.08,0x747572)
  poly(rim,8.75,0x816449,lod===2?m.flat:m.slats)
  const faces=(p,fn)=>p.forEach((a,i)=>local(wrap(p,i),a,w=>fn(w,i)))
  for(let [id,p] of pods.entries())phase(k,function pavilionPod(){
    poly(p,8.72,slate)
    faces(p,(w,i)=>{
     if(!lod){
       if(id===0&&(i===7||i===0)){
          k.group(0,H,0,0,()=>farmFront(k,f,m,w,i))
          return
       }
       if(id===2&&i===5||id===4&&i===5||id===1&&i===1||id===3&&i===3){
          deckFront(k,f,m,w,id===1||id===3,id===2&&!k.eco)
          return
       }
     }
     const n=max(2,round(w/1.68))
     B(0,4.341,-.12,w,8.65,.23,lod===2?0x2c3232:dark)
     if(lod===2)return
     B(0,2.17,.006,w-.21,3.81,.079,m.glazing)
     B(0,6.259,.012,w-.18,2.69,.082,m.glazing)
     B(0,4.45,.05,w,.73,.18,id%2?0x403d37:0x4d4139)
     B(0,8.182,.05,w,.99,.176,id%2?0x635348:iron)
     if(lod)return
     for(let j=0;j<n;j++){
       let u=j*w/n-w/2
       B(u,4.401,.091,.079,8.63,.185,dark)
       if(j%3===0){
        B(u,4.401,.12,.188,8.63,.303,0x61574c)
        B(u,8.24,.312,.041,.38,.047,m.glow)
       }
     }
     for(let h of [2.95,4.05,4.83,7.59])B(0,h,.094,w,.061,.16,iron)
     if(w>10){
       B(0,1.63,.111,3.01,2.76,.17,dark)
       for(let s of both){
         B(.736*s,1.637,.21,1.352,2.59,.04,m.glazing)
         B(.156*s,1.34,.297,.051,.89,.065,brass)
         B(.737*s,.462,.247,1.368,.2,.034,iron)
         B(.737*s,2.768,.248,1.34,.071,.061,slate)
         B(1.294*s,2.794,.278,.214,.078,.082,pewter)
       }
       const name=[12,9,11,8,11,13][id]
       label(name,0,4.45,.155,5.5,.559)
       B(0,.208,.112,w-.086,.288,.227,iron)
       if(w>15&&!(id===2&&i===5)){
        const u=w*.266
        B(u,1.675,.213,.784,1.143,.091,brass)
        B(u,1.675,.264,.73,1.085,.022,0x282827)
        label(name,u,2.012,.283,.593,.081)
        for(let j=0;j<9;j++)B(u,1.869-j*.069,.281,j%3===0?.372:.556,.013,.009,j%3===0?brass:white)
        B(-u,3.46,.581,1.531,.627,.116,green)
        label(name,-u,3.456,.651,1.351,.179)
        for(const s of both){
         B(-u+s*.568,4.09,.572,.032,.635,.031,brass)
         B(-u+s*.568,4.409,.348,.053,.052,.578,iron)
        }
       }
     }
    })
  })
  if(!lod&&!k.eco)phase(k,function restaurantCorner(){restaurant(k,f,m,false)},function restaurantLobby(){restaurant(k,f,m,true)})
  // Outboard side elevations have 17 bays, the landward end has 10.
  phase(k,function channelWalls(){faces(rim,(w,i)=>{
   B(0,14.881,-.15,w,12.39,.294,lod===2?0x95afb2:m.glazing)
   B(0,8.739,.02,w,.205,.425,slate)
   B(0,21.051,.04,w,.218,.402,slate)
   if(lod===2)return
   const n=i===0?10:i===1||i===7?17:max(1,round(w/6))
   B(0,14.892,.18,w,.102,.486,pewter)
   const C=k.section||((x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m)),L=f.cable
   if(!lod){
      for(let y of [9.422,14.415,15.619,20.202]){
         B(0,y,.098,w,.098,.269,y<13||y>17?pewter:0x6c6960)
      }
      B(0,8.874,.322,w,.063,.223,zinc)
      B(0,21.029,.212,w,.092,.412,zinc)
   }
   for(let j=0;j<n;j++){
     const u=(j+.5)*w/n-w/2,v=w/n
     if(!lod){
       // The sill, header and transom panels sit behind the projecting
       // channels. Leave the full-height dark vision lites between them.
       for(let [y,h]of [[9.108,.528],[14.627,.381],[15.289,.548],[20.613,.728]]){
          C(u,y,.064,v*.483,h,.108,m.channel,16)
       }
       B(u,14.937,.085,v*.482,.149,.109,iron)
       const stud=u+.5*v
       C(stud,14.91,.212,.166,12.184,.32,pewter,19)
       L(stud,20.871,.438,stud,22.476,.435,.064,slate,4)
       L(stud,21.06,-.491,stud,22.456,.43,.039,iron,4)
       L(stud,21.077,.383,u,22.447,.43,.012,pewter)
       L(u,22.448,.427,stud-v,21.091,.39,.012,pewter)
       if(j%3===1)B(u,22.286,.417,.215,.183,.193,iron,.32,.323)
     }
     for(let s of both){
       let x=u+s*v*.362
       B(x,14.89,.248,v*.245,12.18,.541,m.channel)
       if(!lod){
         C(x,14.91,.536,v*.247,.071,.085,slate,28)
         C(x+s*v*.118,14.91,.538,.046,12.13,.075,zinc,19)
         C(x-s*(v*.1225-.023),14.91,.532,.034,12.081,.057,0x8fa5a3,19)
         C(x,21.014,.37,v*.245,.069,.331,pewter,28)
       }
     }
     if(!lod){
      B(u,12.014,.102,.046,4.998,.162,slate)
      B(u,17.915,.102,.046,4.625,.162,slate)
      if((i===7||i===1)&&j>4&&j<=12){
       B(u,8.315,.159,v-.04,.111,.318,pewter)
       B(u,7.201,.106,v-.12,2.13,.11,m.glazing)
       for(let x of [-.33,0,.33])B(u+v*x,7.201,.166,.059,2.123,.141,zinc)
       B(u,6.162,.169,v-.12,.081,.23,zinc)
      }
     }
   }
   B(0,22.447,.431,w,.102,.102,iron)
   B(0,21.618,-.265,w,.894,.105,lod?slate:m.glazing)
   if((i===0||i===7)&&!lod){
     B(0,7.73,.36,11.2,1.7,.34,0x213032)
     label(8,0,7.71,.555,9.91,1.486)
   }
  })})
  phase(k,function serviceRoof(){
   B(-1,22.53,-35,22,3.32,20,slate)
   B(-1,24.24,-35,22.4,.28,20.38,0xc4bfb3)
   for(let s of both)B(s*21.46,22.54,-30,11.91,3.19,26,0x7f8483)
   B(0,21.17,21,53,.226,56,0x63676a)
   if(lod)return
   for(let s of both)for(let i=0;i<6;i++){
    let x=s*21.9,z=-39.65+i*4.12
    B(x,24.38,z,7.23,1.14,3.41,zinc)
    for(let j of both)k.rod(x+j*1.81,24.96,z,x+j*1.81,25.01,z,1.32,dark,9)
   }
   for(let [x,z] of [[-19,-15],[6,-15],[2,19.73],[3,47],[-5,-5]]){
    for(let i=-5;i<=5;i++)B(x+i*1.75,8.723,z,.988,.113,.103,m.glow)
   }
  })
 }
 // Replica of the Tin Building's food-market period, 2022–25. In the
 // building's own frame, U runs from the bakery toward the grocers.
 const tinYaw=-.0686,tinH=.792
 // Northern ends of the side steps run past the edge of the two piers.
 // Continue the stonework to the sloped street landing in these gaps.
 const sideEnd=s=>s<0?-17.98:-19.18
 const tinPoint=(x,z)=>[(x-3.18)*cos(tinYaw)-(z+86.43)*sin(tinYaw),(x-3.18)*sin(tinYaw)+(z+86.43)*cos(tinYaw)]
 function tinFloor(u,v){
   const d=abs(v)
   if(abs(u)>32.04&&abs(u)<=32.91&&v>=-22.75&&v<=sideEnd(u))return .024
   if(abs(u)>32.04||v>19.922||v< -24.78)return
   if(v< -21.962)return H-max(0,min(1,(-v-22.753)/2.024))*.211
   const i=v<0?21.62:19.58
   return tinH-min(4,max(Math.floor(max(0,abs(u)-30.28)/.352),Math.floor(max(0,d-(i-1.368))/.342)))*.148
 }
 function tinSolid(u,v){
   const a=abs(u),d=abs(v)
   if(a>32.12||v< -21.78||v>19.67)return false
   if(d>16.074){
     if(v<0&&d<18.698&&a>6.089&&a<29.823) return [8.536,12.804,17.072,21.34,25.608].some(x=>abs(a-x)<.957)
     return d>=19.968&&abs(a-4.792)<.096
   }
   if(d>=15.114)return a>1.49
   if(a>12.389||abs(a-10.847)<.211&&abs(d-12.57)<.211)return true
   if(abs(a-7.088)<4.216&&d<2.467)return true
   if(abs(a-7.056)<4.496&&abs(d-8.636)<2.644)return true
   return false
 }
 function tinMaterials(k,m){
   if(m.tin)return m.tin
   const {T}=k,r=k.rng(1907)
   const labels=['T. CAFE','T. BRASSERIE','FULTON FISH CO.','BAKERY','SEAFOOD','VEGETABLES','FRUIT','CHEESE','PASTA','CHARCUTERIE','FLOWERS','PATISSERIE','MERCANTILE','SHIKKU','T I N    B U I L D I N G','96  SOUTH  STREET','W I N E','FRESH BREAD','CREAMS & SOUPS','EAST RIVER   →','PIER 17','FULTON STREET','T.','RAW BAR','COFFEE','ESPRESSO','TEA','PASTRIES','THE MARKET','OPEN','7.50','4.95']
   const art=new T.MeshBasicMaterial({map:k.tex(1024,1024,c=>{
     labels.forEach((l,i)=>{
       c.save()
       c.translate(i%2*512+256,Math.floor(i/2)*64+32)
       c.font='bold 58px Georgia';c.textAlign='center';c.textBaseline='middle'
       c.fillStyle=i>=2&&i<12||i>=24?'#281b13':'#ffdfad'
       c.scale(489/c.measureText(l).width,.966)
       c.fillText(l,0,1);c.restore()
     })
   }),side:T.DoubleSide,alphaTest:.38})
   art.userData.noShadow=true
   const panes=new T.MeshStandardMaterial({color:0x8ea4a9,roughness:.124,metalness:.311,side:T.DoubleSide,transparent:true,opacity:.121,depthWrite:false})
   panes.userData.noShadow=true
   const tile=new T.MeshStandardMaterial({map:k.tex(512,512,c=>{
     c.fillStyle='#645143';c.fillRect(0,0,512,512)
     for(let i=0;i<6;i++)for(let j=0;j<6;j++){
       let q=r()*12|0
       c.fillStyle='rgb('+(146+q)+','+(114+q)+','+(86+q)+')'
       c.fillRect(i*85.333+.6,j*85.333+.6,84.385,84.385)
     }
     for(let j=0;j<3600;j++){
       c.fillStyle=r()>.5?'#fadcb533':'#55372c37'
       c.fillRect(r()*512,r()*512,r()*1.7,r()*1.2)
     }
   }),roughness:.326,metalness:.093})
   // The pier is very dark under roofs. Approximate warm light spilling
   // from the cases and a soft reflection of the lightboxes on the tiles.
   tile.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 tinP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       tinP=(modelMatrix*vec4(position,1.)).xyz;`)
     s.fragmentShader='varying vec3 tinP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 rel=tinP.xz-vec2(923.25,1581.8272);
       vec3 v=normalize(tinP-cameraPosition);
       mat2 rot=mat2(.3619,.9322,-.9322,.3619);
       vec2 uvTile=rot*rel;
       vec2 p=abs(uvTile);
       float d=min(p.y,abs(p.y-8.636));
       float edge=max(abs(p.x-7.05)-4.,d-2.31);
       float ambient=smoothstep(-.06,1.22,edge);
       float daylight=smoothstep(9.,16.,p.y);
       vec2 rays=rot*v.xz/max(.1,-v.y);
       vec2 high=abs(uvTile+3.03*rays);
       vec2 low=abs(uvTile+1.25*rays);
       float l=min(high.y,abs(high.y-8.636));
       float strip=1.-smoothstep(.24,1.19,abs(max(abs(high.x-7.)-4.,l-2.25)));
       float bounce=1.-smoothstep(0.,2.47,max(abs(low.x-7.)-4.,min(low.y,abs(low.y-8.636))-2.32));
       vec3 litAmber=vec3(1.,.648,.312);
       float bloom=(strip*.073+bounce*.024)*(.429+pow(1.-abs(v.y),2.));
       outgoingLight=(outgoingLight+litAmber*bloom+diffuseColor.rgb*litAmber*(.162+.247*daylight))*(.35+.65*ambient);
       #include <opaque_fragment>`)
   }
   tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping
   tile.map.repeat.set(.31,.31)
   const backdrop=new T.MeshBasicMaterial({color:0xd3c0ae,map:k.tex(768,512,c=>{
     c.fillStyle='#362217';c.fillRect(0,0,768,512)
     const colors=['#956935','#ceb184','#55362b','#7f3e28','#5a5536','#b8b06f']
     for(let j=0;j<6;j++){
        const y=(j+1)*85
        const g=c.createLinearGradient(0,y-85,0,y)
        g.addColorStop(0,'#ffaa6c');g.addColorStop(.23,'#a0774a');g.addColorStop(1,'#39261a')
        c.fillStyle=g;c.fillRect(0,y-85,768,84)
        for(let i=0;i<38;i++){
           const h=(j%2?27:34)+(i%5)*2,x=i*20+1
           c.fillStyle='#130d0a67';c.fillRect(x-3,y-h-7,21,h-4)
           c.fillStyle=colors[Math.floor((i+j)/6)%6];c.fillRect(x,y-h-7,17,h-6)
           c.fillRect(x+5,y-h-19,7,17)
           c.fillStyle='#fff3d388';c.fillRect(x+1,y-h+5,15,12)
           c.fillStyle='#2d261f';c.fillRect(x+4,y-h+9,9,3)
        }
        c.fillStyle='#553421';c.fillRect(0,y-12,768,10)
        c.fillStyle='#ffdfa8';c.fillRect(0,y-4,768,4)
     }
     for(let i=0;i<=4;i++){c.fillStyle='#38261a';c.fillRect(i*191,0,7,512)}
   })})
   const marble=new T.MeshStandardMaterial({map:k.tex(384,256,c=>{
     c.fillStyle='#d8c5ae';c.fillRect(0,0,384,256)
     for(let i=0;i<100;i++){
       let x=r()*538-44,y=r()*384-134
       c.beginPath();c.moveTo(x,y)
       for(let j=0;j<16;j++)c.lineTo(x+=r()*29-24,y+=r()*23-4)
       c.strokeStyle=i%4?'#65453239':'#fff4eac7';c.lineWidth=r()*3.63+.3;c.stroke()
     }
   }),roughness:.337})
   marble.map.wrapS=marble.map.wrapT=T.RepeatWrapping
   marble.map.repeat.set(.573,.89)
   return m.tin={art,panes,tile,backdrop,marble}
 }
 function tinArt(k,m){
   const {art}=tinMaterials(k,m)
   const T=k.T,plane=new T.PlaneGeometry(),uv=plane.attributes.uv,M=new T.Matrix4()
   return (j,x,y,z,w,h,angle=0)=>{
      for(let i=0;i<4;i++)uv.setXY(i,j%2*.5+(i%2?.499:.001),1-(Math.floor(j/2)+(i>1?.98:.02))/16)
      k.add(plane,art,M.makeRotationY(angle).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
 }
 function marketHall(k,f,m,lod){
   const {box:B,plane:P,group:G,rod:R,T}=k,{panes,tile,backdrop,marble}=tinMaterials(k,m)
   const title=tinArt(k,m),fine=!lod&&!k.eco
   const cedar=0x76482b,coal=0x201e1d,warm=0xffe8c2,biscuit=0xc48641,stone=0xe6d7b2
   const r=k.rng(706),ball=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
   const round=(x,y,z,a,b,c,color)=>k.add(ball,color,M.makeScale(a,b,c).setPosition(x,y,z))
   const awning=(x,y,z,w,h,type)=>{
     B(x,y,z,w,h,.18,brass)
     B(x,y,z+.091,w-.09,h-.08,.05,m.glow)
     title(type,x,y,z+.12,min(w*.871,h*(type>4?4.7:5.13)),h*.6)
   }
   const shadow=(x,z,w,d)=>{if(!lod)P(x,tinH+.022,z,w,d,m.ao,0,-PI*.5)}
   const garden=fine&&window.Downtown?.gardenAssets(k)
   // Kept clear through to the opposite door, also between the cases.
   B(0,tinH-.452,0,64.066,.904,31.669,slate)
   P(0,tinH+.006,0,25.852,31.664,tile,0,-PI/2)
   B(0,5.883,0,25.96,.328,31.653,cream)
   // Fit the plinth back to the lower esplanade. The street is .19
   // below sea-level grade here, and the pier uses its own +.052 deck.
   B(0,H-.201,-22.355,64.079,.414,.803,stone)
   B(0,H-.251,-23.756,64.084,.301,2.053,stone,0,-.10386)
   if(!lod)for(let i=-14;i<=14;i++){
      B(i*2.199,H-.098,-23.75,.019,.014,2.006,pewter,0,-.10386)
      B(i*2.199,H+.011,-22.361,.018,.007,.778,pewter)
   }
   for(let s of both){
     const landing=sideEnd(s)+22.75
     B(32.475*s,-.106,-22.75+landing/2,.87,.26,landing,slate)
     B(s*22.31,3.164,0,18.932,5.055,31.618,m.glazing)
     if(s<0)B(0,tinH-.505,-18.02,60.572,1,4.472,pewter)
     else B(0,tinH-.5,17.031,60.562,.996,2.371,pewter)
     B(0,tinH-.116,s*15.833,3.384,.264,.343,brass)
     B(0,tinH+.009,s*14.84,3.192,.022,1.465,coal)
     title(s<0?21:20,0,4.79,15.353*s,3.63,.461,s>0?PI:0)
     B(0,4.79,15.51*s,4.036,.792,.286,green)
     for(let t of both){
       for(let y of [.938,3.982])B(1.631*s,y,15.042*t,.104,.186,1.657,green)
       P(1.574*s,2.469,15.062*t,1.399,2.978,panes,PI/2)
       B(1.53*s,2.188,14.654*t,.036,.837,.073,brass)
     }
     for(let j=0;j<5;j++){
       const a=s<0?20.252:18.212,z=(a+(j+.5)*.342)*s,y=tinH-j*.148
       B(0,y-.462,z,60.564,.924,.342,0xb8ac98)
       B(0,y-.025,z+s*.178,60.562,.047,.022,slate)
       for(let t of both){
         let x=30.279+j*.352
         if(s<0)B(t*(x+.175),y-.478,-1,.352,.956,39.03+j*.68,slate)
       }
     }
     // Gridded, green transoms wrap the open central span.
     G(0,0,15.816*s,s<0?PI:0,()=>{
       for(let i of both){
          P(i*7.474,3.24,.124,11.486,4.924,panes)
          B(i*7.448,.971,.109,11.454,.288,.133,green)
          B(i*7.456,2.36,.151,11.556,.094,.163,green)
          B(i*7.452,4.132,.152,11.49,.095,.141,green)
          B(i*1.679,2.84,.152,.179,4.072,.289,green)
          if(!lod)for(let j=0;j<8;j++)B(i*(1.739+j*1.411),3.203,.146,.081,4.931,.093,green)
       }
       B(0,4.206,.123,3.22,.31,.382,green)
       B(0,5.292,.072,3.44,.824,.274,green)
       title(14,0,5.226,.214,3.236,.219)
     })
     G(12.791*s,0,0,-s*PI/2,()=>{
        B(0,3.136,-.143,31.655,4.777,.292,coal)
        for(let i=-2;i<=2;i++){
           const x=i*6.227
           B(x,1.376,.177,6.075,1.172,.522,wood)
           if(!lod)P(x,2.971,.093,6.044,2.182,backdrop)
           B(x,2.059,.304,6.149,.142,.751,stone)
           B(x-3.036,3.166,.243,.162,4.708,.557,coal)
           awning(x,4.548,.311,5.944,.748,abs(i)%2?s>0?8:7:s>0?9:11)
        }
     })
   }
   for(let x of [-4.792,4.792]){
      R(x,.632,-20.349,x,1.789,-20.349,.044,iron,5)
      R(x,.112,-21.579,x,1.201,-21.579,.044,iron,5)
      R(x,1.83,-20.313,x,1.246,-21.628,.041,iron,6)
   }
   for(let t of both)for(let i of [8.536,12.804,17.072,21.34,25.608]){
      const x=t*i
      B(x,1.122,-17.716,.131,.733,.117,green)
      R(x,1.531,-17.716,x,1.596,-17.716,.453,warm,11)
      if(!lod)for(let s of both){
        const u=x+s*.699
        B(u,1.276,-17.717,.414,.082,.414,green)
        B(u+s*.159,1.507,-17.717,.057,.449,.422,green)
        for(let j of both)f.cable(u-s*.124,1.253,-17.711+j*.156,u+s*.144,.791,-17.702+j*.157,.027,iron)
      }
   }
   if(!lod){
     for(let j=-3;j<=3;j++){
       const z=j*4.19
       B(0,5.388,z,25.683,.559,.316,iron)
       B(0,5.116,z,25.668,.082,.444,coal)
       B(0,5.793,z+1.047,25.816,.181,.149,cream)
       for(let t of both){
         const x=t*10.847
         if(abs(j)!==3)continue
         R(x,tinH,z,x,5.413,z,.122,ink,8)
         for(let y of [1.081,4.874])B(x,y,z,.434,.441,.438,iron)
       }
     }
     for(let t of both){
       const x=t*2.334
       B(x,5.181,0,.087,.174,30.838,slate)
       R(x+.129,5.496,-15.39,x+.129,5.496,15.39,.143,0x9a381f,8)
       for(let i=-6;i<=6;i++){
          B(x,5.023,i*2.417,.252,.137,.184,cream)
          B(x,4.939,i*2.417,.197,.041,.166,m.glow)
       }
     }
   }
   const fish=(w,z)=>{
      const narrow=w<5
      B(0,2.83,z-.237,narrow?3.826:5.473,.622,.081,green)
      title(23,0,2.833,z-.188,2.439,.333)
      for(let s of both){
         R(s*(narrow?1.887:2.698),2.177,z-.213,s*(narrow?1.887:2.698),3.472,z-.213,.035,brass,5)
         if(!lod)for(let j=0;j<(narrow?1:4);j++){
            B(s*(1.633+j*.214),2.819,z-.181,.09,.299,.055,brass)
         }
      }
      B(0,1.313,z,w,1.048,1.364,stone)
      B(0,1.861,z,w+.116,.084,1.394,m.glow)
      B(0,1.416,z+.684,w+.094,.068,.063,brass)
      B(0,2.378,z+.271,w,.064,.801,brass)
      P(0,2.093,z+.672,w,.521,panes)
      P(0,1.281,z+.689,w-.095,.782,marble)
      B(0,.945,z+.702,w,.136,.109,brass)
      if(lod)return
      const bins=narrow?2:3
      for(let i=-bins;i<=bins;i++){
         const x=i*(narrow?.991:1.055)
         B(x,2.093,z+.698,.021,.535,.041,brass)
         if(i===bins)continue
         B(x+.501,1.912,z,narrow?.952:1.01,.043,1.086,0x78858a)
         for(let j=0;j<(fine?6:3);j++){
            const u=x+.109+j*(fine?.159:.316),c=i%2===0?0xb5978a:0x888f92
            round(u,1.997,z,.096,.088,.416,c)
            if(fine){
               round(u,2.005,z+.191,.081,.066,.227,0xe9d2af)
               round(u,2.015,z-.412,.117,.066,.137,0x4f595b)
               round(u+.061,2.044,z+.231,.019,.023,.029,ink)
            }
         }
         B(x+.553,2.042,z+.529,.298,.16,.047,white,0,-.094)
         title(i%2===0?30:31,x+.553,2.052,z+.561,.209,.083)
      }
   }
   const fruit=(w,z,id)=>{
      B(0,1.347,z,w,1.186,1.303,oak)
      B(0,1.822,z+.532,w+.073,.212,.204,wood)
      B(0,2.028,z-.196,w,.084,1.364,cedar,0,.371)
      if(lod)return
      for(let i=-3;i<=3;i++){
         const x=i*1.088
         B(x,2.138,z-.119,.079,.243,1.396,oak,0,.362)
         if(i===3)continue
         const c=[0xcf452b,0xa9a63b,0xeda34c,0xe6c646,0x647a24,0x9c342d][(i+3+id)%6]
         for(let j=0;j<(fine?15:5);j++){
             const u=x+.132+j%5*.201,v=z+.287-Math.floor(j/5)*.287
             round(u,2.067+Math.floor(j/5)*.107+r()*.056,v,.137,.141,.149,c)
         }
         B(x+.31,1.956,z+.58,.244,.227,.044,coal)
         P(x+.31,1.971,z+.61,.188,.079,warm)
         for(let j=0;j<3;j++)B(x+.526,.993+.221*j,z+.647,1.031,.181,.126,wood)
      }
   }
   // Three pairs of market islands frame the through route. Avoid hidden
   // gaps beside the refrigerated cases and allow east–west crossings.
   for(let t of both)for(let j=-1;j<=1;j++){
     const z=8.636*j,x=t*(j?7.056:7.088)
     const kind=t<0?j<0?3:j?7:4:j<0?10:j?5:6
     phase(k,function marketStand(){
       G(x,0,z,t<0?PI/2:-PI/2,()=>{
         shadow(0,0,5.821,9.412)
         const vx=j?2.294:2.026,vz=j?4.025:3.718
         B(0,1.337,0,vx*2,1.127,vz*2,wood)
         B(0,1.92,0,vx*2+.082,.077,vz*2+.083,brass)
         G(0,0,vz-.574,0,()=>{
           if(kind===4)fish(vx*2,0)
           else fixture(vx*2,kind)
         })
         for(let s of both)G(s*(vx-.645),0,0,s*PI/2,()=>{
            if(!j&&t<0&&s===1)fish(6.492,0)
            else if(t>0&&j>=0)fruit(6.592,0,j+(s>0?2:0))
            else fixture(6.096,kind)
         })
         for(let s of both){
            B(s*(vx-.092),3.286,vz-.136,.087,3.662,.097,iron)
            B(s*(vx-.092),3.286,-vz+.136,.087,3.662,.097,iron)
         }
         awning(0,3.979,vz-.049,vx*1.984,.868,kind)
         for(let s of both)G(vx*s,0,0,s*PI/2,()=>awning(0,3.98,0,2*vz,.877,kind===4?2:kind))
         B(0,4.453,0,2*vx+.115,.132,2*vz+.21,coal)
         if(!lod){
             B(0,1.108,0,vx*2+.164,.241,vz*2+.132,0x633d25)
             for(let s of both){
                B(s*vx,1.788,.02,.174,.047,2*vz,brass)
                B(0,3.54,vz*s,vx*2+.117,.071,.351,brass)
                B(s*vx,3.491,0,.242,.049,2*vz-.071,brass)
             }
             for(let i=-1;i<=1;i++){
               const z=i*2.11
               f.cable(0,3.975,z,0,3.178,z,.024,iron)
               round(0,3.021,z,.235,.236,.235,m.glow)
             }
             for(let q=0;q<5;q++){
               const u=(q-2)*.69
               B(u,3.467,vz-.118,.427,.056,.225,m.glow)
             }
         }
       })
     })
   }
   function fixture(w,kind){
      B(0,1.402,0,w,1.223,1.426,cedar)
      B(0,1.875,0,w+.081,.084,1.611,stone)
      B(0,2.57,-.473,w-.023,1.571,.174,iron)
      if(kind!==10&&kind!==4)P(0,2.591,-.374,w-.139,1.401,backdrop)
      if(kind===3||kind===11||kind===4)P(0,1.352,.72,w-.093,.85,marble)
      if(!lod){
         B(0,.925,.737,w,.162,.102,brass)
         B(0,1.799,.733,w,.063,.099,brass)
         if(kind===4||kind===10){
            B(0,2.68,-.37,w-.104,.86,.042,kind===4?green:0x4a3429)
            title(kind===4?23:14,0,2.673,-.34,w*.706,.32)
         }
         for(let i=-1;i<=1;i++){
           const x=i*w*.312
           B(x,1.369,.744,w*.28,.504,.033,kind===4||kind===3?marble:wood)
           B(x,1.615,.771,w*.283,.045,.023,brass)
           B(x,1.108,.771,w*.283,.045,.023,brass)
         }
      }
      B(0,2.498,.352,w,.05,.682,brass)
      P(0,2.217,.692,w-.041,.602,panes)
      if(lod)return
      for(let j=0;j<min(11,w*1.514);j++){
         const x=-w*.418+j*.619
         const h=kind===10?.367:.139+r()*.209
         if(fine&&(kind===3||kind===7)){
            R(x,1.904,.245,x,1.948,.245,.202,white,9)
            for(let i=-1;i<=1;i++)round(x+i*.104,2.013,.223+r()*.119,.109,.078,.143,kind===7?0xd7ac69:0xcb7a30)
            B(x,1.977,.517,.272,.125,.026,ink)
            P(x,1.988,.537,.153,.054,stone)
            continue
         }
         B(x,1.901+h*.5,.228,.424,h,.441,[brass,cream,green,white][j%4])
         P(x,1.914+h*.5,.459,.29,h*.556,cream)
         if(kind===10&&garden){
            P(x,2.616,.254,.786,.767,j%2?garden.dark:garden.leaves,j*.767,.116)
            for(let i=-1;i<=1;i++)round(x+i*.115,2.807+r()*.262,.299,.081,.104,.121,i?0xbe553e:0xe2bc99)
         }else if(fine)round(x,1.921+h,.264,.197,.107,.152,kind===7?0xffc670:biscuit)
      }
   }
 }
 function phase(k,...jobs){
   if(k.phases)k.phases(...jobs)
   else for(const fn of jobs)fn()
 }
 function market(k,f,m,lod){
   const {box:B}=k,{label,plane,cable:L}=f
   k.group(3.18,0,-86.43,-.0686,()=>{
    if(lod===2)B(0,8.69,0,64.05,17.38,31.64,0xe1dcd0)
    else B(0,11.394,0,64.05,11.934,31.64,0xf4e7ce)
    B(0,17.3,0,64.71,.436,32.2,0xa79d8e)
    B(0,17.55,0,63.13,.18,30.83,pewter)
    if(lod===2)return
    phase(k,function counters(){tinMaterials(k,m)},function interiorGreens(){if(!lod&&!k.eco)window.Downtown?.gardenAssets(k)},function hall(){marketHall(k,f,m,lod)})
    for(let side=0;side<4;side++)phase(k,function marketFront(){
     const title=tinArt(k,m),pane=!lod&&window.CityOfficePane?.(k)
     k.group(0,0,0,side*PI/2,()=>{
       let front=side===2,end=side%2===1,w=end?31.62:64.02,z=end?32.03:15.829,n=end?7:15
       B(0,5.724,z,w,.917,.213,front?0x294339:0xe7e2d5)
       B(0,11.2,z,w,1.612,.216,0xe0dbd2)
       B(0,16.11,z,w,1.782,.265,0xe7e6de)
       B(0,16.883,z+.195,w+.66,.216,.61,0x31403c)
       B(0,17.097,z+.323,w+.762,.145,.64,green)
       B(0,16.676,z+.14,w+.118,.112,.283,green)
       if(end){B(0,.413,z,w,.831,.249,iron);B(0,3.158,z-.057,w,4.761,.147,m.glazing)}
       else for(let s of both)B(s*(w*.25+.816),.413,z,w*.5-1.621,.831,.249,iron)
       if(!front){B(0,6.889,z,w,1.493,.199,0xe0dcd3);B(0,12.405,z,w,1.03,.247,0xe3ddd3)}
       for(let j=0;j<n;j++){
         let x=w*((j+.5)/n-.5),u=w/n
         B(x-u*.5,8.666,z+.051,end||abs(x-u*.5)>12.81?front?.29:1.62:.266,16.05,.255,front?green:0xeeeae0)
         for(let dy of [8.819,13.139]){
            const d=dy<12?2.689:2.531,ww=u-1.491
            B(x,dy,z+.125,ww+.177,d+.207,.171,green)
            if(pane)pane(x,dy,z+.216,ww,d,6.48,d,dy,125+j,1)
            else k.plane(x,dy,z+.221,ww,d,m.glazing)
            if(!lod){
               for(let t of [-1,0,1])B(x+t*ww*.249,dy,z+.23,t===0?.104:.045,d,.064,green)
               for(let t of both)B(x,dy+t*d*.175,z+.234,ww,.056,.067,green)
               B(x,dy-d*.5-.086,z+.218,ww+.306,.143,.422,green)
            }
         }
         if(front){
             B(x-u*.5,11.293,z+.16,.471,10.816,.226,0x294338)
             B(x-u*.5,7.23,z+.201,.578,.224,.382,green)
             B(x-u*.5,15.988,z+.181,.55,.171,.351,green)
         }
         if(!end&&j===7)continue
         if(lod)continue
         for(let y of [3.077]){
           let h=4.608
           let width=front?u-.45:u-1.712,a=y<5?2:3
           let cy=y
           B(x,cy-.5*h,z+.136,width+.119,.117,.206,green)
           B(x,cy+.5*h,z+.122,width+.127,.112,.16,green)
           B(x,cy+.142,z+.044,width,.066,.074,green)
           for(let i=0;i<=a;i++)B(x+width*(i/a-.5),cy,z+.136,.091,h,.134,green)
         }
         if(front){
          B(x-u*.5,8.6,z+.218,.174,16.15,.167,0x43544a)
          for(let y of [5.96,11.63,16.67])B(x-u*.5,y,z+.31,.47,.25,.281,green)
          for(let j=0;j<5;j++)B(x+(.2*j-.4)*u,16.58,z+.34,.179,.262,.29,green)
          if(j%3===1&&abs(x)>12.81){
           B(x,1.813,z+.168,2.943,3.588,.193,green)
           for(const s of both){
            B(x+s*.684,1.891,z+.257,1.263,3.17,.044,m.glazing)
            B(x+s*.684,.371,z+.282,1.246,.237,.035,brass)
            B(x+s*.174,1.447,z+.324,.044,.882,.076,brass)
           }
           B(x,3.821,z+.235,3.244,.355,.185,green)
           label(10,x,3.826,z+.339,2.365,.166)
          }
         }else if(j%3===0){
          for(let dy of [.91,1.102,2.692])B(x,dy,z+.134,u-1.61,.06,.198,green)
          B(x,4.818,z+.163,u-1.292,.214,.254,green)
         }
       }
       if(front){
        B(0,6.646,z+.064,w,.884,.253,0x344c3a)
        B(0,5.73,z+2.23,w+.51,.265,5.47,slate)
        B(0,5.77,z+4.99,w+.61,.483,.354,green)
        B(0,5.909,z+4.973,w+.61,.117,.42,brass)
        B(0,5.614,z+4.973,w+.61,.076,.42,brass)
        for(let x of [-25.57,0,25.57]){
         let l=x?5.83:7.44
         plane([[x-l,17.201,z+.48],[x+l,17.201,z+.48],[x,19.88,z+.48]],white)
         for(let s of both)B(x+s*l*.5,18.546,z+.5,hypot(l,2.694),.258,.37,green,0,0,-s*atan2(2.694,l))
        }
        label(10,0,5.093,z+4.96,14.3,.875)
        for(let s of both)title(s<0?1:0,26*s,5.756,z+5.221,5.813,.349)
        B(0,5.114,z+4.78,15.62,1.166,.302,green)
        if(!lod)for(let j=0;j<=15;j++){
         let x=(j-7.5)*w/n
         B(x,5.43,z+2.23,.25,.224,5.21,green)
         L(x,4.637,z+.21,x,5.403,z+4.03,.106,green,5)
         L(x,7.263,z+.21,x,6.002,z+4.7,.041,iron)
         B(x+1.186,5.566,z+2.27,1.25,.056,.145,m.glow)
        }
       }
     })
    })
    if(!lod)phase(k,function exhausts(){
     // Group condensers along common service lines. Leave aisles
     // clear around the lift bulkhead and tenant exhaust risers.
     for(let t of both){
       B(0,17.811,t*4.262,55.884,.353,1.152,0x8b8f8d)
       B(t*29.869,17.924,0,.462,.598,24.155,zinc)
       B(t*30.745,17.897,.511,.196,.314,25.057,slate)
       B(t*21.381,17.702,-.73,12.356,.14,4.192,0xa59c91)
       for(let j=0;j<4;j++){
          const u=t*(16.924+j*2.816)
          k.rod(u,17.771,-.5,u,18.89,-.5,.681,slate,8)
          k.rod(u,18.881,-.5,u,18.995,-.5,.952,zinc,8)
          B(u,17.989,2.329,1.19,.463,5.64,pewter)
       }
     }
     B(1.986,18.799,.692,13.676,2.404,5.426,0x858687)
     B(1.986,20.021,.692,13.963,.156,5.692,0xd5d4ca)
     B(-8.247,18.118,.657,7.199,1.051,4.286,zinc)
     B(-8.247,18.643,.657,7.321,.082,4.394,cream)
     for(let t of both){
       B(2,18.756,.692+t*2.733,11.181,1.486,.113,iron)
       for(let n=0;n<5;n++)B(2,18.189+.312*n,.692+t*2.843,11.34,.064,.211,pewter)
     }
     for(let j=-7;j<=7;j++){
        B(j*3.78,18.007,4.251,.117,.071,1.168,slate)
        B(j*3.78,18.007,-4.251,.117,.071,1.168,slate)
     }
     for(let i=0;i<7;i++)for(let j of [0,2]){
       let x=-25+i*8.31,z=-8+j*8.24
       B(x,17.824,j?6.023:-5.733,2.763,.32,2.992,pewter)
       if(i===1||i===5&&j===2){
         B(x,18.183,z,4.784,1.117,4.431,pewter)
         for(let t of both){
           k.rod(x+t*1.266,18.702,z,x+t*1.266,19.453,z,.752,slate,10)
           k.rod(x+t*1.266,19.416,z,x+t*1.266,19.585,z,.839,zinc,10)
           k.rod(x+t*1.266,19.584,z,x+t*1.266,19.602,z,.669,dark,10)
         }
         continue
       }
       B(x,18.13,z,5.82,1.034,4.13,zinc)
       B(x,18.712,z,4.53,.185,3.21,slate)
       if(!k.eco){
          for(let t of both){
             k.rod(x+t*1.317,18.814,z,x+t*1.317,18.908,z,.923,iron,10)
             B(x+t*1.317,18.931,z,1.431,.061,.163,zinc,t*.45)
             B(x+t*1.317,18.934,z,.164,.068,1.431,zinc,t*.45)
          }
          for(let h=0;h<4;h++)B(x,17.822+h*.175,z-2.067,4.51,.046,.104,slate)
       }
     }
    })
   })
 }
 // The hull stations follow sweeping sheer lines. Positive distances run aft.
 function hull(k,f,lod,length,beam,H,bands,deck,m){
   const shape=wavOutline.slice()
   const stations=lod===2?shape.filter((a,i)=>[0,3,6,9,12,14].includes(i)):shape
   const p=([t,w],s,y,g)=>[s*w*beam*.5*g,H*y+Math.pow(abs(t),3)*H*y*(t<0?.24:.14),length*.5*t*(.954+.046*g)]
   if(m){
     // Preserve the indicated stations, interpolating the intermediate
     // widths with limited tangents so neither end overshoots the beam.
     for(let j=shape.length-2;j>=0;j--){
       const [u,x]=shape[j],[v,y]=shape[j+1],h=v-u
       const slope=i=>(shape[i+1][1]-shape[i][1])/(shape[i+1][0]-shape[i][0])
       const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0
       const a=slope(j),b=j?tangent(slope(j-1),a):a,c=j+2<shape.length?tangent(a,slope(j+1)):a
       const points=[]
       for(let i=1;i<(lod?2:4);i++){
          const f=i/(lod?2:4)
          points.push([u+h*f,x+f*f*(3-2*f)*(y-x)+f*(1-f)*h*((1-f)*b-f*c)])
       }
       shape.splice(j+1,0,...points)
     }
   }
   for(let s of both){
    const pos=[],uv=[],ix=[]
    if(m)for(let [j,a] of stations.entries())for(let [i,[t,d]] of bands.entries()){
       const base=pos.length/3,n=bands.length
       pos.push(...p(a,s,t,d))
       uv.push(.5-s*a[0]*.497,(.011+.979*(t+.24)/1.24)/3)
       if(i&&j){
          if(s<0)ix.push(base-n-1,base-1,base,base-n-1,base,base-n)
          else ix.push(base-n-1,base,base-1,base-n-1,base-n,base)
       }
    }
    if(m){
       const g=new k.T.BufferGeometry()
       g.setAttribute('position',new k.T.Float32BufferAttribute(pos,3))
       g.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2))
       g.setIndex(ix);g.computeVertexNormals()
       k.add(g,m.paint)
    }
    for(let j=1;j<stations.length;j++){
     const a=stations[j-1],b=stations[j]
     if(!m)for(let i=1;i<bands.length;i++){
       const [lo,u]=bands[i-1],[hi,v,c]=bands[i]
       f.plane([p(a,s,lo,u),p(b,s,lo,u),p(b,s,hi,v),p(a,s,hi,v)],c)
     }
     if(!lod){
       const end=bands.at(-1)[1],A=p(a,s,1,end),B=p(b,s,1,end)
       f.cable(...A,...B,.058,deck===cream?wood:dark,5)
       // Interrupt the railing exactly at the two port gangways.
       const gap=s>0&&((A[2]<-23.81&&B[2]>-26.85)||(A[2]<26.487&&B[2]>23.72))
       if(length>28&&!gap){
         f.cable(A[0],A[1]+.994,A[2],B[0],B[1]+.994,B[2],.064,wood,6)
         f.plane([A,B,[B[0],B[1]+.92,B[2]],[A[0],A[1]+.92,A[2]]],white)
         for(let s of [-1,1])f.plane([[A[0]+s*.026,A[1],A[2]],[B[0]+s*.026,B[1],B[2]],[B[0]+s*.026,B[1]+.222,B[2]],[A[0]+s*.026,A[1]+.222,A[2]]],0x234938)
         f.cable(...A,A[0],A[1]+.984,A[2],.035,pewter)
         f.cable(A[0],A[1]+.829,A[2],B[0],B[1]+.829,B[2],.028,0x952f22)
       }
     }
    }
   }
   for(let j=1;j<stations.length;j++){
     const a=stations[j-1],b=stations[j],end=bands.at(-1)[1]
     const points=[p(a,1,1,end),p(b,1,1,end),p(b,-1,1,end),p(a,-1,1,end)]
     if(m)f.plane(points,deck,deckPaint(k,m),points.flatMap(([x,,z])=>[z,x]))
     else f.plane(points,deck)
   }
 }
 function flag(f,x,y,z,length){
  for(let j=0;j<13;j++){
   let u=y-j*length*.041,v=u-.041*length
   const a=(t,w)=>[x+t*length,w-.27*t+.085*sin(t*6.2),z+.23*sin(t*6.2)]
   for(let i=0;i<4;i++)f.plane([a(i*.25,u),a(i*.25,v),a((i+1)*.25,v),a((i+1)*.25,u)],j<7&&i<2?0x1b3658:j%2?white:red)
  }
 }
 function wavertree(k,f,m,lod){
  const {box:B}=k,{label,cable:L}=f
  const s=lod===2
  k.group(-112.95,0,-53.97,0,()=>{
   hull(k,f,lod,80.16,12.19,5.87,s?[[-.24,.79],[.79,1,0x898d8b],[1,.975,black]]:
     [[-.24,.795],[.033,.91,0x7e2821],[.692,1,0x899395],[.753,1,0x9ca4a5],[.843,.995,white],[.979,.984,0x17191a],[1,.982,wood]],cream,s?null:m)
   for(let [z,h,scale] of [[-23.3,47.6,.951],[-.67,50.55,1],[23.75,42.37,.777]]){
    let base=5.81,top=base+.48*(h-base),mid=base+.76*(h-base),miz=z>20
    let zz=y=>z+.035*(y-base)
    for(let [lo,hi,r] of [[base,top,.384],[top,mid,.253],[mid,h,.147]]){
      L(0,lo,zz(lo),0,hi,zz(hi),r,s?white:lo===mid?oak:white,lod?4:8)
      if(!lod)for(let y=lo+.35;y<hi;y+=2.337)L(0,y,zz(y),0,y+.103,zz(y+.103),r+.022,iron,6)
    }
    if(!s){
      B(0,top,zz(top),4.26,.249,2.7,iron)
      B(0,mid,zz(mid),2.21,.172,1.43,oak)
      for(let t of both)for(let [y,u,v,g] of [[base,5.72,1.83,top],[top,1.98,1,mid],[mid,.966,.313,h]]){
       const count=lod?1:y===base?7:3
       for(let j=0;j<=count;j++){
        let a=zz(y)+(j/count-.41)*2*v
        const root=y===base?wavLevel(a)+.057:y
        L((y===base?wavWidth(a)-.21:u)*t,root,a,.14*t,g,zz(g),.037,dark)
       }
       if(!lod){
        let n=round((g-y)/.498)
        for(let i=1;i<n-2;i++){
         let a=i/n,X=(u*(1-a)+a*.14)*t,Z=zz(y)*(1-a)+a*zz(g)
         L(X,y+(g-y)*a,Z-.82*v*(1-a),X,y+(g-y)*a,Z+1.18*v*(1-a),.014,iron)
        }
       }
      }
    }
    let yards=miz?[[.357,8.43],[.55,7.616],[.64,6.62],[.788,5.6],[.92,4.11]]:[[.281,12.61],[.433,11.28],[.54,10.41],[.71,8.67],[.793,7.4],[.916,5.854]]
    for(let [t,w] of yards){
     if(s&&t===.793)continue
     let y=base+t*(h-base),Z=zz(y)-.47,a=w*scale,r=(.239-.167*t)*(s?1.75:1)
     L(-a,y,Z,a,y,Z,r,t>.87?wood:dark,lod?4:7)
     if(!lod)for(let side of both){
       L(side*a*.93,y,Z,0,min(y+6.67,h),zz(min(y+6.67,h)),.025,dark)
       L(side*a*.933,y,Z,side*4.35,6.55,z+(miz?-1:1)*10.89,.024,iron)
       L(side*a*.89,y-.021,Z,side*a*.44,y-.486,Z,.019,rope)
       L(side*a*.44,y-.486,Z,0,y-.043,Z,.019,rope)
       L(side*a*.91,y,Z,side*a,y,Z,r+.025,cream,5)
     }
    }
    let v=z< -20?-57.36:z-23.11
    for(let t of (s?[.996]:[.48,.61,.74,.857,.992])){
      let y=base+t*(h-base)
      L(0,y,zz(y),0,z< -20?11.9:6.86,v,lod?.042:.031,dark)
    }
    if(!lod)for(let side of both){
      L(side*5.37,6.119,z+7.61,.11*side,h-1.11,zz(h),.042,ink)
      L(side*5.82,6.14,z+4.4,.16*side,mid,zz(mid),.042,dark)
    }
   }
   L(0,6.84,-37.03,0,12.3,-58.56,.206,oak,6)
   L(0,2,-39.61,0,12.3,-58.56,.082,iron)
   L(0,29.64,24.44,0,23.57,35.9,.129,oak,6)
   L(0,7.066,23.77,0,8.1,38.16,.179,wood,6)
   if(s)return
   B(0,6.49,32,6.46,1.83,8.97,white)
   B(0,7.47,32,6.94,.132,9.46,0xba9168)
   B(0,7.05,10.66,6.74,2.39,8.71,cream)
   B(0,8.32,10.66,7.21,.177,9.28,white)
   B(0,6.24,-31.54,6.61,.735,7.76,cream)
   B(0,6.78,-31.54,7.01,.453,8.16,white)
   if(lod)return
   rigging(k,f,m,lod)
   flag(f,0,14.87,38.1,3.62)
   L(0,7.48,38.1,0,15.13,38.1,.062,white,6)
   for(let t of both){
    // Deck furniture follows the rising sheer of the modeled hull.
    for(let j=-3;j<=3;j++)B(t*3.39,7.35,10.61+j*1.132,.074,.66,.76,blue)
    for(let j=-6;j<=6;j++){
      const z=j*1.115
      B(t*6.072,4.121,z,.128,.181,.419,0x465357)
    }
    label(0,t*6.056,5.088,0,6.87,.511,t*PI/2)
    for(let z of [-27,-3,18.8,26.9])L(4.9*t,5.921,z,t*4.9,6.45,z,.069,iron)
   }
   // Daytime dressing lines, as seen on heritage events. Each pennant
   // is cut along the sag of the stay and trails in the same wind.
   for(let [a,h,b,y] of [[-58.56,12.3,-21.88,47.6],[-21.88,47.6,.899,50.55],[.899,50.55,25.029,42.37],[25.029,42.37,38.1,14.87]]){
      const n=round(hypot(a-b,h-y)/2.58)
      const q=t=>[0,h+(y-h)*t-3.84*t*(1-t),a+(b-a)*t]
      for(let i=0;i<n;i++){
        L(...q(i/n),...q((i+1)/n),.019,rope)
        const [x,H,Z]=q((i+.5)/n),X=1.363+.134*sin(i),Y=H-.743+.181*cos(i)
        const col=[0xc33228,0xf4cf48,0x22476a,white,0x9e2b2b,blue][i%6]
        const band=(hi,lo,c)=>f.plane([[0,H-hi,Z],[X,Y-hi,Z+.341],[X,Y-lo,Z+.341],[0,H-lo,Z]],c)
        band(0,.294,col)
        band(.294,.563,i%6===3?blue:white)
        band(.563,.877,col)
      }
   }
   B(0,6.591,36.52,6.08,1.163,.117,ink)
   label(0,0,6.838,36.605,4.689,.53)
   label(1,0,6.295,36.605,3.069,.37)
   for(let z of [-27,-2,22]){
    for(let i of both){
     L(5.26,6.059,z,8.21,.39,z+5.244*i,.068,rope,6)
    }
   }
  })
 }
 // A sharper stem, round counter stern and rising sheer. A fair mesh
 // interpolates the normals between stations instead of faceting each plate.
 function workingHull(k,f,m,lod,tug){
  const {T}=k,{cable:L}=f,half=tug?7.98:20.715,beam=tug?2.465:4.42
  const top=t=>(tug?1.28:3.977)+t*t*(t<0?tug?.825:1.11:tug?.349:.531)
  const width=t=>beam*max(0,1-abs(t)**(t<0?tug?2.42:2.97:3.12))**(t<0?.839:.47)
  const pt=(s,t,u=1,g=1)=>[s*width(t)*g,-1.38+(top(t)+1.38)*u,t*half*(1-(1-u)*(t<0?.066:.167))]
  const stations=lod===2?11:lod?22:tug?38:52
  const samples=Array.from({length:stations+1},(_,j)=>-cos(PI*j/stations))
  const bands=tug?[[0,.591],[.31,.891],[.63,1],[.927,1],[1,.99]]:[[0,.722],[.18,.865],[.449,.97],[.741,1],[1,.986]]
  let perimeter=[]
  for(const s of both){
   const g=new T.BufferGeometry(),p=[],uv=[],idx=[],n=bands.length
   let prev
   for(const [j,t] of samples.entries()){
    const edge=pt(s,t,1,bands.at(-1)[1])
    perimeter.push(edge)
    for(const [b,[u,v]] of bands.entries()){
     const a=p.length/3
     p.push(...pt(s,t,u,v))
     uv.push(.5-.498*s*t,((tug?1:2)+.008+.984*u)/3)
     if(j&&b)idx.push(a-n-1,a-1,a,a-n-1,a,a-n)
    }
    if(prev&&!lod){
     L(...prev,...edge,tug?.093:.082,ink,5)
     const fairlead=s<0&&edge[2]>-7.382&&prev[2]<-4.406
     if(!tug&&!fairlead){
      L(...edge,edge[0],edge[1]+.82,edge[2],.032,cream)
      for(const y of [.34,.79])L(prev[0],prev[1]+y,prev[2],edge[0],edge[1]+y,edge[2],y>.6?.034:.02,y>.6?cream:zinc)
     }
     if(tug){
      for(const off of [.264,.46])L(prev[0]*1.012,prev[1]-off,prev[2]*.995,edge[0]*1.012,edge[1]-off,edge[2]*.995,.075,dark,5)
     }else{
      const belt=a=>pt(s,a,.88,1.001)
      L(...belt(samples[j-1]),...belt(t),.046,0x9d211b,4)
     }
    }
    prev=edge
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,m.paint)
  }
  for(let i=0;i<stations;i++){
   const a=perimeter[i],b=perimeter[i+1],d=perimeter[i+stations+1],c=perimeter[i+stations+2]
   f.plane([a,b,c,d],wood,m.timber,[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]])
  }
  return (s,z)=>pt(s,z/half,1,bands.at(-1)[1])
 }
 function roundHouse(k,f,lod,z,w,d,base,h,hue,brow,bridge=false){
  const {box:B}=k,half=w*.5,bow=z-d*.5,stern=z+d*.5
  let outline=[]
  const arc=bridge?6:8
  for(let i=0;i<=arc;i++){
   const a=.85*PI*(i/arc-.5)
   outline.push([half*sin(a)/sin(.425*PI),bow+half*.58*(1-cos(a))])
  }
  outline.push([half,stern-.18],[half-.16,stern],[-half+.16,stern],[-half,stern-.18])
  const cap=outline.map(([x,q])=>[x*1.064,z+(q-z)*1.042])
  f.poly(cap,base+h+.138,brow)
  for(const [i,a] of outline.entries()){
   const b=wrap(outline,i),u=cap[i],v=wrap(cap,i)
   f.strip(a,b,base,base+h,hue)
   f.strip(u,v,base+h-.038,base+h+.138,brow)
   f.plane([[a[0],base+h-.038,a[1]],[u[0],base+h-.038,u[1]],[v[0],base+h-.038,v[1]],[b[0],base+h-.038,b[1]]],ink)
   if(bridge){
    const bottom=base+h*.41,head=base+h-.142
    const n=i<arc?1:max(1,round(span(a,b)/.826))
    f.local(b,a,len=>{
     if(len<.41)return
     B(0,(bottom+head)/2,.006,len-.021,head-bottom,.038,0x263943)
     if(lod)return
     for(let j=0;j<=n;j++)B(len*(j/n-.5),.5*(bottom+head),.039,.063,head-bottom+.063,.056,hue)
     B(0,bottom,.055,len,.063,.094,wood)
     B(0,head,.042,len,.065,.063,hue)
     B(0,head-.098,.037,len-.121,.037,.021,0x687877)
     if(i<arc&&i%2===0)f.cable(-len*.29,bottom+.094,.057,len*.18,head-.171,.071,.013,ink)
    })
   }else if(hue!==white){
    const flare=([x,u])=>[x*1.007,z+(u-z)*1.007]
    f.strip(flare(a),flare(b),base,base+.456,0xb63823)
   }
  }
 }
 function moor(k,f,tug,edge,shipX,shipZ){
   const {box:B,rod:R}=k,{cable:L}=f
   const shore=z=>tug?-82.8+(z+shipZ+8.7)*.7/57.5-shipX:-77.4+(z+shipZ+50.6)*.1/42.2-shipX
   const anchors=tug?[[-5.82,-8.36],[-2.62,3.6],[2.67,-4.91],[5.765,8.42]]:[[-17.3,-20.94],[-10.64,2.66],[9.72,-2.43],[17.3,17.88]]
   for(const [z,end] of anchors){
    const [x,y]=edge(-1,z),dock=shore(end),a=[x+.265,y+.173,z],b=[dock+.079,.395,end]
    B(a[0],a[1]-.106,z,.39,.144,.61,iron)
    for(const s of both)R(a[0],a[1]-.133,z+s*.165,a[0],a[1]+.116,z+s*.165,.074,ink,7)
    B(dock+.06,.081,end,.48,.24,.726,iron)
    R(b[0],.167,end,b[0],.435,end,.121,dark,8)
    R(b[0],.423,end,b[0],.49,end,.167,0x78513a,8)
    const lead=[x-.065,y+.16,z]
    L(...a,...lead,tug?.042:.054,rope,6)
    let prev=lead
    for(let j=1;j<=10;j++){
      const t=j/10
      const next=[lead[0]+(b[0]-lead[0])*t,lead[1]+(b[1]-lead[1])*t-(tug?.85:2.72)*t*(1-t),z+(end-z)*t]
      L(...prev,...next,tug?.042:.054,j<3?0x67523d:0xaa916c,5)
      prev=next
    }
   }
   const steps=tug?4:9
   for(let j=0;j<steps;j++){
    const z=(j-(steps-1)*.5)*(tug?3.19:4.1),x=shore(z)+.294
    const h=tug?.719:1.18
    R(x,-.837,z,x,h,z,.198,0x45382c,8)
    R(x,h-.059,z,x,h+.043,z,.208,pewter,8)
    for(const y of [-.269,.174,h-.254])R(x,y,z,x,y+.061,z,.216,iron,8)
    B(x+.199,.033,z,.17,h+.49,.286,0x584639)
   }
 }
 function porthole(k,s,x,y,z,size){
  const R=k.rod
  R(s*x,y,z,s*(x+.054),y,z,size+.043,cream,12)
  R(s*(x+.05),y,z,s*(x+.089),y,z,size+.017,brass,12)
  R(s*(x+.085),y,z,s*(x+.095),y,z,size,0x1d3037,12)
  R(s*(x+.104),y+size*.26,z-size*.57,s*(x+.104),y+size*.41,z+size*.33,.013,0x627381,4)
 }
 function rescue(k,s,x,y,z){
  const {T}=k
  k.add(new T.TorusGeometry(.333,.074,6,16),0xe6491f,new T.Matrix4().makeRotationY(PI*.5*s).setPosition(x,y,z))
  for(const a of both){
   k.box(x,y+.328*a,z,.136,.159,.088,white)
   k.box(x,y,z+.328*a,.14,.09,.162,white)
  }
 }
 function ambrose(k,f,m,lod){
   const {box:B,rod:R}=k,{cable:L,label}=f
   k.group(-70.84,0,-27.26,0,()=>{
    if(lod===2)hull(k,f,lod,41.43,8.84,3.977,[[-.31,.77],[.058,.864,ink],[1,.986,red]],0x826651)
    const edge=lod===2?null:workingHull(k,f,m,lod,false)
    if(lod===2){
     B(0,5.081,.83,5.416,2.26,17.59,white)
     B(0,7.23,-4.97,4.751,2.27,5.47,cream)
    }else{
     roundHouse(k,f,lod,.83,5.416,17.59,3.951,2.294,white,0xd0c8af)
     roundHouse(k,f,lod,-4.97,4.751,5.47,6.365,2.075,white,cream,true)
    }
    for(const z of [-10.48,10.88]){
      L(0,3.94,z,0,18.77,z,.279,0xc49759,11)
      L(0,18.77,z,0,20.94,z,.119,white,6)
      R(0,17.904,z,0,18.06,z,1.245,dark,14)
      if(lod===2)continue
      R(0,18.02,z,0,19.17,z,.562,0x91a5aa,12)
      R(0,19.17,z,0,19.31,z,.66,black,12)
      L(0,18.07,z,0,4.89,z+(z<0?-9:9),.033,iron)
      if(lod)continue
      for(let j=0;j<14;j++){
       const a=j*PI/7,b=(j+1)*PI/7
       const p=(a,r,y)=>[sin(a)*r,y,z+cos(a)*r]
       L(...p(a,1.174,18.946),...p(b,1.174,18.946),.031,iron)
       L(...p(a,1.174,18.061),...p(a,1.174,18.946),.024,iron)
       L(...p(a,.575,18.389),...p(a,.575,19.17),.031,dark)
       if(j%2===0)L(...p(a,.241,16.92),...p(a,1.148,17.951),.047,iron)
      }
      for(const y of [5.81,8.752,11.576,15.177,17.31])R(0,y,z,0,y+.132,z,.317,iron,10)
      for(const y of [18.427,18.702,19.046])R(0,y,z,0,y+.051,z,.578,white,12)
      R(0,4.031,z,0,4.64,z,.554,white,10)
      for(const s of both){
       for(let u of both)L(s*3.41,4.265,z+u*3,.1*s,17.85,z,.031,dark)
       L(.186*s,4.331,z+.337,.186*s,17.95,z+.337,.02,dark)
       L(0,13.98,z,s*2.334,13.91,z,.057,wood,6)
       L(s*2.305,13.95,z,0,16.39,z,.018,dark)
      }
      for(let i=0;i<38;i++)L(-.186,4.54+.346*i,z+.337,.186,4.54+.346*i,z+.337,.016,iron)
    }
    R(0,6.313,1.94,0,10.634,1.94,.812,0xf1deae,13)
    R(0,10.48,1.94,0,11.6,1.94,.839,black,13)
    if(lod===2)return
    L(0,18.82,-10.48,0,18.82,10.88,.034,dark)
    for(const s of both){
      for(let j=-4;j<=4;j++){
       const z=.98+j*1.911
       if(j===0||j===-3){
        B(s*2.724,5.019,z,.073,1.955,.838,0x9d7950)
        B(s*2.769,5.001,z,.039,1.853,.739,cream)
        if(!lod){
         porthole(k,s,2.788,5.539,z,.181)
         B(s*2.838,4.903,z-.252,.111,.049,.139,brass)
         for(const u of both)B(s*2.849,4.997,z+u*.545,.055,1.862,.046,brass)
        }
       }else if(!lod)porthole(k,s,2.704,5.385,z,.234)
       else R(s*2.7,5.385,z,s*2.756,5.385,z,.257,dark,7)
      }
      L(s*2.697,4.193,-7.16,s*2.697,4.193,9.39,.067,0x8f7957,5)
      if(lod)continue
      L(s*2.74,6.578,-2.52,s*2.74,6.578,9.45,.039,white)
      L(s*2.74,7.226,-2.52,s*2.74,7.226,9.45,.039,white)
      for(let i=0;i<9;i++)L(s*2.74,6.348,-2.49+1.49*i,s*2.74,7.226,-2.49+1.49*i,.027,white)
      for(const z of [-2.475,6.121])rescue(k,s,s*2.863,5.414,z)
      for(const z of [-1.107,3.662]){
       R(s*1.546,6.361,z,s*1.546,7.43,z,.208,cream,9)
       k.sphere(s*1.546,7.433,z,.279,.293,.289,cream)
       R(s*1.546,7.425,z,s*1.546,7.425,z-.273,.264,cream,10)
       R(s*1.546,7.425,z-.273,s*1.546,7.425,z-.288,.209,0x77271a,10)
      }
      for(const z of [-16.31,16.663]){
       const [x,y]=edge(s,z)
       B(x*.846,y+.208,z,.34,.471,.393,black)
       B(x*.846,y+.43,z,.49,.104,.516,dark)
      }
      // Boat davits and clinker-sided tender on the upper deck.
      for(const z of [5.232,8.398]){
       L(s*1.261,6.38,z,s*1.268,8.265,z,.061,white,6)
       L(s*1.268,8.265,z,s*2.121,8.734,z,.066,white,6)
       L(s*2.121,8.734,z,s*2.121,7.62,z,.024,rope)
      }
      for(let i=0;i<10;i++){
       const at=(j,off,rise)=>{
        const t=j*.2-1
        return [s*2.121+off*(1-t*t),7.152+rise+.231*t*t,6.812+2.337*t]
       }
       for(const side of both){
        f.plane([at(i,0,0),at(i,side*.61,.527),at(i+1,side*.61,.527),at(i+1,0,0)],cream)
        L(...at(i,side*.61,.527),...at(i+1,side*.61,.527),.039,wood)
       }
       f.plane([at(i,-.61,.527),at(i,.61,.527),at(i+1,.61,.527),at(i+1,-.61,.527)],0x9d9f93)
      }
     }
    if(lod)return
    for(const z of [-15.22,13.98])B(0,4.579,z,2.59,.539,2.476,cream)
    for(let i=-3;i<=3;i++)B(i*.269,4.864,-15.22,.164,.081,1.811,iron)
    for(const y of [6.552,8.819,10.443,11.589])R(0,y,1.94,0,y+.094,1.94,.88,dark,14)
    for(const s of both)L(s*.816,10.43,1.94,s*2.57,6.391,1.94+s*3.752,.027,dark)
    for(let i=0;i<11;i++)B(1.716,4.253+i*.208,-8.949+i*.177,.773,.084,.258,wood)
    label(2,0,6.848,-7.806,2.936,.403,PI)
    B(0,6.836,-7.769,3.38,.526,.067,green)
    moor(k,f,false,edge,-70.84,-27.26)
    flag(f,0,20.89,10.88,2.65)
   })
 }
 function tug(k,f,m,lod){
   if(lod===2)return
   const {box:B,rod:R}=k,{label,cable:L}=f
   const ochre=0xecab28
   k.group(-78.45,0,18.6,0,()=>{
     const edge=workingHull(k,f,m,lod,true)
     roundHouse(k,f,lod,-.459,3.196,9.889,1.244,2.337,ochre,ink)
     roundHouse(k,f,lod,-3.454,2.966,3.74,3.665,2.104,ochre,dark,true)
     R(0,3.589,.413,0,6.929,.931,.475,0x202124,14)
     R(0,6.746,.902,0,7.029,.949,.537,ink,14)
     R(0,6.123,.807,0,6.432,.854,.49,0xad3123,14)
     for(const s of both){
       B(s*1.524,4.119,-3.291,.103,.488,2.686,dark)
       label(3,s*1.582,4.114,-3.291,2.507,.386,s*PI/2)
       for(let i=0;i<6;i++){
        const z=-4.136+i*1.546
        if(i===1||i===4){
         B(s*1.629,2.428,z,.081,1.97,.854,0x72331b)
         B(s*1.677,2.43,z,.037,1.839,.749,ochre)
         B(s*1.706,2.871,z,.028,.718,.549,blue)
         if(!lod){
          B(s*1.746,2.31,z+.236,.067,.052,.164,brass)
          for(const side of both)L(s*1.781,1.681,z+.536*side,s*1.781,3.315,z+.536*side,.032,black)
         }
        }else if(lod)R(s*1.603,2.806,z,s*1.667,2.806,z,.253,blue,7)
        else porthole(k,s,1.596,2.792,z,.207)
       }
       if(lod)continue
       rescue(k,s,s*1.733,2.594,-.34)
       L(s*1.821,3.439,-4.1,s*1.821,3.439,4.677,.034,black,5)
       for(let j=0;j<5;j++)L(s*1.819,3.442,-4.1+2.172*j,s*1.601,3.598,-4.1+2.172*j,.029,dark)
       for(let i=0;i<6;i++){
         const z=i*1.787-4.39,[x,y]=edge(s,z)
         const rot=PI*.5*s-.19*z/4.39
         k.add(new k.T.TorusGeometry(.329,.13,7,16),0x252729,new k.T.Matrix4().makeRotationY(rot).setPosition(x+s*.151,y-.52-.056*cos(i*4),z))
         for(const t of both)L(x,y+.095,z+t*.353,x+s*.178,y-.29,z+t*.183,.027,rope,4)
       }
       for(const z of [-5.82,-1.641,3.97,5.761]){
        const [x,y]=edge(s,z)
        L(x*.923,y,z,x*.923,y+.519,z,.051,iron,6)
       }
       L(0,7.887,-3.158,s*1.456,3.775,-1.226,.018,dark)
       for(const z of [-5.64,5.364])L(s*1.753,1.49,z,s*1.753,2.094,z,.082,iron,6)
       R(s*.85,5.816,-3.903,s*.85,6.247,-3.903,.152,black,7)
       R(s*.85,6.031,-3.903,s*.85,6.165,-3.903,.178,s>0?0x117547:red,8)
     }
     if(lod)return
     R(0,5.903,-3.158,0,8.44,-3.158,.069,cream,8)
     L(-1.43,7.626,-3.158,1.43,7.626,-3.158,.043,cream,6)
     R(0,6.07,-4.65,0,6.07,-4.986,.196,brass,10)
     R(0,6.07,-4.986,0,6.07,-5.025,.16,m.glow,10)
     L(0,6.223,-3.158,0,7.698,5.74,.021,iron,4)
     L(0,1.532,5.316,0,7.84,5.753,.07,cream,7)
     flag(f,0,7.739,5.743,1.683)
     for(let j=-2;j<=2;j++){
      k.add(new k.T.TorusGeometry(.66,.154,6,15),j%2?0x473e32:0x574935,new k.T.Matrix4().makeRotationZ(PI*.5).multiply(new k.T.Matrix4().makeRotationX(PI*.5)).setPosition(0,1.353+j*.104,-7.728+j*.034))
     }
     B(0,1.727,5.155,2.902,.209,.213,iron)
     for(let s of both)R(s*.478,1.501,5.21,s*.478,2.111,5.21,.141,iron,9)
     moor(k,f,true,edge,-78.45,18.6)
   })
 }
 // Project the player onto the same sheer curves as the hull. The
 // walkway descends to pier level only at the feet of the gangways.
 const wavOutline=[[-1,0],[-.95,.159],[-.85,.447],[-.7,.735],[-.49,.919],[-.31,.987],[-.19,1],[.19,1],[.4,.963],[.58,.886],[.73,.789],[.86,.637],[.94,.442],[.985,.253],[1,0]]
 const wavZ=40.08*(.954+.046*.982)
 const wavLevel=z=>5.87*(1+(z<0?.24:.14)*abs(z/wavZ)**3)
 const ambLevel=z=>3.977+(z<0?1.11:.531)*(z/20.715)**2
 function wavWidth(z){
    const t=z/wavZ
    let i=1
    while(i<wavOutline.length-1&&wavOutline[i][0]<t)i++
    const [u,a]=wavOutline[i-1],[v,b]=wavOutline[i]
    return 5.98529*max(0,a+(b-a)*(t-u)/(v-u))
 }
 function ambWidth(z){
    return 4.35812*max(0,1-abs(z/20.715)**(z<0?2.97:3.12))**(z<0?.839:.47)
 }
 const gangways=[
    [-101.39,-68,.071,-108.216,-79.72,wavLevel(-25.75)+.026],
    [-101.52,-38.2,.071,-107.978,-28.82,wavLevel(25.15)+.026],
    [-80.46,-41.79,.071,-75.112,-33.084,ambLevel(-5.824)+.026]
 ].map(([x,z,y,u,v,h])=>{
    const len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    return {x,z,y,u,v,h,len,dx,dz}
 })
 // A traveller may walk underneath a gangway where there is headroom.
 function access(x,z,eye,test){
    for(const a of gangways){
       const p=x-a.x,q=z-a.z,d=p*a.dx+q*a.dz
       if(d<-.022||d>a.len+.889)continue
       const across=abs(p*a.dz-q*a.dx)
       if(across>.871)continue
       // The short flat threshold continues past the angled rails into the deck opening.
       if(d>a.len+.011){
          if(across>.489)continue
          const deck=a.u< -100?wavLevel(z+53.97):ambLevel(z+27.26)
          return test?false:max(deck,a.h+.011)
       }
       const level=a.y+(a.h-a.y)*min(1,max(0,d/a.len))
       if(eye<level-.311)continue
       return test?across>.496:level
    }
 }
 const hatches=[-17.91,-9.934,-4.069,3.122,19.353]
 function deckAt(x,z,eye,test){
   if(x< -120||x> -65||z< -95||z> -5)return
   const gate=access(x,z,eye,test)
   if(gate!==undefined)return gate
   if(x< -106.27){
      const a=x+112.95,u=abs(a),v=z+53.97
      if(abs(v)>=wavZ)return
      const w=wavWidth(v)
      if(u>w+.48)return
      if(test){
         if(u>w-.299)return true
         if(u<3.58&&v>6.091&&v<15.248||u<3.459&&v>27.26&&v<36.743||u<3.524&&v< -27.433&&v> -35.605)return true
         if(u<2.61&&hatches.some(t=>abs(v-t)<1.994))return true
         if(u<1.15&&[-23.3,-.67,23.75].some(t=>abs(v-t)<1.317))return true
         if(v< -36.33||v>37.176)return true
         if(u>4.626&&[-23.3,-.67,23.75].some(t=>v-t> -1.797&&v-t<2.407))return true
         return false
      }
      return u<=w?wavLevel(v):undefined
   }
   if(x> -75.949&&x< -65.782){
      const a=x+70.84,u=abs(a),v=z+27.26
      if(abs(v)>=20.715)return
      const w=ambWidth(v)
      if(u>w+.41)return
      if(test){
         if(u>w-.268)return true
         if(v> -8.133&&v<9.793&&u<2.985)return true
         if(a>1.099&&a<2.277&&v> -9.31&&v< -8.111)return true
         if(u<1.507&&(abs(v+15.22)<1.462||abs(v-13.98)<1.457))return true
         if(u<.742&&(abs(v+10.48)<.765||abs(v-10.88)<.76))return true
         return v< -18.28||v>18.147
      }
      return u<=w?ambLevel(v):undefined
   }
 }
 function crossings(k,f,m,lod){
   if(lod===2)return
   const {box:B}=k,{cable:L}=f
   for(const {x,z,y,u,v,h} of gangways){
    f.local([x,z],[u,v],w=>{
     const d=hypot(w,h-y),angle=atan2(h-y,w),n=round(d/.337)
     B(0,(y+h)/2-.108,0,d,.177,1.385,pewter,0,0,angle)
     if(!lod)for(let i=0;i<n;i++){
        const t=(i+.5)/n
        B((t-.5)*w,y+(h-y)*t-.003,0,.073,.035,1.348,slate,0,0,angle)
     }
     for(let s of both){
       const z=.683*s
       for(let r of [1.104,.178,.653])L(-w/2,y+r,z,w/2,h+r,z,.043,zinc,5)
       if(lod)continue
       B(0,(y+h)*.5-.027,z,d,.239,.086,white,0,0,angle)
       for(let j=0;j<=10;j++){
         const a=(j/10-.5)*w,b=y+(h-y)*j/10
         L(a,b,z,a,b+1.11,z,.036,slate)
         if(j<10)L(a,b+.219,z,a+w/10,b+1.11+(h-y)/10,z,.028,pewter)
       }
       for(let i of [0,1]){
          const a=(i-.5)*w,b=i?h:y
          L(a,b,z,a,b+1.133,z,.068,iron,6)
          B(a,b+1.033,z,.125,.082,.125,0xeeb33e)
       }
     }
     B(-w*.5+.16,y+.084,0,.136,.034,1.291,0xe3bc40,0,0,angle)
     B(w*.5-.069,h-.026,0,.124,.045,1.274,0xe3bc40,0,0,angle)
     B(w*.5+.391,h-.041,0,.888,.106,1.165,pewter)
     B(w*.5+.39,h+.026,0,.592,.027,1.119,slate)
    })
   }
 }

 function deckPaint(k,m){
   if(m.bleach)return m.bleach
   const r=k.rng(1885),map=k.tex(512,256,g=>{
      g.fillStyle='#a49f96';g.fillRect(0,0,512,256)
      for(let j=0;j<16;j++){
         const y=j*16,u=198+r()*23,a=r()*482+15
         g.fillStyle='rgb('+u+','+(u+.66)+','+(u-3)+')'
         g.fillRect(0,y,512,15.174)
         g.fillStyle='#949187';g.fillRect(a,y,.76,15.1)
         for(let x of [a-3,a+3])for(let t of [2,12])g.fillRect(x,y+t,1.31,1.324)
         for(let i=0;i<38;i++){
            g.fillStyle=i%2?'#5c483511':'#fffaef19';g.fillRect(512*r(),y+15*r(),1+75*r(),.5+r())
         }
      }
   })
   map.wrapS=map.wrapT=k.T.RepeatWrapping;map.repeat.set(1/5.937,1/2.621)
   m.bleach=new k.T.MeshStandardMaterial({map,roughness:.716,side:k.T.DoubleSide})
   return m.bleach
 }
 // Dressing on the museum deck. The deadeyes, running rig and belaying
 // pins are modeled as hardware, with continuous paths clear of the ropes.
 function rigging(k,f,m,lod){
   if(lod===2)return
   const {box:B,rod:R}=k,{cable:L}=f
   for(const [j,z] of hatches.entries()){
      const y=wavLevel(z),darkWood=0x6f3925,lip=0xb9793e
      B(0,y+.122,z,4.817,.473,3.579,0x335142)
      B(0,y+.376,z,4.87,.142,3.612,white)
      B(0,y+.458,z,4.625,.142,3.41,0xb57836)
      if(lod)continue
      for(let i=-3;i<=3;i++){
         const x=.64*i
         B(x,y+.551,z,.591,.087,3.293,0xd19451)
         for(const s of both){
            B(x,y+.603,z+s*1.497,.142,.033,.213,iron)
            B(x,y+.639,z+s*1.497,.087,.066,.055,brass)
         }
      }
      for(const s of both){
         B(2.383*s,y+.426,z,.133,.181,3.614,darkWood)
         B(0,y+.426,z+s*1.755,4.691,.162,.093,lip)
         for(let t of [-1.166,.014,1.177]){
             B(s*2.43,y+.222,z+t,.058,.249,.11,0x423a32)
             L(s*2.481,y+.181,z+t,s*2.481,y+.304,z+t,.031,brass,5)
         }
      }
   }
   if(lod)return
   for(const z of [-23.3,-.67,23.75]){
      const y=wavLevel(z)
      for(const [d,h,r,c] of [[-.066,.182,.758,0x214a3d],[.118,.211,.595,0x795839],[.329,.084,.492,brass],[.491,.065,.423,black],[1.219,.119,.438,black],[1.95,.083,.404,iron]]){
         R(0,y+d,z,0,y+d+h,z,r,c,12)
      }
      for(let j=0;j<12;j++){
         const a=PI*j/6,x=.648*cos(a),v=z+.648*sin(a)
         R(x,y+.112,v,x,y+.152,v,.047,brass,6)
      }
      for(let s of both){
         const x=.887*s
         for(let t of both)B(x,y+.477,z+t*.89,.094,.977,.107,iron)
         B(x,y+1.021,z,.188,.112,2.189,oak)
         for(let j=0;j<8;j++){
            const v=z+.921-.259*j
            L(x,y+.846,v,x,y+1.193,v,.024,wood,5)
            L(x,y+1.106,v,x,y+1.217,v,.04,0xb87736,6)
            if(j%2===0)L(x,y+1.042,v,.47*s,y+11.23,v+.29,.018,0x8c7151,4)
         }
      }
   }
   // A pair of curved racks along the two bulwarks.
   for(const side of both){
      for(let z of [-22.36,-.181,22.934]){
        for(let i=0;i<7;i++){
           const v=z+(i-3)*.48,w=wavWidth(v),h=wavLevel(v),x=side*(w-.251)
           const high=h+1.632+.075*cos(4.94*i)
           const eye=(u,y)=>{
              R(u,y,v,u-.143*side,y,v,.151,0x372a21,9)
              for(let j=0;j<3;j++){
                 const a=2*PI*j/3,t=y+.073*sin(a),p=v+.073*cos(a)
                 L(u-.14*side,t,p,u-.153*side,t,p,.027,0x0a0807,6)
              }
           }
           eye(x,h+.989);eye(x-side*.158,high)
           for(let j=-1;j<=1;j++){
              L(x-.094*side,h+1.034,v+.066*j,x-.262*side,high-.049,v+.066*j,.016,0xc9b493,4)
           }
           L(x,h+.957,v,x,h+.149,v,.041,iron,4)
        }
      }
      for(const z of [-14.321,-6.111,5.49,15.917]){
         const y=wavLevel(z)+.879,x=(wavWidth(z)-.164)*side
         const boot=0xb7a083
         for(let j=0;j<4;j++){
             const u=x-(.073+.022*j)*side
             for(let i=0;i<13;i++){
                const a=PI*2*i/13,b=a+2*PI/13
                L(u-.064*side*cos(a),y-.212+.356*cos(a),z+.184*sin(a),u-.064*side*cos(b),y-.212+.356*cos(b),z+.184*sin(b),.022,j%2?0xc2ad90:boot,4)
             }
         }
      }
   }
   // Access doors, skylights and trim on the deckhouse.
   for(let s of both){
      const x=3.418*s
      B(x,6.198,10.66,.087,.472,8.72,0x244337)
      B(3.479*s,7.872,10.66,.117,.126,8.76,wood)
      for(let j=-3;j<=3;j++){
         const z=10.61+j*1.132
         B(x+.026*s,6.992,z,.097,.078,.837,wood)
         B(x+.027*s,7.718,z,.074,.071,.843,white)
         for(let p of [-1,0,1])B(x+.035*s,7.343,z+p*.376,.097,.711,.044,white)
      }
      const z=10.66+s*4.378
      B(0,6.218,z,6.708,.492,.099,0x214238)
      B(0,7.858,z,6.72,.092,.071,wood)
      B(0,6.964,z+.047*s,1.196,2.018,.144,0x6f3f25)
      B(0,6.603,z+.139*s,.864,.93,.052,0x8a512c)
      B(0,7.481,z+.136*s,.858,.697,.05,0x253843)
      B(0,7.481,z+.184*s,.05,.704,.038,oak)
      B(.405,6.996,z+.207*s,.17,.044,.039,brass)
      for(let t of both){
         B(1.899*t,7.174,z+.091*s,1.11,1.042,.11,0x76391d)
         B(1.899*t,7.174,z+.158*s,.974,.886,.075,blue)
         B(1.899*t,7.174,z+.202*s,.052,.891,.039,wood)
         B(1.899*t,7.189,z+.202*s,.972,.052,.042,wood)
      }
   }
   for(const [z,h] of [[-31.54,7.017],[32,7.543]]){
       for(let side of both){
          L(side*3.086,h,z-3.7,side*3.086,h+1.09,z-3.7,.04,iron)
          L(side*3.086,h+1.09,z-3.7,side*3.086,h+1.09,z+3.7,.047,wood,6)
          for(let t=-3;t<=3;t++)L(side*3.086,h,z+t,side*3.086,h+1.09,z+t,.022,iron)
       }
       for(let t of both)L(-3.086,h+1.09,z+3.7*t,3.086,h+1.09,z+3.7*t,.051,wood,5)
   }
 }
 // Pier 17. The built-in stage is on the Brooklyn Bridge side. In its
 // own frame +Z points from the microphone toward the mixing position.
 const showY=21.303,stageX=12.914,stageZ=20.713
 const service={building:'Pier 17',deckLabel:'The Rooftop at Pier 17',duration:4.3}
 const lifts=[
   {...service,fromFloor:1,toFloor:5,x:-29.03,z:3.751,y:H,r:1.34,name:'5th floor · The Rooftop at Pier 17',
    to:{x:-22.37,z:3.751,y:showY,yaw:2.074,pitch:.061,fov:67,id:'pier17-roof'}},
   {...service,fromFloor:5,toFloor:1,x:-23.73,z:3.751,y:showY,r:1.428,name:'Pier 17 · Ground level',
    to:{x:-30.543,z:3.751,y:H,yaw:-1.338,pitch:.052,fov:66,id:'pier17-lift'}}
 ]
 const upperWall=[
   [-28.096,-2.085,-24.49,8.012],[-28.111,26.112,-24.498,48.811],
   [24.492,-2.072,28.12,8.044],[24.498,26.12,28.117,48.823],
   // Stage, video wings, mixer and the two-story patio.
   [9.312,10.186,24.662,31.259],[12.192,4.869,24.687,36.583],
   [-15.485,16.793,-10.081,24.632],[-26.46,10.122,-21.602,25.22],
   // Concessions and terrace windbreaks.
   [-18.667,-5.01,-10.074,-1.481],[-6.92,-5.021,1.746,-1.48],
   [-21.295,43.339,-11.636,47.818],[-6.267,44.821,6.277,47.861],
   [10.954,44.214,18.891,47.884],[21.556,38.913,23.696,43.202]
 ]
 const inside=(p,x,z)=>(x>=p[0]-.201&&z>=p[1]-.201&&x<=p[2]+.201&&z<=p[3]+.201)
 const terrace=(x,z,eye)=>eye>showY-.86&&abs(x)<31.43&&z> -12&&z<54
 function concertArt(k,m){
   if(m.concert)return m.concert
   const {T}=k
   const labelArt=k.tex(768,1024,g=>{
     g.textAlign='center';g.textBaseline='middle'
     const words=['THE ROOFTOP AT','PIER 17','GROUND LEVEL','ROOFTOP   ↑   5','THE ROOFTOP AT PIER 17','TO PIER   ↓   1','ELEVATOR','EAST RIVER','SOUTH DECK','BROOKLYN BRIDGE','BEVERAGES','THE PATIO','STAGE   →','←   ELEVATORS','1','5']
     words.forEach((q,j)=>{
       const y=j*64
       g.fillStyle=j<=1?'#e2e1dc':j>=14?'#141414':'#1e262e';g.fillRect(0,y,768,64)
       g.save();g.translate(384,y+35)
       g.font=(j===1?'900 69px':'bold 59px')+' Arial'
       g.scale(717/g.measureText(q).width,.975)
       g.fillStyle=j<=1?'#202127':j>=14?'#ffc782':'#f5f4ea';g.fillText(q,0,0)
       g.restore()
     })
   })
   const signs=new T.MeshStandardMaterial({map:labelArt,emissiveMap:labelArt,emissive:0xbfcddc,emissiveIntensity:.19,roughness:.668})
   const pic=k.tex(1024,512,g=>{
     const bg=g.createLinearGradient(0,0,983,486)
     for(let [t,c] of [[0,'#101928'],[.392,'#164058'],[.541,'#2f5469'],[.716,'#223653'],[1,'#0f1728']])bg.addColorStop(t,c)
     g.fillStyle=bg;g.fillRect(0,0,1024,512)
     for(let j=0;j<88;j++){
        g.beginPath()
        for(let i=0;i<135;i++){
          const x=i*8,y=469-5.2*j+52*sin(i*.077+j*.032)+48*cos(i*.068-j*.046)
          g.lineTo(x,y)
        }
        g.strokeStyle=j<20?'#75d0dc8f':j>65?'#ffb55b93':'#6b99bb64';g.lineWidth=1.802;g.stroke()
     }
     g.fillStyle='#edf3f1';g.textAlign='center';g.font='bold 49px Arial'
     g.fillText('THE  ROOFTOP  AT',512,183)
     g.font='900 142px Arial';g.fillText('PIER 17',512,315)
     g.font='bold 28px Arial';g.fillText('S E A P O R T     •     N E W   Y O R K',512,384)
     g.fillStyle='#17152536'
     for(let i=0;i<512;i+=3)g.fillRect(0,i,1024,.817)
   })
   const screen=new T.MeshBasicMaterial({map:pic,color:0xb0bbc1})
   const lit=new T.MeshStandardMaterial({color:0xffead5,emissive:0xffdab7,emissiveIntensity:.76})
   for(const mat of [lit,signs,screen])mat.userData.noShadow=true
   const geom=new T.PlaneGeometry(),uv=geom.attributes.uv,M=new T.Matrix4()
   function label(i,x,y,z,w,h,angle=0){
      for(let j=0;j<4;j++)uv.setY(j,1-(i+(j<2?.057:.942))/16)
      k.add(geom,signs,M.makeRotationY(angle).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
   return m.concert={label,screen,lit}
 }
 function concertDoors(k,f,m,lod){
   if(lod===2)return
   const {box:B,plane:P,rod:R}=k,{label,lit}=concertArt(k,m),{painted}=f
   for(const [i,x,y,s] of [[0,-28.184,H,-1],[1,-24.33,showY,1]]){
     k.group(x,y,3.751,s*PI*.5,()=>{
        B(0,1.693,-.186,4.204,3.428,.667,0x3b4241)
        B(0,1.347,.142,2.497,2.71,.071,ink)
        B(0,1.291,.18,2.117,2.541,.045,0x363b3b)
        B(0,2.608,.226,2.176,.091,.185,0x706960)
        B(0,2.698,.183,2.249,.109,.133,slate)
        for(let t of both){
           P(t*.529,1.294,.219,1.041,2.534,m.steel)
           B(t*1.109,1.359,.244,.112,2.718,.182,0x808887)
           B(t*1.199,1.372,.285,.037,2.737,.104,0x383b38)
           B(t*1.067,1.339,.337,.03,2.624,.022,0xb9c1be)
           B(t*1.614,1.402,.155,.789,2.784,.082,0x474c4c)
           B(t*2.031,1.602,.172,.097,3.227,.107,0x686c6b)
           if(lod)continue
           B(t*.021,1.294,.221,.018,2.53,.013,0x515d61)
           B(t*.531,.059,.222,1.044,.042,.029,0x73746f)
           B(t*1.161,1.344,.343,.01,2.706,.011,zinc)
           // Fine vertical graphite fins outside each jamb.
           for(let j=0;j<9;j++)B(t*(1.612+j*.044),1.382,.207,.022,2.76,.042,0x313837)
           B(t*1.578,1.374,.205,.026,2.742,.045,0x8f774c)
           B(t*1.931,2.177,.241,.066,.605,.061,0x8b795b)
           B(t*1.931,2.177,.273,.037,.521,.033,lit)
           B(t*1.124,1.631,.361,.069,.138,.016,ink)
           label(i?15:14,t*1.124,1.64,.373,.039,.068)
           for(let j=0;j<4;j++)B(t*1.123+(j-1.5)*.012,1.59,.374,.005,.006,.005,zinc)
        }
        B(0,3.015,.205,4.341,.446,.379,0x252c2d)
        B(0,3.243,.223,4.366,.049,.432,0x676f70)
        B(0,2.817,.34,4.391,.092,.636,0x191f20)
        B(0,2.84,.649,4.381,.083,.047,pewter)
        B(0,2.777,.521,4.199,.037,.042,lit)
        label(i?5:3,0,3.044,.397,2.247,.229)
        B(0,2.599,.339,.528,.226,.041,ink)
        if(i)label(15,0,2.599,.366,.062,.117)
        else painted(3,0,2.599,.366,.258,.203)
        B(1.404,1.276,.218,.19,.483,.054,0x8d9796)
        B(1.404,1.274,.25,.152,.443,.021,0x252a2a)
        R(1.404,1.248,.257,1.404,1.248,.279,.048,brass,10)
        R(1.404,1.248,.278,1.404,1.248,.284,.037,lit,12)
        B(0,.011,.243,2.422,.027,.291,pewter)
        if(!lod){
           P(0,.012,.412,4.713,1.738,m.ao,0,-PI*.5)
           B(0,.017,.754,2.549,.021,.771,0x414744)
           for(let j=0;j<11;j++)B(0,.031,.406+.069*j,2.512,.009,.021,0x5b5d57)
           for(let j=0;j<3;j++)B(0,.03,.22+.054*j,2.372,.012,.017,iron)
           B(0,.026,1.142,2.581,.021,.046,0x82735a)
           B(1.401,1.414,.267,.091,.083,.009,0x121718)
           for(let h of [.148,.208,.277])B(1.401,1.014+h,.277,.047,.007,.008,zinc)
           B(-1.401,1.531,.23,.287,.416,.064,slate)
           painted(2,-1.401,1.531,.268,.262,.387)
           k.night?.canopy(0,2.623,.821,4.2,1.12,0xffdca3,.983)
        }
        if(!i){
           B(0,3.817,-.142,4.253,1.161,.782,0x344344)
           B(0,3.814,.263,4.154,1.014,.062,0x283134)
           f.label(8,0,3.877,.312,2.453,.486)
           B(0,3.427,.301,4.212,.033,.052,0x9d875c)
           B(0,4.422,-.108,4.347,.096,.88,pewter)
           if(!lod)for(let t of both){
             grasses(k,f,m,1.816*t,.357,.569,.282,.509,1)
             B(t*1.719,3.902,.317,.027,.391,.049,lit)
           }
        }
     })
   }
 }
 function stageHouse(k,f,m,lod){
    const {box:B,plane:P}=k,{cable:L}=f,far=lod===2
    const a=far?null:concertArt(k,m)
    k.group(stageX,showY,stageZ,-PI/2,()=>{
      B(0,.625,-4.64,20.419,1.213,10.852,0x2a292e)
      B(0,1.296,-4.65,20.61,.123,10.921,0x444447)
      B(0,5.486,-9.906,21.61,8.333,.39,0x232329)
      B(0,9.81,-4.708,22.223,.276,11.373,ink)
      B(0,9.422,.925,21.973,3.125,.501,0xd4d4d0)
      for(let s of both){
        B(s*10.177,4.238,-4.947,1.336,8.442,9.792,dark)
        B(s*13.03,2.277,-4.084,4.917,4.522,7.917,0x413e41)
        B(s*13.038,5.081,.08,5.284,3.453,.28,black)
      }
      if(far)return
      a.label(0,0,10.317,1.181,5.37,.61)
      a.label(1,0,9.085,1.182,10.921,1.71)
      B(0,4.558,-7.948,15.966,5.849,.331,ink)
      P(0,4.631,-7.772,15.282,5.173,a.screen)
      for(const s of both){
         P(s*13.037,5.084,.228,4.797,2.936,a.screen)
         B(s*10.29,9.854,.711,.673,.239,2.431,pewter)
         for(let j=0;j<8;j++){
            const z=1.318-.007*j*j,y=7.448-j*.423
            B(s*9.616,y,z,1.212,.383,.962,black,0,.0495*j)
            if(!lod){
               B(s*9.616,y-.057*j,z+.473,1.078,.315,.055,0x303032,0,.0495*j)
               B(s*9.616,y-.172,z+.39,.193,.056,.156,0x4f5351)
            }
         }
      }
      if(lod)return
      for(let side of both){
        for(let x of [10.579,15.394]){
          for(let u of both)for(let v of both)L(side*x+u*.182,.02,.139+v*.195,side*x+u*.182,8.021,.139+v*.195,.036,pewter,5)
          for(let j=0;j<17;j++){
             const a=j*.462
             L(side*x-.18,a,.334,side*x+.18,a+.461,.334,.023,zinc,4)
             L(side*x+.18,a,.334,side*x-.18,a+.461,.334,.023,zinc,4)
          }
        }
        for(let i=0;i<12;i++){
           const z=-.496-.721*i
           B(10.72*side,8.202,z,.194,2.524,.187,iron)
        }
      }
      for(let z of [-1.015,-4.411,-7.109]){
         for(let y of [7.477,7.858])L(-9.55,y,z,9.55,y,z,.047,pewter,6)
         for(let j=-16;j<17;j++){
            const x=j*.548
            L(x,7.472,z,x+.548,7.865,z,.025,zinc,4)
            if(j%2===1||j%2===-1)continue
            B(x,7.231,z,.236,.423,.214,iron)
            B(x,6.969,z+.114,.471,.442,.508,ink,0,.72)
            k.rod(x,6.891,z+.316,x,6.768,z+.474,.152,j%6===2?a.lit:0x7496aa,8)
         }
      }
      for(let i=-4;i<=4;i++){
         const x=i*1.916
         B(x,1.506,.361,.891,.244,.693,black,0,-.269)
         B(x,1.661,.475,.725,.069,.455,0x3a383d,0,-.269)
      }
    })
 }

 function stageInstruments(k,f,m,lod){
   if(lod)return
   const {box:B,rod:R,T}=k,{cable:L}=f
   k.group(stageX,showY+1.368,stageZ,-PI/2,()=>{
     // The back line, with controls and cymbals aligned to CityPierBand.
     B(.16,.202,-4.521,4.312,.401,2.831,0x26262c)
     B(.16,.392,-4.521,4.414,.037,2.922,0x484448)
     R(.16,.742,-4.519,.16,.742,-3.898,.37,0x804425,16)
     R(.16,.742,-3.918,.16,.742,-3.875,.393,zinc,16)
     R(.16,.742,-3.869,.16,.742,-3.864,.341,black,16)
     for(let s of both){
        R(.16+s*.282,1.038,-4.241,.16+s*.282,1.313,-4.171,.212,0x994d2b,11)
        R(.16+s*.282,1.303,-4.171,.16+s*.282,1.332,-4.168,.218,white,11)
        R(.16+s*.718,.759,-4.693,.16+s*.718,1.121,-4.693,.268,0x91441f,12)
        R(.16+s*.718,1.089,-4.693,.16+s*.718,1.139,-4.693,.274,white,12)
        for(let j=0;j<2;j++){
           const x=.16+s*(1.064-.344*j),z=-4.112-j*.93,h=1.626+j*.232
           L(x,.409,z,x,h,z,.021,pewter,6)
           R(x,h,z,x,h+.025,z,.316,brass,14)
           R(x,h,z,x,h+.124,z,.038,iron,7)
           for(let u of both)L(x,.751,z,x+u*.154,.411,z+u*.201,.017,zinc,4)
        }
     }
     // Kick pedal, throne, shallow snare and the half-open hi-hat.
     R(.16,.417,-5.328,.16,.927,-5.328,.035,pewter,8)
     R(.16,.878,-5.328,.16,.949,-5.328,.212,black,14)
     for(let i=0;i<3;i++)L(.16,.65,-5.328,.16+.211*cos(i*2*PI/3),.413,-5.328+.211*sin(i*2*PI/3),.015,zinc,6)
     B(.16,.425,-4.982,.084,.014,.283,zinc)
     L(.16,.428,-4.883,.16,.709,-4.584,.009,pewter,6)
     for(let s of both){
       const x=.16+s*.399,z=-4.781,h=s>0?1.158:1.134
       L(x,.411,z,x,h,z,.012,zinc,6)
       for(const j of both)L(x,.697,z,x+j*.132,.419,z+j*.108,.013,pewter,5)
       if(s>0){
         R(x,h-.126,z,x,h,z,.161,iron,16)
         R(x,h-.015,z,x,h+.006,z,.168,pewter,16)
         R(x,h+.006,z,x,h+.008,z,.154,white,16)
       }else{
         for(const j of both)R(x,h+j*.013,z,x,h+.01+j*.013,z,.17,brass,16)
         R(x,h,z,x,h+.097,z,.011,zinc,7)
       }
     }
     for(let i of [-6.623,-3.145,0,3.833,6.513]){
       const z=i===0?-.846:-1.866
       R(i,.011,z,i,.078,z,.188,iron,10)
       L(i,0,z,i,1.53,z,.021,pewter,6)
       const h=i===0?1.677:abs(i)>6?1.595:1.614
       L(i,1.51,z,i+.212,h-.007,z-.169,.017,iron)
       R(i+.131,h+.012,z-.139,i+.297,h,z-.226,.023,black,8)
       R(i+.296,h,z-.225,i+.352,h+.002,z-.259,.037,pewter,9)
       for(let j=0;j<8;j++){
          const pt=t=>[i+.118*sin(t*1.413)+t*.156,.021,z-.548*t]
          L(...pt(j),...pt(j+1),.012,0x141519)
       }
     }
     for(const side of both){
       for(let i=0;i<3;i++){
          const x=side*(4.757+i*1.096),z=-5.043+i*.104
          B(x,.666,z,.991,1.327,.719,dark)
          B(x,.649,z+.371,.914,1.194,.06,0x15191d)
          for(let j=0;j<2;j++){
             R(x,.354+j*.561,z+.396,x,.354+j*.561,z+.423,.243,0x2f3033,12)
             R(x,.354+j*.561,z+.423,x,.354+j*.561,z+.441,.074,black,9)
          }
          B(x,1.455,z,.837,.223,.501,black)
          B(x,1.444,z+.255,.759,.127,.035,brass)
          for(let j=-3;j<=3;j++)B(x+.079*j,1.462,z+.281,.038,.037,.04,white)
       }
     }
     B(5.132,1.018,-2.469,2.029,.191,.645,ink)
     // Two rows of keys. Black accidentals follow the 2/3 octave pattern.
     for(let i=-24;i<=24;i++){
        const x=5.132+i*.039
        B(x,1.124,-2.614,.036,.039,.328,white)
        if(i<24&&![2,6].includes((i+28)%7))B(x+.0195,1.16,-2.557,.021,.041,.192,black)
     }
     for(let j=0;j<18;j++)B(4.36+j*.033,1.125,-2.264,.02,.028,.05,j%2?iron:0xce5636)
     for(let s of both)L(5.132+s*.51,0,-2.397,5.132-s*.447,.928,-2.397,.038,dark,6)
     // Meter housings and wedges at the side of the stage.
     for(let s of both){
        B(7.772*s,.352,-2.418,1.183,.693,.661,ink)
        for(let j of both)B(7.772*s+.548*j,.341,-2.072,.044,.646,.043,zinc)
        B(7.772*s,.384,-2.072,.387,.097,.042,pewter)
     }
   })
 }
 function concertPatio(k,f,m,lod){
    const {box:B,rod:R}=k,{cable:L}=f,h=showY+3.114
    B(-23.983,showY+1.488,15.059,4.632,2.98,9.73,slate)
    B(-23.983,h-.065,15.059,4.813,.129,9.811,0xc5ab84)
    if(lod===2)return
    for(let i=0;i<17;i++)B(-23.97,showY+(i+1)*3.114/17-.146,25.177-(i+.5)*5.217/17,3.813,.292,5.217/17-.003,oak)
    for(let s of both){
       const x=-23.97+s*1.907
       L(x,showY+1.019,25.177,x,h+1.019,19.96,.047,white,6)
       for(let i=0;i<=6;i++)L(x,showY+3.114*i/6,25.177-i*5.217/6,x,showY+3.114*i/6+1.019,25.177-i*5.217/6,.034,zinc)
       const p=-23.983+s*2.351
       B(p,h+.492,15.057,.097,1.01,9.801,white)
       B(p,h+1.022,15.057,.137,.078,9.835,oak)
       for(let z of [10.187,13.186,16.662,19.898])B(p,h+1.541,z,.167,3.112,.176,white)
       B(p,h+3.047,15.037,.177,.247,9.897,white)
    }
    B(-23.978,h+.497,10.214,4.816,.991,.117,white)
    B(-23.978,h+1.019,10.214,4.871,.094,.148,oak)
    for(let i=0;i<9;i++)B(-23.972,h+3.047,10.221+i*1.209,4.872,.188,.155,white)
    const {label}=concertArt(k,m)
    B(-21.633,showY+1.529,15.029,.112,2.662,8.961,0x46535a)
    label(11,-21.561,showY+2.034,15.029,6.121,.584,PI*.5)
    if(lod)return
    for(let j=0;j<3;j++){
       const z=11.966+j*2.648
       R(-22.634,h,z,-22.634,h+.949,z,.059,pewter,7)
       B(-22.634,h+.94,z,1.113,.072,1.044,white)
       for(const s of both){
         B(-22.612,h+.49,z+.797*s,.541,.095,.458,white)
         B(-22.612,h+.761,z+.988*s,.513,.491,.072,0xd9d4c8)
         for(const t of both)L(-22.612+t*.244,h,z+.798*s,-22.612+t*.195,h+.467,z+.797*s,.027,zinc,5)
       }
    }
 }
 function fence(f,x,z,u,v,h,c,post,lod){
    const {cable:L}=f,len=hypot(x-u,z-v),n=Math.ceil(len/1.539)
    L(x,h+1.087,z,u,h+1.087,v,.044,c,5)
    if(lod)return
    L(x,h+.155,z,u,h+.155,v,.026,post,4)
    L(x,h+.623,z,u,h+.623,v,.019,post,4)
    for(let j=0;j<n;j++){
       const a=x+(u-x)*j/n,b=z+(v-z)*j/n
       L(a,h,b,a,h+1.094,b,.034,post,4)
    }
 }
 function concertFloor(k,f,m,lod){
    const {box:B}=k,{cable:L,poly}=f,Y=showY,near=!lod
    poly(rect(-26.534,-7,26.534,49.011),Y,0x646969,lod===2?m.flat:m.stone)
    const pBs=[[-26.459,-6.93],[26.459,-6.93],[26.459,48.932],[-26.459,48.932]]
    for(let i=0;i<pBs.length;i++)fence(f,...pBs[i],...wrap(pBs,i),Y,slate,iron,lod)
    for(let s of both){
       B(s*26.4,Y+1.621,37.391,3.45,3.235,22.571,0x898783)
       B(s*26.4,Y+3.35,37.391,3.69,.23,22.828,white)
       B(s*26.4,Y+1.621,3,3.45,3.235,9.8,0x8d9193)
       B(s*26.4,Y+3.351,3,3.59,.23,10.156,white)
    }
    if(lod===2)return
    // Front-of-house mixing console, facing the stage across the pit.
    k.group(-12.783,Y,20.71,-PI*.5,()=>{
       B(0,.22,0,7.855,.438,5.359,0x2e2e31)
       B(0,3.16,0,7.995,.209,5.538,cream)
       B(0,.733,-2.458,7.757,1.022,.183,dark)
       for(const t of both){
          B(t*3.831,.752,0,.157,1.019,5.119,ink)
          for(const j of both)B(t*3.818,1.765,j*2.556,.121,3.071,.121,slate)
       }
       if(!near)return
       B(0,1.041,-.674,5.653,1.197,1.196,dark)
       B(0,1.664,-.674,5.721,.073,1.253,slate,0,.139)
       for(let j=-2;j<=2;j++){
         const x=1.045*j
         B(x,1.928,-1.221,.764,.516,.123,black,0,-.095)
         B(x,1.926,-1.142,.714,.423,.062,0x355261,0,-.095)
         for(let i=-3;i<=3;i++){
            B(x+i*.103,1.712,-.389,.027,.019,.416,ink,0,.139)
            B(x+i*.103,1.735,-.407+.163*cos(i+j),.049,.044,.072,i%3?white:0xdb7038)
            B(x+i*.103,1.824,-.88,.047,.052,.047,i%3?0x60bec5:0xebc651)
         }
       }
    })
    for(const [x,z,w,h] of [[9.51,10.18,9.51,31.237],[9.51,10.18,12.394,10.18],[9.51,31.237,12.394,31.237]])fence(f,x,z,w,h,Y,pewter,iron,lod)
    if(!near)return
    for(let j=0;j<42;j++){
       const z=10.362+j*.503
       B(9.533,Y+.612,z,.084,.984,.441,0x3a3a3c)
       B(9.542,Y+.06,z,.571,.113,.452,iron)
       if(j%3===0)L(9.524,Y+.876,z,9.886,Y+.062,z,.046,slate,4)
    }
    for(const s of both){
       for(let i=0;i<4;i++){
          const z=29.322+5.152*i
          B(s*24.652,Y+1.461,z,.087,2.896,4.477,0x222a2b)
          for(let j=-4;j<=4;j++)B(s*24.591,Y+.468+.233*j+1.007,z,.075,.084,4.363,pewter,0,0,s*.114)
       }
    }
 }

 function concertBars(k,f,m,lod){
   const {box:B}=k
   if(lod===2)return
   const {label,lit}=concertArt(k,m)
   const choice=[10,7,10,4,8,9]
   for(let [i,p] of upperWall.slice(8).entries()){
      const [x,z,u,v]=p,s=v<0?1:-1,side=i===5
      const w=side?v-z:u-x,d=side?u-x:v-z
      k.group((x+u)*.5,showY,(z+v)*.5,side?-PI*.5:s>0?0:PI,()=>{
         B(0,.552,0,w,1.088,d,0xcbc7b6)
         B(0,1.119,0,w+.083,.152,d+.079,iron)
         B(0,2.968,0,w+.358,.182,d+.529,slate)
         B(0,2.772,d*.5+.213,w+.234,.278,.176,ink)
         B(0,2.409,-d*.5,w,.781,.157,0x283137)
         for(let q of both)B((w*.5-.102)*q,1.847,d*.5-.079,.108,2.277,.127,iron)
         B(0,3.142,d*.5-.067,3.91,.583,.151,ink)
         label(choice[i],0,3.137,d*.5+.026,3.814,.517)
         if(lod)return
         for(let j=0;j<w/.167;j++)B(-w*.5+.089+j*.167,.566,d*.5+.052,.044,.963,.086,0x958770)
         B(0,1.04,d*.5+.097,w,.049,.022,lit)
         B(0,2.726,d*.5+.31,w,.035,.054,lit)
         for(let j=0;j<3;j++){
            const h=1.291+.418*j
            B(0,h,-d*.5+.266,w-.231,.063,.447,oak)
            for(let a=0;a<Math.floor(w/.218)-2;a++){
                const x=-w*.5+.316+a*.218
                B(x,h+.176,-d*.5+.327,.113,.26,.119,[0x585830,0x71422d,0xb18244,0x778651][(a+j+i)%4])
                B(x,h+.323,-d*.5+.327,.053,.087,.056,0xc0b58e)
            }
         }
         for(const q of both){
            const x=q*w*.287
            B(x,1.457,d*.5-.33,.327,.43,.236,ink)
            B(x,1.691,d*.5-.33,.517,.353,.118,slate,0,-.082)
            B(x,1.687,d*.5-.262,.457,.291,.044,0x253946)
         }
      })
   }
 }
 function roofStep(x,z){
    if(x< -26.534||x>26.534||z< -7||z>49.011)return
    if(x>=-26.346&&x<=-21.571&&z>10.147&&z<=19.961)return showY+3.114
    if(abs(x+23.97)<1.904&&z>19.961&&z<25.177)
       return showY+3.114*min(17,1+Math.floor((25.177-z)/5.217*17))/17
    return showY
 }
 function roofBlock(x,z,eye){
    if(x< -26.205||x>26.205||z< -6.711||z>48.698)return true
    if(abs(x+23.97)<1.674&&z>19.831&&z<=25.453)return false
    if(eye>showY+3.371&&z>10.01&&z<=20.01&&x< -21.493){
       if(x< -26.071||x> -21.963||z<=10.502||z>19.684&&abs(x+23.97)>1.63)return true
       return x> -23.413&&[11.966,14.614,17.262].some(v=>abs(z-v)<1.172)
    }
    if(x< -23.92&&abs(z-3.751)<2.273)return true
    return upperWall.some(p=>inside(p,x,z))
 }

 const ids=['1090548','1090738','1087301','1087300','1077339']
 const LM=window.Landmarks||={}
 LM.seaport={
  label:'South Street Seaport',bins:ids,ignoreBins:ids,lon:-74.0016,lat:40.70555,north:-40.12,w:252,depth:226,h:51,lifts,walls:obstructions.slice(pods.length),
  phased:true,phaseMid:true,phaseFar:true,
  walk(x,z,eye){
   if(terrace(x,z,eye))return roofStep(x,z)
   const vessel=deckAt(x,z,eye,false)
   if(vessel!==undefined)return vessel
   if(x>=-31&&x<=38&&z>=-114&&z<=-64){
     const h=tinFloor(...tinPoint(x,z))
     if(h!=null)return h
   }
   if(x< -106||x>103||z< -109||z>67)return null
   if(x>=45-.39&&x<=47.76&&((z>=-37&&z<=-15)||(z>=-10.5&&z<=24.5)||(z>=29.5&&z<=50.5)))return H+.0335+.219*(1+min(3,Math.floor((x-44.605)/.79)))
   return (x===-77.4&&z>=-100.49&&z<=-50.6)||piers.some(p=>CityGeo.contains(p,x,z))?H:null
  },
  block(x,z,eye){
   if(terrace(x,z,eye))return roofBlock(x,z,eye)
   if(x> -28.71&&x< -27.682&&abs(z-3.751)<2.312)return true
   if(abs(x)<28&&z>=-45.6&&z<=53.5&&pods.some(p=>CityGeo.contains(p,x,z)))return true
   const vessel=deckAt(x,z,eye,true)
   if(vessel!==undefined)return vessel
   if(x>=-31&&x<=37&&z>=-111&&z<=-64&&tinSolid(...tinPoint(x,z)))return true
   if(x< -107||x>104||z< -110||z>68)return false
   if(poles.some(([a,b])=>(a-x)**2+(b-z)**2<.103))return true
   if(blockers.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r))return true
   return edges.some(([a,b])=>CityGeo.closest(a,b,x,z)[2]<.107)
  },
  build(k,b,lod=0){
   const m=supplies(k,lod),f=helpers(k,m)
   k.group(b.x,0,b.z,b.ry,()=>{
    const parts=[waterfront,stalls,pavilion,market,wavertree,ambrose,tug,crossings,concertDoors,concertFloor,stageHouse,concertPatio,stageInstruments,concertBars]
    for(const fn of parts){
      const draw=()=>fn(k,f,m,lod)
      if(k.phases)k.phases(Object.defineProperty(draw,'name',{value:fn.name}));else draw()
    }
   })
  }
 }
})()
