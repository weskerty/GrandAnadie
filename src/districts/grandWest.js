'use strict'
// Grand Street west of Lafayette. Survey coordinates are already in world metres.
// Contours start on the left of the Grand elevation when viewed from the road.
;(()=>{
 const L=window.Landmarks||={},cache=new WeakMap(),pi=Math.PI
 const cream=0xe1d7be,stone=0xc3b8a5,iron=0xc5c6bf,grey=0x888b87,slate=0x555451,black=0x202325,bronze=0xa78151
 const mills=[[172.26,129.55],[230.98,128.93],[230.79,97.6],[202.31,98.14],[202.31,125.96],[172.26,125.96]]
 const shaft=[[275.85,128.02],[305.84,128.14],[306.1,93.62],[276.08,93.34]]
 // address : [contour (cm), roof, floors, bays, side, side bays, wall, trim, sash, ground, escape centres]
 const survey={
  458:[[20025,15003,17224,15023,17224,15944,19555,15932,19560,15681,20013,15677],39.28,9,9,1,3,0xcbbb9d,cream,black,4.8,[]],
  125:[[21523,14911,20026,14926,20002,16336,20757,16330,20747,16999,19991,17004,19983,17456,21491,17447],17.56,4,6,0,0,0xae6b54,stone,black,4.5,[.5]],
  129:[[23003,14897,21523,14911,21491,17447,22984,17439],22.25,5,5,-1,9,0xb7aa91,cream,0x63635a,4.75,[]],
  133:[[25250,14909,24441,14902,24422,17186,25231,17193],13.34,4,4,1,9,0x9c503a,0x44362e,black,3.94,[.51]],
  135:[[26012,14915,25250,14909,25231,17193,25992,17199],26.87,7,3,0,0,0xb87754,0xe7cda7,black,4.14,[]],
  137:[[27081,14923,26012,14915,25993,17103,27063,17111],26.1,7,4,0,0,0xc8ba99,cream,0x342a25,4.12,[]],
  141:[[27643,14928,27081,14923,27063,17111,27625,17116],14.86,4,3,0,0,0xa14c38,0x62483d,black,3.87,[.66]],
  143:[[28216,14855,27644,14851,27623,17352,28195,17356],14.81,4,3,0,0,0x944e3b,0x613f36,0x433531,3.93,[.57]],
  145:[[28765,14860,28216,14855,28195,17356,28744,17361],15.37,4,3,0,0,0xaa543c,0x342e2c,black,3.9,[.5]],
  147:[[29861,14869,28765,14860,28744,17361,29839,17370],14.87,4,6,0,0,0xb45339,0xc3a78b,0xdbc9af,3.95,[.29,.72]],
  151:[[30542,14874,29861,14869,29839,17370,27623,17352,27616,18115,30515,18139],22.87,6,3,-1,11,0xa45339,0x383f38,0x212527,4.23,[]],
  134:[[24485,12794,27557,12812,27579,9326,26117,9317,26119,8990,24509,8980],28.85,6,12,-1,15,0xadafae,iron,0x777b79,5.43,[.515]],
  462:[mills.flat().map(v=>v*100),30.154,6,24,1,12,0xc3b8a3,0xdfd6c4,0x343934,5.13,[.325,.70]]
 }
 const captions=['458','LE BOTANISTE','Stòffa','P A R A C H U T E','133','R.SWIADER','N I C H O L A S   K','SOHO THAI','Olive Branch DELI','145','H Y P E G O L F','151','134','138','140','122','128','132','19','20','25','161','GRAND STREET','E   T E R M A N N','NEW YORK CITY','P L A N T   B A S E D','C O F F E E    •    G R O C E R Y','21','149','129','125','127']
 const ink=[0xe9e1c8,0xeddcc4,0xe0d7c4,0xe7e0d6,0xf1e4c4,0xf8f4eb,0xefece4,0xffe3d0,0xedeecd,0xdacbb8]
 function textures(k){
  if(cache.has(k.shared))return cache.get(k.shared)
  const T=k.T,r=k.rng(765),tx=(w,h,draw)=>typeof document==='undefined'?null:k.paintSteps(w,h,draw)
  // A single decal sheet, with upper sash and storefront reflections sampled independently.
  const sheet=tx(2048,1024,function* shopWindows(c){
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const gradient=(...stops)=>{let g=c.createLinearGradient(0,0,0,256);stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),a));return g}
   for(const [i,s] of captions.entries()){
    let x=(i%4)*512+256,y=Math.floor(i/4)*64+33
    c.font=(i===7||i===8?'bold ':'')+(i===8?'italic ':'')+'50px '+([3,5,6,10,13,14,15,16,17].includes(i)?'Arial':'Georgia')
    c.textBaseline='middle';c.textAlign='center';c.fillStyle='#'+(ink[i]||0xf5ead2).toString(16)
    const width=c.measureText(s).width
    c.save();c.translate(x,y);c.scale(471/width,1);c.fillText(s,0,0);c.restore()
    yield
   }
   for(let i=0;i<16;i++){
    c.save();c.translate((i%8)*256,512+Math.floor(i/8)*256);c.beginPath();c.rect(0,0,256,256);c.clip()
    const shop=i>=8,shade=[0,0,93,123,174,217,38,58][i%8]
    box(0,0,256,256,gradient('#181c22',shop?'#44332b':'#302e2d',shop?'#82664a':'#141417'))
    if(!shop&&shade){
     box(0,0,256,shade,gradient('#564f44','#948a76','#c9c6b8'))
     for(let y=2;y<shade;y+=3)box(0,y,256,.7,'#16131465')
     box(0,shade,256,3,'#211f23')
    }
    if(shop){
     for(let j=0;j<3;j++){
      let y=83+j*55
      box(8,y,240,4,'#3f3327');box(8,y-2,238,2,'#fbd794')
      for(let x=10;x<235;x+=12)box(x,y-5-r()*25,9,17,'rgba(242,199,143,'+(.16+r()*.4)+')')
     }
     box(9,9,238,3,'#f6dda6');box(16,27,219,2,'#beab87')
    }
    // A broken curtain edge and a stripe of reflected lamplight behind the sash.
    if(!shop){
     for(let j=0;j<7;j++)box(j*8,0,6,256,'rgba(245,224,194,'+(.04+r()*.17)+')')
     if(i%3===0)box(28,70,143,4,'#f0d59884')
     if(i===6)box(10,42,240,209,gradient('#815939','#7c603d','#473421'))
    }
    c.globalAlpha=.108
    box(0,0,256,256,gradient('#c6dfea','#657b86','#131716'))
    box(0,0,256,5,'#121316');box(0,0,8,256,'#171717');box(249,0,7,256,'#171717')
    c.restore()
    yield
   }
  })
  const brick=tx(768,512,function* brickwork(c){
   c.fillStyle='#e4d9c8';c.fillRect(0,0,768,512)
   for(let y=0;y<40;y++)for(let x=-1;x<24;x++){
    if(x===-1&&y&&y%6===0)yield
    let v=184+r()*61|0,X=x*32+(y%2)*16,Y=y*12.8
    c.fillStyle='rgb('+v+','+(v-4)+','+(v-6)+')';c.fillRect(X,Y,30.9,11.4)
    c.fillStyle='#150d0425';c.fillRect(X,Y,31,1.1)
   }
   for(let i=0;i<5600;i++){
    if(i%1536===0)yield
    c.fillStyle=i%2?'#00000018':'#ffffff19';c.fillRect(r()*768,r()*512,.5+r()*4,r()*2)
   }
  })
  if(brick)brick.wrapS=brick.wrapT=T.RepeatWrapping
  const numbers=tx(256,80,function* numbers(c){
   c.clearRect(0,0,256,80);c.fillStyle='#e8d4ae';c.textBaseline='middle';c.textAlign='center'
   c.font='54px Georgia';c.fillText('462',64,38,113);c.fillText('460',192,38,113)
  })
  const mats={
   brick:new T.MeshStandardMaterial({vertexColors:true,map:brick,roughness:.89}),
   sign:new T.MeshBasicMaterial({map:sheet,alphaTest:.4,side:T.FrontSide}),
   number:new T.MeshBasicMaterial({map:numbers,alphaTest:.42}),
   sash:new T.MeshBasicMaterial({map:sheet}),
   display:new T.MeshBasicMaterial({map:sheet}),
   reflect:new T.MeshBasicMaterial({map:sheet,transparent:true,depthWrite:false})
  }
  // Reflections shift coherently across the glazing instead of being stamped on
  // every pane. Project the view onto a wall at an estimated street width.
  for(let mat of [mats.reflect,mats.sash]){
   let overlay=mat===mats.reflect
   mat.customProgramCacheKey=()=>overlay?'gwOver':'gwBack'
   mat.onBeforeCompile=s=>{
    const attrs='varying vec3 gwAt; varying vec3 gwNorm;\n'
    s.vertexShader=attrs+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      gwAt=(modelMatrix*vec4(position,1.)).xyz;
      gwNorm=mat3(modelMatrix)*normal;
    `)
    s.fragmentShader=attrs+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 N=normalize(gwNorm), eye=normalize(cameraPosition-gwAt);
      float cosEye=clamp(dot(N,eye),.12,1.);
      vec3 reflected=reflect(-eye,N);
      vec3 hit=gwAt+reflected*mix(19.,13.,abs(N.x))/cosEye;
      float u=dot(hit,vec3(N.z,0.,-N.x));
      float lot=fract(sin(floor(u/13.9)*72.33)*1015.27);
      float top=14.+24.*lot, v=hit.y;
      vec2 loc=vec2(u*(3.+floor(lot*4.))/13.9,v*.258);
      vec2 sw=abs(fract(loc)-.5);
      vec2 aa=min(fwidth(loc)+.028,vec2(.24));
      vec2 cell=1.-smoothstep(vec2(.268,.33)-aa,vec2(.268,.33)+aa,sw);
      vec3 masonry=mix(vec3(.174,.093,.062),vec3(.4,.387,.358),lot);
      vec3 town=mix(masonry,vec3(.059,.08,.107),cell.x*cell.y);
      town*=.78+.25*smoothstep(.36,.44,sw.y);
      vec3 sky=mix(vec3(1.,1.13,1.25),vec3(.22,.49,.9),smoothstep(.02,.94,reflected.y));
      vec3 vista=mix(town,sky,smoothstep(top-.6,top+.6,v));
      vista=mix(vec3(.125,.13,.138),vista,smoothstep(-.06,1.1,v));
      float f=.174+.58*pow(1.-cosEye,3.);
      ${overlay?'diffuseColor=vec4(vista,f);':'diffuseColor.rgb=mix(diffuseColor.rgb,vista,f+.08);'}
    `)
   }
  }
  if(k.phases)k.phases(function publishGrand(){cache.set(k.shared,mats)})
  else cache.set(k.shared,mats)
  return mats
 }

 function street(k,lod){
  const T=k.T,{box:B,plane:F,group:G}=k,near=lod===0,mid=lod===1,m=lod===2?null:textures(k),rng=k.rng(27781)
  const p=new T.PlaneGeometry(1,1),A=new T.Matrix4(),col=new T.Color(),colors=new T.BufferAttribute(new Float32Array(12),3)
  p.setAttribute('color',colors)
  const tile=(x,y,z,w,h,mat,u,v,du,dv,tint=0xffffff)=>{
   const uv=p.attributes.uv
   uv.setXY(0,u,v);uv.setXY(1,u+du,v);uv.setXY(2,u,v-dv);uv.setXY(3,u+du,v-dv)
   if(mat?.vertexColors){col.set(tint);for(let j=0;j<4;j++)colors.setXYZ(j,col.r,col.g,col.b)}
   k.add(p,mat,A.makeScale(w,h,1).setPosition(x,y,z))
  }
  const pane=(x,y,z,w,h,i,mat=m.sash)=>tile(x,y,z,w,h,mat,((i%8)*256+1)/2048,i>7?.249:.499,254/2048,254/1024)
  const print=(i,x,y,z,w,h)=>{if(near&&i>=0)tile(x,y,z,w,h,m.sign,(i%4)*.25,1-(i>>2)*.0625,.25,.0625)}
  const bricks=(x,y,z,w,h,color)=>tile(x,y,z,w,h,m.brick,0,0,w/5.2,h/3.1,color)
  const panel=(a,b,c,d,color)=>{
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
   g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();k.add(g,color)
  }
  const shape=(contour,floor,h,wall,cap)=>{
   const shape=new T.Shape(contour.map(([x,z])=>new T.Vector2(x,-z)))
   const geo=new T.ExtrudeGeometry(shape,{depth:h-floor,bevelEnabled:false})
   geo.rotateX(-pi/2).translate(0,floor,0);k.add(geo,wall)
   if(cap===null)return
   const roof=new T.ShapeGeometry(shape);roof.rotateX(-pi/2).translate(0,h+.018,0);k.add(roof,cap)
  }
  function along([x,z],[u,v],fn){
   const w=Math.hypot(u-x,v-z)
   G((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>fn(w))
  }
  // Angled flights and bent railings attached to platforms. Fine bars are flat ribbons.
  function escape(x,w,y0,rise,levels,tint){
   G(x,0,.39,0,()=>{
    for(let j=0;j<levels;j++){
     let y=y0+j*rise
     B(0,y,.49,w,.105,1.18,tint)
     if(!near)continue
     B(0,y+.92,1.079,w,.046,.048,tint)
     B(0,y+.21,1.079,w,.026,.032,tint)
     for(let s of [-1,1]){
      B(s*(w*.5-.018),y+.91,.49,.034,.036,1.19,tint)
      B(s*w*.36,y-.34,.48,.048,.061,1.18,tint,0,-.61)
     }
     for(let i=0;i<=20;i++)F((i/20-.5)*w,y+.48,1.075,.023,.88,tint)
     if(!j){
      for(let i=0;i<2;i++)B((i?.76:.3),y-.08,1.132,.045,2.4,.06,tint)
      for(let i=-4;i<5;i++)F(.53,y+i*.25,1.164,.48,.046,tint)
     }else{
      let run=w*.6
      for(let z of [.18,.83])B(0,y-rise/2,z,.082,Math.hypot(run,rise),.051,tint,0,0,-Math.atan2(run,rise))
      for(let i=1;i<13;i++)B((i/13-.5)*run,y-rise+i*rise/13,.5,.2,.035,.68,tint)
     }
    }
   })
  }
  function crown(w,h,tint,id){
   B(0,h-.14,.18,w,.28,.68,tint)
   if(!near)return
   B(0,h-.36,.09,w,.17,.65,slate)
   B(0,h-.46,.11,w,.082,.57,tint)
   B(0,h-.83,.08,w,.088,.38,tint)
   const n=Math.ceil(w/(id===134?.63:.81))
   for(let j=0;j<n;j++)B(((j+.5)/n-.5)*w,h-.601,.284,.144,.396,.256,tint)
   if(id===147||id===137){
    let n=id===147?2:1
    for(let i=0;i<n;i++){
     let half=w/n*.39,x=((i+.5)/n-.5)*w
     panel([x-half,h,0],[x+half,h,0],[x,h+.82,0],[x,h+.82,0],tint)
     for(let s of [-1,1])B(x+s*half/2,h+.4,.045,Math.hypot(half,.8),.14,.45,tint,0,0,-s*Math.atan2(.8,half))
    }
   }
   if(id===147){B(0,h-.634,.391,3.5,.38,.083,0x67503d);print(23,0,h-.63,.44,3.2,.35)}
  }
  // Each shop keeps its own framing and entrance datum. South frontages read east to west.
  function shop(id,w,gh,n,side){
   const mills=id===462,field=id===134,tall=mills||field,stonework=tall||id===458||id===129
   const broadway=side==='broadway'
   const split=id===125&&!side,unit=w/n
   const brand={458:0,125:1,129:3,133:4,135:5,137:6,141:7,143:8,145:9,147:10,151:11,134:12,462:15}
   const colors={458:0x513729,129:0xb8a48a,133:0x20262a,135:0x263128,137:0x202427,141:0x6e271d,143:0x125149,145:0x2c2723,147:0x262a29,151:0x1d3632,462:0x333532,134:0x44484a}
   const pier=field?iron:mills||id===458?cream:id===129?stone:colors[id]||black
   B(0,gh*.5,.044,w-.015,gh,.067,black)
   B(0,gh-.18,.21,w,.26,.577,pier)
   const count=split?2:1,part=w/count
   let edge=gh-.86
   for(let p=0;p<count;p++){
    let cx=(p+.5)*part-w*.5,frame=split?(p?0x584633:0x1b4334):colors[id],caption=p?2:brand[id]
    const awning=!side&&[141,143,125].includes(id)&&!p
    B(cx,gh-.585,.209,part-.012,.537,.35,frame)
    if(awning){
     B(cx,gh-.98,.882,part-.163,.064,1.36,frame,0,.326)
     B(cx,gh-1.34,1.51,part-.163,.31,.068,frame)
     B(cx,gh-1.485,1.547,part-.18,.021,.021,cream)
     print(id===125?25:id===143?26:7,cx,gh-1.33,1.552,Math.min(part-1,3.39),.215)
    }
    if(!stonework&&![145,151,133].includes(id)&&!side)print(caption,cx,gh-.588,.394,Math.min(part*.81,caption===2?1.58:caption===6?4.39:3.6),.4)
    if(near){
     B(cx,gh-.31,.35,part-.018,.052,.236,pier)
     B(cx,gh-.854,.35,part-.027,.071,.23,pier)
    }
   }
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*w,pw=(j===0||j===n)?.18:(broadway?j===6:tall&&j%3===0)?.52:stonework?.36:.177
    const xx=x+(j===0?.5:j===n?-.5:0)*pw
    B(xx,edge*.5,.232,pw,edge,.429,pier)
    if(!near)continue
    B(xx,.24,.266,pw+.07,.48,mills?.486:.51,pier)
    B(xx,edge-.154,.27,pw+.103,.32,.53,pier)
    if((broadway?j===6:tall&&j%3===0)||id===458){
     for(let l=.5;l<edge-.45;l+=.374)F(xx,l,.449,pw,.024,grey)
    }else F(xx,edge*.5,.45,pw*.55,edge-1,stonework?0xbcb7ac:0x3b3936)
   }
   if(!near)return
   for(let j=0;j<n;j++){
    let cx=(j+.5)*unit-w/2,ww=unit-(tall?.38:stonework?.31:.161)
    let double=ww>2.32,frame=split?(j<n/2?0x1b4334:0x584633):colors[id]
    let door=broadway?j===6||j===9:field||mills?j%6===0||j===n-2:split?j%3===1:j===Math.floor(n/2)
    let y0=door?.072:field&&side?.939:.381,top=Math.min(2.83,edge-.41),face=door?.16:.352
    let roll=side&&!broadway&&tall&&j>n*.51&&j<n*.79
    if(roll){
     B(cx,edge*.5,.17,ww,edge,.12,grey)
     for(let y=.08;y<edge;y+=.086)F(cx,y,.241,ww,.017,0x55585a)
     continue
    }
    pane(cx,(edge+y0)*.5,.083,ww,edge-y0,(j+id)%8,door||tall?m.sash:m.display)
    if(!door&&!tall){
     // Display vignettes occupy the reveal. Products sit behind the outer reflection.
     let food=id===143||id===141||split&&j<3
    let textile=split&&j>=3||id===137||id===135||id===145||id===147
     if(food){
      for(let h=0;h<3;h++){
       let y=.49+h*.44
       B(cx,y,.19,ww-.063,.043,.184,0x6d4f32)
       for(let s=0;s<7;s++){
        let x=cx+(.5-(s+.5)/7)*ww,col=[0x8c5e2c,0x344837,0xc7b597,0xa1442f][(h*3+s)%4]
        B(x,y+.137,.199,.09,.213,.087,col);F(x,y+.115,.248,.078,.075,cream)
       }
      }
     }else if(textile){
      B(cx,2.16,.202,ww-.1,.025,.04,bronze)
      for(let s=0;s<7;s++){
       let x=cx+(.5-(s+.5)/7)*(ww-.23),h=.69+rng()*.45
       B(x,2.02-h/2,.201,(ww-.27)/7.8,h,.102,[0x6e5d46,0x4f4640,0xb9a689,0x34353a,0x302c25][s%5],0,0,.044)
       F(x,2.09,.192,.013,.142,bronze)
      }
     }else{
      B(cx,.54,.208,ww*.73,.32,.162,0xaa9277)
      for(let t=0;t<4;t++)B(cx,.714+t*.095,.234,(.7-t*.045)*ww,.085,.151,[cream,stone,0x756751,0xf4ead3][t])
     }
     pane(cx,(top+y0)*.5,face-.023,ww,top-y0,(j+id)%8,m.reflect)
    }
    B(cx,y0*.5,.217,ww,y0,.32,frame)
    B(cx,y0,.251,ww+.031,.067,.323,stonework?stone:frame)
    B(cx,top,face,ww,.119,.089,frame)
    B(cx,edge-.047,face,ww,.1,.084,frame)
    if(double||door)B(cx,(top+y0)*.5,face,.064,top-y0,.081,frame)
    for(let s of [-1,1]){
     B(cx+s*(ww/2-.026),(edge+y0)*.5,face,.06,edge-y0,.092,frame)
     if(door){
      B(cx+s*.112,1.14,face+.12,.025,.615,.038,bronze)
      for(let y of [.87,1.43])B(cx+s*.112,y,face+.087,.033,.027,.076,bronze)
      B(cx+s*ww*.248,.175,face,ww*.45,.186,.07,frame)
     }
    }
    if(door){
     let label=side?(id===133?27:id===129?19:id===151?21:field?20:-1):field?(j===0?12:j===6?13:14):mills?(j===0?15:j===n-2?17:16):split?(j<3?31:30):id===129?29:brand[id]
     if(label>=0&&captions[label].length<=3)print(label,cx,(edge+top)/2,face+.036,.605,.363)
     if(broadway){
      tile(cx,(edge+top)*.5,face+.053,.754,.381,m.number,j===6?.004:.504,.992,.491,.984)
      for(let s of [-1,1]){
       let x=cx+s*ww*.247
       B(x,.583,face+.004,ww*.423,.694,.081,frame)
       B(x,.596,face+.045,ww*.376,.597,.026,0x1d2422)
      }
     }
     if(field&&!side&&j===6){
      for(let a=0;a<3;a++)B(cx,.061+.123*a,.824-a*.157,ww+.21,.122,1.31-.306*a,grey)
      for(let s of [-1,1]){
       const x=cx+s*(ww*.5+.026)
       for(let z of [.36,1.369])B(x,.619,z,.032,1.19,.032,black)
       B(x,1.117,.874,.041,.041,1.101,black,0,.225)
      }
     }
    }
    if(broadway&&!door){
     // Retained diamond grilles and slatted air vents below the iron lintels.
     const n=Math.ceil(ww/.154),step=(ww-.161)/n
     for(let a=0;a<n;a++)for(let b of [-1,1])
      B(cx+step*(a+.5-n*.5),.176,.387,.014,.367,.016,iron,0,0,b*.397)
     if([1,4,7,9].includes(j)){
      B(cx,edge-.373,.207,ww-.07,.632,.259,frame)
      for(let f=0;f<6;f++)B(cx,edge-.114-.092*f,.409,ww-.101,.038,.107,slate,.0,.291)
     }
    }
    if(id===129&&!side&&j===1)print(3,cx,1.726,.392,ww-.142,.155)
   }
  }

  function face(id,w,side){
   let [,h,stories,n,,sn,wall,trim,sash,gh,escapes]=survey[id]
   if(side)n=sn
   let mills=id===462,field=id===134,tall=field||mills,low=stories===4,veneer=[125,133,135,141,143,145,147,151].includes(id)
   let top=field?h-4.25:h,rows=field?4:stories-1,rise=(top-.61-gh)/rows
   const stonework=tall||[458,129,135,137].includes(id)
   if(near&&veneer)bricks(0,(gh+top)/2,.008,w,top-gh,wall)
   if(!veneer&&near){
    // Cross-bonded stone courses continue across the reveal.
    for(let y=gh+.17;y<top-.3;y+=.526)F(0,y,.01,w,.012,0x978e80)
   }
   shop(id,w,gh,id===135?4:id===137?4:low&&!side&&id!==125?id===147?5:id===133?4:3:n,side)
   for(let row=0;row<rows;row++){
    let y=gh+rise*row,last=row===rows-1,bays=id===135&&(last||row===0)?4:id===133&&side&&row===1?10:n
    const unit=(w-.38)/bays,ww=Math.min(unit-.245,unit*(tall?.756:low?.526:id===151?.54:.64))
    const wh=rise*(tall?.78:low?.58:id===151?.61:.681),sill=y+(rise-wh)*.38
    if(stonework||row===0&&id===151){
     B(0,y+.023,.083,w,.167,.35,trim)
     if(near){
      B(0,y-.084,.236,w,.045,.196,slate)
      B(0,y+.118,.145,w,.072,.32,trim)
      if(tall||id===135)B(0,y-.224,.126,w,.206,.17,wall)
     }
    }
    for(let j=0;j<bays;j++){
     const x=((j+.5)-bays*.5)*unit
     let glass=(id+row*11+j*5)%8
     pane(x,sill+wh*.5,.037,ww,wh,glass)
     if(!near)continue
     let paired=id===135&&bays===3
     // Deep sills shadow the face below. Pilasters, relief heads, and paired sash.
     B(x,sill-.051,.105,ww+.205,.102,.367,trim)
     if(!tall){
      B(x,sill+wh+.101,.074,ww+.33,.212,.201,trim)
      if(id===129||id===147||id===137)B(x,sill+wh+.229,.14,ww+.38,.057,.23,trim)
     }
     F(x,sill+.52*wh,.085,ww,.055,sash)
     if(tall||paired||id===137||id===129)F(x,sill+.5*wh,.087,paired?.123:.052,wh,paired?trim:sash)
     for(let s of [-1,1]){
      F(x+s*ww*.49,sill+.5*wh,.081,.064,wh,sash)
      F(x+s*ww*.51,sill+.5*wh,.088,.154,wh,stonework?stone:0x5c483f,-s*pi*.5)
     }
     if(stonework){
      for(let q=j===0?-1:1;q<2;q+=2){
       let xx=x+q*unit*.5+(mills&&!side&&j===0&&q===-1?.12:0)
       let out=field&&(j<3||j>=bays-3)||mills&&(side==='broadway'?j===5||q<0||j===bays-1:!side?[2,9,13,20,23].includes(j)||q<0:j%6===0)
       let pw=unit-ww-.105
       // At the 135/137 party line the two end pilasters share the
       // same reveal. Trim their widths so neither overlaps its neighbor.
       if((id===135&&j===0&&q<0)||(id===137&&j===bays-1&&q>0)){
        pw=.288;xx-=q*.065
       }
       B(xx,y+rise*.484,out?.147:.082,pw,rise-.16,out?.355:.245,tall?trim:wall)
       if(tall||id===135||id===137){
        B(xx,y+rise-.412,.172,pw+.158,.266,.318,trim)
        B(xx,y+.327,.16,pw+.107,.271,.319,trim)
        F(xx,y+rise*.497,.334,pw*.45,rise-1.27,wall)
       }
      }
     }
     if((field&&last||id===129||mills&&last||id===458&&row===6)){
      for(let s of [-1,1]){
       B(x+s*ww*.348,sill+wh-.034,.132,ww*.354,.129,.154,trim,0,0,-s*.38)
      }
      B(x,sill+wh+.082,.145,ww*.42,.16,.214,trim)
     }
     if(veneer&&rng()<.139){
      B(x+.11,sill+.184,.264,.68,.357,.477,0x9a968e)
      for(let j=0;j<5;j++)F(x+.044,sill+.081+j*.05,.506,.424,.024,0x3e4143)
     }
    }
   }
   crown(w,top,trim,id)
   for(let fraction of (side==='broadway'?[]:side?(field?[.51]:id===133?[.24,.79]:mills?[.56]:[]):escapes)){
    escape((fraction-.5)*w,Math.min(w*.61,3.58),gh+.203,rise,rows,id===147?cream:tall?grey:black)
   }
  }
  function block(key,row){
   const id=+key,[xy,h,,n,edge,,wall,trim]=row
   const points=Array.from({length:xy.length/2},(_,j)=>[xy[j*2]/100,xy[j*2+1]/100])
   const field=id===134,top=field?h-4.25:h
   const membrane=id===462&&window.CityLandmarkRoofs?.(k,lod,true)
   shape(points,-.163,top,wall,membrane?null:slate)
   if(id===462){
    if(membrane){
     // Match the exact BIN, elevation, pigment, and UV grid used by
     // the pilot's western rectangle. Its equipment stays on that half.
     const wing=points.slice(0,3).concat([[202.3,98.14],[202.3,125.525],[172.26,125.525]])
     membrane.plate(wing,top+.046,1079877,{plant:false})
     membrane.finish()
    }
    if(!lod){
     for(let j=0;j<5;j++){
      const x=210.34+3.137*j
      B(x,top+.492,107.336,2.148,.869,2.301,grey)
      B(x,top+.891,107.337,2.218,.131,2.379,0x989995)
      k.rod(x,top+.958,107.331,x,top+.993,107.331,.726,black,12)
      for(let t=-3;t<=3;t++)B(x,top+1.004,107.331+t*.183,1.158,.029,.033,grey)
      B(x,top+.263,109.54,.813,.413,2.167,0x9a9285)
      B(x,top+.093,107.347,2.525,.083,2.472,slate)
     }
     B(216.721,top+.342,110.957,13.731,.476,.937,grey)
     for(let t=0;t<9;t++)B(210.464+t*1.543,top+.349,110.963,.068,.529,.976,slate)
    }
    // Continue the actual six-storey Mills & Gibb facade to the
    // Broadway corner. The north party wall and its membrane roof
    // belong to the nearby SoHo street kit at x=172.20. The measured
    // Grand elevation runs 3.59 metres beyond the pilot's edge.
    along([172.237,98.629],[172.237,129.538],w=>{
     B(0,top*.5-.137,-.952,w-.014,top+.143,1.899,wall)
     B(0,top-.125,-.482,w-.035,.196,1.006,slate)
     if(lod===2){B(0,top-.34,.146,w,.571,.387,trim);return}
     face(id,w,'broadway')
     if(!near)return
     // Fluted caps, projecting corner blocks, and a narrow shadow
     // reveal fill the outside miter between the two sets of piers.
     const end=.5*w+.103
     B(end,2.236,.17,.462,4.548,.49,cream)
     B(end,.348,.201,.513,.694,.536,trim)
     for(let j=1;j<=8;j++)B(end,.549+j*.395,.199,.502,.354,.493,cream)
     B(end,4.175,.211,.568,.267,.617,trim)
     B(end,4.824,.215,.552,.179,.616,cream)
     B(end,5.019,.186,.593,.199,.603,trim)
     const rise=(top-.61-5.13)/5
     for(let j=0;j<5;j++){
      const y=5.13+rise*j
      B(end,y+rise*.47,.126,.449,rise-.227,.462,trim)
      B(end,y+.075,.144,.556,.209,.558,wall)
      B(end,y+rise-.419,.173,.534,.276,.486,trim)
      for(let u of [-1,1])B(end+u*.093,y+rise*.467,.357,.044,rise-1.263,.031,cream)
     }
     B(end,top-.137,.193,.661,.293,.694,trim)
    })
   }
   if(field){
    // Ironclad Artists building. Mansard falls away on the two street elevations.
    const roof=points.map(([x,z])=>[x<247?x+1.65:x,z>125?z-1.8:z])
    shape(roof,top,h,slate,0x68635a)
    for(let j of [0,5]){
     const l=(j+1)%points.length,a=points[j],b=points[l]
     panel([a[0],top,a[1]],[b[0],top,b[1]],[roof[l][0],h,roof[l][1]],[roof[j][0],h,roof[j][1]],slate)
     if(lod!==2)along(a,b,w=>{
      for(let s of [-1,1]){
       B(w*s*.342,top+1.835,-.656,5.142,2.165,.26,0xbbb8b0,0,-.376)
       for(let i=-2;i<=2;i++)B(w*s*.342+i*.94,top+1.837,-.535,.848,1.83,.112,0x455259,0,-.376)
      }
     })
    }
    B(247.22,h-.12,125.42,2.75,1.37,2.984,stone)
    B(247.22,h+.58,125.42,3.2,.15,3.28,grey)
    B(247.22,h+1.16,125.42,1.89,1.04,1.8,slate)
    B(247.22,h+1.743,125.42,2.105,.139,2.06,iron)
    B(268.4,h+.91,102.4,5.1,1.88,7.3,grey)
    if(lod!==2){
     for(let s of [-1,1])for(let v of [-1,1])B(266+s*1.38,h+1.73,112+v*1.38,.161,3.51,.197,black)
     k.rod(266,h+3.34,112,266,h+7.47,112,2.342,0x7a5e43,18)
     if(near)for(let i=0;i<6;i++)k.rod(266,h+3.45+i*.737,112,266,h+3.515+i*.737,112,2.373,0x343537,18)
     k.add(new T.ConeGeometry(2.55,1.32,18).translate(266,h+8.129,112),slate)
    }
   }
   if(lod===2){
    along(points[0],points[1],w=>B(0,top-.35,.147,w,.57,.383,trim))
    return
   }
   along(points[0],points[1],w=>face(id,w,false))
   if(edge){
    const side=edge===1?[points[1],points[2]]:[points.at(-1),points[0]]
    along(...side,w=>face(id,w,true))
   }
   if(id===137||field||id===135){
    // Exposed party walls beside the low Federal houses / tunnel parcel.
    const [a,b]=id===135?[points[1],points[2]]:field?[points[1],points[2]]:[points.at(-1),points[0]]
    along(a,b,w=>{
     let levels=field?5:3,count=field?9:4
     if(near)bricks(0,top/2,.009,w,top,field?0xab9180:0xc8b998)
     for(let i=0;i<count;i++)for(let j=0;j<levels;j++){
      let x=(i/count-.45)*w,y=top-2.38-3.36*j
      pane(x,y,.046,1.125,1.94,(i+j)%8)
      if(near){F(x,y,.06,1.125,.048,black);B(x,y-.991,.092,1.25,.081,.242,trim)}
     }
    })
   }
   let x=(points[0][0]+points[1][0])*.5,z=points[0][1]+(id===462?-8.5:id===458?3.72:10.082)
   if(!field){
    B(x,top+.68,z,2.84,1.39,3.35,0x7d6d5f)
    B(x,top+1.394,z,3.1,.109,3.55,slate)
    if(near){
     B(x-1.66,top+.575,z+1,.633,1.15,.768,wall)
     B(x-1.66,top+1.16,z+1,.744,.191,.863,stone)
    }
   }
  }
  function screens(){
   // 142 Grand remains a screened parcel, preserving the skyline gap.
   shape(shaft,-.12,.026,0x746e64,0x746e64)
   for(let i=0;i<4;i++)along(shaft[i],shaft[(i+1)%4],w=>{
    B(0,1.181,0,w,2.36,.118,0x275450)
    if(lod===2)return
    B(0,.14,.053,w,.28,.15,grey)
    B(0,2.322,.076,w,.091,.134,0x5a6c68)
    let n=Math.ceil(w/1.22)
    for(let j=1;j<n;j++)F(w*(j/n-.5),1.245,.069,.036,2.033,0x173330)
    if(i>1||!near)return
    for(let s of [-1,1]){
     const x=w*s*.268
     B(x,1.47,.094,1.121,.682,.07,cream)
     F(x,1.674,.131,1.104,.231,0x285579);print(24,x,1.679,.134,1.04,.193)
     for(let t=0;t<5;t++)F(x-.087,1.438-t*.048,.132,.767-.058*t,.017,slate)
    }
   })
  }
  const parcels=Object.entries(survey)
  if(lod===2||!k.phases){
   for(let [key,row] of parcels)block(key,row)
   screens()
  }else{
   const steps=parcels.map(([key,row])=>function parcel(){block(key,row)})
   k.phases(...steps,screens)
  }
 }
 const bins=['1003034','1003035','1003036','1003042','1003043','1003044','1003045','1003046','1003047','1003048','1003049','1084588','1091063']
 const walls=[mills,shaft,[[200.25,150.03],[172.24,150.23],[172.24,159.44],[195.55,159.32],[195.6,156.81],[200.13,156.77]]].map(v=>v.map(([x,z])=>[x-239,z-134]))
 L.grandWest={broadwayFront:true,phased:true,phaseMid:true,bins,init(k,b){window.CityDoorCut?.(k,b,this,[{id:1003042,trim:0x38423e}])},ignoreBins:['1003034'],walls,lon:-73.99982310144557,lat:40.72046686922293,north:32.595113819782924,w:134,depth:96,h:40,build(k,b,lod=0){street(k,lod)}}
})()

