// Broadway and Fulton. All dimensions in metres, relative to atrium axis.
// +X toward Nassau, +Z toward John. The local terrain cut is 39.5 m square.
;(()=>{
'use strict'
const {cos,sin,atan2,abs,PI:pi,sqrt,hypot,min,max,round}=Math,H=pi/2,Q=pi/4,T=pi*2
const X=-1.76,Z=-4.67,G=.135,L=G-4.97,U=G+5.42,R=12.63,D=22.52,top=17.8,toe=7.77,core=5.38
const arms=[[-3*Q,4.215],[-Q,2.268],[3*Q,2.268]].map(([a,w])=>({a,w,c:cos(a),s:sin(a)}))
const polar=(r,a)=>[r*cos(a),r*sin(a)]
const pylons=[-3,-1,1,3].flatMap(i=>[-1,1].map(j=>polar(16.58,i*Q+j*.372)))
const grade=u=>L+(G-L)*max(0,min(1,(u-toe)/(top-toe)))
function track(x,z){
 for(let a of arms){
  const u=x*a.c+z*a.s,v=x*-a.s+z*a.c
  if(u>toe-.32&&u<top+.27&&abs(v)<=a.w+.27)return {u,v,w:a.w}
 }
}
function stair(x,z,y){
 const dx=x-core,dz=z-core,d=hypot(dx,dz)
 if(d>5.34||d<2.8)return
 let a=((atan2(dz,dx)-Q+T)%T)/T
 if(a>.945||a<.055)a=0
 else a=(a-.055)/.89
 const states=a?[L+a*(G-L),G+a*(U-G)]:[L,G,U]
 const best=states.reduce((p,t)=>abs(y-p)<abs(y-t)?p:t)
 if(d>4.92&&a&&y<L+.8)return
 return {h:best,d,a}
}
function walk(x,z,eye=1.655){
 x-=X;z-=Z
 if(abs(x)>D+.2||abs(z)>D+.2)return
 const y=eye-1.655,f=stair(x,z,y)
 if(f)return f.h
 if(y>U-1.48)return U
 const t=track(x,z)
 if(t)return grade(t.u)
 if(y<L+1.65||hypot(x,z)<R)return L
 return G
}
function block(x,z,eye=1.655){
 x-=X;z-=Z
 const ax=abs(x),az=abs(z),a=max(ax,az),r=hypot(x,z),y=eye-1.655
 if(a>D+.31)return false
 if(y>G-.73&&y<G+.88&&a>D-1.98&&ax>16.46&&az>16.46){
   if(x< -D+2&&abs(az-D*6/7+1.99)<.152||z< -D+2&&abs(ax-D*6/7+1.99)<.152)return true
 }
 if(a>D-.33){
   return !(y>G-.73&&y<G+.88&&(x< -D+.34&&abs(az-D*6/7)<1.89||z< -D+.34&&abs(ax-D*6/7)<1.89))
 }
 const f=stair(x,z,y)
 if(hypot(x-core,z-core)<3.22)return true
 if(f){
   if(f.a&&f.d>4.72||abs(f.h-y)>1.13)return true
   return false
 }
 if(y>U-1.48){
   if(pylons.some(([u,v])=>[-.087,.087].some(a=>hypot(x-u*cos(a)+v*sin(a),z-u*sin(a)-v*cos(a))<.403)))return true
   return r<R+.25&&!(x+z>10&&abs(x-z)<2)||max(ax,az)>18.88
 }
 if(y>L+1.65&&pylons.some(([u,v])=>hypot(x-u,z-v)<.74))return true
 const t=track(x,z)
 if(t){
   if(abs(t.v)>t.w-.21||abs(t.v)<.134)return true
   if(t.w>3&&abs(abs(t.v)-1.71)<.162)return true
   return false
 }
 if(y<L+1.65)return a>19.22||x< -16.09&&az<6.18||x>18.37&&az<6.96||pylons.some(([u,v])=>hypot(x-u,z-v)<.645)
 if(r<R+.27&&!(x+z>10&&abs(x-z)<2))return true
 if(x>19.43||z>19.43)return true
 return false
}
function build(k,b,lod){
 k.group(b.x,0,b.z,b.ry,()=>k.group(X,0,Z,0,()=>model(k,lod)))
}
;(window.Landmarks||={}).fulton={bins:['1089384','1001218'],north:33.52,ignoreBins:['1089384'],walls:[[[20.5,-25.7],[24.48,-25.7],[24.48,27.54],[-18.62,27.54],[-18.62,18],[20.5,18]]],build,walk,block,h:42.2}

const pearl=0xd3d8d8,ink=0x202528,steel=0x697176,chrome=0xa1a8ab,white=0xf6f6f4,bronze=0x8c7559
function palette(k){
 if(k.shared.fulton)return k.shared.fulton
 const {T}=k,rng=k.rng(419)
 const lit=(color,opt)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...opt})
 const alloy=lit(white,{vertexColors:true})
 const floor=lit(0xc8c6c4,{map:k.tex(512,512,g=>{
   g.fillStyle='#262323';g.fillRect(0,0,512,512)
   for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      let c=78+rng()*8
      g.fillStyle='rgb('+c+','+(c-4)+','+(c-8)+')';g.fillRect(i*128+1,j*64+1,127,63)
   }
   for(let i=0;i<24213;i++){
     g.fillStyle=rng()<.4?'#ecd9b933':'#06040228';g.fillRect(rng()*512,rng()*512,rng()*2,rng()*1.3)
   }
 })})
 floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping
 floor.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 point;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n point=position;')
   s.fragmentShader='varying vec3 point;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 v=normalize(cameraPosition-point);
     vec2 p=point.xz-vec2(187.56,1482.2);
     float l=length(p);
     float fresh=1.-smoothstep(5.,19.,l);
     float d=1.-smoothstep(0.,10.,min(p.x,p.y)+22.6);
     float y=point.y;
     float overhead=1.-smoothstep(4.,9.,length(p-v.xz*max(0.,40.-y)/max(.2,v.y)));
     vec2 q=p-v.xz*(4.6/max(.1,v.y));
     float strip=(1.-smoothstep(.12,.62,abs(length(q)-13.6)))*smoothstep(.1,1.,cos(54.*atan(q.y,q.x)));
     vec2 a=abs(p);
     vec2 b=max(a,a.yx),b2=min(a,a.yx);
     vec2 offset=vec2(b.x-15.162,b2.x-6.66);
     float shadow=smoothstep(.26,2.66,length(offset));
     float wall=1.-smoothstep(16.6,20.4,b.y);
     float trim=1.-smoothstep(-.28,.62,abs(l-12.67));
     vec2 light=p-v.xz*1.12;
     float street=smoothstep(.27,.91,cos(min(light.x,light.y)*3.14)+.14);
     float deck=step(8.,y);
     float beam=(1.-smoothstep(0.,.59,abs(sin(.486*max(light.x,light.y)))))*d;
     float gleam=pow(max(0.,1.-abs(v.y)),4.);
     diffuseColor.rgb*=(.56+.88*fresh+d*1.56)*(.64+.36*wall)*(.42+.58*shadow)*(.91-.29*trim);
     diffuseColor.rgb+=vec3(.75,.856,1.)*(.102*overhead+.041*strip+.27*gleam*(.149+.85*d)+d*deck*(.022*beam+.024*street));
   `)
 }
 const net=lit(white,{vertexColors:true})
 net.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 ray,norm;varying vec2 st;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ray=position-cameraPosition;norm=normal;st=uv;')
   s.fragmentShader='varying vec3 ray,norm;varying vec2 st;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 r=reflect(normalize(ray),normalize(norm));
     float q=(r.z+r.x*.38)*1.9+r.y*2.;
     float sheen=.5+.5*cos(q*3.1416);
     float blue=smoothstep(.28,.86,r.y-.22*abs(r.x));
     vec3 metal=mix(vec3(.153,.133,.119),vec3(.167,.367,.664),blue);
     metal+=vec3(.832,.737,.486)*pow(sheen,6.);
     metal+=vec3(.57,.65,.73)*pow(.5+.5*cos(3.6*q+.8),9.);
     vec2 edge=min(st,1.-st);
     float seam=smoothstep(.013,.039,min(edge.x,edge.y));
     float grain=smoothstep(.14,.35,length(fract(st*vec2(20.,26.))-.5));
     diffuseColor.rgb*=metal*mix(.103,1.,seam)*mix(mix(.688,1.,grain),.924,smoothstep(.005,.038,fwidth(st.x)));
   `)
 }
 const glass=lit(0x9bb5c5,{transparent:true,opacity:.183,depthWrite:false})
 glass.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 ray,norm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ray=position-cameraPosition;norm=normal;')
  s.fragmentShader='varying vec3 ray,norm;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 v=normalize(ray),r=reflect(v,normalize(norm));
    float gl=1.-abs(dot(v,normalize(norm)));
    float e=pow(.5+.5*sin(r.x*8.5+r.z*6.+r.y*2.6),6.);
    diffuseColor.a+=.19*gl+.088*e;
    diffuseColor.rgb=mix(vec3(.108,.142,.145),vec3(.657,.812,.894),smoothstep(-.1,.24,r.y)+.244*e);
  `)
 }
 const sign=lit(white,{map:k.tex(1536,1024,g=>{
   const text=(s,x,y,size,maxw,c='#fff',align='center')=>{g.fillStyle=c;g.font='bold '+size+'px Arial';g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y,maxw)}
   function line(i,s,col,sz=58){g.fillStyle=col||'#111318';g.fillRect(0,i*128,768,128);text(s,384,i*128+65,sz,702)}
   line(0,'Fulton Center',null,77);line(1,'↑  Broadway  &  Fulton St');line(2,'←  Dey St  •  World Trade Center',null,48)
   line(3,'Fulton St');line(4,'Exit     John Street   →','#1b1a1a');line(5,'↓  Subway   /   Downtown')
   line(6,'Subway   •   Uptown  &  The Bronx',null,43);line(7,'←   RAIL    /    New Jersey',null,49)
   g.translate(768,0)
   line(0,'','#14191f')
   const palette=['#2663ac','#2663ac','#ad6628','#ad6628','#f7be19','#d73131','#d73131','#13975c','#13975c']
   for(let i=0;i<9;i++){
     const x=66+i*79
     g.fillStyle=palette[i];g.beginPath();g.arc(x,64,37,0,Math.PI*2);g.fill();text('ACJZR2345'[i],x,67,52,63,i===4?'#08090a':'#fff')
   }
   line(1,'↑  Exit     Broadway  &  Dey St',null,49)
   line(2,'Fulton Center   /   Information','#153449',43)
   line(3,'C O F F E E    &    B A K E S','#2f2d29',42)
   line(4,'SHAKE   SHACK','#222826',61)
   line(5,'FRESH   •   MARKET','#28403c',54)
   line(6,'B R O A D W A Y','#14181f',61);line(7,'192   •   CORBIN BUILDING','#413328',43)
 })})
 const ads=lit(white,{map:k.tex(1024,256,g=>{
   for(let j=0;j<2;j++){
      g.save();g.translate(0,j*128)
      g.fillStyle=j?'#132438':'#201d22';g.fillRect(0,0,1024,128)
      for(let n=0;n<2100;n++){
         const x=rng()*1024,y=rng()*128
         g.fillStyle=n%3?'#9bcbeb16':'#ffb96539';g.fillRect(x,y,1+rng()*9,rng()*2)
      }
      for(let n=0;n<38;n++){
        let x=585+rng()*420,y=91-rng()*77
        g.fillStyle=n%3?'#1c2329':'#444145';g.fillRect(x,y,21,124-y)
        g.fillStyle='#f7c785';for(let a=y+3;a<118;a+=6)g.fillRect(x+rng()*5,a,8,2)
      }
      g.fillStyle='#ffffff';g.font='bold 48px Arial';g.fillText(j?'LOWER MANHATTAN':'A CITY IN MOTION',44,72)
      g.font='20px Arial';g.fillText(j?'RIVER TO RIVER   /   NEW YORK':'DOWNTOWN   •   NEW YORK CITY',47,99)
      g.restore()
   }
 })})
 const art=lit(white,{map:k.tex(1024,768,g=>{
    // Back-lit route studies, tenant counters and illuminated cabinets.
    // These illustrated maps suggest services, never trip planning.
    for(let i=0;i<6;i++){
       g.save();g.translate((i%2)*512,Math.floor(i/2)*256)
       g.beginPath();g.rect(0,0,512,256);g.clip()
       const q=g.createLinearGradient(0,0,0,256)
       q.addColorStop(0,'#14171d');q.addColorStop(.4,i%2?'#805539':'#50625e');q.addColorStop(1,'#2d2522')
       g.fillStyle=q;g.fillRect(0,0,512,256)
       if(i===0){
         g.fillStyle='#151b26';g.fillRect(4,3,504,250)
         g.font='bold 19px Arial';g.fillStyle='#f1f4f6';g.fillText('Fulton Street',21,32)
         for(let n=0;n<5;n++){
           const y=65+40*n
           g.fillStyle='#25525b';g.fillRect(24,y-18,24,24)
           g.fillStyle='#ffffff';g.font='bold 16px Arial';g.fillText('24AJC'[n],30,y)
           g.fillText(['Flatbush Av','Woodlawn','Inwood – 207 St','Jamaica Center','Euclid Av'][n],66,y)
           g.fillStyle='#a0b6bb';g.fillRect(20,y+12,473,1)
           g.fillStyle='#ffc780';g.fillText([2,4,6,9,11][n]+' min',422,y)
         }
       }else if(i===1){
         g.fillStyle='#b1c8d2';g.fillRect(0,0,512,256)
         g.save();g.translate(258,126);g.rotate(.57)
         g.fillStyle='#ede6d9';g.fillRect(-102,-282,204,564);g.fillRect(134,-167,230,420);g.fillRect(-298,-220,174,222)
         for(let n=-17;n<18;n++){g.fillStyle='#a8a29b';g.fillRect(-98,n*14,192,.74);g.fillRect(n*15,-222,.7,450)}
         for(let n=0;n<6;n++){
            g.strokeStyle=['#df3030','#1a8a61','#edc129','#ee660a','#2761be','#723690'][n];g.lineWidth=4
            g.beginPath();g.moveTo(29*n-79,-251);g.lineTo(29*n-79,n*21-74);g.lineTo(160,112+n*12);g.lineTo(326,112+n*12);g.stroke()
            for(let l=0;l<7;l++){g.fillStyle=l===3?'#ffffff':'#1e2121';g.beginPath();g.arc(29*n-79,n*21-74-20*l,l===3?4:2.74,0,7);g.fill()}
         }
         g.restore();g.fillStyle='#132031';g.fillRect(0,0,172,34);g.fillStyle='#fff';g.font='bold 16px Arial';g.fillText('New York Subway',12,23)
       }else{
         const c=i===2?'#171c22':i===3?'#392318':i===4?'#1d2827':'#272728'
         g.fillStyle=c;g.fillRect(30,26,452,76)
         for(let n=0;n<4;n++){
            g.fillStyle='#faf4d3';g.fillRect(36+n*110,31,100,5)
            for(let a=0;a<10;a++)g.fillRect(38+n*110,41+a*5,21+67*rng(),1)
         }
         for(let n=0;n<48;n++){
            g.fillStyle=['#724833','#d6b483','#332f21','#835f44','#ba633c','#48392f'][Math.floor(rng()*6)]
            let h=10+rng()*34
            g.fillRect(n*11,146-h,9,h)
         }
         g.fillStyle='#2d2118';g.fillRect(0,155,512,77)
         for(let a=0;a<4;a++){
            g.fillStyle='#fff1c6';g.fillRect(0,144+a*20,512,2)
            for(let j=0;j<16;j++){
               g.fillStyle=['#cb945d','#c67c2e','#f9d281','#948253','#487347'][Math.floor(rng()*5)]
               g.beginPath();g.ellipse(15+32*j,155+a*20,10+rng()*4,4+rng()*3,rng()*.28,0,7);g.fill()
            }
         }
         for(let j=0;j<5;j++){
           g.fillStyle='#221f1a';g.fillRect(26+j*114,0,3,32)
           g.fillStyle='#fff6c7';g.beginPath();g.arc(26+j*114,35,6,0,7);g.fill()
         }
       }
       g.restore()
    }
 })})
 const light=lit(0xfff2d9),cool=lit(0xe4f1ff),iron=lit(0x29343b)
 return k.shared.fulton={art,alloy,net,glass,sign,ads,floor,light,cool,iron}
}
// Quads batch into the common street kit. Vertex brightness carries baked
// skylight gradients through the dark lower-level lighting environment.
function strips(k,m){
 const pos=[],u=[],ix=[],col=[],color=new k.T.Color()
 function quad(a,b,c,d,C=white,l=1,uv=null){
    const t=pos.length/3
    pos.push(...a,...b,...c,...d);ix.push(t,t+1,t+2,t,t+2,t+3)
    if(uv)u.push(...uv);else u.push(0,0,1,0,1,1,0,1)
    if(m.vertexColors){
      color.set(C)
      for(let i=0;i<4;i++){
        const f=Array.isArray(l)?l[i]:l
        col.push(f*color.r,f*color.g,f*color.b)
      }
    }
 }
 quad.end=()=>{
   if(!pos.length)return
   const g=new k.T.BufferGeometry()
   for(let [key,array,n] of [['position',pos,3],['uv',u,2],['color',col,3]])if(array.length)g.setAttribute(key,new k.T.Float32BufferAttribute(array,n))
   g.setIndex(ix);k.add(g,m)
 }
 return quad
}
const xyz=(r,a,y)=>[r*cos(a),y,r*sin(a)]
function model(k,lod){
 const {box:B,rod:rod,group:g}=k,near=lod===0,mid=lod<2
 // Skyline level needs no maps or shaders. The material survives LOD eviction.
 const m=mid?palette(k):{alloy:k.shared.fultonSky||=new k.T.MeshBasicMaterial({vertexColors:true,side:k.T.DoubleSide})}
 const art=strips(k,m.art),face=strips(k,m.alloy),glass=strips(k,m.glass),net=strips(k,m.net),type=strips(k,m.sign),ads=strips(k,m.ads),floor=strips(k,m.floor)
 const plane=(x,y,z,w,h,a,index)=>{
   const c=.5*w*cos(a),s=.5*w*sin(a),u=index<8?0:.5,v=1-(index%8+1)/8
   type([x-c,y-h/2,z+s],[x+c,y-h/2,z-s],[x+c,y+h/2,z-s],[x-c,y+h/2,z+s],white,1,[u+.002,v+.003,u+.498,v+.003,u+.498,v+.122,u+.002,v+.122])
 }
 const count=near?96:mid?40:20
 function belt(r,y,R,Y,c=pearl,l=.806,n=count,start=0,span=T,q=face){
    for(let i=0;i<n;i++){
       const a=start+span*i/n,b=start+span*(i+1)/n
       q(xyz(r,a,y),xyz(r,b,y),xyz(R,b,Y),xyz(R,a,Y),c,l)
    }
 }
 const disk=(r,y,R,Y,c,l)=>belt(r,y,R,Y,c,l)
 const bar=(x,y,z,X,Y,Z,r,col=steel)=>rod(x,y,z,X,Y,Z,r,col,5)
 function steelTube(a,b,r,C=steel){
   const [x,y,z]=a,[u,v,w]=b,dx=u-x,dy=v-y,dz=w-z,h=hypot(dx,dz)||1
   B((x+u)/2,(y+v)/2,(z+w)/2,r,r,hypot(dx,dy,dz),C,atan2(dx,dz),-atan2(dy,h))
 }
 

 // The opening is higher north of the diagonal grid, with the edge
 // pitching southeast. The outer metal skin wraps a bright inner drum.
 const topY=a=>30.35-2.22*sin(a)-.41*cos(a)
 const petals=near?152:mid?76:34
 for(let i=0;i<petals;i++){
   const a=T*i/petals,b=T*(i+1)/petals,v=.49+.49*cos(a+2.47),y=topY(a),Y=topY(b)
   face(xyz(14,a,15.36),xyz(14,b,15.36),xyz(9.04,b,Y),xyz(9.04,a,y),0xc0c6cb,v*(i%2?.89:1.02)+.16)
   face(xyz(8.02,a,y-.54),xyz(8.02,b,Y-.54),xyz(9.04,b,Y),xyz(9.04,a,y),pearl,.778)
   if(mid){
     face(xyz(13.57,a,14.78),xyz(13.57,b,14.78),xyz(8.84,b,Y-.43),xyz(8.84,a,y-.43),0x9dabb4,[.47,.47,1.43,1.43])
     face(xyz(8.02,a,y-.54),xyz(8.02,b,Y-.54),xyz(8.02,b,Y-1.12),xyz(8.02,a,y-1.12),ink,.96)
     if(near)steelTube(xyz(14.03,a,15.35),xyz(9.08,a,y),.072,0x909393)
   }
 }
 if(mid){
   // Transparent skylight lattice, cut to a circle in plan.
   for(let s of [-1,1])for(let i=-5;i<=5;i++){
      const d=1.425*i,h=sqrt(8.09*8.09-d*d)
      const end=t=>{const x=(d+s*t)*.707107,z=(s*d-t)*.707107;return [x,30.04-2.22*z/8.05-.41*x/8.05+s*.052,z]}
      steelTube(end(-h),end(h),i%2?.099:.164,chrome)
   }
   // 56 around × 17 courses, staggered nodes on a sloping hyperboloid.
   // Each independent facet takes its own sky and panel reflection.
   function point(j,i){
      const t=(j+1)/18,a=(i+(j%2?.5:0))*T/56
      const y=7.7+t*(topY(a)-8.86)+(1-t)*.94*sin(a)
      const r=7.85+(4.84*(1-t)**1.77)+.23*sin(a*2+.47)*(1-t)
      return xyz(r,a,y)
   }
   for(let j=0;j<17;j++)for(let i=0;i<56;i++){
      const n=i+(j%2?1:0)
      const a=point(j-1,n),b=point(j,i+1),c=point(j+1,n),d=point(j,i)
      const m=.981+.17*sin(i*6+j*2.77),grade=.63+.32*j/17
      net(a,b,c,d,0xf2f8ff,[grade*.82*m,grade*.91*m,grade*1.27*m,grade*m])
   }
   belt(13.33,9.9,13.33,15.48,0xc9d3d9,[.48,.48,1.19,1.19],near?72:32)
   // The middle balcony opens behind the lower reaches of the net.
   belt(12.94,9.92,13.44,9.53,pearl,1.25)
   belt(12.74,9.61,12.74,10.88,0xbccbd4,.85)
   belt(12.73,9.58,12.73,9.72,white,1.85)
   belt(12.79,10.9,13.47,11.19,steel,.44)
   if(near)for(let i=0;i<56;i++){
     const a=T*i/56
     steelTube(xyz(12.99,a,10),xyz(12.99,a,15.49),.091,chrome)
     if(abs(a-Q)<.14)continue
     steelTube(point(-1,i),xyz(12.62,(i+.5)*T/56,U+.091),.023,steel)
     steelTube(point(-1,i),xyz(12.62,(i-.5)*T/56,U+.091),.023,steel)
   }
 }
 function square(a,w){return w/max(abs(cos(a)),abs(sin(a)))}
 function slab(r,w,y,h,n,col,deck=false){
  for(let i=0;i<n;i++){
    const a=i*T/n,b=(i+1)*T/n,p=square(a,w),q=square(b,w)
    const v=[xyz(r,a,y),xyz(r,b,y),xyz(q,b,y),xyz(p,a,y)]
    if(deck)floor(...v,white,1,v.flatMap(([x,y,z])=>[x/5,z/5]))
    else face(...v,col,.848)
    face(xyz(r,a,y-h),xyz(r,b,y-h),xyz(q,b,y-h),xyz(p,a,y-h),pearl,.521)
  }
 }
 slab(13.62,D+.14,15.66,.47,near?96:24,0x63686b)
 for(let j=0;j<4;j++)g(0,0,0,j*H,()=>{
   B(0,15.56,D,45.36,.58,.52,0x677178)
   if(mid)B(0,15.758,D+.208,45.36,.063,.425,0xd1d6d6)
 })
 // Mechanical house and recessed glass link to John Street.
 B(21.93,20.49,5.75,7.99,11.62,27.56,0x424648)
 B(8.64,20.74,21.15,32.05,12.12,6.01,0x494e50)
 B(22.92,7.5,6.21,5.59,15.11,27.43,0x444448)
 B(7.11,7.5,21.51,29.23,15.11,2.785,0x444448)
 B(4.38,17.54,27.56,41.02,35.08,8.89,0x404647)
 B(23.36,5.32,-14,5.32,10.83,13.5,0x4f534f)
 if(mid){
   B(24.186,5.476,-20.964,3.291,11.932,.418,ink)
   B(24.169,2.304,-21.211,2.982,4.913,.117,steel)
   plane(24.169,3.566,-21.311,2.722,.511,pi,8)
   for(let i of [-1,1]){
     B(24.169+i*.653,1.464,-21.331,1.239,2.875,.132,0x263542)
     B(24.169+i*.173,1.278,-21.428,.074,.476,.061,chrome)
   }
   for(let j=0;j<14;j++)B(24.169,5.126+j*.467,-21.219,3.305,.164,.173,steel)
 }
 if(mid){
   for(let j=0;j<13;j++)B(-16.17,.28+2.748*j,27.61,.181,.138,8.79,0x161c1d)
   for(let j=0;j<6;j++)B(-16.14,17.2,23.51+1.6*j,.168,34.37,.103,0x222a2f)
   for(let j=0;j<11;j++)B(22,21.457+j*.411,-8.08,7.8,.17,.24,steel)
   for(let j=0;j<4;j++)B(-4+j*4.99,27.373,21.01,4.35,1.16,4.3,chrome)
 }
 // Broadway is the west face. Entrances fill terminal bays at each end
 // of the two street frontages. Seven glazed structural bays per side.
 for(let j=0;j<2;j++){
   const a=j===0?-H:pi
   g(0,0,0,a,()=>{
     if(!mid)B(0,7.67,D,45.02,15.88,.316,0x3e5159)
     else{
       const st=2*D/7
       for(let i=-3;i<=3;i++){
         const x=i*st,entry=abs(i)===3,start=entry?3.78:-.35
         k.plane(x,(start+15.38)/2,D,st-.06,15.38-start,m.glass)
         if(entry){
           B(x,3.381,D,st,.96,.84,ink)
           B(x,2.922,D+.075,st,.092,.921,chrome)
           B(x,2.838,D+.104,st-.24,.059,.421,m.light)
           if(near)for(let s of [-1,1]){
             const sill=x+s*(st*.5-.612)
             k.plane(sill,1.442,D,1.151,2.552,m.glass)
             B(sill,.207,D,1.239,.341,.181,steel)
             B(x+s*2.02,1.479,D,.14,2.923,.211,ink)
             B(sill,2.432,D,1.21,.068,.167,chrome)
             B(sill,1.178,D,1.23,.067,.113,steel)
             B(sill,1.308,D+.084,.41,.182,.047,0x1c2e43)
             B(sill,1.341,D+.112,.261,.029,.023,m.cool)
             B(x+s*1.99,1.513,D-2.179,.072,2.742,.092,steel)
             for(let y of [.274,2.735])B(x+s*1.99,y,D-1.19,.093,.174,2.198,steel)
             k.plane(x+s*1.99,1.508,D-1.164,2.163,2.33,m.glass,H)
             B(x+s*1.901,1.192,D-1.929,.076,.751,.067,chrome)
             for(let y of [.83,1.558])B(x+s*1.961,y,D-1.929,.138,.053,.059,chrome)
           }
         }
         if(near){
           for(let v of [-1,1]){
             B(x+v*st/6,(start+15.48)*.5,D+.062,.089,15.49-start,.189,ink)
             B(x+v*st/6,(start+15.49)*.5,D-.109,.059,15.49-start,.217,steel)
           }
           B(x,15.09,D-.29,st,.034,.216,m.cool)
         }
       }
       for(let i=0;i<=7;i++){
         const x=(i-3.5)*st
         B(x,7.64,D,.306,15.8,.421,0x242d32)
         B(x,7.705,D+.251,.143,15.641,.091,0x73838d)
         if(near&&i!==0&&i!==7){
          B(x,7.578,D-.72,.292,15.37,.39,0x2e3d45)
          for(let v=1;v<5;v++)B(x,3.726*v,D-.371,.126,.18,.909,steel)
         }
       }
       for(let i=1;i<=4;i++)B(0,3.756*i,D,45.24,.117,.24,ink)
     }
   })
   if(mid)for(let s of [-1,1]){
      const d=s*D*6/7,r=D+.451
      plane(d*cos(a)+r*sin(a),3.39,-d*sin(a)+r*cos(a),4.532,.817,a,0)
      plane(d*cos(a)+(D-.451)*sin(a),3.39,-d*sin(a)+(D-.451)*cos(a),4.532,.704,a+pi,1)
   }
 }
 // West glazing of the recessed shaft that ties the towers to the pavilion.
 if(mid){
   B(-16.37,17.04,27.66,.238,34.2,8.923,0x4f666f)
   for(let i=0;i<=9;i++){
      B(-16.623,3.626*i,27.612,.332,.193,9.04,chrome)
      if(i<9)B(-16.549,3.626*i+1.889,27.61,.121,3.17,9.02,m.glass)
      if(near&&i<9)for(let n=0;n<9;n++)B(-16.654,3.626*i+.35+n*.35,27.61,.094,.047,8.88,0x88969a)
   }
   for(let i=0;i<5;i++)B(-16.678,17.04,23.208+i*2.174,.189,34.21,.102,steel)
   B(-17.02,4.107,27.611,1.562,.222,8.98,0x3a4651)
   B(-17.86,3.61,27.611,.21,.881,8.91,ink)
   plane(-17.985,3.625,27.61,4.533,.763,-H,0)
   B(-19.75,-.154,27.59,6.98,.529,9.869,steel)
   B(-16.802,1.611,27.612,.231,3.353,8.936,0x202d32)
   for(let i=0;i<=5;i++)B(-16.975,1.612,23.466+i*1.647,.136,3.39,.123,chrome)
 }
 if(near)hall()
 else {
   slab(2.5,D,G,.3,24,0x4c4842)
   disk(12.03,U,18.36,U,0x514c45,.75)
   belt(12.03,U-.8,12.03,U,pearl)
 }
 corbin()
 for(let p of [art,type,ads,face,glass,net,floor])p.end()

 function hall(){
   // Atrium cutout with a radial slot for each stair bank. The guard rails
   // and return walls use the same vertices as the pedestrian clearances.
   const holes=[],N=144
   const notch=arms.map(({a,w})=>[a-Math.asin(w/R),a+Math.asin(w/R),a,w]).sort((a,b)=>a[0]-b[0])
   function rim(a,b){
      const n=Math.ceil((b-a)*N/T)
      for(let j=0;j<n;j++)holes.push(polar(R,a+(b-a)*j/n))
   }
   let last=-pi
   for(let [a,b,d,w] of notch){
      rim(last,a);holes.push(polar(R,a))
      for(let v of [-w,w])holes.push([top*cos(d)-v*sin(d),top*sin(d)+v*cos(d)])
      last=b
   }
   rim(last,pi)
   function holeDeck(edge,out,y,h){
     const P=k.T.Vector2,poly=[[-out,-out],[-out,out],[out,out],[out,-out]].map(p=>new P(...p))
     const inner=edge.map(p=>new P(...p)),points=[...poly,...inner]
     const tris=k.T.ShapeUtils.triangulateShape(poly,[inner])
     for(let [i,j,l] of tris){
        const q=[i,j,l,l].map(n=>[points[n].x,y,points[n].y])
        floor(...q,white,1,q.flatMap(([x,y,z])=>[x/5,z/5]))
        face(...q.map(([x,y,z])=>[x,y-h,z]),0x94918c,.736)
     }
   }
   holeDeck(holes,D,G,.917)
   const upper=Array.from({length:120},(_,i)=>polar(R,i*T/120))
   holeDeck(upper,19.1,U,1.021)
   const w=22.64
   floor([-w,L,-w],[w,L,-w],[w,L,w],[-w,L,w],white,1,[0,0,9,0,9,9,0,9])
   B(0,L-.28,0,w*2,.54,w*2,steel)
   // Stone fascias, brushed steel trim and glass balustrades around both
   // bridges, interrupted for the lit paired stairs and lift landing.
   for(let [edge,y] of [[holes,G],[upper,U]]){
     const down=y===G
     for(let j=0;j<edge.length;j++){
       const [x,z]=edge[j],[u,v]=edge[(j+1)%edge.length],a=atan2(z+v,x+u)
       if(down&&max(hypot(x,z),hypot(u,v))>R+.01)continue
       const gap=abs(a-Q)<.125
       const band=(bottom,top,c,f,q=face)=>q([x,y+bottom,z],[u,y+bottom,v],[u,y+top,v],[x,y+top,z],c,f)
       band(down?-.924:-1.029,0,down?0x514b45:0x9ca7af,[.527,.527,.967,.967])
       if(down){
         const u1=(j%10)/10,u2=u1+.0997
         const b=cos(a)<0?.006:.506
         ads([x*.997,y-.79,z*.997],[u*.997,y-.79,v*.997],[u*.997,y-.117,v*.997],[x*.997,y-.117,z*.997],white,1,[u1,b,u2,b,u2,b+.488,u1,b+.488])
       }
       band(-.053,.094,chrome,.935)
       if(!gap){
         band(.081,1.083,white,1,glass)
         steelTube([x,y+1.102,z],[u,y+1.102,v],.057,chrome)
         steelTube([x,y+.191,z],[u,y+.191,v],.034,chrome)
         if(j%2===0)B(x,y+.541,z,.046,1.07,.046,steel)
       }
       if(!down&&j%2===0)B(x,4.779,z,.052,.61,.129,chrome,0,.18,.023)
     }
   }
   // Skylight-supporting twins splay out from oval foot plates.
   for(const [x,z] of pylons){
      const a=atan2(z,x)
      for(let s of [-1,1]){
         const end=xyz(16.53,a+s*.087,U-.87)
         rod(x,G+.21,z,...end,.414,0x989595,14)
         rod(...end,...xyz(16.58,a+s*.085,U+4.517),.245,0x938e84,9)
      }
      rod(x,G,z,x,G+.429,z,.637,chrome,14)
      rod(x,L,z,x,G,z,.47,steel,10)
   }
   // Shallow lighting strips, soffit downlights and transit roundels.
   for(let j=0;j<72;j++){
      const a=T*j/72
      for(let r of [13.53,17.9])B(...xyz(r,a,U-1.04),.21,.025,.101,m.light,-a)
      B(...xyz(18.26,a,15.1),.37,.056,.129,m.cool,-a)
      if(j%2===0)B(...xyz(19.033,a,U+.648),.219,1.244,.112,steel,-a)
   }
   for(let {a,w} of arms){
     const x=cos(a),z=sin(a)
     
     plane(x*12.196,U-.524,z*12.196,min(6.21,w*1.47),.762,-H-a,8)
     g(0,0,0,-a,()=>{
       // Stair banks align on local X. Positive Z runs along the nosing.
       const main=w>3,side=main?1.71:0,n=30,dh=(G-L)/n,d=(top-toe)/n
       for(let s of [-1,1]){
         for(let i=0;i<n;i++){
            const x=toe+(i+.5)*d,y=L+(i+1)*dh
            B(x,y-dh/2,s*(w+side)*.5,d+.003,dh,w-side,0x49494a)
            B(x-d*.5+.022,y+.004,s*(w+side)*.5,.055,.015,w-side-.056,0xb6b1a4)
            if(main){
               B(x,y-dh/2,s*side*.5,d+.003,dh,1.56,0x222628)
               B(x-d*.5+.026,y+.003,s*side*.5,.058,.014,1.365,0xb78e31)
            }
         }
       }
       const slant=atan2(G-L,top-toe),len=hypot(top-toe,G-L)
       B((top+toe)/2,(L+G)/2-.34,0,len+.11,.389,2*w,0x737272,0,0,slant)
       for(let v of main?[-w,-side,0,side,w]:[-w,0,w]){
          const inf=abs(v)===w
          B((top+toe)/2,(L+G)*.5+.562,v,len+.055,1.267,.093,m.glass,0,0,slant)
          B((top+toe)/2,(L+G)*.5+.135,v,len+.053,.352,.175,steel,0,0,slant)
          B((top+toe)/2,(L+G)*.5+1.093,v,len+.086,.095,.126,main&&!inf?ink:chrome,0,0,slant)
          B((top+toe)/2,(L+G)*.5+.297,v,len+.036,.051,.186,m.light,0,0,slant)
          for(let [x,y] of [[toe,L],[top,G]])B(x,y+.498,v,.164,1.152,.122,chrome)
          if(inf){
            const a=sqrt(R*R-w*w)
            B((a+top)*.5,G-.476,v,top-a,.944,.119,steel)
            k.plane((a+top)*.5,G+.569,v,top-a,1.116,m.glass)
            B((a+top)*.5,G+1.119,v,top-a,.053,.129,chrome)
          }
       }
       if(main){
         B(top+.529,G+.011,0,1.02,.023,3.372,chrome)
         B(toe-.484,L+.012,0,.971,.024,3.342,chrome)
       }
     })
   }
   // Two wraps around the glazed elevator. A flat landing faces southeast
   // at every level. Visitors can descend the helix or climb to the foyer.
   const stride=42
   for(let [lo,hi] of [[L,G],[G,U]]){
     for(let i=0;i<stride;i++){
        const a=Q+T*(.055+.89*i/stride),b=Q+T*(.055+.89*(i+1)/stride)
        const at=(r,a,y)=>[core+r*cos(a),y,core+r*sin(a)]
        const v=lo+(hi-lo)*(i+1)/stride,u=v-(hi-lo)/stride
        face(at(3.1,a,v),at(5,a,v),at(5,b,v),at(3.1,b,v),0x66615d,.95)
        face(at(3.1,a,u),at(5,a,u),at(5,a,v),at(3.1,a,v),0x37383a,.83)
        face(at(3.1,a,u-.26),at(5,a,u-.26),at(5,b,v-.26),at(3.1,b,v-.26),pearl,.743)
        for(let r of [3.1,5]){
          face(at(r,a,u-.26),at(r,b,v-.26),at(r,b,v+.18),at(r,a,u+.18),pearl,.841)
          glass(at(r,a,u+.18),at(r,b,v+.18),at(r,b,v+1.12),at(r,a,u+1.12))
          steelTube(at(r,a,u+1.118),at(r,b,v+1.118),.068,chrome)
          if(i%2===0)steelTube(at(r,a,u+.12),at(r,a,u+1.11),.039,steel)
        }
     }
   }
   for(let y of [L,G,U]){
      for(let j=0;j<6;j++){
         let a=Q+(j-3)*.055*T/3,b=a+.055*T/3
         const at=(r,a,t)=>[core+r*cos(a),t,core+r*sin(a)]
         const outer=a=>(sqrt(R*R-2*core*core*sin(a-Q)**2)-core*sqrt(2)*cos(a-Q))+.021
         if(y!==L){
           face(at(3,a,y),at(outer(a),a,y),at(outer(b),b,y),at(3,b,y),0x5f5b57)
           face(at(3,a,y-.27),at(outer(a),a,y-.27),at(outer(b),b,y-.27),at(3,b,y-.27),0xbdc2c3)
         }
      }
   }
   for(let j=0;j<28;j++){
       const a=T*j/28,b=a+T/28,at=(a,y)=>[core+2.96*cos(a),y,core+2.96*sin(a)]
       glass(at(a,L),at(b,L),at(b,9.68),at(a,9.68))
       steelTube(at(a,L),at(a,9.68),.08,chrome)
       for(let y of [L,G,U,9.84])steelTube(at(a,y+.096),at(b,y+.096),.191,pearl)
   }
   g(core,0,core,-Q,()=>{
      B(0,2.334,0,2.892,14.37,3.04,0x39484d)
      for(let y of [L,G,U]){
         B(1.496,y+1.54,0,.158,3.07,2.616,chrome)
         for(let s of [-1,1])B(1.591,y+1.315,s*.521,.076,2.615,1.01,steel)
         B(1.65,y+2.74,0,.081,.116,1.345,m.light)
      }
   })
   fixtures()
 }

 function fixtures(){
   function display(a,x,y,z,w,h,j){
      const p=(X,Y)=>[X*cos(a)+z*sin(a),Y,-X*sin(a)+z*cos(a)]
      const u=j%2*.5+.003,v=1-(Math.floor(j/2)+1)/3+.006
      art(p(x+w/2,y-h/2),p(x-w/2,y-h/2),p(x-w/2,y+h/2),p(x+w/2,y+h/2),white,1,[u,v,u+.494,v,u+.494,v+.321,u,v+.321])
   }
   for(let j=0;j<4;j++){
      const a=j*H
      for(let i=-3;i<=3;i++){
        const n=abs(i+j)
        if(j<2){
           const kind=j?[3,4,2,0,5,1,3][i+3]:[2,3,4,0,5,1,2][i+3]
           if(kind===0||kind===5){
             // The two station service windows carry a departure screen
             // and a neighborhood diagram rather than food cases.
             display(a,i*5.501-.986,1.902,19.757,2.433,1.374,kind===5?0:1)
             display(a,i*5.501+1.293,1.918,19.736,1.921,1.288,kind===5?1:0)
           }else display(a,i*5.501,1.704,19.817,5.203,2.889,kind===1?2:kind)
           display(a,i*5.501,U+1.519,19.412,5.127,2.712,(i+5+j)%4+2)
           g(0,0,0,a,()=>{
              B(i*5.501,U+3.001,19.232,5.26,.161,.287,0x514439)
              B(i*5.501,U+.179,19.228,5.26,.272,.342,0x42372d)
              B(i*5.501,U+2.8,19.214,4.968,.038,.113,m.light)
              // Enamelled cabinet fronts, back-lit headers and objects
              // between the concourse glass and menu illustrations.
              const x=i*5.501,c=[0x483323,0x513529,0x1b3e36,0x735545,0x263842][(n+2)%5]
              B(x,.458,19.647,5.132,.691,.196,c)
              B(x,.839,19.563,5.094,.093,.273,chrome)
              B(x,.248,19.549,5.154,.066,.109,bronze)
              if(kind===0||kind===5){
                B(x,1.503,19.844,5.247,3.072,.129,0x344655)
                B(x,1.067,19.573,5.089,.129,.429,chrome)
                B(x,2.769,19.609,4.968,.054,.137,m.light)
                for(let v of [-1,1]){
                  B(x+v*1.183,1.219,19.614,.099,.305,.119,ink)
                  B(x+v*1.183,1.388,19.578,.476,.312,.058,ink,0,-.131)
                  B(x+v*1.183,1.393,19.543,.404,.214,.017,0x68828c,0,-.131)
                }
                return
              }
              for(let q=-2;q<=2;q++){
                 const u=x+q*.971
                 B(u,.529,19.54,.883,.341,.064,q%2?c:ink)
                 B(u,.637,19.497,.665,.032,.037,bronze)
                 if(!k.eco){
                   B(u,1.621,19.632,.875,.064,.193,steel)
                   if(kind===3&&abs(q)===1){
                     B(u,1.192,19.599,.769,.542,.219,steel)
                     B(u,1.192,19.466,.651,.377,.082,ink)
                     for(let v of [-1,0,1])B(u+.191*v,1.264,19.417,.084,.149,.048,chrome)
                     B(u,1.131,19.411,.655,.044,.106,bronze)
                   }else if(kind===2||kind===4){
                     for(let d=0;d<3;d++){
                       const a=1.018+d*.214
                       B(u,a-.096,19.646,.812,.029,.248,pearl)
                       for(let r of [-1,0,1])B(u+r*.238,a,19.655,.175,.101,.168,[0x99402d,0xda9c34,0x8b9846,0xd8bd8f][(q+r+d+7)%4],r*.165)
                     }
                   }else for(let v=-1;v<=1;v++){
                     const l=.19+.078*((q+n+v+16)%4)
                     rod(u+v*.251,.89,19.63,u+v*.251,.89+l,19.63,.091,[0xa93827,pearl,0x597f6b,0xc98d5a][(3+q+v)%4],6)
                     rod(u+v*.251,.89+l,19.63,u+v*.251,.937+l,19.63,.096,white,6)
                   }
                 }
              }
              B(x,2.8,19.558,4.924,.081,.083,m.light)
              for(let j=-2;j<=2;j++){
                 B(x+1.021*j,2.454,19.596,.876,.448,.101,ink)
                 for(let v=0;v<4;v++)k.plane(x+1.021*j,2.554-.087*v,19.535,.562-.038*v,.024,m.light,pi)
              }
           })
        }
        if(j===3&&abs(i)<2)continue
        if(n%3===1||j===2&&i===1){
           display(a,i*5.21, L+1.818,19.376,3.132,1.802,n%2)
           g(0,0,0,a,()=>{
              B(i*5.21,L+1.828,19.473,3.302,2.015,.184,ink)
              B(i*5.21,L+2.891,19.385,3.311,.056,.128,m.cool)
           })
        }else if(j<2)display(a,i*5.21,L+1.622,19.822,4.932,2.819,(i+j+4)%4+2)
      }
      g(0,0,0,a,()=>{
        k.plane(0,U+.58,19.04,38.1,1.1,m.glass)
        B(0,U+1.136,19.04,38.12,.066,.081,chrome)
        for(let y of [L+3.83,U-.08,U+4.07]){
          B(0,y,19.04,38.11,.205,.262,steel)
          B(0,y-.084,18.9,38.073,.031,.042,m.cool)
        }
        for(let i=-10;i<=10;i++){
          if(j>=2)B(i*1.816,U+.57,19.036,.043,1.132,.065,chrome)
          if(j<2)B(i*1.816,U+2.133,19.2,.066,4.81,.217,chrome)
          B(i*1.793,L+4.016,18.735,.248,.052,.299,m.light)
        }
      })
   }
   // Thin radial reveals, fascia vents, under-balcony strip lights.
   for(let i=0;i<96;i++){
      const a=i*T/96
      steelTube(xyz(R+.031,a,U-1.027),xyz(19.088,a,U-1.027),.021,steel)
      if(i%2===0)B(...xyz(16.17,a,U-1.047),.872,.033,.064,m.cool,-a)
   }
   for(let i=0;i<4;i++){
      belt(12.598,U-.092*i-.095,12.596,U-.092*i-.132,0x363c42,.94)
      belt(12.688,10.184+i*.115,12.688,10.235+i*.115,0x454f56,1.313)
   }
   belt(12.603,U-.928,12.603,U-.881,white,1.35)
   belt(18.412,U+3.217,18.412,U+3.969,0x49515a,.447)
   belt(18.411,U+3.177,18.412,U+3.226,white,2.248)
   for(let j=0;j<12;j++){
      const a=T*(j+.5)/12
      plane(cos(a)*18.14,U+3.565,sin(a)*18.14,4.02,.62,-H-a,[10,12,11,13,10,11,12,8,10,13,8,12][j])
   }

   // Concourse slot walls, with storefronts and ticket lobby screens.
   for(let j=0;j<4;j++){
     const a=j*H,depth=19.91
     g(0,0,0,a,()=>{
       B(0,L+2.054,depth+.213,40.21,4.971,.406,0x4c4c4c)
       B(0,L+3.544,depth-.134,40,.714,.516,ink)
       B(0,L+3.119,depth-.146,40,.075,.516,m.light)
       B(0,L+.131,depth-.146,40,.262,.514,steel)
       for(let i=-6;i<=6;i++){
         B(i*3.066,L+1.65,depth-.177,.142,3.16,.508,chrome)
         k.plane(i*3.066+1.53,L+1.673,depth-.127,2.79,2.819,m.glass)
         B(i*3.066+1.53,L+1.247,depth-.106,2.83,.038,.074,pearl)
       }
       if(j===0||j===1){
         B(0,7.841,20.183,41.62,15.756,.46,0x2d3640)
         for(let i=-3;i<=3;i++){
            k.plane(i*5.501,1.694,19.726,5.383,3.269,m.glass)
            B(i*5.501,3.656,19.712,5.5,.687,.421,0x1b2428)
            B(i*5.501,3.208,19.718,5.282,.069,.432,m.light)
            B(i*5.501,2.021,19.633,.123,3.97,.267,chrome)
            for(let s of [-1,1])B(i*5.501+2.634*s,2.021,19.633,.156,4.07,.267,steel)
         }
         for(let n=0;n<4;n++)B(0,6.863+2.28*n,19.859,40.116,.059,.187,0x505352)
       }
     })
     for(let i=-2;i<=2;i++){
        const p=(x,y,z,w,h,id)=>plane(x*cos(a)+z*sin(a),y,-x*sin(a)+z*cos(a),w,h,a+pi,id)
        p(i*7.054,L+3.544,depth-.41,4.46,.604,j===3?6:j===2?8:[2,4,5,7,9][i+2])
        if(j<=1)p(i*5.501,3.657,19.485,4.234,.581,(j?[12,13,10,8,11]:[11,12,10,8,13])[i+2])
     }
   }
   // Turnstiles along Broadway side. Card and tap terminals, tubular
   // rotating bars, divider wings, gates, signal lights, overhead sign.
   for(let j=-4;j<=4;j++){
      const z=j*1.266
      B(-17.342,L+.49,z,1.889,.975,.358,steel)
      B(-17.311,L+1.01,z,1.98,.106,.376,chrome)
      B(-16.323,L+.581,z,.168,.628,.29,ink)
      B(-16.334,L+.842,z,.186,.129,.097,j%4?0x65d081:0xcd4343)
      B(-16.612,L+1.193,z,.361,.355,.21,ink,0,0,.35)
      B(-16.418,L+1.197,z,.033,.136,.153,m.cool,0,0,.35)
      if(j>-4)for(let i=0;i<3;i++){
         const a=T*i/3+Q
         bar(-17.392,L+.634,z-.191,-17.392+.356*cos(a),L+.634+.362*sin(a),z-1.02,.046,chrome)
      }
   }
   for(let s of [-1,1]){
      B(-17.61,L+1.464,s*5.872,.287,2.952,1.126,m.glass)
      B(-17.61,L+1.521,s*6.055,.158,3.155,.169,chrome)
   }
   B(-17.61,L+3.074,0,.37,.818,12.227,ink)
   plane(-17.408,L+3.074,-3.05,5.637,.707,H,6)
   plane(-17.408,L+3.074,3.05,5.34,.736,H,8)
   for(let s of [-1,1])for(let i=0;i<2;i++){
     const x=19.285,z=s*4.77+i*1.506
     B(x,L+1.108,z,1.001,2.237,1.285,chrome)
     B(x-.511,L+1.479,z,.141,1.167,1.212,0x262f3c)
     B(x-.598,L+1.552,z,.045,.644,.819,m.cool)
     B(x-.597,L+.72,z,.071,.148,.739,ink)
     B(x-.597,L+1.106,z,.157,.071,1.07,0xc4a345)
   }
 }
 function corbin(){
   // Trapezoid widens eastwards down John Street. Respect the actual
   // shared lot edge and the interstitial shim behind the narrow tower.
   const x0=-22.61,x1=26.245,z0=38.755,z1=46.438,zB=32.244
   const width=hypot(x1-x0,z1-z0),a=-atan2(z1-z0,x1-x0)
   const wall=0x8a4938,brick=0x884537,red=0x6e3229,sand=0xac7051,stone=0x936f5a,window=0x41505b
   for(let [x,z,u,v] of [[x0,z0,x1,z1],[x1,z1,x1,zB],[x1,zB,x0,zB],[x0,zB,x0,z0]]){
      face([x,-1,z],[u,-1,v],[u,33.97,v],[x,33.97,z],brick,[.43,.43,.79,.85])
   }
   face([x0,33.97,z0],[x1,33.97,z1],[x1,33.97,zB],[x0,33.97,zB],0x55473c)
   for(let [x,z,dx,dz] of [[x0+3.27,z0-2.91,6.54,6.55],[x1-3.26,z1-3.87,6.55,6.62]]){
       B(x,35.18,z,dx,4.18,dz,wall)
       B(x,37.25,z,dx+.422,.57,dz+.42,sand)
       const ps=[[-1,-1],[-1,1],[1,1],[1,-1]]
       for(let i=0;i<4;i++){
         const p=ps[i],q=ps[(i+1)%4]
         face([x+p[0]*3.592,37.54,z+p[1]*3.592],[x+q[0]*3.592,37.54,z+q[1]*3.592],[x,42.777,z],[x,42.777,z],red,[.76,.76,1.23,1.23])
       }
       if(mid)bar(x,42.75,z,x,43.26,z,.059,bronze)
   }
   if(!mid)return
   const livePane=near&&globalThis.CityOfficePane?.(k)
   const shell=near&&(m.cornice??=new k.T.MeshStandardMaterial({roughness:.821,map:(()=>{
      const t=k.tex(512,512,c=>{
         const r=k.rng(192)
         c.fillStyle='#8c644a';c.fillRect(0,0,512,512)
         for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
             const x=128*j+i%2*64,y=i*64,v=r()*25|0
             c.fillStyle='rgb('+(155+v)+','+(99+v)+','+(69+v)+')'
             c.fillRect(x+.85,y+1,126.8,62.52)
             c.fillStyle='#e8c29978';c.fillRect(x+1,y+62,126,1)
         }
         for(let j=0;j<7800;j++){
            c.fillStyle=j%2?'#56322625':'#fed49125'
            c.fillRect(r()*512,r()*512,.7+r(),.886+r()*2)
         }
      })
      t.wrapS=t.wrapT=k.T.RepeatWrapping;t.repeat.set(.243,.253)
      return t
   })()}))
   const ochre=0xc28d62,cocoa=0x7b4332,garnet=0x9d3028
   const cornerStone=(x,y,z,w,h,d)=>B(x,y,z,w,h,d,shell)
   // The carved John Street entrance has a deep arch, twisted shafts,
   // an attic of small blind panels and weathered brownstone returns.
   function johnPortal(W){
      const d=W*.31
      cornerStone(0,3.455,.291,W-.143,6.956,.744)
      B(0,1.843,.688,2*d,3.72,.133,cocoa)
      if(livePane)livePane(0,1.964,.779,2*d-.061,3.351,3.779,3.351,0,1318,2)
      for(let s of [-1,1]){
         cornerStone(s*(d+.282),1.588,.603,.629,3.26,1.061)
         for(let j=0;j<3;j++)B(s*(d+.282),.148+j*.156,.642,.868-j*.113,.152,1.234-j*.073,stone)
         for(let j=0;j<11;j++)B(s*(d+.426),.615+j*.226,1.132,.122,.296,.117,ochre,0,0,.438*s)
         B(s*(d+.287),3.142,.704,.829,.192,1.291,ochre)
         B(s*(d+.295),3.338,.583,.903,.231,1.623,stone)
         for(let i=0;i<4;i++)B(s*(d+.067+i*.16),3.376,1.419,.092,.112,.089,ochre,0,0,.77)
         for(let i=0;i<3;i++)B(s*(.109+i*.546),1.72,.801,.097,3.494,.149,woodTone)
         rod(s*.094,.923,.919,s*.094,1.425,.919,.023,bronze,6)
         B(.631*s,.239,.826,1.136,.431,.136,woodTone)
         for(let j=0;j<3;j++)B(s*.631,.161+.12*j,.904,1.097,.038,.062,bronze)
      }
      B(0,2.931,.884,d*2,.233,.184,woodTone)
      for(let i=0;i<4;i++)arch(2*d+i*.391,3.384,1.607+i*.167,1.047+i*.059,.164,i%2?ochre:stone)
      for(let j=-4;j<=4;j++){
        B(j*.493,5.931,1.139,.447,.567,.222,stone)
        B(j*.493,5.947,1.25,.332,.396,.089,cocoa)
        B(j*.493,6.057,1.293,.106,.1,.149,ochre,0,0,.76)
      }
      B(0,6.318,.908,W+.248,.142,1.021,ochre)
      B(0,5.562,.829,W+.176,.107,1.142,stone)
   }
   const woodTone=0x673422
   function arch(w,y,rise,z,depth,mat){
      const n=14
      for(let j=0;j<n;j++){
         const a=(j+.5)*pi/n
         B(w*.5*cos(a),y+rise*sin(a),z,hypot(rise*cos(a),w*.5*sin(a))*pi/n+.034,depth,.186,mat,0,0,atan2(rise*cos(a),-w*.5*sin(a)))
      }
      B(0,y+rise,z+.072,.286,depth+.225,.199,sand)
   }
   function facade(x,z,len,yaw,n,front=false){
    g(x,0,z,yaw,()=>{
     const W=len/n
     for(let y of [5.83,14.349,18.217,26.271,30.1,33.7])B(0,y,.164,len+.045,y>33?.424:.214,.449,sand)
     for(let i=0;i<n;i++){
       const u=(i-(n-1)/2)*W,tower=i===0||i===n-1
       g(u,0,0,0,()=>{
         const portal=near&&n>7&&i===n-1
         if(portal)johnPortal(W)
         else B(0,2.516,.053,W-.737,5.009,.156,0x182128)
         if(near&&!portal){
           if(livePane)livePane(0,2.521,.164,W-.781,4.888,W,4.888,0,172+i,2)
           else k.plane(0,2.523,.169,W-.804,4.912,m.glass)
           B(0,.117,.271,W-.456,.249,.334,red)
           B(0,2.733,.226,W-.556,.194,.236,red)
           for(let s of [-1,1]){
             B(.746*s,1.371,.245,.084,2.612,.169,red)
             B(.127*s,1.133,.387,.042,.584,.047,bronze)
             B(s*W*.323,1.649,.157,.502,.706,.03,0xae9474)
             B(s*W*.323,2.339,.18,.574,.065,.05,m.light)
           }
           B(0,1.362,.235,.068,2.612,.135,red)
         }
         if(!portal)for(let m of [-1,1]){
            B(m*(W/2-.248),2.834,.214,.505,6.074,.413,stone)
            if(near){
              for(let j=0;j<10;j++)B(m*(W/2-.248),.38+.53*j,.421,.544,.485,.123,stone)
              B(m*W*.159,1.542,.187,.121,3.307,.171,red)
              B(m*W*.159,2.611,.298,.069,.672,.048,chrome)
            }
         }
         B(0,3.063,.234,W-.432,.23,.213,red)
         if(tower&&near&&!portal){
           arch(W-1,3.285,2.376,.346,.38,stone)
           arch(W-1.281,3.285,2.247,.449,.155,ochre)
         }
         if(!tower)B(0,3.878,.273,W-.492,.769,.462,red)
         if(near){
           for(let s of [-1,1]){
              cornerStone(s*(W*.5-.281),19.591,.236,.557,27.838,.664)
              for(let j=0;j<3;j++){
                 const y=[14.24,21.907,30.08][j]
                 B(s*(W*.5-.317),y,.588,.697,.338,.43,cocoa)
                 B(s*(W*.5-.317),y+.211,.579,.779,.112,.503,ochre)
                 B(s*(W*.5-.317),y-.12,.782,.233,.228,.141,ochre,0,0,.751)
              }
           }
           if(!tower){
             for(let s of [-1,1]){
                B(s*W*.35,20.181,.548,.251,11.841,.341,garnet)
                B(s*W*.35,21.229,.717,.056,10.172,.104,red)
             }
             for(let j=0;j<4;j++){
                const x=W*(j-1.5)*.176
                B(x,13.388,.543,W*.149,1.283,.332,stone)
                B(x,13.389,.742,W*.111,1.067,.197,cocoa)
                B(x,13.387,.858,.382,.386,.131,ochre,0,0,Q)
             }
           }
         }
         for(let j=0;j<7;j++){
           const y=7.966+j*3.941
           B(0,y,.113,W-.918,3.223,.233,window)
           if(livePane){
             livePane(0,y,.243,W-.951,3.174,W*2,3.174,y,i*13+j*17+272,2)
             B(0,y+.241,.412,W-1.147,.087,.079,garnet)
             if(j===2||j===4||tower){
               for(let side of [-1,1])B(side*W*.111,y,.397,.064,3.156,.098,garnet)
               B(0,y-.563,.414,W-1.176,.078,.08,garnet)
             }
           }else if(near)k.plane(0,y,.243,W-.95,3.174,m.glass)
           B(0,y-1.665,.313,W-.589,.243,.33,sand)
           if(near){
             for(let m of [-1,1]){
               B(m*(W*.5-.59),y,.275,.298,3.344,.343,stone)
               B(m*(W-.972)/6,y,.251,.118,3.234,.149,red)
               if(tower)B(m*(W*.5-.247),y,.246,.31,3.966,.472,stone)
             }
             B(0,y+.331,.236,W-.997,.171,.124,red)
             B(0,y+1.765,.222,W-.972,.393,.132,wall)
             if(tower&&(j===2||j===4)||!tower&&j===4){
                arch(W-1.212,y+.147,1.52,.511,.267,ochre)
                arch(W-1.524,y+.147,1.355,.529,.188,garnet)
                if(!k.eco)for(let c=0;c<7;c++){
                   const a=pi*(c+.5)/7
                   B((W*.5-.447)*cos(a),y+.147+1.663*sin(a),.572,.178,.153,.197,stone,0,0,a)
                }
             }else if(j===6){
                for(let s of [-1,1]){
                   const x=s*(W-1.387)*.25,r=(W-1.379)*.261
                   for(let c=0;c<9;c++){
                      const a=pi*(c+.5)/9
                      B(x+r*cos(a),y+.54+r*sin(a),.539,.196,r*.363,.231,sand,0,0,a)
                   }
                }
                B(0,y-.387,.483,.233,2.271,.371,stone)
             }
           }
         }
         if(near)for(let j=-3;j<=3;j++)B(j*W/7,33.355,.329,.277,.436,.384,sand)
         if(tower){
           B(0,35.46,.166,W-.906,2.051,.141,window)
           for(let m of [-1,1])B(m*W*.132,35.46,.264,.17,2.062,.202,red)
         }
       })
     }
    })
    if(front)plane(x-.42,3.538,z,4.332,.589,-H,15)
   }
   facade(x0,(zB+z0)/2,z0-zB,-H,1,true)
   facade((x0+x1)/2,(z0+z1)/2,width,a,9)
 }
}
})()
