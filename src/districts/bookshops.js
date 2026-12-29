'use strict'
// Union Square's bookshops. Century Building at 33 E 17th Street,
// BIN 1016130. Public building survey supplies the L-shaped plate.
// See research/bookshops.md for the façade and interior evidence.
;(()=>{
const L=typeof window==='undefined'?{}:(window.Landmarks||={}),S=[-1,1]
const {PI:pi,abs,min,max,round,floor,ceil,sqrt,sin,cos,atan2,hypot}=Math
const half=pi/2,tau=2*pi
const phase=(k,...tasks)=>{if(k.phases)k.phases(...tasks);else for(let f of tasks)f()}
const clamp=(a,b,t)=>min(b,max(a,t)),step=(a,b,t)=>{const s=clamp(0,1,(t-a)/(b-a));return s*s*(3-2*s)}
const stone=0xbab0a1,pale=0xd6cab8,cream=0xf6eedb,linen=0xeee0c0,wood=0x86502e,oak=0xb98651,walnut=0x492c21,
   red=0xa14432,brick=0x96452d,marl=0x853e2e,salmon=0xb96046,copper=0x567066,iron=0x383435,black=0x191a1a,
   steel=0x919496,slate=0x3e4647,ink=0x202527,blue=0x344765,green=0x133b31,teal=0x29504b,brass=0xc49e60,
   paper=0xfff7e8,brilliant=0xffebc6,pearl=0xe3d1b3,grey=0x9b9288,plum=0x78434b,carpet=0x796d50,
   navy=0x26374b,charcoal=0x222322,white=0xf5f2e8,brown=0x3b2721,ochre=0x9a5a33
const WHITE=0,WOOD=1,STEEL=2,GOLD=3,STOCK=4,COVER=5,PAGES=6,SIGN=7,LAMP=8,SHADE=9,GLASS=10,CLOTH=11,
      LEAF=12,CAKE=13,UP=14,DOWN=15,DOOR=16,GRILLE=17,FLEX=18,PORCELAIN=19,MURAL=20,GRAIN=21
const contents=new WeakMap(),stacks=new WeakMap(),rooms=new WeakMap()
const BN=1016130
const carpetY=.071,stand=1.655
const decks=[0,6.486,11.207,16.322,21.121]
const liftX=[6.097,8.172],lane=1.212,side=.249,comb=1.123,entry=-8.71,run=14.281,exit=entry-run
const laneCentre=(liftX[0]+liftX[1])*.5,gap=2.082,rate=.817
const stairY=(j,d)=>decks[j]+(decks[j+1]-decks[j])*clamp(0,1,(d-comb)/(run-comb*2))
const floorAt=feet=>feet<=3.692?0:feet<8.913?1:feet<13.731?2:3
const centered=(v,x,r)=>abs(v-x)<=r
const sections=['New & noteworthy','Fiction & café','Young readers','Events & the arts']
const doors=[-1.773,0,1.773]
const lists=decks.slice(0,4).map(()=>({boxes:[],columns:[],cases:[],display:[],tables:[],chairs:[],attendants:[]}))
function solid(j,x,z,w,d,angle=0){
   if(abs(sin(angle))>.71)[w,d]=[d,w]
   lists[j].boxes.push([x,z,w*.5+.057,d*.5+.057])
}
function post(j,x,z,r){lists[j].columns.push([x,z,r*r])}
function stack(j,x,z,n,yaw=0,double=false,h=2.054,kind=0){
   const w=1.147*n,d=double?.671:.364
   const q={x,z,w,d,n,yaw,double,h,kind,id:lists[j].cases.length}
   lists[j].cases.push(q)
   solid(j,x,z,w,d,yaw)
}
function display(j,x,z,w=2.72,d=1.179,yaw=0,style=0){
   lists[j].display.push({x,z,w,d,yaw,style,id:lists[j].display.length})
   solid(j,x,z,w,d,yaw)
}
function chair(j,x,z,yaw,small=false){
   lists[j].chairs.push({x,z,yaw,small});post(j,x,z,small?.243:.266)
}
function cafe(j,x,z,small=false){
   lists[j].tables.push({x,z,small,id:lists[j].tables.length})
   post(j,x,z,small?.444:.513)
   for(let s of S)chair(j,x+s*(small?.611:.722),z,-half*s,small)
}
const floorPosts=[-4.587,-11.274,-17.973,-24.683,-31.376,-38.074,-44.789,-51.448]
for(let j=0;j<4;j++){
   const q=lists[j]
   for(let z of floorPosts)for(let x of [-3.419,3.419,11.216,18.561]){
      if(x>10&&z> -34)continue
      if(j===3&&abs(x)<4&&z< -35)continue
      post(j,x,z,.268)
   }
   for(let z of [-11.687,-19.493,-27.291,-35.047,-42.807,-50.587]){
      if(j===1&&(z===-11.687||z===-19.493))continue
      stack(j,-10.212,z,6,half,false,2.743)
   }
   for(let z of [-27.867,-31.695])stack(j,10.184,z,3,-half,false,2.486)
   for(let z of [-37.378,-44.532,-51.623])stack(j,25.064,z,6,-half,false,2.417)
   for(let u of [-6.527,1.454,9.458,17.387,22.091]){
      if(j===3&&abs(u-1.454)<8)continue
      if(u===22.091)continue
      stack(j,u,-56.112,6,0,false,2.446,j)
   }
   if(j===0){
      solid(j,-8.746,-3.186,3.714,6.037)
      for(let x of [-2.729,-.887,.887,2.729])solid(j,x,-1.884,.137,.524)
      for(let x of [-5.151,6.716])solid(j,x,-.773,x<0?2.651:6.107,.999)
      for(let i=0;i<7;i++)display(j,-.546,-5.741-i*3.92,2.631,1.423,0,i%3)
      display(j,6.821,-4.414,2.506,1.163,0,2)
      display(j,-5.287,-8.735,2.019,1.101)
      solid(j,-6.677,-16.259,1.077,10.861)
      for(let z of [-24.182,-29.469])stack(j,-6.449,z,3,half,true,1.689)
      for(let z of [-27.091,-31.487])display(j,6.928,z,2.784,1.249)
   }else if(j===1){
      for(let x of [-8.189,-5.596,-1.963,1.594,5.591,8.283])for(let z of [-1.875,-5.067])cafe(j,x,z)
      for(let x of [-8.187,-5.596,-1.963])cafe(j,x,-7.937)
      solid(j,-6.953,-15.171,1.244,9.861)
      solid(j,-9.731,-15.129,1.493,10.222)
      for(let z of [-12.434,-16.577,-20.518])display(j,-.954,z,2.643,1.213,0,1)
      for(let x of [-7.256,-4.969,-1.392,1.029,5.576,8.113])for(let z of [-25.768,-31.329])stack(j,x,z,3,half,true,1.881)
   }else if(j===2){
      for(let x of [-8.089,-5.472,5.701,8.381])cafe(j,x,-2.149,true)
      for(let x of [-7.868,-5.261])for(let z of [-8.017,-14.204,-20.524,-26.722,-31.797])stack(j,x,z,3,half,true,x< -7?1.652:1.417,2)
      for(let i=0;i<7;i++)display(j,.169,-5.79-i*4.176,2.691,1.321,0,i%2+1)
      for(let x of [5.86,8.523])stack(j,x,-28.116,4,half,true,1.581,2)
   }else{
      for(let x of [-7.563,-5.066])for(let z of [-6.913,-13.408,-19.964,-26.831,-31.759])stack(j,x,z,3,half,true,1.89,3)
      for(let z of [-7.268,-12.294,-17.74,-23.101,-28.916])display(j,-.447,z,2.412,1.277,0,2)
      display(j,7.177,-27.331,2.486,1.397)
      solid(j,0,-53.327,12.688,4.419)
      for(let i=0;i<8;i++)for(let s of S)for(let n=0;n<5;n++){
         chair(j,s*(1.19+n*.801),-40.451-i*1.291,pi,true)
      }
      stack(j,-7.866,-41.285,5,half,true,2.001,4)
      stack(j,-7.866,-49.536,5,half,true,2.001,4)
   }
   for(let z of [-38.813,-45.387,-52.189])for(let x of [-8.31,-5.846,-1.382,1.054,5.386,7.821,12.838,15.317,20.711,23.152]){
      if(j===3&&x<5.386)continue
      if(j===3&&z===-52.189&&x<8)continue
      if(j===2&&x>12&&z===-38.813)continue
      stack(j,x,z,4,half,true,j===2?1.777:2.059,j)
   }
   if(j===2)for(let x of [13.712,16.441,20.661,23.274])cafe(j,x,-38.862,true)
}
function columnBlock(q,x,z){
   for(let [u,v,w,d] of q.boxes)if(abs(x-u)<w&&abs(z-v)<d)return true
   for(let [u,v,r] of q.columns)if((x-u)**2+(z-v)**2<r)return true
   return false
}
function onPlate(x,z){
   return z<=.031&&z> -56.752&&x> -10.806&&(x<10.807||x<25.683&&z< -33.427)
}
function ramp(x,z,feet){
   const d=entry-z
   if(d<-.219||d>run+.219)return -1
   if(abs(x-laneCentre)>gap)return -1
   for(let j=0;j<3;j++){
      const h=stairY(j,d)
      if(abs(feet-h)<.75)return j
   }
   return -1
}
function walk(x,z,eye){
   if(!onPlate(x,z)){
      if(z>=0&&z<1.897&&abs(x)<10.785)return .018+(carpetY-.018)*step(1.398,.063,z)
      return null
   }
   const feet=eye-stand-carpetY,j=ramp(x,z,feet)
   return carpetY+(j>=0?stairY(j,entry-z):decks[floorAt(feet)])
}
function block(x,z,eye){
   if(x< -11.041||x>25.886||z< -56.888||z>1.071)return false
   const feet=eye-stand-carpetY,j=floorAt(feet),d=entry-z
   if(z>-.743&&abs(x)<10.806){
      if(z>.216)return false
      if(j!==0)return true
      if(doors.some(u=>abs(x-u)<.737))return false
      return true
   }
   if(!onPlate(x,z))return false
   if(x< -10.423||z< -56.331||x>25.262||x>10.341&&z> -33.936)return true
   if(abs(x-laneCentre)<gap&&d>-.187&&d<run+.184){
      const l=ramp(x,z,feet)
      if(l>=0&&liftX.some(u=>abs(x-u)<lane*.5-.12))return false
      if(j===3&&d<comb-.068)return false
      return true
   }
   return columnBlock(lists[j],x,z)
}
function carry(k,b){
   const c=cos(b.ry),s=sin(b.ry),Y=k.height(b.x,b.z)+carpetY
   return (X,Z,eye,dt,translate)=>{
      if(abs(X-b.x)>14||Z>b.z-6||Z<b.z-26)return false
      const x=(X-b.x)*c-(Z-b.z)*s,z=(X-b.x)*s+(Z-b.z)*c,d=entry-z
      if(d<-.061||d>run+.062)return false
      if(ramp(x,z,eye-stand-Y)<0)return false
      for(let i=0;i<2;i++){
         if(abs(x-liftX[i])>lane*.5-.112)continue
         const v=(i?1:-1)*dt*rate
         translate(-v*s,-v*c)
         return true
      }
      return false
   }
}

// The inventory is fictional throughout. Artwork, spines and lettering
// share this original sheet in both bookshops. The shelves, insets,
// upright face-outs and selected individual page blocks have real depth.
const titles=['A City in Winter','Wild Blooms','Last Ferry','Evenings on Fourth','A Small Island','Orbit','The Blue Notebook','The Long Crossing',
   'Two Summers','Night Train','Architecture','The Baker','Birds of the East','Letters Home','Essential Oils','The Violet Door',
   'Subway Atlas','New York in Ink','The Painted City','Walking North','After the Rain','Moonlight','High Water','Sunlit Rooms',
   'Field Notes','The Observatory','Summer Recipes','One Last Page','Sunday Papers','Glass & Steel','The Clockmaker','Under the Stars',
   'Fox on a Train','One Red Kite','Little Atlas','My First Garden','The Moon and Me','The Busy Bee','Hide and Seek','Goodnight, City',
   'Orange Seasons','In the Distance','Bay Window','Wet Pavement','The Grey Cat','The Pier','A Long Way West','Tea for Two',
   'Passage','Studio Visits','The Little Fox','Four Seasons','Painting Light','Red Umbrellas','Coming Home','On the Avenue',
   'Ocean Atlas','Broadway Stories','The Book of Birds','Late September','Open Windows','A Train to Nowhere','Handmade','In the Park']
const signs=['NEW & NOTEWORTHY','FICTION','YOUNG READERS','ARTS & EVENTS','BARNES & NOBLE  CAFÉ','CASHIERS','CUSTOMER SERVICE',
   'NONFICTION','HISTORY','NEW YORK','TRAVEL','COOKING','MYSTERY','POETRY','DESIGN','GAMES','BARNES & NOBLE',
   'UP','DOWN','AUTHOR EVENTS','PICK UP','NEW RELEASES','BESTSELLERS','GIFT BOOKS']
const colors=['#522632','#2f5957','#9d3a26','#c1945c','#263b49','#70603c','#4b7344','#4b2944','#8d4227','#c17834','#355789','#25413d',
 '#e7d3b9','#e8dfd0','#e7e2d8','#ead8aa','#c6c388','#b5dacc','#ce98a1','#efcdb9','#97a5be','#d0d5d1','#f2dd53','#e9995c']
function paintBooks(k,c,W=2048,H=2048){
      const r=k.rng(17251)
      c.fillStyle='#3f3026';c.fillRect(0,0,W,H)
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      const text=(t,x,y,w,f,color)=>{
         c.font=f;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
      }
      function disk(x,y,r,color){
         c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
      }
      for(let n=0;n<16;n++)phase(k,function spineRow(){
         c.save();c.translate((n%2)*1024,floor(n/2)*96)
         c.beginPath();c.rect(0,0,1024,96);c.clip()
         rect(0,0,1024,96,'#1f1714')
         let x=1,i=0
         while(x<1011){
            const w=9+floor(r()*24),h=64+floor(r()*28),j=floor(r()*24)
            const base=colors[j],ink=j>=12?'#262523':'#f2d9bc',trim=j%3?'#c59e4e':ink
            const t=titles[(n*37+i*17)%64],off=r()
            c.save();c.translate(x,95-h)
            if(off>.94)c.transform(1,0,-.058,1,0,0)
            rect(0,0,w,h,base)
            rect(0,1,w,1.3,trim);rect(0,h-8,w,.92,trim)
            c.save();c.translate(w*.506,h*.481);c.rotate(half)
            text(t,0,0,h*.687,'bold '+min(12,w*.83)+'px Georgia',ink)
            c.restore()
            rect(w*.43,h-5,w*.25,2.73,ink)
            c.globalAlpha=.387;rect(w-1.8,0,1.8,h,'#150d0f')
            c.globalAlpha=.207;rect(1,0,2,h,'#ffffff')
            c.globalAlpha=.191;rect(0,h-4,w,4,'#191410')
            c.restore()
            x+=w+1+(off>.94?4:0);i++
         }
         c.restore()
      })
      for(let j=0;j<64;j++)phase(k,function dustJacket(){
         c.save();c.translate((j%16)*128,768+floor(j/16)*192)
         c.beginPath();c.rect(0,0,128,192);c.clip()
         const u=(j*11+6)%24,color=colors[u],ink=u<12?'#fff7db':'#222731'
         const accent=colors[(u+10)%24],other=colors[(u+7)%24]
         rect(0,0,128,192,color)
         if(j%7===0||j%7===1){
            disk(51+18*r(),99,37,accent)
            for(let n=0;n<13;n++){
               const y=98+r()*47,x=n*11
               rect(x,y,11,167-y,other)
               if(n%3===0)rect(x+4,y-12,2,14,other)
               for(let m=0;m<4;m++)if(r()>.24)rect(x+3,y+4*m+5,3,1.5,ink)
            }
         }else if(j%7===2){
            for(let n=0;n<41;n++)disk(7+r()*115,67+r()*88,1+r()*10,n%3===0?ink:r()>.5?accent:other)
         }else if(j%7===3){
            for(let i=0;i<7;i++)disk(64,114,46-i*6.07,i%2?accent:other)
            c.strokeStyle=ink;c.lineWidth=2.5;c.strokeRect(7,9,112,174)
         }else if(j%7===4||j%7===5){
            for(let n=0;n<7;n++){
               c.beginPath();c.moveTo(0,159);c.lineTo(7+n*23,67+r()*64);c.lineTo(128,159)
               c.fillStyle=colors[(u+8+n)%24];c.fill()
            }
            disk(76,73,12,ink)
         }else{
            c.save();c.translate(64,108);c.rotate(-.383)
            for(let m=-2;m<=2;m++)rect(-44,14*m,88,10,m%2?other:accent)
            c.restore()
         }
         let words=titles[j].split(' '),n=ceil(words.length*.5)
         const font=(j%2?'bold ':'bold italic ')+(words.length===1?28:23)+'px '+(j%3?'Georgia':'Arial')
         text(words.slice(0,n).join(' '),64,words.length===1?36:23,111,font,ink)
         if(words.length>1)text(words.slice(n).join(' '),64,48,109,font,ink)
         text(['ALDER  PRESS','NORTH  &  MAIN','HUDSON  BOOKS','EASTERN  EDITIONS'][j%4],64,177,108,'bold 12px Arial',ink)
         c.globalAlpha=.272;rect(0,0,5,192,'#1b100c')
         c.globalAlpha=.177;rect(5,1,2.2,190,'#ffffff')
         c.restore()
      })
      phase(k,function catalogLabels(){
         rect(0,1536,1024,128,'#244037')
         text('BARNES & NOBLE BOOKSELLERS',512,1603,985,'bold 114px Georgia','#e8c379')
         rect(1024,1536,1024,128,'#183c31')
         text('B A R N E S   &   N O B L E',1536,1603,989,'bold 101px Georgia','#f3e0b7')
         for(let i=0;i<signs.length;i++){
            const x=(i%4)*512,y=1664+floor(i/4)*64
            rect(x,y,512,64,i===4||i===16?'#163f31':'#263831')
            rect(x+4,y+3,504,1,'#b99653');rect(x+4,y+60,504,1,'#b99653')
            text(signs[i],x+256,y+33,473,'bold 36px Georgia','#f2e3be')
         }
      })
   }
if(typeof window==='undefined'){
   self.CitySheetPainter=paintBooks
   return
}
function sheet(k){
   if(contents.has(k.shared))return contents.get(k.shared)
   // Keep the same sheet for the Strand and Union Square. The first
   // visit can require hundreds of rotated type runs. Paint them once
   // on the print worker and keep the previous facade until upload.
   const asyncPrint=k.streamPaint&&k.prepare&&k.isStaging?.()&&window.CityPrint&&
      typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&
      !new URLSearchParams(location.search).has('syncPrint')
   const local=()=>typeof document!=='undefined'?k.tex(2048,2048,(c,w,h)=>paintBooks(k,c,w,h),true):null
   const map=asyncPrint?new k.T.Texture():local()
   const paper=new k.T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xfff2d4,emissiveIntensity:.169,roughness:.807})
   paper.name='Booksellers · signs'
   const data={paper,stock:{value:map}}
   if(asyncPrint){
      contents.set(k.shared,data)
      const ticket=data.ticket={ready:false}
      const install=t=>{
         data.stock.value=paper.map=paper.emissiveMap=t
         ticket.ready=true
      }
      CityPrint(k,'books',install,()=>install(local()))
   }else phase(k,function catalogComplete(){contents.set(k.shared,data)})
   return data
}

