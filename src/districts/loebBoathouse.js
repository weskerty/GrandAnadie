// The Central Park Boathouse. Survey alignment, sources and approximations:
// research/loebBoathouse.md. +Z points across the Lake toward Bethesda.
;(()=>{
'use strict'
const {PI,sin,cos,abs,hypot,min,max,atan2}=Math,Q=PI/2,S=[-1,1]
const floor=17.447,lake=16.935,landing=17.232,foot=17.303
const X=-837,Z=-6413,yaw=-.7762,bin='1083830'
const cream=0xefe7d2,white=0xfffaf1,pale=0xd3ccbb,stone=0xc4b49b,
 brick=0x915340,green=0x225e50,deep=0x193a30,verdigris=0x6f9c84,
 blue=0x9dbac7,bronze=0x92734c,ebony=0x292522,mahogany=0x71402b,iron=0x253630,
 glass=0x294148,timber=0x937461,cloth=0xf3ebdb
const bay=4.16,posts=Array.from({length:11},(_,i)=>-8.84+i*bay)
const tables=[]
for(let i=0;i<10;i++){
 const x=posts[i]+bay*.5
 tables.push([x,11.535],[x,5.552])
 if(i>=3&&i<=7)tables.push([x,2.3])
}
// Six smaller settings tuck into the broad gaps between the long
// rows. All 31 tables keep the central approach and lake view clear.
tables.push([-4.68,10.285],[3.64,10.281],[11.96,10.285],[20.28,10.282],
     [7.8,6.546],[24.44,6.546])
const midline=z=>min(41.7,32.28+.384*(z-17))
const between=(x,a,b)=>x>=a&&x<=b
const world=(u,v)=>[X+u*cos(yaw)+v*sin(yaw),Z+v*cos(yaw)-u*sin(yaw)]
function maskTree(x,z){
 if(abs(x-X)>85||abs(z-Z)>85)return false
 const [u,v]=CityGeo.rotate(x-X,z-Z,-yaw)
 return between(u,29.6,37.16)&&between(v,-8.5,18.45)||
        between(u,36.55,45.08)&&between(v,-4.28,11.38)||
        between(v,17.93,61.54)&&abs(u-midline(v))<1.78
}
function maskFurniture(x,z){
 if(maskTree(x,z))return true
 if(abs(x-X)>80||abs(z-Z)>80)return false
 const [u,v]=CityGeo.rotate(x-X,z-Z,-yaw)
 return between(v,16.23,63.2)&&abs(u-midline(v))<2.982||
        between(v,53.12,63.24)&&between(u,36.83,44.85)
}
function walk(x,z){
 if(!between(x,-9.1,46)||!between(z,-9,61))return null
 if(between(z,.02,13.94)&&x<=32.82)return floor
 if(between(x,30,36.65)&&between(z,-8,14))return floor
 if(between(x,36.65,44.65)&&between(z,-4,11))return floor+(foot-floor)*(x-36.65)/8
 if(between(z,14,18)&&between(x,30,36.65))return floor+(landing-floor)*(z-14)/4
 if(between(z,55,61)&&between(x,38.082,43.077))return landing
 if(between(z,18,61)&&abs(x-midline(z))<1.38)return landing
 return null
}
function block(x,z){
 if(!between(x,-29,44)||!between(z,-26,61.6))return false
 if(between(x,-28.08,.29)&&between(z,-19.56,-.006)||between(x,-14.88,-3.12)&&between(z,-24.75,-19.44))return true
 if(between(x,-28.08,-8.72)&&between(z,-.04,12.78))return true
 if(between(x,-8.85,30.11)&&between(z,x<17.66?-9.94:-11.89,.19))return true
 if(between(x,-9.13,33.01)&&between(z,13.55,14.13))return true
 if(between(x,-8.91,-8.56)&&between(z,.12,13.77))return true
 if(between(x,32.57,32.97)&&between(z,5.46,13.68)&&!between(z,7.004,9.03))return true
 if(between(x,30.06,32.66)&&between(z,5.36,5.76))return true
 // The gate opens straight onto the arcade. Leave its south return
 // open between the door and the folded gate for the rental path.
 if(abs(x-38.123)<.144&&(between(z,-1.594,6.645)||between(z,9.373,11.177)))return true
 if(between(x,36.576,38.118)&&abs(abs(z-8.012)-1.458)<.125)return true
 if(between(x,32.966,34.303)&&abs(abs(z-8.012)-1.083)<.104)return true
 if(between(x,38.015,38.832)&&abs(abs(z-8.012)-1.723)<.343)return true
 if(hypot(x-37.588,z-10.874)<.46||hypot(x-37.63,z-4.926)<.66)return true
 if(between(x,30.279,37.104)&&(abs(z-5.422)<.176||abs(z+1.329)<.171)&&abs(x-33.476)>2.803)return true
 if(between(x,36.643,38.122)&&between(z,3.137,5.921))return true
 if(between(z,.16,13.6)&&between(x,-8.8,32.8)){
   if(x<-1.07&&z<4.41||x>24.67&&z<3.29)return true
   if(between(x,29.89,31.87)&&between(z,9.8,10.71))return true
   for(const [u,v] of tables)if(abs(x-u)<1.093&&abs(z-v)<.589)return true
 }
 if(between(z,14,18)&&abs(x-30)<.19||between(z,17.72,18.22)&&(between(x,29.93,31.46)||between(x,33.93,36.61)))return true
 if(z>=18&&z<=61.2&&abs(abs(x-midline(z))-1.318)<.178&&(x>midline(z)||z<55.14))return true
 if(between(x,38.044,43.145)&&between(z,60.824,61.171))return true
 if(between(x,38.047,40.446)&&between(z,54.868,55.131))return true
 if(between(x,37.942,38.267)&&between(z,54.914,61.1))return true
 if(abs(x-35.77)<.775&&abs(z-12.84)<1.028)return true
 return false
}
function material(k,key,w,h,draw,repeat=false){
 const cache=k.shared.CentralBoathouse??={}
 if(cache[key])return cache[key]
 const t=k.tex(w,h,draw)
 if(repeat)t.wrapS=t.wrapT=k.T.RepeatWrapping
 const m=new k.T.MeshStandardMaterial({map:t,roughness:.83})
 m.name='Loeb · '+key
 return cache[key]=m
}
// Keep the 15 tied hulls and the ceiling fans in two movable batches.
const movement=new WeakMap()
function onView(group,fn){
 if(!movement.has(group))movement.set(group,[])
 movement.get(group).push(fn)
}
function prepareView(group,eye,site){
 if(site.dist>114)return
 const animate=movement.get(group)
 if(animate)for(const fn of animate)fn()
}
function build(k,b,lod=0){
 const {T,box,rod,group,plane}=k,near=!lod,far=lod===2,detail=near&&!k.eco,rand=k.rng(1954)
 const circle=(x,y,z,r,h,c,n=10)=>rod(x,y-h*.5,z,x,y+h*.5,z,r,c,n)
 const slab=(x,y,z,w,h,d,c)=>box(x,y-h*.5,z,w,h,d,c)
 const patch=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3))
 patch.setIndex([0,1,2,0,2,3])
 const panel=(A,B,C,D,c)=>{
   const a=patch.attributes.position.array
   a.set(A);a.set(B,3);a.set(C,6);a.set(D,9)
   patch.computeVertexNormals();k.add(patch,c)
 }
 // UVs in board-space follow the outline around a mitred corner. Keep
 // the shared colour-only stamp independent for staged rebuilds.
 const mapped=patch.clone()
 mapped.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2))
 function quad(A,B,C,D,m,uv){
   const a=mapped.attributes.position.array
   a.set(A);a.set(B,3);a.set(C,6);a.set(D,9)
   mapped.attributes.uv.array.set(uv)
   mapped.computeVertexNormals();k.add(mapped,m)
 }
 // A compact low-poly floret with a separate petal crown. The same two
 // scratch meshes stamp the centrepieces, hanging baskets and geraniums.
 const bloom=new T.IcosahedronGeometry(1),petal=new T.Matrix4()
 function flower(x,y,z,a,h,d,c){
   petal.makeScale(a,h,d).setPosition(x,y,z);k.add(bloom,c,petal)
 }
 // Hip roofs: exposed metal folds, standing seams, crest and soffit.
 function copper(){
   const patina=material(k,'Green copper',512,512,(c,w,h)=>{
      const r=k.rng(125)
      for(let j=0;j<8;j++){
        const x=j*w/8,v=r()*18|0
        c.fillStyle='rgb('+(93+v)+','+(142+v)+','+(124+v)+')'
        c.fillRect(x,0,64,h)
        for(let a=0;a<120;a++){
          const k=x+4+r()*59,o=h*r(),l=8+r()*182
          c.fillStyle=r()>.5?'rgba(70,95,81,.156)':'rgba(178,232,198,.148)'
          c.fillRect(k,o,1+3*r(),l);if(l+o>h)c.fillRect(k,o-h,2,l)
        }
        c.fillStyle='rgba(27,62,56,.66)';c.fillRect(x,0,2.1,h)
        c.fillStyle='rgba(210,229,192,.48)';c.fillRect(x+2,0,2.2,h)
      }
      const grad=c.createLinearGradient(0,0,0,h)
      for(const [t,n] of [[0,.26],[.076,.093],[.172,0],[.84,0],[.936,.051],[1,.22]])grad.addColorStop(t,'rgba(48,67,54,'+n+')')
      c.fillStyle=grad;c.fillRect(0,0,w,h)
   },true)
   patina.roughness=.627
   return patina
 }
 function hip(x,y,z,w,d,r,tint,a=0,cut=d*.5){
   const cu=far?null:copper()
   group(x,y,z,a,()=>{
     const h=w*.5,u=d*.5,end=h-min(cut,h-.14)
     const seams=max(2,Math.round(w/.59)),each=w/seams
     for(const s of S){
       const A=[-h*s,0,u*s],B=[h*s,0,u*s],C=[end*s,r,0],D=[-end*s,r,0],E=[h*s,0,-u*s]
       if(cu){
         const q=(h-end)/each/8,p=seams/8,b=d/(each*8)
         quad(A,B,C,D,cu,[0,0,p,0,p-q,1,q,1])
         quad(B,E,C,C,cu,[0,0,b,0,b*.5,1,b*.5,1])
       }else{panel(A,B,C,D,tint);panel(B,E,C,C,tint)}
       if(!far)for(const j of S)rod(end*s,r,0,h*s,0,u*j,.049,0x56816c,5)
       if(near){
         for(let i=-h+each;i<h-.28;i+=each){
           const f=min(1,(h-abs(i))/(h-end))
           rod(i,.015,s*u,i,r*f+.015,s*u*(1-f),.016,0x58836c,4)
         }
         for(let i=-u+each;i<u-.28;i+=each){
           const f=1-abs(i)/u
           rod(h*s,.015,i,(h-(h-end)*f)*s,r*f+.015,i,.016,0x58836c,4)
         }
       }
     }
     box(0,r,0,end*2,.088,.131,0x598676)
     box(0,-.114,0,w,.223,d,cream)
     if(!far)box(0,-.273,0,w-.276,.106,d-.276,pale)
   })
 }
 const signs=[
   ['Door','CENTRAL PARK BOATHOUSE'],['Cafe','CAFÉ'],['Boat sign','ROWBOATS'],
   ['Bar','BAR'],['Drinks','COFFEE'],['Rent','BOAT RENTALS'],
   ['Banquet','BANQUET'],['Notice','CENTRAL PARK BOATHOUSE']
 ]
 function label(name,t,x,y,z,w,h,a=0){
   const row=signs.findIndex(s=>s[0]===name)
   if(row<0)throw Error('Unknown Boathouse sign '+name)
   const m=material(k,'Enamel signs',768,768,(ctx,W,H)=>{
     ctx.textAlign='center';ctx.textBaseline='middle'
     for(let i=0;i<signs.length;i++){
       const [key,text]=signs[i],door=key==='Door'
       let v=i*H/8
       ctx.fillStyle=door?'#092b25':'#163b34';ctx.fillRect(0,v,W,H/8)
       ctx.strokeStyle='#bd995d';ctx.lineWidth=2
       if(!door)ctx.strokeRect(8,v+7,W-16,H/8-14)
       ctx.font=(door?'':'bold ')+(door?60:64)+'px Georgia'
       ctx.fillStyle='#080b08';ctx.fillText(text,W/2+2,v+51,W-55)
       ctx.fillStyle=door?'#fff4d1':'#fae9be';ctx.fillText(text,W/2,v+49,W-55)
       if(i>0&&i<7)for(let j of S){
         const e=ctx.measureText(text).width*.54
         if(e<W*.39){
           const u=W/2+j*(e+W*.4)*.5
           ctx.fillStyle='#d0b67f';ctx.fillRect(u-29,v+48,58,2)
           ctx.beginPath();ctx.arc(u,v+49,5,0,2*PI);ctx.fill()
         }
       }
     }
   })
   const top=1-(row+.0125)/8,bottom=top-.975/8
   const p=(s,t)=>[x+s*w*.5*cos(a),y+t*h*.5,z-s*w*.5*sin(a)]
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),m,[0,bottom,1,bottom,1,top,0,top])
 }
 function opal(){
   return k.shared.LoebLamps??=new T.MeshStandardMaterial({roughness:.24,color:0xffe4b1,
      emissive:0xffc470,emissiveIntensity:1.32})
 }
 function light(x,y,z,r){
   const g=k.shared.LoebLenses||=new T.IcosahedronGeometry(1,1)
   petal.makeScale(r,r,r).setPosition(x,y,z);k.add(g,opal(),petal)
 }
 function shell(){
   // Red brick assembly pavilion and service wing. Return walls sit
   // within the NYC polygon along its stepped land-facing edge.
   const masonry=near?material(k,'Running bond',256,256,(c,w,h)=>{
     c.fillStyle='#bfa491';c.fillRect(0,0,w,h)
     const r=k.rng(830)
     for(let j=0;j<12;j++)for(let i=-1;i<4;i++){
       const v=r()*27-12|0;c.fillStyle='rgb('+(145+v)+','+(81+v)+','+(57+v)+')'
       c.fillRect(64*i+(j%2)*32+1,256*j/12+1,62,19.5)
     }
   },true):brick
   function mass(x,z,w,d,h){
     box(x,(h-1.38)*.5,z,w,h+1.38,d,masonry)
     if(!far)box(x,h-.266,z,w+.195,.228,d+.192,cream)
   }
   // Distinct pitches and service steps follow the LiDAR sections in
   // research/loebBoathouse.md. The game terrace remains level all the
   // way to the front door even as the service yard rises behind it.
   mass(-18.432,-3.35,19.067,32,4.867)
   mass(-4.342,-9.69,9.101,19.013,4.48)
   mass(-9.024,-21.947,11.38,5.371,4.062)
   mass(9.392,-4.95,16.44,9.8,4.296)
   mass(23.82,-5.926,12.294,11.737,4.281)
   mass(.67,-4.287,.906,8.42,4.32)
   hip(-20.53,5.112,-3.332,32.61,15.496,2.369,verdigris,Q,5.789)
   hip(-10.813,5.285,-6.516,20.503,5.477,1.958,0x65937d,Q,4.691)
   hip(10.058,4.548,-4.917,19.661,10.556,2.917,verdigris,0,4.221)
   hip(27.83,4.576,-5.105,10.601,5.274,2.194,verdigris,Q,3.195)
   hip(-3.842,4.792,-5.206,11.313,5.604,1.216,0x638d79)
   box(22.784,4.582,-5.01,6.149,.177,10.487,0x5e907b)
   box(-7.91,5.144,-14.232,9.367,3.661,8.859,0x64706d)
   box(-7.952,7.031,-14.23,9.634,.157,9.098,0x677c73)
   box(-4.224,4.684,-14.019,9.187,.207,10.403,0x677870)
   box(-9,4.123,-22,11.572,.098,5.56,0x56665e)
   box(23.83,4.407,-11.102,12.466,.15,1.435,0x65877a)
   // The stepped red brick gable and projecting eaves above the
   // function-room doors are visible clear across the lake.
   const l=-11.488,top=7.251,base=4.851,h=2.759
   const A=[l-h,base,12.72],B=[l+h,base,12.72],C=[l,top,12.72]
   if(near)quad(A,B,C,C,masonry,[0,0,h*2,0,h,top-base,h,top-base])
   else panel(A,B,C,C,brick)
   for(let s of S){
     const x=l+s*(h+.144)
     const e=12.983,f=1.074
     const q=[x,base,e],w=[l,top+.121,e],r=[l,top+.121,f],t=[x,base,f]
     if(far){
       if(s>0)panel(q,t,r,w,verdigris)
       else panel(t,q,w,r,verdigris)
     }else{
       const uv=[0,0,2.51,0,2.51,1,0,1]
       if(s>0)quad(q,t,r,w,copper(),uv)
       else quad(t,q,w,r,copper(),uv)
       rod(...q,...w,.115,cream,5)
       box(x,base-.117,(e+f)/2,.144,.249,e-f,cream)
       for(let i=0;i<7;i++){
         const d=.189+i*.379
         box(l+s*d,top-.223-(top-base)*d/h,12.781,.141,.278,.099,pale)
         box(l+s*(d+.084),top-.362-(top-base)*d/h,12.804,.302,.101,.074,cream)
       }
     }
   }
   if(!far){
     rod(l,5.395,12.788,l,5.395,12.845,.442,0x683b2f,20)
     rod(l,5.395,12.839,l,5.395,12.873,.339,0x332a27,20)
     for(let j=0;j<8;j++)rod(l,5.395,12.882,l+.339*sin(j*Q/2),5.395+.339*cos(j*Q/2),12.882,.017,0x743f32,4)
     box(l,4.749,12.825,5.692,.247,.323,cream)
     rod(l,7.31,12.986,l,7.31,1.2,.063,green,6)
   }
   // Lake-facing dormer, chimney, gas flues and copper ridge vents.
   box(9.755,5.515,-.287,2.114,2.245,1.802,0x884832)
   box(9.755,6.685,-.271,2.485,.182,2.063,0x756451)
   box(9.755,6.798,-.27,2.59,.054,2.133,0x638776)
   box(9.755,5.92,.654,1.179,1.151,.113,0x64392c)
   box(9.755,5.915,.732,.842,.896,.041,0x2f2522)
   if(near)for(let i=0;i<8;i++)box(9.755,5.554+.103*i,.766,.866,.048,.083,0x884435,0,.26)
   box(-1.31,6.934,-6.956,.963,3.846,1.106,masonry)
   box(-1.31,8.826,-6.956,1.044,.176,1.196,0x934d35)
   box(-1.31,8.955,-6.956,.909,.077,1.11,0x62514a)
   if(!far){
     for(const [x,z,h,r] of [[-17.244,-1.811,8.486,.199],[-15.062,-.915,6.802,.086],[-8.61,.182,7.373,.113],[-7.36,.148,6.681,.07],[4.918,-4.693,8.234,.095],[5.627,-4.721,8.148,.131]]){
       circle(x,(h+4.75)*.5,z,r,h-4.75,0x92968f,9)
       circle(x,h-.14,z,r*1.216,.115,0x656f6e,9)
       circle(x,h+.081,z,r*1.48,.162,0xb2b3a8,9)
     }
   }
   // Street-side walk and the uninterrupted terrace slab.
   slab(11.993,-.008,6.896,41.52,1.102,14.107,0x796953)
   slab(33.332,-.009,3,6.627,1.12,22,stone)
   box(40.65,(foot-floor)/2-.178,3.5,hypot(8,floor-foot),.356,15,stone,0,0,atan2(foot-floor,8))
   if(!far){
     // Historic red quarry tile, with the black and ivory geometric
     // mosaic surviving along the two inner edges of the dining room.
     const terra=near&&material(k,'Oxblood quarry tile',432,432,(c,w,h)=>{
       const r=k.rng(1823)
       c.fillStyle='#614d42';c.fillRect(0,0,w,h)
       for(let j=0;j<6;j++)for(let i=0;i<6;i++){
         const t=r()*14-7|0,x=i*72,y=j*72
         c.fillStyle='rgb('+(125+t)+','+(61+t)+','+(50+t)+')'
         c.fillRect(x+1,y+1,70,70)
         c.fillStyle='rgba(237,190,139,.16)';c.fillRect(x+1,y+1,69,1.4);c.fillRect(x+1,y+2,1.5,68)
         for(let n=0;n<93;n++){
           c.fillStyle=r()<.5?'rgba(66,33,23,.124)':'rgba(255,202,165,.081)'
           c.fillRect(x+r()*70,y+r()*70,1+3*r(),1+4*r())
         }
         // The door-side corners of the glaze are the first to chip.
         // Mottling stays within the square so neighbouring joints
         // remain sharp at the close setting.
         c.fillStyle='rgba(58,24,16,.22)'
         c.fillRect(x+68,y+2,2,68);c.fillRect(x+2,y+68,67,2)
         const n=i+6*j
         if(n%4!==1){
           const u=x+(n%2?69:3),v=y+(n%3?3:68),a=n%2?-1:1,b=n%3?1:-1
           c.beginPath();c.moveTo(u,v);c.lineTo(u+a*(2+n%7),v)
           c.lineTo(u+a*(2+n%3),v+b*3);c.lineTo(u,v+b*(3+n%5))
           c.fillStyle='#865945';c.fill()
           c.fillStyle='rgba(244,184,126,.32)';c.fillRect(u+a*3,v+b*2,2,1)
         }
       }
     },true)
     if(terra){terra.map.repeat.set(.546,.546);terra.roughness=.441}
     plane(11.99,0,6.97,41.53,13.94,terra||0x733e35,0,-Q)
     const walk=near&&material(k,'Herringbone',512,512,(c,w,h)=>{
       const r=k.rng(397)
       c.fillStyle='#746355';c.fillRect(0,0,w,h)
       for(let i=-1;i<16;i++)for(let j=-1;j<16;j++){
         const t=r()*37|0,x=i*32,y=j*32
         c.fillStyle='rgb('+(123+t)+','+(66+t)+','+(46+t)+')'
         if((i-j+32)%4===0){
           c.fillRect(x+1,y+1,62,30)
           c.fillStyle='#bd8568';c.fillRect(x+1,y+1,62,1)
         }
         if((i-j+32)%4===3){
           c.fillRect(x+1,y+1,30,62)
           c.fillStyle='#b7826a';c.fillRect(x+1,y+1,30,1)
         }
       }
       for(let n=0;n<10460;n++){
         c.fillStyle=n%2?'rgba(24,13,1,.173)':'rgba(254,234,216,.124)'
         c.fillRect(w*r(),h*r(),.51+3.04*r(),.51+2.49*r())
       }
     },true)
     if(walk)walk.map.repeat.set(.614,.614)
     plane(33.332,0,-4,6.627,8,walk||0x997462,0,-Q)
     plane(34.70025,0,7,3.8905,14,walk||0x997462,0,-Q)
     const step=x=>(x-36.65)/8*(foot-floor)+.004
     const p=(x,z)=>[x,step(x),z]
     if(near)quad(p(36.65,-4),p(36.65,11),p(44.65,11),p(44.65,-4),walk,[0,0,0,15,8,15,8,0])
   }
 }
 function panes(){
   const m=material(k,'Park reflections',576,384,(c,w,h)=>{
     const r=k.rng(740)
     const g=c.createLinearGradient(0,0,0,h)
     for(let [t,v] of [[0,'#22313a'],[.22,'#556567'],[.55,'#2f4147'],[.77,'#1d302e'],[1,'#515447']])g.addColorStop(t,v)
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let i=0;i<46;i++){
       let x=w*r(),y=h*(.223+.742*r())
       c.fillStyle=i%2?'rgba(22,29,25,.41)':'rgba(227,195,139,.08)'
       c.fillRect(x,0,2+13*r(),y)
       if(i%3===0){
         const glow=c.createRadialGradient(x,y,1,x,y,17)
         glow.addColorStop(0,'#f5ca7f');glow.addColorStop(.12,'#dd975b88');glow.addColorStop(1,'#c87e2f00')
         c.fillStyle=glow;c.fillRect(x-17,y-17,34,34)
       }
     }
     for(let i=0;i<56;i++){
       const x=w*r(),y=66+h*.26*r()+31*sin(x/73)
       for(let j=0;j<26;j++){
         c.fillStyle=['rgba(31,54,35,.206)','rgba(113,134,82,.164)','rgba(57,76,44,.24)'][j%3]
         c.beginPath();c.arc(x+64*r()-32,y+54*r()-27,4+19*r(),0,2*PI);c.fill()
       }
     }
     for(let i=0;i<67;i++){
       c.fillStyle=i%4?'rgba(20,29,28,.18)':'rgba(199,200,147,.18)'
       c.fillRect(w*r(),h*(.738+.228*r()),6+r()*60,1+r()*3)
     }
   })
   m.roughness=.329;m.metalness=.19
   return m
 }
 function faces(){
   function windowBay(x,z,w,base=1.044,height=2.61,pair=false){
     const y=base+height*.5
     box(x,y,z,w+.181,height+.183,.116,cream)
     box(x,y,z+.072,w,height,.044,glass)
     if(near){
        const u=(Math.round(abs(x*2.74))%5)*.117
        quad([x-w*.5,base,z+.098],[x+w*.5,base,z+.098],[x+w*.5,base+height,z+.098],[x-w*.5,base+height,z+.098],panes(),[u,0,u+.487,0,u+.487,1,u,1])
     }
     box(x,base-.07,z+.042,w+.38,.142,.217,pale)
     box(x,y,z+.121,.085,height,.076,cream)
     box(x,y+height*.287,z+.122,w,.079,.065,white)
     if(near){
       for(let s of S){
         box(x+s*w/4,y,z+.129,.034,height,.046,white)
         box(x+s*(w/2+.046),y,z+.106,.094,height+.112,.106,cream)
       }
       const rows=pair?5:3
       for(let i=1;i<rows;i++)box(x,base+height*.794*i/rows,z+.143,w,.038,.044,cream)
       box(x,base+height+.114,z+.064,w+.348,.079,.182,white)
     }
   }
   for(let i=0;i<5;i++)windowBay(-25.746+i*3.667,12.665,2.764,.39,3.674,true)
   group(-27.99,0,-3.3,-Q,()=>{for(let i=-3;i<=3;i++)windowBay(4.23*i,0,2.305,.694,3.303)})
   group(-21.52,0,-19.395,PI,()=>{for(let i=-1;i<=1;i++)windowBay(4.04*i,0,2.156,.856,3.03)})
   group(30,0,-5.84,Q,()=>{
     for(let i=-1;i<=1;i++)windowBay(3.94*i,0,2.54,.519,2.947)
     label('Cafe','CAFÉ',-.09,3.838,.17,3.12,.479)
   })
   group(9,0,-9.88,PI,()=>{for(let i=-1;i<=1;i++)windowBay(i*4.62,0,2.72,.94,2.64)})
   group(23.8,0,-11.81,PI,()=>{for(let i=-1;i<=1;i++)windowBay(i*4.14,0,2.29,.94,2.64)})
   for(let x of [-7.343,-4.061,22.641]){
     let z=x< -6?-14:x<0?-15:-6.7,y=x<0?7.155:4.714
     box(x,y+.307,z,2.97,.768,2.307,0x76827c)
     if(near)for(let i=0;i<2;i++){
       const q=x-.742+i*1.484
       circle(q,y+.696,z,.611,.031,0x37423f)
       circle(q,y+.729,z,.123,.043,0x7e8279)
     }
   }
 }
 function functionRoom(){
   // The smaller reception landing has a cut-in flight and two short
   // handrails behind the red-brick gable.
   const grey=0x9e9888
   for(let [x,w] of [[-19.532,9.852],[-10.569,3.762]]){
     box(x,-.167,13.502,w,.834,1.816,grey)
     box(x,.258,13.622,w+.016,.073,1.686,pale)
     if(far)continue
     const n=Math.max(1,Math.round(w/2.06))
     for(let i=0;i<n;i++){
       const u=x-w/2+w/n*(i+.5)
       railBay(u,.298,14.273,w/n,.886,near?9:0)
       box(u-w/n/2,.783,14.273,.046,.943,.051,iron)
       if(near&&i%2===0){
         box(u,1.065,14.338,.924,.231,.312,0x2f4536)
         petunias(u,1.243,14.44,1.094,.379,.503,274+i)
       }
     }
     box(x+w/2,.786,14.273,.051,.963,.052,iron)
   }
   for(let j=0;j<5;j++)box(-13.544,.214-.137*j,12.921+.316*j,2.166,.156,.33,stone)
   if(far)return
   for(const x of [-14.534,-12.551]){
     rod(x,1.194,12.87,x,.65,14.311,.028,iron,7)
     for(let i=0;i<3;i++)circle(x,.691-.252*i,12.87+.709*i,.026,1.041,iron,6)
   }
   box(-18.478,4.306,12.889,19.181,.204,.391,cream)
   for(let x of [-27.765,-23.901,-20.246,-16.585,-12.931,-9.176]){
     box(x,2.369,12.829,.31,4.224,.27,white)
     box(x,4.232,12.942,.493,.158,.326,cream)
   }
   // Light nautical yardarm. A single small grid billows in the same
   // clock as the lake. No copies of rendered frames are used.
   const x=-4.101,y=12.527,z=8.23
   circle(x,8.28,z,.054,8.496,cream,9)
   rod(x-2.468,9.414,z,x+2.468,9.414,z,.038,pale,8)
   if(near)for(let s of S){
     rod(x+s*2.382,9.438,z,x+s*.046,4.31,z,.008,0xa4a296,4)
     rod(x+s*2.382,9.439,z,x,11.026,z,.009,0xb4b29d,4)
   }
   const flag=material(k,'Stars and stripes',304,160,(c,w,h)=>{
     c.fillStyle='#fcf7df';c.fillRect(0,0,w,h)
     c.fillStyle='#a83539'
     for(let i=0;i<13;i+=2)c.fillRect(0,i*h/13,w,h/13)
     c.fillStyle='#1c3657';c.fillRect(0,0,w*.401,h*7/13);c.fillStyle='#fffef2'
     for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
       const u=10.133*(1+2*i+j%2),v=(j+1)*h*7/130
       c.beginPath()
       for(let l=0;l<10;l++){
         const t=l*PI/5,r=l%2?1.578:3.777
         c.lineTo(u+r*sin(t),v-r*cos(t))
       }
       c.fill()
     }
   })
   flag.side=T.DoubleSide
   const g=new T.PlaneGeometry(1,1,14,4),mesh=new T.Mesh(g,flag),P=g.attributes.position,uv=g.attributes.uv
   mesh.name='Loeb · yardarm';mesh.matrix.copy(k.frame()).multiply(new T.Matrix4().makeTranslation(x-.051,y-.138,z))
   mesh.matrixAutoUpdate=false
   function breeze(t){
      for(let i=0;i<P.count;i++){
        const q=uv.getX(i),v=uv.getY(i),a=5.4*t-q*9.241+v*.657
        P.setXYZ(i,q*(-1.963+.074*sin(a)),(v-1)*1.044-q*(.461+.103*cos(a)),q*(.295+.164*sin(a)+.043*cos(a*2.14)))
      }
      P.needsUpdate=true;g.computeVertexNormals()
   }
   breeze(0);g.computeBoundingSphere();g.boundingSphere.radius+=.411
   if(near)onView(k.parent,()=>breeze(k.time?.value||0))
   k.parent.add(mesh)
 }
 function garden(){
   const flowers=material(k,'Summer baskets',448,320,(c,W,H)=>{
     const circle=(x,y,w,h,a,color)=>{
       c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
     }
     // The left column has one scalloped flower crown above three
     // independent ivy runners. Nothing touches an outer crop boundary.
     const pick=k.rng(58403)
     const greens=['#163116','#23401e','#314c27','#3a5a2b','#506632','#5e723d']
     c.save();c.beginPath();c.rect(2,2,266,155);c.clip()
     for(let i=0;i<239;i++){
       const x=15+239*pick(),k=pick(),y=54+72*k+10*sin(x*.091)
       const w=5+6*pick(),a=3*pick()
       circle(x,y,w,5+4*pick(),a,greens[(i+1)%5])
       circle(x-1,y-2,w*.78,1.7,a+.41,'rgba(173,195,99,.27)')
     }
     // Loose scarlet geranium heads in different stages of opening.
     // Deep red at the centre and warmer edges hold up to full sun.
     const scarlet=['#8a1821','#af2326','#d92b28','#eb3c2e','#ff6953']
     const coral=['#8a2525','#c83222','#df4e29','#e86746','#f88968']
     const ivory=['#c29c73','#d8bc85','#e4ce9f','#f3e1c1','#fff8df']
     for(const [x,y,d,colors] of [[24,58,.78,coral],[53,31,1,scarlet],[92,68,.72,ivory],
         [118,43,1.07,scarlet],[147,24,.87,coral],[177,67,.83,scarlet],
         [196,47,.68,ivory],[224,39,.85,scarlet],[246,77,.72,coral]]){
       c.lineWidth=2.15;c.strokeStyle='#44642c';c.beginPath();c.moveTo(x,y)
       c.quadraticCurveTo(x-3,y+19,x+6,91);c.stroke()
       for(let i=0;i<11;i++){
         const a=i*2.402+pick()*.16,t=d*Math.sqrt(i)*4.9
         const u=x+t*sin(a),v=y+t*cos(a)
         for(let j=0;j<5;j++){
           const angle=j*PI*.4+a
           circle(u+3.11*d*sin(angle),v+3.11*d*cos(angle),3.46*d,2.56*d,-angle,colors[(j+i)%5])
         }
         circle(u,v,1.32*d,1.72*d,0,i%3?'#eed286':'#7d2222')
       }
     }
     c.restore()
     for(let i=0;i<3;i++){
       const x=46+88*i
       for(let j=0;j<4;j++){
         const a=(j-1.5)*12.8,b=10.82*sin(3*i+2*j+.81),n=8+((j+i)%3)
         const height=76+57*(.5+.5*sin(2*i+5.17*j+.36))
         const at=t=>[x+a*(.47+.531*t)+b*t*t+5*sin(t*6.12+j),173+t*height]
         c.lineWidth=1.85;c.strokeStyle='#34421e';c.beginPath()
         for(let q=0;q<=n;q++){
           const [u,v]=at(q/n)
           if(q)c.lineTo(u,v)
           else c.moveTo(u,v)
         }
         c.stroke()
         for(let q=0;q<=n;q++){
           const t=q/n,[u,v]=at(t),s=q%2?1:-1,d=(9.2-4.3*t)*(.78+pick()*.29)
           const color=greens[(i+j+q)%6]
           // Lobed leaves taper towards the tips of the trailing vines.
           const dx=s*.83*d
           circle(u+dx,v,d*.83,d*.49,-s*.54,color)
           circle(u+dx*.54,v+d*.51,d*.76,d*.395,s*.89,color)
           circle(u+dx,v-.85,d*.604,d*.137,-s*.62,'rgba(183,206,127,.46)')
         }
       }
     }
     // Preserve the previous random stream for the independent north bank.
     const r=k.rng(4185678849)
     // Low, arching sprays. Break the outer silhouette into tapered
     // branches and small gaps with a paler sunward face on new leaves.
     c.save();c.beginPath();c.rect(282,4,161,184);c.clip()
     for(let i=0;i<33;i++){
       const x=362+27*(r()-.5),d=143*(r()-.5)
       const y=16+abs(d)*.644+r()*73
       const n=i%4?13:16
       c.strokeStyle='#56482f';c.lineWidth=1.64;c.beginPath();c.moveTo(x,183)
       c.quadraticCurveTo(x+d*.27,y+16,x+d,y);c.stroke()
       for(let j=0;j<n;j++){
         const t=(j+1)/n,u=x+d*t*t+(r()-.5)*21,v=183-(183-y)*t
         const a=sin(j*2.577+.45*i)*1.2,h=4+5*r()
         const palette=t>.81?['#82994d','#6e883d','#75883b','#49692d']:
            t>.41?['#526625','#44662a','#314d22','#567039']:['#29411e','#203a1b','#263c1f','#263618']
         circle(u,v,h,2+r()*3,a,palette[(i+j)%4])
         if(j%2)circle(u,v-1.63,h*.7,1.051,a,'rgba(205,222,143,.25)')
       }
     }
     c.restore()
     c.save();c.beginPath();c.rect(282,201,161,115);c.clip()
     for(let j=0;j<119;j++){
       const x=362+r()*77-39,d=79*(r()-.5),y=208+abs(d)*.769+53*r()
       c.fillStyle=['#667c37','#3b5628','#9a8e4a','#757731','#43592b'][j%5]
       c.beginPath();c.moveTo(x,316);c.quadraticCurveTo(x+d*.37,235,x+d,y)
       c.quadraticCurveTo(x+d*.47,267,x+2.7+r()*5,316);c.fill()
     }
     c.restore()
   })
   flowers.side=T.DoubleSide;flowers.alphaTest=.49
   return flowers
 }
 function petunias(x,y,z,l,w,h,seed){
   const flowers=garden(),r=k.rng(seed),n=Math.ceil(l/.704),span=l/n
   const u0=2/448,u1=267/448,low=1-157/320,top=1-2/320
   // Fold two opposing scalloped crowns out of the soil. Curvature
   // along both axes keeps an oblique view from showing a flat edge.
   for(let i=0;i<n;i++){
     const X=x+span*(i+.5-n*.5),Y=y-.417*h,Z=z-.231*w
     const lean=(r()-.5)*.112,depth=w*(.417+.114*r())
     const width=span*(.637+.058*r()),height=h*(.813+.142*r())
     for(const side of S){
       const shift=r()*.04-.023,tall=height*(.942+.114*r())
       const at=(a,t)=>[X+side*width*a+t*lean,Y+t*tall-.026*a*a,
          Z+shift+side*depth*(.57+.437*(1-a*a))*(.425+.69*sin(t*PI*.859))]
       const start=(seed+i+side)%2?u0:u1,end=u0+u1-start
       const uv=a=>start+.5*(end-start)*(a+1)
       for(let j=-1;j<=0;j++){
         const m=j+1,f=uv(j),g=uv(m)
         if(detail){
           const mid=.5*(low+top)
           quad(at(j,0),at(m,0),at(m,.5),at(j,.5),flowers,[f,low,g,low,g,mid,f,mid])
           quad(at(j,.5),at(m,.5),at(m,1),at(j,1),flowers,[f,mid,g,mid,g,top,f,top])
         }else quad(at(j,0),at(m,0),at(m,1),at(j,1),flowers,[f,low,g,low,g,top,f,top])
       }
     }
     // A crossing spray catches the light in the gap between the lips.
     if(detail){
       const H=Y+height*.614
       quad([X-width,H,Z+depth*.76],[X+width,H+.033,Z+depth*.69],
         [X+width,H+.093,Z-depth*.707],[X-width,H+.062,Z-depth*.734],
         flowers,[u0,low,u1,low,u1,top,u0,top])
     }
     if(l<2.5||abs(X-30)<.248||!detail&&i%2)continue
     // A whole runner with transparent margins goes on each bowed
     // support. The crest emerges from the box and the tip hangs free.
     const j=(i+seed)%3,U=(3+88*j)/448,V=(89+88*j)/448
     const reach=.19+r()*.078,length=.431+.33*r()
     const width2=length*(.238+r()*.092),drift=.224*(r()-.5)
     const at=(s,t)=>[X+drift*t+s*width2,y+.076-length*t+.043*sin(t*PI),
        z+.009+reach*(1-(1-t)**4)+s*.062*cos(i*1.73+t*2.61)]
     const m=detail?3:2
     for(let a=0;a<m;a++){
       const p=a/m,q=(a+1)/m,A=.491-.484*p,B=.491-.484*q
       quad(at(-1,q),at(1,q),at(1,p),at(-1,p),flowers,[U,B,V,B,V,A,U,A])
     }
   }
   // Rounded end sprays are particularly visible from the Lake launch.
   for(const side of S){
     const at=(s,t)=>[x+side*(l*.443+.098*t),y+h*(t*.807-.374)+.029*s,z-w*(.24+s*.614)]
     quad(at(-1,0),at(1,0),at(1,1),at(-1,1),flowers,[u0,low,u1,low,u1,top,u0,top])
   }
 }
 function northBank(){
   if(!near)return
   // The general shoreline planting deliberately stops at x = -882
   // to protect the launch basin. This short arc follows the city
   // hydrography ring in Boathouse space, ending by the western bay.
   const edge=[[-19.08,44.46],[-16.0722,39.869],[-15.3541,37.1319],[-15.1048,30.0204],
       [-16.3265,22.1529],[-15.8772,18.6709],[-14.7338,16.5953],[-12.1072,14.7173],[-9.897,14.309]]
   const flowers=garden(),W=lake-floor,r=k.rng(645021)
   function spray(x,y,z,w,h,a,sedges=false){
     const s=sin(a),c=cos(a),u=r()<.5?.627:.991,v=1.618-u
     const p=(dx,t)=>[x+w*(dx*c+t*t*s*.247),y+t*h,z+w*(t*t*c*.247-dx*s)]
     if(sedges){
       quad(p(-.36,0),p(.36,0),p(.53,1),p(-.48,.97),flowers,[u,.013,v,.013,v,.371,u,.371])
     }else{
       const high=p(-.37,1),root=p(-.321,0),m=p(-.502,.574)
       const h2=p(.43,.947),r2=p(.384,0),n=p(.496,.559)
       quad(root,r2,n,m,flowers,[u,.414,v,.414,v,.722,u,.722])
       quad(m,n,h2,high,flowers,[u,.722,v,.722,v,.987,u,.987])
     }
   }
   // Shelved, low schist on the wet side. One stamp shared by all
   // stones, with different azimuths, elevation and exposed width.
   const stone=bloom.clone(),rock=stone.attributes.position,S=new T.Vector3()
   for(let i=0;i<rock.count;i++){
     const x=rock.getX(i),y=rock.getY(i),z=rock.getZ(i)
     rock.setXYZ(i,x*(1+.19*y),min(y,.439+.271*z-.126*x),z*(1+.094*x))
   }
   stone.computeVertexNormals()
   const colours=[0x736e59,0x5f5b4e,0x6a6353,0x514d43]
   for(let i=1;i<edge.length;i++){
     const [x,z]=edge[i-1],[X,Z]=edge[i],dx=X-x,dz=Z-z,L=hypot(dx,dz)
     const nx=dz/L,nz=-dx/L,n=Math.ceil(L/(detail?.914:1.453))
     for(let j=0;j<n;j++){
       const t=(j+.287+r()*.474)/n,u=x+dx*t,v=z+dz*t
       const a=atan2(nx,nz),size=.562+.574*r()
       const head=W+.051+.085*r()
       if(r()<.642){
         petal.makeRotationY(a+.619*(r()-.5)).scale(S.set(size,.221+.278*r(),size*.693))
         petal.setPosition(u-.083*nx,head-.071,v-.083*nz)
         k.add(stone,colours[(i+3*j)%4],petal)
       }
       if(detail||j%2){
         const q=.269+r()*.461,width=.711+.581*r(),h=.32+.42*r()
         for(let l=0;l<3;l++)spray(u-q*nx,W-.058,v-q*nz,width,h*(.78+.463*r()),a+2.119*l,true)
       }
       // These surveyed cells have only grass and water. Stay above
       // the solid service wing and away from the path beyond the bank.
       const x0=u+nx*(.88+.333*r()),z0=v+nz*(.94+.336*r())
       const [px,pz]=world(x0,z0)
       const tall=1.147+.674*sin(.513*i+v*.641)**2+.273*r()
       if(z0>13.143){
         const h=max(W-.041,k.height(px,pz)-floor-.353)
         for(let f=0;f<(detail?6:4);f++){
           const t=a+f*2.396,d=.218+.342*r()
           spray(x0+sin(t)*d,h,z0+cos(t)*d,1.21+r()*.766,tall*(.622+.487*r()),t)
         }
       }
       if(!detail||j%2||v<19.5)continue
       const reach=3.08+2.39*r(),A=u+reach*nx,B=v+reach*nz
       const [e,b]=world(A,B)
       const h=max(W,k.height(e,b)-floor-.391)
       for(let f=0;f<5;f++){
         const t=a+f*2.423
         spray(A+.641*sin(t),h,B+.641*cos(t),2.433+.711*r(),tall*(1.251+r()*.643),t)
       }
     }
   }
   stone.dispose()
 }
 // The ends of these narrow balusters disappear into the iron rails.
 // Omit their hidden caps, sharing one profile across the entire front.
 let picket
 function railBay(x,y,z,w,h,n){
   box(x,y+h,z,w,.043,.052,iron)
   box(x,y+.09,z,w,.036,.025,iron)
   if(!near)return
   if(!picket){
     picket=new T.BoxGeometry(.021,1,.022)
     const I=picket.index.array
     picket.setIndex([...I.slice(0,12),...I.slice(24)])
   }
   for(let j=0;j<n;j++){
     petal.makeScale(1,h,1).setPosition(x-w*.5+w*(j+.5)/n,y+h*.5,z)
     k.add(picket,iron,petal)
   }
 }
 function canopy(){
   // Low floating terrace cover, folding leaves and fluted fascia.
   const azure=near?material(k,'Haint blue',192,192,(c,W,H)=>{
      const g=c.createLinearGradient(0,0,0,H)
      g.addColorStop(0,'#90aebf');g.addColorStop(.071,'#a8c3d3')
      g.addColorStop(.77,'#b2ccda');g.addColorStop(1,'#9db9c7')
      c.fillStyle=g;c.fillRect(0,0,W,H)
      // Narrow painted tongue-and-groove planks under the awning.
      for(let j=0;j<24;j++){
        c.fillStyle='rgba(34,61,74,.17)';c.fillRect(j*8,0,.67,H)
        c.fillStyle='rgba(238,246,241,.19)';c.fillRect(j*8+.82,0,.81,H)
      }
   },true):blue
   if(near)azure.map.repeat.set(.240384615,.143)
   box(12,3.996,6.884,41.938,.19,14.321,azure)
   box(12,4.197,3.35,42.074,.162,7.277,cloth,0,-.029)
   box(12,4.247,10.57,42.1,.164,7.402,white,0,.021)
   box(11.988,3.921,13.804,42.085,.432,.51,cream)
   box(11.99,-.054,13.842,41.702,.196,.512,pale)
   box(11.99,far?.379:.056,13.748,41.702,far?.746:.094,.28,far?deep:stone)
   box(-8.853,1.96,6.946,.184,3.899,13.88,0x384944)
   box(31.383,1.96,5.572,2.902,3.896,.14,green)
   for(const x of posts){
     if(far){box(x,1.943,13.64,.352,3.873,.355,cream);continue}
     // The white peristyle is round. Preserve the square abacus, torus,
     // astragal and the plinth where the wrought-iron rails meet it.
     circle(x,1.947,13.754,.201,3.316,white,near?18:9)
     box(x,.178,13.754,.584,.226,.583,white)
     box(x,3.642,13.754,.602,.184,.589,cream)
     if(near){
       for(const [y,r,h,c] of [[.311,.276,.083,cream],[.394,.239,.087,cream],[3.367,.234,.075,pale],[3.459,.25,.126,cream],[3.53,.284,.061,white]])
         circle(x,y,13.754,r,h,c,14)
       box(x,3.807,7.01,.182,.213,13.232,0x95afbd)
     }
   }
   if(far)return
   box(11.988,4.168,13.981,42.151,.097,.307,white)
   box(11.988,3.767,13.998,42.016,.093,.194,pale)
   box(11.955,-.204,14.043,41.602,.201,.172,0x988879)
   box(11.955,-.413,14.029,41.605,.19,.152,0x5d5c4e)
   if(near)for(let j=0;j<36;j++)box(-8.36+1.142*j,-.191,14.137,.016,.178,.027,0x736d60)
   if(near){
     // Stone cap sits on darker, irregularly damp courses. Keep the
     // boarding ramp clear where it meets the last bay.
     box(10.59,-.311,14.077,38.62,.042,.097,0x514f41)
     box(10.59,-.103,14.087,38.62,.039,.095,0xafa289)
     box(10.59,-.529,14.065,38.62,.118,.121,0x343d2d)
     const r=k.rng(19831)
     let a=-8.707,y=-.384
     while(a<29.88){
       const b=min(29.88,a+.31+r()*.611)
       const t=-.372-r()*.093
       panel([a,-.484,14.119],[b,-.484,14.119],[b,t,14.119],[a,y,14.119],r()<.61?0x484c37:0x444935)
       a=b;y=t
     }
     for(let x of posts){
       // Recesses beneath the plinths and socket plates at the rail.
       box(x,.062,13.754,.613,.05,.605,0xc5bda9)
       box(x,.081,13.754,.599,.031,.611,0xb0a896)
       if(!detail||x>29)continue
       box(x,-.197,14.165,.306,.217,.074,0x837e70)
       box(x,-.197,14.21,.196,.138,.024,0x34443d)
       for(let i=-2;i<=2;i++)box(x+i*.035,-.197,14.227,.012,.138,.017,iron)
       for(let j=-2;j<=2;j++){
         const u=x+.052*j,t=-.306-r()*.144
         panel([u+.006,t,14.137],[u+.016,t,14.137],[u+.036,-.28,14.137],[u-.005,-.28,14.137],0x4b4a37)
       }
     }
   }
   const shade=material(k,'Canvas stripes',256,256,(c,w,h)=>{
     c.fillStyle='#fff4dc';c.fillRect(0,0,w,h)
     c.fillStyle='#295842';c.fillRect(0,0,w*.493,h)
     c.fillStyle='#183a2d';c.fillRect(w*.504,0,6,h)
     c.fillStyle='#3e6552';c.fillRect(w*.563,0,3,h)
     const g=c.createLinearGradient(0,0,0,h)
     g.addColorStop(0,'rgba(39,27,20,.26)');g.addColorStop(.17,'rgba(45,44,29,.038)')
     g.addColorStop(.83,'rgba(34,32,19,.074)');g.addColorStop(1,'rgba(59,41,23,.24)')
     c.fillStyle=g;c.fillRect(0,0,w,h)
     // Pinstripes at the canvas seams, with a thicker stitched return.
     for(let v of [4,h-9]){
       c.fillStyle='rgba(46,38,18,.33)';c.fillRect(0,v,w,2)
       c.fillStyle='rgba(237,232,201,.41)'
       for(let x=0;x<w;x+=8)c.fillRect(x,v+2,4,1)
     }
     for(let x of [0,123,134,245]){
       c.fillStyle='rgba(42,38,19,.19)';c.fillRect(x,0,2,h)
       c.fillStyle='rgba(239,230,194,.29)';c.fillRect(x+2,0,2,h)
     }
   },true)
   shade.map.repeat.x=2.918;shade.side=T.DoubleSide
   function sail(j){
     // Measure texture distance across the stretched run rather than
     // across a plane's normalised UVs. The green and ivory returns
     // follow the same folds at the hem and the crown.
     const n=detail?8:4,d=detail?4:2
     const span=4.078,periods=12/2.918
     const draw=1-.078*(1+sin(.95*j+.27))*.5
     const edge=t=>-.442-.021*sin(t*PI)
     const roof=(u,v)=>[(u-.5)*span,
        edge(u)*v-.044*sin(PI*v)+.006*cos(6.283*(12*u+.5))*v,
        .002+draw*1.22*v]
     const hem=u=>[(u-.5)*span,-.642-.027*sin(u*PI)-.009*sin(6*PI*u+j),.011+draw*1.22]
     for(let i=0;i<n;i++){
       const a=i/n,b=(i+1)/n,U=a*periods,V=b*periods
       for(let q=0;q<d;q++){
         const v=q/d,w=(q+1)/d
         quad(roof(a,v),roof(a,w),roof(b,w),roof(b,v),shade,[U,1-v,U,1-w,V,1-w,V,1-v])
       }
       quad(hem(a),hem(b),roof(b,1),roof(a,1),shade,[U,0,V,0,V,1,U,1])
     }
     box(0,-.447,draw*1.194,4.083,.049,.045,deep)
     for(let s of S){
       const z=draw*1.197
       rod(s*1.979,-.884,-.137,s*1.979,-.443,z,.019,cream,5)
       if(detail){
         box(s*1.979,-.856,-.124,.067,.174,.076,0x817458)
         box(s*1.979,-.445,z,.064,.091,.081,0xb3a781)
       }
     }
   }
   function trimBays(start,end){
     for(let j=start;j<end;j++){
       const x=posts[j]+bay/2
       railBay(x,.108,13.78,3.788,.849,18)
       group(x,3.771,13.935,0,()=>{
         if(near)sail(j)
         else{
           plane(0,-.218,.609,4.078,1.317,shade,0,-1.222)
           plane(0,-.548,1.227,4.078,.217,shade)
           box(0,-.444,1.206,4.083,.052,.049,deep)
         }
       })
       box(x,.938,13.937,2.891,.237,.304,0x345440)
       if(!near)continue
       // The folding leaves stack to either side of a clear opening.
       for(let s of S)for(let i=0;i<2;i++){
         const d=x+s*(1.817-.096*i)
         group(d,1.821,13.516,.08*(i?1:-1),()=>{
           box(0,0,0,.036,3.506,.589,0xe2ebdf)
           box(0,-1.613,0,.047,.211,.607,cream)
           // White folding sash around a slim, dark reflected pane.
           // Only the inward leaf needs hardware in the visible opening.
           for(let side of S){
             // A single narrow leaf reflects a crop of the park.
             // Preserve the proportions of the glow and the tree line.
             const u=.058+((j*3+i+2*s+12)%7)*.117,v=u+.115
             const X=.022*side,Z=.253*side
             quad([X,-1.388,Z],[X,-1.388,-Z],[X,1.566,-Z],[X,1.566,Z],panes(),
                [u,0,v,0,v,1,u,1])
           }
           if(i&&detail){
             const u=-s*.028
             box(u,-.682,-.25,.025,.231,.047,bronze)
             box(u-s*.021,-.678,-.228,.023,.146,.032,0x5c543f)
             for(let h of [-1.437,.846])box(0,h,.303,.048,.133,.053,0x88754e)
           }
         })
       }
       box(x,3.55,13.666,3.862,.083,.169,pale)
       box(x,1.048,13.938,2.945,.042,.341,0x1e3927)
       for(let i=-1;i<=1;i++)box(x+i*1.362,.868,13.987,.028,.375,.298,iron)
       petunias(x,1.185,14.066,2.992,.402,.614,j+545)
     }
   }
   group(32.84,0,8.012,Q,()=>{
     for(let s of S){
       box(s*1.941,1.489,0,1.713,2.967,.115,glass)
       if(near)plane(s*1.941,1.846,.062,1.701,2.113,panes())
       box(s*1.143,1.53,.052,.186,3.098,.21,cream)
       box(s*1.078,1.485,.77,.091,2.94,1.277,green)
       box(s*.99,1.291,1.2,.078,.496,.049,bronze)
       if(near){
         for(let i of [1.249,1.653,2.105,2.55])box(s*i,1.92,.082,.039,2.14,.057,cream)
         for(let i of [.833,1.592,2.351])box(s*1.97,i,.092,1.602,.066,.054,cream)
         box(s*1.967,.408,.056,1.625,.762,.119,green)
         box(s*1.967,.408,.122,1.438,.595,.052,deep)
         box(s*1.967,.408,.153,1.309,.486,.042,green)
         box(s*1.078,1.814,.785,.112,1.883,.993,glass)
         for(let y of [1.43,1.95,2.461])box(s*1.078,y,.785,.128,.054,1.002,cream)
       }
     }
     box(0,3.457,.01,5.706,.87,.19,cream)
     box(0,3.192,.103,5.66,.074,.078,white)
     box(0,3.634,.107,5.71,.143,.151,pale)
   })
   k.phases(function westBays(){trimBays(0,5)},function eastBays(){trimBays(5,10)})
 }
 function entrance(){
   const c=0x17251f,d=0x253d33,pitch=2.964
   // Two trees flank the gate in front of the garden fence. Keep
   // their stems and the narrow raised beds clear of both aisles.
   k.world?.motion?.t?.planted?.([
     [37.588,-.215,10.874,14.24,4.46,.352,1,.047],
     [37.63,-.22,4.926,15.86,5.223,.413,1,2.16]
   ],{name:'Loeb · east court',far:!near})
   if(far)return
   const canopy=material(k,'Tent stripe',256,192,(c,w,h)=>{
     for(let i=0;i<8;i++){
       const x=w/8*i,g=c.createLinearGradient(x,0,x+w/8,0)
       g.addColorStop(0,i%2?'#30483b':'#172f28');g.addColorStop(.45,i%2?'#596452':'#30493f')
       g.addColorStop(1,i%2?'#3a5448':'#223a32')
       c.fillStyle=g;c.fillRect(x,0,w/8,h)
     }
   })
   canopy.side=T.DoubleSide
   group(38.123,0,8.012,Q,()=>{
     const L=5.153,h=1.617,top=3.823
     for(let s of S){
       const b=s*h
       const A=[0,top,-L],B=[b,pitch,-L],C=[b,pitch,.169],D=[0,top,.169]
       quad(A,B,C,D,canopy,[0,0,1,0,1,1,0,1])
       box(s*1.559,pitch-.13,-2.514,.093,.264,5.347,c)
       rod(b,pitch,.183,0,top,.183,.022,0x162f27,5)
       rod(b,pitch,.147,b,pitch,-L,.026,0x1d362e,5)
       if(near)for(let i=0;i<4;i++){
         const z=-i*1.631-.112
         rod(0,top-.083,z,b,pitch-.091,z,.023,0x786449,5)
         rod(0,top-.082,z,0,top-.36,z,.013,bronze,5)
       }
     }
     // Split the canopy along its centre line instead of repeating
     // the apex and leaving a zero-area return triangle.
     quad([0,top,.172],[-h,pitch,.172],[0,pitch,.172],[h,pitch,.172],canopy,[.5,1,0,0,.5,0,1,0])
     box(0,pitch-.139,.109,3.229,.312,.125,0x0c2520)
     label('Door','CENTRAL PARK BOATHOUSE',0,pitch-.134,.178,3.172,.273)
     if(near)for(let i=0;i<3;i++){
       const z=-i*1.588-.238
       circle(0,top-.43,z,.073,.061,bronze,8)
       light(0,top-.491,z,.058)
     }
     // Low garden fence, spearheads and open iron gates. A separate
     // menu board hangs to the visitor's left.
     function fence(x,X,H,count){
       const w=X-x
       for(let y of [.193,H-.319,H-.203])box((x+X)/2,y,0,w,.051,.048,c)
       for(let i=0;i<count;i++){
         const u=x+(i+.5)*w/count
         box(u,H*.5,0,.021,H-.061,.027,c)
         if(detail){
           box(u,H-.064,0,.047,.044,.046,d)
           rod(u,H-.038,0,u,H+.056,0,.014,0x867448,4)
         }
       }
       box(X,H*.487,0,.095,H,.093,c)
     }
     fence(-3.098,-1.453,2.073,11)
     fence(1.453,9.516,1.746,51)
     for(let s of S){
       const x=s*1.453
       box(x,1.344,0,.171,2.706,.176,c)
       box(x,.221,0,.227,.476,.228,d)
       box(x,2.392,0,.231,.103,.236,c)
       circle(x,2.444,.063,.103,.091,bronze)
       light(x,2.638,.063,.184)
       for(let y of [.276,1.852,2.051])box(x,y,-.748,.049,.061,1.563,c)
       if(near)for(let i=0;i<10;i++)box(x,1.159,-.173-i*.137,.027,2.204,.024,c)
       box(x,1.099,-1.477,.067,2.188,.071,c)
       // The tapered white pots have a narrow wire foot and thick rims.
       group(s*1.711,-.043,.275,0,()=>{
         const g=k.shared.LoebPot??=new T.CylinderGeometry(.312,.217,.43,16)
         petal.makeTranslation(0,.229,0);k.add(g,cream,petal)
         circle(0,.434,0,.332,.073,white,16)
         circle(0,.088,0,.246,.061,pale,16)
         if(near)petunias(0,.582,.031,.785,.612,.552,s+30)
       })
     }
     const x=1.955
     box(x,1.657,.072,.573,.653,.091,bronze)
     box(x,1.657,.133,.526,.601,.043,c)
     label('Banquet','BANQUET',x,1.718,.163,.465,.113)
     for(let s of S)rod(x+.103,1.574,.167,x+.027,1.574+.037*s,.167,.01,0xf5e9ba,4)
     rod(x-.096,1.574,.167,x+.092,1.574,.167,.009,0xc1a773,5)
     if(near){
       const v=-2.42
       box(v,1.542,.049,.855,1.069,.125,deep)
       box(v,1.489,.12,.75,.789,.054,cream)
       label('Notice','CENTRAL PARK BOATHOUSE',v,1.981,.132,.821,.144)
       paper(0,v,1.493,.155,.726,.774)
       box(v,2.086,.082,.966,.073,.237,0x1e4133)
       box(v,2.142,.085,.793,.053,.203,green)
     }
   })
   for(let [x,z,w,d] of [[37.582,10.839,.884,.925],[37.326,4.526,1.241,2.721]]){
     box(x,.061,z,w,.26,d,0x68523b)
     box(x,.19,z,w+.094,.103,d+.072,0xb0a189)
     if(near)for(let i=-1;i<=1;i++)petunias(x+.213,.454,z+d*.269*i,w*.912,.483,.647,187+i)
   }
   // The lower service roof continues as a white trellis at the cafe.
   for(let s of S){
     const x=33.586+s*3.092
     for(let z of [-1.329,5.422]){
       box(x,1.674,z,.21,3.336,.213,cream)
       box(x,3.277,z,.321,.204,.323,white)
     }
     box(x,3.433,2.069,.158,.158,7.476,cream)
   }
   for(let j=0;j<7;j++)box(33.602,3.601,-1.535+j*1.169,6.791,.183,.163,0xfff6df)
   if(near)for(let j=0;j<18;j++)box(30.3+j*.391,3.741,1.992,.047,.106,7.426,cream)
 }
 function papers(){
   return material(k,'Menus and tickets',768,512,(c,W,H)=>{
     const pages=[
       ['Summer Dining','LUNCH','Oysters     •     Shrimp','Caesar Salad','Clam Chowder','Mussels','Steak Frites','BRUNCH','Omelet     •     Eggs'],
       ['CAFÉ','Espresso','Cappuccino','Americano','Filter Coffee','COLD DRINKS','Iced Tea','Lemonade'],
       ['THE LAKE','ROWBOATS','Tickets at the window','Life jackets on the dock','','Departure','South end of the pier'],
       ['Boathouse','BOAT RENTALS','Rowboats','THE LAKE'],
       ['EAST 72ND STREET','Central Park','BOATHOUSE','NEW YORK CITY'],
       ['BIRD REGISTER','Mallard','Great egret','Blackbird','Green heron','Robin','Cardinal']
     ]
     for(let i=0;i<pages.length;i++){
       const dark=i===1
       c.save();c.translate((i%3)*256,(i>2?1:0)*256)
       c.fillStyle=dark?'#1f3733':'#eee6ce';c.fillRect(0,0,256,256)
       c.strokeStyle=dark?'#d5b887':'#a78348';c.lineWidth=2;c.strokeRect(6,6,244,244)
       c.strokeRect(11,11,234,234);c.textAlign='center';c.textBaseline='middle'
       c.fillStyle=dark?'#fbebc8':'#2a4c42'
       const [title,...list]=pages[i]
       if(i===5){
         // A small record of birds seen from the Lake. Page and spine
         // shadows live in this otherwise unused corner of the paper map.
         const g=c.createLinearGradient(0,0,256,0)
         for(const [t,col] of [[0,'#d6c199'],[.19,'#fff9e7'],[.43,'#f4e7cc'],[.5,'#ac8a63'],[.55,'#e2d3b5'],[.75,'#fffbf0'],[1,'#e7d6b5']])g.addColorStop(t,col)
         c.fillStyle=g;c.fillRect(0,0,256,256)
         c.font='bold 13px Georgia';c.fillStyle='#243f36';c.fillText(title,63,55,98)
         c.font='italic 11px Georgia';c.fillText('Central Park',63,73)
         c.fillRect(24,85,78,1)
         // The egret sketched on the flyleaf.
         c.strokeStyle='#516456';c.lineWidth=2.8;c.beginPath()
         c.moveTo(30,119);c.lineTo(51,114)
         c.bezierCurveTo(72,111,41,143,55,150)
         c.bezierCurveTo(68,151,71,125,101,153)
         c.bezierCurveTo(82,144,81,172,53,158)
         c.bezierCurveTo(36,150,57,122,52,119)
         c.closePath();c.stroke()
         c.lineWidth=1.5
         for(let x of [62,68]){
           c.beginPath();c.moveTo(x,162);c.lineTo(x-6,176)
           c.lineTo(x-3,190);c.lineTo(x-10,191);c.stroke()
         }
         c.fillRect(26,194,64,1)
         c.fillRect(46,199,45,1)
         c.font='bold 10px Georgia';c.fillText('NOTES',192,24)
         c.font='italic 12px Georgia';c.textAlign='left'
         for(let n=0;n<10;n++){
           const y=39+19*n
           c.fillStyle='#b2b593';c.fillRect(143,y+10,99,.93)
           if(n<list.length){
             c.fillStyle=n%3?'#244659':'#4f3e32'
             c.fillText(list[n],146+2*sin(5*n),y+2,88)
           }
         }
         c.restore();continue
       }
       c.font='bold 25px Georgia';c.fillText(title,128,34,201)
       c.fillRect(58,53,140,2)
       if(i===3||i===4){
         c.beginPath();c.moveTo(41,114);c.lineTo(216,114);c.lineTo(188,143);c.lineTo(72,143);c.fill()
         c.strokeStyle='#284c41';c.lineWidth=7;c.beginPath();c.moveTo(68,162);c.lineTo(181,74);c.stroke()
         c.font='bold 21px Georgia';c.fillText(list[0],128,187,192)
         c.font='16px Georgia';c.fillText(list[2],128,224,183)
       }else{
         for(let j=0;j<list.length;j++){
           const text=list[j],caps=text===text.toUpperCase()
           c.font=caps?'bold 16px Georgia':'17px Georgia'
           c.fillText(text,128,63+(j+.5)*174/list.length,203)
         }
       }
       c.restore()
     }
   })
 }
 function paper(slot,x,y,z,w,h){
   const art=papers()
   const l=(slot%3+.008)/3,t=1-((slot>2?1:0)+.008)/2,r=l+.984/3,b=t-.984/2
   quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],art,[l,b,r,b,r,t,l,t])
 }
 function trim(){
   if(!near)return
   box(34.137,.007,8.012,1.955,.011,2.074,0x504531)
   for(let i=0;i<37;i++)box(33.19+i*.052,.014,8.012,.019,.005,2.055,0x927652)
   label('Boat sign','ROWBOATS',36.484,1.543,12.864,1.694,.373,Q)
   group(36.472,0,12.866,Q,()=>{
     for(let i=-4;i<=4;i++)box(i*.183,1.05,.001,.022,2.079,.011,deep)
     box(0,.874,.027,.83,.949,.036,cream)
     paper(3,0,.874,.055,.789,.927)
   })
   // Hand-laid diamonds, crosses and small corner tesserae in a black
   // and ivory border. The red field remains between the two aisles.
   const border=material(k,'Encaustic border',512,128,(c,w,h)=>{
     const sq=(x,y,a,r,color)=>{
       c.save();c.translate(x,y);c.rotate(r);c.fillStyle=color;c.fillRect(-a,-a,a*2,a*2);c.restore()
     }
     const ivory='#e6d8b7',black='#2a322f',brown='#774735'
     c.fillStyle=black;c.fillRect(0,0,w,h)
     for(let y of [5,12,112,119]){
       c.fillStyle=ivory;c.fillRect(0,y,w,3)
     }
     for(let i=0;i<8;i++){
       const x=64*i+32
       sq(x,64,30.25,PI/4,ivory)
       sq(x,64,20.37,PI/4,black)
       sq(x,64,9.137,0,ivory)
       for(let s of S){
         sq(x,64+15*s,4.92,0,ivory);sq(x+15*s,64,4.92,0,ivory)
         sq(x+32,64+33*s,9.267,PI/4,ivory)
         sq(x+32,64+33*s,4.158,PI/4,brown)
       }
       sq(x,64,4.763,PI/4,brown)
       c.fillStyle='#655a45';c.fillRect(x-32,0,1.34,h)
     }
   },true)
   border.map.repeat.set(.7135,2.7624)
   for(let z of [.689,6.971,9.501,13.152]){
     const x=z<1?11.695:11.033,w=z<1?24.35:39.328
     plane(x,.005,z,w,.362,border,0,-Q)
     for(let s of S)box(x,.006,z+s*.209,w,.005,.027,0xcab99a)
   }
 }
 function shades(){
   // Eight opal cluster chandeliers, wall sconces and suspended vents
   // in the powder-blue ceiling of the restored room.
   const metal=0x886038
   function pendant(x,z){
     const h=2.961
     circle(x,3.379,z,.013,.956,metal,6)
     circle(x,3.856,z,.084,.064,metal,8)
     circle(x,h,z,.048,.141,bronze,7)
     for(let j=0;j<6;j++){
       const a=PI/3*j+(x+z)*.137,t=j%2
       const X=x+.226*cos(a),Z=z+.226*sin(a),Y=h-.194*t+.086
       rod(x,h,z,X,Y,Z,.013,bronze,5)
       light(X,Y,Z,.094)
     }
     circle(x,h-.163,z,.017,.287,metal,6)
     light(x,h-.316,z,.104)
   }
   for(let j=0;j<7;j++){
     const x=-6.631+5.708*j
     if(near)pendant(x,8.131)
     else light(x,2.911,8.131,.177)
   }
   if(!near)return
   for(let j=0;j<4;j++){
     const x=-4.379+j*10.239
     box(x,3.549,8.063,1.942,.568,2.617,0x83a4b4)
     box(x,3.277,8.063,2.032,.077,2.685,0xaac3ca)
     for(let s of S)for(let n=-1;n<=1;n++){
       const z=8.063+n*.804
       box(x+s*.976,3.564,z,.043,.375,.594,0x384c54)
       if(detail)for(let i=0;i<7;i++)box(x+s*1.001,3.414+i*.05,z,.027,.025,.568,0x8baab4,0,0,.279*s)
     }
   }
   for(let j=0;j<10;j++){
     const x=posts[j]+bay/2
     for(let z of [2.517,12.335]){
       circle(x,3.874,z,.092,.032,0x8d9c9a,8)
       circle(x,3.846,z,.068,.019,opal(),8)
     }
     if(j%2===0){
       circle(x,3.582,4.693,.027,.572,bronze,6)
       circle(x,3.203,4.693,.169,.198,0x655341,9)
     }
   }
 }
 function fans(){
   if(!near)return
   const frame=k.frame().clone(),g=new T.BoxGeometry(.143,.024,.773)
   const wood=k.shared.LoebFan||=new T.MeshStandardMaterial({color:0x613c2c,roughness:.484})
   const blades=new T.InstancedMesh(g,wood,20)
   blades.name='Loeb · ceiling fans';blades.matrixAutoUpdate=false
   const mat=new T.Matrix4(),t=k.time||{value:0},rot=new T.Euler()
   function turn(){
     for(let j=0;j<5;j++){
       const x=posts[2*j]+bay/2,a=t.value*(2.974+j*.271)+j
       for(let i=0;i<4;i++){
         const q=a+Q*i
         mat.makeRotationFromEuler(rot.set(0,q,.119,'YXZ')).setPosition(x+sin(q)*.519,3.194,4.693+cos(q)*.519)
         blades.setMatrixAt(4*j+i,mat.premultiply(frame))
       }
     }
     blades.instanceMatrix.needsUpdate=true
   }
   turn();blades.computeBoundingSphere();blades.boundingSphere.radius+=1
   g.addEventListener('dispose',()=>blades.dispose())
   k.parent.add(blades);onView(k.parent,turn)
 }
 function room(){
   // Recessed service windows, glazed panels, vertical boards and
   // brass scrolled sconces run along the back of the room.
   box(12.055,1.949,.106,41.47,3.893,.187,0xe6decc)
   box(12.055,.576,.237,41.45,1.117,.076,0xded6be)
   box(12.055,1.158,.248,41.47,.088,.242,cream)
   box(12.055,.096,.266,41.43,.159,.132,0x876f54)
   box(12.055,3.739,.298,41.47,.262,.277,cream)
   box(11.959,3.807,12.891,41.16,.181,.188,0x9ab8c4)
   for(let i=0;i<7;i++){
     const x=1.679+i*4.103
     if(i<6&&i!==2&&i!==5){
       box(x,2.273,.25,3.182,2.103,.17,cream)
       box(x,2.283,.349,2.986,1.918,.037,glass)
       box(x,1.204,.427,3.496,.117,.58,pale)
       if(near){
         plane(x,2.283,.372,2.981,1.917,panes())
         for(let s of S){
           box(x+s*.652,2.286,.402,.049,1.983,.068,cream)
           box(x+s*1.577,2.163,.382,.14,2.794,.171,white)
         }
         box(x,2.948,.413,3.096,.076,.079,cream)
         box(x,3.335,.372,3.494,.142,.293,white)
       }
     }
     if(near){
       const u=x-2.014
       box(u,1.799,.278,.367,3.474,.214,cream)
       box(u,3.448,.321,.505,.128,.286,pale)
       box(u,.58,.362,.421,1.143,.132,white)
       box(u,2.237,.411,.141,.229,.076,bronze)
       rod(u,2.194,.427,u,2.264,.572,.019,bronze,6)
       light(u,2.303,.586,.109)
     }
   }
   if(detail)for(let i=0;i<79;i++){
     const x=-.732+i*.312
     box(x,.637,.278,.031,.911,.013,pale)
     box(x,.649,.281,.017,.883,.017,white)
   }
   // The old blank wall concealed the private dining wing. Repeat the
   // glazed casements across its dark wood double doors.
   if(near)group(-8.716,0,8.023,Q,()=>{
     box(0,1.915,0,8.328,3.797,.164,0x664631)
     for(let i=-2;i<=2;i++){
       const x=i*1.472
       box(x,1.631,.113,1.273,2.982,.146,0x7a5033)
       plane(x,1.881,.196,1.118,1.984,panes())
       for(let s of S)box(x+s*.604,1.894,.223,.077,2.072,.081,0x966448)
       box(x,.519,.225,1.028,.541,.081,0x593523)
       box(x,1.834,.208,1.109,.057,.046,bronze)
       box(x,1.872,.208,.049,1.931,.046,bronze)
       box(x+.503,1.114,.277,.045,.341,.074,bronze)
     }
     for(let s of S)light(s*3.813,2.337,.245,.129)
     box(0,3.272,.164,7.956,.249,.294,0x7f5136)
   })
   box(-5.161,.526,3.904,7.002,1.019,.826,blue)
   box(-5.16,1.071,3.9,7.228,.085,1.078,cream)
   box(-1.732,.548,2.066,.641,1.042,3.09,mahogany)
   box(-1.73,1.071,1.989,.772,.084,2.736,stone)
   box(-5.245,1.82,.366,6.497,3.401,.197,0x364c4a)
   box(27.26,.573,2.744,5.167,1.135,.799,mahogany)
   box(27.26,1.169,2.744,5.378,.074,.893,cream)
   if(!near)return
   box(30.801,.581,10.186,1.55,1.121,.749,mahogany)
   box(30.801,1.165,10.186,1.722,.076,.842,pale)
   if(!detail)box(30.801,1.369,10.248,.506,.338,.075,ebony,0,.221)
   if(detail){
     // Pivoting desk display, brushed casing and cable back to the
     // clerk. The stand leaves room for the open book and a pencil.
     group(30.801,1.203,10.269,0,()=>{
       box(0,.009,.027,.249,.018,.187,0x626764)
       box(0,.021,.029,.198,.012,.139,0x777873)
       box(0,.108,.041,.087,.183,.033,0x4b504d,0,-.119)
       rod(-.089,.197,.019,.089,.197,.019,.028,0x858982,8)
       rod(.042,.166,.044,.068,.051,.119,.006,0x30302e,5)
       rod(.068,.051,.119,.094,.009,.351,.006,0x30302e,5)
       rod(.094,.009,.351,.094,-.101,.354,.006,0x30302e,5)
       const slope=.231
       function surface(x,y,z,w,h,d,c){
         box(x,.227+y*cos(slope)-z*sin(slope),y*sin(slope)+z*cos(slope),w,h,d,c,0,slope)
       }
       surface(0,0,0,.431,.259,.021,0x202423)
       surface(0,0,.012,.414,.243,.006,0x273331)
       surface(0,0,-.012,.426,.254,.009,0x444944)
       surface(0,-.018,-.022,.279,.127,.019,0x515957)
       for(let i=-5;i<=5;i++)surface(i*.021,-.061,-.032,.011,.021,.003,0x282d2d)
       surface(0,.011,-.033,.053,.015,.004,0x7c817d)
       for(let i of S)surface(i*.193,-.104,-.017,.012,.009,.003,0x696d68)
       // A small tent card faces arriving diners below the counter screen.
       box(0,.031,-.183,.29,.052,.029,0x6e6047)
       label('Notice','',0,.032,-.199,.281,.045,PI)
     })
     // Host desk, open register by the entrance. Leather cover, page
     // block, center fold, red silk bookmark and a pencil off the edge.
     group(31.344,1.203,10.118,PI+.09,()=>{
       box(0,.008,0,.435,.016,.339,0x244138)
       box(0,.026,0,.415,.022,.323,0xc4ad89)
       const leaf=papers()
       for(let s of S){
         const l=.833333+s*.002,m=.833333+s*.082,r=.833333+s*.163
         const A=[s*.001,.039,s*.157],B=[s*.104,.056,s*.159],C=[s*.207,.045,s*.158]
         const D=[s*.001,.039,-s*.157],E=[s*.104,.056,-s*.159],F=[s*.207,.045,-s*.158]
         const t=s>0?.496:.004,b=.5-t
         quad(A,B,E,D,leaf,[l,b,m,b,m,t,l,t])
         quad(B,C,F,E,leaf,[m,b,r,b,r,t,m,t])
         panel(B,A,[A[0],.036,A[2]],[B[0],.036,B[2]],0xcbb891)
         panel(C,B,[B[0],.036,B[2]],[C[0],.036,C[2]],0xddcfb1)
         panel(E,F,[F[0],.036,F[2]],[E[0],.036,E[2]],0xcbb891)
         panel(D,E,[E[0],.036,E[2]],[D[0],.036,D[2]],0xd9c395)
         panel(F,C,[C[0],.036,C[2]],[F[0],.036,F[2]],0xeee2c7)
       }
       panel([.028,.001,.233],[.042,.001,.229],[.004,.033,.154],[-.006,.033,.154],0x9a3b24)
       rod(.258,.007,.029,.235,.007,-.132,.006,0xb98b51,5)
       rod(.258,.007,.029,.261,.007,.049,.004,0x433732,5)
     })
     // A pair of loaner field glasses beside the desk display.
     group(30.239,1.203,10.125,.203,()=>{
       for(let s of S){
         const u=s*.046
         rod(u,.041,-.084,u,.041,.044,.041,0x25332d,8)
         rod(u,.041,.041,u,.041,.053,.043,0x303433,8)
         rod(u,.041,.053,u,.041,.056,.033,0x567978,8)
         rod(s*.039,.041,-.113,s*.039,.041,-.071,.028,ebony,8)
       }
       box(0,.041,-.033,.075,.043,.074,ebony)
       rod(0,.059,-.067,0,.059,-.031,.025,0x75654a,7)
     })
   }
   rod(-8.366,.183,4.534,-1.91,.183,4.534,.036,bronze)
   for(let i=0;i<=5;i++)box(-8.428+i*1.277,.538,4.329,.071,.957,.072,mahogany)
   for(let j=0;j<3;j++){
     const y=1.236+j*.682
     box(-5.103,y,.71,6.239,.057,.473,mahogany)
     for(let i=0;i<20;i++){
       const x=-7.842+i*.291,h=.226+.156*rand()
       circle(x,y+.034+h/2,.732,.075,h,[deep,0xaa6730,0x527668,0xba975f][i%4],6)
       circle(x,y+h+.094,.732,.033,.13,0x423226,6)
       if(detail)box(x,y+h*.54,.802,.087,.089,.009,cream)
     }
   }
   // Three hand-drawn botanical panels share an atlas. Leaf veins,
   // anthers and framing fillets remain visible at first person.
   const work=material(k,'Herbarium',768,360,(c,w,h)=>{
     const r=k.rng(7169),flower=['#b34a34','#557782','#b07125']
     c.fillStyle='#f2e4c6';c.fillRect(0,0,w,h)
     function oval(x,y,w,h,a,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()}
     for(let j=0;j<3;j++){
       c.save();c.translate(j*256,0)
       for(let k=0;k<8;k++){
         const x=40+175*r(),y=55+168*r()
         c.strokeStyle='#49563d';c.lineWidth=2.163;c.beginPath();c.moveTo(116+r()*15,316);c.quadraticCurveTo(x+17,232,x,y);c.stroke()
         for(let i=0;i<5;i++){
           const t=.24+i*.106,s=i%2?1:-1,X=120+(x-120)*t+18*s,Y=310+(y-310)*t-9
           oval(X,Y,24,6,s*-.684,i%2?'#4b6339':'#76814b')
           oval(X,Y,21,.76,s*-.684,'#b5b071')
         }
         for(let m=0;m<8;m++){
           const a=m*PI/4
           oval(x+.11+12*cos(a),y+11*sin(a),14,7,a,flower[j])
           oval(x+9*cos(a),y+9*sin(a),10,2,a,'rgba(255,216,168,.45)')
         }
         oval(x,y,6,7,0,'#e6a03f')
       }
       c.strokeStyle='#8d774a';c.lineWidth=2;c.strokeRect(10,10,236,340)
       c.restore()
     }
   })
   for(let j=0;j<3;j++){
     const x=1.679+[2,5,6][j]*4.103
     box(x,2.349,.261,1.439,1.939,.113,mahogany)
     box(x,2.349,.321,1.362,1.839,.07,bronze)
     box(x,2.349,.369,1.313,1.792,.052,cream)
     quad([x-.576,1.566,.404],[x+.576,1.566,.404],[x+.576,3.132,.404],[x-.576,3.132,.404],work,
       [j/3,0,(j+1)/3,0,(j+1)/3,1,j/3,1])
   }
   label('Bar','BAR',-5.136,3.317,.629,3.21,.477)
   label('Drinks','COFFEE',27.124,3.527,.573,3.91,.438)
 }
 function service(){
   if(!near)return
   const steel=0xb1b9b0,dark=0x372d26,gilt=0xb89151
   // Frames and rails beneath the travertine. An Italian two-group
   // machine, portafilters, cup warmer and oak pastry case on top.
   for(let i=0;i<5;i++){
     const x=25.217+i*1.022
     box(x,.617,3.162,.946,.825,.043,0x512f22)
     box(x,.616,3.188,.836,.699,.024,0x8c5434)
     box(x,.612,3.217,.716,.584,.043,0x77452c)
   }
   box(27.26,.083,3.129,5.226,.137,.107,dark)
   box(27.26,1.074,3.172,5.207,.066,.074,gilt)
   rod(24.882,.186,3.34,29.531,.186,3.34,.032,gilt,8)
   for(let i=0;i<5;i++)rod(24.954+1.117*i,.182,3.134,24.954+1.117*i,.182,3.34,.021,bronze,6)
   group(27.538,1.204,2.701,0,()=>{
     box(0,.061,0,1.021,.122,.438,steel)
     box(0,.278,-.11,.964,.326,.253,0x4d5e59)
     box(0,.424,.046,.988,.167,.394,0x355043)
     box(0,.52,.041,.967,.038,.386,steel)
     box(0,.465,.247,.884,.039,.017,gilt)
     for(let s of S){
       const x=.229*s
       circle(x,.329,.141,.089,.126,steel,9)
       rod(x,.309,.193,x+s*.061,.308,.431,.027,dark,6)
       circle(x,.177,.139,.047,.097,white,8)
       box(x,.452,.253,.142,.067,.021,0x1e3028)
       for(let i=0;i<4;i++)box(x+.034*i-.051,.452,.269,.023,.019,.013,0xe5e0bd)
     }
     for(let i=0;i<6;i++){
       const x=-.345+i*.138
       circle(x,.592,.097,.051,.11,cream,9)
       circle(x,.641,.097,.052,.018,white,8)
       circle(x,.651,.097,.043,.007,0x7b6a5b,8)
     }
   })
   group(25.535,1.207,2.747,0,()=>{
     for(let s of S)for(let d of S)box(.617*s,.328,.247*d,.029,.644,.028,bronze)
     box(0,.669,0,1.312,.079,.59,cream)
     for(let j=0;j<2;j++){
       const h=.047+j*.286
       box(0,h,0,1.292,.044,.571,0x917b61)
       box(0,h+.022,0,1.263,.024,.511,cream)
       for(let i=0;i<6;i++){
         const x=(-2.5+i)*.187
         flower(x,h+.112,.051,.091,.072,.128,j?0xb7803f:0x835137)
         if(detail)flower(x,h+.143,.072,.078,.043,.096,j?0xd5a954:0xb97541)
       }
     }
   })
   box(29.056,1.361,2.824,.479,.309,.09,ebony,0,.279)
   box(29.056,1.376,2.871,.42,.248,.021,0x27484c,0,.279)
   box(28.936,2.492,.309,1.554,1.919,.189,0x795940)
   paper(1,28.936,2.492,.416,1.437,1.782)
   for(let i=0;i<6;i++){
     const x=-8.163+i*1.143
     box(x,2.161,.507,.051,2.154,.057,gilt)
     for(let j=0;j<4;j++){
       const X=x+.167+.177*j
       circle(X,2.456,.957,.036,.021,steel,7)
       circle(X,2.369,.957,.011,.169,0xa0b6bb,5)
       circle(X,2.251,.957,.043,.068,0xbdc6c2,6)
     }
   }
   rod(-8.22,2.466,.956,-1.973,2.466,.956,.023,bronze,6)
   for(let s of S){
     const x=-5.167+2.814*s
     box(x,1.159,3.863,.499,.077,.329,0x887a67)
     for(let i=0;i<5;i++)circle(x+(i-2)*.081,1.267,3.902,.033,.139,0xc0c9bb,7)
   }
   box(-8.557,1.591,2.056,.097,2.764,2.726,0x5d3c2a)
   for(let i=0;i<4;i++)box(-8.482,.486+i*.673,2.084,.153,.042,2.523,0x9d8353)
   group(-8.388,1.516,2.077,Q,()=>paper(4,0,0,0,1.329,1.327))
 }
 function dining(){
   if(!near){
     if(!far)for(const [x,z] of tables){
       box(x,.647,z,.918,.272,.884,cloth)
       for(let s of S)box(x+s*.842,.654,z,.088,.548,.419,ebony)
     }
     return
   }
   // Keep fine glass, linen and bentwood out of the building stone
   // shader. One indexed mesh supplies all 62 chairs and settings.
   const pos=[],rgb=[],idx=[],C=new T.Color(),r=k.rng(737)
   function pt(x,y,z,c,t=1){
     pos.push(x,y,z);C.setHex(c);rgb.push(C.r*t,C.g*t,C.b*t)
     return pos.length/3-1
   }
   function join(a,b){
     for(let j=0;j<a.length;j++){
       const m=(j+1)%a.length
       idx.push(a[j],b[j],a[m],a[m],b[j],b[m])
     }
   }
   const A=new T.Vector3(),B=new T.Vector3(),n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
   function line(a,b,w,c,N=4,W=w){
     A.fromArray(a);B.fromArray(b);n.subVectors(B,A).normalize()
     const ref=Math.abs(n.y)<.94?[0,1,0]:[1,0,0]
     u.fromArray(ref);u.addScaledVector(n,-n.dot(u)).normalize();v.crossVectors(u,n)
     const P=[],Q=[]
     for(let i=0;i<N;i++){
       const s=sin(PI*2*i/N),t=cos(PI*2*i/N)
       const x=u.x*t+v.x*s,y=u.y*t+v.y*s,z=u.z*t+v.z*s
       P.push(pt(A.x+w*x,A.y+w*y,A.z+w*z,c,.833))
       Q.push(pt(B.x+W*x,B.y+W*y,B.z+W*z,c))
     }
     join(P,Q)
   }
   function spin(x,z,list,N=10,seal=true){
     let prev
     for(const [w,y,c,t] of list){
       const next=[]
       for(let i=0;i<N;i++){
         const a=i*2*PI/N
         next.push(pt(x+w*cos(a),y,z+w*sin(a),c,t))
       }
       if(prev)join(prev,next)
       prev=next
     }
     if(seal){
       const [,y,c,t]=list.at(-1),mid=pt(x,y,z,c,t)
       for(let i=0;i<N;i++)idx.push(mid,prev[(i+1)%N],prev[i])
     }
   }
   // The corners pull down and the free edges pleat toward the hem.
   const skirt=detail?12:8,upper=[],lower=[],hem=[]
   for(let j=0;j<4;j++)for(let i=0;i<skirt;i++){
     const a=j*Q,u=-1+2*i/skirt,q=abs(u)**5
     const x=cos(a)-sin(a)*u,z=sin(a)+cos(a)*u
     const f=sin(5.57*i+2.29*j),m=.991+.01*f
     const y=.476-.13*q+.019*f
     upper.push(pt(.461*x,.786,.461*z,0xfffaf1,1.016))
     lower.push(pt(.467*x*m,.742,.467*z*m,0xfff9ed,.973+.017*f))
     hem.push(pt((.49+.019*f)*x,y,(.49+.014*f)*z,0xfff7e8,.872+.088*f-.135*q))
   }
   join(hem,lower);join(lower,upper)
   const top=pt(0,.787,0,0xffffff)
   for(let i=0;i<upper.length;i++)idx.push(top,upper[(i+1)%upper.length],upper[i])
   for(let s of S)for(let j of S)line([.346*s,.005,.346*j],[.343*s,.73,.343*j],.035,mahogany,4,.041)
   const cane=0xb28a54,wood=0x271913
   for(let s of S){
     const x=s*.749
     spin(x,0,[[.211,.419,wood],[.219,.459,0x43281d],[.196,.475,cane],[.184,.482,0xbb905e]],detail?12:9)
     for(let b of S){
       line([x-s*.171,.006,.179*b],[x-s*.131,.428,.134*b],.017,wood,5,.022)
       line([x+s*.171,.005,.167*b],[x+s*.192,.789,.15*b],.017,wood,5,.023)
       if(detail)line([x-s*.16,.204,.156*b],[x+s*.179,.204,.156*b],.009,wood)
     }
     for(let j=0;j<(detail?2:1);j++){
       const h=j?.093:.151,Y=j?.736:.784
       const q=t=>[x+s*(.192+.022*sin(t)),Y+h*.81*sin(t),h*cos(t)]
       const count=j?5:7
       for(let i=0;i<count;i++)line(q(i*PI/count),q((i+1)*PI/count),j?.015:.021,wood,4)
       if(j)for(let b of S)line([x+.144*s,.466,.061*b],[x+.195*s,Y,h*b],.015,wood,4)
     }
     // Thin china, pale green stemware and a bread-coloured napkin.
     spin(s*.291,0,[[.106,.789,0x879296],[.136,.811,white],[.109,.814,0xd4e0e0],[.096,.801,0xfffafa]],detail?11:8)
     line([s*.191,.797,s*.179],[s*.387,.797,s*.179],.008,0xbac5bd,4,.011)
     line([s*.189,.796,-s*.183],[s*.389,.796,-s*.183],.011,0xb7c2bf,4,.009)
     if(detail){
       spin(s*.149,s*.256,[[.031,.789,0x9eafa9],[.012,.804,0xe5e9db],[.007,.852,0xa4c1bd],[.032,.868,0x95b4b3],
         [.042,.938,0xb6cdd1],[.038,.942,0xebf0ea],[.036,.907,0x78989d]],8)
       for(let i=-1;i<=1;i++)line([s*.196,.799,s*(.178+i*.005)],[s*.143,.798,s*(.178+i*.006)],.0028,0xe2e2da)
     }
   }
   spin(0,0,[[.041,.788,0x23553f],[.057,.889,0x1f6752],[.043,.937,0x52927c],[.044,.946,0x386d5a]],9)
   for(let j=0;j<5;j++){
      const t=2.4*j,x=.093*cos(t),z=.086*sin(t),y=1.011+.102*r()
      const c=[0xc65e36,0xdb7357,0xe5b367,0xf5d8b7,0xb14832][j]
      line([0,.919,0],[x,y,z],.004,0x496233,3)
      spin(x,z,[[.019,y-.019,0x607e45],[.038,y+.021,c],[.023,y+.048,c]],detail?6:4)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(idx);g.computeVertexNormals()
   const finish=k.shared.LoebLinen||=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.59})
   const mesh=new T.InstancedMesh(g,finish,tables.length)
   // A compact second exemplar is sufficient for a view from the
   // Lake. It carries the same hem height, chair hoops and flowers
   // without rendering thousands of invisible forks on that approach.
   pos.length=rgb.length=idx.length=0
   const edge=[],p=[]
   for(let i=0;i<4;i++){
     const x=i===0||i===3?-.46:.46,z=i<2?-.46:.46
     edge.push(pt(x*1.064,.402,z*1.062,0xe3d8bc))
     p.push(pt(x,.785,z,white))
     line([x*.773,.007,z*.773],[x*.773,.52,z*.773],.041,mahogany,3)
   }
   join(edge,p);idx.push(p[0],p[2],p[1],p[2],p[0],p[3])
   for(let s of S){
      const x=s*.749
      spin(x,0,[[.203,.419,ebony],[.216,.477,0xaa7744]],6)
      for(let j of S){
         line([x-s*.174,.01,.174*j],[x-s*.131,.43,.132*j],.023,ebony,3)
         line([x+s*.171,.01,.168*j],[x+s*.193,.796,.153*j],.023,ebony,3)
         line([x+s*.193,.796,.153*j],[x+s*.203,.908,0],.023,ebony,3)
      }
   }
   line([0,.789,0],[0,.955,0],.054,green,5)
   spin(0,0,[[.044,.952,0x5f6f37],[.089,1.057,0xd55e36]],5)
   const small=new T.BufferGeometry(),entries=[]
   small.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   small.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   small.setIndex(idx);small.computeVertexNormals()
   const side=new T.InstancedMesh(small,finish,tables.length)
   side.name='Loeb · lakeside settings'
   side.receiveShadow=true;side.matrixAutoUpdate=false
   mesh.name='Loeb · white linen and bentwood'
   mesh.castShadow=detail;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
   const shadow=k.shared.CentralBoathouse.shade??=new T.MeshBasicMaterial({
     map:k.tex(64,64,(c,w,h)=>{
       const gradient=c.createRadialGradient(32,32,1,32,32,32)
       gradient.addColorStop(0,'#131310cb')
       gradient.addColorStop(.67,'#1916109a')
       gradient.addColorStop(1,'#19171000')
       c.fillStyle=gradient;c.fillRect(0,0,w,h)
     }),transparent:true,opacity:.548,depthWrite:false})
   function setting(i,s,served){
     // Give each cover a state, retaining all original seat decisions.
     // Leave room for both hands beside the place setting.
     const n=2*i+(s>0?1:0)
     group(.291*s,.814,0,s*Q+.16*sin(13*n),()=>{
       if(served&&n%3){
         // Small dishes on the white charger, with a lemon wedge.
         flower(.007,.014,0,.094,.024,.073,n%2?0xc59152:0x869242)
         flower(-.043,.032,.007,.039,.017,.052,n%2?0x596e36:0xd48d4d)
         flower(.048,.032,.028,.029,.018,.026,0xffd66a)
       }else if(!served&&n%3===1){
         // Folded dinner card. Keep the lifted outer edge off the rim.
         box(0,.007,0,.186,.009,.238,0x385348)
         quad([-.087,.012,.113],[.087,.016,.113],[.087,.016,-.113],[-.087,.012,-.113],
           papers(),[.003,.504,.33,.504,.33,.996,.003,.996])
       }else if(n%4){
         // Pressed cloth with an offset hem and fine woven stripe.
         const x=.059,z=.103,t=n%5?0xe9dfc8:0x879b98
         box(0,.006,0,x*2,.018,z*2,t)
         panel([-x,.016,z+.002],[x,.016,z+.002],[x,.029,-.068],[-x,.029,-.068],t)
         panel([-x,.019,.073],[x,.019,.073],[x,.020,.067],[-x,.020,.067],0x496562)
         panel([-x,.021,.06],[x,.021,.06],[x,.022,.057],[-x,.022,.057],0x6d8675)
       }
     })
   }
   for(let i=0;i<tables.length;i++){
     const [x,z]=tables[i]
     group(x,0,z,0,()=>{
       const m=k.frame().clone()
       entries.push(m)
       mesh.setMatrixAt(i,m);side.setMatrixAt(i,m)
       for(let s of S){
         const n=k.parent.userData.diners?.length||0
         k.diningSeat?.(s*.749,0,-s*Q,.482,0,true)
         if(detail)setting(i,s,(k.parent.userData.diners?.length||0)>n)
       }
       plane(0,.008,0,2.793,1.749,shadow,0,-Q)
     })
   }
   mesh.computeBoundingSphere();side.computeBoundingSphere();side.count=0
   g.addEventListener('dispose',()=>mesh.dispose())
   small.addEventListener('dispose',()=>side.dispose())
   k.parent.add(mesh,side)
   let px=Infinity,pz=Infinity,py=Infinity
   onView(k.parent,()=>{
     const {x,y,z}=k.eye
     if((x-px)**2+(y-py)**2+(z-pz)**2<.936)return
     px=x;py=y;pz=z
     let a=0,b=0
     const d=detail?22.46:15.13
     for(let m of entries){
       const e=m.elements
       if((x-e[12])**2+(y-e[13])**2+(z-e[14])**2<d*d)mesh.setMatrixAt(a++,m)
       else side.setMatrixAt(b++,m)
     }
     mesh.count=a;side.count=b
     mesh.instanceMatrix.needsUpdate=side.instanceMatrix.needsUpdate=true
   })
 }
 // A single continuous surface per length of rope. Use the plane of
 // the fitting for a stable frame and bury the two ends in their sockets.
 function cord(path,r,n,color,loop=false){
   const P=[],I=[],C=[],m=path.length,ink=new T.Color()
   const axis=new T.Vector3(loop?0:1,0,loop?1:0),a=new T.Vector3()
   const b=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
   const section=(i,c)=>{
     const [x,y,z]=path[i]
     a.fromArray(path[i===0?(loop?m-1:0):i-1])
     b.fromArray(path[i===m-1?(loop?0:i):i+1]).sub(a).normalize()
     u.crossVectors(axis,b).normalize();v.crossVectors(b,u)
     ink.setHex(c)
     const offset=P.length/3
     for(let j=0;j<n;j++){
       const d=2*PI*j/n,s=sin(d)*r,t=cos(d)*r
       P.push(x+t*u.x+s*v.x,y+t*u.y+s*v.y,z+t*u.z+s*v.z)
       C.push(ink.r,ink.g,ink.b)
     }
     return offset
   }
   let prev,from
   for(let i=0;i<(loop?m:m-1);i++){
     const tint=typeof color==='function'?color(i):color
     if(prev!==tint)from=section(i,tint)
     const to=section((i+1)%m,tint)
     for(let j=0;j<n;j++){
       const q=(j+1)%n
       I.push(from+j,from+q,to+j,to+j,from+q,to+q)
     }
     prev=tint;from=to
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(I);g.computeVertexNormals()
   k.add(g,k.pigments)
 }
 function dockSheet(){
   // Fifteen enamel numbers leave one tile for the moulded non-slip
   // texture on the launch floats. Keep the same atlas and shader.
   return material(k,'Mooring numbers',384,384,(c,w,h)=>{
     c.textAlign='center';c.textBaseline='middle';c.font='bold 57px Georgia'
     for(let j=0;j<15;j++){
       const x=(j%4)*96,y=(j>>2)*96
       c.fillStyle='#204a40';c.fillRect(x,y,96,96)
       c.strokeStyle='#b5ad8b';c.lineWidth=3;c.strokeRect(x+6,y+6,84,84)
       c.fillStyle='#fff8e2';c.fillText(''+(j+14),x+48,y+49)
     }
     c.save();c.translate(288,288)
     const grain=k.rng(901143),g=c.createLinearGradient(0,0,96,96)
     g.addColorStop(0,'#674b39');g.addColorStop(.43,'#885f45')
     g.addColorStop(.76,'#845b41');g.addColorStop(1,'#735339')
     c.fillStyle=g;c.fillRect(0,0,96,96)
     c.lineWidth=1.15
     for(let j=0;j<2;j++)for(let i=0;i<2;i++){
       const x=4+44*i,y=4+44*j
       c.strokeStyle='#291d179d';c.strokeRect(x,y,44,44)
       c.strokeStyle='#d2ac7773';c.strokeRect(x+1.6,y+1.6,41,41)
       // Shallow anti-slip ribs and captive quarter turn sockets.
       for(let v=7;v<=39;v+=5)for(let u=7;u<=39;u+=5){
         const bright=grain()*.33
         c.fillStyle='rgba(28,20,14,'+(.17+bright)+')';c.fillRect(x+u-1,y+v,2.63,1.45)
         c.fillStyle='rgba(255,208,152,'+(.063+bright)+')';c.fillRect(x+u-1,y+v-1.2,2.63,1)
       }
     }
     for(let y=4;y<=92;y+=44)for(let x=4;x<=92;x+=44){
       for(const [d,t] of [[5,'#aa8258'],[4,'#3d2d20'],[2.5,'#726752']]){
         c.beginPath();c.arc(x,y,d,0,PI*2);c.fillStyle=t;c.fill()
       }
       c.fillStyle='#2f2e25';c.fillRect(x-1.6,y-.61,3.2,1.22)
     }
     c.restore()
   })
 }
 function transferFloats(R){
   // The dark float bed meets the water. Brown interlocking modules
   // keep the outer half of this landing flush with the cedar ramp.
   const tiles=dockSheet(),low=4/384,high=92/384
   box(39.196,R-.172,58,2.228,.304,6,0x403b31)
   for(let i=0;i<2;i++)for(let j=0;j<6;j++){
     const x=38.082+i*1.114,z=55+j
     const corners=(e,y)=>[[x+e,y,z+e],[x+e,y,z+1-e],[x+1.114-e,y,z+1-e],[x+1.114-e,y,z+e]]
     const A=corners(.011,R),B=corners(.002,R-.021)
     const a=(i+j)%2?low:high,b=.25-a,u=(j%3?low:high)+.75,v=1.75-u
     quad(...A,tiles,[u,a,u,b,v,b,v,a])
     for(let k=0;k<4;k++){
       const l=(k+1)%4
       panel(A[l],A[k],B[k],B[l],k<2?0x70462d:0x93725b)
     }
   }
   // Recessed, galvanised joint strap and a dark rubbing edge. The
   // sockets remain flush at both ends of the boarding path.
   box(40.298,R+.002,58,.083,.011,5.988,0x777e72)
   box(40.268,R+.009,58,.01,.004,5.981,0xb4bcb1)
   box(38.081,R-.173,58,.059,.064,5.974,0x333632)
   for(let j=1;j<6;j++){
     box(39.196,R+.001,55+j,.11,.013,.11,0x463328,.7854)
     box(39.196,R+.009,55+j,.083,.008,.083,0x797468,.7854)
     if(detail)box(39.196,R+.013,55+j,.063,.006,.009,0x393b32,(j%3)*.832)
   }
 }
 function fittingRail(R){
   // Shore end of the transfer float. Two hanging foam yokes leave
   // the right-hand socket free for the throw ring and its line.
   const x0=38.147,x1=40.35,mid=(x0+x1)*.5
   for(const x of [x0,x1]){
     box(x,R+1.163,55,.058,.662,.059,0x344338)
     box(x,R+1.027,55,.087,.093,.087,bronze)
   }
   box(mid,R+1.505,55,2.298,.292,.1,0x10342e)
   label('Notice','CENTRAL PARK BOATHOUSE',mid,R+1.505,55.055,2.278,.272)
   label('Rent','BOAT RENTALS',mid,R+1.505,54.945,2.278,.272,PI)
   for(const s of S)box(mid,R+1.505+s*.147,55,2.296,.013,.11,0xba9857)
   box(38.806,R+1.312,55,1.346,.077,.081,0x375346)
   const P=[],C=[],F=[],ink=new T.Color()
   // Loft the two halves of each vest separately. A broad neck opening,
   // chamfered foam, folded edges and a cinched waist read from the boat.
   const profile=[[-.74,-1],[-1,-.54],[-1,.64],[-.69,1],[.72,1],[1,.54],[1,-.59],[.68,-1]]
   for(let i=0;i<2;i++){
     const x=38.531+.553*i,base=R+(i?.02:-.017),z=55.108
     const height=i?.912:1
     const at=y=>base+1.239+(y-1.239)*height
     rod(x,R+1.314,55,x,R+1.263,z+.041,.018,bronze,6)
     box(x,R+1.257,z,.029,.108,.048,0x3a3024)
     for(const s of S){
       const start=P.length/3
       for(const [y,w,h,d,o,c] of [[.564,.079,.029,.106,.016,.51],[.607,.104,.047,.116,.014,.89],
        [.798,.101,.041,.118,.006,1],[.861,.098,.037,.117,.003,.76],
        [1.057,.079,.048,.161,.003,.95],[1.161,.071,.042,.143,.005,1.18],
        [1.212,.079,.039,.078,.001,1.13],[1.245,.056,.023,.056,.004,.86]]){
         const q=P.length/3
         for(let j=0;j<8;j++){
           const [u,v]=profile[j]
           P.push(x+s*d+u*w,at(y),z+o+v*h)
           ink.setHex(i?0xff7627:0xf45416)
           const shade=c*(v<0?.58:1)
           C.push(shade*ink.r,shade*ink.g,shade*ink.b)
           if(q>start){
             const p=q+j,k=q+(j+1)%8
             F.push(p-8,k-8,p,p,k-8,k)
           }
         }
       }
       const end=P.length/3-8
       for(let j=1;j<7;j++){
         F.push(start,start+j+1,start+j,end,end+j,end+j+1)
       }
       panel([x+s*.141-.033,at(1.005),z+.054],[x+s*.141+.033,at(1.005),z+.054],
             [x+s*.145+.033,at(1.107),z+.054],[x+s*.145-.033,at(1.107),z+.054],0xdddac0)
     }
     box(x,at(.832),z+.006,.438,.051,.091,0x21211e)
     box(x+.017,at(.832),z+.059,.093,.063,.024,0x454841)
     box(x+.021,at(.832),z+.073,.054,.038,.009,0x1b211f)
     box(x-.128,at(.711),z+.061,.038,.229,.014,0x242120,0,0,i?.077:-.123)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(F);g.computeVertexNormals();k.add(g,k.pigments)
 }
 function dock(){
   const R=landing-floor
   const teak=near&&material(k,'Weathered cedar',768,576,(c,W,H)=>{
     const rn=k.rng(6441)
     c.fillStyle='#412f26';c.fillRect(0,0,W,H)
     for(let j=0;j<12;j++){
       const y=j*48,t=rn()*26|0
       c.fillStyle='rgb('+(131+t)+','+(97+t)+','+(71+t)+')'
       c.fillRect(0,y+1,W,46)
       c.fillStyle='rgba(255,227,202,.35)';c.fillRect(0,y+1,W,1.5)
       c.fillStyle='rgba(39,26,11,.29)';c.fillRect(0,y+45,W,2)
       for(let i=0;i<250;i++){
         let x=rn()*W-102,v=y+3+rn()*40,d=rn()*121+11
         c.beginPath();c.moveTo(x,v)
         c.quadraticCurveTo(x+.76*d,v+rn()*6-3,x+d,v+rn()*1.3-.65)
         c.strokeStyle=i%2?'rgba(255,243,216,.119)':'rgba(36,30,25,.178)'
         c.lineWidth=.47+rn()*1.475;c.stroke()
       }
       for(let i=0;i<3;i++)for(const dy of [9,38]){
         let x=48+i*336+rn()*2
         c.fillStyle='rgba(27,26,25,.67)';c.beginPath();c.arc(x,y+dy,1.95,0,2*PI);c.fill()
         c.fillStyle='#baae96';c.fillRect(x-1,y+dy-.42,2,1.5)
       }
       if(rn()<.69){
         let x=24+rn()*(W-48),v=y+18+rn()*11
         c.fillStyle='rgba(74,43,14,.32)'
         c.beginPath();c.ellipse(x,v,9,3,0,0,2*PI);c.fill()
         c.strokeStyle='rgba(76,56,34,.158)';c.lineWidth=.83
         for(let i=1;i<6;i++){c.beginPath();c.ellipse(x,v,9+5*i,3+2*i,0,0,2*PI);c.stroke()}
       }
     }
     const s=c.createLinearGradient(0,0,W,0)
     for(const p of [0,.023,.072,.928,.977,1])s.addColorStop(p,'rgba(29,27,23,'+(p===0||p===1?.53:p<.03||p>.97?.22:0)+')')
     c.fillStyle=s;c.fillRect(0,0,W,H)
     // Silvered central foot track fades into the damp post pockets.
     const patina=c.createLinearGradient(0,0,W,0)
     for(const [u,col] of [[0,'#3741344c'],[.22,'#9e947b00'],[.49,'#dbd9c72b'],[.83,'#9e947b00'],[1,'#3741344c']])patina.addColorStop(u,col)
     c.fillStyle=patina;c.fillRect(0,0,W,H)
     for(let j=0;j<12;j++)for(let n=0;n<3;n++){
       const x=rn()<.5?0:W,d=(x?-1:1)*rn()*191,v=j*48+rn()*38+5
       c.beginPath();c.moveTo(x,v);c.lineTo(x+d*.36,v+1.3);c.lineTo(x+d,v-.8)
       c.lineWidth=1+rn()*1.7;c.strokeStyle='rgba(38,29,11,.28)';c.stroke()
     }
   },true)
   function tread(x,X,w,u,v,y,Y,j){
     const q=[ [x,y,u],[X,Y,v],[X+w,Y,v],[x+w,y,u] ]
     if(!teak)return panel(...q,j%2?0x946d50:0x9e7e61)
     const d=Math.round((v-u)/.163)/12, f=j%2
     quad(...q,teak,[f,0,f,d,1-f,d,1-f,0])
   }
   function rail(x,z,X,Z){
     for(let y of [.481,.88])rod(x,R+y,z,X,R+y,Z,.029,iron,near?8:5)
   }
   function post(x,z){
     box(x,R+.308,z,.124,1.27,.124,0x605034)
     if(near){
       box(x,R+.958,z,.14,.034,.14,0x4a4939)
       box(x,R+.045,z,.144,.09,.144,0x493d32)
       if(detail){
         box(x,R+.098,z,.148,.017,.148,0x778076)
         for(const y of [.481,.88])box(x,R+y,z,.136,.067,.142,0x505c4e)
         box(x,R+.979,z,.065,.011,.066,0x9c947c)
       }
     }
   }
   // Landing extension. The two dock heights are identical and share
   // the x=40.31 edge without a rail across the boarding route.
   box(33.32,R/2-.152,16,6.64,.268,hypot(4,R),timber,0,-atan2(R,4))
   tread(30,30,6.64,14,18,.003,R,0)
   if(near&&window.CityRowboats?.mooredHull){
     transferFloats(R)
     box(41.691,R-.127,60.966,2.759,.246,.066,0x705339)
   }else{
     tread(38.082,38.082,2.228,55,61,R,R,2)
     box(38.139,R-.129,58,.1,.255,5.998,0x62442e)
     box(39.251,R-.128,55,2.242,.253,.098,0x705339)
     box(40.624,R-.127,60.966,4.897,.246,.066,0x705339)
   }
   const lengths=[18,24,30,36,41.53125,48,55,61]
   for(let j=1;j<lengths.length;j++){
     const u=lengths[j-1],v=lengths[j],x=midline(u),X=midline(v)
     tread(x-1.39,X-1.39,2.78,u,v,R,R,j)
     for(const s of S){
       if(s<0&&u>=55)continue
       const A=x+s*1.351,B=X+s*1.351
       if(s<0)panel([A,R-.253,u],[B,R-.253,v],[B,R,v],[A,R,u],0x715039)
       else panel([A,R,u],[B,R,v],[B,R-.253,v],[A,R-.253,u],0x715039)
       if(near){
         // Alternate narrow bands of time-blackened cedar and a thick
         // rubber rubbing strake. Sink the lower rim to the Lake.
         function band(off,low,high,color){
           const a=A+off*s,b=B+off*s
           if(s<0)panel([a,R+low,u],[b,R+low,v],[b,R+high,v],[a,R+high,u],color)
           else panel([a,R+high,u],[b,R+high,v],[b,R+low,v],[a,R+low,u],color)
         }
         band(.021,-.369,-.213,0x353c31)
         band(.048,-.159,-.074,0x313331)
         band(.049,-.074,-.061,0x575248)
         band(.039,-.061,0,0x88725a)
         // Diagonal stays terminate on the existing cap, leaving the
         // entrance, boarding cleats and handrope unobstructed.
         if(detail&&s>0)for(let i=0;i<3;i++){
           const x0=A+(B-A)*i/3,z0=u+(v-u)*i/3
           const x1=x0+(B-A)*.078,z1=z0+(v-u)*.078
           rod(x0,R+.447,z0,x1,R+.014,z1,.026,0x555541,5)
         }
       }
       if(!far){
         rail(A,u,B,v)
         for(let m=0;m<3;m++)post(A+(B-A)*m/3,u+(v-u)*m/3)
       }
     }
   }
   if(far)return
   for(const x of [38.147,40.35,43.051])post(x,61)
   for(const x of [38.147,40.35])post(x,55)
   rail(38.147,55,40.35,55);rail(38.147,61,43.051,61)
   for(const z of [56.557,59.864]){
     post(38.147,z);rail(38.147,z,38.147,z<58?55:61)
   }
   if(near){
     // The rub strip lines the low transfer edge. The handrope dips
     // between the last two sockets. Four bright rubber launch rollers.
     box(38.067,R-.048,58.126,.072,.087,5.636,0x282d2a)
     cord(Array.from({length:13},(_,i)=>[38.157,R+.266-.171*sin(i*PI/12),56.557+3.307*i/12]),.018,5,0xcbbb99)
     for(let z of [55.757,56.313,60.046,60.664]){
       const x=38.074
       circle(x,R-.115,z,.071,.243,0xdddac7,9)
       circle(x,R+.012,z,.043,.063,0x787363,8)
       circle(x,R-.246,z,.038,.046,0x555246,7)
     }
     for(let z of [56.773,59.364]){
       box(38.289,R+.023,z,.104,.041,.197,0x768476)
       for(const s of S)rod(38.289,R+.026,z+s*.041,38.289,R+.094,z+s*.114,.024,0x919785,7)
       rod(38.289,R+.095,z-.156,38.289,R+.095,z+.156,.023,0xb9b8a3,7)
     }
     box(38.147,R+.006,58.221,.095,.008,2.093,0xc1a14f)
     fittingRail(R)
     // Throw ring and beckets hang to the right of the fitting rail.
     const ring=(i,r)=>[39.867+r*cos(i*PI/16),R+.495+r*sin(i*PI/16),55.13]
     cord(Array.from({length:32},(_,i)=>ring(i,.294)),.064,8,
         i=>(i+2)%8<2?0xece3ca:0xe35724,true)
     cord(Array.from({length:32},(_,i)=>ring(i,.383-.036*cos((i+1)*PI/4))),.011,4,0xeee3c4,true)
     for(const s of S)rod(39.867+.143*s,R+.883,55,39.867+.143*s,R+.749,55.13,.019,0xb29e73,5)
   }
   rod(30,.892,14,30,R+.892,18,.045,green)
   rod(30,.392,14,30,R+.392,18,.026,green)
   for(let i=0;i<3;i++)box(30,.405+R*i*.5,14+2*i,.094,1.005,.093,green)
   for(let y of [.392,.892])rod(30,R+y,18,31.31,R+y,18,.034,green)
   box(35.327,R+.439,18,2.594,.891,.086,green)
   if(near){
     // Ash oars lifted clear of the lowered landing, held on metal
     // saddles against the solid panel, never across the landing.
     for(const s of S)group(35.327,R+.487+s*.161,17.887,s>0?PI:0,()=>{
       rod(-1.181,0,0,-.932,0,0,.019,0xb48a5d,6)
       rod(-.941,0,0,.689,0,0,.028,0xc89d68,7)
       rod(-.498,0,0,-.276,0,0,.036,0x6c4b33,7)
       rod(-.286,0,0,-.255,0,0,.049,0x2a3936,8)
       // A shallow spoon. A painted ferrule and a pair of green
       // bands interrupt the lighter grain at the end of the blade.
       let u=.533,w=.024,t=.019
       for(const [v,h,d,color] of [[.731,.083,.016,0xc79558],[.949,.092,.018,0xe4c290],
          [1.004,.093,.019,0x245145],[1.035,.093,.02,0xf1dfbd],[1.06,.093,.02,0x245145],[1.158,.092,.025,0xcc9e64]]){
         for(const f of S){
           const p=f*t,q=f*d
           panel([u,-w*f,p],[v,-h*f,q],[v,h*f,q],[u,w*f,p],color)
           panel([u,w*f,p],[v,h*f,q],[v,h*f,-q],[u,w*f,-p],color)
         }
         u=v;w=h;t=d
       }
       panel([u,-w,t],[u,-w,-t],[u,w,-t],[u,w,t],0x855631)
       for(const x of [-.771,.464]){
         box(x,-.039,0,.041,.023,.174,0xa08d62)
         box(x,-.001,.06*s,.041,.083,.026,0xb9a67b)
         box(x,.017,-.06*s,.043,.137,.025,iron)
         if(detail)box(x,.052,-.042*s,.022,.024,.024,pale)
       }
     })
   }
   // Small manned rental window, adjacent to gangway.
   box(35.747,1.055,12.862,1.435,2.118,1.826,green)
   box(35.747,2.196,12.862,1.85,.143,2.245,cream)
   group(35,0,12.862,-Q,()=>{
     box(0,1.429,0,1.5,.823,.054,glass)
     box(0,1.005,.069,1.502,.086,.305,timber)
     if(near){
       plane(0,1.429,.031,1.478,.809,panes())
       for(let s of S)box(s*.705,1.437,.062,.064,.784,.061,green)
       box(.152,1.439,.077,.033,.784,.034,bronze)
       box(0,1.639,.076,1.412,.034,.038,bronze)
       box(-.309,1.409,.093,.559,.562,.022,pale)
       paper(2,-.309,1.409,.109,.55,.55)
       circle(.421,1.079,.157,.069,.063,bronze,8)
       circle(.421,1.114,.157,.028,.038,cream,7)
     }
     label('Rent','BOAT RENTALS',0,1.986,.056,1.783,.293)
   })
 }
 function rentalFleet(){
   // One instance batch shares the working skiff's sections, strakes,
   // linings and oarlock positions. Every hull lies normal to the rail.
   const count=15
   const positions=Array.from({length:count},(_,i)=>{
     const z=22.5+2.235*i
     return [midline(z)-(z<41?3.729:3.583),z,z<41?-1.20418:-1.5625]
   })
   if(far||!window.CityRowboats?.mooredHull){
     for(const [u,v,a] of positions)group(u,lake-floor,v,a,()=>{
       const ribs=[[-2.042,.611],[-.51,.753],[.74,.705],[1.51,.479],[2.115,.01]]
       for(let s of S)for(let j=1;j<ribs.length;j++){
         const [z,x]=ribs[j-1],[Z,X]=ribs[j]
         const A=[s*x,.33,z],B=[s*X,.33,Z],p=[s*x*.84,-.065,z],q=[s*X*.84,-.065,Z]
         if(s<0)panel(A,B,q,p,0x1a5539)
         else panel(B,A,p,q,0x1a5539)
       }
       panel([-.61,.329,-2.042],[.61,.329,-2.042],[.521,-.051,-2.042],[-.521,-.051,-2.042],0x1b5239)
       panel([-.61,.022,-2.042],[-.651,.022,.57],[.651,.022,.57],[.61,.022,-2.042],0x648174)
     })
     return
   }
   const finish=k.shared.LoebEnamel||=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.444,metalness:.079})
   const g=window.CityRowboats.mooredHull(T,detail),fleet=new T.InstancedMesh(g,finish,count)
   // Each tapered loft strip ends in a coincident pair at the bow.
   // Give the unused twin the same normal as its visible neighbour on
   // this private fleet geometry, preserving every crease and animation.
   const P=g.attributes.position.array,N=g.attributes.normal.array
   for(let j=3;j<N.length;j+=3){
      if(N[j]||N[j+1]||N[j+2])continue
      if(P[j]!==P[j-3]||P[j+1]!==P[j-2]||P[j+2]!==P[j-1])continue
      N[j]=N[j-3];N[j+1]=N[j-2];N[j+2]=N[j-1]
   }
   fleet.name='Loeb · The Lake rental fleet'
   const mat=new T.Matrix4(),frame=k.frame().clone(),rot=new T.Euler(),C=new T.Color()
   const home=positions.map(([x,z,a],i)=>{
      fleet.setColorAt(i,C.setHex([0xe6eee9,0xffffff,0xf0f3ec,0xe4eddf][(i*3)%4]))
      mat.makeRotationY(a).setPosition(x,lake-floor,z)
      return frame.clone().multiply(mat)
   })
   function bob(t){
      for(let i=0;i<count;i++){
        const q=i*2.317+t*(2.16-.136*(i%5))
        mat.makeRotationFromEuler(rot.set(.007*sin(q),0,.012*cos(q*.7892)))
        mat.elements[13]=.009*sin(q*1.069+.517)
        fleet.setMatrixAt(i,mat.premultiply(home[i]))
      }
      fleet.instanceMatrix.needsUpdate=true
   }
   bob(0);fleet.computeBoundingSphere();fleet.boundingSphere.radius+=.091
   fleet.castShadow=detail;fleet.receiveShadow=true;fleet.matrixAutoUpdate=false
   g.addEventListener('dispose',()=>fleet.dispose())
   k.parent.add(fleet)
   if(!near)return
   fleet.instanceMatrix.setUsage(T.DynamicDrawUsage)
   onView(k.parent,()=>bob(k.time?.value||0))
   // Galvanised dock plates and small rope bights on alternate sides.
   const slips=dockSheet()
   for(let i=0;i<count;i++){
      const [x,z,a]=positions[i]
      group(x,lake-floor,z,a,()=>{
         const s=i%2?-1:1
         const u=(i%4)*.25,v=1-(i>>2)*.25
         // Galvanised slip plates stand off the inside of the low rail.
         // Leave a loose eye round it and a short fall on the dock side.
         box(0,.719,-2.267,.197,.193,.084,0x54452c)
         quad([.094,.629,-2.314],[-.094,.629,-2.314],[-.094,.813,-2.314],[.094,.813,-2.314],slips,
              [u,v-.25,u+.25,v-.25,u+.25,v,u,v])
         const d=s*(.482+.044*cos(i*3.47)),h=.412+.053*sin(i*5.16)
         cord([[.478*s,.335,-2.045],[d,.367,-2.114],[d,h,-2.166],[d,.702,-2.19],
            [d,.798,-2.19],[d,.824,-2.233],[d,.792,-2.278],[d,.678,-2.288]],.012,4,
            i%3===2?0xb6a789:0xa8936d)
         if(detail){
            circle(-.427*s,.176,-2.113,.052,.303,0xddd9c4,7)
            circle(-.427*s,.34,-2.113,.025,.063,0x676654,6)
            rod(-.427*s,.36,-2.113,-.493*s,.325,-2.253,.011,0xc6ba9c,5)
         }
      })
   }
 }
 function staff(){
   if(!near)return
   const people=k.parent.userData.bistro??=[]
   function place(x,z,a,role='view',talk=true){
     people.push([...world(x,z),yaw+a,walk(x,z)??floor,0,false,.024,talk,role])
   }
   place(30.77,10.871,PI,'clerk')
   place(26.774,1.653,.064,'clerk')
   place(-3.988,3.106,-.224,'clerk')
   place(34.021,13.17,1.766)
   place(33.785,15.347,2.54)
   place(39.641,37.159,-1.32,'photo')
   // Clear transfer lane. The pier attendant watches the returning
   // boat with arms at rest, away from the counter service animation.
   place(38.931,56.197,-.601,'view',false)
   place(42.43,52.357,-1.232,'view',false)
   if(detail)place(42.441,51.273,-.534,'photo',false)
 }
 group(b.x,floor,b.z,b.ry,()=>k.phases(shell,functionRoom,canopy,entrance,...(far?[]:[faces,room,trim,shades,fans]),dock,
    service,dining,rentalFleet,staff,...(near?[northBank]:[])))
}
const [lon,lat]=CityGeo.inverse(X,Z)
window.Landmarks||={}
window.Landmarks.loebBoathouse={lon,lat,north:(CityGeo.theta-yaw)*180/PI,bins:[bin],ignoreBins:[bin],
 // Approaching the lake in flight builds the middle tier first. Split
 // its copper roof, glazing, boat racks and dock across frame budgets too.
 w:92,depth:124,h:9.85,absoluteY:true,phased:true,phaseMid:true,nearRange:78,midRange:616,walk,block,build,prepareView,
 maskTree,maskFurniture}
})()
