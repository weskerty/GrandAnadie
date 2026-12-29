// Applied relief over CityWalls glazing. Local +Z points out of the building.
;(()=>{
 'use strict'
 const cache=new WeakMap(),limit=1120
 // Ten horizontal strips. U runs along each extrusion and V across it.
 // Repeating 4.8 m profiles leave the city shader visible in every window.
 function atlas(k){
   const rand=k.rng(0x4a0d43),w=768,h=960,H=h/10
   // Force software compositing for this small static artwork. Avoid
   // synchronising the live WebGL viewport on the first nearby tower.
   if(typeof document==='undefined')return null
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   {
     const c=canvas.getContext('2d',{willReadFrequently:true})
     c.fillStyle='#efeeeb';c.fillRect(0,0,w,h)
     const gradient=(i,stops)=>{
       const g=c.createLinearGradient(0,i*H,0,i*H+H)
       for(const [p,v] of stops)g.addColorStop(p,'rgb('+v+','+v+','+v+')')
       c.fillStyle=g;c.fillRect(0,i*H,w,H)
     }
     const rect=(x,y,W,L,v)=>{c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(x,y,W,L)}
     // Running ashlar courses and fluted pilaster faces
     for(let i=0;i<2;i++){
       gradient(i,[[0,142],[.035,244],[.08,234],[.88,230],[.95,212],[1,137]])
       if(i)for(let r=0;r<5;r++){
         const y=H+10+r*16
         for(let j=0;j<12;j++)rect(0,y+j,w,1,Math.floor(156+j*7.5))
         rect(0,y+12,w,1,252)
       }
       for(let x=0;x<w;x+=96){
         rect(x,i*H,2,H,137);rect(x+2,i*H,1,H,244)
         c.fillStyle='rgba(72,57,43,'+rand()*.104+')';c.fillRect(x+3,i*H,93,H)
       }
     }
     // Pressure plate with raised cap and recessed side channels
     gradient(2,[[0,83],[.07,122],[.095,237],[.16,251],[.17,112],[.22,129],[.25,233],[.68,196],[.75,221],[.77,104],[.84,117],[.89,247],[.94,221],[1,80]])
     // Profile of the limestone sill and continuous drip moulding
     gradient(3,[[0,162],[.06,248],[.16,226],[.18,125],[.25,173],[.28,244],[.56,215],[.63,205],[.66,251],[.69,133],[.8,182],[.84,238],[1,189]])
     for(let x=0;x<w;x+=192)rect(x,H*3,2,H,133)
     // Pressed spandrel ribs and broad joint lines
     gradient(4,[[0,65],[.07,174],[.085,243],[.12,159],[.86,215],[.9,238],[.93,123],[1,99]])
     for(let x=0;x<w;x+=16){
       rect(x,H*4+11,3,H-22,x%128===0?73:119)
       rect(x+3,H*4+11,2,H-22,243)
     }
     for(let j=0;j<H;j+=8){
       rect(0,H*5+j,w,5,67);rect(0,H*5+j,w,1,204)
       rect(0,H*5+j+5,w,3,133)
     }
     for(let x=0;x<w;x+=128)rect(x,H*5,4,H,221)
     // Extruded edge and slab reveals darkening toward the window line
     gradient(6,[[0,136],[.09,252],[.16,223],[.76,185],[.82,164],[.84,90],[.92,106],[.95,231],[1,141]])
     gradient(7,[[0,241],[.41,216],[.8,175],[1,106]])
     // Stamped panels. A pair of offset strokes suggests recessed metal or
     // terracotta carving. Each pattern spans one quarter of the strip.
     for(let row=8;row<10;row++){
       gradient(row,[[0,108],[.08,220],[.12,121],[.87,150],[.9,238],[1,92]])
       for(let X=0;X<(k.eco?w:192);X+=192){
         c.save();c.translate(X,row*H)
         c.beginPath()
         c.rect(7,8,178,79)
         if(row===8){
           for(let i=-4;i<=4;i++){
             const x=96+i*18
             c.moveTo(x-9,79);c.lineTo(x-9,23+Math.abs(i)*8)
             c.lineTo(x,15+Math.abs(i)*8);c.lineTo(x+9,23+Math.abs(i)*8);c.lineTo(x+9,79)
           }
         }else{
           for(let i=0;i<4;i++){
             const x=33+i*42
             c.moveTo(x-19,80);c.lineTo(x-19,45)
             c.quadraticCurveTo(x-19,31,x,15);c.quadraticCurveTo(x+19,31,x+19,45)
             c.lineTo(x+19,80);c.closePath()
             for(let j=0;j<4;j++){
               const a=j*Math.PI/2
               const xx=x+8*Math.cos(a),yy=49+8*Math.sin(a)
               c.moveTo(xx+7,yy);c.arc(xx,yy,7,0,Math.PI*2)
             }
           }
         }
         c.strokeStyle='#585550';c.lineWidth=5;c.stroke()
         c.translate(0,-1.8);c.strokeStyle='#e4dfd7';c.lineWidth=3;c.stroke()
         c.restore()
       }
     }
     // The Art Deco and Gothic spandrels above use the first quarter
     // of each course. Six more painted dies fit the remainder, without
     // enlarging the atlas or requiring another material on the block.
     const die=(x,row,style)=>{
       c.save();c.translate(x,row*H)
       c.beginPath();c.rect(0,0,192,96);c.clip()
       const oval=(a,b,r,t,v,angle=0)=>{
         c.fillStyle='rgb('+v+','+v+','+v+')';c.beginPath();c.ellipse(a,b,r,t,angle,0,Math.PI*2);c.fill()
       }
       const groove=(a,b,u,v,t)=>{
         c.beginPath();c.moveTo(a,b);c.lineTo(u,v)
         c.strokeStyle='#423e39';c.lineWidth=t;c.stroke()
         c.translate(-.6,-1.87);c.strokeStyle='#ece7dd';c.lineWidth=t*.54;c.stroke()
         c.translate(.6,1.87)
       }
       const rosette=(u,v,r)=>{
         oval(u,v+2,r+1,r+1,78)
         oval(u,v,r,r,192);oval(u,v,r-2,r-2,92)
         for(let j=0;j<8;j++){
           const a=j*Math.PI*.25,b=u+Math.cos(a)*r*.55,Y=v+Math.sin(a)*r*.55
           oval(b,Y,r*.394,r*.174,146,a);oval(b,Y-1,r*.336,r*.11,232,a)
         }
         oval(u,v+1,r*.264,r*.264,78);oval(u,v-1,r*.206,r*.206,226)
       }
       rect(0,0,192,96,184);rect(2,5,188,86,246);rect(3,4,186,84,87)
       rect(7,10,178,77,159);rect(11,14,170,69,103)
       if(style===0){
         for(let i=0;i<3;i++){
           const a=13+56*i
           rect(a,16,54,62,97);rect(a+1,17,51,54,149)
           rosette(a+27,45,22)
         }
       }else if(style===1){
         for(let i=0;i<4;i++){
           let a=11+i*43
           rect(a+1,14,38,67,186);rect(a+4,21,34,57,128)
           rect(a+9,22,22,39,199);rect(a+13,32,19,24,117)
           rect(a+13,39,13,16,227);rect(a+8,64,33,8,219)
         }
       }else if(style===2){
         for(let i=-5;i<=5;i++){
           const a=i*.196
           groove(96+43*Math.sin(a),83-12*Math.cos(a),96+95*Math.sin(a),86-66*Math.cos(a),9)
         }
         rosette(96,69,19)
       }else if(style===3){
         for(const sign of [-1,1])for(let i=0;i<5;i++){
           const d=sign*(12+13*i),x=96+d
           rect(x-5,22+8*i,10,56-8*i,161)
           rect(x-5,21+8*i,3,51-8*i,233)
           groove(x-5*sign,19+8*i,x+5*sign,27+8*i,6)
         }
         rect(91,17,10,60,221)
       }else if(style===4){
         rect(13,17,166,62,55)
         for(let j=19;j<76;j+=7){
           rect(14,j,164,4,107);rect(14,j,164,1,201)
         }
         for(let j=22;j<179;j+=21){
           rect(j,18,3,61,142);rect(j,18,1,61,196)
         }
       }else{
         for(let i=0;i<8;i++){
           const a=13+i*21
           rect(a,15,17,62,133)
           rect(a+1,16,13,54,180)
           rect(a+1,16,6,49,218)
           rect(a+13,16,3,51,157)
         }
       }
       c.restore()
     }
     if(!k.eco)for(let i=0;i<6;i++)die(192*(1+i%3),8+Math.floor(i/3),i)
     // Generate a small tiled grain overlay instead of a GPU readback.
     const tile=document.createElement('canvas')
     tile.width=tile.height=128
     const ctx=tile.getContext('2d',{willReadFrequently:true}),pic=ctx.createImageData(128,128),a=pic.data
     const grain=Float32Array.from({length:128},()=>rand()-.5)
     for(let j=0;j<128;j++){
       const brush=rand()*24-12
       for(let x=0,i=j*512;x<128;x++,i+=4){
         a[i]=a[i+1]=a[i+2]=127+brush+grain[x]*37+(rand()-.5)*181
         a[i+3]=255
       }
     }
     ctx.putImageData(pic,0,0)
     c.fillStyle=c.createPattern(tile,'repeat')
     for(let j=0;j<10;j++){
       c.globalAlpha=j<2||j===3?.125:.046
       c.fillRect(0,j*H,w,H)
     }
     c.globalAlpha=1
   }
   const t=new k.T.CanvasTexture(canvas)
   t.colorSpace=k.T.SRGBColorSpace
   t.anisotropy=k.eco?1:4
   t.wrapS=k.T.RepeatWrapping
   return t
 }
 function relief(k){
   const T=k.T,mat=new T.MeshStandardMaterial({vertexColors:true,map:atlas(k),roughness:.54,metalness:.1})
   mat.name='Office • stone and metal profiles'
   mat.onBeforeCompile=s=>{
     k.shared?.wallScans?.near(s,'office')
     if(k.eco||!mat.map)return
     // V in the extrusion atlas runs across each moulding. Its screen
     // derivative is also the orientation of the bevel on the image,
     // even after the static batches have lost their local transforms.
     s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',`
       float ribbon=(1.-vMapUv.y)*10.;
       float section=floor(ribbon);
       float at=fract(ribbon)-.5;
       vec2 axis=vec2(dFdx(ribbon),dFdy(ribbon));
       float pixel=length(axis);
       bool sheet=section==2.||section==4.||section==5.||section==6.;
       if(sheet){
         // Brushed aluminium, with a less polished face on vented panels.
         float gloss=section==2.||section==6.?1.:.51;
         roughnessFactor=.476-.174*gloss+.063*smoothstep(.1,.63,pixel);
         metalnessFactor=.204+.192*gloss;
       }else if(section!=7.){
         roughnessFactor=.793;
         metalnessFactor=.011;
       }
       float resolve=1.-smoothstep(.064,.34,pixel);
       if(resolve>.0&&section!=7.){
         float lip=sign(at)*smoothstep(.337,.487,abs(at));
         float slope=lip*(sheet?.72:.267);
         if(section==1.)slope+=.138*sin(37.6991*at);
         if(section==2.)slope-=.24*sign(at)*(1.-smoothstep(.014,.087,abs(abs(at)-.276)));
         vec3 side=vec3(axis/max(.0001,pixel),0.);
         normal=normalize(normal+(side-normal*dot(normal,side))*slope*resolve);
       }
       #include <lights_physical_fragment>`)
   }
   mat.customProgramCacheKey=()=>k.eco?'Office cladding / eco':'Office cladding / pressure plate'
   // Reused staging arrays. k.add immediately copies the used prefix.
   const geo=new T.BufferGeometry(),p=new Float32Array(limit*12),n=new Float32Array(p.length),c=new Float32Array(p.length),u=new Float32Array(limit*8),ix=new Uint16Array(limit*6)
   const position=new T.BufferAttribute(p,3)
   geo.setAttribute('position',position)
   geo.setAttribute('normal',new T.BufferAttribute(n,3))
   geo.setAttribute('color',new T.BufferAttribute(c,3))
   geo.setAttribute('uv',new T.BufferAttribute(u,2))
   for(let i=0;i<limit;i++){
     const a=i*4,b=i*6
     ix[b]=a;ix[b+1]=a+1;ix[b+2]=a+2;ix[b+3]=a+2;ix[b+4]=a+3;ix[b+5]=a
   }
   const index=new T.BufferAttribute(ix,1)
   geo.setIndex(index)
   let count=0,reserved=0
   // Vertices 0..3 form a counterclockwise quad, first edge along the extrusion.
   function quad(x,y,z,dx,dy,dz,ex,ey,ez,nx,ny,nz,tone,profile,start,length){
     let a=count*12,b=count*8
     count++
     // A whole-number offset keeps the atlas UV unchanged while tagging
     // broad pier and spandrel faces with the adjoining wall's mineral key.
     if(profile>=10){start=(128*(profile-8))*4.8+start;profile=0}
     const die=-1-profile
     if(die>=0)profile=8+Math.floor(die/3)
     const v0=1-(profile+.976)*.1,v1=1-(profile+.024)*.1
     const U=die>=0?(1+die%3)*.25+.003:profile>=8?0:start/4.8
     const W=die>=0?U+.244:profile>=8?.25:U+length/4.8
     u[b++]=U;u[b++]=v0;u[b++]=W;u[b++]=v0;u[b++]=W;u[b++]=v1;u[b++]=U;u[b]=v1
     p[a]=x;p[a+1]=y;p[a+2]=z
     p[a+3]=x+dx;p[a+4]=y+dy;p[a+5]=z+dz
     p[a+6]=x+dx+ex;p[a+7]=y+dy+ey;p[a+8]=z+dz+ez
     p[a+9]=x+ex;p[a+10]=y+ey;p[a+11]=z+ez
     for(let i=0;i<4;i++){
       c[a]=tone.r;c[a+1]=tone.g;c[a+2]=tone.b
       n[a++]=nx;n[a++]=ny;n[a++]=nz
     }
   }
   // Extruded prism, closed at both ends only when visible.
   function beam(l,r,b,t,d,tone,profile,vertical=false,base=0,caps=false){
     const w=r-l,h=t-b,D=d-base
     if(w<=0||h<=0||D<=0||count+reserved+(caps?5:3)>limit)return
     if(vertical)quad(r,b,d,0,h,0,-w,0,0,0,0,1,tone,profile,b,h)
     else quad(l,b,d,w,0,0,0,h,0,0,0,1,tone,profile,l,w)
     if(vertical||caps){
       quad(r,b,base,0,h,0,0,0,D,1,0,0,tone,7,b,h)
       quad(l,t,base,0,-h,0,0,0,D,-1,0,0,tone,7,-t,h)
     }
     if(!vertical||caps){
       quad(l,b,base,w,0,0,0,0,D,0,-1,0,tone,7,l,w)
       quad(r,t,base,-w,0,0,0,0,D,0,1,0,tone,7,-r,w)
     }
   }
   // Flush relief inside an existing frame. Negative profile numbers
   // select the six small panels reserved in the extrusion texture.
   function plaque(l,r,b,t,d,col,profile){
     if(r<=l||t<=b||count+reserved+1>limit)return
     quad(l,b,d,r-l,0,0,0,t-b,0,0,0,1,col,profile,l,r-l)
   }
   // A shallow arched stone head. Pair each voussoir with its soffit,
   // so the curve is legible from below even on a shaded street.
   function archivolt(x,y,r,rise,d,col){
     const n=7
     if(count+reserved+n*2>limit)return
     const t=.088
     let left=x-r,bottom=y,outer=x-r-t,high=y
     for(let i=0;i<n;i++){
       const theta=(i+1)*Math.PI/n,co=-Math.cos(theta),si=Math.sin(theta)
       const u=x+r*co,v=y+rise*si,A=x+(r+t)*co,B=y+(rise+t)*si
       const a=count*12,dx=u-left,dy=v-bottom,width=Math.hypot(dx,dy)
       quad(left,bottom,d,dx,dy,0,outer-left,high-bottom,0,0,0,1,col,3,i*1.2,width)
       // The outer edge is wider than the inner edge of an arch stone.
       p[a+6]=A;p[a+7]=B
       quad(left,bottom,.156,dx,dy,0,0,0,d-.156,dy/width,-dx/width,0,col,7,i*.2,width)
       left=u;bottom=v;outer=A;high=B
     }
   }
   return {beam,plaque,archivolt,used:()=>count+reserved,reserve:n=>reserved+=n,flush(){
     reserved=0
     if(count){
       // Match counts and views to the written prefix for the affine
       // batch path. No data is copied when creating these views.
       const a=geo.attributes,v=count*4
       position.count=a.normal.count=a.uv.count=a.color.count=v
       position.array=p.subarray(0,v*3);a.normal.array=n.subarray(0,v*3)
       a.uv.array=u.subarray(0,v*2);a.color.array=c.subarray(0,v*3)
       index.array=ix.subarray(0,count*6)
       index.count=index.array.length
       k.add(geo,mat)
       count=0
     }
   }}
 }
 // A single atlas for the reflected block, indoor planting, lounge
 // chairs and desk equipment. Only glass on the first floors uses it.
 function lobbyAtlas(k,step=fn=>fn(),create=(...a)=>k.tex(...a),raster){
  if(typeof document==='undefined')return null
  const r=k.rng(7832)
  const texture=create(1536,1024,(c,W,H)=>{
   const paint=fn=>step(()=>{fn();raster?.(c)})
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const line=(x,y,X,Y,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
   const fade=(x,y,w,h,...colors)=>{
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
   }
   const oval=(x,y,w,h,color,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,7);c.fill()
   }
   const pick=a=>a[Math.floor(r()*a.length)]
   let x0=0
   paint(function reflectedStreet(){
   // An opposite street with varied façades, a curb, foliage and parked cars.
   rect(0,0,W,512,fade(0,0,0,512,'#98bfe1','#f6f1e4','#b7b5ad'))
   rect(0,441,W,71,fade(0,441,0,72,'#6c6860','#999799','#858386'))
   rect(0,433,W,7,'#cbc3ab')
   })
   // One building is at least 165 pixels wide, except for the final
   // clipped bay. Keep each pair in the same random sequence.
   for(let x=0;x<W;x+=330)paint(function oppositeFronts(){
   for(let j=0;j<2&&x0<W;j++){
    const width=Math.min(W-x0,165+Math.floor(r()*252)),floors=3+Math.floor(r()*6)
    const base=358,top=base-64*floors,cols=Math.max(2,Math.round(width/54)),grid=width/cols
    const body=pick(['#a26c52','#8a5946','#c4b49e','#c3b7a7','#aea8a0','#797c7f'])
    rect(x0,top,width,429-top,body)
    for(let i=0;i<floors;i++){
     const y=base-(i+1)*64
     rect(x0,y,width,3,'#645e59');rect(x0,y+1,width,1,'#d7ccbc')
     for(let j=0;j<cols;j++){
      const x=x0+(j+.16)*grid,w=.64*grid
      rect(x,y+9,w,49,'#363238')
      rect(x+3,y+11,w-5,44,fade(x,y+11,0,44,'#566977','#27303a'))
      if(r()<.63)rect(x+3,y+12,w-6,5+Math.floor(r()*21),pick(['#94948e','#b2a799','#696863']))
      rect(x+w*.5,y+10,2,45,'#b0aa9c')
      rect(x+1,y+31,w-2,2,'#a79f95')
      rect(x-3,y+56,w+6,3,'#d7c6af')
     }
    }
    rect(x0,top-8,width,13,'#534943');rect(x0,top-7,width,4,'#e5d4c3')
    rect(x0+4,361,width-8,66,'#22303a')
    rect(x0,358,width,13,pick(['#553530','#3c403e','#a99170','#282928']))
    for(let j=0;j<cols;j++){
     const x=x0+j*grid
     rect(x,371,5,56,body)
     rect(x+7,385,grid-12,5,'#8e8779')
     rect(x+9,378,grid*.31,2,'#ffd390')
     rect(x+12,408,grid*.41,16,'#63524b')
    }
    rect(x0,0,Math.min(76,width)*r(),430,'#181d273a');x0+=width
   }
   })
   for(const x of [116,498,947,1203,1479])paint(function reflectedTree(){
    const y=348-r()*41
    line(x,437,x-5,y,8,'#64523d')
    for(let j=0;j<9;j++)line(x-4,390,x-54+r()*110,y+r()*32,2,'#4d463b')
    for(let j=0;j<360;j++){
     const a=r()*6.28,h=Math.sqrt(r())
     oval(x+78*h*Math.sin(a),y+58*h*Math.cos(a),4+r()*8,3+r()*5,pick(['#52613a','#2a432d','#4a5b3b','#68763e','#797f47']),a)
    }
   })
   paint(function parkedCars(){
   for(const x of [66,272,656,866,1282]){
    const body=pick(['#dfdbd2','#b8afa1','#30353a','#53636d','#ebac38'])
    oval(x,454,61,4,'#383a3d')
    oval(x,437,41,22,body);oval(x,434,33,17,'#293b4a')
    rect(x,417,3,25,body)
    rect(x-54,432,110,17,body)
    rect(x-53,433,107,2,'#e7e2d699')
    for(const s of [-1,1]){
     oval(x+s*35,446,10,10,'#202024')
     oval(x+s*35,446,6,6,'#a6a5a0')
     rect(x+s*50-3,434,8,4,s>0?'#f3e6c3':'#c63523')
    }
   }
   })
   paint(function liftBank(){
   // Bank of three brushed stainless-steel elevator doors in a stone wall.
   rect(0,512,W,256,fade(0,512,0,256,'#2f2922','#9d9484','#807768','#4e4841'))
   for(let i=0;i<3;i++){
    const x=i*512
    for(let j=0;j<6;j++)rect(x+j*85.33,512,1.7,256,'#292821')
    for(let j=1;j<5;j++)rect(x,512+j*51,512,1.4,'#4e453d')
    for(let j=0;j<13;j++)line(x+10+r()*475,514,x+10+r()*475,762,1,'#d3caba25')
    for(let j of [112,396]){
     const wash=c.createRadialGradient(x+j,519,4,x+j,519,119)
     wash.addColorStop(0,'#ffefcbcb');wash.addColorStop(1,'#f9c48200')
     rect(x+j-112,512,224,123,wash)
    }
    rect(x+141,570,230,198,'#342e26')
    rect(x+146,575,220,193,fade(x+146,0,224,0,'#a29581','#dcd3c5','#685c4f'))
    rect(x+158,584,196,184,'#13191b')
    for(let j=0;j<2;j++){
     const l=x+160+97*j
     rect(l,586,95,182,fade(l,0,95,0,'#534d46','#9a988f','#8d8b82','#5c5b58'))
     for(let k=0;k<168;k++)rect(l,586+r()*180,95,.65,'#ddd7c922')
    }
    rect(x+233,546,46,17,'#292929')
    rect(x+384,666,9,28,'#373432');oval(x+388,676,2,2,'#ffdda4')
    c.font='bold 12px Arial';c.fillStyle='#ffeeaf';c.fillText(String(1+3*i),x+252,559)
    rect(x+11,556,99,119,'#302c27');rect(x+12,557,97,117,'#524b40')
    for(let j=0;j<13;j++)rect(x+20,564+j*8,24+r()*52,2,j===0?'#fff1bf':'#b2a797')
   }
   })
   paint(function lounge(){
   c.save();c.translate(0,768)
   for(let i=0;i<27;i++){
    const x=90+r()*193,y=18+r()*147
    line(194,228,x,y,2,'#414827')
    for(let j=0;j<16;j++)oval(x+r()*39-19,y+r()*31-15,5+r()*10,2+r()*4,pick(['#334328','#546539','#64703f','#244130','#818e5d']),r()*3)
   }
   rect(143,180,98,73,fade(143,180,98,0,'#262626','#777976','#bebaa4','#5e5c56','#252528'))
   for(let i=0;i<8;i++)rect(146,182+i*9,91,1,'#413d394c')
   c.translate(384,0)
   for(let x of [45,325])rect(x,201,8,50,'#464440')
   rect(22,49,340,177,fade(22,49,0,177,'#a77957','#7b583e','#563320','#45332a'))
   for(let j=0;j<3;j++){
    const x=39+j*103
    rect(x,56,101,119,fade(x,56,0,119,'#bea381','#856145','#795137','#482a1b'))
    rect(x,177,101,28,fade(x,177,0,30,'#af815f','#633726'))
   }
   for(let x of [22,337])rect(x,130,25,79,'#7a5438')
   c.translate(384,0)
   for(let x of [90,270]){
    rect(x,203,8,49,'#383737');rect(x-22,248,49,6,'#484445')
    rect(x-61,129,132,91,'#242427');rect(x-57,133,124,85,'#333436')
    rect(x-13,176,32,4,'#777472');rect(x+54,214,3,2,'#70bcca')
   }
   c.translate(384,0)
   rect(0,0,384,256,'#827f78')
   })
   for(let j=0;j<10;j++)paint(function stoneFloor(){
    for(let n=0;n<1750;n++)rect(r()*384,r()*256,1+r()*4,1+r()*3,pick(['#b9a98069','#32241359','#ece8d547']))
   })
   paint(function veining(){
   for(let n=0;n<25;n++)line(0,r()*256,384,r()*256,.66,'#e6dbd538')
   c.restore()
   })
  })
  texture.anisotropy=k.eco?1:2
  texture.wrapS=k.T.RepeatWrapping
  texture.name='Offices · lobby details and reflected street'
  return texture
 }
 function rooms(k,paint,texture,raster){
  const T=k.T,m=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),architecture:{value:lobbyAtlas(k,paint,texture,raster)}},
   vertexColors:true,fog:true,defines:k.eco?{OFFICE_ECO:1}:{},
   vertexShader:`
   #include <common>
   #include <fog_pars_vertex>
   #include <logdepthbuf_pars_vertex>
   varying vec3 world,normalOut;
   flat varying vec4 dim;
   varying vec2 pane;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    normalOut=normal;
    dim=vec4(color,0.);
    pane=uv;
    if(color.x<0.){
      // Upper glazing occupies at most 16 m of the source UV strip.
      // Remove the whole-storey address before interpolating the pane.
      float row=floor(uv.y/16.);
      pane.y-=16.*row;
      dim.w=row-32.;
    }
    vec4 mvPosition=viewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
   }`,fragmentShader:`
   #include <fog_pars_fragment>
   #include <logdepthbuf_pars_fragment>
   varying vec3 world,normalOut;
   flat varying vec4 dim;
   varying vec2 pane;
   uniform sampler2D architecture;
   float officeRand(vec2 p){
    vec3 r=fract(p.xyx*vec3(.103,.113,.127));
    r+=dot(r,r.yzx+23.8);
    return fract((r.x+r.y)*r.z);
   }
   float soft(vec2 p){return 1./(1.+dot(p,p));}
   float band(float p,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(p));}
   // Local metric section through a steel or hardwood opening. The
   // meeting rail is proud of the lights, so its shadow tracks the view.
   // Age 1 is the six-over-six, 2 the workshop grid, 3 a bronze transom
   // and 4 a plainer double-hung sash. Filter each line independently.
   float staff(float d,float r,float aa){
      return clamp((r+aa*.5-abs(d))/aa,0.,min(1.,2.*r/aa));
   }
   vec3 sashLight(vec3 glaze,vec2 q,vec2 size,vec2 ray,vec2 pixel,
                  float age,float seed,float unit){
     vec2 aa=clamp(pixel,.0009,.27);
     bool classical=age==1.,steel=age==2.,deco=age==3.;
     vec2 local=q-.5*size;
     float reveal=min(q.y,size.y-q.y);
     vec2 margin=.5*size-abs(local);
     float seat=1.-smoothstep(.012,.048+aa.y,min(margin.x,margin.y));
     vec2 crown=local-ray*.023;
     float mid=deco?.708:steel?.572:.465;
     float lift=unit<.083&&!deco&&!steel?size.y*(.096+1.19*unit):0.;
     float line=local.y+(.5-mid)*size.y-lift;
     float seal=staff(line,.046,aa.y);
     float rebate=staff(line-.032,.013,aa.y);
     float cove=0.;
     float vert=0.,crossbar=0.;
     if(steel||classical){
       float nx=steel?clamp(floor(size.x/.454+.5),2.,5.):size.x>1.39?3.:2.;
       float pitch=size.x/nx;
       float u=(fract(q.x/pitch+.5)-.5)*pitch;
       vert=staff(u,steel?.016:.012,aa.x);
       float a=step(line,0.);
       float y=local.y+size.y*.5;
       float gy=a>.5?(y-lift)/(mid*size.y):(y-mid*size.y)/((1.-mid)*size.y);
       float H=size.y*mix(1.-mid,mid,a);
       float yPitch=steel?H/ceil(H/.682):H*.5;
       float yy=(fract(gy*H/yPitch+.5)-.5)*yPitch;
       crossbar=staff(yy,steel?.016:.012,aa.y);
       cove=max(staff(u-.015,.006,aa.x),staff(yy-.014,.004,aa.y));
     }else if(deco){
       vert=staff(local.x,.026,aa.x);
       cove=staff(local.x+.016,.007,aa.x);
       if(line>0.)vert=max(vert,staff(abs(local.x)-size.x*.25,.012,aa.x));
     }
     if(lift>.01){
       float up=1.-smoothstep(lift-aa.y,lift+aa.y,q.y);
       glaze=mix(glaze,glaze*vec3(.198,.189,.154),up);
       crossbar=max(crossbar,staff(q.y-lift,.046,aa.y));
       vert*=1.-up;
     }
     vec3 metal=steel?vec3(.041,.048,.052):deco?vec3(.142,.096,.066):
                mod(seed,5.)<2.?vec3(.237,.219,.197):vec3(.077,.066,.053);
     float throat=max(staff(margin.x,.047,aa.x),staff(margin.y,.053,aa.y));
     float fillet=max(staff(margin.x-.067,.011,aa.x),staff(reveal-.07,.012,aa.y));
     float relief=staff(crown.y+(.5-mid)*size.y-lift,.051,aa.y);
     glaze*=1.-.351*seat-.215*relief;
     float frame=max(max(vert,crossbar),max(throat,seal));
     float highlight=max(max(fillet,cove),rebate);
     vec3 rebateColor=metal*(.526+.296*unit+.417*step(0.,line));
     return mix(glaze,rebateColor,frame)+vec3(.138,.129,.111)*highlight;
   }
   // Interior layers are measured from a common entrance glass datum.
   // A leaf in the front plane therefore shows the same view as a sidelight.
   vec3 objectAt(vec3 color,vec2 p,vec2 ray,float dist,vec2 centre,vec2 size,float tile,float hit){
     vec2 st=(p+ray*dist-centre)/size+vec2(.5,0.);
     if(dist<hit&&all(greaterThan(st,vec2(0.)))&&all(lessThan(st,vec2(1.)))){
       vec4 item=texture2D(architecture,(clamp(st,.012,.988)+vec2(tile,0.))*.25);
       color=mix(color,item.rgb,item.a);
     }
     return color;
   }
   vec3 insideOffice(vec2 p,vec2 ray,vec2 extent,float seed,float finish,float upper,float range,vec2 suite){
    float width=extent.x,H=extent.y,X=width*.5;
    bool hall=upper<.5;
    // Share the same material and local reflection field across three
    // lobby types. A low desk and a gallery have longer views through glass.
    float plan=mod(seed,6.);
    bool gallery=hall&&(plan==1.||plan==5.);
    bool court=hall&&(plan==2.||plan==4.);
    float depth=hall?min(gallery?12.8:9.4,4.8+width*(gallery?.28:.16)):4.15;
    vec2 lim=vec2(ray.x>0.?X:-X,ray.y>0.?H:0.);
    vec2 S=abs(lim-p)/max(abs(ray),vec2(.00001));
    float hit=min(min(S.x,S.y),depth);
    vec2 pos=p+ray*hit;
    float U=pos.x+X;
    bool back=hit>=depth-.0001;
    bool side=S.x<S.y;
    bool warm=finish==2.||finish==7.;
    vec3 oak=warm?vec3(.285,.146,.073):vec3(.235,.161,.091);
    vec3 stone=warm?vec3(.248,.213,.176):vec3(.174,.172,.155);
    if(gallery){stone=vec3(.343,.312,.276);oak*=vec3(.56,.79,.98);}
    if(court){stone*=.692;oak*=vec3(.512,.529,.578);}
    float deskX=(mod(seed,2.)>.5?1.:-1.)*min(gallery?5.39:2.53,X*(gallery?.56:.27));
    float deskW=min(court?3.28:2.39,X*.53),deskZ=hall?(gallery?5.88:court?4.27:3.12):1.37;
    vec3 room;
    float span=min(6.3,X*.96);
    float shift=X>7.6?(mod(seed,3.)-1.)*1.23:0.;
    if(back&&hall&&!gallery&&abs(pos.x-shift)<span){
      vec2 lift=vec2((pos.x-shift)/(2.*span)+.5,pos.y/min(H,4.19));
      if(court)lift.x=(lift.x*2.+.51)/3.;
      room=texture2D(architecture,vec2(lift.x,.25+.25*clamp(lift.y,.012,.99))).rgb;
      if(lift.y>1.){
        float seam=band(fract(U*.82)-.5,.021,.012);
        room=mix(vec3(.104,.078,.053),oak,.63)*(.84-.39*seam);
        room+=vec3(.91,.638,.392)*band(lift.y-1.039,.012,.008);
      }
    }else if(back||side){
      // Honed stone returns, warm ribbed wall and recessed light washes.
      float x=back?U:hit;
      vec2 coord=vec2(x,pos.y);
      vec2 s=abs(fract(coord/vec2(1.14,.73)+.5)-.5);
      float reveal=1.-smoothstep(.002,.022,min(s.x,s.y));
      float spot=soft(vec2((fract(x/2.82)-.5)*4.,(H-pos.y)*1.19));
      float grain=texture2D(architecture,vec2(.752,.002)+fract(coord*vec2(.64,.81))*.246).r;
      float slat=fract(x*10.6);
      float cladding=step(.61,fract(x/7.17+seed*.31));
      room=mix(stone*(.89+.48*grain-.23*reveal),oak*(.45+.58*smoothstep(.12,.31,slat)),cladding);
      room*=.55+2.24*spot;
      if(pos.y<.144)room*=.19;
      if(hall&&back){
        // Alternating framed compositions in the longer wings.
        float edition=officeRand(vec2(floor(x*.141),seed));
        vec2 art=vec2(fract(x*.141)-.5,(pos.y-H*(gallery?.508:.411))*(gallery?.142:.235));
        if(abs(art.x)<.32&&abs(art.y)<.269){
          float field=step(.0,art.y+2.32*(edition-.5)*art.x);
          vec2 centre=art-vec2(.238*(edition-.5),.174*(fract(edition*6.)-.5));
          float roundel=band(length(centre),.052+.136*edition,.004);
          room=mix(vec3(.024,.049,.071),vec3(.296,.201,.139),field);
          if(edition<.38)roundel=step(.58,fract((art.x-.32*art.y)*8.))*step(.07,abs(art.x));
          room=mix(room,mix(vec3(.337,.064,.027),vec3(.537,.425,.214),fract(edition*4.)),roundel);
          if(abs(art.x)>.308||abs(art.y)>.25)room*=.156;
          room*=.73+1.16*spot;
        }
      }
      if(!hall){
        // Frosted partitions and lighting coves behind work areas.
        float run=fract(x*.201+seed*.183);
        room=mix(room,vec3(.183,.208,.239),.6*step(.173,run));
        room*=.42+.38*smoothstep(.03,.095,abs(run-.176));
        room+=vec3(.78,.742,.596)*band(pos.y-H+.137,.018,.037);
      }
    }else if(ray.y>0.){
      vec2 grid=fract(vec2(pos.x,hit)/vec2(1.97,1.8))-.5;
      room=vec3(.078,.077,.072)+vec3(.189,.144,.097)*soft(grid*5.);
      float spot=1.-smoothstep(.028,.046,length(grid));
      if(!hall){
        // A suspended ceiling aligns across a tenant's windows. Subtle
        // changes of lamp colour and an unlit bank break up continuous
        // rows of bright rectangles seen from across the street.
        vec2 tile=vec2(pos.x,hit)/.61;
        vec2 seam=abs(fract(tile+.5)-.5);
        vec2 cell=fract(tile/vec2(4.,3.))-.5;
        float aa=clamp(range*.0012,.013,.188);
        float groove=band(min(seam.x,seam.y),.016,aa);
        float beam=band(fract(tile.x/8.+.5)-.5,.036,aa*.28);
        float bank=officeRand(vec2(floor(tile.x*.125),seed));
        float lit=smoothstep(.27,.73,bank*.52+suite.x*.48);
        room=vec3(.117,.126,.137)*(.52+.64*suite.x+.42*lit)*(1.-.214*groove-.43*beam);
        vec2 lamp=vec2(.241,.143)-abs(cell);
        float rim=min(lamp.x,lamp.y);
        float inlay=smoothstep(-aa*.36,aa*.36,rim);
        vec3 tone=mix(vec3(.818,.925,1.),vec3(1.,.795,.584),suite.y);
        room*=1.-.46*band(rim,.024,aa*.33);
        room+=tone*(.041+1.02*lit)*(inlay+.182*soft(cell*4.3));
        spot=0.;
      }
      if(court){
        vec2 inset=abs(grid);
        float coffer=step(max(inset.x,inset.y),.404);
        room=vec3(.319,.235,.164)*(.42+.64*coffer);
        spot=band(max(inset.x,inset.y)-.367,.014,.009);
      }
      if(gallery)spot=band(grid.x,.017,.008);
      if(hall&&(abs(grid.x)>.497||abs(grid.y)>.496))room*=.58;
      room+=vec3(3.14,2.5,1.77)*spot;
      if(hall&&hit>depth-.29)room+=vec3(.73,.52,.33);
    }else{
      vec2 grid=abs(fract(vec2(U,hit)/vec2(1.27,.87)+.5)-.5);
      float joint=smoothstep(.001,.014,min(grid.x,grid.y));
      float border=min(min(U,width-U),depth-hit);
      float under=band(pos.x-deskX,deskW+.15,.16)*band(hit-deskZ,.64,.31);
      float pool=soft(vec2((fract(pos.x/1.97)-.5)*5.,(hit-2.1)*1.17));
      room=stone*(.55+.24*pool)*(.78+.22*joint)*(.57+.43*smoothstep(0.,1.2,border))*(1.-under*.77);
      // Reflected ceiling light on the polished entry floor.
      if(hall){
        vec2 ghost=fract((pos+ray*H)/vec2(1.97,1.8))-.5;
        float glint=soft(ghost*vec2(6.5,5.2));
        room+=vec3(.63,.48,.333)*glint*smoothstep(.13,1.2,border);
        if(court)room*=.81-.47*band(border-.559,.031,.013);
      }
      if(hall&&width>13.){
        room*=1.-.78*soft(vec2((pos.x+deskX*1.93)*2.6,(hit-1.97)*4.));
        room*=1.-.83*soft(vec2((pos.x-deskX*2.15)*2.6,(hit-4.25)*4.));
        room*=1.-.74*soft(vec2((pos.x+deskX*1.61)*.87,(hit-3.96)*3.23));
      }
      if(hall&&abs(pos.x)<1.83&&hit<2.14)room=vec3(.029,.027,.026)*(.73+.27*fract(pos.x*61.));
      if(!hall)room*=.31;
    }
    room*=.69+.31*smoothstep(.0,.96,hit);
    // A solid stone counter, seen across the full bank of windows.
    // Slab intersection resolves its top surface, ends and occlusion.
    vec3 origin=vec3(p,0.)-vec3(deskX,.556,deskZ),dir=vec3(ray,1.);
    vec3 halfDesk=vec3(deskW,.556,.493);
    vec3 inv=1./mix(min(dir,vec3(-.00001)),max(dir,vec3(.00001)),step(vec3(0.),dir));
    vec3 A=-origin*inv-abs(inv)*halfDesk,B=-origin*inv+abs(inv)*halfDesk;
    float nearT=max(max(A.x,A.y),A.z),farT=min(min(B.x,B.y),B.z);
    if(hall&&nearT<min(hit,farT)){
      vec3 local=origin+dir*nearT;
      float across=A.x>A.z?local.z:local.x;
      float grooves=fract(across*14.8);
      room=gallery?stone:oak*(.49+.52*smoothstep(.11,.28,grooves));
      room*=.52+.46*smoothstep(-.55,.23,local.y);
      if(local.y<-.41)room=vec3(.035,.031,.022);
      if(local.y>.408)room=vec3(.351,.327,.284);
      if(local.y>.551)room=vec3(.573,.534,.45);
      room+=vec3(.89,.61,.32)*band(local.y-.396,.014,.01);
      room*=A.x>A.z?.7:1.;
      hit=nearT;
    }
    #ifdef OFFICE_ECO
    if(hall&&range<21.){
    #else
    if(hall&&range<49.){
    #endif
      room=objectAt(room,p,ray,deskZ+.04,vec2(deskX,1.089),vec2(2.27,.94),2.,hit);
      if(width>13.){
       room=objectAt(room,p,ray,3.96,vec2(-deskX*1.61,0.),vec2(2.44,1.22),1.,hit);
       #ifndef OFFICE_ECO
       room=objectAt(room,p,ray,1.97,vec2(-deskX*1.93,0.),vec2(2.16,2.23),0.,hit);
       room=objectAt(room,p,ray,4.25,vec2(deskX*2.15,0.),vec2(2.33,2.43),0.,hit);
       #endif
      }
    }
     #ifndef OFFICE_ECO
     // A shared bank of desks behind adjacent lights. Use the existing
     // foliage and workstation atlas only where their projected height is
     // visible. The painted rear wall and the front shade stay independent.
     if(!hall&&range<54.&&hit>.39){
       float run=3.064+mod(seed,4.)*.189;
       float benchDepth=.826+.122*mod(seed,3.);
       float axis=p.x+ray.x*benchDepth;
       float desk=floor(axis/run);
       float job=officeRand(vec2(desk+19.,seed));
       float y=p.y+ray.y*benchDepth;
       vec2 st=vec2(fract(axis/run),y);
       if(job>.22&&y<1.26){
         if(hit>benchDepth&&st.x>.044&&st.x<.956&&y<.263){
           room=mix(oak,vec3(.384,.312,.23),step(.222,y));
           if(y<.093)room*=.266;
         }
         room=objectAt(room,p,ray,benchDepth,vec2((desk+.5)*run,.244),vec2(2.91,1.448),2.,hit);
       }else if(job<=.22){
         room=objectAt(room,p,ray,benchDepth,vec2((desk+.5)*run,-.551),vec2(2.493,2.496),0.,hit);
       }
     }
     #endif
     return room*(warm?vec3(.98,.79,.65):vec3(.85,.887,.93));
   }
   void main(){
    #include <logdepthbuf_fragment>
    vec3 V=cameraPosition-world;
    float dist=length(V);
    V/=max(.01,dist);
    vec3 n=normalize(normalOut),along=vec3(n.z,0.,-n.x);
    float f=clamp(dot(n,V),.019,1.);
    vec2 ray=-vec2(dot(V,along),V.y)/f;
    bool addressed=dim.x<0.;
    float data=floor(dim.z+.5);
    float elevation=addressed?world.y-pane.y:floor(data/2048.)*.03125;
    float upper=addressed?1.:step(.02,elevation);
    float offset=addressed?0.:mod(data,2.)*.136;
    float finish=addressed?floor(data/1048576.):floor(mod(data,16.)*.5);
    float seed=addressed?mod(data,1024.):floor(mod(data,2048.)/16.);
    float column=addressed?mod(floor(data/1024.),1024.):0.;
    // The upper units pack the number of bays into the height channel.
    // This keeps both the shade and the glass bow inside the true mullions.
    float period=dim.y<0.?floor(-dim.y/1024.):0.;
    float height=abs(dim.y)-period*1024.;
    float bays=upper*floor(height/16.);
    vec2 span=vec2(abs(dim.x),height-16.*bays);
    vec2 p=pane+ray*offset;
    vec2 metricPixel=fwidth(pane);
    p=clamp(p,vec2(-span.x*.5,0.),vec2(span.x*.5,span.y));
    float bay=(p.x/span.x+.5)*max(bays,1.);
    float tenancy=floor((column+bay)/4.);
    vec2 suite=vec2(officeRand(vec2(tenancy,seed+dim.w)),officeRand(vec2(seed-dim.w,tenancy+47.)));
    vec3 room=insideOffice(p,ray,span,seed,finish,upper,dist,suite);
    if(period>.5)room*=.538+.371*suite.x+.078*officeRand(vec2(dim.w+7.,seed));
    float x=dot(world,along);
    vec2 glass=vec2(x,pane.y+elevation);
    vec2 bow=fract(glass/vec2(1.88,3.3))-.5;
    float unit=officeRand(vec2(column+floor(bay)+.59,seed+dim.w));
    if(upper>.5){
      vec2 st=vec2(fract(bay),p.y/span.y)-.5;
      bow=st*(1.-3.95*st.yx*st.yx)*1.86+vec2(unit,suite.x)-.5;
      float hem=span.y*clamp(.041+.81*suite.y+.547*unit,.148,1.28);
      float y=p.y+ray.y*.137;
      float aa=clamp(dist*.00168,.003,.12);
      float shade=smoothstep(-aa,aa,y-hem);
      vec3 fabric=mix(vec3(.124,.155,.176),vec3(.243,.205,.171),suite.y);
      float strip=band(fract(y/.060)-.5,.159,.13)*(1.-smoothstep(.013,.061,aa));
      if(suite.y<.41)fabric*=1.-.236*strip;
      room=mix(room*.789,fabric*(.78+.37*unit),shade*.886);
      room*=1.-.459*band(y-hem,.022,aa);
    }
    vec2 scene=glass+(ray+bow*.018)*(17.-offset);
    vec2 street=vec2(fract(-scene.x/63.),.125+scene.y/24.4);
    vec3 reflection=texture2D(architecture,vec2(street.x,.5+.5*clamp(street.y,.016,.988))).rgb;
    vec3 sky=mix(vec3(1.,1.15,1.37),vec3(.26,.48,.88),max(.0,-V.y));
    reflection=mix(reflection,sky,smoothstep(.948,1.22,street.y));
    reflection=mix(vec3(.11,.113,.116),reflection,smoothstep(-.016,.069,street.y));
    #ifdef CITY_LOCAL_GLASS
      reflection=mirrorVista(world,n,ray+bow*.013,reflection,sky,mix(.69,.886,upper));
    #endif
    bool warm=finish==2.||finish==7.;
    vec3 tint=warm?vec3(1.,.792,.651):vec3(.714,.894,.958);
    #ifdef CITY_INTERIOR
      reflection=nxOutside(reflection);
      vec2 pixel=max(vec2(.001),vec2(max(bays,1.),1.)*fwidth(pane)/span);
      if(upper>.5){
        vec2 unitCell=vec2(column+bay,addressed?dim.w:elevation*.25);
        room=nxInterior(room,vec2(fract(bay),p.y/span.y),unitCell,seed,1.,pixel,.0);
      }else room=nxDisplay(room,seed,warm?.08:.47);
    #endif
    float fresnel=.135+.115*upper+.586*pow(1.-f,3.2);
    if(upper>.5)fresnel*=.828+.221*suite.x+.11*unit;
    float rain=officeRand(vec2(floor(x*58.),seed));
    vec3 color=mix(room,reflection*tint,fresnel)+vec3(.005,.008,.011)*rain;
    vec2 edge=min(vec2(.5*span.x+p.x,p.y),vec2(.5*span.x-p.x,span.y-p.y));
    float seal=min(edge.x,edge.y);
    if(upper>.5)seal=min(seal,(.5-abs(fract(bay)-.5))*span.x/max(bays,1.)-.028);
    color*=.48+.52*smoothstep(.006,.109,seal);
    #ifndef OFFICE_ECO
    if(period>.5){
      float pitch=span.x/max(bays,1.);
      float aperture=.57*pitch-.013;
      vec2 glassAt=vec2((fract(bay)-.5)*pitch+.5*aperture,p.y);
      color=sashLight(color,glassAt,vec2(aperture,span.y),ray,metricPixel,period,seed,unit);
    }
    #endif
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
  })
  window.CityLocalGlass?.(k,m)
  k.night?.emission(m)
  m.name='Offices · vestibules and sky'
  m.userData.noShadow=true
  const geo=new T.PlaneGeometry(),M=new T.Matrix4()
  geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
function pane(x,y,z,w,h,W,H,level,seed,finish,offset=0,lo=0,bays=0,column,period=0){
   if(w<.02||h<.04)return
   // Leave custom district glazing and lobbies in their existing format.
   // A negative width marks the exact 23-bit lot, column and finish code.
   const addressed=column!==undefined
   const code=addressed?(seed&1023)+1024*(column&1023)+1048576*finish:
     (seed%128)*16+finish*2+offset+Math.round(level*32)*2048
   if(addressed){W=-W;lo+=16*(level+32)}
   for(let i=0;i<4;i++){
     // A negative height identifies divided lights. Retain the old
     // nonnegative extent for all continuous glazing and entrance rooms.
     geo.attributes.color.setXYZ(i,W,period?-(1024*period+H+16*bays):H+16*bays,code)
    geo.attributes.uv.setXY(i,x+(i%2?.5:-.5)*w,(i>1?0:h)+lo)
   }
   k.add(geo,m,M.makeScale(w,h,1).setPosition(x,y,z))
  }
  pane.architecture=m.uniforms.architecture.value
  return pane
 }
 // Mirror CityWalls recipes for the pressure plates at eye level.
 function finishOf(b){
  const s=b.seed
  if(b.type!==7)return s%5===1?2:1
  if(b.x>540&&b.x<860&&b.z>1470&&b.z<1950){
   const shell=({17834:0,17836:4,18122:3,18097:2,41681:5,18123:6})[s]
   if(shell!==undefined)return shell
  }
  return (s+3*b.variant)%8
 }
 function setup(k){
  const key=k.shared||k
  let kit=cache.get(key)
  if(!kit){kit=relief(k);cache.set(key,kit)}
  return kit
 }
 // A synchronous frontage can finish the work already done by the idle
 // painter and close landmark owners. Only a complete pane is shared.
 function officePane(k,kit,staged=false){
  if(kit.pane)return kit.pane
  function publish(){
   kit.pane=k.shared?.officeLobbyPane||rooms(k)
   if(k.shared)k.shared.officeLobbyAtlas=kit.pane.architecture
   return kit.pane
  }
  if(!k.sharedSheets)return publish()
  return k.sharedSheets('officeLobbyPane',rooms,publish,staged)
 }
 // Called inside CityShops' local frame and only on a lobby edge. Leave
 // retail display windows, irregular shop entrances and corner bays alone.
 window.CityOfficeLobby=function(k,b,tenants,door,sheet,address,store){
  const {type,w,seed:s}=b,H=Math.min(b.ground,b.h)
  if(tenants?.length||b.upperOnly||b.front!==2||w<7||H<3.11||![4,6,7].includes(type))return false
  if(k.height&&Math.abs(k.height(b.x+.22*Math.sin(b.ry),b.z+.22*Math.cos(b.ry))-b.base)>.18)return false
  const kit=setup(k),{beam,flush}=kit,pane=officePane(k,kit)
  const C=n=>new k.T.Color(n),f=finishOf(b),old=type===4,warm=f===2||f===7||old
  const metal=C(warm?0x92755a:f===4?0xbec3c3:0x717b80)
  const bright=C(warm?0xd8b58e:0xc5c9c7),dark=C(warm?0x392e27:0x21292c),stone=C(old?0xc4b39c:0x898d89)
  const deco=old&&(/deco|moderne/i.test(b.style)||b.year>=1924&&!/classical|renaissance/i.test(b.style))
  const grille=old&&/gothic|medieval/i.test(b.style)?9:8
  const column=type===6&&s%3!==0,light=type===7&&(s&1),ribbon=type===7&&!light
  const main=Math.min(w*.65,old?4.88:light?6.94:5.48),R=w*.5-.014
  const head=H-(old?.336:.224),top=Math.min(2.72,head-.146),sill=old?.37:.139
  const entry=light?2.342:2.113,crown=Math.min(head-.03,old?3.42:column?3.78:light?3.535:3.114),frame=old?.316:column?.202:.104
  const dressed=old&&H>4.03
  const beamX=(x,width,y,h,d,col,profile=2,start=.027,cap=false)=>
   beam(x-width*.5,x+width*.5,y,h,d,col,profile,true,start,cap)
  const sillX=(l,r,y,h,d,col,profile=6,start=.027,cap=false)=>
   beam(l,r,y,h,d,col,profile,false,start,cap)
  // A single waiting room extends continuously across mullions. Glazed
  // door leaves stand 136 mm proud of the fixed flanking panels.
  const lite=(l,r,lo,hi,lift=0)=>{
   pane((l+r)*.5,(lo+hi)*.5,.067+lift*.136,r-l,hi-lo,w,head,0,s,f,lift,lo)
  }
  const width=R-main*.5,n=Math.max(1,Math.min(12,Math.round(width/(old?2.88:1.93))))
  const div=width/n
  const stone2=old?C(window.CityPalette[b.variant]).lerp(stone,.66):metal
  for(let side of [-1,1]){
   const L=side<0?-R:main*.5,X=side<0?-main*.5:R
   const rail=dressed&&store?.(side,main*.5+.493,R-frame*1.084,crown,head)
   if(rail){
     // The lobby stays in the centre, with short leased units at either
     // side and a glazed clerestory above each independent storefront.
     beamX(side*(R-frame*.53),frame,-.413,head,.208,stone,0)
     sillX(L,X,rail-.046,rail+.081,.266,stone2,3,.136,true)
     if(head-rail>.239){
       lite(L,X,rail+.054,head)
       sillX(L,X,head-.086,head,.149,dark,6)
       for(let j=1;j<n;j++){
         const u=L+j*div
         beamX(u,.143,rail+.008,head,.18,metal,2)
         if(head-rail>.634)beamX(u,.097,rail+.053,head-.081,.216,bright,1,.154)
       }
       if(head-rail>.955)for(let j=0;j<n;j++){
         const u=L+(j+.5)*div
         beamX(u,.067,rail+.043,head-.083,.142,dark,2)
         for(let s of [-1,1]){
           const q=u+s*div*.249
           if(!k.eco)beamX(q,.037,rail+.048,head-.076,.126,metal,2)
         }
       }
     }else sillX(L,X,rail+.054,head,.156,metal,6)
   }else{
     lite(L,X,sill,head)
     // Sample the sidewalk at both ends so a long downhill facade still
     // lands on the street. Keep the sill, canopy and transom horizontal.
     const offset=side*R
     const grade=k.height?k.height(b.x+offset*Math.cos(b.ry),b.z-offset*Math.sin(b.ry))-b.base:0
     const foot=Math.max(-1.84,Math.min(-.049,grade-.09))
     sillX(L,X,foot,sill,.172,old?stone:dark,old?0:2)
     sillX(L,X,sill-.023,sill+.036,.213,bright,6,.142)
     sillX(L,X,crown-.046,crown+.018,.111,dark,2)
     sillX(L,X,head-.079,head,.136,dark,6)
     beamX(side*(R-frame*.53),frame,foot,head,.208,old?stone:metal,old?0:2)
     for(let j=1;j<n;j++){
      const x=L+j*div
      beamX(x,frame+.041,sill,head,.089,dark,7)
      beamX(x,frame,sill,head,.153,old?stone:metal,old?0:2,.082)
      if(dressed&&div>1.377){
       const pier=Math.min(.647,.197*div)
       beamX(x,pier,foot,head,.181,stone2,0,.146)
       beamX(x,pier*.75,.42,head-.195,.205,stone,1,.173)
       sillX(x-pier*.5-.047,x+pier*.5+.047,.06,.449,.249,stone2,3,.168)
       sillX(x-pier*.5-.059,x+pier*.5+.059,head-.308,head-.046,.256,stone2,3,.164)
      }else if(column&&j%3===1){
       beamX(x,.403,foot,head,.233,stone,0,.148)
       beamX(x,.382,foot,.39,.246,dark,2,.227)
      }else if(!k.eco&&n<9)beamX(x,.044,sill+.02,head-.01,.182,bright,2,.147)
     }
     if(dressed){
      if(head-crown>.827){
       sillX(L,X,head-.589,head-.117,.084,metal,deco?4:0)
       sillX(L,X,head-.62,head-.577,.117,bright,2,.079)
      }
      if(div>.9)for(let j=0;j<n;j++){
        const x=L+(j+.5)*div
        beamX(x,.074,sill,crown,.118,dark,2)
       if(!k.eco&&div>2.5)for(let q of [-1,1])beamX(x+q*div*.204,.044,sill,crown,.098,metal,2)
      }
     }else if(ribbon&&head-crown>.511){
      sillX(L,X,crown+.07,crown+.318,.088,dark,5)
      sillX(L,X,crown+.321,crown+.366,.129,metal,6)
     }else if(type===6&&head-crown>.802){
      sillX(L,X,head-.393,head-.091,.091,metal,4)
     }
   }
   lite(side<0?-main*.5:entry*.5,side<0?-entry*.5:main*.5,.094,head)
   beamX(side*main*.5,old?.45:.158,-.06,head,.231,old?stone:metal,old?1:2)
   beamX(side*main*.5,.069,.025,head-.073,.256,bright,2,.208)
   if(dressed){
    const p=side*(main*.5+.144)
    beamX(p,.668,.058,head,.252,stone2,0,.197,true)
    beamX(p,.503,.301,head-.253,.26,stone,1,.232,true)
    beamX(p,.712,head-.356,head-.062,.305,stone,3,.247,true)
    beamX(p,.726,-.017,.403,.321,stone2,3,.201,true)
    beamX(p,.196,1.497,2.464,.298,dark,2,.241,true)
    beamX(p,.118,1.567,2.394,.314,C(0xffedc2),2,.293,true)
    for(let y of [1.578,1.959,2.351])beamX(p,.213,y,y+.044,.32,metal,2,.297,true)
   }else if(light){
    beamX(side*main*.5,.383,.17,head-.067,.212,dark,5)
    beamX(side*main*.5,.041,.017,head,.287,bright,6,.236,true)
   }else if(type===6){
    const mainPost=side*main*.5
    beamX(mainPost,.376,-.02,head,.224,metal,4,.082)
    beamX(mainPost,.254,.14,2.221,.274,dark,2,.192,true)
    beamX(mainPost,.19,1.754,2.186,.29,bright,5,.257)
   }
   beamX(side*entry*.5,.124,-.019,head,.249,dark,2)
   beamX(side*entry*.5,.071,.017,head-.043,.266,bright,2,.232)
   // The handles and the brushed foot plates stay inside a 34 cm
   // setback from the existing collision line.
   beamX(side*.117,.087,.709,1.645,.232,dark,6,.206,true)
   beamX(side*.117,.033,.668,1.697,.317,bright,2,.28,true)
   for(let y of [.755,1.588])beamX(side*.117,.038,y,y+.036,.289,metal,6,.222,true)
   sheet(side*.117,1.85,.212,.166,.056,64)
  }
  lite(-entry*.5,entry*.5,.018,top,1)
  lite(-entry*.5,entry*.5,top,head)
  beamX(0,.056,.031,top,.238,metal)
  sillX(-main*.5,main*.5,top-.036,top+.084,.229,metal,2)
  sillX(-main*.5,main*.5,-.053,.133,.197,dark,6)
  sillX(-entry*.5,entry*.5,.02,.205,.24,metal,2)
  sillX(-entry*.53,entry*.53,-.032,.028,.323,bright,6)
  sillX(-R,R,head,H-.014,.182,old?stone:metal,old?3:2)
  sillX(-R,R,head-.035,head+.038,.217,dark,6,.158)
  // The canopy sits above the pedestrian envelope, with narrow
  // highlight, hanging stays, seam strips and recessed downlights.
  // Tight Chelsea return. Keep the metal edge, stays and light strips
  // behind the tree well on this low-clearance lobby approach.
  const reach=+b.id===1088185?.917:dressed&&!deco?.613:column?2.11:light?1.935:ribbon?1.571:old?1.11:1.42
  const E=Math.min(R-.046,main*.5+(column?.83:light?.619:dressed?.574:.218))
  const canopy=column?stone:dressed&&!deco?stone2:metal
  const depth=old?.184:light?.096:.137
  sillX(-E,E,crown-.091,crown+.052,reach,canopy,6,.039,true)
  sillX(-E,E,crown-depth,crown+.093,reach+.081,dark,2,reach-.02,true)
  sillX(-E,E,crown+.075,crown+.126,reach+.09,bright,6,reach-.015)
  address(0,crown+(light?-.006:-.031),reach+.093,light?.151:old?.19:.17)
  if(dressed&&head-crown>.634){
   const Y=head-.081,dy=Y-crown-.124
   sillX(-E+.17,E-.17,crown+.12,Y,.121,stone2,0)
   sillX(-E+.17,E-.17,Y-.123,Y+.011,.298,stone,3,.109,true)
   for(let i=-2;i<=2;i++){
     const pitch=(2*E-.62)/5
      sillX(i*pitch-pitch*.469,i*pitch+pitch*.469,crown+.147,crown+.123+dy-.131,.163,deco?metal:stone,grille,.114,true)
   }
   if(!deco){
     sillX(-E,E,crown+.127,crown+.254,.517,stone,3,.209,true)
     sillX(-E+.042,E-.042,crown+.255,crown+.292,.443,stone2,6,.261)
   }
  }
  for(let side of [-1,1]){
   if(H-crown>.36&&(!dressed||deco))k.rod(side*(E-.205),crown,reach-.151,side*(E-.205),Math.min(H-.076,crown+.91),.18,.022,bright.getHex(),5)
   if(!k.eco){
    k.box(side*E*.52,crown-.094,reach*.54,.021,.021,reach*.91,dark.getHex())
    k.box(side*E*.53,crown-.113,reach*.67,.82,.035,.121,0xffedcd)
   }
  }
  if(!old&&H>4.08){
    for(let i=-2;i<=2;i++)k.box(E*.366*i,crown-.113,reach*.48,.061,.054,reach*.856,metal.getHex())
    if(light)for(let i=-1;i<=1;i++)k.box(E*.603*i,crown-.141,reach*.757,.843,.024,.067,0xfff4db)
    if(type===6){
      // Postwar lobby: continuous bronze transom with a wider return,
      // distinct from the stayed glass canopies of newer curtain walls.
      const R2=Math.min(R-.062,E+.761)
      sillX(-R2,R2,crown+.093,crown+.305,reach*.891,metal,4,.046,true)
      sillX(-R2-.013,R2+.013,crown+.291,crown+.352,reach*.923,bright,6,.087,true)
      for(let side of [-1,1]){
        const x=side*(main*.5-.422)
        beamX(x,.166,top+.074,head,.21,metal,6,.064)
        beamX(x,.061,top+.083,head-.056,.228,bright,2,.203)
      }
    }else if(light&&head>crown+.832){
      const height=Math.min(head-.12,crown+1.21)
      for(let i=-3;i<=3;i++)beamX(i*E*.188,.06,crown+.125,height,.271,bright,2,.06)
      sillX(-E,E,height-.025,height+.027,.277,metal,6,.143)
    }
  }
  flush()
  return true
 }
 // Which early storeys can receive the full workroom shader without
 // moving the surveyed sill, lintel or a listed arched opening? The
 // regular wall shader continues behind every pane and on upper rows.
 function openings(k,b){
   if(b.type!==4||b.front!==2||b.floors<2||k.eco||b.w<1.948||
      +b.id===1015862||/gothic|medieval/i.test(b.style)||
      window.CityStyle?.verified?.(b.id,b.w,b.front,b.ry))return 0
   const count=window.CityBays(b.type,b.w,b.seed,b.front)
   const rows=b.floors-1,F=(b.h-b.ground)/rows
   if(count>42||count<1||b.w/count<1.57||F<2.485||F>8.66)return 0
   let height=b.ground
   if(b.upperOnly){
     if(typeof k.height!=='function')return 0
     height+=b.base-k.height(b.x,b.z)
   }
   const stack=Math.floor((18.5-height)/F+.159)
   return Math.max(0,Math.min(2,rows,stack))
 }
 window.CityOffices=function(k,b){
   const {type,w,h,ground:g,seed:s,variant:v}=b
   // The retail screens at 7–9 and 15 East 57th continue up through
   // the first trade rooms. Begin the ordinary office finish above them.
   const fashion=window.CityShops?.fashion?.(b,k)
   if(fashion){
     const take=fashion===2?4:1,y=g+take*(h-g)/(b.floors-1)
     k.group(0,y,0,0,()=>window.CityOffices(k,{...b,ground:0,h:h-y,
        floors:b.floors-take,storey:(b.storey||0)+take,upperOnly:true}))
     return
   }
   // Certain buildings used as offices have known hotel or factory
   // elevations. Keep their masonry profiles and sash in the loft batch.
   if(type===4&&window.CityStyle?.verified?.(b.id,w,b.front,b.ry)&&window.CityUpper)
     return window.CityUpper(k,{...b,type:3})
   if(!(type===4||type===6||type===7)||b.front===0||w<1.09||b.floors<2||h-g<1.6)return
   const kit=setup(k)
   const {beam,used,flush}=kit
   const old=type===4,glass=type===7,strip=type===6&&s%3===0
   const masonry=old||!strip&&!glass,gothic=old&&/gothic|medieval/i.test(b.style)
   const heritage=old&&window.CityStyle?.lookup?.(b.id)
   const mill=old&&(heritage?.kind===5||/industrial|round arch|warehouse|factory/i.test(b.style))
   const classical=old&&!mill&&!gothic&&(/italianate|beaux|revival|renaissance|classical/i.test(b.style)||
      b.year>0&&b.year<=1914&&s%5!==2)
   const deco=old&&!gothic&&(/deco|moderne/i.test(b.style)||b.year>=1924&&!/classical|renaissance|beaux/i.test(b.style)||!b.year&&s%3===1)
   const lever=+b.id===1035732,seagram=+b.id===1036465,empire=+b.id===1015862
   const finish=finishOf(b)
   const bronze=!lever&&!empire&&(seagram||/bronze/i.test(b.mat)||finish===2||finish===7)
   const rows=b.floors-1,F=(h-g)/rows,R=w*.5-.009
   const N=window.CityBays(type,w,s,b.front),B=w/N
   const fraction=old?.57:glass?.94:strip?.956:.78
   const jamb=B*(1-fraction),opening=B*fraction
   const sill=F*(old?.19:glass?.075:.23),head=F*(old?.83:glass?.925:.84)
   const C=val=>new k.T.Color(val),body=C(window.CityPalette[v])
   const lime=C([0xe2d6c4,0xcac3b7,0xd5ccbb,0xe1dbc9,0xbdb4a4][s%5])
   const ashlar=body.clone().lerp(lime,empire?.88:v<16?.12:.23)
   const trim=lime.clone().lerp(body,v<16?.21:.4)
   const alloy=bronze?C(0x836a52):lever||empire?C(0xbac2c1):C([0xb3b9b7,0x869191,0x656e72,0xd6d8d5,0x4e575b,0x9c9e97][(s>>2)%6])
   const dark=C(bronze?0x41332b:old?0x434746:0x364246)
   const satin=alloy.clone().lerp(C(0xe4e3db),bronze?.08:.24)
   const panel=deco?C([0x6a706f,0x6c5b50,0x717b7e,0x545955][s%4]):ashlar
   const facing=old?10+s%103%16+(v<16?0:16):0
   const stone=heritage&&CityStyle.trim?.(b.id,heritage,v)
   const detail=stone?C(stone):heritage?.terra?C(0xc4a277):mill?ashlar:trim
   const iron=C([0x454847,0x584b41,0x3b4344,0x60544a][s%4])
   const plate=old&&(mill||!classical&&!deco&&!gothic&&s%3===1)
   const closeRows=old?openings(k,b):0
   const period=mill||plate?2:deco?3:classical?1:4
   function lightBank(bot,top,j,profile=0){
     kit.reserve(N)
     const pane=officePane(k,kit),keyed=b.column!==undefined
     for(let i=0;i<N;i++){
       const x=-w*.5+B*(i+.5)
       pane(x,(bot+top)*.5,.022,opening-.013,top-bot,w,top-bot,keyed?(b.storey||0)+j:bot,
           keyed?s:s+7*j,finish,0,0,N,b.column,profile)
     }
   }
   // The end jambs cover the ends of thin reveals. Only deep bands need
   // visible end faces, and the plinth/crown already close full-height piers.
   // At concave returns, transverse ledges meet in the same inside
   // corner. Offset the return by a bedding joint to separate soffits.
   const bed=Math.abs(Math.cos(b.ry||0))>.707?.003:0
   const slab=(y,Y,z,col,pattern,l=0)=>beam(-R,R,y+bed,Y+bed,z,col,pattern,false,l,z>.186&&Y-y>.066)
   const pier=(X,W,z,col,pattern,l=0,y=g,Y=h,cap=true)=>{
     // Set the clipped ends of the jamb and its pressure plate inside the
     // belt return in two small steps. A common cut at R left the jamb,
     // fin and projecting lintel sharing the same vertical side plane.
     const edge=R-(l>0?.012:.005)
     beam(Math.max(-edge,X-W/2),Math.min(edge,X+W/2),y,Y,z,col,pattern,true,l,cap&&y>g+.015&&Y<h-.015)
   }
   k.front(b,()=>{
     if(b.upperOnly){
       // CityGeometry can feed several roof plates above a single-storey
       // podium. Keep their rhythm continuous and never cap a joined edge.
       const material=masonry?trim:alloy
       const span=Math.min(N,32),stride=Math.ceil(N/span)
       const depth=old?.155:glass?.096:.113
       for(let j=0;j<=N;j+=stride){
         const x=-w/2+j*B,t=old?Math.min(.38,jamb*.64):Math.min(.137,jamb*.72)
         pier(x,t,depth,material,masonry?0:2,0,0,h,j===0||j===N)
       }
       if(!b.skipCrown){
         slab(h-.214,h+.016,depth+.147,material,masonry?3:6)
         if(old)slab(h+.018,h+.079,.403,dark,6)
       }
       for(let j=0;j<rows&&used()<218;j++){
         const floor=j*F
         if(j<closeRows&&used()+N+16<limit)lightBank(floor+sill,floor+head,j,period)
         slab(floor+sill*.674,floor+sill*.957,depth+.027,material,masonry?3:6)
         if(old)slab(floor+head,floor+head+.109,.107,deco?panel:material,deco?4:3)
       }
       flush()
       return
     }
     // Belt over the store and a projecting parapet cap. Keep the lip
     // inside the sill line even on squat mezzanines.
     if(old){
       slab(g,g+sill*.35,.312,trim,3)
       slab(g+sill*.35,g+sill*.70,.235,ashlar,0)
       slab(g+sill*.70,g+sill*.88,.355,trim,3)
       if(!b.skipCrown){
         const crown=h-(F-head)*.80
         const pressed=classical&&(heritage?.cornice||s%3===1)?iron:detail
         slab(crown,h+.02,.263,pressed,3)
         slab(h-.13,h+.085,deco?.32:.456,pressed,3,.259)
         slab(h+.085,h+.14,deco?.34:.48,dark,6)
         if(!deco&&N<27&&rows>2){
           const brackets=Math.min(32,N*2)
           for(let j=0;j<brackets;j++){
             const x=(j+.5)*w/brackets-w*.5
             pier(x,.138,.379,pressed,3,.234,crown+.026,h-.132)
           }
         }
       }
     }else{
       slab(g,g+sill*.58,.245,masonry?trim:alloy,masonry?3:6)
       slab(g+sill*.58,g+sill*.71,.26,dark,6)
       if(!b.skipCrown){
         slab(h-.123,h+.067,.235,alloy,6)
         slab(h+.067,h+.096,.243,dark,6)
       }
     }
     const cadence=lever?5:seagram?1:old?2+s%3:glass?(finish===4?5:finish===3?6:3+s%3):3+(s>>3)%4
     const deep=old?(deco?.172:.15):masonry?.125:glass?.096:.072
     const face=old?.102:masonry?.084:.044
     const wide=N>63
     // Full-height frames, punctuated by larger verticals. The doubled
     // edge at either end is clipped to the current GIS edge.
     for(let i=0;i<=N&&used()<limit-5;i++){
       const x=-w*.5+B*i,end=i===0||i===N
       const primary=end||(glass?i:Math.min(i,N-i))%cadence===0
       const width=masonry?jamb-.024:Math.min(.14,Math.max(.062,jamb))
       pier(x,width,deep,masonry?ashlar:primary?alloy:dark,masonry?facing:2,0,g,h,end)
       if(primary||!masonry&&!wide){
         if(old){
           pier(x,width*(deco?.65:.74),deep+.065,detail,deco||gothic||classical?1:mill?facing:0,deep-.004,g+sill*.44,h-.22)
         }else if(masonry){
           if(primary)pier(x,width*.45,deep+.031,s%2?trim:alloy,s%2?0:2,deep-.005)
         }else{
           // Finned aluminium or bronze curtain wall with a narrow raised cap.
           const fin=seagram?.201:primary?(s%3===1?.196:.158):.119
           pier(x,width*.66,fin,primary?satin:alloy,2,deep-.004,g,h-.02,primary)
         }
       }
       if(masonry&&!wide){
         for(const side of [-1,1]){
           pier(x+side*jamb*.5,.058,.064,deco?alloy:dark,2,0,g,h,false)
         }
       }
       if(old&&primary&&!end&&N<25&&F>2.32){
         const shoulder=Math.min(jamb,.914)
         pier(x,shoulder,.283,trim,3,.21,g+.015,g+sill*.72)
         const Y=g+(rows>2?F+head:head)
         pier(x,shoulder*.864,.254,deco?alloy:trim,deco?8:3,.207,Y-.489,Y)
         if(deco||gothic)pier(x,shoulder*.483,.246,ashlar,1,.197,g+sill*.92,Y-.493)
         if(classical&&!k.eco&&Y<h-.71&&used()<limit*.515){
           pier(x,shoulder*1.076,.324,detail,3,.207,Y-.12,Y+.029)
           pier(x,shoulder*.686,.259,detail,1,.209,g+sill*.68,Y-.487)
         }
       }
     }
     // The glazed panels carry their own reflected environment and interiors
     // from CityWalls. Project narrow bands at the same panel boundaries.
     for(let j=0;j<rows&&used()<limit-16;j++){
       const floor=g+j*F,bot=floor+sill,top=floor+head
       // Extra glazing is inside the physical stops. Keep all upper
       // plate boundaries, arched openings and setback levels untouched.
       if(j<closeRows&&used()+N+16<limit){
         lightBank(bot,top,j,period)
       }else if(!old&&g>0&&N<=42&&j<(k.eco?1:2)&&top-bot>1.45&&top-bot<15.99&&used()+N+16<limit){
         lightBank(bot,top,j)
         slab(bot+.015,bot+.043,.059,dark,2)
         slab(top-.041,top-.013,.061,dark,2)
       }
       if(masonry){
         const vent=!old&&j===1&&s%4===0
         const cladding=vent?alloy:panel
         // The deep base course already seals this spandrel from below.
         const start=j?floor+head-F:g+Math.min(.014,sill*.24)
         slab(start,bot,face,plate&&j?iron:cladding,vent?5:deco||plate&&j?4:facing)
         slab(bot-Math.min(.125,sill*.25),bot+.012,deep+.024,old?trim:alloy,old?3:6,face-.006)
         slab(top-.015,top+.068,face+.028,deco?alloy:old?trim:dark,6)
         if(j===rows-1)slab(top+.068,h,face,panel,deco?4:0)
         if(!old&&j>0&&!vent)slab(floor-.025,floor+.023,face+.009,dark,6,face-.002)
       }else{
         slab(bot-.04,bot+.011,face+.019,alloy,6)
         slab(top-.01,top+.042,face+.013,dark,6)
         if(glass){
           const rail=floor+F*.279
           slab(rail-.034,rail+.022,face+.017,s%2?dark:alloy,6)
           if(!seagram&&finish===4&&j%3===0){
             slab(bot-.041,bot+.031,.198,satin,6,.051)
             slab(bot-.062,bot-.041,.157,dark,6,.041)
           }
         }else{
           slab(floor+.11,bot-.087,face,s%4===2?alloy:dark,s%4===2?5:4)
         }
         if(j&&s%3!==1)slab(floor-.027,floor+.025,face+.032,alloy,6)
       }
     }
     if(masonry){
       // Lower-storey relief: individual crowns, alternating panels and
       // window heads. Add a stone course above the banking hall.
       if(old&&rows>=3){
         const y=g+F+head
         slab(y+.135,y+.31,.28,trim,3)
         if(!deco)slab(y+.335,y+.39,.31,dark,6)
       }
       const tiers=Math.min(rows,Math.floor((limit-used())/(N*(deco||gothic?15:10))),old?4:2)
       for(let j=0;j<tiers;j++){
         const floor=g+j*F,top=floor+head
         for(let i=0;i<N;i++){
           const x=-w*.5+B*(i+.5)
           if(old){
             const span=opening*(deco?.99:classical?1.173:1.078)
             beam(x-span/2,x+span/2,top,top+.123,.196,plate?iron:detail,deco?4:3,false,face,true)
             if(classical&&j!==1&&j!==rows-1&&F>2.55){
               const L=x-span*.5,H=x+span*.5
               beam(L-.046,H+.046,top+.123,top+.213,.269,detail,3,false,.077,true)
               if(j===0&&!k.eco&&used()+N*12<limit){
                 for(let edge of [L+.044,H-.044])pier(edge,.107,.215,detail,1,deep-.003,top-.208,top+.126)
               }
               continue
             }
             if(plate&&!deco){
               const y=floor+sill
               beam(x-opening*.497,x+opening*.497,y+.727*(top-y),y+.727*(top-y)+.063,.059,iron,6,false,.006,false)
               beam(x-.048,x+.048,y,top,.072,iron,2,true,.004,false)
               continue
             }
             if((deco||gothic)&&j&&j!==2){
               const margin=span*.44
               beam(x-margin,x+margin,floor+head-F+.18,floor+sill-.17,.131,gothic?trim:alloy,gothic?9:8,false,face,true)
             }
             if(deco||j===0){
               const size=Math.min(.29,span*.25)
               beam(x-size/2,x+size/2,top-.02,top+.225,.234,trim,deco?1:0,true,face,true)
             }else{
               beam(x-span*.47,x+span*.47,floor+sill-.167,floor+sill+.028,.24,trim,3,false,face,true)
             }
           }else if(j===0||s%4!==0){
             const x1=x-opening*.45,x2=x+opening*.45
             beam(x1,x2,floor+sill*.17,floor+sill*.73,.109,alloy,5,false,face,true)
             beam(x1-.02,x2+.02,floor+sill*.73,floor+sill*.76,.131,alloy,6,false,face,true)
           }
         }
       }
     }
     // Preserve the regular office grid above the street. Finish its
     // first two stories with the remaining face budget, never a second
     // batch. Keep dedicated landmark rhythms and the long rear walls.
     if(old&&!k.eco&&b.front===2&&g>0&&F>2.71&&B>1.22&&N<=36&&rows>1&&
        !empire&&!heritage?.altered&&used()+N<limit){
       const ceiling=Math.min(limit,used()+Math.min(132,N*14))
       const lip=g+sill*.35,wall=g+head
       const next=g+F+sill,span=next-wall
       const origin=-w*.5+B*.5
       const stonework=classical||gothic
       const cast=mill||plate
       const tile=deco?-4:cast?-5:stonework&&s%2?-1:-2
       const field=deco?alloy:cast?iron:stonework?detail:trim
       const shadow=deco||cast?dark:ashlar.clone().multiplyScalar(.652)
       const base=sill*.35
       // Deeply inset carving between the two continuous drip courses.
       for(let i=0;i<N;i++){
         const x=origin+B*i,d=opening*.481
         kit.plaque(x-d,x+d,lip+.017,lip+base-.017,.253,field,tile)
       }
       // The primary piers carry the crown. Position shallow recessed
       // panels between them. A continuous rail closes the top joint.
       const broad=opening*.454
       const sillTop=next-.17,cap=wall+.244
       const rise=Math.min(.387,span*.286)
       if(used()+N*6<=ceiling&&sillTop-cap>.297){
         for(let i=0;i<N;i++){
           const x=origin+B*i,L=x-broad,H=x+broad
           const face=deco||cast?.216:.211
           const valance=classical?-.1:0
           beam(L,H,cap,sillTop+valance,face,shadow,cast?4:0,false,.099,true)
           // Radiating palmettes sit over the arch bays, stamped grilles
           // over loft windows. Keep the inserts behind the masonry lips.
           const motif=cast?-5:deco?-4:classical?s%2?-3:-1:gothic?9:-6
           const margin=cast?.03:.064
           kit.plaque(L+margin,H-margin,cap+.042,sillTop+valance-.054,face+.022,field,motif)
         }
       }
       const half=Math.floor(N/2)
       if(classical&&span>1.04&&N>2){
         // Mirror the selection. Never truncate the second half of a pair.
         const count=N<6?0:Math.max(1,Math.floor(N*.24))
         const center=half-(N%2?0:1),other=N-1-center
         const heads=N%2?[center]:[center,other]
         if(count&&count<center)heads.push(count,N-1-count)
         if(used()+heads.length*19<=ceiling)for(const i of heads){
           const x=origin+B*i
           kit.archivolt(x,wall+.224,broad,rise,.327,detail)
           const h=wall+.224+rise
           beam(x-.078,x+.078,h-.063,h+.131,.379,trim,1,true,.207,true)
         }
       }else if(used()+N*3<=ceiling){
         for(let i=0;i<N;i++){
           const x=origin+B*i
           beam(x-broad,x+broad,sillTop-.043,sillTop-.006,.257,field,6,false,.197,false)
         }
       }
       // Relief is concentrated at the column heads with an open apron
       // underneath, matching the projected edge of the spandrel band.
       const step=deco||cast?cadence:2
       const supports=Math.floor((N-1)/step)
       if(F>3.1&&supports&&used()+supports*5<=ceiling){
         for(let i=step;i<N;i+=step){
           const x=-w*.5+B*i
           const extent=Math.min(jamb*.359,.312)
           beam(x-extent,x+extent,cap-.35,cap+.066,.319,detail,stonework?-3:deco?-4:-6,false,.153,true)
         }
       }
     }
     flush()
   })
 }
 window.CityOffices.openings=openings
 window.CityOffices.podium=true
 // Only phased districts request this. Publish the shared pane after
 // the last stripe so rapid relocation never exposes an incomplete map.
 window.CityOfficeLobby.prepare=k=>{
   if(!k.phases||cache.get(k.shared||k)?.pane)return
   k.phases(function officeProfiles(){
     const kit=setup(k)
     if(kit.pane)return
     officePane(k,kit,!!k.isStaging?.())
   })
 }
 // Custom towers that also rely on the local roof mirror share this kit.
 window.CityOfficePane=k=>{
   const kit=setup(k)
   return officePane(k,kit)
 }
})()