function interior(k,b,id,height,atlas,doorMotion,palette=0){
   const T=k.T,m=new T.MeshBasicMaterial()
   m.name='Booksellers · furnishings'
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'Booksellers interior 1'
   m.onBeforeCompile=g=>{
      g.uniforms.bsLocal={value:new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,height,b.z).invert()}
      g.uniforms.bsOpen=doorMotion
      g.uniforms.bsStock=atlas.stock
      g.uniforms.bsVariant={value:palette}
      const s=`
         uniform mat4 bsLocal;
         uniform float bsOpen,bsVariant;
         uniform sampler2D bsStock;
         varying vec2 bsUV,bsInfo;
         varying vec3 bsN,bsP,bsFace;
         varying float bsSeed;
      `
      g.vertexShader=s+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 tx=bsLocal*modelMatrix*instanceMatrix;
         mat3 d=mat3(tx);
         vec3 q=vec3(dot(d[0],d[0]),dot(d[1],d[1]),dot(d[2],d[2]));
         bsN=normalize(d*(normal/max(vec3(.000001),q)));
         bsUV=uv;bsInfo=kwItem;bsFace=normal;
         bsP=(tx*vec4(position,1.)).xyz;
         bsSeed=fract(dot(tx[3].xyz,vec3(.714,.138,.421)));
         if(kwItem.x==16.){
            float side=mod(kwItem.y,2.)*2.-1.;
            float angle=-side*1.542*bsOpen;
            float base=bsVariant<.5?1.773*(floor(kwItem.y*.5)-1.):0.;
            vec2 hinge=vec2(base+.793*side,-.257);
            vec2 off=bsP.xz-hinge;
            float st=sin(angle),ct=cos(angle);
            mat2 rot=mat2(ct,-st,st,ct);
            bsP.xz=hinge+rot*off;
            bsN.xz=rot*bsN.xz;
            transformed=transpose(d)*(bsP-tx[3].xyz)/max(vec3(.000001),q);
         }
      `)
      g.fragmentShader=s+`
         float bsHash(vec2 p){
            vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
            p3+=dot(p3,p3.yzx+33.33);
            return fract((p3.x+p3.y)*p3.z);
         }
         vec3 bsPrint(vec4 block,vec2 uv){
            vec2 p=block.xy+vec2(2.)+clamp(uv,.0,1.)*(block.zw-vec2(4.));
            return texture2D(bsStock,vec2(p.x,2048.-p.y)/2048.).rgb;
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 uv=vec2(bsUV.x,1.-bsUV.y);
         vec3 v=bsP;
         vec3 n=normalize(bsN);
         vec3 view=normalize((bsLocal*vec4(cameraPosition,1.)).xyz-v);
         float nearWindow=smoothstep(-11.,-.44,v.z)+1.-smoothstep(-56.,-47.,v.z);
         float type=floor(bsInfo.x+.5),id=floor(bsInfo.y+.5);
         float p=bsHash(floor(uv*vec2(101.,143.)+bsSeed*17.));
         float ray=max(0.,dot(n,normalize(vec3(.31,1.,.224))));
         float height=v.y>16.221?v.y-16.322:v.y>11.143?v.y-11.207:v.y>6.427?v.y-6.486:v.y;
         vec2 light=fract((v.xz+vec2(1.61,.277))/vec2(3.421,4.231))-.5;
         float pool=1.-smoothstep(.087,.586,length(light));
         float foot=.734+.266*smoothstep(-.018,.463,height);
         float diffuse=.519+.336*ray+.063*n.y+.152*pool+.049*bsSeed;
         vec3 lighting=vec3(1.108,.987,.821)*diffuse+vec3(.186,.223,.264)*nearWindow;
         vec3 color=diffuseColor.rgb;
         float glitter=.0;
         float f=pow(1.-clamp(dot(view,n),.0,1.),4.);
         if(type==4.&&abs(bsFace.z)>.99){
            vec4 area=vec4(mod(id,2.)*1024.,floor(id*.5)*96.,1024.,96.);
            color=bsPrint(area,uv);
            color*=.73+.32*smoothstep(.01,.217,min(uv.x,1.-uv.x));
            color*=.571+.42*smoothstep(.0,.146,uv.y);
            color*=1.-.17*smoothstep(.932,1.,uv.y);
         }else if(type==5.){
            vec2 face=abs(bsFace.z)>.9?uv:abs(bsFace.y)>.9?vec2(uv.x,1.-uv.y):vec2(.071,uv.y);
            color=bsPrint(vec4(mod(id,16.)*128.,768.+floor(id/16.)*192.,128.,192.),face);
            if(abs(bsFace.x)>.964)color*=.58;
            glitter=.049;
         }else if(type==6.){
            color*=.931+.069*sin(231.*uv.y);
         }else if((type==7.||type==14.||type==15.)&&abs(bsFace.z)>.96){
            color=bsPrint(vec4(mod(id,4.)*512.,1664.+floor(id*.25)*64.,512.,64.),uv);
            color*=1.213;
         }else if(type==1.){
            float grain=cos(84.*uv.y+2.3*cos(7.1*uv.x+bsSeed*13.)+p*.64);
            color*=.89+.089*grain+.143*p;
            glitter=.113;
         }else if(type==2.||type==3.||type==16.){
            float d=abs(dot(reflect(-view,n),normalize(vec3(.1,.79,.63))));
            color*=.746+.279*d;
            glitter=type==3.?.417:.237;
            color+=vec3(1.,.842,.636)*pow(d,23.)*.311;
         }else if(type==10.||type==19.){
            color*=.83+.24*p;
            glitter=.311;
         }else if(type==11.)color*=.886+.182*p;
         else if(type==12.||type==13.)color*=.832+p*.224;
         else if(type==17.){
            float line=fract(uv.x*27.);
            color*=.753+.239*step(.317,line);
         }else if(type==18.)color*=.871+.127*cos(69.*uv.x+2.*sin(uv.y*7.));
         else if(type==20.)color*=.897+.16*p;
         else if(type==21.){
            float g=bsHash(floor(v.xz*169.)+floor(v.y*143.)*.178);
            color*=.96+.051*p+.072*g;
         }
         float rim=pow(1.-clamp(dot(view,n),0.,1.),2.);
         outgoingLight=foot*lighting*color+glitter*(rim*.473+pool*ray*.277);
         if(type==8.)outgoingLight=color*(2.341+.4*n.y);
         if(type==9.)outgoingLight=color*(1.28+.346*n.y);
         if(type==14.||type==15.)outgoingLight+=color*.6;
         #include <opaque_fragment>`)
   }
   return m
}

