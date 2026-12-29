'use strict'
// Herald Square, an interpretation of the 2025 streetscape.
// Local +X = east along W 34th. Units are metres, S-facing edges run toward +X.
;(()=>{
 const L=window.Landmarks||={},origin={lon:-73.98760,lat:40.75015,north:29},cache=new WeakMap(),solids=new WeakMap()
 const pi=Math.PI,cream=0xd2c6b0,pale=0xe4dac6,stone=0xaba596,taupe=0x897967,brick=0x986150,slate=0x474c4b
 // The 34th Street pavement falls almost two metres on the last 38 m
 // toward Seventh Avenue. Keep the storefront base and the upper window
 // heads independent so the upper masonry stays on the survey datum.
 function grade(x){
   if(x>=-216)return 0
   return x>-229?(x+216)*.07177:-.93301+(x+229)*.0355
 }
 const {sin,cos,abs,min,max,hypot,sqrt,floor,atan2}=Math,turn=pi*2,sides=[-1,1]
 function steps(k,...jobs){if(k.phases)k.phases(...jobs);else for(let job of jobs)job()}
 // Local frames shared by the stone shell, display glazing, threshold
 // ramps, floor openings and movement tests. +v points into the street.
 const fronts=[[-35.27,16.22,-54.76,-34.27],[-157.85,25.853,-47.82,26.15],
      [-252.07,25.61,-157.85,25.853],[-253.73,-27.76,-253.88,23.12]]
      .map(([x,z,X,Z],id)=>{
         const yaw=atan2(z-Z,X-x),length=hypot(X-x,Z-z),c=cos(yaw),s=sin(yaw)
         x=(x+X)*.5;z=(z+Z)*.5
         const pt=(u,v=0)=>[x+c*u+s*v,z-s*u+c*v]
         const uv=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]
         return {x,z,yaw,id,length,c,s,pt,uv}
      })
 const gates=[],mainFloor=.389
 function entry(id,wall,u,width,door=1.037,recess=.081){
     const edge=fronts[wall],[x,z]=edge.pt(u)
     const g={...edge,id,wall,u,x,z,width,door,recess,base:grade(x),
        pt:(q=0,d=0)=>edge.pt(q+u,d),uv:(X,Z)=>{const [q,d]=edge.uv(X,Z);return[q-u,d]}}
     gates.push(g);return g
 }
 const broadway=entry('Broadway',0,-3.496,8.681,1.066,-.581)
 const north=entry('Broadway North',0,23.488,5.721,.984,-.131)
 const memorial=entry('Memorial',1,5.2391,11.172,1.127,-2.941)
 const east34=entry('34 East',1,44.874,5.706,.953,-.236)
 const west34=entry('34 West',2,-13.087,14.322,1.14,-.617)
 const seventh=entry('Seventh',3,0,14.421,1.172,-.591)
 const lanes=[
    [3,broadway,3,north,1],
    [9,memorial,6,east34,1],
    [5,west34,10],
    [4,seventh,4]
 ]
 function upperLine(front,j){
    return front===3?-1.826:front===2?grade(-204.96+j):0
 }
 function allot(front){
    const spans=[],row=lanes[front],end=fronts[front].length*.5
    let u=-end
    for(let i=0;i<row.length;i+=2){
       const n=row[i],portal=row[i+1],to=portal?portal.u-portal.width/2:end
       const w=(to-u)/n
       for(let j=0;j<n;j++)spans.push({x:u+(j+.5)*w,w})
       if(portal){
          spans.push({x:portal.u,w:portal.width,portal})
          u=portal.u+portal.width/2
       }
    }
    return spans
 }
 const stalls=fronts.map(o=>allot(o.id))
 const storeMetal=0x44342a,deepIron=0x202428,silver=0xb3ada2,ink=0x1f2527,copper=0x825835,
       bright=0xd3a96b,ivory=0xf2e8d5,lichen=0x556660,vine=0x657064,granite=0x825749
 const trimBoost=[.099,.201,.327,.167,.371,.261]
 const metal=0x293330,black=0x181d1e,brass=0xb18b54,bronze=0x6b5738,red=0xc20725,glass=0x394645
 const footprint=[[-235.96,-34.16],[-83.59,-33.76],[-60.51,-34.61],[-59.65,-32.38],[-54.76,-34.27],[-35.27,16.22],[-48.03,20.24],[-47.82,26.15],[-252.07,25.61],[-253.88,23.12],[-253.73,-27.76],[-235.96,-27.62]]
 const corner=[[-35.27,16.22],[-31.24,26.19],[-47.82,26.15],[-48.03,20.24]]
 // Roof plate turns simplified from the municipal tier survey.
 const tiers=[
 [0,47.8,footprint],
 [47.8,52.1,[[-236,-34],[-163,-34],[-163,-29],[-157,-29],[-157,-33.72],[-56,-33],[-37.6,15.2],[-51,20],[-51,25],[-157,25],[-157,21],[-163,21],[-163,25.66],[-251,25.61],[-253.78,23],[-253.71,-27.7],[-236,-27.7]]],
 [52.1,61.1,[[-236,-34],[-200,-33.9],[-200,-28],[-178,-28],[-178,-33.84],[-171,-33.84],[-171,-21],[-166,-21],[-166,10],[-170,10],[-170,25.75],[-251,25.63],[-253.78,23],[-253.7,-27.7],[-236,-27.7]]],
 [61.1,68.7,[[-252,-27.7],[-236,-27.7],[-236,-32],[-214,-32],[-214,-27],[-208,-27],[-208,-22],[-170,-22],[-170,21],[-202,21],[-202,18],[-216,18],[-216,23],[-252,22]]],
 [68.7,85.5,[[-249.3,-27.7],[-236,-27.7],[-236,-30],[-214,-30],[-214,-26],[-208,-26],[-208,-22],[-170,-22],[-170,20],[-177,20],[-177,18],[-202,18],[-202,20],[-223,20],[-223,19],[-249.3,19]]],
 [85.5,89.8,[[-247,-28],[-235,-28],[-235,-26],[-208,-26],[-208,-22],[-202,-22],[-202,-18],[-177,-18],[-177,-22],[-170,-22],[-170,20],[-177,20],[-177,16],[-202,16],[-202,20],[-223,20],[-223,18],[-247,18]]],
 [89.8,94.5,[[-242,-28],[-235,-28],[-235,-26],[-208,-26],[-208,-20],[-202,-20],[-202,-9],[-198,-9],[-198,16],[-216,16],[-216,21],[-223,21],[-223,8],[-216,8],[-216,-9],[-236,-9],[-236,-14],[-242,-14]]],
 [94.5,98.3,[[-242,-28],[-235,-28],[-235,-25],[-208,-25],[-208,-18],[-202,-18],[-202,-9],[-198,-9],[-198,10],[-203,10],[-203,-5],[-207,-5],[-207,-9],[-236,-9],[-236,-15],[-240,-15],[-240,-19],[-237,-19],[-237,-21],[-242,-21]]],
 [52.1,57,[[-132,6],[-80,6],[-80,16],[-62,16],[-62,23],[-86,23],[-86,18],[-95,18],[-95,14],[-132,14]]],
 [52.1,57,[[-87,-33],[-55.71,-33],[-53.7,-28.3],[-61,-25],[-61,-22],[-87,-22]]],
 [52.1,62.9,[[-153,-22],[-145,-22],[-145,14],[-153,14]]],
 [61.1,89.8,[[-170,-18],[-166,-18],[-166,-9],[-170,-9]]],
 [61.1,89.8,[[-170,0],[-166,0],[-166,10],[-170,10]]],
 [89.8,94.5,[[-170,-18],[-166,-18],[-166,-9],[-170,-9],[-170,0],[-166,0],[-166,10],[-170,10],[-170,16],[-181,16],[-181,-18]]],
 [0,22.06,corner]]
 function paint(k,c,r){
  const box=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
  const grad=(x,y,X,Y,...a)=>{let g=c.createLinearGradient(x,y,X,Y);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
  const label=(s,x,y,h,w,col,face='Georgia')=>{
   c.font=h+'px '+face;c.textBaseline='middle';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y,w)
  }
  const circle=(x,y,h,col)=>{c.beginPath();c.arc(x,y,h,0,2*pi);c.fillStyle=col;c.fill()}
  const captions=['R. H. MACY & CO.','MEMORIAL ENTRANCE','sunglass hut','H E R A L D    S Q U A R E',
   'W 34 ST','BROADWAY','WAFELS  &  DINGES','W 35 STREET','THE WORLD’S','LARGEST STORE','macy’s','macy’s',
   'THE NEW EDIT','F I N E    J E W E L R Y','B E A U T Y','BROADWAY  •  NEW YORK']
  captions.forEach((t,j)=>steps(k,function caption(){
   let x=j%4*512,y=Math.floor(j/4)*128
   if(j>=12){
    box(x,y,512,128,grad(x,y,x+120,y+128,'#566068','#2c3438','#343932'))
    for(let n=0;n<8;n++)for(let i=0;i<4;i++){
     box(x+11+n*63,y+5+i*32,32,22,'#121d2542')
     box(x+17+n*63,y+9+i*32,21,2,'#78899742')
    }
    for(let n=0;n<6;n++)if(r()<.77)box(x+21+n*83,y+96,54,2.25,'#ebce9366')
    return
   }
   box(x,y,512,128,j>=8&&j<=10?'#bd0828':j===6?'#f0b434':[4,5,7].includes(j)?'#145338':'#192121')
   label(t,x+256,y+66,j>=8&&j<=11?97:61,463,j===6?'#3f2520':j<2?'#f4ddae':'#fffaf0',j<2||j===12?'Georgia':'Arial')
  }))
  steps(k,function clock(){
   // Roman clock face, with a brass case and minute track in relief on site.
   c.save();c.translate(254,766)
   circle(0,0,254,'#795d35');circle(0,0,244,'#f6eed4');circle(0,0,223,'#24211d');circle(0,0,218,'#fff9e2')
   const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
   for(let j=0;j<60;j++){
    box(-2,-241,4,j%5===0?17:9,'#373227')
    if(j%5===0)label(numerals[j/5],0,-183,66,89,'#181818','Georgia')
    c.rotate(pi/30)
   }
   c.restore()
   // Corner bag copy wraps only the east face.
   box(512,512,512,512,grad(512,512,1040,956,'#dd3338','#bf1d2b','#aa1a20'))
   ;['THE','WORLD’S','LARGEST','STORE'].forEach((s,j)=>label(s,768,596+j*77,76,444,'#fffaf1','Arial'))
  })
  // Editorial abstractions behind upper display windows.
  for(let i=0;i<2;i++)steps(k,function marquee(){
   let x=1024+512*i
   c.save();c.translate(x,512)
   box(0,0,512,512,grad(0,0,512,512,...(i?['#f3ad60','#cb4037','#710922']:['#101720','#1d5153','#050b14'])))
   for(let j=0;j<25;j++){
    c.beginPath();c.arc(256,219,79+j*6,0,pi*2);c.lineWidth=j%3===0?6:1;c.strokeStyle=i?'#fff06c':'#d7a35d';c.stroke()
   }
   circle(256,219,114,i?'#c12a27':'#152126')
   label(i?'NYC':'GOLD',256,213,66,191,'#fff7db')
   label(i?'S T R E E T   S T Y L E':'THE  COLLECTION',256,459,26,418,'#fef8e6')
   c.restore()
  })
  for(let j=0;j<8;j++)steps(k,function shopWindow(){
   c.save();c.translate((j%4)*512,1024+Math.floor(j/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   box(0,0,512,512,grad(0,0,0,512,'#1c1917','#f2d7aa','#473734'))
   for(let i=0;i<4;i++){
    const x=i*128
    box(x,0,124,411,grad(x,0,x+124,0,'#3e3630','#8a6c56','#58432f'))
    for(let y=76;y<400;y+=64){
     box(x+7,y,110,3,'#fff9cd')
     for(let i=0;i<6;i++){
      let h=r()*19+25
      box(x+10+i*17,y+52-h,13,h,['#a7623d','#d6bb85','#3c3544','#d8c7b8','#973433'][Math.floor(r()*5)])
     }
     box(x+5,y+51,114,7,'#362822')
    }
   }
   if(j===0||j===4||j===5||j===7){
    // Alternate fashion-window vignettes and the luggage/jewelry department.
    const ruby=j===5||j===7
    box(0,0,512,512,grad(0,20,485,437,...(ruby?['#451826','#bc203d','#461b2b']:['#293737','#536968','#24272e'])))
    for(let i=0;i<21;i++){
      c.beginPath();c.arc(ruby?422:93,264,i*16+60,-pi,pi)
      c.lineWidth=i%3===0?3:1;c.strokeStyle='#ebce8d92';c.stroke()
    }
    box(35,59,442,301,'#12171789')
    label(ruby?'FALL IN NEW YORK':'THE CITY EDIT',256,157,45,384,'#fff9df')
    label('H E R A L D   S Q U A R E',256,209,15,316,'#d5ba8d','Arial')
    box(174,233,166,2,'#c5a577')
   }else if(j===1||j===3||j===6){
    box(63,20,388,401,grad(63,0,455,0,'#74514a','#d2b58b','#44332c'))
    box(101,113,306,7,'#262421')
    for(let i=0;i<15;i++){
     let x=100+18*i,col=['#d79c76','#29242a','#342626','#f2dcac','#641d26','#a8bdbd'][Math.floor(r()*6)]
     box(x+15,114,3,32,'#40372c');box(x,142,37,138+55*r(),col);box(x-5,154,49,77,col)
    }
   }
   for(let x of [83,257,430]){
    box(x,0,3,70,'#231c18');circle(x,66,22,'#fff7cf');circle(x,65,15,'#fffcf8')
   }
   box(0,400,512,112,grad(0,400,0,512,'#4c3b2d','#a79985'))
   box(0,0,512,512,grad(0,0,512,512,'#88c4d83f','#fff5df09','#14202a78','#85919e65'))
   if(j===2||j===3){
      const gold=j===3
      box(0,0,512,512,grad(0,0,476,446,...(gold?['#eab479','#9a4f36','#edc78e']:['#231622','#342a38','#0f4b62'])))
      for(let i=0;i<5;i++){
         circle(418-i*31,172+81*i,99+i*41,gold?'#76382729':'#12425b67')
      }
      for(let n=0;n<6;n++)box(31,21+n*6,323-n*33,1,'#f9e6cf6b')
      c.save();c.translate(242,243);c.rotate(gold?-.223:.167)
      box(-78,-31,156,23,gold?'#24120b':'#e7b781')
      for(let i of [-1,1]){
         const x=112*i
         c.beginPath();c.ellipse(x,0,101,87,.08*i,0,turn);c.fillStyle=gold?'#24120b':'#c19e65';c.fill()
         c.beginPath();c.ellipse(x,0,94,79,.08*i,0,turn)
         c.fillStyle=grad(0,-102,14,89,...(gold?['#665958','#232331','#121522']:['#eedcc5','#b06844','#4f2427','#322126']));c.fill()
         c.beginPath();c.arc(x,0,76,3.537,5.412);c.lineWidth=7;c.strokeStyle='#ffe6d777';c.stroke()
         box(x>0?197:-231,-41,37,18,gold?'#24120b':'#c49c61')
      }
      c.restore()
      label(gold?'GOLDEN HOUR':'GO BOLD',256,99,48,442,'#f8ebd9','Arial')
      label('sunglass hut',256,431,53,374,'#fffaf4')
      label('N E W   Y O R K',256,472,17,311,'#f6e9dd','Arial')
   }else if(j===4){
      box(0,0,512,512,'#10131b')
      const names=['T','O','Y','S','R','U','S'],colors=['#ef2866','#88b734','#f8901f','#2ba759','#2971d6','#f6a73a','#ef2963']
      for(let i=0;i<7;i++){
         c.save();c.translate(58+i*66,223);c.rotate(sin(i*3.797)*.174)
         if(i===4)c.scale(-1,1)
         c.font='bold 172px Arial';c.textAlign='center';c.fillStyle=colors[i];c.fillText(names[i],0,0,73)
         c.restore()
      }
      label('on 7',256,386,117,231,'#fafcfb','Arial')
   }else if(j===5){
      box(0,0,512,512,'#d3cfc3')
      for(let i=0;i<4;i++)label(['R.H.MACY & CO.','RECEIVING','GOODS  IN','NO  PARKING'][i],256,62+i*128,61,468,i===3?'#b41323':'#22201a','Arial')
   }else if(j===6){
      for(let t=0;t<13;t++)box(0,t*512/13,512,512/13+.54,t%2?'#edece3':'#bf2841')
      box(0,0,236,512*7/13,'#293752')
      for(let y=0;y<9;y++)for(let x=0;x<6-y%2;x++){
         const u=18+(x+(y%2)*.5)*39.8,v=16+30.3*y
         c.beginPath()
         for(let n=0;n<10;n++){
            const a=n*pi/5,R=n%2?3.2:7
            c.lineTo(u+sin(a)*R,v-cos(a)*R*1.39)
         }
         c.closePath();c.fillStyle='#fdfaf3';c.fill()
      }
   }else if(j===7){
      box(0,0,512,512,'#f6f0de')
      box(0,0,171,512,'#164486')
      box(342,0,170,512,'#ec7831')
      c.save();c.translate(256,239);c.scale(.64,1)
      for(let [j,col] of [[111,'#28487b'],[106,'#e8e2d7'],[99,'#28487b'],[75,'#efece4']])circle(0,0,j,col)
      for(let i=0;i<48;i++){
         c.rotate(pi/24)
         box(-1,81,i%5?3:6,11,'#f8f2d7')
      }
      for(let s of sides){
         box(s*47-7,-19,14,48,'#254575');circle(s*47,-33,9,'#254575')
         box(s*47-8,26,6,31,'#254575');box(s*47+1,26,6,31,'#254575')
      }
      box(-29,-32,58,57,'#254575')
      c.rotate(pi*.25)
      for(let i=0;i<4;i++){
         c.rotate(pi*.5)
         box(-4,-25,8,21,'#e8ddd2')
      }
      c.rotate(-pi*.25)
      label('1625',0,134,28,131,'#28487b','Arial');c.restore()
   }
   c.restore()
  })
 }
 function pattern(k,c,r,type){
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)steps(k,function sash(){
   c.save();c.translate(i*256,j*256)
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   if(type===0){
    rect(0,0,256,256,'#a47865')
    for(let y=0;y<256;y+=8)for(let n=0;n<14;n++){
     const x=n*20-(y%16?10:0)
     rect(x,y,19,7,['#995845','#924c3b','#9b5748','#814939'][Math.floor(r()*4)])
    }
   }else{
    rect(0,0,256,256,'#bdb5a7')
    for(let y=0;y<256;y+=32)rect(0,y,256,1,'#988f81')
   }
   for(let x of [15,133]){
    rect(x,25,108,222,'#796c5d');rect(x+5,26,99,219,'#221f1f')
    let g=c.createLinearGradient(0,40,0,225)
    g.addColorStop(0,'#191e20');g.addColorStop(1,r()<.21?'#988871':['#374348','#3b454a','#515658'][i])
    rect(x+10,33,89,203,g)
    if(type===2){
     for(let y=33;y<236;y+=8)rect(x+10,y,89,4,'#5a6060')
    }
    for(let u of [38,67])rect(x+u,30,3,211,'#131e20')
    for(let v of [76,144,192])rect(x+5,v,97,5,'#171c1c')
    rect(x-3,243,112,9,'#ded1b8')
    rect(x+5,26,98,16,'#090c0e4e')
   }
   c.restore()
  })
 }
 function materials(k,next){
  if(cache.has(k.shared))return next()
  const T=k.T,r=k.rng(8101),tex=(w,h,f)=>typeof document==='undefined'?null:k.tex(w,h,g=>steps(k,function initialArt(){f(g)}),true)
  const page=new T.MeshBasicMaterial({map:tex(1536,1536,c=>{c.scale(.75,.75);paint(k,c,r)})})
  const panes=[0,1,2].map(i=>{
   let t=tex(576,768,c=>{c.scale(.75,.75);pattern(k,c,r,i)})
   if(t)t.wrapS=t.wrapT=T.RepeatWrapping
   return new T.MeshStandardMaterial({map:t,roughness:.69})
  })
  const polished=new T.MeshStandardMaterial({color:0xb98d4a,roughness:.27,metalness:.49,emissive:0x432605,emissiveIntensity:.21})
  const shine=new T.MeshStandardMaterial({color:0xb8e2eb,transparent:true,opacity:.16,depthWrite:false,roughness:.17})
  const milk=new T.MeshBasicMaterial({color:0xfff9ee}),amber=new T.MeshBasicMaterial({color:0xffeab6})
  const enamel=new T.MeshStandardMaterial({color:red,emissive:0xd80820,emissiveIntensity:.35,roughness:.3})
  const garden=window.BroadwayGarden?.(k)
  const plaza=garden?.binder||new T.MeshStandardMaterial({vertexColors:true})
  for(let mat of [page,shine,plaza,...panes])mat.userData.noShadow=true
  // The plaza and the store may both approach during the same flight.
  // Publish only a complete set. If the other site finishes first,
  // neither its shared garden nor its atlas belongs to this job.
  let privateArt=true
  function discard(){
   if(!privateArt)return
   privateArt=false
   for(const mat of [page,...panes,polished,shine,milk,amber,enamel]){
     mat.map?.dispose();mat.dispose()
   }
   if(!garden?.binder)plaza.dispose()
  }
  k.onStageCancel?.(discard)
  steps(k,function readyAtlas(){
    if(cache.has(k.shared))return discard()
    privateArt=false
    cache.set(k.shared,{page,panes,polished,shine,milk,amber,enamel,plaza,garden,g:new T.PlaneGeometry(),M:new T.Matrix4(),T})
    if(page.map)k.prepare?.queueTexture?.(page.map)
  },next)
 }
 function mass(k,points,lo,hi,color,decks,lod){
  if(points===footprint)lo=-2.53
  const lid=decks?.plate(points,hi,points===corner?1015220:1015219,{type:0,secondary:hi<89,year:1902})
  const detailed=(points===footprint||points===corner)&&!lod
  if(lid||detailed){
    // Rebuild the vertical reveal without the extruded geometry's lid.
    // A longitudinal wall continues around the chamfers and light courts.
    const {T}=k,p=[],u=[],cols=[],idx=[],shade=new T.Color(color)
    const area=points.reduce((s,[x,z],i)=>{const [X,Z]=points[(i+1)%points.length];return s+x*Z-z*X},0)
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],[X,Z]=points[(i+1)%points.length]
      const w=Math.hypot(X-x,Z-z),n=p.length/3
      if(w<.01)continue
      // The three public walls below the sill are recessed fronts with
      // real doors. The freight side and light wells stay closed to grade.
      const raised=points===corner?i<2:i===4||i===7||i===9
      const y=detailed&&raised?(points===corner?4.562:i===4?6.211:10.321):lo
      p.push(x,y,z,X,y,Z,X,hi,Z,x,hi,z)
      u.push(0,y,w,y,w,hi,0,hi)
      for(let j=0;j<4;j++)cols.push(shade.r,shade.g,shade.b)
      if(area>0)idx.push(n,n+2,n+1,n+2,n,n+3)
      else idx.push(n,n+1,n+2,n+2,n+3,n)
    }
    if(!lid){
      const N=p.length/3
      const caps=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[])
      for(let [x,z] of points){p.push(x,hi,z);u.push(x,z);cols.push(shade.r,shade.g,shade.b)}
      for(let [a,b,c] of caps)idx.push(N+a,N+c,N+b)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    g.setIndex(idx);g.computeVertexNormals()
    k.add(g,lod===2&&hi-lo>8&&k.longWall?k.longWall:color)
    return
  }
  const old=solids.get(points)
  if(old){k.add(old,color);return}
  const T=k.T
  let shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  let g=new T.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false})
  g.rotateX(-pi/2);g.translate(0,lo,0);solids.set(points,g);k.add(g,color)
 }
 // Thin geometric storefront lettering. Individual letters have side walls
 // and the star stands clear of its brackets even from below the canopy.
 function cutouts(T){
  const shape=()=>new T.Shape(),fig=[]
  function polygon(points){let q=shape();q.moveTo(...points[0]);for(let i=1;i<points.length;i++)q.lineTo(...points[i]);q.closePath();return q}
  const glyph=paths=>new T.ExtrudeGeometry(paths,{depth:.085,bevelEnabled:false,curveSegments:5})
  let star=shape()
  for(let i=0;i<10;i++){
   let a=pi*i/5,r=i%2?.295:.716
   if(i===0)star.moveTo(.714,.648+r);else star.lineTo(.714+r*Math.sin(a),.648+r*Math.cos(a))
  }
  let m=shape()
  m.moveTo(0,0);m.lineTo(0,1);m.lineTo(.103,1);m.lineTo(.103,.82)
  m.bezierCurveTo(.255,1.086,.571,1.078,.702,.834)
  m.bezierCurveTo(.865,1.142,1.415,1.052,1.415,.581)
  m.lineTo(1.415,0);m.lineTo(1.305,0);m.lineTo(1.305,.61)
  m.bezierCurveTo(1.293,1.032,.765,1.047,.765,.57);m.lineTo(.765,0);m.lineTo(.653,0);m.lineTo(.653,.61)
  m.bezierCurveTo(.632,1.036,.102,1.027,.102,.57);m.lineTo(.102,0);m.closePath();fig.push(m)
  const a=shape();a.absarc(2.059,.499,.501,0,pi*2)
  const hole=new T.Path();hole.absarc(2.059,.499,.397,0,pi*2,true);a.holes.push(hole);fig.push(a)
  fig.push(polygon([[2.462,0],[2.563,0],[2.563,1],[2.462,1]]))
  const c=shape()
  c.absarc(3.197,.5,.505,.62,2*pi-.62);c.absarc(3.197,.5,.395,2*pi-.62,.62,true);c.closePath();fig.push(c)
  fig.push(polygon([[3.645,1],[3.767,1],[4.139,.163],[4.495,1],[4.619,1],[4.006,-.451],[3.881,-.451],[4.078,.01]]))
  fig.push(polygon([[4.698,.951],[4.744,1.356],[4.894,1.356],[4.781,.951]]))
  const s=shape()
  s.moveTo(5.665,.855);s.bezierCurveTo(5.273,1.189,4.748,.84,5.037,.571)
  s.bezierCurveTo(5.161,.439,5.58,.446,5.58,.245);s.bezierCurveTo(5.58,.051,5.217,.029,5.025,.218)
  s.lineTo(4.949,.12);s.bezierCurveTo(5.23,-.133,5.702,-.013,5.702,.246)
  s.bezierCurveTo(5.702,.573,5.104,.527,5.09,.745);s.bezierCurveTo(5.086,.908,5.344,.987,5.587,.767);s.closePath();fig.push(s)
  return {star:glyph(star),name:glyph(fig)}
 }
 // Clock hands share the same accelerated day at the shop and monument.
 // Named material batches preserve working pivots after the kit has already
 // transformed each mesh into world coordinates.
 const clockGroups=new WeakMap()
 function cityClock(t){
   const time=(t||0)-22,period=210
   const hour=11+floor(time/period)
   const phase=time-(hour-11)*period
   const count=(hour-1)%12+1,hit=phase/1.739,j=floor(hit)
   const strike=hit-j
   const u=strike<.515?strike/.515:1-(strike-.515)/.485
   const swing=j<count?u*u*(3-2*u):0
   const face=hour+phase/period
   return {minute:-turn*face,hour:-turn*face/12,left:j%2?0:swing,right:j%2?swing:0,lit:swing>.757}
 }
 function pivot(k,m,which,base){
    const cache=m.axes??=new Map(),A=k.frame().clone(),e=A.elements
    const id=which+'-'+[e[0],e[8],e[12],e[13],e[14]].map(x=>x.toFixed(4)).join(':')
    if(cache.has(id))return cache.get(id)
    const material=which==='hour'||which==='minute'?new k.T.MeshBasicMaterial({color:0x181715}):base.clone()
    if(base){
       material.onBeforeCompile=base.onBeforeCompile
       material.customProgramCacheKey=base.customProgramCacheKey
    }
    material.userData.heraldMotion={clock:k.time||{value:0},which,A,B:A.clone().invert(),M:new k.T.Matrix4()}
    material.userData.noShadow=true
    cache.set(id,material);return material
 }
 function prepareClock(group){
    let moving=clockGroups.get(group)
    if(!moving){
       const parts=group.children.filter(o=>o.material?.userData?.heraldMotion)
       clockGroups.set(group,moving={parts,last:null})
    }
    if(!moving.parts.length)return
    const t=moving.parts[0].material.userData.heraldMotion.clock.value
    if(t===moving.last)return
    moving.last=t
    const pose=cityClock(t)
    for(let o of moving.parts){
       const {which,A,B,M}=o.material.userData.heraldMotion
       if(which==='eyes'){
          o.material.color.set(pose.lit?0x63fa62:0x13332a)
          continue
       }
       if(which==='left'||which==='right')M.makeRotationY(pose[which]*.485*(which==='left'?1:-1))
       else M.makeRotationZ(pose[which])
       o.matrix.multiplyMatrices(A,M).multiply(B)
       o.matrixWorldNeedsUpdate=true
    }
 }
 function api(k,lod){
  const B=k.box,P=k.plane,R=k.rod,m=cache.get(k.shared),{T,M,g}=m
  function face(x,z,X,Z,fn){
   k.group((x+X)*.5,0,(z+Z)*.5,Math.atan2(z-Z,X-x),()=>fn(Math.hypot(X-x,Z-z)))
  }
  function uv(x,y,z,w,h,mat,u,v,U,V){
   for(let j=0;j<4;j++)g.attributes.uv.setXY(j,j%2?U:u,j>1?v:V)
   k.add(g,mat,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  function panel(x,y,z,w,h,i){
   const small=i<16,slot=i-16,top=small?Math.floor(i/4)*128:512+Math.floor(slot/4)*512,lo=i%4*512
   uv(x,y,z,w,h,m.page,(lo+4)/2048,1-(top+(small?124:508))/2048,(lo+508)/2048,1-(top+4)/2048)
  }
  function brand(x,y,z,height,white=false){
   if(lod){panel(x,y,z,height*6.38,height*1.44,white?10:11);return}
   m.brand||=cutouts(T)
   if(!white)k.add(m.brand.star,m.enamel,M.makeScale(height,height,height).setPosition(x-3.663*height,y-.532*height,z))
   k.add(m.brand.name,m.milk,M.makeScale(height,height,height).setPosition(x-(white?2.85:2.033)*height,y-.486*height,z))
  }
  function dial(x,y,z,d){
   k.group(x,y,z,0,()=>{
    R(0,0,-.286,0,0,-.011,d*.509,m.polished,30)
    const circle=new T.CircleGeometry(d*.485,32)
    const at=circle.attributes.uv
    for(let i=0;i<at.count;i++)at.setXY(i,(at.getX(i)*492+9)/2048,1-(1012-at.getY(i)*492)/2048)
    const enamel=m.clockFace??=new T.MeshStandardMaterial({map:m.page.map,roughness:.57,emissiveMap:m.page.map,emissive:0xfff1c2,emissiveIntensity:.261})
    k.add(circle,enamel)
    if(!lod){
       for(let [which,len,w,Z] of [['minute',.406,.017,.023],['hour',.291,.028,.057]]){
          const hand=pivot(k,m,which)
          const h=len*d
          B(0,h*.387,Z,w*d,h*1.174,.021,hand)
          B(0,h*.719,Z,w*d*1.727,h*.181,.024,hand)
          R(0,-h*.152,Z-.009,0,-h*.152,Z+.016,w*d*1.356,hand,9)
          for(let s of sides)B(s*w*d*.728,h*.845,Z,w*d*.524,h*.186,.029,hand,0,0,s*.423)
       }
    }else for(let [len,angle] of [[.36,-1.033],[.291,.97]])B(-Math.sin(angle)*d*len*.42,Math.cos(angle)*d*len*.42,.044,d*.027,len*d,.04,black,0,0,angle)
    R(0,0,.012,0,0,.092,d*.043,m.polished,12)
   })
  }
  function arcade(w,y,count,h){
   const bw=w/count,r=bw*.348
   for(let i=0;i<count;i++){
    let x=(i+.5)*bw-w*.5
    B(x,y+(h-r)*.5,.21,r*2,h-r,.121,glass)
    const g=new T.CircleGeometry(r,14,0,pi)
    k.add(g,glass,M.makeTranslation(x,y+h-r,.271))
    k.add(new T.RingGeometry(r,r+.22,14,1,0,pi),pale,M.makeTranslation(x,y+h-r,.304))
    B(x,y+h-.01,.318,.28,.426,.148,pale)
    B(x,y+h*.5,.314,.059,h,.085,black);B(x,y+h-r,.308,r*2,.083,.078,black)
   }
  }
  function cornice(w,y,deep=1){
   for(let [height,shift,depth,col] of [[.29,-.53,.39,taupe],[.441,-.19,.62,cream],[.177,.135,.878,pale],[.144,.285,.95,stone]]){
    B(0,y+shift,depth*deep*.41,w+.08,height,depth*deep,col)
   }
  }
  return {B,R,P,m,T,face,panel,dial,brand,uv,arcade,cornice}
 }
 function standardFront(k,a,lod,w,y,h,n,rows,t){
  const {B,P,m,uv}=a,bw=w/n
  uv(0,y+h*.5,.064,w,h,m.panes[t],0,0,n/3,rows/4)
  B(0,y+h-.167,.132,w,.291,.351,stone)
  if(!lod){
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*w
    B(x,y+h*.5,.145,j%4?.256:.5,h,.244,t===0?brick:stone)
    if(t===0&&!(j%4))B(x,y+h-.463,.207,.62,.479,.367,pale)
   }
   for(let j=1;j<rows;j++)B(0,y+h*j/rows,.135,w,.101,.236,t===0?taupe:stone)
  }
 }
 // Keep the roof lines, red wrap and six public openings aligned when
 // the streamed, walkable facades hand off to the block silhouette.
 function middleFront(k,a,id){
    const {B,m,uv,arcade,cornice,brand,panel,dial}=a
    const f=fronts[id],w=f.length
    const classic=id<2,n=[8,21,18,11][id]
    k.group(f.x,0,f.z,f.yaw,()=>{
       const bottom=classic?.027:-2.428
       B(0,(10.611+bottom)/2,.073,w,10.611-bottom,.213,metal)
       for(let j=0;j<n;j++){
          const u=w*((j+.5)/n-.5),height=upperLine(id,u)
          panel(u,2.711+height*.5,.213,w/n-.357,4.963-height,20+j%2)
          panel(u,8.312,.221,w/n-.423,4.013,12+j%4)
          B(u-w*.5/n,5.19+height*.5,.354,.397,10.411-height,.712,classic?cream:stone)
       }
       cornice(w,10.887)
       if(id===0){
          B(0,23.924,.088,w,25.51,.172,cream)
          for(let i=0;i<8;i++){
             const outer=i===0||i===7,bay=outer?4.94:5.61
             const u=outer?Math.sign(i-3)*(w/2-2.737):(i-3.5)*6.992
             const depth=outer?.212:1.572
             B(u,26.611,depth*.5,bay,20.631,depth,outer?brick:lichen)
             uv(u,26.672,depth+.038,bay-.267,20.348,m.panes[1],0,0,1/3,3/4)
             uv(u,13.817,.214,bay-.189,3.744,m.panes[0],0,0,1/3,1/4)
             for(let j=0;j<3;j++)B(u,16.917+j*6.681,depth+.137,bay,.623,.357,lichen)
          }
          for(let j=-2;j<=2;j++)B(j*6.992,26.688,.683,1.364,20.354,1.481,pale)
          cornice(w,16.22)
       }else standardFront(k,a,1,w,11.337,classic?26.224:40.68,n,classic?5:8,classic?0:1)
       if(classic){
          cornice(w,37.973,.784)
          B(0,41.611,.099,w,6.616,.209,cream)
          arcade(w,38.623,id?42:8,4.918)
          cornice(w,45.126,1.353)
          B(0,46.602,.188,w,1.651,.241,stone)
          B(0,47.397,.347,w,.219,.562,cream)
       }
       for(let g of gates)if(g.wall===id)k.group(g.u,g.base,0,0,()=>{
          const w=g.width
          if(g===memorial){
             B(0,7.223,.322,w,14.081,1.947,granite)
             B(0,3.631,1.369,6.263,7.238,.241,black)
             dial(0,10.78,1.928,2.46)
          }else{
             B(0,4.482,1.841,w,.644,3.717,metal)
             brand(0,5.477,3.673,min(1.121,w*.103))
             if(g===broadway){
                B(0,9.027,2.033,3.146,3.163,3.161,brass)
                dial(0,9.034,3.724,2.731)
             }
          }
       })
       if(id===2)for(let x of [9.14,34.17]){
          B(x,15.618,.407,10.1,17.72,.415,bronze)
          panel(x,15.621,.671,9.91,17.529,x>20?18:19)
       }
       if(id===3){
          B(16.96,16.79,.455,16.91,18.976,.693,black)
          panel(16.96,16.79,.835,16.573,18.713,18)
          brand(16.96,6.237,1.156,1.271)
       }
    })
 }
 function flags(k,a,n,w,city=false){
  const {T,R,m}=a
  const cloth=m.cloth??=new T.MeshStandardMaterial({map:m.page.map,roughness:.84,side:T.DoubleSide})
  cloth.userData.noShadow=true
  for(let i=0;i<n;i++){
   const x=(i+.5)*w/n-w*.5
   R(x,10.756,.303,x,13.612,4.812,.044,brass,7)
   R(x,13.608,4.81,x,13.716,4.954,.083,m.polished,7)
   const turn=.43+.205*sin(i*6.1),cs=cos(turn),sn=sin(turn)
   const point=(u,v)=>{
    const t=u*2.465,d=.293*sin(u*7.111+i+.67*v)*u+.102*u*sin(13.5*u+v-i)
    return [x+t*cs+d*sn,13.512-v*1.499-u*u*(.312+sin(i*.733)*.121)+.105*d,4.738-v*1.106+t*sn-d*cs]
   }
   const g=new T.BufferGeometry()
   const p=[],idx=[],uv=[],slot=city&&(i===1||i===4)?3:2
   for(let j=0;j<=5;j++)for(let n=0;n<=11;n++){
      const u=n/11,v=j/5,h=j*12+n
      p.push(...point(u,v))
      uv.push((slot*512+2+u*508)/2048,(510-v*508)/2048)
      if(n<11&&j<5)idx.push(h,h+12,h+13,h,h+13,h+1)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   g.computeVertexNormals();k.add(g,cloth);g.dispose()
  }
 }
 function optics(a,u){
    const {B,G,E,O,R,P,finish,m,tablet,panel}=a,n=u>13?5:3
    const step=u/n,y=4.746
    for(let j=0;j<n;j++){
       const x=(j+.5)*step-u*.5,center=step*.5
       G(x,0,0,0,()=>{
          const door=j===n-2,picture=22+j%2
          B(0,2.484,-1.223,step,5.071,.161,0x212123)
          B(0,.124,-.337,step,.364,1.536,deepIron)
          B(0,y-.136,-.296,step,.459,1.861,0x292626)
          B(0,y-.387,-.318,step-.247,.078,.128,m.milk)
          for(let t of sides){
             const r=t*(center-.164)
             B(r,2.311,-.39,.227,4.783,1.897,0x12131a)
             B(r,2.473,.561,.282,5.003,.169,black)
          }
          if(door){
             panel(0,2.113,-1.096,step-.301,3.702,20)
             for(let t of sides){
                B(t*.053,1.822,.397,.092,3.107,.129,0x3a3532)
                R(t*.161,.977,.488,t*.161,1.698,.488,.026,finish.badge,7)
                B(t*.157,1.041,.421,.213,.068,.18,bronze)
                B(t*.157,1.639,.421,.213,.068,.18,bronze)
             }
             B(0,3.338,.423,step,.176,.17,black)
             panel(0,3.827,.349,1.382,.313,2)
          }else{
             B(0,.482,-.329,step-.096,.711,1.317,slate)
             B(0,.853,-.331,step-.178,.108,1.496,0xe0d1b5)
             panel(0,2.721,-1.097,step-.452,3.36,picture)
             for(let t=-2;t<=2;t++){
                const x=t*(step-.683)/5,h=1.316+.421*sin(t*3.823+j*.717)
                const z=.039*cos(t*3.121)-.067
                B(x,(.917+h)/2,z,.383,h-.917,.42,t%2?0xdbcab0:0x222023)
                B(x,h,z,.397,.038,.418,m.milk)
                if(!a.near&&t%2)continue
                G(x,h+.11,z,t*.147,()=>{
                   const c=t%2?finish.badge:0x432d2c
                   for(let i of sides){
                      E(i*.071,0,.121,.123,.113,.024,t%2?0x253240:0x4f301d)
                      O(i*.071,0,.127,.126,.113,.141,c)
                      B(i*.128,-.008,.048,.014,.017,.164,c,i*.086)
                   }
                   B(0,.023,.127,.035,.011,.017,c)
                   B(0,-.063,.022,.029,.108,.025,slate)
                })
             }
          }
          P(0,2.362,.423,step-.326,4.431,finish.glass)
          B(0,.243,.499,step,.349,.094,0x111517)
       })
    }
 }
 function holdout(k,a,lod){
    const {B,R,G,m,face,panel,brand,Q}=a
    const base=11.437,h=15.834,top=base+h
    const white=0xdedbd1,scarlet=0xb9202e,dark=0x151519
    // The 2025 red wrap faced two directions. Its crown rose beyond
    // the small parcel's roof. Finish the back as a mounted sign too.
    for(let [i,[x,z,X,Z]] of [[-47.82,26.15,-31.24,26.19],[-31.24,26.19,-35.27,16.22]].entries()){
       face(x,z,X,Z,w=>{
          const side=i?-1:1,W=w/2
          B(0,8.171,.163,w,6.289,.391,white)
          B(0,5.619,.39,w+.251,2.054,.731,dark)
          B(0,11.264,.324,w+.22,.64,.378,dark)
          B(0,10.475,.341,w+.121,1.167,.603,white)
          const lanes=i?5:7
          for(let j=0;j<lanes;j++){
             const u=w*((j+.5)/lanes-.5)
             const span=w/lanes
             B(u,8.289,.396,span-.286,3.408,.159,dark)
             if(!lod){
                a.sheet(u,8.306,.487,span-.412,3.292,j+121)
                B(u,8.283,.539,.057,3.347,.078,metal)
                B(u,9.439,.571,span-.321,.081,.096,black)
                if(j%2===0)B(u-side*span*.317,8.232,.558,.586,3.373,.183,white)
             }
          }
          B(.373*side,5.621,.513,w+.85,2.169,.652,0x111116)
          panel(.283*side,5.641,.853,w*.514,1.322,2)
          if(!lod){
             const mark=-w*.283+.283*side
             R(mark,5.609,.831,mark,5.609,.957,.508,slate,22)
             for(let j=0;j<4;j++)a.O(mark,5.609,.979,.766-j*.177,.766-j*.177,.683,silver)
             optics(a,w)
          }else B(0,2.311,.123,w,4.659,.36,black)
          const size=w+.924,shift=side*.422
          B(shift,base+h/2,.332,size,h,.421,scarlet)
          if(i)panel(shift,base+h/2,.556,size-.104,h-.096,17)
          if(lod){
             brand(0,base+2.817,.663,w*.137,true)
          }else{
             // Sheet joints and rolled aluminum clips.
             for(let j=0;j<=4;j++){
                const y=base+j*h/4
                B(shift,y,.573,size+.036,j&&j<4?.018:.061,.024,j&&j<4?0x8e1821:silver)
             }
             for(let j=0;j<=4;j++){
                const u=shift+size*(j/4-.5)
                B(u,base+h/2,.589,j&&j<4?.014:.048,h+.057,.019,j&&j<4?0x9a1a24:silver)
             }
             const nameHeight=w*(i?.113:.142)
             brand(i?.951:.251,base+(i?1.911:3.179),.628,nameHeight,true)
             const H=i?1.403:6.365
             const px=i?-3.296:.403,py=i?base+1.907:base+10.593
             k.add(m.brand.star,m.milk,m.M.makeScale(H,H,1.189).setPosition(px-.714*H,py-.648*H,.641))
             for(let j=0;j<4;j++){
                const u=w*((j+.5)*.25-.5)
                B(u,24.602,-.034,.124,6.223,.222,silver)
                R(u,22.137,-2.155,u,25.091,-.074,.081,metal,6)
             }
          }
          B(shift,top+.967,.248,size-.053,1.921,.341,white)
          if(!lod){
             for(let j=0;j<13;j++){
                const u=shift+size*(j/13-.5),U=u+size/13
                const h0=top+2.448+.502*cos(.722*j)+.221*sin(j*1.371)
                const h1=top+2.448+.502*cos(.722*(j+1))+.221*sin((j+1)*1.371)
                const A=[u,top+1.907,.383],C=[U,top+1.907,.383],D=[U,h1,.383],E=[u,h0,.383]
                Q(A,C,D,E,white);Q(C,A,E,D,white)
             }
             if(!i)for(let t of [-1,1]){
                const pt=a=>[.111+3.22*cos(a),top+.842+5.317*sin(a),-.914+.831*t]
                for(let j=0;j<24;j++)R(...pt(pi*j/24),...pt(pi*(j+1)/24),.086,0xc2c1b9,7)
             }
          }
       })
    }
 }
 function returns(k,a,lod){
    const {B,R,P,m,face,panel,cornice,uv}=a
    const stone=k.finish('limestone')
    const small=(x,y,z,w,h,line)=>{
       const l=516,t=1540+line*128
       uv(x,y,z,w,h,m.page,l/2048,1-(t+119)/2048,(l+504)/2048,1-t/2048)
    }
    // The Sixth Avenue return is stone, with closely spaced black bars
    // and a continuous historic manufacturer's band over the recesses.
    face(-60.51,-34.61,-83.59,-33.76,w=>steps(k,function eastService(){
       B(0,5.411,.139,w,10.853,.311,stone)
       standardFront(k,a,lod,w,11.342,26.349,4,5,0)
       B(0,41.439,.064,w,7.476,.147,pale)
       if(lod)return
       a.arcade(w,38.601,8,5.184)
       cornice(w,45.188,1.073)
       cornice(w,11.081)
       for(let i=0;i<5;i++){
          const u=w*((i+.5)/5-.5)
          B(u,3.693,.318,1.644,4.227,.114,black)
          a.sheet(u,3.688,.396,1.537,4.092,165+i)
          for(let j=-6;j<=6;j++)P(u+j*.118,3.708,.429,.048,4.163,metal)
          for(let j of [-1,0,1])P(u,3.699+1.096*j,.436,1.589,.057,black)
          B(u,1.521,.387,1.816,.143,.467,taupe)
          B(u,5.81,.396,1.887,.163,.476,cream)
          a.arch(u,4.349,.437,.719,.046,.135,metal,13)
       }
       for(let y of [6.283,7.411,7.694]){
          B(0,y,.441,w,.168,.378,0x645d50)
          B(0,y+.079,.51,w,.099,.434,cream)
       }
       for(let i=0;i<77;i++)B(w*((i+.5)/77-.5),7.793,.604,.173,.157,.218,pale)
       small(0,6.908,.376,8.281,.754,0)
    }))
    const bays=24
    face(-83.59,-33.76,-235.96,-34.16,w=>{
       const span=w/bays
       steps(k,function northOrders(){
          standardFront(k,a,lod,w,7.498,40.133,29,8,2)
          B(0,7.083,.182,w,.892,.378,slate)
          B(0,7.49,.293,w,.151,.417,stone)
          B(0,6.769,.363,w,.237,.667,metal)
          if(!lod)for(let i=0;i<29;i++){
             const u=w*((i+.5)/29-.5)
             for(let t of sides)B(u+t*1.891,27.492,.183,.109,39.328,.206,slate)
          }
       })
       for(let i=0;i<bays;i++)steps(k,function loadingBay(){
          const x=(i+.5)*span-w*.5
          const base=grade(-159.775-x)
          const shadow=0x30363a,wall=i<12?stone:0x76695e
          k.group(x,base,0,0,()=>{
             B(0,3.272-base/2,.177,span,6.738-base,.323,wall)
             if(lod){
                B(0,2.393,.364,4.717,4.826,.131,slate)
                return
             }
             const service=i===2||i===9||i===12||i===16||i===21
             const w=service?2.043:i%3===1?3.327:4.512,h=service?2.924:4.396
             B(0,h/2,.376,w+.246,h+.139,.162,deepIron)
             B(0,h/2,.441,w,h,.121,0x5b5b5a)
             B(0,.141,.527,w,.254,.119,metal)
             if(service){
                for(let t of sides){
                   B(t*.489,1.901,.552,.571,.937,.081,0x232526)
                   a.sheet(t*.489,1.907,.611,.478,.842,172+i+t)
                   B(t*.481,1.216,.67,.749,.068,.077,0xa09b8e)
                   B(t*.043,1.371,.593,.051,2.709,.073,bronze)
                   B(t*1.219,2.008,.452,.236,4.056,.318,wall)
                }
                small(0,3.589,.428,1.971,.414,1)
                B(0,4.187,.806,3.655,.174,1.359,metal)
                for(let s of sides)R(1.358*s,4.221,1.383,1.358*s,5.028,.385,.031,metal,5)
             }else{
                const slats=a.near?32:19
                for(let j=0;j<slats;j++){
                   const y=(j+.5)*h/slats
                   P(0,y,.517,w,.029,shadow)
                   if(a.near&&!(j%2))P(0,y+.026,.531,w,.012,0x767676)
                }
                B(0,h+.23,.514,w+.536,.383,.561,metal)
                for(let t of sides){
                   const u=t*(w/2+.094)
                   B(u,h/2,.491,.148,h+.088,.323,0x494a45)
                   B(u,.578,.68,.182,1.083,.103,0xba9136)
                   if(a.near)for(let j=0;j<4;j++)P(u,.226+j*.249,.742,.191,.094,black,0,0,-t*.367)
                   B(u,1.443,.591,.238,.38,.218,0x454039)
                   R(u,1.444,.703,u,1.444,.773,.071,i%3?0x91392b:0x509450,8)
                }
                if(!(i%3))small(0,2.014,.549,1.727,.429,3)
                if(i%4===3)small(0,2.289,.553,1.788,.473,2)
             }
             B(0,5.591-base*.31,.419,4.239,.832,.239,shadow)
             for(let j=0;j<6;j++)B(0,5.282-base*.31+j*.114,.538,4.156,.051,.124,0x585a57,0,.242)
             B(0,6.247-base*.57,.614,2.133,.154,.563,metal)
             B(0,6.168-base*.57,.789,1.927,.039,.173,m.milk)
             if(i%4===0){
                R(-2.606,.264,.653,-2.606,6.521-base,.653,.084,black,8)
                for(let j=0;j<5;j++)B(-2.607,.618+j*1.173,.627,.226,.047,.298,silver)
             }
          })
       })
    })
    face(-235.96,-27.62,-253.73,-27.76,w=>steps(k,function westService(){
       standardFront(k,a,lod,w,6.781,40.893,4,8,2)
       B(0,2.407,.189,w,8.734,.413,slate)
       for(let i=-1;i<=1;i++){
          const u=i*w/3
          B(u,.977,.401,4.618,5.848,.172,metal)
          if(!lod){
             small(u,4.567,.461,2.285,.423,1)
             for(let j=0;j<23;j++)P(u,-1.579+.237*j,.495,4.495,.031,black)
          }
       }
    }))
 }
 function southOrder(a,width){
    const {k,B,P,R,G,m,arch,sheet,near,bevel,finish}=a
    const bays=21,base=11.498,height=26.063,step=width/bays,dy=height/5
    const ash=k.finish('limestone'),marble=k.finish('cream'),bricks=k.finish('redbrick')
    // Brick fields sit behind the stone order. Narrow steel triplets
    // subdivide the spandrels seen down the length of West 34th.
    for(let i=0;i<bays;i++)steps(k,function southernTriplets(){
       const u=step*((i+.5)-bays*.5)
       const end=i<2||i>18,w=step-.912
       G(u,0,0,0,()=>{
          B(0,base+height/2,.047,step+.004,height,.127,end?bricks:ash)
          B(0,base+height/2,.144,w+.261,height-.323,.114,0x373a3a)
          for(let j=0;j<5;j++){
             const y=base+(j+.5)*dy
             for(let d=-1;d<=1;d++){
                const x=d*w/3
                sheet(x,y,.238,w/3-.061,dy-.891,25+i*9+j*7+d)
                if(near)P(x,y,.267,.037,dy-.922,0x24282b)
                B(x+w/6,y,.276,.086,dy-.903,.116,metal)
             }
             B(-w/2,y,.276,.087,dy-.909,.118,metal)
             for(let s of sides)B(0,y+s*.727,.287,w,.063,.102,deepIron)
             B(0,y+1.247,.273,w,.078,.129,metal)
             bevel(0,y-2.237,.466,w+.427,.129,.436,end?ash:marble)
             if(j){
                bevel(0,y-2.599,.398,w+.463,.628,.273,end?granite:taupe)
                if(near)for(let n=-1;n<=1;n++){
                   const x=n*w/3
                   B(x,y-2.592,.421,w*.303,.438,.077,end?bronze:ash)
                   B(x,y-2.592,.482,.134,.339,.106,marble)
                }
             }
          }
          if(end)for(let t of sides)B(t*step*.452,24.29,.323,.377,25.371,.418,bricks)
          else{
             bevel(-step/2,24.232,.517,.463,25.381,.551,ash)
             if(near)for(let n=0;n<33;n++)P(-step/2,11.988+.756*n,.531,.427,.026,stone)
          }
       })
    })
 }
 function toySign(a){
    const {G,B,E,R,P,m,k,panel,brand,near}=a
    const star=(x,y,z,r,c,narrow=false)=>{
       const pt=i=>[x+r*(i%2?.473:1)*sin(i*pi/5),y+r*(i%2?.473:1)*cos(i*pi/5),z]
       for(let j=0;j<10;j++)R(...pt(j),...pt(j+1),.081*r,c,6)
       if(narrow)return
       const g=m.brand??=cutouts(k.T)
       const s=r/.716
       k.add(g.star,c,m.M.makeScale(s,s,.263).setPosition(x-.714*s,y-.648*s,z-.066))
    }
    G(0,0,0,0,()=>{
       B(0,5.531,2.219,5.479,1.154,.281,black)
       panel(0,6.704,2.431,3.027,2.641,24)
       star(0,6.981,2.631,1.76,m.enamel,true)
       star(-2.012,5.812,2.386,.887,0x7fa532)
       star(1.981,5.776,2.324,.77,0xf59720)
       star(-2.556,5.594,2.277,.541,0x2777bc)
       star(2.477,5.628,2.708,.517,0xf3b620)
       for(let t of sides){
          R(1.483*t,4.892,2.321,1.483*t,6.679,2.301,.072,black)
          R(1.483*t,6.633,2.321,1.499*t,6.943,.443,.043,black,7)
       }
    })
 }
 // Angle-dependent glass applied to actual folding bay sashes and brass
 // entry glass. The tiny pane ID also chooses roller blinds and office strips.
 function heritage(k,m){
   if(m.elevation)return m.elevation
   const T=k.T
   const face=k.finish('glass'),sash=face.clone()
   sash.name='Herald Square • copper bays'
   sash.customProgramCacheKey=()=>face.customProgramCacheKey()+'Bays5'
   sash.onBeforeCompile=(s,r)=>{
      face.onBeforeCompile(s,r)
      if(!s.fragmentShader.includes('vec3 gaReflectDistrict'))return
      window.CityLocalGlass?.(k,s,true)
      s.vertexShader='varying vec2 hsWindow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hsWindow=uv;')
      s.fragmentShader='varying vec2 hsWindow;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         float id=floor(hsWindow.x*.5);
         float seed=fract(id*.388349),seed2=fract(id*.748411);
         vec2 xy=hsWindow-vec2(id*2.,0.);
         vec2 rim=min(xy,1.-xy);
         vec2 tangent=vec2(N.z,-N.x);
         vec3 ray=mix(reflect(-V,N),R,.231);
         vec2 oblique=vec2(dot(ray.xz,tangent),ray.y)/max(.141,dot(ray,N));
         vec3 front=outgoingLight;
         #ifdef CITY_LOCAL_GLASS
            front=mix(front,mirrorVista(gaPos,N,oblique,front,front,.704),.748);
         #endif
         vec2 room=xy+oblique*vec2(.207,.223);
         float shade=step(.561,seed)*smoothstep(seed2*.574+.167,seed2*.574+.187,room.y);
         float blind=.922+.078*sin(room.y*321.)*(1.-smoothstep(.002,.027,fwidth(room.y)));
         float lamp=(1.-smoothstep(.008,.037,abs(.821-room.y)))*(1.-smoothstep(.236,.421,abs(room.x-.5)));
         float recess=smoothstep(.032,.453,room.y);
         float upright=(1.-smoothstep(.013,.046,abs(fract(room.x*1.47+seed)-.56)))*recess;
         float penumbra=1.-smoothstep(.012,.167,min(1.-xy.y,rim.x));
         vec3 silk=mix(vec3(.133,.127,.116),vec3(.192,.198,.178),seed2)*blind;
         vec3 roomLight=vec3(.008,.014,.016)+lamp*vec3(.297,.222,.141);
         vec3 backing=mix(roomLight*(1.-.527*upright),silk,shade);
         vec3 glaze=front*vec3(.875,.898,.828)*(.509+.337*seed-.356*shade);
         outgoingLight=(glaze+backing)*(.987-.761*penumbra);
         #include <opaque_fragment>`)
   }
   const glass=new T.MeshBasicMaterial({color:0xb7cbd5,transparent:true,opacity:.112,depthWrite:false,side:T.DoubleSide})
   glass.forceSinglePass=true;glass.userData.noShadow=true
   glass.customProgramCacheKey=()=>'Macys entrance glass 4'
   glass.onBeforeCompile=s=>{
      window.CityLocalGlass?.(k,s,true)
      const head='varying vec3 hsN; varying vec3 hsPos;\n'
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         hsPos=(modelMatrix*vec4(position,1.)).xyz;
         hsN=mat3(modelMatrix)*normal;`)
      s.fragmentShader=head+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 uvEye=normalize(hsPos-cameraPosition),n=normalize(hsN);
         if(dot(uvEye,n)>.0)n=-n;
         vec3 rr=reflect(uvEye,n);
         float angle=clamp(abs(dot(uvEye,n)),.023,1.);
         float haze=pow(1.-angle,3.18);
         float glint=smoothstep(.061,.491,rr.y);
         vec3 sky=mix(vec3(.104,.148,.165),vec3(.468,.559,.647),glint);
         vec3 mirrored=sky;
         #ifdef CITY_LOCAL_GLASS
            // Match the buildings and trees beyond the transparent cases.
            // Horizontal rails should not reflect a false vertical skyline.
            if(abs(n.y)<.326){
               vec2 slope=vec2(dot(rr.xz,vec2(n.z,-n.x)),rr.y)/max(.109,angle);
               mirrored=mirrorVista(hsPos,n,slope,sky,sky,.927);
            }
         #endif
         diffuseColor.a=.133+.126*glint+.482*haze;
         outgoingLight=mirrored*vec3(.878,.92,.902)+vec3(.011,.019,.018);
         #include <opaque_fragment>`)
   }
   const vein=k.tex(256,256,g=>{
      const r=k.rng(21091902)
      steps(k,function drawGranite(){
         g.fillStyle='#a57967';g.fillRect(0,0,256,256)
         for(let i=0;i<2652;i++){
            g.fillStyle=i%3?'#4c2f247e':'#ffdbb797'
            g.fillRect(r()*256,r()*256,.71+r()*3,.57+r()*2)
         }
         for(let j=0;j<34;j++){
            const off=r()*256
            g.strokeStyle=j%3?'#fff1d257':'#36242164'
            g.lineWidth=.44+r()*1.057;g.beginPath()
            for(let t=-21;t<34;t++){
               const x=7*t+off-54*r()*.223
               g.lineTo(x,8*t+13*cos(t*.832)+r()*5.8)
            }
            g.stroke()
         }
      })
   },true)
   vein.wrapS=vein.wrapT=T.MirroredRepeatWrapping
   const rose=new T.MeshStandardMaterial({map:vein,color:0xf7ead8,roughness:.381,metalness:.105})
   const badge=new T.MeshStandardMaterial({color:0xe1ac64,roughness:.284,metalness:.514,emissive:0x633d0e,emissiveIntensity:.284})
   const zinc=new T.MeshStandardMaterial({color:0x76938a,roughness:.519,metalness:.264})
   const paper=k.tex(1536,1280,g=>{
      const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
      const rule=(x,y,X,Y,w,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
      const spot=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,turn);g.fillStyle=c;g.fill()}
      function type(text,x,y,w,h,color,font='Georgia',heavy=false){
         g.font=(heavy?'bold ':'')+h+'px '+font
         g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y,w)
      }
      function tile(x,y,w,h,draw){
         g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
         draw();g.restore()
      }
      const peach='#f2d3bb',paper='#f8f0dd',umber='#4c2f29',coral='#bc2929',navy='#1e313d',copper='#c29865'
      function poster(i){
         const styles=[
            ['T H E   E D I T',peach,'#ca4a32',umber,'FALL   /   NEW YORK'],
            ['S T U D I O',navy,'#46908c',peach,'M O D E R N    C L A S S I C S'],
            ['BEAUTY', '#9b3448','#eb836e',paper,'L I P S   &   C O L O R'],
            ['L A Y E R S', '#ede2ce','#756852','#574138','M A D E    T O   M I X'],
            ['E S S E N C E', '#192625','#b88251',paper,'F R A G R A N C E'],
            ['C A R R Y', '#8b492d','#e69f65',peach,'I N    T H E    C I T Y'],
            ['S I L V E R', '#252c34','#7d90ab','#eeeef5','F I N E   J E W E L R Y'],
            ['B L O O M', '#efe0d5','#dc8469','#743628','N E W   Y O R K    I N    B L O O M']
         ]
         let [hero,c,a,b,tag]=styles[i]
         const grad=g.createLinearGradient(0,0,384,512)
         grad.addColorStop(0,c);grad.addColorStop(1,a)
         block(0,0,384,512,grad)
         spot(193,262,145,145,c)
         if(i===2||i===4){
            for(let j=0;j<3;j++){
               g.save();g.translate(103+j*86,262);g.rotate((1-j)*.171)
               const w=i===2?40:68
               const h=126+j*18
               block(-w/2,-h/2,w,h,i===2?umber:a)
               block(-w*.48,-h/2,w*.081,h,copper)
               block(-w*.374,-h*.667,w*.748,h*.16,copper)
               if(i===2)spot(0,-h*.826,w*.336,h*.294,[coral,'#a73448','#de6233'][j],.056)
               else block(-w*.256,-h*.867,w*.512,h*.184,umber)
               block(-w*.261,-h*.073,w*.522,h*.281,paper)
               type('Nº '+(j+1),0,8,w*.474,11,umber)
               g.restore()
            }
         }else if(i===6){
            for(let j=0;j<6;j++){
               g.strokeStyle=j%2?b:a;g.lineWidth=4-j*.36;g.beginPath()
               g.ellipse(191,254,68+j*9,133,j*pi/3,0,turn);g.stroke()
            }
            spot(191,252,47,47,b);spot(191,252,31,31,c)
         }else if(i===5){
            g.lineWidth=9;g.strokeStyle=umber;g.beginPath();g.ellipse(192,226,67,76,0,0,turn);g.stroke()
            block(77,214,232,128,umber);block(84,218,218,61,a);block(174,268,36,29,copper)
            for(let x of [98,282])block(x,209,8,138,copper)
         }else{
            for(let n=0;n<12;n++){
               const t=n*turn/12+.231*i
               spot(193+70*cos(t),256+70*sin(t),73,34,n%3?a:b,t+.361)
            }
            spot(193,255,43,43,c);spot(193,255,26,26,b)
         }
         type(hero,192,61,334,49,b)
         type(tag,192,444,297,18,b,'Arial')
         type('macy’s    •    HERALD SQUARE',192,480,279,14,b,'Arial')
         for(let t of sides)block(192+t*177,14,1,482,b)
      }
      for(let i=0;i<8;i++)steps(k,function windowArt(){
         tile(i%4*384,floor(i/4)*512,384,512,()=>poster(i))
      })
      const lettering=['R • H • MACY & CO','MACY’S','MEMORIAL ENTRANCE','34th STREET','BROADWAY','SEVENTH AVENUE','WEST 34TH STREET','HERALD SQUARE']
      for(let j=0;j<2;j++)steps(k,function brassTablets(){
         for(let i=0;i<4;i++){
            const slot=j*4+i
            tile(i*384,1024+j*84,384,84,()=>{
               const bg=slot===3||slot===2?'#866746':'#3e2c22'
               block(0,0,384,84,bg)
               for(let t of [7,77])rule(8,t,376,t,1,copper)
               type(lettering[slot],192,43,347,slot===1?51:32,'#f8d396',slot>1?'Arial':'Georgia',slot===1)
               for(let x of [7,377])spot(x,42,3,3,'#eacc99')
            })
         }
      })
      steps(k,function historicPlates(){
         for(let i=0;i<2;i++)tile(i*768,1192,768,88,()=>{
            block(0,0,768,88,'#1d1a18')
            type(i?'IN  MEMORIAM     •     1914   –   1918':'I D A    &    I S I D O R     S T R A U S',384,31,709,29,'#d6ac70')
            type(i?'TO  THOSE  WHO  SERVED':'DEDICATED  WITH  GRATITUDE  AND  AFFECTION',384,64,601,17,'#d6ac70')
         })
      })
   },true)
   paper.anisotropy=k.eco?2:4
   const signs=new T.MeshBasicMaterial({map:paper})
   signs.userData.noShadow=true
   const value={sash,glass,rose,badge,zinc,signs}
   steps(k,function printedFront(){m.elevation=value})
   return value
 }
 function frontageKit(k,a){
   const {T,B,P,R,m,uv,panel,brand,dial,arcade,cornice}=a,G=k.group,finish=heritage(k,m)
   const near=!k.eco
   const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(12),3),n=p.clone(),u=new T.BufferAttribute(new Float32Array(8),2)
   g.setAttribute('position',p);g.setAttribute('normal',n);g.setAttribute('uv',u)
   g.setIndex([0,1,2,0,2,3])
   const quad=g.index,tri=new T.Uint16BufferAttribute([0,1,2],1)
   const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler()
   const dir=new T.Vector3(),v=dir.clone(),scale=dir.clone(),pos=dir.clone(),up=new T.Vector3(0,1,0)
   const ball=new T.SphereGeometry(.5,near?8:6,near?5:4),tube=new T.TorusGeometry(.5,.043,5,near?16:11)
   function Q(A,B,C,D,mat,l=0,r=1,b=0,t=1){
      p.setXYZ(0,...A);p.setXYZ(1,...B);p.setXYZ(2,...C);p.setXYZ(3,...D)
      dir.set(B[0]-A[0],B[1]-A[1],B[2]-A[2])
      v.set(C[0]-A[0],C[1]-A[1],C[2]-A[2])
      dir.cross(v).normalize()
      for(let i=0;i<4;i++)n.setXYZ(i,dir.x,dir.y,dir.z)
      u.setXY(0,l,b);u.setXY(1,r,b);u.setXY(2,r,t);u.setXY(3,l,t)
      g.setIndex(C===D?tri:quad);k.add(g,mat)
   }
   function E(x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0){
      k.add(ball,c,M.compose(pos.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,roll,'YXZ')),scale.set(w,h,d)))
   }
   function O(x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0){
      k.add(tube,c,M.compose(pos.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,roll,'YXZ')),scale.set(w,h,d)))
   }
   function segment(x,y,X,Y,z,w,d,c){
      B((x+X)/2,(y+Y)/2,z,w,hypot(X-x,Y-y),d,c,0,0,atan2(x-X,Y-y))
   }
   function bevel(x,y,z,w,h,d,c,side=c){
      const b=y-h/2,t=y+h/2,l=x-w/2,r=x+w/2,rear=z-d
      Q([l,b,z],[r,b,z],[r,t,z],[l,t,z],c,0,w,0,h)
      Q([l,b,rear],[l,b,z],[l,t,z],[l,t,rear],side,0,d,0,h)
      Q([r,b,z],[r,b,rear],[r,t,rear],[r,t,z],side,0,d,0,h)
      Q([l,t,z],[r,t,z],[r,t,rear],[l,t,rear],side,0,w,0,d)
      Q([l,b,rear],[r,b,rear],[r,b,z],[l,b,z],side,0,w,0,d)
   }
   function poster(i,x,y,z,w,h){
      const l=384*(i%4),t=floor(i/4)*512
      uv(x,y,z,w,h,finish.signs,(l+2)/1536,1-(t+510)/1280,(l+382)/1536,1-(t+2)/1280)
   }
   function tablet(i,x,y,z,w,h){
      const l=i<8?384*(i%4):768*(i-8),t=i<8?1024+floor(i/4)*84:1192
      uv(x,y,z,w,h,finish.signs,(l+2)/1536,1-(t+81)/1280,(l+(i<8?382:766))/1536,1-(t+2)/1280)
   }
   function sheet(x,y,z,w,h,id){
      const seed=floor(abs(id))%83*2
      uv(x,y,z,w,h,finish.sash,seed,.0,seed+1,1)
   }
   function arch(x,y,z,r,h,d,c,n=22,cap=false){
      const pt=(a,R,D)=>[x+cos(a)*R,y+sin(a)*R,z-D]
      for(let i=0;i<n;i++){
         const a=pi*i/n,b=pi*(i+1)/n
         Q(pt(a,r+h,0),pt(b,r+h,0),pt(b,r,0),pt(a,r,0),c)
         Q(pt(a,r,0),pt(b,r,0),pt(b,r,d),pt(a,r,d),c)
         if(cap)Q(pt(a,r+h,d),pt(b,r+h,d),pt(b,r+h,0),pt(a,r+h,0),c)
      }
   }
   function spindle(x,z,profile,c,n=12){
      const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
      k.add(geo,c,M.makeTranslation(x,0,z));geo.dispose()
   }
   // Turned elliptical profiles let coats, drapery and marble figures use
   // flared hems and shaped shoulders in place of solid prisms.
   function coat(x,z,profile,c,folds=false,count=12){
      const pts=[],ix=[],uv=[]
      for(let i=0;i<profile.length;i++){
         const [y,w,d,dx=0,dz=0]=profile[i]
         for(let j=0;j<count;j++){
            const t=j*turn/count,a=folds?.062*sin(j*pi*.983+.477*i):0
            pts.push(x+dx+sin(t)*w*(1+a),y,z+dz+cos(t)*d*(1+a))
            uv.push(j/count,y)
            if(i){
               const u=(i-1)*count+j,v=(i-1)*count+((j+1)%count)
               ix.push(u,v,v+count,u,v+count,u+count)
            }
         }
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix)
      geo.computeVertexNormals();k.add(geo,c);geo.dispose()
   }
   function dispose(){g.dispose();tube.dispose();ball.dispose()}
   return {...a,k,G,Q,E,O,segment,bevel,poster,tablet,sheet,arch,spindle,coat,dispose,near,finish}
 }
 function gildedClock(a){
   const {B,E,R,G,Q,dial,finish}=a
   G(0,9.027,2.087,0,()=>{
      B(0,0,-.073,3.133,3.163,3.163,finish.badge)
      B(0,1.612,-.028,3.351,.129,3.341,finish.badge)
      B(0,1.697,-.013,3.487,.074,3.451,storeMetal)
      B(0,-1.622,-.036,3.248,.149,3.227,finish.badge)
      B(0,-1.702,-.032,3.086,.067,3.079,copper)
      for(let face of [-pi/2,0,pi/2])G(0,0,0,face,()=>{
         B(0,0,1.583,3.199,3.161,.171,finish.badge)
         for(let t of sides){
            B(t*1.534,0,1.681,.042,3.124,.036,bright)
            B(0,t*1.529,1.691,3.083,.031,.041,copper)
            for(let s of sides){
               // Cast rosettes at the four corners of each face. Their
               // outer lobes stay below the squared return trim.
               const u=t*1.299,v=s*1.299
               const spoke=i=>{
                  const r=i%2?.102:.213,b=i*pi/8
                  return [u+r*cos(b),v+r*sin(b),1.685]
               }
               const center=[u,v,1.747]
               for(let i=0;i<16;i++)Q(spoke(i),spoke(i+1),center,center,i%2?bright:0xf1c48a)
               R(u,v,1.692,u,v,1.791,.058,storeMetal,6)
            }
         }
         R(0,0,1.646,0,0,1.717,1.415,storeMetal,44)
         dial(0,.001,1.765,2.717)
      })
      for(let t of sides){
         B(t*1.065,-1.891,-.338,.171,.733,1.534,finish.badge)
         B(t*1.065,-2.439,-.995,.173,.255,2.231,bronze,0,.451)
      }
   })
 }
 function canopy(a,w,main,base=0,toys=false){
   const {B,E,R,G,Q,brand,tablet,finish,m,near}=a
   const h=main?4.394:4.694+base,d=main?3.858:3.461
   const half=w*.5,rad=min(.62,w*.121)
   G(0,h,0,0,()=>{
      // Two rolled corners with continuous fluted bronze fascia.
      const rim=[[-half,.341]]
      for(let t of sides)for(let i=0;i<=6;i++){
         const a=(t>0?6-i:i)*pi/12
         rim.push([t*(half-rad+rad*cos(a)),d-rad+rad*sin(a)])
      }
      rim.push([half,.341])
      const center=[0,-.287,1.657],top=[0,.312,1.657]
      for(let i=1;i<rim.length;i++){
         const [x,z]=rim[i-1],[X,Z]=rim[i]
         const angle=atan2(z-Z,X-x),length=hypot(x-X,z-Z)
         const p=(u,y,v)=>[u,y,v]
         Q(p(X,-.287,Z),p(x,-.287,z),center,center,main?0xada491:0x524941)
         Q(p(x,.312,z),p(X,.312,Z),top,top,slate)
         G((x+X)*.5,0,(z+Z)*.5,angle,()=>{
            Q([-length/2,-.287,0],[length/2,-.287,0],[length/2,.312,0],[-length/2,.312,0],metal)
            for(let j=0;j<5;j++)B(0,-.249+j*.132,.036,length+.011,.076,.081,main?(j===4?0xbaab91:0x9e9989):bronze)
            B(0,.304,.027,length+.023,.047,.157,main?0xc7b896:0x887365)
         })
      }
      B(0,.001,.363,w-.056,.604,.152,bronze)
      const n=near?Math.ceil(w/1.372):Math.ceil(w/2.198)
      if(main){
         // Pressed zinc soffit panels and two warm perimeter strips.
         for(let i=1;i<n;i++)B(w*(i/n-.5),-.291,1.967,.019,.011,3.088,0x524532)
         for(let j=0;j<4;j++)B(0,-.295,.491+j*.984,w-.826,.013,.027,0x66523c)
         for(let t of sides)B(t*(half-.206),-.308,1.947,.083,.023,2.878,m.amber)
         B(0,-.304,d-.23,w-1.056,.026,.063,m.amber)
      }
      for(let i=0;i<n;i++)for(let j=0;j<3;j++){
         const x=w*((i+.5)/n-.5),z=.984+j*.996
         if(abs(x)>half-.471&&j===2)continue
         R(x,-.33,z,x,-.271,z,.115,bronze,8)
         R(x,-.346,z,x,-.325,z,.079,m.amber,8)
      }
      for(let t of sides){
         const x=t*(half-.824)
         R(x,.286,d-.172,x,2.472,.343,.043,deepIron,6)
         R(x,.429,d-.438,x,.846,d-1.013,.076,storeMetal,7)
         B(x,2.44,.433,.262,.466,.286,bronze)
      }
      if(toys)return
      const H=min(1.15,w*.106)
      for(let i=0;i<5;i++)B((i-2)*H*1.241,.697,d-.236,.061,.891,.073,black)
      B(.016,.406,d-.171,6.524*H,.068,.118,black)
      brand(.016,.955,d-.079,H)
   })
   if(main){
      const y=6.479
      B(0,y,.399,w+.514,.968,.761,storeMetal)
      B(0,y+.519,.748,w+.713,.116,.698,finish.badge)
      B(0,y-.466,.733,w+.652,.087,.376,bronze)
      B(0,y,.861,5.675,.642,.249,bronze)
      tablet(0,0,y,.998,5.391,.522)
      for(let s of sides){
         B(s*3.538,y,.936,.341,.581,.136,deepIron)
         for(let k of [-1,1])B(s*3.538,y+.217*k,1.031,.551,.054,.127,bright)
         E(s*3.538,y,1.023,.336,.336,.148,bright)
      }
      gildedClock(a)
   }
 }
 function bank(a,g){
   const {k,B,G,R,E,Q,arch,spindle,tablet,finish,m,near}=a
   const w=g.width,wide=abs(w)>7,W=w/2,mem=g===memorial
   const q=g.door,h=3.185,z=g.recess
   const side=mem?3.119:W-.437
   // Brass sidelights, hung open doors and continuous raised push plates.
   G(0,g.base+(mem?mainFloor-.072:0),0,0,()=>{
      for(let t of sides){
         const X=q*t
         B(X,h/2,z-.677,.084,h,.094,bronze)
         B(X,h/2,z+.192,.089,h,.086,storeMetal)
         B(X,h/2,z-.243,.037,h-.023,.796,finish.glass)
         for(let Y of [.209,1.136,2.821]){
            B(X,Y,z-.239,.113,Y===.209?.292:.089,.913,storeMetal)
            R(X-t*.063,Y+.017,z-.578,X-t*.063,Y+.017,z+.111,.014,finish.badge,6)
         }
         R(X-t*.127,.849,z-.53,X-t*.127,1.546,z-.53,.026,finish.badge,7)
         let span=side-q-.067,mid=(q+side)/2
         B(t*(q+.051),1.59,z,.132,3.21,.162,bronze)
         B(t*side,1.563,z,.195,3.334,.217,storeMetal)
         if(wide&&!mem&&g!==east34){
            // Narrow bent-glass drums flank the central accessible opening.
            const radius=min(1.037,span*.404),u=t*mid
            R(u,.09,z,u,.169,z,radius+.018,metal,20)
            R(u,2.987,z,u,3.133,z,radius+.071,bronze,22)
            R(u,.161,z,u,3.011,z,.062,finish.badge,7)
            for(let j=0;j<3;j++)G(u,0,z,.227+j*turn/3,()=>{
               B(radius*.511,1.51,0,radius*.937,2.643,.026,finish.glass)
               B(radius*.962,1.533,0,.063,2.799,.061,bronze)
               for(let Y of [.257,1.089,2.872])B(radius*.513,Y,0,radius,.087,.062,bronze)
               B(radius*.517,1.169,.065,radius*.796,.044,.056,finish.badge)
            })
            for(let s of sides){
               const radial=(t,y)=>[u+radius*s*cos(t),y,z+radius*s*sin(t)]
               for(let i=0;i<7;i++){
                  const a=(i-3.5)*.266,b=a+.266
                  Q(radial(a,.148),radial(b,.148),radial(b,3.018),radial(a,3.018),finish.glass)
               }
               for(let t of [-.929,.929])R(...radial(t,.146),...radial(t,3.038),.047,storeMetal,6)
               const L=span/2-radius
               if(L>.044){
                  B(u+s*(radius+L*.5),1.541,z,L,2.943,.028,finish.glass)
                  B(u+s*radius,1.557,z,.056,2.984,.075,metal)
                  B(u+s*(radius+L*.5),.207,z,L,.286,.117,bronze)
               }
            }
         }else{
            const count=max(1,Math.round(span/1.006))
            for(let i=0;i<count;i++){
               const u=t*(q+.061+span*((i+.5)/count)),d=span/count
               B(u,1.521,z,d,2.996,.033,finish.glass)
               B(u,.198,z,d,.294,.117,bronze)
               B(u,1.185,z+.069,d,.09,.134,finish.badge)
               B(u,2.898,z,d,.236,.117,bronze)
               B(u+t*d*.5,1.577,z,.074,2.879,.109,metal)
               R(u-t*.251,.896,z+.15,u-t*.251,1.56,z+.15,.021,finish.badge,7)
            }
         }
      }
      B(0,h,z,side*2+.107,.231,.313,storeMetal)
      B(0,h-.107,z+.164,side*2+.131,.044,.117,finish.badge)
      for(let j=-2;j<=2;j++){
         const u=side*.397*j
         B(u,3.644,z,side*.385,.766,.061,finish.glass)
         B(u+side*.197,3.657,z,.065,.79,.127,bronze)
      }
      B(0,4.132,z,2*side+.239,.217,.402,storeMetal)
      if(!window.CityMacys){
         B(0,2.123,z-1.537,side*2+.188,4.934,.061,black)
         for(let i=0;i<5;i++)a.panel((i-2)*side*.389,2.198,z-1.412,side*.397,4.369,20+i%2)
      }
      if(mem)return
      const Z=.491
      for(let t of sides){
         B(t*(W-.203),3.065,0,.548,6.467,1.143,finish.rose)
         B(t*side,2.023,z/2+.279,.183,4.263,.529-z,bronze)
         B(t*(W-.211),.327,.364,.569,.686,.524,slate)
         B(t*(W-.211),3.942,.483,.622,.091,.368,copper)
         if(g===broadway||g===north||g===east34)pierBox(a,t*(W-.211),0,t<0?4:1)
      }
      B(0,5.472,z*.5,w,2.651,1.046-z,finish.rose)
      B(0,4.067,Z,w,.411,.192,metal)
      if(g!==broadway&&g!==east34)tablet(g===seventh?5:g===north?4:6,0,3.978,.596,2.176,.246)
   })
   if(!mem)canopy(a,w-.126,g===broadway,g.base,g===east34)
 }
 function memorialPortal(a){
   const {k,B,R,G,O,E,Q,segment,bevel,tablet,finish,m,near,spindle,coat,arch,dial,sheet}=a
   const w=memorial.width,W=w/2,r=3.161,y=4.428
   const {rose,badge}=finish
   bank(a,memorial)
   // Set the arched tripartite transom and its bars back from the stone.
   // The bronze plaques on opposite walls remain visible from the street.
   for(let t of sides){
      const x=t*(W+r)*.5
      B(x,4.184,-1.328,W-r,8.618,4.215,rose)
      B(x,.498,.636,W-r+.131,1.121,.654,granite)
      B(x,.131,.571,W-r+.187,.349,.887,bronze)
      B(x,1.071,.691,W-r+.104,.139,.619,bronze)
      B(x,2.434,.823,1.936,.737,.153,bronze)
      B(x,2.437,.921,1.822,.616,.081,storeMetal)
      tablet(1,x,2.437,.972,1.769,.568)
      for(let h of [4.329,4.52,7.95,8.131])B(x,h,.826,W-r+.212,.127,.74,h<5?granite:bronze)
      for(let i=0;i<8;i++){
         const u=x+t*(W-r)*.412
         B(u,1.661+i*.862,.829,.146,.389,.117,copper)
         E(u,1.451+i*.862,.921,.233,.197,.141,0x76503b)
      }
      G(t*(r-.067),0,-1.466,-t*pi*.5,()=>{
         B(0,2.002,-.009,2.922,3.936,.133,k.finish('limestone'))
         B(0,.467,.064,2.924,.583,.098,ink)
         B(0,1.989,.073,2.142,1.417,.092,bronze)
         B(0,1.989,.124,2.051,1.346,.063,storeMetal)
         for(let s of sides){
            B(s*1.031,2.134,.17,.074,1.552,.087,copper)
            B(0,1.973+s*.674,.169,2.131,.076,.073,copper)
            segment(s*1.065,2.725,0,2.975,.14,.061,.191,bronze)
         }
         if(t<0){
            for(let s of sides){
               O(.428*s,2.221,.187,.579,.672,.478,copper)
               E(.428*s,2.201,.196,.522,.619,.097,bronze)
               E(.428*s,2.207,.227,.329,.427,.159,copper)
               E(.428*s,2.397,.234,.352,.164,.162,bronze)
            }
         }else for(let j=0;j<9;j++){
            const u=(j-4)*.198
            for(let i=0;i<10;i++)B(u,1.991+i*.056,.178,.152,.021,.026,copper)
         }
         tablet(t<0?8:9,0,1.658,.187,1.881,.318)
      })
      const pt=(s,h,d)=>[x+s,h,d]
      R(...pt(0,3.373,.876),...pt(0,3.671,1.485),.123,bronze,8)
      E(...pt(0,3.481,.946),.592,.691,.235,bronze)
      R(...pt(0,3.541,1.48),...pt(0,4.574,1.48),.087,bronze,7)
      E(...pt(0,4.686,1.481),.393,.418,.387,m.amber)
      for(let i=0;i<4;i++){
         const a=i*pi*.5+.782,u=.543*sin(a),v=.531*cos(a)+1.474
         R(...pt(0,3.623,1.477),...pt(u,3.88,v),.049,bronze,7)
         R(...pt(u,3.824,v),...pt(u,4.052,v),.073,copper,7)
         E(...pt(u,4.177,v),.371,.394,.375,m.amber)
      }
   }
   arch(0,y,.819,r,.364,3.911,rose,28,true)
   arch(0,y,.928,r+.048,.094,.227,bronze,28)
   arch(0,y,-2.568,r-.057,.143,.272,metal,24)
   const at=(a,H,d)=>[H*cos(a),y+H*sin(a),d]
   for(let i=0;i<24;i++){
      const a=i*pi/24,b=(i+1)*pi/24
      const hi=(q,d)=>[q,8.249,d]
      Q(at(b,r+.31,.61),at(a,r+.31,.61),hi((r+.31)*cos(a),.61),hi((r+.31)*cos(b),.61),rose,0,.29,0,.717)
      const center=[0,y,-2.881]
      Q(at(a,r,-2.881),at(b,r,-2.881),center,center,finish.glass)
      if(near&&i%3===1)R(...at((i+.5)*pi/24,r+.025,-.013),...at((i+.5)*pi/24,r-.036,-.013),.078,m.amber,7)
      if(!(i%2)){
         const t=a+.033
         R(...at(t,1.324,-2.633),...at(t,r-.071,-2.633),.023,bronze,5)
      }
   }
   for(let j of [-1,0,1]){
      const x=j*r*.425,h=sqrt(r*r-x*x)
      B(x,y+h*.5,-2.646,.118,h,.14,storeMetal)
   }
   for(let r of [1.343,2.387])arch(0,y,-2.614,r,.051,.088,bronze,16)
   for(let [Y,H,D,C] of [[8.283,.354,.91,rose],[8.487,.096,1.194,bronze],[8.783,.507,1.163,rose],[9.143,.214,1.377,bronze],[9.316,.137,1.524,granite]])
      bevel(0,Y,D,w+.322,H,D+.18,C)
   tablet(0,0,8.78,1.172,5.241,.412)
   for(let i=-16;i<=16;i++)B(i*.333,9.013,1.176,.177,.211,.348,bronze)
   for(let t of sides)for(let s of sides){
      const x=t*4.341+s*.517
      E(x,7.916,1.007,.72,.995,.44,bronze)
      O(x,7.731,1.217,.428,.534,.516,copper)
      for(let j=-2;j<=2;j++)E(x+.141*j,7.343+.059*abs(j),1.108,.169,.561,.191,copper,0,0,-j*.322)
   }
   B(0,11.832,.643,w-.22,4.979,1.151,rose)
   sheet(0,11.811,1.232,6.529,4.176,24)
   for(let i=-4;i<=4;i++)B(i*.791,11.819,1.258,.069,4.223,.109,metal)
   for(let h of [9.843,10.647,11.375,12.693,13.868])B(0,h,1.313,6.557,.063,.088,bronze)
   arch(0,11.174,1.352,2.223,.133,.303,k.finish('cream'),22)
   B(0,9.914,1.486,6.318,.754,.439,bronze)
   R(0,10.78,1.131,0,10.78,1.933,1.362,bronze,32)
   dial(0,10.781,1.971,2.468)
   for(let t of sides){
      B(t*4.411,11.967,1.23,2.103,5.119,.437,rose)
      B(t*4.411,9.802,1.331,2.186,.536,.913,k.finish('limestone'))
      B(t*4.411,14.228,1.231,2.442,.411,1.034,granite)
      for(let i=0;i<2;i++){
         const x=t*4.422+(i-.5)*.963,c=k.finish('cream')
         G(x,10.043,1.583,-t*.147,()=>{
            B(0,.123,0,.873,.261,.761,c)
            // Four fully draped figures under the stone cornice.
            coat(0,.017,[[.244,.402,.329],[.318,.431,.388],[1.237,.303,.318,-.047*t,.066],
              [1.693,.331,.316],[2.063,.297,.292],[2.221,.389,.344,t*.078],[2.481,.336,.264],[2.573,.109,.144]],c,true,16)
            R(.042*t,2.451,.014,.068*t,2.741,.038,.102,c,6)
            E(t*.039,2.862,.041,.437,.607,.444,c,0,.089,-t*.091)
            E(t*.038,3.059,-.043,.488,.341,.521,c)
            E(t*.067,2.857,.26,.062,.099,.067,c)
            for(let j of sides){
               R(j*.287,2.365,.023,j*.379,1.947,.152,.139,c,7)
               R(j*.381,1.926,.157,j*.279,1.626,.326,.089,c,7)
               E(j*.281,1.636,.327,.173,.239,.197,c)
            }
            B(0,3.387,0,.917,.207,.82,c)
            B(0,3.536,0,.984,.093,.981,rose)
         })
      }
   }
   bevel(0,14.627,1.789,w+.573,.353,1.859,bronze)
   bevel(0,14.902,1.846,w+.762,.196,1.884,rose)
 }
 // Window display study after the 50th Flower Show. Each folded paper
 // flower sits inside the case between the printed backdrop and the goods.
 // Keep generous sightlines to the mannequins from both approaches.
 function flowerCase(a,id,index,w){
   const {k,m,B,P,Q,R,arch,finish,near}=a
   const rose=[0xac2d4f,0xf37283,0xf7a595,0xce445c]
   const pearl=[0xbe9c7e,0xf5c9af,0xffe5c8,0xdf9791]
   const hydrangea=[0x455286,0x9bb6bd,0xe5ded3,0x8191b8]
   const blue=(index+id)%4===2,offset=sin(1.718*index+.391)
   const pink=blue?hydrangea:rose
   const palette=index%2?[pink,pearl]:[pearl,pink]
   function poppy(x,y,z,r,angle,colors){
     const n=near?9:7
     const xy=(t,u,v,d)=>[x+r*(u*cos(t)-v*sin(t)),y+r*(u*sin(t)+v*cos(t)),z+r*d]
     for(let j=0;j<n;j++){
        const t=angle+turn*j/n,h=.86+.12*sin(13.2*j+angle),d=.14+.069*sin(5.1*j)
        const A=xy(t,0,0,.032),L=xy(t,.54,-.219,.025),R=xy(t,.54,.22,.031)
        const center=xy(t,.635,.01,.121),crown=xy(t,h,.043,d+.085)
        const left=xy(t,h-.127,-.21,d),right=xy(t,h-.119,.236,d)
        Q(A,L,center,center,colors[0])
        Q(A,center,R,R,colors[3])
        Q(L,left,crown,center,colors[1])
        Q(center,crown,right,R,colors[2])
     }
     R(x,y,z+.017,x,y,z+.117,r*.172,finish.badge,8)
   }
   for(const t of sides){
      const u=t*(w*.5-.804),h=3.309+offset*.444*t
      const colors=palette[t>0?1:0]
      const angle=offset+t*1.046
      const X=u-.225*t
      // Thin gilded garden trellis, partly obscured by blossoms.
      arch(X,3.044,-1.123,.531,.047,.043,finish.badge,9)
      for(let s of sides)B(X+s*.55,1.924,-1.144,.033,2.254,.044,bright)
      poppy(X,h,-.92,.616,angle,colors)
      if(near&&t===1&&index%3!==0)poppy(X-t*.379,h+.509,-.836,.398,-angle,pearl)
      if(near){
         m.garden?.bouquet(k,u,.772,-.784,.984,1.027,0,angle)
         m.garden?.bouquet(k,u,.781,-.389,.899,.576,t>0?2:4,angle+.544)
         m.garden?.bouquet(k,u,1.924,-.906,.747,1.173,0,angle+.761)
         m.garden?.bouquet(k,u,1.59,-.887,.683,.862,t<0?2:4,angle)
      }
      P(u-t*.18,2.023,-1.213,.026,2.742,bright)
   }
   for(let i=0;i<5;i++){
      const x=(i-2)*(w-.909)*.189
      m.garden?.bouquet(k,x,.784,.257,.574,.249+(i%2)*.085,i%2?2:4,index+i*.816)
   }
 }
 // Cast planters fasten to solid pilasters, clear of the entrances.
 function pierBox(a,x,y,seed){
   const {k,B,m,near}=a
   if(!near)return
   B(x,y+.719,.648,.626,.431,.318,0x3a3832)
   B(x,y+.572,.676,.664,.054,.375,0x635446)
   B(x,y+.92,.665,.692,.067,.427,0x847156)
   m.garden?.cascade(k,x,y+.951,.668,seed,.68)
   m.garden?.bouquet(k,x,y+.932,.677,.657,.72,seed%3===0?2:4,.62*seed)
 }
 function showcase(a,id,index,w,base,picture){
   const {k,B,R,G,Q,E,O,P,segment,bevel,poster,coat,sheet,spindle,near,m,finish}=a
   const W=w/2,side=near?.34:.294,depth=1.328
   const top=5.481,wide=id===0||id===1,r=k.rng(index*9163+id*177+141)
   const palette=[0x694647,0xcd9562,0x346365,0xa23b35,0xde9d81,0xcba884,0x674c34,0x717c6f,0x6b7694,0x6a6573]
   const tones=[0xdab9a1,0x933d2b,0x1f3642,0xebdbba,0x202631,0x994944,0x5c705b,0x51342a]
   const background=[0xb68570,0x194244,0x713846,0xcab197,0x1b2728,0x6a4133,0x3f4f63,0xcbb39e][picture]
   const marble=k.finish('limestone')
   function mannequin(u,v,i){
      const jacket=tones[(picture+index+i+13)%8]
      const trouser=[0x2d3237,0x4b5358,0x282624,0x3a312e][(index+i+4)%4]
      const cast=index%2?0xc3b6a6:0xe6d9c6
      const dress=(index+(i>0?1:0))%3!==0
      G(u,.897,v,i*.274+r()*.181,()=>{
         B(0,.043,0,.621,.071,.44,storeMetal)
         for(let t of sides){
            const x=t*.101,q=t<0?.104:-.044
            E(x,.119,q+.078,.158,.123,.309,trouser)
            R(x,.127,q,x+t*.019,.624,q*.591,.068,dress?cast:trouser,6)
            R(x+t*.019,.601,q*.591,x*.921,.981,0,.096,dress?cast:trouser,7)
         }
         if(dress){
            coat(0,0,[[.449,.317,.219],[.507,.322,.209],[.917,.222,.158],[1.157,.151,.119],
                 [1.362,.184,.164],[1.549,.211,.122],[1.588,.092,.076]],jacket,true,10)
            O(0,.481,0,.621,.417,.372,finish.badge,0,pi/2)
         }else{
            coat(0,0,[[.904,.231,.16],[1.214,.201,.155],[1.478,.252,.146],[1.571,.252,.123],
               [1.608,.079,.079]],jacket,false,9)
            Q([0,1.312,.159],[.077,1.554,.129],[-.069,1.563,.121],[0,1.312,.159],ivory)
            segment(-.173,1.555,-.012,1.243,.166,.049,.03,trouser)
            segment(.186,1.527,.024,1.236,.174,.045,.032,trouser)
         }
         R(0,1.5,0,0,1.696,0,.073,cast,6)
         E(0,1.757,.017,.244,.337,.237,cast,.137,-.066)
         for(let t of sides){
            const x=t*(.281+r()*.049)
            R(t*.196,1.502,0,x,1.247,.032,.081,jacket,7)
            R(x,1.258,.033,t*.241,1.029,.112,.061,jacket,6)
            E(t*.241,.989,.124,.083,.171,.111,cast,0,.227,t*.142)
         }
         B(0,1.169,.119,.351,.047,.064,trouser)
         B(.017,1.168,.156,.064,.052,.024,bright)
      })
   }
   function bag(x,y,z,c){
      B(x,y+.143,z,.351,.284,.153,c,0,0,-.028)
      B(x,y+.186,z+.079,.347,.153,.029,c)
      B(x,y+.134,z+.101,.056,.033,.015,finish.badge)
      O(x,y+.292,z,.232,.21,.271,c)
      for(let t of sides)B(x+.124*t,y+.267,z+.092,.022,.038,.027,bright)
   }
   G(0,base,0,0,()=>{
      // Deep returns keep the display in front of the sales floor while
      // leaving enough depth for pedestals, dresses and separate glazing.
      const H=top-base
      const floral=(id===0&&w>3.5)||(id===1&&index>9&&index<16&&w>4.)
      const jewel=[0x632935,0x183d36,0x22283d,0x82503b]
      B(0,H/2,-depth,w,H+.291,.187,floral?jewel[(id+index)%4]:background)
      B(0,.313,-.406,w,.596,1.772,storeMetal)
      B(0,.648,-.389,w-.024,.104,1.786,stone)
      B(0,.727,-.429,w-.182,.059,1.613,marble)
      B(0,.483,.462,w-.109,.081,.246,finish.badge)
      B(0,.261,.413,w-.067,.37,.228,slate)
      B(0,-.113,.237,w-.069,.451,.452,storeMetal)
      for(let t of sides){
         B(t*(W-.181),H*.5,-.473,.352,H+.163,2.012,wide?finish.rose:stone)
         B(t*(W-.189),.491,.482,.346,1.174,.316,wide?granite:slate)
         B(t*(W-.379),H*.5,.427,.117,H,.216,metal)
         B(t*(W-.408),H*.5,.532,.034,H,.054,bronze)
         B(t*(W-.441),2.681,-.361,.039,3.637,1.682,wide?finish.badge:bronze)
      }
      B(0,H-.144,-.414,w-.047,.493,1.817,metal)
      B(0,H-.509,-.773,w-.427,.176,.954,black)
      B(0,H-.498,-.309,w-.636,.036,.229,m.amber)
      B(0,H-.508,.497,w-.551,.116,.17,storeMetal)
      B(0,3.746,.431,w-.799,.087,.151,metal)
      B(0,3.696,.489,w-.834,.027,.048,finish.badge)
      for(let i=0;i<4;i++){
         const x=(w-.91)*(i/4-.375),size=(w-.91)*.25
         B(x,H-.713,-.138,.176,.251,.071,ink)
         R(x,H-.841,-.138,x,H-.827,-.139,.076,m.milk,7)
         P(x,(H+3.195)/2,.439,size-.016,H-4.271,finish.glass)
         segment(x-size/2,H-.54,x+size/2,3.796,.382,.042,.067,metal)
         segment(x+size/2,H-.54,x-size/2,3.796,.381,.042,.067,metal)
      }
      const rail=w*.206
      for(let t of sides)B(t*rail,2.161,.453,.056,3.051,.081,ink)
      P(0,2.211,.484,w-.783,2.984,finish.glass)
      const bannerWidth=min(1.989,w*.342)
      const banner=(index%3-1)*w*.132
      poster(picture,banner,2.29,-1.221,bannerWidth,2.898)
      for(let t of sides)B(banner+t*bannerWidth*.512,2.29,-1.198,.036,2.921,.053,bright)
      if(floral)flowerCase(a,id,index,w)
      if(wide&&w>2.15){
        // Flush bronze sill channels below the glass and solid name tablet.
        P(0,.595,.535,w-.755,.036,0xbd9a68)
        P(0,.157,.531,w-.773,.026,granite)
        B(0,.323,.549,.789,.223,.082,storeMetal)
        a.tablet(1,0,.324,.597,.699,.173)
        P(0,H-.279,.502,w-.738,.043,0x947850)
      }
      const suit=wide&&(index+id)%3!==2||id===3&&(index%2===0)
      if(suit){
         for(let d of sides){
            const x=d*(w*.245-.072)
            const z=d===1?-.184:-.319
            B(x,.821,z,1.128,.153,.828,d>0?stone:taupe)
            if(near||d===1)mannequin(x,z,d)
            else bag(x,.937,z,0x9d5738)
            if(near&&picture%2===0)bag(x+d*.456,.904,z+.17,tones[(index+d+8)%8])
         }
      }else{
         const large=picture===2||picture===4
         for(let j=0;j<6;j++){
            const x=(w-.951)*((j+.5)/6-.5),h=.331+r()*.611
            B(x,.744+h*.5,-.173,.465,h,.403,j%2?storeMetal:taupe)
            B(x,.744+h,-.174,.486,.047,.413,marble)
            if(large){
               R(x,.761+h,-.174,x,1.188+h,-.174,.147,j%2?granite:bronze,9)
               R(x,1.188+h,-.174,x,1.29+h,-.174,.071,finish.badge,7)
               B(x,.966+h,-.039,.154,.227,.023,ivory)
            }else bag(x,.774+h,-.187,palette[(index+j)%10])
         }
      }
      if(wide&&index%3===1){
         for(let j=0;j<5;j++)B(0,4.624+j*.048,.689+j*.131,w-.412,.043,.164,metal,0,-.353)
         B(0,4.648,1.243,w-.411,.342,.094,black)
         a.panel(0,4.628,1.305,1.096,.211,11)
      }
   })
 }
 function broadwayLetters(a,x,y,z,i){
   const {B,E,segment,finish}=a
   const c=finish.badge
   function path(...p){
      for(let j=1;j<p.length;j++)segment(x+p[j-1][0],y+p[j-1][1],x+p[j][0],y+p[j][1],z,.229,.181,c)
   }
   for(const t of sides)B(x+.383*t,y-.482,z-.127,.041,.074,.237,deepIron)
   if(i===0){
      path([-.771,-.529],[-.772,.561],[0,-.236],[.77,.561],[.77,-.531])
      for(let t of sides)B(x+t*.772,y-.529,z,.389,.108,.17,c)
   }else if(i===1){
      path([-.641,-.529],[0,.569],[.641,-.529]);path([-.397,-.136],[.397,-.136])
   }else if(i===2){
      const arc=[]
      for(let i=0;i<=10;i++)arc.push([.671*cos(.811+4.66*i/10),.538*sin(.811+4.66*i/10)])
      path(...arc)
   }else if(i===3){
      path([-.578,.551],[0,-.071],[.582,.551]);path([0,-.066],[0,-.539])
      B(x,y-.546,z,.461,.123,.17,c)
   }else if(i===4){
      path([.518,.438],[.169,.574],[-.376,.512],[-.559,.367],[-.554,.156],[-.288,.036],
        [.351,-.051],[.556,-.209],[.521,-.419],[.29,-.536],[-.168,-.555],[-.57,-.417])
      E(x-1.203,y+.489,z,.242,.231,.147,c)
      path([-1.185,.513],[-1.321,.211])
   }
 }
 function castBay(a,x,index){
   const {B,P,R,G,E,O,bevel,sheet,near,finish}=a
   const green=finish.zinc,frame=0x334742
   const section=[[-2.823,.247],[-1.613,1.323],[1.613,1.323],[2.823,.247]]
   for(let i=0;i<3;i++){
      const [l,z]=section[i],[r,Z]=section[i+1]
      const w=hypot(r-l,Z-z),center=i===1,alpha=atan2(z-Z,r-l)
      G(x+(r+l)*.5,0,(z+Z)*.5,alpha,()=>{
         for(let r=0;r<3;r++){
            const Y=16.481+r*6.12,h=r?4.558:5.328,sy=Y+h/2+.233
            const shade=r?frame:green
            B(0,Y+.161,-.161,w+.057,.416,.512,frame)
            sheet(0,sy,.056,w,h,index*11+i*3+r)
            for(let t of sides)B(t*(w*.5-.034),sy,.106,.106,h+.07,.239,shade)
            const s=r?.631:.746
            B(0,Y+h*s,.127,w,.144,.143,green)
            B(0,Y+h+.183,.149,w,.147,.188,frame)
            if(!r){
               const n=center?4:2
               for(let j=1;j<n;j++)P(w*(j/n-.5),sy,.186,.052,h,frame)
               for(let j=1;j<6;j++)P(0,Y+j*.861,.191,w,.066,frame)
            }else if(center){
               B(0,Y+1.191,.141,w,.162,.134,shade)
               if(near)for(let j=0;j<4;j++){
                  const X=w*((j+.5)/4-.5)
                  B(X,Y+.746,.118,w*.231,.877,.126,green)
                  P(X,Y+.739,.192,w*.187,.579,0x3d4e48)
                  B(X,Y+.749,.202,.117,.432,.074,frame,0,0,.54)
               }
            }
            const gap=6.12-h-.186
            bevel(0,Y+h+.21+gap*.5,.17,w+.018,gap,.293,green)
            bevel(0,Y+5.959,.32,w+.138,.186,.396,frame)
            if(r){
               if(near)for(let j=0;j<(center?7:3);j++){
                  const m=center?7:3,u=w*((j+.5)/m-.5)
                  P(u,Y+5.293,.181,w*.799/m,.713,0x465953)
                  E(u,Y+5.293,.211,.241,.244,.113,green)
               }
               B(0,Y+5.723,.242,w+.039,.083,.192,green)
            }
         }
         B(0,35.826,.069,w+.014,2.173,.278,green)
         B(0,35.565,.201,w+.04,.117,.143,frame)
         if(near&&center)for(let j=-3;j<=3;j++){
            E(j*.417,35.098,.269,.243,.271,.113,green)
            O(j*.417,35.098,.291,.257,.288,.251,frame)
         }
      })
   }
   for(let [u,z] of section){
      B(x+u,26.5,z+.057,.147,20.076,.251,frame)
      if(near)B(x+u,26.551,z+.188,.063,20.073,.031,green)
   }
 }
 function marblePier(a,x){
   const {B,P,R,G,E,O,bevel,near,k}=a
   const ivory=k.finish('cream'),buff=k.finish('limestone')
   bevel(x,26.611,1.284,1.301,20.657,1.372,buff)
   if(near)for(let i=-4;i<=4;i++){
      const u=x+i*.132
      B(u,26.87,1.344,.093,16.653,.194,ivory)
      P(u+.056,26.947,1.297,.026,16.613,taupe)
   }
   bevel(x,17.617,1.573,1.457,2.183,1.619,ivory)
   for(let [y,w,h,d] of [[16.612,1.574,.279,1.651],[18.659,1.511,.137,1.669],[18.811,1.411,.136,1.493],
      [35.106,1.418,.216,1.517],[35.281,1.539,.162,1.572],[35.871,1.703,.216,1.708],[36.274,1.912,.212,1.863]]){
       bevel(x,y,d,w,h,d+.034,ivory)
   }
   for(let t of sides){
      E(x+t*.552,35.637,1.492,.498,.464,.517,ivory)
      O(x+t*.537,35.647,1.717,.292,.26,.232,buff)
      E(x+t*.209,35.624,1.513,.281,.586,.274,ivory,0,0,t*.429)
   }
   E(x,35.65,1.647,.241,.316,.242,ivory)
   E(x,36.609,1.413,.613,.626,.381,buff)
   O(x,36.601,1.637,.481,.466,.381,ivory)
   E(x,36.605,1.652,.271,.264,.121,granite)
 }
 function historicWindows(a,x,w,id,y,h,divider,ironwork){
    const {k,B,R,P,E,bevel,sheet,finish,near}=a
    const buff=k.finish('limestone'),lim=k.finish('cream')
    const columns=divider?3:2,wide=w*.742
    const W=wide/columns
    for(let i=0;i<columns;i++){
       const u=x+(i+.5-columns*.5)*W
       const b=divider&&i===1?1.258:divider?.852:1
       const size=W*b,offset=divider&&i!==1?Math.sign(i-1)*W*.084:0
       const frame=u+offset
       sheet(frame,y,.183,size,h,id*7+i)
       if(near){
          const divisions=size>1.823?4:2
          for(let j=1;j<divisions;j++)P(frame+size*(j/divisions-.5),y,.222,.046,h,ink)
          const rows=h>3.353?6:4
          for(let j=1;j<rows;j++)P(frame,y+h*(j/rows-.5),.224,size-.04,.047,metal)
       }
       for(let t of sides)B(frame+t*size*.482,y,.197,.073,h+.057,.122,metal)
       B(frame,y+h*.219,.229,size,.089,.08,ink)
       B(frame,y-h*.45,.243,size,.071,.084,metal)
    }
    for(let t of sides){
       const u=x+t*wide*.5
       bevel(u,y,.332,.204,h+.12,.321,lim)
       if(divider){
          const X=x+t*wide*.209
          bevel(X,y,.416,.281,h+.157,.353,lim)
          bevel(X,y+h*.472,.491,.359,.177,.352,buff)
       }
    }
    bevel(x,y-h/2,.541,wide+.422,.176,.534,buff)
    bevel(x,y+h/2,.413,wide+.35,.126,.519,lim)
    if(ironwork){
       const h0=y-h/2
       B(x,h0+.518,.763,wide+.241,.083,.093,metal)
       B(x,h0+.106,.714,wide+.137,.069,.204,ink)
       const n=floor(wide/.359)
       for(let i=0;i<n;i++){
          const u=x+wide*((i+.5)/n-.5)
          B(u,h0+.307,.723,.031,.411,.052,metal)
          if(near)B(u,h0+.312,.765,.113,.123,.044,metal,0,0,pi/4)
       }
       for(let t of sides)B(x+t*(wide*.5+.081),h0+.311,.738,.062,.494,.077,metal)
    }
 }
 function broadUpper(a,w){
    const {k,B,P,G,bevel,segment,arcade,cornice,finish,near,E,sheet}=a
    const ash=k.finish('limestone'),lim=k.finish('cream')
    const step=6.992
    steps(k,function eastStone(){B(0,11.139,.062,w,10.827,.151,ash)})
    for(let j=0;j<8;j++){
       const x=(j-3.5)*step
       steps(k,function highShop(){
          const outer=j===0||j===7
          const width=outer?5.227:step
          const u=outer?Math.sign(x)*(w/2-2.737):x
          historicWindows(a,u,width,j,8.804,4.071,!outer,false)
          historicWindows(a,u,width,j+9,13.559,3.739,!outer,true)
          if(j>0&&j<6)broadwayLetters(a,x,12.362,.978,j-1)
          if(!outer)castBay(a,x,j)
          else{
             const edge=w/2-2.814,X=edge*Math.sign(x)
             bevel(X,26.604,.424,5.617,20.969,.516,k.finish('redbrick'))
             for(let y of [19.534,25.612,31.68]){
                sheet(X,y,.466,2.095,4.233,j+y)
                B(X,y,.511,.061,4.325,.089,metal)
                for(let t of sides)B(X,y+t*.856,.527,2.092,.084,.091,metal)
                bevel(X,y-2.146,.683,2.67,.238,.766,lim)
                bevel(X,y+2.318,.708,2.844,.404,.77,ash)
                E(X,y+2.311,.757,.637,.586,.226,lim)
             }
             for(let t of sides){
                B(X+t*1.41,19.133,.561,.39,5.376,.517,lim)
                segment(X+t*1.896,21.805,X,23.314,.641,.384,.629,lim)
                segment(X+t*1.667,21.828,X,23.111,.969,.071,.194,ash)
             }
             E(X,22.137,.923,.698,.722,.244,lim)
          }
       })
    }
    for(let j=-3;j<=3;j++){
       const x=j*step
       steps(k,function capitals(){
          bevel(x,11.092,.418,1.652,10.587,.478,ash)
          if(near)for(let i=0;i<17;i++){
             B(x,6.384+i*.581,.439,1.634,.019,.036,taupe)
          }
          if(abs(j)<3)marblePier(a,x)
          else bevel(x,26.611,.693,.947,20.681,.773,lim)
       })
    }
    steps(k,function attic(){
       cornice(w,11.356,.767)
       cornice(w,16.22,1.282)
       cornice(w,36.997,1.596)
       B(0,41.551,.093,w,8.156,.201,lim)
       arcade(w,38.617,8,5.932)
       for(let i=0;i<8;i++){
          const u=w*((i+.5)/8-.5)
          if(!near)continue
          for(let j=-2;j<3;j++)P(u+j*.788,40.691,.323,.054,4.214,ink)
          for(let j=0;j<5;j++)P(u,39.046+j*.743,.328,4.533,.071,metal)
          B(u-w/16,41.347,.327,.513,6.591,.291,ash)
          if(i===7)B(w/2,41.347,.327,.513,6.591,.291,ash)
       }
       cornice(w,45.274,1.464)
       B(0,46.548,.191,w,1.769,.274,ash)
       for(let i=0;i<60;i++)B(w*((i+.5)/60-.5),46.56,.444,i%5?.114:.384,1.527,.346,lim)
       B(0,47.471,.483,w+.053,.237,.597,lim)
    })
 }
 function lowerBlock(a,id){
   const {k,B,P,G,R,E,bevel,sheet,finish,cornice,arcade,m,near}=a
   const e=fronts[id],W=e.length/2,classic=id<2
   const stone=k.finish('limestone')
   G(e.x,0,e.z,e.yaw,()=>{
      const width=e.length
      for(let [i,o] of stalls[id].entries())steps(k,function windows(){
         const {x,w,portal}=o
         G(x,0,0,0,()=>{
            if(portal===memorial){
               memorialPortal(a)
               return
            }
            const y=upperLine(id,x)
            if(w<1.44){B(0,2.934,-.413,w,5.981,1.714,finish.rose);return}
            if(portal){bank(a,portal);if(portal===east34)toySign(a)}
            else showcase(a,id,i,w,y,(id*2+i*3)%8)
            if(portal!==broadway){
               const bottom=portal?6.641+y:5.394
               const top=classic?6.796:7.014
               B(0,(bottom+top)/2,.068,w,top-bottom,.629,classic?finish.rose:storeMetal)
               for(let H of [top-.326,top-.153,top+.019])
                  bevel(0,H,.694+(H-top)*.357,w,.098,.761,classic?granite:bronze)
            }
            if(portal!==broadway&&portal!==memorial&&i>0){
               const X=-w*.5
               B(X,2.78+y*.5,.203,.447,5.55-y,.752,classic?finish.rose:slate)
               B(X,y+.317,.443,.467,.899,.449,slate)
               bevel(X,5.373,.791,.593,.107,.835,bronze)
               if((!id&&i%2&&!portal)||(id===1&&(i===11||i===14)))pierBox(a,X,y,i)
               if(classic&&i%2===1&&!portal){
                  const bronze=0x806541
                  B(X,3.586,.641,.191,.458,.163,storeMetal)
                  R(X,3.478,.649,X,3.736,.982,.037,bronze,6)
                  R(X,3.708,.666,X,3.714,.979,.031,storeMetal,5)
                  R(X,3.657,.977,X,3.758,.977,.094,bronze,8)
                  E(X,3.889,.977,.279,.361,.289,m.amber)
                  R(X,4.019,.977,X,4.068,.977,.123,bronze,8)
                  R(X,4.073,.977,X,4.145,.977,.034,storeMetal,6)
                  if(near){
                     B(X,1.813,.594,.226,.394,.068,storeMetal)
                     B(X,1.812,.637,.202,.147,.028,bronze)
                     for(const j of [-1,0,1])B(X,1.807+.023*j,.653,.138,.006,.006,bright)
                  }
               }
            }
            if(id===1){
               B(0,8.899,.091,w,4.671,.16,stone)
               historicWindows(a,0,w,i+61,8.817,3.77,true,false)
            }else if(id>1){
               B(0,8.923,.063,w,4.044,.169,0x51483f)
               const n=max(2,Math.round(w/1.558))
               for(let j=0;j<n;j++){
                  const u=w*((j+.5)/n-.5)
                  sheet(u,8.867,.198,w/n-.044,3.576,i*31+j)
                  B(u+w/(2*n),8.873,.226,.086,3.61,.113,metal)
               }
               B(0,9.681,.261,w,.096,.137,metal)
               bevel(0,7.069,.421,w,.127,.464,bronze)
            }
         })
      })
      if(!id){
         broadUpper(a,width)
         steps(k,function broadwayFlags(){G(0,5.751,.519,0,()=>flags(k,a,6,41.952,true))})
      }else steps(k,function higher(){
         cornice(width,11.081)
         if(id===1){
            southOrder(a,width)
            steps(k,function southAttic(){
            for(let j=0;j<=21;j+=3){
               const x=(j/21-.5)*width
               B(x,24.441,.243,.674,26.144,.488,cream)
               B(x,36.83,.311,.96,.473,.561,pale)
            }
            cornice(width,37.973,.789)
            B(0,41.611,.099,width,6.616,.209,cream)
            arcade(width,38.623,42,4.918)
            cornice(width,45.126,1.353)
            B(0,46.602,.188,width,1.651,.241,taupe)
            B(0,47.397,.347,width,.219,.562,cream)
            for(let i=0;i<147;i++){
               const x=(i/147-.5)*width+.22
               B(x,46.549,.351,i%7===0?.491:.189,1.392,.321,pale)
               B(x,44.457,.573,.262,.274,.522,cream)
            }
            G(0,4.74,0,0,()=>flags(k,a,6,width))
            })
         }else{
            standardFront(k,a,0,width,11.357,40.684,id===2?18:11,8,1)
            if(id===2){
               for(let x of [9.14,34.17]){
                  B(x,15.618,.407,10.1,17.72,.415,bronze)
                  a.panel(x,15.621,.671,9.91,17.529,x>20?18:19)
               }
            }else{
               B(16.96,16.79,.455,16.91,18.976,.693,black)
               a.panel(16.96,16.79,.835,16.573,18.713,18)
               a.brand(16.96,6.237,1.156,1.271)
            }
         }
      })
   })
 }
 // Street wall opposite the plaza. Both properties stream with the
 // Garment District, independently of the store. The corner lettering,
 // bronze entry labels and promenade posters occupy a single shared page.
 function northArt(k,phase,texture,raster){
   const {T}=k,panels=[],M=new T.Matrix4(),v=new T.Vector3()
   const legends=[
     ['URBAN OUTFITTERS','#202626','#f6f2dd','bold 43px Arial'],
     ['U O','#202626','#f6f2dd','bold 42px Arial'],
     ['1333   BROADWAY','#87602f','#fff6cd','bold 39px Georgia'],
     ['SHAKE  SHACK','#242929','#f8f4e8','bold 39px Arial'],
     ['Dr. Martens','#151613','#fdc937','bold 38px Georgia'],
     ['POKEWORKS','#eeeeea','#ce4e28','bold 39px Arial'],
     ['1350   BROADWAY','#273936','#e6c78d','38px Georgia'],
     ['Santander','#c62624','#fff5ec','bold 43px Georgia'],
     ['STARBUCKS','#143f31','#f1f2e5','bold 38px Arial'],
     ['Playa Bowls','#283e47','#f1f1de','italic bold 42px Georgia'],
     ['DAVE & ADAM\'S','#123854','#f9f8eb','bold 40px Arial'],
     ['S E R V I C E   E N T R A N C E','#292f2d','#eee6d7','bold 31px Arial']
   ]
   const map=texture(1024,384,c=>{
      const chip=(id,x,y,w,h)=>{
         const g=new T.PlaneGeometry(),u=g.attributes.uv
         panels[id]=g
         for(let j=0;j<4;j++)u.setXY(j,(x+2+(w-4)*u.getX(j))/1024,1-(y+2+(h-4)*(1-u.getY(j)))/384)
         c.setTransform(1,0,0,1,x,y)
         c.beginPath();c.rect(0,0,w,h)
         c.save();c.clip()
         c.textAlign='center';c.textBaseline='middle'
      }
      for(let row=0;row<4;row++)phase(function streetNames(){
         for(let n=0;n<3;n++){
            const i=row*3+n,[word,base,color,font]=legends[i]
            chip(i,n*340,row*56,340,56)
            c.fillStyle=base;c.fillRect(0,0,340,56);c.font=font
            c.translate(170,30);c.scale((i===1?167:312)/c.measureText(word).width,1)
            c.fillStyle='#10120d4f';c.fillText(word,1,2)
            c.fillStyle=color;c.fillText(word,0,0)
            c.restore()
         }
         raster(c)
      })
      const ink=['#2a3736','#ba563b','#876a4e','#2a3639','#ded09b','#184434','#263c47','#923124']
      for(let i=0;i<8;i++)phase(function graphic(){
         chip(i+12,i*128,224,128,160)
         c.fillStyle=ink[i];c.fillRect(0,0,128,160)
         for(let j=0;j<13;j++){
            const a=i*1.36+j*.263,x=56+23*sin(a),y=112+21*cos(a*.812)
            c.fillStyle=[ink[(i+1)%8],ink[(i+3)%8],'#f1d995'][j%3]
            c.beginPath();c.ellipse(x,y,7+j,12+1.971*j,a,0,turn);c.fill()
         }
         c.fillStyle='#e0bf87';c.fillRect(8,7,112,1.54)
         c.fillStyle=i===4?'#2b3234':'#f5efd8';c.font='bold 22px Arial'
         c.fillText(['MIDTOWN','THE EDIT','VINTAGE','BROADWAY','LUNCH','COFFEE','NYC','NEW YORK'][i],64,31,109)
         c.font='bold 8px Arial';c.fillText('3 5 T H    S T R E E T',64,49,106)
         c.restore();raster(c)
      })
   },true)
   const lettering=new T.MeshBasicMaterial({map})
   lettering.userData.noShadow=true
   const pane=new T.PlaneGeometry()
   pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   const plate=(i,x,y,z,w,h,a=0)=>{
      M.makeRotationY(a).scale(v.set(w,h,1)).setPosition(x,y,z)
      k.add(panels[i],lettering,M)
   }
   const glass=(x,y,z,w,h,j,seed,up=false)=>{
      const depth=k.shared.shopDepth
      if(!depth?.userData?.encode){
         k.plane(x,y+h*.5,z,w,h,up?0x435459:0x243236)
         return
      }
      depth.userData.encode(pane,0,0,h,w,0,{x:0,w,h,j,seed,office:up})
      k.add(pane,depth,M.makeScale(w,h,1).setPosition(x,y+h*.5,z))
   }
   return {glass,plate}
 }
 function northFront(k,f,near){
   const west=+f.id===1015226
   if(!west&&+f.id!==1080606)return false
   // The returning offices and rear facades still use the measured wall.
   // Never replace a registered room, even if the merchant census changes.
   if(f.upperOnly||f.room||f.z< -3300||f.w<3.52)return false
   const {w,ry,h}=f,south=abs(ry)<.27,corner=west&&w<4.4
   const sixth=!west&&ry>1.5,main=!west&&ry< -1&&w>28
   const row=west?(south?[[.315,11],[1,0]]:corner?[[1,1]]:
        [[.394,0],[.522,2],[.672,5],[.805,4],[1,3]]):
        (south?[[1,7]]:main?[[.54,6],[1,8]]:sixth?
          [[.257,7],[.539,9],[.631,11],[1,10]]:[[.369,8],[1,7]])
   const k35=k.shared.heraldNorthArt||k.sharedSheets('heraldNorthArt',northArt,()=>k.shared.heraldNorthArt,false)
   const B=k.box,P=k.plane,R=k.rod,{plate,glass}=k35
   const grade=u=>k.height(f.x+cos(ry)*u+.306*sin(ry),f.z-sin(ry)*u+.306*cos(ry))-f.base
   const signY=west?h-4.579:f.ground-1.314
   const head=signY-.511,top=west?h:f.ground
   const casing=west?0x313838:0x39564f,back=west?0x191e20:0x253835
   const strip=west?0x929387:0x899a84,masonry=west?0xac9681:0xb7af93
   const rich=near&&!k.eco
   k.front(f,()=>{
      B(0,top*.5-.318,.081,w-.054,top+.62,.129,back)
      let start=-w*.5
      row.forEach(([t,id],j)=>{
         const end=(t-.5)*w,width=end-start,u=(start+end)*.5,n=max(1,Math.round(width/4.235))
         const bay=(width-.25)/n,door=floor((n-.1)/2)
         const entry=start+.125+(door+.5)*bay
         const brass=id===2||id===6,fast=id===3||id===5||id===8||id===9
         const meal=[6,6,43,10,6,15,43,43,9,15,6,43][id]
         const signColor=[back,back,0x916933,0x262c2a,0x161616,0xf1eee7,0x253831,0xb62722,0x164d38,0x253c45,0x193e5e,0x202929][id]
         const textWidth=min(width-.381,[13.3,2.348,5.762,7.661,5.349,5.414,5.417,5.4,6.473,4.879,6.13,3.263][id])
         const fascia=brass?0x725734:signColor
         B(u,signY,.226,width-.073,1.061,.397,fascia)
         if(!brass)plate(id,u,signY,.437,textWidth,id===0?.798:.625)
         // 1333 has a steel-framed upper gallery on the same two-storey
         // podium as the shop. The taller 1350 retail floor has transoms.
         const lip=signY+.561,Y=top-(west?.393:.208)
         for(let b=0;b<n;b++){
            const x=start+.125+bay*(b+.5),W=bay-.161,y=grade(x)
            const seed=Math.round(100*x)+f.seed+j*17
            if(near){
               if(id===11&&b!==door){
                  B(x,(head+y)*.5,.174,W,head-y,.094,0x53595a)
                  const l=rich?26:13
                  for(let i=0;i<l;i++)P(x,y+(i+.41)*(head-y)/l,.226,W-.093,.022,0x353b3c)
               }else glass(x,y+.216,.178,W,head-y-.222,meal,seed)
               if(west)glass(x,lip,.183,W,Y-lip,6,seed+8,true)
               else P(x,(lip+Y)*.5,.19,W,Y-lip,0x415c54)
               B(x,y-.091,.209,W-.026,.664,.119,0x514d46)
               B(x,y+.212,.294,W+.035,.064,.17,strip)
               B(x,y+2.983,.259,W,.113,.157,casing)
               if(b!==door)B(x,(head+y)*.5,.246,.066,head-y-.1,.111,casing)
               if(rich&&id!==11&&n>=3&&b!==door&&b%3===0){
                  const X=x+.207*W
                  B(X,y+1.541,.214,.918,1.372,.032,back)
                  plate(12+(id+b+4)%8,X,y+1.541,.239,.874,1.327)
               }
               if(west){
                  B(x,lip+.98,.286,W,.061,.083,casing)
                  for(let i=-1;i<=1;i++)B(x+i*W*.25,(lip+Y)*.5,.254,.057,Y-lip,.102,casing)
               }else B(x,lip+.211,.264,W,.086,.134,strip)
            }else{
               P(x,(y+head)*.5,.185,W,head-y,0x364648)
               P(x,(lip+Y)*.5,.187,W,Y-lip,0x44605e)
            }
            const q=x-bay*.5
            B(q,top*.5-.093,.211,.156,top+.17,.167,casing)
            if(rich)P(q,top*.5,.299,.027,top,strip)
         }
         B(u,signY-.511,.348,width-.086,.064,.226,strip)
         B(u,signY+.517,.325,width-.093,.093,.301,casing)
         for(let t of sides){
            const q=u+t*(width*.5-.112),y=grade(q)
            B(q,(top+y)*.5-.121,.224,.208,top-y+.215,.204,west?casing:masonry)
            if(near){
               B(q,y+.267,.282,.218,.613,.246,0x5a544e)
               P(q,head*.602,.344,.033,head*.733,strip)
            }
         }
         // Closed paired doors at the original wall, with a deep bronze
         // entry hood at the two office numbers.
         const y=grade(entry),H=brass?3.193:2.872
         if(near){
           B(entry,y+H*.5,.264,2.013,H,.164,brass?bronze:casing)
           glass(entry,y+.148,.357,1.858,H-.271,meal,f.seed+11+j)
           for(let s of sides){
              B(entry+s*.932,y+H*.5,.397,.081,H,.107,brass?bright:casing)
              B(entry+s*.458,y+.147,.411,.899,.173,.084,casing)
              R(entry+s*.091,y+.935,.477,entry+s*.091,y+1.588,.477,.023,brass?bright:silver,5)
              B(entry+s*.453,y+1.201,.422,.889,.063,.07,brass?bronze:casing)
           }
           B(entry,y+H*.5,.394,.061,H,.082,casing)
           B(entry,y+.024,.362,2.079,.104,.504,0x978c76)
         }
         if(brass){
            const height=y+3.49,W=min(width-.286,6.192)
            B(entry,height,1.324,W,.396,2.377,bronze)
            B(entry,height+.146,1.294,W+.057,.071,2.518,bright)
            B(entry,height-.179,1.348,W+.083,.068,2.436,0x473e30)
            B(entry,height,2.541,W+.029,.323,.069,fascia)
            plate(id,entry,height,2.591,W*.735,.271)
            if(near)for(let s of sides){
               const x=entry+s*(W*.5-.251)
               R(x,height+.178,2.376,x,height+1.582,.188,.025,bronze,6)
               B(x,height-.221,1.417,.079,.034,1.893,0xf4dc9d)
            }
         }else if(near&&fast&&n>1){
            const x=entry+(entry>u?-1:1)*1.404
            B(x,y+3.754,.704,.081,.092,.822,casing)
            B(x,y+3.261,1.064,.093,.927,.873,signColor)
            for(const s of sides)plate(id,x+s*.059,y+3.267,1.066,.829,.232,s*pi*.5)
         }
         start=end
      })
      B(0,top-.124,.309,w-.043,.209,.414,masonry)
      if(west){
         B(0,top-.264,.257,w-.037,.084,.356,strip)
         B(0,top-.372,.232,w-.114,.131,.333,back)
      }else{
         // Verdigris spandrels continue just above the newer storefronts.
         // Retain the common carved first sill and all existing office glass.
         const N=window.CityBays(f.type,w,f.seed,f.front),bay=w/N,pitch=(h-top)/(f.floors-1)
         for(let r=1;r<=2;r++)for(let i=0;i<N;i++){
            const x=bay*(i+.5-N*.5),y=top+pitch*r+(r===1?.265:.048)
            // The first apron stops above the projecting limestone band.
            // Its narrow edge rollers stand proud of the old carved trim.
            const z=r===1?.469:.342,height=min(.966,pitch*(r===1?.157:.22)),width=bay*.579
            B(x,y,z-.073,width,height,.146,0x385a52)
            if(rich){
               P(x,y,z+.014,width*.866,height*.837,0x4a6b60)
               B(x,y-height*.5,z-.017,width+.073,.061,.092,0x283e39)
               for(const s of sides)P(x+s*width*.391,y,z+.029,.039,height*.857,0x738e7d)
            }
         }
      }
   })
   return true
 }
 const northFamily=list=>list.some(o=>+o.id===1015226||+o.id===1080606)
 window.HeraldNorth={
    front:northFront,district:northFamily,
    prepare(k,list){
       if(northFamily(list)&&!k.shared.heraldNorthArt)k.sharedSheets('heraldNorthArt',northArt,()=>k.shared.heraldNorthArt)
    }
 }
 function shopBlock(k,lod){
  const a=api(k,lod),{face}=a
  if(!lod){
     const local=frontageKit(k,a)
     for(let id=0;id<4;id++)lowerBlock(local,id)
     steps(k,function redWrap(){holdout(k,local,lod)})
     returns(k,local,lod)
     steps(k,function finishFront(){local.dispose()})
  }else{
     for(let id=0;id<4;id++)steps(k,function outerBays(){middleFront(k,a,id)})
     steps(k,function redWrap(){holdout(k,a,lod)},function service(){returns(k,a,lod)})
  }
  steps(k,function roofFronts(){
  // Stepped Seventh Avenue annex and roof machinery.
  for(const [lo,hi,p] of tiers){
   if(lo<47.8||hi-lo<3.55)continue
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
    if(Math.hypot(x-X,z-Z)<7.01)continue
    face(X,Z,x,z,w=>{
     const n=Math.max(1,Math.round(w/4.278)),floors=Math.max(1,Math.round((hi-lo)/4.56))
     standardFront(k,a,lod,w,lo+.146,hi-lo-.229,n,floors,z< -18?2:1)
    })
   }
  }
  })
 }
 // Interpretive cooling banks sit on the raised east service strip.
 // Its final fan sits fully on the deck, inside the return at x=-80.
 function plant(k,lod,decks){
  const {box:B,rod:R}=k
  decks?.reserve(-106,10.4,49.4,6.8,59.21)
  decks?.reserve(-113.8,-18.5,42.6,6,54.8)
  for(let j=0;j<6;j++){
    let x=-127+j*8.47
    B(x,57.8,10.4,5.846,1.62,4.751,0x868680)
    B(x,58.662,10.4,6.02,.158,4.857,slate)
    R(x,58.716,10.4,x,59.001,10.4,1.981,metal,12)
    if(lod===2)continue
    R(x,58.933,10.4,x,59.196,10.4,.419,stone,8)
    for(let q=0;q<4;q++)B(x,59.069,10.4,4.287,.081,.076,stone,q*pi/4)
    for(const s of [-1,1]){
      B(x,57.81,10.4+s*2.425,5.21,1.19,.16,metal)
      if(lod===0)for(let j=0;j<5;j++)B(x,57.39+j*.213,10.4+s*2.52,5.28,.052,.125,taupe)
    }
  }
  B(-113.8,52.39,-18.5,41.12,.606,5.423,metal)
  for(let j=0;j<9;j++){
    let x=-131.9+j*4.529
    B(x,53.441,-18.5,4.161,1.511,4.315,slate)
    B(x,54.174,-18.5,3.944,.196,4.113,stone)
    if(lod===2)continue
    for(let q=-3;q<=3;q++)B(x+.507*q,54.296,-18.5,.242,.097,3.67,taupe)
  }
 }
 // Herald Square Park. The four main corners of BIN 1089436 give the
 // orientation of the clock, the long sightline and the axis of the gates.
 const bnX=-13.234,bnZ=-24.715,bnYaw=.16729,pavement=.051
 const bnPt=(u,v)=>[bnX+u*cos(bnYaw)+v*sin(bnYaw),bnZ-u*sin(bnYaw)+v*cos(bnYaw)]
 const patina=0x34433f,brown=0x3c3832,putty=0xbab3a5,grey=0x928d84,ivied=0x324635,
       grating=0x20302e,pine=0x22443d,yolk=0xf5ae28,grape=0x512522
 function courtFinish(k,m){
   if(m.court)return m.court
   const T=k.T
   const mineral=(bronze)=>{
      const mat=new T.MeshStandardMaterial({color:bronze?0x47504c:0xc7c0b1,
         roughness:bronze?.392:.874,metalness:bronze?.452:.034,side:T.DoubleSide})
      mat.customProgramCacheKey=()=>bronze?'herald-verdigris':'herald-ashlar'
      mat.onBeforeCompile=shader=>{
         shader.vertexShader='varying vec3 bPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n bPosition=position;')
         shader.fragmentShader=`varying vec3 bPosition;
         float bRand(vec2 p){
            vec3 f = fract(vec3(p.xyx)*vec3(.1217,.1973,.1753));
            f += dot(f,f.yzx+19.19);
            return fract((f.x+f.y)*f.z);
         }
         float bNoise(vec2 p){
            vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(bRand(i),bRand(i+vec2(1.,0.)),f.x),
                       mix(bRand(i+vec2(0.,1.)),bRand(i+vec2(1.,1.)),f.x),f.y);
         }
         `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         vec2 bCoord=bPosition.xy+vec2(.5949,.8176)*bPosition.z;
         float rain=bNoise(bCoord*vec2(11.,2.));
         float grain=bRand(floor(bCoord*258.));
         float fall=1.-smoothstep(.006,.037,max(length(dFdx(bCoord)),length(dFdy(bCoord))));
         `+(bronze?`
         float oxide=smoothstep(.47,.9,bNoise(bCoord*3.6)*.52+rain*.48);
         float brg=.83+.14*rain+.187*bNoise(bCoord*41.)+.28*fall*(grain-.5);
         diffuseColor.rgb*=brg*mix(vec3(.722,.69,.65),vec3(.621,1.319,1.244),oxide);
         `:`
         float streak=smoothstep(.262,.911,rain*.613+.39*bNoise(bCoord*vec2(2.,1.4)));
         float chip=grain<.059?-.45:(grain>.927?.3:.143*(grain-.5));
         diffuseColor.rgb*=.828+.137*bNoise(bCoord*7.)+.106*rain+.086*bNoise(bCoord*52.)-.118*streak+chip*fall;
         `))
      }
      return mat
   }
   const value={ashlar:mineral(false),verdigris:mineral(true)}
   const face=new T.MeshBasicMaterial({color:0x123428})
   face.userData.heraldMotion={which:'eyes',clock:k.time||{value:0}}
   face.userData.noShadow=true
   value.eyes=face
   value.paper=new T.MeshStandardMaterial({map:typeof document==='undefined'?null:k.tex(1280,1024,c=>courtArt(k,c),true),
      transparent:false,alphaTest:.36,roughness:.764,side:T.DoubleSide})
   value.paper.userData.noShadow=true
   value.lit=value.paper.clone()
   value.lit.emissiveMap=value.paper.map;value.lit.emissive.set(0xffddb4)
   value.lit.emissiveIntensity=.413
   steps(k,function courtReady(){m.court=value})
   return value
 }
 function courtKit(k,a,lod){
   const {T,m}=a,G=k.group
   const fm=courtFinish(k,m),normal=!k.eco&&!lod
   const unit=new T.SphereGeometry(.5,normal?9:7,normal?6:4)
   const e=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4(),v=new T.Vector3()
   function E(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
      M.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z)
      k.add(unit,c,M)
   }
   function panel(x,y,z,w,h,u,r,U,R){
      if(r>=517&&R<=892&&u>=357){
         u=357+(u-357)*counterWidth
         U=357+(U-357)*counterWidth
      }
      a.uv(x,y,z,w,h,r>415?fm.lit:fm.paper,u/1280,1-R/1024,U/1280,1-r/1024)
   }
   function mesh(p,i,c){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i)
      k.add(g,c);g.dispose()
   }
   // The arch, grille and roof contain hundreds of individual quads.
   // k.add copies vertices immediately. Reuse the same four vertices and
   // recompute their normals, retaining both triangles on folded panels.
   const quad=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3)
   const front=new T.Uint16BufferAttribute([0,1,2,0,2,3],1)
   const reverse=new T.Uint16BufferAttribute([2,1,0,3,2,0],1)
   quad.setAttribute('position',points)
   function Q(A,B,C,D,c,back=false){
      points.setXYZ(0,...A);points.setXYZ(1,...B);points.setXYZ(2,...C);points.setXYZ(3,...D)
      quad.setIndex(back?reverse:front)
      quad.computeVertexNormals()
      k.add(quad,c)
   }
   // Contours follow anatomical and cast sections, with optional
   // fluting and a longitudinal drift for the folds of a peplos.
   function mold(rows,c,n=normal?12:8,folds=0){
      const p=[],idx=[]
      for(let j=0;j<rows.length;j++){
         const [y,x,z,w,d=w,twist=0]=rows[j]
         for(let i=0;i<n;i++){
            const t=i*turn/n,a=t+twist
            const q=folds?1+folds*(.69*sin(t*6)+.49*cos(t*9+1.94)+.3*sin(t*3+y)):1
            p.push(x+sin(a)*w*q,y,z+cos(a)*d*q)
            if(j){
               const g=(j-1)*n+i,b=(j-1)*n+(i+1)%n
               idx.push(g,b,g+n,g+n,b,b+n)
            }
         }
      }
      const l=rows.length-1
      for(let i=1;i<n-1;i++)idx.push(0,i+1,i,l*n,l*n+i,l*n+i+1)
      mesh(p,idx,c)
   }
   function turner(x,z,rows,c,n=12){
      mold(rows.map(([h,r,d])=>[h,x,z,r,d]),c,n)
   }
   function thread(ps,r,c,n=normal?6:4){
      for(let i=1;i<ps.length;i++)k.rod(...ps[i-1],...ps[i],r,c,n)
   }
   function loop(x,y,z,r,t,c,d=0,n=24){
      const g=new T.TorusGeometry(r,t,normal?6:4,n)
      if(d)M.makeRotationX(d);else M.identity()
      k.add(g,c,M.setPosition(x,y,z));g.dispose()
   }
   return {...a,G,E,Q,mesh,panelPhoto:a.panel,panel,mold,turner,thread,loop,fm,normal,k,lod,dispose(){unit.dispose();quad.dispose()}}
 }
 const counterWidth=.587
 function courtArt(k,c){
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    const oval=(x,y,w,h,col)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fillStyle=col;c.fill()}
    const words=(s,x,y,size,w,col,font='Arial',bold=false)=>{
       c.font=(bold?'bold ':'')+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
    }
    const heavy=(s,x,y,h,w,col)=>words(s,x,y,h,w,col,'Arial',true)
    const saffron='#ffbe26',yellow='#ffd457',coffee='#422a1f',black='#182729',cream='#fff5d5'
    steps(k,function engraving(){
       const incise=(s,x,y,h,w)=>{
          words(s,x+.7,y+1.23,h,w,'#e2d8ca','Georgia',true)
          words(s,x,y,h,w,'#403932','Georgia',true)
       }
       incise('A   M E M O R I A L   T O',512,32,14,383)
       incise('JAMES GORDON BENNETT   (1795–1872)',512,62,25,933)
       incise('FOUNDER   OF   THE   NEW   YORK   HERALD   IN   1835',512,89,15,911)
       incise('A N D   H I S   S O N',512,116,13,414)
       incise('JAMES GORDON BENNETT   (1841–1918)',512,147,25,936)
       incise('P U B L I S H E R    O F    T H E    H E R A L D',512,176,15,743)
       const lines=[
          ['MINERVA  AND  THE  TWO  BELLRINGERS','ORIGINALLY  STOOD  ON  THE  CORNICE','OF  THE  NEW  YORK  HERALD  BUILDING','ON  WEST  THIRTY  FIFTH  STREET','CARVED  AND  CAST  IN  BRONZE  BY','JEAN  ANTONIN  CARLÈS  OF  FRANCE','THEY  MARKED  THE  HOURS  ABOVE','THE  SQUARE  UNTIL  THE  YEAR  1921'],
          ['THE  FIGURES  WERE  PRESERVED  BY','NEW  YORK  UNIVERSITY  AND  GIVEN','ON  PERMANENT  LOAN  TO  THE  CITY','THE  DEPARTMENT  OF  PARKS  HAS','RESTORED  THE  CLOCK  AND  BRONZES','TO  HERALD  SQUARE  IN  A  GRANITE','MONUMENT  DESIGNED  BY  ARCHITECT','AYMAR  EMBURY  THE  SECOND']
       ]
       for(let i=0;i<2;i++)for(let j=0;j<8;j++)incise(lines[i][j],262+500*i,212+j*20.7,16,463)
       incise('M C M X L',511,389,17,181)
    })
    steps(k,function insignia(){
       c.save();c.translate(1152,129)
       for(let s of sides){
          c.save();c.rotate(.652*s)
          box(-3,-94,6,188,saffron);oval(0,107,7,7,yellow)
          box(-17,-123,34,68,saffron)
          for(let j=0;j<7;j++)box(-15,-118+9*j,31,1,'#db8414')
          box(-13,-124,26,5,saffron);box(-13,-58,26,5,saffron)
          c.restore()
       }
       oval(0,4,77,72,saffron);oval(0,4,72,67,'#20332e')
       for(let u=-1;u<=1;u++){
          c.beginPath();c.moveTo(17*u,-15);c.bezierCurveTo(17*u+22,-41,17*u-17,-37,17*u+3,-53)
          c.lineWidth=5;c.strokeStyle=saffron;c.stroke()
       }
       box(-49,-19,98,9,saffron)
       for(let s of sides)box(s*96-17,5,34,49,saffron)
       c.rotate(-.083)
       box(-97,-11,194,48,saffron);heavy('WAFELS & DINGES',0,13,18,179,coffee)
       c.restore()
       box(1027,262,250,150,'#193735')
       box(1032,267,240,140,'#eee7c7');box(1035,270,234,134,'#244541')
       words('HERALD',1152,314,36,207,'#f5edd0','Georgia')
       words('SQUARE',1152,353,36,207,'#f5edd0','Georgia')
       words('P A R K',1152,384,14,134,'#f6d077','Georgia')
    })
    steps(k,function kioskSign(){
       heavy('wafels & dinges',383,469,93,729,'#ad352b')
       box(773,423,500,82,saffron)
       heavy('wafels & dinges',1023,462,59,474,coffee)
       for(let j=0;j<3;j++){
          const w=[171,242,501][j],x=[354,529,775][j]
          box(x,902,w,119,j===0?yellow:saffron)
          heavy(['espresso','pick up','ice cream and shakes'][j],x+w/2,962,43,w-16,coffee)
       }
    })
    const waffle=(x,y,s,t)=>{
       c.save();c.translate(x,y);c.scale(s,s);c.rotate(t*.187)
       oval(0,6,71,53,'#a8642f');oval(0,1,71,53,'#f79f38')
       for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
          if(i*i+j*j>10)continue
          box(i*18-6,j*14-5,14,11,'#9c4e18')
          box(i*18-4,j*14-3,12,8,'#b86521')
       }
       if(t>0){
          for(let j=0;j<6;j++){
             c.beginPath();c.moveTo(-53+j*21,26);c.lineTo(-37+j*17,-37)
             c.lineWidth=5;c.strokeStyle='#633313';c.stroke()
          }
          oval(0,-29,30,24,'#fff0d7');oval(-5,-40,24,22,'#fffbeb')
          for(let i=0;i<6;i++){
             oval(45*cos(i),16*sin(i)-19,9,8,i%2?'#ab2935':'#672b2d')
          }
       }
       c.restore()
    }
    steps(k,function chalkBoard(){
       box(4,517,344,503,coffee)
       box(11,524,330,488,cream)
       box(16,529,320,478,'#fbb72a')
       box(16,529,320,84,coffee)
       heavy('summer dinges',176,560,36,303,'#fff4d7')
       words('taste the other side',176,593,18,299,cream,'Georgia')
       waffle(176,727,1.837,1)
       box(31,836,290,44,coffee);heavy('brussels • liège',176,861,27,264,cream)
       words('fresh Belgian wafels',176,918,24,293,coffee,'Georgia')
       heavy('ice cream  +  coffee',176,964,24,281,coffee)
       c.save();c.translate(357,0);c.scale(counterWidth,1);c.translate(-357,0)
       box(357,517,620,376,coffee)
       box(362,523,610,364,'#ffd263')
       box(362,523,610,77,'#533329')
       heavy('WAFELS      &      DINGES',668,561,45,561,'#fff1c5')
       box(663,608,3,274,'#b47931')
       for(let j=0;j<2;j++){
          const x=513+302*j
          heavy(j?'drinks + shakes':'belgian wafels',x,634,27,284,'#4b2618')
          const lines=j?['coffee · espresso','hot chocolate','belgian mocha','lemonade','vanilla shake','dark chocolate','strawberry','cold brew']:['brussels','liège','de bom','de throwdown','strawberries','banana + cream','speculoos','chocolate']
          for(let i=0;i<8;i++){
             const y=677+i*27
             words(lines[i],x-22,y,17,189,coffee)
             heavy((4+(i+j)%4)+'.00',x+106,y,15,51,coffee)
             if(i<7)box(x-133,y+13,269,1,'#bb8448')
          }
       }
       box(984,517,290,375,'#ed9c26')
       heavy('dinges',1129,595,68,251,coffee)
       waffle(1126,755,1.53,1)
       heavy('new york city',1129,857,23,257,coffee)
       c.restore()
    })
    // Use the same waterproofed enamel atlas as the historic plaque. Keep
    // both district panels in the right margin of the counter's menu row.
    steps(k,function districtMap(){
       c.save()
       c.translate(904,517)
       const green='#193934',brass='#ddc588',paper='#eff1de',ink='#27312f'
       box(0,0,182,375,green)
       heavy('34th Street District',91,22,16,162,paper)
       box(8,37,166,1,brass)
       words('HERALD SQUARE',91,51,11.7,160,brass,'Georgia',true)
       box(8,63,166,199,paper)
       for(let i=0;i<6;i++){
          const y=77+29*i
          for(let [x,X] of [[8,27],[36,87],[97,150],[159,174]]){
             box(x,y,X-x,18,'#cdcdbf')
             for(let j=x+2;j<X-2;j+=7)box(j,y,1,18,'#dcdecf')
          }
       }
       box(37,106,37,18,'#b7a48f')
       box(119,135,31,18,'#b7a48f')
       box(8,164,19,47,'#b7a48f')
       c.beginPath();c.moveTo(54,66);c.lineTo(158,262)
       c.lineWidth=8;c.strokeStyle=paper;c.stroke()
       for(const [x,y,X] of [[87,104,78],[97,172,114]]){
          c.beginPath();c.moveTo(x,y);c.lineTo(X,y);c.lineTo(x,139)
          c.fillStyle='#73a759';c.fill()
       }
       for(let i=0;i<7;i++)heavy('W '+(36-i)+' St',119,71+29*i,6.3,42,ink)
       for(let [x,t] of [[32,'7th Ave'],[92,'6th Ave'],[154,'5th Ave']]){
          c.save();c.translate(x,200);c.rotate(-pi/2);heavy(t,0,0,7,50,ink);c.restore()
       }
       c.save();c.translate(136,220);c.rotate(1.083);heavy('BROADWAY',0,0,5.4,44,ink);c.restore()
       heavy("Macy's",55,115,8,34,ink)
       heavy('Empire',134,141,6.3,30,ink)
       heavy('State',134,148,6.3,30,ink)
       heavy('Penn',19,182,6.3,19,ink)
       heavy('Sta.',19,189,6.3,19,ink)
       oval(82,118,6,6,paper);oval(82,118,4.5,4.5,'#cb2b21')
       oval(18,75,8,8,ink);heavy('N',18,75,8,11,paper)
       heavy('34 St - Herald Sq',91,282,12.9,157,paper)
       for(let j=0;j<8;j++){
          const x=22+j*19.7
          box(x-8.5,295.5,17,17,j<4?'#25525b':'#f3e8bf')
          heavy('BDFMNQRW'[j],x,305,11.5,17,j<4?'#fffaed':ink)
       }
       box(8,322,166,1,brass)
       heavy('N    Bryant Park    Times Square',91,338,10,160,paper)
       heavy('S    Greeley Square    Flatiron',91,359,10,160,paper)
       c.restore()
    })
    steps(k,function historyMarker(){
       c.save();c.translate(1093,517)
       const white='#fffaf4',slate='#393939',paper='#ddd9ce'
       box(0,0,182,375,'#bf2720')
       heavy('know NYC',71,29,22,115,white)
       box(12,46,158,1,white)
       heavy('34th Street district',91,62,14,157,white)
       heavy('Herald',77,111,39,137,white)
       heavy('Square',84,148,39,149,white)
       // Original line drawing of the former low, arcaded newspaper hall.
       box(0,176,182,86,paper)
       box(0,246,182,16,'#77756e')
       for(let [x,y,w] of [[0,189,31],[31,184,17],[57,178,41],[102,191,27],[128,180,39],[151,184,31]]){
          box(x,y,w,250-y,'#9a968c')
          for(let i=0;i<floor((w-4)/4);i++)for(let j=y+4;j<237;j+=7)box(x+2+i*4,j,2,4,'#56534e')
          box(x,y,w,2,slate)
       }
       box(0,200,169,47,'#ccc8bd')
       box(0,197,172,3,slate)
       box(0,219,169,2,slate)
       for(let j=0;j<13;j++){
          const x=7+j*13
          box(x-3,204,6,13,'#595652')
          box(x-4,231,8,15,slate)
          oval(x,231,4,6,slate)
          box(x+5,200,1,47,'#736f67')
       }
       box(51,211,76,7,paper);heavy('N E W   Y O R K   H E R A L D',89,215,5.1,73,slate)
       for(let i=0;i<11;i++){
          const x=12+i*15+sin(i*3.5)*5,y=243+sin(i*4.17)*4
          box(x-1,y,2,8,slate);oval(x,y-1,1.6,1.6,slate)
       }
       words('The New York Herald',91,281,13,162,white,'Georgia',true)
       const lines=['The square takes its name from the','newspaper that made its home on','Broadway at West 35th Street.','The great bronze figures from its','clock now stand in the park.']
       for(let i=0;i<lines.length;i++)words(lines[i],91,303+i*12.5,9.5,163,white)
       c.restore()
    })
 }
 function portrait(a,c,helmet=0){
   const {E,mold,R,turner,thread,normal}=a
   const q=helmet===2?1.293:1
   const at=(x,y,z,w,h,d,rx=0,rz=0)=>E(x*q,y*q,z*q,w*q,h*q,d*q,c,0,rx,rz)
   mold([[0,0,-.023,.068,.083],[.102,0,-.009,.081,.072],[.121,0,.028,.078,.094],
      [.167,0,.009,.106,.132],[.247,0,.004,.119,.129],[.319,0,-.011,.102,.099],[.342,0,-.014,.063,.061]]
         .map(s=>s.map(x=>x*q)),c,normal?12:9)
   at(0,.166,.145,.037,.081,.041,-.321)
   at(0,.113,.106,.082,.033,.048)
   for(let t of sides){
      at(.112*t,.182,-.011,.034,.066,.036)
      at(.047*t,.227,.121,.105,.021,.032,0,.192*t)
      if(normal){
         at(.047*t,.209,.123,.046,.018,.017,0,-.139*t)
         at(.072*t,.167,.093,.046,.037,.039)
      }
   }
   if(helmet===2){
      turner(0,-.015,[[.271,.171],[.341,.181],[.448,.139],[.487,.053]],c,12)
      at(0,.251,.057,.317,.072,.277,-.338)
      for(let s of sides){
         at(.112*s,.114,-.08,.163,.274,.149,-.267,.287*s)
         for(let j=0;j<4;j++)at((.092+j*.016)*s,.183-.038*j,-.086+.024*j,.077,.123,.084,.17,.124*s)
         R(.056*s,.376,.107,.141*s,.504,.129,.024,c,6)
      }
      // Crest, brow plate, cheek guards and ridges in the plume.
      for(let i=-1;i<=1;i++){
         const dx=i*.026
         thread([[dx,.37,.091],[dx,.524,.089],[dx,.57,.024],[dx,.551,-.127],
            [dx,.427,-.239],[dx,.264,-.233]],i?.024:.041,c,6)
      }
      at(0,.318,.113,.171,.139,.056)
   }else if(helmet===1){
      turner(0,-.02,[[.262,.149],[.299,.151],[.343,.121],[.355,.083]],c,10)
      at(0,.268,.113,.267,.031,.166,-.231)
      for(let s of sides)at(.105*s,.241,-.049,.064,.101,.158)
   }else{
      at(0,.294,-.022,.251,.099,.273,.219,.173)
      for(let j=0;j<7;j++){
         const t=j*.917
         at(.098*sin(t),.288+.016*cos(t),.107*cos(t),.079,.108,.072,.24,.556)
      }
      at(0,.071,-.096,.147,.15,.154)
   }
 }
 function printer(a,s){
   // Each statue turns as one cast piece. The head of the hammer sweeps
   // toward the sound bow, stopping a finger's width short of the bell.
   const {G,E,R,B,mold,k,m,normal,fm}=a
   G(s*1.339,3.105,1.163,0,()=>{
      const c=pivot(k,m,s<0?'left':'right',fm.verdigris)
      const d=-s,back=s<0?.056:-.044,lean=s<0?.084:-.059
      for(let j of sides){
         const foot=d*j*.485,knee=d*j*.267+d*(j===1?.16:-.031),hip=.139*j*d
         const z=j===1?.222:-.116
         E(foot+d*.079,.082,z,.394,.136,.165,c,-.13*s)
         B(foot+d*.041,.031,z,.351,.057,.142,c,-.146*s)
         mold([[.105,foot,z,.087,.083],[.169,foot,z,.086,.091],
              [.192,foot-.016*d,z,.111,.103],[.214,foot+.008*d,z,.077,.083],
              [.349,foot*.61+knee*.39,z*.883,.122,.112],[.507,knee,z*.766,.109,.117],
              [.536,knee+d*.029,z*.741,.128,.121],[.664,knee*.735+hip*.265,z*.577,.136,.119],
              [.861,knee*.368+hip*.632,z*.479,.147,.141],[1.029,hip,back,.149,.157]],c,normal?10:7,.057)
         if(normal)E(knee+d*.037,.534,z*.739,.157,.083,.242,c,.151,0,-d*.541)
      }
      mold([[.884,-d*.034,.019,.199,.294],[.982,-d*.017,.033,.246,.311],
            [1.019,-d*.016,.027,.219,.243],[1.103,0,.025,.199,.226],[1.286,d*lean*.448,.016,.161,.194],
            [1.407,d*lean*.66,.009,.189,.226],[1.579,d*lean,.01,.193,.289],
            [1.684,d*lean,.005,.139,.239],[1.737,d*lean,.02,.111,.106]],c,normal?15:9,.096)
      E(0,1.12,.022,.396,.086,.505,c,0,-.278,d*.119)
      E(d*.179,1.023,.058,.121,.514,.443,c,-.094,0,-d*.348)
      for(let j of sides){
         const shoulder=[d*lean,1.602,.239*j]
         const elbow=[d*(j===1?.159:.31),1.247,.336*j+.046]
         const hand=[d*(j===1?.47:.367),1.189+.092*j,.588+.089*j]
         E(...shoulder,.279,.254,.223,c)
         R(...shoulder,...elbow,.095,c,7)
         E((shoulder[0]+elbow[0])/2,1.447,(shoulder[2]+elbow[2])/2,.227,.288,.221,c,0,0,d*.33)
         E(elbow[0]-.014*d,elbow[1],elbow[2],.164,.197,.168,c)
         R(...elbow,...hand,.073,c,7)
         E(...hand,.127,.133,.142,c)
         if(normal)for(let n=0;n<3;n++)E(hand[0]+d*(n-1)*.031,hand[1]+.003,hand[2]+.038,.037,.105,.089,c,.07,.353)
      }
      G(d*(lean+.047),1.704,.027,d*(s<0?1.207:1.366),()=>portrait(a,c,s<0?1:0))
      R(.188*d,1.011,.316,.529*d,1.251,.777,.029,c,8)
      B(d*.508,1.221,.749,.234,.114,.133,c,.571*d,.27,d*.221)
   })
 }
 function minerva(a){
   const {G,E,mold,thread,R,B,normal,fm,loop}=a,c=fm.verdigris
   G(0,3.573,.011,0,()=>{
      const N=normal?24:14
      // Wind lifts the far edge of the mantle behind her outstretched arm.
      mold([[.044,.13,-.021,.411,.322],[.216,.052,-.082,.467,.373,.127],
         [.583,.078,-.076,.349,.316,.084],[1.006,.127,-.141,.461,.397,.017],
         [1.297,-.051,-.147,.61,.418,.115],[1.476,-.12,-.183,.627,.37,.164],
         [1.65,-.148,-.143,.516,.357,.182],[1.941,-.116,-.138,.38,.337,.272],
         [2.205,-.031,-.157,.353,.228,.016],[2.387,.016,-.159,.453,.206,-.158],
         [2.431,.025,-.171,.396,.157]],c,N,.148)
      mold([[.071,-.153,.114,.296,.242],[.339,-.126,.094,.303,.271,.288],
         [.664,-.159,.139,.291,.239,.17],[.974,-.087,.201,.399,.294,.269],
         [1.217,-.031,.185,.376,.264,.158],[1.51,.011,.121,.308,.233,.194],
         [1.727,.02,.127,.327,.244,-.01]],c,N,.128)
      E(.119,1.011,.344,.302,.687,.329,c,.084,-.164,.184)
      mold([[1.357,.046,.121,.436,.329],[1.519,.034,.099,.367,.337,.108],
         [1.714,.023,.102,.263,.237,.061],[1.782,.019,.119,.266,.222,.062],
         [1.822,.06,.08,.278,.241],[1.937,.056,.046,.337,.275],
         [2.18,.023,.037,.381,.293],[2.336,.024,.024,.353,.239],[2.438,.02,.014,.186,.167]],c,N,.047)
      for(let t of sides)E(.418*t,2.267,.04,.313,.274,.361,c,-.06,.103,-.226*t)
      E(.045,1.77,.129,.602,.129,.475,c,0,.119,.034)
      G(.038,2.366,.092,.089,()=>portrait(a,c,2))
      E(0,2.114,.308,.288,.269,.097,c)
      loop(.001,2.119,.351,.129,.019,c)
      for(let s of sides){
         const points=[]
         for(let j=0;j<9;j++)points.push([s*(.281+.046*cos(j*1.324)),1.887+.046*j,.238+.063*sin(j*1.178)])
         thread(points,.021,c)
         E(s*.267,2.31,.199,.068,.101,.078,c)
      }
      // Left palm outward, right hand enclosing a spear in front of the aegis.
      thread([[-.387,2.263,.11],[-.713,2.192,.217],[-1.106,2.294,.427]],.101,c,8)
      E(-.526,2.25,.123,.381,.236,.227,c,.27,0,.181)
      E(-.889,2.229,.312,.457,.176,.189,c,.455,0,-.218)
      E(-1.171,2.299,.459,.291,.101,.227,c,.527,.139,-.101)
      for(let i=0;i<4;i++)R(-1.199+.02*i,2.303,.399+.036*i,-1.393+.029*i,2.282,.511+.039*i,.022,c,6)
      thread([[.368,2.253,.133],[.684,1.964,.131],[.894,2.182,.394]],.106,c,9)
      E(.814,2.081,.263,.212,.397,.211,c,.158,.524,-.706)
      E(.888,2.172,.411,.169,.197,.171,c)
      R(.646,-.173,.341,1.031,3.498,.421,.021,c,7)
      E(1.042,3.488,.417,.094,.261,.066,c,0,0,-.112)
      G(.811,2.105,-.04,-.82,()=>{
         R(0,0,-.058,0,0,.022,.62,c,25)
         E(0,0,.021,1.194,1.213,.276,c)
         loop(0,0,.056,.61,.03,c)
         loop(0,0,.15,.164,.027,c)
         if(normal)for(let i=0;i<13;i++)E(.525*cos(i*turn/13),.52*sin(i*turn/13),.098,.056,.056,.048,c)
      })
   })
 }
 function bell(a){
   const {G,E,R,B,mold,turner,normal,fm,loop}=a,c=fm.verdigris
   G(0,3.102,1.188,0,()=>{
      B(0,.147,-.907,.567,.31,1.645,c)
      R(0,0,0,0,.879,0,.106,c,16)
      turner(0,0,[[.016,.207],[.053,.21],[.094,.183],[.156,.176],[.209,.149],[.318,.176],
         [.393,.171],[.431,.134],[.467,.157],[.489,.176],[.517,.149],[.798,.14]],c,15)
      turner(0,0,[[.668,.576],[.695,.61],[.744,.594],[.832,.509],[.934,.442],
         [1.076,.399],[1.493,.384],[1.677,.366],[1.712,.396],[1.748,.393],
         [1.771,.357],[1.834,.334],[1.89,.261],[1.917,.166],[1.933,.107]],c,normal?32:19)
      for(let [h,r,t] of [[.754,.58,.023],[.902,.468,.014],[.955,.436,.019],
        [1.023,.419,.014],[1.212,.389,.013],[1.441,.385,.017],[1.637,.373,.012],[1.823,.347,.017]])
         loop(0,h,0,r,t,c,pi/2,normal?27:17)
      for(let i=-1;i<=1;i++)G(0,1.997,0,.686*i,()=>loop(0,0,0,.123,.037,c))
      E(0,2.013,.021,.107,.256,.114,c)
   })
 }
 function sentinel(a,x,y,z,yaw,q=1){
   const {G,mold,E,R,thread,fm,normal}=a,c=fm.verdigris
   const lump=(x,y,z,w,h,d,m=c,ry=0,rx=0,rz=0)=>E(x*q,y*q,z*q,w*q,h*q,d*q,m,ry,rx,rz)
   G(x,y,z,yaw,()=>{
      mold([[.053,0,-.019,.109,.128],[.203,0,-.041,.177,.161],[.384,0,.014,.221,.21],
         [.542,0,.044,.208,.174],[.651,0,.094,.157,.127],[.753,0,.109,.194,.138],
         [.816,0,.115,.189,.13],[.862,0,.108,.142,.097]].map(p=>p.map(t=>t*q)),c,normal?13:9,.037)
      for(let s of sides){
         lump(.174*s,.362,-.071,.151,.582,.262,c,.067,.493,.107*s)
         lump(.077*s,.081,.084,.103,.116,.154)
         lump(.089*s,.746,.226,.186,.169,.076)
         lump(.083*s,.761,.257,.084,.076,.037,fm.eyes)
         lump(.101*s,.819,.229,.222,.055,.083,c,-.201*s,0,.272*s)
         lump(.158*s,.858,.105,.071,.217,.086,c,.09,-.295,-.473*s)
         if(normal){
            for(let i=0;i<3;i++){
               lump(s*(.063+i*.041),.039,.151,.027,.046,.136)
               lump(s*(.154+i*.025),.228+i*.052,-.106+i*.028,.07,.445,.099,c,.232,.591,-.057*s)
            }
         }
      }
      lump(0,.699,.248,.077,.139,.079,c,0,-.34)
      lump(0,.164,-.206,.231,.496,.126,c,0,.742)
   })
 }
 function archNiche(a){
   const {B,mesh,Q,normal,fm,thread,E}=a,c=fm.ashlar
   // Four courses return into a half-round recess and a matching conch.
   const mid=6.831,base=3.067,cap=8.879,r=1.457
   const front=.314,depth=1.193,n=normal?32:18
   B(0,(base+cap)/2,-1.182,4.998,cap-base,.516,c)
   for(let t of sides)B(t*1.968,(base+cap)/2,-.312,1.021,cap-base,1.24,c)
   const pos=[],idx=[]
   const bands=normal?10:6
   for(let j=-1;j<=bands;j++){
      const phi=max(0,j)*pi/(2*bands)
      for(let i=0;i<=n;i++){
         const angle=i*pi/n
         const x=r*cos(angle)*cos(phi),z=front-depth*sin(angle)*cos(phi)
         pos.push(x,j<0?base:mid+r*sin(phi),z)
         const p=(j+1)*(n+1)+i
         if(j>=0&&i)idx.push(p-2-n,p-n-1,p,p-2-n,p,p-1)
      }
   }
   mesh(pos,idx,c)
   const pt=(t,R,z)=>[cos(t)*R,mid+sin(t)*R,z]
   for(let i=0;i<n;i++){
      const t=i*pi/n,T=(i+1)*pi/n
      const A=pt(t,r,front),D=pt(T,r,front)
      Q(A,[A[0],cap,front],[D[0],cap,front],D,c)
      Q([A[0],cap,-.933],[D[0],cap,-.933],[D[0],cap,front],[A[0],cap,front],c)
      for(let [R,W,d] of [[r,.057,.426],[r+.054,.118,.402],[r+.172,.044,.468]]){
         Q(pt(t,R,d),pt(t,R+W,d),pt(T,R+W,d),pt(T,R,d),c)
         Q(pt(T,R+W,front),pt(t,R+W,front),pt(t,R+W,d),pt(T,R+W,d),c)
         if(R===r)Q(pt(t,R,front),pt(T,R,front),pt(T,R,d),pt(t,R,d),c)
      }
      if(i%2===1&&normal){
         const arc=Array.from({length:7},(_,j)=>{
            const phi=j*.25
            return [cos(t)*r*cos(phi),mid+r*sin(phi),front-.973*depth*sin(t)*cos(phi)]
         })
         thread(arc,.012,grey,4)
      }
   }
   for(let t of sides){
      B(t*1.544,4.962,.348,.181,3.767,.126,c)
      for(let h of [6.674,6.802]){
         B(t*1.594,h,.369,.324,.079,.241,grey)
         B(t*1.594,h+.047,.403,.338,.067,.236,c)
      }
   }
   // West 35th Street looks onto the back, where shallow pilasters
   // frame a pierced sunburst grille over the bronze maintenance door.
   a.G(0,0,0,pi,()=>{
      for(let t of sides){
         B(1.968*t,5.923,1.504,.628,5.211,.273,c)
         for(let h of [3.292,3.427,8.427,8.545]){
            B(1.968*t,h,1.51,.77,.081,.398,putty)
            B(1.968*t,h-.048,1.544,.69,.046,.247,grey)
         }
         B(1.236*t,5.909,1.447,.013,5.663,.027,grey)
      }
      for(let j=0;j<8;j++)B(0,3.581+.694*j,1.446,3.297,.012,.019,grey)
      B(0,4.517,1.455,.714,.722,.019,brown)
      B(0,4.517,1.476,.691,.685,.033,0x312e28)
      for(let i=-1;i<3;i++)B(0,4.517,1.509,.043,i%2?.951:.73,.051,c,0,0,i*pi/4)
      a.R(0,4.517,1.516,0,4.517,1.561,.121,c,13)
      a.loop(0,4.517,1.562,.082,.016,putty)
   })
   // Keystone mask in high relief.
   B(0,8.383,.429,.246,.578,.243,c)
   B(0,8.602,.507,.424,.106,.292,putty)
   for(let t of sides)B(t*.134,8.363,.51,.101,.522,.189,c,0,0,-t*.183)
   E(0,8.411,.611,.251,.341,.171,c)
   E(0,8.398,.684,.061,.157,.058,c)
   for(let s of sides)E(.069*s,8.461,.676,.136,.046,.061,c,0,0,-s*.273)
 }
 function pilaster(a,t){
   const {B,E,R,G,loop,normal,fm}=a,c=fm.ashlar
   G(t*2.061,0,.021,0,()=>{
      B(0,5.847,.519,.693,5.462,.498,c)
      B(0,3.198,.496,.788,.249,.737,grey)
      B(0,3.307,.541,.836,.103,.722,c)
      for(let y of [3.411,3.476,7.893,8.037,8.474,8.571]){
         const w=y<8.099?.786:.928
         B(0,y,.509,w,.069,.721,c)
      }
      B(0,8.249,.602,.838,.392,.441,c)
      B(0,8.057,.741,.832,.061,.276,grey)
      for(let n=-3;n<=3;n++){
         const u=n*.104
         E(u,8.213+abs(n)*.011,.861,.097,.283,.143,c,0,-.349,-n*.124)
         if(normal)E(u+.011,8.166+abs(n)*.015,.914,.014,.162,.017,putty,0,-.405,-n*.128)
      }
      for(let s of sides){
         loop(s*.314,8.361,.884,.09,.044,c,0,12)
         E(s*.313,8.362,.866,.167,.171,.078,grey)
         E(s*.056,8.279,.904,.126,.282,.117,putty,0,-.357,-s*.42)
      }
      E(0,8.399,.901,.154,.115,.154,c)
   })
 }
 function pedestal(a){
   const {B,P,G,fm,E,panel,loop,R,normal}=a,c=fm.ashlar
   B(0,.137,0,5.696,.267,3.403,c)
   B(0,1.433,0,5.614,2.356,3.291,c)
   B(0,2.634,0,5.442,.121,3.183,putty)
   B(0,2.828,0,5.308,.329,3.024,c)
   B(0,3.003,.013,5.199,.066,2.939,c)
   B(0,3.036,.927,4.033,.124,1.854,grey)
   B(0,3.071,1.153,3.987,.057,1.484,grating)
   B(0,1.405,1.681,3.519,1.738,.173,c)
   for(let s of sides){
      B(s*1.766,1.413,1.664,.019,1.796,.111,grey)
      for(let z of [-1.651,1.65])B(0,1.451,z,5.583,.012,.014,grey)
      for(let j=0;j<3;j++)B(s*2.809,.846+.591*j,0,.017,.016,3.28,grey)
      for(let t of sides)B(s*2.326,1.449,t*1.649,.014,2.307,.019,grey)
   }
   panel(0,1.417,1.777,3.358,1.593,4,6,1020,410)
   G(0,0,0,pi,()=>{
      B(.113,1.217,1.697,1.362,2.423,.142,brown)
      B(.113,1.178,1.771,1.243,2.334,.089,0x493b30)
      B(.113,2.427,1.744,1.414,.119,.206,putty)
      loop(.113,1.591,1.826,.207,.011,bronze)
      loop(.113,1.591,1.838,.187,.011,brown)
      for(let i=0;i<8;i++)B(.113,1.591,1.844,.023,.341,.031,bronze,0,0,i*pi/8)
      R(.641,.964,1.789,.641,.965,1.856,.041,bronze,8)
      for(let s of sides){
         B(.114+s*.682,1.186,1.771,.049,2.368,.073,bronze)
         for(let i=0;i<3;i++)B(.11+s*.652,.354+.741*i,1.827,.043,.107,.038,slate)
      }
   })
 }
 function clocktower(a){
   const {B,G,R,E,normal,k,lod,fm,dial}=a,c=fm.ashlar
   B(0,8.848,-.122,5.067,.564,2.766,c)
   B(0,8.997,-.148,5.202,.124,2.918,grey)
   B(0,9.163,-.172,5.462,.249,3.06,c)
   B(0,9.348,-.151,5.678,.209,3.238,putty)
   B(0,9.454,-.138,5.825,.089,3.354,c)
   B(0,9.661,-.167,5.448,.349,3.024,c)
   B(0,10.879,-.171,2.773,2.111,2.243,c)
   B(0,11.964,-.166,2.938,.072,2.374,grey)
   B(0,12.055,-.166,2.996,.119,2.463,c)
   B(0,12.149,-.166,2.754,.081,2.327,putty)
   B(0,12.204,-.171,1.301,.121,.867,grey)
   for(let s of sides){
      G(0,0,-.171,s<0?pi:0,()=>{
         R(0,10.859,1.106,0,10.859,1.233,.843,grey,38)
         dial(0,10.859,1.349,1.551)
         if(lod)return
         B(0,9.27,1.502,5.437,.076,.122,grey)
         for(let n=-15;n<=15;n++)B(n*.168,9.088,1.434,.097,.164,.203,c)
         for(let t of sides){
            B(t*1.245,10.848,1.136,.049,2.001,.044,putty)
            B(t*1.372,10.834,1.146,.071,2.043,.066,c)
         }
      })
      B(2.026*s,10.02,-.187,.818,.391,1.044,c)
      B(2.026*s,10.219,-.187,.896,.091,1.121,grey)
      if(lod)E(2.026*s,10.716,-.162,.398,.848,.514,patina)
      else sentinel(a,2.026*s,10.269,-.178,s*1.403,1.136)
   }
 }
 function monument(k,a,lod){
    k.group(bnX,pavement,bnZ,bnYaw,()=>{
       const b=courtKit(k,a,lod)
       steps(k,()=>clocktower(b))
       if(lod){
          steps(k,function plinthAtScale(){
             const {B,E,R}=a
             B(0,1.507,0,5.657,3.029,3.361,stone)
             B(0,5.879,-.653,4.981,5.768,1.364,stone)
             for(let s of sides){
                B(s*2.071,5.874,.368,.769,5.767,.936,stone)
                b.E(s*1.34,4.168,1.136,.671,2.153,.513,patina)
             }
             R(0,3.07,1.186,0,4.967,1.185,.433,patina,11)
             b.E(0,5.711,.029,.947,2.659,.881,patina)
          })
       }else{
          steps(k,function baseRelief(){pedestal(b)},function stoneVault(){archNiche(b)},
             function detailColumns(){for(let s of sides)pilaster(b,s)},
             function hammerLeft(){printer(b,-1)},function hammerRight(){printer(b,1)},
             function goddess(){minerva(b)},function casting(){bell(b)})
       }
       steps(k,b.dispose)
    })
 }
 // A diagonal protected cycle lane separates the shopping plaza from
 // the fenced garden. Do not put pots on the 34th Street desire line,
 // block the centerline of the monument or move the surveyed store sill.
 const eastLine=z=>.493-.00031*z
 const westLine=z=>(z<16.22?-35.27+(max(z,-34.27)-16.22)*19.49/50.49:-35.27+(z-16.22)*4.03/9.97)+.071
 const bikeLine=z=>-17.164+.3432*z
 const gardenWest=z=>-13.922+.3432*z
 const gardenEast=z=>-4.461+.009*z
 const hallTop=-37.804,hallEnd=26.799
 const vestibule=(p,z)=>p+.3432*z
 const shadeRow=[],seating=[],streetPots=[],railBox=[],gardenBeds=[],bistroBins=[],lanterns=[]
 const parkWalls=[]
 function obstacle(x,z,w,d,yaw=0){
    const s=sin(yaw),c=cos(yaw)
    parkWalls.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*c+j*d*s)*.5,z+(-i*w*s+j*d*c)*.5]))
 }
 function roundPost(x,z,r){
    parkWalls.push(Array.from({length:10},(_,i)=>[x+r*sin(i*turn/10),z+r*cos(i*turn/10)]))
 }
 function band(a,b,w,side,pocket){
    const [x,z]=a,[X,Z]=b,yaw=atan2(X-x,Z-z),length=hypot(X-x,Z-z)
    // Step the planter back around the mature trunk at the east railing.
    // The inside line, shade trees and through path stay in their places.
    function section(lo,hi,cut=0){
       const d=(lo+hi)*.5,u=-side*cut*.5
       const cx=x+d*sin(yaw)+u*cos(yaw),cz=z+d*cos(yaw)-u*sin(yaw)
       gardenBeds.push({x:cx,z:cz,w:w-cut,length:hi-lo,side,yaw,cut})
       obstacle(cx,cz,w-cut+.127,hi-lo+.063,yaw)
    }
    if(pocket){
       section(0,pocket-.626)
       section(pocket-.626,pocket+.626,.592)
       section(pocket+.626,length)
    }else section(0,length)
    const n=side<0?3:2
    for(let j=0;j<n;j++){
       const t=.137+.719*j/(n-1)+.061*sin(j*4.153+z)
       const scale=.97+.144*cos(j*.83+z)
       shadeRow.push([x+(X-x)*t+.124*cos(z+j),.421,z+(Z-z)*t,8.387*scale,(j%2?2.462:2.944)*scale,.261*scale,13,j+1.363*x])
    }
 }
 for(let [z,Z] of [[-22.472,-12.034],[-12.034,-1.026],[-1.026,9.418]])band([gardenWest(z),z],[gardenWest(Z),Z],2.116,-1)
 for(let [z,Z,pocket] of [[-23.638,-17.712],[-17.712,-8.513,1.711],[-8.513,1.276],[1.276,8.687]])band([gardenEast(z),z],[gardenEast(Z),Z],z< -18?1.774:2.041,1,pocket)
 const southGate=bnPt(0,34.783),gateYaw=bnYaw
 const gatePosts=sides.map(t=>bnPt(t*2.575,34.783))
 for(let [x,z] of gatePosts)obstacle(x,z,.691,.691,gateYaw)
 const concession=[-7.071,-29.714,-pi+.049]
 obstacle(concession[0],concession[1],4.573,2.615,concession[2])
 const easel=[-10.944,-31.162,-2.81]
 obstacle(easel[0],easel[1],.682,.553,easel[2])
 for(let [x,z,w,ry] of [[-21.02,-28.601,1.432,-1.312],[-19.187,-26.732,1.479,.284],[-17.526,-27.49,1.461,.736],
    [-16.334,-31.362,1.358,-.186],[-13.021,-30.895,1.389,.167],[-4.628,-25.583,1.573,-1.574]]){
    railBox.push([x,z,w,ry]);obstacle(x,z,w+.121,.711,ry)
 }
 // Keep clear of the published cameras at (-18,11) and (-23.379,-13.55).
 function table(x,z,yaw,style=0,cloth=0){
    const i=seating.length
    seating.push({x,z,yaw,style,cloth,i})
    roundPost(x,z,style===2?.422:.389)
    for(let t of sides){
       const d=.706+t*.043*cos(i*1.31)
       const u=x+t*cos(yaw)*d,v=z-t*sin(yaw)*d
       obstacle(u,v,.431,.486,yaw)
    }
 }
 for(let j=0;j<5;j++){
    let z=-24.837+j*9.466
    table(vestibule(-30.093,z),z,.982+j*.668,0,j%2?2:1)
    if(j===0||j===1||j===3)table(vestibule(-24.594,z+.965),z+.965,.42+j*.933,0,j===1?0:2)
    z+=3.421
    table(vestibule(-27.773,z),z,1.44+j*.749)
 }
 for(let [u,v,a] of [[-3.386,6.241,1.388],[2.779,6.568,-.191],[-2.391,10.798,1.008],[2.846,11.981,1.31],
       [-2.213,16.132,.349],[2.343,16.846,.521],[-1.646,21.347,1.465],[1.853,21.257,1.231],[1.357,28.142,1.251]]){
    table(...bnPt(u,v),a,1)
 }
 table(-18.917,-29.613,.599,2,3)
 table(-14.279,-28.687,.086,2,3)
 // Loose tables fill the gaps within the umbrella rows. Keep clearance
 // to the Broadway threshold, cycle lane, park axial walk and side doors.
 for(let q of [
    [-20.899,10.064,2.228,0],
    [-34.761,-28.58,1.406,0],
    [-30.78,-19.075,2.587,0],
    [-25.461,-6.194,1.753,0],
    [-23.862,0.27,0.247,0],
    [-28.038,9.73,0.04,0],
    [-35.173,-10.261,1.67,0],
    [-19.195,13.808,2.455,0],
    [-25.861,16.581,2.888,0],
    [-37.794,-18.096,0.375,0],
    [-11.075,0.724,2.321,1],
    [-7.089,-16.637,1.489,1],
    [-9.958,3.916,1.524,1],
    [-16.32,-15.137,2.8,1],
    [-14.71,-10.7,1.16,1],
    [-8.081,-11.022,1.262,1]
 ])table(...q)
 for(let z of [-30.14,-27.662,-24.611,-22.464,-18.123,-15.913,-9.112,-6.84,-1.403,1.157,6.987,9.213,13.541,16.289]){
    streetPots.push([bikeLine(z)-2.427,z])
 }
 for(let z of [10.06,13.38,19.126,23.64,-27.42,-24.237])streetPots.push([-2.997+.011*z,z])
 for(let [x,z] of [[-10.964,11.219],[-4.378,10.408],[-18.223,-25.551],[-8.114,-26.712],[-9.496,-32.153]])
    streetPots.push([x,z])
 for(let [x,z] of streetPots)roundPost(x,z,.421)
 for(let [x,z] of [[-28.165,-7.884],[-18.444,17.578],[-8.926,13.192],[-5.846,-25.064],[-25.538,-19.789]]){
    bistroBins.push([x,z]);roundPost(x,z,.319)
 }
 for(let p of [[-46.53,-30.718,0],[-30.39,23.377,1],[-3.162,21.02,1],[-3.461,-31.254,0],
    [-15.478,-4.685,2],[-4.568,-20.644,2],[-4.371,4.729,2],[-20.369,-19.31,2]]){
    lanterns.push(p);roundPost(p[0],p[1],.192)
 }

 obstacle(concession[0]-.067,concession[1]-1.41,3.578,.381,concession[2])
 // Reuse the plaza's seating survey in the aggregate page. Marks follow
 // either side of each individual chair leg and the actual stepped beds.
 const plazaIron=[
   [-17.716,24.713,.928,.928,.118,0],[-24.31,19.65,1.573,.991,.328,1],
   [-28.031,11.747,.862,1.253,.332,2],[-26.58,3.62,.887,.887,-.932,0],
   [-40.364,-24.882,1.332,.965,.32,1],[-6.09,17.981,.807,.807,.677,0],
   [-44.111,-30.917,.836,.836,.226,0],[-40.777,-33.046,.947,1.273,.354,2]
 ]
 function courtContact(brush){
   for(const [x,z,w,d,a] of plazaIron)brush(x,z,w*.84,d*.84,a,.363,.412)
   // Older seal along the utility run ends at the cross-street gutter.
   brush(-44.184,-34.011,.857,6.714,.019,.123,.14)
   brush(-40.817,-33.047,1.371,1.742,.354,.133,.144)
   brush(-38.682,-37.418,17.27,.243,0,.167,.315)
   brush(bnX,bnZ,5.68,3.4,bnYaw,.61,1.1)
   brush(bnX,bnZ,5.58,3.4,bnYaw,.16,3.8)
   brush(concession[0],concession[1],4.44,2.71,concession[2],.55,.91)
   for(const [x,z] of gatePosts)brush(x,z,.68,.69,gateYaw)
   for(const [x,z] of bistroBins)brush(x,z,.526,.526,0,.57,.59)
   for(const [x,z] of streetPots){
     brush(x,z,.551,.55,0,.48,.73)
     brush(x,z,.401,.396,0,.46,.26)
   }
   for(const [x,z] of lanterns)brush(x,z,.313,.313,0,.54,.48)
   for(const [x,z,w,a] of railBox)brush(x,z,w,.59,a)
   for(const {x,z,w,length,yaw} of gardenBeds){
     brush(x,z,w,length,yaw,.65,.66)
     brush(x,z,w+.114,length,yaw,.19,1.862)
   }
   for(const {x,z,i,yaw,cloth} of seating){
     brush(x,z,.34,.34,yaw,.396,.566)
     if(cloth)brush(x,z,.691,.68,yaw,.173,1.557)
     for(const t of sides){
       const len=.706*t+.043*cos(i*1.31)
       const u=x+cos(yaw)*len,v=z-sin(yaw)*len
       brush(u,v,.334,.353,yaw,.249,.419)
       for(const side of sides)brush(u-sin(yaw)*.172*side,v-cos(yaw)*.172*side,.391,.072,yaw,.263,.167)
     }
   }
   const wall=fronts[0]
   brush(wall.x,wall.z,wall.length,.88,wall.yaw,.62,1.396)
   brush(wall.x,wall.z,wall.length,1.18,wall.yaw,.21,4.162)
   brush(-33.29,21.273,10.46,.91,wall.yaw,.61,.982)
   for(const p of [broadway,north])brush(...p.pt(0,1.172),p.width,2.081,wall.yaw,.261,2.363)
 }
 function plazaBinder(k,m){
    if(m.ground)return m.ground
    const source=m.plaza,prior=source.onBeforeCompile
    const tile=source.clone()
    tile.customProgramCacheKey=()=>'herald-paving-25'
    tile.onBeforeCompile=function(shader,renderer){
       prior.call(source,shader,renderer)
       shader.vertexShader='varying vec2 bSidewalk;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n bSidewalk=uv;')
       shader.fragmentShader=`varying vec2 bSidewalk;
       float bTone(vec2 p){
          vec3 f=fract(vec3(p.xyx)*vec3(.159,.133,.193));
          f+=dot(f,f.yzx+23.16);
          return fract((f.x+f.y)*f.z);
       }\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       if(bSidewalk.x<200.){
          vec2 h=bSidewalk;
          #ifdef USE_MAP
             vec2 u=(h+vec2(59.,39.))*vec2(4.625,6.75);
             float contact=texture2D(map,vec2(u.x,512.-u.y)/512.).b;
             diffuseColor.rgb*=vec3(.121,.119,.117)+vec3(.879,.881,.883)*contact;
          #endif
          float cycle=h.x+17.164-.3432*h.y;
          float outer=-4.461+.009*h.y;
          float west=h.x+41.531-.386*h.y;
          bool court=cycle>3.271&&h.x<outer+.43&&h.y>-23.923-.167*(h.x+12.83)&&h.y<9.62-.166*(h.x+7.331);
          bool landing=length((h-vec2(-7.37,9.414))*vec2(.934,1.081))<3.66;
          bool forecourt=cycle<-1.597&&west>6.8;
          if(abs(cycle)>1.63){
             vec2 scale=(court||landing)?vec2(.271,.126):forecourt?vec2(3.88,4.337):vec2(1.106,1.378);
             vec2 q=mat2(.986,.166,-.166,.986)*h;
             if(!court&&!landing&&cycle<0.)q=mat2(.934,.358,-.358,.934)*h;
             if(!court&&!landing&&cycle>0.)q=h;
             vec2 p=q/scale;
             if(court||landing)p.x+=mod(floor(p.y),2.)*.5;
             float d=bTone(floor(p));
             vec2 edge=(.5-abs(fract(p)-.5))*scale;
             float margin=min(edge.x,edge.y);
             vec2 aa=fwidth(q);
             float width=max(.001,max(aa.x,aa.y));
             float gap=forecourt?.0111:.0073;
             float joint=(1.-smoothstep(gap-width*.52,gap+width*.52,margin))*min(1.,gap*2.3/width);
             float lip=1.-smoothstep(0.,forecourt?.151:.038,margin);
             float edgeWear=1.-.08*lip;
             if(forecourt){
                float thresh=west-6.69;
                float fall=min(abs(thresh),abs(cycle+1.618));
                edgeWear*=.814+.186*smoothstep(.013,.439,fall);
                edgeWear*=.82+.18*smoothstep(.002,.017,abs(thresh-.182));
                float cap=1.-smoothstep(.002,.023,abs(fall-.43));
                edgeWear*=1.-.094*cap;
             }
             diffuseColor.rgb*=(.903+d*(court?.254:.16))*(1.-joint*(forecourt?.391:.562))*edgeWear;
             if(court||landing)diffuseColor.rgb*=vec3(.368,.398,.434);
             float perimeter=min(abs(h.x-outer),abs(cycle-3.274));
             if(court)diffuseColor.rgb*=.683+.317*smoothstep(.852,1.991,perimeter);
             if(h.y>33.012&&h.x< -1.1&&h.x> -3.424){
                vec2 p=h-vec2(-2.254,33.357);
                float rim=max(abs(p.x)-1.107,abs(p.y)-.305);
                float pane=1.-smoothstep(-width,width,rim);
                float joint=min(abs(abs(p.x)-.369),abs(rim));
                float band=1.-smoothstep(.0,.013+width,joint);
                vec2 loc=mod(p+vec2(.369,.0),vec2(.0615,.0568))-vec2(.03075,.0284);
                float fall=1.-smoothstep(.006,.023,width);
                float dome=1.-smoothstep(.004,.014,length(loc));
                float side=1.-smoothstep(.008,.019,length(loc+vec2(.004,.006)));
                float lip=1.-smoothstep(.012,.022,length(loc));
                float studs=fall*(.236*dome+.279*side-.328*lip);
                vec3 panel=vec3(.831,.253,.189)*(.968+studs-.396*band);
                diffuseColor.rgb*=mix(vec3(1.),panel,pane);
             }
          }else{
             float stain=bTone(floor(h*47.));
             diffuseColor.rgb*=.973+.085*stain;
          }
       }`)
    }
    tile.userData.noShadow=true
    steps(k,function setPaving(){m.ground=tile})
    return tile
 }
 function pavementSlabs(k,a){
    const {m,T,B,P,R,G}=a
    const p=[],tints=[],idx=[],uv=[]
    function strip(z,Z,left,right,paint){
       const n=p.length/3,c=new T.Color(paint)
       for(let v of [z,Z])for(let x of [left(v),right(v)]){
          p.push(x,pavement,v);tints.push(c.r,c.g,c.b);uv.push(x,v)
       }
       idx.push(n,n+2,n+1,n+1,n+2,n+3)
    }
    const bands=[[westLine,0x898478],[z=>westLine(z)+6.487,0x686459],[z=>westLine(z)+6.631,0xb0a287],
       [z=>bikeLine(z)-1.654,0x62665e],[z=>bikeLine(z)-1.439,0xe2d7bf],
       [z=>bikeLine(z)-1.327,0x58917f],[z=>bikeLine(z)+1.312,0xded4b6],
       [z=>bikeLine(z)+1.446,0x777465],[z=>bikeLine(z)+1.632,0xb7b09f],
       [z=>eastLine(z)-.252,0x7f8077],[eastLine]]
    const Zs=[hallTop,-34.27,16.22,hallEnd]
    for(let j=1;j<Zs.length;j++)for(let i=1;i<bands.length;i++){
       strip(Zs[j-1],Zs[j],bands[i-1][0],bands[i][0],bands[i-1][1])
    }
    strip(hallEnd,32.151,z=>-6.394,z=>eastLine(z)-.252,0xb7b09f)
    strip(hallEnd,32.151,z=>eastLine(z)-.252,eastLine,0x7f8077)
    // The parks raster stops at the radiused 34th Street curb. Fold the
    // last 1.69 m into a dropped crossing so no turf remains between
    // the plaza's fixed upper edge and the actual asphalt triangle fan.
    const tip=[[32.151,-4.583,eastLine(32.151)],[32.418,-4.546,.486],
        [32.866,-4.278,.489],[33.186,-4.327,.492],
        [33.617,-4.393,.335],[33.838,-4.427,-.301]]
    let prior
    for(const [z,left,right] of tip){
       const n=p.length/3
       const profile=[left,-3.51,-1.032,right-.168,right]
       for(let i=0;i<profile.length;i++){
          const x=profile[i],slope=(i===1||i===2)?.111:0
          p.push(x,pavement-(z-32.151)*slope,z);uv.push(x,z)
          const c=new T.Color(i<3?0xaea698:0x898373)
          tints.push(c.r,c.g,c.b)
          if(prior&&i){
             const u=prior+i-1,v=n+i-1
             idx.push(u,v,u+1,u+1,v,v+1)
          }
       }
       prior=n
    }
    const g=new T.BufferGeometry()
    for(let [name,data,n] of [['position',p,3],['color',tints,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    const tile=plazaBinder(k,m)
    g.setIndex(idx);g.computeVertexNormals();k.add(g,tile);g.dispose()
    if(!a.lod&&m.garden?.iron)for(const q of plazaIron)m.garden.iron(k,tile,()=>pavement,...q)
    // Solid vertical curb returns close the distance down to the road
    // surface on Sixth and 35th. The 34th approach crosses at grade.
    B(.416,-.109,-2.799,.137,.303,69.973,grey,-.00031)
    B(-14.181,-.108,hallTop+.096,29.107,.301,.186,grey)
    B(-5.507,-.078,32.079,1.793,.24,.122,grey)
    for(let i=1;i<tip.length;i++){
       const [z,,x]=tip[i-1],[Z,,X]=tip[i]
       B((x+X)*.5-.051,-.099,(z+Z)*.5-.019,.096,.278,hypot(Z-z,X-x)+.033,grey,atan2(X-x,Z-z))
    }
    if(a.lod)return
    steps(k,function cycleMarkings(){
    const paint=0xdedccc,tilt=atan2(.3432,1)
    for(let z of [-32.184,-10.432,8.814,22.137]){
       const x=bikeLine(z)
       G(x,.065,z,tilt,()=>{
          // Broken arrows and paired wheels show the riding direction.
          for(let s of sides){
             B(s*.171,.002,-1.102,.082,.008,.478,paint,-s*.811)
             const ring=new T.RingGeometry(.229,.297,22);ring.rotateX(-pi/2)
             k.add(ring,paint,m.M.makeTranslation(0,.003,s*.518));ring.dispose()
          }
          B(0,.005,0,.053,.011,1.016,paint)
          B(0,.011,-.373,.671,.012,.063,paint)
          B(.023,.011,.244,.197,.011,.196,paint)
       })
    }
    for(let z of [-31.129,-20.379,-15.398,1.633,5.751,17.741,19.523]){
       B(bikeLine(z),.059,z,.066,.009,.924,paint,tilt)
    }
    })
    for(let [x,z,angle] of [[-27.716,-34.27,.186],[-17.992,-34.873,0],[-13.781,-34.862,0],
       [-7.858,-34.89,0],[-1.32,-23.669,0],[-1.472,.824,.027],[-1.402,15.329,.018],[-33.414,21.902,0]]){
       G(x,.055,z,angle,()=>steps(k,function drains(){
          B(0,.001,0,1.452,.011,2.361,0x32382f)
          for(let q=-8;q<=8;q++)B(q*.082,.009,0,.021,.011,2.332,0x66655e)
          for(let q=-8;q<=8;q++)B(0,.014,.139*q,1.421,.009,.015,slate)
       }))
    }
 }
 function parkPlantings(a){
   const {k,m,E,B,G,R,turner,fm,mesh,normal,lod}=a,planted=k.world?.motion?.t?.planted
   if(planted)steps(k,function pearAlleys(){planted(shadeRow,{name:'Herald Square'})})
   for(let [i,bed] of gardenBeds.entries())steps(k,function gardenEdge(){
      const {x,z,w,length,side:t,yaw}=bed
      G(x,pavement,z,yaw,()=>{
         const rim=w*.5-.059
         B(0,.166,0,w,.333,length-.037,fm.ashlar)
         B(0,.341,0,w+.073,.098,length-.022,0x8b8176)
         B(0,.412,0,w-.184,.078,length-.177,0x493c2d)
         if(lod)return
         for(let s of sides)B(s*rim,.431,0,.147,.069,length-.027,putty)
         const panels=Math.round(length/1.479)
         for(let j=1;j<panels;j++){
            const v=(j/panels-.5)*length
            B(-t*(w*.5+.005),.19,v,.026,.272,.019,0x746e62)
         }
         // Wrought pickets on the street side. The inner granite lip
         // stays low along the row of movable chairs.
         const n=Math.ceil(length/(normal?.149:.184)),p=[],idx=[]
         const add=(z,w,y)=>{
            const x=t*(rim-.029)
            const i=p.length/3
            p.push(x-w,y,z-w,x+w,y,z-w,x+w,y,z+w,x-w,y,z+w)
            return i
         }
         const band=(i,j)=>{
            for(let t=0;t<4;t++){
               const a=i+t,b=i+(t+1)%4,c=j+t,d=j+(t+1)%4
               idx.push(a,c,d,a,d,b)
            }
         }
         for(let i=0;i<n;i++){
            const z=((i+.5)/n-.5)*length
            const boss=i%7===0,w=boss?.023:.011
            const top=boss?1.931:1.854
            const h=add(z,w,.426),H=add(z,w,top-.139)
            band(h,H)
            const bead=add(z,w*2.163,top-.102),tip=add(z,.001,top)
            band(H,bead);band(bead,tip)
         }
         mesh(p,idx,grating)
         for(let h of [.596,1.546,1.682])B(t*(rim-.029),h,0,.058,.044,length,grating)
         for(let s of sides)B(t*(rim-.029),1.026,s*(length*.5-.044),.078,1.271,.077,grating)
         if(bed.cut)for(let s of sides){
            const gap=bed.cut,mid=t*(rim-.029+gap*.5),v=s*length*.5
            B(mid+.023*t,.431,v,gap-.146,.067,.137,putty)
            for(let h of [.596,1.546,1.682])B(mid,h,v,gap,.043,.057,grating)
            for(let j=-1;j<=1;j++)B(mid+j*gap*.25,1.141,v,.028,1.401,.026,grating)
         }
         const nPlants=Math.ceil(length/.473)
         for(let j=0;j<nPlants;j++){
            const v=((j+.5)/nPlants-.5)*length
            const type=(j+i*13)%11,l=type%4+1,angle=i+.483+j*2.399
            const h=.773+.228*sin((j-i)*1.359)
            m.garden?.bouquet(k,t*.364,.457,v,1.344,h+.455,0,angle,false)
            m.garden?.bouquet(k,-t*.146,.469,v,1.137,h,type>7?5:0,angle+1.78,type>7)
            m.garden?.bouquet(k,-t*(rim-.228),.46,v,.874,.584+.137*sin(j*.738),type>3?l:0,angle-.97,false)
            if(normal&&j%4!==2){
               const col=(j+i)%3===0?2:(i%2?4:1)
               m.garden?.bouquet(k,-t*(rim-.101),.478,v+.127,.683,.422+.058*cos(angle),col,angle+.323)
            }
            if(j%3===2&&normal)m.garden?.tendrils(k,-t*(rim+.186),.497,v,.479,-t*pi/2)
         }
      })
   })
   if(!planted)for(let [i,[x,y,z,h,r,d,kind,yaw]] of shadeRow.entries())steps(k,function previewTree(){
      // Offline geometry previews do not mount the instanced street forest.
      G(x,y,z,yaw,()=>{
         R(0,0,0,.107,h*.691,.061,d*.46,brown,6)
         for(let j=0;j<7;j++){
            const t=j*2.343,u=r*(.751-j*.103),v=h*(.629+j*.052)
            R(0,h*.427,0,u*cos(t),v,u*sin(t),d*.191,brown,4)
            E(u*cos(t),v,u*sin(t),r*1.196,h*.281,r*1.141,ivied)
         }
      })
   })
   if(lod)return
   for(let [i,[x,z]] of gatePosts.entries())steps(k,function pairedOwls(){
      G(x,pavement,z,gateYaw,()=>{
         B(0,.191,0,.709,.381,.713,grey)
         B(0,1.326,0,.567,2.015,.562,fm.ashlar)
         B(0,2.356,0,.646,.233,.646,fm.ashlar)
         B(0,2.478,0,.628,.051,.629,putty)
         for(let q of [.439,1.109,1.769,2.216])B(0,q,0,.578,.013,.571,grey)
         sentinel(a,0,2.515,.023,i?.691:-.651,.793)
         const s=i?1:-1
         B(.585*s,1.113,-.023,.628,.061,.066,grating)
         B(.585*s,1.725,-.025,.628,.057,.053,grating)
         for(let j=0;j<4;j++)B(s*(.346+j*.151),1.09,-.023,.037,1.718,.043,grating)
         if(!i){
            B(.007,1.486,.289,.503,.322,.045,grating)
            a.panel(.007,1.486,.319,.494,.304,1029,264,1274,410)
         }
      })
   })
   for(let [i,[x,z]] of streetPots.entries())steps(k,function floweringUrn(){
      m.garden?.urn(k,x,pavement,z,i)
   })
   for(let [index,[x,z,w,yaw]] of railBox.entries())steps(k,function terracePlanter(){
      G(x,pavement,z,yaw,()=>{
         B(0,.424,0,w,.714,.564,grating)
         for(let t of sides){
            B(t*(w/2-.046),.447,0,.095,.871,.64,pine)
            B(0,.791,.276*t,w+.011,.078,.121,pine)
            for(let j=0;j<5;j++)B(0,.181+j*.13,.292*t,w-.058,.017,.024,pine)
            for(let j=1;j<w/.111;j++)B(j*.111-w/2,.432,.3*t,.019,.582,.018,pine)
            if(!(index%2))G(0,.447,0,t>0?0:pi,()=>a.panel(0,0,.321,.627,.603,1026,4,1277,255))
         }
         B(0,.801,0,w-.111,.031,.484,0x413536)
         for(let j=-1;j<=1;j++){
            m.garden?.bouquet(k,w*j*.291,.806,0,.973,.677,0,1.379*j+x)
            m.garden?.bouquet(k,w*j*.259,.806,.151,.657,.387,4,j*.721)
         }
      })
   })
 }
 function districtGuide(a,redPanel){
    const {B,R,G,normal,fm,uv}=a
    const W=redPanel?.649:.721,H=redPanel?1.478:1.554
    const tone=redPanel?0x95241b:0x1d3c36,Z=redPanel?.056:.09
    const base=redPanel?.741:.674,y=base+H*.5
    const rim=redPanel?0x403838:0x384842
    B(0,.053,0,.596,.099,.254,brown)
    B(0,.116,0,.543,.052,.213,patina)
    B(0,(base+.096)*.5,0,.502,base-.091,.145,grating)
    B(0,y,0,W+.048,H+.045,2*Z,tone)
    for(const t of sides){
       B(t*(W*.5+.031),y,0,.031,H+.088,Z*2+.029,rim)
       B(0,y+t*(H*.5+.038),0,W+.104,.039,Z*2+.036,rim)
       if(normal){
          B(t*.236,.406,0,.021,.541,.157,patina)
          for(const s of sides)R(.26*t,.1,s*.088,.26*t,.117,s*.088,.013,metal,6)
       }
       G(0,0,0,t>0?0:pi,()=>{
          const u=redPanel?1093:904
          uv(0,y,Z+.014,W,H,redPanel?fm.paper:fm.lit,(u+3)/1280,1-889/1024,(u+179)/1280,1-520/1024)
          if(normal){
             for(const d of sides){
                B(d*(W*.5+.009),y,Z+.019,.014,H+.049,.029,rim)
                B(0,y+d*(H*.5+.016),Z+.023,W+.066,.022,.028,redPanel?rim:bronze)
             }
             for(let j=0;j<5;j++)B(0,.174+j*.029,.076,.391,.012,.009,black)
          }
       })
    }
    if(!redPanel){
       B(0,base+H+.086,0,W+.148,.061,.271,patina)
       B(0,base+H+.126,0,W+.082,.023,.213,bronze)
    }
 }
 function cornerHardware(a){
    const {k,G,B,P,R,E,loop,normal,m,turner,panelPhoto}=a
    for(let [i,[x,z]] of bistroBins.entries())steps(k,function basket(){
       // Keep each vertical element within the existing ground contact.
       G(x,pavement,z,i===0?.414:i===1?.736:.33*i,()=>{
          if(i<2)return districtGuide(a,i===1)
          const color=[0x245e47,0x244469,0x2a433c][i%3]
          turner(0,0,[[.012,.282],[.073,.332],[.866,.331],[.914,.357],[.985,.337]],color,13)
          R(0,.978,0,0,.999,0,.247,black,14)
          for(let h of [.079,.194,.837,.941])R(0,h-.019,0,0,h+.016,0,.347,grating,12)
          for(let j=0;j<17;j++){
             const t=j*turn/17
             B(.333*sin(t),.484,.333*cos(t),.023,.831,.019,metal,t)
          }
       })
    })
    for(let [i,[x,z,t]] of lanterns.entries())steps(k,function globe(){
       G(x,pavement,z,0,()=>{
          const height=t===2?5.422:6.776
          turner(0,0,[[0,.219],[.108,.229],[.19,.171],[.726,.153],[.928,.123],
             [1.04,.148],[1.16,.096],[height-.319,.069],[height-.122,.097],[height,.064]],grating,10)
          for(let s of sides){
             const arm=t===2?.369:.516
             R(0,height-.913,0,arm*s,height-.692,0,.039,grating,6)
             R(arm*s,height-.692,0,arm*s,height-.326,0,.043,grating,6)
             R(arm*s,height-.322,0,arm*s,height-.241,0,.133,bronze,8)
             E(arm*s,height-.123,0,.286,.349,.288,m.milk)
             if(normal)loop(arm*s*.524,height-.588,0,arm*.431,.014,grating,0,12)
          }
          E(0,height+.168,0,.371,.423,.373,m.milk)
          loop(0,height+.187,0,.186,.009,grating,pi/2,17)
          // Stagger flower baskets over the rail and sidewalk faces.
          // The trailing stems clear heads below the bracket.
          if(normal)m.garden?.hanging(k,0,t===2?3.475:3.219,0,i,[0,0,pi,pi,0,pi,pi,0][i])
          if(t===2)return
          for(let [j,yaw] of [0,pi/2].entries())G(0,0,0,yaw,()=>{
             const h=3.598+j*.48
             B(.68,h,0,1.518,.422,.075,grating)
             for(let s of sides)G(.68,h,0,s>0?0:pi,()=>{
                panelPhoto(0,0,.048,1.506,.403,j?5:t?4:7)
             })
          })
       })
    })
 }
 function bistro(a,q){
    const {k,G,B,R,E,Q,normal,turner}=a,{x,z,yaw,style,cloth,i}=q
    const seats=style===2?[yolk]:style?[0x217575,0x54887b,0xb84835,0xadb842,0xc37a56]:[0x34765b,0x188184,0x6fa44c,0xb33538,0xb2c541,0x278888]
    const enamel=seats[i%seats.length],dark=style===2?0xb78934:0x213934
    G(x,pavement,z,yaw,()=>{
       // Tapered center hub and thin rolled lip, not a solid drum.
       R(0,.024,0,0,.729,0,.039,dark,6)
       R(0,.674,0,0,.731,0,.196,dark,9)
       R(0,.732,0,0,.774,0,.392,enamel,normal?22:14)
       if(!cloth){
          for(let n=0;n<3;n++){
             const t=n*turn/3+.31
             R(0,.194,0,.288*sin(t),.073,.288*cos(t),.021,dark,5)
             R(.288*sin(t),.071,.288*cos(t),.288*sin(t),.012,.288*cos(t),.031,dark,5)
          }
       }
       for(let s of sides){
          const X=s*(.706+s*.043*cos(i*1.31))
          const chair=seats[(i+(s<0?2:3))%seats.length]
          G(X,0,0,-s*pi/2+.09*sin(1.64*i+s),()=>{
             const slats=normal?5:3
             for(let j=0;j<slats;j++)B(0,.449,.39*((j+.5)/slats-.5),.407,.023,.39/slats-.009,chair)
             for(let j=0;j<3;j++){
                const H=.679+.081*j
                B(0,H,-.207-.133*(H-.611),.424,.062,.023,chair,0,-.133)
             }
             for(let t of sides){
                R(t*.171,.019,.186,t*.17,.877,-.243,.014,chair,5)
                R(t*.172,.014,-.189,t*.174,.437,.169,.014,chair,5)
                if(normal)E(t*.189,.314,.037,.027,.031,.031,dark)
             }
             B(0,.128,-.102,.34,.031,.023,dark)
             k.diningSeat?.(0,0,0,.465,0)
          })
       }
       if(normal&&(i%3===1||style===2)){
          turner(-.127,.166,[[.774,.036],[.881,.051],[.891,.052]],i%2?ivory:yolk,9)
          R(-.127,.889,.166,-.127,.906,.166,.054,slate,9)
          R(-.127,.793,.166,-.127,.836,.166,.047,0xb38058,9)
          if(style===2){
             B(.107,.783,.148,.164,.014,.129,ivory,.153)
             B(.107,.801,.148,.122,.038,.099,0xc08238,.167)
             E(.083,.834,.134,.081,.051,.072,ivory)
             E(.116,.843,.146,.032,.031,.031,0x93331f)
          }
       }
       // Keep bags and the forgotten newspaper on table tops. A prop on
       // a chair would occupy a seat registered for passing pedestrians.
       if(normal&&!style&&i%6===2){
          G(.116,.776,.13,.367*sin(i),()=>{
             const shop=i%4===2,c=shop?0xb81d32:0xb28a63
             B(0,.152,0,.302,.302,.127,c)
             B(0,.304,0,.292,.008,.108,0x534034)
             for(let t of sides){
                const h=.057*t
                R(-.071,.297,h,-.054,.381,h,.005,ivory,4)
                R(-.054,.381,h,.054,.381,h,.005,ivory,4)
                R(.054,.381,h,.071,.297,h,.005,ivory,4)
                if(shop)G(0,.165,t*.066,t>0?0:pi,()=>a.panelPhoto(0,0,0,.247,.066,10))
             }
          })
       }else if(normal&&i%7===3){
          G(.137,.777,-.126,1.433+.075*i,()=>{
             B(0,.004,0,.25,.008,.193,0xc5b69e)
             B(.007,.014,0,.254,.012,.186,0xe3d4b8)
             B(0,.023,-.052,.218,.005,.031,slate)
             B(-.074,.024,.017,.068,.004,.068,brown)
             for(let j=0;j<4;j++)B(.044,.024,.012+j*.014,.133,.004,.007,0x777364)
          })
       }
       if(!cloth)return
       const cover=cloth===1?[0x19869a,0x13687a]:cloth===2?[0x36588f,0x254374]:[0xecad2a,0xbc8019]
       R(0,.009,0,0,.058,0,.305,stone,12)
       R(0,.016,0,0,2.744,0,.027,slate,7)
       R(0,1.817,0,0,1.932,0,.048,dark,6)
       R(0,2.697,0,0,2.779,0,.071,dark,8)
       const count=8,d=turn/count,r=1.432
       a.m.garden?.awning(k,2.237,r,cover[0],cover[1])
       for(let j=0;j<count;j++){
          const t=d*j,A=[r*sin(t),2.237,r*cos(t)]
          if(!a.m.garden)Q([0,2.725,0],A,[r*sin(t+d),2.237,r*cos(t+d)],[0,2.725,0],cover[0])
          R(0,2.687,0,.995*A[0],2.228,.995*A[2],.013,dark,4)
          if(normal)R(0,1.872,0,.549*A[0],2.416,.549*A[2],.012,slate,4)
       }
    })
 }
 function concessionShell(a){
    const {k,G,B,R,P,face,m,Q,panel,normal,turner,lod}=a
    const edge=[[-2.284,.823],[-1.754,1.269],[1.754,1.269],[2.284,.823],
       [2.284,-.827],[1.754,-1.269],[-1.754,-1.269],[-2.284,-.827]]
    const cream=0xf6cf7c,steel=0x878888,shade=0x152927,brass=0x918055,rim=0x2b3e3c
    for(let i=0;i<8;i++){
       const [x,z]=edge[i],[X,Z]=edge[(i+1)%8]
       const riser=(u,y,v,f)=>[u*f,y,v*f]
       const point=(y,f)=>riser(x,y,z,f),next=(y,f)=>riser(X,y,Z,f)
       steps(k,function roofFacet(){
       Q(point(2.984,1.192),next(2.984,1.192),next(3.016,1.17),point(3.016,1.17),pine)
       Q(point(2.941,1.189),next(2.941,1.189),next(2.984,1.192),point(2.984,1.192),shade)
       Q(point(3.007,1.171),next(3.007,1.171),next(3.084,.968),point(3.084,.968),0x556d64)
       Q(point(3.084,.968),next(3.084,.968),next(3.196,.743),point(3.196,.743),0x8ca395)
       Q(point(3.196,.743),next(3.196,.743),next(3.271,.731),point(3.271,.731),shade)
       Q(point(3.273,.731),next(3.273,.731),[0,3.275,0],[0,3.275,0],0x8d998d)
       if(!lod)R(...point(3.017,1.17),...point(3.228,.745),.019,rim,4)
       })
       face(x,z,X,Z,w=>steps(k,function boothSide(){
          if(lod){
             B(0,1.474,0,w,2.944,.041,pine)
             if(i===1){
                B(0,1.556,.041,w-.114,1.098,.039,black)
                B(0,2.483,.079,w-.135,.376,.047,yolk)
             }
             return
          }
          const front=i===1,back=i===5,short=w<1
          const x0=-w/2
          B(x0,1.468,0,.119,2.934,.162,rim)
          B(0,.493,-.047,w,.972,.095,shade)
          B(0,.107,.017,w,.161,.104,pine)
          B(0,.469,.012,w-.093,.696,.029,pine)
          B(0,.957,.007,w,.101,.176,steel)
          B(0,.935,.103,w,.079,.148,0x8b918a)
          B(0,2.429,-.027,w,.547,.131,pine)
          B(0,2.733,.063,w+.019,.111,.212,grating)
          B(0,2.826,.041,w,.113,.213,shade)
          B(0,2.916,.086,w+.021,.071,.403,rim)
          if(front||short){
             const n=max(4,Math.round(w/.123))
             for(let j=1;j<n;j++)B(w*(j/n-.5),.523,.039,.021,.714,.026,rim)
             for(let h of [.251,.349,.452,.564,.662,.77])B(0,h,.043,w-.102,.019,.024,rim)
          }
          if(front){
             B(0,.998,.129,w+.13,.054,.456,0xbbc0bf)
             B(0,.989,.302,w+.194,.094,.096,steel)
             B(0,.953,.151,w,.048,.196,m.milk)
             panel(0,.513,.062,.931,.724,1026,3,1277,255)
             B(0,2.454,.093,2.091,.412,.068,yolk)
             panel(0,2.447,.141,2.039,.367,775,425,1270,501)
             for(let t of sides){
                B(t*1.079,2.455,.105,.073,.448,.116,rim)
                B(t*1.399,2.443,.094,.584,.367,.045,yolk)
                if(t<0)panel(-1.396,2.445,.121,.557,.321,355,906,523,1016)
                else panel(1.398,2.445,.123,.549,.323,532,906,767,1016)
                B(t*1.073,1.635,.036,.063,1.192,.073,rim)
                B(t*1.413,1.614,.048,.604,1.149,.023,m.shine)
                B(t*1.193,2.003,.284,.939,.031,.197,rim)
             }
             // Hinged canopy with a lens-like polycarbonate lower edge.
             B(0,2.657,.632,4.626,.044,1.179,0xb8c6c3,0,-.047)
             B(0,2.682,.124,w,.084,.196,rim)
             B(0,2.681,1.218,4.681,.097,.126,rim)
             B(0,2.621,1.183,4.573,.039,.046,m.amber)
             for(let t of [-1.948,-1.053,0,1.053,1.948]){
                B(t,2.638,.641,.054,.083,1.218,shade,0,-.047)
                if(abs(t)>1.042)R(t*.851,2.011,.041,t,2.658,1.123,.03,pine,6)
             }
          }else{
             if(back){
                B(0,1.544,-.056,w,1.222,.135,pine)
                for(let j=-5;j<=5;j++)B(j*.293,1.479,.021,.021,1.154,.064,shade)
                B(.48,1.094,.05,.782,2.107,.091,grating)
                B(.48,1.104,.094,.654,2.018,.073,pine)
                B(.891,1.183,.131,.071,.163,.087,bronze)
                B(.476,1.716,.135,.434,.492,.036,shade)
             }else if(short){
                B(0,1.581,-.031,w-.091,1.17,.064,i>2?pine:m.shine)
                if(i===0)panel(0,2.457,.047,w-.104,.339,356,906,523,1016)
                if(i===2)panel(0,2.457,.049,w-.114,.331,532,906,767,1016)
             }else{
                B(0,1.507,-.029,w-.021,1.293,.084,rim)
                B(0,1.164,.063,w-.242,1.934,.092,shade)
                panel(0,1.171,.129,w-.376,1.817,987,518,1270,891)
                panel(0,2.439,.066,w-.237,.317,777,907,1267,1016)
                B(0,2.214,.244,w,.053,.443,rim,0,-.147)
             }
          }
       }))
    }
    if(lod)return
    steps(k,function crown(){
       B(0,2.919,-.046,4.537,.087,2.263,shade)
       B(0,2.868,0,4.403,.03,1.91,cream)
       B(0,3.17,1.309,3.964,.036,.056,shade)
       for(let i=-3;i<=3;i++)B(i*.554,3.204,1.321,.033,.342,.063,rim)
       panel(0,3.348,1.373,3.967,.517,4,421,764,509)
    })
 }
 function concessionStock(a){
    const {B,P,R,G,m,k,E,turner,normal,panel}=a
    const steel=0x858582,bright=0xc1c2b7,cream=0xf7cc8a,steelDark=0x4e514e
    // Counter and unoccupied standing bay behind the central opening.
    B(0,1.542,-1.124,3.676,2.493,.099,0x8b6d46)
    B(0,2.259,-1.033,3.193,.999,.127,metal)
    panel(0,2.266,-.958,3.026,.896,359,518,976,891)
    B(0,1.742,-.982,3.247,.067,.216,m.milk)
    B(0,.461,-.984,3.927,.913,.459,steelDark)
    B(0,.949,-.887,3.918,.077,.638,steel)
    B(0,.904,1.109,3.756,.117,.496,steel)
    for(let i=-2;i<3;i++)B(i*.737,2.771,-.08,.39,.028,.122,m.amber)
    for(let i=0;i<10;i++){
       const x=-1.511+i*.193,h=.453-.047*sin(i*4.932)
       const col=[0x952d25,0xe4c361,0x48271b,0xefe0bd,0xa55f33][i%5]
       turner(x,-.843,[[.997,.073],[.985+h*.651,.068],[.972+h*.81,.041],[.972+h,.041]],col,8)
       R(x,1.029,-.843,x,1.153,-.843,.076,ivory,8)
       B(x,.991+h,-.837,.079,.066,.068,red)
       R(x,1.038+h,-.842,x+.093,1.044+h,-.79,.011,ivory,4)
    }
    // Stacked cups, drinks fridge and the chrome espresso machine.
    B(-1.711,1.472,.123,.696,1.127,1.029,steel)
    B(-1.71,1.527,.667,.604,.903,.072,ink)
    for(let j=0;j<3;j++){
       const y=1.146+.26*j
       B(-1.71,y,.699,.571,.027,.076,bright)
       for(let i=0;i<4;i++){
          const x=-1.911+.129*i
          R(x,y,.734,x,y+.209,.734,.051,[0xbd3823,yolk,0x467128,0x6e97ae][(i+j)%4],8)
          R(x,y+.083,.734,x,y+.151,.734,.054,ivory,7)
       }
    }
    B(-1.71,1.517,.801,.571,.84,.022,m.shine)
    B(1.217,1.251,-.755,1.182,.544,.542,metal)
    B(1.22,1.333,-.486,1.178,.216,.107,bright)
    B(1.223,1.542,-.732,1.26,.084,.633,steel)
    for(let j=0;j<7;j++){
       const x=.756+j*.137
       B(x,1.34,-.414,.068,.073,.047,j%3===1?red:slate)
       turner(x,-.645,[[1.584,.041],[1.704,.057]],ivory,7)
       if(j%2)turner(x,-.641,[[1.708,.043],[1.832,.057]],ivory,7)
    }
    // Curved serving case with two levels, twelve waffles and cups.
    G(.043,1.029,1.018,0,()=>{
       B(0,.052,0,1.213,.082,.471,steel)
       B(0,.573,-.068,1.221,.067,.334,bright)
       B(0,.526,.026,1.21,.041,.153,m.amber)
       for(let s of sides){
          B(s*.564,.328,-.173,.047,.508,.067,steel)
          B(s*.571,.294,.013,.036,.576,.392,m.shine)
          R(s*.563,.088,.227,s*.563,.461,.17,.026,bright,6)
          R(s*.563,.456,.17,s*.563,.571,.086,.023,bright,6)
       }
       B(0,.294,.21,1.176,.405,.023,m.shine,0,-.157)
       B(0,.499,.134,1.18,.149,.024,m.shine,0,-.66)
       for(let j=0;j<2;j++){
          const y=.092+.211*j
          B(0,y,0,1.147,.017,.413,0x674b35)
          B(0,y,.214,1.136,.035,.017,bright)
          for(let i=-2;i<=2;i++){
             let x=.204*i
             B(x,y+.034,.09,.181,.042,.163,(i+j)%2?0xbc7134:0xe2a246,.168*cos(i*1.33))
             if(normal)for(let j=-2;j<3;j++){
                B(x+.032*j,y+.063,.077,.012,.011,.156,0xf5c878)
                B(x,y+.067,.073+.031*j,.167,.017,.016,0xd69438)
             }
             B(x,y+.012,.239,.123,.054,.018,ivory)
             if(normal)P(x,y+.016,.251,.074,.008,ink)
          }
       }
    })
    for(let j=0;j<3;j++){
       const x=1.173+.179*j
       turner(x,1.169,[[1.03,.043],[1.338+.074*j,.075]],j===1?yolk:ivory,9)
       for(let i=0;i<7;i++){
          const y=1.203+.072*j+i*.023
          R(x,y,1.169,x,y+.007,1.169,.069,grey,9)
       }
    }
    B(-.852,1.071,1.284,.361,.081,.211,metal)
    B(-.852,1.236,1.263,.041,.298,.078,metal)
    B(-.852,1.394,1.22,.415,.277,.048,black,0,-.168)
    P(-.856,1.38,1.276,.301,.163,0x35554e,0,-.164)
    B(-.757,1.098,1.507,.156,.111,.137,ink)
    B(-.757,1.161,1.528,.127,.041,.137,0x7a9e98,0,.194)
 }
 function waffleHut(a){
    const {G,k,B,R,panel,lod}=a
    const [x,z,yaw]=concession
    G(x,pavement,z,yaw,()=>{
       steps(k,function counter(){concessionShell(a)})
       if(!lod)steps(k,function serving(){concessionStock(a)})
    })
    if(lod)return
    steps(k,function menuStand(){
       G(easel[0],pavement,easel[1],easel[2],()=>{
          for(let s of sides)for(let t of sides)R(.329*s,.023,.247*t,.329*s,1.191,.006*t,.024,brown,6)
          for(let t of sides){
             B(0,.612,.121*t,.637,.925,.051,brown,0,-t*.201)
             const F=a.fm.paper,g=new k.T.PlaneGeometry(.606,.888),u=g.attributes.uv
             for(let i=0;i<4;i++)u.setXY(i,(7+u.getX(i)*338)/1280,(7+u.getY(i)*494)/1024)
             g.rotateX(-.201);g.translate(0,.621,.155);g.rotateY(t>0?0:pi)
             k.add(g,F);g.dispose()
          }
          B(0,1.128,0,.711,.076,.122,bronze)
       })
    })
 }
 function plaza(k,a,lod){
   const b=courtKit(k,a,lod)
   steps(k,function ground(){pavementSlabs(k,b)},function northEnd(){monument(k,a,lod)},
      function plant(){parkPlantings(b)},function kiosk(){waffleHut(b)})
   if(!lod){
      steps(k,function fixtures(){cornerHardware(b)})
      for(let q of seating)steps(k,function ironChair(){bistro(b,q)})
   }
   steps(k,b.dispose)
 }
 function plazaHeight(x,z){
   if(z<hallTop||z>32.151||x>=eastLine(z))return null
   if(z>hallEnd)return x> -6.394?pavement:null
   const gap=x-westLine(z)
   if(gap<0)return null
   if(gap<2.724&&window.CityMacys){
      for(let g of [broadway,north]){
         const u=(x-g.x)*g.c-(z-g.z)*g.s,d=(x-g.x)*g.s+(z-g.z)*g.c
         if(abs(u)<g.width*.5-.173&&d<2.269)return null
      }
   }
   return pavement
 }
 // Center the store's streaming radius on the full block, 142 m west and
 // four metres north of the pedestrian plaza reference point.
 L.herald={prepareView:prepareClock,phased:true,phaseMid:true,fronts,gates,grade,mainFloor,footprint,
  init(){this.ignoreBins=window.CityMacys?['1015219']:[]},
  lon:-73.9890469267676,lat:40.750801579982166,north:29,bins:['1015219','1015220'],w:224,depth:62,h:98.3,build(k,b,lod=0){
  const decks=window.CityLandmarkRoofs?.(k,lod,true)
  k.group(b.x,0,b.z,b.ry,()=>k.group(142,0,4,0,()=>{
   for(const [lo,hi,p] of tiers)mass(k,p,lo,hi,lo<47?stone:0xa9a096,decks,lod)
   plant(k,lod,decks)
   if(lod!==2)materials(k,function store(){shopBlock(k,lod)})
  }))
  steps(k,function closeRoof(){decks?.finish()})
 }}
 L.heraldSquare={prepareView:prepareClock,phased:true,phaseMid:true,...origin,bins:['1089436'],w:105,depth:71,h:14.6,
  walls:parkWalls,walk:plazaHeight,contact:courtContact,
  build(k,b,lod=0){if(lod!==2)k.group(b.x,0,b.z,b.ry,()=>materials(k,function square(){plaza(k,api(k,lod),lod)}))}
 }
})()