// Tiny one-channel contact masks computed from the exact furniture plan.
// Each floor occupies one quadrant. Distances are in world metres, so
// the shelf toe-kicks stay grounded when camera resolution changes.
function contactMask(k){
   const T=k.T,u=k.eco?8:16,w=38*u,h=58*u,W=w*2,H=h*2
   const texels=new Uint8Array(W*H)
   const map=new T.DataTexture(texels,W,H,T.RedFormat)
   map.name='Century Building · contact'
   map.magFilter=map.minFilter=T.LinearFilter
   for(let j=0;j<4;j++){
      const ox=j%2*w,oy=floor(j/2)*h
      function shape(x,z,a,d,r,strength,round=false){
         const mid=(x+11.5)*u,bottom=(1-z)*u
         const x0=max(0,floor(mid-(a+r)*u)),x1=min(w-1,ceil(mid+(a+r)*u))
         const z0=max(0,floor(bottom-(d+r)*u)),z1=min(h-1,ceil(bottom+(d+r)*u))
         for(let q=z0;q<=z1;q++){
            const y=abs(q+.5-bottom)/u,v=max(0,y-d)
            let off=(q+oy)*W+ox+x0
            for(let i=x0;i<=x1;i++,off++){
               const t=abs(i+.5-mid)/u,f=max(0,t-a)
               const len=round?sqrt(y*y+t*t)-a:sqrt(f*f+v*v)
               if(len>=r)continue
               const k=1-max(0,len)/r
               texels[off]=max(texels[off],floor(255*k*k*strength))
            }
         }
      }
      const q=lists[j]
      for(let n=0;n<q.boxes.length;n+=14)phase(k,function shelfContact(){
         for(let i=n;i<min(n+14,q.boxes.length);i++){
            const [x,z,a,d]=q.boxes[i]
            shape(x,z,max(.07,a-.162),max(.07,d-.104),.622,.807)
         }
      })
      phase(k,function columnsAndRails(){
         for(let [x,z,r] of q.columns){
            const column=floorPosts.includes(z),radius=column?.23:sqrt(r)*.771
            shape(x,z,radius,radius,column?.478:.503,column?.882:.665,true)
         }
         if(j<3)shape(laneCentre,entry-1.992,gap-.111,1.889,1.309,.569)
      })
   }
   phase(k,function prepareContacts(){map.needsUpdate=true})
   return map
}
function floorMaterial(k,b,y,id=0){
   const T=k.T,m=new T.MeshStandardMaterial({roughness:.714}),mask=id?null:contactMask(k)
   m.name='Booksellers · retail floors'
   m.customProgramCacheKey=()=> 'Booksellers flooring 2'
   m.onBeforeCompile=g=>{
      g.uniforms.bsLocal={value:new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,y,b.z).invert()}
      g.uniforms.bsWood={value:id}
      g.uniforms.bsMask={value:mask}
      const s='uniform mat4 bsLocal; uniform float bsWood; uniform sampler2D bsMask; varying vec3 bsP;\n'
      g.vertexShader=s+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bsP=(bsLocal*modelMatrix*vec4(position,1.)).xyz;')
      g.fragmentShader=s+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 p=bsP.xz;
         float u=bsP.y;
         float cafe=step(6.15,u)*(1.-step(10.89,u))*step(-21.13,p.y);
         vec2 t=p/.4572;
         if(cafe>.5)t=vec2(t.x+t.y,t.y-t.x)*.707106;
         vec2 uv=fract(t);
         vec2 id=floor(t);
         vec2 f=abs(uv-.5);
         float w=1.-smoothstep(.11,.27,max(fwidth(t.x),fwidth(t.y)));
         float seed=fract(sin(dot(id,vec2(7.61,37.399)))*233.781);
         float tile=mod(id.x+id.y,2.);
         float grout=smoothstep(.463,.5,max(f.x,f.y))*w;
         vec3 ivory=vec3(.673,.61,.507),green=vec3(.089,.121,.099);
         vec3 color=mix(ivory,green,tile*(cafe>.5?1.:.067));
         bool arcade=u<1.&&p.y> -33.&&abs(p.x)<4.572;
         if(arcade){
            float stripe=abs(id.x+.5);
            float block=mod(abs(id.y),7.);
            float greenBand=step(3.1,stripe)*(1.-step(4.,stripe))+(1.-step(1.,block))*.833;
            float clayBand=step(6.5,stripe)*(1.-step(7.,stripe));
            color=mix(ivory,green,min(1.,greenBand));
            color=mix(color,vec3(.394,.19,.085),clayBand);
         }else if(cafe<.5){
            color=vec3(.151,.134,.104)*(.916+.089*seed);
            grout*=.11;
         }
         if(bsWood>.5){
            vec2 pl=vec2(p.x/.178,p.y/1.75);
            pl.y+=fract(floor(pl.x)*.449);
            vec2 uv2=abs(fract(pl)-.5);
            float d=floor(pl.x)*.738+floor(pl.y)*.698;
            color=vec3(.424,.225,.092)*(.84+.192*fract(d)+.09*sin(42.*pl.x+4.71*cos(pl.y*5.)));
            grout=smoothstep(.467,.5,max(uv2.x,uv2.y))*w;
         }
         float grain=fract(sin(dot(floor(p*137.),vec2(13.312,19.71)))*712.781);
         vec2 maskUv=clamp((vec2(11.5,1.)+vec2(p.x,-p.y))/vec2(38.,58.),vec2(.002),vec2(.998));
         maskUv=(maskUv+vec2(step(5.,u)-step(10.9,u)+step(16.,u),step(10.9,u)))*.5;
         float ao=bsWood>.5?1.:1.-texture2D(bsMask,maskUv).r;
         diffuseColor.rgb=color*(.854+.166*seed+.102*grain)*(1.-.389*grout)*ao;
         vec2 q=fract((p+vec2(1.66,.332))/vec2(3.424,4.233))-.5;
         float light=1.-smoothstep(.036,.688,length(q));
         vec3 bsBounce=diffuseColor.rgb*vec3(.574,.527,.422)*(.472+.31*light);
      `).replace('#include <opaque_fragment>','outgoingLight+=bsBounce;\n#include <opaque_fragment>')
   }
   return m
}

function bothSides(k,points,col,reverse=false){
   const t=new k.T.BufferGeometry(),n=points.length
   const idx=[]
   for(let j=1;j<n-1;j++)idx.push(...(reverse?[0,j+1,j]:[0,j,j+1]))
   t.setAttribute('position',new k.T.Float32BufferAttribute(points.flat(),3))
   t.setAttribute('uv',new k.T.Float32BufferAttribute(points.flatMap(([x,y,z])=>[x+y*.114,z+y]),2))
   t.setIndex(idx);k.add(t,col);t.dispose()
}
function materials(k,b,id,y,variant=0){
   let s=stacks.get(k.shared)
   if(!s)stacks.set(k.shared,s=new Map())
   if(s.has(id))return s.get(id)
   const atlas=sheet(k),open={value:0},m={...atlas,open,...envelope(k,variant)}
   m.furniture=interior(k,b,id,y,atlas,open,variant)
   m.floor=floorMaterial(k,b,y,variant)
   phase(k,function bookFinishes(){s.set(id,m)})
   return m
}
// A street-level view can see the Strand's own lettering and lamps
// without the interior shelf/dust jacket pages or painted contact maps.
function envelope(k,variant){
   const m={}
   m.metal=k.finish('iron')
   m.brick=k.finish(variant?'buffbrick':'redbrick')
   m.stone=k.finish('limestone')
   m.clear=k.finish('shopglass')
   m.glass=k.finish('glass')
   m.zinc=k.finish('zinc')
   m.patina=k.finish('patina')
   m.glow=new k.T.MeshBasicMaterial({color:0xffedd1})
   m.glow.userData.noShadow=true
   return m
}
function kit(k,b,id,lod,y,variant=0){
   const T=k.T,near=lod===0,far=lod>=2,eco=k.eco
   // A skyline view only reads the two exterior mastheads. Leave the
   // hundreds of book covers, labels and interior shaders for the street.
   const distant=far&&!variant
   let mat
   if(distant){
      if(!k.shared.bnSkyline){
         const map=k.tex(512,96,g=>{
            g.fillStyle='#254134';g.fillRect(0,0,512,96)
            g.font='bold 34px Georgia';g.fillStyle='#eed9aa';g.textAlign='center'
            g.fillText('BARNES & NOBLE BOOKSELLERS',256,37,485)
            g.fillText('B A R N E S   &   N O B L E',256,86,464)
         })
         k.shared.bnSkyline={metal:k.finish('iron'),stone:k.finish('limestone'),brick:k.finish('redbrick'),
            glass:k.finish('glass'),clear:k.finish('glass'),zinc:k.finish('zinc'),patina:k.finish('patina'),
            paper:new T.MeshStandardMaterial({map,roughness:.829})}
      }
      mat=k.shared.bnSkyline
   }else if(variant&&!near)mat=(k.shared.strandExterior??=envelope(k,variant))
   else mat=materials(k,b,id,y,variant)
   if(mat.ticket&&!mat.ticket.ready)k.parent.userData.printTicket=mat.ticket
   const pos=new T.Vector3(),axis=new T.Vector3(),unit=new T.Vector3(0,1,0),rot=new T.Quaternion()
   const M=new T.Matrix4(),e=new T.Euler(),scale=new T.Vector3(),image=new T.PlaneGeometry()
   const panel=(points,c,rev)=>bothSides(k,points,c,rev)
   function label(n,x,y,z,w,h,yaw=0,rx=0,rz=0){
      const [u,v,W,H]=distant?[0,n===-2?1024:0,2048,1024]:n===-1?[0,1536,1024,128]:n===-2?[1024,1536,1024,128]:
         n>=32?[n%16*128,768+floor((n-32)/16)*192,128,192]:[n%4*512,1664+floor(n/4)*64,512,64]
      const uv=image.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(u+(i%2===0?2:W-2))/2048,1-(v+(i<2?2:H-2))/2048)
      M.compose(pos.set(x,y,z),rot.setFromEuler(e.set(rx,yaw,rz,'YXZ')),scale.set(w,h,1))
      k.add(image,mat.paper,M)
   }
   function cylinder(x,y,z,w,h,d,c,n=10,angle=0,rx=0,rz=0){
      const g=new T.CylinderGeometry(.5,.5,1,n)
      k.add(g,c,M.compose(pos.set(x,y,z),rot.setFromEuler(e.set(rx,angle,rz,'YXZ')),scale.set(w,h,d)))
      g.dispose()
   }
   const parts=[]
   function layer(n){
      if(parts[n])return parts[n]
      const p=window.CityKoreaWay.fixtures(k,{id:id*10+n,name:(variant?'Strand':'Century')+' · level '+(n+1)},mat.furniture)
      p.bar=(x,y,z,X,Y,Z,r,c,t=STEEL)=>{
         const l=axis.set(X-x,Y-y,Z-z).length()
         if(l>.0001)p.item('box',(x+X)*.5,(y+Y)*.5,(z+Z)*.5,2*r,l,2*r,c,t,-1,0,0,0,rot.setFromUnitVectors(unit,axis.normalize()))
      }
      p.plaque=(tag,x,y,z,w,h,d=.027,yaw=0,rx=0,rz=0)=>p.item('box',x,y,z,w,h,d,green,SIGN,tag,yaw,rx,rz)
      p.level=n
      parts[n]=p
      return p
   }
   const B=k.box,P=k.plane,G=k.group,R=k.rod
   const beam=(x,y,z,X,Y,Z,w,d,c)=>{
      const l=hypot(X-x,Y-y)
      if(l>.001)B((x+X)/2,(y+Y)/2,(z+Z)/2,l,w,d,c,0,0,atan2(Y-y,X-x))
   }
   function finish(){
      for(let p of parts)if(p)phase(k,p.deliver)
   }
   const inst={m:mat,id,k,riders:[],variant,update:null}
   if(near)rooms.set(k.parent,inst)
   return {k,b,id,lod,y,T,B,P,G,R,beam,panel,label,mat,cylinder,near,far,eco,parts,layer,finish,inst}
}
function view(group,eye,site){
   const d=rooms.get(group)
   if(!d)return
   const {k,m,id,variant}=d
   const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y-(variant?d.offset:carpetY)
   if(!d.meshes)d.meshes=group.children.filter(o=>floor(o.userData.koreaShop/10)===id)
   const tx=k.time?.value||0,feet=y-stand
   const i=floorAt(feet),outside=z>.086,active=variant?d.active(x,z,y):i
   const show=outside&&z<36&&abs(x)<32||!outside&&z> -57&&x>=-11.6&&x<25.88
   const inShaft=x>=4.618&&x<9.978&&z> -25.631&&z< -6.038
   for(let o of d.meshes){
      const l=o.userData.koreaShop-id*10
      if(variant)o.visible=d.visible(x,z,y,l,active)
      else if(l===8)o.visible=show&&(outside?z<18:true)
      else{
         const n=l%4
         const behind=l>=4
         o.visible=show&&(outside?!behind&&(l===0||l===active||z<20&&l===1):active===n||inShaft&&!behind&&abs(active-n)<=1)
      }
   }
   if(z<3.29&&z> -4.036&&abs(x)<4.55&&abs(feet)<.83){
      m.open.value=step(3.272,1.286,abs(z+.127))*step(4.61,2.859,abs(x))
   }else m.open.value=0
   for(let t of d.riders){
      t.mesh.visible=show&&!outside&&abs(t.j-active)<2
      if(t.mesh.visible)t.tick(tx)
   }
   d.update?.(x,z,y,tx)
}

const mains=[-10.256,-3.416,3.416,10.256]
function rosette(a,x,y,z,r,c,leaf=c,petals=8){
   if(a.far)return
   a.cylinder(x,y,z+.044,r*.689,r*.483,r*.689,c,9,0,half)
   if(!a.near)return
   for(let i=0;i<petals;i++){
      const v=tau*i/petals
      a.B(x+cos(v)*r*.669,y+sin(v)*r*.669,z+.032,.687*r,.359*r,.307*r,leaf,0,0,v)
   }
}
function segmentArch(a,x,y,z,w,h,band,col,key=true){
   const n=a.near?12:6
   let last=[x-w*.5,y,z]
   for(let i=1;i<=n;i++){
      const t=i*pi/n,next=[x-cos(t)*w*.5,y+sin(t)*h,z]
      a.beam(...last,...next,band,.188,col)
      last=next
   }
   if(key)a.B(x,y+h,z+.066,.283,.347,.21,pale)
}
function awning(a,x,y,z,w,h,d,opt=false){
   const {B,label,near}=a
   const c=opt?0x103a2f:0x0e352d,L=hypot(h,d)
   B(x,y+h*.5,z+d*.5,w,.061,L,c,0,atan2(h,d))
   B(x,y-.104,z+d+.018,w+.009,.222,.063,green)
   B(x,y-.221,z+d+.021,w+.018,.024,.072,0x122f29)
   if(near){
      for(let s of S){
         const u=x+s*(w*.5-.044)
         a.panel([[u,y,z],[u,y+h-.033,z],[u,y,z+d]],0x0e3027,s<0)
         a.R(u,y-.021,z-.04,u,y-.021,z+d,.031,a.mat.metal)
      }
      if(opt)label(-2,x,y-.105,z+d+.054,min(w-.112,2.546),.187)
   }
}
function windowBay(a,x,y,z,w,h,col,option=0){
   const {B,P,mat,near,far}=a
   const arched=option===2||option===3||option===5
   const open=near&&(option<4||option===6)
   const trans=y+h*(option===5?.833:.812)
   if(!far&&open)P(x,y+h*.5,z-.132,w,h,mat.clear)
   else B(x,y+h*.5,z-.146,w,h,.072,mat.glass)
   const stile=option===5?.055:.084
   for(let s of S)B(x+s*(w*.5-stile*.5),y+h*.5,z-.069,stile,h,.148,col)
   B(x,y+.061,z-.048,w+.012,.119,.175,col)
   B(x,trans,z-.042,w-.009,.087,.161,col)
   if(far)return
   const middle=y+(trans-y)*.506
   B(x,middle,z-.053,w-.024,.061,.149,col)
   if(option!==5)B(x,(trans+y)*.5,z-.029,.081,trans-y,.157,col)
   if(near){
      if(option===1||option===4||option===5||option===6){
         const n=option===5?4:8
         for(let j=1;j<n;j++)B(x+w*(j/n-.5),(trans+y+h)*.5,z-.073,.025,y+h-trans,.032,iron)
         B(x,(trans+y+h)*.5,z-.093,w-.091,.024,.034,iron)
      }
      for(let s of S){
         B(x+s*(w*.5-.027),y+h*.51,z+.034,.061,h*.957,.081,iron)
         B(x+s*w*.217,y+.111,z+.012,.137,.039,.046,brass)
      }
   }
   if(arched){
      const top=y+h-.173
      a.beam(x-w*.487,top,z+.073,x,top+.182,z+.073,.147,.214,red)
      a.beam(x,top+.182,z+.073,x+w*.487,top,z+.073,.147,.214,marl)
      for(let s of S){
         B(x+s*(w*.498),top-.079,z+.147,.249,.331,.27,pale,0,0,.181*s)
      }
      B(x,y+h-.037,z+.143,.301,.317,.251,pale)
      if(near)B(x,y+h-.049,z+.288,.149,.187,.061,stone)
   }
}
function entryFront(a){
   const {B,P,mat,near,far,label,k,cylinder}=a
   const m=mat.metal
   B(-8.75,3.226,-.631,3.817,6.487,.211,mat.stone)
   B(-6.814,3.238,-3.349,.24,6.439,6.172,mat.stone)
   B(-8.721,3.204,-6.304,3.811,6.511,.219,mat.stone)
   B(.105,-.337,-.137,21.177,.476,.328,mat.stone)
   B(0,-.081,.107,5.719,.152,.507,stone)
   for(let n=0;n<12;n++){
      const u=(n-5.5)*1.795
      B(u,-.148,.943,1.788,.24,1.895,0xb9af9d,0,.027)
   }
   B(.018,5.688,-.087,21.413,1.066,.256,mat.stone)
   B(.006,6.271,.117,21.504,.212,.563,pale)
   B(-.021,6.442,.158,21.603,.099,.655,mat.stone)
   B(.009,6.38,.283,21.556,.043,.211,0x887866)
   for(let x of mains){
      const outer=abs(x)>9,w=outer?.966:.786
      B(x,2.654,.026,w,5.319,.451,mat.stone)
      B(x,.342,.061,w+.124,.722,.534,stone)
      B(x,.743,.097,w+.096,.103,.556,pale)
      B(x,.856,.166,w+.052,.114,.402,stone)
      B(x,4.018,.089,w+.091,.301,.504,mat.stone)
      B(x,4.258,.111,w+.121,.146,.533,pale)
      B(x,5.186,.126,w+.167,.184,.586,stone)
      B(x,5.307,.145,w+.111,.091,.691,pale)
      if(outer){
         B(x,5.778,.119,w+.05,.874,.536,mat.stone)
         for(let s of S)a.beam(x+s*.57,6.376,.204,x,6.624,.204,.133,.443,pale)
         if(!far)rosette(a,x,5.829,.398,.176,stone,pale)
         if(near)for(let j=0;j<6;j++)B(x,1.143+j*.479,.264,w-.032,.452,.045,j%2?stone:0xb4aa9b)
      }else if(near){
         B(x,2.362,.268,w-.211,2.739,.058,stone)
         for(let s of S)B(x+s*.256,2.39,.296,.05,2.701,.051,pale)
         rosette(a,x,4.667,.287,.208,pale,stone)
         for(let j=0;j<6;j++){
            const y=1.33+j*.393
            rosette(a,x,y,.296,.127,0xccbea2,pale,5)
            for(let s of S)a.beam(x,y-.179,.316,x+.173*s,y+.107,.316,.04,.061,0x998772)
         }
      }
   }
   // Pedimented office entry at the west end. The adjacent bookstore
   // has three separate pairs of inward-swinging plate-glass doors.
   const X=-8.619
   B(X,1.704,-.463,2.014,3.486,.087,walnut)
   B(X,3.433,-.434,2.039,1.192,.051,mat.glass)
   for(let s of S){
      const x=X+s*.472
      B(x,1.416,-.383,.886,2.839,.124,0x462c22)
      B(x,1.811,-.296,.716,1.576,.081,mat.glass)
      B(x,.561,-.309,.691,.562,.075,wood)
      B(x,.561,-.267,.556,.439,.063,walnut)
      if(near)cylinder(X+s*.092,1.247,-.187,.073,.403,.073,brass,9)
      B(X+s*1.164,1.777,.086,.339,3.579,.431,mat.stone)
      B(X+s*1.164,3.562,.147,.518,.146,.541,pale)
      if(near)for(let j=0;j<5;j++)rosette(a,X+s*1.164,.927+j*.485,.304,.133,pale,stone,6)
   }
   B(X,2.934,-.333,1.919,.162,.244,walnut)
   segmentArch(a,X,3.136,.236,2.106,1.082,.209,pale)
   segmentArch(a,X,3.137,.081,1.796,.949,.148,mat.stone,false)
   B(X,4.341,.219,2.869,.177,.584,pale)
   B(X,4.778,.144,2.545,.733,.432,mat.stone)
   B(X,5.123,.204,2.92,.124,.616,pale)
   a.panel([[X-1.426,5.159,.364],[X+1.426,5.159,.364],[X,5.794,.364]],mat.stone)
   for(let s of S){
      a.beam(X+s*1.587,5.084,.199,X,5.848,.199,.161,.626,pale)
      a.beam(X+s*1.437,5.078,.331,X,5.73,.331,.038,.281,stone)
   }
   if(near){
      for(let j=-2;j<=2;j++)rosette(a,X+j*.397,4.767,.377,.157,stone,pale,7)
      rosette(a,X,5.423,.377,.143,stone,0xc9b794,6)
   }
   for(let [x,w] of [[-5.389,3.151],[0,5.989],[6.796,6.003]]){
      B(x,5.032,-.027,w,.477,.287,green)
      const entrance=!x
      const count=entrance||x>0?3:1,span=w/count
      for(let i=0;i<=count;i++){
         const u=x-w*.5+span*i
         B(u,2.406,-.05,.125,4.814,.311,green)
         if(near){
            cylinder(u,1.835,.126,.106,3.511,.106,teal,8)
            B(u,.298,.03,.219,.621,.322,green)
            for(let h of [.619,.714,2.984,3.168,3.389,4.196]){
               B(u,h,.089,.203,.069,.296,teal)
            }
            rosette(a,u,3.272,.186,.073,teal,copper,5)
         }
      }
      if(!entrance){
         B(x,.376,-.123,w-.081,.763,.247,green)
         B(x,.806,-.055,w-.079,.107,.326,teal)
         if(near){
            P(x,2.887,-.164,w-.146,4.112,mat.clear)
            for(let i=0;i<round(w/.107);i++)B(x-w*.5+.082+i*.107,.409,.013,.027,.517,.051,teal)
         }else B(x,2.914,-.172,w-.142,4.233,.116,mat.glass)
      }else{
         if(near)P(x,3.879,-.216,w-.159,2.074,mat.clear)
         else B(x,2.422,-.287,w-.158,4.914,.079,mat.glass)
         for(let s of S){
            B(s*2.661,1.448,-.163,.16,2.987,.343,green)
            B(s*2.866,1.361,-.234,.311,2.688,.197,m)
            B(s*.882,1.377,-.237,.156,2.78,.119,green)
         }
      }
      B(x,2.883,-.221,w-.032,.186,.201,teal)
      B(x,3.014,-.149,w-.04,.065,.099,green)
      B(x,3.681,-.141,w-.039,.096,.129,green)
      awning(a,x,4.307,.021,w-.086,.823,1.081,true)
   }
   B(1.354,5.722,.078,16.834,.811,.309,0x2e3530)
   B(0,5.761,.213,9.867,.782,.104,green)
   label(-1,0,5.76,.271,9.636,.741)
   if(!far)for(let y of [5.278,6.143])B(1.353,y,.196,16.818,.081,.228,0x49493e)
   if(near)for(let i=0;i<103;i++)B(-9.615+i*.187,6.181,.335,.071,.106,.117,stone)
   if(near)phase(k,function automaticDoors(){
      const p=a.layer(0)
      for(let i=0;i<3;i++)for(let n=0;n<2;n++){
         const side=n*2-1,base=doors[i],tag=2*i+n,x=base+.407*side
         const metal=(u,y,z,w,h,d,c=green)=>p.item('box',u,y,z,w,h,d,c,DOOR,tag)
         for(let s of S){
            metal(x+s*.358,1.382,-.257,.073,2.743,.097)
            metal(x+s*.331,1.379,-.199,.014,2.697,.017,teal)
         }
         metal(x,.174,-.249,.75,.285,.103)
         metal(x,.203,-.191,.691,.137,.016,brass)
         metal(x,2.669,-.243,.771,.164,.109)
         metal(x,1.066,-.253,.706,.075,.103)
         for(let s of S){
            metal(base+.181*side,1.174,-.257+.128*s,.036,.478,.052,brass)
            for(let y of [.956,1.384])metal(base+.181*side,y,-.257+.087*s,.039,.049,.086,brass)
         }
         metal(x,1.449,-.254,.186,.061,.023,brass)
         metal(x,1.449,-.234,.128,.022,.014,white)
      }
   })
}

function pilasters(a){
   const {B,cylinder,near,far,mat}=a
   for(let x of mains){
      const outer=abs(x)>10,w=outer?.944:.877
      B(x,16.15,-.046,w,19.383,.646,mat.brick)
      for(let d of [6.512,16.253,25.221]){
         B(x,d+.209,.099,w+.067,.453,.454,mat.stone)
         B(x,d+.441,.122,w+.111,.103,.611,pale)
         B(x,d+.539,.191,w+.046,.089,.424,stone)
      }
      B(x,11.329,.189,w-.073,.864,.247,red)
      B(x,11.321,.288,w-.182,.693,.121,salmon)
      B(x,15.791,.134,w+.041,.79,.411,0xb36549)
      B(x,24.762,.173,w-.003,.743,.404,mat.stone)
      if(far)continue
      for(let y of [11.323,15.794,24.768])rosette(a,x,y,.367,.254,y<18?marl:stone,y<18?salmon:pale,8)
      for(let s of S)B(x+s*(w*.5-.046),19.974,.284,.083,6.229,.097,marl)
      if(near){
         for(let n=0;n<5;n++)B(x,7.431+.661*n,.309,w-.031,.607,.073,n%2?brick:marl)
         for(let n=-2;n<=2;n++)B(x+n*.131,22.544,.293,.084,3.624,.066,n%2?brick:0x853c29)
      }
   }
   for(let [y,h,d,c] of [[11.222,.333,.479,mat.brick],[15.976,.096,.262,salmon],[16.188,.136,.504,pale],
      [16.327,.09,.399,stone],[25.176,.244,.607,pale],[25.337,.076,.679,stone],[26.13,.238,.731,pale],
      [26.267,.092,.851,stone],[26.394,.151,.917,pale]]){
      B(0,y,.099,21.574,h,d,c)
   }
   B(0,25.747,.048,21.498,.737,.403,mat.brick)
   for(let x of [-6.824,0,6.824]){
      if(!far&&x)for(let j=-3;j<=3;j++){
         const u=x+.801*j
         B(u,25.724,.279,.632,.592,.13,red)
         if(near)rosette(a,u,25.723,.333,.215,marl,salmon,7)
         for(let s of S)B(u+s*.341,25.736,.247,.061,.646,.254,salmon)
      }
      if(!x){
         B(x,25.71,.372,7.441,.762,.428,0x41483e)
         a.label(-2,x,25.711,.594,6.241,.711)
      }
   }
   if(near)for(let i=0;i<89;i++)B((i-44)*.236,26.046,.399,.111,.197,.217,0xa8755a)
}
function upperBay(a,i,j){
   const {B,near,far,mat}=a
   const x=i*6.834,y=decks[j]??21.121,top=j===4?25.138:decks[j+1],w=6.021,h=top-y
   const ratio=j===4?.897:.84,hh=ratio*h-.314,sill=y+.459
   const arch=j===2||j===3||(!i&&j===4)
   B(x,y+.196,-.073,w,.505,.426,mat.brick)
   B(x,y+.397,.061,w-.021,.122,.534,stone)
   B(x,y+.496,.084,w-.007,.084,.503,pale)
   B(x,(top+sill+hh)*.5,-.099,w,top-sill-hh+.033,.398,mat.brick)
   B(x,sill+hh+.174,.039,w-.087,.173,.379,arch?marl:mat.stone)
   const n=i||j<4?2:3,end=.354,seam=!i&&j===1?1.083:.566
   const W=(w-2*end-seam*(n-1))/n
   for(let s of S)B(x+s*(w-end)*.5,sill+hh*.5,-.013,end,hh,.521,mat.brick)
   for(let t=1;t<n;t++){
      const u=x+(W+seam)*(t-n*.5)
      B(u,sill+hh*.5,-.05,seam+.014,hh,.493,mat.brick)
      for(let d of [0,hh-.361]){
         B(u,sill+d+.153,.079,seam+.04,.347,.331,mat.stone)
         B(u,sill+d+.337,.104,seam+.096,.079,.367,pale)
      }
      if(!i&&j===1){
         B(u,sill+hh*.462,.193,.83,hh-.864,.176,marl)
         segmentArch(a,u,sill+hh-.947,.217,.71,.387,.091,salmon,false)
         if(near){
            B(u,sill+.776,.329,.464,.323,.126,red)
            B(u,sill+.946,.347,.527,.057,.129,salmon)
            B(u,sill+1.454,.282,.063,.989,.116,red)
            for(let s of S)B(u+s*.102,sill+1.419,.335,.131,.353,.114,salmon,0,0,-s*.651)
            rosette(a,u,sill+2.014,.303,.236,0x692d22,salmon)
         }
      }else if(near&&j<3){
         rosette(a,u,sill+hh-.199,.269,.128,stone,pale,5)
      }
   }
   for(let t=0;t<n;t++){
      const u=x+(W+seam)*(t+.5-n*.5)
      windowBay(a,u,sill,-.025,W,hh,teal,j===4&&!i?5:j)
      if(j<=2)awning(a,u,sill+hh-.806,.091,W+.011,.771,.819)
      if(!arch){
         B(u,sill+hh+.019,.082,W+.193,.146,.262,pale)
         if(near)for(let n=0;n<12;n++)B(u+(n-5.5)*W/12,sill+hh-.025,.213,W*.048,.079,.052,stone)
      }
   }
}
function oriel(a){
   const {B,near,far,mat,G}=a
   // Shallow elliptical projection in three bays. The end lights follow
   // the faceted curve to the brick line without blocking the centre.
   for(let n=0;n<5;n++){
      a.cylinder(0,10.708+n*.154,-.06,1.006+n*1.126,.229,1.097+n*.576,n%2?pale:mat.stone,near?24:12)
   }
   for(let j=2;j<=3;j++){
      const y=decks[j],h=decks[j+1]-y,hh=h-1.009
      for(let s of S){
         B(s*2.749,y+h*.5,-.067,.509,h,.423,mat.brick)
         B(s*2.39,y+h*.5,.264,.414,h,.734,mat.stone)
         B(s*1.363,y+h*.5,1.674,.352,h,.429,mat.stone)
         if(near){
            for(let i=-1;i<=1;i++)B(s*1.363+.086*i,y+h*.519,1.905,.041,h-1.391,.068,pale)
            for(let t of [y+.713,y+h-.337])rosette(a,s*1.363,t,1.878,.136,pale,stone,5)
         }
      }
      const angles=[[-1.889,1.091,-.741],[0,1.789,0],[1.889,1.091,.741]]
      for(let [x,z,yaw] of angles)G(x,y,z,yaw,()=>{
         const w=x?1.716:2.577
         B(0,.24,-.053,w+.196,.531,.265,mat.stone)
         B(0,.561,.064,w+.143,.132,.287,pale)
         B(0,.669,.017,w+.164,.083,.212,stone)
         B(0,h-.194,-.084,w+.139,.473,.298,mat.stone)
         B(0,h-.35,-.008,w+.159,.104,.338,pale)
         windowBay(a,0,.661,.001,w,hh,teal,x?1:j===2?6:0)
         if(!x&&j===3){
            B(0,hh+.155,-.045,w-.108,.716,.056,stone)
            segmentArch(a,0,hh-.119,.047,1.28,.536,.054,green,false)
            for(let s of S)B(.629*s,hh*.494+.652,.056,.083,hh,.058,green)
         }
         if(near){
            const n=x?2:3
            for(let i=0;i<n;i++){
               const u=w*(i+.5-n*.5)/n
               B(u,.292,.098,w/n-.119,.363,.101,stone)
               rosette(a,u,.303,.151,.139,0xa39382,pale,6)
            }
         }
      })
   }
   a.cylinder(0,21.157,-.077,5.631,.198,4.113,mat.stone,near?26:14)
   a.cylinder(0,21.287,-.074,5.788,.094,4.258,pale,near?26:14)
   a.panel([[-1.677,21.227,1.897],[1.677,21.227,1.897],[0,21.929,1.897]],stone)
   for(let s of S){
      a.beam(s*1.719,21.275,1.882,0,21.957,1.882,.157,.413,pale)
      a.beam(s*1.446,21.297,1.923,0,21.824,1.923,.077,.309,mat.stone)
   }
   if(near)rosette(a,0,21.529,1.891,.163,pale,stone,7)
}
function attic(a){
   const {B,mat,G,near,far}=a
   // Gambrel slope, slate, terracotta balustrade and two tiers of dormers.
   for(let [u,v,t,r] of [[.019,26.461,-.912,30.21],[-.912,30.21,-4.181,33.147]]){
      B(0,(v+r)*.5,(u+t)*.5,21.256,.187,hypot(v-r,u-t),a.k.finish('slate'),0,atan2(r-v,u-t))
      for(let s of S)B(s*10.5,(v+r)*.5,(u+t)*.5,.277,.301,hypot(v-r,u-t)+.067,mat.stone,0,atan2(r-v,u-t))
   }
   B(0,30.217,-.832,21.272,.176,.317,0x535149)
   B(0,33.193,-4.194,21.291,.227,.391,red)
   B(0,26.817,.013,21.32,.687,.407,mat.brick)
   B(0,27.199,.067,21.347,.137,.483,pale)
   for(let i of [-1,0,1]){
      const x=i*6.587
      for(let n=0;n<2;n++)G(x,n?30.442:26.534,n?-1.471:.128,0,()=>{
         const w=n?4.182:i?4.251:3.917,h=n?2.381:i?3.384:3.951,d=n?2.731:1.127
         B(0,h*.5,-d*.5-.094,w,h,d,n?mat.stone:mat.brick)
         for(let s of S){
            const X=s*(w*.5-.189)
            B(X,h*.487,.091,.387,h*.927,.317,n?stone:mat.brick)
            for(let y of [.247,h-.663])B(X,y,.113,.53,.151,.419,pale)
         }
         const count=!i&&!n?2:3,inners=count===2?[1,1]:[.609,1,.609]
         const size=(w-.754-.229*(count-1))/inners.reduce((s,v)=>s+v,0)
         let left=-w*.5+.377
         for(let t of inners){
            const width=size*t
            windowBay(a,left+width*.5,.236,.177,width,h-.926,iron,5)
            left+=width
            if(left<w*.5-.477){
               B(left+.114,h*.458,.143,.23,h-.611,.247,n?pale:mat.brick)
               left+=.229
            }
         }
         for(let [y,W,H,D,c] of [[h-.536,w+.054,.141,.501,mat.stone],[h-.301,w+.019,.357,.337,n?stone:mat.brick],
            [h-.177,w+.241,.138,.448,mat.stone],[h-.067,w+.383,.093,.572,pale],[h+.022,w+.461,.094,.641,0x716860]]){
            B(0,y,.086,W,H,D,c)
         }
         if(!n&&near)for(let j=-3;j<=3;j++)rosette(a,j*.498,h-.389,.258,.106,brick,salmon,7)
      })
   }
   for(let x of mains){
      B(x,26.93,.127,.821,.939,.473,mat.brick)
      B(x,27.432,.119,.969,.151,.544,red)
      B(x,27.557,.129,.412,.153,.429,marl)
      a.k.sphere(x,27.856,.127,.26,.267,.26,red)
      if(!far)for(let s of S)B(x+s*.716,26.854,.164,.453,.329,.197,salmon)
   }
   for(let s of S){
      B(s*10.1,32.15,-4.178,.829,4.033,1.127,mat.brick)
      B(s*10.1,34.103,-4.179,1.011,.309,1.331,red)
      B(s*10.1,34.399,-4.177,.68,.324,.811,mat.brick)
   }
   if(near)for(let j=-6;j<=6;j++){
      B(j*1.644,33.364,-4.176,.144,.335,.212,red)
      rosette(a,j*1.644,33.565,-4.062,.189,marl,salmon,7)
   }
}

function shell(a){
   const {B,P,G,mat,near,far,panel}=a
   // The west wall rises above a lower neighbour. On the east the
   // 18th Street extension reaches around the adjoining parcel.
   B(-10.646,13.288,-28.347,.263,35.529,56.279,mat.brick)
   B(10.665,13.456,-16.803,.257,35.371,33.211,mat.brick)
   B(18.156,13.399,-33.584,14.556,35.382,.247,mat.brick)
   B(25.523,13.426,-45.089,.251,35.287,23.117,mat.brick)
   B(7.458,13.163,-56.564,36.369,35.456,.314,mat.brick)
   for(let s of S){
      const x=s*10.677
      panel([[x,30.691,-.491],[x,33.18,-4.182],[x,33.18,-13.706],[x,30.687,-13.706]],mat.brick,s<0)
      B(x,31.197,-23.641,.217,.334,20.641,pale)
   }
   B(.006,33.015,-8.967,21.37,.284,9.752,mat.zinc)
   B(0,32.116,-13.617,21.346,2.46,.317,mat.brick)
   B(.004,30.916,-23.604,21.381,.329,19.704,mat.zinc)
   B(7.436,30.881,-45.084,36.337,.301,23.324,mat.zinc)
   B(-8.182,35.677,-6.992,4.143,8.021,5.696,mat.zinc)
   B(-8.199,39.716,-6.981,4.453,.231,5.957,0x4f5251)
   B(-7.047,32.982,-53.104,6.846,4.507,6.419,mat.brick)
   B(-7.056,35.261,-53.107,7.018,.177,6.612,pale)
   if(!near){
      B(.031,13.282,-16.749,20.979,34.92,33.077,mat.brick)
      B(7.439,13.147,-44.923,35.959,34.877,22.684,mat.brick)
   }else{
      B(.021,25.864,-16.802,21.114,9.533,33.135,cream)
      B(7.393,25.893,-44.876,36.014,9.571,22.761,cream)
      for(let [x,z,w,d] of [[-10.493,-28.219,.101,56.127],[10.471,-16.961,.115,33.603],[18.107,-33.747,15.187,.102],
         [25.316,-45.133,.119,22.641],[7.497,-56.351,36.019,.136]]){
         B(x,10.537,z,w,21.083,d,cream)
      }
   }
   if(far)return
   for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const x=-7.525+i*6.889,z=-37.892-j*7.136
      B(x,31.165,z,4.971,.297,3.953,0x454a48)
      B(x,31.491,z,4.694,.457,3.621,mat.zinc)
      if(near)for(let n=-2;n<=2;n++)B(x+n*.857,31.757,z,.069,.151,3.717,mat.metal)
   }
   if(near){
      for(let i=0;i<4;i++){
         const z=-17.631-i*4.024
         B(5.83,31.821,z,3.117,1.51,2.781,mat.zinc)
         for(let s of S){
            a.cylinder(5.834+.724*s,32.586,z,1.222,.127,1.222,iron,11)
            a.cylinder(5.834+.724*s,32.662,z,.357,.096,.357,steel,8)
         }
         B(-2.241,31.51,z,5.024,.801,1.994,mat.zinc)
         for(let n=-3;n<=3;n++)B(-2.235+n*.667,31.956,z,.037,.113,2.026,steel)
      }
      for(let s of S)B(s*6.172,31.31,-23.688,.115,.381,19.039,steel)
   }
}
function rear(a){
   const {B,P,G,R,mat,near,far}=a
   G(7.46,0,-56.727,pi,()=>{
      for(let j=0;j<=5;j++){
         const x=(j-2.5)*7.12
         B(x,13.935,.036,.729,33.773,.326,mat.brick)
         B(x,-2.186,.059,.817,1.462,.431,mat.stone)
         B(x,5.409,.073,.97,.513,.379,stone)
         for(let y of [6.372,15.984,16.365,25.024,26.181,30.447])B(x,y,.118,.949,.166,.416,mat.stone)
         if(near){
            for(let y of [11.251,21.116])rosette(a,x,y,.191,.22,marl,salmon,7)
            for(let n=0;n<6;n++)B(x,-1.328+n*1.141,.089,.79,.257,.371,0xae8c72)
         }
      }
      for(let i=-2;i<=2;i++){
         const x=i*7.12
         if(i===1||i===2){
            const w=i===2?4.179:6.024
            B(x,1.091,.062,w,7.357,.292,iron)
            B(x,.318,.251,w-.286,5.632,.123,0x626261)
            for(let s of S)B(x+s*(w*.5-.219),.527,.306,.111,6.041,.166,slate)
            if(near)for(let j=0;j<23;j++)B(x,-2.289+j*.23,.318,w-.461,.056,.043,0x474747)
            B(x,4.034,.228,w-.417,1.496,.121,mat.glass)
            for(let t=-2;t<=2;t++)B(x+t*.878,4.012,.322,.061,1.511,.112,iron)
         }else for(let t=-1;t<=1;t++){
            const u=x+2.127*t,door=!t&&i===0||i===-2&&t===-1
            B(u,1.093,.058,2.107,7.307,.091,door?0x614136:0x424647)
            B(u,1.057,.146,1.881,door?6.913:5.782,.103,mat.glass)
            B(u,3.126,.229,1.931,.137,.191,door?walnut:iron)
            B(u,-1.751,.212,1.947,1.433,.124,door?wood:iron)
            if(door)B(u,.524,.258,.093,6.341,.113,walnut)
            if(near){
               B(u,-1.012,.219,2.077,.157,.217,grey)
               for(let s of S)B(u+s*.542,3.927,.217,.048,1.511,.084,iron)
               if(!door)for(let q=-7;q<=7;q++)B(u+.106*q,-1.754,.282,.039,1.132,.063,slate)
            }
         }
         for(let j=1;j<=5;j++){
            const y=j===5?26.317:decks[j]+.403,h=(j===5?30.028:j===4?24.247:decks[j+1]-.706)-y
            B(x,y-.111,.086,6.537,.196,.331,mat.stone)
            for(let t=-1;t<=1;t++){
               const u=x+t*2.099
               B(u,y+h*.5,.078,1.643,h,.131,mat.glass)
               if(!far){
                  for(let d of [.449,.804])B(u,y+h*d,.172,1.671,.074,.076,iron)
                  B(u,y+h+.111,.104,1.934,.227,.257,j===2||j===3?marl:stone)
               }
               if(near){
                  for(let s of S)B(u+s*.793,y+h*.5,.169,.089,h,.079,iron)
                  B(u,y+h+.147,.247,.241,.277,.143,pale)
               }
            }
         }
      }
      for(let y of [5.114,5.788,6.113,16.219,25.742,26.067,30.541,30.86,31.114]){
         B(0,y,.157,36.411,.229,.492,y<6||y>30?iron:y===16.219?red:mat.stone)
      }
      if(far)return
      for(let j=0;j<5;j++){
         const y=j===4?26.175:decks[j+1]+.191,x=7.12
         B(x,y,.778,6.188,.164,1.257,iron)
         for(let h of [.155,1.116])B(x,y+h,1.366,6.19,.073,.073,iron)
         for(let s of S)R(x+s*3.04,y,1.356,x+s*3.04,y+1.113,1.356,.047,iron)
         for(let n=-18;n<=18;n++)R(x+n*.161,y+.123,1.367,x+n*.161,y+1.107,1.367,.018,iron,5)
         if(j===4)continue
         let H=(j===3?26.175:decks[j+2]+.191)-y
         const q=j%2===0?1:-1
         for(let d of [.424,1.039]){
            for(let v of [0,.909])R(x-q*2.054,y+v,d,x+q*2.054,y+v+H,d,.043,iron)
         }
         for(let i=0;i<20;i++){
            const t=(i+.5)/20
            B(x+q*4.108*(t-.5),y+t*H,.761,.242,.058,.722,iron)
         }
      }
   })
}

function level(a,j){
   const {B,mat,layer,k}=a
   const y=decks[j],top=decks[j+1],h=top-y-.249,p=layer(j)
   function slab(x0,z0,x1,z1,v,ceiling=false){
      const w=x1-x0,d=z1-z0,x=(x0+x1)*.5,z=(z0+z1)*.5
      if(ceiling)p.box(x,v-.258,z,w-.003,.061,d-.003,0xece8da)
      else B(x,v-.114,z,w,.228,d,mat.floor)
   }
   function floor(v,slot,ceiling=false){
      const W=laneCentre-gap,E=laneCentre+gap
      slab(-10.526,-56.419,25.421,-33.537,v,ceiling)
      if(!slot)slab(-10.512,-33.537,10.551,-.103,v,ceiling)
      else{
         slab(-10.512,-33.537,W,-.103,v,ceiling)
         slab(E,-33.537,10.551,-.103,v,ceiling)
         slab(W,-33.537,E,exit,v,ceiling)
         slab(W,entry-comb,E,-.103,v,ceiling)
      }
   }
   floor(y,j>0)
   floor(top,j<3,true)
   if(j===3)floor(top,false)
   // Skirting, dado and iron storefront returns. The shelves are set
   // in front of the wainscot rather than floating against the shell.
   for(let [x,z,w,d] of [[-10.417,-28.219,.113,56.138],[10.387,-16.961,.109,33.573],[18.02,-33.835,14.726,.126],
      [25.239,-45.07,.106,22.547],[7.473,-56.237,35.957,.083]]){
      p.box(x,y+.139,z,w,.279,d,walnut,WOOD)
      p.box(x,y+h-.493,z,w,.117,d,0xbbab93,WOOD)
   }
   for(let s of S){
      const x=s*3.419
      p.box(x,y+h-.168,-28.139,.411,.323,55.609,linen)
      if(j===3)p.box(x,y+h-.461,-45.086,.243,.283,21.526,0xe9e0cb)
   }
   for(let z of floorPosts){
      if(z> -23.6&&z< -8.4){
         p.box(-2.799,y+h-.117,z,15.328,.232,.316,0xede7d8)
      }else{
         const extension=z< -34
         p.box(extension?7.41:0,y+h-.127,z,extension?35.991:20.952,.247,.321,0xe9e5d6)
      }
      if(z< -35)for(let x of [11.216,18.561])p.box(x,y+h-.228,z,.391,.328,6.743,linen)
   }
   for(let [x,z,r] of lists[j].columns){
      if(!floorPosts.includes(z))continue
      p.pill(x,y+h*.5,z,.317,h,.317,white)
      p.pill(x,y+.531,z,.402,.881,.402,0xe8e1cf)
      p.pill(x,y+.151,z,.453,.297,.453,0x253832)
      p.pill(x,y+.381,z,.437,.093,.437,pale)
      p.pill(x,y+.974,z,.416,.053,.416,pale)
      p.pill(x,y+1.047,z,.404,.071,.404,linen)
      p.pill(x,y+h-.647,z,.412,.283,.412,cream)
      p.pill(x,y+h-.541,z,.536,.097,.536,linen)
      p.box(x,y+h-.446,z,.592,.137,.586,0xe1d9c4)
      p.box(x,y+h-.329,z,.717,.117,.712,pearl)
      if(a.eco)continue
      for(let i=0;i<8;i++){
         const t=i*pi/4
         p.ball(x+.194*sin(t),y+h-.693,z+.194*cos(t),.076,.181,.082,0xe7dac2,WHITE,t,.38)
      }
      for(let d of [.479,.933,1.167,h-.891])p.pill(x,y+d,z,.393,.042,.393,0xbfa788)
      for(let i=0;i<12;i++){
         const t=i*pi/6
         p.pill(x+.146*sin(t),y+(h+.253)*.5,z+.146*cos(t),.043,h-2.081,.043,cream)
         p.ball(x+.202*sin(t),y+.731+.059*sin(3*t),z+.202*cos(t),.079,.253,.062,linen,WHITE,t,0,.532)
      }
   }
   // Front display windows, veneered clerk counter and two security posts.
   if(j===0){
      for(let x of [-5.281,6.801]){
         const w=x<0?2.84:5.832
         p.box(x,.431,-.671,w,.851,.856,0x503d2c,WOOD)
         p.box(x,.891,-.677,w+.061,.079,.927,oak,WOOD)
         p.box(x,1.337,-1.033,w-.112,.843,.147,0x303631)
         const n=x<0?7:15
         for(let i=0;i<n;i++){
            const u=x+.362*(i-(n-1)*.5)
            p.item('box',u,1.142,-.483,.274,.411,.039,white,COVER,(i*7+2)%64,0,-.09)
            p.item('box',u,1.583,-.837,.271,.405,.043,white,COVER,(i*11+5)%64,0,-.062)
         }
         p.plaque(21,x,1.919,-.924,w*.79,.336,.081)
      }
      for(let x of [-2.729,-.887,.887,2.729]){
         postFrame(p,x,0,-1.884)
      }
      for(let i=0;i<5;i++)register(a,j,-6.679,-12.147-i*2.024,half,i)
      p.plaque(5,-6.682,3.349,-11.068,2.121,.362,.087)
      for(let s of S)p.rod(-6.682+s*.789,3.502,-11.068,-6.682+s*.789,5.983,-11.068,.018,iron)
   }
}
function postFrame(p,x,y,z){
   p.box(x,y+.075,z,.137,.15,.524,slate,STEEL)
   for(let s of S)p.box(x,y+.773,z+s*.198,.074,1.477,.071,0xa8a59a,STEEL)
   p.box(x,y+.373,z,.08,.448,.371,0x666666,STEEL)
   p.box(x,y+1.497,z,.076,.089,.438,grey,STEEL)
   p.box(x,y+1.549,z,.056,.022,.156,0x67be9a,LAMP)
}
function register(a,j,x,z,yaw,index){
   const p=a.layer(j)
   a.G(x,decks[j],z,yaw,()=>{
      p.box(0,.462,0,2.007,.919,.938,wood,WOOD)
      p.box(0,.947,0,2.024,.083,1.057,0xc5ae8c)
      p.box(0,.064,0,2.021,.126,.954,brown,WOOD)
      p.box(0,.504,.469,1.813,.62,.048,walnut,WOOD)
      p.box(0,.513,.503,1.728,.542,.043,ochre,WOOD)
      p.plaque(index%2?16:20,0,.524,.541,1.372,.188)
      terminal(p,-.25,.99,-.127)
      p.box(.451,1.042,.32,.211,.102,.172,slate,STEEL,0,-.296)
      p.box(.455,1.094,.332,.127,.014,.073,0x9bdfda,SHADE,0,-.296)
      for(let i=0;i<4;i++){
         p.item('box',-.749+i*.17,1.137,.316,.136,.224,.046,white,COVER,(16+i+index*7)%64,0,-.19)
      }
      p.pill(.683,1.068,-.207,.112,.168,.112,green)
      for(let i=0;i<5;i++)p.rod(.694,1.106,-.201,.641+i*.021,1.219+(i%3)*.018,-.199,.008,i%2?wood:navy)
   })
}
function terminal(p,x,y,z){
   p.box(x,y+.034,z,.337,.061,.231,ink,STEEL)
   p.box(x,y+.166,z,.087,.213,.083,iron,STEEL)
   p.box(x,y+.32,z,.493,.279,.052,black,STEEL,0,.171)
   p.box(x,y+.322,z-.038,.457,.247,.027,0x2f555e,SHADE,0,.171)
   p.box(x,y+.042,z-.209,.357,.031,.149,ink,GRILLE)
   for(let i=0;i<5;i++)p.box(x-.036,y+.238+i*.038,z-.059+i*.006,.321,.012,.004,i%2?paper:0x7ca3a5,SHADE)
}
function lighting(a,j){
   const p=a.layer(j),base=decks[j],top=decks[j+1]-.292
   const height=base+(j===0?4.161:3.184)
   for(let i=0;i<13;i++)for(let n=-2;n<=7;n++){
      const x=n*3.424+.052,z=-2.133-i*4.233
      if(x>9.879&&z> -34.125||x>4.74&&z< -8.17&&z> -23.96)continue
      if(j===3&&z< -38&&x<5.1)continue
      if(j===1&&x< -4&&z< -9.7&&z> -21.243)continue
      const y=height+(j===1&&z> -9?.127:0)
      p.rod(x,y+.197,z,x,top-.01,z,.011,brass,GOLD)
      p.pill(x,y+.244,z,.208,.113,.208,brass,GOLD)
      p.pill(x,y+.169,z,.308,.076,.308,brass,GOLD)
      p.ball(x,y,z,.489,.374,.489,0xfff4d5,LAMP)
      p.pill(x,y+.088,z,.482,.019,.482,brass,GOLD)
      if(!a.eco){
         p.pill(x,y-.197,z,.141,.051,.141,brass,GOLD)
         p.pill(x,top-.057,z,.237,.052,.237,brass,GOLD)
      }
   }
   for(let x of [-8.621,-1.117,1.697,13.746,21.793]){
      const z=x<10?-.297:-33.922
      p.rod(x,top-.54,z,x,top-.54,-55.971,x<0?.189:.124,0xe3ddd0)
      p.rod(x+.317,top-.336,z,x+.317,top-.336,-56.059,.041,0x963a26)
      for(let i=0;z-i*4.078> -55.497;i++){
         const u=z-i*4.078-.271
         p.pill(x,top-.54,u,x<0?.394:.267,.069,x<0?.394:.267,grey,STEEL,0,half)
         p.box(x,top-.264,u,.048,.556,.044,steel,STEEL)
         p.pill(x+.317,top-.413,u,.086,.104,.086,brass,GOLD)
      }
   }
   for(let z of [-7.558,-23.926,-33.128,-46.519]){
      const wide=z< -34
      p.rod(-10.407,top-.841,z,wide?25.361:10.411,top-.841,z,.13,0xeee5ce)
      for(let x=-9.322;x<(wide?24.128:9.731);x+=2.889)p.pill(x,top-.841,z,.293,.103,.293,0xcec5b4,STEEL,0,0,half)
   }
}

function trim(a,j){
   const p=a.layer(j),y=decks[j],h=decks[j+1]-y-.279
   for(let i of [0,1,2,3,4]){
      const x=i===0?-10.389:i===1?10.389:i===2?7.437:i===3?25.221:18.127
      const z=i<2?i===0?-28.319:-16.944:i===2?-56.232:i===3?-45.156:-33.837
      const angle=[half,-half,0,-half,pi][i],w=[56.033,33.401,35.905,22.186,14.274][i]
      a.G(x,y,z,angle,()=>{
         p.box(0,h*.5,0,w,h,.071,j===2?0xe1d0a4:0xe7d5c3,GRAIN)
         const y0=i===0&&j===1?1.244:2.789
         p.box(0,.617,.056,w-.041,1.236,.081,0x523125,WOOD)
         p.box(0,1.241,.101,w-.027,.098,.103,walnut,WOOD)
         for(let d of [h-.326,h-.222,h-.15])p.box(0,d,.072,w-.073,.101,.106,0xd8bf99)
         const n=round(w/3.356)
         for(let q=0;q<n;q++){
            const u=(q+.5-n*.5)*w/n
            const lz=z-sin(angle)*u
            if(j===1&&i===0&&lz< -9.61&&lz> -21.143||j===3&&i===2&&abs(x+u)<6.521)continue
            const H=h>5?.967:.724,W=H*.679
            const v=min(h-.937,max(3.46,y0+.847))
            p.box(u,v,.06,W+.153,H+.154,.051,0x664733,WOOD)
            p.box(u,v,.093,W+.086,H+.089,.033,paper)
            p.item('box',u,v,.121,W,H,.026,white,COVER,j===2?32+q%8:(q*29+j*17+i*5)%64)
            if(!a.eco){
               p.box(u,v+H*.5+.167,.269,.411,.058,.133,brass,GOLD)
               p.bar(u,v+H*.5+.117,.076,u,v+H*.5+.149,.278,.014,brass,GOLD)
               p.box(u,v+H*.5+.134,.272,.299,.031,.057,brilliant,SHADE)
            }
         }
      })
   }
   for(let z of [-25.567,-36.041,-47.813]){
      if(j===3&&z< -35)continue
      const x=0,v=y+3.171
      p.plaque(z> -26?j:j===2?15:z< -44?9:j===1?12:7,x,v,z,2.788,.348,.059)
      for(let s of S)p.bar(x+s*1.061,v+.142,z,x+s*1.061,y+h-.071,z,.012,brass,GOLD)
   }
   if(j===1){
      // Pleated drapes flank the three double lights over the square.
      for(let x of [-9.619,-6.793,-3.851,-2.901,-.488,.488,2.901,3.841,6.817,9.612]){
         for(let i=-3;i<=3;i++)p.pill(x+i*.073,y+(h+.411)*.5,-.346-.036*cos(1.6*i),.127,h-.552,.147,i%2?0x4c5543:0x666b54,CLOTH)
         p.box(x,y+.919,-.431,.616,.09,.064,0xb49b65,GOLD)
      }
      for(let x of [-6.811,0,6.811])p.rod(x-2.919,y+h-.132,-.353,x+2.919,y+h-.132,-.353,.037,brass,GOLD)
   }
   if(j<3){
      const x=3.422,z=-5.887,v=y+(j===0?3.286:2.929)
      p.box(x,v,z,1.211,2.271,.06,j===1?0x9f7849:paper)
      p.item('box',x,v+.266,z+.047,1.049,1.512,.043,cream,COVER,[48,31,32][j])
      p.plaque(j===0?19:j===1?4:2,x,v-.799,z+.06,1.121,.27,.042)
      for(let d of [-1.137,1.137])p.rod(x-.643,v+d,z,x+.643,v+d,z,.027,walnut,WOOD)
      for(let s of S)p.bar(x+s*.459,v+1.117,z,x+s*.459,y+h-.01,z,.012,brass,GOLD)
   }
}

function bookcase(a,p,t,j){
   const {w,d,n,yaw,double,h,id}=t
   const stepY=.319,count=floor((h-.228)/stepY),usable=(h-.233)/count
   const face=d*.5-.061,board=double?.332:.341,sideWidth=w/n
   const timber=j===2&&id%3===0?0x996436:id%2?wood:0x97592f
   p.box(0,h*.5,double?0:-.149,w-.023,h-.076,.046,0x34251c,WOOD)
   p.box(0,.071,0,w,.141,d-.052,walnut,WOOD)
   p.box(0,h,0,w+.039,.082,d+.044,timber,WOOD)
   p.box(0,h+.058,0,w+.078,.038,d+.057,oak,WOOD)
   for(let r=0;r<=n;r++){
      const end=r===0||r===n
      p.box((r-n*.5)*sideWidth,h*.5,0,end?.056:.037,h-.021,d,end?timber:oak,WOOD)
   }
   if(double)for(let s of S)p.box(0,h-.146,s*(d*.5-.033),w-.061,.131,.071,timber,WOOD)
   for(let r=0;r<count;r++)p.box(0,.144+r*usable,0,w-.028,.033,d+.014,oak,WOOD)
   const signsByFloor=[[0,9,11,7,21,22,23],[1,12,13,7,8,10],[2,15,2,2],[3,9,14,19,7]]
   const set=signsByFloor[j],section=set[id%set.length]
   for(let s of double?S:[1]){
      if(n>=3&&h>1.39){
         const center=w*.524
         p.plaque(section,0,h+.211,s*(d*.5-.077),min(center,2.282),.276,.071,s<0?pi:0)
      }
      for(let i=0;i<n;i++){
         const x=sideWidth*(i+.5-n*.5)
         for(let r=0;r<count;r++){
            const y=.165+r*usable,num=(r*19+i*9+id*11+j+47+(s+1)*7)
            const depth=board-.128-(num%7)*.005,height=usable-.048-(num%5)*.005
            p.item('box',x,y+height*.5,s*(face-depth*.5-.037),sideWidth-.061,height,depth,white,STOCK,num%16)
            if(a.eco?num%8===0:num%3===0){
               const tag=j===2?32+num%8:num%64
               const u=x+((num*17)%15-7)*.048
               const H=height-.023
               p.item('box',u,y+H*.5,s*(face+.003),H*.672,H,.038,white,COVER,tag,s<0?pi:0,-.069)
               if(!a.eco){
                  const u2=u+.124
                  p.item('box',u2,y+H*.478,s*(face-.018),.039,H*.941,.098,white,COVER,(tag+3)%64,s<0?pi:0,0,.063)
               }
            }
            if(num%13===0&&!a.eco){
               p.box(x-.363,y-.019,s*(d*.5+.014),.134,.033,.007,0xf2e9cb)
               p.box(x-.364,y-.016,s*(d*.5+.02),.069,.011,.007,ink)
            }
         }
      }
   }
}
function pile(p,x,y,z,tag,n=4,big=1,yaw=0){
   const w=.183*big,d=.265*big
   for(let i=0;i<n;i++){
      const u=x+sin(3.4*i+tag)*.007,v=z+cos(3.9*i+tag)*.004,h=.034*big,y1=y+i*h
      const angle=yaw+.032*sin(i+tag)
      p.item('box',u,y1+h*.5,v,w,d,h-.002,white,COVER,tag,angle,-half)
      if(p.near){
         p.box(u,y1+h*.503,v,w-.008,h*.761,d+.004,cream,PAGES,angle)
      }
   }
   return y+.034*n*big
}
function table(a,p,t,j){
   const {w,d,id,style}=t
   const h=j===2?.669:.789
   const width=w-.091,n=floor(width/.257),tint=j===2?[0x597767,0xd39946,0x9e513e][style]:id%2?wood:ochre
   p.box(0,.08,0,w-.242,.137,d-.213,walnut,WOOD)
   p.box(0,h*.516,0,w-.128,h-.141,d-.151,tint,WOOD)
   p.box(0,h-.044,0,w,.092,d,tint,WOOD)
   p.box(0,h-.102,0,w-.063,.039,d-.061,oak,WOOD)
   for(let s of S){
      p.box(0,h*.495,s*(d*.5-.061),w-.292,h*.567,.043,walnut,WOOD)
      p.box(0,h*.509,s*(d*.5-.045),w-.369,h*.46,.032,wood,WOOD)
      p.plaque(j===2?2:id%2?22:21,0,h*.509,s*(d*.5-.023),min(w-.574,1.456),.178,.027,s<0?pi:0)
   }
   const bridge=style===2?.149:style?.077:.022
   p.box(0,h+bridge*.5,0,w-.211,bridge,d*.459,tint,WOOD)
   for(let i=0;i<n;i++)for(let s of S){
      const x=width*(i+.5-n*.5)/n,z=s*(d*.5-.202)
      const number=(i*7+id*23+(s+1)*19+j*41)
      const tag=j===2?32+number%8:number%64
      const size=1.051+sin(number)*.059
      pile(p,x,h+.006,z,tag,a.eco?2:2+number%5,size,s<0?pi:0)
      const y=pile(p,x,h+.005+bridge,s*.16,tag,a.eco?1:1+number%3,.889,s<0?pi:0)
      if((i+id)%3!==1){
         p.item('box',x,y+.139,s*.168,.179,.264,.044,white,COVER,tag,s<0?pi:0,-.172)
      }else{
         p.box(x,y+.026,s*.161,.153,.053,.064,paper)
         p.box(x,y+.028,s*.199,.117,.028,.013,red)
      }
   }
   for(let s of S){
      p.box(s*(w*.5-.086),h+.243,0,.034,.479,.036,brass,GOLD)
      p.plaque(j===2?15:id%3===0?21:23,s*(w*.5-.086),h+.486,0,.586,.124,.025,half)
   }
}
function furniture(a,j){
   const q=lists[j],{k,G}=a
   for(let n=0;n<q.cases.length;n+=4)phase(k,function shelfAisle(){
      for(let c=n;c<min(n+4,q.cases.length);c++){
         const t=q.cases[c],p=a.layer(j+(t.z< -21?4:0))
         G(t.x,decks[j],t.z,t.yaw,()=>bookcase(a,p,t,j))
      }
   })
   for(let n=0;n<q.display.length;n+=3)phase(k,function islandTables(){
      for(let c=n;c<min(n+3,q.display.length);c++){
         const t=q.display[c],p=a.layer(j+(t.z< -21?4:0))
         G(t.x,decks[j],t.z,t.yaw,()=>table(a,p,t,j))
      }
   })
}

function flights(a,j){
   const {k,T,layer}=a
   // One real moving field of treads per flight. A matching ramp in
   // the movement controller avoids camera bob over individual risers.
   const p=layer(8),q=layer(j+1)
   for(let i=0;i<2;i++){
      const x=liftX[i],sign=i?1:-1
      const N=42,length=run/N
      const geo=new T.BoxGeometry()
      const pair=new T.InstancedBufferAttribute(new Float32Array(2*N),2)
      geo.setAttribute('kwItem',pair)
      const mesh=new T.InstancedMesh(geo,a.mat.furniture,N)
      mesh.name='Century Building · '+(i?'up':'down')+' · '+(j+1)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      const frame=k.frame().clone(),M=frame.clone(),world=frame.clone()
      for(let n=0;n<N;n++){mesh.setColorAt(n,new T.Color(0x545455));pair.setXY(n,GRILLE,-1)}
      const tick=seconds=>{
         const travel=(seconds*rate%run)*sign
         for(let n=0;n<N;n++){
            const d=((n+.5)*length+travel+run)%run
            const y=stairY(j,d)
            M.makeScale(lane+.017,.224,length-.006).setPosition(x,y-.099,entry-d)
            mesh.setMatrixAt(n,world.multiplyMatrices(frame,M))
         }
         mesh.instanceMatrix.needsUpdate=true
      }
      geo.addEventListener('dispose',()=>mesh.dispose())
      mesh.userData.bkTick=tick
      tick(0)
      k.parent.add(mesh)
      a.inst.riders.push({j,tick,mesh})
      for(let s of S){
         const X=x+s*(lane*.5+.121)
         const ends=[0,comb-.211,comb+.239,run-comb-.239,run-comb+.211,run]
         const heights=ends.map(d=>stairY(j,d))
         heights[1]+=.026;heights[2]-=.027;heights[3]+=.027;heights[4]-=.026
         for(let n=0;n<ends.length-1;n++){
            const u=ends[n],v=ends[n+1],y=heights[n],h=heights[n+1],z=entry-(u+v)*.5
            const len=hypot(v-u,h-y),angle=atan2(h-y,v-u),Y=(y+h)*.5
            p.box(X,Y+.379,z,.247,.961,len+.019,0x3e4549,STEEL,0,angle)
            p.box(X,Y+.129,z,.263,.269,len+.036,0xadb1b2,STEEL,0,angle)
            p.box(X,Y+.862,z,.196,.113,len+.049,0x657074,STEEL,0,angle)
            p.box(X-s*.116,Y+.243,z,.054,.036,len+.026,brass,GOLD,0,angle)
            p.rod(X,y+.979,entry-u,X,h+.979,entry-v,.068,black,STEEL)
            p.rod(X,y+.89,entry-u,X,h+.89,entry-v,.03,steel,STEEL)
         }
         for(let t of [0,1]){
            const z=t?exit:entry,y=decks[j+t],up=t?-1:1
            p.pill(X,y+.562,z,.884,.269,.884,0x2c2c2a,STEEL,0,0,half)
            p.pill(X,y+.564,z,.703,.291,.703,steel,STEEL,0,0,half)
            p.box(X,y+.45,z+up*.335,.201,.511,.146,slate,STEEL)
            p.ball(X,y+.537,z+up*.414,.083,.083,.069,i===t?0x9f3427:0x50ad6e,LAMP)
         }
      }
      const v=stairY(j,run)-stairY(j,0),d=run-2*comb
      p.box(x,decks[j]+v*.5-.402,entry-run*.5,1.746,.552,hypot(d,v)+.052,pearl,STEEL,0,atan2(v,d))
      p.box(x,decks[j+1]-.39,exit+.637,1.734,.531,1.453,stone,STEEL)
      for(let t of [0,1]){
         const y=decks[j+t],z=t?exit:entry,dir=t?-1:1
         const side=t?q:p
         side.box(x,y+.009,z+dir*.43,lane+.201,.029,.823,0x9da2a1,GRILLE)
         side.box(x,y+.027,z+dir*.208,lane+.194,.016,.081,0xe0b149,GOLD)
         side.item('box',x,y+2.761,z+.033*dir,1.12,.266,.069,green,i?UP:DOWN,i?17:18,t?pi:0)
         for(let s of S)side.bar(x+s*.468,y+2.866,z,x+s*.468,decks[j+t+1]-.51,z,.013,iron)
      }
   }
   // Landing rails and opaque kickboards protect each accessible ledge.
   for(let s of S){
      const x=laneCentre+(gap-.061)*s,y=decks[j+1],z0=entry-comb,z1=exit
      q.box(x,y+.158,(z0+z1)*.5,.114,.316,z0-z1,iron,STEEL)
      for(let h of [.344,.691,1.093])q.rod(x,y+h,z0,x,y+h,z1,.03,0x98978f,STEEL)
      for(let n=0;n<=13;n++){
         const z=z0+(z1-z0)*n/13
         q.rod(x,y,z,x,y+1.092,z,.036,slate,STEEL)
      }
   }
   if(j===2){
      const u=laneCentre-gap,v=laneCentre+gap,y=decks[3],z=entry-comb
      q.box(laneCentre,y+.146,z,2*gap,.291,.111,iron,STEEL)
      for(let h of [.388,.711,1.079])q.rod(u,y+h,z,v,y+h,z,.031,steel,STEEL)
      for(let n=-2;n<=2;n++){
         const x=laneCentre+n*.718
         q.rod(x,y,z,x,y+1.091,z,.034,slate,STEEL)
      }
   }
}

function seats(a,j){
   const p=a.layer(j),q=lists[j],y=decks[j]
   for(let k=0;k<q.chairs.length;k+=12)phase(a.k,function chairRow(){
      for(let i=k;i<min(k+12,q.chairs.length);i++){
         const {x,z,yaw,small}=q.chairs[i],events=j===3
         const height=small&&!events?.334:.456,r=small&&!events?.171:.217
         a.G(x,y,z,yaw,()=>{
            const color=events?0x333433:small?[0x39756d,0xb15334,0xd19b3e,0x4b6587][i%4]:0x29423c
            p.box(0,height-.043,0,r*2,.081,2*r,color,CLOTH)
            for(let s of S){
               p.rod(r*s*.777,.02,r*.767,r*s*.732,height-.044,r*.676,.022,events?iron:walnut,events?STEEL:WOOD)
               p.rod(r*s*.798,.02,-r*.739,r*s*.856,height+.369,-r*.946,.024,events?iron:walnut,events?STEEL:WOOD)
            }
            p.box(0,height+.264,-r*.923,r*1.831,.254,.059,color,CLOTH,0,-.112)
            if(!events){
               p.box(0,height+.398,-r*.991,r*2,.041,.077,small?color:wood,WOOD)
               if(!small)for(let s of S)p.box(r*s*.929,height+.112,.022,.048,.046,.473,wood,WOOD)
            }
         })
      }
   })
   phase(a.k,function readingTables(){for(let t of q.tables){
      const {x,z,small,id}=t,h=small?.556:.711,r=small?.812:.951
      p.pill(x,y+.038,z,.541,.063,.541,iron,STEEL)
      p.pill(x,y+h*.5,z,.097,h-.064,.097,brass,GOLD)
      p.pill(x,y+h-.024,z,r,.066,r,small?0x957651:wood,WOOD)
      p.pill(x,y+h+.012,z,r-.037,.036,r-.037,small?0xe3c581:oak,WOOD)
      if(!small&&id%4!==1){
         const u=x-.19,v=z+.132
         p.item('cup',u,y+h+.118,v,.093,.157,.093,white,PORCELAIN)
         p.pill(u,y+h+.203,v,.103,.02,.103,cream)
         p.pill(u,y+h+.123,v,.092,.071,.092,0x8b693c,GRAIN)
         p.pill(u,y+h+.129,v+.046,.043,.011,.043,green,0,0,half)
      }
      if(id%3!==2)pile(p,x+.119,y+h+.037,z-.126,(id*13+21)%64,1,1.191,-.346)
      else p.pill(x+.143,y+h+.061,z,.163,.041,.163,paper,PORCELAIN)
   }})
}
function cafeHall(a){
   const j=1,p=a.layer(j),y=decks[j]
   // Author frieze painted with individual silhouettes. More than a
   // flat mesh, the mahogany surround, rails and trim hold the panels.
   p.box(-10.361,y+2.614,-15.148,.094,2.817,10.253,wood,WOOD)
   for(let i=0;i<9;i++)a.G(-10.284,y+3.019,-10.751-i*1.092,half,()=>{
      const coat=[0x34534f,0x583635,0x44403f,0x7e623f,0x2e3a4d][i%5]
      const face=[0xecc093,0xae7953,0xc79475,0xc29b76,0xefcd94][i%5]
      const flip=i%2?-1:1
      p.box(0,0,0,1.049,1.59,.052,i%2?0x987045:0x74522f,MURAL)
      p.box(0,0,.03,1.011,1.533,.047,i%2?0xac9e72:0xb8814f,MURAL)
      p.ball(0,-.466,.056,.87,.61,.072,coat,MURAL,0,0,.041*flip)
      p.box(0,-.147,.078,.184,.266,.047,face,MURAL)
      p.ball(-.021*flip,.202,.058,.493,.587,.123,i%2?walnut:iron,MURAL)
      p.ball(.063*flip,.129,.102,.368,.487,.092,face,MURAL)
      p.ball(.249*flip,.131,.132,.072,.109,.053,face,MURAL)
      p.ball(.133*flip,.174,.149,.046,.034,.027,ink,MURAL)
      p.ball(.13*flip,.017,.152,.121,.032,.022,brown,MURAL)
      if(i%3===0)p.ball(.074*flip,-.061,.144,.281,.179,.037,0xede1c2,MURAL)
      p.box(-.127*flip,-.372,.114,.117,.348,.023,cream,MURAL,0,0,.46*flip)
      p.box(.096*flip,-.358,.117,.099,.326,.027,cream,MURAL,0,0,-.298*flip)
   })
   for(let d of [2.174,3.871])p.box(-10.161,y+d,-15.136,.305,.149,10.176,walnut,WOOD)
   p.box(-9.731,y+.479,-15.129,1.413,.953,10.169,wood,WOOD)
   p.box(-9.726,y+.998,-15.132,1.477,.096,10.236,stone)
   p.box(-6.953,y+.444,-15.171,1.207,.882,9.82,0x765334,WOOD)
   p.box(-6.955,y+.89,-15.169,1.261,.114,9.889,0xac9d89,GRAIN)
   for(let n=0;n<9;n++){
      const z=-10.837-n*1.081
      p.box(-6.341,y+.447,z,.074,.649,.961,walnut,WOOD)
      p.box(-6.291,y+.453,z,.047,.594,.919,0x7d4b2c,WOOD)
      if(n%2===0){
         p.rod(-6.807,y+3.199,z,-6.807,y+4.307,z,.019,steel)
         p.item('cup',-6.807,y+3.076,z,.433,.314,.433,0xf5da9d,SHADE,0,0,pi)
         p.ball(-6.806,y+2.934,z,.186,.141,.186,brilliant,LAMP)
      }
   }
   p.plaque(4,-6.384,y+2.664,-15.421,5.109,.48,.087,half)
   for(let s of S)p.rod(-6.377,y+2.811,-15.421+s*2.301,-6.377,y+4.381,-15.421+s*2.301,.019,steel)
   a.G(-6.927,y+.96,-11.287,half,()=>terminal(p,0,0,0))
   for(let t=0;t<2;t++){
      const z=-13.617-3.076*t
      p.box(-9.413,y+1.318,z,.64,.516,1.171,0x999694,STEEL)
      p.box(-9.041,y+1.314,z,.136,.383,1.024,black,GLASS)
      p.box(-9.023,y+1.157,z,.31,.059,1.054,grey,GRILLE)
      for(let r=-2;r<=2;r++){
         const v=z+r*.21
         p.pill(-9.443,y+1.728,v,.121,.266,.121,white,PORCELAIN)
         p.pill(-9.423,y+1.849,v,.126,.018,.126,paper)
         if(r%2===0){
            p.rod(-8.941,y+1.477,v,-8.927,y+1.377,v,.038,steel)
            p.item('cup',-8.911,y+1.249,v,.104,.129,.104,cream,PORCELAIN)
         }
      }
   }
   for(let r=0;r<24;r++){
      const z=-17.523-r*.101
      p.item('bottle',-9.264,y+1.229,z,.084,.337,.084,[0x3f2920,0x718071,0xaa7751][r%3],GLASS)
      p.pill(-9.264,y+1.171,z,.089,.137,.089,linen)
      p.pill(-9.264,y+1.404,z,.049,.047,.049,brass,GOLD)
   }
   // The pastry counter has a fan of plated goods, cup stacks and
   // individual display cards at the edge of each glass shelf.
   for(let n=0;n<3;n++){
      const h=y+.993+n*.231
      p.box(-6.919,h,-14.874,.917,.048,4.681,0xa29a89,STEEL)
      for(let i=0;i<9;i++){
         const z=-12.809-.516*i
         p.pill(-6.821,h+.044,z,.434,.03,.434,white,PORCELAIN)
         p.pill(-6.821,h+.107,z,.347,.111,.347,[0x815231,0xdaaa66,0xbfa382][(i+n)%3],CAKE)
         p.pill(-6.821,h+.169,z,.353,.037,.353,i%2?0x5e3225:0xf3c975,CAKE)
         if(n!==0)for(let t=0;t<5;t++)p.ball(-6.821+.11*cos(t*1.256),h+.202,z+.11*sin(t*1.256),.041,.042,.041,i%2?paper:plum,CAKE)
         p.box(-6.443,h+.05,z,.012,.083,.18,cream,0,half*.0)
      }
   }
   p.box(-6.919,y+1.769,-14.875,.993,.058,4.761,steel,STEEL)
   for(let i=-2;i<=2;i++)p.rod(-6.421,y+.929,-14.873+i*1.166,-6.421,y+1.772,-14.873+i*1.166,.023,steel)
   for(let n=0;n<5;n++){
      const z=-18.021-n*.266
      p.item('cup',-6.913,y+1.102,z,.149,.286,.149,cream,PORCELAIN)
      for(let d=0;d<6;d++)p.pill(-6.913,y+1.224+d*.016,z,.149,.014,.149,paper)
   }
}
function kids(a){
   const p=a.layer(2),y=decks[2]
   for(let i=0;i<12;i++){
      const x=-8.811+i*1.613,h=y+2.641+(i%3)*.211,z=-4.087-.184*sin(i*2.7)
      const c=[0x357996,0xf3b341,0x8d5542,0x397553,0x9a4174][i%5]
      p.rod(x,h+.101,z,x,y+4.681,z,.007,stone)
      for(let n=0;n<5;n++){
         const angle=1.2566*n+.338
         p.box(x+sin(angle)*.076,h+cos(angle)*.076,z,.143,.401,.047,c,GRAIN,0,0,-angle)
      }
   }
   p.plaque(2,.169,y+2.914,-8.853,3.212,.481,.087)
   for(let s of S)p.rod(.169+s*1.319,y+3.08,-8.851,.169+s*1.319,y+4.673,-8.851,.013,brass)
   for(let z of [-8.017,-14.204,-20.524,-26.722]){
      const x=-7.868,h=y+1.877
      p.box(x,h,z,.377,.421,.511,0xb15734,WOOD)
      for(let s of S)p.box(x+s*.109,h+.279,z,.088,.416,.647,navy,WOOD,0,0,s*.661)
      p.box(x,h,z+.276,.17,.251,.031,0xd6aa56,WOOD)
      for(let s of S)p.box(x+.194,h+.023,z+.139*s,.034,.153,.147,0xe3cb83,WOOD)
   }
}
function event(a){
   const p=a.layer(3),y=decks[3]
   p.box(0,y+.19,-53.329,12.67,.374,4.379,walnut,WOOD)
   p.box(0,y+.382,-53.336,12.771,.062,4.403,0x70624c,CLOTH)
   p.box(0,y+2.176,-55.477,11.764,3.612,.176,0x15372d,CLOTH)
   for(let n=0;n<7;n++)for(let i=0;i<4;i++){
      const x=(i-1.5)*2.693+(n%2?.212:-.212)
      p.plaque(16,x,y+.706+n*.473,-55.377,2.171,.291,.032)
   }
   for(let s of S){
      for(let i=0;i<9;i++)p.pill(s*(5.937+i*.17),y+2.021,-55.416,.273,3.853,.318,i%2?0x253e2e:0x163527,CLOTH)
      p.box(5.64*s,y+2.396,-52.087,.48,.682,.389,black,STEEL)
      p.pill(5.64*s,y+2.298,-51.889,.296,.043,.296,iron,GRILLE,0,half)
      p.rod(5.64*s,y+.401,-52.087,5.64*s,y+2.077,-52.087,.034,black)
      p.rod(s*4.153,y+4.261,-55.126,s*4.153,y+4.279,-50.168,.058,black)
   }
   p.box(-3.712,y+1.009,-52.177,.782,1.203,.527,0x6b422d,WOOD)
   p.box(-3.712,y+1.639,-52.178,.897,.091,.588,walnut,WOOD,0,-.223)
   p.plaque(19,-3.712,y+1.206,-51.903,.705,.142,.055)
   p.rod(-3.462,y+1.622,-52.211,-3.638,y+1.986,-52.306,.012,black)
   p.ball(-3.638,y+1.989,-52.306,.07,.091,.07,black)
   p.box(.879,y+1.117,-52.427,3.831,.087,.957,oak,WOOD)
   p.box(.879,y+.751,-51.94,3.849,.759,.061,green,FLEX)
   p.plaque(16,.879,y+.815,-51.897,2.837,.354,.047)
   for(let i=0;i<3;i++){
      const x=-.331+i*1.241
      p.box(x,y+.833,-53.266,.639,.221,.511,iron,CLOTH)
      p.box(x,y+1.194,-53.494,.581,.664,.166,iron,CLOTH)
      for(let s of S)p.rod(x+s*.257,y+.401,-53.409,x+s*.249,y+.948,-53.399,.041,steel)
      pile(p,x+.223,y+1.164,-52.283,11+i*9,4)
      p.item('bottle',x-.19,y+1.279,-52.41,.074,.212,.074,0x6d9da8,GLASS)
      p.rod(x,y+1.16,-52.576,x,y+1.477,-52.707,.009,ink)
      p.ball(x,y+1.49,-52.714,.057,.051,.073,black,CLOTH)
   }
   for(let i=0;i<8;i++){
      const x=(i-3.5)*1.483
      p.rod(x,y+4.182,-49.728,x,y+4.13,-54.734,.033,iron)
      for(let j=0;j<4;j++){
         const z=-40.773-3.372*j
         p.rod(x,y+4.396,z,x,y+4.072,z,.021,steel)
         p.pill(x,y+3.942,z,.243,.321,.243,black,STEEL,0,.469)
         p.pill(x,y+3.804,z-.079,.201,.047,.201,brilliant,LAMP,0,.469)
      }
   }
}

function model(k,b,lod){
   const a=kit(k,b,BN,lod,k.height(b.x,b.z)+carpetY)
   phase(k,function frame(){shell(a)},function entrance(){entryFront(a)},function streetPiers(){pilasters(a)})
   for(let j=1;j<=4;j++)phase(k,function frontRow(){
      for(let i of [-1,0,1])if(i||j===1||j===4)upperBay(a,i,j)
   })
   phase(k,function centreBay(){oriel(a)},function gambrel(){attic(a)},function eighteenthStreet(){rear(a)})
   if(!a.near)return
   for(let j=0;j<4;j++){
      phase(k,function interiorShell(){level(a,j)},function lights(){lighting(a,j)},function furnishings(){trim(a,j)})
      furniture(a,j)
      phase(k,function seating(){seats(a,j)})
      if(j<3)phase(k,function escalatorPair(){flights(a,j)})
   }
   phase(k,function secondFloor(){cafeHall(a)},function thirdFloor(){kids(a)},
      function fourthFloor(){event(a)},a.finish)
}
// The block pack normally owns this BIN and nothing outside this BIN
// is suppressed. Keep every neighbouring address on the original row.
if(window.CityRowIds?.chelseaWest)window.CityRowIds.chelseaWest=window.CityRowIds.chelseaWest.filter(id=>+id!==BN)
L.barnesNoble={
   label:'Barnes & Noble · Union Square',bins:[String(BN)],ignoreBins:[String(BN)],
   lon:-73.98962764019639,lat:40.736920684042275,north:28.9890274271725,
   w:73,depth:114,h:39.7,nearRange:117,midRange:267,phased:true,phaseMid:true,phaseFar:true,
   init(k,b){if(!k.preview)(k.escalators||=[]).push(carry(k,b))},
   walk,block,
   build(k,b,lod){k.group(b.x,carpetY,b.z,b.ry,()=>model(k,b,lod))},
   prepareView:view
}
const people=[
   [-7.589,-12.218,carpetY,half,0,'register'],[-7.589,-16.315,carpetY,half,0,'register'],
   [-7.589,-20.226,carpetY,half,0,'register'],[-8.157,-11.407,carpetY+decks[1],half,0,'clerk'],
   [-8.157,-16.854,carpetY+decks[1],-half,0,'clerk']
]
for(let i of [0,5,9,10,11,14,15,19,20,25,29]){
   const q=lists[1].chairs[i]
   people.push([q.x,q.z,carpetY+decks[1],q.yaw,.459,'diner'])
}
window.UnionBooks={active:true,people,lists,decks,carpetY,liftX,comb,run,entry,exit,lane,doors,rate,stairY,
   phase,kit,view,bookcase,pile,table,terminal,postFrame,windowBay,awning,segmentArch}
})()
